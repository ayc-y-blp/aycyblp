/**
 * **Unir reservas, separarlas y lo que se marca para todas** (2026-12-26,
 * `lib/unidas.ts`).
 *
 * `POST` con:
 * - `{ unir: [id, id…] }`: quedan juntas (y con las que ya venían unidas).
 * - `{ separar: id }`: esa sale; si quedaba una sola, el grupo se termina.
 * - `{ grupo: id, asistencia: 'Sí' | 'No' | '' }`: si vinieron, en todas. *Sí*
 *   marca las que estaban sin marcar, o todas si no quedaba ninguna.
 * - `{ grupo: id, numeroMesa }`: la mesa, en todas.
 * - `{ grupo: id, valorFinal }`: un total, repartido (`repartirValorFinal()`).
 *
 * Con el permiso `asistencia` (la anfitriona hacia arriba, lo eligió el
 * cliente). La anfitriona, de hoy en adelante; en un día cerrado, nadie: se
 * corrige cada reserva como siempre. Queda en la bitácora.
 *
 * Lecturas de Google: una tanda, y la fresca de `Reservas` antes de escribir.
 */
import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_RESERVAS, ASISTENCIA } from '@/lib/columnas';
import { HOJA_CIERRES, estaCerrado, yaLlego } from '@/lib/cierres';
import { exigir, quienEs } from '@/lib/permisos';
import { puede, type Rol } from '@/lib/auth';
import { leerReservas, leerCierres, editarVariasReservas, anotar } from '@/lib/datos';
import { ocupaLugar } from '@/lib/ocupacion';
import { hoy } from '@/lib/fechas';
import { ahoraEnChile } from '@/lib/bitacora';
import { limpiarValorFinal, marcaMesa, cuantosAgregados, pesosCL } from '@/lib/mesa';
import { personasEfectivas } from '@/lib/rectificacion';
import { unidasCon, claveUnida, enLaCuenta, repartirValorFinal } from '@/lib/unidas';
import type { Reserva } from '@/lib/tipos';

export const dynamic = 'force-dynamic';

const no = (error: string, status = 400) => NextResponse.json({ error }, { status });

export const POST = conLecturas([HOJA_RESERVAS, HOJA_CIERRES], async function POST(req: Request) {
  const sin = await exigir(req, 'asistencia');
  if (sin) return sin;
  try {
    const b = await req.json().catch(() => ({})) as {
      unir?: unknown; separar?: unknown; grupo?: unknown; asistencia?: unknown; numeroMesa?: unknown; valorFinal?: unknown;
    };
    const quien = await quienEs(req);
    const [reservas, cierres] = await Promise.all([leerReservas(), leerCierres()]);
    const ids = (Array.isArray(b.unir) ? b.unir : [b.separar ?? b.grupo]).map((x) => String(x ?? '').trim()).filter(Boolean);
    const elegidas = [...new Set(ids)].map((id) => reservas.find((r) => r.id === id));
    if (!elegidas.length || elegidas.some((r) => !r)) return no('Esa reserva ya no está: recarga la página.', 404);
    const r = elegidas[0] as Reserva;
    if (estaCerrado(cierres, r.fecha)) return no('Ese día ya se cerró: se corrige cada reserva por separado.', 409);
    if (r.fecha < hoy() && !puede(quien.rol as Rol, 'reservas')) {
      return no('Ese día ya pasó: si algo quedó mal, avísale al jefe de turno.', 403);
    }

    if (Array.isArray(b.unir)) {
      const lista = elegidas as Reserva[];
      if (lista.length < 2) return no('Elige con cuál se une.');
      if (lista.some((x) => x.fecha !== r.fecha)) return no('Se unen reservas del mismo día.', 409);
      if (lista.some((x) => !ocupaLugar(x))) return no('Una de esas reservas ya no viene.', 409);
      const todas = [...new Map(lista.flatMap((x) => unidasCon(x, reservas)).map((x) => [x.id, x])).values()];
      // El grupo lleva el id de la primera, o el que ya tenía.
      const clave = claveUnida(lista.find((x) => unidasCon(x, reservas).length > 1) ?? {}) || r.id;
      await editarVariasReservas(todas.map((x) => ({ id: x.id, cambios: { unidaCon: clave } })));
      await anotar({ ...quien, accion: 'Unió reservas',
        detalle: `${r.fecha} · ${todas.map((x) => `${x.nombre || 'sin nombre'} (${x.personas} pers., ${x.id})`).join(' + ')}` });
      return NextResponse.json({ ok: true, unidas: todas.length });
    }

    const grupo = unidasCon(r, reservas);
    if (grupo.length < 2) return no('Esa reserva ya no está unida con otra: recarga la página.', 409);

    if (b.separar !== undefined) {
      const salen = grupo.length === 2 ? grupo : [r];
      await editarVariasReservas(salen.map((x) => ({ id: x.id, cambios: { unidaCon: '' } })));
      await anotar({ ...quien, accion: 'Separó una reserva unida', detalle: `${r.fecha} · ${r.nombre || 'sin nombre'} (${r.personas} pers., ${r.id})` });
      return NextResponse.json({ ok: true });
    }

    const nombre = grupo[0].nombre || 'sin nombre';
    if (b.numeroMesa !== undefined) {
      const mesa = String(b.numeroMesa ?? '').trim().slice(0, 80);
      await editarVariasReservas(grupo.map((x) => ({ id: x.id, cambios: { numeroMesa: mesa } })));
      await anotar({ ...quien, accion: 'Asignó la mesa de reservas unidas', detalle: `${r.fecha} · ${nombre} · ${mesa ? `mesa ${mesa}` : 'sin mesa'}` });
      return NextResponse.json({ ok: true });
    }

    if (!yaLlego(r.fecha, hoy())) return no('Ese día todavía no llega: quién vino y el valor final se anotan desde el mismo día.');

    if (b.asistencia !== undefined) {
      const a = String(b.asistencia ?? '');
      if (a !== ASISTENCIA.vino && a !== ASISTENCIA.noVino && a !== ASISTENCIA.sinMarcar) return no('No se entendió si vinieron.');
      const pendientes = grupo.filter((x) => !String(x.asistencia ?? '').trim());
      const marcar = a === ASISTENCIA.vino && pendientes.length ? pendientes : grupo;
      if (a !== ASISTENCIA.vino && marcar.some((x) => String(x.cobroCerrado ?? '').trim())) {
        return no('Una de esas mesas ya está cobrada: deshaz el cobro primero.', 409);
      }
      await editarVariasReservas(marcar.map((x) => ({ id: x.id, cambios: {
        asistencia: a, llegaron: a === ASISTENCIA.vino ? personasEfectivas(x) + cuantosAgregados(x.agregados) : null
      } })));
      await anotar({ ...quien, accion: 'Marcó la asistencia de reservas unidas',
        detalle: `${r.fecha} · ${nombre} · ${marcar.length} reservas · ${a === ASISTENCIA.vino ? 'llegaron' : a ? 'no vinieron' : 'sin marcar'}` });
      return NextResponse.json({ ok: true });
    }

    if (b.valorFinal !== undefined) {
      const v = limpiarValorFinal(b.valorFinal);
      if (v === undefined) return no('El valor final tiene que ser un monto en pesos.');
      const cuentan = enLaCuenta(grupo);
      if (!cuentan.length) return no('Ninguna de esas reservas vino.', 409);
      if (cuentan.some((x) => String(x.cobroCerrado ?? '').trim())) {
        return no('Esa mesa ya está cobrada: para cambiar el valor final, deshaz el cobro primero.', 409);
      }
      const partes = v == null ? [] : repartirValorFinal(v, cuentan);
      const marca = v == null ? '' : marcaMesa(ahoraEnChile(), quien.usuario);
      await editarVariasReservas(cuentan.map((x, i) => ({ id: x.id, cambios: { valorFinal: v == null ? null : partes[i], mesaCerrada: marca } })));
      await anotar({ ...quien, accion: 'Anotó el valor final de reservas unidas',
        detalle: `${r.fecha} · ${nombre} · ${v == null ? 'sin valor final' : `${pesosCL(v)} (${cuentan.map((x, i) => `${x.nombre || x.id} ${pesosCL(partes[i])}`).join(', ')})`}` });
      return NextResponse.json({ ok: true });
    }
    return no('No se entendió qué hacer.');
  } catch (e) {
    return no((e as Error).message, 500);
  }
});
