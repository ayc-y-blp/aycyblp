/**
 * **El tablero por estado** (2026-12-16, lo eligió el cliente después de ver
 * la maqueta). Es otra forma de ver la Lista de Cotizaciones: cinco
 * columnas —Candidatos, Borradores, Mandadas, Negociando y Ganadas—, cada
 * una con su color, cuántas trae y su suma, y una tarjeta por cotización que
 * dice cuántos días lleva en su estado.
 *
 * Lo decidió el cliente con alternativas:
 * - **Las cinco columnas**, como la maqueta.
 * - **Se mueve arrastrando** (computador) **o con *Mover ▸*** (celular, y
 *   también en el computador): Mandada ↔ Negociando cambia al tiro, con
 *   *↺ Deshacer*. Lo que pide algo más —mandarla, ganarla— abre la cotización
 *   en el paso donde se hace, con sus confirmaciones de siempre.
 * - **El aviso de los días**: ámbar desde 7 en el mismo estado y rojo desde
 *   14. Las ganadas no avisan.
 * - **Lo ven todos los que cotizan**, con las reglas de la Lista: el vendedor
 *   mueve solo las suyas.
 *
 * Lógica pura, con pruebas en `lib/prueba.ts`. La pantalla es
 * `TableroCotizaciones`.
 */
import { ESTADO_PRESUPUESTO, enEsteEstadoDesde, estadoVisible, type Presupuesto } from './presupuestos.ts';
import { PASO } from './pasos.ts';
import { diasEntre } from './cobros.ts';

export type ColumnaTablero = 'candidato' | 'borrador' | 'enviada' | 'negociacion' | 'ganada';

/** Los colores son los de la pastilla de cada estado (`PastillaEstado`); el borrador, en añil: el gris no es un color de sección. */
export const COLUMNAS_TABLERO: { clave: ColumnaTablero; estado: string; titulo: string; icono: string;
  tono: 'cielo' | 'anil' | 'rosa' | 'ambar' | 'verde' }[] = [
  { clave: 'candidato', estado: ESTADO_PRESUPUESTO.candidato, titulo: 'Candidatos', icono: '○', tono: 'cielo' },
  { clave: 'borrador', estado: ESTADO_PRESUPUESTO.borrador, titulo: 'Borradores', icono: '✎', tono: 'anil' },
  { clave: 'enviada', estado: ESTADO_PRESUPUESTO.enviado, titulo: 'Mandadas', icono: '✉', tono: 'rosa' },
  { clave: 'negociacion', estado: ESTADO_PRESUPUESTO.negociacion, titulo: 'Negociando', icono: '🤝', tono: 'ambar' },
  { clave: 'ganada', estado: ESTADO_PRESUPUESTO.aceptado, titulo: 'Ganadas', icono: '✓', tono: 'verde' }
];

export const tituloColumna = (c: ColumnaTablero) => COLUMNAS_TABLERO.find((x) => x.clave === c)?.titulo ?? c;

/**
 * En qué columna va. **Una vencida va en Mandadas** (se mandó; la tarjeta
 * dice *venció*). Las perdidas, las no elegidas y las canceladas no van:
 * el tablero es lo que sigue en juego y lo ganado.
 */
export function columnaDe(p: Presupuesto, hoy: string): ColumnaTablero | null {
  const e = estadoVisible(p, hoy);
  if (e === 'Vencida') return 'enviada';
  return COLUMNAS_TABLERO.find((c) => c.estado === e)?.clave ?? null;
}

export const esVencida = (p: Presupuesto, hoy: string) => estadoVisible(p, hoy) === 'Vencida';

/** Cuántos días lleva en su estado (`enEsteEstadoDesde()`), o `null` si no se sabe. */
export function diasEnEstado(p: Presupuesto, hoy: string, ganadaEl = ''): number | null {
  const desde = enEsteEstadoDesde(p, ganadaEl);
  if (!desde) return null;
  return Math.max(0, diasEntre(desde, hoy));
}

/** **Ámbar desde 7 días y rojo desde 14** (lo eligió el cliente). Las ganadas no avisan. */
export function avisoDeDias(dias: number | null, columna: ColumnaTablero): 'normal' | 'ambar' | 'rojo' {
  if (dias == null || columna === 'ganada') return 'normal';
  if (dias >= 14) return 'rojo';
  if (dias >= 7) return 'ambar';
  return 'normal';
}

export type Movida =
  | { tipo: 'nada' }
  /** Cambia el estado al tiro, con *↺ Deshacer*. */
  | { tipo: 'directo'; estado: string }
  /** Abre la cotización en el paso donde se hace, y dice por qué. */
  | { tipo: 'abrir'; paso: number; motivo: string }
  /** No se puede: el motivo se le dice a quien arrastró. */
  | { tipo: 'no'; motivo: string };

/**
 * **Qué pasa al llevar una tarjeta de una columna a otra.** Solo Mandada ↔
 * Negociando cambia al tiro: es lo único que la ventana de cotizar cambia sin
 * pedir nada más. Lo demás pasa por donde pasa hoy:
 * - mandarla le llega al cliente → *Compartir*, en el Envío;
 * - ganarla toma cupo y pide el anticipo o el contrato → *Marcar ganada*, en el Envío;
 * - un candidato pasa a borrador al agregarle productos y seguir;
 * - una mandada vuelve a borrador con *Todavía no se mandó*, en el Envío;
 * - una ganada no se mueve: se corrige o se cancela en el Contrato.
 * Una vencida se renueva en el Envío antes de seguir negociando.
 */
export function queHaceMover(desde: ColumnaTablero, hacia: ColumnaTablero, { vencida = false } = {}): Movida {
  if (desde === hacia) return { tipo: 'nada' };
  if (desde === 'ganada') {
    return { tipo: 'abrir', paso: PASO.contrato, motivo: 'Una ganada no se mueve: se corrige o se cancela desde su contrato.' };
  }
  if (hacia === 'candidato') return { tipo: 'no', motivo: 'Una cotización no vuelve a ser candidato.' };
  if (hacia === 'ganada') {
    return { tipo: 'abrir', paso: PASO.envio, motivo: 'Para ganarla, Marcar ganada en el Envío: pide el anticipo o el contrato y toma el cupo.' };
  }
  if (desde === 'enviada' && hacia === 'negociacion') {
    return vencida
      ? { tipo: 'abrir', paso: PASO.envio, motivo: 'Venció: renueva su vigencia en el Envío y sigue negociando.' }
      : { tipo: 'directo', estado: ESTADO_PRESUPUESTO.negociacion };
  }
  if (desde === 'negociacion' && hacia === 'enviada') return { tipo: 'directo', estado: ESTADO_PRESUPUESTO.enviado };
  if (hacia === 'enviada') {
    return { tipo: 'abrir', paso: PASO.envio, motivo: 'Para mandarla, Compartir en el Envío: le llega al cliente.' };
  }
  if (hacia === 'negociacion') return { tipo: 'no', motivo: 'Primero hay que mandarla: después se negocia.' };
  // hacia === 'borrador'
  if (desde === 'candidato') {
    return { tipo: 'abrir', paso: PASO.productos, motivo: 'Agrégale sus productos y sigue: con eso pasa a borrador.' };
  }
  if (desde === 'enviada') {
    return { tipo: 'abrir', paso: PASO.envio, motivo: 'Si todavía no se mandó, Todavía no se mandó, en el Envío, la vuelve a borrador.' };
  }
  return { tipo: 'no', motivo: 'Está negociando: ya se mandó y no vuelve a borrador.' };
}
