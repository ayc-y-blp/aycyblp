import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_TRABAJADORES, trabajadorPorToken } from '@/lib/equipo';
import { HOJA_COLABORADORES, colaboradorPorToken } from '@/lib/extras';
import { leerTrabajadores, leerColaboradores, guardarTrabajador, guardarColaborador, anotar } from '@/lib/datos';
import { ahoraEnChile } from '@/lib/bitacora';
import {
  limpiarDatosPropios, camposQueCambian, aplicarDatosPropios, datosDe, marcaDatosPropios, cambiosDeHoy,
  CAMPOS_PROPIOS, TOPE_POR_DIA
} from '@/lib/datosPropios';

export const dynamic = 'force-dynamic';

/**
 * **Actualizar sus datos desde el link personal** (2026-12-17, lo pidió Juan
 * Manuel, gerencia; `lib/datosPropios.ts`). El formulario de `DatosPropios.tsx`
 * le pega acá, sin JavaScript, y esto vuelve a la página.
 *
 * **Lo protege el token de la dirección**, como a la página y a la libreta: con
 * uno que no calza no hace nada y responde lo mismo que un link que no existe.
 * **Solo contacto y banco**, de una lista cerrada; el nombre, el puesto, lo que
 * gana y el token no se pueden mandar. **Escribe solo la fila de esa persona**
 * (`guardarTrabajador` / `guardarColaborador`), nunca la lista entera.
 *
 * **Se guarda al tiro y queda por confirmar** (`Por confirmar`, la misma marca
 * de siempre): pagos la ve en el Informe, antes de transferir, y la confirma.
 * **Bitácora**: qué campos cambiaron, **sin los valores** (un número de cuenta
 * no va a la bitácora). **Tope**: `TOPE_POR_DIA` cambios al día.
 *
 * **Lecturas de Google**: una tanda (`Trabajadores` y `Colaboradores`).
 */
export const POST = conLecturas([HOJA_TRABAJADORES, HOJA_COLABORADORES], async function POST(
  req: Request, { params }: { params: { token: string } }
) {
  const token = decodeURIComponent(params.token);
  const volver = (como: string) => {
    const u = new URL(`/mi/${encodeURIComponent(token)}`, req.url);
    u.searchParams.set('datos', como);
    u.hash = 'datos';
    return NextResponse.redirect(u, 303);
  };
  try {
    const form = await req.formData();
    const entrada: Record<string, unknown> = {};
    form.forEach((v, k) => { if (typeof v === 'string') entrada[k] = v; });
    const [equipo, extras] = await Promise.all([leerTrabajadores().catch(() => []), leerColaboradores().catch(() => [])]);
    const trabajador = trabajadorPorToken(equipo, token);
    const colaborador = trabajador ? undefined : colaboradorPorToken(extras, token);
    const persona = trabajador ?? colaborador;
    if (!persona) return volver('Este link ya no sirve.');
    const limpio = limpiarDatosPropios(entrada);
    if (!limpio.ok) return volver(limpio.error);
    const cambian = camposQueCambian(datosDe(persona), limpio.datos);
    if (!cambian.length) return volver('ok-igual');
    const cuando = ahoraEnChile();
    if (cambiosDeHoy(persona.porConfirmar, cuando.slice(0, 10)) >= TOPE_POR_DIA) {
      return volver(`Hoy ya cambiaste tus datos ${TOPE_POR_DIA} veces. Si falta algo, avísale al equipo.`);
    }
    const nueva = { ...aplicarDatosPropios(persona, limpio.datos),
      porConfirmar: marcaDatosPropios(persona.porConfirmar, persona.nombre, cuando) };
    if (trabajador) await guardarTrabajador(nueva as typeof trabajador);
    else await guardarColaborador(nueva as NonNullable<typeof colaborador>);
    await anotar({ usuario: persona.nombre, rol: 'link personal', accion: 'Actualizó sus datos desde su link',
      detalle: cambian.map((k) => CAMPOS_PROPIOS[k]).join(', ') });
    return volver('ok');
  } catch {
    return volver('No se pudo guardar: vuelve a intentarlo.');
  }
});
