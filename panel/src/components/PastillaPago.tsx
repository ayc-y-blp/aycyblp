/**
 * **El pago de una reserva, dicho igual en todas partes** (2026-11-11, lo
 * pidió el cliente: un solo vocabulario para Shopify, las cotizaciones y las
 * reservas a mano). Dos cosas, en ese orden:
 *
 * 1. **De dónde viene**: *Shopify · Pago directo*, *Shopify · Solo reserva*,
 *    *Cotización* o *Anotada a mano*. Dice también quién manda en el pago.
 * 2. **Cómo va**: ✓ Pagada · ½ Abonada (verde punteado) · ○ Sin pagar, o en
 *    rojo si ya no viene. El ícono es lo que la distingue sin leer y sin
 *    distinguir colores. Los colores, de `CLASE_PAGO` (`lib/pagos.ts`).
 */
import type { Reserva } from '@/lib/tipos';
import { ESTADO_PAGO, TIPO_PAGO, esManual } from '@/lib/columnas';
import { liberaCupo, pagoEnEspanol, esCanje, CLASE_PAGO } from '@/lib/pagos';
import { liberadaPorExclusivo } from '@/lib/exclusivo';
import { partesCaida, POR_ERROR } from '@/lib/caida';

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

export function origenDe(r: Pick<Reserva, 'id' | 'tipoPago'>, deCotizacion = false): string {
  if (deCotizacion) return 'Cotización';
  if (esManual(r.id)) return 'Anotada a mano';
  return r.tipoPago ? `Shopify · ${r.tipoPago}` : 'Shopify';
}

type ConPago = Pick<Reserva, 'id' | 'tipoPago' | 'estadoPago' | 'notaPago'> & { abonado?: number | null; liberada?: string; cayo?: string };

/**
 * **Cómo va el pago de una reserva: el ícono, la palabra y el color**, en un
 * solo lugar (2026-12-07). Lo usan la pastilla (`EstadoDelPago`) y el ícono de
 * la línea del día (`IconoPago`), que hasta ese día tenía su propia copia y
 * decía la abonada en otro color.
 */
export function comoVaElPago(r: ConPago): { icono: string; palabra: string; clase: string } {
  const e = String(r.estadoPago || '').trim().toLowerCase();
  // Se cayó por cupo (2026-11-12): libera el lugar aunque el estado del pago
  // siga diciendo *sin pagar*, y se dice con esas palabras. Por un evento
  // exclusivo dice eso, no "por cupo".
  if (String(r.liberada ?? '').trim()) {
    return { icono: '✕', clase: CLASE_PAGO.yaNoViene,
      palabra: liberadaPorExclusivo(r.liberada) ? 'Liberada: evento exclusivo' : 'Se cayó por cupo' };
  }
  // **Se cayó** (2026-11-25, `lib/caida.ts`): su propia marca, con su motivo.
  const caida = partesCaida(r.cayo);
  if (caida) return { icono: '✕', clase: CLASE_PAGO.yaNoViene, palabra: caida.motivo === POR_ERROR ? 'Anotada por error' : 'Se cayó' };
  if (liberaCupo(e)) return { icono: '✕', clase: CLASE_PAGO.yaNoViene, palabra: pagoEnEspanol(e) };
  // Canje (2026-11-28, `esCanje()`): pagada sin monto, con su propia marca.
  if (esCanje(r)) return { icono: '🤝', clase: CLASE_PAGO.canje, palabra: 'Canje' };
  if (e === ESTADO_PAGO.pagado) return { icono: '✓', clase: CLASE_PAGO.pagada, palabra: pagoEnEspanol(e) };
  if (e === ESTADO_PAGO.abonado) return { icono: '½', clase: CLASE_PAGO.abonada, palabra: pagoEnEspanol(e) };
  // Lo que no conoce lo dice tal cual (`pagoEnEspanol()`), en ámbar.
  return { icono: '○', clase: CLASE_PAGO.sinPagar, palabra: pagoEnEspanol(e) || pagoEnEspanol(ESTADO_PAGO.pendiente) };
}

/**
 * **La pastilla sola**, sin el origen ni la nota (2026-11-22): para ponerla
 * en la línea de una frase, como en la bandeja de lo que revisa pagos, donde
 * en su propio renglón alargaba cada aviso. Es la misma que dibuja
 * `PastillaPago`: el mismo ícono, color y palabra.
 */
export function EstadoDelPago({ r, className = '' }: { r: ConPago; className?: string }) {
  const e = String(r.estadoPago || '').trim().toLowerCase();
  const { icono, palabra, clase } = comoVaElPago(r);
  // **Cabe en su recuadro** (2026-12-07): en el celular *½ Abonada ·
  // $150.000* no cabía en el azulejo del pago y se cortaba por la derecha.
  // Ahora el monto baja a un segundo renglón dentro de la pastilla; cada parte
  // sigue entera.
  return (
    <span className={`inline-flex max-w-full flex-wrap items-center gap-x-1.5 rounded-[14px] border-2 px-2.5 py-0.5
                      text-[14px] font-bold ${clase} ${className}`}>
      <span className="whitespace-nowrap"><span aria-hidden>{icono}</span> {palabra}</span>
      {e === ESTADO_PAGO.abonado && icono === '½' && (r.abonado ?? 0) > 0 && (
        <span className="whitespace-nowrap font-semibold">· {pesos(r.abonado ?? 0)}</span>
      )}
    </span>
  );
}

/**
 * **El pago como un ícono redondo**, para la línea cerrada de la página del
 * día: ✓ pagada · ½ abonada · ○ sin pagar · 🤝 canje · ✕ ya no viene, con la
 * palabra al pasar el mouse. El mismo ícono y color de la pastilla.
 */
export function IconoPago({ r }: { r: ConPago }) {
  const { icono, palabra, clase } = comoVaElPago(r);
  return (
    <span title={palabra} aria-label={palabra}
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2
                  text-[14px] font-bold ${clase}`}>{icono}</span>
  );
}

export default function PastillaPago({ r, deCotizacion = false, sinOrigen = false }: {
  r: ConPago;
  deCotizacion?: boolean;
  /** Sin la línea de origen, cuando ya la dice lo que rodea a la pastilla. */
  sinOrigen?: boolean;
}) {
  const cayo = !!String(r.liberada ?? '').trim();
  const directo = !deCotizacion && !esManual(r.id) && r.tipoPago === TIPO_PAGO.directo;
  return (
    <div className="space-y-1">
      {!sinOrigen && (
        <p className={`text-[13px] font-semibold ${directo ? 'text-verde-texto' : 'text-hueso/70'}`}>
          {origenDe(r, deCotizacion)}
        </p>
      )}
      <EstadoDelPago r={r} />
      {cayo && <p className="text-[13px] text-rojo-texto">{r.liberada}</p>}
      {!cayo && r.cayo && <p className="text-[13px] text-rojo-texto">{r.cayo}</p>}
      {r.notaPago && <p className="text-[13px] text-hueso/65">{r.notaPago}</p>}
    </div>
  );
}
