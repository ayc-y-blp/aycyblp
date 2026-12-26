/**
 * **Reservas unidas** (2026-12-26, lo pidieron la anfitriona y la encargada de
 * turno por el cliente: *"si una reserva tiene el mismo nombre… deberíamos
 * desarrollar el poder unir reservas"*). Eligió, con alternativas, *juntas, sin
 * borrar*, *cualquiera del día* y *anfitriona hacia arriba*.
 *
 * Unir no mueve nada: cada reserva sigue en su fila, con su pedido, su pago y
 * su comprobante. Lo único que se escribe es `Unida con`, el mismo id de grupo
 * en todas, y separar lo borra. Desde ahí se reciben y se cierran como una.
 *
 * **Un grupo es de un día**: si una se cambia de fecha o se cae, deja de estar
 * con las demás sin que nadie la separe.
 *
 * Puro, sin red ni planilla, con sus pruebas.
 */
import { ASISTENCIA } from './columnas.ts';
import { ocupaLugar } from './ocupacion.ts';
import { leerAgregados, escribirAgregados } from './mesa.ts';
import { yaPagado, faltaPorCobrar, faltaComprobanteMesa, leerCobroLocal, escribirCobroLocal, type PagoLocal } from './cobroLocal.ts';

interface Unible { id?: string; fecha?: string; nombre?: string; unidaCon?: string }
interface ConCuenta {
  estadoPago?: string; monto?: number | null; abonado?: number | null; asistencia?: string;
  valorFinal?: number | null; cobroCerrado?: string; cobroLocal?: string; comprobanteCobro?: string;
}

export const claveUnida = (r: { unidaCon?: string }) => String(r.unidaCon ?? '').trim();

/**
 * Con quiénes está unida, ella incluida, en el orden de la lista. Sola, solo
 * ella. La lista trae solo las que ocupan lugar cuando viene de la pantalla;
 * acá se vuelve a mirar por si no.
 */
export function unidasCon<T extends Unible>(r: T, delDia: T[]): T[] {
  const g = claveUnida(r);
  if (!g) return [r];
  const todas = delDia.filter((x) => claveUnida(x) === g && x.fecha === r.fecha && ocupa(x));
  return todas.length > 1 && todas.some((x) => x.id === r.id) ? todas : [r];
}
/** Sin el estado del pago (a la anfitriona no le llega), vale lo que mandó el servidor. */
const ocupa = (x: unknown) => (x as { estadoPago?: string }).estadoPago === undefined
  || ocupaLugar(x as Parameters<typeof ocupaLugar>[0]);

/** La lista en tarjetas: cada grupo una vez, donde va la primera de las suyas. */
export function enTarjetas<T extends Unible>(lista: T[], delDia: T[] = lista): T[][] {
  const vistas = new Set<string>();
  const salida: T[][] = [];
  for (const r of lista) {
    const g = unidasCon(r, delDia);
    if (g.length < 2) { salida.push([r]); continue; }
    if (vistas.has(claveUnida(r))) continue;
    vistas.add(claveUnida(r));
    salida.push(g);
  }
  return salida;
}

const llano = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
/** Los últimos ocho dígitos; un teléfono tapado o a medias no sirve para comparar. */
const telefonoDe = (t: unknown) => {
  if (/[·*•]/.test(String(t ?? ''))) return '';
  const d = String(t ?? '').replace(/\D/g, '');
  return d.length >= 8 ? d.slice(-8) : '';
};

/**
 * **Las que parecen de la misma persona**: mismo nombre completo o mismo
 * teléfono, ese día, y que todavía no están unidas con ella. Un nombre de una
 * sola palabra no alcanza: dos *Camila* no son la misma. El panel solo sugiere;
 * nunca une.
 */
export function parecidas<T extends Unible & { telefono?: string }>(r: T, delDia: T[]): T[] {
  const nombre = llano(r.nombre);
  const fono = telefonoDe(r.telefono);
  return delDia.filter((x) => !!x.id && x.id !== r.id && x.fecha === r.fecha && ocupa(x)
    && !(claveUnida(r) && claveUnida(x) === claveUnida(r))
    && ((nombre.includes(' ') && llano(x.nombre) === nombre) || (!!fono && telefonoDe(x.telefono) === fono)));
}

/** Los menús de todas, sumados: *5 × Tradiciones + 1 × Niños*. */
export const menusJuntos = (menus: string[]) => escribirAgregados(leerAgregados(menus.filter(Boolean).join(' + ')));

/** Las que cuentan para la cuenta: una que no vino queda fuera, con su pago. */
export const enLaCuenta = <T extends ConCuenta>(rs: T[]): T[] => rs.filter((r) => r.asistencia !== ASISTENCIA.noVino);

const pagadoDe = (r: ConCuenta) => yaPagado({ estadoPago: r.estadoPago ?? '', monto: r.monto ?? null, abonado: r.abonado ?? null });

/**
 * **La cuenta de la mesa, repartida entre las reservas**: cada una se queda con
 * lo que ya pagó; el resto completa a las que debían, hasta su monto, y lo que
 * sobre (lo que se consumió de más) va a la primera de esas, o a la primera de
 * todas. **La suma es siempre el total**: así las mesas del día, el cobro y el
 * cierre cuentan bien sin saber que están unidas.
 */
export function repartirValorFinal(total: number, rs: ConCuenta[]): number[] {
  if (!rs.length) return [];
  let resto = Math.max(0, Math.round(total));
  const parte = rs.map((r) => { const n = Math.min(pagadoDe(r), resto); resto -= n; return n; });
  const hueco = rs.map((r) => Math.max(0, Math.round(Number(r.monto) || 0) - pagadoDe(r)));
  const conHueco = hueco.findIndex((h) => h > 0);
  hueco.forEach((h, i) => { const n = Math.min(h, resto); parte[i] += n; resto -= n; });
  parte[Math.max(0, conHueco)] += resto;
  return parte;
}

/** Cuánto le faltaría a cada una con ese total. */
export const faltasCon = (total: number, rs: ConCuenta[]): number[] =>
  repartirValorFinal(total, rs).map((v, i) => Math.max(0, v - pagadoDe(rs[i])));

/** Un solo pago (*$50.000 en tarjeta y $18.000 en efectivo*) partido en lo que le falta a cada una. */
export function partirCobro(lista: PagoLocal[], faltas: number[]): PagoLocal[][] {
  const quedan = lista.map((p) => ({ ...p }));
  return faltas.map((falta) => {
    const suyo: PagoLocal[] = [];
    for (const p of quedan) {
      const n = Math.min(p.monto, falta);
      if (n <= 0) continue;
      suyo.push({ medio: p.medio, monto: n });
      p.monto -= n; falta -= n;
    }
    return suyo;
  });
}

/** Cómo va la cuenta de todas, como si fuera una reserva. */
export function cuentaUnida(rs: ConCuenta[]) {
  const cuentan = enLaCuenta(rs);
  const falta = cuentan.reduce((n, r) => n + faltaPorCobrar({ estadoPago: r.estadoPago ?? '', monto: r.monto ?? null,
    abonado: r.abonado ?? null, valorFinal: r.valorFinal, cobroCerrado: r.cobroCerrado }), 0);
  const conValor = cuentan.length > 0 && cuentan.every((r) => r.valorFinal != null);
  return {
    /** Con una sin su valor, no hay cuenta: se anota de nuevo la de todas. */
    valorFinal: conValor ? cuentan.reduce((n, r) => n + (r.valorFinal ?? 0), 0) : null,
    pagado: cuentan.filter((r) => !String(r.cobroCerrado ?? '').trim()).reduce((n, r) => n + pagadoDe(r), 0),
    falta,
    cobroLocal: falta > 0 ? '' : escribirCobroLocal(cuentan.flatMap((r) => leerCobroLocal(r.cobroLocal))),
    cobrada: cuentan.some((r) => String(r.cobroCerrado ?? '').trim()),
    sinFoto: cuentan.some(faltaComprobanteMesa)
  };
}

/**
 * **Las ventas de Fudo elegidas, de todas las del grupo**: elegidas por una,
 * valen para las demás y no cuentan como *de otra reserva*.
 */
export function conVentasUnidas<T extends Unible & { ventasFudo?: string }>(reservas: T[]): T[] {
  return reservas.map((r) => {
    const g = unidasCon(r, reservas);
    return g.length < 2 ? r : { ...r, ventasFudo: [...new Set(g.flatMap((x) => String(x.ventasFudo ?? '').split(',').map((v) => v.trim()).filter(Boolean)))].join(', ') };
  });
}
