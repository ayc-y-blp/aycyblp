/**
 * Los datos del negocio que van en los documentos que recibe el cliente: la
 * cotización y el contrato.
 *
 * **Quién es el negocio sale de Configuración** cuando está escrito (Fase 1
 * de las cotizaciones); si no, los datos confirmados de siempre.
 *
 * **El WhatsApp es el de Eventos**, no el de Reservas, y eso es deliberado:
 * una cotización se conversa —agencias, empresas, matrimonios— y ese es el
 * canal de ese público. Los dos números son distintos a propósito; ver
 * CLAUDE.md.
 */
import type { Empresa } from './config.ts';

export const NEGOCIO = {
  nombre: 'Brasas de Lo Pirque',
  direccion: 'Casas de San Vicente, lote 4, Pirque, Región Metropolitana',
  email: 'contacto@lopirque.cl',
  whatsapp: '+56 9 3385 8575'
};

export function negocioDe(empresa: Empresa) {
  return {
    nombre: empresa.nombre || NEGOCIO.nombre,
    direccion: empresa.domicilio || NEGOCIO.direccion,
    email: NEGOCIO.email,
    whatsapp: empresa.whatsapp || NEGOCIO.whatsapp,
    razonSocial: empresa.razonSocial,
    rut: empresa.rut
  };
}

/**
 * **La firma al pie de la cotización** (2026-11-30, lo pidió el cliente con la
 * firma de correo de Cristóbal: *"al final de la cotización… que siempre sale
 * el footer con los datos mostrados… personalizado en cada cotización el
 * nombre del vendedor que está haciendo la cotización. Y la posición"*).
 *
 * Cuatro renglones, como la firma de correo:
 * 1. el nombre de quien cotizó (`Creado por`);
 * 2. su cargo —el que escribió en *Cuentas*, o el nombre de su rol— y la
 *    empresa con su bajada (*Brasas de Lo Pirque Restaurante y centro de
 *    eventos.*);
 * 3. los datos para transferir de Configuración;
 * 4. su correo (o el general), el WhatsApp de ventas y el sitio.
 *
 * Lo que falta no se inventa: un renglón vacío no sale.
 */
export interface Firma {
  nombre: string;
  cargoYEmpresa: string;
  banco: string;
  contacto: string;
}

export function firmaDe(
  quien: { nombre: string; cargo?: string; correo?: string; rolNombre?: string } | null,
  empresa: Empresa
): Firma {
  const n = negocioDe(empresa);
  const cargo = (quien?.cargo || quien?.rolNombre || '').trim();
  const empresaConBajada = [n.nombre, empresa.bajada?.trim()].filter(Boolean).join(' ');
  const cargoYEmpresa = [cargo, empresaConBajada].filter(Boolean).join(' | ');
  return {
    nombre: (quien?.nombre ?? '').trim(),
    cargoYEmpresa: cargoYEmpresa ? `${cargoYEmpresa}${/[.!?]$/.test(cargoYEmpresa) ? '' : '.'}` : '',
    banco: (empresa.transferencia ?? '').trim(),
    contacto: [(quien?.correo || n.email).trim(), n.whatsapp, (empresa.sitio ?? '').trim()]
      .filter(Boolean).join(' | ')
  };
}
