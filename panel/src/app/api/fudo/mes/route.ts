import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, quienEs } from '@/lib/permisos';
import { esTareaProgramada } from '@/lib/auth';
import { anotar, leerConfig } from '@/lib/datos';
import { HOJA_CONFIG } from '@/lib/config';
import { hoy } from '@/lib/fechas';
import { empresaActual, laCasa } from '@/lib/empresa';
import { fudoEncendido, ventasDelMes } from '@/lib/fudoApi';
import { hojasDelMes, mesesARehacer, esMes, nombreDelArchivo, CARPETA_INFORME, TIPO_XLSX } from '@/lib/fudoMes';
import { aXlsxLibro } from '@/lib/xlsxEscribir';
import { guardarEnCarpeta, errorDeDrive } from '@/lib/drive';

export const dynamic = 'force-dynamic';
// Un mes de Fudo con sus ítems es una respuesta grande: se le da tiempo.
export const maxDuration = 300;

/**
 * **Las ventas de Fudo del mes, en Drive** (2026-12-23, `lib/fudoMes.ts`).
 *
 * La corre Vercel cada noche (`vercel.json`): rehace `Fudo AAAA-MM.xlsx` del
 * mes en curso y, los primeros cinco días, también el del mes anterior, en la
 * carpeta *Datos para el informe* de la unidad de comprobantes. El
 * administrador la puede correr a mano (`mantencion`), con `?mes=AAAA-MM` para
 * un mes en particular; eso queda en la bitácora.
 *
 * **Una lectura de Google** (Config, para saber la unidad) y una o dos
 * llamadas a Fudo por mes. **Solo lee de Fudo**, también en producción.
 * Apagada —sin las credenciales de Fudo, o en Asados y Corderos— responde
 * `encendido: false` y no hace nada.
 */
export const GET = conLecturas([HOJA_CONFIG], async function GET(req: Request) {
  const url = new URL(req.url);
  const deVercel = esTareaProgramada(url.pathname, req.headers.get('authorization'), process.env.CRON_SECRET);
  if (!deVercel) {
    const no = await exigir(req, 'mantencion');
    if (no) return no;
  }
  if (!fudoEncendido() || empresaActual().id !== laCasa().id) {
    return NextResponse.json({ ok: true, encendido: false, motivo: 'Fudo no está conectado en esta empresa.' });
  }
  const pedido = url.searchParams.get('mes') ?? '';
  if (pedido && !esMes(pedido)) return NextResponse.json({ error: 'El mes va como AAAA-MM.' }, { status: 400 });
  const meses = pedido ? [pedido] : mesesARehacer(hoy());
  const detalle = !deVercel && url.searchParams.get('detalle') === '1';

  const cfg = await leerConfig();
  if (!cfg.driveComprobantes) {
    return NextResponse.json({ error: 'Falta la carpeta de comprobantes en Configuración.' }, { status: 400 });
  }

  const hechos: Record<string, unknown>[] = [];
  for (const mes of meses) {
    try {
      const { hojas, resumen, porVenta } = hojasDelMes(await ventasDelMes(mes) as never, mes);
      const archivo = await guardarEnCarpeta({
        unidad: cfg.driveComprobantes, carpeta: CARPETA_INFORME,
        nombre: nombreDelArchivo(mes), tipo: TIPO_XLSX, datos: aXlsxLibro(hojas)
      });
      // Con `?detalle=1`, por venta: cuántas adiciones y cuántas anuladas, para
      // compararlo con un exporte bajado de Fudo. Solo números e ids.
      hechos.push({ mes, archivo: nombreDelArchivo(mes), ...resumen, ...archivo, ...(detalle ? { porVenta } : {}) });
    } catch (e) {
      const m = String((e as Error)?.message ?? e);
      console.error('[fudo:mes]', mes, e);
      hechos.push({ mes, error: m.startsWith('Fudo') ? m : errorDeDrive(e) });
    }
  }
  const fallo = hechos.some((h) => h.error);
  console.log('[fudo:mes]', JSON.stringify(hechos.map(({ mes, ventas, adiciones, sinCategoria, sinDatos, error }) =>
    ({ mes, ventas, adiciones, sinCategoria, sinDatos, error }))));
  if (!deVercel) {
    await anotar({
      ...(await quienEs(req)),
      accion: 'Guardó las ventas de Fudo del mes',
      detalle: hechos.map((h) => h.error ? `${h.mes}: no se pudo (${h.error})` : `${h.archivo}: ${h.ventas} ventas`).join(' · ')
    });
  }
  return NextResponse.json({ ok: !fallo, encendido: true, carpeta: CARPETA_INFORME, hechos }, { status: fallo ? 502 : 200 });
});
