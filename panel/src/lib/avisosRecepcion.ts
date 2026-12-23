/**
 * **Los avisos de la recepción se van con el cierre del día** (2026-12-23, lo
 * preguntó el cliente con una foto de *7 avisos de la recepción sin resolver*,
 * de semanas ya cerradas: *"si hay una razón de mantener estos avisos activos
 * si se pueden cerrar los días igual de forma correcta"*; eligió, con
 * alternativas, *se van al cerrar*).
 *
 * Un aviso (*11:52 · Llegaron 37 de 38*) sirve mientras el día está abierto:
 * alguien decide si ajusta la reserva. Cerrar exige cada reserva marcada, su
 * valor final y su cobro, así que después es historia: se lee en gris dentro
 * de la reserva y no se cuenta en ninguna parte.
 *
 * **No se borra nada de la planilla**: se deduce de si el día está cerrado. Si
 * el día se reabre, sus avisos vuelven.
 *
 * Puro, con pruebas: lo usan la portada, la página del día, la cara *Reservas*
 * del equipo y el cierre.
 */
import type { Reserva } from './tipos.ts';

/** `"13:42 · Llegaron 6 de 4"` → hora y texto. Uno sin hora se lee entero. */
export function partirAviso(aviso: string): { hora: string; texto: string } {
  const m = /^(\d{1,2}:\d{2})\s*·\s*([\s\S]*)$/.exec(aviso.trim());
  return m ? { hora: m[1], texto: m[2] } : { hora: '', texto: aviso.trim() };
}

/** El aviso que todavía pide algo: vacío si no hay, o si su día ya se cerró. */
export function avisoVigente(r: Pick<Reserva, 'fecha' | 'avisoRecepcion'>, diasCerrados: readonly string[]): string {
  return diasCerrados.includes(r.fecha) ? '' : (r.avisoRecepcion ?? '').trim();
}

/** Las reservas con un aviso vigente, el más nuevo primero. */
export function conAviso(reservas: Reserva[], diasCerrados: readonly string[]): Reserva[] {
  return reservas
    .filter((r) => avisoVigente(r, diasCerrados))
    .sort((a, b) => (b.fecha + partirAviso(b.avisoRecepcion!).hora)
      .localeCompare(a.fecha + partirAviso(a.avisoRecepcion!).hora));
}

/** Los de un día, para *¿Cerrar el día?*: *"Valentina Retamales: Llegaron 37 de 38"*. */
export function avisosAlCerrar(reservas: Reserva[], fecha: string): string[] {
  return conAviso(reservas.filter((r) => r.fecha === fecha), [])
    .map((r) => `${r.nombre || 'Sin nombre'}: ${partirAviso(r.avisoRecepcion!).texto}`);
}
