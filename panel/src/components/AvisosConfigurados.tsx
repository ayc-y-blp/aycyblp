'use client';

/**
 * **Configuración → 🔔 Avisos al celular** (2026-12-18, `lib/tiposAviso.ts`).
 * Una tarjeta por tipo de aviso: a quién y cuándo llega, *Encendido /
 * Apagado*, y su título y texto. **El texto viene predeterminado y se puede
 * editar** (lo pidió el cliente: *"como se hace en descripciones en
 * cotizaciones"*): el campo parte con el de siempre, el cambio queda marcado
 * con ✎ y *↺ El de siempre* lo devuelve. Debajo, *Así llega* con valores de
 * ejemplo y *📱 Mandarme una prueba*.
 *
 * **Lo cambia solo el administrador** (lo eligió el cliente); los demás que
 * ven Configuración lo leen. Se guarda con *Guardar* (es Configuración: se
 * confirma a mano).
 */
import { useEffect, useState } from 'react';
import { marcoTarjeta, SignoAbrir, CUERPO_ABIERTO, LISTA_TARJETAS, PieCerrar } from './TarjetaLista';
import { rellenar, type ClaveAviso, type Hueco } from '@/lib/tiposAviso';

interface TipoDeLaPantalla {
  clave: ClaveAviso; nombre: string; icono: string; aQuien: string; cuando: string;
  huecos: Hueco[]; ejemplo: Record<string, string>;
  encendido: boolean; titulo: string; texto: string; dia: number; propio: boolean;
  predeterminado: { titulo: string; texto: string; dia: number };
}

const ENTRADA = 'w-full min-h-[44px] rounded border-2 border-hueso/25 bg-tinta px-3 py-2 text-[15px] focus:border-oro focus:outline-none';

export default function AvisosConfigurados() {
  const [tipos, setTipos] = useState<TipoDeLaPantalla[] | null>(null);
  const [puede, setPuede] = useState(false);
  const [error, setError] = useState('');
  const [abierta, setAbierta] = useState<ClaveAviso | ''>('');

  const cargar = () => fetch('/api/avisos/config').then((r) => r.json()).then((d) => {
    if (d.error) { setError(d.error); return; }
    setTipos(d.tipos); setPuede(!!d.puedeCambiar); setError('');
  }).catch((e) => setError(String(e)));
  useEffect(() => { void cargar(); }, []);

  if (error) return <p className="text-[14px] text-rojo">{error}</p>;
  if (!tipos) return <p className="text-[14px] text-hueso/60">Cargando…</p>;

  return (
    <div>
      <p className="mb-3 text-[14px] text-hueso/75">
        Cada aviso llega a quien activó los avisos en su celular: en <strong>Mi panel</strong>, o en su link personal.
        {!puede && <> Los cambia solo el administrador.</>}
      </p>
      <ul className={LISTA_TARJETAS}>
        {tipos.map((t) => (
          <TarjetaAviso key={t.clave} t={t} puede={puede} abierta={abierta === t.clave}
            onAbrir={() => setAbierta(abierta === t.clave ? '' : t.clave)}
            onGuardado={(n) => setTipos((ts) => ts!.map((x) => (x.clave === n.clave ? n : x)))} />
        ))}
      </ul>
    </div>
  );
}

function TarjetaAviso({ t, puede, abierta, onAbrir, onGuardado }: {
  t: TipoDeLaPantalla; puede: boolean; abierta: boolean; onAbrir: () => void; onGuardado: (t: TipoDeLaPantalla) => void;
}) {
  const [encendido, setEncendido] = useState(t.encendido);
  const [titulo, setTitulo] = useState(t.titulo);
  const [texto, setTexto] = useState(t.texto);
  const [dia, setDia] = useState(t.dia);
  const [estado, setEstado] = useState('');
  const cambiado = encendido !== t.encendido || titulo !== t.titulo || texto !== t.texto || dia !== t.dia;
  const propio = titulo !== t.predeterminado.titulo || texto !== t.predeterminado.texto;

  const guardar = async () => {
    setEstado('Guardando…');
    const r = await fetch('/api/avisos/config', {
      method: 'PUT', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ clave: t.clave, encendido, titulo, texto, dia })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error) { setEstado(d.error || 'No se pudo guardar.'); return; }
    setEstado('✓ Guardado');
    onGuardado({ ...t, encendido: d.encendido, titulo: d.titulo, texto: d.texto, dia: d.dia, propio: d.propio });
    setTitulo(d.titulo); setTexto(d.texto); setDia(d.dia); setEncendido(d.encendido);
  };
  const probar = async () => {
    setEstado('Mandando…');
    const r = await fetch('/api/avisos/config', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ clave: t.clave, titulo, texto })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error) { setEstado(d.error || 'No se pudo mandar.'); return; }
    setEstado(d.llegaron ? `📱 Llegó a ${d.llegaron} ${d.llegaron === 1 ? 'aparato' : 'aparatos'}`
      : 'No tienes los avisos activos en ningún aparato: actívalos en Mi panel.');
  };

  return (
    <li className={`${marcoTarjeta(abierta, encendido ? 'normal' : 'apagada')} se-abre${abierta ? ' se-abrio' : ''}`}>
      <button type="button" onClick={onAbrir} aria-expanded={abierta}
        className="flex w-full min-h-[56px] items-center gap-3 px-3 py-2 text-left">
        <span aria-hidden className="text-[22px]">{t.icono}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-bold leading-tight">{t.nombre}
            {t.propio && <span className="ml-2 rounded border-2 border-oro px-1.5 text-[13px] font-semibold text-oro">✎ texto propio</span>}
          </span>
          <span className="block text-[13px] text-hueso/70">{t.aQuien} · {t.cuando}</span>
        </span>
        <span className={`shrink-0 rounded-full border-2 px-2.5 py-0.5 text-[13px] font-bold ${t.encendido
          ? 'border-verde bg-verde text-tinta' : 'border-dashed border-hueso/45 text-hueso/70'}`}>
          {t.encendido ? '✓ Encendido' : 'Apagado'}
        </span>
        <SignoAbrir abierta={abierta} />
      </button>
      {abierta && (
        <div className={`${CUERPO_ABIERTO} space-y-3 px-3 py-3`} data-ficha>
          <div className="fila-ficha">
            <span className="rotulo-ficha">Estado</span>
            <div className="flex flex-wrap gap-2">
              {[true, false].map((v) => (
                <button key={String(v)} type="button" disabled={!puede} aria-pressed={encendido === v}
                  onClick={() => setEncendido(v)}
                  className={`boton min-h-[44px] ${encendido === v ? (v ? 'border-verde bg-verde/20 font-bold' : 'border-hueso/60 bg-hueso/10 font-bold') : ''}`}>
                  {v ? '✓ Encendido' : 'Apagado'}
                </button>
              ))}
            </div>
          </div>
          <label className="fila-ficha">
            <span className="rotulo-ficha">Título</span>
            <input className={ENTRADA} value={titulo} disabled={!puede} maxLength={120}
              onChange={(e) => setTitulo(e.target.value)} />
          </label>
          <label className="fila-ficha">
            <span className="rotulo-ficha">Texto</span>
            <textarea className={`${ENTRADA} min-h-[88px]`} value={texto} disabled={!puede} maxLength={500}
              onChange={(e) => setTexto(e.target.value)} />
          </label>
          {t.predeterminado.dia > 0 && (
            <label className="fila-ficha">
              <span className="rotulo-ficha">Día del mes</span>
              <select className={`${ENTRADA} max-w-[140px]`} value={dia} disabled={!puede} onChange={(e) => setDia(Number(e.target.value))}>
                {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          )}
          <div className="fila-ficha">
            <span className="rotulo-ficha">Huecos</span>
            <p className="text-[13px] text-hueso/75">
              {t.huecos.map((h, i) => (
                <span key={h.hueco}>{i > 0 && ' · '}<code className="text-oro">{`{${h.hueco}}`}</code> {h.que}</span>
              ))}
            </p>
          </div>
          <div className="fila-ficha">
            <span className="rotulo-ficha">Así llega</span>
            <div className="rounded-lg border-2 border-hueso/25 bg-tinta px-3 py-2">
              <p className="text-[15px] font-bold">{rellenar(titulo, t.ejemplo).replace(/\n/g, ' ')}</p>
              <p className="whitespace-pre-line text-[14px] text-hueso/80">{rellenar(texto, t.ejemplo)}</p>
            </div>
          </div>
          {puede && (
            <div className="fila-ficha">
              <span className="rotulo-ficha" />
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={guardar} disabled={!cambiado} className="boton boton-relleno min-h-[44px]">Guardar</button>
                {propio && (
                  <button type="button" className="boton min-h-[44px]"
                    onClick={() => { setTitulo(t.predeterminado.titulo); setTexto(t.predeterminado.texto); }}>↺ El de siempre</button>
                )}
                <button type="button" onClick={probar} className="boton min-h-[44px]">📱 Mandarme una prueba</button>
                {estado && <span className="text-[14px] text-hueso/80" role="status">{estado}</span>}
              </div>
            </div>
          )}
          <PieCerrar nombre={t.nombre} onCerrar={onAbrir} />
        </div>
      )}
    </li>
  );
}
