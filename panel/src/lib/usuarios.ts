/**
 * Las cuentas del panel: quién entra, con qué nombre y con qué rol.
 *
 * Nacieron el 2026-10-21 porque la bitácora las necesitaba: con una clave
 * compartida por rol, el registro solo podía decir "lo hizo un encargado",
 * y eso no sirve para rastrear quién tocó un monto.
 *
 * **Este archivo usa `node:crypto` y por eso NO lo puede importar el
 * middleware**, que corre en Edge. La división es a propósito y vale la pena
 * tenerla presente al tocar imports: verificar una contraseña ocurre una vez,
 * al entrar, en una ruta normal; leer la sesión ocurre en cada petición,
 * también en el middleware, y eso vive en `sesion.ts` con WebCrypto.
 */
import { CASA, columnaDelRol, empresasDe, type FichaEmpresa } from './empresas.ts';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { normalizar } from './columnas.ts';
import { ROL, ROLES_DE_CUENTA, esRolDeCuenta, LARGO_MINIMO_CLAVE,
         ENCARGADO_COMPARTIDO, type Rol } from './auth.ts';
// Se vuelven a exportar para que quien trabaje con cuentas los encuentre
// acá, aunque vivan en auth.ts por el bundle del navegador.
export { ROLES_DE_CUENTA, esRolDeCuenta, LARGO_MINIMO_CLAVE, ENCARGADO_COMPARTIDO };
import { esSi } from './equipo.ts';
// Los avisos que se cierran para siempre viven en `avisos.ts` (puro, para la
// cookie de sesión); se vuelven a exportar acá por quien trabaje con cuentas.
import { soloAvisosConocidos, type AvisoCerrable } from './avisos.ts';
import { soloPantallasConocidas, type PantallaCalendario } from './vistaCalendario.ts';
export { AVISOS_CERRABLES, esAvisoCerrable, soloAvisosConocidos, type AvisoCerrable } from './avisos.ts';

export const HOJA_USUARIOS = 'Usuarios';

export const COL_USUARIOS = {
  nombre: 'Nombre',
  usuario: 'Usuario',
  rol: 'Rol',
  activo: 'Activo',
  clave: 'Clave (huella)',
  /** Ver ↓ `gerencia`. Va al final: una planilla vieja se lee igual. */
  gerencia: 'Vista gerencia',
  /** Ver ↓ `avisosLeidos`. También al final, después de `gerencia`. */
  avisos: 'Avisos leídos',
  /** Ver ↓ `cargo`. Se lee por su nombre y se escribe solo si alguien lo tiene. */
  cargo: 'Cargo',
  /** Ver ↓ `correo`. Igual que `cargo`. */
  correo: 'Correo',
  /** Su teléfono para la firma de la cotización (2026-12-01). Igual que `cargo`. */
  telefono: 'Teléfono',
  /** Ver ↓ `calendario`. Al final, por su nombre, y solo si alguien la eligió. */
  calendario: 'Vista calendario'
} as const;

export interface Usuario {
  /** Cómo se llama la persona. Es lo que sale en la bitácora. */
  nombre: string;
  /** Con qué escribe al entrar. Sin espacios y sin distinguir mayúsculas. */
  usuario: string;
  rol: Rol;
  activo: boolean;
  /**
   * La huella de su contraseña, nunca la contraseña.
   *
   * En blanco significa **sin contraseña puesta todavía**, y alguien así no
   * puede entrar: `claveCalza()` rechaza el vacío. Es el estado de una
   * cuenta recién creada a la que aún no le asignaron clave.
   */
  huella: string;
  /**
   * **Vista gerencia** (2026-11-11, idea del cliente): un agregado a la
   * cuenta, no un rol. Quien la tiene **ve** todo el panel —calendario,
   * reservas, informe, bitácora, cotizaciones, equipo con sus sueldos,
   * configuración— y **edita solo lo de su rol**. Ver `puedeVer()`.
   */
  gerencia: boolean;
  /**
   * **Los avisos que la persona cerró con *No mostrar más*** (2026-11-13, lo
   * pidió el cliente: una ✕ *"que realmente funciona… ok, lo he leído y
   * ahora no me lo muestras más"*). Van en la cuenta y no en el navegador,
   * así que no vuelven en el teléfono, en otro computador ni al borrar los
   * datos del navegador. Una lista de claves (`AVISOS_CERRABLES`), separadas
   * por coma en la celda.
   */
  avisosLeidos: AvisoCerrable[];
  /**
   * **Su rol en las otras empresas** (2026-11-23, Fase 5), por el id de cada
   * una. La lista de cuentas es una sola y vive en la planilla de la casa;
   * `rol` es el de la casa, y acá va, por ejemplo, `{ 'asados-y-corderos':
   * 'vendedor' }`. **Sin rol en una empresa, la cuenta no entra a su
   * dirección.** Cada una es una columna al final, `Rol <nombre>`.
   */
  roles?: Record<string, Rol>;
  /**
   * **Su cargo, como va al pie de la cotización** (2026-11-30, lo pidió el
   * cliente: *"un campo público para demostrar el rol de la persona que está
   * cotizando… Cristóbal no es vendedor, sino… gerente de operaciones… que sea
   * un campo libre"*). Texto libre; en blanco, sale el nombre de su rol.
   */
  cargo?: string;
  /** **Su correo para el pie de la cotización** (2026-11-30). En blanco, el general. */
  correo?: string;
  /** **Su teléfono en la firma de la cotización** (2026-12-01). En blanco, no sale. */
  telefono?: string;
  /**
   * **Dónde prefiere ver los días como calendario** (2026-12-08, lo eligió el
   * cliente: *"en su cuenta"*): `reservas`, `cotizaciones`, las dos o
   * ninguna. En blanco, la vista de siempre. Ver `lib/vistaCalendario.ts`.
   */
  calendario?: PantallaCalendario[];
}


/* ---------- La huella de la contraseña ---------- */

/**
 * `scrypt`, no un HMAC ni un SHA pelado.
 *
 * La diferencia importa porque **la huella vive en la planilla**, y quien la
 * abra la va a ver. Con un SHA, una lista de contraseñas comunes la rompe en
 * segundos. `scrypt` está hecho para que cada intento cueste memoria y
 * tiempo, así que probar un diccionario entero deja de ser gratis.
 *
 * El costo a asumir: verificar una contraseña tarda decenas de milisegundos.
 * Es aceptable porque **ocurre una sola vez, al entrar** — después manda la
 * cookie de sesión, que se verifica con una firma barata.
 */
const LARGO = 32;

export function hashDeClave(clave: string, sal = randomBytes(16).toString('hex')): string {
  const derivada = scryptSync(String(clave), sal, LARGO).toString('hex');
  return `scrypt$${sal}$${derivada}`;
}

/**
 * Si una contraseña corresponde a una huella.
 *
 * **El vacío nunca calza**, ni la contraseña vacía ni la huella vacía. Una
 * cuenta sin clave puesta no es una cuenta que se abre con nada: es una
 * cuenta que todavía no se puede usar.
 */
export function claveCalza(clave: string, huella: string): boolean {
  const texto = String(clave ?? '');
  const guardada = String(huella ?? '').trim();
  if (!texto || !guardada) return false;

  const partes = guardada.split('$');
  if (partes.length !== 3 || partes[0] !== 'scrypt') return false;
  const [, sal, esperada] = partes;
  if (!sal || !esperada) return false;

  try {
    const derivada = scryptSync(texto, sal, LARGO);
    const contra = Buffer.from(esperada, 'hex');
    // Largos distintos revientan timingSafeEqual, así que se descartan antes.
    if (contra.length !== derivada.length) return false;
    return timingSafeEqual(derivada, contra);
  } catch {
    return false;
  }
}

/* ---------- La pestaña ---------- */

/** Las otras empresas y en qué columna está el rol de cada una (-1: no está). */
function columnasDeRoles(encabezado: string[] | undefined, otras: readonly FichaEmpresa[]) {
  const titulos = (encabezado ?? []).map((t) => normalizar(String(t ?? '')));
  return otras.map((e) => ({ id: e.id, col: titulos.indexOf(normalizar(columnaDelRol(e))) }));
}

/** Las empresas que no son la casa: las que pueden tener una columna de rol. */
export const OTRAS_EMPRESAS: readonly FichaEmpresa[] = empresasDe({}).filter((e) => e.id !== CASA);

export function leerUsuariosDe(filas: string[][]): Usuario[] {
  const salida: Usuario[] = [];
  const deRoles = columnasDeRoles(filas[0], OTRAS_EMPRESAS);
  const titulos = (filas[0] ?? []).map((t) => normalizar(String(t ?? '')));
  const colCargo = titulos.indexOf(normalizar(COL_USUARIOS.cargo));
  const colCorreo = titulos.indexOf(normalizar(COL_USUARIOS.correo));
  const colTelefono = titulos.indexOf(normalizar(COL_USUARIOS.telefono));
  const colCalendario = titulos.indexOf(normalizar(COL_USUARIOS.calendario));
  const vistos = new Set<string>();
  for (let i = 1; i < filas.length; i++) {
    const usuario = String(filas[i]?.[1] ?? '').trim();
    if (!usuario || vistos.has(normalizar(usuario))) continue;
    vistos.add(normalizar(usuario));
    const rol = normalizar(String(filas[i]?.[2] ?? ''));
    salida.push({
      nombre: String(filas[i]?.[0] ?? '').trim() || usuario,
      usuario,
      // Un rol que no se reconoce cae a encargado, NO a administrador: un
      // error de tecleo en esa celda no puede repartir permisos de más.
      rol: esRolDeCuenta(rol) ? (rol as Rol) : ROL.encargado,
      activo: esSi(filas[i]?.[3]),
      huella: String(filas[i]?.[4] ?? '').trim(),
      // En blanco es NO, al revés que `Activo`: ver más es un permiso que
      // se da a propósito, no uno que se tiene por defecto.
      gerencia: String(filas[i]?.[5] ?? '').trim() !== '' && esSi(filas[i]?.[5]),
      avisosLeidos: soloAvisosConocidos(filas[i]?.[6]),
      ...(colCargo > -1 && String(filas[i]?.[colCargo] ?? '').trim()
        ? { cargo: String(filas[i][colCargo]).trim() } : {}),
      ...(colCorreo > -1 && String(filas[i]?.[colCorreo] ?? '').trim()
        ? { correo: String(filas[i][colCorreo]).trim() } : {}),
      ...(colTelefono > -1 && String(filas[i]?.[colTelefono] ?? '').trim()
        ? { telefono: String(filas[i][colTelefono]).trim() } : {}),
      ...(colCalendario > -1 && soloPantallasConocidas(filas[i]?.[colCalendario]).length
        ? { calendario: soloPantallasConocidas(filas[i][colCalendario]) } : {}),
      ...rolesDe(filas[i], deRoles)
    });
  }
  return salida;
}

function rolesDe(fila: string[] | undefined, deRoles: { id: string; col: number }[]) {
  const roles: Record<string, Rol> = {};
  for (const { id, col } of deRoles) {
    // Un rol que no se reconoce **no da acceso**: al revés que en la casa,
    // donde cae a encargado, acá en blanco o mal escrito es *no entra*.
    const r = col === -1 ? '' : normalizar(String(fila?.[col] ?? ''));
    if (esRolDeCuenta(r)) roles[id] = r as Rol;
  }
  return Object.keys(roles).length ? { roles } : {};
}

/**
 * La columna del rol de otra empresa **se escribe solo si alguien tiene un
 * rol ahí**: mientras nadie lo tenga, la pestaña queda como siempre.
 */
export function aFilasUsuarios(lista: Usuario[]): string[][] {
  const conRol = OTRAS_EMPRESAS.filter((e) => lista.some((u) => u.roles?.[e.id]));
  // El cargo y el correo del pie de la cotización (2026-11-30), al final y
  // solo si alguien los tiene: mientras tanto la pestaña queda como siempre.
  const conPie = lista.some((u) => u.cargo || u.correo || u.telefono);
  // La vista calendario (2026-12-08), también al final y solo si alguien la eligió.
  const conCal = lista.some((u) => u.calendario?.length);
  return [
    [COL_USUARIOS.nombre, COL_USUARIOS.usuario, COL_USUARIOS.rol,
     COL_USUARIOS.activo, COL_USUARIOS.clave, COL_USUARIOS.gerencia, COL_USUARIOS.avisos,
     ...conRol.map(columnaDelRol), ...(conPie ? [COL_USUARIOS.cargo, COL_USUARIOS.correo, COL_USUARIOS.telefono] : []),
     ...(conCal ? [COL_USUARIOS.calendario] : [])],
    ...lista.map((u) => [u.nombre, u.usuario, u.rol, u.activo ? 'Sí' : 'No', u.huella,
                         u.gerencia ? 'Sí' : 'No', (u.avisosLeidos ?? []).join(', '),
                         ...conRol.map((e) => u.roles?.[e.id] ?? ''),
                         ...(conPie ? [u.cargo ?? '', u.correo ?? '', u.telefono ?? ''] : []),
                         ...(conCal ? [(u.calendario ?? []).join(', ')] : [])])
  ];
}

/**
 * **La lista como se ve desde una empresa.** En la casa, tal cual. En otra,
 * solo quienes tienen rol ahí, y con ese rol: así todo lo que pregunta *¿qué
 * rol tiene esta cuenta?* —entrar, la lista de vendedores, a quién se le
 * puede pasar un cliente— contesta por la empresa en la que se está, sin
 * saber que hay dos.
 *
 * **Esta vista no se guarda nunca**: le faltan las cuentas de la casa.
 * Guardar se hace sobre la lista entera (`leerCuentas()`).
 */
export function vistaDeEmpresa(lista: Usuario[], empresa: string): Usuario[] {
  if (empresa === CASA) return lista;
  return lista.filter((u) => u.roles?.[empresa]).map((u) => ({ ...u, rol: u.roles![empresa] }));
}

/**
 * La cuenta que corresponde a un nombre de usuario, si puede entrar.
 *
 * **Una cuenta desactivada no se encuentra.** Es la forma de echar a alguien
 * sin borrar su historia: sus líneas de la bitácora siguen diciendo quién
 * fue, y la puerta queda cerrada.
 *
 * El nombre de usuario no distingue mayúsculas ni tildes, igual que el resto
 * del panel. La contraseña sí: es una credencial.
 */
export function buscarUsuario(lista: Usuario[], usuario: unknown): Usuario | undefined {
  const buscado = normalizar(String(usuario ?? ''));
  if (!buscado) return undefined;
  return lista.find((u) => u.activo && normalizar(u.usuario) === buscado);
}

/**
 * **La cuenta de quien tiene la sesión.** La sesión guarda **el nombre** de
 * la persona (*"Ana Pérez"*, ver `identificar()` en `/api/sesion`), no su
 * nombre de usuario: buscarla solo por usuario no la encuentra. Se prueba
 * primero por nombre y después por usuario, sin mayúsculas ni tildes.
 *
 * Lo cazó el cliente el 2026-11-13: el aviso de Cotizaciones se cerraba
 * solo en su navegador porque la ruta no encontraba su cuenta.
 */
export function cuentaDeSesion(lista: Usuario[], quien: string): Usuario | undefined {
  const x = normalizar(quien);
  if (!x) return undefined;
  return lista.find((u) => normalizar(u.nombre) === x) ?? lista.find((u) => normalizar(u.usuario) === x);
}

/**
 * **El rol de una cuenta en una empresa**, o vacío si no entra ahí. En la
 * casa es su rol de siempre; en otra, el de su columna.
 */
export function rolEn(u: Usuario, empresa: string): Rol | '' {
  return empresa === CASA ? u.rol : (u.roles?.[empresa] ?? '');
}

/** A qué otras empresas, de las encendidas, puede pasar una cuenta estando en `aca`. */
export function otrasDe(u: Usuario, aca: string, encendidas: readonly string[]): string[] {
  return encendidas.filter((id) => id !== aca && !!rolEn(u, id));
}
