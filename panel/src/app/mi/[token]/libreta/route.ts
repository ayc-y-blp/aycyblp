import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_TRABAJADORES, trabajadorPorToken } from '@/lib/equipo';
import { HOJA_COLABORADORES, colaboradorPorToken } from '@/lib/extras';
import { aplicarAccion, type AccionTarea, type Cuenta } from '@/lib/tareas';
import { leerTrabajadores, leerColaboradores, cambiarTarea, anotar } from '@/lib/datos';
import { ahoraEnChile } from '@/lib/bitacora';

export const dynamic = 'force-dynamic';

/**
 * **La libreta desde el link personal** (2026-12-02, etapa 3): los botones de
 * `Libreta.tsx` —*✓ Ya lo hice*, *👍 Visto* y *Responder…*— le pegan acá como
 * formularios, sin JavaScript, y esto vuelve a la página.
 *
 * **Lo que lo protege es el token de la dirección**, como a la página: busca
 * a la persona entre los trabajadores y los colaboradores activos, y con un
 * token que no calza no hace nada. **Solo esas tres acciones**, y sobre lo que
 * es suyo: lo decide `puedeHacer()` con lo escrito en la planilla al momento.
 * No puede mandar, editar, anular ni reabrir.
 *
 * **Lecturas de Google**: una tanda (`Trabajadores` y `Colaboradores`) y la
 * de `Tareas`, fresca, para saber en qué fila escribir.
 */
const ACCIONES: AccionTarea[] = ['hecha', 'visto', 'comentar'];

export const POST = conLecturas([HOJA_TRABAJADORES, HOJA_COLABORADORES], async function POST(
  req: Request, { params }: { params: { token: string } }
) {
  const token = decodeURIComponent(params.token);
  const volver = (como: string) => {
    const u = new URL(`/mi/${encodeURIComponent(token)}`, req.url);
    u.searchParams.set('libreta', como);
    u.hash = 'libreta';
    return NextResponse.redirect(u, 303);
  };
  try {
    const form = await req.formData();
    const accion = String(form.get('accion') ?? '') as AccionTarea;
    const id = String(form.get('id') ?? '').trim();
    if (!ACCIONES.includes(accion) || !id) return volver('No se pudo: vuelve a intentarlo.');
    const [equipo, extras] = await Promise.all([leerTrabajadores().catch(() => []), leerColaboradores().catch(() => [])]);
    const trabajador = trabajadorPorToken(equipo, token);
    const colaborador = trabajador ? undefined : colaboradorPorToken(extras, token);
    const persona = trabajador ?? colaborador;
    if (!persona) return volver('Este link ya no sirve.');
    const yo: Cuenta = { usuario: persona.nombre, rol: 'link personal', clase: trabajador ? 'equipo' : 'extra' };
    const r = await cambiarTarea(id, (t) => aplicarAccion(t, accion, String(form.get('texto') ?? ''), yo, ahoraEnChile()));
    if (!r) return volver('Eso ya no está en la libreta.');
    if ('error' in r) return volver(accion === 'comentar' ? 'Escribe algo antes de enviar.' : 'Eso ya estaba marcado.');
    // Marcar visto no le cambia nada a otro: no va a la bitácora.
    if (accion !== 'visto') {
      await anotar({ usuario: persona.nombre, rol: 'link personal',
        accion: accion === 'hecha' ? 'Marcó una tarea hecha' : 'Escribió en una tarea', detalle: r.id });
    }
    return volver('ok');
  } catch {
    return volver('No se pudo guardar: vuelve a intentarlo.');
  }
});
