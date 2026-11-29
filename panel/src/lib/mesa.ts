/**
 * **La mesa de una reserva: lo que se agregó y el valor final** (2026-11-17,
 * lo pidió el cliente).
 *
 * *"Pasa mucho que viene una reserva, comen los menús, pero vienen dos
 * personas más o un niño más que come a la carta."* Desde la apertura del
 * día, la anfitriona y el jefe de turno **agregan gente a la mesa** —cada uno
 * con un menú o *a la carta*— y, al cerrarla, **anotan el valor final**: el
 * total de la cuenta en Fudo, con lo ya pagado incluido (lo decidió el
 * cliente). Los productos de la carta y las bebidas no se registran: basta
 * el total. **No hay marca de "cuadra con Fudo"**: *"solo importante el
 * registro"*; la gerencia lo lee en la página del día.
 *
 * - **Agregar no es rectificar.** Rectificar corrige lo pactado —llegaron
 *   menos, otro menú, un descuento— con motivo. Agregar suma gente que no
 *   estaba en la reserva, y no pide motivo.
 * - **Se guarda aparte** (`Agregados`, `Valor final`, `Mesa cerrada`), con el
 *   formato de siempre de los menús: *"1 × Tradiciones + 2 × A la carta"*.
 *   Shopify y la cotización no lo tocan.
 * - **Suma a los números del día** (`personasEnLaMesa()`, `menuEnLaMesa()`):
 *   la gente cuenta, y los menús agregados entran en lo que hay que preparar.
 *   *A la carta* suma gente pero no menús.
 *
 * Puro, sin red ni planilla, para poder probarlo.
 */
import type { Reserva } from './tipos.ts';
import { personasEfectivas, menuEfectivo, type Rectificacion } from './rectificacion.ts';

/** El nombre de lo que no es menú: comen de la carta. */
export const A_LA_CARTA = 'A la carta';

/** Más que esto en una línea es un error de dedo, no una mesa. */
export const MAXIMO_AGREGADOS = 40;

/** Un valor final sobre esto es un cero de más. */
export const MAXIMO_VALOR_FINAL = 50_000_000;

export interface Agregado { menu: string; cantidad: number }

const esCarta = (m: string) => m.trim().toLowerCase() === A_LA_CARTA.toLowerCase();

/** *"1 × Tradiciones + 2 × A la carta"* → la lista. Lo que no se entiende se salta. */
export function leerAgregados(texto: unknown): Agregado[] {
  const salida: Agregado[] = [];
  for (const parte of String(texto ?? '').split('+')) {
    const m = /^\s*(\d+)\s*[×x]\s*(.+?)\s*$/i.exec(parte);
    if (!m) continue;
    const cantidad = Number(m[1]);
    const menu = esCarta(m[2]) ? A_LA_CARTA : m[2];
    if (!(cantidad > 0)) continue;
    const ya = salida.find((x) => x.menu.toLowerCase() === menu.toLowerCase());
    if (ya) ya.cantidad += cantidad;
    else salida.push({ menu, cantidad });
  }
  return salida;
}

/** La lista → el texto que se guarda. Los menús primero, *a la carta* al final. */
export function escribirAgregados(lista: Agregado[]): string {
  const juntos = leerAgregados(lista.map((a) => `${Math.round(a.cantidad)} × ${a.menu}`).join(' + '));
  return [...juntos.filter((a) => !esCarta(a.menu)), ...juntos.filter((a) => esCarta(a.menu))]
    .map((a) => `${a.cantidad} × ${a.menu}`).join(' + ');
}

export function cuantosAgregados(texto: unknown): number {
  return leerAgregados(texto).reduce((n, a) => n + a.cantidad, 0);
}

/** Solo los menús agregados, sin *a la carta*: lo que va a la cocina. */
export function menusAgregados(texto: unknown): string {
  return leerAgregados(texto).filter((a) => !esCarta(a.menu)).map((a) => `${a.cantidad} × ${a.menu}`).join(' + ');
}

/** Cuántos comen a la carta. */
export function aLaCarta(texto: unknown): number {
  return leerAgregados(texto).filter((a) => esCarta(a.menu)).reduce((n, a) => n + a.cantidad, 0);
}

type ConMesa = Pick<Reserva, 'personas' | 'menu'> & Rectificacion & { agregados?: string };

/** La gente de la mesa: la de la reserva (o la rectificada) más la agregada. */
export function personasEnLaMesa(r: ConMesa): number {
  return personasEfectivas(r) + cuantosAgregados(r.agregados);
}

/** Lo que se sirve en la mesa: el menú de la reserva más los menús agregados. */
export function menuEnLaMesa(r: ConMesa): string {
  return [sinCarta(menuEfectivo(r)), menusAgregados(r.agregados)].filter((x) => String(x ?? '').trim()).join(' + ');
}

/**
 * **El menú sin *a la carta*** (2026-11-28): una reserva anotada con gente a la
 * carta (*"2 × Tradiciones + 3 × A la carta"*) cuenta esas personas, pero a la
 * cocina le llegan solo los menús.
 */
export function sinCarta(menu: unknown): string {
  return String(menu ?? '').split('+').map((p) => p.trim())
    .filter((p) => p && !/^\d+\s*[×x]\s*a la carta$/i.test(p)).join(' + ');
}

/** Cuántos de la reserva misma comen a la carta. */
export function cartaDeLaReserva(menu: unknown): number {
  return String(menu ?? '').split('+').reduce((n, p) => {
    const m = /^\s*(\d+)\s*[×x]\s*a la carta\s*$/i.exec(p);
    return n + (m ? Number(m[1]) : 0);
  }, 0);
}

/**
 * **Lo que llega del navegador, limpio.** `null` si no se entiende: una línea
 * sin número, un nombre con símbolos o una cantidad que no es de una mesa. Un
 * texto vacío es válido: no hay agregados.
 */
export function limpiarAgregados(valor: unknown): string | null {
  const t = String(valor ?? '').trim();
  if (!t) return '';
  const partes = t.split('+').map((p) => p.trim()).filter(Boolean);
  for (const p of partes) {
    const m = /^(\d+)\s*[×x]\s*(.+)$/i.exec(p);
    if (!m) return null;
    const n = Number(m[1]);
    if (!(n >= 0 && n <= MAXIMO_AGREGADOS)) return null;
    if (m[2].length > 60 || /[<>{}|\\]/.test(m[2])) return null;
  }
  const lista = leerAgregados(t);
  if (lista.reduce((n, a) => n + a.cantidad, 0) > MAXIMO_AGREGADOS) return null;
  return escribirAgregados(lista);
}

/** El valor final: un entero en pesos, o `null` si se borró. `undefined` si no se entiende. */
export function limpiarValorFinal(valor: unknown): number | null | undefined {
  if (valor === null || valor === '' || valor === undefined) return null;
  const n = Number(String(valor).replace(/[$.\s]/g, '').replace(',', '.'));
  if (!Number.isFinite(n) || n < 0 || n > MAXIMO_VALOR_FINAL) return undefined;
  return Math.round(n);
}

/**
 * **Cuántos llegaron, después de agregar.** Si la recepción ya había anotado
 * cuántos llegaron, los agregados se suman (o restan) ahí también: son gente
 * que está en la mesa. Si no había nada anotado, sigue sin haber.
 */
export function llegaronDespues(llegaron: number | null | undefined, antes: unknown, despues: unknown): number | null {
  if (llegaron == null) return null;
  return Math.max(0, Number(llegaron) + cuantosAgregados(despues) - cuantosAgregados(antes));
}

/** *"+3: 1 × Tradiciones · 2 a la carta"*, o vacío. */
export function resumenAgregados(texto: unknown): string {
  const lista = leerAgregados(texto);
  if (!lista.length) return '';
  const n = lista.reduce((s, a) => s + a.cantidad, 0);
  return `+${n}: ` + lista.map((a) => esCarta(a.menu) ? `${a.cantidad} a la carta` : `${a.cantidad} × ${a.menu}`).join(' · ');
}

/**
 * **Las opciones para agregar**: los menús de la propia reserva primero —una
 * mesa de un evento con Lo Pirque ofrece Lo Pirque—, después los del
 * formulario de reserva, y *a la carta* al final. Sin repetir.
 */
export function opcionesParaAgregar(menuDeLaReserva: string, menusDelSitio: string[]): string[] {
  const propios = String(menuDeLaReserva ?? '').split('+')
    .map((p) => /^\s*\d+\s*[×x]\s*(.+?)\s*$/i.exec(p)?.[1] ?? '').filter(Boolean);
  const vistos = new Set<string>();
  const salida: string[] = [];
  for (const m of [...propios, ...menusDelSitio]) {
    const k = m.toLowerCase().replace(/^men[uú]\s+/, '');
    if (!m || esCarta(m) || vistos.has(k)) continue;
    vistos.add(k); salida.push(m);
  }
  return [...salida, A_LA_CARTA];
}

/** La mesa que dice *Mesa cerrada*: *"2026-11-17 17:40 · Fernanda"*. */
export function marcaMesa(cuando: string, quien: string): string {
  return `${cuando} · ${quien || 'alguien'}`;
}

export function partesMarcaMesa(m: unknown): { cuando: string; quien: string } | null {
  const t = String(m ?? '').trim();
  if (!t) return null;
  const [cuando = '', quien = ''] = t.split(' · ');
  return { cuando, quien };
}

/** El registro de las mesas de un día: para la gerencia. */
export function mesasDelDia(reservas: (Reserva & { agregados?: string; valorFinal?: number | null })[]): {
  conValor: number; total: number; sinValor: number; agregadas: number; aLaCarta: number;
} {
  const vinieron = reservas.filter((r) => /^s[ií]$/i.test(String(r.asistencia ?? '').trim()) || r.valorFinal != null);
  const conValor = vinieron.filter((r) => r.valorFinal != null);
  return {
    conValor: conValor.length,
    total: conValor.reduce((s, r) => s + (Number(r.valorFinal) || 0), 0),
    sinValor: vinieron.length - conValor.length,
    agregadas: reservas.reduce((s, r) => s + cuantosAgregados(r.agregados), 0),
    aLaCarta: reservas.reduce((s, r) => s + aLaCarta(r.agregados), 0)
  };
}

/** *$264.000* */
export const pesosCL = (n: number) => "$" + Math.round(n).toLocaleString("es-CL");

/**
 * **El show ecuestre de quien come a la carta** (2026-11-28, lo pidió el
 * cliente: *"hay que poder decir cuántos, y solo a la carta"*, y que el
 * anfitrión o el encargado de turno puedan cambiar el precio *"ya que a veces
 * se juega con esto a último minuto"*). Se guarda en `Show a la carta` como
 * *"2|15000"*: cuántos lo ven y el precio de cada uno. No suma personas ni va
 * a la cocina: solo dice que hay que cobrarlo.
 */
export interface ShowAparte { cuantos: number; precio: number }

/** Lee *"2|15000"* (o un objeto ya armado). Sin nadie que lo vea, `null`. */
export function showAparte(crudo: unknown): ShowAparte | null {
  if (crudo && typeof crudo === 'object') {
    const o = crudo as Partial<ShowAparte>;
    return limpiarShow(Number(o.cuantos), Number(o.precio));
  }
  const [c, p] = String(crudo ?? '').split('|');
  return limpiarShow(Number(c), Number(p));
}

function limpiarShow(cuantos: number, precio: number): ShowAparte | null {
  const n = Number.isFinite(cuantos) ? Math.min(MAXIMO_AGREGADOS * 10, Math.max(0, Math.round(cuantos))) : 0;
  if (n < 1) return null;
  const p = Number.isFinite(precio) ? Math.min(MAXIMO_VALOR_FINAL, Math.max(0, Math.round(precio))) : 0;
  return { cuantos: n, precio: p };
}

/** Lo que se escribe en la planilla; sin show, en blanco. */
export function textoShowAparte(s: ShowAparte | null): string {
  return s ? `${s.cuantos}|${s.precio}` : '';
}

/** Cuánto suma el show: cuántos × precio. */
export function totalShow(s: ShowAparte | null): number {
  return s ? s.cuantos * s.precio : 0;
}

/**
 * **El precio escrito de cada menú, en una reserva** (2026-11-29, lo marcó el
 * cliente: *"le queda el precio en 49.000… aunque puso 44"*). Se guarda en
 * `Precios anotados` como *"Tradiciones=44000|Niños=15000"*: solo los que se
 * cambiaron. Vale para los menús de la reserva y para los que se agregan a la
 * mesa, que son la misma gente pidiendo lo mismo.
 */
export function leerPrecios(crudo: unknown): Record<string, number> {
  const fuera: Record<string, number> = {};
  const entradas = crudo && typeof crudo === 'object'
    ? Object.entries(crudo as Record<string, unknown>)
    : String(crudo ?? '').split('|').map((p) => { const i = p.lastIndexOf('='); return [p.slice(0, i), p.slice(i + 1)] as [string, unknown]; });
  for (const [nombre, valor] of entradas) {
    const n = String(nombre ?? '').trim();
    const v = Number(valor);
    if (!n || n.length > 60 || /[<>{}|\\=]/.test(n) || esCarta(n)) continue;
    if (!Number.isFinite(v) || v < 0 || v > MAXIMO_VALOR_FINAL) continue;
    // Un *19* guardado antes de leer los miles (2026-11-29) es $19.000.
    fuera[n] = v > 0 && v < MIL ? Math.round(v) * MIL : Math.round(v);
  }
  return fuera;
}

const MIL = 1000;

/**
 * **Lo que se escribe en el ✎ de un menú, en pesos** (2026-11-29, lo marcó el
 * cliente: un *19* quedó guardado como $19). Se aceptan puntos y el signo
 * peso, y **un número bajo 1.000 se lee en miles**: en el local se dice *19*
 * por $19.000, y ningún menú cuesta menos de $1.000. `null` si no hay número;
 * 0 es gratis.
 */
export function montoDeMenu(texto: unknown): number | null {
  const limpio = String(texto ?? '').replace(/[$.\s]/g, '').replace(',', '.');
  if (!limpio) return null;
  const n = Number(limpio);
  if (!Number.isFinite(n) || n < 0) return null;
  const pesos = n > 0 && n < MIL ? Math.round(n * MIL) : Math.round(n);
  return pesos > MAXIMO_VALOR_FINAL ? null : pesos;
}

/** El precio de lista de un menú, sin importar mayúsculas ni tildes. */
export function precioDeLista(lista: Record<string, number>, menu: string): number {
  const a = sinMarcas(menu);
  const clave = Object.keys(lista).find((k) => sinMarcas(k) === a);
  return clave !== undefined ? lista[clave] : 0;
}

const sinMarcas = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/** Lo que se escribe en la planilla; sin precios propios, en blanco. */
export function textoPrecios(p: Record<string, number>): string {
  return Object.entries(leerPrecios(p)).map(([n, v]) => `${n}=${v}`).join('|');
}

/** El precio de un menú en esta reserva: el escrito, o el de la lista. */
export function precioEnLaReserva(precios: Record<string, number>, menu: string, deLista: number): number {
  const clave = Object.keys(precios).find((k) => sinMarcas(k) === sinMarcas(menu));
  return clave !== undefined ? precios[clave] : deLista;
}

/** *"🐎 Cobrar show · 2 × $15.000"*; sin precio, solo cuántos. */
export function fraseShow(s: ShowAparte | null): string {
  if (!s) return '';
  return `🐎 Cobrar show · ${s.cuantos}${s.precio > 0 ? ` × ${pesosCL(s.precio)}` : ''}`;
}

/**
 * **¿Quiénes llegaron y qué comen?** (2026-11-29, lo aprobó el cliente
 * después de que una reserva de 8 quedara en 16.) En la llegada, la
 * anfitriona deja **lo que de verdad llegó**, partiendo de lo reservado, y el
 * panel **reemplaza, no suma**:
 *
 * - `igual`: lo mismo que se reservó.
 * - `mas`: nadie de menos en ningún menú. Los de más van como agregados de
 *   la mesa, que es lo de siempre.
 * - `cambio`: el mismo grupo o más, pero con otra composición (un adulto
 *   pasa a niño). Queda como **el menú real** de la reserva, con su marca,
 *   igual que una rectificación por *Cambio de menú*; lo agregado se vacía.
 * - `menos`: llegaron menos. La reserva no cambia: se avisa al jefe de
 *   turno, que decide, como siempre.
 *
 * Antes solo se podía sumar: para decir *"son los mismos 8, pero 2 niños y 6
 * adultos"* se terminaba agregando 8 personas encima.
 */
export interface Llegada {
  tipo: 'igual' | 'mas' | 'cambio' | 'menos';
  /** Cuántos llegaron. */
  personas: number;
  /** Los de más, con el formato de siempre; solo en `mas`. */
  agregados: string;
  /** Lo que llegó, entero; solo en `cambio`. */
  menuReal: string;
  /** *"Reservaron 8 · llegaron 8 · 1 Tradiciones pasa a Niños"*. */
  frase: string;
}

export function llegadaDe(menuReservado: unknown, real: Agregado[]): Llegada {
  const reservado = leerAgregados(menuReservado);
  const llego = leerAgregados(escribirAgregados(real));
  const cuantos = (l: Agregado[]) => l.reduce((n, a) => n + a.cantidad, 0);
  const de = (l: Agregado[], m: string) => l.find((a) => sinMarcas(a.menu) === sinMarcas(m))?.cantidad ?? 0;
  const nombres = [...reservado, ...llego].map((a) => a.menu)
    .filter((m, i, t) => t.findIndex((x) => sinMarcas(x) === sinMarcas(m)) === i);
  const mas = nombres.map((m) => ({ menu: m, cantidad: de(llego, m) - de(reservado, m) })).filter((a) => a.cantidad > 0);
  const menos = nombres.map((m) => ({ menu: m, cantidad: de(reservado, m) - de(llego, m) })).filter((a) => a.cantidad > 0);
  const r = cuantos(reservado);
  const n = cuantos(llego);
  const lista = (l: Agregado[]) => l.map((a) => `${a.cantidad} ${a.menu}`).join(', ');
  const cabeza = `Reservaron ${r} · llegaron ${n}`;
  if (!mas.length && !menos.length) return { tipo: 'igual', personas: n, agregados: '', menuReal: '', frase: cabeza };
  if (n < r) {
    return { tipo: 'menos', personas: n, agregados: '', menuReal: '',
      frase: `${cabeza} · ${r - n} menos: se le avisa al jefe de turno` };
  }
  if (!menos.length) {
    return { tipo: 'mas', personas: n, agregados: escribirAgregados(mas), menuReal: '',
      frase: `${cabeza} · se ${n - r === 1 ? 'suma' : 'suman'} ${lista(mas)}` };
  }
  return { tipo: 'cambio', personas: n, agregados: '', menuReal: escribirAgregados(llego),
    frase: `${cabeza} · ${lista(menos)} de menos y ${lista(mas)} de más`
      + (n === r ? ': es el mismo grupo, no se suma nadie' : '') };
}

/**
 * **Lo que suman los menús con el precio de esta reserva**: el escrito con el
 * ✎, o el de la lista. `null` si a algún menú le falta precio (*a la carta*
 * no cuenta: se cobra lo que consuman).
 */
export function montoDeMenus(menu: unknown, lista: Record<string, number>, precios: Record<string, number>): number | null {
  let total = 0;
  for (const a of leerAgregados(menu)) {
    if (esCarta(a.menu)) continue;
    // El escrito manda, también un 0 (un invitado); sin él, el de la lista.
    const escrito = precioEnLaReserva(precios, a.menu, -1);
    const p = escrito >= 0 ? escrito : precioDeLista(lista, a.menu);
    if (escrito < 0 && !(p > 0)) return null;
    total += a.cantidad * p;
  }
  return total;
}
