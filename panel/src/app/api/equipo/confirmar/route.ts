import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_TRABAJADORES } from '@/lib/equipo';
import { HOJA_COLABORADORES } from '@/lib/extras';
import { normalizar } from '@/lib/columnas';
import { exigir, quienEs } from '@/lib/permisos';
import { leerTrabajadores, guardarTrabajador, leerColaboradores, guardarColaborador, anotar,
         leerVendedores, guardarVendedor } from '@/lib/datos';
import { HOJA_VENDEDORES } from '@/lib/vendedores';
import { partesMarca, pendienteDePlata } from '@/lib/plata';

export const dynamic = 'force-dynamic';

/**
 * **Se confirma una tarifa** (2026-11-13, `plata.ts`; desde el 2026-12-01 la
 * cuenta bancaria y el pago por jornada ya no se confirman) que cambió
 * alguien que no puede confirmarla: la de un trabajador (`de: 'trabajador'`)
 * o la de un extra (`de: 'colaborador'`). Borra el *por confirmar* y queda
 * en la bitácora a su nombre. `aprobar`; el trato de un socio, `pagar`.
 */
export const POST = conLecturas([HOJA_TRABAJADORES, HOJA_COLABORADORES, HOJA_VENDEDORES], async function POST(req: Request) {
  // **La tarifa la confirma operaciones hacia arriba** (2026-12-01, lo decidió
  // el cliente); **el trato de un socio, solo pagos o la gerencia** (`pagar`).
  const no = await exigir(req, 'aprobar');
  if (no) return no;
  try {
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    if (cuerpo.de === 'socio') {
      const noSocio = await exigir(req, 'pagar');
      if (noSocio) return noSocio;
    }
    // **El trato de un socio que agregó un vendedor** (2026-11-20): se
    // confirma igual, por su id (`S-0001`).
    if (cuerpo.de === 'socio') {
      const id = String(cuerpo.id ?? '').trim();
      const fichas = await leerVendedores();
      const f = fichas.find((x) => x.tipo === 'socio' && normalizar(x.usuario) === normalizar(id));
      if (!f) return NextResponse.json({ error: 'Ese socio ya no está en la lista.' }, { status: 404 });
      const m = partesMarca(f.porConfirmar);
      if (!m) return NextResponse.json({ ok: true, yaEstaba: true });
      await guardarVendedor({ ...f, porConfirmar: '' });
      await anotar({ ...(await quienEs(req)), accion: 'Confirmó el trato de un socio comercial',
        detalle: `${f.nombre} · lo agregó ${m.quien} el ${m.cuando}` });
      return NextResponse.json({ ok: true });
    }
    const de = cuerpo.de === 'colaborador' ? 'colaborador' : cuerpo.de === 'trabajador' ? 'trabajador' : '';
    const nombre = String(cuerpo.nombre ?? '').trim();
    if (!de || !nombre) return NextResponse.json({ error: 'Falta a quién confirmar.' }, { status: 400 });
    const quien = await quienEs(req);
    const gente = de === 'trabajador' ? await leerTrabajadores() : await leerColaboradores();
    const i = gente.findIndex((x) => normalizar(x.nombre) === normalizar(nombre));
    if (i < 0) return NextResponse.json({ error: `${nombre} ya no está en la lista.` }, { status: 404 });
    const m = pendienteDePlata(gente[i].porConfirmar);
    if (!m) return NextResponse.json({ ok: true, yaEstaba: true });
    gente[i] = { ...gente[i], porConfirmar: '' };
    // Solo su fila (2026-11-30, `lib/sinPisar.ts`).
    if (de === 'trabajador') await guardarTrabajador(gente[i] as Awaited<ReturnType<typeof leerTrabajadores>>[number]);
    else await guardarColaborador(gente[i] as Awaited<ReturnType<typeof leerColaboradores>>[number]);
    await anotar({ ...quien, accion: de === 'trabajador' ? 'Confirmó los datos de pago de un trabajador' : 'Confirmó los datos de pago de un extra',
      detalle: `${gente[i].nombre} · ${m.firma || 'datos de pago'} · lo cambió ${m.quien} el ${m.cuando}` });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
