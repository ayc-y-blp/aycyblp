/**
 * **Los pagos en etapas de una reserva anotada a mano** (2026-12-02, lo pidió
 * el cliente: *"puede pasar que pagos que llegan en distintas etapas, una
 * primera transferencia con un comprobante, luego viene otro comprobante con
 * transferencia… y después se paga el resto… diséñalo flexible y que funcione
 * sin errores"*). Eligió **una sola pieza de pagos para la cotización y la
 * reserva**, nombrados solos (*1º anticipo*, *2º anticipo*, *Pago final*),
 * que **sin comprobante se anotan y quedan marcados**, y que **un pago de más
 * se guarda y se avisa**.
 *
 * Una reserva a mano guarda sus pagos en la pestaña `Cobros`, con su `ID
 * Reserva` (`COL_COBROS.reserva`), igual que los de una cotización. Su estado
 * —*Pagada*, *Abonada* con lo pagado, *Por pagar*— sale de sumarlos
 * (`actualizarPagoDeReservaAMano()` en `datos.ts`).
 *
 * Puro: sin `googleapis`, para probarlo sin red.
 */
import { puedeTocarReserva, ROL, type Rol } from './auth.ts';
import { esManual } from './columnas.ts';

/**
 * **Por qué esta cuenta no puede anotar un pago en esta reserva**, o vacío si
 * puede. Lo comprueba la ruta, no la pantalla:
 *
 * - solo una reserva **anotada a mano** (`MANUAL-…`): una de Shopify la cobra
 *   la tienda, y una de una cotización se cobra en su cotización;
 * - quien puede tocar esa reserva (`puedeTocarReserva()`: el encargado de
 *   turno hacia arriba; el vendedor, las suyas);
 * - **la anfitriona**, en una de hoy en adelante: es la que recibe la
 *   transferencia en el día y edita esas reservas (2026-11-29).
 */
export function porQueNoAnotaPago(
  quien: { rol: string; usuario: string },
  r: { id: string; anotadaPor?: string; fecha: string },
  deCotizacion: boolean, hoy: string
): string {
  if (!esManual(r.id)) return 'Los pagos de una reserva de Shopify los cobra la tienda.';
  if (deCotizacion) return 'Esta reserva viene de una cotización: sus pagos se anotan en la cotización.';
  if (quien.rol === ROL.anfitrion) {
    return r.fecha >= hoy ? '' : 'Una reserva de un día que ya pasó la cobra el encargado de turno.';
  }
  return puedeTocarReserva(quien.rol as Rol, quien.usuario, r.anotadaPor ?? '')
    ? '' : 'Esa reserva la anotó otra persona: sus pagos no los anotas tú.';
}
