/**
 * **📊 Estadísticas de *Mi panel*: la portada de la gerencia** (2026-12-18, lo
 * pidió el cliente: *"dividimos mi panel en la sección de comunicaciones… y
 * otra parte, estadísticas… juntando en mi panel las estadísticas de las
 * distintas secciones… todo tiene que verse muy lúdico… el panel tiene que
 * convertirse en el homepage de la gerencia… incluso tener como un resultado
 * operacional a lo largo"*; eligió con una maqueta dos pestañas y cinco
 * bloques, y *"tener claro que nos integraremos con Chipax y Mercado Pago más
 * profundo"*).
 *
 * **No hay una cuenta nueva**, como en `gerencia.ts`: cada número es el de la
 * pantalla a la que lleva —la Lista de cotizaciones, las estadísticas de
 * reservas y las del equipo, los casilleros de pagos—, con sus funciones.
 *
 * **El resultado operacional es lo que pasa por el panel**: lo vendido en las
 * mesas (valor final, o el monto de la reserva), menos lo que costó el equipo
 * y los extras, menos las comisiones. Los insumos, los arriendos y los gastos
 * no están en el panel: llegan cuando se conecte Chipax (pendiente 19).
 *
 * Puro y con pruebas.
 */
import {
  esGanada, totalDeCotizacion, unaPorGrupo, cobrosPorAtraso, rankingVendedores, resumenLista, enRango,
  type ContextoLista, type CobroPorAtraso, type FilaRanking
} from './listaCotizaciones.ts';
import { resumen, type FilaEst, type DiaEst } from './estadisticas.ts';
import { resumenDe, costoDelDia, type DiaEstadistica } from './estadisticasEquipo.ts';
import { estadoVisible, ESTADO_PRESUPUESTO, type Presupuesto } from './presupuestos.ts';
import { esFecha, type Fecha } from './fechas.ts';
import { proximoFinde } from './gerencia.ts';

export interface RangoTablero { desde: Fecha; hasta: Fecha }

export interface MesResultado {
  mes: string;
  ingresos: number;
  equipo: number;
  comisiones: number;
  margen: number;
}

export interface TableroGerencia {
  hoy: Fecha;
  rango: RangoTablero;
  anterior: RangoTablero;
  ventas: {
    vendido: { monto: number; n: number };
    vendidoAntes: number;
    eventos: { monto: number; n: number };
    cotizado: { monto: number; n: number };
    tasa: number | null;
    tasaAntes: number | null;
    /** Lo que está en carrera hoy, por estado, y las ganadas del periodo. */
    embudo: { clave: 'candidato' | 'borrador' | 'mandada' | 'negociando' | 'ganada'; nombre: string; n: number; monto: number }[];
  };
  ranking: FilaRanking[];
  cobranza: CobroPorAtraso;
  reservas: {
    finde: { dias: Fecha[]; personas: number; cupo: number; pct: number | null };
    ocupacion: number | null;
    ocupacionAntes: number | null;
    personas: number;
    reservasN: number;
    noShow: { pct: number | null; noVino: number; marcadas: number };
    porPersona: number | null;
    origen: { id: string; nombre: string; personas: number }[];
  };
  equipo: { costo: number; ventas: number; pct: number | null; pctAntes: number | null; propinas: number; jornadas: number } | null;
  caja: {
    porPagar: { monto: number; personas: number; atrasado: boolean } | null;
    diasSinCerrar: Fecha[];
    porRevisar: { n: number; monto: number };
    cajaChica: number | null;
  };
  /** Los 12 meses que terminan en el mes del periodo. `null` sin los datos del equipo. */
  resultado: MesResultado[] | null;
}

/** Los 12 meses que terminan en `mes` (`AAAA-MM`), del más viejo al más nuevo. */
export function doceMeses(mes: string): string[] {
  const [a, m] = mes.split('-').map(Number);
  return Array.from({ length: 12 }, (_, i) => {
    const t = a * 12 + (m - 1) - (11 - i);
    return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`;
  });
}

/**
 * **El resultado operacional por mes**: ventas de las mesas, menos el equipo
 * (con los extras y los sueldos de contrato, `costoDelDia()`), menos las
 * comisiones de las ganadas cuyo evento es ese mes. La propina no es del
 * negocio: no entra.
 */
export function resultadoPorMes(meses: string[], dias: Pick<DiaEstadistica, 'fecha' | 'porPuesto' | 'ventas'>[],
  comisionPorMes: Record<string, number>): MesResultado[] {
  return meses.map((mes) => {
    const delMes = dias.filter((d) => d.fecha.startsWith(mes));
    const ingresos = Math.round(delMes.reduce((s, d) => s + d.ventas, 0));
    const equipo = Math.round(delMes.reduce((s, d) => s + costoDelDia(d), 0));
    const comisiones = Math.round(comisionPorMes[mes] ?? 0);
    return { mes, ingresos, equipo, comisiones, margen: ingresos - equipo - comisiones };
  });
}

export function tableroDeGerencia({ hoy, rango, anterior, presupuestos, ctx, filas, dias, equipo, porPagar, cajaChica, cobros }: {
  hoy: Fecha;
  rango: RangoTablero;
  anterior: RangoTablero;
  presupuestos: Presupuesto[];
  ctx: Omit<ContextoLista, 'hoy' | 'todas'>;
  filas: FilaEst[];
  dias: DiaEst[];
  equipo: DiaEstadistica[] | null;
  porPagar: { monto: number; personas: number; atrasado: boolean; diasSinCerrar: Fecha[] } | null;
  cajaChica: number | null;
  /** Los cobros con su revisión, para *Pagos por revisar*. */
  cobros: { monto: number; revisadoPor?: string }[];
}): TableroGerencia {
  const c: ContextoLista = { ...ctx, hoy, todas: presupuestos };
  const grupos = unaPorGrupo(presupuestos, c);
  const ganadas = grupos.filter((p) => esGanada(p, hoy));
  const total = (p: Presupuesto) => totalDeCotizacion(p, c);
  const entre = (f: string | undefined, r: RangoTablero) => esFecha(f ?? '') && f! >= r.desde && f! <= r.hasta;
  const vendidas = (r: RangoTablero) => ganadas.filter((p) => entre(c.ganadaEl[p.id], r));
  const sumar = (xs: Presupuesto[]) => ({ monto: Math.round(xs.reduce((s, p) => s + total(p), 0)), n: xs.length });

  // Lo cotizado y la tasa, por el día en que se cotizó: lo que entró en el periodo.
  const cotizadas = (r: RangoTablero) => grupos.filter((p) => enRango(p, r, 'cotizada'));
  const ahora = resumenLista(cotizadas(rango), { ...c, comisiones: undefined });
  const antes = resumenLista(cotizadas(anterior), { ...c, comisiones: undefined });

  // El embudo: lo que está en carrera hoy, por su estado (como el tablero), y las ganadas del periodo.
  const enEstado = (...estados: string[]) => grupos.filter((p) => estados.includes(estadoVisible(p, hoy)));
  const embudo: TableroGerencia['ventas']['embudo'] = [
    { clave: 'candidato', nombre: 'Candidatos', ...nm(enEstado(ESTADO_PRESUPUESTO.candidato)) },
    { clave: 'borrador', nombre: 'Borradores', ...nm(enEstado(ESTADO_PRESUPUESTO.borrador)) },
    { clave: 'mandada', nombre: 'Mandadas', ...nm(enEstado(ESTADO_PRESUPUESTO.enviado, 'Vencida')) },
    { clave: 'negociando', nombre: 'Negociando', ...nm(enEstado(ESTADO_PRESUPUESTO.negociacion)) },
    { clave: 'ganada', nombre: 'Ganadas', ...nm(vendidas(rango)) }
  ];
  function nm(xs: Presupuesto[]) { const s = sumar(xs); return { n: s.n, monto: s.monto }; }

  // Reservas: las mismas cuentas de Estadísticas (por día de la visita).
  const opciones = { base: 'visita' as const, tipo: 'todo' as const, hoy };
  const r = resumen(filas, dias, rango, opciones);
  const ra = resumen(filas, dias, anterior, opciones);
  const finde = proximoFinde(hoy);
  const oc = resumen(filas, dias, { desde: finde[0], hasta: finde[finde.length - 1] }, opciones).ocupacion;

  // El equipo del periodo.
  const enRangoEq = (rg: RangoTablero) => (equipo ?? []).filter((d) => d.fecha >= rg.desde && d.fecha <= rg.hasta);
  const eq = equipo ? resumenDe(enRangoEq(rango)) : null;
  const eqAntes = equipo ? resumenDe(enRangoEq(anterior)) : null;
  const jornadas = enRangoEq(rango).reduce((s, d) => s + Object.values(d.jornadas).reduce((a, b) => a + b, 0), 0);

  // Las comisiones por el mes del evento (las que el panel conoce: congeladas o calculadas).
  const comisionPorMes: Record<string, number> = {};
  for (const p of ganadas) {
    const m = c.comisiones?.[p.id];
    if (m && esFecha(p.fecha)) comisionPorMes[p.fecha.slice(0, 7)] = (comisionPorMes[p.fecha.slice(0, 7)] ?? 0) + m.monto;
  }

  const sinRevisar = cobros.filter((x) => !String(x.revisadoPor ?? '').trim() && x.monto > 0);

  return {
    hoy, rango, anterior,
    ventas: {
      vendido: sumar(vendidas(rango)), vendidoAntes: sumar(vendidas(anterior)).monto,
      eventos: sumar(ganadas.filter((p) => entre(p.fecha, rango))),
      cotizado: { monto: Math.round(ahora.cotizado.monto + ahora.cotizado.montoBorradores), n: ahora.cotizado.n + ahora.cotizado.borradores + ahora.ganado.n },
      tasa: ahora.tasa.pct, tasaAntes: antes.tasa.pct, embudo
    },
    ranking: rankingDelPeriodo(rankingVendedores(cotizadas(rango), grupos, c), vendidas(rango), total),
    cobranza: cobrosPorAtraso(grupos, c),
    reservas: {
      finde: { dias: finde, personas: oc?.personas ?? 0, cupo: oc?.cupo ?? 0, pct: oc?.pct ?? null },
      ocupacion: r.ocupacion?.pct ?? null, ocupacionAntes: ra.ocupacion?.pct ?? null,
      personas: r.personas, reservasN: r.reservas,
      noShow: { pct: r.noShow.pct, noVino: r.noShow.noVino, marcadas: r.noShow.marcadas },
      porPersona: r.cuentaFinal.porPersona ?? r.plata.porPersona,
      // Shopify junta sus dos modalidades: acá importa de dónde, no cómo pagó.
      origen: ([['shopify', 'Shopify'], ['mano', 'A mano'], ['cotizacion', 'Cotización']] as const).map(([id, nombre]) => ({
        id, nombre, personas: r.origen.filter((o) => (id === 'shopify' ? o.id === 'directo' || o.id === 'soloReserva' : o.id === id))
          .reduce((s, o) => s + o.personas, 0)
      })).filter((o) => o.personas > 0)
    },
    equipo: eq ? { costo: eq.costo, ventas: eq.ventas, pct: eq.porcentaje, pctAntes: eqAntes?.porcentaje ?? null, propinas: eq.propinas, jornadas } : null,
    caja: {
      porPagar: porPagar ? { monto: porPagar.monto, personas: porPagar.personas, atrasado: porPagar.atrasado } : null,
      diasSinCerrar: porPagar?.diasSinCerrar ?? [],
      porRevisar: { n: sinRevisar.length, monto: Math.round(sinRevisar.reduce((s, x) => s + x.monto, 0)) },
      cajaChica
    },
    resultado: equipo ? resultadoPorMes(doceMeses(rango.hasta.slice(0, 7)), equipo, comisionPorMes) : null
  };
}

/**
 * **El ranking, con lo ganado como la tarjeta *Ganado*** (2026-12-18): por el
 * día en que se ganó, sea cuando sea que se cotizó. `rankingVendedores()`
 * cuenta lo ganado entre lo cotizado en el periodo, y una ganada este mes que se
 * cotizó el anterior quedaba en $0. Los cinco primeros, sin los que no tienen
 * nada en el periodo.
 */
export function rankingDelPeriodo(filas: FilaRanking[], vendidas: Presupuesto[], total: (p: Presupuesto) => number): FilaRanking[] {
  const de = (p: Presupuesto) => String(p.creadoPor ?? '').trim() || 'Sin vendedor';
  const ganado = new Map<string, { monto: number; n: number }>();
  for (const p of vendidas) {
    const g = ganado.get(de(p)) ?? { monto: 0, n: 0 };
    g.monto += Math.round(total(p)); g.n++;
    ganado.set(de(p), g);
  }
  const todas = [...filas];
  for (const v of ganado.keys()) {
    if (!todas.some((f) => f.vendedor === v)) {
      todas.push({ vendedor: v, cotizado: { monto: 0, n: 0 }, ganado: { monto: 0, n: 0 }, tasa: null, perdidas: 0, porCobrar: 0, atrasado: 0 });
    }
  }
  return todas.map((f) => ({ ...f, ganado: ganado.get(f.vendedor) ?? { monto: 0, n: 0 } }))
    .filter((f) => f.ganado.monto > 0 || f.cotizado.monto > 0)
    .sort((a, b) => b.ganado.monto - a.ganado.monto || b.cotizado.monto - a.cotizado.monto || a.vendedor.localeCompare(b.vendedor, 'es'))
    .slice(0, 5);
}

