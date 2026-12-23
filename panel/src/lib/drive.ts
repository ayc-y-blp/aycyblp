/**
 * **Los comprobantes de pago en Google Drive** (2026-11-10).
 *
 * Se guardan en una **unidad compartida** del Workspace del cliente (la que
 * dice `drive_comprobantes` en Configuración), y no en Vercel Blob, por lo
 * que se decidió con el cliente:
 *
 * - **Son privados.** Un comprobante trae nombre, RUT y cuenta bancaria del
 *   cliente. Blob los serviría por un link público; acá el archivo solo se
 *   ve **a través del panel**, que comprueba el permiso de quien lo pide, o
 *   en el Drive de quien tenga acceso a la unidad.
 * - **Quedan del negocio**, al lado de la planilla y no en una cuenta de
 *   Vercel que todavía hay que migrar.
 *
 * **Tiene que ser una unidad compartida**: una cuenta de servicio no tiene
 * espacio propio en Drive, así que no puede ser dueña de archivos en un
 * Drive personal. La cuenta del panel es miembro de la unidad con rol
 * *Gestor de contenido*, que sube, ordena y borra, y no administra miembros.
 *
 * El alcance es `drive` (desde el 2026-12-23; antes `drive.file`): el panel
 * ve lo que se le comparte, las unidades de comprobantes, también lo que
 * guardó otra cuenta del panel. Ver `ALCANCE` en `sheets.ts`.
 *
 * Una carpeta por cotización (`Cotización 1002 – Eventos del Maipo`), para
 * que quien revise en Drive encuentre todo junto.
 */
import { Readable } from 'node:stream';
import { google, type drive_v3 } from 'googleapis';
import { autenticacion } from './sheets.ts';
import { porEmpresa } from './empresa.ts';

/** El cliente de Drive, uno por empresa: va con la credencial de cada una. */
const memoria = porEmpresa(() => ({ cliente: null as drive_v3.Drive | null }));
function drive(): drive_v3.Drive {
  const m = memoria();
  if (!m.cliente) m.cliente = google.drive({ version: 'v3', auth: autenticacion() });
  return m.cliente;
}

/** Comillas y barras fuera: el nombre va dentro de una consulta de Drive. */
const paraConsulta = (t: string) => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/** La carpeta de una cotización dentro de la unidad, creándola si no está. */
async function carpeta(unidad: string, nombre: string): Promise<string> {
  const r = await drive().files.list({
    corpora: 'drive', driveId: unidad,
    includeItemsFromAllDrives: true, supportsAllDrives: true,
    q: `name = '${paraConsulta(nombre)}' and mimeType = 'application/vnd.google-apps.folder'`
      + ` and '${unidad}' in parents and trashed = false`,
    fields: 'files(id)', pageSize: 1
  });
  const ya = r.data.files?.[0]?.id;
  if (ya) return ya;
  const c = await drive().files.create({
    supportsAllDrives: true,
    requestBody: { name: nombre, mimeType: 'application/vnd.google-apps.folder', parents: [unidad] },
    fields: 'id'
  });
  if (!c.data.id) throw new Error('Drive no devolvió la carpeta.');
  return c.data.id;
}

/** Sube un comprobante y devuelve el id del archivo. */
export async function subirComprobante(o: {
  unidad: string; carpeta: string; nombre: string; tipo: string; datos: Buffer;
}): Promise<string> {
  const padre = await carpeta(o.unidad, o.carpeta);
  const r = await drive().files.create({
    supportsAllDrives: true,
    requestBody: { name: o.nombre, parents: [padre] },
    media: { mimeType: o.tipo, body: Readable.from(o.datos) },
    fields: 'id'
  });
  if (!r.data.id) throw new Error('Drive no devolvió el archivo.');
  return r.data.id;
}

/**
 * **Guarda un archivo que se rehace, reemplazando el de antes** (2026-12-23,
 * las ventas de Fudo del mes, `fudoMes.ts`). Busca el archivo por su nombre en
 * la carpeta y, si está, le sube el contenido nuevo: queda el mismo archivo
 * (el mismo link, y Drive guarda la versión anterior). Si no, lo crea.
 */
export async function guardarEnCarpeta(o: {
  unidad: string; carpeta: string; nombre: string; tipo: string; datos: Uint8Array;
}): Promise<{ id: string; reemplazado: boolean }> {
  const padre = await carpeta(o.unidad, o.carpeta);
  const r = await drive().files.list({
    corpora: 'drive', driveId: o.unidad,
    includeItemsFromAllDrives: true, supportsAllDrives: true,
    q: `name = '${paraConsulta(o.nombre)}' and '${padre}' in parents and trashed = false`,
    fields: 'files(id)', pageSize: 1
  });
  const media = () => ({ mimeType: o.tipo, body: Readable.from(Buffer.from(o.datos)) });
  const ya = r.data.files?.[0]?.id;
  if (ya) {
    await drive().files.update({ fileId: ya, supportsAllDrives: true, media: media(), fields: 'id' });
    return { id: ya, reemplazado: true };
  }
  const c = await drive().files.create({
    supportsAllDrives: true,
    requestBody: { name: o.nombre, parents: [padre], mimeType: o.tipo },
    media: media(),
    fields: 'id'
  });
  if (!c.data.id) throw new Error('Drive no devolvió el archivo.');
  return { id: c.data.id, reemplazado: false };
}

/**
 * **Una subida directa del navegador a Drive** (2026-12-03), para un archivo
 * que pasa de lo que Vercel recibe (4,5 MB): el contrato firmado, hasta 12.
 *
 * El panel abre una sesión de subida reanudable con su credencial, en la
 * carpeta y con el nombre que corresponden, y le devuelve al navegador solo
 * la dirección de esa sesión: con ella se sube **ese** archivo y nada más,
 * sin la credencial. Se abre con el `Origin` de la página, que es lo que deja
 * al navegador mandarle el archivo a Google (CORS). Después el navegador
 * avisa el id del archivo y `comprobarSubida()` mira que sea el que se pidió.
 */
type SubidaDirecta = {
  unidad: string; carpeta: string; nombre: string; tipo: string; tamano: number; origen: string;
};
export async function abrirSubidaDirecta(o: SubidaDirecta): Promise<string> {
  const padre = await carpeta(o.unidad, o.carpeta);
  const { token } = await autenticacion().getAccessToken();
  if (!token) throw new Error('No se pudo pedir el permiso a Google.');
  const r = await fetch('https://www.googleapis.com/upload/drive/v3/files'
    + '?uploadType=resumable&supportsAllDrives=true&fields=id', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json; charset=UTF-8',
      'x-upload-content-type': o.tipo,
      'x-upload-content-length': String(o.tamano),
      origin: o.origen
    },
    body: JSON.stringify({ name: o.nombre, parents: [padre] })
  });
  const url = r.headers.get('location');
  if (!r.ok || !url) throw new Error(`Drive no abrió la subida (${r.status}): ${await r.text().catch(() => '')}`);
  return url;
}

/**
 * Comprueba que el archivo que avisa el navegador sea uno que subió el panel
 * en esa carpeta, del tipo y del tamaño permitidos.
 */
type SubidaHecha = { id: string; unidad: string; carpeta: string; maximo: number; tipos: string[] };
export async function comprobarSubida(o: SubidaHecha): Promise<string> {
  const { id, maximo, tipos } = o;
  const padre = await carpeta(o.unidad, o.carpeta);
  const m = await drive().files.get({ fileId: id, supportsAllDrives: true, fields: 'id,parents,size,mimeType,trashed' });
  const d = m.data;
  if (!d.id || d.trashed || !(d.parents ?? []).includes(padre)) return 'Ese archivo no es el que se subió.';
  if (!tipos.includes(d.mimeType ?? '')) return 'Tiene que ser una foto o un PDF.';
  if (Number(d.size ?? 0) > maximo) return 'El archivo es más grande de lo permitido.';
  return '';
}

/** Baja un comprobante para mostrarlo a través del panel. */
export async function leerComprobante(id: string): Promise<{ tipo: string; nombre: string; datos: Buffer }> {
  const meta = await drive().files.get({ fileId: id, supportsAllDrives: true, fields: 'name,mimeType' });
  const r = await drive().files.get(
    { fileId: id, alt: 'media', supportsAllDrives: true },
    { responseType: 'arraybuffer' }
  );
  return {
    tipo: meta.data.mimeType ?? 'application/octet-stream',
    nombre: meta.data.name ?? 'comprobante',
    datos: Buffer.from(r.data as ArrayBuffer)
  };
}

/**
 * Un error de Drive en palabras del panel. Los dos que se van a ver al
 * estrenarlo son de configuración, no del código, y conviene que la
 * pantalla diga cuál.
 */
export function errorDeDrive(e: unknown): string {
  const m = String((e as Error)?.message ?? e);
  if (/has not been used|is disabled|accessNotConfigured/i.test(m)) {
    return 'La Google Drive API no está activada en el proyecto de Google Cloud.';
  }
  if (/not found|notFound|insufficient|forbidden|403|404/i.test(m)) {
    return 'El panel no tiene acceso a la unidad de comprobantes: revisa que su cuenta sea miembro con rol Gestor de contenido.';
  }
  return 'No se pudo guardar en Google Drive. Inténtalo de nuevo.';
}
