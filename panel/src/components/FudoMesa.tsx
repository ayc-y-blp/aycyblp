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
import { ventaDeLaReserva, resumenVenta, type VentaFudo, type ResumenVenta } from '@/lib/fudoVentas';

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

export default function FudoMesa({ fecha, fila, id, numeroMesa, valorFinal, editable, puedeValor, onUsarTotal, onGuardado }: {
  fecha: string; fila: number; id?: string; numeroMesa?: string; valorFinal?: number | null;
  /** Si esta cuenta, a esta hora, puede tocar la mesa: cargar y usar el total. */
  editable: boolean;
  /** Si el valor final se puede cambiar (no se cobró todavía). */
  puedeValor: boolean;
  onUsarTotal: (total: number) => void;
  onGuardado: () => void;
}) {
  const [dia, setDia] = useState<DelDia | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => { let vivo = true; void ventasDe(fecha).then((d) => vivo && setDia(d)); return () => { vivo = false; }; }, [fecha]);
  if (!dia?.encendido) return null;

  const traer = () => { setPlan(null); void ventasDe(fecha, true).then(setDia); };
  const encontrada = dia.ventas ? ventaDeLaReserva(numeroMesa, dia.ventas) : null;
  const v = encontrada && 'venta' in encontrada ? resumenVenta(encontrada.venta, id) : null;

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
    <div data-fudo className="mt-2 rounded-xl border-2 border-hueso/20 bg-panel p-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="flex items-center gap-1.5 text-[14px] font-semibold uppercase tracking-widest text-hueso/60">
          🧾 La venta en Fudo <AyudaCorta tema="fudoMesa" />
        </p>
        {dia.error ? <span className="text-[14px] font-semibold text-rojo-texto">{dia.error}</span>
          : !encontrada || ('falta' in encontrada && encontrada.falta === 'mesa')
            ? <span className="text-[14px] text-hueso/65">Escribe la mesa para traer su venta.</span>
          : 'falta' in encontrada
            ? <span className="text-[14px] text-hueso/65">{encontrada.falta === 'ambigua'
                ? `Hay más de un salón con la mesa ${numeroMesa}: escribe también el salón.`
                : `Sin venta para la mesa ${numeroMesa} este día.`}</span>
          : v && (
            <span className="text-[15px]">
              <b>{v.mesa}</b> · {v.abierta ? 'abierta' : 'cerrada'} · <b>{pesos(v.total)}</b>
              {v.pagado > 0 && <> · pagado {v.pagos.map((p) => `${p.medio} ${pesos(p.monto)}`).join(', ')}</>}
              {v.falta > 0 && v.pagado > 0 && <> · falta {pesos(v.falta)}</>}
              {v.propina > 0 && <> · propina {pesos(v.propina)}</>}
              {v.cargados > 0 && <span className="text-verde-texto"> · ✓ cargada desde el panel</span>}
            </span>
          )}
      </div>

      {!plan && (
        <div className="mt-2 flex flex-wrap gap-2">
          {editable && v && v.abierta && v.cargados === 0 && (
            <button type="button" disabled={ocupado} className="boton min-h-[44px] !font-semibold" onClick={() => void cargar(false)}>
              {ocupado ? 'Mirando…' : '📤 Cargar la reserva en Fudo…'}
            </button>
          )}
          {editable && v && puedeValor && v.total > 0 && v.total !== valorFinal && (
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
