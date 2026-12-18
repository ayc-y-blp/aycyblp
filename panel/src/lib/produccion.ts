/**
 * **Dejar la base en cero para el paso a producción** (2026-11-18, lo pidió
 * el cliente: *"resetear todo a cero menos los trabajadores, el equipo que
 * ya se ingresó, porque eso viene del mundo real"*). Lo que se vacía y lo
 * que se conserva lo decidió el cliente el mismo día, sobre la propuesta.
 *
 * - **Se vacía** lo que fueron pruebas: reservas (con sus eventos en Google
 *   Calendar), cotizaciones, clientes, cobros, turnos, ajustes fuera de
 *   turno, cierres, actividades agendadas, pagos, boletas, días abiertos y la
 *   bitácora. Los encabezados quedan: la planilla sigue sirviendo.
 * - **Se conserva** lo del mundo real y lo que es configuración: el equipo
 *   —trabajadores y puestos—, las cuentas, la configuración, los productos
 *   con sus precios, las fichas de los extras y de los vendedores y socios,
 *   y los comentarios.
 *
 * Es una lista fija a propósito: elegir pestaña por pestaña en una pantalla
 * sería una forma de borrar el equipo por un toque de más.
 *
 * **Una pestaña nueva tiene que estar en una de las dos listas** (2026-11-21).
 * `Ajustes sueltos` nació tres días después de esta lista y nadie la sumó:
 * la base habría quedado "en cero" con los ajustes de prueba vivos en el
 * informe de cada trabajador. Lo encontró la revisión que pidió el cliente
 * antes de apretar el botón. Ahora hay una prueba que recorre todas las
 * pestañas del panel (`HOJA_…`) y falla si una no está acá ni en
 * `FUERA_DE_LA_PLANILLA`.
 *
 * Puro: lo usan la ruta y las pruebas. **No lo importa la pantalla**: trae
 * `usuarios.ts`, que usa `node:crypto`; la pantalla recibe las listas de la
 * ruta.
 */
import { HOJA_RESERVAS, HOJA_FECHAS } from './columnas.ts';
import { HOJA_PRESUPUESTOS, HOJA_LINEAS } from './presupuestos.ts';
import { HOJA_CLIENTES } from './clientes.ts';
import { HOJA_COBROS } from './cobros.ts';
import { HOJA_PUESTOS, HOJA_TRABAJADORES, HOJA_TURNOS, HOJA_AJUSTES_SUELTOS } from './equipo.ts';
import { HOJA_NOTAS } from './notas.ts';
import { HOJA_TAREAS } from './tareas.ts';
import { HOJA_COMENTARIOS } from './comentarios.ts';
import { HOJA_CIERRES } from './cierres.ts';
import { HOJA_PROPINAS } from './propinas.ts';
import { HOJA_ACTIVIDADES, HOJA_COLABORADORES } from './extras.ts';
import { HOJA_PAGOS, HOJA_BOLETAS } from './remuneraciones.ts';
import { HOJA_BITACORA } from './bitacora.ts';
import { HOJA_USUARIOS } from './usuarios.ts';
import { HOJA_CONFIG } from './config.ts';
import { HOJA_MENUS } from './menus.ts';
import { HOJA_PROMOCIONES } from './promociones.ts';
import { HOJA_OTRAS_EMPRESAS } from './otrasEmpresas.ts';
import { HOJA_VENDEDORES } from './vendedores.ts';
import { HOJA_CAJA } from './caja.ts';

/**
 * `con`: se vacía junto con otra y **no ocupa su propia línea en la ventana**
 * (2026-12-01): la lista ya no admite otra fila en 1280×650, y la propina de
 * cada día es parte de los turnos. Sus filas se suman a las de esa otra.
 */
export interface PestanaProduccion { hoja: string; que: string; con?: string }

/** Lo que se vacía, en el orden en que se lee en la pantalla. */
export const SE_VACIAN: PestanaProduccion[] = [
  { hoja: HOJA_RESERVAS, que: 'Reservas, y sus eventos en Google Calendar' },
  { hoja: HOJA_PRESUPUESTOS, que: 'Cotizaciones' },
  { hoja: HOJA_LINEAS, que: 'Productos de las cotizaciones' },
  { hoja: HOJA_CLIENTES, que: 'Clientes' },
  // Las notas del vendedor (2026-11-23): son de las cotizaciones y los clientes que se borran.
  { hoja: HOJA_NOTAS, que: 'Notas de los vendedores' },
  { hoja: HOJA_COBROS, que: 'Pagos de los clientes' },
  { hoja: HOJA_TURNOS, que: 'Turnos y sus propinas' },
  { hoja: HOJA_AJUSTES_SUELTOS, que: 'Ajustes fuera de turno' },
  { hoja: HOJA_CIERRES, que: 'Días cerrados' },
  // De dónde salió la propina de cada día (2026-12-01): es de los turnos que se borran.
  { hoja: HOJA_PROPINAS, que: 'Propinas de cada día (de Fudo y aparte)', con: HOJA_TURNOS },
  { hoja: HOJA_ACTIVIDADES, que: 'Actividades extras agendadas' },
  { hoja: HOJA_PAGOS, que: 'Pagos al equipo, extras y vendedores' },
  { hoja: HOJA_BOLETAS, que: 'Boletas' },
  { hoja: HOJA_FECHAS, que: 'Días abiertos y sus cupos' },
  { hoja: HOJA_BITACORA, que: 'Bitácora' },
  // La caja chica (2026-11-23): sus movimientos son de las reservas y los días que se borran.
  { hoja: HOJA_CAJA, que: 'Caja chica' }
];

/** Lo que se conserva. Los comentarios viven en otra planilla y no se tocan. */
export const SE_CONSERVAN: PestanaProduccion[] = [
  // Las tareas internas (2026-11-26): son lo que el equipo se pide entre sí, no
  // datos de prueba; y la base en cero de producción ya se hizo (22-11-2026).
  { hoja: HOJA_TAREAS, que: 'Tareas internas' },
  // Los comentarios del equipo (2026-11-26): pasaron de *Gran Testeo* a esta
  // planilla. Son lo que el equipo pide y avisa, no datos de prueba.
  { hoja: HOJA_COMENTARIOS, que: 'Comentarios del equipo' },
  { hoja: HOJA_TRABAJADORES, que: 'Trabajadores' },
  { hoja: HOJA_PUESTOS, que: 'Puestos' },
  { hoja: HOJA_USUARIOS, que: 'Cuentas' },
  { hoja: HOJA_CONFIG, que: 'Configuración' },
  { hoja: HOJA_MENUS, que: 'Productos y precios' },
  { hoja: HOJA_PROMOCIONES, que: 'Promociones' },
  // Las otras empresas (2026-11-24): son configuración, como los productos.
  { hoja: HOJA_OTRAS_EMPRESAS, que: 'Otras empresas' },
  { hoja: HOJA_COLABORADORES, que: 'Fichas de los extras' },
  { hoja: HOJA_VENDEDORES, que: 'Fichas de vendedores y socios' }
];

/**
 * Pestañas del panel que no están en la planilla de la empresa, y por eso en
 * ninguna de las dos listas. Desde el 2026-11-26 ninguna: los comentarios,
 * que vivían en *Gran Testeo*, pasaron a la planilla del panel.
 */
export const FUERA_DE_LA_PLANILLA: string[] = [];

/**
 * **Pestañas de paso** (2026-11-21): las que se suben para importar del CRM
 * y del sitio viejo (`lib/importar.ts`). No son datos del panel: no se
 * vacían ni se "conservan"; quien importa las borra a mano cuando termina.
 */
export const DE_PASO: string[] = ['Importar clientes', 'Importar cotizaciones', 'Importar reservas'];

/**
 * **Pestañas propias de cada planilla** (2026-12-18): los avisos al celular
 * —las suscripciones de cada aparato y las llaves que firman los avisos—.
 * No se vacían con la base en cero (borrarlas haría que todos tengan que
 * volver a activar los avisos) y **no se copian** con *Traer los datos de
 * producción*: copiadas, la versión de prueba le mandaría avisos a los
 * teléfonos de producción.
 */
export const PROPIAS_DE_CADA_PLANILLA: string[] = ['Avisos al celular', 'Llaves de avisos', 'Avisos configurados'];

/**
 * **En qué versión del panel se está por borrar**, dicho en la ventana: la
 * de prueba de un PR está conectada a la copia *Pruebas*; producción, a la
 * planilla real. Sale de `VERCEL_ENV`. En un computador no viene nada.
 */
export function entornoDe(vercelEnv: string | undefined): 'produccion' | 'prueba' | '' {
  const v = String(vercelEnv ?? '').trim().toLowerCase();
  return v === 'production' ? 'produccion' : v === 'preview' ? 'prueba' : '';
}

/** Lo que hay que escribir para que se borre. */
export const PALABRA_PARA_BORRAR = 'BORRAR';

/**
 * **Si se puede seguir**: hay que haber dicho que se hizo la copia de la
 * planilla y escribir la palabra. Las dos las comprueba el servidor.
 */
export function confirmado(cuerpo: unknown): boolean {
  const c = (cuerpo ?? {}) as Record<string, unknown>;
  return c.copia === true && String(c.palabra ?? '').trim().toUpperCase() === PALABRA_PARA_BORRAR;
}

/** Cuántas filas de datos tiene una pestaña leída: sin el encabezado ni las filas vacías. */
export function filasConDatos(filas: string[][]): number {
  return filas.slice(1).filter((f) => f.some((c) => String(c ?? '').trim())).length;
}

/**
 * **A qué tienda está conectado el panel**, para decirlo antes de borrar: si
 * sigue en la de desarrollo, la revisión diaria con Shopify vuelve a traer
 * sus pedidos de prueba.
 */
export function tiendaDe(dominio: string | undefined): { dominio: string; desarrollo: boolean } {
  const d = String(dominio ?? '').trim();
  return { dominio: d, desarrollo: !d || /development|dev\b|-dev\.|desarrollo/i.test(d) };
}

/** La línea de la bitácora: qué se vació y cuántas filas. */
export function detalleDeLaLimpieza(cuantas: Record<string, number>, eventos: number): string {
  const partes = SE_VACIAN.filter((p) => cuantas[p.hoja] > 0).map((p) => `${p.hoja} ${cuantas[p.hoja]}`);
  return (partes.length ? partes.join(' · ') : 'no había nada que borrar')
    + (eventos ? ` · ${eventos} eventos de Calendar` : '');
}

/**
 * **Los eventos de Google Calendar que hay que borrar**: los de las reservas
 * de Shopify, que son las únicas que el panel escribe allá (el webhook y la
 * revisión diaria). Su id es el número del pedido; las anotadas a mano y las
 * de una cotización no tienen evento. Sin repetir.
 */
export function idsConEvento(ids: string[]): string[] {
  return [...new Set(ids.map((i) => String(i ?? '').trim()).filter((i) => /^\d+$/.test(i)))];
}
