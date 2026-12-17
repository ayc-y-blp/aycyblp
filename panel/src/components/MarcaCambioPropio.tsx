/**
 * **⚠ Datos cambiados por él** (2026-12-17, `lib/datosPropios.ts`): la marca que
 * deja quien actualizó sus datos desde su link personal, hasta que alguien la
 * confirma. Una sola pieza para las fichas de Equipo y de Extras; el Informe y
 * la bandeja de la portada dicen lo mismo con su pastilla de *Por confirmar*.
 * Sin hooks: solo dibuja lo que trae `porConfirmar`.
 */
import { pendienteDePlata } from '@/lib/plata';
import { ETIQUETA_DATOS } from '@/lib/datosPropios';

export default function MarcaCambioPropio({ porConfirmar }: { porConfirmar?: string }) {
  const m = pendienteDePlata(porConfirmar);
  if (!m || !m.firma.includes(ETIQUETA_DATOS)) return null;
  const [dia, hora = ''] = m.cuando.split(' ');
  const corto = `${dia.slice(8, 10)}-${dia.slice(5, 7)} ${hora}`.trim();
  return (
    <p role="status" className="mb-2 rounded-lg border-2 border-dashed border-ambar-fuerte/70 bg-ambar/10 px-3 py-1.5 text-[14px] font-semibold text-ambar-texto">
      ⚠ Cambiado por él el {corto}
      <span className="font-normal text-hueso/75"> · desde su link. Pagos lo confirma en el Informe antes de transferir.</span>
    </p>
  );
}
