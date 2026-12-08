'use client';

/**
 * **⇄ Unir con…: dos fichas que son la misma persona** (2026-12-08, lo pidió
 * el cliente con las fichas de *Cristipher Acevedo* y *Christopher Acevedo*:
 * *"¿puedes unificar estas entradas, por favor, a Christopher Acevedo?"*).
 *
 * *Es…* (`ReengancharSuelto`) reengancha un nombre que no tiene ficha; acá las
 * dos tienen la suya. Se elige con el buscador cuál es la buena, la ventana
 * dice qué va a pasar y, al confirmar, `/api/equipo/unir` pasa todo lo
 * guardado a esa ficha y borra esta. Borra una ficha y cambia un nombre que
 * otros usan, así que se confirma a mano (regla del autoguardado).
 *
 * La misma pieza en Equipo (trabajadores) y en Extras (colaboradores), en la
 * fila *Datos* de la ficha abierta.
 */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import Dialogo from './Dialogo';
import BuscarEnLista, { type OpcionLista } from './BuscarEnLista';
import FechaDia from './FechaDia';
import { avisar } from './AvisoFlotante';
import { TITULO_GRUPO, marcoGrupo } from './TarjetaLista';
import { cuantos } from './ReengancharSuelto';

export default function UnirFicha({ tipo, de, veces, opciones, onListo }: {
  tipo: 'trabajador' | 'colaborador';
  /** La ficha abierta: la que se borra. */
  de: string;
  /** Cuántos turnos o días tiene guardados. */
  veces: number;
  /** Las otras fichas de la lista: con cuál se une. */
  opciones: OpcionLista[];
  /** Después de unir: para volver a leer la pantalla. */
  onListo: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [a, setA] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  /** Los días en que quedó dos veces: se muestran antes de cerrar. */
  const [repetidos, setRepetidos] = useState<string[] | null>(null);
  const elegido = opciones.find((o) => o.id === a);
  /** *Su turno* / *Sus 3 turnos* / *Sus turnos, si los tiene*. */
  const sus = veces === 1 ? `su ${tipo === 'trabajador' ? 'turno' : 'día'}`
    : veces ? `sus ${cuantos(tipo, veces)}` : `sus ${tipo === 'trabajador' ? 'turnos' : 'días'}, si los tiene,`;
  const loGuardado = tipo === 'trabajador' ? `${sus} y sus ajustes, pagos y boletas` : `${sus} y sus pagos y boletas`;

  const cerrar = () => {
    setAbierto(false); setA(''); setError('');
    if (repetidos) { setRepetidos(null); onListo(); }
  };

  async function unir() {
    if (!elegido) return;
    setGuardando(true); setError('');
    try {
      const r = await fetch('/api/equipo/unir', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ tipo, de, a: elegido.nombre })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.error) return setError(d.error || 'No se pudo unir.');
      avisar(`${d.de} quedó en ${d.a}${d.frase ? `: pasaron ${d.frase}` : ''}`);
      if (d.repetidos?.length) { setRepetidos(d.repetidos); return; }
      setAbierto(false); setA('');
      onListo();
    } catch (e) { setError(String(e)); }
    finally { setGuardando(false); }
  }

  if (!opciones.length) return null;
  return (
    <>
      <button type="button" className="boton min-h-[40px] lg:min-h-[36px]" data-unir-ficha
        title="Si es la misma persona que otra ficha de la lista"
        onClick={() => { setAbierto(true); setError(''); }}>
        ⇄ Unir con…
      </button>
      {/* **La ventana va en la raíz de la página** (`createPortal`, como la de
          `AyudaCorta`): el botón vive dentro de `caja-campos`, que mide su
          propio ancho (`container-type`), y en algunos navegadores eso la vuelve
          el marco de lo `fixed` de adentro. Así la ventana quedaba encerrada en
          la fila *Datos* (lo marcó el cliente con una foto, 2026-12-08). */}
      {abierto && typeof document !== 'undefined' && createPortal(
        <Dialogo titulo={`Unir la ficha de ${de}`} onCerrar={cerrar}>
          {repetidos ? (
            <div className={`${marcoGrupo('ambar')} p-3`} role="status">
              <p className={`mb-2 ${TITULO_GRUPO}`}>{elegido?.nombre ?? 'Quedó'} quedó dos veces estos días</p>
              <ul className="flex flex-wrap gap-2">
                {repetidos.map((f) => (
                  <li key={f}>
                    <a href={`/dia/${f}`} className="boton min-h-[40px]"><FechaDia fecha={f} tamano="aviso" conMes /></a>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[14px] text-hueso/80">Estaba con las dos fichas ese día. Sácalo de uno en la ventana del equipo del día.</p>
            </div>
          ) : (
            <div className={`${marcoGrupo()} p-3`}>
              <p className={`mb-2 ${TITULO_GRUPO}`}>{de} es la misma persona que</p>
              {elegido ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border-2 border-oro bg-oro/15 px-3 py-2 text-[15px] font-semibold">✓ {elegido.nombre}</span>
                  <button type="button" className="boton min-h-[44px]" onClick={() => setA('')}>Elegir otra</button>
                </div>
              ) : (
                <BuscarEnLista etiqueta={tipo === 'colaborador' ? 'Buscar colaborador' : 'Buscar trabajador'}
                  vacia="No hay otra ficha en la lista." opciones={opciones} onElegir={setA} onCerrar={() => undefined} />
              )}
              {elegido && (
                <div className="mt-3 space-y-2 text-[15px]" role="status">
                  <p>
                    {loGuardado[0].toUpperCase() + loGuardado.slice(1)} pasan a <strong>{elegido.nombre}</strong>,
                    y <strong>la ficha de {de} se borra</strong>: su link personal deja de abrir.
                  </p>
                  <p className="text-[14px] text-hueso/80">
                    La ficha de {elegido.nombre} queda como está: lo de la ficha de {de} (teléfono, cuenta, pago) no se copia.
                  </p>
                </div>
              )}
            </div>
          )}
          {error && <p className="mt-3 text-[14px] text-rojo-texto" role="alert">{error}</p>}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {repetidos ? (
              <button type="button" className="boton boton-relleno min-h-[44px]" onClick={cerrar}>Listo</button>
            ) : (
              <>
                <button type="button" className="boton min-h-[44px]" onClick={cerrar}>Cancelar</button>
                <button type="button" className="boton boton-relleno min-h-[44px]" disabled={!elegido || guardando} onClick={unir}>
                  {guardando ? 'Uniendo…' : elegido ? `Unir y borrar la ficha de ${de}` : 'Unir'}
                </button>
              </>
            )}
          </div>
        </Dialogo>,
        document.body
      )}
    </>
  );
}
