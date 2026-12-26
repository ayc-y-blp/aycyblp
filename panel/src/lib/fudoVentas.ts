/**
 * **Fudo, conectado por su API** (2026-12-01, lo pidió el cliente: *"conectarse
 * mediante la API al Fudo y hacer lo que propusiste. Trae datos, si deja crear
 * venta, ok"*, y *"las dos partes"*).
 *
 * Fudo es la caja del restaurante: ahí el garzón abre la mesa, la cocina recibe
 * los pedidos y se cobra. Hasta este cambio el panel solo decía cómo ingresar
 * cada reserva (`fudo.ts`, *Cómo ingresarla en Fudo*); ahora además:
 *
 * 1. **Trae lo que pasó en la mesa**: la venta de Fudo de esa mesa ese día —el
 *    total, lo pagado por cada medio y la propina—, para compararlo con lo
 *    reservado y dejarlo como valor final.
 * 2. **Carga la reserva en la mesa abierta**: los menús con el precio que toca
 *    (el acordado, el anotado o el del local), como ítems de la venta. **La API
 *    no deja abrir una venta**: la mesa la abre el garzón en Fudo, como siempre,
 *    y el panel le agrega lo de la reserva.
 *
 * **La reserva y la venta se juntan por la mesa**: el número que la anfitriona
 * escribe en *Mesa* (*12*, *Terraza 3*) contra el número de la mesa en Fudo y,
 * si lo dice, su salón. Sin mesa escrita no hay cómo saber cuál es.
 *
 * Este archivo es puro (con pruebas en `prueba.ts`): lee lo que devuelve la API
 * —formato JSON:API, con lo relacionado en `included`— y arma lo que se manda.
 * La llamada de verdad vive en `fudoApi.ts`.
 */
import { conDescuentoTienda } from './descuentoTienda.ts';
import type { Reserva } from './tipos.ts';
import { ESTADO_PAGO, TIPO_PAGO, esManual } from './columnas.ts';
import { liberaCupo, esCanje } from './pagos.ts';
import { desglosarMenu } from './shopify.ts';
import { COBRO, TIPO_PRODUCTO, type Menu } from './menus.ts';
import { menuEfectivo, descuentoVigente, esDescuentoDeReserva, type Rectificacion } from './rectificacion.ts';
import { leerAgregados, A_LA_CARTA, showAparte, leerPrecios, precioEnLaReserva } from './mesa.ts';
import { IVA, type LineaPresupuesto, type Presupuesto } from './presupuestos.ts';

/** Un recurso de JSON:API, tal como llega. */
export interface Recurso {
  id: string;
  type: string;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: { id: string; type: string } | { id: string; type: string }[] | null }>;
}

/** Lo que importa de una venta de Fudo, ya leído. */
export interface VentaFudo {
  id: string;
  /** *IN-COURSE* (abierta), *CLOSED* o *CANCELED*. */
  estado: string;
  creada: string;
  /** El número de la mesa; 0 si la venta no es de una mesa (mostrador, delivery). */
  mesa: number;
  /** El nombre del salón de esa mesa, si Fudo lo manda. */
  salon: string;
  personas: number;
  /** Lo que suma la venta, con IVA, como la muestra Fudo. */
  total: number;
  /** Lo pagado, sin los pagos anulados, por medio de pago. */
  pagos: { medio: string; monto: number }[];
  propina: number;
  /**
   * **Los descuentos que se dieron en Fudo** (2026-12-08), sin los anulados:
   * el porcentaje, el monto, o los dos, según lo que Fudo mande. Sobre la
   * cuenta o sobre un ítem.
   */
  descuentos: DescuentoFudo[];
  /** Quién atiende la mesa en Fudo, si la llave lo deja ver. */
  garzon: string;
  /**
   * **De quién es la mesa en Fudo** (2026-12-08, `fudoNombres.ts`): la ficha
   * de cliente de la venta, o el nombre escrito a mano; y la nota de la venta.
   */
  cliente?: { id: string; nombre: string } | null;
  nombreCliente?: string;
  comentario?: string;
  /** Los ítems: lo que se pidió. */
  items: { producto: string; cantidad: number; precio: number; comentario: string; anulado: boolean }[];
}

/** Un descuento de Fudo: en %, en pesos, o los dos; 0 es que Fudo no lo dijo. */
export interface DescuentoFudo { porcentaje: number; monto: number }

const texto = (v: unknown) => String(v ?? '').trim();
const numero = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** Las referencias de una relación, sea una o una lista. */
export function refs(r: Recurso | undefined, nombre: string): { id: string; type: string }[] {
  const d = r?.relationships?.[nombre]?.data;
  if (!d) return [];
  return Array.isArray(d) ? d : [d];
}

/** Lo relacionado, por tipo e id: lo que vino en `included`. */
export function indice(incluidos: Recurso[] | undefined): (type: string, id: string) => Recurso | undefined {
  const m = new Map<string, Recurso>();
  for (const r of incluidos ?? []) m.set(`${r.type}:${r.id}`, r);
  return (type, id) => m.get(`${type}:${id}`);
}

/**
 * **Las ventas de una respuesta de `GET /sales`**, con su mesa, sus pagos, la
 * propina y los ítems. Tolerante: lo que no venga queda en cero o en blanco,
 * no revienta.
 */
export function leerVentas(respuesta: { data?: Recurso[] | Recurso; included?: Recurso[] }): VentaFudo[] {
  const datos = Array.isArray(respuesta?.data) ? respuesta.data : respuesta?.data ? [respuesta.data] : [];
  const buscar = indice(respuesta?.included);
  return datos.filter((v) => v?.type === 'Sale').map((v) => {
    const a = v.attributes ?? {};
    const mesa = refs(v, 'table').map((t) => buscar(t.type, t.id))[0];
    const salon = refs(mesa, 'room').map((s) => buscar(s.type, s.id))[0];
    const pagos = refs(v, 'payments').map((p) => buscar(p.type, p.id)).filter((p): p is Recurso => !!p)
      .filter((p) => !p.attributes?.canceled)
      .map((p) => ({
        medio: texto(refs(p, 'paymentMethod').map((m) => buscar(m.type, m.id))[0]?.attributes?.name) || 'Otro',
        monto: numero(p.attributes?.amount)
      }));
    const propina = refs(v, 'tips').map((t) => buscar(t.type, t.id))
      .reduce((n, t) => n + (t?.attributes?.canceled ? 0 : numero(t?.attributes?.amount)), 0);
    const items = refs(v, 'items').map((i) => buscar(i.type, i.id)).filter((i): i is Recurso => !!i).map((i) => ({
      producto: texto(refs(i, 'product').map((p) => buscar(p.type, p.id))[0]?.attributes?.name),
      cantidad: numero(i.attributes?.quantity),
      precio: numero(i.attributes?.price),
      comentario: texto(i.attributes?.comment),
      anulado: !!i.attributes?.canceled
    }));
    const descuentos = refs(v, 'discounts').map((d) => buscar(d.type, d.id)).filter((d): d is Recurso => !!d)
      .filter((d) => !d.attributes?.canceled)
      .map((d) => ({ porcentaje: numero(d.attributes?.percentage), monto: Math.round(numero(d.attributes?.amount)) }))
      .filter((d) => d.porcentaje > 0 || d.monto > 0);
    const garzon = texto(refs(v, 'waiter').map((w) => buscar(w.type, w.id))[0]?.attributes?.name);
    // Con la ficha sin incluir (la llave no deja ver clientes), queda su id:
    // alcanza para saber que la venta ya es de alguien.
    const ficha = refs(v, 'customer')[0];
    const cliente = ficha ? { id: ficha.id, nombre: texto(buscar(ficha.type, ficha.id)?.attributes?.name) } : null;
    return {
      id: texto(v.id),
      estado: texto(a.saleState) || 'IN-COURSE',
      creada: texto(a.createdAt),
      mesa: numero(mesa?.attributes?.number),
      salon: texto(salon?.attributes?.name),
      personas: numero(a.people),
      total: numero(a.total),
      pagos,
      propina,
      descuentos,
      garzon,
      cliente,
      nombreCliente: texto(a.customerName),
      comentario: texto(a.comment),
      items
    };
  });
}

const comparable = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * **El número y el salón de lo que escribió la anfitriona**: *12* → mesa 12;
 * *Terraza 3* → mesa 3 de *terraza*; *Mesa 7* → mesa 7. El último número del
 * texto es la mesa; lo de antes, sin la palabra *mesa*, el salón. Sin número,
 * no es una mesa de Fudo.
 */
export function mesaDeTexto(escrito: string | undefined): { numero: number; salon: string } | null {
  const t = comparable(String(escrito ?? ''));
  const m = t.match(/^(.*?)(\d+)\D*$/);
  if (!m) return null;
  const salon = m[1].replace(/\bmesa\b/g, '').replace(/[·:#\-–,]/g, ' ').replace(/\s+/g, ' ').trim();
  return { numero: Number(m[2]), salon };
}

/**
 * **Una reserva puede tener varias mesas** (2026-12-01, lo pidió el cliente:
 * *"una reserva grande… se va a distribuir en distintas mesas… agrego mesa,
 * escribo 11, aprieto agregar otra mesa, escribo la 12"*). Se guardan en la
 * misma columna, separadas por coma: *"11, 12"*, *"Terraza 3, 14"*.
 */
export function mesasEscritas(escrito: string | undefined): string[] {
  const vistas = new Set<string>();
  return String(escrito ?? '').split(/[,;]|\s+y\s+/i).map((x) => x.trim()).filter((x) => {
    const k = comparable(x);
    if (!x || vistas.has(k)) return false;
    vistas.add(k);
    return true;
  });
}

/** Las mesas, como se guardan: en el orden en que se eligieron, sin repetir. */
export const juntarMesas = (mesas: string[]) => mesasEscritas(mesas.join(', ')).join(', ');

/**
 * **Las ventas elegidas de una reserva** (2026-12-20, `COL_RESERVAS.ventasFudo`):
 * los ids de Fudo, como se guardan.
 */
export function idsElegidos(texto: string | undefined): string[] {
  return [...new Set(String(texto ?? '').split(/[,\s]+/).map((x) => x.trim()).filter(Boolean))];
}

/**
 * **Lo que se le pasa a la cuenta de una reserva**: las ventas que eligió
 * (`elegidas`, lo guardado) y las que ya eligió otra reserva del mismo día
 * (`tomadas`: id de la venta → nombre de esa reserva).
 */
export interface ElegidasFudo { elegidas?: string; tomadas?: Map<string, string> }

/** Una mesa con varias ventas ese día: para preguntar cuáles van. */
export interface VariasVentas { mesa: string; ventas: VentaFudo[]; elegidas: boolean }

/**
 * **Las ventas de Fudo de una reserva**: la de cada una de sus mesas ese día.
 * `faltan` trae las mesas escritas que no tienen venta, o que no se pueden
 * identificar; sin ninguna mesa escrita, falta `mesa`.
 *
 * **Una mesa con varias ventas ese día** (2026-12-20, lo pidió el cliente:
 * *"en Fudo existen 6 o 7 mesas 1 cerrados del mismo día, pero cuando el panel
 * trae los datos de Fudo, solo respeta la primera"*): si la reserva eligió
 * cuáles (`elegidas`), son esas, sumadas; si no, la de siempre —la abierta, o
 * la última—, sin contar las que ya eligió otra reserva. `varias` dice qué
 * mesas tienen más de una venta, para preguntar.
 */
export function ventasDeLaReserva(mesaEscrita: string | undefined, ventas: VentaFudo[], elegir: ElegidasFudo = {}):
  { ventas: VentaFudo[]; faltan: { mesa: string; motivo: 'mesa' | 'venta' | 'ambigua' }[]; varias: VariasVentas[] } {
  const mesas = mesasEscritas(mesaEscrita);
  if (!mesas.length) return { ventas: [], faltan: [{ mesa: '', motivo: 'mesa' }], varias: [] };
  const encontradas = new Map<string, VentaFudo>();
  const faltan: { mesa: string; motivo: 'mesa' | 'venta' | 'ambigua' }[] = [];
  const varias: VariasVentas[] = [];
  const elegidas = new Set(idsElegidos(elegir.elegidas));
  for (const m of mesas) {
    const e = ventasDeUnaMesa(m, ventas, elegidas, elegir.tomadas);
    if ('falta' in e) { faltan.push({ mesa: m, motivo: e.falta }); continue; }
    for (const v of e.ventas) encontradas.set(v.id, v);
    if (e.deLaMesa.length > 1) varias.push({ mesa: m, ventas: e.deLaMesa, elegidas: e.elegidas });
  }
  return { ventas: [...encontradas.values()], faltan, varias };
}

/**
 * La venta de la **primera** mesa de la reserva: es donde se carga
 * (`/api/fudo/cargar`), que agrega los menús a una sola venta abierta.
 */
export function ventaDeLaReserva(mesaEscrita: string | undefined, ventas: VentaFudo[], elegir: ElegidasFudo = {}):
  { venta: VentaFudo } | { falta: 'mesa' | 'venta' | 'ambigua' } {
  const mesas = mesasEscritas(mesaEscrita);
  if (!mesas.length) return { falta: 'mesa' };
  const elegidas = new Set(idsElegidos(elegir.elegidas));
  // Si alguna de sus ventas sigue abierta, esa: es la que se puede cargar.
  const todas = mesas.map((m) => ventasDeUnaMesa(m, ventas, elegidas, elegir.tomadas));
  for (const e of todas) {
    const abierta = 'ventas' in e ? e.ventas.find((v) => v.estado === 'IN-COURSE') : undefined;
    if (abierta) return { venta: abierta };
  }
  const primera = todas[0];
  return 'falta' in primera ? primera : { venta: primera.ventas.at(-1)! };
}

/**
 * **Las ventas de Fudo de una mesa**: las de esa mesa ese día, de la más
 * antigua a la última (`deLaMesa`), y las que van a la reserva (`ventas`).
 * Una anulada no cuenta. **Con el salón escrito, tiene que calzar**; sin
 * salón, vale cualquiera con ese número, salvo que haya dos salones con esa
 * mesa: ahí no se adivina y responde `ambigua` (salvo que la reserva ya haya
 * elegido sus ventas).
 *
 * - **Con ventas elegidas de esta mesa**, van esas, todas.
 * - **Si no**, una: la que sigue abierta, y si no, la última; sin contar las
 *   que eligió otra reserva. Si todas son de otra, la de siempre: dos
 *   reservas pueden compartir una mesa.
 */
function ventasDeUnaMesa(mesaEscrita: string | undefined, ventas: VentaFudo[], elegidas: Set<string>, tomadas?: Map<string, string>):
  { ventas: VentaFudo[]; deLaMesa: VentaFudo[]; elegidas: boolean } | { falta: 'mesa' | 'venta' | 'ambigua' } {
  const mesa = mesaDeTexto(mesaEscrita);
  if (!mesa) return { falta: 'mesa' };
  const deLaMesa = ventas.filter((v) => v.estado !== 'CANCELED' && v.mesa === mesa.numero
    && (!mesa.salon || comparable(v.salon).includes(mesa.salon) || mesa.salon.includes(comparable(v.salon) || '\u0000')))
    .sort((a, b) => a.creada.localeCompare(b.creada));
  if (deLaMesa.length === 0) return { falta: 'venta' };
  const mias = deLaMesa.filter((v) => elegidas.has(v.id));
  if (mias.length) return { ventas: mias, deLaMesa, elegidas: true };
  const salones = new Set(deLaMesa.map((v) => comparable(v.salon)));
  if (!mesa.salon && salones.size > 1) return { falta: 'ambigua' };
  const libres = deLaMesa.filter((v) => !tomadas?.has(v.id));
  const pozo = libres.length ? libres : deLaMesa;
  const abierta = pozo.filter((v) => v.estado === 'IN-COURSE');
  return { ventas: [(abierta.length ? abierta : pozo).at(-1)!], deLaMesa, elegidas: false };
}

/**
 * **Qué ventas eligió cada reserva del día** (2026-12-20): id de la venta →
 * nombre de la reserva. Para no darle a otra la venta que ya es de una.
 */
export function ventasTomadas(reservas: { id?: string; nombre?: string; ventasFudo?: string; unidaCon?: string }[], menos?: string): Map<string, string> {
  const m = new Map<string, string>();
  // Las que van unidas con ella (2026-12-26) no son *otra*: es la misma cuenta.
  const grupo = menos === undefined ? '' : String(reservas.find((r) => r.id === menos)?.unidaCon ?? '').trim();
  for (const r of reservas) {
    if (menos !== undefined && (r.id === menos || (grupo && String(r.unidaCon ?? '').trim() === grupo))) continue;
    for (const id of idsElegidos(r.ventasFudo)) if (!m.has(id)) m.set(id, r.nombre || 'otra reserva');
  }
  return m;
}

/** Lo mismo, con el id de la reserva, para la pantalla: id de la venta → la reserva que la eligió. */
export function ventasElegidasDelDia(reservas: { id?: string; nombre?: string; ventasFudo?: string }[]): Record<string, { id: string; nombre: string }> {
  const m: Record<string, { id: string; nombre: string }> = {};
  for (const r of reservas) for (const v of idsElegidos(r.ventasFudo)) m[v] ??= { id: r.id ?? '', nombre: r.nombre || 'otra reserva' };
  return m;
}

/** La hora de Chile de una venta de Fudo (*"14:32"*); vacía si no se sabe. */
export function horaDeVenta(creada: string): string {
  const d = new Date(creada);
  if (!creada || Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false });
}

/** Lo que se muestra de una venta en el panel: el total, lo pagado y la propina. */
export interface ResumenVenta {
  id: string;
  abierta: boolean;
  mesa: string;
  personas: number;
  total: number;
  pagado: number;
  /** Lo que falta por pagar en Fudo; cero si está pagada. */
  falta: number;
  pagos: { medio: string; monto: number }[];
  propina: number;
  /** Cuántos ítems ya cargó el panel para esta reserva. */
  cargados: number;
  /** Los descuentos dados en Fudo, sin los anulados. */
  descuentos: DescuentoFudo[];
  /** Quién atiende en Fudo; con varias mesas, todos. */
  garzon: string;
  /** A nombre de quién está en Fudo: su ficha de cliente o el nombre escrito. */
  aNombreDe: string;
}

/** Una mesa del local, como está en Fudo. */
export interface MesaFudo { numero: number; salon: string }

/**
 * **Las mesas que existen en Fudo** (`GET /tables?include=room`), por salón y
 * número: son las teclas con que se elige la mesa de una reserva.
 */
export function leerMesas(respuesta: { data?: Recurso[]; included?: Recurso[] }): MesaFudo[] {
  const salones = new Map((respuesta?.included ?? []).filter((x) => x.type === 'Room').map((x) => [x.id, texto(x.attributes?.name)]));
  const mesas = (respuesta?.data ?? []).map((m) => ({
    numero: numero(m.attributes?.number),
    salon: salones.get(refs(m, 'room')[0]?.id ?? '') ?? ''
  })).filter((m) => m.numero > 0);
  return mesas.sort((a, b) => a.salon.localeCompare(b.salon, 'es') || a.numero - b.numero);
}

/**
 * Cómo se escribe una mesa de Fudo en la reserva: **solo el número**, salvo
 * que ese número exista en más de un salón (ahí va *"Terraza 12"*, que es lo
 * que `ventaDeLaReserva()` necesita para no adivinar).
 */
export function textoDeMesa(m: MesaFudo, todas: MesaFudo[]): string {
  const repetida = todas.filter((x) => x.numero === m.numero).length > 1;
  return repetida && m.salon ? `${m.salon} ${m.numero}` : String(m.numero);
}

/** Si lo escrito en la reserva es esa mesa de Fudo. */
export function esLaMesa(escrita: string, m: MesaFudo): boolean {
  const e = mesaDeTexto(escrita);
  if (!e || e.numero !== m.numero) return false;
  return !e.salon || comparable(m.salon).includes(e.salon) || e.salon.includes(comparable(m.salon) || '\u0000');
}

/** La marca que deja el panel en cada ítem que carga, para no cargar dos veces. */
export const marcaPanel = (idReserva: string) => `Panel · ${idReserva}`;

/**
 * **Varias ventas, como una sola** (2026-12-01): la de una reserva repartida
 * en varias mesas. Suma el total, lo pagado por medio y la propina; sigue
 * *abierta* si alguna lo está.
 */
export function resumenVentas(ventas: VentaFudo[], idReserva = ''): ResumenVenta {
  const partes = ventas.map((v) => resumenVenta(v, idReserva));
  if (partes.length === 1) return partes[0];
  const porMedio = new Map<string, number>();
  for (const p of partes) for (const x of p.pagos) porMedio.set(x.medio, (porMedio.get(x.medio) ?? 0) + x.monto);
  const suma = (k: 'personas' | 'total' | 'pagado' | 'falta' | 'propina' | 'cargados') => partes.reduce((n, p) => n + p[k], 0);
  return {
    id: partes.map((p) => p.id).join('+'),
    abierta: partes.some((p) => p.abierta),
    // La misma mesa varias veces (2026-12-20) se dice una vez, con cuántas ventas.
    mesa: [...new Set(partes.map((p) => p.mesa))].map((m) => {
      const n = partes.filter((p) => p.mesa === m).length;
      return n > 1 ? `${m} (${n} ventas)` : m;
    }).join(' + '),
    personas: suma('personas'), total: suma('total'), pagado: suma('pagado'), falta: suma('falta'),
    pagos: [...porMedio].map(([medio, monto]) => ({ medio, monto })),
    propina: suma('propina'), cargados: suma('cargados'),
    descuentos: partes.flatMap((p) => p.descuentos),
    garzon: [...new Set(partes.map((p) => p.garzon).filter(Boolean))].join(', '),
    aNombreDe: [...new Set(partes.map((p) => p.aNombreDe).filter(Boolean))].join(', ')
  };
}

export function resumenVenta(v: VentaFudo, idReserva = ''): ResumenVenta {
  // Lo pagado por medio, sumado: dos pagos con tarjeta son una sola línea.
  const porMedio = new Map<string, number>();
  for (const p of v.pagos) porMedio.set(p.medio, (porMedio.get(p.medio) ?? 0) + p.monto);
  const pagado = [...porMedio.values()].reduce((n, x) => n + x, 0);
  const marca = idReserva ? marcaPanel(idReserva) : '';
  return {
    id: v.id,
    abierta: v.estado === 'IN-COURSE',
    mesa: [v.salon, v.mesa ? `mesa ${v.mesa}` : ''].filter(Boolean).join(' · '),
    personas: v.personas,
    total: Math.round(v.total),
    pagado: Math.round(pagado),
    falta: Math.max(0, Math.round(v.total - pagado)),
    pagos: [...porMedio].map(([medio, monto]) => ({ medio, monto: Math.round(monto) })),
    propina: Math.round(v.propina),
    cargados: marca ? v.items.filter((i) => !i.anulado && i.comentario.startsWith(marca)).length : 0,
    descuentos: v.descuentos ?? [],
    garzon: v.garzon ?? '',
    aNombreDe: v.cliente?.nombre || v.nombreCliente || ''
  };
}

/**
 * **Un descuento de Fudo, en palabras**: *10%*, *$5.000* o *10% ($5.000)*.
 * Varios van separados por *+*. Vacío si no hay ninguno.
 */
export function textoDescuentos(ds: DescuentoFudo[] | undefined): string {
  const plata = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');
  return (ds ?? []).map((d) => d.porcentaje > 0 && d.monto > 0 ? `${d.porcentaje}% (${plata(d.monto)})`
    : d.porcentaje > 0 ? `${d.porcentaje}%` : plata(d.monto)).join(' + ');
}

/** Un ítem que el panel carga en la venta: el producto por nombre, ya con su precio en Fudo. */
export interface ItemParaCargar {
  /** El nombre en el panel (el de *Productos*). */
  nombre: string;
  /** Cómo se busca en Fudo: lo escrito en *En Fudo*, o el mismo nombre. */
  enFudo: string;
  cantidad: number;
  /** El precio por unidad, con IVA, como se cobra en Fudo. Cero si no se cobra (pagado, canje). */
  precio: number;
  comentario: string;
}

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');
const enCarta = (nombre: string, menus: Menu[]) => {
  const c = comparable(nombre).replace(/^menu\s+/, '');
  return menus.find((m) => comparable(m.nombre).replace(/^menu\s+/, '') === c);
};

/**
 * **Lo que se carga en Fudo de una reserva** (la parte 2). Los mismos precios
 * que dice *Cómo ingresarla en Fudo* (`comoIngresar()`):
 *
 * - **De una cotización**: cada línea acordada, con su precio en Fudo —con IVA
 *   y su descuento—; un monto fijo (arriendo, show) va una vez. Lo que cobra
 *   otra empresa no va. **El descuento sobre el total no es un ítem**: se
 *   avisa para ponerlo en la cuenta de Fudo.
 * - **Pagada o canje**: los menús a $0, con *Pagado* o *Canje* en el
 *   comentario: se ven en la cocina y en la mesa, y no se cobran.
 * - **Por pagar o abonada**: los menús con el precio anotado en la reserva, o
 *   el del local. Si abonó, se avisa cuánto, para registrarlo como pago.
 * - **Lo agregado a la mesa y el show a la carta**, con su precio. *A la carta*
 *   no se carga: lo pide cada uno.
 * - **Compró pago directo y no aparece pagada**: no se carga, como no se
 *   ingresa a mano (`rojo`).
 *
 * Cada ítem lleva en el comentario la marca del panel con el id de la reserva
 * (`marcaPanel()`), que es lo que impide cargarla dos veces.
 */
export function itemsParaFudo(
  r: Pick<Reserva, 'id' | 'menu' | 'tipoPago' | 'estadoPago' | 'monto'>
    & { abonado?: number | null; agregados?: string; showAparte?: string; precios?: string; descuentoTienda?: string; notaPago?: string } & Rectificacion,
  menus: Menu[],
  cotizacion?: { p: Pick<Presupuesto, 'id' | 'descuento' | 'sinIva'>; lineas: LineaPresupuesto[] }
): { items: ItemParaCargar[]; avisos: string[]; rojo?: string } {
  if (liberaCupo(r.estadoPago)) return { items: [], avisos: [], rojo: 'La reserva está cancelada: no se carga.' };
  const estado = String(r.estadoPago || '').trim().toLowerCase();
  const marca = marcaPanel(r.id);
  const enFudo = (nombre: string) => texto(enCarta(nombre, menus)?.enFudo) || nombre;
  const avisos: string[] = [];
  const items: ItemParaCargar[] = [];
  const canje = !cotizacion && esCanje(r);
  const pagada = estado === ESTADO_PAGO.pagado;
  const deShopify = !cotizacion && !esManual(r.id);
  if (deShopify && r.tipoPago === TIPO_PAGO.directo && !pagada) {
    return { items: [], avisos: [], rojo: 'Compró pago directo pero no aparece pagada: avísale al jefe de turno antes de cargarla.' };
  }

  if (cotizacion) {
    const { p, lineas } = cotizacion;
    for (const l of lineas.filter((x) => x.presupuesto === p.id && !texto(x.loCobra))) {
      const m = enCarta(l.concepto, menus);
      const fijo = m?.cobro === COBRO.fijo;
      const cantidad = fijo ? 1 : Math.max(0, Math.round(l.cantidad));
      if (cantidad <= 0) continue;
      const masIva = l.ivaIncluido === false && !p.sinIva;
      const unidad = Math.max(0, Math.round(l.precio * (1 - (Number(l.descuento) || 0) / 100) * (masIva ? 1 + IVA : 1)));
      items.push({
        nombre: l.concepto, enFudo: enFudo(l.concepto), cantidad,
        precio: pagada ? 0 : unidad,
        comentario: `${marca}${pagada ? ' · pagado' : ''}`
      });
    }
    const d = Number(p.descuento) || 0;
    if (d > 0 && !pagada) avisos.push(`Descuento de ${d}% sobre el total: ponlo en la cuenta de Fudo.`);
  } else {
    const precios = leerPrecios(r.precios);
    // **El descuento de la reserva va en el precio de cada menú** (2026-12-05,
    // `lib/descuentoReserva.ts`): así la cuenta de Fudo dice lo mismo que el
    // monto. Uno puesto al rectificar el día se avisa, como en la caja.
    const desc = pagada || canje ? 0 : descuentoVigente(r);
    const enElPrecio = desc > 0 && esDescuentoDeReserva(r);
    for (const plato of desglosarMenu(menuEfectivo(r), menus)) {
      if (comparable(plato.menu) === comparable(A_LA_CARTA)) continue;
      const lista = enCarta(plato.menu, menus)?.precioEnLocal ?? 0;
      const base = pagada || canje ? 0 : precioEnLaReserva(precios, plato.menu,
        // El descuento con que llegó de Shopify (2026-12-26), como en la caja.
        deShopify ? conDescuentoTienda(r.descuentoTienda, plato.menu, lista) : lista);
      const precio = enElPrecio ? Math.round(base * (1 - desc / 100)) : base;
      items.push({
        nombre: plato.menu, enFudo: enFudo(plato.menu), cantidad: plato.cantidad, precio,
        comentario: `${marca}${canje ? ' · canje' : pagada ? ' · pagado' : enElPrecio && base > 0 ? ` · −${desc}%` : ''}`
      });
    }
    if (desc > 0 && !enElPrecio) avisos.push(`Descuento de ${desc}%: ponlo en la cuenta de Fudo.`);
  }
  // Lo que se cobra aparte, en cualquier estado del pago: lo agregado a la
  // mesa y el show de quien come a la carta.
  const precios = leerPrecios(r.precios);
  for (const a of leerAgregados(r.agregados)) {
    if (a.menu === A_LA_CARTA) continue;
    items.push({
      nombre: a.menu, enFudo: enFudo(a.menu), cantidad: a.cantidad,
      precio: precioEnLaReserva(precios, a.menu, enCarta(a.menu, menus)?.precioEnLocal ?? 0),
      comentario: `${marca} · agregado`
    });
  }
  const show = showAparte(r.showAparte);
  if (show && show.cuantos > 0) {
    const producto = menus.find((m) => m.tipo === TIPO_PRODUCTO.show)?.nombre ?? 'Show ecuestre';
    items.push({ nombre: producto, enFudo: enFudo(producto), cantidad: show.cuantos, precio: show.precio,
      comentario: `${marca} · show a la carta` });
  }
  if (estado === ESTADO_PAGO.abonado && (r.abonado ?? 0) > 0) {
    avisos.push(`Abonó ${pesos(r.abonado ?? 0)}: regístralo como pago en Fudo.`);
  }
  const sinPrecio = items.filter((i) => i.precio <= 0 && !pagada && !canje && !i.comentario.includes('pagado'));
  if (sinPrecio.length && !cotizacion) {
    avisos.push(`Sin precio en Productos: ${sinPrecio.map((i) => i.nombre).join(', ')}. Se cargan a $0.`);
  }
  return { items, avisos };
}

/** Un producto de Fudo: su id y su nombre. */
export interface ProductoFudo { id: string; nombre: string; activo: boolean }

export function leerProductos(respuesta: { data?: Recurso[] }): ProductoFudo[] {
  return (Array.isArray(respuesta?.data) ? respuesta.data : []).filter((p) => p?.type === 'Product').map((p) => ({
    id: texto(p.id), nombre: texto(p.attributes?.name), activo: p.attributes?.active !== false
  }));
}

/**
 * **El producto de Fudo de cada ítem**: lo escrito en *En Fudo* puede ser el
 * número del producto o su nombre; en blanco, el nombre del panel. El nombre se
 * compara sin tildes, mayúsculas ni *Menú* delante, y se prefiere el activo. Lo
 * que no se encuentra vuelve en `faltan`, y entonces **no se carga nada**: una
 * mesa a medio cargar es peor que una sin cargar.
 */
export function productosDeLosItems(items: ItemParaCargar[], productos: ProductoFudo[]):
  { conProducto: (ItemParaCargar & { producto: string })[]; faltan: string[] } {
  const limpio = (t: string) => comparable(t).replace(/^menu\s+/, '');
  const faltan: string[] = [];
  const conProducto = items.flatMap((i) => {
    const buscado = i.enFudo.trim();
    const porId = /^\d+$/.test(buscado) ? productos.find((p) => p.id === buscado) : undefined;
    const porNombre = productos.filter((p) => limpio(p.nombre) === limpio(buscado))
      .sort((a, b) => Number(b.activo) - Number(a.activo))[0];
    const p = porId ?? porNombre;
    if (!p) { faltan.push(i.nombre === buscado ? i.nombre : `${i.nombre} (${buscado})`); return []; }
    return [{ ...i, producto: p.id }];
  });
  return { conProducto, faltan: [...new Set(faltan)] };
}

/** El cuerpo de `POST /items`: un ítem en la venta. */
export function cuerpoItem(i: ItemParaCargar & { producto: string }, venta: string, uuid: string) {
  return {
    data: {
      type: 'Item',
      attributes: { quantity: i.cantidad, price: i.precio, comment: i.comentario.slice(0, 255), origin: 'MOBILE', uuid },
      relationships: {
        product: { data: { id: i.producto, type: 'Product' } },
        sale: { data: { id: venta, type: 'Sale' } }
      }
    }
  };
}

/**
 * **El día de Chile, en horas de Fudo** (UTC): de las 00:00 a las 23:59:59 de
 * ese día en Santiago. Chile está a −3 o −4 según la época; se toma una ventana
 * de 28 horas que cubre las dos y después se filtra por la fecha local.
 */
export function rangoDelDia(fecha: string): { desde: string; hasta: string } {
  const base = Date.parse(fecha + 'T00:00:00Z');
  // **Sin milésimas** (2026-12-01, lo mostró la primera prueba con el Fudo de
  // verdad: respondió 400): su filtro acepta `2026-11-29T00:00:00Z`, no `…00.000Z`.
  const iso = (t: number) => new Date(t).toISOString().replace(/\.\d{3}Z$/, 'Z');
  return { desde: iso(base), hasta: iso(base + 28 * 3600 * 1000) };
}

/** La fecha de Chile de un instante de Fudo. */
export function fechaChile(instante: string): string {
  const d = new Date(instante);
  if (isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(d);
}
