'use client';
/**
 * **🎁 Aplicar promoción** (2026-11-24, lo pidió el cliente: *"el vendedor
 * manualmente también tiene que poder elegir las promociones. Y con toda la
 * posibilidad de editarlo dentro de la cotización según las reglas que
 * permite la configuración"*). La ventanita que se abre desde el paso
 * Productos de la cotización, al lado del descuento sobre el total.
 *
 * - **Las promociones activas, a la vista**: son pocas y fijas (las de
 *   *Productos → 🎁 Promociones*), así que van como botones, no con buscador.
 * - **Dice qué pasa** antes de aplicar: qué menú de adulto se reemplaza,
 *   qué productos se agregan, qué descuento queda y si perdona el arriendo
 *   ese día. Lo demás de la cotización se queda (`aplicarALineas()`).
 * - **Bajo su mínimo de personas no rige** (`rigePromocion()`): se puede
 *   aplicar igual —el grupo puede crecer—, y lo dice.
 * - **Con el evento dentro de su plazo de anticipación no se aplica**
 *   (2026-11-24, `faltaAnticipacion()`): el karting o el taller de queso no
 *   se alcanzan a organizar. El botón de esa promoción se apaga y dice por
 *   qué; quien aprueba la puede aplicar igual, con el aviso. El servidor lo
 *   vuelve a mirar.
 * - **Sin menús, pregunta para cuántos** (2026-12-02): desde que la gente la
 *   definen los menús, una cotización sin menús no tiene cantidad. Parte en
 *   el mínimo de la promoción y se mueve con − y +; con menús, es su suma.
 * - Después todo se edita como siempre: cantidades, precios, quitar o sumar
 *   productos. **Su descuento vale aunque pase el tope del vendedor**
 *   (lo decidió el cliente: *"que valga el descuento de la promoción"*); lo
 *   comprueba el servidor (`conTopes()` en `/api/presupuestos`).
 * - **Una promoción por precio** (2026-12-02, el *Combate de Parrillas*): en
 *   vez de un descuento, el menú entra con el precio por persona del tramo del
 *   grupo y el día (`precioDelTramo()`), y se edita como cualquier precio.
 */
import { useState } from 'react';
import Dialogo from './Dialogo';
import { marcoGrupo, marcoTarjeta, fichaTitulo, FICHA_VENTANA } from './TarjetaLista';

/** Las tres secciones, con fichas del mismo ancho (regla de los títulos hermanos). */
const FICHA = `${FICHA_VENTANA} w-[19rem]`;
import {
  ARRIENDO_PROMO, beneficioDePromocion, rigePromocion, aplicarALineas, faltaAnticipacion, porPrecio, precioMasBajo,
  esFinDeSemana, type Promocion
} from '@/lib/promociones';
import { enPesos } from '@/lib/ocupacion';
import { hoy } from '@/lib/fechas';
import type { Menu } from '@/lib/menus';

/**
 * *−10% · −15% desde 50*: el descuento de la promoción con sus tramos. Una por
 * precio (2026-12-02): *$80.000 a $100.000 por persona, según el grupo y el día*.
 */
export const textoDescuentoPromo = (p: Pick<Promocion, 'descuento' | 'tramos'> & Partial<Pick<Promocion, 'precios'>>) => {
  if (porPrecio(p)) {
    const alto = Math.max(...p.precios!.flatMap((t) => [t.semana, t.finde]));
    const bajo = precioMasBajo(p);
    return `${enPesos(bajo)}${alto > bajo ? ` a ${enPesos(alto)}` : ''} por persona, según el grupo y el día`;
  }
  return [p.descuento ? `−${p.descuento}%` : 'sin descuento', ...p.tramos.map((t) => `−${t.descuento}% desde ${t.desde}`)].join(' · ');
};

export default function AplicarPromocion({ promociones, catalogo, invitados, fecha, pasaPorEncima, yaEstan, onCerrar, onAplicar }: {
  promociones: Promocion[];
  catalogo: Menu[];
  invitados: number;
  fecha: string;
  /** Quien aprueba (`showBajoMinimo`): aplica una promoción aunque el evento esté dentro de su plazo. */
  pasaPorEncima: boolean;
  /** Las líneas que ya tiene la cotización: lo que ya está no se repite. */
  yaEstan: { concepto: string; personas: number }[];
  onCerrar: () => void;
  /** Con la gente con que se aplica: la de los menús, o la que se eligió acá si no hay. */
  onAplicar: (promo: Promocion, menu: string, personas: number) => void;
}) {
  const activas = promociones.filter((p) => p.activa);
  const hoyChile = hoy();
  /** Los días de anticipación que le faltan a esa promoción con el día de la cotización, o 0. */
  const falta = (p: Promocion) => faltaAnticipacion(p, fecha, hoyChile);
  const [elegida, setElegida] = useState<Promocion | null>(
    activas.length === 1 && (pasaPorEncima || !falta(activas[0])) ? activas[0] : null);
  const [menu, setMenu] = useState('');
  /** Sin menús en la cotización: para cuántas personas (2026-12-02). Parte en el mínimo de la promoción. */
  const [paraCuantos, setParaCuantos] = useState(0);
  const sinGente = invitados <= 0;
  const gente = sinGente ? (paraCuantos || Math.max(1, elegida?.minimo ?? 1)) : invitados;
  const faltaMenu = !!elegida && elegida.menus.length > 1 && !menu;
  const resultado = elegida && !faltaMenu
    ? aplicarALineas(elegida, menu, gente, '', catalogo, yaEstan, fecha) : null;
  const menuElegido = elegida ? (elegida.menus.length === 1 ? elegida.menus[0] : menu) : '';
  // Si un menú pasa al de la promoción, eso ya se dice arriba: no se repite en *Se agrega*.
  const nuevas = (resultado?.agregadas ?? []).filter((l) => !(resultado?.reemplazadas.length && l.concepto === menuElegido));
  const beneficio = elegida ? beneficioDePromocion(elegida, gente, fecha) : null;

  return (
    <Dialogo titulo="🎁 Aplicar una promoción" onCerrar={onCerrar} ancho="max-w-2xl">
      {activas.length === 0 ? (
        <p className="text-[15px]">
          No hay promociones activas. Se arman en <b>Productos → 🎁 Promociones</b>.
        </p>
      ) : (
        <div className={`${marcoGrupo('oro')} p-3`}>
          <p className="flex"><span data-banda-grupo="oro" className={`${fichaTitulo('oro')} ${FICHA}`}><span aria-hidden>🎁</span>Promociones activas</span></p>
          <div role="radiogroup" aria-label="Promoción" className="mt-2 grid gap-2 lg:grid-cols-2">
            {activas.map((p) => {
              const es = elegida?.id === p.id;
              const fuera = falta(p) > 0;
              const apagada = fuera && !pasaPorEncima;
              return (
                <button key={p.id} type="button" role="radio" aria-checked={es} disabled={apagada}
                  onClick={() => { setElegida(p); setMenu(''); setParaCuantos(0); }}
                  className={`${marcoTarjeta(es, 'normal', false, true)} block min-h-[44px] w-full px-3 py-2 text-left disabled:cursor-not-allowed disabled:border-dashed disabled:opacity-60`}>
                  <span className="block text-[15px] font-semibold">{p.nombre}</span>
                  <span className="block text-[13px] text-hueso/75">
                    Desde {Math.max(1, p.minimo)} personas · {textoDescuentoPromo(p)}
                    {p.arriendo !== ARRIENDO_PROMO.siempre ? ` · ${p.arriendo.toLowerCase()}` : ''}
                    {p.anticipacion > 0 ? ` · con ${p.anticipacion} días de anticipación` : ''}
                  </span>
                  {fuera && (
                    <span className="mt-0.5 block text-[13px] font-semibold text-ambar-texto">
                      ⚠ El evento es antes de {p.anticipacion} días{apagada ? ': no se puede aplicar' : ''}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {elegida && elegida.menus.length > 1 && (
        <div className={`${marcoGrupo('cielo')} mt-3 p-3`}>
          <p className="flex"><span data-banda-grupo="cielo" className={`${fichaTitulo('cielo')} ${FICHA}`}><span aria-hidden>🍽</span>¿Qué menú?</span></p>
          <div role="radiogroup" aria-label="Menú" className="mt-2 flex flex-wrap gap-2">
            {elegida.menus.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={m === menu} onClick={() => setMenu(m)}
                className={`boton min-h-[40px] !border-2 ${m === menu ? '!border-oro bg-oro/15 font-semibold' : ''}`}>
                {m}
              </button>
            ))}
          </div>
        </div>
      )}

      {elegida && sinGente && (
        <div className={`${marcoGrupo('ambar')} mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 p-3`}>
          <p className="flex"><span data-banda-grupo="ambar" className={`${fichaTitulo('ambar')} ${FICHA}`}><span aria-hidden>👥</span>¿Para cuántas personas?</span></p>
          <div className="flex items-center gap-2">
            <button type="button" className="boton h-11 w-11 text-xl" aria-label="Una persona menos"
              onClick={() => setParaCuantos(Math.max(1, gente - 1))}>−</button>
            <input type="number" min={1} value={gente} aria-label="Para cuántas personas"
              onChange={(e) => setParaCuantos(Math.max(1, Math.round(Number(e.target.value) || 1)))}
              className="h-11 w-20 rounded border border-hueso/20 bg-tinta text-center text-[17px] font-bold focus:border-oro focus:outline-none" />
            <button type="button" className="boton h-11 w-11 text-xl" aria-label="Una persona más"
              onClick={() => setParaCuantos(gente + 1)}>+</button>
          </div>
          <p className="text-[13px] text-hueso/70">La cotización todavía no tiene menús.</p>
        </div>
      )}

      {elegida && beneficio && !faltaMenu && (
        <div className="mt-3 space-y-1 text-[15px]">
          {falta(elegida) > 0 && (
            <p className="text-ambar-texto">
              ⚠ Se cotiza con al menos {falta(elegida)} días de anticipación, y el evento es antes. Tú la puedes
              aplicar igual: lo que incluye puede no alcanzar a organizarse.
            </p>
          )}
          <p>
            {resultado?.reemplazadas.length ? (
              <>{resultado.reemplazadas.map((l) => `${l.concepto} (${l.personas})`).join(' y ')} pasa a <b>{menuElegido}</b>. </>
            ) : null}
            {nuevas.length
              ? <>Se agrega {nuevas.map((l) => l.personas > 0 ? `${l.concepto} (${l.personas})` : l.concepto).join(', ')}. </>
              : resultado?.reemplazadas.length ? null : <>Sus productos ya están en la cotización. </>}
            Lo demás se queda.
          </p>
          {rigePromocion(elegida, gente) ? (
            <p>
              Con {gente} personas,{' '}
              {beneficio.precio !== null
                ? <><b>{enPesos(beneficio.precio)} por persona</b> en {menuElegido}
                  {' '}({/^\d{4}-\d{2}-\d{2}$/.test(fecha)
                    ? (esFinDeSemana(fecha) ? 'sábado o domingo' : 'de lunes a viernes')
                    : 'sin día exacto, el de fin de semana'})</>
                : <b>−{beneficio.descuento}% sobre el total</b>}
              {beneficio.sinArriendo ? <>, y <b>sin arriendo</b> ese día</> : null}.
            </p>
          ) : (
            <p className="text-ambar-texto">
              ⚠ Pide desde {Math.max(1, elegida.minimo)} personas: con {gente} no rige su
              {porPrecio(elegida) ? ' precio' : ' descuento'}
              {elegida.arriendo !== ARRIENDO_PROMO.siempre ? ' ni su arriendo' : ''}, hasta que lleguen.
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button type="button" className="boton min-h-[44px] !border-2" onClick={onCerrar}>Volver</button>
        <button type="button" disabled={!elegida || faltaMenu}
          onClick={() => elegida && onAplicar(elegida, menu, gente)}
          className="boton boton-relleno min-h-[44px] disabled:opacity-50">
          Aplicar la promoción
        </button>
      </div>
    </Dialogo>
  );
}
