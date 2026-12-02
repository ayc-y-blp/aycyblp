'use client';

/**
 * **Las piezas de los calendarios de Turnos y Extras** (2026-12-02, lo pidió el
 * cliente con una foto de Turnos: *"está muy desequilibrado la relación entre
 * el aviso, cuántas personas ya están confirmadas, cuántos clientes y las
 * cotizaciones posibles… llevarlo a un equilibrio visual que siga la regla del
 * videojuego"*; eligió *pastillas parejas + banda*).
 *
 * - **`BandaMes`**: el mes en una banda de su color, con *‹ Mes anterior* y
 *   *Mes siguiente ›* adentro y el resumen del mes al final. Morado en Turnos
 *   (el equipo) y añil en Extras (las actividades). Antes era una línea gris.
 * - **`Renglon`**: cada dato de la celda va en su renglón fijo, siempre en el
 *   mismo orden y con la misma pastilla (`Pastilla`, todas del mismo tamaño).
 *   **Si algún día de la semana tiene ese dato, los demás dejan su lugar
 *   vacío** (`reservado`): así el mismo dato queda a la misma altura en toda
 *   la fila —regla *las tarjetas de una fila van parejas*—, y una semana sin
 *   nada no crece. Lo mide `revisarTarjetasParejas()` (`data-pareja`).
 */
import type { ReactNode } from 'react';
import { COLOR_BANDA, type TonoGrupo } from './TarjetaLista';

export function BandaMes({ tono, icono, mes, onAnterior, onSiguiente, children }: {
  tono: TonoGrupo; icono: string; mes: string;
  onAnterior: () => void; onSiguiente: () => void;
  /** El resumen del mes, al final de la banda. */
  children?: ReactNode;
}) {
  return (
    <div data-banda-grupo={tono}
      className={`mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-2 border-tinta/10 px-3 py-2 text-tinta ${COLOR_BANDA[tono]}`}>
      <button type="button" onClick={onAnterior} className="boton min-h-[40px] bg-panel text-hueso">‹ Mes anterior</button>
      <h2 className="flex items-center gap-2 text-[16px] font-extrabold uppercase tracking-wide">
        <span aria-hidden className="text-[18px]">{icono}</span>{mes}
      </h2>
      <button type="button" onClick={onSiguiente} className="boton min-h-[40px] bg-panel text-hueso">Mes siguiente ›</button>
      {/* El resumen se estira hasta el borde. El borde fino de la banda no es
          adorno: `revisarEspacio()` mide una caja entera solo si tiene borde, y
          sin él leía la banda como media fila. */}
      <span className="min-w-0 flex-1 text-right text-[14px] font-semibold">{children}</span>
    </div>
  );
}

/**
 * Un renglón de la celda, de 22px (lo que mide una pastilla de borde grueso,
 * como *faltan*): la pastilla va sin su aire vertical para
 * que la celda no quede más alta que con el texto suelto de antes. Sin nada adentro y sin `reservado`, no se dibuja;
 * sin nada adentro y `reservado`, deja su lugar vacío.
 */
export function Renglon({ clave, reservado, children }: {
  clave: string; reservado: boolean; children?: ReactNode;
}) {
  const hay = children !== null && children !== undefined && children !== false;
  if (!hay && !reservado) return null;
  return (
    <span data-pareja={clave} className="flex min-h-[22px] flex-wrap items-center gap-1 [&>span]:!py-0">
      {hay ? children : null}
    </span>
  );
}

/**
 * **Qué renglones lleva cada semana**: `datos(f)` dice qué claves tiene un
 * día, y vuelve, por fecha, las claves que tiene cualquier día de su semana.
 * `primeraColumna` es la columna del primer día del mes (lunes = 0).
 */
export function renglonesPorSemana(dias: string[], primeraColumna: number, datos: (f: string) => string[]): Map<string, Set<string>> {
  const semanas = new Map<number, Set<string>>();
  dias.forEach((f, i) => {
    const s = Math.floor((primeraColumna + i) / 7);
    const conjunto = semanas.get(s) ?? new Set<string>();
    for (const c of datos(f)) conjunto.add(c);
    semanas.set(s, conjunto);
  });
  const salida = new Map<string, Set<string>>();
  dias.forEach((f, i) => salida.set(f, semanas.get(Math.floor((primeraColumna + i) / 7)) ?? new Set()));
  return salida;
}
