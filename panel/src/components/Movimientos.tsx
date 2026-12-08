'use client';

/**
 * **Volver al lugar, y abrir centrado** (2026-12-08; la cuenta y el porqué,
 * en `lib/lugar.ts`). Una pieza para todo el panel, montada una vez en el
 * layout, que no dibuja nada:
 *
 * 1. **Al volver a una página** —*← Calendario*, *← Turnos*, *← Mi panel*, o
 *    el botón Atrás del navegador— la deja donde se estaba: el día que se
 *    miraba (`data-lugar` con su fecha) al medio de la pantalla y marcado un
 *    momento; si no, lo que se apretó para salir; si no, la misma altura.
 *    Avisa el día a quien tenga que abrir algo para mostrarlo (la semana
 *    achicada del calendario, el día plegado del celular): `alVolverA()`.
 * 2. **Al abrir una tarjeta, un bloque o un día**, si no se ve entero lo trae:
 *    al medio si cabe, y si no, con su comienzo arriba. Lo que se reconoce:
 *    las tarjetas de una lista (`marcoTarjeta`: `se-abre` / `se-abrio`), los
 *    bloques que se pliegan (`data-plegable`) y lo que lleva `data-se-abre`
 *    (`abierto` / `plegado`). Al plegar uno cuyo comienzo quedó arriba, fuera
 *    de la pantalla, lo trae de vuelta.
 *
 * **Nunca pelea con la persona**: si mueve la rueda, toca o escribe mientras
 * la página carga, deja de buscar.
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  anotarPaso, cuantoMover, cuantoMoverAlVolver, esVuelta, fechaDeLaCadena,
  type Cadena, type Tramo, VIGENCIA
} from '@/lib/lugar';

const RUTA = 'blp-mov-ruta';
const CADENA = 'blp-mov-de';
const LUGARES = 'blp-mov-lugar';
const VUELTA = 'blp-mov-vuelta';
const IDA = 'blp-mov-ida';

/** Lo que se anotó al salir de una página. */
interface Lugar { lugar?: string; href?: string; y: number; cuando: number }
/** Una vuelta que se decidió al salir (el clic) y se cumple al llegar. */
interface Vuelta { hacia: string; fecha: string | null; cuando: number }
/** A dónde llevó el último clic: lo que no llegó por un clic llegó con Atrás o Adelante. */
interface Ida { hacia: string; cuando: number }

function leer<T>(clave: string, siNo: T): T {
  try { return (JSON.parse(sessionStorage.getItem(clave) ?? 'null') as T) ?? siNo; } catch { return siNo; }
}
function guardar(clave: string, valor: unknown) {
  try { sessionStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin sessionStorage, no recuerda */ }
}

/* ── El día al que se vuelve, para quien tenga que abrir algo ─────────── */

let volviendoA: { ruta: string; fecha: string } | null = null;
const EVENTO = 'blp-volver-a';

/**
 * **Para una pantalla que esconde días** (una semana achicada, un día plegado
 * en el celular): llama a `abrir(fecha)` si se está volviendo a ella con ese
 * día, ahora o cuando se sepa. Devuelve la función para dejar de escuchar.
 */
export function alVolverA(ruta: string, abrir: (fecha: string) => void): () => void {
  if (volviendoA?.ruta === ruta) abrir(volviendoA.fecha);
  const oir = (e: Event) => {
    const d = (e as CustomEvent<{ ruta: string; fecha: string }>).detail;
    if (d?.ruta === ruta) abrir(d.fecha);
  };
  window.addEventListener(EVENTO, oir);
  return () => window.removeEventListener(EVENTO, oir);
}

/* ── Medir y mover ────────────────────────────────────────────────────── */

const SELECTOR_ABRE = '.se-abre, [data-plegable], [data-se-abre]';

function abierto(el: Element): boolean {
  if (el.matches('[data-plegable]')) return el.getAttribute('data-plegable') === 'abierto';
  if (el.matches('[data-se-abre]')) return el.getAttribute('data-se-abre') === 'abierto';
  return el.classList.contains('se-abrio');
}

function seVe(el: Element): boolean {
  return el.getClientRects().length > 0;
}

function primeroVisible(selector: string): HTMLElement | null {
  try {
    return ([...document.querySelectorAll(selector)] as HTMLElement[]).find(seVe) ?? null;
  } catch { return null; }
}

/** La caja que se desliza con `el` adentro: una ventana, o la página. */
function deslizable(el: Element): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p;
  }
  return null;
}

/** Lo que tapa arriba al deslizar la página (la búsqueda fija de la Recepción). */
function tapaArriba(): number {
  let tapa = 0;
  for (const el of document.querySelectorAll('.sticky')) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.top <= 2 && r.bottom > 0 && getComputedStyle(el).position === 'sticky') tapa = Math.max(tapa, r.bottom);
  }
  return tapa;
}

function sinMovimiento(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Mueve la caja que corresponde; `suave` si el sistema no pide menos movimiento. */
function mover(el: Element, cuanto: (caja: Tramo, visible: Tramo) => number | null, suave: boolean): boolean {
  const caja = deslizable(el);
  const r = el.getBoundingClientRect();
  const visible: Tramo = caja
    ? (() => { const c = caja.getBoundingClientRect(); return { arriba: Math.max(c.top, 0), abajo: Math.min(c.bottom, window.innerHeight) }; })()
    : { arriba: tapaArriba(), abajo: window.innerHeight };
  const d = cuanto({ arriba: r.top, abajo: r.bottom }, visible);
  if (d === null || Math.abs(d) < 2) return false;
  const behavior: ScrollBehavior = suave && !sinMovimiento() ? 'smooth' : 'auto';
  if (caja) caja.scrollBy({ top: d, behavior });
  else window.scrollBy({ top: d, behavior });
  return true;
}

function destellar(el: HTMLElement) {
  el.classList.remove('lugar-destello');
  void el.offsetWidth; // vuelve a partir la animación si ya estaba
  el.classList.add('lugar-destello');
  window.setTimeout(() => el.classList.remove('lugar-destello'), 1800);
}

/* ── Salir de una página ──────────────────────────────────────────────── */

function alSalir(e: MouseEvent, rutaActual: string) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const t = e.target as Element | null;
  const a = t?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
  let destino: URL;
  try { destino = new URL(a.href, window.location.href); } catch { return; }
  if (destino.origin !== window.location.origin || destino.pathname === rutaActual) return;
  const ahora = Date.now();
  // Dónde se estaba: el día o el lugar que se apretó, y la altura. Lo que se
  // apretó dentro de una ventana no es un lugar de la página: va la altura.
  // El menú de arriba tampoco: volver ahí sería subir la página entera.
  const suelto = !!a.closest('[role=dialog], header, nav');
  const conLugar = suelto ? null : a.closest('[data-lugar]');
  const lugares = leer<Record<string, Lugar>>(LUGARES, {});
  lugares[rutaActual] = {
    lugar: conLugar?.getAttribute('data-lugar') ?? undefined,
    href: suelto ? undefined : a.getAttribute('href') ?? undefined,
    y: Math.round(window.scrollY), cuando: ahora
  };
  guardar(LUGARES, lugares);
  guardar(IDA, { hacia: destino.pathname, cuando: ahora } satisfies Ida);
  // **Volver es apretar un botón de volver** (*← Calendario*, *← Turnos*…, que
  // llevan `data-volver` o parten con ←). Entrar por el menú a una página por
  // la que se pasó parte arriba, como siempre.
  const esVolver = a.hasAttribute('data-volver') || (a.textContent ?? '').trim().startsWith('←');
  const de = leer<Cadena>(CADENA, {});
  if (esVolver && esVuelta(rutaActual, destino.pathname, de, ahora)) {
    guardar(VUELTA, { hacia: destino.pathname, fecha: fechaDeLaCadena(rutaActual, destino.pathname, de), cuando: ahora } satisfies Vuelta);
  }
}

/* ── Llegar a una página ─────────────────────────────────────────────── */

function llegar(ruta: string) {
  const ahora = Date.now();
  const anterior = leer<string | null>(RUTA, null);
  const de = leer<Cadena>(CADENA, {});
  let vuelta = leer<Vuelta | null>(VUELTA, null);
  const ida = leer<Ida | null>(IDA, null);
  try { sessionStorage.removeItem(VUELTA); sessionStorage.removeItem(IDA); } catch { /* da igual */ }
  let volviendo = !!vuelta && vuelta.hacia === ruta && ahora - vuelta.cuando < 30_000;
  // **El botón Atrás (o Adelante) del navegador** no pasa por un clic: se
  // reconoce porque ningún clic llevó a esta página. Si se pasó por ella para
  // llegar a la anterior, es volver.
  // (Un clic que pasó por una redirección —el logo va a `/` y de ahí a Mi
  // panel— llega a otra dirección: cuenta igual como clic.)
  const porClic = !!ida && ahora - ida.cuando < 30_000;
  if (!volviendo && !porClic && anterior && esVuelta(anterior, ruta, de, ahora)) {
    volviendo = true;
    vuelta = { hacia: ruta, fecha: fechaDeLaCadena(anterior, ruta, de), cuando: ahora };
  }
  if (!volviendo && anterior && anterior !== ruta) guardar(CADENA, anotarPaso(de, ruta, anterior, ahora));
  guardar(RUTA, ruta);
  if (volviendo && vuelta) restaurar(ruta, vuelta.fecha);
}

function restaurar(ruta: string, fecha: string | null) {
  const ahora = Date.now();
  const l = leer<Record<string, Lugar>>(LUGARES, {})[ruta];
  const vigente = l && ahora - l.cuando < VIGENCIA ? l : null;
  const buscar: string[] = [];
  if (fecha) buscar.push(`[data-lugar="${fecha}"]`);
  if (vigente?.lugar) buscar.push(`[data-lugar="${CSS.escape(vigente.lugar)}"]`);
  if (vigente?.href) buscar.push(`a[href="${CSS.escape(vigente.href)}"]`);
  if (fecha) {
    volviendoA = { ruta, fecha };
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: volviendoA }));
    window.setTimeout(() => { if (volviendoA?.fecha === fecha) volviendoA = null; }, 10_000);
  }
  if (!buscar.length && !vigente) return;
  let parar = false;
  const alTocar = () => { parar = true; };
  const tocar = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
  tocar.forEach((t) => window.addEventListener(t, alTocar, { passive: true, once: true }));
  const fin = () => tocar.forEach((t) => window.removeEventListener(t, alTocar));
  const inicio = Date.now();
  /** Lo que se busca; de un link, su tarjeta o su fila. */
  const hallar = (s: string): HTMLElement | null => {
    const h = primeroVisible(s);
    if (!h) return null;
    return (h.matches('a') ? h.closest('[data-lugar], .se-abre, [data-plegable], li') as HTMLElement | null : null) ?? h;
  };
  const paso = () => {
    if (parar) return fin();
    for (const s of buscar) {
      const el = hallar(s);
      if (!el) continue;
      mover(el, cuantoMoverAlVolver, false);
      destellar(el);
      // Lo que carga después arriba (un aviso, la bandeja) o la semana que se
      // abre lo corre: se vuelve a buscar dos veces, sin animación, mientras
      // nadie toque.
      for (const ms of [450, 1100]) {
        window.setTimeout(() => {
          const x = parar ? null : hallar(s);
          if (!x) return;
          mover(x, cuantoMoverAlVolver, false);
          if (x !== el) destellar(x);
        }, ms);
      }
      window.setTimeout(fin, 1200);
      return;
    }
    const tarde = Date.now() - inicio > 8000;
    if (vigente && (!buscar.length || tarde)) {
      // Sin un lugar que encontrar: la misma altura, cuando la página ya da.
      if (document.documentElement.scrollHeight >= vigente.y + window.innerHeight / 2 || tarde) {
        window.scrollTo({ top: vigente.y });
        return fin();
      }
    }
    if (tarde) return fin();
    window.setTimeout(paso, 120);
  };
  // Un momento antes de buscar: la pantalla abre lo que escondía el día.
  window.setTimeout(paso, 60);
}

/* ── Abrir y plegar ───────────────────────────────────────────────────── */

function alAbrir(e: MouseEvent) {
  const t = e.target as Element | null;
  const cont = t?.closest?.(SELECTOR_ABRE);
  if (!cont) return;
  const estaba = abierto(cont);
  const lugar = cont.getAttribute('data-lugar');
  const otraVez = (): Element | null => cont.isConnected ? cont : (lugar ? primeroVisible(`[data-lugar="${CSS.escape(lugar)}"]`) : null);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = otraVez();
    if (!el) return;
    const ahora = abierto(el);
    if (!estaba && ahora) {
      mover(el, cuantoMover, true);
      // Lo de adentro que llega después (una lista que se pide al abrir) la
      // agranda: se vuelve a mirar una vez.
      window.setTimeout(() => { const x = otraVez(); if (x && abierto(x)) mover(x, cuantoMover, true); }, 500);
    } else if (estaba && !ahora) {
      // Plegada desde abajo: si su comienzo quedó arriba, fuera de la vista, se trae.
      if (el.getBoundingClientRect().top < tapaArriba()) mover(el, cuantoMover, true);
    }
  }));
}

/* ── La pieza ─────────────────────────────────────────────────────────── */

export default function Movimientos() {
  const ruta = usePathname();
  useEffect(() => {
    const alClic = (e: MouseEvent) => {
      try { alSalir(e, window.location.pathname); } catch { /* nunca frena un clic */ }
      try { alAbrir(e); } catch { /* ídem */ }
    };
    window.addEventListener('click', alClic, true);
    return () => window.removeEventListener('click', alClic, true);
  }, []);
  useEffect(() => {
    if (ruta) llegar(ruta);
  }, [ruta]);
  return null;
}
