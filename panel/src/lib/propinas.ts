/**
 * **La propina del día, en dos partes** (2026-12-01, lo pidió el cliente al
 * ver llegar la propina de una mesa desde Fudo: *"sería bueno que se suma toda
 * la propina automáticamente de lo que viene de Fudo. Pero… tiene que haber
 * aún la posibilidad de editar este monto final igual, porque llegó una extra
 * transferencia de propina días después… y esto ya no se va a corregir en
 * Fudo"*). Eligió, con alternativas: **se llena sola**, **un campo aparte con
 * su nota**, y con el día cerrado **avisa y se corrige**.
 *
 * - **De Fudo**: la suma de las propinas de todas las ventas del día.
 * - **Aparte**: lo que llegó por fuera de Fudo, con una nota.
 *
 * El total —lo que se reparte, `repartirPropina()`— es la suma. Lo que se
 * guarda en cada turno sigue siendo la parte de cada uno; acá va solo de
 * dónde salió el total, en la pestaña `Propinas`, una fila por día.
 */
import type { VentaFudo } from './fudoVentas.ts';

export const HOJA_PROPINAS = 'Propinas';
export const COL_PROPINAS = {
  fecha: 'Fecha', fudo: 'De Fudo', aparte: 'Aparte', nota: 'Nota', quien: 'Anotado por', cuando: 'Cuándo',
  // **Propina cerrada** (2026-12-07): quién y cuándo dijo que la propina del
  // día es la final. Sin esto, el día no se cierra (`lib/cierreDelDia.ts`).
  cerrada: 'Propina cerrada'
} as const;
export const ENCABEZADO_PROPINAS: string[] = Object.values(COL_PROPINAS);

export interface PartesPropina { fecha: string; fudo: number; aparte: number; nota: string; fila?: number; cerrada?: string }

const llano = (s: unknown) => String(s ?? '').trim().toLowerCase();
const entero = (v: unknown) => {
  const n = Math.round(Number(String(v ?? '').replace(/[^\d-]/g, '')));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function leerPropinasDe(filas: string[][]): PartesPropina[] {
  const enc = (filas[0] ?? []).map(llano);
  const col = (n: string) => enc.indexOf(llano(n));
  const iF = col(COL_PROPINAS.fecha), iU = col(COL_PROPINAS.fudo), iA = col(COL_PROPINAS.aparte), iN = col(COL_PROPINAS.nota);
  const iC = col(COL_PROPINAS.cerrada);
  if (iF === -1) return [];
  return filas.slice(1).map((f, n) => ({
    fecha: String(f[iF] ?? '').trim(), fudo: entero(f[iU]), aparte: entero(f[iA]),
    nota: String(f[iN] ?? '').trim(), fila: n + 2, cerrada: iC === -1 ? '' : String(f[iC] ?? '').trim()
  })).filter((p) => p.fecha);
}

/**
 * Las dos partes de un día, **cuadradas con el total repartido** (`total`: la
 * suma de lo que tiene cada turno), que es lo que manda: sin fila guardada —un día de antes de Fudo— todo el total es
 * *aparte*; con fila, si el total ya no calza (alguien lo cambió por otro
 * lado), la diferencia va a *aparte* y la de Fudo no pasa del total.
 */
export function partesDelDia(guardadas: PartesPropina[], fecha: string, total: number): { fudo: number; aparte: number; nota: string; hayFila: boolean } {
  const g = guardadas.find((p) => p.fecha === fecha);
  if (!g) return { fudo: 0, aparte: Math.max(0, total), nota: '', hayFila: false };
  // **Sin nadie a quien repartirle todavía, vale lo guardado**: la propina
  // se anota aunque falte marcar quién vino, y se reparte al marcarlo.
  if (total <= 0) return { fudo: g.fudo, aparte: g.aparte, nota: g.nota, hayFila: true };
  const fudo = Math.min(g.fudo, Math.max(0, total));
  return { fudo, aparte: Math.max(0, total - fudo), nota: g.nota, hayFila: true };
}

/** La propina de Fudo de un día: la de todas sus ventas, sin las anuladas. */
export function propinaDeFudo(ventas: Pick<VentaFudo, 'estado' | 'propina'>[]): { monto: number; mesas: number } {
  const con = ventas.filter((v) => v.estado !== 'CANCELED' && v.propina > 0);
  return { monto: Math.round(con.reduce((s, v) => s + v.propina, 0)), mesas: con.length };
}

/**
 * Qué hacer cuando Fudo dice otro monto que el guardado:
 * - **llenar**: se toma sola (el día está abierto y nadie escribió a mano un
 *   total de antes);
 * - **avisar**: se muestra y se toma con un botón —un día cerrado se corrige,
 *   y un total escrito a mano antes de Fudo no se pisa solo—;
 * - **nada**: ya calza.
 */
export function queHacerConFudo(o: { cerrado: boolean; fudo: number; aparte: number; hayFila: boolean; fudoAhora: number }): 'llenar' | 'avisar' | 'nada' {
  if (o.fudoAhora === o.fudo) return 'nada';
  if (o.cerrado) return 'avisar';
  if (!o.hayFila && o.aparte > 0) return 'avisar';
  return 'llenar';
}

/**
 * Cómo quedan las partes al tomar lo de Fudo. Con fila, *aparte* no se toca
 * y el total cambia. **Sin fila, el total escrito a mano ya traía lo de
 * Fudo**: lo que sobre sobre Fudo queda como *aparte* y el total no baja.
 */
export function tomarDeFudo(o: { fudo: number; aparte: number; hayFila: boolean }, fudoAhora: number): { fudo: number; aparte: number } {
  if (o.hayFila) return { fudo: fudoAhora, aparte: o.aparte };
  return { fudo: fudoAhora, aparte: Math.max(0, o.aparte - fudoAhora) };
}

/**
 * **Para cerrar el día, la propina guardada tiene que calzar con la de Fudo**
 * (2026-12-07, lo decidió el cliente: *frena hasta tomarla*). Devuelve la
 * frase de lo que no calza, o vacío. Lo guardado es la parte *De Fudo* de la
 * fila del día; sin fila, cero.
 */
export function propinaNoCalza(guardadas: PartesPropina[], fecha: string, fudoAhora: number): string {
  const guardado = guardadas.find((p) => p.fecha === fecha)?.fudo ?? 0;
  if (Math.round(fudoAhora) === Math.round(guardado)) return '';
  const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');
  return `Fudo dice ${pesos(fudoAhora)} de propina y en el panel hay ${pesos(guardado)} de Fudo`;
}
