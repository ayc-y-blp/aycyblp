import { NextResponse } from 'next/server';
import { exigir, quienEs } from '@/lib/permisos';
import { conLecturas, leerHoja } from '@/lib/sheets';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_PRESUPUESTOS } from '@/lib/presupuestos';
import { leerReservas, leerPresupuestos, anotar } from '@/lib/datos';
import { empresaActual, laCasa } from '@/lib/empresa';
import { hoy } from '@/lib/fechas';
import { fudoEncendido, fudoNombra, ventasDelDia, pedirFudo } from '@/lib/fudoApi';
import {
  paraNombrar, leerClientes, fichaDeFudo, busquedasDeFicha, cuerpoCliente, cuerpoVenta, fraseNombrada,
  type ParaNombrar
} from '@/lib/fudoNombres';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Fudo dijo que la llave no puede (403) o que así no (400, 422). */
const rechazo = (e: unknown) => /respondió (400|403|422)/.test(String(e));
const sinPermiso = (e: unknown) => /respondió 403/.test(String(e));

/**
 * La ficha de Fudo de quien reservó: la busca por teléfono, correo y nombre y,
 * si no está, la crea. `null` si la llave no deja ver ni crear clientes: ahí
 * la venta queda con el nombre escrito.
 */
async function fichaPara(p: ParaNombrar): Promise<string | null> {
  try {
    for (const q of busquedasDeFicha(p.reserva)) {
      const r = await pedirFudo('/customers?' + new URLSearchParams({ 'filter[@all]': `fts.${q}`, 'page[size]': '50' }).toString());
      const ficha = fichaDeFudo(p.reserva, leerClientes(r as { data?: unknown }));
      if (ficha) return ficha.id;
    }
    const creada = await pedirFudo('/customers', { method: 'POST', body: cuerpoCliente(p.reserva) }) as { data?: { id?: string } };
    return creada?.data?.id ? String(creada.data.id) : null;
  } catch (e) {
    if (rechazo(e)) return null;
    throw e;
  }
}

/**
 * **Poner el nombre de cada reserva que llegó en su mesa abierta de Fudo**
 * (2026-12-08, etapa 2, `lib/fudoNombres.ts`). Llega `{ fecha }`, que tiene
 * que ser hoy: una mesa abierta es de hoy.
 *
 * La pantalla lo llama sola al abrir la Recepción o el día de hoy y después
 * de guardar una mesa o una llegada: no es plata ni toma cupo, así que no se
 * confirma. Lo puede quien marca quién llegó (`asistencia`).
 *
 * **Escribe solo con `fudoNombra()`** (producción y `FUDO_NOMBRES=si`); si no,
 * responde lo que pondría, con `prueba: true`.
 *
 * Lecturas de Google: una tanda (Reservas y Presupuestos), y **ninguna** si
 * Fudo no está conectado, no es hoy o no hay ninguna mesa abierta sin nombre.
 */
export const POST = conLecturas([], async function POST(req: Request) {
  const no = await exigir(req, 'asistencia');
  if (no) return no;
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) return NextResponse.json({ encendido: false });
  const b = await req.json().catch(() => ({})) as { fecha?: string };
  if (b.fecha !== hoy()) return NextResponse.json({ encendido: true, puestos: [], pondria: [] });
  try {
    const ventas = await ventasDelDia(b.fecha);
    if (!ventas.some((v) => v.estado === 'IN-COURSE' && !v.cliente && !v.nombreCliente)) {
      return NextResponse.json({ encendido: true, puestos: [], pondria: [] });
    }
    void leerHoja(HOJA_RESERVAS).catch(() => {});
    void leerHoja(HOJA_PRESUPUESTOS).catch(() => {});
    const [reservas, presupuestos] = await Promise.all([leerReservas(), leerPresupuestos()]);
    const descuentoDe = (r: { id: string }) => Number(presupuestos.find((p) => p.idReserva === r.id)?.descuento) || 0;
    // A lo más 12 por llamada: cada una son varias idas a Fudo.
    const plan = paraNombrar(reservas.filter((r) => r.fecha === b.fecha), ventas, descuentoDe).slice(0, 12);
    if (!plan.length) return NextResponse.json({ encendido: true, puestos: [], pondria: [] });
    if (!fudoNombra()) {
      return NextResponse.json({ encendido: true, prueba: true, puestos: [], pondria: plan.map(fraseNombrada) });
    }
    const quien = await quienEs(req);
    const puestos: string[] = [];
    for (const p of plan) {
      const ficha = await fichaPara(p);
      try {
        try {
          await pedirFudo(`/sales/${encodeURIComponent(p.venta.id)}`, { method: 'PATCH', body: cuerpoVenta(p, ficha) });
        } catch (e) {
          // Con la ficha no pasó (400 o 422): que quede al menos el nombre escrito.
          if (!ficha || !rechazo(e) || sinPermiso(e)) throw e;
          await pedirFudo(`/sales/${encodeURIComponent(p.venta.id)}`, { method: 'PATCH', body: cuerpoVenta(p, null) });
        }
      } catch (e) {
        if (sinPermiso(e)) {
          return NextResponse.json({ encendido: true, puestos,
            falta: 'Fudo no dejó poner el nombre en la mesa: al rol de la llave le falta el permiso Ventas → Actualizar.' });
        }
        throw e;
      }
      puestos.push(fraseNombrada(p) + (ficha ? '' : ' (sin ficha de cliente)'));
    }
    await anotar({ ...quien, accion: 'Puso el nombre de la reserva en Fudo', detalle: puestos.join(' · ') });
    return NextResponse.json({ encendido: true, puestos, pondria: [] });
  } catch (e) {
    return NextResponse.json({ encendido: true, error: `Fudo: ${(e as Error).message}` }, { status: 502 });
  }
});
