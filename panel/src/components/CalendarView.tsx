'use client';
import { BandaGrupo } from './TarjetaLista';
/**
 * Los próximos fines de semana con su ocupación y el semáforo.
 *
 * El desglose online / en el local no es decoración: dice cuánta plata está
 * cobrada y cuánta hay que cobrar el mismo día.
 */
import AvisoCotizacionesSitio from './AvisoCotizacionesSitio';
import type { AvisoSitio } from '@/lib/promociones';
import AyudaCorta from './AyudaCorta';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CRM_APAGADO } from '@/lib/crm';
import type { EventosDelDia } from '@/lib/crm';
import Ayuda from './Ayuda';
import { verRecorrido } from './Recorrido';
import BandaSeccion, { TONO as TONO_SECCION, CABEZA_SEMANA, FECHA_SEMANA } from './BandaSeccion';
import type { FechaHabil, Ocupacion, Reserva } from '@/lib/tipos';
import ReservaForm from './ReservaForm';
import DiaEditor from './DiaEditor';
import TarjetaDia, { BarraDia, COLOR_TARJETA, sinConfigurar } from './TarjetaDia';
import CalendarioMes, { BotonVistaCalendario, type CeldaDia } from './CalendarioMes';
import { partesDelDia } from './PuntoDia';
import { PastillaCotizado, PastillaSinMandar } from './Pastilla';
import { semanasDelMes, semanaEnFila } from '@/lib/vistaCalendario';
import FiltroOrigen from './FiltroOrigen';
import MarcoVer from './MarcoVer';
import DiaCompacto from './DiaCompacto';
import CotizadoDelDia from './CotizadoDelDia';
import { cuentaDelDia, enCurso, type FilaCotizada } from '@/lib/cotizadoDelDia';
import { BotonMias, BotonTodos } from './BotonMias';
import BotonPorVendedor from './BotonPorVendedor';
import { veElEquipo } from '@/lib/listaCotizaciones';
import { usePronostico } from './Clima';
import EquipoDialogo from './EquipoDialogo';
import { estaCerrado, cierreDe, type Cierre } from '@/lib/cierres';
import { POR_DEFECTO, type Config } from '@/lib/config';
import { menusConocidos } from '@/lib/shopify';
import { POR_DEFECTO_MENUS, paraReservar, type Menu } from '@/lib/menus';
import { resumenEquipo, esPreparacion, type Puesto, type Trabajador, type Turno } from '@/lib/equipo';
import { lineaDeSemana, type Tono } from '@/lib/semana';
import { puede, puedeVer, esSuya, type Rol } from '@/lib/auth';
import BotonExcel from './BotonExcel';
import { tablaReservas } from '@/lib/exportar';
import { enPalabras, mesDe, mesEnPalabras, semanaDe, rangoEnPalabras, hoy, esFecha } from '@/lib/fechas';
import { alVolverA } from './Movimientos';
import ElegirPeriodo from './ElegirPeriodo';
import {
  MODOS_CALENDARIO, LO_QUE_VIENE, rangoDelPeriodo as rangoDe, cambiarModo, moverPeriodo as mover, tituloDelPeriodo,
  type PeriodoCalendario as Periodo
} from '@/lib/periodoCalendario';
import { copiarConAviso } from './AvisoFlotante';
import AvisoSobrecupo from './AvisoSobrecupo';
import { diasConSobrecupo } from '@/lib/sobrecupo';
import { pendientesDeAprobar, pendientesDeCupo, pendientesDeSobrecupo, juntarPendientes, pendientesDePago,
  pendientesDeDescuentoVisto, type PendienteExclusivo, type PendienteCuenta, type PendienteCondiciones, type PendienteAcuerdos, type PendienteCaja } from '@/lib/aprobaciones';
import AvisosRecepcion from './AvisosRecepcion';
import { MarcaAhora } from './FechaDia';
import BandejaAprobaciones from './BandejaAprobaciones';
import CasillerosPagos from './CasillerosPagos';
import BotonPendientes from './BotonPendientes';
import { pendientesDeReservas } from '@/lib/pendientesDePantalla';
import { usarAlDia, BarraAlDia, horaDe } from './AlDia';
import { diferencias, MARCA_DURA } from '@/lib/cambios';
import { QUE_RESERVAS, origenDeReserva, type Tipo } from '@/lib/estadisticas';
import { ocupaLugar, soloDeEsas } from '@/lib/ocupacion';

/** El color de cada aviso de la línea de la semana: el mismo significado que en el resto del panel. */
const TONO: Record<Tono, string> = {
  rojo: 'border-rojo/50 bg-rojo/10 text-rojo-texto',
  ambar: 'border-ambar/60 bg-ambar/10 text-ambar-texto',
  oro: 'border-oro/50 bg-oro/10 text-oro',
  cielo: 'border-cielo/50 bg-cielo/10 text-cielo-texto',
  rosa: 'border-rosa/50 bg-rosa/10 text-rosa-texto'
};

/**
 * **Lo que muestra el calendario** (2026-11-24, lo pidió el cliente: *"igual
 * se tiene que poder revisar las reservas del pasado… flechas para moverse a
 * semanas anteriores, o una buena forma de hacerlo bajo nuestras reglas"*):
 * *Lo que viene* —desde hoy, los días de Configuración, como siempre—, una
 * *Semana* o un *Mes*, con ◀ ▶ hacia atrás y hacia adelante. Es la pieza del
 * periodo de las otras pantallas (`ElegirPeriodo`). Va en la dirección
 * (`/reservas?ver=mes&en=2026-10`), así que *← Calendario* de la página del día
 * vuelve al mismo periodo.
 */
/** La clave de la página del día para volver al mismo periodo (`DayView`). */
export const VOLVER_CALENDARIO = 'blp-calendario';

function periodoDeLaDireccion(): Periodo {
  if (typeof window === 'undefined') return LO_QUE_VIENE;
  const q = new URLSearchParams(window.location.search);
  const en = q.get('en') ?? '';
  if (q.get('ver') === 'semana' && esFecha(en)) return { modo: 'semana', en: semanaDe(en) };
  if (q.get('ver') === 'mes' && /^\d{4}-\d{2}$/.test(en)) return { modo: 'mes', en };
  return LO_QUE_VIENE;
}
const direccionDe = (p: Periodo) => (p.modo === 'viene' ? '/reservas' : `/reservas?ver=${p.modo}&en=${p.en}`);

export default function CalendarView({ rol, usuario = '', gerencia = false, calendario = false }: {
  rol: string; usuario?: string; gerencia?: boolean;
  /** Si la cuenta eligió la vista *Calendario* (2026-12-08): viene de la sesión. */
  calendario?: boolean;
}) {
  /**
   * Lo que esta cuenta puede hacer, sacado de la **misma** tabla de permisos
   * que usan el menú y las rutas.
   *
   * No es la protección: cada ruta vuelve a preguntar. Es para no ofrecerle
   * a un vendedor botones que le van a devolver 403 — un botón que no
   * funciona se lee como un panel roto, no como una puerta cerrada.
   */
  const conDias = puede(rol as Rol, 'dias');
  // Con vista gerencia el equipo se ve; cambiarlo sigue pidiendo el rol.
  const conEquipo = puedeVer(rol as Rol, 'equipo', gerencia);
  const conPlanilla = puede(rol as Rol, 'planilla');
  // Apagada la conexión (`CRM_APAGADO`), ni se pide.
  const conCRM = !CRM_APAGADO && puedeVer(rol as Rol, 'presupuestos', gerencia);
  const [dias, setDias] = useState<Ocupacion[] | null>(null);
  /**
   * **Las cotizaciones de cada día, y la del día que se abrió** (2026-12-01,
   * `CotizadoDelDia`): llegan con la ocupación, para todos los que ven el
   * calendario. La pastilla *N cotizaciones* de la tarjeta las abre bajo su semana.
   */
  const [cotizado, setCotizado] = useState<Record<string, FilaCotizada[]>>({});
  const [abreCotizaciones, setAbreCotizaciones] = useState(false);
  const [verCotizado, setVerCotizado] = useState('');
  // El periodo que se ve, y el último pedido: con dos flechas seguidas, solo
  // vale la respuesta del último.
  /**
   * **☰ Días con algo · 📅 Calendario** (2026-12-08, lo pidió el cliente; ver
   * `CalendarioMes`). En *Calendario* el periodo es un mes o una semana: *Lo
   * que viene* no es un calendario, así que se abre en el mes en curso.
   */
  const [vistaCal, setVistaCal] = useState(calendario);
  /** El día abierto en el calendario: su tarjeta va bajo su semana. */
  const [diaCal, setDiaCal] = useState<string | null>(null);
  const [periodo, setPeriodo] = useState<Periodo>(() => {
    const p = periodoDeLaDireccion();
    return calendario && p.modo === 'viene' ? { modo: 'mes', en: mesDe(hoy()) } : p;
  });
  const periodoActual = useRef(periodo);
  const ultimoPedido = useRef(0);
  const [moviendo, setMoviendo] = useState(false);
  /**
   * **De dónde viene la reserva** (2026-11-24, lo pidió el cliente: *"en
   * reservas, en la vista de calendario, poder filtrar por Shopify, a mano y
   * cotizados"*). La misma pieza de la página del día y de Estadísticas
   * (`QUE_RESERVAS`): se aprieta para filtrar y otra vez para soltar.
   */
  const [deDonde, setDeDonde] = useState<Exclude<Tipo, 'todo'> | ''>('');
  /**
   * **De quién es lo cotizado** (2026-12-07, lo pidió el cliente: *"que
   * tengan un filtro, todas, mías, hacia arriba hasta por vendedor… los
   * filtros estándar"*; eligió que filtre **solo lo cotizado**): *Todas ·
   * Mías* para quien cotiza y *👤 Por vendedor…* de operaciones hacia arriba
   * (`veElEquipo()`). El cupo, la barra y las reservas siguen siendo de todos.
   */
  const cotiza = puede(rol as Rol, 'presupuestos');
  const [deQuien, setDeQuien] = useState<'todas' | 'mias'>('todas');
  const [vendedor, setVendedor] = useState('');
  const pronostico = usePronostico();
  const [error, setError] = useState('');
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<Ocupacion | null>(null);
  // Agregar una fecha usa la MISMA ventana que editar una: `editando` en
  // null no alcanza para distinguir "ninguna" de "una nueva", así que la
  // intención va aparte.
  const [agregandoFecha, setAgregandoFecha] = useState(false);
  const [fechasHoja, setFechasHoja] = useState<FechaHabil[]>([]);
  const fechasEnLaHoja = useMemo(() => fechasHoja.map((x) => x.fecha), [fechasHoja]);
  const [cfg, setCfg] = useState<Config>(POR_DEFECTO);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  /** Los días cerrados: sus avisos de la recepción ya no se muestran (2026-12-23). */
  const [diasCerrados, setDiasCerrados] = useState<string[]>([]);
  /** Si ya llegaron las reservas: hasta entonces *🔔 Pendientes* guarda su lugar (2026-12-17). */
  const [reservasListas, setReservasListas] = useState(false);
  const [menus, setMenus] = useState<Menu[]>(POR_DEFECTO_MENUS);
  // El equipo se carga aparte del calendario a propósito: si la planilla
  // todavía no tiene las pestañas del equipo, el calendario se dibuja igual.
  // Lo que no hay es el resumen, y el dorso de la tarjeta lo dice.
  const [equipo, setEquipo] = useState<{
    puestos: Puesto[]; trabajadores: Trabajador[]; turnos: Turno[]; propinas?: import('@/lib/propinas').PartesPropina[]; verSueldos: boolean;
    cierres: Cierre[]; puedeCorregir: boolean;
  } | null>(null);
  // **Una fecha, no una Ocupacion**: a un día de preparación se le asigna
  // equipo sin que exista en el calendario, así que no hay ocupación que
  // pasarle. Ver "Agregar fecha" y la opción de preparación.
  const [planificando, setPlanificando] =
    useState<{ fecha: string; personas: number; preparacion?: boolean } | null>(null);
  const [avisoPlanilla, setAvisoPlanilla] = useState('');
  /**
   * Las semanas de más adelante que alguien abrió. Las dos primeras van
   * siempre abiertas; desde la tercera, en chico hasta que se aprietan.
   * Ver `DiaCompacto`.
   */
  const [abiertas, setAbiertas] = useState<Set<string>>(() => new Set());
  /**
   * **En el celular, cada día parte plegado** (2026-12-03, lo pidió el
   * cliente: *"para el celular es mejor que… estén colapsados los días desde
   * el inicio y simplemente al cliquear se abre. En computador está bien como
   * está"*; eligió que un toque abra **solo ese día**, en las tres vistas).
   * Bajo 1024px cada día es una línea (`DiaCompacto`) y abre su tarjeta
   * entera ahí mismo; en el computador, como siempre.
   */
  const [celular, setCelular] = useState(false);
  const [diasAbiertos, setDiasAbiertos] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const m = window.matchMedia('(max-width: 1023px)');
    const ver = () => setCelular(m.matches);
    ver(); m.addEventListener('change', ver);
    return () => m.removeEventListener('change', ver);
  }, []);
  /**
   * **Volviendo de un día, su semana y el día se abren** (2026-12-08, lo pidió
   * el cliente: *"debería volver a exactamente la posición de la semana en que
   * trabajé"*). `Movimientos` dice el día y lo trae al medio; acá se abre lo
   * que lo escondía: la semana achicada y, en el celular, el día plegado.
   */
  useEffect(() => alVolverA('/reservas', (fecha) => {
    setAbiertas((antes) => new Set(antes).add(semanaDe(fecha)));
    setDiasAbiertos((antes) => new Set(antes).add(fecha));
    // En *Calendario*, la tarjeta del día bajo su semana.
    setDiaCal(fecha);
  }), []);
  const alternarDia = (fecha: string) => setDiasAbiertos((antes) => {
    const otro = new Set(antes);
    if (otro.has(fecha)) otro.delete(fecha); else otro.add(fecha);
    return otro;
  });
  /**
   * Lo que el CRM del socio tiene, por fecha, **sin lo que ya está anotado**.
   *
   * Vacío mientras no llegue, y vacío si el CRM no responde: el calendario
   * se dibuja igual. Es un servicio de un tercero y no puede meterse en el
   * camino de la pantalla que contesta cuánta gente viene.
   */
  const [delSocio, setDelSocio] = useState<Record<string, EventosDelDia>>({});

  /** Crear o renovar la llave. Devuelve la nueva, o `''` si algo falló. */
  async function pedirToken(accion: 'crear' | 'renovar') {
    const r = await fetch('/api/planilla', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ accion })
    });
    const d = await r.json();
    if (d.error) { setAvisoPlanilla(d.error); return ''; }
    setCfg((antes) => ({ ...antes, tokenPlanilla: d.tokenPlanilla }));
    return d.tokenPlanilla as string;
  }

  /**
   * Copia el link de la planilla de una semana, para mandarlo al grupo.
   *
   * Lo que abre ese link es **quién trabaja cada día y los números del día**,
   * sin un peso y sin menús: está hecho para circular. Lo que un trabajador
   * necesita de su propio día vive en su link personal.
   */
  async function mandarPlanilla(lunes: string) {
    // No existe hasta que alguien lo crea: un link público, aunque sea con
    // llave, no puede aparecer solo.
    const token = cfg.tokenPlanilla || await pedirToken('crear');
    if (!token) return;
    const url = `${window.location.origin}/semana/${token}?semana=${lunes}`;
    copiarConAviso(url, 'Link de la planilla copiado', 'Link de la planilla:');
  }

  /**
   * Renovar la llave: lo que hay que hacer cuando alguien deja el equipo.
   *
   * **Pide confirmación porque no afecta a una persona, afecta a todas**:
   * la copia que tiene guardada quien sí trabaja también deja de servir, así
   * que después hay que volver a mandar el link. Es el único botón del
   * calendario que rompe algo que ya estaba andando.
   */
  async function renovarPlanilla() {
    if (!confirm('¿Renovar el link de la planilla?\n\nLas copias que ya '
               + 'mandaste dejan de servir al instante, también las de quienes '
               + 'siguen en el equipo: vas a tener que mandarlo de nuevo.')) {
      return;
    }
    if (await pedirToken('renovar')) {
      setAvisoPlanilla('Link renovado: las copias anteriores dejaron de servir. '
                     + 'Vuelve a mandarlo con "Enviar planilla semanal".');
    }
  }

  /** La firma de la última carga: con ella `usarAlDia` sabe si hay cambios. */
  const [firma, setFirma] = useState('');
  /** Los pedidos de liberar un día para un evento exclusivo (`exclusividad`). */
  const [exclusivos, setExclusivos] = useState<PendienteExclusivo[]>([]);
  /** Las condiciones especiales pedidas (2026-11-23): solo para quien las aprueba. */
  const [condiciones, setCondiciones] = useState<PendienteCondiciones[]>([]);
  /** Los acuerdos adicionales que pagos no ha visto (2026-11-23): solo para quien paga. */
  const [acuerdos, setAcuerdos] = useState<PendienteAcuerdos[]>([]);
  /** La caja chica (2026-11-23): lo que esta cuenta tiene que recibir y, para pagos, lo que falta revisar. */
  const [caja, setCaja] = useState<PendienteCaja[]>([]);
  /** Las cotizaciones del sitio que esta cuenta no ha visto (2026-11-23): la ventana que avisa al entrar. */
  const [delSitio, setDelSitio] = useState<AvisoSitio[]>([]);
  // Las listas sin confirmar el envío ya no salen acá (2026-11-28, lo pidió el
  // cliente: *"solo aparezca cuando entra a cotizaciones, no cada vez que
  // cambia una página"*): ese grupo de la ventana vive solo en Cotizaciones.
  /** Las cuentas y tarifas que pagos tiene que confirmar: vienen solo para `pagar`. */
  const [cuentas, setCuentas] = useState<PendienteCuenta[]>([]);
  /** Qué reservas salieron de una cotización: su pago se revisa por sus cobros. */
  const [deCotizacion, setDeCotizacion] = useState<Record<string, string>>({});
  // Las tareas que te tocan (2026-11-26, `lib/tareas.ts`): vienen con las reservas.
  const [tareasMias, setTareasMias] = useState({ total: 0, atrasadas: 0 });
  /** Lo que cuentan los casilleros de pagos, para el número de *🔔 Pendientes*. */
  const [cuentaPagos, setCuentaPagos] = useState({ n: 0, rojo: false, listo: false });
  /** `/reservas?pendientes=1` (desde *Mi panel*) o `?casillero=…` llegan con *Pendientes* abierto. */
  const [abrirPendientes] = useState(() => typeof window !== 'undefined'
    && /[?&](pendientes|casillero)=/.test(window.location.search));
  const [comentariosMios, setComentariosMios] = useState({ nuevos: 0, respuestas: 0 });
  /**
   * **Los días que cambiaron de gente en la última actualización**, con
   * cuánto y desde qué hora (2026-11-12). Se marcan en dorado un minuto:
   * un número que cambia callado se puede pasar de largo.
   */
  const [marcas, setMarcas] = useState<{ delta: Record<string, number>; desde: string }>(
    { delta: {}, desde: '' });
  const anteriores = useRef<{ dias: Ocupacion[]; cuando: number } | null>(null);

  /**
   * `marcar`: si los días que cambiaron se marcan en dorado. **Solo cuando
   * la recarga viene de afuera** —la revisión automática o ↻ Actualizar—
   * (2026-11-12, lo pidió el cliente). Después de guardar algo en esta
   * misma pantalla no se marca: quien anotó 6 personas ya sabe que las
   * anotó. La base para comparar se actualiza igual.
   */
  const cargar = (marcar = false) => {
    // *Lo que viene*, sin parámetro: la ventana la decide dias_a_futuro de la
    // planilla. Una semana o un mes, con sus fechas.
    const rango = rangoDe(periodoActual.current);
    const pedido = ++ultimoPedido.current;
    const ocupacion = fetch(rango ? `/api/ocupacion?desde=${rango.desde}&hasta=${rango.hasta}&preparacion=1&sinMandar=1` : '/api/ocupacion?preparacion=1&sinMandar=1')
      .then((r) => r.json())
      .then((d) => {
        if (pedido !== ultimoPedido.current) return;
        setMoviendo(false);
        if (d.error) return setError(d.error);
        // Si había una carga antes, se compara: qué días ganaron o perdieron gente.
        const antes = anteriores.current;
        if (antes && marcar) {
          const tomadas = (ds: Ocupacion[]) => Object.fromEntries(ds.map((x) => [x.fecha, x.tomadas]));
          const delta = diferencias(tomadas(antes.dias), tomadas(d.ocupacion ?? []));
          if (Object.keys(delta).length) setMarcas({ delta, desde: horaDe(antes.cuando) });
        }
        anteriores.current = { dias: d.ocupacion ?? [], cuando: Date.now() };
        setDias(d.ocupacion);
        setCotizado(d.cotizado ?? {}); setAbreCotizaciones(!!d.abreCotizaciones);
        if (d.config) setCfg(d.config);
        if (d.firma) setFirma(d.firma);
        // Los pedidos de liberar un día: vienen solo para quien decide.
        setExclusivos(d.exclusivos ?? []);
        setCondiciones(d.condiciones ?? []);
        setAcuerdos(d.acuerdos ?? []);
        setCaja(d.caja ?? []);
        setDelSitio(d.delSitio ?? []);
        setCuentas(d.cuentas ?? []);
      })
      .catch((e) => { if (pedido === ultimoPedido.current) { setMoviendo(false); setError(String(e)); } });
    // Solo para los nombres de menú del formulario manual; si falla, el
    // calendario se dibuja igual y el formulario deja escribirlos a mano.
    // Solo para avisar si una fecha nueva ya estaba en la hoja.
    fetch('/api/fechas')
      .then((r) => r.json())
      .then((d) => d.fechas && setFechasHoja(d.fechas))
      .catch(() => {});
    fetch('/api/reservas')
      .then((r) => r.json())
      .then((d) => {
        if (d.diasCerrados) setDiasCerrados(d.diasCerrados);
        if (d.reservas) setReservas(d.reservas);
        if (d.menus) setMenus(d.menus);
        if (d.deCotizacion) setDeCotizacion(d.deCotizacion);
        if (d.tareasMias) setTareasMias(d.tareasMias);
        if (d.comentariosMios) setComentariosMios(d.comentariosMios);
      })
      .catch(() => {})
      .finally(() => setReservasListas(true));
    // **Las dos de abajo se piden solo si la cuenta puede leerlas.** No es
    // por ahorrar una llamada: pedirlas igual devuelve 403, el bloque queda
    // vacío y la pantalla se ve a medio cargar en vez de verse completa.
    if (conCRM) {
      fetch('/api/crm/eventos')
        .then((r) => r.json())
        .then((d) => setDelSocio(d?.dias ?? {}))
        .catch(() => {});
    }
    if (conEquipo) {
      fetch('/api/equipo')
        .then((r) => r.json())
        .then((d) => {
          if (d.error) return;
          setEquipo({
            puestos: d.puestos ?? [], trabajadores: d.trabajadores ?? [],
            turnos: d.turnos ?? [], propinas: d.propinas ?? [], verSueldos: !!d.verSueldos,
            cierres: d.cierres ?? [], puedeCorregir: !!d.puedeCorregir
          });
        })
        .catch(() => {});
    }
    return ocupacion;
  };
  useEffect(() => {
    void cargar();
    // Lo que se abrió es lo que *← Calendario* tiene que devolver: entrar por
    // el menú a *Lo que viene* olvida el mes que se miró antes.
    try {
      if (periodo.modo === 'viene') sessionStorage.removeItem(VOLVER_CALENDARIO);
      else sessionStorage.setItem(VOLVER_CALENDARIO, direccionDe(periodo));
    } catch { /* sin sessionStorage, no pasa nada */ }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * **Cambiar el periodo**: se pide solo la ocupación —las reservas, las
   * fechas y el equipo ya vienen enteros— y se anota en la dirección, para
   * que *← Calendario* de la página del día vuelva acá.
   */
  const verPeriodo = (p: Periodo) => {
    periodoActual.current = p;
    setPeriodo(p);
    setMoviendo(true);
    const direccion = direccionDe(p);
    window.history.replaceState(null, '', direccion);
    try {
      if (p.modo === 'viene') sessionStorage.removeItem(VOLVER_CALENDARIO);
      else sessionStorage.setItem(VOLVER_CALENDARIO, direccion);
    } catch { /* sin sessionStorage, *← Calendario* vuelve a lo que viene */ }
    ++ultimoPedido.current;
    const rango = rangoDe(p);
    const pedido = ultimoPedido.current;
    fetch(rango ? `/api/ocupacion?desde=${rango.desde}&hasta=${rango.hasta}&preparacion=1&sinMandar=1` : '/api/ocupacion?preparacion=1&sinMandar=1')
      .then((r) => r.json())
      .then((d) => {
        if (pedido !== ultimoPedido.current) return;
        setMoviendo(false);
        if (d.error) return setError(d.error);
        anteriores.current = { dias: d.ocupacion ?? [], cuando: Date.now() };
        setDias(d.ocupacion);
        setCotizado(d.cotizado ?? {}); setAbreCotizaciones(!!d.abreCotizaciones);
      })
      .catch((e) => { if (pedido === ultimoPedido.current) { setMoviendo(false); setError(String(e)); } });
  };
  const elegirModo = (clave: string) => verPeriodo(cambiarModo(periodo, clave, hoy()));
  const moverPeriodo = (n: -1 | 1) => verPeriodo(mover(periodo, n));
  const tituloPeriodo = tituloDelPeriodo(periodo);
  /** Las reservas de los días que están a la vista (el mismo periodo que se mira). */
  const botonExcel = (
    <BotonExcel pantalla="Reservas" cuando={periodo.modo === 'viene' ? 'lo que viene' : periodo.en} filtros={`periodo: ${periodo.modo}`}
      tabla={() => {
        const vistos = new Set((dias ?? []).map((d) => d.fecha));
        return tablaReservas(reservas.filter((r) => vistos.has(r.fecha))
          .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.nombre.localeCompare(b.nombre, 'es')));
      }} />
  );
  /** En *Calendario*, el periodo es Semana o Mes (lo eligió el cliente). */
  const modosVistos = vistaCal ? MODOS_CALENDARIO.filter((m) => m.clave !== 'viene') : MODOS_CALENDARIO;
  const cambiarVista = (v: boolean) => {
    setVistaCal(v);
    setDiaCal(null);
    if (v && periodoActual.current.modo === 'viene') verPeriodo({ modo: 'mes', en: mesDe(hoy()) });
  };
  const enCalendario = vistaCal && periodo.modo !== 'viene';
  const alDia = usarAlDia(firma, () => cargar(true));
  // La marca dorada dura un minuto.
  useEffect(() => {
    if (!Object.keys(marcas.delta).length) return;
    const t = setTimeout(() => setMarcas({ delta: {}, desde: '' }), MARCA_DURA);
    return () => clearTimeout(t);
  }, [marcas]);

  /**
   * **Los avisos de la recepción** (2026-11-11; desde el 2026-11-13 también
   * los de días anteriores sin resolver, con nombres: `AvisosRecepcion`): lo
   * que la anfitriona le dejó al jefe de turno, solo para quien puede
   * resolverlos.
   *
   * **Salen de las reservas que esta pantalla ya cargó** (2026-11-12). Antes
   * se pedía `/api/recepcion` entera solo para contarlos, y eran seis
   * pestañas leídas del límite de Google en cada visita a la portada.
   */
  // **Los días que se pasaron del cupo** (2026-11-12): un pago entró sobre
  // reservas sin pagar. El vendedor ve solo los suyos (`diasConSobrecupo()`).
  const sobrecupo = useMemo(
    () => diasConSobrecupo(dias ?? [], reservas, hoy(), rol as Rol, usuario),
    [dias, reservas, rol, usuario]);

  /**
   * **La bandeja de aprobaciones** (2026-11-12): lo que el gerente, quien
   * paga o el administrador tienen que aprobar, arriba de todo. Sale de las
   * reservas ya cargadas: no cuesta una lectura más.
   */
  const conCupo = puede(rol as Rol, 'cupo');
  // La cuenta vive en `lib/pendientesDePantalla.ts` (2026-12-01): la misma
  // le da su número al acceso de *Mi panel*.
  const pendientes = useMemo(() => pendientesDeReservas({
    hoy: hoy(), rol, reservas, deCotizacion, cuentas, acuerdos, exclusivos, condiciones, caja,
    fechasHoja, dias: dias ?? [], capacidadMaxima: cfg.capacidadMaxima
  }), [reservas, rol, conCupo, fechasHoja, dias, cfg.capacidadMaxima, exclusivos, cuentas, deCotizacion, condiciones, acuerdos, caja]);

  /** Los avisos de la recepción sin resolver, de hoy y de antes (2026-11-13). */
  const conAvisos = puede(rol as Rol, 'asistencia');

  /**
   * Agrupado **por semana**, conservando el orden.
   *
   * Hasta el 2026-10-30 el corte de mes mandaba y una semana que cruzaba de
   * mes quedaba partida en dos. Dejó de tener sentido cuando la semana pasó
   * a ser una caja: un sábado 31 y su domingo 1 son el mismo fin de semana
   * —el mismo turno, la misma planilla— y verlos en dos cajas distintas es
   * justo lo contrario de lo que el cliente pidió. El mes sigue marcado,
   * como una línea antes de la primera semana que lo estrena.
   */
  /**
   * **En el pasado, solo lo que pasó** (2026-11-24): un día que se abrió o
   * que tuvo reservas o algo cotizado. Uno de la regla que nunca se abrió es
   * ruido. Lo que viene se ve como siempre.
   */
  /**
   * **Lo cotizado que se ve, con el filtro de *De quién*** (2026-12-07):
   * *Mías* deja lo que creó esta cuenta (`esSuya()`, como en Cotizaciones) y
   * un vendedor, lo suyo. Sin filtro, todo lo que llegó: lo mandado de todos
   * y, a quien cotiza, los borradores y candidatos que puede ver.
   */
  const filtraCotizado = deQuien === 'mias' || !!vendedor;
  const cotizadoVisto = useMemo(() => {
    if (!filtraCotizado) return cotizado;
    const salida: Record<string, FilaCotizada[]> = {};
    for (const [f, filas] of Object.entries(cotizado)) {
      const quedan = filas.filter((x) => (vendedor ? x.vendedor === vendedor : esSuya(usuario, x.vendedor)));
      if (quedan.length) salida[f] = quedan;
    }
    return salida;
  }, [cotizado, filtraCotizado, vendedor, usuario]);
  /** Las filas de lo cotizado en los días que se ven, para contar en los botones. */
  const filasVistas = useMemo(() => {
    const fechas = new Set((dias ?? []).map((d) => d.fecha));
    return Object.entries(cotizado).filter(([f]) => fechas.has(f)).flatMap(([, x]) => x);
  }, [cotizado, dias]);
  const vendedoresVistos = useMemo(() => {
    const m = new Map<string, number>();
    for (const x of enCurso(filasVistas)) if (x.vendedor) m.set(x.vendedor, (m.get(x.vendedor) ?? 0) + 1);
    return [...m].sort((a, b) => a[0].localeCompare(b[0], 'es'))
      .map(([v, n]) => ({ id: v, nombre: v, detalle: `${n} ${n === 1 ? 'cotización' : 'cotizaciones'}` }));
  }, [filasVistas]);
  const diasVisibles = useMemo(() => {
    const hoyChile = hoy();
    return (dias ?? []).filter((d) => {
      const hay = enCurso(cotizadoVisto[d.fecha] ?? []).length > 0;
      // **Con *Mías* o un vendedor, un día que solo estaba por lo cotizado
      // —sin cupo, sin reservas y sin equipo— sale si le queda algo**, como
      // en Cotizaciones: si no, quedaba una tarjeta vacía.
      if (filtraCotizado && !hay && d.capacidad <= 0 && d.tomadas <= 0 && !d.preparacion) return false;
      return d.fecha >= hoyChile || d.tomadas > 0 || d.presupuestos > 0 || hay || d.capacidad > 0 || !!d.preparacion;
    });
  }, [dias, cotizadoVisto, filtraCotizado]);
  const semanas = useMemo(() => {
    const grupos: { semana: string; dias: Ocupacion[] }[] = [];
    for (const d of diasVisibles) {
      const semana = semanaDe(d.fecha);
      const ultima = grupos[grupos.length - 1];
      if (ultima && ultima.semana === semana) ultima.dias.push(d);
      else grupos.push({ semana, dias: [d] });
    }
    return grupos;
  }, [diasVisibles]);
  /** Los días que se ven, por fecha: las celdas de la vista *Calendario*. */
  const porFecha = useMemo(() => new Map(diasVisibles.map((d) => [d.fecha, d])), [diasVisibles]);

  /** De dónde viene una reserva: de una cotización, de Shopify o a mano. */
  const dondeViene = (r: Reserva) => origenDeReserva(r, !!deCotizacion[r.id]);
  /** Cuántas reservas de cada origen hay en los días que se ven, para el botón. */
  const porOrigen = useMemo(() => {
    const fechas = new Set((dias ?? []).map((d) => d.fecha));
    const n: Record<string, number> = { shopify: 0, mano: 0, cotizacion: 0 };
    for (const r of reservas) if (fechas.has(r.fecha) && ocupaLugar(r)) n[dondeViene(r)]++;
    return n;
  }, [dias, reservas, deCotizacion]); // eslint-disable-line react-hooks/exhaustive-deps
  /**
   * **El día que se dibuja**: con el filtro puesto, la gente, la barra y el
   * pago salen solo de las reservas de ese origen (`soloDeEsas()`); el cupo,
   * el estado y el color siguen siendo los del día. Sin filtro, el de siempre.
   */
  const verDia = (d: Ocupacion): Ocupacion => {
    const base = !deDonde ? d
      : soloDeEsas(d, reservas.filter((r) => r.fecha === d.fecha && dondeViene(r) === deDonde), deDonde === 'cotizacion');
    // Con *Mías* o un vendedor, lo mandado se cuenta de las filas filtradas.
    if (!filtraCotizado || (deDonde && deDonde !== 'cotizacion')) return base;
    const c = cuentaDelDia(cotizadoVisto[d.fecha] ?? []);
    return { ...base, presupuestos: c.cotizaciones, presupuestadas: c.posibles };
  };
  /**
   * **Los borradores y candidatos del día**, para quien cotiza (2026-12-07).
   * Con el filtro de Shopify o *A mano* no salen, como lo mandado
   * (`soloDeEsas()`): son del mundo de las cotizaciones.
   */
  const sinMandarDe = (fecha: string) => {
    if (!cotiza || (deDonde && deDonde !== 'cotizacion')) return undefined;
    const c = cuentaDelDia(cotizadoVisto[fecha] ?? []);
    return c.borradores || c.candidatos ? { borradores: c.borradores, candidatos: c.candidatos, tuyas: !veElEquipo(rol) } : undefined;
  };
  /** Abrir la lista del día: solo si le queda algo con el filtro puesto. */
  // Abre con lo que sigue en curso: una ganada sola no abre la lista desde el
  // calendario (lo eligió el cliente, 2026-12-16); sale al abrirla y en el día.
  const abreCotizado = (fecha: string) => (enCurso(cotizadoVisto[fecha] ?? []).length && !(deDonde && deDonde !== 'cotizacion')
    ? () => setVerCotizado((v) => (v === fecha ? '' : fecha)) : undefined);

  /**
   * **La celda de un día en la vista *Calendario*** (2026-12-08): lo justo para
   * leer el mes de un vistazo —el estado, la barra, cuánta gente y lo
   * cotizado— con las mismas piezas de la tarjeta (`BarraDia`,
   * `PastillaCotizado`, `PastillaSinMandar`). Lo demás, al abrirlo.
   */
  const celdaDe = (f: string): CeldaDia | null => {
    const d0 = porFecha.get(f);
    if (!d0) return null;
    const v = verDia(d0);
    const partes = partesDelDia(v, !!v.preparacion);
    const conCupo = !sinConfigurar(v) && v.capacidad > 0;
    const sm = sinMandarDe(f);
    const cotizadoAca = v.presupuestos > 0 || v.presupuestadas > 0;
    return {
      clase: COLOR_TARJETA(v),
      titulo: partes?.texto,
      esquina: partes?.punto,
      cambio: marcas.delta[f],
      grande: (
        <>
          {conCupo && <BarraDia d={v} className="!h-2" />}
          {conCupo || v.tomadas > 0 ? (
            <span className="text-[15px] font-bold tabular-nums leading-tight">
              <span className={conCupo && v.quedan <= 0 ? 'text-rojo-texto' : ''}>{v.tomadas}</span>
              {conCupo && <span className="text-hueso/50">/{v.capacidad}</span>}
              <span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
            </span>
          ) : partes && <span className={`text-[13px] font-semibold ${partes.clase}`}>{partes.texto}</span>}
          {(cotizadoAca || sm) && (
            <span className="flex flex-wrap gap-1">
              <PastillaCotizado cotizaciones={v.presupuestos} posibles={v.presupuestadas} corta />
              {sm && <>
                <PastillaSinMandar que="borrador" n={sm.borradores} tuyas={sm.tuyas} />
                <PastillaSinMandar que="candidato" n={sm.candidatos} tuyas={sm.tuyas} />
              </>}
            </span>
          )}
        </>
      ),
      chica: (
        <>
          {(conCupo || v.tomadas > 0) && <span className="text-[15px] font-semibold tabular-nums leading-none">{v.tomadas}</span>}
          {(cotizadoAca || sm) && <span aria-label="Con algo cotizado" className="h-1.5 w-4 rounded-full bg-rosa-fuerte" />}
        </>
      )
    };
  };
  /** La tarjeta de siempre, bajo su semana; tocar su fecha la pliega. */
  const tarjetaCal = (f: string) => {
    const d = porFecha.get(f);
    if (!d) return null;
    return (
      <TarjetaDia d={verDia(d)} clima={pronostico.get(d.fecha)} de={deDonde}
        delSocio={delSocio[d.fecha]} conEquipo={conEquipo} conDias={conDias}
        resumen={equipo ? resumenEquipo(equipo.turnos, equipo.puestos, d.fecha, d.tomadas, hoy()) : null}
        cotizadoAbierto={verCotizado === d.fecha}
        onCotizado={abreCotizado(d.fecha)} sinMandar={sinMandarDe(d.fecha)}
        onEditar={() => setEditando(d)}
        onPlanificar={() => setPlanificando({ fecha: d.fecha, personas: d.tomadas,
          preparacion: esPreparacion({ conEquipo: true, abierto: !d.bloqueada, personas: d.tomadas }) })}
        onPlegar={() => setDiaCal(null)} />
    );
  };

  if (error) return <Aviso error={error} />;
  if (!dias) return <p className="text-hueso/50">Cargando…</p>;

  return (
    <>
      {/* Cambia la llave si llega otra: una que se cerró con *Después* no tapa a la nueva. */}
      <AvisoCotizacionesSitio key={delSitio.map((a) => a.id).join()} avisos={delSitio}
        onCambio={() => void cargar()} />
      {/* **La banda dorada de Reservas** (2026-11-13): el mismo formato que
          Cotizaciones (rosado) y Turnos (celeste), con su tono para saber
          dónde se está. Ver `BandaSeccion.tsx`. El `?` es el único que
          además lleva a las misiones: es la portada, donde vuelve quien se
          perdió. */}
      <BandaSeccion tono="oro" icono="📅" seccion="Reservas" titulo="Fechas abiertas"
        ayuda={<Ayuda tema="calendario" onRecorrido={verRecorrido} />} />
      {/* **En el computador, *Al día* va en la fila de los botones**
          (2026-11-21, el computador más compacto: eran tres filas —esta, la
          frase y los botones— antes de la primera semana). En el celular
          sigue acá, en su fila. **Desde el 2026-12-03 baja a la línea de
          información, abajo** (regla *cada nivel en su lugar*). */}
      {/* Quien sube el cupo lo ve en la bandeja, con *Ampliar* de un toque;
          los demás roles, el aviso de siempre. */}
      {!conCupo && <AvisoSobrecupo dias={sobrecupo} />}
      {/* **🔔 Pendientes: un solo botón con todo lo de esta pantalla**
          (2026-12-01, lo pidió el cliente: `BotonPendientes`). Parte cerrado,
          con su número; adentro, lo que hay que aprobar o revisar —para el
          encargado de pagos, en casilleros (`CasillerosPagos`)— y las tareas
          y comentarios que le tocan. */}
      <div className="mb-3" data-fila-propia>
      <BotonPendientes n={(rol === 'pagos' ? cuentaPagos.n : pendientes.length) + tareasMias.total + comentariosMios.nuevos + comentariosMios.respuestas}
        rojo={tareasMias.atrasadas > 0 || (rol === 'pagos' && cuentaPagos.rojo)} claseCuerpo="mt-2"
        abiertoAlInicio={abrirPendientes}
        cargando={dias === null || !reservasListas || (rol === 'pagos' && !cuentaPagos.listo)}>
      {rol === 'pagos'
        ? <CasillerosPagos sinMarco pendientes={pendientes} onCambio={() => void cargar()} onCuenta={(n, rojo, listo) => setCuentaPagos({ n, rojo, listo })} />
        : <BandejaAprobaciones pendientes={pendientes} onCambio={() => void cargar()} />}
      {/* **Las tareas que te tocan** (2026-11-26): un aviso que se aprieta y
          lleva a *Mi panel*. Rojo si alguna está atrasada. */}
      {/* Las tareas y los comentarios, lado a lado en el computador (la regla del espacio). */}
      {(tareasMias.total > 0 || comentariosMios.nuevos > 0 || comentariosMios.respuestas > 0) && (
      <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:gap-3" data-fila-propia>
      {tareasMias.total > 0 && (
        <a href="/tareas"
           className={`tecla flex lg:flex-1 min-h-[44px] items-center gap-2 rounded-2xl border-[3px] px-3 py-2 text-[15px] font-semibold ${tareasMias.atrasadas
             ? 'border-rojo-fuerte/80 bg-rojo/[0.06] text-rojo-texto' : 'border-cielo-fuerte/80 bg-cielo/[0.06]'}`}>
          📋 {tareasMias.total === 1 ? 'Tienes 1 tarea' : `Tienes ${tareasMias.total} tareas`}
          {tareasMias.atrasadas > 0 && <span>· {tareasMias.atrasadas} atrasada{tareasMias.atrasadas === 1 ? '' : 's'}</span>}
          <span className="ml-auto text-[14px] font-normal text-hueso/70">Ver →</span>
        </a>
      )}
      {/* **Los comentarios** (2026-11-26): a quien los trabaja, los nuevos; a
          quien comentó, que le contestaron. Lleva a *Mi panel → 💬 Comentarios*. */}
      {(comentariosMios.nuevos > 0 || comentariosMios.respuestas > 0) && (
        <a href="/tareas?ver=comentarios"
           className="tecla flex lg:flex-1 min-h-[44px] flex-wrap items-center gap-x-2 rounded-2xl border-[3px] border-cielo-fuerte/80 bg-cielo/[0.06] px-3 py-2 text-[15px] font-semibold">
          {comentariosMios.nuevos > 0 && <span>💬 {comentariosMios.nuevos === 1 ? '1 comentario nuevo' : `${comentariosMios.nuevos} comentarios nuevos`}</span>}
          {comentariosMios.respuestas > 0 && <span>💬 {comentariosMios.respuestas === 1 ? 'Te contestaron 1 comentario' : `Te contestaron ${comentariosMios.respuestas} comentarios`}</span>}
          <span className="ml-auto text-[14px] font-normal text-hueso/70">Ver →</span>
        </a>
      )}
      </div>
      )}
      </BotonPendientes>
      </div>
      {conAvisos && <AvisosRecepcion reservas={reservas} diasCerrados={diasCerrados} />}

      {/* También está en la vista de cada día, pero ahí hay que entrar
          primero. Una reserva que llega por teléfono se anota sin saber
          todavía de qué día es: la fecha se elige en el formulario. */}
      {/* **En el celular, los botones se reparten el ancho** (2026-12-03, regla
          *contraste de verdad y nada que adivinar*): *Agregar reserva* a todo
          el ancho y los otros dos lado a lado, en vez de *Estadísticas* solo
          en el renglón de abajo. */}
      <div className="mb-6 lg:mb-3">
      <div className="flex flex-wrap gap-3 [&>*:first-child]:w-full lg:[&>*:first-child]:w-auto">
        {puede(rol as Rol, 'anotar') ? (
          <button onClick={() => setCreando(true)}
            className="boton boton-relleno min-h-[48px] text-[15px] lg:min-h-[44px]">
            Agregar reserva
          </button>
        ) : cotiza && (
          // **El vendedor no anota directo** (2026-11-12, lo pidió el
          // cliente): su reserva pasa por Cotizaciones y nace al ganarla.
          // **El botón abre una cotización nueva** (2026-12-07,
          // `?cotizar=nueva`), no la lista.
          <span className="flex flex-wrap items-center gap-3 max-lg:w-full">
            <a href="/presupuestos?cotizar=nueva" className="tecla boton boton-relleno max-lg:w-full min-h-[48px] text-[15px] lg:min-h-[44px]">
              + Agregar cotización
            </a>
            <span className="text-[14px] text-hueso/75">
              Tus reservas nacen de una cotización ganada.
            </span>
          </span>
        )}
        {/* **+ Agregar cotización, también de operaciones hacia arriba**
            (2026-12-07, lo pidió el cliente: *"los vendedores y encargados de
            operaciones para arriba también deberían tener en esta vista de
            reservas el botón agregar cotización"*). Delineado: el relleno es
            *Agregar reserva* (un solo botón relleno por vista). En el
            celular, a todo el ancho bajo *Agregar reserva*. */}
        {puede(rol as Rol, 'anotar') && cotiza && (
          <a href="/presupuestos?cotizar=nueva"
            className="tecla boton max-lg:w-full min-h-[44px] !border-rosa-fuerte/70 !font-semibold text-rosa-texto">
            + Agregar cotización
          </a>
        )}
        {/* En el celular, *Agregar fecha* y *Estadísticas* van abajo, en la
            línea de información (regla *cada nivel en su lugar*). */}
        {conDias && (
          <button onClick={() => setAgregandoFecha(true)}
            className="boton hidden lg:inline-flex">
            Agregar fecha
          </button>
        )}
        {/* **Las estadísticas** (2026-11-19): operaciones hacia arriba, solo mirar. */}
        {puedeVer(rol as Rol, 'estadisticas', gerencia) && (
          <a href="/estadisticas" className="tecla boton hidden items-center lg:inline-flex">📊 Estadísticas</a>
        )}
        {/* **⬇ Excel** (2026-12-17): las reservas de los días que se ven, en el mismo lugar que en las demás pantallas. */}
        <span className="hidden lg:contents">{botonExcel}</span>
        {/* **En el computador, *Al día* a la derecha de los botones**
            (2026-11-24): con el marco del periodo, en la fila de los filtros
            ya no cabía y bajaba solo a otra fila. */}
        <span className="hidden flex-1 lg:block" />
        <div className="hidden lg:block"><BarraAlDia {...alDia} className="" /></div>
      </div>
        {/* **De dónde viene** (2026-11-24): los mismos botones de la página
            del día, con cuántas reservas hay de cada uno en lo que se ve. **En
            su propio renglón**, justo encima de las semanas que filtran, con
            el rango y *Al día* a la derecha en el computador: en la fila de
            los botones no cabían todos. */}
        <div className="mt-3 flex flex-wrap items-center gap-2 lg:mt-2">
          {/* **El periodo** (2026-11-24): *Lo que viene* como siempre, o una
              semana o un mes, pasados o por venir, con ◀ ▶. En el celular, con
              los filtros en el marco *Ver* (`MarcoVer`). */}
          <MarcoVer className="w-full">
            {/* **El periodo, en su fila y fijo** (2026-12-17, lo pidió el cliente:
                *"no puede hacer estos saltos de posición… revisar en las otras
                páginas"*): la barra de `ElegirPeriodo`, con *☰ Días con algo ·
                📅 Calendario* al final, como en Cotizaciones. */}
            <ElegirPeriodo modos={modosVistos} modo={periodo.modo} onModo={elegirModo} sinFlechas="De hoy en adelante"
              titulo={tituloPeriodo} onMover={moverPeriodo}
              alLado={<BotonVistaCalendario pantalla="reservas" calendario={vistaCal} onCambiar={cambiarVista} />} />
            <FiltroOrigen cuentas={porOrigen} elegido={deDonde} onElegir={setDeDonde} />
            {/* **De quién es lo cotizado** (2026-12-07): los mismos botones de
                Cotizaciones. Con su nombre, *Cotizado*, para no leerse como
                las reservas de la cuenta: filtra solo lo cotizado. */}
            {cotiza && (
              <span role="group" aria-label="De quién es lo cotizado"
                className="grid w-full grid-cols-2 items-center gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-2 [&>button]:w-full sm:[&>button]:w-auto">
                <span className="col-span-2 px-1 text-[13px] font-bold text-rosa-texto sm:col-span-1 sm:px-0">Cotizado:</span>
                <BotonTodos texto="Todas" cuantas={filasVistas.length} elegido={!filtraCotizado}
                  onClick={() => { setDeQuien('todas'); setVendedor(''); }} />
                <BotonMias cuantas={filasVistas.filter((x) => esSuya(usuario, x.vendedor)).length}
                  elegido={deQuien === 'mias' && !vendedor} onClick={() => { setDeQuien('mias'); setVendedor(''); }} />
                {veElEquipo(rol) && (
                  <span className="col-span-2 sm:col-span-1 [&>*]:w-full [&>*>button]:w-full sm:[&>*]:w-auto sm:[&>*>button]:w-auto">
                    <BotonPorVendedor vendedor={vendedor} opciones={vendedoresVistos}
                      onElegir={(id) => { setVendedor(id); setDeQuien('todas'); }} onSoltar={() => setVendedor('')}
                      vacia="Nadie cotizó en estos días." />
                  </span>
                )}
              </span>
            )}
          </MarcoVer>
          <span className="hidden flex-1 lg:block" />
          {/* Solo en el computador: el rango y *Al día*, a la derecha de los filtros. */}
          {periodo.modo === 'viene' && (
            <p className="hidden text-[14px] text-hueso/60 lg:block">
              {dias.length > 0 && <>{dias.length} días, hasta {enPalabras(dias[dias.length - 1].fecha)}.{' '}</>}
              <a href="/config" className="text-oro hover:underline">Cambiar el rango</a>.
            </p>
          )}
        </div>
      </div>

      {/* **La línea de información, en el celular** (2026-12-03, regla *cada
          nivel en su lugar*): *Al día* con su ↻, el rango y los botones que se
          usan poco, chicos y juntos, debajo del marco *Ver*. */}
      <div className="mb-4 flex flex-col gap-2 border-t border-hueso/15 pt-2 text-[14px] text-hueso/70 lg:hidden">
        <BarraAlDia {...alDia} className="" />
        {periodo.modo === 'viene' && dias.length > 0 && (
          <p>{dias.length} días, hasta {enPalabras(dias[dias.length - 1].fecha)}.{' '}
            <a href="/config" className="text-oro underline">Cambiar el rango</a></p>
        )}
        {(conDias || puedeVer(rol as Rol, 'estadisticas', gerencia)) && (
          <div className="flex flex-wrap gap-2">
            {conDias && <button onClick={() => setAgregandoFecha(true)} className="boton">+ Agregar fecha</button>}
            {puedeVer(rol as Rol, 'estadisticas', gerencia) && (
              <a href="/estadisticas" className="tecla boton inline-flex items-center">📊 Estadísticas</a>
            )}
            <span className="contents">{botonExcel}</span>
          </div>
        )}
      </div>

      {avisoPlanilla && (
        <p className="mb-2 rounded border border-hueso/20 bg-panel px-3 py-2 text-sm">
          {avisoPlanilla}
        </p>
      )}

      {/* **Renovar vive acá y no en cada semana**: el link es uno solo para
          todas, y repetir el botón semana por semana haría pensar que se
          renueva "la de este sábado". Aparece recién cuando hay una llave
          creada —antes no hay nada que renovar— y en letra chica, porque es
          lo que casi nunca hay que apretar. */}
      {conPlanilla && cfg.tokenPlanilla && (
        <p className="mb-5 flex items-center text-[13px] text-hueso/50 lg:mb-3">
          Link de la planilla semanal:{' '}
          <button onClick={renovarPlanilla} className="ml-1 underline hover:text-oro"
            title="Las copias que andan dando vueltas dejan de servir al instante">
            Renovarlo
          </button>
          <AyudaCorta titulo="Renovar el link de la planilla">
            Renovarlo deja sin servir las copias que andan dando vueltas — es lo que hay
            que hacer cuando alguien deja el equipo.
          </AyudaCorta>
        </p>
      )}

      {(editando || agregandoFecha) && (
        <DiaEditor
          dia={editando}
          cupoNormal={cfg.cupoNormal}
          puedeSubirCupo={conCupo}
          apertura={cfg.horaApertura}
          fechasExistentes={fechasEnLaHoja}
          onListo={() => { setEditando(null); setAgregandoFecha(false); cargar(); }}
          onCancelar={() => { setEditando(null); setAgregandoFecha(false); }}
          /* Un día de preparación no se agrega, se planifica: se cierra esta
             ventana y se abre la del equipo de esa fecha. No se escribe nada
             en `Fechas Hábiles`, así que el sitio sigue sin ofrecer ese día. */
          onPreparacion={(fecha) => {
            setAgregandoFecha(false);
            setPlanificando({ fecha, personas: 0, preparacion: true });
          }}
        />
      )}

      {planificando && equipo && (
        <EquipoDialogo
          fecha={planificando.fecha}
          personas={planificando.personas}
          preparacion={!!planificando.preparacion}
          puestos={equipo.puestos}
          trabajadores={equipo.trabajadores}
          turnos={equipo.turnos}
          propinas={equipo.propinas}
          // Un día cerrado se abre en solo lectura también desde acá: si no,
          // la pantalla dejaría escribir y el servidor rechazaría cada cambio.
          cerrado={estaCerrado(equipo.cierres, planificando.fecha)}
          cierre={cierreDe(equipo.cierres, planificando.fecha)}
          puedeCorregir={equipo.puedeCorregir}
          verSueldos={equipo.verSueldos}
          onListo={() => { setPlanificando(null); cargar(); }}
          onCancelar={() => setPlanificando(null)}
        />
      )}

      {creando && (
        <ReservaForm
          fecha={dias.find((d) => d.fecha >= hoy())?.fecha ?? hoy()}
          menusConocidos={[...new Set([
            // Solo los menús que se venden en reservas: el catálogo también
            // trae la once, el show o el arriendo, que se cotizan y no se
            // anotan como menú de una reserva.
            ...paraReservar(menus).map((m) => m.nombre),
            ...menusConocidos(reservas, menus)
          ])].sort((a, b) => a.localeCompare(b))}
          catalogo={menus}
          reserva={null}
          onListo={() => { setCreando(false); cargar(); }}
          onCancelar={() => setCreando(false)}
        />
      )}

      {enCalendario && (
        <div className={moviendo ? 'opacity-50 transition-opacity' : undefined} aria-busy={moviendo}>
          <CalendarioMes semanas={periodo.modo === 'mes' ? semanasDelMes(periodo.en) : semanaEnFila(periodo.en)}
            mes={periodo.modo === 'mes' ? periodo.en : undefined}
            celda={celdaDe} tarjeta={tarjetaCal}
            pie={(f) => verCotizado === f ? (
              <CotizadoDelDia filas={cotizadoVisto[f] ?? []} puedeAbrir={abreCotizaciones}
                titulo={`Cotizaciones del ${enPalabras(f)}`} onCerrar={() => setVerCotizado('')} />
            ) : null}
            abierto={diaCal} onAbrir={(f) => { setDiaCal(f); setVerCotizado(''); }}
            celular={celular} tono="cielo" titulo={tituloPeriodo ?? ''} />
        </div>
      )}
      {!enCalendario && semanas.length === 0 && (
        <p className="rounded-lg border border-hueso/15 bg-panel px-4 py-3 text-[15px] text-hueso/75">
          {periodo.modo === 'viene' ? 'No hay días abiertos por delante.'
            : `No hubo días abiertos ni reservas ${periodo.modo === 'semana' ? 'esa semana' : 'ese mes'}.`}
        </p>
      )}
      {!enCalendario && (
      <div className={moviendo ? 'opacity-50 transition-opacity' : undefined} aria-busy={moviendo}>
      {semanas.map(({ semana, dias: deLaSemana }, i) => {
        const resumen = lineaDeSemana({
          // Con *Mías* o un vendedor, lo cotizado de la banda sigue el filtro.
          dias: filtraCotizado ? deLaSemana.map((d) => {
            const c = cuentaDelDia(cotizadoVisto[d.fecha] ?? []);
            return { ...d, presupuestos: c.cotizaciones, presupuestadas: c.posibles };
          }) : deLaSemana, reservas, grupoGrande: cfg.grupoGrande, crm: delSocio,
          faltanEquipo: equipo ? Object.fromEntries(deLaSemana.map((d) => [d.fecha,
            resumenEquipo(equipo.turnos, equipo.puestos, d.fecha, d.tomadas, hoy()).faltan])) : {}
        });
        const esta = semana === semanaDe(hoy());
        // El mes se anuncia antes de la PRIMERA semana que lo estrena, y no
        // envolviendo las semanas: así una que cruza de mes sigue entera y
        // el mes igual queda marcado. Se mira el primer día de la semana
        // porque es el que decide bajo qué mes aparece.
        const mes = mesDe(deLaSemana[0].fecha);
        const anterior = i > 0 ? mesDe(semanas[i - 1].dias[0].fecha) : null;
        const estrena = mes !== anterior;
        // **Las dos primeras semanas, completas; las demás, en chico**
        // (2026-11-05, lo pidió el cliente). La lista parte en la semana en
        // curso, así que son la de ahora y la que viene. Más adelante se
        // mira poco y a 90 días las tarjetas completas hacían perder la
        // orientación a fuerza de scroll.
        // Una semana o un mes se ven completos: son pocas semanas, y es lo que se vino a mirar.
        const lejana = !celular && periodo.modo === 'viene' && i >= 2;
        const chica = lejana && !abiertas.has(semana);
        const alternar = () => setAbiertas((antes) => {
          const otra = new Set(antes);
          if (otra.has(semana)) otra.delete(semana); else otra.add(semana);
          return otra;
        });
        return (
        <div key={semana}>
          {estrena && (
            /* **El mes, en su banda** (2026-12-02, regla *cada sección, su
               color*): antes era una línea fina con el mes en gris chico. En
               morado y la semana en celeste desde el 2026-12-03 (regla del
               cliente: las secciones no usan el dorado ni el café, que son de
               los botones), como el mes y su caja en Turnos. */
            <BandaGrupo tono="morado" icono="📅" className={`mb-3 rounded-xl lg:mb-2 ${i > 0 ? 'mt-8 lg:mt-5' : ''}`}
              titulo={`${mesEnPalabras(mes)} · ${((n) => `${n} ${n === 1 ? 'día' : 'días'}`)(diasVisibles.filter((d) => mesDe(d.fecha) === mes).length)}`} />
          )}

          {/* **La semana es la caja y el mes la línea de arriba**, y no al
              revés como era hasta el 2026-10-30. Lo pidió el cliente con el
              porqué: en el local se piensa por semana. El mes sigue marcado
              —es la referencia para ubicarse entre 90 días— pero dejó de ser
              lo que agrupa: una grilla corrida bajo un título de mes no dice
              dónde termina un fin de semana y empieza el otro. */}
          <div data-se-abre={lejana ? (chica ? 'plegado' : 'abierto') : undefined}
            className={`mb-4 rounded-lg p-3 lg:mb-3 lg:p-2 ${TONO_SECCION.cielo.caja}`}>
            {/* **La banda abre y cierra la semana** (2026-12-03, lo pidió el
                cliente: *"las tarjetas se deben desplegar con la barra azul, no
                solo con el botón ampliar"*; regla: una tarjeta que se despliega
                se pliega tocando su cabeza). En una semana lejana, tocar la banda
                —fuera de sus botones— hace lo mismo que *+ Ampliar / − Achicar*. */}
            <div className={`${CABEZA_SEMANA} ${TONO_SECCION.cielo.cabeza} ${lejana ? 'cursor-pointer select-none' : ''}`}
              title={lejana ? (chica ? 'Ampliar la semana' : 'Achicar la semana') : undefined}
              onClick={lejana ? (e) => { if (!(e.target as HTMLElement).closest('button, a')) alternar(); } : undefined}>
              <strong className={FECHA_SEMANA}>
                {rangoEnPalabras(deLaSemana.map((x) => x.fecha))}
              </strong>
              {/* La semana en curso: la misma caja que las otras y una
                  palabra, igual en todos los calendarios (`MarcaAhora`). */}
              {esta && <MarcaAhora relleno>esta semana</MarcaAhora>}
              {/* **Solo lo que se sale de lo normal** (2026-11-05). El conteo
                  de personas y reservas se sacó: ya se ve en las tarjetas de
                  abajo, y la línea sirve más para avisar. Ver
                  `lineaDeSemana()`. */}
              {resumen.avisos.map((a) => (
                /* Sobre la banda de color, con su fondo propio para que se lea. */
                <span key={a.texto} className="rounded-full bg-panel">
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5
                                text-[13px] font-semibold ${TONO[a.tono]}`}>
                    {a.texto}
                  </span>
                </span>
              ))}
              <span className="flex-1" />
              {lejana && (
                <button type="button" onClick={alternar} aria-expanded={!chica}
                  className="boton boton-angosto bg-panel">
                  {chica ? '+ Ampliar' : '− Achicar'}
                </button>
              )}
              {conPlanilla && (
                <button onClick={() => mandarPlanilla(semana)}
                  className="max-lg:w-full boton boton-angosto bg-panel">
                  Enviar planilla semanal
                </button>
              )}
            </div>
            {celular ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {deLaSemana.map((d) => diasAbiertos.has(d.fecha) ? (
                  <div key={d.fecha} className="flex flex-col gap-1" data-lugar={d.fecha} data-se-abre="abierto">
                    <TarjetaDia d={verDia(d)} clima={pronostico.get(d.fecha)} de={deDonde}
                      delSocio={delSocio[d.fecha]}
                      conEquipo={conEquipo} conDias={conDias}
                      cambio={marcas.delta[d.fecha] ? { delta: marcas.delta[d.fecha], desde: marcas.desde } : undefined}
                      resumen={equipo
                        ? resumenEquipo(equipo.turnos, equipo.puestos, d.fecha, d.tomadas, hoy())
                        : null}
                      cotizadoAbierto={verCotizado === d.fecha}
                      onCotizado={abreCotizado(d.fecha)} sinMandar={sinMandarDe(d.fecha)}
                      onEditar={() => setEditando(d)}
                      onPlanificar={() => setPlanificando({ fecha: d.fecha, personas: d.tomadas,
                        preparacion: esPreparacion({ conEquipo: true, abierto: !d.bloqueada, personas: d.tomadas }) })}
                      onPlegar={() => alternarDia(d.fecha)} />
                    <button type="button" onClick={() => alternarDia(d.fecha)} aria-expanded
                      className="flex min-h-[40px] w-full items-center justify-center rounded-lg border-2 border-oro/60 text-[14px] font-semibold text-oro">
                      ▴ Plegar el día
                    </button>
                  </div>
                ) : (
                  <DiaCompacto key={d.fecha} d={verDia(d)} onAbrir={() => alternarDia(d.fecha)} titulo="Abrir el día" seAbre
                    conCotizado sinMandar={sinMandarDe(d.fecha)}
                    cambio={marcas.delta[d.fecha] ? { delta: marcas.delta[d.fecha], desde: marcas.desde } : undefined} />
                ))}
              </div>
            ) : chica ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 min-[1200px]:grid-cols-5">
                {deLaSemana.map((d) => (
                  <DiaCompacto key={d.fecha} d={verDia(d)} onAbrir={alternar}
                    cambio={marcas.delta[d.fecha] ? { delta: marcas.delta[d.fecha], desde: marcas.desde } : undefined} />
                ))}
              </div>
            ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-2 min-[1200px]:grid-cols-5">
            {deLaSemana.map((d) => (
              <TarjetaDia key={d.fecha} d={verDia(d)} clima={pronostico.get(d.fecha)} de={deDonde}
                delSocio={delSocio[d.fecha]}
                conEquipo={conEquipo} conDias={conDias}
                cambio={marcas.delta[d.fecha] ? { delta: marcas.delta[d.fecha], desde: marcas.desde } : undefined}
                resumen={equipo
                  ? resumenEquipo(equipo.turnos, equipo.puestos, d.fecha, d.tomadas, hoy())
                  : null}
                cotizadoAbierto={verCotizado === d.fecha}
                onCotizado={abreCotizado(d.fecha)} sinMandar={sinMandarDe(d.fecha)}
                onEditar={() => setEditando(d)}
                onPlanificar={() => setPlanificando({ fecha: d.fecha, personas: d.tomadas,
                  preparacion: esPreparacion({ conEquipo: true, abierto: !d.bloqueada, personas: d.tomadas }) })} />
            ))}
            </div>
            )}
            {/* **Las cotizaciones del día apretado, bajo su semana** (2026-12-01,
                `CotizadoDelDia`): con quién las gestiona, para todos. */}
            {!chica && deLaSemana.some((d) => d.fecha === verCotizado && (!celular || diasAbiertos.has(d.fecha))) && (
              <CotizadoDelDia filas={cotizadoVisto[verCotizado] ?? []} puedeAbrir={abreCotizaciones}
                titulo={`Cotizaciones del ${enPalabras(verCotizado)}`} onCerrar={() => setVerCotizado('')} />
            )}
          </div>
        </div>
        );
      })}
      </div>
      )}
    </>
  );
}

export function Aviso({ error, permiso = false }: { error: string; permiso?: boolean }) {
  // Un 403 no es una falla de la planilla, y decir que lo es manda a buscar
  // el problema donde no está.
  if (permiso) {
    return (
      <div className="rounded border border-hueso/20 bg-panel p-4">
        <p className="font-semibold text-hueso/85">Esta parte no es tuya.</p>
        <p className="mt-1 text-sm text-hueso/70">{error}</p>
      </div>
    );
  }
  return (
    <div className="rounded border border-rojo/50 bg-rojo/5 p-4">
      <p className="font-semibold text-rojo-texto">No se pudo leer la planilla.</p>
      <p className="mt-1 text-sm text-hueso/70">{error}</p>
      <p className="mt-3 text-sm text-hueso/60">
        Abre <a className="underline" href="/api/diagnostico">/api/diagnostico</a> para
        ver si las hojas existen y si los encabezados calzan.
      </p>
    </div>
  );
}
