'use client';

/**
 * **Importar colaboradores desde un Excel** (2026-12-03), en Configuración →
 * Mantención, al lado de *Importar del CRM*. Solo el administrador
 * (`mantencion`).
 *
 * Lo pidió el cliente con el Excel de los jinetes del show ecuestre. Qué se
 * lee y qué pasa con los que ya están vive en `lib/importarColaboradores.ts`.
 * Esta ventana es el control: **muestra qué entra antes de escribir nada**
 * —quién es nuevo, a quién se le completa la cuenta, quién ya estaba y a
 * quién no se le toca porque tiene otra— y no importa sin que alguien marque
 * que lo revisó.
 *
 * **No muestra el RUT ni el número de cuenta**: nombre, actividad, banco y
 * tipo. El Excel se lee en el navegador y no se copia a la planilla.
 */
import Link from 'next/link';
import { useRef, useState } from 'react';
import Dialogo from './Dialogo';
import CualBase from './CualBase';
import AyudaCorta from './AyudaCorta';
import { FichaTitulo, marcoDentro, type TonoGrupo } from './TarjetaLista';
import { usarPuede } from './SesionCliente';
import { leerXlsx } from '@/lib/xlsx';
import { esHojaDeColaboradores, type FilaImportada, type EstadoFila } from '@/lib/importarColaboradores';

interface Vista {
  filas: FilaImportada[];
  nuevos: number;
  completados: number;
  nombrePlanilla?: string;
  entorno?: 'produccion' | 'prueba' | '';
}

const n = (c: number, uno: string, varios: string) => `${c.toLocaleString('es-CL')} ${c === 1 ? uno : varios}`;

/** Las secciones de la vista previa, en su orden y con su color. */
const SECCIONES: { estados: EstadoFila[]; tono: TonoGrupo; icono: string; titulo: string }[] = [
  { estados: ['nuevo'], tono: 'verde', icono: '🆕', titulo: 'Entran nuevos' },
  { estados: ['completa'], tono: 'cielo', icono: '✎', titulo: 'Se completa su cuenta' },
  { estados: ['distinta'], tono: 'ambar', icono: '⚠', titulo: 'Tienen otra cuenta: no se tocan' },
  { estados: ['igual', 'repetida'], tono: 'morado', icono: '✓', titulo: 'Ya estaban' }
];
/**
 * Todas las fichas del mismo ancho: el de la más larga. En el teléfono, el
 * ancho de la sección, y se dobla si no cabe: con 19rem se salía del marco.
 */
const ANCHO_FICHA = 'w-full sm:w-[19rem] max-sm:!whitespace-normal';

export default function ImportarColaboradores() {
  const puede = usarPuede('mantencion');
  const [abierta, setAbierta] = useState(false);
  const [filas, setFilas] = useState<string[][] | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [error, setError] = useState('');
  const [leyendo, setLeyendo] = useState(false);
  const [revisado, setRevisado] = useState(false);
  const [importando, setImportando] = useState(false);
  const [hecho, setHecho] = useState<{ nuevos: number; completados: number } | null>(null);
  const archivo = useRef<HTMLInputElement>(null);

  if (!puede) return null;

  function abrir() {
    setAbierta(true); setFilas(null); setVista(null); setError(''); setRevisado(false); setHecho(null);
  }

  /** Lee el Excel acá mismo y pide la vista previa. La hoja es la primera que trae una columna Nombre. */
  async function subir(excel: File) {
    setLeyendo(true); setError(''); setVista(null); setRevisado(false);
    try {
      const hojas = await leerXlsx(await excel.arrayBuffer());
      const hoja = Object.values(hojas).find(esHojaDeColaboradores);
      if (!hoja) { setError('Ese Excel no trae una hoja con la columna «Nombre» en la primera fila.'); return; }
      const r = await fetch('/api/mantencion/importar-colaboradores', {
        method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ filas: hoja })
      });
      const d = await r.json();
      if (!r.ok || d.error) { setError(d.error || 'No se pudo leer el Excel.'); return; }
      setFilas(hoja); setVista(d);
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setLeyendo(false); }
  }

  async function importar() {
    if (!filas) return;
    setImportando(true); setError('');
    try {
      const r = await fetch('/api/mantencion/importar-colaboradores', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ filas, confirmado: revisado })
      });
      const d = await r.json();
      if (!r.ok || d.error) { setError(d.error || 'No se pudo importar.'); return; }
      setHecho(d);
    } catch (e) { setError(String(e)); }
    finally { setImportando(false); }
  }

  const entran = vista ? vista.nuevos + vista.completados : 0;
  const queImporta = vista ? [
    ...(vista.nuevos ? [n(vista.nuevos, 'nuevo', 'nuevos')] : []),
    ...(vista.completados ? [n(vista.completados, 'cuenta', 'cuentas')] : [])
  ].join(' · ') : '';

  return (
    <div className="mt-6 border-t border-hueso/10 pt-4">
      <div className="lg:flex lg:items-center lg:gap-4">
        <div className="min-w-0">
          <p className="text-[16px] font-bold">🎪 Importar colaboradores</p>
          <p className="mt-1 max-w-2xl text-[14px] text-hueso/75">
            Trae a Actividades extras a quienes vienen en un Excel —el nombre, la actividad y la cuenta para
            transferirles—. Antes de escribir nada muestra quién entra.
          </p>
        </div>
        <button type="button" onClick={abrir} className="boton mt-3 min-h-[44px] shrink-0 lg:mt-0">
          🎪 Importar colaboradores…
        </button>
      </div>

      {abierta && (
        <Dialogo titulo="Importar colaboradores" ancho="max-w-2xl lg:max-w-5xl" onCerrar={() => setAbierta(false)}
          alLado={vista && !hecho && <CualBase entorno={vista.entorno} nombre={vista.nombrePlanilla} />}>
          {vista && !hecho && <div className="mt-3 lg:hidden"><CualBase entorno={vista.entorno} nombre={vista.nombrePlanilla} /></div>}
          {/* El archivo se elige con un botón de verdad; este campo no se ve. */}
          <input ref={archivo} type="file" className="hidden" aria-label="El Excel de los colaboradores"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void subir(f); }} />

          {hecho ? (
            <div className="mt-3 rounded-xl border-2 border-verde-fuerte bg-verde/10 p-3" role="status">
              <p className="text-[16px] font-bold text-verde-texto">✓ Importado</p>
              <p className="mt-1 text-[15px]">
                {[...(hecho.nuevos ? [`Entraron ${n(hecho.nuevos, 'colaborador nuevo', 'colaboradores nuevos')}`] : []),
                  ...(hecho.completados ? [`se completó la cuenta de ${n(hecho.completados, 'colaborador', 'colaboradores')}`] : [])]
                  .join(' y ')}. Queda en la bitácora, a tu nombre.
              </p>
              <p className="mt-1 text-[14px] text-hueso/75">
                Entran sin monto habitual ni link personal: se ponen en la ficha de cada uno, en Extras.
              </p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <Link href="/extras" className="boton min-h-[44px]">Ver en Extras →</Link>
                <button type="button" className="boton min-h-[44px]" onClick={() => setAbierta(false)}>Cerrar</button>
              </div>
            </div>
          ) : !vista ? (
            <div className="mt-3 rounded-xl border-2 border-oro/50 p-3">
              <div className="flex items-center gap-2">
                <p className="text-[15px] font-bold">Elige el Excel de los colaboradores</p>
                <AyudaCorta titulo="El Excel de los colaboradores">
                  Se lee la primera hoja que tenga una columna «Nombre». Las demás se reconocen por su título:
                  la actividad (o «Departamento»), el teléfono, el RUT, el banco, el tipo de cuenta, el número de
                  cuenta y el correo para el comprobante. Una columna que no se reconoce se ignora. El Excel se lee
                  en este navegador: no se copia a la planilla. Un colaborador que ya está —el mismo nombre o el
                  mismo RUT— no se duplica: si no tenía cuenta se le completa, y si tiene otra no se toca.
                </AyudaCorta>
              </div>
              <p className="mt-1 text-[14px]">
                Primero ves quién entra; recién al confirmar se escribe en Extras.
              </p>
              <div className="mt-3">
                <button type="button" disabled={leyendo} onClick={() => archivo.current?.click()}
                  className="boton boton-relleno min-h-[48px] disabled:opacity-60">
                  {leyendo ? 'Leyendo…' : '⬆ Elegir el Excel…'}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {SECCIONES.map((s) => {
                const suyas = vista.filas.filter((f) => s.estados.includes(f.estado));
                if (!suyas.length) return null;
                return (
                  <section key={s.titulo} className={`${marcoDentro(s.tono)} p-2.5`}>
                    <FichaTitulo tono={s.tono} icono={s.icono} ancho={ANCHO_FICHA}>{s.titulo} · {suyas.length}</FichaTitulo>
                    <ul data-columnas={`importar-${s.tono}`} className="mt-2 divide-y divide-hueso/10 text-[14px]">
                      {suyas.map((f) => (
                        <li key={f.fila} className="grid gap-x-3 py-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1.4fr)] lg:items-baseline">
                          <span data-columna="nombre" className="font-semibold">
                            {f.nombre}
                            {f.yaComo && <span className="font-normal text-hueso/70"> · en el panel: {f.yaComo}</span>}
                            {f.inactivo && <span className="font-normal text-hueso/70"> · desactivado</span>}
                          </span>
                          <span data-columna="actividad" className={f.actividad ? '' : 'text-hueso/55'}>{f.actividad || 'sin actividad'}</span>
                          <span data-columna="cuenta" className="text-hueso/80">
                            {[f.banco, f.tipo].filter(Boolean).join(' · ') || 'sin cuenta'}
                          </span>
                          <span data-columna="avisos" className="font-semibold text-ambar-texto">
                            {f.estado === 'repetida' ? 'repite una fila de más arriba' : f.avisos.join(' · ')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}

          {error && <p role="alert" className="mt-3 text-[15px] font-semibold text-rojo-texto">{error}</p>}

          {vista && !hecho && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <div className="mr-auto flex flex-wrap items-center gap-2">
                <button type="button" disabled={leyendo} className="boton min-h-[44px]" onClick={() => archivo.current?.click()}>
                  {leyendo ? 'Leyendo…' : '⬆ Elegir otro Excel'}
                </button>
                {!entran && <p className="text-[14px] text-hueso/75">No hay nada nuevo que importar.</p>}
              </div>
              {entran > 0 && (
                <button type="button" aria-pressed={revisado} onClick={() => setRevisado(!revisado)}
                  className={`boton min-h-[44px] ${revisado ? 'border-verde-fuerte bg-verde/15 font-semibold text-verde-texto' : ''}`}>
                  {revisado ? '✓ Revisé lo que entra' : 'Revisé lo que entra'}
                </button>
              )}
              {entran > 0 && (
                <button type="button" disabled={importando || !revisado} onClick={() => void importar()}
                  className="boton boton-hito boton-relleno w-full whitespace-normal sm:w-auto sm:whitespace-nowrap
                             disabled:border-hueso/20 disabled:bg-hueso/15 disabled:text-hueso/60">
                  {importando ? 'Importando…' : `📥 Importar ${queImporta}`}
                </button>
              )}
            </div>
          )}
        </Dialogo>
      )}
    </div>
  );
}
