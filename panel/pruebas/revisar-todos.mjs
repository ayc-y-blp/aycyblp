/**
 * **✓ Marcar todos como revisados, de punta a punta** (2026-12-22): llama
 * `/api/reservas/revisar/todos` contra el Google falso. Fija que:
 * - solo quien paga puede (el encargado de turno, 403);
 * - la primera llamada cuenta y no escribe;
 * - quedan fuera los sin monto, los canjes, los sin comprobante (de la mesa o
 *   de un pago en etapas) y los de una cotización;
 * - uno que cambió entre la pregunta y el *Sí* no se marca;
 * - cien pagos cuestan lo mismo que dos, y cada uno queda en la bitácora.
 *
 *   npm run revisar-todos
 */
const lecturas = (globalThis.__glecturas ??= []);
const escrituras = (globalThis.__gescrituras ??= []);
const store = (globalThis.__gstore ??= new Map());
let fallos = 0;
const ok = (c, txt) => { console.log(`  ${c ? 'ok   ' : 'FALLA'}  ${txt}`); if (!c) fallos++; };
process.env.PANEL_USUARIO = 'jefe';
process.env.SESION_SECRETO = 'secreto-de-prueba-de-revisar';
const lib = (x) => import(new URL(`../src/${x}`, import.meta.url).href);
const { firmarSesion } = await lib('lib/sesion.ts');
const { COL_RESERVAS } = await lib('lib/columnas.ts');
const { filaReserva } = await lib('lib/filas.ts');
const { partesMarca } = await lib('lib/plata.ts');
const pre = await lib('lib/presupuestos.ts');
const cob = await lib('lib/cobros.ts');
const { POST } = await lib('app/api/reservas/revisar/todos/route.ts');

async function pedir(rol, cuerpo) {
  const cookie = 'sesion=' + await firmarSesion({ usuario: rol, rol }, process.env.SESION_SECRETO);
  const res = await POST(new Request('http://localhost/api/reservas/revisar/todos', { method: 'POST',
    headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify(cuerpo) }));
  return { status: res.status, d: await res.json() };
}
const enc = [...Object.values(COL_RESERVAS).flat().filter((c, i, l) => l.indexOf(c) === i), 'Comentario a mano'];
const col = (n) => enc.indexOf(n);
let n = 0;
const fila = (x) => { const f = filaReserva(enc, { id: `MANUAL-${++n}`, fecha: '2026-11-28', nombre: `Persona ${n}`, personas: 2, monto: 50000,
  estadoPago: 'paid', pagoAnotado: '2026-11-28 17:53 · Anfitriona', ...x }); f[col('Comentario a mano')] = 'no tocar'; return f; };
const armar = (filas) => { store.set('Reservas', [enc, ...filas]); store.set('Bitácora', []); };
const p0 = pre.filaPresupuesto(pre.ENCABEZADO_PRESUPUESTOS, { id: 'P-1', idReserva: 'MANUAL-7', estado: 'Ganado', fecha: '2026-11-28' });
store.set('Presupuestos', [pre.ENCABEZADO_PRESUPUESTOS, p0]);
store.set('Cobros', [cob.ENCABEZADO_COBROS, cob.filaCobro(cob.ENCABEZADO_COBROS, { id: 'K-1', presupuesto: '', reserva: 'MANUAL-6',
  fecha: '2026-11-28', concepto: 'Pago total', monto: 50000, medio: 'Transferencia', comprobante: '', revisadoPor: '', revisado: '', cuando: '' })]);
armar([
  fila({}), fila({ monto: 206500 }),                                  // 2 y 3: completos
  fila({ monto: '' }),                                                // 4: sin monto
  fila({ monto: '', notaPago: 'Canje · influencer' }),                // 5: canje
  fila({ cobroLocal: 'Transferencia 50000', cobroCerrado: '2026-11-28 17:53 · Tomás Herrera' }), // 6: mesa sin foto
  fila({}),                                                           // 7: un pago en etapas sin comprobante
  fila({}),                                                           // 8: de una cotización
  fila({})                                                            // 9: completo, pero de otra pantalla
]);
const todas = [2, 3, 4, 5, 6, 7, 8];
const antes = JSON.stringify([...store]);
let r = await pedir('encargado', { filas: todas });
ok(r.status === 403 && JSON.stringify([...store]) === antes, 'el encargado de turno no puede: 403, sin tocar nada');
lecturas.length = 0;
r = await pedir('pagos', { filas: todas });
ok(r.status === 200 && r.d.listos.map((x) => x.fila).join() === '2,3' && r.d.total === 256500 && JSON.stringify([...store]) === antes,
  'contar: solo los completos de esa lista, con su suma, sin escribir');
ok(r.d.sinMonto === 2 && r.d.sinComprobante === 2, 'quedan los sin monto (y el canje) y los sin comprobante (de la mesa o en etapas)');
// `libro` es la lista de pestañas: una vez por instancia, no por llamada.
ok(lecturas.filter((x) => x !== 'libro').length === 1, `contar cuesta una lectura (${lecturas.join(', ')})`);
const vistos = r.d.listos;
store.get('Reservas')[2][col('Monto')] = '999000';
r = await pedir('pagos', { filas: todas, vistos });
const rev = (f) => partesMarca(store.get('Reservas')[f - 1][col('Pago revisado')]);
ok(r.status === 200 && r.d.marcadas.join() === '2' && r.d.cambiaron === 1 && rev(2)?.quien === 'pagos' && !rev(3),
  'uno que cambió después de la pregunta no se marca y se avisa');
ok(todas.slice(1).every((f) => !rev(f)) && !rev(9) && store.get('Reservas')[1][col('Comentario a mano')] === 'no tocar', 'no toca los demás ni otra columna');
r = await pedir('pagos', { filas: todas, vistos });
ok(r.status === 409, 'repetirlo no marca nada: ya estaban revisados o cambiaron');

n = 100;
armar(Array.from({ length: 100 }, () => fila({})));
const cien = Array.from({ length: 100 }, (_, i) => i + 2);
r = await pedir('pagos', { filas: cien });
lecturas.length = 0; escrituras.length = 0;
r = await pedir('pagos', { filas: cien, vistos: r.d.listos });
ok(r.d.marcadas?.length === 100 && cien.every((f) => rev(f)), 'cien pagos quedan revisados');
// El Google falso cuenta cada celda; en la planilla de verdad van en una sola llamada.
ok(lecturas.length === 1 && escrituras.filter((x) => !x.startsWith('celda:')).join() === 'append:Bitácora',
  `con una lectura, las celdas juntas y la bitácora en una sola escritura (${lecturas.length} lectura)`);
ok((store.get('Bitácora') ?? []).filter((f) => f.includes('Revisó un pago')).length === 100, 'y cada uno en la bitácora');
r = await pedir('pagos', { filas: cien });
ok(r.d.listos.length === 0, 'y ya no salen por revisar');
console.log(fallos ? `\n${fallos} fallas` : '\nTodo bien');
process.exit(fallos ? 1 : 0);
