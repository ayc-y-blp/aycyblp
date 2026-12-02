import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import {
  leerReservas, leerCobros, anotarCobro, borrarCobro, anotar, actualizarPagoDeReservaAMano,
  pasarLoAnotadoAPago, reservasDeCotizaciones
} from '@/lib/datos';
import { HOJA_COBROS, cobrosDeReserva, limpiarCobro, nombreDelPago, nuevoIdCobro, CONCEPTO_COBRO } from '@/lib/cobros';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_PRESUPUESTOS } from '@/lib/presupuestos';
import { porQueNoAnotaPago } from '@/lib/pagosReserva';
import { liberaCupo } from '@/lib/pagos';
import { puede, type Rol } from '@/lib/auth';
import { hoy } from '@/lib/fechas';
import { ahoraEnChile } from '@/lib/bitacora';
import { enPesos } from '@/lib/ocupacion';

export const dynamic = 'force-dynamic';
// Varias lecturas y escrituras por petición: los 10 s por defecto quedan justos.
export const maxDuration = 30;

/**
 * **Los pagos en etapas de una reserva anotada a mano** (2026-12-02, ver
 * `lib/pagosReserva.ts`). Cada pago es una fila de `Cobros` con su `ID
 * Reserva`; el estado del pago de la reserva sale de sumarlos.
 *
 * Quién anota lo decide `porQueNoAnotaPago()`, acá y no en la pantalla.
 * **Revisarlos es de pagos**, con la reserva entera, como siempre: cada pago
 * nuevo cambia lo pagado de la reserva y se la vuelve a llevar a su bandeja
 * (`marcasDePago()`).
 */
async function reservaTocable(req: Request, id: string) {
  const quien = await quienEs(req);
  const [reservas, deCot] = await Promise.all([leerReservas(), reservasDeCotizaciones().catch(() => new Map<string, string>())]);
  const r = reservas.find((x) => x.id === id);
  if (!r) return { error: NextResponse.json({ error: 'Esa reserva ya no está: recarga la página.' }, { status: 404 }) };
  const no = porQueNoAnotaPago(quien, r, deCot.has(r.id), hoy());
  if (no) return { error: NextResponse.json({ error: no, permiso: true }, { status: 403 }) };
  return { r, quien };
}

export const GET = conLecturas([HOJA_COBROS], async function GET(req: Request) {
  const no = await exigirVer(req, 'ver');
  if (no) return no;
  try {
    const id = new URL(req.url).searchParams.get('id') ?? '';
    return NextResponse.json({ cobros: cobrosDeReserva(await leerCobros(), id) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Anota un pago. **Sin concepto, lo nombra solo** (`nombreDelPago()`): *1º
 * anticipo*, *2º anticipo*… y *Pago final* el que completa el monto. Si la
 * reserva traía un *Abonó* o una *Pagada* de antes, primero lo pasa a un pago
 * (`pasarLoAnotadoAPago()`), así la suma sigue diciendo lo mismo. Devuelve el
 * `id` del pago nuevo, para subirle el comprobante.
 */
export const POST = conLecturas([HOJA_RESERVAS, HOJA_PRESUPUESTOS, HOJA_COBROS], async function POST(req: Request) {
  const no = await exigir(req, 'ver');
  if (no) return no;
  try {
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    const t = await reservaTocable(req, String(cuerpo.reserva ?? ''));
    if ('error' in t) return t.error;
    const { r, quien } = t;
    if (liberaCupo(r.estadoPago)) {
      return NextResponse.json({ error: 'Esta reserva ya no ocupa lugar: no se le anotan pagos.' }, { status: 409 });
    }
    const limpio = limpiarCobro(cuerpo, hoy());
    if ('error' in limpio) return NextResponse.json({ error: limpio.error }, { status: 400 });
    if (limpio.cobro.monto <= 0 || limpio.cobro.concepto === CONCEPTO_COBRO.devolucion) {
      return NextResponse.json({ error: 'El pago tiene que ser mayor que cero.' }, { status: 400 });
    }
    await pasarLoAnotadoAPago(r, await leerCobros());
    const previos = cobrosDeReserva(await leerCobros(), r.id);
    const id = nuevoIdCobro();
    const concepto = limpio.cobro.concepto || nombreDelPago(previos, limpio.cobro.monto, Number(r.monto) || 0);
    await anotarCobro({
      ...limpio.cobro, concepto, id, presupuesto: '', reserva: r.id,
      registradoPor: quien.usuario, cuando: ahoraEnChile(), comprobante: '', revisadoPor: '', revisado: ''
    });
    await actualizarPagoDeReservaAMano(r.id, { usuario: quien.usuario, esPagos: puede(quien.rol as Rol, 'pagar') });
    await anotar({ ...quien, accion: 'Anotó un pago de una reserva',
      detalle: `${r.nombre} · ${r.fecha} · ${concepto} · ${enPesos(limpio.cobro.monto)}`
        + (limpio.cobro.medio ? ` · ${limpio.cobro.medio}` : '') + ` · pagado el ${limpio.cobro.fecha}` });
    return NextResponse.json({ id, cobros: cobrosDeReserva(await leerCobros(), r.id) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Deshace un pago anotado por error: borra su fila y la reserva vuelve a lo que
 * dicen los que quedan. **Uno que pagos ya revisó lo deshace solo pagos**,
 * como en una cotización. El archivo queda en Drive.
 */
export const DELETE = conLecturas([HOJA_RESERVAS, HOJA_PRESUPUESTOS, HOJA_COBROS], async function DELETE(req: Request) {
  const no = await exigir(req, 'ver');
  if (no) return no;
  try {
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    const cobro = (await leerCobros()).find((c) => c.id === String(cuerpo.id ?? ''));
    if (!cobro?.reserva) return NextResponse.json({ error: 'Ese pago ya no está.' }, { status: 404 });
    const t = await reservaTocable(req, cobro.reserva);
    if ('error' in t) return t.error;
    const { r, quien } = t;
    if (cobro.revisadoPor && !puede(quien.rol as Rol, 'pagar')) {
      return NextResponse.json({
        error: `Ese pago ya lo revisó ${cobro.revisadoPor}. Para deshacerlo, pídeselo a quien hace los pagos.`, permiso: true
      }, { status: 403 });
    }
    await borrarCobro(cobro.id);
    await actualizarPagoDeReservaAMano(r.id, { usuario: quien.usuario, esPagos: puede(quien.rol as Rol, 'pagar') });
    await anotar({ ...quien, accion: 'Borró un pago de una reserva',
      detalle: `${r.nombre} · ${r.fecha} · ${cobro.concepto} · ${enPesos(cobro.monto)}` });
    return NextResponse.json({ cobros: cobrosDeReserva(await leerCobros(), r.id) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
