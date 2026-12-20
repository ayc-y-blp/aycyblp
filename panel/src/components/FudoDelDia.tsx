'use client';

/**
 * **🧾 El día en Fudo** (2026-12-01, `lib/fudoCierre.ts`; lo pidió el cliente:
 * *"dale con el cierre del día"*): lo que Fudo vendió y cobró ese día, y lo
 * que no calza con las reservas del panel. Solo lee.
 *
 * - **Plegado**, con lo que falta a la vista en el botón: *2 pendientes* en
 *   rojo si algo no deja cerrar el día. Desde el 2026-12-06 es un
 *   `BloquePlegable`, como los demás bloques de la página del día: la fila del
 *   título abre y pliega. **En ámbar**, no en café: el café es de los botones
 *   (regla del 2026-12-03), y ámbar es *lo que espera*, lo que hay que cuadrar.
 * - **En un día abierto que ya llegó se carga solo** —es el que hay que
 *   cerrar—; en uno ya cerrado, al abrirlo: así mirar días viejos no gasta
 *   lecturas de Google.
 * - Con Fudo apagado no dibuja nada.
 */
import { useEffect, useState } from 'react';
import Azulejo from './Azulejo';
import AyudaCorta from './AyudaCorta';
import BloquePlegable from './BloquePlegable';
import { motivoSinVenta, type CierreFudo } from '@/lib/fudoCierre';

const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');

export default function FudoDelDia({ fecha, cargarSolo, version = 0 }: {
  fecha: string;
  /** El día está abierto y ya llegó: se carga al entrar. */
  cargarSolo: boolean;
  /** Cambia cuando la página recarga sus reservas: se vuelve a preguntar. */
  version?: number;
}) {
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState<'sin' | 'cargando' | 'listo' | 'apagado'>('sin');
  const [cierre, setCierre] = useState<CierreFudo | null>(null);
  const [error, setError] = useState('');

  const cargar = () => {
    setEstado((e) => (e === 'listo' ? e : 'cargando'));
    fetch(`/api/fudo/cierre?fecha=${fecha}`).then((r) => r.json()).then((d) => {
      if (!d?.encendido) { setEstado('apagado'); return; }
      setError(d.error ?? '');
      if (d.cierre) setCierre(d.cierre);
      setEstado('listo');
    }).catch(() => { setError('No se pudo preguntar a Fudo.'); setEstado('listo'); });
  };
  useEffect(() => {
    if (cargarSolo || abierto) cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fecha, cargarSolo, version]);

  if (estado === 'apagado') return null;
  // Un día cerrado, sin abrir el bloque, todavía no preguntó: el botón igual
  // se ofrece. Si Fudo resulta apagado, desaparece al primer intento.
  const frenan = cierre?.frenan ?? 0;
  const avisos = (cierre?.cobroMenos.length ?? 0) + (cierre?.sinAsignar?.length ?? 0) + (cierre?.sinVentaConValor?.length ?? 0) + (cierre?.descuentos?.length ?? 0);
  return (
    <BloquePlegable tono="ambar" icono="🧾" titulo="El día en Fudo" className="mt-3"
      abierto={abierto} onCambio={(v) => { if (v && estado === 'sin') cargar(); setAbierto(v); }}
      resumen={(
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1" data-fudo-del-dia>
          {cierre && (
            <span>
              {cierre.ventas} {cierre.ventas === 1 ? 'venta' : 'ventas'} · <strong className="tabular-nums">{pesos(cierre.total)}</strong>
            </span>
          )}
          {frenan > 0 && (
            <span className="rounded-full bg-rojo-fuerte px-2 text-[14px] font-bold text-white">
              {frenan} {frenan === 1 ? 'pendiente' : 'pendientes'} para cerrar
            </span>
          )}
          {frenan === 0 && avisos > 0 && (
            <span className="rounded-full border-2 border-ambar-fuerte/60 px-2 text-[14px] font-semibold text-ambar-texto">
              {avisos} por revisar
            </span>
          )}
          {cierre && frenan === 0 && avisos === 0 && <span className="text-[14px] font-semibold text-verde-texto">✓ calza con las reservas</span>}
          {estado === 'cargando' && <span className="text-[14px] text-hueso/70">Preguntando a Fudo…</span>}
          {estado === 'sin' && <span className="text-hueso/70">Ábrelo para preguntar a Fudo</span>}
        </span>
      )}>
      <div className="space-y-3 px-3 py-3">
        <p className="flex items-center gap-2 text-[14px] text-hueso/75">
          Lo vendido y cobrado en Fudo, contra las reservas del día. <AyudaCorta tema="fudoDelDia" />
        </p>
        {error && <p className="text-[14px] font-semibold text-rojo-texto">{error}</p>}
        {cierre && (
          <>
          <div className="flex flex-wrap gap-2">
            <Azulejo n={pesos(cierre.total)} titulo="Vendido en Fudo" color="text-hueso"
              nota={`${cierre.ventas} ${cierre.ventas === 1 ? 'venta' : 'ventas'}`} />
            {cierre.pagos.map((p) => (
              <Azulejo key={p.medio} n={pesos(p.monto)} titulo={p.medio} color="text-hueso" nota="cobrado" />
            ))}
            <Azulejo n={pesos(cierre.propina)} titulo="Propina" color="text-hueso" nota="va en la propina del día" />
            <Azulejo n={pesos(cierre.sinReserva.total)} titulo="Sin reserva" color="text-hueso"
              nota={`${cierre.sinReserva.mesas} ${cierre.sinReserva.mesas === 1 ? 'venta' : 'ventas'} que no calzan con una reserva`} />
          </div>

          {cierre.abiertas.length > 0 && (
            <Lista titulo={`Siguen abiertas en Fudo · ${cierre.abiertas.length}`} tono="rojo"
              nota="Ciérralas en Fudo: con una mesa abierta el día no se puede cerrar."
              filas={cierre.abiertas.map((a) => ({ clave: a.mesa, quien: a.mesa, dato: pesos(a.total) }))} />
          )}
          {cierre.sinVenta.length > 0 && (
            <Lista titulo={`Llegaron y no tienen venta en Fudo ni valor final · ${cierre.sinVenta.length}`} tono="rojo"
              nota="Corrige la mesa en la reserva o ponle su valor final: con una de estas el día no se puede cerrar."
              filas={cierre.sinVenta.map((s) => ({ clave: s.id + s.mesa, quien: s.nombre, dato: motivoSinVenta(s) }))} />
          )}
          {(cierre.sinVentaConValor?.length ?? 0) > 0 && (
            <Lista titulo={`Con valor final, sin venta en Fudo · ${cierre.sinVentaConValor.length}`} tono="ambar"
              nota="Tienen su valor final puesto en el panel, pero Fudo no muestra esa venta. Revísalas. No frena el cierre."
              filas={cierre.sinVentaConValor.map((s) => ({ clave: s.id + s.mesa, quien: s.nombre, dato: `${pesos(s.valorFinal)} · ${motivoSinVenta(s)}` }))} />
          )}
          {cierre.cobroMenos.length > 0 && (
            <Lista titulo={`Fudo cobró menos que lo esperado · ${cierre.cobroMenos.length}`} tono="ambar"
              nota="Revísalas: puede faltar cargar algo en la cuenta. No frena el cierre."
              filas={cierre.cobroMenos.map((c) => ({ clave: c.mesa + c.nombres, quien: `${c.nombres} · ${c.mesa}`,
                dato: `en Fudo ${pesos(c.enFudo)} · se esperaba ${pesos(c.esperado)} · faltan ${pesos(c.esperado - c.enFudo)}` }))} />
          )}
          {(cierre.sinAsignar?.length ?? 0) > 0 && (
            <Lista titulo={`Ventas de una mesa con reserva, sin reserva · ${cierre.sinAsignar.length}`} tono="ambar"
              nota="Esa mesa tuvo varias ventas hoy y ninguna reserva tomó estas. Si son de la reserva, ábrela y elige sus ventas en «La venta en Fudo». No frena el cierre."
              filas={cierre.sinAsignar.map((v) => ({ clave: 'a' + v.id, quien: `${v.mesa}${v.hora ? ` · ${v.hora}` : ''}`,
                dato: `${pesos(v.total)} · la mesa de ${v.nombres}` }))} />
          )}
          {(cierre.descuentos?.length ?? 0) > 0 && (
            <Lista titulo={`Con descuento en Fudo · ${cierre.descuentos.length}`} tono="ambar"
              nota="En Fudo se les dio un descuento que el panel no tiene igual. Revísalas. No frena el cierre."
              filas={cierre.descuentos.map((d) => ({ clave: 'd' + d.mesa + d.nombres, quien: d.nombres ? `${d.nombres} · ${d.mesa}` : `${d.mesa} · sin reserva`,
                dato: `en Fudo ${d.enFudo} · ${d.nombres ? (d.enPanel > 0 ? `en el panel ${d.enPanel}%` : 'en el panel sin descuento') : 'no es de una reserva'}` }))} />
          )}
          </>
        )}
        <button type="button" className="boton min-h-[44px] px-4 text-[15px] max-lg:w-full" onClick={cargar}>↻ Traer de Fudo</button>
      </div>
    </BloquePlegable>
  );
}

function Lista({ titulo, nota, tono, filas }: {
  titulo: string; nota: string; tono: 'rojo' | 'ambar'; filas: { clave: string; quien: string; dato: string }[];
}) {
  const borde = tono === 'rojo' ? 'border-rojo-fuerte/60 bg-rojo/[0.05]' : 'border-ambar-fuerte/50 bg-ambar/[0.05]';
  const letra = tono === 'rojo' ? 'text-rojo-texto' : 'text-ambar-texto';
  return (
    <div className={`rounded-xl border-2 p-2 ${borde}`}>
      <p className={`px-1 text-[14px] font-bold ${letra}`}>{titulo}</p>
      <p className="px-1 pb-1.5 text-[13px] text-hueso/70">{nota}</p>
      <ul className="space-y-1">
        {filas.map((f) => (
          <li key={f.clave} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 rounded-lg border border-hueso/15 bg-panel px-3 py-1.5">
            <span className="text-[15px] font-semibold">{f.quien}</span>
            <span className="text-[14px] text-hueso/75">{f.dato}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
