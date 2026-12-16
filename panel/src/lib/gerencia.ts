/**
 * **Los números de la gerencia, en *Mi panel*** (2026-12-16). Los eligió el
 * cliente al leer lo que funciona en el panel de Varvacoa —una portada corta,
 * pocas cifras, y cada una lleva a su lista—: *"portada de gerencia: 5 o 6
 * cifras en Mi panel… cada una abre su lista filtrada"*. Y decidió:
 *
 * - **Lo ganado va en dos cifras con su nombre**: *Vendido en el mes*, por el
 *   día en que se ganó, y *Eventos del mes*, por la fecha del evento. Van
 *   separadas y nunca se suman.
 * - **Los montos van con IVA**, dicho al lado, como el total de cada
 *   cotización y las estadísticas de reservas.
 *
 * **No hay una cuenta nueva**: cada número es el de la pantalla a la que lleva
 * —la Lista de cotizaciones (`listaCotizaciones.ts`), las estadísticas de
 * reservas (`estadisticas.ts`) y las del equipo (`estadisticasEquipo.ts`)—,
 * con las mismas funciones. Un tercer número para lo mismo confundiría.
 * Puro y con pruebas.
 */
import { esGanada, totalDeCotizacion, unaPorGrupo, cobrosPorAtraso, type ContextoLista, type CobroPorAtraso } from './listaCotizaciones.ts';
import { resumen, rangoDe, type FilaEst, type DiaEst } from './estadisticas.ts';
import { resumenDe, type DiaEstadistica } from './estadisticasEquipo.ts';
import { diaSemana, esFecha, sumarDias, type Fecha } from './fechas.ts';
import type { Presupuesto } from './presupuestos.ts';

export interface NumerosGerencia {
  hoy: Fecha;
  /** El mes que se mira, `AAAA-MM`: el de hoy. */
  mes: string;
  /** Lo ganado en el mes, por el día en que se ganó. */
  vendido: { monto: number; n: number };
  /** Las ganadas con su evento en el mes, por la fecha del evento. */
  eventos: { monto: number; n: number };
  /** La deuda a hoy, la de la tarjeta *Por cobrar*. */
  porCobrar: { monto: number; n: number; atrasado: number };
  /** El próximo fin de semana: personas reservadas contra el cupo de los días abiertos. */
  finde: { dias: Fecha[]; personas: number; cupo: number; pct: number | null };
  /** El no-show del mes, de los días que ya pasaron. */
  noShow: { marcadas: number; noVino: number; sinMarcar: number; pct: number | null };
  /** Lo que costó el equipo del mes contra lo vendido; `null` si esta cuenta no ve el informe. */
  equipo: { costo: number; ventas: number; pct: number | null } | null;
}

/**
 * **El próximo fin de semana**: el sábado y el domingo que vienen. Un sábado
 * es ese mismo fin de semana; un domingo, solo ese domingo (el sábado ya
 * pasó).
 */
export function proximoFinde(hoy: Fecha): Fecha[] {
  const d = diaSemana(hoy);
  if (d === 0) return [hoy];
  const sabado = sumarDias(hoy, 6 - d);
  return [sabado, sumarDias(sabado, 1)];
}

export function numerosDeGerencia({ hoy, presupuestos, ctx, filas, dias, equipo }: {
  hoy: Fecha;
  presupuestos: Presupuesto[];
  /** Las líneas, los cobros, el día en que se ganó cada una y el saldo de Configuración. */
  ctx: Omit<ContextoLista, 'hoy' | 'todas'>;
  filas: FilaEst[];
  dias: DiaEst[];
  /** Los días del equipo, o `null` si esta cuenta no ve el informe. */
  equipo: DiaEstadistica[] | null;
}): NumerosGerencia {
  const c: ContextoLista = { ...ctx, hoy, todas: presupuestos };
  const mes = hoy.slice(0, 7);
  const ganadas = unaPorGrupo(presupuestos, c).filter((p) => esGanada(p, hoy));
  const sumar = (xs: Presupuesto[]) => ({ monto: xs.reduce((s, p) => s + totalDeCotizacion(p, c), 0), n: xs.length });
  const vendido = sumar(ganadas.filter((p) => (c.ganadaEl[p.id] ?? '').startsWith(mes)));
  const eventos = sumar(ganadas.filter((p) => esFecha(p.fecha) && p.fecha.startsWith(mes)));
  const deuda: CobroPorAtraso = cobrosPorAtraso(unaPorGrupo(presupuestos, c), c);

  const finde = proximoFinde(hoy);
  const oc = resumen(filas, dias, { desde: finde[0], hasta: finde[finde.length - 1] }, { base: 'visita', tipo: 'todo', hoy }).ocupacion;
  const delMes = rangoDe('mes', hoy);
  const ns = resumen(filas, dias, delMes, { base: 'visita', tipo: 'todo', hoy }).noShow;
  const eq = equipo ? resumenDe(equipo.filter((d) => d.fecha >= delMes.desde && d.fecha <= delMes.hasta)) : null;

  return {
    hoy, mes, vendido, eventos,
    porCobrar: { monto: deuda.total.monto, n: deuda.total.n, atrasado: deuda.atrasado.monto },
    finde: { dias: finde, personas: oc?.personas ?? 0, cupo: oc?.cupo ?? 0, pct: oc?.pct ?? null },
    noShow: { marcadas: ns.marcadas, noVino: ns.noVino, sinMarcar: ns.sinMarcar, pct: ns.pct },
    equipo: eq ? { costo: eq.costo, ventas: eq.ventas, pct: eq.porcentaje } : null
  };
}
