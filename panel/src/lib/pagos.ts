/**
 * El estado del pago de una reserva, dicho en español.
 *
 * **Lo que se guarda sigue siendo el código de Shopify** —`paid`, `pending`,
 * `refunded`, `voided`, `cancelled`— porque esa columna la escribe el webhook
 * y tiene que calzar con lo que manda la tienda. Lo que cambia es lo que se
 * lee en pantalla.
 *
 * Hasta el 2026-10-30 el panel mostraba el código pelado en la tabla del día
 * —`pending`— y el formulario decía `pending — paga al llegar`, o sea la
 * misma cosa dos veces y en dos idiomas. Quien abre una reserva un sábado es
 * la jefa de turno, en Pirque: la pantalla tiene que estar en español, y en
 * uno solo. El código de Shopify no se perdió, se dejó de mostrar donde no
 * le sirve a nadie.
 *
 * **Un código que no esté en la tabla se muestra tal cual.** Si algún día
 * Shopify inventa otro, o alguien escribe a mano en la planilla, ver el texto
 * crudo es mejor que ver una celda vacía: por lo menos se entiende que hay
 * algo que el panel no conoce.
 */
import { ESTADO_PAGO } from './columnas.ts';

/**
 * La palabra que se muestra, una sola por estado.
 *
 * **Una reserva que no pagó dice *Sin pagar*** (2026-12-07, lo pidió el
 * cliente: *"claridad y coherencia entre lo que se ingresó / lo que se
 * confirmó / lo que se pagó / lo que falta a pagar siempre, en cada vista"*).
 * Hasta ese día la misma reserva era *Por pagar* en la pastilla, en la caja de
 * Fudo y en el formulario, y *sin pagar* en los azulejos, el filtro y el
 * calendario. **Por pagar** queda solo para lo que el negocio le debe a su
 * gente (el Informe, los casilleros de pagos); **por cobrar**, para lo que
 * falta que entre de un cliente.
 */
export const PAGO_PALABRA: Record<string, string> = {
  [ESTADO_PAGO.pagado]: 'Pagada',
  [ESTADO_PAGO.abonado]: 'Abonada',
  [ESTADO_PAGO.pendiente]: 'Sin pagar',
  [ESTADO_PAGO.reembolsado]: 'Reembolsada',
  [ESTADO_PAGO.anulado]: 'Anulada',
  [ESTADO_PAGO.cancelado]: 'Cancelada'
};

/** Qué significa cada una, para el desplegable del formulario. */
export const PAGO_GLOSA: Record<string, string> = {
  [ESTADO_PAGO.pagado]: 'ya pagó todo',
  [ESTADO_PAGO.abonado]: 'pagó una parte',
  [ESTADO_PAGO.pendiente]: 'paga cuando llegue',
  [ESTADO_PAGO.cancelado]: 'avisó que no viene',
  [ESTADO_PAGO.reembolsado]: 'se le devolvió la plata',
  [ESTADO_PAGO.anulado]: 'se anuló antes de cobrarle'
};

/**
 * Los tres estados que liberan el cupo, en el orden en que se eligen a mano:
 * lo corriente es que alguien avise que no viene.
 *
 * **Esta lista es la única verdad sobre qué libera un lugar**: `ocupaLugar()`
 * la usa, y el formulario arma con ella su grupo "Ya no viene". Con dos
 * listas, el día que se agregue un estado el calendario y el formulario
 * dirían cosas distintas sobre la misma reserva.
 */
export const ESTADOS_QUE_LIBERAN: string[] = [
  ESTADO_PAGO.cancelado,
  ESTADO_PAGO.reembolsado,
  ESTADO_PAGO.anulado
];

/** Los dos en que la reserva sigue en pie, y la persona viene. */
export const ESTADOS_QUE_VIENEN: string[] = [
  ESTADO_PAGO.pagado,
  ESTADO_PAGO.abonado,
  ESTADO_PAGO.pendiente
];

/**
 * **El pago de una reserva, dicho igual venga de donde venga** (2026-11-11,
 * lo pidió el cliente: un solo vocabulario para Shopify, las cotizaciones y
 * las reservas a mano). Lo que se guarda es el código de Shopify; lo que se
 * lee, una de estas palabras.
 */
export const COMO_VIENE = [
  { estado: ESTADO_PAGO.pagado, icono: '✓', palabra: 'Pagada', glosa: 'ya pagó todo', tono: 'verde' },
  { estado: ESTADO_PAGO.abonado, icono: '½', palabra: 'Abonada', glosa: 'pagó una parte', tono: 'abonada' },
  { estado: ESTADO_PAGO.pendiente, icono: '○', palabra: 'Sin pagar', glosa: 'paga cuando llegue', tono: 'ambar' }
] as const;

/**
 * **El color de cada estado del pago, en un solo lugar** (2026-12-07): verde
 * la pagada, **verde punteado la abonada** —pagó, pero no todo; lo eligió el
 * cliente, igual que la barra del calendario y los azulejos del día, que ya
 * eran así—, ámbar la que no pagó, morado el canje y rojo la que ya no viene.
 * Lo usan la pastilla (`EstadoDelPago`), el ícono de la línea del día
 * (`IconoPago`) y la caja de Fudo. Hasta ese día la abonada era celeste en la
 * pastilla y en Fudo, y verde punteado en el calendario.
 */
export const CLASE_PAGO = {
  pagada: 'border-verde-fuerte/60 bg-verde/10 text-verde-texto',
  abonada: 'border-dashed border-verde-fuerte/70 bg-verde/5 text-verde-texto',
  sinPagar: 'border-ambar-fuerte/60 bg-ambar/10 text-ambar-texto',
  canje: 'border-morado-fuerte/60 bg-morado/10 text-morado-texto',
  yaNoViene: 'border-rojo-fuerte/60 bg-rojo/10 text-rojo-texto'
} as const;

/**
 * El estado del pago que dicen los cobros de una cotización: todo cubierto
 * es *Pagada*, algo es *Abonada* —con lo que entró—, nada es *Sin pagar*.
 * Sin total no hay qué dar por pagado.
 */
export function pagoPorCobros(total: number, pagado: number): { estado: string; abonado: number | null } {
  if (total > 0 && pagado >= total) return { estado: ESTADO_PAGO.pagado, abonado: null };
  if (pagado > 0) return { estado: ESTADO_PAGO.abonado, abonado: pagado };
  return { estado: ESTADO_PAGO.pendiente, abonado: null };
}

/** Los medios de pago que se ofrecen con un botón; el texto sigue libre. */
export const MEDIOS_RAPIDOS = ['Transferencia', 'Efectivo', 'Tarjeta'];

/** Si este estado deja libre la silla. */
export function liberaCupo(estado: string | null | undefined): boolean {
  return ESTADOS_QUE_LIBERAN.includes(String(estado || '').trim().toLowerCase());
}

/** `pending` -> "Sin pagar". Lo que no conozca, lo devuelve tal cual. */
export function pagoEnEspanol(estado: string | null | undefined): string {
  const e = String(estado || '').trim();
  return PAGO_PALABRA[e.toLowerCase()] || e;
}

/** "Sin pagar — paga cuando llegue", para las opciones del formulario. */
export function pagoConGlosa(estado: string): string {
  const glosa = PAGO_GLOSA[estado];
  return glosa ? `${pagoEnEspanol(estado)} — ${glosa}` : pagoEnEspanol(estado);
}

/**
 * **La reserva por canje** (2026-11-28, lo pidió el cliente: *"hay que
 * agregar la opción para la anfitriona y en el sistema de reserva que existe
 * por canje… marcar directamente porque canje con monto cero y pagado"*). No
 * es un estado aparte: es **Pagada, sin monto, con la nota *Canje*** (y lo que
 * se escriba después: *Canje · influencer*). Así el cupo, la preferencia de
 * quien paga y los filtros siguen funcionando igual. Como toda reserva anotada
 * pagada, le llega a pagos para revisarla (`marcasDePago()`).
 */
export const CANJE = 'Canje';

/** Si una reserva es un canje: pagada y con la nota que parte con *Canje*. */
export function esCanje(r: { estadoPago?: string | null; notaPago?: string | null }): boolean {
  return String(r.estadoPago ?? '').trim().toLowerCase() === ESTADO_PAGO.pagado
    && /^canje\b/i.test(String(r.notaPago ?? '').trim());
}
