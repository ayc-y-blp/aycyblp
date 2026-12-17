/**
 * Los roles en palabras, para explicarlos **en el momento de elegirlos**
 * (2026-11-11, lo pidió el cliente: *"debo tener una explicación cuando
 * pongo este rol… va a haber más roles con distintos derechos"*).
 *
 * **Lo que cada rol puede no se escribe acá: se deduce de `PERMISOS`**, la
 * misma tabla que comprueban las rutas. Acá solo vive cómo se dice cada
 * permiso en castellano. Así la explicación no puede quedar vieja: el día
 * que un permiso cambie de manos, la lista que ve quien elige el rol cambia
 * sola. Y como `PALABRAS` es un `Record<Accion, …>`, un permiso nuevo sin
 * su frase no compila.
 *
 * Puro y sin `node:crypto`: lo importa la pantalla de cuentas.
 */
import { PERMISOS, ROL, puede, type Accion, type Rol } from './auth.ts';

/** Cómo se dice cada permiso, en el orden en que se lee la lista. */
export const PALABRAS: Record<Accion, string> = {
  ver: 'Ver el calendario y las reservas',
  reservas: 'Editar y borrar reservas',
  anotar: 'Anotar una reserva nueva directo en el calendario',
  asistencia: 'Marcar si cada reserva vino o no',
  presupuestos: 'Cotizar: crear cotizaciones, marcarlas ganadas, cancelarlas',
  verCotizacion: 'Ver el documento de una cotización y su contrato, sin editarla (desde Reservas y el día)',
  showBajoMinimo: 'Cotizar bajo el mínimo (el show ecuestre y el arriendo de un día privado o exclusivo) y aprobar condiciones especiales: más devolución, menos anticipo, más descuento',
  clientes: 'Ver y editar las fichas de clientes',
  dias: 'Agregar, abrir, cerrar y editar días del calendario',
  operarDia: 'Llevar el día: pedir más cupo, soltar reservas por cupo y avisar a los clientes',
  equipo: 'Planificar el equipo y marcar quién vino',
  extras: 'Agendar actividades extras (jinetes, pintacaritas)',
  cerrar: 'Cerrar el día',
  planilla: 'Mandar la planilla semanal al grupo',
  informe: 'Ver el informe de lo que se paga al equipo',
  estadisticas: 'Ver las estadísticas de reservas: cuántas, no-shows, plata, de dónde vienen',
  pagar: 'Registrar pagos y confirmar la plata: comprobantes, pagos anotados, descuentos, el trato de un socio y devoluciones',
  sueldos: 'Ver y editar sueldos y cuentas bancarias',
  caja: 'Cobrar lo que falta de una mesa (efectivo, transferencia o tarjeta) y llevar la caja chica: gastos con su boleta y entregar la plata',
  recibirCaja: 'Recibir la plata de la caja chica y anotar qué se hizo con ella: un depósito o una compra, con su comprobante',
  links: 'Quitar los links personales, y los links de vendedores y socios',
  enviarLink: 'Mandar su link personal a un trabajador o un colaborador: crearlo, copiarlo y renovarlo',
  puestos: 'Editar los puestos del equipo',
  corregir: 'Corregir un día ya cerrado',
  rectificar: 'Rectificar una reserva desde el lunes de su semana (personas, menús, descuento)',
  exportar: 'Descargar a Excel las bases que muestra cada pantalla (cotizaciones, clientes, reservas, informe)',
  descontar: 'Poner un descuento al anotar o editar una reserva (los estándar al tiro; otro %, por aprobar)',
  aprobar: 'Aprobar descuentos sobre el estándar',
  cupo: 'Subir el cupo de un día y aprobar los pedidos de más cupo',
  boleta: 'Marcar en el informe que llegó la boleta',
  exclusividad: 'Decidir si se libera un día para un evento exclusivo',
  vendedores: 'Ver el resumen de ventas y comisiones (el vendedor, solo el suyo)',
  agregarVendedores: 'Agregar vendedores: crear su cuenta, solo con el rol Vendedor, y sus datos de pago',
  agregarSocios: 'Agregar socios comerciales (los del vendedor quedan por confirmar)',
  asignarVendedor: 'Cambiar el vendedor de un cliente o de una cotización',
  firmas: 'Escribir la firma de quien cotiza: su cargo, su teléfono y su correo, que van al pie de la cotización',
  costos: 'Ver los costos y el margen de un evento',
  configurar: 'Cambiar precios, productos y Configuración',
  bitacora: 'Ver la bitácora de quién hizo qué',
  usuarios: 'Crear cuentas y cambiar roles',
  mantencion: 'Mantención técnica (Shopify a mano, diagnóstico, traer los datos de producción a la prueba, dejar la base en cero)',
  tareas: 'Mandar tareas a otras cuentas y contestar las que llegan'
};

/** El nombre del rol tal como se lee en pantalla. */
export const NOMBRE_ROL: Record<string, string> = {
  [ROL.admin]: 'Administrador',
  [ROL.gerencia]: 'Gerencia general',
  [ROL.operaciones]: 'Encargado de operaciones',
  [ROL.encargado]: 'Encargado de turno',
  [ROL.pagos]: 'Encargado de pagos',
  [ROL.vendedor]: 'Vendedor',
  [ROL.anfitrion]: 'Anfitrión'
};

/**
 * La línea corta que va bajo el rol elegido. Es lo único escrito a mano, y
 * por eso es una sola frase: el detalle es la lista de `resumenRol()`.
 */
export const RESUMEN_ROL: Record<string, string> = {
  [ROL.admin]: 'Puede todo, incluidas las cuentas del panel.',
  [ROL.gerencia]: 'Por ahora, lo mismo que el encargado de pagos. Sus derechos propios se definen después.',
  [ROL.operaciones]: 'Lo del encargado de turno, más abrir días, cotizar, aprobar descuentos, subir cupos, decidir los eventos exclusivos, ver el informe y recibir la caja chica. Sin pagos ni configuración.',
  [ROL.encargado]: 'El día a día: reservas, equipo y extras —con la ficha completa, sueldos, cuenta y su link personal—, cobrar las mesas con la caja chica, y cerrar y corregir el día. No agrega ni edita fechas. Sin cotizaciones, el informe, pagos ni configuración.',
  [ROL.pagos]: 'Lo del encargado de turno, más la plata y la configuración. No toca cuentas.',
  [ROL.vendedor]: 'Ve todo el calendario y cotiza; sus reservas nacen de una cotización ganada, y solo toca lo suyo.',
  [ROL.anfitrion]: 'Recibe a los clientes y anota reservas; de hoy en adelante las edita y ve su teléfono.'
};

/**
 * Qué puede y qué no un rol, en palabras, sacado de `PERMISOS`.
 *
 * El vendedor ve todo pero toca solo lo que anotó o cotizó él
 * (`puedeTocarReserva()`, `puedeTocarPresupuesto()`): eso no está en la
 * tabla, así que se dice al lado del permiso.
 */
export function resumenRol(rol: Rol): { puede: string[]; noPuede: string[] } {
  const si: string[] = [];
  const no: string[] = [];
  for (const a of Object.keys(PALABRAS) as Accion[]) {
    if (!(a in PERMISOS)) continue;
    let frase = PALABRAS[a];
    if (rol === ROL.vendedor && (a === 'reservas' || a === 'presupuestos')) {
      frase += ' — solo las suyas';
    }
    if (rol === ROL.encargado && a === 'reservas') frase += ' — las que anotó él y las de Shopify';
    (puede(rol, a) ? si : no).push(frase);
  }
  return { puede: si, noPuede: no };
}
