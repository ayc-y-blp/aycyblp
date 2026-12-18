'use client';

/**
 * **📋 Lista: la vista de la gerencia sobre las cotizaciones** (2026-11-17,
 * lo pidió el cliente; lógica en `lib/listaCotizaciones.ts`). Reemplaza a
 * *🔎 Buscar*.
 *
 * De arriba abajo, como se lee:
 * 1. **De quién** —para quien ve el equipo, *👤 Por vendedor…* y *🤝 Por
 *    socio…*, con buscador— y **cuándo**: *Todo · Mes · Semana* con ◀ ▶, por
 *    fecha del evento o por fecha en que se cotizó.
 * 2. **Seis tarjetas**: En carrera, Cotizado, Ganado, Tasa de cierre,
 *    🗓 Agenda (antes *Por seguir*; 2026-11-23) y Por cobrar. Las que son una
 *    lista se aprietan y la filtran; la Agenda muestra la agenda del vendedor
 *    (`Agenda`), que no sigue al periodo: es de hoy y de los próximos días.
 * 3. **Ganado por mes**, según el día en que se ganó.
 * 4. **Estado** con cuántas hay, el buscador y la lista: las filas de
 *    siempre, con una segunda línea —quién la vende y el próximo paso—.
 *
 * El vendedor ve sus números: sin *Por vendedor*, y las tarjetas de lo suyo.
 */
import TableroCotizaciones, { BotonVistaTablero } from './TableroCotizaciones';
import BotonExcel from './BotonExcel';
import { tablaCotizaciones } from '@/lib/exportar';
import { Gestiona } from './CotizadoDelDia';
import { gruposPorConfirmar } from '@/lib/envio';
import { LISTA_FILAS } from './filaCotizacion';
import { PASO } from '@/lib/pasos';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import ElegirPeriodo from './ElegirPeriodo';
import AyudaCorta from './AyudaCorta';
import Tarjeta from './TarjetaNumero';
import GrupoTarjetas, { GrupoComision } from './GrupoTarjetas';
import BotonPorVendedor, { FiltroConBuscador } from './BotonPorVendedor';
import { enPesos } from '@/lib/ocupacion';
import { puede, type Rol } from '@/lib/auth';
import { mesEnPalabras, rangoEnPalabras, semanaDe, sumarDias } from '@/lib/fechas';
import type { Presupuesto } from '@/lib/presupuestos';
import { agendaDe, cuentasDeHoy, type ItemAgenda } from '@/lib/agenda';
import {
  veElEquipo, unaPorGrupo, enRango, rangoDe, pasaFiltro, calzaBusqueda, resumenLista, ganadoPorMes,
  cuentasPorFiltro, proximosPasos, ordenarLista, vendedoresDe, enLoQueViene, LO_QUE_VIENE,
  ordenarPorRecontacto, cuentasDeRecontacto, cobrosPorAtraso, tramoDeCobro, ordenarPorAtraso, rankingVendedores, ordenarPorRevisar,
  type ContextoLista, type FiltroLista, type PorFecha, type TramoCobro
} from '@/lib/listaCotizaciones';
import { CobranzaPorAtraso, RankingVendedores } from './CobranzaYRanking';

/** El mes anterior o el siguiente, como texto `AAAA-MM`. */
function moverMes(mes: string, n: number): string {
  let [a, m] = mes.split('-').map(Number);
  m += n;
  while (m < 1) { m += 12; a--; }
  while (m > 12) { m -= 12; a++; }
  return `${a}-${String(m).padStart(2, '0')}`;
}

const TONO_PASO = { rojo: 'font-semibold text-rojo-texto', ambar: 'font-semibold text-ambar-texto',
  verde: 'font-semibold text-verde-texto', neutro: 'text-hueso/65' } as const;

const ESTADOS: [FiltroLista, string][] = [
  ['enCarrera', 'En carrera'], ['esperando', 'Esperando respuesta'], ['negociando', 'Negociando'],
  ['ganadas', 'Ganadas'], ['cerradas', 'Perdidas y vencidas'], ['todas', 'Todas']
];
const DE_LAS_TARJETAS: Partial<Record<FiltroLista, string>> = {
  mandadas: 'lo mandado', porCobrar: 'las ganadas con plata por cobrar, de todas las fechas',
  recontactar: 'las que tienen un día para recontactar, de todas las fechas',
  comisionPosible: 'las ganadas con su comisión por asegurar: primero las que pagos tiene por revisar',
  comisionGarantizada: 'las ganadas con su comisión garantizada: pagadas y revisadas'
};

export default function ListaCotizaciones({ ctx, rol, visibles, mias, soloMias, socios, fila, onDeTodos, verAgenda, vendedor, onVendedor, inicial = {},
  tablero = false, onTablero, puedeMover, onAbrir, onSeCayo, onCambio, onCuentas }: {
  ctx: ContextoLista;
  rol: string;
  /** Las que deja ver *Mías / De todos*. */
  visibles: Presupuesto[];
  /** Si *Mías / De todos* está en *Mías*: lo dice el título de *Ganado mes a mes*. */
  soloMias: boolean;
  /** Las de esta cuenta, con su grupo de alternativas. */
  mias: Presupuesto[];
  socios: { id: string; nombre: string; activo: boolean }[];
  /** La fila de siempre (la de *Sin fecha* y el calendario), con una segunda línea. */
  fila: (p: Presupuesto, detalle: ReactNode) => ReactNode;
  /** Elegir un vendedor o un socio mira *De todos*. */
  onDeTodos: () => void;
  /** La agenda de lo que se está mirando, con los botones de cada fila (`Agenda`). */
  verAgenda: (a: { contactar: ItemAgenda[]; redactar: ItemAgenda[] }) => ReactNode;
  /**
   * *👤 Por vendedor…*, el mismo del calendario (2026-11-26): lo guarda la
   * pantalla, así sigue puesto al pasar de una vista a otra.
   */
  vendedor: string;
  onVendedor: (v: string) => void;
  /** El filtro y el periodo con que abre, si viene de otra pantalla (2026-12-16, `?lista=`). */
  inicial?: { filtro?: FiltroLista; periodo?: string; socio?: string };
  /**
   * **El tablero por estado** (2026-12-16, `TableroCotizaciones`): si se ve en
   * columnas, quién mueve cada tarjeta y qué hace abrirla. Sin `onTablero`, la
   * Lista es solo de filas.
   */
  tablero?: boolean;
  onTablero?: (v: boolean) => void;
  /**
   * **Cuántas hay en el periodo elegido, de esta cuenta y de todos**
   * (2026-12-17): lo que dicen *Mías (N)* y *De todos (N)*, arriba.
   */
  onCuentas?: (c: { mias: number; todos: number }) => void;
  puedeMover?: (p: Presupuesto) => boolean;
  onAbrir?: (p: Presupuesto, paso?: number) => void;
  onSeCayo?: (p: Presupuesto) => void;
  onCambio?: () => void;
}) {
  const equipo = veElEquipo(rol);
  // **Pagos hacia arriba abren en *Todas*** (2026-12-08, lo pidió el cliente:
  // *"pestaña predeterminada para encargado de pagos para arriba debe ser
  // Todas, y luego filtra por en carrera, ganadas, etc"*): pagos, la gerencia y
  // el administrador miran el periodo entero; quien vende, lo que sigue vivo.
  const filtroInicial: FiltroLista = puede(rol as Rol, 'pagar') ? 'todas' : 'enCarrera';
  const [filtro, setFiltro] = useState<FiltroLista>(inicial.filtro ?? filtroInicial);
  const [busqueda, setBusqueda] = useState('');
  /**
   * `'viene'`: lo que viene; `''`: todo; `AAAA-MM`: un mes; `AAAA-MM-DD`: la
   * semana que parte ese lunes.
   */
  // **Parte en *Lo que viene*** (2026-11-25, lo pidió el cliente: *"dale, lo
  // que viene"*). Hasta ese día partía en el mes en curso (2026-11-22), y lo
  // importado del CRM con su día en diciembre o enero no se veía: estaba en
  // la Agenda y no en la Lista. *Semana*, *Mes* y *Todo* quedan a un toque.
  const [periodo, setPeriodo] = useState<string>(inicial.periodo ?? LO_QUE_VIENE);
  const [porFecha, setPorFecha] = useState<PorFecha>('evento');
  const setVendedor = onVendedor;
  const [socio, setSocio] = useState(inicial.socio ?? '');
  /** El tramo de atraso elegido en *Por cobrar según el atraso* (2026-12-16), o ninguno. */
  const [tramo, setTramo] = useState<TramoCobro | ''>('');

  const viene = periodo === LO_QUE_VIENE;
  const rango = viene ? null : rangoDe(periodo);
  // **De quién**: el vendedor, lo suyo; quien ve el equipo, lo que deja ver
  // *Mías / De todos* y, si eligió, un vendedor o un socio.
  const deQuien = useMemo(() => {
    const desde = equipo ? visibles : mias;
    return desde.filter((p) => (!vendedor || p.creadoPor === vendedor) && (!socio || p.socio === socio));
  }, [equipo, visibles, mias, vendedor, socio]);
  const base = useMemo(() => unaPorGrupo(deQuien.filter((p) => (viene ? enLoQueViene(p, ctx.hoy) : enRango(p, rango, porFecha))), ctx),
    [deQuien, viene, rango?.desde, rango?.hasta, porFecha, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  // **Mías (N) y De todos (N) siguen al periodo** (2026-12-17, lo marcó el
  // cliente con una foto de Diciembre 2026: *"¿por qué sale de todos (120)?
  // si en este mes no hay 120…"*): contaban todas las cotizaciones desde
  // siempre. Ahora cuentan las del periodo elegido (sin el filtro de estado
  // ni el de vendedor, que son otra cosa), y la pantalla las pone en los botones.
  const cuentaMias = useMemo(() => unaPorGrupo(mias.filter((p) => (viene ? enLoQueViene(p, ctx.hoy) : enRango(p, rango, porFecha))), ctx).length,
    [mias, viene, rango?.desde, rango?.hasta, porFecha, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  const cuentaTodos = useMemo(() => unaPorGrupo(ctx.todas.filter((p) => (viene ? enLoQueViene(p, ctx.hoy) : enRango(p, rango, porFecha))), ctx).length,
    [viene, rango?.desde, rango?.hasta, porFecha, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onCuentas?.({ mias: cuentaMias, todos: cuentaTodos }); }, [cuentaMias, cuentaTodos]); // eslint-disable-line react-hooks/exhaustive-deps
  // **📞 Recontactar no sigue al periodo** (2026-11-25, lo pidió el cliente:
  // *"un cuadro como el de agenda para filtrar por recontactar y aparecen
  // todas las cotizaciones que tienen un recontacto puesto"*): de *De quién*,
  // todas las fechas.
  const todasDeQuien = useMemo(() => unaPorGrupo(deQuien, ctx), [deQuien, ctx]);
  const recontacto = useMemo(() => cuentasDeRecontacto(todasDeQuien, ctx.hoy), [todasDeQuien, ctx]);
  // **Por cobrar es la deuda a hoy** (2026-12-16): tampoco sigue al periodo.
  // Con *Lo que viene* —lo que abre la Lista— un evento ya pasado y sin pagar
  // no se veía, y es justo el que más importa cobrar.
  const cobranza = useMemo(() => cobrosPorAtraso(todasDeQuien, ctx), [todasDeQuien, ctx]);
  // **El ranking por vendedor** (2026-12-16): de lo que se mira, sin el
  // vendedor elegido —lo elige el ranking—; lo del periodo y la deuda a hoy.
  const sinVendedor = useMemo(() => (equipo ? visibles : mias).filter((p) => !socio || p.socio === socio), [equipo, visibles, mias, socio]);
  const ranking = useMemo(() => rankingVendedores(
    unaPorGrupo(sinVendedor.filter((p) => (viene ? enLoQueViene(p, ctx.hoy) : enRango(p, rango, porFecha))), ctx),
    unaPorGrupo(sinVendedor, ctx), ctx),
  [sinVendedor, viene, rango?.desde, rango?.hasta, porFecha, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = useMemo(() => resumenLista(base, ctx), [base, ctx]);
  const meses = useMemo(() => ganadoPorMes(unaPorGrupo(deQuien, ctx), ctx), [deQuien, ctx]);
  const cuantas = useMemo(() => cuentasPorFiltro(base, ctx), [base, ctx]);
  // **La agenda no sigue al periodo** (2026-11-23): es de hoy y de los
  // próximos días, de lo que se mira en *De quién*.
  // **Cada cotización en una sola sección** (2026-11-26, `agendaDe(…, { unaVez })`).
  const agenda = useMemo(() => agendaDe(deQuien, ctx.hoy, ctx.seguimiento,
    { unaVez: true, listas: gruposPorConfirmar(ctx.todas, ctx.lineas, ctx.hoy) }), [deQuien, ctx]);
  const deHoy = cuentasDeHoy(agenda);
  const lista = useMemo(() => (filtro === 'recontactar'
    ? ordenarPorRecontacto(todasDeQuien.filter((p) => pasaFiltro(p, filtro, ctx) && calzaBusqueda(p, busqueda)), ctx.hoy)
    : filtro === 'porCobrar'
      ? ordenarPorAtraso(todasDeQuien.filter((p) => pasaFiltro(p, filtro, ctx) && (!tramo || tramoDeCobro(p, ctx) === tramo)
        && calzaBusqueda(p, busqueda)), ctx)
      : filtro === 'comisionPosible'
        ? ordenarPorRevisar(base.filter((p) => pasaFiltro(p, filtro, ctx) && calzaBusqueda(p, busqueda)), ctx)
        : ordenarLista(base.filter((p) => pasaFiltro(p, filtro, ctx) && calzaBusqueda(p, busqueda)), ctx)),
  [base, todasDeQuien, filtro, tramo, busqueda, ctx]);

  const nombreSocio = (id: string) => socios.find((s) => s.id === id)?.nombre ?? id;
  const esMes = periodo.length === 7;
  const titulo = !rango ? '' : esMes ? mesEnPalabras(periodo) : rangoEnPalabras([rango.desde, rango.hasta]);
  /**
   * **⬇ Excel** (2026-12-17, lo pidió Juan Manuel): lo que se ve, con sus
   * filtros. Se dice en palabras cuáles van puestos (van a la bitácora).
   */
  const filtrosPuestos = [`estado: ${filtro}`, `periodo: ${viene ? 'lo que viene' : periodo || 'todo'}`,
    vendedor && `vendedor: ${vendedor}`, socio && `socio: ${nombreSocio(socio)}`, busqueda && `búsqueda: ${busqueda}`,
    tramo && `atraso: ${tramo}`].filter(Boolean).join(' · ');
  const botonExcel = (filas: Presupuesto[]) => (
    <BotonExcel rol={rol} pantalla="Cotizaciones" cuando={viene ? 'lo que viene' : periodo || 'todo'} filtros={filtrosPuestos}
      className="max-lg:mt-2 max-lg:w-full lg:order-2"
      tabla={() => tablaCotizaciones(filas, ctx, nombreSocio)} />
  );
  const alternar = (f: FiltroLista) => { setTramo(''); setFiltro(filtro === f ? filtroInicial : f); };
  /** De quién es lo ganado mes a mes: lo que eligió en *De quién*, dicho en el título. */
  const deQuienGanado = [vendedor, socio && nombreSocio(socio)].filter(Boolean).join(' · ')
    || (!equipo || soloMias ? 'Tuyas' : 'Todo el equipo');

  return (
    <div>
      {/* 1. Cuándo y de quién. **El periodo, primero y en su fila**
          (2026-12-17, lo pidió el cliente: *"no puede hacer estos saltos de
          posición… tiene que tener enfoque en elegir intuitivamente el rango
          que estoy revisando"*): la barra fija de `ElegirPeriodo`, con *☰
          Filas · ▦ Tablero* al final. Debajo, *De quién*. Cambiar de *Lo que
          viene* a *Mes* ya no mueve nada de lugar. */}
      <ElegirPeriodo
        modos={[{ clave: 'viene', rotulo: 'Lo que viene', corto: 'Viene' }, { clave: 'semana', rotulo: 'Semana' },
          { clave: 'mes', rotulo: 'Mes' }, { clave: 'todo', rotulo: 'Todo' }]}
        modo={viene ? 'viene' : !periodo ? 'todo' : esMes ? 'mes' : 'semana'}
        onModo={(m) => setPeriodo(m === 'viene' ? LO_QUE_VIENE : m === 'mes' ? ctx.hoy.slice(0, 7)
          : m === 'semana' ? semanaDe(ctx.hoy) : '')}
        titulo={rango ? titulo : undefined}
        sinFlechas={viene ? 'De hoy en adelante' : 'Todas las fechas'}
        onMover={(n) => setPeriodo(esMes ? moverMes(periodo, n) : sumarDias(periodo, 7 * n))}
        fechas={[
          { clave: 'evento', icono: '📅', largo: 'Fecha del evento', corto: 'Evento' },
          { clave: 'cotizada', icono: '✍', largo: 'Fecha de cotización', corto: 'Cotización' }]}
        fechasApagadas={!rango}
        fecha={porFecha} onFecha={(k) => setPorFecha(k as PorFecha)}
        alLado={onTablero ? <BotonVistaTablero tablero={tablero} onCambiar={onTablero} /> : undefined} />
      {equipo && (
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="De quién">
          <BotonPorVendedor vendedor={vendedor} onSoltar={() => setVendedor('')} opciones={vendedoresDe(ctx.todas)}
            onElegir={(id) => { setVendedor(id); onDeTodos(); }} />
          <FiltroConBuscador texto="🤝 Por socio…" icono="🤝" tono="cielo" elegido={socio} nombre={socio ? nombreSocio(socio) : ''}
            etiqueta="Buscar socio comercial" vacia="No hay socios comerciales."
            opciones={socios.map((s) => {
              const n = unaPorGrupo(ctx.todas.filter((p) => p.socio === s.id), ctx).length;
              return { id: s.id, nombre: s.nombre, detalle: `${n} ${n === 1 ? 'cotización' : 'cotizaciones'}${s.activo ? '' : ' · desactivado'}` };
            })}
            onElegir={(id) => { setSocio(id); onDeTodos(); }} onSoltar={() => setSocio('')} />
        </div>
      )}

      {/* 2. **Las tarjetas, en tres grupos** (2026-11-26, lo pidió el cliente:
          *"el orden de las tarjetas es (en carrera, cotizado), (agenda,
          recontactar, por cobrar), (ganados, tasa cierre), y márcalos
          decentemente"*): lo que está en curso, lo que hay que hacer y el
          resultado, cada grupo en su marco con su rótulo. En el computador
          grande, los tres en una fila; más angosto, uno debajo del otro. El
          ancho de cada grupo va por cuántas tarjetas lleva, con un poco más
          para *Resultado*: así *Tasa de cierre* no se dobla. */}
      {/* **💰 La comisión, en su propia sección** (2026-11-26): con ella son
          cuatro grupos. Desde 1230px van de a dos por fila —*En curso* y *Por
          hacer*, *Resultado* y *Comisión*— en una grilla de 12 columnas, y
          a 1800px los cuatro en una fila doblaban los títulos. Sin ella (quien no ve comisiones),
          los tres de siempre en una fila. */}
      <div className={`mt-2 grid gap-2 ${r.comision
        ? 'min-[1230px]:grid-cols-12'
        : 'min-[1230px]:grid-cols-[minmax(0,3.2fr)_minmax(0,5fr)_minmax(0,3.7fr)]'}`}>
        <GrupoTarjetas titulo="En curso" columnas="grid-cols-2" ancho={r.comision ? ANCHO_GRUPO.angosto : ''}>
          <Tarjeta que="En carrera" ayuda="listaEnCarrera" valor={String(r.enCarrera.n)}
            nota={`${r.enCarrera.gente} ${r.enCarrera.gente === 1 ? 'persona posible' : 'personas posibles'}`}
            tono="border-rosa/50 bg-rosa/[0.05]" activa={filtro === 'enCarrera'} onClick={() => setFiltro('enCarrera')} />
          <Tarjeta que="Cotizado" ayuda="listaCotizado" valor={enPesos(r.cotizado.monto)}
            nota={`${r.cotizado.n} ${r.cotizado.n === 1 ? 'mandada' : 'mandadas'}${r.cotizado.borradores
            ? ` · ${r.cotizado.borradores} sin mandar${r.cotizado.montoBorradores ? ` (${enPesos(r.cotizado.montoBorradores)})` : ''}` : ''}`}
            tono="border-rosa/50 bg-rosa/[0.05]" activa={filtro === 'mandadas'} onClick={() => alternar('mandadas')} />
        </GrupoTarjetas>
        <GrupoTarjetas titulo="Por hacer" tono="ambar" columnas="grid-cols-2 sm:grid-cols-3" ancho={r.comision ? ANCHO_GRUPO.ancho : ''}>
          {/* **🗓 Agenda** (2026-11-23, reemplaza a *Por seguir*): lo que toca
              hoy —contactar o mandar una cotización prometida—. Se aprieta y se
              ve la agenda entera. */}
          <Tarjeta que="🗓 Agenda" ayuda="listaAgenda" valor={String(deHoy.hoy)}
            nota={deHoy.hoy ? `para hoy${deHoy.atrasadas ? ` · ${deHoy.atrasadas} atrasadas` : ''}`
            : deHoy.semana ? `nada hoy · ${deHoy.semana} esta semana` : 'nada pendiente'}
            tono={deHoy.atrasadas ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto'
            : deHoy.hoy ? 'border-ambar-fuerte/50 bg-ambar/[0.07] text-ambar-texto' : 'border-hueso/20 bg-panel'}
            activa={filtro === 'agenda'} onClick={() => alternar('agenda')} />
          {/* **📞 Recontactar** (2026-11-25): todas las que tienen un día para
              volver a contactarlo, de todas las fechas. */}
          <Tarjeta que="Recontactar" ayuda="listaRecontactar" valor={String(recontacto.total)}
            nota={recontacto.atrasadas ? `${recontacto.atrasadas} ${recontacto.atrasadas === 1 ? 'atrasada' : 'atrasadas'}${recontacto.hoy ? ` · ${recontacto.hoy} hoy` : ''}`
            : recontacto.hoy ? `${recontacto.hoy} para hoy` : recontacto.total ? 'ninguna atrasada' : 'ninguna puesta'}
            tono={recontacto.atrasadas || recontacto.hoy ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto'
            : recontacto.total ? 'border-ambar-fuerte/50 bg-ambar/[0.07] text-ambar-texto' : 'border-hueso/20 bg-panel'}
            activa={filtro === 'recontactar'} onClick={() => alternar('recontactar')} />
          {/* **La deuda a hoy** (2026-12-16): de todas las fechas, y lo
              atrasado dicho en la nota. Apretarla abre los tramos. */}
          <Tarjeta que="Por cobrar" ayuda="listaPorCobrar" valor={enPesos(cobranza.total.monto)}
            nota={cobranza.atrasado.monto ? `${enPesos(cobranza.atrasado.monto)} atrasado · ${cobranza.total.n} ${cobranza.total.n === 1 ? 'ganada' : 'ganadas'}`
              : `${cobranza.total.n} ${cobranza.total.n === 1 ? 'ganada' : 'ganadas'} con saldo`}
            tono={cobranza.atrasado.monto ? 'border-rojo-fuerte/50 bg-rojo/[0.06] text-rojo-texto'
              : cobranza.total.monto ? 'border-ambar-fuerte/50 bg-ambar/[0.07] text-ambar-texto' : 'border-hueso/20 bg-panel'}
            activa={filtro === 'porCobrar'} onClick={() => alternar('porCobrar')} />
        </GrupoTarjetas>
        <GrupoTarjetas titulo="Resultado" tono="verde" columnas="grid-cols-2" ancho={r.comision ? ANCHO_GRUPO.mitad : ''}>
          <Tarjeta que="Ganado" ayuda="listaGanado" valor={enPesos(r.ganado.monto)}
            nota={`${r.ganado.n} ${r.ganado.n === 1 ? 'evento' : 'eventos'}`}
            tono="border-verde-fuerte/40 bg-verde/[0.06] text-verde-texto" activa={filtro === 'ganadas'} onClick={() => alternar('ganadas')} />
          <Tarjeta que="Tasa de cierre" ayuda="listaTasa" valor={r.tasa.pct == null ? '—' : `${r.tasa.pct}%`}
            nota={`${r.tasa.ganadas} ${r.tasa.ganadas === 1 ? 'ganada' : 'ganadas'} · ${r.tasa.perdidas} ${r.tasa.perdidas === 1 ? 'perdida' : 'perdidas'}`}
            tono="border-hueso/20 bg-panel" />
        </GrupoTarjetas>
        {/* **💰 La comisión, aparte** (2026-11-26, lo pidió el cliente: primero
            *"mostrar la ganancia (comisión) del vendedor también, para
            motivarlo a ganar más"*, y después *"comisión debe ser una sección
            más separada, que muestre la posible ganancia por ganadas y aparte
            la comisión garantizada (por cotización pagada)"*). De las ganadas
            que se están mirando: **posible**, la de las que el cliente todavía
            no termina de pagar; **garantizada**, la de las que pagó y pagos
            revisó. Al vendedor, *Tu comisión*; a la gerencia, la del vendedor
            elegido o la de todos. Solo si esta cuenta ve comisiones. */}
        {r.comision && (
          <GrupoComision titulo={`💰 ${!equipo || soloMias ? 'Tu comisión' : vendedor ? `Comisión de ${vendedor}` : 'Comisiones'}`}
            c={r.comision} ancho={ANCHO_GRUPO.mitad}
            notaGarantizada={`${r.comision.nGarantizada} ${r.comision.nGarantizada === 1 ? 'pagada' : 'pagadas'}`}
            activa={filtro === 'comisionPosible' ? 'posible' : filtro === 'comisionGarantizada' ? 'garantizada' : undefined}
            onPosible={() => alternar('comisionPosible')} onGarantizada={() => alternar('comisionGarantizada')} />
        )}
      </div>

      {/* 3. **Ganado mes a mes** (2026-11-22, lo pidió el cliente: *"no se
          entiende rápido. El título debería ser entonces distinto"*). El
          título dice **de quién es** —*Todo el equipo*, *Tuyas*, un vendedor o
          un socio, lo que se eligió en *De quién*—, y **sale solo mirando
          *Todo***: con *Mes* o *Semana* el periodo de arriba no lo movía, y la
          tarjeta *Ganado* ya dice lo de ese periodo. */}
      {meses.length > 0 && periodo === '' && (
        <div className="mt-3 lg:flex lg:items-center lg:gap-3">
          <p className="flex shrink-0 flex-wrap items-center gap-x-1.5 text-[13px] font-semibold uppercase tracking-wider text-hueso/60">
            Ganado mes a mes ·
            <b className="text-[15px] normal-case tracking-normal text-hueso">{deQuienGanado}</b>
            <AyudaCorta tema="listaPorMes" />
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2 lg:mt-0">
            {meses.map((m) => (
              <div key={m.mes} className="rounded-lg border border-verde/40 bg-panel px-3 py-1.5">
                <p className="text-[13px] font-semibold text-hueso/70 first-letter:uppercase">{mesEnPalabras(m.mes)}</p>
                <p className="text-[15px] font-bold tabular-nums text-verde-texto">{enPesos(m.monto)}</p>
                <p className="text-[13px] text-hueso/60">{m.cantidad} {m.cantidad === 1 ? 'evento' : 'eventos'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* **🏆 Por vendedor** (2026-12-16): para quien ve el equipo, mirando
          a todos (sin un vendedor elegido ni *Mías*) y con dos o más. */}
      {equipo && !vendedor && !soloMias && ranking.length >= 2 && (
        <div className="mt-3">
          <RankingVendedores filas={ranking} onVendedor={(v) => { setVendedor(v); onDeTodos(); }}
            periodo={viene ? 'Lo que viene' : !periodo ? 'Todo' : titulo.charAt(0).toUpperCase() + titulo.slice(1)} />
        </div>
      )}

      {/* **El tablero por estado** (2026-12-16): las columnas en vez de las filas, con el buscador. */}
      {tablero && onTablero ? (
        <div className="mt-3">
          <div className="mb-3 flex items-center gap-2">
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por cliente, N°, tipo de evento o vendedor" aria-label="Buscar cotización"
            className="min-h-[44px] w-full rounded border border-hueso/20 bg-tinta px-3 text-[15px] focus:border-oro focus:outline-none sm:max-w-md" />
          <AyudaCorta tema="tablero" />
          {botonExcel(base.filter((p) => calzaBusqueda(p, busqueda)))}
          </div>
          <TableroCotizaciones lista={base.filter((p) => calzaBusqueda(p, busqueda))} ctx={ctx}
            puedeMover={puedeMover ?? (() => false)} onAbrir={onAbrir ?? (() => {})} onSeCayo={onSeCayo ?? (() => {})}
            onCambio={onCambio ?? (() => {})} />
        </div>
      ) : <>
      {/* 4. Estado, el buscador y la lista. */}
      <div className="mt-3 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Estado">
        {ESTADOS.map(([k, t]) => (
          <button key={k} type="button" onClick={() => { setTramo(''); setFiltro(k); }} aria-pressed={filtro === k}
            className={`boton min-h-[44px] ${filtro === k ? 'border-oro bg-oro/15 font-semibold' : ''}`}>
            {t} <span className="ml-1 tabular-nums text-hueso/60">{cuantas[k]}</span>
          </button>
        ))}
      </div>
      {DE_LAS_TARJETAS[filtro] && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-[14px] lg:order-3 lg:mt-0 lg:basis-full">
          Mostrando {DE_LAS_TARJETAS[filtro]} ({filtro === 'recontactar' ? recontacto.total : filtro === 'porCobrar' ? cobranza.total.n : cuantas[filtro]}).
          <button type="button" className="boton min-h-[40px]" onClick={() => { setTramo(''); setFiltro('enCarrera'); }}>Ver todo lo en carrera</button>
        </p>
      )}
      <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por cliente, N°, tipo de evento o vendedor" aria-label="Buscar cotización"
        className={`mt-2 min-h-[44px] w-full rounded border border-hueso/20 bg-tinta px-3 text-[15px]
                   focus:border-oro focus:outline-none sm:max-w-md lg:order-2 lg:ml-auto lg:mt-0 ${filtro === 'agenda' ? 'lg:w-80' : 'lg:w-56'} lg:flex-none`} />
      {filtro !== 'agenda' && botonExcel(lista)}
      </div>

      {/* **⏳ Por cobrar según el atraso** (2026-12-16), al apretar *Por cobrar*. */}
      {filtro === 'porCobrar' && cobranza.total.n > 0 && (
        <div className="mt-3">
          <CobranzaPorAtraso d={cobranza} tramo={tramo} onTramo={setTramo} porVendedor={equipo && !vendedor}
            onVendedor={(v) => { setVendedor(v); onDeTodos(); }} />
        </div>
      )}

      <div className="mt-3">
        {filtro === 'agenda' ? verAgenda(agenda) : lista.length === 0 ? (
          <p className="rounded border border-dashed border-hueso/20 p-5 text-[15px] text-hueso/60">Ninguna calza.</p>
        ) : (
          <ul className={LISTA_FILAS} data-columnas="lista">
            {lista.map((p) => {
              const detalle = (
                <>
                  {/* **🧾 Por revisar** (2026-12-18): el cliente pagó y falta
                      que pagos revise el cobro, en el Envío, para que la
                      comisión quede garantizada. */}
                  {filtro.startsWith('comision') && ctx.comisiones?.[p.id]?.porRevisar && (
                    <span data-paso={PASO.envio} className="font-semibold text-ambar-texto">🧾 Pagó: falta revisar el cobro</span>)}
                  {p.creadoPor && <Gestiona nombre={p.creadoPor} />}
                  {p.socio && <span>🤝 {nombreSocio(p.socio)}</span>}
                  {p.tipoEvento && <span>{p.tipoEvento}</span>}
                  {/* El día elegido para recontactarlo va como la pastilla 📞,
                      en la primera fila (2026-11-25): `fila` la pone. */}
                  {proximosPasos(p, ctx).filter((x) => !x.contacto).map((x) => (
                    <span key={x.texto} data-paso={x.paso} className={TONO_PASO[x.tono]}>{x.texto}</span>))}
                </>
              );
              return fila(p, detalle);
            })}
          </ul>
        )}
      </div>
      </>}
    </div>
  );
}


/** Cuánto ocupa cada grupo en la grilla de 12 columnas, cuando son cuatro (con la comisión): de a dos por fila. */
const ANCHO_GRUPO = {
  angosto: 'min-[1230px]:col-span-5',
  ancho: 'min-[1230px]:col-span-7',
  mitad: 'min-[1230px]:col-span-6'
};
