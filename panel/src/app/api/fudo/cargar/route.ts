import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { exigir, quienEs } from '@/lib/permisos';
import { conLecturas } from '@/lib/sheets';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_MENUS } from '@/lib/menus';
import { HOJA_PRESUPUESTOS, HOJA_LINEAS } from '@/lib/presupuestos';
import { leerReservas, leerMenus, leerPresupuestos, leerLineasPresupuesto, anotar } from '@/lib/datos';
import { reservaDeLaFila } from '@/lib/filas';
import { empresaActual, laCasa } from '@/lib/empresa';
import { fudoEncendido, fudoEscribe, ventasDelDia, ventaFudo, productosFudo, pedirFudo } from '@/lib/fudoApi';
import { conVentasUnidas } from '@/lib/unidas';
import {
  itemsParaFudo, ventaDeLaReserva, ventasTomadas, productosDeLosItems, resumenVenta, cuerpoItem, marcaPanel
} from '@/lib/fudoVentas';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

/**
 * **Cargar una reserva en su mesa de Fudo** (2026-12-01, la parte 2 de
 * `lib/fudoVentas.ts`). Llega `{ fila, id, confirmar }`:
 *
 * - Sin `confirmar`, **solo dice lo que cargaría**: la venta de su mesa, cada
 *   ítem con su precio y lo que falta. No escribe nada.
 * - Con `confirmar`, lo carga: un `POST /items` por ítem en la venta abierta.
 *   **Antes mira la venta otra vez**: si ya tiene ítems con la marca de esta
 *   reserva, no carga de nuevo (409).
 *
 * **Escribe solo en producción** (`fudoEscribe()`): en una versión de prueba
 * responde con lo que cargaría y `prueba: true`. Lo puede quien planifica el
 * equipo (`equipo`: la encargada de turno hacia arriba), y queda en la bitácora.
 *
 * Lecturas de Google: una tanda (Reservas, Menús, Presupuestos y sus líneas).
 */
export const POST = conLecturas([HOJA_RESERVAS, HOJA_MENUS, HOJA_PRESUPUESTOS, HOJA_LINEAS], async function POST(req: Request) {
  // **Lo confirma la encargada de turno hacia arriba** (`equipo`, 2026-12-01, lo
  // decidió el cliente): la anfitriona elige las mesas y ve la venta, no carga.
  const no = await exigir(req, 'equipo');
  if (no) return no;
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) {
    return NextResponse.json({ error: 'Fudo no está conectado.' }, { status: 409 });
  }
  const quien = await quienEs(req);
  const b = await req.json().catch(() => ({})) as { fila?: number; id?: string; confirmar?: boolean };
  const [reservas, menus, presupuestos, lineas] = await Promise.all([
    leerReservas(), leerMenus(), leerPresupuestos(), leerLineasPresupuesto()
  ]);
  const r = reservaDeLaFila(reservas, Number(b.fila), b.id ?? null);
  if (!r) return NextResponse.json({ error: 'Esa reserva ya no está: recarga la página.' }, { status: 404 });

  const p = presupuestos.find((x) => x.idReserva === r.id);
  const plan = itemsParaFudo(r, menus, p ? { p, lineas } : undefined);
  if (plan.rojo) return NextResponse.json({ error: plan.rojo }, { status: 409 });
  if (!plan.items.length) return NextResponse.json({ error: 'No hay nada que cargar de esta reserva.' }, { status: 409 });

  try {
    // Con sus ventas elegidas, sin las de otra reserva del día (2026-12-20).
    const encontrada = ventaDeLaReserva(r.numeroMesa, await ventasDelDia(r.fecha),
      { elegidas: conVentasUnidas(reservas).find((x) => x.id === r.id)?.ventasFudo, tomadas: ventasTomadas(reservas.filter((x) => x.fecha === r.fecha), r.id) });
    if ('falta' in encontrada) {
      const error = encontrada.falta === 'mesa' ? 'Elige primero en qué mesa se sentó.'
        : encontrada.falta === 'ambigua' ? `Hay más de un salón con la mesa ${r.numeroMesa}: escribe también el salón (ej.: Terraza ${r.numeroMesa}).`
        : `No hay una venta abierta en Fudo para la mesa ${r.numeroMesa}. Ábrela en Fudo y vuelve a apretar.`;
      return NextResponse.json({ error }, { status: 409 });
    }
    // Recién leída, para no cargar sobre una mesa que se cerró o ya se cargó.
    const venta = (await ventaFudo(encontrada.venta.id)) ?? encontrada.venta;
    const resumen = resumenVenta(venta, r.id);
    if (!resumen.abierta) return NextResponse.json({ error: `La venta de ${resumen.mesa} ya está cerrada en Fudo.` }, { status: 409 });
    if (resumen.cargados > 0) {
      return NextResponse.json({ error: `Ya está cargada en Fudo (${resumen.cargados} ${resumen.cargados === 1 ? 'ítem' : 'ítems'} del panel).` }, { status: 409 });
    }
    const { conProducto, faltan } = productosDeLosItems(plan.items, await productosFudo());
    const respuesta = {
      venta: resumen, avisos: plan.avisos, faltan,
      items: plan.items.map((i) => ({ nombre: i.nombre, cantidad: i.cantidad, precio: i.precio })),
      total: plan.items.reduce((n, i) => n + i.cantidad * i.precio, 0),
      prueba: !fudoEscribe()
    };
    if (!b.confirmar || faltan.length || !fudoEscribe()) return NextResponse.json(respuesta);

    const cargados: string[] = [];
    for (const i of conProducto) {
      await pedirFudo('/items', { method: 'POST', body: cuerpoItem(i, venta.id, randomUUID()) });
      cargados.push(`${i.cantidad} × ${i.nombre} a ${pesos(i.precio)}`);
    }
    await anotar({ ...quien, accion: 'Cargó una reserva en Fudo',
      detalle: `${r.nombre} (${r.id}) en ${resumen.mesa}, venta ${venta.id}: ${cargados.join(', ')} · ${marcaPanel(r.id)}` });
    return NextResponse.json({ ...respuesta, cargado: true });
  } catch (e) {
    return NextResponse.json({ error: `Fudo: ${(e as Error).message}` }, { status: 502 });
  }
});
