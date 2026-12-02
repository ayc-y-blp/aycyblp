/**
 * **La libreta, en el link personal** (2026-12-02, etapa 3; lo eligió el
 * cliente al proponerla: quienes no tienen cuenta *leen y marcan* desde su
 * link). Un trabajador o un colaborador ve acá lo que le mandaron —a su nombre
 * o a todo su grupo—: marca una tarea hecha, un aviso visto, y responde. **No
 * manda nada.**
 *
 * **Sin JavaScript**, como toda esta página: cada botón es un formulario que
 * le pega a `/mi/<token>/libreta` y vuelve acá. Lo que se puede hacer lo
 * decide `puedeHacer()`, la misma regla del panel.
 */
import { estaAbierta, esParaMi, leToca, loVio, puedeHacer, estaAtrasada, type Tarea, type Cuenta } from '@/lib/tareas';
import type { Fecha } from '@/lib/fechas';

const dia = (f: string) => (/^\d{4}-\d{2}-\d{2}/.test(f)
  ? new Date(`${f.slice(0, 10)}T12:00:00`).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
  : f);
const BOTON = 'flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-[3px] bg-panel px-4 text-[15px] font-bold';

export default function LibretaDelLink({ tareas, yo, token, hoy, aviso }: {
  tareas: Tarea[]; yo: Cuenta; token: string; hoy: Fecha;
  /** Lo que pasó con el último botón: `ok`, o por qué no se pudo. */
  aviso?: string;
}) {
  const mias = tareas.filter((t) => t.tipo !== 'nota' && estaAbierta(t) && esParaMi(t, yo))
    .sort((a, b) => Number(leToca(b, yo)) - Number(leToca(a, yo)) || b.creada.localeCompare(a.creada));
  if (!mias.length && !aviso) return null;
  const accion = `/mi/${encodeURIComponent(token)}/libreta`;
  const pendientes = mias.filter((t) => leToca(t, yo)).length;
  return (
    <section id="libreta" className="mt-5 overflow-hidden rounded-2xl border-[3px] border-cielo-fuerte/80 bg-cielo/[0.06]">
      <h2 className="flex min-h-[40px] items-center gap-2 bg-cielo px-3 text-[15px] font-extrabold uppercase tracking-wide text-tinta">
        <span aria-hidden>📋</span><span className="flex-1">Tu libreta</span>
        {pendientes > 0 && <span className="rounded-full bg-rojo-fuerte px-2.5 text-[14px] tabular-nums text-white">{pendientes}</span>}
      </h2>
      <div className="space-y-3 p-3">
        {aviso && (
          <p role="status" className={`rounded-xl border-2 px-3 py-2 text-[15px] font-semibold ${aviso === 'ok'
            ? 'border-verde-fuerte bg-verde/10 text-verde-texto' : 'border-rojo-fuerte bg-rojo/10 text-rojo-texto'}`}>
            {aviso === 'ok' ? '✓ Listo, quedó anotado.' : aviso}
          </p>
        )}
        {!mias.length && <p className="text-[15px] text-hueso/75">No tienes nada pendiente.</p>}
        {mias.map((t) => {
          const esAviso = t.tipo === 'aviso';
          const atrasada = estaAtrasada(t, hoy);
          return (
            <article key={t.id} className={`space-y-2 rounded-2xl border-2 bg-panel p-3 ${atrasada ? 'border-rojo-fuerte' : 'border-hueso/35'}`}>
              <p className="whitespace-pre-line text-[16px] font-semibold leading-snug">{esAviso && <span aria-hidden>📣 </span>}{t.que}</p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-hueso/75">
                <span>De <b className="text-hueso">{t.de}</b></span><span>{dia(t.creada)}</span>
                {t.plazo && (
                  <span className={`rounded-full px-2 text-[13px] font-semibold ${atrasada
                    ? 'border-2 border-rojo-fuerte bg-rojo/10 text-rojo-texto' : 'border border-hueso/40'}`}>
                    {atrasada ? `Atrasada: era para el ${dia(t.plazo)}` : t.plazo === hoy ? 'Para hoy' : `Para el ${dia(t.plazo)}`}
                  </span>
                )}
              </p>
              {t.conversacion.some((m) => m.texto) && (
                <ul className="space-y-1 rounded-r-lg border-l-4 border-cielo-fuerte bg-cielo/[0.07] py-1 pl-3 pr-2">
                  {t.conversacion.filter((m) => m.texto).map((m, i) => (
                    <li key={i} className="text-[14px] leading-snug"><span className="text-hueso/65">{m.quien} · {dia(m.cuando)}: </span>{m.texto}</li>
                  ))}
                </ul>
              )}
              {puedeHacer(t, yo, 'hecha') && (
                <form method="post" action={accion}>
                  <input type="hidden" name="id" value={t.id} /><input type="hidden" name="accion" value="hecha" />
                  <button type="submit" className={`${BOTON} w-full border-verde-fuerte text-verde-texto`}>✓ Ya lo hice</button>
                </form>
              )}
              {puedeHacer(t, yo, 'visto') && (
                <form method="post" action={accion}>
                  <input type="hidden" name="id" value={t.id} /><input type="hidden" name="accion" value="visto" />
                  <button type="submit" className={`${BOTON} w-full border-cielo-fuerte text-cielo-texto`}>👍 Visto</button>
                </form>
              )}
              {esAviso && loVio(t, yo) && <p className="text-[14px] font-semibold text-verde-texto">✓ Lo viste</p>}
              {puedeHacer(t, yo, 'comentar') && (
                <form method="post" action={accion} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={t.id} /><input type="hidden" name="accion" value="comentar" />
                  <input name="texto" required maxLength={1000} placeholder="Responder…" aria-label="Responder"
                    className="min-h-[44px] w-full min-w-0 rounded-xl border-2 border-hueso/25 bg-tinta px-3 text-[16px]" />
                  <button type="submit" className={`${BOTON} border-hueso/30`}>Enviar</button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
