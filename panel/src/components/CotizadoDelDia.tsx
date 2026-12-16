'use client';

/**
 * **Las cotizaciones en curso de un día, una por fila** (2026-12-01, lo pidió
 * el cliente con una foto del calendario de Reservas: *"todos deberían poder
 * apretar el botón una cotización pendiente y… abajo se muestran las
 * cotizaciones en una fila con las mismas informaciones, quién es el
 * vendedor… para que… siempre saben, ah, mira, aquí está cotizando esta
 * persona… y así me puedo coordinar"*).
 *
 * **También la ganada del día** (2026-12-16), con *✓ Ganada* en su columna, y
 * **🟣 Exclusivo** al lado del nombre de la que pidió el día entero.
 *
 * **Una sola pieza** para donde se abre la pastilla *N cotizaciones · N
 * posibles*: el calendario de Reservas, Turnos y la página del día. Cada fila
 * dice el cliente y su empresa, el N°, la gente, el total, en qué va y
 * **👤 quién la gestiona**; debajo, en chico, lo cotizado. Los datos son los de
 * `lib/cotizadoDelDia.ts`, los mismos que cuenta la pastilla.
 *
 * *Abrir* sale solo para quien entra a Cotizaciones; el encargado de turno y
 * la anfitriona ven la fila completa, con su monto (lo decidió el cliente), y
 * con eso saben a quién preguntarle. **El encargado de turno además la ve**
 * (2026-12-08, `verCotizacion`): *👁 Ver* abre el documento que vio el cliente,
 * en solo lectura.
 *
 * El mismo dato va en la misma columna en todas las filas (columnas de ancho
 * fijo, `data-columnas`); en el celular la fila se dobla.
 */
import EmpresaCliente from './EmpresaCliente';
import AyudaCorta from './AyudaCorta';
import { enPesos } from '@/lib/ocupacion';
import { linkACotizacion } from '@/lib/pasos';
import type { FilaCotizada } from '@/lib/cotizadoDelDia';
import { PastillaSinMandar, PASTILLA } from './Pastilla';
import { QUIEN_CRM } from '@/lib/notas';
import { enCorto, esFecha } from '@/lib/fechas';

/** **👤 Quién gestiona** una cotización o una reserva: la misma forma en todas partes. */
export function Gestiona({ nombre, className = '' }: { nombre?: string; className?: string }) {
  const n = String(nombre ?? '').trim();
  if (!n) return null;
  return <span className={`whitespace-nowrap text-[14px] text-hueso/80 ${className}`} title={`La gestiona ${n}`}>👤 {n}</span>;
}

const COLUMNAS = 'lg:grid lg:grid-cols-[minmax(0,2fr)_5rem_6.5rem_minmax(0,12rem)_6.5rem_minmax(0,1fr)_4.5rem] lg:items-center lg:gap-x-3';

export default function CotizadoDelDia({ filas, puedeAbrir, titulo, onCerrar }: {
  filas: FilaCotizada[];
  /** Si esta cuenta entra a Cotizaciones: si no, la fila no lleva *Abrir*. */
  puedeAbrir: boolean;
  /** *Cotizaciones del sáb 5 dic*: donde la lista se abre lejos de su día. */
  titulo?: string;
  onCerrar?: () => void;
}) {
  if (!filas.length) return null;
  return (
    <div className="mt-1 rounded-lg border border-rosa/30 px-3 py-2" data-fila-propia>
      {(titulo || onCerrar) && (
        <p className="flex items-center gap-2 border-b border-hueso/10 pb-1.5 text-[14px]">
          {titulo && <span className="font-semibold text-rosa-texto">{titulo}</span>}
          <span className="flex-1" />
          {onCerrar && <button type="button" className="boton boton-angosto" onClick={onCerrar}>Cerrar ▴</button>}
        </p>
      )}
      <ul className="divide-y divide-hueso/10" data-columnas="cotizado-del-dia">
        {filas.map((f) => (
          <li key={f.id} className="py-2 text-[14px]">
            <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${COLUMNAS}`}>
              <span className="min-w-0">
                <span className="font-semibold">{f.cliente || 'Sin cliente'}</span>{' '}
                <EmpresaCliente nombre={f.cliente} empresa={f.empresa} />
                {/* **🟣 Exclusivo, al lado del nombre** (2026-12-16): se ve de
                    un vistazo cuál pidió el día entero, ganada o en curso. */}
                {f.exclusivo && <>{' '}<span className={PASTILLA.exclusivo} title="Pidió el día exclusivo">🟣 Exclusivo</span></>}
              </span>
              <span data-columna="numero" className="whitespace-nowrap tabular-nums text-hueso/70">N° {f.folio}</span>
              <span data-columna="personas" className="whitespace-nowrap tabular-nums text-hueso/80">{f.personas} personas</span>
              <span data-columna="total" className="tabular-nums lg:text-right">
                {f.alternativas > 1
                  ? <>{f.alternativas} alternativas, <span className="whitespace-nowrap">de {enPesos(f.min)}</span> <span className="whitespace-nowrap">a {enPesos(f.max)}</span></>
                  : <b className="font-semibold">{enPesos(f.max)}</b>}
              </span>
              {/* Lo que sigue sin mandar, con la forma de su pastilla
                  (2026-12-07, `PastillaSinMandar`): no es gente posible. */}
              <span data-columna="estado" className="whitespace-nowrap text-hueso/70">
                {f.ganada
                  ? <span className={PASTILLA.ganada} title="Ya tiene su reserva">✓ Ganada</span>
                  : f.mandada === false
                  ? <PastillaSinMandar que={/candidato/i.test(f.estado) ? 'candidato' : 'borrador'} n={1} sinNumero />
                  : f.estado.toLowerCase()}
              </span>
              <span data-columna="vendedor" className="min-w-0">
                {f.vendedor ? <Gestiona nombre={f.vendedor} className="!whitespace-normal" />
                  : <span className="text-[14px] text-hueso/60">sin vendedor</span>}
              </span>
              <span data-columna="abrir" className="ml-auto lg:ml-0 lg:text-right">
                {puedeAbrir ? <a href={linkACotizacion(f.id, f.paso)} className="tecla boton">Abrir</a>
                  // **Quien no entra a Cotizaciones la ve, sin tocarla** (2026-12-08,
                  // `verCotizacion`): el documento que vio el cliente, en otra pestaña.
                  : f.token ? (
                    <a href={`/presupuesto/${f.token}`} target="_blank" rel="noopener noreferrer" className="tecla boton"
                      aria-label={`Ver la cotización N° ${f.folio}`} title="Ver la cotización (solo lectura)">👁 Ver</a>
                  ) : null}
              </span>
            </div>
            {/* Lo cotizado, en un renglón chico (lo pidió el cliente: *"sin gastar espacio de más"*). */}
            {f.productos && <p className="mt-0.5 text-[13px] leading-snug text-hueso/70">{f.productos}</p>}
            {/* **La última nota, en cursiva** (2026-12-16, lo pidió el cliente: *"el
                último comentario de la vendedora abajo en letras cursivas"*):
                completa, para todos los que ven la lista (lo eligió él). */}
            {f.nota && (
              <p data-nota className="mt-0.5 whitespace-pre-wrap break-words text-[14px] italic leading-snug text-hueso/80">
                <span aria-hidden>🗒 </span>{f.nota.texto}
                <span className="not-italic text-[13px] text-hueso/60">
                  {' · '}{f.nota.quien === QUIEN_CRM ? 'del CRM antiguo' : f.nota.quien}
                  {esFecha(f.nota.cuando.slice(0, 10)) ? `, ${enCorto(f.nota.cuando.slice(0, 10))}` : ''}
                </span>
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-1 flex items-center gap-1.5 border-t border-hueso/10 pt-2 text-[13px] text-hueso/70">
        {filas.some((f) => f.ganada) ? 'Las en curso no ocupan cupo todavía; la ganada ya tiene su reserva.' : 'No ocupan cupo todavía.'} <AyudaCorta tema="cotizadoDia" />
      </p>
    </div>
  );
}
