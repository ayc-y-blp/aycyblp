/**
 * **La portada del panel es *Mi panel*** (2026-12-03, lo pidió el cliente:
 * *"mi panel debería ser la página principal… cuando uno entra, deberías ver
 * tu panel"*; eligió que la dirección principal sea Mi panel y el calendario
 * pase a `/reservas`).
 *
 * `/` no dibuja nada: manda a la pantalla de entrada de cada cuenta
 * (`pantallaDeEntrada()`). Así entrar escribiendo la clave, abrir el panel con
 * la sesión ya abierta, el logo, *Ver como* y pasar a la otra empresa caen en
 * el mismo lugar. **Un link viejo al calendario** (`/?ver=mes&en=…`,
 * `/?pendientes=1`) trae su consulta: ése va a `/reservas` con la misma.
 */
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { leerSesion, secretoDeSesion, cookieDe, COOKIE_SESION } from '@/lib/sesion';
import { pantallaDeEntrada } from '@/lib/volver';
import type { Rol } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Pagina({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const consulta = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    for (const x of Array.isArray(v) ? v : v === undefined ? [] : [v]) consulta.append(k, x);
  }
  if (consulta.toString()) redirect(`/reservas?${consulta}`);
  const sesion = await leerSesion(
    cookieDe(headers().get('cookie'), COOKIE_SESION), secretoDeSesion(process.env)
  );
  redirect(pantallaDeEntrada((sesion?.rol ?? '') as Rol, sesion?.gerencia === true));
}
