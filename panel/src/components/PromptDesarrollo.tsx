'use client';

/**
 * **🤖 Copiar prompt** (2026-12-16, `lib/promptDesarrollo.ts`): las piezas que
 * llevan las tarjetas de *Mi panel* —la tarea y el comentario de 💬—, para que
 * se vean igual en las dos.
 *
 * - `BotonPrompt`: *🤖 Copiar prompt*, entre los botones de la tarjeta.
 * - `CasillaPrompt`: con *🤖 Varias en un prompt* encendido, la casilla de cada
 *   tarjeta, a la izquierda, donde va la de *Hecha*.
 * - `MarcaDesarrollo`: la pastilla *🤖 En desarrollo · 16 dic*, al lado del
 *   estado.
 *
 * Solo el administrador ve el botón y la casilla (`puedeMandarADesarrollo`);
 * la pastilla, todo el que ve la tarjeta.
 */
import { diaDeMarca } from '@/lib/promptDesarrollo';

/** Lo que una tarjeta necesita para el prompt. Sin esto, la tarjeta no muestra nada de esto. */
export interface ParaPrompt {
  eligiendo: boolean;
  elegido: boolean;
  onElegir: () => void;
  onCopiar: () => void;
}

/** `2026-12-16` → `16 dic`. */
function diaCorto(f: string): string {
  if (!f) return '';
  const d = new Date(`${f}T12:00:00`);
  return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }).replace(/\./g, '');
}

export function BotonPrompt({ onCopiar }: { onCopiar: () => void }) {
  return (
    <button type="button" onClick={onCopiar} data-copiar-prompt
      title="Copia el prompt para Claude Code, abre Claude Code y la marca En desarrollo"
      className="boton min-h-[40px] border-morado-fuerte px-3 font-semibold text-morado-texto">
      🤖 Copiar prompt
    </button>
  );
}

export function CasillaPrompt({ elegido, onElegir }: { elegido: boolean; onElegir: () => void }) {
  return (
    <button type="button" onClick={onElegir} aria-pressed={elegido} data-casilla-prompt
      aria-label={elegido ? 'Sacarla del prompt' : 'Sumarla al prompt'} title={elegido ? 'Sacarla del prompt' : 'Sumarla al prompt'}
      className={`tecla grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[3px] border-morado-fuerte text-[20px] font-bold ${elegido
        ? 'bg-morado text-tinta' : 'bg-panel text-morado-texto hover:bg-morado/15'}`}>
      <span aria-hidden>{elegido ? '✓' : '🤖'}</span>
    </button>
  );
}

export function MarcaDesarrollo({ marca }: { marca: string }) {
  if (!marca) return null;
  const dia = diaDeMarca(marca);
  return (
    <span data-en-desarrollo title={`En desarrollo desde ${marca}`}
      className="rounded-full border-2 border-morado-fuerte bg-morado/15 px-2 text-[13px] font-semibold text-morado-texto">
      🤖 En desarrollo{dia ? ` · ${diaCorto(dia)}` : ''}
    </span>
  );
}
