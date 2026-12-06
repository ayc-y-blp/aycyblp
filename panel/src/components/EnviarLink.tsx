'use client';

/**
 * **Mandar el link personal por WhatsApp** (2026-12-01, lo pidió el cliente
 * con una foto de la ficha de un trabajador: *"agregar enviar por
 * whatsapp"*). Al lado de *Copiar link personal*, en Equipo y en Extras: abre
 * WhatsApp con el teléfono de la ficha y el mensaje con el link escrito.
 *
 * - **Sin link todavía, lo crea** (`crear`, la misma llamada de *Copiar link
 *   personal*) y después abre el chat. La pestaña se abre antes de esperar, al
 *   apretar: si se abriera después, el navegador la bloquearía.
 * - **Sin teléfono no se dibuja**: no hay a quién mandarlo.
 * - **También en Vendedores** (2026-12-06, lo pidió el cliente: *"agrega
 *   enviar por whatsapp en vendedores también"*), con el teléfono de su firma
 *   y su propio mensaje (`mensajeDelLinkVendedor`): su link no tiene turnos.
 */
import { enlaceWhatsApp, enlaceWhatsAppDirecto, nombreDePila } from '@/lib/contacto';
import { enCelular } from './BotonWhatsApp';

/**
 * **Cómo dejarlo como app** (2026-12-06, lo pidió el cliente: *"quiero
 * indicarles que lo pueden instalar como app > android o agregar a pantalla
 * inicio > iphone"*; eligió ponerlo en los tres mensajes). El panel no trae el
 * archivo que hace aparecer *Instalar app* en Android, así que Chrome ofrece
 * *Agregar a la pantalla principal*: deja un ícono que abre este mismo link.
 * En iPhone, Safari lo deja con *Agregar a pantalla de inicio*.
 */
export const COMO_APP = 'Para tenerlo como app en tu celular:\n'
  + '• Android: ábrelo en Chrome, toca el menú ⋮ y elige "Agregar a la pantalla principal".\n'
  + '• iPhone: ábrelo en Safari, toca Compartir y elige "Agregar a pantalla de inicio".';

/** El mensaje entero: el saludo, qué muestra el link, cómo dejarlo como app y el link al final. */
function armarMensaje(nombre: string, queMuestra: string, url: string): string {
  const a = nombreDePila(nombre);
  return `Hola${a ? ` ${a}` : ''}, este es tu link personal para ver ${queMuestra}. `
    + `Fíjalo en este chat para poder acceder siempre.\n\n${COMO_APP}\n\n${url}`;
}

/**
 * **El mensaje, con las palabras del cliente** (2026-12-01: *"Hola XX, este es
 * tu link personal para ver tu resumen y los próximos turnos. Fíjalo en este
 * chat para poder acceder siempre."*). El link va en su propio renglón, al final.
 */
export function mensajeDelLink(nombre: string, url: string): string {
  return armarMensaje(nombre, 'tu resumen y los próximos turnos', url);
}

/**
 * **El del vendedor** (2026-12-06): las mismas palabras, con lo que muestra su
 * link —su resumen y sus comisiones— en vez de los turnos.
 */
export function mensajeDelLinkVendedor(nombre: string, url: string): string {
  return armarMensaje(nombre, 'tu resumen y tus comisiones', url);
}

export default function EnviarLink({ nombre, telefono, token, crear, mensaje = mensajeDelLink }: {
  nombre: string;
  telefono: string;
  /** El link de hoy, o vacío si todavía no tiene. */
  token?: string;
  /** Crea el link y devuelve su token (o vacío si no se pudo). */
  crear: () => Promise<string>;
  /** El texto del mensaje; de partida, el del trabajador y el colaborador. */
  mensaje?: (nombre: string, url: string) => string;
}) {
  if (!enlaceWhatsApp(telefono)) return null;
  async function enviar() {
    const w = window.open('', '_blank');
    const t = token || await crear();
    if (!t) { w?.close(); return; }
    const url = enlaceWhatsAppDirecto(
      enlaceWhatsApp(telefono, mensaje(nombre, `${window.location.origin}/mi/${t}`)), enCelular());
    if (w) { try { w.opener = null; } catch { /* da igual */ } w.location.href = url; }
    else window.location.href = url;
  }
  return (
    // **En el celular cede *Enviar por*** (2026-12-06): los botones del link
    // van de a dos y en media pantalla no cabía; el nombre para el lector de
    // pantalla sigue entero.
    <button type="button" onClick={() => void enviar()} aria-label="Enviar por WhatsApp"
      className="tecla boton min-h-[44px] !border-verde-fuerte/60 text-verde-texto">
      <span>💬 <span className="max-lg:hidden">Enviar por </span>WhatsApp</span>
    </button>
  );
}
