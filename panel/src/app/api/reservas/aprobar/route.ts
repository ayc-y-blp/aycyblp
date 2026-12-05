import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_RESERVAS, esManual } from '@/lib/columnas';
import { HOJA_MENUS } from '@/lib/menus';
import { HOJA_PRESUPUESTOS } from '@/lib/presupuestos';
import { exigir, quienEs } from '@/lib/permisos';
import { firmaDescuento, marcaPlata } from '@/lib/plata';
import { puede, type Rol } from '@/lib/auth';
import { editarReserva, anotar, leerReservas, leerMenus, leerCobros, reservasDeCotizaciones,
         actualizarPagoDeReservaAMano } from '@/lib/datos';
import { cobrosDeReserva } from '@/lib/cobros';
import { ahoraEnChile } from '@/lib/bitacora';
import { porAprobar, marcaAprobacion, esDescuentoDeReserva } from '@/lib/rectificacion';
import { montoDeLista, montoConDescuento } from '@/lib/descuentoReserva';

export const dynamic = 'force-dynamic';

/**
 * **Aprobar o rechazar un descuento sobre el estándar** (2026-11-12). Lo
 * hacen el gerente de operaciones, quien paga o el administrador (permiso
 * `aprobar`). Mientras está por aprobar, el descuento no cuenta y la caja
 * de Fudo dice que no se ingrese.
 *
 * **Y el de una reserva baja su monto al aprobarlo** (2026-12-05,
 * `lib/descuentoReserva.ts`): en una anotada a mano cuyo monto es el
 * calculado, lo de los menús baja ese %. Si tiene pagos, su estado se vuelve a
 * sacar de la suma. Rechazado, el monto no se toca: nunca bajó.
 */
export const POST = conLecturas([HOJA_RESERVAS, HOJA_MENUS, HOJA_PRESUPUESTOS], async function POST(req: Request) {
  const no = await exigir(req, 'aprobar');
  if (no) return no;
  try {
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    const fila = Number(cuerpo.fila);
    if (!(fila > 1)) return NextResponse.json({ error: 'Fila inválida.' }, { status: 400 });
    const aprobado = cuerpo.aprobar === true;
    const r = (await leerReservas()).find((x) => x.fila === fila);
    if (!r) return NextResponse.json({ error: 'Esa reserva ya no está.' }, { status: 404 });
    if (!porAprobar(r)) return NextResponse.json({ error: 'Ese descuento ya no está por aprobar.' }, { status: 409 });
    const quien = await quienEs(req);
    const ahora = ahoraEnChile();
    // El monto, si es el calculado sin el descuento.
    let monto: number | undefined;
    const d = Number(r.descuento) || 0;
    if (aprobado && d > 0 && esDescuentoDeReserva(r) && esManual(r.id) && !(await reservasDeCotizaciones()).has(r.id)) {
      const lista = montoDeLista(r, await leerMenus());
      if (lista && Number(r.monto) === lista.menus + lista.show) monto = montoConDescuento(lista.menus, d) + lista.show;
    }
    await editarReserva(fila, {
      aprobacion: marcaAprobacion(aprobado, quien.usuario, ahora),
      ...(monto !== undefined ? { monto } : {}),
      // Si lo aprueba pagos, ya lo vio (`plata.ts`).
      ...(aprobado && puede(quien.rol as Rol, 'pagar')
        ? { descuentoRevisado: marcaPlata(ahora, quien.usuario, firmaDescuento(r)) } : {})
    });
    if (monto !== undefined && cobrosDeReserva(await leerCobros(), r.id).length) {
      await actualizarPagoDeReservaAMano(r.id, { usuario: quien.usuario, esPagos: puede(quien.rol as Rol, 'pagar') });
    }
    await anotar({ ...quien, accion: aprobado ? 'Aprobó un descuento' : 'Rechazó un descuento',
      detalle: `${r.nombre} · ${r.fecha} · ${r.descuento}% · ${r.rectificacion}`
        + (monto !== undefined ? ` · el monto pasa a $${monto.toLocaleString('es-CL')}` : '') });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
