/**
 * **Las ventanas y las fichas del panel, medidas una por una** (2026-11-21).
 *
 *   npm run ventanas              # todas
 *   npm run ventanas -- v-cotizar # solo las que parten así
 *
 * Abre cada pantalla, cada ficha y cada ventana del panel de ejemplo en un
 * notebook —**1280×650**, lo que queda con la barra del navegador— y mira
 * dos reglas:
 *
 * - ***una tarjeta abierta cabe en una pantalla***: la ventana, o la ficha
 *   abierta, entra entera sin tener que bajar;
 * - ***los formularios van alineados***: `revisarAlineacion()` no encuentra
 *   saltos, nombres partidos ni bordes que casi calzan.
 *
 * **Por qué existe.** El cliente fue encontrando una por una las ventanas
 * que no cabían o que tenían los campos corridos, y preguntó con razón:
 * *"¿por qué tengo que agregar yo todas las revisiones en los pop-ups… si ya
 * debería ser regla? ¿Qué habrá que hacer para reforzar esto, para que
 * realmente siempre tengas presente esta regla?"*. Las dos reglas estaban
 * escritas, pero se aplicaban a lo que se iba tocando y **dependían de que
 * alguien se acordara**. En este panel las reglas que se cumplen siempre son
 * las que se miden (`letra-chica`, `lecturas`): ésta es la medida de esas
 * dos.
 *
 * **Lo que todavía no cabe está anotado en `NO_CABEN`**, con su alto: es el
 * punto de partida, igual que `HABIA` en `letra-chica`. **Solo puede bajar.**
 * Si una ventana anotada crece, o una que cabía deja de caber, o aparece un
 * campo corrido, falla. Si una anotada ya cabe, pide sacarla de la lista.
 *
 * **Una ventana nueva se agrega a `ESCENAS`** en el mismo PR que la crea. Si
 * no está en la lista no se mide, y es justo lo que esto viene a evitar.
 *
 * Necesita el panel de ejemplo andando: `npm run ventanas` lo levanta
 * (`pruebas/ejemplo/capturas.sh --ventanas`).
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { revisarAlineacion, revisarTarjetasParejas, revisarLineaDeLaFecha, revisarEspacio, revisarFilaFija, revisarColumnas, revisarDesborde, revisarColores, revisarTituloNumero } from './alineacion.mjs';
import { revisarPlayStation } from './playstation.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const URL_PANEL = process.env.AYUDA_URL ?? 'http://localhost:3125';
const SESIONES = JSON.parse(fs.readFileSync(process.env.AYUDA_SESIONES ?? 'sesiones.json', 'utf8'));
// `VENTANAS_ANCHO` y `VENTANAS_ALTO` sirven para medir en otra pantalla —un
// teléfono, por ejemplo, para comprobar que un cambio "solo del computador" no
// movió nada ahí—. Las reglas de la prueba se miran siempre a 1280×650.
const ANCHO = Number(process.env.VENTANAS_ANCHO) || 1280, ALTO = Number(process.env.VENTANAS_ALTO) || 650;
const SOLO_MEDIR = !!process.env.VENTANAS_ANCHO;

/**
 * Lo que hoy no cabe en 1280×650, con cuánto mide. **Solo puede bajar.**
 * El 2026-11-21 partió con 21 y quedaron dos, las dos de la ventana del
 * equipo del día, que crece con lo que tenga abierto o con las reservas.
 */
export const NO_CABEN = {
  // **Los pagos en etapas** (2026-12-02): una reserva a mano abierta con dos
  // pagos —el segundo sin comprobante— y el monto del siguiente. Los pagos van
  // bajo *En Fudo*, al lado de la mesa (era 1020px a todo el ancho), y el resto
  // del formulario aparece recién al poner un monto. Cada pago es su renglón y
  // sus botones de 36px: sin bajarlos, no cabe.
  'ficha-reserva-pagos': 707,
  // **Los ajustes uno por uno** (2026-12-08, lo pidió el cliente): la tarjeta
  // de Luis en el Informe con la lista de *Ajustes* abierta. La lista suma unos
  // 95px mientras está abierta (cuatro ajustes); el resto es de lo que trae Luis
  // en el ejemplo —cinco días sin marcar, cada uno con su botón, y la boleta—.
  // Se pliega con su botón: plegada, la tarjeta vuelve a lo de antes. **Subió
  // de 788 a 796 el mismo día** (lo pidió el cliente: los avisos *"no deben
  // chocar las cajas de los montos arriba"*): la segunda línea, con *○ por
  // confirmar*, dejó de subir 4px sobre las cajas y va a 8px de ellas.
  'ficha-informe-ajustes': 796,
  // **El cotizador en su marco** (2026-11-25, lo pidió el cliente: *"en un marco
  // y en un campo bien visible, que aquí estoy dentro de un configurador"*), y el
  // link en su propia fila: 629 → 677px. Sin juntar el link con otra cosa —lo que
  // pidió separar— no cabe. **677 → 721** (2026-12-02): el catálogo de ejemplo
  // ganó un quinto menú de adultos (el *Combate de Parrillas*, solo en
  // promociones) y los menús ocupan tres filas. El diseño es el mismo.
  'ficha-promocion': 664,
  // **Una promoción por precio** (2026-12-02): la de arriba, con la tabla de
  // tres tramos —cabecera y una fila por tramo— en vez de dos de descuento.
  'ficha-promocion-precio': 723,
  // El formulario de un ajuste abierto dentro de la línea de una persona.
  'v-equipo-del-dia-con-ajuste': 822,
  // La cara de reservas es una lista: crece con las reservas del día.
  'v-equipo-del-dia-reservas': 771,
  // **La cabecera de cotizar en dos filas** (2026-11-24, lo pidió el cliente:
  // *"los pasos tienen que llegar en una fila y ahí comprometer un poco la
  // eficiencia del espacio y poner las alternativas en una segunda fila abajo…
  // y un botón grande de las notas"*). La fila de las alternativas suma unos
  // 50px; en el paso 3, además, *Fuera del local* le quita ancho a los extras.
  // Con el 📝 de cada línea (2026-11-24, qué incluye en esta cotización), la
  // del show, que solo tenía su pastilla, crece 2px: 700.
  'v-cotizar-3-productos': 644
  // **Las filas, más bajas** (2026-12-07): con el aire vertical a 0,7 en el
  // computador, los pasos 4 y 5 de cotizar ya caben (623px) y salieron de la
  // lista; las demás bajaron entre 17 y 80px.
};

/** Hallazgos de alineación que se aceptan, con el porqué. */
export const ALINEACION_ACEPTADA = {
  // *✎ Editar* con el descuento (2026-12-05): la nota del descuento va en su
  // propia columna, en otra sección que *Quién reserva*; que quede cerca de la
  // altura del teléfono es casualidad, no un campo corrido.
  'v-reserva-editar-comprada-descuento': ['"Nota del descuento"']
};

/**
 * **El espacio se usa bien** (2026-11-22). Filas que `revisarEspacio()` marca
 * y se dejan así, con el porqué. La llave es la escena o la pantalla; el
 * texto, un trozo del hallazgo.
 */
export const ESPACIO_ACEPTADO = {
  // Las tareas (2026-11-26): debajo de qué hay que hacer va su detalle —de quién
  // para quién, cuándo, el plazo—, como el segundo renglón de una cotización.
  // Es la misma tarjeta, no una fila suelta: al lado, el texto quedaría cortado.
  'tareas': ['y debajo "De '],
  // *✕ Se cayó…* al final de la fila (2026-11-26, lo pidió el cliente): la fila
  // de una cotización lleva debajo, a propósito, el renglón del detalle (el
  // vendedor, la empresa, el tipo). Es el segundo renglón de la misma fila, no
  // una fila suelta: subirlo al lado del N° la desordena.
  // **La segunda fila de Cotizaciones** (*👤 Por vendedor…* y el periodo) es la
  // misma en el calendario y en la Lista: lo pidió el cliente el 2026-11-26.
  // Desde que los pendientes son un solo botón (2026-12-01) la fila de arriba
  // quedó más corta y las dos cabrían en una; juntas, *Lista* bajaría sola
  // apenas crezca un número (*Mías 12*, *Sin fecha (10)*).
  'cotizaciones': ['y debajo "👤 Por vendedor…'],
  'cotizaciones-lista': ['"✕ Se cayó…" y debajo'],
  'cotizaciones-lista-todo': ['"✕ Se cayó…" y debajo'],
  'cotizaciones-lista-recontactar': ['"✕ Se cayó…" y debajo'],
  'cotizaciones-lista-por-cobrar': ['"✕ Se cayó…" y debajo'],
  'cotizaciones-lista-ranking': ['"✕ Se cayó…" y debajo'],
  // **El rango, en su línea, bajo los filtros** (2026-12-07): con *Cotizado:
  // Todas · Mías · Por vendedor* la fila de los filtros se llenó y *19 días,
  // hasta…* bajó a su propio renglón. El cliente lo vio así en las capturas y
  // dijo *"así está bien"*; subirlo a la fila de *Agregar reserva* cabe justo
  // a 1280 y no a 1262, su notebook.
  'calendario': ['y debajo "19 días']
};

/**
 * **Cada sección, su color** (2026-12-02, `revisarColores()`). Cuántas
 * secciones de cada pantalla siguen sin su banda de color, de antes de la
 * regla. **Solo puede bajar**: una pantalla que no está acá tiene que dar
 * cero, y una sección nueva nace con `BandaGrupo`. Se van pasando por tandas
 * (lo decidió el cliente); al pasar una pantalla, se baja o se borra su número.
 */
export const SIN_COLOR = {

};

/**
 * Las pantallas que se miran enteras con `revisarEspacio()`, además de las
 * escenas. **Una pantalla nueva, o una vista nueva dentro de una pantalla, se
 * agrega acá en el mismo PR que la crea.**
 */
/**
 * **La vista Calendario** (2026-12-08): aprieta *📅 Calendario* sin guardarlo
 * en la cuenta (la prueba comparte la sesión con las demás pantallas, que se
 * miden en *Días con algo*), y abre un día si se le pide.
 */
const verCalendario = (dia) => async (p) => {
  await p.route('**/api/vista', (r) => r.fulfill({ json: { ok: true } }));
  await p.locator('[data-vista-calendario]:visible').first().getByRole('button', { name: 'Calendario' }).click();
  await p.waitForTimeout(400);
  if (dia) { await p.locator(`[data-calendario-mes] button[data-lugar="${dia}"]`).first().click(); await p.waitForTimeout(400); }
  await p.unroute('**/api/vista');
};

export const PANTALLAS = [
  ['calendario', '/reservas'],
  // La vista Calendario (2026-12-08): el mes en la grilla y un día abierto bajo su semana.
  ['calendario-vista', '/reservas', verCalendario()],
  ['calendario-vista-dia', '/reservas', verCalendario('2026-11-14')],
  ['cotizaciones-vista', '/presupuestos', verCalendario()],
  ['cotizaciones-vista-dia', '/presupuestos', verCalendario('2026-11-14')],
  // Un mes pasado en el calendario de Reservas (2026-11-24): el marco del periodo con sus flechas.
  ['calendario-mes', '/reservas?ver=mes&en=2026-10'],
  ['cotizaciones', '/presupuestos'],
  // El calendario de Cotizaciones en un mes (2026-11-24): el marco del periodo con sus flechas.
  ['cotizaciones-mes', '/presupuestos', async (p) => {
    await p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Mes' }).click(); await p.waitForTimeout(400); }],
  ['cotizaciones-lista', '/presupuestos', async (p) => { await p.locator('button:visible', { hasText: '📋 Lista' }).first().click(); }],
  // La Lista abre en *Lo que viene* desde el 2026-11-25: la otra vista que se
  // mide es *Todo*, la que trae *Ganado mes a mes*.
  ['cotizaciones-lista-todo', '/presupuestos', async (p) => {
    await p.locator('button:visible', { hasText: '📋 Lista' }).first().click(); await p.waitForTimeout(300);
    await p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }).click(); }],
  ['estadisticas-personalizado', '/estadisticas', async (p) => {
    await p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Personalizado' }).click(); }],
  // **La agenda del vendedor** (2026-11-23): la tarjeta 🗓 Agenda de la Lista.
  ['cotizaciones-agenda', '/presupuestos', async (p) => {
    await p.locator('button:visible', { hasText: '📋 Lista' }).first().click(); await p.waitForTimeout(300);
    await p.locator('p:visible', { hasText: '🗓 Agenda' }).first().locator('xpath=..').locator('button[aria-pressed]').click(); await p.waitForTimeout(300);
  }],
  // **📞 Recontactar** (2026-11-25): la tarjeta de la Lista, con todas las que tienen un día.
  ['cotizaciones-lista-recontactar', '/presupuestos', async (p) => {
    await p.locator('button:visible', { hasText: '📋 Lista' }).first().click(); await p.waitForTimeout(300);
    await p.locator('p:visible', { hasText: /^Recontactar/ }).first().locator('xpath=..').locator('button[aria-pressed]').click(); await p.waitForTimeout(300);
  }],
  // **Por cobrar según el atraso** (2026-12-16): la tarjeta *Por cobrar* de la
  // Lista abre los tramos y el reparto por vendedor.
  ['cotizaciones-lista-por-cobrar', '/presupuestos?lista=porCobrar'],
  // **🏆 Por vendedor** (2026-12-16): el ranking de la Lista, abierto, mirando *Todo*.
  ['cotizaciones-lista-ranking', '/presupuestos?lista=todas&periodo=todo', async (p) => {
    await p.locator('[data-plegar]:visible', { hasText: 'Por vendedor' }).first().click(); await p.waitForTimeout(300);
  }],
  // **El tablero por estado** (2026-12-16): la Lista en cinco columnas. Aprieta
  // *▦ Tablero* sin guardarlo en la cuenta, como `verCalendario()`.
  ['cotizaciones-tablero', '/presupuestos', async (p) => {
    await p.route('**/api/vista', (r) => r.fulfill({ json: { ok: true } }));
    await p.locator('button:visible', { hasText: '📋 Lista' }).first().click(); await p.waitForTimeout(300);
    await p.getByRole('button', { name: '▦ Tablero' }).click(); await p.waitForTimeout(400);
    await p.unroute('**/api/vista');
  }],
  // Clientes con *📞 Por contactar* (2026-11-25).
  ['clientes-por-contactar', '/clientes', async (p) => {
    await p.locator('button:visible', { hasText: /^👥 Todos/ }).first().click().catch(() => {});
    await p.locator('button:visible', { hasText: /Por contactar/ }).first().click(); await p.waitForTimeout(300);
  }],
  // **👤 Por vendedor…** (2026-11-25): Clientes filtrado por un vendedor.
  ['clientes-por-vendedor', '/clientes', async (p) => {
    await p.locator('button:visible', { hasText: /Por vendedor/ }).first().click(); await p.waitForTimeout(200);
    await p.locator('button:visible', { hasText: /^Jorge/ }).first().click(); await p.waitForTimeout(300);
  }],
  ['cotizaciones-sin-fecha', '/presupuestos', async (p) => { await p.locator('button:visible', { hasText: /^Sin fecha/ }).first().click(); }],
  ['clientes', '/clientes'], ['vendedores', '/vendedores'], ['firmas', '/firmas'], ['equipo', '/equipo'], ['turnos', '/turnos'],
  ['extras', '/extras'], ['informe', '/informe'], ['estadisticas', '/estadisticas'], ['recepcion', '/recepcion'],
  // **El Informe de una semana sin propinas** (2026-12-08, lo marcó el cliente:
  // la columna *Propina* quedaba como un hueco en todas las filas). Sin
  // propinas, la columna no sale; `revisarColumnas()` falla si queda vacía.
  ['informe-semana', '/informe', async (p) => { await p.locator('button:visible', { hasText: /^Semana$/ }).first().click(); await p.waitForTimeout(500); }],
  ['recepcion-plegado', '/recepcion?plegado=1'],
  ['dia', '/dia/2026-11-14'], ['dia-plegado', '/dia/2026-11-14?plegado=1'], ['dia-con-caidas', '/dia/2026-11-22'], ['productos', '/menus'], ['configuracion', '/config'], ['configuracion-abierta', '/config#extras-arriendo'], ['configuracion-mantencion', '/config#mantencion'], ['cuentas', '/usuarios'],
  ['bitacora', '/bitacora'],
  // La caja chica (2026-11-23, `caja.ts`).
  ['caja', '/caja'],
  // Las tareas internas (2026-11-26, `tareas.ts`).
  ['tareas', '/tareas'],
  // **📊 Estadísticas de Mi panel** (2026-12-18, `EstadisticasGerencia`): la segunda pestaña grande.
  ['tareas-estadisticas', '/tareas?ver=estadisticas', async (p) => { await p.locator('[data-estadisticas-gerencia]').waitFor({ timeout: 30000 }); await p.waitForTimeout(500); }],
  // Los comentarios del equipo (2026-11-26), la segunda vista de Tareas.
  // La libreta, etapa 2 (2026-12-02): cada pestaña es una vista.
  // Tres pestañas desde el 2026-12-03; lo hecho, al pie; *Del equipo*, en *👥 De otra persona…*.
  ...['Lo que mandé', 'Mis notas'].map((n) => [`tareas-${n.toLowerCase().replace(/ /g, '-')}`, '/tareas',
    async (p) => { await p.locator('[data-pestanas] [role=tab]', { hasText: n }).click(); }]),
  ['tareas-hecho', '/tareas', async (p) => { await p.locator('[data-hecho] button').first().click(); }],
  ['tareas-del-equipo', '/tareas', async (p) => {
    await p.getByRole('button', { name: /De otra persona/ }).first().click();
    await p.getByText('Todo el equipo', { exact: true }).first().click();
  }],
  // **🤖 Copiar prompt** (2026-12-16): elegir varias para un prompt, con dos elegidas.
  ['tareas-elegir-varias', '/tareas', async (p) => {
    await p.locator('[data-elegir-prompt]').first().click();
    const casillas = p.locator('[data-casilla-prompt]:visible');
    for (let n = 0; n < 2; n++) await casillas.nth(n).click();
  }],
  // Las promociones del sitio (2026-11-23), en Productos.
  ['productos-promociones', '/menus?ver=promociones'],
  ['productos-empresas', '/menus?ver=empresas']
];

const b = await chromium.launch();
// `VENTANAS_ESCALA=2` para fotos que va a mirar una persona.
const ctx = await b.newContext({ viewport: { width: ANCHO, height: ALTO },
  deviceScaleFactor: Number(process.env.VENTANAS_ESCALA) || 1,
  timezoneId: 'America/Santiago', locale: 'es-CL' });
await ctx.addCookies([{ name: 'sesion', value: SESIONES.admin, url: URL_PANEL }]);
// El reloj del navegador, a la misma hora que el servidor de ejemplo: si no,
// "hoy" es un día para el servidor y otro para la página, y React avisa.
await ctx.clock.install({ time: new Date(process.env.AYUDA_RELOJ ?? '2026-11-13T17:25:00Z') });
const p = await ctx.newPage();
p.setDefaultTimeout(8000);

// Con un `#` (`/config#mantencion`), ir a la misma dirección no recarga: solo
// mueve el ancla y deja lo que quedó abierto de la escena anterior. Se pasa por
// una página en blanco para que cada escena parta de cero.
const ir = async (ruta) => {
  if (ruta.includes('#')) await p.goto('about:blank');
  await p.goto(URL_PANEL + ruta, { waitUntil: 'networkidle', timeout: 120000 }); await p.waitForTimeout(1100);
  // **La página del día parte con todo plegado** (2026-12-06, `BloquePlegable`):
  // para medir lo de adentro, se abren los bloques uno por uno con la fila del
  // título (`data-plegar`). `?plegado=1` la deja como abre, para medirla así.
  // **La Recepción, igual** (el mismo día): *Por llegar* abre y *Llegaron* y
  // *No vinieron* parten plegados.
  if ((ruta.startsWith('/dia/') || ruta.startsWith('/recepcion')) && !ruta.includes('plegado')) {
    for (let i = 0; i < 12; i++) {
      const cerrado = p.locator('main [data-plegar][aria-expanded="false"]:visible');
      if (!(await cerrado.count())) break;
      await cerrado.first().click(); await p.waitForTimeout(250);
    }
    await p.waitForLoadState('networkidle').catch(() => {}); await p.waitForTimeout(300);
  }
};
const clic = async (loc, n = 0) => { await loc.nth(n).click(); await p.waitForTimeout(800); };
const boton = (name, exact = false) => p.getByRole('button', { name, exact });
const ventana = () => p.locator('[role=dialog]').last();
// **Abrir una cotización por su nombre, como siempre** (2026-11-26): la fila es
// un solo botón, pero cada dato abre en su paso (la fecha en Evento, el total
// en Productos…, `pasoDelClic()`). Se aprieta en la esquina, donde va el
// nombre: abre en Productos, que es lo que las escenas esperan.
const abrirCotizacion = async (nombre) => {
  await p.getByRole('button', { name: `Abrir la cotización de ${nombre}` }).first().click({ position: { x: 6, y: 6 } });
  await p.waitForTimeout(800);
};
// Una tarjeta que se abre, no un botón que abre un buscador (*👤 Por
// vendedor…* lleva `aria-haspopup`, 2026-11-25): si no, la escena abría el
// buscador de Clientes en vez de la primera ficha.
const abrirPrimera = () => clic(p.locator('main button[aria-expanded="false"]:not([aria-haspopup]):not([data-plegar])'));
const diaDe = async (ruta, dia) => {
  await ir(ruta);
  await clic(boton(dia), (await boton(dia).count()) - 1);
  await p.waitForSelector('[role=dialog]'); await p.waitForTimeout(500);
};
const lineaDelDia = () => clic(ventana().locator('button[aria-expanded="false"]'));
const cotizacion = async (paso) => {
  await ir('/presupuestos'); await clic(boton(/📋 Lista/)); await abrirCotizacion('Andrés Pino');
  await p.waitForTimeout(1400);
  if (paso) await clic(ventana().getByRole('button', { name: paso }));
};
/**
 * *Todo* en el marco del periodo de la Lista: desde el 2026-11-25 abre en *Lo
 * que viene*, y una ganada de un día que ya pasó (la de Gonzalo Contreras, el
 * miércoles 11) no sale ahí.
 */
const todoElPeriodo = () => clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
/** Abre una escena con la sesión del vendedor y vuelve a la del administrador. */
/** Como Daniela, que recibe las cotizaciones del sitio (2026-11-23). */
const comoVendedora = async (abrir) => {
  await ctx.addCookies([{ name: 'sesion', value: SESIONES.vendedora, url: URL_PANEL }]);
  try { await abrir(); } finally { await ctx.addCookies([{ name: 'sesion', value: SESIONES.admin, url: URL_PANEL }]); }
};
const comoVendedor = async (abrir) => {
  await ctx.addCookies([{ name: 'sesion', value: SESIONES.vendedor, url: URL_PANEL }]);
  try { await abrir(); } finally { await ctx.addCookies([{ name: 'sesion', value: SESIONES.admin, url: URL_PANEL }]); }
};
const personaDelInforme = async () => {
  // *Mes* va en el marco del periodo desde el 2026-11-22 (antes, *Por mes*).
  await ir('/informe'); await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Mes', exact: true })); await p.waitForTimeout(1300);
  await clic(p.locator('main button[aria-expanded="false"]:not([aria-haspopup])'), 1);
};
const vendedor = async () => { await ir('/vendedores'); await clic(boton(/^Daniela/)); };

/**
 * Cada escena deja en pantalla una ficha abierta (`ficha-…`) o una ventana
 * (`v-…`). El nombre dice qué es; el orden, por dónde se llega.
 */
export const ESCENAS = {
  // Fichas que se abren dentro de su lista.
  'ficha-trabajador': async () => { await ir('/equipo'); await abrirPrimera(); },
  // **¿Desde cuándo?** (2026-11-28): Hernán Bravo, contratado, pasa a por
  // turno; se mira desde el 1 de noviembre. El cambio de la ficha no se guarda
  // (se intercepta), para no tocar el ejemplo de las escenas siguientes.
  'v-desde-cuando': async () => {
    await p.route('**/api/equipo/trabajador', (r) => r.request().method() === 'PATCH'
      ? r.fulfill({ json: {} }) : r.continue());
    await ir('/equipo'); await clic(boton(/Hernán Bravo/));
    await p.locator('select[aria-label^="Cómo se le paga a Hernán"]:visible').selectOption({ label: 'Por turno' });
    await p.waitForTimeout(600);
    await clic(ventana().getByRole('button', { name: /Desde el 1 de/ }));
    await p.waitForTimeout(1200);
  },
  // **✓ Marcar todos como revisados** (2026-12-22): la pregunta, con el caso
  // más largo. El ejemplo no trae pagos por revisar: se le agregan a la
  // respuesta, y lo que dice el servidor va escrito acá.
  'v-revisar-todos': async () => {
    await p.route('**/api/reservas', async (r) => {
      const res = await r.fetch(); const d = await res.json();
      for (const x of d.reservas ?? []) if (/^MANUAL/.test(x.id)) Object.assign(x, { estadoPago: 'paid', monto: 90000, pagoAnotado: '2026-11-08 17:53 · Tomás Herrera' });
      await r.fulfill({ response: res, json: d });
    }, { times: 3 });
    await p.route('**/api/reservas/revisar/todos', (r) => r.fulfill({ json: { total: 12345678, sinMonto: 4, sinComprobante: 2,
      listos: Array.from({ length: 91 }, (_, i) => ({ fila: i + 2, id: `MANUAL-${i}`, firma: 'x', pagado: 1 })) } }), { times: 1 });
    await ir('/reservas?pendientes=1');
    await clic(p.locator('[data-revisar-todos]:visible'));
    await p.unroute('**/api/reservas');
  },
  'ficha-colaborador': async () => { await ir('/extras'); await clic(boton(/Paz Ortiz/)); },
  'ficha-cliente': async () => { await ir('/clientes'); await abrirPrimera(); },
  'ficha-producto': async () => { await ir('/menus'); await abrirPrimera(); },
  // Otra empresa nueva desde el producto (2026-11-24): la ventanita con un solo botón.
  'v-empresa-nueva': async () => {
    await ir('/menus'); await clic(boton(/Karting/));
    await clic(boton(/🤝 Karting Pirque/)); await clic(boton('+ Empresa nueva…'));
  },
  // Un producto nuevo (2026-11-24): un borrador con *Guardar producto* y *Cancelar*.
  // La libreta (2026-12-02): la caja para mandar una, arriba y sin ventana.
  'v-nueva-tarea': async () => { await ir('/tareas'); await p.locator('[data-escribir]').waitFor(); },
  // ✎ Editar (2026-11-27): la misma ventana, con lo que ya tiene y el día abierto.
  'v-editar-tarea': async () => {
    await ir('/tareas'); await clic(boton('✎ Editar'));
    await clic(ventana().getByRole('button', { name: /Unir a un día/ }));
  },
  // A varios a la vez (2026-11-27): el peor caso, A mí, dos personas y dos roles.
  'v-nueva-tarea-varios': async () => {
    await ir('/tareas');
    const caja = p.locator('[data-escribir]');
    await clic(caja.getByRole('button', { name: '📌 A mí' }));
    for (let n = 0; n < 2; n++) {
      await clic(caja.getByRole('button', { name: /Otra persona/ }));
      await clic(caja.locator('ul > li > button[aria-pressed]'));
    }
    await clic(caja.getByRole('button', { name: /Un rol/ }));
    await clic(caja.getByRole('button', { name: /^Gerencia general/ }));
    await clic(caja.getByRole('button', { name: /^Encargado de pagos/ }));
  },
  // **🤖 Copiar prompt** (2026-12-16): si el navegador no deja copiar, el
  // prompt sale en una ventana. Se hace fallar el portapapeles, no se abre la
  // pestaña de Claude Code y la marca no se guarda (el ejemplo queda igual).
  // 🔔 Avisos al celular (2026-12-18): la ventana para activarlos en este aparato.
  'v-avisos-celular': async () => {
    await ir('/tareas');
    await clic(p.locator('[data-avisos-celular]:visible').first());
    await p.locator('[data-ventana-avisos]').waitFor();
  },
  // 🔔 Los avisos al celular, configurados (2026-12-18): la tarjeta de un tipo, abierta.
  'v-avisos-configurados': async () => {
    await ir('/config#avisos');
    await clic(p.locator('li.se-abre button[aria-expanded]').filter({ hasText: 'Se te pagó' }).first());
    await p.locator('li.se-abrio [data-ficha]').waitFor();
  },
  'v-prompt-a-mano': async () => {
    await ir('/tareas');
    await p.route('**/api/desarrollo', (r) => r.fulfill({ json: { ok: true, tareas: {}, comentarios: {} } }), { times: 1 });
    await p.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('no')) } });
      window.open = () => null;
    });
    await clic(p.locator('[data-copiar-prompt]:visible').first());
  },
  'ficha-producto-nuevo': async () => { await ir('/menus'); await clic(boton('+ Agregar producto')); },
  'ficha-vendedor': vendedor,
  'ficha-recepcion': async () => { await ir('/recepcion'); await clic(p.locator('li > button[aria-expanded]')); },
  'ficha-reserva-del-dia': async () => { await ir('/dia/2026-11-14'); await abrirPrimera(); },
  // **Los pagos en etapas** (2026-12-02, `PagosEnEtapas`): una reserva a mano
  // con dos pagos —el segundo sin comprobante— y el formulario del siguiente.
  'ficha-reserva-pagos': async () => {
    await ir('/dia/2026-11-13');
    await clic(p.locator('main button[aria-expanded="false"]', { hasText: 'Grupo Sofía Paredes' }));
  },
  'ficha-persona-del-informe': personaDelInforme,
  // **Los ajustes, uno por uno** (2026-12-08): la tarjeta de Luis, con sus
  // jornadas desglosadas y la lista de *Ajustes* abierta.
  'ficha-informe-ajustes': async () => {
    await ir('/informe'); await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Mes', exact: true })); await p.waitForTimeout(1300);
    await clic(p.locator('main button[aria-expanded="false"]:visible', { hasText: 'Luis Contreras' }));
    await clic(p.locator('[data-ajustes] button:visible'));
  },
  'ficha-cliente-nuevo': async () => { await ir('/clientes'); await clic(boton(/Nuevo cliente/)); },
  // **El recontacto y las notas en la ficha del cliente** (2026-11-25): Gonzalo
  // Contreras, con dos cotizaciones, la última nota y *📝 Anotar* en cada una.
  'ficha-cliente-recontacto': async () => {
    await ir('/clientes'); await clic(boton(/Por contactar/));
    await clic(p.locator('main button[aria-expanded="false"]', { hasText: 'Gonzalo Contreras' }));
  },
  // La ventanita de las notas, abierta desde la ficha del cliente. Solo se abre.
  'v-notas-desde-ficha': async () => {
    await ir('/clientes'); await clic(boton(/Por contactar/));
    await clic(p.locator('main button[aria-expanded="false"]', { hasText: 'Gonzalo Contreras' }));
    await clic(p.locator('main button:visible', { hasText: '📝 Anotar' }));
  },
  // **Reservas unidas** (2026-12-26): abiertas, con cada reserva adentro, y el
  // buscador para unir con otra. Las escenas no unen ni separan.
  'ficha-recepcion-unidas': async () => { await ir('/recepcion'); await clic(p.locator('[data-unidas] button[aria-expanded]')); },
  'ficha-dia-unidas': async () => { await ir('/dia/2026-11-13'); await clic(p.locator('[data-unidas] button[aria-expanded]')); },
  'ficha-recepcion-unir': async () => {
    await ir('/recepcion'); await clic(p.locator('li > button[aria-expanded]')); await clic(boton(/Unir con otra/));
  },
  // **Cobrar la mesa** (2026-11-23, `cobroLocal.ts`): la de Martín Araya, a la
  // que le faltan $18.000, con dos medios elegidos. La escena no cobra.
  'ficha-recepcion-cobro': async () => {
    await ir('/recepcion');
    await clic(p.locator('li', { hasText: 'Martín Araya' }).first().locator('button[aria-expanded]').first());
    const mesa = p.locator('section[aria-label="La mesa"]:visible').first();
    await clic(mesa.getByRole('button', { name: /Efectivo/ }));
    await mesa.getByLabel('Monto en Efectivo').fill('15000');
    await clic(mesa.getByRole('button', { name: /\+ 💳 Tarjeta/ }));
  },
  // **La caja chica** (2026-11-23): los dos formularios de quien la lleva.
  'ficha-caja-gasto': async () => { await ir('/caja'); await clic(boton(/Anotar un gasto/)); },
  // **Las promociones del sitio** (2026-11-23): la tarjeta del Gran Premio abierta,
  // con su link de campaña, el karting para sumar y el arriendo.
  'ficha-promocion': async () => {
    await ir('/menus?ver=promociones'); await clic(boton(/Gran Premio de Fin de Año/));
  },
  // **Una promoción por precio** (2026-12-02): el Combate de Parrillas, con sus
  // tres tramos de lunes a viernes y de fin de semana.
  'ficha-promocion-precio': async () => {
    await ir('/menus?ver=promociones'); await clic(boton(/Combate de Parrillas/));
  },
  // Otra empresa abierta (2026-11-24): Productos → 🤝 Otras empresas.
  'ficha-otra-empresa': async () => {
    await ir('/menus?ver=empresas'); await clic(boton(/Karting Pirque/));
  },
  // La ventana que le avisa a la vendedora de las cotizaciones del sitio: sale sola al entrar.
  'v-aviso-sitio': async () => { await comoVendedora(async () => { await ir('/reservas'); await p.getByRole('dialog').waitFor(); }); },
  'ficha-caja-entregar': async () => { await ir('/caja'); await clic(boton(/Entregar…/)); },
  // Cambiar el vendedor de un cliente (2026-11-22): con uno ya elegido, que es cuando más mide.
  'v-cambiar-vendedor': async () => {
    await ir('/clientes'); await abrirPrimera();
    await clic(boton(/Vendedor: .* Cambiar/));
    await clic(p.locator('[role=dialog]').getByRole('button', { name: /Daniela/ }));
  },
  // Reservas y días.
  'v-reserva-nueva': async () => { await ir('/reservas'); await clic(boton('Agregar reserva')); },
  // **Con el descuento abierto** (2026-12-05): *Otro* con su %, el motivo y la
  // nota, que es cuando más mide.
  'v-reserva-descuento': async () => {
    await ir('/reservas'); await clic(boton('Agregar reserva'));
    const d = ventana().locator('[data-descuento]');
    await clic(d.getByRole('button', { name: 'Otro' }));
    await d.getByLabel('Otro descuento, en %').fill('20');
    await clic(d.getByRole('button', { name: 'Convenio' }));
  },
  // Desde la Recepción, para hoy (2026-11-28): el mismo formulario, con la fecha fija.
  'v-reserva-recepcion': async () => { await ir('/recepcion'); await clic(boton('+ Agregar reserva')); },
  // *✎ Editar* es el de la reserva: con /^Editar/ la escena abría *Editar
  // actividades* —la ventana de los extras— y el formulario quedó sin medir.
  // **Una de Shopify, como la anfitriona** (2026-11-30, `EditarComprada`): lo
  // comprado con candado y *¿Quiénes vienen?* al lado.
  'v-reserva-editar-comprada': async () => {
    await ctx.addCookies([{ name: 'sesion', value: SESIONES.anfitrion, url: URL_PANEL }]);
    try {
      await ir('/dia/2026-11-14');
      await clic(p.locator('main button[aria-expanded]:visible', { hasText: 'Shopify' }));
      await clic(boton(/^✎ Editar$/));
      await p.getByRole('dialog', { name: 'Editar reserva' }).waitFor();
    } finally { await ctx.addCookies([{ name: 'sesion', value: SESIONES.admin, url: URL_PANEL }]); }
  },
  // **Con el descuento abierto** (2026-12-05): una de Shopify por pagar, que
  // es donde la anfitriona lo pone, con el 10% y su motivo. Va en su columna.
  'v-reserva-editar-comprada-descuento': async () => {
    await ctx.addCookies([{ name: 'sesion', value: SESIONES.anfitrion, url: URL_PANEL }]);
    try {
      await ir('/dia/2026-11-14');
      await clic(p.locator('main button[aria-expanded]:visible', { hasText: 'Daniela Olivares' }));
      await clic(boton(/^✎ Editar$/));
      const d = p.getByRole('dialog', { name: 'Editar reserva' }).locator('[data-descuento]');
      await clic(d.getByRole('button', { name: '10%' }));
      await clic(d.getByRole('button', { name: 'Cliente frecuente' }));
    } finally { await ctx.addCookies([{ name: 'sesion', value: SESIONES.admin, url: URL_PANEL }]); }
  },
  'v-reserva-editar': async () => { await ir('/dia/2026-11-14'); await abrirPrimera(); await clic(boton(/^✎ Editar$/)); },
  // Un día cerrado: editar o borrar una reserva es corregirlo, con la lista de cambios y su casilla.
  // La anotada a mano y pagada es la más larga —los tres botones del pago y
  // cómo pagó—, y con un cambio hecho la lista ya tiene su línea.
  'v-reserva-editar-dia-cerrado': async () => {
    await ir('/dia/2026-11-07'); await clic(p.locator('main button[aria-expanded]', { hasText: 'Familia Toro' }));
    await clic(boton(/^✎ Editar$/)); await clic(ventana().getByRole('button', { name: 'Agregar uno de Tradiciones' }));
  },
  // Borrar es del administrador y solo en una anotada a mano (2026-11-25): la de Familia Toro.
  'v-reserva-borrar-dia-cerrado': async () => {
    await ir('/dia/2026-11-07'); await clic(p.locator('main button[aria-expanded]', { hasText: 'Familia Toro' }));
    await clic(boton('Borrar', true));
  },
  // *✕ Se cayó…* de una reserva (2026-11-25, `lib/caida.ts`): la de Shopify, con su aviso.
  'v-reserva-se-cayo': async () => { await ir('/dia/2026-11-14'); await abrirPrimera(); await clic(boton(/^✕ Se cayó…$/)); },
  'v-fecha-nueva': async () => { await ir('/reservas'); await clic(boton('Agregar fecha')); },
  'v-fecha-editar': async () => { await ir('/reservas'); await clic(boton(/Editar/)); },
  // El equipo y los extras de un día.
  'v-equipo-del-dia': async () => { await diaDe('/turnos', /11 de noviembre/); await lineaDelDia(); },
  'v-equipo-del-dia-con-ajuste': async () => {
    await diaDe('/turnos', /11 de noviembre/); await lineaDelDia();
    await clic(ventana().getByRole('button', { name: /Descontar/ }));
  },
  'v-equipo-del-dia-reservas': async () => { await diaDe('/turnos', /11 de noviembre/); await clic(ventana().locator('button:visible', { hasText: 'Reservas' })); },
  'v-dia-cerrado': async () => { await diaDe('/turnos', /(^|\D)7 de noviembre/); },
  'v-dia-cerrado-corrigiendo': async () => {
    await diaDe('/turnos', /(^|\D)7 de noviembre/);
    await clic(ventana().getByRole('button', { name: 'Corregir este día' }));
  },
  'v-ficha-trabajador': async () => { await diaDe('/turnos', /11 de noviembre/); await lineaDelDia(); await clic(ventana().getByRole('button', { name: 'Ficha' })); },
  'v-trabajador-nuevo': async () => { await diaDe('/turnos', /11 de noviembre/); await clic(ventana().getByRole('button', { name: /Nuevo trabajador/ })); },
  'v-propina': async () => { await ir('/dia/2026-11-14'); await clic(boton(/^(Agregar|Editar) propina$/)); },
  'v-extras-del-dia': async () => { await diaDe('/extras', /14 de noviembre/); await lineaDelDia(); },
  'v-ficha-colaborador': async () => { await diaDe('/extras', /14 de noviembre/); await lineaDelDia(); await clic(ventana().getByRole('button', { name: 'Ficha' })); },
  'v-puestos': async () => { await ir('/equipo'); await clic(p.locator('main button', { hasText: /puestos/i })); },
  // **Reenganchar un nombre suelto** (2026-11-24, `ReengancharSuelto`): el
  // turno de octubre de *Matias Peres*, con la ficha elegida. La escena no pasa.
  'v-reenganchar': async () => {
    await ir('/equipo'); await clic(boton('Es…', true));
    await ventana().getByLabel('Buscar trabajador').fill('Matías');
    await clic(ventana().getByRole('button', { name: /Matías Pérez/ }));
  },
  // **⇄ Unir con…** (2026-12-08, `UnirFicha`): la misma persona en dos fichas,
  // con la otra elegida. La escena no une.
  'v-unir-ficha': async () => {
    await ir('/equipo'); await clic(boton(/Antonia Reyes/));
    await clic(p.locator('[data-unir-ficha]:visible'));
    await ventana().getByLabel('Buscar trabajador').fill('Diego');
    await clic(ventana().getByRole('button', { name: /Diego Morales/ }));
  },
  'v-unir-colaborador': async () => {
    await ir('/extras'); await clic(boton(/Paz Ortiz/));
    await clic(p.locator('[data-unir-ficha]:visible'));
    await ventana().getByLabel('Buscar colaborador').fill('Carlos');
    await clic(ventana().getByRole('button', { name: /Carlos Paredes/ }));
  },
  // Cotizaciones.
  'v-cotizar-1-cliente': async () => { await ir('/presupuestos'); await clic(boton('+ Cotizar', true)); },
  'v-cotizar-1-cliente-nuevo': async () => {
    await ir('/presupuestos'); await clic(boton('+ Cotizar', true));
    await clic(ventana().getByRole('button', { name: /Cliente nuevo/ }));
  },
  // ***✎ Editar cliente*** (2026-11-23): la ficha del cliente, desde el paso 1
  // de una cotización que ya tiene cliente. Solo se abre; no guarda nada.
  'v-cotizar-editar-cliente': async () => {
    await cotizacion(/Cliente/);
    await clic(ventana().getByRole('button', { name: /Editar cliente/ }));
  },
  // ***🗒 Notas*** (2026-11-23): lo conversado y el próximo contacto, como
  // vendedor, desde la cotización de Andrés Pino (tiene dos notas). Solo se abre.
  'v-notas': () => comoVendedor(async () => {
    await cotizacion(/Cliente/);
    await clic(ventana().locator('button:visible', { hasText: '🗒 Notas' }));
  }),
  // El paso Evento de un candidato, con *✍ Prometiste mandarla antes del*.
  'v-cotizar-2-evento-candidato': async () => {
    await ir('/presupuestos'); await clic(boton(/📋 Lista/));
    await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
    await abrirCotizacion('Felipe Ortúzar');
    await p.waitForTimeout(1400); await clic(ventana().getByRole('button', { name: /Evento/ }));
  },
  'v-cotizar-2-evento': () => cotizacion(/Evento/),
  'v-cotizar-3-productos': () => cotizacion(/Productos/),
  // **Aplicar una promoción** (2026-11-24), como vendedor: la lista y lo que
  // pasa al aplicar el Gran Premio, con 80 personas (su tramo del 20%).
  'v-aplicar-promocion': () => comoVendedor(async () => {
    await cotizacion(/Productos/);
    await clic(ventana().getByRole('button', { name: 'Aplicar promoción' }));
    await clic(p.getByRole('radio', { name: /Gran Premio de Fin de Año/ }));
    await clic(p.getByRole('radio', { name: 'A Brasas abiertas' }));
  }),
  // Qué incluye un producto en esta cotización (2026-11-24, `TextoDeLinea`): el
  // primer menú de adulto, que es el que lleva los dos campos y el más alto.
  'v-texto-de-linea': async () => {
    await cotizacion(/Productos/);
    await clic(ventana().getByRole('button', { name: /^Qué incluye / }).first());
  },
  // El simulador de evento (2026-11-23): solo calcula, no guarda nada.
  'v-simulador': async () => {
    await cotizacion(/Productos/);
    await clic(p.locator('button:visible', { hasText: 'Simular' }));
    // El resumen se dibuja dos veces (celular y computador): se espera el que se ve.
    await p.getByText('Cuesta').locator('visible=true').first().waitFor();
  },
  'v-cotizar-4-envio': () => cotizacion(/Envío/),
  'v-cotizar-4-factura': async () => {
    await cotizacion(/Envío/);
    await clic(ventana().getByRole('button', { name: /datos de facturación/ }));
  },
  'v-cotizar-5-contrato': () => cotizacion(/Contrato/),
  // **Las ventanitas de la cotización** (2026-11-22, cuando se les puso marco):
  // no estaban medidas. Solo se abren; ninguna guarda nada. *¿La mandaste?*
  // sale la primera vez que se copia el link de una que no se ha mandado.
  'v-cotizar-la-mandaste': async () => {
    // Su evento es en diciembre y la Lista abre en el mes en curso (2026-11-22): a *Todo*.
    await ir('/presupuestos'); await clic(boton(/📋 Lista/));
    await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
    await abrirCotizacion('Marisol Cáceres');
    await p.waitForTimeout(1400); await clic(ventana().getByRole('button', { name: /Envío/ }));
    await clic(ventana().locator('button:visible', { hasText: 'Copiar link' }));
  },
  // **✉ ¿La mandaste?, desde la lista** (2026-11-25): la pastilla de una lista
  // sin confirmar. Desde el 2026-11-26 abre la cotización en el paso 4 y
  // pregunta al tiro. Como Daniela, que hizo la de Marisol Cáceres; la
  // ventana que avisa al entrar se cierra antes.
  'v-confirmar-envio': () => comoVendedora(async () => {
    await ir('/presupuestos'); await clic(p.getByRole('button', { name: 'Después' }));
    await clic(boton(/📋 Lista/));
    await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
    await clic(p.locator('button:visible[aria-label^="¿Le mandaste la cotización a Marisol Cáceres?"]'));
    await p.getByRole('dialog', { name: '¿La mandaste?' }).waitFor();
  }),
  // **Y la gerencia, por su vendedor** (2026-11-26, lo pidió el cliente: el
  // aviso *sin confirmar el envío* no hacía nada): como el administrador, la
  // misma pastilla abre el Envío y pregunta *¿Ya se le mandó…?*.
  'v-confirmar-envio-de-otro': async () => {
    await ir('/presupuestos'); await clic(boton(/📋 Lista/));
    await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
    await clic(p.locator('button:visible[aria-label^="¿Ya se le mandó la cotización a Marisol Cáceres?"]'));
    await p.getByRole('dialog', { name: '¿La mandaste?' }).waitFor();
  },
  // **Y al abrirla** (2026-11-25): la misma pregunta sale sola.
  'v-pregunta-al-abrir': () => comoVendedora(async () => {
    await ir('/presupuestos'); await clic(p.getByRole('button', { name: 'Después' }));
    await clic(boton(/📋 Lista/));
    await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
    await abrirCotizacion('Marisol Cáceres');
    await p.getByRole('dialog', { name: '¿La mandaste?' }).waitFor();
  }),
  // **¿Se cayó?** (2026-11-22): la ventanita de *✕ Se cayó…*, abierta desde
  // la fila de la lista, que es la misma que se abre en la cotización.
  'v-se-cayo': async () => {
    await ir('/presupuestos'); await clic(boton(/📋 Lista/));
    await clic(p.getByRole('group', { name: 'Periodo' }).getByRole('button', { name: 'Todo' }));
    // Se dibuja dos veces (computador y celular): se pide el que se ve.
    await clic(p.locator('button:visible[aria-label="Se cayó la cotización de Marisol Cáceres"]'));
  },
  // **Las condiciones especiales** (2026-11-23): como vendedor, porque quien
  // aprueba no tiene tope y no ve el botón *✋ Pedir condiciones especiales…*,
  // que alarga los pasos 4 y 5. La sesión vuelve a ser la del administrador
  // apenas se abre la ventana.
  'v-cotizar-4-envio-vendedor': () => comoVendedor(() => cotizacion(/Envío/)),
  'v-cotizar-5-contrato-vendedor': () => comoVendedor(() => cotizacion(/Contrato/)),
  'v-pedir-condiciones': () => comoVendedor(async () => {
    await cotizacion(/Envío/);
    await clic(ventana().locator('button:visible', { hasText: 'Pedir condiciones especiales' }));
  }),
  'v-cotizar-corregir-ganada': async () => {
    await ir('/presupuestos'); await clic(boton(/📋 Lista/)); await todoElPeriodo(); await clic(boton(/^Ganadas/));
    await abrirCotizacion('Gonzalo Contreras'); await p.waitForTimeout(1400);
    await clic(ventana().getByRole('button', { name: /Envío/ }));
    await clic(ventana().locator('button:visible', { hasText: 'Corregir la ganada' }));
  },
  'v-cotizar-cancelar-evento': async () => {
    await ir('/presupuestos'); await clic(boton(/📋 Lista/)); await todoElPeriodo(); await clic(boton(/^Ganadas/));
    await abrirCotizacion('Gonzalo Contreras'); await p.waitForTimeout(1400);
    // *Cancelar evento* va en el pie del paso 5, Contrato.
    await clic(ventana().getByRole('button', { name: /Contrato/ }));
    await clic(ventana().locator('button:visible', { hasText: 'Cancelar evento' }));
    await p.waitForTimeout(1200);
  },
  // Guardar una ganada cuya reserva queda en un día cerrado (2026-11-21): la
  // lista de lo que cambia, con su casilla. No guarda nada: solo la abre.
  'v-cotizar-ganada-dia-cerrado': async () => {
    await ir('/presupuestos'); await clic(boton(/📋 Lista/)); await todoElPeriodo(); await clic(boton(/^Ganadas/));
    await abrirCotizacion('Gonzalo Contreras'); await p.waitForTimeout(1400);
    await clic(ventana().getByRole('button', { name: /Evento/ }));
    await ventana().locator('input[type=date]').fill('2026-11-07'); await p.waitForTimeout(400);
    await clic(ventana().getByRole('button', { name: /Productos/ }));
    await clic(ventana().locator('button:visible', { hasText: /^Guardar$/ }));
    await ventana().getByText('Confirmo').waitFor();
  },
  // Informe.
  'v-pago': async () => { await personaDelInforme(); await clic(boton(/Pago parcial/)); },
  'v-ajuste-del-informe': async () => { await personaDelInforme(); await clic(boton(/Descontar/)); },
  // Vendedores.
  'v-vendedor-nuevo': async () => { await ir('/vendedores'); await clic(boton(/Agregar vendedor/)); },
  'v-trato': async () => { await vendedor(); await clic(boton(/Cambiar el trato/)); },
  // La firma de cotización de un vendedor (2026-12-01): cargo, teléfono y correo.
  'v-firma-del-vendedor': async () => { await vendedor(); await clic(p.locator('div:has(> p:has-text("Firma:")) > button')); },
  'v-documento-del-vendedor': async () => { await vendedor(); await clic(boton('Cambiar', true), 0); },
  'v-transferencia-del-vendedor': async () => { await vendedor(); await clic(boton('Cambiar', true), 1); },
  // Administración.
  'v-clave': async () => { await ir('/usuarios'); await clic(boton('Cambiar', true)); },
  'v-ver-como': async () => { await ir('/usuarios'); await clic(boton(/Ver como/)); },
  'v-base-en-cero': async () => {
    await ir('/config#mantencion'); await clic(boton(/Ver qué se borra/));
    // Cuenta las filas de la planilla antes de mostrar la lista: se espera a que llegue.
    await ventana().getByText('Se borra').waitFor({ timeout: 15000 });
  },
  // Traer los datos de producción a la prueba (2026-11-24): lee las dos planillas antes de mostrar la lista.
  'v-traer-produccion': async () => {
    await ir('/config#mantencion'); await clic(boton(/Ver qué se trae/));
    await ventana().getByText('Lo que se trae').waitFor({ timeout: 15000 });
  },
  'v-importar-crm': async () => {
    await ir('/config#mantencion'); await clic(boton(/Ver qué entra/));
    // Lee las pestañas de la planilla antes de mostrar la vista previa: se espera a que llegue.
    await ventana().getByText('Días que toman cupo').waitFor({ timeout: 15000 });
  },
  // Importar colaboradores (2026-12-03): sube un Excel de ejemplo, con gente
  // inventada, y mide la vista previa.
  'v-importar-colaboradores': async () => {
    await ir('/config#mantencion'); await clic(boton(/Importar colaboradores…/));
    await ventana().locator('input[type=file]').setInputFiles(new URL('./ejemplo/colaboradores-ejemplo.xlsx', import.meta.url).pathname);
    await ventana().getByText('Entran nuevos').waitFor({ timeout: 15000 });
  },
  // Revisar los días cerrados (2026-12-07): los que no cumplen las reglas de hoy.
  'v-dias-cerrados': async () => {
    await ir('/config#mantencion'); await clic(boton(/Revisar los días cerrados…/));
    await ventana().getByText(/No cumplen|cumplen/).first().waitFor({ timeout: 15000 });
  },
  'v-comentar': async () => { await ir('/reservas'); await clic(boton(/Coméntame/)); }
};

/** Cuánto mide lo que quedó abierto, y si entra en la pantalla. */
const medir = () => p.evaluate((alto) => {
  const v = [...document.querySelectorAll('[role="dialog"]')].at(-1);
  if (v) {
    const caja = v.firstElementChild?.getBoundingClientRect();
    return { que: 'ventana', mide: Math.round(caja?.height ?? 0), cabe: v.scrollHeight <= v.clientHeight + 1 };
  }
  // Una ficha abierta: la tarjeta que contiene el botón abierto. Los bloques que
  // la rodean (`BloquePlegable`) no cuentan: en la Recepción se medía el último
  // bloque en vez de la tarjeta (2026-12-26).
  const abierta = [...document.querySelectorAll('main [aria-expanded="true"]:not([data-plegar])')].at(-1);
  // O un formulario que se abre arriba de la lista, sin botón que lo pliegue
  // (un cliente nuevo): se marca con `data-ficha`.
  const tarjeta = abierta?.closest('li, article') ?? abierta?.parentElement?.parentElement
    ?? [...document.querySelectorAll('main [data-ficha]')].at(-1);
  if (!tarjeta) return { que: 'nada', mide: 0, cabe: true };
  const r = tarjeta.getBoundingClientRect();
  return { que: 'ficha', mide: Math.round(r.height), cabe: r.height <= alto };
}, ALTO);

const pedidas = process.argv.slice(2);
const fallas = [], bajaron = [], sinAbrir = [];
const medidas = {};
for (const [nombre, abrir] of Object.entries(ESCENAS)) {
  // `VENTANAS_SOLO_FINAL=1`: solo el tramo final (otros anchos, la ficha de un cliente y Cotizaciones como vendedora).
  if (process.env.VENTANAS_SOLO_COLORES || process.env.VENTANAS_SOLO_FINAL || process.env.VENTANAS_SOLO_PANTALLAS) break;
  if (pedidas.length && !pedidas.some((x) => nombre.startsWith(x))) continue;
  // Lo que una escena intercepta no sigue en la de después.
  await p.unroute('**/api/equipo/trabajador').catch(() => {});
  try {
    await abrir();
  } catch (e) {
    sinAbrir.push(nombre);
    console.log(`  ?      ${nombre}: no se pudo abrir (${String(e.message).split('\n')[0].slice(0, 90)})`);
    continue;
  }
  // Lo que se carga al abrir (las reservas de un día) tiene que haber llegado:
  // medir un "Cargando…" —o el "Revisando el contrato…" de *Cancelar evento*—
  // daría una ventana corta que no es.
  await p.locator('[role=dialog]').last().getByText(/^(Cargando|Revisando)/).first()
    .waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
  const m = await medir();
  // Con `VENTANAS_FOTOS=<carpeta>` deja una foto de cada escena. Una ventana
  // que no cabe se fotografía entera: se alarga la pantalla lo que haga falta
  // para la foto y se devuelve a su alto (el ancho, que es el que decide el
  // diseño, no cambia).
  if (process.env.VENTANAS_FOTOS) {
    fs.mkdirSync(process.env.VENTANAS_FOTOS, { recursive: true });
    const foto = `${process.env.VENTANAS_FOTOS}/${nombre}.png`;
    if (m.que === 'ventana') {
      await p.setViewportSize({ width: ANCHO, height: Math.max(ALTO, m.mide + 24) });
      await p.waitForTimeout(150);
      await p.screenshot({ path: foto });
      await p.setViewportSize({ width: ANCHO, height: ALTO });
    } else await p.screenshot({ path: foto, fullPage: true });
  }
  const corridos = (await revisarAlineacion(p)).filter((x) => !(ALINEACION_ACEPTADA[nombre] ?? []).some((a) => x.includes(a)));
  medidas[nombre] = m.mide;
  if (SOLO_MEDIR) { console.log(`  medida  ${nombre}: ${m.que} de ${m.mide}px`); continue; }
  const anotada = NO_CABEN[nombre];
  const problemas = [];
  // **Una escena que no encontró qué medir no pasa** (2026-11-21): decía
  // *ok · nada de 0px* y nadie lo veía. Así estuvo *ficha-cliente-nuevo*.
  if (m.que === 'nada') problemas.push('no quedó nada abierto que medir: hay que arreglar la escena');
  if (!m.cabe && anotada === undefined) problemas.push(`no cabe en ${ANCHO}×${ALTO}: mide ${m.mide}px`);
  if (!m.cabe && anotada !== undefined && m.mide > anotada + 4) problemas.push(`creció: mide ${m.mide}px y estaba anotada en ${anotada}`);
  if (m.cabe && anotada !== undefined) bajaron.push(`${nombre}: ya cabe (${m.mide}px). Sácala de NO_CABEN.`);
  if (!m.cabe && anotada !== undefined && m.mide < anotada - 4) bajaron.push(`${nombre}: bajó de ${anotada} a ${m.mide}px. Anótalo en NO_CABEN.`);
  for (const c of corridos) problemas.push(c);
  // `revisarEspacio()` no se pasa por las ventanas: adentro de un formulario los
  // campos van en su rejilla a propósito, y a una ventana ya se le exige caber
  // en la pantalla. Se pasa por las pantallas enteras, más abajo.
  // Con `VENTANAS_PLAYSTATION=1` dice además lo que `revisarPlayStation()`
  // encuentra en esa escena (letra bajo 13px, botones bajo 34px, desborde).
  // No hace fallar: es para mirarlo al cerrar un cambio. El `?` chico no se
  // lista: se ve de 24px y se aprieta en 36.
  const ps = process.env.VENTANAS_PLAYSTATION
    ? (await revisarPlayStation(p)).filter((x) => !/: "\?"$/.test(x)) : [];
  const marca = problemas.length ? 'FALLA ' : !m.cabe ? 'anotada' : 'ok     ';
  console.log(`  ${marca} ${nombre}: ${m.que} de ${m.mide}px${m.cabe ? '' : ' · no cabe'}${problemas.length ? '\n           · ' + problemas.join('\n           · ') : ''}`);
  for (const x of ps) console.log(`           (PlayStation) ${x}`);
  if (problemas.length) fallas.push(nombre);
}

// **Las tarjetas del calendario, parejas por dentro** (2026-11-22). Con el
// peor caso puesto a mano: pronóstico en todos los días menos hoy, y un cupo
// de tres cifras lleno en uno de cada dos (*150/150 personas* más el tiempo
// es lo que hacía bajar un renglón). **Y hoy, exclusivo** (2026-11-22): la
// pastilla *HOY* más la palabra más larga del estado es lo que bajaba el
// estado a otro renglón (`revisarLineaDeLaFecha()`).
if (!SOLO_MEDIR && !process.argv.slice(2).length) {
  const hoyEjemplo = new Date(process.env.AYUDA_RELOJ ?? '2026-11-13T17:25:00Z').toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });
  await p.route('**/api/clima', (r) => r.fulfill({ json: { clima: Array.from({ length: 120 }, (_, i) => ({
    fecha: new Date(Date.UTC(2026, 10, 14 + i)).toISOString().slice(0, 10), simbolo: 'partlycloudy_day', max: 23, min: 9, lluvia: null, mm: 0 })) } }));
  await p.route('**/api/ocupacion*', async (r) => {
    const d = await (await r.fetch()).json();
    (d.ocupacion ?? []).forEach((o, i) => { if (o.capacidad > 0) { o.capacidad = 150; if (i % 2) { o.tomadas = 150; o.porPagar = 150; o.pagadas = 0; o.quedan = 0; } } });
    // Lo cotizado en todos los días (2026-11-26): con y sin los tramos del
    // pago, la pastilla tiene que quedar a la misma altura (`data-pareja`).
    (d.ocupacion ?? []).forEach((o) => { if (!o.presupuestos) { o.presupuestos = 1; o.presupuestadas = 20; } });
    let deHoy = (d.ocupacion ?? []).find((o) => o.fecha === hoyEjemplo);
    const molde = (d.ocupacion ?? []).find((o) => o.capacidad > 0);
    if (!deHoy && molde) { deHoy = { ...molde, fecha: hoyEjemplo }; d.ocupacion.push(deHoy); d.ocupacion.sort((a, c) => a.fecha.localeCompare(c.fecha)); }
    if (deHoy) Object.assign(deHoy, { privada: true, exclusiva: true, bloqueada: false });
    await r.fulfill({ json: d });
  });
  await ir('/reservas');
  const desparejas = await revisarTarjetasParejas(p);
  console.log(`  ${desparejas.length ? 'FALLA ' : 'ok     '} calendario: las tarjetas de cada fila${desparejas.length ? '\n           · ' + desparejas.join('\n           · ') : ', parejas por dentro'}`);
  if (desparejas.length) fallas.push('calendario');
  for (const [nombre, ruta] of [['calendario', null], ['cotizaciones', '/presupuestos']]) {
    if (ruta) {
      // **Lo cotizado, a la misma altura** (2026-11-26): también en un día sin
      // cupo. Los días cotizados del ejemplo están abiertos, así que se les saca
      // la ocupación: quedan sin abrir, al lado de un día con su barra.
      const sinAbrir = async (r) => {
        const d = await (await r.fetch()).json();
        d.ocupacion = (d.ocupacion ?? []).filter((o) => !o.presupuestos);
        await r.fulfill({ json: d });
      };
      await p.route('**/api/ocupacion*', sinAbrir);
      await ir(ruta);
      await p.unroute('**/api/ocupacion*', sinAbrir);
      const parejas = await revisarTarjetasParejas(p);
      console.log(`  ${parejas.length ? 'FALLA ' : 'ok     '} ${nombre}: lo cotizado de cada fila${parejas.length ? '\n           · ' + parejas.join('\n           · ') : ', a la misma altura'}`);
      if (parejas.length) fallas.push(`${nombre} · tarjetas parejas`);
    }
    const dobladas = await revisarLineaDeLaFecha(p);
    console.log(`  ${dobladas.length ? 'FALLA ' : 'ok     '} ${nombre}: la línea de la fecha${dobladas.length ? '\n           · ' + dobladas.join('\n           · ') : ', en una línea con hoy exclusivo'}`);
    if (dobladas.length) fallas.push(`${nombre} · línea de la fecha`);
  }
  // **Turnos y Extras: cada dato en su renglón** (2026-12-02, `CeldaMes.tsx`):
  // las reservas, el equipo, lo que falta y lo cotizado, a la misma altura en
  // toda la semana.
  for (const [nombre, ruta] of [['turnos', '/turnos'], ['extras', '/extras']]) {
    await ir(ruta);
    const parejas = await revisarTarjetasParejas(p);
    console.log(`  ${parejas.length ? 'FALLA ' : 'ok     '} ${nombre}: cada dato de las celdas${parejas.length ? '\n           · ' + parejas.join('\n           · ') : ', a la misma altura en la semana'}`);
    if (parejas.length) fallas.push(`${nombre} · tarjetas parejas`);
  }
}
// Solo contar los colores de cada pantalla (`VENTANAS_SOLO_COLORES=1`): para armar o bajar `SIN_COLOR`.
if (process.env.VENTANAS_SOLO_COLORES) {
  for (const [nombre, ruta, preparar] of PANTALLAS) {
    await ir(ruta);
    if (preparar) { await preparar(p); await p.waitForTimeout(700); }
    const col = await revisarColores(p);
    if (col.length) console.log(`  '${nombre}': ${col.length},  // ${col.slice(0, 3).join(' · ')}`);
  }
  await b.close();
  process.exit(0);
}
// **El espacio de cada pantalla** (2026-11-22): dos filas seguidas que cabrían
// en una. Solo en el computador y en una pasada completa.
if (!SOLO_MEDIR && !process.argv.slice(2).length && ANCHO >= 1024 && !process.env.VENTANAS_SOLO_FINAL) {
  await p.unroute('**/api/clima'); await p.unroute('**/api/ocupacion*');
  // `VENTANAS_SOLO_PANTALLAS=tareas`: solo las pantallas que parten con eso (con `VENTANAS_SOLO_FINAL=0` no hace falta).
  for (const [nombre, ruta, preparar] of PANTALLAS.filter(([n]) => n.startsWith(process.env.VENTANAS_SOLO_PANTALLAS ?? ''))) {
    await ir(ruta);
    if (preparar) { await preparar(p); await p.waitForTimeout(700); }
    const h = (await revisarEspacio(p)).filter((x) => !(ESPACIO_ACEPTADO[nombre] ?? []).some((a) => x.includes(a)));
    console.log(`  ${h.length ? 'FALLA ' : 'ok     '} espacio · ${nombre}${h.length ? '\n           · ' + h.join('\n           · ') : ''}`);
    if (h.length) fallas.push(`espacio · ${nombre}`);
    // **Cada sección, su color** (2026-12-02, regla del cliente).
    const col = await revisarColores(p);
    const antes = SIN_COLOR[nombre] ?? 0;
    if (col.length > antes) {
      console.log(`  FALLA  colores · ${nombre}: ${col.length} sin color${antes ? ` (anotadas ${antes})` : ''}\n           · ${col.join('\n           · ')}`);
      fallas.push(`colores · ${nombre}`);
    } else if (col.length < antes) bajaron.push(`colores · ${nombre}: quedan ${col.length} de ${antes}; baja su número en SIN_COLOR`);
    // **El mismo dato, en la misma columna** (2026-11-26, regla del cliente):
    // en toda pantalla que tenga una lista marcada con `data-columnas`.
    const c = await revisarColumnas(p);
    if (c.length) {
      console.log(`  FALLA  columnas · ${nombre}\n           · ${c.join('\n           · ')}`);
      fallas.push(`columnas · ${nombre}`);
    }
    // **Nada se sale de su marco** (2026-11-26, lo marcó el cliente: *Por
    // cobrar* se salía de su tarjeta), con cada número en su peor caso. Va
    // al final: cambia los números que se ven.
    const d = await revisarDesborde(p, { peorCaso: true });
    if (d.length) {
      console.log(`  FALLA  marco · ${nombre}\n           · ${d.join('\n           · ')}`);
      fallas.push(`marco · ${nombre}`);
    }
  }
}
// **Y en otros anchos** (2026-11-26): el número de una tarjeta se salía a
// 1440px —tres grupos de tarjetas en una fila— y las casillas de la Recepción
// a 393. Las pantallas con números grandes, del computador grande al celular
// más chico.
if (!SOLO_MEDIR && !process.argv.slice(2).length && ANCHO >= 1024) {
  const CON_NUMEROS = ['cotizaciones-lista', 'estadisticas', 'recepcion', 'dia', 'informe', 'informe-semana', 'caja', 'vendedores'];
  for (const [ancho, alto] of [[1440, 800], [1024, 600], [393, 740], [360, 640]]) {
    await p.setViewportSize({ width: ancho, height: alto });
    const malas = [];
    for (const [nombre, ruta, preparar] of PANTALLAS.filter(([n]) => CON_NUMEROS.includes(n))) {
      await ir(ruta);
      if (preparar) { await preparar(p); await p.waitForTimeout(700); }
      // **Nada se sale de lado** (2026-12-08): a 360px el marco del periodo
      // (*Personalizado*, *Lo que viene*) corría la página 13 a 16px, y nada lo
      // medía: el texto seguía dentro de su botón.
      const lado = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (lado > 0) malas.push(`${nombre}: la página se corre ${lado}px de lado`);
      for (const x of await revisarDesborde(p, { peorCaso: true })) malas.push(`${nombre}: ${x}`);
    }
    console.log(`  ${malas.length ? 'FALLA ' : 'ok     '} marco a ${ancho}px${malas.length ? '\n           · ' + malas.join('\n           · ') : ': nada se sale, con los números más largos'}`);
    if (malas.length) fallas.push(`marco a ${ancho}px`);
  }
  await p.setViewportSize({ width: ANCHO, height: ALTO });
}
// **El título de una tarjeta de números, en un renglón** (2026-12-17, lo
// marcó el cliente: *VENDIDO EN / DICIEMBRE* se doblaba en *📊 Los números*).
// En el notebook del cliente (1262) y en uno grande (1440), en las pantallas
// que tienen `TarjetaNumero`.
if (!SOLO_MEDIR && !process.argv.slice(2).length && ANCHO >= 1024) {
  const CON_TARJETAS = ['tareas-estadisticas', 'cotizaciones-lista', 'cotizaciones-lista-por-cobrar', 'cotizaciones-lista-todo', 'estadisticas', 'vendedores'];
  for (const ancho of [1262, 1440]) {
    await p.setViewportSize({ width: ancho, height: 800 });
    const malas = [];
    for (const [nombre, ruta, preparar] of PANTALLAS.filter(([n]) => CON_TARJETAS.includes(n))) {
      await ir(ruta);
      if (preparar) { await preparar(p); await p.waitForTimeout(700); }
      for (const x of await revisarTituloNumero(p)) malas.push(`${nombre}: ${x}`);
    }
    console.log(`  ${malas.length ? 'FALLA ' : 'ok     '} títulos de números a ${ancho}px${malas.length ? '\n           · ' + malas.join('\n           · ') : ': todos en un renglón'}`);
    if (malas.length) fallas.push(`títulos de números a ${ancho}px`);
  }
  await p.setViewportSize({ width: ANCHO, height: ALTO });
}
// **Las cotizaciones de la ficha de un cliente, en columnas** (2026-11-26,
// regla *el mismo dato va en la misma columna*): Gonzalo Contreras tiene dos.
if (!SOLO_MEDIR && !process.argv.slice(2).length && ANCHO >= 1024) {
  await ir('/clientes');
  await clic(p.locator('main button[aria-expanded="false"]').filter({ hasText: 'Gonzalo Contreras' }));
  const c = await revisarColumnas(p);
  const n = await p.locator('[data-columnas="historial"] [data-columna]').count();
  console.log(`  ${c.length || !n ? 'FALLA ' : 'ok     '} columnas · ficha de un cliente${c.length ? '\n           · ' + c.join('\n           · ') : !n ? ': no encontró la lista' : ''}`);
  if (c.length || !n) fallas.push('columnas · ficha de un cliente');
}
// **Los botones fijos de Cotizaciones no bajan** (2026-11-25): como Daniela,
// que tiene dos pendientes —la fila más larga del ejemplo—, al ancho de la
// prueba y a 1024, el computador más angosto.
if (!SOLO_MEDIR && !process.argv.slice(2).length && ANCHO >= 1024) {
  for (const ancho of [...new Set([ANCHO, 1024])]) {
    await p.setViewportSize({ width: ancho, height: ALTO });
    await comoVendedora(async () => {
      await ir('/presupuestos');
      const h = await revisarFilaFija(p);
      console.log(`  ${h.length ? 'FALLA ' : 'ok     '} cotizaciones a ${ancho}px: los botones fijos${h.length ? '\n           · ' + h.join('\n           · ') : ', en una fila'}`);
      if (h.length) fallas.push(`cotizaciones a ${ancho}px · botones fijos`);
      // **Las nuevas del sitio y lo sin confirmar** (2026-11-25): Daniela
      // tiene una de cada una, así que su Cotizaciones y su Clientes traen el
      // bloque *🆕 Nuevas del sitio*, la sección *🆕 Nuevos* y la marca ✉.
      if (ancho !== ANCHO) return;
      // **💰 Mis ventas** (2026-12-03): la pestaña de *Mi panel* de quien vende.
      for (const [nombre, ruta] of [['cotizaciones-vendedora', '/presupuestos'], ['clientes-vendedora', '/clientes'],
        ['tareas-mis-ventas-vendedora', '/tareas?ver=ventas']]) {
        await ir(ruta);
        const cerrar = p.getByRole('button', { name: 'Después' });
        if (await cerrar.count()) await clic(cerrar);
        if (nombre.startsWith('tareas')) {
          await p.locator('[data-mis-ventas]').waitFor();
          const col = await revisarColores(p);
          console.log(`  ${col.length ? 'FALLA ' : 'ok     '} colores · ${nombre}${col.length ? '\n           · ' + col.join('\n           · ') : ''}`);
          if (col.length) fallas.push(`colores · ${nombre}`);
        }
        const e = (await revisarEspacio(p)).filter((x) => !(ESPACIO_ACEPTADO[nombre] ?? []).some((a) => x.includes(a)));
        console.log(`  ${e.length ? 'FALLA ' : 'ok     '} espacio · ${nombre}${e.length ? '\n           · ' + e.join('\n           · ') : ''}`);
        if (e.length) fallas.push(`espacio · ${nombre}`);
        const c = await revisarColumnas(p);
        console.log(`  ${c.length ? 'FALLA ' : 'ok     '} columnas · ${nombre}${c.length ? '\n           · ' + c.join('\n           · ') : ''}`);
        if (c.length) fallas.push(`columnas · ${nombre}`);
      }
    });
  }
  await p.setViewportSize({ width: ANCHO, height: ALTO });
}
await b.close();

if (process.env.VENTANAS_MEDIDAS) fs.writeFileSync(process.env.VENTANAS_MEDIDAS, JSON.stringify(medidas, null, 1));
if (bajaron.length) console.log('\nMejoraron:\n  ' + bajaron.join('\n  '));
if (sinAbrir.length) {
  console.log(`\nNo se pudieron abrir: ${sinAbrir.join(', ')}. Si la pantalla cambió, hay que arreglar la escena.`);
  process.exitCode = 1;
}
if (fallas.length) {
  console.log(`\n${fallas.length} con fallas: ${fallas.join(', ')}.`);
  process.exitCode = 1;
} else if (!sinAbrir.length && !SOLO_MEDIR) {
  console.log('\nTodo bien: lo que cabía sigue cabiendo, los campos están alineados y no hay filas que cabrían en una.');
}
