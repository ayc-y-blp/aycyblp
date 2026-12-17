'use client';

/**
 * **📊 Los números, en *Mi panel*** (2026-12-16, lo eligió el cliente al leer
 * lo que funciona en el panel de Varvacoa: *"portada de gerencia: 5 o 6 cifras
 * en Mi panel… cada una abre su lista filtrada"*). Lógica en
 * `lib/gerencia.ts`; los datos, de `/api/gerencia` (una lectura de Google).
 *
 * - **Siete tarjetas en tres grupos**, con la pieza de siempre
 *   (`TarjetaNumero`, `GrupoTarjetas`): *Ventas* —vendido en el mes, eventos
 *   del mes y por cobrar—, *Reservas* —el próximo fin de semana y el no-show
 *   del mes— y *Equipo* —el equipo sobre las ventas y las tareas atrasadas—.
 * - **Cada número se aprieta y lleva a su lista**: la Lista de cotizaciones
 *   ya filtrada, el calendario de Reservas, las estadísticas o las pestañas de
 *   abajo. Es el mismo número que dice esa pantalla.
 * - **Lo ganado va en dos cifras con su nombre** (lo decidió el cliente):
 *   *Vendido en el mes*, por el día en que se ganó, y *Eventos del mes*, por
 *   la fecha del evento. Los montos **con IVA**, dicho en el grupo.
 * - **En el computador, en dos filas** (2026-12-17, lo eligió el cliente):
 *   *Ventas* a todo el ancho y *Reservas* y *Equipo* abajo. En una sola fila,
 *   *VENDIDO EN / DICIEMBRE* se doblaba y la cifra se achicaba.
 * - Va en un bloque que se pliega (`BloquePlegable`), **abierto al entrar**:
 *   es la portada. Plegado, lo importante queda en su fila.
 *
 * Lo ven operaciones, pagos, la gerencia y el administrador (el permiso
 * `estadisticas`). *Equipo sobre ventas* solo a quien ve el informe.
 */
import { useEffect, useState } from 'react';
import Tarjeta from './TarjetaNumero';
import GrupoTarjetas from './GrupoTarjetas';
import BloquePlegable, { EnUnaLinea } from './BloquePlegable';
import { enPesos } from '@/lib/ocupacion';
import { mesEnPalabras } from '@/lib/fechas';
import type { NumerosGerencia as Numeros } from '@/lib/gerencia';

export type TareasAtrasadas = { mias: number; mande: number; equipo: number };

/** `2026-11-14` → `sáb 14`. */
const diaCorto = (f: string) => {
  const [a, m, d] = f.split('-').map(Number);
  return `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(a, m - 1, d).getDay()]} ${d}`;
};
const ir = (href: string) => () => { window.location.href = href; };

export default function NumerosGerencia({ tareas, onTareas }: {
  /** Las tareas atrasadas que esta cuenta ve, de la libreta de abajo (ninguna lectura más). */
  tareas: TareasAtrasadas;
  /** Lleva a la pestaña de la libreta donde están. */
  onTareas: () => void;
}) {
  const [n, setN] = useState<Numeros | null>(null);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState(true);
  useEffect(() => {
    fetch('/api/gerencia').then(async (r) => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error(j.error || 'No se pudieron leer los números.');
      setN(j);
    }).catch((e) => setError((e as Error).message));
  }, []);

  const mes = n ? mesEnPalabras(n.mes).replace(/ \d{4}$/, '') : '';
  const atrasadas = tareas.mias + tareas.mande + tareas.equipo;
  const finde = n?.finde.dias.map(diaCorto).join(' y ') ?? '';
  return (
    <BloquePlegable tono="anil" icono="📊" titulo="Los números" abierto={abierto} onCambio={setAbierto} lugarAccion={false}
      resumen={n ? <EnUnaLinea partes={[
        // Cada dato en un renglón entero: en el celular, «Vendido en
        // noviembre» partía el monto y el punto quedaba suelto a la derecha.
        <span key="v" className="whitespace-nowrap">Vendido<span className="max-lg:hidden"> en {mes}</span>: <b>{enPesos(n.vendido.monto)}</b></span>,
        <span key="c" className="whitespace-nowrap">Por cobrar: <b className={n.porCobrar.atrasado ? 'text-rojo-texto' : ''}>{enPesos(n.porCobrar.monto)}</b></span>,
        n.finde.pct != null && <span key="f" className="whitespace-nowrap">Fin de semana: <b>{n.finde.pct}%</b></span>
      ]} /> : <span className={error ? 'text-rojo-texto' : 'text-hueso/65'}>{error || 'Cargando…'}</span>}>
      {n && (
        <div className="grid gap-2 p-2 min-[1100px]:grid-cols-2" data-numeros-gerencia>
          <GrupoTarjetas titulo="Ventas · con IVA" tono="verde" columnas="grid-cols-2 sm:grid-cols-3" ancho="min-[1100px]:col-span-2">
            <Tarjeta que={`Vendido en ${mes}`} ayuda="gerenciaVendido" valor={enPesos(n.vendido.monto)}
              nota={`${n.vendido.n} ${n.vendido.n === 1 ? 'ganada' : 'ganadas'} en el mes`}
              tono="border-verde-fuerte/40 bg-verde/[0.06] text-verde-texto" onClick={ir('/presupuestos?lista=ganadas&periodo=todo')} />
            <Tarjeta que={`Eventos de ${mes}`} ayuda="gerenciaEventos" valor={enPesos(n.eventos.monto)}
              nota={`${n.eventos.n} ${n.eventos.n === 1 ? 'evento' : 'eventos'} en el mes`}
              tono="border-hueso/30 bg-panel" onClick={ir(`/presupuestos?lista=ganadas&periodo=${n.mes}`)} />
            <Tarjeta que="Por cobrar" ayuda="gerenciaPorCobrar" valor={enPesos(n.porCobrar.monto)}
              nota={n.porCobrar.atrasado ? `${enPesos(n.porCobrar.atrasado)} atrasado` : `${n.porCobrar.n} ${n.porCobrar.n === 1 ? 'ganada' : 'ganadas'} con saldo`}
              tono={n.porCobrar.atrasado ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto'
                : n.porCobrar.monto ? 'border-ambar-fuerte/50 bg-ambar/[0.07] text-ambar-texto' : 'border-hueso/20 bg-panel'}
              onClick={ir('/presupuestos?lista=porCobrar')} />
          </GrupoTarjetas>
          <GrupoTarjetas titulo="Reservas" tono="cielo" columnas="grid-cols-2">
            <Tarjeta que="Fin de semana" ayuda="gerenciaFinde" valor={n.finde.pct == null ? '—' : `${n.finde.pct}%`}
              nota={n.finde.cupo ? `${n.finde.personas} de ${n.finde.cupo} personas · ${finde}` : `sin días abiertos · ${finde}`}
              tono="border-cielo-fuerte/40 bg-cielo/[0.06]" onClick={ir('/reservas')} />
            <Tarjeta que={`No-show de ${mes}`} ayuda="gerenciaNoShow" valor={n.noShow.pct == null ? '—' : `${n.noShow.pct}%`}
              nota={`${n.noShow.noVino} de ${n.noShow.marcadas} marcadas${n.noShow.sinMarcar ? ` · ${n.noShow.sinMarcar} sin marcar` : ''}`}
              tono={n.noShow.sinMarcar ? 'border-ambar-fuerte/50 bg-ambar/[0.07]' : 'border-hueso/30 bg-panel'} onClick={ir('/estadisticas')} />
          </GrupoTarjetas>
          <GrupoTarjetas titulo="Equipo" tono="ambar" columnas="grid-cols-2">
            {n.equipo && (
              <Tarjeta que="Equipo / ventas" ayuda="gerenciaEquipo" valor={n.equipo.pct == null ? '—' : `${n.equipo.pct}%`}
                nota={`${enPesos(n.equipo.costo)} de ${enPesos(n.equipo.ventas)} en ${mes}`}
                tono="border-hueso/30 bg-panel" onClick={ir('/estadisticas?vista=equipo')} />
            )}
            <Tarjeta que="Tareas atrasadas" ayuda="gerenciaTareas" valor={String(atrasadas)}
              nota={atrasadas ? [tareas.mias && `${tareas.mias} tuyas`, tareas.mande && `${tareas.mande} que mandaste`,
                tareas.equipo && `${tareas.equipo} del equipo`].filter(Boolean).join(' · ') : 'ninguna'}
              tono={atrasadas ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto' : 'border-hueso/20 bg-panel'}
              onClick={onTareas} />
          </GrupoTarjetas>
        </div>
      )}
    </BloquePlegable>
  );
}
