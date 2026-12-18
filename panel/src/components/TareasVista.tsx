'use client';

/**
 * **Las tareas internas** (2026-11-26, lo pidió el cliente; lógica en
 * `lib/tareas.ts`, ruta `/api/tareas`).
 *
 * **La libreta del equipo, etapa 1** (2026-12-02, lo pidió el cliente: *"muy
 * arcaico, poco amigable, pide muchas veces doble confirmación, por ejemplo,
 * en marcar hecho… un mejor bloc de nota intercomunicado"*, una intranet):
 *
 * - **Se escribe arriba, sin ventana** (`NuevaTarea enLinea`): *Mandar* es el
 *   único botón relleno.
 * - **Hecha de un toque**: la casilla de cada tarea la marca al instante y
 *   abajo queda *↺ Deshacer* unos segundos. Sin caja ni segundo botón.
 * - **Cada tarea es un hilo**: *Responder…* siempre a la vista. Reemplaza a
 *   ❓ Preguntar y ↩ Contestar: escribir no traba la tarea.
 * - Solo *✕ Anular* sigue preguntando: borra para todos.
 *
 * Para la gerencia y el administrador, el filtro por persona. En grupos con su marco:
 *
 * - ***Para ti***: lo que te toca ahora (una pendiente que recibiste, o una
 *   que mandaste y te preguntaron algo).
 * - ***Las que mandaste***: las tuyas abiertas, esperando a otro.
 * - ***Del equipo*** (solo quien ve todas): las abiertas entre otros.
 * - ***Cerradas***, plegado: hechas y anuladas.
 *
 * Cada tarea dice qué hay que hacer, de quién a quién, el plazo y el ida y
 * vuelta, con sus botones a la vista.
 */
import { useEffect, useRef, useState } from 'react';
import BandaSeccion from './BandaSeccion';
import Ayuda from './Ayuda';
import Dialogo from './Dialogo';
import ElegirFecha from './ElegirFecha';
import BuscarEnLista from './BuscarEnLista';
import { FiltroConBuscador } from './BotonPorVendedor';
import { TarjetaComentario, type DatosComentarios, type Comentario } from './ComentariosVista';
import { BotonPrompt, CasillaPrompt, MarcaDesarrollo, type ParaPrompt } from './PromptDesarrollo';
import { armarPrompt, piezaDeTarea, piezaDeComentario, DIRECCION_CLAUDE_CODE, type PiezaPrompt } from '@/lib/promptDesarrollo';
import { NOMBRE_ROL } from '@/lib/roles';
import { respuestaSinVer } from '@/lib/comentarios';
import { marcoGrupo, marcoTarjeta, BandaGrupo, LISTA_TARJETAS, type TonoGrupo } from './TarjetaLista';
import CasillerosPagos from './CasillerosPagos';
import MisVentas, { type DatosVentas } from './MisVentas';
import EstadisticasGerencia from './EstadisticasGerencia';
import { BOTON_PENDIENTES } from './BotonPendientes';
import { AvisoOjo } from './OjoCondiciones';
import AvisoCotizacionesSitio from './AvisoCotizacionesSitio';
import AvisosCelular from './AvisosCelular';
import InstalarComoApp from './InstalarComoApp';
import type { AvisoSitio } from '@/lib/promociones';
import type { OjoDeReserva } from '@/lib/textoCambiado';
import { puede, type Rol } from '@/lib/auth';
import {
  ESTADO_TAREA, estaAbierta, estaAtrasada, leToca, laMande, esParaMi, rolesDelDestino, personasDelDestino, puedeHacer, puedeEditar, destinoDelEnlace,
  tareasDePersona, loVio, PARA_TODOS, GRUPO, externosDelDestino, gruposDelDestino, LARGO_TAREA, type Tarea, type AccionTarea, type Cuenta, type TipoTarea
} from '@/lib/tareas';
import type { Fecha } from '@/lib/fechas';

type TareaVista = Omit<Tarea, 'fila'>;
interface Persona { usuario: string; nombre: string; rol: string }
interface Datos {
  tareas: TareaVista[]; yo: Cuenta; hoy: Fecha; nombres: Record<string, string>;
  personas: Persona[]; roles: { rol: string; nombre: string; cuantos: number }[]; venTodas: boolean;
  /** Los trabajadores y colaboradores activos, que no tienen cuenta (etapa 3). */
  equipo?: string[]; extras?: string[];
  /** 🤖 Copiar prompt (2026-12-16): si la cuenta lo ve, y de qué empresa es el panel. */
  desarrollo?: boolean; empresa?: { id: string; nombre: string };
  /** Las cotizaciones del sitio que la cuenta no ha visto (2026-12-18): la ventana que avisa. */
  delSitio?: AvisoSitio[];
}

const ROTULO = 'w-[7.5rem] shrink-0 text-[15px] font-semibold text-hueso/80';
const CAMPO = 'min-h-[44px] w-full min-w-0 rounded-xl border-2 border-hueso/25 bg-tinta px-3 py-2 text-[16px]';

/** `2026-11-26` → `jue 26 nov`. */
function diaCorto(f: string): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(f)) return f;
  const d = new Date(`${f.slice(0, 10)}T12:00:00`);
  return d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
}

/** `2026-11-26 14:05` → `jue 26 nov · 14:05`. */
const cuandoCorto = (c: string) => (c.length > 10 ? `${diaCorto(c)} · ${c.slice(11, 16)}` : diaCorto(c));

type CuentaPendientes = { n: number; rojo: boolean };

/**
 * **El acceso a los pendientes de una pantalla, con su número** (2026-12-01):
 * el mismo número del botón *🔔 Pendientes* de esa pantalla, en rojo si algo
 * está atrasado. Sin nada pendiente no se dibuja, como el botón; sin la
 * cuenta (cargando, o falló), va sin número.
 */
function AccesoPendientes({ href, donde, cuenta }: { href: string; donde: string; cuenta?: CuentaPendientes | null }) {
  if (cuenta && cuenta.n <= 0) return null;
  const rojo = !!cuenta?.rojo;
  return (
    <a href={href} data-acceso-pendientes
      className={`${BOTON_PENDIENTES} ${rojo ? 'border-rojo-fuerte/80 bg-rojo/[0.08] text-rojo-texto' : 'border-ambar-fuerte/80 bg-ambar/[0.10] text-ambar-texto'}`}>
      <span aria-hidden>🔔</span> Pendientes de {donde}
      {cuenta && <span className={`rounded-full px-2 text-[15px] tabular-nums text-white ${rojo ? 'bg-rojo-fuerte' : 'bg-ambar-fuerte'}`}>{cuenta.n}</span>}
      <span aria-hidden>→</span>
    </a>
  );
}

export default function TareasVista() {
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  // **↺ Deshacer** (2026-12-02): la última tarea marcada hecha, por unos segundos.
  const [recien, setRecien] = useState<{ id: string; de: string; yoLaMande: boolean } | null>(null);
  const relojDeshacer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [deshaciendo, setDeshaciendo] = useState(false);
  const [persona, setPersona] = useState('');
  const [verHecho, setVerHecho] = useState(false);
  // **Las pestañas de la libreta** (2026-12-02, etapa 2): una sola lista, y se
  // elige qué mirar. Los comentarios de 💬 ya no van en una vista aparte: son
  // hilos de estas mismas pestañas (`?ver=comentarios`, de antes, abre *Para mí*).
  // **Tres pestañas** (2026-12-03, lo pidió el cliente con una foto: *"hay que
  // simplificar los filtros de tareas y mensajes. Son muchos botones y
  // confunden"*; eligió *3 pestañas*): *Para mí* junta tareas y avisos, lo hecho
  // va al pie de cada lista, y *Del equipo* con *Por persona* son un solo botón.
  type Pestana = 'mi' | 'mande' | 'notas' | 'equipo' | 'ventas';
  const [pestana, setPestana] = useState<Pestana>('mi');
  // **💬 Comunicaciones · 📊 Estadísticas** (2026-12-18, lo pidió el cliente:
  // *"dividimos mi panel en la sección de comunicaciones… y otra parte,
  // estadísticas"*; eligió dos pestañas grandes y que abra en Comunicaciones).
  // Solo para quien ve las estadísticas. `?ver=estadisticas` abre la segunda.
  const [seccion, setSeccion] = useState<'com' | 'est'>('com');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('ver') === 'estadisticas') setSeccion('est');
  }, []);
  const elegirSeccion = (x: 'com' | 'est') => {
    setSeccion(x);
    try { window.history.replaceState(null, '', x === 'est' ? '/tareas?ver=estadisticas' : '/tareas'); } catch { /* sin historia */ }
  };
  // `/tareas?ver=ventas` abre *💰 Mis ventas* (lo usan sus propios enlaces del periodo).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('ver') === 'ventas') setPestana('ventas');
  }, []);
  const elegir = (x: Pestana) => {
    setPestana(x);
    try { window.history.replaceState(null, '', x === 'ventas' ? '/tareas?ver=ventas' : '/tareas'); } catch { /* sin historia */ }
  };
  // **🤖 Copiar prompt** (2026-12-16): las elegidas para un prompt de varias
  // (`t:ID` una tarea, `c:ID` un comentario), lo que se acaba de copiar —para
  // abrir Claude Code otra vez o deshacer la marca— y el prompt para copiar a
  // mano si el navegador no deja.
  const [eligiendo, setEligiendo] = useState(false);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [copiado, setCopiado] = useState<{ n: number; copio: boolean; nuevas: { tareas: string[]; comentarios: string[] } } | null>(null);
  const [aMano, setAMano] = useState('');
  const [com, setCom] = useState<DatosComentarios | null>(null);
  const cargarComentarios = async () => {
    try {
      const r = await fetch('/api/comentarios');
      if (r.ok) setCom(await r.json());
    } catch { /* la libreta sigue sin ellos */ }
  };
  useEffect(() => { void cargarComentarios(); }, []);

  const cargar = async () => {
    try {
      const r = await fetch('/api/tareas');
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'No se pudieron leer las tareas.');
      setD(j);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => { void cargar(); }, []);
  // **Se refresca sola** (2026-12-02, etapa 3): al volver a la pestaña y cada
  // dos minutos mientras se mira. Cada vez cuesta una lectura de Google
  // (`/api/tareas`); los comentarios, solo al volver. Con la pestaña escondida no pregunta.
  useEffect(() => {
    const alVolver = () => { if (document.visibilityState === 'visible') { void cargar(); void cargarComentarios(); } };
    const reloj = setInterval(() => { if (document.visibilityState === 'visible') void cargar(); }, 120_000);
    document.addEventListener('visibilitychange', alVolver);
    return () => { clearInterval(reloj); document.removeEventListener('visibilitychange', alVolver); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // **Los números de los dos accesos** (2026-12-01, segunda etapa): una sola
  // llamada, que cuesta una lectura de Google. Mientras llega —o si falla—
  // los accesos van sin número; con cero, no se dibujan.
  const [cuentas, setCuentas] = useState<{ reservas: CuentaPendientes | null; cotizaciones: CuentaPendientes | null;
    /** **⚠ Ojo: condiciones especiales** (2026-12-04): lo de hoy y mañana, para la encargada de turno. */
    ojo?: OjoDeReserva[]; hoy?: string } | null>(null);
  useEffect(() => {
    fetch('/api/pendientes').then((r) => (r.ok ? r.json() : null)).then((j) => j && setCuentas(j)).catch(() => {});
  }, []);
  // **💰 Mis ventas** (2026-12-03): a quien vende, lo de su link personal. Se
  // pregunta una vez, solo si la cuenta cotiza (una lectura de Google); el
  // servidor dice si vende, y si no, la pestaña no se dibuja.
  const [ventas, setVentas] = useState<DatosVentas | null>(null);
  const rolYo = d?.yo.rol;
  useEffect(() => {
    if (!rolYo || !puede(rolYo as Rol, 'presupuestos')) return;
    fetch('/api/vendedores/mio').then((r) => (r.ok ? r.json() : null)).then((j) => j && setVentas(j)).catch(() => {});
  }, [rolYo]);

  /** La tarea como quedó en el servidor, sin recargar toda la lista. */
  const poner = (t: TareaVista) => setD((ya) => (ya ? { ...ya, tareas: ya.tareas.map((x) => (x.id === t.id ? t : x)) } : ya));
  const avisarHecha = (t: TareaVista, yoLaMande: boolean) => {
    if (relojDeshacer.current) clearTimeout(relojDeshacer.current);
    setRecien({ id: t.id, de: t.de, yoLaMande });
    relojDeshacer.current = setTimeout(() => setRecien(null), 8000);
  };
  const deshacer = async () => {
    if (!recien) return;
    setDeshaciendo(true);
    try {
      const r = await fetch('/api/tareas', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: recien.id, accion: 'reabrir', texto: '' })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo deshacer.');
      poner(j.tarea);
      setRecien(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeshaciendo(false);
    }
  };

  if (!d) {
    return (
      <div className="space-y-3">
        <BandaSeccion tono="cielo" icono="📋" seccion="Mi panel" titulo="Tareas y comentarios" ayuda={<Ayuda tema="tareas" />} />
        <p className={error ? 'text-rojo-texto' : 'text-hueso/70'}>{error || 'Cargando…'}</p>
      </div>
    );
  }

  const nombre = (u: string) => d.nombres[u] ?? u;
  // *Para* corto (2026-11-27): con varios destinos, los roles van por su nombre, sin *todos:*.
  const paraTexto = (para: string) => {
    if (para === PARA_TODOS) return 'todos';
    const roles = rolesDelDestino(para);
    const personas = personasDelDestino(para);
    const nombreRol = (rol: string) => d.roles.find((r) => r.rol === rol)?.nombre ?? rol;
    const partes = [...personas.map(nombre),
      ...roles.map((rol) => (roles.length + personas.length > 1 ? nombreRol(rol) : `todos: ${nombreRol(rol)}`)),
      ...externosDelDestino(para).map((x) => x.nombre),
      ...gruposDelDestino(para).map((g) => (g === 'equipo' ? 'todo el equipo' : 'los colaboradores'))];
    return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0] ?? '';
  };

  // **🤖 Copiar prompt** (2026-12-16, `lib/promptDesarrollo.ts`).
  const rolDe = (u: string) => {
    const p = d.personas.find((x) => x.usuario === u);
    return p ? NOMBRE_ROL[p.rol] ?? p.rol : '';
  };
  /** La pieza del prompt de una tarea (`t:ID`) o un comentario (`c:ID`). */
  const piezaDe = (clave: string): PiezaPrompt | null => {
    const id = clave.slice(2);
    if (clave.startsWith('t:')) {
      const t = d.tareas.find((x) => x.id === id);
      if (!t) return null;
      const c = com?.comentarios.find((x) => x.tarea === t.id);
      return piezaDeTarea(t, { nombre, rolDe,
        comentario: c ? { id: c.id, nombre: c.nombre, rol: c.rol, donde: c.donde, tipo: c.tipo, texto: c.texto, para: c.para } : undefined });
    }
    const c = com?.comentarios.find((x) => x.id === id);
    return c ? piezaDeComentario(c) : null;
  };
  /** Pone (o quita) la marca *🤖 En desarrollo* en la lista que se ve, con lo que respondió el servidor. */
  const ponerMarcas = (r: { tareas?: Record<string, string>; comentarios?: Record<string, { enDesarrollo: string; estado: string }> }) => {
    setD((ya) => (ya ? { ...ya, tareas: ya.tareas.map((t) => (r.tareas && t.id in r.tareas ? { ...t, enDesarrollo: r.tareas[t.id] } : t)) } : ya));
    setCom((ya) => (ya ? { ...ya, comentarios: ya.comentarios.map((c) => (r.comentarios && c.id in r.comentarios
      ? { ...c, enDesarrollo: r.comentarios[c.id].enDesarrollo, estado: r.comentarios[c.id].estado } : c)) } : ya));
  };
  /**
   * Copia el prompt, abre Claude Code en otra pestaña y las marca *En
   * desarrollo*. El portapapeles se pide antes de abrir la pestaña: el
   * navegador solo deja copiar mientras la página tiene el foco. Si no deja,
   * el prompt sale en una ventana para copiarlo a mano.
   */
  const copiarPrompt = async (claves: string[]) => {
    const piezas = claves.map(piezaDe).filter((x): x is PiezaPrompt => !!x);
    if (!piezas.length) return;
    const texto = armarPrompt(piezas, { hoy: d.hoy, empresa: d.empresa ?? { id: 'lo-pirque', nombre: 'Brasas de Lo Pirque' } });
    let copia: Promise<void> | null = null;
    try { copia = navigator.clipboard?.writeText(texto) ?? null; } catch { copia = null; }
    const pestana = window.open(DIRECCION_CLAUDE_CODE, '_blank');
    if (pestana) pestana.opener = null;
    let copio = false;
    try { if (copia) { await copia; copio = true; } } catch { /* el navegador no dejó: se copia a mano */ }
    if (!copio) setAMano(texto);
    setEligiendo(false);
    setElegidos([]);
    const ids = { tareas: piezas.filter((p) => p.clase === 'tarea').map((p) => p.id),
      comentarios: piezas.filter((p) => p.clase === 'comentario').map((p) => p.id) };
    // Las que ya estaban marcadas se quedan con su fecha: Deshacer solo saca las nuevas.
    const nuevas = { tareas: ids.tareas.filter((id) => !d.tareas.find((t) => t.id === id)?.enDesarrollo),
      comentarios: ids.comentarios.filter((id) => !com?.comentarios.find((c) => c.id === id)?.enDesarrollo) };
    setCopiado({ n: piezas.length, copio, nuevas });
    try {
      const r = await fetch('/api/desarrollo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ids) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo marcar En desarrollo.');
      ponerMarcas(j);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const deshacerMarca = async () => {
    if (!copiado) return;
    try {
      const r = await fetch('/api/desarrollo', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...copiado.nuevas, quitar: true }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo deshacer.');
      ponerMarcas(j);
      setCopiado(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const alternar = (clave: string) => setElegidos((ya) => (ya.includes(clave) ? ya.filter((x) => x !== clave) : [...ya, clave]));
  /** Lo que una tarjeta necesita para el prompt: nada si la cuenta no lo ve o la tarjeta no se puede mandar. */
  const paraPrompt = (clave: string, puede: boolean): ParaPrompt | undefined => (!d.desarrollo || !puede ? undefined : {
    eligiendo, elegido: elegidos.includes(clave), onElegir: () => alternar(clave), onCopiar: () => void copiarPrompt([clave])
  });
  const tareaParaPrompt = (t: TareaVista) => t.tipo === 'tarea' && estaAbierta(t);
  const comentarioParaPrompt = (c: Comentario) => c.estado !== 'Resuelto' && c.estado !== 'No se hará' && !c.tarea;

  const verEquipo = persona === DEL_EQUIPO;
  const elegida = d.personas.find((p) => p.usuario === persona);
  const base = elegida ? tareasDePersona(d.tareas, elegida) : d.tareas;
  // Con una persona elegida, las pestañas se leen desde ella: lo que le toca y lo que mandó.
  const quien: Cuenta = elegida ? { usuario: elegida.usuario, rol: elegida.rol } : d.yo;
  const abiertas = base.filter(estaAbierta);
  const notas = abiertas.filter((t) => t.tipo === 'nota' && laMande(t, quien));
  const sinNotas = abiertas.filter((t) => t.tipo !== 'nota');
  const paraMi = sinNotas.filter((t) => leToca(t, quien));
  // Lo que mandó y espera a otro; y lo que llegó a su rol y espera a quien lo mandó.
  const mande = sinNotas.filter((t) => !leToca(t, quien) && (laMande(t, quien) || (t.tipo === 'tarea' && esParaMi(t, quien))));
  // *Para mí* junta lo que le toca y los avisos vigentes que le llegaron.
  const paraMiTodo = [...paraMi, ...sinNotas.filter((t) => t.tipo === 'aviso' && esParaMi(t, quien)
    && !laMande(t, quien) && !paraMi.includes(t))];
  const delEquipo = d.venTodas && !elegida
    ? sinNotas.filter((t) => !leToca(t, quien) && !laMande(t, quien) && !esParaMi(t, quien)) : [];
  const cerradas = base.filter((t) => !estaAbierta(t));
  // Lo hecho, al pie de cada pestaña: lo que era para él, lo que mandó, sus notas.
  const hechoMi = cerradas.filter((t) => t.tipo !== 'nota' && esParaMi(t, quien) && !laMande(t, quien));
  const hechoMande = cerradas.filter((t) => t.tipo !== 'nota' && laMande(t, quien));
  const hechoNotas = cerradas.filter((t) => t.tipo === 'nota' && laMande(t, quien));
  const hechoEquipo = cerradas.filter((t) => t.tipo !== 'nota' && !laMande(t, quien) && !esParaMi(t, quien));

  // **Los comentarios de 💬, en las mismas pestañas**: al administrador le
  // tocan los nuevos y los que siguen en curso; a quien lo escribió, la
  // respuesta que no ha visto. Con una persona elegida no se mezclan.
  const coms: Comentario[] = elegida || !com ? [] : com.comentarios;
  const cerrado = (c: Comentario) => c.estado === 'Resuelto' || c.estado === 'No se hará';
  const comParaMi = coms.filter((c) => (com?.todos ? !cerrado(c) : respuestaSinVer(c)));
  const comMande = coms.filter((c) => !com?.todos && !cerrado(c) && !respuestaSinVer(c));
  const comHechos = coms.filter((c) => cerrado(c) && !comParaMi.includes(c));

  const tarjetas = (lista: TareaVista[], comentarios: Comentario[] = []) => (
    <ul className={LISTA_TARJETAS}>
      {lista.map((t) => (
        <TarjetaTarea key={t.id} t={t} d={d} nombre={nombre} paraTexto={paraTexto} onCambio={cargar}
          onPoner={poner} onHecha={avisarHecha} prompt={paraPrompt(`t:${t.id}`, tareaParaPrompt(t))} />
      ))}
      {com && comentarios.map((c) => <TarjetaComentario key={c.id} c={c} d={com} onCambio={cargarComentarios}
        prompt={paraPrompt(`c:${c.id}`, comentarioParaPrompt(c))} />)}
    </ul>
  );

  const PESTANAS: { id: Pestana; icono: string; nombre: string; corto: string; tono: TonoGrupo; n?: number; rojo?: boolean; vacia: string;
    lista: TareaVista[]; comentarios?: Comentario[]; hecho: TareaVista[]; comHecho?: Comentario[] }[] = verEquipo ? [
    { id: 'equipo', icono: '👥', nombre: 'Del equipo', corto: 'Del equipo', tono: 'anil', n: delEquipo.length, lista: delEquipo,
      hecho: hechoEquipo, vacia: 'Nadie tiene nada abierto entre otros.' }
  ] : [
    { id: 'mi', icono: '👉', nombre: elegida ? `Le toca a ${elegida.nombre}` : 'Para mí', corto: elegida ? 'Le toca' : 'Para mí',
      tono: 'cielo', rojo: true, n: paraMi.length + comParaMi.length, lista: paraMiTodo, comentarios: comParaMi,
      hecho: hechoMi, comHecho: comHechos, vacia: 'No tienes nada pendiente.' },
    { id: 'mande', icono: '📤', nombre: elegida ? 'Lo que mandó' : 'Lo que mandé', corto: elegida ? 'Mandó' : 'Mandé', tono: 'morado',
      n: mande.length + comMande.length, lista: mande, comentarios: comMande, hecho: hechoMande,
      vacia: 'Nada tuyo esperando a otro.' },
    ...(elegida ? [] : [{ id: 'notas' as const, icono: '📝', nombre: 'Mis notas', corto: 'Notas', tono: 'oro' as const, n: notas.length,
      lista: notas, hecho: hechoNotas, vacia: 'Tu bloc está vacío. Escribe arriba con 📝 Nota para mí.' }]),
    // **💰 Mis ventas** (2026-12-03): lo de su link personal, en rosado (el de
    // las cotizaciones). Sin número: no es una lista de pendientes.
    ...(ventas?.vende && !elegida ? [{ id: 'ventas' as const, icono: '💰', nombre: 'Mis ventas', corto: 'Ventas', tono: 'rosa' as const,
      lista: [], hecho: [], vacia: '' }] : [])
  ];
  const actual = PESTANAS.find((x) => x.id === pestana) ?? PESTANAS[0];
  const gerencia = puede(d.yo.rol as Rol, 'estadisticas') && !elegida;
  const paraMiN = PESTANAS[0].n ?? 0;
  // Cuántas de la pestaña se pueden mandar a un prompt: con dos o más, la banda ofrece elegir varias.
  const paraElegir = actual.lista.filter(tareaParaPrompt).length + (actual.comentarios ?? []).filter(comentarioParaPrompt).length;

  return (
    <div className="space-y-3">
      <BandaSeccion tono="cielo" icono="📋" seccion="Mi panel" titulo="La libreta del equipo" ayuda={<Ayuda tema="tareas" />} />

      {/* **⚠ Ojo: condiciones especiales** (2026-12-04, lo pidió el cliente):
          una reserva de hoy o de mañana con *Qué incluye* o *Bebestibles*
          cambiados en su cotización. Arriba de todo: es lo primero que ve la
          encargada de turno al entrar. */}
      {/* **La ventana de las cotizaciones del sitio, también acá** (2026-12-18,
          lo pidió el cliente: *"una solución más drástica para las cotizaciones
          que entran por el sitio web"*). Desde el 2026-12-03 todos entran a
          *Mi panel*, y la ventana salía solo en Reservas y Cotizaciones. La
          libreta se refresca cada dos minutos: una que entra mientras se mira
          salta en el momento. La llave cambia si llega otra, así una cerrada
          con *Después* no tapa a la nueva. */}
      {!!d.delSitio?.length && (
        <AvisoCotizacionesSitio key={d.delSitio.map((a) => a.id).join()} avisos={d.delSitio}
          onCambio={() => void cargar()} />
      )}
      {gerencia && (
        <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Qué ver en Mi panel" data-secciones-panel>
          {([['com', '💬', 'Comunicaciones', 'Tareas, avisos, comentarios y pendientes', 'cielo'],
            ['est', '📊', 'Estadísticas', 'Ventas, reservas, equipo, caja y resultado', 'anil']] as const).map(([id, icono, nombre, bajada, tono]) => (
            <button key={id} type="button" role="tab" aria-selected={seccion === id} onClick={() => elegirSeccion(id)}
              data-seccion-panel={id}
              className={`tecla flex min-h-[64px] items-center gap-1.5 rounded-2xl border-[3px] px-2 py-2 text-left sm:gap-3 sm:px-4 ${seccion === id
                ? (tono === 'cielo' ? 'border-cielo-fuerte bg-cielo text-tinta' : 'border-anil-fuerte bg-anil text-tinta')
                : 'border-hueso/40 bg-panel hover:border-oro/60'}`}>
              <span aria-hidden className="text-[22px] sm:text-[30px]">{icono}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-extrabold leading-tight max-[379px]:text-[14px] sm:text-[20px]">{nombre}</span>
                <span className={`hidden text-[13px] leading-tight sm:block ${seccion === id ? 'text-tinta/80' : 'text-hueso/70'}`}>{bajada}</span>
              </span>
              {id === 'com' && !!paraMiN && (
                <span className="rounded-full bg-rojo-fuerte px-2 text-[15px] font-bold tabular-nums text-white">{paraMiN}</span>
              )}
            </button>
          ))}
        </div>
      )}
      {gerencia && seccion === 'est' && <EstadisticasGerencia />}

      <div className={gerencia && seccion === 'est' ? 'hidden' : 'space-y-3'} role={gerencia ? 'tabpanel' : undefined} data-comunicaciones>
      {!!cuentas?.ojo?.length && !elegida && (
        <AvisoOjo reservas={cuentas.ojo} hoy={cuentas.hoy ?? ''} enlace={(f) => `/dia/${f}`} />
      )}

      {/* **Los pendientes de cada pantalla, desde acá** (2026-12-01, lo pidió
          el cliente: *Mi panel* los junta). Cada botón lleva a su pantalla con
          *🔔 Pendientes* ya abierto; al encargado de pagos, además, a quién
          falta pagarle (`CasillerosPagos`). */}
      {d.yo.rol === 'pagos' && <CasillerosPagos soloPorPagar />}
      {/* **📲 Tenlo como app** (2026-12-18, lo pidió el cliente: *"tiene que
          aparecer también cuando los vendedores se meten por panel"*): a quien
          cotiza, mientras no lo tenga instalado. En iPhone es además lo que
          deja activar los avisos. */}
      {puede(d.yo.rol as Rol, 'presupuestos') && !elegida && (
        <InstalarComoApp clave="blp-app-panel" que="tu panel" relleno={false} className="max-w-2xl"
          despues="Ábrelo desde el ícono y aprieta 🔔 Activar avisos al celular." />
      )}
      <div className="flex flex-wrap gap-2 empty:hidden [&>*]:w-full sm:[&>*]:w-auto" data-fila-propia>
        {puede(d.yo.rol as Rol, 'ver') && (
          <AccesoPendientes href="/reservas?pendientes=1" donde="Reservas" cuenta={cuentas?.reservas} />
        )}
        {puede(d.yo.rol as Rol, 'presupuestos') && (
          <AccesoPendientes href="/presupuestos?pendientes=1" donde="Cotizaciones" cuenta={cuentas?.cotizaciones} />
        )}
        {/* **💰 Mis ventas, en la fila de los pendientes** (2026-12-03, lo
            pidió el cliente: *"tiene que estar en un lugar más destacado"*,
            *"en la misma fila de pendientes"*): el mismo tamaño, en rosado.
            Abre la pestaña de abajo y baja hasta ella; ya no está entre las
            pestañas, así no va dos veces. */}
        {/* **🔔 Avisos al celular** (2026-12-18): para quien cotiza, el aviso de
            cada cotización del sitio que le toca, aunque el panel esté cerrado. */}
        {puede(d.yo.rol as Rol, 'presupuestos') && !elegida && <AvisosCelular />}
        {ventas?.vende && !elegida && (
          <button type="button" data-acceso-ventas aria-pressed={pestana === 'ventas'}
            onClick={() => {
              elegir('ventas');
              requestAnimationFrame(() => document.querySelector('[role="tabpanel"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            }}
            className={`${BOTON_PENDIENTES} border-rosa-fuerte ${pestana === 'ventas' ? 'bg-rosa text-tinta ring-2 ring-oro/60' : 'bg-rosa/[0.12] text-rosa-texto'}`}>
            <span aria-hidden>💰</span> Mis ventas
            <span aria-hidden className="text-[13px] opacity-70">{pestana === 'ventas' ? '▾' : '→'}</span>
          </button>
        )}
      </div>

      {/* Escribir, sin ventana (2026-12-02), **debajo de los pendientes**
          (2026-12-03, lo pidió el cliente: *"intercambiar pendientes y
          mensaje/tarea"*). */}
      {/* **Sin `overflow-hidden`** (2026-12-07, lo marcó el cliente con una
          foto: *"aquí se corta el popup donde elijo la persona"*): la caja
          recortaba la lista de *👤 Otra persona…* y *🧑‍🍳 Del equipo…*, que
          flotan bajo su botón. Ahora flotan enteras sobre las pestañas, y la
          banda lleva sus propias esquinas redondas. */}
      <section className={marcoGrupo('oro')} data-escribir>
        <NuevaTarea d={d} enLinea onCerrar={() => {}} onListo={() => void cargar()} />
      </section>
      {error && <p className="text-[15px] text-rojo-texto">{error}</p>}

      {/* **Las pestañas** (2026-12-02, etapa 2): qué mirar. La elegida va
          rellena de su color —el mismo de la banda de abajo—; el número de
          *Para mí*, en rojo si hay algo. */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className={`grid gap-2 sm:flex sm:flex-wrap ${PESTANAS.filter((x) => x.id !== 'ventas').length === 3 ? 'grid-cols-3'
          : PESTANAS.filter((x) => x.id !== 'ventas').length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}
          role="tablist" aria-label="Qué mirar" data-pestanas>
          {PESTANAS.filter((x) => x.id !== 'ventas').map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === actual.id}
              onClick={() => { elegir(x.id); setVerHecho(false); }}
              className={`tecla flex min-h-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-xl border-[3px] px-1 text-[15px] font-bold sm:justify-start sm:gap-2 sm:px-3 ${x.id === actual.id
                ? `${TONO_PESTANA[x.tono]} text-tinta` : 'border-hueso/50 bg-panel hover:border-oro/60'}`}>
              <span aria-hidden className="max-[400px]:hidden">{x.icono}</span>
              <span className="sm:hidden">{x.corto}</span><span className="hidden sm:inline">{x.nombre}</span>
              {x.n !== undefined && (
                <span className={`rounded-full px-1.5 text-[14px] tabular-nums sm:px-2 ${x.rojo && x.n > 0
                  ? 'bg-rojo-fuerte text-white' : x.id === actual.id ? 'bg-tinta text-hueso' : 'bg-hueso/15'}`}>{x.n}</span>
              )}
            </button>
          ))}
        </div>
        {/* **Del equipo y Por persona, en un solo botón** (2026-12-03): lo
            abierto entre otros, o lo de una persona. Solo para quien ve a todos. */}
        {d.venTodas && (
          <div className="sm:ml-auto max-sm:[&>button]:w-full max-sm:[&>div>button]:w-full">
            <FiltroConBuscador texto="👥 De otra persona…" icono="👥" elegido={persona}
              nombre={verEquipo ? 'Todo el equipo' : elegida?.nombre}
              cuantos={elegida ? base.length : verEquipo ? delEquipo.length : undefined}
              opciones={[{ id: DEL_EQUIPO, nombre: 'Todo el equipo', detalle: 'Lo abierto entre otros' },
                ...d.personas.map((p) => ({ id: p.usuario, nombre: p.nombre,
                  detalle: d.roles.find((r) => r.rol === p.rol)?.nombre }))]}
              onElegir={(id) => { setPersona(id); setVerHecho(false); if (id === DEL_EQUIPO) elegir('equipo'); else if (pestana === 'equipo') elegir('mi'); }}
              onSoltar={() => { setPersona(''); setVerHecho(false); if (pestana === 'equipo') elegir('mi'); }}
              etiqueta="Buscar persona" vacia="No hay cuentas activas." />
          </div>
        )}
      </div>

      {/* Sin `overflow-hidden`, como *Escribir*: la lista de *👤 Otra
          persona…* de un comentario que se pasa a tarea flota bajo su botón. */}
      <section className={marcoGrupo(actual.tono)} role="tabpanel" data-pestana={actual.id}>
        <BandaGrupo tono={actual.tono} icono={actual.icono} titulo={actual.nombre} cuantos={actual.n} className="rounded-t-[13px]">
          {/* **🤖 Varias en un prompt** (2026-12-16): enciende la casilla de cada tarjeta. */}
          {d.desarrollo && (eligiendo || paraElegir >= 2) && actual.id !== 'ventas' && (
            <button type="button" aria-pressed={eligiendo} data-elegir-prompt
              onClick={() => { setEligiendo((v) => !v); setElegidos([]); }}
              className={`tecla min-h-[36px] shrink-0 rounded-xl border-2 px-2.5 text-[14px] font-bold normal-case tracking-normal ${eligiendo
                ? 'border-tinta bg-tinta text-hueso' : 'border-tinta/70 bg-panel text-hueso hover:border-tinta'}`}>
              {eligiendo ? '✕ Cancelar' : <><span className="sm:hidden">🤖 Varias</span><span className="hidden sm:inline">🤖 Varias en un prompt</span></>}
            </button>
          )}
        </BandaGrupo>
        <div className="space-y-3 p-3">
          {actual.id === 'ventas' && ventas ? <MisVentas datos={ventas} />
            : actual.lista.length + (actual.comentarios?.length ?? 0) ? tarjetas(actual.lista, actual.comentarios) : <p className="text-[15px] text-hueso/75">{actual.vacia}</p>}
          {/* **Lo hecho, al pie de cada lista** (2026-12-03): plegado. */}
          {actual.id !== 'ventas' && actual.hecho.length + (actual.comHecho?.length ?? 0) > 0 && (
            <div className="space-y-3 border-t-2 border-hueso/20 pt-3" data-hecho>
              <button type="button" aria-expanded={verHecho} onClick={() => setVerHecho((v) => !v)}
                className="max-lg:w-full boton min-h-[40px] border-verde-fuerte px-3 font-semibold text-verde-texto">
                {verHecho ? '▴ Ocultar lo hecho' : `✓ Ver lo hecho (${actual.hecho.length + (actual.comHecho?.length ?? 0)})`}
              </button>
              {verHecho && tarjetas(actual.hecho, actual.comHecho)}
            </div>
          )}
        </div>
      </section>

      {/* **Elegir varias** (2026-12-16): la barra de abajo, con cuántas van y el botón. */}
      {eligiendo && (
        <div role="region" aria-label="Elegir para el prompt" data-barra-prompt
          className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl border-[3px] border-morado-fuerte bg-panel px-3 py-2 text-[15px] shadow-lg lg:inset-x-auto lg:bottom-4 lg:left-1/2 lg:flex lg:-translate-x-1/2">
          <span className="col-span-2 font-semibold">🤖 {elegidos.length} {elegidos.length === 1 ? 'elegida' : 'elegidas'}</span>
          <button type="button" disabled={!elegidos.length} onClick={() => void copiarPrompt(elegidos)}
            className="boton min-h-[44px] border-morado-fuerte px-4 font-semibold text-morado-texto disabled:opacity-50">
            🤖 Copiar prompt{elegidos.length > 1 ? ` de ${elegidos.length}` : ''}
          </button>
          <button type="button" onClick={() => { setEligiendo(false); setElegidos([]); }} className="boton min-h-[44px] px-3">Cancelar</button>
        </div>
      )}

      {/* **Lo recién copiado** (2026-12-16): queda hasta cerrarlo, para volver a abrir Claude Code o deshacer la marca. */}
      {copiado && !eligiendo && (
        <div role="status" data-prompt-copiado
          className={`fixed inset-x-3 ${recien ? 'bottom-20' : 'bottom-3 lg:bottom-4'} z-40 grid grid-cols-[1fr_1fr_auto] items-center gap-2 rounded-xl border-[3px] border-morado-fuerte bg-panel px-3 py-2 text-[15px] shadow-lg lg:inset-x-auto lg:left-1/2 lg:flex lg:-translate-x-1/2`}>
          <span className="col-span-3">
            {copiado.copio ? '✓ Prompt copiado' : 'Prompt listo'}{copiado.n > 1 ? ` (${copiado.n})` : ''} · 🤖 En desarrollo.{' '}
            {copiado.copio ? 'Pégalo en Claude Code.' : 'Cópialo de la ventana.'}
          </span>
          <a href={DIRECCION_CLAUDE_CODE} target="_blank" rel="noopener noreferrer" className="boton min-h-[40px] px-3 font-semibold">↗ <span className="hidden sm:inline">Abrir </span>Claude Code</a>
          {copiado.nuevas.tareas.length + copiado.nuevas.comentarios.length > 0 ? (
            <button type="button" onClick={() => void deshacerMarca()} className="boton min-h-[40px] px-3">
              ↺ Deshacer<span className="hidden sm:inline"> la marca</span>
            </button>
          ) : <span />}
          <button type="button" onClick={() => setCopiado(null)} aria-label="Cerrar" className="boton min-h-[40px] min-w-[40px] px-2">✕</button>
        </div>
      )}

      {/* Si el navegador no dejó copiar, el prompt para copiarlo a mano. */}
      {aMano && <PromptAMano texto={aMano} onCerrar={() => setAMano('')} />}

      {recien && (
        <div role="status" data-deshacer
          className="fixed bottom-4 left-1/2 z-40 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-xl border-2 border-verde-fuerte bg-panel px-3 py-2 text-[15px] shadow-lg">
          <span>✓ Hecha.{recien.yoLaMande ? '' : ` ${nombre(recien.de)} ya lo ve.`}</span>
          <button type="button" onClick={() => void deshacer()} disabled={deshaciendo} className="boton min-h-[40px] px-3 font-semibold">
            {deshaciendo ? 'Deshaciendo…' : '↺ Deshacer'}
          </button>
        </div>
      )}
      </div>
    </div>
  );
}

/**
 * **El prompt, para copiarlo a mano** (2026-12-16): sale solo si el navegador
 * no dejó copiar al portapapeles. El texto viene entero y elegido.
 */
function PromptAMano({ texto, onCerrar }: { texto: string; onCerrar: () => void }) {
  const caja = useRef<HTMLTextAreaElement | null>(null);
  const [listo, setListo] = useState(false);
  useEffect(() => { caja.current?.select(); }, []);
  const copiar = async () => {
    caja.current?.select();
    try { await navigator.clipboard.writeText(texto); setListo(true); } catch {
      try { setListo(document.execCommand('copy')); } catch { setListo(false); }
    }
  };
  return (
    <Dialogo titulo="🤖 El prompt para Claude Code" onCerrar={onCerrar} ancho="max-w-3xl">
      <div className="space-y-3" data-ficha>
        <p className="text-[15px] text-hueso/80">Tu navegador no dejó copiarlo solo. Cópialo de acá y pégalo en Claude Code.</p>
        <textarea ref={caja} readOnly value={texto} rows={14} aria-label="El prompt"
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-xl border-2 border-hueso/25 bg-tinta px-3 py-2 font-mono text-[13px] leading-snug" />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => void copiar()} className="boton min-h-[44px] border-morado-fuerte px-4 font-semibold text-morado-texto">
            {listo ? '✓ Copiado' : '📋 Copiar'}
          </button>
          <a href={DIRECCION_CLAUDE_CODE} target="_blank" rel="noopener noreferrer" className="boton min-h-[44px] px-3">↗ Abrir Claude Code</a>
          <button type="button" onClick={onCerrar} className="boton min-h-[44px] px-3">Listo</button>
        </div>
      </div>
    </Dialogo>
  );
}

/** El id de *Todo el equipo* en *👥 De otra persona…*: no es una cuenta. */
const DEL_EQUIPO = '__equipo';

/** El relleno de la pestaña elegida: el color de su sección. */
const TONO_PESTANA: Record<TonoGrupo, string> = {
  neutro: 'border-hueso/60 bg-hueso/75', verde: 'border-verde-fuerte bg-verde', cielo: 'border-cielo-fuerte bg-cielo',
  rosa: 'border-rosa-fuerte bg-rosa', ambar: 'border-ambar-fuerte bg-ambar', morado: 'border-morado-fuerte bg-morado',
  oro: 'border-oro bg-oro', anil: 'border-anil-fuerte bg-anil', cafe: 'border-cafe-fuerte bg-cafe'
};

const TEXTO_ACCION: Record<AccionTarea, { boton: string; confirmar: string; pide: string; obligatorio: boolean }> = {
  hecha: { boton: '✓ Hecha', confirmar: '✓ Marcar hecha', pide: 'Una nota, si quieres (opcional)', obligatorio: false },
  comentar: { boton: 'Responder', confirmar: 'Enviar', pide: 'Responder', obligatorio: true },
  visto: { boton: '👍 Visto', confirmar: '👍 Visto', pide: '', obligatorio: false },
  preguntar: { boton: '❓ Preguntar', confirmar: 'Mandar la pregunta', pide: '¿Qué te falta saber?', obligatorio: true },
  responder: { boton: '↩ Contestar', confirmar: 'Mandar la respuesta', pide: 'Tu respuesta', obligatorio: true },
  anular: { boton: '✕ Anular', confirmar: '✕ Anular la tarea', pide: 'Por qué, si quieres (opcional)', obligatorio: false },
  reabrir: { boton: '↺ Reabrir', confirmar: '↺ Reabrir', pide: 'Qué quedó a medias (opcional)', obligatorio: false }
};

const PALABRA_MENSAJE: Record<string, string> = {
  nota: 'la dio por hecha', cambio: 'cambió la tarea', pregunta: 'preguntó', respuesta: 'contestó', mensaje: '', anulada: 'la anuló', reabierta: 'la reabrió'
};

/**
 * Los links del texto, que se puedan apretar (2026-11-27, lo pidió el
 * cliente con una tarea llena de links a las promociones). Abren en otra
 * pestaña; lo demás queda como texto.
 */
function ConLinks({ texto }: { texto: string }) {
  const partes = texto.split(/(https?:\/\/[^\s]+)/g);
  return <>{partes.map((x, i) => (i % 2
    ? <a key={i} href={x} target="_blank" rel="noopener noreferrer" className="break-all text-cielo-texto underline underline-offset-2">{x}</a>
    : <span key={i}>{x}</span>))}</>;
}

function TarjetaTarea({ t, d, nombre, paraTexto, onCambio, onPoner, onHecha, prompt }: {
  t: TareaVista; d: Datos; nombre: (u: string) => string; paraTexto: (p: string) => string; onCambio: () => Promise<void>;
  onPoner: (t: TareaVista) => void; onHecha: (t: TareaVista, yoLaMande: boolean) => void;
  /** 🤖 Copiar prompt (2026-12-16): solo para el administrador, en una tarea abierta. */
  prompt?: ParaPrompt;
}) {
  const [respuesta, setRespuesta] = useState('');
  const [accion, setAccion] = useState<AccionTarea | ''>('');
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const atrasada = estaAtrasada(t, d.hoy);
  const abierta = estaAbierta(t);
  // A la vista quedan anular y reabrir: hecha es la casilla, y preguntar y
  // contestar son escribir en el hilo (2026-12-02).
  const acciones = (['anular', 'reabrir'] as AccionTarea[]).filter((a) => puedeHacer(t, d.yo, a));
  const marcable = puedeHacer(t, d.yo, 'hecha');
  const esAviso = t.tipo === 'aviso', esNota = t.tipo === 'nota';
  const porVer = puedeHacer(t, d.yo, 'visto');
  // **Quiénes lo vieron** (2026-12-02): de cuántos, para quien lo mandó y quien ve todas.
  const destinatarios = !esAviso ? [] : [
    ...d.personas.filter((p) => p.usuario !== t.de && esParaMi(t, { usuario: p.usuario, rol: p.rol })).map((p) => p.usuario),
    ...(d.equipo ?? []).filter((n) => esParaMi(t, { usuario: n, rol: 'link', clase: 'equipo' })),
    ...(d.extras ?? []).filter((n) => esParaMi(t, { usuario: n, rol: 'link', clase: 'extra' }))];
  const vieron = t.vistoPor.filter((v) => v !== t.de);
  const escribe = puedeHacer(t, d.yo, 'comentar');
  const enlace = destinoDelEnlace(t.enlace);
  // Quien la mandó y no la tiene: la da por resuelta (2026-11-28).
  const resuelvoYo = !esParaMi(t, d.yo);

  /** Una acción, de un toque: lo que vuelve del servidor reemplaza la tarea, sin recargar la lista. */
  const hacer = async (cual: AccionTarea, conTexto: string) => {
    setEnviando(true);
    setError('');
    try {
      const r = await fetch('/api/tareas', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: t.id, accion: cual, texto: conTexto })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo guardar.');
      setAccion('');
      setTexto('');
      if (cual === 'comentar') setRespuesta('');
      if (j.tarea) onPoner(j.tarea); else await onCambio();
      if (cual === 'hecha') onHecha(t, laMande(t, d.yo));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnviando(false);
    }
  };
  const mandar = async () => { if (accion) await hacer(accion, texto); };

  const estado = t.estado === ESTADO_TAREA.pregunta
    ? <span className="rounded-full border-2 border-ambar-fuerte px-2 text-[13px] font-semibold text-ambar-texto">❓ Pregunta</span>
    : t.estado === ESTADO_TAREA.hecha
      ? <span className="rounded-full border border-verde-fuerte bg-verde/15 px-2 text-[13px] font-semibold text-verde-texto">✓ Hecha</span>
      : t.estado === ESTADO_TAREA.anulada
        ? <span className="rounded-full border border-dashed border-hueso/50 px-2 text-[13px] text-hueso/75">Anulada</span>
        : null;

  return (
    <li className={`${marcoTarjeta(false, atrasada ? 'rojo' : abierta ? 'normal' : 'apagada', atrasada, true)} space-y-2 p-3`}
        data-tarea={t.id}>
      <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
        {/* Con *🤖 Varias en un prompt* encendido, la casilla de elegir va donde va la de Hecha. */}
        {prompt?.eligiendo && <CasillaPrompt elegido={prompt.elegido} onElegir={prompt.onElegir} />}
        {!prompt?.eligiendo && esAviso && (porVer ? (
          <button type="button" onClick={() => void hacer('visto', '')} disabled={enviando} data-visto
            aria-label="Marcar visto" title="Marcar visto"
            className="tecla grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[3px] border-cielo-fuerte bg-panel text-[20px] hover:bg-cielo/15 disabled:opacity-60">
            <span aria-hidden>👍</span>
          </button>
        ) : (
          <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ambar/20 text-[20px]">📣</span>
        ))}
        {marcable && !prompt?.eligiendo && (
          <button type="button" onClick={() => void hacer('hecha', '')} disabled={enviando} data-casilla
            aria-label={resuelvoYo ? 'Dar por resuelta' : 'Marcar hecha'} title={resuelvoYo ? 'Dar por resuelta' : 'Marcar hecha'}
            className="tecla grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[3px] border-verde-fuerte bg-panel text-[22px] font-bold text-verde-texto hover:bg-verde/15 disabled:opacity-60">
            <span aria-hidden className={enviando ? '' : 'opacity-0 hover:opacity-60'}>✓</span>
          </button>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <p className="whitespace-pre-line text-[16px] font-semibold leading-snug"><ConLinks texto={t.que} /></p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-hueso/75">
            {esNota ? <span>📝 Nota tuya</span>
              : <span>De <b className="text-hueso">{nombre(t.de)}</b> para <b className="text-hueso">{paraTexto(t.para)}</b></span>}
            <span className="text-hueso/65">{cuandoCorto(t.creada)}</span>
            {t.plazo && (
              <span className={`rounded-full px-2 text-[13px] font-semibold ${atrasada
                ? 'border-2 border-rojo-fuerte bg-rojo/10 text-rojo-texto'
                : t.plazo === d.hoy ? 'border-2 border-ambar-fuerte text-ambar-texto' : 'border border-hueso/40'}`}>
                {atrasada ? `Atrasada: era para el ${diaCorto(t.plazo)}` : t.plazo === d.hoy ? 'Para hoy' : `Para el ${diaCorto(t.plazo)}`}
              </span>
            )}
            {estado}
            {abierta && t.enDesarrollo && <MarcaDesarrollo marca={t.enDesarrollo} />}
            {enlace && <a href={enlace.href} className="tecla rounded-full border border-cielo/60 px-2 text-[13px] text-cielo-texto underline-offset-2 hover:underline">{enlace.texto}</a>}
          </p>
          {esAviso && (laMande(t, d.yo) || d.venTodas) && (
            <p className="text-[14px] text-hueso/75" data-visto-por>
              👁 Visto por <b className="text-hueso">{vieron.length}{destinatarios.length ? ` de ${destinatarios.length}` : ''}</b>
              {vieron.length > 0 && <>: {vieron.map(nombre).join(', ')}</>}
            </p>
          )}
          {esAviso && !porVer && !laMande(t, d.yo) && loVio(t, d.yo) && (
            <p className="text-[14px] font-semibold text-verde-texto">✓ Lo viste</p>
          )}
          {!abierta && t.cerradaPor && (
            <p className="text-[14px] text-hueso/70">
              {t.estado === ESTADO_TAREA.hecha ? (esNota ? 'Lista' : 'Hecha') : esAviso ? 'Retirado' : 'Anulada'} por {nombre(t.cerradaPor)} · {cuandoCorto(t.cerrada)}
            </p>
          )}
        </div>
        </div>
        {(acciones.length > 0 || puedeEditar(t, d.yo) || (prompt && !prompt.eligiendo)) && !accion && (
          <div className="flex flex-wrap gap-2 max-lg:grid max-lg:grid-cols-2 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 lg:justify-end">
            {prompt && !prompt.eligiendo && <BotonPrompt onCopiar={prompt.onCopiar} />}
            {puedeEditar(t, d.yo) && (
              <button type="button" onClick={() => setEditando(true)} className="boton min-h-[40px] px-3">✎ Editar</button>
            )}
            {acciones.map((a) => (
              <button key={a} type="button" disabled={enviando}
                onClick={() => { if (a === 'reabrir') void hacer('reabrir', ''); else { setAccion(a); setTexto(''); setError(''); } }}
                className="boton min-h-[40px] px-3">
                {a === 'anular' && esAviso ? '✕ Retirar' : a === 'anular' && esNota ? '✕ Borrar' : TEXTO_ACCION[a].boton}
              </button>
            ))}
          </div>
        )}
      </div>

      {t.conversacion.some((m) => m.texto) && (
        <ul className="space-y-1 rounded-r-lg border-l-4 border-cielo-fuerte bg-cielo/[0.07] py-1 pl-3 pr-2">
          {t.conversacion.filter((m) => m.texto).map((m, i) => (
            <li key={i} className="text-[14px] leading-snug">
              <span className="text-hueso/65">{[nombre(m.quien), PALABRA_MENSAJE[m.tipo]].filter(Boolean).join(' ')} · {cuandoCorto(m.cuando)}: </span>
              <span><ConLinks texto={m.texto} /></span>
            </li>
          ))}
        </ul>
      )}

      {escribe && !accion && (
        <form className="flex items-center gap-2" data-responder
          onSubmit={(e) => { e.preventDefault(); if (respuesta.trim() && !enviando) void hacer('comentar', respuesta); }}>
          <input value={respuesta} onChange={(e) => setRespuesta(e.target.value)} maxLength={LARGO_TAREA}
            placeholder="Responder…" aria-label="Responder en esta tarea"
            className={`${CAMPO} min-h-[40px] py-1.5 text-[15px]`} />
          <button type="submit" disabled={enviando || !respuesta.trim()} className="boton min-h-[40px] px-3">Enviar</button>
        </form>
      )}

      {accion && (
        <div className="space-y-2 rounded-xl border-2 border-hueso/25 p-2">
          <label className="block">
            <span className="mb-1 block text-[14px] font-semibold text-hueso/80">{TEXTO_ACCION[accion].pide}</span>
            <textarea autoFocus rows={2} maxLength={LARGO_TAREA} value={texto} onChange={(e) => setTexto(e.target.value)}
              className={CAMPO} />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => void mandar()}
              disabled={enviando || (TEXTO_ACCION[accion].obligatorio && !texto.trim())}
              className="boton min-h-[44px] border-oro px-4 font-semibold">
              {enviando ? 'Guardando…' : accion === 'anular' && esAviso ? '✕ Retirar el aviso'
                : accion === 'anular' && esNota ? '✕ Borrar la nota' : TEXTO_ACCION[accion].confirmar}
            </button>
            <button type="button" onClick={() => setAccion('')} className="boton min-h-[44px] px-3">Cancelar</button>
            <span className="text-[14px] text-hueso/70">
              {esNota ? 'Se va de tu bloc.' : esAviso ? 'Deja de verse para todos.' : 'Se cierra para todos.'}
            </span>
          </div>
        </div>
      )}
      {error && <p className="text-[14px] text-rojo-texto">{error}</p>}
      {editando && (
        <NuevaTarea d={d} tarea={t} onCerrar={() => setEditando(false)}
          onListo={() => { setEditando(false); void onCambio(); }} />
      )}
    </li>
  );
}

function NuevaTarea({ d, tarea, enLinea, onCerrar, onListo }: {
  d: Datos; tarea?: TareaVista; enLinea?: boolean; onCerrar: () => void; onListo: () => void;
}) {
  // *Un rol…* va plegado en la libreta (2026-12-02): se abre con su botón, o si ya hay uno elegido.
  const [verRoles, setVerRoles] = useState(false);
  // **Qué es** (2026-12-02, etapa 2): una tarea, un aviso o una nota para uno. Al editar, el que ya tiene.
  const [tipo, setTipo] = useState<TipoTarea>(tarea?.tipo ?? 'tarea');
  const esAviso = tipo === 'aviso', esNota = tipo === 'nota';
  // **A varios a la vez** (2026-11-27): personas y roles juntos, una sola tarea.
  // Con `tarea`, la misma ventana edita una que ya se mandó (✎ Editar).
  const [para, setPara] = useState<string[]>(() => (tarea ? tarea.para.split('|').map((x) => x.trim()).filter(Boolean) : []));
  const aTodos = para.includes(PARA_TODOS);
  const [buscando, setBuscando] = useState(false);
  const [que, setQue] = useState(tarea?.que ?? '');
  /** **📱 También al celular** (2026-12-18): un aviso llega al teléfono solo si se marca. */
  const [alCelular, setAlCelular] = useState(false);
  const [plazo, setPlazo] = useState<string>(tarea?.plazo ?? '');
  const diaInicial = tarea?.enlace.startsWith('dia:') ? tarea.enlace.slice(4) : '';
  const [dia, setDia] = useState(diaInicial);
  // *Con qué día* va escondido detrás de su botón (2026-11-27): a la vista queda una sola fecha, el plazo.
  const [conDia, setConDia] = useState(!!diaInicial);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const roles = para.filter((x) => x.startsWith('rol:')).map((x) => x.slice(4));
  const afuera = externosDelDestino(para.join('|'));
  const grupos = gruposDelDestino(para.join('|'));
  const [buscandoEquipo, setBuscandoEquipo] = useState(false);
  const hayEquipo = (d.equipo?.length ?? 0) + (d.extras?.length ?? 0) > 0;
  const personas = para.filter((x) => !x.startsWith('rol:') && x !== PARA_TODOS && !/^(equipo|extra|grupo):/.test(x));
  // 📌 A mí (2026-11-26): un recordatorio para uno mismo, también la cuenta de emergencia.
  const aMi = personas.includes(d.yo.usuario);
  const otras = personas.filter((p) => p !== d.yo.usuario);
  const nombrePersona = (u: string) => d.personas.find((p) => p.usuario === u)?.nombre ?? u;
  const nombreRol = (rol: string) => d.roles.find((r) => r.rol === rol)?.nombre ?? rol;
  const alternar = (x: string) => setPara((ya) => (ya.includes(x) ? ya.filter((y) => y !== x) : [...ya, x]));
  // Con varios destinos, el rol va sin *todos los de*: la frase tiene que caber al lado del botón.
  const varios = (aMi ? 1 : 0) + otras.length + roles.length + afuera.length + grupos.length > 1;
  const partes = [...(aMi ? ['ti'] : []), ...otras.map(nombrePersona), ...roles.map((r) => (varios ? nombreRol(r) : `todos los de ${nombreRol(r)}`)),
    ...afuera.map((x) => x.nombre), ...grupos.map((g) => (g === 'equipo' ? 'todo el equipo' : 'los colaboradores'))];
  const aQuien = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0] ?? '';
  const BOTON_PARA = 'tecla flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-3 text-left text-[15px]';

  const mandar = async () => {
    setEnviando(true);
    setError('');
    try {
      // Un enlace que no es a un día (cotización, reserva) se queda como estaba al editar.
      const enlace = dia ? `dia:${dia}` : tarea && !tarea.enlace.startsWith('dia:') ? tarea.enlace : '';
      const r = await fetch('/api/tareas', {
        method: tarea ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...(tarea ? { id: tarea.id, accion: 'editar' } : {}), tipo,
          para: esNota ? d.yo.usuario : aTodos ? PARA_TODOS : para.join('|'), que, plazo: esAviso || esNota ? '' : plazo, enlace,
          ...(!tarea && esAviso && alCelular ? { alCelular: true } : {}) })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo mandar.');
      // En la libreta, la caja queda lista para la siguiente.
      // El tipo elegido se queda: quien manda tres avisos seguidos no lo elige tres veces,
      // y cambiarlo mientras se manda lo anterior no se pisa.
      if (enLinea) { setQue(''); setPara((ya) => ya.filter((x) => x === PARA_TODOS)); setPlazo(''); setDia(''); setConDia(false); setVerRoles(false); setEnviando(false); }
      onListo();
    } catch (e) {
      setError((e as Error).message);
      setEnviando(false);
    }
  };

  const campoQue = (
    <label className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-2">
      <span className={`${ROTULO} sm:pt-2.5`}>{enLinea ? 'Escribe' : esNota ? 'La nota' : esAviso ? 'El aviso' : 'Qué hacer'}</span>
      <textarea rows={enLinea ? 2 : 3} maxLength={LARGO_TAREA} value={que} onChange={(e) => setQue(e.target.value)}
        placeholder={esNota ? 'Por ejemplo: pedirle a Jorge la lista de invitados del 28'
          : esAviso ? 'Por ejemplo: el domingo abrimos a las 12:30, lleguen media hora antes'
            : 'Por ejemplo: llamar a la Constructora Maipo para confirmar los invitados'}
        className={CAMPO} />
    </label>
  );
  const rolesALaVista = !enLinea || verRoles || roles.length > 0;
  // **En el celular la caja parte corta** (2026-12-02): qué es y dónde escribir.
  // *Para* y *Para cuándo* aparecen al empezar a escribir, así la lista no
  // queda una pantalla más abajo. En el computador va siempre entera.
  const corta = enLinea && !que.trim() && !para.length ? 'max-lg:hidden' : '';

  const botonMandar = (<>
          <button type="button" onClick={() => void mandar()} disabled={enviando || (!esNota && !para.length) || !que.trim()}
            className="boton boton-relleno min-h-[44px] px-4">
            {enviando ? (tarea ? 'Guardando…' : 'Mandando…') : tarea ? 'Guardar cambios' : enLinea ? 'Mandar' : 'Mandar tarea'}
          </button>
          <span className="text-[14px] text-hueso/70">
            {esNota ? 'Queda en Mis notas: solo la ves tú.' : aTodos ? `Le llega a todos${alCelular ? ', también al celular' : ''}; cada uno marca 👍 Visto.`
              : esAviso && aQuien ? `Le llega a ${aQuien}${alCelular ? ', también al celular' : ''}; cada uno marca 👍 Visto.`
              : partes.length === 1 && aMi ? 'Te queda en tu panel, como recordatorio.' : aQuien ? `Le llega a ${aQuien}${partes.length > 1 ? ': la cierra el primero' : ', en su panel'}.` : 'Elige a quién se la mandas.'}
          </span>
          {esAviso && !tarea && (
            <button type="button" aria-pressed={alCelular} onClick={() => setAlCelular((v) => !v)} data-al-celular
              className={`boton min-h-[44px] ${alCelular ? 'border-cielo-fuerte bg-cielo/20 font-bold' : ''}`}>
              {alCelular ? '✓ ' : ''}📱 También al celular
            </button>
          )}
  </>);

  const cuerpo = (
      <div className="space-y-3" data-ficha>
        {enLinea && campoQue}
        {!esNota && <div data-fila-para className={`flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-2 ${corta}`}>
          <span className={`${ROTULO} sm:pt-2.5`}>Para</span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="relative flex flex-wrap gap-2">
              {esAviso && (
                <button type="button" aria-pressed={aTodos} onClick={() => setPara(aTodos ? [] : [PARA_TODOS])}
                  className={`${BOTON_PARA} ${aTodos ? 'border-oro bg-oro/15 font-bold' : 'border-hueso/25 bg-panel hover:border-oro/60'}`}>
                  📣 Todos
                </button>
              )}
              {!aTodos && !esAviso && <button type="button" aria-pressed={aMi} onClick={() => alternar(d.yo.usuario)}
                className={`${BOTON_PARA} ${aMi ? 'border-oro bg-oro/15 font-bold' : 'border-hueso/25 bg-panel hover:border-oro/60'}`}>
                📌 A mí
              </button>}
              {!aTodos && otras.map((u) => (
                <button key={u} type="button" aria-pressed onClick={() => alternar(u)} title="Sacarla de la tarea"
                  className={`${BOTON_PARA} border-oro bg-oro/15 font-bold`}>
                  👤 {nombrePersona(u)} <span aria-hidden className="text-hueso/65">✕</span>
                </button>
              ))}
              {!aTodos && <button type="button" onClick={() => setBuscando((b) => !b)}
                className={`${BOTON_PARA} border-hueso/25 bg-panel hover:border-oro/60`}>
                👤 {otras.length ? '+ Otra persona…' : esAviso ? 'Una persona…' : 'Otra persona…'}
              </button>}
              {/* **Quien no tiene cuenta** (2026-12-02, etapa 3): lo ve en su link personal. */}
              {!aTodos && afuera.map((x) => (
                <button key={`${x.clase}:${x.nombre}`} type="button" aria-pressed onClick={() => alternar(`${x.clase}:${x.nombre}`)} title="Sacarla"
                  className={`${BOTON_PARA} border-oro bg-oro/15 font-bold`}>
                  {x.clase === 'equipo' ? '🧑‍🍳' : '🎪'} {x.nombre} <span aria-hidden className="text-hueso/65">✕</span>
                </button>
              ))}
              {!aTodos && hayEquipo && (
                <button type="button" onClick={() => setBuscandoEquipo((b) => !b)}
                  className={`${BOTON_PARA} border-hueso/25 bg-panel hover:border-oro/60`}>
                  🧑‍🍳 Del equipo…
                </button>
              )}
              {buscandoEquipo && (
                <div className="absolute left-0 top-full z-20 mt-1 w-full max-w-[22rem] rounded-xl border-2 border-oro/60 bg-panel p-2 shadow-lg">
                  <BuscarEnLista etiqueta="Buscar en el equipo" vacia="No hay nadie activo."
                    opciones={[...(d.equipo ?? []).map((n) => ({ id: `equipo:${n}`, nombre: n, detalle: 'Trabajador · por su link' })),
                      ...(d.extras ?? []).map((n) => ({ id: `extra:${n}`, nombre: n, detalle: 'Colaborador · por su link' }))]
                      .filter((o) => !para.includes(o.id))}
                    onElegir={(id) => { alternar(id); setBuscandoEquipo(false); }}
                    onCerrar={() => setBuscandoEquipo(false)} />
                </div>
              )}
              {!aTodos && esAviso && hayEquipo && ([['equipo', '🧑‍🍳 Todo el equipo'], ['extra', '🎪 Los colaboradores']] as const)
                .filter(([c]) => (c === 'equipo' ? d.equipo : d.extras)?.length).map(([c, texto]) => (
                  <button key={c} type="button" aria-pressed={grupos.includes(c)} onClick={() => alternar(GRUPO[c])}
                    className={`${BOTON_PARA} ${grupos.includes(c) ? 'border-oro bg-oro/15 font-bold' : 'border-hueso/25 bg-panel hover:border-oro/60'}`}>
                    {texto}
                  </button>
                ))}
              {enLinea && !rolesALaVista && !aTodos && (
                <button type="button" onClick={() => setVerRoles(true)}
                  className={`${BOTON_PARA} border-hueso/25 bg-panel hover:border-oro/60`}>
                  👥 Un rol…
                </button>
              )}
              {buscando && (
                <div className="absolute left-0 top-full z-20 mt-1 w-full max-w-[22rem] rounded-xl border-2 border-oro/60 bg-panel p-2 shadow-lg">
                  <BuscarEnLista etiqueta="Buscar persona" vacia="No hay cuentas activas."
                    opciones={d.personas.filter((p) => !personas.includes(p.usuario)).map((p) => ({ id: p.usuario, nombre: p.nombre,
                      detalle: d.roles.find((r) => r.rol === p.rol)?.nombre }))}
                    onElegir={(id) => { alternar(id); setBuscando(false); }}
                    onCerrar={() => setBuscando(false)} />
                </div>
              )}
            </div>
            {rolesALaVista && !aTodos && <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Y a uno o varios roles enteros">
              <span className="text-[14px] text-hueso/70">y a todos los</span>
              {d.roles.map((r) => {
                const elegido = roles.includes(r.rol);
                return (
                  <button key={r.rol} type="button" aria-pressed={elegido}
                    onClick={() => alternar(`rol:${r.rol}`)}
                    className={`${BOTON_PARA} min-h-[40px] ${elegido ? 'border-oro bg-oro/15 font-bold' : 'border-hueso/25 bg-panel hover:border-oro/60'}`}>
                    {r.nombre} <span className="text-[13px] text-hueso/65">{r.cuantos}</span>
                  </button>
                );
              })}
            </div>}
          </div>
        </div>}

        {!enLinea && campoQue}
        {(!enLinea || conDia) && <div className="flex flex-wrap items-center gap-2 sm:pl-[8rem]">
          {conDia ? (
            <>
              <input type="date" value={dia} onChange={(e) => setDia(e.target.value)}
                className={CAMPO.replace('w-full', 'w-auto')} aria-label="Día del calendario al que lleva la tarea" />
              <button type="button" onClick={() => { setConDia(false); setDia(''); }} className="boton min-h-[40px] px-3">✕ Sin día</button>
              <span className="text-[14px] text-hueso/65">la tarea lleva a la página de ese día</span>
            </>
          ) : (
            <button type="button" onClick={() => setConDia(true)} className="boton min-h-[40px] px-3 text-[14px]">
              📅 Unir a un día del calendario…
            </button>
          )}
        </div>}

        <div className={`flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 ${corta}`}>
          {tipo === 'tarea' && <>
          <span className={ROTULO}>Para cuándo</span>
          <ElegirFecha valor={plazo} onCambio={setPlazo} hoy={d.hoy} etiqueta="Para cuándo" sinFecha="Sin plazo" />
          </>}
          {enLinea && !conDia && tipo === 'tarea' && (
            <button type="button" onClick={() => setConDia(true)} className="boton min-h-[40px] px-3 text-[14px]">
              📅 Unir a un día…
            </button>
          )}
          {/* En la libreta, *Mandar* cierra la misma fila, a la derecha (lo que cabe en una fila no se apila). */}
          {enLinea && <div className="flex flex-wrap items-center gap-2 lg:ml-auto lg:flex-row-reverse">{botonMandar}</div>}
        </div>

        {!enLinea && (
        <div className="flex flex-wrap items-center gap-2 border-t-2 border-hueso/15 pt-3 sm:pl-[8rem]">
          {botonMandar}
        </div>
        )}
        {error && <p className="text-[15px] text-rojo-texto">{error}</p>}
      </div>
  );
  // **Qué es, dentro de la banda** (2026-12-02): la banda *Escribir* y la fila
  // de los tres tipos cabían en una sola (lo marcó `revisarEspacio()`).
  if (enLinea) return (
    <>
      <BandaGrupo tono="oro" icono="✍" titulo="Escribir" className="flex-wrap rounded-t-[13px]">
        <span className="grid w-full grid-cols-3 gap-1.5 normal-case tracking-normal sm:flex sm:w-auto sm:flex-wrap sm:gap-2" role="group" aria-label="Qué es">
          {([['tarea', '☐ Tarea', 'se hace'], ['aviso', '📣 Aviso', 'se lee'], ['nota', '📝 Nota para mí', 'tu bloc']] as const).map(([id, texto, que2]) => (
            <button key={id} type="button" aria-pressed={tipo === id} onClick={() => { setTipo(id); if (id !== 'aviso') setPara((ya) => ya.filter((x) => x !== PARA_TODOS && !x.startsWith('grupo:'))); }}
              className={`tecla flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 px-1.5 text-[14px] leading-tight text-hueso sm:min-h-[36px] sm:justify-start sm:gap-2 sm:px-3 sm:text-[15px] ${tipo === id
                ? 'border-tinta bg-panel font-extrabold shadow' : 'border-transparent bg-panel/60 font-semibold hover:bg-panel'}`}>
              {texto} <span className="hidden text-[13px] font-normal text-hueso/65 sm:inline">{que2}</span>
            </button>
          ))}
        </span>
      </BandaGrupo>
      <div className="p-3">{cuerpo}</div>
    </>
  );
  return (
    <Dialogo titulo={!tarea ? '📋 Nueva tarea' : esNota ? '✎ Editar la nota' : esAviso ? '✎ Editar el aviso' : '✎ Editar la tarea'} onCerrar={onCerrar} ancho="max-w-3xl">
      {cuerpo}
    </Dialogo>
  );
}
