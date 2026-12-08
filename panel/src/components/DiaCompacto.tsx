'use client';

/**
 * **Un día del calendario, en chico** (2026-11-05).
 *
 * Lo pidió el cliente: *"solo las próximas 2 semanas tienen los paneles
 * completamente abiertos, y a partir de la tercera semana las fechas se
 * convierten en un campo más chico, y apenas lo aprieto se abre toda la
 * línea"*. Con 90 días de tarjetas completas había que hacer scroll hasta
 * perder la orientación, y lo que se mira de un sábado de dentro de un mes
 * es poco: qué día es, cómo está y cuánta gente va.
 *
 * Es **un botón entero**: apretarlo abre la semana completa, con sus
 * tarjetas de siempre. Lleva el mismo color de borde que la tarjeta grande
 * y la misma palabra bajo el punto (`PuntoDia`), para que un día se lea
 * igual en chico y en grande.
 */
import { MarcaCambio } from './AlDia';
import type { Ocupacion } from '@/lib/tipos';
import FechaDia, { MARCO_HOY } from './FechaDia';
import { hoy } from '@/lib/fechas';
import PuntoDia from './PuntoDia';
import { COLOR_TARJETA, sinConfigurar } from './TarjetaDia';
import { PastillaCotizado, PastillaSinMandar } from './Pastilla';

export default function DiaCompacto({ d, onAbrir, cambio, titulo = 'Ampliar la semana', conCotizado = false, sinMandar, seAbre = false }: {
  d: Ocupacion;
  /**
   * **Lo cotizado, también plegado** (2026-12-07, lo pidió el cliente: *"sí,
   * como en Cotizaciones"*): en el celular, la línea del día dice lo mandado
   * (`PastillaCotizado`, de `d.presupuestos` y `d.presupuestadas`, que ya
   * vienen filtrados por *Todas · Mías · Por vendedor*) y los borradores y
   * candidatos de quien cotiza. Son avisos, no botones: la línea entera ya es
   * el botón que abre el día. Las semanas achicadas del computador no lo
   * llevan.
   */
  conCotizado?: boolean;
  sinMandar?: { borradores: number; candidatos: number; tuyas?: boolean };
  onAbrir: () => void;
  /** Lo que dice al pasar el mouse: abre la semana, o en el celular solo ese día. */
  titulo?: string;
  /** Si este día cambió de gente en la última actualización (ver `AlDia`). */
  cambio?: { delta: number; desde: string };
  /**
   * **Abre solo este día** (el celular): lo que se abre en su lugar lleva
   * `data-se-abre="abierto"` y la misma fecha, y `Movimientos` lo trae a la
   * vista si no se ve entero (2026-12-08). En una semana achicada del
   * computador lo que se abre es la semana, que lleva su propia marca.
   */
  seAbre?: boolean;
}) {
  const conCupo = !sinConfigurar(d) && d.capacidad > 0;
  return (
    <button type="button" onClick={onAbrir}
      title={titulo} aria-expanded={false} data-lugar={d.fecha} data-se-abre={seAbre ? 'plegado' : undefined}
      className={`tecla relative flex w-full min-w-0 flex-col gap-1.5 rounded-xl border-2 px-3 py-2 max-lg:gap-2 max-lg:py-2.5
                  text-left hover:border-oro/70 ${COLOR_TARJETA(d)} ${d.fecha === hoy() ? MARCO_HOY : ''}`}>
      {cambio && <MarcaCambio {...cambio} />}
      {/* Arriba la fecha y el estado; abajo la barra y cuánta gente. En
          dos líneas para que la fecha no se corte en una columna angosta.
          **En el celular, una línea apretada** (2026-12-03, el cliente: *"se
          usan los espacios para información"*): la fecha, el estado y la gente
          en el mismo renglón, y la barra a todo el ancho debajo. */}
      <span className="flex w-full items-center justify-between gap-2">
        <FechaDia fecha={d.fecha} chica />
        <span className="hidden lg:contents"><PuntoDia d={d} preparacion={!!d.preparacion} enLinea /></span>
        <span className="flex items-center gap-3 lg:hidden">
          <PuntoDia d={d} preparacion={!!d.preparacion} enLinea="siempre" />
          <Gente d={d} conCupo={conCupo} />
        </span>
      </span>
      <span className="flex w-full items-center gap-3">
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-hueso/15 max-lg:h-2.5">
          {conCupo && (
            <span className="block h-full bg-verde-fuerte"
              style={{ width: `${Math.min(100, Math.round((d.tomadas / d.capacidad) * 100))}%` }} />
          )}
        </span>
        <span className="hidden lg:contents"><Gente d={d} conCupo={conCupo} /></span>
      </span>
      {conCotizado && (d.presupuestos > 0 || d.presupuestadas > 0 || sinMandar) && (
        <span className="flex flex-wrap gap-1.5">
          <PastillaCotizado cotizaciones={d.presupuestos} posibles={d.presupuestadas} />
          {sinMandar && <>
            <PastillaSinMandar que="borrador" n={sinMandar.borradores} tuyas={sinMandar.tuyas} />
            <PastillaSinMandar que="candidato" n={sinMandar.candidatos} tuyas={sinMandar.tuyas} />
          </>}
        </span>
      )}
    </button>
  );
}

function Gente({ d, conCupo }: { d: Ocupacion; conCupo: boolean }) {
  return (
    <span className="shrink-0 text-[15px] font-bold tabular-nums">
      {d.tomadas}
      {conCupo && <span className="text-hueso/50">/{d.capacidad}</span>}
      <span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
    </span>
  );
}
