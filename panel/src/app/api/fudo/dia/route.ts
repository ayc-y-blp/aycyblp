import { NextResponse } from 'next/server';
import { exigirVer } from '@/lib/permisos';
import { fudoEncendido, fudoEscribe, ventasDelDia } from '@/lib/fudoApi';
import { empresaActual, laCasa } from '@/lib/empresa';
import { conLecturas } from '@/lib/sheets';

export const dynamic = 'force-dynamic';

/**
 * **Las ventas de Fudo de un día** (2026-12-01, `lib/fudoVentas.ts`): las de
 * todas las mesas, con sus pagos, la propina y los ítems. La pantalla junta
 * cada reserva con la venta de su mesa (`ventaDeLaReserva()`).
 *
 * **Ninguna lectura de Google**: solo Fudo. Apagado —sin credenciales, o en
 * otra empresa que no es Lo Pirque— responde `encendido: false` y la pantalla
 * no dibuja nada. Lo ve quien marca quién vino (`asistencia`).
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'asistencia');
  if (no) return no;
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) return NextResponse.json({ encendido: false });
  const fecha = new URL(req.url).searchParams.get('fecha') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return NextResponse.json({ error: 'Falta el día.' }, { status: 400 });
  try {
    return NextResponse.json({ encendido: true, escribe: fudoEscribe(), ventas: await ventasDelDia(fecha) });
  } catch (e) {
    return NextResponse.json({ encendido: true, error: `No se pudo leer Fudo: ${(e as Error).message}` }, { status: 502 });
  }
});
