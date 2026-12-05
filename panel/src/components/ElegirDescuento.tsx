'use client';
/**
 * **🏷 El descuento de una reserva** (2026-12-05, lo pidió el cliente: *"al
 * poner una reserva se debe poder indicar las opciones de descuento"*). Una
 * sola pieza, en *Agregar / Editar reserva* (`ReservaForm`) y en *✎ Editar* de
 * la anfitriona (`EditarComprada`).
 *
 * - **Los de Configuración, un toque cada uno**, y *Otro %*: *Sin · 5% · 10% ·
 *   15% · Otro*. El elegido va relleno y con ✓.
 * - **Con descuento, el motivo es obligatorio** (*Convenio, Cliente frecuente,
 *   Cortesía, Reclamo*) y la nota, opcional.
 * - **Dice qué pasa al guardar**: el estándar vale al tiro; otro % queda por
 *   aprobar, salvo que quien lo pone pueda aprobarlo.
 * - Si a esta reserva no se le pone descuento acá (`porQueNoDescuenta()`), lo
 *   dice y no deja elegir.
 *
 * La lógica vive en `lib/descuentoReserva.ts` y el servidor la vuelve a
 * comprobar.
 */
import AyudaCorta from './AyudaCorta';
import { MOTIVOS_DESCUENTO, LARGO_NOTA_DESCUENTO, porcentajePedido, valeAlGuardar, type PedidoDescuento } from '@/lib/descuentoReserva';

const TECLA = 'tecla flex min-h-[40px] items-center justify-center gap-1 rounded-xl border-2 px-1 text-center '
  + 'text-[15px] font-bold leading-tight';
const SI = 'border-rosa-fuerte bg-rosa-fuerte text-white';
const NO = 'border-rosa-fuerte/70 text-rosa-texto hover:bg-rosa/10';
/** El elegido, además de relleno, con un anillo: se distingue sin leer. */
const ANILLO = 'ring-2 ring-rosa-fuerte/45 ring-offset-1 ring-offset-panel';

export default function ElegirDescuento({ valor, onCambio, estandar, puedeAprobar, cambiado, bloqueo = '', className = '', columna = false }: {
  valor: PedidoDescuento;
  onCambio: (p: PedidoDescuento) => void;
  /** Los descuentos estándar de Configuración. */
  estandar: number[];
  /** Si esta cuenta aprueba descuentos (permiso `aprobar`). */
  puedeAprobar: boolean;
  /** Si el descuento es distinto del que tiene la reserva: solo entonces se dice qué pasa al guardar. */
  cambiado: boolean;
  /** Por qué a esta reserva no se le pone descuento acá; vacío si se puede. */
  bloqueo?: string;
  className?: string;
  /**
   * Con los nombres en una columna (la de 5.75rem de *El pago*, en el
   * formulario de reserva). Así *Descuento* y *¿Por qué?* calzan con *Monto* y
   * *Cómo pagó* (regla *los formularios van alineados*) y no suman el renglón
   * del rótulo. Solo desde el computador: en el celular, el nombre va arriba.
   */
  columna?: boolean;
}) {
  const d = porcentajePedido(valor.descuento);
  const otro = d > 0 && !estandar.includes(d);
  // *Otro* abierto aunque todavía no tenga número: `descuento` en 0 con
  // `valor.descuento` distinto de null lo deja abierto.
  const otroAbierto = otro || (valor.descuento !== null && d === 0);
  const poner = (p: Partial<PedidoDescuento>) => onCambio({ ...valor, ...p });

  if (bloqueo) {
    return d > 0 ? (
      <div className={className}>
        <p className="text-[13px] font-semibold uppercase tracking-wide text-hueso/65">🏷 Descuento</p>
        <p className="mt-1 text-[14px] text-hueso/80"><strong className="text-rosa-texto">−{d}%</strong> · {bloqueo}</p>
      </div>
    ) : null;
  }

  // Con columna, cada renglón es nombre | valor desde el computador (en el
  // celular no caben los cinco botones al lado del nombre: va arriba).
  const fila = columna ? 'lg:grid lg:grid-cols-[5.75rem_minmax(0,1fr)] lg:items-start lg:gap-2' : '';
  const ROTULO = 'flex items-center gap-1 text-[13px] font-semibold uppercase tracking-wide text-hueso/65'
    + (columna ? ' lg:pt-2.5' : '');

  return (
    <div data-descuento className={className}>
      <div className={fila}>
        {/* En la columna de los nombres no cabe *🏷 Descuento ?*: el `?` va al
            final de los botones. */}
        <p className={ROTULO}>
          {columna ? <><span className="max-lg:hidden">Descuento</span><span className="lg:hidden">🏷 Descuento</span>
            <span className="lg:hidden"><AyudaCorta tema="descuentoReserva" /></span></>
            : <>🏷 Descuento <AyudaCorta tema="descuentoReserva" /></>}
        </p>
        <div className={`${columna ? 'max-lg:mt-1.5 grid-cols-[repeat(4,minmax(0,1fr))_minmax(4rem,1.3fr)] lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(4rem,1.3fr)_auto] gap-1' : 'mt-1.5 grid-cols-5 gap-1.5'} grid items-center`}>
          <button type="button" aria-pressed={d === 0 && !otroAbierto}
            onClick={() => onCambio({ descuento: null, motivo: '', nota: '' })}
            className={`${TECLA} ${d === 0 && !otroAbierto ? 'border-hueso/70 bg-hueso/15 text-hueso' : 'border-hueso/40 text-hueso/85 hover:bg-hueso/5'}`}>
            Sin
          </button>
          {estandar.slice(0, 3).map((n) => (
            <button key={n} type="button" aria-pressed={d === n} onClick={() => poner({ descuento: n })}
              className={`${TECLA} ${d === n ? `${SI} ${ANILLO}` : NO}`}>
              {d === n && !columna && <span aria-hidden className="max-lg:hidden">✓</span>}{n}%
            </button>
          ))}
          {/* *Otro*: apretado, la misma tecla pasa a ser el campo del %, en la
              misma fila. Así no suma un renglón. */}
          {otroAbierto ? (
            <label className={`${TECLA} ${SI} ${ANILLO} !gap-0.5 !px-1`}>
              <input type="number" min={1} max={100} step={1} inputMode="numeric" autoFocus={!otro}
                aria-label="Otro descuento, en %"
                value={d > 0 ? String(d) : ''} placeholder="?"
                onChange={(e) => poner({ descuento: e.target.value.trim() === '' ? 0 : porcentajePedido(e.target.value) })}
                className="h-8 w-full min-w-0 rounded bg-tinta px-1 text-center text-[15px] font-bold tabular-nums text-hueso
                           [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none" />
              <span aria-hidden>%</span>
            </label>
          ) : (
            <button type="button" aria-pressed={false} onClick={() => poner({ descuento: 0 })}
              className={`${TECLA} ${NO}`}>
              Otro
            </button>
          )}
          {columna && <span className="max-lg:hidden"><AyudaCorta tema="descuentoReserva" /></span>}
        </div>
      </div>

      {d > 0 && (
        <div className={`mt-1.5 ${fila}`}>
          <p className={ROTULO}>¿Por qué?</p>
          <div className={columna ? 'max-lg:mt-1' : 'mt-1'}>
            <div className="grid grid-cols-2 gap-1.5">
              {MOTIVOS_DESCUENTO.map((m) => (
                <button key={m} type="button" aria-pressed={valor.motivo === m} onClick={() => poner({ motivo: m })}
                  className={`${TECLA} !min-h-[36px] !text-[14px] ${valor.motivo === m ? SI : NO}`}>
                  {valor.motivo === m && <span aria-hidden>✓</span>}{m}
                </button>
              ))}
            </div>
            <input type="text" maxLength={LARGO_NOTA_DESCUENTO} value={valor.nota}
              onChange={(e) => poner({ nota: e.target.value })}
              aria-label="Nota del descuento" placeholder="Nota (opcional)"
              className="mt-1.5 h-10 w-full rounded border-2 border-hueso/20 bg-transparent px-3 text-[15px] focus:border-oro" />
            {cambiado && (
              valeAlGuardar(d, estandar, puedeAprobar) ? (
                <p className="mt-1 text-[13px] text-verde-texto">
                  ✓ Vale al guardar{!estandar.includes(d) ? ': lo apruebas tú' : ''}.
                </p>
              ) : (
                <p className="mt-1 text-[13px] font-semibold text-ambar-texto">
                  ⏳ El {d}% no es estándar: queda por aprobar.
                </p>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
