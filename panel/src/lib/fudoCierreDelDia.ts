/**
 * El cierre de Fudo de un día, leído: las reservas, los productos y las
 * cotizaciones de la planilla —en una tanda— y las ventas de Fudo. Lo usan
 * `/api/fudo/cierre` (la página del día) y `/api/equipo/cierre` (que no deja
 * cerrar con algo pendiente). La cuenta es `cierreFudo()`, pura.
 */
import { leerReservas, leerMenus, leerPresupuestos, leerLineasPresupuesto } from './datos.ts';
import { ventasDelDia } from './fudoApi.ts';
import { cierreFudo, type CierreFudo } from './fudoCierre.ts';
import { propinaDeFudo } from './propinas.ts';

export async function cierreFudoDelDia(fecha: string): Promise<CierreFudo> {
  return (await cierreYPropinaDelDia(fecha)).cierre;
}

/** Lo mismo, con la propina que Fudo dice de ese día (2026-12-07): el cierre la compara con la guardada. */
export async function cierreYPropinaDelDia(fecha: string): Promise<{ cierre: CierreFudo; propina: number }> {
  const [reservas, menus, presupuestos, lineas, ventas] = await Promise.all([
    leerReservas(), leerMenus(), leerPresupuestos(), leerLineasPresupuesto(), ventasDelDia(fecha)
  ]);
  return { cierre: cierreFudo(reservas.filter((r) => r.fecha === fecha), ventas, menus, { presupuestos, lineas }),
    propina: propinaDeFudo(ventas).monto };
}
