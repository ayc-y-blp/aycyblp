import type { ReactNode } from 'react';
import Tarjeta from './TarjetaNumero';
import { enPesos } from '@/lib/ocupacion';
import type { ResumenComision } from '@/lib/vendedores';

/**
 * **Un grupo de tarjetas de números** (2026-11-26): un marco más suave que el
 * de una tarjeta abierta, con su rótulo chico arriba —*En curso*, *Por
 * hacer*, *Resultado*, *💰 Tu comisión*—, y las tarjetas en su grilla.
 * `ancho` es cuánto ocupa en la grilla de quien lo pone.
 */
const TONO_GRUPO_TARJETAS = {
  cielo: ['border-cielo-fuerte/70 bg-cielo/[0.05]', 'bg-cielo'],
  ambar: ['border-ambar-fuerte/70 bg-ambar/[0.05]', 'bg-ambar'],
  verde: ['border-verde-fuerte/70 bg-verde/[0.05]', 'bg-verde'],
  oro: ['border-oro/70 bg-oro/[0.05]', 'bg-oro']
} as const;

/**
 * **Cada grupo, su color** (2026-12-02, regla *cada sección, su color*): el
 * marco en su tono y el rótulo en una ficha rellena. *En curso* celeste, *Por
 * hacer* ámbar, *Resultado* verde y *💰 Tu comisión* dorado.
 */
export default function GrupoTarjetas({ titulo, columnas, ancho = '', tono = 'cielo', children }: {
  titulo: string; columnas: string; ancho?: string; tono?: keyof typeof TONO_GRUPO_TARJETAS; children: ReactNode;
}) {
  const [marco, ficha] = TONO_GRUPO_TARJETAS[tono];
  return (
    <section aria-label={titulo} className={`rounded-xl border-2 p-1.5 pt-1 ${marco} ${ancho}`}>
      <p className="mb-1"><span className={`inline-block rounded-md px-2 text-[13px] font-extrabold uppercase tracking-wider text-tinta ${ficha}`}>{titulo}</span></p>
      <div className={`grid gap-2 ${columnas}`}>{children}</div>
    </section>
  );
}

/**
 * **💰 La comisión: posible y garantizada** (2026-11-26, lo pidió el cliente:
 * *"comisión debe ser una sección más separada, que muestre la posible ganancia
 * por ganadas y aparte la comisión garantizada (por cotización pagada)"*, y
 * *"esta estadística sirve también para pestaña vendedores y mi resumen"*).
 * **La misma pieza en Cotizaciones → *Lista* y en *Vendedores***; el link
 * personal la dibuja con sus azulejos, sin JavaScript (`mi/[token]/Socio.tsx`).
 * `notaGarantizada` dice de dónde salen: *2 pagadas* en la Lista, *2 pagadas
 * en noviembre* en *Vendedores*.
 */
/*
 * **Las dos tarjetas se aprietan** (2026-12-18, lo pidió el cliente:
 * *"comisiones también debería ser botón que hace a pagos revisar las
 * comisiones (estado pago cotización)"*; eligió *la Lista con esas ganadas* y
 * *todos los que la ven*): *Posible* abre las ganadas con su comisión por
 * asegurar, con las que pagos tiene por revisar primero; *Garantizada*, las
 * pagadas y revisadas. `activa` dice cuál está elegida (en la Lista).
 */
export function GrupoComision({ titulo, c, notaGarantizada, ancho = '', activa, onPosible, onGarantizada }: {
  titulo: string; c: ResumenComision; notaGarantizada: string; ancho?: string;
  activa?: 'posible' | 'garantizada'; onPosible?: () => void; onGarantizada?: () => void;
}) {
  return (
    <GrupoTarjetas titulo={titulo} columnas="grid-cols-2" ancho={ancho} tono="oro">
      <Tarjeta que="Posible" ayuda="listaComisionPosible" valor={enPesos(c.posible)}
        nota={`${c.nPosible} ${c.nPosible === 1 ? 'ganada sin pagar' : 'ganadas sin pagar'}${c.porRevisar
          ? ` · ${c.porRevisar} por revisar` : ''}`}
        tono="border-oro/50 bg-oro/[0.06] text-oro" activa={activa === 'posible'} onClick={onPosible} />
      <Tarjeta que="Garantizada" ayuda="listaComisionGarantizada" valor={enPesos(c.garantizada)}
        nota={notaGarantizada} tono="border-verde-fuerte/40 bg-verde/[0.06] text-verde-texto"
        activa={activa === 'garantizada'} onClick={onGarantizada} />
    </GrupoTarjetas>
  );
}
