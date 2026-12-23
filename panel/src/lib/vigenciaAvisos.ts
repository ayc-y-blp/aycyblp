/**
 * **Un aviso solo se muestra mientras todavía se puede hacer algo con él**
 * (regla del cliente, 2026-12-23: *"establecer una regla de revisión que
 * comprueba estas lógicas antes de mostrar un aviso, y en caso de duda,
 * preguntar"*). Nació de *7 avisos de la recepción sin resolver* de días ya
 * cerrados; al revisar los demás aparecieron otros iguales: un cupo pedido para
 * un día que ya pasó, condiciones pedidas para una cotización perdida (con un
 * botón que el servidor rechazaba), *falta ganarla* de un evento pasado, que el
 * panel no deja ganar.
 *
 * Las preguntas, antes de mostrar uno:
 * 1. **¿Sigue vivo lo que avisa?** La cotización no se perdió, ni se canceló, ni
 *    se cayó sola (`cotizacionViva()`).
 * 2. **¿Todavía es a tiempo?** El día no pasó (`diaPorVenir()`), o no se cerró.
 * 3. **¿Lo que pide se puede hacer?** El botón al que lleva funciona en ese
 *    estado: si el servidor lo rechaza, el aviso sobra o tiene que decir otra
 *    cosa.
 * 4. **¿Hay plata de por medio?** Entonces no se va solo con la fecha: se va
 *    cuando alguien la resuelve (la cierra pagos).
 *
 * **`CUANDO_SE_VA` es la lista completa**: un tipo de aviso nuevo no compila si
 * no dice acá cuándo se va, y `lib/prueba.ts` los pasa a todos por un día
 * pasado, un día cerrado y una cotización muerta.
 */
import { estadoVisible, ESTADO_PRESUPUESTO, type Presupuesto } from './presupuestos.ts';
import { esFecha, type Fecha } from './fechas.ts';
import type { Pendiente } from './aprobaciones.ts';

const MUERTAS: string[] = [ESTADO_PRESUPUESTO.rechazado, ESTADO_PRESUPUESTO.noElegida, ESTADO_PRESUPUESTO.cancelada];

type ConEstado = Pick<Presupuesto, 'fecha'> & Partial<Pick<Presupuesto, 'estado' | 'idReserva'>>;

/** No se perdió, ni se canceló, ni se cayó sola al pasar su evento. */
export const cotizacionViva = (p: ConEstado, hoy: Fecha): boolean =>
  !MUERTAS.includes(estadoVisible(p as Presupuesto, hoy));

/** El día es hoy o viene. Sin fecha todavía, también. */
export const diaPorVenir = (fecha: string | undefined, hoy: Fecha): boolean => !esFecha(fecha ?? '') || fecha! >= hoy;

/** Un pedido del vendedor todavía se puede decidir: la cotización sigue y su día no pasó. */
export const pedidoVigente = (p: ConEstado, hoy: Fecha): boolean => cotizacionViva(p, hoy) && diaPorVenir(p.fecha, hoy);

/** Las pastillas de *Pendientes* de Cotizaciones, por su `clave`. */
export type AvisoCotizacion = 'mandar' | 'devolver' | 'saldo' | 'diferencia' | 'revisar' | 'ganar' | 'pasoSinGanar'
  | 'agenda' | 'pronto' | 'coordinar' | 'vencidas';
/** Los que van sueltos, fuera de *Pendientes*. */
export type AvisoSuelto = 'recepcion' | 'delSitio' | 'ojo' | 'liberarDia' | 'sobrecupoDelDia';

export const CUANDO_SE_VA: Record<Pendiente['tipo'] | AvisoCotizacion | AvisoSuelto, string> = {
  // La bandeja de Reservas.
  descuento: 'Al aprobarlo o rechazarlo. Es plata: también en un día cerrado.',
  cupo: 'Al decidirlo, o al pasar el día.',
  sobrecupo: 'Al ampliar o soltar, o al pasar el día.',
  exclusivo: 'Al decidirlo, si la cotización se cae, o al pasar el día.',
  pago: 'Al revisarlo. Es plata: también en un día cerrado.',
  descuentoVisto: 'Al verlo. Es plata: también en un día cerrado.',
  cuenta: 'Al confirmarla.',
  condiciones: 'Al decidirlas, si la cotización se cae, o al pasar el día.',
  acuerdos: 'Al verlos, si la cotización se cae, o al cerrar el día del evento.',
  caja: 'Al recibirla o revisarla. Es plata.',
  // Cotizaciones.
  mandar: 'Al confirmar el envío, o al pasar el evento.',
  devolver: 'Al anotar la devolución. Es plata.',
  saldo: 'Al pagarse, o cuando la mesa quedó cobrada y el día cerrado (pasa a ser una diferencia).',
  diferencia: 'Al corregir la cotización o anotar el pago. Es plata: la ve solo pagos.',
  revisar: 'Al revisar los cobros. Es plata.',
  ganar: 'Al ganarla. Si el evento pasó, dice otra cosa (pasoSinGanar).',
  pasoSinGanar: 'Al devolver la plata, darla por perdida o cambiarle la fecha.',
  agenda: 'Al contactarlo o mandarla, o al pasar el evento.',
  pronto: 'Al vencer, ganarse o perderse, o al pasar el evento.',
  coordinar: 'Al coordinarlo, o al pasar el evento.',
  vencidas: 'Al renovarla o cerrarla, o al pasar el evento.',
  // Sueltos.
  recepcion: 'Con ✓ Resuelto, o al cerrar el día.',
  delSitio: 'Al verla, si se cae, o al pasar el evento.',
  ojo: 'Al terminar el día, o al cerrarlo.',
  liberarDia: 'Al ganarla, si la cotización se cae, o al pasar el día. Una devolución pendiente sigue.',
  sobrecupoDelDia: 'Al ampliar o soltar, o al pasar el día.'
};
