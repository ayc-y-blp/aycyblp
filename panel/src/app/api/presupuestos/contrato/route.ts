import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { leerPresupuestos, leerConfig, leerClientes, guardarPresupuesto, anotar } from '@/lib/datos';
import { problemaConArchivo, MAX_CONTRATO, TIPOS_COMPROBANTE } from '@/lib/cobros';
import { folioDe, type Presupuesto } from '@/lib/presupuestos';
import { clienteDe } from '@/lib/cotizar';
import { puedeTocarPresupuesto, type Rol } from '@/lib/auth';
import { subirComprobante, leerComprobante, errorDeDrive, abrirSubidaDirecta, comprobarSubida } from '@/lib/drive';
import { ahoraEnChile } from '@/lib/bitacora';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * **El contrato firmado de una cotización** (Fase 4, 2026-11-10).
 *
 * Se firma en papel y se sube la foto o el PDF. Vive en Drive, en la misma
 * carpeta de la cotización que sus comprobantes, y **nunca se sirve por un
 * link público**: se ve a través de esta ruta, que comprueba el permiso.
 *
 * Que esté subido es lo que dice "Contrato firmado": no hay una casilla
 * aparte que pueda decir "firmado" sin el papel.
 */
async function cotizacionDe(req: Request, id: string) {
  const quien = await quienEs(req);
  const p = (await leerPresupuestos()).find((x) => x.id === id);
  if (!p) return { error: NextResponse.json({ error: 'Esa cotización ya no está.' }, { status: 404 }) };
  return { p, quien };
}

const noEsTuya = (p: Presupuesto) => NextResponse.json({
  error: `Esa cotización la creó ${p.creadoPor || 'otra persona'}, así que su contrato no lo cambias tú.`,
  permiso: true
}, { status: 403 });

const sinFila = ({ fila: _f, ...resto }: Presupuesto) => resto;

/** La carpeta de la cotización en Drive: la misma de sus comprobantes. */
const carpetaDe = (p: Presupuesto, cliente: string) =>
  `Cotización ${folioDe(p)}${cliente ? ` – ${cliente}` : ''}`;

/** El nombre del archivo: el día y la extensión. */
function nombreDe(cuando: string, tipo: string, nombre: string) {
  const extension = tipo === 'application/pdf' ? 'pdf'
    : (nombre.split('.').pop() || 'jpg').toLowerCase().slice(0, 5);
  return `Contrato firmado ${cuando.slice(0, 10)}.${extension}`;
}

/** Deja el contrato en la cotización y en la bitácora. */
async function guardarContrato(p: Presupuesto, quien: { usuario: string }, idArchivo: string, cuando: string,
  anotarComo: Parameters<typeof anotar>[0]) {
  const p2 = { ...sinFila(p), contrato: idArchivo, contratoSubidoPor: quien.usuario, contratoSubido: cuando };
  await guardarPresupuesto(p2);
  await anotar(anotarComo);
  return NextResponse.json({ ok: true, contratoSubidoPor: p2.contratoSubidoPor, contratoSubido: p2.contratoSubido });
}

/** Muestra el contrato firmado. Lo ve quien ve las cotizaciones. */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'presupuestos');
  if (no) return no;
  const r = await cotizacionDe(req, new URL(req.url).searchParams.get('id') ?? '');
  if ('error' in r) return r.error;
  if (!r.p.contrato) {
    return NextResponse.json({ error: 'Esa cotización no tiene contrato firmado.' }, { status: 404 });
  }
  try {
    const a = await leerComprobante(r.p.contrato);
    return new NextResponse(new Uint8Array(a.datos), {
      headers: {
        'content-type': a.tipo,
        'content-disposition': `inline; filename="${a.nombre.replace(/"/g, '')}"`,
        'cache-control': 'private, no-store'
      }
    });
  } catch (e) {
    console.error('[contrato:ver]', e);
    return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
  }
});

/**
 * Sube el contrato firmado: una foto o un PDF de hasta 4 MB, que cruza el
 * panel. Uno más grande, hasta 12 MB, va directo a Drive (`PUT` y `PATCH`,
 * abajo). Lo sube quien
 * puede tocar la cotización —el vendedor, solo las suyas—. Subir otro
 * reemplaza al anterior en la cotización; el archivo viejo queda en Drive.
 */
export const POST = conLecturas([], async function POST(req: Request) {
  const no = await exigir(req, 'presupuestos');
  if (no) return no;
  try {
    const form = await req.formData();
    const r = await cotizacionDe(req, String(form.get('id') ?? ''));
    if ('error' in r) return r.error;
    const { p, quien } = r;
    if (!puedeTocarPresupuesto(quien.rol as Rol, quien.usuario, p.creadoPor)) return noEsTuya(p);
    const archivo = form.get('archivo');
    if (!(archivo instanceof File)) {
      return NextResponse.json({ error: 'Falta el archivo.' }, { status: 400 });
    }
    const problema = problemaConArchivo(archivo.type, archivo.size);
    if (problema) return NextResponse.json({ error: problema }, { status: 400 });

    const [cfg, clientes] = await Promise.all([leerConfig(), leerClientes()]);
    if (!cfg.driveComprobantes) {
      return NextResponse.json({
        error: 'Falta la carpeta de comprobantes en Configuración: el contrato se guarda ahí.'
      }, { status: 400 });
    }
    const cliente = clienteDe(p, clientes).nombre;
    const cuando = ahoraEnChile();
    let idArchivo: string;
    try {
      idArchivo = await subirComprobante({
        unidad: cfg.driveComprobantes,
        // La misma carpeta que sus comprobantes: todo lo de una cotización junto.
        carpeta: carpetaDe(p, cliente),
        nombre: nombreDe(cuando, archivo.type, archivo.name),
        tipo: archivo.type,
        datos: Buffer.from(await archivo.arrayBuffer())
      });
    } catch (e) {
      console.error('[contrato:subir]', e);
      return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
    }
    return await guardarContrato(p, quien, idArchivo, cuando,
      { ...quien, accion: 'Subió el contrato firmado', detalle: folioDe(p) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * **Un contrato de más de 4 MB, directo a Drive** (2026-12-03, lo pidió el
 * cliente: hasta 12 MB). Vercel no recibe más de 4,5 MB, así que el archivo
 * no pasa por el panel:
 *
 * 1. `PUT { id, tipo, tamano, nombre }`: el panel comprueba el permiso, el
 *    tipo y el tamaño, y abre en Drive la subida, en la carpeta de la
 *    cotización. Devuelve la dirección de esa subida.
 * 2. El navegador le manda el archivo a esa dirección y Drive le devuelve su id.
 * 3. `PATCH { id, archivo }`: el panel mira que el archivo sea el de esa
 *    carpeta, del tipo y el tamaño permitidos, y lo deja como contrato.
 *
 * Si se corta entre 2 y 3, el archivo queda en Drive sin contrato: subirlo de
 * nuevo lo arregla. Lo de hasta 4 MB sigue por `POST`, como siempre.
 */
export const PUT = conLecturas([], async function PUT(req: Request) {
  const no = await exigir(req, 'presupuestos');
  if (no) return no;
  try {
    const cuerpo = await req.json();
    const r = await cotizacionDe(req, String(cuerpo.id ?? ''));
    if ('error' in r) return r.error;
    const { p, quien } = r;
    if (!puedeTocarPresupuesto(quien.rol as Rol, quien.usuario, p.creadoPor)) return noEsTuya(p);
    const tipo = String(cuerpo.tipo ?? '');
    const tamano = Number(cuerpo.tamano ?? 0);
    const problema = problemaConArchivo(tipo, tamano, MAX_CONTRATO);
    if (problema) return NextResponse.json({ error: problema }, { status: 400 });
    const [cfg, clientes] = await Promise.all([leerConfig(), leerClientes()]);
    if (!cfg.driveComprobantes) {
      return NextResponse.json({
        error: 'Falta la carpeta de comprobantes en Configuración: el contrato se guarda ahí.'
      }, { status: 400 });
    }
    const origen = req.headers.get('origin') || new URL(req.url).origin;
    try {
      const url = await abrirSubidaDirecta({
        unidad: cfg.driveComprobantes,
        carpeta: carpetaDe(p, clienteDe(p, clientes).nombre),
        nombre: nombreDe(ahoraEnChile(), tipo, String(cuerpo.nombre ?? '')),
        tipo, tamano, origen
      });
      return NextResponse.json({ ok: true, url });
    } catch (e) {
      console.error('[contrato:abrir subida]', e);
      return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const PATCH = conLecturas([], async function PATCH(req: Request) {
  const no = await exigir(req, 'presupuestos');
  if (no) return no;
  try {
    const cuerpo = await req.json();
    const r = await cotizacionDe(req, String(cuerpo.id ?? ''));
    if ('error' in r) return r.error;
    const { p, quien } = r;
    if (!puedeTocarPresupuesto(quien.rol as Rol, quien.usuario, p.creadoPor)) return noEsTuya(p);
    const archivo = String(cuerpo.archivo ?? '');
    if (!/^[\w-]{10,200}$/.test(archivo)) return NextResponse.json({ error: 'Falta el archivo.' }, { status: 400 });
    const [cfg, clientes] = await Promise.all([leerConfig(), leerClientes()]);
    if (!cfg.driveComprobantes) {
      return NextResponse.json({ error: 'Falta la carpeta de comprobantes en Configuración.' }, { status: 400 });
    }
    try {
      const problema = await comprobarSubida({
        id: archivo, unidad: cfg.driveComprobantes,
        carpeta: carpetaDe(p, clienteDe(p, clientes).nombre),
        maximo: MAX_CONTRATO, tipos: TIPOS_COMPROBANTE
      });
      if (problema) return NextResponse.json({ error: problema }, { status: 400 });
    } catch (e) {
      console.error('[contrato:comprobar subida]', e);
      return NextResponse.json({ error: errorDeDrive(e) }, { status: 502 });
    }
    return await guardarContrato(p, quien, archivo, ahoraEnChile(),
      { ...quien, accion: 'Subió el contrato firmado', detalle: `${folioDe(p)} · directo a Drive` });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Quita el contrato firmado de la cotización, para cuando se subió el de
 * otra. El archivo no se borra de Drive: queda en su carpeta.
 */
export const DELETE = conLecturas([], async function DELETE(req: Request) {
  const no = await exigir(req, 'presupuestos');
  if (no) return no;
  try {
    const { id } = await req.json();
    const r = await cotizacionDe(req, String(id ?? ''));
    if ('error' in r) return r.error;
    const { p, quien } = r;
    if (!puedeTocarPresupuesto(quien.rol as Rol, quien.usuario, p.creadoPor)) return noEsTuya(p);
    if (!p.contrato) return NextResponse.json({ ok: true });
    await guardarPresupuesto({ ...sinFila(p), contrato: '', contratoSubidoPor: '', contratoSubido: '' });
    await anotar({ ...quien, accion: 'Quitó el contrato firmado', detalle: folioDe(p) });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
