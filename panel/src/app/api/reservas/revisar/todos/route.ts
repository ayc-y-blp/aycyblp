import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_PRESUPUESTOS } from '@/lib/presupuestos';
import { HOJA_COBROS } from '@/lib/cobros';
import { exigir, quienEs } from '@/lib/permisos';
import { anotarVarias, leerCobros, leerReservas, marcarPagosRevisados, reservasDeCotizaciones } from '@/lib/datos';
import { ahoraEnChile } from '@/lib/bitacora';
import { marcaPlata } from '@/lib/plata';
import { pagoEnEspanol } from '@/lib/pagos';
import { repasoDePagos, siguenIguales } from '@/lib/revisarTodos';

export const dynamic = 'force-dynamic';

/**
 * **✓ Marcar todos como revisados** (2026-12-22, `lib/revisarTodos.ts`). Dos
 * pasos, los dos solo con `pagar`:
 *
 * 1. `{ filas }`: no escribe. Dice cuántos pagos completos hay entre esas
 *    filas, cuánto suman y cuántos quedan fuera, para la pregunta.
 * 2. `{ filas, vistos }`: marca los de `vistos` que siguen igual, cada uno con
 *    la firma de lo que se vio, como *✓ Revisado* de a uno.
 *
 * Una tanda de lectura y dos escrituras, sean dos pagos o cien: de a uno,
 * noventa pagos pasan el límite de Google por minuto.
 */
export const POST = conLecturas([HOJA_RESERVAS, HOJA_PRESUPUESTOS, HOJA_COBROS], async function POST(req: Request) {
  const no = await exigir(req, 'pagar');
  if (no) return no;
  try {
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    const filas = new Set<number>((Array.isArray(cuerpo.filas) ? cuerpo.filas : []).map(Number).filter((n: number) => n > 1));
    if (!filas.size) return NextResponse.json({ error: 'Falta qué revisar.' }, { status: 400 });
    // Si no se pueden leer las cotizaciones o los cobros, falla: sin ellos se
    // marcaría un pago que no corresponde.
    const [reservas, deCot, cobros] = await Promise.all([leerReservas(), reservasDeCotizaciones(), leerCobros()]);
    const repaso = repasoDePagos(reservas, new Set(deCot.keys()), cobros, filas);
    if (!Array.isArray(cuerpo.vistos)) return NextResponse.json(repaso);

    const marcar = siguenIguales(repaso.listos, cuerpo.vistos);
    if (!marcar.length) return NextResponse.json({ error: 'Esos pagos cambiaron mientras los mirabas. Ábrelo de nuevo.' }, { status: 409 });
    const quien = await quienEs(req);
    const ahora = ahoraEnChile();
    await marcarPagosRevisados(marcar.map((m) => ({ fila: m.fila, marca: marcaPlata(ahora, quien.usuario, m.firma) })));
    const porFila = new Map(reservas.map((r) => [r.fila, r]));
    // Una línea por pago, como de a uno: la bitácora se busca por nombre.
    await anotarVarias(quien, marcar.map((m) => {
      const r = porFila.get(m.fila)!;
      return { accion: 'Revisó un pago', detalle: `${r.nombre} · ${r.fecha} · ${pagoEnEspanol(r.estadoPago)}`
        + (r.notaPago ? ` · ${r.notaPago}` : '') + ` · junto con otros (${marcar.length} en total)` };
    }));
    return NextResponse.json({ ok: true, marcadas: marcar.map((m) => m.fila), cambiaron: cuerpo.vistos.length - marcar.length });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
