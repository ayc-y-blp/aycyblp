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

/**
 * `corto`: la palabra que va **bajo 380px** (2026-12-08, lo eligió el cliente:
 * a 360px *Personalizado* y *Lo que viene* sacaban la fila del marco y la
 * página se deslizaba de lado). La letra sigue en 16px; cambia la palabra.
 */
export type ModoPeriodo = { clave: string; rotulo: string; corto?: string };
/** Por qué fecha: el ícono, la palabra larga del computador y la corta del celular. */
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
        <div className="flex w-full items-center gap-1 lg:w-auto lg:min-w-0 lg:flex-1" aria-live="polite">
          <button type="button" aria-label="Periodo anterior" disabled={!conFlechas}
            className="boton h-10 w-10 shrink-0 bg-panel !p-0 text-[16px] disabled:opacity-30"
            onClick={() => onMover?.(-1)}>◀</button>
          {/* El rango, lo que se está revisando: grande y al medio. Un título
              largo se dobla; el marco no. */}
          <span data-rango className="min-w-[9.5rem] flex-1 text-balance text-center text-[16px] font-bold leading-tight first-letter:uppercase lg:text-[18px]">
            {conFlechas ? titulo : sinFlechas}
          </span>
          <button type="button" aria-label="Periodo siguiente" disabled={!conFlechas}
            className="boton h-10 w-10 shrink-0 bg-panel !p-0 text-[16px] disabled:opacity-30"
            onClick={() => onMover?.(1)}>▶</button>
        </div>
      )}
      {fechas && onFecha && (
        <div className="flex w-full gap-1 lg:w-auto lg:shrink-0" role="group" aria-label="Por qué fecha">
          {fechas.map((f) => (
            <button key={f.clave} type="button" aria-pressed={!fechasApagadas && fecha === f.clave} onClick={() => onFecha(f.clave)}
              aria-label={f.largo} disabled={fechasApagadas}
              title={fechasApagadas ? 'Con este periodo cuentan todas: no cambia nada' : undefined}
              className={`boton min-h-[40px] flex-1 disabled:opacity-40 lg:flex-none ${!fechasApagadas && fecha === f.clave ? ELEGIDO : 'bg-panel'}`}>
              {f.icono} <span className="xl:hidden">{f.corto}</span><span className="hidden xl:inline">{f.largo}</span>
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
