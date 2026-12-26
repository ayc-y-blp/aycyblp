/**
 * **La recepción de hoy** (2026-11-11): lo justo para recibir a la gente en
 * la entrada, y nada más. Las reservas de **hoy** —nunca otro día—, con
 * quién, cuántos, qué menús, si vino, cuántos llegaron y el aviso al jefe
 * de turno. Sin contacto: la anfitriona no lo necesita para recibir a nadie.
 *
 * **Y cómo ingresarla en Fudo** (2026-11-11, lo pidió el cliente): ya pagó y
 * va como pago directo, o es solo reserva y se cobra sin descuento. Llega
 * armado (`comoIngresar()`), no los datos del pago con que se arma.
 *
 * Con el permiso `asistencia`. Dice además si el día está cerrado, para que
 * la pantalla lo diga en vez de dejar apretar y fallar. **Ya no espera la hora
 * de apertura** (2026-12-05, lo pidió el cliente).
 */
import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_CIERRES } from '@/lib/cierres';
import { HOJA_FECHAS, HOJA_RESERVAS, esManual } from '@/lib/columnas';
import { HOJA_CONFIG } from '@/lib/config';
import { HOJA_MENUS } from '@/lib/menus';
import { HOJA_PRESUPUESTOS, HOJA_LINEAS } from '@/lib/presupuestos';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { puede, ROL } from '@/lib/auth';
import { leerReservas, leerFechas, leerConfig, leerCierres, leerMenus, reservasDeCotizaciones,
         leerPresupuestos, leerLineasPresupuesto } from '@/lib/datos';
import { comoIngresar, acordadosPorReserva, type Acordado } from '@/lib/fudo';
import { cambiosPorReserva, ojoDeLosDias, diasDelAviso, type TextoCambiado } from '@/lib/textoCambiado';
import { hoy } from '@/lib/fechas';
import { yaLlego, estaCerrado as diaCerrado } from '@/lib/cierres';
import { ocupaLugar } from '@/lib/ocupacion';
import { ofreceEliminar, conPlata } from '@/lib/borrarReserva';
import { paraReservar, TIPO_PRODUCTO } from '@/lib/menus';
import { opcionesParaAgregar } from '@/lib/mesa';
import { menuEfectivo, personasEfectivas } from '@/lib/rectificacion';
import { alcanceDeContacto, recortarReserva } from '@/lib/privacidad';
import { partesMarca, firmaPago } from '@/lib/plata';

export const dynamic = 'force-dynamic';

export const GET = conLecturas([HOJA_RESERVAS, HOJA_FECHAS, HOJA_CONFIG, HOJA_CIERRES, HOJA_MENUS, HOJA_PRESUPUESTOS, HOJA_LINEAS], async function GET(req: Request) {
  const no = await exigirVer(req, 'asistencia');
  if (no) return no;
  try {
    const fecha = hoy();
    const [reservas, fechas, cfg, cierres, menus, deCot] = await Promise.all([
      leerReservas(), leerFechas(), leerConfig(), leerCierres().catch(() => []),
      leerMenus(), reservasDeCotizaciones().catch(() => new Map<string, string>())
    ]);
    // **Lo acordado en la cotización ganada** (2026-11-20, lo decidió el
    // cliente): lo ven el encargado de turno, operaciones y los de arriba
    // —los que tienen `ver`—. **La anfitriona no**: ella sigue con la caja de
    // siempre. Sale de la misma tanda de lecturas.
    const quien = await quienEs(req);
    // **Quién gestionó cada reserva** (2026-12-01, regla *se ve en todas
    // partes*): quien vendió la cotización o quien la anotó. `Presupuestos` ya
    // viene en la tanda de esta ruta: ninguna lectura más.
    const cotizaciones = await leerPresupuestos().catch(() => []);
    const vendio = new Map(cotizaciones.filter((p) => p.idReserva).map((p) => [p.idReserva, String(p.creadoPor ?? '').trim()]));
    const lineasCot = puede(quien.rol, 'ver') ? await leerLineasPresupuesto().catch(() => []) : [];
    const acordados = puede(quien.rol, 'ver')
      ? acordadosPorReserva(cotizaciones, lineasCot, menus)
      : new Map<string, Acordado>();
    // **⚠ Ojo: condiciones especiales** (2026-12-04, `lib/textoCambiado.ts`):
    // lo que la cotización ganada cambió de un producto, en cada reserva y en
    // el aviso de arriba con lo de hoy y de mañana. De las mismas líneas.
    const cambiados: Map<string, TextoCambiado[]> = cambiosPorReserva(cotizaciones, lineasCot, menus);
    const apertura = fechas.find((f) => f.fecha === fecha)?.apertura || cfg.horaApertura;
    const cobrar = puede(quien.rol, 'caja');
    const alcance = alcanceDeContacto(quien.rol, quien.gerencia);
    // Los menús que se pueden agregar a una mesa (2026-11-17, `mesa.ts`).
    const delSitio = paraReservar(menus).map((m) => m.nombre);
    return NextResponse.json({
      fecha, apertura,
      // **Sin esperar la hora de apertura** (2026-12-05, lo pidió el cliente:
      // se prepara desde el lunes de la semana). La Recepción es de hoy, así
      // que está abierta todo el día; queda el campo por si mira otro día.
      abierta: yaLlego(fecha, hoy()),
      // Los descuentos estándar, para *✎ Editar* (2026-12-05, `ElegirDescuento`).
      descuentos: cfg.descuentos,
      cerrado: diaCerrado(cierres, fecha),
      reservas: reservas.filter((r) => r.fecha === fecha && ocupaLugar(r)).map((r) => ({
        fila: r.fila, id: r.id, nombre: r.nombre, personas: r.personas, menu: r.menu,
        asistencia: r.asistencia, llegaron: r.llegaron ?? null,
        avisoRecepcion: r.avisoRecepcion ?? '',
        ingreso: comoIngresar(r, menus, deCot.has(r.id), acordados.get(r.id)),
        // **La mesa** (2026-11-17): lo que se sumó, el valor final y con qué
        // se puede sumar. El valor final lo anota ella misma: no es un dato
        // que se le esconda.
        agregados: r.agregados ?? '', valorFinal: r.valorFinal ?? null, mesaCerrada: r.mesaCerrada ?? '',
        // En qué mesa se sentó (2026-11-28).
        numeroMesa: r.numeroMesa ?? '',
        // Las ventas de Fudo elegidas (2026-12-20).
        ventasFudo: r.ventasFudo ?? '',
        // Con cuáles va unida (2026-12-26, `lib/unidas.ts`).
        unidaCon: r.unidaCon ?? '',
        // **🗑 Eliminar** (2026-12-26): solo la que anotó ella; con plata, la ve la encargada.
        eliminar: !ofreceEliminar(r, quien, fecha, deCot.has(r.id)) ? '' : conPlata(r) ? 'plata' : 'si',
        textoCambiado: cambiados.get(r.id) ?? [],
        gestiona: vendio.get(r.id) || String(r.anotadaPor ?? '').trim(),
        // El show de quien come a la carta, para cobrarlo (2026-11-28).
        showAparte: r.showAparte ?? '',
        // El precio escrito de un menú (2026-11-29): la mesa lo muestra en su ✎.
        precios: r.precios ?? '',
        opciones: opcionesParaAgregar(r.menu, delSitio),
        // Lo reservado (o lo ya rectificado): de ahí parte *¿Quiénes llegaron?* (2026-11-29).
        menuBase: menuEfectivo(r), personasBase: personasEfectivas(r),
        // **🏷 El descuento** (2026-12-05, `ElegirDescuento`): para que *✎ Editar* lo muestre.
        descuento: r.descuento ?? null, rectificacion: r.rectificacion ?? '', aprobacion: r.aprobacion ?? '',
        // **✎ Editar, también desde la Recepción** (2026-11-30, `EditarComprada`):
        // si es de Shopify (lo comprado va con candado), si viene de una
        // cotización (se cambia allá), la nota y si ya pagó.
        manual: esManual(r.id), deCotizacion: deCot.has(r.id), notaPago: r.notaPago ?? '',
        pagada: String(r.estadoPago ?? '').trim().toLowerCase() === 'paid', fecha: r.fecha,
        // El teléfono, como lo puede ver esta cuenta (`privacidad.ts`): la
        // anfitriona y el encargado, el de hoy en adelante.
        ...(() => { const v = recortarReserva(r, alcance, { hoy: fecha, propia: false });
          return { telefono: v.telefono ?? '', contactoTapado: !!v.contactoTapado }; })(),
        // **El pago, para cobrar la mesa** (2026-11-23, `cobroLocal.ts`): solo
        // a quien cobra (`caja`). La anfitriona no lo recibe.
        ...(cobrar ? {
          estadoPago: r.estadoPago, monto: r.monto, abonado: r.abonado ?? null, cobroLocal: r.cobroLocal ?? '',
          comprobanteCobro: r.comprobanteCobro ? 'sí' : '', cobroCerrado: r.cobroCerrado ?? '',
          cobroRevisado: !!r.cobroLocal && partesMarca(r.pagoRevisado)?.firma === firmaPago(r)
        } : {})
      })),
      cobrar,
      // El aviso grande: las reservas de hoy y de mañana con algo cambiado.
      ojo: ojoDeLosDias(reservas.filter((r) => diasDelAviso(fecha).includes(r.fecha) && ocupaLugar(r)), cambiados, fecha, cierres.map((c) => c.fecha)),
      // **Anotar una reserva de hoy desde la Recepción** (2026-11-28, lo pidió
      // el cliente): la anfitriona (solo hoy) y quien ya anota reservas. Con
      // los menús del sitio y sus precios, que son públicos.
      anotar: quien.rol === ROL.anfitrion || puede(quien.rol, 'anotar'),
      // Pasar lo de Fudo al panel —usar su total, cargar la reserva— es de la
      // encargada de turno hacia arriba (2026-12-01); la anfitriona lo ve.
      confirmaFudo: puede(quien.rol, 'equipo'),
      menus: delSitio,
      // Con el show (2026-11-28): su precio propone el del show a la carta.
      catalogo: menus.filter((m) => m.activo && (paraReservar(menus).includes(m) || m.tipo === TIPO_PRODUCTO.show))
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
