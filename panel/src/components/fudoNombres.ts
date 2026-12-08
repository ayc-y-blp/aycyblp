'use client';

/**
 * **Poner en Fudo el nombre de las reservas que llegaron** (2026-12-08, etapa
 * 2, `lib/fudoNombres.ts`): la Recepción y la página del día de hoy lo piden
 * solas al cargar, a lo más cada dos minutos, y al tiro después de guardar una
 * mesa o una llegada (`prontoEnFudo()`). No es plata ni toma cupo: no se
 * confirma; avisa lo que puso.
 */
import { avisar } from './AvisoFlotante';
import { hoy } from '@/lib/fechas';

let ultima = 0;
let apagado = false;
let corriendo = false;
const dichos = new Set<string>();

/** Que la próxima carga lo pida sin esperar los dos minutos. */
export function prontoEnFudo() { ultima = 0; }

export function nombrarEnFudo(fecha: string, hayLlegadasConMesa: boolean) {
  if (apagado || corriendo || !hayLlegadasConMesa || fecha !== hoy()) return;
  if (Date.now() - ultima < 120_000) return;
  ultima = Date.now();
  corriendo = true;
  fetch('/api/fudo/nombres', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fecha }) })
    .then((r) => r.json())
    .then((d: { encendido?: boolean; puestos?: string[]; pondria?: string[]; falta?: string; prueba?: boolean }) => {
      if (d.encendido === false) { apagado = true; return; }
      for (const x of d.puestos ?? []) avisar(`👤 En Fudo: ${x}`, 'ok', 5000);
      for (const x of d.pondria ?? []) {
        if (dichos.has(x)) continue;
        dichos.add(x);
        avisar(`Versión de prueba: en Fudo quedaría ${x}. No se escribió.`, 'ok', 6000);
      }
      if (d.falta && !dichos.has(d.falta)) { dichos.add(d.falta); avisar(d.falta, 'atencion', 8000); }
    })
    .catch(() => {})
    .finally(() => { corriendo = false; });
}

/** Si alguna reserva llegó y tiene su mesa: sin eso no hay nada que poner. */
export const hayLlegadasConMesa = (rs: { asistencia?: string; numeroMesa?: string }[] | undefined) =>
  (rs ?? []).some((r) => r.asistencia === 'Sí' && !!(r.numeroMesa ?? '').trim());
