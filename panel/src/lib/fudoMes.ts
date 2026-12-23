/**
 * **Las ventas de Fudo del mes, en Drive cada noche** (2026-12-23, lo pidió el
 * cliente para el resultado operacional de cada mes: *"lo mismo con ventas
 * Fudo"*, después de pedir que los datos se traigan por API y no bajando
 * archivos a mano; eligió *"Sí, así"* a la propuesta).
 *
 * Cada noche el panel le pide a Fudo las ventas del mes en curso y deja en
 * Drive, en la carpeta *Datos para el informe* de la unidad de comprobantes,
 * un Excel **`Fudo AAAA-MM.xlsx`** con las mismas hojas y columnas del
 * exporte de ventas de Fudo: *Ventas* (con *Desde* y *Hasta* arriba del
 * encabezado, como el de Fudo), *Adiciones*, *Pagos*, *Descuentos* y
 * *Propinas*. Así el informe lee este archivo o uno bajado de Fudo a mano, sin
 * cambiar nada. Uno por mes, que se reemplaza; los primeros cinco días del mes
 * se rehace además el anterior, por lo que se cierre tarde.
 *
 * **Faltan, a propósito**, las columnas que la API no da o que el informe no
 * usa: la caja, lo fiscal, el origen, los costos y el nombre del descuento.
 *
 * Este archivo es puro (con pruebas en `prueba.ts`): arma las filas desde lo
 * que devuelve `GET /sales` (JSON:API, lo relacionado en `included`). La
 * llamada está en `fudoApi.ts` (`ventasDelMes()`), el guardado en `drive.ts`
 * y la tarea en `/api/fudo/mes`.
 */
import { indice, refs, fechaChile, type Recurso } from './fudoVentas.ts';
import type { Celda, HojaXlsx } from './xlsxEscribir.ts';

/** La carpeta de la unidad de comprobantes donde quedan los archivos del mes. */
export const CARPETA_INFORME = 'Datos para el informe';
export const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const nombreDelArchivo = (mes: string) => `Fudo ${mes}.xlsx`;
export const esMes = (t: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(t);

/** Cuántos días del mes nuevo se sigue rehaciendo el anterior. */
export const DIAS_PARA_EL_ANTERIOR = 5;

/** `2026-12` → `2027-01`; `2026-01` con −1 → `2025-12`. */
export function otroMes(mes: string, cuantos: number): string {
  const total = Number(mes.slice(0, 4)) * 12 + Number(mes.slice(5, 7)) - 1 + cuantos;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

/**
 * **Qué meses se rehacen esta noche**: el del día de Chile y, los primeros
 * cinco días, también el anterior (una mesa que se cerró o se corrigió tarde).
 */
export function mesesARehacer(hoy: string): string[] {
  const mes = hoy.slice(0, 7);
  return Number(hoy.slice(8, 10)) <= DIAS_PARA_EL_ANTERIOR ? [otroMes(mes, -1), mes] : [mes];
}

/**
 * **El rango que se le pide a Fudo**: desde las 00:00 UTC del día 1, que es
 * antes de la medianoche de Chile, hasta las 06:00 UTC del día 1 del mes
 * siguiente, que es después. Sobra de los dos lados a propósito: después se
 * deja solo lo que en Chile es de ese mes (`fechaChile()`). Sin milésimas: el
 * filtro de Fudo no las acepta.
 */
export function rangoDelMes(mes: string): { desde: string; hasta: string } {
  return { desde: `${mes}-01T00:00:00Z`, hasta: `${otroMes(mes, 1)}-01T06:00:00Z` };
}

const HORA = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

/** Un instante de Fudo en la hora de Chile, `AAAA-MM-DD HH:MM:SS`; vacío si no es una fecha. */
export function horaChile(instante: unknown): string {
  const d = new Date(String(instante ?? ''));
  if (!instante || isNaN(d.getTime())) return '';
  const p = Object.fromEntries(HORA.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

/** Las palabras del exporte de Fudo para lo que la API manda en inglés. */
const ESTADO: Record<string, string> = {
  CLOSED: 'Cerrada', CANCELED: 'Cancelada', 'IN-COURSE': 'En curso', PENDING: 'Pendiente'
};
const TIPO: Record<string, string> = { 'EAT-IN': 'Local', TAKEAWAY: 'Mostrador', DELIVERY: 'Delivery' };
const MOTIVO: Record<string, string> = {
  ERROR: 'Error de registro', TEST: 'Prueba', 'NOT-AVAILABLE': 'Producto no disponible',
  'CANCELED-BY-GUEST': 'Cancelado por el cliente', 'DELAY-IN-KITCHEN': 'Demora en cocina',
  'GUEST-DISSATISFACTION': 'Cliente insatisfecho', 'ITEM-CHANGE': 'Cambio de producto', OTHER: 'Otro'
};

/** Las columnas, con los nombres del exporte de Fudo (el informe las busca por nombre). */
export const COLUMNAS = {
  Ventas: ['Id', 'Fecha', 'Creación', 'Cerrada', 'Estado', 'Cliente', 'Mesa', 'Sala', 'Personas',
    'Camarero / Repartidor', 'Medio de Pago', 'Total', 'Tipo de Venta', 'Comentario'],
  Adiciones: ['Id. Venta', 'Creación', 'Producto', 'Categoría', 'Cantidad', 'Precio', 'Creada por',
    'Cancelada', 'Comentario', 'Motivo de cancelación', 'Comentario de cancelación'],
  Pagos: ['Id. Venta', 'Fecha Pago', 'Medio de Pago', 'Monto', 'Camarero / Repartidor', 'Tipo de Venta',
    'Sala', 'Mesa', 'Cancelado'],
  Descuentos: ['Id. Venta', 'Creación Venta', 'Valor', 'Porcentaje', 'Cancelado'],
  Propinas: ['Id. Venta', 'Valor', 'Cancelada']
};

/** Lo que dice el archivo de un vistazo, para la respuesta de la tarea. */
export interface ResumenMes {
  ventas: number;
  /** Lo que suman las ventas que no se cancelaron. */
  total: number;
  adiciones: number;
  /**
   * **Adiciones sin categoría**: si la llave de Fudo no deja ver las
   * categorías, el informe no puede separar menús de bebidas. Se dice en la
   * respuesta para que no pase callado.
   */
  sinCategoria: number;
  /** Las adiciones anuladas (en el exporte de Fudo, *Cancelada = Si*). */
  canceladas: number;
  /**
   * **Ítems que la venta nombra y Fudo no mandó**: si no es 0, faltan
   * adiciones en el archivo. Se dice para que no pase callado.
   */
  sinDatos: number;
}

type Pagina = { data?: Recurso[] | Recurso; included?: Recurso[] };

const texto = (v: unknown) => String(v ?? '').trim();
const numero = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const siNo = (v: unknown) => (v ? 'Si' : 'No');
/** El id como número si lo es, como en el exporte; si no, como texto. */
const id = (t: string): Celda => (/^\d{1,15}$/.test(t) ? Number(t) : t);
const ddmmaaaa = (mes: string) => `01/${mes.slice(5, 7)}/${mes.slice(0, 4)} 00:00`;

/**
 * **Las hojas del Excel del mes**, desde las páginas de `GET /sales`. Tolerante
 * como `leerVentas()`: lo que no venga queda en blanco. Una venta que aparece
 * en dos páginas (se creó otra mientras se pedían) va una vez, y un ítem que
 * es modificador de otro no se cuenta como adición.
 */
export function hojasDelMes(paginas: Pagina[], mes: string): {
  hojas: HojaXlsx[]; resumen: ResumenMes;
  /** Por venta: cuántas adiciones y cuántas anuladas, para compararlo con el exporte de Fudo. */
  porVenta: Record<string, [number, number]>;
} {
  const buscar = indice(paginas.flatMap((p) => p?.included ?? []));
  const nombre = (r: Recurso | undefined, rel: string) =>
    texto(refs(r, rel).map((x) => buscar(x.type, x.id))[0]?.attributes?.name);
  const vistas = new Set<string>();
  const ventas = paginas
    .flatMap((p) => (Array.isArray(p?.data) ? p.data : p?.data ? [p.data] : []))
    .filter((v) => v?.type === 'Sale' && !vistas.has(v.id) && vistas.add(v.id))
    .filter((v) => fechaChile(texto(v.attributes?.createdAt)).slice(0, 7) === mes)
    .sort((a, b) => texto(a.attributes?.createdAt).localeCompare(texto(b.attributes?.createdAt)));

  const filas = { Ventas: [] as Celda[][], Adiciones: [] as Celda[][], Pagos: [] as Celda[][],
    Descuentos: [] as Celda[][], Propinas: [] as Celda[][] };
  const resumen: ResumenMes = { ventas: ventas.length, total: 0, adiciones: 0, sinCategoria: 0, canceladas: 0, sinDatos: 0 };
  const porVenta: Record<string, [number, number]> = {};

  for (const v of ventas) {
    const a = v.attributes ?? {};
    const mesa = refs(v, 'table').map((t) => buscar(t.type, t.id))[0];
    const numeroMesa = mesa ? numero(mesa.attributes?.number) || '' : '';
    const sala = nombre(mesa, 'room');
    const garzon = nombre(v, 'waiter');
    const tipo = TIPO[texto(a.saleType)] ?? texto(a.saleType);
    const anon = a.anonymousCustomer as { name?: unknown } | undefined;
    const cliente = nombre(v, 'customer') || texto(a.customerName) || texto(anon?.name);
    const pagos = refs(v, 'payments').map((p) => buscar(p.type, p.id)).filter((p): p is Recurso => !!p);
    const medios = [...new Set(pagos.filter((p) => !p.attributes?.canceled).map((p) => nombre(p, 'paymentMethod') || 'Otro'))]
      .sort((x, y) => x.localeCompare(y, 'es'));
    const estado = texto(a.saleState);
    if (estado !== 'CANCELED') resumen.total += numero(a.total);

    filas.Ventas.push([id(v.id), fechaChile(texto(a.createdAt)), horaChile(a.createdAt), horaChile(a.closedAt),
      ESTADO[estado] ?? estado, cliente, numeroMesa, sala, numero(a.people), garzon, medios.join('-'),
      numero(a.total), tipo, texto(a.comment)]);

    // **Todo ítem de la venta es una adición**, también uno que otro ítem
    // nombra en `subitems`: así cuenta el exporte de Fudo (2026-12-23,
    // comparado venta por venta con noviembre). Dejarlos fuera restaba 94
    // adiciones en tres ventas. Los modificadores (el punto de la carne) van
    // en otra hoja del exporte, *Adiciones de Modificadores*, que el informe
    // no usa.
    const nombrados = refs(v, 'items');
    const items = nombrados.map((i) => buscar(i.type, i.id)).filter((i): i is Recurso => !!i);
    resumen.sinDatos += nombrados.length - items.length;
    const cuenta: [number, number] = (porVenta[v.id] ??= [0, 0]);
    for (const i of items) {
      const ia = i.attributes ?? {};
      const producto = refs(i, 'product').map((p) => buscar(p.type, p.id))[0];
      const categoria = nombre(producto, 'productCategory');
      resumen.adiciones++;
      cuenta[0]++;
      if (ia.canceled) { resumen.canceladas++; cuenta[1]++; }
      if (!categoria && !ia.canceled) resumen.sinCategoria++;
      filas.Adiciones.push([id(v.id), horaChile(ia.createdAt), texto(producto?.attributes?.name), categoria,
        numero(ia.quantity), numero(ia.price), nombre(i, 'createdBy'), siNo(ia.canceled), texto(ia.comment),
        ia.canceled ? MOTIVO[texto(ia.cancellationReason)] ?? texto(ia.cancellationReason) : '',
        texto(ia.cancellationComment)]);
    }
    for (const p of pagos) {
      filas.Pagos.push([id(v.id), horaChile(p.attributes?.createdAt), nombre(p, 'paymentMethod') || 'Otro',
        numero(p.attributes?.amount), garzon, tipo, sala, numeroMesa, siNo(p.attributes?.canceled)]);
    }
    for (const d of refs(v, 'discounts').map((x) => buscar(x.type, x.id)).filter((x): x is Recurso => !!x)) {
      filas.Descuentos.push([id(v.id), horaChile(a.createdAt), numero(d.attributes?.amount),
        numero(d.attributes?.percentage), siNo(d.attributes?.canceled)]);
    }
    for (const t of refs(v, 'tips').map((x) => buscar(x.type, x.id)).filter((x): x is Recurso => !!x)) {
      filas.Propinas.push([id(v.id), numero(t.attributes?.amount), siNo(t.attributes?.canceled)]);
    }
  }

  const hojas: HojaXlsx[] = (Object.keys(COLUMNAS) as (keyof typeof COLUMNAS)[]).map((h) => ({
    nombre: h, encabezado: COLUMNAS[h], filas: filas[h],
    // Como el exporte de Fudo: *Desde* y *Hasta* arriba, y una fila en blanco.
    ...(h === 'Ventas' ? { antes: [['Desde', ddmmaaaa(mes)], ['Hasta', ddmmaaaa(otroMes(mes, 1))], []] } : {})
  }));
  return { hojas, resumen, porVenta };
}
