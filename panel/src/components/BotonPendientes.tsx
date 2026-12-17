'use client';

/**
 * **🔔 Pendientes**: un solo botón, bien visible y plegable, con todo lo que
 * la cuenta tiene que trabajar en esa pantalla (2026-12-01, lo pidió el
 * cliente: *"en vez de un pop-up, que sea un botón muy visible, pendientes,
 * colapsable, y cuando abres pendientes tienes todas las notificaciones con lo
 * que tienes que trabajar. Y esto mismo aplicarlo para todas las
 * notificaciones"*).
 *
 * - **Parte cerrado, con su número** (lo eligió él): no empuja la pantalla.
 *   En rojo si algo está atrasado.
 * - **Lo de adentro se dibuja siempre** (escondido mientras está cerrado): hay
 *   piezas que cuentan lo suyo recién al montarse, como los casilleros de
 *   pagos.
 * - Sin nada pendiente, no se dibuja.
 *
 * `clase` y `claseCuerpo` dejan ponerlo dentro de una fila de botones
 * (Cotizaciones): el botón en la fila y lo abierto debajo, a todo el ancho.
 */
import { useState, type ReactNode } from 'react';

export const BOTON_PENDIENTES = 'tecla inline-flex min-h-[48px] items-center gap-2 rounded-2xl border-[3px] px-4 text-[16px] font-bold shadow-md';

export default function BotonPendientes({ n, rojo = false, children, clase = '', claseCuerpo = '', abiertoAlInicio = false, cargando = false }: {
  n: number; rojo?: boolean; children: ReactNode; clase?: string; claseCuerpo?: string; abiertoAlInicio?: boolean;
  /**
   * **Mientras se cuentan, el botón guarda su lugar** (2026-12-17, lo eligió el
   * cliente: *"no puede hacer estos saltos de posición"*): sin esto, en
   * Reservas aparecía un segundo después de cargar y empujaba todo hacia
   * abajo. Mientras `cargando`, se dibuja invisible con su mismo alto; si al
   * final no hay nada, se va una sola vez.
   */
  cargando?: boolean;
}) {
  // `?pendientes=1` (desde *Mi panel*) llega con el botón abierto.
  const [abierto, setAbierto] = useState(() => abiertoAlInicio
    || (typeof window !== 'undefined' && /[?&]pendientes=1/.test(window.location.search)));
  return (
    <>
      {n <= 0 && cargando && (
        <span aria-hidden data-pendientes-cargando
          className={`${BOTON_PENDIENTES} invisible max-lg:w-full max-lg:justify-center border-ambar-fuerte/80 ${clase}`}>
          <span>🔔</span> Pendientes <span className="rounded-full px-2 text-[15px]">0</span>
        </span>
      )}
      {n > 0 && (
        <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)} data-fila="fija" data-pendientes
          className={`${BOTON_PENDIENTES} max-lg:w-full max-lg:justify-center ${rojo ? 'border-rojo-fuerte/80 bg-rojo/[0.08] text-rojo-texto' : 'border-ambar-fuerte/80 bg-ambar/[0.10] text-ambar-texto'}
            ${abierto ? 'ring-2 ring-oro/60' : ''} ${clase}`}>
          <span aria-hidden>🔔</span> Pendientes
          <span className={`rounded-full px-2 text-[15px] tabular-nums text-white ${rojo ? 'bg-rojo-fuerte' : 'bg-ambar-fuerte'}`}>{n}</span>
          <span aria-hidden className="text-[13px] opacity-70">{abierto ? '▴' : '▾'}</span>
        </button>
      )}
      <div hidden={!abierto || n <= 0} className={claseCuerpo}>{children}</div>
    </>
  );
}
