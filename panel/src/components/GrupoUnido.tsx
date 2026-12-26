'use client';

/**
 * **Las reservas unidas** (2026-12-26, `lib/unidas.ts`): una sola tarjeta para
 * recibir y cerrar la mesa, en la Recepción y en la página del día.
 *
 * - **Cerrada**: quién, *🔗 2 reservas*, los menús sumados y la gente; al lado,
 *   lo que se marca para todas (*Llegaron*, *No vinieron*, la mesa).
 * - **Abierta**: la cuenta de todas (`MesaReserva` con la suma) y cada reserva
 *   con su tarjeta de siempre, para lo que es de una sola, con *Separar*.
 *
 * Lo que guarda va a `/api/reservas/unidas`.
 */
import { useState } from 'react';
import { ASISTENCIA } from '@/lib/columnas';
import { menuEfectivo, personasEfectivas } from '@/lib/rectificacion';
import { cuantosAgregados, pesosCL } from '@/lib/mesa';
import { cuentaUnida, menusJuntos, claveUnida } from '@/lib/unidas';
import { marcoTarjeta, SignoAbrir, CUERPO_ABIERTO } from './TarjetaLista';
import MesaReserva, { type DatosMesa } from './MesaReserva';
import { BotonMesa, PanelMesa } from './MesaRapida';
import { olvidarMesas } from './ElegirMesas';
import { prontoEnFudo } from './fudoNombres';
import { avisar } from './AvisoFlotante';
import { MarcaOjo } from './OjoCondiciones';
import { MarcaRebaja } from './MarcaRebaja';
import type { AvisoRebaja } from '@/lib/descuentoTienda';
import BuscarEnLista from './BuscarEnLista';

type Unida = DatosMesa & {
  id?: string; personas: number; menu: string; asistencia?: string; llegaron?: number | null; unidaCon?: string;
  personasReales?: number | null; menuReal?: string; menuBase?: string; personasBase?: number; textoCambiado?: unknown[];
  ingreso?: { rebaja?: AvisoRebaja } | null;
};

const gente = (r: Unida) => (r.personasBase ?? personasEfectivas(r as Parameters<typeof personasEfectivas>[0])) + cuantosAgregados(r.agregados);
const menu = (r: Unida) => r.menuBase ?? menuEfectivo(r as Parameters<typeof menuEfectivo>[0]);

/** Guarda algo de unas unidas, y lo dice. */
export async function pedirUnidas(cuerpo: object, aviso: string): Promise<boolean> {
  try {
    const res = await fetch('/api/reservas/unidas', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo)
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); return false; }
    avisar(aviso);
    return true;
  } catch (e) { avisar(String(e), 'atencion'); return false; }
}

export default function GrupoUnido({ rs, fecha, abierta, onAbrir, puedeMarcar, puedeMesa, editable, diaMismo = true, cobrar, revisado, confirmaFudo, ventasDeOtras, enLinea = false, onGuardado, iconos, children }: {
  rs: Unida[];
  fecha: string;
  abierta: boolean;
  onAbrir: () => void;
  /** Si marca quién vino, asigna la mesa y toca la cuenta, a esta hora. */
  puedeMarcar: boolean;
  puedeMesa: boolean;
  editable: boolean;
  diaMismo?: boolean;
  cobrar: boolean;
  revisado: boolean;
  confirmaFudo: boolean;
  ventasDeOtras?: Record<string, { id: string; nombre: string }>;
  /** La página del día: en el computador, los botones van al lado y no debajo. */
  enLinea?: boolean;
  onGuardado: () => void;
  /** Cómo va el pago de cada una, con el ícono de esa pantalla. */
  iconos?: React.ReactNode;
  /** La tarjeta de cada reserva. */
  children: React.ReactNode;
}) {
  const [conMesa, setConMesa] = useState(false);
  const [cambiando, setCambiando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const primera = rs[0];
  // Dos personas distintas: se dicen los dos nombres.
  const nombres = [...new Set(rs.map((r) => (r.nombre || 'sin nombre').trim()))];
  const nombre = nombres.join(' + ');
  const total = rs.reduce((n, r) => n + gente(r), 0);
  const vinieron = rs.filter((r) => r.asistencia === ASISTENCIA.vino);
  const faltan = rs.filter((r) => !r.asistencia).length;
  const nadie = rs.every((r) => r.asistencia === ASISTENCIA.noVino);
  const llegaron = vinieron.reduce((n, r) => n + (r.llegaron ?? gente(r)), 0);
  const cuenta = cuentaUnida(rs);
  const ids = rs.map((r) => r.id ?? '');
  const otras = Object.fromEntries(Object.entries(ventasDeOtras ?? {}).filter(([, x]) => !ids.includes(x.id)));

  async function hacer(cuerpo: object, aviso: string) {
    setGuardando(true);
    if (await pedirUnidas({ ...cuerpo, grupo: primera.id }, aviso)) { prontoEnFudo(); setCambiando(false); onGuardado(); }
    setGuardando(false);
  }
  const marcar = (a: string, aviso: string) => void hacer({ asistencia: a }, `${nombre}: ${aviso}`);
  const suma: DatosMesa = {
    fila: primera.fila, id: primera.id, nombre, unidas: rs, numeroMesa: primera.numeroMesa,
    ventasFudo: rs.map((r) => r.ventasFudo).filter(Boolean).join(', '),
    valorFinal: cuenta.valorFinal, mesaCerrada: cuenta.valorFinal == null ? '' : primera.mesaCerrada,
    estadoPago: primera.estadoPago, cobroLocal: cuenta.cobroLocal,
    cobroCerrado: cuenta.cobrada ? rs.find((r) => r.cobroCerrado)?.cobroCerrado : ''
  };
  const mesas = new Set(rs.map((r) => (r.numeroMesa ?? '').trim()));
  const botonMesa = puedeMesa && !nadie && (
    <BotonMesa mesa={mesas.size === 1 ? primera.numeroMesa : [...mesas].filter(Boolean).join(', ')} nombre={nombre} abierto={conMesa}
      className="max-lg:flex-1" onClick={() => setConMesa(!conMesa)} />
  );
  const alto = enLinea ? 'min-h-[40px] text-[15px]' : 'min-h-[52px] text-[18px] lg:min-h-[44px]';
  const marcada = faltan === 0 && !cambiando;

  return (
    <li data-unidas={claveUnida(primera)} className={`min-w-0 overflow-hidden ${marcoTarjeta(abierta, nadie ? 'rojo' : faltan === 0 ? 'verde' : 'normal', true)}
      ${!enLinea && abierta ? 'md:col-span-2' : ''}`}>
      <div className={enLinea ? `flex flex-wrap items-center lg:flex-nowrap ${abierta ? 'bg-oro/10' : ''}` : ''}>
        <button type="button" aria-expanded={abierta} onClick={onAbrir}
          className={`tecla flex min-h-[60px] w-full min-w-0 items-center gap-3 px-3 py-2 text-left ${enLinea ? 'lg:w-auto lg:flex-1' : ''}
            ${abierta ? (enLinea ? '' : 'bg-oro/10') : 'hover:bg-hueso/5'}`}>
          <SignoAbrir abierta={abierta} tamano={enLinea ? undefined : 'h-8 w-8 text-[17px]'} />
          <span className="min-w-0 flex-1">
            <span className={`block break-words font-bold leading-tight ${enLinea ? 'text-[16px]' : 'text-[18px]'} ${nadie ? 'line-through opacity-70' : ''}`}>{nombre}</span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-hueso/70">
              <PastillaUnidas n={rs.length} />
              {/* En el celular, al lado de la pastilla: a la derecha partían el nombre. */}
              {!nadie && <span className="flex items-center gap-1 lg:hidden">{iconos}</span>}
              {rs.some((r) => r.textoCambiado?.length) && <MarcaOjo />}
              {!nadie && <MarcaRebaja rebaja={rs.find((r) => r.ingreso?.rebaja)?.ingreso?.rebaja} />}
              <span className="min-w-0 break-words max-lg:basis-full">{menusJuntos(rs.flatMap((r) => [menu(r), r.agregados ?? '']))}</span>
            </span>
          </span>
          {!nadie && <span className="hidden shrink-0 items-center gap-1 lg:flex">{iconos}</span>}
          <span className={`w-[4.5rem] shrink-0 text-right font-bold tabular-nums ${enLinea ? 'text-[18px]' : 'text-[20px]'}`}>
            {total}<span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
          </span>
        </button>

        <div className={`px-3 pb-3 ${enLinea ? 'w-full lg:w-auto lg:shrink-0 lg:py-2 lg:pl-0' : ''}`}>
          {/* Ya marcadas: lo que quedó, y *Cambiar* por si fue un error. */}
          <div className={`flex flex-wrap items-center ${enLinea ? 'gap-1.5 lg:flex-nowrap' : 'gap-2'}`}>
            {marcada && (
              <span className={`min-w-[9rem] flex-1 text-[16px] font-bold max-lg:basis-full ${nadie ? 'text-rojo-texto' : 'text-verde-texto'}`}>
                {nadie ? '✕ No vinieron' : `✓ Llegaron ${llegaron}${vinieron.length < rs.length ? ` · ${rs.length - vinieron.length} no vino` : ''}`}
                {cuenta.valorFinal != null && <span className="font-semibold text-hueso"> · 🧾 {pesosCL(cuenta.valorFinal)}</span>}
              </span>
            )}
            {enLinea && botonMesa && <span className="max-lg:basis-full max-lg:grid lg:flex lg:w-[10rem] lg:justify-end">{botonMesa}</span>}
            {!marcada && puedeMarcar && (
              <span role="group" aria-label={`Asistencia de ${nombre}`} className={`grid min-w-0 flex-1 grid-cols-2 max-lg:basis-full ${enLinea ? 'gap-1.5 lg:flex lg:flex-none' : 'gap-2'}`}>
                <button type="button" disabled={guardando} onClick={() => marcar(ASISTENCIA.vino, 'llegaron')}
                  className={`tecla whitespace-nowrap rounded-xl border-2 border-verde-fuerte px-3 font-bold text-verde-texto hover:bg-verde/10 ${alto}`}>
                  ✓ {vinieron.length && faltan ? (enLinea ? 'El resto' : 'Llegó el resto') : enLinea ? 'Vino' : 'Llegaron'}
                </button>
                <button type="button" disabled={guardando} onClick={() => marcar(ASISTENCIA.noVino, 'no vinieron')}
                  className={`tecla whitespace-nowrap rounded-xl border-2 border-rojo-fuerte/70 px-3 font-bold text-rojo-texto hover:bg-rojo/10 ${alto}`}>
                  ✕ {enLinea ? 'No vino' : 'No vinieron'}
                </button>
              </span>
            )}
            {!enLinea && botonMesa}
            {marcada && puedeMarcar && !cuenta.cobrada && (
              <button type="button" className="boton min-h-[44px] max-lg:flex-1" onClick={() => setCambiando(true)}>Cambiar</button>
            )}
            {cambiando && (
              <>
                <button type="button" disabled={guardando} className="boton min-h-[44px] max-lg:flex-1" onClick={() => marcar(ASISTENCIA.sinMarcar, 'sin marcar')}>Sin marcar</button>
                <button type="button" className="boton min-h-[44px] max-lg:flex-1" onClick={() => setCambiando(false)}>Volver</button>
              </>
            )}
          </div>
        </div>
      </div>

      {conMesa && (
        <div className="mx-3 mb-3">
          <PanelMesa valor={primera.numeroMesa ?? ''} fecha={fecha} propia={ids} nombre={primera.nombre}
            onGuardar={(v) => { olvidarMesas(fecha); void hacer({ numeroMesa: v }, v ? `${nombre}: mesa ${v}` : `${nombre}: sin mesa`); }}
            onCerrar={() => setConMesa(false)} />
        </div>
      )}

      {abierta && (
        <div className={`space-y-3 ${CUERPO_ABIERTO} p-3`}>
          {!nadie && (vinieron.length > 0 || cuenta.valorFinal != null) && (
            <MesaReserva r={suma} fecha={fecha} opciones={[]} editable={editable} diaMismo={diaMismo} mesaEditable={false}
              cobrar={cobrar} revisado={revisado} confirmaFudo={confirmaFudo} ventasDeOtras={otras} onGuardado={onGuardado} />
          )}
          {cobrar && cuenta.valorFinal != null && (
            <p className="text-[14px] text-hueso/75" data-reparto>
              La cuenta queda repartida: {rs.filter((r) => r.asistencia !== ASISTENCIA.noVino)
                .map((r, i) => `reserva ${i + 1}, ${pesosCL(r.valorFinal ?? 0)}`).join(' · ')}
            </p>
          )}
          <ul className="space-y-2">{children}</ul>
        </div>
      )}
    </li>
  );
}

/** *🔗 2 reservas*: que esta tarjeta son varias. */
export function PastillaUnidas({ n }: { n: number }) {
  return (
    <span className="shrink-0 whitespace-nowrap rounded-full border-2 border-anil-fuerte/70 bg-anil/10 px-2 py-0.5 text-[13px] font-bold text-anil-texto">
      🔗 {n} reservas
    </span>
  );
}

/** La sugerencia, a la vista sin abrir la tarjeta: un toque las une. El panel nunca une solo. */
export function SugerirUnir({ r, otras, onGuardado }: {
  r: { id?: string; nombre: string }; otras: { id?: string; nombre: string; personas: number; unidaCon?: string }[]; onGuardado: () => void;
}) {
  const [guardando, setGuardando] = useState(false);
  if (!r.id || !otras.length) return null;
  const n = otras.reduce((s, x) => s + x.personas, 0);
  return (
    <button type="button" data-sugerir-unir disabled={guardando}
      className="tecla mx-3 mb-2 flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-dashed border-anil-fuerte bg-anil/10 px-3 py-1 text-left text-[15px] font-semibold leading-tight text-anil-texto"
      onClick={async () => {
        setGuardando(true);
        if (await pedirUnidas({ unir: [r.id, ...otras.map((x) => x.id)] }, `${r.nombre}: reservas unidas. Se separan dentro de la tarjeta.`)) onGuardado();
        setGuardando(false);
      }}>
      <span aria-hidden>🔗</span>
      <span>{otras.length === 1 ? `Unir con la otra de ${otras[0].nombre} (${n} pers.)` : `Unir con las otras ${otras.length} que parecen suyas (${n} pers.)`}</span>
    </button>
  );
}

/** *🔗 Unir con otra…*, con buscador; dentro de unas unidas, *Separar*. */
export function BotonUnir({ r, delDia, unida, onGuardado }: {
  r: { id?: string; nombre: string; unidaCon?: string };
  delDia: { id?: string; nombre: string; personas: number; menu: string }[];
  unida: boolean;
  onGuardado: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const hacer = async (cuerpo: object, aviso: string) => {
    setAbierto(false); setGuardando(true);
    if (await pedirUnidas(cuerpo, aviso)) onGuardado();
    setGuardando(false);
  };
  const opciones = delDia.filter((x) => x.id && x.id !== r.id)
    .map((x) => ({ id: x.id!, nombre: x.nombre || 'Sin nombre', detalle: `${x.personas} pers. · ${x.menu}` }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  if (!r.id) return null;
  if (unida) {
    return (
      <button type="button" disabled={guardando} className="boton min-h-[44px] whitespace-nowrap !border-anil-fuerte/70 !font-semibold text-anil-texto"
        onClick={() => void hacer({ separar: r.id }, `${r.nombre}: separada, como estaba`)}>✂ Separar</button>
    );
  }
  if (!opciones.length) return null;
  return abierto ? (
    <div className="basis-full">
      <BuscarEnLista opciones={opciones} etiqueta="Buscar la reserva para unir" vacia="No hay otra reserva ese día."
        onElegir={(id) => void hacer({ unir: [r.id, id] }, `${r.nombre}: reservas unidas. Se separan dentro de la tarjeta.`)}
        onCerrar={() => setAbierto(false)} />
    </div>
  ) : (
    <button type="button" disabled={guardando} className="boton min-h-[44px] whitespace-nowrap !font-semibold" onClick={() => setAbierto(true)}>🔗 Unir con otra…</button>
  );
}
