/**
 * **La llamada a Fudo** (2026-12-01). Lo que se lee y se arma está en
 * `fudoVentas.ts`, que es puro; acá solo se pide.
 *
 * - **Apagado hasta que estén las credenciales**: `FUDO_API_KEY` y
 *   `FUDO_API_SECRET` en Vercel (las da soporte de Fudo, para un usuario de la
 *   API). Sin ellas, `fudoEncendido()` es falso y el panel no muestra nada de
 *   esto.
 * - **El token dura 24 horas**: se pide a `auth.fu.do` con la llave y el
 *   secreto, y se guarda en la memoria de la instancia hasta 10 minutos antes
 *   de que venza. No se guarda en la planilla.
 * - **Escribir, solo en producción** (`fudoEscribe()`): una versión de prueba
 *   arma lo que cargaría y lo muestra, pero no toca la caja de verdad. Fudo no
 *   tiene una cuenta de prueba como la tienda de desarrollo de Shopify.
 * - **Solo Lo Pirque**: Asados y Corderos no usa Fudo.
 */
import { leerVentas, leerProductos, leerMesas, rangoDelDia, fechaChile, type VentaFudo, type ProductoFudo, type MesaFudo } from './fudoVentas.ts';
import { rangoDelMes } from './fudoMes.ts';

const API = 'https://api.fu.do/v1alpha1';
const AUTH = 'https://auth.fu.do/api';

export function fudoEncendido(): boolean {
  return !!(process.env.FUDO_API_KEY && process.env.FUDO_API_SECRET);
}

/**
 * **Cargar en Fudo va apagado hasta probarlo** (2026-12-01, lo decidió el
 * cliente: partir solo leyendo): además de producción, pide `FUDO_CARGA=si`.
 * Sin esa variable el panel lee de Fudo y muestra lo que cargaría, sin
 * escribir nada, también en producción.
 */
export function fudoEscribe(): boolean {
  return fudoEncendido() && process.env.VERCEL_ENV === 'production' && process.env.FUDO_CARGA === 'si';
}

/**
 * **Poner el nombre de la reserva en la mesa de Fudo** (2026-12-08, etapa 2,
 * `fudoNombres.ts`) tiene su propio interruptor, aparte de cargar los menús:
 * producción y `FUDO_NOMBRES=si`. Sin él, el panel dice lo que pondría y no
 * escribe. En Fudo pide *Ventas → Actualizar* y, para la ficha, *Clientes →
 * Listar* y *Crear* en el rol de la llave.
 */
export function fudoNombra(): boolean {
  return fudoEncendido() && process.env.VERCEL_ENV === 'production' && process.env.FUDO_NOMBRES === 'si';
}

const memoria: { token?: string; vence?: number } = {};

async function token(): Promise<string> {
  if (memoria.token && (memoria.vence ?? 0) > Date.now() + 10 * 60 * 1000) return memoria.token;
  const r = await fetch(AUTH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ apiKey: process.env.FUDO_API_KEY, apiSecret: process.env.FUDO_API_SECRET })
  });
  if (!r.ok) throw new Error(`Fudo no aceptó las credenciales (${r.status}).`);
  const j = await r.json() as { token?: string; exp?: number };
  if (!j.token) throw new Error('Fudo no devolvió un token.');
  memoria.token = j.token;
  // `exp` viene en segundos desde 1970; sin él, se asumen las 24 horas.
  memoria.vence = j.exp ? j.exp * 1000 : Date.now() + 24 * 3600 * 1000;
  return j.token;
}

/** Una llamada a la API, con el token. Un 401 renueva el token una vez. */
export async function pedirFudo(ruta: string, opciones: { method?: string; body?: unknown } = {}, otraVez = true): Promise<unknown> {
  const r = await fetch(API + ruta, {
    method: opciones.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${await token()}`,
      Accept: 'application/json',
      ...(opciones.body ? { 'Content-Type': 'application/json' } : {})
    },
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
    cache: 'no-store'
  });
  if (r.status === 401 && otraVez) { memoria.token = undefined; return pedirFudo(ruta, opciones, false); }
  if (r.status === 429) throw new Error('Fudo pidió esperar un momento (demasiadas consultas). Prueba en un minuto.');
  if (!r.ok) {
    const detalle = await r.text().catch(() => '');
    throw new Error(`Fudo respondió ${r.status}${detalle ? ': ' + detalle.slice(0, 200) : ''}`);
  }
  return r.status === 204 ? null : r.json();
}

/** Lo que se pide de cada venta: la mesa con su salón, los pagos con su medio, la propina y los ítems. */
const INCLUIR = 'table.room,payments.paymentMethod,tips,items.product';

/**
 * **Los descuentos y el garzón, si la llave los deja ver** (2026-12-08, lo
 * pidió el cliente: *"si se dio en Fudo un descuento, que este descuento
 * también se refleje ya en el panel"*). Los permisos son del rol de Fudo al
 * que está asociada la llave: si uno de estos responde 403, **no puede botar
 * la lectura de las ventas**, que es de lo que depende el cierre del día. Por
 * eso van aparte: se piden con lo de siempre y, si Fudo rechaza la llamada, se
 * prueba cada uno solo, una vez por instancia, y se sigue con los que sirven.
 */
const EXTRAS = ['discounts', 'waiter', 'customer'];
/** Lo que sirve de cada lista de extras, por instancia: se prueba una vez. */
const recuerdo = new Map<string, string[]>();
const esRechazo = (e: unknown) => /respondió (400|403)/.test(String(e));

/**
 * Pide con lo de siempre (`base`) más los extras que la llave deje ver. Si Fudo
 * rechaza la llamada con todos, prueba cada extra solo **con una venta**
 * (`page[size]=1`: no vuelve a bajar un mes entero por cada uno) y sigue con
 * los que sirven.
 */
async function pedirConExtras(ruta: (incluir: string) => string, base: string, extras: string[]): Promise<unknown> {
  const clave = extras.join(',');
  const con = (xs: string[]) => pedirFudo(ruta([base, ...xs].join(',')));
  const ya = recuerdo.get(clave);
  if (ya) return con(ya);
  try {
    const r = await con(extras);
    recuerdo.set(clave, extras);
    return r;
  } catch (e) {
    if (!esRechazo(e)) throw e;
  }
  const sirven: string[] = [];
  for (const x of extras) {
    const prueba = '/sales?' + new URLSearchParams({ 'page[size]': '1', include: [base, x].join(',') }).toString();
    try { await pedirFudo(prueba); sirven.push(x); } catch (e) { if (!esRechazo(e)) throw e; }
  }
  // Si tampoco responde sin ellos, el error es otro y se dice tal cual.
  const r = await con(sirven);
  recuerdo.set(clave, sirven);
  return r;
}

const pedirVentas = (ruta: (incluir: string) => string) => pedirConExtras(ruta, INCLUIR, EXTRAS);

/**
 * **Las ventas de un día de Chile**, de a 500 (el máximo de Fudo), hasta 4
 * páginas: un día del restaurante no llega a 2.000 ventas.
 */
export async function ventasDelDia(fecha: string): Promise<VentaFudo[]> {
  const { desde, hasta } = rangoDelDia(fecha);
  const salida: VentaFudo[] = [];
  for (let pagina = 1; pagina <= 4; pagina++) {
    const r = await pedirVentas((incluir) => '/sales?' + new URLSearchParams({
      'filter[createdAt]': `and(gte.${desde},lte.${hasta})`,
      include: incluir,
      sort: 'createdAt',
      'page[size]': '500',
      'page[number]': String(pagina)
    }).toString()) as { data?: unknown[] };
    const ventas = leerVentas(r as Parameters<typeof leerVentas>[0]);
    salida.push(...ventas);
    if ((r?.data?.length ?? 0) < 500) break;
  }
  return salida.filter((v) => fechaChile(v.creada) === fecha);
}

/** Una venta sola, con lo mismo incluido: para mirarla justo antes de cargar. */
export async function ventaFudo(id: string): Promise<VentaFudo | null> {
  const r = await pedirVentas((incluir) => `/sales/${encodeURIComponent(id)}?include=${incluir}`);
  return leerVentas(r as Parameters<typeof leerVentas>[0])[0] ?? null;
}

/** El catálogo de Fudo, para encontrar cada producto por su nombre. */
export async function productosFudo(): Promise<ProductoFudo[]> {
  const salida: ProductoFudo[] = [];
  for (let pagina = 1; pagina <= 6; pagina++) {
    const q = new URLSearchParams({ 'page[size]': '500', 'page[number]': String(pagina), 'fields[product]': 'name,active' });
    const r = await pedirFudo('/products?' + q.toString()) as { data?: unknown[] };
    salida.push(...leerProductos(r as Parameters<typeof leerProductos>[0]));
    if ((r?.data?.length ?? 0) < 500) break;
  }
  return salida;
}

/** Las mesas del local, con su salón: las teclas para elegir la mesa de una reserva. */
export async function mesasFudo(): Promise<MesaFudo[]> {
  const q = new URLSearchParams({ 'page[size]': '500', include: 'room' });
  const r = await pedirFudo('/tables?' + q.toString());
  return leerMesas(r as Parameters<typeof leerMesas>[0]);
}

/**
 * **Lo que se pide para el Excel del mes** (2026-12-23, `fudoMes.ts`): además
 * de lo del día, la categoría de cada producto (para separar menús de bebidas)
 * y quién cargó cada ítem. Todo como extra: si la llave no deja ver algo, sale
 * en blanco en vez de botar el archivo.
 */
const EXTRAS_DEL_MES = ['discounts', 'waiter', 'customer', 'items.product.productCategory', 'items.createdBy'];

/**
 * **Las ventas de un mes de Chile, tal como las manda Fudo**: las páginas de
 * `GET /sales`, de a 500, hasta 8 (4.000 ventas; un mes del restaurante anda
 * en 250). Las arma `hojasDelMes()`.
 */
export async function ventasDelMes(mes: string): Promise<{ data?: unknown[]; included?: unknown[] }[]> {
  const { desde, hasta } = rangoDelMes(mes);
  const paginas: { data?: unknown[]; included?: unknown[] }[] = [];
  for (let pagina = 1; pagina <= 8; pagina++) {
    const r = await pedirConExtras((incluir) => '/sales?' + new URLSearchParams({
      'filter[createdAt]': `and(gte.${desde},lte.${hasta})`,
      include: incluir,
      sort: 'createdAt',
      'page[size]': '500',
      'page[number]': String(pagina)
    }).toString(), INCLUIR, EXTRAS_DEL_MES) as { data?: unknown[]; included?: unknown[] };
    paginas.push(r);
    if ((r?.data?.length ?? 0) < 500) return paginas;
  }
  throw new Error(`Fudo devolvió más de 4.000 ventas en ${mes}: revisa el rango antes de seguir.`);
}
