'use client';
/**
 * Las reservas de un día, con filtro por tipo de pago y exportación a CSV.
 *
 * El CSV se arma en el navegador con la misma función que prueba prueba.ts:
 * no hace falta un viaje al servidor para algo que ya está en pantalla.
 */
import PastillaMesa, { PastillaShow } from './PastillaMesa';
import { BotonMesa, PanelMesa } from './MesaRapida';
import { olvidarMesas } from './ElegirMesas';
import { esCanje } from '@/lib/pagos';
import { PASO, linkACotizacion } from '@/lib/pasos';
import { usarAlDia, BarraAlDia } from './AlDia';
import AyudaCorta from './AyudaCorta';
import { FichaTitulo, LISTA_TARJETAS, SignoAbrir, marcoGrupo, marcoTarjeta, TITULO_GRUPO } from './TarjetaLista';
import { useEffect, useMemo, useRef, useState } from 'react';
import { nombrarEnFudo, hayLlegadasConMesa } from './fudoNombres';
import { ventasElegidasDelDia } from '@/lib/fudoVentas';
import { CRM_APAGADO } from '@/lib/crm';
import Ayuda from './Ayuda';
import type { Reserva } from '@/lib/tipos';
import { TIPO_PAGO, ESTADO_PAGO, ASISTENCIA, esManual } from '@/lib/columnas';
import { enlaceWhatsApp, mensajeDeReserva } from '@/lib/contacto';
import BotonWhatsApp, { FirmaWhatsApp } from './BotonWhatsApp';
import { pagoEnEspanol, liberaCupo } from '@/lib/pagos';
import { menusDe, menusConocidos } from '@/lib/shopify';
import { POR_DEFECTO_MENUS, paraReservar, type Menu } from '@/lib/menus';
import { enPalabras, cuandoSeReservo, hoy } from '@/lib/fechas';
import { lineasDe, personasDe, folioDe, type Presupuesto, type LineaPresupuesto } from '@/lib/presupuestos';
import BotonExcel from './BotonExcel';
import { tablaReservas } from '@/lib/exportar';
import { ocupaLugar, faltaCobrar, estaAbonada, enPesos } from '@/lib/ocupacion';
import { Aviso, VOLVER_CALENDARIO } from './CalendarView';
import { AL_CALENDARIO, vueltaDesde, type Vuelta } from '@/lib/volver';

/** La vuelta de la página del día cuando se pasa de un día a otro (`vueltaDesde()`). */
const VOLVER_DIA = 'blp-volver-dia';
import ReservaForm from './ReservaForm';
import Dialogo from './Dialogo';
import { PieCorreccion } from './Correccion';
import BotonEliminar from './BotonEliminar';
import { ofreceEliminar, conPlata } from '@/lib/borrarReserva';
import { cambioDeBorrarReserva, cambioDeAsistencia, textoDeCambios } from '@/lib/correccion';
import PastillaPago, { IconoPago } from './PastillaPago';
import Azulejo from './Azulejo';
import FudoDelDia from './FudoDelDia';
import BloquePlegable, { EnUnaLinea, Pendiente, TeclaPlegar } from './BloquePlegable';
import RectificarReserva from './RectificarReserva';
import { avisoVigente, partirAviso } from '@/lib/avisosRecepcion';
import { diaPorVenir, pedidoVigente } from '@/lib/vigenciaAvisos';
import { BotonMias } from './BotonMias';
import BandejaAprobaciones from './BandejaAprobaciones';
import { pendientesDeAprobar, pendientesDePago, pendientesDeDescuentoVisto, juntarPendientes } from '@/lib/aprobaciones';
import { personasEnLaMesa, cuantosAgregados, opcionesParaAgregar, mesasDelDia, partesMarcaMesa, resumenAgregados, pesosCL } from '@/lib/mesa';
import { partesMarca, firmaPago } from '@/lib/plata';
import { leerCobroLocal, fraseCobro, partesMarcaCobro } from '@/lib/cobroLocal';
import FiltroOrigen from './FiltroOrigen';
import MarcoVer from './MarcoVer';
import { QUE_RESERVAS, origenDeReserva, type Tipo } from '@/lib/estadisticas';

/** La palabra del filtro de origen: *🛒 Shopify*, *✍ A mano*, *🤝 Cotización*. */
const palabraDeOrigen = (t: Tipo) => QUE_RESERVAS.find(([k]) => k === t)?.[1] ?? '';
import EditarComprada from './EditarComprada';
import MesaReserva from './MesaReserva';
import GrupoUnido, { BotonUnir, SugerirUnir } from './GrupoUnido';
import { enTarjetas, parecidas } from '@/lib/unidas';
import PagosEnEtapas, { type Pago } from './PagosEnEtapas';
import { porQueNoAnotaPago } from '@/lib/pagosReserva';
import { CONCEPTO_COBRO } from '@/lib/cobros';
import { avisar } from './AvisoFlotante';
import { estaRectificada, personasEfectivas, menuEfectivo, porAprobar, rechazado,
         resumenRectificacion, esDescuentoDeReserva } from '@/lib/rectificacion';
import { motivoDeDescuento } from '@/lib/descuentoReserva';
import BloqueSobrecupo, { AvisarCaida, type CupoDelDia } from './BloqueSobrecupo';
import { MarcaRebaja } from './MarcaRebaja';
import IngresoFudo, { MarcaAcordado } from './IngresoFudo';
import { AvisoOjo, CajaOjo, MarcaOjo } from './OjoCondiciones';
import { BloqueCRM, SIN_EVENTOS } from './EventosCRM';
import type { EventoCRM, EventosDelDia } from '@/lib/crm';
import Clima, { usePronostico } from './Clima';
import { puede, puedeVer, puedeTocarReserva, esSuya, type Rol } from '@/lib/auth';
import EquipoDialogo from './EquipoDialogo';
import BloqueLiberar from './BloqueLiberar';
import SeCayo from './SeCayo';
import { MOTIVOS_CAIDA } from '@/lib/caida';
import { esExclusivo, exclusividadDe } from '@/lib/exclusivo';
import ExtrasDialogo from './ExtrasDialogo';
import { estaCerrado, cierreDe, type Cierre } from '@/lib/cierres';
import { planDelDia, costoDelDia, propinaDelDia, pagoDe, VINO, esPreparacion,
         faltantesDe, textoFaltantes, type Puesto, type Trabajador, type Turno } from '@/lib/equipo';
import { extrasDelDia, costoExtrasDelDia, costoDeExtra,
         type Colaborador, type Extra } from '@/lib/extras';
import { BOTON_VISTA } from './filaCotizacion';
import CotizadoDelDia, { Gestiona } from './CotizadoDelDia';
import EmpresaCliente from './EmpresaCliente';
import type { FilaCotizada } from '@/lib/cotizadoDelDia';

/**
 * El rótulo de cada fila del resumen.
 *
 * **Es el título de un grupo** (2026-11-22, lo pidió el cliente con una foto
 * de esta página: *"no se ve aún como siguiendo a todas las reglas que
 * pusimos"*): 16px en negrita, como el nombre de un puesto o una sección de
 * cotizar (`TITULO_GRUPO`). Antes era 13px en mayúsculas grises, que se leía
 * como una nota al margen y no como el nombre de lo que hay debajo.
 */
function Rotulo({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`mt-5 ${TITULO_GRUPO} ${className}`}>{children}</p>;
}


/**
 * **Cada bloque de la página del día es un grupo** (2026-11-22, regla *el
 * marco de la tarjeta manda sobre lo de adentro*): el encabezado, el equipo,
 * las actividades extras y las mesas llevan el marco más marcado —3px, el de
 * un puesto— y lo de adentro, menos: los azulejos con 2px y los botones con
 * su borde claro. Antes los cuatro tenían 1px claro, igual que los azulejos
 * de adentro, y no se distinguía qué contenía a qué.
 */
// (2026-12-02) Cada bloque lleva su color; desde el 2026-12-06 es un `BloquePlegable` (la fila del título abre y pliega).

/** La acción de un bloque —planificar el equipo, agendar, la propina—: un botón de adentro, con su borde. */
// **En el celular, al pie y a todo el ancho** (2026-12-03, lo pidió el cliente:
// *"botones una vez están en la izquierda, una vez en la derecha, no hay un orden
// generalizado"*): la acción de cada bloque va siempre abajo, del ancho del bloque.
const ACCION_BLOQUE = 'boton !border-2 max-lg:w-full';

/** Un azulejo de la reserva abierta: el dato grande arriba y qué es debajo. */
const AZULEJO = 'flex min-w-0 flex-col justify-between gap-1 rounded-xl border-2 border-hueso/15 bg-tinta/40 p-3';
const ROTULO_AZULEJO = 'text-[13px] font-semibold uppercase tracking-wide text-hueso/60';

/** "3 × Tradiciones + 2 × Niños" → una línea por menú. */
function lineasDeMenu(menu: string): string[] {
  const partes = String(menu ?? '').split(/\s*[+,·]\s*/).map((x) => x.trim()).filter(Boolean);
  return partes.length ? partes : ['—'];
}

/* En la línea cerrada, el pago va como un ícono: `IconoPago` (`PastillaPago`),
   la misma cuenta y el mismo color de la pastilla (2026-12-07; hasta ese día
   había una copia acá que decía la abonada en celeste). */

/** Una reserva de cotización no repite "De la cotización N° …": ya lo dice su línea. */
function sinNotaDeCotizacion(r: Reserva, deCot: boolean): Reserva {
  return deCot && /^del? (la )?(cotizaci|presupuesto)/i.test(String(r.notaPago ?? '')) ? { ...r, notaPago: '' } : r;
}

/**
 * Un texto que se puede partir solo entre sus partes: *5 × Garzón* no queda
 * con el número en un renglón y el puesto en el otro.
 */
function PartesSinCortar({ texto, separador }: { texto: string; separador: string }) {
  return (
    <>
      {texto.split(separador).map((parte, i) => (
        <span key={i}>{i > 0 && separador}<span className="whitespace-nowrap">{parte}</span></span>
      ))}
    </>
  );
}

/**
 * El filtro de la tabla. **Por estado del pago, no por modalidad comprada**
 * (cambió el 2026-10-30): decía "Pagadas online" y "Pagan en el local" pero
 * preguntaba qué variante se había comprado, así que una reserva comprada
 * en línea y todavía sin pagar salía en "Pagadas". Lo que se quiere saber
 * en el mesón es a quién hay que cobrarle.
 */
type Filtro = 'todas' | 'pagadas' | 'abonadas' | 'sinPagar';
/** Los bloques de la página del día que se pliegan (2026-12-06, `BloquePlegable`). */
/** El marco celeste de *Qué preparar* (el botón del celular y el recuadro del computador). */
const MARCO_PREPARAR = 'rounded-xl border-2 border-cielo-fuerte/60 bg-panel/70 p-2.5 lg:mt-0';

type BloqueDelDia = 'preparar' | 'mesas' | 'equipo' | 'extras' | 'cotizado' | 'reservas';


/**
 * **✓ Vino / ✕ No vino** de una reserva (2026-11-24): el marcado va relleno,
 * en verde o en rojo, como en la Recepción; apretarlo otra vez lo deja sin
 * marcar. Va en la línea de la reserva, cerrada o abierta.
 */
function BotonesAsistencia({ nombre, asistencia, ocupado, onMarcar }: {
  nombre: string; asistencia: string; ocupado: boolean; onMarcar: (a: string) => void;
}) {
  return (
    <span role="group" aria-label={`Asistencia de ${nombre || 'la reserva'}`} className="flex w-full gap-1.5 lg:w-auto">
      <button type="button" aria-pressed={asistencia === ASISTENCIA.vino} disabled={ocupado}
        onClick={() => onMarcar(ASISTENCIA.vino)}
        className={`tecla min-h-[40px] flex-1 whitespace-nowrap rounded-xl border-2 px-3 text-[15px] font-bold lg:flex-none ${
          asistencia === ASISTENCIA.vino ? 'border-verde-fuerte bg-verde-fuerte text-tinta'
          : 'border-verde-fuerte/70 text-verde-texto hover:bg-verde/10'}`}>
        ✓ Vino
      </button>
      <button type="button" aria-pressed={asistencia === ASISTENCIA.noVino} disabled={ocupado}
        onClick={() => onMarcar(ASISTENCIA.noVino)}
        className={`tecla min-h-[40px] flex-1 whitespace-nowrap rounded-xl border-2 px-3 text-[15px] font-bold lg:flex-none ${
          asistencia === ASISTENCIA.noVino ? 'border-rojo-fuerte bg-rojo-fuerte text-white'
          : 'border-rojo-fuerte/70 text-rojo-texto hover:bg-rojo/10'}`}>
        ✕ No vino
      </button>
    </span>
  );
}

export default function DayView(
  { fecha, rol, usuario, gerencia = false }: { fecha: string; rol: string; usuario: string; gerencia?: boolean }
) {
  /**
   * Lo que esta cuenta puede hacer, de la misma tabla que usan el menú y
   * las rutas. No es la protección —cada ruta vuelve a preguntar— es para
   * no dibujar bloques que van a quedar vacíos: un vendedor recibe 403 del
   * equipo, de las extras y de los presupuestos, y un bloque vacío con un
   * botón apagado se lee como un panel roto y no como una puerta cerrada.
   */
  // Con vista gerencia los bloques se ven igual; cambiarlos sigue pidiendo
  // el rol, y la ruta lo comprueba (2026-11-11).
  const conEquipo = puedeVer(rol as Rol, 'equipo', gerencia);
  const conExtras = puedeVer(rol as Rol, 'extras', gerencia);
  const conPresupuestos = puedeVer(rol as Rol, 'presupuestos', gerencia);
  // Anotar, editar y borrar reservas. Con vista gerencia, un rol sin
  // `reservas` mira el día sin esos botones.
  const conReservas = puede(rol as Rol, 'reservas');
  // Anotar una nueva: el vendedor no, va por Cotizaciones (2026-11-12).
  // **La anfitriona anota en cualquier día** (2026-11-29, lo pidió el
  // cliente: el siguiente para prepararlo, y también uno que ya pasó). Sin el
  // permiso `anotar`: la fecha va fija en el día que mira.
  const anfitrionaAnota = rol === 'anfitrion';
  const conAnotar = puede(rol as Rol, 'anotar') || anfitrionaAnota;
  // Llevar el día —pedir cupo, soltar, avisar—, no editar la fecha (2026-11-12).
  const conDias = puede(rol as Rol, 'operarDia');
  const [todas, setTodas] = useState<Reserva[] | null>(null);
  // Marcar quién vino en un día cerrado: la reserva, lo que queda y su casilla.
  const [marcando, setMarcando] = useState<{ r: Reserva; a: string } | null>(null);
  const [asisConfirmada, setAsisConfirmada] = useState(false);
  const [asisGuardando, setAsisGuardando] = useState(false);
  /** **La mesa a un toque** (2026-12-01): la reserva con las teclas abiertas bajo su línea. */
  const [mesaAbierta, setMesaAbierta] = useState('');
  const [asisError, setAsisError] = useState('');
  // *← Calendario* vuelve a la semana o al mes que se estaba mirando
  // (2026-11-24): lo anota el calendario al cambiar de periodo.
  //
  // **Y a donde se venía, con su nombre** (2026-12-03, lo pidió el cliente:
  // *"repensar cuándo vuelvo a turnos, cuándo vuelvo a reservas, o cuándo debo
  // terminar de nuevo en mi panel"*): llegando desde Mi panel, Turnos, la
  // Recepción… el botón dice *← Mi panel*, *← Turnos*, *← Recepción* y vuelve
  // ahí (`vueltaDesde()`). De un día a otro se conserva la de antes; desde el
  // calendario o escribiendo la dirección, *← Calendario*.
  const [volver, setVolver] = useState<Vuelta>(AL_CALENDARIO);
  useEffect(() => {
    let cal = AL_CALENDARIO;
    try {
      const a = sessionStorage.getItem(VOLVER_CALENDARIO);
      if (a && a.startsWith('/reservas?ver=')) cal = { ...AL_CALENDARIO, href: a };
    } catch { /* sin sessionStorage, vuelve a lo que viene */ }
    let v: Vuelta = cal;
    try {
      const desde = vueltaDesde(document.referrer, window.location.origin, '/dia/');
      if (desde === 'misma') {
        const guardada = JSON.parse(sessionStorage.getItem(VOLVER_DIA) ?? 'null') as Vuelta | null;
        if (guardada?.href?.startsWith('/') && !guardada.href.startsWith('//') && guardada.texto) v = guardada;
      } else if (desde) v = desde;
      if (v === cal) sessionStorage.removeItem(VOLVER_DIA);
      else sessionStorage.setItem(VOLVER_DIA, JSON.stringify(v));
    } catch { /* sin sessionStorage, al calendario */ }
    setVolver(v);
  }, []);
  /** El cupo de este día, para el bloque de sobrecupo (2026-11-12). */
  const [cupoDia, setCupoDia] = useState<CupoDelDia | null>(null);
  const [capacidadMaxima, setCapacidadMaxima] = useState(900);
  /** El nombre comercial, para firmar los WhatsApp (`saludoAlCliente()`). */
  const [empresa, setEmpresa] = useState('');
  const [deCotizacionIds, setDeCotizacionIds] = useState<Record<string, string>>({});
  /** El token del documento de la cotización de cada reserva (2026-12-08, `verCotizacion`). */
  const [documentoDe, setDocumentoDe] = useState<Record<string, string>>({});
  /**
   * **Todos los bloques del día parten plegados** (2026-12-06, lo pidió el
   * cliente con una foto: *"haz todo colapsable"*, *"todos plegados pero que se
   * note intuitivamente que se puede desplegar"*). Cada uno muestra lo
   * importante en su fila del título (`BloquePlegable`) y se abre tocándola;
   * un toque en la misma fila lo pliega. Al entrar de nuevo, plegados otra vez.
   * Las cotizaciones en curso ya partían cerradas (2026-11-12).
   * **Menos *Reservas del día*, que parte abierto** (2026-12-16, lo pidió el
   * cliente: *"dejar reservas abierto por defecto al entrar en reservas en el
   * día"*): es lo que se viene a ver. Se pliega igual con su fila.
   */
  const [abiertos, setAbiertos] = useState<Partial<Record<BloqueDelDia, boolean>>>({ reservas: true });
  const abierto = (b: BloqueDelDia) => !!abiertos[b];
  const abrirBloque = (b: BloqueDelDia, v = true) => setAbiertos((a) => ({ ...a, [b]: v }));
  /** La reserva abierta en la lista del día (una a la vez); vacío, ninguna. */
  const [reservaAbierta, setReservaAbierta] = useState('');
  /** Las unidas que están abiertas (2026-12-26): el id de la primera. */
  const [unidasAbiertas, setUnidasAbiertas] = useState('');
  // Una reserva que se abre desde afuera del bloque —la bandeja, un aviso, el
  // ancla— abre también *Reservas del día*: si no, quedaría escondida.
  useEffect(() => { if (reservaAbierta) abrirBloque('reservas'); }, [reservaAbierta]); // eslint-disable-line react-hooks/exhaustive-deps
  /**
   * **La reserva a la que se llegó desde un aviso de la recepción**
   * (2026-11-13): `/dia/<fecha>#reserva-<fila>` la abre, baja hasta ella y
   * la hace destellar un momento. Lo mismo al apretar su nombre en la franja
   * roja de arriba. Muestra todas para que no la esconda un filtro.
   */
  const [destello, setDestello] = useState(0);
  const yaFueAlAncla = useRef(false);
  function irAReserva(r: Reserva) {
    abrirBloque('reservas');
    setFiltro('todas'); setSoloMias(false); setDeDonde(''); setReservaAbierta(r.id); setDestello(r.fila);
    setTimeout(() => document.getElementById(`reserva-${r.fila}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    setTimeout(() => setDestello(0), 2200);
  }
  /** Quién vendió y qué número tiene la cotización de cada reserva (por id de reserva). */
  /** La reserva que se está rectificando (2026-11-12), o `null`. */
  const [rectificando, setRectificando] = useState<Reserva | null>(null);
  /**
   * Si la semana del día ya se liberó (`abierto`: el lunes a la 01:00, desde el
   * 2026-12-05), si el día ya llegó (`llego`) y los descuentos estándar.
   */
  const [infoDia, setInfoDia] = useState<{ apertura: string; abierto: boolean; llego: boolean; descuentos: number[] }>(
    { apertura: '', abierto: false, llego: false, descuentos: [5, 10, 15] });
  /** **Mías** (2026-11-12, lo pidió el cliente): solo las que anotó o vendió esta cuenta. */
  const [soloMias, setSoloMias] = useState(false);
  /**
   * **Los pagos en etapas de cada reserva anotada a mano** (2026-12-02,
   * `PagosEnEtapas`): vienen con las reservas, a quien ve su plata.
   */
  const [pagosDe, setPagosDe] = useState<Record<string, Pago[]>>({});
  /**
   * **El bloque *💵 Los pagos* de una reserva** (2026-12-02, lo pidió el
   * cliente: una primera transferencia con su comprobante, después otra, y al
   * final el resto). Solo en una reserva anotada a mano: la de Shopify la cobra
   * la tienda y la de una cotización, su cotización. El estado del pago sale de
   * sumarlos. `ancho`: va solo en su fila (sin la mesa al lado).
   */
  function bloquePagos(r: Reserva, deCotizacion: boolean, ancho: boolean) {
    if (!esManual(r.id) || deCotizacion || !ocupaLugar(r) || esCanje(r)) return null;
    const lista = pagosDe[r.id] ?? [];
    // **Con el valor final puesto, una sola cuenta** (2026-12-07, lo pidió el
    // cliente: *"los pagos con los 440 ya es nulo… solo debería mostrar la
    // otra caja"*): acá quedan los anticipos ya anotados, sin pedir más; lo
    // que falta se cobra en *La mesa*, contra el valor final.
    const enLaMesa = r.valorFinal != null || !!r.cobroCerrado;
    const anotar = !enLaMesa && !porQueNoAnotaPago({ rol, usuario }, r, false, hoy());
    // Lo que tenía anotado antes de los pagos en etapas, como un pago
    // más: el servidor lo pasa a uno de verdad al anotar el siguiente.
    // Cobrada en la mesa, el estado de ahora viene de ese cobro: vale el de antes.
    const previo = partesMarcaCobro(r.cobroCerrado);
    const estadoDeAntes = previo ? (previo.estadoAntes || ESTADO_PAGO.pendiente) : r.estadoPago;
    const antes = lista.length ? 0 : estadoDeAntes === ESTADO_PAGO.abonado ? Number(previo ? previo.abonadoAntes : r.abonado) || 0
      : estadoDeAntes === ESTADO_PAGO.pagado ? Number(r.monto) || 0 : 0;
    const vista: Pago[] = antes > 0 ? [{ id: `antes:${r.id}`, presupuesto: '', reserva: r.id,
      fecha: r.fecha, concepto: CONCEPTO_COBRO.antes, monto: antes, medio: r.notaPago ?? '', nota: '',
      registradoPor: r.anotadaPor ?? '', cuando: '', comprobante: '', revisadoPor: '', revisado: '' }] : lista;
    if (!anotar && !vista.length) return null;
    return (
      <div className="rounded-xl border-2 border-verde/45 p-3" data-pagos-reserva>
        <p className="mb-2 flex items-center gap-1.5">
          <FichaTitulo tono="verde" icono="💵" ancho="w-[10.5rem]">Los pagos</FichaTitulo>
          <AyudaCorta tema="pagosReserva" />
        </p>
        <PagosEnEtapas pagos={vista} total={Number(r.monto) || 0} para={{ reserva: r.id }}
          puedeAnotar={anotar} dosColumnas={ancho} enLaMesa={enLaMesa}
          onPagos={(l) => setPagosDe((m) => ({ ...m, [r.id]: l }))} onCambio={() => void cargar()} />
      </div>
    );
  }
  const [origen, setOrigen] = useState<{ vendedor: Record<string, string>; folio: Record<string, string>;
    empresa: Record<string, string>; socio: Record<string, string> }>({ vendedor: {}, folio: {}, empresa: {}, socio: {} });
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todas');
  /**
   * **De dónde viene** (2026-11-23, lo pidió el cliente): Shopify, a mano o
   * una cotización. Se suma al filtro del pago y a *Mías*; vacío, todas.
   */
  const [deDonde, setDeDonde] = useState<Exclude<Tipo, 'todo'> | ''>('');
  // **Abre con el filtro del calendario** (2026-11-24): `?de=shopify` al
  // tocar un día con el filtro de origen puesto. Una vez, al llegar.
  useEffect(() => {
    const de = new URLSearchParams(window.location.search).get('de');
    // Con el filtro puesto se vino a ver esas reservas: su bloque, abierto.
    if (de && QUE_RESERVAS.some(([k]) => k === de && k !== 'todo')) { setDeDonde(de as Exclude<Tipo, 'todo'>); abrirBloque('reservas'); }
  }, []);
  const [editando, setEditando] = useState<Reserva | null>(null);
  // La de Shopify que edita la anfitriona (2026-11-30, `EditarComprada`).
  const [editandoComprada, setEditandoComprada] = useState<Reserva | null>(null);
  /** La reserva de un día cerrado que se está por borrar, con su casilla. */
  const [borrando, setBorrando] = useState<Reserva | null>(null);
  const [borrarConfirmado, setBorrarConfirmado] = useState(false);
  const [borrandoYa, setBorrandoYa] = useState(false);
  /** *✕ Se cayó…* (2026-11-25, `lib/caida.ts`): la reserva que se está dando por caída. */
  const [cayendo, setCayendo] = useState<Reserva | null>(null);
  /** Si el grupo *Se cayeron* está abierto: cerrado de partida, porque ya no vienen. */
  const [verCaidas, setVerCaidas] = useState(false);
  const [errorBorrar, setErrorBorrar] = useState('');
  const [creando, setCreando] = useState(false);
  /** El ganado del socio que se está pasando al panel, si hay alguno. */
  const [anotandoCRM, setAnotandoCRM] = useState<EventoCRM | null>(null);
  const [delSocio, setDelSocio] = useState<EventosDelDia>(SIN_EVENTOS);
  // El catalogo de menus. Distinto de `menus`, que mas abajo son los
  // totales por plato de este dia.
  const [catalogo, setCatalogo] = useState<Menu[]>(POR_DEFECTO_MENUS);
  // El precio del local de cada menú, para el ✎ de lo agregado a la mesa (2026-11-29).
  const preciosDelLocal = useMemo(() => Object.fromEntries(
    catalogo.filter((m) => (m.precioEnLocal ?? 0) > 0).map((m) => [m.nombre, m.precioEnLocal ?? 0])), [catalogo]);
  const [equipo, setEquipo] = useState<{
    puestos: Puesto[]; trabajadores: Trabajador[]; turnos: Turno[]; propinas?: import('@/lib/propinas').PartesPropina[];
    cierres: Cierre[]; verSueldos: boolean; puedeCorregir: boolean;
  } | null>(null);
  // **Ya no hay "Pasar lista".** Los dos caminos —planificar y anotar la
  // propina— abren la MISMA ventana, que es la del día completo; lo único
  // que cambia es dónde queda el cursor al abrirla.
  const [planificando, setPlanificando] = useState<'no' | 'equipo' | 'propina'>('no');
  // Las actividades extras de este día. Viven en su propia página, con su
  // propio calendario, pero también acá: a cerrar un día se llega por esta
  // pantalla, y la pregunta "¿cuánto costó este sábado?" no se contesta sin
  // el jinete.
  const [extras, setExtras] = useState<{
    colaboradores: Colaborador[]; extras: Extra[]; verSueldos: boolean;
  } | null>(null);
  const [agendando, setAgendando] = useState(false);
  /**
   * Lo cotizado para este día y todavía sin confirmar.
   *
   * Se lee y **no se edita acá**: el presupuesto se arma en `/presupuestos`,
   * que es donde están las líneas y los precios. Esta pantalla lo muestra
   * porque es donde se mira un día completo, y una conversación abierta con
   * un cliente es parte de ese día.
   */
  const [cotizado, setCotizado] = useState<
    { presupuestos: Presupuesto[]; lineas: LineaPresupuesto[]; hoy: string } | null>(null);
  const pronostico = usePronostico();
  /**
   * **Las cotizaciones en curso de este día, con quién las gestiona**
   * (2026-12-01, `CotizadoDelDia`): llegan con las reservas, para todos los
   * que ven el día, también quien no entra a Cotizaciones.
   */
  const [enCurso, setEnCurso] = useState<{ filas: FilaCotizada[]; abre: boolean }>({ filas: [], abre: false });

  /** Quita el aviso de la recepción: el jefe de turno ya lo vio y lo atendió. */
  async function resolverAviso(r: Reserva) {
    const res = await fetch(`/api/reservas/${r.fila}`, {
      method: 'PATCH', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: r.id, avisoRecepcion: '' })
    });
    const d = await res.json().catch(() => ({}));
    if (d.error) setError(d.error); else cargar();
  }

  /** La firma de la última carga, para saber si hay cambios (ver `AlDia`). */
  const [firma, setFirma] = useState('');
  /** Los días cerrados: el aviso de la recepción de uno ya es historia (2026-12-23). */
  const [diasCerrados, setDiasCerrados] = useState<string[]>([]);
  const cargar = () =>
    fetch(`/api/reservas?dia=${fecha}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) return setError(d.error);
        setDiasCerrados(d.diasCerrados ?? []);
        setTodas(d.reservas);
        nombrarEnFudo(fecha, hayLlegadasConMesa(d.reservas));
        if (d.firma) setFirma(d.firma);
        if (d.menus) setCatalogo(d.menus);
        setCupoDia(d.dia ?? null);
        if (d.capacidadMaxima) setCapacidadMaxima(d.capacidadMaxima);
        setEmpresa(d.empresa ?? '');
        if (d.deCotizacion) setDeCotizacionIds(d.deCotizacion);
        setDocumentoDe(d.documentoDe ?? {});
        setPagosDe(d.pagos ?? {});
        setEnCurso({ filas: d.cotizado?.[fecha] ?? [], abre: !!d.abreCotizaciones });
        setOrigen({ vendedor: d.vendedorDe ?? {}, folio: d.folioDeReserva ?? {}, empresa: d.empresaDeReserva ?? {},
          socio: d.socioDeReserva ?? {} });
        setInfoDia({ apertura: d.apertura ?? '', abierto: !!d.abierto, llego: !!d.llego,
                     descuentos: Array.isArray(d.descuentos) && d.descuentos.length ? d.descuentos : [5, 10, 15] });
      })
      .catch((e) => setError(String(e)));

  // Aparte de las reservas: si la planilla todavía no tiene las pestañas del
  // equipo, esta página sigue mostrando quiénes vienen, que es para lo que
  // se abre.
  const cargarEquipo = () =>
    fetch('/api/equipo')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) return;
        setEquipo({
          puestos: d.puestos ?? [], trabajadores: d.trabajadores ?? [],
          turnos: d.turnos ?? [], propinas: d.propinas ?? [], cierres: d.cierres ?? [], verSueldos: !!d.verSueldos,
          puedeCorregir: !!d.puedeCorregir
        });
      })
      .catch(() => {});

  // Igual que el equipo: si falla o la planilla todavía no tiene la pestaña,
  // la página se dibuja sin este bloque en vez de no dibujarse.
  const cargarExtras = () =>
    fetch('/api/extras')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) return;
        setExtras({
          colaboradores: d.colaboradores ?? [], extras: d.extras ?? [],
          verSueldos: !!d.verSueldos
        });
      })
      .catch(() => {});

  // Si no se pueden leer, el día se dibuja igual sin el bloque: una falla
  // de la capa comercial no puede dejar sin pantalla a quien vino a mirar
  // las reservas. Mismo criterio que `posiblesDeLosDias()`.
  const cargarCotizado = () =>
    fetch('/api/presupuestos')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) return;
        setCotizado({ presupuestos: d.presupuestos ?? [], lineas: d.lineas ?? [],
                      hoy: d.hoy ?? '' });
      })
      .catch(() => {});

  /**
   * Lo que el socio tiene para este día.
   *
   * **Si el CRM no responde, la página se dibuja igual**: es un servicio de
   * un tercero y no puede meterse en el camino de la pantalla que contesta
   * cuánta gente viene. Misma asimetría que lo cotizado.
   */
  const cargarCRM = () => CRM_APAGADO ? Promise.resolve() :
    fetch(`/api/crm/eventos?desde=${fecha}&hasta=${fecha}`)
      .then((r) => r.json())
      .then((d) => setDelSocio(d?.dias?.[fecha] ?? SIN_EVENTOS))
      .catch(() => {});

  useEffect(() => {
    cargar();
    // Pedir lo que la cuenta no puede leer devuelve 403 y deja la pantalla
    // a medio cargar. Lo que no se pide, tampoco se dibuja.
    if (conEquipo) cargarEquipo();
    if (conExtras) cargarExtras();
    if (conPresupuestos) { cargarCotizado(); cargarCRM(); }
  }, []);
  // **Al día solo** (2026-11-12): si cambian las reservas o los días, se
  // recarga la página entera —reservas, equipo, extras y lo cotizado—, que
  // es lo mismo que hace el botón. Ver `AlDia`.
  const actualizarTodo = () => Promise.all([
    cargar(),
    conEquipo ? cargarEquipo() : null,
    conExtras ? cargarExtras() : null,
    conPresupuestos ? cargarCotizado() : null
  ]);
  const alDia = usarAlDia(firma, actualizarTodo);

  const delDia = useMemo(
    () => (todas ?? []).filter((r) => r.fecha === fecha),
    [todas, fecha]
  );
  // Las ventas de Fudo que eligió cada reserva del día (2026-12-20): otra
  // reserva no las ofrece como suyas.
  const ventasDeOtras = useMemo(() => ventasElegidasDelDia(delDia), [delDia]);
  // El ancla `#reserva-<fila>`, una sola vez, cuando llegan las reservas.
  useEffect(() => {
    if (yaFueAlAncla.current || !todas) return;
    const m = /^#reserva-(\d+)$/.exec(window.location.hash);
    if (!m) return;
    yaFueAlAncla.current = true;
    const r = todas.find((x) => x.fila === Number(m[1]) && x.fecha === fecha);
    if (r) irAReserva(r);
  }, [todas, fecha]);

  /** Si la anotó o la vendió esta cuenta. */
  const esMia = (r: Reserva) => esSuya(usuario, r.anotadaPor) || esSuya(usuario, origen.vendedor[r.id] ?? '');
  /** De dónde viene esta reserva: de una cotización, de Shopify o a mano (`origenDeReserva()`). */
  const dondeViene = (r: Reserva) => origenDeReserva(r,
    !!deCotizacionIds[r.id] || !!cotizado?.presupuestos.some((p) => p.idReserva === r.id));
  const visibles = useMemo(() => delDia.filter((r) => {
    if (soloMias && !esMia(r)) return false;
    if (deDonde && dondeViene(r) !== deDonde) return false;
    if (filtro === 'abonadas') return estaAbonada(r);
    if (filtro === 'sinPagar') return faltaCobrar(r) && !estaAbonada(r);
    if (filtro === 'pagadas') return ocupaLugar(r) && !faltaCobrar(r);
    return true;
  }), [delDia, filtro, soloMias, deDonde, deCotizacionIds, cotizado, origen, usuario]); // eslint-disable-line react-hooks/exhaustive-deps
  // **Las que se cayeron, aparte** (2026-11-25): al final, en su grupo plegado.
  const enPie = visibles.filter(ocupaLugar);
  const caidas = visibles.filter((r) => !ocupaLugar(r));

  const personas = visibles.filter(ocupaLugar)
    .reduce((s, r) => s + personasEnLaMesa(r), 0);
  const noShows = visibles.filter((r) => r.asistencia === ASISTENCIA.noVino).length;

  // Lo que mira la cocina: cuántos de cada menú hay que preparar ese día.
  // Solo de las reservas que ocupan lugar: una cancelada no se cocina.
  const menus = useMemo(
    () => menusDe(visibles.filter(ocupaLugar), catalogo),
    [visibles, catalogo]
  );

  // Los nombres de menú que ofrece el formulario manual. Salen de TODAS las
  // reservas, no solo las de este día: un menú vendido otro fin de semana
  // sigue siendo un nombre válido.
  const conocidos = useMemo(
    // La lista canonica primero, y despues lo que aparezca en las reservas
    // y no este en ella: un menu que Shopify empezo a vender ayer tiene que
    // poder anotarse a mano sin esperar a que alguien lo agregue.
    () => [...new Set([
      ...paraReservar(catalogo).map((m) => m.nombre),
      ...menusConocidos(todas ?? [], catalogo)
    ])].sort((a, b) => a.localeCompare(b)),
    [todas, catalogo]
  );

  // **Contra el día completo, no contra el filtro.** `personas` cuenta solo
  // las reservas visibles, así que mirar "pagan en el local" habría cambiado
  // cuánto equipo sugiere el panel. Para cocinar y atender viene toda la
  // gente del día, no la que calza con el filtro de la pantalla.
  const personasDelDia = useMemo(
    () => delDia.filter(ocupaLugar).reduce((s, r) => s + (Number(r.personas) || 0), 0),
    [delDia]
  );
  // OJO: los hooks van todos acá arriba, antes de los `return` de error y de
  // "Cargando…". Un useMemo debajo de esos returns se salta en la primera
  // pasada y corre en la segunda, y React tumba la página entera con el
  // error #310 — que es exactamente lo que pasó con estos dos.
  const plan = useMemo(
    () => (equipo ? planDelDia(equipo.turnos, equipo.puestos, fecha, personasDelDia, hoy()) : []),
    [equipo, fecha, personasDelDia]
  );

  /** Aprobar o rechazar un descuento sobre el estándar (gerente, quien paga, administrador). */
  async function aprobarDescuento(r: Reserva, aprobar: boolean) {
    const res = await fetch('/api/reservas/aprobar', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fila: r.fila, aprobar })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); return; }
    avisar(aprobar ? `Descuento de ${r.descuento}% aprobado` : 'Descuento rechazado', aprobar ? 'ok' : 'atencion');
    void cargar();
  }

  /** Deshacer una rectificación, con su motivo. */
  async function deshacerRectificacion(r: Reserva) {
    const motivo = prompt(`¿Por qué deshaces la rectificación de ${r.nombre || 'esta reserva'}?\n\nQueda anotado con tu nombre.`);
    if (motivo === null) return;
    const res = await fetch('/api/reservas/rectificar', {
      method: 'DELETE', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fila: r.fila, motivo })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || d.error) { avisar(d.error || 'No se pudo deshacer.', 'atencion'); return; }
    avisar('Rectificación deshecha');
    void cargar();
  }

  /**
   * **Borrar una reserva.** En un día abierto pregunta y borra. **En un día
   * cerrado, borrar es corregirlo** (2026-11-21, lo decidió el cliente: igual
   * que la corrección del equipo): en vez de escribir un motivo se abre una
   * ventana con lo que se borra, la casilla que lo confirma y *Borrar la
   * reserva*. Esa línea es lo que queda en la bitácora.
   */
  /**
   * **Quién vino, desde la página del día** (2026-11-24, lo pidió el
   * cliente: *"necesito poder marcar la asistencia en esta vista también,
   * como encargado de turno para arriba"*). La misma llamada de la Recepción,
   * con el permiso `asistencia`. Apretar el que ya está la deja sin marcar.
   * **En un día cerrado es corregirlo**: se abre la lista con su casilla.
   */
  /** La mesa elegida desde la línea, sin abrir la reserva (2026-12-01). */
  async function guardarMesa(r: Reserva, v: string) {
    olvidarMesas(fecha);
    setTodas((x) => x && x.map((y) => (y.fila === r.fila ? { ...y, numeroMesa: v } : y)));
    const res = await fetch(`/api/reservas/${r.fila}`, {
      method: 'PATCH', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: r.id, numeroMesa: v })
    });
    const d = await res.json().catch(() => ({ error: 'No se pudo guardar.' }));
    if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); void cargar(); return; }
    avisar(v ? `${r.nombre || 'La reserva'}: mesa ${v}` : `${r.nombre || 'La reserva'}: sin mesa`);
  }
  function marcarAsistencia(r: Reserva, a: string) {
    const nueva = r.asistencia === a ? '' : a;
    if (diaCerrado) {
      setAsisConfirmada(false); setAsisError(''); setMarcando({ r, a: nueva });
      return;
    }
    void mandarAsistencia(r, nueva);
  }
  async function mandarAsistencia(r: Reserva, a: string, cambios?: string[]) {
    setAsisGuardando(true);
    // Se pinta antes de que vuelva el servidor, como en la Recepción.
    setTodas((x) => x && x.map((y) => (y.fila === r.fila ? { ...y, asistencia: a } : y)));
    const res = await fetch(`/api/reservas/${r.fila}`, {
      method: 'PATCH', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        id: r.id, asistencia: a, ...(a === ASISTENCIA.vino ? {} : { llegaron: null }),
        ...(cambios ? { correccion: { motivo: textoDeCambios(cambios) } } : {})
      })
    });
    const d = await res.json().catch(() => ({ error: 'No se pudo guardar.' }));
    setAsisGuardando(false);
    if (!res.ok || d.error) {
      if (cambios) { setAsisError(d.error || 'No se pudo guardar.'); return; }
      avisar(d.error || 'No se pudo guardar.', 'atencion');
      void cargar();
      return;
    }
    setMarcando(null);
    avisar(`${r.nombre || 'La reserva'}: ${a === ASISTENCIA.vino ? 'vino' : a === ASISTENCIA.noVino ? 'no vino' : 'sin marcar'}`);
    void cargar();
  }

  function borrar(r: Reserva) {
    if (diaCerrado) { setBorrarConfirmado(false); setErrorBorrar(''); setBorrando(r); return; }
    if (!confirm(`¿Borrar la reserva de ${r.nombre || r.id}? No se puede deshacer.`)) return;
    void mandarBorrado(r);
  }
  async function mandarBorrado(r: Reserva, cambios?: string[]) {
    setBorrandoYa(true);
    const res = await fetch(`/api/reservas/${r.fila}?id=${encodeURIComponent(r.id)}`, {
      method: 'DELETE',
      ...(cambios ? { headers: { 'content-type': 'application/json' },
                      body: JSON.stringify({ correccion: { motivo: textoDeCambios(cambios) } }) } : {})
    });
    const d = await res.json().catch(() => ({ error: 'No se pudo borrar.' }));
    setBorrandoYa(false);
    if (d.error) { if (cambios) setErrorBorrar(d.error); else alert(d.error); return; }
    setBorrando(null);
    cargar();
  }

  /**
   * *✕ Se cayó…* (2026-11-25): manda el motivo. En un día cerrado el servidor
   * lo toma como corrección, con su línea en la bitácora.
   */
  async function mandarCaida(r: Reserva, motivo: string): Promise<string | null> {
    const res = await fetch('/api/reservas/cayo', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fila: r.fila, id: r.id, motivo })
    });
    const d = await res.json().catch(() => ({ error: 'No se pudo guardar.' }));
    if (!res.ok || d.error) return d.error || 'No se pudo guardar.';
    setCayendo(null); setReservaAbierta('');
    void cargar();
    return null;
  }
  /** *↺ No, sí viene*: la devuelve, y vuelve a ocupar su lugar. Toma cupo: se confirma. */
  async function volverAPoner(r: Reserva) {
    if (!confirm(`¿${r.nombre || 'Esta reserva'} sí viene? Vuelve a la lista y ocupa sus ${r.personas} lugares.`)) return;
    const res = await fetch('/api/reservas/cayo', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fila: r.fila, id: r.id, deshacer: true })
    });
    const d = await res.json().catch(() => ({ error: 'No se pudo guardar.' }));
    if (!res.ok || d.error) { avisar(d.error || 'No se pudo guardar.', 'atencion'); return; }
    avisar(`${r.nombre || 'La reserva'} vuelve a la lista`);
    void cargar();
  }
  /** *🧹 Limpiar la fila de más* de un pedido repetido: queda una, la que el panel lee. */
  async function limpiarRepetida(r: Reserva) {
    if (!confirm(`¿Borrar ${r.duplicadas === 2 ? 'la fila de más' : 'las filas de más'} del pedido ${r.id}? `
      + 'La reserva queda, con todo lo que se le anotó.')) return;
    const res = await fetch('/api/reservas/repetidas', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: r.id })
    });
    const d = await res.json().catch(() => ({ error: 'No se pudo borrar.' }));
    if (!res.ok || d.error) { avisar(d.error || 'No se pudo borrar.', 'atencion'); return; }
    avisar('Listo: el pedido quedó una sola vez en la planilla');
    void cargar();
  }

  if (error) return <Aviso error={error} />;
  if (!todas) return <p className="text-hueso/50">Cargando…</p>;

  // Solo los puestos con alguien: acá lo que importa es quién viene a
  // trabajar, y los puestos vacíos se ven en el planificador.
  const conGente = plan.filter((l) => l.asignados.length > 0);
  const faltan = plan.reduce((n, l) => n + l.faltan, 0);
  const turnosDelDia = (equipo?.turnos ?? []).filter((t) => t.fecha === fecha);
  // Si el día está cerrado, y si quien mira lo puede corregir. Ver
  // `corregirDiaCerrado()`; el servidor lo comprueba por su cuenta.
  const diaCerrado = !!equipo && estaCerrado(equipo.cierres, fecha);
  const puedeCorregir = !!equipo?.puedeCorregir;
  /**
   * **La mesa** (2026-11-17, `mesa.ts`): la anotan quienes reciben —el
   * permiso `asistencia`— con el día abierto. **Sumar gente, desde el lunes de
   * su semana; el valor final y cobrarla, desde el mismo día** (2026-12-05, lo
   * pidió el cliente: antes, todo desde la hora de apertura). El registro de
   * las mesas lo leen quienes ven la plata del día.
   */
  // La anfitriona, como en la Recepción, solo el día de hoy (2026-11-29: desde
  // que ve el calendario puede abrir otros días; el servidor también lo rechaza).
  const anfitrionaOtroDia = rol === 'anfitrion' && fecha !== hoy();
  // **Preparar la mesa, desde el lunes de su semana a la 01:00** (2026-12-05,
  // lo pidió el cliente: *"ellos preplanifican las reservas"*): sumar gente y
  // avisar al jefe, también la anfitriona, de hoy en adelante. El valor final
  // y cobrar esperan el mismo día (`diaMismo` de `MesaReserva`).
  const puedeMesa = puede(rol as Rol, 'asistencia') && infoDia.abierto && !diaCerrado
    && !(rol === 'anfitrion' && fecha < hoy());
  // **En qué mesa va, también antes** (2026-11-29): para dejar listo el día.
  const puedeAsignarMesa = puede(rol as Rol, 'asistencia') && fecha >= hoy() && !diaCerrado;
  // **La mesa, a un toque en la línea** (2026-12-01, lo pidió el cliente:
  // *"elegir mesa debería estar más visible, más accesible"*): quien la puede
  // asignar la elige sin abrir la reserva. La columna de la mesa pasa de
  // adentro de la línea al lado de *Vino / No vino*.
  const mesaEnLinea = puedeMesa || puedeAsignarMesa;
  // Quién vino: desde el mismo día, a cualquier hora (2026-12-05; antes, desde
  // la apertura), y en un día cerrado solo quien corrige.
  const puedeAsistencia = puede(rol as Rol, 'asistencia') && infoDia.llego && (!diaCerrado || puedeCorregir) && !anfitrionaOtroDia;
  const verMesas = puede(rol as Rol, 'rectificar') || puede(rol as Rol, 'informe');
  const opcionesDe = (r: Reserva) => opcionesParaAgregar(r.menu, paraReservar(catalogo).map((m) => m.nombre));
  const vinieron = turnosDelDia.filter((t) => t.asistencia === VINO.si).length;
  const faltaron = turnosDelDia.filter((t) => t.asistencia === VINO.no).length;
  const costo = costoDelDia(turnosDelDia, fecha);
  const propina = propinaDelDia(turnosDelDia, fecha);
  const reciben = turnosDelDia.filter((t) => t.propina > 0).length;
  const sinMarcar = turnosDelDia.filter((t) => !t.asistencia).length;
  const extrasHoy = extrasDelDia(extras?.extras ?? [], fecha);
  const costoExtras = costoExtrasDelDia(extras?.extras ?? [], fecha);
  const extrasSinConfirmar = extrasHoy.filter((e) => !e.estado).length;

  // El resumen del pago, que es la segunda fila del encabezado.
  //
  // **Se decide por el ESTADO del pago, no por la modalidad comprada**, igual
  // que faltaCobrar(): una reserva que dice "Pago directo" y sigue en "Por
  // pagar" significa que la regla de medios de pago de Shopify no aplicó, y
  // mirando la modalidad esa plata no aparecería en ninguna parte.
  //
  // Los números grandes son PERSONAS, para que las dos filas sumen lo mismo;
  // cuántas reservas son va en la línea chica.
  const cuentan = visibles.filter(ocupaLugar);
  // Tres grupos, los mismos tres tramos de la barra de la tarjeta: pagadas,
  // abonadas (pagaron una parte: casi seguro vienen) y sin pagar nada.
  const abonadas = cuentan.filter(estaAbonada);
  const sinPagar = cuentan.filter((r) => faltaCobrar(r) && !estaAbonada(r));
  const pagadas = cuentan.filter((r) => !faltaCobrar(r));
  const liberadas = visibles.filter((r) => !ocupaLugar(r));
  const gente = (rs: Reserva[]) => rs.reduce((n, r) => n + personasEnLaMesa(r), 0);
  const cuantasMias = delDia.filter(esMia).length;
  const puedeAprobarDescuentos = puede(rol as Rol, 'aprobar');
  const puedeRectificar = puede(rol as Rol, 'rectificar');
  const porAprobarHoy = delDia.filter((r) => ocupaLugar(r) && estaRectificada(r) && porAprobar(r));
  const cuantas = (rs: Reserva[]) => `${rs.length} reserva${rs.length === 1 ? '' : 's'}`;
  /** Las reservas de este día con un aviso de la recepción sin resolver. */
  const conAviso = delDia.filter((r) => avisoVigente(r, diasCerrados));

  /**
   * **La tarjeta de una reserva** (2026-11-25): la misma para las que siguen en
   * pie y para las que se cayeron, que van en su grupo plegado al final.
   */
  const tarjetaDeReserva = (r: Reserva, enGrupo = false) => {
    // **El mismo pedido anotado dos veces en la planilla.** El panel
    // ya lo cuenta una sola vez —ver `leerReservasDe()`— así que esto
    // no cambia ningún total: avisa, para que alguien borre la fila
    // de más.
    const repetida = (r.duplicadas ?? 1) > 1;
    /**
     * Si esta cuenta puede tocar **esta** reserva: para los roles de
     * siempre es todas; un vendedor solo las que anotó él. La regla
     * vive en `auth.ts` y la comprueba la ruta.
     */
    const mia = puedeTocarReserva(rol as Rol, usuario, r.anotadaPor);
    // **La anfitriona edita las anotadas a mano, de hoy en adelante**
    // (2026-11-29): solo editar; *Se cayó…* y Borrar siguen siendo del jefe.
    // Y desde el 2026-11-30, también las de Shopify: con su propia ventana,
    // donde lo comprado va con candado (`EditarComprada`).
    const editaEsta = mia || (rol === 'anfitrion' && fecha >= hoy());
    // **Una reserva que nació de una cotización se edita en la
    // cotización** (2026-11-10). El servidor dice de cuál viene aunque
    // la lista de cotizaciones no haya llegado.
    const deCotizacion = cotizado?.presupuestos.find((p) => p.idReserva === r.id);
    const idCotizacion = deCotizacion?.id ?? deCotizacionIds[r.id] ?? '';
    const folio = origen.folio[r.id] || (deCotizacion ? folioDe(deCotizacion) : '');
    const abierta = reservaAbierta === r.id;
    const libera = !ocupaLugar(r);
    const aviso = avisoVigente(r, diasCerrados);
    // Con el día cerrado, el aviso queda en gris dentro de la reserva.
    const avisoPasado = aviso ? '' : (r.avisoRecepcion ?? '').trim();
    // La mesa se elige en la línea: no a una que se cayó ni a una que no vino.
    // Unida, la mesa se elige una vez, en la del grupo (2026-12-26).
    const mesaFila = !enGrupo && mesaEnLinea && !libera && r.asistencia !== ASISTENCIA.noVino;
    const mesaAbiertaEsta = mesaFila && mesaAbierta === r.id;
    // Lo que va en las columnas de la línea cerrada (y, en el celular, en la frase).
    const empresaLinea = (idCotizacion ? origen.empresa[r.id] : r.empresaReserva) ?? '';
    const gestionaLinea = idCotizacion ? (origen.vendedor[r.id] || deCotizacion?.creadoPor || '') : (r.anotadaPor ?? '');
    const socioLinea = idCotizacion ? (origen.socio[r.id] ?? '') : '';
    const marcasLinea = (
      <>
        {/* **⚠ Ojo: condiciones especiales** (2026-12-04): su cotización cambió lo que incluye un producto. */}
        {!!r.textoCambiado?.length && <MarcaOjo />}
        {repetida && (
          <span title="Pedido repetido en la planilla" className="shrink-0 text-[15px] font-bold
            text-ambar-texto">⚠</span>
        )}
        {estaRectificada(r) && (esDescuentoDeReserva(r) ? (
          /* **🏷 El descuento de la reserva** (2026-12-05): con su %, no como rectificada. */
          <span title={`Descuento ${r.descuento}% · ${motivoDeDescuento(r)}${porAprobar(r) ? ' · por aprobar' : rechazado(r) ? ' · rechazado' : ''}`}
            className={`shrink-0 whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-[13px] font-bold ${porAprobar(r)
              ? 'border-ambar-fuerte/60 bg-ambar/10 text-ambar-texto' : rechazado(r) ? 'border-hueso/30 text-hueso/60 line-through'
              : 'border-rosa-fuerte/60 bg-rosa/10 text-rosa-texto'}`}>
            {porAprobar(r) ? '⏳' : '🏷'} −{r.descuento}%
          </span>
        ) : (
          <span title={porAprobar(r) ? 'Rectificada · descuento por aprobar' : 'Rectificada'}
            className={`shrink-0 rounded-full border-2 px-2 py-0.5 text-[13px] font-bold ${porAprobar(r)
              ? 'border-ambar-fuerte/60 bg-ambar/10 text-ambar-texto' : 'border-cielo-fuerte/50 bg-cielo/10 text-cielo-texto'}`}>
            {porAprobar(r) ? '⏳' : '✎'}
          </span>
        ))}
      </>
    );
    return (
      <li key={r.fila} id={`reserva-${r.fila}`}
        className={`scroll-mt-24 overflow-hidden transition-colors ${
        marcoTarjeta(abierta, aviso ? 'rojo' : 'normal', true)} ${
        libera ? 'opacity-80' : ''} ${destello === r.fila ? 'destello' : ''}`}>
        {/* La línea cerrada: quién, su número, cómo va el pago (solo
            el ícono) y cuánta gente. Lo que no puede quedar escondido
            —un aviso de la recepción, un pedido repetido— lleva su
            marca también acá. */}
        {/* **Quién vino, en la línea** (2026-11-24, lo pidió el cliente:
            *"también colapsado… vino o no vino, a partir de las 13
            horas"*): al lado de la línea en el computador, debajo en
            el celular; se ve cerrada y abierta. */}
        <div className={`flex flex-wrap items-center lg:flex-nowrap ${abierta ? 'bg-oro/10' : ''}`}>
        <button type="button" aria-expanded={abierta}
          onClick={() => setReservaAbierta(abierta ? '' : r.id)}
          className={`tecla flex min-h-[56px] w-full min-w-0 items-center gap-3 px-3 py-2 text-left lg:w-auto lg:flex-1
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oro
                      ${abierta ? '' : 'hover:bg-hueso/5'}`}>
          <SignoAbrir abierta={abierta} />
          <span className="min-w-0 flex-1">
            <span className={`block break-words text-[16px] font-bold leading-tight ${libera ? 'line-through' : ''}`}>
              {r.nombre || <span className="text-hueso/50">sin nombre</span>}
            </span>
            {/* **≠ Acordado** (2026-11-20): viene de una cotización con
                precios negociados; se cierra con esos, no con la carta. */}
            {/* **De dónde viene, con palabras** (2026-11-26, lo pidió el
                cliente: *"aquí debería decir, aparte del número de pedido, por
                palabra que llega de Shopify… o de cotización de tal persona,
                tal empresa"*): la palabra del filtro de origen
                (`QUE_RESERVAS`): *🛒 Shopify · 1908…*, *✍ A mano · MANUAL-…*, o
                *🤝 Cotización N° … · la empresa del cliente · vendió … · socio …*
                (el socio, si vino por uno). Se
                dobla en vez de cortarse (regla: un nombre no se corta). */}
            {/* **En columnas** (2026-12-01, lo marcó el cliente con una foto:
                *"¿aquí estás usando la regla de columnas? aún no se ve bien
                distribuido"*). En el computador, bajo el nombre quedan el
                origen, su número y la empresa (pegada al contacto, donde
                estaba: lo pidió el cliente); quién la gestiona y las marcas
                van cada una en su columna de ancho fijo, en la misma vertical
                en todas las filas. En el celular sigue la frase corrida. */}
            <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[13px] text-hueso/65">
              {(idCotizacion
                ? [[`${palabraDeOrigen('cotizacion')} N° ${folio}`, true, true], [empresaLinea, false, true],
                   [`vendió ${gestionaLinea || 'sin vendedor'}`, false, false],
                   [socioLinea ? `socio ${socioLinea}` : '', false, false]] as [string, boolean, boolean][]
                : [[palabraDeOrigen(origenDeReserva(r, false)), true, true], [r.id, true, true],
                   [empresaLinea, false, true],
                   [gestionaLinea ? `anotó ${gestionaLinea}` : '', false, false]] as [string, boolean, boolean][])
                .filter(([t]) => t)
                .map(([t, entero, siempre], k) => (
                  /* **El número del pedido se parte si no cabe, en el celular**
                     (2026-12-07): *MANUAL-1762000000785* entero se montaba
                     sobre el ícono del pago. En el computador sigue entero. */
                  <span key={k} className={`${!entero ? 'break-words' : t === r.id
                    ? 'lg:whitespace-nowrap max-lg:[overflow-wrap:anywhere]' : 'whitespace-nowrap'} ${siempre ? '' : 'lg:hidden'}`}>{k ? '· ' : ''}{t}</span>
                ))}
              <span className="lg:hidden"><MarcaAcordado ingreso={r.ingreso} /></span>
              {/* En el celular va bajo el nombre: al lado lo partía (2026-12-26). */}
              <span className="lg:hidden"><MarcaRebaja rebaja={r.ingreso?.rebaja} /></span>
            </span>
            {!mesaFila && <PastillaMesa mesa={r.numeroMesa} enLinea />}
            <PastillaShow show={r.showAparte} />
          </span>
          <span data-columna="gestiona" className="hidden w-[9rem] shrink-0 leading-tight lg:block">
            <Gestiona nombre={gestionaLinea} className="!whitespace-normal break-words" />
            {socioLinea && <span className="block break-words text-[13px] text-hueso/65">socio {socioLinea}</span>}
          </span>
          <span data-columna="marcas" data-eje="centro" className="hidden w-[7rem] shrink-0 flex-wrap items-center justify-center gap-1 lg:flex">
            <MarcaAcordado ingreso={r.ingreso} />
            {/* Llegó de Shopify con descuento (2026-12-26). */}
            <MarcaRebaja rebaja={r.ingreso?.rebaja} />
            {marcasLinea}
          </span>
          <span className="contents lg:hidden">{marcasLinea}</span>
          {!mesaEnLinea && <PastillaMesa mesa={r.numeroMesa} />}
          <IconoPago r={r} />
          <span className="w-[4.5rem] shrink-0 text-right text-[18px] font-bold tabular-nums">
            {personasEnLaMesa(r)}
            <span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
          </span>
        </button>
        {((puedeAsistencia && !libera) || mesaEnLinea) && (
          /* **`max-lg:flex-wrap`** (2026-12-07): en el celular *Elegir mesa*
             va a todo el ancho (`basis-full`) y *Vino / No vino* debajo, de a
             dos. Sin el `wrap`, la mesa ocupaba la fila entera y los dos
             botones quedaban cortados fuera del borde derecho. */
          <div className={`w-full items-center gap-1.5 px-3 pb-2 max-lg:flex-wrap lg:w-auto lg:py-2 lg:pl-0 ${mesaFila || (puedeAsistencia && !libera) ? 'flex' : 'hidden lg:flex'}`}>
            {/* La mesa, en su columna: cada fila deja su lugar aunque no
                se pueda elegir (una que no vino muestra la suya, si tiene). */}
            {mesaEnLinea && (
              <span data-columna="mesa" className={`shrink-0 max-lg:basis-full lg:flex lg:w-[10rem] lg:justify-end ${mesaFila ? 'flex' : 'hidden'}`}>
                {mesaFila ? (
                  <BotonMesa mesa={r.numeroMesa} nombre={r.nombre} abierto={mesaAbiertaEsta} className="max-lg:w-full"
                    onClick={() => setMesaAbierta(mesaAbiertaEsta ? '' : r.id)} />
                ) : r.numeroMesa ? <PastillaMesa mesa={r.numeroMesa} alNombre /> : null}
              </span>
            )}
            {puedeAsistencia && !libera && (
              <BotonesAsistencia nombre={r.nombre} asistencia={r.asistencia ?? ''} ocupado={asisGuardando}
                onMarcar={(a) => marcarAsistencia(r, a)} />
            )}
          </div>
        )}
        </div>

        {!enGrupo && !libera && !diaCerrado && mesaEnLinea && r.valorFinal == null && (
          <SugerirUnir r={r} otras={parecidas(r, delDia)} onGuardado={() => void cargar()} />
        )}
        {/* Las teclas de la mesa, bajo la línea, sin abrir la reserva. */}
        {mesaAbiertaEsta && (
          <div className="border-t border-oro/30 px-3 py-2">
            <PanelMesa valor={r.numeroMesa ?? ''} fecha={fecha} propia={r.id} nombre={r.nombre}
              onGuardar={(v) => void guardarMesa(r, v)} onCerrar={() => setMesaAbierta('')} />
          </div>
        )}

        {/* **El aviso de la recepción, a la vista sin abrirla**
            (2026-11-11; desde el 2026-11-13 fuera del detalle y en
            rojo suave), con *✓ Resuelto* a mano. Al resolverlo la
            reserva vuelve a verse como las demás. */}
        {aviso && (
          <div className="flex flex-wrap items-center gap-2 border-t border-rojo-fuerte/30 px-3 py-2">
            <p className="min-w-[12rem] flex-1 text-[15px] font-semibold text-rojo-texto">
              📣 {(() => { const { hora, texto } = partirAviso(aviso); return hora ? `${hora} · ${texto}` : texto; })()}
            </p>
            {editaEsta && !idCotizacion && (
              <button type="button" className="boton min-h-[40px]" onClick={() => setEditando(r)}>
                Editar la reserva
              </button>
            )}
            {puede(rol as Rol, 'asistencia') && (
              <button type="button" className="boton min-h-[44px] !border-verde-fuerte !font-semibold text-verde-texto"
                onClick={() => void resolverAviso(r)}>✓ Resuelto</button>
            )}
          </div>
        )}

        {abierta && (
          <div className="space-y-3 border-t-2 border-oro/30 p-3">
            {avisoPasado && <p className="text-[14px] text-hueso/70" data-aviso-pasado>📣 Recepción: {avisoPasado}</p>}
            {/* En el teléfono: personas y pago arriba, menú y asistencia
                a todo el ancho. **Cuatro azulejos, la misma forma que los de arriba de la
                página** (2026-11-12, lo pidió el cliente: la versión
                en columnas no seguía la regla PlayStation). El dato
                grande arriba y qué es debajo. */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className={`${AZULEJO} order-1`}>
                <span className="text-[30px] font-bold leading-none tabular-nums">{personasEnLaMesa(r)}</span>
                <span className={ROTULO_AZULEJO}>personas</span>
                {personasEnLaMesa(r) !== r.personas && (
                  <span className="text-[13px] text-hueso/65">reservó <s>{r.personas}</s></span>
                )}
                {cuantosAgregados(r.agregados) > 0 && (
                  <span className="text-[13px] font-semibold text-cielo-texto">+{cuantosAgregados(r.agregados)} en la mesa</span>
                )}
                {r.llegaron != null && r.llegaron !== personasEnLaMesa(r) && (
                  <span className="mt-1 text-[13px] font-semibold text-ambar-texto">llegaron {r.llegaron}</span>
                )}
              </div>
              <div className={`${AZULEJO} order-3 col-span-2 sm:order-2 sm:col-span-1`}>
                <span className="space-y-0.5 text-[16px] font-bold leading-snug">
                  {lineasDeMenu(menuEfectivo(r)).map((m) => <span key={m} className="block">{m}</span>)}
                </span>
                <span className={ROTULO_AZULEJO}>menú</span>
              </div>
              <div className={`${AZULEJO} order-2 sm:order-3`}>
                <PastillaPago r={sinNotaDeCotizacion(r, !!idCotizacion)} deCotizacion={!!idCotizacion}
                  sinOrigen={!!idCotizacion} />
                <span className={ROTULO_AZULEJO}>pago</span>
              </div>
              <div className={`${AZULEJO} order-4 col-span-2 sm:col-span-1`}>
                {/* Se lee: se marca en la línea de arriba (2026-11-24). */}
                <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full
                                  border-2 px-2.5 py-0.5 text-[14px] font-bold ${
                  r.asistencia === VINO.si ? 'border-verde-fuerte/60 bg-verde/10 text-verde-texto'
                  : r.asistencia === VINO.no ? 'border-rojo-fuerte/60 bg-rojo/10 text-rojo-texto'
                  : 'border-hueso/25 text-hueso/70'}`}>
                  {r.asistencia === VINO.si ? '✓ Vino'
                    : r.asistencia === VINO.no ? '✕ No vino' : '○ Sin marcar'}
                </span>
                <span className={ROTULO_AZULEJO}>asistencia</span>
              </div>
            </div>

            {/* **Lo acordado y lo que pasó, lado a lado** (2026-11-24,
                lo pidió el cliente: *"al lado de la información que
                viene desde la cotización, agregar el mismo campo, pero
                para ingresar la realidad… el total de Fudo, pagó
                diferencia por transferencia, efectivo o tarjeta"*): en
                el computador, cómo ingresarla en Fudo a la izquierda y
                la mesa —el valor final y cómo pagó lo que faltaba— a la
                derecha. En el celular, una debajo de la otra. Son las
                mismas piezas de la Recepción. */}
            {(() => {
              const conMesa = ocupaLugar(r) && r.asistencia !== ASISTENCIA.noVino
                && (puedeMesa || puedeAsignarMesa || r.valorFinal != null || cuantosAgregados(r.agregados) > 0);
              if (!ocupaLugar(r)) return null;
              const pagos = bloquePagos(r, !!idCotizacion, !conMesa);
              /* **⚠ Ojo** (2026-12-04): lo cambiado va arriba, a todo el ancho,
                 fuera de la grilla, así *En Fudo* y la mesa siguen lado a lado. */
              return (<>
                <CajaOjo cambios={r.textoCambiado ?? []} />
                <div className={conMesa ? 'space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-3 lg:space-y-0'
                  : pagos ? 'space-y-3' : ''}>
                  {/* **Los pagos van bajo *En Fudo*** (2026-12-02): en el
                      computador, en la columna de la izquierda, al lado de la
                      mesa, en vez de una fila más a todo el ancho. */}
                  {conMesa && pagos ? (
                    <div className="space-y-3"><IngresoFudo ingreso={r.ingreso} />{pagos}</div>
                  ) : (<><IngresoFudo ingreso={r.ingreso} />{pagos}</>)}
                  {conMesa && (
                    <MesaReserva enGrupo={enGrupo} r={r} fecha={fecha} reservadas={personasEfectivas(r)} opciones={opcionesDe(r)} preciosLista={preciosDelLocal} editable={puedeMesa} diaMismo={infoDia.llego} mesaEditable={puedeMesa || puedeAsignarMesa} onGuardado={() => void cargar()} acordado={r.ingreso?.acordado}
                      cobrar={puede(rol as Rol, 'caja')} revisado={!!r.cobroLocal && partesMarca(r.pagoRevisado)?.firma === firmaPago(r)}
                      confirmaFudo={puede(rol as Rol, 'equipo')} ventasDeOtras={ventasDeOtras} />
                  )}
                </div>
              </>);
            })()}

            {/* **La rectificación del día** (2026-11-12): qué cambió,
                quién, cuándo y por qué; el descuento por aprobar con
                sus dos botones para quien puede aprobar. */}
            {estaRectificada(r) && (
              <div className={`rounded-xl border-2 p-3 ${porAprobar(r)
                ? 'border-ambar-fuerte/60 bg-ambar/10' : 'border-cielo-fuerte/50 bg-cielo/5'}`}>
                <p className="text-[15px] font-bold">
                  {esDescuentoDeReserva(r)
                    ? <>🏷 Descuento −{r.descuento}% · {motivoDeDescuento(r)}{(() => {
                        // Si además llegó otra gente u otro menú, se dice al lado.
                        const otros = resumenRectificacion(r).split(' · ')
                          .filter((x) => !x.startsWith('−') && x !== 'sin cambios de números');
                        return otros.length ? <> · {otros.join(' · ')}</> : null;
                      })()}</>
                    : <>✎ Rectificada · {resumenRectificacion(r)}</>}
                </p>
                <p className="mt-0.5 text-[14px] text-hueso/80">{r.rectificacion}</p>
                {menuEfectivo(r) !== r.menu && (
                  <p className="text-[13px] text-hueso/65">Reservó: {r.menu}</p>
                )}
                {porAprobar(r) && (
                  <p className="mt-1 text-[14px] font-semibold text-ambar-texto">
                    ⏳ El descuento de {r.descuento}% está por aprobar: en Fudo no se ingresa todavía.
                  </p>
                )}
                {!porAprobar(r) && r.aprobacion && (
                  <p className={`mt-1 text-[13px] font-semibold ${rechazado(r) ? 'text-rojo-texto' : 'text-verde-texto'}`}>
                    {rechazado(r) ? '✕' : '✓'} Descuento {r.aprobacion}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  {porAprobar(r) && puedeAprobarDescuentos && (
                    <>
                      <button type="button" className="boton min-h-[44px] !border-verde-fuerte bg-verde/10 font-bold text-verde-texto"
                        onClick={() => void aprobarDescuento(r, true)}>✓ Aprobar {r.descuento}%</button>
                      <button type="button" className="boton min-h-[44px] !border-rojo-fuerte/60 text-rojo-texto"
                        onClick={() => void aprobarDescuento(r, false)}>✕ Rechazar</button>
                    </>
                  )}
                  {/* Un descuento de la reserva se quita en ✎ Editar, donde el monto se vuelve a calcular. */}
                  {!esDescuentoDeReserva(r) && (puedeAprobarDescuentos || esSuya(usuario, String(r.rectificacion).split(' · ')[1] ?? '')) && (
                    <button type="button" className="boton min-h-[44px]" onClick={() => void deshacerRectificacion(r)}>
                      Deshacer la rectificación
                    </button>
                  )}
                </div>
              </div>
            )}
            {repetida && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-ambar/60 bg-ambar/10 px-3 py-2">
                <p className="min-w-[14rem] flex-1 text-[14px] font-semibold text-ambar-texto">
                  ⚠ Este pedido está {r.duplicadas} veces en la planilla. El panel lo cuenta una sola vez.
                </p>
                {/* **Se limpia desde acá** (2026-11-25): la reserva queda, con
                    todo lo que se le anotó; se va la copia. */}
                {puede(rol as Rol, 'reservas') && (
                  <button type="button" onClick={() => void limpiarRepetida(r)}
                    className="boton min-h-[40px] !border-ambar-fuerte/70 font-semibold text-ambar-texto">
                    🧹 Limpiar la fila de más
                  </button>
                )}
              </div>
            )}

            {/* **El contacto son botones**: llamar, WhatsApp y correo,
                con el dato a la vista. Es lo que se hace con él. */}
            {/* **Un contacto tapado no se ofrece** (2026-11-13,
                `privacidad.ts`): el servidor lo mandó como
                `···· 5678`, así que no hay a quién llamar ni
                escribir. Se dice quién lo tiene. */}
            {r.contactoTapado && (
              <p className="flex items-center gap-1.5 rounded-lg border border-hueso/15 px-3 py-2 text-[14px] text-hueso/70">
                🔒 {r.telefono || 'Contacto reservado'} <AyudaCorta tema="contactoTapado" />
              </p>
            )}
            {!r.contactoTapado && (r.telefono || r.email) && (
              <div className="flex flex-wrap gap-2">
                {r.telefono && (
                  <a href={`tel:${String(r.telefono).replace(/\s+/g, '')}`} className="tecla boton min-h-[44px]">
                    📞 {r.telefono}
                  </a>
                )}
                {/* **Al tiro y firmado** (2026-11-13): el chat se abre
                    directo, con *Hola Camila, te escribe Tomás de …
                    por tu reserva del …* ya escrito. */}
                <BotonWhatsApp enlace={enlaceWhatsApp(r.telefono,
                  mensajeDeReserva(r.nombre, usuario, empresa, enPalabras(r.fecha)))} />
                {r.email && (
                  <a href={`mailto:${r.email}`} className="tecla boton min-h-[44px] max-w-full truncate">
                    ✉ {r.email}
                  </a>
                )}
              </div>
            )}

            {/* **El pie: de quién es y qué se hace con ella.** A la
                izquierda quién la vendió o la anotó (2026-11-12, lo
                pidió el cliente: el encargado tiene que saber con
                quién hablar); a la derecha, la acción. La reserva de
                otro se ve y no se toca: en vez de botones apagados va
                a quién pedírselo. */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hueso/10 pt-3">
              <span className="text-[14px] text-hueso/75">
                {idCotizacion ? (
                  <>🤝 Vendió <strong className="text-hueso">
                    {origen.vendedor[r.id] || deCotizacion?.creadoPor || 'sin vendedor'}</strong></>
                ) : r.anotadaPor ? (
                  <>✍ Anotó <strong className="text-hueso">{r.anotadaPor}</strong></>
                ) : /^\d+$/.test(r.id) ? <>🛒 Compró en Shopify</> : <>✍ Anotada a mano</>}
                {cuandoSeReservo(r.creada) && <span className="text-hueso/70"> · {cuandoSeReservo(r.creada)}</span>}
              </span>
              <div className={`flex flex-wrap justify-end gap-2 ${
                idCotizacion && !puede(rol as Rol, 'presupuestos') ? 'max-sm:w-full' : ''}`}>
                {!libera && !diaCerrado && mesaEnLinea && (
                  <BotonUnir r={r} delDia={delDia.filter(ocupaLugar)} unida={enGrupo} onGuardado={() => void cargar()} />
                )}
                {idCotizacion && puede(rol as Rol, 'presupuestos') ? (
                  // Al Envío: los cobros de una ganada (2026-11-26, `lib/pasos.ts`).
                  <a href={linkACotizacion(idCotizacion, PASO.envio)}
                    className="tecla boton boton-relleno min-h-[44px] whitespace-nowrap">
                    Abrir la cotización N° {folio} →
                  </a>
                ) : idCotizacion ? (
                  // **Quien no entra a Cotizaciones ve el documento** (2026-12-08,
                  // lo pidió el cliente: la encargada de turno *"poder revisar
                  // qué se acordó dentro"*; `verCotizacion`). Antes le salía
                  // *Abrir la cotización*, que la mandaba a *Esta parte no es
                  // tuya*. Sin el permiso (la anfitriona), nada.
                  // En el celular, los dos en una fila, repartidos, con la palabra corta.
                  documentoDe[r.id] ? (
                    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
                      <a href={`/presupuesto/${documentoDe[r.id]}`} target="_blank" rel="noopener noreferrer"
                        aria-label={`Ver la cotización N° ${folio}`}
                        className="tecla boton min-h-[44px] whitespace-nowrap">
                        👁 <span className="sm:hidden">Cotización</span><span className="max-sm:hidden">Ver la cotización N° {folio}</span>
                      </a>
                      <a href={`/contrato/${documentoDe[r.id]}`} target="_blank" rel="noopener noreferrer"
                        aria-label="Ver el contrato"
                        className="tecla boton min-h-[44px] whitespace-nowrap">
                        📝 <span className="sm:hidden">Contrato</span><span className="max-sm:hidden">Ver el contrato</span>
                      </a>
                    </div>
                  ) : null
                ) : mia && r.liberada ? (
                  // Se cayó por cupo: lo que queda es avisarle.
                  <AvisarCaida r={r} />
                ) : editaEsta ? (
                  <>
                    {/* **✕ Se cayó…, y Borrar solo para el administrador**
                        (2026-11-25, lo decidió el cliente: *"deja borrar
                        para el administrador, por el caso que se ingresó
                        dos veces por error"*). Borrar, solo en una anotada a
                        mano: una de Shopify volvería sola. */}
                    {!mia ? null : ocupaLugar(r) ? (
                      <button type="button" onClick={() => setCayendo(r)}
                        disabled={diaCerrado && !puedeCorregir}
                        className="boton min-h-[44px] !border-2 !border-rojo-fuerte/70 font-semibold text-rojo-texto">
                        ✕ Se cayó…
                      </button>
                    ) : (r.cayo || (esManual(r.id) && liberaCupo(r.estadoPago))) ? (
                      <button type="button" onClick={() => void volverAPoner(r)}
                        disabled={diaCerrado && !puedeCorregir}
                        className="boton min-h-[44px] !border-2">
                        ↺ No, sí viene
                      </button>
                    ) : null}
                    {!diaCerrado && ofreceEliminar(r, { rol, usuario }, hoy(), !!idCotizacion) && (
                      <BotonEliminar r={r} plata={conPlata(r)} onListo={() => { setReservaAbierta(''); void cargar(); }} />
                    )}
                    {rol === 'admin' && esManual(r.id) && (
                      <button onClick={() => borrar(r)}
                        disabled={diaCerrado && !puedeCorregir}
                        className="boton min-h-[44px] hover:border-rojo-fuerte hover:text-rojo-texto">
                        Borrar
                      </button>
                    )}
                    <button onClick={() => { setCreando(false);
                        if (rol === 'anfitrion' && !esManual(r.id)) setEditandoComprada(r); else setEditando(r); }}
                      disabled={diaCerrado && !puedeCorregir}
                      className="boton boton-relleno min-h-[44px]">✎ Editar</button>
                  </>
                ) : !puedeRectificar ? (
                  <span className="text-[14px] text-hueso/65">
                    {!conReservas ? '' : 'No la anotaste tú: pídeselo a quien la anotó.'}
                  </span>
                ) : null}
                {/* **Rectificar** (2026-11-12): cualquier reserva, desde el
                    lunes de su semana a la 01:00 (2026-12-05; antes, desde la
                    apertura del día). Antes, la de otro la cambia quien la anotó. */}
                {puedeRectificar && ocupaLugar(r) && (
                  infoDia.abierto && (!diaCerrado || puedeCorregir) ? (
                    <button type="button" onClick={() => setRectificando(r)}
                      className={`boton min-h-[44px] ${!mia && !idCotizacion ? 'boton-relleno' : '!border-oro text-oro'}`}>
                      ✎ {estaRectificada(r) ? 'Rectificar de nuevo' : 'Rectificar'}
                    </button>
                  ) : !mia && !idCotizacion ? (
                    <span className="text-[14px] text-hueso/70">
                      Se rectifica desde el <strong>lunes de su semana</strong>.
                      Antes la cambia quien la anotó.
                    </span>
                  ) : null
                )}
              </div>
            </div>
          </div>
        )}
      </li>
    );
  };

  // **Los grupos de *Qué preparar* y *Cómo viene el pago***, una sola vez:
  // se dibujan en el botón plegable del celular y en el recuadro fijo del
  // computador (2026-12-06).
  const gruposPreparar = (
    <>
      {menus.length > 0 && (
        <span className="block lg:flex lg:flex-col" style={{ flexGrow: menus.length }}>
          <Rotulo className="!mt-0 lg:whitespace-nowrap">Qué preparar</Rotulo>
          <span className="mt-1.5 flex flex-wrap gap-2 lg:flex-1 lg:flex-nowrap lg:gap-1.5">
            {menus.map(({ menu, cantidad }) => (
              <Azulejo estira key={menu} n={cantidad} titulo={menu} />
            ))}
          </span>
        </span>
      )}

      {/* La segunda fila, en la misma forma: cuánta gente ya pagó y a cuánta
          hay que cobrarle. Es la otra pregunta del mesón, y hasta ahora había
          que leerla fila por fila en la tabla. */}
      {cuentan.length > 0 && (
        <span className="block lg:flex lg:flex-col"
          style={{ flexGrow: 2 + (abonadas.length > 0 ? 1 : 0) + (liberadas.length > 0 ? 1 : 0) }}>
          <Rotulo className="!mt-4 lg:!mt-0 lg:whitespace-nowrap">Cómo viene el pago</Rotulo>
          <span className="mt-1.5 flex flex-wrap gap-2 lg:flex-1 lg:flex-nowrap lg:gap-1.5">
            <Azulejo estira n={gente(pagadas)} titulo="Pagadas" nota={cuantas(pagadas)}
              color="text-verde-texto" borde="border-verde/40" />
            {abonadas.length > 0 && (
              <Azulejo estira n={gente(abonadas)} titulo="Abonadas" nota={`${cuantas(abonadas)} · falta el resto`}
                color="text-verde-texto" borde="border-verde/40 border-dashed" />
            )}
            <Azulejo estira n={gente(sinPagar)} titulo="Sin pagar" nota={cuantas(sinPagar)}
              color="text-ambar-texto" borde="border-ambar/40" />
            {liberadas.length > 0 && (
              <Azulejo estira n={gente(liberadas)} titulo="Ya no vienen"
                nota={`${cuantas(liberadas)} · liberaron su lugar`}
                color="text-rojo-texto" borde="border-rojo/30" />
            )}
          </span>
        </span>
      )}
    </>
  );

  return (
    <FirmaWhatsApp value={{ quien: usuario, empresa }}>
      {/* **En el computador, el encabezado del día es un solo campo**
          (2026-11-21, lo pidió el cliente con una foto de su notebook: *"se
          gasta un montón de espacio… esto puede ser una fila en el
          computador, un campo bien organizado con el botón actualizar"*).
          A la izquierda, el día: volver, la fecha, el tiempo, cuántas
          reservas y *Al día* con su botón. A la derecha, *Qué preparar* y
          *Cómo viene el pago*, lado a lado. Eran seis filas apiladas con
          media pantalla libre al lado; ahora es una. En el celular sigue una
          cosa debajo de la otra, en el orden de siempre: todo va con `lg:`.

          **Todo en una línea, siempre que quepa** (2026-11-21, lo pidió el
          cliente con otra foto: *"todo puedes dejarlo en una línea, solo
          tienes que achicar todo un poco"*). Con tres azulejos por lado y
          *Ya no vienen*, *Cómo viene el pago* bajaba a una segunda fila por
          veinte pixeles. Ahora todo es un poco más chico —el título, los
          azulejos, las separaciones— y, sobre todo, **las dos filas de
          azulejos se angostan antes de bajar**: van sin `flex-wrap`, así que
          si falta ancho se dobla la nota de un azulejo en vez de mandar una
          fila entera abajo. Solo si ni así cabe —muchísimos menús— el bloque
          de azulejos pasa completo debajo del día, que es lo que hace el
          `flex-wrap` de esta caja con el ancho mínimo de ese bloque. */}
      <div className={`${marcoGrupo('cielo')} p-3 lg:flex lg:flex-wrap lg:items-start lg:gap-x-4 lg:gap-y-3`}>
        {/* El día. En el computador es una grilla: la fecha arriba; debajo,
            el tiempo y las reservas en una línea; al pie, *Al día*. */}
        <div className="lg:grid lg:shrink-0 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-x-3 lg:gap-y-1.5">
          <div className="lg:col-span-2 lg:flex lg:items-center lg:gap-2">
            {/* **Volver con presencia** (2026-11-22, lo pidió el cliente: *"el
                botón calendario le falta un poco de presencia"*): es lo que más
                se aprieta en esta página, así que va en 44px, con borde de 2px
                y letra de 15px en negrita. Sigue sin relleno: el único dorado
                de la pantalla es *Agregar reserva*. */}
            {/* **Con el marco de la vista** (2026-12-01, lo pidió el cliente con una
                foto: *"lo mismo aún con los botones orientadores como
                calendario"*): `BOTON_VISTA`, el de *← Volver* de Cotizaciones y
                Estadísticas. Es por donde se sale de esta página. */}
            <a href={volver.href} className={`tecla ${BOTON_VISTA} !px-4`} data-volver>
              {volver.texto}
            </a>
            <h1 className="mt-3 text-xl font-bold uppercase tracking-wide lg:mt-0 lg:text-lg">
              {enPalabras(fecha)}<Ayuda tema="dia" />
            </h1>
          </div>
          <Clima c={pronostico.get(fecha)} grande />
          <BarraAlDia {...alDia} className="mb-4 lg:order-last lg:col-span-2 lg:mb-0" />
          <p className="text-[15px] text-hueso/70">
            {visibles.length} reserva{visibles.length === 1 ? '' : 's'} · {personas} personas
            {noShows > 0 && (
              <span className="text-rojo-texto"> · {noShows} no {noShows === 1 ? 'llegó' : 'llegaron'}</span>
            )}
          </p>
        </div>

      {/* **Los avisos de la recepción, arriba de todo** (2026-11-13, lo pidió
          el cliente: *"guiar más al usuario"*). Rojo suave —ámbar ya es
          *falta cobrar*—, con el nombre de cada reserva: apretarlo baja a
          ella y la abre. Desaparece al resolver el último. */}
      {conAviso.length > 0 && (
        <div role="status" className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border-2 border-rojo-fuerte/50
                                      bg-rojo/[0.08] px-3 py-2 lg:order-first lg:mt-0 lg:basis-full">
          <span className="text-[15px] font-bold text-rojo-texto">
            📣 {conAviso.length === 1 ? '1 aviso' : `${conAviso.length} avisos`} de la recepción por resolver:
          </span>
          {conAviso.map((r) => (
            <a key={r.fila} href={`#reserva-${r.fila}`}
              onClick={(e) => { e.preventDefault(); history.replaceState(null, '', `#reserva-${r.fila}`); irAReserva(r); }}
              className="tecla boton min-h-[40px] !border-rojo-fuerte/60 !text-[15px] !font-semibold text-rojo-texto">
              {r.nombre || 'Sin nombre'} ↓
            </a>
          ))}
        </div>
      )}

      {/* Lo que hay que preparar. Va arriba y GRANDE porque es el dato por el
          que se abre esta página el sábado en la mañana: no compite con el
          equipo ni con las actividades, que son cajas de una línea. */}
      {/* En el computador las dos filas de azulejos van lado a lado, dentro
          del campo del día: tienen la misma forma y sobra ancho. **Sin
          `min-w-0`, a propósito**: su ancho mínimo —los azulejos con sus
          notas dobladas— es lo que decide si cabe al lado del día o baja. */}
      {/* **El ancho que sobra se reparte entre los azulejos** (2026-11-21, lo
          pidió el cliente: *"más equitativo"*): cada grupo crece según
          cuántos azulejos tiene, y cada azulejo crece lo mismo (`estira`).
          Así la línea ocupa el campo entero, hasta el borde derecho, como
          las cajas de abajo. En el celular estos `flexGrow` no hacen nada:
          ahí el contenedor no es una fila. **Y las dos filas miden el mismo
          alto**: cada grupo es una columna y su fila de azulejos ocupa lo
          que queda, así un azulejo sin nota (*Tradiciones*) queda tan alto
          como uno con nota (*Pagadas · 3 reservas*). */}
      {/* **Qué preparar y cómo viene el pago: en el computador, siempre a la
          vista; en el celular, plegados** (2026-12-06). Se plegaron con el resto
          de la página (*"haz todo colapsable"*) y el cliente los devolvió en el
          computador con una foto: *"esa parte, quítale el plegable, no aporta"*;
          y después: *"en el celular puede quedar plegable"*. En el computador
          caben en una línea al lado del día y plegados decían lo mismo en otra
          forma; en el celular son media pantalla de azulejos. Por eso van dos
          veces: el botón que pliega, solo en el celular (`lg:hidden`), y el
          recuadro fijo, solo en el computador. Los grupos son los mismos
          (`gruposPreparar`). */}
      {(menus.length > 0 || cuentan.length > 0) && (<>
      <button type="button" aria-expanded={abierto('preparar')} data-plegar data-preparar
        onClick={() => abrirBloque('preparar', !abierto('preparar'))}
        className={`group mt-3 flex w-full items-start gap-3 text-left ${MARCO_PREPARAR}
                   transition-[background-color,transform] duration-150 [@media(hover:hover)]:hover:bg-cielo/[0.12] active:scale-[0.995]
                   lg:hidden`}>
      {abierto('preparar') ? (
        <span className="abrir-bloque block flex-1">{gruposPreparar}</span>
      ) : (
        /* Plegado: los mismos números, en dos líneas. */
        <span className="block min-w-0 flex-1 space-y-1.5 text-[15px]" data-resumen-preparar>
          {menus.length > 0 && (
            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className={`${TITULO_GRUPO} whitespace-nowrap`}>Qué preparar</span>
              <EnUnaLinea partes={menus.map(({ menu, cantidad }) => (
                <span key={menu}><b className="text-[17px] tabular-nums text-oro">{cantidad}</b> {menu}</span>
              ))} />
            </span>
          )}
          {cuentan.length > 0 && (
            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className={`${TITULO_GRUPO} whitespace-nowrap`}>Cómo viene el pago</span>
              <EnUnaLinea partes={[
                <span key="p"><b className="text-[17px] tabular-nums text-verde-texto">{gente(pagadas)}</b> pagadas</span>,
                abonadas.length > 0 && <span key="a"><b className="text-[17px] tabular-nums text-verde-texto">{gente(abonadas)}</b> abonadas</span>,
                <span key="s"><b className="text-[17px] tabular-nums text-ambar-texto">{gente(sinPagar)}</b> sin pagar</span>,
                liberadas.length > 0 && <span key="l"><b className="text-[17px] tabular-nums text-rojo-texto">{gente(liberadas)}</b> ya no vienen</span>
              ]} />
            </span>
          )}
        </span>
      )}
        <TeclaPlegar abierto={abierto('preparar')} className="self-center" />
      </button>
      <div data-preparar className={`hidden ${MARCO_PREPARAR} lg:flex lg:flex-1 lg:self-stretch`}>
        <div className="lg:flex lg:flex-1 lg:flex-nowrap lg:gap-x-4">{gruposPreparar}</div>
      </div>
      </>)}
      </div>

      {/* **⚠ Ojo: condiciones especiales** (2026-12-04, lo pidió el cliente):
          justo bajo el encabezado del día, las reservas que traen algo distinto de lo
          de siempre: es lo primero que se ve, también en el celular. */}
      <AvisoOjo className="mt-3" hoy={hoy()}
        reservas={(todas ?? []).filter((r) => r.fecha === fecha && ocupaLugar(r) && !!r.textoCambiado?.length)
          .map((r) => ({ fecha: r.fecha, id: r.id, nombre: r.nombre, personas: Number(r.personas) || 0,
            mesa: String(r.numeroMesa ?? ''), cambios: r.textoCambiado ?? [] }))} />

      {/* **🧾 El día en Fudo** (2026-12-01): lo vendido y cobrado allá, y lo que
          no calza con las reservas. Para quien planifica el equipo (el
          encargado de turno hacia arriba); se carga solo en un día abierto
          que ya llegó, que es el que hay que cerrar. */}
      {conEquipo && fecha <= hoy() && todas && (
        <FudoDelDia fecha={fecha} cargarSolo={!!equipo && !diaCerrado} version={delDia.length} />
      )}

      {/* **Las mesas** (2026-11-17, lo pidió el cliente): el valor final de
          cada mesa y la gente que se sumó, para que la gerencia lo compare
          con Fudo. Es un registro: no se marca nada. Aparece cuando hay algo
          anotado. */}
      {verMesas && (() => {
        const delDiaQueOcupan = delDia.filter(ocupaLugar);
        const m = mesasDelDia(delDiaQueOcupan);
        if (!m.conValor && !m.agregadas) return null;
        // Las que tienen algo anotado y las que llegaron sin valor final:
        // esas son las que faltan.
        const conMesa = delDiaQueOcupan.filter((r) => r.valorFinal != null || cuantosAgregados(r.agregados) > 0
          || r.asistencia === ASISTENCIA.vino)
          .sort((a, b) => Number(a.valorFinal != null) - Number(b.valorFinal != null) || a.nombre.localeCompare(b.nombre, 'es'));
        return (
          <>
            <BloquePlegable tono="verde" icono="🍽" titulo="Las mesas" className="mt-3"
              abierto={abierto('mesas')} onCambio={(v) => abrirBloque('mesas', v)}
              resumen={<EnUnaLinea partes={[
                <span key="v"><b className="tabular-nums">{pesosCL(m.total)}</b> de valor final</span>,
                <span key="c">{m.conValor} {m.conValor === 1 ? 'mesa anotada' : 'mesas anotadas'}</span>,
                m.sinValor > 0 && <Pendiente key="f">faltan {m.sinValor}</Pendiente>,
                m.agregadas > 0 && <span key="a">{m.agregadas} se sumaron</span>
              ]} />}>
              <div className="px-3 py-2">
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Azulejo n={pesosCL(m.total)} titulo="Valor final de las mesas"
                nota={`${m.conValor} ${m.conValor === 1 ? 'mesa anotada' : 'mesas anotadas'}${m.sinValor ? ` · faltan ${m.sinValor}` : ''}`}
                color="text-hueso" borde={m.sinValor ? 'border-ambar/40' : undefined} />
              {/* **Lo cobrado en el local** (2026-11-23, `cobroLocal.ts`): el
                  efectivo, que entró a la caja chica, y lo demás en la nota. */}
              {(() => {
                const cobrado = delDiaQueOcupan.flatMap((r) => leerCobroLocal(r.cobroLocal));
                if (!cobrado.length) return null;
                const de = (medio: string) => cobrado.filter((p) => p.medio === medio).reduce((s, p) => s + p.monto, 0);
                const otros = [['Transferencia', de('Transferencia')], ['Tarjeta', de('Tarjeta')]]
                  .filter(([, n]) => Number(n) > 0).map(([t, n]) => `${String(t).toLowerCase()} ${pesosCL(Number(n))}`);
                return (
                  <Azulejo n={pesosCL(de('Efectivo'))} titulo="Efectivo del día"
                    nota={['a la caja chica', ...otros].join(' · ')} color="text-verde-texto" borde="border-verde/40" />
                );
              })()}
              {m.agregadas > 0 && (
                <Azulejo n={m.agregadas} titulo="Se sumaron a las mesas"
                  nota={m.aLaCarta ? `${m.aLaCarta} a la carta` : 'todos con menú'}
                  color="text-cielo-texto" borde="border-cielo/40" />
              )}
            </div>
            <details className="mt-2 rounded-xl border border-hueso/15 bg-panel">
              <summary className="tecla flex min-h-[44px] cursor-pointer items-center px-3 text-[15px] font-semibold">
                Ver mesa por mesa ({conMesa.length})
              </summary>
              <ul className="divide-y divide-hueso/10 border-t border-hueso/10">
                {conMesa.map((r) => {
                  const marca = partesMarcaMesa(r.mesaCerrada);
                  return (
                    <li key={r.fila} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3 py-2 text-[15px]">
                      <span className="min-w-[10rem] flex-1 font-semibold">{r.nombre || 'Sin nombre'}</span>
                      <span className="text-hueso/75">{personasEnLaMesa(r)} pers.{cuantosAgregados(r.agregados) > 0
                        ? ` · ${resumenAgregados(r.agregados)}` : ''}</span>
                      <span className={`font-bold tabular-nums ${r.valorFinal != null ? '' : 'text-ambar-texto'}`}>
                        {r.valorFinal != null ? `🧾 ${pesosCL(r.valorFinal)}` : 'sin valor final'}
                      </span>
                      {r.cobroLocal && <span className="font-semibold text-verde-texto">✓ {fraseCobro(leerCobroLocal(r.cobroLocal))}</span>}
                      {marca && <span className="basis-full text-[13px] text-hueso/60">lo anotó {marca.quien} · {marca.cuando}</span>}
                    </li>
                  );
                })}
              </ul>
            </details>
              </div>
            </BloquePlegable>
          </>
        );
      })()}

      {/* **El evento exclusivo** (2026-11-12): con el pedido de liberar el día
          aprobado, el plan para avisar y mover a cada reserva. Con el pedido
          esperando, solo una línea: lo decide la bandeja. */}
      {(() => {
        const excl = (cotizado?.presupuestos ?? []).filter((p) => p.fecha === fecha && esExclusivo(p.exclusivo) && !p.idReserva
          // Se cayó, o el día pasó: ya no hay nada que liberar (2026-12-23, `lib/vigenciaAvisos.ts`).
          && pedidoVigente(p, hoy()));
        const aprobada = excl.find((p) => exclusividadDe(p.exclusividad).estado === 'aprobada');
        const pedida = excl.find((p) => exclusividadDe(p.exclusividad).estado === 'pedida');
        return (
          <>
            {!aprobada && pedida && (
              <p className="mb-4 rounded-xl border-2 border-dashed border-morado-fuerte/60 bg-morado/[0.06] px-3 py-2 text-[15px]">
                🟣 <b>{exclusividadDe(pedida.exclusividad).quien}</b> pidió liberar este día para un evento exclusivo
                ({pedida.cliente || 'sin nombre'}). Espera la decisión del encargado de operaciones, el de pagos o la gerencia.
              </p>
            )}
            <BloqueLiberar fecha={fecha} reservas={delDia} cotizacion={aprobada} deCotizacion={deCotizacionIds}
              puedeAvisar={conDias} puedeDecidir={puede(rol as Rol, 'exclusividad')} puedePagar={puede(rol as Rol, 'pagar')}
              onCambio={() => void actualizarTodo()} />
          </>
        );
      })()}

      {cupoDia && cupoDia.sobrecupo > 0 && diaPorVenir(fecha, hoy()) && todas && (
        <BloqueSobrecupo dia={cupoDia} reservas={todas} capacidadMaxima={capacidadMaxima}
          rol={rol} usuario={usuario} conDias={conDias} conCupo={puede(rol as Rol, 'cupo')}
          deCotizacion={deCotizacionIds}
          onCambio={() => void cargar()} />
      )}

      {/* **Acá iba "$X por cobrar en el local", y se sacó el 2026-10-23**,
          igual que de la tarjeta del calendario y por el mismo motivo: en
          el local se paga otra cosa —una bebida más, un postre—, así que
          esa suma nunca iba a ser lo que hay que cobrar. Un total que no es
          el total no sirve para cuadrar la caja; lo que sí sirve es el monto
          de cada reserva, que sigue estando en su fila de la tabla.

          `faltaCobrar()` y los campos `porCobrar`/`sinMonto` de la ocupación
          siguen existiendo, con sus pruebas: lo que se sacó es mostrarlos
          sumados. */}

      {/* El equipo de este día. Va junto a lo que hay que preparar porque es
          la otra mitad de la misma pregunta: para esta gente, con quién.

          **Para quien no tiene el permiso del equipo, este bloque no
          existe** (2026-11-05, con el rol de vendedor). Dibujarlo igual
          dejaba un "Nadie asignado todavía" sobre un día que sí tiene
          equipo, que no es que falte: es que ese dato no es suyo. */}
      {conEquipo && (
      /* **La gente arriba, lo que se hace y lo que costó abajo** (2026-11-24,
         lo pidió el cliente con una foto: *"en esa vista puedes aprovechar un
         montón de espacio reorganizando"*). Los puestos iban en una columna
         angosta —nueve renglones con su equipo—, apretados por los botones de
         la derecha, y la fila de lo que costó el día quedaba con media
         pantalla vacía. Ahora, en el computador: *Equipo* con los puestos en
         tres columnas a todo el ancho, y al pie, en una fila, lo que costó, lo
         que falta, *Equipo y cuentas del día* y la propina. En el celular, el
         mismo orden apilado. */
      /* **Plegado, con lo que falta a la vista** (2026-12-06): cuántos, lo que
         costó, el puesto que falta y la propina. *✎ Editar* abre el
         planificador del día (antes *Equipo y cuentas del día*, adentro). */
      <BloquePlegable tono="morado" icono="👥" titulo="Equipo" className="mt-3"
        abierto={abierto('equipo')} onCambio={(v) => abrirBloque('equipo', v)}
        editar={{ onClick: () => setPlanificando('equipo'), disabled: !equipo,
          texto: turnosDelDia.length > 0 ? 'Editar equipo' : 'Planificar equipo' }}
        resumen={<EnUnaLinea partes={[
          conGente.length === 0
            ? <span key="n" className="text-hueso/65">Nadie asignado todavía</span>
            : <span key="n"><b className="tabular-nums">{conGente.reduce((n, l) => n + l.asignados.length, 0)}</b> en el equipo</span>,
          turnosDelDia.length > 0 && sinMarcar < turnosDelDia.length
            && <span key="c"><b className="tabular-nums text-oro">{enPesos(costo)}</b> · {vinieron} vinieron</span>,
          faltan > 0 && (
            <Pendiente key="f">{faltan === 1 ? 'Falta' : 'Faltan'} {faltan}: {textoFaltantes(faltantesDe(plan))}</Pendiente>
          ),
          turnosDelDia.length > 0 && (propina > 0
            ? <span key="p">propina <b className="tabular-nums">{enPesos(propina)}</b></span>
            : <Pendiente key="p">propina sin anotar</Pendiente>)
        ]} />}>
        <div className="px-3 py-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {conGente.length === 0 ? (
            <span className="text-sm text-hueso/55">Nadie asignado todavía.</span>
          ) : (
            /* Cada puesto no se parte entre dos columnas, y sus nombres se doblan adentro. */
            <ul className="w-full space-y-1 text-sm lg:w-auto lg:min-w-0 lg:flex-1 lg:columns-3 lg:gap-x-6 lg:space-y-0">
              {conGente.map((l) => (
                <li key={l.puesto} className="break-inside-avoid lg:pb-1">
                  <span className="text-hueso/50">{l.puesto}:</span>{' '}
                  {l.asignados.map((nombre, k) => {
                    const t = turnosDelDia.find((x) => x.trabajador === nombre);
                    return (
                      <span key={nombre}
                        className={t?.asistencia === VINO.no
                          ? 'text-hueso/35 line-through'
                          : t?.asistencia === VINO.si ? 'text-hueso' : 'text-hueso/85'}
                        title={t?.asistencia === VINO.si
                          ? `Vino · ${enPesos(pagoDe(t))}`
                          : t?.asistencia === VINO.no ? 'No llegó' : 'Sin marcar'}>
                        {nombre}{k < l.asignados.length - 1 ? ', ' : ''}
                      </span>
                    );
                  })}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] lg:border-t lg:border-hueso/10 lg:pt-2">
          {/* Lo que costó el día. Aparece solo cuando se pasó lista por
              alguien: antes de eso el total sería cero y se leería como "no
              se pagó nada", que es otra cosa que "todavía no se sabe". */}
          {turnosDelDia.length > 0 && sinMarcar < turnosDelDia.length && (
            <p className="w-full border-t border-hueso/10 pt-2 lg:w-auto lg:border-0 lg:pt-0">
              <strong className="text-base tabular-nums text-oro">{enPesos(costo)}</strong>
              <span className="text-hueso/65"> en el equipo de este día · </span>
              <span className="text-hueso/65">{vinieron} vinieron</span>
              {faltaron > 0 && (
                <span className="text-rojo-texto">
                  {' '}· {faltaron} {faltaron === 1 ? 'no llegó' : 'no llegaron'}
                </span>
              )}
              {sinMarcar > 0 && (
                <span className="text-ambar-texto"> · {sinMarcar} sin marcar</span>
              )}
            </p>
          )}
          <span className="hidden flex-1 lg:block" />
          {faltan > 0 && (
            <Pendiente>
              <span className="whitespace-nowrap">{faltan === 1 ? 'Falta' : 'Faltan'} {faltan}:</span>{' '}
              <PartesSinCortar texto={textoFaltantes(faltantesDe(plan))} separador=", " />
            </Pendiente>
          )}
          {/* El planificador del día se abre con *✎ Editar*, en la fila del
              título (2026-12-06, lo pidió el cliente: *"el rol correspondiente
              de editar info en este cuadro debe ver un botón editar"*). */}

          {/* La propina, a la vista desde que hay alguien asignado y no solo
              cuando ya se pasó lista: es el dato que se olvida, y a este día
              se llega tanto para cerrar el turno como para anotarla sola. Va
              aparte del costo, no sumada: esa plata no sale del negocio, pasa
              por él. */}
          {turnosDelDia.length > 0 && (
            <div className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 border-t border-hueso/10 pt-2
                            lg:w-auto lg:border-l lg:border-t-0 lg:pl-3 lg:pt-0">
              <span className="text-hueso/65">Propina del día:</span>
              {propina > 0 ? (
                <span>
                  <strong className="text-base tabular-nums text-hueso">{enPesos(propina)}</strong>
                  <span className="text-hueso/65">
                    , repartidos entre {reciben}{' '}
                    {reciben === 1 ? 'persona' : 'personas'}
                  </span>
                </span>
              ) : (
                /* "Sin anotar" en ámbar y con borde: es lo que falta hacer,
                   no un dato gris más. */
                <Pendiente>sin anotar</Pendiente>
              )}
              <span className="flex-1 lg:hidden" />
              <button onClick={() => setPlanificando('propina')} className={`${ACCION_BLOQUE} text-[14px]`}>
                {propina > 0 ? 'Editar propina' : 'Agregar propina'}
              </button>
            </div>
          )}
        </div>
        </div>
      </BloquePlegable>
      )}

      {/* Las actividades extras de este día: el jinete, la pintacaritas, el
          castillo. Bloque aparte del equipo y no una fila más adentro, por lo
          mismo que son una página aparte: no cobran jornada, no se les pasa
          lista con horas extra y no entran en el reparto de la propina.
          Juntarlas con el equipo acá obligaría a explicar en cada línea cuál
          de las dos cosas es.

          Está igual en la página del día porque es donde se cierra un día, y
          "¿cuánto costó este sábado?" no se contesta sin ellas.

          Y, como el equipo, **no existe para quien no tiene su permiso**. */}
      {conExtras && (
      <BloquePlegable tono="anil" icono="🎪" titulo="Actividades extras" className="mt-3"
        abierto={abierto('extras')} onCambio={(v) => abrirBloque('extras', v)}
        editar={{ onClick: () => setAgendando(true), disabled: !extras,
          texto: extrasHoy.length === 0 ? 'Agendar actividad' : 'Editar actividades' }}
        resumen={<EnUnaLinea partes={extrasHoy.length === 0
          ? [<span key="n" className="text-hueso/65">Ninguna este día</span>]
          : [
            ...Object.entries(extrasHoy.reduce<Record<string, number>>((m, e) => {
              const k = e.actividad || e.colaborador; m[k] = (m[k] ?? 0) + 1; return m;
            }, {})).map(([a, n]) => <span key={a}>{a}{n > 1 ? <b className="tabular-nums"> ×{n}</b> : null}</span>),
            extrasSinConfirmar > 0 && <Pendiente key="s">{extrasSinConfirmar} sin confirmar</Pendiente>,
            costoExtras > 0 && <b key="c" className="tabular-nums text-oro">{enPesos(costoExtras)}</b>
          ]} />}>
        <div className="px-3 py-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {extrasHoy.length === 0 ? (
            <span className="text-sm text-hueso/55">Ninguna este día.</span>
          ) : (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {extrasHoy.map((e) => (
                <li key={e.colaborador}>
                  <span className={e.estado === VINO.no
                    ? 'text-hueso/35 line-through'
                    : e.estado === VINO.si ? 'text-hueso' : 'text-hueso/85'}
                    title={e.estado === VINO.si
                      ? `Vino · ${enPesos(costoDeExtra(e))}`
                      : e.estado === VINO.no ? 'No llegó' : 'Sin confirmar'}>
                    {e.colaborador}
                  </span>
                  {e.actividad && (
                    <span className="text-hueso/50"> · {e.actividad}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <span className="flex-1" />
          {extrasSinConfirmar > 0 && (
            <Pendiente>{extrasSinConfirmar} sin confirmar</Pendiente>
          )}
          {/* Agendar y editar, con *✎ Editar* en la fila del título (2026-12-06). */}
        </div>

        {/* Igual que el equipo: el total aparece cuando alguien confirmó,
            porque antes de eso un cero se leería como "no costó nada" y lo
            que pasa es que todavía no se sabe. Va en su propia línea y no
            sumado al del equipo: son dos bolsillos y conviene que se vean
            separados. */}
        {costoExtras > 0 && (
          <p className="mt-2 border-t border-hueso/10 pt-2 text-[13px]">
            <strong className="text-base tabular-nums text-oro">{enPesos(costoExtras)}</strong>
            <span className="text-hueso/65"> en actividades de este día</span>
            {costo > 0 && (
              <span className="text-hueso/60">
                {' '}· con el equipo, {enPesos(costo + costoExtras)} en total
              </span>
            )}
          </p>
        )}
        </div>
      </BloquePlegable>
      )}

      {/* **Lo que el socio tiene vendido para este día** (2026-11-03). Va
          antes de lo cotizado porque acá sí hay algo que hacer: un ganado
          suyo es gente que viene y que el panel todavía no cuenta, y el
          botón lo pasa a reserva. Ver `EventosCRM.tsx`. */}
      <BloqueCRM e={delSocio}
                 onAnotar={conAnotar ? (ev) => { setEditando(null); setCreando(false);
                                     setAnotandoCRM(ev); } : undefined} />

      {/* **Lo cotizado para este día, en su propio bloque y en rosado**
          (2026-11-01). Va debajo del equipo y de las extras porque es lo
          único de esta pantalla que **todavía no es un hecho**: arriba está
          lo que hay que preparar y lo que cuesta; acá, lo que podría pasar.

          No se edita desde acá a propósito: el presupuesto se arma en
          `/presupuestos`, que es donde viven las líneas y los precios.
          Tenerlo en dos lugares sería tener dos formularios para lo mismo. */}
      {/* **Una línea chica que se abre** (2026-11-12, lo pidió el cliente:
          tomaba mucho protagonismo para algo que todavía no se decide). Y
          **las alternativas de un mismo cliente cuentan una sola vez**, con
          la de más gente —la misma regla de `posiblesPorDia()`—: tres
          alternativas de 12 personas son 12 posibles, no 36. */}
      {enCurso.filas.length > 0 && (() => {
        const filas = enCurso.filas;
        // **La ganada sale en la lista, pero no cuenta como en curso** (2026-12-16).
        const curso = filas.filter((f) => !f.ganada);
        const ganadas = filas.length - curso.length;
        const posibles = curso.reduce((n, f) => n + f.personas, 0);
        const clientes = new Set(curso.map((f) => f.cliente || f.id)).size;
        const exclusivas = filas.filter((f) => f.exclusivo).length;
        // **Un bloque más, plegado como los otros** (2026-12-06): la misma fila
        // del título que los demás, en rosado, el color de lo cotizado. Cada
        // cotización se abre en Cotizaciones (*Abrir*, en su fila).
        return (
          <BloquePlegable tono="rosa" icono="🤝" titulo="Cotizaciones" cuantos={filas.length} className="mt-3"
            abierto={abierto('cotizado')} onCambio={(v) => abrirBloque('cotizado', v)}
            resumen={<EnUnaLinea partes={[
              curso.length > 0 && <span key="e">{curso.length === 1 ? '1 en curso' : `${curso.length} en curso`}</span>,
              clientes > 1 && <span key="c">{clientes} clientes</span>,
              curso.length > 0 && <span key="p">hasta <b className="tabular-nums">{posibles}</b> personas, sin confirmar</span>,
              ganadas > 0 && <span key="g" className="font-semibold text-verde-texto">✓ {ganadas === 1 ? '1 ganada' : `${ganadas} ganadas`}</span>,
              exclusivas > 0 && <span key="x" className="font-semibold text-morado-texto">🟣 {exclusivas === 1 ? '1 exclusiva' : `${exclusivas} exclusivas`}</span>
            ]} />}>
            {/* La lista, con quién gestiona cada una y lo cotizado (2026-12-01):
                la misma pieza del calendario de Reservas. */}
            <div className="px-3 pb-3 pt-1">
              <CotizadoDelDia filas={filas} puedeAbrir={enCurso.abre} />
            </div>
          </BloquePlegable>
        );
      })()}

      {agendando && extras && (
        <ExtrasDialogo
          fecha={fecha}
          extras={extras.extras}
          colaboradores={extras.colaboradores}
          verSueldos={extras.verSueldos}
          cerrado={!!equipo && estaCerrado(equipo.cierres, fecha)}
          cierre={equipo ? cierreDe(equipo.cierres, fecha) : undefined}
          puedeCorregir={!!equipo?.puedeCorregir}
          onListo={() => { setAgendando(false); cargarExtras(); }}
          onCancelar={() => setAgendando(false)}
        />
      )}

      {planificando !== 'no' && equipo && (
        <EquipoDialogo
          fecha={fecha}
          personas={personasDelDia}
          // Sin el día en el calendario, o cerrado, y sin gente: preparación.
          preparacion={esPreparacion({ conEquipo: true,
            abierto: !!cupoDia && !cupoDia.bloqueada, personas: personasDelDia })}
          puestos={equipo.puestos}
          trabajadores={equipo.trabajadores}
          turnos={equipo.turnos}
          propinas={equipo.propinas}
          extras={extras?.extras ?? []}
          cerrado={estaCerrado(equipo.cierres, fecha)}
          cierre={cierreDe(equipo.cierres, fecha)}
          puedeCorregir={equipo.puedeCorregir}
          verSueldos={equipo.verSueldos}
          enfocarPropina={planificando === 'propina'}
          onListo={() => { setPlanificando('no'); cargarEquipo(); }}
          onCancelar={() => setPlanificando('no')}
        />
      )}

      {/* **Un día cerrado está en solo lectura** (2026-11-03), y lo dice
          arriba de la tabla. *Vino / No vino* de las reservas se corrige en
          `/turnos`, junto con el equipo y con un solo motivo; editar, borrar
          o anotar una reserva se puede acá, pidiendo el motivo, a quien
          puede corregir. */}
      {diaCerrado && (
        <p className="mt-6 rounded border border-verde/40 bg-verde/5 px-3 py-2 text-sm
                      text-hueso/80">
          <strong className="text-verde-texto">✓ Día cerrado</strong>
          {cierreDe(equipo!.cierres, fecha)?.quien &&
            <> por {cierreDe(equipo!.cierres, fecha)!.quien}</>}.{' '}
          {/* Qué se puede hacer y quién corrige, en su `?` (2026-11-21, regla *lo que explica va en su ?*). */}
          <AyudaCorta tema="diaCerrado" />
        </p>
      )}

      {/* **La bandeja de aprobaciones** (2026-11-12), la misma de la portada,
          con lo de este día: se aprueba ahí mismo. */}
      {/* Y para pagos, los pagos anotados a mano y los descuentos de este
          día que todavía no revisa (2026-11-13, `plata.ts`). */}
      {(puedeAprobarDescuentos || puede(rol as Rol, 'pagar')) && (
        <div className="mt-6 empty:hidden">
          <BandejaAprobaciones onCambio={() => void cargar()}
            pendientes={juntarPendientes(puedeAprobarDescuentos ? pendientesDeAprobar(porAprobarHoy) : [],
              puede(rol as Rol, 'pagar') ? pendientesDePago(delDia, deCotizacionIds) : [],
              puede(rol as Rol, 'pagar') ? pendientesDeDescuentoVisto(delDia) : [])}
            verReserva={(p) => { setFiltro('todas'); setSoloMias(false); setDeDonde('');
              const r = 'fila' in p && delDia.find((x) => x.fila === p.fila); if (r) setReservaAbierta(r.id); }} />
        </div>
      )}

      {/* **Reservas del día, un bloque más que se pliega** (2026-12-06, lo pidió
          el cliente: *"haz todo colapsable"*). En celeste —el dorado es de los
          botones—, con lo importante en la fila del título: cuántas, cuánta
          gente y cuánta sin pagar. **Agregar reserva no se pliega**: va en la
          misma fila y se aprieta también con el bloque cerrado. Un link a una
          reserva (`?de=`, `#reserva-…`, un aviso de arriba) lo abre solo. */}
      <BloquePlegable tono="cielo" icono="📋" titulo="Reservas del día" cuantos={enPie.length} className="mt-3" pie
        abierto={abierto('reservas')} onCambio={(v) => abrirBloque('reservas', v)}
        resumen={delDia.length === 0 ? 'Ninguna todavía' : <EnUnaLinea partes={[
          <span key="g"><b className="tabular-nums">{gente(cuentan)}</b> personas</span>,
          gente(pagadas) > 0 && <span key="p"><b className="tabular-nums text-verde-texto">{gente(pagadas)}</b> pagadas</span>,
          abonadas.length > 0 && <span key="a"><b className="tabular-nums text-verde-texto">{gente(abonadas)}</b> abonadas</span>,
          sinPagar.length > 0 && <Pendiente key="s">{gente(sinPagar)} sin pagar</Pendiente>,
          caidas.length > 0 && <span key="c" className="text-hueso/70">{caidas.length} se {caidas.length === 1 ? 'cayó' : 'cayeron'}</span>
        ]} />}
        accion={conAnotar ? (
          <button onClick={() => { setEditando(null); setCreando(true); }}
            disabled={diaCerrado && !puedeCorregir}
            className="boton boton-relleno !min-h-[48px] !px-5 !text-[16px] !font-bold lg:!min-h-[44px]">
            Agregar reserva
          </button>
        ) : conReservas && conPresupuestos && (
          // El vendedor cotiza este día; la reserva nace al ganarla.
          <a href={`/presupuestos?cotizar=${fecha}`} className="tecla boton boton-relleno !min-h-[48px] lg:!min-h-[44px]">
            + Cotizar este día
          </a>
        )}>
        {/* En el celular, casi sin margen: los filtros de a cuatro y de a tres
            necesitan todo el ancho (con el margen de 12px, *Abonadas* y
            *🤝 Cotización* se salían de su botón). */}
        <div className="px-0.5 pb-2 pt-2 lg:px-3 lg:pt-3">
      {/* El filtro: **el elegido va pintado**, no solo con el borde de otro
          color, así se reconoce sin distinguir el dorado del gris. No va
          relleno entero a propósito: el único relleno de esta pantalla es
          *Agregar reserva*, y dos rellenos es no tener ninguno. */}
      {/* **En el celular, cada nivel en su lugar** (2026-12-03, regla del
          cliente): los filtros juntos en su marco (`MarcoVer`), cada fila con
          su nombre y repartiendo el ancho; *Excel*, que casi no se usa,
          chico al final. *Agregar reserva* va en la fila del título. */}
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
        <MarcoVer titulo="Filtrar" className="max-lg:border-2 max-lg:p-1.5">
          <span className="px-1 text-[13px] text-hueso/70 lg:hidden">Pago</span>
          <div className="grid grid-cols-4 gap-1.5 lg:contents">
            {(['todas','pagadas','abonadas','sinPagar'] as Filtro[]).map((f) => (
              <button key={f} onClick={() => setFiltro(f)}
                aria-pressed={filtro === f}
                className={`boton letra-angosta !px-1 rounded-full lg:!px-3 ${filtro === f
                  ? '!border-oro !bg-oro/25 font-semibold !text-oro' : ''}`}>
                {{ todas: 'Todas', pagadas: 'Pagadas', abonadas: 'Abonadas', sinPagar: 'Sin pagar' }[f]}
              </button>
            ))}
          </div>
          {/* **Mías** (2026-11-12, lo pidió el cliente): de un toque, solo las
              que anotó o vendió esta cuenta. Se suma al filtro del pago. */}
          <div className="flex flex-col [&>button]:w-full lg:contents lg:[&>button]:w-auto">
            <BotonMias cuantas={cuantasMias} elegido={soloMias} onClick={() => setSoloMias((v) => !v)} />
          </div>
          <span className="px-1 text-[13px] text-hueso/70 lg:hidden">De dónde viene</span>
          {/* **De dónde viene** (2026-11-23): los mismos nombres de Estadísticas
              (`QUE_RESERVAS`). Como *Mías*, se aprieta para filtrar y otra vez
              para soltar, con cuántas hay; el que no tiene ninguna, apagado. */}
          <FiltroOrigen className="lg:border-l-2 lg:border-hueso/15 lg:pl-2"
            cuentas={Object.fromEntries((['shopify', 'mano', 'cotizacion'] as const).map((k) => [k, delDia.filter((r) => dondeViene(r) === k).length]))}
            elegido={deDonde} onElegir={setDeDonde} />
        </MarcoVer>
        <span className="hidden flex-1 lg:block" />
        {/* *Excel*, de 44px como los demás botones de la página
            (2026-12-01); en el celular, a todo el ancho y al final. */}
        <BotonExcel rol={rol} pantalla="Reservas del día" cuando={fecha} filtros={`filtro: ${filtro || 'todas'}${deDonde ? ` · origen: ${deDonde}` : ''}`}
          className="max-lg:w-full self-start lg:!px-4 lg:!text-[15px]"
          tabla={() => tablaReservas(visibles, 'Reservas')} />
      </div>

      {visibles.length === 0 ? (
        <p className="mt-8 text-hueso/50">No hay reservas para este filtro.</p>
      ) : (
        <>
        {/* **Cada reserva es una línea que se abre** (2026-11-12, lo pidió el
           cliente): cerrada dice solo quién es, su número y cuánta gente;
           apretándola aparece todo lo demás —contacto, menú, pago, Fudo,
           asistencia y lo que se hace con ella—. Una abierta a la vez, igual
           que las fichas de `/equipo` y las líneas del informe. Reemplaza a
           la tabla de siete columnas, que en un teléfono había que correr de
           lado. Lo que no puede quedar escondido —un aviso de la recepción,
           un pedido repetido— lleva su marca también en la línea cerrada. */}
        {enPie.length > 0 ? (
          <ul className={`mt-5 ${LISTA_TARJETAS}`} data-columnas="reservas del día">
            {/* **Las unidas, en una sola tarjeta** (2026-12-26). Con un filtro
                puesto sale el grupo entero si calza una. */}
            {enTarjetas(enPie, delDia.filter(ocupaLugar)).map((g) => {
              if (g.length < 2) return tarjetaDeReserva(g[0]);
              const abierto = unidasAbiertas === g[0].id || g.some((x) => x.id === reservaAbierta);
              return (
                <GrupoUnido key={g[0].fila} enLinea rs={g} fecha={fecha} abierta={abierto}
                  onAbrir={() => { setReservaAbierta(''); setUnidasAbiertas(abierto ? '' : g[0].id); }}
                  puedeMarcar={puedeAsistencia && !diaCerrado} puedeMesa={mesaEnLinea} editable={puedeMesa} diaMismo={infoDia.llego}
                  cobrar={puede(rol as Rol, 'caja')} confirmaFudo={puede(rol as Rol, 'equipo')} ventasDeOtras={ventasDeOtras}
                  revisado={g.some((x) => !!x.cobroLocal && partesMarca(x.pagoRevisado)?.firma === firmaPago(x))}
                  iconos={g.map((x) => <IconoPago key={x.fila} r={x} />)}
                  onGuardado={() => void cargar()}>
                  {g.map((x) => tarjetaDeReserva(x, true))}
                </GrupoUnido>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 text-hueso/50">Todas las de este filtro se cayeron.</p>
        )}
        {/* **Las que se cayeron, plegadas al final** (2026-11-25, lo pidió el
            cliente: *"¿solo se cayó la reserva la elimina de la lista y
            cupos?"*). Ya no ocupan lugar: salen de la lista y quedan acá, con
            su motivo, para deshacerlo si vuelven. */}
        {caidas.length > 0 && (
          <div className="mt-4">
            <button type="button" aria-expanded={verCaidas} onClick={() => setVerCaidas((v) => !v)}
              className="tecla boton min-h-[44px] gap-2 !border-2">
              <span aria-hidden>{verCaidas ? '▾' : '▸'}</span>
              Se cayeron <span className="tabular-nums text-hueso/65">({caidas.length})</span>
            </button>
            {verCaidas && (
              <ul className={`mt-3 ${LISTA_TARJETAS}`} data-columnas="reservas que se cayeron">
                {caidas.map((r) => tarjetaDeReserva(r))}
              </ul>
            )}
          </div>
        )}
        </>
      )}

        </div>
      </BloquePlegable>

      {rectificando && (
        <RectificarReserva r={rectificando} catalogo={catalogo} descuentos={infoDia.descuentos}
          puedeAprobar={puedeAprobarDescuentos}
          deCotizacion={!!(deCotizacionIds[rectificando.id] || cotizado?.presupuestos.some((p) => p.idReserva === rectificando.id))}
          quedan={cupoDia ? cupoDia.capacidad - cupoDia.tomadas : null}
          onCerrar={() => setRectificando(null)}
          onListo={() => { setRectificando(null); void cargar(); }} />
      )}

      {marcando && (() => {
        const cambios = [cambioDeAsistencia(marcando.r, marcando.r.asistencia ?? '', marcando.a)];
        return (
          <Dialogo titulo={`Asistencia · ${marcando.r.nombre || 'sin nombre'}`} ancho="max-w-lg"
            onCerrar={() => { if (!asisGuardando) setMarcando(null); }}>
            <p className="mt-2 text-[15px] text-hueso/80">El día está cerrado: marcarla es corregirlo.</p>
            {asisError && <p className="mt-2 text-[14px] font-semibold text-rojo-texto">{asisError}</p>}
            <PieCorreccion modo="apilado" cambios={cambios} confirmado={asisConfirmada} onConfirmado={setAsisConfirmada}
              guardarDice="Guardar corrección" guardandoDice="Guardando…" guardando={asisGuardando}
              onCancelar={() => setMarcando(null)}
              onGuardar={() => void mandarAsistencia(marcando.r, marcando.a, cambios)} />
          </Dialogo>
        );
      })()}

      {cayendo && (
        <SeCayo id={cayendo.id} cliente={cayendo.nombre} motivos={MOTIVOS_CAIDA}
          titulo={`¿Se cayó la reserva de ${cayendo.nombre || 'este cliente'}?`}
          listoDice={`Se cayó: ${cayendo.nombre || 'la reserva'} pasa a Se cayeron`}
          mandar={(motivo) => mandarCaida(cayendo, motivo)}
          onCerrar={() => setCayendo(null)} onListo={() => setCayendo(null)}
          queDice={(
            <div className="mt-3 space-y-1.5 text-[15px]">
              <p>
                Libera {cayendo.personas === 1 ? 'su lugar' : <>sus <b>{cayendo.personas}</b> lugares</>} y
                pasa a <b>Se cayeron</b>, al final de la lista. Se deshace con <b>↺ No, sí viene</b>.{' '}
                <AyudaCorta tema="seCayoReserva" />
              </p>
              {/^\d+$/.test(cayendo.id) && (
                <p className="font-semibold text-ambar-texto">🛒 En Shopify el pedido sigue vivo: si no viene, cancélalo también allá.</p>
              )}
              {diaCerrado && <p className="text-hueso/80">El día está cerrado: esto lo corrige, y queda en la bitácora.</p>}
            </div>
          )} />
      )}

      {borrando && (() => {
        const cambios = [cambioDeBorrarReserva({ ...borrando, menu: menuEfectivo(borrando), personas: personasEfectivas(borrando) })];
        return (
          <Dialogo titulo={`Borrar la reserva · ${borrando.nombre || 'sin nombre'}`} ancho="max-w-lg"
            onCerrar={() => { if (!borrandoYa) setBorrando(null); }}>
            <p className="mt-2 text-[15px] text-hueso/80">
              El día está cerrado: borrarla es corregirlo. <strong>No se puede deshacer.</strong>
            </p>
            {errorBorrar && <p className="mt-2 text-[14px] font-semibold text-rojo-texto">{errorBorrar}</p>}
            <PieCorreccion modo="apilado" cambios={cambios} confirmado={borrarConfirmado} onConfirmado={setBorrarConfirmado}
              guardarDice="Borrar la reserva" guardandoDice="Borrando…" guardando={borrandoYa}
              onCancelar={() => setBorrando(null)}
              onGuardar={() => void mandarBorrado(borrando, cambios)} />
          </Dialogo>
        );
      })()}

      {editandoComprada && (
        <EditarComprada r={editandoComprada} opciones={opcionesDe(editandoComprada)} preciosLista={preciosDelLocal}
          pagada={String(editandoComprada.estadoPago ?? '').toLowerCase() === 'paid'} hoy={hoy()}
          descuentos={infoDia.descuentos}
          onCerrar={() => setEditandoComprada(null)} onGuardado={() => void cargar()} />
      )}
      {(creando || editando || anotandoCRM) && (
        <ReservaForm
          fecha={fecha}
          soloHoy={anfitrionaAnota && !editando}
          menusConocidos={conocidos}
          catalogo={catalogo}
          reserva={editando}
          pagos={editando ? pagosDe[editando.id] ?? [] : []}
          descuentos={infoDia.descuentos}
          diaCerrado={diaCerrado}
          onSeCayo={editando && puede(rol as Rol, 'reservas') && ocupaLugar(editando) && !deCotizacionIds[editando.id]
            ? () => { const r = editando; setEditando(null); setCayendo(r); } : undefined}
          desdeCRM={anotandoCRM
            ? { id: anotandoCRM.id, nombre: anotandoCRM.nombre,
                personas: anotandoCRM.invitados }
            : undefined}
          onListo={() => {
            setCreando(false); setEditando(null); setAnotandoCRM(null);
            // Las dos: la reserva nueva, y el ganado que acaba de dejar de
            // estar pendiente.
            cargar(); cargarCRM();
          }}
          onCancelar={() => {
            setCreando(false); setEditando(null); setAnotandoCRM(null);
          }}
        />
      )}
    </FirmaWhatsApp>
  );
}
