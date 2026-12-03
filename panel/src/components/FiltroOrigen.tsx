'use client';
import { QUE_RESERVAS, type Tipo } from '@/lib/estadisticas';

type Origen = Exclude<Tipo, 'todo'>;

/**
 * **De dónde viene la reserva: 🛒 Shopify · ✍ A mano · 🤝 Cotización**, con
 * cuántas hay. Se aprieta para filtrar y otra vez para soltar; el que no tiene
 * ninguna, apagado. Una sola pieza para el calendario de Reservas y la página
 * del día (antes estaba copiada en las dos).
 *
 * **En el celular, los tres en una fila** (2026-12-03, lo marcó el cliente con
 * una foto: *"los filtros Shopify, mano, etc. se ordenan en 2 filas en el
 * celular"*): se reparten el ancho, con el número al lado del nombre, en vez de
 * dejar *Cotización* sola en el renglón de abajo. El elegido va relleno.
 */
export default function FiltroOrigen({ cuentas, elegido, onElegir, className = '' }: {
  cuentas: Partial<Record<Origen, number>>;
  elegido: Origen | '';
  onElegir: (o: Origen | '') => void;
  className?: string;
}) {
  return (
    <span role="group" aria-label="De dónde viene"
      className={`grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2 ${className}`}>
      {QUE_RESERVAS.filter(([k]) => k !== 'todo').map(([k, t]) => {
        const n = cuentas[k as Origen] ?? 0;
        const es = elegido === k;
        return (
          <button key={k} type="button" aria-pressed={es} disabled={!n && !es}
            onClick={() => onElegir(es ? '' : k as Origen)}
            className={`boton letra-angosta min-w-0 !gap-0 rounded-xl !px-1 !py-1 leading-tight max-sm:flex-col sm:!gap-1.5 sm:rounded-full sm:!px-3
                        disabled:opacity-50 ${es ? '!border-oro !bg-oro/25 font-semibold !text-oro' : ''}`}>
            <span>{t}</span> <span className={`tabular-nums max-sm:text-[13px] ${es ? '' : 'text-hueso/70'}`}>{n}</span>
          </button>
        );
      })}
    </span>
  );
}
