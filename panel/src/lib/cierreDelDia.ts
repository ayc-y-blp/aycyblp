/**
 * **El día se cierra solo con todo resuelto** (2026-12-07, lo pidió el
 * cliente: *"¿la encargada de turno puede cerrar el turno antes de que se
 * cierren todas las reservas? no está bien eso"*, *"tiene que haber un filtro
 * que evita que encargado turno cierre el día con reservas y variables sin
 * resolver (p.e. propina final)"* y *"es importante este paso de cerrar el
 * día, nadie puede poder cerrar el día sin que se resuelven las variables en
 * reservas (cotizaciones), trabajadores, extras con el fin de que se despliegue
 * la info correcta en todos lugares"*).
 *
 * Eligió, con alternativas, que **frenen**:
 * - **el equipo**: nadie asignado, o alguien sin marcar si vino (ya frenaba);
 * - **las actividades extras** sin confirmar (antes solo se avisaban);
 * - **las reservas** sin marcar *Llegó / No vino*;
 * - **las que llegaron sin su valor final** (la mesa sin cerrar);
 * - **el cobro pendiente** de una mesa que llegó: lo que falta cobrar
 *   (`faltaPorCobrar()`), salvo un canje;
 * - **la propina del día sin cerrar**: el botón *Propina cerrada* de la ventana
 *   del equipo, también para un día sin propina ($0).
 *
 * **No frenan** las aprobaciones pendientes (un descuento por aprobar): son de
 * pagos o de la gerencia, y el encargado no puede resolverlas.
 *
 * Puro, sin red ni planilla: lo usan el servidor al cerrar
 * (`/api/equipo/cierre`), la ventana del equipo para decir qué falta y la
 * revisión de los días ya cerrados (`/api/mantencion/dias-cerrados`).
 */
import { VINO, type Turno } from './equipo.ts';
import type { Extra } from './extras.ts';
import type { Reserva } from './tipos.ts';
import type { PartesPropina } from './propinas.ts';
import type { Fecha } from './fechas.ts';
import { ocupaLugar } from './ocupacion.ts';
import { faltaPorCobrar } from './cobroLocal.ts';
import { esCanje } from './pagos.ts';
import type { Cierre } from './cierres.ts';

export type QuePendiente = 'equipo' | 'extras' | 'reservas' | 'valorFinal' | 'cobro' | 'propina';

export interface PendienteDeCierre {
  que: QuePendiente;
  /** El título del punto: *Reservas sin marcar*, *Propina del día*… */
  titulo: string;
  /** Qué falta, en una línea: *Camila Rojas, Familia Muñoz*. */
  detalle: string;
  /** A quién o a qué se refiere, para nombrarlo en la pantalla. */
  nombres: string[];
}

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');
const lista = (xs: string[]) => xs.length <= 4 ? xs.join(', ') : `${xs.slice(0, 4).join(', ')} y ${xs.length - 4} más`;

/** La marca de *Propina cerrada*: *"2026-12-07 18:40 · Fernanda"*. */
export function marcaPropina(cuando: string, quien: string): string {
  return `${cuando} · ${quien || 'alguien'}`;
}

/**
 * **Si la propina del día está cerrada.** Lo está si alguien apretó *Propina
 * cerrada* y lo repartido sigue siendo lo que se cerró: si después se cambió
 * el monto, hay que cerrarla de nuevo. Sin nadie a quien repartirle (nadie
 * participa), vale la marca sola. Sin nadie que haya venido, no hace falta.
 */
export function propinaCerrada(propinas: PartesPropina[], turnos: Turno[], fecha: Fecha): boolean {
  const delDia = turnos.filter((t) => t.fecha === fecha);
  if (!delDia.some((t) => t.asistencia === VINO.si)) return true;
  const fila = propinas.find((p) => p.fecha === fecha);
  if (!fila || !String(fila.cerrada ?? '').trim()) return false;
  const repartido = delDia.reduce((s, t) => s + (t.propina || 0), 0);
  if (repartido === 0) return true;
  return fila.fudo + fila.aparte === repartido;
}

/** Lo que se cerró: el total y quién, o `null`. */
export function cierreDePropina(propinas: PartesPropina[], fecha: Fecha): { total: number; marca: string } | null {
  const fila = propinas.find((p) => p.fecha === fecha);
  if (!fila || !String(fila.cerrada ?? '').trim()) return null;
  return { total: fila.fudo + fila.aparte, marca: String(fila.cerrada) };
}

/**
 * Lo que falta resolver para cerrar el día. Vacío: se puede cerrar.
 *
 * `propinaAnotada` (la revisión de los días ya cerrados): un día que se cerró
 * antes de que existiera *Propina cerrada* no la tiene; para él basta con que
 * la propina esté anotada.
 */
export function pendientesParaCerrar(o: {
  fecha: Fecha; turnos: Turno[]; extras: Extra[]; reservas: Reserva[]; propinas: PartesPropina[];
  propinaAnotada?: boolean;
}): PendienteDeCierre[] {
  const { fecha } = o;
  const salida: PendienteDeCierre[] = [];
  const turnos = o.turnos.filter((t) => t.fecha === fecha);

  if (!turnos.length) {
    salida.push({ que: 'equipo', titulo: 'Equipo', detalle: 'Nadie asignado al equipo del día', nombres: [] });
  } else {
    const sin = turnos.filter((t) => !t.asistencia).map((t) => t.trabajador);
    if (sin.length) salida.push({ que: 'equipo', titulo: 'Equipo sin marcar', detalle: `Falta marcar si vino: ${lista(sin)}`, nombres: sin });
  }

  const extras = o.extras.filter((e) => e.fecha === fecha && !e.estado).map((e) => e.colaborador);
  if (extras.length) {
    salida.push({ que: 'extras', titulo: 'Actividades extras', detalle: `Sin confirmar si vino: ${lista(extras)}`, nombres: extras });
  }

  const reservas = o.reservas.filter((r) => r.fecha === fecha && ocupaLugar(r));
  const sinMarcar = reservas.filter((r) => !r.asistencia).map((r) => r.nombre);
  if (sinMarcar.length) {
    salida.push({ que: 'reservas', titulo: 'Reservas sin marcar', detalle: `Falta marcar Llegó o No vino: ${lista(sinMarcar)}`, nombres: sinMarcar });
  }
  const llegaron = reservas.filter((r) => r.asistencia === VINO.si);
  const sinValor = llegaron.filter((r) => r.valorFinal == null).map((r) => r.nombre);
  if (sinValor.length) {
    salida.push({ que: 'valorFinal', titulo: 'Mesas sin valor final', detalle: `Llegaron y falta su valor final: ${lista(sinValor)}`, nombres: sinValor });
  }
  const porCobrar = llegaron
    .filter((r) => r.valorFinal != null && !esCanje(r))
    .map((r) => ({ r, falta: faltaPorCobrar({ estadoPago: r.estadoPago, monto: r.monto, abonado: r.abonado ?? null, valorFinal: r.valorFinal, cobroCerrado: r.cobroCerrado }) }))
    .filter((x) => x.falta > 0);
  if (porCobrar.length) {
    salida.push({ que: 'cobro', titulo: 'Cobro pendiente',
      detalle: `Falta anotar lo cobrado: ${lista(porCobrar.map((x) => `${x.r.nombre} ${pesos(x.falta)}`))}`,
      nombres: porCobrar.map((x) => x.r.nombre) });
  }

  const vinieron = turnos.some((t) => t.asistencia === VINO.si);
  if (vinieron) {
    const anotada = turnos.some((t) => (t.propina || 0) > 0) || o.propinas.some((p) => p.fecha === fecha && (p.fudo + p.aparte > 0 || String(p.cerrada ?? '').trim()));
    const ok = o.propinaAnotada ? anotada : propinaCerrada(o.propinas, o.turnos, fecha);
    if (!ok) {
      salida.push({ que: 'propina', titulo: 'Propina del día',
        detalle: o.propinaAnotada ? 'Sin propina anotada' : 'Falta apretar Propina cerrada (también si fue $0)', nombres: [] });
    }
  }
  return salida;
}

/** *"No se puede cerrar todavía: …"*, para el servidor. Vacío si no falta nada. */
export function porQueNoSeCierra(p: PendienteDeCierre[]): string {
  if (!p.length) return '';
  return `Para cerrar el día falta resolver: ${p.map((x) => `${x.titulo.toLowerCase()} (${x.detalle})`).join('; ')}.`;
}

/** Un día cerrado que no cumple, con lo que le falta. */
export interface DiaQueNoCumple { fecha: Fecha; quien: string; cuando: string; pendientes: PendienteDeCierre[] }

/**
 * **Los días ya cerrados que no cumplen las reglas de hoy** (2026-12-07, lo
 * pidió el cliente: *"y reabre los días que no cumplen con estos
 * requisitos"*). Lo usa la revisión de Configuración → Mantención.
 *
 * Esos días se cerraron antes de que existiera *Propina cerrada*, así que
 * para ellos basta con que la propina esté anotada (`propinaAnotada`): si no,
 * todos los días con gente saldrían en la lista.
 */
export function diasCerradosQueNoCumplen(o: {
  cierres: Cierre[]; turnos: Turno[]; extras: Extra[]; reservas: Reserva[]; propinas: PartesPropina[];
}): DiaQueNoCumple[] {
  const vistos = new Set<string>();
  const salida: DiaQueNoCumple[] = [];
  for (const c of [...o.cierres].sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    if (vistos.has(c.fecha)) continue;
    vistos.add(c.fecha);
    const pendientes = pendientesParaCerrar({ ...o, fecha: c.fecha, propinaAnotada: true });
    if (pendientes.length) salida.push({ fecha: c.fecha, quien: c.quien, cuando: c.cuando, pendientes });
  }
  return salida;
}
