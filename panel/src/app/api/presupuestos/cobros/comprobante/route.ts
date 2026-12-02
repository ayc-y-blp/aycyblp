import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import {
  leerCobros, leerPresupuestos, leerConfig, leerClientes, editarCobro, anotar, leerReservas, reservasDeCotizaciones
} from '@/lib/datos';
import { problemaConArchivo, type Cobro } from '@/lib/cobros';
import { folioDe } from '@/lib/presupuestos';
import { clienteDe } from '@/lib/cotizar';
import { puede, puedeTocarPresupuesto, type Rol } from '@/lib/auth';
import { porQueNoAnotaPago } from '@/lib/pagosReserva';
import { hoy } from '@/lib/fechas';
import type { Quien } from '@/lib/permisos';
import { subirComprobante, leerComprobante, errorDeDrive } from '@/lib/drive';
import { enPesos } from '@/lib/ocupacion';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * El comprobante de un cobro (2026-11-10). Vive en Google Drive (ver
 * `lib/drive.ts`) y **nunca se sirve por un link público**: se ve a través
 * de esta ruta, que comprueba el permiso de quien lo pide.
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  const cobro = (await leerCobros()).find((c) => c.id === id);
  // **El de una cotización lo ve quien ve cotizaciones; el de una reserva a
  // mano, quien puede anotarle pagos y quien hace los pagos** (2026-12-02).
  const no = cobro?.reserva ? await exigirVer(req, 'ver') : await exigirVer(req, 'presupuestos');
  if (no) return no;
  if (!cobro?.comprobante) {
    return NextResponse.json({ error: 'Ese cobro no tiene comprobante.' }, { status: 404 });
  }
  if (cobro.reserva) {
    const quien = await quienEs(req);
    if (!puede(quien.rol as Rol, 'pagar')) {
      const r = await reservaDelPago(quien, cobro);
      if ('error' in r) return r.error;
    }
  }
  try {
    const a = await leerComprobante(cobro.comprobante);
    return new NextResponse(new Uint8Array(a.datos), {
      headers: {
        'content-type': a.tipo,
        // Se abre en el navegador; con el nombre si alguien lo guarda.
        'content-disposition': `inline; filename="${a.nombre.replace(/"/g, '')}"`,
        'cache-control': 'private, no-store'
      }
    });
  } catch (e) {
    console.error('[comprobante:ver]', e);
    return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
  }
});

/**
 * **La reserva a mano de un pago, si quien llama puede tocarle los pagos**
 * (2026-12-02, los pagos en etapas). La misma regla de `/api/reservas/pagos`:
 * `porQueNoAnotaPago()`.
 */
async function reservaDelPago(quien: Quien, cobro: Cobro) {
  const [reservas, deCot] = await Promise.all([
    leerReservas(), reservasDeCotizaciones().catch(() => new Map<string, string>())
  ]);
  const r = reservas.find((x) => x.id === cobro.reserva);
  if (!r) return { error: NextResponse.json({ error: 'Esa reserva ya no está.' }, { status: 404 }) };
  const no = porQueNoAnotaPago(quien, r, deCot.has(r.id), hoy());
  if (no) return { error: NextResponse.json({ error: no, permiso: true }, { status: 403 }) };
  return { r };
}

/**
 * Sube el comprobante de un cobro: una foto o un PDF, hasta 10 MB.
 *
 * Lo sube **quien puede anotar ese cobro** —el vendedor, solo en sus
 * cotizaciones—, que es quien recibe el comprobante del cliente. **Cambiar
 * el comprobante deja el cobro sin revisar**: lo que se revisó era el
 * archivo anterior.
 */
export const POST = conLecturas([], async function POST(req: Request) {
  try {
    const quien = await quienEs(req);
    const form = await req.formData();
    const id = String(form.get('id') ?? '');
    const archivo = form.get('archivo');
    const [cobros, cfg] = await Promise.all([leerCobros(), leerConfig()]);
    const cobro = cobros.find((c) => c.id === id);
    const no = await exigir(req, cobro?.reserva ? 'ver' : 'presupuestos');
    if (no) return no;
    if (!(archivo instanceof File)) {
      return NextResponse.json({ error: 'Falta el archivo.' }, { status: 400 });
    }
    const problema = problemaConArchivo(archivo.type, archivo.size);
    if (problema) return NextResponse.json({ error: problema }, { status: 400 });
    if (!cobro) return NextResponse.json({ error: 'Ese pago ya no está: recarga la página.' }, { status: 404 });
    if (!cfg.driveComprobantes) {
      return NextResponse.json({
        error: 'Falta la carpeta de comprobantes en Configuración.'
      }, { status: 400 });
    }
    const extension = archivo.type === 'application/pdf' ? 'pdf'
      : (archivo.name.split('.').pop() || 'jpg').toLowerCase().slice(0, 5);

    // **El pago de una reserva a mano** (2026-12-02): su carpeta es la de la
    // reserva, con su día y su nombre.
    if (cobro.reserva) {
      const t = await reservaDelPago(quien, cobro);
      if ('error' in t) return t.error;
      let idArchivo: string;
      try {
        idArchivo = await subirComprobante({
          unidad: cfg.driveComprobantes,
          carpeta: `Reserva ${t.r.fecha} – ${t.r.nombre}`.slice(0, 120),
          nombre: `${cobro.fecha} ${cobro.concepto} ${cobro.monto} (${cobro.id}).${extension}`,
          tipo: archivo.type,
          datos: Buffer.from(await archivo.arrayBuffer())
        });
      } catch (e) {
        console.error('[comprobante:subir]', e);
        return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
      }
      await editarCobro(cobro.id, { comprobante: idArchivo, revisadoPor: '', revisado: '' });
      await anotar({ ...quien, accion: 'Subió un comprobante',
        detalle: `${t.r.nombre} · ${t.r.fecha} · ${cobro.concepto} · ${enPesos(cobro.monto)}` });
      return NextResponse.json({ ok: true });
    }

    const [presupuestos, clientes] = await Promise.all([leerPresupuestos(), leerClientes()]);
    const p = presupuestos.find((x) => x.id === cobro.presupuesto);
    if (!p) return NextResponse.json({ error: 'Esa cotización ya no está.' }, { status: 404 });
    if (!puedeTocarPresupuesto(quien.rol as Rol, quien.usuario, p.creadoPor)) {
      return NextResponse.json({
        error: `Esa cotización la creó ${p.creadoPor || 'otra persona'}, así que sus comprobantes no los subes tú.`,
        permiso: true
      }, { status: 403 });
    }
    const cliente = clienteDe(p, clientes).nombre;
    let idArchivo: string;
    try {
      idArchivo = await subirComprobante({
        unidad: cfg.driveComprobantes,
        carpeta: `Cotización ${folioDe(p)}${cliente ? ` – ${cliente}` : ''}`,
        nombre: `${cobro.fecha} ${cobro.concepto} ${cobro.monto} (${cobro.id}).${extension}`,
        tipo: archivo.type,
        datos: Buffer.from(await archivo.arrayBuffer())
      });
    } catch (e) {
      console.error('[comprobante:subir]', e);
      return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
    }
    await editarCobro(cobro.id, { comprobante: idArchivo, revisadoPor: '', revisado: '' });
    await anotar({ ...quien, accion: 'Subió un comprobante',
      detalle: `${folioDe(p)} · ${cobro.concepto} · ${enPesos(cobro.monto)}` });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
