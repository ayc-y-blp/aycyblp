import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, quienEs } from '@/lib/permisos';
import { cerrarDia, reabrirDia, leerTurnos, leerExtras, leerReservas, leerPropinas, anotar } from '@/lib/datos';
import { yaLlego, HOJA_CIERRES } from '@/lib/cierres';
import { HOJA_TURNOS } from '@/lib/equipo';
import { HOJA_ACTIVIDADES } from '@/lib/extras';
import { HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_PROPINAS, propinaNoCalza } from '@/lib/propinas';
import { pendientesParaCerrar, porQueNoSeCierra } from '@/lib/cierreDelDia';
import { avisosAlCerrar } from '@/lib/avisosRecepcion';
import { esFecha, hoy } from '@/lib/fechas';
import { fudoEncendido } from '@/lib/fudoApi';
import { empresaActual, laCasa } from '@/lib/empresa';
import { cierreYPropinaDelDia } from '@/lib/fudoCierreDelDia';
import { porQueNoCierra } from '@/lib/fudoCierre';

export const dynamic = 'force-dynamic';

/**
 * Cerrar un día, o reabrirlo.
 *
 * **Cerrar es una declaración, no un cálculo**: alguien revisó el día y
 * dice que está todo anotado. Por eso queda con su nombre y su hora.
 *
 * **Se cierra solo con todo resuelto** (2026-12-07, lo pidió el cliente:
 * *"nadie puede poder cerrar el día sin que se resuelven las variables en
 * reservas (cotizaciones), trabajadores, extras"*): el equipo marcado, las
 * actividades extras confirmadas, cada reserva con *Llegó* o *No vino*, las
 * que llegaron con su valor final y lo suyo cobrado, y la propina cerrada.
 * Hasta ese día solo frenaba el equipo sin marcar; la propina y los extras se
 * avisaban. La lista vive en `pendientesParaCerrar()`, y `GET` la devuelve
 * para que la ventana del equipo diga qué falta antes de cerrar.
 *
 * Y se comprueba acá y no solo en la interfaz, porque una llamada directa
 * a la API tiene que obedecer la misma regla.
 */
const TANDA = [HOJA_TURNOS, HOJA_ACTIVIDADES, HOJA_RESERVAS, HOJA_PROPINAS, HOJA_CIERRES];

/** Lo que falta resolver de un día, leído de la planilla. */
async function pendientesDe(fecha: string) {
  const [turnos, extras, reservas, propinas] = await Promise.all([leerTurnos(), leerExtras(), leerReservas(), leerPropinas()]);
  // Los avisos de la recepción no frenan: la ventana los muestra (2026-12-23).
  return { pendientes: pendientesParaCerrar({ fecha, turnos, extras, reservas, propinas }), avisos: avisosAlCerrar(reservas, fecha) };
}

/** `?fecha=`: lo que falta para cerrar ese día. Una tanda de lecturas. */
export const GET = conLecturas(TANDA, async function GET(req: Request) {
  const no = await exigir(req, 'equipo');
  if (no) return no;
  try {
    const fecha = new URL(req.url).searchParams.get('fecha') ?? '';
    if (!esFecha(fecha)) {
      return NextResponse.json({ error: 'Falta la fecha, o no tiene el formato AAAA-MM-DD.' }, { status: 400 });
    }
    return NextResponse.json(await pendientesDe(fecha));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const PUT = conLecturas(TANDA, async function PUT(req: Request) {
  const no = await exigir(req, 'equipo');
  if (no) return no;
  try {
    const { fecha, cerrar } = await req.json();
    if (!esFecha(fecha)) {
      return NextResponse.json(
        { error: 'Falta la fecha, o no tiene el formato AAAA-MM-DD.' }, { status: 400 }
      );
    }

    const quien = await quienEs(req);
    if (cerrar === false) {
      // **Reabrir es de quien puede corregir** (2026-11-03). La pantalla ya
      // no lo ofrece —un día cerrado se corrige sin abrirlo, ver
      // `corregirDiaCerrado()`—, pero la API lo conserva para el
      // administrador y quien paga. Si lo pudiera cualquiera, el bloqueo se
      // saltaría reabriendo.
      const sinPermiso = await exigir(req, 'corregir');
      if (sinPermiso) return sinPermiso;
      await reabrirDia(fecha);
      await anotar({ ...quien, accion: 'Reabrió un día', detalle: fecha });
      return NextResponse.json({ cerrado: false });
    }

    // **Cerrar tiene su propio permiso** (`cerrar`, 2026-11-05). Hoy lo
    // tienen los tres roles del panel; reabrir y corregir, solo quien paga.
    const sinCerrar = await exigir(req, 'cerrar');
    if (sinCerrar) return sinCerrar;

    // Un día que todavía no llega no se cierra: se comprueba acá además de
    // en la pantalla, para que una llamada directa obedezca lo mismo.
    if (!yaLlego(fecha, hoy())) {
      return NextResponse.json(
        { error: 'Ese día todavía no llega: se cierra desde el mismo día en adelante.' },
        { status: 400 }
      );
    }

    const { pendientes } = await pendientesDe(fecha);
    if (pendientes.length) {
      return NextResponse.json({ error: porQueNoSeCierra(pendientes), pendientes }, { status: 400 });
    }

    // **Con algo pendiente en Fudo, el día no se cierra** (2026-12-01, lo
    // decidió el cliente): una mesa que sigue abierta allá, o una reserva
    // que llegó y no tiene venta. Si Fudo no contesta, no frena: el cierre
    // no puede depender de que la caja esté arriba.
    if (fudoEncendido() && empresaActual().id === laCasa().id) {
      let pendiente = '';
      let propina = '';
      try {
        const f = await cierreYPropinaDelDia(fecha);
        pendiente = porQueNoCierra(f.cierre);
        // **Y la propina guardada calza con la de Fudo** (2026-12-07, lo
        // decidió el cliente: *frena hasta tomarla*): si no, a alguien del
        // equipo le llegaría de menos o de más en el informe.
        propina = propinaNoCalza(await leerPropinas(), fecha, f.propina);
      } catch { /* Fudo no contestó */ }
      if (pendiente) {
        return NextResponse.json({ error:
          `Todavía no se puede cerrar: ${pendiente}. Míralo en "El día en Fudo", en la página del día.` }, { status: 400 });
      }
      if (propina) {
        return NextResponse.json({ error:
          `Todavía no se puede cerrar: ${propina}. Abre "Propina del día" en el equipo del día: se toma sola, o con "Usar la de Fudo".` }, { status: 400 });
      }
    }

    await cerrarDia(fecha, quien.usuario);
    await anotar({ ...quien, accion: 'Cerró un día', detalle: fecha });
    return NextResponse.json({ cerrado: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
