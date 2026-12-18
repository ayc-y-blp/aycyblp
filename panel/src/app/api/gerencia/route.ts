import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigirVer } from '@/lib/permisos';
import { numerosDeGerencia } from '@/lib/gerencia';
import { GET as estadisticas } from '../estadisticas/route';
import { GET as presupuestos } from '../presupuestos/route';
import { GET as informe } from '../informe/route';
import { GET as caja } from '../caja/route';
import { tableroDeGerencia } from '@/lib/tableroGerencia';
import { porPagarDe } from '@/lib/porPagar';
import { anteriorDe, rangoDe, type Modo } from '@/lib/estadisticas';
import { esFecha, type Fecha } from '@/lib/fechas';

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
  // Lo que no ve esta cuenta (el informe, la caja) queda en blanco: nunca frena los números.
  const quizas = (ruta: string, fn: (r: Request) => Promise<Response>) => pedir(ruta, fn).catch(() => null);
  try {
    const u = new URL(req.url);
    const [e, p, inf, cj] = await Promise.all([pedir('/api/estadisticas', estadisticas), pedir('/api/presupuestos', presupuestos),
      quizas('/api/informe', informe), quizas('/api/caja', caja)]);
    const ctx = {
      lineas: p.lineas ?? [], ganadaEl: p.ganadaEl ?? {}, condiciones: p.condiciones, comisiones: p.comisiones,
      cobros: (p.cobros ?? []).map((c: { presupuesto: string; monto: number }) => ({ presupuesto: c.presupuesto, monto: c.monto })),
      seguimiento: { seguimientoDias: p.seguimiento?.dias ?? 5, avisoEvento: p.seguimiento?.antesEvento ?? 14 }
    };
    const numeros = numerosDeGerencia({
      hoy: e.hoy, presupuestos: p.presupuestos ?? [], ctx,
      filas: e.filas ?? [], dias: e.dias ?? [], equipo: e.equipo?.dias ?? null
    });
    // **📊 Estadísticas** (2026-12-18, `lib/tableroGerencia.ts`): el periodo que se mira
    // (mes, semana o año, de `?modo=&ancla=`) y el anterior, para comparar.
    const modo = (['mes', 'semana', 'anio'].includes(u.searchParams.get('modo') ?? '') ? u.searchParams.get('modo') : 'mes') as 'mes' | 'semana' | 'anio';
    const ancla = (esFecha(u.searchParams.get('ancla') ?? '') ? u.searchParams.get('ancla') : e.hoy) as Fecha;
    const rango = modo === 'anio' ? { desde: `${ancla.slice(0, 4)}-01-01` as Fecha, hasta: `${ancla.slice(0, 4)}-12-31` as Fecha }
      : rangoDe(modo as Exclude<Modo, 'personalizado' | 'dia'>, ancla);
    const anterior = modo === 'anio'
      ? { desde: `${Number(ancla.slice(0, 4)) - 1}-01-01` as Fecha, hasta: `${Number(ancla.slice(0, 4)) - 1}-12-31` as Fecha }
      : anteriorDe(modo as Modo, rango);
    const pp = inf ? porPagarDe(inf, e.hoy) : null;
    const tablero = tableroDeGerencia({
      hoy: e.hoy, rango, anterior, presupuestos: p.presupuestos ?? [], ctx,
      filas: e.filas ?? [], dias: e.dias ?? [], equipo: e.equipo?.dias ?? null,
      porPagar: pp ? {
        monto: pp.equipo.monto + pp.extras.monto + pp.vendedores.monto,
        personas: pp.equipo.personas + pp.extras.personas + pp.vendedores.personas,
        atrasado: pp.equipo.atrasado || pp.extras.atrasado || pp.vendedores.atrasado,
        diasSinCerrar: pp.diasSinCerrar ?? []
      } : null,
      cajaChica: cj?.saldos?.enCaja ?? null,
      cobros: p.cobros ?? []
    });
    return NextResponse.json({ ...numeros, tablero, modo }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
});
