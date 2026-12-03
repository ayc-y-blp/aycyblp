/**
 * Las pantallas del menú, en el orden en que se muestran. Puro: lo usan el
 * menú (`Nav`), la cabecera, la ayuda por rol (`ayudaRol.ts`) y las pruebas.
 */
import type { Accion } from './auth.ts';

/** Las secciones del ☰ Menú, en su orden. */
export type SeccionMenu = 'operacion' | 'ventas' | 'registros' | 'pagos' | 'config';
export const SECCIONES_MENU: { clave: SeccionMenu; titulo: string; icono: string;
  tono: 'cielo' | 'rosa' | 'morado' | 'verde' | 'anil' }[] = [
  { clave: 'operacion', titulo: 'Operación', icono: '🍽', tono: 'cielo' },
  { clave: 'ventas', titulo: 'Ventas', icono: '🤝', tono: 'rosa' },
  { clave: 'registros', titulo: 'Registros', icono: '👥', tono: 'morado' },
  { clave: 'pagos', titulo: 'Pagos e informe', icono: '💵', tono: 'verde' },
  { clave: 'config', titulo: 'Configuración', icono: '⚙', tono: 'anil' }
];

/**
 * Cada página con el permiso que de verdad la abre.
 *
 * **Se consulta la misma tabla que usan las rutas**, no una lista aparte de
 * "esto es de administrador". Con tres roles, una segunda lista era una
 * segunda verdad: el día que alguien agregara un rol, el menú le ofrecería
 * puertas cerradas o le escondería las suyas.
 *
 * Esconder un enlace es cortesía, no seguridad: quien escriba /config a mano
 * igual recibe un 403 de la ruta, que es donde esto se decide.
 */
export const PAGINAS: {
  href: string; texto: string; accion: Accion;
  /** La llave de su explicación en `AYUDAS`: la usan el `?`, la ayuda por rol y el recorrido. */
  tema: string;
  /**
   * **No va en el menú** (2026-11-19): se entra por un botón de otra
   * pantalla. Sigue en la ayuda por rol, en *Coméntame* y en el título de la
   * pestaña del navegador.
   */
  fueraDelMenu?: true;
  /**
   * **En qué sección del ☰ Menú va** (2026-12-03, lo pidió el cliente: *"el
   * botón menú también para el computador… secciones… operación… registros…
   * pagos e informe… configuración"*). Sin sección, va aparte, al lado del
   * menú: *Mi panel*.
   */
  seccion?: SeccionMenu;
}[] = [
  // **Mi panel** (2026-11-26, `lib/tareas.ts`): las tareas y los comentarios
  // de cada cuenta. Se llamó *Tareas* hasta que el cliente pidió *"debería
  // llamarse mi panel, no tareas"*; la dirección sigue siendo /tareas.
  // **Va primero en el menú** (2026-12-01, lo pidió el cliente: *"mi panel
  // debería ser el primer botón en el menú y luego reservas y el resto"*).
  { href: '/tareas', texto: 'Mi panel', accion: 'tareas', tema: 'tareas' },
  // *Reservas* (2026-11-28, lo pidió el cliente: *"quiero que el botón calendario se llame reservas"*); la banda ya decía *Reservas*.
  { href: '/reservas', texto: 'Reservas', accion: 'ver', tema: 'calendario', seccion: 'operacion' },
  // Las estadísticas de reservas (2026-11-19): por *📊 Estadísticas* del calendario.
  { href: '/estadisticas', texto: 'Estadísticas', accion: 'estadisticas', tema: 'estadisticas', fueraDelMenu: true, seccion: 'operacion' },
  // La pantalla de la entrada, el día de apertura (2026-11-11).
  { href: '/recepcion', texto: 'Recepción', accion: 'asistencia', tema: 'recepcion', seccion: 'operacion' },
  { href: '/equipo', texto: 'Equipo', accion: 'equipo', tema: 'equipo', seccion: 'registros' },
  { href: '/turnos', texto: 'Turnos', accion: 'equipo', tema: 'turnos', seccion: 'operacion' },
  { href: '/extras', texto: 'Extras', accion: 'extras', tema: 'extras', seccion: 'operacion' },
  // La caja chica (2026-11-23, `caja.ts`): el efectivo de las mesas, los gastos y las entregas.
  { href: '/caja', texto: 'Caja', accion: 'caja', tema: 'caja', seccion: 'operacion' },
  { href: '/presupuestos', texto: 'Cotizaciones', accion: 'presupuestos', tema: 'presupuestos', seccion: 'ventas' },
  { href: '/clientes', texto: 'Clientes', accion: 'clientes', tema: 'clientes', seccion: 'ventas' },
  // Desde el 2026-11-10 es el catálogo de todo lo que se vende y se cotiza,
  // no solo los menús del sitio. La ruta sigue siendo /menus para no romper
  // enlaces, y la pestaña de la planilla sigue llamándose `Menús`.
  { href: '/menus', texto: 'Productos', accion: 'configurar', tema: 'menus', seccion: 'ventas' },
  { href: '/config', texto: 'Configuración', accion: 'configurar', tema: 'configuracion', seccion: 'config' },
  { href: '/informe', texto: 'Informe', accion: 'informe', tema: 'informe', seccion: 'pagos' },
  // El equipo de ventas (2026-11-12): el vendedor la ve como *Mi resumen*.
  { href: '/vendedores', texto: 'Vendedores', accion: 'vendedores', tema: 'vendedores', seccion: 'registros' },
  // **Firmas de cotización** (2026-12-01): el cargo, el teléfono y el correo de
  // quien cotiza. En el menú solo le sale a quien no entra a *Vendedores*
  // (operaciones): los demás lo tienen en la ficha de cada vendedor (`Nav`).
  { href: '/firmas', texto: 'Firmas', accion: 'firmas', tema: 'firmas', seccion: 'registros' },
  { href: '/usuarios', texto: 'Cuentas', accion: 'usuarios', tema: 'cuentas', seccion: 'config' },
  { href: '/bitacora', texto: 'Bitácora', accion: 'bitacora', tema: 'bitacora', seccion: 'config' }
];
