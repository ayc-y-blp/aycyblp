/**
 * **El descuento con que llega un pedido de Shopify** (2026-12-26, lo pidió el
 * cliente: *"agrega un aviso en rojo que el menú tradiciones llega con el 15%
 * de descuento incluido, para que la anfitriona pueda identificar más fácil
 * que aquí hay un descuento aplicado"*). Son los días con descuento del sitio.
 *
 * El pedido dice cuánta plata bajó cada línea (`discount_allocations`) y con
 * qué descuento. **El % que se anuncia es sobre el precio de lista**, y pagando
 * ahora el código de Shopify es de monto fijo ($2.350 en Tradiciones: $44.000 →
 * $41.650), porque el resto ya lo baja la variante. Por eso el % se saca así:
 * un código de porcentaje, el suyo; uno de monto fijo, lo pagado por persona
 * contra el precio en el local de *Productos* ($41.650 de $49.000 = 15%).
 *
 * Se guarda en `COL_RESERVAS.descuentoTienda` como *"Tradiciones=15|Niños=15"*:
 * solo los menús que lo traen. Es de la tienda: la reescribe con cada aviso del
 * pedido, y del navegador no se acepta.
 */
import { TIPO_PAGO } from './columnas.ts';
import { canonizar, type Menu } from './menus.ts';
import type { PedidoShopify, LineaShopify } from './shopify.ts';

export interface DescuentoTienda { menu: string; pct: number }

const igual = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^menu\s+/, '').trim();
const enLista = (menu: string, menus: Menu[] = []) => menus.find((m) => igual(m.nombre) === igual(menu))?.precioEnLocal ?? 0;

function pctDeLinea(l: LineaShopify, p: PedidoShopify, menu: string, menus?: Menu[]): number {
  const cantidad = Number(l.quantity) || 0;
  const precio = Number(l.price) || 0;
  const rebajas = (l.discount_allocations ?? []).filter((d) => Number(d.amount) > 0);
  if (!rebajas.length || cantidad <= 0 || precio <= 0) return 0;
  const usados = rebajas.map((d) => p.discount_applications?.[Number(d.discount_application_index)]);
  if (usados.length === 1 && usados[0]?.value_type === 'percentage' && Number(usados[0].value) > 0) {
    return Math.round(Number(usados[0].value));
  }
  const pagado = precio - rebajas.reduce((n, d) => n + Number(d.amount), 0) / cantidad;
  // Solo reservar ya va a precio de lista. Pagando ahora hace falta el precio
  // en el local de *Productos*: sin él no se anuncia un % que sería falso (5%).
  const lista = l.variant_title === TIPO_PAGO.directo ? enLista(menu, menus) : precio;
  if (lista <= 0) return 0;
  return Math.round((1 - pagado / lista) * 100);
}

/** Lo que trae el pedido, como se escribe en la planilla; sin descuento, en blanco. */
export function descuentoDePedido(p: PedidoShopify, menus?: Menu[]): string {
  const porMenu = new Map<string, number>();
  for (const l of p.line_items ?? []) {
    const menu = canonizar(l.title, menus);
    const pct = menu ? pctDeLinea(l, p, menu, menus) : 0;
    if (pct > 0) porMenu.set(menu, Math.max(pct, porMenu.get(menu) ?? 0));
  }
  return [...porMenu].map(([m, n]) => `${m}=${n}`).join('|');
}

export function leerDescuentoTienda(crudo: unknown): DescuentoTienda[] {
  return String(crudo ?? '').split('|').map((t) => {
    const i = t.lastIndexOf('=');
    return { menu: t.slice(0, i).trim(), pct: Number(t.slice(i + 1)) };
  }).filter((d) => d.menu && d.pct > 0 && d.pct <= 100);
}

/** El precio de un menú con el descuento de la tienda puesto; sin él, el mismo. */
export function conDescuentoTienda(crudo: unknown, menu: string, precio: number): number {
  const d = leerDescuentoTienda(crudo).find((x) => igual(x.menu) === igual(menu));
  return d ? Math.round(precio * (1 - d.pct / 100)) : precio;
}

export interface AvisoRebaja {
  /** *−15%*: lo que cabe en la pastilla de una línea cerrada. */
  corto: string;
  /** *Tradiciones llega con el 15% de descuento incluido*. */
  frases: string[];
}

const juntar = (l: string[]) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`;

/** Lo que se le dice a quien recibe; sin descuento, nada. */
export function avisoDeRebaja(crudo: unknown): AvisoRebaja | null {
  const lista = leerDescuentoTienda(crudo);
  if (!lista.length) return null;
  const pcts = [...new Set(lista.map((d) => d.pct))].sort((a, b) => b - a);
  return {
    corto: pcts.map((n) => `−${n}%`).join(' · '),
    frases: pcts.map((n) => {
      const menus = lista.filter((d) => d.pct === n).map((d) => d.menu);
      return `${juntar(menus)} ${menus.length > 1 ? 'llegan' : 'llega'} con el ${n}% de descuento incluido`;
    })
  };
}
