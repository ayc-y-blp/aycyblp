'use client';

/**
 * **💰 Mis ventas, la pestaña de *Mi panel*** (2026-12-03, lo pidió el
 * cliente: *"a los vendedores se debería mostrar todo lo del link personal
 * también en su botón mi panel"*; eligió una pestaña nueva).
 *
 * **Es la misma pieza del link personal** (`VistaSocio`), con `enPanel`: así
 * lo que ve en el panel y lo que ve en su link nunca dicen distinto. Los
 * datos llegan de `/api/vendedores/mio`, que lee **la misma ficha que
 * *Vendedores*** (por el usuario de la cuenta).
 *
 * El link no lleva JavaScript y se mueve con enlaces (`?p=…`, `?v=viene`).
 * Acá esos mismos enlaces apuntan a `/tareas?ver=ventas&p=…` y se atrapan al
 * apretarlos: cambia el periodo sin volver a cargar la página ni leer la
 * planilla otra vez, y la dirección queda al día (se puede copiar o abrir en
 * otra pestaña).
 */
import { useEffect, useState, type MouseEvent } from 'react';
import VistaSocio from '@/app/mi/[token]/Socio';
import type { FichaVendedor, Venta } from '@/lib/vendedores';
import type { Boleta, PagoEquipo } from '@/lib/remuneraciones';

export type DatosVentas = {
  vende: boolean;
  ficha?: FichaVendedor;
  ventas?: (Venta & { folio: string })[];
  pagos?: PagoEquipo[];
  boletas?: Boleta[];
};

type Consulta = { p?: string; v?: string };

/** `?ver=ventas&p=2026-11` → `{ p: '2026-11' }`. */
function consultaDe(search: string): Consulta {
  const q = new URLSearchParams(search);
  return { p: q.get('p') ?? undefined, v: q.get('v') ?? undefined };
}

/** La dirección de la pestaña con la consulta del link (`?p=…`, o nada). */
export const enlaceMisVentas = (q: string) => `/tareas?ver=ventas${q ? `&${q.replace(/^\?/, '')}` : ''}`;

export default function MisVentas({ datos }: { datos: DatosVentas }) {
  const [q, setQ] = useState<Consulta>({});
  // El periodo que trae la dirección, al llegar (`/tareas?ver=ventas&p=…`).
  useEffect(() => { setQ(consultaDe(window.location.search)); }, []);

  const alApretar = (e: MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    const url = new URL(a.href, window.location.href);
    if (url.pathname !== '/tareas' || url.searchParams.get('ver') !== 'ventas') return;
    e.preventDefault();
    setQ(consultaDe(url.search));
    window.history.replaceState(null, '', url.pathname + url.search);
  };

  if (!datos.ficha) return null;
  return (
    // Los enlaces de la pieza se atrapan acá; con el teclado, Enter también es un clic.
    <div onClickCapture={alApretar} data-mis-ventas>
      <VistaSocio enPanel socio={datos.ficha} ventas={datos.ventas ?? []} pagos={datos.pagos ?? []}
        boletas={datos.boletas ?? []} enlace={enlaceMisVentas} p={q.p} v={q.v} />
    </div>
  );
}
