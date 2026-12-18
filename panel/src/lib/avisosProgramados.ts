/**
 * **Los avisos que salen solos una vez al día** (2026-12-18, `tiposAviso.ts`):
 * *📅 Mañana trabajas* y, el día del mes elegido, *🧾 Emite tu boleta*. Lo
 * manda `/api/avisos/programados`, todos los días a las 18:00 de Chile.
 *
 * Esta parte es pura: dice a quién y con qué valores.
 */
import { normalizar } from './columnas.ts';
import { enPalabras, sumarDias, type Fecha } from './fechas.ts';
import { cuentaBoleta, montosDeTurnos, montosDeExtras, type MontoDelDia } from './boletas.ts';
import type { Boleta } from './remuneraciones.ts';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');
const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export interface AvisoProgramado { destinos: string[]; valores: Record<string, string>; etiqueta: string }

/**
 * **Quién trabaja mañana.** Un trabajador con su puesto (o sus puestos, si
 * tiene dos) y un colaborador con su actividad. Quien ya está marcado *No* no
 * recibe nada. Va a su link y a una cuenta con su nombre, si la tiene.
 */
export function avisosDeTurno(c: {
  hoy: Fecha;
  turnos: { fecha: Fecha; trabajador: string; puesto: string; asistencia: string }[];
  extras: { fecha: Fecha; colaborador: string; actividad: string; estado: string }[];
  /** Los nombres activos: a quien ya no está, no se le avisa. */
  equipo: string[]; colaboradores: string[];
  /** La hora de apertura de ese día. */
  hora: string;
}): AvisoProgramado[] {
  const manana = sumarDias(c.hoy, 1);
  const dia = mayuscula(enPalabras(manana));
  const activo = (lista: string[], n: string) => lista.some((x) => normalizar(x) === normalizar(n));
  const porPersona = new Map<string, { nombre: string; que: string[]; clase: 'equipo' | 'extra' }>();
  for (const t of c.turnos) {
    if (t.fecha !== manana || /^no$/i.test(t.asistencia.trim()) || !activo(c.equipo, t.trabajador)) continue;
    const k = 'e:' + normalizar(t.trabajador);
    const ya = porPersona.get(k) ?? { nombre: t.trabajador, que: [], clase: 'equipo' as const };
    if (t.puesto && !ya.que.includes(t.puesto)) ya.que.push(t.puesto);
    porPersona.set(k, ya);
  }
  for (const e of c.extras) {
    if (e.fecha !== manana || /^no$/i.test(e.estado.trim()) || !activo(c.colaboradores, e.colaborador)) continue;
    const k = 'x:' + normalizar(e.colaborador);
    const ya = porPersona.get(k) ?? { nombre: e.colaborador, que: [], clase: 'extra' as const };
    if (e.actividad && !ya.que.includes(e.actividad)) ya.que.push(e.actividad);
    porPersona.set(k, ya);
  }
  return [...porPersona.values()].map((p) => ({
    destinos: [`${p.clase}:${p.nombre}`, p.nombre],
    valores: { dia, puesto: p.que.join(' y ') || 'tu turno', hora: c.hora, nombre: p.nombre.split(/\s+/)[0] },
    etiqueta: `turno-${manana}`
  }));
}

/** El mes anterior a `hoy`: `{ desde, hasta, nombre }`. */
export function mesAnterior(hoy: Fecha) {
  const a = Number(hoy.slice(0, 4)), m = Number(hoy.slice(5, 7));
  const am = m === 1 ? a - 1 : a, mm = m === 1 ? 12 : m - 1;
  const fin = new Date(Date.UTC(am, mm, 0)).getUTCDate();
  const mes = `${am}-${String(mm).padStart(2, '0')}`;
  return { desde: `${mes}-01` as Fecha, hasta: `${mes}-${String(fin).padStart(2, '0')}` as Fecha, nombre: MESES[mm - 1] };
}

/**
 * **A quién le falta la boleta del mes anterior**: lo de sus días cerrados
 * que no está respaldado por una boleta (`cuentaBoleta()`, la misma cuenta del
 * link y del Informe). Un contratado no boletea. Un monto bajo $1 no avisa.
 */
export function avisosDeBoleta(c: {
  hoy: Fecha; boletas: Boleta[];
  trabajadores: { nombre: string; contratado: boolean; turnos: Parameters<typeof montosDeTurnos>[0] }[];
  colaboradores: { nombre: string; extras: Parameters<typeof montosDeExtras>[0] }[];
  cerrado: (f: Fecha) => boolean;
}): AvisoProgramado[] {
  const { desde, hasta, nombre: mes } = mesAnterior(c.hoy);
  const fuera: AvisoProgramado[] = [];
  const revisar = (nombre: string, clase: 'equipo' | 'extra', montos: MontoDelDia[]) => {
    const cuenta = cuentaBoleta(montos, c.boletas, nombre, desde, hasta, c.hoy);
    if (cuenta.falta < 1) return;
    fuera.push({
      destinos: [`${clase}:${nombre}`, nombre],
      valores: { mes, bruto: pesos(cuenta.porBoletear.enDocumento), neto: pesos(cuenta.porBoletear.aTransferir), nombre: nombre.split(/\s+/)[0] },
      etiqueta: `boleta-${desde.slice(0, 7)}`
    });
  };
  for (const t of c.trabajadores) {
    if (t.contratado) continue;
    revisar(t.nombre, 'equipo', montosDeTurnos(t.turnos.filter((x) => (x as { suelto?: boolean }).suelto || c.cerrado(x.fecha)), t.nombre));
  }
  for (const x of c.colaboradores) {
    revisar(x.nombre, 'extra', montosDeExtras(x.extras.filter((e) => c.cerrado(e.fecha)), x.nombre));
  }
  return fuera;
}
