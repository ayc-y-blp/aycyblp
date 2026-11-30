import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { leerMenus, guardarMenus, anotar, leerReservas, leerLineasPresupuesto } from '@/lib/datos';
import { limpiarProducto, usados, quitadosUsados, sinCostos, leerMenusDe, aFilasMenus, POR_DEFECTO_MENUS,
         type Menu } from '@/lib/menus';
import { huellaDe, huboChoque, MENSAJE_CHOQUE } from '@/lib/sinPisar';
import { puede, type Rol } from '@/lib/auth';
import { menusConocidos } from '@/lib/shopify';
import { normalizar } from '@/lib/columnas';

export const dynamic = 'force-dynamic';

/**
 * **La huella del catálogo, como lo ve esta cuenta** (2026-11-30,
 * `lib/sinPisar.ts`): sin costos para quien no los ve, igual que lo que recibe.
 * La de después de guardar sale de la lista tal como se va a volver a leer.
 */
const huellaMenus = (l: Menu[], veCostos: boolean) => huellaDe(veCostos ? l : sinCostos(l));
const comoSeLee = (l: Menu[]) => { const x = leerMenusDe(aFilasMenus(l)); return x.length ? x : POR_DEFECTO_MENUS; };

/**
 * Los nombres que aparecen en reservas y en líneas de cotización. Sin
 * `catch`: si no se pueden leer, no se sabe qué se usó, y quien llama decide.
 */
async function nombresVistos(): Promise<string[]> {
  const [reservas, lineas] = await Promise.all([leerReservas(), leerLineasPresupuesto()]);
  return [...menusConocidos(reservas, []), ...lineas.map((l) => l.concepto)];
}

/**
 * El catálogo, y cuáles productos ya se usaron: a esos la pantalla no les
 * ofrece *Quitar* sino *Desactivar*.
 */
export const GET = conLecturas([], async function GET(req: Request) {
  const no = await exigirVer(req, 'configurar');
  if (no) return no;
  try {
    const menus = await leerMenus();
    // Si las reservas no se pueden leer, se dan todos por usados: de más
    // nunca borra nada, de menos sí.
    const vistos = await nombresVistos().catch(() => null);
    const veCostos = puede((await quienEs(req)).rol as Rol, 'costos');
    return NextResponse.json({
      menus: veCostos ? menus : sinCostos(menus), veCostos, huella: huellaMenus(menus, veCostos),
      usados: vistos ? usados(menus, vistos) : menus.map((m) => m.nombre)
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Guarda la lista entera.
 *
 * Se limpia antes de escribir: nombres vacíos fuera y sin repetidos, donde
 * "repetido" se decide normalizado, para que no convivan `Tradiciones` y
 * `TRADICIONES` como si fueran dos menús. Es la misma idea que en la
 * configuración: lo que se guarda es exactamente lo que se va a volver a
 * leer.
 *
 * **No deja quitar un producto que ya se usó** (2026-11-10): responde 409
 * con su nombre. Ese se desactiva. Se comprueba acá y no solo en la pantalla.
 */
export const PUT = conLecturas([], async function PUT(req: Request) {
  const no = await exigir(req, 'configurar');
  if (no) return no;
  try {
    const { menus, huella } = await req.json();
    if (!Array.isArray(menus)) {
      return NextResponse.json({ error: 'Falta la lista de menús.' }, { status: 400 });
    }
    const limpia: Menu[] = [];
    const vistos = new Set<string>();
    for (const m of menus) {
      const p = limpiarProducto(m ?? {});
      if (!p.nombre || vistos.has(normalizar(p.nombre))) continue;
      vistos.add(normalizar(p.nombre));
      limpia.push(p);
    }
    const antes = await leerMenus();
    const veCostos = puede((await quienEs(req)).rol as Rol, 'costos');
    // **Si otro lo cambió mientras estaba abierto, no se guarda encima**
    // (2026-11-30, `lib/sinPisar.ts`): un producto que agregó otra persona se
    // habría borrado. La pantalla avisa y carga lo nuevo.
    if (huboChoque(huella, huellaMenus(antes, veCostos))) {
      return NextResponse.json({ error: MENSAJE_CHOQUE('la lista de productos'), choque: true }, { status: 409 });
    }
    // **Quien no ve los costos no los puede borrar** (2026-11-23): recibió el
    // catálogo sin ellos, así que lo que manda vuelve con el costo guardado.
    if (!veCostos) {
      const guardado = new Map(antes.map((m) => [normalizar(m.nombre), m.costo]));
      for (const m of limpia) m.costo = guardado.get(normalizar(m.nombre)) ?? 0;
    }
    const enUso = usados(antes, await nombresVistos());
    const bloqueados = quitadosUsados(antes, limpia, enUso);
    if (bloqueados.length) {
      return NextResponse.json({
        error: `No se puede quitar ${bloqueados.join(', ')}: ya se vendió o se cotizó. `
          + 'Desactívalo en vez de quitarlo.'
      }, { status: 409 });
    }
    await guardarMenus(limpia);
    await anotar({ ...(await quienEs(req)), accion: 'Cambió los productos',
      detalle: limpia.map((m) => `${m.nombre} ${m.precioEnLinea || '—'}/${m.precioEnLocal || '—'}`
        + (m.activo ? '' : ' (desactivado)'))
                     .join(' · ') });
    return NextResponse.json({ menus: veCostos ? limpia : sinCostos(limpia), usados: usados(limpia, enUso),
      huella: huellaMenus(comoSeLee(limpia), veCostos) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
