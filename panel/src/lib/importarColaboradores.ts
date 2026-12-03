/**
 * **Importar colaboradores desde un Excel** (2026-12-03).
 *
 * Lo pidió el cliente con el Excel de los jinetes del show ecuestre: *"en
 * este Excel están colaboradores con sus datos de banco… y su rol. Analiza
 * lo corto y luego preparar para importación a actividades extra"*. Eligió,
 * en preguntas con alternativas, **un importador en el panel** (con vista
 * previa y bitácora) en vez de pegar filas a mano en la planilla; que el
 * tipo de cuenta y el número queden **tal como vienen** (*vista* con el RUT
 * como número es *Cuenta vista* con ese número, no *Cuenta RUT*); y que una
 * fila sin departamento entre **sin actividad**.
 *
 * ## Qué lee
 *
 * La primera hoja del Excel que tenga una columna **Nombre**. Las demás
 * columnas se reconocen por su nombre, sin tildes, mayúsculas ni signos, y
 * con los nombres con que suelen venir (`ALIAS`): *departamento* o *rol* es
 * la actividad; *N| de cuenta* o *número de cuenta* es el número. Una columna
 * que no se reconoce se ignora.
 *
 * - **El banco** se escribe como en la lista del panel (`BANCOS`): *estado*
 *   es *BancoEstado*, *Tenpo Prepago* es *Tenpo*. Uno que no está en la
 *   lista queda como viene: el banco es texto libre.
 * - **El tipo de cuenta** es una lista cerrada (`TIPOS_CUENTA`): *vista* es
 *   *Cuenta vista*. Uno que no se reconoce queda en blanco y se avisa.
 * - **El número**, tal como viene. **El RUT**, sin puntos (`rutLimpio()`),
 *   y se avisa si su dígito no calza.
 * - **La actividad** se escribe como ya la tiene otro colaborador (*Show
 *   ecuestre*), para que el desplegable no la muestre dos veces.
 *
 * ## Qué hace con los que ya están
 *
 * Un colaborador ya está si tiene **el mismo nombre o el mismo RUT**.
 *
 * - **Sin cuenta anotada**: se le completa lo que le falta —la cuenta, y la
 *   actividad y el teléfono si estaban en blanco—. Su nombre no cambia:
 *   cambiar un nombre arrastra sus días y sus pagos, y eso se hace en su ficha.
 * - **Con la misma cuenta**: nada.
 * - **Con otra cuenta**: no se toca, y se dice. Cambiar la cuenta de alguien
 *   se hace en su ficha, mirándola.
 *
 * Una fila que repite el nombre o el RUT de otra fila del Excel no entra.
 * Así **se puede importar dos veces**: lo que ya entró no se duplica.
 *
 * **Los nuevos entran activos, sin monto habitual ni link personal**: el
 * monto es una tarifa y no se inventa; el link se crea en su ficha.
 *
 * Este archivo no toca la red: recibe filas y devuelve qué hay que escribir.
 * Lo usan la ruta `/api/mantencion/importar-colaboradores` y las pruebas.
 */
import { normalizar } from './columnas.ts';
import { telefonoNormal, correoNormal } from './contacto.ts';
import { BANCOS, TIPOS_CUENTA, rutLimpio, avisoRut, faltaParaTransferir, type Banco } from './banco.ts';
import { actividadesConocidas, type Colaborador } from './extras.ts';

/** Una columna del Excel, como clave: sin tildes, mayúsculas, espacios ni signos. */
const clave = (t: unknown) => normalizar(String(t ?? '')).replace(/[^a-z0-9]/g, '');

/** Los nombres con que puede venir cada columna, ya como `clave()`. */
export const ALIAS: Record<CampoColaborador, string[]> = {
  nombre: ['nombre', 'nombrecompleto', 'colaborador', 'jinete'],
  actividad: ['actividad', 'departamento', 'rol', 'cargo', 'area'],
  telefono: ['telefono', 'celular', 'fono', 'whatsapp', 'movil'],
  monto: ['montohabitual', 'monto'],
  titular: ['titular', 'nombredeltitular'],
  rut: ['rut', 'rutdeltitular', 'ruttitular'],
  banco: ['banco'],
  tipo: ['tipodecuenta', 'tipocuenta', 'tipo'],
  numero: ['ndecuenta', 'numerodecuenta', 'nrodecuenta', 'nodecuenta', 'numerocuenta', 'ncuenta', 'cuenta'],
  correo: ['correoparaelcomprobante', 'correo', 'email', 'mail', 'correoelectronico'],
  nota: ['notadepago', 'nota']
};
export type CampoColaborador = 'nombre' | 'actividad' | 'telefono' | 'monto' | 'titular' | 'rut' | 'banco'
  | 'tipo' | 'numero' | 'correo' | 'nota';

/** Otros nombres de un banco de la lista, como `clave()` sin la palabra *banco*. */
const OTROS_NOMBRES: Record<string, string> = {
  chile: 'Banco de Chile', edwards: 'Banco de Chile', bech: 'BancoEstado',
  scotia: 'Scotiabank', creditoeinversiones: 'Banco BCI', tapp: 'Tapp Caja Los Andes'
};

/**
 * **El banco como lo escribe el panel**: *estado* es *BancoEstado*, *Tenpo
 * Prepago* es *Tenpo*. Compara sin la palabra *banco* y acepta lo que
 * empieza con el nombre (*tenpoprepago*). Uno que no se reconoce queda como
 * vino: el banco es texto libre.
 */
export function bancoNormal(texto: string): string {
  const t = String(texto ?? '').trim();
  const k = clave(t).replace(/^banco/, '');
  if (!k) return t;
  if (OTROS_NOMBRES[k]) return OTROS_NOMBRES[k];
  for (const b of BANCOS) {
    const kb = clave(b).replace(/^banco/, '');
    if (k === kb || k.startsWith(kb)) return b;
  }
  for (const [otro, b] of Object.entries(OTROS_NOMBRES)) if (k.startsWith(otro)) return b;
  return t;
}

/**
 * **El tipo de cuenta de la lista cerrada**, o vacío si no se reconoce:
 * *vista* es *Cuenta vista*, *Cta. Corriente* es *Cuenta corriente*.
 */
export function tipoNormal(texto: string): string {
  const k = clave(texto).replace(/^(cuenta|cta)/, '');
  if (!k) return '';
  if (k === 'corriente') return 'Cuenta corriente';
  if (k === 'vista' || k === 'chequeraelectronica') return 'Cuenta vista';
  if (k === 'rut') return 'Cuenta RUT';
  if (k === 'ahorro' || k === 'deahorro' || k === 'ahorros') return 'Cuenta de ahorro';
  const exacto = (TIPOS_CUENTA as readonly string[]).find((x) => clave(x) === clave(texto));
  return exacto ?? '';
}

/** Lo que pasa con una fila. */
export type EstadoFila = 'nuevo' | 'completa' | 'igual' | 'distinta' | 'repetida';

/** Una fila del Excel en la vista previa: **sin RUT ni número de cuenta**. */
export interface FilaImportada {
  /** El número de fila en el Excel. */
  fila: number;
  nombre: string;
  actividad: string;
  banco: string;
  tipo: string;
  estado: EstadoFila;
  /** Si ya estaba con otro nombre, cómo se llama en el panel. */
  yaComo: string;
  /** Si el que ya estaba está desactivado. */
  inactivo: boolean;
  /** Lo que conviene mirar, sin datos: *el RUT no calza*, *falta número*. Sin actividad lo dice su columna. */
  avisos: string[];
}

export interface PlanColaboradores {
  filas: FilaImportada[];
  /** La lista entera como queda: la de antes, con los completados, y los nuevos al final. */
  lista: Colaborador[];
  nuevos: string[];
  completados: string[];
  /** Si el Excel no trae lo mínimo: dicho con palabras. */
  error: string;
}

const soloDigitos = (t: string) => t.replace(/\D/g, '');

/** El encabezado y el índice de cada campo, desde la primera fila de la hoja. */
function columnasDe(encabezado: string[]): Partial<Record<CampoColaborador, number>> {
  const claves = encabezado.map(clave);
  const indice: Partial<Record<CampoColaborador, number>> = {};
  // Cada columna se usa una vez: *Tipo de cuenta* no puede ser también *Cuenta*.
  const usadas = new Set<number>();
  for (const campo of Object.keys(ALIAS) as CampoColaborador[]) {
    for (const alias of ALIAS[campo]) {
      const i = claves.findIndex((c, j) => c === alias && !usadas.has(j));
      if (i >= 0) { indice[campo] = i; usadas.add(i); break; }
    }
  }
  return indice;
}

/** Si una hoja tiene la columna *Nombre*: es la que se importa. */
export const esHojaDeColaboradores = (filas: string[][]) =>
  (filas[0] ?? []).some((c) => ALIAS.nombre.includes(clave(c)));

export function planDeColaboradores(e: { filas: string[][]; colaboradores: Colaborador[] }): PlanColaboradores {
  const vacio = { filas: [], lista: e.colaboradores, nuevos: [], completados: [] };
  const col = columnasDe((e.filas[0] ?? []).map((c) => String(c ?? '')));
  if (col.nombre === undefined) return { ...vacio, error: 'El Excel no trae una columna «Nombre» en la primera fila.' };

  const lista = e.colaboradores.map((c) => ({ ...c, banco: { ...c.banco } }));
  const conocidas = actividadesConocidas(e.colaboradores);
  const filas: FilaImportada[] = [];
  const nuevos: string[] = [];
  const completados: string[] = [];
  const vistosNombre = new Set<string>();
  const vistosRut = new Set<string>();

  e.filas.slice(1).forEach((f, i) => {
    const dato = (campo: CampoColaborador) => (col[campo] === undefined ? '' : String(f[col[campo]!] ?? '').trim());
    const nombre = dato('nombre').replace(/\s+/g, ' ');
    if (!nombre) return;
    const escrita = dato('actividad');
    const actividad = conocidas.find((a) => normalizar(a) === normalizar(escrita)) ?? escrita;
    const rut = dato('rut') ? rutLimpio(dato('rut')) : '';
    const tipoEscrito = dato('tipo');
    const banco: Banco = {
      titular: dato('titular'), rut, banco: bancoNormal(dato('banco')), tipo: tipoNormal(tipoEscrito),
      numero: dato('numero'), correo: correoNormal(dato('correo')), nota: dato('nota')
    };
    const telefono = dato('telefono') ? telefonoNormal(dato('telefono')) : '';
    const monto = Math.max(0, Math.round(Number(soloDigitos(dato('monto'))) || 0));

    const avisos: string[] = [];
    if (rut && avisoRut(rut)) avisos.push('el RUT no calza');
    if (tipoEscrito && !banco.tipo) avisos.push(`tipo de cuenta «${tipoEscrito}» no reconocido`);
    const falta = faltaParaTransferir(banco);
    if (falta.length === 4) avisos.push('sin cuenta');
    else if (falta.length) avisos.push(`falta ${falta.join(', ')}`);

    const base = { fila: i + 2, nombre, actividad, banco: banco.banco, tipo: banco.tipo, yaComo: '', inactivo: false, avisos };
    const n = normalizar(nombre);
    if (vistosNombre.has(n) || (rut && vistosRut.has(rut))) {
      filas.push({ ...base, estado: 'repetida' });
      return;
    }
    vistosNombre.add(n);
    if (rut) vistosRut.add(rut);

    // Primero por el nombre; si no, por el RUT (el mismo jinete escrito de otra forma).
    const porNombre = lista.findIndex((c) => normalizar(c.nombre) === n);
    const j = porNombre >= 0 ? porNombre
      : rut ? lista.findIndex((c) => !!c.banco.rut && rutLimpio(c.banco.rut) === rut) : -1;
    if (j < 0) {
      lista.push({ nombre, actividad, telefono, activo: true, monto, banco, token: '', porConfirmar: '' });
      nuevos.push(nombre);
      filas.push({ ...base, estado: 'nuevo' });
      return;
    }
    const ya = lista[j];
    const marca = { yaComo: normalizar(ya.nombre) === n ? '' : ya.nombre, inactivo: !ya.activo };
    if (!ya.banco.numero && banco.numero) {
      // Se completa lo que estaba en blanco; lo escrito en su ficha manda.
      const b = ya.banco;
      lista[j] = {
        ...ya,
        actividad: ya.actividad || actividad,
        telefono: ya.telefono || telefono,
        banco: {
          titular: b.titular || banco.titular, rut: b.rut || banco.rut, banco: b.banco || banco.banco,
          tipo: b.tipo || banco.tipo, numero: banco.numero, correo: b.correo || banco.correo, nota: b.nota || banco.nota
        }
      };
      completados.push(ya.nombre);
      filas.push({ ...base, ...marca, estado: 'completa' });
      return;
    }
    // Sin número en el Excel no hay cuenta que comparar: queda como está.
    const misma = !banco.numero || soloDigitos(ya.banco.numero) === soloDigitos(banco.numero);
    filas.push({ ...base, ...marca, estado: misma ? 'igual' : 'distinta' });
  });

  if (!filas.length) return { ...vacio, error: 'El Excel no trae ninguna fila con nombre debajo de los títulos.' };
  return { filas, lista, nuevos, completados, error: '' };
}

/** Lo que queda en la bitácora: solo nombres, nunca la cuenta. */
export function detalleDeColaboradores(p: Pick<PlanColaboradores, 'nuevos' | 'completados' | 'filas'>): string {
  const distintas = p.filas.filter((f) => f.estado === 'distinta').map((f) => f.yaComo || f.nombre);
  return [
    ...(p.nuevos.length ? [`nuevos (${p.nuevos.length}): ${p.nuevos.join(', ')}`] : []),
    ...(p.completados.length ? [`se completó la cuenta de: ${p.completados.join(', ')}`] : []),
    ...(distintas.length ? [`no se tocó, ya tiene otra cuenta: ${distintas.join(', ')}`] : [])
  ].join(' · ');
}

/** Cuánto se acepta en una subida: sobra para cualquier equipo y frena un archivo equivocado. */
const TOPE_FILAS = 500;
const TOPE_COLUMNAS = 40;
const TOPE_CELDA = 300;

/** Las filas que llegan del navegador, como texto y dentro de los topes; o el error en palabras. */
export function filasParaImportar(entrada: unknown): { filas: string[][] } | { error: string } {
  if (!Array.isArray(entrada) || !entrada.length) return { error: 'No llegó ninguna fila del Excel.' };
  if (entrada.length > TOPE_FILAS) return { error: `El Excel trae más de ${TOPE_FILAS} filas: no parece una lista de colaboradores.` };
  const filas = entrada.map((f) => (Array.isArray(f) ? f : []).map((c) => (c == null ? '' : String(c).trim())));
  if (filas.some((f) => f.length > TOPE_COLUMNAS || f.some((c) => c.length > TOPE_CELDA))) {
    return { error: 'El Excel trae filas demasiado anchas o celdas demasiado largas: no parece una lista de colaboradores.' };
  }
  return { filas };
}
