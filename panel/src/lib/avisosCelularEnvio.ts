/**
 * Los avisos al celular, del lado de la planilla y del envío (2026-12-18).
 * Lo puro —las filas, revisar una suscripción, armar el aviso— está en
 * `avisosCelular.ts`.
 */
import webpush from 'web-push';
import {
  leerHoja, agregarFila, borrarFilas, asegurarEncabezado, asegurarColumna, escribirFila, esPestanaQueNoExiste, escribirBloque
} from './sheets.ts';
import {
  HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS, ENCABEZADO_AVISOS, ENCABEZADO_LLAVES, COL_AVISOS, avisoPara,
  leerSuscripcionesDe, filaSuscripcion, suscripcionesDe, yaNoSirve, type Suscripcion, type Aviso
} from './avisosCelular.ts';
import { ahoraEnChile } from './bitacora.ts';
import {
  HOJA_AVISOS_CONFIG, leerAjustesAvisosDe, filasAjustes, type AjustesAvisos, type AjusteAviso, type ClaveAviso
} from './tiposAviso.ts';

/** Quien firma los avisos: lo pide el servicio de avisos, para escribir si algo anda mal. */
const CONTACTO = 'mailto:contacto@lopirque.cl';

export interface Llaves { publica: string; privada: string }

/**
 * **Las llaves del panel.** Las de Vercel mandan; si no hay, las de la
 * pestaña; si tampoco, se crean y se guardan. La privada nunca sale del
 * servidor.
 */
export async function llavesDelPanel(): Promise<Llaves> {
  const pub = process.env.VAPID_PUBLICA?.trim();
  const priv = process.env.VAPID_PRIVADA?.trim();
  if (pub && priv) return { publica: pub, privada: priv };
  const deLaPestana = async (fresca: boolean): Promise<Llaves | null> => {
    let filas: string[][] = [];
    try {
      filas = await leerHoja(HOJA_LLAVES_AVISOS, fresca);
    } catch (e) {
      if (!esPestanaQueNoExiste(e)) throw e;
    }
    const f = filas[1];
    return f && String(f[0] ?? '').trim() && String(f[1] ?? '').trim()
      ? { publica: String(f[0]).trim(), privada: String(f[1]).trim() } : null;
  };
  // Lo de la tanda; antes de crearlas, de nuevo y fresco: otra petición pudo crearlas recién.
  const ya = (await deLaPestana(false)) ?? (await deLaPestana(true));
  if (ya) return ya;
  const nuevas = webpush.generateVAPIDKeys();
  await asegurarEncabezado(HOJA_LLAVES_AVISOS, ENCABEZADO_LLAVES);
  await escribirFila(HOJA_LLAVES_AVISOS, 2, [nuevas.publicKey, nuevas.privateKey, ahoraEnChile()]);
  return { publica: nuevas.publicKey, privada: nuevas.privateKey };
}

/** Las suscripciones guardadas. Sin la pestaña, ninguna (y no la crea: leer no escribe). */
export async function leerSuscripciones(fresca = false): Promise<Suscripcion[]> {
  try {
    return leerSuscripcionesDe(await leerHoja(HOJA_AVISOS_CELULAR, fresca));
  } catch (e) {
    if (esPestanaQueNoExiste(e)) return [];
    throw e;
  }
}

/**
 * Guarda la suscripción de un aparato. **La misma dirección no se repite**:
 * si ya estaba (de esta cuenta o de otra que usó el mismo navegador), se
 * reemplaza por la de quien la activó ahora.
 */
export async function guardarSuscripcion(s: Omit<Suscripcion, 'fila' | 'abre'> & { abre?: string }): Promise<void> {
  const filas = await asegurarEncabezado(HOJA_AVISOS_CELULAR, ENCABEZADO_AVISOS);
  // *Abre* llegó después (2026-12-18): se agrega sola al final.
  const enc = (await asegurarColumna(HOJA_AVISOS_CELULAR, (filas[0] ?? ENCABEZADO_AVISOS).map(String), COL_AVISOS.abre)).map(String);
  const repetidas = leerSuscripcionesDe(filas).filter((x) => x.endpoint === s.endpoint).map((x) => x.fila);
  if (repetidas.length) await borrarFilas(HOJA_AVISOS_CELULAR, repetidas);
  await agregarFila(HOJA_AVISOS_CELULAR, filaSuscripcion(s, enc));
}

/** Saca la suscripción de esa dirección (la de este aparato), solo si es de esa cuenta. */
export async function quitarSuscripcion(usuario: string, endpoint: string): Promise<boolean> {
  const todas = await leerSuscripciones(true);
  const filas = todas.filter((x) => x.endpoint === endpoint && x.usuario.toLowerCase() === usuario.toLowerCase())
    .map((x) => x.fila);
  if (!filas.length) return false;
  await borrarFilas(HOJA_AVISOS_CELULAR, filas);
  return true;
}

/**
 * **Manda un aviso a esas cuentas**, a cada aparato que activó. Nunca lanza:
 * un aviso que no sale no puede romper lo que lo provocó (una cotización del
 * sitio ya guardada). Las suscripciones que el servicio dice que ya no sirven
 * (el navegador las borró, se desinstaló la app) se sacan de la pestaña.
 * Devuelve a cuántos aparatos llegó.
 */
export async function avisarA(usuarios: string[], aviso: Aviso | null): Promise<number> {
  // Un aviso apagado en Configuración llega como `null`: no se manda nada.
  if (!aviso || !usuarios.length) return 0;
  try {
    const destinos = suscripcionesDe(await leerSuscripciones(), usuarios);
    if (!destinos.length) return 0;
    const llaves = await llavesDelPanel();
    const vencidas: number[] = [];
    let llegaron = 0;
    await Promise.all(destinos.map(async (d) => {
      try {
        await webpush.sendNotification(
          { endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, JSON.stringify(avisoPara(aviso, d)),
          { vapidDetails: { subject: CONTACTO, publicKey: llaves.publica, privateKey: llaves.privada },
            TTL: 60 * 60 * 24, urgency: 'high', timeout: 8000 }
        );
        llegaron++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (yaNoSirve(status)) vencidas.push(d.fila);
        else console.error('[avisos al celular]', status ?? '', (e as Error).message);
      }
    }));
    if (vencidas.length) await borrarFilas(HOJA_AVISOS_CELULAR, vencidas).catch(() => {});
    return llegaron;
  } catch (e) {
    console.error('[avisos al celular]', (e as Error).message);
    return 0;
  }
}

/**
 * **Lo que el administrador configuró de cada aviso** (2026-12-18,
 * `tiposAviso.ts`). Sin la pestaña, todo con lo predeterminado y encendido.
 */
export async function leerAjustesAvisos(fresca = false): Promise<AjustesAvisos> {
  try {
    return leerAjustesAvisosDe(await leerHoja(HOJA_AVISOS_CONFIG, fresca));
  } catch (e) {
    if (esPestanaQueNoExiste(e)) return {};
    // Si no se pudo leer, se avisa con lo predeterminado: un aviso no se pierde por eso.
    console.error('[avisos configurados]', (e as Error).message);
    return {};
  }
}

/** Guarda el ajuste de un tipo; la pestaña entera, una fila por tipo. */
export async function guardarAjusteAviso(a: AjusteAviso): Promise<AjustesAvisos> {
  const ajustes: AjustesAvisos = { ...(await leerAjustesAvisos(true)), [a.clave as ClaveAviso]: a };
  await escribirBloque(HOJA_AVISOS_CONFIG, filasAjustes(ajustes));
  return ajustes;
}
