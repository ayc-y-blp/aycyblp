/**
 * **A quién falta pagarle** (2026-12-01, lo pidió el cliente para el encargado
 * de pagos: *"¿les llegan notificaciones… si hay trabajadores no pagados
 * dentro de una semana?… trabajadores por pagar, actividades extras por
 * pagar, vendedores por pagar… para que simplemente pueda trabajar pendiente
 * tras pendiente"*). Hasta ese día solo se veía entrando al Informe.
 *
 * **Desde cuándo cuenta** (lo decidió el cliente: el lunes siguiente): lo
 * trabajado hasta **el domingo de la semana pasada** (`corteDePago()`). La
 * semana en curso no avisa: se paga el lunes.
 *
 * **La cuenta es la del Informe**, con las mismas funciones, sobre un solo
 * periodo: desde lo más antiguo que haya hasta ese domingo (el mismo con
 * que se abre el Informe desde el casillero). Lo que se le debe
 * a cada persona en ese periodo menos lo que se le pagó por él.
 *
 * **Un pago cuenta con la regla del Informe**: si el periodo por el que se
 * pagó cabe entero en ese (`cuentaEnPeriodo()`). Se probó contar también el
 * que empieza antes del corte y termina después, para no avisar de alguien
 * pagado por el mes entero; pero ese pago se restaba de una deuda más antigua
 * que no era la suya, y el casillero decía menos que el Informe al que lleva.
 * **El número del casillero es siempre el del Informe en ese periodo.**
 *
 * Puro y con pruebas. Lo usa la pantalla con lo mismo que recibe el Informe
 * (`GET /api/informe`): ninguna cuenta nueva en el servidor.
 */
import type { Fecha } from './fechas.ts';
import { normalizar } from './columnas.ts';
import { semanaDe, sumarDias } from './fechas.ts';
import { informeDelPeriodo, sumarSueldosDeContrato, VINO, type Turno, type Trabajador } from './equipo.ts';
import { informeDeExtras, type Extra } from './extras.ts';
import { resumenDelPeriodo, type Venta, type FichaVendedor } from './vendedores.ts';
import { aTransferirDe, pagadoDe, type PagoEquipo } from './remuneraciones.ts';
import { cerradoEn } from './cierres.ts';
import { desgloseDocumento, retencionDelAno, fechaDeEmision } from './boletas.ts';

/** El domingo de la semana pasada: hasta ahí se cuenta lo que falta pagar. */
export const corteDePago = (hoy: Fecha): Fecha => sumarDias(semanaDe(hoy), -1);

export type Seccion = 'equipo' | 'extras' | 'vendedores';

export interface PorPagar {
  /** A cuántas personas les falta algo. */
  personas: number;
  /** Cuánto falta transferir entre todas. */
  monto: number;
  /** Alguna arrastra algo de antes de la semana pasada. */
  atrasado: boolean;
  /** Sus nombres, de la que más se le debe a la que menos. */
  quienes: { nombre: string; falta: number }[];
  /**
   * **Lo de días que nadie cerró** (2026-12-07, lo eligió el cliente: *"aparte,
   * por confirmar"*): no entra en `monto`, se paga cuando el día se cierra.
   * Solo con `cierres` en los datos; sin eso, cero.
   */
  porConfirmar: number;
}

export interface DatosDelInforme {
  turnos: Turno[];
  extras: Extra[];
  pagos: PagoEquipo[];
  /** Los días cerrados: lo de un día sin cerrar va a `porConfirmar`. */
  cierres?: { fecha: Fecha }[];
  contratos?: Pick<Trabajador, 'nombre' | 'modalidad' | 'sueldoContrato' | 'activo'>[];
  vendedores?: {
    nombre: string; tipo: 'vendedor' | 'socio'; ventas: Venta[];
    ficha: Pick<FichaVendedor, 'sueldoFijo'> & { documento?: string; incluido?: boolean; sinRetencion?: boolean };
  }[];
}

function resumir(lista: { nombre: string; debe: number; debeAntes: number }[], pagos: PagoEquipo[], desde: Fecha, corte: Fecha): PorPagar {
  const quienes: PorPagar['quienes'] = [];
  let atrasado = false;
  for (const l of lista) {
    const pagado = pagadoDe(pagos, l.nombre, desde, corte);
    const falta = Math.max(0, l.debe - pagado);
    if (falta <= 0) continue;
    quienes.push({ nombre: l.nombre, falta });
    // Lo pagado cubre primero lo más antiguo: si no alcanza para lo de antes
    // de la semana pasada, eso es lo atrasado.
    if (l.debeAntes - pagado > 0) atrasado = true;
  }
  quienes.sort((a, b) => b.falta - a.falta || a.nombre.localeCompare(b.nombre, 'es'));
  return { personas: quienes.length, monto: quienes.reduce((s, q) => s + q.falta, 0), atrasado, quienes,
           porConfirmar: 0 };
}

/**
 * Lo que falta pagar en cada sección, hasta el domingo de la semana pasada.
 * `desde` es el día más antiguo con algo sin pagar a la vista: con él se abre
 * el Informe en el mismo periodo.
 */
export function porPagarDe(d: DatosDelInforme, hoy: Fecha): Record<Seccion, PorPagar> & { desde: Fecha; hasta: Fecha; diasSinCerrar: Fecha[] } {
  const hasta = corteDePago(hoy);
  // Antes de la semana pasada: hasta el domingo anterior.
  const antes = sumarDias(hasta, -7);
  const turnos = d.turnos ?? [], extras = d.extras ?? [], pagos = d.pagos ?? [];
  // **Desde lo más antiguo que haya**, no desde siempre: el sueldo de un
  // contratado y el fijo de un vendedor entran una vez por cada fin de mes del
  // periodo, y con un inicio inventado se contaban meses que nadie trabajó.
  const fechas = [
    ...turnos.map((t) => t.fecha), ...extras.map((e) => e.fecha),
    ...(d.vendedores ?? []).flatMap((v) => v.ventas.map((x) => x.pagadaEl ?? '')),
  ].filter((f) => !!f && f <= hasta).sort();
  const primera: Fecha = fechas[0] ?? hasta;
  // Y si un pago de esos días se registró por un periodo que parte antes (la
  // semana o el mes entero), el periodo parte ahí: si no, ese pago no cabría.
  const INICIO: Fecha = pagos.filter((p) => !!p.desde && !!p.hasta && p.hasta >= primera && p.hasta <= hasta)
    .reduce((m, p) => (p.desde < m ? p.desde : m), primera);

  // **Solo lo de los días cerrados es por pagar** (2026-12-07): lo de un día
  // abierto se suma aparte, en `porConfirmar`.
  const cerrado = d.cierres ? cerradoEn(d.cierres) : undefined;
  const lineasEquipo = (h: Fecha) =>
    sumarSueldosDeContrato(informeDelPeriodo(turnos, INICIO, h, cerrado), d.contratos ?? [], turnos, INICIO, h);
  const lineasExtras = (h: Fecha) => informeDeExtras(extras, INICIO, h, undefined, cerrado);
  const equipoEn = (h: Fecha) => new Map(lineasEquipo(h)
      .map((l) => [normalizar(l.trabajador), { nombre: l.trabajador, debe: aTransferirDe(l.total, l.propina) }]));
  const extrasEn = (h: Fecha) => new Map(
    lineasExtras(h).map((l) => [normalizar(l.colaborador), { nombre: l.colaborador, debe: aTransferirDe(l.total, 0) }]));
  const sinCerrar = (lista: { porConfirmar?: number }[]) => ({
    porConfirmar: lista.reduce((s, l) => s + (l.porConfirmar ?? 0), 0),
  });
  // Los días (no persona-días) con alguien que vino y que nadie cerró.
  const diasSinCerrar = cerrado ? [...new Set([
    ...turnos.filter((t) => !t.suelto && t.asistencia === VINO.si).map((t) => t.fecha),
    ...extras.filter((e) => e.estado === VINO.si).map((e) => e.fecha),
  ])].filter((f) => f >= INICIO && f <= hasta && !cerrado(f)).sort() : [];
  const vendedoresEn = (h: Fecha) => new Map((d.vendedores ?? []).map((v) => {
    const r = resumenDelPeriodo(v.ficha, v.ventas, INICIO, h);
    const como = { documento: (v.ficha.documento ?? (v.tipo === 'socio' ? 'factura' : 'boleta')) as 'boleta' | 'factura' | 'liquidacion',
                   incluido: v.ficha.incluido ?? true, sinRetencion: v.ficha.sinRetencion ?? false };
    const doc = desgloseDocumento(r.total, como, retencionDelAno(fechaDeEmision(h, hoy)));
    return [normalizar(v.nombre), { nombre: v.nombre, debe: doc.aTransferir }] as const;
  }));

  const armar = (ahora: Map<string, { nombre: string; debe: number }>, previo: Map<string, { nombre: string; debe: number }>) =>
    resumir([...ahora.entries()].map(([k, l]) => ({ ...l, debeAntes: previo.get(k)?.debe ?? 0 })), pagos, INICIO, hasta);

  return {
    equipo: { ...armar(equipoEn(hasta), equipoEn(antes)), ...sinCerrar(lineasEquipo(hasta)) },
    extras: { ...armar(extrasEn(hasta), extrasEn(antes)), ...sinCerrar(lineasExtras(hasta)) },
    vendedores: armar(vendedoresEn(hasta), vendedoresEn(antes)),
    desde: INICIO, hasta, diasSinCerrar,
  };
}
