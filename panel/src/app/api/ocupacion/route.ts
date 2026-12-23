import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_FECHAS, HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_CONFIG } from '@/lib/config';
import { HOJA_LINEAS, HOJA_PRESUPUESTOS, folioDe, cuentaComoPosible, estaMandada, estadoNormal, ESTADO_PRESUPUESTO,
         type Presupuesto } from '@/lib/presupuestos';
import { cotizadoPorDia, conDocumento, conUltimaNota } from '@/lib/cotizadoDelDia';
import { HOJA_NOTAS } from '@/lib/notas';
import { avisosDelSitio } from '@/lib/promociones';
import { avisosSinConfirmar } from '@/lib/envio';
import { HOJA_CLIENTES } from '@/lib/clientes';
import { HOJA_TRABAJADORES, HOJA_TURNOS, esPreparacion } from '@/lib/equipo';
import { HOJA_COLABORADORES } from '@/lib/extras';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { leerReservas, leerFechas, leerConfig, posiblesDeLosDias, leerPresupuestos, leerClientes, leerLineasPresupuesto,
  leerTrabajadores, leerColaboradores, leerVendedores } from '@/lib/datos';
import { HOJA_VENDEDORES } from '@/lib/vendedores';
import { HOJA_CAJA } from '@/lib/caja';
import { leerCaja, leerTurnos, leerNotas, leerCierres } from '@/lib/datos';
import { HOJA_CIERRES } from '@/lib/cierres';
import { puede, esSuya, type Rol } from '@/lib/auth';
import { veElEquipo } from '@/lib/listaCotizaciones';
import { pendientesDeExclusivo, pendientesDeCuenta, pendientesDeCondiciones, pendientesDeAcuerdos,
  pendientesDeCaja } from '@/lib/aprobaciones';
import { topesDe } from '@/lib/condiciones';
import { conCliente, grupoDe } from '@/lib/cotizar';
import { ocupacionDeTodos } from '@/lib/ocupacion';
import { diasAbiertosEntre, hoy, sumarDias, esFecha } from '@/lib/fechas';
import type { FechaHabil } from '@/lib/tipos';
import { firmaDe } from '@/lib/cambios';

export const dynamic = 'force-dynamic';

/**
 * La ocupación de los días que vienen.
 *
 * **Hasta dónde llega lo decide `dias_a_futuro` de la configuración**, no un
 * número en el código. Antes eran "los próximos 8 días abiertos", fijos: el
 * panel mostraba cuatro fines de semana y los 90 días configurados no se
 * veían por ninguna parte.
 *
 * Los días salen de TRES lugares que se unen:
 *
 *   1. La regla —qué días de la semana se abre— dentro de la ventana.
 *   2. **Lo que haya en la hoja dentro de esa ventana**, aunque no calce con
 *      la regla. Un viernes abierto a mano para un feriado es justamente lo
 *      que no hay que esconder.
 *   3. **Los días que tienen alguna reserva**, aunque no estén en ninguna de
 *      las dos listas. Faltaba, y el síntoma era feo: una reserva anotada a
 *      mano para un miércoles —un evento privado, por ejemplo— quedaba
 *      invisible en el panel. La reserva existía en la planilla y el día
 *      simplemente no se dibujaba.
 *
 * Un día que la regla abre pero que todavía no está en la hoja se muestra
 * igual, en gris y con capacidad 0: así se ve cuáles faltan por abrir, en
 * vez de que simplemente no aparezcan.
 *
 * **La ventana parte hoy salvo que se pida otra** (`desde` y `hasta`), y eso
 * último se agregó el 2026-11-01 para arreglar un error que se veía feo.
 * `/turnos` y `/extras` dibujan **cualquier mes**, incluidos los que ya
 * pasaron, y pedían esta ocupación una sola vez y sin parámetros: para un
 * mes de atrás no venía ningún día, así que **todo sábado con equipo se leía
 * como "preparación"** —la regla es "tiene equipo y no recibe público", y
 * sin ocupación ningún día recibe público— y la tarjeta además decía 0
 * personas. Lo notó el cliente mirando octubre.
 */
export const GET = conLecturas([HOJA_RESERVAS, HOJA_FECHAS, HOJA_CONFIG, HOJA_PRESUPUESTOS, HOJA_LINEAS, HOJA_CLIENTES,
  HOJA_TRABAJADORES, HOJA_COLABORADORES, HOJA_VENDEDORES, HOJA_CAJA, HOJA_TURNOS, HOJA_NOTAS, HOJA_CIERRES], async function GET(req: Request) {
  const no = await exigirVer(req, 'ver');
  if (no) return no;
  try {
    // El parámetro sigue existiendo para poder pedir otra ventana a mano,
    // pero el valor de siempre sale de la planilla.
    const pedido = Number(new URL(req.url).searchParams.get('dias'));
    const [reservas, fechas, cfg, posibles] = await Promise.all([
      leerReservas(), leerFechas(), leerConfig(),
      // Lo cotizado y sin confirmar. Viaja aparte y no entra en ninguna
      // cuenta del cupo: ver `ocupacionDe()`. Si no se puede leer vuelve
      // vacío, porque una falla de la capa comercial no puede dejar sin
      // calendario a quien vino a mirar las reservas.
      posiblesDeLosDias(hoy())
    ]);

    // Un rango explícito manda sobre la ventana de siempre: es lo que piden
    // los calendarios que se mueven de mes en mes. Lo que no venga, o venga
    // mal escrito, cae en el comportamiento de antes.
    const q = new URL(req.url).searchParams;
    const desde = esFecha(q.get('desde') ?? '') ? q.get('desde')! : hoy();
    const hasta = esFecha(q.get('hasta') ?? '')
      ? q.get('hasta')!
      : sumarDias(desde, pedido > 0 ? pedido : cfg.diasAFuturo);

    const porFecha = new Map(fechas.map((f) => [f.fecha, f]));
    const porRegla = diasAbiertosEntre(desde, hasta, cfg.diasAbiertos);

    const enLaVentana = (f: string) => f >= desde && f <= hasta;
    // Lo de la hoja que cae en la ventana y que la regla no habría incluido.
    const aMano = fechas.map((f) => f.fecha).filter(enLaVentana);
    // Y los días que tienen reservas, estén donde estén. Una reserva sin su
    // día dibujado es una reserva que nadie va a ver.
    const conReservas = reservas.map((r) => r.fecha).filter(enLaVentana);
    // **Y los que tienen una cotización mandada** (2026-11-28, lo pidió el
    // cliente: *"cuando se marca mandado… me gustaría que en reservas también
    // ya aparece el día con esa cotización"*, y *"en turnos y extras
    // también"*). Un viernes que no es de la regla ni se abrió no salía en
    // Reservas, Turnos ni Extras aunque Cotizaciones lo mostrara. Sale sin
    // cupo, como cualquier día que no está en la hoja: no se abre solo.
    const conCotizacion = [...posibles.keys()].filter(enLaVentana);
    // **Y los días con equipo asignado, si la pantalla los pide**
    // (2026-12-07, lo pidió el cliente: *"en reservas también se deberían ver
    // los días de preparación"*; un viernes con equipo y sin abrir no salía).
    // Solo con `?preparacion=1`, que manda el calendario de Reservas: Turnos
    // y Extras deducen la preparación de que el día NO venga acá, y
    // mandárselo les cambiaría la cuenta. `Turnos` va en la tanda: ninguna
    // llamada más a Google.
    const pidePreparacion = q.get('preparacion') === '1';
    const conEquipo = new Set(pidePreparacion
      ? (await leerTurnos().catch(() => [])).map((t) => t.fecha).filter(enLaVentana) : []);
    // **Y los días con un candidato o un borrador que esta cuenta ve**
    // (2026-12-07, lo pidió el cliente: *"los vendedores, encargados de
    // operaciones para arriba deberían ver en reservas también los días con
    // borradores, candidatos"*; eligió *igual que Cotizaciones*). Solo con
    // `?sinMandar=1`, que manda el calendario de Reservas, y solo a quien
    // cotiza: el vendedor ve lo suyo; operaciones, pagos, la gerencia y el
    // administrador, todo (`veElEquipo()`). `Presupuestos` ya venía en la
    // tanda: ninguna lectura más.
    const { rol, usuario } = await quienEs(req);
    const veSinMandar = q.get('sinMandar') === '1' && puede(rol as Rol, 'presupuestos');
    const sinMandarDe = (p: Presupuesto) => veElEquipo(rol) || esSuya(usuario, p.creadoPor);
    const conSinMandar = new Set(veSinMandar
      ? (await leerPresupuestos().catch(() => [] as Presupuesto[]))
        .filter((p) => esFecha(p.fecha) && enLaVentana(p.fecha) && !estaMandada(p.estado) && cuentaComoPosible(p, hoy())
          && ([ESTADO_PRESUPUESTO.candidato, ESTADO_PRESUPUESTO.borrador] as string[]).includes(estadoNormal(p.estado))
          && sinMandarDe(p))
        .map((p) => p.fecha)
      : []);

    const dias: FechaHabil[] = [...new Set([...porRegla, ...aMano, ...conReservas, ...conCotizacion, ...conEquipo, ...conSinMandar])]
      .sort().map(
      (f) => porFecha.get(f) ?? {
        // Capacidad 0 a propósito, no el cupo normal: un día que todavía no
        // está en la hoja no está abierto, y mostrarlo con 60 lugares diría
        // que se puede reservar.
        fecha: f, capacidad: 0, apertura: cfg.horaApertura,
        // Estado VACIO, no "Sin definir": estaCerrado() cierra todo lo que
        // no reconoce —a propósito, falla cerrando— y con ese texto un día
        // que nadie configuró todavía salía marcado como CERRADO, que es
        // otra cosa. En blanco se lee como "sin novedad", que es lo que es.
        estado: '', notas: '', fila: -1
      }
    );
    // Un día CERRADO no se muestra: cerrarlo es decir "este día no existe
    // para nosotros", y dejarlo en el calendario es ensuciar la vista con
    // algo que no hay que hacer. Se reabre desde "Agregar fecha", que
    // avisa que esa fecha ya estaba.
    //
    // **Salvo que tenga reservas.** Ahí hay gente que ya reservó y a la
    // que probablemente haya que llamar: esconder el día escondería a esas
    // personas, que es el único resultado peor que una vista sucia.
    const ocupacion = ocupacionDeTodos(reservas, dias, cfg.cortes, posibles)
      // **O que tenga algo cotizado.** Mismo motivo que las reservas: si
      // alguien cotizó un día que después se cerró, esconderlo escondería
      // una conversación abierta con un cliente.
      // **O equipo asignado** (2026-12-07): es un día de preparación, y se
      // marca como tal si además no recibe público ni tiene reservas.
      .map((o) => (conEquipo.has(o.fecha) && esPreparacion({ conEquipo: true,
        abierto: !o.bloqueada && o.capacidad > 0, personas: o.tomadas }) ? { ...o, preparacion: true } : o))
      .filter((o) => !o.bloqueada || o.tomadas > 0 || o.presupuestos > 0 || conEquipo.has(o.fecha) || conSinMandar.has(o.fecha));

    // La firma de lo que se leyó (2026-11-12): con ella la pantalla sabe, al
    // revisar `/api/cambios`, si lo que tiene sigue al día. Sale de las
    // mismas lecturas, así que no cuesta nada más.
    // **Los pedidos de liberar un día para un evento exclusivo** (2026-11-12),
    // para la bandeja de quien decide (`exclusividad`). Salen de la misma
    // tanda: `Presupuestos` ya venía por lo cotizado, y `Clientes` se sumó a
    // la precarga para el nombre. Ninguna lectura más.
    let exclusivos: ReturnType<typeof pendientesDeExclusivo> = [];
    let condiciones: ReturnType<typeof pendientesDeCondiciones> = [];
    let acuerdos: ReturnType<typeof pendientesDeAcuerdos> = [];
    // **Las condiciones especiales pedidas** (2026-11-23, `condiciones.ts`),
    // para quien puede aprobarlas: de la misma tanda de `Presupuestos`.
    const veCondiciones = puede(rol as Rol, 'showBajoMinimo');
    // **Los acuerdos adicionales** (2026-11-23, `acuerdos.ts`): para quien paga.
    const veAcuerdos = puede(rol as Rol, 'pagar');
    if (puede(rol as Rol, 'exclusividad') || veCondiciones || veAcuerdos) {
      const [pres, clientes] = await Promise.all([leerPresupuestos(), leerClientes()]);
      const porId = new Map(pres.map((p) => [p.id, p]));
      const folio = (id: string) => folioDe({ id: grupoDe(porId.get(id) ?? { id, grupo: '' }) });
      const conNombre = pres.map((p) => conCliente(p, clientes));
      if (puede(rol as Rol, 'exclusividad')) {
        exclusivos = pendientesDeExclusivo(conNombre, reservas, hoy(), cfg.exclusivoDias, folio);
      }
      if (veCondiciones) condiciones = pendientesDeCondiciones(conNombre, topesDe(cfg), hoy(), folio);
      if (veAcuerdos) acuerdos = pendientesDeAcuerdos(conNombre, hoy(), (await leerCierres().catch(() => [])).map((c) => c.fecha), folio);
    }
    // **Las cuentas y tarifas por confirmar** (2026-11-13, `plata.ts`), solo
    // para pagos: las cambió alguien que no es pagos. `Trabajadores` y
    // `Colaboradores` se sumaron a la precarga: ninguna lectura más.
    // **Desde el 2026-12-01**: la tarifa la confirma operaciones hacia arriba
    // (`aprobar`); el trato de un socio, solo pagos o la gerencia (`pagar`).
    const cuentas = puede(rol as Rol, 'aprobar')
      ? pendientesDeCuenta(await leerTrabajadores().catch(() => []), await leerColaboradores().catch(() => []),
        puede(rol as Rol, 'pagar') ? (await leerVendedores().catch(() => [])).filter((f) => f.tipo === 'socio') : [])
      : [];
    // **La caja chica** (2026-11-23, `caja.ts`): las entregas por recibir de
    // esta cuenta y, para pagos, cuántos movimientos faltan por revisar.
    // `Caja chica` se sumó a la precarga: ninguna lectura más.
    const recibe = puede(rol as Rol, 'recibirCaja');
    const revisa = puede(rol as Rol, 'pagar');
    const caja = recibe || revisa
      ? pendientesDeCaja(await leerCaja().catch(() => []), { usuario }, { recibe, revisa }) : [];
    // **Las cotizaciones del sitio que esta cuenta no ha visto** (2026-11-23):
    // la ventana que le avisa al entrar. `Presupuestos`, sus líneas y
    // `Clientes` ya venían en la tanda: ninguna lectura más.
    // **Y las listas que no ha confirmado como mandadas** (2026-11-25,
    // `lib/envio.ts`): el segundo grupo de la misma ventana, de lo mismo.
    const { delSitio, sinConfirmar } = puede(rol as Rol, 'presupuestos')
      ? await (async () => {
        const [pres, clientes, lineas] = await Promise.all([leerPresupuestos(), leerClientes(), leerLineasPresupuesto()]);
        const conNombre = pres.map((p) => conCliente(p, clientes));
        return {
          delSitio: avisosDelSitio(conNombre, lineas, { usuario, asigna: puede(rol as Rol, 'asignarVendedor') }, hoy()),
          sinConfirmar: avisosSinConfirmar(conNombre, lineas, usuario, hoy())
        };
      })().catch(() => ({ delSitio: [], sinConfirmar: [] }))
      : { delSitio: [], sinConfirmar: [] };
    // **Lo cotizado de cada día, cotización por cotización** (2026-12-01,
    // `lib/cotizadoDelDia.ts`): lo que se abre al apretar la pastilla *N
    // cotizaciones · N posibles*, con quién la gestiona. Para todos los que ven
    // el calendario (lo decidió el cliente). `Presupuestos`, sus líneas y
    // `Clientes` ya venían en la tanda: ninguna lectura más.
    const cotizado = await (async () => {
      const [pres, clientes, lineas, notas] = await Promise.all([leerPresupuestos(), leerClientes(), leerLineasPresupuesto(),
        leerNotas().catch(() => [])]);
      // **Con la última nota de cada una** (2026-12-16): `Notas` va en la tanda.
      return conDocumento(conUltimaNota(cotizadoPorDia(pres.map((p) => conCliente(p, clientes)), lineas, hoy(), veSinMandar ? sinMandarDe : undefined),
        pres, notas), puede(rol as Rol, 'verCotizacion'));
    })().catch(() => ({}));
    return NextResponse.json({ ocupacion, config: cfg, firma: firmaDe(reservas, fechas), exclusivos, cuentas, condiciones, acuerdos, caja, delSitio, sinConfirmar,
      cotizado, abreCotizaciones: puede(rol as Rol, 'presupuestos') });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
