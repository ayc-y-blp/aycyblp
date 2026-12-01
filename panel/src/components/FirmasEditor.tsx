'use client';

/**
 * **Firmas de cotización** (2026-12-01): la firma de cada cuenta que cotiza,
 * una debajo de la otra. Es la pantalla de quien mantiene estos datos sin
 * entrar a *Vendedores* (operaciones); pagos, la gerencia y el administrador
 * tienen lo mismo dentro de la ficha de cada vendedor. Ver `FirmaCuenta`.
 */
import { useEffect, useState } from 'react';
import BandaSeccion from './BandaSeccion';
import Ayuda from './Ayuda';
import FirmaCuenta, { FaltaEnFirma, type DatosFirma } from './FirmaCuenta';
import { marcoTarjeta, LISTA_TARJETAS } from './TarjetaLista';

interface Cuenta extends DatosFirma { usuario: string; nombre: string; rolNombre: string; falta: string[] }

export default function FirmasEditor() {
  const [cuentas, setCuentas] = useState<Cuenta[] | null>(null);
  const [puedeEditar, setPuedeEditar] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch('/api/firmas').then((r) => r.json()).then((d) => {
      if (d.error) { setError(d.error); return; }
      setCuentas(d.cuentas ?? []); setPuedeEditar(!!d.puedeEditar);
    }).catch(() => setError('No se pudo cargar.'));
  }, []);
  const alGuardar = (usuario: string, f: DatosFirma) => setCuentas((l) => (l ?? []).map((c) => c.usuario !== usuario ? c
    : { ...c, ...f, falta: [...(!f.telefono ? ['teléfono'] : []), ...(!f.correo ? ['correo'] : [])] }));

  return (
    <div>
      <BandaSeccion tono="rosa" icono="✍" seccion="Cotizaciones" titulo="Firmas" ayuda={<Ayuda tema="firmas" />} />
      {error && <p className="text-rojo-texto">{error}</p>}
      {!cuentas && !error && <p className="text-hueso/70">Cargando…</p>}
      {cuentas && cuentas.length === 0 && <p className="text-hueso/70">No hay cuentas que coticen.</p>}
      <ul className={LISTA_TARJETAS}>
        {(cuentas ?? []).map((c) => (
          <li key={c.usuario} data-ficha className={`${marcoTarjeta(false, 'normal')} px-4 py-3`}>
            <p className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-[17px] font-bold leading-tight">{c.nombre}</span>
              <span className="text-[13px] text-hueso/70">{c.rolNombre}</span>
              <FaltaEnFirma falta={c.falta} />
            </p>
            <FirmaCuenta usuario={c.usuario} nombre={c.nombre} rolNombre={c.rolNombre} firma={c}
              puedeEditar={puedeEditar} onGuardada={(f) => alGuardar(c.usuario, f)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
