/**
 * **Fudo, etapa 2: el nombre de la reserva en la mesa de Fudo** (2026-12-08, lo
 * pidió el cliente: *"cuando asignamos mesas, quiero que en Fudo se guarde este
 * nombre también en la mesa como cliente"*; eligió *"cliente como ficha de
 * Fudo"*).
 *
 * Cuando una reserva **llegó** y tiene su mesa, y esa mesa está **abierta en
 * Fudo**, el panel le pone a la venta:
 *
 * - **el cliente**, como ficha de Fudo: la que ya existe con ese teléfono o ese
 *   correo, o una nueva con el nombre, el teléfono y el correo de la reserva;
 * - **cuántas personas** son (solo si la reserva tiene una sola mesa);
 * - **una nota** para el garzón: de quién es la reserva, cuántos, la empresa y
 *   su descuento.
 *
 * **Una sola vez, y sin pisar a nadie**: una venta que ya tiene cliente o
 * nombre —lo puso el garzón, o el panel antes— no se toca; una nota que
 * escribió el garzón tampoco. **La API de Fudo no deja abrir una mesa**: el
 * nombre llega cuando el garzón ya la abrió.
 *
 * **Solo las que llegaron**: una mesa elegida de antemano puede estar ocupada
 * por otro grupo antes de que llegue la reserva.
 *
 * Este archivo es puro (con pruebas en `prueba.ts`); la llamada vive en
 * `/api/fudo/nombres`.
 */
import type { Reserva } from './tipos.ts';
import { ASISTENCIA } from './columnas.ts';
import { ocupaLugar } from './ocupacion.ts';
import { descuentoVigente } from './rectificacion.ts';
import { conVentasUnidas, unidasCon } from './unidas.ts';
import { ventasDeLaReserva, ventasTomadas, mesasEscritas, type VentaFudo } from './fudoVentas.ts';

const comparable = (t: string) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/\s+/g, ' ').trim();

/** Con qué parte una nota que puso el panel: así se reconoce la propia. */
export const INICIO_NOTA = 'Reserva: ';

/** Lo que el panel le pone a una venta abierta. */
export interface ParaNombrar {
  reserva: Reserva;
  venta: VentaFudo;
  /** Cuántas personas se anotan en la venta; `null` si no se toca. */
  personas: number | null;
  /** La nota para el garzón; vacía si la venta ya tiene una de otro. */
  nota: string;
}

/**
 * **La nota de la mesa**: *Reserva: Martín Araya · 12 pers. · Agrícola El Peumo
 * · descuento 10%*. Hasta 255 letras, que es lo que acepta Fudo.
 */
export function notaParaFudo(r: Reserva, descuentoCotizacion = 0): string {
  const personas = r.llegaron ?? r.personas;
  const d = descuentoCotizacion > 0 ? descuentoCotizacion : descuentoVigente(r);
  return [
    INICIO_NOTA + r.nombre.trim(),
    personas > 0 ? `${personas} pers.` : '',
    String(r.empresaReserva ?? '').trim(),
    d > 0 ? `descuento ${d}%` : ''
  ].filter(Boolean).join(' · ').slice(0, 255);
}

/**
 * **A qué ventas hay que ponerles nombre**: las abiertas, sin cliente ni
 * nombre, de la mesa de una reserva que llegó. Si dos reservas comparten la
 * mesa, la primera de la lista; una reserva sin nombre no tiene qué poner.
 */
export function paraNombrar(
  reservas: Reserva[], ventas: VentaFudo[], descuentoDe: (r: Reserva) => number = () => 0
): ParaNombrar[] {
  const tomadas = new Set<string>();
  const salida: ParaNombrar[] = [];
  reservas = conVentasUnidas(reservas);
  for (const r of reservas) {
    if (!r.nombre?.trim() || r.asistencia !== ASISTENCIA.vino || !ocupaLugar(r)) continue;
    const mesas = mesasEscritas(r.numeroMesa);
    if (!mesas.length) continue;
    for (const v of ventasDeLaReserva(r.numeroMesa, ventas, { elegidas: r.ventasFudo, tomadas: ventasTomadas(reservas, r.id) }).ventas) {
      if (v.estado !== 'IN-COURSE' || tomadas.has(v.id)) continue;
      if (v.cliente || v.nombreCliente) continue;
      tomadas.add(v.id);
      // Unidas, la mesa es de todas (2026-12-26).
      const personas = Math.round(unidasCon(r, reservas).filter((x) => x.asistencia !== ASISTENCIA.noVino)
        .reduce((n, x) => n + (x.llegaron ?? x.personas), 0));
      const deOtro = !!v.comentario && !v.comentario.startsWith(INICIO_NOTA);
      salida.push({
        reserva: r, venta: v,
        personas: mesas.length === 1 && personas >= 1 && personas <= 100 && personas !== v.personas ? personas : null,
        nota: deOtro ? '' : notaParaFudo(r, descuentoDe(r))
      });
    }
  }
  return salida;
}

/** Una ficha de cliente de Fudo. */
export interface ClienteFudo { id: string; nombre: string; telefono: string; email: string }

export function leerClientes(respuesta: { data?: unknown }): ClienteFudo[] {
  const datos = Array.isArray(respuesta?.data) ? respuesta.data : respuesta?.data ? [respuesta.data] : [];
  return (datos as { id?: string; type?: string; attributes?: Record<string, unknown> }[])
    .filter((c) => c?.type === 'Customer' && c.attributes?.active !== false)
    .map((c) => ({
      id: String(c.id ?? ''), nombre: String(c.attributes?.name ?? '').trim(),
      telefono: String(c.attributes?.phone ?? '').trim(), email: String(c.attributes?.email ?? '').trim()
    }));
}

/** Los últimos 8 dígitos: un celular de Chile, con o sin +56 9 delante. */
export const digitos = (t: string) => String(t ?? '').replace(/\D/g, '').slice(-8);
const correoBueno = (t: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t.trim());

/**
 * **La ficha de Fudo de quien reservó**, entre las que devolvió la búsqueda:
 * la del mismo teléfono o el mismo correo. **Por nombre solo**, únicamente si
 * a la reserva o a la ficha le faltan los dos datos: dos personas con el mismo
 * nombre y distinto teléfono son dos personas.
 */
export function fichaDeFudo(r: Pick<Reserva, 'nombre' | 'telefono' | 'email'>, clientes: ClienteFudo[]): ClienteFudo | null {
  const tel = digitos(r.telefono);
  const correo = comparable(r.email);
  const porContacto = clientes.find((c) => (tel.length === 8 && digitos(c.telefono) === tel)
    || (!!correo && comparable(c.email) === correo));
  if (porContacto) return porContacto;
  const sinContacto = tel.length < 8 && !correo;
  return clientes.find((c) => comparable(c.nombre) === comparable(r.nombre)
    && (sinContacto || (!c.telefono && !c.email))) ?? null;
}

/** Qué se le pregunta a Fudo para encontrarla: el teléfono, el correo y el nombre. */
export function busquedasDeFicha(r: Pick<Reserva, 'nombre' | 'telefono' | 'email'>): string[] {
  const tel = digitos(r.telefono);
  return [tel.length === 8 ? tel : '', correoBueno(r.email ?? '') ? r.email.trim() : '', r.nombre.trim()]
    .filter(Boolean).map((x) => x.slice(0, 80));
}

/** El cuerpo de `POST /customers`: la ficha nueva, marcada como de una reserva. */
export function cuerpoCliente(r: Pick<Reserva, 'nombre' | 'telefono' | 'email'>) {
  const telefono = String(r.telefono ?? '').trim().slice(0, 45);
  const email = String(r.email ?? '').trim();
  return {
    data: {
      type: 'Customer',
      attributes: {
        name: r.nombre.trim().slice(0, 90),
        ...(digitos(telefono).length === 8 ? { phone: telefono } : {}),
        ...(correoBueno(email) && email.length <= 90 ? { email } : {}),
        origin: 'RESERVATION'
      }
    }
  };
}

/**
 * El cuerpo de `PATCH /sales/{id}`. **Con ficha**, la venta queda con ese
 * cliente; **sin ficha** (la llave no deja ver o crear clientes), con el
 * nombre escrito. Fudo acepta una de las dos, no las dos.
 */
export function cuerpoVenta(p: ParaNombrar, cliente: string | null) {
  const attributes = {
    ...(p.personas ? { people: p.personas } : {}),
    ...(p.nota ? { comment: p.nota } : {}),
    ...(cliente ? {} : { customerName: p.reserva.nombre.trim().slice(0, 90) })
  };
  return {
    data: {
      id: p.venta.id, type: 'Sale',
      ...(Object.keys(attributes).length ? { attributes } : {}),
      ...(cliente ? { relationships: { customer: { data: { id: cliente, type: 'Customer' } } } } : {})
    }
  };
}

/** En palabras, para el aviso y la bitácora: *Salón · mesa 5 a nombre de Martín Araya*. */
export function fraseNombrada(p: ParaNombrar): string {
  const mesa = [p.venta.salon, p.venta.mesa ? `mesa ${p.venta.mesa}` : ''].filter(Boolean).join(' · ');
  return `${mesa || 'la venta ' + p.venta.id} a nombre de ${p.reserva.nombre.trim()}`;
}
