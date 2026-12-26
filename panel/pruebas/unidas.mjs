/**
 * **Unir reservas, de punta a punta** (2026-12-26): `/api/reservas/unidas`
 * contra el Google falso de `pruebas/lecturas/`.
 *
 * Y al final, 🗑 Eliminar de la anfitriona (`lib/borrarReserva.ts`).
 *
 *   npm run unidas
 */
const API = new URL('../src/app/api/', import.meta.url);
const lecturas = (globalThis.__glecturas ??= []);
const escrituras = (globalThis.__gescrituras ??= []);
const store = (globalThis.__gstore ??= new Map());
let fallos = 0;
const ok = (c, txt) => { console.log(`  ${c ? 'ok   ' : 'FALLA'}  ${txt}`); if (!c) fallos++; };

process.env.PANEL_USUARIO = 'jefe';
process.env.SESION_SECRETO = 'secreto-de-prueba-de-las-unidas';
const { firmarSesion } = await import(new URL('../src/lib/sesion.ts', import.meta.url).href);
const { COL_RESERVAS } = await import(new URL('../src/lib/columnas.ts', import.meta.url).href);
const { ENCABEZADO_CIERRES } = await import(new URL('../src/lib/cierres.ts', import.meta.url).href);
const { hoy, sumarDias } = await import(new URL('../src/lib/fechas.ts', import.meta.url).href);
const { POST } = await import(new URL('reservas/unidas/route.ts', API).href);
const { PATCH, DELETE } = await import(new URL('reservas/[fila]/route.ts', API).href);

const cookie = async (rol) => 'sesion=' + await firmarSesion({ usuario: rol, rol }, process.env.SESION_SECRETO);
const pedir = async (rol, cuerpo) => {
  const r = await POST(new Request('http://localhost/api/reservas/unidas', { method: 'POST',
    headers: { 'content-type': 'application/json', cookie: await cookie(rol) }, body: JSON.stringify(cuerpo) }));
  return { estado: r.status, d: await r.json().catch(() => ({})) };
};
// La planilla de producción todavía no trae la columna: se agrega sola.
const enc = [...Object.values(COL_RESERVAS).filter((c) => c !== COL_RESERVAS.unidaCon), 'Comentario a mano'];
const fila = (id, fecha, nombre, menu, personas, monto, estado = 'paid') => {
  const f = new Array(enc.length).fill('');
  const p = (k, v) => { f[enc.indexOf(COL_RESERVAS[k])] = String(v); };
  p('id', id); p('fecha', fecha); p('nombre', nombre); p('menu', menu); p('personas', personas); p('monto', monto); p('estadoPago', estado);
  f[enc.indexOf('Comentario a mano')] = 'no tocar';
  return f;
};
const H = hoy(), M = sumarDias(H, 1), AYER = sumarDias(H, -1);
store.set('Reservas', [enc, fila('1001', H, 'Olivia Zamora', '4 × Tradiciones', 4, 176000), fila('1002', H, 'Olivia Zamora', '1 × Tradiciones', 1, 44000),
  fila('1003', H, 'Beto Ruiz', '2 × Tradiciones', 2, 98000, 'pending'), fila('1004', M, 'Olivia Zamora', '2 × Niños', 2, 38000),
  fila('1005', AYER, 'Eva Paz', '2 × Niños', 2, 38000), fila('1006', AYER, 'Eva Paz', '1 × Niños', 1, 19000)]);
store.set('Cierres', [ENCABEZADO_CIERRES]);
store.set('Bitácora', []);
const celda = (id, k) => { const t = store.get('Reservas'); const f = t.find((x) => x[0] !== undefined && x[t[0].indexOf(COL_RESERVAS.id)] === id);
  return f?.[t[0].indexOf(COL_RESERVAS[k])] ?? ''; };

let r = await pedir('vendedor', { unir: ['1001', '1002'] });
ok(r.estado === 403, 'un vendedor no une: 403');
lecturas.length = 0; escrituras.length = 0;
r = await pedir('anfitrion', { unir: ['1001', '1002'] });
ok(r.estado === 200 && celda('1001', 'unidaCon') === '1001' && celda('1002', 'unidaCon') === '1001', `la anfitriona une dos (${JSON.stringify(r.d)})`);
ok(celda('1003', 'unidaCon') === '' && store.get('Reservas')[1][enc.indexOf('Comentario a mano')] === 'no tocar'
  && celda('1002', 'monto') === '44000' && celda('1002', 'estadoPago') === 'paid', 'cada una sigue con su pedido, su monto y su pago');
ok(!escrituras.some((e) => e === 'batchUpdate' || e.startsWith('append:Reservas')), 'no borra ni agrega filas');
ok(lecturas.length <= 4, `lecturas de Google: ${lecturas.length} de 4 (${lecturas.join(', ')})`);
ok((await pedir('anfitrion', { unir: ['1001', '1004'] })).estado === 409, 'dos de días distintos no se unen');
ok((await pedir('anfitrion', { unir: ['1005', '1006'] })).estado === 403, 'la anfitriona no toca un día que ya pasó');
ok((await pedir('anfitrion', { unir: ['1001'] })).estado === 400, 'con una sola no hay nada que unir');

// Una edición cualquiera no puede escribir el grupo.
await PATCH(new Request('http://localhost/x', { method: 'PATCH', headers: { 'content-type': 'application/json', cookie: await cookie('admin') },
  body: JSON.stringify({ id: '1003', nombre: 'Beto Ruiz', unidaCon: '1001' }) }), { params: { fila: '4' } });
ok(celda('1003', 'unidaCon') === '', 'editar una reserva no la mete en un grupo');

lecturas.length = 0;
r = await pedir('anfitrion', { grupo: '1002', numeroMesa: '11' });
ok(r.estado === 200 && celda('1001', 'numeroMesa') === '11' && celda('1002', 'numeroMesa') === '11', 'la mesa va en las dos');
ok(lecturas.length <= 4, `lecturas de Google al marcar: ${lecturas.length} de 4`);
r = await pedir('anfitrion', { grupo: '1001', asistencia: 'Sí' });
ok(r.estado === 200 && celda('1001', 'asistencia') === 'Sí' && celda('1002', 'asistencia') === 'Sí' && celda('1001', 'llegaron') === '4' && celda('1002', 'llegaron') === '1',
  'llegaron, cada una con su gente');

r = await pedir('encargado', { unir: ['1003', '1002'] });
ok(r.estado === 200 && celda('1003', 'unidaCon') === '1001', 'una tercera entra al mismo grupo');
r = await pedir('encargado', { grupo: '1001', valorFinal: 350000 });
const partes = ['1001', '1002', '1003'].map((id) => Number(celda(id, 'valorFinal')));
ok(r.estado === 200 && partes.join() === '176000,44000,130000', `un total, repartido: ${partes.join(' + ')}`);
r = await pedir('anfitrion', { separar: '1003' });
ok(r.estado === 200 && celda('1003', 'unidaCon') === '' && celda('1002', 'unidaCon') === '1001', 'separar saca a esa y deja a las demás');
r = await pedir('anfitrion', { separar: '1001' });
ok(r.estado === 200 && celda('1001', 'unidaCon') === '' && celda('1002', 'unidaCon') === '', 'separar dos termina el grupo');

store.set('Cierres', [ENCABEZADO_CIERRES, [H, 'Fernanda', `${H} 19:00`]]);
ok((await pedir('admin', { unir: ['1001', '1002'] })).estado === 409, 'en un día cerrado no se une');
const bit = (store.get('Bitácora') ?? []).flat().join(' ');
ok(/Unió reservas/.test(bit) && /Separó una reserva unida/.test(bit) && /valor final de reservas unidas/.test(bit), 'todo queda en la bitácora');

// **🗑 Eliminar, la anfitriona** (2026-12-26): solo la que anotó ella, y sin plata.
store.set('Cierres', [ENCABEZADO_CIERRES]);
{
  const t = store.get('Reservas'); const e = t[0];
  const mano = (id, fecha, dueña, extra = {}) => { const f = new Array(e.length).fill('');
    for (const [k, v] of Object.entries({ id, fecha, nombre: 'Rita Soto', menu: '2 × Tradiciones', personas: 2, monto: 98000, estadoPago: 'pending', anotadaPor: dueña, ...extra })) f[e.indexOf(COL_RESERVAS[k])] = String(v);
    t.push(f); };
  mano('MANUAL-1', H, 'anfitrion'); mano('MANUAL-2', H, 'encargado'); mano('MANUAL-3', H, 'anfitrion', { estadoPago: 'paid' });
  mano('MANUAL-4', AYER, 'anfitrion'); mano('MANUAL-5', H, 'anfitrion');
  const borrar = async (rol, id, conId = true) => { const n = store.get('Reservas').findIndex((f) => f[e.indexOf(COL_RESERVAS.id)] === id) + 1;
    return (await DELETE(new Request(`http://localhost/x${conId ? `?id=${id}` : ''}`, { method: 'DELETE', headers: { cookie: await cookie(rol) } }), { params: { fila: String(n) } })).status; };
  const estan = () => store.get('Reservas').slice(1).map((f) => f[e.indexOf(COL_RESERVAS.id)]).filter((x) => String(x).startsWith('MANUAL')).join();
  ok(await borrar('anfitrion', 'MANUAL-2') === 403, 'la anfitriona no elimina la que anotó otra persona');
  ok(await borrar('anfitrion', '1003') === 403, 'ni una de Shopify');
  ok(await borrar('anfitrion', 'MANUAL-3') === 409, 'ni una con plata anotada');
  ok(await borrar('anfitrion', 'MANUAL-4') === 403, 'ni una de un día que ya pasó');
  ok(await borrar('anfitrion', 'MANUAL-1', false) === 403, 'ni sin decir cuál es');
  ok(await borrar('encargado', 'MANUAL-2') === 403, 'la encargada sigue con ✕ Se cayó…');
  store.set('Cierres', [ENCABEZADO_CIERRES, [H, 'Fernanda', `${H} 19:00`]]);
  const cerrado = await borrar('anfitrion', 'MANUAL-1');
  ok(cerrado >= 400, `ni una de un día cerrado (${cerrado})`);
  store.set('Cierres', [ENCABEZADO_CIERRES]);
  ok(estan() === 'MANUAL-1,MANUAL-2,MANUAL-3,MANUAL-4,MANUAL-5', 'hasta acá no se borró ninguna');
  lecturas.length = 0;
  ok(await borrar('anfitrion', 'MANUAL-1') === 200 && estan() === 'MANUAL-2,MANUAL-3,MANUAL-4,MANUAL-5', 'la suya, sin plata, se borra, y solo esa');
  console.log(`         lecturas de Google al eliminar: ${lecturas.length} (${lecturas.join(', ')})`);
  ok(await borrar('admin', 'MANUAL-5') === 200, 'el administrador, como siempre');
  ok(/Borró una reserva/.test((store.get('Bitácora') ?? []).flat().join(' ')), 'y queda en la bitácora');
}

console.log(fallos ? `\n${fallos} FALLAS` : '\nTodo bien: unir reservas funciona de punta a punta.');
process.exit(fallos ? 1 : 0);
