'use client';

/**
 * **🔔 Avisos al celular** (2026-12-18, lo pidió el cliente: *"quizás hay que
 * pensar en un sistema de notificaciones por celular, por push"*; eligió
 * *pop-up y push*). El botón va en la fila de los pendientes de *Mi panel* y
 * abre una ventana para activarlos **en este aparato**: el teléfono o el
 * computador donde se aprieta. Cada aparato se activa una vez.
 *
 * Lo que llega: cada cotización del sitio que le toca a la cuenta, con
 * ***💬 WhatsApp*** y ***👁 Ver la cotización*** (Android y el computador
 * dibujan los botones; el iPhone, no: tocar el aviso abre la cotización).
 *
 * **En iPhone solo funciona con el panel en la pantalla de inicio** (iOS
 * 16.4 o más): la ventana lo dice y no deja activarlos antes.
 */
import { useEffect, useState } from 'react';
import Dialogo from './Dialogo';
import { BOTON_PENDIENTES } from './BotonPendientes';
import { TITULO_GRUPO, marcoGrupo } from './TarjetaLista';

type Estado = 'cargando' | 'sinSoporte' | 'iphone' | 'bloqueados' | 'apagados' | 'activos';

const hay = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const esIphone = () => typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);
const comoApp = () => typeof window !== 'undefined'
  && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);

/** La llave pública viene en base64 de URL; el navegador la quiere en bytes. */
function bytesDe(base64: string): Uint8Array {
  const relleno = '='.repeat((4 - (base64.length % 4)) % 4);
  const b = atob((base64 + relleno).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function suscripcionActual(): Promise<PushSubscription | null> {
  if (!hay()) return null;
  const reg = await navigator.serviceWorker.getRegistration('/');
  return reg ? reg.pushManager.getSubscription() : null;
}

/** El estado de este aparato, sin preguntarle al servidor. */
async function estadoLocal(): Promise<Estado> {
  if (!hay()) return esIphone() && !comoApp() ? 'iphone' : 'sinSoporte';
  if (Notification.permission === 'denied') return 'bloqueados';
  return (await suscripcionActual()) ? 'activos' : 'apagados';
}

export default function AvisosCelular() {
  const [estado, setEstado] = useState<Estado>('cargando');
  const [abierta, setAbierta] = useState(false);
  useEffect(() => { void estadoLocal().then(setEstado).catch(() => setEstado('sinSoporte')); }, []);
  const activos = estado === 'activos';
  return (
    <>
      <button type="button" data-avisos-celular onClick={() => setAbierta(true)}
        className={`${BOTON_PENDIENTES} border-cielo-fuerte ${activos ? 'bg-cielo/[0.18] text-cielo-texto' : 'bg-cielo/[0.10] text-cielo-texto'}`}>
        <span aria-hidden>🔔</span> {activos ? 'Avisos al celular ✓' : 'Activar avisos al celular'}
        <span aria-hidden className="text-[13px] opacity-70">→</span>
      </button>
      {abierta && <VentanaAvisos estado={estado} onEstado={setEstado} onCerrar={() => setAbierta(false)} />}
    </>
  );
}

function VentanaAvisos({ estado, onEstado, onCerrar }: {
  estado: Estado; onEstado: (e: Estado) => void; onCerrar: () => void;
}) {
  const [publica, setPublica] = useState('');
  const [aparatos, setAparatos] = useState<{ aparato: string; desde: string; este: boolean }[]>([]);
  const [trabajando, setTrabajando] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const leer = async () => {
    try {
      const sub = await suscripcionActual().catch(() => null);
      const r = await fetch(`/api/push${sub ? `?endpoint=${encodeURIComponent(sub.endpoint)}` : ''}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'No se pudo leer.');
      setPublica(j.publica ?? '');
      setAparatos(j.aparatos ?? []);
      // Suscrito en el navegador pero no guardado (se borró la fila): se vuelve a guardar al activar.
      if (sub && !j.esteActivo && estado === 'activos') onEstado('apagados');
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => { void leer(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const activar = async () => {
    setTrabajando('activar'); setError(''); setMensaje('');
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== 'granted') {
        onEstado(permiso === 'denied' ? 'bloqueados' : 'apagados');
        throw new Error(permiso === 'denied' ? 'El navegador bloqueó los avisos.' : 'No diste el permiso.');
      }
      if (!publica) throw new Error('Falta la llave del panel: cierra y vuelve a abrir esta ventana.');
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      const clave = bytesDe(publica);
      let sub = await reg.pushManager.getSubscription();
      // Una suscripción hecha con otras llaves (otra planilla) no sirve: se rehace.
      const suya = sub?.options?.applicationServerKey;
      if (sub && suya && new Uint8Array(suya).join() !== clave.join()) { await sub.unsubscribe(); sub = null; }
      sub = sub ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave });
      const r = await fetch('/api/push', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ accion: 'activar', suscripcion: sub.toJSON() })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo guardar.');
      onEstado('activos');
      setMensaje('✓ Activados en este aparato.');
      await leer();
    } catch (e) {
      setError((e as Error).message || 'No se pudieron activar.');
    } finally { setTrabajando(''); }
  };

  const probar = async () => {
    setTrabajando('probar'); setError(''); setMensaje('');
    try {
      const r = await fetch('/api/push', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ accion: 'probar' })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo mandar.');
      setMensaje(j.llegaron ? `✓ Mandado a ${j.llegaron === 1 ? 'tu aparato' : `tus ${j.llegaron} aparatos`}: debería llegar en unos segundos.`
        : 'No hay aparatos activos para mandarlo.');
    } catch (e) {
      setError((e as Error).message);
    } finally { setTrabajando(''); }
  };

  const apagar = async () => {
    setTrabajando('apagar'); setError(''); setMensaje('');
    try {
      const sub = await suscripcionActual();
      if (sub) {
        await fetch('/api/push', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ accion: 'quitar', endpoint: sub.endpoint })
        });
        await sub.unsubscribe();
      }
      onEstado('apagados');
      setMensaje('Apagados en este aparato.');
      await leer();
    } catch (e) {
      setError((e as Error).message);
    } finally { setTrabajando(''); }
  };

  const ESTADO: Record<Estado, { texto: string; clase: string }> = {
    cargando: { texto: 'Mirando este aparato…', clase: 'text-hueso/80' },
    activos: { texto: '✓ Activos en este aparato', clase: 'text-verde-texto font-semibold' },
    apagados: { texto: '○ Apagados en este aparato', clase: 'text-ambar-texto font-semibold' },
    bloqueados: { texto: '✕ Bloqueados en este navegador', clase: 'text-rojo-texto font-semibold' },
    iphone: { texto: '○ En iPhone, primero a la pantalla de inicio', clase: 'text-ambar-texto font-semibold' },
    sinSoporte: { texto: '✕ Este navegador no recibe avisos', clase: 'text-rojo-texto font-semibold' }
  };

  return (
    <Dialogo titulo="🔔 Avisos al celular" onCerrar={onCerrar} ancho="max-w-xl">
      <div className={`${marcoGrupo('cielo')} space-y-3 p-3`} data-ventana-avisos>
        <p className="text-[15px] text-hueso/90">
          Cuando te llegue una cotización del sitio, te avisa en este aparato aunque el panel esté cerrado,
          con <strong>💬 WhatsApp</strong> para escribirle al cliente y <strong>👁 Ver la cotización</strong>.
        </p>
        <p className={`text-[16px] ${ESTADO[estado].clase}`}>{ESTADO[estado].texto}</p>

        {estado === 'iphone' && (
          <ol className="list-decimal space-y-1 pl-5 text-[15px] text-hueso/90">
            <li>En Safari, aprieta <strong>Compartir</strong> (el cuadrado con la flecha).</li>
            <li>Elige <strong>Agregar a pantalla de inicio</strong>.</li>
            <li>Abre el panel desde ese ícono, entra a <strong>Mi panel</strong> y activa los avisos acá.</li>
          </ol>
        )}
        {estado === 'bloqueados' && (
          <p className="text-[15px] text-hueso/90">
            Para destrabarlos, aprieta el candado al lado de la dirección, deja <strong>Notificaciones</strong> en
            <strong> Permitir</strong> y vuelve a abrir esta ventana.
          </p>
        )}
        {estado === 'sinSoporte' && (
          <p className="text-[15px] text-hueso/90">Prueba con Chrome en Android o en el computador, o con Safari en un iPhone con iOS 16.4 o más.</p>
        )}

        <div className="grid gap-2 sm:flex sm:flex-wrap">
          {(estado === 'apagados' || estado === 'cargando') && (
            <button type="button" className="boton-relleno min-h-[44px] max-sm:w-full" disabled={!!trabajando || estado === 'cargando'}
              onClick={() => void activar()}>
              {trabajando === 'activar' ? 'Activando…' : '🔔 Activar en este aparato'}
            </button>
          )}
          {estado === 'activos' && (
            <>
              <button type="button" className="boton-relleno min-h-[44px] max-sm:w-full" disabled={!!trabajando} onClick={() => void probar()}>
                {trabajando === 'probar' ? 'Mandando…' : 'Mandar un aviso de prueba'}
              </button>
              <button type="button" className="boton min-h-[44px] max-sm:w-full" disabled={!!trabajando} onClick={() => void apagar()}>
                {trabajando === 'apagar' ? 'Apagando…' : 'Apagar en este aparato'}
              </button>
            </>
          )}
        </div>
        {mensaje && <p className="text-[15px] text-verde-texto" role="status">{mensaje}</p>}
        {error && <p className="text-[15px] text-rojo-texto" role="alert">{error}</p>}
      </div>

      {aparatos.length > 0 && (
        <div className={`${marcoGrupo('verde')} mt-3 p-3`}>
          <p className={`${TITULO_GRUPO} mb-1`}>Tus aparatos con avisos</p>
          <ul className="space-y-1 text-[15px]">
            {aparatos.map((a, i) => (
              <li key={i}>{a.aparato}{a.este && <strong className="ml-2 text-verde-texto">· este</strong>}
                <span className="ml-2 text-hueso/70">desde {a.desde.slice(0, 10)}</span></li>
            ))}
          </ul>
        </div>
      )}
    </Dialogo>
  );
}
