import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { ESTADO_PAGO, esManual } from '@/lib/columnas';
import { exigir, quienEs } from '@/lib/permisos';
import { marcasDePago } from '@/lib/plata';
import { limpiarAgregados, limpiarValorFinal, llegaronDespues, marcaMesa, resumenAgregados, pesosCL, showAparte, textoShowAparte, leerPrecios, textoPrecios,
         leerAgregados, llegadaDe } from '@/lib/mesa';
import { menuEfectivo, personasEfectivas, marcaRectificacion, POR_APROBAR } from '@/lib/rectificacion';
import { ASISTENCIA } from '@/lib/columnas';
import { puedeTocarReserva, puede, ROL, type Rol } from '@/lib/auth';
import { editarReserva, borrarReserva, anotar, leerReservas, leerCobros, actualizarPagoDeReservaAMano,
         reservasDeCotizaciones, leerMenus, leerConfig } from '@/lib/datos';
import {
  cambiaDescuento, cambiosDeDescuento, erroresDescuento, porQueNoDescuenta, porcentajePedido,
  montoDeLista, montoConDescuento, descuentoEnElMonto
} from '@/lib/descuentoReserva';
import { ocupaLugar } from '@/lib/ocupacion';
import { ofreceEliminar, conPlata, CON_PLATA, NO_ES_TUYA } from '@/lib/borrarReserva';
import { cobrosDeReserva } from '@/lib/cobros';
import { liberaCupo, esCanje } from '@/lib/pagos';
import { folioDe } from '@/lib/presupuestos';
import { empujarDias } from '@/lib/crm-escribir';
import { guardaDelDia } from '@/lib/guardaCierre';
import { yaLlego, semanaLiberada } from '@/lib/cierres';
import { ahoraEnChile } from '@/lib/bitacora';
import { hoy } from '@/lib/fechas';
import { reservaDeLaFila } from '@/lib/filas';
import { camposQueCambian, marcaCambiado } from '@/lib/shopify';
import { alcanceDeContacto, recortarReserva, estaTapado } from '@/lib/privacidad';

export const dynamic = 'force-dynamic';

/**
 * Deja pasar solo si esta cuenta puede tocar **esta** reserva.
 *
 * El permiso `reservas` dice que puede editar y borrar; cuáles es otra
 * pregunta, y para un vendedor la respuesta es "las suyas". Ver
 * `puedeTocarReserva()`.
 *
 * **Se comprueba acá y no en la pantalla**: esconderle el botón es la cara
 * visible, pero una llamada directa a la API tiene que obedecer lo mismo.
 *
 * Una fila que no existe **no se delata**: devuelve el mismo 404 que
 * devolvería de todas formas, en vez de "esa no es tuya", que confirmaría
 * que existe.
 */
async function duenaDeLaReserva(req: Request, antes: { anotadaPor: string } | undefined) {
  if (!antes) {
    return NextResponse.json({ error: 'Esa reserva ya no está.' }, { status: 404 });
  }
  const quien = await quienEs(req);
  if (puedeTocarReserva(quien.rol as Rol, quien.usuario, antes.anotadaPor)) return null;
  // **Dice quién la anotó cuando lo hay**, que es lo que alguien necesita
  // para ir a pedírselo. Una de Shopify, o una de antes de que existiera la
  // columna, no la anotó nadie: decir "otra persona" ahí mandaría a buscar
  // a alguien que no existe.
  return NextResponse.json(
    {
      error: antes.anotadaPor
        ? `Esa reserva la anotó ${antes.anotadaPor}, así que no es tuya para cambiarla.`
        : 'Esa reserva no la anotaste tú, así que no es tuya para cambiarla.',
      permiso: true
    },
    { status: 403 }
  );
}

// La fila de la planilla es el identificador para editar: el ID Orden puede
// venir vacío en pedidos viejos, la fila nunca.
/**
 * **Lo que se cambia en la entrada** (2026-11-11): si vino, cuántos
 * llegaron y el aviso al jefe de turno. Es todo lo que puede tocar la
 * anfitriona, con el permiso `asistencia`; cualquier otro campo pide
 * `reservas`, igual que siempre.
 */
// **La mesa** (2026-11-17, `mesa.ts`): la gente que se suma y el valor
// final también los anota la anfitriona.
// **En qué mesa se sentó** (2026-11-28) también. Y el `id`, que solo dice
// cuál reserva es (`reservaDeLaFila()`).
const DE_LA_ENTRADA = new Set(['asistencia', 'llegaron', 'avisoRecepcion', 'agregados', 'valorFinal', 'numeroMesa', 'precios', 'id', 'llegada']);

export const PATCH = conLecturas([], async function PATCH(req: Request, { params }: { params: { fila: string } }) {
  const cuerpo = await req.json().catch(() => ({}));
  const soloEntrada = Object.keys(cuerpo).length > 0
    && Object.keys(cuerpo).every((k) => DE_LA_ENTRADA.has(k));
  const quien0 = await quienEs(req);
  const conAsistencia = soloEntrada && puede(quien0.rol as Rol, 'asistencia');
  // **La anfitriona edita las reservas anotadas a mano, de hoy en adelante**
  // (2026-11-29, lo pidió el cliente: *"ellos tienen que poder editar las
  // reservas a mano sin restricción de horario"*). Sin el permiso
  // `reservas`, a propósito: las de Shopify, las de una cotización y lo de un
  // día pasado siguen sin ser suyos. Lo comprueba más abajo, con la reserva.
  const anfitrionaEdita = !soloEntrada && quien0.rol === ROL.anfitrion;
  const no = await exigir(req, conAsistencia || anfitrionaEdita ? 'asistencia' : 'reservas');
  if (no) {
    // La anfitriona que intenta algo más recibe qué hacer, no solo un no.
    if (puede(quien0.rol as Rol, 'asistencia') && !puede(quien0.rol as Rol, 'reservas')) {
      return NextResponse.json({
        error: 'Eso no lo puedes cambiar tú: avísale al jefe de turno.', permiso: true
      }, { status: 403 });
    }
    return no;
  }
  try {
    const filaPedida = Number(params.fila);
    if (!(filaPedida > 1)) return NextResponse.json({ error: 'Fila inválida.' }, { status: 400 });
    // **La modalidad no se acepta del navegador**, igual que al crear: sale
    // del `variant_title` del pedido y la escribe el sincronizador. Como la
    // edición es parcial, dejarla fuera conserva la que ya tenga la fila.
    // Se comprueba acá y no solo en el formulario porque una llamada directa
    // a la API tiene que obedecer la misma regla que un clic.
    //
    // `correccion` tampoco es un campo de la reserva: es el motivo para
    // tocar una de un día cerrado, y se saca antes de escribir.
    // `anotadaPor` sale de la lista igual que `tipoPago`: quién anotó una
    // reserva es un hecho de cuando se anotó, no algo que se edite después.
    // Las marcas de la plata (`plata.ts`) tampoco: las pone el servidor.
    // **El descuento lo escribe el servidor** (2026-12-05,
    // `lib/descuentoReserva.ts`): de la pantalla llegan el %, el motivo y la
    // nota; las columnas de la rectificación —la marca, la aprobación, la gente
    // y el menú real— no se aceptan del navegador.
    const { tipoPago, id, creada, fila: _f, correccion, anotadaPor,
            pagoAnotado: _pa, pagoRevisado: _pr, descuentoRevisado: _dr, mesaCerrada: _mc,
            cayo: _cy, cambiadoEnPanel: _cp,
            // Con cuáles va unida lo escribe solo `/api/reservas/unidas` (2026-12-26).
            unidaCon: _uc,
            // El descuento de Shopify lo escribe solo la tienda (2026-12-26).
            descuentoTienda: _dt,
            descuento: descuentoPedido, motivoDescuento, notaDescuento,
            rectificacion: _re, aprobacion: _ap, personasReales: _pre, menuReal: _mre,
            ...cambios } = cuerpo;
    if (cambios.llegaron !== undefined) {
      const n = Number(cambios.llegaron);
      cambios.llegaron = cambios.llegaron === null || cambios.llegaron === '' || !Number.isFinite(n)
        ? null : Math.max(0, Math.round(n));
    }
    if (cambios.numeroMesa !== undefined) cambios.numeroMesa = String(cambios.numeroMesa ?? '').trim().slice(0, 80);
    if (cambios.empresaReserva !== undefined) cambios.empresaReserva = String(cambios.empresaReserva ?? '').trim().slice(0, 80);
    // El show de quien come a la carta (2026-11-28): se limpia como al crear.
    if (cambios.showAparte !== undefined) cambios.showAparte = textoShowAparte(showAparte(cambios.showAparte));
    // El precio escrito de un menú (2026-11-29, `leerPrecios()`).
    if (cambios.precios !== undefined) cambios.precios = textoPrecios(leerPrecios(cambios.precios));
    if (cambios.avisoRecepcion !== undefined) {
      cambios.avisoRecepcion = String(cambios.avisoRecepcion ?? '').trim().slice(0, 300);
    }
    // **Se lee ANTES de escribir, y sirve para dos cosas**: la guarda del día
    // cerrado necesita saber en qué día está la reserva, y el empujón al CRM
    // necesita el día del que sale —una edición puede moverla de fecha, y
    // entonces el día que la pierde también cambia para el socio—.
    //
    // **Y con el `id` que manda la pantalla** (2026-11-25,
    // `reservaDeLaFila()`): si la fila se movió porque alguien borró otra más
    // arriba, se escribe en la reserva que se estaba mirando, no en la de al
    // lado.
    const antes = reservaDeLaFila(await leerReservas(), filaPedida, id);
    if (String(id ?? '').trim() && !antes) {
      return NextResponse.json({ error: 'Esa reserva ya no está en la planilla: recarga la página.' }, { status: 404 });
    }
    const fila = antes?.fila ?? filaPedida;
    // Cuánto abonó: un número, y solo si queda *Abonada*; cualquier otro
    // estado lo vacía, para que no quede un abono viejo colgando.
    if (cambios.abonado !== undefined || cambios.estadoPago !== undefined) {
      const abonada = (cambios.estadoPago ?? antes?.estadoPago) === ESTADO_PAGO.abonado;
      const n = Number(cambios.abonado);
      cambios.abonado = abonada && Number.isFinite(n) && n > 0 ? Math.round(n) : null;
    }
    // **¿Quiénes llegaron y qué comen?** (2026-11-29, `llegadaDe()`): la
    // pantalla manda lo que de verdad llegó y **el servidor decide qué
    // significa**, contra lo reservado al momento: lo mismo, gente de más
    // (agregados), otra composición (el menú real, con su marca) o menos
    // (aviso al jefe de turno, la reserva no cambia). Reemplaza, no suma.
    let fraseLlegada = '';
    // **✎ Editar una de Shopify, antes de que lleguen** (2026-11-30,
    // `EditarComprada`): *quiénes vienen* es la misma cuenta de la llegada.
    // Si ya llegaron, es la llegada tal cual; si no, no marca asistencia.
    // **Si vienen menos, queda una nota** (lo decidió el cliente: *"solo dejar
    // nota. Y ahí se decide si se inicia un proceso de devolución o no"*): lo
    // comprado no cambia y nadie tiene que aprobar nada.
    const yaPago = String(antes?.estadoPago ?? '').trim().toLowerCase() === ESTADO_PAGO.pagado;
    const notaDeMenos = (n: number, de: number, verbo: string) =>
      [String(cambios.notaPago ?? antes?.notaPago ?? '').trim(),
       `${verbo} ${n} de ${de}${yaPago ? ' pagados: ver si se devuelve' : ''} (${ahoraEnChile()}, ${quien0.usuario})`]
        .filter(Boolean).join(' · ').slice(0, 400);
    let deVienen = false;
    if (cambios.vienen !== undefined) {
      const real = limpiarAgregados(cambios.vienen);
      delete cambios.vienen;
      if (real === null || !antes) {
        return NextResponse.json({ error: 'No se entendió quiénes vienen.' }, { status: 400 });
      }
      if (String(antes.asistencia ?? '').trim() === ASISTENCIA.vino) {
        cambios.llegada = real;
      } else {
        deVienen = true;
        const base = menuEfectivo(antes);
        const ll = llegadaDe(base, leerAgregados(real));
        fraseLlegada = ll.frase;
        cambios.agregados = ll.tipo === 'mas' ? ll.agregados : '';
        if (ll.tipo === 'menos') {
          cambios.notaPago = notaDeMenos(ll.personas, personasEfectivas(antes), 'Vienen');
        } else if (ll.tipo === 'cambio') {
          cambios.personasReales = ll.personas;
          cambios.menuReal = ll.menuReal;
          if (!(Number(antes.descuento) > 0)) {
            cambios.rectificacion = marcaRectificacion(ahoraEnChile(), quien0.usuario, 'Cambio de menú',
              `Antes de llegar: ${base} → ${ll.menuReal}`);
          }
        }
      }
    }
    if (cambios.llegada !== undefined) {
      const real = limpiarAgregados(cambios.llegada);
      delete cambios.llegada;
      if (real === null || !antes) {
        return NextResponse.json({ error: 'No se entendió quiénes llegaron.' }, { status: 400 });
      }
      const base = menuEfectivo(antes);
      const ll = llegadaDe(base, leerAgregados(real));
      fraseLlegada = ll.frase;
      cambios.asistencia = ASISTENCIA.vino;
      cambios.llegaron = ll.personas;
      if (ll.tipo === 'menos') {
        cambios.avisoRecepcion = `${ahoraEnChile().slice(11, 16)} · Llegaron ${ll.personas} de ${personasEfectivas(antes)}: ${real || 'nadie'}`;
        // En una ya pagada, además queda la nota para ver la devolución (2026-11-30).
        if (yaPago) cambios.notaPago = notaDeMenos(ll.personas, personasEfectivas(antes), 'Llegaron');
      } else {
        cambios.agregados = ll.agregados;
        if (ll.tipo === 'cambio') {
          cambios.personasReales = ll.personas;
          cambios.menuReal = ll.menuReal;
          // Con un descuento ya puesto, su marca no se toca: es lo que firmó pagos.
          if (!(Number(antes.descuento) > 0)) {
            cambios.rectificacion = marcaRectificacion(ahoraEnChile(), quien0.usuario, 'Cambio de menú',
              `En la llegada: ${base} → ${ll.menuReal}`);
          }
        }
      }
    }
    const deLlegada = fraseLlegada !== '';
    // **La mesa** (2026-11-17, `mesa.ts`): lo agregado se limpia, y si la
    // recepción ya había anotado cuántos llegaron, se les suma; el valor
    // final queda a nombre de quien lo anota.
    if (cambios.agregados !== undefined) {
      const limpio = limpiarAgregados(cambios.agregados);
      if (limpio === null) {
        return NextResponse.json({ error: 'No se entendió lo agregado a la mesa.' }, { status: 400 });
      }
      cambios.agregados = limpio;
      if (cambios.llegaron === undefined && antes && antes.llegaron != null) {
        cambios.llegaron = llegaronDespues(antes.llegaron, antes.agregados, limpio);
      }
    }
    if (cambios.valorFinal !== undefined && String(antes?.cobroCerrado ?? '').trim()) {
      // **Cobrada, el valor final queda fijo** (2026-11-23, `cobroLocal.ts`):
      // cambiarlo descuadraría lo que se cobró en la mesa.
      return NextResponse.json({ error: 'Esa mesa ya está cobrada: para cambiar el valor final, deshaz el cobro primero.' },
        { status: 409 });
    }
    if (cambios.valorFinal !== undefined) {
      const v = limpiarValorFinal(cambios.valorFinal);
      if (v === undefined) {
        return NextResponse.json({ error: 'El valor final tiene que ser un monto en pesos.' }, { status: 400 });
      }
      cambios.valorFinal = v;
      cambios.mesaCerrada = v == null ? '' : marcaMesa(ahoraEnChile(), quien0.usuario);
    }
    // **Y sirve para una tercera cosa desde el 2026-11-05**: saber de quién
    // es, porque un vendedor solo toca las suyas.
    // La anfitriona marca la entrada de cualquier reserva: no es dueña de
    // ninguna y no las edita.
    if (anfitrionaEdita) {
      const fechaNueva = typeof cambios.fecha === 'string' ? cambios.fecha : antes?.fecha ?? '';
      if (!antes) return NextResponse.json({ error: 'Esa reserva ya no está.' }, { status: 404 });
      // **Una de Shopify también, pero solo lo que no vino de la tienda**
      // (2026-11-30, lo pidió el cliente): el nombre, el teléfono, el día, la
      // mesa, la nota, quiénes vienen y el precio anotado. Los menús, las
      // personas, el monto y el pago no: se mira lo que mandó el navegador, no lo
      // que la pantalla deja escribir. Una de cotización se cambia en su
      // cotización.
      if (!esManual(antes.id)) {
        const DE_LA_ANFITRIONA = new Set(['id', 'nombre', 'telefono', 'fecha', 'numeroMesa', 'notaPago', 'vienen', 'llegada', 'precios',
          'asistencia', 'llegaron', 'avisoRecepcion', 'agregados', 'valorFinal',
          // El descuento, en una que se paga en el local (2026-12-05, `porQueNoDescuenta()`).
          'descuento', 'motivoDescuento', 'notaDescuento']);
        const prohibidos = Object.keys(cuerpo).filter((k) => !DE_LA_ANFITRIONA.has(k));
        if (prohibidos.length || (await reservasDeCotizaciones()).has(antes.id)) {
          return NextResponse.json({
            error: 'En una reserva de Shopify cambias el nombre, el teléfono, el día, la mesa, la nota y quiénes vienen: lo comprado no se toca. Para lo demás, avísale al jefe de turno.',
            permiso: true
          }, { status: 403 });
        }
      }
      if (antes.fecha < hoy() || fechaNueva < hoy()) {
        return NextResponse.json({
          error: 'Editas reservas de hoy en adelante: lo de un día pasado lo corrige el jefe de turno.', permiso: true
        }, { status: 403 });
      }
    }
    const ajena = conAsistencia || anfitrionaEdita ? (antes ? null
      : NextResponse.json({ error: 'Esa reserva ya no está.' }, { status: 404 }))
      : await duenaDeLaReserva(req, antes);
    if (ajena) return ajena;
    // **Un contacto tapado no se escribe de vuelta** (2026-11-13): si esta
    // cuenta recibió el teléfono como `···· 5678` y sin correo
    // (`privacidad.ts`), guardar el formulario no puede pisar el de verdad.
    const alcance = alcanceDeContacto(quien0.rol, quien0.gerencia);
    // **La anfitriona sí escribe un teléfono nuevo** (2026-11-30, lo pidió el
    // cliente: contesta el teléfono y anota reservas en la semana). Le sigue
    // llegando tapado; lo que manda es uno escrito entero, nunca el tapado.
    const telefonoNuevo = anfitrionaEdita && typeof cambios.telefono === 'string'
      && cambios.telefono.trim() !== '' && !estaTapado(cambios.telefono);
    if (antes && recortarReserva(antes, alcance, { hoy: hoy(), propia: true }).contactoTapado) {
      if (!telefonoNuevo) delete cambios.telefono;
      delete cambios.email;
    }
    if (estaTapado(cambios.telefono)) delete cambios.telefono;
    // **Una reserva que nació de una cotización se edita desde la
    // cotización** (2026-11-10): la escribe el sistema, y una edición acá
    // se perdería la próxima vez que alguien toque la cotización. Lo que sí
    // se cambia acá es lo del día: si vino, cómo va el pago y su nota.
    // **La mesa también es del día** (2026-12-19, lo pidió el cliente: *"tengo
    // que poder elegir la mesa y que me traiga los datos de fudo, aunque venga
    // de una cotización. Al final Fudo sabe lo que pasó en el restaurante"*):
    // sin ella no se trae la venta de Fudo ni se cierra la mesa con su total.
    const deCotizacion = antes ? (await reservasDeCotizaciones()).get(antes.id) : undefined;
    if (deCotizacion) {
      const DEL_DIA = new Set(['asistencia', 'estadoPago', 'notaPago', 'abonado', 'llegaron', 'avisoRecepcion',
        'agregados', 'valorFinal', 'mesaCerrada', 'precios', 'numeroMesa']);
      const DE_LLEGADA = new Set(['personasReales', 'menuReal', 'rectificacion']);
      const ajenos = Object.keys(cambios).filter((k) => !DEL_DIA.has(k) && !((deLlegada || deVienen) && DE_LLEGADA.has(k)));
      if (ajenos.length) {
        return NextResponse.json({
          error: `Esta reserva viene de la cotización N° ${folioDe({ id: deCotizacion })}: `
               + 'la fecha, los menús, las personas y el monto se cambian ahí.'
        }, { status: 409 });
      }
    }
    // **El descuento de la reserva** (2026-12-05, lo pidió el cliente; ver
    // `lib/descuentoReserva.ts`): el estándar vale al tiro, otro % queda por
    // aprobar. Solo si cambió: volver a guardar no lo vuelve a firmar.
    let descuentoNuevo = false;
    if (descuentoPedido !== undefined && antes) {
      const pedido = {
        descuento: descuentoPedido === null || descuentoPedido === '' ? null : Number(descuentoPedido),
        motivo: String(motivoDescuento ?? ''), nota: String(notaDescuento ?? '')
      };
      if (cambiaDescuento(antes, pedido)) {
        if (!puede(quien0.rol as Rol, 'descontar')) {
          return NextResponse.json({ error: 'El descuento no lo puedes poner tú: pídeselo al jefe de turno.', permiso: true },
            { status: 403 });
        }
        const porQue = porQueNoDescuenta({
          manual: esManual(antes.id), deCotizacion: !!deCotizacion, pagada: yaPago,
          canje: esCanje({ estadoPago: cambios.estadoPago ?? antes.estadoPago, notaPago: cambios.notaPago ?? antes.notaPago }),
          liberada: !ocupaLugar(antes) || liberaCupo(cambios.estadoPago)
        });
        // Quitar un descuento siempre se puede; ponerlo, solo donde corresponde.
        if (porQue && porcentajePedido(pedido.descuento) > 0) {
          return NextResponse.json({ error: porQue }, { status: 409 });
        }
        const errores = erroresDescuento(pedido);
        if (errores.length) return NextResponse.json({ error: errores.join(' ') }, { status: 400 });
        const c = cambiosDeDescuento(antes, pedido, {
          quien: quien0.usuario, ahora: ahoraEnChile(), estandar: (await leerConfig()).descuentos,
          puedeAprobar: puede(quien0.rol as Rol, 'aprobar'), esPagos: puede(quien0.rol as Rol, 'pagar')
        });
        if (c) { Object.assign(cambios, c); descuentoNuevo = true; }
      }
    }
    // **El monto sigue al precio anotado** (2026-11-29): en una reserva a
    // mano cuyo monto era el calculado, cambiar un precio desde la mesa lo
    // recalcula. Antes Fudo decía un total y *por cobrar* seguía con el otro.
    // Un monto escrito a mano no se toca. Cuesta leer `Menús`, solo acá.
    // **Y al descuento** (2026-12-05): el que vale baja el monto calculado.
    const cambiaPrecio = cambios.precios !== undefined && cambios.precios !== textoPrecios(leerPrecios(antes?.precios));
    if ((cambiaPrecio || descuentoNuevo) && antes && esManual(antes.id) && !deCotizacion
        && cambios.monto === undefined && cambios.menu === undefined) {
      const catalogo = await leerMenus();
      const era = montoDeLista(antes, catalogo);
      const sera = montoDeLista(antes, catalogo, cambios.precios ?? antes.precios);
      if (era && sera && Number(antes.monto) === montoConDescuento(era.menus, descuentoEnElMonto(antes)) + era.show) {
        cambios.monto = montoConDescuento(sera.menus, descuentoEnElMonto({ ...antes, ...cambios })) + sera.show;
      }
    }
    // **Con pagos en etapas, el pago lo dicen los pagos** (2026-12-02,
    // `lib/pagosReserva.ts`): en una reserva a mano que ya tiene su lista de
    // pagos, *Pagada / Abonada / Por pagar* no se escribe a mano —se anota un
    // pago o se borra uno— y, si cambia el monto, se vuelve a sacar de la suma.
    // Lo que libera el cupo (cancelar, soltar) sí pasa. Cuesta leer `Cobros`,
    // solo cuando la edición toca la plata.
    let conPagos = false;
    if (antes && esManual(antes.id) && !deCotizacion
        && ['estadoPago', 'abonado', 'monto'].some((k) => cambios[k] !== undefined)) {
      conPagos = cobrosDeReserva(await leerCobros(), antes.id).length > 0;
      if (conPagos && !liberaCupo(cambios.estadoPago)) {
        delete cambios.estadoPago;
        delete cambios.abonado;
      }
    }
    // **Una reserva de un día cerrado solo se corrige** (2026-11-03): mirando
    // el día donde está y, si se la mueve, el día adonde va.
    const guarda = await guardaDelDia(
      req, [antes?.fecha ?? '', typeof cambios.fecha === 'string' ? cambios.fecha : ''],
      correccion);
    // La guarda va **antes** de escribir: es lo que puede rechazar la
    // edición. El empujón al socio va después, cuando ya es un hecho.
    if ('error' in guarda) return guarda.error;
    // **La anfitriona no toca un día que ya pasó** (2026-11-29): desde que ve
    // el calendario podría abrir uno; lo de un día pasado lo corrige el
    // encargado. La mesa de hoy en adelante sí (para preparar el siguiente).
    if (conAsistencia && !puede(quien0.rol as Rol, 'reservas') && antes?.fecha && antes.fecha < hoy()) {
      return NextResponse.json({
        error: 'Ese día ya pasó: si algo quedó mal, avísale al jefe de turno.', permiso: true
      }, { status: 403 });
    }
    // **Quién vino se marca desde el mismo día** (2026-11-05). Acá se
    // rechaza en vez de descartarse, porque marcar es lo único que pide
    // esta llamada: descartarlo callado se vería como que se guardó.
    const diaDeLaReserva = typeof cambios.fecha === 'string' ? cambios.fecha : antes?.fecha ?? '';
    if (String(cambios.asistencia ?? '').trim() && diaDeLaReserva
        && !yaLlego(diaDeLaReserva, hoy())) {
      return NextResponse.json(
        { error: 'Ese día todavía no llega: quién vino se marca desde el mismo día.' },
        { status: 400 });
    }
    // **Lo de la entrada** (2026-11-11; cambió el 2026-12-05, lo pidió el
    // cliente: *"se tiene que liberar antes, ellos preplanifican las
    // reservas… lunes 1am"*). Ya no espera la hora de apertura:
    // - **lo del día mismo** —si vino, cuántos llegaron, el valor final— se
    //   anota desde ese día, a cualquier hora (`yaLlego()`);
    // - **lo que es preparar** —sumar gente a la mesa, el aviso al jefe de
    //   turno— desde el lunes de su semana, a la 01:00 (`semanaLiberada()`).
    // *Quiénes vienen*, anotado antes de que lleguen, no es de la entrada (2026-11-30).
    const delDiaMismo = ['asistencia', 'llegaron', 'valorFinal'].some((k) => cambios[k] !== undefined);
    const dePreparar = ['avisoRecepcion', 'agregados']
      .some((k) => cambios[k] !== undefined && !(deVienen && k === 'agregados'));
    if (delDiaMismo && diaDeLaReserva && !yaLlego(diaDeLaReserva, hoy())) {
      return NextResponse.json({ error: 'Ese día todavía no llega: quién vino y el valor final se anotan desde el mismo día.' },
        { status: 400 });
    }
    if (dePreparar && diaDeLaReserva && !semanaLiberada(diaDeLaReserva, ahoraEnChile())) {
      return NextResponse.json({ error: 'La mesa de ese día se prepara desde el lunes de su semana, a la 01:00.' },
        { status: 400 });
    }
    // La anfitriona anota la entrada de hoy: lo de otros días es del jefe.
    if (delDiaMismo && conAsistencia && !puede(quien0.rol as Rol, 'reservas') && diaDeLaReserva && diaDeLaReserva !== hoy()) {
      return NextResponse.json({
        error: 'Solo se anota la recepción de hoy. Para otro día, avísale al jefe de turno.', permiso: true
      }, { status: 403 });
    }
    // **La plata la confirma pagos** (2026-11-13): un pago anotado a mano
    // —Pagada o Abonada— queda a nombre de quien lo anota y le llega a la
    // bandeja de pagos; si lo anota pagos, queda revisado. Las de Shopify
    // las cobra la tienda y las de una cotización van por sus cobros.
    if (antes && !/^\d+$/.test(String(antes.id ?? '').trim()) && !deCotizacion) {
      Object.assign(cambios, marcasDePago(antes, cambios, quien0.usuario, ahoraEnChile(),
        puede(quien0.rol as Rol, 'pagar')));
    }
    // **Lo que se cambia en el panel se queda** (2026-11-25, `camposQueCambian()`):
    // en una reserva de Shopify se anota qué campos cambió una persona, y la
    // tienda deja de reescribirlos en la próxima pasada.
    if (antes && /^\d+$/.test(String(antes.id ?? '').trim()) && !deCotizacion) {
      const nuevos = camposQueCambian(antes, cambios);
      if (nuevos.length) cambios.cambiadoEnPanel = marcaCambiado(antes.cambiadoEnPanel, nuevos, quien0.usuario, ahoraEnChile());
    }
    await editarReserva(fila, cambios);
    if (conPagos && antes) {
      await actualizarPagoDeReservaAMano(antes.id, { usuario: quien0.usuario, esPagos: puede(quien0.rol as Rol, 'pagar') });
    }
    // Los dos días, el de antes y el de después. Si no se movió es el mismo y
    // `empujarDias()` lo manda una sola vez.
    await empujarDias([antes?.fecha ?? '', cambios.fecha ?? antes?.fecha ?? '']);
    const quien = await quienEs(req);
    // Qué campos se tocaron, no sus valores: la bitácora es un rastro para
    // poder preguntar, no una copia de la planilla. Ver bitacora.ts.
    // La mesa se anota con lo que se anotó: es un registro para la gerencia.
    const deMesa = cambios.agregados !== undefined || cambios.valorFinal !== undefined;
    // El descuento, con su % y su motivo (2026-12-05): es plata.
    const fraseDescuento = !descuentoNuevo ? '' : Number(cambios.descuento) > 0
      ? ` · descuento −${cambios.descuento}% (${String(motivoDescuento ?? '').trim()})${cambios.aprobacion === POR_APROBAR ? ', por aprobar' : ''}`
      : ' · sin descuento';
    await anotar({ ...quien,
      accion: guarda.motivo ? 'Corrigió una reserva de un día cerrado' : deMesa ? 'Anotó la mesa' : 'Editó una reserva',
      detalle: (deMesa
        ? [antes?.nombre ?? `fila ${fila}`, antes?.fecha ?? '',
           deLlegada ? fraseLlegada : '',
           cambios.agregados !== undefined ? (resumenAgregados(cambios.agregados) || 'sin agregados') : '',
           cambios.valorFinal !== undefined ? (cambios.valorFinal == null ? 'sin valor final'
             : 'valor final ' + pesosCL(Number(cambios.valorFinal))) : ''].filter(Boolean).join(' · ')
        : `fila ${fila} · ${Object.keys(cambios).join(', ')}`) + fraseDescuento +
               (guarda.motivo ? ` · cambios: ${guarda.motivo}` : '') });
    return NextResponse.json({ ok: true, porAprobar: descuentoNuevo && cambios.aprobacion === POR_APROBAR });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const DELETE = conLecturas([], async function DELETE(req: Request, { params }: { params: { fila: string } }) {
  // **La anfitriona, solo la que anotó ella** (2026-12-26, `lib/borrarReserva.ts`):
  // no tiene `reservas`, así que entra con `asistencia` y se mira más abajo.
  const quienBorra = await quienEs(req);
  const esAnfitriona = quienBorra.rol === ROL.anfitrion;
  const no = await exigir(req, esAnfitriona ? 'asistencia' : 'reservas');
  if (no) return no;
  try {
    const filaPedida = Number(params.fila);
    if (!(filaPedida > 1)) return NextResponse.json({ error: 'Fila inválida.' }, { status: 400 });
    // Se lee ANTES de borrarla: después no queda de dónde sacar el nombre,
    // y "se borró la fila 7" no le sirve a nadie dentro de un mes. Con el
    // `id` de la dirección, la que se estaba mirando (`reservaDeLaFila()`).
    const idPedido = new URL(req.url).searchParams.get('id') ?? '';
    const antes = reservaDeLaFila(await leerReservas(), filaPedida, idPedido);
    if (idPedido && !antes) {
      return NextResponse.json({ error: 'Esa reserva ya no está en la planilla: recarga la página.' }, { status: 404 });
    }
    const fila = antes?.fila ?? filaPedida;
    if (esAnfitriona) {
      // Sin el `id` no se sabe cuál estaba mirando, y las filas se corren.
      if (!antes || !idPedido || !ofreceEliminar(antes, quienBorra, hoy(), false)) {
        return NextResponse.json({ error: NO_ES_TUYA, permiso: true }, { status: 403 });
      }
      if (conPlata(antes, cobrosDeReserva(await leerCobros(), antes.id).length)) {
        return NextResponse.json({ error: CON_PLATA }, { status: 409 });
      }
    } else {
      const ajena = await duenaDeLaReserva(req, antes);
      if (ajena) return ajena;
    }
    // **Borrar es del administrador, y solo una anotada a mano** (2026-11-25,
    // lo decidió el cliente: *"deja borrar para el administrador, por el caso
    // que se ingresó dos veces por error"*). Si no viene, *✕ Se cayó…*, que
    // deja el rastro (`/api/reservas/cayo`). Una de Shopify no se borra:
    // el pedido sigue vivo allá y la revisión de la mañana la volvía a anotar.
    if (quienBorra.rol !== ROL.admin && !esAnfitriona) {
      return NextResponse.json({
        error: 'Borrar una reserva es del administrador. Si no viene, márcala con ✕ Se cayó…', permiso: true
      }, { status: 403 });
    }
    if (antes && /^\d+$/.test(String(antes.id ?? '').trim())) {
      return NextResponse.json({
        error: 'Una reserva de Shopify no se borra: el pedido sigue vivo allá y volvería sola. '
             + 'Si no viene, márcala con ✕ Se cayó… (y cancela el pedido en Shopify).'
      }, { status: 409 });
    }
    // Una reserva de una cotización no se borra: su cotización la volvería
    // a escribir, y quedaría ganada sin reserva. Si el cliente cancela, se
    // marca cancelada, que libera el cupo y deja el rastro.
    const deCotizacion = antes ? (await reservasDeCotizaciones()).get(antes.id) : undefined;
    if (deCotizacion) {
      return NextResponse.json({
        error: `Esta reserva viene de la cotización N° ${folioDe({ id: deCotizacion })}, `
             + 'así que no se borra. Si el cliente cancela, márcala como cancelada: libera el cupo.'
      }, { status: 409 });
    }
    // El cuerpo es opcional en un DELETE: solo trae algo cuando es una
    // corrección de un día cerrado.
    const cuerpo = await req.json().catch(() => ({}));
    const guarda = await guardaDelDia(req, [antes?.fecha ?? ''], cuerpo?.correccion);
    if ('error' in guarda) return guarda.error;
    await borrarReserva(fila);
    // Borrar la única reserva de un día abierto lo deja sin nada que
    // informar, y entonces hay que sacarlo del calendario del socio. Eso lo
    // decide `empujarDias()`; acá solo se le dice qué día mirar.
    await empujarDias([antes?.fecha ?? '']);
    const quien = await quienEs(req);
    await anotar({ ...quien,
      accion: guarda.motivo ? 'Borró una reserva de un día cerrado' : 'Borró una reserva',
      detalle: (antes ? `${antes.nombre} · ${antes.fecha} · ${antes.personas} personas`
                      : `fila ${fila}`) +
               (guarda.motivo ? ` · cambios: ${guarda.motivo}` : '') });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
