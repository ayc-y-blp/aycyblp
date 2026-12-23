/**
 * **Las condiciones de pago y los cobros al cliente** de una cotización
 * (2026-11-10).
 *
 * Se llama `cobros` y no `pagos` porque `pagos.ts` ya es el estado del pago
 * de una reserva, y `remuneraciones.ts` es la plata que sale al equipo. Esto
 * es la plata que **entra** de un cliente que cotizó un evento.
 *
 * **Se guardan los cobros, no una casilla de "pagado"**, igual que los
 * pagos al equipo: que el anticipo esté pagado se deduce de sumarlos. Un
 * pago parcial es un cobro más chico, y deshacer uno anotado por error es
 * borrar su fila.
 *
 * Puro: sin `googleapis`, para probarlo sin red.
 */
import { indices } from './columnas.ts';
import { esFecha, sumarDias, type Fecha } from './fechas.ts';
import { estadoNormal } from './presupuestos.ts';

export const HOJA_COBROS = 'Cobros';

export const COL_COBROS = {
  id: 'ID',
  presupuesto: 'ID Presupuesto',
  fecha: 'Fecha de pago',
  concepto: 'Concepto',
  monto: 'Monto',
  /** Cómo pagó: texto libre, como la nota de pago de una reserva. */
  medio: 'Medio',
  nota: 'Nota',
  registradoPor: 'Registrado por',
  cuando: 'Cuándo',
  // 2026-11-10, al final y por nombre: se agregan solas.
  /** El id del archivo en Google Drive. Vacío si no se subió. */
  comprobante: 'Comprobante',
  /**
   * **Quién revisó que la plata llegó**, y cuándo. Separa "el vendedor dice
   * que pagó" de "quien hace los pagos lo comprobó". Vacío es sin revisar.
   */
  revisadoPor: 'Revisado por',
  revisado: 'Revisado',
  /**
   * **El pago de una reserva anotada a mano** (2026-12-02, los pagos en
   * etapas): el `ID Orden` de la reserva (`MANUAL-…`). Un cobro es de una
   * cotización (`ID Presupuesto`) o de una reserva a mano, nunca de las dos.
   */
  reserva: 'ID Reserva'
} as const;
export const ENCABEZADO_COBROS: string[] = Object.values(COL_COBROS);

export const CONCEPTO_COBRO = {
  anticipo: 'Anticipo',
  saldo: 'Saldo',
  otro: 'Otro',
  /**
   * Plata que se le devuelve al cliente al cancelar (2026-11-11). Va en
   * negativo y la anota quien paga. Ver `lib/cancelacion.ts`.
   */
  devolucion: 'Devolución',
  /**
   * **Lo que una reserva a mano ya tenía anotado** antes de los pagos en
   * etapas (2026-12-02): su *Abonó* o su total pagado, pasado a un pago la
   * primera vez que se le anota otro. No pide comprobante: es de antes.
   */
  antes: 'Anotado antes'
} as const;
/**
 * El concepto de un cobro. **Es texto libre** desde el 2026-12-02 (los pagos
 * en etapas: *1º anticipo*, *2º anticipo*, *Pago final*, o lo que se
 * escriba); los de `CONCEPTO_COBRO` se escriben siempre igual.
 */
export type ConceptoCobro = string;

export interface Cobro {
  id: string;
  /** La cotización, o vacío si es el pago de una reserva a mano (`reserva`). */
  presupuesto: string;
  /** La reserva a mano (`MANUAL-…`), o vacío si es de una cotización. */
  reserva: string;
  fecha: Fecha;
  concepto: ConceptoCobro;
  /** En pesos. Puede ser negativo: una devolución. */
  monto: number;
  medio: string;
  nota: string;
  registradoPor: string;
  cuando: string;
  comprobante: string;
  revisadoPor: string;
  revisado: string;
  fila: number;
}

/* ---------- las condiciones ---------- */

export interface Condiciones {
  /** El anticipo en %. 0 es sin anticipo. Con un monto fijo, el % que representa. */
  pct: number;
  /** Si el anticipo es un monto acordado en pesos y no un %. */
  fijo: boolean;
  anticipo: number;
  saldo: number;
  /** Días antes del evento para el saldo. */
  dias: number;
  /** Hasta cuándo se paga el saldo, o `''` si todavía no hay día. */
  saldoHasta: string;
}

/**
 * **La única función que dice cuánto es el anticipo y cuándo vence el
 * saldo.** La usan la pantalla, el documento que recibe el cliente y —en la
 * Fase 4— el contrato, para que no vuelvan a decir cosas distintas.
 *
 * Lo de la cotización manda; lo que dejó en blanco lo pone Configuración.
 * El anticipo se redondea al peso y el saldo es la resta, así que los dos
 * suman el total siempre.
 */
export function condicionesDe(
  p: { anticipo: number | null; anticipoMonto?: number | null; saldoDias: number | null; fecha: string },
  total: number,
  cfg: { anticipoPct: number; saldoDias: number }
): Condiciones {
  const dias = p.saldoDias ?? cfg.saldoDias;
  // **Un monto acordado manda sobre el %** (2026-11-12): se negocia "págame
  // 500 más", no un porcentaje. Nunca más que el total.
  const monto = p.anticipoMonto && p.anticipoMonto > 0 ? Math.round(p.anticipoMonto) : 0;
  const fijo = monto > 0;
  const anticipo = fijo ? Math.min(monto, Math.max(0, total)) : Math.round((total * (p.anticipo ?? cfg.anticipoPct)) / 100);
  const pct = fijo ? (total > 0 ? Math.max(1, Math.round((anticipo * 100) / total)) : 1)
    : (p.anticipo ?? cfg.anticipoPct);
  return {
    pct, fijo, anticipo, saldo: total - anticipo, dias,
    saldoHasta: esFecha(p.fecha) ? sumarDias(p.fecha, -dias) : ''
  };
}

/* ---------- cuánto va pagado ---------- */

export interface EstadoCobros {
  pagado: number;
  /** Lo que falta del total. Nunca negativo. */
  falta: number;
  /** Lo que falta del anticipo. 0 si está cubierto o si no hay anticipo. */
  faltaAnticipo: number;
  /** Si el anticipo ya está pagado, o no hay anticipo. */
  anticipoListo: boolean;
  completo: boolean;
  /** Lo pagado por sobre el total, o 0. */
  deMas: number;
}

/**
 * Cuánto va pagado de una cotización.
 *
 * **Todo lo cobrado cuenta primero para el anticipo**, sin importar con qué
 * concepto se anotó: si el cliente pagó todo de una, el anticipo también
 * está pagado. El concepto es para leer los cobros, no para sumarlos.
 */
export function estadoCobros(c: Pick<Condiciones, 'anticipo'> & { total: number },
  cobros: Pick<Cobro, 'monto'>[]): EstadoCobros {
  const pagado = cobros.reduce((n, x) => n + x.monto, 0);
  const faltaAnticipo = Math.max(0, c.anticipo - pagado);
  return {
    pagado,
    falta: Math.max(0, c.total - pagado),
    faltaAnticipo,
    anticipoListo: faltaAnticipo === 0,
    // Sin total no hay qué dar por pagado: una cotización sin líneas
    // todavía no tiene precio.
    completo: c.total > 0 && pagado >= c.total,
    // **Un pago de más se guarda y se avisa** (2026-12-02, lo decidió el
    // cliente): puede ser propina o un extra; pagos lo revisa.
    deMas: c.total > 0 ? Math.max(0, pagado - c.total) : 0
  };
}

/**
 * **El nombre de un pago, solo** (2026-12-02, lo pidió el cliente: *"pagos
 * que llegan en distintas etapas… anticipo o segundo o tercer anticipo y
 * luego pago total"*, y eligió que se numeren solos): el que completa el
 * total es *Pago total* si es el primero y *Pago final* si no; los demás,
 * *1º anticipo*, *2º anticipo*… según cuántos pagos hay antes. Una
 * devolución y lo *Anotado antes* no cuentan como pago. Se puede cambiar a
 * mano: es solo el nombre.
 */
export function nombreDelPago(previos: Pick<Cobro, 'monto' | 'concepto'>[], monto: number, total: number): string {
  const pagos = previos.filter((c) => c.monto > 0 && c.concepto !== CONCEPTO_COBRO.devolucion);
  const pagado = previos.reduce((n, c) => n + c.monto, 0);
  const n = pagos.filter((c) => c.concepto !== CONCEPTO_COBRO.antes).length + 1;
  if (total > 0 && monto > 0 && pagado + monto >= total) return pagos.length ? 'Pago final' : 'Pago total';
  return `${n}º anticipo`;
}

/**
 * **Si un pago está esperando su comprobante** (2026-12-02, lo decidió el
 * cliente: *se anota y queda marcado*): uno que entró —no una devolución— sin
 * archivo. **El efectivo no**: no hay comprobante que subir. Lo *Anotado
 * antes* tampoco: es de antes de los pagos en etapas.
 */
export function faltaComprobante(c: Pick<Cobro, 'monto' | 'comprobante' | 'medio' | 'concepto'>): boolean {
  return c.monto > 0 && !c.comprobante && !/^\s*efectivo/i.test(c.medio ?? '')
    && c.concepto !== CONCEPTO_COBRO.antes && c.concepto !== CONCEPTO_COBRO.devolucion;
}

/** Los pagos de una reserva a mano, del más antiguo al más nuevo. */
export function cobrosDeReserva(cobros: Cobro[], idReserva: string): Cobro[] {
  if (!idReserva) return [];
  return cobros.filter((c) => c.reserva === idReserva)
    .sort((a, b) => (a.fecha + a.cuando).localeCompare(b.fecha + b.cuando));
}

/** Los cobros de una cotización, del más antiguo al más nuevo. */
export function cobrosDe(cobros: Cobro[], idPresupuesto: string): Cobro[] {
  if (!idPresupuesto) return [];
  return cobros.filter((c) => c.presupuesto === idPresupuesto)
    .sort((a, b) => (a.fecha + a.cuando).localeCompare(b.fecha + b.cuando));
}

/* ---------- la planilla ---------- */

/**
 * El concepto, limpio: los de `CONCEPTO_COBRO` siempre escritos igual, y
 * cualquier otro tal cual, hasta 40 letras (desde el 2026-12-02 es texto
 * libre). En blanco, *Otro*.
 */
function conceptoDe(v: unknown): ConceptoCobro {
  const t = String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!t) return CONCEPTO_COBRO.otro;
  return Object.values(CONCEPTO_COBRO).find((x) => x.toLowerCase() === t.toLowerCase()) ?? t;
}

/** Un monto en pesos que puede ser negativo: "−$20.000", "-20000". */
export function montoCobro(v: unknown): number {
  const t = String(v ?? '').replace(/[−–]/g, '-');
  const negativo = /^\s*-/.test(t);
  const n = Number(t.replace(/[^\d]/g, ''));
  return Number.isFinite(n) ? (negativo ? -n : n) : 0;
}

export function leerCobrosDe(filas: string[][]): Cobro[] {
  if (filas.length < 2) return [];
  const i = indices(filas[0], COL_COBROS);
  if (i.id === -1 || (i.presupuesto === -1 && i.reserva === -1)) return [];
  const en = (f: string[], k: number) => (k === -1 ? '' : String(f[k] ?? '').trim());
  const salida: Cobro[] = [];
  for (let n = 1; n < filas.length; n++) {
    const f = filas[n] ?? [];
    const id = en(f, i.id);
    const presupuesto = en(f, i.presupuesto);
    const reserva = presupuesto ? '' : en(f, i.reserva);
    const monto = montoCobro(en(f, i.monto));
    if (!id || (!presupuesto && !reserva) || !monto) continue;
    salida.push({
      id, presupuesto, reserva, monto,
      fecha: en(f, i.fecha).slice(0, 10),
      concepto: conceptoDe(en(f, i.concepto)),
      medio: en(f, i.medio), nota: en(f, i.nota),
      registradoPor: en(f, i.registradoPor), cuando: en(f, i.cuando),
      comprobante: en(f, i.comprobante),
      revisadoPor: en(f, i.revisadoPor), revisado: en(f, i.revisado),
      fila: n + 1
    });
  }
  return salida;
}

/** Un cobro para escribir: el de una cotización no necesita decir `reserva`. */
export type CobroNuevo = Omit<Cobro, 'fila' | 'reserva'> & { reserva?: string };

export function filaCobro(encabezado: string[], c: CobroNuevo): string[] {
  const i = indices(encabezado, COL_COBROS);
  const fila = new Array(Math.max(encabezado.length, ENCABEZADO_COBROS.length)).fill('');
  const poner = (k: number, v: string) => { if (k !== -1) fila[k] = v; };
  poner(i.id, c.id);
  poner(i.presupuesto, c.presupuesto);
  poner(i.fecha, c.fecha);
  poner(i.concepto, c.concepto);
  poner(i.monto, String(c.monto));
  poner(i.medio, c.medio);
  poner(i.nota, c.nota);
  poner(i.registradoPor, c.registradoPor);
  poner(i.cuando, c.cuando);
  poner(i.comprobante, c.comprobante);
  poner(i.revisadoPor, c.revisadoPor);
  poner(i.revisado, c.revisado);
  poner(i.reserva, c.reserva ?? '');
  return fila;
}

/**
 * Lo que llega del navegador, convertido en un cobro válido, o un mensaje
 * de qué falta. Un concepto inventado vuelve a *Otro*; un monto en cero no
 * es un cobro.
 */
export function limpiarCobro(e: Record<string, unknown>, hoy: Fecha):
  { cobro: Pick<Cobro, 'fecha' | 'concepto' | 'monto' | 'medio' | 'nota'> } | { error: string } {
  const monto = typeof e.monto === 'number' ? Math.round(e.monto) : montoCobro(e.monto);
  if (!monto) return { error: 'Falta el monto.' };
  const fecha = String(e.fecha ?? '').slice(0, 10);
  // **La fecha en que se pagó** (2026-12-02): la que se elige, nunca después
  // de hoy; sin elegir, hoy.
  if (esFecha(fecha) && fecha > hoy) return { error: 'La fecha del pago no puede ser después de hoy.' };
  return {
    cobro: {
      monto,
      fecha: esFecha(fecha) ? fecha : hoy,
      // En blanco lo nombra quien anota (`nombreDelPago()`), con los pagos de antes.
      concepto: String(e.concepto ?? '').trim() ? conceptoDe(e.concepto) : '',
      medio: String(e.medio ?? '').trim(),
      nota: String(e.nota ?? '').trim()
    }
  };
}

/** Un id que no choca aunque se anoten dos en el mismo milisegundo. */
export function nuevoIdCobro(): string {
  return `COB-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Los cobros que **falta revisar**: quien hace los pagos todavía no
 * comprobó que esa plata llegó. Una devolución (monto negativo) también se
 * revisa: es plata que salió.
 */
export function porRevisar<C extends Pick<Cobro, 'revisadoPor'>>(cobros: C[]): C[] {
  return cobros.filter((c) => !c.revisadoPor);
}

/**
 * Los archivos que se aceptan como comprobante, y hasta qué tamaño. **4 MB
 * porque Vercel no recibe más de 4,5 MB** en una petición; las fotos las
 * achica la pantalla antes de subirlas (`achicarFoto()`), así que una foto
 * de celular llega muy por debajo.
 */
export const TIPOS_COMPROBANTE = ['image/jpeg', 'image/png', 'image/webp', 'image/heic',
  'image/heif', 'application/pdf'];
export const MAX_COMPROBANTE = 4 * 1024 * 1024;

/**
 * **El contrato firmado, hasta 12 MB** (2026-12-03, lo pidió el cliente: un
 * PDF escaneado de varias hojas pasa de 4). Lo que pasa de 4 MB no cruza
 * Vercel: el navegador lo sube directo a Drive (`abrirSubidaDirecta()`).
 */
export const MAX_CONTRATO = 12 * 1024 * 1024;

/** Lo que sí cabe por Vercel; más grande, va directo a Drive. */
export const CABE_POR_EL_PANEL = MAX_COMPROBANTE;

/** Por qué no se acepta un archivo, o vacío si se acepta. */
export function problemaConArchivo(tipo: string, tamano: number, maximo = MAX_COMPROBANTE): string {
  if (!TIPOS_COMPROBANTE.includes(tipo)) return 'El comprobante tiene que ser una foto o un PDF.';
  if (tamano <= 0) return 'El archivo está vacío.';
  const mb = Math.round(maximo / 1024 / 1024);
  if (tamano > maximo) return `El archivo pasa de ${mb} MB. Si es un PDF, prueba con una foto o una captura.`;
  return '';
}

/* ---------- los avisos (2026-11-10) ---------- */

/** Cuántos días antes de que venza el saldo se empieza a avisar. */
export const DIAS_AVISO_SALDO = 7;

export interface AvisoCobro {
  id: string;
  /** El saldo que falta, o lo que falta para ganar. */
  monto: number;
  /** Días para que venza el saldo: negativo es vencido. */
  dias: number;
}

/**
 * Los avisos de plata de `/presupuestos`. Son dos, y piden cosas distintas:
 *
 * - **Pagaron el anticipo y no está ganada**: el cliente ya cumplió y nadie
 *   le tomó la fecha. Es el que más cuesta olvidar, porque otro puede
 *   reservar ese día mientras tanto.
 * - **El saldo de una ganada vence pronto, o ya venció**: dentro de
 *   `DIAS_AVISO_SALDO`, con lo que falta.
 *
 * Una cerrada (perdida, no elegida) no avisa nada. Puro: recibe los totales
 * ya calculados.
 */
export function avisosDeCobro(
  cotizaciones: {
    id: string; fecha: string; estado: string; idReserva: string;
    anticipo: number | null; saldoDias: number | null; total: number;
  }[],
  cobros: Pick<Cobro, 'presupuesto' | 'monto'>[],
  cfg: { anticipoPct: number; saldoDias: number },
  hoy: Fecha,
  cerrados: string[],
  /** Reservas con la mesa cobrada y el día cerrado: lo que falte es una diferencia, no un saldo (2026-12-23). */
  mesasCobradas: readonly string[] = []
): { anticipoSinGanar: AvisoCobro[]; anticipoPasado: AvisoCobro[]; saldo: AvisoCobro[]; diferencia: AvisoCobro[] } {
  const anticipoSinGanar: AvisoCobro[] = [];
  /** Pagó y el evento pasó sin ganarse: ya no se puede ganar, y hay plata sin decidir. */
  const anticipoPasado: AvisoCobro[] = [];
  const diferencia: AvisoCobro[] = [];
  const saldo: AvisoCobro[] = [];
  for (const p of cotizaciones) {
    if ((cerrados.includes(p.estado) || cerrados.includes(estadoNormal(p.estado))) && !p.idReserva) continue;
    // Una cancelada conserva su reserva (cancelada), pero ya no se le cobra:
    // lo que queda es devolver, y eso tiene su propio aviso.
    if (p.estado === 'Cancelada') continue;
    const cond = condicionesDe(p, p.total, cfg);
    const e = estadoCobros({ anticipo: cond.anticipo, total: p.total },
      cobros.filter((c) => c.presupuesto === p.id));
    if (!p.idReserva) {
      // Solo si de verdad hubo anticipo y se pagó: una sin anticipo no
      // tiene nada que avisar acá.
      if (cond.pct > 0 && e.pagado > 0 && e.anticipoListo) {
        (esFecha(p.fecha) && p.fecha < hoy ? anticipoPasado : anticipoSinGanar).push({ id: p.id, monto: e.pagado, dias: 0 });
      }
      continue;
    }
    if (e.falta > 0 && mesasCobradas.includes(p.idReserva)) { diferencia.push({ id: p.id, monto: e.falta, dias: 0 }); continue; }
    if (e.falta <= 0 || !cond.saldoHasta) continue;
    const dias = diasEntre(hoy, cond.saldoHasta);
    if (dias <= DIAS_AVISO_SALDO) saldo.push({ id: p.id, monto: e.falta, dias });
  }
  saldo.sort((a, b) => a.dias - b.dias);
  return { anticipoSinGanar, anticipoPasado, saldo, diferencia };
}

/** Días de `a` a `b`, contando con fechas de texto (sin `Date` y sus husos). */
export function diasEntre(a: Fecha, b: Fecha): number {
  if (a === b) return 0;
  const paso = a < b ? 1 : -1;
  let n = 0;
  let f = a;
  while (f !== b && Math.abs(n) < 4000) { f = sumarDias(f, paso); n += paso; }
  return n;
}

/**
 * **Cuándo se puede marcar ganada** (2026-11-11, lo decidió el cliente:
 * *"en contratos obviamente solo puede marcar ganado si está el contrato"*).
 * Con el anticipo pagado —o sin anticipo acordado— **o** con el contrato
 * firmado subido. Una de las dos basta: el contrato firmado es el
 * compromiso del cliente aunque la plata llegue después. La usan la ruta
 * `/convertir` y la ventana de cotizar, para que digan lo mismo.
 */
export function puedeGanar(anticipoListo: boolean, contratoFirmado: boolean): boolean {
  return anticipoListo || contratoFirmado;
}

/**
 * **Ganar sin ningún respaldo** (2026-11-12, lo reclamó el cliente: con
 * *Sin anticipo* se ganaba sin preguntar nada, sin un peso y sin contrato).
 * Sin ningún pago del evento y sin contrato firmado, la ventana de ganar
 * pregunta *¿Por qué la marcas ganada sin anticipo? ¿Tienes un contrato
 * firmado?*, y si se gana igual, la reserva queda **sujeta a espacio**:
 * nace *Por pagar* (`pagoPorCobros()`), así que `tienePrioridad()` la trata
 * igual que una de Shopify sin pago.
 */
export const ganaSinRespaldo = (pagado: number, contratoFirmado: boolean): boolean =>
  !(pagado > 0) && !contratoFirmado;
