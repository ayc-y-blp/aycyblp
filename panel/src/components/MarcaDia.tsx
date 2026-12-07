/**
 * **Si un día está cerrado o por cerrar, con la misma marca en todas partes**
 * (2026-12-07, lo pidió el cliente: *"tiene que haber claridad y coherencia
 * entre lo que se ingresó / lo que se confirmó / lo que se pagó / lo que falta
 * a pagar siempre, en cada vista del panel independiente con qué rol se
 * revisa"*).
 *
 * - ***🔒 Cerrado***, verde relleno: alguien revisó el día y lo cerró. Lo de
 *   ese día está confirmado y se puede pagar.
 * - ***○ Por cerrar***, borde ámbar: el día pasó (o es hoy) y nadie lo cerró.
 *   Lo anotado todavía puede cambiar: **va aparte, por confirmar**, y no se
 *   cuenta como por pagar (lo eligió el cliente).
 *
 * Es la marca del **cierre** del día. No confundir con un día que **no abre al
 * público**, que es otra cosa y dice *No abre* (`PuntoDia`).
 *
 * Sin hooks: sirve en el panel y en el link personal, que es una página del
 * servidor.
 */
export type EstadoCierre = 'cerrado' | 'porCerrar';

export default function MarcaDia({ estado, className = '', children }: {
  estado: EstadoCierre;
  className?: string;
  /**
   * Lo que dice en vez de *Cerrado* / *Por cerrar*, con el mismo ícono y la
   * misma forma: *○ $45.000 por confirmar · 2 días por cerrar*.
   */
  children?: React.ReactNode;
}) {
  if (estado === 'cerrado') {
    return (
      <span data-marca-dia="cerrado"
        className={`inline-block whitespace-nowrap rounded-full bg-verde-fuerte px-2 py-0.5 text-[13px] font-bold text-tinta ${className}`}>
        🔒 {children ?? 'Cerrado'}
      </span>
    );
  }
  return (
    <span data-marca-dia="por-cerrar"
      className={`inline-block whitespace-nowrap rounded-full border-[1.5px] border-ambar-fuerte bg-ambar/10 px-2 py-0.5
                  text-[13px] font-bold text-ambar-texto ${className}`}>
      ○ {children ?? 'Por cerrar'}
    </span>
  );
}
