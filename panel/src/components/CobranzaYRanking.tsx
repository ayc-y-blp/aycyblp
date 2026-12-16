'use client';

/**
 * **Lo que falta cobrar según el atraso, y el ranking por vendedor**
 * (2026-12-16). Los eligió el cliente de lo que hace el panel de Varvacoa
 * (sus *Cobranzas* y su *ranking de cierre*), pasados por las reglas de
 * Brasas. Lógica en `lib/listaCotizaciones.ts` (`cobrosPorAtraso()`,
 * `rankingVendedores()`), pura y con pruebas. Van en Cotizaciones → *Lista*.
 *
 * - **`CobranzaPorAtraso`** sale al apretar la tarjeta *Por cobrar*: los cinco
 *   tramos —más de 60 días, 31 a 60 y hasta 30 desde el evento, el saldo
 *   vencido de un evento que no llega y lo que está al día—, cada uno una
 *   tecla que deja la lista en ese tramo; y, para quien ve el equipo, cuánto
 *   falta cobrar de cada vendedor, que se aprieta y lo elige en *De quién*.
 * - **`RankingVendedores`** va plegado, con lo importante en su fila: una fila
 *   por vendedor con lo mandado, lo ganado y la tasa del periodo, y lo que
 *   falta cobrar a hoy. Tocar un vendedor lo elige.
 *
 * Los montos van **con IVA**, como el total de cada cotización, y lo dicen
 * (lo decidió el cliente: *"Con IVA, dicho al lado"*). Nada depende solo del
 * color: cada barra lleva su monto y su nombre al lado.
 */
import { useState } from 'react';
import AyudaCorta from './AyudaCorta';
import BloquePlegable, { EnUnaLinea } from './BloquePlegable';
import { BandaGrupo, marcoGrupo } from './TarjetaLista';
import { enPesos } from '@/lib/ocupacion';
import { TRAMOS_COBRO, type CobroPorAtraso, type FilaRanking, type TramoCobro } from '@/lib/listaCotizaciones';

/** El color de la barra de cada tramo: de celeste (al día) a rojo (más de 60). */
const BARRA: Record<TramoCobro, string> = {
  alDia: 'bg-cielo-fuerte', saldoVencido: 'bg-ambar', hasta30: 'bg-ambar-fuerte', de31a60: 'bg-rojo', mas60: 'bg-rojo-fuerte'
};
const MONTO: Record<TramoCobro, string> = {
  alDia: 'text-hueso', saldoVencido: 'text-ambar-texto', hasta30: 'text-ambar-texto', de31a60: 'text-rojo-texto', mas60: 'text-rojo-texto'
};

const cuantas = (n: number) => `${n} ${n === 1 ? 'ganada' : 'ganadas'}`;

export function CobranzaPorAtraso({ d, tramo, onTramo, porVendedor, onVendedor }: {
  d: CobroPorAtraso;
  tramo: TramoCobro | '';
  onTramo: (t: TramoCobro | '') => void;
  /** Si se muestra la columna *Por vendedor* (quien ve el equipo, sin un vendedor elegido). */
  porVendedor: boolean;
  onVendedor: (v: string) => void;
}) {
  const mayor = Math.max(1, ...TRAMOS_COBRO.map((t) => d.tramos[t.clave].monto));
  const mayorV = Math.max(1, ...d.vendedores.map((v) => v.monto));
  return (
    <section className={`${marcoGrupo('ambar')} overflow-hidden`} aria-label="Por cobrar según el atraso">
      <BandaGrupo tono="ambar" icono="⏳" titulo="Por cobrar según el atraso" cuantos={d.total.n}>
        <AyudaCorta tema="listaCobranza" />
      </BandaGrupo>
      <div className={`grid gap-3 p-3 ${porVendedor && d.vendedores.length ? 'lg:grid-cols-2' : ''}`}>
        <div>
          <p className="mb-1.5 text-[13px] font-bold uppercase tracking-wide text-hueso/70">
            Según el atraso · <span className="normal-case tracking-normal">{enPesos(d.atrasado.monto)} atrasado de {enPesos(d.total.monto)} con IVA</span>
          </p>
          <ul className="space-y-1.5" data-columnas="cobranza tramos">
            {TRAMOS_COBRO.map((t) => {
              const x = d.tramos[t.clave];
              const elegido = tramo === t.clave;
              return (
                <li key={t.clave}>
                  <button type="button" onClick={() => onTramo(elegido ? '' : t.clave)} aria-pressed={elegido}
                    disabled={!x.n && !elegido}
                    className={`grid min-h-[44px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-lg border-2 px-3 py-1.5
                                text-left transition-colors disabled:opacity-60 lg:grid-cols-[11rem_minmax(0,1fr)_7.5rem_5.5rem] ${elegido
                      ? 'border-oro bg-oro/15 ring-2 ring-oro'
                      : 'border-hueso/30 bg-panel [@media(hover:hover)]:hover:border-oro'}`}>
                    <span className="min-w-0" data-columna="tramo">
                      <b className="block text-[15px] leading-tight">{elegido && '✓ '}{t.rotulo}</b>
                      <span className="block text-[13px] leading-tight text-hueso/65">{t.nota}</span>
                    </span>
                    <span className="col-span-2 row-start-2 h-3 overflow-hidden rounded-full bg-hueso/10 lg:col-span-1 lg:row-start-auto" aria-hidden>
                      <span className={`block h-full rounded-full ${BARRA[t.clave]}`} style={{ width: `${(x.monto / mayor) * 100}%` }} />
                    </span>
                    <span className={`text-right text-[15px] font-bold tabular-nums ${x.monto ? MONTO[t.clave] : 'text-hueso/50'}`} data-columna="monto">
                      {enPesos(x.monto)}
                    </span>
                    <span className="hidden text-right text-[13px] tabular-nums text-hueso/65 lg:block" data-columna="cuantas">{cuantas(x.n)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {porVendedor && d.vendedores.length > 0 && (
          <div>
            <p className="mb-1.5 text-[13px] font-bold uppercase tracking-wide text-hueso/70">Por vendedor · <span className="normal-case tracking-normal">toca uno para ver lo suyo</span></p>
            <ul className="space-y-1.5" data-columnas="cobranza vendedores">
              {d.vendedores.map((v) => (
                <li key={v.vendedor}>
                  <button type="button" onClick={() => onVendedor(v.vendedor)}
                    className="grid min-h-[44px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-lg border-2 border-hueso/30
                               bg-panel px-3 py-1.5 text-left transition-colors [@media(hover:hover)]:hover:border-oro lg:grid-cols-[14rem_minmax(0,1fr)_7.5rem]">
                    <span className="min-w-0" data-columna="vendedor">
                      <b className="block text-[15px] leading-tight">👤 {v.vendedor}</b>
                      <span className={`block text-[13px] leading-tight ${v.atrasado ? 'font-semibold text-rojo-texto' : 'text-hueso/65'}`}>
                        {v.atrasado ? `${enPesos(v.atrasado)} atrasado` : 'nada atrasado'} · {cuantas(v.n)}
                      </span>
                    </span>
                    {/* La barra en dos tramos: lo atrasado y lo al día. */}
                    <span className="col-span-2 row-start-2 flex h-3 overflow-hidden rounded-full bg-hueso/10 lg:col-span-1 lg:row-start-auto" aria-hidden>
                      <span className="block h-full bg-rojo-fuerte" style={{ width: `${(v.atrasado / mayorV) * 100}%` }} />
                      <span className="block h-full bg-cielo-fuerte" style={{ width: `${((v.monto - v.atrasado) / mayorV) * 100}%` }} />
                    </span>
                    <span className="text-right text-[15px] font-bold tabular-nums" data-columna="monto">{enPesos(v.monto)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

const pct = (n: number | null) => (n == null ? '—' : `${n}%`);

export function RankingVendedores({ filas, periodo, onVendedor }: {
  filas: FilaRanking[];
  /** El periodo que se mira, en palabras: *Lo que viene*, *diciembre de 2026*. */
  periodo: string;
  onVendedor: (v: string) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const primero = filas[0];
  const masTasa = [...filas].filter((f) => f.tasa != null && f.ganado.n + f.perdidas >= 2)
    .sort((a, b) => (b.tasa ?? 0) - (a.tasa ?? 0))[0];
  return (
    <BloquePlegable tono="morado" icono="🏆" titulo="Por vendedor" cuantos={filas.length} abierto={abierto} onCambio={setAbierto}
      lugarAccion={false}
      resumen={<EnUnaLinea partes={[
        primero && primero.ganado.monto > 0 && <span key="g">Más ganado: <b>{primero.vendedor}</b> {enPesos(primero.ganado.monto)}</span>,
        masTasa && <span key="t">Mejor tasa: <b>{masTasa.vendedor}</b> {pct(masTasa.tasa)}</span>,
        <span key="p" className="text-hueso/65">{periodo}</span>
      ]} />}>
      <div className="p-3">
        <p className="mb-2 flex flex-wrap items-center gap-1.5 text-[13px] text-hueso/70">
          <span>Cotizado, ganado y tasa de <b>{periodo.toLowerCase()}</b>; lo por cobrar, a hoy. Montos con IVA. Toca un vendedor para ver lo suyo.</span>
          <AyudaCorta tema="listaRanking" />
        </p>
        {/* En el computador, una tabla con cada dato en su columna; en el
            celular, una tarjeta por vendedor con los cuatro números de a dos. */}
        <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_9rem_9rem_6rem_10rem] gap-x-3 px-3 pb-1 text-[13px] font-bold uppercase
                        tracking-wide text-hueso/65 lg:grid" aria-hidden>
          <span>#</span><span>Vendedor</span><span className="text-right">Cotizado</span><span className="text-right">Ganado</span>
          <span className="text-right">Tasa</span><span className="text-right">Por cobrar</span>
        </div>
        <ol className="space-y-1.5" data-columnas="ranking">
          {filas.map((f, i) => (
            <li key={f.vendedor}>
              <button type="button" onClick={() => onVendedor(f.vendedor)}
                className="grid min-h-[44px] w-full grid-cols-2 items-center gap-x-3 gap-y-1 rounded-lg border-2 border-hueso/30 bg-panel px-3 py-1.5
                           text-left transition-colors [@media(hover:hover)]:hover:border-oro lg:grid-cols-[2.5rem_minmax(0,1fr)_9rem_9rem_6rem_10rem]">
                <span className="col-span-2 flex items-baseline gap-2 lg:contents">
                  <span className="text-[15px] font-bold tabular-nums text-morado-texto" data-columna="puesto">{i + 1}.</span>
                  <b className="min-w-0 text-[15px] leading-tight" data-columna="vendedor">👤 {f.vendedor}</b>
                </span>
                <Dato rotulo="Cotizado" valor={enPesos(f.cotizado.monto)} nota={`${f.cotizado.n} ${f.cotizado.n === 1 ? 'mandada' : 'mandadas'}`} columna="cotizado" />
                <Dato rotulo="Ganado" valor={enPesos(f.ganado.monto)} nota={`${f.ganado.n} ${f.ganado.n === 1 ? 'evento' : 'eventos'}`}
                  columna="ganado" tono="text-verde-texto" />
                <Dato rotulo="Tasa" valor={pct(f.tasa)} nota={`${f.perdidas} ${f.perdidas === 1 ? 'perdida' : 'perdidas'}`} columna="tasa" />
                <Dato rotulo="Por cobrar" valor={enPesos(f.porCobrar)} columna="porCobrar"
                  nota={f.atrasado ? `${enPesos(f.atrasado)} atrasado` : 'nada atrasado'} notaTono={f.atrasado ? 'font-semibold text-rojo-texto' : ''} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </BloquePlegable>
  );
}

/** Un número del ranking: en el celular con su rótulo arriba; en el computador, en su columna. */
function Dato({ rotulo, valor, nota, columna, tono = '', notaTono = '' }: {
  rotulo: string; valor: string; nota: string; columna: string; tono?: string; notaTono?: string;
}) {
  return (
    <span className="min-w-0 lg:text-right" data-columna={columna}>
      <span className="block text-[13px] font-semibold uppercase tracking-wide text-hueso/60 lg:hidden">{rotulo}</span>
      <span className={`block text-[15px] font-bold tabular-nums ${tono}`}>{valor}</span>
      <span className={`block text-[13px] leading-tight text-hueso/65 ${notaTono}`}>{nota}</span>
    </span>
  );
}
