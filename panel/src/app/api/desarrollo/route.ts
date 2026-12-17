import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { quienEs } from '@/lib/permisos';
import { ahoraEnChile } from '@/lib/bitacora';
import { marcarEnDesarrollo, anotar } from '@/lib/datos';
import { puedeMandarADesarrollo, marcaDesarrollo } from '@/lib/promptDesarrollo';

export const dynamic = 'force-dynamic';

/**
 * **🤖 En desarrollo** (2026-12-16, `lib/promptDesarrollo.ts`).
 *
 * `POST { tareas: [ids], comentarios: [ids], quitar? }`: al copiar el prompt
 * de una o varias, las marca *En desarrollo* (con la fecha y quién); con
 * `quitar`, saca la marca (el *↺ Deshacer*). El prompt lo arma la pantalla
 * con lo que ya tiene: acá solo se escribe la marca.
 *
 * **Quién**: el administrador (`MANDAN_A_DESARROLLO`), que es quien ve todos
 * los comentarios y desarrolla. **Lecturas de Google**: hasta dos, cada
 * pestaña fresca una vez, para saber en qué fila escribir; se escriben solo
 * esas celdas. Queda en la bitácora con los IDs, sin el texto.
 */

const ID = /^[A-Za-z0-9_.-]{1,40}$/;
const ids = (v: unknown) =>
  [...new Set((Array.isArray(v) ? v : []).map((x) => String(x ?? '').trim()).filter((x) => ID.test(x)))].slice(0, 50);

// Sin precarga: las dos lecturas son frescas, para saber en qué fila escribir.
// `conLecturas` fija igual la empresa de la petición.
export const POST = conLecturas([], async function POST(req: Request) {
  const quien = await quienEs(req);
  if (!puedeMandarADesarrollo(quien.rol)) {
    return NextResponse.json({ error: 'Mandar a desarrollo es del administrador.', permiso: true }, { status: 403 });
  }
  try {
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    const tareas = ids(cuerpo.tareas);
    const comentarios = ids(cuerpo.comentarios);
    if (!tareas.length && !comentarios.length) {
      return NextResponse.json({ error: 'Elige al menos una tarea o un comentario.' }, { status: 400 });
    }
    const quitar = cuerpo.quitar === true;
    const r = await marcarEnDesarrollo({ tareas, comentarios }, quitar ? '' : marcaDesarrollo(ahoraEnChile(), quien.usuario));
    await anotar({ ...quien, accion: quitar ? 'Quitó la marca En desarrollo' : 'Mandó a desarrollo',
      detalle: [...tareas, ...comentarios].join(' · ') });
    return NextResponse.json({ ok: true, ...r });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
