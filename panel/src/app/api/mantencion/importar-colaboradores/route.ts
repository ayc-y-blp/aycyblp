/**
 * **Importar colaboradores desde un Excel** (2026-12-03). Qué se lee y qué
 * se hace con los que ya están vive en `lib/importarColaboradores.ts`; acá
 * solo se lee la pestaña `Colaboradores`, se arma el plan y, con la
 * confirmación, se escribe.
 *
 * El navegador lee el Excel (`lib/xlsx.ts`) y manda las filas de la hoja que
 * trae los nombres. **No pasan por una pestaña de paso**, al revés que el
 * importador del CRM: son datos bancarios, y así no queda una copia suelta en
 * la planilla que alguien tenga que acordarse de borrar.
 *
 * - `PUT` es la **vista previa**: qué fila entra nueva, cuál completa su
 *   cuenta, cuál ya estaba y cuál no se toca. **Sin RUT ni número de
 *   cuenta**: solo nombres, actividad, banco y tipo. Una lectura.
 * - `POST` importa, con `confirmado`. **Vuelve a armar el plan con la
 *   pestaña leída en ese momento** y escribe la lista entera de una vez.
 *   Queda en la bitácora con los nombres, nunca la cuenta.
 *
 * Solo el permiso `mantencion` (el administrador), como el otro importador.
 */
import { NextResponse } from 'next/server';
import { conLecturas, leerHoja, esPestanaQueNoExiste, nombreDeLaPlanilla } from '@/lib/sheets';
import { exigir, quienEs } from '@/lib/permisos';
import { anotar, guardarColaboradores } from '@/lib/datos';
import { HOJA_COLABORADORES, leerColaboradoresDe, type Colaborador } from '@/lib/extras';
import { entornoDe } from '@/lib/produccion';
import { planDeColaboradores, detalleDeColaboradores, filasParaImportar } from '@/lib/importarColaboradores';

export const dynamic = 'force-dynamic';

async function colaboradores(fresca: boolean): Promise<Colaborador[]> {
  try { return leerColaboradoresDe(await leerHoja(HOJA_COLABORADORES, fresca)); }
  catch (e) { if (esPestanaQueNoExiste(e)) return []; throw e; }
}

async function cuerpoDe(req: Request): Promise<{ filas?: unknown; confirmado?: unknown }> {
  try { return await req.json(); } catch { return {}; }
}

export const PUT = conLecturas([HOJA_COLABORADORES], async function PUT(req: Request) {
  const no = await exigir(req, 'mantencion');
  if (no) return no;
  const entrada = filasParaImportar((await cuerpoDe(req)).filas);
  if ('error' in entrada) return NextResponse.json({ error: entrada.error }, { status: 400 });
  try {
    const plan = planDeColaboradores({ filas: entrada.filas, colaboradores: await colaboradores(false) });
    if (plan.error) return NextResponse.json({ error: plan.error }, { status: 400 });
    return NextResponse.json({
      filas: plan.filas, nuevos: plan.nuevos.length, completados: plan.completados.length,
      nombrePlanilla: await nombreDeLaPlanilla().catch(() => ''),
      entorno: entornoDe(process.env.VERCEL_ENV)
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const POST = conLecturas([], async function POST(req: Request) {
  const no = await exigir(req, 'mantencion');
  if (no) return no;
  const cuerpo = await cuerpoDe(req);
  if (cuerpo.confirmado !== true) {
    return NextResponse.json({ error: 'Para importar hay que marcar que revisaste lo que entra.' }, { status: 400 });
  }
  const entrada = filasParaImportar(cuerpo.filas);
  if ('error' in entrada) return NextResponse.json({ error: entrada.error }, { status: 400 });
  try {
    const plan = planDeColaboradores({ filas: entrada.filas, colaboradores: await colaboradores(true) });
    if (plan.error) return NextResponse.json({ error: plan.error }, { status: 400 });
    if (!plan.nuevos.length && !plan.completados.length) {
      return NextResponse.json({ error: 'No hay nada nuevo que importar: todos ya están en Extras.' }, { status: 409 });
    }
    await guardarColaboradores(plan.lista);
    await anotar({ ...(await quienEs(req)), accion: 'Importó colaboradores', detalle: detalleDeColaboradores(plan) });
    return NextResponse.json({ ok: true, nuevos: plan.nuevos.length, completados: plan.completados.length });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
