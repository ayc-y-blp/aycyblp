'use client';
/**
 * **✎ Editar una reserva de Shopify, para la anfitriona** (2026-11-30, lo
 * pidió el cliente: *"sea reserva Shopify o sea a mano, tiene su botoncito
 * editar. Simplemente por detrás tienes que asegurarte que no pueda cambiar
 * los datos que llegaron de Shopify"*).
 *
 * - **Lo comprado va con candado**: los menús, las personas y el pago son de
 *   la tienda. Se ven, no se tocan; el servidor rechaza cualquier otro campo.
 * - **Lo que cambió se deja en *¿Quiénes vienen?***: parte de lo comprado y
 *   se deja lo que viene de verdad. Es `llegadaDe()`, la cuenta de la
 *   llegada: los de más van como agregados, otra composición como menú real,
 *   y si vienen menos **queda una nota** (lo decidió el cliente: *"solo dejar
 *   nota. Y ahí se decide si se inicia un proceso de devolución o no"*).
 * - Todo va en columnas que Shopify no escribe ni compara: su revisión
 *   diaria no lo pisa.
 */
import { useState } from 'react';
import Dialogo from './Dialogo';
import AyudaCorta from './AyudaCorta';
import { avisar } from './AvisoFlotante';
import { ElegirAgregados, conPrecio } from './MesaReserva';
import { leerAgregados, escribirAgregados, leerPrecios, textoPrecios, llegadaDe, type Agregado } from '@/lib/mesa';
import { menuEfectivo, personasEfectivas } from '@/lib/rectificacion';
import type { Reserva } from '@/lib/tipos';

const ROTULO = 'w-[5.5rem] shrink-0 text-[13px] font-semibold uppercase tracking-wide text-hueso/65';
const CAMPO = 'min-h-[44px] w-full min-w-0 rounded-lg border-2 border-hueso/20 bg-panel px-3 text-[16px]';

export default function EditarComprada({ r, opciones, preciosLista, pagada, onCerrar, onGuardado }: {
  r: Reserva & { agregados?: string; precios?: string; numeroMesa?: string };
  opciones: string[];
  preciosLista: Record<string, number>;
  /** Ya pagó: si vienen menos, la nota dice que hay que ver la devolución. */
  pagada: boolean;
  onCerrar: () => void;
  onGuardado: () => void;
}) {
  const base = menuEfectivo(r);
  const reservadas = personasEfectivas(r);
  const [nombre, setNombre] = useState(r.nombre ?? '');
  const [mesa, setMesa] = useState(r.numeroMesa ?? '');
  const [nota, setNota] = useState(r.notaPago ?? '');
  // Lo comprado, con lo ya agregado: de ahí se parte.
  const partida = leerAgregados([base, r.agregados].filter(Boolean).join(' + '));
  const [vienen, setVienen] = useState<Agregado[]>(partida);
  const [precios, setPrecios] = useState<Record<string, number>>(() => leerPrecios(r.precios));
  const [guardando, setGuardando] = useState(false);

  const ll = llegadaDe(base, vienen);
  const cambioGente = escribirAgregados(vienen) !== escribirAgregados(partida);
  const cambioPrecio = textoPrecios(precios) !== textoPrecios(leerPrecios(r.precios));
  const hayCambios = cambioGente || cambioPrecio || nombre.trim() !== (r.nombre ?? '')
    || mesa.trim() !== (r.numeroMesa ?? '') || nota.trim() !== (r.notaPago ?? '');

  async function guardar() {
    setGuardando(true);
    try {
      const res = await fetch(`/api/reservas/${r.fila}`, {
        method: 'PATCH', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id: r.id,
          ...(nombre.trim() !== (r.nombre ?? '') ? { nombre: nombre.trim() } : {}),
          ...(mesa.trim() !== (r.numeroMesa ?? '') ? { numeroMesa: mesa.trim() } : {}),
          ...(nota.trim() !== (r.notaPago ?? '') ? { notaPago: nota.trim() } : {}),
          ...(cambioGente ? { vienen: escribirAgregados(vienen) } : {}),
          ...(cambioPrecio ? { precios: textoPrecios(precios) } : {})
        })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); return; }
      avisar(`${nombre.trim() || r.nombre}: guardado`);
      onGuardado();
      onCerrar();
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Dialogo titulo="Editar reserva" onCerrar={onCerrar} ancho="max-w-3xl">
      <div className="grid gap-3 lg:grid-cols-2" data-ficha>
        <div className="space-y-3">
          {/* Lo comprado: se ve, no se toca. */}
          <section className="rounded-xl border-[3px] border-hueso/45 p-3" aria-label="Lo comprado en Shopify">
            <h3 className="flex items-center justify-between gap-2 text-[16px] font-bold">
              <span>🔒 Lo comprado en Shopify</span><AyudaCorta tema="compradoShopify" />
            </h3>
            <p className="mt-1 text-[16px]">{r.menu}</p>
            <p className="text-[14px] text-hueso/70">
              {r.personas} {r.personas === 1 ? 'persona' : 'personas'} · {pagada ? 'ya pagó' : 'paga en el local'}
            </p>
          </section>
          <section className="space-y-2 rounded-xl border-[3px] border-hueso/45 p-3" aria-label="Quién reserva">
            <h3 className="text-[16px] font-bold">Quién reserva</h3>
            <label className="flex items-center gap-2"><span className={ROTULO}>Nombre</span>
              <input className={CAMPO} value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} /></label>
            <label className="flex items-center gap-2"><span className={ROTULO}>Mesa</span>
              <input className={CAMPO} value={mesa} maxLength={30} placeholder="12 o Terraza 3" onChange={(e) => setMesa(e.target.value)} /></label>
            <label className="flex items-center gap-2"><span className={ROTULO}>Nota</span>
              <input className={CAMPO} value={nota} maxLength={200} placeholder="Traen torta, llegan tarde…" onChange={(e) => setNota(e.target.value)} /></label>
          </section>
        </div>
        <section className="rounded-xl border-[3px] border-cielo-fuerte/60 bg-cielo/[0.06] p-3" aria-label="Quiénes vienen">
          <h3 className="text-[16px] font-bold">¿Quiénes vienen? Deja lo que viene:</h3>
          <div className="mt-2">
            <ElegirAgregados opciones={opciones} valor={vienen} onCambio={setVienen}
              precios={{ lista: preciosLista, propios: precios,
                poner: (m, p) => setPrecios(conPrecio(precios, preciosLista, m, p)) }} />
          </div>
          {/* Qué va a pasar al guardar. */}
          <p data-llegada={ll.tipo} className={`mt-2 text-[15px] font-semibold ${ll.tipo === 'menos' ? 'text-ambar-texto'
            : ll.tipo === 'igual' ? 'text-hueso/65' : 'text-cielo-texto'}`}>
            {ll.tipo === 'menos'
              ? `Compraron ${reservadas} · vienen ${ll.personas}: queda una nota${pagada ? ' para ver si se devuelve' : ''}. Lo comprado no cambia.`
              : ll.frase.replace('Reservaron', 'Compraron').replace('llegaron', 'vienen')}
          </p>
        </section>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button type="button" className="boton min-h-[48px]" onClick={onCerrar}>Volver</button>
        <button type="button" disabled={guardando || !hayCambios || ll.personas < 1}
          className="boton boton-relleno min-h-[48px] min-w-[10rem] disabled:opacity-40" onClick={() => void guardar()}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </Dialogo>
  );
}
