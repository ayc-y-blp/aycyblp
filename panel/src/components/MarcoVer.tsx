'use client';
import type { ReactNode } from 'react';

/**
 * **Lo que cambia qué se ve, en su propio marco** (2026-12-03, regla del
 * cliente: *"botones que funcionan para distintas funciones y distintos niveles
 * de filtración… están todos juntos como en un bloque… no puede ser así un
 * bloque de datos que solo te complica la vista"*). En el celular, el periodo y
 * los filtros van juntos en un marco con su nombre (*Ver*), aparte de la acción
 * principal de arriba y de la información de abajo. **En el computador el marco
 * no existe** (`lg:contents`): lo de adentro queda en su fila, como estaba.
 */
export default function MarcoVer({ children, titulo = 'Ver', className = '' }: {
  children: ReactNode; titulo?: string; className?: string;
}) {
  return (
    <section aria-label={titulo}
      className={`flex flex-col gap-2 rounded-xl border-2 border-hueso/30 bg-panel p-2 lg:contents ${className}`}>
      <span className="px-1 text-[13px] font-bold uppercase tracking-wide text-hueso/75 lg:hidden">{titulo}</span>
      {children}
    </section>
  );
}
