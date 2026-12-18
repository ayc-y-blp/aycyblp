import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_TRABAJADORES, trabajadorPorToken } from '@/lib/equipo';
import { HOJA_COLABORADORES, colaboradorPorToken } from '@/lib/extras';
import { HOJA_VENDEDORES, fichaPorToken } from '@/lib/vendedores';
import { HOJA_USUARIOS } from '@/lib/usuarios';
import { leerTrabajadores, leerColaboradores, leerVendedores, leerUsuarios, anotar } from '@/lib/datos';
import { normalizar } from '@/lib/columnas';
import { ahoraEnChile } from '@/lib/bitacora';
import {
  HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS, limpiarSuscripcion, nombreDelAparato, suscripcionesDe
} from '@/lib/avisosCelular';
import { llavesDelPanel, leerSuscripciones, guardarSuscripcion, quitarSuscripcion, avisarA } from '@/lib/avisosCelularEnvio';

export const dynamic = 'force-dynamic';

/**
 * **Los avisos al celular desde el link personal** (2026-12-18, lo pidió el
 * cliente: *"eso tiene que funcionar para los links personales igual"*).
 *
 * Lo protege el token de la dirección, como a la página: se busca a la
 * persona entre los trabajadores, los colaboradores y las fichas de
 * vendedores y socios, y la suscripción queda **a su nombre**, con la misma
 * forma que la libreta: `equipo:<nombre>`, `extra:<nombre>`, el nombre de la
 * cuenta de un vendedor (así le llega lo mismo que en el panel) o
 * `socio:<nombre>`. Con un token que no calza, 404.
 *
 * - `GET ?endpoint=…`: la llave pública y si este aparato ya está activo.
 * - `POST { accion: 'activar', suscripcion }` / `{ accion: 'quitar', endpoint }`
 *   / `{ accion: 'probar' }`.
 *
 * Lecturas de Google: una tanda.
 */
const TANDA = [HOJA_TRABAJADORES, HOJA_COLABORADORES, HOJA_VENDEDORES, HOJA_USUARIOS, HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS];

async function quienDelLink(token: string): Promise<{ clave: string; nombre: string } | null> {
  if (!token) return null;
  const [gente, colaboradores, fichas] = await Promise.all([
    leerTrabajadores().catch(() => []), leerColaboradores().catch(() => []), leerVendedores().catch(() => [])
  ]);
  const t = trabajadorPorToken(gente, token);
  if (t) return { clave: `equipo:${t.nombre}`, nombre: t.nombre };
  const c = colaboradorPorToken(colaboradores, token);
  if (c) return { clave: `extra:${c.nombre}`, nombre: c.nombre };
  const f = fichaPorToken(fichas, token);
  if (!f) return null;
  if (f.tipo === 'socio') return { clave: `socio:${f.nombre || f.usuario}`, nombre: f.nombre || f.usuario };
  const cuenta = (await leerUsuarios().catch(() => [])).find((u) => u.activo && normalizar(u.usuario) === normalizar(f.usuario));
  return cuenta ? { clave: cuenta.nombre || cuenta.usuario, nombre: f.nombre || cuenta.nombre } : null;
}

const NO_SIRVE = () => NextResponse.json({ error: 'Este link no sirve.' }, { status: 404 });

export const GET = conLecturas(TANDA, async function GET(req: Request, { params }: { params: { token: string } }) {
  try {
    const quien = await quienDelLink(decodeURIComponent(params.token));
    if (!quien) return NO_SIRVE();
    const endpoint = new URL(req.url).searchParams.get('endpoint') ?? '';
    const [llaves, todas] = await Promise.all([llavesDelPanel(), leerSuscripciones()]);
    const suyas = suscripcionesDe(todas, [quien.clave]);
    return NextResponse.json({
      publica: llaves.publica, nombre: quien.nombre.split(/\s+/)[0],
      esteActivo: !!endpoint && suyas.some((s) => s.endpoint === endpoint), aparatos: suyas.length
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || 'No se pudo leer.' }, { status: 500 });
  }
});

export const POST = conLecturas(TANDA, async function POST(req: Request, { params }: { params: { token: string } }) {
  try {
    const quien = await quienDelLink(decodeURIComponent(params.token));
    if (!quien) return NO_SIRVE();
    const cuerpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const accion = String(cuerpo.accion ?? '');
    const aparato = nombreDelAparato(req.headers.get('user-agent') ?? '');
    const bitacora = { usuario: quien.nombre, rol: 'link personal' };
    if (accion === 'activar') {
      const s = limpiarSuscripcion(cuerpo.suscripcion as never);
      if ('error' in s) return NextResponse.json({ error: s.error }, { status: 400 });
      await guardarSuscripcion({ usuario: quien.clave, ...s, aparato, desde: ahoraEnChile(),
        abre: `/mi/${encodeURIComponent(decodeURIComponent(params.token))}` });
      await anotar({ ...bitacora, accion: 'Activó los avisos al celular', detalle: `${aparato} · desde su link` });
      return NextResponse.json({ ok: true });
    }
    if (accion === 'quitar') {
      const endpoint = String(cuerpo.endpoint ?? '').trim();
      if (!endpoint) return NextResponse.json({ error: 'Falta qué aparato.' }, { status: 400 });
      const quitada = await quitarSuscripcion(quien.clave, endpoint);
      if (quitada) await anotar({ ...bitacora, accion: 'Apagó los avisos al celular', detalle: `${aparato} · desde su link` });
      return NextResponse.json({ ok: true, quitada });
    }
    if (accion === 'probar') {
      const llegaron = await avisarA([quien.clave], {
        titulo: '🔔 Avisos activados',
        cuerpo: 'Así te va a llegar lo importante: cuando te paguen, tu turno de mañana y tu boleta.',
        url: `/mi/${encodeURIComponent(decodeURIComponent(params.token))}`, etiqueta: 'prueba-de-avisos'
      });
      return NextResponse.json({ ok: true, llegaron });
    }
    return NextResponse.json({ error: 'No sé qué hacer con eso.' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || 'No se pudo guardar.' }, { status: 500 });
  }
});
