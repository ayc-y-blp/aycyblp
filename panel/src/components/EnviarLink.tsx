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
 */
import { enlaceWhatsApp, enlaceWhatsAppDirecto, nombreDePila } from '@/lib/contacto';
import { enCelular } from './BotonWhatsApp';

/**
 * **El mensaje, con las palabras del cliente** (2026-12-01: *"Hola XX, este es
 * tu link personal para ver tu resumen y los próximos turnos. Fíjalo en este
 * chat para poder acceder siempre."*). El link va en su propio renglón.
 */
export function mensajeDelLink(nombre: string, url: string): string {
  const a = nombreDePila(nombre);
  return `Hola${a ? ` ${a}` : ''}, este es tu link personal para ver tu resumen y los próximos turnos. `
    + `Fíjalo en este chat para poder acceder siempre.\n${url}`;
}

export default function EnviarLink({ nombre, telefono, token, crear }: {
  nombre: string;
  telefono: string;
  /** El link de hoy, o vacío si todavía no tiene. */
  token?: string;
  /** Crea el link y devuelve su token (o vacío si no se pudo). */
  crear: () => Promise<string>;
}) {
  if (!enlaceWhatsApp(telefono)) return null;
  async function enviar() {
    const w = window.open('', '_blank');
    const t = token || await crear();
    if (!t) { w?.close(); return; }
    const url = enlaceWhatsAppDirecto(
      enlaceWhatsApp(telefono, mensajeDelLink(nombre, `${window.location.origin}/mi/${t}`)), enCelular());
    if (w) { try { w.opener = null; } catch { /* da igual */ } w.location.href = url; }
    else window.location.href = url;
  }
  return (
    <button type="button" onClick={() => void enviar()}
      className="tecla boton min-h-[44px] !border-verde-fuerte/60 text-verde-texto">
      💬 Enviar por WhatsApp
    </button>
  );
}
