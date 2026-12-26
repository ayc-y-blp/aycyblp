'use client';

/**
 * **La mesa de una reserva** (2026-11-17, lo pidió el cliente; lógica en
 * `lib/mesa.ts`). La misma pieza en la Recepción y en la página del día:
 *
 * - **Lo agregado**: la gente que se sumó, cada uno con su menú o *a la
 *   carta*, con − y + por opción (`ElegirAgregados`).
 * - **El valor final**: el total de la cuenta de la mesa en Fudo, con lo ya
 *   pagado incluido, y quién lo anotó.
 *
 * Los dos se guardan con un botón que dice lo que pasa —toman cupo y son
 * plata—, no solos. Sin permiso o fuera de hora, se leen y no se tocan.
 *
 * - **El cobro** (2026-11-23, `lib/cobroLocal.ts`): con el valor final
 *   anotado, *Ya pagado* y *Falta por cobrar*, y cómo pagó el resto —💵
 *   Efectivo, 🏦 Transferencia con la foto del comprobante o 💳 Tarjeta, o
 *   varios—. ***✓ Pagó todo*** la deja pagada. Solo con el permiso `caja`.
 */
import { useEffect, useState } from 'react';
import { prontoEnFudo } from './fudoNombres';
import AyudaCorta from './AyudaCorta';
import PrecioMenu from './PrecioMenu';
import ElegirMesas from './ElegirMesas';
import FudoMesa from './FudoMesa';
import type { ResumenVenta } from '@/lib/fudoVentas';
import { avisar } from './AvisoFlotante';
import {
  A_LA_CARTA, leerAgregados, escribirAgregados, limpiarValorFinal, partesMarcaMesa,
  pesosCL, leerPrecios, textoPrecios, precioDeLista, precioEnLaReserva, type Agregado
} from '@/lib/mesa';
import type { Acordado } from '@/lib/fudo';
import { FichaTitulo } from './TarjetaLista';
import { Pastilla } from './Pastilla';
import {
  MEDIOS_LOCAL, ICONO_MEDIO, faltaPorCobrar, faltaComprobanteMesa, yaPagado, leerCobroLocal, partesMarcaCobro, llevaTransferencia,
  type MedioLocal, type PagoLocal
} from '@/lib/cobroLocal';
import { cuentaUnida, enLaCuenta, faltasCon, partirCobro } from '@/lib/unidas';

/**
 * Los precios de una mesa (2026-11-29): los del sistema (`lista`, del local)
 * y los escritos para esta reserva (`propios`), con cómo cambiar uno.
 */
export interface PreciosDeLaMesa {
  lista: Record<string, number>;
  propios: Record<string, number>;
  poner: (menu: string, precio: number | null) => void;
}

/** Los propios sin uno, o con uno nuevo; sin los que son el del sistema. */
export function conPrecio(propios: Record<string, number>, lista: Record<string, number>,
  menu: string, precio: number | null): Record<string, number> {
  const llave = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const resto = Object.fromEntries(Object.entries(propios).filter(([n]) => llave(n) !== llave(menu)));
  return precio === null || precio === precioDeLista(lista, menu) ? resto : { ...resto, [menu]: precio };
}

export interface DatosMesa {
  fila: number;
  /** Su id (2026-11-25): si la fila se movió, el servidor la encuentra igual (`reservaDeLaFila()`). */
  id?: string;
  nombre: string;
  agregados?: string;
  valorFinal?: number | null;
  mesaCerrada?: string;
  /** En qué mesa se sentó (2026-11-28). */
  numeroMesa?: string;
  /** Las ventas de Fudo elegidas para esta reserva (2026-12-20): ids separados por coma. */
  ventasFudo?: string;
  /** El precio escrito de un menú en esta reserva (2026-11-29): *"Tradiciones=44000"*. */
  precios?: string;
  /** El pago, para cobrar la mesa (2026-11-23). Solo llega a quien tiene `caja`. */
  estadoPago?: string;
  monto?: number | null;
  abonado?: number | null;
  cobroLocal?: string;
  comprobanteCobro?: string;
  cobroCerrado?: string;
  asistencia?: string;
  /**
   * **Las reservas unidas** (2026-12-26, `lib/unidas.ts`): si vienen, `r` es la
   * suma de todas. El valor final y la mesa se guardan para el grupo y el cobro
   * se anota en cada una por lo que le falta.
   */
  unidas?: DatosMesa[];
}

/** El cobro de una reserva, en su ruta. Devuelve el efectivo que entró a la caja, o el error. */
async function pedirCobro(x: DatosMesa, metodo: 'POST' | 'DELETE' | 'PUT', lista?: PagoLocal[], archivo?: File | null): Promise<{ error?: string; efectivo: number }> {
  let cuerpo: FormData | undefined;
  if (metodo !== 'DELETE') {
    cuerpo = new FormData();
    if (lista) cuerpo.set('cobro', JSON.stringify(lista));
    if (archivo && (metodo === 'PUT' || llevaTransferencia(lista ?? []))) cuerpo.set('archivo', archivo);
  }
  const res = await fetch(`/api/reservas/${x.fila}/cobro${x.id ? `?id=${encodeURIComponent(x.id)}` : ''}`, { method: metodo, body: cuerpo });
  const d = await res.json().catch(() => ({}));
  return { error: !res.ok || d.error ? d.error || 'No se pudo guardar.' : undefined, efectivo: Number(d.efectivo) || 0 };
}

/**
 * **El cobro de una mesa, sea de una reserva o de varias unidas**: en un grupo,
 * un solo pago se parte en lo que le falta a cada una (`partirCobro()`). Va una
 * tras otra; si una falla, las demás quedan y la mesa sigue diciendo lo que falta.
 */
async function cobrarMesa(r: DatosMesa, metodo: 'POST' | 'DELETE' | 'PUT', lista: PagoLocal[] = [], archivo?: File | null, faltas?: number[]) {
  if (!r.unidas) return pedirCobro(r, metodo, metodo === 'POST' ? lista : undefined, archivo);
  const cuentan = enLaCuenta(r.unidas);
  const debe = faltas ?? cuentan.map((x) => faltaPorCobrar({ estadoPago: x.estadoPago ?? '', monto: x.monto ?? null,
    abonado: x.abonado ?? null, valorFinal: x.valorFinal, cobroCerrado: x.cobroCerrado }));
  const partes = partirCobro(lista, debe);
  const tocan = cuentan.map((x, i) => ({ x, parte: partes[i] })).filter(({ x, parte }) =>
    metodo === 'POST' ? parte.length > 0 : metodo === 'DELETE' ? !!x.cobroCerrado : faltaComprobanteMesa(x));
  let efectivo = 0;
  for (const { x, parte } of tocan) {
    const d = await pedirCobro(x, metodo, metodo === 'POST' ? parte : undefined, archivo);
    if (d.error) return { error: d.error, efectivo };
    efectivo += d.efectivo;
  }
  return { efectivo };
}

/**
 * **Cobrar la mesa** (2026-11-23, `lib/cobroLocal.ts`): lo ya pagado, lo que
 * falta y cómo pagó el resto. Una pieza aparte de `MesaReserva` para que su
 * estado no se mezcle con el de agregar y el valor final.
 */
function CobroMesa({ r, editable, revisado, onGuardado, onCobrando, inicio, propina = 0 }: {
  r: DatosMesa & { estadoPago: string };
  editable: boolean;
  /** Si pagos ya lo revisó: deshacerlo es de pagos. */
  revisado: boolean;
  onGuardado: () => void;
  /** Mientras se elige cómo pagó, la mesa esconde lo demás: así cabe en una pantalla. */
  onCobrando?: (si: boolean) => void;
  /** Los medios que Fudo dice, para partir con el formulario lleno (2026-12-07). */
  inicio?: PagoLocal[] | null;
  /** La propina que Fudo trae de esta mesa: se dice aparte, no se suma al cobro. */
  propina?: number;
}) {
  const [filas, setFilas] = useState<{ medio: MedioLocal; monto: string }[]>([]);
  const cobrando = filas.length > 0;
  useEffect(() => { onCobrando?.(cobrando); }, [cobrando]); // eslint-disable-line react-hooks/exhaustive-deps
  const huellaInicio = inicio ? inicio.map((p) => p.medio + p.monto).join('|') : '';
  useEffect(() => {
    if (inicio?.length) setFilas(inicio.map((p) => ({ medio: p.medio, monto: String(p.monto) })));
  }, [huellaInicio]); // eslint-disable-line react-hooks/exhaustive-deps
  const [archivo, setArchivo] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const junta = r.unidas ? cuentaUnida(r.unidas) : null;
  const pagado = junta ? junta.pagado : yaPagado({ estadoPago: r.estadoPago, monto: r.monto ?? null, abonado: r.abonado ?? null });
  const falta = junta ? junta.falta : faltaPorCobrar({ estadoPago: r.estadoPago, monto: r.monto ?? null, abonado: r.abonado ?? null,
    valorFinal: r.valorFinal, cobroCerrado: r.cobroCerrado });
  const hecho = leerCobroLocal(r.cobroLocal);
  const marca = partesMarcaCobro(r.cobroCerrado);
  const lista = filas.map((f) => ({ medio: f.medio, monto: Math.round(Number(f.monto.replace(/[^\d]/g, ''))) || 0 }));
  const suma = lista.reduce((s, p) => s + p.monto, 0);
  const conTransferencia = llevaTransferencia(lista.filter((p) => p.monto > 0));
  // **La foto de la transferencia ya no es obligatoria** (2026-12-20, lo pidió
  // el cliente: el dato del pago le llega muchas veces por WhatsApp). Sin ella
  // queda *falta comprobante* y se sube después.
  const listo = filas.length > 0 && suma === falta;
  const sinFoto = junta ? junta.sinFoto : faltaComprobanteMesa(r);
  const conFoto = r.unidas ? r.unidas.find((x) => x.comprobanteCobro) : r.comprobanteCobro ? r : undefined;

  async function subirDespues(f: File) {
    setGuardando(true);
    try {
      const d = await cobrarMesa(r, 'PUT', [], f);
      if (d.error) { avisar(d.error, 'atencion'); return; }
      avisar(`${r.nombre}: comprobante subido`);
      onGuardado();
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setGuardando(false);
    }
  }

  async function enviar(metodo: 'POST' | 'DELETE') {
    if (metodo === 'DELETE' && !confirm(`¿Deshacer el cobro de ${r.nombre}? La reserva vuelve a como estaba${
      hecho.some((p) => p.medio === 'Efectivo') ? ' y el efectivo sale de la caja chica' : ''}.`)) return;
    setGuardando(true);
    try {
      const d = await cobrarMesa(r, metodo, lista.filter((p) => p.monto > 0), archivo);
      if (d.error) { avisar(d.error, 'atencion'); if (r.unidas) onGuardado(); return; }
      avisar(metodo === 'POST' ? `${r.nombre}: pagó todo${d.efectivo ? ` · ${pesosCL(d.efectivo)} a la caja chica` : ''}`
        : `${r.nombre}: cobro deshecho`);
      setFilas([]); setArchivo(null);
      onGuardado();
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setGuardando(false);
    }
  }

  const elegir = (medio: MedioLocal) => {
    const otros = lista.reduce((s, p) => s + p.monto, 0);
    setFilas((f) => [...f, { medio, monto: String(Math.max(0, falta - otros)) }]);
  };
  const libres = MEDIOS_LOCAL.filter((m) => !filas.some((f) => f.medio === m));

  return (
    <div className="mt-2 border-t-2 border-hueso/10 pt-2" aria-label="El pago de la mesa">
      {/* Lo que ya está: pagado en el local, o lo que falta. */}
      {hecho.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-verde-texto">✓ Pagó todo en el local</p>
            <p className="mt-0.5 text-[15px] font-semibold">
              {hecho.map((p) => `${ICONO_MEDIO[p.medio]} ${p.medio} ${pesosCL(p.monto)}`).join(' · ')}
              {conFoto && (
                <a href={`/api/reservas/${conFoto.fila}/cobro`} target="_blank" rel="noreferrer"
                  className="ml-2 text-oro underline">📎 comprobante</a>
              )}
              {sinFoto && <Pastilla tipo="falta" className="ml-2 align-middle">falta comprobante</Pastilla>}
            </p>
            {propina > 0 && <LineaPropina propina={propina} cobrado={hecho.reduce((n, p) => n + p.monto, 0)} />}
            {marca && (
              <p className="text-[13px] text-hueso/65">
                lo cobró {marca.quien}{marca.cuando ? ` a las ${marca.cuando.slice(11)}` : ''}{revisado ? ' · ✓ revisado por pagos' : ''}
              </p>
            )}
          </div>
          {/* Con *Subir el comprobante*, en el celular los botones van al pie,
              repartidos: al lado apretaban el texto a una palabra por renglón. */}
          {editable && (
            <div className={`flex gap-2 ${sinFoto ? 'max-sm:w-full max-sm:[&>*]:flex-1' : ''}`}>
            {sinFoto && (
              <label data-subir-comprobante className={`boton min-h-[40px] cursor-pointer !border-ambar-fuerte/70 !text-[14px] !font-semibold text-ambar-texto ${
                guardando ? 'pointer-events-none opacity-50' : ''}`}>
                {guardando ? 'Subiendo…' : '📎 Subir el comprobante'}
                <input type="file" accept="image/*,application/pdf" className="sr-only"
                  onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void subirDespues(f); }} />
              </label>
            )}
            <button type="button" disabled={guardando} onClick={() => void enviar('DELETE')}
              className="boton min-h-[40px] !text-[14px] text-hueso/80">{guardando ? 'Deshaciendo…' : 'Deshacer'}</button>
            </div>
          )}
        </div>
      ) : (
        <p className="flex flex-wrap items-center gap-x-3 text-[15px]">
          <span>Ya pagado <b className="tabular-nums">{pesosCL(pagado)}</b></span>
          <span className={falta > 0 ? 'font-bold text-ambar-texto' : 'font-bold text-verde-texto'}>
            {falta > 0 ? <>Falta por cobrar <span className="tabular-nums">{pesosCL(falta)}</span></> : '✓ No falta nada por cobrar'}
          </span>
          <AyudaCorta tema="cobroMesa" />
        </p>
      )}
      {!hecho.length && propina > 0 && falta > 0 && <LineaPropina propina={propina} cobrado={falta} />}

      {/* Cómo pagó el resto: un toque elige el medio con todo lo que falta. */}
      {editable && !hecho.length && falta > 0 && filas.length === 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {MEDIOS_LOCAL.map((m) => (
            <button key={m} type="button" onClick={() => elegir(m)}
              className="boton min-h-[44px] flex-1 !border-oro/70 !text-[15px] !font-semibold">
              {ICONO_MEDIO[m]} {m}
            </button>
          ))}
        </div>
      )}

      {editable && filas.length > 0 && (
        <div className="mt-2 space-y-2 rounded-xl border-2 border-oro/60 bg-panel p-3">
          <ul className="space-y-1.5" aria-label={`Cómo pagó los ${pesosCL(falta)}`}>
            {filas.map((f, i) => (
              <li key={f.medio} className="flex items-center gap-2">
                {/* En el celular el nombre cede: el monto es lo que se escribe. */}
                <span className="w-[7.25rem] shrink-0 text-[15px] font-bold leading-tight sm:w-[9.5rem] sm:text-[16px]">{ICONO_MEDIO[f.medio]} {f.medio}</span>
                <span className="hidden text-[20px] font-bold sm:inline">$</span>
                <input inputMode="numeric" aria-label={`Monto en ${f.medio}`} value={f.monto} autoFocus={i === filas.length - 1}
                  onChange={(e) => setFilas((x) => x.map((y, j) => (j === i ? { ...y, monto: e.target.value.replace(/[^\d.]/g, '') } : y)))}
                  className="min-h-[44px] w-full min-w-[5.5rem] rounded-xl border-2 border-hueso/25 bg-tinta px-3 text-[18px] font-bold tabular-nums" />
                <button type="button" aria-label={`Quitar ${f.medio}`} onClick={() => setFilas((x) => x.filter((_, j) => j !== i))}
                  className="boton h-11 w-11 shrink-0 !text-[18px]">✕</button>
              </li>
            ))}
          </ul>
          {conTransferencia && (
            <label className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border-2 px-3 text-[15px] font-semibold ${
              archivo ? 'border-verde-fuerte/60 text-verde-texto' : 'border-dashed border-ambar-fuerte/70 text-ambar-texto'}`}>
              📎 {archivo ? archivo.name : 'Foto del comprobante (si la tienes; se puede subir después)'}
              <input type="file" accept="image/*,application/pdf" className="sr-only"
                onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
            </label>
          )}
          {suma !== falta && (
            <p className="text-[15px] font-semibold text-ambar-texto">
              {suma < falta ? `Faltan ${pesosCL(falta - suma)}` : `Sobran ${pesosCL(suma - falta)}: si es propina, va en la propina del día`}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!listo || guardando} onClick={() => void enviar('POST')}
              className="boton min-h-[48px] flex-1 !border-verde-fuerte bg-verde-fuerte !text-[16px] !font-bold text-tinta disabled:opacity-40">
              {guardando ? 'Guardando…' : `✓ Pagó todo · ${pesosCL(falta)}`}
            </button>
            {libres.length > 0 && suma < falta && (
              <span className="flex flex-wrap gap-2">
                {libres.map((m) => (
                  <button key={m} type="button" onClick={() => elegir(m)} className="boton min-h-[48px] !text-[15px]">
                    + {ICONO_MEDIO[m]} {m}
                  </button>
                ))}
              </span>
            )}
            {libres.length > 0 && suma >= falta && (
              <button type="button" onClick={() => elegir(libres[0])} className="boton min-h-[48px] !text-[15px]">+ Otro medio</button>
            )}
            <button type="button" className="boton min-h-[48px]" onClick={() => { setFilas([]); setArchivo(null); }}>Volver</button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * **La propina de la mesa, aparte** (2026-12-07, lo pidió el cliente: *"no se
 * respeta la propina… si la propina también se pagó en el local"*; eligió *en
 * una línea aparte*). Viene de Fudo. No se suma al cobro ni al valor final:
 * va a la propina del día, y así no se cuenta dos veces.
 */
function LineaPropina({ propina, cobrado }: { propina: number; cobrado: number }) {
  return (
    <p data-propina-mesa className="mt-0.5 text-[14px] font-semibold text-morado-texto">
      🧾 Propina en Fudo {pesosCL(propina)} · con la propina pagó {pesosCL(cobrado + propina)}
      <span className="font-normal text-hueso/65"> · va a la propina del día</span>
    </p>
  );
}

const etiqueta = (m: string) => (m === A_LA_CARTA ? '🍽 A la carta' : m);

/**
 * **Elegir qué comen**: un renglón por opción, con − y +. Las opciones las
 * arma `opcionesParaAgregar()`: los menús de la reserva, los del sitio y *a
 * la carta* al final.
 */
export function ElegirAgregados({ opciones, valor, onCambio, precios }: {
  opciones: string[];
  valor: Agregado[];
  onCambio: (v: Agregado[]) => void;
  /**
   * **El precio de cada menú, con su ✎** (2026-11-29, lo pidió el cliente:
   * *"ahí agrega menús y ahí falta el botón de editar el precio"*). La misma
   * pieza del formulario de reserva (`PrecioMenu`). Sin `precios`, no se
   * muestra.
   */
  precios?: PreciosDeLaMesa;
}) {
  const de = (m: string) => valor.find((a) => a.menu === m)?.cantidad ?? 0;
  const poner = (m: string, n: number) => onCambio(
    [...valor.filter((a) => a.menu !== m), ...(n > 0 ? [{ menu: m, cantidad: n }] : [])]);
  return (
    <ul className="space-y-1.5">
      {opciones.map((m) => {
        const n = de(m);
        return (
          <li key={m} className={`flex items-center gap-2 rounded-xl border-2 px-2 py-1 ${n > 0
            ? 'border-cielo-fuerte/60 bg-cielo/10' : 'border-hueso/15'}`}>
            <span className={`min-w-0 flex-1 text-[16px] leading-tight ${n > 0 ? 'font-bold' : ''}`}>
              {etiqueta(m)}
              {precios && m !== A_LA_CARTA && (
                <PrecioMenu menu={m} sistema={precioDeLista(precios.lista, m)}
                  precio={precioEnLaReserva(precios.propios, m, precioDeLista(precios.lista, m))}
                  onCambio={(p) => precios.poner(m, p)} />
              )}
            </span>
            <button type="button" aria-label={`Una menos de ${m}`} disabled={n === 0}
              className="boton h-11 w-11 shrink-0 !text-[22px] !font-bold disabled:opacity-30"
              onClick={() => poner(m, n - 1)}>−</button>
            <span className="w-8 shrink-0 text-center text-[20px] font-bold tabular-nums">{n}</span>
            <button type="button" aria-label={`Una más de ${m}`}
              className="boton h-11 w-11 shrink-0 !text-[22px] !font-bold"
              onClick={() => poner(m, n + 1)}>+</button>
          </li>
        );
      })}
    </ul>
  );
}

export default function MesaReserva({ r, opciones, editable, diaMismo = true, mesaEditable, onGuardado, compacta = false, acordado, cobrar = false, revisado = false, preciosLista, reservadas = 0, fecha, confirmaFudo = false, ventasDeOtras, enGrupo = false }: {
  /**
   * Dentro de unas unidas (2026-12-26): la mesa, Fudo y la cuenta van arriba,
   * en la del grupo; acá queda lo de esta reserva, sumar gente.
   */
  enGrupo?: boolean;
  /** El día de la reserva: con él, la venta de su mesa en Fudo (2026-12-01, `FudoMesa`). */
  fecha?: string;
  /** Las ventas de Fudo que ya eligió otra reserva del día (2026-12-20): id de la venta → reserva. */
  ventasDeOtras?: Record<string, { id: string; nombre: string }>;
  /** Cuántos trae la reserva, sin lo agregado: para decir en cuánto queda la mesa (2026-11-29). */
  reservadas?: number;
  /** El precio del local de cada menú, de *Productos*: con él, cada menú agregado lleva su ✎ (2026-11-29). */
  preciosLista?: Record<string, number>;
  /** Si esta cuenta cobra la mesa (`caja`): trae el pago en `r`. */
  cobrar?: boolean;
  /** Si pagos ya revisó el cobro. */
  revisado?: boolean;
  r: DatosMesa;
  /**
   * Lo acordado en su cotización (2026-11-20), si viene de una y esta cuenta
   * lo ve. Al anotar el valor final se muestra al lado, y si el valor queda
   * bajo lo acordado, avisa antes de guardar: casi siempre es una mesa
   * ingresada en Fudo con los precios de la carta.
   */
  acordado?: Acordado;
  opciones: string[];
  /** Si esta cuenta, a esta hora, puede anotar la mesa. */
  editable: boolean;
  /**
   * Si el día ya llegó (2026-12-05): sumar gente se prepara desde el lunes de
   * la semana; el valor final y cobrar la mesa, desde el mismo día.
   */
  diaMismo?: boolean;
  /** Si puede escribir en qué mesa va (2026-11-29): también antes de abrir, de hoy en adelante. */
  mesaEditable?: boolean;
  /**
   * Si pasa lo de Fudo al panel (2026-12-01, lo decidió el cliente: *"confirmar
   * que se ingresan los datos desde Fudo al panel… queda en mano de la encargada
   * de turnos"*): usar su total como valor final y cargar la reserva. La
   * anfitriona ve la venta y elige las mesas, nada más.
   */
  confirmaFudo?: boolean;
  /** Después de guardar: recargar lo que corresponda. */
  onGuardado: () => void;
  /** Sin el título, cuando lo que la rodea ya dice que es la mesa. */
  compacta?: boolean;
}) {
  const [modo, setModo] = useState<'' | 'agregar' | 'valor'>('');
  const [borrador, setBorrador] = useState<Agregado[]>([]);
  const [valorTexto, setValorTexto] = useState('');
  const [guardando, setGuardando] = useState(false);
  /** Mientras se cobra, lo demás de la mesa se esconde (2026-11-23). */
  const [cobrando, setCobrando] = useState(false);
  /** La venta de Fudo de esta mesa, y los medios para partir el cobro (2026-12-07). */
  const [ventaFudo, setVentaFudo] = useState<ResumenVenta | null>(null);
  const [inicioCobro, setInicioCobro] = useState<PagoLocal[] | null>(null);
  const lista = leerAgregados(r.agregados);
  // **Los precios de esta reserva** (2026-11-29): los de *Productos*, con lo
  // escrito encima. Se cambian con el ✎ y se guardan con lo agregado.
  const [preciosBorrador, setPreciosBorrador] = useState<Record<string, number>>({});
  const preciosAGuardar = () => textoPrecios(preciosBorrador);
  const marca = partesMarcaMesa(r.mesaCerrada);

  /** Lo del grupo va a su ruta; lo de una sola, a la suya. */
  const pedir = (cambios: object) => fetch(r.unidas ? '/api/reservas/unidas' : `/api/reservas/${r.fila}`, {
    method: r.unidas ? 'POST' : 'PATCH', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(r.unidas ? { ...cambios, grupo: r.id } : { ...cambios, id: r.id })
  });

  async function guardar(cambios: { agregados?: string; valorFinal?: number | null; numeroMesa?: string; precios?: string }, aviso: string) {
    setGuardando(true);
    try {
      const res = await pedir(cambios);
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); return; }
      avisar(aviso);
      if (cambios.numeroMesa !== undefined) prontoEnFudo();
      setModo('');
      onGuardado();
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setGuardando(false);
    }
  }

  /**
   * ***✓ Usar lo de Fudo*** (2026-12-07, lo eligió el cliente: *un botón toma
   * todo*): deja el valor final con el total de Fudo y la mesa cobrada con los
   * medios que Fudo dice. Si no se puede de un toque —los medios no suman lo
   * que falta—, guarda el valor final y deja el cobro lleno para completarlo.
   * Una transferencia va de un toque desde el 2026-12-20: su foto se sube
   * después (*📎 Subir el comprobante*).
   */
  async function tomarDeFudo(total: number, cobro: { lista: PagoLocal[]; directo: boolean }) {
    setGuardando(true);
    try {
      if (total !== r.valorFinal) {
        const res = await pedir({ valorFinal: total });
        const d = await res.json().catch(() => ({}));
        if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar el valor final.', 'atencion'); return; }
      }
      if (!cobro.directo) {
        setInicioCobro(cobro.lista);
        avisar(`${r.nombre}: valor final ${pesosCL(total)}. Revisa cómo pagó y confirma.`);
        onGuardado();
        return;
      }
      const d = await cobrarMesa(r, 'POST', cobro.lista, null, r.unidas && total !== r.valorFinal ? faltasCon(total, enLaCuenta(r.unidas)) : undefined);
      if (d.error) {
        avisar(`El valor final quedó en ${pesosCL(total)}, pero el cobro no se anotó: ${d.error || 'prueba de nuevo'}`, 'atencion');
        setInicioCobro(cobro.lista);
      } else {
        avisar(`${r.nombre}: ${pesosCL(total)} de Fudo, pagó todo${d.efectivo ? ` · ${pesosCL(d.efectivo)} a la caja chica` : ''}`);
      }
      onGuardado();
    } catch (e) {
      avisar(String(e), 'atencion');
    } finally {
      setGuardando(false);
    }
  }
  const cobraAca = cobrar && r.estadoPago !== undefined;

  const nBorrador = borrador.reduce((s, a) => s + a.cantidad, 0);
  // Tantos o más agregados que reservados, y distinto de lo ya guardado: se pregunta una vez.
  const [seguroSuma, setSeguroSuma] = useState(false);
  const dudaMismoGrupo = reservadas > 0 && nBorrador >= reservadas && !seguroSuma
    && escribirAgregados(borrador) !== escribirAgregados(lista);
  const valor = limpiarValorFinal(valorTexto);

  return (
    <section aria-label="La mesa" className="rounded-xl border-2 border-cielo-fuerte/40 bg-cielo/[0.05] p-3">
      {!compacta && <p className="flex"><FichaTitulo tono="cielo" icono="🍽" ancho="w-[10.5rem]">La mesa</FichaTitulo></p>}

      {/* Lo que ya tiene: lo agregado y el valor final, siempre a la vista. */}
      {/* Mientras se cobra y no se sumó nadie, *Nadie agregado* se esconde:
          así la ficha cabe en una pantalla (2026-11-23). */}
      {!(cobrando && !lista.length) && !r.unidas && <div className="mt-1 flex flex-wrap items-center gap-1.5">
        {lista.length ? lista.map((a) => (
          <span key={a.menu} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2
                                        border-cielo-fuerte/60 bg-cielo/10 px-2.5 py-0.5 text-[14px] font-bold text-cielo-texto">
            +{a.cantidad} {a.menu === A_LA_CARTA ? 'a la carta' : a.menu}
          </span>
        )) : <span className="text-[14px] text-hueso/65">Nadie agregado.</span>}
      </div>}
      {!enGrupo && <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <p className={`text-[15px] ${r.valorFinal != null ? 'font-bold' : 'text-hueso/65'}`}>
          🧾 {r.valorFinal != null
            ? <>Valor final {pesosCL(r.valorFinal)}{marca && <span className="font-normal text-hueso/65">
                {' '}· lo anotó {marca.quien}{marca.cuando ? ` a las ${marca.cuando.slice(11) || marca.cuando}` : ''}</span>}</>
            : 'Sin valor final todavía'}
        </p>
        {/* **En qué mesa se sentó** (2026-11-28, lo pidió el cliente: *"la
            anfitriona debería poder escribir a cuál mesa se asignó la
            reserva"*). Se guarda sola al salir del campo; va en la fila del
            valor final para que la ficha siga cabiendo en una pantalla. */}
        {/* Mientras se cobra se esconde: la mesa ya se anotó al llegar, y así
            la ficha del cobro sigue cabiendo en una pantalla. */}
        {cobrando ? null : (mesaEditable ?? editable) ? (
          <ElegirMesas className="ml-auto justify-end" valor={r.numeroMesa ?? ''} fecha={fecha} propia={r.unidas ? r.unidas.map((x) => x.id ?? '') : r.id} nombre={r.nombre}
            onCambio={(v) => void guardar({ numeroMesa: v }, v ? `${r.nombre}: mesa ${v}` : `${r.nombre}: sin mesa`)} />
        ) : r.numeroMesa && !r.unidas ? <span className="ml-auto text-[14px] font-bold">Mesa {r.numeroMesa}</span> : null}
      </div>}
      {acordado && r.valorFinal != null && r.valorFinal < acordado.total && (
        <p className="mt-1 text-[14px] font-semibold text-ambar-texto">
          ⚠ Bajo lo acordado en la cotización N° {acordado.folio} ({pesosCL(acordado.total)})
        </p>
      )}

      {/* **La venta de esta mesa en Fudo** (2026-12-01): sin Fudo conectado no dibuja nada. */}
      {fecha && !enGrupo && modo === '' && !cobrando && (
        <FudoMesa fecha={fecha} fila={r.fila} id={r.id} numeroMesa={r.numeroMesa} valorFinal={r.valorFinal}
          ventasFudo={r.ventasFudo} ventasDeOtras={ventasDeOtras}
          editable={editable && diaMismo && confirmaFudo} puedeValor={!r.cobroCerrado} onGuardado={onGuardado}
          sinCargar={!!r.unidas}
          onUsarTotal={(n) => { setValorTexto(String(n)); setModo('valor'); }}
          onVenta={setVentaFudo}
          faltaCon={cobraAca && !guardando ? (total) => r.unidas ? faltasCon(total, enLaCuenta(r.unidas)).reduce((n, x) => n + x, 0) : faltaPorCobrar({ estadoPago: r.estadoPago ?? '', monto: r.monto ?? null,
            abonado: r.abonado ?? null, valorFinal: total, cobroCerrado: r.cobroCerrado }) : undefined}
          onTomar={cobraAca ? (total, cobro) => void tomarDeFudo(total, cobro) : undefined} />
      )}

      {editable && modo === '' && !cobrando && (
        <div className="mt-2 flex flex-wrap gap-2">
          {!r.unidas && <button type="button" className="boton min-h-[44px] !border-cielo-fuerte/70 !font-semibold text-cielo-texto"
            onClick={() => { setBorrador(lista); setPreciosBorrador(leerPrecios(r.precios)); setModo('agregar'); }}>
            {lista.length ? '✎ Cambiar lo agregado' : '➕ Agregar a la mesa'}
          </button>}
          {/* Cobrada, el valor final queda fijo: cambiarlo descuadraría lo
              cobrado. Para cambiarlo se deshace el cobro primero. */}
          {!enGrupo && !r.cobroCerrado && diaMismo && (
            <button type="button" className="boton min-h-[44px] !font-semibold"
              onClick={() => { setValorTexto(r.valorFinal != null ? String(r.valorFinal) : ''); setModo('valor'); }}>
              🧾 {r.valorFinal != null ? 'Cambiar el valor final' : 'Anotar el valor final'}
            </button>
          )}
        </div>
      )}

      {editable && modo === 'agregar' && (
        <div className="mt-2 space-y-2 rounded-xl border-2 border-cielo-fuerte/60 bg-panel p-3">
          <p className="flex items-center gap-2 text-[16px] font-semibold">
            ¿Quién se sumó a la mesa, y qué come? <AyudaCorta tema="agregadosMesa" />
          </p>
          <ElegirAgregados opciones={opciones} valor={borrador} onCambio={setBorrador}
            precios={preciosLista ? {
              lista: preciosLista, propios: preciosBorrador,
              poner: (m, p) => setPreciosBorrador(conPrecio(preciosBorrador, preciosLista, m, p))
            } : undefined} />
          {/* **En cuánto queda la mesa** (2026-11-29): lo agregado se suma a
              lo reservado. Dicho antes de guardar, porque así una reserva de
              8 quedó en 16: se volvió a anotar al mismo grupo acá para
              cambiarle el precio. */}
          {reservadas > 0 && nBorrador > 0 && (
            <p data-mesa-queda className="text-[15px] font-semibold text-cielo-texto">
              La mesa queda en {reservadas + nBorrador}: {reservadas} de la reserva + {nBorrador} que {nBorrador === 1 ? 'se suma' : 'se suman'}.
            </p>
          )}
          {/* Tantos o más que los reservados casi nunca es gente nueva: se
              pregunta, y el otro botón guarda solo el precio. */}
          {dudaMismoGrupo && (
            <div className="rounded-xl border-2 border-ambar/60 bg-ambar/10 p-2.5" data-fila-propia>
              <p className="text-[15px] font-semibold text-ambar-texto">
                ¿Se sumaron {nBorrador} personas más, o es el mismo grupo con otro precio?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" disabled={guardando} className="boton min-h-[44px] flex-1 !font-semibold"
                  onClick={() => void guardar({ agregados: escribirAgregados(lista),
                    ...(preciosAGuardar() !== textoPrecios(leerPrecios(r.precios)) ? { precios: preciosAGuardar() } : {}) },
                    `${r.nombre}: mismo grupo, precio guardado`)}>
                  Es el mismo grupo: guardar solo el precio
                </button>
                <button type="button" disabled={guardando} className="boton min-h-[44px] flex-1 !font-semibold"
                  onClick={() => setSeguroSuma(true)}>
                  Sí, se sumaron {nBorrador}
                </button>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={guardando || dudaMismoGrupo || (escribirAgregados(borrador) === escribirAgregados(lista)
              && preciosAGuardar() === textoPrecios(leerPrecios(r.precios)))}
              className="boton min-h-[48px] flex-1 !border-verde-fuerte bg-verde-fuerte !text-[16px] !font-bold text-tinta disabled:opacity-40"
              onClick={() => void guardar({ agregados: escribirAgregados(borrador),
                ...(preciosAGuardar() !== textoPrecios(leerPrecios(r.precios)) ? { precios: preciosAGuardar() } : {}) },
                nBorrador ? `${r.nombre}: ${nBorrador} en la mesa` : `${r.nombre}: sin agregados`)}>
              {guardando ? 'Guardando…' : nBorrador ? `✓ Guardar · ${nBorrador} ${nBorrador === 1 ? 'agregado' : 'agregados'}`
                : '✓ Guardar · sin agregados'}
            </button>
            <button type="button" className="boton min-h-[48px]" onClick={() => setModo('')}>Volver</button>
          </div>
        </div>
      )}

      {editable && diaMismo && modo === 'valor' && (
        <div className="mt-2 space-y-2 rounded-xl border-2 border-oro/60 bg-panel p-3">
          <p className="flex items-center gap-2 text-[16px] font-semibold">
            <label htmlFor={`valor-${r.fila}`} className="flex-1">¿Cuánto fue la cuenta de la mesa?</label>
            <AyudaCorta tema="valorFinal" />
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[22px] font-bold">$</span>
            <input id={`valor-${r.fila}`} inputMode="numeric" autoFocus value={valorTexto}
              onChange={(e) => setValorTexto(e.target.value.replace(/[^\d.]/g, ''))}
              placeholder="264.000"
              className="min-h-[52px] w-full rounded-xl border-2 border-hueso/25 bg-tinta px-3 text-[22px] font-bold tabular-nums" />
          </div>
          {acordado && (
            <p className="text-[15px] font-semibold text-oro">
              📋 Lo acordado en la cotización N° {acordado.folio}: {pesosCL(acordado.total)} con IVA,
              sin lo que se haya sumado aparte.
            </p>
          )}
          {acordado && valor != null && valor < acordado.total && (
            <p className="rounded-lg border-2 border-ambar-fuerte/60 bg-ambar/10 px-3 py-2 text-[15px] font-semibold text-ambar-texto">
              ⚠ Es menos que lo acordado ({pesosCL(acordado.total)}). Revisa que en Fudo esté ingresada con los
              precios de la cotización antes de guardar.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {valorTexto.trim() ? (
              <button type="button" disabled={guardando || valor == null || valor === r.valorFinal}
                className="boton min-h-[48px] flex-1 !border-verde-fuerte bg-verde-fuerte !text-[16px] !font-bold text-tinta disabled:opacity-40"
                onClick={() => valor != null && void guardar({ valorFinal: valor }, `${r.nombre}: valor final ${pesosCL(valor)}`)}>
                {guardando ? 'Guardando…' : valor == null ? 'Escribe un monto'
                  : acordado && valor < acordado.total ? `✓ Guardar igual ${pesosCL(valor)}` : `✓ Guardar ${pesosCL(valor)}`}
              </button>
            ) : r.valorFinal != null ? (
              <button type="button" disabled={guardando}
                className="boton min-h-[48px] flex-1 !border-rojo-fuerte/60 !font-semibold text-rojo-texto"
                onClick={() => void guardar({ valorFinal: null }, `${r.nombre}: sin valor final`)}>
                Quitar el valor final
              </button>
            ) : null}
            <button type="button" className="boton min-h-[48px]" onClick={() => setModo('')}>Volver</button>
          </div>
        </div>
      )}

      {/* **El pago de la mesa** (2026-11-23): con el valor final, o si ya se cobró. */}
      {cobrar && !enGrupo && modo === '' && r.estadoPago !== undefined && (r.valorFinal != null || !!r.cobroLocal) && (
        <CobroMesa r={r as DatosMesa & { estadoPago: string }} editable={editable && diaMismo} revisado={revisado}
          inicio={inicioCobro} propina={ventaFudo?.propina ?? 0}
          onGuardado={() => { setCobrando(false); setInicioCobro(null); onGuardado(); }}
          onCobrando={(si) => { setCobrando(si); if (!si) setInicioCobro(null); }} />
      )}
    </section>
  );
}
