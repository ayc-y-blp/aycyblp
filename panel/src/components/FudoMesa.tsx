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
import { useEffect, useState } from 'react';
import AyudaCorta from './AyudaCorta';
import { avisar } from './AvisoFlotante';
import { ventasDeLaReserva, resumenVenta, resumenVentas, textoDescuentos, type VentaFudo, type ResumenVenta } from '@/lib/fudoVentas';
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

export default function FudoMesa({ fecha, fila, id, numeroMesa, valorFinal, editable, puedeValor, onUsarTotal, onGuardado, faltaCon, onTomar, onVenta }: {
  fecha: string; fila: number; id?: string; numeroMesa?: string; valorFinal?: number | null;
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

  useEffect(() => { let vivo = true; void ventasDe(fecha).then((d) => vivo && setDia(d)); return () => { vivo = false; }; }, [fecha]);
  const traer = () => { setPlan(null); void ventasDe(fecha, true).then(setDia); };
  // **Una reserva puede tener varias mesas** (2026-12-01): su venta es la suma
  // de las ventas de cada una; la que no tiene venta se dice con su porqué.
  const encontrada = dia?.ventas ? ventasDeLaReserva(numeroMesa, dia.ventas) : null;
  const sinMesa = !encontrada || encontrada.faltan.some((f) => f.motivo === 'mesa');
  const partes = encontrada?.ventas.map((x) => resumenVenta(x, id)) ?? [];
  const v = partes.length ? resumenVentas(encontrada!.ventas, id) : null;
  const faltan = sinMesa ? [] : encontrada!.faltan;
  const huella = v ? `${v.aNombreDe}|${textoDescuentos(v.descuentos)}|${v.total}|${v.propina}|${v.abierta}|${v.pagos.map((p) => p.medio + p.monto).join(',')}` : '';
  useEffect(() => { onVenta?.(v); }, [huella]); // eslint-disable-line react-hooks/exhaustive-deps
  // Cerrada y pagada en Fudo, y acá todavía falta cobrarla: un botón toma todo.
  const cobro = v && faltaCon && onTomar && puedeValor && !v.abierta && v.falta === 0 && v.total > 0
    ? cobroDesdeFudo(v, faltaCon(v.total)) : null;
  const tomar = cobro && cobro.lista.length > 0 && faltaCon!(v!.total) > 0 ? cobro : null;

  if (!dia?.encendido) return null;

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
          {partes.map((x) => `${x.mesa} ${pesos(x.total)} · ${x.abierta ? 'abierta' : 'cerrada'}`).join('  ·  ')}
        </p>
      )}

      {!plan && (
        <div className="mt-2 flex flex-wrap gap-2">
          {editable && v && v.abierta && v.cargados === 0 && (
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
          {editable && !tomar && v && puedeValor && v.total > 0 && v.total !== valorFinal && (
            <button type="button" className="boton min-h-[44px] !font-semibold" onClick={() => onUsarTotal(v.total)}>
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
