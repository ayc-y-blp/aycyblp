/**
 * **⚠ Ojo: condiciones especiales** (2026-12-04, lo pidió el cliente): una
 * reserva que viene de una cotización con *Qué incluye* o *Bebestibles*
 * cambiados solo para ella (`lib/textoCambiado.ts`). Las mismas piezas en la
 * página del día, la Recepción, *Mi panel* y el link personal (regla de
 * coherencia):
 *
 * - `MarcaOjo`: la pastilla roja, en la línea cerrada de la reserva.
 * - `CajaOjo`: lo cambiado, escrito completo y en rojo, dentro de la reserva.
 * - `AvisoOjo`: el aviso grande de la primera pantalla, con las reservas de
 *   hoy y de mañana.
 *
 * Sin hooks: sirve también en el link personal, que no usa JavaScript.
 */
import type { TextoCambiado, OjoDeReserva } from '@/lib/textoCambiado';
import { enPalabras, enCorto, sumarDias } from '@/lib/fechas';

export const TITULO_OJO = 'Ojo: condiciones especiales';

/** La pastilla roja de la línea cerrada. */
export function MarcaOjo({ className = '' }: { className?: string }) {
  return (
    <span title="Qué incluye o los bebestibles cambiaron solo para esta reserva"
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-rojo-fuerte
                  bg-rojo/10 px-2 py-0.5 text-[13px] font-bold text-rojo-texto ${className}`}>
      <span aria-hidden>⚠</span> Ojo
    </span>
  );
}

/** Lo cambiado, producto por producto: el texto completo, en rojo. */
export function CambiosTexto({ cambios }: { cambios: TextoCambiado[] }) {
  return (
    <ul className="space-y-2">
      {cambios.map((c, i) => (
        <li key={i} className="text-[15px] leading-snug">
          <span className="block font-bold">{c.producto}</span>
          {c.queIncluye && (
            <span className="mt-0.5 block whitespace-pre-line text-rojo-texto">
              <span className="font-semibold">Qué incluye: </span>{c.queIncluye}
            </span>
          )}
          {c.bebestibles && (
            <span className="mt-0.5 block whitespace-pre-line text-rojo-texto">
              <span className="font-semibold">Bebestibles: </span>{c.bebestibles}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** El marco rojo del aviso: lo que se lee una y otra vez el día del evento. */
const MARCO_OJO = 'rounded-xl border-[3px] border-rojo-fuerte bg-rojo/10 p-3';

/** Dentro de la reserva: qué cambió, para leerlo sin abrir la cotización. */
export function CajaOjo({ cambios, className = '' }: { cambios: TextoCambiado[]; className?: string }) {
  if (!cambios.length) return null;
  return (
    <div role="note" className={`${MARCO_OJO} ${className}`}>
      <p className="text-[16px] font-extrabold uppercase tracking-wide text-rojo-texto">
        <span aria-hidden>⚠</span> {TITULO_OJO}
      </p>
      <p className="mb-2 text-[14px] text-hueso/80">Se cambió solo para esta reserva; lo de siempre no vale:</p>
      <CambiosTexto cambios={cambios} />
    </div>
  );
}

/**
 * **El aviso grande** de la primera pantalla: las reservas de hoy y de
 * mañana con algo cambiado. `enlace` lleva a la página del día (el link
 * personal no lo pasa).
 */
export function AvisoOjo({ reservas, hoy, enlace, className = '' }: {
  reservas: OjoDeReserva[]; hoy: string; enlace?: (fecha: string) => string; className?: string;
}) {
  if (!reservas.length) return null;
  return (
    <section role="alert" className={`${MARCO_OJO} ${className}`}>
      <p className="text-[17px] font-extrabold uppercase tracking-wide text-rojo-texto">
        <span aria-hidden>⚠</span> {TITULO_OJO}
      </p>
      <p className="text-[14px] text-hueso/80">
        {reservas.length === 1 ? 'Una reserva trae' : `${reservas.length} reservas traen`} algo distinto de lo de siempre:
      </p>
      <ul className="mt-2 space-y-3">
        {reservas.map((r) => (
          <li key={r.id} className="rounded-lg border-2 border-rojo/40 bg-panel p-2.5">
            <p className="flex flex-wrap items-baseline gap-x-2 text-[15px]">
              <span className="rounded-full bg-rojo-fuerte px-2 py-0.5 text-[13px] font-bold uppercase text-tinta">
                {r.fecha === hoy ? 'Hoy' : r.fecha === sumarDias(hoy, 1) ? 'Mañana' : enCorto(r.fecha)}
              </span>
              <span className="font-bold">{r.nombre || 'Sin nombre'}</span>
              <span className="text-hueso/75">
                · {r.personas} pers.{r.mesa ? ` · Mesa ${r.mesa}` : ''}{r.fecha === hoy || !enlace ? '' : ` · ${enPalabras(r.fecha)}`}
              </span>
              {enlace && (
                <a href={enlace(r.fecha)} className="ml-auto text-[14px] font-semibold text-oro underline underline-offset-2">
                  Ver el día →
                </a>
              )}
            </p>
            <div className="mt-1.5"><CambiosTexto cambios={r.cambios} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
