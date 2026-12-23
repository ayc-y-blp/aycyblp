/**
 * **Lo que una cotización cambió de un producto, solo para ella** (2026-12-04,
 * lo pidió el cliente: *"si en una cotización se cambia la descripción de un
 * producto, por ejemplo, qué incluye o bebestibles… debería quedar en rojo para
 * que uno se da cuenta directamente… y si esa cotización llega al día en que la
 * reserva llega, a la encargada de turno y la anfitriona le tienen que saltar un
 * aviso muy visible… marcar, ojo, condiciones especiales"*).
 *
 * Una línea dice algo distinto de su producto cuando su *Qué incluye* o sus
 * *Bebestibles* no son lo que propone *Productos* (o el sitio, si el producto
 * no trae texto): es la misma cuenta que pinta el 📝 de la línea en el paso
 * Productos (`parteIgual()` de `detalle.ts`). Lo que cobra otra empresa no
 * cuenta: no lleva ese texto.
 *
 * **El aviso grande sale el día antes y el día del evento** (lo eligió el
 * cliente: para alcanzar a preparar la cocina y las compras). Y en el link
 * personal, **cada puesto ve su parte**: la barra, los bebestibles; garzones,
 * parrilla y cocina, lo que incluye (lo pidió el cliente).
 *
 * Puro: las rutas le pasan lo que ya leyeron en su tanda.
 */
import { normalizar } from './columnas.ts';
import { parteIgual, textoDeSiempre } from './detalle.ts';
import { textosDelProducto, type Menu } from './menus.ts';
import { productoDe } from './cotizar.ts';
import { sumarDias, type Fecha } from './fechas.ts';
import type { LineaPresupuesto, Presupuesto } from './presupuestos.ts';

export interface TextoCambiado {
  /** El producto, como se llama en la cotización. */
  producto: string;
  /** Lo que incluye, como quedó en la cotización; vacío si es el del producto. */
  queIncluye: string;
  /** Los bebestibles, como quedaron; vacío si son los del producto. */
  bebestibles: string;
}

/** Lo que dice una parte de la línea: lo escrito o, en blanco, el texto de siempre. */
function dice(l: Pick<LineaPresupuesto, 'concepto' | 'descripcion' | 'bebestibles'>,
  parte: 'descripcion' | 'bebestibles'): string {
  return String(l[parte] ?? '').trim() || textoDeSiempre(l.concepto)[parte] || 'sin texto';
}

/** Lo cambiado de una línea, o `null` si dice lo mismo que su producto. */
export function cambioDeLinea(
  l: Pick<LineaPresupuesto, 'concepto' | 'descripcion' | 'bebestibles' | 'loCobra'>, catalogo: Menu[]
): TextoCambiado | null {
  if (!String(l.concepto ?? '').trim() || String(l.loCobra ?? '').trim()) return null;
  const base = textosDelProducto(productoDe(l.concepto, catalogo));
  const queIncluye = parteIgual(l.concepto, 'descripcion', l, base) ? '' : dice(l, 'descripcion');
  const bebestibles = parteIgual(l.concepto, 'bebestibles', l, base) ? '' : dice(l, 'bebestibles');
  return queIncluye || bebestibles ? { producto: l.concepto, queIncluye, bebestibles } : null;
}

/** Lo cambiado de una lista de líneas, en su orden. */
export function cambiosDeLineas(
  lineas: Pick<LineaPresupuesto, 'concepto' | 'descripcion' | 'bebestibles' | 'loCobra'>[], catalogo: Menu[]
): TextoCambiado[] {
  return lineas.map((l) => cambioDeLinea(l, catalogo)).filter((c): c is TextoCambiado => !!c);
}

/**
 * **Lo cambiado de cada reserva que nació de una cotización**, por id de
 * reserva. La cotización es la ganada: la que tiene esa reserva en su `ID
 * Reserva`. Las reservas sin nada cambiado no están.
 */
export function cambiosPorReserva(
  presupuestos: Pick<Presupuesto, 'id' | 'idReserva'>[], lineas: LineaPresupuesto[], catalogo: Menu[]
): Map<string, TextoCambiado[]> {
  const salida = new Map<string, TextoCambiado[]>();
  for (const p of presupuestos) {
    if (!p.idReserva) continue;
    const cambios = cambiosDeLineas(lineas.filter((l) => l.presupuesto === p.id), catalogo);
    if (cambios.length) salida.set(p.idReserva, cambios);
  }
  return salida;
}

/** Los días del aviso grande: hoy y mañana (el día antes del evento y el día). */
export function diasDelAviso(hoy: Fecha): [Fecha, Fecha] {
  return [hoy, sumarDias(hoy, 1)];
}

/** Una reserva con algo cambiado, para el aviso grande. */
export interface OjoDeReserva {
  fecha: Fecha;
  id: string;
  nombre: string;
  personas: number;
  mesa: string;
  cambios: TextoCambiado[];
}

/**
 * **Las reservas de hoy y de mañana con algo cambiado**, para el aviso de la
 * primera pantalla. Las que ya no ocupan lugar las saca quien llama.
 */
export function ojoDeLosDias(
  reservas: { id: string; fecha: Fecha; nombre: string; personas?: number | null; numeroMesa?: string }[],
  cambios: Map<string, TextoCambiado[]> | Record<string, TextoCambiado[] | undefined>,
  hoy: Fecha,
  /** Un día cerrado ya se sirvió (2026-12-23, `lib/vigenciaAvisos.ts`). */
  diasCerrados: readonly string[]
): OjoDeReserva[] {
  const dias = diasDelAviso(hoy).filter((f) => !diasCerrados.includes(f));
  const de = (id: string) => cambios instanceof Map ? cambios.get(id) : cambios[id];
  return reservas
    .filter((r) => dias.includes(r.fecha) && (de(r.id)?.length ?? 0) > 0)
    .map((r) => ({ fecha: r.fecha, id: r.id, nombre: r.nombre, personas: Number(r.personas) || 0,
      mesa: String(r.numeroMesa ?? ''), cambios: de(r.id)! }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.nombre.localeCompare(b.nombre, 'es'));
}

/**
 * **Qué parte ve cada puesto en su link personal** (lo pidió el cliente:
 * *"bebestibles para barra, qué incluye para garzón y jefe parrilla y jefe
 * cocina"*). Se reconoce por el nombre del puesto, sin mayúsculas ni tildes:
 * *Barra*, *Bartender*, *Barman* ven los bebestibles; *Garzón*, *Mesero*,
 * *Parrilla* (también *Jefe de parrilla*, *Parrillero*) y *Cocina* (también
 * *Jefe de cocina*, *Ayudante de cocina*, *Chef*), lo que incluye. Los demás
 * puestos, nada.
 */
export function queVeElPuesto(puesto: string): { queIncluye: boolean; bebestibles: boolean } {
  const n = normalizar(puesto);
  return {
    queIncluye: /garz|meser|parrill|cocin|chef/.test(n),
    bebestibles: /\bbar(ra|man|tender)?\b/.test(n)
  };
}

/** Lo cambiado que le toca a un puesto: solo su parte; lo que no le toca, fuera. */
export function paraElPuesto(cambios: TextoCambiado[], puesto: string): TextoCambiado[] {
  const ve = queVeElPuesto(puesto);
  return cambios
    .map((c) => ({ ...c, queIncluye: ve.queIncluye ? c.queIncluye : '', bebestibles: ve.bebestibles ? c.bebestibles : '' }))
    .filter((c) => c.queIncluye || c.bebestibles);
}
