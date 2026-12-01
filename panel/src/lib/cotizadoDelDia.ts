/**
 * **Lo cotizado de cada día, cotización por cotización** (2026-12-01).
 *
 * Lo pidió el cliente con una foto del calendario de Reservas: *"todos
 * deberían poder apretar el botón una cotización pendiente y que… se abre.
 * Abajo se muestran las cotizaciones en una fila con las mismas
 * informaciones, quién es el vendedor, etcétera, para que hasta cada vendedor
 * y también los cargos superiores siempre saben, ah, mira, aquí está
 * cotizando esta persona… y así me puedo coordinar"*, y *"en una fila chica…
 * agregar también… productos cotizados, sin gastar espacio de más"*.
 *
 * **Son las mismas cotizaciones que cuenta la pastilla** (*1 cotización · 14
 * posibles*): solo lo mandado y vivo (`cuentaEnElCalendario()`), con las
 * alternativas de un cliente como una sola fila —la de más gente es la
 * principal, igual que en `posiblesPorDia()`—. Si la lista y la pastilla
 * contaran distinto, apretar *1 cotización* podría abrir dos.
 *
 * **Lo ven todos los que ven el calendario**, con el monto (lo decidió el
 * cliente: *"lo mismo que todos, esa opción B"*), también el encargado de
 * turno y la anfitriona, que no entran a Cotizaciones: para ellos la fila no
 * lleva *Abrir*. Por eso sale de `/api/ocupacion` y no de `/api/presupuestos`.
 *
 * Puro: lo usan la ruta y las pruebas.
 */
import { cuentaEnElCalendario, estadoVisible, gentePosible, totalDe, folioDe, lineasDe,
         type Presupuesto, type LineaPresupuesto } from './presupuestos.ts';
import { esFecha, type Fecha } from './fechas.ts';
import { pasoDelEstado } from './pasos.ts';

export interface FilaCotizada {
  /** La alternativa principal: la que se abre. */
  id: string;
  folio: string;
  cliente: string;
  empresa: string;
  /** **Quién la gestiona**: el nombre de la cuenta que la cotizó. Vacío si llegó del sitio sin vendedor. */
  vendedor: string;
  personas: number;
  /** Cuántas alternativas tiene; con más de una, el total va de `min` a `max`. */
  alternativas: number;
  min: number;
  max: number;
  estado: string;
  /** Lo cotizado, en corto: *70 × Tradiciones · 10 × Niños · Show ecuestre*. De la principal. */
  productos: string;
  /** En qué paso se abre (`lib/pasos.ts`). */
  paso?: number;
}

/**
 * Los productos de una cotización en un renglón. La cantidad va solo cuando
 * dice algo (más de uno); lo que cobra otra empresa lleva su marca corta.
 */
export function productosEnCorto(lineas: LineaPresupuesto[]): string {
  return lineas
    .filter((l) => String(l.concepto ?? '').trim())
    .map((l) => `${l.cantidad > 1 ? `${l.cantidad} × ` : ''}${String(l.concepto).trim()}${String(l.loCobra ?? '').trim() ? ' (aparte)' : ''}`)
    .join(' · ');
}

type ConNombre = Presupuesto & { cliente?: string; empresaCliente?: string };

export function cotizadoPorDia(
  presupuestos: ConNombre[], lineas: LineaPresupuesto[], hoy: Fecha
): Record<Fecha, FilaCotizada[]> {
  const grupos = new Map<string, ConNombre[]>();
  for (const p of presupuestos) {
    if (!esFecha(p.fecha) || !cuentaEnElCalendario(p, hoy)) continue;
    const clave = `${p.fecha}|${p.grupo || p.id}`;
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave)!.push(p);
  }
  const salida: Record<Fecha, FilaCotizada[]> = {};
  for (const alts of grupos.values()) {
    const gente = (p: ConNombre) => gentePosible(p, lineasDe(lineas, p.id));
    const totales = alts.map((p) => totalDe(lineasDe(lineas, p.id), p));
    // La principal es la de más gente: la misma que cuenta la pastilla.
    const p = alts.reduce((a, b) => (gente(b) > gente(a) ? b : a));
    const estado = estadoVisible(p, hoy);
    (salida[p.fecha] ??= []).push({
      id: p.id, folio: folioDe({ id: p.grupo || p.id }),
      cliente: String(p.cliente ?? '').trim(), empresa: String(p.empresaCliente ?? '').trim(),
      vendedor: String(p.creadoPor ?? '').trim(),
      personas: gente(p), alternativas: alts.length,
      min: Math.min(...totales), max: Math.max(...totales),
      estado, productos: productosEnCorto(lineasDe(lineas, p.id)), paso: pasoDelEstado(estado)
    });
  }
  for (const f of Object.keys(salida)) salida[f].sort((a, b) => b.personas - a.personas || a.cliente.localeCompare(b.cliente, 'es'));
  return salida;
}
