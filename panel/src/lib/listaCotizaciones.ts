/**
 * **La lista de cotizaciones: la vista de la gerencia** (2026-11-17, lo
 * pidió el cliente: *"una sobrevista gerencial… permite buscar dentro de una
 * lista, filtrar por vendedor y hace distintos resúmenes"*). Se armó mirando
 * la *Lista* del CRM antiguo —sus seis tarjetas, los cierres por mes, los
 * filtros por etapa y por vendedor, el rango de fechas— y pasándola por las
 * reglas del panel. Reemplaza a *🔎 Buscar*: eran dos listas de lo mismo.
 *
 * Decidido con el cliente el mismo día:
 * - **El vendedor ve sus números**; las tarjetas de todo el equipo y *Por
 *   vendedor / Por socio* son de quien ve ventas: pagos, gerencia general,
 *   administrador **y el encargado de operaciones** (`veElEquipo()`).
 * - **El periodo va por la fecha del evento**, y también **por la fecha en
 *   que se cotizó**.
 * - **Va la tarjeta *Por cobrar***, que el CRM no tenía.
 *
 * Todo cuenta **un grupo de alternativas una sola vez**, igual que el
 * calendario. Puro y con pruebas.
 */
import {
  estadoVisible, estadoNormal, cuentaComoPosible, porVencer, diasParaVencer, totalDe, lineasDe, gentePosible,
  folioDe, pasoElEvento, ESTADO_PRESUPUESTO, type Presupuesto, type LineaPresupuesto
} from './presupuestos.ts';
import { grupoDe, alternativasDe, principalDe } from './cotizar.ts';
import { normalizar } from './columnas.ts';
import { ROL } from './auth.ts';
import { esFecha, sumarDias, fechaEnZona, enCorto } from './fechas.ts';
import { proximoContacto, recontactoDe, cuandoEs, diasEntre } from './agenda.ts';
import { PASO } from './pasos.ts';
import { condicionesDe } from './cobros.ts';
import type { ResumenComision } from './vendedores.ts';

/** Qué se muestra: los estados, y lo que piden las tarjetas. */
export type FiltroLista = 'enCarrera' | 'esperando' | 'negociando' | 'ganadas' | 'cerradas' | 'todas'
  | 'mandadas' | 'agenda' | 'porCobrar' | 'recontactar' | 'comisionPosible' | 'comisionGarantizada';
export type PorFecha = 'evento' | 'cotizada';
/** Un rango de fechas, o `null`: todo. */
export type Rango = { desde: string; hasta: string } | null;

export interface ContextoLista {
  hoy: string;
  lineas: LineaPresupuesto[];
  cobros: { presupuesto: string; monto: number }[];
  /** El día en que se ganó cada cotización: cuando nació su reserva. */
  ganadaEl: Record<string, string>;
  seguimiento: { seguimientoDias: number; avisoEvento: number };
  /** Todas las cotizaciones, para juntar las alternativas. */
  todas: Presupuesto[];
  /**
   * La comisión de cada ganada que esta cuenta puede ver (2026-11-26,
   * `comisionesPorCotizacion()`). Sin el dato, la tarjeta *Ganado* no la
   * muestra.
   */
  comisiones?: Record<string, { monto: number; pagada: boolean; porRevisar: boolean }>;
  /**
   * El anticipo y el saldo de Configuración (2026-12-16): con ellos se sabe
   * cuándo vence el saldo de una ganada (`tramoDeCobro()`). Sin el dato, los
   * de siempre: 30% y 3 días antes.
   */
  condiciones?: { anticipoPct: number; saldoDias: number };
}

/**
 * **Quién ve la lista del equipo** (lo decidió el cliente): pagos, la
 * gerencia general, el administrador y el encargado de operaciones. El
 * vendedor ve las suyas. Va con los roles escritos y no con un permiso:
 * `vendedores` lo tiene también el vendedor, por *Mi resumen*.
 */
export const ROLES_EQUIPO: string[] = [ROL.admin, ROL.pagos, ROL.gerencia, ROL.operaciones];
export function veElEquipo(rol: string): boolean {
  return ROLES_EQUIPO.includes(rol);
}

/** Una por grupo de alternativas: la ganada, o la primera que sigue abierta. */
export function unaPorGrupo(lista: Presupuesto[], ctx: Pick<ContextoLista, 'todas' | 'hoy'>): Presupuesto[] {
  const vistos = new Set<string>();
  const salida: Presupuesto[] = [];
  for (const p of lista) {
    const g = grupoDe(p);
    if (vistos.has(g)) continue;
    vistos.add(g);
    salida.push(principalDe(alternativasDe(p, ctx.todas), (x) => cuentaComoPosible(x, ctx.hoy)));
  }
  return salida;
}

export const totalDeCotizacion = (p: Presupuesto, ctx: Pick<ContextoLista, 'lineas'>) =>
  totalDe(lineasDe(ctx.lineas, p.id), p);

export const esGanada = (p: Presupuesto, hoy: string) => estadoVisible(p, hoy) === ESTADO_PRESUPUESTO.aceptado;
export const esPerdida = (p: Presupuesto, hoy: string) => estadoVisible(p, hoy) === ESTADO_PRESUPUESTO.rechazado;
const esCerrada = (e: string) => [ESTADO_PRESUPUESTO.rechazado, ESTADO_PRESUPUESTO.noElegida,
  ESTADO_PRESUPUESTO.cancelada, 'Vencida'].includes(e);

/** Lo que falta cobrar de una ganada: su total menos lo cobrado (las devoluciones restan). */
export function faltaCobrarDe(p: Presupuesto, ctx: Pick<ContextoLista, 'hoy' | 'lineas' | 'cobros'>): number {
  if (!esGanada(p, ctx.hoy)) return 0;
  const cobrado = ctx.cobros.filter((c) => c.presupuesto === p.id).reduce((s, c) => s + (Number(c.monto) || 0), 0);
  return Math.max(0, totalDeCotizacion(p, ctx) - cobrado);
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre',
  'octubre', 'noviembre', 'diciembre'];

/**
 * **Si el periodo escrito de una cotización sin día toca un rango**:
 * *"marzo o abril"*, *"entre julio y agosto de 2027"*. Busca los nombres de
 * mes y, si hay, el año. Lo que no nombra ningún mes no se puede ubicar: no
 * entra en un rango, solo en *Todo*.
 */
export function periodoTocaRango(texto: string, rango: { desde: string; hasta: string }): boolean {
  const t = normalizar(texto).replace('setiembre', 'septiembre');
  const meses = MESES.map((m, i) => (t.includes(m) ? i + 1 : 0)).filter(Boolean);
  if (!meses.length) return false;
  const anio = /\b(20\d\d)\b/.exec(t)?.[1];
  // Los meses del rango, como AAAA-MM.
  const delRango: string[] = [];
  for (let m = rango.desde.slice(0, 7); m <= rango.hasta.slice(0, 7);) {
    delRango.push(m);
    const [a, mm] = m.split('-').map(Number);
    m = mm === 12 ? `${a + 1}-01` : `${a}-${String(mm + 1).padStart(2, '0')}`;
  }
  return delRango.some((am) => meses.includes(Number(am.slice(5))) && (!anio || am.startsWith(anio)));
}

/** La fecha con que se filtra: la del evento, o el día en que se cotizó. */
export function enRango(p: Presupuesto, rango: Rango, porFecha: PorFecha): boolean {
  if (!rango) return true;
  if (porFecha === 'cotizada') {
    const f = String(p.creado ?? '').slice(0, 10);
    return esFecha(f) && f >= rango.desde && f <= rango.hasta;
  }
  if (esFecha(p.fecha)) return p.fecha >= rango.desde && p.fecha <= rango.hasta;
  return periodoTocaRango(p.periodo ?? '', rango);
}

/**
 * **Lo que viene** (2026-11-25, lo pidió el cliente: unas 20 cotizaciones de
 * Carmen, importadas del CRM con su día, salían en la Agenda y no en la
 * Lista, que abría en el mes en curso): el evento de hoy en adelante, en
 * cualquier mes, y las que todavía no tienen día exacto. Es lo que abre la
 * Lista, como los calendarios.
 */
export const LO_QUE_VIENE = 'viene';
export function enLoQueViene(p: Pick<Presupuesto, 'fecha'>, hoy: string): boolean {
  return esFecha(p.fecha) ? p.fecha >= hoy : true;
}

/** El rango de un mes (`AAAA-MM`) o de la semana que parte el lunes dado. */
export function rangoDe(periodo: string): Rango {
  if (/^\d{4}-\d{2}$/.test(periodo)) {
    const [a, m] = periodo.split('-').map(Number);
    const fin = new Date(Date.UTC(a, m, 0)).getUTCDate();
    return { desde: `${periodo}-01`, hasta: `${periodo}-${String(fin).padStart(2, '0')}` };
  }
  if (esFecha(periodo)) return { desde: periodo, hasta: sumarDias(periodo, 6) };
  return null;
}

export function pasaFiltro(p: Presupuesto, filtro: FiltroLista, ctx: ContextoLista): boolean {
  const e = estadoVisible(p, ctx.hoy);
  switch (filtro) {
    case 'todas': return true;
    case 'enCarrera': return cuentaComoPosible(p, ctx.hoy);
    case 'esperando': return cuentaComoPosible(p, ctx.hoy) && e === ESTADO_PRESUPUESTO.enviado;
    case 'negociando': return cuentaComoPosible(p, ctx.hoy) && e === ESTADO_PRESUPUESTO.negociacion;
    case 'mandadas': return cuentaComoPosible(p, ctx.hoy)
      && (e === ESTADO_PRESUPUESTO.enviado || e === ESTADO_PRESUPUESTO.negociacion);
    case 'ganadas': return e === ESTADO_PRESUPUESTO.aceptado;
    case 'cerradas': return esCerrada(e);
    // **La agenda** (2026-11-23): lo que toca hoy, de contactar o de mandar.
    case 'agenda': return tocaHoy(p, ctx);
    case 'porCobrar': return faltaCobrarDe(p, ctx) > 0;
    // **📞 Recontactar** (2026-11-25): las que tienen un día elegido para
    // volver a contactarlo, sin importar el periodo (`recontactoDe()`).
    case 'recontactar': return !!recontactoDe(p, ctx.hoy);
    // **💰 Las tarjetas de la comisión se aprietan** (2026-12-18, lo pidió el
    // cliente: *"comisiones también debería ser botón que hace a pagos revisar
    // las comisiones (estado pago cotización)"*): las ganadas que cuenta cada
    // una, con la misma regla de `resumenLista()`.
    case 'comisionPosible': return e === ESTADO_PRESUPUESTO.aceptado && !!ctx.comisiones?.[p.id] && !ctx.comisiones[p.id].pagada;
    case 'comisionGarantizada': return e === ESTADO_PRESUPUESTO.aceptado && !!ctx.comisiones?.[p.id]?.pagada;
  }
}

/**
 * **La comisión posible, con lo por revisar primero** (2026-12-18): las que el
 * cliente ya pagó y esperan que pagos revise el cobro van arriba —es lo que
 * pagos tiene que hacer para que la comisión pase a garantizada—; después, las
 * que el cliente todavía no termina de pagar, en el orden de siempre.
 */
export function ordenarPorRevisar(lista: Presupuesto[], ctx: ContextoLista): Presupuesto[] {
  const ordenada = ordenarLista(lista, ctx);
  const revisar = (p: Presupuesto) => (ctx.comisiones?.[p.id]?.porRevisar ? 0 : 1);
  return ordenada.map((p, i) => ({ p, i })).sort((a, b) => revisar(a.p) - revisar(b.p) || a.i - b.i).map((x) => x.p);
}

/**
 * **Si esta cotización está en la agenda de hoy** (2026-11-23): hay que
 * contactar al cliente —el día elegido o el recordatorio de siempre— o
 * mandarle la cotización prometida.
 */
export function tocaHoy(p: Presupuesto, ctx: Pick<ContextoLista, 'hoy' | 'seguimiento'>): boolean {
  const c = proximoContacto(p, ctx.hoy, ctx.seguimiento);
  if (c && c.fecha <= ctx.hoy) return true;
  return sinMandar(p) && !pasoElEvento(p, ctx.hoy) && esFecha(p.redactarAntes) && p.redactarAntes! <= ctx.hoy;
}

const sinMandar = (p: Presupuesto) => {
  const e = estadoNormal(p.estado);
  return !p.idReserva && (e === ESTADO_PRESUPUESTO.candidato || e === ESTADO_PRESUPUESTO.borrador);
};

/** Busca en el cliente, el N°, el tipo de evento, quién la vende y el periodo. */
export function calzaBusqueda(p: Presupuesto, texto: string): boolean {
  const q = normalizar(texto.trim());
  if (!q) return true;
  return normalizar([p.cliente, folioDe({ id: grupoDe(p) }), p.tipoEvento, p.creadoPor, p.periodo]
    .filter(Boolean).join(' ')).includes(q);
}

export interface ResumenLista {
  enCarrera: { n: number; gente: number };
  cotizado: { monto: number; n: number; borradores: number; montoBorradores: number };
  ganado: { monto: number; n: number };
  /**
   * **La comisión de las ganadas que se ven** (2026-11-26): `garantizada`, de
   * las que el cliente terminó de pagar y pagos revisó; `posible`, del resto
   * (`porRevisar`: pagadas que esperan la revisión). `null` si esta cuenta no
   * ve comisiones.
   */
  comision: ResumenComision | null;
  tasa: { ganadas: number; perdidas: number; pct: number | null };
  porCobrar: { monto: number; n: number };
}

/**
 * Las tarjetas, sobre lo que se está mirando (de quién y cuándo). La de la
 * agenda no va acá: no sigue al periodo (`agendaDe()`).
 */
export function resumenLista(base: Presupuesto[], ctx: ContextoLista): ResumenLista {
  const r: ResumenLista = {
    enCarrera: { n: 0, gente: 0 }, cotizado: { monto: 0, n: 0, borradores: 0, montoBorradores: 0 },
    ganado: { monto: 0, n: 0 },
    comision: ctx.comisiones ? { posible: 0, nPosible: 0, porRevisar: 0, garantizada: 0, nGarantizada: 0 } : null, tasa: { ganadas: 0, perdidas: 0, pct: null },
    porCobrar: { monto: 0, n: 0 }
  };
  for (const p of base) {
    const e = estadoVisible(p, ctx.hoy);
    const total = totalDeCotizacion(p, ctx);
    if (cuentaComoPosible(p, ctx.hoy)) {
      r.enCarrera.n++;
      r.enCarrera.gente += gentePosible(p, lineasDe(ctx.lineas, p.id));
      if (e === ESTADO_PRESUPUESTO.enviado || e === ESTADO_PRESUPUESTO.negociacion) {
        r.cotizado.n++; r.cotizado.monto += total;
      } else {
        r.cotizado.borradores++; r.cotizado.montoBorradores += total;
      }
    }
    if (e === ESTADO_PRESUPUESTO.aceptado) {
      r.ganado.n++; r.ganado.monto += total; r.tasa.ganadas++;
      const c = ctx.comisiones?.[p.id];
      if (r.comision && c) {
        if (c.pagada) { r.comision.garantizada += c.monto; r.comision.nGarantizada++; }
        else { r.comision.posible += c.monto; r.comision.nPosible++; if (c.porRevisar) r.comision.porRevisar++; }
      }
    }
    if (e === ESTADO_PRESUPUESTO.rechazado) r.tasa.perdidas++;
    const falta = faltaCobrarDe(p, ctx);
    if (falta > 0) { r.porCobrar.n++; r.porCobrar.monto += falta; }
  }
  const cerradas = r.tasa.ganadas + r.tasa.perdidas;
  r.tasa.pct = cerradas ? Math.round((r.tasa.ganadas / cerradas) * 100) : null;
  return r;
}

/* ---------- Lo que falta cobrar, según el atraso (2026-12-16) ---------- */

/**
 * **En qué tramo de atraso va lo que falta cobrar de una ganada** (2026-12-16,
 * lo eligió el cliente de lo que hace el panel de Varvacoa con su cobranza:
 * *"saldo vencido de eventos por venir, y eventos pasados sin pagar en tres
 * grupos"*). En Brasas el saldo se paga **antes** del evento (`Saldo días
 * antes`), así que el atraso no se cuenta desde una entrega:
 *
 * - **Al día**: el evento no llega y el saldo todavía no vence.
 * - **Saldo vencido**: el evento no llega, pero pasó el día del saldo.
 * - **Hasta 30 días**, **31 a 60** y **más de 60**: días desde el evento.
 *
 * Los cinco suman lo de la tarjeta *Por cobrar*. `null` si no falta nada.
 */
export type TramoCobro = 'alDia' | 'saldoVencido' | 'hasta30' | 'de31a60' | 'mas60';
export const TRAMOS_COBRO: { clave: TramoCobro; rotulo: string; nota: string }[] = [
  { clave: 'mas60', rotulo: 'Más de 60 días', nota: 'desde el evento' },
  { clave: 'de31a60', rotulo: '31 a 60 días', nota: 'desde el evento' },
  { clave: 'hasta30', rotulo: 'Hasta 30 días', nota: 'desde el evento' },
  { clave: 'saldoVencido', rotulo: 'Saldo vencido', nota: 'el evento todavía no llega' },
  { clave: 'alDia', rotulo: 'Al día', nota: 'el saldo todavía no vence' }
];
/** Lo atrasado: todo menos *Al día*. */
export const esAtrasado = (t: TramoCobro | null) => !!t && t !== 'alDia';

export function tramoDeCobro(p: Presupuesto, ctx: Pick<ContextoLista, 'hoy' | 'lineas' | 'cobros' | 'condiciones'>): TramoCobro | null {
  const falta = faltaCobrarDe(p, ctx);
  if (falta <= 0) return null;
  if (!esFecha(p.fecha) || p.fecha >= ctx.hoy) {
    const cond = condicionesDe(p, totalDeCotizacion(p, ctx), ctx.condiciones ?? { anticipoPct: 30, saldoDias: 3 });
    return cond.saldoHasta && cond.saldoHasta < ctx.hoy ? 'saldoVencido' : 'alDia';
  }
  const dias = diasEntre(p.fecha, ctx.hoy);
  return dias <= 30 ? 'hasta30' : dias <= 60 ? 'de31a60' : 'mas60';
}

export interface CobroPorAtraso {
  total: { monto: number; n: number };
  atrasado: { monto: number; n: number };
  tramos: Record<TramoCobro, { monto: number; n: number }>;
  /** Por vendedor, el que más debe arriba. */
  vendedores: { vendedor: string; monto: number; atrasado: number; n: number }[];
}

/**
 * **La deuda a hoy**, en sus tramos y por vendedor. **No sigue al periodo**,
 * como *📞 Recontactar*: un evento de octubre sin pagar se debe también
 * mirando *Lo que viene* (Varvacoa la llama *la deuda a hoy*).
 */
export function cobrosPorAtraso(base: Presupuesto[], ctx: Pick<ContextoLista, 'hoy' | 'lineas' | 'cobros' | 'condiciones'>): CobroPorAtraso {
  const tramos = Object.fromEntries(TRAMOS_COBRO.map((t) => [t.clave, { monto: 0, n: 0 }])) as CobroPorAtraso['tramos'];
  const r: CobroPorAtraso = { total: { monto: 0, n: 0 }, atrasado: { monto: 0, n: 0 }, tramos, vendedores: [] };
  const porVendedor = new Map<string, { monto: number; atrasado: number; n: number }>();
  for (const p of base) {
    const t = tramoDeCobro(p, ctx);
    if (!t) continue;
    const falta = faltaCobrarDe(p, ctx);
    r.total.monto += falta; r.total.n++;
    r.tramos[t].monto += falta; r.tramos[t].n++;
    if (esAtrasado(t)) { r.atrasado.monto += falta; r.atrasado.n++; }
    const v = String(p.creadoPor ?? '').trim() || 'Sin vendedor';
    const x = porVendedor.get(v) ?? { monto: 0, atrasado: 0, n: 0 };
    x.monto += falta; x.n++; if (esAtrasado(t)) x.atrasado += falta;
    porVendedor.set(v, x);
  }
  r.vendedores = [...porVendedor].map(([vendedor, x]) => ({ vendedor, ...x }))
    .sort((a, b) => b.monto - a.monto || a.vendedor.localeCompare(b.vendedor, 'es'));
  return r;
}

/**
 * **El orden de *Por cobrar***: lo más atrasado primero —más de 60 días
 * arriba—, y en el mismo tramo, el evento más antiguo.
 */
export function ordenarPorAtraso(lista: Presupuesto[], ctx: ContextoLista): Presupuesto[] {
  const peso = (p: Presupuesto) => {
    const t = tramoDeCobro(p, ctx);
    const k = TRAMOS_COBRO.findIndex((x) => x.clave === t);
    return k === -1 ? TRAMOS_COBRO.length : k;
  };
  return [...lista].sort((a, b) => peso(a) - peso(b) || (a.fecha || '9999').localeCompare(b.fecha || '9999')
    || String(a.cliente ?? '').localeCompare(String(b.cliente ?? ''), 'es', { sensitivity: 'base' }));
}

/* ---------- El ranking por vendedor (2026-12-16) ---------- */

export interface FilaRanking {
  vendedor: string;
  /** Lo mandado del periodo (Enviada y Negociación que siguen vivas), como la tarjeta *Cotizado*. */
  cotizado: { monto: number; n: number };
  ganado: { monto: number; n: number };
  /** Ganadas ÷ (ganadas + perdidas), como la tarjeta *Tasa de cierre*. */
  tasa: number | null;
  perdidas: number;
  /** Lo que falta cobrar a hoy y cuánto de eso está atrasado (no sigue al periodo). */
  porCobrar: number;
  atrasado: number;
}

/**
 * **El ranking por vendedor** (2026-12-16, lo eligió el cliente: *"cotizado,
 * ganado, tasa de cierre y lo que falta cobrar de cada vendedor"*). Las
 * mismas cuentas de las tarjetas (`resumenLista()`), una fila por vendedor:
 * lo del periodo sale de `base`, y lo por cobrar, de la deuda a hoy
 * (`todas`). El que más ganó, arriba.
 */
export function rankingVendedores(base: Presupuesto[], todas: Presupuesto[], ctx: ContextoLista): FilaRanking[] {
  const nombres = new Set<string>();
  const de = (p: Presupuesto) => String(p.creadoPor ?? '').trim() || 'Sin vendedor';
  for (const p of base) nombres.add(de(p));
  const deuda = cobrosPorAtraso(todas, ctx);
  for (const v of deuda.vendedores) nombres.add(v.vendedor);
  const filas: FilaRanking[] = [...nombres].map((v) => {
    const r = resumenLista(base.filter((p) => de(p) === v), { ...ctx, comisiones: undefined });
    const d = deuda.vendedores.find((x) => x.vendedor === v);
    return { vendedor: v, cotizado: { monto: r.cotizado.monto, n: r.cotizado.n }, ganado: r.ganado,
      tasa: r.tasa.pct, perdidas: r.tasa.perdidas, porCobrar: d?.monto ?? 0, atrasado: d?.atrasado ?? 0 };
  });
  return filas.sort((a, b) => b.ganado.monto - a.ganado.monto || (b.tasa ?? -1) - (a.tasa ?? -1)
    || b.cotizado.monto - a.cotizado.monto || a.vendedor.localeCompare(b.vendedor, 'es'));
}

/** Lo ganado por mes, según el día en que se ganó: los últimos `n`, el más nuevo primero. */
export function ganadoPorMes(base: Presupuesto[], ctx: ContextoLista, n = 6): { mes: string; monto: number; cantidad: number }[] {
  const m = new Map<string, { monto: number; cantidad: number }>();
  for (const p of base) {
    const f = ctx.ganadaEl[p.id];
    if (!esGanada(p, ctx.hoy) || !esFecha(f)) continue;
    const mes = f.slice(0, 7);
    const x = m.get(mes) ?? { monto: 0, cantidad: 0 };
    x.monto += totalDeCotizacion(p, ctx); x.cantidad++;
    m.set(mes, x);
  }
  return [...m].sort((a, b) => b[0].localeCompare(a[0])).slice(0, n).map(([mes, x]) => ({ mes, ...x }));
}

/** Cuántas hay en cada botón de estado. */
export function cuentasPorFiltro(base: Presupuesto[], ctx: ContextoLista): Record<FiltroLista, number> {
  const filtros: FiltroLista[] = ['enCarrera', 'esperando', 'negociando', 'ganadas', 'cerradas', 'todas',
    'mandadas', 'agenda', 'porCobrar', 'recontactar', 'comisionPosible', 'comisionGarantizada'];
  return Object.fromEntries(filtros.map((f) => [f, base.filter((p) => pasaFiltro(p, f, ctx)).length])) as Record<FiltroLista, number>;
}

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

export type Paso = {
  texto: string; tono: 'rojo' | 'ambar' | 'verde' | 'neutro';
  /** El día elegido para volver a contactarlo: la Lista lo dibuja como la pastilla 📞 (2026-11-25). */
  contacto?: string;
  /**
   * **En qué paso se abre la cotización al apretarlo** (2026-11-26, lo pidió
   * el cliente: *"en vez de terminar en el paso correspondiente a la info
   * donde apreté"*). Ver `lib/pasos.ts`.
   */
  paso?: number;
};

/**
 * **El próximo paso de cada cotización**, en pocas palabras y con su tono:
 * lo que la gerencia mira para saber a quién preguntarle. Lo que espera que
 * alguien la siga va primero; en una ganada, además, la plata.
 */
export function proximosPasos(p: Presupuesto, ctx: ContextoLista): Paso[] {
  const e = estadoVisible(p, ctx.hoy);
  // **La agenda** (2026-11-23): el día elegido para contactarlo manda sobre
  // el recordatorio de siempre, que sigue diciendo lo mismo que antes.
  const c = proximoContacto(p, ctx.hoy, ctx.seguimiento);
  const s = c && c.motivo !== 'elegida' && c.fecha === ctx.hoy ? c : null;
  const pasos: Paso[] = [];
  if (c?.motivo === 'elegida') {
    const cuando = cuandoEs(c.fecha, ctx.hoy);
    const atraso = -diasEntre(ctx.hoy, c.fecha);
    const paso: Paso = cuando === 'atrasado' ? { texto: `contactar: atrasado ${atraso} ${atraso === 1 ? 'día' : 'días'}`, tono: 'rojo' }
      : cuando === 'hoy' ? { texto: 'contactar hoy', tono: 'ambar' }
        : { texto: `📞 contactar el ${enCorto(c.fecha)}`, tono: 'neutro' };
    pasos.push({ ...paso, contacto: c.fecha, paso: PASO.envio });
  } else if (s?.motivo === 'contratoSinFirmar') pasos.push({ texto: `contrato sin volver hace ${s.dias} días`, tono: 'ambar', paso: PASO.contrato });
  else if (s?.motivo === 'eventoCerca') pasos.push({ texto: s.dias === 0 ? 'el evento es hoy y no se gana' : `evento en ${s.dias} ${s.dias === 1 ? 'día' : 'días'} sin ganar`, tono: 'rojo', paso: PASO.envio });
  else if (s?.motivo === 'sinRespuesta') pasos.push({ texto: `sin respuesta hace ${s.dias} días`, tono: 'rojo', paso: PASO.envio });
  else if (porVencer(p, ctx.hoy)) {
    const d = diasParaVencer(p, ctx.hoy) ?? 0;
    pasos.push({ texto: d === 0 ? 'vence hoy' : d === 1 ? 'vence mañana' : `vence en ${d} días`, tono: 'ambar', paso: PASO.envio });
  }
  if (e === ESTADO_PRESUPUESTO.aceptado) {
    const falta = faltaCobrarDe(p, ctx);
    pasos.push(falta > 0 ? { texto: `falta cobrar ${pesos(falta)}`, tono: 'ambar', paso: PASO.envio }
      : { texto: '✓ pagada', tono: 'verde', paso: PASO.envio });
  }
  // **Se cayó sola** (2026-11-26, `pasoElEvento()`): pasó el evento sin ganarla.
  if (pasoElEvento(p, ctx.hoy)) return [{ texto: 'se cayó: pasó el evento', tono: 'neutro', paso: PASO.evento }];
  if (!pasos.length && e === ESTADO_PRESUPUESTO.rechazado && p.motivo) pasos.push({ texto: `perdida: ${p.motivo}`, tono: 'neutro' });
  // **Lo prometido** (2026-11-23): para cuándo se le dijo que le llegaba la cotización.
  if (sinMandar(p)) {
    const f = p.redactarAntes ?? '';
    const cuando = cuandoEs(f, ctx.hoy);
    // A redactarla, como *✍ Redactarla* de la Agenda: lo que falta son los productos.
    pasos.push({ paso: PASO.productos, ...(cuando === 'atrasado' ? { texto: `mandarla: prometida el ${enCorto(f)}`, tono: 'rojo' as const }
      : cuando === 'hoy' ? { texto: 'mandarla hoy', tono: 'ambar' as const }
        : cuando === 'proximo' ? { texto: `✍ mandarla antes del ${enCorto(f)}`, tono: 'neutro' as const }
          : { texto: 'sin mandar', tono: 'neutro' as const }) });
  }
  return pasos;
}

/**
 * **El orden: por fecha del evento, en todos los estados** (2026-11-22, lo
 * pidió el cliente: *"no se deberían principalmente ordenar por el vendedor,
 * sino… por fecha de evento. Y luego yo puedo filtrar arriba por
 * vendedor"*). Antes, en lo que sigue en carrera, lo urgente iba arriba sin
 * importar la fecha, y las ganadas por el día en que se ganaron; entre
 * iguales quedaba el orden de la planilla, que después de importar el CRM
 * venía agrupado por vendedor.
 *
 * - **La fecha del evento manda**, de la más próxima a la más lejana; las sin
 *   día exacto (con periodo) van al final.
 * - **El mismo día**: lo urgente primero —sin respuesta, por vencer—, que
 *   sigue diciéndolo el próximo paso en rojo o ámbar; después por el nombre
 *   del cliente. **No por N°**: lo importado tiene sus N° en el orden en
 *   que entró, y eso volvía a juntarlo por vendedor.
 * - **De un vendedor** se mira con *👤 Por vendedor…*, arriba.
 */
export function ordenarLista(lista: Presupuesto[], ctx: ContextoLista): Presupuesto[] {
  const fecha = (p: Presupuesto) => (esFecha(p.fecha) ? p.fecha : '9999');
  const urgencia = (p: Presupuesto) => {
    const t = proximosPasos(p, ctx).map((x) => x.tono);
    return t.includes('rojo') ? 0 : t.includes('ambar') ? 1 : 2;
  };
  return [...lista].sort((a, b) => fecha(a).localeCompare(fecha(b)) || urgencia(a) - urgencia(b)
    || String(a.cliente ?? '').localeCompare(String(b.cliente ?? ''), 'es', { sensitivity: 'base' })
    || String(a.id).localeCompare(String(b.id), 'es', { numeric: true }));
}

/**
 * **La lista de *📞 Recontactar***: por el día elegido, lo atrasado primero,
 * y con el mismo día, por cliente.
 */
export function ordenarPorRecontacto(lista: Presupuesto[], hoy: string): Presupuesto[] {
  return [...lista].sort((a, b) => (recontactoDe(a, hoy) || '9999').localeCompare(recontactoDe(b, hoy) || '9999')
    || String(a.cliente ?? '').localeCompare(String(b.cliente ?? ''), 'es', { sensitivity: 'base' }));
}

/** Cuántas tienen un recontacto, y de ellas cuántas tocan hoy y cuántas están atrasadas. */
export function cuentasDeRecontacto(lista: Presupuesto[], hoy: string): { total: number; hoy: number; atrasadas: number } {
  const dias = lista.map((p) => recontactoDe(p, hoy)).filter(Boolean) as string[];
  return { total: dias.length, hoy: dias.filter((d) => d === hoy).length, atrasadas: dias.filter((d) => d < hoy).length };
}

/** Quiénes venden, sacado de las cotizaciones, con cuántas tiene cada uno. */
export function vendedoresDe(lista: Presupuesto[]): { id: string; nombre: string; detalle: string }[] {
  const m = new Map<string, number>();
  for (const p of lista) {
    const v = String(p.creadoPor ?? '').trim();
    if (v) m.set(v, (m.get(v) ?? 0) + 1);
  }
  return [...m].sort((a, b) => a[0].localeCompare(b[0], 'es'))
    .map(([v, n]) => ({ id: v, nombre: v, detalle: `${n} ${n === 1 ? 'cotización' : 'cotizaciones'}` }));
}

/**
 * **El día en que se ganó cada cotización**: el día en que nació su reserva,
 * en hora de Chile. La reserva se crea al ganar, así que no hace falta una
 * columna nueva. Un `Creada` sin hora (`2026-11-04 10:12`) se toma tal cual.
 */
export function ganadasEl(presupuestos: Pick<Presupuesto, 'id' | 'idReserva'>[],
  reservas: { id: string; creada?: string }[]): Record<string, string> {
  const porId = new Map(reservas.map((r) => [String(r.id), String(r.creada ?? '')]));
  const salida: Record<string, string> = {};
  for (const p of presupuestos) {
    const c = porId.get(String(p.idReserva ?? '').trim());
    if (!c) continue;
    const f = /T/.test(c) && !Number.isNaN(Date.parse(c)) ? fechaEnZona(new Date(c)) : c.slice(0, 10);
    if (esFecha(f)) salida[p.id] = f;
  }
  return salida;
}
