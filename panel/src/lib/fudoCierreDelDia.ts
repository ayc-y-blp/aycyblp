/**
 * El cierre de Fudo de un día, leído: las reservas, los productos y las
 * cotizaciones de la planilla —en una tanda— y las ventas de Fudo. Lo usan
 * `/api/fudo/cierre` (la página del día) y `/api/equipo/cierre` (que no deja
 * cerrar con algo pendiente). La cuenta es `cierreFudo()`, pura.
 */
import { leerReservas, leerMenus, leerPresupuestos, leerLineasPresupuesto } from './datos.ts';
import { ventasDelDia } from './fudoApi.ts';
import { cierreFudo, type CierreFudo } from './fudoCierre.ts';

export async function cierreFudoDelDia(fecha: string): Promise<CierreFudo> {
  const [reservas, menus, presupuestos, lineas, ventas] = await Promise.all([
    leerReservas(), leerMenus(), leerPresupuestos(), leerLineasPresupuesto(), ventasDelDia(fecha)
  ]);
  return cierreFudo(reservas.filter((r) => r.fecha === fecha), ventas, menus, { presupuestos, lineas });
}
