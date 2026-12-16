import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigirVer } from '@/lib/permisos';
import { numerosDeGerencia } from '@/lib/gerencia';
import { GET as estadisticas } from '../estadisticas/route';
import { GET as presupuestos } from '../presupuestos/route';

export const dynamic = 'force-dynamic';

/**
 * **Los números de la gerencia, para *Mi panel*** (2026-12-16, `lib/gerencia.ts`).
 *
 * **Es lo de las pantallas a las que lleva, no otra cuenta**: llama a las
 * mismas rutas —las estadísticas y las cotizaciones— con la sesión de quien
 * pregunta, así cada una recorta lo suyo por rol (la del equipo solo llega a
 * quien ve el informe), y cuenta con las mismas funciones.
 *
 * **Cuesta una sola lectura de Google**, como `/api/pendientes`: las dos rutas
 * corren juntas dentro de esta petición (`conLecturas()` anidado comparte lo
 * leído), así que sus pestañas van en una tanda. Responde solo los números:
 * ni un nombre ni un contacto.
 *
 * Lo ven quienes ven las estadísticas: operaciones, pagos, la gerencia y el
 * administrador.
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'estadisticas');
  if (no) return no;
  const pedir = async (ruta: string, fn: (r: Request) => Promise<Response>) => {
    const r = await fn(new Request(new URL(ruta, req.url), { headers: req.headers }));
    const d = await r.json();
    if (!r.ok || d?.error) throw new Error(d?.error ?? `respondió ${r.status}`);
    return d;
  };
  try {
    const [e, p] = await Promise.all([pedir('/api/estadisticas', estadisticas), pedir('/api/presupuestos', presupuestos)]);
    const numeros = numerosDeGerencia({
      hoy: e.hoy, presupuestos: p.presupuestos ?? [],
      ctx: {
        lineas: p.lineas ?? [], ganadaEl: p.ganadaEl ?? {}, condiciones: p.condiciones,
        cobros: (p.cobros ?? []).map((c: { presupuesto: string; monto: number }) => ({ presupuesto: c.presupuesto, monto: c.monto })),
        seguimiento: { seguimientoDias: p.seguimiento?.dias ?? 5, avisoEvento: p.seguimiento?.antesEvento ?? 14 }
      },
      filas: e.filas ?? [], dias: e.dias ?? [], equipo: e.equipo?.dias ?? null
    });
    return NextResponse.json(numeros, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
});
