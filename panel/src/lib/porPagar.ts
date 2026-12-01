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
 * periodo: desde lo más antiguo que haya hasta ese domingo. Lo que se le debe
 * a cada persona en ese periodo menos lo que se le pagó por él.
 *
 * **Un pago cuenta si su periodo empieza hasta ese domingo**, aunque termine
 * después (alguien pagado por el mes entero antes de que cierre). Es menos
 * estricto que el Informe, a propósito: acá un aviso de *falta pagarle* a
 * quien ya se le pagó es peor que avisar un par de días tarde.
 *
 * Puro y con pruebas. Lo usa la pantalla con lo mismo que recibe el Informe
 * (`GET /api/informe`): ninguna cuenta nueva en el servidor.
 */
import type { Fecha } from './fechas.ts';
import { normalizar } from './columnas.ts';
import { semanaDe, sumarDias } from './fechas.ts';
import { informeDelPeriodo, sumarSueldosDeContrato, type Turno, type Trabajador } from './equipo.ts';
import { informeDeExtras, type Extra } from './extras.ts';
import { resumenDelPeriodo, type Venta, type FichaVendedor } from './vendedores.ts';
import { aTransferirDe, type PagoEquipo } from './remuneraciones.ts';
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
}

export interface DatosDelInforme {
  turnos: Turno[];
  extras: Extra[];
  pagos: PagoEquipo[];
  contratos?: Pick<Trabajador, 'nombre' | 'modalidad' | 'sueldoContrato' | 'activo'>[];
  vendedores?: {
    nombre: string; tipo: 'vendedor' | 'socio'; ventas: Venta[];
    ficha: Pick<FichaVendedor, 'sueldoFijo'> & { documento?: string; incluido?: boolean; sinRetencion?: boolean };
  }[];
}

const INICIO: Fecha = '2000-01-01';

/** Lo pagado a una persona por periodos que empiezan hasta el corte. */
function pagadoHasta(pagos: PagoEquipo[], quien: string, corte: Fecha): number {
  const clave = normalizar(quien);
  return pagos.filter((p) => normalizar(p.quien) === clave && !!p.desde && p.desde <= corte)
    .reduce((s, p) => s + p.monto, 0);
}

function resumir(lista: { nombre: string; debe: number; debeAntes: number }[], pagos: PagoEquipo[], corte: Fecha): PorPagar {
  const quienes: PorPagar['quienes'] = [];
  let atrasado = false;
  for (const l of lista) {
    const pagado = pagadoHasta(pagos, l.nombre, corte);
    const falta = Math.max(0, l.debe - pagado);
    if (falta <= 0) continue;
    quienes.push({ nombre: l.nombre, falta });
    // Lo pagado cubre primero lo más antiguo: si no alcanza para lo de antes
    // de la semana pasada, eso es lo atrasado.
    if (l.debeAntes - pagado > 0) atrasado = true;
  }
  quienes.sort((a, b) => b.falta - a.falta || a.nombre.localeCompare(b.nombre, 'es'));
  return { personas: quienes.length, monto: quienes.reduce((s, q) => s + q.falta, 0), atrasado, quienes };
}

/**
 * Lo que falta pagar en cada sección, hasta el domingo de la semana pasada.
 * `desde` es el día más antiguo con algo sin pagar a la vista: con él se abre
 * el Informe en el mismo periodo.
 */
export function porPagarDe(d: DatosDelInforme, hoy: Fecha): Record<Seccion, PorPagar> & { desde: Fecha; hasta: Fecha } {
  const hasta = corteDePago(hoy);
  // Antes de la semana pasada: hasta el domingo anterior.
  const antes = sumarDias(hasta, -7);
  const turnos = d.turnos ?? [], extras = d.extras ?? [], pagos = d.pagos ?? [];

  const equipoEn = (h: Fecha) => new Map(
    sumarSueldosDeContrato(informeDelPeriodo(turnos, INICIO, h), d.contratos ?? [], turnos, INICIO, h)
      .map((l) => [normalizar(l.trabajador), { nombre: l.trabajador, debe: aTransferirDe(l.total, l.propina) }]));
  const extrasEn = (h: Fecha) => new Map(
    informeDeExtras(extras, INICIO, h).map((l) => [normalizar(l.colaborador), { nombre: l.colaborador, debe: aTransferirDe(l.total, 0) }]));
  const vendedoresEn = (h: Fecha) => new Map((d.vendedores ?? []).map((v) => {
    const r = resumenDelPeriodo(v.ficha, v.ventas, INICIO, h);
    const como = { documento: (v.ficha.documento ?? (v.tipo === 'socio' ? 'factura' : 'boleta')) as 'boleta' | 'factura' | 'liquidacion',
                   incluido: v.ficha.incluido ?? true, sinRetencion: v.ficha.sinRetencion ?? false };
    const doc = desgloseDocumento(r.total, como, retencionDelAno(fechaDeEmision(h, hoy)));
    return [normalizar(v.nombre), { nombre: v.nombre, debe: doc.aTransferir }] as const;
  }));

  const armar = (ahora: Map<string, { nombre: string; debe: number }>, previo: Map<string, { nombre: string; debe: number }>) =>
    resumir([...ahora.entries()].map(([k, l]) => ({ ...l, debeAntes: previo.get(k)?.debe ?? 0 })), pagos, hasta);

  const fechas = [
    ...turnos.map((t) => t.fecha), ...extras.map((e) => e.fecha),
    ...(d.vendedores ?? []).flatMap((v) => v.ventas.map((x) => x.pagadaEl ?? '')),
  ].filter((f) => !!f && f <= hasta).sort();

  return {
    equipo: armar(equipoEn(hasta), equipoEn(antes)),
    extras: armar(extrasEn(hasta), extrasEn(antes)),
    vendedores: armar(vendedoresEn(hasta), vendedoresEn(antes)),
    desde: fechas[0] ?? hasta, hasta,
  };
}
