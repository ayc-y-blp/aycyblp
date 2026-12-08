import type React from 'react';
import type { ReactNode } from 'react';
/**
 * **La tarjeta de una lista que se abre**: el marco, el signo + / − y el pie
 * para cerrarla (2026-11-21, lo pidió el cliente: *"aplica los bordes más
 * marcados en todos lados… se debería sentir en cada pestaña de forma
 * similar si mostramos información similar"*).
 *
 * Nació en el informe y es **la misma pieza** en cada lista de fichas que se
 * abren —Informe, Equipo, Extras, Vendedores, Clientes, Productos y la
 * Recepción—, por la regla de coherencia: lo que en una pantalla es una
 * tarjeta con borde marcado no es una línea fina en otra.
 *
 * - **Cerrada**: borde de 3px y oscuro, más grueso que cualquier línea de
 *   adentro (que van de 1 a 2px y claras), con sombra. Así se ve dónde
 *   empieza y dónde termina cada una.
 * - **Abierta**: borde dorado entero con un anillo ancho.
 * - **Tonos**: verde (pagada, o llegó), rojo (no vino), y **apagada** para lo
 *   desactivado, con el borde cortado: se distingue por forma, no solo por
 *   color.
 *
 * Sin estado ni efectos: son clases y dos piezas chicas.
 */
export type TonoTarjeta = 'normal' | 'verde' | 'rojo' | 'apagada';

/**
 * Las clases del `<li>` de cada tarjeta. Con `tenida`, el verde y el rojo
 * tiñen también el fondo (la Recepción: llegó o no vino, de lejos).
 *
 * Con `dentro`, la tarjeta **vive adentro de otra** —una persona dentro de
 * su puesto, en la ventana del equipo del día— y su borde baja a 2px y se
 * aclara: el marco que manda es el del grupo (`marcoGrupo`). Ver ahí.
 */
export function marcoTarjeta(abierta: boolean, tono: TonoTarjeta = 'normal', tenida = false, dentro = false): string {
  // `se-abre` / `se-abrio`: lo que lee `Movimientos` para traer a la vista una
  // tarjeta que se acaba de abrir (2026-12-08). No pintan nada.
  const base = `se-abre ${abierta ? 'se-abrio ' : ''}rounded-2xl ${dentro ? 'border-2' : 'border-[3px]'}`;
  if (abierta) return `${base} border-oro bg-panel shadow-lg ${dentro ? 'ring-2' : 'ring-4'} ring-oro/25`;
  const sombra = dentro ? 'shadow-sm' : 'shadow-md';
  switch (tono) {
    case 'verde': return `${base} border-verde-fuerte/80 ${sombra} ${tenida ? 'bg-verde/[0.06]' : 'bg-panel'}`;
    case 'rojo': return `${base} border-rojo-fuerte/70 ${sombra} ${tenida ? 'bg-rojo/[0.05]' : 'bg-panel'}`;
    case 'apagada': return `${base} border-dashed border-hueso/40 bg-transparent`;
    // En el celular, el marco más presente (2026-12-03, lo pidió el cliente).
    default: return `${base} ${dentro ? 'border-hueso/35 max-lg:border-hueso/55' : 'border-hueso/55 max-lg:border-hueso/80'} bg-panel ${sombra}`;
  }
}

/**
 * **El marco de un grupo de tarjetas**: un puesto en la ventana del equipo del
 * día (2026-11-21, lo pidió el cliente: *"los bordes de las tarjetas de los
 * distintos puestos… también pueden ayudar a ordenar la vista"*). Con `falta`,
 * en ámbar: el puesto que no alcanza se ve desde lejos.
 *
 * **El marco del grupo es el más marcado de todo lo que tiene adentro**
 * (2026-11-21, lo pidió el cliente con una foto: *"debería ser más grueso el
 * marco de la tarjeta que los marcos de los botones e informaciones dentro de
 * la tarjeta… para identificar bien a buena vista, aquí estoy dentro de una
 * tarjeta. Entonces el marco principal y luego adentro los marcos son
 * menos"*). Nació con los 3px de siempre pero **más claro** que las tarjetas
 * de adentro, y se leía al revés: la persona parecía la tarjeta y el puesto
 * una línea fina. Ahora son tres escalones, de afuera hacia adentro:
 *
 * | Qué | Borde |
 * |---|---|
 * | El grupo (el puesto) | 3px, oscuro (`hueso/60`) |
 * | La tarjeta de adentro (`marcoTarjeta(…, dentro)`) | 2px, medio (`hueso/35`) |
 * | Botones y campos | 2px o menos, claros (`hueso/20`) |
 *
 * El título del grupo va con `TITULO_GRUPO`, en negrita: es el nombre de la
 * tarjeta.
 *
 * **Con su color** (2026-11-22, lo pidió el cliente mirando la ventana de
 * cotizar: *"no estamos cumpliendo aún con todas las reglas… cómo ponemos los
 * marcos, tarjeta principal, las informaciones adentro tienen otro marco"*).
 * Las secciones de la cotización tienen un color que dice de qué se trata
 * —verde la plata, cielo el contrato, rosado lo que está por confirmarse— y
 * ahora son el mismo marco de grupo, en su color: 3px, el tono fuerte y el
 * fondo apenas teñido. `true` sigue siendo el ámbar de *falta gente*.
 */
export type TonoGrupo = 'neutro' | 'verde' | 'cielo' | 'rosa' | 'ambar' | 'morado' | 'oro' | 'anil' | 'cafe';
const COLOR_GRUPO: Record<TonoGrupo, string> = {
  neutro: 'border-hueso/60 bg-hueso/[0.03] max-lg:border-hueso/80 max-lg:bg-hueso/[0.06]',
  verde: 'border-verde-fuerte/80 bg-verde/[0.06] max-lg:border-verde-fuerte max-lg:bg-verde/[0.13]',
  cielo: 'border-cielo-fuerte/80 bg-cielo/[0.06] max-lg:border-cielo-fuerte max-lg:bg-cielo/[0.13]',
  rosa: 'border-rosa-fuerte/80 bg-rosa/[0.06] max-lg:border-rosa-fuerte max-lg:bg-rosa/[0.12]',
  ambar: 'border-ambar-fuerte bg-ambar/5 max-lg:bg-ambar/[0.13]',
  morado: 'border-morado-fuerte/80 bg-morado/[0.08] max-lg:border-morado-fuerte max-lg:bg-morado/[0.15]',
  oro: 'border-oro/80 bg-oro/[0.05] max-lg:border-oro max-lg:bg-oro/[0.12]',
  anil: 'border-anil-fuerte/80 bg-anil/[0.07] max-lg:border-anil-fuerte max-lg:bg-anil/[0.14]',
  cafe: 'border-cafe-fuerte/80 bg-cafe/[0.08] max-lg:border-cafe-fuerte max-lg:bg-cafe/[0.15]'
};
export function marcoGrupo(tono: boolean | TonoGrupo = false): string {
  const t: TonoGrupo = tono === true ? 'ambar' : tono === false ? 'neutro' : tono;
  return `rounded-2xl border-[3px] shadow-md ${COLOR_GRUPO[t]}`;
}

/**
 * **La banda de color de una sección** (2026-12-02, regla del cliente: *"distinga
 * las distintas secciones más por colores y contrastes… se tiene que ver como
 * un videojuego"*). Va arriba de un grupo con `marcoGrupo(tono)` y
 * `overflow-hidden`: una franja rellena del color de la sección, con su ícono,
 * su título y cuántos trae en una ficha. Cada sección de una pantalla lleva
 * **su propio color**, así se sabe dónde se está sin leer. La letra va en
 * `tinta`, que contrasta con el relleno en el tema claro y en el oscuro.
 */
export const COLOR_BANDA: Record<TonoGrupo, string> = {
  neutro: 'bg-hueso/75', verde: 'bg-verde', cielo: 'bg-cielo', rosa: 'bg-rosa', ambar: 'bg-ambar',
  morado: 'bg-morado', oro: 'bg-oro', anil: 'bg-anil', cafe: 'bg-cafe'
};
export function BandaGrupo({ tono, icono, titulo, cuantos, como: Como = 'h2', lado = false, className = '', children }: {
  tono: TonoGrupo; icono: string; titulo: string; cuantos?: number; como?: 'h2' | 'div';
  /** Algo más al final de la banda: el `?` de la sección. */
  children?: React.ReactNode;
  /** **Al costado en el computador**: para un bloque de una o dos filas, la banda va de pestaña a la izquierda y no suma alto. El grupo lleva `lg:flex`. */
  lado?: boolean; className?: string;
}) {
  return (
    <Como data-banda-grupo={tono}
      className={`flex min-h-[40px] items-center gap-2 px-3 py-1.5 text-[16px] font-extrabold uppercase leading-tight tracking-wide text-tinta ${COLOR_BANDA[tono]} ${lado ? 'lg:w-[10.5rem] lg:shrink-0 lg:items-start lg:py-2.5 lg:text-[15px]' : ''} ${className}`}>
      <span aria-hidden className="text-[18px]">{icono}</span>
      <span className="min-w-0 flex-1">{titulo}</span>
      {cuantos !== undefined && (
        <span className="rounded-full bg-tinta px-2.5 text-[15px] tabular-nums text-hueso">{cuantos}</span>
      )}
      {children}
    </Como>
  );
}

/**
 * **El título de una sección, en una ficha rellena** (2026-12-02): para donde
 * una banda entera sumaría alto —una ventana que tiene que caber en la
 * pantalla, una sección que se pliega—. El mismo relleno de `BandaGrupo`,
 * del ancho del texto. Se pone con `data-banda-grupo={tono}`.
 */
export const fichaTitulo = (tono: TonoGrupo) =>
  `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-[15px] font-extrabold uppercase leading-snug tracking-wide text-tinta ${COLOR_BANDA[tono]}`;

/**
 * **La ficha del título en una ventana chica** (2026-12-02): en un renglón,
 * nunca doblada. Dos secciones hermanas le suman el mismo ancho fijo
 * (`w-[…]`), el de la más larga. Sin aire vertical: así la ficha mide lo
 * que medía el título en negrita y la ventana no crece, tampoco en el celular.
 */
export const FICHA_VENTANA = 'shrink-0 whitespace-nowrap !py-0 !leading-tight';

/**
 * **El marco de una sección dentro de otro marco** (2026-12-02): el color de su
 * tono, con 2px —menos que el marco de afuera, que manda—. Las secciones del
 * cotizador de una promoción.
 */
export function marcoDentro(tono: TonoGrupo): string {
  return `rounded-xl border-2 ${COLOR_GRUPO[tono]}`;
}

/**
 * **El título de una sección de una ficha, en su ficha rellena** (2026-12-02,
 * las fichas de las listas): letra de 13px y sin aire vertical, así mide lo
 * que medía el rótulo de antes. `ancho` es el mismo para las secciones
 * hermanas (regla *los títulos de secciones hermanas pesan lo mismo*).
 */
export function FichaTitulo({ tono, icono, ancho = '', children }: {
  tono: TonoGrupo; icono?: string; ancho?: string; children: ReactNode;
}) {
  return (
    <span data-banda-grupo={tono}
      className={`${fichaTitulo(tono)} ${FICHA_VENTANA} !text-[13px] !tracking-normal ${ancho}`}>
      {icono && <span aria-hidden>{icono}</span>}{children}
    </span>
  );
}

/** El título de un grupo: el nombre del puesto, en negrita y un punto más grande. */
export const TITULO_GRUPO = 'text-[16px] font-bold leading-tight';

/** El espacio entre una tarjeta y la siguiente: 12px, y 8px en el computador. */
export const LISTA_TARJETAS = 'space-y-3 lg:space-y-2';

/** La línea que separa la cabecera de lo de adentro, en una tarjeta abierta. */
export const CUERPO_ABIERTO = 'border-t-2 border-oro/30';

/**
 * **El signo de abrir**: un círculo con + cerrada, y relleno en dorado con −
 * abierta. El tamaño lo puede cambiar quien lo usa (`tamano`).
 */
export function SignoAbrir({ abierta, tamano = 'h-7 w-7 text-[15px]' }: { abierta: boolean; tamano?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full border-2 font-bold ${tamano} ${
      abierta ? 'border-oro bg-oro text-tinta' : 'border-hueso/30 text-hueso/70'}`}>
      {abierta ? '−' : '+'}
    </span>
  );
}

/** **El pie de una tarjeta abierta**: dice dónde termina y la cierra sin subir. */
export function PieCerrar({ nombre, onCerrar, className = '' }: { nombre: string; onCerrar: () => void; className?: string }) {
  return (
    <button type="button" onClick={onCerrar}
      className={`flex min-h-[40px] w-full items-center justify-center gap-2 rounded-b-xl border-t-2
                  border-oro/30 text-[14px] font-semibold text-oro lg:min-h-[36px] ${className}`}>
      ▴ Cerrar{nombre ? ` · ${nombre}` : ''}
    </button>
  );
}
