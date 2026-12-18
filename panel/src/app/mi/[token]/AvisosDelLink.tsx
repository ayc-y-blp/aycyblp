'use client';

/**
 * **El link personal como app, y sus avisos al celular** (2026-12-18, lo pidió
 * el cliente: *"eso tiene que funcionar para los links personales igual"*,
 * *"se puede configurar que al enviar el link personal, se propone
 * directamente instalarlo como app o en iPhone en la pantalla principal?"* y
 * *"que pregunte directamente por confirmación de poder enviar push"*).
 *
 * **Es lo único con JavaScript del link personal**, a propósito: registrar el
 * teléfono no se puede sin él. Sin JavaScript no se dibuja y la página sigue
 * igual.
 *
 * - **Android (Chrome)**: *📲 Instalar como app*, que abre la ventana de
 *   instalación del teléfono (`beforeinstallprompt`), y en seguida la pregunta
 *   por los avisos.
 * - **iPhone en Safari, sin instalar**: los dos pasos para agregarlo a la
 *   pantalla de inicio. Apple no deja que una página se instale sola, ni pedir
 *   los avisos antes de estar instalada.
 * - **La pregunta por los avisos**: el navegador no deja preguntar al cargar,
 *   solo después de un toque. Por eso va una tarjeta con *Sí, avisarme*: ese
 *   toque abre la pregunta del teléfono. Con *Ahora no*, no vuelve a insistir;
 *   queda *🔔 Activar avisos*, chico.
 * - **Con el permiso ya dado**, se registra solo.
 *
 * El token viaja solo a `/mi/<token>/avisos`, que es su propia página.
 */
import { useEffect, useState } from 'react';
import InstalarComoApp, { MARCO_APP } from '@/components/InstalarComoApp';

const hay = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const esIphone = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);
const comoApp = () => window.matchMedia?.('(display-mode: standalone)').matches
  || (navigator as { standalone?: boolean }).standalone === true;

function bytesDe(base64: string): Uint8Array {
  const relleno = '='.repeat((4 - (base64.length % 4)) % 4);
  const b = atob((base64 + relleno).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

/** Lo que se recuerda en este teléfono: que dijo *Ahora no*. Sin `localStorage`, se pregunta de nuevo. */
const NO_INSISTIR = 'blp-avisos-link-no';
const leerNo = () => { try { return localStorage.getItem(NO_INSISTIR) === '1'; } catch { return false; } };
const guardarNo = () => { try { localStorage.setItem(NO_INSISTIR, '1'); } catch { /* sin guardar */ } };

type Estado = 'cargando' | 'nada' | 'iphone' | 'preguntar' | 'noAhora' | 'bloqueados' | 'activos';

export default function AvisosDelLink({ token }: { token: string }) {
  const ruta = `/mi/${encodeURIComponent(decodeURIComponent(token))}/avisos`;
  const [estado, setEstado] = useState<Estado>('cargando');
  const [publica, setPublica] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [trabajando, setTrabajando] = useState(false);

  /** Suscribe este teléfono y lo guarda a su nombre. Necesita el permiso ya dado. */
  const registrar = async (llave: string) => {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    const clave = bytesDe(llave);
    let sub = await reg.pushManager.getSubscription();
    const suya = sub?.options?.applicationServerKey;
    if (sub && suya && new Uint8Array(suya).join() !== clave.join()) { await sub.unsubscribe(); sub = null; }
    sub = sub ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave });
    const r = await fetch(ruta, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ accion: 'activar', suscripcion: sub.toJSON() }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'No se pudo guardar.');
  };

  useEffect(() => {
    (async () => {
      if (!hay()) { setEstado(esIphone() && !comoApp() ? 'iphone' : 'nada'); return; }
      if (esIphone() && !comoApp()) { setEstado('iphone'); return; }
      const reg = await navigator.serviceWorker.getRegistration('/').catch(() => undefined);
      const sub = reg ? await reg.pushManager.getSubscription().catch(() => null) : null;
      const r = await fetch(`${ruta}${sub ? `?endpoint=${encodeURIComponent(sub.endpoint)}` : ''}`);
      if (!r.ok) { setEstado('nada'); return; }
      const j = await r.json();
      setPublica(j.publica ?? '');
      if (Notification.permission === 'denied') { setEstado('bloqueados'); return; }
      if (Notification.permission === 'granted') {
        if (!j.esteActivo) await registrar(j.publica).catch(() => {});
        setEstado('activos');
        return;
      }
      setEstado(leerNo() ? 'noAhora' : 'preguntar');
    })().catch(() => setEstado('nada'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pedir = async () => {
    setTrabajando(true); setMensaje('');
    try {
      // **El permiso primero, antes de cualquier espera**: el iPhone solo lo deja pedir dentro del toque.
      const permiso = await Notification.requestPermission();
      if (permiso !== 'granted') {
        setEstado(permiso === 'denied' ? 'bloqueados' : 'noAhora');
        if (permiso !== 'denied') guardarNo();
        return;
      }
      await registrar(publica);
      setEstado('activos');
      setMensaje('✓ Listo: te vamos a avisar acá.');
    } catch (e) {
      setMensaje((e as Error).message);
    } finally {
      setTrabajando(false);
    }
  };

  const probar = async () => {
    setMensaje('Mandando…');
    const r = await fetch(ruta, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ accion: 'probar' }) });
    const j = await r.json().catch(() => ({}));
    setMensaje(r.ok ? (j.llegaron ? '📱 Te llegó un aviso de prueba.' : 'No llegó: vuelve a activar los avisos.') : (j.error || 'No se pudo mandar.'));
  };

  const apagar = async () => {
    const reg = await navigator.serviceWorker.getRegistration('/').catch(() => undefined);
    const sub = reg ? await reg.pushManager.getSubscription().catch(() => null) : null;
    if (sub) {
      await fetch(ruta, { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ accion: 'quitar', endpoint: sub.endpoint }) }).catch(() => {});
      await sub.unsubscribe().catch(() => {});
    }
    guardarNo();
    setEstado('noAhora'); setMensaje('Avisos apagados en este celular.');
  };

  if (estado === 'cargando') return null;

  const MARCO = `mx-auto mb-4 max-w-md ${MARCO_APP}`;
  return (
    <div data-avisos-link>
      <InstalarComoApp clave="blp-app-link" que="tu resumen" despues="Ábrelo desde el ícono y activa los avisos."
        className="mx-auto mb-4 max-w-md" />
      {estado === 'preguntar' && (
        <div className={MARCO}>
          <p className="text-[16px] font-bold">🔔 ¿Te avisamos al celular?</p>
          <p className="text-[14px] text-hueso/80">Cuando te paguen, el día antes de tu turno y cuando tengas que emitir la boleta.</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
            <button type="button" onClick={pedir} disabled={trabajando} className="boton boton-relleno min-h-[44px]">
              {trabajando ? 'Activando…' : 'Sí, avisarme'}
            </button>
            <button type="button" onClick={() => { guardarNo(); setEstado('noAhora'); }} className="boton min-h-[44px]">Ahora no</button>
          </div>
          {mensaje && <p className="mt-1 text-[14px]" role="status">{mensaje}</p>}
        </div>
      )}
      {(estado === 'noAhora' || estado === 'bloqueados' || estado === 'activos') && (
        <div className="mx-auto mb-3 flex max-w-md flex-wrap items-center gap-2 text-[14px]">
          {estado === 'activos' && <>
            <span className="rounded-full border-2 border-verde bg-verde px-2.5 py-0.5 text-[13px] font-bold text-tinta">🔔 Avisos activos</span>
            <button type="button" onClick={probar} className="boton min-h-[40px]">Probar</button>
            <button type="button" onClick={apagar} className="boton min-h-[40px]">Apagar</button>
          </>}
          {estado === 'noAhora' && (
            <button type="button" onClick={pedir} disabled={trabajando} className="boton min-h-[40px]">🔔 Activar avisos</button>
          )}
          {estado === 'bloqueados' && (
            <span className="text-hueso/75">🔕 Los avisos están bloqueados en este navegador: se activan en sus ajustes, en Notificaciones.</span>
          )}
          {mensaje && <span role="status">{mensaje}</span>}
        </div>
      )}
    </div>
  );
}
