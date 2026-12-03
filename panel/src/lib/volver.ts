/**
 * **A dónde se entra y a dónde se vuelve** (2026-12-03, lo pidió el cliente:
 * *"mi panel debería ser… la página principal… cuando uno entra, deberías ver
 * tu panel. Pero después, para flujos que vienen de otros momentos, repensar
 * cuándo vuelvo a turnos, cuándo vuelvo a reservas, o cuándo debo terminar de
 * nuevo en mi panel"*). Eligió, con alternativas: Mi panel como la dirección
 * principal, y que *← Volver* lleve a donde se venía, con su nombre.
 *
 * Puro: lo usan la portada (`app/page.tsx`), la entrada, la página del día y
 * las pruebas.
 */
import { puedeVer, type Rol } from './auth.ts';

/**
 * **La pantalla donde cae cada cuenta al entrar**: escribir la clave, abrir el
 * panel con la sesión ya abierta, el logo, *Ver como* y pasar a la otra
 * empresa. *Mi panel* para quien lo tiene; la anfitriona, que no tiene,
 * la Recepción; y si una cuenta no tuviera ninguna de las dos, el calendario o
 * el Informe.
 */
export function pantallaDeEntrada(rol: Rol, gerencia = false): string {
  if (!rol) return '/login';
  if (puedeVer(rol, 'tareas', gerencia)) return '/tareas';
  if (puedeVer(rol, 'asistencia', gerencia)) return '/recepcion';
  if (puedeVer(rol, 'ver', gerencia)) return '/reservas';
  if (puedeVer(rol, 'informe', gerencia)) return '/informe';
  return '/tareas';
}

/** Un botón de volver: a dónde y qué dice. */
export interface Vuelta { href: string; texto: string }

/** El calendario de Reservas: la vuelta de siempre de la página de un día. */
export const AL_CALENDARIO: Vuelta = { href: '/reservas', texto: '← Calendario' };

/**
 * Las pantallas desde donde se llega a otra y a las que se vuelve con su
 * nombre. **El calendario no está**: es la vuelta por defecto, y la arma quien
 * pregunta (con la semana o el mes que se miraba).
 */
const ORIGENES: [prefijo: string, vuelta: Vuelta][] = [
  ['/tareas', { href: '/tareas', texto: '← Mi panel' }],
  ['/turnos', { href: '/turnos', texto: '← Turnos' }],
  ['/extras', { href: '/extras', texto: '← Extras' }],
  ['/equipo', { href: '/equipo', texto: '← Equipo' }],
  ['/recepcion', { href: '/recepcion', texto: '← Recepción' }],
  ['/presupuestos', { href: '/presupuestos', texto: '← Cotizaciones' }],
  ['/clientes', { href: '/clientes', texto: '← Clientes' }],
  ['/informe', { href: '/informe', texto: '← Informe' }],
  ['/caja', { href: '/caja', texto: '← Caja' }],
  ['/estadisticas', { href: '/estadisticas', texto: '← Estadísticas' }]
];

/**
 * **De dónde se llegó**, por la dirección de la página anterior
 * (`document.referrer`), solo si es del mismo panel. Devuelve la vuelta con su
 * nombre, `null` si se llegó del calendario, de afuera o escribiendo la
 * dirección (y ahí vale la de siempre), o `'misma'` si la anterior es otra
 * página de la misma clase (de un día a otro): se conserva la que ya tenía.
 *
 * Se mira solo la ruta, nunca se navega a la dirección anterior tal cual: así
 * un link de afuera no puede poner a dónde vuelve el botón.
 */
export function vueltaDesde(anterior: string, origenPropio: string, prefijoPropio: string): Vuelta | null | 'misma' {
  let u: URL;
  try { u = new URL(anterior); } catch { return null; }
  if (u.origin !== origenPropio) return null;
  const ruta = u.pathname;
  if (ruta.startsWith(prefijoPropio)) return 'misma';
  const o = ORIGENES.find(([p]) => ruta === p || ruta.startsWith(p + '/'));
  return o ? o[1] : null;
}
