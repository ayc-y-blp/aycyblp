/**
 * **Las misiones de la ayuda** (2026-11-12, lo pidió el cliente: que cada rol
 * entienda en 4 o 5 pasos lo que puede hacer, *"con gráficas originales, no
 * con gráficas que tú inventas"*, interactivo donde se pueda, y con el
 * formulario de comentarios al centro).
 *
 * Cada rol tiene **cuatro misiones con una captura real de su panel**, tomada
 * con una cuenta de ese rol: el menú y los botones son los que ve.
 *
 * **Tu voz ya no es la quinta misión** (2026-11-13, lo pidió el cliente: *"el
 * formulario tiene que estar muy presente… en primer paso"*): es lo primero
 * de la página `/ayuda`, antes de las misiones (`VozAyuda.tsx`).
 *
 * - **Las capturas no se dibujan: se sacan.** `pruebas/capturas-ayuda.mjs`
 *   abre el panel con cada rol, hace los clics de cada escena, saca la foto a
 *   `public/ayuda/<escena>.jpg` y **mide dónde quedó cada punto** (el centro
 *   del botón o texto real, en su borde izquierdo) en `public/ayuda/puntos.json`. Si una pantalla
 *   cambia, se vuelven a sacar y los puntos caen solos en su lugar.
 * - **El texto de cada punto vive acá**, en el mismo orden que los
 *   localizadores del script. Una prueba fija que cada escena tiene tantos
 *   puntos medidos como textos.
 *
 * Puro: lo usan la página `/ayuda` y las pruebas.
 */
import { ROL, type Rol } from './auth.ts';

export interface Mision {
  id: string;
  emoji: string;
  titulo: string;
  /** Una o dos frases: qué se hace acá. */
  intro: string;
  /** La captura (`public/ayuda/<escena>.jpg`). */
  escena: string;
  /** Qué es cada punto numerado de la captura, en orden. */
  puntos?: string[];
  /** Para ir a hacerlo en la pantalla de verdad. */
  probar?: { texto: string; url: string };
}

const ANFITRION: Mision[] = [
  {
    id: 'recepcion', emoji: '🚪', titulo: 'Tu pantalla: la recepción', escena: 'anf-recepcion',
    intro: 'Las reservas de hoy, en grande, para recibir a la gente con el teléfono o un tablet en la mano. Por llegar va abierto; Llegaron y No vinieron, plegados: un toque en su fila los abre. Para preparar otro día, abre Reservas en el menú.',
    puntos: [
      'Cuánta gente llegó de la que se espera hoy. Se pone al día solo cada minuto.',
      'Busca a quien llega por su nombre: no hace falta bajar por toda la lista.',
      'Cada reserva es una fila con Llegó y No vino a la vista. El círculo dice cómo viene el pago; con + ves el detalle.',
      '🍽 Elegir mesa, al lado, abre las mesas del local: marcas la suya y Listo. Puedes ir dejándolas listas antes de que lleguen.'
    ],
    probar: { texto: 'Abrir la recepción', url: '/recepcion' }
  },
  {
    id: 'llego', emoji: '✅', titulo: 'Llegó: ¿llegaron todos?', escena: 'anf-llego',
    intro: 'Al apretar Llegó, lo primero es la mesa; después te muestra cómo ingresarla en Fudo y te pregunta si llegaron todas las personas de esa reserva.',
    puntos: [
      'La mesa: aprieta la suya y las teclas se pliegan. Si ya tenía una (la elegiste con 🍽 Elegir mesa en la tarjeta), se ve arriba y se cambia con Cambiar mesa.',
      'Si llegaron todas, un toque y listo.',
      'Si llegó otra cosa, deja lo que llegó: cada menú con su − y +, partiendo de lo reservado. Reemplaza, no suma: el mismo grupo con un niño más y un adulto menos sigue siendo el mismo grupo.',
      'Abajo dice lo que va a pasar antes de guardar. Si llegaron menos, la reserva no cambia: le avisa al jefe de turno, que decide.'
    ],
    probar: { texto: 'Abrir la recepción', url: '/recepcion' }
  },
  {
    // **La mesa** (2026-11-17): reemplazó a "Qué cobrar al abrir la mesa",
    // que ya cuentan la primera misión (el círculo) y la segunda (la caja de
    // Fudo al apretar Llegó).
    id: 'mesa', emoji: '🧾', titulo: 'La mesa: quién se sumó y cuánto fue', escena: 'anf-mesa',
    intro: 'En Llegaron (un toque en su fila lo abre), abre con + una reserva: ahí está su mesa. Lo anotas tú, desde la mañana del día.',
    puntos: [
      'Lo que se sumó y el valor final, a la vista.',
      'Agregar a la mesa: alguien que llegó después, con su menú o a la carta.',
      'El valor final: el total de la cuenta en Fudo, con lo ya pagado incluido.'
    ],
    probar: { texto: 'Abrir la recepción', url: '/recepcion' }
  },
  {
    id: 'avisar', emoji: '📣', titulo: 'Avisar al jefe de turno', escena: 'anf-aviso',
    intro: 'Para lo que no cambias tú —personas, menús, pago o un pedido especial— abre la reserva con + y le escribes al jefe de turno.',
    puntos: [
      'Escribe el aviso en pocas palabras.',
      'Avisar se lo manda al jefe de turno.',
      'Volver cierra sin mandar nada.'
    ],
    probar: { texto: 'Abrir la recepción', url: '/recepcion' }
  }
];

const VENDEDOR: Mision[] = [
  {
    id: 'calendario', emoji: '📅', titulo: 'El calendario: qué hay para vender', escena: 'ven-calendario',
    intro: 'Cada día dice cuánta gente lleva y cuánto cupo le queda, para saber qué ofrecer. En el celular, un toque en el día lo abre.',
    puntos: [
      'Tus reservas nacen de una cotización ganada: se parte cotizando.',
      'La gente reservada sobre el cupo del día. La barra dice cuánto queda.',
      'Quiénes vienen ese día.',
      'Los días con algo, por semana, o el mes entero como un calendario. El panel recuerda cuál elegiste.'
    ],
    probar: { texto: 'Abrir el calendario', url: '/reservas' }
  },
  {
    id: 'cotizar', emoji: '🧾', titulo: 'Cotizar en 5 pasos', escena: 'ven-cotizar',
    intro: 'Cliente, Evento, Productos, Envío y Contrato. Lo cotizado no ocupa cupo hasta que se gana.',
    puntos: [
      'Los cinco pasos: el dorado es en el que vas.',
      'Busca al cliente antes de crearlo: así no queda dos veces.',
      'Si no está, créalo con su nombre y un teléfono o correo.',
      'Seguir al paso 2 lo guarda.'
    ],
    probar: { texto: 'Abrir Cotizaciones', url: '/presupuestos' }
  },
  {
    id: 'ganar', emoji: '🏆', titulo: 'Mandarla, esperar y ganarla', escena: 'ven-envio',
    intro: 'En el paso 4 está el camino de la venta, de Enviada a Pagada. El panel te avisa cuándo preguntarle al cliente.',
    puntos: [
      'El camino de la venta: cada hito se pinta al cumplirse.',
      'El que sigue: el anticipo del cliente. Con él se marca ganada.',
      'Ofrécele otra versión con una alternativa: van todas en un solo link.'
    ],
    probar: { texto: 'Abrir Cotizaciones', url: '/presupuestos' }
  },
  {
    id: 'resumen', emoji: '💰', titulo: 'Mi resumen: lo que ganas', escena: 'ven-resumen',
    intro: 'Tu comisión cuenta cuando el cliente termina de pagar y el encargado de pagos lo revisa. Aquí ves cuánto te toca y cuánto viene.',
    puntos: [
      'Lo que te toca en el periodo. El ? explica cómo se calcula.',
      'Lo que ya se te pagó y lo que falta.',
      'Lo que viene: las ganadas que el cliente todavía está pagando o que falta revisar, y las mandadas que siguen en curso.'
    ],
    probar: { texto: 'Abrir Mi resumen', url: '/vendedores' }
  }
];

const DIA: Mision = {
  id: 'dia', emoji: '📋', titulo: 'El día: quién viene y qué preparar', escena: 'enc-dia',
  intro: 'Toca una fecha del calendario y ves todo ese día en una sola pantalla. Cada bloque parte '
    + 'plegado, con lo importante en su fila: un toque en la fila lo abre, otro lo pliega.',
  puntos: [
    'Qué preparar y cómo viene el pago: en el celular, en una línea, y Abrir muestra cada número en grande; en el computador, siempre a la vista.',
    'El equipo, abierto: un toque en su fila lo pliega de nuevo.',
    '✎ Editar equipo: quien puede cambiarlo lo tiene en la misma fila.',
    'Agregar reserva: anota a alguien que llamó o escribió por WhatsApp.'
  ],
  probar: { texto: 'Abrir el calendario', url: '/reservas' }
};

const TURNOS: Mision = {
  id: 'turnos', emoji: '👥', titulo: 'Turnos: armar el equipo', escena: 'enc-turnos',
  intro: 'El mes completo para asignar gente a cualquier día, también a los de preparación.',
  puntos: [
    'Los días que ya pasaron y falta cerrar.',
    'Toca uno para abrirlo y terminarlo.',
    'Muévete de mes para planificar lo que viene.'
  ],
  probar: { texto: 'Abrir Turnos', url: '/turnos' }
};

const ENCARGADO: Mision[] = [
  DIA,
  TURNOS,
  {
    id: 'cerrar', emoji: '🔒', titulo: 'Marcar quién vino y cerrar el día', escena: 'enc-cerrar',
    intro: 'En la ventana del día marcas Vino o No vino de cada persona, anotas la propina y la cierras con 🔒 Cerrar la propina. Al final, '
      + 'Cerrar el día pregunta antes y muestra lo que declaras; si falta algo —una reserva sin marcar, una mesa sin valor final o por cobrar, '
      + 'una actividad extra sin confirmar—, lo dice en rojo y no deja cerrar. Si después algo quedó mal, abre el día y '
      + 'aprieta Corregir este día: la lista de lo que cambia queda en la bitácora, con tu nombre.',
    puntos: [
      'Las dos caras del día: quién trabaja y quién reservó.',
      'Cada persona con su Vino o No vino. Mientras alguien quede sin marcar, el día no se cierra.',
      'Suma a alguien al puesto. El panel sugiere cuántos hacen falta según la gente reservada.'
    ],
    probar: { texto: 'Abrir Turnos', url: '/turnos' }
  },
  {
    id: 'recepcion', emoji: '🚪', titulo: 'La recepción y qué cobrar', escena: 'enc-recepcion',
    intro: 'La misma pantalla de la entrada. Los avisos que manda la anfitriona te llegan a ti y siguen a la vista hasta que aprietas ✓ Resuelto o cierras el día, y también anotas la mesa: quién se sumó, el valor final y, si falta algo, cómo pagó el resto (✓ Pagó todo; el efectivo va a la caja chica). Una reserva de una cotización con precios negociados lleva ≠ Acordado, y su caja de Fudo trae lo acordado línea por línea, con el valor a ingresar en Fudo con IVA.',
    puntos: [
      'Qué cobrar al abrir la mesa en Fudo.',
      'Marca quién llegó.',
      'El aviso al jefe de turno: lo lees y decides.'
    ],
    probar: { texto: 'Abrir la recepción', url: '/recepcion' }
  }
];

const OPERACIONES: Mision[] = [
  { ...DIA, escena: 'ope-dia' },
  { ...TURNOS, escena: 'ope-turnos' },
  {
    id: 'corregir', emoji: '✏️', titulo: 'Corregir un día cerrado', escena: 'ope-corregir',
    intro: 'Un día cerrado queda en solo lectura. Tú lo puedes corregir: lo que cambias queda en la bitácora, con tu nombre.',
    puntos: [
      'Quién lo cerró y cuándo.',
      'Corregir este día: arreglas lo que haga falta, marcas la casilla que confirma la lista de cambios y guardas. El día sigue cerrado.',
      'Las dos caras: trabajadores y reservas.'
    ],
    probar: { texto: 'Abrir Turnos', url: '/turnos' }
  },
  {
    id: 'informe', emoji: '📊', titulo: 'El informe: lo que cuesta el equipo', escena: 'ope-informe',
    intro: 'Por persona: cuántos días vino, sus jornadas, ajustes y total, y cuánto tiene que boletear. El periodo se elige arriba, en el marco dorado: mes, semana, día o dos fechas, con ◀ ▶.',
    puntos: [
      'Sin marcar: quién tiene días sin cerrar. Esos días no suman: el total está incompleto.',
      'Trabajadores y extras, cada uno con lo que falta.',
      '🧾 Sin boleta: a quién le falta mandarla. Abre su línea y ves el bruto para el SII y el neto.'
    ],
    probar: { texto: 'Abrir el informe', url: '/informe' }
  }
];

const PAGOS: Mision[] = [
  {
    id: 'informe', emoji: '📊', titulo: 'El informe: qué se paga', escena: 'pag-informe',
    intro: 'Parte en el mes en curso; la semana que se paga, con Semana y ◀. Todo lo de pagar al equipo sale de aquí.',
    puntos: [
      'El periodo, en el marco dorado: mes, semana, día o dos fechas, con ◀ ▶.',
      'La planilla para el banco: sueldos, propinas o completa.',
      'La transferencia masiva va plegada: la abres, bajas la planilla, la subes al banco y marcas todos pagados.'
    ],
    probar: { texto: 'Abrir el informe', url: '/informe' }
  },
  {
    id: 'pagar', emoji: '💸', titulo: 'Pagarle a cada uno', escena: 'pag-pagar',
    intro: 'Aprieta la línea de una persona y se abre lo suyo, listo para transferir.',
    puntos: [
      'Sueldo, Propina y Total copian el monto; Datos bancarios, su cuenta para agregarla en Mercado Pago con ✨.',
      'La propina va en otra transferencia.',
      'Descontar o Sumar: el mismo ajuste de Turnos, en un día que vino, u hoy para un adelanto fuera de turno.',
      'Su boleta: el bruto que escribe en el SII y el neto que recibe. Márcala cuando llegue.',
      '👤 Ficha abre su ficha sin salir del informe. Y Día por día, bajo lo que suma, dice cada día con su monto.'
    ],
    probar: { texto: 'Abrir el informe', url: '/informe' }
  },
  {
    id: 'cobros', emoji: '🧾', titulo: 'La plata de los clientes', escena: 'pag-cobros',
    intro: 'En cada cotización, el paso Envío lleva los pagos del cliente con su comprobante. Tú los revisas. Lo que anotan otros —pagos de reservas, descuentos, cuentas, acuerdos adicionales— te llega además a la bandeja de la portada.',
    puntos: [
      'El pago: las condiciones y lo que ya pagó el cliente.',
      'Anota cada pago aparte —el 1º anticipo, el 2º, el pago final— con su fecha, cómo pagó y su comprobante. Sin comprobante queda marcado para subirlo después. Una devolución es un pago en negativo.',
      'Cuánto es el anticipo y hasta cuándo se paga el saldo.'
    ],
    probar: { texto: 'Abrir Cotizaciones', url: '/presupuestos' }
  },
  {
    id: 'vendedores', emoji: '🤝', titulo: 'Vendedores y socios', escena: 'pag-vendedores',
    intro: 'Lo que le toca a cada vendedor y socio comercial, y cómo se le paga. Cada uno en su tarjeta, con buscador; arriba se agregan, con su boleta o factura.',
    puntos: [
      'Elige qué mirar: vendedores o socios comerciales.',
      'Cada uno en su tarjeta: lo que le toca en el periodo y si está pagado. Ábrela con el +.',
      'Abierta: lo que le toca, lo pagado y lo que falta. El ? explica el cálculo.'
    ],
    probar: { texto: 'Abrir Vendedores', url: '/vendedores' }
  }
];

const ADMIN: Mision[] = [
  {
    id: 'cuentas', emoji: '🔑', titulo: 'Las cuentas de cada uno', escena: 'adm-cuentas',
    intro: 'Una cuenta por persona, con su rol. Así la bitácora dice quién hizo qué.',
    puntos: [
      'En el ☰ Menú, Ver como…: mira el panel como cualquier rol.',
      'El rol de la cuenta. Su ? explica qué puede y qué no.',
      'La vista gerencia deja mirar todo y editar solo lo de su rol.'
    ],
    probar: { texto: 'Abrir Cuentas', url: '/usuarios' }
  },
  {
    id: 'config', emoji: '⚙️', titulo: 'La configuración', escena: 'adm-config',
    intro: 'Precios, plazos, el contrato y lo que ve el público, ordenado por secciones.',
    puntos: [
      'Cada sección se abre con su +, o desde el índice de arriba, que la abre y baja a ella.',
      'Reservas del sitio: esto cambia lo que ve el público.',
      'Mantención: revisar Shopify a mano, traer los datos de producción a una versión de prueba y, una sola vez, dejar la base en cero.'
    ],
    probar: { texto: 'Abrir Configuración', url: '/config' }
  },
  {
    id: 'bitacora', emoji: '📜', titulo: 'La bitácora: quién hizo qué', escena: 'adm-bitacora',
    intro: 'Cada cambio con nombre y hora. Sirve para saber a quién preguntar, no para deshacer.',
    puntos: ['Cuándo, en hora de Chile.', 'Quién lo hizo.', 'Qué hizo.'],
    probar: { texto: 'Abrir la bitácora', url: '/bitacora' }
  },
  {
    id: 'vercomo', emoji: '👀', titulo: 'Ver el panel como otro rol', escena: 'adm-vercomo',
    intro: 'Elige un rol y recorres su panel y su ayuda tal como los ve esa persona. Vuelves con un toque.',
    puntos: [
      'Cada rol con lo que puede hacer.',
      'Así revisas, por ejemplo, las misiones del encargado de operaciones.',
      'Es para revisar, no para pasarle el teléfono a alguien.'
    ]
  }
];

/** Las cuatro misiones de cada rol, cada una con su captura. */
export function misionesDe(rol: Rol): Mision[] {
  const propias = rol === ROL.anfitrion ? ANFITRION
    : rol === ROL.vendedor ? VENDEDOR
    : rol === ROL.encargado ? ENCARGADO
    : rol === ROL.operaciones ? OPERACIONES
    : rol === ROL.pagos || rol === ROL.gerencia ? PAGOS
    : rol === ROL.admin ? ADMIN
    : [];
  // La gerencia general tiene las de quien paga, con sus propias capturas
  // (su menú dice *Gerencia general*).
  const con = rol === ROL.gerencia
    ? propias.map((m) => ({ ...m, escena: m.escena.replace(/^pag-/, 'ger-') }))
    : propias;
  return con;
}

/** Todas las escenas que hay que fotografiar, sin repetir. */
export function escenasDeLasMisiones(): string[] {
  const roles = [ROL.anfitrion, ROL.vendedor, ROL.encargado, ROL.operaciones, ROL.pagos, ROL.gerencia, ROL.admin];
  return [...new Set(roles.flatMap((r) => misionesDe(r).map((m) => m.escena)))];
}
