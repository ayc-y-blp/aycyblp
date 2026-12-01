/**
 * **En qué mesa se sentó, en su propia columna** (2026-11-28, lo pidió el
 * cliente: *"en reservas agregar asignado a mesa 11 si la anfitriona asignó
 * una mesa"*). En la página del día va a la izquierda del ícono del pago; en
 * la Recepción, al lado del nombre (`alNombre`). La misma pastilla en las dos.
 *
 * - **En el computador, columna**: cada fila deja su lugar aunque no tenga
 *   mesa (regla *el mismo dato va en la misma columna*), así la pastilla queda
 *   en la misma vertical en todas.
 * - **En el celular, bajo el nombre** (`enLinea`): como columna le quitaba el
 *   ancho al menú, que se partía letra a letra.
 */
import { fraseShow, showAparte } from '@/lib/mesa';

const PASTILLA = 'inline-block break-words rounded-full border-2 border-hueso/30 px-2 py-0.5 text-center text-[13px] font-bold leading-tight';

export default function PastillaMesa({ mesa, enLinea = false, alNombre = false }: {
  mesa?: string; enLinea?: boolean;
  /**
   * **Al lado del nombre** (la Recepción): sus tarjetas van de a dos por fila,
   * no son una lista con columnas, y una columna le quitaba el ancho al menú
   * —la ficha del cobro pasaba de 637 a 658px y dejaba de caber en 1280×650—.
   */
  alNombre?: boolean;
}) {
  const m = String(mesa ?? '').trim();
  // Varias mesas (2026-12-01, un evento repartido): *Mesas 11, 12*.
  const Mesa = /[,;]/.test(m) ? 'Mesas' : 'Mesa';
  if (alNombre) return m ? <span className={`ml-2 align-middle ${PASTILLA}`}>{Mesa} {m}</span> : null;
  if (enLinea) {
    return m ? <span className="mt-1 block lg:hidden"><span className={PASTILLA}>{Mesa} {m}</span></span> : null;
  }
  return (
    <span className="hidden w-[5.5rem] shrink-0 justify-center lg:flex" data-columna="mesa">
      {m && <span title={`Asignada a la mesa ${m}`} className={PASTILLA}>{Mesa} {m}</span>}
    </span>
  );
}

/**
 * **🐎 Cobrar show** (2026-11-28): el show de quien come a la carta, para que la
 * encargada de turno lo cobre. Ámbar, como lo que falta cobrar. Sin show, nada.
 */
export function PastillaShow({ show }: { show?: string }) {
  const frase = fraseShow(showAparte(show));
  if (!frase) return null;
  return (
    <span className="mt-1 block">
      <span className="inline-block rounded-full border-2 border-ambar-fuerte/60 bg-ambar/10 px-2 py-0.5 text-[13px] font-bold leading-tight text-ambar-texto">
        {frase}
      </span>
    </span>
  );
}
