'use client';

/**
 * **Los pendientes del encargado de pagos, en casilleros** (2026-12-01, lo
 * pidió el cliente: *"las notificaciones para el encargado de pagos hay que
 * estructurarlas para que él tenga fácil acceso a los distintos tipos… por
 * ejemplo, trabajadores por pagar, actividades extras por pagar, vendedores
 * por pagar, y edición de datos… para que simplemente pueda trabajar pendiente
 * tras pendiente"*).
 *
 * Reemplaza, **solo para el rol de pagos** (lo decidió él: *"la gerencia no
 * tiene que ver estos avisos… tiene que concentrarse en otra cosa"*), la lista
 * única *N cosas que revisar*. Cada casillero es un botón con su número:
 *
 * - **Trabajadores, extras y vendedores por pagar**: lo que falta transferir
 *   hasta el domingo de la semana pasada (`lib/porPagar.ts`). Llevan al
 *   Informe, abierto en ese periodo, con *Por pagar* y su sección.
 * - **Edición de datos**, **Pagos por revisar** y **Por aprobar**: los avisos
 *   de la bandeja, repartidos. Apretar uno abre su lista debajo, con la misma
 *   pieza de siempre (`BandejaAprobaciones`); uno a la vez.
 *
 * Un casillero en cero no se dibuja; uno con algo atrasado va en rojo. Sin
 * ninguno, no se dibuja nada.
 *
 * Con `soloPorPagar` (en *Mi panel*) trae solo los tres de por pagar: lo demás
 * se arma en la portada, y *Mi panel* lleva allá con su propio botón.
 */
import { useEffect, useMemo, useState } from 'react';
import BandejaAprobaciones from './BandejaAprobaciones';
import { marcoGrupo, TITULO_GRUPO } from './TarjetaLista';
import { DE_PAGOS, totalPagado, type Pendiente } from '@/lib/aprobaciones';
import { porPagarDe, type DatosDelInforme, type PorPagar, type Seccion } from '@/lib/porPagar';
import MarcaDia from './MarcaDia';
import { enPesos } from '@/lib/ocupacion';
import { hoy, enCorto } from '@/lib/fechas';

type Lista = 'datos' | 'revisar' | 'aprobar';

/** A qué casillero va cada aviso de la bandeja. */
export const casilleroDe = (p: Pendiente): Lista =>
  p.tipo === 'cuenta' ? 'datos' : DE_PAGOS.has(p.tipo) ? 'revisar' : 'aprobar';

const SECCIONES: { clave: Seccion; icono: string; titulo: string; una: string; varias: string }[] = [
  { clave: 'equipo', icono: '👩‍🍳', titulo: 'Trabajadores por pagar', una: 'persona', varias: 'personas' },
  { clave: 'extras', icono: '🐴', titulo: 'Extras por pagar', una: 'colaborador', varias: 'colaboradores' },
  { clave: 'vendedores', icono: '💼', titulo: 'Vendedores por pagar', una: 'persona', varias: 'personas' },
];
const LISTAS: { clave: Lista; icono: string; titulo: string; nota: string }[] = [
  { clave: 'datos', icono: '✎', titulo: 'Edición de datos', nota: 'tarifas y tratos por confirmar' },
  { clave: 'revisar', icono: '💵', titulo: 'Pagos por revisar', nota: 'reservas, descuentos, acuerdos y caja' },
  { clave: 'aprobar', icono: '✋', titulo: 'Por aprobar', nota: 'esperan tu respuesta' },
];

const CASILLERO = 'tecla flex min-h-[64px] min-w-0 items-center gap-2.5 rounded-xl border-2 bg-panel px-3 py-2 text-left';

export default function CasillerosPagos({ pendientes = [], onCambio, soloPorPagar = false, onCuenta, sinMarco = false }: {
  /** Cuántos pendientes hay y si alguno está atrasado: para el número de *🔔 Pendientes*. */
  /** `listo`: si ya llegó el informe (o falló): hasta entonces la cuenta no está completa. */
  onCuenta?: (n: number, rojo: boolean, listo: boolean) => void;
  /** Dentro de *🔔 Pendientes*: sin su propio marco ni título. */
  sinMarco?: boolean;
  pendientes?: Pendiente[];
  onCambio?: () => void;
  soloPorPagar?: boolean;
}) {
  const [datos, setDatos] = useState<DatosDelInforme | null>(null);
  const [leido, setLeido] = useState(false);
  const [abierta, setAbierta] = useState<Lista | ''>('');
  useEffect(() => {
    let vivo = true;
    fetch('/api/informe').then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (vivo && d && !d.error) setDatos(d); }).catch(() => {})
      .finally(() => { if (vivo) setLeido(true); });
    // `/reservas?casillero=datos` (desde *Mi panel*) abre esa lista al llegar.
    const c = new URLSearchParams(window.location.search).get('casillero');
    if (c === 'datos' || c === 'revisar' || c === 'aprobar') setAbierta(c);
    return () => { vivo = false; };
  }, []);

  const porPagar = useMemo(() => (datos ? porPagarDe(datos, hoy()) : null), [datos]);
  const deLista = (l: Lista) => pendientes.filter((p) => casilleroDe(p) === l);
  const secciones = SECCIONES.map((s) => ({ ...s, r: porPagar?.[s.clave] as PorPagar | undefined }))
    .filter((s) => (s.r?.personas ?? 0) > 0);
  // **Pagos por revisar dice cuánto se pagó** (2026-12-01, lo pidió el cliente:
  // *"muestra también el total de lo que ha pagado en esa vista"*): la suma de
  // los pagos de reserva de la lista (`totalPagado()`), como el monto de los
  // casilleros de por pagar.
  const listas = soloPorPagar ? [] : LISTAS.map((l) => ({ ...l, n: deLista(l.clave).length,
    pagado: l.clave === 'revisar' ? totalPagado(deLista(l.clave)) : 0 })).filter((l) => l.n > 0);

  const cuenta = secciones.reduce((n, x) => n + (x.r?.personas ?? 0), 0) + listas.reduce((n, l) => n + l.n, 0);
  const hayRojo = secciones.some((x) => x.r?.atrasado);
  useEffect(() => { onCuenta?.(cuenta, hayRojo, leido); }, [cuenta, hayRojo, leido]); // eslint-disable-line react-hooks/exhaustive-deps
  // **Lo de días que nadie cerró, aparte** (2026-12-07, lo eligió el cliente):
  // no está en los casilleros —todavía no se paga—, pero pagos lo ve.
  // También en *Mi panel* (`soloPorPagar`): es justo donde pagos mira qué pagar.
  const sinCerrar = !porPagar ? null : {
    monto: (porPagar.equipo.porConfirmar ?? 0) + (porPagar.extras.porConfirmar ?? 0),
    dias: porPagar.diasSinCerrar ?? [],
  };
  if (!secciones.length && !listas.length && !(sinCerrar && sinCerrar.dias.length)) return null;
  const total = secciones.length + listas.length;
  const abiertaAhora = listas.some((l) => l.clave === abierta) ? abierta : '';
  return (
    <section aria-label="Pendientes de pagos" className={sinMarco ? 'mb-2' : `mb-4 ${marcoGrupo('ambar')} p-2 sm:p-3 lg:px-3 lg:py-2`} data-fila-propia>
      <h2 className={`flex flex-wrap items-baseline gap-x-2 px-1 ${TITULO_GRUPO} text-ambar-texto`}>
        <span aria-hidden>{sinMarco ? '💵' : '🔔'}</span> {sinMarco ? 'Pagos' : 'Tus pendientes'}
        {porPagar && secciones.length > 0 && (
          <span className="text-[13px] font-normal text-hueso/65">
            <span aria-hidden className="hidden sm:inline">· </span>por pagar: lo trabajado hasta el {enCorto(porPagar.hasta)}, en días cerrados
          </span>
        )}
      </h2>
      {sinCerrar && sinCerrar.dias.length > 0 && (
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[13px]" data-por-confirmar>
          <MarcaDia estado="porCerrar" />
          <span className="text-hueso/80">
            {/* Sin el *$0* (2026-12-08): con solo contratados, no hay monto. */}
            {sinCerrar.monto > 0 ? <><b className="text-ambar-texto">{enPesos(sinCerrar.monto)} por confirmar</b>
            {' '}en {sinCerrar.dias.length === 1 ? 'un día' : `${sinCerrar.dias.length} días`} que nadie cerró</>
              : <><b className="text-ambar-texto">{sinCerrar.dias.length === 1 ? 'Un día' : `${sinCerrar.dias.length} días`} que nadie cerró</b></>}
            {' '}({sinCerrar.dias.slice(0, 4).map((f) => enCorto(f)).join(', ')}{sinCerrar.dias.length > 4 ? '…' : ''}): no se paga hasta {sinCerrar.dias.length === 1 ? 'cerrarlo' : 'cerrarlos'}.
          </span>
          <a href="/turnos" className="font-semibold text-oro hover:underline">Ir a Turnos →</a>
        </p>
      )}
      {total > 0 && <div className={`mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2 ${total >= 5 ? 'lg:grid-cols-6' : total === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {secciones.map((s) => (
          <a key={s.clave} href={`/informe?ver=porpagar&seccion=${s.clave}&desde=${porPagar!.desde}&hasta=${porPagar!.hasta}`}
            className={`${CASILLERO} ${s.r!.atrasado ? 'border-rojo-fuerte/70' : 'border-ambar-fuerte/60'}`}
            title={s.r!.quienes.map((q) => `${q.nombre}: ${enPesos(q.falta)}`).join('\n')}>
            <span data-numero className={`text-[26px] font-bold leading-none tabular-nums ${s.r!.atrasado ? 'text-rojo-texto' : 'text-ambar-texto'}`}>{s.r!.personas}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-bold leading-tight"><span aria-hidden>{s.icono} </span>{s.titulo}</span>
              <span className="block text-[13px] leading-tight text-hueso/70">
                {enPesos(s.r!.monto)}{s.r!.atrasado ? <b className="text-rojo-texto"> · atrasado</b> : null} · Pagar →
              </span>
            </span>
          </a>
        ))}
        {listas.map((l) => (
          <button key={l.clave} type="button" aria-expanded={abiertaAhora === l.clave}
            onClick={() => setAbierta(abiertaAhora === l.clave ? '' : l.clave)}
            className={`${CASILLERO} ${abiertaAhora === l.clave ? 'border-oro bg-oro/10' : 'border-hueso/35'}`}>
            <span data-numero className="text-[26px] font-bold leading-none tabular-nums text-ambar-texto">{l.n}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-bold leading-tight"><span aria-hidden>{l.icono} </span>{l.titulo}</span>
              <span className="block text-[13px] leading-tight text-hueso/70">
                {l.pagado > 0 && <><b className="text-hueso">{enPesos(l.pagado)}</b> pagado · </>}{l.nota} {abiertaAhora === l.clave ? '▴' : '▾'}
              </span>
            </span>
          </button>
        ))}
      </div>}
      {abiertaAhora && (
        <div className="mt-2">
          <BandejaAprobaciones dentro pendientes={deLista(abiertaAhora)} onCambio={() => onCambio?.()} />
        </div>
      )}
    </section>
  );
}
