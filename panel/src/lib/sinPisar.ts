/**
 * **Guardar sin pisar lo de otro** (2026-11-30, lo pidió el cliente después de
 * preguntar si convenía pasar a Supabase: *"dale"* a los dos arreglos baratos
 * que se le propusieron mientras la planilla siga siendo la base).
 *
 * La planilla no tiene candados: dos personas que guardan a la vez no se
 * esperan. Había dos formas en que un cambio se perdía sin aviso, y una en que
 * dos fichas quedaban con el mismo número:
 *
 * 1. **Las listas que la pantalla guarda enteras** —Productos, Promociones,
 *    Otras empresas, Cuentas y Puestos— mandaban la lista como se cargó, y esa
 *    lista reemplazaba la pestaña. Si otro agregaba algo mientras tanto (una
 *    cuenta desde *Vendedores*, un producto), se borraba. Ahora la pantalla
 *    trae una **huella** de la lista al abrirla (`huellaDe()`) y la devuelve al
 *    guardar; si la de la planilla ya es otra, el servidor no guarda y la
 *    pantalla avisa y carga lo nuevo (`MENSAJE_CHOQUE`). Lo peor que pasa es
 *    rehacer un cambio, nunca borrar el de otro.
 * 2. **Lo que el servidor guarda de a uno reescribiendo la pestaña** —la ficha
 *    de un trabajador o un colaborador, cerrar un aviso, la clave, una cuenta
 *    o una empresa nueva— ahora escribe **solo su fila o su celda**
 *    (`escribirUnaFila()` en `sheets.ts`). Esa escritura cuenta con que la
 *    pestaña tenga las columnas del panel en su lugar (`encabezadoCalza()`):
 *    si no, se guarda como antes.
 * 3. **El número de una ficha nueva** (`C-0123`, `S-0004`) sale del más alto
 *    + 1: dos fichas creadas en el mismo segundo sacaban el mismo. Ahora, ya
 *    escrita, se mira de nuevo, y **la de más abajo cede** el suyo y toma el
 *    siguiente libre (`numeroQueCede()`).
 *
 * Todo lo de este archivo es puro y tiene pruebas en `prueba.ts`.
 */
import { normalizar } from './columnas.ts';

/* ---------- 1. La huella de una lista ---------- */

/**
 * El texto de un valor con las llaves siempre en el mismo orden, para que dos
 * objetos iguales den la misma huella aunque se hayan armado distinto. Una
 * llave en `undefined` no cuenta: al pasar por JSON desaparece, y la pantalla
 * recibe la lista sin ella.
 */
function estable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(estable).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).sort().filter((k) => o[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${estable(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(v ?? null);
}

/**
 * **La huella de una lista**: un texto corto que cambia si cambia cualquier
 * cosa de la lista. Dos pasadas de FNV-1a con semillas distintas: 64 bits, en
 * base 36. No es para guardar secretos —la lista ya la tiene quien la ve—,
 * solo para saber si es la misma.
 */
export function huellaDe(v: unknown): string {
  const s = estable(v);
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x9e3779b9;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x01000193 + 2) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/**
 * **¿Cambió la lista desde que se cargó?** Sin huella —una pantalla de antes
 * del cambio, o una llamada que no la trae— no se compara: así lo de antes
 * sigue andando como siempre.
 */
export function huboChoque(huellaQueTrae: unknown, huellaDeAhora: string): boolean {
  return typeof huellaQueTrae === 'string' && huellaQueTrae !== '' && huellaQueTrae !== huellaDeAhora;
}

/** Lo que ve quien guarda cuando otro cambió la lista mientras la tenía abierta. */
export function MENSAJE_CHOQUE(que: string): string {
  return `Mientras tenías esto abierto, alguien más cambió ${que}. `
    + 'Se cargó lo nuevo: vuelve a hacer tu cambio.';
}

/* ---------- 2. Escribir una sola fila ---------- */

/**
 * **¿La pestaña tiene las columnas del panel en su lugar?** Las listas que se
 * guardaban enteras se leen por posición (la primera columna es el nombre, la
 * segunda el teléfono…), así que escribir una sola fila solo es seguro si cada
 * columna del panel está donde el panel la espera. Una columna que falta al
 * final está bien: se agrega. Una con otro nombre en ese lugar, no: ahí se
 * guarda la lista entera, como antes, que reescribe también el encabezado.
 */
export function encabezadoCalza(dePlanilla: readonly unknown[], delPanel: readonly string[]): boolean {
  return delPanel.every((nombre, i) => {
    const hay = String(dePlanilla[i] ?? '').trim();
    return hay === '' || normalizar(hay) === normalizar(nombre);
  });
}

/**
 * El encabezado que tiene que quedar: el de la planilla, con las columnas del
 * panel que le falten puestas en su lugar. `null` si ya está completo.
 */
export function encabezadoCompleto(dePlanilla: readonly unknown[], delPanel: readonly string[]): string[] | null {
  const salida = dePlanilla.map((c) => String(c ?? ''));
  let cambia = false;
  delPanel.forEach((nombre, i) => {
    if (String(salida[i] ?? '').trim() === '') { salida[i] = nombre; cambia = true; }
  });
  return cambia ? salida : null;
}

/**
 * **El número de fila que dice Sheets al agregar** (`updates.updatedRange`,
 * *'Clientes'!A130:K130* → 130). `null` si no viene.
 */
export function filaDelRango(rango: unknown): number | null {
  const m = String(rango ?? '').match(/![A-Z]+(\d+)/);
  return m ? Number(m[1]) : null;
}

/* ---------- 3. El número de una ficha nueva ---------- */

/**
 * **Si otra ficha de más arriba quedó con el mismo número, esta cede.**
 * `filas` son las de la pestaña recién leída, con el número de cada una en la
 * columna `col`; `miFila` es la que se acaba de escribir (1-based, como la ve
 * la planilla). Devuelve el número que le toca, o `null` si no hay choque.
 *
 * **Cede la de más abajo, que es la que llegó después.** Las dos solicitudes
 * miran lo mismo y concluyen lo mismo: la de arriba se queda, la de abajo
 * cambia. Así nunca cambian las dos ni ninguna.
 *
 * **Y cada una que cede toma un número distinto**: el más alto + su lugar
 * entre las que ceden. Con *el más alto + 1* para todas, tres fichas creadas a
 * la vez volvían a chocar entre ellas (se vio con seis en el panel de ejemplo).
 */
export function numeroQueCede(
  filas: readonly (readonly unknown[])[], col: number, miFila: number, prefijo: string
): string | null {
  const id = (k: number) => String(filas[k]?.[col] ?? '').trim();
  const mio = id(miFila - 1);
  if (!mio) return null;
  const vistos = new Set<string>();
  let cedenAntes = 0;
  for (let k = 1; k < miFila - 1; k++) {
    const x = id(k);
    if (x && vistos.has(x)) cedenAntes++;
    if (x) vistos.add(x);
  }
  if (!vistos.has(mio)) return null;
  const patron = new RegExp(`^${prefijo}-(\\d+)$`);
  let max = 0;
  let ancho = 4;
  for (let k = 1; k < filas.length; k++) {
    const m = id(k).match(patron);
    if (m) { max = Math.max(max, Number(m[1])); ancho = Math.max(ancho, m[1].length); }
  }
  return `${prefijo}-${String(max + cedenAntes + 1).padStart(ancho, '0')}`;
}
