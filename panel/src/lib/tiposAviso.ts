/**
 * **Los tipos de aviso al celular, y cómo se configuran** (2026-12-18, lo
 * pidió el cliente: *"necesitamos agregar configuraciones para cosas
 * importantes que queremos enviar por push… para los distintos roles…
 * distintas notificaciones automatizadas o manuales… p.e. se te ha pagado la
 * semana 12-18… emite tu boleta del mes nov… y mantenerse flexible para
 * futuras aplicaciones"*). Eligió, con alternativas: los cuatro automáticos
 * (*Se te pagó*, *Emite tu boleta*, *Tareas y avisos de la libreta*, *Tu
 * turno de mañana*), lo manual desde la libreta, **un texto predeterminado que
 * se puede editar, como las descripciones en las cotizaciones**, y que lo
 * configure **solo el administrador**.
 *
 * **Para sumar un aviso nuevo** se agrega una entrada a `TIPOS_AVISO` —qué es,
 * a quién le llega, su texto con huecos— y se llama a `armarAviso()` donde
 * pasa. Aparece solo en Configuración, con su encendido y su texto.
 *
 * Esta parte es pura. Los ajustes guardados viven en la pestaña `Avisos
 * configurados`, una fila por tipo; lo que no tiene fila usa lo de acá.
 */
import { normalizar } from './columnas.ts';
import type { Aviso, AccionAviso } from './avisosCelular.ts';

export const HOJA_AVISOS_CONFIG = 'Avisos configurados';
export const COL_AVISOS_CONFIG = {
  clave: 'Aviso', encendido: 'Encendido', titulo: 'Título', texto: 'Texto', dia: 'Día del mes'
} as const;
export const ENCABEZADO_AVISOS_CONFIG: string[] = Object.values(COL_AVISOS_CONFIG);

export type ClaveAviso = 'cotizacionSitio' | 'pago' | 'boleta' | 'tarea' | 'avisoLibreta' | 'turno';

export interface Hueco { hueco: string; que: string }

export interface TipoAviso {
  clave: ClaveAviso;
  /** Como se lee en Configuración. */
  nombre: string;
  icono: string;
  /** A quién le llega, en palabras. */
  aQuien: string;
  /** Cuándo sale, en palabras. */
  cuando: string;
  /** El título y el texto predeterminados. Los `{huecos}` se llenan al mandar. */
  titulo: string;
  texto: string;
  huecos: Hueco[];
  /** Un aviso programado una vez al mes: el día predeterminado. */
  dia?: number;
  /** Valores de ejemplo, para *Así llega* y la prueba. */
  ejemplo: Record<string, string>;
}

export const TIPOS_AVISO: TipoAviso[] = [
  {
    clave: 'cotizacionSitio', nombre: 'Cotización del sitio', icono: '🆕',
    aQuien: 'Al vendedor al que le toca la cotización',
    cuando: 'Apenas entra una cotización por promociones.html',
    titulo: '🆕 Te llegó una cotización del sitio',
    texto: '{cliente}\n{promocion}\n{dia} · {personas}',
    huecos: [
      { hueco: 'cliente', que: 'el cliente y su empresa' }, { hueco: 'promocion', que: 'la promoción' },
      { hueco: 'dia', que: 'el día del evento' }, { hueco: 'personas', que: 'cuántas personas' },
      { hueco: 'folio', que: 'el N° de la cotización' }
    ],
    ejemplo: { cliente: 'Camila Rojas · Acme', promocion: 'Gran Premio de Fin de Año', dia: 'sábado 9 de enero', personas: '30 personas', folio: '693616' }
  },
  {
    clave: 'pago', nombre: 'Se te pagó', icono: '💵',
    aQuien: 'A quien se le paga: equipo, extras y vendedores',
    cuando: 'Cuando pagos anota un pago en el Informe',
    titulo: '💵 Se te pagó',
    texto: 'Se te pagó {que} de {periodo}: {monto}.',
    huecos: [
      { hueco: 'que', que: 'sueldo, propina o comisión' }, { hueco: 'periodo', que: 'los días que cubre' },
      { hueco: 'monto', que: 'cuánto' }, { hueco: 'nombre', que: 'su nombre' }
    ],
    ejemplo: { que: 'tu sueldo', periodo: 'la semana del 7 al 13 de diciembre', monto: '$185.000', nombre: 'Luis' }
  },
  {
    clave: 'boleta', nombre: 'Emite tu boleta', icono: '🧾',
    aQuien: 'Al equipo y los extras con boleta pendiente del mes anterior',
    cuando: 'Una vez al mes, a las 18:00, el día que elijas',
    titulo: '🧾 Emite tu boleta de {mes}',
    texto: 'Emite tu boleta de {mes} por {bruto} bruto (te llegan {neto}). El detalle está en tu link.',
    huecos: [
      { hueco: 'mes', que: 'el mes' }, { hueco: 'bruto', que: 'el monto bruto de la boleta' },
      { hueco: 'neto', que: 'lo que le llega' }, { hueco: 'nombre', que: 'su nombre' }
    ],
    dia: 1,
    ejemplo: { mes: 'noviembre', bruto: '$218.290', neto: '$185.000', nombre: 'Luis' }
  },
  {
    clave: 'tarea', nombre: 'Tarea nueva', icono: '📋',
    aQuien: 'A quien le mandan una tarea en Mi panel (también por su link)',
    cuando: 'Apenas se manda la tarea',
    titulo: '📋 {de} te mandó una tarea',
    texto: '{que}\n{plazo}',
    huecos: [
      { hueco: 'de', que: 'quién la mandó' }, { hueco: 'que', que: 'lo que hay que hacer' },
      { hueco: 'plazo', que: 'el plazo, si tiene' }
    ],
    ejemplo: { de: 'Cristóbal', que: 'Revisar el stock de carbón antes del sábado', plazo: 'Plazo: vie 11 dic' }
  },
  {
    clave: 'avisoLibreta', nombre: 'Aviso de la libreta', icono: '📣',
    aQuien: 'A quien elijas en el 📣 Aviso de Mi panel',
    cuando: 'Solo si al mandarlo marcas 📱 También al celular',
    titulo: '📣 Aviso de {de}',
    texto: '{que}',
    huecos: [{ hueco: 'de', que: 'quién lo mandó' }, { hueco: 'que', que: 'el aviso' }],
    ejemplo: { de: 'Cristóbal', que: 'Este sábado llegamos a las 11:00 por el evento de la tarde.' }
  },
  {
    clave: 'turno', nombre: 'Tu turno de mañana', icono: '📅',
    aQuien: 'Al equipo y los extras que trabajan mañana',
    cuando: 'Todos los días, a las 18:00',
    titulo: '📅 Mañana trabajas',
    texto: '{dia}: {puesto}, desde las {hora}.',
    huecos: [
      { hueco: 'dia', que: 'el día' }, { hueco: 'puesto', que: 'su puesto o su actividad' },
      { hueco: 'hora', que: 'la hora de apertura' }, { hueco: 'nombre', que: 'su nombre' }
    ],
    ejemplo: { dia: 'Sábado 12 de diciembre', puesto: 'Garzón', hora: '13:00', nombre: 'Luis' }
  }
];

export const tipoAviso = (clave: string): TipoAviso | undefined => TIPOS_AVISO.find((t) => t.clave === clave);

/** Lo guardado de un tipo. Título o texto en blanco: el predeterminado. */
export interface AjusteAviso {
  clave: ClaveAviso;
  encendido: boolean;
  titulo: string;
  texto: string;
  /** Solo los mensuales. 0 es el predeterminado. */
  dia: number;
}

export type AjustesAvisos = Partial<Record<ClaveAviso, AjusteAviso>>;

const SI = new Set(['si', 'sí', 'true', '1', 'x', 'encendido']);

export function leerAjustesAvisosDe(filas: string[][]): AjustesAvisos {
  if (!filas.length) return {};
  const enc = (filas[0] ?? []).map((x) => normalizar(String(x)));
  const pos = (c: string) => enc.indexOf(normalizar(c));
  const i = {
    clave: pos(COL_AVISOS_CONFIG.clave), encendido: pos(COL_AVISOS_CONFIG.encendido),
    titulo: pos(COL_AVISOS_CONFIG.titulo), texto: pos(COL_AVISOS_CONFIG.texto), dia: pos(COL_AVISOS_CONFIG.dia)
  };
  if (i.clave < 0) return {};
  const de = (f: string[], k: number) => (k < 0 ? '' : String(f[k] ?? ''));
  const r: AjustesAvisos = {};
  for (const f of filas.slice(1)) {
    const t = tipoAviso(de(f, i.clave).trim());
    if (!t) continue;
    const enc2 = de(f, i.encendido).trim().toLowerCase();
    const dia = Math.round(Number(de(f, i.dia)) || 0);
    r[t.clave] = {
      clave: t.clave,
      // Sin la columna o en blanco, encendido: un aviso nuevo nace prendido.
      encendido: enc2 === '' ? true : SI.has(enc2),
      titulo: de(f, i.titulo).trim(), texto: de(f, i.texto).replace(/\r/g, '').trim(),
      dia: dia >= 1 && dia <= 28 ? dia : 0
    };
  }
  return r;
}

/** Lo que vale de un tipo: lo guardado, o lo predeterminado donde está en blanco. */
export function ajusteDe(ajustes: AjustesAvisos, clave: ClaveAviso) {
  const t = tipoAviso(clave)!;
  const a = ajustes[clave];
  return {
    encendido: a ? a.encendido : true,
    titulo: a?.titulo || t.titulo,
    texto: a?.texto || t.texto,
    dia: a?.dia || t.dia || 0,
    /** Si el texto o el título son los de siempre (el 📝 no va en rojo). */
    propio: !!(a && ((a.titulo && a.titulo !== t.titulo) || (a.texto && a.texto !== t.texto)))
  };
}

/**
 * **Un ajuste tal como se guarda**: lo igual al predeterminado se guarda en
 * blanco, así un cambio del texto de siempre le llega a quien no lo tocó.
 */
export function limpiarAjuste(clave: ClaveAviso, a: Partial<AjusteAviso>): AjusteAviso | { error: string } {
  const t = tipoAviso(clave);
  if (!t) return { error: 'Ese aviso no existe.' };
  const titulo = String(a.titulo ?? '').trim().slice(0, 120);
  const texto = String(a.texto ?? '').replace(/\r/g, '').trim().slice(0, 500);
  const dia = Math.round(Number(a.dia) || 0);
  if (t.dia && dia && (dia < 1 || dia > 28)) return { error: 'El día del mes va del 1 al 28.' };
  return {
    clave, encendido: a.encendido !== false,
    titulo: titulo === t.titulo ? '' : titulo,
    texto: texto === t.texto ? '' : texto,
    dia: t.dia && dia !== t.dia ? dia : 0
  };
}

/** Las filas de la pestaña, una por tipo, en el orden de `TIPOS_AVISO`. */
export function filasAjustes(ajustes: AjustesAvisos): string[][] {
  return [
    ENCABEZADO_AVISOS_CONFIG,
    ...TIPOS_AVISO.map((t) => {
      const a = ajustes[t.clave];
      return [t.clave, a && !a.encendido ? 'no' : 'sí', a?.titulo ?? '', a?.texto ?? '', a?.dia ? String(a.dia) : ''];
    })
  ];
}

/**
 * **Llena los huecos.** Un hueco sin valor queda vacío, y un renglón que
 * queda vacío —o con un ` · ` colgando— se saca: *{dia} · {personas}* sin el
 * día dice *30 personas*, no *· 30 personas*.
 */
export function rellenar(plantilla: string, valores: Record<string, string | number | undefined>): string {
  const lleno = plantilla.replace(/\{(\w+)\}/g, (_m, k: string) => {
    const v = valores[k];
    return v === undefined || v === null ? '' : String(v);
  });
  return lleno.split('\n')
    .map((r) => r.replace(/\s*·\s*(?=·|$)/g, '').replace(/^\s*·\s*/, '').replace(/[ \t]{2,}/g, ' ').trim())
    .filter((r) => r && !/^[·:,.\s]+$/.test(r))
    .join('\n');
}

/**
 * **El aviso de un tipo**, con su texto guardado o el predeterminado. `null`
 * si está apagado: quien llama no manda nada.
 */
export function armarAviso(ajustes: AjustesAvisos, clave: ClaveAviso, valores: Record<string, string | number | undefined>,
  extra: { url: string; enElLink?: string; etiqueta?: string; acciones?: AccionAviso[] }): Aviso | null {
  const a = ajusteDe(ajustes, clave);
  if (!a.encendido) return null;
  return {
    titulo: rellenar(a.titulo, valores).replace(/\n/g, ' ') || tipoAviso(clave)!.titulo,
    cuerpo: rellenar(a.texto, valores),
    url: extra.url,
    ...(extra.enElLink !== undefined ? { enElLink: extra.enElLink } : {}),
    ...(extra.etiqueta ? { etiqueta: extra.etiqueta } : {}),
    ...(extra.acciones?.length ? { acciones: extra.acciones } : {})
  };
}

/**
 * **A quién se le manda, por su nombre.** Las suscripciones guardan quién es:
 * el nombre de una cuenta del panel, `equipo:<nombre>` (un trabajador por su
 * link), `extra:<nombre>` (un colaborador) o `socio:<nombre>` (un socio
 * comercial). A alguien que puede estar en cualquiera —a quien se le pagó— se
 * le manda a todas.
 */
export const destinosDePersona = (nombre: string): string[] =>
  nombre ? [nombre, `equipo:${nombre}`, `extra:${nombre}`, `socio:${nombre}`] : [];

/* ---------- Los valores de cada aviso automático ---------- */

const DE_PAGO: Record<string, string> = { Sueldo: 'tu sueldo', Propina: 'tu propina', Servicio: 'tu servicio', 'Comisión': 'tu comisión' };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

/** *del 7 al 13 de diciembre*, *el 7 de diciembre*, *de noviembre* (un mes entero). */
export function periodoEnPalabras(desde: string, hasta: string): string {
  const d = (f: string) => Number(f.slice(8, 10));
  const m = (f: string) => MESES[Number(f.slice(5, 7)) - 1] ?? '';
  if (!desde || !hasta) return '';
  const fin = new Date(Date.UTC(Number(hasta.slice(0, 4)), Number(hasta.slice(5, 7)), 0)).getUTCDate();
  if (desde.slice(0, 7) === hasta.slice(0, 7) && d(desde) === 1 && d(hasta) === fin) return m(desde);
  if (desde === hasta) return `el ${d(desde)} de ${m(desde)}`;
  if (m(desde) === m(hasta)) return `del ${d(desde)} al ${d(hasta)} de ${m(desde)}`;
  return `del ${d(desde)} de ${m(desde)} al ${d(hasta)} de ${m(hasta)}`;
}

/**
 * **Un aviso por persona** de lo que se acaba de pagar (2026-12-18): varios
 * pagos juntos a la misma persona —el sueldo y la propina de la semana— son
 * un aviso, con la suma. Un pago en negativo (una corrección) no avisa.
 */
export function avisosDePagos(pagos: { quien: string; concepto: string; desde: string; hasta: string; monto: number }[]) {
  const porPersona = new Map<string, typeof pagos>();
  for (const p of pagos) {
    if (!p.quien || !(p.monto > 0)) continue;
    const k = normalizar(p.quien);
    porPersona.set(k, [...(porPersona.get(k) ?? []), p]);
  }
  return [...porPersona.values()].map((ps) => {
    const ques = [...new Set(ps.map((p) => DE_PAGO[p.concepto] ?? 'un pago'))];
    const desde = ps.map((p) => p.desde).sort()[0];
    const hasta = ps.map((p) => p.hasta).sort().slice(-1)[0];
    const periodo = periodoEnPalabras(desde, hasta);
    return {
      quien: ps[0].quien,
      valores: {
        que: ques.length > 1 ? `${ques.slice(0, -1).join(', ')} y ${ques[ques.length - 1]}` : ques[0],
        periodo, monto: pesos(ps.reduce((n, p) => n + p.monto, 0)), nombre: ps[0].quien.split(/\s+/)[0]
      }
    };
  });
}

/**
 * **A quién le llega una tarea o un aviso de la libreta, al celular**
 * (2026-12-18): las mismas personas que la ven en *Mi panel* o en su link
 * (`esParaMi()`), como claves de suscripción —el nombre de la cuenta,
 * `equipo:<nombre>`, `extra:<nombre>`—, sin quien la mandó.
 */
export function destinosDeLibreta(para: string, ctx: {
  personas: { nombre: string; rol: string }[]; equipo: string[]; extras: string[]; de: string;
}): string[] {
  const partes = para.split('|').map((x) => x.trim()).filter(Boolean);
  const claves = new Set<string>();
  const todos = partes.includes('todos');
  const roles = partes.filter((x) => x.startsWith('rol:')).map((x) => x.slice(4));
  for (const p of ctx.personas) {
    if (todos || roles.includes(p.rol) || partes.some((x) => normalizar(x) === normalizar(p.nombre))) claves.add(p.nombre);
  }
  if (partes.includes('grupo:equipo')) ctx.equipo.forEach((n) => claves.add(`equipo:${n}`));
  if (partes.includes('grupo:extras')) ctx.extras.forEach((n) => claves.add(`extra:${n}`));
  for (const x of partes) if (/^(equipo|extra):/.test(x)) claves.add(x);
  return [...claves].filter((c) => normalizar(c) !== normalizar(ctx.de));
}
