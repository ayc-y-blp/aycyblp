/**
 * **Cada quien actualiza sus datos desde su link personal** (2026-12-17, lo
 * pidió Juan Manuel, gerencia: *"cuando el link de los garzones se manda, que
 * ahí mismo el garzón actualice sus datos para que queden en la plataforma,
 * ejemplo cuenta corriente, teléfono, mail"*). El cliente eligió, con
 * alternativas: **trabajadores y colaboradores**, y que **se guarde al tiro y
 * pagos lo vea** antes de transferir.
 *
 * Puro y con pruebas. **Solo lo de contacto y de banco**: el nombre, el
 * puesto, la modalidad, lo que gana, la propina y el token no se tocan desde
 * un link, aunque el formulario los mande (`CAMPOS_PROPIOS` es una lista
 * cerrada).
 *
 * **La marca de lo cambiado reusa `Por confirmar`** (`plata.ts`): la misma
 * pastilla *⚠ Por confirmar* del Informe y de la bandeja, y el mismo
 * *✓ Confirmar* de quien tiene `aprobar`. No hay columna nueva. El texto
 * `datos cambiados por él (N hoy)` no está en `SIN_CONFIRMAR`, así que queda
 * pendiente hasta que alguien lo confirme; y el `(N hoy)` es el tope contra el
 * abuso: más de `TOPE_POR_DIA` cambios en un día se rechazan.
 */
import { limpiarBanco, rutLimpio, rutValido, TIPOS_CUENTA, type Banco } from './banco.ts';
import { telefonoNormal, correoValido, correoNormal } from './contacto.ts';
import { marcaPlata, partesMarca, pendienteDePlata } from './plata.ts';

/** Lo que se puede cambiar desde el link, y cómo se dice en la bitácora y en la marca. */
export const CAMPOS_PROPIOS = {
  telefono: 'teléfono',
  titular: 'titular de la cuenta',
  rut: 'RUT',
  banco: 'banco',
  tipo: 'tipo de cuenta',
  numero: 'N° de cuenta',
  correo: 'correo para el comprobante'
} as const;
export type CampoPropio = keyof typeof CAMPOS_PROPIOS;
export const ORDEN_PROPIOS = Object.keys(CAMPOS_PROPIOS) as CampoPropio[];

/** Cuántas veces al día puede guardar desde su link. */
export const TOPE_POR_DIA = 10;

/** La frase de la marca. Con el contador pegado: `datos cambiados por él (3 hoy)`. */
export const ETIQUETA_DATOS = 'datos cambiados por él';
const SUELTA = new RegExp(`^${ETIQUETA_DATOS}(?: \\((\\d+) hoy\\))?$`);

export interface DatosPropios {
  telefono: string; titular: string; rut: string; banco: string; tipo: string; numero: string; correo: string;
}

/** Lo que la persona tiene guardado hoy, en la forma del formulario. */
export const datosDe = (f: { telefono: string; banco: Banco }): DatosPropios => ({
  telefono: f.telefono, titular: f.banco.titular, rut: f.banco.rut, banco: f.banco.banco,
  tipo: f.banco.tipo, numero: f.banco.numero, correo: f.banco.correo
});

/**
 * Lo que llegó del formulario, limpio y validado. **Solo toma los campos de la
 * lista cerrada**; cualquier otro se ignora. Un campo vacío **no borra** lo
 * que había (se queda como está). Devuelve el primer error en palabras.
 */
export function limpiarDatosPropios(entrada: Record<string, unknown>):
  { ok: true; datos: Partial<DatosPropios> } | { ok: false; error: string } {
  const b = limpiarBanco({ titular: entrada.titular, rut: entrada.rut, banco: entrada.banco,
    tipo: entrada.tipo, numero: entrada.numero, correo: entrada.correo });
  const datos: Partial<DatosPropios> = {};
  const tel = String(entrada.telefono ?? '').trim();
  if (tel) datos.telefono = telefonoNormal(tel);
  if (b.titular) datos.titular = b.titular.slice(0, 80);
  if (b.rut) {
    if (!rutValido(b.rut)) return { ok: false, error: 'El RUT no calza: revisa que esté escrito como 12.345.678-9.' };
    datos.rut = rutLimpio(b.rut);
  }
  if (b.banco) datos.banco = b.banco.slice(0, 60);
  const tipo = String(entrada.tipo ?? '').trim();
  if (tipo) {
    if (!(TIPOS_CUENTA as readonly string[]).includes(tipo)) return { ok: false, error: 'Elige el tipo de cuenta de la lista.' };
    datos.tipo = tipo;
  }
  if (b.numero) {
    const n = b.numero.replace(/[\s.-]/g, '');
    if (!/^\d{4,20}$/.test(n)) return { ok: false, error: 'El número de cuenta son solo dígitos (entre 4 y 20).' };
    datos.numero = n;
  }
  const correo = correoNormal(entrada.correo);
  if (correo) {
    if (!correoValido(correo)) return { ok: false, error: 'El correo no parece un correo.' };
    datos.correo = correo;
  }
  return { ok: true, datos };
}

/** Qué campos cambian de verdad al aplicar `datos` sobre lo guardado. */
export function camposQueCambian(antes: DatosPropios, datos: Partial<DatosPropios>): CampoPropio[] {
  return ORDEN_PROPIOS.filter((k) => datos[k] !== undefined && datos[k] !== antes[k]);
}

/** Aplica los datos sobre la ficha (trabajador o colaborador) sin tocar nada más. */
export function aplicarDatosPropios<T extends { telefono: string; banco: Banco }>(f: T, datos: Partial<DatosPropios>): T {
  return {
    ...f,
    telefono: datos.telefono ?? f.telefono,
    banco: {
      ...f.banco,
      titular: datos.titular ?? f.banco.titular, rut: datos.rut ?? f.banco.rut, banco: datos.banco ?? f.banco.banco,
      tipo: datos.tipo ?? f.banco.tipo, numero: datos.numero ?? f.banco.numero, correo: datos.correo ?? f.banco.correo
    }
  };
}

/** Cuántas veces cambió sus datos *hoy* según la marca guardada (0 si no hay o es de otro día). */
export function cambiosDeHoy(marca: string | undefined, hoy: string): number {
  const m = partesMarca(pendienteDePlata(marca) ? marca : '');
  if (!m || !m.cuando.startsWith(hoy)) return 0;
  for (const parte of m.firma.split(', ')) {
    const x = SUELTA.exec(parte);
    if (x) return Number(x[1] ?? 1);
  }
  return 0;
}

/**
 * **La marca nueva de `Por confirmar`**: lo que ya estaba pendiente (una
 * tarifa, por ejemplo) se conserva, y se suma o se actualiza *datos cambiados
 * por él (N hoy)* con la hora y su nombre. `cuando` es `AAAA-MM-DD HH:MM`.
 */
export function marcaDatosPropios(previa: string | undefined, nombre: string, cuando: string): string {
  const hoy = cuando.slice(0, 10);
  const n = cambiosDeHoy(previa, hoy) + 1;
  const pendiente = pendienteDePlata(previa);
  const otros = (pendiente?.firma ?? '').split(', ').filter((x) => x && !SUELTA.test(x));
  return marcaPlata(cuando, nombre, [...otros, `${ETIQUETA_DATOS} (${n} hoy)`].join(', '));
}

/** El número de cuenta tapado salvo sus últimos 4 dígitos, para mostrarlo en el link. */
export function numeroTapado(n: string): string {
  const d = String(n ?? '').replace(/\s/g, '');
  if (!d) return '';
  return d.length <= 4 ? d : '•'.repeat(Math.min(8, d.length - 4)) + d.slice(-4);
}

/** La frase de lo pendiente sin el contador de cambios del día: *datos cambiados por él*. */
export const sinContador = (firma: string) => firma.replace(/ \(\d+ hoy\)/g, '');
