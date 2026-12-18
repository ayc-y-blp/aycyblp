import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { anotar } from '@/lib/datos';
import { quienEs } from '@/lib/permisos';
import { ahoraEnChile } from '@/lib/bitacora';
import {
  HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS, limpiarSuscripcion, nombreDelAparato, suscripcionesDe
} from '@/lib/avisosCelular';
import {
  llavesDelPanel, leerSuscripciones, guardarSuscripcion, quitarSuscripcion, avisarA
} from '@/lib/avisosCelularEnvio';

export const dynamic = 'force-dynamic';

/**
 * **Los avisos al celular de la cuenta** (2026-12-18).
 *
 * - `GET ?endpoint=…`: la llave pública (para que el navegador se suscriba),
 *   cuántos aparatos tiene activados la cuenta y si este es uno.
 * - `POST { accion: 'activar', suscripcion }`: guarda la suscripción de este
 *   aparato. `{ accion: 'quitar', endpoint }`: la saca. `{ accion: 'probar' }`:
 *   manda un aviso de prueba a los aparatos de la cuenta.
 *
 * Lo puede hacer cualquier cuenta con sesión: son sus propios avisos. La
 * cuenta del aviso es la de la sesión, nunca una que mande la pantalla.
 *
 * Lecturas de Google: una tanda (las dos pestañas de los avisos). Activar y
 * quitar releen la pestaña antes de escribir.
 */
export const GET = conLecturas([HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS], async function GET(req: Request) {
  const quien = await quienEs(req);
  if (!quien.usuario) return NextResponse.json({ error: 'Entra de nuevo al panel.' }, { status: 401 });
  try {
    const endpoint = new URL(req.url).searchParams.get('endpoint') ?? '';
    const [llaves, todas] = await Promise.all([llavesDelPanel(), leerSuscripciones()]);
    const mias = suscripcionesDe(todas, [quien.usuario]);
    return NextResponse.json({
      publica: llaves.publica,
      aparatos: mias.map((s) => ({ aparato: s.aparato, desde: s.desde, este: !!endpoint && s.endpoint === endpoint })),
      esteActivo: !!endpoint && mias.some((s) => s.endpoint === endpoint)
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || 'No se pudo leer.' }, { status: 500 });
  }
});

export const POST = conLecturas([HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS], async function POST(req: Request) {
  const quien = await quienEs(req);
  if (!quien.usuario) return NextResponse.json({ error: 'Entra de nuevo al panel.' }, { status: 401 });
  try {
    const cuerpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const accion = String(cuerpo.accion ?? '');
    const aparato = nombreDelAparato(req.headers.get('user-agent') ?? '');

    if (accion === 'activar') {
      const s = limpiarSuscripcion(cuerpo.suscripcion as never);
      if ('error' in s) return NextResponse.json({ error: s.error }, { status: 400 });
      await guardarSuscripcion({ usuario: quien.usuario, ...s, aparato, desde: ahoraEnChile() });
      await anotar({ ...quien, accion: 'Activó los avisos al celular', detalle: aparato });
      return NextResponse.json({ ok: true });
    }
    if (accion === 'quitar') {
      const endpoint = String(cuerpo.endpoint ?? '').trim();
      if (!endpoint) return NextResponse.json({ error: 'Falta qué aparato.' }, { status: 400 });
      const quitada = await quitarSuscripcion(quien.usuario, endpoint);
      if (quitada) await anotar({ ...quien, accion: 'Apagó los avisos al celular', detalle: aparato });
      return NextResponse.json({ ok: true, quitada });
    }
    if (accion === 'probar') {
      const llegaron = await avisarA([quien.usuario], {
        titulo: '🔔 Avisos activados',
        cuerpo: 'Así te va a llegar una cotización nueva del sitio.',
        url: '/', etiqueta: 'prueba-de-avisos'
      });
      return NextResponse.json({ ok: true, llegaron });
    }
    return NextResponse.json({ error: 'No sé qué hacer con eso.' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || 'No se pudo guardar.' }, { status: 500 });
  }
});
