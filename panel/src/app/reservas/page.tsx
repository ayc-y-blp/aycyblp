/**
 * El calendario de Reservas. Hasta el 2026-12-03 era la portada (`/`); desde
 * ese día la portada es *Mi panel*, y `/` lleva acá solo con una consulta
 * vieja (`/?ver=mes…`). Ver `app/page.tsx`.
 *
 * **El rol y el nombre de la cuenta se derivan acá, en el servidor**, y
 * bajan como props. No son la protección —ésa está en cada ruta— pero sin
 * ellos la pantalla no puede dejar de ofrecer lo que la cuenta no puede
 * hacer, y un botón que siempre responde 403 se lee como un error del panel.
 *
 * Acá basta el rol: el calendario no tiene botones por reserva. El nombre
 * de la cuenta sí hace falta en la página de un día, que es donde se edita
 * y se borra una (ver `puedeTocarReserva()`).
 */
import { headers } from 'next/headers';
import CalendarView from '@/components/CalendarView';
import { leerSesion, secretoDeSesion, cookieDe, COOKIE_SESION } from '@/lib/sesion';

export const dynamic = 'force-dynamic';

export default async function Pagina() {
  const sesion = await leerSesion(
    cookieDe(headers().get('cookie'), COOKIE_SESION), secretoDeSesion(process.env)
  );
  // La vista Calendario (2026-12-08), si la persona la eligió: viaja en la sesión.
  return <CalendarView rol={sesion?.rol ?? ''} usuario={sesion?.usuario ?? ''}
    gerencia={sesion?.gerencia === true} calendario={sesion?.calendario?.includes('reservas') === true} />;
}
