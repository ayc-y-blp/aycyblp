import { headers } from 'next/headers';
import CotizacionesVista from '@/components/CotizacionesVista';
import { leerSesion, secretoDeSesion, cookieDe, COOKIE_SESION } from '@/lib/sesion';

export const dynamic = 'force-dynamic';

/**
 * Cotizaciones. **La vista Calendario** (2026-12-08), si la persona la eligió,
 * viaja en la sesión: así abre en ella sin esperar a los datos. Los datos
 * (`/api/presupuestos`) traen además lo de su cuenta, que manda si lo cambió
 * en otro aparato.
 */
export default async function Pagina() {
  const sesion = await leerSesion(
    cookieDe(headers().get('cookie'), COOKIE_SESION), secretoDeSesion(process.env)
  );
  return <CotizacionesVista calendario={sesion?.calendario?.includes('cotizaciones') === true}
    tablero={sesion?.calendario?.includes('tablero') === true} />;
}
