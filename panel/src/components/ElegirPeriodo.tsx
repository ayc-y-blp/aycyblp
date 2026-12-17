'use client';
/**
 * **El periodo, en una sola pieza** (2026-11-22, lo pidió el cliente mirando
 * Cotizaciones → *Lista*: *"el mes debería estar abajo de estos botones de
 * mes, donde pertenecen juntos como unidad de parámetro… juntar la
 * información que pertenece junto, ahorrar espacio"*, y *"llévalo también a
 * Estadísticas"*). En un mismo marco dorado:
 *
 * 1. **los modos** —*Mes · Semana · Todo*, o *Mes · Semana · Día ·
 *    Personalizado*—, con el elegido relleno;
 * 2. **el mes o la semana con sus flechas** (◀ Noviembre 2026 ▶), o lo que
 *    lo reemplace (las fechas *desde* y *hasta* de *Personalizado*);
 * 3. **por qué fecha se cuenta** —la del evento o la de la cotización, la de
 *    la visita o la de la reserva—.
 *
 * Antes el mes iba en otra fila, lejos de su botón, y una frase *Mostrando…*
 * repetía lo que ya decían los botones. **En el celular** cada parte ocupa
 * una fila entera, con los botones parejos: sin huecos a la derecha.
 *
 * La usan la Lista de cotizaciones (`ListaCotizaciones`), Estadísticas
 * (`Estadisticas`), Vendedores (`ResumenVendedor`) y el Informe
 * (`InformeEquipo`): un cambio llega a las cuatro.
 */
import type { ReactNode } from 'react';

const ELEGIDO = '!border-oro bg-oro/15 font-semibold text-oro';
/** Una flecha del periodo: tecla con borde dorado de 3px; apagada, punteada. */
const FLECHA = 'tecla boton inline-flex min-h-[44px] min-w-[48px] shrink-0 items-center justify-center gap-1.5 !border-[3px] !border-oro '
  + 'bg-oro/15 px-3 text-[15px] font-bold text-oro hover:bg-oro/25 disabled:!border-dashed disabled:!border-hueso/30 '
  + 'disabled:bg-transparent disabled:text-hueso/30 disabled:shadow-none';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/**
 * El mes de antes y el de después, sacados del título (*Diciembre 2026* →
 * *Noviembre*, *Enero 2027*). Si el título no es un mes (una semana, un día),
 * nada: las flechas dicen *Anterior* y *Siguiente*.
 */
export function mesesVecinos(titulo: string): [string, string] | null {
  const m = titulo.trim().toLowerCase().match(/^([a-zñ]+)(?: de)? (\d{4})$/);
  const i = m ? MESES.indexOf(m[1]) : -1;
  if (!m || i < 0) return null;
  const anio = Number(m[2]);
  const nombre = (k: number, a: number) => MESES[k][0].toUpperCase() + MESES[k].slice(1) + (a !== anio ? ` ${a}` : '');
  return [nombre((i + 11) % 12, i === 0 ? anio - 1 : anio), nombre((i + 1) % 12, i === 11 ? anio + 1 : anio)];
}

/**
 * `corto`: la palabra que va **bajo 380px** (2026-12-08, lo eligió el cliente:
 * a 360px *Personalizado* y *Lo que viene* sacaban la fila del marco y la
 * página se deslizaba de lado). La letra sigue en 16px; cambia la palabra.
 */
export type ModoPeriodo = { clave: string; rotulo: string; corto?: string };
/** Por qué fecha: el ícono, la palabra que se ve (`corto`) y la que se lee en voz alta (`largo`). */
export type FechaPeriodo = { clave: string; icono: string; largo: string; corto: string };

export default function ElegirPeriodo({ modos, modo, onModo, titulo, onMover, enLugarDeFlechas, fechas, fecha, onFecha,
  sinFlechas = 'Todas las fechas', fechasApagadas = false, alLado }: {
  modos: ModoPeriodo[];
  modo: string;
  onModo: (clave: string) => void;
  /** *Noviembre 2026*, *9 – 15 de noviembre*. Sin título, las flechas quedan apagadas y se lee `sinFlechas`. */
  titulo?: string;
  onMover?: (n: -1 | 1) => void;
  /** Lo que va en lugar de las flechas: las fechas de *Personalizado*. */
  enLugarDeFlechas?: ReactNode;
  /** Lo que dice el rango cuando no hay flechas (*Todo*, *Lo que viene*). */
  sinFlechas?: string;
  fechas?: FechaPeriodo[];
  fecha?: string;
  onFecha?: (clave: string) => void;
  /** *Por qué fecha* se ve igual, apagado (con *Todo* o *Lo que viene* no cambia nada). */
  fechasApagadas?: boolean;
  /** Lo que va al final de la barra en el computador (*☰ Filas · ▦ Tablero*, *📅 Calendario*). */
  alLado?: ReactNode;
}) {
  // **Una barra fija, con cada pieza siempre en su lugar** (2026-12-17, lo
  // marcó el cliente con dos fotos de la Lista: *"no puede hacer estos saltos
  // de posición, agregar 3a fila y no se entiende… encontrar forma de tener un
  // menú fijo, y tiene que tener enfoque en elegir intuitivamente el rango que
  // estoy revisando"*, y *"revisar en las otras páginas este asunto
  // también"*). Antes el marco medía lo que traía: con *Lo que viene* cuatro
  // botones; con *Mes* se sumaban ◀ el mes ▶ y *por qué fecha*, no cabía y
  // bajaba a otra fila. Ahora, en el computador, **ocupa su fila entera** y
  // trae siempre las mismas piezas: los modos a la izquierda, **el rango al
  // medio y grande** (con sus flechas, apagadas cuando no hay a dónde
  // moverse), *por qué fecha* a la derecha (apagado si no cambia nada) y lo de
  // `alLado` al final. Elegir otro modo no mueve nada de lugar.
  const conFlechas = !!(titulo && onMover);
  const vecinos = conFlechas ? mesesVecinos(titulo ?? '') : null;
  return (
    <div data-periodo className="flex w-full flex-wrap items-center gap-1.5 rounded-xl border-2 border-oro/40 bg-oro/[0.05] p-1 lg:flex-nowrap">
      <div className="flex w-full gap-1 lg:w-auto lg:shrink-0" role="group" aria-label="Periodo">
        {modos.map((m) => (
          <button key={m.clave} type="button" aria-pressed={modo === m.clave} onClick={() => onModo(m.clave)}
            aria-label={m.corto ? m.rotulo : undefined}
            className={`boton min-h-[40px] flex-1 lg:flex-none ${modo === m.clave ? ELEGIDO : 'bg-panel'}`}>
            {m.corto ? <><span className="max-[379px]:hidden">{m.rotulo}</span><span className="min-[380px]:hidden">{m.corto}</span></> : m.rotulo}
          </button>
        ))}
      </div>
      {enLugarDeFlechas ? (
        <div className="flex w-full justify-center lg:w-auto lg:flex-1">{enLugarDeFlechas}</div>
      ) : (
        <div className="flex w-full items-center gap-1.5 lg:w-auto lg:min-w-0 lg:flex-1">
          {/* **Las flechas, teclas que dicen a dónde llevan** (2026-12-17, lo
              pidió el cliente: *"resaltar más los botones de flechas, usar más
              el espacio horizontal para quedar más intuitivo, más
              PlayStation"*): borde dorado de 3px, relleno y, desde 1200px, el
              mes de al lado (*◀ Noviembre · Enero ▶*) o *Anterior · Siguiente*.
              Apagadas, punteadas. */}
          <button type="button" aria-label={`Periodo anterior${vecinos ? `: ${vecinos[0]}` : ''}`} disabled={!conFlechas}
            className={FLECHA} onClick={() => onMover?.(-1)}>
            <span aria-hidden className="text-[18px] leading-none">◀</span>
            {conFlechas && <span className="hidden min-[1200px]:inline">{vecinos?.[0] ?? 'Anterior'}</span>}
          </button>
          {/* El rango, lo que se está revisando: grande, al medio y en su caja.
              Un título largo se dobla; el marco no. */}
          <span data-rango aria-live="polite"
            className="flex min-h-[44px] min-w-[9.5rem] flex-1 items-center justify-center rounded-lg border-2 border-oro/50 bg-panel px-3 lg:px-2 min-[1200px]:px-3
                       text-balance text-center text-[17px] font-extrabold leading-tight lg:text-[17px] min-[1200px]:text-[20px]">
            <span className="block first-letter:uppercase">{conFlechas ? titulo : sinFlechas}</span>
          </span>
          <button type="button" aria-label={`Periodo siguiente${vecinos ? `: ${vecinos[1]}` : ''}`} disabled={!conFlechas}
            className={FLECHA} onClick={() => onMover?.(1)}>
            {conFlechas && <span className="hidden min-[1200px]:inline">{vecinos?.[1] ?? 'Siguiente'}</span>}
            <span aria-hidden className="text-[18px] leading-none">▶</span>
          </button>
        </div>
      )}
      {fechas && onFecha && (
        <div className="flex w-full gap-1 lg:w-auto lg:shrink-0" role="group" aria-label="Por qué fecha">
          {fechas.map((f) => (
            <button key={f.clave} type="button" aria-pressed={!fechasApagadas && fecha === f.clave} onClick={() => onFecha(f.clave)}
              aria-label={f.largo} disabled={fechasApagadas}
              title={fechasApagadas ? 'Con este periodo cuentan todas: no cambia nada' : undefined}
              className={`boton min-h-[40px] flex-1 disabled:opacity-40 lg:flex-none ${!fechasApagadas && fecha === f.clave ? ELEGIDO : 'bg-panel'}`}>
              {f.icono} {f.corto}
            </button>
          ))}
        </div>
      )}
      {alLado && <div className="flex w-full lg:w-auto lg:shrink-0 [&>*]:w-full lg:[&>*]:w-auto">{alLado}</div>}
    </div>
  );
}

/**
 * **Las dos fechas de *Personalizado***, para `enLugarDeFlechas`: *Desde* y
 * *Hasta* con su campo, y una nota al final (cuántos días). Los nombres miden
 * lo mismo (regla *los formularios van alineados*): en el celular, uno bajo
 * el otro, los dos campos parten en la misma vertical. La usan Estadísticas
 * y el Informe.
 */
export function DesdeHasta({ desde, hasta, onCambio, nota }: {
  desde: string;
  hasta: string;
  onCambio: (cual: 'desde' | 'hasta', fecha: string) => void;
  nota?: ReactNode;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-1.5 lg:w-auto">
      {(['desde', 'hasta'] as const).map((k) => (
        <label key={k} className="flex items-center gap-1.5 text-[13px] font-semibold text-hueso/70">
          <span className="w-11">{k === 'desde' ? 'Desde' : 'Hasta'}</span>
          <input type="date" value={k === 'desde' ? desde : hasta} aria-label={k === 'desde' ? 'Desde' : 'Hasta'}
            onChange={(e) => e.target.value && onCambio(k, e.target.value)}
            className="min-h-[40px] rounded border-2 border-hueso/20 bg-panel px-2 text-[15px] text-hueso focus:border-oro focus:outline-none" />
        </label>
      ))}
      {nota && <span className="text-[14px] text-hueso/70">{nota}</span>}
    </div>
  );
}
