'use client';

/**
 * Las cotizaciones (Fase 2, 2026-11-10): la pantalla de `/presupuestos`.
 *
 * **Parte de un calendario**, con el formato del de la portada —semanas en
 * cajas, una tarjeta por día— y no el de `/turnos`. Cada tarjeta dice de un
 * vistazo cuántas cotizaciones **mandadas** tiene ese día y cuánta gente
 * sumarían, si alguna ya se ganó y —solo para quien los creó— cuántos
 * candidatos y borradores suyos quedan sin mandar, con un botón grande
 * **Cotizar** que abre la ventana con la fecha puesta.
 *
 * Tres vistas, con botones arriba:
 * - **Calendario**: los días que tienen algo cotizado o que están en el
 *   calendario del local, de la semana en curso en adelante.
 * - **Sin fecha**: las que todavía no tienen día exacto ("marzo o abril"),
 *   que no caben en ningún día.
 * - **📋 Lista** (2026-11-17, antes *🔎 Buscar*): la vista de la gerencia,
 *   con tarjetas de resumen, filtros y buscador. Ver `ListaCotizaciones`.
 */
import AvisoCotizacionesSitio from './AvisoCotizacionesSitio';
import { PastillaEnvio } from './ConfirmarEnvio';
import { pasoDelClic } from './pasoDelClic';
import { LISTA_FILAS, BOTON_VISTA } from './filaCotizacion';
import BotonPorVendedor from './BotonPorVendedor';
import { porConfirmarDelGrupo, esNuevaDelSitio, esNuevaPara, promoDelOrigen, gruposPorConfirmar } from '@/lib/envio';
import { ahoraEnChile } from '@/lib/bitacora';
import type { AvisoSitio } from '@/lib/promociones';
import type { AvisoSinConfirmar } from '@/lib/envio';
import { porCoordinar } from '@/lib/presupuestos';
import { PASO, pasoDelEstado, pasoDeTexto } from '@/lib/pasos';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import AyudaCorta from './AyudaCorta';
import { marcoGrupo, BandaGrupo } from './TarjetaLista';
import Ayuda from './Ayuda';
import { usarSoloMira } from './SesionCliente';
import { Aviso } from './CalendarView';
import CotizacionDialogo, { type DatosCotizar } from './CotizacionDialogo';
import {
  estadoVisible, folioDe, lineasDe, totalDe, gentePosible, cuentaComoPosible, cuentaEnElCalendario,
  porVencer, vencidoSinCerrar, diasParaVencer, ESTADO_PRESUPUESTO,
  type Presupuesto, type LineaPresupuesto
} from '@/lib/presupuestos';
import { estaCerrado, esPrivada, esExclusiva } from '@/lib/columnas';
import { semanaDe, sumarDias, rangoEnPalabras, enPalabras, esFecha } from '@/lib/fechas';
import ElegirPeriodo from './ElegirPeriodo';
import MarcoVer from './MarcoVer';
import {
  MODOS_CALENDARIO, LO_QUE_VIENE, rangoDelPeriodo, cambiarModo, moverPeriodo, tituloDelPeriodo, lunesDelPeriodo,
  type PeriodoCalendario
} from '@/lib/periodoCalendario';
import { enPesos } from '@/lib/ocupacion';
import { grupoDe, alternativasDe, principalDe, enCarrera } from '@/lib/cotizar';
import SeCayo from './SeCayo';
import { avisosDeCobro, porRevisar } from '@/lib/cobros';
import { faltaDevolver } from '@/lib/cancelacion';
import { puede, puedeTocarPresupuesto, esSuya, ROL, type Rol } from '@/lib/auth';
import Agenda from './Agenda';
import NotasCotizacion from './NotasCotizacion';
import { agendaDe, paraHoy, recontactoDe, type ItemAgenda } from '@/lib/agenda';
import { puedeVerNotas, ordenarNotas, type Nota } from '@/lib/notas';
import type { Ocupacion } from '@/lib/tipos';
import PuntoDia, { PuntoYPalabra } from './PuntoDia';
import FechaDia, { MarcaAhora, MARCO_HOY } from './FechaDia';
import BandaSeccion, { TONO, CABEZA_SEMANA, FECHA_SEMANA } from './BandaSeccion';
import { BarraDia, COLOR_TARJETA } from './TarjetaDia';
import CalendarioMes, { BotonVistaCalendario, type CeldaDia } from './CalendarioMes';
import { semanasDelMes, semanaEnFila } from '@/lib/vistaCalendario';
import { partesDelDia } from './PuntoDia';
import { enCorto, mesDe, hoy as fechaDeHoy } from '@/lib/fechas';

import AvisoSobrecupo, { type SobrecupoCorto } from './AvisoSobrecupo';
import Pendientes, { FilaPendiente } from './Pendientes';
import { pendientesDeCotizaciones } from '@/lib/pendientesDePantalla';
import AvisoFijo from './AvisoFijo';
import { BotonMias, BotonTodos } from './BotonMias';
import { Gestiona } from './CotizadoDelDia';
import { Pastilla, PastillaCotizado, PastillaContacto, PastillaNueva } from './Pastilla';
import ListaCotizaciones from './ListaCotizaciones';
import { vendedoresDe } from '@/lib/listaCotizaciones';
import EmpresaCliente from './EmpresaCliente';
import { alVolverA } from './Movimientos';
import { veElEquipo, type ContextoLista, type FiltroLista } from '@/lib/listaCotizaciones';

/** Los filtros de la Lista que se pueden pedir desde otra pantalla (`?lista=`). */
const FILTROS_DE_AFUERA: FiltroLista[] = ['ganadas', 'porCobrar', 'enCarrera', 'todas', 'recontactar', 'mandadas',
  'comisionPosible', 'comisionGarantizada'];

type Datos = DatosCotizar & {
  presupuestos: Presupuesto[]; lineas: LineaPresupuesto[];
  /** Los avisos que esta cuenta cerró para siempre (2026-11-13). */
  avisosLeidos?: string[];
  /** Si su cuenta eligió la vista *Calendario* (2026-12-08); sin fila, no viene. */
  calendario?: boolean;
  /** Si su cuenta ve la Lista en el tablero por estado (2026-12-16); sin fila, no viene. */
  tablero?: boolean;
  /** Las cotizaciones del sitio que esta cuenta no ha visto (2026-11-23). */
  delSitio?: AvisoSitio[];
  /** Las listas que esta cuenta no ha confirmado como mandadas (2026-11-25, `lib/envio.ts`). */
  sinConfirmar?: AvisoSinConfirmar[];
  /** Reservas con la mesa cobrada y el día cerrado (2026-12-23). */
  mesasCobradas?: string[];
  cobros?: { presupuesto: string; monto: number; revisadoPor?: string; concepto?: string }[];
  /** Los días que se pasaron del cupo (2026-11-12). Ver `AvisoSobrecupo`. */
  sobrecupo?: SobrecupoCorto[];
  /** El día en que se ganó cada cotización (2026-11-17, para la Lista). */
  ganadaEl?: Record<string, string>;
  /** La comisión de cada ganada que esta cuenta puede ver (2026-11-26): la línea 💰 de *Ganado*. */
  comisiones?: Record<string, { monto: number; pagada: boolean; porRevisar: boolean }>;
};

/** El color de cada estado: se distingue por la pastilla con borde. */
const COLOR: Record<string, string> = {
  [ESTADO_PRESUPUESTO.candidato]: 'border-cielo/60 text-cielo-texto',
  [ESTADO_PRESUPUESTO.borrador]: 'border-hueso/30 text-hueso/80',
  [ESTADO_PRESUPUESTO.enviado]: 'border-rosa/60 text-rosa-texto',
  [ESTADO_PRESUPUESTO.negociacion]: 'border-ambar/60 text-ambar-texto',
  [ESTADO_PRESUPUESTO.aceptado]: 'border-verde-fuerte bg-verde/15 text-verde-texto',
  [ESTADO_PRESUPUESTO.rechazado]: 'border-hueso/20 text-hueso/55',
  [ESTADO_PRESUPUESTO.noElegida]: 'border-hueso/20 text-hueso/55',
  [ESTADO_PRESUPUESTO.cancelada]: 'border-rojo-fuerte/70 text-rojo-texto',
  Vencida: 'border-ambar/50 text-ambar-texto'
};

export function PastillaEstado({ estado }: { estado: string }) {
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[13px] font-semibold
                      ${COLOR[estado] ?? 'border-hueso/30 text-hueso/80'}`}>
      {estado}
    </span>
  );
}


/**
 * Qué es ese día cuando no trae ocupación —uno cerrado sin reservas, o uno
 * que no está en el calendario—, con el mismo punto y los mismos colores que
 * `PuntoDia`. Con ocupación manda `PuntoDia`, que además pinta el semáforo.
 */
function palabraDelDia(estado: string | undefined): { punto: string; texto: string; clase: string } {
  if (estado === undefined) return { punto: '⚪', texto: 'sin abrir', clase: 'text-hueso/60' };
  if (estaCerrado(estado)) return { punto: '🔴', texto: 'no abre', clase: 'text-rojo-texto' };
  if (esExclusiva(estado)) return { punto: '🟣', texto: 'exclusivo', clase: 'text-morado-texto' };
  if (esPrivada(estado)) return { punto: '🔵', texto: 'privado', clase: 'text-cielo-texto' };
  return { punto: '🟢', texto: 'público', clase: 'text-hueso/65' };
}

export default function CotizacionesVista({ calendario = false, tablero = false }: {
  /** Si la cuenta eligió la vista *Calendario* (2026-12-08): viene de la sesión. */
  calendario?: boolean;
  /** Si la cuenta ve la Lista en el tablero por estado (2026-12-16): viene de la sesión. */
  tablero?: boolean;
} = {}) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  const [sinPermiso, setSinPermiso] = useState(false);
  const [vista, setVista] = useState<'calendario' | 'sinFecha' | 'lista'>('calendario');
  /** Lo que cuenta la Lista para *Mías (N)* y *De todos (N)*, con su periodo (2026-12-17). */
  const [cuentasLista, setCuentasLista] = useState<{ mias: number; todos: number } | null>(null);
  /**
   * **La Lista ya filtrada, desde otra pantalla** (2026-12-16, los números de
   * *Mi panel*): `/presupuestos?lista=porCobrar` o `?lista=ganadas&periodo=2026-12`.
   */
  const [inicioLista, setInicioLista] = useState<{ filtro?: FiltroLista; periodo?: string; socio?: string }>({});
  /** Vista gerencia sin el permiso de cotizar: se mira y no se crea nada. */
  const soloMira = usarSoloMira('presupuestos');
  /**
   * **Mías o de todos** (2026-11-12, lo pidió el cliente). Filtra la pantalla
   * entera —el calendario, *Sin fecha*, *Todas* y los avisos de arriba— y no
   * lo que cada uno puede tocar, que sigue igual. El vendedor parte en las
   * suyas; los demás, en todas. La elección se recuerda en este navegador.
   */
  const [de, setDe] = useState<'' | 'mias' | 'todos'>('');
  useEffect(() => {
    try {
      const g = localStorage.getItem('blp-cotizaciones-de');
      if (g === 'mias' || g === 'todos') setDe(g);
    } catch { /* sin almacenamiento: vale el de siempre */ }
  }, []);
  function elegirDe(v: 'mias' | 'todos') {
    setDe(v);
    try { localStorage.setItem('blp-cotizaciones-de', v); } catch { /* da igual */ }
  }
  /**
   * **👤 Por vendedor…, también en el calendario** (2026-11-26, lo pidió el
   * cliente: *"en calendario cotizaciones debo poder filtrar también por
   * vendedor"*). Uno solo para las tres vistas —el calendario, *Sin fecha* y la
   * Lista—: elegido en una, sigue al cambiar. Para quien ve al equipo (la
   * gerencia, pagos y el administrador). Vacío, todos.
   */
  const [vendedor, setVendedor] = useState('');
  const [semanas, setSemanas] = useState(10);
  /**
   * **El periodo del calendario** (2026-11-24, lo pidió el cliente:
   * *"aplícalo para cotizaciones también"*): el mismo marco del calendario de
   * Reservas —*Lo que viene · Semana · Mes*, con ◀ ▶—, con la misma cuenta
   * (`lib/periodoCalendario.ts`).
   */
  const [periodo, setPeriodo] = useState<PeriodoCalendario>(
    () => (calendario ? { modo: 'mes', en: mesDe(fechaDeHoy()) } : LO_QUE_VIENE));
  /**
   * **☰ Días con algo · 📅 Calendario** (2026-12-08, lo pidió el cliente; ver
   * `CalendarioMes`), lo mismo que en Reservas. Parte en lo de la sesión; si
   * su cuenta dice otra cosa (lo cambió en otro aparato), manda la cuenta.
   */
  const [vistaCal, setVistaCal] = useState(calendario);
  /** **La Lista en el tablero por estado** (2026-12-16, `TableroCotizaciones`): como la vista Calendario, de la sesión y después de la cuenta. */
  const [vistaTablero, setVistaTablero] = useState(tablero);
  const [diaCal, setDiaCal] = useState<string | null>(null);
  const cuentaLeida = useRef(false);
  /** Qué día está abierto en el calendario, para ver sus cotizaciones. */
  const [diaAbierto, setDiaAbierto] = useState<string | null>(null);
  /** La ventana: una cotización existente, o una nueva (con fecha opcional). */
  /** La cotización a la que se le está diciendo *Se cayó* desde la lista. */
  const [cayendo, setCayendo] = useState<Presupuesto | null>(null);
  /** Las notas abiertas desde una fila de la agenda (2026-11-23). */
  const [anotando, setAnotando] = useState<Presupuesto | null>(null);
  /**
   * `paso`: en cuál se abre (2026-11-26, el del dato apretado: `lib/pasos.ts`).
   * `preguntar`: abre además *¿La mandaste?* (la pastilla ✉).
   */
  const [abierta, setAbierta] = useState<
    { p: Presupuesto | null; fecha?: string; cliente?: string; paso?: number; preguntar?: boolean } | null>(null);
  /**
   * **Abriendo otra cotización** —la recién creada, una alternativa nueva o
   * la otra pestaña del grupo— mientras llega la lista recargada.
   *
   * **La ventana de antes se queda a la vista** (2026-11-12, lo reclamó el
   * cliente: *"desaparece todo el pop-up"*). Antes se cerraba y se volvía a
   * abrir cuando la planilla contestaba, y con la planilla de verdad eso era
   * un par de segundos de pantalla vacía. Ahora se queda, tapada por un
   * *Abriendo…* que además impide apretar dos veces lo mismo, y se cambia
   * por la nueva recién cuando está. La nueva se abre ya guardada: con sus
   * pagos, sus comprobantes y su link.
   */
  const [abriendo, setAbriendo] = useState(false);

  const cargar = (): Promise<Datos | null> => fetch('/api/presupuestos').then((r) => r.json()).then((d) => {
    if (d.error) { setSinPermiso(!!d.permiso); setError(d.error); return null; }
    if (!cuentaLeida.current && typeof d.calendario === 'boolean') {
      cuentaLeida.current = true;
      if (typeof d.tablero === 'boolean') setVistaTablero(d.tablero);
      if (d.calendario !== vistaCal) {
        setVistaCal(d.calendario);
        setPeriodo((p) => (d.calendario && p.modo === 'viene' ? { modo: 'mes', en: mesDe(d.hoy) } : p));
      }
    }
    setDatos(d);
    return d as Datos;
  }).catch((e) => { setError(String(e)); return null; });

  async function abrirOtra(id: string, paso?: number) {
    setAbriendo(true);
    try {
      const d = await cargar();
      const p = d?.presupuestos.find((x) => x.id === id);
      if (p) setAbierta({ p, paso });
    } finally { setAbriendo(false); }
  }

  /**
   * **La ocupación de las semanas que se ven** (2026-11-11), para dibujar
   * cada día con su punto y su palabra igual que los otros calendarios —el
   * semáforo incluido—. Si no llega, el calendario se dibuja igual con el
   * estado del día; nada de esta pantalla depende de ella.
   */
  const [ocupacion, setOcupacion] = useState<Map<string, Ocupacion>>(new Map());
  /**
   * **Se vuelve a pedir al cerrar una ventana que cambió algo** (2026-11-12,
   * lo reclamó el cliente: marcaba una ganada, cerraba, y la tarjeta del día
   * ya decía *2 ganadas* pero el cupo seguía con el número de antes hasta
   * recargar la página). La lista de cotizaciones se recargaba; la
   * ocupación, que es otra ruta, no. Solo si hubo cambios: abrir y cerrar
   * para mirar no gasta una lectura.
   */
  const [versionOcupacion, setVersionOcupacion] = useState(0);
  /** Volver a pedir las cotizaciones y la ocupación: algo cambió de estado (una se confirmó como mandada). */
  const recargarTodo = () => { void cargar(); setVersionOcupacion((v) => v + 1); };
  const huboCambios = useRef(false);
  useEffect(() => {
    if (!datos) return;
    const rango = rangoDelPeriodo(periodo);
    const desde = rango?.desde ?? semanaDe(datos.hoy);
    fetch(`/api/ocupacion?desde=${desde}&hasta=${rango?.hasta ?? sumarDias(desde, semanas * 7)}`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d.ocupacion)
        && setOcupacion(new Map((d.ocupacion as Ocupacion[]).map((o) => [o.fecha, o]))))
      .catch(() => {});
  }, [datos?.hoy, semanas, versionOcupacion, periodo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { void cargar(); }, []);

  // Abrir una cotización desde otra pantalla: `/presupuestos?abrir=<id>`,
  // con `&paso=4` en el paso del dato que se apretó y `&preguntar=1` para la
  // pregunta *¿La mandaste?* (2026-11-26, `linkACotizacion()`).
  useEffect(() => {
    if (!datos) return;
    const q = new URLSearchParams(window.location.search);
    const id = q.get('abrir');
    const p = id ? datos.presupuestos.find((x) => x.id === id) : undefined;
    const paso = pasoDeTexto(q.get('paso'));
    const preguntar = q.get('preguntar') === '1';
    // `?cliente=<id>`: cotizarle a un cliente desde su ficha.
    const cliente = q.get('cliente');
    // `?cotizar=<fecha>`: cotizar ese día, desde la página del día (2026-11-12).
    const cotizar = q.get('cotizar') ?? '';
    if (p) setAbierta({ p, paso, preguntar });
    else if (cliente) setAbierta({ p: null, cliente });
    else if (esFecha(cotizar)) setAbierta({ p: null, fecha: cotizar });
    // `?cotizar=nueva`: una cotización nueva sin día, desde *+ Agregar
    // cotización* del calendario de Reservas (2026-12-07).
    else if (cotizar === 'nueva') setAbierta({ p: null });
    // `?lista=<filtro>&periodo=<AAAA-MM|todo>`: la Lista con ese filtro.
    const lista = q.get('lista') as FiltroLista | null;
    if (lista && FILTROS_DE_AFUERA.includes(lista)) {
      const per = q.get('periodo') ?? '';
      // `&vendedor=` / `&socio=` (2026-12-18): desde *Vendedores*, la
      // comisión de esa persona. Quien no ve al equipo ve solo lo suyo igual.
      const socioDe = q.get('socio') ?? '';
      setInicioLista({ filtro: lista, periodo: per === 'todo' ? '' : /^\d{4}-\d{2}$/.test(per) ? per : undefined,
        socio: socioDe || undefined });
      const vendedorDe = q.get('vendedor') ?? '';
      if (vendedorDe && veElEquipo(datos.rol)) { setVendedor(vendedorDe); setDe('todos'); }
      else if (socioDe && veElEquipo(datos.rol)) setDe('todos');
      setVista('lista');
    }
    if (p || cliente || esFecha(cotizar) || cotizar === 'nueva' || lista) window.history.replaceState(null, '', '/presupuestos');
  }, [datos]);

  const porDia = useMemo(() => {
    const m = new Map<string, Presupuesto[]>();
    for (const p of visiblesDe(datos, de, vendedor)) {
      if (!esFecha(p.fecha)) continue;
      // Una cancelada no ocupa el calendario de cotizar (2026-11-11, lo
      // pidió el cliente): sigue en *Todas*, con su devolución.
      if (p.estado === ESTADO_PRESUPUESTO.cancelada) continue;
      if (!m.has(p.fecha)) m.set(p.fecha, []);
      m.get(p.fecha)!.push(p);
    }
    return m;
  }, [datos, de, vendedor]);

  // Los días plegados del celular: ver `lineaDia`, más abajo.
  const [celular, setCelular] = useState(false);
  const [diasAbiertos, setDiasAbiertos] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const m = window.matchMedia('(max-width: 1023px)');
    const ver = () => setCelular(m.matches);
    ver(); m.addEventListener('change', ver);
    return () => m.removeEventListener('change', ver);
  }, []);
  const alternarDia = (f: string) => setDiasAbiertos((antes) => {
    const otro = new Set(antes);
    if (otro.has(f)) otro.delete(f); else otro.add(f);
    return otro;
  });
  // Volviendo de la página de un día, en el celular ese día se abre
  // (`Movimientos`, 2026-12-08).
  useEffect(() => alVolverA('/presupuestos', (f) => {
    setDiasAbiertos((antes) => new Set(antes).add(f));
    // En *Calendario*, la tarjeta del día bajo su semana.
    setDiaCal(f);
  }), []);
  if (error) return <Aviso error={error} permiso={sinPermiso} />;
  if (!datos) return <p className="text-hueso/50">Cargando…</p>;

  const hoy = datos.hoy;
  const estadoDe = (p: Presupuesto) => estadoVisible(p, hoy);
  const soloMias = soloMiasDe(datos, de);
  const visibles = visiblesDe(datos, de, vendedor);
  const mias = visiblesDe(datos, 'mias');
  const sinFecha = visibles.filter((p) => !esFecha(p.fecha));
  const estadoDelDia = new Map(datos.fechas.map((f) => [f.fecha, f.estado]));
  const total = (p: Presupuesto) => totalDe(lineasDe(datos.lineas, p.id), p);
  const gente = (p: Presupuesto) => gentePosible(p, lineasDe(datos.lineas, p.id));
  /**
   * **Una cotización con alternativas es una sola en las listas**
   * (2026-11-10): se muestra la que la representa (la ganada, o la primera
   * abierta), y adentro se ven todas.
   */
  const agrupar = (lista: Presupuesto[]) => {
    const vistos = new Set<string>();
    const salida: Presupuesto[] = [];
    for (const p of lista) {
      const g = grupoDe(p);
      if (vistos.has(g)) continue;
      vistos.add(g);
      salida.push(principalDe(alternativasDe(p, lista), (x) => cuentaComoPosible(x, hoy)));
    }
    return salida;
  };


  // **Los pendientes son de cada cuenta** (2026-11-13) y se cuentan en
  // `lib/pendientesDePantalla.ts` (2026-12-01): la misma cuenta le da su
  // número al acceso de *Mi panel*. No cambian con *Mías / De todos*.
  const { propias, pronto, agendaMia, deHoyMia, vencidas, porCoordinarMias, avisos, porId, sinRevisar, porDevolver, diferencias, pasoSinGanar } = pendientesDeCotizaciones(datos);
  // **La agenda** (2026-11-23, `lib/agenda.ts`): reemplaza a *Esperando
  // respuesta*, que se fusionó acá. Lo de hoy de la cuenta va en *Tus
  // pendientes*; la agenda entera, en la Lista → *🗓 Agenda*.
  const cfgSeg = { seguimientoDias: datos.seguimiento?.dias ?? 5, avisoEvento: datos.seguimiento?.antesEvento ?? 14 };
  // La marca de la tarjeta del día sigue a lo que se está mirando: a quién
  // hay que contactar hoy por una cotización de ese día.
  const seguirIds = new Set(agendaDe(visibles, hoy, cfgSeg).contactar.filter(paraHoy).map((x) => grupoDe(x.p)));
  const notasVisibles = datos.notas ?? [];
  const notasPorGrupo = new Map<string, number>();
  for (const n of notasVisibles) notasPorGrupo.set(n.presupuesto, (notasPorGrupo.get(n.presupuesto) ?? 0) + 1);
  // La última de cada grupo: la primera de `ordenarNotas()` que se ve de él.
  const ultimaPorGrupo = new Map<string, Nota>();
  for (const n of ordenarNotas(notasVisibles)) if (!ultimaPorGrupo.has(n.presupuesto)) ultimaPorGrupo.set(n.presupuesto, n);
  /** **🆕 Nuevas del sitio** (2026-11-25, `lib/envio.ts`): las que esperan el primer contacto, la última que llegó primero. */
  const nuevas = agrupar(datos.presupuestos)
    .filter((p) => esNuevaDelSitio(p, notasPorGrupo.get(grupoDe(p)) ?? 0, hoy)
      && esNuevaPara(p, datos.usuario, puede(datos.rol as Rol, 'asignarVendedor')))
    .sort((a, b) => (b.creado ?? '').localeCompare(a.creado ?? ''));
  /** La hora de ahora en Chile, para *llegó hace 2 h*. */
  const ahora = ahoraEnChile();
  const anotadasHoy = new Set(notasVisibles.filter((n) => n.quien === datos.usuario && n.cuando.slice(0, 10) === hoy)
    .map((n) => n.presupuesto)).size;
  /** La agenda dibujada, con los botones de cada fila: la misma en la Lista y en *Tus pendientes*. */
  const verAgenda = (agenda: { contactar: ItemAgenda[]; redactar: ItemAgenda[] }, soloHoy = false) => (
    <Agenda agenda={agenda} hoy={hoy} todas={datos.presupuestos} notasPorGrupo={notasPorGrupo} ultimaPorGrupo={ultimaPorGrupo}
      soloHoy={soloHoy} anotadasHoy={anotadasHoy}
      puedeTocar={(p) => puedeTocarPresupuesto(datos.rol as Rol, datos.usuario, p.creadoPor)}
      puedeAnotar={(p) => alternativasDe(p, datos.presupuestos).some((a) => puedeVerNotas(datos.rol, datos.usuario, a.creadoPor))}
      onAbrir={(p, paso) => setAbierta({ p, paso: paso ?? 4 })}
      onNotas={(p) => setAnotando(p)}
      marcaEnvio={(p) => marcaEnvio(p)}
      onCambio={() => void cargar()} />
  );
  /** Una cotización como línea, para las listas. */
  /**
   * **La fila de una cotización**, la misma en *Sin fecha*, la franja de un
   * día y la Lista. `detalle` es la segunda línea que la Lista le suma
   * (2026-11-17): quién la vende y el próximo paso.
   */
  /**
   * **Se cayó…, también en la lista** (2026-11-22, lo pidió el cliente:
   * *"hasta en el enlistado… ahí cabe también un botón se cayó"*, y al verlo
   * afuera de la fila: *"deja los valores al borde derecho e integra el botón
   * se cayó en el mismo panel antes de los valores… dentro del panel como un
   * botón presente"*). Solo en las que siguen en carrera y esta cuenta puede
   * tocar. Abre la misma ventanita que en la cotización (`SeCayo`).
   *
   * **La fila ya no es un botón entero**, porque un botón no puede ir dentro
   * de otro: es una caja con un botón invisible que la cubre (`abrir`, el que
   * abre la cotización) y *Se cayó…* encima, con `z-10`. En el computador va
   * en la línea del nombre, **al final, después del N°** (2026-11-26); en el celular, al final de
   * la línea del vendedor, a la derecha, para no sumar un renglón.
   */
  const puedeCaerse = (p: Presupuesto) => !soloMira && enCarrera(p, hoy)
    && puedeTocarPresupuesto(datos.rol as Rol, datos.usuario, p.creadoPor);
  /**
   * **✉ ¿La mandaste?** (2026-11-25, `lib/envio.ts`): la marca de un grupo
   * listo que nadie ha confirmado como mandado. A su vendedor se le aprieta y
   * pregunta; quien ve al equipo (la gerencia, pagos y el administrador) la ve
   * como aviso. Los demás vendedores, nada: no es suya.
   */
  const marcaEnvio = (p: Presupuesto) => {
    const x = porConfirmarDelGrupo(alternativasDe(p, datos.presupuestos), datos.lineas, hoy);
    if (!x) return null;
    const suya = esSuya(datos.usuario, x.creadoPor);
    if (!suya && !veElEquipo(datos.rol)) return null;
    // **Abre la cotización en el Envío y pregunta** (2026-11-26, lo pidió el
    // cliente): a quien puede tocarla; a quien solo mira, el aviso.
    const toca = !soloMira && puedeTocarPresupuesto(datos.rol as Rol, datos.usuario, x.creadoPor);
    return <PastillaEnvio cliente={x.cliente || p.cliente} suya={suya}
      onAbrir={toca ? () => setAbierta({ p: x, paso: PASO.envio, preguntar: true }) : undefined} />;
  };
  const fila = (p: Presupuesto, conFecha = true, detalleDado?: ReactNode) => {
    // **Quién la cotizó, en todas las filas** (2026-11-30, lo pidió el cliente
    // con una foto del día en el calendario: *"se debe ver quien es el
    // vendedor de la cotizacion"*): *👤 Jorge*, la pieza de la Lista, para
    // quien ve al equipo. La Lista ya lo trae en su detalle.
    // **Para todos desde el 2026-12-01** (lo pidió el cliente: *"hasta cada
    // vendedor y también los cargos superiores siempre saben… aquí está
    // cotizando esta persona… y así me puedo coordinar"*): `Gestiona`.
    const detalle = detalleDado ?? (p.creadoPor ? <Gestiona nombre={p.creadoPor} /> : undefined);
    const caerse = puedeCaerse(p);
    const envio = marcaEnvio(p);
    const alternativas = alternativasDe(p, datos.presupuestos).length;
    const botonCaer = (donde: string, columna = false) => (
      <button type="button" onClick={() => setCayendo(p)} aria-label={`Se cayó la cotización de ${p.cliente || 'sin cliente'}`}
        data-columna={columna ? 'se-cayo' : undefined}
        className={`boton relative z-10 shrink-0 !min-h-[40px] !border-2 !border-rojo-fuerte/50 !px-2.5 !text-[14px]
                    !font-semibold text-rojo-texto hover:!border-rojo-fuerte hover:!text-rojo-texto ${donde}`}>
        ✕ Se cayó…
      </button>
    );
    return (
      <li key={p.id} className="relative flex min-h-[52px] flex-wrap items-center gap-x-3 gap-y-1 rounded border
                                border-hueso/15 bg-panel px-3 py-2.5 hover:border-oro/60
                                [&:has(>.abrir:active)]:translate-y-px
                                lg:col-span-full lg:grid lg:grid-cols-subgrid"
        // **Lo que queda encima del botón también abre** (2026-11-26): un texto
        // con `opacity` (el *nov 2026* de la fecha) se dibuja sobre el botón
        // que cubre la fila, y apretarlo no abría nada. Lo que no es otro
        // botón o enlace abre, en el paso de lo apretado.
        onClick={(e) => {
          if ((e.target as Element).closest('button, a')) return;
          setAbierta({ p, paso: pasoDelClic(e) });
        }}>
        {/* **Abre en el paso del dato apretado** (2026-11-26, lo pidió el
            cliente): la fecha, en el Evento; el estado, en el suyo; el total,
            en Productos; *falta cobrar* o el 📞, en el Envío (`data-paso`,
            `pasoDelClic()`). El nombre y el N°, como siempre. */}
        <button type="button" onClick={(e) => setAbierta({ p, paso: pasoDelClic(e, e.currentTarget.closest('li')) })} aria-label={`Abrir la cotización de ${p.cliente || 'sin cliente'}`}
          className="abrir absolute inset-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-oro" />
        {/* **En columnas, en el computador** (2026-11-26, `LISTA_FILAS`): esta
            es la primera, el cliente y su empresa; en el celular sus piezas son
            de la fila, como antes. */}
        <span className="contents lg:flex lg:min-w-0 lg:flex-wrap lg:items-center lg:gap-x-3 lg:gap-y-1">
          <span className="text-[16px] font-semibold">{p.cliente || 'Sin cliente'}</span>
          {/* La empresa del cliente, al lado (2026-11-25): la misma pieza de
              Clientes, Agenda, *Tus pendientes* y la página del día. */}
          <EmpresaCliente nombre={p.cliente} empresa={p.empresaCliente} />
        </span>
        {/* **El estado, en su columna** (2026-12-02, lo marcó el cliente con una
            foto: *"¿regla de columnas? en los avisos de estado de
            cotización"*): pegado a la empresa quedaba donde terminara cada
            nombre. Ahora va a la misma altura en todas las filas. */}
        <span data-columna="estado" data-paso={pasoDelEstado(estadoDe(p))} className="inline-flex">
          <PastillaEstado estado={estadoDe(p)} />
        </span>
        {/* La fecha, en la columna siguiente. Sin fecha (el día del calendario),
            su lugar queda vacío en el computador: si no, lo de la derecha se
            correría de columna. */}
        {conFecha ? (
          <span data-columna="fecha" data-paso={PASO.evento} className="text-[14px] text-hueso/70 lg:whitespace-nowrap">
            {/* *DOM 22 nov 2026* (2026-11-22, lo pidió el cliente): la misma
                pieza de la fecha que los calendarios, con el año, porque la
                lista mezcla años. */}
            {p.fecha ? <FechaDia fecha={p.fecha} tamano="aviso" conAno /> : p.periodo}
          </span>
        ) : <span aria-hidden className="hidden lg:block" />}
        {/* **📞 y ✉, en su columna y al centro** (2026-11-25 y 2026-11-26, lo
            pidió el cliente: *"deja el contactar el 26 en primera fila,
            centrado"*, y después *"alineados en una columna pero
            centralizado"*): la columna del medio, la misma en todas las filas,
            y cada pastilla centrada en ella. En el celular, donde la fila se
            dobla, va en su renglón, a la izquierda: así todas las filas con
            pastilla quedan parejas (el total, debajo). */}
        <span className={`flex flex-1 flex-wrap items-center gap-2 lg:justify-center ${recontactoDe(p, hoy) || envio ? 'max-lg:basis-full' : ''}`}>
          {(envio || recontactoDe(p, hoy)) && (
            <span data-columna="avisos" data-eje="centro" className="inline-flex flex-wrap items-center gap-2">
              {envio}
              {recontactoDe(p, hoy) && (
                <span data-paso={PASO.envio} className="inline-flex"><PastillaContacto fecha={recontactoDe(p, hoy)} hoy={hoy} /></span>
              )}
            </span>
          )}
        </span>
        <span data-paso={PASO.productos} data-columna="valores" data-eje="der" className="text-[14px] text-hueso/70 lg:justify-self-end lg:whitespace-nowrap">
          {gente(p) > 0 && <>{gente(p)} pers. · </>}
          <strong className="text-hueso">{enPesos(total(p))}</strong>
        </span>
        {/* En el celular, las alternativas siguen en la primera línea: ahí la
            segunda ya lleva *Se cayó* y el detalle quedaba muy apretado. */}
        {alternativas > 1 && (
          <span data-paso={PASO.productos} className="rounded-full border border-hueso/30 px-2 py-0.5 text-[13px] font-semibold text-hueso/80 lg:hidden">
            {alternativas} alternativas
          </span>
        )}
        <span data-columna="numero" className="text-[13px] text-hueso/55 lg:whitespace-nowrap">N° {folioDe({ id: grupoDe(p) })}</span>
        {/* **Al final de la fila** (2026-11-26, lo pidió el cliente: *"deja el
            se cayó al lado derecho, al final de la fila… así queda más
            ordenado"*): después del N°, siempre en el mismo borde, mida lo que
            mida el monto. Antes iba antes de los valores. */}
        {caerse && botonCaer('hidden lg:inline-flex', true)}
        {/* Sin *Se cayó…* (una ganada, una perdida), su lugar queda vacío en
            el computador: así los montos y el N° quedan en columna en todas
            las filas. */}
        {!caerse && (
          <span aria-hidden className="invisible hidden shrink-0 items-center rounded border-2 px-2.5 text-[14px]
                                       font-semibold lg:inline-flex lg:min-h-[40px]">✕ Se cayó…</span>
        )}
        {(detalle || caerse || alternativas > 1) && (
          // `basis-full`: en el celular es la segunda línea de la fila.
          <span className="flex basis-full items-center gap-x-3 gap-y-0.5 text-[13px] text-hueso/70
                           lg:col-span-full lg:grid lg:grid-cols-subgrid">
            <span className={`flex min-w-0 flex-1 flex-wrap gap-x-3 gap-y-0.5 ${alternativas > 1 ? 'lg:col-span-3' : 'lg:col-span-full'}`}>{detalle}</span>
            {/* **Las alternativas, en la segunda línea** (2026-11-26, lo pidió
                el cliente: *"2 alternativas abajo del botón sin confirmar
                envío, así más espacio en primera fila"*): en el computador,
                bajo la columna de los avisos y centradas como ellos. */}
            {alternativas > 1 && (
              <span data-paso={PASO.productos} data-columna="alternativas" data-eje="centro"
                className="shrink-0 rounded-full border border-hueso/30 px-2 py-0.5 text-[13px] font-semibold text-hueso/80
                           max-lg:hidden lg:justify-self-center lg:whitespace-nowrap">
                {alternativas} alternativas
              </span>
            )}
            {caerse && botonCaer('lg:hidden')}
          </span>
        )}
      </li>
    );
  };

  // ---- El calendario: semanas desde la en curso, con los días que importan.
  /**
   * **Las listas de los demás que nadie ha confirmado como mandadas**
   * (2026-11-25, lo pidió el cliente: *"sí quiero ver las sin mandar"*):
   * para quien ve al equipo (la gerencia, pagos y el administrador), con *De
   * todos*. No son gente posible —eso sigue siendo solo lo mandado—: es una
   * marca, *✉ N sin confirmar el envío*, para saber que hay algo detenido.
   */
  const gruposSinConfirmarDeOtros = new Set(veElEquipo(datos.rol) && !soloMias
    ? agrupar(visibles).filter((p) => {
      const x = porConfirmarDelGrupo(alternativasDe(p, datos.presupuestos), datos.lineas, hoy);
      return !!x && !esSuya(datos.usuario, x.creadoPor);
    }).map(grupoDe)
    : []);
  /** Lo que esta cuenta ve en la tarjeta de un día: lo mandado, una ganada, lo suyo sin mandar o lo listo de otros sin confirmar. */
  const seVeEnLaTarjeta = (p: Presupuesto) => estadoDe(p) === ESTADO_PRESUPUESTO.aceptado || !!p.idReserva
    || cuentaEnElCalendario(p, hoy) || (cuentaComoPosible(p, hoy) && esSuya(datos.usuario, p.creadoPor))
    || gruposSinConfirmarDeOtros.has(grupoDe(p));
  const inicio = semanaDe(hoy);
  // *Lo que viene*: desde esta semana, `semanas` hacia adelante. Una semana o
  // un mes: sus semanas, y del mes solo sus días.
  const rangoVisto = rangoDelPeriodo(periodo);
  const lunesVistos = periodo.modo === 'viene'
    ? Array.from({ length: semanas }, (_, s) => sumarDias(inicio, s * 7)) : lunesDelPeriodo(periodo);
  const cajas = lunesVistos.map((lunes) => {
    // Un día cerrado sin cotizaciones vivas no se muestra (2026-11-11, lo
    // pidió el cliente): no hay nada que cotizar ahí. Con alguna viva sí,
    // porque es una conversación abierta con un cliente.
    //
    // **Y un día fuera del calendario del local se muestra solo si esta
    // cuenta ve algo en su tarjeta** (2026-11-13, lo pidió el cliente): lo
    // mandado, una ganada o lo suyo sin mandar (`seVeEnLaTarjeta`). Antes
    // aparecía por un candidato ajeno, que nadie más ve, y la tarjeta decía
    // *nada cotizado*. Un día abierto del local se sigue mostrando vacío,
    // porque ahí se puede cotizar.
    //
    // **Con *Mías*, solo los días con algo tuyo** (2026-11-22, lo pidió el
    // cliente: *"cuando veo el calendario y aprieto mías, igual debería solo
    // mostrar los días mías, no solo en la lista"*). Las tarjetas ya mostraban
    // solo lo suyo, pero seguían saliendo todos los días abiertos, casi todos
    // con *nada cotizado*. Con *De todos* siguen los días abiertos, para
    // cotizar en uno vacío.
    //
    // **Un día que ya pasó** (2026-11-24, al mirar una semana o un mes
    // pasado) se muestra solo si tiene algo que se vea en su tarjeta: ahí ya
    // no se cotiza.
    const dias = Array.from({ length: 7 }, (_, d) => sumarDias(lunes, d))
      .filter((f) => (!rangoVisto || (f >= rangoVisto.desde && f <= rangoVisto.hasta))
        && (periodo.modo !== 'viene' || f >= hoy) && (
        (porDia.get(f) ?? []).some(seVeEnLaTarjeta)
        || (f >= hoy && !soloMias && estadoDelDia.has(f) && !estaCerrado(estadoDelDia.get(f) ?? ''))));
    return { lunes, dias };
  }).filter((c) => c.dias.length > 0);

  // **Mías (N) y De todos (N) cuentan lo que se está mirando** (2026-12-17, lo
  // marcó el cliente: *"¿por qué sale de todos (120)? si en este mes no hay
  // 120…"*). Antes contaban todas las cotizaciones desde siempre, con
  // cualquier fecha y estado. Ahora: en el calendario, las de los días del
  // periodo que se ven en una tarjeta; en *Sin fecha*, las sin día que siguen
  // en carrera; en la Lista, las del periodo de la Lista (`onCuentas`).
  const finVisto = periodo.modo === 'viene' ? sumarDias(inicio, semanas * 7) : '';
  const enLaVista = (p: Presupuesto) => esFecha(p.fecha) && (rangoVisto
    ? p.fecha >= rangoVisto.desde && p.fecha <= rangoVisto.hasta
    : p.fecha >= hoy && p.fecha < finVisto) && seVeEnLaTarjeta(p);
  const cuantasEn = (lista: Presupuesto[]) => vista === 'lista' ? null
    : vista === 'sinFecha' ? agrupar(lista.filter((p) => !esFecha(p.fecha))).filter((p) => cuentaComoPosible(p, hoy)).length
      : agrupar(lista.filter(enLaVista)).length;
  const cuentaMias = vista === 'lista' ? cuentasLista?.mias ?? 0 : cuantasEn(mias) ?? 0;
  const cuentaTodos = vista === 'lista' ? cuentasLista?.todos ?? 0 : cuantasEn(datos.presupuestos) ?? 0;

  /**
   * **Lo cotizado, siempre a la misma altura** (2026-11-26, lo pidió el
   * cliente con una foto: *"deja la info de cotización siempre en la misma
   * altura pese a que falte aún el cupo y ocupación, encima de cotizar el
   * día"*). Un día sin abrir no tiene lo reservado ni su barra, y sus
   * pastillas subían hasta la fecha, más arriba que en la tarjeta de al lado.
   * Ahora, **si algún día de la semana tiene cupo**, los que no lo tienen
   * dejan ese lugar vacío (`reservarCupo`), del mismo alto. En una semana sin
   * ningún cupo no se reserva nada. Solo con tarjetas lado a lado (desde
   * `sm`): en el celular van una debajo de la otra.
   */
  /**
   * **En el celular, cada día parte plegado, igual que en Reservas**
   * (2026-12-03, lo pidió el cliente con una foto: *"¿por qué no está
   * colapsando en cotizaciones los días? Como ya era parte de un prompt"*;
   * eligió *igual que Reservas*). Bajo 1024px cada día es una línea —la
   * fecha, el estado, lo reservado y lo cotizado (`lineaDia`)— y un toque
   * abre su tarjeta con *+ Cotizar este día*; *▴ Plegar el día* la cierra. En
   * *Lo que viene*, *Semana* y *Mes*. El computador no cambia.
   */
  /**
   * **Lo cotizado de un día, contado una vez** (2026-12-08): lo usan la línea
   * plegada del celular, la tarjeta y la celda de la vista *Calendario*.
   */
  const cuentasDelDia = (f: string) => {
    const delDia = agrupar(porDia.get(f) ?? []);
    const vivas = delDia.filter((p) => cuentaComoPosible(p, hoy));
    const mandadas = vivas.filter((p) => cuentaEnElCalendario(p, hoy));
    return {
      delDia, mandadas,
      posibles: mandadas.reduce((n, p) => n + gente(p), 0),
      sinMandarMias: vivas.filter((p) => !cuentaEnElCalendario(p, hoy) && esSuya(datos.usuario, p.creadoPor)).length,
      sinConfirmarOtros: vivas.filter((p) => gruposSinConfirmarDeOtros.has(grupoDe(p))).length,
      ganadas: delDia.filter((p) => estadoDe(p) === ESTADO_PRESUPUESTO.aceptado).length,
      porSeguir: delDia.filter((p) => seguirIds.has(grupoDe(p))).length
    };
  };
  /** La línea de un día plegado en el celular. */
  const lineaDia = (f: string) => {
    const { mandadas, posibles, sinConfirmarOtros: sinConfirmar } = cuentasDelDia(f);
    const occ = ocupacion.get(f);
    const palabra = palabraDelDia(estadoDelDia.get(f));
    return (
      <button key={f} type="button" onClick={() => alternarDia(f)} aria-expanded={false} title="Abrir el día" data-dia-plegado
        data-lugar={f} data-se-abre="plegado"
        className={`tecla flex w-full min-w-0 flex-col gap-2 rounded-xl border-2 px-3 py-2.5 text-left
          ${occ ? COLOR_TARJETA(occ) : 'border-hueso/40 bg-panel'} ${f === hoy ? MARCO_HOY : ''}`}>
        <span className="flex w-full items-center justify-between gap-2">
          <FechaDia fecha={f} chica />
          <span className="flex items-center gap-3">
            {occ ? <PuntoDia d={occ} enLinea="siempre" /> : <PuntoYPalabra {...palabra} enLinea="siempre" />}
            {occ && occ.capacidad > 0 && (
              <span className="shrink-0 text-[15px] font-bold tabular-nums">
                <span className={occ.quedan <= 0 ? 'text-rojo-texto' : ''}>{occ.tomadas}</span>
                <span className="text-hueso/50">/{occ.capacidad}</span>
                <span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
              </span>
            )}
          </span>
        </span>
        {(mandadas.length > 0 || sinConfirmar > 0) && (
          <span className="flex flex-wrap gap-1.5">
            <PastillaCotizado cotizaciones={mandadas.length} posibles={posibles} />
            {sinConfirmar > 0 && <Pastilla tipo="alerta">✉ {sinConfirmar} sin confirmar</Pastilla>}
          </span>
        )}
      </button>
    );
  };
  /** `onPlegar`: en el celular, con el día abierto, tocar arriba lo pliega (2026-12-03). */
  const tarjeta = (f: string, reservarCupo = false, onPlegar?: () => void) => {
    const { delDia, mandadas, posibles, sinMandarMias, sinConfirmarOtros, ganadas, porSeguir: porSeguirDia } = cuentasDelDia(f);
    /**
     * **Solo lo mandado cuenta como cotización y como gente posible**
     * (2026-11-13, lo pidió el cliente: *"un candidato y 40 posibles son lo
     * mismo"*, la tarjeta lo decía dos veces). Es el mismo criterio de la
     * portada (`cuentaEnElCalendario()`): *Enviada* y *En negociación*. Los
     * candidatos y borradores no se muestran a todos; **a quien los creó**
     * le queda una marca suave, *✎ N tuyas sin mandar*, para recontactar.
     */
    const nadaQueMostrar = !mandadas.length && !ganadas && !sinMandarMias && !sinConfirmarOtros && !porSeguirDia;
    const palabra = palabraDelDia(estadoDelDia.get(f));
    const occ = ocupacion.get(f);
    const abiertaEsta = diaAbierto === f;
    return (
      /* **El mismo marco que la tarjeta de Reservas** (2026-11-13, lo pidió
         el cliente: que los dos calendarios *"se sientan iguales"*). Borde y
         fondo según el estado del día (`COLOR_TARJETA`), la fecha *MIÉ 11*
         (`FechaDia`), lo reservado en grande con la misma barra (`BarraDia`)
         y el botón en un pie separado por una línea. Encima de eso, lo que es
         propio de Cotizaciones: las pastillas de lo cotizado. */
      <div key={f} data-tarjeta data-lugar={f} className={`flex h-full min-w-0 flex-col rounded border p-4 lg:px-2 lg:py-2.5 ${occ ? COLOR_TARJETA(occ) : 'border-hueso/15 bg-panel'}
        ${abiertaEsta ? 'ring-2 ring-oro' : ''} ${f === hoy ? MARCO_HOY : ''}`}>
        <button type="button" onClick={() => setDiaAbierto(abiertaEsta ? null : f)}
          aria-expanded={abiertaEsta}
          className="tecla flex flex-1 flex-col items-stretch gap-3 rounded text-left lg:gap-1.5">
          {/* En una línea también con *HOY* y *EXCLUSIVO* (2026-11-22), como
              en Reservas: ver `TarjetaDia`. */}
          {/* Con `onPlegar`, tocar la línea de la fecha pliega el día; lo demás
              de la tarjeta sigue abriendo sus cotizaciones. */}
          <span data-linea-fecha title={onPlegar ? 'Plegar el día' : undefined}
            onClick={onPlegar ? (e) => { e.stopPropagation(); onPlegar(); } : undefined}
            className={`flex w-full items-center justify-between gap-2 lg:gap-1 ${onPlegar ? '-m-1 w-[calc(100%+0.5rem)] rounded-lg p-1 active:bg-hueso/10' : ''}`}>
            <FechaDia fecha={f} />
            {/* El punto y su palabra debajo, como en los demás calendarios. */}
            {occ ? <PuntoDia d={occ} enLinea /> : <PuntoYPalabra {...palabra} enLinea />}
          </span>
          {/* **Lo ya reservado**, como en Reservas: el número grande y la
              barra. Para saber antes de cotizar si el día está tomado. */}
          {occ && occ.capacidad > 0 && (
            <span className="block">
              <span className="block text-[26px] font-bold leading-none lg:text-[22px]">
                <span className={occ.quedan <= 0 ? 'text-rojo-texto' : ''}>{occ.tomadas}</span>
                <span className="text-hueso/45">/{occ.capacidad}</span>
                <span className="ml-1.5 text-[13px] font-medium text-hueso/70">
                  reservadas{occ.quedan <= 0 ? ' · sin cupo' : ''}
                </span>
              </span>
              <BarraDia d={occ} className="mt-2.5 lg:mt-1.5" />
            </span>
          )}
          {!(occ && occ.capacidad > 0) && reservarCupo && (
            <span aria-hidden data-cupo-vacio className="invisible hidden sm:block">
              <span className="block text-[26px] font-bold leading-none lg:text-[22px]">
                0<span className="ml-1.5 text-[13px] font-medium">reservadas</span>
              </span>
              <span className="mt-2.5 block h-3 lg:mt-1.5" />
            </span>
          )}
          {/* **Todo lo cotizado en pastillas**, con la misma forma que la
              portada y Turnos (`Pastilla.tsx`, 2026-11-13): la gente posible
              va en su pastilla rosada, no como texto suelto debajo. */}
          <span data-pareja="cotizado" className="flex flex-wrap gap-1.5">
            <PastillaCotizado cotizaciones={mandadas.length} posibles={posibles} />
            {ganadas > 0 && <Pastilla tipo="ganada">✓ {ganadas} ganada{ganadas === 1 ? '' : 's'}</Pastilla>}
            {porSeguirDia > 0 && <Pastilla tipo="alerta">! contactar hoy</Pastilla>}
            {sinMandarMias > 0 && (
              <Pastilla tipo="propio" title="Solo tú lo ves: candidatos y borradores tuyos para este día, todavía sin mandar">
                ✎ {sinMandarMias} tuya{sinMandarMias === 1 ? '' : 's'} sin mandar
              </Pastilla>
            )}
            {sinConfirmarOtros > 0 && (
              <Pastilla tipo="alerta" title="Listas de otros vendedores que todavía no confirman como mandadas: no cuentan como gente posible">
                ✉ {sinConfirmarOtros} sin confirmar el envío
              </Pastilla>
            )}
            {nadaQueMostrar && (
              <span className="text-[13px] text-hueso/55">nada cotizado</span>
            )}
          </span>
        </button>
        {/* Un día que ya pasó se mira, no se cotiza (2026-11-24). */}
        {!soloMira && f >= hoy && (
          <div className="mt-auto border-t border-hueso/10 pt-3 lg:pt-2">
            <button type="button" onClick={() => setAbierta({ p: null, fecha: f })}
              className="boton w-full min-h-[44px]">+ Cotizar este día</button>
          </div>
        )}
      </div>
    );
  };

  /**
   * **Las cotizaciones del día abierto van en una franja bajo su semana**, a
   * todo el ancho (2026-11-11, lo reclamó el cliente: el día abierto se
   * estiraba a dos columnas y arrastraba el alto de toda la fila). Así las
   * tarjetas de la semana miden siempre lo mismo y la lista tiene espacio.
   */
  const franjaDelDia = (dias: string[]) => {
    if (!diaAbierto || !dias.includes(diaAbierto)) return null;
    const delDia = agrupar(porDia.get(diaAbierto) ?? []);
    if (delDia.length === 0) return null;
    return (
      <div className="mt-2 rounded border border-oro bg-panel p-2">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <p className="text-[14px] font-semibold first-letter:uppercase">{enPalabras(diaAbierto)}</p>
          <button type="button" onClick={() => setDiaAbierto(null)} className="boton">Cerrar</button>
        </div>
        <ul className={LISTA_FILAS} data-columnas="cotizaciones del día">{delDia.map((p) => fila(p, false))}</ul>
      </div>
    );
  };

  /** En *Calendario*, el periodo es Semana o Mes, como en Reservas. */
  const modosVistos = vistaCal ? MODOS_CALENDARIO.filter((m) => m.clave !== 'viene') : MODOS_CALENDARIO;
  const cambiarVista = (v: boolean) => {
    setVistaCal(v);
    setDiaCal(null);
    if (v && periodo.modo === 'viene') setPeriodo({ modo: 'mes', en: mesDe(hoy) });
  };
  const enCalendario = vistaCal && periodo.modo !== 'viene';
  /**
   * **La celda de un día en la vista *Calendario*** (2026-12-08): el estado, lo
   * reservado y lo cotizado, con las pastillas de la tarjeta en corto. Sale el
   * mismo día que sale en *Días con algo*: uno con algo que esta cuenta ve, o
   * uno abierto que viene (con *De todos*), donde se puede cotizar.
   */
  const celdaCot = (f: string): CeldaDia | null => {
    const seVe = (porDia.get(f) ?? []).some(seVeEnLaTarjeta);
    const abiertoQueViene = f >= hoy && !soloMias && estadoDelDia.has(f) && !estaCerrado(estadoDelDia.get(f) ?? '');
    // Un día que ya pasó y se abrió sale con lo que tuvo, como en Reservas:
    // en el mes entero, un día abierto en blanco se leería como que no abrió.
    const abrioYPaso = f < hoy && !soloMias && (ocupacion.get(f)?.capacidad ?? 0) > 0;
    if (!seVe && !abiertoQueViene && !abrioYPaso) return null;
    const { mandadas, posibles, sinMandarMias, sinConfirmarOtros, ganadas, porSeguir } = cuentasDelDia(f);
    const occ = ocupacion.get(f);
    const palabra = occ ? partesDelDia(occ) : palabraDelDia(estadoDelDia.get(f));
    const conCupo = !!occ && occ.capacidad > 0;
    const algo = mandadas.length > 0 || ganadas > 0 || sinMandarMias > 0 || sinConfirmarOtros > 0 || porSeguir > 0;
    return {
      clase: occ ? COLOR_TARJETA(occ) : 'border-hueso/40 bg-panel',
      titulo: palabra?.texto,
      esquina: palabra?.punto,
      grande: (
        <>
          {conCupo && <BarraDia d={occ} className="!h-2" />}
          {conCupo ? (
            <span className="text-[15px] font-bold tabular-nums leading-tight">
              <span className={occ.quedan <= 0 ? 'text-rojo-texto' : ''}>{occ.tomadas}</span>
              <span className="text-hueso/50">/{occ.capacidad}</span>
              <span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
            </span>
          ) : palabra && <span className={`text-[13px] font-semibold ${palabra.clase}`}>{palabra.texto}</span>}
          {algo && (
            <span className="flex flex-wrap gap-1">
              <PastillaCotizado cotizaciones={mandadas.length} posibles={posibles} corta />
              {ganadas > 0 && <Pastilla tipo="ganada">✓ {ganadas}</Pastilla>}
              {porSeguir > 0 && <Pastilla tipo="alerta" title="Contactar hoy">! hoy</Pastilla>}
              {sinMandarMias > 0 && <Pastilla tipo="propio" title="Tuyas, todavía sin mandar">✎ {sinMandarMias}</Pastilla>}
              {sinConfirmarOtros > 0 && <Pastilla tipo="alerta" title="Sin confirmar el envío">✉ {sinConfirmarOtros}</Pastilla>}
            </span>
          )}
        </>
      ),
      chica: (
        <>
          {conCupo && <span className="text-[15px] font-semibold tabular-nums leading-none">{occ.tomadas}</span>}
          {algo && <span aria-label="Con algo cotizado" className="h-1.5 w-4 rounded-full bg-rosa-fuerte" />}
        </>
      )
    };
  };

  return (
    <section>
      {/* La banda rosada de Cotizaciones: mismo formato que Reservas y Turnos,
          su propio tono. Ver `BandaSeccion.tsx`. */}
      <BandaSeccion tono="rosa" icono="💼" seccion="Cotizaciones" titulo="Cotizaciones"
        ayuda={<Ayuda tema="presupuestos" />} />
      {/* **El aviso, en su cajita y con su ✕** (2026-11-13, lo pidió el
          cliente: le gusta que esté presente, pero ocupa mucho para estar
          siempre). Antes iba dentro de la banda, y al cerrarlo la banda
          quedaba y parecía que no se había cerrado. Ver `AvisoFijo`. */}
      <AvisoCotizacionesSitio key={(datos.delSitio ?? []).map((a) => a.id).join()} avisos={datos.delSitio ?? []}
        // Solo las nuevas del sitio saltan al entrar (2026-12-01): las listas sin
        // confirmar pasaron a *🔔 Pendientes*.
        sinConfirmar={[]} onCambio={recargarTodo}
        onAbrir={(id) => { const p = datos.presupuestos.find((x) => x.id === id); if (p) setAbierta({ p, paso: PASO.envio }); }} />
      <AvisoFijo clave="cotizaciones-cupo" delServidor={datos.avisosLeidos} className="-mt-2 mb-4 lg:mb-3">
        Lo cotizado no ocupa cupo: recién al marcarla ganada se vuelve reserva.
      </AvisoFijo>

      {/* **En el computador, una sola fila**: *+ Cotizar*, los pendientes y
          los filtros (2026-11-21, el computador más compacto: eran dos filas
          con el centro vacío). El aviso de sobrecupo y la lista de un
          pendiente abierto van debajo, a todo el ancho. En el celular, como
          siempre: `lg:contents` deshace la caja de los botones solo desde
          1024px. **Los botones fijos llevan `data-fila="fija"`** (2026-11-25):
          si los pendientes no caben a su lado, bajan ellos y los botones se
          quedan en esta fila (ver `Pendientes`). */}
      <div data-fila="barra" className="lg:mb-3 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
      {/* En el celular esta fila no se dibuja: va ordenada abajo, en tres
          zonas (2026-12-03, regla *cada nivel en su lugar*). */}
      <div className="hidden lg:contents">
        {/* **← Volver al calendario, al extremo izquierdo, y + Cotizar a su
            lado** (2026-11-26, lo pidió el cliente: *"volver calendario →
            botón más izquierda… cotizar debe estar al lado derecho de volver
            calendario"*). En el celular, *Volver* sigue justo encima de la
            lista. */}
        {vista !== 'calendario' && (
          <button type="button" onClick={() => setVista('calendario')} data-fila="fija"
            className={`${BOTON_VISTA} hidden lg:order-1 lg:inline-flex`}>
            ← Volver al calendario
          </button>
        )}
        {!soloMira && (
          <button type="button" onClick={() => setAbierta({ p: null })} data-fila="fija"
            className="boton boton-relleno min-h-[48px] px-5 text-[15px] lg:order-1 lg:min-h-[44px]">+ Cotizar</button>
        )}
        {/* **El periodo del calendario**, en esta fila para quien no ve al
            equipo (2026-11-24); para la gerencia, pagos y el administrador va
            en la segunda, con *👤 Por vendedor…*. */}
        {/* **Bajo 1280px el periodo baja a su fila** (2026-12-01): con *🔔
            Pendientes* en la fila, a 1024px los botones no cabían y *Lista*
            bajaba sola. Por eso no va marcado como botón fijo. **Desde el
            2026-12-08 baja siempre, con *☰ Días con algo · 📅 Calendario* a su
            lado**: los dos dicen cómo se ven los días, y en la primera fila ya
            no cabían sin bajar *Sin fecha* y *Lista* (a 1280px, también). A la
            derecha, como el periodo de la gerencia en su segunda fila. */}
        {vista === 'calendario' && !veElEquipo(datos.rol) && (
          <div className="flex w-full lg:order-7 lg:basis-full">
            <ElegirPeriodo modos={modosVistos} modo={periodo.modo} sinFlechas="De hoy en adelante"
              onModo={(clave) => setPeriodo(cambiarModo(periodo, clave, hoy))}
              titulo={tituloDelPeriodo(periodo)} onMover={(n) => setPeriodo(moverPeriodo(periodo, n))}
              alLado={<BotonVistaCalendario pantalla="cotizaciones" calendario={vistaCal} onCambiar={cambiarVista} />} />
          </div>
        )}
        <span className="flex-1 lg:order-3" />
        {/* El mismo *Mías* de todo el panel (`BotonMias`, 2026-11-13). **En
            la Lista, el vendedor ve lo suyo** (2026-11-17): ahí no va. */}
        {!(vista === 'lista' && !veElEquipo(datos.rol)) && (
          <div data-fila="fija" className="flex items-center gap-2 lg:order-4" role="group" aria-label="De quién">
            <BotonMias cuantas={cuentaMias} elegido={soloMias} onClick={() => elegirDe('mias')} />
            <BotonTodos texto="De todos" cuantas={cuentaTodos} elegido={!soloMias}
              onClick={() => elegirDe('todos')} />
          </div>
        )}
        {/* **El calendario no tiene botón: es lo que se ve siempre**
            (2026-11-13, lo pidió el cliente: el botón *Calendario* no se
            entendía, y *Todas* se confundía con *De todos*). *Sin fecha* y
            *📋 Lista* —la vista de la gerencia, que antes era *🔎 Buscar*
            (2026-11-17)— se encienden al apretarlos, y apretarlos de
            nuevo, o *← Volver al calendario*, vuelve a las semanas. */}
        {([
          ['sinFecha', `Sin fecha (${agrupar(sinFecha).filter((p) => cuentaComoPosible(p, hoy)).length})`],
          ['lista', '📋 Lista']
        ] as const).map(([k, texto]) => (
          <button key={k} type="button" data-fila="fija" onClick={() => setVista(vista === k ? 'calendario' : k)} aria-pressed={vista === k}
            className={`${BOTON_VISTA} lg:order-4 ${vista === k ? '!bg-oro/25' : ''}`}>
            {texto}
          </button>
        ))}
      </div>

      <div className="lg:order-5 lg:basis-full"><AvisoSobrecupo dias={datos.sobrecupo ?? []} /></div>
      {/* **Los pendientes, en una fila de pastillas** (2026-11-13, lo pidió
          el cliente: los avisos apilados *"se anotan como lista Excel"* y
          empujaban el calendario). Una pastilla por tipo, en orden de
          urgencia —la plata primero—; se abre una lista a la vez. */}
      <Pendientes enFila titulo="Tus pendientes" items={[
        // **Listas que no figuran como mandadas** (2026-12-01, lo pidió el
        // cliente: salían en una ventana al entrar; ahora van acá, primero).
        // Cada una abre su cotización en el Envío, con la pregunta.
        ...((datos.sinConfirmar ?? []).length ? [{
          clave: 'mandar', icono: '✉', tono: 'ambar' as const,
          texto: datos.sinConfirmar!.length === 1 ? '1 lista sin confirmar el envío' : `${datos.sinConfirmar!.length} listas sin confirmar el envío`,
          ayuda: 'Están listas y no figuran como mandadas: mientras no lo confirmes, no cuentan como gente posible en el calendario. Abre cada una y di si ya la mandaste.',
          lista: <div className="space-y-1.5">{datos.sinConfirmar!.map((a) => {
            const p = porId.get(a.id);
            return p ? <FilaPendiente key={a.id} quien={a.cliente || 'Sin cliente'} empresa={a.empresa} gestiona={p.creadoPor}
              dato={`N° ${a.folio} · ${enPesos(a.total)}`} onAbrir={() => setAbierta({ p, paso: PASO.envio, preguntar: true })} /> : null;
          })}</div>
        }] : []),
        ...(porDevolver.length ? [{
          clave: 'devolver', icono: '↩', tono: 'rojo' as const,
          texto: porDevolver.length === 1 ? '1 devolución por hacer' : `${porDevolver.length} devoluciones por hacer`,
          ayuda: 'Eventos cancelados con plata acordada para devolver. Ábrelo y anota la devolución al transferir.',
          lista: <div className="space-y-1.5">{porDevolver.map(({ p, falta }) => (
            <FilaPendiente key={p.id} quien={p.cliente || 'Sin cliente'} empresa={p.empresaCliente} gestiona={p.creadoPor} dato={`devolver ${enPesos(falta)}`} rojo
              onAbrir={() => setAbierta({ p, paso: 4 })} />))}</div>
        }] : []),
        ...(avisos.saldo.length ? (() => {
          const vencidos = avisos.saldo.filter((a) => a.dias < 0).length;
          return [{
            clave: 'saldo', icono: '💰', tono: (vencidos ? 'rojo' : 'ambar') as 'rojo' | 'ambar',
            texto: avisos.saldo.length === 1 ? '1 saldo por cobrar' : `${avisos.saldo.length} saldos por cobrar`,
            urgente: vencidos ? (vencidos === 1 ? '1 vencido' : `${vencidos} vencidos`) : undefined,
            lista: <div className="space-y-1.5">{avisos.saldo.map((a) => {
              const p = porId.get(a.id)!;
              return <FilaPendiente key={a.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor} rojo={a.dias < 0}
                dato={`${enPesos(a.monto)} · ${a.dias < 0 ? `venció hace ${-a.dias} ${a.dias === -1 ? 'día' : 'días'}`
                  : a.dias === 0 ? 'vence hoy' : a.dias === 1 ? 'vence mañana' : `vence en ${a.dias} días`}`}
                onAbrir={() => setAbierta({ p, paso: PASO.envio })} />;
            })}</div>
          }];
        })() : []),
        // **La plata sin decidir** (2026-12-23, `lib/vigenciaAvisos.ts`): la
        // diferencia de una mesa ya cobrada, solo a pagos.
        ...(diferencias.length ? [{
          clave: 'diferencia', icono: '≠', tono: 'ambar' as const,
          texto: diferencias.length === 1 ? '1 diferencia por revisar' : `${diferencias.length} diferencias por revisar`,
          ayuda: 'La mesa se cobró y el día se cerró, pero entró menos que lo cotizado. Corrige la cotización, o anota el pago que falte.',
          lista: <div className="space-y-1.5">{diferencias.map((a) => {
            const p = porId.get(a.id)!;
            return <FilaPendiente key={a.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor}
              dato={`${enPesos(a.monto)} menos que lo cotizado`} onAbrir={() => setAbierta({ p, paso: PASO.envio })} />;
          })}</div>
        }] : []),
        ...(pasoSinGanar.length ? [{
          clave: 'pasoSinGanar', icono: '⚠', tono: 'ambar' as const,
          texto: pasoSinGanar.length === 1 ? '1 pagó y su evento ya pasó' : `${pasoSinGanar.length} pagaron y su evento ya pasó`,
          ayuda: 'Pagaron el anticipo y nunca se marcó ganada: ya no se puede ganar. Decide qué se hace con la plata: cámbiale la fecha si se hace otro día, anota la devolución, o márcala como que se cayó.',
          lista: <div className="space-y-1.5">{pasoSinGanar.map((a) => {
            const p = porId.get(a.id)!;
            return <FilaPendiente key={a.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor}
              dato={`pagó ${enPesos(a.monto)} · evento del ${enCorto(p.fecha)}`} onAbrir={() => setAbierta({ p, paso: PASO.envio })} />;
          })}</div>
        }] : []),
        ...(sinRevisar.size ? [{
          clave: 'revisar', icono: '🧾', tono: 'ambar' as const,
          texto: sinRevisar.size === 1 ? '1 con cobros por revisar' : `${sinRevisar.size} con cobros por revisar`,
          ayuda: 'Comprueba que la plata llegó y márcalos revisados.',
          lista: <div className="space-y-1.5">{[...sinRevisar].map(([id, r]) => {
            const p = porId.get(id)!;
            return <FilaPendiente key={id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor}
              dato={`${r.n === 1 ? '1 cobro' : `${r.n} cobros`} · ${enPesos(r.monto)}`} onAbrir={() => setAbierta({ p, paso: PASO.envio })} />;
          })}</div>
        }] : []),
        ...(avisos.anticipoSinGanar.length ? [{
          clave: 'ganar', icono: '✓', tono: 'verde' as const,
          texto: avisos.anticipoSinGanar.length === 1 ? '1 pagó y falta ganarla' : `${avisos.anticipoSinGanar.length} pagaron y falta ganarlas`,
          ayuda: 'Ya pagaron el anticipo. Mientras no esté ganada, otro puede tomar ese día.',
          lista: <div className="space-y-1.5">{avisos.anticipoSinGanar.map((a) => {
            const p = porId.get(a.id)!;
            return <FilaPendiente key={a.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor} dato={`pagó ${enPesos(a.monto)}`}
              onAbrir={() => setAbierta({ p, paso: 4 })} />;
          })}</div>
        }] : []),
        // **Lo de hoy en tu agenda** (2026-11-23): reemplaza a *Esperando
        // respuesta*. A quién contactar y qué cotización prometida mandar.
        ...(deHoyMia.length ? (() => {
          const atrasadas = deHoyMia.filter((x) => x.cuando === 'atrasado').length;
          return [{
            clave: 'agenda', icono: '🗓', tono: 'rosa' as const,
            texto: deHoyMia.length === 1 ? '1 para hoy en tu agenda' : `${deHoyMia.length} para hoy en tu agenda`,
            urgente: atrasadas ? (atrasadas === 1 ? '1 atrasada' : `${atrasadas} atrasadas`) : undefined,
            lista: verAgenda(agendaMia, true)
          }];
        })() : []),
        ...(pronto.length ? [{
          clave: 'pronto', icono: '⌛', tono: 'ambar' as const,
          texto: pronto.length === 1 ? '1 vence pronto' : `${pronto.length} vencen pronto`,
          lista: <div className="space-y-1.5">{pronto.map((p) => {
            const n = diasParaVencer(p, hoy);
            return <FilaPendiente key={p.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor}
              dato={n === 0 ? 'vence hoy' : n === 1 ? 'vence mañana' : `vence en ${n} días`} onAbrir={() => setAbierta({ p, paso: PASO.envio })} />;
          })}</div>
        }] : []),
        ...(porCoordinarMias.length ? [{
          clave: 'coordinar', icono: '🤝', tono: 'ambar' as const,
          texto: porCoordinarMias.length === 1 ? '1 por coordinar con otra empresa' : `${porCoordinarMias.length} por coordinar con otras empresas`,
          ayuda: 'Llevan algo que cobra otra empresa, como el karting. Cuando lo tengas coordinado, márcalo con 🤝 Ya lo coordiné bajo el total de la cotización.',
          lista: <div className="space-y-1.5">{porCoordinarMias.map(({ p, faltan }) => (
            <FilaPendiente key={p.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor}
              dato={faltan.map((f) => `${f.conceptos.join(', ')} · ${f.empresa}`).join(' · ')}
              onAbrir={() => setAbierta({ p, paso: 3 })} />))}</div>
        }] : []),
        ...(vencidas.length ? [{
          clave: 'vencidas', icono: '·', tono: 'neutro' as const,
          texto: vencidas.length === 1 ? '1 venció sin cerrar' : `${vencidas.length} vencieron sin cerrar`,
          ayuda: 'Ya no cuentan como gente posible: márcalas perdidas o renueva la vigencia.',
          lista: <div className="space-y-1.5">{vencidas.map((p) => (
            <FilaPendiente key={p.id} quien={p.cliente} empresa={p.empresaCliente} gestiona={p.creadoPor} dato={`N° ${folioDe(p)}`} onAbrir={() => setAbierta({ p, paso: PASO.envio })} />))}</div>
        }] : [])
      ]} />
      </div>

      {/* **La segunda fila, la misma en las tres vistas** (2026-11-26), para
          quien ve al equipo: a la izquierda *👤 Por vendedor…*, a la derecha el
          periodo. En la Lista la dibuja `ListaCotizaciones` (con *🤝 Por
          socio…* y las fechas); acá, el calendario y *Sin fecha*. */}
      {/* **En el celular, cada nivel en su lugar** (2026-12-03, regla del
          cliente: *"no puede ser así un bloque de datos que solo te complica
          la vista"*): arriba *🔔 Pendientes*; después *+ Cotizar* a todo el
          ancho; y en el marco *Ver*, qué se mira (*Sin fecha*, *Lista*), de
          quién (*Mías*, *De todos*, *Por vendedor…*) y el periodo. Son los
          mismos botones de la fila del computador, que en el celular no va. */}
      <div className="mb-4 flex flex-col gap-2 lg:hidden">
        {!soloMira && (
          <button type="button" onClick={() => setAbierta({ p: null })}
            className="boton boton-relleno min-h-[48px] w-full text-[15px]">+ Cotizar</button>
        )}
        <MarcoVer>
          <div className="grid grid-cols-2 gap-1.5">
            {([
              ['sinFecha', `Sin fecha (${agrupar(sinFecha).filter((p) => cuentaComoPosible(p, hoy)).length})`],
              ['lista', '📋 Lista']
            ] as const).map(([k, texto]) => (
              <button key={k} type="button" onClick={() => setVista(vista === k ? 'calendario' : k)} aria-pressed={vista === k}
                className={`${BOTON_VISTA} ${vista === k ? '!bg-oro/25' : ''}`}>
                {texto}
              </button>
            ))}
          </div>
          {!(vista === 'lista' && !veElEquipo(datos.rol)) && (
            <div className="grid grid-cols-2 gap-1.5 [&>button]:w-full" role="group" aria-label="De quién">
              <BotonMias cuantas={cuentaMias} elegido={soloMias} onClick={() => elegirDe('mias')} />
              <BotonTodos texto="De todos" cuantas={cuentaTodos} elegido={!soloMias}
                onClick={() => elegirDe('todos')} />
            </div>
          )}
          {vista !== 'lista' && veElEquipo(datos.rol) && (
            <div className="[&>*]:w-full [&>*>button]:w-full">
              <BotonPorVendedor vendedor={vendedor} onSoltar={() => setVendedor('')} opciones={vendedoresDe(datos.presupuestos)}
                onElegir={(id) => { setVendedor(id); elegirDe('todos'); }} />
            </div>
          )}
          {vista === 'calendario' && (
            <ElegirPeriodo modos={modosVistos} modo={periodo.modo} sinFlechas="De hoy en adelante"
              onModo={(clave) => setPeriodo(cambiarModo(periodo, clave, hoy))}
              titulo={tituloDelPeriodo(periodo)} onMover={(n) => setPeriodo(moverPeriodo(periodo, n))}
              alLado={<BotonVistaCalendario pantalla="cotizaciones" calendario={vistaCal} onCambiar={cambiarVista} />} />
          )}
          {vista === 'sinFecha' && (
            <p className="flex items-center gap-1.5 px-1 text-[14px] text-hueso/70">
              No ocupan ninguna fecha del calendario. <AyudaCorta tema="sinFecha" />
            </p>
          )}
        </MarcoVer>
      </div>
      {vista !== 'lista' && veElEquipo(datos.rol) && (
        <div className="mb-4 hidden flex-wrap items-center gap-2 lg:mb-3 lg:flex">
          {/* **El periodo, primero y en su fila** (2026-12-17, lo pidió el
              cliente: *"no puede hacer estos saltos de posición"*): la barra
              fija de `ElegirPeriodo`, con *☰ Días con algo · 📅 Calendario* al
              final; debajo, *De quién*. */}
          {vista === 'calendario' && (
            <ElegirPeriodo modos={modosVistos} modo={periodo.modo} sinFlechas="De hoy en adelante"
              onModo={(clave) => setPeriodo(cambiarModo(periodo, clave, hoy))}
              titulo={tituloDelPeriodo(periodo)} onMover={(n) => setPeriodo(moverPeriodo(periodo, n))}
              alLado={<BotonVistaCalendario pantalla="cotizaciones" calendario={vistaCal} onCambiar={cambiarVista} />} />
          )}
          <div role="group" aria-label="De quién" className="flex flex-wrap gap-2">
            <BotonPorVendedor vendedor={vendedor} onSoltar={() => setVendedor('')} opciones={vendedoresDe(datos.presupuestos)}
              onElegir={(id) => { setVendedor(id); elegirDe('todos'); }} />
          </div>
          {/* En *Sin fecha*, la frase que la explica va en esta fila: sola
              debajo, dejaba dos filas que cabían en una. */}
          {vista === 'sinFecha' && (
            <p className="flex items-center gap-1.5 text-[14px] text-hueso/70">
              No ocupan ninguna fecha del calendario. <AyudaCorta tema="sinFecha" />
            </p>
          )}
        </div>
      )}

      {/* **🆕 Nuevas del sitio** (2026-11-25, lo pidió el cliente: *"necesito
          que estos se destacan… una tercera sección arriba en clientes y
          cotizaciones que muestra NUEVOS para que al tiro pueden empezar el
          seguimiento"*): las cotizaciones del sitio sin ningún contacto
          anotado (`esNuevaDelSitio()`), de esta cuenta o, sin vendedor, de
          quien asigna. Arriba del calendario, de *Sin fecha* y de la Lista;
          salen con la primera nota. Sin ninguna, no se dibuja. */}
      {nuevas.length > 0 && (
        <section className={`mb-4 lg:mb-3 ${marcoGrupo('rosa')} overflow-hidden`} aria-label="Nuevas del sitio">
          <BandaGrupo tono="rosa" icono="🆕" titulo="Nuevas del sitio" cuantos={nuevas.length}>
            <AyudaCorta tema="nuevasDelSitio" />
          </BandaGrupo>
          <div className="p-3">
          <ul className={LISTA_FILAS} data-columnas="nuevas del sitio">
            {nuevas.map((p) => fila(p, true, (
              <>
                <PastillaNueva promo={promoDelOrigen(p.origen)} creado={p.creado ?? ''} ahora={ahora} />
                {!String(p.creadoPor ?? '').trim()
                  ? <span className="font-semibold text-ambar-texto">sin vendedor</span>
                  : <Gestiona nombre={p.creadoPor} />}
                {!soloMira && alternativasDe(p, datos.presupuestos).some((a) => puedeVerNotas(datos.rol, datos.usuario, a.creadoPor)) && (
                  <button type="button" onClick={() => setAnotando(p)}
                    className="boton relative z-10 min-h-[40px] !border-oro font-semibold">
                    📝 Anotar<span className="hidden lg:inline"> el primer contacto</span>
                  </button>
                )}
              </>
            )))}
          </ul>
          </div>
        </section>
      )}

      {vista === 'calendario' && enCalendario && (
        <CalendarioMes semanas={periodo.modo === 'mes' ? semanasDelMes(periodo.en) : semanaEnFila(periodo.en)}
          mes={periodo.modo === 'mes' ? periodo.en : undefined}
          celda={celdaCot}
          tarjeta={(f) => tarjeta(f, false, () => { setDiaCal(null); if (diaAbierto === f) setDiaAbierto(null); })}
          pie={(f) => franjaDelDia([f])}
          vacia={(f) => (f >= hoy && !soloMira ? '+ Cotizar' : null)}
          onVacia={(f) => setAbierta({ p: null, fecha: f })}
          abierto={diaCal} onAbrir={(f) => { setDiaCal(f); setDiaAbierto(null); }}
          celular={celular} tono="rosa" titulo={tituloDelPeriodo(periodo) ?? ''} />
      )}
      {vista === 'calendario' && !enCalendario && (
        <div className="space-y-4 lg:space-y-3">
          {cajas.length === 0 && (
            <p className="rounded border border-dashed border-hueso/20 p-5 text-[15px] text-hueso/60">
              {periodo.modo !== 'viene' && rangoVisto && rangoVisto.hasta < hoy
                ? `No hubo cotizaciones ${periodo.modo === 'semana' ? 'esa semana' : 'ese mes'}${soloMias ? ' tuyas' : ''}.`
                : soloMias
                ? 'No tienes cotizaciones en estas semanas. Mira “De todos” para ver los días abiertos, o usa “+ Cotizar” para elegir cualquier fecha.'
                : 'No hay días abiertos ni cotizaciones en estas semanas. Usa “+ Cotizar” para elegir cualquier fecha.'}
            </p>
          )}
          {cajas.map((c) => (
            /* La caja de la semana, igual que en Reservas. */
            /* En el computador, apretar un día abre sus cotizaciones bajo la
               semana: la semana entera es lo que se trae a la vista (2026-12-08). */
            <div key={c.lunes} className={`rounded-lg p-3 lg:p-2 ${TONO.rosa.caja}`}
              data-se-abre={celular ? undefined : diaAbierto && c.dias.includes(diaAbierto) ? 'abierto' : 'plegado'}>
              <div className={`${CABEZA_SEMANA} ${TONO.rosa.cabeza}`}>
                <strong className={FECHA_SEMANA}>
                  {rangoEnPalabras(Array.from({ length: 7 }, (_, d) => sumarDias(c.lunes, d)))}
                </strong>
                {c.lunes === inicio && <MarcaAhora relleno>esta semana</MarcaAhora>}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-2 min-[1200px]:grid-cols-5">
                {celular
                  ? c.dias.map((f) => (diasAbiertos.has(f) ? (
                    <div key={f} className="flex flex-col gap-1" data-lugar={f} data-se-abre="abierto">
                      {tarjeta(f, false, () => { alternarDia(f); if (diaAbierto === f) setDiaAbierto(null); })}
                      <button type="button" onClick={() => { alternarDia(f); if (diaAbierto === f) setDiaAbierto(null); }} aria-expanded
                        className="flex min-h-[40px] w-full items-center justify-center rounded-lg border-2 border-oro/60 text-[14px] font-semibold text-oro">
                        ▴ Plegar el día
                      </button>
                    </div>
                  ) : lineaDia(f)))
                  : c.dias.map((f) => tarjeta(f, c.dias.some((d) => (ocupacion.get(d)?.capacidad ?? 0) > 0)))}
              </div>
              {franjaDelDia(c.dias)}
            </div>
          ))}
          {periodo.modo === 'viene' && (
            <button type="button" className="max-lg:w-full boton min-h-[44px]" onClick={() => setSemanas(semanas + 8)}>
              Ver 8 semanas más
            </button>
          )}
        </div>
      )}

      {/* Justo encima de la lista, no arriba de los avisos: es lo que se
          busca al terminar de mirar. */}
      {vista !== 'calendario' && (
        <button type="button" onClick={() => setVista('calendario')}
          className={`${BOTON_VISTA} mb-4 lg:hidden`}>
          ← Volver al calendario
        </button>
      )}
      {vista === 'sinFecha' && (
        <div>
          {!veElEquipo(datos.rol) && (
            <p className="mb-3 flex items-center gap-1.5 text-[14px] text-hueso/70">
              No ocupan ninguna fecha del calendario. <AyudaCorta tema="sinFecha" />
            </p>
          )}
          {sinFecha.length === 0 ? (
            <p className="rounded border border-dashed border-hueso/20 p-5 text-[15px] text-hueso/60">
              Ninguna sin fecha.
            </p>
          ) : <ul className={LISTA_FILAS} data-columnas="sin fecha">{agrupar(sinFecha).map((p) => fila(p))}</ul>}
        </div>
      )}

      {vista === 'lista' && (() => {
        const ctx: ContextoLista = {
          hoy, lineas: datos.lineas, cobros: (datos.cobros ?? []).map((c) => ({ presupuesto: c.presupuesto, monto: c.monto })),
          ganadaEl: datos.ganadaEl ?? {}, todas: datos.presupuestos, comisiones: datos.comisiones, condiciones: datos.condiciones,
          seguimiento: { seguimientoDias: datos.seguimiento?.dias ?? 5, avisoEvento: datos.seguimiento?.antesEvento ?? 14 }
        };
        return (
          <ListaCotizaciones ctx={ctx} rol={datos.rol} visibles={visibles} mias={mias} soloMias={soloMias}
            socios={(datos.socios ?? []).map((s) => ({ id: s.id, nombre: s.nombre, activo: s.activo }))}
            fila={(p, detalle) => fila(p, true, detalle)} onDeTodos={() => elegirDe('todos')}
            vendedor={vendedor} onVendedor={setVendedor} inicial={inicioLista}
            verAgenda={(a) => verAgenda(a)}
            tablero={vistaTablero} onTablero={setVistaTablero}
            puedeMover={(p) => puedeTocarPresupuesto(datos.rol as Rol, datos.usuario, p.creadoPor)}
            onAbrir={(p, paso) => setAbierta({ p, paso })} onSeCayo={(p) => setCayendo(p)} onCambio={recargarTodo}
            onCuentas={setCuentasLista} />
        );
      })()}

      {anotando && (
        <NotasCotizacion p={anotando} grupo={grupoDe(anotando)} notas={notasVisibles} hoy={hoy} usuario={datos.usuario}
          onCambio={() => void cargar()} onCerrar={() => setAnotando(null)} />
      )}
      {cayendo && (
        <SeCayo id={cayendo.id} cliente={cayendo.cliente}
          alternativas={alternativasDe(cayendo, datos.presupuestos).filter((a) => a.id === cayendo.id || enCarrera(a)).length}
          onCerrar={() => setCayendo(null)}
          onListo={() => { setCayendo(null); void cargar(); setVersionOcupacion((v) => v + 1); }} />
      )}
      {abierta && (
        <CotizacionDialogo
          key={abierta.p?.id ?? `nueva-${abierta.fecha ?? ''}`}
          presupuesto={abierta.p}
          lineasIniciales={abierta.p ? lineasDe(datos.lineas, abierta.p.id) : []}
          fechaInicial={abierta.fecha}
          clienteInicial={abierta.cliente}
          datos={datos}
          onCambio={() => { huboCambios.current = true; void cargar(); }}
          onCerrar={() => {
            setAbierta(null);
            if (huboCambios.current) { huboCambios.current = false; setVersionOcupacion((v) => v + 1); }
          }}
          pasoInicial={abierta.paso}
          preguntarEnvio={abierta.preguntar}
          alternativas={abierta.p ? alternativasDe(abierta.p, datos.presupuestos) : []}
          todas={datos.presupuestos}
          onAbrir={(id, paso) => void abrirOtra(id, paso)}
        />
      )}
      {abriendo && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/30" aria-live="polite">
          <p className="rounded-xl border-2 border-oro/60 bg-panel px-5 py-3 text-[16px] font-semibold shadow-lg">
            Abriendo…
          </p>
        </div>
      )}
    </section>
  );
}

/** Si se está mirando solo lo propio: lo elegido, o el valor de partida del rol. */
function soloMiasDe(datos: { rol: string } | null, de: '' | 'mias' | 'todos'): boolean {
  if (de) return de === 'mias';
  return datos?.rol === ROL.vendedor;
}

/**
 * Las cotizaciones que se ven con el filtro *Mías / De todos*. **Un grupo de
 * alternativas va entero**: si una es suya, se ven todas, para que la
 * ventana no muestre una A sin su B.
 */
function visiblesDe(
  datos: { presupuestos: Presupuesto[]; usuario: string; rol: string } | null,
  de: '' | 'mias' | 'todos',
  /** *👤 Por vendedor…* (2026-11-26): solo los grupos de ese vendedor. */
  vendedor = ''
): Presupuesto[] {
  if (!datos) return [];
  if (vendedor) {
    const grupos = new Set(datos.presupuestos.filter((p) => p.creadoPor === vendedor).map((p) => grupoDe(p)));
    return datos.presupuestos.filter((p) => grupos.has(grupoDe(p)));
  }
  if (de === 'todos' || (!de && !soloMiasDe(datos, de))) return datos.presupuestos;
  const grupos = new Set(datos.presupuestos
    .filter((p) => esSuya(datos.usuario, p.creadoPor)).map((p) => grupoDe(p)));
  return datos.presupuestos.filter((p) => grupos.has(grupoDe(p)));
}
