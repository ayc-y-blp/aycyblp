import { NextResponse } from 'next/server';
import { exigirVer } from '@/lib/permisos';
import { conLecturas } from '@/lib/sheets';
import { fudoEncendido } from '@/lib/fudoApi';
import { empresaActual, laCasa } from '@/lib/empresa';
import { cierreFudoDelDia } from '@/lib/fudoCierreDelDia';

export const dynamic = 'force-dynamic';

/**
 * **El día en Fudo, contra las reservas** (2026-12-01, `lib/fudoCierre.ts`):
 * lo vendido y lo cobrado por medio de pago, la propina, y lo que no calza.
 * Solo lee.
 *
 * Lo ve quien planifica el equipo (`equipo`: el encargado de turno hacia
 * arriba; lo decidió el cliente). Apagado —sin credenciales, o en otra
 * empresa—, responde `encendido: false` **sin leer la planilla**.
 *
 * Lecturas de Google: una tanda (Reservas, Menús, Presupuestos y sus líneas).
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'equipo');
  if (no) return no;
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) return NextResponse.json({ encendido: false });
  const fecha = new URL(req.url).searchParams.get('fecha') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return NextResponse.json({ error: 'Falta el día.' }, { status: 400 });
  try {
    return NextResponse.json({ encendido: true, cierre: await cierreFudoDelDia(fecha) });
  } catch (e) {
    return NextResponse.json({ encendido: true, error: `No se pudo leer Fudo: ${(e as Error).message}` }, { status: 502 });
  }
});
