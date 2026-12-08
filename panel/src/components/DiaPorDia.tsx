'use client';
import { useState } from 'react';
import type { DiaDelInforme } from '@/lib/equipo';
import { enPesos } from '@/lib/ocupacion';
import { enCorto } from '@/lib/fechas';
import { TeclaPlegar } from './BloquePlegable';

/**
 * **El día por día de una persona en el Informe** (2026-12-08, lo pidió el
 * cliente: *"desglosar bien las jornadas trabajadas con su monto. Puede ser
 * con un desplegable u otra versión que usa bien el espacio"*; eligió la
 * maqueta: plegado al abrir la tarjeta).
 *
 * Va al pie de *✓ Suma*, dentro de la caja verde: es el detalle de esa misma
 * cuenta. Parte plegado, así la tarjeta abierta sigue cabiendo en una
 * pantalla, y un toque lo abre. En el computador es una tabla —el día, el
 * puesto, la jornada, las horas extra y los ajustes, lo que suma y la
 * propina—; en el celular, una línea por día, que en una tabla no cabía.
 * Las filas salen de `diasDeTrabajador()` / `diasDeColaborador()`, que
 * suman lo mismo que la línea.
 */
export default function DiaPorDia({ dias, que = 'Puesto', base = 'Jornada', conPropina = true }: {
  dias: DiaDelInforme[];
  /** *Puesto* (equipo) o *Actividad* (extras). */
  que?: string;
  /** *Jornada* (equipo) o *Monto* (extras). */
  base?: string;
  /** El equipo recibe propina; un extra no. */
  conPropina?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  if (!dias.length) return null;
  const trabajados = dias.filter((d) => !d.suelto).length;
  const sueltos = dias.length - trabajados;
  const extraYAjuste = (d: DiaDelInforme) => d.extra + d.ajuste;
  const conSigno = (n: number) => (n < 0 ? '−' : '+') + enPesos(Math.abs(n));
  const porque = (d: DiaDelInforme) => [d.horas ? `${d.horas} h extra` : '', d.motivo].filter(Boolean).join(' · ');
  return (
    <div className="mt-2 rounded-lg border-2 border-verde/40 bg-panel/70" data-dia-por-dia>
      <button type="button" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto}
        className="tecla group flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1 text-left
                   text-[14px] font-bold text-verde-texto hover:bg-verde/[0.06]">
        <span>
          Día por día · {trabajados} {trabajados === 1 ? 'día' : 'días'}
          {sueltos > 0 && <span className="font-semibold text-hueso/70"> · {sueltos} fuera de turno</span>}
        </span>
        <TeclaPlegar abierto={abierto} />
      </button>
      {abierto && (
        <div className="abrir-bloque border-t-2 border-verde/30">
          {/* En el celular, una línea por día. */}
          <ul className="sm:hidden">
            {dias.map((d, i) => (
              <li key={d.fecha + i} className="border-t border-hueso/10 px-2.5 py-1.5 first:border-t-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">
                    {enCorto(d.fecha)} <span className="font-normal text-hueso/70">· {d.que}</span>
                  </span>
                  <span className={`font-bold tabular-nums ${d.total < 0 ? 'text-rojo-texto' : ''}`}>
                    {d.total < 0 ? '−' : ''}{enPesos(Math.abs(d.total))}
                  </span>
                </div>
                <p className="text-[13px] tabular-nums text-hueso/75">
                  {[!d.suelto ? `${base.toLowerCase()} ${d.base ? enPesos(d.base) : '—'}` : '',
                    extraYAjuste(d) ? conSigno(extraYAjuste(d)) + (porque(d) ? ` (${porque(d)})` : '') : '',
                    conPropina && d.propina ? `propina ${enPesos(d.propina)}` : ''].filter(Boolean).join(' · ')}
                </p>
              </li>
            ))}
          </ul>
          {/* En el computador, una tabla. */}
          <table className="hidden w-full text-[13px] tabular-nums sm:table">
            <thead>
              <tr className="text-left text-hueso/65">
                <th className="px-2.5 py-1 font-semibold">Día</th>
                <th className="px-1 font-semibold">{que}</th>
                <th className="px-1 text-right font-semibold">{base}</th>
                <th className="px-1 text-right font-semibold">Extra y ajustes</th>
                <th className="px-1 text-right font-semibold">Suma</th>
                {conPropina && <th className="px-2.5 text-right font-semibold">Propina</th>}
              </tr>
            </thead>
            <tbody>
              {dias.map((d, i) => (
                <tr key={d.fecha + i} className="border-t border-hueso/10 align-top">
                  <td className="whitespace-nowrap px-2.5 py-1">{enCorto(d.fecha)}</td>
                  <td className="px-1 py-1 text-hueso/80">{d.que}</td>
                  <td className="px-1 py-1 text-right">{d.suelto ? '' : d.base ? enPesos(d.base) : '—'}</td>
                  <td className={`px-1 py-1 text-right ${extraYAjuste(d) < 0 ? 'text-rojo-texto' : ''}`}
                    title={porque(d) || undefined}>
                    {extraYAjuste(d) ? conSigno(extraYAjuste(d)) : '—'}
                    {porque(d) && <span className="block text-[13px] text-hueso/65">{porque(d)}</span>}
                  </td>
                  <td className={`px-1 py-1 text-right font-bold ${d.total < 0 ? 'text-rojo-texto' : ''}`}>
                    {d.total < 0 ? '−' : ''}{enPesos(Math.abs(d.total))}
                  </td>
                  {conPropina && <td className="px-2.5 py-1 text-right text-hueso/80">{d.propina ? enPesos(d.propina) : '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
