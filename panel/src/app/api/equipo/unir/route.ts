import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_TRABAJADORES } from '@/lib/equipo';
import { HOJA_COLABORADORES } from '@/lib/extras';
import { leerTrabajadores, leerColaboradores, renombrarEnPlanilla, quitarTrabajador, quitarColaborador, anotar } from '@/lib/datos';
import { cuentaDeCambios, fichasAUnir, fraseDeCambios } from '@/lib/renombrar';
import { exigir, quienEs } from '@/lib/permisos';

export const dynamic = 'force-dynamic';

/**
 * **Une dos fichas: pasa todo lo guardado de una a la otra y borra la que
 * sobra** (2026-12-08, lo pidió el cliente con las fichas de *Cristipher
 * Acevedo* y *Christopher Acevedo*, la misma persona anotada dos veces).
 *
 * - Para un trabajador, sus turnos, ajustes, pagos y boletas; para un
 *   colaborador, sus días, pagos y boletas (`DONDE` de `lib/renombrar.ts`,
 *   el mismo arrastre de un cambio de nombre y de *Es…*).
 * - **Primero se pasa lo guardado y después se borra la ficha**: si lo segundo
 *   falla, la ficha queda sin nada y se saca con *Quitar*; al revés, quedarían
 *   turnos sueltos.
 * - Si la persona queda dos veces el mismo día, se dice qué días, como en
 *   *Es…*: se saca de uno en la ventana del día.
 * - Lo pide la ventana con su confirmación (borra una ficha y cambia un nombre
 *   que otros usan), y queda en la bitácora.
 *
 * Lecturas: la tanda de las dos listas, y al unir, las pestañas donde vive el
 * nombre (turnos, ajustes, pagos y boletas, o días, pagos y boletas).
 */
export const POST = conLecturas([HOJA_TRABAJADORES, HOJA_COLABORADORES],
  async function POST(req: Request) {
    try {
      const b = await req.json().catch(() => ({}));
      const tipo = String(b?.tipo ?? '');
      if (tipo !== 'trabajador' && tipo !== 'colaborador') {
        return NextResponse.json({ error: 'No se sabe qué fichas unir.' }, { status: 400 });
      }
      const no = await exigir(req, tipo === 'trabajador' ? 'equipo' : 'extras');
      if (no) return no;
      const lista = tipo === 'trabajador' ? (await leerTrabajadores()).map((t) => t.nombre)
        : (await leerColaboradores()).map((c) => c.nombre);
      const r = fichasAUnir(lista, String(b?.de ?? '').trim(), String(b?.a ?? '').trim());
      if ('error' in r) return NextResponse.json({ error: r.error }, { status: 409 });

      const { celdas, repetidos } = await renombrarEnPlanilla(tipo, [{ de: r.de, a: r.a }]);
      if (tipo === 'trabajador') await quitarTrabajador(r.de); else await quitarColaborador(r.de);
      const frase = fraseDeCambios(cuentaDeCambios(celdas));
      await anotar({ ...(await quienEs(req)), accion: 'Unió dos fichas',
        detalle: `${r.de} → ${r.a}${frase ? ` · pasaron ${frase}` : ' · no tenía nada guardado'} · se borró la ficha de ${r.de}` });
      return NextResponse.json({ de: r.de, a: r.a, frase, repetidos });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 500 });
    }
  });
