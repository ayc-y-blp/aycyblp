'use client';
/**
 * **Los pagos en etapas, una sola pieza para la cotización y la reserva**
 * (2026-12-02, lo pidió el cliente: *"pagos que llegan en distintas etapas,
 * una primera transferencia con un comprobante, luego viene otro comprobante
 * con transferencia… y después se paga el resto… diséñalo flexible y que
 * funcione sin errores"*). Eligió, en preguntas con alternativas:
 *
 * - **la misma pieza en la cotización y en la reserva anotada a mano**;
 * - **numerados solos**: *1º anticipo*, *2º anticipo*… y *Pago final* (o
 *   *Pago total*) el que completa el total; el nombre se puede cambiar;
 * - **sin comprobante se anota igual y queda marcado** (*falta comprobante*),
 *   y se sube después;
 * - **un pago de más se guarda y se avisa** (*pagó $X de más*).
 *
 * Cada pago se anota con su fecha (la del pago, no la de hoy), cómo pagó y,
 * si hay, su comprobante en el mismo paso. **Mover plata se confirma con su
 * botón**: nada se guarda solo. Un error se dice acá, al lado de lo que se
 * apretó, no al pie de la ventana.
 */
import { useState } from 'react';
import { nombreDelPago, faltaComprobante, montoCobro, CONCEPTO_COBRO, type Cobro } from '@/lib/cobros';
import { MEDIOS_RAPIDOS } from '@/lib/pagos';
import { enPesos } from '@/lib/ocupacion';
import { hoy } from '@/lib/fechas';
import { achicarFoto } from '@/lib/achicarFoto';
import { avisar } from './AvisoFlotante';
import { Pastilla } from './Pastilla';

const ENTRADA = 'min-h-[40px] w-full rounded border border-hueso/25 bg-tinta px-3 text-[15px] focus:border-oro focus:outline-none';
// En el teléfono, el nombre arriba del campo; desde 640px, al lado y en columna.
const FILA = 'flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2';
const ROTULO = 'shrink-0 text-[13px] font-semibold uppercase text-hueso/65 sm:w-[6.25rem] sm:pt-2';
const ATAJO = 'boton min-h-[36px] max-w-full !whitespace-normal !px-2.5 text-left';

export type Pago = Omit<Cobro, 'fila'>;

/** `2026-12-02` → `2 dic`: corto, para la fila. */
function diaCorto(f: string): string {
  const [a, m, d] = f.split('-').map(Number);
  if (!a || !m || !d) return f;
  return new Date(a, m - 1, d).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }).replace('.', '');
}

/** Lo que devuelve una respuesta, aunque no sea JSON (un tiempo agotado). */
async function leer(r: Response): Promise<{ error?: string; id?: string; cobros?: Pago[]; ok?: boolean }> {
  return r.json().catch(() => ({ error: `No se pudo guardar (error ${r.status}). Prueba de nuevo.` }));
}

export default function PagosEnEtapas({
  pagos, total, pagadoAntes = 0, anticipo = 0, para, puedeAnotar, puedeRevisar = false, onRevisar,
  revisando = '', onPagos, onCambio, cerrado = false, dosColumnas = false, enLaMesa = false
}: {
  /**
   * **La mesa ya tiene su valor final** (2026-12-07, lo eligió el cliente: *una
   * sola cuenta*): acá quedan solo los pagos ya anotados; lo que falta se cobra
   * en *La mesa*, contra el valor final. No dice *Falta* ni anota otro.
   */
  enLaMesa?: boolean;
  /** Los pagos de esta cotización o reserva, del más antiguo al más nuevo. */
  pagos: Pago[];
  /** Cuánto hay que pagar en total. 0 si todavía no tiene precio. */
  total: number;
  /** Lo pagado en otro lado que cuenta para este total (otra alternativa del evento). */
  pagadoAntes?: number;
  /** Cuánto falta del anticipo, para su atajo. 0 sin anticipo o ya pagado. */
  anticipo?: number;
  /** De quién son: una cotización (`presupuesto`) o una reserva a mano (`reserva`). */
  para: { presupuesto: string } | { reserva: string };
  puedeAnotar: boolean;
  /** Revisar cada pago (la cotización, para quien hace los pagos). */
  puedeRevisar?: boolean;
  onRevisar?: (p: Pago, revisado: boolean) => void;
  /** El id del pago que se está revisando. */
  revisando?: string;
  /** La lista nueva, después de anotar, subir o deshacer. */
  onPagos: (lista: Pago[]) => void;
  /** Algo cambió: para que la pantalla de afuera recargue lo suyo. */
  onCambio?: () => void;
  /** No se anotan pagos (una cotización cancelada). */
  cerrado?: boolean;
  /**
   * En un lugar ancho (la reserva abierta en la página del día): en el
   * computador, la lista a la izquierda y el formulario a la derecha, en vez
   * de un formulario estirado a todo el ancho.
   */
  dosColumnas?: boolean;
}) {
  const deReserva = 'reserva' in para;
  const url = deReserva ? '/api/reservas/pagos' : '/api/presupuestos/cobros';
  const urlLista = deReserva
    ? `/api/reservas/pagos?id=${encodeURIComponent(para.reserva)}`
    : `/api/presupuestos/cobros?id=${encodeURIComponent(para.presupuesto)}`;

  const pagado = pagadoAntes + pagos.reduce((n, p) => n + p.monto, 0);
  const falta = total > 0 ? Math.max(0, total - pagado) : 0;
  const deMas = total > 0 ? Math.max(0, pagado - total) : 0;
  const completo = total > 0 && pagado >= total;

  const [abierto, setAbierto] = useState(false);
  const [montoTxt, setMontoTxt] = useState('');
  const [nombre, setNombre] = useState('');
  const [nombreTocado, setNombreTocado] = useState(false);
  const [fecha, setFecha] = useState(hoy());
  const [medio, setMedio] = useState('');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  /** El pago cuyo comprobante se está subiendo, y el error de esa fila. */
  const [subiendo, setSubiendo] = useState('');
  const [errorFila, setErrorFila] = useState<{ id: string; texto: string } | null>(null);

  const monto = montoCobro(montoTxt);
  const nombreSolo = nombreDelPago([...(pagadoAntes ? [{ monto: pagadoAntes, concepto: '' }] : []), ...pagos],
    monto > 0 ? monto : 0, total);
  const nombreFinal = nombreTocado && nombre.trim() ? nombre.trim() : nombreSolo;
  const efectivo = /^\s*efectivo/i.test(medio);
  const masDe = total > 0 && monto > 0 ? Math.max(0, pagado + monto - total) : 0;
  const formVisible = puedeAnotar && !cerrado && (falta > 0 || abierto || total <= 0);

  async function refrescar(): Promise<Pago[] | null> {
    const d = await fetch(urlLista).then((x) => x.json()).catch(() => ({}));
    if (Array.isArray(d.cobros)) { onPagos(d.cobros); return d.cobros; }
    return null;
  }

  async function subir(idPago: string, f: File): Promise<string> {
    const datos = new FormData();
    datos.set('id', idPago);
    datos.set('archivo', await achicarFoto(f));
    const r = await fetch('/api/presupuestos/cobros/comprobante', { method: 'POST', body: datos });
    const d = await leer(r);
    return d.error ?? '';
  }

  async function anotarPago() {
    if (!monto || monto <= 0 || ocupado) return;
    if (fecha > hoy()) { setError('La fecha del pago no puede ser después de hoy.'); return; }
    setOcupado(true); setError(''); setErrorFila(null);
    try {
      const r = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...para, monto, fecha, medio: medio.trim(),
          // En blanco lo nombra el servidor, con los pagos que tiene él.
          concepto: nombreTocado && nombre.trim() ? nombre.trim() : '' })
      });
      const d = await leer(r);
      if (d.error || !d.id) { setError(d.error || 'No se pudo anotar el pago. Prueba de nuevo.'); return; }
      if (Array.isArray(d.cobros)) onPagos(d.cobros);
      let falloArchivo = '';
      if (archivo) {
        setSubiendo(d.id);
        falloArchivo = await subir(d.id, archivo).catch(() => 'No hubo conexión con el panel.');
        setSubiendo('');
        await refrescar();
      }
      if (falloArchivo) {
        setErrorFila({ id: d.id, texto: `El pago quedó anotado, pero el comprobante no se subió: ${falloArchivo} Súbelo de nuevo.` });
        avisar('Pago anotado, sin comprobante', 'atencion');
      } else {
        avisar(`Pago anotado: ${enPesos(monto)}`);
      }
      setMontoTxt(''); setNombre(''); setNombreTocado(false); setArchivo(null); setFecha(hoy()); setAbierto(false);
      onCambio?.();
    } catch {
      setError('No hubo conexión con el panel. El pago no se anotó: prueba de nuevo.');
    } finally {
      setOcupado(false); setSubiendo('');
    }
  }

  async function subirDeFila(p: Pago, f: File) {
    setSubiendo(p.id); setErrorFila(null);
    try {
      const fallo = await subir(p.id, f).catch(() => 'No hubo conexión con el panel.');
      if (fallo) { setErrorFila({ id: p.id, texto: fallo }); return; }
      await refrescar();
      avisar('Comprobante guardado');
      onCambio?.();
    } finally { setSubiendo(''); }
  }

  async function deshacer(p: Pago) {
    if (!confirm(`¿Deshacer el pago de ${enPesos(p.monto)} (${p.concepto})? Es para uno anotado por error: se borra. `
      + 'El comprobante queda en Drive.')) return;
    setErrorFila(null);
    const r = await fetch(url, {
      method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: p.id })
    }).catch(() => null);
    const d = r ? await leer(r) : { error: 'No hubo conexión con el panel. Prueba de nuevo.' };
    if (d.error) { setErrorFila({ id: p.id, texto: d.error }); return; }
    if (Array.isArray(d.cobros)) onPagos(d.cobros);
    avisar('Pago deshecho'); onCambio?.();
  }

  return (
    <div data-pagos-etapas
      className={dosColumnas && formVisible ? 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-4' : ''}>
      <div className="min-w-0">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
        <span>Pagado <strong className="tabular-nums">{enPesos(pagado)}</strong>
          {total > 0 && !enLaMesa && <> de <span className="tabular-nums">{enPesos(total)}</span></>}</span>
        {enLaMesa && <span className="text-hueso/70">· lo que falta se cobra en La mesa, contra el valor final</span>}
        {falta > 0 && !enLaMesa && <span>· Falta <strong className="tabular-nums">{enPesos(falta)}</strong></span>}
        {completo && !deMas && !enLaMesa && (
          <span className="rounded-full border border-verde/50 px-2 py-0.5 text-[13px] font-semibold text-verde-texto">
            ✓ Pagado completo</span>
        )}
        {deMas > 0 && !enLaMesa && (
          <span className="rounded-full border-2 border-ambar px-2 py-0.5 text-[13px] font-semibold text-ambar-texto">
            ⚠ Pagó {enPesos(deMas)} de más</span>
        )}
      </p>

      {pagos.length > 0 && (
        <ul data-columnas="pagos" className="mt-2 divide-y divide-hueso/10 border-y border-hueso/10">
          {pagos.map((p) => {
            const sinComprobante = faltaComprobante(p);
            return (
              <li key={p.id} className="py-2 text-[14px]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold">{p.concepto}</span>
                    <span className="ml-2 text-hueso/70">
                      {diaCorto(p.fecha)}{p.medio && ` · ${p.medio}`}{p.registradoPor && ` · ${p.registradoPor}`}
                    </span>
                  </div>
                  <span data-columna="monto"
                    className={`shrink-0 text-right font-semibold tabular-nums ${p.monto < 0 ? 'text-rojo-texto' : ''}`}>
                    {p.monto < 0 ? `−${enPesos(-p.monto)}` : enPesos(p.monto)}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {p.comprobante ? (
                    <a href={`/api/presupuestos/cobros/comprobante?id=${encodeURIComponent(p.id)}`}
                      target="_blank" rel="noopener" className="boton tecla">📎 Ver comprobante</a>
                  ) : sinComprobante ? <Pastilla tipo="falta">falta comprobante</Pastilla> : null}
                  {puedeAnotar && p.monto > 0 && p.concepto !== CONCEPTO_COBRO.antes && (
                    <label className={`boton tecla cursor-pointer ${subiendo === p.id ? 'opacity-60' : ''}`}>
                      {subiendo === p.id ? 'Subiendo…' : p.comprobante ? 'Cambiar' : '📎 Subir comprobante'}
                      <input type="file" accept="image/*,application/pdf" className="sr-only"
                        disabled={subiendo !== '' || ocupado}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) void subirDeFila(p, f);
                        }} />
                    </label>
                  )}
                  {puedeRevisar && onRevisar && (p.revisadoPor ? (
                    <button type="button" disabled={revisando !== ''} onClick={() => onRevisar(p, false)}
                      className="boton tecla">
                      {revisando === p.id ? 'Guardando…' : <>✓ Revisado por {p.revisadoPor} · Quitar</>}
                    </button>
                  ) : (
                    <button type="button" disabled={revisando !== ''} onClick={() => onRevisar(p, true)}
                      className="boton tecla !border-verde-fuerte text-verde-texto hover:bg-verde/10">
                      {revisando === p.id ? 'Guardando…' : '✓ Marcar revisado'}
                    </button>
                  ))}
                  {puedeAnotar && !p.id.startsWith('antes:') && (!p.revisadoPor || puedeRevisar)
                    && (p.concepto !== CONCEPTO_COBRO.devolucion || puedeRevisar) && (
                    <button type="button" onClick={() => void deshacer(p)} disabled={ocupado}
                      className="boton tecla hover:border-rojo-fuerte hover:text-rojo-texto">Deshacer</button>
                  )}
                </div>
                {errorFila?.id === p.id && (
                  <p role="alert" className="mt-1.5 rounded border border-rojo-fuerte/60 bg-rojo/10 px-2 py-1
                                             text-[14px] font-semibold text-rojo-texto">{errorFila.texto}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      </div>

      {puedeAnotar && !cerrado && !formVisible && (
        <button type="button" onClick={() => setAbierto(true)} className="boton mt-2 min-h-[40px]">
          + Anotar otro pago</button>
      )}

      {formVisible && (
        <div className={`mt-2 space-y-2 rounded-lg border border-verde/40 bg-verde/5 p-2.5 ${dosColumnas ? 'lg:mt-0' : ''}`}
          data-anotar-pago>
          <div className={FILA}>
            <span className={ROTULO}>Monto</span>
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              <input type="text" inputMode="numeric" value={montoTxt} aria-label="Monto del pago"
                onChange={(e) => setMontoTxt(e.target.value)} placeholder="$ ¿cuánto pagó?"
                className={`${ENTRADA} !w-[10rem] tabular-nums`} />
              {anticipo > 0 && anticipo < falta && (
                <button type="button" onClick={() => setMontoTxt(String(anticipo))}
                  className={ATAJO}>Anticipo {enPesos(anticipo)}</button>
              )}
              {falta > 0 && (
                <button type="button" onClick={() => setMontoTxt(String(falta))}
                  className={ATAJO}>Todo lo que falta {enPesos(falta)}</button>
              )}
            </span>
          </div>
          {/* **En dos tiempos** (2026-12-02): a la vista, el monto; con un monto,
              el resto. Así la ventana no crece mientras nadie anota un pago. */}
          {monto > 0 && (<>
          <label className={FILA}>
            <span className={ROTULO}>Nombre</span>
            <input type="text" value={nombreTocado ? nombre : nombreSolo} maxLength={40}
              onChange={(e) => { setNombre(e.target.value); setNombreTocado(true); }}
              className={ENTRADA} aria-label="Nombre del pago" />
          </label>
          <div className={FILA}>
            <span className={ROTULO}>Pagó el</span>
            {/* La fecha del pago, no la de hoy: parte en hoy y se cambia si
                pagó otro día. Nunca después de hoy. */}
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              <input type="date" value={fecha} max={hoy()} onChange={(e) => setFecha(e.target.value || hoy())}
                className={`${ENTRADA} !w-auto`} aria-label="Fecha del pago" />
              {fecha !== hoy() && (
                <button type="button" onClick={() => setFecha(hoy())} className="boton min-h-[36px] !px-2.5">Hoy</button>
              )}
            </span>
          </div>
          <div className={FILA}>
            <span className={ROTULO}>Cómo pagó</span>
            <span className="min-w-0 flex-1">
              <span className="mb-1.5 flex flex-wrap gap-1.5">
                {MEDIOS_RAPIDOS.map((m) => {
                  const ya = medio.toLowerCase().startsWith(m.toLowerCase());
                  return (
                    <button key={m} type="button" aria-pressed={ya}
                      onClick={() => {
                        const resto = MEDIOS_RAPIDOS.reduce((t, x) =>
                          t.toLowerCase().startsWith(x.toLowerCase()) ? t.slice(x.length).trimStart() : t, medio);
                        setMedio(resto ? `${m} ${resto}` : m);
                      }}
                      className={`boton min-h-[36px] !px-2.5 ${ya ? '!border-oro bg-oro/15 font-semibold' : ''}`}>{m}</button>
                  );
                })}
              </span>
              <input type="text" value={medio} onChange={(e) => setMedio(e.target.value)} maxLength={80}
                placeholder="Detalle (opcional)" className={ENTRADA} aria-label="Cómo pagó" />
            </span>
          </div>
          <div className={FILA}>
            <span className={ROTULO}>Comprobante</span>
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              <label className="boton tecla cursor-pointer">
                📎 {archivo ? 'Cambiar archivo' : 'Elegir foto o PDF'}
                <input type="file" accept="image/*,application/pdf" className="sr-only"
                  onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setArchivo(f); }} />
              </label>
              {archivo && (
                <span className="flex min-w-0 items-center gap-1 text-[14px]">
                  <span className="break-all">{archivo.name}</span>
                  <button type="button" onClick={() => setArchivo(null)} aria-label="Quitar el archivo"
                    className="boton tecla !min-w-[36px] !px-2">✕</button>
                </span>
              )}
            </span>
          </div>
          </>)}
          {masDe > 0 && (
            <p className="rounded border-2 border-ambar px-2 py-1 text-[14px] font-semibold text-ambar-texto">
              Con este pago queda {enPesos(masDe)} de más: se anota igual, y se avisa.</p>
          )}
          {error && (
            <p role="alert" className="rounded border border-rojo-fuerte/60 bg-rojo/10 px-2 py-1
                                       text-[14px] font-semibold text-rojo-texto">{error}</p>
          )}
          {(monto > 0 || (abierto && falta <= 0)) && (
          <div className="flex flex-wrap items-center gap-2">
            {monto > 0 && (
            <button type="button" disabled={ocupado || !(monto > 0)} onClick={() => void anotarPago()}
              className="boton min-h-[44px] !border-verde-fuerte font-semibold text-verde-texto hover:bg-verde/10 disabled:opacity-50">
              {ocupado ? (subiendo ? 'Subiendo el comprobante…' : 'Anotando…')
                : `✓ Anotar ${nombreFinal.toLowerCase().startsWith('pago') ? nombreFinal.toLowerCase() : nombreFinal}${monto > 0 ? ` · ${enPesos(monto)}` : ''}`}
            </button>
            )}
            {abierto && falta <= 0 && (
              <button type="button" onClick={() => { setAbierto(false); setError(''); }} className="boton min-h-[40px]">
                Cancelar</button>
            )}
            {monto > 0 && !archivo && !efectivo && (
              <span className="text-[13px] text-hueso/70">Sin comprobante: queda marcado para subirlo después.</span>
            )}
          </div>
          )}
        </div>
      )}
    </div>
  );
}
