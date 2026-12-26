import { NextResponse } from 'next/server';
import { exigir, quienEs } from '@/lib/permisos';
import { puede, type Rol } from '@/lib/auth';
import { conLecturas } from '@/lib/sheets';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_CIERRES, estaCerrado } from '@/lib/cierres';
import { leerReservas, leerCierres, editarReserva, editarVariasReservas, anotar } from '@/lib/datos';
import { reservaDeLaFila } from '@/lib/filas';
import { empresaActual, laCasa } from '@/lib/empresa';
import { fudoEncendido, ventasDelDia } from '@/lib/fudoApi';
import { unidasCon } from '@/lib/unidas';
import { idsElegidos, ventasDeLaReserva, ventasTomadas, mesasEscritas, mesaDeTexto, resumenVenta } from '@/lib/fudoVentas';

export const dynamic = 'force-dynamic';

/**
 * **Elegir qué ventas de Fudo van a una reserva** (2026-12-20, lo pidió el
 * cliente: *"en Fudo existen 6 o 7 mesas 1 cerrados del mismo día… que al
 * preguntar traer los datos de Fudo, el sistema pregunte cuáles de las mesas
 * quieres agregar a esta reserva. Y ahí el encargado de turno… puede asignar
 * las distintas ventas a esta reserva"*).
 *
 * Guarda los ids en `Ventas de Fudo` (`COL_RESERVAS.ventasFudo`); `ventas`
 * vacío vuelve a lo de siempre. **Solo ventas de las mesas de esa reserva,
 * ese día**, leídas de Fudo en el momento: el navegador no puede colgarle
 * a una reserva una venta cualquiera.
 *
 * Lo hace el encargado de turno hacia arriba (`equipo`, como *El día en
 * Fudo*). Un día cerrado, solo quien corrige.
 *
 * Lecturas de Google: una tanda (Reservas y Cierres).
 */
export const PUT = conLecturas([HOJA_RESERVAS, HOJA_CIERRES], async function PUT(req: Request) {
  const no = await exigir(req, 'equipo');
  if (no) return no;
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) {
    return NextResponse.json({ error: 'Fudo no está conectado.' }, { status: 409 });
  }
  const b = await req.json().catch(() => ({})) as { fila?: number; id?: string; ventas?: unknown };
  const quien = await quienEs(req);
  const [reservas, cierres] = await Promise.all([leerReservas(), leerCierres()]);
  const r = reservaDeLaFila(reservas, Number(b.fila), b.id ?? null);
  if (!r) return NextResponse.json({ error: 'Esa reserva ya no está: recarga la página.' }, { status: 404 });
  const cerrado = estaCerrado(cierres, r.fecha);
  if (cerrado && !puede(quien.rol as Rol, 'corregir')) {
    return NextResponse.json({ error: 'Ese día ya se cerró: pídele la corrección a quien corrige el día.', permiso: true }, { status: 403 });
  }
  if (!mesasEscritas(r.numeroMesa).length) return NextResponse.json({ error: 'Elige primero en qué mesa se sentó.' }, { status: 409 });

  const pedidas = Array.isArray(b.ventas) ? idsElegidos(b.ventas.map(String).join(',')) : [];
  let ventasDia;
  try {
    ventasDia = await ventasDelDia(r.fecha);
  } catch (e) {
    return NextResponse.json({ error: `No se pudo leer Fudo: ${(e as Error).message}` }, { status: 502 });
  }
  // Las que se pueden elegir: las de sus mesas ese día (lo que la pantalla ofrece).
  const deSusMesas = new Map(ventasDia.filter((v) => v.estado !== 'CANCELED' && mesasEscritas(r.numeroMesa).some((m) => {
    const t = mesaDeTexto(m);
    return t && t.numero === v.mesa;
  })).map((v) => [v.id, v]));
  const ajenas = pedidas.filter((id) => !deSusMesas.has(id));
  if (ajenas.length) {
    return NextResponse.json({ error: 'Una de esas ventas no es de la mesa de esta reserva: vuelve a traer de Fudo.' }, { status: 409 });
  }
  const texto = pedidas.join(', ');
  // **Unidas, se eligen una vez para todas** (2026-12-26): quedan en esta y las
  // de las demás se vacían, para que desmarcar una de verdad la saque.
  const grupo = unidasCon(r, reservas);
  if (grupo.length > 1) {
    await editarVariasReservas(grupo.map((x) => ({ id: x.id, cambios: { ventasFudo: x.id === r.id ? texto : '' } })));
  } else await editarReserva(r.fila, { ventasFudo: texto });

  const quedan = ventasDeLaReserva(r.numeroMesa, ventasDia,
    { elegidas: texto, tomadas: ventasTomadas(reservas.filter((x) => x.fecha === r.fecha), r.id) });
  const resumen = pedidas.map((id) => {
    const v = resumenVenta(deSusMesas.get(id)!);
    return `${v.mesa} $${Math.round(v.total).toLocaleString('es-CL')}`;
  }).join(', ');
  await anotar({
    ...quien, accion: cerrado ? 'Eligió las ventas de Fudo de una reserva en un día cerrado' : 'Eligió las ventas de Fudo de una reserva',
    detalle: `${r.nombre} · ${r.fecha} · ${pedidas.length ? resumen : 'vuelve a la de siempre'}`
  });
  return NextResponse.json({ ok: true, ventasFudo: texto, ventas: quedan.ventas.map((v) => v.id) });
});
