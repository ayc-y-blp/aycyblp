'use client';

/**
 * **La firma de una cuenta para la cotización** (2026-12-01, lo pidió el
 * cliente: *"cada vendedor necesita su propia firma"*): su cargo, su teléfono
 * y su correo, los tres campos que van al pie del documento que recibe el
 * cliente, bajo su nombre. El nombre es el de la cuenta y no se cambia acá.
 *
 * **Una sola pieza** para la ficha de un vendedor (*Vendedores*) y para la
 * lista de *Firmas*, que es por donde entra operaciones.
 *
 * **Se guarda con su botón**, no sola: es lo que le llega al cliente (regla
 * *autoguardado*, caso 5). Quien no tiene el permiso `firmas` la ve escrita,
 * sin campos.
 */
import { useEffect, useState } from 'react';
import { avisar } from './AvisoFlotante';
import { Pastilla } from './Pastilla';
import { telefonoNormal, avisoTelefono, avisoCorreo, FORMATO_TELEFONO } from '@/lib/contacto';

export interface DatosFirma { cargo: string; telefono: string; correo: string }

const ENTRADA = 'min-h-[44px] w-full rounded-lg border-2 border-hueso/25 bg-tinta px-3 text-[16px] focus:border-oro focus:outline-none lg:min-h-[40px]';
const ROTULO = 'mb-1 block text-[13px] font-semibold uppercase tracking-widest text-hueso/60';

/** Lo que le falta a una firma, como aviso fino (nunca con forma de botón). */
export function FaltaEnFirma({ falta }: { falta: string[] }) {
  if (!falta.length) return null;
  return <Pastilla tipo="falta">falta su {falta.join(' y su ')}</Pastilla>;
}

export default function FirmaCuenta({ usuario, nombre, rolNombre, firma, puedeEditar, onGuardada }: {
  usuario: string; nombre: string;
  /** El nombre de su rol: lo que sale como cargo si no se escribe uno. */
  rolNombre: string;
  firma: DatosFirma; puedeEditar: boolean;
  onGuardada?: (f: DatosFirma) => void;
}) {
  const [f, setF] = useState<DatosFirma>(firma);
  const [guardada, setGuardada] = useState<DatosFirma>(firma);
  const [guardando, setGuardando] = useState(false);
  useEffect(() => { setF(firma); setGuardada(firma); }, [usuario, firma.cargo, firma.telefono, firma.correo]); // eslint-disable-line react-hooks/exhaustive-deps
  const sucio = f.cargo !== guardada.cargo || f.telefono !== guardada.telefono || f.correo !== guardada.correo;
  const malCorreo = avisoCorreo(f.correo);

  const guardar = async () => {
    setGuardando(true);
    try {
      const r = await fetch('/api/firmas', { method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, ...f }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.error) { avisar(d.error || 'No se pudo guardar la firma.', 'atencion'); return; }
      setF(d.firma); setGuardada(d.firma); onGuardada?.(d.firma);
      avisar(`Guardada: la firma de ${nombre}`);
    } finally { setGuardando(false); }
  };

  if (!puedeEditar) {
    const linea = [firma.cargo || rolNombre, firma.telefono, firma.correo].filter(Boolean).join(' · ');
    return <p className="text-[15px]">{linea || <span className="text-hueso/60">Sin datos todavía.</span>}</p>;
  }
  return (
    <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_12rem_minmax(0,1.2fr)_auto] lg:items-start">
      <label className="block">
        <span className={ROTULO}>Cargo</span>
        <input type="text" value={f.cargo} maxLength={80} className={ENTRADA} placeholder={rolNombre}
          aria-label={`Cargo de ${nombre}`} onChange={(e) => setF({ ...f, cargo: e.target.value })} />
      </label>
      <label className="block">
        <span className={ROTULO}>Teléfono</span>
        <input type="tel" inputMode="tel" value={f.telefono} className={`${ENTRADA} tabular-nums`} placeholder={FORMATO_TELEFONO}
          aria-label={`Teléfono de ${nombre}`} onChange={(e) => setF({ ...f, telefono: e.target.value })}
          onBlur={(e) => setF({ ...f, telefono: telefonoNormal(e.target.value) })} />
        {avisoTelefono(f.telefono) && <span className="mt-1 block text-[13px] leading-tight text-ambar-texto">{avisoTelefono(f.telefono)}</span>}
      </label>
      <label className="block">
        <span className={ROTULO}>Correo</span>
        <input type="email" value={f.correo} maxLength={120} className={ENTRADA} placeholder="nombre@empresa.cl"
          aria-label={`Correo de ${nombre}`} onChange={(e) => setF({ ...f, correo: e.target.value })} />
        {malCorreo && <span className="mt-1 block text-[13px] leading-tight text-ambar-texto">{malCorreo}</span>}
      </label>
      <div className="lg:pt-[25px]">
        <button type="button" disabled={!sucio || guardando || !!malCorreo} onClick={() => void guardar()}
          className={`boton min-h-[44px] w-full px-4 font-semibold lg:min-h-[40px] lg:w-auto ${sucio && !guardando ? 'border-oro text-oro' : 'opacity-50'}`}>
          {guardando ? 'Guardando…' : sucio ? 'Guardar firma' : '✓ Guardada'}
        </button>
      </div>
    </div>
  );
}
