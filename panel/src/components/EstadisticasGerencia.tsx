'use client';

/**
 * **📊 Estadísticas, en *Mi panel*** (2026-12-18, lo pidió el cliente: *"dividimos
 * mi panel en la sección de comunicaciones… y otra parte, estadísticas. Bien
 * simple, separado, pero juntando en mi panel las estadísticas de las distintas
 * secciones… todo tiene que verse muy lúdico, juega con colores, con tamaños…
 * el panel tiene que convertirse en el homepage de la gerencia… incluso tener
 * como un resultado operacional a lo largo"*). Eligió, después de ver la
 * maqueta, dos pestañas grandes y estos cinco bloques. La cuenta vive en
 * `lib/tableroGerencia.ts`; los datos, de `/api/gerencia` (una lectura).
 *
 * - **💰 Ventas** (rosado): lo ganado en el periodo (con su comparación),
 *   lo cotizado, la tasa de cierre y el embudo de lo que está en carrera.
 * - **🏆 Por vendedor · ⏳ Por cobrar**: el ranking del periodo y la deuda a
 *   hoy, según el atraso.
 * - **🍽 Reservas y ocupación** (celeste): el fin de semana en un anillo, la
 *   ocupación, el no-show, el gasto por persona y de dónde vienen.
 * - **👥 Equipo · 💵 Caja** (morado): el equipo sobre las ventas, jornadas,
 *   propinas, días por cerrar, lo que se le debe al equipo, los pagos por
 *   revisar y la caja chica.
 * - **📈 Resultado operacional** (añil): doce meses de lo que pasa por el panel
 *   —ingresos, equipo y comisiones—; Chipax y Mercado Pago lo completarán.
 *
 * **Cada número se aprieta y lleva a su lista**, como en *Los números*. Lo ven
 * operaciones, pagos, la gerencia y el administrador (`estadisticas`).
 */
import { useEffect, useState } from 'react';
import Tarjeta, { type Cambio } from './TarjetaNumero';
import ElegirPeriodo from './ElegirPeriodo';
import AyudaCorta from './AyudaCorta';
import { BandaGrupo, marcoGrupo, type TonoGrupo } from './TarjetaLista';
import { enPesos } from '@/lib/ocupacion';
import { mesEnPalabras, rangoEnPalabras, sumarDias, enCorto, type Fecha } from '@/lib/fechas';
import { TRAMOS_COBRO } from '@/lib/listaCotizaciones';
import type { TableroGerencia, MesResultado } from '@/lib/tableroGerencia';

type ModoTablero = 'mes' | 'semana' | 'anio';
const MODOS = [{ clave: 'mes', rotulo: '📅 Mes' }, { clave: 'semana', rotulo: 'Semana' }, { clave: 'anio', rotulo: 'Año' }];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const ir = (href: string) => () => { window.location.href = href; };

/** *$21,3 M*, *$846 mil*, *$9.800*: un monto corto, para las barras y las notas. */
export function enCortoPesos(n: number): string {
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1_000_000) return `${s}$${(a / 1_000_000).toLocaleString('es-CL', { maximumFractionDigits: 1 })} M`;
  if (a >= 10_000) return `${s}$${Math.round(a / 1000).toLocaleString('es-CL')} mil`;
  return `${s}${enPesos(a)}`;
}

/** La comparación con el periodo anterior: en %, o en puntos para una tasa. */
function cambioDe(ahora: number | null, antes: number | null, puntos = false): Cambio {
  if (ahora == null || antes == null) return null;
  if (puntos) {
    const d = Math.round(ahora - antes);
    return { texto: d === 0 ? '= igual' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d)} pts`, sentido: d > 0 ? 'sube' : d < 0 ? 'baja' : 'igual' };
  }
  if (!antes) return null;
  const d = Math.round(((ahora - antes) / antes) * 100);
  return { texto: d === 0 ? '= igual' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d)}%`, sentido: d > 0 ? 'sube' : d < 0 ? 'baja' : 'igual' };
}

function tituloDe(modo: ModoTablero, t: TableroGerencia): string {
  if (modo === 'mes') return mesEnPalabras(t.rango.desde.slice(0, 7));
  if (modo === 'anio') return `Año ${t.rango.desde.slice(0, 4)}`;
  return `${rangoEnPalabras([t.rango.desde, t.rango.hasta])} ${t.rango.hasta.slice(0, 4)}`;
}
function contraDe(modo: ModoTablero, t: TableroGerencia): string {
  if (modo === 'mes') return mesEnPalabras(t.anterior.desde.slice(0, 7)).replace(/ \d{4}$/, '');
  if (modo === 'anio') return t.anterior.desde.slice(0, 4);
  return 'la semana anterior';
}
function moverAncla(modo: ModoTablero, desde: Fecha, n: -1 | 1): Fecha {
  if (modo === 'semana') return sumarDias(desde, 7 * n);
  if (modo === 'anio') return `${Number(desde.slice(0, 4)) + n}-01-01` as Fecha;
  const [a, m] = desde.split('-').map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-01` as Fecha;
}

/** Un bloque: el marco de su color, su banda y lo de adentro. */
function Bloque({ tono, icono, titulo, nota, ancho, children }: {
  tono: TonoGrupo; icono: string; titulo: string; nota?: string; ancho: string; children: React.ReactNode;
}) {
  return (
    <section className={`${marcoGrupo(tono)} min-w-0 ${ancho}`} data-bloque-gerencia={tono}>
      <BandaGrupo tono={tono} icono={icono} titulo={titulo} className="rounded-t-[13px]">
        {nota && <span className="shrink-0 text-[13px] font-bold normal-case tracking-normal opacity-80 max-sm:hidden">{nota}</span>}
      </BandaGrupo>
      <div className="space-y-3 p-3">{children}</div>
    </section>
  );
}

/** Una tira horizontal: el ancho es su parte del máximo. */
function Tira({ pct, color }: { pct: number; color: string }) {
  return (
    <span className="block h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-hueso/10">
      <span className={`block h-full rounded-full ${color}`} style={{ width: `${Math.max(pct > 0 ? 4 : 0, Math.min(100, pct))}%` }} />
    </span>
  );
}

/** Una barra apilada con sus partes y su rótulo adentro (si cabe). */
function Apilada({ partes, onParte }: { partes: { clave: string; rotulo: string; valor: number; color: string }[]; onParte?: (clave: string) => void }) {
  const total = partes.reduce((s, p) => s + p.valor, 0);
  if (!total) return <p className="text-[14px] text-hueso/65">Nada que mostrar todavía.</p>;
  return (
    <div className="flex h-9 w-full overflow-hidden rounded-xl border-2 border-hueso/20" role="list">
      {partes.filter((p) => p.valor > 0).map((p) => {
        const pct = (p.valor / total) * 100;
        return (
          <button key={p.clave} type="button" role="listitem" title={`${p.rotulo}: ${Math.round(pct)}%`}
            onClick={onParte ? () => onParte(p.clave) : undefined} disabled={!onParte}
            className={`tecla flex min-w-0 items-center justify-center overflow-hidden whitespace-nowrap px-1 text-[13px] font-bold text-white ${p.color}`}
            style={{ width: `${pct}%` }}>
            {pct >= 14 ? p.rotulo : pct >= 7 ? `${Math.round(pct)}%` : ''}
          </button>
        );
      })}
    </div>
  );
}

const COLOR_EMBUDO: Record<string, string> = {
  candidato: 'bg-cielo', borrador: 'bg-anil', mandada: 'bg-rosa', negociando: 'bg-ambar', ganada: 'bg-verde'
};
const ICONO_EMBUDO: Record<string, string> = { candidato: '○', borrador: '✎', mandada: '✉', negociando: '🤝', ganada: '✓' };
const COLOR_TRAMO: Record<string, string> = {
  mas60: 'bg-rojo-fuerte', de31a60: 'bg-rojo', hasta30: 'bg-ambar-fuerte', saldoVencido: 'bg-ambar', alDia: 'bg-verde-fuerte'
};
const CORTO_TRAMO: Record<string, string> = { mas60: '+60', de31a60: '31–60', hasta30: '≤30', saldoVencido: 'Saldo', alDia: 'Al día' };
const COLOR_ORIGEN: Record<string, string> = { shopify: 'bg-cielo-fuerte', mano: 'bg-anil-fuerte', cotizacion: 'bg-rosa-fuerte' };
const ICONO_ORIGEN: Record<string, string> = { shopify: '🛒', mano: '✍', cotizacion: '🤝' };

export default function EstadisticasGerencia() {
  const [modo, setModo] = useState<ModoTablero>('mes');
  const [ancla, setAncla] = useState<Fecha | ''>('');
  const [t, setT] = useState<TableroGerencia | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let vivo = true;
    setCargando(true);
    const q = new URLSearchParams({ modo });
    if (ancla) q.set('ancla', ancla);
    fetch(`/api/gerencia?${q}`).then(async (r) => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error(j.error || 'No se pudieron leer las estadísticas.');
      if (vivo) { setT(j.tablero ?? null); setError(''); }
    }).catch((e) => vivo && setError((e as Error).message)).finally(() => vivo && setCargando(false));
    return () => { vivo = false; };
  }, [modo, ancla]);

  if (!t) return <p className={`p-3 text-[15px] ${error ? 'text-rojo-texto' : 'text-hueso/65'}`}>{error || 'Cargando las estadísticas…'}</p>;

  const contra = contraDe(modo, t);
  const mesLista = modo === 'mes' ? t.rango.desde.slice(0, 7) : 'todo';
  const v = t.ventas;
  const maxEmbudo = Math.max(1, ...v.embudo.map((e) => e.n));
  const maxRank = Math.max(1, ...t.ranking.map((r) => r.ganado.monto));
  const r = t.reservas;
  const finde = r.finde.dias.map(enCorto).join(' y ');
  const totalOrigen = r.origen.reduce((s, o) => s + o.personas, 0);

  return (
    <div className={`space-y-3 transition-opacity ${cargando ? 'opacity-60' : ''}`} data-estadisticas-gerencia>
      <ElegirPeriodo modos={MODOS} modo={modo} onModo={(m) => { setModo(m as ModoTablero); setAncla(''); }}
        titulo={tituloDe(modo, t)} onMover={(n) => setAncla(moverAncla(modo, t.rango.desde, n))} />
      {error && <p className="text-[15px] text-rojo-texto">{error}</p>}

      <div className="grid gap-3 lg:grid-cols-12">
        {/* ── 💰 Ventas ─────────────────────────────────────────────── */}
        <Bloque tono="rosa" icono="💰" titulo="Ventas" nota="con IVA" ancho="lg:col-span-7">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div className="col-span-2 sm:col-span-1">
              <Tarjeta que="Ganado" ayuda="gerenciaVendido" valor={enPesos(v.vendido.monto)}
                nota={`${v.vendido.n} ${v.vendido.n === 1 ? 'ganada' : 'ganadas'} · eventos ${enCortoPesos(v.eventos.monto)}`}
                cambio={cambioDe(v.vendido.monto, v.vendidoAntes)} contra={contra}
                tono="border-verde-fuerte/50 bg-verde/[0.08] text-verde-texto" onClick={ir(`/presupuestos?lista=ganadas&periodo=${mesLista}`)} />
            </div>
            <Tarjeta que="Cotizado" ayuda="gerenciaCotizado" valor={enCortoPesos(v.cotizado.monto)}
              nota={`${v.cotizado.n} ${v.cotizado.n === 1 ? 'cotización' : 'cotizaciones'}`}
              tono="border-hueso/30 bg-panel" onClick={ir(`/presupuestos?lista=mandadas&periodo=${mesLista}`)} />
            <Tarjeta que="Tasa de cierre" ayuda="gerenciaTasa" valor={v.tasa == null ? '—' : `${v.tasa}%`}
              cambio={cambioDe(v.tasa, v.tasaAntes, true)} contra={contra}
              tono="border-rosa-fuerte/40 bg-rosa/[0.07] text-rosa-texto" onClick={ir(`/presupuestos?lista=todas&periodo=${mesLista}`)} />
          </div>
          <div>
            <p className="mb-1 flex items-center gap-1 text-[13px] font-extrabold uppercase tracking-wide text-hueso/70">
              En carrera hoy · ganadas del periodo <AyudaCorta tema="gerenciaEmbudo" />
            </p>
            <ul className="space-y-1.5" data-embudo>
              {v.embudo.map((e) => (
                <li key={e.clave}>
                  <button type="button" onClick={ir(e.clave === 'ganada' ? `/presupuestos?lista=ganadas&periodo=${mesLista}` : '/presupuestos?lista=enCarrera&periodo=todo')}
                    className="tecla flex min-h-[36px] w-full items-center gap-2 rounded-lg px-1 text-left text-[14px] font-semibold">
                    <span className="w-[7.5rem] shrink-0 whitespace-nowrap sm:w-[8.5rem]"><span aria-hidden>{ICONO_EMBUDO[e.clave]}</span> {e.nombre}</span>
                    <Tira pct={(e.n / maxEmbudo) * 100} color={COLOR_EMBUDO[e.clave]} />
                    <span className="w-8 shrink-0 text-right text-[16px] font-extrabold tabular-nums">{e.n}</span>
                    <span className="hidden w-[4.8rem] shrink-0 text-right text-[13px] tabular-nums text-hueso/70 sm:block">{enCortoPesos(e.monto)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <a href="/presupuestos?lista=enCarrera&periodo=todo" className="boton inline-flex min-h-[40px] items-center border-rosa-fuerte/70 text-rosa-texto max-sm:w-full max-sm:justify-center">
            Abrir la Lista de cotizaciones →
          </a>
        </Bloque>

        {/* ── 🏆 Por vendedor · ⏳ Por cobrar ──────────────────────── */}
        <Bloque tono="ambar" icono="🏆" titulo="Por vendedor · Por cobrar" ancho="lg:col-span-5">
          <div>
            <p className="mb-1 flex items-center gap-1 text-[13px] font-extrabold uppercase tracking-wide text-hueso/70">
              Ganado en el periodo <AyudaCorta tema="listaRanking" />
            </p>
            {t.ranking.length ? (
              <ol className="space-y-1.5" data-ranking-gerencia>
                {t.ranking.map((f, i) => (
                  <li key={f.vendedor} className="flex min-h-[36px] items-center gap-2 text-[14px] font-semibold">
                    <span aria-hidden className="w-6 shrink-0 text-center text-[17px]">{['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`}</span>
                    <span className="w-[6.5rem] shrink-0 break-words leading-tight">{f.vendedor}</span>
                    <Tira pct={(f.ganado.monto / maxRank) * 100} color={i === 0 ? 'bg-rosa-fuerte' : 'bg-rosa'} />
                    <span className="w-[4.8rem] shrink-0 text-right font-extrabold tabular-nums">{enCortoPesos(f.ganado.monto)}</span>
                  </li>
                ))}
              </ol>
            ) : <p className="text-[14px] text-hueso/65">Nadie ganó en este periodo.</p>}
          </div>
          <Tarjeta que="Por cobrar hoy" ayuda="gerenciaPorCobrar" valor={enPesos(t.cobranza.total.monto)}
            nota={t.cobranza.atrasado.monto ? `${enPesos(t.cobranza.atrasado.monto)} atrasado · ${t.cobranza.atrasado.n} ${t.cobranza.atrasado.n === 1 ? 'evento' : 'eventos'}`
              : `${t.cobranza.total.n} ${t.cobranza.total.n === 1 ? 'ganada' : 'ganadas'} con saldo, todo al día`}
            tono={t.cobranza.atrasado.monto ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto'
              : t.cobranza.total.monto ? 'border-ambar-fuerte/50 bg-ambar/[0.07] text-ambar-texto' : 'border-hueso/20 bg-panel'}
            onClick={ir('/presupuestos?lista=porCobrar')} />
          <Apilada partes={TRAMOS_COBRO.map((x) => ({ clave: x.clave, rotulo: CORTO_TRAMO[x.clave], valor: t.cobranza.tramos[x.clave].monto, color: COLOR_TRAMO[x.clave] }))}
            onParte={() => ir('/presupuestos?lista=porCobrar')()} />
        </Bloque>

        {/* ── 🍽 Reservas y ocupación ───────────────────────────────── */}
        <Bloque tono="cielo" icono="🍽" titulo="Reservas y ocupación" ancho="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={ir('/reservas')} aria-label={`Este fin de semana: ${r.finde.pct ?? '—'}% de ocupación`}
              className="tecla grid size-[96px] shrink-0 place-items-center rounded-full"
              style={{ background: `conic-gradient(rgb(var(--cielo-fuerte)) 0 ${r.finde.pct ?? 0}%, rgb(var(--cielo) / 0.18) 0)` }}>
              <span className="grid size-[70px] place-items-center rounded-full bg-panel text-[22px] font-extrabold tabular-nums">{r.finde.pct == null ? '—' : `${r.finde.pct}%`}</span>
            </button>
            <div className="min-w-[10rem] flex-1">
              <Tarjeta que="Este fin de semana" ayuda="gerenciaFinde" valor={r.finde.cupo ? `${r.finde.personas} / ${r.finde.cupo}` : '—'}
                nota={r.finde.cupo ? `${finde} · ${Math.max(0, r.finde.cupo - r.finde.personas)} lugares libres` : `sin días abiertos · ${finde}`}
                tono="border-cielo-fuerte/40 bg-cielo/[0.06]" onClick={ir('/reservas')} />
            </div>
            <div className="min-w-[9rem] flex-1">
              <Tarjeta que="Ocupación" ayuda="gerenciaOcupacion" valor={r.ocupacion == null ? '—' : `${r.ocupacion}%`}
                nota={`${r.personas.toLocaleString('es-CL')} personas · ${r.reservasN} reservas`}
                cambio={cambioDe(r.ocupacion, r.ocupacionAntes, true)} contra={contra}
                tono="border-cielo-fuerte/40 bg-cielo/[0.06] text-cielo-texto" onClick={ir('/estadisticas')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Tarjeta que="No-show" ayuda="gerenciaNoShow" valor={r.noShow.pct == null ? '—' : `${r.noShow.pct}%`}
              nota={`${r.noShow.noVino} de ${r.noShow.marcadas} marcadas`}
              tono={r.noShow.pct && r.noShow.pct >= 10 ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto' : 'border-hueso/30 bg-panel'}
              onClick={ir('/estadisticas')} />
            <Tarjeta que="Gasto por persona" ayuda="gerenciaPorPersona" valor={r.porPersona == null ? '—' : enPesos(r.porPersona)}
              nota="lo vendido en el día ÷ personas" tono="border-hueso/30 bg-panel" onClick={ir('/estadisticas')} />
          </div>
          <div>
            <p className="mb-1 flex items-center gap-1 text-[13px] font-extrabold uppercase tracking-wide text-hueso/70">
              De dónde vienen <AyudaCorta tema="gerenciaOrigen" />
            </p>
            <Apilada partes={r.origen.map((o) => ({ clave: o.id, valor: o.personas, color: COLOR_ORIGEN[o.id] ?? 'bg-hueso/40',
              rotulo: `${ICONO_ORIGEN[o.id] ?? ''} ${totalOrigen ? Math.round((o.personas / totalOrigen) * 100) : 0}%` }))}
              onParte={() => ir('/estadisticas')()} />
            <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-hueso/75">
              {r.origen.map((o) => <span key={o.id}><i className={`mr-1 inline-block size-3 rounded-sm align-middle ${COLOR_ORIGEN[o.id] ?? 'bg-hueso/40'}`} />{ICONO_ORIGEN[o.id]} {o.nombre} · {o.personas.toLocaleString('es-CL')}</span>)}
            </p>
          </div>
        </Bloque>

        {/* ── 👥 Equipo · 💵 Caja ──────────────────────────────────── */}
        <Bloque tono="morado" icono="👥" titulo="Equipo · Caja" ancho="lg:col-span-5">
          <div className="grid grid-cols-2 gap-2">
            {t.equipo && (
              <>
                <Tarjeta que="Equipo / ventas" ayuda="gerenciaEquipo" valor={t.equipo.pct == null ? '—' : `${t.equipo.pct}%`}
                  nota={`${enCortoPesos(t.equipo.costo)} de ${enCortoPesos(t.equipo.ventas)}`}
                  cambio={cambioDe(t.equipo.pct, t.equipo.pctAntes, true)} bueno="baja" contra={contra}
                  tono="border-morado-fuerte/40 bg-morado/[0.07] text-morado-texto" onClick={ir('/estadisticas?vista=equipo')} />
                <Tarjeta que="Jornadas" ayuda="gerenciaJornadas" valor={t.equipo.jornadas.toLocaleString('es-CL')}
                  nota="personas que vinieron, día por día" tono="border-hueso/30 bg-panel" onClick={ir('/turnos')} />
                <Tarjeta que="Propinas" ayuda="gerenciaPropinas" valor={enCortoPesos(t.equipo.propinas)}
                  nota="repartidas en el periodo" tono="border-hueso/30 bg-panel" onClick={ir('/estadisticas?vista=equipo')} />
              </>
            )}
            <Tarjeta que="Días por cerrar" ayuda="gerenciaDiasPorCerrar" valor={String(t.caja.diasSinCerrar.length)}
              nota={t.caja.diasSinCerrar.length ? t.caja.diasSinCerrar.slice(0, 3).map(enCorto).join(' · ') + (t.caja.diasSinCerrar.length > 3 ? '…' : '') : 'todo cerrado'}
              tono={t.caja.diasSinCerrar.length ? 'border-ambar-fuerte/60 bg-ambar/[0.09] text-ambar-texto' : 'border-hueso/20 bg-panel'}
              onClick={ir('/turnos')} />
            {t.caja.porPagar && (
              <Tarjeta que="Por pagar al equipo" ayuda="gerenciaPorPagar" valor={enCortoPesos(t.caja.porPagar.monto)}
                nota={`${t.caja.porPagar.personas} ${t.caja.porPagar.personas === 1 ? 'persona' : 'personas'}, días cerrados`}
                tono={t.caja.porPagar.atrasado ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto' : 'border-verde-fuerte/40 bg-verde/[0.06] text-verde-texto'}
                onClick={ir('/informe')} />
            )}
            <Tarjeta que="Pagos por revisar" ayuda="gerenciaPorRevisar" valor={String(t.caja.porRevisar.n)}
              nota={t.caja.porRevisar.n ? enPesos(t.caja.porRevisar.monto) : 'nada pendiente'}
              tono={t.caja.porRevisar.n ? 'border-ambar-fuerte/50 bg-ambar/[0.07]' : 'border-hueso/20 bg-panel'}
              onClick={ir('/reservas?pendientes=1')} />
            {t.caja.cajaChica != null && (
              <Tarjeta que="Caja chica" ayuda="gerenciaCajaChica" valor={enPesos(t.caja.cajaChica)}
                nota="en la caja hoy" tono="border-hueso/30 bg-panel" onClick={ir('/caja')} />
            )}
          </div>
        </Bloque>

        {/* ── 📈 Resultado operacional ──────────────────────────────── */}
        <Bloque tono="anil" icono="📈" titulo="Resultado operacional · 12 meses" nota="lo que pasa por el panel" ancho="lg:col-span-12">
          {t.resultado ? <Resultado meses={t.resultado} /> : (
            <p className="text-[14px] text-hueso/65">Sin los datos del equipo no se puede armar el resultado.</p>
          )}
          <div className="flex flex-wrap gap-2" data-proximamente>
            <span className="rounded-full border-2 border-dashed border-anil-fuerte/60 px-3 py-1 text-[13px] font-semibold text-anil-texto">🔌 Chipax: insumos, arriendos y gastos · próximamente</span>
            <span className="rounded-full border-2 border-dashed border-anil-fuerte/60 px-3 py-1 text-[13px] font-semibold text-anil-texto">🔌 Mercado Pago: cobros conciliados · próximamente</span>
          </div>
        </Bloque>
      </div>
    </div>
  );
}

/** Las cuatro cifras del último mes y las doce barras. */
function Resultado({ meses }: { meses: MesResultado[] }) {
  const ultimo = meses[meses.length - 1];
  const antes = meses[meses.length - 2];
  const nombre = (m: string) => MESES_CORTOS[Number(m.slice(5, 7)) - 1] ?? m;
  const pctMargen = (x?: MesResultado) => x && x.ingresos ? Math.round((x.margen / x.ingresos) * 100) : null;
  const max = Math.max(1, ...meses.map((m) => m.ingresos));
  return (
    <>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Tarjeta que={`Ingresos ${nombre(ultimo.mes)}`} ayuda="gerenciaResultado" valor={enCortoPesos(ultimo.ingresos)}
          nota="reservas y eventos" tono="border-hueso/30 bg-panel" onClick={ir('/estadisticas')} />
        <Tarjeta que="Equipo y extras" ayuda="gerenciaResultado" valor={enCortoPesos(-ultimo.equipo)}
          nota="sueldos, sin la propina" tono="border-morado-fuerte/40 bg-morado/[0.06] text-morado-texto" onClick={ir('/informe')} />
        <Tarjeta que="Comisiones" ayuda="gerenciaResultado" valor={enCortoPesos(-ultimo.comisiones)}
          nota="vendedores y socios" tono="border-rosa-fuerte/40 bg-rosa/[0.06] text-rosa-texto" onClick={ir('/vendedores')} />
        <Tarjeta que="Margen" ayuda="gerenciaResultado" valor={enCortoPesos(ultimo.margen)}
          nota={pctMargen(ultimo) == null ? undefined : `${pctMargen(ultimo)}% de los ingresos`}
          cambio={cambioDe(pctMargen(ultimo), pctMargen(antes), true)} contra={antes ? nombre(antes.mes) : undefined}
          tono="border-anil-fuerte/60 bg-anil/[0.09] text-anil-texto" />
      </div>
      <div className="flex h-[150px] items-end gap-1 sm:gap-2" role="list" aria-label="Margen de los últimos doce meses" data-resultado>
        {meses.map((m, i) => {
          const alto = (m.ingresos / max) * 100;
          const costos = m.equipo + m.comisiones;
          const ult = i === meses.length - 1;
          return (
            <div key={m.mes} role="listitem" className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-0.5"
              title={`${mesEnPalabras(m.mes)}: ingresos ${enPesos(m.ingresos)} · equipo ${enPesos(m.equipo)} · comisiones ${enPesos(m.comisiones)} · margen ${enPesos(m.margen)}`}>
              <b className={`text-[13px] tabular-nums ${ult ? '' : 'max-sm:hidden'}`}>{m.ingresos ? (m.margen / 1_000_000).toLocaleString('es-CL', { maximumFractionDigits: 1 }) : ''}</b>
              <div className={`flex w-full flex-col overflow-hidden rounded-t-md ${ult ? 'ring-[3px] ring-anil-fuerte' : ''}`} style={{ height: `${Math.max(m.ingresos ? 3 : 0, alto)}%` }}>
                <div className={ult ? 'bg-anil-fuerte' : 'bg-anil/70'} style={{ flex: Math.max(0, m.margen) }} />
                <div className="bg-morado/60" style={{ flex: Math.max(0, costos) }} />
              </div>
              <small className={`text-[13px] ${ult ? 'font-extrabold text-anil-texto' : 'text-hueso/70'}`}>
                <span className="max-sm:hidden">{ult ? nombre(m.mes).toUpperCase() : nombre(m.mes)}</span>
                <span className="sm:hidden">{nombre(m.mes).charAt(0).toUpperCase()}</span>
              </small>
            </div>
          );
        })}
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-hueso/75">
        <span><i className="mr-1 inline-block size-3 rounded-sm bg-anil-fuerte align-middle" />Margen</span>
        <span><i className="mr-1 inline-block size-3 rounded-sm bg-morado/60 align-middle" />Equipo, extras y comisiones</span>
        <span>El número sobre cada barra: margen en millones</span>
      </p>
    </>
  );
}
