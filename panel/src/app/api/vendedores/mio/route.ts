import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigirVer, quienEs } from '@/lib/permisos';
import { HOJA_USUARIOS, cuentaDeSesion } from '@/lib/usuarios';
import { HOJA_PRESUPUESTOS, HOJA_LINEAS, folioDe } from '@/lib/presupuestos';
import { HOJA_COBROS } from '@/lib/cobros';
import { HOJA_PAGOS, HOJA_BOLETAS, CONCEPTO } from '@/lib/remuneraciones';
import { HOJA_CLIENTES } from '@/lib/clientes';
import { HOJA_MENUS } from '@/lib/menus';
import { leerUsuarios, leerVendedores, leerPresupuestos, leerLineasPresupuesto, leerCobros, leerPagosEquipo,
         leerClientes, leerMenus, leerBoletas } from '@/lib/datos';
import { conCliente } from '@/lib/cotizar';
import { HOJA_VENDEDORES, fichaDe, ventasDe, cuentasQueVenden, facturaVacia } from '@/lib/vendedores';
import { bancoVacio } from '@/lib/banco';
import { normalizar } from '@/lib/columnas';

export const dynamic = 'force-dynamic';

/**
 * **💰 Mis ventas, en *Mi panel*** (2026-12-03, lo pidió el cliente: *"a los
 * vendedores se debería mostrar todo lo del link personal también en su botón
 * mi panel"*). Lo mismo que su link personal —el trato, la comisión posible y
 * garantizada, la boleta o la liquidación, lo pagado, evento por evento—, para
 * la cuenta que entra y nadie más.
 *
 * **La ficha es la de *Vendedores***: se busca por el usuario de la cuenta
 * (`fichaDe()`), no por el token del link. Así lo que la persona ve y lo que
 * ve quien le paga salen de la misma fila.
 *
 * Lo ve **quien vende** (`cuentasQueVenden()`: el rol Vendedor y cualquier
 * cuenta con ficha o con cotizaciones a su nombre). A quien no vende le
 * responde `{ vende: false }` y la pestaña no se dibuja.
 *
 * Una sola tanda de lecturas. Viaja solo lo suyo: sus ventas, sus pagos de
 * comisión y sus boletas; de la ficha, sin la cuenta bancaria, la factura ni
 * el token (la página no los muestra).
 */
export const GET = conLecturas([HOJA_USUARIOS, HOJA_VENDEDORES, HOJA_PRESUPUESTOS, HOJA_LINEAS, HOJA_COBROS,
  HOJA_PAGOS, HOJA_CLIENTES, HOJA_MENUS, HOJA_BOLETAS], async function GET(req: Request) {
  const no = await exigirVer(req, 'presupuestos');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const [usuarios, fichas, presupuestos, lineas, cobros, pagos, clientes, menus, boletas] = await Promise.all([
      leerUsuarios(), leerVendedores(), leerPresupuestos(), leerLineasPresupuesto(), leerCobros(),
      leerPagosEquipo().catch(() => []), leerClientes().catch(() => []), leerMenus(), leerBoletas().catch(() => [])
    ]);
    // La sesión trae el NOMBRE de la persona; las fichas van por usuario.
    const cuenta = cuentaDeSesion(usuarios, quien.usuario);
    const vende = !!cuenta && cuentasQueVenden(usuarios, fichas, presupuestos)
      .some((c) => normalizar(c.usuario) === normalizar(cuenta.usuario));
    if (!cuenta || !vende) return NextResponse.json({ vende: false });

    const f = fichaDe(fichas, cuenta.usuario, cuenta.nombre);
    const nombre = f.nombre || cuenta.nombre || cuenta.usuario;
    const ventas = ventasDe(cuenta.usuario, presupuestos.map((p) => conCliente(p, clientes)), lineas, cobros, f, menus,
      cuenta.nombre).map((x) => ({ ...x, folio: folioDe({ id: x.grupo }) }));
    const suyo = (q: string) => normalizar(q) === normalizar(nombre);
    return NextResponse.json({
      vende: true,
      ficha: { ...f, nombre, token: '', banco: bancoVacio(), factura: facturaVacia() },
      ventas,
      // Lo que se le pagó como vendedor (como en *Vendedores*), y sus boletas.
      pagos: pagos.filter((p) => p.concepto === CONCEPTO.comision && suyo(p.quien)),
      boletas: boletas.filter((b) => suyo(b.quien))
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
