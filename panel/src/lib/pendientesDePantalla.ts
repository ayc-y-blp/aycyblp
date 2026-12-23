/**
 * **Los pendientes de cada pantalla, contados en un solo lugar** (2026-12-01,
 * segunda etapa de *🔔 Pendientes*; lo pidió el cliente: *"dale con la segunda
 * etapa"*). Hasta ese día Reservas y Cotizaciones armaban sus pendientes
 * dentro de la pantalla, así que *Mi panel* no tenía de dónde sacar el número
 * de sus dos accesos. Acá está la cuenta, pura: la usan las dos pantallas y
 * la ruta `/api/pendientes`, **así el número de *Mi panel* es el del botón de
 * cada pantalla** y no una segunda cuenta que se pueda desfasar.
 */
import { puede, esSuya, type Rol } from './auth.ts';
import {
  pendientesDeAprobar, pendientesDeCupo, pendientesDeSobrecupo, juntarPendientes, pendientesDePago,
  pendientesDeDescuentoVisto, type Pendiente, type PendienteExclusivo, type PendienteCuenta,
  type PendienteCondiciones, type PendienteAcuerdos, type PendienteCaja
} from './aprobaciones.ts';
import type { Reserva, FechaHabil, Ocupacion } from './tipos.ts';
import {
  estadoVisible, lineasDe, totalDe, porVencer, vencidoSinCerrar, porCoordinar, ESTADO_PRESUPUESTO,
  type Presupuesto, type LineaPresupuesto
} from './presupuestos.ts';
import { grupoDe } from './cotizar.ts';
import { agendaDe, paraHoy } from './agenda.ts';
import { gruposPorConfirmar } from './envio.ts';
import { avisosDeCobro, porRevisar } from './cobros.ts';
import { faltaDevolver } from './cancelacion.ts';

/** Lo que la portada ya tiene cargado y de donde salen sus pendientes. */
export interface DatosDeReservas {
  hoy: string;
  rol: string;
  reservas: Reserva[];
  deCotizacion: Parameters<typeof pendientesDePago>[1];
  cuentas: PendienteCuenta[];
  acuerdos: PendienteAcuerdos[];
  exclusivos: PendienteExclusivo[];
  condiciones: PendienteCondiciones[];
  caja: PendienteCaja[];
  fechasHoja: FechaHabil[];
  dias: Ocupacion[];
  capacidadMaxima: number;
}

/**
 * **La bandeja de Reservas** (2026-11-12): lo que el gerente, quien paga o el
 * administrador tienen que aprobar o revisar. Salió tal cual de `CalendarView`.
 *
 * - **La plata la confirma pagos** (2026-11-13, `plata.ts`): los pagos
 *   anotados a mano, los descuentos ya aplicados y las cuentas cambiadas le
 *   llegan solo a quien tiene `pagar`.
 * - Los pedidos de evento exclusivo, las condiciones y la caja los arma el
 *   servidor: vienen solo para quien los decide.
 * - **Subir el cupo es del gerente o más arriba** (`cupo`): los pedidos del
 *   encargado y los días sobre su cupo.
 */
export function pendientesDeReservas(d: DatosDeReservas): Pendiente[] {
  const rol = d.rol as Rol;
  const dePagos = puede(rol, 'pagar')
    ? juntarPendientes(pendientesDePago(d.reservas, d.deCotizacion), pendientesDeDescuentoVisto(d.reservas), d.cuentas, d.acuerdos) : [];
  const descuentos = juntarPendientes(puede(rol, 'aprobar') ? pendientesDeAprobar(d.reservas) : [], d.exclusivos, dePagos,
    d.condiciones, d.caja);
  if (!puede(rol, 'cupo')) return descuentos;
  const tomadas = Object.fromEntries(d.dias.map((x) => [x.fecha, x.tomadas]));
  const pedidos = pendientesDeCupo(d.fechasHoja, d.hoy, tomadas);
  const conPedido = new Set(pedidos.map((p) => p.fecha));
  return juntarPendientes(descuentos, pedidos, pendientesDeSobrecupo(d.dias, d.capacidadMaxima, d.hoy, conPedido));
}

/** Lo que `/api/presupuestos` manda y de donde salen *Tus pendientes*. */
export interface DatosDeCotizaciones {
  hoy: string;
  usuario: string;
  rol: string;
  presupuestos: Presupuesto[];
  lineas: LineaPresupuesto[];
  cobros?: { presupuesto: string; monto: number; concepto?: string; revisadoPor?: string }[];
  condiciones?: { anticipoPct: number; saldoDias: number };
  seguimiento?: { dias?: number; antesEvento?: number };
  sinConfirmar?: unknown[];
  /** Reservas con la mesa cobrada y el día cerrado (2026-12-23): ver `avisosDeCobro()`. */
  mesasCobradas?: string[];
}

/**
 * Las cotizaciones de la cuenta: las que creó, **con su grupo de alternativas
 * entero** (si una es suya, van todas, para no mostrar una A sin su B).
 */
export function cotizacionesPropias(d: Pick<DatosDeCotizaciones, 'presupuestos' | 'usuario'>): Presupuesto[] {
  const grupos = new Set(d.presupuestos.filter((p) => esSuya(d.usuario, p.creadoPor)).map((p) => grupoDe(p)));
  return d.presupuestos.filter((p) => grupos.has(grupoDe(p)));
}

/**
 * ***Tus pendientes* de Cotizaciones**, cada tipo con su lista.
 *
 * **Son de cada cuenta** (2026-11-13, lo pidió el cliente: *"que solo le
 * aparecen las reservas que él mismo tiene que arreglar, separado por
 * cuenta"*): por vencer, la agenda de hoy, vencidas, por coordinar, saldos y
 * *pagó y falta ganarla* salen de **las suyas**. Los del rol —cobros por
 * revisar y devoluciones— son de quien paga, de todas las cotizaciones.
 */
export function pendientesDeCotizaciones(d: DatosDeCotizaciones) {
  const hoy = d.hoy;
  const cobros = d.cobros ?? [];
  const propias = cotizacionesPropias(d);
  const pronto = propias.filter((p) => porVencer(p, hoy));
  const cfgSeg = { seguimientoDias: d.seguimiento?.dias ?? 5, avisoEvento: d.seguimiento?.antesEvento ?? 14 };
  // Cada cotización en una sola sección (2026-11-26, `agendaDe(…, { unaVez })`).
  const agendaMia = agendaDe(propias, hoy, cfgSeg, { unaVez: true, listas: gruposPorConfirmar(d.presupuestos, d.lineas, hoy) });
  const deHoyMia = [...agendaMia.contactar, ...agendaMia.redactar].filter(paraHoy);
  const vencidas = propias.filter((p) => vencidoSinCerrar(p, hoy));
  // **Lo que falta coordinar con otras empresas** (2026-11-23): el karting o
  // el taller de queso de una cotización viva o ganada, con el evento por
  // venir, que nadie marcó *🤝 Ya lo coordiné*.
  const porCoordinarMias = propias
    .filter((p) => ['Candidato', 'Borrador', 'Enviada', 'Negociación', 'Ganada'].includes(p.estado) && (!p.fecha || p.fecha >= hoy))
    .map((p) => ({ p, faltan: porCoordinar(p, d.lineas) }))
    .filter((x) => x.faltan.length > 0);
  // **Los avisos de plata** (2026-11-10): anticipo pagado sin ganar, y el
  // saldo de una ganada que vence pronto o ya venció. Ver `avisosDeCobro()`.
  const cobrosDeEstas = (lista: Presupuesto[]) => avisosDeCobro(
    lista.map((p) => ({ ...p, total: totalDe(lineasDe(d.lineas, p.id), p) })),
    cobros as Parameters<typeof avisosDeCobro>[1], d.condiciones ?? { anticipoPct: 30, saldoDias: 3 }, hoy,
    [ESTADO_PRESUPUESTO.rechazado, ESTADO_PRESUPUESTO.noElegida], d.mesasCobradas ?? []);
  const avisos = cobrosDeEstas(propias);
  const porId = new Map(d.presupuestos.map((p) => [p.id, p]));
  const paga = puede(d.rol as Rol, 'pagar');
  // **La plata sin decidir** (2026-12-23, lo decidió el cliente): la diferencia
  // de una mesa ya cobrada la ve solo pagos; un anticipo de un evento que pasó
  // sin ganarse, su vendedor y pagos (que ve las de todos).
  const deTodas = paga ? cobrosDeEstas(d.presupuestos) : null;
  const diferencias = deTodas?.diferencia ?? [];
  const pasoSinGanar = (deTodas ?? avisos).anticipoPasado;
  // **Cobros por revisar** (2026-11-10): solo para quien hace los pagos. Uno
  // por cotización, con cuántos y cuánto; de todas las cotizaciones.
  const sinRevisar = new Map<string, { n: number; monto: number }>();
  if (paga) {
    for (const c of porRevisar(cobros.map((c) => ({ ...c, revisadoPor: c.revisadoPor ?? '' })))) {
      const p = porId.get(c.presupuesto);
      if (!p) continue;
      // Una cancelada ya no pide revisar lo cobrado: lo que queda es la
      // devolución, que tiene su propio aviso (2026-11-11).
      if (estadoVisible(p, hoy) === ESTADO_PRESUPUESTO.cancelada) continue;
      const a = sinRevisar.get(c.presupuesto) ?? { n: 0, monto: 0 };
      sinRevisar.set(c.presupuesto, { n: a.n + 1, monto: a.monto + c.monto });
    }
  }
  // **Devoluciones por hacer** (2026-11-11): las canceladas con algo acordado
  // devolver que todavía no se anotó. Solo para quien paga.
  const porDevolver = paga
    ? d.presupuestos
      .filter((p) => estadoVisible(p, hoy) === ESTADO_PRESUPUESTO.cancelada && p.devolucion > 0)
      .map((p) => ({ p, falta: faltaDevolver(p.devolucion,
        cobros.filter((c) => c.presupuesto === p.id).map((c) => ({ monto: c.monto, concepto: c.concepto ?? '' }))).falta }))
      .filter((x) => x.falta > 0)
    : [];
  return { propias, pronto, agendaMia, deHoyMia, vencidas, porCoordinarMias, avisos, porId, sinRevisar, porDevolver, diferencias, pasoSinGanar,
    sinConfirmar: (d.sinConfirmar ?? []).length };
}

/**
 * El número del botón *🔔 Pendientes* de Cotizaciones y si va en rojo: la
 * suma de cada tipo, rojo con una devolución por hacer, un saldo vencido o
 * algo atrasado en la agenda. Es lo que `Pendientes` saca de sus pastillas.
 */
export function cuentaDeCotizaciones(p: ReturnType<typeof pendientesDeCotizaciones>): { n: number; rojo: boolean } {
  const n = p.sinConfirmar + p.porDevolver.length + p.avisos.saldo.length + p.sinRevisar.size + p.avisos.anticipoSinGanar.length
    + p.deHoyMia.length + p.pronto.length + p.porCoordinarMias.length + p.vencidas.length
    + p.diferencias.length + p.pasoSinGanar.length;
  const rojo = p.porDevolver.length > 0 || p.avisos.saldo.some((a) => a.dias < 0) || p.deHoyMia.some((x) => x.cuando === 'atrasado');
  return { n, rojo };
}
