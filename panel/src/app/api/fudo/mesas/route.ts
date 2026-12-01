import { NextResponse } from 'next/server';
import { exigirVer } from '@/lib/permisos';
import { conLecturas } from '@/lib/sheets';
import { fudoEncendido, mesasFudo } from '@/lib/fudoApi';
import { empresaActual, laCasa } from '@/lib/empresa';
import { leerReservas } from '@/lib/datos';
import { mesasEscritas } from '@/lib/fudoVentas';
import { ocupaLugar } from '@/lib/ocupacion';

export const dynamic = 'force-dynamic';

/**
 * **Las mesas que existen en Fudo** (2026-12-01): las teclas con que se elige
 * la mesa —o las mesas— de una reserva (`ElegirMesas`). Solo lee. Apagado, o
 * si Fudo no contesta, responde sin mesas y la pantalla deja escribir el
 * número, como antes.
 *
 * Con `?fecha=` manda además **las mesas ya asignadas ese día** (`tomadas`: la
 * mesa, de quién es y el id de su reserva), para marcarlas en las teclas: se
 * pueden elegir igual (lo decidió el cliente), solo se avisa. Cuesta una
 * lectura de Google (Reservas), y solo con Fudo encendido.
 *
 * Lo ve quien marca quién vino (`asistencia`), que es quien asigna la mesa.
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'asistencia');
  if (no) return no;
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) return NextResponse.json({ encendido: false, mesas: [] });
  const fecha = new URL(req.url).searchParams.get('fecha') ?? '';
  const tomadas = /^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ? (await leerReservas()).filter((r) => r.fecha === fecha && ocupaLugar(r))
      .flatMap((r) => mesasEscritas(r.numeroMesa).map((mesa) => ({ mesa, nombre: r.nombre, id: r.id })))
    : [];
  try {
    return NextResponse.json({ encendido: true, mesas: await mesasFudo(), tomadas });
  } catch (e) {
    return NextResponse.json({ encendido: true, mesas: [], tomadas, error: (e as Error).message });
  }
});
