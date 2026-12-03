/**
 * **El link personal de un socio comercial o de un vendedor** (2026-11-12 el
 * socio; el vendedor desde el 2026-11-24, lo pidió el cliente: *"muy parecido
 * al de los trabajadores, pero enfocado a los datos de venta y condiciones
 * personales en el trato de comisiones… y qué valor tengo que poner a la
 * boleta para cobrar mi comisión"*). Para el vendedor suma su sueldo fijo y
 * su trato completo, arriba, en *Tu trato*.
 * Un estado de cuenta como el del vendedor en *Mi resumen*, sin cuenta en
 * el panel: lo que trajo, la comisión que ganó en el mes, lo que viene y lo
 * que se le pagó. Componente de servidor, sin JavaScript: el mes va en la
 * URL. Las cuentas salen de `resumenDelPeriodo()`, la misma del informe.
 *
 * **Ve solo lo suyo**: sus ventas (las cotizaciones que lo nombran), con el
 * cliente, el neto y su comisión. No ve al vendedor, ni cobros, ni nada de
 * otras ventas.
 */
import type { FichaVendedor, Venta } from '@/lib/vendedores';
import { resumenDelPeriodo, porCobrar, comoDe, finesDeMesEntre, comisionPosibleYGarantizada } from '@/lib/vendedores';
import { cuentaBoleta, montosDeVendedor } from '@/lib/boletas';
import CajaBoleta from '@/components/CajaBoleta';
import type { Boleta } from '@/lib/remuneraciones';
import { rangoDelPeriodo, periodoDelLink } from '@/lib/equipo';
import ElegirPeriodoLink from './Periodo';
import { pagosEnPeriodo, faltaDe, type PagoEquipo } from '@/lib/remuneraciones';
import { enPesos } from '@/lib/ocupacion';
import { enPalabras, mesEnPalabras, rangoEnPalabras, hoy } from '@/lib/fechas';

type VentaConFolio = Venta & { folio: string };

function Azulejo({ que, monto, tono, nota, grande = false }: {
  que: string; monto: number; tono: string; nota?: string; grande?: boolean;
}) {
  return (
    <div className={`min-w-0 rounded-lg border p-3 ${tono}`}>
      <p className={`font-bold leading-none tabular-nums ${grande ? 'text-[34px]' : 'text-[24px]'}`}>{enPesos(monto)}</p>
      <p className="mt-1.5 text-[13px] font-semibold text-hueso/70">{que}</p>
      {nota && <p className="text-[13px] text-hueso/60">{nota}</p>}
    </div>
  );
}

function Pestana({ href, elegida, children }: { href: string; elegida: boolean; children: React.ReactNode }) {
  return (
    <a href={href} aria-current={elegida ? 'page' : undefined}
       className={`tecla flex min-h-[56px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl
                   border-2 px-2 text-center text-[15px] font-bold ${elegida
         ? 'border-oro bg-oro text-tinta' : 'border-hueso/25 bg-panel text-hueso/85 hover:border-oro'}`}>
      {children}
    </a>
  );
}



/**
 * **El trato renglón por renglón** (2026-11-24): la comisión por etapas, el
 * bono, el monto por evento, el sueldo fijo, cuánto cobra con un socio y con
 * qué documento se le paga. Solo lo que su ficha tiene.
 */
function tratoEnLineas(f: FichaVendedor): [string, string][] {
  const pct = (n: number) => `${String(n).replace('.', ',')}%`;
  const etapas = [
    f.comisionPct > 0 ? `${pct(f.comisionPct)} desde ${f.etapa1Desde || 1} ${f.etapa1Desde === 1 ? 'persona' : 'personas'}` : '',
    f.etapa2Pct > 0 ? `${pct(f.etapa2Pct)} desde ${f.etapa2Desde}` : '',
    f.etapa3Pct > 0 ? `${pct(f.etapa3Pct)} desde ${f.etapa3Desde}` : ''
  ].filter(Boolean);
  const socio = f.tipo === 'socio';
  const lineas: [string, string][] = [];
  if (etapas.length) lineas.push(['Comisión', `${etapas.join(', ')}, sobre el ${f.base === 'neto' ? 'neto' : 'total con IVA'} del evento`]);
  if (f.bonoPuntos > 0) lineas.push(['Bono', `${pct(f.bonoPuntos)} más en los productos con bono`]);
  if (f.montoEvento > 0) lineas.push(['Por evento', `${enPesos(f.montoEvento)} por cada evento`]);
  if (!socio && f.sueldoFijo > 0) lineas.push(['Sueldo fijo', `${enPesos(f.sueldoFijo)} al mes`]);
  if (!socio && f.conSocio < 100) lineas.push(['Con un socio', `cobras el ${pct(f.conSocio)} de tu comisión cuando la venta viene por un socio comercial`]);
  if (lineas.length) {
    lineas.push(['Se paga con', f.documento === 'factura'
      ? (f.incluido ? 'factura: lo que ganas ya incluye el IVA' : 'factura, más IVA')
      : f.documento === 'liquidacion'
        ? 'tu liquidación de sueldo: lo que ganas como vendedor va como remuneración imponible'
      : f.documento === 'boleta'
        ? (f.sinRetencion ? 'boleta de honorarios sin retención: la boleta va por lo mismo que ganas' : 'boleta de honorarios: lo que ganas es líquido y la retención va encima, en la boleta')
        : 'sin documento']);
  }
  return lineas;
}

export default function VistaSocio({ socio, ventas, pagos, boletas, enlace, p, v, enPanel = false }: {
  socio: FichaVendedor;
  ventas: VentaConFolio[];
  /** Lo que se le pagó como vendedor o socio: los pagos con concepto Comisión, como en *Vendedores*. */
  pagos: PagoEquipo[];
  /** Las facturas o boletas recibidas, para la caja del documento (2026-11-20). */
  boletas: Boleta[];
  /** La dirección con la consulta (`?p=…`, `?v=viene`): la del link, o la de *Mi panel*. */
  enlace: (q: string) => string;
  p?: string;
  v?: string;
  /**
   * **En *💰 Mis ventas* de *Mi panel*** (2026-12-03): sin el nombre arriba
   * —la banda de la pestaña ya lo dice— y, en el computador, en dos columnas:
   * a la izquierda el trato, el periodo y los números; a la derecha el
   * documento, evento por evento y lo pagado. Los mismos datos con las mismas
   * palabras: cambia el ancho, no la pieza.
   */
  enPanel?: boolean;
}) {
  const ahora = hoy();
  // El mes en curso, o el periodo de la URL: un mes o una semana (2026-11-24).
  const periodo = periodoDelLink(p, ahora);
  const esMes = periodo.length === 7;
  const { desde, hasta } = rangoDelPeriodo(periodo);
  const vista = v === 'viene' ? 'viene' : 'gane';
  const esSocio = socio.tipo === 'socio';
  // El sueldo fijo entra a fin de mes, como en el informe; un socio no tiene.
  const fijo = esSocio ? 0 : socio.sueldoFijo;
  const r = resumenDelPeriodo({ sueldoFijo: fijo }, ventas, desde, hasta);
  const recibidos = pagosEnPeriodo(pagos, socio.nombre, desde, hasta);
  const pagado = recibidos.reduce((s, x) => s + x.monto, 0);
  // **Su documento** (2026-11-20): factura o boleta, con el impuesto incluido
  // o aparte. Lo que falta es contra lo que se le transfiere.
  const comoSeLlama = esMes ? mesEnPalabras(periodo) : rangoEnPalabras([desde, hasta]);
  const documento = cuentaBoleta(montosDeVendedor(r.cuentan, fijo, finesDeMesEntre(desde, hasta)), boletas, socio.nombre,
    desde, hasta, ahora, comoDe(socio));
  const condiciones = tratoEnLineas(socio);
  const falta = faltaDe(documento.delPeriodo.aTransferir, pagado);
  const vienen = porCobrar(ventas).sort((a, b) => a.fechaEvento.localeCompare(b.fechaEvento));
  const comision = comisionPosibleYGarantizada(vienen, r.cuentan);
  const cuenta = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

  // En el computador de *Mi panel*, dos columnas; en el link y en el celular, una.
  const col = enPanel ? 'min-w-0 lg:[&>*:first-child]:mt-0' : '';
  return (
    <section className={enPanel ? 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-6' : 'mx-auto max-w-md'}>
      <div className={col}>
      {!enPanel && (
        <>
          <p className="text-[13px] font-semibold uppercase tracking-widest text-oro">Tu resumen · {esSocio ? 'socio comercial' : 'vendedor'}</p>
          <h1 className="mt-1 text-xl font-bold uppercase tracking-wide">{socio.nombre}</h1>
        </>
      )}
      {/* **Tu trato** (2026-11-24): lo que dice su ficha, renglón por renglón,
          para que la cuenta de abajo se entienda sin preguntar. */}
      {condiciones.length > 0 && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 rounded-2xl border-2 border-hueso/20 bg-panel p-3 text-[15px]">
          {condiciones.map(([que, dice]) => (
            <div key={que} className="contents">
              <dt className="font-semibold text-hueso/70">{que}</dt>
              <dd>{dice}</dd>
            </div>
          ))}
        </dl>
      )}

      <nav className="mt-4 flex gap-2">
        <Pestana href={enlace(periodo === ahora.slice(0, 7) ? '' : `?p=${periodo}`)} elegida={vista === 'gane'}>
          <span aria-hidden>💰</span> Lo que gané
        </Pestana>
        <Pestana href={enlace('?v=viene')} elegida={vista === 'viene'}>
          <span aria-hidden>📅</span> Lo que viene
          {vienen.length > 0 && (
            <span className={`rounded-full px-2 py-0.5 text-[13px] tabular-nums ${vista === 'viene' ? 'bg-tinta/15' : 'bg-oro text-tinta'}`}>
              {vienen.length}
            </span>
          )}
        </Pestana>
      </nav>

      {vista === 'gane' && (
        <>
          {/* El periodo en su marco, la misma pieza de los tres links: el mes
              por defecto, y *Semana* para bajar (2026-11-24). */}
          <ElegirPeriodoLink periodo={periodo} ahora={ahora} enlace={enlace} />

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <Azulejo grande que="Lo que ganaste" monto={r.total} tono="border-oro/30 bg-oro/[0.06] text-oro"
                nota={cuenta(r.cuentan.length, 'evento pagado', 'eventos pagados')
                  + (r.sueldoFijo > 0 ? ` + sueldo fijo ${enPesos(r.sueldoFijo)}` : '')} />
            </div>
            <Azulejo que="Te pagamos" monto={pagado} tono="border-verde/40 bg-verde/[0.06] text-verde-texto"
              nota={recibidos.length ? cuenta(recibidos.length, 'pago', 'pagos') : undefined} />
            <Azulejo que="Falta" monto={falta} tono={falta > 0 ? 'border-ambar/40 bg-ambar/[0.06] text-ambar-texto' : 'border-hueso/20 bg-panel text-hueso/85'} />
          </div>

          {/* **💰 Tu comisión, posible y garantizada** (2026-11-26, lo pidió el
              cliente: *"esta estadística sirve también para pestaña vendedores y
              mi resumen en el link personal"*). Lo mismo de Cotizaciones →
              *Lista* y de *Vendedores* (`comisionPosibleYGarantizada()`), con
              los azulejos de esta página: el link no lleva JavaScript, así que
              no usa `GrupoComision` (su `?` lo necesita). Posible: lo que viene;
              garantizada: lo pagado y revisado en el periodo. */}
          <section aria-label="Tu comisión" className="mt-4 rounded-xl border-2 border-hueso/25 bg-hueso/[0.03] p-1.5 pt-1">
            <p className="mb-1 px-1 text-[13px] font-semibold uppercase tracking-wider text-hueso/60">💰 Tu comisión</p>
            <div className="grid grid-cols-2 gap-2">
              <Azulejo que="Posible" monto={comision.posible} tono="border-oro/50 bg-oro/[0.06] text-oro"
                nota={cuenta(comision.nPosible, 'ganada sin pagar', 'ganadas sin pagar')
                  + (comision.porRevisar ? ` · ${comision.porRevisar} por revisar` : '')} />
              <Azulejo que="Garantizada" monto={comision.garantizada} tono="border-verde-fuerte/40 bg-verde/[0.06] text-verde-texto"
                nota={`${cuenta(comision.nGarantizada, 'pagada', 'pagadas')} ${esMes ? 'este mes' : 'esta semana'}`} />
            </div>
          </section>

        </>
      )}
      </div>

      <div className={col}>
      {vista === 'viene' ? (
        vienen.length === 0 ? (
          <p className="mt-6 rounded-2xl border-2 border-hueso/20 bg-panel p-4 text-[15px] text-hueso/80">
            No hay eventos tuyos esperando pago. Cuando un cliente que trajiste confirme, aparece acá{enPanel ? '' : ' —este mismo link sigue sirviendo—'}.
          </p>
        ) : (
          <>
            <p className="mt-5 text-[15px] text-hueso/80">Eventos confirmados que el cliente todavía no termina de pagar, o que pagaron y falta revisar. Tu comisión llega cuando pague todo y se revise.</p>
            <ul className="mt-3 space-y-3">
              {vienen.map((x) => (
                <li key={x.id} className="rounded-2xl border-2 border-ambar-fuerte/50 bg-panel p-4 text-[15px]">
                  <p className="text-[17px] font-bold">{x.cliente}</p>
                  <p className="text-hueso/80 first-letter:uppercase">{enPalabras(x.fechaEvento)} · {cuenta(x.personas, 'persona', 'personas')}</p>
                  {x.porRevisar && <p className="mt-1 text-[14px] font-semibold text-ambar-texto">Pagó todo · esperando revisión</p>}
                  <p className="mt-1">Comisión que viene: <b className="text-ambar-texto">{enPesos(x.comision)}</b></p>
                  {x.detalle && <p className="text-[13px] text-hueso/70">{x.detalle}</p>}
                </li>
              ))}
            </ul>
          </>
        )
      ) : (
        <>
          {/* La caja del documento, solo con boleta o factura (2026-12-03): con
              liquidación no hay documento que mandar. */}
          {documento.total > 0 && socio.documento !== 'liquidacion' && (
            <div className="mt-5">
              <CajaBoleta tu cuenta={documento}
                titulo={`${socio.documento === 'factura' ? 'Tu factura' : 'Tu boleta'} ${esMes ? 'de' : 'del'} ${comoSeLlama}`} />
            </div>
          )}

          <h3 className="mt-7 mb-2 flex min-h-[36px] items-center rounded-xl px-3 text-[14px] font-extrabold uppercase tracking-wide text-tinta bg-rosa">Evento por evento</h3>
          <p className="text-[13px] text-hueso/65">Cuentan en el {esMes ? 'mes' : 'periodo'} en que el cliente terminó de pagar y se revisó.</p>
          {r.cuentan.length === 0 ? (
            <p className="mt-2 text-[15px] text-hueso/70">Ninguno en {esMes ? 'este mes' : 'esta semana'}.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {(r.cuentan as VentaConFolio[]).map((x) => (
                <li key={x.id} className="rounded-xl border-2 border-verde-fuerte/40 bg-panel p-3 text-[15px]">
                  <p className="font-bold">{x.cliente}</p>
                  <p className="text-hueso/80 first-letter:uppercase">{enPalabras(x.fechaEvento)} · {cuenta(x.personas, 'persona', 'personas')}</p>
                  <p className="mt-1">Comisión: <b className="text-oro">{enPesos(x.comision)}</b></p>
                  {x.detalle && <p className="text-[13px] text-hueso/70">{x.detalle}</p>}
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-7 mb-2 flex min-h-[36px] items-center rounded-xl px-3 text-[14px] font-extrabold uppercase tracking-wide text-tinta bg-verde">Lo que te pagamos</h3>
          {recibidos.length === 0 ? (
            <p className="mt-2 text-[15px] text-hueso/70">Nada registrado en {esMes ? 'este mes' : 'esta semana'}.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {recibidos.map((x) => (
                <li key={x.id} className="rounded-xl border-2 border-verde/30 bg-panel p-3 text-[15px]">
                  <b>{enPesos(x.monto)}</b> el {enPalabras(x.fecha)}{x.nota ? ` · ${x.nota}` : ''}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      </div>
    </section>
  );
}
