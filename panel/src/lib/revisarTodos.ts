/**
 * **✓ Marcar todos como revisados** (2026-12-22, lo pidió el cliente con una
 * foto de *97 cosas que revisar*: *"en esta sección sería bueno tener el botón
 * marcar todos como revisado de forma más fácil"*). Eligió, con alternativas,
 * que marque **los pagos completos**: los que no tienen monto o les falta el
 * comprobante quedan en la lista, para mirarlos uno a uno.
 *
 * Puro y con pruebas. Lo usa la ruta `/api/reservas/revisar/todos`, que es
 * quien decide: la pantalla solo sabe si hay al menos dos para ofrecer el botón.
 */
import type { Reserva } from './tipos.ts';
import { firmaPago } from './plata.ts';
import { faltaComprobante, type Cobro } from './cobros.ts';
import { pendientesDePago, type Pendiente, type PendientePago } from './aprobaciones.ts';

/** Por qué un pago no entra: sin monto (un canje tampoco lleva), o sin su comprobante. */
export type Falta = 'monto' | 'comprobante' | '';

export function queLeFalta(p: Pick<PendientePago, 'pagado' | 'sinComprobante'>, sinRespaldo = false): Falta {
  if (!((p.pagado ?? 0) > 0)) return 'monto';
  return p.sinComprobante || sinRespaldo ? 'comprobante' : '';
}

/** Los que la pantalla puede ofrecer marcar juntos, con lo que ella sabe. */
export const pagosCompletos = (pendientes: readonly Pendiente[]): PendientePago[] =>
  pendientes.filter((p): p is PendientePago => p.tipo === 'pago' && !queLeFalta(p));

/** Lo que se le muestra a pagos antes de confirmar, y vuelve tal cual al confirmar. */
export interface PorMarcar { fila: number; id: string; firma: string; pagado: number }

export interface Repaso {
  listos: PorMarcar[];
  total: number;
  sinMonto: number;
  sinComprobante: number;
}

/**
 * Reparte los pagos por revisar entre los que se marcan juntos y los que
 * quedan. `filas`: solo las que esa pantalla muestra (la página del día trae
 * las de su día). Los pagos en etapas de una reserva a mano (`Cobros`) también
 * cuentan: una transferencia sin su comprobante la deja en la lista.
 */
export function repasoDePagos(reservas: Reserva[], deCotizacion: Set<string>, cobros: Cobro[], filas: Set<number>): Repaso {
  const sinRespaldo = new Set(cobros.filter((c) => c.reserva && faltaComprobante(c)).map((c) => c.reserva));
  const porFila = new Map(reservas.map((r) => [r.fila, r]));
  const s: Repaso = { listos: [], total: 0, sinMonto: 0, sinComprobante: 0 };
  for (const p of pendientesDePago(reservas, deCotizacion)) {
    const r = porFila.get(p.fila);
    if (!r || !filas.has(p.fila)) continue;
    const falta = queLeFalta(p, sinRespaldo.has(r.id));
    if (falta === 'monto') { s.sinMonto++; continue; }
    if (falta) { s.sinComprobante++; continue; }
    s.listos.push({ fila: p.fila, id: r.id, firma: firmaPago(r), pagado: p.pagado! });
    s.total += p.pagado!;
  }
  return s;
}

/**
 * **Solo lo que se vio al confirmar**: si entre la pregunta y el *Sí* alguien
 * cambió un pago o se corrió su fila, ese no se marca y sigue en la lista.
 */
export function siguenIguales(listos: PorMarcar[], vistos: readonly Partial<PorMarcar>[]): PorMarcar[] {
  const llave = (x: Partial<PorMarcar>) => JSON.stringify([Number(x.fila), String(x.id), String(x.firma), Number(x.pagado)]);
  const v = new Set(vistos.map(llave));
  return listos.filter((x) => v.has(llave(x)));
}
