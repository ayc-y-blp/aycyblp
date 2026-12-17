/**
 * **Las tablas que se descargan a Excel** (2026-12-17, lo pidió Juan Manuel,
 * gerencia: *"en las áreas que tengan información como la lista de ventas,
 * exista un botón para ver en formato Excel y descargar bases de datos"*).
 *
 * Una función pura por pantalla: recibe **lo que la pantalla ya tiene** —con
 * el recorte por rol que el servidor le puso (`privacidad.ts`)— y devuelve el
 * encabezado y las filas. **Lo que ves es lo que bajas**: las mismas filas,
 * con sus filtros y su periodo. No hay una ruta que lea la planilla para
 * descargar.
 *
 * Plata en pesos enteros, como número; fechas `AAAA-MM-DD`, que ordenan.
 * Un dato tapado por el servidor (`contactoTapado`) baja tapado: no hay cómo
 * recuperarlo desde acá.
 */
import type { Celda } from './xlsxEscribir.ts';
import type { Presupuesto } from './presupuestos.ts';
import { estadoVisible, folioDe } from './presupuestos.ts';
import { totalDeCotizacion, faltaCobrarDe, type ContextoLista } from './listaCotizaciones.ts';
import type { Cliente } from './clientes.ts';
import type { Reserva } from './tipos.ts';
import type { Resumen } from './estadisticas.ts';

export interface Tabla { hoja: string; encabezado: string[]; filas: Celda[][] }

const n = (v: unknown): number | '' => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : '');

/** La lista de cotizaciones tal como se ve: una fila por cotización. */
export function tablaCotizaciones(
  lista: Presupuesto[], ctx: Pick<ContextoLista, 'hoy' | 'lineas' | 'cobros'>, nombreSocio: (id: string) => string
): Tabla {
  return {
    hoja: 'Cotizaciones',
    encabezado: ['N°', 'Estado', 'Día del evento', 'Periodo', 'Cliente', 'Empresa', 'Teléfono', 'Correo', 'Tipo de evento',
      'Invitados', 'Total con IVA', 'Cobrado', 'Por cobrar', 'Vendedor', 'Socio comercial', 'Origen', 'Creada',
      'Enviada', 'Válida hasta', 'Recontactar el'],
    filas: lista.map((p) => {
      const cobrado = ctx.cobros.filter((c) => c.presupuesto === p.id).reduce((s, c) => s + (Number(c.monto) || 0), 0);
      return [
        folioDe(p), estadoVisible(p, ctx.hoy), p.fecha, p.periodo, p.cliente, p.empresaCliente ?? '', p.telefono, p.email,
        p.tipoEvento, n(p.invitados), totalDeCotizacion(p, ctx), cobrado, faltaCobrarDe(p, ctx), p.creadoPor,
        p.socio ? nombreSocio(p.socio) : '', p.origen ?? '', (p.creado ?? '').slice(0, 10),
        p.enviada ?? '', p.validoHasta, p.recontactar ?? ''
      ];
    })
  };
}

/** La lista de clientes tal como se ve. */
export function tablaClientes(
  lista: Cliente[], cotizaciones: (id: string) => number
): Tabla {
  return {
    hoja: 'Clientes',
    encabezado: ['ID', 'Nombre', 'Empresa', 'RUT', 'Teléfono', 'Correo', 'Giro', 'Domicilio', 'Cotizaciones', 'Creado por', 'Creado'],
    filas: lista.map((c) => [c.id, c.nombre, c.empresa, c.rut, c.telefono, c.correo, c.giro, c.domicilio,
      cotizaciones(c.id), c.creadoPor, (c.creado ?? '').slice(0, 10)])
  };
}

/** Las reservas de un día o de un periodo. */
export function tablaReservas(lista: Reserva[], hoja = 'Reservas'): Tabla {
  return {
    hoja,
    encabezado: ['Fecha', 'ID Orden', 'Nombre', 'Empresa', 'Teléfono', 'Correo', 'Menú', 'Personas', 'Mesa', 'Tipo de pago',
      'Estado del pago', 'Nota de pago', 'Monto', 'Valor final', 'Asistencia', 'Anotada por'],
    filas: lista.map((r) => [r.fecha, r.id, r.nombre, r.empresaReserva ?? '', r.telefono, r.email, r.menu, n(r.personas),
      r.numeroMesa ?? '', r.tipoPago, r.estadoPago, r.notaPago, n(r.monto), n(r.valorFinal), r.asistencia, r.anotadaPor])
  };
}

/** Un nombre de archivo que dice qué es y de cuándo: `cotizaciones-2026-12.xlsx`. */
export function nombreDeArchivo(que: string, cuando: string): string {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `${limpio(que)}${cuando ? '-' + limpio(cuando) : ''}.xlsx`;
}

/**
 * Las estadísticas de reservas del periodo: cada indicador con su valor, y
 * debajo la serie y los menús (lo mismo que dibuja la pantalla).
 */
export function tablaEstadisticas(r: Resumen, periodo: string): Tabla {
  const f: Celda[][] = [
    ['Periodo', periodo, ''],
    ['Reservas', r.reservas, ''],
    ['Personas', r.personas, ''],
    ['Ocupación %', r.ocupacion?.pct ?? '', r.ocupacion ? `${r.ocupacion.personas} de ${r.ocupacion.cupo}` : ''],
    ['Personas por reserva', r.grupo ?? '', ''],
    ['No vino', r.noShow.noVino, `de ${r.noShow.marcadas} marcadas · ${r.noShow.sinMarcar} sin marcar`],
    ['No-show %', r.noShow.pct ?? '', ''],
    ['Canceladas', r.canceladas.reservas, `${r.canceladas.personas} personas`],
    ['Plata total', r.plata.total, ''],
    ['Plata pagada', r.plata.pagado, ''],
    ['Plata por cobrar', r.plata.porCobrar, ''],
    ...r.origen.map((o): Celda[] => [`Origen: ${o.nombre}`, o.reservas, `${o.personas} personas`]),
    ...r.menus.map((m): Celda[] => [`Menú: ${m.menu}`, m.cantidad, '']),
    ...r.anticipacion.tramos.map((t): Celda[] => [`Anticipación: ${t.nombre}`, t.reservas, '']),
    ...r.porDia.map((d): Celda[] => [`Día de la semana: ${d.nombre}`, d.personas, `promedio ${d.promedio} en ${d.dias} días`]),
    ...r.serie.map((x): Celda[] => [`${r.serieSemanal ? 'Semana' : 'Día'} ${x.clave}`, x.personas, x.cupo === null ? '' : `cupo ${x.cupo}`])
  ];
  return { hoja: 'Estadísticas', encabezado: ['Indicador', 'Valor', 'Detalle'], filas: f };
}
