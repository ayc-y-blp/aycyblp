'use client';
/**
 * ***🗑 Eliminar*, para la anfitriona, en una reserva que anotó ella**
 * (2026-12-26, `lib/borrarReserva.ts`): el cliente terminó reservando por la
 * página y la de a mano quedaba ocupando lugar. La misma pieza en la Recepción
 * y en la página del día. Pregunta antes, porque se borra de verdad; con plata
 * anotada dice a quién avisarle. Lo decide el servidor.
 */
import { useState } from 'react';
import { avisar } from './AvisoFlotante';
import { CON_PLATA, preguntaEliminar } from '@/lib/borrarReserva';

export default function BotonEliminar({ r, plata, onListo }: {
  r: { fila: number; id?: string; nombre: string; personas: number };
  plata: boolean;
  onListo: () => void;
}) {
  const [borrando, setBorrando] = useState(false);
  async function eliminar() {
    if (plata) { avisar(CON_PLATA, 'atencion'); return; }
    if (!confirm(preguntaEliminar(r))) return;
    setBorrando(true);
    const res = await fetch(`/api/reservas/${r.fila}?id=${encodeURIComponent(r.id ?? '')}`, { method: 'DELETE' }).catch(() => null);
    const d = await res?.json().catch(() => null);
    setBorrando(false);
    if (!res?.ok || d?.error) { avisar(d?.error || 'No se pudo eliminar.', 'atencion'); return; }
    avisar(`${r.nombre || 'La reserva'}: eliminada`);
    onListo();
  }
  return (
    <button type="button" disabled={borrando} onClick={() => void eliminar()}
      className="boton min-h-[44px] whitespace-nowrap !border-2 max-sm:flex-1 !border-rojo-fuerte/70 !font-semibold text-rojo-texto">
      {borrando ? 'Eliminando…' : '🗑 Eliminar'}
    </button>
  );
}
