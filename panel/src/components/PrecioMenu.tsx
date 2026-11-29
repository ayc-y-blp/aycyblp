'use client';

/**
 * **El precio de un menú en esta reserva, con su ✎** (2026-11-29, lo pidió el
 * cliente: *"desde el botón editar tienes primero el precio del sistema, los
 * 49.000, y luego tú puedes editarlo y poner el precio que quieres poner en
 * este momento… ordena bien el código y el flujo para que quede estable"*).
 *
 * **Una sola pieza para los tres lugares** donde se elige un menú en el local:
 * el formulario de una reserva, *Agregar a la mesa* y *¿Llegaron las N?*
 * cuando llega gente de más. Antes cada uno tenía su copia, y en el último no
 * estaba.
 *
 * El flujo, siempre igual:
 * 1. Cerrado: el precio (*$49.000 c/u*) y el ✎, en la misma línea. Si es otro
 *    que el del sistema, va en dorado, con *sistema $49.000* y ↺ para volver.
 * 2. El ✎ abre el campo **con el precio de ahora ya escrito** (*49.000*),
 *    todo marcado: lo que se escribe lo reemplaza.
 * 3. ✓ (o Enter) lo deja; ✕ (o Escape) no cambia nada. **Salir del campo no
 *    guarda solo**: así no queda a medio escribir.
 * 4. Un número bajo 1.000 se lee en miles (`montoDeMenu()`): *44* es $44.000.
 *
 * Lo que devuelve es el precio para esta reserva, o `null` si es el del
 * sistema: el que guarda decide dónde (`Precios anotados`).
 */
import { useState } from 'react';
import { montoDeMenu, pesosCL } from '@/lib/mesa';

export default function PrecioMenu({ menu, precio, sistema, onCambio }: {
  menu: string;
  /** El precio que vale ahora en esta reserva. */
  precio: number;
  /** El de *Productos*: el que propone el sistema. */
  sistema: number;
  onCambio: (precio: number | null) => void;
}) {
  const [texto, setTexto] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const propio = precio !== sistema;

  const abrir = () => { setTexto(precio > 0 ? precio.toLocaleString('es-CL') : ''); setError(false); };
  const cerrar = () => { setTexto(null); setError(false); };
  const listo = () => {
    const n = montoDeMenu(texto);
    if (n === null) { setError(true); return; }
    onCambio(n === sistema ? null : n);
    cerrar();
  };

  if (texto !== null) {
    return (
      // **El campo, ✓ y ✕ caben en una línea de 157px**, que es lo que deja la
      // columna de menús del formulario en el computador: por eso el campo no
      // lleva el signo peso adelante. Y ✓ con ✕ van en un grupo que no se
      // parte: si falta ancho bajan los dos juntos, nunca la ✕ sola.
      <span className="flex flex-wrap items-center gap-1 text-[13px] text-hueso/65">
        <input type="text" inputMode="numeric" autoFocus value={texto}
          aria-label={`Precio de ${menu} en esta reserva`}
          onFocus={(e) => e.target.select()}
          onChange={(e) => { setTexto(e.target.value.replace(/[^\d.]/g, '')); setError(false); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); listo(); }
            if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
          }}
          className={`h-9 w-[4.5rem] rounded border-2 bg-transparent px-1.5 text-[15px] tabular-nums text-hueso
                      ${error ? 'border-rojo-fuerte' : 'border-oro'}`} />
        <span className="inline-flex shrink-0 gap-1">
          <button type="button" onClick={listo} aria-label={`Dejar este precio para ${menu}`}
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded border-2 border-verde-fuerte px-1.5 text-[15px] font-bold text-verde-texto">✓</button>
          <button type="button" onClick={cerrar} aria-label="No cambiar el precio"
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded border-2 border-hueso/20 px-1.5 text-[15px]">✕</button>
        </span>
        {error && <span className="basis-full text-[13px] font-semibold text-rojo-texto">Escribe el precio, por ejemplo 44.000</span>}
      </span>
    );
  }

  return (
    <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-hueso/65">
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className={`tabular-nums ${propio ? 'font-semibold text-oro' : ''}`}>
          {precio > 0 ? pesosCL(precio) : 'sin precio'}
          {precio > 0 && <span className="hidden sm:inline"> c/u</span>}
        </span>
        <button type="button" onClick={abrir}
          aria-label={`Cambiar el precio de ${menu}`} title="Cambiar el precio en esta reserva"
          className="inline-flex h-9 min-w-[36px] items-center justify-center rounded border-2 border-hueso/20 px-1.5 text-[14px] hover:border-oro">✎</button>
      </span>
      {propio && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          {/* En el celular la columna del menú deja unos 115px (al lado van
              − y +): ahí el precio del sistema va tachado y sin la palabra,
              que es lo que cabe en una línea con su ↺. */}
          <span className="hidden sm:inline">sistema {sistema > 0 ? pesosCL(sistema) : 'sin precio'}</span>
          <span className="sm:hidden">
            <span className="sr-only">sistema </span>
            <s className="tabular-nums">{sistema > 0 ? pesosCL(sistema) : 'sin precio'}</s>
          </span>
          <button type="button" onClick={() => onCambio(null)}
            aria-label={`Volver al precio del sistema de ${menu}`} title="Volver al precio del sistema"
            className="inline-flex h-9 min-w-[36px] items-center justify-center rounded border-2 border-hueso/20 px-1.5 text-[14px] hover:border-oro">↺</button>
        </span>
      )}
    </span>
  );
}
