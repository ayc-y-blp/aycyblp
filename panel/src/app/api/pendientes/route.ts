import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigirVer, quienEs } from '@/lib/permisos';
import { puede, ROL } from '@/lib/auth';
import { ojoDeLosDias, diasDelAviso, type TextoCambiado } from '@/lib/textoCambiado';
import { ocupaLugar } from '@/lib/ocupacion';
import { hoy } from '@/lib/fechas';
import type { Reserva } from '@/lib/tipos';
import { pendientesDeReservas, pendientesDeCotizaciones, cuentaDeCotizaciones } from '@/lib/pendientesDePantalla';
import { GET as ocupacion } from '../ocupacion/route';
import { GET as reservas } from '../reservas/route';
import { GET as fechas } from '../fechas/route';
import { GET as presupuestos } from '../presupuestos/route';

export const dynamic = 'force-dynamic';

/**
 * **Cuántos pendientes hay en Reservas y en Cotizaciones**, para los dos
 * accesos de *Mi panel* (2026-12-01, segunda etapa de *🔔 Pendientes*).
 *
 * **Es el número del botón de cada pantalla, no otra cuenta**: llama a las
 * mismas rutas que esas pantallas —con la sesión de quien pregunta, así cada
 * una recorta lo suyo por rol— y cuenta con las mismas funciones
 * (`lib/pendientesDePantalla.ts`).
 *
 * **Cuesta una sola lectura de Google.** Las cuatro rutas corren juntas y
 * dentro de esta petición (`conLecturas()` anidado comparte lo leído), así
 * que todas sus pestañas van en una tanda. Importa porque *Mi panel* es donde
 * cae todo el equipo al entrar: con una llamada por ruta habrían sido cuatro.
 *
 * Si una de las dos mitades falla, la otra responde igual: es un número de
 * apoyo, y el acceso lleva a la pantalla de todas formas.
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'tareas');
  if (no) return no;
  const quien = await quienEs(req);
  const pedir = async (ruta: string, fn: (r: Request) => Promise<Response>) => {
    const r = await fn(new Request(new URL(ruta, req.url), { headers: req.headers }));
    const d = await r.json();
    if (!r.ok || d?.error) throw new Error(d?.error ?? `respondió ${r.status}`);
    return d;
  };
  const deReservas = async () => {
    if (!puede(quien.rol, 'ver')) return null;
    const [o, r, f] = await Promise.all([pedir('/api/ocupacion', ocupacion), pedir('/api/reservas', reservas), pedir('/api/fechas', fechas)]);
    const n = pendientesDeReservas({
      hoy: hoy(),
      rol: quien.rol, reservas: r.reservas ?? [], deCotizacion: r.deCotizacion ?? {},
      cuentas: o.cuentas ?? [], acuerdos: o.acuerdos ?? [], exclusivos: o.exclusivos ?? [], condiciones: o.condiciones ?? [],
      caja: o.caja ?? [], fechasHoja: f.fechas ?? [], dias: o.ocupacion ?? [], capacidadMaxima: o.config?.capacidadMaxima ?? 0
    }).length;
    // **⚠ Ojo: condiciones especiales** (2026-12-04, `lib/textoCambiado.ts`):
    // el aviso grande de *Mi panel*, para la encargada de turno (lo eligió el
    // cliente: ella y la anfitriona, que lo ve en la Recepción). De la misma
    // respuesta de `/api/reservas`: ninguna lectura más.
    const lista = (r.reservas ?? []) as (Reserva & { textoCambiado?: TextoCambiado[] })[];
    const h = hoy();
    const ojo = quien.rol === ROL.encargado
      ? ojoDeLosDias(lista.filter((x) => diasDelAviso(h).includes(x.fecha) && ocupaLugar(x)),
          Object.fromEntries(lista.filter((x) => x.textoCambiado?.length).map((x) => [x.id, x.textoCambiado])), h, r.diasCerrados ?? [])
      : [];
    return { n, rojo: false, ojo, hoy: h };
  };
  const deCotizaciones = async () => {
    if (!puede(quien.rol, 'presupuestos')) return null;
    return cuentaDeCotizaciones(pendientesDeCotizaciones(await pedir('/api/presupuestos', presupuestos)));
  };
  const [a, b] = await Promise.allSettled([deReservas(), deCotizaciones()]);
  const deR = a.status === 'fulfilled' ? a.value : null;
  return NextResponse.json({
    reservas: deR ? { n: deR.n, rojo: deR.rojo } : null,
    ojo: deR?.ojo ?? [], hoy: deR?.hoy ?? '',
    cotizaciones: b.status === 'fulfilled' ? b.value : null
  });
});
