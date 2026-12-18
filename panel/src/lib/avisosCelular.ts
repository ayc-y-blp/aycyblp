/**
 * **Los avisos al celular** (2026-12-18, lo pidió el cliente: *"necesitamos
 * una solución más drástica para las cotizaciones que entran por el sitio web
 * a los vendedores… quizás hay que pensar en un sistema de notificaciones por
 * celular, por push"*; eligió *pop-up y push*).
 *
 * Es *web push*, el aviso del navegador: cada persona aprieta una vez *🔔
 * Activar avisos* en su teléfono o su computador, el navegador entrega una
 * **suscripción** (una dirección del servicio de avisos de Google, Apple o
 * Mozilla, con dos claves para cifrar), y el panel la guarda en la pestaña
 * `Avisos al celular`. Cuando entra una cotización del sitio, el panel le
 * manda a esa dirección un aviso cifrado, que llega aunque el panel esté
 * cerrado. **En iPhone solo funciona con el panel agregado a la pantalla de
 * inicio** (iOS 16.4 o más).
 *
 * **Las llaves del panel** (VAPID: una pública y una privada) firman los
 * avisos. Salen de `VAPID_PUBLICA` y `VAPID_PRIVADA` si están en Vercel; si
 * no, el panel las crea la primera vez y las guarda en la pestaña `Llaves de
 * avisos` de su planilla. Así no hay que generar ni pegar una clave a mano, y
 * cada planilla —producción, la de prueba, Asados y Corderos— tiene las suyas:
 * una suscripción hecha en una no recibe los avisos de otra.
 *
 * Esta parte es pura: arma y lee las filas. Lo que toca la planilla y manda
 * los avisos está en `avisosCelularEnvio.ts`.
 */
import { normalizar } from './columnas.ts';
import { enlaceWhatsApp, saludoAlCliente } from './contacto.ts';
import { armarAviso, type AjustesAvisos } from './tiposAviso.ts';

export const HOJA_AVISOS_CELULAR = 'Avisos al celular';
export const HOJA_LLAVES_AVISOS = 'Llaves de avisos';

export const COL_AVISOS = {
  usuario: 'Cuenta', endpoint: 'Dirección', p256dh: 'Clave p256dh', auth: 'Clave auth',
  aparato: 'Aparato', desde: 'Desde',
  /** A dónde lleva un aviso *de su link* (2026-12-18): `/mi/<token>`. En blanco, una cuenta del panel. */
  abre: 'Abre'
} as const;
export const ENCABEZADO_AVISOS = Object.values(COL_AVISOS);
export const ENCABEZADO_LLAVES = ['Pública', 'Privada', 'Creada'];

export interface Suscripcion {
  /** El nombre de la cuenta, como lo guarda la sesión y `Creado por`. */
  usuario: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  aparato: string;
  desde: string;
  /** El link personal desde el que se activó (`/mi/<token>`), o `''`. */
  abre: string;
  /** La fila en la planilla (2 es la primera de datos). */
  fila: number;
}

/** Lo que el navegador entrega al suscribirse (`PushSubscription.toJSON()`). */
export interface SuscripcionDelNavegador {
  endpoint?: unknown;
  keys?: { p256dh?: unknown; auth?: unknown } | null;
}

/** El aviso que se manda: lo dibuja `public/sw.js`. */
export interface Aviso {
  titulo: string;
  cuerpo: string;
  /** A dónde lleva al tocarlo, dentro del panel (`/presupuestos?abrir=…`). */
  url: string;
  /**
   * **Lo que se abre en el link personal** (2026-12-18): quien activó los
   * avisos desde su link lo abre ahí —su resumen—, con esto detrás
   * (`#libreta`). Sin esto, `url`.
   */
  enElLink?: string;
  /** Avisos con la misma etiqueta se reemplazan en vez de apilarse. */
  etiqueta?: string;
  /**
   * Los botones del aviso (2026-12-18, lo pidió el cliente: *"tiene que haber
   * dos botones, uno para responder directamente en WhatsApp, el otro para ver
   * la cotización"*). Android y el computador los dibujan (dos, como mucho);
   * **el iPhone no**: ahí tocar el aviso lleva a `url`.
   */
  acciones?: AccionAviso[];
}

export interface AccionAviso {
  /** `whatsapp` o `ver`: lo lee `public/sw.js`. */
  accion: 'whatsapp' | 'ver';
  titulo: string;
  url: string;
}

function indices(enc: string[]) {
  const pos = (c: string) => enc.findIndex((x) => normalizar(String(x)) === normalizar(c));
  return {
    usuario: pos(COL_AVISOS.usuario), endpoint: pos(COL_AVISOS.endpoint), p256dh: pos(COL_AVISOS.p256dh),
    auth: pos(COL_AVISOS.auth), aparato: pos(COL_AVISOS.aparato), desde: pos(COL_AVISOS.desde),
    abre: pos(COL_AVISOS.abre)
  };
}

export function leerSuscripcionesDe(filas: string[][]): Suscripcion[] {
  if (!filas.length) return [];
  const i = indices((filas[0] ?? []).map(String));
  if (i.endpoint < 0 || i.usuario < 0) return [];
  const de = (f: string[], k: number) => (k < 0 ? '' : String(f[k] ?? '').trim());
  return filas.slice(1).map((f, n) => ({
    usuario: de(f, i.usuario), endpoint: de(f, i.endpoint), p256dh: de(f, i.p256dh), auth: de(f, i.auth),
    aparato: de(f, i.aparato), desde: de(f, i.desde), abre: de(f, i.abre), fila: n + 2
  })).filter((s) => s.usuario && s.endpoint && s.p256dh && s.auth);
}

/** La fila que se escribe, en el orden del encabezado que tenga la pestaña. */
export function filaSuscripcion(s: Omit<Suscripcion, 'fila' | 'abre'> & { abre?: string }, enc: string[] = ENCABEZADO_AVISOS): string[] {
  const valor: Record<string, string> = {
    [COL_AVISOS.usuario]: s.usuario, [COL_AVISOS.endpoint]: s.endpoint, [COL_AVISOS.p256dh]: s.p256dh,
    [COL_AVISOS.auth]: s.auth, [COL_AVISOS.aparato]: s.aparato, [COL_AVISOS.desde]: s.desde,
    [COL_AVISOS.abre]: s.abre ?? ''
  };
  return enc.map((c) => valor[Object.keys(valor).find((k) => normalizar(k) === normalizar(String(c))) ?? ''] ?? '');
}

/**
 * **Lo que manda el navegador, revisado.** La dirección tiene que ser `https`
 * y de un servicio de avisos conocido: así nadie usa el panel para mandar
 * peticiones a una dirección cualquiera.
 */
export function limpiarSuscripcion(s: SuscripcionDelNavegador | null | undefined):
  { endpoint: string; p256dh: string; auth: string } | { error: string } {
  const endpoint = String(s?.endpoint ?? '').trim();
  const p256dh = String(s?.keys?.p256dh ?? '').trim();
  const auth = String(s?.keys?.auth ?? '').trim();
  if (!endpoint || !p256dh || !auth) return { error: 'El navegador no entregó la suscripción completa.' };
  let host = '';
  try {
    const u = new URL(endpoint);
    if (u.protocol !== 'https:') return { error: 'La dirección del aviso no es segura.' };
    host = u.hostname.toLowerCase();
  } catch {
    return { error: 'La dirección del aviso no es válida.' };
  }
  if (!SERVICIOS.some((d) => host === d || host.endsWith('.' + d))) {
    return { error: 'Ese navegador usa un servicio de avisos que el panel no conoce.' };
  }
  if (endpoint.length > 1000 || p256dh.length > 200 || auth.length > 100) return { error: 'La suscripción es demasiado larga.' };
  return { endpoint, p256dh, auth };
}

/** Los servicios de avisos de los navegadores: Chrome y Edge, Firefox, Safari. */
export const SERVICIOS = [
  'fcm.googleapis.com', 'android.googleapis.com', 'updates.push.services.mozilla.com',
  'push.services.mozilla.com', 'web.push.apple.com', 'notify.windows.com'
];

/** Un nombre corto del aparato, para la lista: *iPhone*, *Android*, *Mac*… */
export function nombreDelAparato(agente: string): string {
  const a = String(agente ?? '');
  const so = /iPhone/i.test(a) ? 'iPhone' : /iPad/i.test(a) ? 'iPad' : /Android/i.test(a) ? 'Android'
    : /Macintosh|Mac OS/i.test(a) ? 'Mac' : /Windows/i.test(a) ? 'Windows' : /Linux/i.test(a) ? 'Linux' : 'Otro';
  const nav = /Edg\//.test(a) ? 'Edge' : /Firefox\//.test(a) ? 'Firefox' : /CriOS|Chrome\//.test(a) ? 'Chrome'
    : /Safari\//.test(a) ? 'Safari' : '';
  return nav ? `${so} · ${nav}` : so;
}

/** Las suscripciones de esas cuentas, sin repetir la misma dirección. */
export function suscripcionesDe(todas: Suscripcion[], usuarios: string[]): Suscripcion[] {
  const quienes = new Set(usuarios.map((u) => normalizar(u)).filter(Boolean));
  const vistas = new Set<string>();
  return todas.filter((s) => {
    if (!quienes.has(normalizar(s.usuario)) || vistas.has(s.endpoint)) return false;
    vistas.add(s.endpoint);
    return true;
  });
}

/**
 * **El aviso de una cotización del sitio**: quién, qué promoción, qué día y
 * cuántos. Lo que dice viaja cifrado hasta el teléfono: el servicio de avisos
 * no lo puede leer.
 */
export function avisoDeCotizacionDelSitio(c: {
  id: string; folio: string; cliente: string; empresa?: string; promo?: string; fecha?: string; personas?: number;
  /** El teléfono del cliente, para *💬 WhatsApp*; sin un celular, el botón no va. */
  telefono?: string;
  /** Quién firma el mensaje (la cuenta del vendedor) y el nombre comercial. */
  vendedor?: string; empresaMensajes?: string;
}, fechaEnPalabras: (f: string) => string, ajustes: AjustesAvisos = {}): Aviso | null {
  const url = `/presupuestos?abrir=${encodeURIComponent(c.id)}`;
  const mensaje = `${saludoAlCliente(c.cliente, c.vendedor, c.empresaMensajes)}. `
    + `Te escribo por la cotización N° ${c.folio}${c.promo ? ` de ${c.promo}` : ''} que pediste en el sitio.`;
  const whatsapp = enlaceWhatsApp(c.telefono, mensaje);
  // El texto sale de Configuración (2026-12-18, `tiposAviso.ts`): el predeterminado o el editado.
  return armarAviso(ajustes, 'cotizacionSitio', {
    cliente: [c.cliente, c.empresa].filter(Boolean).join(' · '), promocion: c.promo,
    dia: c.fecha ? fechaEnPalabras(c.fecha) : '', personas: c.personas ? `${c.personas} personas` : '', folio: c.folio
  }, {
    url, etiqueta: `cotizacion-${c.folio}`,
    acciones: [
      ...(whatsapp ? [{ accion: 'whatsapp' as const, titulo: '💬 WhatsApp', url: whatsapp }] : []),
      { accion: 'ver', titulo: '👁 Ver la cotización', url }
    ]
  });
}

/**
 * **El aviso que recibe cada aparato**: el mismo, pero quien lo activó desde
 * su link lo abre en su link. Un link no tiene los botones del panel.
 */
export function avisoPara(aviso: Aviso, s: Pick<Suscripcion, 'abre'>): Aviso {
  if (!s.abre || !s.abre.startsWith('/mi/')) return aviso;
  const url = s.abre + (aviso.enElLink ?? '');
  return { ...aviso, url, acciones: undefined };
}

/** Una respuesta del servicio de avisos que dice que la suscripción ya no sirve. */
export const yaNoSirve = (status: number | undefined) => status === 404 || status === 410;
