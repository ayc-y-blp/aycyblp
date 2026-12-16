/**
 * **Las pastillas de lo cotizado, iguales en todo el panel** (2026-11-13, lo
 * pidió el cliente: en la tarjeta de Cotizaciones *candidato* y *ganada*
 * eran pastillas y las personas posibles un texto suelto debajo —*"no
 * cambiar entre medio de nuevo el estilo por realmente el mismo tipo de
 * información"*—).
 *
 * El mismo dato iba de tres formas: en la portada una pastilla cuadrada con
 * un punto que decía *presupuesto*, en Cotizaciones un texto rosado y en
 * Turnos otra línea de texto. Ahora es esta, en las tres.
 *
 * **La forma dice qué tan firme es**, no solo el color (regla PlayStation):
 * - *posible* —un candidato, lo cotizado—: solo el borde.
 * - *hecho* —una ganada—: el borde y un relleno suave.
 * - *alerta* —esperando respuesta—: borde grueso.
 * - *propio* —tus candidatos y borradores sin mandar—: borde cortado.
 *   En Reservas, `PastillaSinMandar`: el borrador así y el candidato en celeste.
 *
 * **La pastilla rosada cuenta solo lo mandado** (2026-11-13): un candidato
 * o un borrador no es gente posible todavía. Ver `CotizacionesVista`.
 */
import type { ReactNode } from 'react';
import { textoContacto } from '@/lib/agenda';
import { haceCuanto } from '@/lib/envio';
import { esFecha } from '@/lib/fechas';

const BASE = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] font-semibold';

export const PASTILLA = {
  /** Un candidato: alguien preguntó. */
  candidato: `${BASE} border border-cielo/60 text-cielo-texto`,
  /** Lo cotizado y la gente posible: rosado, *todavía no se sabe*. */
  cotizado: `${BASE} border border-rosa/60 text-rosa-texto`,
  /** Una ganada: ya es reserva. */
  ganada: `${BASE} border border-verde-fuerte bg-verde/15 text-verde-texto`,
  /** Pidió el día exclusivo (2026-12-16): el morado del día exclusivo (`PuntoDia`). */
  exclusivo: `${BASE} border border-morado-fuerte bg-morado-fuerte/10 text-morado-texto`,
  /** Algo que espera a alguien. */
  alerta: `${BASE} border-2 border-ambar-fuerte text-ambar-texto`,
  /**
   * Lo propio y todavía sin mandar —candidatos y borradores de esta cuenta—:
   * borde cortado y sin color, porque no es gente que venga sino algo que
   * hacer (2026-11-13). Solo lo ve quien lo creó.
   */
  propio: `${BASE} border border-dashed border-hueso/50 text-hueso/80`,
  /**
   * **Lo de la propia sección en un calendario, en su tono** (2026-11-13, lo
   * pidió el cliente: en Extras *"los 40 mil… no deberían ser texto libre,
   * sino también como un botón, como en el otro calendario"*). Las
   * actividades de Extras en añil y el equipo de Turnos en dorado, con el
   * mismo borde que lo cotizado: es un dato del día, no algo hecho.
   */
  extras: `${BASE} border border-anil-fuerte/60 text-anil-texto`,
  /**
   * **La gente que reservó ese día, en un calendario** (2026-12-02): en Turnos
   * y Extras iba como texto suelto al lado de pastillas; ahora pesa lo mismo
   * que lo demás de la celda. Sin color propio: el de la celda dice el estado.
   */
  reservas: `${BASE} border border-hueso/40 text-hueso`,
  equipo: `${BASE} border border-oro/60 text-oro`,
  /**
   * **Lo que le falta a una ficha para poder pagarle**: *falta su cuenta*,
   * *falta su factura* (2026-11-21, lo pidió el cliente: en el Informe el
   * aviso *"se transformó en un diseño casi botón, mientras que en vendedores
   * es aún como solo vista aviso… debería estar en ambas vistas iguales y en
   * ambas vistas como el vendedor"*). **Es un aviso, no algo que se aprieta**:
   * borde fino, sin relleno y en minúscula, al lado del detalle de la
   * persona. La misma en Informe, Vendedores, Equipo y Extras.
   */
  falta: `${BASE} border border-ambar/50 text-ambar-texto`,
  /**
   * **El día que quedó en volver a contactarlo** (2026-11-25, lo pidió el
   * cliente: *"tiene que llegar una notificación de recontacto en varios
   * lugares"*). **Ámbar hasta el día del recontacto y rojo desde ese día**
   * (lo pidió el cliente el mismo día: *"misma forma pero en amarilla hasta
   * el día del recontacto, en rojo a partir del día de recontacto
   * agendado"*): la misma forma, con borde grueso, y la frase dice cuándo
   * (*Contactar el mié 2 dic · Contactar hoy · atrasado 2 días*). Ver
   * `PastillaContacto`.
   */
  contactoToca: `${BASE} border-2 border-rojo-fuerte text-rojo-texto`,
  contactoViene: `${BASE} border-2 border-ambar-fuerte text-ambar-texto`,
  /**
   * **🆕 Nueva del sitio** (2026-11-25, lo pidió el cliente: *"necesito que
   * estos se destacan… NUEVOS para que al tiro pueden empezar el
   * seguimiento"*): rosada como la ventana del sitio, con relleno y borde
   * grueso, porque es lo primero que hay que hacer. Ver `PastillaNueva`.
   */
  nueva: `${BASE} border-2 border-rosa-fuerte bg-rosa/15 text-rosa-texto`
} as const;

export function Pastilla({ tipo, children, title, className = '' }: {
  tipo: keyof typeof PASTILLA; children: ReactNode; title?: string;
  /** Para una celda angosta: que pueda cortar la línea en vez de salirse. */
  className?: string;
}) {
  return <span className={`${PASTILLA[tipo]} ${className}`} title={title}>{children}</span>;
}

/**
 * *1 cotización · 18 posibles*: lo cotizado de un día y la gente que podría
 * venir, en una sola pastilla rosada. `corta` deja solo la gente —o, sin
 * gente, cuántas cotizaciones— para una celda angosta como la de Turnos.
 */
export function PastillaCotizado({ cotizaciones = 0, posibles = 0, corta = false, abierta, onAbrir }: {
  cotizaciones?: number; posibles?: number; corta?: boolean;
  /**
   * **Se aprieta y abre las cotizaciones de ese día** (2026-12-01, lo pidió el
   * cliente: *"todos deberían poder apretar el botón una cotización
   * pendiente"*): con `onAbrir` es un botón —la pastilla de siempre con ▾ y un
   * área de 36px—; sin él, el aviso de antes. Ver `CotizadoDelDia`.
   */
  abierta?: boolean; onAbrir?: () => void;
}) {
  if (!cotizaciones && !posibles) return null;
  const cuantas = cotizaciones > 0 && `${cotizaciones} cotizaci${cotizaciones === 1 ? 'ón' : 'ones'}`;
  const gente = posibles > 0 && <><b className="font-bold tabular-nums">{posibles}</b> posibles</>;
  const texto = corta ? (gente || cuantas) : <>{cuantas}{cuantas && gente && ' · '}{gente}</>;
  if (onAbrir) {
    return (
      <button type="button" onClick={onAbrir} aria-expanded={!!abierta}
        title="Ver las cotizaciones de este día y quién las gestiona"
        className="tecla -my-1.5 inline-flex min-h-[36px] items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-rosa">
        <span className={`${PASTILLA.cotizado} ${abierta ? 'bg-rosa/15' : 'hover:bg-rosa/10'}`}>
          {texto} <span aria-hidden className="ml-1 text-[13px]">{abierta ? '▴' : '▾'}</span>
        </span>
      </button>
    );
  }
  return (
    <span className={PASTILLA.cotizado} title="Gente que podría venir si se confirma: todavía no ocupa cupo">
      {texto}
    </span>
  );
}

/**
 * **✎ N borradores · ○ N candidatos**, lo que sigue sin mandar (2026-12-07,
 * en el calendario de Reservas; lo pidió el cliente: *"deberían ver en
 * reservas también los días con borradores, candidatos"*, y eligió *una
 * pastilla por estado*). El borrador va con el borde cortado de lo propio
 * (`propio`, como *✎ N tuyas sin mandar* de Cotizaciones) y el candidato con
 * el borde celeste de `candidato`: los dos sin relleno, porque no son gente
 * posible todavía. Con `onAbrir` se aprietan y abren la lista del día, igual
 * que `PastillaCotizado`.
 */
export function PastillaSinMandar({ que, n, tuyas = false, abierta, onAbrir, sinNumero = false }: {
  que: 'borrador' | 'candidato'; n: number;
  /** Solo la palabra (*✎ borrador*), para el estado de una fila de la lista. */
  sinNumero?: boolean;
  /** El vendedor ve solo lo suyo: el `title` lo dice. */
  tuyas?: boolean;
  abierta?: boolean; onAbrir?: () => void;
}) {
  if (!n) return null;
  const clase = que === 'borrador' ? PASTILLA.propio : PASTILLA.candidato;
  const icono = que === 'borrador' ? '✎' : '○';
  const palabra = que === 'borrador' ? (n === 1 ? 'borrador' : 'borradores') : (n === 1 ? 'candidato' : 'candidatos');
  const texto = sinNumero ? <><span aria-hidden>{icono}</span> {palabra}</>
    : <><span aria-hidden>{icono}</span> <b className="font-bold tabular-nums">{n}</b> {palabra}</>;
  const title = `${n === 1 ? 'Un' : n} ${palabra} sin mandar${tuyas ? ', tuyos' : ''}: no cuenta${n === 1 ? '' : 'n'} como gente posible`;
  if (onAbrir) {
    return (
      <button type="button" onClick={onAbrir} aria-expanded={!!abierta} title={`${title}. Ver las cotizaciones de este día`}
        className="tecla -my-1.5 inline-flex min-h-[36px] items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-oro">
        <span className={`${clase} ${abierta ? 'bg-hueso/10' : 'hover:bg-hueso/5'}`}>
          {texto} <span aria-hidden className="ml-1 text-[13px]">{abierta ? '▴' : '▾'}</span>
        </span>
      </button>
    );
  }
  return <span className={clase} title={title}>{texto}</span>;
}

/**
 * **📞 El próximo contacto elegido** (2026-11-25): la misma pastilla en la
 * primera fila de cada cotización de la lista, en la ficha del cliente y en
 * su tarjeta cerrada. Ámbar hasta el día, rojo desde el día.
 * Sin día (`''`), nada.
 */
export function PastillaContacto({ fecha, hoy, className = '' }: { fecha: string; hoy: string; className?: string }) {
  if (!esFecha(fecha) || !esFecha(hoy)) return null;
  const { texto, cuando } = textoContacto(fecha, hoy);
  const tipo = cuando === 'proximo' ? 'contactoViene' : 'contactoToca';
  return (
    <Pastilla tipo={tipo} className={className} title="El día que quedaste en volver a contactarlo: se cambia al anotar">
      <span aria-hidden>📞</span>{texto}
    </Pastilla>
  );
}

/**
 * **🆕 Nueva · Gran Premio · hace 2 h** (2026-11-25): una cotización del sitio
 * que nadie ha empezado a seguir (`esNuevaDelSitio()`). La misma en Clientes
 * y en el bloque *🆕 Nuevas del sitio* de Cotizaciones.
 */
export function PastillaNueva({ promo, creado, ahora, className = '' }: {
  promo: string; creado: string; ahora: string; className?: string;
}) {
  // *hace 4 h* no se parte en dos renglones: sus espacios no cortan.
  const hace = (creado && ahora ? haceCuanto(creado, ahora) : '').replace(/ /g, '\u00a0');
  return (
    <Pastilla tipo="nueva" className={`max-w-full !whitespace-normal ${className}`} title="Llegó por el cotizador del sitio y todavía no tiene un contacto anotado">
      <span aria-hidden>🆕</span>Nueva{promo ? ` · ${promo}` : ''}{hace ? ` · ${hace}` : ''}
    </Pastilla>
  );
}
