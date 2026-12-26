'use client';

/**
 * **Recepción** (2026-11-11, lo pidió el cliente): la pantalla de la
 * anfitriona, *"con un tablet en la mano y simplemente recibiendo la
 * gente"*. Solo hoy, solo lo justo para recibir, y todo grande.
 *
 * - **Llegó / No vino**, dos botones grandes por reserva, siempre a la vista.
 * - **Cada reserva es una fila de dos pisos** (2026-11-13, lo pidió el
 *   cliente: *"compactar toda la información… colapsar pero sin colapsar,
 *   que ya hay el botón simplemente vino o no vino"*). Arriba la misma fila
 *   de la página del día —(+), nombre y menú, el círculo de Fudo y la
 *   gente—; abajo Llegó / No vino. Con (+) se abre cómo ingresarla en Fudo y
 *   *Avisar al jefe de turno*. Una reserva por llegar medía unos 390px en el
 *   celular (cabía una y media por pantalla); ahora unos 130.
 * - Al apretar *Llegó* pregunta **¿Llegaron las N?**: *Sí* de un toque, o un
 *   contador − / + si llegaron más o menos. Lo distinto **no cambia la
 *   reserva**: queda en `Llegaron` y le avisa solo al jefe de turno, que es
 *   quien decide si la ajusta (y así cuadra con Fudo, donde se cobra la mesa).
 * - **Si llegaron más, pregunta qué comen** (2026-11-17, lo pidió el
 *   cliente): cada uno con un menú o *a la carta*. Quedan como **agregados
 *   de la mesa** (`lib/mesa.ts`), no como un aviso: suman a la gente del
 *   día y a la caja de Fudo. Si llegaron menos, se le avisa al jefe de turno
 *   como siempre.
 * - **La mesa** (`MesaReserva`), al abrir una reserva que llegó: agregar a
 *   alguien más tarde y **anotar el valor final**, el total de la cuenta en
 *   Fudo. La misma pieza de la página del día.
 * - **Avisar al jefe de turno**, con un texto corto, para todo lo demás.
 * - Lo que no puede tocar —personas, menús, pago— no tiene botón: la tarjeta
 *   dice *"Para cambiar la reserva, avisa al jefe de turno"*.
 * - **Un día cerrado está bloqueado**: lo dice arriba y los botones no
 *   están. **Ya no espera la hora de apertura** (2026-12-05, lo pidió el
 *   cliente: *"se tiene que liberar antes, ellos preplanifican"*).
 *
 * Se vuelve a pedir cada minuto, por si el jefe de turno resolvió un aviso o
 * alguien marcó desde otro lado.
 */
import PastillaMesa, { PastillaShow } from './PastillaMesa';
import { Gestiona } from './CotizadoDelDia';
import AvisoFijo from './AvisoFijo';
import BloquePlegable, { EnUnaLinea, Pendiente } from './BloquePlegable';
import { CUERPO_ABIERTO, SignoAbrir, marcoTarjeta } from './TarjetaLista';
import EditarComprada from './EditarComprada';
import MesaReserva, { ElegirAgregados, conPrecio } from './MesaReserva';
import ElegirMesas, { olvidarMesas } from './ElegirMesas';
import { BotonMesa, PanelMesa } from './MesaRapida';
import { juntarMesas, mesasEscritas, ventasElegidasDelDia } from '@/lib/fudoVentas';
import { leerAgregados, escribirAgregados, cuantosAgregados, pesosCL, leerPrecios, textoPrecios, llegadaDe, type Agregado } from '@/lib/mesa';
import { MarcaRebaja } from './MarcaRebaja';
import IngresoFudo, { IconoFudo, MarcaAcordado } from './IngresoFudo';
import { AvisoOjo, CajaOjo, MarcaOjo } from './OjoCondiciones';
import type { TextoCambiado, OjoDeReserva } from '@/lib/textoCambiado';
import { usarSoloMira } from './SesionCliente';
import type { Ingreso } from '@/lib/fudo';
import { useEffect, useMemo, useState } from 'react';
import { nombrarEnFudo, prontoEnFudo, hayLlegadasConMesa } from './fudoNombres';
import { avisar } from './AvisoFlotante';
import { enPalabras } from '@/lib/fechas';
import { ASISTENCIA } from '@/lib/columnas';
import ReservaForm from './ReservaForm';
import type { Menu } from '@/lib/menus';
import BotonEliminar from './BotonEliminar';
import GrupoUnido, { BotonUnir, SugerirUnir } from './GrupoUnido';
import { enTarjetas, parecidas, unidasCon } from '@/lib/unidas';

interface R {
  fila: number; id?: string; nombre: string; personas: number; menu: string;
  asistencia: string; llegaron: number | null; avisoRecepcion: string;
  /** *🗑 Eliminar*: '' no se ofrece, 'plata' avisa a quién pedírselo (2026-12-26). */
  eliminar?: '' | 'si' | 'plata';
  /** Lo reservado o lo ya rectificado: de ahí parte la llegada (2026-11-29). */
  menuBase?: string; personasBase?: number;
  /** Lo que llegó, para que el servidor decida (`llegadaDe()`); no viene de vuelta. */
  llegada?: string;
  /** Para ✎ Editar (2026-11-30). */
  manual?: boolean; deCotizacion?: boolean; notaPago?: string; pagada?: boolean; fecha?: string;
  telefono?: string; contactoTapado?: boolean;
  /** Cómo se ingresa en Fudo, armado por el servidor. */
  ingreso?: Ingreso | null;
  /** La mesa (2026-11-17): lo agregado, el valor final y con qué se puede agregar. */
  agregados?: string;
  valorFinal?: number | null;
  mesaCerrada?: string;
  opciones?: string[];
  /** El pago, para cobrar la mesa (2026-11-23): solo llega a quien tiene `caja`. */
  estadoPago?: string;
  monto?: number | null;
  abonado?: number | null;
  cobroLocal?: string;
  comprobanteCobro?: string;
  cobroCerrado?: string;
  cobroRevisado?: boolean;
  /** En qué mesa se sentó (2026-11-28). */
  numeroMesa?: string;
  /** Las ventas de Fudo elegidas (2026-12-20). */
  ventasFudo?: string;
  /** El grupo de unidas (2026-12-26, `lib/unidas.ts`). */
  unidaCon?: string;
  /** Quién la vendió o la anotó (2026-12-01). */
  gestiona?: string;
  showAparte?: string;
  precios?: string;
  /** **⚠ Ojo: condiciones especiales** (2026-12-04): lo que su cotización cambió de un producto. */
  textoCambiado?: TextoCambiado[];
  /** **🏷 El descuento** (2026-12-05): para *✎ Editar*. */
  descuento?: number | null; rectificacion?: string; aprobacion?: string;
}
interface Datos {
  fecha: string; apertura: string; abierta: boolean; cerrado: boolean; reservas: R[];
  /** Los descuentos estándar de Configuración (2026-12-05). */
  descuentos?: number[];
  /** Si esta cuenta cobra las mesas (`caja`). */
  cobrar?: boolean;
  /** Si anota reservas de hoy desde acá (2026-11-28): la anfitriona y quien ya anota. */
  anotar?: boolean;
  confirmaFudo?: boolean;
  menus?: string[];
  catalogo?: Menu[];
  /** Las reservas de hoy y de mañana con algo cambiado: el aviso de arriba. */
  ojo?: OjoDeReserva[];
}

/** Los tres bloques de la Recepción (2026-12-06). */
type Grupo = 'porLlegar' | 'llegaron' | 'noVinieron';

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const hora = () => new Intl.DateTimeFormat('es-CL', {
  timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hour12: false
}).format(new Date());

export default function RecepcionVista() {
  const [d, setD] = useState<Datos | null>(null);
  /** Vista gerencia sin `asistencia`: la entrada se mira y no se marca. */
  const soloMira = usarSoloMira('asistencia');
  const [error, setError] = useState('');
  const [busca, setBusca] = useState('');
  /** La reserva a la que se le está preguntando "¿llegaron las N?". */
  const [contando, setContando] = useState<{ fila: number; agregados: Agregado[]; precios: Record<string, number>;
    /** La mesa al llegar (2026-12-01): parte con la que tenía; `verMesas`, las teclas abiertas. */
    mesa: string; verMesas: boolean } | null>(null);
  /** **La mesa a un toque** (2026-12-01): la tarjeta con las teclas abiertas. */
  const [mesaAbierta, setMesaAbierta] = useState(0);
  /** La reserva a la que se le está escribiendo un aviso. */
  const [avisando, setAvisando] = useState<{ fila: number; texto: string } | null>(null);
  const [guardando, setGuardando] = useState(0);
  /**
   * **La recibida que se volvió a abrir.** En el celular —la pantalla
   * número uno, lo pidió el cliente— una reserva ya marcada se achica a una
   * línea, para no tener que bajar por todas las que ya entraron. *Cambiar*
   * la vuelve a abrir.
   */
  const [abierta, setAbierta] = useState(0);
  /** Las reservas abiertas con (+): cómo ingresarla en Fudo y Avisar. */
  const [expandidas, setExpandidas] = useState<Set<number>>(new Set());
  /** El formulario de una reserva nueva de hoy (2026-11-28). */
  const [anotando, setAnotando] = useState(false);
  /**
   * **Los tres bloques** (2026-12-06, `BloquePlegable`): *Por llegar* parte
   * abierto —es lo que se usa en la puerta—; *Llegaron* y *No vinieron*,
   * plegados.
   */
  const [abiertos, setAbiertos] = useState<Record<Grupo, boolean>>({ porLlegar: true, llegaron: false, noVinieron: false });
  const alternar = (fila: number) => setExpandidas((x) => {
    const y = new Set(x); if (y.has(fila)) y.delete(fila); else y.add(fila); return y;
  });

  const cargar = () => fetch('/api/recepcion').then((r) => r.json()).then((x) => {
    if (x.error) return setError(x.error);
    setError(''); setD(x);
    nombrarEnFudo(x.fecha, hayLlegadasConMesa(x.reservas));
  }).catch((e) => setError(String(e)));
  useEffect(() => {
    cargar();
    const t = setInterval(cargar, 60000);
    return () => clearInterval(t);
  }, []);

  async function guardar(r: R, cambios: Partial<R>, aviso: string) {
    setGuardando(r.fila);
    // Se pinta antes de que vuelva el servidor: hay gente esperando.
    setD((x) => x && { ...x, reservas: x.reservas.map((y) => (y.fila === r.fila ? { ...y, ...cambios } : y)) });
    try {
      const res = await fetch(`/api/reservas/${r.fila}`, {
        method: 'PATCH', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...cambios, id: r.id })
      });
      const j = await res.json().catch(() => ({}));
      if (j.error) { avisar(j.error, 'atencion'); cargar(); return; }
      avisar(aviso);
      // Una mesa o una llegada nueva: su nombre va a la mesa de Fudo, si ya está abierta.
      if (('numeroMesa' in cambios || 'asistencia' in cambios) && d) { prontoEnFudo(); nombrarEnFudo(d.fecha, true); }
    } catch (e) { avisar(String(e), 'atencion'); cargar(); }
    finally { setGuardando(0); }
  }

  /**
   * **Llegó lo que se dejó en la lista** (2026-11-29): se manda lo que llegó y
   * el servidor decide con `llegadaDe()` si es gente de más, otra composición
   * o menos. La frase es la misma que se vio antes de apretar.
   */
  const llegoCon = (r: R, real: Agregado[], precios: Record<string, number>, mesa?: string) => {
    setAbierta(0);
    const ll = llegadaDe(r.menuBase ?? r.menu, real);
    const preciosNuevos = textoPrecios(precios);
    // **La mesa va con la llegada** (2026-12-01): se elige al apretar Llegó y
    // se guarda en la misma escritura, solo si cambió.
    const mesaNueva = mesa === undefined ? undefined : juntarMesas([mesa]);
    const cambiaMesa = mesaNueva !== undefined && mesaNueva !== juntarMesas([r.numeroMesa ?? '']);
    if (cambiaMesa) olvidarMesas(d?.fecha ?? '');
    return guardar(r, {
      llegada: escribirAgregados(real),
      ...(preciosNuevos !== textoPrecios(leerPrecios(r.precios)) ? { precios: preciosNuevos } : {}),
      ...(cambiaMesa ? { numeroMesa: mesaNueva } : {})
    }, `${ll.tipo === 'menos' ? '' : '✓ '}${r.nombre}: ${ll.frase}${cambiaMesa && mesaNueva ? ` · mesa ${mesaNueva}` : ''}`);
  };
  /** La mesa elegida desde la tarjeta, sin abrirla. */
  const guardarMesa = (r: R, v: string) => {
    olvidarMesas(d?.fecha ?? '');
    return guardar(r, { numeroMesa: v }, v ? `${r.nombre}: mesa ${v}` : `${r.nombre}: sin mesa`);
  };

  const [editando, setEditando] = useState<R | null>(null);
  const lista = useMemo(() => {
    const todas = d?.reservas ?? [];
    const q = sinTildes(busca.trim());
    // Unidas, se buscan por cualquiera de sus nombres.
    const filtradas = q ? todas.filter((r) => unidasCon(r, todas).some((x) => sinTildes(x.nombre).includes(q))) : todas;
    // Las que faltan arriba, por nombre; las ya recibidas bajan.
    const orden = (r: R) => (!r.asistencia ? 0 : r.asistencia === ASISTENCIA.vino ? 1 : 2);
    return [...filtradas].sort((a, b) => orden(a) - orden(b) || a.nombre.localeCompare(b.nombre, 'es'));
  }, [d, busca]);
  /** La lista, en sus tres bloques. */
  const grupos = useMemo(() => {
    // **Unas unidas van juntas en un solo bloque** (2026-12-26): por llegar
    // mientras falte marcar alguna; si no, donde esté la que llegó.
    const estado = (r: R): Grupo => {
      const g = unidasCon(r, lista);
      return g.some((x) => !x.asistencia) ? 'porLlegar' : g.some((x) => x.asistencia === ASISTENCIA.vino) ? 'llegaron' : 'noVinieron';
    };
    return { porLlegar: lista.filter((r) => estado(r) === 'porLlegar'), llegaron: lista.filter((r) => estado(r) === 'llegaron'),
      noVinieron: lista.filter((r) => estado(r) === 'noVinieron') };
  }, [lista]);
  // **Al buscar, se abre el bloque donde está la persona**: si no, quien ya
  // llegó quedaría escondida en *Llegaron*, plegado.
  useEffect(() => {
    if (!busca.trim()) return;
    setAbiertos((a) => ({
      porLlegar: a.porLlegar || grupos.porLlegar.length > 0,
      llegaron: a.llegaron || grupos.llegaron.length > 0,
      noVinieron: a.noVinieron || grupos.noVinieron.length > 0
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busca]);
  // El precio del local de cada menú, para el ✎ de lo agregado a la mesa (2026-11-29).
  const preciosDelLocal = useMemo(() => Object.fromEntries((d?.catalogo ?? [])
    .filter((m) => (m.precioEnLocal ?? 0) > 0).map((m) => [m.nombre, m.precioEnLocal ?? 0])), [d]);

  if (error && !d) return <p className="mt-6 text-[16px] text-rojo-texto">{error}</p>;
  if (!d) return <p className="mt-6 text-[16px] text-hueso/70">Cargando la recepción…</p>;

  const cuentan = d.reservas;
  const esperadas = cuentan.reduce((n, r) => n + (r.personas || 0), 0);
  const llegaron = cuentan.filter((r) => r.asistencia === ASISTENCIA.vino)
    .reduce((n, r) => n + (r.llegaron ?? r.personas ?? 0), 0);
  const porLlegar = cuentan.filter((r) => !r.asistencia).length;
  const noVinieron = cuentan.filter((r) => r.asistencia === ASISTENCIA.noVino).length;
  const bloqueada = !d.abierta || d.cerrado || soloMira;
  // **La mesa se asigna también antes de abrir** (2026-12-01): la anfitriona
  // prepara las mesas mientras espera; solo un día cerrado o *ver como* no.
  const mesaLibre = !d.cerrado && !soloMira;

  const q = busca.trim();
  /** Lo importante de cada bloque, en una línea (lo que falta, en ámbar). */
  const resumenDe = (clave: Grupo, rs: R[]) => {
    const gente = rs.reduce((n, r) => n + (r.personas || 0), 0);
    if (clave === 'porLlegar') {
      if (!rs.length) return 'Ya llegaron todas';
      const sinMesa = rs.filter((r) => !(r.numeroMesa ?? '').trim()).length;
      return <EnUnaLinea partes={[
        <span key="g"><b className="tabular-nums">{gente}</b> {gente === 1 ? 'persona' : 'personas'}</span>,
        mesaLibre && sinMesa > 0 && <Pendiente key="m">{sinMesa} sin mesa</Pendiente>
      ]} />;
    }
    if (clave === 'llegaron') {
      if (!rs.length) return 'Nadie todavía';
      const llegados = rs.reduce((n, r) => n + (r.llegaron ?? r.personas ?? 0), 0);
      const sumados = rs.reduce((n, r) => n + cuantosAgregados(r.agregados), 0);
      const sinValor = rs.filter((r) => r.valorFinal == null).length;
      return <EnUnaLinea partes={[
        <span key="g"><b className="tabular-nums text-verde-texto">{llegados}</b> {llegados === 1 ? 'persona' : 'personas'}</span>,
        sumados > 0 && <span key="s" className="text-cielo-texto">+{sumados} en la mesa</span>,
        sinValor > 0 && <Pendiente key="v">{sinValor} sin valor final</Pendiente>
      ]} />;
    }
    return <EnUnaLinea partes={[
      <span key="g"><b className="tabular-nums text-rojo-texto">{gente}</b> {gente === 1 ? 'persona' : 'personas'}</span>
    ]} />;
  };

  /** **Una tarjeta de la Recepción**: la misma en los tres bloques. */
  const tarjeta = (r: R, lugar: number, enGrupo = false) => {
    const vino = r.asistencia === ASISTENCIA.vino;
    const noVino = r.asistencia === ASISTENCIA.noVino;
    const n = r.llegaron ?? r.personas;
    const marcada = vino || noVino;
    const abiertaEsta = expandidas.has(r.fila);
    const contandoEsta = contando?.fila === r.fila;
    // Lo reservado (o lo ya rectificado): de ahí parte la llegada.
    const base = r.menuBase ?? r.menu;
    const reservadas = r.personasBase ?? r.personas;
    const avisandoEsta = avisando?.fila === r.fila;
    // Una marcada vuelve a ofrecer Llegó / No vino solo con *Cambiar*.
    const cambiandoEsta = abierta === r.fila;
    // **La mesa, a un toque** (2026-12-01): en la tarjeta, sin abrirla.
    // Abierta con + y ya llegada, la mesa está en su bloque *La mesa*:
    // no se repite (y la ficha del cobro sigue cabiendo en 1280×650).
    // Unida, la mesa se elige una vez, arriba (2026-12-26).
    const conMesa = !enGrupo && mesaLibre && !noVino && !contandoEsta && !avisandoEsta && !(abiertaEsta && vino);
    const mesaAbiertaEsta = conMesa && mesaAbierta === r.fila;
    const botonMesa = conMesa && (
      <BotonMesa mesa={r.numeroMesa} nombre={r.nombre} abierto={mesaAbiertaEsta}
        onClick={() => setMesaAbierta(mesaAbiertaEsta ? 0 : r.fila)} />
    );
    return (
      // La misma tarjeta de las demás listas (`TarjetaLista`), con el
      // fondo teñido si llegó o no vino.
      <li key={r.fila} className={`min-w-0 overflow-hidden ${marcoTarjeta(abiertaEsta,
        vino ? 'verde' : noVino ? 'rojo' : 'normal', true)}`}>
        {/* **El primer piso: la misma fila de la página del día**, más
            grande porque se usa de pie y con un tablet. (+), quién y qué
            menú, el círculo de Fudo y la gente. */}
        <button type="button" aria-expanded={abiertaEsta} onClick={() => alternar(r.fila)}
          className={`tecla flex min-h-[60px] w-full items-center gap-3 px-3 py-2 text-left
                      ${abiertaEsta ? 'bg-oro/10' : 'hover:bg-hueso/5'}`}>
          <SignoAbrir abierta={abiertaEsta} tamano="h-8 w-8 text-[17px]" />
          <span className="min-w-0 flex-1">
            <span className={`block break-words text-[18px] font-bold leading-tight ${noVino ? 'line-through opacity-70' : ''}`}>
              {r.nombre || 'Sin nombre'}
              {!conMesa && <PastillaMesa mesa={r.numeroMesa} alNombre />}
            </span>
            {r.menu && <span className="block min-w-0 break-words text-[14px] text-hueso/70">{base}</span>}
            <PastillaShow show={r.showAparte} />
            {/* **En columnas** (2026-12-01, lo pidió el cliente junto con la
                página del día): quién la gestiona a la izquierda y la
                marca *≠ Acordado* en su columna de ancho fijo, en un
                renglón propio; antes la marca iba pegada al menú y
                quedaba en otro lugar en cada tarjeta. El menú conserva
                todo el ancho: con tres columnas se partía letra a letra.
                **En el celular, la marca mide lo que necesita** (2026-12-01):
                con sus 6,5rem fijas, quién la gestiona quedaba en unos
                60px y se partía letra a letra (*Marc / ela / Díaz*). Ahí
                las tarjetas van una debajo de la otra: la columna fija es
                desde 640px. */}
            <span className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 sm:grid-cols-[minmax(0,1fr)_6.5rem]">
              <span data-columna={`gestiona-${lugar % 2}`} className="block min-w-0 leading-tight">
                <Gestiona nombre={r.gestiona} className="!whitespace-normal break-words" />
              </span>
              {/* Precios negociados en su cotización (2026-11-20). La
                  anfitriona no recibe lo acordado, así que no la ve. */}
              <span data-columna={`marcas-${lugar % 2}`} data-eje="centro" className="flex flex-wrap justify-center gap-1">
                {!!r.textoCambiado?.length && <MarcaOjo />}
                <MarcaAcordado ingreso={r.ingreso} />
              </span>
            </span>
          </span>
          {!noVino && <IconoFudo ingreso={r.ingreso} />}
          {/* La gente de la mesa, con los que se sumaron: el mismo
              número que la página del día (2026-11-17). */}
          <span className="w-[4.5rem] shrink-0 text-right text-[20px] font-bold tabular-nums">
            {reservadas + cuantosAgregados(r.agregados)}<span className="ml-1 text-[13px] font-normal text-hueso/65">pers.</span>
          </span>
        </button>

        {!enGrupo && mesaLibre && !contandoEsta && !avisandoEsta && r.valorFinal == null && (
          <SugerirUnir r={r} otras={parecidas(r, d.reservas)} onGuardado={() => void cargar()} />
        )}
        {/* **Llegó de Shopify con descuento** (2026-12-26): en rojo y con todas
            sus palabras, a todo el ancho; abierta, lo dice la caja *En Fudo*. */}
        {!noVino && !abiertaEsta && !contandoEsta && r.ingreso?.rebaja && (
          <p className="mx-3 mb-2"><MarcaRebaja rebaja={r.ingreso.rebaja} completa /></p>
        )}
        {/* El aviso ya mandado, a la vista sin abrirla. */}
        {r.avisoRecepcion && (
          <p className="mx-3 mb-2 rounded-lg border border-ambar/60 bg-ambar/10 px-3 py-1.5 text-[14px] text-ambar-texto">
            📣 Avisado al jefe de turno: {r.avisoRecepcion}
          </p>
        )}

        {/* Abierta con (+): cómo ingresarla en Fudo y Avisar. */}
        {abiertaEsta && !contandoEsta && !avisandoEsta && (
          <div className={`space-y-2 ${CUERPO_ABIERTO} px-3 py-2.5`}>
            <CajaOjo cambios={r.textoCambiado ?? []} />
            {!noVino && <IngresoFudo ingreso={r.ingreso} />}
            {vino && (
              <MesaReserva enGrupo={enGrupo} r={r} fecha={d.fecha} reservadas={reservadas} opciones={r.opciones ?? []} preciosLista={preciosDelLocal} editable={!bloqueada} onGuardado={() => void cargar()} acordado={r.ingreso?.acordado}
                cobrar={!!d.cobrar} revisado={!!r.cobroRevisado} confirmaFudo={!!d.confirmaFudo} ventasDeOtras={ventasElegidasDelDia(d.reservas)} />
            )}
            {!bloqueada && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className="boton min-h-[48px] flex-1 !text-[15px]"
                  onClick={() => setAvisando({ fila: r.fila, texto: '' })}>📣 Avisar al jefe de turno</button>
                {/* **✎ Editar, también acá** (2026-11-30, lo pidió el
                    cliente): el nombre, el teléfono, el día, la mesa, la
                    nota y quiénes vienen. Una de cotización se cambia allá. */}
                {!r.deCotizacion && (
                  <button type="button" className="boton min-h-[48px] !text-[15px] !font-semibold"
                    onClick={() => setEditando(r)}>✎ Editar</button>
                )}
                <BotonUnir r={r} delDia={d.reservas} unida={enGrupo} onGuardado={() => void cargar()} />
                {!!r.eliminar && <BotonEliminar r={r} plata={r.eliminar === 'plata'} onListo={() => void cargar()} />}
              </div>
            )}
          </div>
        )}

        {/* El segundo piso. */}
        {contandoEsta ? (
          <div className="mx-3 mb-3 mt-1 rounded-xl border-2 border-verde/50 p-3">
            {/* **Lo primero al llegar, la mesa** (2026-12-01, lo pidió el
                cliente: la anfitriona *"lo usará bastante y al inicio de
                recibir los clientes"*). Sin mesa, las teclas abiertas; con
                una ya elegida, se ve y se cambia con un toque. Se guarda
                con la llegada. */}
            <div className={enGrupo ? 'hidden' : 'mb-3'} data-mesa-llegada>
              {contando.mesa && !contando.verMesas ? (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[17px] font-semibold">🍽 {mesasEscritas(contando.mesa).length > 1 ? 'Mesas' : 'Mesa'} {mesasEscritas(contando.mesa).join(', ')}</p>
                  <button type="button" className="boton min-h-[44px]" onClick={() => setContando({ ...contando, verMesas: true })}>Cambiar mesa</button>
                </div>
              ) : (
                <>
                  <p className="mb-1.5 text-[17px] font-semibold">🍽 ¿En qué mesa?</p>
                  {/* La primera tecla elige y pliega las teclas, así *Sí,
                      las N* queda a la vista; con *Cambiar mesa* se
                      quedan abiertas para sumar otra. Escribir no pliega. */}
                  <ElegirMesas siempreAbierto valor={contando.mesa} fecha={d.fecha} propia={r.id} nombre={r.nombre}
                    onCambio={(v, deTecla) => setContando({ ...contando, mesa: v,
                      verMesas: !(deTecla && !mesasEscritas(contando.mesa).length) })} />
                </>
              )}
            </div>
            {/* Al apretar Llegó se abre la mesa: lo que hay que
                ingresar en Fudo va acá mismo, sin abrir nada. */}
            <CajaOjo cambios={r.textoCambiado ?? []} className="mb-2" />
            <IngresoFudo ingreso={r.ingreso} compacto />
            <p className="mt-3 text-[18px] font-semibold">¿Llegaron las {reservadas}?</p>
            <button type="button" disabled={!!guardando}
              onClick={() => { const me = contando.mesa; setContando(null); void llegoCon(r, leerAgregados(base), leerPrecios(r.precios), me); }}
              className="tecla mt-2 min-h-[60px] w-full rounded-xl border-2 border-verde-fuerte bg-verde-fuerte
                         text-[19px] font-bold text-tinta">
              ✓ Sí, las {reservadas}
            </button>
            {/* **¿Quiénes llegaron y qué comen?** (2026-11-29, `llegadaDe()`):
                parte con lo reservado y se deja lo que de verdad llegó.
                El panel reemplaza, no suma: antes solo se podía agregar
                gente, y un grupo de 8 con otro menú terminaba en 16. */}
            {(() => {
              const ll = llegadaDe(base, contando.agregados);
              const cambioPrecio = textoPrecios(contando.precios) !== textoPrecios(leerPrecios(r.precios));
              return (
                <div className="mt-3 rounded-xl border-2 border-cielo-fuerte/60 bg-cielo/[0.06] p-2.5">
                  <p className="text-[16px] font-semibold">¿Llegó otra cosa? Deja lo que llegó:</p>
                  <div className="mt-2">
                    <ElegirAgregados opciones={r.opciones ?? []} valor={contando.agregados}
                      onCambio={(v) => setContando({ ...contando, agregados: v })}
                      precios={{
                        lista: preciosDelLocal, propios: contando.precios,
                        poner: (m, p) => setContando({ ...contando, precios: conPrecio(contando.precios, preciosDelLocal, m, p) })
                      }} />
                  </div>
                  {/* Qué va a pasar al guardar: se queda a la vista. */}
                  <p data-llegada={ll.tipo} className={`mt-2 text-[15px] font-semibold ${ll.tipo === 'menos' ? 'text-ambar-texto'
                    : ll.tipo === 'igual' ? 'text-hueso/65' : 'text-cielo-texto'}`}>{ll.frase}</p>
                  <button type="button" disabled={!!guardando || ll.personas < 1 || (ll.tipo === 'igual' && !cambioPrecio)}
                    onClick={() => { const ag = contando.agregados; const pr = contando.precios; const me = contando.mesa; setContando(null); void llegoCon(r, ag, pr, me); }}
                    className="boton boton-relleno boton-hito mt-2 w-full disabled:opacity-40">
                    {ll.tipo === 'igual' && cambioPrecio ? `Llegaron ${ll.personas} · con este precio` : `Llegaron ${ll.personas}`}
                  </button>
                </div>
              );
            })()}
            <button type="button" className="boton mt-2 min-h-[44px]" onClick={() => setContando(null)}>Volver</button>
          </div>
        ) : avisandoEsta ? (
          <div className="mx-3 mb-3 mt-1 rounded-xl border-2 border-ambar/60 p-3">
            <p className="text-[17px] font-semibold">¿Qué le avisas al jefe de turno?</p>
            <textarea value={avisando.texto} autoFocus rows={2} maxLength={250}
              onChange={(e) => setAvisando({ fila: r.fila, texto: e.target.value })}
              placeholder="Quieren cambiar de menú, traen una torta, preguntan por la cuenta…"
              className="mt-2 w-full rounded-xl border-2 border-hueso/20 bg-panel px-3 py-2 text-[17px]" />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="boton min-h-[52px]" onClick={() => setAvisando(null)}>Volver</button>
              <button type="button" disabled={!avisando.texto.trim() || !!guardando}
                onClick={() => { const t = avisando.texto.trim(); setAvisando(null);
                  void guardar(r, { avisoRecepcion: `${hora()} · ${t}` }, 'Avisado al jefe de turno'); }}
                className="boton boton-relleno boton-hito flex-1 disabled:opacity-40">📣 Avisar</button>
            </div>
          </div>
        ) : marcada && !cambiandoEsta ? (
          // Ya recibida: lo que quedó, y *Cambiar* por si fue un error.
          <div className="flex flex-wrap items-center gap-2 px-3 pb-2.5">
            {/* Con la mesa, lo que llegó va en su renglón y los botones
                debajo: los tres juntos no caben al lado. */}
            <span className={`min-w-[10rem] flex-1 text-[16px] font-bold ${botonMesa ? 'basis-full' : ''} ${vino
              ? (n !== reservadas + cuantosAgregados(r.agregados) ? 'text-ambar-texto' : 'text-verde-texto') : 'text-rojo-texto'}`}>
              {vino ? `✓ Llegaron ${n}${n < r.personas ? ` de ${r.personas}` : ''}` : '✕ No vino'}
              {vino && cuantosAgregados(r.agregados) > 0 && (
                <span className="font-semibold text-cielo-texto"> · +{cuantosAgregados(r.agregados)} en la mesa</span>
              )}
              {vino && r.valorFinal != null && <span className="font-semibold text-hueso"> · 🧾 {pesosCL(r.valorFinal)}</span>}
            </span>
            {/* **Cerrar la mesa a un toque** (2026-11-17): abre la
                reserva en su bloque de la mesa. */}
            {vino && !enGrupo && r.valorFinal == null && !bloqueada && !abiertaEsta && (
              <button type="button" className="boton min-h-[44px] shrink-0 !border-oro/70 !font-semibold text-oro max-lg:flex-1"
                onClick={() => alternar(r.fila)}>🧾 Valor final</button>
            )}
            {botonMesa}
            {!bloqueada && (
              <button type="button" className="boton min-h-[44px] shrink-0 max-lg:flex-1"
                onClick={() => setAbierta(r.fila)}>Cambiar</button>
            )}
          </div>
        ) : bloqueada ? (
          // Antes de abrir la recepción: solo la mesa, para prepararlas.
          botonMesa && <div className="px-3 pb-3">{botonMesa}</div>
        ) : (
          <div className={`grid grid-cols-2 gap-2 px-3 pb-3 ${botonMesa ? 'lg:grid-cols-[1fr_1fr_auto]' : ''}`}>
            <button type="button" disabled={!!guardando}
              onClick={() => { setMesaAbierta(0); setContando({ fila: r.fila,
                // Lo reservado, con lo ya agregado si se vuelve a contar.
                agregados: leerAgregados([r.menuBase ?? r.menu, r.agregados].filter(Boolean).join(' + ')),
                precios: leerPrecios(r.precios), mesa: r.numeroMesa ?? '', verMesas: false }); }}
              className={`tecla min-h-[52px] rounded-xl border-2 text-[18px] font-bold lg:min-h-[44px] ${vino
                ? 'border-verde-fuerte bg-verde-fuerte text-tinta'
                : 'border-verde-fuerte text-verde-texto hover:bg-verde/10'}`}>
              ✓ Llegó
            </button>
            <button type="button" disabled={!!guardando}
              onClick={() => { setAbierta(0); void guardar(r, { asistencia: noVino ? '' : ASISTENCIA.noVino, llegaron: null },
                noVino ? `${r.nombre}: sin marcar` : `${r.nombre}: no vino`); }}
              className={`tecla min-h-[52px] rounded-xl border-2 text-[18px] font-bold lg:min-h-[44px] ${noVino
                ? 'border-rojo-fuerte bg-rojo-fuerte text-white'
                : 'border-rojo-fuerte/70 text-rojo-texto hover:bg-rojo/10'}`}>
              ✕ No vino
            </button>
            {/* En el celular, la mesa en su propio renglón, a todo el ancho. */}
            {botonMesa && <span className="col-span-2 grid lg:col-span-1">{botonMesa}</span>}
            {cambiandoEsta && (
              <button type="button" className={`boton col-span-2 min-h-[44px] ${botonMesa ? 'lg:col-span-3' : ''}`} onClick={() => setAbierta(0)}>Listo</button>
            )}
          </div>
        )}

        {/* Las teclas de la mesa, bajo los botones de la tarjeta. */}
        {mesaAbiertaEsta && (
          <div className="mx-3 mb-3">
            <PanelMesa valor={r.numeroMesa ?? ''} fecha={d.fecha} propia={r.id} nombre={r.nombre}
              onGuardar={(v) => void guardarMesa(r, v)} onCerrar={() => setMesaAbierta(0)} />
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-5xl">
      {/* En el computador, el título y el día en una línea, y los tres
          números con el buscador en otra (2026-11-21, el computador más
          compacto): eran cuatro filas. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="lg:flex lg:items-baseline lg:gap-3">
      <h1 className="text-[20px] font-bold uppercase tracking-wide sm:text-[22px]">Recepción</h1>
      <p className="mt-0.5 text-[16px] text-hueso/80 sm:text-[18px] lg:mt-0">
        <span className="inline-block first-letter:uppercase">{enPalabras(d.fecha)}</span>
        {d.apertura && <> · abre a las {d.apertura}</>}
      </p>
      </div>
      {/* **Quien llega sin reserva** (2026-11-28, lo pidió el cliente): se
          anota acá mismo, para hoy, con el formulario de siempre. */}
      {d.anotar && !d.cerrado && !soloMira && (
        <button type="button" className="max-lg:w-full boton ml-auto min-h-[44px] !border-oro !text-[15px] font-semibold text-oro"
          onClick={() => setAnotando(true)}>+ Agregar reserva</button>
      )}
      </div>
      {/* **⚠ Ojo: condiciones especiales** (2026-12-04, lo pidió el cliente):
          lo primero que ve la anfitriona, con lo de hoy y de mañana. */}
      <AvisoOjo reservas={d.ojo ?? []} hoy={d.fecha} enlace={(f) => `/dia/${f}`} className="mt-3" />
      {anotando && (
        <ReservaForm fecha={d.fecha} reserva={null} soloHoy menusConocidos={d.menus ?? []} catalogo={d.catalogo ?? []}
          descuentos={d.descuentos}
          onCancelar={() => setAnotando(false)}
          onListo={() => { setAnotando(false); avisar('Reserva anotada.'); void cargar(); }} />
      )}

      {bloqueada && !soloMira && (
        <p className="mt-4 rounded-xl border-2 border-ambar/60 bg-ambar/10 p-4 text-[17px] font-semibold text-ambar-texto">
          {d.cerrado
            ? 'El día ya se cerró. Si algo quedó mal, avísale al jefe de turno.'
            : 'Ese día todavía no llega: mientras tanto puedes mirar las reservas.'}
        </p>
      )}

      {/* **Los números y el buscador quedan fijos arriba** al bajar por la
          lista: en el celular, quien recibe busca un nombre tras otro y no
          puede volver a subir cada vez. Llevan su propio fondo para que la
          lista no se vea por debajo. */}
      <div className="sticky top-0 z-10 -mx-3 mt-2 bg-tinta px-3 sm:-mx-5 sm:px-5 pb-2 pt-2 shadow-sm lg:flex lg:items-stretch lg:gap-2">
      <div className="grid grid-cols-3 gap-2 lg:flex-1">
        {([
          [`${llegaron}/${esperadas}`, 'personas llegaron', 'text-verde-texto', 'border-verde-fuerte/70 bg-verde/[0.10]'],
          [String(porLlegar), porLlegar === 1 ? 'reserva por llegar' : 'reservas por llegar', 'text-oro', 'border-oro/70 bg-oro/[0.10]'],
          [String(noVinieron), noVinieron === 1 ? 'no vino' : 'no vinieron', 'text-rojo-texto', 'border-rojo-fuerte/60 bg-rojo/[0.07]']
        ] as const).map(([n, que, color, marco]) => (
          // **Más bajos** (2026-11-13): el número y su palabra en la misma
          // línea. Antes cada uno ocupaba dos y la franja fija de arriba se
          // comía un cuarto de la pantalla del celular.
          // **En el celular, el número arriba y su palabra debajo**
          // (2026-11-26, revisando el sitio entero porque *Por cobrar* se
          // salía de su marco): a 393px *9/28 personas llegaron* no cabía
          // lado a lado en un tercio de la pantalla y se salía 2px de su
          // casilla (8px a 360). Desde 640px, como antes.
          <div key={que} className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 ${marco}
                                    px-1.5 py-1.5 sm:flex-row sm:gap-2 sm:py-2`}>
            <p className={`whitespace-nowrap text-[clamp(18px,5.6vw,22px)] font-extrabold leading-none tabular-nums sm:text-[26px] ${color}`}>{n}</p>
            <p className="text-center text-[13px] leading-tight text-hueso/75 sm:text-left sm:text-[14px]">{que}</p>
          </div>
        ))}
      </div>

      <input value={busca} onChange={(e) => setBusca(e.target.value)} type="search"
        placeholder="Buscar por nombre…" aria-label="Buscar reserva por nombre"
        className="mt-2 w-full rounded-xl border-2 border-hueso/20 bg-panel px-4 py-2.5 text-[18px]
                   outline-none focus:border-oro lg:mt-0 lg:w-72 lg:py-1.5 lg:text-[16px]" />
      </div>

      {/* Una sola vez y no en cada tarjeta: repetida era ruido. */}
      {!bloqueada && (
        <AvisoFijo clave="recepcion-avisar" className="mt-1">
          Abre la reserva con <strong>+</strong>: <strong>✎ Editar</strong> cambia el nombre, el teléfono, el día,
          la mesa, quiénes vienen y el descuento. Para el pago, <strong>📣 Avisar al jefe de turno</strong>.
        </AvisoFijo>
      )}

      {cuentan.length === 0 && (
        <p className="mt-6 text-[17px] text-hueso/70">Hoy no hay reservas.</p>
      )}
      {cuentan.length > 0 && lista.length === 0 && (
        <p className="mt-6 text-[17px] text-hueso/70">Nadie calza con “{busca}”.</p>
      )}

      {/* **Tres bloques que se pliegan** (2026-12-06, lo pidió el cliente: *"haz
          lo mismo en la recepción"*, como la página del día; eligió *Por
          llegar* abierto y los otros dos plegados). Cada uno con su color, lo
          importante en una línea y la tecla *Abrir / Plegar*; un toque en la
          fila abre y otro pliega. Las tarjetas van de a dos por fila: cada
          columna de cada bloque mide sus propias columnas (`gestiona-0`,
          `gestiona-1`). */}
      {cuentan.length > 0 && lista.length > 0 && (
        <div className="mt-3 space-y-3">
          {([
            ['porLlegar', 'cielo', '🚪', 'Por llegar'],
            ['llegaron', 'verde', '✓', 'Llegaron'],
            ['noVinieron', 'rosa', '✕', 'No vinieron']
          ] as const).map(([clave, tono, icono, titulo]) => {
            const rs = grupos[clave];
            // Al buscar, solo los bloques donde hay alguien; sin buscar, *No
            // vinieron* solo si hay alguna.
            if (q ? rs.length === 0 : clave === 'noVinieron' && rs.length === 0) return null;
            return (
              <BloquePlegable key={clave} tono={tono} icono={icono} titulo={titulo} cuantos={rs.length} pie={rs.length > 2} lugarAccion={false}
                abierto={abiertos[clave]} onCambio={(v) => setAbiertos((a) => ({ ...a, [clave]: v }))}
                resumen={resumenDe(clave, rs)}>
                {rs.length === 0 ? (
                  <p className="px-3 py-3 text-[16px] text-hueso/70">
                    {clave === 'porLlegar' ? 'Ya llegaron todas.' : 'Nadie todavía.'}
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 items-start gap-2.5 p-2 md:grid-cols-2 lg:p-3" data-columnas={`recepción · ${titulo}`}>
                    {enTarjetas(rs).map((g, i) => g.length < 2 ? tarjeta(g[0], i) : (
                      <GrupoUnido key={g[0].fila} rs={g} fecha={d.fecha} abierta={expandidas.has(-g[0].fila)} onAbrir={() => alternar(-g[0].fila)}
                        puedeMarcar={!bloqueada} puedeMesa={mesaLibre} editable={!bloqueada} cobrar={!!d.cobrar}
                        revisado={g.some((r) => !!r.cobroRevisado)} confirmaFudo={!!d.confirmaFudo}
                        ventasDeOtras={ventasElegidasDelDia(d.reservas)} onGuardado={() => void cargar()}
                        iconos={g.filter((r) => r.asistencia !== ASISTENCIA.noVino).map((r) => <IconoFudo key={r.fila} ingreso={r.ingreso} />)}>
                        {g.map((r) => tarjeta(r, 0, true))}
                      </GrupoUnido>
                    ))}
                  </ul>
                )}
              </BloquePlegable>
            );
          })}
        </div>
      )}
      {editando && (
        <EditarComprada r={{ ...editando, id: editando.id ?? '' }} manual={!!editando.manual} base={editando.menuBase} reservadas={editando.personasBase}
          opciones={editando.opciones ?? []} preciosLista={preciosDelLocal} pagada={!!editando.pagada} hoy={d.fecha}
          descuentos={d.descuentos}
          onCerrar={() => setEditando(null)} onGuardado={() => void cargar()} />
      )}
    </div>
  );
}
