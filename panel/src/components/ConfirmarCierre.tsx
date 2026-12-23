'use client';

/**
 * **La pregunta antes de cerrar el día** (2026-11-05, lo pidió el cliente).
 *
 * Cierra el encargado —es quien vivió el día y quien sabe si está todo—,
 * pero *"tiene que advertir muy bien: ¿está seguro? Ahora está cerrando el
 * día… ¿controlaste que todos los detalles están ingresados?"*. Después de
 * cerrar, cambiar algo es corregirlo: la lista de lo que cambió queda en la
 * bitácora. Desde el 2026-11-23 eso también lo puede el encargado.
 *
 * Por eso no es un `confirm()` de una línea, que se acepta sin leer: es una
 * ventana con **la lista de lo que se está declarando**, cada cosa con su
 * marca —✓ si está, ! en ámbar si falta o conviene mirarla—, y dos botones
 * que dicen lo que hacen: *Volver a revisar* y *Sí, cerrar el día*.
 *
 * Lo que bloquea de verdad —alguien sin marcar— ni siquiera deja llegar
 * acá: el botón de cerrar está apagado. Lo que se lista con ! son avisos:
 * pueden ser ciertos, y por eso se preguntan en vez de impedir.
 *
 * **Y lo que falta resolver frena** (2026-12-07, lo pidió el cliente:
 * *"nadie puede poder cerrar el día sin que se resuelven las variables en
 * reservas (cotizaciones), trabajadores, extras"*): lo que dice el servidor
 * (`pendientesParaCerrar()`) va arriba, en rojo con ✕ y con dónde se
 * resuelve, y *Sí, cerrar el día* queda apagado hasta que no falte nada.
 */
import Dialogo from './Dialogo';
import type { PendienteDeCierre, QuePendiente } from '@/lib/cierreDelDia';

export interface PuntoDeCierre {
  /** Qué se revisa: "Equipo", "Propina del día"… */
  que: string;
  /** Lo que hay: "6 vinieron · 1 no llegó", "$45.000"… */
  valor: string;
  /** Cada renglón, si son varios (los avisos de la recepción). */
  lineas?: string[];
  /** `false` pinta un ! en ámbar: no impide cerrar, pide mirarlo. */
  bien: boolean;
  /** Si lo mismo está entre lo que falta, se muestra solo ahí. */
  clave?: QuePendiente;
}

/** Dónde se resuelve cada cosa que falta. */
function dondeSeResuelve(que: QuePendiente, dia: string): { texto: string; href?: string } {
  if (que === 'reservas' || que === 'valorFinal' || que === 'cobro') return { texto: 'Ir a la página del día →', href: `/dia/${dia}` };
  if (que === 'extras') return { texto: 'Ir a Extras →', href: '/extras' };
  if (que === 'propina') return { texto: 'Ciérrala en la propina del día' };
  return { texto: 'Márcalo en el equipo del día' };
}

export default function ConfirmarCierre({ fecha, dia, puntos, pendientes, cerrando, onCerrar, onVolver }: {
  /** El día, ya en palabras: "sábado 1 de noviembre". */
  fecha: string;
  /** El mismo día, `AAAA-MM-DD`, para los links. */
  dia: string;
  puntos: PuntoDeCierre[];
  /** Lo que falta resolver, del servidor; `null` mientras pregunta. */
  pendientes: PendienteDeCierre[] | null;
  cerrando: boolean;
  onCerrar: () => void;
  onVolver: () => void;
}) {
  const faltan = pendientes ?? [];
  const claves = new Set(faltan.map((p) => p.que));
  const lista = puntos.filter((p) => !p.clave || !claves.has(p.clave));
  const avisos = lista.filter((p) => !p.bien).length;
  const frena = pendientes === null || faltan.length > 0;
  return (
    <Dialogo titulo="¿Cerrar el día?" onCerrar={onVolver}>
      <p className="mt-2 text-[16px]">
        Vas a cerrar el <strong>{fecha}</strong>.
        Revisa que esté todo ingresado:
      </p>

      {pendientes === null && (
        <p className="mt-4 text-[15px] text-hueso/70" role="status">Revisando lo que falta…</p>
      )}
      {faltan.length > 0 && (
        <section className="mt-4 rounded-xl border-[3px] border-rojo-fuerte bg-rojo/10 px-3 py-3" data-falta-cierre>
          <h3 className="text-[15px] font-black uppercase tracking-wide text-rojo-texto">
            Falta resolver para cerrar
          </h3>
          <ul className="mt-2 space-y-2">
            {faltan.map((p) => {
              const donde = dondeSeResuelve(p.que, dia);
              return (
                <li key={p.que} className="flex items-start gap-3 rounded-lg border-2 border-rojo/40 bg-panel px-3 py-2">
                  <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rojo-fuerte text-[15px] font-black text-white">✕</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold uppercase tracking-wide text-hueso/70">{p.titulo}</span>
                    <span className="block text-[15px] font-semibold text-rojo-texto">{p.detalle}</span>
                    {donde.href
                      ? <a href={donde.href} className="mt-1 inline-block text-[14px] font-semibold text-oro hover:underline">{donde.texto}</a>
                      : <span className="mt-1 block text-[14px] text-hueso/70">{donde.texto}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* **Mientras falte algo, lo que ya está va en una línea** (2026-12-07):
          lo que hay que mirar es lo rojo, y así la ventana cabe en el notebook. */}
      {faltan.length > 0 ? (
        lista.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px]" data-ya-esta>
            {lista.map((p) => (
              <span key={p.que} className={p.bien ? 'text-verde-texto' : 'text-ambar-texto'}>
                <span aria-hidden className="font-black">{p.bien ? '✓' : '!'}</span>{' '}
                <span className="font-semibold">{p.que}:</span> {p.valor}
              </span>
            ))}
          </p>
        )
      ) : (
      <ul className="mt-4 space-y-2">
        {lista.map((p) => (
          <li key={p.que}
            className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 ${
              p.bien ? 'border-verde/30 bg-verde/5' : 'border-ambar/50 bg-ambar/5'}`}>
            <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center
                                         rounded-full text-[15px] font-black ${p.bien
              ? 'bg-verde-fuerte text-tinta' : 'bg-ambar-fuerte text-tinta'}`}>
              {p.bien ? '✓' : '!'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold uppercase tracking-wide text-hueso/60">
                {p.que}
              </span>
              <span className={`block text-[15px] font-semibold ${
                p.bien ? '' : 'text-ambar-texto'}`}>{p.valor}</span>
              {p.lineas?.map((l, k) => <span key={k} className="block break-words text-[14px]">{l}</span>)}
            </span>
          </li>
        ))}
      </ul>
      )}

      {/* Mientras falte algo, lo de después de cerrar no viene al caso. */}
      {!faltan.length && <p className="mt-4 rounded-xl border-2 border-rojo/40 bg-rojo/5 px-3 py-2.5 text-[15px]">
        <strong>Después de cerrar, cambiar algo es corregir el día:</strong> se
        ve la lista de lo que cambia, se confirma con una casilla y queda en la
        bitácora. Queda anotado que lo cerraste tú, con la hora.
      </p>}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onVolver}
          className="boton min-h-[44px] justify-center text-[15px]">
          Volver a revisar
        </button>
        <button type="button" onClick={onCerrar} disabled={cerrando || frena}
          className="boton boton-relleno boton-hito disabled:opacity-40">
          {cerrando ? 'Cerrando…'
            : pendientes === null ? 'Revisando…'
            : faltan.length ? `Falta resolver ${faltan.length === 1 ? '1 cosa' : `${faltan.length} cosas`}`
            : avisos ? 'Sí, está bien así: cerrar el día' : 'Sí, cerrar el día'}
        </button>
      </div>
    </Dialogo>
  );
}
