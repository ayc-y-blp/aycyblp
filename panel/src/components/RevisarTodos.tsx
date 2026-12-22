'use client';

/**
 * **✓ Marcar todos como revisados** (2026-12-22, lo pidió el cliente con una
 * foto de *97 cosas que revisar*). El botón de `BandejaAprobaciones` y su
 * pregunta: cuántos pagos son, cuánto suman y cuántos quedan en la lista. Los
 * números los dice el servidor, y se marca justo lo que se vio
 * (`lib/revisarTodos.ts`).
 */
import { useState } from 'react';
import Dialogo from './Dialogo';
import { avisar } from './AvisoFlotante';
import { enPesos } from '@/lib/ocupacion';
import type { Repaso } from '@/lib/revisarTodos';

const pagos = (n: number) => `${n} ${n === 1 ? 'pago' : 'pagos'}`;

export default function RevisarTodos({ filas, onListo }: {
  /** Las filas de los pagos que se ven en la lista. */
  filas: number[];
  /** Las filas que quedaron revisadas: salen de la lista en el acto. */
  onListo: (filas: number[]) => void;
}) {
  const [repaso, setRepaso] = useState<Repaso | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(vistos?: Repaso['listos']) {
    setOcupado(true);
    try {
      const res = await fetch('/api/reservas/revisar/todos', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ filas, vistos })
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); if (res.status === 409) setRepaso(null); return; }
      if (!vistos) {
        if (!d.listos.length) avisar('A todos les falta el monto o el comprobante: míralos uno a uno.', 'atencion', 6000);
        else setRepaso(d);
        return;
      }
      setRepaso(null);
      avisar(`Revisado: ${pagos(d.marcadas.length)}, a tu nombre`
        + (d.cambiaron ? `. ${pagos(d.cambiaron)} cambiaron recién y siguen en la lista` : ''), d.cambiaron ? 'atencion' : 'ok', d.cambiaron ? 8000 : 3000);
      onListo(d.marcadas);
    } catch {
      avisar('No hay conexión: revisa si quedaron marcados antes de repetirlo.', 'atencion', 8000);
    } finally {
      setOcupado(false);
    }
  }

  const quedan = repaso ? repaso.sinMonto + repaso.sinComprobante : 0;
  return (
    <>
      <button type="button" disabled={ocupado} onClick={() => void pedir()} data-revisar-todos
        className="boton !min-h-[44px] !border-2 !border-verde-fuerte !text-[15px] !font-bold text-verde-texto max-lg:w-full lg:ml-auto">
        {ocupado && !repaso ? 'Contando…' : '✓ Marcar todos como revisados'}
      </button>
      {repaso && (
        <Dialogo titulo="Marcar todos como revisados" onCerrar={() => { if (!ocupado) setRepaso(null); }}>
          <p className="mt-3 text-[22px] font-bold leading-tight tabular-nums text-verde-texto">
            {pagos(repaso.listos.length)} · {enPesos(repaso.total)}
          </p>
          <p className="mt-1 text-[15px] text-hueso/80">Quedan revisados a tu nombre, cada uno en la bitácora.</p>
          {quedan > 0 && (
            <div className="mt-3 border-l-4 border-ambar-fuerte pl-3 text-[15px]">
              <p className="font-bold text-ambar-texto">{quedan === 1 ? 'Queda 1' : `Quedan ${quedan}`} en la lista, para mirar uno a uno:</p>
              {repaso.sinMonto > 0 && <p>{repaso.sinMonto} sin monto anotado o canje</p>}
              {repaso.sinComprobante > 0 && <p>{repaso.sinComprobante} sin su comprobante</p>}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 max-lg:flex-col">
            <button type="button" disabled={ocupado} onClick={() => void pedir(repaso.listos)}
              className="boton min-h-[44px] !border-verde-fuerte bg-verde-fuerte !text-[15px] !font-bold text-tinta">
              {ocupado ? 'Guardando…' : `✓ Sí, marcar ${pagos(repaso.listos.length)}`}
            </button>
            <button type="button" disabled={ocupado} className="boton min-h-[44px]" onClick={() => setRepaso(null)}>No, volver</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
