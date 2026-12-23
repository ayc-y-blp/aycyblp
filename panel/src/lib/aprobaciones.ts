/**
 * **La bandeja de aprobaciones** (2026-11-12, lo pidió el cliente): lo que
 * el gerente de operaciones —y quien paga y el administrador— tiene que
 * aprobar, apenas entra al panel. *"Hey, tienes que aprobar el descuento
 * extra que pidió la Fran"*.
 *
 * Hoy hay un solo tipo, el descuento fuera de lo estándar de una
 * rectificación. **Está armada para crecer**: cada cosa por aprobar es un
 * `Pendiente` con su tipo, y un tipo nuevo es una función más que agrega
 * los suyos a la lista. La pantalla dibuja cualquiera igual: quién pide qué,
 * para qué, por qué, y dos botones.
 *
 * Puro, sin red ni planilla.
 */
import { sinContador } from './datosPropios.ts';
import type { FechaHabil, Ocupacion, Reserva } from './tipos.ts';
import { ocupaLugar } from './ocupacion.ts';
import { estaRectificada, porAprobar, personasEfectivas, partesRectificacion } from './rectificacion.ts';
import { cupoPedidoDe } from './cupo.ts';
import { cupoAmpliado } from './sobrecupo.ts';
import type { Presupuesto } from './presupuestos.ts';
import { cotizacionViva, diaPorVenir, pedidoVigente } from './vigenciaAvisos.ts';
import { esExclusivo, exclusividadDe, plazoParaLiberar } from './exclusivo.ts';
import { pagoPorRevisar, descuentoPorVer, partesMarca, pendienteDePlata } from './plata.ts';
import { condicionesEspecialesDe, leerPedido, frasePedido, type Topes } from './condiciones.ts';
import { acuerdosPorRevisar, huellaDe } from './acuerdos.ts';
import { ESTADO_PAGO } from './columnas.ts';
import { esCanje } from './pagos.ts';
import { porRecibirDe, porRevisarCaja, partesRecibido, type Movimiento } from './caja.ts';
import { leerCobroLocal, sumaCobro, fraseCobro, faltaComprobanteMesa } from './cobroLocal.ts';
import { nombreConEmpresa } from './clientes.ts';

/** Lo que tienen todas las cosas por aprobar. */
interface Base {
  /** Única en la lista: sirve de `key` y para saber cuál se está guardando. */
  clave: string;
  fecha: string;
  /** Quién lo pidió; vacío si nadie lo pidió (un sobrecupo lo trae un pago). */
  pide: string;
  /** Cuándo lo pidió: *"2026-11-14 14:03"*. */
  cuando: string;
  motivo: string;
  comentario: string;
}

/** Un descuento sobre el estándar, de una rectificación. */
export interface PendienteDescuento extends Base {
  tipo: 'descuento';
  /** La fila de la reserva, que es lo que pide `/api/reservas/aprobar`. */
  fila: number;
  nombre: string;
  personas: number;
  porcentaje: number;
}

/** Un pedido de subir el cupo de un día (`lib/cupo.ts`). */
export interface PendienteCupo extends Base {
  tipo: 'cupo';
  cupoActual: number;
  cupoPedido: number;
  tomadas: number;
}

/** Un día que se pasó de su cupo: un pago entró sobre reservas sin pagar. */
export interface PendienteSobrecupo extends Base {
  tipo: 'sobrecupo';
  cupoActual: number;
  tomadas: number;
  exceso: number;
  /** A cuánto se amplía con un toque, sin pasar del recinto. */
  ampliarA: number;
  /** Si ampliando caben todos. */
  alcanza: boolean;
}

/**
 * **Un pedido de liberar un día para un evento exclusivo** (2026-11-12,
 * `lib/exclusivo.ts`). Lo decide quien tiene `exclusividad`.
 */
export interface PendienteExclusivo extends Base {
  tipo: 'exclusivo';
  /** La cotización: es lo que pide `/api/presupuestos/exclusivo`. */
  id: string;
  folio: string;
  cliente: string;
  invitados: number;
  /** Las otras reservas de ese día, y su gente: lo que habría que mover. */
  reservas: number;
  personas: number;
  faltan: number;
  enPlazo: boolean;
  diasMinimos: number;
  /** Si el día ya dejó de venderse por este pedido. */
  pausado: boolean;
}

/**
 * **La plata la confirma pagos** (2026-11-13, `plata.ts`): un pago de
 * reserva anotado a mano, que pagos todavía no revisó.
 */
export interface PendientePago extends Base {
  tipo: 'pago';
  fila: number;
  nombre: string;
  /** *Pagada* o *Abonada*. */
  estado: 'Pagada' | 'Abonada';
  monto: number | null;
  abonado: number | null;
  nota: string;
  /** Si se cobró en la mesa (2026-11-23, `cobroLocal.ts`): cuánto y cómo. */
  cobrado?: number;
  cobro?: string;
  /** Cobrada con transferencia y sin su foto (2026-12-20, `faltaComprobanteMesa()`). */
  sinComprobante?: boolean;
  /**
   * **Lo que pagó** (2026-12-01, `pagadoDe()`): lo cobrado en la mesa, lo
   * abonado, el monto o, sin monto, el valor final de la mesa. `null` si no
   * está anotado en ninguna parte.
   */
  pagado: number | null;
  /** Si `pagado` es el valor final de la mesa, porque la reserva no tiene monto. */
  deLaMesa?: boolean;
  /** Un canje: pagada sin monto, a propósito (`esCanje()`). */
  canje?: boolean;
}

/** Un descuento ya aplicado —estándar o aprobado— que pagos todavía no vio. */
export interface PendienteDescuentoVisto extends Base {
  tipo: 'descuentoVisto';
  fila: number;
  nombre: string;
  personas: number;
  porcentaje: number;
  /** Quién lo aprobó, si necesitó aprobación. */
  aprobo: string;
}

/** La cuenta o la tarifa de alguien, cambiada por quien no es pagos. */
export interface PendienteCuenta extends Base {
  tipo: 'cuenta';
  /** De qué lista es: decide la ruta y la pantalla de la ficha. */
  de: 'trabajador' | 'colaborador' | 'socio';
  /** El id del socio (`S-0001`), para abrir su tarjeta en `/vendedores`. */
  id?: string;
  nombre: string;
  /** Qué cambió, en palabras: *cuenta bancaria, pago por jornada*. */
  que: string;
}

/** Lo que se aprueba. Un tipo nuevo se suma a esta unión. */
/**
 * **Condiciones especiales que pidió un vendedor** (2026-11-23,
 * `condiciones.ts`): más devolución, menos anticipo, cancelar con menos aviso…
 * Las aprueba la gerencia general, el encargado de pagos o el administrador.
 */
export interface PendienteCondiciones extends Base {
  tipo: 'condiciones';
  /** La cotización: es lo que pide `/api/presupuestos/condiciones`. */
  id: string;
  folio: string;
  cliente: string;
  /** Lo pedido en una frase, con el tope de cada cosa. */
  pedido: string;
}

/**
 * **Acuerdos adicionales que pagos todavía no mira** (2026-11-23,
 * `acuerdos.ts`). Ya rigen —van al contrato—: se marcan vistos, no se
 * rechazan. Si algo no corresponde, se corrige en la cotización.
 */
export interface PendienteAcuerdos extends Base {
  tipo: 'acuerdos';
  id: string;
  folio: string;
  cliente: string;
  texto: string;
  /** La huella del texto que se muestra: `✓ Visto` marca justo ese. */
  huella: string;
}

/**
 * **La caja chica** (2026-11-23, `caja.ts`): una entrega que esta cuenta
 * tiene que confirmar (*Fernanda te entregó $120.000*), o, para pagos, cuántos
 * movimientos le quedan por revisar. Ninguno frena nada.
 */
export interface PendienteCaja extends Base {
  tipo: 'caja';
  que: 'recibir' | 'revisar';
  /** El movimiento por recibir; vacío en el resumen de pagos. */
  id: string;
  monto: number;
  /** Cuántos movimientos, en el resumen de pagos. */
  cuantos: number;
  /** Cuántas entregas se recibieron con otro monto: pagos las mira primero. */
  diferencias: number;
}

export type Pendiente = PendienteDescuento | PendienteCupo | PendienteSobrecupo | PendienteExclusivo
  | PendientePago | PendienteDescuentoVisto | PendienteCuenta | PendienteCondiciones | PendienteAcuerdos | PendienteCaja;

/** Los tipos que le llegan solo a pagos: se marcan vistos, no se rechazan. La caja tampoco se rechaza. */
export const DE_PAGOS = new Set<Pendiente['tipo']>(['pago', 'descuentoVisto', 'cuenta', 'acuerdos', 'caja']);

const porFecha = (a: Pendiente, b: Pendiente) => a.fecha.localeCompare(b.fecha) || a.cuando.localeCompare(b.cuando);

/** Los descuentos por aprobar, del día más antiguo al más nuevo: lo de hoy no puede esperar a lo de la otra semana. */
export function pendientesDeAprobar(reservas: Reserva[]): PendienteDescuento[] {
  const lista: PendienteDescuento[] = [];
  for (const r of reservas) {
    if (!ocupaLugar(r) || !estaRectificada(r) || !porAprobar(r)) continue;
    const p = partesRectificacion(r.rectificacion ?? '');
    lista.push({
      tipo: 'descuento', clave: `descuento-${r.fila}`, fila: r.fila, fecha: r.fecha,
      pide: p.quien || 'alguien', cuando: p.cuando, nombre: r.nombre || 'sin nombre',
      personas: personasEfectivas(r), porcentaje: Number(r.descuento) || 0,
      motivo: p.motivo, comentario: p.comentario
    });
  }
  return lista.sort(porFecha) as PendienteDescuento[];
}

/** Los pedidos de subir el cupo. `tomadas`: cuánta gente ya ocupa cada día. */
export function pendientesDeCupo(fechas: FechaHabil[], hoy: string, tomadas: Record<string, number> = {}): PendienteCupo[] {
  const lista: PendienteCupo[] = [];
  for (const f of fechas) {
    const p = cupoPedidoDe(f.cupoPedido);
    if (!p || p.cupo <= f.capacidad || !diaPorVenir(f.fecha, hoy)) continue;
    lista.push({
      tipo: 'cupo', clave: `cupo-${f.fecha}`, fecha: f.fecha, pide: p.quien || 'alguien', cuando: p.cuando,
      motivo: '', comentario: p.motivo, cupoActual: f.capacidad, cupoPedido: p.cupo,
      tomadas: tomadas[f.fecha] ?? 0
    });
  }
  return lista.sort(porFecha) as PendienteCupo[];
}

/**
 * Los días sobre su cupo. **Uno que ya tiene un pedido de cupo no se
 * repite**: el pedido es la misma decisión, con quién lo pidió.
 */
export function pendientesDeSobrecupo(
  dias: Pick<Ocupacion, 'fecha' | 'capacidad' | 'tomadas' | 'sobrecupo'>[],
  capacidadMaxima: number, hoy: string, conPedido: Set<string> = new Set()
): PendienteSobrecupo[] {
  const lista: PendienteSobrecupo[] = [];
  for (const d of dias) {
    if (!(d.sobrecupo > 0) || conPedido.has(d.fecha) || !diaPorVenir(d.fecha, hoy)) continue;
    const a = cupoAmpliado(d.tomadas, capacidadMaxima);
    lista.push({
      tipo: 'sobrecupo', clave: `sobrecupo-${d.fecha}`, fecha: d.fecha, pide: '', cuando: '',
      motivo: '', comentario: '', cupoActual: d.capacidad, tomadas: d.tomadas, exceso: d.sobrecupo,
      ampliarA: a.cupo, alcanza: a.alcanza
    });
  }
  return lista;
}

/**
 * Los pedidos de liberar un día. `folio` arma el número de la cotización
 * (el del grupo), para no importar acá la lógica de alternativas.
 */
export function pendientesDeExclusivo(
  presupuestos: Pick<Presupuesto, 'id' | 'fecha' | 'cliente' | 'empresaCliente' | 'invitados' | 'exclusivo' | 'exclusividad' | 'diaPausado' | 'idReserva' | 'estado'>[],
  reservas: Reserva[], hoy: string, diasMinimos: number, folio: (id: string) => string = (id) => id
): PendienteExclusivo[] {
  const lista: PendienteExclusivo[] = [];
  for (const p of presupuestos) {
    const d = exclusividadDe(p.exclusividad);
    if (d.estado !== 'pedida' || !esExclusivo(p.exclusivo) || !p.fecha || !pedidoVigente(p, hoy)) continue;
    const otras = reservas.filter((r) => r.fecha === p.fecha && ocupaLugar(r) && r.id !== p.idReserva);
    const plazo = plazoParaLiberar(p.fecha, hoy, diasMinimos);
    lista.push({
      tipo: 'exclusivo', clave: `exclusivo-${p.id}`, fecha: p.fecha, pide: d.quien || 'alguien', cuando: d.cuando,
      motivo: '', comentario: '', id: p.id, folio: folio(p.id), cliente: nombreConEmpresa(p.cliente || 'sin nombre', p.empresaCliente),
      invitados: Number(p.invitados) || 0, reservas: otras.length,
      personas: otras.reduce((n, r) => n + (Number(r.personas) || 0), 0),
      faltan: plazo.faltan, enPlazo: plazo.enPlazo, diasMinimos, pausado: !!p.diaPausado
    });
  }
  return lista.sort(porFecha) as PendienteExclusivo[];
}

/**
 * **Lo que pagó, para revisarlo** (2026-12-01, lo pidió el cliente con una foto
 * de *Pagos por revisar*: *"muestra también el total de lo que ha pagado en
 * esa vista"*). La fila decía *anotó el pago de Danae Gamboa* sin el monto
 * cuando la reserva no lo tenía (una que comió a la carta, o anotada sin
 * precio).
 *
 * - **Cobrada en la mesa**: lo cobrado ahí (`sumaCobro()`).
 * - **Abonada**: lo abonado.
 * - **Pagada**: el monto; **sin monto, el valor final de la mesa** (el total
 *   de su cuenta en Fudo), y lo dice (`deLaMesa`).
 * - **Un canje** paga $0, a propósito.
 * - Si no está en ninguna parte, `null`: la fila lo avisa, no se inventa.
 */
export function pagadoDe(r: Pick<Reserva, 'estadoPago' | 'monto' | 'abonado' | 'notaPago' | 'valorFinal' | 'cobroLocal'>):
  { pagado: number | null; deLaMesa?: boolean; canje?: boolean } {
  if (String(r.cobroLocal ?? '').trim()) return { pagado: sumaCobro(leerCobroLocal(r.cobroLocal)) };
  if (esCanje(r)) return { pagado: 0, canje: true };
  if (r.estadoPago === ESTADO_PAGO.abonado) return { pagado: (r.abonado ?? 0) > 0 ? Number(r.abonado) : null };
  if ((r.monto ?? 0) > 0) return { pagado: Number(r.monto) };
  if ((r.valorFinal ?? 0) > 0) return { pagado: Number(r.valorFinal), deLaMesa: true };
  return { pagado: null };
}

/**
 * **Cuánto suman los pagos de reserva por revisar** (2026-12-01): lo que dice
 * el casillero *Pagos por revisar*. Los que no tienen monto no suman.
 */
export function totalPagado(pendientes: readonly Pendiente[]): number {
  return pendientes.reduce((n, p) => n + (p.tipo === 'pago' ? p.pagado ?? 0 : 0), 0);
}

/**
 * **Los pagos de reserva por revisar** (2026-11-13). `deCotizacion`: los ids
 * de las reservas que salieron de una cotización, que se revisan por sus
 * cobros.
 */
export function pendientesDePago(reservas: Reserva[], deCotizacion: Set<string> | Record<string, unknown> = new Set()): PendientePago[] {
  const deCot = (id: string) => deCotizacion instanceof Set ? deCotizacion.has(id) : id in deCotizacion;
  const lista: PendientePago[] = [];
  for (const r of reservas) {
    if (!pagoPorRevisar(r, deCot(r.id))) continue;
    const m = partesMarca(r.pagoAnotado)!;
    lista.push({
      tipo: 'pago', clave: `pago-${r.fila}`, fila: r.fila, fecha: r.fecha, pide: m.quien || 'alguien',
      cuando: m.cuando, motivo: '', comentario: '', nombre: r.nombre || 'sin nombre',
      estado: r.estadoPago === ESTADO_PAGO.abonado ? 'Abonada' : 'Pagada',
      monto: r.monto ?? null, abonado: r.abonado ?? null, nota: String(r.notaPago ?? '').trim(),
      ...pagadoDe(r),
      ...(String(r.cobroLocal ?? '').trim() ? {
        cobrado: sumaCobro(leerCobroLocal(r.cobroLocal)), cobro: fraseCobro(leerCobroLocal(r.cobroLocal)),
        pide: partesMarca(r.cobroCerrado)?.quien || m.quien || 'alguien',
        ...(faltaComprobanteMesa(r) ? { sinComprobante: true } : {})
      } : {})
    });
  }
  return lista.sort(porFecha) as PendientePago[];
}

/** Los descuentos ya aplicados que pagos todavía no vio. */
export function pendientesDeDescuentoVisto(reservas: Reserva[]): PendienteDescuentoVisto[] {
  const lista: PendienteDescuentoVisto[] = [];
  for (const r of reservas) {
    if (!descuentoPorVer(r)) continue;
    const p = partesRectificacion(r.rectificacion ?? '');
    lista.push({
      tipo: 'descuentoVisto', clave: `visto-${r.fila}`, fila: r.fila, fecha: r.fecha,
      pide: p.quien || 'alguien', cuando: p.cuando, motivo: p.motivo, comentario: p.comentario,
      nombre: r.nombre || 'sin nombre', personas: personasEfectivas(r), porcentaje: Number(r.descuento) || 0,
      // *Aprobado · Verónica · 2026-11-14 14:03*: el del medio.
      aprobo: /^Aprobado · /.test(String(r.aprobacion ?? '')) ? String(r.aprobacion).split(' · ')[1] ?? '' : ''
    });
  }
  return lista.sort(porFecha) as PendienteDescuentoVisto[];
}

/**
 * Las cuentas y tarifas por confirmar, de trabajadores y extras. La fecha es
 * la del cambio: no hay un día del calendario detrás.
 */
export function pendientesDeCuenta(
  trabajadores: { nombre: string; porConfirmar?: string; activo?: boolean }[],
  colaboradores: { nombre: string; porConfirmar?: string; activo?: boolean }[],
  socios: { usuario: string; nombre: string; porConfirmar?: string }[] = []
): PendienteCuenta[] {
  const uno = (de: PendienteCuenta['de']) => (x: { nombre: string; porConfirmar?: string; usuario?: string }): PendienteCuenta[] => {
    const m = pendienteDePlata(x.porConfirmar);
    if (!m) return [];
    return [{ tipo: 'cuenta', clave: `cuenta-${de}-${x.usuario ?? x.nombre}`, de, nombre: x.nombre, que: sinContador(m.firma) || 'datos de pago',
      ...(x.usuario ? { id: x.usuario } : {}),
      fecha: m.cuando.slice(0, 10), pide: m.quien || 'alguien', cuando: m.cuando, motivo: '', comentario: '' }];
  };
  // **El trato de un socio que agregó un vendedor** (2026-11-20): llega
  // igual que una cuenta por confirmar, y se confirma con el mismo botón.
  return [...trabajadores.flatMap(uno('trabajador')), ...colaboradores.flatMap(uno('colaborador')),
    ...socios.flatMap(uno('socio'))].sort(porFecha) as PendienteCuenta[];
}

/** Todo junto, del día más antiguo al más nuevo. */
/** Los pedidos de condiciones especiales, de la cotización más próxima a la más lejana. */
export function pendientesDeCondiciones(
  presupuestos: Pick<Presupuesto, 'id' | 'fecha' | 'periodo' | 'cliente' | 'empresaCliente' | 'condicionesPedidas' | 'condicionesEspeciales' | 'estado' | 'idReserva'>[],
  topes: Topes, hoy: string, folio: (id: string) => string = (id) => id
): PendienteCondiciones[] {
  const lista: PendienteCondiciones[] = [];
  for (const p of presupuestos) {
    const d = condicionesEspecialesDe(p.condicionesEspeciales);
    const pedido = leerPedido(p.condicionesPedidas);
    if (d.estado !== 'pedida' || !Object.keys(pedido).length || !pedidoVigente(p, hoy)) continue;
    lista.push({
      tipo: 'condiciones', clave: `condiciones-${p.id}`, fecha: p.fecha || '', pide: d.quien || 'alguien',
      cuando: d.cuando, motivo: d.nota, comentario: '', id: p.id, folio: folio(p.id),
      cliente: nombreConEmpresa(p.cliente || 'sin nombre', p.empresaCliente), pedido: frasePedido(pedido, topes)
    });
  }
  return lista.sort(porFecha) as PendienteCondiciones[];
}

/** Las cotizaciones en carrera o ganadas con acuerdos adicionales que pagos no ha visto. */
export function pendientesDeAcuerdos(
  presupuestos: Pick<Presupuesto, 'id' | 'fecha' | 'cliente' | 'empresaCliente' | 'estado' | 'idReserva' | 'acuerdos' | 'acuerdosRevisados' | 'creadoPor'>[],
  /** Con el día del evento cerrado, mirar el acuerdo ya no cambia nada (2026-12-23). */
  hoy: string, diasCerrados: readonly string[],
  folio: (id: string) => string = (id) => id
): PendienteAcuerdos[] {
  return presupuestos
    .filter((p) => cotizacionViva(p, hoy) && !diasCerrados.includes(p.fecha) && acuerdosPorRevisar(p))
    .map((p) => ({
      tipo: 'acuerdos' as const, clave: `acuerdos-${p.id}`, fecha: p.fecha || '', pide: p.creadoPor || 'alguien',
      cuando: '', motivo: '', comentario: '', id: p.id, folio: folio(p.id), cliente: nombreConEmpresa(p.cliente || 'sin nombre', p.empresaCliente),
      texto: String(p.acuerdos).trim(), huella: huellaDe(p.acuerdos)
    }))
    .sort(porFecha) as PendienteAcuerdos[];
}

/**
 * **Lo de la caja chica para esta cuenta** (2026-11-23): las entregas que le
 * hicieron y no confirma, si recibe; y, si revisa, un aviso con cuántos
 * movimientos faltan.
 */
export function pendientesDeCaja(movs: Movimiento[], cuenta: { usuario: string; nombre?: string },
  o: { recibe: boolean; revisa: boolean }): PendienteCaja[] {
  const lista: PendienteCaja[] = [];
  if (o.recibe) {
    for (const m of porRecibirDe(movs, cuenta)) {
      lista.push({ tipo: 'caja', que: 'recibir', clave: `caja-${m.id}`, id: m.id, fecha: m.fecha, pide: m.quien || 'alguien',
        cuando: m.cuando, motivo: '', comentario: m.detalle, monto: m.monto, cuantos: 1, diferencias: 0 });
    }
  }
  if (o.revisa) {
    const falta = porRevisarCaja(movs);
    if (falta.length) {
      const dif = falta.filter((m) => { const r = partesRecibido(m); return !!r && r.monto !== m.monto; }).length;
      const primero = [...falta].sort((a, b) => a.cuando.localeCompare(b.cuando))[0];
      lista.push({ tipo: 'caja', que: 'revisar', clave: 'caja-revisar', id: '', fecha: primero.fecha, pide: '',
        cuando: '', motivo: '', comentario: '', monto: falta.reduce((s, m) => s + m.monto, 0),
        cuantos: falta.length, diferencias: dif });
    }
  }
  return lista;
}

export function juntarPendientes(...listas: Pendiente[][]): Pendiente[] {
  return listas.flat().sort(porFecha);
}
