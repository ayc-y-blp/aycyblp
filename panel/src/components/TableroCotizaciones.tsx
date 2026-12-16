'use client';

/**
 * **El tablero por estado** (2026-12-16, lo eligió el cliente después de ver
 * la maqueta). La Lista de Cotizaciones en cinco columnas —Candidatos,
 * Borradores, Mandadas, Negociando y Ganadas—, cada una con su color, cuántas
 * trae y su suma con IVA. La lógica (qué columna, cuántos días, qué hace
 * mover una tarjeta) vive en `lib/tablero.ts`, con pruebas.
 *
 * - **Se elige con *☰ Filas · ▦ Tablero*** (`BotonVistaTablero`), al lado del
 *   periodo de la Lista, y se recuerda en la cuenta (`/api/vista`, la misma
 *   celda de la vista Calendario).
 * - **Cada tarjeta**: el cliente y su empresa, el total y la gente, la fecha,
 *   quién la gestiona, **⏱ cuántos días lleva en su estado** (ámbar desde 7,
 *   rojo desde 14; las ganadas no avisan) y el 📞 del próximo contacto.
 *   Tocarla abre la cotización en el paso de su estado.
 * - **Se mueve arrastrando** (computador) **o con *Mover ▸***, que abre bajo
 *   la tarjeta las columnas a las que puede ir y *✕ Se cayó…*. Mandada ↔
 *   Negociando cambia al tiro, con *↺ Deshacer*; mandar o ganar abre la
 *   cotización en el Envío, con sus confirmaciones de siempre; lo que no se
 *   puede, lo dice. **Mueve solo quien puede tocarla** (`puedeMover`, el
 *   vendedor las suyas): las demás se ven y se abren.
 * - **En el computador, cinco columnas** (desde 1024px); **más angosto, una
 *   sección por estado**, una debajo de la otra, sin las vacías. Nada se sale
 *   de lado.
 */
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { BandaGrupo, marcoGrupo } from './TarjetaLista';
import { Gestiona } from './CotizadoDelDia';
import { PastillaContacto } from './Pastilla';
import EmpresaCliente from './EmpresaCliente';
import FechaDia from './FechaDia';
import { estadoVisible, type Presupuesto } from '@/lib/presupuestos';
import { totalDeCotizacion, type ContextoLista } from '@/lib/listaCotizaciones';
import { pasoDelEstado } from '@/lib/pasos';
import { enPesos } from '@/lib/ocupacion';
import {
  COLUMNAS_TABLERO, avisoDeDias, columnaDe, diasEnEstado, esVencida, queHaceMover, tituloColumna,
  type ColumnaTablero
} from '@/lib/tablero';

const ELEGIDO = '!border-oro bg-oro/15 font-semibold text-oro';

/** *☰ Filas · ▦ Tablero*: con la forma del interruptor de la vista Calendario, y recordado en la cuenta. */
export function BotonVistaTablero({ tablero, onCambiar }: { tablero: boolean; onCambiar: (v: boolean) => void }) {
  const elegir = (v: boolean) => {
    if (v === tablero) return;
    onCambiar(v);
    fetch('/api/vista', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pantalla: 'tablero', calendario: v })
    }).catch(() => {});
  };
  return (
    <div role="group" aria-label="Cómo ver la lista" data-vista-tablero
      className="flex w-full items-center gap-1 rounded-xl border-2 border-oro/40 bg-oro/[0.05] p-1 lg:w-auto">
      <button type="button" aria-pressed={!tablero} onClick={() => elegir(false)} title="Una cotización por fila"
        className={`boton min-h-[40px] flex-1 whitespace-nowrap lg:flex-none ${!tablero ? ELEGIDO : 'bg-panel'}`}>☰ Filas</button>
      <button type="button" aria-pressed={tablero} onClick={() => elegir(true)} title="Una columna por estado"
        className={`boton min-h-[40px] flex-1 whitespace-nowrap lg:flex-none ${tablero ? ELEGIDO : 'bg-panel'}`}>▦ Tablero</button>
    </div>
  );
}

const TONO_DIAS = { normal: 'text-hueso/75', ambar: 'font-semibold text-ambar-texto', rojo: 'font-semibold text-rojo-texto' } as const;

type Aviso = { texto: string; deshacer?: { id: string; estado: string; cliente: string }; error?: boolean };

export default function TableroCotizaciones({ lista, ctx, puedeMover, onAbrir, onSeCayo, onCambio }: {
  /** Lo que la Lista muestra en su periodo, una por grupo de alternativas. */
  lista: Presupuesto[];
  ctx: ContextoLista;
  puedeMover: (p: Presupuesto) => boolean;
  onAbrir: (p: Presupuesto, paso?: number) => void;
  onSeCayo: (p: Presupuesto) => void;
  /** Recargar lo de la pantalla después de un cambio. */
  onCambio: () => void;
}) {
  const [arrastrando, setArrastrando] = useState<Presupuesto | null>(null);
  const [encima, setEncima] = useState<ColumnaTablero | null>(null);
  const [moviendo, setMoviendo] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (reloj.current) clearTimeout(reloj.current); }, []);

  const avisar = (a: Aviso) => {
    setAviso(a);
    if (reloj.current) clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setAviso(null), a.deshacer ? 8000 : 6000);
  };

  const por = COLUMNAS_TABLERO.map((c) => {
    const items = lista.filter((p) => columnaDe(p, ctx.hoy) === c.clave);
    return { ...c, items, suma: items.reduce((s, p) => s + totalDeCotizacion(p, ctx), 0) };
  });

  /** Cambia el estado con el `PATCH` de siempre (solo `id` y `estado`: lo demás queda como está). */
  const cambiarEstado = async (id: string, estado: string) => {
    const r = await fetch('/api/presupuestos', {
      method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, estado })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || 'No se pudo cambiar.');
  };

  const mover = async (p: Presupuesto, hacia: ColumnaTablero) => {
    const desde = columnaDe(p, ctx.hoy);
    setMenu(null);
    if (!desde || !puedeMover(p)) return;
    const m = queHaceMover(desde, hacia, { vencida: esVencida(p, ctx.hoy) });
    if (m.tipo === 'nada') return;
    if (m.tipo === 'no') { avisar({ texto: m.motivo, error: true }); return; }
    if (m.tipo === 'abrir') { avisar({ texto: m.motivo }); onAbrir(p, m.paso); return; }
    setMoviendo(p.id);
    try {
      await cambiarEstado(p.id, m.estado);
      avisar({ texto: `${p.cliente || 'La cotización'} pasó a ${tituloColumna(hacia)}.`,
        deshacer: { id: p.id, estado: p.estado, cliente: p.cliente } });
      onCambio();
    } catch (e) {
      avisar({ texto: (e as Error).message, error: true });
    } finally { setMoviendo(null); }
  };

  const deshacer = async () => {
    const d = aviso?.deshacer;
    if (!d) return;
    setAviso({ texto: 'Deshaciendo…' });
    try {
      await cambiarEstado(d.id, d.estado);
      avisar({ texto: `${d.cliente || 'La cotización'} volvió a como estaba.` });
      onCambio();
    } catch (e) { avisar({ texto: (e as Error).message, error: true }); }
  };

  // ---- Arrastrar (computador). Una columna se ilumina solo si se puede soltar ahí.
  const sePuedeSoltar = (hacia: ColumnaTablero) => {
    if (!arrastrando) return false;
    const desde = columnaDe(arrastrando, ctx.hoy);
    return !!desde && desde !== hacia;
  };
  const sobre = (hacia: ColumnaTablero) => (e: DragEvent) => {
    if (!sePuedeSoltar(hacia)) return;
    e.preventDefault();
    if (encima !== hacia) setEncima(hacia);
  };
  const soltar = (hacia: ColumnaTablero) => (e: DragEvent) => {
    e.preventDefault();
    const p = arrastrando;
    setArrastrando(null); setEncima(null);
    if (p) void mover(p, hacia);
  };

  const tarjeta = (p: Presupuesto, columna: ColumnaTablero) => {
    // **Una ganada no se mueve** (se corrige o se cancela desde su contrato):
    // sin *Mover ▸* ni arrastre; tocarla la abre.
    const puede = puedeMover(p) && columna !== 'ganada';
    const vencida = esVencida(p, ctx.hoy);
    const dias = diasEnEstado(p, ctx.hoy, ctx.ganadaEl[p.id] ?? '');
    const tono = avisoDeDias(dias, columna);
    const abiertoMenu = menu === p.id;
    const destinos = COLUMNAS_TABLERO.filter((c) => c.clave !== columna)
      .map((c) => ({ c, m: queHaceMover(columna, c.clave, { vencida }) }))
      .filter((x) => x.m.tipo !== 'no' && x.m.tipo !== 'nada');
    const enCarrera = columna !== 'ganada';
    return (
      <li key={p.id} draggable={puede && moviendo !== p.id}
        onDragStart={(e) => { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'move'; setArrastrando(p); setMenu(null); }}
        onDragEnd={() => { setArrastrando(null); setEncima(null); }}
        className={`relative min-w-0 rounded-xl border-2 bg-panel p-2.5 shadow-sm transition hover:border-oro
                    ${abiertoMenu ? 'border-oro ring-2 ring-oro/25' : 'border-hueso/35'}
                    ${arrastrando?.id === p.id ? 'opacity-50' : ''} ${moviendo === p.id ? 'animate-pulse' : ''}
                    ${puede ? 'lg:cursor-grab lg:active:cursor-grabbing' : ''}`}
        data-tarjeta-tablero={p.id}>
        {/* Toda la tarjeta abre la cotización, en el paso de su estado; los botones de adentro hacen lo suyo. */}
        <button type="button" onClick={() => onAbrir(p, pasoDelEstado(estadoVisible(p, ctx.hoy)))}
          aria-label={`Abrir la cotización de ${p.cliente || 'sin cliente'}`}
          className="absolute inset-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-oro" />
        <div className="pointer-events-none relative">
          <p className="text-[15px] font-bold leading-snug [overflow-wrap:anywhere]">{p.cliente || 'Sin cliente'}</p>
          <EmpresaCliente nombre={p.cliente} empresa={p.empresaCliente} className="block !text-[13px] leading-snug [overflow-wrap:anywhere]" />
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[13px]">
            <b className="text-[15px] tabular-nums">{enPesos(totalDeCotizacion(p, ctx))}</b>
            {p.invitados ? <span className="text-hueso/75">{p.invitados} pers.</span> : null}
          </p>
          <p className="flex flex-wrap items-baseline gap-x-2 text-[13px] text-hueso/80">
            {p.fecha ? <FechaDia fecha={p.fecha} tamano="aviso" conAno /> : (p.periodo || 'Sin fecha')}
            {dias != null && (
              <span className={`ml-auto whitespace-nowrap ${TONO_DIAS[tono]}`}
                title={columna === 'ganada' ? 'Días desde que se ganó' : `Días en ${tituloColumna(columna)}`}>
                ⏱ {dias === 0 ? 'hoy' : `${dias} ${dias === 1 ? 'día' : 'días'}`}
              </span>
            )}
          </p>
          {vencida && <p className="mt-1 text-[13px] font-semibold text-ambar-texto">Venció: se renueva en el Envío</p>}
          {p.recontactar && enCarrera && (
            <p className="mt-1.5 max-w-full [&_*]:!whitespace-normal"><PastillaContacto fecha={p.recontactar} hoy={ctx.hoy} /></p>
          )}
        </div>
        {(p.creadoPor || puede) && (
          <div className="relative mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
            {p.creadoPor && <span className="pointer-events-none"><Gestiona nombre={p.creadoPor} /></span>}
            {puede && (
              <button type="button" aria-expanded={abiertoMenu} onClick={() => setMenu(abiertoMenu ? null : p.id)}
                className={`boton ml-auto min-h-[36px] px-2.5 text-[14px] ${abiertoMenu ? ELEGIDO : ''}`}>
                {abiertoMenu ? 'Cerrar ▴' : 'Mover ▸'}
              </button>
            )}
          </div>
        )}
        {abiertoMenu && (
          <div className="relative mt-2 grid gap-1.5 border-t border-hueso/20 pt-2" role="group" aria-label="Mover a">
            {destinos.map(({ c, m }) => (
              <button key={c.clave} type="button" onClick={() => void mover(p, c.clave)}
                className="boton min-h-[40px] w-full min-w-0 flex-col !items-start !justify-center px-2.5 py-1 text-left text-[14px] !whitespace-normal"
                title={m.tipo === 'abrir' ? m.motivo : `Pasa a ${c.titulo} al tiro, con ↺ Deshacer`}>
                <span>{m.tipo === 'directo' ? '→' : '↗'} {c.titulo}</span>
                {m.tipo === 'abrir' && <span className="text-[13px] font-normal leading-tight text-hueso/65">abre la cotización</span>}
              </button>
            ))}
            {enCarrera && (
              <button type="button" onClick={() => { setMenu(null); onSeCayo(p); }}
                className="boton min-h-[40px] w-full !justify-start !border-rojo-fuerte/50 px-2.5 text-[14px] font-semibold text-rojo-texto">
                ✕ Se cayó…
              </button>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <div data-tablero>
      {/* El computador: cinco columnas, cada una un lugar donde soltar. */}
      <div className="hidden gap-2 lg:grid lg:grid-cols-5" data-columnas-tablero>
        {por.map((c) => (
          <section key={c.clave} aria-label={`${c.titulo}: ${c.items.length}`}
            onDragOver={sobre(c.clave)} onDragLeave={() => setEncima((x) => (x === c.clave ? null : x))} onDrop={soltar(c.clave)}
            className={`${marcoGrupo(c.tono)} min-w-0 overflow-hidden transition ${encima === c.clave ? 'ring-4 ring-oro/50' : ''}
                        ${arrastrando && !sePuedeSoltar(c.clave) && columnaDe(arrastrando, ctx.hoy) !== c.clave ? 'opacity-60' : ''}`}>
            <BandaGrupo tono={c.tono} icono={c.icono} titulo={c.titulo} cuantos={c.items.length}
              className="whitespace-nowrap lg:px-2 lg:text-[14px] xl:px-3 xl:text-[16px]" />
            <p className="border-b border-hueso/15 px-3 py-1 text-[14px] font-semibold tabular-nums">
              {enPesos(c.suma)} <span className="font-normal text-hueso/65">con IVA</span>
            </p>
            <ul className="grid gap-2 p-2">
              {c.items.length ? c.items.map((p) => tarjeta(p, c.clave)) : (
                <li className="rounded-xl border-2 border-dashed border-hueso/30 p-3 text-center text-[13px] text-hueso/60">
                  {encima === c.clave ? 'Suéltala acá' : 'Nada acá'}
                </li>
              )}
            </ul>
          </section>
        ))}
      </div>

      {/* Más angosto: una sección por estado, sin las vacías. Se mueve con *Mover ▸*. */}
      <div className="grid gap-3 lg:hidden">
        {por.every((c) => !c.items.length) && (
          <p className="rounded border border-dashed border-hueso/30 p-5 text-[15px] text-hueso/65">Ninguna calza.</p>
        )}
        {por.filter((c) => c.items.length).map((c) => (
          <section key={c.clave} className={`${marcoGrupo(c.tono)} overflow-hidden`}>
            <BandaGrupo tono={c.tono} icono={c.icono} titulo={`${c.titulo} · ${enPesos(c.suma)}`} cuantos={c.items.length} />
            <ul className="grid gap-2 p-2 sm:grid-cols-2">{c.items.map((p) => tarjeta(p, c.clave))}</ul>
          </section>
        ))}
      </div>

      {aviso && (
        <div role="status" data-deshacer
          className={`fixed bottom-4 left-1/2 z-40 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-xl border-2
                      bg-panel px-3 py-2 text-[15px] shadow-lg ${aviso.error ? 'border-rojo-fuerte text-rojo-texto' : 'border-verde-fuerte'}`}>
          <span>{aviso.texto}</span>
          {aviso.deshacer && (
            <button type="button" onClick={() => void deshacer()} className="boton min-h-[40px] shrink-0 px-3 font-semibold">↺ Deshacer</button>
          )}
        </div>
      )}
    </div>
  );
}
