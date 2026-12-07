/**
 * **Los días cerrados que no cumplen las reglas de hoy, y reabrirlos**
 * (2026-12-07, lo pidió el cliente: *"y reabre los días que no cumplen con
 * estos requisitos, avísame antes con instrucciones exactas"*).
 *
 * Desde ese día un día se cierra solo con todo resuelto
 * (`lib/cierreDelDia.ts`). Los que ya estaban cerrados se cerraron con la
 * regla de antes, y alguno puede tener una reserva sin marcar, una mesa sin
 * valor final o un extra sin confirmar.
 *
 * - `GET` es la **revisión**: cada día cerrado que no cumple, con quién lo
 *   cerró y qué le falta. No escribe nada. Una tanda de lecturas.
 * - `POST` reabre los días elegidos, con `confirmado`. **Vuelve a mirar cada
 *   uno con la planilla leída en ese momento**: reabre solo los que siguen
 *   cerrados y sin cumplir. Queda en la bitácora, con lo que faltaba.
 *
 * Reabrir no borra nada: el día vuelve a estar abierto, con todo lo anotado,
 * y se cierra de nuevo desde Turnos cuando esté resuelto.
 *
 * Solo el permiso `mantencion` (el administrador).
 */
import { NextResponse } from 'next/server';
import { conLecturas, nombreDeLaPlanilla } from '@/lib/sheets';
import { exigir, quienEs } from '@/lib/permisos';
import { anotar, leerCierres, leerTurnos, leerExtras, leerReservas, leerPropinas, reabrirDias } from '@/lib/datos';
import { HOJA_CIERRES } from '@/lib/cierres';
import { HOJA_TURNOS } from '@/lib/equipo';
import { HOJA_ACTIVIDADES } from '@/lib/extras';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_PROPINAS } from '@/lib/propinas';
import { entornoDe } from '@/lib/produccion';
import { diasCerradosQueNoCumplen } from '@/lib/cierreDelDia';
import { esFecha } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

const TANDA = [HOJA_CIERRES, HOJA_TURNOS, HOJA_ACTIVIDADES, HOJA_RESERVAS, HOJA_PROPINAS];

async function revision() {
  const [cierres, turnos, extras, reservas, propinas] = await Promise.all([
    leerCierres(), leerTurnos(), leerExtras(), leerReservas(), leerPropinas()]);
  return { cerrados: new Set(cierres.map((c) => c.fecha)).size,
           dias: diasCerradosQueNoCumplen({ cierres, turnos, extras, reservas, propinas }) };
}

export const GET = conLecturas(TANDA, async function GET(req: Request) {
  const no = await exigir(req, 'mantencion');
  if (no) return no;
  try {
    const r = await revision();
    return NextResponse.json({ ...r, nombrePlanilla: await nombreDeLaPlanilla().catch(() => ''),
      entorno: entornoDe(process.env.VERCEL_ENV) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const POST = conLecturas(TANDA, async function POST(req: Request) {
  const no = await exigir(req, 'mantencion');
  if (no) return no;
  try {
    let b: { fechas?: unknown; confirmado?: unknown } = {};
    try { b = await req.json(); } catch { /* sin cuerpo */ }
    if (b.confirmado !== true) {
      return NextResponse.json({ error: 'Marca que revisaste la lista antes de reabrir.' }, { status: 400 });
    }
    const pedidas = new Set((Array.isArray(b.fechas) ? b.fechas : []).map(String).filter(esFecha));
    if (!pedidas.size) return NextResponse.json({ error: 'Elige al menos un día.' }, { status: 400 });
    const { dias } = await revision();
    const reabrir = dias.filter((d) => pedidas.has(d.fecha));
    if (!reabrir.length) {
      return NextResponse.json({ error: 'Esos días ya no están cerrados, o ya cumplen: vuelve a revisar.' }, { status: 409 });
    }
    await reabrirDias(reabrir.map((d) => d.fecha));
    const quien = await quienEs(req);
    await anotar({ ...quien, accion: 'Reabrió días cerrados que no cumplían',
      detalle: reabrir.map((d) => `${d.fecha} (faltaba: ${d.pendientes.map((p) => p.titulo.toLowerCase()).join(', ')})`).join(' · ') });
    return NextResponse.json({ reabiertos: reabrir.map((d) => d.fecha) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
