/**
 * **Las tareas internas** (2026-11-26, lo pidió el cliente: *"que yo puedo
 * enviarles también mensajes a su panel con tareas pendientes… y eso tiene que
 * ser también posible entre ellos como usuarios, que Juan Manuel puede enviar
 * un mensaje a Isma, una tarea. Simplemente no es para hablar como en
 * WhatsApp, sino es como para realmente gestionar tareas pendientes de forma
 * más eficiente y centralizada"*).
 *
 * Una fila por tarea, en la pestaña `Tareas` de la planilla de la empresa:
 * quién la manda, para quién —una cuenta o **un rol entero**—, qué hay que
 * hacer, para cuándo (opcional) y con qué tiene que ver (una cotización, una
 * reserva o un día, opcional).
 *
 * **No es un chat**: una tarea tiene un ida y vuelta corto. Quien la recibe la
 * marca **✓ Hecha** (con una nota, si quiere) o **❓ Pregunta** algo; la
 * pregunta vuelve a quien la mandó, que contesta y la tarea sigue pendiente.
 * Todo queda en `Conversación`, un renglón por mensaje, con hora y nombre.
 *
 * **Para un rol, la cierra el primero**: *"Encargados de turno: revisar las
 * parrillas"* la marca hecha uno de ellos, y queda a su nombre.
 *
 * **Quién ve qué** (lo decidió el cliente: *"cada uno las suyas"*): cada uno
 * ve las que recibió —a su nombre o a su rol— y las que mandó. **La gerencia
 * general y el administrador ven todas**, con un filtro por persona.
 *
 * Puro y con pruebas: no toca la red.
 */
import { indices } from './columnas.ts';
import { esFecha, type Fecha } from './fechas.ts';
import { ROL } from './auth.ts';

export const HOJA_TAREAS = 'Tareas';

export const COL_TAREAS = {
  id: 'ID',
  /** `AAAA-MM-DD HH:MM`, hora de Chile. Lo pone el servidor. */
  creada: 'Creada',
  /** El nombre de la cuenta que la manda (lo que guarda la sesión, como en las notas). */
  de: 'De',
  /** El nombre de la cuenta que la recibe, o `rol:<rol>` para un rol entero. */
  para: 'Para',
  que: 'Qué hacer',
  /** `AAAA-MM-DD`, o en blanco: sin plazo. */
  plazo: 'Plazo',
  /** Con qué tiene que ver: `cotizacion:<id>`, `reserva:<id>` o `dia:<fecha>`. */
  enlace: 'Enlace',
  estado: 'Estado',
  /** Un renglón por mensaje: `AAAA-MM-DD HH:MM · usuario · tipo · texto`. */
  conversacion: 'Conversación',
  /** Quién la cerró (hecha o anulada), y cuándo. */
  cerradaPor: 'Cerrada por',
  cerrada: 'Cerrada',
  /** **La libreta, etapa 2** (2026-12-02): en blanco es una tarea; `Aviso` o `Nota`. Al final, se agrega sola. */
  tipo: 'Tipo',
  /** Quiénes marcaron *👍 Visto* un aviso: nombres de cuenta separados con `|`. */
  vistoPor: 'Visto por',
  /**
   * **🤖 En desarrollo** (2026-12-16): cuándo y quién copió su prompt para
   * Claude Code (`2026-12-16 21:30 · Rüdiger Kober`, `lib/promptDesarrollo.ts`).
   * Al final, se agrega sola la primera vez.
   */
  enDesarrollo: 'En desarrollo'
} as const;

/**
 * **Tres cosas en la libreta** (2026-12-02, etapa 2, lo eligió el cliente):
 * - **tarea**: se hace; la cierra quien la recibe (o el primero, si va a varios).
 * - **aviso**: se lee. Cada uno marca *👍 Visto* y quien lo mandó ve quiénes;
 *   nadie lo cierra por otro. Lo retira quien lo mandó.
 * - **nota**: el bloc de cada uno, solo para sí. No es un pendiente.
 */
export const TIPO_TAREA = { tarea: 'tarea', aviso: 'aviso', nota: 'nota' } as const;
export type TipoTarea = (typeof TIPO_TAREA)[keyof typeof TIPO_TAREA];
const TIPO_EN_PLANILLA: Record<TipoTarea, string> = { tarea: '', aviso: 'Aviso', nota: 'Nota' };
const tipoDe = (celda: string): TipoTarea => {
  const t = celda.trim().toLowerCase();
  return t === 'aviso' ? 'aviso' : t === 'nota' ? 'nota' : 'tarea';
};
/** Un aviso a todas las cuentas que tienen la libreta. Solo para avisos. */
export const PARA_TODOS = 'todos';

/**
 * **Quien no tiene cuenta** (2026-12-02, etapa 3, lo eligió el cliente: *leen y
 * marcan desde su link personal*). Un trabajador es `equipo:<nombre>` y un
 * colaborador `extra:<nombre>`; un aviso puede ir a todos los de una clase,
 * `grupo:equipo` o `grupo:extras`. **No mandan nada**: reciben, marcan visto o
 * hecho y responden, desde `/mi/<token>`.
 */
export type ClaseExterna = 'equipo' | 'extra';
export const GRUPO: Record<ClaseExterna, string> = { equipo: 'grupo:equipo', extra: 'grupo:extras' };
const PREFIJO_EXTERNO = /^(equipo|extra):(.+)$/;
/** Los que no tienen cuenta, de un destino: `equipo:Luis|extra:Paz` → dos. */
export const externosDelDestino = (para: string): { clase: ClaseExterna; nombre: string }[] =>
  destinosDe(para).flatMap((x) => { const m = PREFIJO_EXTERNO.exec(x); return m ? [{ clase: m[1] as ClaseExterna, nombre: m[2].trim() }] : []; });
/** Los grupos enteros de un destino. */
export const gruposDelDestino = (para: string): ClaseExterna[] =>
  (['equipo', 'extra'] as const).filter((c) => destinosDe(para).includes(GRUPO[c]));
const esDeAfuera = (x: string) => PREFIJO_EXTERNO.test(x) || x.startsWith('grupo:');

export const ENCABEZADO_TAREAS: string[] = Object.values(COL_TAREAS);

export const ESTADO_TAREA = {
  pendiente: 'Pendiente',
  /** Quien la recibió preguntó algo: le toca contestar a quien la mandó. */
  pregunta: 'Pregunta',
  hecha: 'Hecha',
  /** Quien la mandó la retiró. */
  anulada: 'Anulada'
} as const;
export type EstadoTarea = (typeof ESTADO_TAREA)[keyof typeof ESTADO_TAREA];

const ESTADOS: string[] = Object.values(ESTADO_TAREA);

/** Lo más largo que se guarda en una tarea o en un mensaje. */
export const LARGO_TAREA = 1000;

/** Los roles que ven todas las tareas, con su filtro por persona. */
export const VEN_TODAS: string[] = [ROL.gerencia, ROL.admin];

/** Los roles a los que se le puede mandar una tarea entera (los que entran al panel). */
export const ROLES_CON_TAREAS: string[] = [ROL.admin, ROL.gerencia, ROL.operaciones, ROL.pagos, ROL.encargado,
  ROL.vendedor];

export interface Mensaje {
  cuando: string;
  quien: string;
  /** `nota` al marcarla hecha, `pregunta`, `respuesta`, `anulada` o `reabierta`. */
  tipo: string;
  texto: string;
}

export interface Tarea {
  id: string;
  creada: string;
  de: string;
  para: string;
  que: string;
  plazo: Fecha | '';
  enlace: string;
  estado: EstadoTarea;
  conversacion: Mensaje[];
  cerradaPor: string;
  cerrada: string;
  tipo: TipoTarea;
  vistoPor: string[];
  /** 🤖 En desarrollo: `AAAA-MM-DD HH:MM · quién`, o en blanco. */
  enDesarrollo?: string;
  fila: number;
}

/* ---------- La conversación, en una celda ---------- */

/** Un mensaje como renglón. El texto no puede traer saltos de línea: son el separador. */
export function renglonDe(m: Mensaje): string {
  const texto = m.texto.replace(/\s*\n+\s*/g, ' ').trim();
  return [m.cuando, m.quien, m.tipo, texto].join(' · ');
}

export function leerConversacion(celda: string): Mensaje[] {
  return String(celda ?? '').split('\n').map((r) => r.trim()).filter(Boolean).map((r) => {
    const [cuando = '', quien = '', tipo = '', ...resto] = r.split(' · ');
    return { cuando, quien, tipo, texto: resto.join(' · ') };
  });
}

/* ---------- La pestaña ---------- */

export function leerTareasDe(filas: string[][]): Tarea[] {
  if (filas.length < 2) return [];
  const i = indices(filas[0], COL_TAREAS);
  if (i.para === -1 || i.que === -1) return [];
  const en = (f: string[], k: number) => (k === -1 ? '' : String(f[k] ?? '').trim());
  const salida: Tarea[] = [];
  for (let n = 1; n < filas.length; n++) {
    const f = filas[n];
    const para = en(f, i.para);
    const que = en(f, i.que);
    if (!para || !que) continue;
    const estado = en(f, i.estado);
    const plazo = en(f, i.plazo);
    salida.push({
      id: en(f, i.id) || `fila-${n + 1}`, creada: en(f, i.creada), de: en(f, i.de), para, que,
      plazo: esFecha(plazo) ? plazo : '', enlace: en(f, i.enlace),
      estado: (ESTADOS.includes(estado) ? estado : ESTADO_TAREA.pendiente) as EstadoTarea,
      conversacion: leerConversacion(k(f, i.conversacion)), cerradaPor: en(f, i.cerradaPor), cerrada: en(f, i.cerrada),
      tipo: tipoDe(en(f, i.tipo)), vistoPor: en(f, i.vistoPor).split('|').map((x) => x.trim()).filter(Boolean),
      enDesarrollo: en(f, i.enDesarrollo),
      fila: n + 1
    });
  }
  return salida;
  // La conversación conserva sus saltos de línea: no se recorta por dentro.
  function k(f: string[], idx: number) { return idx === -1 ? '' : String(f[idx] ?? ''); }
}

export function filaTarea(encabezado: string[], t: Omit<Tarea, 'fila'>): string[] {
  const i = indices(encabezado, COL_TAREAS);
  const fila = new Array(Math.max(encabezado.length, ENCABEZADO_TAREAS.length)).fill('');
  const poner = (k: number, v: string) => { if (k !== -1) fila[k] = v; };
  poner(i.id, t.id);
  poner(i.creada, t.creada);
  poner(i.de, t.de);
  poner(i.para, t.para);
  poner(i.que, t.que);
  poner(i.plazo, t.plazo);
  poner(i.enlace, t.enlace);
  poner(i.estado, t.estado);
  poner(i.conversacion, t.conversacion.map(renglonDe).join('\n'));
  poner(i.cerradaPor, t.cerradaPor);
  poner(i.cerrada, t.cerrada);
  poner(i.tipo, TIPO_EN_PLANILLA[t.tipo ?? 'tarea']);
  poner(i.vistoPor, (t.vistoPor ?? []).join('|'));
  poner(i.enDesarrollo, t.enDesarrollo ?? '');
  return fila;
}

export function nuevoIdTarea(): string {
  return `T-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}

/* ---------- Para quién ---------- */

const llano = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const mismo = (a: string, b: string) => !!a && !!b && llano(a) === llano(b);

/**
 * **Una tarea puede ir a varios a la vez** (2026-11-27, lo pidió el cliente:
 * *"debo poder elegir dos roles a la vez"*, eligió **una sola tarea**, y *"sí
 * mezclar personas y rol"*). Los destinos van en la columna `Para` separados
 * con `|`: un nombre de cuenta o `rol:<rol>` cada uno
 * (`Carmen|rol:pagos`). Le llega a todos y **la cierra el primero**.
 */
export const destinosDe = (para: string): string[] =>
  para.split('|').map((x) => x.trim()).filter(Boolean);
/** Lo vio: está en la lista de *Visto* (o lo mandó). */
export const loVio = (t: Pick<Tarea, 'de'> & { vistoPor?: string[] }, yo: Cuenta) =>
  (!yo.clase && mismo(t.de, yo.usuario)) || (t.vistoPor ?? []).some((v) => mismo(v, yo.usuario));
/** Los roles de una tarea: `Carmen|rol:pagos` → `['pagos']`. */
export const rolesDelDestino = (para: string): string[] =>
  destinosDe(para).filter((x) => x.startsWith('rol:')).map((x) => x.slice(4));
/** Las personas de una tarea: `Carmen|rol:pagos` → `['Carmen']`. */
export const personasDelDestino = (para: string): string[] =>
  destinosDe(para).filter((x) => !x.startsWith('rol:') && x !== PARA_TODOS && !esDeAfuera(x));
/** El primer rol, o `''` si no va a ningún rol. */
export const rolDelDestino = (para: string) => rolesDelDestino(para)[0] ?? '';

export interface Cuenta {
  usuario: string; rol: string;
  /** Quien entra por su link personal, sin cuenta: `usuario` es su nombre en la ficha. */
  clase?: ClaseExterna;
}

/** La recibió: va a su nombre o a su rol. */
export function esParaMi(t: Pick<Tarea, 'para'>, yo: Cuenta): boolean {
  // Por su link: lo que va a su nombre en su clase, o a toda su clase. Nunca lo de una cuenta.
  if (yo.clase) {
    return gruposDelDestino(t.para).includes(yo.clase)
      || externosDelDestino(t.para).some((x) => x.clase === yo.clase && mismo(x.nombre, yo.usuario));
  }
  if (destinosDe(t.para).includes(PARA_TODOS)) return ROLES_CON_TAREAS.includes(yo.rol);
  return rolesDelDestino(t.para).includes(yo.rol) || personasDelDestino(t.para).some((p) => mismo(p, yo.usuario));
}

/** Quien entra por su link no manda: aunque se llame igual que una cuenta, no es quien la mandó. */
export const laMande = (t: Pick<Tarea, 'de'>, yo: Cuenta) => !yo.clase && mismo(t.de, yo.usuario);

/** Las que una cuenta puede ver: las suyas, o todas si es gerencia o administrador. */
export function tareasVisibles<T extends Pick<Tarea, 'para' | 'de'>>(tareas: T[], yo: Cuenta): T[] {
  // **Una nota es solo de quien la escribió**, también para quien ve todas.
  const propias = tareas.filter((t) => (t as { tipo?: TipoTarea }).tipo !== 'nota' || laMande(t, yo));
  if (VEN_TODAS.includes(yo.rol)) return propias;
  return propias.filter((t) => esParaMi(t, yo) || laMande(t, yo));
}

/** Las de una persona, para el filtro de la gerencia: las que recibió o mandó. */
export function tareasDePersona<T extends Pick<Tarea, 'para' | 'de'>>(tareas: T[], persona: Cuenta): T[] {
  return tareas.filter((t) => esParaMi(t, persona) || laMande(t, persona));
}

/* ---------- Cómo va ---------- */

export const estaAbierta = (t: Pick<Tarea, 'estado'>) =>
  t.estado === ESTADO_TAREA.pendiente || t.estado === ESTADO_TAREA.pregunta;

/** Abierta y con el plazo ya pasado: el día del plazo todavía no está atrasada. */
export const estaAtrasada = (t: Pick<Tarea, 'estado' | 'plazo'>, hoy: Fecha) =>
  estaAbierta(t) && !!t.plazo && t.plazo < hoy;

/**
 * **Le escribieron en el hilo y no ha contestado** (2026-12-02, la libreta):
 * lo último del hilo es un mensaje de otro. Así una tarea que mandaste vuelve
 * a *Para ti* cuando te preguntan algo, sin trabarse en un estado.
 */
export function meEscribieron(t: { conversacion?: Mensaje[] }, yo: Cuenta): boolean {
  const ultimo = (t.conversacion ?? []).filter((m) => m.texto).at(-1);
  return !!ultimo && ultimo.tipo === 'mensaje' && !mismo(ultimo.quien, yo.usuario);
}

/**
 * **A quién le toca ahora**: una pendiente, a quien la recibió; una con
 * pregunta, a quien la mandó. Una cerrada, a nadie.
 */
export function leToca(
  t: Pick<Tarea, 'estado' | 'para' | 'de'> & { conversacion?: Mensaje[]; tipo?: TipoTarea; vistoPor?: string[] }, yo: Cuenta
): boolean {
  // Una nota no es un pendiente; un aviso le toca a quien lo recibió y no lo ha visto.
  if (t.tipo === 'nota') return false;
  if (t.tipo === 'aviso') return t.estado === ESTADO_TAREA.pendiente && esParaMi(t, yo) && !loVio(t, yo);
  if (t.estado === ESTADO_TAREA.pendiente) return esParaMi(t, yo) || (laMande(t, yo) && meEscribieron(t, yo));
  if (t.estado === ESTADO_TAREA.pregunta) return laMande(t, yo);
  return false;
}

/**
 * **El orden de la lista**: las abiertas primero —las atrasadas arriba, después
 * por plazo (sin plazo al final) y por la más nueva—, y abajo las cerradas, la
 * más reciente primero.
 */
export function ordenarTareas<T extends Pick<Tarea, 'estado' | 'plazo' | 'creada' | 'cerrada'>>(tareas: T[], hoy: Fecha): T[] {
  const peso = (t: T) => (!estaAbierta(t) ? 2 : estaAtrasada(t, hoy) ? 0 : 1);
  return [...tareas].sort((a, b) => peso(a) - peso(b) ||
    (peso(a) === 2 ? b.cerrada.localeCompare(a.cerrada)
      : (a.plazo || '9999').localeCompare(b.plazo || '9999') || b.creada.localeCompare(a.creada)));
}

/** Lo que dice el contador del menú: las que te tocan ahora. */
export function cuantasMeTocan(tareas: Pick<Tarea, 'estado' | 'para' | 'de' | 'plazo'>[], yo: Cuenta, hoy: Fecha) {
  const mias = tareas.filter((t) => leToca(t, yo));
  return { total: mias.length, atrasadas: mias.filter((t) => estaAtrasada(t, hoy)).length };
}

/* ---------- Crear y responder ---------- */

const ENLACE = /^(cotizacion|reserva):[\w.-]{1,60}$|^dia:\d{4}-\d{2}-\d{2}$/;

/** Un enlace aceptado, o en blanco. */
export function enlaceDe(v: unknown): string {
  const s = String(v ?? '').trim();
  return ENLACE.test(s) ? s : '';
}

/** A dónde lleva un enlace en el panel, y cómo se dice. */
export function destinoDelEnlace(enlace: string): { href: string; texto: string } | null {
  const [tipo, valor] = [enlace.split(':')[0], enlace.slice(enlace.indexOf(':') + 1)];
  if (!valor || !ENLACE.test(enlace)) return null;
  if (tipo === 'dia') return { href: `/dia/${valor}`, texto: `📅 Día ${valor.slice(8, 10)}-${valor.slice(5, 7)}` };
  if (tipo === 'cotizacion') return { href: `/presupuestos?abrir=${encodeURIComponent(valor)}`, texto: `💼 Cotización ${valor}` };
  if (tipo === 'reserva') return { href: `/dia/?reserva=${encodeURIComponent(valor)}`, texto: `🎟 Reserva ${valor}` };
  return null;
}

/**
 * Lo que llega del formulario, revisado: el destinatario tiene que ser una
 * cuenta activa o un rol del panel; el texto no queda vacío; el plazo, de hoy
 * en adelante.
 */
export function limpiarTareaNueva(
  cuerpo: Record<string, unknown>,
  ctx: { cuentas: { usuario: string; activo: boolean }[]; hoy: Fecha; yo?: string;
    /** Los nombres activos de quienes no tienen cuenta (etapa 3). */
    equipo?: string[]; extras?: string[] }
): { para: string; que: string; plazo: Fecha | ''; enlace: string; tipo: TipoTarea } | { error: string } {
  const que = String(cuerpo.que ?? '').trim().slice(0, LARGO_TAREA);
  const tipo = tipoDe(String(cuerpo.tipo ?? ''));
  if (!que) return { error: tipo === 'tarea' ? 'Escribe qué hay que hacer.' : 'Escribe algo.' };
  // Una nota es para uno mismo, sin plazo ni enlace.
  if (tipo === 'nota') {
    if (!ctx.yo) return { error: 'No sé de quién es la nota.' };
    return { para: ctx.yo, que, plazo: '', enlace: '', tipo };
  }
  // Un aviso puede ir a todos; una tarea no (la cerraría el primero).
  if (destinosDe(Array.isArray(cuerpo.para) ? cuerpo.para.join('|') : String(cuerpo.para ?? '')).includes(PARA_TODOS)) {
    if (tipo !== 'aviso') return { error: 'A todos se manda un aviso, no una tarea.' };
    return { para: PARA_TODOS, que, plazo: '', enlace: '', tipo };
  }
  const brutos = Array.isArray(cuerpo.para) ? cuerpo.para.map(String) : destinosDe(String(cuerpo.para ?? ''));
  const roles = [...new Set(brutos.filter((x) => x.startsWith('rol:')).map((x) => x.slice(4)))];
  if (roles.some((r) => !ROLES_CON_TAREAS.includes(r))) return { error: 'Ese rol no existe en el panel.' };
  // **Los que no tienen cuenta** (etapa 3): tienen que estar activos en su lista; un grupo entero, solo en un aviso.
  const afuera: string[] = [];
  for (const b of brutos.filter(esDeAfuera)) {
    if (b.startsWith('grupo:')) {
      if (!Object.values(GRUPO).includes(b)) return { error: 'Ese grupo no existe.' };
      if (tipo !== 'aviso') return { error: 'A todo el equipo se manda un aviso, no una tarea.' };
      if (!afuera.includes(b)) afuera.push(b);
      continue;
    }
    const [x] = externosDelDestino(b);
    const lista = x.clase === 'equipo' ? ctx.equipo ?? [] : ctx.extras ?? [];
    const real = lista.find((n) => mismo(n, x.nombre));
    if (!real) return { error: `${x.nombre} ya no está en la lista.` };
    if (!afuera.includes(`${x.clase}:${real}`)) afuera.push(`${x.clase}:${real}`);
  }
  const personas: string[] = [];
  for (const b of brutos.filter((x) => !x.startsWith('rol:') && !esDeAfuera(x))) {
    const c = ctx.cuentas.find((x) => x.activo && mismo(x.usuario, b));
    if (!c) return { error: 'Elige a quién se la mandas.' };
    if (!personas.some((p) => mismo(p, c.usuario))) personas.push(c.usuario);
  }
  if (!personas.length && !roles.length && !afuera.length) return { error: 'Elige a quién se la mandas.' };
  // Primero las personas, después los roles en el orden del panel: una sola tarea para todos.
  const para = [...personas, ...ROLES_CON_TAREAS.filter((r) => roles.includes(r)).map((r) => `rol:${r}`), ...afuera].join('|');
  const plazoBruto = String(cuerpo.plazo ?? '').trim();
  if (plazoBruto && !esFecha(plazoBruto)) return { error: 'El plazo no es una fecha.' };
  if (plazoBruto && plazoBruto < ctx.hoy) return { error: 'El plazo tiene que ser de hoy en adelante.' };
  // Un aviso no tiene plazo: se lee.
  return { para, que, plazo: tipo === 'aviso' ? '' : (plazoBruto || '') as Fecha | '', enlace: enlaceDe(cuerpo.enlace), tipo };
}

export type AccionTarea = 'hecha' | 'preguntar' | 'responder' | 'anular' | 'reabrir' | 'comentar' | 'visto';

/**
 * Qué puede hacer una cuenta con una tarea. **Sobre la suya**, nada más: la
 * gerencia la ve, pero no la marca hecha por otro.
 *
 * - **✓ Hecha** y **❓ Preguntar**: quien la recibió, mientras esté pendiente.
 * - **Responder**: quien la mandó, cuando le preguntaron.
 * - **Anular**: quien la mandó, mientras esté abierta.
 * - **Reabrir**: quien la mandó, si está hecha o anulada (algo quedó a medias);
 *   y **quien la marcó hecha** (2026-12-02): es el *↺ Deshacer* de un toque.
 * - **Comentar** (2026-12-02, la libreta: responder en el hilo): quien la
 *   recibió o la mandó, mientras esté abierta. No traba la tarea.
 */
export function puedeHacer(
  t: Pick<Tarea, 'estado' | 'para' | 'de'> & { cerradaPor?: string; tipo?: TipoTarea; vistoPor?: string[] }, yo: Cuenta, accion: AccionTarea
): boolean {
  // **Un aviso** (2026-12-02): quien lo recibió lo marca visto y escribe en su
  // hilo; quien lo mandó lo retira. No se marca hecho ni se reabre.
  if (t.tipo === 'aviso') {
    if (accion === 'visto') return esParaMi(t, yo) && estaAbierta(t) && !loVio(t, yo);
    if (accion === 'comentar') return (esParaMi(t, yo) || laMande(t, yo)) && estaAbierta(t);
    if (accion === 'anular') return laMande(t, yo) && estaAbierta(t);
    return false;
  }
  // **Una nota**: su dueño la da por lista, la retira o la vuelve a abrir.
  if (t.tipo === 'nota') {
    if (!laMande(t, yo)) return false;
    if (accion === 'hecha' || accion === 'anular') return estaAbierta(t);
    return accion === 'reabrir' && !estaAbierta(t);
  }
  switch (accion) {
    case 'visto': return false;
    // **Quien la mandó también la da por resuelta** (2026-11-28, lo pidió el
    // cliente: *"debo poder dejar resuelta la tarea que envié… cuando quien
    // tenía la tarea me entregó lo esperado"*): queda hecha, a su nombre.
    case 'hecha': return (esParaMi(t, yo) || laMande(t, yo)) && estaAbierta(t);
    case 'preguntar': return esParaMi(t, yo) && t.estado === ESTADO_TAREA.pendiente;
    case 'responder': return laMande(t, yo) && t.estado === ESTADO_TAREA.pregunta;
    case 'anular': return laMande(t, yo) && estaAbierta(t);
    case 'reabrir': return !estaAbierta(t)
      && (laMande(t, yo) || (t.estado === ESTADO_TAREA.hecha && mismo(t.cerradaPor ?? '', yo.usuario)));
    case 'comentar': return (esParaMi(t, yo) || laMande(t, yo)) && estaAbierta(t);
  }
}

/** La tarea después de la acción, o un error. No escribe nada. */
export function aplicarAccion<T extends Omit<Tarea, 'fila'>>(
  t: T, accion: AccionTarea, texto: string, yo: Cuenta, cuando: string
): T | { error: string } {
  if (!puedeHacer(t, yo, accion)) return { error: 'Esa tarea ya no está para eso: recarga la página.' };
  const limpio = texto.trim().slice(0, LARGO_TAREA);
  if ((accion === 'preguntar' || accion === 'responder' || accion === 'comentar') && !limpio) {
    return { error: accion === 'preguntar' ? 'Escribe qué quieres preguntar.' : 'Escribe la respuesta.' };
  }
  if (accion === 'visto') return { ...t, vistoPor: [...(t.vistoPor ?? []), yo.usuario] };
  // **Un mensaje en el hilo no cambia el estado**, salvo que conteste una
  // pregunta de antes quien mandó la tarea: ahí vuelve a pendiente.
  if (accion === 'comentar') {
    const estado: EstadoTarea = t.estado === ESTADO_TAREA.pregunta && laMande(t, yo) ? ESTADO_TAREA.pendiente : t.estado;
    return { ...t, estado, conversacion: [...t.conversacion, { cuando, quien: yo.usuario, tipo: 'mensaje', texto: limpio }] };
  }
  const tipo = { hecha: 'nota', preguntar: 'pregunta', responder: 'respuesta', anular: 'anulada', reabrir: 'reabierta' }[accion as 'hecha'];
  const conversacion = limpio || accion === 'anular' || accion === 'reabrir' || accion === 'hecha'
    ? [...t.conversacion, { cuando, quien: yo.usuario, tipo, texto: limpio }] : t.conversacion;
  const estado: EstadoTarea = accion === 'hecha' ? ESTADO_TAREA.hecha : accion === 'preguntar' ? ESTADO_TAREA.pregunta
    : accion === 'anular' ? ESTADO_TAREA.anulada : ESTADO_TAREA.pendiente;
  const cierra = accion === 'hecha' || accion === 'anular';
  return { ...t, estado, conversacion, cerradaPor: cierra ? yo.usuario : '', cerrada: cierra ? cuando : '' };
}

/**
 * **✎ Editar** (2026-11-27, lo pidió el cliente: *"no puedo editar la
 * tarea"*): quien la mandó, mientras esté abierta. Quien la recibe ya tiene
 * ❓ Preguntar.
 */
export const puedeEditar = (t: Pick<Tarea, 'estado' | 'de'>, yo: Cuenta) => laMande(t, yo) && estaAbierta(t);

/**
 * La tarea con lo nuevo (ya revisado con `limpiarTareaNueva()`), y en la
 * conversación una línea *cambió la tarea* con qué cambió, para que quien la
 * recibió lo vea. Si no cambió nada, la misma tarea.
 */
export function editarTarea<T extends Omit<Tarea, 'fila'>>(
  t: T, nuevo: { para: string; que: string; plazo: Fecha | ''; enlace: string; tipo?: TipoTarea }, yo: Cuenta, cuando: string
): T | { error: string } {
  if (!puedeEditar(t, yo)) return { error: 'Esa tarea ya no se puede editar: recarga la página.' };
  const cambios = [
    nuevo.que !== t.que ? 'qué hacer' : '',
    nuevo.para !== t.para ? 'para quién' : '',
    nuevo.plazo !== t.plazo ? (nuevo.plazo ? `el plazo (${nuevo.plazo.slice(8, 10)}-${nuevo.plazo.slice(5, 7)})` : 'el plazo (sin plazo)') : '',
    nuevo.enlace !== t.enlace ? 'el día' : ''
  ].filter(Boolean);
  if (!cambios.length) return t;
  // El tipo no se cambia al editar; una nota no deja rastro de sus cambios (es de uno).
  const { tipo: _t, ...sinTipo } = nuevo;
  if (t.tipo === 'nota') return { ...t, ...sinTipo };
  return { ...t, ...sinTipo, conversacion: [...t.conversacion, { cuando, quien: yo.usuario, tipo: 'cambio', texto: cambios.join(', ') }] };
}
