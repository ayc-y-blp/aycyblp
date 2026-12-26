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
 * venta. **Desde el 2026-12-07, una que llegó sin venta pero con su valor
 * final puesto ya no frena**: se avisa.
 *
 * Puro: recibe las reservas del día y las ventas de Fudo ya leídas.
 */
import type { Reserva } from './tipos.ts';
import type { Menu } from './menus.ts';
import type { Presupuesto, LineaPresupuesto } from './presupuestos.ts';
import { ASISTENCIA } from './columnas.ts';
import { ocupaLugar } from './ocupacion.ts';
import { conVentasUnidas } from './unidas.ts';
import { itemsParaFudo, ventasDeLaReserva, ventasTomadas, horaDeVenta, resumenVenta, textoDescuentos, type VentaFudo } from './fudoVentas.ts';
import { descuentoVigente } from './rectificacion.ts';

type ReservaDelDia = Parameters<typeof itemsParaFudo>[0] & Pick<Reserva, 'nombre' | 'asistencia' | 'fila' | 'valorFinal'> & { numeroMesa?: string; ventasFudo?: string };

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
  /**
   * **Llegaron, sin venta en Fudo, pero con su valor final puesto**
   * (2026-12-07, lo pidió el cliente: *"sí agregamos mesas en la reserva, se
   * ha puesto el valor… debería poder cerrar el día"*). Se avisa; no frena:
   * la mesa ya está cerrada en el panel, con un monto a nombre de alguien.
   */
  sinVentaConValor: { id: string; fila: number; nombre: string; mesa: string; motivo: 'mesa' | 'venta' | 'ambigua'; valorFinal: number }[];
  /** Mesas donde Fudo cobró menos que lo esperado por sus reservas. Se avisa; no frena. */
  cobroMenos: { mesa: string; nombres: string; esperado: number; enFudo: number }[];
  /**
   * **Mesas con un descuento en Fudo que el panel no tiene igual**
   * (2026-12-08): la reserva no lleva descuento, o lleva otro, o la venta no
   * es de ninguna reserva. Se avisa; no frena. Un descuento que el panel ya
   * tiene con el mismo porcentaje no se lista.
   */
  descuentos: { mesa: string; nombres: string; enFudo: string; enPanel: number }[];
  /**
   * **Ventas de una mesa con reserva que ninguna reserva tomó** (2026-12-20,
   * lo eligió el cliente: *avisar en ámbar, sin frenar*). Pasa cuando la mesa
   * tuvo varias ventas ese día —una reserva grande que se fue sumando por
   * etapas— y la reserva tomó solo una: se eligen en la reserva, con *↻ Traer
   * de Fudo*. Puede ser también alguien que llegó sin reservar.
   */
  sinAsignar: { id: string; mesa: string; hora: string; total: number; nombres: string }[];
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

  const llegaron = conVentasUnidas(reservas.filter((r) => ocupaLugar(r as unknown as Reserva) && r.asistencia === ASISTENCIA.vino));
  const sinVenta: CierreFudo['sinVenta'] = [];
  const sinVentaConValor: CierreFudo['sinVentaConValor'] = [];
  // **Lo esperado se compara por grupo de ventas**: una reserva repartida en
  // varias mesas suma sus ventas, y dos reservas que comparten mesa suman lo
  // esperado. Los grupos que se tocan se juntan.
  type Grupo = { ventas: Map<string, VentaFudo>; esperado: number; nombres: string[]; descuento: number };
  let grupos: Grupo[] = [];
  // Las mesas con varias ventas ese día, y de qué reservas son.
  const conVarias = new Map<string, { venta: VentaFudo; nombres: Set<string> }>();
  for (const r of llegaron) {
    const e = ventasDeLaReserva(r.numeroMesa, vivas, { elegidas: r.ventasFudo, tomadas: ventasTomadas(llegaron, r.id) });
    for (const g of e.varias) for (const v of g.ventas) {
      const x = conVarias.get(v.id) ?? { venta: v, nombres: new Set<string>() };
      x.nombres.add(r.nombre);
      conVarias.set(v.id, x);
    }
    // Cada mesa escrita tiene que tener su venta: la que falta, se dice cuál.
    // **Con el valor final puesto, no frena**: alguien ya cerró esa mesa en
    // el panel con su monto. Queda como aviso, para que pagos lo mire.
    const conValor = r.valorFinal !== null && r.valorFinal !== undefined;
    for (const f of e.faltan) {
      const fila = { id: r.id, fila: r.fila, nombre: r.nombre, mesa: f.mesa, motivo: f.motivo };
      if (conValor) sinVentaConValor.push({ ...fila, valorFinal: Math.round(r.valorFinal as number) });
      else sinVenta.push(fila);
    }
    if (!e.ventas.length) continue;
    const p = cotizaciones.presupuestos.find((x) => x.idReserva === r.id);
    const plan = itemsParaFudo(r, menus, p ? { p, lineas: cotizaciones.lineas } : undefined);
    const esperado = plan.rojo ? 0 : plan.items.reduce((n, i) => n + i.cantidad * i.precio, 0);
    // El descuento que el panel conoce: el de la reserva (ya aprobado) o el
    // de su cotización, sobre el total o en alguna línea.
    const deLineas = p ? Math.max(0, ...cotizaciones.lineas.filter((l) => l.presupuesto === p.id).map((l) => Number(l.descuento) || 0)) : 0;
    const descuento = Math.max(descuentoVigente(r), Number(p?.descuento) || 0, deLineas);
    const nuevo: Grupo = { ventas: new Map(e.ventas.map((v) => [v.id, v])), esperado, nombres: [r.nombre], descuento };
    const tocan = grupos.filter((g) => e.ventas.some((v) => g.ventas.has(v.id)));
    for (const g of tocan) {
      for (const [id, v] of g.ventas) nuevo.ventas.set(id, v);
      nuevo.esperado += g.esperado;
      nuevo.nombres = [...g.nombres, ...nuevo.nombres];
      nuevo.descuento = Math.max(nuevo.descuento, g.descuento);
    }
    grupos = [...grupos.filter((g) => !tocan.includes(g)), nuevo];
  }
  const conReserva = new Set(grupos.flatMap((g) => [...g.ventas.keys()]));
  const cobroMenos = grupos
    .map((g) => ({ g, enFudo: Math.round([...g.ventas.values()].reduce((n, v) => n + v.total, 0)) }))
    .filter((x) => x.enFudo < Math.round(x.g.esperado))
    .map((x) => ({ mesa: [...x.g.ventas.values()].map((v) => resumenVenta(v).mesa).join(' + '), nombres: x.g.nombres.join(', '),
      esperado: Math.round(x.g.esperado), enFudo: x.enFudo }));
  const sueltas = vivas.filter((v) => !conReserva.has(v.id));
  const sinAsignar = sueltas.filter((v) => conVarias.has(v.id))
    .map((v) => ({ id: v.id, mesa: resumenVenta(v).mesa || 'sin mesa', hora: horaDeVenta(v.creada), total: Math.round(v.total),
      nombres: [...conVarias.get(v.id)!.nombres].join(', ') }));
  const descuentos: CierreFudo['descuentos'] = [];
  for (const v of vivas) {
    const ds = v.descuentos ?? [];
    if (!ds.length) continue;
    const g = grupos.find((x) => x.ventas.has(v.id));
    const enPanel = g?.descuento ?? 0;
    // Calza si el panel tiene ese mismo porcentaje y Fudo dio uno solo.
    if (g && enPanel > 0 && ds.length === 1 && ds[0].porcentaje === enPanel) continue;
    descuentos.push({ mesa: resumenVenta(v).mesa || 'sin mesa', nombres: g ? g.nombres.join(', ') : '', enFudo: textoDescuentos(ds), enPanel });
  }
  const abiertas = vivas.filter((v) => v.estado === 'IN-COURSE')
    .map((v) => ({ mesa: resumenVenta(v).mesa || 'sin mesa', total: Math.round(v.total) }));
  return {
    ventas: vivas.length,
    total: Math.round(vivas.reduce((n, v) => n + v.total, 0)),
    pagos: [...porMedio].map(([medio, monto]) => ({ medio, monto: Math.round(monto) })).sort((a, b) => b.monto - a.monto),
    propina: Math.round(vivas.reduce((n, v) => n + v.propina, 0)),
    abiertas, sinVenta, sinVentaConValor, cobroMenos, descuentos, sinAsignar,
    sinReserva: { mesas: sueltas.length, total: Math.round(sueltas.reduce((n, v) => n + v.total, 0)) },
    frenan: abiertas.length + sinVenta.length
  };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Por qué una reserva que llegó no tiene venta, en palabras. */
export function motivoSinVenta(m: Pick<CierreFudo['sinVenta'][number], 'mesa' | 'motivo'>): string {
  if (m.motivo === 'mesa') return m.mesa ? `"${m.mesa}" no es una mesa de Fudo` : 'falta elegir en qué mesa se sentó';
  if (m.motivo === 'ambigua') return `hay más de un salón con la mesa ${m.mesa}: escribe también el salón`;
  return `no hay una venta en Fudo para la mesa ${m.mesa}`;
}

/** La frase de lo que no deja cerrar el día; vacía si se puede. */
export function porQueNoCierra(c: Pick<CierreFudo, 'abiertas' | 'sinVenta'>): string {
  const partes: string[] = [];
  if (c.abiertas.length) partes.push(`${plural(c.abiertas.length, 'mesa sigue abierta', 'mesas siguen abiertas')} en Fudo (${c.abiertas.map((a) => a.mesa).join(', ')})`);
  // Dice la mesa y el porqué de cada una: *"Francisca: no hay una venta en
  // Fudo para la mesa 12"* se arregla; *"no tiene venta"* a secas, no.
  if (c.sinVenta.length) partes.push(`${plural(c.sinVenta.length, 'reserva que llegó no tiene', 'reservas que llegaron no tienen')} venta en Fudo ni valor final (${c.sinVenta.map((s) => `${s.nombre}: ${motivoSinVenta(s)}`).join('; ')})`);
  return partes.join(' y ');
}
