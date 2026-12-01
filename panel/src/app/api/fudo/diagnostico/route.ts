import { NextResponse } from 'next/server';
import { exigirVer } from '@/lib/permisos';
import { fudoEncendido, fudoEscribe, pedirFudo } from '@/lib/fudoApi';
import { conLecturas } from '@/lib/sheets';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Lo que la API de Fudo deja leer (su especificación, `api.fu.do/v1alpha1/openapi.yml`). */
const RECURSOS = ['sales', 'items', 'payments', 'payment-methods', 'products', 'product-categories', 'tables', 'rooms',
  'customers', 'discounts', 'expenses', 'expense-categories', 'providers', 'kitchens', 'ingredients', 'users', 'roles'];

type Respuesta = { data?: { attributes?: Record<string, unknown>; relationships?: Record<string, unknown> }[]; included?: { type?: string }[] };

/**
 * **Qué deja hacer la llave de Fudo** (2026-12-01, lo pidió el cliente antes
 * de construir: *"revisa qué permisos tienes por la API de Fudo"* y *"antes de
 * poner algo en producción quiero un análisis"*).
 *
 * **Solo lee, y no devuelve datos**: por cada recurso, si responde y con qué
 * código; de los roles, sus nombres; y de la última venta, **los nombres de
 * sus campos, sin valores**, para comprobar que `leerVentas()` espera lo que
 * Fudo manda de verdad. Los permisos no son de la llave sino del usuario de
 * Fudo al que soporte la asoció: un 403 acá es un permiso que le falta a ese
 * usuario. Lo que se puede *escribir* no se prueba: habría que escribir.
 *
 * Solo el administrador (`mantencion`). Ninguna lectura de Google.
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'mantencion');
  if (no) return no;
  const base = { encendido: fudoEncendido(), entorno: process.env.VERCEL_ENV ?? 'local', escribe: fudoEscribe() };
  if (!base.encendido) return NextResponse.json({ ...base, nota: 'Faltan FUDO_API_KEY o FUDO_API_SECRET en este entorno.' });
  const recursos: Record<string, string> = {};
  let roles: string[] = [];
  let venta: Record<string, unknown> | null = null;
  for (const r of RECURSOS) {
    try {
      const j = await pedirFudo(`/${r}?page[size]=${r === 'roles' ? 50 : 1}`) as Respuesta;
      recursos[r] = `responde (${j?.data?.length ?? 0})`;
      if (r === 'roles') roles = (j?.data ?? []).map((x) => String(x.attributes?.name ?? '')).filter(Boolean);
    } catch (e) {
      recursos[r] = (e as Error).message.slice(0, 160);
    }
  }
  try {
    const j = await pedirFudo('/sales?page[size]=1&sort=-createdAt&include=table.room,payments.paymentMethod,tips,items.product') as Respuesta;
    const v = j?.data?.[0];
    venta = v ? {
      campos: Object.keys(v.attributes ?? {}).sort(),
      relaciones: Object.keys(v.relationships ?? {}).sort(),
      incluidos: [...new Set((j.included ?? []).map((x) => String(x.type)))].sort()
    } : { nota: 'No hay ninguna venta.' };
  } catch (e) {
    venta = { error: (e as Error).message.slice(0, 200) };
  }
  return NextResponse.json({ ...base, recursos, roles, venta });
});
