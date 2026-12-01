/**
 * **Firmas de cotización** (2026-12-01): el cargo, el teléfono y el correo de
 * cada cuenta que cotiza, que van al pie de la cotización. El permiso se
 * comprueba acá y en la ruta: escribir /firmas a mano es gratis.
 */
import { headers } from 'next/headers';
import FirmasEditor from '@/components/FirmasEditor';
import { leerSesion, secretoDeSesion, cookieDe, COOKIE_SESION } from '@/lib/sesion';
import { puedeVer, type Rol } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Pagina() {
  const sesion = await leerSesion(
    cookieDe(headers().get('cookie'), COOKIE_SESION), secretoDeSesion(process.env)
  );
  if (!puedeVer((sesion?.rol ?? '') as Rol, 'firmas', sesion?.gerencia === true)) {
    return (
      <div className="rounded border border-hueso/20 bg-panel p-4">
        <p className="font-semibold text-hueso/85">Esta parte no es tuya.</p>
        <p className="mt-1 text-[14px] text-hueso/70">
          Las firmas de cotización las escriben operaciones, quien hace los pagos, la gerencia
          general y el administrador.
        </p>
      </div>
    );
  }
  return <FirmasEditor />;
}
