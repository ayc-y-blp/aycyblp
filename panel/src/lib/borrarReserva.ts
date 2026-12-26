/**
 * **Quién borra una reserva, y cuál** (2026-12-26, lo pidió el cliente:
 * *"agregar la función eliminar una reserva para la anfitriona si la
 * anfitriona creó la misma reserva, ya que el cliente decidió… pagar por la
 * página, así para que la reserva no quede flotando"*). Eligió, con
 * alternativas, que *se borre de verdad* y que con plata anotada *la vea la
 * encargada*.
 *
 * - **El administrador**, cualquiera anotada a mano, como desde el 2026-11-25.
 * - **La anfitriona**, solo la que anotó ella, a mano, de hoy en adelante y sin
 *   plata: ni pagada, ni abonada, ni con un pago, un cobro o un valor final.
 * - Nadie borra una de Shopify (el pedido sigue vivo y volvería sola) ni una
 *   que viene de una cotización.
 *
 * Pura: la usan la pantalla, para ofrecerlo, y el servidor, que es el que decide.
 */
import { ROL, esSuya } from './auth.ts';
import { ESTADO_PAGO, esManual } from './columnas.ts';

interface Borrable {
  id?: string; fecha?: string; anotadaPor?: string; estadoPago?: string;
  abonado?: number | null; cobroLocal?: string; valorFinal?: number | null;
}

/** Si a esta cuenta se le muestra *🗑 Eliminar* en esta reserva. */
export function ofreceEliminar(r: Borrable, quien: { rol: string; usuario: string }, hoy: string, deCotizacion: boolean): boolean {
  return quien.rol === ROL.anfitrion && !deCotizacion && esManual(r.id)
    && String(r.fecha ?? '') >= hoy && esSuya(quien.usuario, r.anotadaPor ?? '');
}

/** Si la reserva tiene plata anotada. `pagos`: cuántos hay en la pestaña `Cobros`. */
export function conPlata(r: Borrable, pagos = 0): boolean {
  const e = String(r.estadoPago ?? '').trim().toLowerCase();
  return e === ESTADO_PAGO.pagado || e === ESTADO_PAGO.abonado || (r.abonado ?? 0) > 0
    || !!String(r.cobroLocal ?? '').trim() || (r.valorFinal ?? 0) > 0 || pagos > 0;
}

export const CON_PLATA = 'Esa reserva tiene plata anotada, así que no se elimina desde acá: avísale a la encargada de turno.';
export const NO_ES_TUYA = 'Solo puedes eliminar una reserva que anotaste tú, a mano y de hoy en adelante. Si no viene, avísale a la encargada de turno.';

/** Lo que se confirma antes de borrar. */
export const preguntaEliminar = (r: { nombre?: string; personas?: number }) =>
  `¿Eliminar la reserva de ${r.nombre || 'este cliente'}${r.personas ? ` (${r.personas} pers.)` : ''}?\n\n`
  + 'Sirve si el cliente ya reservó por la página. Se borra, libera sus lugares y no se puede deshacer.';
