/**
 * **El descuento de una reserva, al anotarla o editarla** (2026-12-05, lo pidió
 * el cliente: *"al poner una reserva se debe poder indicar las opciones de
 * descuento, y anfitriona y encargada de turno también deberían poder agregar
 * un descuento en la reserva"*). Eligió, con alternativas: los descuentos
 * estándar de Configuración más *Otro %*, **con un motivo de un toque** y una
 * nota opcional.
 *
 * - **Va en las columnas de la rectificación** (`Descuento`, `Rectificación`,
 *   `Aprobación`), con el motivo *"Descuento: Convenio"*
 *   (`esDescuentoDeReserva()`). Así no hay una segunda forma de descontar: la
 *   caja de Fudo lo aplica (`descuentoVigente()`), uno fuera de lo estándar
 *   queda por aprobar y pagos lo ve en su bandeja, como hasta ahora.
 * - **No toca lo que llegó**: `Personas reales` y `Menú real` quedan como
 *   estaban. Quitar el descuento de una reserva con la gente cambiada deja la
 *   rectificación en pie, con la marca *Se quitó el descuento*.
 * - **Volver a guardar sin cambiar el descuento no lo vuelve a firmar**: quien
 *   lo puso y cuándo se conservan.
 * - **El monto baja solo cuando el descuento vale** (`montoConDescuento()`):
 *   uno por aprobar no lo baja hasta que lo aprueben.
 *
 * Puro, sin red ni planilla, para poder probarlo.
 */
import {
  marcaRectificacion, marcaAprobacion, necesitaAprobacion, partesRectificacion, estaRectificada,
  esDescuentoDeReserva, descuentoVigente, porAprobar, rechazado, POR_APROBAR, PREFIJO_DESCUENTO, type Rectificacion
} from './rectificacion.ts';
import { firmaDescuento, marcaPlata } from './plata.ts';
import { montoDeMenus, leerPrecios, totalShow, showAparte } from './mesa.ts';
import { precioDe, type Menu } from './menus.ts';
import { ESTADO_PAGO } from './columnas.ts';

/** Los motivos de un toque. Siempre uno: es lo que va a preguntar pagos. */
export const MOTIVOS_DESCUENTO = ['Convenio', 'Cliente frecuente', 'Cortesía', 'Reclamo'] as const;

/** Lo más largo que se guarda de la nota. */
export const LARGO_NOTA_DESCUENTO = 120;

export interface PedidoDescuento {
  /** El %, o `null`/0 sin descuento. */
  descuento: number | null;
  motivo: string;
  nota: string;
}

/** El % que pide el formulario, entero entre 0 y 100. */
export function porcentajePedido(d: unknown): number {
  const n = Math.round(Number(d));
  return Number.isFinite(n) && n > 0 ? Math.min(100, n) : 0;
}

/** El motivo del descuento de una reserva (*Convenio*), o '' si no tiene uno así. */
export function motivoDeDescuento(r: Rectificacion): string {
  if (!esDescuentoDeReserva(r)) return '';
  return partesRectificacion(String(r.rectificacion ?? '')).motivo.slice(PREFIJO_DESCUENTO.length).trim();
}

/** La nota del descuento de una reserva. */
export function notaDeDescuento(r: Rectificacion): string {
  return esDescuentoDeReserva(r) ? partesRectificacion(String(r.rectificacion ?? '')).comentario : '';
}

/** Lo que el formulario empieza mostrando: el % que tiene la reserva, con su motivo si es de este tipo. */
export function descuentoInicial(r: Rectificacion | null | undefined): PedidoDescuento {
  if (!r || !estaRectificada(r)) return { descuento: null, motivo: '', nota: '' };
  const d = porcentajePedido(r.descuento);
  return { descuento: d || null, motivo: motivoDeDescuento(r), nota: notaDeDescuento(r) };
}

/** Si el descuento del pedido es distinto del que tiene la reserva. */
export function cambiaDescuento(antes: Rectificacion | null | undefined, p: PedidoDescuento): boolean {
  const ini = descuentoInicial(antes);
  const d = porcentajePedido(p.descuento);
  if (d !== porcentajePedido(ini.descuento)) return true;
  if (!d) return false;
  return String(p.motivo ?? '').trim() !== ini.motivo
    || String(p.nota ?? '').replace(/\s+/g, ' ').trim() !== ini.nota;
}

/** Lo que hay que arreglar antes de guardar. Vacío si está bien. */
export function erroresDescuento(p: PedidoDescuento): string[] {
  const d = Number(p.descuento);
  if (p.descuento == null || d === 0) return [];
  if (!(d > 0) || d > 100 || !Number.isInteger(d)) return ['El descuento tiene que ser un número entero entre 1 y 100.'];
  if (!(MOTIVOS_DESCUENTO as readonly string[]).includes(String(p.motivo ?? '').trim())) {
    return ['Elige el motivo del descuento.'];
  }
  return [];
}

/** Si el descuento elegido vale apenas se guarda: estándar, o lo pone quien puede aprobarlo. */
export function valeAlGuardar(d: number, estandar: number[], puedeAprobar: boolean): boolean {
  return d > 0 && (!necesitaAprobacion(d, estandar) || puedeAprobar);
}

/**
 * **El descuento que ya está en el monto**: el de una reserva, cuando vale.
 * Uno puesto al rectificar el día no baja el monto (lo cobra Fudo), como
 * siempre; uno por aprobar, tampoco, hasta que lo aprueben.
 */
export function descuentoEnElMonto(r: Rectificacion): number {
  return esDescuentoDeReserva(r) ? descuentoVigente(r) : 0;
}

/**
 * Lo que valen los menús de una reserva con los precios de la lista —o los
 * escritos en ella—, y su show aparte. `null` si a un menú le falta precio.
 * Es la cuenta del formulario (`montoDeMenus()`), para recalcular el monto.
 */
export function montoDeLista(
  r: { menu: string; precios?: string; showAparte?: string; estadoPago?: string },
  catalogo: Menu[], precios?: string
): { menus: number; show: number } | null {
  const enElLocal = String(r.estadoPago ?? '').trim().toLowerCase() !== ESTADO_PAGO.pagado;
  const lista = Object.fromEntries(catalogo.map((m) => [m.nombre, precioDe(m, enElLocal)]));
  const menus = montoDeMenus(r.menu, lista, leerPrecios(precios ?? r.precios));
  return menus === null ? null : { menus, show: totalShow(showAparte(r.showAparte)) };
}

/** Un monto con el descuento: lo de los menús baja, redondeado al peso. */
export function montoConDescuento(bruto: number, d: number): number {
  return d > 0 ? Math.round(bruto * (1 - Math.min(100, d) / 100)) : bruto;
}

/**
 * **Lo que se escribe en la reserva**, o `null` si el descuento no cambia.
 * `quien` y `ahora` firman la marca; `puedeAprobar` (permiso `aprobar`) deja
 * aprobado uno fuera de lo estándar; `esPagos` (permiso `pagar`) lo deja visto.
 */
export function cambiosDeDescuento(
  antes: (Rectificacion & { personasReales?: number | null; menuReal?: string }) | null | undefined,
  p: PedidoDescuento,
  ctx: { quien: string; ahora: string; estandar: number[]; puedeAprobar: boolean; esPagos: boolean }
): Partial<Rectificacion & { descuentoRevisado: string }> | null {
  if (!cambiaDescuento(antes, p)) return null;
  const d = porcentajePedido(p.descuento);
  const nota = String(p.nota ?? '').replace(/\s+/g, ' ').trim().slice(0, LARGO_NOTA_DESCUENTO);
  if (!d) {
    // Quitarlo: si la gente o el menú estaban cambiados, la rectificación sigue.
    const conCambios = !!antes && estaRectificada(antes)
      && (antes.personasReales != null || !!String(antes.menuReal ?? '').trim());
    const era = porcentajePedido(antes?.descuento);
    return {
      descuento: null, aprobacion: '',
      rectificacion: conCambios ? marcaRectificacion(ctx.ahora, ctx.quien, 'Se quitó el descuento', `era −${era}%`) : ''
    };
  }
  const rectificacion = marcaRectificacion(ctx.ahora, ctx.quien, PREFIJO_DESCUENTO + String(p.motivo).trim(), nota);
  // El mismo % ya aprobado, con otro motivo o nota, no se vuelve a pedir.
  const yaAprobado = !!antes && porcentajePedido(antes.descuento) === d && estaRectificada(antes)
    && !porAprobar(antes) && !rechazado(antes);
  const aprobacion = !necesitaAprobacion(d, ctx.estandar) ? ''
    : yaAprobado ? String(antes?.aprobacion ?? '')
    : ctx.puedeAprobar ? marcaAprobacion(true, ctx.quien, ctx.ahora) : POR_APROBAR;
  return {
    descuento: d, rectificacion, aprobacion,
    // **La plata la confirma pagos** (`plata.ts`): el que pone pagos, ya lo vio.
    ...(ctx.esPagos && aprobacion !== POR_APROBAR
      ? { descuentoRevisado: marcaPlata(ctx.ahora, ctx.quien, firmaDescuento({ descuento: d, rectificacion })) } : {})
  };
}

/**
 * **A qué reservas se les pone descuento acá** (2026-12-05, lo decidió el
 * cliente). No a una que se cayó, a un canje ni a una que viene de una
 * cotización (lleva el de su cotización; el día, se rectifica). De Shopify,
 * solo la que se paga en el local: una pagada en la tienda no tiene nada que
 * descontar. Devuelve el porqué, o '' si se puede.
 */
export function porQueNoDescuenta(r: {
  manual: boolean; deCotizacion: boolean; pagada: boolean; canje: boolean; liberada: boolean;
}): string {
  if (r.deCotizacion) return 'Viene de una cotización: el descuento va en la cotización (o se rectifica el día).';
  if (r.liberada) return 'Esa reserva ya no viene.';
  if (r.canje) return 'Es un canje: no se cobra.';
  if (!r.manual && r.pagada) return 'Ya pagó en Shopify: no queda nada que descontar.';
  return '';
}
