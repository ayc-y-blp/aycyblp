'use client';

/**
 * **Un bloque que se pliega: la fila del título abre y pliega** (2026-12-06).
 *
 * Lo pidió el cliente con una foto de la página del día: *"haz todo
 * colapsable"*. Eligió que **todo parta plegado**, *"pero que se note
 * intuitivamente que se puede desplegar… que el usuario esté guiado a apretar
 * este campo/caja como sea y se despliegue"*, y *"un toque a la fila título, lo
 * pliega"*. Y la vara: *"se tiene que sentir todo como un videojuego de la
 * última generación en términos de UI, flujos, qué tan cómodo e intuitivo es
 * todo el uso y captación de información"*.
 *
 * - **La fila del título es un solo botón y no se mueve**: arriba, igual
 *   plegado y abierto. La banda con su color, su ícono y cuántos trae; al
 *   lado, **lo importante en una línea** (`resumen`), y a la derecha una tecla
 *   que dice lo que va a pasar: ***Abrir ▾*** / ***Plegar ▴***. Plegado, el
 *   bloque entero es esa fila: un toque en cualquier parte lo abre; abierto,
 *   un toque en la misma fila lo pliega (*kick in, kick out*).
 * - **Responde como un menú de juego**: al pasar el mouse la fila se ilumina y
 *   la tecla se rellena; al apretar se hunde un poco; lo de adentro aparece
 *   bajando (`abrir-bloque`), sin animación si el sistema pide menos movimiento.
 * - **El rol que puede cambiar lo que muestra el bloque ve *✎ Editar*** en la
 *   misma fila (2026-12-06, lo pidió el cliente: *"donde desplegamos
 *   información, el rol correspondiente de editar info en este cuadro debe
 *   ver un botón editar"*): `editar`, fuera del botón que pliega. En el
 *   computador se ve también plegado; en el celular, al abrir el bloque, al
 *   pie de su fila y a todo el ancho (plegado, la fila queda en dos renglones).
 * - **La acción principal no pliega** (`accion`): *Agregar reserva* se aprieta
 *   también con el bloque plegado, en el celular a todo el ancho.
 * - **Un bloque largo lleva además *▴ Plegar* al pie** (`pie`), para no tener
 *   que subir.
 * - La banda va con `data-banda-grupo` y el marco con `marcoGrupo(tono)`: lo
 *   mide `revisarColores()` como cualquier sección. La tecla lleva
 *   `data-plegar`, que las pruebas usan para abrir los bloques.
 */
import { useId } from 'react';
import { COLOR_BANDA, marcoGrupo, type TonoGrupo } from './TarjetaLista';

/**
 * El brillo de la fila al pasar el mouse, en el color de la sección. Solo con
 * mouse (`hover:hover`): en el celular, después de tocar, se quedaba pegado.
 */
const ILUMINA: Record<TonoGrupo, string> = {
  neutro: '[@media(hover:hover)]:hover:bg-hueso/[0.08]', verde: '[@media(hover:hover)]:hover:bg-verde/[0.12]', cielo: '[@media(hover:hover)]:hover:bg-cielo/[0.12]',
  rosa: '[@media(hover:hover)]:hover:bg-rosa/[0.12]', ambar: '[@media(hover:hover)]:hover:bg-ambar/[0.12]', morado: '[@media(hover:hover)]:hover:bg-morado/[0.12]',
  oro: '[@media(hover:hover)]:hover:bg-oro/[0.12]', anil: '[@media(hover:hover)]:hover:bg-anil/[0.12]', cafe: '[@media(hover:hover)]:hover:bg-cafe/[0.12]'
};
/** La línea que separa la fila del título de lo de adentro. */
const LINEA: Record<TonoGrupo, string> = {
  neutro: 'border-hueso/30', verde: 'border-verde-fuerte/40', cielo: 'border-cielo-fuerte/40',
  rosa: 'border-rosa-fuerte/40', ambar: 'border-ambar-fuerte/40', morado: 'border-morado-fuerte/40',
  oro: 'border-oro/40', anil: 'border-anil-fuerte/40', cafe: 'border-cafe-fuerte/40'
};

/**
 * **La tecla que dice qué pasa al apretar**: *Abrir ▾* o *Plegar ▴*. Tiene
 * forma de botón —borde de 2px dorado, como los botones del panel— y se
 * rellena al pasar por la fila (`group-hover`). Es un dibujo: el botón es la
 * fila entera.
 */
export function TeclaPlegar({ abierto, className = '' }: { abierto: boolean; className?: string }) {
  return (
    <span aria-hidden data-plegar-tecla
      className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-3
                  text-[14px] font-bold normal-case tracking-normal transition-colors duration-150 max-lg:text-[15px] ${abierto
        ? 'border-oro bg-oro text-tinta'
        : 'border-oro bg-panel text-oro [@media(hover:hover)]:group-hover:bg-oro [@media(hover:hover)]:group-hover:text-tinta'} ${className}`}>
      {abierto ? 'Plegar' : 'Abrir'}
      <span className={`inline-block text-[13px] transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`}>▼</span>
    </span>
  );
}

export default function BloquePlegable({
  tono, icono, titulo, cuantos, resumen, abierto, onCambio, editar, accion, pie = false, lugarAccion = true, className = '', children
}: {
  tono: TonoGrupo; icono: string; titulo: string;
  /** El número en la ficha de la banda (cuántas reservas, cuántas cotizaciones). */
  cuantos?: number;
  /** Lo importante en una línea: se ve plegado y abierto. */
  resumen?: React.ReactNode;
  abierto: boolean;
  onCambio: (abierto: boolean) => void;
  /** *✎ Editar*, para el rol que puede cambiar lo que muestra el bloque. */
  editar?: { onClick: () => void; texto?: string; disabled?: boolean };
  /** La acción principal, que se aprieta también plegado (*Agregar reserva*). */
  accion?: React.ReactNode;
  /** Un *▴ Plegar* al pie, para un bloque largo. */
  pie?: boolean;
  /**
   * Sin botón, deja en el computador el lugar del botón de los otros bloques,
   * para que la tecla quede en la misma vertical. En una pantalla donde ningún
   * bloque tiene botón (la Recepción), `false`: la tecla va al borde.
   */
  lugarAccion?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const cuerpo = useId();
  return (
    <section className={`${marcoGrupo(tono)} overflow-hidden ${className}`} data-plegable={abierto ? 'abierto' : 'plegado'}>
      {/* **La fila, más baja** (2026-12-07, lo pidió el cliente: *"-15% en la
          altura de las filas"*). En el computador mide 56px con su marco (antes
          66): el resumen y el botón llevan 3px arriba y abajo, y la banda no
          impone alto. En el celular la banda pasa de 44 a 38px. La tecla y
          *✎ Editar* siguen en 36 y 44px. */}
      <div className="flex max-lg:flex-col lg:items-stretch">
        <button type="button" aria-expanded={abierto} aria-controls={cuerpo} data-plegar
          onClick={() => onCambio(!abierto)}
          className={`group flex min-h-[52px] min-w-0 flex-1 lg:min-h-[44px] text-left transition-[background-color,transform] duration-150
                      active:scale-[0.995] max-lg:flex-col lg:items-stretch ${ILUMINA[tono]}`}>
          {/* La banda: el color de la sección, en un renglón. En el celular va
              arriba a todo el ancho, con la tecla; en el computador, a la
              izquierda, del mismo ancho en todos los bloques. */}
          <span data-banda-grupo={tono}
            className={`flex min-h-[38px] items-center gap-2 whitespace-nowrap px-3 py-1.5 text-[16px] lg:min-h-0 font-extrabold uppercase
                        leading-tight tracking-wide text-tinta ${COLOR_BANDA[tono]} lg:w-[15.5rem] lg:shrink-0 lg:text-[15px]`}>
            <span aria-hidden className="text-[18px]">{icono}</span>
            <span className="min-w-0 flex-1">{titulo}</span>
            {cuantos !== undefined && (
              <span className="rounded-full bg-tinta px-2.5 text-[15px] tabular-nums text-hueso">{cuantos}</span>
            )}
            {/* Sin resumen, en el celular la tecla va en la banda. */}
            {!resumen && <TeclaPlegar abierto={abierto} className="lg:hidden" />}
          </span>
          {/* El resumen y la tecla: en el celular, el renglón de abajo, con la
              tecla a la derecha (en la banda no cabían *ACTIVIDADES EXTRAS* y
              la tecla); en el computador, al lado de la banda. */}
          <span className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-1.5 lg:py-[3px] ${resumen ? '' : 'max-lg:hidden'}`}>
            <span className="min-w-0 flex-1 text-[15px] leading-snug text-hueso/90">{resumen}</span>
            <TeclaPlegar abierto={abierto} />
          </span>
          {/* **La tecla en la misma vertical en todos los bloques** (regla *el
              mismo dato, en la misma columna*): en el computador, un bloque sin
              botón a la derecha deja ese lugar, del ancho del botón de los
              otros. Es parte de la fila: apretarlo también abre. */}
          {!accion && !editar && lugarAccion && <span aria-hidden className="hidden shrink-0 lg:block lg:w-[14rem]" />}
        </button>
        {(accion || editar) && (
          <div className={`flex shrink-0 flex-wrap items-center gap-2 px-3 pb-3 max-lg:[&>*]:flex-1 lg:w-[14rem] lg:py-[3px] lg:pl-0
                           lg:[&>*]:w-full ${
            !accion && !abierto ? 'max-lg:hidden' : ''}`}>
            {editar && (
              <button type="button" onClick={editar.onClick} disabled={editar.disabled} data-editar-bloque
                className={`boton !min-h-[44px] !border-2 !px-4 !text-[15px] !font-semibold ${abierto ? '' : 'max-lg:hidden'}`}>
                <span aria-hidden>✎</span> {editar.texto ?? 'Editar'}
              </button>
            )}
            {accion}
          </div>
        )}
      </div>
      {abierto && (
        <div id={cuerpo} className={`abrir-bloque border-t-2 ${LINEA[tono]}`}>
          {children}
          {pie && (
            <button type="button" onClick={() => onCambio(false)} data-plegar-pie
              className={`flex min-h-[44px] w-full items-center justify-center gap-2 border-t-2 text-[15px] font-semibold text-oro
                          transition-colors ${LINEA[tono]} ${ILUMINA[tono]}`}>
              ▴ Plegar · {titulo}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * **Una pastilla de algo pendiente**, en ámbar y con borde: se reconoce sin
 * leerla. **Puede doblarse en dos renglones** (2026-11-20): con muchos puestos
 * faltantes —*Faltan 12: 5 × Garzón, 3 × Cocina…*— corría la página de lado en
 * un teléfono. La usan los resúmenes de los bloques (la página del día y la
 * Recepción).
 */
export function Pendiente({ children }: { children: React.ReactNode }) {
  return (
    <span className="max-w-full rounded-2xl border border-ambar/50 px-2 py-0.5
                     text-[13px] font-semibold text-ambar-texto">
      {children}
    </span>
  );
}

/**
 * **Lo importante de un bloque, en una línea** (2026-12-06): las partes
 * separadas por *·*, sin las vacías. Lo que falta va con `Pendiente`.
 */
export function EnUnaLinea({ partes }: { partes: React.ReactNode[] }) {
  const hay = partes.filter((x) => x !== null && x !== undefined && x !== false && x !== '');
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
      {hay.map((x, i) => (
        // El punto va pegado al dato de antes: si el renglón se dobla, queda
        // al final de la línea y no abriendo la de abajo.
        <span key={i} className="inline-flex items-center gap-x-1.5">
          {x}{i < hay.length - 1 && <span aria-hidden className="text-hueso/40">·</span>}
        </span>
      ))}
    </span>
  );
}
