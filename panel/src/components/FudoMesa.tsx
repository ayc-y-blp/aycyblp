'use client';

/**
 * **La venta de Fudo de esta mesa** (2026-12-01, `lib/fudoVentas.ts`), dentro
 * de *La mesa* (`MesaReserva`), en la página del día y en la Recepción.
 *
 * - **Lo que pasó en Fudo**: la mesa, si sigue abierta, el total, lo pagado por
 *   medio y la propina. *Usar como valor final* lo pasa al valor final, que se
 *   guarda con su botón de siempre.
 * - ***📤 Cargar en Fudo***: con la mesa abierta en Fudo, carga los menús de la
 *   reserva con su precio. Primero muestra la lista de lo que va a cargar y se
 *   confirma: va a la cuenta del cliente. En una versión de prueba solo la
 *   muestra.
 *
 * **Sin Fudo conectado no dibuja nada**. Las ventas del día se piden una vez
 * para todas las mesas abiertas de la pantalla (`ventasDe()`), y se vuelven a
 * pedir con ↻.
 */
import { useEffect, useRef, useState } from 'react';
import AyudaCorta from './AyudaCorta';
import { avisar } from './AvisoFlotante';
import { ventasDeLaReserva, resumenVenta, resumenVentas, textoDescuentos, idsElegidos, horaDeVenta, type VentaFudo, type ResumenVenta, type VariasVentas } from '@/lib/fudoVentas';
import { FichaTitulo } from './TarjetaLista';
import { cobroDesdeFudo, ICONO_MEDIO, type PagoLocal } from '@/lib/cobroLocal';

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

interface DelDia { encendido: boolean; escribe?: boolean; ventas?: VentaFudo[]; error?: string }

/** Las ventas del día, una sola petición para todas las mesas de la pantalla. 30 segundos de memoria. */
const memoria = new Map<string, { cuando: number; promesa: Promise<DelDia> }>();
function ventasDe(fecha: string, otraVez = false): Promise<DelDia> {
  const m = memoria.get(fecha);
  if (m && !otraVez && Date.now() - m.cuando < 30_000) return m.promesa;
  const promesa = fetch(`/api/fudo/dia?fecha=${fecha}`).then((r) => r.json()).catch(() => ({ encendido: true, error: 'No se pudo leer Fudo.' }));
  memoria.set(fecha, { cuando: Date.now(), promesa });
  return promesa;
}

interface Plan {
  venta: ResumenVenta; avisos: string[]; faltan: string[]; prueba: boolean; total: number;
  items: { nombre: string; cantidad: number; precio: number }[];
}

export default function FudoMesa({ fecha, fila, id, numeroMesa, valorFinal, editable, puedeValor, onUsarTotal, onGuardado, faltaCon, onTomar, onVenta, ventasFudo, ventasDeOtras, sinCargar = false }: {
  /** Unas unidas (2026-12-26): cargar los menús va reserva por reserva, no desde acá. */
  sinCargar?: boolean;
  fecha: string; fila: number; id?: string; numeroMesa?: string; valorFinal?: number | null;
  /**
   * **Las ventas de Fudo elegidas para esta reserva** (2026-12-20): con una
   * mesa que tuvo varias ventas ese día, cuáles van. `ventasDeOtras`, las que
   * ya eligió otra reserva del día.
   */
  ventasFudo?: string;
  ventasDeOtras?: Record<string, { id: string; nombre: string }>;
  /** Si esta cuenta, a esta hora, puede tocar la mesa: cargar y usar el total. */
  editable: boolean;
  /** Si el valor final se puede cambiar (no se cobró todavía). */
  puedeValor: boolean;
  onUsarTotal: (total: number) => void;
  /**
   * **Tomar todo lo de Fudo** (2026-12-07, lo eligió el cliente: *un botón
   * toma todo*). `faltaCon(total)` dice cuánto faltaría por cobrar con ese
   * valor final; `onTomar` deja el valor final y el cobro con los medios de
   * Fudo. Solo para quien cobra la mesa; sin ellos, el botón de siempre.
   */
  faltaCon?: (total: number) => number;
  onTomar?: (total: number, cobro: { lista: PagoLocal[]; directo: boolean }) => void;
  /** La venta leída, para que el cobro de la mesa diga la propina. */
  onVenta?: (v: ResumenVenta | null) => void;
  onGuardado: () => void;
}) {
  const [dia, setDia] = useState<DelDia | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [ocupado, setOcupado] = useState(false);
  // Lo recién guardado, mientras la pantalla vuelve a leer la reserva.
  const [elegidasAca, setElegidasAca] = useState<string | null>(null);
  // La lista para elegir, abierta: las ventas marcadas.
  const [eligiendo, setEligiendo] = useState<Set<string> | null>(null);
  const abrirAlTraer = useRef(false);
  useEffect(() => { setElegidasAca(null); }, [ventasFudo]);

  useEffect(() => { let vivo = true; void ventasDe(fecha).then((d) => vivo && setDia(d)); return () => { vivo = false; }; }, [fecha]);
  const traer = () => { setPlan(null); setEligiendo(null); abrirAlTraer.current = true; void ventasDe(fecha, true).then(setDia); };
  const tomadas = new Map(Object.entries(ventasDeOtras ?? {}).filter(([, r]) => r.id !== id).map(([v, r]) => [v, r.nombre]));
  // **Una reserva puede tener varias mesas** (2026-12-01): su venta es la suma
  // de las ventas de cada una; la que no tiene venta se dice con su porqué.
  // **Y una mesa puede tener varias ventas ese día** (2026-12-20): van las
  // elegidas, o la de siempre.
  const elegidasAhora = elegidasAca ?? ventasFudo ?? '';
  const encontrada = dia?.ventas ? ventasDeLaReserva(numeroMesa, dia.ventas, { elegidas: elegidasAhora, tomadas }) : null;
  const varias: VariasVentas[] = encontrada?.varias ?? [];
  const porElegir = varias.filter((g) => !g.elegidas);
  const puedeElegir = editable && varias.length > 0;
  const abrirLista = () => setEligiendo(new Set(encontrada?.ventas.filter((v) => varias.some((g) => g.ventas.includes(v))).map((v) => v.id) ?? []));
  // Al apretar ↻ Traer de Fudo, si hay que elegir, pregunta (lo pidió el cliente).
  useEffect(() => {
    if (!abrirAlTraer.current || !dia) return;
    abrirAlTraer.current = false;
    if (puedeElegir && porElegir.length) abrirLista();
  }, [dia]); // eslint-disable-line react-hooks/exhaustive-deps
  const sinMesa = !encontrada || encontrada.faltan.some((f) => f.motivo === 'mesa');
  const partes = encontrada?.ventas.map((x) => resumenVenta(x, id)) ?? [];
  const v = partes.length ? resumenVentas(encontrada!.ventas, id) : null;
  const faltan = sinMesa ? [] : encontrada!.faltan;
  const huella = v ? `${v.aNombreDe}|${textoDescuentos(v.descuentos)}|${v.total}|${v.propina}|${v.abierta}|${v.pagos.map((p) => p.medio + p.monto).join(',')}` : '';
  useEffect(() => { onVenta?.(v); }, [huella]); // eslint-disable-line react-hooks/exhaustive-deps
  // Cerrada y pagada en Fudo, y acá todavía falta cobrarla: un botón toma todo.
  const cobro = v && faltaCon && onTomar && puedeValor && !v.abierta && v.falta === 0 && v.total > 0
    ? cobroDesdeFudo(v, faltaCon(v.total)) : null;
  // Con ventas por elegir, primero se eligen: tomar una sola sería cobrar de menos.
  const tomar = !porElegir.length && cobro && cobro.lista.length > 0 && faltaCon!(v!.total) > 0 ? cobro : null;

  if (!dia?.encendido) return null;

  async function guardarElegidas(ids: string[]) {
    setOcupado(true);
    try {
      const res = await fetch('/api/fudo/elegir', {
        method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fila, id, ventas: ids })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); return; }
      setElegidasAca(String(d.ventasFudo ?? ''));
      setEligiendo(null);
      avisar(ids.length ? `${ids.length === 1 ? 'Una venta' : `${ids.length} ventas`} de Fudo para esta reserva` : 'Vuelve a la venta de siempre');
      onGuardado();
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setOcupado(false);
    }
  }

  async function cargar(confirmar: boolean) {
    setOcupado(true);
    try {
      const res = await fetch('/api/fudo/cargar', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fila, id, confirmar })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.error) { avisar(d.error || 'No se pudo cargar en Fudo.', 'atencion'); return; }
      if (d.cargado) {
        avisar(`Cargada en Fudo: ${d.items.length} ${d.items.length === 1 ? 'ítem' : 'ítems'}`);
        setPlan(null); traer(); onGuardado();
      } else setPlan(d as Plan);
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div data-fudo className="mt-2 rounded-xl border-2 border-cafe-fuerte/60 bg-panel p-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="flex items-center gap-1.5">
          <FichaTitulo tono="cafe" icono="🧾">La venta en Fudo</FichaTitulo><AyudaCorta tema="fudoMesa" />
        </p>
        {dia.error ? <span className="text-[14px] font-semibold text-rojo-texto">{dia.error}</span>
          : sinMesa ? <span className="text-[14px] text-hueso/65">Elige la mesa para traer su venta.</span>
          : v && (
            <span className="text-[15px]">
              <b>{v.mesa}</b>{partes.length === 1 && <> · {v.abierta ? 'abierta' : 'cerrada'}</>} · <b>{pesos(v.total)}</b>
              {v.pagado > 0 && <> · pagado {v.pagos.map((p) => `${p.medio} ${pesos(p.monto)}`).join(', ')}</>}
              {v.falta > 0 && v.pagado > 0 && <> · falta {pesos(v.falta)}</>}
              {v.propina > 0 && <> · propina {pesos(v.propina)}</>}
              {v.descuentos.length > 0 && <span data-descuento-fudo className="font-semibold text-ambar-texto"> · 🏷{'\u00a0'}descuento en Fudo {textoDescuentos(v.descuentos)}</span>}
              {v.aNombreDe && <span data-nombre-fudo className="text-hueso/80"> · 👤{'\u00a0'}a nombre de {v.aNombreDe}</span>}
              {v.garzon && <span className="text-hueso/80"> · atiende {v.garzon}</span>}
              {v.cargados > 0 && <span className="text-verde-texto"> · ✓ cargada desde el panel</span>}
            </span>
          )}
        {!dia.error && faltan.map((f) => (
          <span key={f.mesa} className="text-[14px] text-hueso/65">{f.motivo === 'ambigua'
            ? `Hay más de un salón con la mesa ${f.mesa}: elige la del salón.`
            : `Sin venta para la mesa ${f.mesa} este día.`}</span>
        ))}
      </div>
      {partes.length > 1 && (
        <p className="mt-1 text-[14px] text-hueso/80">
          {encontrada!.ventas.map((x, i) => {
            const p = partes[i];
            // Con la misma mesa varias veces, la hora dice cuál es (2026-12-20).
            const quien = partes.every((y) => y.mesa === p.mesa) ? horaDeVenta(x.creada)
              : partes.filter((y) => y.mesa === p.mesa).length > 1 ? `${p.mesa} ${horaDeVenta(x.creada)}` : p.mesa;
            return `${quien} ${pesos(p.total)} · ${p.abierta ? 'abierta' : 'cerrada'}`;
          }).join('  ·  ')}
        </p>
      )}

      {!dia.error && !sinMesa && varias.length > 0 && !eligiendo && (
        <p data-varias-fudo className={`mt-1 text-[14px] font-semibold ${porElegir.length ? 'text-ambar-texto' : 'text-verde-texto'}`}>
          {porElegir.length
            ? porElegir.map((g) => `⚠ La mesa ${g.mesa} tiene ${g.ventas.length} ventas hoy: se cuenta 1.`).join(' ')
              + (editable ? ' Elige cuáles son de esta reserva.' : ' Que la encargada de turno elija cuáles van.')
            : `✓ ${encontrada!.ventas.length} ${encontrada!.ventas.length === 1 ? 'venta elegida' : 'ventas elegidas'} de la mesa ${varias.map((g) => g.mesa).join(', ')}`}
        </p>
      )}

      {eligiendo && (
        <ElegirVentas varias={varias} marcadas={eligiendo} tomadas={tomadas} ocupado={ocupado} hayElegidas={idsElegidos(elegidasAhora).length > 0}
          onCambio={setEligiendo} onGuardar={() => void guardarElegidas([...eligiendo])}
          onDeSiempre={() => void guardarElegidas([])} onVolver={() => setEligiendo(null)} />
      )}

      {!plan && !eligiendo && (
        <div className="mt-2 flex flex-wrap gap-2">
          {puedeElegir && (
            <button type="button" data-elegir-ventas
              className={`boton min-h-[44px] !font-semibold ${porElegir.length ? '!border-ambar-fuerte text-ambar-texto' : ''}`}
              onClick={abrirLista}>
              {porElegir.length ? `🧾 Elegir las ventas (${varias.reduce((n, g) => n + g.ventas.length, 0)})…` : '✎ Cambiar las ventas'}
            </button>
          )}
          {editable && !sinCargar && v && v.abierta && v.cargados === 0 && (
            <button type="button" disabled={ocupado} className="boton min-h-[44px] !font-semibold" onClick={() => void cargar(false)}>
              {ocupado ? 'Mirando…' : '📤 Cargar la reserva en Fudo…'}
            </button>
          )}
          {editable && tomar && (
            <button type="button" data-tomar-fudo
              className="boton min-h-[48px] min-w-0 flex-1 basis-full !whitespace-normal !border-verde-fuerte bg-verde-fuerte py-1.5 text-left !text-[16px] !font-bold leading-tight text-tinta sm:basis-0"
              onClick={() => onTomar!(v!.total, tomar)}>
              ✓ Usar lo de Fudo · {pesos(v!.total)} · {tomar.lista.map((p) => `${ICONO_MEDIO[p.medio]} ${p.medio}${tomar.lista.length > 1 || p.monto !== v!.total ? ` ${pesos(p.monto)}` : ''}`).join(' + ')}
            </button>
          )}
          {editable && !tomar && !porElegir.length && v && puedeValor && v.total > 0 && v.total !== valorFinal && (
            <button type="button" className="boton min-h-[44px] min-w-0 !whitespace-normal !font-semibold max-sm:basis-full" onClick={() => onUsarTotal(v.total)}>
              🧾 Usar {pesos(v.total)} como valor final
            </button>
          )}
          <button type="button" className="boton ml-auto min-h-[44px] px-3" aria-label="Volver a traer de Fudo"
            onClick={traer}>↻ Traer de Fudo</button>
        </div>
      )}

      {plan && (
        <div className="mt-2 space-y-1.5 rounded-xl border-2 border-oro/60 p-2.5">
          <p className="text-[15px] font-semibold">Se carga en {plan.venta.mesa}:</p>
          <ul className="text-[15px]">
            {plan.items.map((i) => (
              <li key={i.nombre}>{i.cantidad} × {i.nombre} a {i.precio > 0 ? pesos(i.precio) : '$0'}</li>
            ))}
          </ul>
          <p className="text-[15px] font-bold">Suma {pesos(plan.total)}</p>
          {plan.avisos.map((a) => <p key={a} className="text-[14px] font-semibold text-ambar-texto">⚠ {a}</p>)}
          {plan.faltan.length > 0 && (
            <p className="text-[14px] font-semibold text-rojo-texto">
              No están en Fudo con ese nombre: {plan.faltan.join(', ')}. Escribe su nombre de Fudo en Productos, en «En Fudo».
            </p>
          )}
          {plan.prueba && (
            <p className="text-[14px] font-semibold text-cielo-texto">Versión de prueba: se muestra, pero no se carga en Fudo.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {!plan.prueba && !plan.faltan.length && (
              <button type="button" disabled={ocupado}
                className="boton min-h-[48px] flex-1 !border-verde-fuerte bg-verde-fuerte !text-[16px] !font-bold text-tinta disabled:opacity-40"
                onClick={() => void cargar(true)}>
                {ocupado ? 'Cargando…' : `✓ Cargar en Fudo · ${pesos(plan.total)}`}
              </button>
            )}
            <button type="button" className="boton min-h-[48px]" onClick={() => setPlan(null)}>Volver</button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * **¿Cuáles de estas ventas son de esta reserva?** (2026-12-20): las ventas de
 * su mesa ese día, de la más antigua a la última, cada una con su casilla. La
 * que ya eligió otra reserva lo dice; se puede marcar igual.
 */
function ElegirVentas({ varias, marcadas, tomadas, ocupado, hayElegidas, onCambio, onGuardar, onDeSiempre, onVolver }: {
  varias: VariasVentas[]; marcadas: Set<string>; tomadas: Map<string, string>; ocupado: boolean; hayElegidas: boolean;
  onCambio: (s: Set<string>) => void; onGuardar: () => void; onDeSiempre: () => void; onVolver: () => void;
}) {
  const todas = varias.flatMap((g) => g.ventas);
  const elegidas = todas.filter((v) => marcadas.has(v.id));
  const suma = elegidas.reduce((n, v) => n + v.total, 0);
  const cambiar = (vid: string) => {
    const n = new Set(marcadas);
    if (n.has(vid)) n.delete(vid); else n.add(vid);
    onCambio(n);
  };
  const libres = todas.filter((v) => !tomadas.has(v.id)).map((v) => v.id);
  return (
    <div data-elegir-fudo className="mt-2 space-y-2 rounded-xl border-2 border-ambar-fuerte/70 p-2.5">
      {varias.map((g) => (
        <div key={g.mesa}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[15px] font-bold">Mesa {g.mesa} · {g.ventas.length} ventas hoy: ¿cuáles son de esta reserva?</p>
            {libres.length > 1 && (
              <button type="button" className="boton min-h-[36px] px-3 !text-[14px]"
                onClick={() => onCambio(new Set([...marcadas, ...g.ventas.filter((v) => !tomadas.has(v.id)).map((v) => v.id)]))}>
                Marcar todas las libres
              </button>
            )}
          </div>
          <ul data-columnas={`ventas-fudo-${g.mesa}`} className="mt-1.5 space-y-1">
            {g.ventas.map((v) => {
              const r = resumenVenta(v);
              const si = marcadas.has(v.id);
              const deOtra = tomadas.get(v.id);
              return (
                <li key={v.id}>
                  <button type="button" role="checkbox" aria-checked={si} onClick={() => cambiar(v.id)}
                    className={`grid min-h-[44px] w-full grid-cols-[32px_52px_96px_1fr] items-center gap-x-2 gap-y-0.5 rounded-lg border-2 px-2 py-1 text-left
                      ${si ? 'border-verde-fuerte bg-verde/[0.12]' : 'border-hueso/30 bg-panel'}`}>
                    <span aria-hidden className={`flex h-7 w-7 items-center justify-center rounded-md border-2 text-[16px] font-bold
                      ${si ? 'border-verde-fuerte bg-verde-fuerte text-tinta' : 'border-hueso/50'}`}>{si ? '✓' : ''}</span>
                    <span data-columna="hora" className="text-[15px] tabular-nums">{horaDeVenta(v.creada) || '—'}</span>
                    <span data-columna="total" className="text-right text-[15px] font-bold tabular-nums">{pesos(r.total)}</span>
                    <span className="text-[14px] text-hueso/80 max-sm:col-span-4 max-sm:pl-[40px]">
                      {r.abierta ? 'abierta' : 'cerrada'}
                      {r.pagos.length > 0 && <> · {r.pagos.map((p) => `${p.medio} ${pesos(p.monto)}`).join(', ')}</>}
                      {r.propina > 0 && <> · propina {pesos(r.propina)}</>}
                      {r.personas > 0 && <> · {r.personas} pers.</>}
                      {r.garzon && <> · atiende {r.garzon}</>}
                      {deOtra && <span className="font-semibold text-ambar-texto"> · ya es de {deOtra}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="button" disabled={ocupado || !elegidas.length}
          className="boton min-h-[48px] min-w-0 flex-1 !whitespace-normal !border-verde-fuerte bg-verde-fuerte py-1.5 !text-[16px] !font-bold leading-tight text-tinta disabled:opacity-40"
          onClick={onGuardar}>
          {ocupado ? 'Guardando…' : elegidas.length ? <>✓ Sumar {elegidas.length}<span className="max-sm:hidden"> {elegidas.length === 1 ? 'venta' : 'ventas'}</span> · {pesos(suma)}</> : 'Marca al menos una'}
        </button>
        {hayElegidas && (
          <button type="button" disabled={ocupado} className="boton min-h-[48px] shrink-0 !whitespace-normal leading-tight max-sm:max-w-[30%]" onClick={onDeSiempre}>Dejar la de siempre</button>
        )}
        <button type="button" className="boton min-h-[48px] shrink-0" onClick={onVolver}>Volver</button>
      </div>
    </div>
  );
}
