import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, quienEs } from '@/lib/permisos';
import { leerTurnos, leerCierres, leerPropinas, leerCuentas, guardarPropinaDelDia, anotar } from '@/lib/datos';
import { estaCerrado, yaLlego, HOJA_CIERRES } from '@/lib/cierres';
import { esFecha, hoy } from '@/lib/fechas';
import { ahoraEnChile } from '@/lib/bitacora';
import { aEntero, HOJA_TURNOS } from '@/lib/equipo';
import { HOJA_PROPINAS } from '@/lib/propinas';
import { marcaPropina } from '@/lib/cierreDelDia';
import { cuentaDeSesion } from '@/lib/usuarios';

export const dynamic = 'force-dynamic';

const pesos = (n: number) => '$' + n.toLocaleString('es-CL');

/**
 * **Propina cerrada** (2026-12-07, lo pidió el cliente: *"por lo menos que haya
 * un botón, propina cerrada. Y si no está puesto este propina cerrado, no se
 * puede cerrar tampoco el día"*). Dice que la propina del día es la final,
 * también si fue $0. Sin esto el día no se cierra (`lib/cierreDelDia.ts`).
 *
 * Lo aprieta quien arma el equipo del día (`equipo`). `cerrar: false` la
 * vuelve a abrir. El total es el que muestra la ventana, y tiene que ser lo
 * repartido en los turnos ya guardados: si no calza, la ventana todavía no
 * terminó de guardar y se pide volver a apretar.
 */
// Una tanda: los cierres, los turnos y la propina (las cuentas viven en la casa).
export const PUT = conLecturas([HOJA_CIERRES, HOJA_TURNOS, HOJA_PROPINAS], async function PUT(req: Request) {
  const no = await exigir(req, 'equipo');
  if (no) return no;
  try {
    const b = await req.json();
    const fecha = b?.fecha;
    if (!esFecha(fecha)) {
      return NextResponse.json({ error: 'Falta la fecha, o no tiene el formato AAAA-MM-DD.' }, { status: 400 });
    }
    if (!yaLlego(fecha, hoy())) {
      return NextResponse.json({ error: 'Ese día todavía no llega: la propina se cierra desde el mismo día.' }, { status: 400 });
    }
    if (estaCerrado(await leerCierres(), fecha)) {
      return NextResponse.json({ error: 'El día ya está cerrado: la propina se cambia corrigiendo el día.' }, { status: 400 });
    }
    const quien = await quienEs(req);

    if (b?.cerrar === false) {
      const antes = (await leerPropinas()).find((p) => p.fecha === fecha);
      if (!antes?.cerrada) return NextResponse.json({ cerrada: null });
      await guardarPropinaDelDia({ fecha, fudo: antes.fudo, aparte: antes.aparte, nota: antes.nota, cerrada: '' }, quien.usuario);
      await anotar({ ...quien, accion: 'Reabrió la propina del día', detalle: fecha });
      return NextResponse.json({ cerrada: null });
    }

    // La tanda se lee al llegar la petición, después de que la ventana guardó.
    const [turnos, cuentas] = await Promise.all([leerTurnos(), leerCuentas()]);
    const total = aEntero(b?.total);
    const repartido = turnos.filter((t) => t.fecha === fecha).reduce((s, t) => s + (t.propina || 0), 0);
    if (repartido > 0 && repartido !== total) {
      return NextResponse.json({ error:
        'La propina todavía se está guardando: espera el ✓ Guardado y vuelve a apretar Cerrar la propina.' }, { status: 409 });
    }
    const fudo = Math.min(aEntero(b?.fudo), total);
    const nota = String(b?.nota ?? '').trim().slice(0, 200);
    const nombre = cuentaDeSesion(cuentas, quien.usuario)?.nombre || quien.usuario;
    const marca = marcaPropina(ahoraEnChile(), nombre);
    await guardarPropinaDelDia({ fecha, fudo, aparte: total - fudo, nota, cerrada: marca }, quien.usuario);
    await anotar({ ...quien, accion: 'Cerró la propina del día',
      detalle: `${fecha} · ${pesos(total)}` + (fudo ? ` (de Fudo ${pesos(fudo)})` : '') });
    return NextResponse.json({ cerrada: { total, marca } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
