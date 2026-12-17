/**
 * **🤖 Copiar prompt: una tarea o un comentario, listo para Claude Code**
 * (2026-12-16, lo pidió el cliente: *"yo debería tener en cada tarea un botón
 * 'enviar a crear prompt' para que automáticamente pueda iniciar el proceso
 * de desarrollo"*). Eligió, con alternativas: **copiar el prompt y abrir
 * Claude Code** (en vez de una cola o un issue en GitHub, que es público), **en
 * las tareas y en los comentarios**, **una o varias a la vez** y que la tarea
 * quede marcada **🤖 En desarrollo**.
 *
 * El prompt tiene la forma del que el cliente pegó ese día como modelo: el
 * proyecto y qué leer primero, las reglas que más pesan, el primer paso (una
 * pregunta de selección múltiple), lo que hay que resolver —cada pedido con
 * quién lo pidió, dónde, para qué y su hilo— y qué entregar al terminar.
 *
 * **Lo que no sabe el panel lo busca el chat nuevo**: el panel no sabe qué
 * parte del código toca cada pedido, así que el primer paso le pide mirar qué
 * existe antes de proponer.
 *
 * Puro y con pruebas: no toca la red. Lo usa la pantalla (`TareasVista`), con
 * lo que ya tiene cargado: armar el prompt no cuesta lecturas.
 */
import { ROL } from './auth.ts';
import { AYC, CASA } from './empresas.ts';

/** Quién ve 🤖 Copiar prompt y marca *En desarrollo*: el administrador, que es quien desarrolla. */
export const MANDAN_A_DESARROLLO: string[] = [ROL.admin];
export const puedeMandarADesarrollo = (rol: string) => MANDAN_A_DESARROLLO.includes(rol);

/** A dónde lleva el botón, en otra pestaña. */
export const DIRECCION_CLAUDE_CODE = 'https://claude.ai/code';

/** El repo de las dos empresas. */
const REPO = 'ayc-y-blp/aycyblp';

/** El nombre de la planilla de producción de cada empresa, como se ve en Google Drive. */
const PLANILLA_PRODUCCION: Record<string, string> = { [CASA]: 'BP BBDD Produccion', [AYC]: 'AyC BBDD Produccion' };

/** Un pedido, como va al prompt: una tarea o un comentario de 💬. */
export interface PiezaPrompt {
  clase: 'tarea' | 'comentario';
  /** `T-…` o `C-…`. */
  id: string;
  /** El comentario del que salió una tarea, o la tarea que salió de un comentario. */
  comentario?: string;
  /** Quién lo pidió, por su nombre, y su rol en palabras (*Gerencia general*). */
  de: string;
  rol: string;
  /** La pantalla desde donde se comentó. */
  donde: string;
  /** La clase de comentario (*🧩 Me falta*, *🐞 Algo falla*…). */
  tipo: string;
  que: string;
  paraQue: string;
  /** Lo que decía el comentario, si la tarea que salió de él dice otra cosa. */
  original?: string;
  /** `AAAA-MM-DD` o en blanco. */
  plazo: string;
  /** Cuándo se pidió: `AAAA-MM-DD HH:MM`. */
  cuando: string;
  /** Lo que se escribió en su hilo, con texto. */
  hilo: { quien: string; cuando: string; texto: string }[];
}

/**
 * **Una tarea que salió de un comentario** lleva el comentario en su texto:
 * `qué pasa (para: para qué) · 💬 de Juan, en Reservas` (lo escribe
 * `/api/comentarios` al pasarlo a tarea). Se separa para no repetirlo.
 */
export function partesDeTareaDeComentario(que: string): { texto: string; paraQue: string; de: string; donde: string } | null {
  const m = /^([\s\S]*?)\s·\s💬 de (.+?)(?:, en (.+))?$/.exec(que.trim());
  if (!m) return null;
  const p = /^([\s\S]*?)\s*\(para: ([\s\S]*)\)$/.exec(m[1].trim());
  return { texto: (p ? p[1] : m[1]).trim(), paraQue: p ? p[2].trim() : '', de: m[2].trim(), donde: (m[3] ?? '').trim() };
}

/** La tarea, como va al prompt. `comentario` es el de 💬 del que salió, si se encontró. */
export function piezaDeTarea(
  t: { id: string; de: string; que: string; plazo: string; creada: string; conversacion: { quien: string; cuando: string; texto: string }[] },
  ctx: { nombre: (u: string) => string; rolDe: (u: string) => string;
    comentario?: { id: string; nombre: string; rol: string; donde: string; tipo: string; texto?: string; para?: string } }
): PiezaPrompt {
  const partes = partesDeTareaDeComentario(t.que);
  const c = ctx.comentario;
  const que = partes?.texto || t.que;
  // Si quien la pasó a tarea la escribió con otras palabras, el comentario va también: es lo que se pidió.
  const llano = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const original = c?.texto && !llano(que).includes(llano(c.texto).slice(0, 60)) ? c.texto : '';
  return {
    clase: 'tarea', id: t.id, comentario: c?.id,
    de: c?.nombre || partes?.de || ctx.nombre(t.de), rol: c ? c.rol : partes ? '' : ctx.rolDe(t.de),
    donde: c?.donde || partes?.donde || '', tipo: c?.tipo ?? '',
    que, paraQue: partes?.paraQue || c?.para || '', ...(original ? { original } : {}), plazo: t.plazo, cuando: t.creada,
    hilo: t.conversacion.filter((m) => m.texto).map((m) => ({ quien: ctx.nombre(m.quien), cuando: m.cuando, texto: m.texto }))
  };
}

/** El comentario, como va al prompt. Su respuesta, si ya tiene, va en el hilo. */
export function piezaDeComentario(c: {
  id: string; nombre: string; rol: string; donde: string; tipo: string; texto: string; para: string; fecha: string;
  respuesta: string; respondidoPor: string; tarea: string;
}): PiezaPrompt {
  return {
    clase: 'comentario', id: c.id, comentario: c.tarea || undefined, de: c.nombre, rol: c.rol, donde: c.donde, tipo: c.tipo,
    que: c.texto, paraQue: c.para, plazo: '', cuando: c.fecha,
    hilo: c.respuesta ? [{ quien: c.respondidoPor || 'Respuesta', cuando: '', texto: c.respuesta }] : []
  };
}

/** `2026-12-16` o `2026-12-16 21:22` → `16-12-2026`; lo que no es una fecha, tal cual. */
export function diaChileno(f: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(f);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : f;
}

/** *la tarea*, *las 4 tareas*, *el comentario de 💬*, *las 2 tareas y el comentario de 💬*… */
export function cuantasEnPalabras(piezas: Pick<PiezaPrompt, 'clase'>[]): string {
  const t = piezas.filter((p) => p.clase === 'tarea').length;
  const c = piezas.length - t;
  const tareas = t === 1 ? 'la tarea' : t > 1 ? `las ${t} tareas` : '';
  const comentarios = c === 1 ? 'el comentario de 💬' : c > 1 ? `los ${c} comentarios de 💬` : '';
  return [tareas, comentarios].filter(Boolean).join(' y ');
}

/** Quiénes lo pidieron: `Juan Manuel Ortiz (Gerencia general)`, `Juan y Tere`… */
function quienesPidieron(piezas: PiezaPrompt[]): { texto: string; cuantos: number } {
  const vistos = new Map<string, string>();
  for (const p of piezas) if (p.de && !vistos.has(p.de)) vistos.set(p.de, p.rol);
  const nombres = [...vistos].map(([de, rol]) => (rol ? `${de} (${rol})` : de));
  const texto = nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}` : nombres[0] ?? '';
  return { texto, cuantos: nombres.length };
}

/** Una pieza, como renglones de la lista. */
function renglonesDe(p: PiezaPrompt, n: number): string[] {
  const origen = [
    p.clase === 'tarea' && p.comentario ? `comentario ${p.comentario}` : '',
    p.clase === 'comentario' && p.comentario ? `pasado a la tarea ${p.comentario}` : '',
    p.tipo, p.donde ? `en ${p.donde}` : ''
  ].filter(Boolean).join(', ');
  const quien = p.de ? `de ${p.de}${p.rol ? ` (${p.rol})` : ''}` : '';
  const cabeza = [`**${p.id}**${origen ? ` (${origen})` : ''}`, quien, diaChileno(p.cuando)].filter(Boolean).join(' · ');
  const salida = [`${n}. ${cabeza}:`, ...p.que.split('\n').map((l) => `   > ${l.trim()}`)];
  if (p.original) salida.push(`   - El comentario decía: ${p.original}`);
  if (p.paraQue) salida.push(`   - Para qué: ${p.paraQue}`);
  if (p.plazo) salida.push(`   - Plazo: ${diaChileno(p.plazo)}`);
  if (p.hilo.length) {
    salida.push('   - En su hilo:');
    for (const m of p.hilo) {
      salida.push(`     - ${[m.quien, m.cuando ? diaChileno(m.cuando) : ''].filter(Boolean).join(', ')}: ${m.texto.replace(/\s*\n+\s*/g, ' ')}`);
    }
  }
  return salida;
}

/**
 * **El prompt**, con la forma del que pegó el cliente el 2026-12-16. `hoy` es
 * la fecha de hoy (`AAAA-MM-DD`) y `empresa`, la del panel desde donde se copia.
 */
export function armarPrompt(piezas: PiezaPrompt[], ctx: { hoy: string; empresa: { id: string; nombre: string } }): string {
  if (!piezas.length) return '';
  const varias = piezas.length > 1;
  const casa = ctx.empresa.id === AYC
    ? `el panel de ${ctx.empresa.nombre}, que vive en el mismo repo que Brasas de Lo Pirque (repo ${REPO}; ver panel/FASE5.md)`
    : `Brasas de Lo Pirque (repo ${REPO})`;
  const planilla = PLANILLA_PRODUCCION[ctx.empresa.id];
  const quienes = quienesPidieron(piezas);
  const verbo = !varias ? 'La pidió' : quienes.cuantos > 1 ? 'Las pidieron' : 'Las pidió';
  const lineas = [
    `Trabajamos en ${casa}. Antes de nada, lee TRASPASO.md, CLAUDE.md y panel/CLAUDE.md, y usa los skills ritual-de-trabajo y panel-playstation. Haz \`git fetch origin main\` y parte desde ahí.`,
    '',
    `Objetivo: resolver ${cuantasEnPalabras(piezas)} que elegí en *Mi panel* el ${diaChileno(ctx.hoy)}.${quienes.texto ? ` ${verbo} ${quienes.texto}.` : ''}`,
    '',
    '## Las reglas que más pesan acá',
    '- Propón antes de aplicar. Cada duda va como selección múltiple con la herramienta de preguntas: la recomendada primero y marcada.',
    `- ${varias ? 'Un PR por tarea' : 'Un PR'}. Apenas Vercel arma la versión de prueba, mándame el link sin preguntar. Después mándame capturas de computador (1280) y celular (393), sin que te las pida.`,
    '- Nada se mergea a producción sin mi "mergea". Antes de preguntar: `npm run revisar`, los dos chequeos de Vercel en verde y `main` al día. Después del merge corre `migracion-team/verificar.sh`.',
    '- La ayuda se actualiza en el mismo PR, el porqué queda en panel/CLAUDE.md y TRASPASO.md lleva la línea del PR.',
    '- Cumple las reglas de diseño del panel: cada sección con su color, nada que se deslice de lado, y lo que se hace en una pantalla se lleva a las parecidas.',
    '- Cada PR dice cuántas lecturas de Google cuesta y si cambia algún permiso.',
    `- ${planilla ? `La planilla "${planilla}"` : 'La planilla de producción'} se puede mirar con el conector de Google Drive (pestañas Tareas y Comentarios), solo para leer y sin copiar datos al repo, que es público.`,
    '- Ninguna clave en el chat ni en el repo: se piden con la herramienta de credenciales y van a Vercel.',
    '',
    '## Primer paso',
    varias
      ? 'Mándame una sola pregunta de selección múltiple con el orden en que las hacemos, con tu recomendación: lo chico primero y lo grande como propuesta. Después, una por una: mira qué existe hoy en el código, propuesta (con maqueta si se ve), mi sí, PR y link.'
      : 'Mira qué existe hoy en el código para esto y mándame la propuesta (con maqueta si se ve), con las dudas como selección múltiple. Después: mi sí, PR y link.',
    'Un proyecto grande —una integración nueva, una llave, un costo mensual— se propone con alternativas y costo antes de construir.',
    '',
    '## Lo que hay que resolver',
    '',
    ...piezas.flatMap((p, i) => [...renglonesDe(p, i + 1), '']),
    '## Al terminar',
    `Dame, por ${varias ? 'cada una' : 'esta'}, la respuesta lista para pegar: en el hilo de la tarea (*Responder…*) o con *↩ Contestar* en su comentario. Yo marco la tarea *Hecha* y el comentario *Resuelto* en el panel: tú no escribes en la planilla de producción.`
  ];
  return lineas.join('\n');
}

/** La marca de *🤖 En desarrollo*, como se guarda: `2026-12-16 21:30 · Rüdiger Kober`. */
export const marcaDesarrollo = (cuando: string, quien: string) => `${cuando} · ${quien}`;

/** El día de la marca (`AAAA-MM-DD`), o en blanco. */
export function diaDeMarca(marca: string): string {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(marca.trim());
  return m ? m[1] : '';
}
