/**
 * La página del trabajador: sus turnos y **su plata**, con filtro por semana
 * o por mes.
 *
 * Entra con un link personal, sin contraseña ni correo. Se eligió sobre una
 * clave compartida de solo lectura por una razón concreta: con una clave
 * compartida cualquier trabajador vería lo que gana y lo que le descontaron
 * a todos los demás.
 *
 * **Es un componente de servidor y lee la planilla directamente, sin pasar
 * por una ruta de API.** Así no existe ningún endpoint nuevo que alguien
 * pueda llamar con un token prestado para sacar datos en bruto: lo único que
 * sale de acá es el HTML ya recortado de una persona.
 *
 * ## Para qué es esta página (2026-11-03)
 *
 * Lo dijo el cliente, y cambió el orden de todo: *"la idea de crear link
 * personal tiene que ser que cada trabajador ve de forma fácil el resumen de
 * lo que ganó, que pueda filtrar por cada semana, mensual… eso es su
 * herramienta para controlar: oye, se ingresó todo el dato correcto de
 * cuándo trabajé, cuánta propina gané y qué me han pagado a la cuenta"*.
 *
 * O sea que esto no es una agenda con un apéndice de montos: es **un estado
 * de cuenta**, y los turnos que vienen son el apéndice. Hasta ese día era al
 * revés y en la práctica la plata no se veía — y había un caso en que
 * directamente no existía: el bloque se dibujaba solo si había días con
 * asistencia marcada, así que a quien nadie le hubiera cerrado sus días la
 * página le salía **sin una sola cifra y sin nada que explicara por qué**.
 *
 * Las tres preguntas que vino a contestar, y dónde:
 *
 * | Pregunta | Dónde se contesta |
 * |---|---|
 * | ¿Cuándo trabajé, y quedó bien anotado? | el día por día, **con los días sin marcar a la vista** |
 * | ¿Cuánta propina gané? | su azulejo, y su línea en cada día |
 * | ¿Qué me pagaron a la cuenta? | el bloque de pagos, con lo que falta |
 *
 * **Los días sin marcar se muestran**, y es parte del punto: la página
 * sirve para controlar que el dato esté bien, y un sábado que nadie cerró es
 * justamente lo que hay que poder ver para ir a reclamarlo. Antes se
 * filtraban y desaparecían.
 *
 * ## Dos pestañas, y semanas con nombre (2026-11-04)
 *
 * Arriba, **💰 Lo que gané** y **📅 Lo que viene** (`?v=viene`), como dos
 * botones grandes: son las dos preguntas con que se abre este link. En lo
 * ganado, la semana elegida va en grande con su etiqueta —*Semana pasada*,
 * *En curso*, *Próxima semana*— y **flechas a los lados, sin tope**; debajo,
 * la escalera de semanas, cada una diciendo si tuvo actividad. Lo que viene
 * son los turnos asignados en tarjetas grandes, con cuánta gente y cuántas
 * reservas hay, y el pronóstico del día.
 *
 * ## El filtro no usa una línea de JavaScript
 *
 * El periodo viaja en la URL (`?p=2026-11-10` una semana, `?p=2026-11` un
 * mes) y las flechas, las filas y las pastillas son enlaces. Es un componente de servidor, así que no
 * hacía falta nada más — misma idea que el selector de idiomas del sitio
 * público, que es un `<details>`.
 *
 * **No muestra reservas, ni nombres de clientes, ni a los demás
 * trabajadores, ni las actividades extras.** Los totales por menú son cuánto
 * hay que cocinar; quién lo pidió y cuánto pagó no es dato de un turno.
 */
import { enEmpresaDeLaPagina } from '@/lib/empresaPagina';
import { leerTrabajadores, leerTurnos, leerAjustesSueltos, leerFechas, leerConfig, leerReservas,
         leerMenus, leerPagosEquipo, leerColaboradores, leerExtras, leerVendedores, leerBoletas,
         leerPresupuestos, leerLineasPresupuesto, leerCobros, leerClientes, leerUsuarios, leerTareas,
         leerCierres } from '@/lib/datos';
import { HOJA_CIERRES, cerradoEn } from '@/lib/cierres';
import MarcaDia from '@/components/MarcaDia';
import { HOJA_TAREAS } from '@/lib/tareas';
import LibretaDelLink from './Libreta';
import DatosDelLink from './DatosPropios';
import { datosDe as datosPropiosDe } from '@/lib/datosPropios';
import { AvisoOjo } from '@/components/OjoCondiciones';
import { cambiosPorReserva, diasDelAviso, ojoDeLosDias, paraElPuesto, type OjoDeReserva } from '@/lib/textoCambiado';
import { colaboradorPorToken } from '@/lib/extras';
import VistaColaborador from './Colaborador';
import VistaSocio from './Socio';
import { HOJA_VENDEDORES, fichaPorToken, ventasDe } from '@/lib/vendedores';
import { HOJA_USUARIOS } from '@/lib/usuarios';
import { HOJA_PRESUPUESTOS, HOJA_LINEAS, folioDe } from '@/lib/presupuestos';
import { HOJA_COBROS } from '@/lib/cobros';
import { HOJA_CLIENTES } from '@/lib/clientes';
import { conCliente } from '@/lib/cotizar';
import { conLecturas } from '@/lib/sheets';
import { HOJA_TRABAJADORES, HOJA_TURNOS, HOJA_AJUSTES_SUELTOS, comoTurno } from '@/lib/equipo';
import { HOJA_FECHAS, HOJA_RESERVAS } from '@/lib/columnas';
import { HOJA_CONFIG } from '@/lib/config';
import { HOJA_MENUS } from '@/lib/menus';
import { HOJA_PAGOS, HOJA_BOLETAS, CONCEPTO } from '@/lib/remuneraciones';
import { cuentaBoleta, montosDeTurnos } from '@/lib/boletas';
import CajaBoleta from '@/components/CajaBoleta';
import { HOJA_COLABORADORES, HOJA_ACTIVIDADES } from '@/lib/extras';
import { menusDe } from '@/lib/shopify';
import { trabajadorPorToken, turnosDe, pagoDe, esContratado, esPreparacion,
         totalAjustes, informeDelPeriodo, sumarSueldosDeContrato, rangoDelPeriodo, periodoDelLink, semanaParaElMes,
         VINO, etiquetaSemana, escaleraDeSemanas,
         type Turno } from '@/lib/equipo';
import ElegirPeriodoLink, { EtiquetaSemana } from './Periodo';
import { pagosEnPeriodo, pagosQueNoCaben, aTransferirDe, faltaDe,
         estadoDePago } from '@/lib/remuneraciones';
import { enPesos, ocupaLugar } from '@/lib/ocupacion';
import { enPalabras, mesEnPalabras, rangoEnPalabras, hoy, diaSemana, semanaDe,
         sumarDias, type Fecha } from '@/lib/fechas';
import { climaDe, urlPronostico, IDENTIFICACION, iconoDe, FUENTE,
         type Clima } from '@/lib/clima';
import { estaCerrado, normalizar } from '@/lib/columnas';
import { vistaPrevia } from '@/lib/vistaPrevia';
import type { Metadata } from 'next';
import AvisosDelLink from './AvisosDelLink';

/**
 * El título al llegar el link: ver `lib/vistaPrevia.ts`. **Y su manifiesto**
 * (2026-12-18): instalado como app, el ícono abre este link
 * (`manifest.webmanifest/route.ts`).
 */
export function generateMetadata({ params }: { params: { token: string } }): Metadata {
  return {
    ...vistaPrevia('Tu resumen', 'Tus días, lo que ganaste y lo que ya se te pagó.'),
    manifest: `/mi/${encodeURIComponent(decodeURIComponent(params.token))}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: 'Mi resumen', statusBarStyle: 'default' }
  };
}

export const dynamic = 'force-dynamic';

/** Desde cuándo mirar para tener "todos sus turnos". */
const SIEMPRE = '0000-01-01';

/**
 * Una línea del desglose: qué es a la izquierda, cuánto a la derecha.
 *
 * **Va al nivel del módulo y no dentro de la página**, que es la regla del
 * proyecto: un componente declarado adentro de otro es un tipo nuevo en cada
 * dibujado, y React lo desmonta y lo vuelve a montar.
 *
 * `conSigno` pone el **−** o el **+** adelante —`−$5.000`, no `$-5.000`—,
 * que es la convención del panel: el signo pegado al peso se lee como un
 * error de tipeo justo donde importa saber si se suma o se resta.
 */
function Linea({ que, monto, conSigno = false, fuerte = false, nota }: {
  que: string;
  monto: number;
  conSigno?: boolean;
  fuerte?: boolean;
  /** Para decir por qué una línea vale cero, en vez de dejar el cero solo. */
  nota?: string;
}) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${
      fuerte ? 'mt-1.5 border-t border-hueso/15 pt-1.5' : ''}`}>
      <dt className={fuerte ? 'font-semibold text-hueso/85' : 'text-hueso/70'}>
        {que}
        {nota && <span className="text-hueso/60"> · {nota}</span>}
      </dt>
      <dd className={`shrink-0 tabular-nums ${fuerte
        ? 'text-base font-bold text-oro'
        : monto < 0 ? 'text-rojo-texto' : 'text-hueso/85'}`}>
        {conSigno && (monto < 0 ? '−' : '+')}
        {enPesos(Math.abs(monto))}
      </dd>
    </div>
  );
}

/**
 * Un azulejo: número grande arriba, qué es debajo.
 *
 * **La misma forma para las dos filas**, igual que en la página del día del
 * panel, y por el mismo motivo: son los números por los que se abre esta
 * página, y repetir la forma es lo que los deja leerse sin aprender dos
 * diseños. El número va grande porque es lo que se mira primero —regla
 * PlayStation— y no un dato de 12px al costado de una palabra.
 */
function Azulejo({ que, monto, color = 'oro', nota, grande = false }: {
  que: string;
  monto: number;
  color?: 'oro' | 'verde' | 'ambar' | 'hueso';
  nota?: string;
  /** El dato principal, que se lee de lejos. Uno por pantalla. */
  grande?: boolean;
}) {
  const tono = {
    oro: 'border-oro/30 bg-oro/[0.06] text-oro',
    verde: 'border-verde/40 bg-verde/[0.06] text-verde-texto',
    ambar: 'border-ambar/40 bg-ambar/[0.06] text-ambar-texto',
    hueso: 'border-hueso/20 bg-panel text-hueso/85'
  }[color];
  return (
    <div className={`min-w-0 rounded-lg border p-3 ${tono}`}>
      <p className={`font-bold leading-none tabular-nums ${
        grande ? 'text-[34px]' : 'text-[24px]'}`}>{monto < 0 ? '−' : ''}{enPesos(Math.abs(monto))}</p>
      <p className="mt-1.5 text-[13px] font-semibold text-hueso/70">{que}</p>
      {nota && <p className="text-[13px] text-hueso/60">{nota}</p>}
    </div>
  );
}

/**
 * El pronóstico de un día, para quien va a trabajar: si hay que venir con
 * bloqueador o con parka. Lo pide el servidor a MET Norway, igual que el
 * panel, y se guarda una hora. **Si MET no responde, la página sale igual**,
 * sin el ícono: nada de esto depende del tiempo.
 */
async function pronostico(): Promise<Clima[]> {
  try {
    const r = await fetch(urlPronostico(), {
      headers: { 'User-Agent': IDENTIFICACION },
      next: { revalidate: 60 * 60 }
    });
    return r.ok ? climaDe(await r.json()) : [];
  } catch { return []; }
}


/** Lo que la tarjeta de un turno que viene necesita saber de su día. */
interface DatosDelTurno {
  fecha: Fecha;
  puesto: string;
  apertura: string;
  personas: number;
  reservas: number;
  preparando: boolean;
  menus: { menu: string; cantidad: number }[];
  notas: string;
  clima?: Clima;
  esHoy: boolean;
}

/**
 * **Un turno que viene, como tarjeta grande** (2026-11-04, lo pidió el
 * cliente: *"ayuda al trabajador a identificar: ok, eso es lo que se me
 * viene"*). Lo que se mira de lejos va grande —el día, el puesto, el sol—
 * y lo que se lee de cerca va debajo: a qué hora, cuánta gente, qué se
 * prepara.
 *
 * **Cuánta gente y cuántas reservas, y nada más de ellas**: ni nombres ni
 * montos. Es cuánto trabajo viene, no de quién.
 */
function TarjetaTurno({ d }: { d: DatosDelTurno }) {
  const cielo = d.clima ? iconoDe(d.clima.simbolo) : null;
  return (
    <li className={`rounded-2xl border-2 bg-panel p-4 ${
      d.esHoy ? 'border-oro shadow-lg' : 'border-hueso/20'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {d.esHoy && (
            <span className="mb-1 inline-block rounded-full bg-oro px-2.5 py-0.5
                             text-[13px] font-bold text-tinta">Hoy</span>
          )}
          <p className="text-lg font-bold leading-tight first-letter:uppercase">
            {enPalabras(d.fecha)}
          </p>
          <p className="mt-1.5 inline-block rounded-lg border-2 border-oro/60 bg-oro/10
                        px-2.5 py-1 text-[15px] font-bold text-oro">
            {d.puesto || 'Sin puesto definido'}
          </p>
        </div>
        {cielo && d.clima && (
          <div title={`Pronóstico de ${FUENTE.texto}`}
               className="flex shrink-0 flex-col items-center rounded-xl border-2
                          border-hueso/15 px-3 py-2 text-center">
            <span aria-hidden className="text-[30px] leading-none">{cielo.icono}</span>
            {d.clima.max !== null && (
              <span className="mt-1 text-[17px] font-bold tabular-nums">
                {Math.round(d.clima.max)}°
              </span>
            )}
            <span className="text-[13px] text-hueso/70">{cielo.texto}</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-[14px]">
        <span className="rounded-lg border border-hueso/20 px-2.5 py-1">
          🕐 Desde las <strong>{d.apertura}</strong>
        </span>
        {d.preparando ? (
          <span className="rounded-lg border border-oro/50 bg-oro/10 px-2.5 py-1 text-oro">
            🔧 Día de preparación, no abre al público
          </span>
        ) : (
          <span className="rounded-lg border border-hueso/20 px-2.5 py-1">
            👥 <strong className="tabular-nums">{d.personas}</strong>{' '}
            {d.personas === 1 ? 'persona' : 'personas'}
            <span className="text-hueso/60"> · {d.reservas}{' '}
              {d.reservas === 1 ? 'reserva' : 'reservas'}</span>
          </span>
        )}
      </div>

      {d.menus.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {d.menus.map(({ menu, cantidad }) => (
            <li key={menu}
                className="rounded border border-hueso/15 px-2 py-1 text-[13px]">
              <strong className="tabular-nums text-oro">{cantidad}</strong>
              <span className="text-hueso/60"> × </span>
              <span className="text-hueso/80">{menu}</span>
            </li>
          ))}
        </ul>
      )}
      {d.notas && <p className="mt-2 text-[13px] text-hueso/70">{d.notas}</p>}
    </li>
  );
}

/**
 * Las dos pestañas de arriba: **lo que gané** y **lo que viene**. Son las dos
 * preguntas con que se abre este link, y por eso van como dos botones
 * grandes y no como un enlace al pie. La elegida va rellena de dorado.
 */
function Pestana({ href, elegida, children }: {
  href: string; elegida: boolean; children: React.ReactNode;
}) {
  return (
    <a href={href} aria-current={elegida ? 'page' : undefined}
       className={`tecla flex min-h-[56px] flex-1 items-center justify-center gap-1.5
                   whitespace-nowrap rounded-xl border-2 px-2 text-center text-[15px] font-bold ${
         elegida ? 'border-oro bg-oro text-tinta'
                 : 'border-hueso/25 bg-panel text-hueso/85 hover:border-oro'}`}>
      {children}
    </a>
  );
}


async function PaginaDeLaEmpresa({ params, searchParams }: {
  params: { token: string };
  searchParams: { p?: string; v?: string; libreta?: string; datos?: string };
}) {
  // **Todo en una tanda** (2026-11-12): eran siete consultas a Google por
  // visita, una por pestaña; ahora es una sola, con los extras incluidos.
  const [gente, turnos, fechas, cfg, reservas, catalogo, pagos, clima, colaboradores, extras, fichasV, boletas, sueltos, libreta,
    cotizacionesDia, lineasDia, cierres] = await conLecturas(
    [HOJA_TRABAJADORES, HOJA_TURNOS, HOJA_FECHAS, HOJA_CONFIG, HOJA_RESERVAS, HOJA_MENUS, HOJA_PAGOS,
     HOJA_COLABORADORES, HOJA_ACTIVIDADES, HOJA_VENDEDORES, HOJA_BOLETAS, HOJA_AJUSTES_SUELTOS, HOJA_TAREAS,
     HOJA_PRESUPUESTOS, HOJA_LINEAS, HOJA_CIERRES],
    async () => Promise.all([
    leerTrabajadores(), leerTurnos(),
    // Igual que las reservas: la hora de apertura y las notas del día son un
    // extra. `leerFechas()` no atrapa sus errores —las pantallas del panel
    // quieren verlos— así que se atrapan acá.
    leerFechas().catch(() => []), leerConfig(),
    // Cuánta gente se espera es un extra: si no se puede leer, la página
    // igual tiene que decirle a la persona qué día y en qué puesto trabaja.
    // Sin esto, una falla al leer las reservas le devolvía un error 500.
    leerReservas().catch(() => []),
    // El catálogo solo sirve para escribir bien los nombres de los menús.
    // Si no se puede leer, los totales salen igual con el nombre crudo.
    leerMenus().catch(() => []),
    // Y si no se pueden leer los pagos, lo peor que pasa es que se vea todo
    // sin pagar — que es exactamente lo que se ve cuando nadie ha pagado.
    leerPagosEquipo().catch(() => []),
    pronostico(),
    // **El link de un colaborador extra** (2026-11-12): si el token no es de
    // un trabajador, se busca en las fichas de las actividades extras.
    leerColaboradores().catch(() => []),
    leerExtras().catch(() => []),
    // **El link de un socio comercial** (2026-11-12): su ficha viaja en la
    // misma tanda; sus ventas, en una segunda, solo si el token es suyo.
    leerVendedores().catch(() => []),
    // **La boleta** (2026-11-20): si llegó se ve en la caja de la boleta.
    // Sin poder leerlas, la caja dice cuánto boletear igual.
    leerBoletas().catch(() => []),
    // **Los ajustes fuera de turno** (2026-11-21): un adelanto pedido un día
    // que no trabajó. Sin poder leerlos, la página sale igual.
    leerAjustesSueltos().catch(() => []),
    // La libreta (2026-12-02, etapa 3): lo que le mandaron. Es un extra: si no se puede leer, la página sale igual.
    leerTareas().catch(() => []),
    // **⚠ Ojo: condiciones especiales** (2026-12-04): lo que una cotización
    // ganada cambió de un producto, para el puesto de hoy o de mañana. En la
    // misma tanda (ninguna lectura más); si no se puede leer, no hay aviso.
    leerPresupuestos().catch(() => []), leerLineasPresupuesto().catch(() => []),
    // **Los días cerrados** (2026-12-07): lo de un día que nadie cerró va
    // aparte, por confirmar. Sin poder leerlos, todo se ve por cerrar: nunca
    // se le promete como confirmado algo que no se sabe.
    leerCierres().catch(() => [])
  ]))();
  const cerrado = cerradoEn(cierres);

  // La lista vacía no es "tu link no sirve": no existe el caso de un token
  // válido con la lista en cero. Es la planilla que no respondió, y decirle
  // a la persona que su link está malo la manda a pedir uno nuevo que
  // tampoco va a funcionar.
  if (gente.length === 0 && colaboradores.length === 0 && fichasV.length === 0) {
    return (
      <section className="mx-auto max-w-md text-center">
        <h1 className="text-lg font-bold uppercase tracking-wide">No se pudo cargar</h1>
        <p className="mt-3 text-sm text-hueso/70">
          Tu link está bien; el problema es nuestro. Vuelve a intentarlo en un
          rato, y si sigue igual avísale a quien organiza los turnos.
        </p>
      </section>
    );
  }

  const quien = trabajadorPorToken(gente, decodeURIComponent(params.token));
  const colaborador = quien ? undefined : colaboradorPorToken(colaboradores, decodeURIComponent(params.token));
  if (colaborador) {
    const porDia = new Map(fechas.map((f) => [f.fecha, f]));
    return (
      <VistaColaborador quien={colaborador} extras={extras} pagos={pagos} boletas={boletas} token={params.token}
        cerrado={cerrado}
        libreta={<LibretaDelLink tareas={libreta} yo={{ usuario: colaborador.nombre, rol: 'link personal', clase: 'extra' }}
          token={params.token} hoy={hoy()} aviso={searchParams?.libreta} />}
        datos={<DatosDelLink datos={datosPropiosDe(colaborador)} token={params.token} aviso={searchParams?.datos} />}
        p={searchParams?.p} v={searchParams?.v}
        apertura={(f) => porDia.get(f)?.apertura || cfg.horaApertura} />
    );
  }

  // **Un socio comercial o un vendedor** (el vendedor, desde el 2026-11-24).
  const socio = quien || colaborador ? undefined : fichaPorToken(fichasV, decodeURIComponent(params.token));
  if (socio) {
    // Una tanda más, solo para ellos: las cotizaciones que lo nombran (el
    // socio) o que hizo (el vendedor, por su usuario o su nombre).
    const [presupuestos, lineas, cobros, clientes, cuentas] = await conLecturas(
      [HOJA_PRESUPUESTOS, HOJA_LINEAS, HOJA_COBROS, HOJA_CLIENTES, HOJA_USUARIOS],
      async () => Promise.all([leerPresupuestos(), leerLineasPresupuesto(), leerCobros(), leerClientes().catch(() => []),
        socio.tipo === 'vendedor' ? leerUsuarios() : Promise.resolve([])])
    )();
    // **Un vendedor se desactiva en su cuenta, no en la ficha**: si su cuenta
    // ya no está activa, su link deja de servir, con el mismo mensaje.
    const vale = socio.tipo !== 'vendedor'
      || cuentas.some((u) => u.activo && normalizar(u.usuario) === normalizar(socio.usuario));
    if (vale) {
      const ventas = ventasDe(socio.usuario, presupuestos.map((x) => conCliente(x, clientes)), lineas, cobros, socio, catalogo, socio.nombre)
        .map((x) => ({ ...x, folio: folioDe({ id: x.grupo }) }));
      // **Lo pagado, solo lo de comisión** (2026-12-03): lo mismo que cuenta
      // *Vendedores* y *💰 Mis ventas*; un sueldo de trabajador no es lo que
      // se le pagó como vendedor.
      return <VistaSocio socio={socio} ventas={ventas} pagos={pagos.filter((x) => x.concepto === CONCEPTO.comision)}
        boletas={boletas} enlace={(q) => `/mi/${encodeURIComponent(params.token)}${q}`}
        p={searchParams?.p} v={searchParams?.v} />;
    }
  }

  // **El mismo mensaje para un link inventado y para uno revocado.** Decir
  // "ese link ya no sirve" confirmaría que existió, y no le sirve de nada a
  // quien sí es trabajador: para él la salida es la misma, pedir uno nuevo.
  if (!quien) {
    return (
      <section className="mx-auto max-w-md text-center">
        <h1 className="text-lg font-bold uppercase tracking-wide">Este link no sirve</h1>
        <p className="mt-3 text-sm text-hueso/70">
          Puede estar mal copiado, o puede que te hayan dado uno nuevo.
          Pídele el link a quien organiza los turnos.
        </p>
      </section>
    );
  }

  const ahora = hoy();
  const suyos = turnosDe(turnos, quien.nombre, SIEMPRE);
  const mios = suyos.filter((t) => t.fecha >= ahora);
  // Solo lo ya trabajado entra en las cuentas. Un turno de hoy o de mañana
  // todavía no se pagó, y contarlo como "sin marcar" convertiría el aviso
  // —"hay un día que nadie cerró"— en algo que aparece siempre.
  const trabajados = [
    ...suyos.filter((t) => t.fecha < ahora),
    // **Un ajuste fuera de turno** (2026-11-21) suma desde el mismo día en
    // que se anotó —un adelanto ya se entregó—, y no cuenta como día.
    ...sueltos.filter((a) => a.fecha <= ahora
      && normalizar(a.trabajador) === normalizar(quien.nombre)).map(comoTurno)
  ];

  /**
   * El periodo que se está mirando. Llega en la URL y **se comprueba**:
   * `?p=` con basura se ignora en vez de armar un rango con `NaN` y
   * mostrar una página vacía sin decir por qué.
   */
  // **Abre en el mes en curso** (2026-11-24, `periodoDelLink()`); antes, en
  // la semana pasada. Se baja a semanas con *Semana*, en el marco.
  const periodo = periodoDelLink(searchParams?.p, ahora);
  const esMes = periodo.length === 7;
  const { desde, hasta } = rangoDelPeriodo(periodo);
  const comoSeLlama = esMes ? mesEnPalabras(periodo) : rangoEnPalabras([desde, hasta]);

  /**
   * La escalera de semanas (solo en *Semana*): la que viene, la en curso, la
   * pasada y las anteriores con turnos. Si alguien llegó con las flechas a
   * una que no está, se le agrega: sin esto estaría mirando una semana y
   * ninguna fila se vería marcada, que se lee como que el filtro está roto.
   * Los meses ya no van en pastillas: se mueven con las flechas del marco.
   */
  const escalera = escaleraDeSemanas(suyos, ahora);
  if (!esMes && !escalera.includes(desde)) {
    escalera.push(desde);
    escalera.sort().reverse();
  }

  /**
   * Las cuentas del periodo salen de `informeDelPeriodo()`, la misma función
   * con la que quien paga arma su planilla. **Es a propósito que sea la
   * misma**: si la persona y quien le paga vieran números calculados por
   * caminos distintos, el día que no coincidan nadie sabría cuál creer.
   */
  // Con el sueldo de contrato, si es contratado y lo tiene (2026-11-28).
  // **Solo lo de los días cerrados** (2026-12-07): lo de uno abierto va
  // aparte, en *Por confirmar*, igual que en el Informe de quien paga.
  const l = sumarSueldosDeContrato(informeDelPeriodo(trabajados, desde, hasta, cerrado), [quien], trabajados, desde, hasta)[0];
  const cuenta = l ?? {
    dias: 0, noVino: 0, sinMarcar: 0, jornadas: 0, horasExtra: 0,
    montoHorasExtra: 0, ajustes: 0, propina: 0, total: 0
  };
  const aTransferir = aTransferirDe(cuenta.total, cuenta.propina);
  const recibidos = pagosEnPeriodo(pagos, quien.nombre, desde, hasta);
  const pagado = recibidos.reduce((s, p) => s + p.monto, 0);
  const falta = faltaDe(aTransferir, pagado);
  const estado = estadoDePago(aTransferir, pagado);
  // Los pagos que cubren un periodo más largo que el que se está mirando.
  // Lo normal es que no haya ninguno; cuando hay, callarlo se leería como
  // "no me pagaron".
  const aMedias = pagosQueNoCaben(pagos, quien.nombre, desde, hasta);

  /**
   * Si los pedazos no suman el total, es porque **algún día quedó en cero**:
   * `pagoDe()` nunca baja de cero, así que un descuento mayor que la jornada
   * se come el resto y deja de cuadrar. Es raro, pero callarlo haría que la
   * persona sumara con la calculadora y le diera otra cosa — que es
   * exactamente lo que esta página viene a evitar.
   */
  const contrato = (l?.contrato ?? 0);
  const cuadra = cuenta.jornadas + cuenta.montoHorasExtra + cuenta.ajustes + contrato === cuenta.total;

  /**
   * **La boleta del periodo** (2026-11-20, `lib/boletas.ts`): cuánto
   * boletear en bruto para recibir el neto, sin propina y sin restar los
   * adelantos. Un contratado no boletea su sueldo: no le sale.
   */
  const boleta = esContratado(l?.modalidad ?? quien.modalidad) ? null
    : cuentaBoleta(montosDeTurnos(trabajados.filter((t) => t.suelto || cerrado(t.fecha)), quien.nombre),
      boletas, quien.nombre, desde, hasta, ahora);
  /** Lo de días en que vino y que nadie cerró (2026-12-07): aparte. */
  const porCerrar = { monto: l?.porConfirmar ?? 0, dias: l?.diasPorConfirmar ?? 0 };
  // Si la semana cruza de mes, los dos meses.
  const mesesDeLaSemana = [...new Set([desde.slice(0, 7), hasta.slice(0, 7)])];

  const delPeriodo = trabajados
    .filter((t) => t.fecha >= desde && t.fecha <= hasta)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const porFecha = new Map(fechas.map((f) => [f.fecha, f]));
  const delDia = (fecha: string) => reservas.filter((r) => r.fecha === fecha && ocupaLugar(r));
  const personasDe = (fecha: string) =>
    delDia(fecha).reduce((s, r) => s + (Number(r.personas) || 0), 0);

  const enlace = (q: string) => `/mi/${encodeURIComponent(params.token)}${q}`;
  const vista = searchParams?.v === 'viene' ? 'viene' : 'gane';
  const estaSemana = semanaDe(ahora);
  const climaPorFecha = new Map(clima.map((c) => [c.fecha, c]));

  /** Lo que la tarjeta de un turno que viene muestra de su día. */
  const datosDe = (t: Turno): DatosDelTurno => {
    const dia = porFecha.get(t.fecha);
    const personas = personasDe(t.fecha);
    return {
      fecha: t.fecha,
      puesto: t.puesto,
      apertura: dia?.apertura || cfg.horaApertura,
      personas,
      reservas: delDia(t.fecha).length,
      // Un día sin público y con equipo es preparación: quien lo lee tiene
      // que saber si va a atender o a montar.
      preparando: esPreparacion({
        conEquipo: true,
        abierto: dia ? !estaCerrado(dia.estado) : cfg.diasAbiertos.includes(diaSemana(t.fecha)),
        personas
      }),
      menus: menusDe(delDia(t.fecha), catalogo),
      notas: dia?.notas || '',
      clima: climaPorFecha.get(t.fecha),
      esHoy: t.fecha === ahora
    };
  };

  /**
   * Lo que dice cada fila de la escalera a la derecha: **si esa semana tuvo
   * actividad**. Una semana ya trabajada dice cuántos días y cuánto; una que
   * viene, cuántos turnos tiene; una vacía lo dice con palabras.
   */
  const actividadDe = (lunes: Fecha): { texto: string; hay: boolean } => {
    const hasta = sumarDias(lunes, 6);
    const porVenir = mios.filter((t) => t.fecha >= lunes && t.fecha <= hasta).length;
    const hecho = informeDelPeriodo(trabajados, lunes, hasta, cerrado)[0];
    const partes: string[] = [];
    if (hecho && hecho.dias > 0) {
      partes.push(`${hecho.dias} ${hecho.dias === 1 ? 'día' : 'días'} · `
        + enPesos(aTransferirDe(hecho.total, hecho.propina)));
    }
    // Lo que espera, con las mismas palabras del resto de la página.
    if (hecho && (hecho.diasPorConfirmar ?? 0) > 0) partes.push(`${hecho.diasPorConfirmar} por cerrar`);
    if (hecho && hecho.sinMarcar > 0) partes.push(`${hecho.sinMarcar} sin marcar`);
    if (porVenir > 0) partes.push(`${porVenir} ${porVenir === 1 ? 'turno' : 'turnos'} por venir`);
    return partes.length ? { texto: partes.join(' · '), hay: true } : { texto: 'sin turnos', hay: false };
  };

  // La semana que se mira **todavía no empieza**: no hay nada que cobrar, y
  // lo que sirve mostrar son sus turnos.
  const futura = !esMes && desde > estaSemana;
  const porVenirDelPeriodo = esMes ? [] : mios.filter((t) => t.fecha >= desde && t.fecha <= hasta);

  /**
   * **⚠ Ojo: condiciones especiales** (2026-12-04, `lib/textoCambiado.ts`): de
   * sus turnos de hoy y de mañana, las reservas con algo cambiado, con solo lo
   * que le toca a su puesto (la barra, los bebestibles; garzones, parrilla y
   * cocina, lo que incluye).
   */
  const cambiadosDia = cambiosPorReserva(cotizacionesDia, lineasDia, catalogo);
  const ojoDelTurno: OjoDeReserva[] = mios
    .filter((t) => diasDelAviso(ahora).includes(t.fecha))
    .flatMap((t) => ojoDeLosDias(delDia(t.fecha), cambiadosDia, ahora, cierres.map((c) => c.fecha))
      .filter((r) => r.fecha === t.fecha)
      .map((r) => ({ ...r, cambios: paraElPuesto(r.cambios, t.puesto) }))
      .filter((r) => r.cambios.length));

  // Lo que viene, agrupado por semana para la pestaña "Lo que viene".
  const semanasQueVienen = [...new Set(mios.map((t) => semanaDe(t.fecha)))].sort();

  return (
    <section className="mx-auto max-w-md">
      <p className="text-[13px] font-semibold uppercase tracking-widest text-oro">
        Tu resumen
      </p>
      <h1 className="mt-1 text-xl font-bold uppercase tracking-wide">{quien.nombre}</h1>

      {/* **⚠ Ojo: condiciones especiales** (2026-12-04, lo pidió el cliente:
          *"bebestibles para barra, qué incluye para garzón y jefe parrilla y
          jefe cocina"*): el día antes y el día de su turno, lo que le toca a su
          puesto. Arriba de todo, antes de la libreta. */}
      <AvisoOjo reservas={ojoDelTurno} hoy={ahora} className="mt-4" />

      {/* **La libreta** (2026-12-02, etapa 3): lo que le mandaron, arriba de todo. */}
      <LibretaDelLink tareas={libreta} yo={{ usuario: quien.nombre, rol: 'link personal', clase: 'equipo' }}
        token={params.token} hoy={ahora} aviso={searchParams?.libreta} />

      {/* **Tus datos** (2026-12-17, lo pidió Juan Manuel): teléfono, cuenta y correo, para actualizarlos desde acá. */}
      <DatosDelLink datos={datosPropiosDe(quien)} token={params.token} aviso={searchParams?.datos} />

      {/* **Las dos preguntas con que se abre este link, como dos botones
          grandes** (2026-11-04, lo pidió el cliente: *"un poco más presente
          un botón futuras semanas"*). Antes lo que viene estaba al final de
          la página, debajo de todas las cuentas, y había que saber que
          existía para bajar a buscarlo. */}
      <nav className="mt-4 flex gap-2">
        <Pestana href={enlace('')} elegida={vista === 'gane'}>
          <span aria-hidden>💰</span> Lo que gané
        </Pestana>
        <Pestana href={enlace('?v=viene')} elegida={vista === 'viene'}>
          <span aria-hidden>📅</span> Lo que viene
          {mios.length > 0 && (
            <span className={`rounded-full px-2 py-0.5 text-[13px] tabular-nums ${
              vista === 'viene' ? 'bg-tinta/15' : 'bg-oro text-tinta'}`}>
              {mios.length}
            </span>
          )}
        </Pestana>
      </nav>

      {vista === 'viene' ? (
        /* ====================== LO QUE VIENE ====================== */
        <>
          {mios.length === 0 ? (
            <p className="mt-6 rounded-2xl border-2 border-hueso/20 bg-panel p-4 text-[15px] text-hueso/80">
              No tienes turnos asignados por ahora. Cuando te asignen uno,
              aparece acá — este mismo link sigue sirviendo, no hace falta
              pedir otro.
            </p>
          ) : (
            semanasQueVienen.map((lunes) => (
              <div key={lunes} className="mt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <EtiquetaSemana texto={etiquetaSemana(lunes, ahora)} />
                  <span className="text-[15px] font-semibold first-letter:uppercase">
                    {rangoEnPalabras([lunes, sumarDias(lunes, 6)])}
                  </span>
                </div>
                <ul className="mt-2 space-y-3">
                  {mios.filter((t) => semanaDe(t.fecha) === lunes).map((t) => (
                    <TarjetaTurno key={t.fecha + t.puesto} d={datosDe(t)} />
                  ))}
                </ul>
              </div>
            ))
          )}
          {clima.length > 0 && mios.length > 0 && (
            <p className="mt-4 text-[13px] text-hueso/60">
              El pronóstico llega a unos 9 días y es de {FUENTE.texto}. Más
              adelante todavía no hay.
            </p>
          )}
        </>
      ) : (
        /* ====================== LO QUE GANÉ ====================== */
        <>
          {/* ---------- El periodo: Mes · Semana, y sus flechas ---------- */}

          {/* **Un solo marco para el mes y la semana** (2026-11-24, lo pidió el
              cliente: *"por defecto se muestra el mes y con el valor de la
              boleta del mes. Y ahí por elección se puede bajar a semanal"*).
              Antes la semana iba en grande con sus flechas y el mes era un
              título suelto, con sus pastillas al pie de la página. */}
          <ElegirPeriodoLink periodo={periodo} ahora={ahora} enlace={enlace} />

          {/* Los turnos que todavía vienen en esta semana: en la semana en
              curso y en las que vienen, es lo primero que hay que ver. */}
          {porVenirDelPeriodo.length > 0 && (
            <>
              <h3 className="mt-5 mb-2 flex min-h-[36px] items-center rounded-xl px-3 text-[14px] font-extrabold uppercase tracking-wide text-tinta bg-cielo">Por trabajar</h3>
              <ul className="mt-2 space-y-3">
                {porVenirDelPeriodo.map((t) => (
                  <TarjetaTurno key={t.fecha + t.puesto} d={datosDe(t)} />
                ))}
              </ul>
            </>
          )}

          {futura ? (
            porVenirDelPeriodo.length === 0 && (
              <p className="mt-4 text-sm text-hueso/70">
                No tienes turnos asignados esta semana todavía.
              </p>
            )
          ) : delPeriodo.length === 0 && recibidos.length === 0
              && porVenirDelPeriodo.length > 0 ? (
            // En la semana en curso, con turnos que todavía no llegan, el
            // aviso de "no hay nada anotado" sobra: arriba ya están los
            // turnos, y debajo de ellos se lee como que algo falló.
            null
          ) : (
      delPeriodo.length === 0 && recibidos.length === 0 ? (
        // **Antes acá no se dibujaba nada**, y una pantalla en blanco se lee
        // como que la página está mala. Decir que no hay nada anotado, y
        // cuándo aparece, manda a reclamar al lugar correcto.
        <p className="mt-2 text-sm text-hueso/70">
          No hay nada anotado en {esMes ? 'este mes' : 'esta semana'}. Un día
          aparece acá cuando quien organiza los turnos te anota, y se suma
          cuando cierra el día. Si trabajaste y no lo ves, dilo.
        </p>
      ) : (
        <>
          {/* **El total va solo y arriba**, no de tercero en una fila de
              tres: es el número por el que se abre esta página, y los otros
              dos son su desglose. Con tres columnas a 393px además no
              cabía —un `$100.000` a 26px se sale de su azulejo— que es la
              misma lección de la tarjeta del calendario: si una medida
              tiene que respetarse, hay que declararla.

              **La propina va sumada acá**, al revés que en las cuentas del
              negocio: para quien la recibe es una sola plata que llega a
              una sola cuenta. Mostrada aparte debajo, eso sí, para que
              pueda revisar cada cosa. */}
          <div className="mt-3">
            <Azulejo que="Total" monto={aTransferir} color="oro" grande />
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <Azulejo que={contrato ? 'Sueldo' : 'Turnos'} monto={cuenta.total} color="hueso"
              nota={contrato
                ? `contrato ${enPesos(contrato)}${cuenta.total > contrato ? ` + extras ${enPesos(cuenta.total - contrato)}` : ''} · va en tu liquidación`
                : `${cuenta.dias} ${cuenta.dias === 1 ? 'día trabajado' : 'días trabajados'}`} />
            <Azulejo que="Propina" monto={cuenta.propina} color="hueso" />
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <Azulejo que="Te pagaron" monto={pagado}
              color={estado === 'pagado' ? 'verde' : 'hueso'} />
            {/* El azulejo de lo que falta **solo si falta algo**, igual que
                el de "ya no vienen" en la página del día: un "$0 falta" es
                ruido justo en la fila que se mira para saber si está todo. */}
            {falta > 0
              ? <Azulejo que="Te falta" monto={falta} color="ambar" />
              : (
                <div className="flex items-center rounded-lg border border-verde/40
                                bg-verde/[0.06] p-3 text-[13px] font-semibold text-verde-texto">
                  ✓ {aTransferir > 0 ? 'Está todo pagado' : 'Nada por cobrar'}
                </div>
              )}
          </div>


          {/* **Va acá arriba, pegado a los azulejos, y no al final de la
              lista de pagos.** Al mirar un mes con un pago quincenal, los
              azulejos dicen "Te pagaron $0 · Te falta $68.000" — que es
              cierto para ese periodo y se lee como un error. La explicación
              tiene que estar donde está la duda, no una pantalla más abajo.

              **Y no dice a dónde ir a buscarlo**, que es lo que decía
              antes: una quincena que cruza de mes no cabe en NINGÚN periodo
              que las pastillas ofrezcan, así que "míralo en el mes" habría
              sido un consejo que no funciona justo en el caso que lo
              dispara. Dice qué es y que no está sumado, que sí es siempre
              verdad. */}
          {aMedias.length > 0 && (
            <div className="mt-2 rounded-lg border border-hueso/25 bg-panel p-3
                            text-[13px] text-hueso/70">
              <p>
                {aMedias.length === 1
                  ? 'Hay un pago que no está sumado arriba, porque cubre un periodo distinto del que estás mirando:'
                  : `Hay ${aMedias.length} pagos que no están sumados arriba, porque cubren un periodo distinto del que estás mirando:`}
              </p>
              <ul className="mt-1.5 space-y-0.5">
                {aMedias.map((x) => (
                  <li key={x.id || x.fila} className="text-hueso/85">
                    <strong className="tabular-nums">{enPesos(x.monto)}</strong>
                    {' '}del {rangoEnPalabras([x.desde, x.hasta])}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* **Lo por confirmar, aparte** (2026-12-07, lo pidió el cliente:
              *"un trabajador en su link personal… debe tener aviso claro sobre
              cuál info está cerrada y cuál por confirmar"*). Lo de un día que
              trabajó y que nadie ha cerrado no está en los azulejos de
              arriba: puede cambiar hasta que se cierre. */}
          {porCerrar.dias > 0 && (
            <div className="mt-2 rounded-lg border-2 border-ambar-fuerte/60 bg-ambar/[0.06] p-3 text-[13px]" data-por-confirmar>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {/* Sin el *$0* (2026-12-08): a un contratado sus días no le suman
                    jornada; queda solo cuántos días faltan por cerrar. */}
                {porCerrar.monto > 0 ? <>
                <MarcaDia estado="porCerrar">{enPesos(porCerrar.monto)} por confirmar</MarcaDia>
                <span className="font-semibold text-ambar-texto">
                  {porCerrar.dias === 1 ? '1 día por cerrar' : `${porCerrar.dias} días por cerrar`}
                </span>
                </> : (
                <MarcaDia estado="porCerrar">{porCerrar.dias === 1 ? '1 día por cerrar' : `${porCerrar.dias} días por cerrar`}</MarcaDia>
                )}
              </p>
              <p className="mt-1.5 text-hueso/80">
                {porCerrar.dias === 1
                  ? 'Trabajaste ese día y todavía no se cierra: no está sumado arriba. Se suma cuando quien organiza los turnos cierre el día.'
                  : 'Trabajaste esos días y todavía no se cierran: no están sumados arriba. Se suman cuando quien organiza los turnos cierre cada día.'}
              </p>
            </div>
          )}
          {cuenta.sinMarcar > 0 && (
            <p className="mt-2 rounded-lg border border-ambar/40 bg-ambar/[0.06]
                          p-3 text-[13px] text-ambar-texto">
              {cuenta.sinMarcar === 1
                ? 'Hay un día en que nadie marcó si viniste, así que no está contado acá. Si trabajaste ese día, avísale a quien organiza los turnos.'
                : `Hay ${cuenta.sinMarcar} días en que nadie marcó si viniste, así que no están contados acá. Si trabajaste esos días, avísale a quien organiza los turnos.`}
            </p>
          )}

          {!cuadra && (
            <p className="mt-2 text-[13px] text-hueso/70">
              Algún día quedó en cero porque el descuento era mayor que la
              jornada: un día nunca baja de cero.
            </p>
          )}

          {/* ---------- La boleta ---------- */}

          {/* **Cuánto boletear** (2026-11-20, lo pidió el cliente): el bruto
              que se escribe en el SII para recibir el neto. Sigue a la vista
              de arriba —por semana o por mes— y ofrece la otra, porque cada
              uno se arregla con quien le paga. */}
          {boleta && boleta.total > 0 && (
            <div className="mt-5">
              <CajaBoleta tu sinPropina cuenta={boleta}
                titulo={esMes ? `Tu boleta de ${comoSeLlama}` : `Tu boleta del ${comoSeLlama}`}>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {esMes ? (
                    <>
                      <span className="text-[13px] text-hueso/75">¿Boleteas por semana?</span>
                      <a href={enlace(`?p=${semanaParaElMes(periodo, ahora)}`)} className="tecla boton min-h-[44px] font-semibold">
                        Ver por semana →
                      </a>
                    </>
                  ) : (
                    <>
                      <span className="text-[13px] text-hueso/75">¿Boleteas por mes?</span>
                      {mesesDeLaSemana.map((m) => (
                        <a key={m} href={enlace(`?p=${m}`)} className="tecla boton min-h-[44px] font-semibold">
                          Ver {mesEnPalabras(m)} →
                        </a>
                      ))}
                    </>
                  )}
                </div>
              </CajaBoleta>
            </div>
          )}

          {/* ---------- Qué te pagaron ---------- */}

          <h3 className="mt-7 mb-2 flex min-h-[36px] items-center rounded-xl px-3 text-[14px] font-extrabold uppercase tracking-wide text-tinta bg-verde">Lo que te pagaron</h3>
          {recibidos.length === 0 ? (
            <p className="mt-1.5 text-[13px] text-hueso/70">
              {aTransferir > 0
                ? 'Todavía no hay ningún pago anotado por este periodo.'
                : 'No hay pagos anotados por este periodo.'}
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1.5">
              {recibidos.map((p) => (
                <li key={p.id || p.fila}
                    className="flex items-baseline justify-between gap-3 rounded border
                               border-hueso/15 bg-panel px-3 py-2 text-[13px]">
                  <span>
                    <span className="text-hueso/85 first-letter:uppercase">
                      {p.fecha ? enPalabras(p.fecha) : 'Sin fecha'}
                    </span>
                    {p.nota && <span className="text-hueso/60"> · {p.nota}</span>}
                  </span>
                  <strong className={`shrink-0 text-[15px] tabular-nums ${
                    p.monto < 0 ? 'text-rojo-texto' : 'text-hueso/85'}`}>
                    {p.monto < 0 && '−'}{enPesos(Math.abs(p.monto))}
                  </strong>
                </li>
              ))}
            </ul>
          )}

          {/* ---------- El día por día ---------- */}

          {delPeriodo.length > 0 && (
            <>
              <h3 className="mt-7 mb-2 flex min-h-[36px] items-center rounded-xl px-3 text-[14px] font-extrabold uppercase tracking-wide text-tinta bg-morado">Día por día</h3>
              {/* **Un día es una tarjeta con su desglose, no una línea con
                  un monto** (2026-11-01, lo pidió el cliente: que la persona
                  vea *"cuánto por turno, cuánto propina, cuánto se le restó
                  por alguna razón, los extras"*).

                  Antes acá iba una sola cifra por día, que es justo la que no
                  se puede revisar: quien ve $35.000 y esperaba $40.000 no
                  tiene cómo saber si le descontaron algo, si le pagaron horas
                  extra o si está mal. Con la jornada, las horas, cada ajuste
                  **con su motivo** y la propina a la vista, la pregunta se
                  contesta sola — y si queda algo que reclamar, se reclama
                  nombrando la línea. */}
              <ul className="mt-1.5 space-y-2">
                {delPeriodo.map((t) => t.suelto ? (
                  // **Fuera de turno** (2026-11-21): un adelanto u otro
                  // ajuste de un día que no trabajó. Dice qué fue y cuánto,
                  // y no parece un día trabajado.
                  <li key={t.suelto} className="rounded border border-hueso/15 bg-panel p-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-sm font-semibold text-hueso/85 first-letter:uppercase">
                        {enPalabras(t.fecha)}
                      </span>
                      <span className="text-[13px] text-hueso/70">fuera de turno</span>
                    </div>
                    <dl className="mt-2 space-y-1 text-[13px]">
                      {t.ajustes.map((a, k) => (
                        <Linea key={k} monto={a.monto} conSigno
                          que={a.motivo || (a.monto < 0 ? 'Descuento' : 'Extra')} />
                      ))}
                    </dl>
                  </li>
                ) : (() => {
                  const jornada = esContratado(t.modalidad) ? 0 : (t.pagoJornada || 0);
                  const horasExtra = (t.horasExtra || 0) * (t.valorHora || 0);
                  const total = pagoDe(t);
                  return (
                    <li key={t.fecha + t.puesto}
                        className="rounded border border-hueso/15 bg-panel p-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="text-sm font-semibold text-hueso/85 first-letter:uppercase">
                          {enPalabras(t.fecha)}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-hueso/70">
                          {t.puesto}
                          {/* **Si el día se cerró o no** (2026-12-07): lo de un
                              día por cerrar está en *Por confirmar*, no arriba. */}
                          {t.asistencia === VINO.si && <MarcaDia estado={cerrado(t.fecha) ? 'cerrado' : 'porCerrar'} />}
                        </span>
                      </div>

                      {t.asistencia === VINO.no ? (
                        <p className="mt-1.5 text-[13px] text-hueso/70">No viniste ese día.</p>
                      ) : t.asistencia !== VINO.si ? (
                        // **Un día sin cerrar se muestra**, y es la mitad del
                        // punto de esta página: es lo que hay que poder ver
                        // para ir a reclamarlo. Antes se filtraba y
                        // desaparecía sin dejar rastro.
                        <p className="mt-1.5 inline-block rounded-full border border-ambar/50
                                      px-2 py-0.5 text-[13px] font-semibold text-ambar-texto">
                          sin marcar todavía
                        </p>
                      ) : (
                        <dl className="mt-2 space-y-1 text-[13px]">
                          {esContratado(t.modalidad) ? (
                            <Linea que="Jornada" nota="va en tu sueldo, no acá" monto={0} />
                          ) : (
                            <Linea que="Jornada" monto={jornada} />
                          )}
                          {horasExtra > 0 && (
                            <Linea monto={horasExtra}
                              que={`Horas extra (${t.horasExtra} × ${enPesos(t.valorHora)})`} />
                          )}
                          {/* Cada ajuste por separado y con su motivo:
                              sumarlos en una línea sería volver a esconder
                              el porqué, que es lo único que explica un
                              descuento un mes después. */}
                          {t.ajustes.map((a, k) => (
                            <Linea key={k} monto={a.monto} conSigno
                              que={a.motivo || (a.monto < 0 ? 'Descuento' : 'Extra')} />
                          ))}
                          {t.propina > 0 && <Linea que="Propina" monto={t.propina} />}
                          {/* El total del día va ARRIBA de nada: la propina
                              se dice antes, porque un total seguido de otra
                              cifra se lee como si esa otra no estuviera
                              contada. */}
                          <Linea que="Total del día" monto={total + (t.propina || 0)} fuerte />
                        </dl>
                      )}
                    </li>
                  );
                })())}
              </ul>
            </>
          )}

          <p className="mt-3 text-[13px] text-hueso/70">
            {esContratado(quien.modalidad)
              ? 'Tu sueldo no sale de acá: lo que aparece son tus horas extra y los ajustes del día.'
              : 'Arriba suma lo de los días cerrados; lo de un día por cerrar va aparte hasta que se cierre. Si ves algo raro, dilo.'}
          </p>
        </>
      )
          )}

          {/* ---------- La escalera de semanas ---------- */}

          {/* **Todas las semanas en orden, de la que viene a las anteriores**,
              cada una con su etiqueta y con si tuvo actividad. La elegida va
              marcada con borde dorado. Antes eran pastillas sueltas con
              fechas, y había que leerlas para saber cuál era la que pagan. */}
          {!esMes && (<>
          <h3 className="mt-9 mb-2 flex min-h-[36px] items-center rounded-xl px-3 text-[14px] font-extrabold uppercase tracking-wide text-tinta bg-anil">Tus semanas</h3>
          <nav className="mt-2 space-y-2">
            {escalera.map((lunes) => {
              const elegida = !esMes && lunes === desde;
              const act = actividadDe(lunes);
              return (
                <a key={lunes} href={enlace(`?p=${lunes}`)}
                   aria-current={elegida ? 'page' : undefined}
                   className={`tecla flex min-h-[52px] items-center gap-3 rounded-xl border-2
                               px-3 py-2 ${elegida
                     ? 'border-oro bg-oro/10'
                     : 'border-hueso/15 bg-panel hover:border-oro/60'}`}>
                  <span className="w-[8.5rem] shrink-0">
                    <EtiquetaSemana texto={etiquetaSemana(lunes, ahora)} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold first-letter:uppercase">
                      {rangoEnPalabras([lunes, sumarDias(lunes, 6)])}
                    </span>
                    <span className={`block text-[13px] ${act.hay ? 'text-hueso/75' : 'text-hueso/50'}`}>
                      {act.texto}
                    </span>
                  </span>
                  <span aria-hidden className={`text-lg ${elegida ? 'text-oro' : 'text-hueso/40'}`}>
                    {elegida ? '●' : '›'}
                  </span>
                </a>
              );
            })}
          </nav>

          </>)}
        </>
      )}

      <p className="mt-8 text-[13px] text-hueso/60">
        Esta página es solo tuya. Si te cambian el turno, cambia sola: no
        hace falta que vuelvan a mandarte nada.
      </p>
    </section>
  );
}

/** La dirección dice de qué empresa es lo que se lee (ver `empresaPagina.ts`). */
export default async function Pagina(props: Parameters<typeof PaginaDeLaEmpresa>[0]) {
  const contenido = await enEmpresaDeLaPagina(() => PaginaDeLaEmpresa(props));
  // **Instalar como app y los avisos al celular** (2026-12-18): arriba de
  // todo, en las cuatro vistas. Con un token que no sirve no dibuja nada.
  return (
    <>
      <AvisosDelLink token={props.params.token} />
      {contenido}
    </>
  );
}
