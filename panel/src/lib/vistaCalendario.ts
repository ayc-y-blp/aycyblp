/**
 * **La vista *Calendario* de Reservas y Cotizaciones** (2026-12-08, lo pidió
 * el cliente: *"un botón… como diurno nocturno… que cambie entre la vista que
 * hoy se presenta en reservas con solo los días que tienen alguna ocupación…
 * y la contraparte… verlo como vista calendaria… algunos usuarios prefieren…
 * la vista actual… hay usuarios que prefieren una vista calendaria"*).
 *
 * Eligió, con alternativas: tocar un día abre **su tarjeta bajo la semana**;
 * la elección se recuerda **en la cuenta** (columna *Vista calendario* de
 * `Usuarios`, y viaja en la sesión como los avisos cerrados), y el calendario
 * se mira por **Mes o Semana**.
 *
 * Archivo puro, sin `node:crypto`: lo usan la cookie de sesión (Edge), las
 * rutas y la pantalla. Ver `panel/CLAUDE.md`, "La vista Calendario".
 */
import { diaSemana, diasDelMes, sumarDias, type Fecha } from './fechas.ts';

/** Las pantallas que tienen las dos vistas. Una clave que no está acá no se guarda. */
// **`tablero`** (2026-12-16): la Lista de Cotizaciones en el tablero por
// estado (`TableroCotizaciones`), recordada en la misma celda de la cuenta.
export const PANTALLAS_CALENDARIO = ['reservas', 'cotizaciones', 'tablero'] as const;
export type PantallaCalendario = typeof PANTALLAS_CALENDARIO[number];

export const esPantallaCalendario = (x: unknown): x is PantallaCalendario =>
  (PANTALLAS_CALENDARIO as readonly string[]).includes(String(x));

/** Una lista cualquiera (la celda, la cookie), limpia: solo pantallas conocidas y sin repetir. */
export function soloPantallasConocidas(lista: unknown): PantallaCalendario[] {
  const salida: PantallaCalendario[] = [];
  for (const x of Array.isArray(lista) ? lista : String(lista ?? '').split(',')) {
    const c = String(x).trim().toLowerCase();
    if (esPantallaCalendario(c) && !salida.includes(c)) salida.push(c);
  }
  return salida;
}

/** La lista con esa pantalla puesta (`si`) o sacada, en el orden de `PANTALLAS_CALENDARIO`. */
export function conCalendario(lista: unknown, pantalla: PantallaCalendario, si: boolean): PantallaCalendario[] {
  const antes = soloPantallasConocidas(lista);
  return PANTALLAS_CALENDARIO.filter((p) => (p === pantalla ? si : antes.includes(p)));
}

/** La columna de un día en una semana que parte en lunes: lunes 0 … domingo 6. */
export const columnaDelDia = (f: Fecha): number => (diaSemana(f) + 6) % 7;

/**
 * **Las semanas que dibuja el calendario de un mes**: de lunes a domingo,
 * desde la que tiene el día 1 hasta la que tiene el último. Los días de los
 * meses vecinos van, apagados, para que cada fila tenga sus siete.
 */
export function semanasDelMes(mes: string): Fecha[][] {
  const dias = diasDelMes(mes);
  if (!dias.length) return [];
  const desde = sumarDias(dias[0], -columnaDelDia(dias[0]));
  const ultimo = dias[dias.length - 1];
  const hasta = sumarDias(ultimo, 6 - columnaDelDia(ultimo));
  const salida: Fecha[][] = [];
  for (let l = desde; l <= hasta; l = sumarDias(l, 7)) {
    salida.push(Array.from({ length: 7 }, (_, i) => sumarDias(l, i)));
  }
  return salida;
}

/** Una semana (su lunes) como una sola fila de siete días. */
export const semanaEnFila = (lunes: Fecha): Fecha[][] =>
  [Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))];
