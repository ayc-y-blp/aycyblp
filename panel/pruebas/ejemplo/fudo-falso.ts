/**
 * **Fudo de mentira para el panel de ejemplo** (2026-12-01). `capturas.sh` lo
 * copia a la copia del panel y hace que `pedirFudo()` le pregunte a esto en vez
 * de a `api.fu.do`. Responde en el mismo formato de Fudo (JSON:API, con lo
 * relacionado en `included`), y guarda los ítems que se cargan al lado de la
 * planilla de ejemplo, así *Cargar en Fudo* se prueba de punta a punta sin
 * tocar la caja de nadie.
 *
 * Las ventas son del viernes 13 de noviembre de 2026, el *hoy* del ejemplo: la
 * mesa 11 cerrada (la de Martín Araya) y las mesas 5 y Terraza 12 abiertas.
 * **La mesa 11 tiene además dos ventas de antes** (2026-12-20): el grupo se fue
 * sumando por etapas, para probar *Elegir las ventas*.
 */
import fs from 'node:fs';

interface Venta { id: string; estado: string; creada: string; mesa: number; salon: string; personas: number;
  pagos: { medio: string; monto: number }[]; propina: number; descuento?: number; garzon?: string; total?: number;
  cliente?: string; nombreCliente?: string; comentario?: string;
  items: { producto: string; cantidad: number; precio: number; comentario: string }[] }

const PRODUCTOS = [
  ['101', 'Menú Tradiciones'], ['102', 'Menú A Brasas abiertas'], ['103', 'Menú Niños'], ['104', 'Menú Pequeños'],
  ['105', 'Lo Pirque'], ['106', 'Show ecuestre'], ['107', 'Bebida'], ['108', 'Café']
];

const INICIO: Venta[] = [
  { id: '9001', estado: 'CLOSED', creada: '2026-11-13T16:20:00Z', mesa: 11, salon: 'Salón', personas: 3,
    pagos: [{ medio: 'Tarjeta débito', monto: 94000 }, { medio: 'Efectivo', monto: 18000 }], propina: 11200, descuento: 5, garzon: 'Paula',
    items: [{ producto: '101', cantidad: 2, precio: 0, comentario: 'pagado' }, { producto: '104', cantidad: 1, precio: 0, comentario: 'pagado' },
      { producto: '107', cantidad: 6, precio: 3000, comentario: '' }] },
  { id: '9004', estado: 'CLOSED', creada: '2026-11-13T15:30:00Z', mesa: 11, salon: 'Salón', personas: 4, total: 52000,
    pagos: [{ medio: 'Tarjeta crédito', monto: 52000 }], propina: 5200, garzon: 'Paula',
    items: [{ producto: '107', cantidad: 8, precio: 6500, comentario: '' }] },
  { id: '9005', estado: 'CLOSED', creada: '2026-11-13T15:55:00Z', mesa: 11, salon: 'Salón', personas: 2, total: 21000,
    pagos: [{ medio: 'Efectivo', monto: 21000 }], propina: 0, garzon: 'Paula',
    items: [{ producto: '108', cantidad: 7, precio: 3000, comentario: '' }] },
  { id: '9002', estado: 'IN-COURSE', creada: '2026-11-13T16:45:00Z', mesa: 5, salon: 'Salón', personas: 4,
    pagos: [], propina: 0, descuento: 10, garzon: 'Paula', items: [{ producto: '107', cantidad: 4, precio: 3000, comentario: '' }] },
  { id: '9003', estado: 'IN-COURSE', creada: '2026-11-13T17:05:00Z', mesa: 12, salon: 'Terraza', personas: 8,
    pagos: [], propina: 0, items: [] }
];

/** Las fichas de cliente: una que ya existe, para probar que no se duplica. */
interface Cliente { id: string; nombre: string; telefono: string; email: string }
const CLIENTES: Cliente[] = [{ id: '501', nombre: 'Martín Araya', telefono: '+56 9 5550 0111', email: '' }];
const archivoClientes = () => (process.env.PLANILLA_EJEMPLO ?? '/tmp/planilla.json') + '.fudo-clientes.json';
function clientes(): Cliente[] {
  try { return JSON.parse(fs.readFileSync(archivoClientes(), 'utf8')); } catch { return structuredClone(CLIENTES); }
}
const comoCliente = (c: Cliente) => ({ id: c.id, type: 'Customer', attributes: { name: c.nombre, phone: c.telefono, email: c.email, active: true } });

const archivo = () => (process.env.PLANILLA_EJEMPLO ?? '/tmp/planilla.json') + '.fudo.json';
function ventas(): Venta[] {
  try { return JSON.parse(fs.readFileSync(archivo(), 'utf8')); } catch { return structuredClone(INICIO); }
}

function comoFudo(lista: Venta[]) {
  const included: unknown[] = PRODUCTOS.map(([id, name]) => ({ id, type: 'Product', attributes: { name, active: true } }));
  const data = lista.map((v) => {
    const total = v.items.reduce((n, i) => n + i.cantidad * i.precio, 0);
    included.push({ id: 't' + v.id, type: 'Table', attributes: { number: v.mesa }, relationships: { room: { data: { id: 'r' + v.salon, type: 'Room' } } } });
    included.push({ id: 'r' + v.salon, type: 'Room', attributes: { name: v.salon } });
    v.pagos.forEach((p, k) => {
      included.push({ id: `p${v.id}-${k}`, type: 'Payment', attributes: { amount: p.monto, canceled: false },
        relationships: { paymentMethod: { data: { id: 'm' + p.medio, type: 'PaymentMethod' } } } });
      included.push({ id: 'm' + p.medio, type: 'PaymentMethod', attributes: { name: p.medio } });
    });
    if (v.propina) included.push({ id: 'g' + v.id, type: 'Tip', attributes: { amount: v.propina } });
    if (v.descuento) included.push({ id: 'd' + v.id, type: 'Discount', attributes: { percentage: v.descuento, canceled: false } });
    const ficha = v.cliente ? clientes().find((x) => x.id === v.cliente) : undefined;
    if (ficha) included.push(comoCliente(ficha));
    if (v.garzon) included.push({ id: 'u' + v.garzon, type: 'User', attributes: { name: v.garzon } });
    v.items.forEach((i, k) => included.push({ id: `i${v.id}-${k}`, type: 'Item',
      attributes: { quantity: i.cantidad, price: i.precio, comment: i.comentario, canceled: false },
      relationships: { product: { data: { id: i.producto, type: 'Product' } } } }));
    return {
      id: v.id, type: 'Sale',
      attributes: { saleState: v.estado, createdAt: v.creada, people: v.personas, total: v.total ?? (v.estado === 'CLOSED' ? 112000 : total),
        customerName: v.nombreCliente ?? null, comment: v.comentario ?? null },
      relationships: {
        table: { data: { id: 't' + v.id, type: 'Table' } },
        payments: { data: v.pagos.map((_, k) => ({ id: `p${v.id}-${k}`, type: 'Payment' })) },
        tips: { data: v.propina ? [{ id: 'g' + v.id, type: 'Tip' }] : [] },
        discounts: { data: v.descuento ? [{ id: 'd' + v.id, type: 'Discount' }] : [] },
        waiter: { data: v.garzon ? { id: 'u' + v.garzon, type: 'User' } : null },
        customer: { data: v.cliente ? { id: v.cliente, type: 'Customer' } : null },
        items: { data: v.items.map((_, k) => ({ id: `i${v.id}-${k}`, type: 'Item' })) }
      }
    };
  });
  return { data, included };
}

export async function pedirFudoFalso(ruta: string, opciones: { method?: string; body?: unknown } = {}): Promise<unknown> {
  const lista = ventas();
  if (ruta.startsWith('/products')) {
    return { data: ruta.includes('page%5Bnumber%5D=1') || ruta.includes('page[number]=1') || !ruta.includes('number')
      ? PRODUCTOS.map(([id, name]) => ({ id, type: 'Product', attributes: { name, active: true } })) : [] };
  }
  // Las mesas del local. La 12 existe en el Salón y en la Terraza, para probar
  // el caso de dos salones con el mismo número.
  if (ruta.startsWith('/tables')) {
    // Varios salones, como en el local de verdad: con dos, la caja de las teclas
    // se veía entera en el ejemplo y cortada en producción (2026-12-01).
    const mesas = [...[101, 102, 103, 104, 105, 106, 1000, 1001].map((n) => ['Barra', n] as const),
      ...Array.from({ length: 12 }, (_, i) => ['Salón', i + 1] as const),
      ...Array.from({ length: 5 }, (_, i) => ['Terraza', i + 12] as const),
      ...Array.from({ length: 16 }, (_, i) => ['Quincho', i + 20] as const),
      ...Array.from({ length: 10 }, (_, i) => ['Jardín', i + 40] as const)];
    return {
      data: mesas.map(([salon, n]) => ({ id: `m${salon}${n}`, type: 'Table', attributes: { number: n },
        relationships: { room: { data: { id: 'r' + salon, type: 'Room' } } } })),
      included: ['Barra', 'Salón', 'Terraza', 'Quincho', 'Jardín'].map((x) => ({ id: 'r' + x, type: 'Room', attributes: { name: x } }))
    };
  }
  // **Los clientes** (2026-12-08, etapa 2): buscar por texto y crear.
  if (ruta.startsWith('/customers') && opciones.method === 'POST') {
    const a = (opciones.body as { data: { attributes: { name: string; phone?: string; email?: string } } }).data.attributes;
    const todos = clientes();
    const nuevo = { id: String(501 + todos.length), nombre: a.name, telefono: a.phone ?? '', email: a.email ?? '' };
    fs.writeFileSync(archivoClientes(), JSON.stringify([...todos, nuevo]));
    return { data: comoCliente(nuevo) };
  }
  if (ruta.startsWith('/customers')) {
    const q = (new URLSearchParams(ruta.split('?')[1] ?? '').get('filter[@all]') ?? '').replace(/^fts\./, '').toLowerCase();
    const solo = (t: string) => t.replace(/\D/g, '');
    return { data: clientes().filter((x) => x.nombre.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)
      || (!!solo(q) && solo(x.telefono).includes(solo(q)))).map(comoCliente) };
  }
  // **Cambiar una venta**: el cliente o el nombre, las personas y la nota.
  if (ruta.startsWith('/sales/') && opciones.method === 'PATCH') {
    const d = (opciones.body as { data: { id: string; attributes?: { people?: number; comment?: string; customerName?: string };
      relationships?: { customer?: { data: { id: string } | null } } } }).data;
    const v = lista.find((x) => x.id === d.id);
    if (!v) throw new Error('Fudo respondió 404');
    if (d.attributes?.people) v.personas = d.attributes.people;
    if (d.attributes?.comment) v.comentario = d.attributes.comment;
    if (d.attributes?.customerName) v.nombreCliente = d.attributes.customerName;
    if (d.relationships?.customer?.data) v.cliente = d.relationships.customer.data.id;
    fs.writeFileSync(archivo(), JSON.stringify(lista));
    return { data: { id: v.id, type: 'Sale' } };
  }
  if (ruta.startsWith('/sales/')) {
    const id = ruta.slice(7).split('?')[0];
    const r = comoFudo(lista.filter((v) => v.id === id));
    return { data: r.data[0] ?? null, included: r.included };
  }
  if (ruta.startsWith('/sales')) {
    const q = new URLSearchParams(ruta.split('?')[1] ?? '');
    return Number(q.get('page[number]') ?? '1') > 1 ? { data: [] } : comoFudo(lista);
  }
  if (ruta === '/items' && opciones.method === 'POST') {
    const d = (opciones.body as { data: { attributes: { quantity: number; price: number; comment: string };
      relationships: { product: { data: { id: string } }; sale: { data: { id: string } } } } }).data;
    const v = lista.find((x) => x.id === d.relationships.sale.data.id);
    if (!v) throw new Error('Fudo respondió 404');
    v.items.push({ producto: d.relationships.product.data.id, cantidad: d.attributes.quantity, precio: d.attributes.price, comentario: d.attributes.comment });
    fs.writeFileSync(archivo(), JSON.stringify(lista));
    return { data: { id: String(Date.now()), type: 'Item' } };
  }
  throw new Error('Fudo de mentira: no sé responder ' + ruta);
}
