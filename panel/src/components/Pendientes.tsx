'use client';
/**
 * **Los pendientes, en una fila de pastillas** (2026-11-13, lo pidió el
 * cliente mirando Cotizaciones: los avisos apilados, cada uno con su fila de
 * pastillas, *"se anotan como lista Excel"* y empujaban el calendario a tres
 * pantallas en el celular).
 *
 * - **Una pastilla por tipo**, con su número y su ícono, **en orden de
 *   urgencia**: lo que tiene algo vencido va primero y con fondo rojo suave.
 * - **Apretar una abre su lista ahí mismo, una a la vez**; apretarla de nuevo
 *   la cierra. Cerradas, todas ocupan una o dos líneas.
 * - **La lista son filas cortas** (`FilaPendiente`): quién, lo que importa y
 *   *Abrir →*.
 */
import { useState } from 'react';
import BotonPendientes from './BotonPendientes';
import AyudaCorta from './AyudaCorta';
import EmpresaCliente from './EmpresaCliente';
import { Gestiona } from './CotizadoDelDia';

export type TonoPendiente = 'rojo' | 'ambar' | 'verde' | 'rosa' | 'neutro';

export interface Pendiente {
  clave: string;
  icono: string;
  /** *"5 cobros por revisar"*. */
  texto: string;
  /** *"1 vencido"*: va al lado, más fuerte. */
  urgente?: string;
  tono: TonoPendiente;
  /** Una frase que dice qué hacer, arriba de la lista abierta. */
  ayuda?: string;
  lista: React.ReactNode;
}

const PASTILLA: Record<TonoPendiente, string> = {
  rojo: 'border-rojo-fuerte/70 bg-rojo/10 text-rojo-texto',
  ambar: 'border-ambar-fuerte/60 bg-ambar/[0.08] text-ambar-texto',
  verde: 'border-verde-fuerte/60 bg-verde/[0.08] text-verde-texto',
  rosa: 'border-rosa-fuerte/50 bg-rosa/[0.08] text-rosa-texto',
  neutro: 'border-hueso/25 bg-panel text-hueso/85'
};
const CAJA: Record<TonoPendiente, string> = {
  rojo: 'border-rojo-fuerte/50 bg-rojo/[0.06]',
  ambar: 'border-ambar-fuerte/40 bg-ambar/[0.05]',
  verde: 'border-verde-fuerte/40 bg-verde/[0.05]',
  rosa: 'border-rosa-fuerte/40 bg-rosa/[0.05]',
  neutro: 'border-hueso/20 bg-panel'
};

/*
 * `enFila` (2026-11-21, el computador más compacto): desde 1024px las
 * pastillas van en la fila de botones de la pantalla —la pantalla la arma con
 * `lg:flex lg:flex-wrap`— y la lista que se abre, debajo, a todo el ancho.
 * La caja de esta pieza desaparece (`lg:contents`) y sus dos partes pasan a
 * ser de esa fila. En el celular no cambia nada.
 *
 * **Si no caben, bajan enteras a su propia fila** (2026-11-25, lo marcó el
 * cliente con una foto del computador de un vendedor: *📋 Lista* había bajado
 * sola a una segunda fila). Las pastillas cambian de largo según el día; con
 * una fila que se dobla, lo que iba después de ellas —*Mías*, *Sin fecha*,
 * *Lista*— bajaba, y con dos pastillas bajaba en cualquier pantalla. Ahora la
 * fila marca `data-fila="barra"` y sus botones fijos `data-fila="fija"`:
 * `usarCabeEnLaFila()` suma sus anchos con el de las pastillas y, si no caben,
 * las pastillas pasan debajo, a todo el ancho, y los botones fijos no se
 * mueven de su lugar.
 */
export default function Pendientes({ items, titulo = 'Pendientes', enFila = false }: {
  items: Pendiente[]; titulo?: string; enFila?: boolean;
}) {
  const [abierta, setAbierta] = useState('');
  if (!items.length) return null;
  const abiertaItem = items.find((x) => x.clave === abierta);
  const pastillas = (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={titulo}>
      {!enFila && <span className="text-[13px] font-semibold uppercase tracking-widest text-hueso/65">{titulo}</span>}
      {items.map((x) => (
        <button key={x.clave} type="button" aria-expanded={abierta === x.clave}
          onClick={() => setAbierta(abierta === x.clave ? '' : x.clave)}
          className={`tecla inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 px-3 text-[14px] font-semibold
            ${PASTILLA[x.tono]} ${abierta === x.clave ? 'ring-2 ring-oro/60' : ''}`}>
          <span aria-hidden>{x.icono}</span>{x.texto}
          {x.urgente && <span className="rounded-full bg-rojo-fuerte px-1.5 text-[13px] font-bold text-white">{x.urgente}</span>}
          <span aria-hidden className="text-[13px] opacity-70">{abierta === x.clave ? '▴' : '▾'}</span>
        </button>
      ))}
    </div>
  );
  const lista = abiertaItem && (
    <div className={`mt-2 rounded-xl border-2 p-2 ${CAJA[abiertaItem.tono]}`}>
      {/* Qué hacer con estos, en su `?` (2026-11-21, regla *lo que explica
          va en su ?*). */}
      {abiertaItem.ayuda && (
        <p className="flex items-center gap-1.5 px-1 pb-2 text-[14px] font-semibold">
          {abiertaItem.texto} <AyudaCorta titulo={abiertaItem.texto}>{abiertaItem.ayuda}</AyudaCorta>
        </p>
      )}
      {abiertaItem.lista}
    </div>
  );
  if (!enFila) return <div className="mb-4 lg:mb-3">{pastillas}{lista}</div>;
  // **En la fila de botones, un solo botón: 🔔 Pendientes N** (2026-12-01, lo
  // pidió el cliente: *"un botón muy visible, pendientes, colapsable, y cuando
  // abres pendientes tienes todas las notificaciones"*). Antes las pastillas
  // iban sueltas en la fila y había que medir si cabían; ahora el botón mide
  // siempre lo mismo y lo abierto va debajo, a todo el ancho.
  const cuantos = items.reduce((n, x) => n + (parseInt(x.texto, 10) || 1), 0);
  const rojo = items.some((x) => x.tono === 'rojo' || !!x.urgente);
  return (
    <div className="mb-4 lg:contents">
      <BotonPendientes n={cuantos} rojo={rojo} clase="lg:order-2" claseCuerpo="mt-2 lg:order-6 lg:mt-0 lg:basis-full">
        <div className="rounded-2xl border-[3px] border-ambar-fuerte/50 bg-ambar/[0.04] p-2">{pastillas}{lista}</div>
      </BotonPendientes>
    </div>
  );
}

/** Una fila corta de una lista de pendientes: quién, el dato y *Abrir →*. */
export function FilaPendiente({ quien, empresa, dato, rojo = false, onAbrir, gestiona }: {
  /** Quién gestiona esa cotización (2026-12-01): se ve en todas partes. */
  gestiona?: string;
  quien: string;
  /** La empresa del cliente, al lado del nombre (2026-11-25): `EmpresaCliente`. */
  empresa?: string;
  dato: string; rojo?: boolean; onAbrir: () => void;
}) {
  return (
    <button type="button" onClick={onAbrir}
      className={`tecla flex min-h-[44px] w-full flex-wrap items-center gap-x-3 gap-y-0.5 rounded-lg border bg-panel px-3 py-1.5 text-left
        hover:border-oro ${rojo ? 'border-rojo-fuerte/60' : 'border-hueso/15'}`}>
      <span className="text-[15px] font-semibold">{quien}</span>
      <EmpresaCliente nombre={quien} empresa={empresa} />
      <span className={`text-[14px] ${rojo ? 'font-semibold text-rojo-texto' : 'text-hueso/75'}`}>{dato}</span>
      <Gestiona nombre={gestiona} />
      <span className="ml-auto text-[14px] font-semibold text-oro">Abrir →</span>
    </button>
  );
}
