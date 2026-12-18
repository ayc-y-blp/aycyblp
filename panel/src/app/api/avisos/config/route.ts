import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { anotar } from '@/lib/datos';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS } from '@/lib/avisosCelular';
import {
  HOJA_AVISOS_CONFIG, TIPOS_AVISO, tipoAviso, ajusteDe, limpiarAjuste, armarAviso, type ClaveAviso
} from '@/lib/tiposAviso';
import { leerAjustesAvisos, guardarAjusteAviso, avisarA } from '@/lib/avisosCelularEnvio';

export const dynamic = 'force-dynamic';

/**
 * **Los avisos al celular, configurados** (2026-12-18, `tiposAviso.ts`).
 *
 * - `GET`: cada tipo con lo que vale hoy (encendido, título, texto, día) y lo
 *   predeterminado. Lo leen quienes ven Configuración (`configurar`).
 * - `PUT { clave, encendido, titulo, texto, dia }`: guarda un tipo. **Solo el
 *   administrador** (`mantencion`, lo eligió el cliente).
 * - `POST { clave, titulo, texto }`: manda a los aparatos de quien aprieta un
 *   aviso de prueba con ese texto y los valores de ejemplo. Solo el
 *   administrador.
 *
 * Lecturas de Google: una tanda.
 */
export const GET = conLecturas([HOJA_AVISOS_CONFIG], async function GET(req: Request) {
  const no = await exigirVer(req, 'configurar');
  if (no) return no;
  const quien = await quienEs(req);
  const no2 = await exigir(req, 'mantencion');
  try {
    const ajustes = await leerAjustesAvisos();
    return NextResponse.json({
      puedeCambiar: !no2 && !!quien.usuario,
      tipos: TIPOS_AVISO.map((t) => ({ ...t, ...ajusteDe(ajustes, t.clave), predeterminado: { titulo: t.titulo, texto: t.texto, dia: t.dia ?? 0 } }))
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const PUT = conLecturas([HOJA_AVISOS_CONFIG], async function PUT(req: Request) {
  const no = await exigir(req, 'mantencion');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const c = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const clave = String(c.clave ?? '') as ClaveAviso;
    const limpio = limpiarAjuste(clave, { encendido: c.encendido !== false, titulo: String(c.titulo ?? ''),
      texto: String(c.texto ?? ''), dia: Number(c.dia) || 0 });
    if ('error' in limpio) return NextResponse.json({ error: limpio.error }, { status: 400 });
    const ajustes = await guardarAjusteAviso(limpio);
    const t = tipoAviso(clave)!;
    await anotar({ ...quien, accion: 'Cambió un aviso al celular',
      detalle: `${t.nombre} · ${limpio.encendido ? 'encendido' : 'apagado'}${limpio.titulo || limpio.texto ? ' · texto propio' : ''}${limpio.dia ? ` · día ${limpio.dia}` : ''}` });
    return NextResponse.json({ ok: true, ...ajusteDe(ajustes, clave) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const POST = conLecturas([HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS], async function POST(req: Request) {
  const no = await exigir(req, 'mantencion');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const c = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const t = tipoAviso(String(c.clave ?? ''));
    if (!t) return NextResponse.json({ error: 'Ese aviso no existe.' }, { status: 400 });
    // La prueba siempre sale, aunque el aviso esté apagado: es para ver cómo llega.
    const aviso = armarAviso({ [t.clave]: { clave: t.clave, encendido: true, titulo: String(c.titulo ?? '').slice(0, 120),
      texto: String(c.texto ?? '').slice(0, 500), dia: 0 } }, t.clave, t.ejemplo, { url: '/config#avisos', etiqueta: 'prueba-de-avisos' });
    const llegaron = await avisarA([quien.usuario], aviso);
    return NextResponse.json({ ok: true, llegaron });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
