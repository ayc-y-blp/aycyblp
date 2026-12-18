'use client';

/**
 * **📲 Tenlo como app** (2026-12-18, lo pidió el cliente: *"se puede
 * configurar que al enviar el link personal, se propone directamente
 * instalarlo como app o en iPhone en la pantalla principal?"*, y *"tiene que
 * aparecer también cuando los vendedores se meten por panel"*). Una pieza para
 * el link personal y para *Mi panel*.
 *
 * - **Android y Chrome del computador**: *📲 Instalar como app*, que abre la
 *   ventana de instalación (`beforeinstallprompt`). Si el navegador no la
 *   ofrece (ya instalada, otro navegador), no sale.
 * - **iPhone en Safari**: los dos pasos para agregarlo a la pantalla de
 *   inicio, porque Apple no deja que una página se instale sola.
 * - **Ya instalada** (abierta desde el ícono), no sale nunca.
 * - ***Ahora no*** la esconde en ese aparato (`localStorage`, con su `clave`).
 *
 * Lo que se instala lo dice el manifiesto de la página: en el panel abre *Mi
 * panel*; en un link, ese link.
 */
import { useEffect, useState } from 'react';

interface EventoInstalar extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const esIphone = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);
const comoApp = () => window.matchMedia?.('(display-mode: standalone)').matches
  || (navigator as { standalone?: boolean }).standalone === true;
const leer = (k: string) => { try { return localStorage.getItem(k) === '1'; } catch { return false; } };
const guardar = (k: string) => { try { localStorage.setItem(k, '1'); } catch { /* sin guardar */ } };

export const MARCO_APP = 'rounded-xl border-[3px] border-cielo-fuerte bg-cielo/[0.12] px-4 py-3';

export default function InstalarComoApp({ clave, que, despues, relleno = true, className = '' }: {
  /** El botón relleno: en *Mi panel* ya hay uno, así que va delineado (un solo relleno por vista). */
  relleno?: boolean;
  /** Dónde se recuerda *Ahora no*. */
  clave: string;
  /** Qué abre el ícono: *tu resumen*, *el panel*. */
  que: string;
  /** El paso 3 en iPhone: *Ábrelo desde el ícono y activa los avisos*. */
  despues?: string;
  className?: string;
}) {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [iphone, setIphone] = useState(false);
  const [oculto, setOculto] = useState(true);

  useEffect(() => {
    if (comoApp() || leer(clave)) return;
    setOculto(false);
    setIphone(esIphone());
    const alOfrecer = (e: Event) => { e.preventDefault(); setEvento(e as EventoInstalar); };
    const alInstalar = () => { setEvento(null); setOculto(true); };
    window.addEventListener('beforeinstallprompt', alOfrecer);
    window.addEventListener('appinstalled', alInstalar);
    return () => { window.removeEventListener('beforeinstallprompt', alOfrecer); window.removeEventListener('appinstalled', alInstalar); };
  }, [clave]);

  if (oculto || (!evento && !iphone)) return null;
  const noAhora = () => { guardar(clave); setOculto(true); };

  return (
    <div data-instalar-app className={`${MARCO_APP} ${className}`}>
      <p className="text-[16px] font-bold">📲 Tenlo como app en tu {iphone ? 'iPhone' : 'celular'}</p>
      {iphone ? (
        <>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-[15px]">
            <li>Abajo, toca <strong>Compartir</strong> <span aria-hidden>⬆️</span>.</li>
            <li>Elige <strong>Agregar a pantalla de inicio</strong>.</li>
            {despues && <li>{despues}</li>}
          </ol>
          <p className="mt-1 text-[13px] text-hueso/70">Si lo abriste desde WhatsApp, primero ábrelo en Safari.</p>
          <button type="button" onClick={noAhora} className="boton mt-2 min-h-[40px]">Ahora no</button>
        </>
      ) : (
        <>
          <p className="text-[14px] text-hueso/80">Queda el ícono en tu pantalla y abre directo {que}.</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
            <button type="button" className={`boton min-h-[44px] ${relleno ? 'boton-relleno' : 'border-cielo-fuerte font-bold'}`}
              onClick={async () => { await evento!.prompt(); await evento!.userChoice.catch(() => null); setEvento(null); }}>
              📲 Instalar<span className="max-sm:hidden">&nbsp;como app</span>
            </button>
            <button type="button" onClick={noAhora} className="boton min-h-[44px]">Ahora no</button>
          </div>
        </>
      )}
    </div>
  );
}
