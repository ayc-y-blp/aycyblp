import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { esTareaProgramada } from '@/lib/auth';
import { exigir, quienEs } from '@/lib/permisos';
import {
  leerTurnos, leerExtras, leerTrabajadores, leerColaboradores, leerFechas, leerConfig, leerBoletas,
  leerAjustesSueltos, leerCierres, anotar
} from '@/lib/datos';
import { HOJA_TRABAJADORES, HOJA_TURNOS, HOJA_AJUSTES_SUELTOS, comoTurno, esContratado } from '@/lib/equipo';
import { HOJA_COLABORADORES, HOJA_ACTIVIDADES } from '@/lib/extras';
import { HOJA_FECHAS, normalizar } from '@/lib/columnas';
import { HOJA_CONFIG } from '@/lib/config';
import { HOJA_BOLETAS } from '@/lib/remuneraciones';
import { HOJA_CIERRES, cerradoEn } from '@/lib/cierres';
import { hoy, sumarDias } from '@/lib/fechas';
import { HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS } from '@/lib/avisosCelular';
import { HOJA_AVISOS_CONFIG, armarAviso, ajusteDe, type ClaveAviso } from '@/lib/tiposAviso';
import { avisosDeTurno, avisosDeBoleta, type AvisoProgramado } from '@/lib/avisosProgramados';
import { avisarA, leerAjustesAvisos } from '@/lib/avisosCelularEnvio';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * **Los avisos al celular que salen solos** (2026-12-18, `lib/avisosProgramados.ts`).
 * Corre todos los días a las 18:00 de Chile por `vercel.json`, con
 * `CRON_SECRET`: *📅 Mañana trabajas* a quien tiene turno o actividad mañana,
 * y el día del mes elegido en Configuración, *🧾 Emite tu boleta* a quien le
 * falta la del mes anterior. El administrador la puede correr a mano
 * (`mantencion`), con `?que=turno` o `?que=boleta` para forzar uno.
 *
 * Lecturas de Google: una tanda.
 */
export const GET = conLecturas([HOJA_TURNOS, HOJA_ACTIVIDADES, HOJA_TRABAJADORES, HOJA_COLABORADORES, HOJA_FECHAS,
  HOJA_CONFIG, HOJA_BOLETAS, HOJA_AJUSTES_SUELTOS, HOJA_CIERRES, HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS, HOJA_AVISOS_CONFIG],
async function GET(req: Request) {
  const url = new URL(req.url);
  const deVercel = esTareaProgramada(url.pathname, req.headers.get('authorization'), process.env.CRON_SECRET);
  if (!deVercel) {
    const no = await exigir(req, 'mantencion');
    if (no) return no;
  }
  try {
    const forzar = url.searchParams.get('que') ?? '';
    const ahora = hoy();
    const ajustes = await leerAjustesAvisos();
    const [turnos, extras, gente, colaboradores, fechas, cfg, boletas, sueltos, cierres] = await Promise.all([
      leerTurnos(), leerExtras(), leerTrabajadores(), leerColaboradores(), leerFechas().catch(() => []), leerConfig(),
      leerBoletas().catch(() => []), leerAjustesSueltos().catch(() => []), leerCierres().catch(() => [])
    ]);
    const activos = <T extends { nombre: string; activo: boolean }>(l: T[]) => l.filter((x) => x.activo && x.nombre);
    const mandar = async (clave: ClaveAviso, avisos: AvisoProgramado[]) => {
      let n = 0;
      for (const a of avisos) {
        n += (await avisarA(a.destinos, armarAviso(ajustes, clave, a.valores, { url: '/', enElLink: '', etiqueta: a.etiqueta }))) ? 1 : 0;
      }
      return { personas: avisos.length, llegaron: n };
    };
    const hecho: Record<string, { personas: number; llegaron: number }> = {};

    if ((forzar === '' || forzar === 'turno') && ajusteDe(ajustes, 'turno').encendido) {
      const manana = sumarDias(ahora, 1);
      const hora = fechas.find((f) => f.fecha === manana)?.apertura || cfg.horaApertura;
      hecho.turno = await mandar('turno', avisosDeTurno({
        hoy: ahora, turnos, extras, hora,
        equipo: activos(gente).map((x) => x.nombre), colaboradores: activos(colaboradores).map((x) => x.nombre)
      }));
    }
    const boleta = ajusteDe(ajustes, 'boleta');
    if ((forzar === 'boleta' || (forzar === '' && Number(ahora.slice(8, 10)) === boleta.dia)) && boleta.encendido) {
      const todos = [...turnos, ...sueltos.map(comoTurno)];
      hecho.boleta = await mandar('boleta', avisosDeBoleta({
        hoy: ahora, boletas, cerrado: cerradoEn(cierres),
        trabajadores: activos(gente).map((t) => ({ nombre: t.nombre, contratado: esContratado(t.modalidad),
          turnos: todos.filter((x) => normalizar(x.trabajador) === normalizar(t.nombre)) })),
        colaboradores: activos(colaboradores).map((c) => ({ nombre: c.nombre,
          extras: extras.filter((e) => normalizar(e.colaborador) === normalizar(c.nombre)) }))
      }));
    }
    const resumen = Object.entries(hecho).filter(([, v]) => v.personas)
      .map(([k, v]) => `${k === 'turno' ? 'turno de mañana' : 'boleta'}: ${v.personas} personas, llegó a ${v.llegaron}`);
    if (resumen.length) {
      const quien = deVercel ? { usuario: 'Tarea diaria', rol: 'sistema' } : await quienEs(req);
      await anotar({ ...quien, accion: 'Mandó los avisos programados', detalle: resumen.join(' · ') });
    }
    return NextResponse.json({ ok: true, ...hecho });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
