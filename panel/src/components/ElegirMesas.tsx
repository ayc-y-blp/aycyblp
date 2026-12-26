'use client';

/**
 * **Las mesas de una reserva** (2026-12-01, lo pidió el cliente: *"va a existir
 * este momento que hay una reserva grande… y esto se va a distribuir en
 * distintas mesas… tenemos que tener la posibilidad de marcar más mesas a una
 * reserva"*; eligió *botones con las mesas de Fudo*).
 *
 * - Cada mesa elegida es una ficha con su ✕, y ***+ Mesa*** abre **una ventana**
 *   con las mesas que existen en Fudo, por salón: se marcan varias y *Listo*
 *   las deja. **Es una ventana y no una caja que flota** (2026-12-01, lo marcó
 *   el cliente con una foto): flotando bajo el botón, la tarjeta de la reserva
 *   la recortaba y no se veían todos los salones.
 * - **Una mesa que ya tiene otra reserva ese día va marcada con su nombre y se
 *   puede elegir igual** (lo decidió el cliente): dos grupos pueden compartir
 *   una mesa larga.
 * - Abajo, *Otra* deja escribir una que no está en Fudo.
 * - **Sin Fudo, o si no contesta, queda el campo de siempre**: se escribe
 *   *11, 12*.
 *
 * Se guarda en la misma columna `Mesa`, separadas por coma (`juntarMesas()`).
 * `onCambio` se llama **con *Listo*** o al quitar una ficha, no en
 * cada toque: donde se guarda solo, es una sola escritura.
 *
 * **`siempreAbierto`** (2026-12-01, lo pidió el cliente: *"elegir mesa
 * debería estar más visible, más accesible… lo usará bastante y al inicio de
 * recibir los clientes"*): solo las teclas, en la página y sin botón, ni
 * fichas, ni *Listo*. Marca y desmarca sobre `valor` y avisa en cada toque
 * (`onCambio`): quien la usa guarda cuando corresponde. Es lo que abre
 * *🍽 Elegir mesa* de la tarjeta (`PanelMesa`) y el paso *Llegó* de la
 * Recepción. **Ese modo no abre la ventana**: sus teclas van en la página,
 * que es donde quien lo usa las pone.
 */
import { useEffect, useState } from 'react';
import Dialogo from './Dialogo';
import { mesasEscritas, juntarMesas, textoDeMesa, esLaMesa, type MesaFudo } from '@/lib/fudoVentas';

interface Tomada { mesa: string; nombre: string; id?: string }
interface Respuesta { encendido: boolean; mesas: MesaFudo[]; tomadas?: Tomada[] }

/** Las mesas de Fudo y las tomadas del día: una petición por día, 30 segundos de memoria. */
const memoria = new Map<string, { cuando: number; promesa: Promise<Respuesta> }>();
function mesasDe(fecha: string): Promise<Respuesta> {
  const m = memoria.get(fecha);
  if (m && Date.now() - m.cuando < 30_000) return m.promesa;
  const promesa: Promise<Respuesta> = fetch(`/api/fudo/mesas${fecha ? `?fecha=${fecha}` : ''}`)
    .then((r) => r.json()).catch(() => ({ encendido: false, mesas: [] }));
  memoria.set(fecha, { cuando: Date.now(), promesa });
  return promesa;
}
/** Después de guardar una mesa, lo recordado del día ya no sirve. */
export const olvidarMesas = (fecha: string) => { memoria.delete(fecha); };

const FICHA = 'inline-flex min-h-[36px] items-center gap-1 rounded-full border-2 border-hueso/30 px-2.5 text-[14px] font-bold';

export default function ElegirMesas({ valor, onCambio, fecha = '', propia, nombre, siempreAbierto = false, className = '' }: {
  /** Lo guardado: *"11, 12"*. */
  valor: string;
  /** `deTecla`: el cambio vino de apretar una tecla (no de escribir). */
  onCambio: (valor: string, deTecla?: boolean) => void;
  /** El día, para marcar las mesas que ya tiene otra reserva. */
  fecha?: string;
  /** El id de esta reserva (o los de las unidas): sus propias mesas no cuentan como tomadas. */
  propia?: string | string[];
  /** De quién es la reserva, para el nombre accesible. */
  nombre?: string;
  /** Solo las teclas, a la vista, y `onCambio` en cada toque (ver arriba). */
  siempreAbierto?: boolean;
  className?: string;
}) {
  const [datos, setDatos] = useState<Respuesta | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState<string[]>([]);
  const [otra, setOtra] = useState('');

  useEffect(() => { let vivo = true; void mesasDe(fecha).then((d) => vivo && setDatos(d)); return () => { vivo = false; }; }, [fecha]);

  const elegidas = mesasEscritas(valor);
  /** *Listo* de la ventana: guarda lo marcado, y lo escrito en *Otra* si quedó algo. */
  const listo = () => {
    setAbierto(false);
    const nuevo = juntarMesas(otra.trim() ? [...borrador, otra.trim()] : borrador);
    setOtra('');
    if (nuevo !== juntarMesas(elegidas)) { olvidarMesas(fecha); onCambio(nuevo); }
  };

  // Sin las mesas de Fudo, el campo de siempre. Siempre abierto, se escribe y
  // avisa en cada letra: quien lo usa lo junta al guardar.
  if (!datos?.mesas?.length && siempreAbierto) {
    return (
      <input type="text" value={valor} maxLength={80} placeholder="12 · o varias: 11, 12"
        aria-label={nombre ? `En qué mesa se sienta ${nombre}` : 'En qué mesa se sienta'}
        className={`h-11 w-full rounded border-2 border-hueso/25 bg-tinta px-2 text-[16px] font-normal focus:border-oro focus:outline-none ${className}`}
        onChange={(e) => onCambio(e.target.value)} />
    );
  }
  if (!datos?.mesas?.length) {
    return (
      <input type="text" defaultValue={valor} key={valor} maxLength={80} placeholder="12 · o varias: 11, 12"
        aria-label={nombre ? `En qué mesa se sentó ${nombre}` : 'En qué mesa se sentó'}
        className={`h-11 w-full min-w-[8rem] rounded border-2 border-hueso/25 bg-tinta px-2 text-[15px] font-normal focus:border-oro focus:outline-none ${className}`}
        onBlur={(e) => { const v = juntarMesas([e.target.value]); if (v !== juntarMesas(elegidas)) onCambio(v); }} />
    );
  }

  const todas = datos.mesas;
  const salones = [...new Set(todas.map((m) => m.salon))];
  const deOtra = (m: MesaFudo) => (datos.tomadas ?? []).find((t) => (!propia || ![propia].flat().includes(t.id ?? '')) && esLaMesa(t.mesa, m));
  // Siempre abierto, lo marcado es lo que dice `valor`; si no, el borrador
  // de las teclas, que se guarda al cerrar.
  const lista = siempreAbierto ? elegidas : borrador;
  const poner = (l: string[], deTecla = false) => (siempreAbierto ? onCambio(juntarMesas(l), deTecla) : setBorrador(l));
  const marcada = (m: MesaFudo) => lista.some((e) => esLaMesa(e, m));
  const alternar = (m: MesaFudo) => poner(marcada(m) ? lista.filter((e) => !esLaMesa(e, m)) : [...lista, textoDeMesa(m, todas)], true);
  // Lo escrito a mano que no es ninguna mesa de Fudo: se conserva al marcar.
  const sueltas = lista.filter((e) => !todas.some((m) => esLaMesa(e, m)));
  const compartidas = todas.filter((m) => marcada(m) && deOtra(m));
  const agregarOtra = () => { if (otra.trim()) { poner([...lista, otra.trim()]); setOtra(''); } };

  /** Las teclas por salón, lo compartido y lo escrito a mano: lo mismo abierto o siempre abierto. */
  const teclas = (
    <>
      {salones.map((s) => (
        <div key={s} className="mb-2">
          {(salones.length > 1 || s) && <p className="mb-1 text-[13px] font-semibold uppercase tracking-widest text-hueso/60">{s || 'Mesas'}</p>}
          <div className="flex flex-wrap gap-1.5">
            {todas.filter((m) => m.salon === s).map((m) => {
              const otraReserva = deOtra(m);
              const si = marcada(m);
              return (
                <button key={`${s}-${m.numero}`} type="button" aria-pressed={si}
                  title={otraReserva ? `Ya la tiene ${otraReserva.nombre}: se puede compartir` : undefined}
                  className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center rounded-lg border-2 px-1.5 leading-none ${si
                    ? 'border-oro bg-oro font-bold text-tinta'
                    : otraReserva ? 'border-dashed border-ambar/70 text-ambar-texto' : 'border-hueso/30'}`}
                  onClick={() => alternar(m)}>
                  <span className="text-[16px] font-bold tabular-nums">{si ? '✓ ' : ''}{m.numero}</span>
                  {otraReserva && <span className="mt-0.5 max-w-[5rem] truncate text-[13px] font-semibold">{otraReserva.nombre.split(/\s+/)[0]}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {compartidas.length > 0 && (
        <p className="mb-2 text-[14px] font-semibold text-ambar-texto">
          ⚠ {compartidas.map((m) => `La ${textoDeMesa(m, todas)} ya la tiene ${deOtra(m)!.nombre}`).join(' · ')}: quedan compartiéndola.
        </p>
      )}
      {sueltas.length > 0 && (
        <p className="mb-2 flex flex-wrap items-center gap-1.5 text-[14px]">
          Escritas a mano:
          {sueltas.map((m) => (
            <button key={m} type="button" className={FICHA} aria-label={`Quitar ${m}`}
              onClick={() => poner(lista.filter((x) => x !== m))}>{m} ✕</button>
          ))}
        </p>
      )}
    </>
  );

  if (siempreAbierto) {
    return (
      <div className={className} data-mesas>
        {teclas}
        <div className="flex items-center gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-[14px] font-semibold">
            Otra
            <input type="text" value={otra} maxLength={30} placeholder="que no esté acá"
              className="h-11 min-w-0 flex-1 rounded border-2 border-hueso/25 bg-tinta px-2 text-[15px] font-normal focus:border-oro focus:outline-none"
              onChange={(e) => setOtra(e.target.value)} onBlur={agregarOtra}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarOtra(); } }} />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`} data-mesas>
      {elegidas.map((m) => (
        <span key={m} className={FICHA}>
          Mesa {m}
          <button type="button" aria-label={`Quitar la mesa ${m}`} className="-mr-1.5 grid h-9 w-8 place-items-center text-hueso/70"
            onClick={() => { olvidarMesas(fecha); onCambio(juntarMesas(elegidas.filter((x) => x !== m))); }}>✕</button>
        </span>
      ))}
      <button type="button" aria-haspopup="dialog" className="boton min-h-[44px] px-3 !font-semibold"
        aria-label={nombre ? `Elegir las mesas de ${nombre}` : 'Elegir las mesas'}
        onClick={() => { setBorrador(elegidas); setOtra(''); setAbierto(true); }}>
        {elegidas.length ? '+ Otra mesa' : '+ Elegir mesa'}
      </button>
      {abierto && (
        <Dialogo titulo={nombre ? `Las mesas de ${nombre}` : 'Las mesas'} onCerrar={() => setAbierto(false)} ancho="max-w-2xl">
          <div className="text-left" data-teclas-mesas>
            {teclas}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="flex min-w-[12rem] flex-1 items-center gap-2 text-[14px] font-semibold">
                Otra
                <input type="text" value={otra} maxLength={30} placeholder="que no esté acá"
                  className="h-11 min-w-0 flex-1 rounded border-2 border-hueso/25 bg-tinta px-2 text-[15px] font-normal focus:border-oro focus:outline-none"
                  onChange={(e) => setOtra(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); listo(); } }} />
              </label>
              <button type="button" className="boton min-h-[44px] px-4" onClick={() => setAbierto(false)}>Cancelar</button>
              <button type="button" className="boton-relleno min-h-[44px] px-5 !font-bold" onClick={listo}>
                Listo{borrador.length + (otra.trim() ? 1 : 0) > 0 ? ` · ${borrador.length + (otra.trim() ? 1 : 0)}` : ''}
              </button>
            </div>
          </div>
        </Dialogo>
      )}
    </div>
  );
}
