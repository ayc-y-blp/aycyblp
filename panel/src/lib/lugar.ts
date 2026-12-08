/**
 * **Volver al lugar, y abrir centrado** (2026-12-08, lo pidió el cliente con
 * dos fotos del calendario de Reservas: *"cuando entro a una reserva de esta
 * vista, hago mis modificaciones y luego aprieto el botón calendario. Debería
 * volver a exactamente la posición de la semana en que trabajé… y eso debería
 * revisarse en todo el sitio, que acomodamos estos movimientos al usuario"*, y
 * *"cuando uno abre la ficha de un trabajador… muchas veces la ficha se abre
 * hacia arriba de la pantalla y uno ve el final de la ficha, donde debería
 * quedar completamente lo más centrado en la pantalla posible"*). Eligió, con
 * alternativas, **las dos cosas en todo el panel**.
 *
 * Esto es la cuenta, pura y con pruebas; lo que mira la pantalla y mueve el
 * scroll está en `components/Movimientos.tsx`.
 */

/** De qué página se llegó a cada una: `de[ruta]` es la anterior. */
export interface Paso { de: string; cuando: number }
export type Cadena = Record<string, Paso>;

/** Cuánto vale lo anotado: pasada una hora, volver ya no es *volver*. */
export const VIGENCIA = 60 * 60 * 1000;
/** Cuántas páginas hacia atrás se mira (de un día a otro, de ahí a Turnos…). */
const SALTOS = 6;
/** Cuántas rutas se recuerdan: las más nuevas. */
const RECUERDA = 40;

/**
 * **¿Ir de `desde` a `hacia` es volver?** Sí, si `hacia` es una de las páginas
 * por las que se llegó a `desde` —la de antes, o la de antes de esa—, anotadas
 * hace menos de una hora. Así *← Calendario* desde un día al que se llegó del
 * calendario es volver, y también desde otro día al que se pasó después; entrar
 * a Reservas por el menú una mañana, sin venir de ahí, no lo es.
 */
export function esVuelta(desde: string, hacia: string, de: Cadena, ahora: number): boolean {
  if (!desde || !hacia || desde === hacia) return false;
  let c = desde;
  for (let i = 0; i < SALTOS; i++) {
    const p = de[c];
    if (!p || ahora - p.cuando > VIGENCIA) return false;
    if (p.de === hacia) return true;
    c = p.de;
  }
  return false;
}

/** La fecha de la página de un día (`/dia/2026-12-18` → `2026-12-18`). */
export function fechaDeRuta(ruta: string): string | null {
  const m = /^\/dia\/(\d{4}-\d{2}-\d{2})\/?$/.exec(ruta);
  return m ? m[1] : null;
}

/**
 * **El día que se estaba mirando**: el primero de la cadena, desde la página
 * que se deja hasta la que se vuelve. Volviendo de un día al calendario, es ese
 * día; si se pasó de un día a otro, el último. Sin días en el camino, ninguno.
 */
export function fechaDeLaCadena(desde: string, hacia: string, de: Cadena): string | null {
  let c = desde;
  for (let i = 0; i <= SALTOS && c && c !== hacia; i++) {
    const f = fechaDeRuta(c);
    if (f) return f;
    c = de[c]?.de ?? '';
  }
  return null;
}

/** Anota que a `ruta` se llegó desde `anterior`, y olvida lo más viejo. */
export function anotarPaso(de: Cadena, ruta: string, anterior: string, ahora: number): Cadena {
  if (!anterior || anterior === ruta) return de;
  const todo: Cadena = { ...de, [ruta]: { de: anterior, cuando: ahora } };
  const claves = Object.keys(todo).sort((a, b) => todo[b].cuando - todo[a].cuando);
  return Object.fromEntries(claves.slice(0, RECUERDA).map((k) => [k, todo[k]]));
}

/** Lo que se ve de una caja: de dónde a dónde, en el alto de la pantalla. */
export interface Tramo { arriba: number; abajo: number }

/**
 * **Cuánto mover el scroll para que algo que se abrió quede a la vista**
 * (positivo, hacia abajo). `null` si ya se ve entero: lo que está a la vista
 * no se mueve, así nada salta sin razón.
 *
 * - **Si cabe, queda al medio** del espacio visible.
 * - **Si no cabe, su borde de arriba** queda a `margen` del borde de arriba:
 *   se empieza a leer por el principio, nunca por el final.
 */
export function cuantoMover(caja: Tramo, visible: Tramo, margen = 12): number | null {
  const alto = caja.abajo - caja.arriba;
  const hay = visible.abajo - visible.arriba;
  if (caja.arriba >= visible.arriba + 4 && caja.abajo <= visible.abajo - 4) return null;
  const destino = alto <= hay - 2 * margen
    ? visible.arriba + (hay - alto) / 2
    : visible.arriba + margen;
  return Math.round(caja.arriba - destino);
}

/**
 * **Lo mismo al volver a una página**: el lugar queda al medio aunque ya se
 * vea, salvo que esté cerca del medio (a menos de un cuarto de pantalla).
 */
export function cuantoMoverAlVolver(caja: Tramo, visible: Tramo, margen = 12): number | null {
  const alto = caja.abajo - caja.arriba;
  const hay = visible.abajo - visible.arriba;
  const destino = alto <= hay - 2 * margen
    ? visible.arriba + (hay - alto) / 2
    : visible.arriba + margen;
  const d = Math.round(caja.arriba - destino);
  return Math.abs(d) < hay / 4 && caja.arriba >= visible.arriba && caja.abajo <= visible.abajo ? null : d;
}

/**
 * **Dónde queda una ventana al abrirse** (`Dialogo`): al medio si cabe, y si
 * no, arriba como siempre. Devuelve el margen de arriba, o `null` para dejar
 * el de siempre (`base`).
 */
export function margenDeVentana(alto: number, pantalla: number, relleno: number, base: number): number | null {
  const medio = Math.floor((pantalla - alto) / 2) - relleno;
  return medio > base ? medio : null;
}

/**
 * **Y cuando la ventana crece**: baja el margen lo justo para que siga
 * entrando, nunca lo sube (lo de adentro no salta al cambiar de paso). `null`,
 * de vuelta al de siempre.
 */
export function margenAlCrecer(margen: number, alto: number, pantalla: number, relleno: number, base: number): number | null {
  const cabe = pantalla - alto - 2 * relleno;
  if (margen <= cabe) return margen;
  return cabe > base ? cabe : null;
}
