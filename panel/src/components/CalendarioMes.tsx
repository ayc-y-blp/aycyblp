'use client';
/**
 * **La vista *Calendario*: el mes (o la semana) en una grilla de siete
 * columnas** (2026-12-08, lo pidió el cliente: *"un botón… que cambie entre la
 * vista que hoy se presenta en reservas con solo los días que tienen alguna
 * ocupación… y la contraparte… verlo como vista calendaria… probablemente hay
 * que reducir informaciones dentro de las tarjetas del día, como en turnos"*,
 * y *"también… para cotizaciones"*).
 *
 * La misma pieza en Reservas y en Cotizaciones: cada pantalla dice qué va en
 * la celda de un día (`celda`) y qué tarjeta se abre (`tarjeta`). **Tocar un
 * día abre su tarjeta de siempre bajo su semana**, alineada con su columna en
 * el computador (lo eligió el cliente), con *▴ Cerrar el día* al pie; tocar el
 * mismo día, o *Cerrar*, la pliega. Los días sin nada van en línea punteada.
 *
 * `Movimientos` (2026-12-08): la fila de la semana lleva `data-se-abre`, así
 * que al abrir un día la semana con su tarjeta se trae al medio; y la celda
 * de un día lleva `data-lugar` mientras está cerrado (abierto, lo lleva su
 * tarjeta), así que al volver de la página del día se llega a la tarjeta.
 *
 * Ver `panel/CLAUDE.md`, "La vista Calendario".
 */
import { useState, type ReactNode } from 'react';
import { hoy, type Fecha } from '@/lib/fechas';
import { columnaDelDia, type PantallaCalendario } from '@/lib/vistaCalendario';
import { MARCO_HOY, MarcaAhora } from './FechaDia';
import { TONO as TONO_SECCION } from './BandaSeccion';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Lo que una pantalla dice de un día con algo. Sin nada, `null`: la celda va punteada. */
export interface CeldaDia {
  /** El borde y el fondo del día (`COLOR_TARJETA`), como su tarjeta. */
  clase: string;
  /** Lo de la celda en el computador, debajo del número. */
  grande: ReactNode;
  /** En el celular, debajo del número: un número y, a lo más, una marca. */
  chica?: ReactNode;
  /** Arriba a la derecha, al lado del número: el punto del estado. */
  esquina?: ReactNode;
  /** Lo que dice al pasar el mouse: el estado del día en palabras. */
  titulo?: string;
  /**
   * Cuánta gente ganó o perdió en la última actualización (`AlDia`): el anillo
   * dorado y *+3* en la esquina, dentro de la celda (la frase entera de la
   * tarjeta no cabe y se saldría de lado).
   */
  cambio?: number;
}

export default function CalendarioMes({ semanas, mes, celda, tarjeta, pie, vacia, onVacia, abierto, onAbrir, celular, tono, titulo }: {
  /** Las filas, de lunes a domingo (`semanasDelMes()` o `semanaEnFila()`). */
  semanas: Fecha[][];
  /** El mes que se mira: los días de los meses vecinos van apagados. Sin él (una semana), ninguno. */
  mes?: string;
  celda: (f: Fecha) => CeldaDia | null;
  tarjeta: (f: Fecha) => ReactNode;
  /** Lo que va bajo la tarjeta, a todo el ancho (las cotizaciones del día en Cotizaciones). */
  pie?: (f: Fecha) => ReactNode;
  /**
   * Un día sin nada que igual se puede abrir —en Cotizaciones, uno que viene,
   * para cotizarlo—, con la palabra que va en la celda. Sin esto, no se abre.
   */
  vacia?: (f: Fecha) => string | null;
  /**
   * Lo que hace tocar un día vacío que se puede abrir. En Cotizaciones abre la
   * cotización nueva de ese día de un toque, en vez de una tarjeta vacía.
   */
  onVacia?: (f: Fecha) => void;
  abierto: Fecha | null;
  onAbrir: (f: Fecha | null) => void;
  celular: boolean;
  /** El color de la caja: el mismo de las semanas de esa pantalla. */
  tono: keyof typeof TONO_SECCION;
  /** *Diciembre 2026*, en la banda de la caja. */
  titulo: string;
}) {
  const hoyChile = hoy();
  const t = TONO_SECCION[tono];
  return (
    <div data-calendario-mes className={`rounded-lg p-3 lg:p-2 ${t.caja}`}>
      <div className={`-mx-3 -mt-3 mb-2 flex items-center gap-3 rounded-t-[5px] px-3 py-2 lg:-mx-2 lg:-mt-2 lg:py-1.5 ${t.cabeza}`}>
        <strong className="text-[17px] font-extrabold tracking-wide first-letter:uppercase lg:text-[16px]">{titulo}</strong>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-bold uppercase tracking-wide text-hueso/75 lg:gap-1.5">
        {DIAS.map((d) => <div key={d} className="pb-1"><span className="lg:hidden">{d[0]}</span><span className="hidden lg:inline">{d}</span></div>)}
      </div>
      <div className="flex flex-col gap-1 lg:gap-1.5">
        {semanas.map((sem) => {
          const abiertoAca = abierto && sem.includes(abierto) ? abierto : null;
          return (
            <div key={sem[0]} data-semana={sem[0]} data-se-abre={abiertoAca ? 'abierto' : 'plegado'}>
              <div className="grid grid-cols-7 gap-1 lg:gap-1.5">
                {sem.map((f) => (
                  // Los días de los meses vecinos solo completan la fila: van apagados y sin nada.
                  <Celda key={f} f={f} c={mes && !f.startsWith(mes) ? null : celda(f)}
                    vacia={mes && !f.startsWith(mes) ? null : vacia?.(f) ?? null} fuera={!!mes && !f.startsWith(mes)}
                    esHoy={f === hoyChile} abierta={abierto === f} celular={celular}
                    onTocar={() => (!celda(f) && onVacia ? onVacia(f) : onAbrir(abierto === f ? null : f))} />
                ))}
              </div>
              {abiertoAca && (
                <div className="mt-1.5 grid grid-cols-7 gap-1.5">
                  {/* **Bajo su columna** en el computador: la tarjeta ocupa dos
                      columnas desde la del día (la de domingo, desde el sábado). */}
                  <div className="col-span-7 flex min-w-0 flex-col gap-1.5 lg:col-span-2"
                    style={celular ? undefined : { gridColumnStart: Math.min(columnaDelDia(abiertoAca) + 1, 6) }}>
                    {tarjeta(abiertoAca)}
                    <button type="button" onClick={() => onAbrir(null)} aria-expanded
                      className="tecla flex min-h-[40px] w-full items-center justify-center rounded-lg border-2 border-oro/60 bg-panel text-[14px] font-semibold text-oro">
                      ▴ Cerrar el día
                    </button>
                  </div>
                  {pie && <div className="col-span-7 min-w-0">{pie(abiertoAca)}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Celda({ f, c, vacia, fuera, esHoy, abierta, celular, onTocar }: {
  f: Fecha; c: CeldaDia | null; vacia: string | null; fuera: boolean; esHoy: boolean;
  abierta: boolean; celular: boolean; onTocar: () => void;
}) {
  const n = Number(f.slice(8));
  // Mientras está abierto, el lugar del día es su tarjeta (ver arriba).
  const lugar = abierta ? undefined : f;
  const anillo = abierta ? 'ring-4 ring-oro/60' : '';
  if (!c) {
    const clase = `flex min-h-[52px] min-w-0 flex-col items-start rounded-lg border-2 border-dashed border-hueso/25 p-1.5 text-left lg:min-h-[78px]
      ${fuera ? 'opacity-40' : ''} ${esHoy ? MARCO_HOY : ''}`;
    const numero = <span className={`text-[15px] font-bold leading-none lg:text-[17px] ${fuera ? 'text-hueso/50' : 'text-hueso/70'}`}>{n}</span>;
    if (vacia === null) {
      return (
        <div className={clase} data-dia-vacio>
          {numero}
          {/* Un día del mes que no abre lo dice; los de los meses vecinos, nada. */}
          {!fuera && <span className="mt-auto hidden text-[13px] text-hueso/55 lg:block">no abre</span>}
        </div>
      );
    }
    return (
      <button type="button" onClick={onTocar} aria-expanded={abierta} data-lugar={lugar} title={`${vacia}: abrir el día`}
        className={`tecla ${clase} hover:border-oro/60 ${anillo}`}>
        {numero}
        {/* En el celular no cabe la palabra: un + dorado dice que se aprieta. */}
        <span aria-hidden className="text-[15px] font-bold leading-none text-oro lg:hidden">+</span>
        <span className="mt-auto hidden text-[13px] font-semibold text-oro lg:block">{vacia}</span>
      </button>
    );
  }
  return (
    <button type="button" onClick={onTocar} aria-expanded={abierta} data-lugar={lugar}
      title={c.titulo ? `${c.titulo} · ${abierta ? 'cerrar' : 'abrir'} el día` : undefined}
      className={`tecla relative flex min-w-0 flex-col rounded-lg border-2 text-left hover:border-oro/70
        ${celular ? 'min-h-[52px] items-center gap-0.5 px-0.5 py-1' : 'min-h-[78px] gap-1 px-2 py-1.5'}
        ${c.clase} ${esHoy ? MARCO_HOY : ''} ${anillo} ${fuera ? 'opacity-50' : ''}`}>
      {!!c.cambio && (
        <>
          <span aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-lg ring-4 ring-oro" />
          <span className="pointer-events-none absolute right-0.5 top-0.5 z-20 rounded-full border-2 border-oro bg-panel px-1.5 text-[13px] font-bold leading-tight text-oro"
            title="Cambió en la última actualización">
            {c.cambio > 0 ? '+' : '−'}{Math.abs(c.cambio)}
          </span>
        </>
      )}
      {celular ? (
        <>
          <span className="text-[17px] font-extrabold leading-none">{n}</span>
          {c.chica}
        </>
      ) : (
        <>
          <span className="flex w-full items-center gap-1.5">
            <span className="text-[20px] font-extrabold leading-none">{n}</span>
            {esHoy && <MarcaAhora relleno>hoy</MarcaAhora>}
            <span className="ml-auto text-[15px] leading-none">{c.esquina}</span>
          </span>
          {c.grande}
        </>
      )}
    </button>
  );
}

/**
 * **☰ Días con algo · 📅 Calendario** (2026-12-08): el botón de las dos vistas,
 * con la forma del marco del periodo (`ElegirPeriodo`): el elegido, con borde
 * y fondo dorado; no es un segundo botón relleno. **Entre 1024 y 1279px dice
 * *☰ Con algo · 📅 Mes***: con el nombre entero, en Cotizaciones *Sin fecha* y
 * *📋 Lista* bajaban a otra fila a 1024px. Lo elegido se recuerda en la
 * cuenta (`/api/vista`); si la planilla no contesta, igual cambia acá.
 */
export function BotonVistaCalendario({ pantalla, calendario, onCambiar, className = '' }: {
  pantalla: PantallaCalendario;
  calendario: boolean;
  onCambiar: (calendario: boolean) => void;
  className?: string;
}) {
  const [guardando, setGuardando] = useState(false);
  const elegir = (v: boolean) => {
    if (v === calendario) return;
    onCambiar(v);
    setGuardando(true);
    fetch('/api/vista', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pantalla, calendario: v })
    }).catch(() => {}).finally(() => setGuardando(false));
  };
  const ELEGIDO = '!border-oro bg-oro/15 font-semibold text-oro';
  return (
    <div role="group" aria-label="Cómo ver los días" aria-busy={guardando} data-vista-calendario
      className={`flex w-full items-center gap-1 rounded-xl border-2 border-oro/40 bg-oro/[0.05] p-1 lg:w-auto ${className}`}>
      <button type="button" aria-pressed={!calendario} onClick={() => elegir(false)}
        title="Solo los días que tienen algo, por semana" aria-label="Días con algo"
        className={`boton min-h-[40px] flex-1 whitespace-nowrap lg:flex-none ${!calendario ? ELEGIDO : 'bg-panel'}`}>
        ☰ <span className="lg:hidden xl:inline">Días con algo</span><span className="hidden lg:inline xl:hidden">Con algo</span>
      </button>
      <button type="button" aria-pressed={calendario} onClick={() => elegir(true)}
        title="El mes entero, como un calendario" aria-label="Calendario"
        className={`boton min-h-[40px] flex-1 whitespace-nowrap lg:flex-none ${calendario ? ELEGIDO : 'bg-panel'}`}>
        📅 <span className="lg:hidden xl:inline">Calendario</span><span className="hidden lg:inline xl:hidden">Mes</span>
      </button>
    </div>
  );
}
