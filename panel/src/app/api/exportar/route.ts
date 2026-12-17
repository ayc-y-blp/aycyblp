import { NextResponse } from 'next/server';
import { exigir, quienEs } from '@/lib/permisos';
import { anotar } from '@/lib/datos';

export const dynamic = 'force-dynamic';

/**
 * **Descargar a Excel: el registro** (2026-12-17, lo pidió Juan Manuel).
 *
 * El archivo se arma en el navegador con lo que la pantalla ya muestra; esta
 * ruta solo **comprueba el permiso `exportar`** (gerencia, pagos y
 * administrador) y deja la descarga en la bitácora: qué pantalla, con qué
 * filtros y cuántas filas, **sin los datos**. Cero lecturas de Google (la
 * bitácora solo agrega una fila). Un rol sin permiso recibe 403 y el botón ni
 * se dibuja.
 */
export async function POST(req: Request) {
  const no = await exigir(req, 'exportar');
  if (no) return no;
  const quien = await quienEs(req);
  const b = await req.json().catch(() => ({}));
  const texto = (v: unknown, max: number) => String(v ?? '').slice(0, max);
  const filas = Math.max(0, Math.min(1_000_000, Math.round(Number(b.filas) || 0)));
  await anotar({
    usuario: quien.usuario, rol: quien.rol, rolReal: quien.rolReal,
    accion: 'Descargó a Excel',
    detalle: { pantalla: texto(b.pantalla, 60), filtros: texto(b.filtros, 200), filas, archivo: texto(b.archivo, 80) }
  });
  return NextResponse.json({ ok: true });
}
