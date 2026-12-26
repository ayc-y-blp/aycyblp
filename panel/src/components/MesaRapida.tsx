'use client';

/**
 * **La mesa, a un toque desde la tarjeta** (2026-12-01, lo pidió el cliente:
 * *"elegir mesa debería estar más visible, más accesible, sobre todo también
 * para anfitriona, lo usará bastante y al inicio de recibir los clientes"*;
 * eligió *en la tarjeta, sin abrirla* y *al marcar Llegó*).
 *
 * - **`BotonMesa`**: *🍽 Elegir mesa* (en dorado, para que se vea que falta) o
 *   *🍽 Mesa 11 ✎* si ya tiene. Va al lado de *Llegó / No vino* en la
 *   Recepción y de *Vino / No vino* en la línea de la página del día, sin
 *   abrir la reserva.
 * - **`PanelMesa`**: las teclas con las mesas de Fudo (`ElegirMesas` con
 *   `siempreAbierto`), en la página, bajo la tarjeta o la línea, con *Listo*,
 *   que guarda una sola vez. No flota: las tarjetas recortan lo que sale de
 *   su borde.
 *
 * Es la misma pieza de siempre para elegir (`ElegirMesas`): el formulario de
 * una reserva, *La mesa* y *✎ Editar* la siguen usando como estaban.
 */
import { useEffect, useState } from 'react';
import ElegirMesas from './ElegirMesas';
import { juntarMesas, mesasEscritas } from '@/lib/fudoVentas';

export function BotonMesa({ mesa, abierto, onClick, nombre, className = '' }: {
  mesa?: string;
  abierto: boolean;
  onClick: () => void;
  nombre?: string;
  className?: string;
}) {
  const elegidas = mesasEscritas(mesa ?? '');
  const texto = !elegidas.length ? 'Elegir mesa' : `${elegidas.length > 1 ? 'Mesas' : 'Mesa'} ${elegidas.join(', ')}`;
  return (
    <button type="button" aria-expanded={abierto} data-boton-mesa
      aria-label={`${elegidas.length ? 'Cambiar la mesa' : 'Elegir la mesa'}${nombre ? ` de ${nombre}` : ''}`}
      className={`tecla inline-flex min-h-[40px] items-center justify-center gap-1.5 break-words rounded-xl border-2 px-3
                  text-[15px] font-bold leading-tight sm:min-h-[44px] ${abierto ? 'border-oro bg-oro/15'
        : elegidas.length ? 'border-hueso/40 hover:bg-hueso/5' : 'border-oro text-oro hover:bg-oro/10'} ${className}`}
      onClick={onClick}>
      <span aria-hidden>🍽</span>
      <span>{texto}</span>
      {elegidas.length > 0 && <span aria-hidden className="font-normal text-hueso/60">✎</span>}
    </button>
  );
}

export function PanelMesa({ valor, fecha, propia, nombre, onGuardar, onCerrar }: {
  /** Lo guardado: *"11, 12"*. */
  valor: string;
  fecha?: string;
  /** El id de la reserva: sus propias mesas no cuentan como tomadas. */
  propia?: string | string[];
  nombre?: string;
  /** Se llama solo si cambió, ya juntado (`juntarMesas()`). */
  onGuardar: (valor: string) => void;
  onCerrar: () => void;
}) {
  const [borrador, setBorrador] = useState(valor);
  const listo = () => {
    const nuevo = juntarMesas([borrador]);
    if (nuevo !== juntarMesas([valor])) onGuardar(nuevo);
    onCerrar();
  };
  // Escape también cierra y guarda lo marcado, como las teclas de siempre.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); listo(); } };
    document.addEventListener('keydown', tecla, true);
    return () => document.removeEventListener('keydown', tecla, true);
  });
  const n = mesasEscritas(borrador).length;
  return (
    <div role="group" aria-label={nombre ? `La mesa de ${nombre}` : 'La mesa'} data-panel-mesa
      className="rounded-xl border-2 border-oro/70 bg-oro/[0.06] p-2.5">
      <div className="mb-2 flex items-center gap-2">
        <p className="min-w-0 flex-1 break-words text-[15px] font-bold">
          🍽 ¿En qué mesa{nombre ? <> se sienta <span className="whitespace-nowrap">{nombre.split(/\s+/)[0]}</span></> : ''}?
        </p>
        <button type="button" className="boton min-h-[44px] shrink-0 px-4 !font-bold" onClick={listo}>
          Listo{n ? ` · ${n}` : ''}
        </button>
      </div>
      <ElegirMesas siempreAbierto valor={borrador} onCambio={setBorrador} fecha={fecha} propia={propia} nombre={nombre} />
    </div>
  );
}
