/**
 * **El día en Fudo, contra las reservas del panel** (2026-12-01, lo pidió el
 * cliente: *"dale con el cierre del día"*). Fudo es la caja: acá se compara lo
 * que vendió ese día con lo que el panel esperaba, para ver lo que no calza
 * antes de cerrar el día.
 *
 * Eligió, en preguntas con alternativas: lo ve **el encargado de turno hacia
 * arriba**; una mesa se marca **solo si Fudo cobró menos** que lo esperado
 * (una mesa casi siempre consume más que su reserva, y eso es normal); y **el
 * día no se cierra** con una mesa abierta en Fudo o una reserva que llegó sin
 * venta.
 *
 * Puro: recibe las reservas del día y las ventas de Fudo ya leídas.
 */
import type { Reserva } from './tipos.ts';
import type { Menu } from './menus.ts';
import type { Presupuesto, LineaPresupuesto } from './presupuestos.ts';
import { ASISTENCIA } from './columnas.ts';
import { ocupaLugar } from './ocupacion.ts';
import { itemsParaFudo, ventaDeLaReserva, resumenVenta, type VentaFudo } from './fudoVentas.ts';

type ReservaDelDia = Parameters<typeof itemsParaFudo>[0] & Pick<Reserva, 'nombre' | 'asistencia' | 'fila'> & { numeroMesa?: string };

export interface CierreFudo {
  /** Las ventas del día, sin las anuladas. */
  ventas: number;
  total: number;
  /** Lo cobrado por cada medio de pago, de mayor a menor. */
  pagos: { medio: string; monto: number }[];
  propina: number;
  /** Mesas que siguen abiertas en Fudo: **no dejan cerrar el día**. */
  abiertas: { mesa: string; total: number }[];
  /** Reservas que llegaron y no tienen venta en Fudo: **no dejan cerrar el día**. */
  sinVenta: { id: string; fila: number; nombre: string; mesa: string; motivo: 'mesa' | 'venta' | 'ambigua' }[];
  /** Mesas donde Fudo cobró menos que lo esperado por sus reservas. Se avisa; no frena. */
  cobroMenos: { mesa: string; nombres: string; esperado: number; enFudo: number }[];
  /** Lo vendido a quien llegó sin reserva. */
  sinReserva: { mesas: number; total: number };
  /** Cuántas cosas no dejan cerrar: las mesas abiertas y las reservas sin venta. */
  frenan: number;
}

export function cierreFudo(
  reservas: ReservaDelDia[], ventas: VentaFudo[], menus: Menu[],
  cotizaciones: { presupuestos: Pick<Presupuesto, 'id' | 'idReserva' | 'descuento' | 'sinIva'>[]; lineas: LineaPresupuesto[] }
): CierreFudo {
  const vivas = ventas.filter((v) => v.estado !== 'CANCELED');
  const porMedio = new Map<string, number>();
  for (const v of vivas) for (const p of v.pagos) porMedio.set(p.medio, (porMedio.get(p.medio) ?? 0) + p.monto);

  const llegaron = reservas.filter((r) => ocupaLugar(r as unknown as Reserva) && r.asistencia === ASISTENCIA.vino);
  const sinVenta: CierreFudo['sinVenta'] = [];
  // Dos reservas pueden compartir mesa: lo esperado se suma por venta.
  const porVenta = new Map<string, { venta: VentaFudo; esperado: number; nombres: string[] }>();
  for (const r of llegaron) {
    const e = ventaDeLaReserva(r.numeroMesa, vivas);
    if ('falta' in e) {
      sinVenta.push({ id: r.id, fila: r.fila, nombre: r.nombre, mesa: String(r.numeroMesa ?? '').trim(), motivo: e.falta });
      continue;
    }
    const p = cotizaciones.presupuestos.find((x) => x.idReserva === r.id);
    const plan = itemsParaFudo(r, menus, p ? { p, lineas: cotizaciones.lineas } : undefined);
    const esperado = plan.rojo ? 0 : plan.items.reduce((n, i) => n + i.cantidad * i.precio, 0);
    const a = porVenta.get(e.venta.id) ?? { venta: e.venta, esperado: 0, nombres: [] };
    porVenta.set(e.venta.id, { venta: e.venta, esperado: a.esperado + esperado, nombres: [...a.nombres, r.nombre] });
  }
  const cobroMenos = [...porVenta.values()]
    .filter((x) => Math.round(x.venta.total) < Math.round(x.esperado))
    .map((x) => ({ mesa: resumenVenta(x.venta).mesa, nombres: x.nombres.join(', '),
      esperado: Math.round(x.esperado), enFudo: Math.round(x.venta.total) }));
  const sueltas = vivas.filter((v) => !porVenta.has(v.id));
  const abiertas = vivas.filter((v) => v.estado === 'IN-COURSE')
    .map((v) => ({ mesa: resumenVenta(v).mesa || 'sin mesa', total: Math.round(v.total) }));
  return {
    ventas: vivas.length,
    total: Math.round(vivas.reduce((n, v) => n + v.total, 0)),
    pagos: [...porMedio].map(([medio, monto]) => ({ medio, monto: Math.round(monto) })).sort((a, b) => b.monto - a.monto),
    propina: Math.round(vivas.reduce((n, v) => n + v.propina, 0)),
    abiertas, sinVenta, cobroMenos,
    sinReserva: { mesas: sueltas.length, total: Math.round(sueltas.reduce((n, v) => n + v.total, 0)) },
    frenan: abiertas.length + sinVenta.length
  };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Por qué una reserva que llegó no tiene venta, en palabras. */
export function motivoSinVenta(m: CierreFudo['sinVenta'][number]): string {
  if (m.motivo === 'mesa') return 'falta escribir en qué mesa se sentó';
  if (m.motivo === 'ambigua') return `hay más de un salón con la mesa ${m.mesa}: escribe también el salón`;
  return `no hay una venta en Fudo para la mesa ${m.mesa}`;
}

/** La frase de lo que no deja cerrar el día; vacía si se puede. */
export function porQueNoCierra(c: Pick<CierreFudo, 'abiertas' | 'sinVenta'>): string {
  const partes: string[] = [];
  if (c.abiertas.length) partes.push(`${plural(c.abiertas.length, 'mesa sigue abierta', 'mesas siguen abiertas')} en Fudo (${c.abiertas.map((a) => a.mesa).join(', ')})`);
  if (c.sinVenta.length) partes.push(`${plural(c.sinVenta.length, 'reserva que llegó no tiene', 'reservas que llegaron no tienen')} venta en Fudo (${c.sinVenta.map((s) => s.nombre).join(', ')})`);
  return partes.join(' y ');
}
