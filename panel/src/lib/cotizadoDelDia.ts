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
import { cuentaEnElCalendario, cuentaComoPosible, estadoVisible, estadoNormal, ESTADO_PRESUPUESTO, gentePosible, totalDe, folioDe, lineasDe,
         type Presupuesto, type LineaPresupuesto } from './presupuestos.ts';
import { esFecha, type Fecha } from './fechas.ts';
import { pasoDelEstado } from './pasos.ts';
import { notasDelCrm, ultimaNota, type Nota } from './notas.ts';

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
  /**
   * **Si está mandada** (2026-12-07): solo lo mandado cuenta como cotización
   * y como gente posible. Un candidato o un borrador viaja con `false`, y
   * solo a quien lo puede ver (`sinMandar` de `cotizadoPorDia()`).
   */
  mandada?: boolean;
  /**
   * **El documento que vio el cliente** (2026-12-08): su token, para *👁 Ver*.
   * Viaja solo a quien tiene `verCotizacion`: la ruta lo quita con
   * `conDocumento()` a los demás.
   */
  token?: string;
  /**
   * **La ganada del día, también en la lista** (2026-12-16, lo pidió el
   * cliente: *"en ambas secciones mostrar la reserva ganada igual"*). Va con
   * `ganada: true` y **no cuenta** como cotización ni como gente posible: ya
   * tiene su reserva, que ocupa el cupo. No abre la lista desde el calendario
   * (lo eligió el cliente: *solo en la lista*).
   */
  ganada?: boolean;
  /**
   * **Si pidió el día exclusivo** (2026-12-16, lo pidió el cliente: *"mostrar
   * si una de las cotizaciones (opción o ganada) tiene opción exclusiva para
   * identificar rápido cuál es"*): alguna de sus alternativas lleva
   * `Exclusivo = sí`.
   */
  exclusivo?: boolean;
  /**
   * **La última nota de la cotización** (2026-12-16, lo pidió el cliente:
   * *"quiero que muestres el último comentario de la vendedora abajo en
   * letras cursivas"*). Eligió, con alternativas, que la vean **todos los que
   * ven la lista** —también la anfitriona y la encargada de turno— y **completa**.
   * Es la misma última nota de todas partes (`ultimaNota()`, con la del CRM
   * antiguo como primera). Solo el texto, quién y cuándo.
   */
  nota?: { texto: string; quien: string; cuando: string };
}

/** Las filas que siguen en curso: sin las ganadas, que solo se muestran. */
export const enCurso = (filas: FilaCotizada[]) => filas.filter((f) => !f.ganada);

/** Cada fila con la última nota de su grupo de alternativas (`nota`). */
export function conUltimaNota(
  cotizado: Record<string, FilaCotizada[]>,
  presupuestos: { id: string; grupo?: string; idCliente?: string; notas?: string }[],
  notas: Nota[]
): Record<string, FilaCotizada[]> {
  const grupo = new Map(presupuestos.map((p) => [p.id, p.grupo || p.id]));
  const todas = [...notasDelCrm(presupuestos), ...notas];
  if (!todas.length) return cotizado;
  return Object.fromEntries(Object.entries(cotizado).map(([f, filas]) => [f, filas.map((fila) => {
    const n = ultimaNota(todas, grupo.get(fila.id) ?? fila.id);
    const texto = String(n?.nota ?? '').trim();
    return n && texto ? { ...fila, nota: { texto, quien: n.quien, cuando: n.cuando } } : fila;
  })]));
}

/** Lo cotizado de cada día, sin el token del documento si la cuenta no lo puede ver. */
export function conDocumento(cotizado: Record<string, FilaCotizada[]>, puedeVer: boolean): Record<string, FilaCotizada[]> {
  if (puedeVer) return cotizado;
  return Object.fromEntries(Object.entries(cotizado).map(([f, filas]) =>
    [f, filas.map(({ token: _token, ...resto }) => resto)]));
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

/**
 * **Y los candidatos y borradores, para quien los puede ver** (2026-12-07, lo
 * pidió el cliente: *"los vendedores, encargados de operaciones para arriba
 * deberían ver en reservas también los días con borradores, candidatos… la
 * película más completa para su función"*). Con `sinMandar`, también entra lo
 * que sigue en carrera sin mandar y que esa función deja pasar —el vendedor,
 * lo suyo; operaciones hacia arriba, todo—, con `mandada: false`. **Un grupo
 * con alguna alternativa mandada sigue siendo lo mandado**, con su principal
 * de siempre: así la pastilla *N cotizaciones · N posibles* no cambia.
 */
export function cotizadoPorDia(
  presupuestos: ConNombre[], lineas: LineaPresupuesto[], hoy: Fecha,
  sinMandar?: (p: Presupuesto) => boolean
): Record<Fecha, FilaCotizada[]> {
  const grupos = new Map<string, ConNombre[]>();
  for (const p of presupuestos) {
    if (!esFecha(p.fecha)) continue;
    const entra = cuentaEnElCalendario(p, hoy) || (!!sinMandar && cuentaComoPosible(p, hoy)
      && ([ESTADO_PRESUPUESTO.candidato, ESTADO_PRESUPUESTO.borrador] as string[]).includes(estadoNormal(p.estado))
      && sinMandar(p));
    if (!entra) continue;
    const clave = `${p.fecha}|${p.grupo || p.id}`;
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave)!.push(p);
  }
  const salida: Record<Fecha, FilaCotizada[]> = {};
  const esExclusivo = (p: Presupuesto) => String(p.exclusivo ?? '').trim().toLowerCase() === 'sí';
  for (const todas of grupos.values()) {
    // Con una mandada, el grupo es lo mandado: solo sus mandadas cuentan.
    const mandadas = todas.filter((p) => cuentaEnElCalendario(p, hoy));
    const alts = mandadas.length ? mandadas : todas;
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
      estado, productos: productosEnCorto(lineasDe(lineas, p.id)), paso: pasoDelEstado(estado),
      mandada: mandadas.length > 0, token: p.token || undefined,
      exclusivo: alts.some(esExclusivo) || undefined
    });
  }
  // **Las ganadas, aparte y al final**: una por grupo (las otras alternativas
  // quedan *No elegida*), también en un día que ya pasó.
  for (const p of presupuestos) {
    if (!esFecha(p.fecha) || estadoNormal(p.estado) !== ESTADO_PRESUPUESTO.aceptado) continue;
    const ls = lineasDe(lineas, p.id);
    const total = totalDe(ls, p);
    (salida[p.fecha] ??= []).push({
      id: p.id, folio: folioDe({ id: p.grupo || p.id }),
      cliente: String(p.cliente ?? '').trim(), empresa: String(p.empresaCliente ?? '').trim(),
      vendedor: String(p.creadoPor ?? '').trim(),
      personas: gentePosible(p, ls), alternativas: 1, min: total, max: total,
      estado: ESTADO_PRESUPUESTO.aceptado, productos: productosEnCorto(ls), paso: pasoDelEstado(ESTADO_PRESUPUESTO.aceptado),
      mandada: true, token: p.token || undefined, ganada: true, exclusivo: esExclusivo(p) || undefined
    });
  }
  // Lo mandado primero, las ganadas al final; dentro, la de más gente.
  for (const f of Object.keys(salida)) {
    salida[f].sort((a, b) => Number(!!a.ganada) - Number(!!b.ganada)
      || Number(b.mandada) - Number(a.mandada) || b.personas - a.personas
      || a.cliente.localeCompare(b.cliente, 'es'));
  }
  return salida;
}

/**
 * **Lo que dice la tarjeta del día, de las filas que se ven** (2026-12-07):
 * lo mandado —cuántas y cuánta gente posible, lo mismo que la pastilla de
 * siempre— y, aparte, los borradores y los candidatos. Con un filtro puesto
 * (*Mías*, un vendedor) se cuenta sobre las filas filtradas.
 */
export function cuentaDelDia(filas: FilaCotizada[]): {
  cotizaciones: number; posibles: number; borradores: number; candidatos: number;
} {
  const mandadas = filas.filter((f) => f.mandada !== false && !f.ganada);
  const sinMandar = filas.filter((f) => f.mandada === false);
  const candidato = (f: FilaCotizada) => estadoNormal(f.estado) === ESTADO_PRESUPUESTO.candidato;
  return {
    cotizaciones: mandadas.length,
    posibles: mandadas.reduce((n, f) => n + f.personas, 0),
    borradores: sinMandar.filter((f) => !candidato(f)).length,
    candidatos: sinMandar.filter(candidato).length
  };
}
