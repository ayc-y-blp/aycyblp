'use client';

/**
 * **Revisar los días cerrados** (2026-12-07), en Configuración → Mantención.
 * Solo el administrador (`mantencion`).
 *
 * Lo pidió el cliente al pedir que el día se cierre solo con todo resuelto:
 * *"y reabre los días que no cumplen con estos requisitos, avísame antes con
 * instrucciones exactas"*. Esta ventana es el control: **muestra cada día
 * cerrado que no cumple y qué le falta antes de tocar nada**, deja elegir
 * cuáles reabrir y no reabre sin que alguien marque que revisó la lista.
 *
 * Reabrir no borra nada: el día vuelve a abrirse con todo lo anotado, y se
 * cierra de nuevo desde Turnos cuando esté resuelto. La regla vive en
 * `diasCerradosQueNoCumplen()` (`lib/cierreDelDia.ts`).
 */
import Link from 'next/link';
import { useState } from 'react';
import Dialogo from './Dialogo';
import CualBase from './CualBase';
import AyudaCorta from './AyudaCorta';
import { FichaTitulo, marcoDentro } from './TarjetaLista';
import { usarPuede } from './SesionCliente';
import { enPalabras } from '@/lib/fechas';
import type { DiaQueNoCumple } from '@/lib/cierreDelDia';

interface Vista {
  cerrados: number;
  dias: DiaQueNoCumple[];
  nombrePlanilla?: string;
  entorno?: 'produccion' | 'prueba' | '';
}

const n = (c: number, uno: string, varios: string) => `${c} ${c === 1 ? uno : varios}`;

export default function RevisarDiasCerrados() {
  const puede = usarPuede('mantencion');
  const [abierta, setAbierta] = useState(false);
  const [vista, setVista] = useState<Vista | null>(null);
  const [elegidos, setElegidos] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [revisado, setRevisado] = useState(false);
  const [reabriendo, setReabriendo] = useState(false);
  const [hecho, setHecho] = useState<string[] | null>(null);

  if (!puede) return null;

  async function abrir() {
    setAbierta(true); setVista(null); setError(''); setRevisado(false); setHecho(null);
    try {
      const r = await fetch('/api/mantencion/dias-cerrados');
      const d = await r.json();
      if (!r.ok || d.error) { setError(d.error || 'No se pudo revisar.'); return; }
      setVista(d);
      // **Todos elegidos de partida**: es lo que pidió el cliente; se saca el que no.
      setElegidos(new Set((d.dias as DiaQueNoCumple[]).map((x) => x.fecha)));
    } catch (e) { setError(String(e)); }
  }

  function elegir(fecha: string) {
    setElegidos((antes) => {
      const s = new Set(antes);
      if (s.has(fecha)) s.delete(fecha); else s.add(fecha);
      return s;
    });
  }

  async function reabrir() {
    setReabriendo(true); setError('');
    try {
      const r = await fetch('/api/mantencion/dias-cerrados', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fechas: [...elegidos], confirmado: revisado })
      });
      const d = await r.json();
      if (!r.ok || d.error) { setError(d.error || 'No se pudo reabrir.'); return; }
      setHecho(d.reabiertos ?? []);
    } catch (e) { setError(String(e)); }
    finally { setReabriendo(false); }
  }

  const cuantos = elegidos.size;

  return (
    <div className="mt-6 border-t border-hueso/10 pt-4">
      <div className="lg:flex lg:items-center lg:gap-4">
        <div className="min-w-0">
          <p className="text-[16px] font-bold">🔒 Revisar los días cerrados</p>
          <p className="mt-1 max-w-2xl text-[14px] text-hueso/75">
            Busca los días ya cerrados a los que les falta algo de lo que hoy se pide para cerrar, y deja
            reabrirlos. Antes de tocar nada muestra cuáles y qué les falta.
          </p>
        </div>
        <button type="button" onClick={() => void abrir()} className="boton mt-3 min-h-[44px] shrink-0 lg:mt-0">
          🔒 Revisar los días cerrados…
        </button>
      </div>

      {abierta && (
        <Dialogo titulo="Revisar los días cerrados" ancho="max-w-2xl lg:max-w-4xl" onCerrar={() => setAbierta(false)}
          alLado={vista && !hecho && <CualBase entorno={vista.entorno} nombre={vista.nombrePlanilla} />}>
          {vista && !hecho && <div className="mt-3 lg:hidden"><CualBase entorno={vista.entorno} nombre={vista.nombrePlanilla} /></div>}

          {hecho ? (
            <div className="mt-3 rounded-xl border-2 border-verde-fuerte bg-verde/10 p-3" role="status">
              <p className="text-[16px] font-bold text-verde-texto">✓ {n(hecho.length, 'día reabierto', 'días reabiertos')}</p>
              <p className="mt-1 text-[15px]">
                {hecho.map(enPalabras).join(', ')}. Queda en la bitácora, a tu nombre. Nada se borró: cada día
                está abierto con todo lo anotado.
              </p>
              <p className="mt-1 text-[14px] text-hueso/75">
                Ahora se resuelve lo que falta —en la página del día, Extras y la ventana del equipo— y se cierra
                de nuevo desde Turnos.
              </p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <Link href="/turnos" className="boton min-h-[44px]">Ir a Turnos →</Link>
                <button type="button" className="boton min-h-[44px]" onClick={() => setAbierta(false)}>Cerrar</button>
              </div>
            </div>
          ) : !vista ? (
            !error && <p className="mt-3 text-[15px] text-hueso/70" role="status">Revisando los días cerrados…</p>
          ) : !vista.dias.length ? (
            <div className="mt-3 rounded-xl border-2 border-verde-fuerte bg-verde/10 p-3" role="status">
              <p className="text-[16px] font-bold text-verde-texto">
                ✓ {vista.cerrados === 1 ? 'El día cerrado cumple' : `Los ${vista.cerrados} días cerrados cumplen`}
              </p>
              <p className="mt-1 text-[15px]">No hay nada que reabrir.</p>
            </div>
          ) : (
            <section className={`${marcoDentro('rosa')} mt-3 p-2.5`}>
              <div className="flex flex-wrap items-center gap-2">
                <FichaTitulo tono="rosa" icono="⚠">
                  No cumplen · {vista.dias.length} de {vista.cerrados}
                </FichaTitulo>
                <AyudaCorta titulo="Qué se revisa">
                  Lo mismo que hoy se pide para cerrar un día: el equipo marcado, las actividades extras
                  confirmadas, cada reserva con Llegó o No vino, las que llegaron con su valor final y lo suyo
                  cobrado, y la propina. Como estos días se cerraron antes de que existiera Propina cerrada, basta
                  con que la propina esté anotada. Reabrir no borra nada.
                </AyudaCorta>
              </div>
              <ul data-columnas="dias-cerrados" className="mt-2 divide-y divide-hueso/10">
                {vista.dias.map((d) => {
                  const si = elegidos.has(d.fecha);
                  return (
                    <li key={d.fecha} className="grid gap-x-3 gap-y-1 py-2 lg:grid-cols-[13rem_minmax(0,1fr)_9rem] lg:items-start">
                      <span data-columna="dia">
                        <span className="block text-[15px] font-bold first-letter:uppercase">{enPalabras(d.fecha)}</span>
                        <span className="block text-[13px] text-hueso/70">cerró {d.quien || 'alguien'}</span>
                      </span>
                      <ul data-columna="falta" className="space-y-0.5 text-[14px]">
                        {d.pendientes.map((p) => (
                          <li key={p.que}>
                            <span className="font-semibold text-rojo-texto">✕ {p.titulo}:</span> {p.detalle.includes(':') ? p.detalle.replace(/^[^:]*:\s*/, '') : p.detalle}
                          </li>
                        ))}
                      </ul>
                      <button type="button" data-columna="elegir" aria-pressed={si} onClick={() => elegir(d.fecha)}
                        className={`boton min-h-[40px] justify-center text-[14px] ${si
                          ? 'border-rosa-fuerte bg-rosa/15 font-semibold text-rosa-texto' : ''}`}>
                        {si ? '✓ Reabrir' : 'No reabrir'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {error && <p role="alert" className="mt-3 text-[15px] font-semibold text-rojo-texto">{error}</p>}

          {vista && !hecho && vista.dias.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button type="button" aria-pressed={revisado} onClick={() => setRevisado(!revisado)}
                className={`boton min-h-[44px] ${revisado ? 'border-verde-fuerte bg-verde/15 font-semibold text-verde-texto' : ''}`}>
                {revisado ? '✓ Revisé la lista' : 'Revisé la lista'}
              </button>
              <button type="button" disabled={reabriendo || !revisado || !cuantos} onClick={() => void reabrir()}
                className="boton boton-hito boton-relleno w-full whitespace-normal sm:w-auto sm:whitespace-nowrap
                           disabled:border-hueso/20 disabled:bg-hueso/15 disabled:text-hueso/60">
                {reabriendo ? 'Reabriendo…' : `🔓 Reabrir ${n(cuantos, 'día', 'días')}`}
              </button>
            </div>
          )}
        </Dialogo>
      )}
    </div>
  );
}
