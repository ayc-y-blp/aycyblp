/**
 * **El descuento con que llega un pedido de Shopify, en rojo** (2026-12-26, lo
 * pidió el cliente para la anfitriona; la cuenta, en `lib/descuentoTienda.ts`).
 * La misma pieza en la Recepción, la página del día y Turnos: rellena, para no
 * confundirla con *⚠ Ojo* ni con *🏷* en rosado, el descuento puesto en el panel.
 */
import type { AvisoRebaja } from '@/lib/descuentoTienda';

/** La pastilla de la línea cerrada; `completa`, con la frase entera. */
export function MarcaRebaja({ rebaja, completa = false }: { rebaja?: AvisoRebaja | null; completa?: boolean }) {
  if (!rebaja) return null;
  return (
    <span data-rebaja title={rebaja.frases.join(' · ')}
      className={`inline-block max-w-full bg-rojo-fuerte px-2 py-0.5 text-[13px] font-bold leading-snug text-tinta
                  ${completa ? 'w-full rounded-lg text-center' : 'shrink-0 whitespace-nowrap rounded-full'}`}>
      <span aria-hidden>🏷</span> {completa ? rebaja.frases.join(' · ') : rebaja.corto}
    </span>
  );
}

/** Dentro de la reserva, en la caja *En Fudo*. */
export function CajaRebaja({ rebaja }: { rebaja?: AvisoRebaja | null }) {
  if (!rebaja) return null;
  return (
    <div role="note" data-rebaja className="my-1 rounded-lg border-2 border-rojo-fuerte bg-rojo/10 px-2.5 py-1.5 text-[15px] font-bold leading-snug text-rojo-texto">
      {rebaja.frases.map((f) => <p key={f}><span aria-hidden>🏷</span> {f}</p>)}
    </div>
  );
}
