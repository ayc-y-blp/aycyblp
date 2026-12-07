'use client';

/**
 * El mes completo, para planificar el equipo también los días cerrados.
 *
 * Existe por algo que pasa seguido en el restaurante: **hay días en que no
 * entra nadie y sin embargo se trabaja.** Preparar un matrimonio, dejar la
 * carne lista, montar el salón. Esos días no están en el calendario de la
 * portada —y no deberían estarlo: ese calendario es el comercial, el que
 * contesta cómo va la ocupación, y llenarlo de martes vacíos le quita
 * justamente eso— así que no había forma de asignarles equipo.
 *
 * Acá están **todos los días del mes**, los abiertos y los que no, y
 * cualquiera se puede planificar — y marcar quién llegó, que es lo que hace
 * la jefa de turno con esta misma ventana abierta.
 *
 * **Un día de preparación no es un dato nuevo: se deduce.** Si un día no
 * recibe público y tiene gente asignada, es preparación. No hay columna que
 * llenar ni casilla que marcar, y por lo tanto tampoco hay dos verdades que
 * se puedan desalinear — el mismo criterio con el que un turno sin pasar
 * lista no suma nada.
 *
 * **Planificar un día cerrado no lo abre.** Los turnos viven en su propia
 * pestaña y no tocan `Fechas Hábiles`, así que el sitio sigue sin ofrecer
 * ese día. Se dice en pantalla porque es la duda razonable al usarlo.
 */
import AvisoFijo from './AvisoFijo';
import AyudaCorta from './AyudaCorta';
import { useEffect, useMemo, useState } from 'react';
import Ayuda from './Ayuda';
import FechaDia, { MARCO_HOY } from './FechaDia';
import { Pastilla, PastillaCotizado } from './Pastilla';
import { enPesos } from '@/lib/ocupacion';
import BandaSeccion, { TONO } from './BandaSeccion';
import { Aviso } from './CalendarView';
import EquipoDialogo from './EquipoDialogo';
import { COLOR_TARJETA } from './TarjetaDia';
import { partesDelDia } from './PuntoDia';
import { BandaMes, Renglon, renglonesPorSemana } from './CeldaMes';
import Clima, { usePronostico } from './Clima';
import { resumenEquipo, esPreparacion,
         type Puesto, type Trabajador, type Turno } from '@/lib/equipo';
import type { Ocupacion } from '@/lib/tipos';
import { estaCerrado, cierreDe, faltaParaCerrar, diasPorCerrar, type Cierre } from '@/lib/cierres';
import { propinaCerrada } from '@/lib/cierreDelDia';
import type { Extra } from '@/lib/extras';
import { diasDelMes, sumarMeses, mesDe, mesEnPalabras, diaSemana, hoy,
         enPalabras } from '@/lib/fechas';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Lunes primero, que es la convención chilena y la que ya usa el sitio. */
const columna = (f: string) => (diaSemana(f) === 0 ? 6 : diaSemana(f) - 1);

export default function CalendarioEquipo({ dia }: { dia?: string } = {}) {
  const [mes, setMes] = useState(() => mesDe(dia ?? hoy()));
  const pronostico = usePronostico();
  const [equipo, setEquipo] = useState<{
    puestos: Puesto[]; trabajadores: Trabajador[]; turnos: Turno[]; propinas?: import('@/lib/propinas').PartesPropina[];
    cierres: Cierre[]; extras: Extra[]; verSueldos: boolean; puedeCorregir: boolean; puedeCerrar: boolean;
  } | null>(null);
  const [ocupacion, setOcupacion] = useState<Ocupacion[]>([]);
  // Con `?dia=` se abre esa ventana apenas cargue el equipo.
  const [planificando, setPlanificando] = useState<string | null>(dia ?? null);
  const [error, setError] = useState('');

  const cargarEquipo = () =>
    fetch('/api/equipo').then((r) => r.json())
      .then((d) => {
        if (d.error) return setError(d.error);
        setEquipo({
          puestos: d.puestos ?? [], trabajadores: d.trabajadores ?? [],
          turnos: d.turnos ?? [], propinas: d.propinas ?? [], cierres: d.cierres ?? [], extras: d.extras ?? [],
          verSueldos: !!d.verSueldos, puedeCorregir: !!d.puedeCorregir, puedeCerrar: !!d.puedeCerrar
        });
      })
      .catch((e) => setError(String(e)));

  // **La ocupación se pide del mes que se está mirando, no de hoy en
  // adelante.** Pedirla sin rango es lo que hacía que un mes pasado saliera
  // entero como "preparación": sin ocupación ningún día recibe público, y la
  // regla de preparación es justamente "tiene equipo y no recibe público".
  // De paso, la tarjeta decía 0 personas en días que sí tuvieron gente.
  //
  // La ocupación es solo para pintar el mes: si falla, el calendario se
  // dibuja igual y se puede planificar. Lo que no se podría es saber cuánta
  // gente viene, y eso se nota solo.
  const cargarDias = (m: string) => {
    const dias = diasDelMes(m);
    if (dias.length === 0) return;
    const rango = `desde=${dias[0]}&hasta=${dias[dias.length - 1]}`;
    fetch(`/api/ocupacion?${rango}`).then((r) => r.json())
      .then((d) => { if (d.ocupacion) setOcupacion(d.ocupacion); })
      .catch(() => {});
  };

  useEffect(() => { cargarEquipo(); }, []);
  // Y se vuelve a pedir al cambiar de mes, que es cuando cambia el rango.
  useEffect(() => { cargarDias(mes); }, [mes]);

  const porFecha = useMemo(
    () => new Map(ocupacion.map((o) => [o.fecha, o])), [ocupacion]
  );
  const dias = useMemo(() => diasDelMes(mes), [mes]);
  const turnos = equipo?.turnos ?? [];
  const puestos = equipo?.puestos ?? [];

  const cierres = equipo?.cierres ?? [];
  const extras = equipo?.extras ?? [];
  const cerrado = (f: string) => estaCerrado(cierres, f);
  const falta = (f: string) => faltaParaCerrar(turnos, extras, f);
  // **La propina cerrada también frena el cierre** (2026-12-07): la celda y el
  // aviso de arriba lo dicen, para que no digan *listo* mientras la ventana
  // dice *Falta resolver*.
  const propinas = equipo?.propinas ?? [];
  const sinCerrarPropina = (f: string) => !propinaCerrada(propinas, turnos, f);

  const personasDe = (f: string) => porFecha.get(f)?.tomadas ?? 0;
  const resumenDe = (f: string) => resumenEquipo(turnos, puestos, f, personasDe(f));

  const prepara = (f: string) => esPreparacion({
    conEquipo: resumenDe(f).total > 0,
    abierto: !!porFecha.get(f) && !porFecha.get(f)!.bloqueada,
    personas: personasDe(f)
  });

  // Cuántos días del mes tienen equipo, y cuántos de esos son preparación.
  const conEquipo = dias.filter((f) => resumenDe(f).total > 0);
  const preparacion = conEquipo.filter(prepara);
  // **Qué renglones lleva cada semana** (2026-12-02, `CeldaMes.tsx`): si un día
  // de la fila tiene el dato, los demás le dejan su lugar.
  const renglones = renglonesPorSemana(dias, columna(dias[0] ?? hoy()), (f) => {
    const oc = porFecha.get(f); const r = resumenDe(f);
    return [
      pronostico.get(f) ? 'clima' : '', partesDelDia(oc, prepara(f)) ? 'estado' : '',
      oc && !oc.bloqueada ? 'reservas' : '', r.total > 0 ? 'equipo' : '', r.faltan > 0 ? 'faltan' : '',
      oc && oc.presupuestos > 0 ? 'cotizado' : ''
    ].filter(Boolean);
  });
  // Los días que ya pasaron, tienen equipo y nadie cerró todavía. Es lo que
  // el encargado tiene que ir a mirar, y por eso va arriba y no escondido
  // en una celda del mes.
  const porCerrar = diasPorCerrar(turnos, extras, cierres, hoy())
    .filter((f) => dias.includes(f));

  if (error) return <Aviso error={error} />;

  return (
    <section>
      {/* La banda celeste de Turnos: mismo formato que Reservas y
          Cotizaciones, su propio tono. Ver `BandaSeccion.tsx`. */}
      <BandaSeccion tono="cielo" icono="👥" seccion="Turnos" titulo="Calendario del equipo"
        ayuda={<Ayuda tema="turnos" />} />
      {/* En el computador los dos avisos van lado a lado (2026-11-21). */}
      <div className="lg:flex lg:items-start lg:gap-3">
      <AvisoFijo clave="turnos-intro" className="mb-3 max-w-2xl lg:mb-4 lg:flex-1">
        El mes completo, para asignar equipo <strong>cualquier día</strong>,
        incluidos los que no reciben público: los de preparación, montaje o
        cierre. <strong>Apreta el día</strong> —el que sea— y asígnale equipo;
        ahí mismo se marca quién llegó.
      </AvisoFijo>
      <AvisoFijo clave="turnos-cerrado" className="mb-5 max-w-2xl lg:mb-4 lg:flex-1">
        Planificar un día cerrado <strong>no lo abre al público</strong>, así
        que un día de preparación no necesita nada más. Abrir un día para
        recibir reservas se sigue haciendo en el{' '}
        <a href="/reservas" className="text-oro hover:underline">calendario</a>.
      </AvisoFijo>
      </div>

      {/* **Lo que falta por cerrar, arriba y no escondido en una celda.**
          Lo pidió el cliente así: una vez que el día pasó, el panel avisa
          cuánta gente y cuántas actividades quedaron sin confirmar, y desde
          ahí se cierra. Un día que todavía no llega no aparece: nadie puede
          decir quién vino a un sábado que no ha ocurrido. */}
      {porCerrar.length > 0 && (
        <div className="mb-5 rounded border border-ambar/50 bg-ambar/5 p-4 lg:mb-4 lg:flex lg:items-center lg:gap-3 lg:p-2">
          {/* **El porqué, en su `?`** (2026-11-21, lo pidió el cliente: *"vamos
              a capacitar a la gente y después molesta mucho texto
              constante"*). A la vista queda cuántos son y cuáles. */}
          <p className="flex shrink-0 items-center gap-2 text-sm font-semibold text-ambar-texto">
            {porCerrar.length === 1
              ? 'Hay un día por cerrar.'
              : `Hay ${porCerrar.length} días por cerrar.`}
            <AyudaCorta tema="diasPorCerrar" />
          </p>
          <div className="mt-2 flex flex-wrap gap-2 lg:mt-0">
            {porCerrar.map((f) => {
              const x = falta(f);
              return (
                <button key={f} onClick={() => setPlanificando(f)}
                  className="tecla rounded-lg border-2 border-ambar/50 px-2.5 py-1.5 text-[13px]
                             hover:border-oro">
                  <FechaDia fecha={f} tamano="aviso" conMes />
                  {x.sinMarcar > 0 && (
                    <span className="text-ambar-texto"> · {x.sinMarcar} sin marcar</span>
                  )}
                  {x.extrasSinConfirmar > 0 && (
                    <span className="text-ambar-texto">
                      {' '}· {x.extrasSinConfirmar} extra{x.extrasSinConfirmar === 1 ? '' : 's'}
                    </span>
                  )}
                  {sinCerrarPropina(f) && <span className="text-ambar-texto"> · propina sin cerrar</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* La caja del mes, con el tono de Turnos, como las cajas de semana de
          Reservas y Cotizaciones. */}
      <div className={`rounded-lg p-3 ${TONO.cielo.caja}`}>
      {/* **El mes, en una banda morada** (2026-12-02): el color del equipo, con
          los botones de mes adentro. Antes, una línea gris. */}
      <BandaMes tono="morado" icono="👥" mes={mesEnPalabras(mes)}
        onAnterior={() => setMes(sumarMeses(mes, -1))} onSiguiente={() => setMes(sumarMeses(mes, 1))}>
        {conEquipo.length} {conEquipo.length === 1 ? 'día' : 'días'} con equipo
        {preparacion.length > 0 && <> · {preparacion.length} de preparación</>}
      </BandaMes>

      {/* Siete columnas no caben en un teléfono sin volver ilegible cada
          celda, así que el mes se desplaza de lado DENTRO de su caja. Es lo
          mismo que hacen las tablas del panel, y es preferible a achicar el
          texto hasta que "preparación" no se lea. */}
      {/* `relative` no es decorativo: sin él la caja clipea el mes pero el
          documento igual queda 95px más ancho que la pantalla, y en un
          teléfono **la página entera se corre de lado** —los títulos y los
          botones incluidos—, que es justo lo que este desplazamiento
          interno viene a evitar. Comprobado a 393px. */}
      <div className="relative overflow-x-auto pb-1">
       <div className="min-w-[840px]">
        <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-semibold
                        uppercase tracking-wide text-hueso/60">
          {DIAS.map((d) => <div key={d} className="pb-1">{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
        {/* Los huecos hasta el primer día, para que caiga en su columna. */}
        {Array.from({ length: columna(dias[0] ?? hoy()) }, (_, i) => (
          <div key={`hueco-${i}`} />
        ))}

        {dias.map((f) => {
          const oc = porFecha.get(f);
          const res = resumenDe(f);
          const preparando = prepara(f);
          const estado = partesDelDia(oc, preparando);
          // **El contenido va pegado arriba, y eso hay que pedirlo.** Las celdas
          // de una fila se estiran todas a la más alta, y el contenido de un
          // `<button>` se centra en vertical por defecto —es comportamiento propio
          // del botón, no del CSS de la página—, así que el número del día quedaba
          // a media altura, distinto en cada celda según cuántas líneas trajera.
          // Con `flex-col` y `justify-start` queda siempre en la primera línea y
          // lo demás se va acumulando debajo.
          //
          // **El piso baja a 80px en el computador** (2026-12-07, las filas más
          // bajas): un día vacío ya no reserva 104px; uno con datos mide lo suyo.
          return (
            <button key={f} data-tarjeta onClick={() => setPlanificando(f)} disabled={!equipo}
              title={`${enPalabras(f)} · planificar el equipo`}
              className={`flex min-h-[104px] flex-col items-stretch justify-start lg:min-h-[80px]
                          overflow-hidden rounded border p-2
                          text-left align-top
                          text-[13px] leading-snug transition
                          hover:border-oro disabled:opacity-40 ${f === hoy() ? MARCO_HOY : ''}
                          ${preparando ? 'border-cafe/50 bg-cafe/[0.06]'
                             : oc ? COLOR_TARJETA(oc)
                                  : 'border-hueso/10 bg-panel'}`}>
              {/* **Tres líneas fijas, ninguna que envuelve** (2026-11-06). La
                  fecha y el punto de color arriba; el pronóstico debajo; y la
                  palabra del estado en su propia línea, con todo el ancho de
                  la celda. Antes la palabra iba al lado de la fecha y del
                  pronóstico, y en un teléfono "preparación" no cabía y se
                  cortaba: un dato que desaparece a medias es peor que uno
                  chico. */}
              {/* La línea de la fecha mide lo mismo con o sin *HOY* (2026-12-02): si
                  no, la celda de hoy bajaba sus renglones 4px respecto de la semana. */}
              <span className="flex h-[22px] items-center justify-between gap-1">
                {/* **La fecha es lo primero que se busca** (2026-11-06, lo
                    pidió el cliente: iba a 11px, más chica que todo lo que
                    tenía debajo). Va a 18, en negrita si el día tiene algo,
                    y en un día vacío sigue legible: más clara, no borrada. */}
                {/* **El día de la semana va en la celda, al lado del número**
                    (2026-11-06, lo pidió el cliente: *"hay suficiente espacio
                    para que se ponga el jueves 6 en la misma tarjeta… chao,
                    Excel"*). Con el nombre solo en la fila de arriba había
                    que subir la vista y contar columnas para saber qué día
                    era; ahora cada celda se lee sola. La fila de arriba se
                    queda como guía al recorrer el mes. */}
                {/* La misma fecha que Reservas y Cotizaciones (`FechaDia`), al
                    tamaño de la celda. */}
                <FechaDia fecha={f} tamano="celda" apagada={!(oc || preparando || res.total > 0)} />
                {estado && <span aria-hidden className="text-[14px] leading-none">{estado.punto}</span>}
              </span>
              {/* **Cada dato en su renglón fijo, con la misma pastilla** (2026-12-02,
                  lo pidió el cliente: *"muy desequilibrado la relación entre el
                  aviso, cuántas personas… y las cotizaciones posibles"*). En orden:
                  el pronóstico, el estado, las reservas, el equipo con su costo,
                  lo que falta y lo cotizado. Si un día de la semana tiene el dato,
                  los demás dejan su lugar (`Renglon`, `CeldaMes.tsx`). */}
              <Renglon clave="clima" reservado={renglones.get(f)?.has('clima') ?? false}>
                {pronostico.get(f) && <Clima c={pronostico.get(f)} />}
              </Renglon>
              <Renglon clave="estado" reservado={renglones.get(f)?.has('estado') ?? false}>
                {estado && (
                  <span className={`whitespace-nowrap text-[13px] font-semibold uppercase tracking-wide ${estado.clase}`}>
                    {estado.texto}
                  </span>
                )}
              </Renglon>
              <Renglon clave="reservas" reservado={renglones.get(f)?.has('reservas') ?? false}>
                {oc && !oc.bloqueada && (
                  <Pastilla tipo="reservas" className={oc.tomadas > 0 ? '' : 'text-hueso/60'}>
                    {oc.tomadas > 0
                      ? <><span aria-hidden>👤</span><b className="font-bold tabular-nums">{oc.tomadas}</b> personas</>
                      : 'sin reservas'}
                  </Pastilla>
                )}
              </Renglon>
              {/* El equipo del día y lo que cuesta, en una pastilla dorada
                  (2026-11-13 y 2026-11-24): el mismo número de la tarjeta de
                  Reservas, sin la propina. */}
              <Renglon clave="equipo" reservado={renglones.get(f)?.has('equipo') ?? false}>
                {res.total > 0 && (
                  <Pastilla tipo="equipo" title={`${res.total} en el equipo${res.costo > 0 ? ` · ${enPesos(res.costo)} sin la propina` : ''}`}>
                    <span aria-hidden>👥</span><b className="font-bold tabular-nums">{res.total}</b>
                    <span className="sr-only">en el equipo</span>
                    {res.costo > 0 && <span className="tabular-nums">· {enPesos(res.costo)}</span>}
                  </Pastilla>
                )}
              </Renglon>
              {/* Lo que falta es un aviso: borde ámbar grueso, como lo que espera. */}
              <Renglon clave="faltan" reservado={renglones.get(f)?.has('faltan') ?? false}>
                {res.faltan > 0 && <Pastilla tipo="alerta">faltan {res.faltan}</Pastilla>}
              </Renglon>
              {/* **Lo cotizado, en rosado, al lado de lo demás y no en vez de**
                  (2026-11-01): un presupuesto no es un estado del día, es una
                  capa encima. La misma pastilla de la portada y Cotizaciones. */}
              <Renglon clave="cotizado" reservado={renglones.get(f)?.has('cotizado') ?? false}>
                {oc && oc.presupuestos > 0 && (
                  <PastillaCotizado cotizaciones={oc.presupuestos} posibles={oc.presupuestadas} corta />
                )}
              </Renglon>
              {/* **Cerrado o no, de un vistazo** (2026-11-05, lo pidió el
                  cliente). Un día cerrado lleva una pastilla verde llena;
                  uno que ya pasó y nadie cerró, una ámbar con borde y
                  debajo qué le falta. Se distinguen por forma además de
                  por color: relleno contra borde. Un día sin equipo no
                  dice nada, porque no hay qué cerrar.

                  **Sin brillo ni letra extra gruesa** (2026-11-06): con
                  eso la pastilla era lo más fuerte de la celda, más que la
                  fecha y que la gente. Sigue siendo la única cosa rellena
                  de la celda, que es lo que la hace encontrable. */}
              {/* **La pastilla de cierre vive siempre en el mismo lugar**:
                  abajo a la izquierda de la celda (2026-11-06, lo pidió el
                  cliente). Antes iba pegada a lo último que hubiera, así que
                  en un día con mucho quedaba abajo y en uno con poco a media
                  altura, y el "3 por marcar" iba debajo de ella. Ahora
                  `mt-auto` la empuja al fondo —la celda se estira al alto de
                  su fila— y lo que le falta va arriba, con el resto de los
                  datos. Mismo lugar en todas las celdas: se busca sin leer. */}
              {res.total > 0 && cerrado(f) && (
                <span className="mt-auto block self-start pt-1.5">
                  <span className="block max-w-full whitespace-nowrap rounded-full bg-verde-fuerte
                                   px-2 py-0.5 text-[13px] font-bold text-tinta">
                    ✓ Cerrado
                  </span>
                </span>
              )}
              {res.total > 0 && !cerrado(f) && f < hoy() && (() => {
                const x = falta(f);
                const pendiente = x.sinMarcar > 0
                  ? `${x.sinMarcar} por marcar`
                  : x.extrasSinConfirmar > 0
                    ? `${x.extrasSinConfirmar} extra${x.extrasSinConfirmar === 1 ? '' : 's'} por confirmar`
                    : sinCerrarPropina(f)
                      ? 'propina sin cerrar'
                      // **No dice *listo*** (2026-12-07): las reservas, las
                      // mesas y los cobros no se ven desde acá, y también
                      // frenan. Al abrirlo, *¿Cerrar el día?* dice qué falta.
                      : 'revisa y cierra';
                return (
                  <>
                    <span className="mt-1 block text-[13px] font-semibold text-ambar-texto">{pendiente}</span>
                    <span className="mt-auto block self-start pt-1.5">
                      <span className="block max-w-full whitespace-nowrap rounded-full border-[1.5px]
                                       border-ambar-fuerte bg-ambar/10 px-2 py-0.5 text-[13px]
                                       font-bold text-ambar-texto">
                        ! Sin cerrar
                      </span>
                    </span>
                  </>
                );
              })()}
            </button>
          );
        })}
        </div>
       </div>
      </div>
      </div>

      <AvisoFijo clave="turnos-preparacion" className="mt-4 max-w-2xl">
        <strong>Un día con equipo y sin público es un día de preparación</strong>,
        y así aparece acá y en la planilla semanal. No hay que marcarlo: se
        deduce de que el día no recibe gente y tiene a alguien asignado.
        Los colores son los del calendario — verde, amarillo y rojo según la
        ocupación, azul privado, rojo cerrado, gris sin configurar — y un día
        sin borde de color simplemente no abre.
      </AvisoFijo>

      {planificando && equipo && (
        <EquipoDialogo
          fecha={planificando}
          personas={personasDe(planificando)}
          preparacion={esPreparacion({ conEquipo: true,
            abierto: !!porFecha.get(planificando) && !porFecha.get(planificando)!.bloqueada,
            personas: personasDe(planificando) })}
          puestos={equipo.puestos}
          trabajadores={equipo.trabajadores}
          turnos={equipo.turnos}
          propinas={equipo.propinas}
          extras={equipo.extras}
          cerrado={cerrado(planificando)}
          cierre={cierreDe(cierres, planificando)}
          puedeCorregir={equipo.puedeCorregir}
          puedeCerrar={equipo.puedeCerrar}
          // La única pantalla que cierra un día: ver `conCierre`.
          conCierre
          // La otra cara, la de las reservas: ver `conReservas`.
          conReservas
          // Vino / No vino se marca solo acá: ver `conAsistencia`.
          conAsistencia
          verSueldos={equipo.verSueldos}
          onListo={() => { setPlanificando(null); cargarEquipo(); }}
          onCancelar={() => setPlanificando(null)}
        />
      )}
    </section>
  );
}
