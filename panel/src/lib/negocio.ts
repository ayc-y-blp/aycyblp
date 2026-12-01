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
import { telefonoNormal } from './contacto.ts';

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
 * **Los datos para transferir, armados de sus campos** (2026-12-01).
 *
 * Con el banco o el número de cuenta escritos en *Configuración → La empresa →
 * Datos bancarios*, salen de ahí, y **el RUT y el titular que falten son los
 * de la empresa** (lo dijo el cliente: *"ciertas cosas no cambian… el RUT, que
 * ya está puesto en la empresa"*). Sin ninguno, vale el texto libre de antes
 * (`transferencia`), para que nada desaparezca el día del cambio.
 */
export function datosBancarios(empresa: Empresa): string {
  const t = (v: string | undefined) => (v ?? '').trim();
  const cuenta = [t(empresa.tipoCuenta), t(empresa.numeroCuenta)].filter(Boolean).join(' ');
  if (!t(empresa.banco) && !cuenta) return t(empresa.transferencia);
  const rut = t(empresa.rutCuenta) || t(empresa.rut);
  const correo = t(empresa.correoComprobante);
  return [t(empresa.banco), cuenta, rut ? `RUT ${rut}` : '',
    t(empresa.titularCuenta) || t(empresa.razonSocial),
    correo ? `Comprobante a ${correo}` : ''].filter(Boolean).join(' | ');
}

/**
 * **La firma al pie de la cotización** (2026-11-30, lo pidió el cliente con la
 * firma de correo de Cristóbal), **y de cada vendedor desde el 2026-12-01**
 * (*"cada vendedor necesita su propia firma… el número de teléfono del
 * vendedor también debería ser obviamente individualizado"*, y sobre el correo
 * general: *"el correo se tiene que ir"*).
 *
 * Es el único lugar de la hoja con estos datos; antes se repetían arriba.
 * 1. el nombre de quien cotizó (el de su cuenta, no se edita acá);
 * 2. su cargo —el escrito en su ficha de *Vendedores*, o el nombre de su rol—
 *    y la empresa con su bajada;
 * 3. la dirección del local;
 * 4. los datos para transferir (`datosBancarios()`);
 * 5. **su** correo y **su** teléfono, y el sitio web.
 *
 * Lo que falta no se inventa: sin correo o sin teléfono del vendedor, ese dato
 * no sale. Ya no hay un correo ni un WhatsApp general de respaldo.
 */
export interface Firma {
  nombre: string;
  cargoYEmpresa: string;
  direccion: string;
  banco: string;
  contacto: string;
}

export function firmaDe(
  quien: { nombre: string; cargo?: string; correo?: string; telefono?: string; rolNombre?: string } | null,
  empresa: Empresa
): Firma {
  const n = negocioDe(empresa);
  const cargo = (quien?.cargo || quien?.rolNombre || '').trim();
  const empresaConBajada = [n.nombre, empresa.bajada?.trim()].filter(Boolean).join(' ');
  const cargoYEmpresa = [cargo, empresaConBajada].filter(Boolean).join(' | ');
  return {
    nombre: (quien?.nombre ?? '').trim(),
    cargoYEmpresa: cargoYEmpresa ? `${cargoYEmpresa}${/[.!?]$/.test(cargoYEmpresa) ? '' : '.'}` : '',
    direccion: (empresa.direccionLocal ?? '').trim() || n.direccion,
    banco: datosBancarios(empresa),
    contacto: [(quien?.correo ?? '').trim(), telefonoNormal(quien?.telefono ?? ''), (empresa.sitio ?? '').trim()]
      .filter(Boolean).join(' | ')
  };
}

/**
 * **Qué le falta a la firma de un vendedor** (2026-12-01): no bloquea nada
 * —lo decidió el cliente: *"no obligar teléfono"*—, es un aviso para quien
 * mantiene los datos (operaciones, pagos, la gerencia).
 */
export function faltaEnFirma(u: { correo?: string; telefono?: string }): string[] {
  return [...(!(u.telefono ?? '').trim() ? ['teléfono'] : []), ...(!(u.correo ?? '').trim() ? ['correo'] : [])];
}
