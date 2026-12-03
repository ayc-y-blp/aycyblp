# El panel de Brasas de Lo Pirque (`panel/`)

La aplicación Next.js en Vercel, sobre la planilla del cliente: reservas,
cotizaciones, equipo, informe y cuentas. **Este archivo se separó del
CLAUDE.md de la raíz el 2026-11-12** para que lo del panel esté junto y a
mano al trabajar acá. Lo del sitio público, la reserva en línea con Shopify
y las reglas de Git siguen en el de la raíz.

## Reglas fijas del panel

Las mismas del bloque de la raíz, repetidas acá a propósito: son las que se
revisan antes de cada cambio en esta carpeta.

**Panel (`panel/`): lúdico, estilo PlayStation**
- **Lo que se aprieta se ve que se aprieta**: botones de 36px o más (44px
  lo que se usa seguido; 40px en el celular, 2026-11-21), letra de 13px o más donde hay un dato, se
  distingue por forma y no solo por color, un solo botón relleno por vista,
  y tres tamaños: hito, acción y secundario.
- **En el celular, contraste de verdad y nada que haya que adivinar** (regla
  del cliente, 2026-12-03: *"todo debe tener en el celular más contraste, los
  sub botones de filtros son difíciles de identificar, ser más rígido en los
  temas amigabilidad e intuitividad"*). Se revisa con la misma vara que lo que
  se aprieta, pero a 393px y al sol:
  - **Un filtro o un botón secundario se ve como botón**: borde de 2px que se
    note (no `/15` ni `/20`), letra a `/80` o más, y **el elegido relleno** de
    su color, con ✓ o anillo: elegido y no elegido se distinguen sin leer.
  - **Una fila de filtros o de botones hermanos va en una fila**: si no cabe,
    cede el número o una palabra, o los botones se reparten el ancho; nunca uno
    solo bajando al renglón de abajo.
  - **Lo que se usa en terreno no esconde nada**: un toque abre lo que hay que
    ver, sin pasos ni menús de más. En la duda, gana lo que se entiende sin
    capacitación.
  - Antes de cerrar un cambio, **una captura del celular** de cada pantalla
    que toca, mirada con esta vara.
- **Se juega como un videojuego, y cada sección tiene su color** (regla del
  cliente, 2026-12-02: *"distinga las distintas secciones más por colores y
  contrastes… no te debería tener que decir esto"*, y la aclaró el mismo día:
  *"es más la jugabilidad, la facilidad de interfaz de un videojuego para
  editar, agregar, cambiar cosas, que el diseño de un videojuego de los 80; el
  diseño general de nuestros paneles está estupendo, pero puedes jugar más con
  contrastes, colores"*). Son dos cosas:
  - ***Videojuego* es cómo se usa, no cómo se ve**: agregar, editar y cambiar
    algo se hace ahí mismo, de un toque, con respuesta inmediata y vuelta atrás
    (*↺ Deshacer*), sin ventanas ni pasos de más. **El aspecto del panel no
    cambia de estilo**: nada de píxeles ni adornos de juego.
  - **Cada sección de una pantalla lleva un color propio y contraste de
    verdad**: una banda rellena arriba con su ícono, su título y cuántos trae
    (`BandaGrupo` con `marcoGrupo(tono)`, en `TarjetaLista`). Dos secciones
    vecinas nunca van las dos en gris ni del mismo color. El color dice qué es
    —dorado donde se escribe, celeste lo que te toca, ámbar lo que espera,
    morado lo que mandaste, verde lo hecho—, con relleno pleno y letra que se
    lee al sol, no un tinte al 5%.
  - **Una sección nueva nace así, sin que el cliente lo pida**; una pantalla
    vieja se pasa la primera vez que se toca.
  - **Lo mide una prueba, no la memoria**: `revisarColores()`, dentro de `npm
    run ventanas`, falla si una sección nace sin su banda de color o igual a
    su vecina. Lo de antes está anotado en `SIN_COLOR` y solo puede bajar.
  - **Los títulos de secciones hermanas pesan lo mismo** (regla del cliente,
    2026-12-02: *"los títulos de secciones hermanas pesan lo mismo: fichas del
    MISMO ancho, en un renglón y con el mismo borde izquierdo. Nunca cada ficha
    a la medida de su texto, ni una doblada en dos renglones"*). Las fichas o
    bandas de las secciones que se ven juntas (los grupos de un paso, las
    secciones de una ventana) llevan **un solo ancho fijo**, el que necesita la
    más larga, con `whitespace-nowrap`, y parten en la misma vertical.
- **Flujos simples**: pocos pasos, botones a la vista en vez de
  desplegables, una frase que dice qué pasa al seguir.
- **Una tarjeta abierta cabe en una pantalla** (regla del cliente,
  2026-11-21: *"ojalá que una tarjeta siempre cae en una página… en muchos
  casos sí se puede seguir con la misma regla y a la vez que siempre se ve
  todo en una pantalla"*). Al diseñar una tarjeta, una ventana o una línea
  que se abre, se mide con Playwright que entre entera en un notebook
  —1280×650, lo que queda con la barra del navegador— y, donde se pueda, en
  un teléfono de 393×740: menos aire, el nombre al lado del campo, lo
  secundario plegado (como un ajuste guardado) o en su `?`. **Si no cabe sin
  romper la regla de arriba** —botones bajo 36px, letra bajo 13px—, gana la
  regla de arriba, y el PR dice que no cupo y cuánto mide.
  **Lo mide una prueba, no la memoria** (2026-11-21, lo pidió el cliente:
  *"¿por qué tengo que agregar yo todas las revisiones en los pop-ups… qué
  habrá que hacer para reforzar esto?"*): `npm run ventanas` abre cada
  ficha y cada ventana del panel de ejemplo a 1280×650 y **falla** si una
  que cabía deja de caber, si una anotada crece o si aparece un campo
  corrido. Va dentro de `npm run revisar`. Lo que todavía no cabe está
  anotado con su alto en `NO_CABEN` y solo puede bajar. **Una ventana o una
  ficha nueva se agrega a `ESCENAS` de `pruebas/ventanas.mjs` en el mismo PR
  que la crea**: lo que no está en la lista no se mide.
- **Las tarjetas de una fila van parejas por dentro, y el espacio se usa
  bien** (regla del cliente, 2026-11-22: *"mantén esto como regla de revisar
  los diseños respecto a estos problemas, que se desordena o verticalmente o
  horizontalmente la información dentro de una tarjeta y ocupar el espacio
  lo más eficiente posible"*). En tarjetas que se ven lado a lado —los días
  de una semana, las personas de un puesto—, **el mismo dato queda a la
  misma altura en todas**: nada baja de renglón en una y en la otra no. Se
  diseña con el peor caso —el número más largo, con todas las pastillas— y,
  si falta ancho, cede lo secundario (un tamaño, una palabra), no se dobla
  la fila. Antes de cerrar un cambio en una tarjeta se mira una fila con
  tarjetas llenas y vacías juntas. En el calendario lo mide
  `revisarTarjetasParejas()`, dentro de `npm run ventanas`, y **la línea de
  la fecha** —con *HOY* y el estado más largo, aunque la tarjeta esté sola
  en su fila— `revisarLineaDeLaFecha()`.
- **El espacio se usa bien: lo que cabe en una fila no se apila** (regla del
  cliente, 2026-11-22: *"hay mucho espacio libre… que lo anotas también como
  regla para que no te tengo que acordar todo el rato de aprovechar bien los
  espacios, y te pedí ya varias veces que lo revisas en todo el sitio"*). En
  el computador, un botón solo en su fila, una frase suelta bajo unos
  filtros o un rótulo encima de dos tarjetas chicas van **en la fila de al
  lado**, no debajo con media pantalla vacía a la derecha. **Lo mide una
  prueba, no la memoria**: `revisarEspacio()` pasa por todas las pantallas a
  1280px dentro de `npm run ventanas` y **falla** con *dos filas que cabrían
  en una*. Lo que se deja así a propósito se anota con su porqué en
  `ESPACIO_ACEPTADO`, o lleva `data-fila-propia` (un aviso que se cierra).
  **Una pantalla o una vista nueva se agrega a `PANTALLAS` de
  `pruebas/ventanas.mjs` en el mismo PR.** El celular no cambia: ahí las
  filas se apilan a propósito.
- **En una lista, el mismo dato va en la misma columna en todas las filas**
  (regla del cliente, 2026-11-26: *"deja los anuncios de contactar o envío
  alineados en una columna pero centralizado… porque es lo mismo como la de
  se cayó a la derecha"*, y *"anótalo así"*). Una pastilla, un monto, un N° o
  un botón quedan en la misma vertical —centrados o al borde— en cada fila,
  mida lo que mida el nombre de al lado; para eso **cada fila deja su lugar
  aunque esté vacío**. **Lo mide una prueba**: `revisarColumnas()`, dentro de
  `npm run ventanas`, falla si un dato marcado con `data-columna` se corre
  entre una fila y otra de la misma lista (`data-columnas`). **Una lista nueva
  con datos que se repiten fila a fila marca sus columnas en el mismo PR.**
- **Lo que explica va en su `?`, no fijo en la pantalla** (regla del
  cliente, 2026-11-21: *"vamos a capacitar a la gente y entonces después
  molesta mucho texto constante"*). A la vista quedan el dato y la acción;
  el porqué y el cómo funciona, en `AyudaCorta` o en el `?` de la pantalla.
  Un texto que se lee una vez puede ser `AvisoFijo`, que tiene su ✕. Una
  frase que dice qué pasa al apretar un botón sí se queda.
- **Los formularios van alineados** (regla del cliente, 2026-11-21: *"se
  podría alinear los campos para que los títulos estén en un orden vertical
  y los valores también, o los botones… esto también debería ser una regla
  que se revise siempre, para que se vean de forma profesional todos estos
  formularios"*). En una tarjeta, una ventana o una ficha con varios campos,
  **los nombres van en una columna y los valores en otra**: todos los
  nombres miden lo mismo, así que cada campo, cada valor y cada fila de
  botones parte en la misma vertical. Nunca un campo pegado a su nombre solo
  porque la palabra es más corta. Un segundo dato en la misma fila va a la
  derecha. Las piezas: `CampoAlLado` y `COLUMNA_ROTULO` de `LineaDelDia`;
  `rejilla-campos` y `fila-ficha` (`globals.css`) para una ficha con varios
  campos. **Antes de cerrar un cambio que toque un formulario**, se mira en
  una captura que los bordes izquierdos calcen, y `revisarAlineacion()`
  —dentro de `npm run ventanas`— avisa de un campo que salta respecto de su
  vecino, de un nombre partido en dos renglones y de dos bordes que casi
  calzan.
- **El marco de la tarjeta manda sobre lo de adentro** (regla del cliente,
  2026-11-21). El borde de afuera es el más grueso y el más oscuro, y su
  título va en negrita; lo de adentro —otra tarjeta, un botón, un campo, un
  aviso— va siempre con menos (`marcoGrupo`, `TITULO_GRUPO` y
  `marcoTarjeta(…, dentro)` de `TarjetaLista`). Y **un aviso no se dibuja
  como botón** (`Pastilla tipo="falta"`). Ver "El marco del puesto manda".
- **Un nombre se dobla, no se corta con "…"** (lo decidió el cliente,
  2026-11-21: *"se doblan en vez de cortarse"*). En una lista, el nombre de
  una persona, de un cliente o de un producto ocupa los renglones que
  necesite: *Matías P…* no dice quién es. Los botones de la fila no se
  mueven —el nombre ocupa lo que sobra— y la fila crece. Con "…" quedan solo
  un título entre flechas, un código y el texto de un botón.
  `revisarPlayStation()` avisa de un texto cortado.
- **Elegir de una lista que crece se hace con buscador** (regla del
  cliente, 2026-11-12). Los botones a la vista son para opciones fijas y
  pocas; para personas o empresas —vendedores, socios, clientes— van **dos
  botones**: el directo (*No, directo*) y otro que **abre la lista con
  buscador** (*Por un socio comercial…*), con `BuscarEnLista`. Nunca un
  botón por persona.
- **Autoguardado por defecto** (regla del cliente, 2026-11-12). Todo lo
  que se escribe se guarda solo, con el estado a la vista (*Guardando… /
  ✓ Guardado*, y *Reintentar* en rojo si falla). **Se confirma a mano
  solo** lo que: (1) mueve plata —pagos, cobros, devoluciones—; (2) toma o
  libera cupo —ganar, cancelar, soltar, ampliar, abrir o cerrar un día—;
  (3) cierra o corrige un día; (4) aprueba o rechaza algo; (5) le llega al
  cliente —mandar la cotización o el contrato—; (6) borra, desactiva o saca
  a alguien; (7) toca cuentas, roles o links; (8) cambia el nombre de algo
  que otros usan —un producto, una persona, un puesto— o la Configuración,
  que afecta al sitio público. Lo manual pregunta con una ventana que dice
  qué va a pasar; si pide motivo, queda en la bitácora. **Corregir un día
  cerrado no pide un motivo escrito** (2026-11-21): el panel arma la lista
  de lo que cambió, se confirma con una casilla y esa lista es lo que queda
  en la bitácora (ver "Corregir un día cerrado: la lista de cambios"). Vale
  para el equipo, los extras, **editar o borrar una reserva** de ese día y
  **guardar una cotización ganada** cuya reserva está en ese día.
  **Un toque con *↺ Deshacer* en vez de una segunda confirmación**
  (2026-12-02, lo pidió el cliente: *"pide muchas veces doble confirmación,
  por ejemplo, en marcar hecho"*): lo que no está en esa lista y se puede
  devolver —marcar una tarea hecha, reabrirla— se hace al apretar, y queda
  *↺ Deshacer* unos segundos. Nunca un botón que abre una caja con otro botón
  para lo mismo.
- **Las lecturas de Google son un presupuesto**: 60 por minuto para todo el
  panel. Nada nuevo lee la planilla por su cuenta: se suma a la tanda que la
  ruta ya precarga (`conLecturas()`), y el PR dice cuántas lecturas cuesta.
- **Los permisos los comprueba el servidor**; la pantalla solo deja de
  dibujar lo que la cuenta no puede.
- **Coherencia: el mismo tipo de información, con el mismo formato y el
  mismo peso en todo el panel** (regla del cliente, 2026-11-13; está también
  en la raíz). Un mismo dato se muestra con **la misma pieza** en cada
  pantalla y con la misma importancia; una pantalla puede variar el tamaño o
  cuánto muestra según su espacio, **no el formato**. Antes de dibujar algo
  se busca la pieza que ya lo muestra; si hay dos formas del mismo dato, se
  unifican. **Y un cambio de diseño se lleva a sus parecidos** (regla del
  **Y la misma estructura en las pantallas parecidas** (2026-11-26, lo
  pidió el cliente: *"el orden, estructura de diseño, columnas y filas debe
  ser coherente en todos los elementos del sitio donde se ordenan datos de una
  forma/estructura parecida"*): dos vistas de lo mismo —el calendario y la
  Lista de Cotizaciones— llevan las barras en el mismo orden (*← Volver* al
  extremo izquierdo, la acción principal a su lado, los botones que cambian
  de vista al extremo derecho y con el mismo diseño) y la misma segunda fila
  (*De quién* a la izquierda, el periodo a la derecha); y una lista con los
  mismos datos que otra los ordena en las mismas columnas.
  cliente, 2026-11-21, está en la raíz): se cambia en todas las pantallas
  que usan esa pieza en el mismo PR, o, si hay duda, se le pregunta al
  cliente nombrando cuáles. **Las piezas compartidas, hoy**:

  | Dato | Pieza |
  |---|---|
  | El título de una sección | `BandaSeccion` (con su tono) |
  | La fecha de un día, y *hoy* / *esta semana* | `FechaDia` + `MarcaAhora` (*HOY* relleno) y `MARCO_HOY` alrededor de la tarjeta o celda de hoy, con el fondo apenas iluminado (`.fondo-hoy`) |
  | El estado del día (público, privado, exclusivo, cerrado…) | `PuntoDia` / `PuntoYPalabra` y `COLOR_TARJETA` |
  | Lo cotizado (solo lo mandado) y la gente posible, ganadas, esperando, lo tuyo sin mandar | `Pastilla` / `PastillaCotizado` (con `onAbrir`, se aprieta y abre las cotizaciones del día) |
  | Las cotizaciones en curso de un día, una por fila, con sus productos | `CotizadoDelDia` (el calendario de Reservas y la página del día), con `cotizadoPorDia()` |
  | Quién gestiona una cotización o una reserva | `Gestiona` (*👤 Jorge*): se ve donde sea que se muestre una |
  | En las celdas de Turnos y Extras: las reservas (👤, `reservas`), el equipo del día y lo que cuesta en una pastilla (👥, dorado; el costo también arriba de la ventana del día), lo que falta (`alerta`) y las actividades y su costo en una pastilla (🎠, añil), cada dato en su renglón fijo | `Pastilla` tipo `reservas` / `equipo` / `alerta` / `extras`, dentro de `Renglon` (`CeldaMes.tsx`); el mes, `BandaMes` |
  | Lo que le falta a una ficha para poder pagarle: *falta su cuenta*, *falta su factura* | `Pastilla` tipo `falta`: un aviso fino, nunca con forma de botón (Informe, Vendedores, Equipo y Extras) |
  | Cómo va el pago de una reserva | `PastillaPago`; la pastilla sola, para ponerla en una línea de texto, `EstadoDelPago` (la bandeja de lo que revisa pagos) |
  | Lo de la cuenta y lo de todos | `BotonMias` / `BotonTodos` |
  | Lo que hay que trabajar en una pantalla: un botón plegable con su número | `BotonPendientes` (*🔔 Pendientes N*): Reservas y Cotizaciones; en *Mi panel*, los accesos a cada uno |
  | A quién falta pagarle y lo que revisa el encargado de pagos, en casilleros | `CasillerosPagos`, con `porPagarDe()` de `lib/porPagar.ts` |
  | De dónde viene una reserva: *🛒 Shopify · ✍ A mano · 🤝 Cotización*, se aprieta para filtrar y otra vez para soltar | `QUE_RESERVAS` y `origenDeReserva()` de `lib/estadisticas.ts` (el calendario de Reservas, la página del día y Estadísticas) |
  | Un texto fijo que explica la pantalla | `AvisoFijo` (con su ✕) |
  | Guardar | `BotonGuardar` / `AvisoGuardado` |
  | Elegir de una lista que crece | `BuscarEnLista` |
  | Escribirle al cliente por WhatsApp | `BotonWhatsApp` (o `abrirWhatsApp()`), con el saludo de `saludoAlCliente()` |
  | Cuánto boletear: bruto, retención y neto | `CajaBoleta` (link personal e informe) |
  | Un número grande con su nombre y su nota: qué preparar, cómo viene el pago, las mesas | `Azulejo` (la página del día y la cara de reservas de la ventana del equipo, con `compacto`) |
  | Una tarjeta de una lista que se abre: el marco, el + / − y el pie *▴ Cerrar* | `marcoTarjeta`, `SignoAbrir`, `PieCerrar` y `LISTA_TARJETAS` de `TarjetaLista` (Informe, Equipo, Extras, Vendedores, Clientes, Productos, Recepción, las reservas del día y las ventanas del equipo y de extras del día) |
  | Un grupo de tarjetas (un puesto en la ventana del equipo, *Actividades del día* en la de extras, los bloques de la página del día, la bandeja de lo que hay que aprobar o revisar): **el marco más marcado**, su título y las tarjetas de adentro | `marcoGrupo`, `TITULO_GRUPO` y `marcoTarjeta(…, dentro)` de `TarjetaLista`; en la página del día, `BLOQUE` y `ACCION_BLOQUE` |
  | Una sección de una ventana con su color —el pago en verde, el contrato en cielo, el seguimiento en rosado— y el próximo paso | `marcoGrupo(tono)` + `TITULO_GRUPO`: `Seccion` e `Hito` de la ventana de cotizar (pasos 2, 4 y 5); en el paso 3, *Menús*, *Extras y arriendo* y *En la cotización* |
  | La mesa —o las mesas— de una reserva | `ElegirMesas`: fichas con ✕ y las teclas con las mesas de Fudo (el formulario de reserva, *La mesa* y *✎ Editar* de la anfitriona); se muestra con `PastillaMesa`. **A un toque, sin abrir la reserva**: `BotonMesa` (*🍽 Elegir mesa* / *🍽 Mesa 11 ✎*) y `PanelMesa` (las teclas bajo la tarjeta o la línea), en la Recepción y la página del día; en el paso *Llegó*, `ElegirMesas` con `siempreAbierto` |
  | Elegir el puesto habitual de una persona | `ElegirPuesto`: un desplegable con los puestos que existen (la ficha de `/equipo` y la ficha que se abre desde el día) |
  | Lo de adentro de la línea de una persona en un día: campos, ajustes, total, *Ficha / Sacar del día*, *+ Nuevo …* | `CampoAlLado`, `AjustesDelDia`, `TotalDelDia`, `BotonesDeLaLinea` y `BotonNuevaPersona` de `LineaDelDia` (ventana del equipo y de las actividades extras) |
  | El nombre de un campo, al lado de su valor y en columna | `CampoAlLado` y `COLUMNA_ROTULO` de `LineaDelDia` |
  | Varios campos de una ficha, en columnas que calzan | `rejilla-campos` dentro de una `caja-campos`, y `fila-ficha` con su `rotulo-ficha` (`globals.css`); los datos de la transferencia, `DatosBancarios` |
  | Una ventana | `Dialogo`: en el computador parte arriba y admite algo en la línea del título (`alLado`) |
  | Cuál planilla se va a tocar, y si es producción o una versión de prueba | `CualBase` (*Dejar la base en cero*, *Importar del CRM* y *Traer los datos de producción*, que la pone dos veces: desde y a) |
  | Elegir el periodo —mes, semana, día, todo o dos fechas—, moverse con ◀ ▶ y por qué fecha se cuenta | `ElegirPeriodo`: un marco dorado con las tres cosas juntas (Cotizaciones → *Lista*, Estadísticas, Vendedores, Informe y, desde el 2026-11-24, los calendarios de Reservas y de Cotizaciones: *Lo que viene · Semana · Mes*, con la cuenta de `lib/periodoCalendario.ts`) |
| Elegir mes o semana en un link personal (sin JavaScript) | `ElegirPeriodoLink` de `mi/[token]/Periodo.tsx`: el mismo marco dorado, hecho con enlaces (trabajador, colaborador, vendedor y socio) |
  | Un número grande con su nombre, su nota y su comparación (en carrera, cotizado, reservas, ocupación…) | `TarjetaNumero` (Cotizaciones → *Lista*, Estadísticas de reservas y del equipo); en la Lista, en grupos con su marco (`GrupoTarjetas`). El número toma el tamaño que cabe (`numero-cabe`) y el `?` va en la esquina de arriba a la derecha |
  | La comisión de un vendedor: posible (ganadas sin pagar) y garantizada (pagadas y revisadas) | `GrupoComision` (`components/GrupoTarjetas.tsx`), con `ResumenComision`: Cotizaciones → *Lista* y *Vendedores*; el link personal, con sus azulejos y sin `?` |
  | El mínimo de una línea de la cotización —el show ecuestre, el arriendo— y por qué no baja | La caja bajo la línea, ámbar si se impone y gris para quien puede pasar por encima (`🐎` el show, `🏠` el arriendo), en el paso 3 de cotizar |
  | Las condiciones especiales: lo que quedó en su tope, cómo va lo pedido y el botón para pedir (también el show o el arriendo bajo su mínimo y la segunda renovación) | `lineaCondiciones` de la ventana de cotizar (en *El pago* y en *Cambios de fecha y cancelación*), `PedirCondiciones` y el aviso de la bandeja (`BandejaAprobaciones`) |
  | Dar por caída una cotización: el motivo y la confirmación | `SeCayo`, con `✕ Se cayó…` en la ventana de cotizar (en todos los pasos), al lado de cada fila de la lista y en *Esperando respuesta* |
  | A quién contactar y qué cotización mandar: la agenda del vendedor (reemplaza a *Esperando respuesta*) | `Agenda` (Cotizaciones → *Tus pendientes* con `soloHoy`, y *📋 Lista → 🗓 Agenda*), con `agendaDe(…, { unaVez })`: cada cotización en una sola sección, *📞 Contactar* o *✉ Por mandar* |
  | Lo conversado con un cliente y el próximo contacto | `NotasCotizacion` (la ventanita *🗒 Notas*, también desde la ficha del cliente) y `HistorialNotas` (la misma lista en la ficha del cliente, filtrable por cotización) |
  | La última nota y el próximo contacto | `LoConversado` (paso 4 de cotizar) y `UltimaNota` (la ficha del cliente y la Agenda); dentro del botón *🗒 Notas* de la cotización, en un renglón |
  | La empresa del cliente al lado de su nombre, donde se muestra una cotización | `EmpresaCliente` (y `nombreConEmpresa()` en una línea de texto): la Lista, la Agenda, *Tus pendientes*, la página del día, la cabecera de la cotización, *🗒 Notas*, la bandeja, el aviso del sitio y las ventas de Vendedores |
  | El día elegido para volver a contactarlo | `PastillaContacto` (📞, con `textoContacto()`): ámbar hasta el día y rojo desde el día; en la primera fila de cada cotización de la lista (al centro), y en Clientes |
  | Elegir un día con atajos: *Mañana · En 3 días · En una semana · 📅 Elegir… · Sin fecha* | `ElegirFecha` (el próximo contacto en las notas y el plazo prometido en el paso Evento) |
  | La ficha de un cliente para editarla: sus campos, el guardado solo y el nombre que se confirma | `EditarCliente` y `CamposCliente` (la ficha abierta en *Clientes* y *✎ Editar cliente* en el paso Cliente de la cotización) |
  | Los pagos de una cotización o de una reserva anotada a mano: la lista, *falta comprobante* y anotar el siguiente | `PagosEnEtapas` (paso Envío de cotizar y *💵 Los pagos* de la reserva en la página del día) |
  | Lo ya pagado de una mesa, lo que falta y cómo pagó el resto | `CobroMesa`, dentro de `MesaReserva` (Recepción y la página del día) |
  | El dinero de la caja chica: en la caja, por recibir, en manos de | `Azulejo` en `CajaChica` (y *Efectivo del día* en *Las mesas*) |
  | Qué incluye cada producto: el menú de la casa, lo común y lo que cambia en cada alternativa | `QueIncluye` y `Producto` (la cotización y el contrato), con los textos de `lib/detalle.ts` o los que trae cada línea (`detalleDe()`); se edita con `TextoDeLinea` (el *📝* de cada línea, en el paso Productos) |
  | La promoción aplicada a una cotización y cómo elegirla | `AplicarPromocion` (*🎁 Promoción…*) y la pastilla *🎁 nombre −N%* al lado del descuento sobre el total (paso Productos) |
| Lo que cobra otra empresa (el karting): aparte del total, con quién lo cobra | La pastilla *lo cobra … · aparte* en la línea, y *Aparte, lo cobra …* bajo el total con *💬 Escribirle* (ventana de cotizar); el recuadro *Aparte: lo cobra otra empresa*, con los datos de la empresa, en `TablaCotizacion` (la cotización y el contrato) |
| Una otra empresa y sus datos | `OtrasEmpresasEditor` (*Productos → 🤝 Otras empresas*), con `datosEnFrase()` / `datosDe()` de `lib/otrasEmpresas.ts` |
  | Las cotizaciones del sitio que la cuenta no ha visto, y las listas que no ha confirmado como mandadas | `AvisoCotizacionesSitio` (la portada, solo las del sitio, y Cotizaciones, las dos) |
  | Una cotización lista que no figura como mandada: la marca y la pregunta | `PastillaEnvio` de `ConfirmarEnvio` (la Lista, el día del calendario, *Sin fecha*, la Agenda y Clientes), que abre la cotización en el Envío con la pregunta de la ventana de cotizar; en el calendario, la pastilla *✉ N sin confirmar el envío* |
  | En qué paso se abre una cotización desde un dato de afuera | `PASO`, `pasoDelEstado()` y `linkACotizacion()` de `lib/pasos.ts`; en una fila que es un solo botón, `data-paso` y `pasoDelClic()` |
  | Una fila de cotización en una lista: el mismo dato en la misma columna en todas las filas (las pastillas al centro y, debajo, las alternativas; los valores, el N° y *Se cayó* a la derecha) | `fila()` de `CotizacionesVista` dentro de un `<ul className={LISTA_FILAS}>` (`filaCotizacion.ts`): la Lista, el día del calendario, *Sin fecha* y *🆕 Nuevas* |
  | Una tarjeta cerrada de Clientes: cuántas cotizaciones tiene, en su columna, y los avisos (✉, 📞, 🆕), en la columna del medio | La grilla `data-columnas="clientes"` de `ClientesEditor` (`subgrid`, con `PastillaCotizaciones`), y la de sus cotizaciones (`data-columnas="historial"`) |
  | Filtrar por una persona —un vendedor, un socio— con su buscador | `FiltroConBuscador` (y `BotonPorVendedor`, que es ese con *👤 Por vendedor…*): el buscador flota bajo el botón, sin empujar la página. El calendario y la Lista de Cotizaciones, Clientes y *🤝 Por socio…* |
  | Los botones que cambian de vista: *← Volver*, *Sin fecha*, *📋 Lista* (Cotizaciones) y *← Volver*, *📅 Reservas · 👥 Equipo* (Estadísticas) | `BOTON_VISTA` (`filaCotizacion.ts`): el marco de la vista, 3px dorado y negrita |
  | Una cotización del sitio que espera el primer contacto | `PastillaNueva` (*🆕 Nueva · promoción · hace 2 h*): el bloque *🆕 Nuevas del sitio* de Cotizaciones y *🆕 Nuevos* de Clientes |
  | Un nombre suelto —una persona, un puesto o un colaborador que está en lo guardado y no en la lista— y a quién pasarlo | `ReengancharSuelto` (*Es…* / *Pasar a…*, en Equipo y Extras) |
  | Corregir un día cerrado: el aviso de arriba y el pie con la lista de cambios y la casilla | `AvisoCierre` y `PieCorreccion` de `Correccion`, con `lib/correccion.ts`. El pie se acomoda con `modo`: `fila` (la ventana del equipo), `dosFilas` (el formulario de una reserva) y `apilado` (borrar una reserva, y guardar una cotización ganada) |
- **La ayuda siempre al día** (regla del cliente, 2026-11-13; está también
  en la raíz). Un cambio que altera algo que una ayuda describe la
  actualiza **en el mismo PR**. Cuenta como ayuda:

  | Ayuda | Dónde vive |
  |---|---|
  | El `?` de cada pantalla | `AYUDAS` en `lib/ayudas.ts` |
  | El `?` chico al lado de un número o un campo | `AYUDAS_CORTAS` en `lib/ayudas.ts` |
  | Los avisos fijos que explican una pantalla | `AvisoFijo` en cada pantalla |
  | Las misiones: texto, **captura y puntos** | `lib/misiones.ts`, `public/ayuda/*.jpg` y `puntos.json` |
  | Lo que puede hacer cada rol | `lib/poderes.ts`, `lib/roles.ts` |
  | La consulta rápida (cada pantalla con su `?`) | `lib/ayudaRol.ts` |

  **Las capturas se rehacen con `pruebas/capturas-ayuda.mjs`** contra la
  planilla de ejemplo, nunca contra datos de verdad. Si una escena del
  script ya no encuentra lo que busca, es que la ayuda quedó atrás: se
  arregla el localizador y se vuelve a sacar la foto. **Única excepción**:
  un arreglo urgente de algo roto en producción puede salir antes; la ayuda
  va en el PR siguiente, el mismo día, y el PR del arreglo lo dice.
- **La plata la cierra el encargado de pagos** (regla del cliente,
  2026-11-13; está también en la raíz). *"En movimientos muy claves el
  encargado de pagos tiene la última palabra si se trata de plata… la regla
  lo deja responsable a él."* Hay que poder responsabilizar a alguien por
  cada movimiento de caja.
  - **Anotar y respaldar es de quien corresponde**: el vendedor anota el
    cobro de su cotización y sube el comprobante; el encargado anota la
    propina y los montos del día.
  - **Confirmar es del encargado de pagos**: marcar un cobro revisado,
    registrar un pago, dar una devolución por hecha. Hoy eso es el permiso
    `pagar` (pagos, y la gerencia general y el administrador, que por ahora
    pueden lo mismo), y queda en la bitácora a su nombre.
  - **Sin complicar los flujos que ya están bien**: la confirmación no
    frena a nadie. Ganar una cotización sigue dependiendo del cobro anotado
    y del comprobante, no de la revisión.
  - **Al diseñar algo con números** se pregunta primero *¿quién lo
    confirma?*, y la respuesta por defecto es el encargado de pagos.
  - **No se cambia ningún permiso de plata sin que el cliente lo diga
    concretamente**: lo que esta regla encuentre se propone primero.
- **Antes del PR**: `npm run revisar` (tipos, lógica, presupuesto de
  lecturas, letra chica **y las ventanas**: que cada ficha y cada ventana
  quepa en 1280×650 y tenga sus campos alineados, `npm run ventanas`), una
  pasada con Playwright a 393 y 1280px con `revisarPlayStation()` de
  `panel/pruebas/playstation.mjs`, y **la pregunta de la regla de arriba:
  ¿cambió algo que una ayuda describe?** Y si se creó una ventana o una
  ficha, **¿está en `ESCENAS` de `pruebas/ventanas.mjs`?**

## En el celular: los días plegados, los filtros en una fila y más contraste (2026-12-03)

Lo marcó el cliente con dos fotos del celular: *"los filtros Shopify, mano, etc.
se ordenan en 2 filas… haz revisión completa en el sitio por celular si estas
cosas pasan en otros lados también"*; *"para el celular es mejor que… estén
colapsados los días desde el inicio y simplemente al cliquear se abre"*; y
*"todo debe tener en el celular más contraste, los sub botones de filtros son
difíciles de identificar… sumarlo como regla"* (la regla está arriba, en las
reglas fijas). Eligió, con alternativas, que un toque abra **solo ese día** y
que valga en **las tres vistas**.

- **El calendario de Reservas, bajo 1024px**: cada día es una línea
  (`DiaCompacto`, con su estado, la barra y la gente); un toque abre su tarjeta
  entera (`TarjetaDia`) ahí mismo, y ***▴ Plegar el día*** la cierra. En *Lo que
  viene*, *Semana* y *Mes*. *+ Ampliar / − Achicar* de las semanas lejanas
  queda solo en el computador, que no cambia. La frase de arriba dice *Toca un
  día para abrirlo*.
- **`FiltroOrigen`**, una pieza para *🛒 Shopify · ✍ A mano · 🤝 Cotización*
  (antes copiada en el calendario y la página del día): en el celular los tres
  se reparten el ancho, con el número bajo el nombre; el elegido, relleno.
- **Más contraste en el celular** (`globals.css`): bajo 1024px `.boton` lleva
  borde de 2px al 45% y letra al 92%, y uno apretado (`aria-pressed`) va con
  borde dorado y relleno dorado suave. Lo que una pantalla pinta con sus clases
  sigue mandando. El computador no cambia.
- **Filas que dejaban un botón suelto abajo**, repartidas: los botones de
  arriba del calendario (*Agregar reserva* a todo el ancho; *Agregar fecha* y
  *Estadísticas* lado a lado), *Tarea · Aviso · Nota para mí* y las pestañas de
  *Mi panel* (de a dos), los accesos a los pendientes y *💰 Mis ventas* (cada
  uno a todo el ancho) y *Catálogo · Promociones · Otras empresas* en
  *Productos*.
- **Lecturas, permisos y columnas**: nada. **Ayuda**: el `?` del calendario.

## A dónde se entra y a dónde se vuelve (2026-12-03)

Lo pidió el cliente: *"mi panel… debería ser… la página principal… cuando uno
entra, deberías ver tu panel. Pero después, para flujos que vienen de otros
momentos, repensar cuándo vuelvo a turnos, cuándo vuelvo a reservas, o cuándo
debo terminar de nuevo en mi panel"*. Se revisó cada entrada y cada vuelta, y
eligió, con alternativas: **Mi panel es la dirección principal** y ***← Volver*
lleva a donde se venía, con su nombre**.

- **`/` ya no es el calendario: manda a la pantalla de entrada de cada cuenta**
  (`app/page.tsx`, `pantallaDeEntrada()` en `lib/volver.ts`): *Mi panel* para
  quien lo tiene; la anfitriona, la Recepción. Así caen en el mismo lugar
  escribir la clave, **abrir el panel con la sesión ya abierta** (que caía en
  Reservas), el logo, *Ver como*, pasar a la otra empresa y *No, ir a mi panel*
  de la ayuda (que decía *mi panel* y llevaba a Reservas).
- **El calendario de Reservas vive en `/reservas`** (el botón del menú, la vuelta
  del día, Estadísticas, los accesos de Mi panel, las misiones). **Un link viejo
  con consulta** (`/?ver=mes&en=…`, `/?pendientes=1`, `/?casillero=…`) va a
  `/reservas` con la misma. Se fueron del middleware los dos casos de quien no
  veía el calendario: lo decide la portada.
- **La página de un día vuelve a donde se venía** (`vueltaDesde()`): por la
  página anterior (`document.referrer`), solo si es del mismo panel, el botón
  dice ***← Mi panel***, ***← Turnos***, ***← Extras***, ***← Equipo***, ***←
  Recepción***, ***← Cotizaciones***, ***← Clientes***, ***← Informe***, ***←
  Caja*** o ***← Estadísticas***. De un día a otro se conserva la de antes
  (`blp-volver-dia`, en `sessionStorage`); desde el calendario o escribiendo la
  dirección, ***← Calendario***, a la semana o al mes que se miraba, como antes.
  Nunca se navega a la dirección anterior tal cual: solo a la pantalla que nombra.
- **Lo demás no cambia**: las ventanas se cierran donde se abrieron, y
  *← Volver* de Cotizaciones y Estadísticas sigue igual.
- **Lecturas de Google, permisos y columnas**: nada. **Ayuda**: el `?` de *Mi
  panel* y el del día. **Pruebas**: las rutas del calendario en
  `ventanas.mjs` y `capturas-ayuda.mjs` pasaron a `/reservas`.

## Importar colaboradores desde un Excel (2026-12-03)

Lo pidió el cliente con el Excel de los jinetes del show ecuestre (12 personas,
con su cuenta para transferirles): *"analiza lo corto y luego preparar para
importación a actividades extra"*. Eligió, en preguntas con alternativas: **un
importador en el panel** (con vista previa y bitácora) en vez de pegar filas a
mano en la planilla; **el tipo de cuenta y el número tal como vienen** (*vista*
con el RUT como número queda *Cuenta vista*, no *Cuenta RUT*); y **una fila sin
departamento entra sin actividad**.

- ***🎪 Importar colaboradores…***, en Configuración → Mantención, debajo de
  *Importar del CRM*. Solo el administrador (`mantencion`), como el otro
  importador. La ventana (`ImportarColaboradores`): *⬆ Elegir el Excel…*, la
  vista previa, *Revisé lo que entra* y *📥 Importar N nuevos · N cuentas*.
- **El Excel se lee en el navegador** (`lib/xlsx.ts`) y **no pasa por una
  pestaña de paso**, al revés que el del CRM: son datos bancarios, y así no
  queda una copia suelta en la planilla. Se lee la primera hoja con una columna
  *Nombre*; las demás se reconocen por su título, con los nombres con que
  suelen venir (`ALIAS`: *departamento* o *rol* es la actividad, *N| de
  cuenta* el número). Una columna que no se reconoce se ignora. **El Excel del
  cliente se sube tal cual.**
- **Qué se escribe** (`lib/importarColaboradores.ts`, con pruebas):
  - el banco como en la lista del panel (`bancoNormal()`: *estado* →
    *BancoEstado*, *Tenpo Prepago* → *Tenpo*; uno desconocido, como vino);
  - el tipo de la lista cerrada (`tipoNormal()`: *vista* → *Cuenta vista*; uno
    desconocido, en blanco y con aviso);
  - el número tal como viene; el RUT sin puntos, y *el RUT no calza* si su
    dígito no calza;
  - la actividad como ya la tiene otro colaborador (*Show ecuestre*).
  - **Entran activos, sin monto habitual ni link personal**: el monto es una
    tarifa y no se inventa; el link se crea en su ficha.
- **Los que ya están** (mismo nombre o mismo RUT), en secciones de color:
  ***🆕 Entran nuevos*** (verde); ***✎ Se completa su cuenta*** (celeste: ya
  estaba sin número de cuenta y se le completa lo que estaba en blanco, sin
  cambiarle el nombre); ***⚠ Tienen otra cuenta: no se tocan*** (ámbar: se
  cambia en su ficha, mirándola); ***✓ Ya estaban*** (morado: la misma cuenta,
  o una fila que repite otra). **Se puede importar dos veces**: lo que ya entró
  no se duplica.
- **La vista previa no muestra el RUT ni el número de cuenta**: nombre,
  actividad, banco, tipo y lo que conviene mirar. **La bitácora**, solo nombres
  (*Importó colaboradores · nuevos (4): … · no se tocó, ya tiene otra cuenta:
  …*).
- **Ruta `/api/mantencion/importar-colaboradores`**: `PUT` es la vista previa
  (una lectura, `Colaboradores`) y `POST`, con `confirmado`, vuelve a armar el
  plan con la pestaña leída en ese momento y escribe la lista entera de una vez.
- **Permisos y columnas**: nada nuevo. **Ayuda**: el `?` de Configuración.
  **Ventanas**: `v-importar-colaboradores`, con un Excel de ejemplo de gente
  inventada (`pruebas/ejemplo/colaboradores-ejemplo.xlsx`): 531px a 1280×650.
- **De paso**: las pruebas de *Borrar una alternativa* habían quedado después
  del `process.exit` de `lib/prueba.ts` y no corrían; se movieron antes, y
  pasan.

## *💰 Mis ventas* en *Mi panel*, y los pendientes arriba (2026-12-03)

Lo pidió el cliente: *"a los vendedores se debería mostrar todo lo del link
personal también en su botón mi panel"*; eligió, con alternativas, **una pestaña
nueva**. Y el mismo día, con una foto de *Mi panel*: *"intercambiar pendientes y
mensaje/tarea"*.

- **La pestaña *💰 Mis ventas***, la última de *Mi panel*, en rosado (el color
  de las cotizaciones) y sin número: no es una lista de pendientes. Trae **lo
  mismo que el link personal del vendedor**: el trato, *Lo que gané* con *Mes ·
  Semana* y ◀ ▶, lo que ganó, lo pagado y lo que falta, la comisión posible y
  garantizada, la boleta o la factura, evento por evento, lo
  que le pagaron y *Lo que viene*.
- **Es la misma pieza** (`VistaSocio` de `mi/[token]/Socio.tsx`), con
  `enPanel`: sin el nombre arriba (lo dice la banda) y, en el computador, en dos
  columnas —el trato, el periodo y los números a la izquierda; el documento,
  evento por evento y lo pagado a la derecha—. En el celular, una debajo de la
  otra, como el link. La pieza ya no recibe el token sino `enlace(q)`, la
  dirección con la consulta.
- **Se mueve con los mismos enlaces del link** (`?p=…`, `?v=viene`), que en el
  panel apuntan a `/tareas?ver=ventas&p=…` (`enlaceMisVentas`) y `MisVentas` los
  atrapa al apretarlos: cambia el periodo sin recargar ni leer la planilla otra
  vez, y la dirección queda al día. `/tareas?ver=ventas` abre la pestaña.
- **La ficha es la de *Vendedores*** (`GET /api/vendedores/mio`): se busca por
  el usuario de la cuenta (`fichaDe()`), no por el token del link. Lo ve **quien
  vende** (`cuentasQueVenden()`); a quien no, la ruta responde `{ vende: false }`
  y la pestaña no se dibuja. Con *👤 Por persona…* elegido, tampoco. Viajan solo
  sus ventas, sus pagos de comisión y sus boletas; de la ficha, sin la cuenta
  bancaria, la factura ni el token.
- **Lo pagado es solo lo de comisión**, en la pestaña y desde ahora también en
  el link personal (antes el link contaba cualquier pago a ese nombre): lo mismo
  que cuenta *Vendedores*.
- **El acceso, en la fila de los pendientes** (el mismo día, lo pidió el
  cliente con una foto: *"tiene que estar en un lugar más destacado"*; eligió
  con alternativas *"en la misma fila de pendientes"*): ***💰 Mis ventas →***,
  un botón rosado del mismo tamaño que *🔔 Pendientes de Reservas · de
  Cotizaciones* (`BOTON_PENDIENTES`), al lado de ellos. Abre la pestaña y baja
  hasta ella; apretado queda relleno. **Ya no va entre las pestañas**, para no
  estar dos veces.
- **Los pendientes van arriba**: *🔔 Pendientes de Reservas · de Cotizaciones*
  (y, para pagos, los casilleros de por pagar) quedan bajo la banda de *Mi
  panel*, y la caja *Escribir* debajo, antes de las pestañas.
- **Lo que se encontró en el camino**: la vendedora con *Liquidación* en
  *Vendedores* que veía *Tu boleta* en su link. En el panel de ejemplo, la misma
  ficha muestra *Tu liquidación* en el link: el código lee bien. Lo más probable
  es que la página se abrió antes del cambio, o que en `Vendedores` haya dos filas
  suyas (una con el token y la boleta). *💰 Mis ventas* lee la fila de
  *Vendedores*, así que ahí no puede pasar.
- **Lecturas de Google**: una tanda al abrir *Mi panel*, solo para las cuentas
  que cotizan (`presupuestos`). Cambiar el periodo, ninguna. **Permisos y
  columnas**: nada nuevo. **Ayuda**: el `?` de *Mi panel*. **Ventanas**: la
  pestaña como vendedora (`tareas-mis-ventas-vendedora`: colores, espacio y
  columnas).

## Borrar una alternativa de una cotización (2026-12-02)

Lo pidió el cliente: *"falta poder eliminar alternativas dentro de la
cotización, pasa que uno prepara dos o tres alternativas pero al final el
cliente decide antes y solo se debe poder borrar la alternativa para que no
aparezca en la cotización misma"*. Hasta ahí había un *Borrar* solo al pie del
paso Envío, que decía *¿Borrar esta cotización?* aunque borraba la alternativa
abierta, cerraba la ventana entera, dejaba sus pagos sueltos y, si el link que
tenía el cliente era el de esa alternativa, el link dejaba de abrir. Se le
propuso con alternativas y eligió **borrarla de verdad**.

- ***🗑 Borrar la B***, **pegado a la pestaña de la alternativa abierta**, en
  la fila *Alternativas* de todos los pasos (desde el 2): se ve cuál se borra.
  En el computador es solo el ícono (con *Borrar la alternativa B* al pasar el
  mouse) para que la fila no baje a otro renglón; en el celular dice *🗑 Borrar
  la B*. No sale en una ganada, en una cancelada ni cuando queda una sola: ahí
  sigue el *Borrar* del pie, para la cotización entera, que ya no aparece con
  varias alternativas.
- **Pregunta antes** (borra): *¿Borrar la alternativa B ($3.670.000)? Sale de
  la cotización y del link del cliente; queda la A, y sus pagos pasan a ella. No
  se puede deshacer.* La ventana sigue abierta en la que queda, y las letras se
  reordenan (si se borra la B de A, B y C, la C pasa a ser la B).
- **Lo que pasa en el servidor** (`DELETE /api/presupuestos`,
  `alBorrarAlternativa()` en `lib/cotizar.ts`, con pruebas):
  - **la que queda** es la ganada si hay, si no la primera que sigue en
    carrera, si no la primera;
  - **sus pagos pasan a la que queda** (`moverCobros()`, el mismo de ganar): son
    del evento;
  - **su link sigue abriendo**: el token de la borrada (y los que ella ya
    juntaba) va a la columna nueva **`Otros links`** de la que queda, y
    `porToken()` también busca ahí. Así el link que el cliente ya tiene abre la
    cotización con lo que queda;
  - las notas van por grupo y no se pierden; la bitácora dice *Borró una
    alternativa · N° … · la B · queda la A · 1 pago pasa a ella*.
- **Al crear una alternativa, sus *Otros links* no se copian**: quedan en la de
  origen.
- **Con alternativas, *🗒 Notas* es un poco más angosto** en el computador
  (28rem en vez de 36rem): le deja ancho a las pestañas, al 🗑 y a *+
  Alternativa C* (en el computador dice así, sin *Crear*, con dos o más). La
  ventana mide lo mismo con o sin alternativas.
- **Columna nueva al final de `Presupuestos`: `Otros links`** (tokens con
  `|`). **Lecturas de Google**: borrar una alternativa, la de `Cobros` para
  mover sus pagos (ninguna más al abrir nada). **Permisos**: ninguno nuevo
  (borra quien puede editar esa cotización, como siempre). **Ayuda**:
  `alternativas`.

## Los pagos en etapas, con su comprobante (2026-12-02)

Lo pidió el cliente: *"puede pasar que pagos que llegan en distintas etapas,
una primera transferencia con un comprobante, luego viene otro comprobante con
transferencia… y después se paga el resto… diséñalo, por favor, flexible y que
funcione sin errores… anticipo o segundo o tercer anticipo y luego pago
total"*. Eligió, en preguntas con alternativas: **una sola pieza para la
cotización y la reserva anotada a mano**; **numerados solos**; **sin
comprobante se anota y queda marcado**; y **un pago de más se guarda y se
avisa**.

- **`PagosEnEtapas`** (`components/PagosEnEtapas.tsx`), la misma en los dos
  lugares:
  - arriba, *Pagado $X de $Y · Falta $Z*, *✓ Pagado completo* o ***⚠ Pagó $X
    de más*** (`estadoCobros().deMas`);
  - la lista, una fila por pago: su nombre, la fecha del pago, cómo pagó, quién
    lo anotó y el monto en su columna (`data-columnas="pagos"`); *📎 Ver
    comprobante* o la marca ***falta comprobante*** (`Pastilla tipo="falta"`,
    `faltaComprobante()`: no en efectivo, ni en lo *Anotado antes*), *📎 Subir
    comprobante* en cada fila y *Deshacer* (pregunta);
  - para anotar el siguiente, **a la vista mientras falte algo** (con todo
    pagado, *+ Anotar otro pago*): **Monto** con *Anticipo $X* y *Todo lo que
    falta $X*; **Nombre**, que se pone solo y se puede cambiar; **Pagó el**, la
    fecha del pago, que parte en hoy —nunca después de hoy, lo rechaza también
    el servidor—; **Cómo pagó** con *Transferencia · Efectivo · Tarjeta*; y el
    **comprobante** en el mismo paso, opcional. El botón dice *✓ Anotar 2º
    anticipo · $50.000*. **Mover plata se confirma con su botón**: nada se
    guarda solo.
  - **Un error se dice al lado de lo que se apretó**. Si el pago se anota y el
    comprobante no sube, el pago queda y su fila dice que falta.
  - Las fotos se achican antes de subir (`achicarFoto()`).
  - `dosColumnas`: en la página del día, la lista a la izquierda y el
    formulario a la derecha en el computador.
- **El nombre, solo** (`nombreDelPago()` en `lib/cobros.ts`): *1º anticipo*,
  *2º anticipo*… según cuántos pagos hay antes, y el que completa el total es
  ***Pago final*** (***Pago total*** si es el único). Una devolución y lo
  *Anotado antes* no cuentan en el número. Si la pantalla lo manda en blanco,
  **lo pone el servidor** con los pagos que tiene él. **El concepto pasó a ser
  texto libre** (hasta 40 letras); los de siempre (*Anticipo*, *Saldo*,
  *Devolución*…) se escriben siempre igual.
- **En la cotización**: reemplaza a *✓ Anticipo recibido / ✓ Pagó todo / Otro
  monto*, que dejaban de verse con todo pagado, anotaban siempre con la fecha
  de hoy, pasaban un nombre propio a *Otro* y hacían dos cobros para *pagó
  todo*. Los atajos de los hitos (*✓ Anticipo recibido*, *✓ Pagó el saldo*)
  anotan sin nombre. Lo pagado en otra alternativa cuenta como antes
  (`pagadoAntes`), y la revisión de cada pago por pagos sigue igual.
- **En la reserva anotada a mano** (*💵 Los pagos*, en la reserva abierta de la
  página del día; no en una de Shopify ni de una cotización, ni en un canje):
  - **Sus pagos van a `Cobros`**, con la columna nueva **`ID Reserva`** (al
    final, se agrega sola). Un cobro es de una cotización o de una reserva,
    nunca de las dos (`cobrosDeReserva()`).
  - ***Pagada / Abonada / Por pagar* sale de sumarlos contra el monto**
    (`actualizarPagoDeReservaAMano()`), con las marcas de siempre
    (`marcasDePago()`): cada pago nuevo le llega a pagos para revisar la
    reserva, como hasta ahora. Una que liberó su lugar no se toca.
  - **Lo que ya tenía anotado** (*Abonó* o *Pagada*) se ve como *Anotado
    antes*, y pasa a ser un pago de verdad la primera vez que se anota otro
    (`pasarLoAnotadoAPago()`), así la suma sigue diciendo lo mismo.
  - **Al anotarla *Pagada* o *Abonada* nace con su primer pago**
    (`primerPagoDeReserva()`), con la fecha de hoy y *falta comprobante*.
  - **Editarla con pagos ya no cambia el estado a mano**: el formulario muestra
    lo pagado y el servidor descarta *estado* y *abonó*; si cambia el monto, se
    vuelve a sacar de la suma. Lo que libera el cupo sí pasa.
  - **Quién** (`porQueNoAnotaPago()`, `lib/pagosReserva.ts`): quien puede tocar
    la reserva (`puedeTocarReserva()`) y la anfitriona de hoy en adelante.
  - **Ruta nueva `/api/reservas/pagos`**: `GET ?id=`, `POST` (devuelve el `id`
    del pago, para subirle el comprobante) y `DELETE` (uno que pagos revisó lo
    deshace solo pagos). Queda en la bitácora con el día del pago.
- **El comprobante** (`/api/presupuestos/cobros/comprobante`, la misma ruta):
  el de un pago de reserva va a su carpeta de Drive, *Reserva AAAA-MM-DD –
  nombre*, y lo ven quien puede anotarle pagos y quien hace los pagos.
- **Lecturas de Google**: `/api/reservas` suma `Cobros` a su tanda (ninguna
  más) y manda `pagos` a quien ve la plata de esa reserva (la misma regla de
  `recortarReserva()`). Anotar un pago de reserva, una tanda; editar una
  reserva a mano que toca la plata, una lectura de `Cobros`. **Permisos**:
  ninguno nuevo. **Ayuda**: `pagosCliente` al día y una nueva, `pagosReserva`. **Ventanas**: `ficha-reserva-pagos`.
- **El panel de ejemplo**: *Grupo Sofía Paredes* (viernes 13) abonó en dos
  transferencias, la segunda sin comprobante.

## Promociones por precio, y productos *Solo en promociones* (2026-12-02)

Lo pidió el cliente con la presentación del curso de parrilla de Asados &
Corderos, para la promoción *Combate de Parrillas*: *"agregues a la sección
tramos en promociones la posibilidad de, en vez de dar solo descuento por
porcentaje, agregar distintos tramos con distintos precios totales. Y además
este producto no debería aparecer como producto en cotizaciones… sino solo
dentro de esta promoción… una casilla donde confirmo producto solo disponible en
promoción"*. Eligió, en preguntas con alternativas: **precio por persona por
tramo, de lunes a viernes y de sábado y domingo, todo editable**; la lista de lo
que incluye el curso **en el sitio y al inicio de *Qué incluye***; la foto de
**los dos parrilleros** (`imgs3/asador-completo.jpg`); y el nombre **Combate de
Parrillas**.

**El producto: *Solo en promociones*** (`Menu.soloPromo`)
- Un interruptor más en la ficha de *Productos*, que sale con *Se puede
  cotizar* encendido (sin eso no se cotiza de ninguna forma, y
  `limpiarProducto()` lo apaga). Los interruptores van de a cuatro en el
  computador.
- **No sale entre los botones del paso Productos de cotizar** (`paraCotizar()`)
  **ni al anotar una reserva** (`paraReservar()`). **Sí se elige en una
  promoción** (`menusParaPromo()`, `extrasParaPromo()`) y entra a la cotización
  cuando se aplica esa promoción, del vendedor o del sitio. En la cotización es
  una línea más: se edita como cualquiera.
- Columna nueva al final de `Menús`: **`Solo en promociones`** (`sí` o en
  blanco).

**La promoción: *Por descuento · Por precio***
- En la ficha de una promoción, en la línea del título de *🏷 Condición*, dos
  botones —*Por descuento* y *Por precio*— y *+ Otro tramo*. **Por precio**,
  los tramos son una tabla: *Desde · Lun a vie · Sáb y dom*, con los nombres
  una vez arriba (con el nombre en cada fila, cada tramo se doblaba en dos
  renglones). Pasar a *Por precio* parte con el precio del menú elegido; hasta
  seis tramos; un precio en blanco toma el del otro día.
- **Rige el tramo más alto que alcanza el grupo, con el precio del día**
  (`precioDelTramo()`, `esFinDeSemana()`): sábado o domingo, el de fin de
  semana; de lunes a viernes, el otro; **sin día exacto, el de fin de semana**
  (el más alto: lo que se promete sin fecha no queda corto).
- **El precio del tramo es el del menú de adultos**, por persona y escrito como
  el producto (neto si es *+ IVA*). **No hay descuento**: el primer tramo es el
  mínimo, y `Descuento` y `Más tramos` quedan en blanco (`limpiarPromocion()`).
  Los niños, lo que se incluye y lo que se suma van con su propio precio.
- Columna nueva al final de `Promociones`: **`Precios por tramo`**
  (`10:90000:100000 | 21:85000:95000`). En blanco, la promoción va por
  descuento, como antes (`porPrecio()`).
- **En la cotización del vendedor** (`aplicarALineas(…, fecha)`): su menú entra
  —o queda, si ya estaba— con el precio del tramo y del día. La pastilla dice
  *🎁 Combate de Parrillas · $85.000 c/u*, y si el grupo cambia de tramo o
  cambia el día, ***Usar $X*** pone el precio que corresponde (no lo cambia
  solo: el precio se negocia). *🎁 Promoción…* dice *Con 25 personas, $85.000
  por persona en Combate de Parrillas (de lunes a viernes)*.
- **En el sitio** (`cotizarPromocion()`, `promocionesParaElSitio()`): cotiza con
  el precio del tramo, aunque el producto no tenga precio en el catálogo, y
  manda `precios`; el *desde* es el precio más bajo de la tabla. Un
  `cotizador.js` de antes ve el menú con ese precio y el total que calcula el
  panel, que es el correcto. Lo del sitio, en el `CLAUDE.md` de la raíz, "El
  cotizador de promociones".
- **Lecturas de Google, permisos**: nada nuevo. **Ayuda**: el `?` de
  *Productos*, `promoCondicion`, `promoEnCotizacion` y una nueva,
  `promoPrecios`. **Ventanas**: `ficha-promocion-precio`.
- **El panel de ejemplo**: el producto *Combate de Parrillas* (solo en
  promociones, con su *Qué incluye* y sus *Bebestibles*) y la promoción PR-02
  por precio, con los tres tramos de la presentación.

## La mesa, a un toque: en la tarjeta y al marcar *Llegó* (2026-12-01)

Lo pidió el cliente con una foto de la página del día: *"elegir mesa debería
estar más visible, más accesible, sobre todo también para anfitriona, lo usará
bastante y al inicio de recibir los clientes"*. Hasta ahí, la mesa se elegía
dentro de la reserva abierta, en el bloque *La mesa*, que en la Recepción salía
recién después de marcar *Llegó* y abrir la tarjeta con +. Eligió, en preguntas
con alternativas, **en la tarjeta, sin abrirla** y **al marcar Llegó**.

- **`BotonMesa`** (`components/MesaRapida.tsx`): ***🍽 Elegir mesa***, con borde
  dorado para que se vea que falta, o ***🍽 Mesa 11 ✎*** si ya tiene. Abre
  **`PanelMesa`** bajo la tarjeta o la línea: las teclas con las mesas de Fudo,
  por salón, y ***Listo***, que guarda una sola vez (también Escape). No flota:
  las tarjetas recortan lo que sale de su borde.
- **En la Recepción**, en cada tarjeta, al lado de *✓ Llegó / ✕ No vino* (en
  el computador, en la misma fila; en el celular, en su propio renglón, a todo
  el ancho). En una que ya llegó, junto a *🧾 Valor final* y *Cambiar*, con lo
  que llegó en su renglón. **También antes de abrir la recepción**, para
  dejarlas listas: el servidor ya dejaba guardar la mesa antes de la apertura.
  No sale en una que no vino, en un día cerrado ni con *Ver como*, ni en una que
  llegó y está abierta con + (ahí la mesa está en su bloque *La mesa*, y así la
  ficha del cobro sigue en 638px). Con el botón a la vista, la pastilla *Mesa
  11* del nombre no se repite.
- **Al apretar *Llegó*, lo primero es la mesa** (`ElegirMesas` con
  `siempreAbierto`, `data-mesa-llegada`): sin mesa, las teclas abiertas, y **la
  primera que se aprieta las pliega** (*🍽 Mesa 5 · Cambiar mesa*), así *✓ Sí,
  las N* queda a la vista; con *Cambiar mesa* se quedan abiertas para sumar
  otra. Si ya tenía mesa, se ve plegada. **Se guarda con la llegada**, en la
  misma escritura (`llegoCon()`), solo si cambió; el aviso dice *· mesa 5*.
- **En la página del día**, en la línea de cada reserva, antes de *✓ Vino / ✕
  No vino*, para quien asigna mesas (`puedeMesa` o `puedeAsignarMesa`: la
  anfitriona de hoy en adelante, el encargado de turno y los de arriba). **La
  columna de la mesa pasa de adentro de la línea a ese lugar**
  (`data-columna="mesa"`, 10rem), y una que no vino muestra la suya ahí, sin
  botón. Para quien no asigna, la columna sigue como estaba.
- **`ElegirMesas` ganó `siempreAbierto`**: solo las teclas, sin botón, fichas
  ni *Listo*, y avisa en cada toque (`onCambio(valor, deTecla)`). Sin Fudo, el
  campo de siempre. *La mesa* (al lado del valor final), el formulario y *✎
  Editar* siguen igual.
- **Lecturas de Google**: ninguna más que antes al abrir las teclas (la de las
  mesas tomadas del día, solo con Fudo encendido). **Ningún permiso ni
  columna.** **Ayuda**: `numeroMesa`, el `?` de la Recepción y dos misiones con
  su foto (*Tu pantalla: la recepción* y *Llegó*).
- **Probado en el panel de ejemplo con el Fudo de mentira**, como anfitriona, a
  1280 y 393px: elegir la mesa desde la tarjeta, la llegada con la mesa (se
  pliega al elegir y se guarda con *Sí, las N*) y la línea de la página del día.

## Cada pago por revisar dice cuánto se pagó (2026-12-01)

Lo pidió el cliente con una foto de *Pagos por revisar* (*Anfitriona anotó el
pago de Danae Gamboa · sábado 28 de noviembre ✓ Pagada*): *"muestra también el
total de lo que ha pagado en esa vista"*. La fila ponía el monto solo si la
reserva lo tenía; una sin monto —quien comió a la carta, o una anotada sin
precio— salía sin cifra, y pagos no sabía qué estaba revisando.

- **Cada pago de reserva dice cuánto** (`pagadoDe()` en `lib/aprobaciones.ts`,
  con pruebas), en negrita al lado del nombre:
  - **el monto** de la reserva, como antes;
  - **sin monto, el valor final de la mesa**, con *total de la mesa* al lado
    (lo que anotó quien cerró la mesa);
  - **si no está en ninguna parte**, ***sin monto anotado*** en ámbar: se
    corrige en la reserva (*Ver la reserva →*). No se calcula uno.
  - Una **abonada** sigue con su total ahí y lo abonado en la pastilla; un
    **canje** no lleva cifra (su nota dice *Canje*); lo **cobrado en la mesa**,
    como antes, ahora en negrita.
- **El casillero *Pagos por revisar* suma lo pagado** (`totalPagado()`): *$274.000
  pagado · reservas, descuentos, acuerdos y caja*, como el monto de los
  casilleros de por pagar. Suma lo que pagaron las reservas de la lista (lo
  abonado, lo cobrado en la mesa, el monto o el total de la mesa); una sin monto
  no suma. **A 1280px ese casillero usa dos renglones** para su nota; los cuatro
  siguen del mismo alto.
- **Es la misma pieza en todas partes** (`BandejaAprobaciones`): la fila sale
  igual en los casilleros de pagos, en la bandeja de la portada para la
  gerencia y el administrador, y en la página del día.
- **Ninguna lectura, permiso ni columna**: el valor final ya venía con la
  reserva. **Ayuda**: el `?` del calendario.

## 🔔 Pendientes, los casilleros de pagos y *Mi panel* primero (2026-12-01)

Lo pidió el cliente en dos mensajes. Para el encargado de pagos: *"¿les llegan
notificaciones… si hay trabajadores no pagados dentro de una semana?… hay que
estructurarlas para que él tenga fácil acceso a los distintos tipos…
trabajadores por pagar, actividades extras por pagar, vendedores por pagar, y
edición de datos… para que simplemente pueda trabajar pendiente tras
pendiente"*. Y para todos: *"en vez de un pop-up, que sea un botón muy visible,
pendientes, colapsable, y cuando abres pendientes tienes todas las
notificaciones… aplicarlo para todas las notificaciones y por ende mi panel
debería ser el primer botón en el menú"*. Eligió, en preguntas con
alternativas: el botón **en cada pantalla y en Mi panel**; el pop-up, **solo
para las nuevas del sitio**; **cerrado, con su número**; y **caer en Mi panel
al entrar**. Y que los casilleros de pagos los vea **solo el encargado de
pagos** (*"la gerencia no tiene que ver estos avisos… tiene que concentrarse
en otra cosa"*), contando **desde el lunes siguiente**.

- **`BotonPendientes`**: *🔔 Pendientes N*, de 48px y marco de 3px, ámbar o
  rojo si algo está atrasado. **Parte cerrado**; lo de adentro se dibuja
  siempre (escondido), porque hay piezas que cuentan lo suyo al montarse. Sin
  nada, no se dibuja. `?pendientes=1` en la dirección lo trae abierto.
- **Reservas** (`CalendarView`): adentro, la bandeja de lo que hay que aprobar
  o revisar (`BandejaAprobaciones`) y los avisos de tareas y comentarios. El
  número suma todo.
- **Cotizaciones**: `Pendientes` con `enFila` dejó de ser una fila de pastillas
  sueltas (que había que medir si cabían, `usarCabeEnLaFila()`, que se fue) y
  es **un solo botón** en la fila; abierto, las pastillas y su lista van
  debajo, a todo el ancho. Suma un pendiente nuevo, ***✉ N listas sin
  confirmar el envío***, que abre cada una en el Envío con la pregunta.
- **La ventana al entrar a Cotizaciones** (`AvisoCotizacionesSitio`) recibe
  solo las cotizaciones nuevas del sitio: *Listas que no figuran como
  mandadas* pasó a Pendientes.
- **Los casilleros del encargado de pagos** (`CasillerosPagos`, solo
  `rol === 'pagos'`; el administrador los ve con *Ver como*):
  - ***Trabajadores · Extras · Vendedores por pagar***: a cuántas personas y
    cuánto falta, **lo trabajado hasta el domingo de la semana pasada**
    (`corteDePago()`), con *atrasado* en rojo si viene de antes de esa semana.
    Cada uno abre el Informe en ese periodo, con *Por pagar* y su sección
    (`/informe?ver=porpagar&seccion=…&desde=…&hasta=…`).
  - ***Edición de datos*** (tarifas y tratos por confirmar), ***Pagos por
    revisar*** (reservas, descuentos, acuerdos y caja) y ***Por aprobar***:
    los avisos de la bandeja, repartidos (`casilleroDe()`). Apretar uno abre
    su lista debajo, con la bandeja de siempre (`dentro`); uno a la vez.
  - Un casillero en cero no se dibuja.
- **La cuenta de por pagar** (`lib/porPagar.ts`, pura y con pruebas): las
  funciones del Informe sobre un solo periodo, desde lo más antiguo que haya
  hasta el corte, y los pagos con su misma regla (`cuentaEnPeriodo()`). **El
  número del casillero es el del Informe en ese periodo.** Dos cosas que se
  probaron y se descartaron: contar desde siempre (el sueldo de un contratado
  entra por cada fin de mes: sumaba meses que nadie trabajó) y contar los
  pagos cuyo periodo termina después del corte (se restaban de una deuda más
  antigua y el número no calzaba con el Informe).
- **La pantalla hace la cuenta con lo que recibe el Informe** (`GET
  /api/informe`): ninguna cuenta nueva en el servidor.
- ***Mi panel* va primero en el menú** (`paginas.ts`) **y es donde se cae al
  entrar** (`Entrada.tsx`; la anfitriona, en la Recepción). Arriba trae
  *🔔 Pendientes de Reservas →* y *🔔 Pendientes de Cotizaciones →*, que
  llevan a cada pantalla con el botón abierto, y para pagos los tres
  casilleros de por pagar.
- **Los dos accesos de *Mi panel* llevan su número** (segunda etapa, el mismo
  día; el cliente: *"dale con la segunda etapa"*): *🔔 Pendientes de
  Cotizaciones 2 →*, en rojo si algo está atrasado. **Con cero, el acceso no
  se dibuja**, como el botón; mientras carga, o si la cuenta falla, va sin
  número.
  - **Es el número del botón de cada pantalla, no otra cuenta**: lo que cada
    pantalla armaba por dentro pasó a `lib/pendientesDePantalla.ts`
    (`pendientesDeReservas()`, `pendientesDeCotizaciones()` y
    `cuentaDeCotizaciones()`, con pruebas), y lo usan `CalendarView`,
    `CotizacionesVista` y la ruta nueva.
  - **`GET /api/pendientes`** llama por dentro a `/api/ocupacion`,
    `/api/reservas`, `/api/fechas` y `/api/presupuestos`, con la sesión de
    quien pregunta (cada una recorta lo suyo por rol), y cuenta. **Cuesta una
    sola lectura de Google**: `conLecturas()` anidado comparte lo leído en la
    petición (antes abría un ámbito nuevo cada vez), así que las pestañas de
    las cuatro van en una tanda. `npm run lecturas` lo fija en 1.
  - **El de Reservas cuenta la bandeja** (lo que hay que aprobar o revisar).
    No suma las tareas ni los comentarios —están en *Mi panel* mismo— ni, para
    pagos, los casilleros de por pagar, que también están ahí. Por eso el
    botón de Reservas puede decir un número mayor.
  - Probado en el panel de ejemplo con seis roles: el número de Cotizaciones
    es el del botón de la pantalla en todos. La bandeja de Reservas del
    ejemplo está vacía; esa mitad la cubren las pruebas.
- **Lecturas de Google**: una tanda más (`/api/informe`) en Reservas y en Mi
  panel, **solo para el rol de pagos**; y una (`/api/pendientes`) al entrar a
  Mi panel, para todos. **Ningún permiso ni columna.**
- **Ayuda**: el `?` de Reservas, de Cotizaciones y de Mi panel.

## El Informe: el total se copia, y el orden de la fila (2026-12-01)

Lo pidió el cliente con una foto de la tarjeta de un trabajador: *"haz el total
copiable también y pon el aviso más a la izquierda, datos bancarios próximo a
la derecha y luego los tres botones para copiar sueldo, propina o total"*.

- **El orden de la fila de cada persona, en el computador**: el nombre · el
  aviso (*sin pagar*, *falta $…*, *✓ pagado*) · *🏦 Datos bancarios* · *📋
  Sueldo* · *📋 Propina* · ***📋 Total***. Antes el aviso iba al final, pegado
  al total, y los datos bancarios después de los montos.
- ***📋 Total* copia lo que falta de sueldo y propina juntos**, solo con
  números (`copiarTotal()`, `onCopiarTotal`). Es el número de la columna de la
  derecha, que pasó a ser un botón de ancho fijo (10,5rem), así las filas
  calzan. Con todo pagado, o para quien no paga, sigue siendo el número.
- **En el celular**: *Datos bancarios* a todo el ancho, *Sueldo* y *Propina*
  lado a lado, y *Total* a todo el ancho. El aviso sigue bajo el monto.
- **Para que quepa a 1280px** con el aviso de días sin marcar al lado del
  nombre: ese aviso va sin *: no suman* entre 1280 y 1535px (*⚠ 3 sin marcar ·
  Marcar →*), y el nombre tiene un ancho mínimo (11rem). Medido a 1262, 1280,
  1440, 1024 y 393px: ninguna fila se sale.
- Vale para trabajadores, extras y vendedores: es la misma tarjeta.
- **Ninguna lectura, permiso ni columna.** **Ayuda**: el `?` del Informe, su
  aviso fijo, la misión y las fotos.

## Qué cambios de plata se confirman, y quién (2026-12-01)

Lo pidió el cliente con una foto de la bandeja (*Cristóbal cambió los datos de
pago de … (equipo): cuenta bancaria · ✓ Confirmar*): *"no se tiene que
confirmar estos tipos de cambio, si quedan registrados en bitácora basta"*. A
la pregunta de qué entraba, contestó: *"cuenta bancaria y pago por jornada sí
se pueden cambiar… para la tarifa, que lo tenga que confirmar por lo menos… el
encargado de operaciones. Y el trato de un socio comercial, eso tiene que
confirmar pagos o gerencia y avisar al vendedor: por favor confirma este trato
con la gerencia"*. **Es un cambio a la regla *la plata la cierra pagos*,
decidido por él.**

| Qué cambia | Antes | Ahora |
|---|---|---|
| **Cuenta bancaria** y **pago por jornada** de un trabajador o un extra | Por confirmar, lo confirmaba pagos | **Se guarda directo**; queda en la bitácora con quién lo cambió (*Editó la ficha… · cambió: cuenta bancaria*) |
| **La tarifa**: valor hora extra, jornada de preparación, sueldo de contrato, modalidad y monto habitual de un extra | Por confirmar, lo confirmaba pagos | Por confirmar; lo confirma **operaciones, pagos, la gerencia o el administrador** (permiso `aprobar`). Si lo cambia uno de ellos, nace confirmado |
| **El trato de un socio** que agregó un vendedor | Lo confirmaba pagos (`pagar`: pagos, gerencia, administrador) | Igual, y **el vendedor lee**: *por favor, confirma este trato con la gerencia* (en el paso Productos de la cotización y en la ficha del socio) |

- **`SIN_CONFIRMAR`, `quePideConfirmar()` y `pendienteDePlata()`** en
  `lib/plata.ts`, con pruebas. `porConfirmarDespues()` ya no anota la cuenta ni
  la jornada.
- **Lo que estaba pendiente desaparece solo**: una marca guardada con solo
  *cuenta bancaria* o *pago por jornada* ya no cuenta como pendiente
  (`pendienteDePlata()`), sin tocar la planilla; con una tarifa además, queda
  solo la tarifa.
- **La bandeja**: las tarifas le llegan a quien tiene `aprobar` (antes, solo
  `pagar`); el trato de un socio, solo a `pagar`. El aviso dice *cambió la
  tarifa de …*. `/api/equipo/confirmar` pide `aprobar`, y `pagar` para un socio.
- **El Informe** sigue avisando *⚠ Por confirmar* arriba de la línea, solo por
  una tarifa.
- **Qué quedó como tarifa es una lectura**: el cliente nombró la cuenta y el
  pago por jornada como libres y *la tarifa* como lo que se confirma; se tomó
  por tarifa todo lo demás que `cambiosDePlata()` mira. Se le dijo así.
- **Lecturas de Google**: ninguna más. **Permisos**: ninguno nuevo; cambia
  quién confirma una tarifa (`aprobar` en vez de `pagar`). **Ayuda**: el `?` de
  Equipo, el de Extras, el de Vendedores y `comisionSocio`.

## La línea de cada reserva, en columnas (2026-12-01)

Lo marcó el cliente con una foto de la página del día: *"¿y aquí estás usando
la regla de columnas? aún no se ve bien distribuido"*; a la propuesta dijo
*"sí, dale, y llévalo también a la recepción"*. La línea cerrada ponía todo en
una frase corrida bajo el nombre (*🤝 Cotización N° · empresa · vendió … ·
≠ Acordado*), así que nada quedaba en la misma vertical entre una reserva y
otra, y el medio de la fila quedaba vacío.

- **Página del día (`DayView.tsx`), solo en el computador**: bajo el nombre
  quedan el origen, su número y la empresa; después, cada una en su columna de ancho fijo,
  **👤 quién la gestiona** (9rem; la pieza `Gestiona`, en
  vez de *vendió…* / *anotó…* con palabras; el socio va debajo, chico) y **las
  marcas** (7rem, centradas: *≠ Acordado*, ⚠ repetida, ✎ rectificada). Siguen
  la mesa, el pago y las personas, como antes. Cada fila deja su lugar aunque
  esté vacío. Los nombres largos se doblan dentro de su columna.
- **La empresa se queda donde estaba, bajo el nombre, después del número**
  (el mismo día; la primera versión la puso en una columna y el cliente dijo
  *"la empresa debe estar más cerca del nombre de contacto, pertenecen
  juntos"* y *"no estaba mal la posición antigua… solo distribuir los otros de
  mejor forma"*). En columnas van solo quién gestiona y las marcas.
- **En el celular no cambia**: la frase corrida de siempre.
- **Recepción (`RecepcionVista.tsx`)**: sus tarjetas van de a dos por fila y
  son angostas; con tres columnas el menú se partía letra a letra. Quedó: el
  menú a todo el ancho, y debajo un renglón con 👤 a la izquierda y
  *≠ Acordado* en una columna fija a la derecha (antes iba pegada al menú, en
  otro lugar en cada tarjeta).
- **En el celular, la marca de la Recepción mide lo que necesita** (el mismo
  día, en otro PR): con sus 6,5rem fijas, quién gestiona la reserva quedaba en
  unos 60px y se partía letra a letra (*Marc / ela / Díaz*). La columna fija
  rige desde 640px, donde las tarjetas ya tienen ancho.
- **Lo mide `revisarColumnas()`**: las listas llevan `data-columnas`
  (*reservas del día*, *reservas que se cayeron*, *recepción*). En la
  Recepción cada columna de tarjetas mide las suyas (`gestiona-0`,
  `gestiona-1`).
- Ningún permiso, columna de la planilla ni lectura de Google. Las fotos de la
  ayuda son de 400px y no cambian.

## Quién gestiona, en todas partes, y las cotizaciones del día desde el calendario (2026-12-01)

Lo pidió el cliente con dos fotos. De *1 cotización en curso* en la página del
día: *"también se debería ver el vendedor. En verdad, cuando alguien revisa
cotizaciones, siempre importante, da lo mismo en qué lugar, quién gestionó esta
cotización, esta reserva… porque así es fácil para el gerente o el encargado de
pagos contactar directamente a la persona"*. Y de la pastilla *1 cotización ·
14 posibles* del calendario de Reservas: *"todos deberían poder apretar el
botón… abajo se muestran las cotizaciones en una fila con las mismas
informaciones, quién es el vendedor… para que hasta cada vendedor y también los
cargos superiores siempre saben, ah, mira, aquí está cotizando esta persona… y
así me puedo coordinar"*. Eligió que el encargado de turno y la anfitriona vean
**lo mismo que todos, con el monto** (opción B), y sumó: *"en una fila chica…
agregar también… productos cotizados, sin gastar espacio de más"*.

- **Regla: quién gestionó una cotización o una reserva se ve donde sea que se
  muestre**, con la misma pieza, **👤 Jorge** (`Gestiona`, en
  `components/CotizadoDelDia.tsx`). **Para todos**, también los otros
  vendedores (hasta ese día, solo quien veía al equipo).
- **La pastilla *N cotizaciones · N posibles* del calendario de Reservas se
  aprieta** (`PastillaCotizado` con `onAbrir`: la misma pastilla con ▾ y un
  área de 36px) y abre, bajo su semana, ***Cotizaciones del sábado 28 de
  noviembre*** (`CotizadoDelDia`): una fila por cotización —el cliente y su
  empresa · N° · personas · total (o *N alternativas, de $X a $Y*) · en qué va ·
  **👤 quién la gestiona** · *Abrir*— y debajo, en chico, **lo cotizado** (*70 ×
  Tradiciones · 10 × Niños · Show ecuestre*). Apretarla otra vez, o *Cerrar ▴*,
  la cierra. En una semana achicada, primero *+ Ampliar*.
- **Las mismas que cuenta la pastilla** (`cotizadoPorDia()` en
  `lib/cotizadoDelDia.ts`, pura y con pruebas): solo lo mandado y vivo, y las
  alternativas de un cliente como una sola fila, la de más gente. Una prueba
  fija que la lista y la pastilla cuentan lo mismo.
- **Lo ven todos los que ven el calendario**, con el monto. *Abrir* sale solo a
  quien entra a Cotizaciones (`abreCotizaciones`); el encargado de turno y la
  anfitriona ven la fila y saben a quién preguntarle. Por eso viaja con
  `/api/ocupacion` y con `/api/reservas` (`cotizado`, por fecha), no con
  `/api/presupuestos`.
- **La página del día usa la misma pieza** en *N cotizaciones en curso*, y
  ahora el bloque le sale también a quien no entra a Cotizaciones.
- **👤 en los demás lugares**: cada fila de cotización (la Lista, el día del
  calendario de Cotizaciones, *Sin fecha* y *🆕 Nuevas*), la Agenda, *Tus
  pendientes*, las cotizaciones de la ficha de un cliente y cada reserva de la
  Recepción (quien la vendió o la anotó). En la página del día, la línea
  cerrada de una reserva a mano dice *anotó …* (antes solo al abrirla); la que
  viene de una cotización ya decía *vendió …*.
- **Turnos no cambia**: ahí la celda entera es un botón que abre el día, y un
  botón no va dentro de otro. La bandeja tampoco: sus avisos ya nombran a quien
  pidió.
- **Tres retoques que pidió el mismo día, con fotos**:
  - ***Agregar reserva* y *Exportar CSV*, de 44px** (*"debe tener el mismo
    tamaño como los otros botones por lo menos"*): *Agregar reserva* con letra
    de 16px en negrita.
  - ***← Calendario*, con el marco de la vista** (*"lo mismo aún con los
    botones orientadores como calendario"*): `BOTON_VISTA`, el de *← Volver* de
    Cotizaciones y Estadísticas.
  - ***🗒 Notas* de la cotización, más marcado** (*"no cambiar posición ni
    tamaño, solo jugar más con contrastes y colores"*): el rosado del
    seguimiento, con un anillo por dentro y su rótulo en negrita.
- **Lecturas de Google**: ninguna más (`Presupuestos`, sus líneas y `Clientes`
  ya venían en esas tandas). **Ningún permiso ni columna nueva.** **Ayuda**:
  `cotizadoDia` y el `?` del calendario.

## Una reserva puede tener varias mesas (2026-12-01)

Lo pidió el cliente: *"va a existir este momento que hay una reserva grande,
de un evento grande, y esto se va a distribuir en distintas mesas… tenemos que
tener la posibilidad de marcar más mesas a una reserva… o replicamos el número
de mesa que existen en Fudo y dejamos elegir con botones"*. Eligió, en
preguntas con alternativas: **botones con las mesas de Fudo**, y que una mesa
ya tomada salga **marcada pero se pueda elegir**.

- **`ElegirMesas`**, la misma pieza donde antes se escribía la mesa: el
  formulario de una reserva, *La mesa* (página del día y Recepción) y *✎
  Editar* de la anfitriona. Cada mesa elegida es una ficha con su ✕;
  ***+ Elegir mesa*** / ***+ Otra mesa*** abre las teclas con las mesas de Fudo
  por salón, y se marcan varias. **Se abren en una ventana** (`Dialogo`):
  *Listo* guarda (una sola escritura); *Cancelar*, Escape o tocar fuera no
  cambian nada. **Nació como una caja que flotaba bajo el botón y el cliente
  la marcó con una foto el mismo día**: la tarjeta de la reserva la recortaba
  y con sus salones (Barra, Salón y más) no se veían todos. En el ejemplo
  había solo dos salones; ahora el Fudo de mentira trae cinco. **La ventana no
  está en `ESCENAS`**: `npm run ventanas` corre sin Fudo, y sin Fudo no hay
  teclas; con cinco salones mide 650px de alto a 1280 y se desliza en el
  celular. **El modo `siempreAbierto`** (`PanelMesa` y el paso *Llegó*,
  PR #425) **no abre la ventana**: sus teclas van en la página, como antes.
- **Una mesa que ya tiene otra reserva ese día** va con borde punteado ámbar y
  el primer nombre de esa reserva; al marcarla dice *La 11 ya la tiene Martín
  Araya: quedan compartiéndola*. No se bloquea.
- ***Otra***, al pie de las teclas, deja escribir una que no está en Fudo.
  **Sin Fudo, o si no contesta, queda el campo de siempre**, y se escriben
  varias con coma (*11, 12*).
- **Se guarda en la misma columna `Mesa`**, separadas por coma
  (`mesasEscritas()`, `juntarMesas()`; también entiende `;` y *y*). El tope
  subió de 30 a 80 letras. La pastilla dice *Mesas 11, 12*.
- **`GET /api/fudo/mesas`** (`mesasFudo()`, `leerMesas()`): las mesas de Fudo
  con su salón. Con `?fecha=`, además las ya asignadas ese día (`tomadas`). Lo
  ve quien marca quién vino (`asistencia`). Una mesa se guarda con su número, y
  con el salón solo si el número se repite (`textoDeMesa()`).
- **La venta de la reserva es la suma de sus mesas** (`ventasDeLaReserva()`,
  `resumenVentas()`): *La venta en Fudo* muestra el total, lo pagado por medio y
  la propina sumados, y debajo cuánto lleva cada mesa; una sin venta se nombra.
  *Usar como valor final* toma la suma.
- **El día en Fudo** (`cierreFudo()`): lo esperado de la reserva se compara con
  la suma de las ventas de sus mesas (y si varias reservas comparten alguna, se
  juntan en un grupo). **Para cerrar el día, cada mesa anotada tiene que tener
  su venta.**
- ***Cargar la reserva en Fudo*** (sigue apagado) carga en una sola mesa: la
  primera que esté abierta.
- **La anfitriona elige las mesas igual que todos; pasar lo de Fudo al panel
  es de la encargada de turno hacia arriba** (el mismo día, lo pidió el
  cliente: *"ella tiene que poder editar las mesas de esta forma… confirmar que
  se ingresan los datos desde Fudo al panel, esto queda en mano de la encargada
  de turnos"*; eligió *solo el botón de Fudo*). La anfitriona ve la venta y
  *↻ Traer de Fudo*; **no tiene *Usar $X como valor final* ni *Cargar la
  reserva en Fudo*** (`confirmaFudo` de `MesaReserva`: quien tiene `equipo`), y
  `/api/fudo/cargar` pide `equipo` en vez de `asistencia`. El valor final a
  mano lo sigue escribiendo, como antes. Ningún permiso nuevo. PR #422.
- **Lecturas de Google**: una (Reservas) al abrir una pantalla con las teclas,
  solo con Fudo encendido; se recuerda 30 segundos por día. **Ningún permiso ni
  columna.** **Ayuda**: `numeroMesa`, `fudoMesa` y `fudoDelDia`.
- **Probado en el panel de ejemplo con el Fudo de mentira** (viernes 13, a 1280
  y 393px): Martín Araya con las mesas 11 y 5 suma $124.000, y en una reserva
  nueva sus dos mesas salen marcadas con *Martín*.

## El día en Fudo, contra las reservas (2026-12-01)

Lo pidió el cliente después de la propina: *"dale con el cierre del día"*.
Eligió, en preguntas con alternativas: lo ve **también el encargado de turno**;
una mesa se marca **solo si Fudo cobró menos** que lo esperado; y, al cerrar el
día, **no deja cerrar** con algo pendiente (la opción recomendada era avisar sin
frenar; eligió la estricta).

- **Bloque *🧾 El día en Fudo* en la página del día** (`FudoDelDia`), sobre
  *Las mesas*, plegado. En el botón: cuántas ventas y cuánto, y *N pendientes
  para cerrar* en rojo, *N mesas cobraron menos* en ámbar o *✓ calza con las
  reservas*. Abierto:
  - **los números del día**, con `Azulejo`: vendido en Fudo, lo cobrado por
    cada medio de pago, la propina y lo vendido sin reserva;
  - ***Siguen abiertas en Fudo*** y ***Llegaron y no tienen venta en Fudo***
    (falta escribir la mesa, el número no está en Fudo, o hay dos salones con
    ese número), en rojo: **son lo que no deja cerrar**;
  - ***Fudo cobró menos que lo esperado***, en ámbar: se avisa, no frena;
  - *↻ Traer de Fudo*.
- **La cuenta** (`cierreFudo()` en `lib/fudoCierre.ts`, pura y con pruebas):
  las ventas del día sin las anuladas; cada reserva que **llegó** (*Vino*) se
  junta con la venta de su mesa (`ventaDeLaReserva()`); lo esperado es lo que
  el panel cargaría en Fudo (`itemsParaFudo()`: una ya pagada en Shopify
  espera $0), **sumado por venta** si dos reservas comparten mesa; *sin
  reserva* son las ventas que no calzan con ninguna.
- **El día no se cierra con algo pendiente** (`/api/equipo/cierre`,
  `porQueNoCierra()`): responde *Todavía no se puede cerrar: 1 mesa sigue
  abierta en Fudo (…) y 2 reservas que llegaron no tienen venta en Fudo (…)*.
  **Si Fudo no contesta, no frena**: el cierre no puede depender de que la caja
  esté arriba. Corregir un día ya cerrado no cambia.
- **Quién**: quien planifica el equipo (`equipo`: el encargado de turno,
  operaciones, pagos, la gerencia y el administrador). La anfitriona y el
  vendedor no. **Ningún permiso nuevo.**
- **Cuándo pregunta**: sola en un día abierto que ya llegó (el que hay que
  cerrar); en uno ya cerrado, al abrir el bloque. Un día futuro no lo trae.
- **Lecturas de Google**: `GET /api/fudo/cierre`, una tanda (Reservas, Menús,
  Presupuestos y sus líneas), que se suma al abrir la página de un día abierto
  para esos roles, y otra al cerrar el día. Con Fudo apagado, ninguna.
  **Ninguna columna.**
- **Ayuda**: `fudoDelDia`.
- **Probado en el panel de ejemplo con el Fudo de mentira** (viernes 13, como
  encargado de turno, a 1280 y 393px): los números, las dos mesas abiertas y
  la reserva sin mesa escrita. **No se vio de punta a punta el rechazo al
  cerrar** (en el ejemplo ese día tiene gente sin marcar y lo frena antes la
  regla de siempre): lo cubren las pruebas de `porQueNoCierra()`.
- **Lo que puede trabar**: una reserva marcada *Vino* que en Fudo no se
  atiende en una mesa con número (un evento grande en una sola cuenta, un
  canje) no deja cerrar hasta escribirle la mesa de su venta. Se le dijo al
  cliente.

## La propina del día, de Fudo y aparte (2026-12-01)

Lo pidió el cliente al ver llegar la propina de una mesa desde Fudo: *"sería
bueno que se suma toda la propina automáticamente de lo que viene de Fudo. Pero
probablemente tiene que haber aún la posibilidad de editar este monto final
igual, porque llegó una extra transferencia de propina días después… y esto ya
no se va a corregir en Fudo"*. Eligió, en preguntas con alternativas: **se
llena sola**, **un campo aparte con su nota** y, con el día cerrado, **avisa y
se corrige**.

- **En la caja *Propina del día* de la ventana del equipo** (`EquipoDialogo`,
  la misma desde Reservas, Turnos y la página del día), con Fudo conectado:
  ***🧾 De Fudo $X · N mesas*** (no se escribe) · ***+ Aparte*** (el campo) ·
  la nota de lo aparte (*De qué es lo aparte*, aparece al escribir un monto) ·
  ***= $total***. El reparto no cambia: partes iguales del total
  (`repartirPropina()`). En el computador va en su propia fila, sobre los
  botones: con las dos partes no cabe al lado.
- **De Fudo** es la suma de las propinas de todas las ventas del día, con o
  sin reserva, sin las anuladas (`propinaDeFudo()`). **Se pregunta al abrir la
  ventana**: Fudo no avisa cuando algo cambia.
- **Qué pasa cuando Fudo dice otro monto que el guardado**
  (`queHacerConFudo()`, `lib/propinas.ts`, puro y con pruebas):
  - **día abierto**: se toma solo y se guarda;
  - **día cerrado**: avisa *🧾 Fudo dice $Y de propina*; se toma con *Usar la
    de Fudo* corrigiendo el día (casilla y lista de cambios, que suma *Propina
    de Fudo: de X a Y*);
  - **un total escrito a mano antes de Fudo** (sin fila guardada): también
    avisa, y al tomarlo lo que sobre sobre Fudo queda como aparte, así el total
    no baja (`tomarDeFudo()`).
- **Pestaña nueva `Propinas`**, una fila por día: `Fecha`, `De Fudo`, `Aparte`,
  `Nota`, `Anotado por`, `Cuándo`. Nace sola. Lo que cada persona recibe sigue
  en su turno; acá va de dónde salió el total. *Dejar la base en cero* la
  vacía, como los turnos.
- **La propina queda anotada aunque falte marcar quién vino** (antes, sin
  nadie marcado, lo escrito se perdía al recargar): con fila en `Propinas`, el
  total sale de ahí y se reparte al marcar la asistencia (`partesDelDia()`).
- **Sin Fudo todo sigue como antes**: un solo campo, y no se manda `partes`
  (no cuesta nada más).
- **Lecturas de Google**: `/api/equipo` suma `Propinas` a su tanda (ninguna
  más). Guardar el equipo de un día con la propina en partes, una lectura
  fresca de `Propinas` y una escritura si cambió. Traer lo de Fudo, ninguna.
- **Permisos**: ninguno nuevo; la escribe quien ya planifica el equipo.
- **Ayuda**: `propinaDia`.
- **Probado en el panel de ejemplo con el Fudo de mentira** (viernes 13, día
  abierto, a 1280 y 393px): se llena sola, lo aparte y su nota se guardan y
  vuelven al reabrir. **El aviso de un día cerrado no se vio en pantalla** (el
  Fudo de mentira solo tiene ese viernes): lo cubren las pruebas de lógica.

## Fudo, conectado por su API (2026-12-01)

Lo pidió el cliente al preguntar si Fudo tenía API: *"conectarse mediante la
API al Fudo y hacer lo que propusiste. Trae datos, si deja crear venta, ok"*, y
*"las dos partes, voy a pedir las credenciales"*. Fudo sigue siendo la caja (la
boleta, Mercado Pago, la cocina y sus impresoras): el panel no la reemplaza.

- **La API** (v1alpha1, formato JSON:API): un token de 24 horas que se pide con
  la llave y el secreto, `GET /sales` con la mesa, los pagos, la propina y los
  ítems, y `POST /items`. **No deja abrir una venta**: la mesa la abre el garzón
  en Fudo, como siempre, y el panel le agrega lo de la reserva. No manda avisos
  (no hay webhooks): el panel pregunta cuando alguien mira.
- **Dónde**: en *La mesa* (`MesaReserva`) de la página del día y la Recepción,
  la caja ***🧾 La venta en Fudo*** (`FudoMesa`):
  - **lo que pasó en la mesa**: el salón y la mesa, si sigue abierta, el total,
    lo pagado por cada medio (sin los pagos anulados) y la propina;
  - ***🧾 Usar $X como valor final***: copia el total al valor final, que se
    guarda con su botón de siempre;
  - ***📤 Cargar la reserva en Fudo…***: con la mesa abierta, muestra lo que va
    a cargar —cada menú con su precio y la suma— y se confirma con *✓ Cargar en
    Fudo · $X* (le llega a la cuenta del cliente). Una reserva se carga una sola
    vez: cada ítem lleva en el comentario *Panel · <id de la reserva>*
    (`marcaPanel()`), y si la venta ya los tiene, no se vuelve a cargar.
  - ***↻ Traer de Fudo*** vuelve a preguntar. Las ventas del día se piden una vez
    para todas las mesas de la pantalla y se recuerdan 30 segundos.
- **La reserva y la venta se juntan por la mesa** (`ventaDeLaReserva()`): lo que
  escribe la anfitriona en *Mesa* (*12*, *Terraza 3*) contra el número de la
  mesa en Fudo y, si lo dice, su salón. Con dos ventas en esa mesa, la abierta;
  una anulada no cuenta. Sin salón escrito y con la misma mesa en dos salones,
  pide escribir el salón. Sin mesa escrita, lo dice.
- **Qué se carga** (`itemsParaFudo()`, los mismos precios de *Cómo ingresarla
  en Fudo*): de una cotización, cada línea con su precio con IVA y su
  descuento, un monto fijo una vez, sin lo que cobra otra empresa, y el
  descuento sobre el total se avisa (no es un ítem); pagada o canje, los menús a
  $0 con *pagado* o *canje*; por pagar o abonada, el precio anotado o el del
  local, y lo abonado se avisa para registrarlo como pago. Lo agregado a la mesa
  y el show a la carta, con su precio; *a la carta* no. Pago directo sin pagar,
  no se carga.
- **El producto de Fudo de cada menú** (`productosDeLosItems()`): por el
  nombre, sin tildes ni *Menú* adelante, el activo primero. Si allá se llama
  distinto, se escribe en *Productos*, en el campo nuevo ***En Fudo*** (el
  nombre o el número del producto allá). **Si falta uno, no se carga nada**: una
  mesa a medio cargar es peor.
- **Apagado hasta que estén las credenciales** (`fudoEncendido()`):
  `FUDO_API_KEY` y `FUDO_API_SECRET`, solo en Production. Sin ellas, la caja no
  se dibuja. **Escribe solo en producción** (`fudoEscribe()`): en una versión de
  prueba muestra lo que cargaría y dice *Versión de prueba*. Solo Lo Pirque.
- **Quién**: quien marca quién vino (`asistencia`: la anfitriona, el encargado
  de turno y los de arriba). La carga queda en la bitácora con cada ítem.
  **Ningún permiso nuevo.**
- **Columna nueva al final de `Menús`: `En Fudo`.**
- **Lecturas de Google**: traer las ventas, ninguna; cargar, una tanda
  (Reservas, Menús, Presupuestos y sus líneas). Fudo admite páginas de 500 y
  puede pedir esperar (429): se avisa.
- **El panel de ejemplo** trae un Fudo de mentira (`pruebas/ejemplo/fudo-falso.ts`):
  el viernes 13, la mesa 11 cerrada y las mesas 5 y Terraza 12 abiertas. **Se
  enciende solo con `FUDO_EJEMPLO=1`**, así las fotos de la ayuda y las medidas
  de las ventanas siguen sin Fudo, como producción sin credenciales.
- **Ayuda**: dos nuevas, `fudoMesa` y `enFudo`.
- **Las mesas de Fudo tienen un número único en todo el local** (lo confirmó
  el cliente el 2026-12-01): la anfitriona escribe solo el número. El salón
  queda para el caso raro de dos mesas con el mismo número.
- **Cargar va apagado, también en producción** (el mismo día, lo decidió el
  cliente: *"antes de poner algo en producción quiero un análisis… y de ahí
  construyamos"*; eligió partir solo leyendo): `fudoEscribe()` pide además
  `FUDO_CARGA=si`. Sin esa variable, el panel lee y muestra lo que cargaría.
- **`GET /api/fudo/diagnostico`** (solo el administrador): qué recursos de
  Fudo responden con esta llave, los nombres de sus roles y los nombres de los
  campos de la última venta, **sin valores**. Los permisos son del usuario de
  Fudo al que soporte asoció la llave, no de la llave.
- **Cómo se prueba**: las credenciales también en *Preview*; una versión de
  prueba lee el Fudo real y nunca escribe. La carga, con una mesa de prueba en
  Fudo que después se anula: Fudo no tiene ambiente de prueba.
- **Lo que la API permite** (su especificación, `api.fu.do/v1alpha1/openapi.yml`):
  leer casi todo; agregar ítems y descuentos a una venta abierta, cambiarle el
  comentario, el nombre, las personas, la mesa y el estado; crear clientes,
  productos, mesas y gastos. **No deja abrir una venta ni registrar su pago.**
- **La primera prueba con el Fudo de verdad** (el mismo día, en la versión de
  prueba): la llave estaba asociada al rol *Integraciones*, sin permisos, y
  ventas, pagos y descuentos respondían 403. El cliente le marcó solo lo de
  ver —*Ventas → Listar* y *Ver resumen*, *Descuentos → Ver resumen*,
  *Propinas → Listar* y *Ver resumen*, *Salón → Listar descuentos* y
  *Productos → Listar*— y con eso responde todo lo que se lee (los pagos
  vienen sin abrir *Movimientos de caja*). **La llave no puede escribir.**
  Para cargar hará falta *Salón → Crear adiciones* y *Modificar precio al
  adicionar*.
- **El filtro por día va sin milésimas** (`rangoDelDia()`): Fudo respondía 400
  a `…T00:00:00.000Z`; acepta `…T00:00:00Z`. Una prueba lo fija.
- **Lo que falta**: ver la caja con una venta de verdad y ajustar
  `leerVentas()` si algún dato sale distinto.

## Mandar el link personal por WhatsApp (2026-12-01)

Lo pidió el cliente con una foto de la ficha de un trabajador: *"agregar enviar
por whatsapp"*.

- ***💬 Enviar por WhatsApp***, al lado de *Copiar link personal*, en la ficha
  de un trabajador (Equipo) y de un colaborador (Extras): la misma pieza,
  `EnviarLink`. Abre WhatsApp con el teléfono de la ficha y el mensaje escrito:
  *Hola Agustín, este es tu link personal para ver tu resumen y los próximos
  turnos. Fíjalo en este chat para poder acceder siempre.* y el link en el
  renglón de abajo (el texto lo dio el cliente).
- **Sin link todavía, lo crea** (la misma llamada de *Copiar link personal*,
  sin copiarlo) y abre el chat. La pestaña se abre al apretar, antes de
  esperar: abierta después, el navegador la bloquea.
- **Sin teléfono no sale.** Lo ve quien ya ve el bloque del link (`enviarLink`).
- **El vendedor no lo tiene**: su ficha no guarda un teléfono.
- **Ninguna lectura, permiso ni columna nueva.** Ninguna ayuda describe los
  botones del link.

## Quien reserva queda en Clientes (2026-11-30)

Lo preguntó el cliente: *"¿se guardan los clientes con sus datos de clientes
que se agregan en reservas a mano?"*. No se guardaban: una reserva escribía solo
su fila. Decidió: *"sí, también las de Shopify pero con quien anotó la reserva,
luego se puede asignar a un vendedor"*.

- **Al anotar una reserva a mano y al llegar un pedido de Shopify**
  (`fichaDeReserva()` en `lib/datos.ts`), quien reserva queda en *Clientes*:
  - **Si ya hay una ficha con ese teléfono o correo** (`parecidos()`, la misma
    búsqueda de la cotización), no se crea otra.
  - **Si no**, una nueva con el nombre, el teléfono, el correo y la empresa,
    con la nota *Llegó por una reserva anotada a mano* o *…por una compra en
    Shopify*. El número no choca (`crearCliente()`).
  - **A mano, a nombre de quien la anotó; de Shopify, sin vendedor**: se le
    asigna después con *Cambiar el vendedor*, como a cualquier cliente.
  - **Sin teléfono ni correo no se crea**: con el nombre solo no se sabe si ya
    está.
- **Si falla, la reserva queda igual**: la ficha se intenta después de
  escribirla.
- **Solo lo nuevo desde este cambio**: las reservas que ya estaban no crean su
  ficha.
- **Lecturas de Google**: una más al anotar una reserva a mano y al anotar un
  pedido nuevo de Shopify (la pestaña `Clientes`, fresca), y una escritura si
  la ficha es nueva. **Ningún permiso ni columna nueva.** Ninguna ayuda lo
  describe.

## La empresa de quien reserva, en una reserva a mano (2026-11-30)

Lo pidió el cliente con una foto de *Agregar reserva*: *"agregar campo empresas
al agregar una reserva a mano también"*.

- **Un campo *Empresa*** en *Quién reserva*, bajo el nombre, de texto libre
  (*Si viene por una empresa*). Es el mismo formulario en la página del día, la
  Recepción y al editar.
- **Columna nueva al final de `Reservas`: `Empresa`** (`empresaReserva`), que se
  agrega sola la primera vez que se escribe una y que Shopify no toca.
- **Se ve en la línea de la reserva** de la página del día: *✍ A mano ·
  MANUAL-… · Constructora Maipo*, como la empresa de una que viene de una
  cotización.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.** Ninguna ayuda
  describe los campos del formulario.

## Quién cotizó, en todas las filas de cotizaciones (2026-11-30)

Lo pidió el cliente con una foto del día abierto en el calendario de
Cotizaciones: *"se debe ver quien es el vendedor de la cotizacion"*. La Lista ya
lo mostraba (*👤 Jorge* en la segunda línea); el día del calendario, *Sin fecha*
y *🆕 Nuevas del sitio* no. Ahora `fila()` lo pone en la segunda línea cuando no
le pasan otro detalle, con la misma regla de la Lista: lo ve quien ve al equipo
(`veElEquipo()`: la gerencia, pagos y el administrador). Ninguna lectura,
permiso ni columna; ninguna ayuda lo describe.

## La firma de cada vendedor, y los datos una sola vez (2026-12-01)

Lo pidió el cliente al ver una cotización: *"se repiten datos en la cotización.
La dirección también debería ir abajo en el footer, el local, y no repetir la
información de los datos bancarios"*. Y al proponerle el arreglo: *"la firma
debería ser absolutamente editable y cada vendedor necesita su propia firma…
tú tienes que detectar automáticamente los datos que sí se pueden detectar… y
dejarme campos de configuración detalladas… en una sección, datos bancarios…
sacar también esta frase donde sale contacto@lopirque… el número de teléfono
del vendedor también debería ser obviamente individualizado"*. Después precisó:
los nombres vienen del sistema; el cargo lo escribe *"desde encargado de
operaciones arriba"*; el teléfono **no se obliga** (*"es solo… que se mantenga
la base de datos"*); y el correo general *"se tiene que ir"*.

- **En la hoja del cliente** (`/presupuesto/<token>`) los datos van **una sola
  vez, en la firma** (`firmaDe()` en `lib/negocio.ts`, con pruebas):
  1. el nombre de quien cotizó (el de su cuenta);
  2. su cargo —o el nombre de su rol— y la empresa con su bajada;
  3. **la dirección del local** (antes iba suelta arriba de la firma);
  4. **su** correo y **su** teléfono (*+56 9 1234 5678*) y el sitio web;
  5. *Datos para transferir*, con su rótulo.
  Se fueron la frase *¿Lo tomamos? Escríbenos por WhatsApp al … o a
  contacto@…*, la línea suelta de la dirección y los datos de la cuenta de
  *Condiciones de pago*, que ahora dice *Los datos para transferir están al pie
  de esta cotización*. **Ya no hay un correo ni un WhatsApp general de
  respaldo**: sin correo o teléfono del vendedor, ese dato no sale. *Válido
  hasta…* sigue.
- **La firma de cada cuenta: cargo, teléfono y correo** (`FirmaCuenta`, una
  sola pieza). Viven en `Usuarios` (`Cargo`, `Correo` y la columna nueva
  **`Teléfono`**, al final y solo si alguien tiene uno). Se guardan con
  *Guardar firma* (le llega al cliente: no se autoguarda) y escriben solo sus
  celdas (`guardarFirmaDeCuenta()`).
  - **En *Vendedores***, en la ficha de cada vendedor: la línea *Firma: cargo ·
    teléfono · correo* con *Cambiar*, que abre la ventanita. El vendedor la ve
    y no la cambia.
  - **En *Firmas*** (`/firmas`, `FirmasEditor`): todas las cuentas activas que
    cotizan, una debajo de la otra. **En el menú le sale solo a quien no entra
    a *Vendedores*** (operaciones, que no ve comisiones); los demás lo tienen
    en la ficha (`Nav`).
  - **Ya no están en *Cuentas***: guardar *Cuentas* conserva la firma que la
    cuenta tenía.
- **Lo que falta, como aviso** (`faltaEnFirma()`, `FaltaEnFirma`: `Pastilla
  tipo="falta"`): *falta su teléfono y su correo*, en la tarjeta cerrada de
  cada vendedor y en *Firmas*, para quien puede escribirla. No bloquea nada.
- **Permiso nuevo, `firmas`**: operaciones, pagos, la gerencia y el
  administrador. No abre *Cuentas*, roles ni claves, ni *Vendedores* a
  operaciones. Rutas `GET` y `PATCH /api/firmas`; en la bitácora queda qué
  cambió (el teléfono y el correo, sin su valor).
- **Configuración → *La empresa*, en tres grupos**:
  - *Para el contrato*: lo de siempre.
  - ***Datos bancarios***: banco, tipo de cuenta, número, RUT de la cuenta,
    titular y correo para el comprobante (claves `empresa_banco`,
    `empresa_tipo_cuenta`, `empresa_numero_cuenta`, `empresa_rut_cuenta`,
    `empresa_titular_cuenta`, `empresa_correo_comprobante`). **El RUT y el
    titular en blanco son los de la empresa** (`datosBancarios()`). Con el
    banco o el número escritos, mandan sobre el texto libre de antes
    (`empresa_transferencia`), que se sigue mostrando como *Texto de antes*
    hasta entonces, para copiarlo. El contrato usa lo mismo en su cláusula de
    pagos.
  - *Para la firma*: bajada, **dirección del local** (`empresa_direccion_local`;
    en blanco, el domicilio) y sitio web.
  - **El campo *WhatsApp de ventas* se fue de la pantalla**: ya no se usa (su
    clave queda en `Config`).
- **Quién participa en la rotación del sitio**, a la vista en Configuración →
  Cotizaciones, bajo *Las del sitio van a* (lo preguntó el cliente: *"no veo esa
  parte… ¿quién participa?"*): los nombres, solo para leer, con *Ir a
  Vendedores*. La casilla sigue en la ficha de cada vendedor (*Cambiar el trato
  → Cotizaciones del sitio*).
- **Los datos de la cuenta no van en el código**: los escribe el cliente en
  Configuración. El repo es público.
- **Lecturas de Google**: `GET /api/config` suma `Vendedores` a su tanda;
  `/api/firmas`, una tanda (`Usuarios`) y, al guardar, una lectura fresca y una
  escritura. La hoja del cliente, ninguna más.
- **Ayuda**: `firmas` (el `?` de la pantalla nueva), `cargoCotizacion` y lo que
  puede cada rol. **Ventanas**: `v-firma-del-vendedor` y la pantalla `firmas`.
- **El panel de ejemplo**: Jorge con su firma completa; a Daniela le falta el
  teléfono.

## La firma al pie de la cotización (2026-11-30)

> **Cambió el 2026-12-01**: la firma es de cada vendedor y los datos van una
> sola vez. Ver la sección de arriba.

Lo pidió el cliente con la firma de correo de Cristóbal (nombre, *Administración
| Brasas de Lo Pirque Restaurante y centro de eventos.*, la cuenta de Mercado
Pago y el contacto): *"al final de la cotización, en el documento, que siempre
sale el footer con los datos mostrados… personalizado en cada cotización el
nombre del vendedor que está haciendo la cotización. Y la posición… un campo
público para demostrar el rol de la persona que está cotizando… que sea un campo
libre"*.

- **Al final de la hoja del cliente** (`/presupuesto/<token>`), centrada, como
  una firma de correo (`firmaDe()` en `lib/negocio.ts`, con pruebas):
  1. el nombre de quien hizo la cotización (`Creado por`, buscado en las
     cuentas con `cuentaDeSesion()`);
  2. su **cargo** y la empresa con su bajada: *Gerente de operaciones | Brasas
     de Lo Pirque Restaurante y centro de eventos.* Sin cargo escrito, el
     nombre de su rol;
  3. los **datos para transferir** de Configuración → La empresa (los que ya
     salían en las condiciones de pago);
  4. su **correo** (o el general, `contacto@lopirque.cl`), el WhatsApp de
     ventas y el **sitio web**.
  Lo que falta no sale. Una cotización del sitio sin vendedor firma solo con la
  empresa.
- **El cargo y el correo son de cada cuenta**, en *Cuentas*, bajo el nombre:
  texto libre (*Cargo: …*, con su `?`, `cargoCotizacion`). Dos columnas nuevas
  en `Usuarios`, `Cargo` y `Correo`, que se leen por su nombre y se escriben al
  final **solo cuando alguien tiene uno** (como el rol en otra empresa).
- **La bajada y el sitio, en Configuración → La empresa** (`empresa_bajada`,
  `empresa_sitio`, en `Config`), con *Datos para transferir* al lado. **Los
  datos de la cuenta no van en el código**: el repo es público.
- **El contrato no cambió**: ya trae la cuenta en su cláusula de pagos y lo
  firma el representante legal.
- **Lecturas de Google**: abrir la hoja del cliente lee además `Usuarios` (una
  más). **Ningún permiso cambió.** **Ayuda**: `cargoCotizacion`, nueva.

## *Sin IVA* en una cotización (2026-11-30)

Lo pidió el cliente: *"se tiene que poder sacar el IVA de los productos en una
cotización específica"*. Decidió que **el precio queda tal como está escrito**
(una línea de $44.000 queda en $44.000, no baja al neto) y que **lo marca
cualquiera que cotiza**, sin pedirlo.

- **En el paso 3, en la fila del IVA del pie**: *IVA 19% · Sacar*; sacado,
  *Sin IVA · ↺ Con IVA*, con su `?` (`sinIva`). Se guarda solo, como el resto
  de la cotización. Al lado del descuento empujaba las cuentas a otra fila y la
  ventana pasaba de 700 a 734px; para que el pie siga en una fila, en el
  computador el rótulo dice *Descuento total* (en el celular, *Descuento sobre
  el total*). La ventana sigue en 700px (anotada en `NO_CABEN`).
- **La cuenta** (`cuentasDe()` con la tasa en 0, `tasaDe()`): cada línea vale
  lo escrito —también una *+ IVA*, que deja de sumar el 19%—, con sus
  descuentos, y neto y total son lo mismo. `cuentasDe()` y `totalDe()` reciben
  ahora la cotización entera (`{ descuento, sinIva }`) en vez del descuento
  solo; un número sigue siendo el descuento. Así el total sin IVA llega solo a
  la Lista, los calendarios, la reserva al ganarla, el anticipo, la comisión,
  la caja de Fudo (*acordado $44.000 sin IVA*) y la gente posible.
- **El pie** dice *Subtotal* (en vez de *Neto*), el descuento y el *Total*, sin
  la fila del IVA; en la hoja del cliente y el contrato (`TablaCotizacion` con
  `sinIva`), las columnas van sin *neto* y la frase de abajo dice *Esta
  cotización no lleva IVA: cada precio vale tal como está escrito*.
- **Lo que cobra otra empresa no cambia**: lo cobra ella, con su IVA.
- **Columna nueva al final de `Presupuestos`: `Sin IVA`** (`sí` o en blanco).
  En una ganada de un día cerrado, la lista de cambios dice *IVA: con IVA →
  sin IVA*.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.** **Ayuda**:
  `sinIva`, nueva.

## Guardar sin pisar lo de otro (2026-11-30)

Lo preguntó el cliente: *"¿nos conviene cambiar a Supabase en este momento del
proyecto… pensando también en… seguridad de duplicado de datos, manejo del
sistema con distintas cuentas accediendo al mismo tiempo?"*. Se le propuso
**no cambiar todavía** (los criterios están en `TRASPASO.md`, pendiente 16) y
arreglar lo que la planilla sí permite; dijo *"dale"* a los dos arreglos. El
tercero, pedir más cupo de lecturas en Google Cloud, es un paso suyo.

**Lo que pasaba**: la planilla no tiene candados. Dos personas que guardan a la
vez no se esperan, y había tres formas en que eso dañaba algo sin aviso
(`lib/sinPisar.ts`, puro y con pruebas):

- **Las listas que la pantalla guarda enteras** —*Productos*, *Promociones*,
  *Otras empresas*, *Cuentas* y los *Puestos* de Equipo— mandaban la lista
  como se cargó, y esa lista reemplazaba la pestaña. Un producto o una cuenta
  que otro agregó mientras tanto se borraba.
- **Lo que el servidor guarda de a uno reescribiendo la pestaña entera**: la
  ficha de un trabajador o de un colaborador (también desde su link y al
  confirmarla), cerrar un aviso, cambiar la clave, la cuenta nueva que crea
  *Vendedores*, una otra empresa nueva desde un producto y quitar un
  colaborador. Si dos lo hacían en el mismo segundo, uno de los dos cambios se
  perdía.
- **El número de una ficha nueva** (`C-0123`, `S-0004`) salía del más alto +
  1: dos clientes o dos socios creados a la vez sacaban el mismo. Con un socio
  era peor: el segundo reescribía la ficha del primero.

**Lo que hace ahora**:

- **La huella** (`huellaDe()`): la pantalla recibe con la lista un texto corto
  que cambia si cambia cualquier cosa de la lista, y lo devuelve al guardar.
  Si la de la planilla ya es otra (`huboChoque()`), el servidor no guarda y
  responde 409; la pantalla cierra la tarjeta abierta, carga lo nuevo y avisa
  10 segundos (`avisarChoque()` en `AvisoFlotante`): *Mientras tenías esto
  abierto, alguien más cambió la lista de productos. Se cargó lo nuevo: vuelve
  a hacer tu cambio.* **Lo peor que pasa es rehacer un cambio, nunca borrar el
  de otro.** Sin huella (una pantalla abierta desde antes del cambio) se guarda
  como siempre. La huella de después de guardar sale de la lista tal como se
  va a volver a leer, así el siguiente guardado no choca consigo mismo.
- **Una sola fila o una sola celda** (`escribirUnaFila()` en `sheets.ts`,
  `unaDeLaLista()` en `datos.ts`): la ficha de un trabajador o un colaborador,
  una cuenta nueva y una otra empresa nueva escriben solo su fila (o la
  agregan, o la borran); cerrar un aviso y la clave, solo su celda
  (`guardarDatoDeCuenta()`). **Cuenta con que las columnas del panel estén en
  su lugar** (`encabezadoCalza()`: esas pestañas se leen por posición); si no,
  o si la pestaña no existe, guarda la lista entera leída en ese momento, como
  antes. Una columna que falta al final se agrega.
- **El número que cede** (`numeroQueCede()`, `sinNumeroRepetido()`): ya
  escrita la ficha nueva, se vuelve a leer la pestaña; si una de más arriba
  tiene el mismo número, **cede la de más abajo** —la que llegó después— y
  toma el más alto + su lugar entre las que ceden, así varias creadas a la vez
  no vuelven a chocar entre ellas. Mira hasta cinco veces, y comprueba que la
  fila siga siendo la suya (si se borró una de arriba, la busca por número y
  nombre). Puede saltarse un número: *C-0043* no existe y está bien. Vale para
  los clientes y los socios (`crearSocio()`).
- **De paso**: crear un vendedor desde *Vendedores* con dos empresas activas
  escribía la lista de cuentas de la empresa que se miraba en la pestaña de la
  casa; ahora la cuenta nueva va a la casa, como toda la lista. Y el catálogo
  que vuelve después de guardar *Productos* va sin costos a quien no los ve
  (antes los traía).
- ***Quitar* un colaborador** pasó a ser su propia llamada (`DELETE
  /api/extras/colaborador`): responde 409 si tiene días agendados, en vez de
  dejarlo suelto en los extras. Uno nuevo sin nombre se quita solo en la
  pantalla.

**Una pantalla nueva que guarde una lista entera lleva su huella**, igual que
estas cinco: el `GET` la manda, el `PUT` la compara antes de escribir y
devuelve la nueva. Y lo que se guarda de a uno escribe su fila, no la lista.

**Lecturas de Google**: los guardados de una lista entera, ninguna más (la
huella se compara con lo que la ruta ya leía). Guardar una ficha suelta, una
lectura fresca de su pestaña. Un cliente o un socio nuevo, una lectura más
(y una escritura si cede). **Ningún permiso ni columna nueva.** Ninguna ayuda
lo describe: el aviso se explica solo.

**Probado en el panel de ejemplo**: dos cuentas con *Productos* abierto, la
segunda guarda encima y recibe el aviso sin borrar lo de la primera; lo mismo
en las otras cuatro listas; un trabajador nuevo, cambiado y quitado, sin tocar
a los demás; seis clientes a la vez (tres veces) y cuatro socios a la vez, con
números distintos.

## ✎ Editar, también en una reserva de Shopify, para la anfitriona (2026-11-30)

Lo pidió el cliente con una foto del botón *✎ Editar* de una reserva a mano:
*"me pide este mismo botón para las reservas que entraron de Shopify… sea
reserva Shopify o sea a mano, tiene su botoncito editar. Simplemente por detrás
tienes que asegurarte que no pueda cambiar los datos que llegaron de Shopify y
que tampoco influye en la próxima llamada de control a Shopify"*.

- **En la página del día, la anfitriona ve *✎ Editar* en toda reserva de hoy
  en adelante** que no venga de una cotización. En una a mano abre el
  formulario de siempre; **en una de Shopify, su propia ventana**
  (`EditarComprada`):
  - ***🔒 Lo comprado en Shopify***: los menús, las personas y si pagó. Se ve,
    no se toca.
  - ***Quién reserva***: el nombre, el teléfono, el día, la mesa y una nota
    (el teléfono y el día, desde la segunda pasada: ver abajo).
  - ***¿Quiénes vienen?***: parte de lo comprado y se deja lo que viene
    (`ElegirAgregados`, con el ✎ del precio). Abajo dice lo que va a pasar.
- **Es la cuenta de la llegada** (`llegadaDe()`, con `vienen` en `PATCH
  /api/reservas/<fila>`): los de más, como agregados; otra composición, como
  menú real con su marca *Antes de llegar: … → …*; lo mismo, nada. **No marca
  asistencia** ni espera la hora de apertura. Si la reserva ya llegó, es la
  llegada tal cual.
- **Si vienen menos, queda una nota** (lo decidió el cliente: *"sin la lógica
  que el encargado de pagos tenga que aprobar… solo dejar nota. Y ahí se
  decide si se inicia un proceso de devolución o no"*): en `Nota de pago`,
  *Vienen 8 de 10 pagados: ver si se devuelve (cuándo, quién)*. Lo comprado no
  cambia y el panel no devuelve plata. Lo mismo en la llegada de una ya pagada
  (*Llegaron 8 de 10…*), además del aviso al jefe de turno.
- **El candado es del servidor**: de la anfitriona, en una de Shopify, acepta
  solo el nombre, el teléfono, el día, la mesa, la nota, quiénes vienen, el
  precio anotado y lo de la entrada. Los menús, las personas, el monto o el
  pago responden 403, aunque se manden por fuera de la pantalla.
- **Shopify no lo pisa**: lo comprado queda en sus columnas; los cambios van
  en `Agregados`, `Menú real`, `Personas reales`, `Mesa`, `Nota de pago` y
  `Precios anotados`, que la tienda no escribe ni compara; el nombre queda en
  `Cambiado en el panel`, como siempre.
- **Lecturas de Google, permisos y columnas**: nada nuevo (sigue con
  `asistencia`). **Ayuda**: uno nuevo, `compradoShopify`, y el `?` del
  calendario. **Ventanas**: `v-reserva-editar-comprada`.
- **El teléfono, el día y el botón en la Recepción** (segunda pasada, el mismo
  día: *"la anfitriona sí tiene que poder editar el teléfono… contesta el
  teléfono durante la semana… también puede poder mover el día. Y también
  quiero el botón en la recepción"*):
  - **El teléfono**: **la anfitriona ve el número completo de las reservas de
    hoy en adelante** (tercera pasada, el mismo día: *"sí, quiero que ella vea
    el número completo también"*): pasa de `nada` a `desdeHoy` en
    `alcanceDeContacto()`, igual que el encargado de turno; el historial sigue
    tapado. En la ventana el campo trae el número y se corrige ahí. Uno tapado
    nunca pisa el de verdad.
  - **El día**: de hoy en adelante, nunca a uno pasado (403). En una de
    Shopify queda en `Cambiado en el panel` y la tienda no lo devuelve.
  - **En la Recepción**, *✎ Editar* al lado de *📣 Avisar al jefe de turno*, en
    la reserva abierta con +. Es la misma ventana para las dos: en una a mano
    dice *✍ Lo reservado*, sin candado (`manual`); el pago y el monto de una a
    mano se siguen cambiando en *Reservas*, con el formulario completo. Una de
    cotización no lo trae. `/api/recepcion` manda `manual`, `deCotizacion`,
    `notaPago`, `pagada` y `fecha`. Lo usa también el encargado de turno.
- **Lo que no cambió**: el encargado sigue con su formulario completo en la
  página del día. **Medidas**: 559px en el computador; en el celular la
  ventana pasa de una pantalla (906px de contenido) y se desliza.

## ¿Quiénes llegaron y qué comen?: la llegada reemplaza, no suma (2026-11-29)

Lo encontró el cliente en el fin de semana de prueba: una reserva de Shopify
de 8 quedó en 16, y otra de 10 en 21. *"Las lógicas de cuando ella edita
precios dentro de una reserva o agrega personas no funcionan bien"*. Se le
propuso y dijo *"sí, a los tres puntos"*.

**Qué pasaba** (no era un error de cuenta ni Shopify pisando datos): la
anfitriona solo podía **sumar** gente. Para decir *"son los mismos 8, pero 2
niños y 6 adultos, a 44 y 19"* lo único a mano era *Agregar a la mesa* —el
único lugar con el ✎ en una de Shopify—, y el panel lo sumaba encima.

- **En la Recepción, al apretar *Llegó***: *✓ Sí, las N* como siempre, y
  debajo ***¿Llegó otra cosa? Deja lo que llegó***: cada menú con su − y + y
  su ✎, **partiendo de lo reservado** (`ElegirAgregados`, la pieza de
  siempre). Abajo, la frase de lo que va a pasar (*Reservaron 8 · llegaron 8 ·
  1 Tradiciones de menos y 1 Niños de más: es el mismo grupo, no se suma
  nadie*) y *Llegaron N*.
- **El servidor decide qué significa** (`llegadaDe()` en `lib/mesa.ts`, pura y
  con pruebas; `PATCH /api/reservas/<fila>` con `llegada`, contra lo reservado
  al momento):
  - **igual**: nada cambia.
  - **más**, sin nadie de menos en ningún menú: los de más, como agregados.
  - **cambio** (otra composición, con la misma gente o más): queda como **el
    menú real** de la reserva (`Menú real`, `Personas reales`), con la marca
    *Cambio de menú · En la llegada: … → …*, como una rectificación; lo
    agregado se vacía. La reserva original se sigue viendo. Shopify y la
    cotización no lo pisan (son las columnas de la rectificación). Con un
    descuento ya puesto, su marca no se toca.
  - **menos**: la reserva no cambia; aviso al jefe de turno con lo que llegó.
- **La anfitriona lo manda con `asistencia`** (`llegada` en `DE_LA_ENTRADA`):
  no puede escribir el menú real por su cuenta, solo decir qué llegó. **Ningún
  permiso cambió.**
- **La tarjeta de la Recepción muestra lo que llegó** (`menuBase`,
  `personasBase` de `/api/recepcion`), y volver a contar parte de eso.
- ***Agregar a la mesa* dice en cuánto queda** antes de guardar (*La mesa
  queda en 10: 8 de la reserva + 2 que se suman*), y **si lo agregado iguala o
  pasa a lo reservado, pregunta** *¿Se sumaron N personas más, o es el mismo
  grupo con otro precio?*: *Es el mismo grupo: guardar solo el precio* o *Sí,
  se sumaron N*. `MesaReserva` recibe `reservadas`.
- **El precio anotado vale también en una de Shopify por pagar** (lo decidió
  el cliente): Fudo dice *Solo reserva · cobra el precio anotado*. **Una ya
  pagada no se toca**: su menú no se cobra. Una de cotización, el suyo.
- **Un solo total en Fudo**: con gente agregada, *Total con lo agregado: $…*
  (`totalAgregados()`), en una por pagar.
- **El monto sigue al precio anotado** en una reserva a mano cuyo monto era el
  calculado (`montoDeMenus()`): cambiar el precio desde la mesa lo recalcula.
  Un monto escrito a mano no se toca.
- **Lecturas de Google**: una más (`Menús`) solo al cambiar un precio desde la
  mesa en una reserva a mano. **Ninguna columna nueva.**
- **Ayuda**: el `?` de la Recepción, `agregadosMesa` y la misión *Llegó* (texto
  y foto `anf-llego`).
- **Probado en el panel de ejemplo**, como anfitriona a 1280 y 393px: un
  cambio (4 Tradiciones → 3 + 1 A Brasas abiertas: sigue en 4 y Fudo cobra
  $222.000), dos de más en una pagada (se cobran aparte) y uno de menos (aviso,
  la reserva igual); y como encargado, la frase y la pregunta de la mesa.
- **Lo que no hace**: *No vino* después de un cambio no borra el menú real (lo
  deshace el encargado en *Rectificar*).

## La anfitriona ve el calendario y prepara los días (2026-11-29)

Lo pidió el cliente: *"la anfitriona tiene que poder cambiar el día… a veces
hacer arreglos para el siguiente día, entonces tiene que poder moverse como
calendario"*, y después *"mejor dale a la anfitriona también acceso al
calendario"*. Eligió la recomendación: esconderle el costo del equipo y la
propina, y lo demás dejarlo a la vista.

- **El permiso `ver` suma a la anfitriona** (`auth.ts`): en su menú aparece
  *Reservas*, con el calendario y la página de cada día. **Al entrar sigue
  cayendo en la Recepción** (`Entrada.tsx`).
- **Ve** el cupo, cómo viene el pago y el monto de cada reserva, y lo cotizado.
  **No ve** el costo del equipo ni la propina: van en el bloque *Equipo* y en
  la tarjeta del calendario solo para quien tiene `equipo`, que ella no tiene.
- **En la página de cualquier día, *Agregar reserva***, con la fecha fija en
  ese día (`anfitrionaAnota`, `soloHoy` del formulario). **También en un día
  que ya pasó** (lo pidió el cliente el mismo día: *"que agrega una reserva en
  el día anterior… en un día pasado"*); hasta entonces, de hoy en adelante, y
  antes, solo hoy. El servidor la deja sin el permiso `anotar` (`POST
  /api/reservas`). **Un día ya cerrado sigue pidiendo corregirlo**, que ella
  no puede: ahí la anota el encargado de turno.
- **De hoy en adelante, la mesa** de cada reserva, también antes de la
  apertura (`puedeAsignarMesa`, `mesaEditable` de `MesaReserva`).
- **Lo del día mismo sigue siendo del día**: *Vino / No vino*, agregados y el
  valor final, solo hoy y desde la apertura (`anfitrionaOtroDia`).
- **En un día que ya pasó, lo único que hace es anotar**: el servidor le
  rechaza cualquier cambio a una reserva de un día pasado (`PATCH
  /api/reservas/<fila>`).
- **Edita las reservas anotadas a mano, de hoy en adelante** (lo pidió el
  cliente el mismo día: *"las reservas que hace anfitrión a mano, y muchas
  veces también… Cristóbal… tienen que poder editar las reservas a mano sin
  restricción de horario"*; eligió la recomendación). *✎ Editar* le sale en
  una reserva `MANUAL-…` que no viene de una cotización, en un día de hoy en
  adelante, y el servidor lo comprueba (`anfitrionaEdita` en `PATCH
  /api/reservas/<fila>`, con el permiso `asistencia`): una de Shopify, una de
  cotización o un día pasado responden 403. Puede moverla a otro día, nunca a
  uno pasado.
- **Y el encargado de turno edita cualquiera, también la que anotó otro**
  (`puedeTocarReserva()`): del 12-11 a ese día solo tocaba las suyas y las de
  Shopify. Operaciones ya podía. Vale para editar, *Se cayó…* y soltar.
- **Lo que no tiene**: editar las de Shopify o de cotización, borrar,
  *Se cayó…*, cerrar o corregir días, abrir fechas, el cupo, equipo, turnos, cotizaciones y plata.
  Sin permisos nuevos fuera de `ver`.
- **Lecturas de Google**: ninguna más. **Ayuda**: el `?` del calendario, lo
  que hace la anfitriona (`roles.ts`) y la misión de la recepción.

## El precio de cada menú, editable en la reserva (2026-11-28)

Lo pidió el cliente: *"cuando agregan, por ejemplo, el menú Tradiciones, que
hay un botón editar al lado de cada menú… en vez de 49, que se respeten los 44
de una reserva pagada en este momento, porque pasan estos casos"*.

- **Bajo el nombre de cada menú del formulario de reserva**
  (`ReservaForm`), su precio (*$49.000 c/u*) y un ***✎*** de 36px que lo
  vuelve un campo: se escribe el precio de ese menú **solo para esta
  reserva**, y el monto sugerido se recalcula. Cambiado, el precio va en
  dorado. *A la carta* no lleva precio.
- **Y se guarda menú por menú** (2026-11-29, lo marcó el cliente: *"la
  anfitriona recién editó el precio del menú Tradiciones en una reserva show
  up, pero le queda el precio en 49.000… aunque puso 44"*). Antes se guardaba
  solo el monto, y la caja de Fudo de una reserva a mano por pagar volvía a
  cobrar con el precio de *Productos*; al editarla, el ✎ mostraba 49 y el
  monto no se movía. Ahora:
  - **Columna nueva al final de `Reservas`: `Precios anotados`**
    (*"Tradiciones=44000|Niños=15000"*, solo los que no son el de la lista;
    `leerPrecios()`, `textoPrecios()` y `precioEnLaReserva()` en
    `lib/mesa.ts`, con pruebas). Shopify no la toca.
  - **La caja de Fudo los cobra** (`comoIngresar()`): *4 × Tradiciones a
    $44.000 · precio anotado*, con el título *cobra el precio anotado*. Solo
    en una reserva a mano: Shopify cobra el de la tienda y una cotización, el
    suyo.
  - **Al editar una reserva**, el ✎ trae el precio guardado, y si el monto era
    el calculado, sigue al calculado: cambiar un precio o un menú lo mueve.
    Cambiar un precio con el ✎ vuelve a usar el calculado.
  - **En *Agregar a la mesa*, cada menú con su precio y su ✎**
    (`ElegirAgregados` con `precios` y `onPrecio`, en la página del día y la
    Recepción): lo pidió el cliente, *"ahí agrega menús y ahí falta el botón de
    editar el precio"*. Se guarda con lo agregado, y vale para toda la reserva
    (la misma gente pidiendo lo mismo), en cualquier reserva. La anfitriona lo
    guarda con `asistencia` (`DE_LA_ENTRADA`).
- **El ✎ es una sola pieza, `PrecioMenu`** (2026-11-29, lo pidió el cliente:
  *"desde el botón editar tienes primero el precio del sistema, los 49.000, y
  luego tú puedes editarlo y poner el precio que quieres… ordena bien el
  código y el flujo para que quede estable"*). Antes cada pantalla tenía su
  campo, y un precio a medio escribir ya contaba.
  - Cerrado: *$49.000 c/u* y ✎. **Abre con el precio que vale ahora escrito y
    seleccionado**; ✓ o Enter lo dejan, ✕ o Escape no cambian nada (Escape no
    cierra la ventana). Vacío o sin número, pide el precio.
  - Cambiado: el precio en dorado, *sistema $49.000* y **↺**, que vuelve al
    del sistema. Escribir el mismo del sistema también lo suelta.
  - **Un número bajo 1.000 se lee en miles** (`montoDeMenu()`): *44* es
    $44.000. Lo mismo al leer la columna (`leerPrecios()`): un *Niños=19*
    guardado antes vale $19.000. *0* es cero (un invitado).
  - En el formulario de reserva, en *Agregar a la mesa* (página del día y
    Recepción) y en *¿Qué come la persona de más?* de la llegada.
  - **En el celular**, la columna del menú deja unos 115px al lado de − y +:
    el precio va sin *c/u* y el del sistema tachado, sin la palabra. Abierto,
    ✓ y ✕ bajan juntos bajo el campo.
  - Probado en el panel de ejemplo, como anfitriona y como encargado, a 1280 y
    393px: el formulario, la mesa y la llegada con gente de más, y que la caja
    de Fudo cobre el precio guardado.
- Es la misma pieza para la anfitriona (Recepción), el encargado de turno y
  todos los que anotan reservas. **Ningún permiso ni lectura**; la columna,
  desde el 2026-11-29.
  **Ayuda**: `montoDeLaReserva`, `menusDeLaReserva` y `agregadosMesa`.

## El canje, el show de quien come a la carta y los días cotizados en los calendarios (2026-11-28)

Lo pidió el cliente en tres mensajes, con una foto de la ventana *¿Las
mandaste?*: *"esta notificación quiero que solo aparezca cuando entra a
cotizaciones, no cada vez que cambia una página… cuando se marca mandado…
me gustaría que en reservas también ya aparece el día con esa cotización"* (y
*"en turnos y extras también"*); *"hay que agregar la opción para la
anfitriona… por canje… marcar directamente porque canje con monto cero y
pagado"*; y del show: *"en la opción a la carta una casilla que dice show
ecuestre… a la encargada de turno le cae también la información que tiene
que cobrar el show"*, *"hay que poder decir cuántos y solo a la carta…
anfitrión o encargado de turno tiene que poder modificar el precio final"*.

- ***¿Las mandaste?*, solo en Cotizaciones**: la portada ya no muestra el
  grupo *Listas que no figuran como mandadas* (`CalendarView` no le pasa
  `sinConfirmar`). Las cotizaciones nuevas del sitio siguen saliendo en las
  dos, hasta *Entendido*.
- **Los días con una cotización mandada salen en Reservas, Turnos y Extras**
  (`/api/ocupacion` suma los días de `posiblesDeLosDias()`): un viernes que no
  es de la regla ni se abrió aparecía solo en Cotizaciones. Sale sin cupo, con
  *1 cotización · 40 posibles*; no se abre solo. Ninguna lectura más (lo
  cotizado ya venía en la tanda).
- ***🤝 Canje*** (`CANJE`, `esCanje()` en `lib/pagos.ts`): un cuarto botón
  junto a *Pagada · Abonada · Por pagar* (ahora en dos filas). **Es *Pagada*,
  sin monto, con la nota *Canje*** y lo que se escriba (*Canje · influencer*):
  no es un estado nuevo, así el cupo, la preferencia y los filtros siguen
  iguales. La pastilla del pago y el ícono de la línea dicen *🤝 Canje*, en
  morado. En Fudo, *Canje · ingrésalo sin cobro*. **Le llega a pagos** como
  toda reserva anotada pagada (`marcasDePago()`; la recomendación que se le
  dio al cliente). La anfitriona lo anota en la Recepción, solo hoy.
- ***🐎 Ven el show ecuestre*, bajo *A la carta*** del formulario (aparece
  con gente a la carta): *¿Cuántos?* con − y + (no más de los que comen a la
  carta) y *c/u $*, que parte con el *Precio en el local* del producto Show
  de *Productos* y se cambia ahí mismo. **Sin ese precio queda en blanco**: el
  show de un evento es un monto fijo, no por persona, y no se inventa. Suma
  al monto de la reserva. Columna nueva al final de `Reservas`: **`Show a la
  carta`** (*"3|15000"*, `showAparte()` en `lib/mesa.ts`), que Shopify no
  toca. **No suma personas ni va a la cocina.**
- **Quien cobra lo ve**: ***🐎 Cobrar show · 3 × $15.000*** (`PastillaShow`)
  bajo el nombre en la página del día y en la Recepción, y la caja de Fudo lo
  repite (*ingrésalo en Fudo*) en cualquier estado del pago, también en un
  canje.
- **Permisos**: ninguno nuevo. **Lecturas de Google**: ninguna más.
  **Ayuda**: el `?` de la Recepción y dos nuevos, `showALaCarta` y `canje`.
- **El panel de ejemplo**: el jueves 12, *Grupo Ciclistas Maipo* (4 a la
  carta, 3 con show a $15.000) y *Revista Campo Chileno* (canje).

## La Recepción anota reservas de hoy, *A la carta* y la mesa (2026-11-28)

Lo pidió el cliente con una foto del formulario *Agregar reserva*: *"necesito
que la anfitriona pueda agregar una reserva también con el mismo formulario,
pero tiene que haber la opción de agregar a la carta… y la anfitriona debería
poder escribir a cuál mesa se asignó la reserva"*, y *"encargado de turno
también debería poder gestionar todo esto"*. Eligió: la anfitriona **solo
hoy**, y *A la carta* **como los agregados**, no como un producto.

- ***+ Agregar reserva* en la Recepción** (`RecepcionVista`): el formulario de
  siempre (`ReservaForm`), con la fecha fija en hoy (`soloHoy`). Lo ven la
  anfitriona y quien ya anota reservas (`anotar`: el encargado de turno,
  operaciones, pagos, la gerencia y el administrador). **El servidor deja a la
  anfitriona anotar solo para hoy** (`POST /api/reservas`, 403 con otro día);
  sin el permiso `anotar` a la anfitriona, a propósito: así no se le abre nada
  más. Si marca *Pagada* o *Abonada*, le llega a pagos como a todos.
  `/api/recepcion` manda `anotar`, los menús del sitio y sus precios.
- ***A la carta*, al final de los menús del formulario**, *sin precio*: la
  misma palabra de los agregados de la mesa (`A_LA_CARTA`). Se guarda en el
  menú de la reserva (*"2 × Tradiciones + 1 × A la carta"*), **suma personas y
  no va a la cocina** (`menuEnLaMesa()` con `sinCarta()`, en `lib/mesa.ts`). El
  monto no lo cuenta: se escribe a mano o queda en el valor final de la mesa.
- ***Mesa***: en qué mesa se sentó, texto libre (*12*, *Terraza 3*). Columna
  nueva al final de `Reservas`, **`Mesa`** (`numeroMesa`), que Shopify no toca.
  Se escribe en el formulario y en *La mesa* de una reserva que llegó
  (`MesaReserva`, en la fila del valor final, se guarda sola al salir del
  campo; mientras se cobra se esconde, para que la ficha del cobro quepa:
  637px). Sale como pastilla *Mesa Terraza 3* (`PastillaMesa`), en la
  Recepción y en la página del día. **En la página del día, en el computador,
  va en su propia columna, a la izquierda del ícono del pago**, y cada fila deja
  su lugar aunque no tenga mesa (lo pidió el cliente: *"en reservas agregar
  asignado a mesa 11 si la anfitriona asignó una mesa"*; `data-columna="mesa"`);
  en el celular, bajo el nombre y el menú (como columna, el menú se partía letra
  a letra). **En la Recepción sigue al lado del nombre**: sus tarjetas van de a
  dos por fila, no son una lista con columnas, y una columna doblaba el menú y
  dejaba la ficha del cobro en 658px, fuera de 1280×650. La anfitriona la cambia con `asistencia`
  (`DE_LA_ENTRADA`, que suma además el `id`).
- **Lecturas de Google**: ninguna más. **Permisos**: ninguno nuevo; la
  anfitriona anota hoy por una regla del servidor. **Ayuda**: el `?` de la
  Recepción, uno nuevo (`numeroMesa`) y lo que hace la anfitriona (`roles.ts`).
  **Ventanas**: `v-reserva-recepcion` (435px).

## El Informe abre en el mes (2026-11-28)

Lo eligió el cliente (*"opción A"*) cuando Darinka y Francisca salían con *1
día que vino*: el Informe abría en la semana pasada (16 al 22) y sus días de
esta semana no entraban. Ahora abre en el **mes en curso**, como Vendedores y
los links personales; para pagar la semana, *Semana* y ◀. **Ayuda**: el `?`
del Informe y la misión *El informe*.

## El ojo de la contraseña, en la entrada (2026-11-28)

Lo pidió el cliente: *"agregar en el login el típico ojo para revisar la
contraseña ingresada"*. Un botón 👁 / 🙈 dentro del campo (`Entrada.tsx`), que
muestra u oculta lo escrito. **También en *Cuentas → Contraseña de …***
(2026-11-30, lo pidió el cliente con una foto: *"aquí quiere tener el típico ojo
para ver contraseña también"*): los dos usan la misma pieza, `CampoClave`.
Ninguna lectura, permiso ni columna.

## El sueldo de un contratado, y *¿Desde cuándo?* (2026-11-28)

Lo pidió el cliente: Felipe López pasó a contratado *"ya todo el noviembre"* y
en el Informe seguía con su turno por jornada ($40.000); y *"ármalo para que se
pueda ingresar su sueldo de contrato y luego gestionar el pago también, y así
también nos queda para el análisis el dato"*.

**Por qué pasaba**: cada turno guarda la modalidad de ese día, a propósito (si
no, cambiar la ficha reescribiría meses ya pagados). El turno del 16 se pasó
por turno y quedó así.

- ***Sueldo mensual*** en la ficha (Equipo y la ficha que se abre desde el
  día), en el lugar de la *Jornada* cuando es contratado, con su `?`
  (`sueldoContrato`). Columna nueva al final de `Trabajadores`: **`Sueldo de
  contrato`**. Lo fija quien fija los sueldos (`sueldos`) y, como la jornada,
  pasa por *Por confirmar* de pagos (`plata.ts`).
- **En el Informe** (`sumarSueldosDeContrato()` y `mesesDeContrato()` en
  `lib/equipo.ts`, con pruebas): entra **el último día de cada mes** en que la
  persona está contratada —como el sueldo fijo de un vendedor: el mes se ve,
  una semana suelta no lo suma—, más sus horas extra y ajustes. *Contratada ese
  mes* es: su último turno del mes es de contratado; sin turnos ese mes, lo que
  dice su ficha, si sigue activa. Aparece aunque no tenga turnos. La tarjeta
  dice *Sueldo de contrato*; se paga como un sueldo (*Pagado completo* /
  *Pago parcial*) y no pide boleta. `/api/informe` manda `contratos`.
- **En el link personal**: el azulejo *Sueldo* con *contrato $X · va en tu
  liquidación*.
- **En Estadísticas del equipo**: una fila propia, ***Sueldos de contrato***
  (`CONTRATOS`), el último día de cada mes hasta el mes en curso, sin contar
  jornadas: el promedio por jornada de cada puesto sigue siendo el de los
  turnos. Entra en *Costo del equipo*. `/api/estadisticas` suma
  `Trabajadores` a su tanda.
- ***¿Desde cuándo?*** (`DesdeCuando`, `cambioDeModalidad()`, `POST
  /api/equipo/modalidad`): al cambiar la modalidad, la ventana pregunta *Desde
  hoy*, *Desde el 1 de este mes* o *📅 Elegir día…*, muestra cada turno que
  cambia y cuánto (*$35.000 → $0*), y **un día que ya tiene un pago de sueldo
  no se toca**. Se confirma con *Cambiar N días*; *No, dejar los turnos como
  están* no cambia nada. Queda en la bitácora con cada día, también los
  cerrados. Pasando a *por turno*, un turno sin jornada toma la de la ficha.
  Permiso `sueldos`. Mide 339px (escena `v-desde-cuando`, que intercepta el
  guardado para no tocar el ejemplo).
- **Lecturas de Google**: `/api/estadisticas` lee `Trabajadores` en su tanda;
  `/api/equipo/modalidad`, una tanda (Turnos, Pagos, Trabajadores) y, al
  confirmar, Turnos fresco y una escritura. **Ningún permiso nuevo.**
- **Ayuda**: `modalidad`, `sueldoContrato`, `desdeCuando`, `estEqCosto` y el
  `?` del Informe.
- **El panel de ejemplo**: Hernán Bravo, contratado, con $650.000.

## La liquidación: quien vende con contrato (2026-11-28)

Lo pidió Felipe, de pagos, en un comentario de 💬: *"en el cómo se paga las
comisiones falta que sean imponibles dentro de su remuneración; hoy tenemos
solo factura y boleta de honorarios"*, *"para Cristóbal, que tiene contrato y
vende"*. El cliente aprobó la propuesta (*"hazlo así"*).

- **Una tercera opción en *¿Con qué documento se le paga?***
  (`CamposDocumento`): ***Liquidación (contratado)***. Se guarda en la misma
  columna `Documento` de `Vendedores`, como *Liquidación* (`Impuesto` queda en
  blanco). Ninguna columna nueva.
- **Lo que gana como vendedor** —comisión, monto por evento y bono— **va
  imponible en su liquidación de sueldo**: sin boleta, sin retención y sin
  *falta la boleta* (`desgloseDocumento()` y `cuentaBoleta()` en
  `lib/boletas.ts`: se le transfiere lo mismo y nunca *falta*).
- **El panel no calcula AFP, salud ni impuesto**: dice cuánto suma, como
  monto imponible; los descuentos legales se calculan en la liquidación.
- **Sin caja del documento** (desde el 2026-12-03, lo pidió el cliente: *"saca
  el aviso en caso de imponible, esa sección solo sirve ahora en boleta y
  factura"*). Hasta ese día `CajaBoleta` pasaba a *📄 Liquidación · Comisión
  imponible*; ahora no se dibuja con liquidación, en el link personal, en *💰
  Mis ventas* ni en el Informe. Lo dicen: en el Informe, la tarjeta con
  *Imponible · va en su liquidación de sueldo*; en Vendedores, *📄 Liquidación
  de sueldo · imponible* y *Este periodo: $X imponible*; en el link personal y
  en *Mis ventas*, el trato (*Se paga con tu liquidación de sueldo*).
- **El sueldo fijo de la ficha se deja en 0**: el sueldo ya lo paga su
  contrato. Si tiene uno escrito, Vendedores lo avisa en ámbar (no lo borra).
- **Pagar** se registra como siempre.
- **Lecturas de Google, permisos y columnas**: nada nuevo. **Ayuda**: el `?`
  de Vendedores, el del Informe y el del sueldo fijo.

## *Extra desayuno* entre los motivos de una suma (2026-11-28)

Lo pidió el cliente con una foto del ajuste de una persona en el equipo del
día: *"agrégame en este campo la opción extra desayuno"*. Es un botón más en
*+ Sumar* (`MOTIVOS_AJUSTE.suma` de `lib/equipo.ts`), antes de *Otro*: llega a
la línea del equipo, de los extras y al ajuste del Informe, que usan la misma
lista. Se guarda como texto en el motivo, igual que los demás. Ninguna
lectura, permiso ni columna; ninguna ayuda nombra los botones.

## Las tareas: quien la mandó la da por resuelta (2026-11-28)

Lo pidió el cliente con una foto de una tarea que mandó, donde solo podía
*✕ Anular*: *"debo poder dejar resuelta la tarea que envié también, cuando el
que tenía la tarea me entregó lo esperado"*.

- **Quien la mandó tiene ***✓ Resuelta***** al lado de *✕ Anular*
  (`puedeHacer()` en `lib/tareas.ts`): la deja **hecha**, a su nombre (*Hecha
  por …*), con una nota opcional, y se va a *✓ Cerradas*. *Anular* queda para
  lo que ya no hace falta.
- Ningún permiso, columna ni lectura. **Ayuda**: el `?` de *Mi panel*.

## El calendario se llama *Reservas* en el menú (2026-11-28)

Lo pidió el cliente: *"quiero que el botón calendario se llame reservas"*. La
banda de esa pantalla ya decía *Reservas · Fechas abiertas*.

- **El botón del menú dice *Reservas*** (`paginas.ts`; la dirección sigue
  siendo `/`). **Solo el botón del menú** (lo precisó el cliente: *"cuando uno
  está en listas, está bien que dice volver al calendario. Está dentro de
  reservas, está el calendario y la lista… solo cambies en ayuda y en el
  botón"*): *← Calendario* de la página del día, *← Volver al calendario* de
  Estadísticas y el de Cotizaciones siguen igual.
- **Ayuda**: las fotos de la ayuda que muestran el menú. Ninguna lectura,
  permiso ni columna.

## Cada sección, su color: el paso Productos de cotizar (2026-12-02)

Lo marcó el cliente con una foto del paso 3 de la ventana de cotizar, como
ejemplo de lo que falta (*"ahí puedes trabajar"*): sus cuatro grupos iban en
gris.

- ***Menús*** en dorado (como en el formulario de una reserva), ***Extras y
  arriendo*** en añil (el color de los extras), ***Fuera del local*** en
  celeste y ***🧾 En la cotización*** en el rosado de las cotizaciones
  (`TONO_CATALOGO` en `CotizacionDialogo`). El marco de cada grupo en su tono y
  el título en su ficha rellena (`fichaTitulo`).
- **Mide lo mismo**: 700px a 1280×650 (ya anotada en `NO_CABEN`).
- **Las fichas de los títulos son iguales** (`FICHA_PASO_3`; lo corrigió el
  cliente con una foto el mismo día: *"se rompen las reglas de las columnas y
  se deberían ver los 3 puntos de forma equitativa e iguales de importantes"*):
  el mismo ancho (10,5rem), un renglón, centradas, y las tres de la izquierda
  con el mismo borde. En la primera versión cada una medía lo que su texto,
  *Extras y arriendo* se doblaba en dos y *En la cotización* iba corrida hacia
  adentro. **Regla que queda**: los títulos de secciones hermanas van en
  fichas del mismo ancho y en la misma vertical, no cada una a su medida.
- **Lo que falta de las ventanas**: el paso 1 de cotizar y las ventanas chicas
  de cotizaciones ya están (ver arriba); quedan las fichas de cliente,
  producto, promoción, vendedor, trabajador y colaborador, y la reserva
  abierta en la Recepción.
- Lecturas, permisos y columnas: nada. Ninguna ayuda lo describe.

## La libreta del equipo, etapa 3: el refresco solo y el link personal (2026-12-02)

El cliente: *"vaya con etapa 3"*. Al proponer la libreta había elegido que
quienes no tienen cuenta *leen y marcan* desde su link personal.

- **Se refresca sola** (`TareasVista`): al volver a la pestaña del navegador y
  cada dos minutos mientras se mira. **Cuesta una lectura de Google por vez**
  (`/api/tareas`); los comentarios, solo al volver. Con la pestaña escondida no
  pregunta. No avisa al celular: eso sigue siendo el pendiente 18.
- **Mandarle a quien no tiene cuenta** (`ClaseExterna` en `lib/tareas.ts`): en
  *Para*, ***🧑‍🍳 Del equipo…*** abre el buscador con los trabajadores y los
  colaboradores activos. En la columna `Para` van como `equipo:<nombre>` y
  `extra:<nombre>`. Un **aviso** puede ir además a ***🧑‍🍳 Todo el equipo***
  (`grupo:equipo`) o a ***🎪 Los colaboradores*** (`grupo:extras`); una tarea a
  un grupo entero no, por lo mismo que a *Todos*. Se mezclan con cuentas y
  roles en la misma tarea.
- ***Todos* sigue siendo las cuentas del panel**: al equipo sin cuenta se le
  avisa con su grupo.
- **En el link personal** (`mi/[token]/Libreta.tsx`), arriba de todo, ***📋 Tu
  libreta***, en celeste, con el número de lo que le toca: cada tarea con *✓ Ya
  lo hice*, cada aviso con *👍 Visto* (y *✓ Lo viste* después), el hilo y
  *Responder…*. Sin nada pendiente, no se dibuja. Trabajador y colaborador; el
  vendedor tiene cuenta y el socio comercial no entra en la libreta.
- **Sin JavaScript**, como toda esa página: cada botón es un formulario a
  **`POST /mi/<token>/libreta`**, que vuelve a la página con *✓ Listo, quedó
  anotado*. Lo protege el token de la dirección (ya es público por el prefijo
  `/mi/`); acepta solo `hecha`, `visto` y `comentar`, sobre lo que es de esa
  persona (`puedeHacer()` con lo escrito al momento). **No manda, no edita, no
  anula ni reabre.** *Hecha* y *respondió* quedan en la bitácora con su nombre
  y el rol *link personal*.
- **Quien entra por su link nunca es quien la mandó** ni recibe lo de una
  cuenta, aunque se llame igual que una (`laMande()`, `esParaMi()` con
  `clase`).
- ***Visto por N de M*** cuenta también a los del equipo y a los
  colaboradores.
- **Lecturas de Google**: `/api/tareas` suma `Trabajadores` y `Colaboradores`
  a su tanda (ninguna más); el link personal suma `Tareas` a la suya (ninguna
  más); cada botón del link, una tanda y la de `Tareas` fresca. El refresco,
  una cada dos minutos por pantalla abierta y a la vista.
- **Permisos y columnas**: ninguno. **Ayuda**: el `?` de *Mi panel*.
- **Probado en el panel de ejemplo, con el navegador sin JavaScript**: la
  administradora le manda una tarea a Luis Contreras y un aviso a todo el
  equipo; él los ve en su link, marca visto, responde y marca hecha; la
  administradora lee *Visto por 1 de 9: Luis Contreras* y *Hecha por Luis
  Contreras*.

## La libreta del equipo, etapa 2: avisos, notas y los comentarios en la misma lista (2026-12-02)

El cliente: *"parta con etapa 2"*, *"dale con la etapa 2"*. Era lo decidido al
proponer la libreta (ver la etapa 1, más abajo).

- **Tres cosas, elegidas arriba al escribir** (`TIPO_TAREA` en `lib/tareas.ts`):
  - **☐ Tarea**: se hace. Como en la etapa 1.
  - **📣 Aviso**: se lee. Va a ***📣 Todos***, a una persona o a un rol; sin
    plazo. Quien lo recibe aprieta **👍** (acción `visto`) y deja de salirle en
    *Para mí*; sigue vigente en *Avisos* hasta que quien lo mandó lo ***✕
    Retira***. **Nadie lo cierra por otro**, al revés de una tarea a un rol.
    Quien lo mandó —y quien ve todas— lee ***👁 Visto por 2 de 6: Marcela,
    Jorge***. Se puede responder en su hilo.
  - **📝 Nota para mí**: el bloc de cada uno. **No la ve nadie más, tampoco el
    administrador** (`tareasVisibles()`), no cuenta como pendiente y no va a la
    bitácora. Su casilla la da por lista; *✕ Borrar* pregunta.
- ***Todos* es `todos` en la columna `Para`** (`PARA_TODOS`): las cuentas con
  la libreta (`ROLES_CON_TAREAS`; la anfitriona no). **Solo para avisos**: una
  tarea a todos la cerraría el primero.
- **Dos columnas nuevas al final de `Tareas`: `Tipo`** (en blanco es una
  tarea; *Aviso* o *Nota*) **y `Visto por`** (nombres con `|`). Se agregan
  solas, **recién al escribir el primer aviso, nota o visto**
  (`columnasDeLaLibreta()` en `datos.ts`): una tarea común no cuesta una
  escritura más. Una planilla sin ellas se lee como antes.
- **La pantalla va en pestañas** (`TareasVista`), cada una con su color y su
  número: ***👉 Para mí*** (celeste, el número en rojo), ***📤 Lo que mandé***
  (morado), ***📣 Avisos*** (ámbar), ***📝 Mis notas*** (dorado), ***👥 Del
  equipo*** (añil, solo quien ve todas) y ***✓ Hecho*** (verde). Se ve una a la
  vez, con su banda. Reemplazan los grupos apilados de la etapa 1 y el botón
  *Tareas / Comentarios*. La banda de la pantalla dice *Mi panel · La libreta
  del equipo*.
- **Los comentarios de 💬 son hilos de las mismas pestañas**
  (`TarjetaComentario`, que `ComentariosVista.tsx` ahora solo exporta): al
  administrador, los nuevos y en curso en *Para mí*; a quien lo escribió, la
  respuesta sin ver en *Para mí* y los demás abiertos en *Lo que mandé*; los
  cerrados, en *Hecho*. **Estado y prioridad van plegados** detrás de *⚙ Estado
  y prioridad* (eran siete botones fijos en cada tarjeta). `?ver=comentarios`,
  el link de la portada, abre *Para mí*.
- **La caja de escribir conserva el tipo elegido** después de mandar (y
  *Todos*, si estaba): quien manda tres avisos no lo elige tres veces. **En el
  celular parte corta** —qué es y dónde escribir—, y *Para* y *Para cuándo*
  aparecen al empezar a escribir.
- **El contador de la portada** (`cuantasMeTocan()`) suma los avisos sin ver.
- **Lecturas de Google**: ninguna más (`/api/comentarios` ya se pedía al
  entrar). **Permisos**: ninguno. **Ayuda**: el `?` de *Mi panel*.
  **Ventanas**: cada pestaña es una pantalla de la prueba de espacio y de
  colores (`tareas-avisos`, `tareas-hecho`…).
- **El panel de ejemplo**: un aviso a todos visto por dos y una nota de la
  administradora.
- **Probado en el panel de ejemplo**, como administradora (1280) y como
  encargado (393): escribir una nota, mandar un aviso a todos, marcarlo visto
  desde otra cuenta y leer *Visto por 1 de 6*.
- **Queda para la etapa 3**: el refresco solo y el link personal de
  trabajadores y colaboradores.

## Turnos y Extras: los datos de la celda, parejos, y el mes en su banda (2026-12-02)

Lo pidió el cliente con una foto de Turnos: *"está muy desequilibrado la
relación entre el aviso, cuántas personas ya están confirmados, cuántos
clientes y las cotizaciones posibles. No extremadamente cambiarlo, pero
llevarlo a un equilibrio visual que siga la regla del videojuego"*. Se le
propuso con alternativas y eligió **pastillas parejas + banda**.

- **Qué pasaba**: lo cotizado (*120 posibles*) era una pastilla con borde; la
  gente reservada (*26 personas*) y el aviso (*faltan 2*), texto suelto. Tres
  datos del mismo nivel con tres pesos distintos, y cada uno a una altura
  distinta según el día.
- **Cada dato en su renglón fijo, con la misma pastilla** (`Renglon` en
  `CeldaMes.tsx`, todas del mismo tamaño): en Turnos, el pronóstico, el
  estado, ***👤 26 personas*** (`Pastilla tipo="reservas"`, nueva, sin color
  propio), ***👥 6 · $233.000*** (el equipo y lo que cuesta, en una pastilla
  dorada; antes eran dos), ***faltan 2*** (ámbar, borde grueso: un aviso) y lo
  cotizado en rosado. En Extras, el pronóstico, el estado, las reservas y
  ***🎠 2 · $310.000*** (las actividades y su costo, en una pastilla añil).
- **Si un día de la semana tiene el dato, los demás le dejan su lugar**
  (`renglonesPorSemana()`): el mismo dato queda a la misma altura en toda la
  fila, y una semana sin nada no crece. Lo mide `revisarTarjetasParejas()`, que
  ahora pasa también por Turnos y Extras (`data-tarjeta` / `data-pareja`).
- **El mes, en una banda** (`BandaMes`): morada en Turnos (el equipo) y añil
  en Extras (las actividades), con *‹ Mes anterior* y *Mes siguiente ›* adentro
  y el resumen del mes al final. Antes, una línea gris; las dos pantallas
  tenían la barra copiada.
- **Dentro de la celda la pastilla va sin su aire vertical**, en renglones de
  22px sin margen entre ellos (22 es lo que mide *faltan*, con su borde
  grueso): así la celda no queda más alta que con el texto de antes.
- **La línea de la fecha mide 22px con o sin *HOY***: la pastilla *HOY* hacía
  bajar 4px los renglones de la celda de hoy (lo encontró la prueba).
- **La banda ocupa la fila entera** (el resumen del mes se estira hasta el
  borde) **y lleva un borde fino**: `revisarEspacio()` mide una caja entera
  solo si tiene borde, y sin él leía la banda como media fila con la de los
  días de la semana debajo.
- **Medidas** (alto de la página, panel de ejemplo): Turnos 1.569 → 1.478 en el
  computador y 2.405 → 2.349 en el celular; Extras 1.654 → 1.650 y 2.486 →
  2.460.
- **Lo que no cambió**: el color de cada día (su estado), *N por marcar* y
  *✓ Cerrado / ! Sin cerrar* al pie, y la ventana del día.
- **Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian;
  las fotos `enc-turnos`, `enc-cerrar`, `ope-turnos` y `ope-corregir` se
  rehicieron.

## Cada sección, su color: la reserva abierta, en la Recepción y en el día (2026-12-02)

La última de las cuatro tareas de la pasada de colores (el cliente: *"sigue con
la recepción"*). Solo color, marcos y títulos, con `FichaTitulo`.

- **Las secciones de una reserva abierta**, cada una en su ficha y todas de
  10,5rem: ***🧾 En Fudo*** en café (el color de Fudo, como *El día en Fudo*),
  ***💵 Los pagos*** en verde (era una ficha de su propio ancho) y ***🍽 La
  mesa*** en celeste (su caja ya era celeste). **El color de la caja de *En
  Fudo* no cambió**: dice cómo viene el pago (verde pagada, azul abonada…).
- ***🧾 La venta en Fudo***, dentro de *La mesa*, en su ficha café y con su
  borde café.
- **Son piezas compartidas** (`IngresoFudo`, `MesaReserva`, `FudoMesa`): el
  cambio llega a la Recepción y a la página del día.
- **Medidas**: todas iguales o menos —la reserva con sus pagos baja de 798 a
  787px (`NO_CABEN`), el cobro en la Recepción de 638 a 632—; en el celular,
  iguales o menos.
- **Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian; se
  rehicieron las fotos `anf-recepcion`, `anf-llego`, `anf-mesa`, `anf-aviso` y
  `enc-recepcion` (`enc-dia` y `ope-dia` salieron iguales).

## Cada sección, su color: las fichas de las listas (2026-12-02)

La tercera de las cuatro tareas de la pasada de colores (el cliente: *"mergea y
sigue con las fichas de las listas"*). Solo color, marcos y títulos.

- **Pieza nueva, `FichaTitulo`** (`TarjetaLista`): el título de una sección en
  su ficha rellena, de 13px y sin aire vertical (mide lo que medía el rótulo
  gris de antes), con `ancho` para que las secciones hermanas midan lo mismo.
  Y **`marcoDentro(tono)`**: el marco de 2px de una sección que va dentro de
  otro marco.
- **Trabajador** (Equipo) y **colaborador** (Extras): en la columna de los
  rótulos (`fila-ficha`), *Datos* celeste, *Link personal* morado, *Pago*
  verde y *Transferencia* dorado, todas de 9rem.
- **Cliente**: *Cotizaciones* en rosado.
- **Producto**: el recuadro *En una cotización* con marco rosado de 2px y su
  título en ficha rosada.
- **Vendedor**: *Cómo se le paga* en una ficha verde y su recuadro con borde
  verde (la comisión ya iba en dorado).
- **Promoción**: *Cotizador* en ficha dorada; adentro, *Menús* dorado (como en
  el paso Productos de cotizar), *Condición* verde, *Extras* añil y *Fuera del
  local* celeste, cada una con su marco (`marcoDentro`) y fichas de 10rem.
- **Medidas** (1280×650): iguales o menos —la promoción bajó de 721 a 714 y la
  de precio de 782 a 776 (`NO_CABEN`), el vendedor de 647 a 636—; en el celular,
  iguales o menos.
- **Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian; la foto
  `ven-resumen` se volvió a sacar y salió igual (a 400px no alcanza a *Cómo se
  le paga*).
- **Queda** la Recepción por dentro (la reserva abierta con +).

## Cada sección, su color: las ventanas chicas de cotizaciones (2026-12-02)

La segunda de las cuatro tareas de la pasada de colores (el cliente: *"sí, sigue
con las ventanas chicas de cotizaciones"*). Solo color, marcos y títulos: cada
sección con `marcoGrupo(tono)` y su título en una ficha rellena
(`fichaTitulo(tono)` con `FICHA_VENTANA`, nueva en `TarjetaLista`: un renglón y
sin aire vertical, así la ficha mide lo que medía el título en negrita).

| Ventana | Secciones |
|---|---|
| *🗒 Notas* | *Anotar* dorado (antes rosado: es donde se escribe) · *Lo conversado* rosado, con su marco **solo en el computador** (en el celular sumaba 40px). Fichas de 14rem |
| *✋ Pedir condiciones especiales* | *Lo que pides* ámbar (como estaba: espera aprobación) |
| *✕ Se cayó…* | *Por qué* rosado (como estaba) |
| *🎁 Aplicar una promoción* | *Promociones activas* dorado · *¿Qué menú?* celeste (antes gris) · *¿Para cuántas personas?* ámbar (sale cuando la cotización no tiene menús: falta un dato). Fichas de 19rem |
| *Cambiar vendedor* | *Pasa a* celeste (la persona; antes gris) |
| *Cancelar el evento* | *Lo que dice el contrato* celeste (el del contrato) · *Al cancelar* verde (la devolución; antes gris). Fichas de 19rem |
| *Corregir la ganada* | *¿Qué pasó?* dorado (lo que se elige; antes gris) |
| *✎ Editar cliente* | celeste (los datos de la persona; antes gris). El nombre va en la ficha, sin mayúsculas, y se dobla si no cabe; *· se guarda en su ficha* sigue al lado, **solo desde 640px**: en el celular bajaba a otro renglón (`notaTitulo` de `EditarCliente`) |
| *Datos de facturación* (paso 4) | celeste, como *Documento*: es la misma pieza parecida |

- **Medidas** (1280×650): todas iguales o 1–2px menos (Aplicar una promoción
  549, Cancelar 516, Corregir 570, Editar cliente 505, Notas 477, Pedir
  condiciones 440, Se cayó 362, Cambiar vendedor 362). **En el celular, iguales
  o menos** (Notas 926, era 929; Editar cliente 817, igual).
- **Lecturas, permisos y columnas**: nada. **Ayuda**: ninguna foto ni texto
  muestra estas ventanas.
- **Quedan** las fichas de las listas (cliente, producto, promoción, vendedor,
  trabajador, colaborador) y la Recepción por dentro.

## Cada sección, su color: la ventana de cotizar, pasos 1, 2 y 4 (2026-12-02)

Es la primera de las cuatro tareas que dejó pendientes la pasada de colores
(cotizar, las ventanas chicas de cotizaciones, las fichas de las listas y la
Recepción por dentro). Solo clases de color, marcos y títulos. **El paso 3 lo
hizo otro chat en el mismo día** (PR #430, *"Colores en el paso Productos"*,
con `TONO_CATALOGO` y `FICHA_PASO_3`): se dejó su versión, que ya estaba en
producción.

- **Paso 1 · Cliente**: la lista, en marco y ficha **celeste** (*📇 Clientes*:
  los datos de la persona); el cliente nuevo, **dorado** (*✍ Cliente nuevo*:
  donde se escribe). La franja verde del cliente elegido no cambia.
- **Paso 2 y *Documento*** (lo eligió el cliente entre tres alternativas):
  *📅 Cuándo y a qué hora* (antes *Cuándo y cuántos*) en **dorado** (donde se escribe la fecha y el horario) y
  *🎉 El evento* en **celeste** (los datos del cliente y su evento); en el paso
  4, *🧾 Documento* pasó de gris a **celeste** (los datos de facturación). Antes,
  las dos del paso 2 iban en gris, una al lado de la otra. `Seccion` aceptó el
  tono `oro`.
- **Los títulos hermanos pesan lo mismo** (regla nueva del cliente, el mismo
  día): las fichas de `Seccion` (pasos 2, 4 y 5) miden 15rem
  (`FICHA_SECCION`), en un renglón.
- **En el paso 1 la ficha va sin aire vertical** (`FICHA_BAJA`) y su
  contenedor es `flex`: así el celular no queda más largo.
- **Medidas** (1280×650): paso 1, 529 y 436px (eran 529 y 437); pasos 2, 4 y 5
  iguales (582, 667 y 683). En el celular (393×740): paso 1, 891 y 645 (eran 892
  y 646); pasos 2, 4 y 5 iguales.
- **Lo que no se tocó**: la cabecera con los cinco pasos (es navegación: el paso
  en que se está va relleno en dorado).
- **Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian; la
  foto `ven-cotizar` (el paso 1) se rehízo.

## Cada sección, su color: las ventanas, la Recepción, Estadísticas y los links personales (2026-12-02)

El cliente: *"revisa las ventanas también, equipo día, cotizar, ficha,
recepción, estadísticas y links personales; la bitácora no importa el
diseño"*.

- **En una ventana el título va en una ficha rellena, no en una banda**
  (`fichaTitulo(tono)` en `TarjetaLista`): el mismo relleno, del ancho del
  texto. Una banda entera suma alto, y las ventanas tienen que caber en
  1280×650.
- **El equipo del día** (`EquipoDialogo`): cada puesto con marco y ficha
  morados; **uno al que le falta gente sigue en ámbar**. 618px (eran 614).
- **Las actividades del día** (`ExtrasDialogo`): añil.
- **El formulario de una reserva** (`ReservaForm`): *👤 Quién reserva*
  celeste, *🍽 Menús* dorado y *💵 El pago* verde. 533px.
- **Cotizar** (`Seccion`, pasos 2, 4 y 5): las secciones ya tenían su tono en
  el marco y el título de color; ahora el título va en su ficha rellena. Los
  pasos 2 y 4 suben 2px (582 y 667; el 4 ya estaba anotado en `NO_CABEN`).
- **Recepción**: los tres marcadores de arriba con su color —llegaron verde,
  por llegar dorado, no vinieron rojo—, con marco de 2px y fondo teñido. Las
  tarjetas no cambian: ya van en verde las que llegaron.
- **Estadísticas** (reservas y equipo): cada bloque con su banda —*Cuánto se
  movió* celeste, *Si vinieron* ámbar, *La plata* verde, *De dónde y cómo*
  morado; *Lo que costó el equipo* morado, *Por puesto* añil, *Ventas, costo y
  propinas* verde—.
- **Los links personales** (`mi/[token]`, sin JavaScript): los títulos son
  bandas —*Por trabajar* celeste, *Lo que te pagaron* verde, *Día por día*
  morado (añil en un colaborador), *Tus semanas* añil, *Evento por evento*
  rosado—.
- **La Bitácora no se toca** (lo dijo el cliente).
- **`VENTANAS_SOLO_FINAL=1`** corre solo el tramo final de `ventanas.mjs` (los
  otros anchos, la ficha de un cliente y Cotizaciones como vendedora).
- **Lecturas, permisos y columnas**: nada.

## Cada sección, su color: tandas 3 y 4 (2026-12-02)

El cliente dijo *"hazlo por todas las tandas"*.

**Tanda 3: Equipo, Turnos, Extras e Informe**

- **Informe** (`InformeEquipo`): los tres títulos de la lista son bandas:
  *🧑‍🍳 Equipo del restaurante* morado, *🐴 Actividades extras* añil y *💼
  Vendedores y socios comerciales* rosado. Son los colores del equipo y de los
  extras en la página del día, y el rosado de las cotizaciones.
- **Equipo** (`EquipoEditor`): *🧑‍🍳 Trabajadores* en una banda morada, al lado
  del buscador, y la caja de *Administrar puestos* con marco añil.
- **Extras** (`CalendarioExtras`): *🎪 Quiénes hacen las actividades*, banda
  añil.
- **Turnos y los calendarios de Extras no cambian**: cada celda ya lleva el
  color del estado de su día.

**Tanda 4: Productos, Configuración, Cuentas y Caja**

- **Configuración** (`ConfigEditor`): cada sección plegable con su color, en
  orden (`TONOS_SECCION`: celeste, morado, rosado, ámbar, añil, café y verde),
  con el marco de grupo y el título en una ficha rellena. Antes las siete iban
  con el título dorado y el marco gris.
- **Caja** (`CajaChica`): *📒 Movimientos* con banda celeste y sus filtros
  (*Todo · Por revisar*) dentro de la banda. Salió de `SIN_COLOR`, que quedó
  vacío.
- **Productos, Cuentas, Vendedores y Firmas no cambian**: son una sola lista o
  una tabla, sin secciones; en Productos las pestañas (*Catálogo · Promociones
  · Otras empresas*) ya separan.

**La prueba** (`revisarColores()`): la banda de un grupo puede ir más adentro
(el título de una sección de Configuración va dentro de su botón), mientras no
sea de un grupo de más adentro. `COLOR_BANDA` se exporta desde `TarjetaLista`.

**Lo que queda sin pasar**: las ventanas (el equipo del día, cotizar, la ficha
de una reserva), la Recepción, Estadísticas, la Bitácora y los links
personales. No se pidieron en las tandas; se pasan cuando se toquen o si el
cliente lo pide.

**Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian; las
fotos de las misiones se rehacen todas antes del *mergea*.

## Cada sección, su color: tanda 2, Cotizaciones y Clientes (2026-12-02)

El cliente dijo *"dale con la tanda 2"*.

- **Cotizaciones → Agenda** (`Agenda`): *📞 Contactar* en ámbar (antes rosado,
  ahora el color de la pastilla 📞) y *✉ Por mandar* en celeste, cada una con
  su banda y cuántas trae. Salieron de `SIN_COLOR`.
- ***🆕 Nuevas del sitio*** (`CotizacionesVista`): banda rosada, con su `?`
  adentro (`BandaGrupo` acepta algo más al final).
- **Las tarjetas de números de la Lista** (`GrupoTarjetas`, prop `tono`):
  *En curso* celeste, *Por hacer* ámbar, *Resultado* verde y *💰 Comisiones*
  dorado, con el marco en su tono y el rótulo en una ficha rellena. **Llega
  solo a *Vendedores***, que usa la misma pieza para la comisión.
- **Clientes** (`ClientesEditor`): los títulos de sección son bandas rellenas:
  *📞 Por contactar* ámbar, *Los demás* celeste y *🆕 Nuevos* rosado.
- **Lo que no se tocó**: el calendario de Cotizaciones (sus semanas ya van en
  rosado y los días con el color de su estado; no tiene separador de mes) y la
  ventana de cotizar.
- **Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian;
  las fotos de las misiones de Cotizaciones y Clientes quedan por rehacer
  antes del *mergea*, con las de la tanda 1.

## Cada sección, su color: tanda 1, Reservas y la página del día (2026-12-02)

El cliente eligió pasar las pantallas por tandas y dijo *"dale con la tanda
1"*. Es la regla *se juega como un videojuego, y cada sección tiene su color*.

- **La página del día** (`DayView`): cada bloque con su color y su banda
  (`BandaGrupo lado`: **de pestaña a la izquierda en el computador**, así no
  suma alto; arriba en el celular). El encabezado del día, en celeste (sin
  banda: su título es la fecha); *🍽 Las mesas*, verde; *👥 Equipo*, morado;
  *🎪 Actividades extras*, añil; *🧾 El día en Fudo*, café (tono nuevo `cafe`);
  y la lista parte con la banda dorada *📋 Reservas del día* con cuántas son.
  Se fueron `BLOQUE` y `RotuloBloque`: el título de cada bloque es su banda.
- **El calendario de Reservas** (`CalendarView`): el mes dejó de ser una línea
  fina en gris y es una banda dorada (*📅 Noviembre 2026 · 7 días*). Las
  tarjetas de los días no cambian: su color ya dice el estado del día.
- **`BandaGrupo` ganó `lado`**: para un bloque de una o dos filas.
- **Lo que no se tocó**: la ventana del equipo, la ficha de una reserva y la
  Recepción (van con la tanda 3 y las ventanas).
- **Lecturas, permisos y columnas**: nada. **Ayuda**: los textos no cambian;
  **las fotos de las misiones que muestran el día y el calendario quedan por
  rehacer** antes del *mergea*.

## La libreta del equipo, etapa 1 (2026-12-02)

Lo pidió el cliente sobre *Mi panel*: *"es muy arcaico, poco amigable, pide
muchas veces doble confirmación, por ejemplo, en marcar hecho… una propuesta
amigable, entretenida, que funciona como un mejor bloc de nota intercomunicado
entre los distintos trabajadores, colaboradores… una mini red social, pero…
es solo de trabajo"*, **una intranet**. Se le propuso con una maqueta y eligió
las cuatro recomendadas: **la libreta por etapas**, **los que no tienen cuenta
leen y marcan desde su link personal**, **los comentarios de 💬 en la misma
lista** y **hecha de un toque con *Deshacer***.

**Las etapas**

1. **Hecha de un toque, responder en el hilo y escribir sin ventana** (esta).
2. **📣 Avisos con *👍 Visto*, 📝 notas para mí y los comentarios de 💬 en la
   misma lista**, con pestañas (*Para mí · Lo que mandé · Avisos · Hecho*).
   Dos columnas nuevas al final de `Tareas` (el tipo y quién lo vio).
3. **El refresco solo** (al volver a la pestaña y cada dos minutos: una lectura
   de Google por vez) **y el link personal** de trabajadores y colaboradores:
   ven lo que les mandan, marcan *Visto* o *Hecho* y responden; no mandan.

**Lo que trae la etapa 1** (`TareasVista`, `lib/tareas.ts`, `/api/tareas`)

- **Se escribe arriba, sin ventana**: la caja está siempre abierta (*Escribe ·
  Para · Para cuándo*), con *Mandar* —el único botón relleno— en la fila del
  plazo. *👥 Un rol…* y *📅 Unir a un día…* van plegados detrás de su botón. Se
  fue *📋 Nueva tarea*. La ventana queda solo para *✎ Editar* (la misma pieza,
  `NuevaTarea`, con `enLinea`).
- **La casilla verde de cada tarea la marca hecha al apretarla**, sin caja ni
  segundo botón. Abajo queda *✓ Hecha. … ya lo ve. ↺ Deshacer* ocho segundos.
  Antes eran *✓ Hecha* → una caja con nota opcional → *✓ Marcar hecha* → y
  recargar toda la lista. *↺ Reabrir* también es de un toque.
- ***↺ Deshacer* es `reabrir`**: desde ahora también la reabre **quien la marcó
  hecha** (antes, solo quien la mandó). Una anulada, solo quien la mandó.
- **Cada tarea es un hilo**: *Responder…* siempre a la vista en una abierta,
  para quien la recibió y quien la mandó; Enter o *Enviar*. Es la acción nueva
  `comentar` (mensaje de tipo `mensaje`), que **no cambia el estado**: la tarea
  ya no se traba en *❓ Pregunta*. Se fueron los botones *❓ Preguntar* y *↩
  Contestar*; las acciones siguen existiendo en el servidor, y una pregunta de
  antes, contestada en el hilo por quien mandó la tarea, vuelve a pendiente.
- **A quién le toca** (`leToca()`, `meEscribieron()`): una pendiente, a quien la
  recibió; y **además a quien la mandó, si lo último del hilo es un mensaje de
  otro**. Así el contador de la portada le avisa.
- **Solo *✕ Anular* sigue preguntando**: se cierra para todos (caso 6 de la
  regla de autoguardado).
- **Cada acción cambia solo su tarjeta**, con lo que devuelve el servidor: ya
  no se relee toda la lista.
- **La regla de autoguardado ganó un párrafo**: lo que no está en la lista de
  lo que se confirma y se puede devolver va de un toque con *↺ Deshacer*.
- **Cada sección, su color** (el mismo día, regla nueva del cliente: cada sección con su color y contraste): *✍ Escribir* en dorado, *👉 Para ti* en
  celeste, *⏳ A tu rol, esperando respuesta* en ámbar, *📤 Las que mandaste* en
  morado, *👥 Del equipo* en añil y *✓ Hecho* en verde; en Comentarios, *Nuevos*
  y *Tus comentarios* en rosado, *En curso* en ámbar y *Cerrados* en verde.
  Cada una con su banda rellena (`BandaGrupo`, pieza nueva en `TarjetaLista`;
  `marcoGrupo` ganó el tono `anil`). El hilo de cada tarea va con fondo
  celeste. **Las demás pantallas con grupos en gris quedan por pasar**: se le
  pregunta al cliente cuáles primero.
- **Lo mide una prueba** (lo pidió el cliente: *"se agrega una nueva sección y
  te tengo que explicarlo de nuevo"*; eligió *prueba ahora, pantallas por
  tandas*): `revisarColores()` (`pruebas/alineacion.mjs`), dentro de `npm run
  ventanas`, pasa por todas las `PANTALLAS` y **falla** si una sección —lo que
  lleva `marcoGrupo()` y tiene título— no tiene su `BandaGrupo`, la tiene en
  gris, o va del mismo color que su vecina. Lo de antes está anotado en
  `SIN_COLOR` y solo puede bajar: hoy, *Movimientos* de Caja (1). `VENTANAS_SOLO_COLORES=1` solo cuenta.
  **Límite conocido**: ve las secciones hechas con `marcoGrupo()`; las
  pantallas que dibujan sus bloques de otra forma (la página del día, Equipo,
  Informe, Configuración) no las ve hasta que se pasen a la pieza. **Las
  tandas que quedan** (la 1, Reservas y día, hecha el mismo día): Cotizaciones y Clientes · Equipo,
  Turnos, Extras e Informe · Productos, Configuración, Cuentas y Caja.
- **Lecturas de Google**: las mismas (escribir en el hilo relee `Tareas`, como
  toda acción). **Permisos y columnas**: ninguno. **Ayuda**: el `?` de *Mi
  panel*. **Ventanas**: `v-nueva-tarea` y `v-nueva-tarea-varios` miden la caja
  de arriba.

## Las tareas internas (2026-11-26)

Lo pidió el cliente, como primera parte de un panel de gerencia: *"que yo
puedo enviarles también mensajes a su panel con tareas pendientes… tengo que
poder fácil elegir a quién envío… y eso tiene que ser también posible entre
ellos como usuarios… Simplemente no es para hablar como en WhatsApp, sino es
como para realmente gestionar tareas pendientes de forma más eficiente y
centralizada"*. Decidió *"cada uno las suyas"* (la gerencia y el
administrador ven todas) y *"tareas primero"*; los comentarios de 💬 en el
panel y la pantalla de números de la gerencia vienen después.

- **Pantalla nueva, *Mi panel*** (`/tareas`, `TareasVista`), en el menú de todas
  las cuentas, segunda después del Calendario. **Se llamó *Tareas* el primer
  día**: el cliente pidió *"debería llamarse mi panel, no tareas"*; la banda
  dice *Mi panel · Tareas y comentarios* y la dirección sigue siendo `/tareas`. Grupos con su marco: ***👉 Para
  ti*** (lo que te toca ahora), ***📤 Las que mandaste***, ***👥 Del equipo***
  (solo quien ve todas) y ***✓ Cerradas***, plegado. Las atrasadas van arriba,
  con la tarjeta en rojo.
- ***📋 Nueva tarea*** (`NuevaTarea`, el único botón relleno): *Para* —una
  persona con el buscador (`BuscarEnLista`) o **un rol entero** con sus botones
  (son pocos y fijos)—, *Qué hacer*, *Para cuándo* (`ElegirFecha`, con *Sin
  plazo*) y *Con qué día* (opcional: la tarea lleva a la página de ese día).
  Mide 638px a 1280×650 (escena `v-nueva-tarea`).
  **📌 A mí** (lo pidió el cliente el mismo día, al no poder elegirse como
  administrador: *"sí, aplica a mí"*): al lado de *Otra persona…*, en *Nueva
  tarea* y en *Pasar a tarea* de un comentario. Queda como recordatorio en el
  propio panel. El servidor acepta siempre a quien la manda, **también la
  cuenta de emergencia**, que no está en *Cuentas*.
- **El ida y vuelta, corto** (`lib/tareas.ts`, puro y con pruebas): quien la
  recibe aprieta ***✓ Hecha*** (con una nota opcional) o ***❓ Preguntar***; la
  pregunta vuelve a quien la mandó, que ***↩ Contesta*** y la tarea sigue
  pendiente. Quien la mandó la puede ***✕ Anular*** abierta o ***↺ Reabrir***
  cerrada. Lo decide `puedeHacer()`, con lo escrito en la planilla al momento
  (`cambiarTarea()` relee la pestaña). **La gerencia ve todas pero no marca
  hecha la de otro.**
- **A un rol entero, la cierra el primero** y queda a su nombre.
- **A varios roles a la vez** (2026-11-27, lo pidió el cliente: *"debo poder
  elegir dos roles a la vez"*, y eligió **una sola tarea**): los botones de
  rol se marcan y desmarcan de a varios; le llega a todos los de esos roles y
  la cierra el primero de cualquiera. Se guarda en la misma columna `Para`,
  con `|` (`rol:gerencia|rol:pagos`, `rolesDelDestino()`). **Y personas con
  roles** (*"sí mezclar personas y rol"*): *📌 A mí*, una o varias personas
  (cada una con su ✕, y *+ Otra persona…* para sumar) y los roles, todo en la
  misma tarea (`Carmen|rol:pagos`, `personasDelDestino()`); la cierra el
  primero de cualquiera.
- **✎ Editar, las dos fechas y los links** (2026-11-27, lo pidió el cliente:
  *"no puedo editar la tarea y explícame la lógica de fecha"*; dijo *"sí"* a
  las cuatro propuestas):
  - ***✎ Editar***, solo quien la mandó y mientras esté abierta
    (`puedeEditar()`, `editarTarea()`, `accion: 'editar'` en `PATCH
    /api/tareas`): la misma ventana, *✎ Editar la tarea*, con *Guardar
    cambios*. La conversación suma *cambió la tarea: para quién, el plazo
    (30-11)…*, así quien la recibió lo ve. Un plazo que ya pasó se puede
    dejar como está; uno nuevo, de hoy en adelante.
  - **Una sola fecha a la vista, el plazo** (*Para cuándo*: desde el día
    siguiente, si sigue abierta, se pone roja). *Con qué día* no es un plazo:
    une la tarea a la página de un día. Va escondido detrás de ***📅 Unir a un
    día del calendario…***, bajo *Qué hacer*, con *✕ Sin día*.
  - **Los links del texto se aprietan** (`ConLinks`): abren en otra pestaña.
  - ***Para* más corto**: con varios destinos, los roles por su nombre
    (*Gerencia general y Encargado de pagos*); con un solo rol, *todos:
    Gerencia general*.
  - `PATCH /api/tareas` suma `Usuarios` a su tanda (para revisar a quién se
    manda al editar): ninguna lectura más por pantalla.
- **La identidad es el nombre de la cuenta**, como en la sesión y en las notas:
  `De` y `Para` guardan el nombre (`rol:<rol>` para un rol).
- **En la portada**, bajo la bandeja, ***📋 Tienes N tareas*** (rojo si alguna
  está atrasada), que lleva a *Tareas*. Viene en `/api/reservas`
  (`tareasMias`, `cuantasMeTocan()`): **la pestaña se sumó a la tanda que la
  portada ya lee**, ninguna lectura más.
- **Pestaña nueva `Tareas`**: `ID`, `Creada`, `De`, `Para`, `Qué hacer`,
  `Plazo`, `Enlace` (`dia:AAAA-MM-DD`; también acepta `cotizacion:` y
  `reserva:`), `Estado` (*Pendiente · Pregunta · Hecha · Anulada*),
  `Conversación` (un renglón por mensaje: `cuándo · quién · tipo · texto`),
  `Cerrada por` y `Cerrada`. Se crea sola. *Dejar la base en cero* la conserva: es lo
  que el equipo se pide entre sí, no datos de prueba (y en la columna de lo que
  se borra ya no cabía otra línea en 1280×650).
- **Permiso nuevo, `tareas`**: todas las cuentas que entran al panel, también
  el vendedor, **menos la anfitriona** (lo decidió el cliente el mismo día,
  después del merge: *"la anfitriona no"*): no ve *Tareas* ni se le puede
  mandar una, ni a ella ni a su rol. Quién ve todas no es un permiso: es
  `VEN_TODAS` (gerencia y administrador), como las notas.
- **Lecturas de Google**: `/api/tareas` una tanda (`Tareas` y `Usuarios`);
  cambiar una relee `Tareas`. La portada, ninguna más.
- **Ayuda**: el `?` de *Tareas* (`AYUDAS.tareas`) y lo que puede cada rol
  (`poderes.ts`, `roles.ts`). **Ventanas**: `v-nueva-tarea` y la pantalla
  `tareas` en la prueba de espacio.
- **El panel de ejemplo** trae seis tareas, una de cada caso (atrasada, a un
  rol, con pregunta, hecha…).

## Los comentarios del equipo, dentro del panel (2026-11-26)

Segunda parte del panel de gerencia. Se le propuso al cliente traer los
comentarios de 💬 a la planilla del panel, en vez de seguir en *Gran Testeo*, y
dijo *"hagámoslo"* (antes preguntó *"¿no tendrá sentido traerlo a nuestra base
de datos? ¿o no deberíamos inflarla más?"*: el peso es mínimo y el límite de
lecturas lo comparten igual las dos planillas, porque las lee la misma cuenta).

- **Viven en la pestaña `Comentarios` de la planilla del panel** (`lib/comentarios.ts`).
  Las once columnas de *Gran Testeo* van primero y en su orden, y al final
  cuatro nuevas: `ID`, `Respondido por`, `Respuesta vista` y `Tarea`. Se crea
  sola. **La versión de prueba tiene los suyos**, en *BBDD Prueba*: 💬 aparece
  siempre, ya no depende de `COMENTARIOS_SHEET_ID`.
- **Se ven en *Tareas → 💬 Comentarios*** (`ComentariosVista`, la segunda vista
  de la pantalla; `?ver=comentarios`), con los botones que cambian de vista a la
  derecha y el marco de la vista (`BOTON_VISTA`). El número rojo cuenta lo
  pendiente.
  - **El administrador** (`LEEN_TODOS`) ve todos —**la gerencia no**, lo
    decidió el cliente el mismo día: *"la gerencia no tiene que ver los
    coméntame, eso solo admin, gerencia ve lo que se envía por interno"*: ve
    todas las tareas y, de los comentarios, solo los suyos—, en
    *🆕 Nuevos*, *⏳ En curso* y *✓ Cerrados* (plegado): ***↩ Contestar*** (y
    queda resuelto o sigue en curso), estado (*Nuevo · En curso · Resuelto · No
    se hará*), prioridad (*Alta · Media · Baja*) y ***📋 Pasar a tarea***, que
    crea la tarea con el texto del comentario, a quien se elija, y lo deja en
    curso.
  - **Los demás**, *Tus comentarios*: cómo va cada uno y la respuesta, con *✓
    Entendido*. La anfitriona comenta pero no ve *Tareas*: sus respuestas no
    le llegan al panel (no tiene el permiso `tareas`).
- **En la portada**, al lado de *📋 Tienes N tareas* (lado a lado en el
  computador): *💬 N comentarios nuevos* para quien los trabaja y *💬 Te
  contestaron N comentarios* para quien comentó. `Comentarios` se sumó a la
  tanda de `/api/reservas`: ninguna lectura más.
- **Los de *Gran Testeo* se traen una vez**: Configuración → Mantención, *💬
  Traer los comentarios de Gran Testeo* (`/api/comentarios/traer`, solo el
  administrador). Allá solo se lee, y apretarlo de nuevo no duplica
  (`comentariosPorTraer()`). Sale solo donde está `COMENTARIOS_SHEET_ID`
  (producción). **Después de traerlos, la variable se puede borrar de Vercel**
  y el Apps Script de *Gran Testeo* deja de recibir los nuevos.
- **Ningún permiso nuevo**: comentar sigue siendo de cualquier cuenta;
  contestar, del administrador (`LEEN_TODOS`); marcar visto, de quien lo escribió. *Dejar la
  base en cero* los conserva.
- **Lecturas de Google**: `/api/comentarios` una tanda (`Comentarios`,
  `Usuarios`, `Tareas`); mandar uno lee el encabezado de la pestaña. La
  portada, ninguna más. **Ayuda**: el `?` de *Tareas* y el de Configuración.
  **Ventanas**: la pantalla `tareas-comentarios` en la prueba de espacio.
- **El panel de ejemplo** trae tres comentarios: uno nuevo, uno en curso con
  prioridad alta y uno contestado sin ver.

## Configuración: las secciones se pliegan (2026-11-26)

Lo pidió el cliente: *"en configuración deben estar collapsable las distintas
secciones"*.

- **Cada sección abre cerrada**, con su `+` (`SignoAbrir`, el de las tarjetas
  que se abren) y su `?` a la derecha, fuera del botón que la abre: apretar el
  `?` no la pliega. Abierta, el marco pasa a dorado y el `+` a `−`. Se pueden
  tener varias abiertas.
- **El índice de arriba abre la sección elegida y baja a ella**; el botón de
  una abierta va con tinte dorado. **Un link con `#seccion`**
  (`/config#mantencion`) llega con esa abierta.
- Cerrada, la sección no dibuja sus campos: lo escrito se guarda al salir del
  campo, como siempre, así que plegar no pierde nada.
- **Lecturas, permisos y columnas**: nada nuevo. **Ayuda**: el `?` de
  Configuración y la misión *La configuración* (texto y foto, que ahora se
  saca con *Reservas del sitio* abierta, `/config#sitio`). **Ventanas**: las
  escenas de Mantención entran por `/config#mantencion`, y la prueba de
  espacio mide además `configuracion-abierta` y `configuracion-mantencion`.

## Los calendarios: lo cotizado, siempre a la misma altura (2026-11-26)

Lo pidió el cliente con una foto del calendario de Cotizaciones: *"deja la info
de cotización siempre en la misma altura pese a que falte aún el cupo y
ocupación, encima de cotizar el día"*. Un día sin abrir no tiene lo reservado ni
su barra, y sus pastillas (*✉ 1 sin confirmar el envío*, *1 cotización · 20
posibles*) subían hasta la fecha, más arriba que en la tarjeta de al lado.

- **Si algún día de la semana tiene cupo, los que no lo tienen dejan ese lugar
  vacío**, del mismo alto (`reservarCupo` en `tarjeta()` de
  `CotizacionesVista`, `data-cupo-vacio`). Así lo cotizado —o *nada
  cotizado*— parte a la misma altura en todas las tarjetas de la fila, justo
  encima de *+ Cotizar este día*. En una semana sin ningún cupo no se reserva
  nada.
- **Solo con tarjetas lado a lado** (desde 640px): en el celular van una
  debajo de la otra y no cambia.
- **Lo mide `revisarTarjetasParejas()`**, que ahora mira además lo marcado con
  `data-pareja` dentro de una `data-tarjeta`: en `npm run ventanas`, en
  Cotizaciones, con los días cotizados del ejemplo sin abrir. Probado al revés:
  sin el lugar vacío, falla con lo cotizado a 39 y 85px.
- **Y en el calendario de Reservas** (lo pidió el cliente el mismo día: *"dale,
  hazlo también, si no me gusta, lo devolvemos"*): ahí lo de arriba cambia más
  de alto —el cupo o *Sin cupo definido*, los tramos del pago, el sobrecupo—,
  así que no sirve reservar un lugar. **La pastilla de lo cotizado va al final
  de la tarjeta, justo encima del pie** (*Reservas · Editar · Equipo*), en un
  bloque pegado abajo con el pie (`TarjetaDia`, `PIE_ABAJO`); como las tarjetas
  de una fila miden lo mismo, queda a la misma altura en todas, y el aire que
  sobra va arriba de ella. Antes iba después del sobrecupo, y el aviso de un
  día cerrado con gente y las notas del día iban debajo de ella; ahora van
  arriba. En el celular el pie no se mueve. Lo mide `revisarTarjetasParejas()`
  en el calendario, con lo cotizado en todos los días del ejemplo; probado al
  revés, falla.
- **Si al cliente no le gusta, se devuelve** (lo dijo él): es revertir este
  cambio en `TarjetaDia` y su línea en `ventanas.mjs`.
- **Ninguna lectura, permiso ni columna.** Ninguna ayuda dice dónde va.

## La Agenda: cada cotización en una sola sección (2026-11-26)

Lo preguntó el cliente con una foto de la Agenda, donde Angel F Mammana salía
en *📞 Contactar* y en *✍ Por redactar*: *"¿por qué aparece en ambas secciones
la misma cotización? ¿tiene sentido? ¿qué tendría más sentido mostrar en la
sección de la derecha?"*. Se le propuso y dijo *"dale con eso y mergea"*.

- **Por qué pasaba**: las dos listas se armaban por separado. *Contactar*
  tenía toda cotización con un contacto que toca; *Por redactar*, toda la que
  no se ha mandado. Un borrador con un contacto agendado cumplía las dos. Y
  *Por redactar · 98* eran casi todas lo importado del CRM, sin plazo.
- **Ahora cada cotización va en una sola sección** (`agendaDe(…, { unaVez,
  listas })`, con pruebas), en este orden:
  1. **Prometida** (*✍ antes del …*): en la derecha, con su plazo, aunque
     también tenga un contacto. La promesa es lo urgente.
  2. **Lista y sin confirmar** (`gruposPorConfirmar()` de `lib/envio.ts`): en
     la derecha, para hoy, *Está lista y no figura como mandada*, con *✉ ¿La
     mandaste?*. Su fila abre la cotización en el Envío.
  3. **Con un contacto que toca**: solo en *📞 Contactar*.
  4. **Lo demás sin mandar**: en la derecha, en *Sin plazo · N*, plegado.
- **La sección de la derecha se llama *✉ Por mandar*** (era *✍ Por
  redactar*).
- **Dónde**: *📋 Lista → 🗓 Agenda* (y su tarjeta, que cuenta lo de hoy) y
  *Tus pendientes → 🗓 para hoy en tu agenda*. **La ventana de cotizar sigue con
  la agenda de antes** (sin `unaVez`): de ahí saca el próximo contacto para *Lo
  conversado*, también de una prometida.
- **Ninguna lectura, permiso ni columna.** **Ayuda**: `agenda` y el plazo
  prometido (`redactarAntes`).

## *💰 Tu comisión*: posible y garantizada (2026-11-26)

Lo pidió el cliente en tres mensajes, con fotos de la Lista: *"aquí mostrar la
ganancia (comisión) del vendedor también, para motivarlo a ganar más"*;
*"comisión debe ser una sección más separada, que muestre la posible ganancia
por ganadas y aparte la comisión garantizada (por cotización pagada)"*; y
*"esta estadística sirve también para pestaña vendedores y mi resumen en el
link personal"*.

- **Una sección propia, *💰 Tu comisión***, con dos tarjetas: ***Posible***
  (en dorado), la de las ganadas que el cliente todavía no termina de pagar
  —con *N por revisar* si pagó todo y falta pagos—, y ***Garantizada*** (en
  verde), la de las que pagó y pagos revisó. **Es la regla de siempre para
  ganarla**: la comisión se gana cuando el cliente terminó de pagar y el
  encargado de pagos lo revisó.
- **La misma pieza en tres lugares** (`GrupoComision` y `GrupoTarjetas` en
  `components/GrupoTarjetas.tsx`, con `ResumenComision` de `lib/vendedores.ts`):
  - **Cotizaciones → *Lista***: de las ganadas que se están mirando (el mismo
    periodo y filtros que *Ganado*). La comisión de cada una la manda
    `/api/presupuestos` (`comisiones`, de `comisionesPorCotizacion()`, con
    pruebas). Con la sección son cuatro grupos: **desde 1230px van de a dos
    por fila** (*En curso* y *Por hacer*, *Resultado* y *💰*), en una grilla
    de 12 columnas; los cuatro en una fila doblaban los títulos aun a 1920px.
    Sin ella, los tres de siempre en una fila.
  - ***Vendedores*** (y *Mi resumen* del vendedor), bajo *Te toca · Pagado ·
    Falta*: posible, lo que viene (`porCobrar()`); garantizada, lo pagado en
    el periodo (`comisionPosibleYGarantizada()`).
  - **El link personal** (vendedor y socio), en *Lo que gané*: lo mismo, con
    los azulejos de esa página y sin `?`: el link no lleva JavaScript.
- **Quién la ve: quien ya ve comisiones** (`vendedores`): el vendedor, solo
  las suyas (*💰 Tu comisión*); la gerencia, pagos y el administrador, la del
  vendedor elegido (*💰 Comisión de Jorge*) o la de todos (*💰 Comisiones*).
  Operaciones no tiene ese permiso y no la ve en la Lista, aunque cotice.
  **Ningún permiso cambió.**
- **Un vendedor sin trato escrito sale en $0**: quien vende sin el rol Vendedor
  parte en 0% (ver "Vende quien cotiza"). Se le escribe en *Vendedores*.
- **Lecturas de Google**: ninguna más (`Vendedores`, `Cobros`, `Menús` y
  `Usuarios` ya venían en la tanda). **Ninguna columna.** **Ayuda**: dos
  nuevas, `listaComisionPosible` y `listaComisionGarantizada`.

## Los números caben en su marco, el `?` va en la esquina y es más chico (2026-11-26)

Lo pidió el cliente en cuatro mensajes seguidos, con una foto de la Lista:
*"volver a calendario y lista necesitan marcos más marcados, tienen que ser los
marcos de la vista"*, *"ajustar tamaño de números, por cobrar sale de su marco,
revisar en todo sitio"*, *"ambos comandos tienen que tener más peso
visualmente"*, *"haz los signos de interrogación (ayuda) 15% más chicos en todo
el sitio, compu o cel"* y *"donde puedes, déjalos en el mismo borde derecho
arriba dentro de la tarjeta, revisa todo"*.

- ***← Volver al calendario*, *Sin fecha* y *📋 Lista*, con el marco de la
  vista** (`BOTON_VISTA`): 3px en dorado entero, un tinte dorado apenas, la
  sombra de los marcos de grupo y la letra en negrita de 16px; el de la vista
  que se mira, con más tinte. Es la excepción a *botones con 2px o menos*: lo
  pidió el cliente para estos tres, que cambian la pantalla entera. *+ Cotizar*
  sigue siendo el único relleno. **También en Estadísticas** (*"sí claro, al
  mismo"*): *← Volver al calendario* (o *al informe*) y *📅 Reservas · 👥
  Equipo*.
- **El número de una tarjeta toma el tamaño que cabe** (`numero-caja` y
  `numero-cabe` en `globals.css`, en `TarjetaNumero`): 22px si cabe y, si no,
  lo que deje el ancho para sus letras, nunca bajo 15px. **El renglón mide
  siempre lo mismo**, así un número más chico no mueve la nota y las tarjetas
  de una fila siguen parejas. *$12.395.200* en *Por cobrar* se salía de su
  tarjeta en pantallas de 1.280 a 1.500px; también pasaba en Estadísticas.
- **Las tarjetas de la Lista, en fila desde 1230px** (antes desde 1280) y con
  columnas de 3,2 · 5 · 3,7: *Por hacer* tiene tres tarjetas y necesita más.
  Medido de 1230 a 1920px: ningún título se dobla ni toca su `?`. Más angosto,
  un grupo debajo del otro: a 1024px los títulos se doblaban y *Recontactar*
  quedaba encima de su `?`.
- **La Recepción, en el celular**: el número arriba y su palabra debajo, desde
  640px como antes. A 393px *9/28 personas llegaron* no cabía lado a lado y se
  salía de su casilla. La franja fija de arriba crece 24px (121 → 145px).
- **El `?` de ayuda, un 15% más chico**, en el computador y el celular:
  `AyudaCorta` pasa de 24 a 20px a la vista, y el de cada pantalla (`Ayuda`) de
  36 a 30px. **Lo que se aprieta sigue en 36px**, con un área invisible
  alrededor. El signo del chico sigue en 13px, el piso de la regla: lo que se
  achica es el círculo. `revisarPlayStation()` los lista, porque mide lo que se
  ve.
- **El `?`, en la esquina de arriba a la derecha de su tarjeta**, donde la
  tarjeta tiene un título con su ayuda: las tarjetas de números de la Lista,
  Estadísticas y Vendedores, los gráficos de Estadísticas, las secciones de
  cotizar, Configuración, *🆕 Nuevas del sitio*, *Anotar*, *Lo que pides*,
  *Actividades del día*, *En una cotización* de Productos y el valor final de
  la mesa. Si el título lleva algo a la derecha (una leyenda, una cuenta), el
  `?` va después de eso. **Quedan donde están**: el `?` dentro de una frase o al
  lado de un campo, que explica eso, y los títulos que tienen botones a la
  derecha (*🧮 Cotizador* de una promoción) o que son una columna aparte (los
  nombres sueltos de Equipo y Extras).
- **Lo mide una prueba**: `revisarDesborde()` (`pruebas/alineacion.mjs`) busca
  texto que pasa más de 1,5px por fuera del marco que lo encierra, con cada
  número grande (`data-numero`: `TarjetaNumero` y `Azulejo`) en su peor caso
  —*$888.888.888*, *100%*, *8.888*—. Corre en cada pantalla de `PANTALLAS` a
  1280px y, en las que tienen números (Lista, Estadísticas, Recepción, el día,
  Informe, Caja y Vendedores), a 1440, 1024, 393 y 360px.
- **Ninguna lectura, permiso ni columna.** Ninguna ayuda describe dónde va el
  `?` ni cuánto mide.

## Las tarjetas de la Lista en tres grupos, y el buscador que flota (2026-11-26)

Lo pidió el cliente en dos fotos del mismo día. De las tarjetas de *📋 Lista*:
*"el orden de las tarjetas es (y márcalos decentemente por los paréntesis): (en
carrera, cotizado), (agenda, recontactar, por cobrar), (ganados, tasa de
cierre)"*. Y del calendario con *👤 Por vendedor…* abierto: *"reorganiza los
espacios cuando filtro por vendedor… estandarizar el formato para todos los
lugares donde se filtra por vendedores, tiene que ser un mini popup o
ampliación pero sin desplazarse en el sitio ni abrir un espacio desmedido"*.

- **Las siete tarjetas, en tres grupos con su marco** (`GrupoTarjetas` en
  `ListaCotizaciones`): ***En curso*** (*En carrera* y *Cotizado*), ***Por
  hacer*** (*🗓 Agenda*, *Recontactar* y *Por cobrar*) y ***Resultado***
  (*Ganado* y *Tasa de cierre*). El marco del grupo es fino y claro, con su
  rótulo en mayúscula: las tarjetas de adentro siguen con su color. En el
  computador ancho, los tres grupos en una fila (columnas 2 · 2,8 · 2,2); más
  angosto, uno debajo del otro. Medido a 1280px: los rótulos de las siete en
  una línea, *Tasa de cierre* incluida.
- **El buscador de *👤 Por vendedor…* flota bajo el botón**
  (`FiltroConBuscador` en `BotonPorVendedor.tsx`): antes se abría en su propia
  fila y empujaba el calendario hacia abajo. Ahora se abre encima, del ancho de
  una tarjeta (20rem), y se cierra al elegir, con Escape o tocando fuera. **Es
  la misma pieza en el calendario y la Lista de Cotizaciones, en Clientes y en
  *🤝 Por socio…*** de la Lista: cada pantalla tenía su copia. Elegido, el botón
  pasa a *👤 Nombre ✕* (el socio, en celeste) y lo suelta. Medido: abrirlo no
  cambia el alto de la página.
- **Ninguna lectura, permiso ni columna.** **Ayuda**: el `?` de Cotizaciones.

## La barra de Cotizaciones y *👤 Por vendedor…* en el calendario (2026-11-26)

Lo pidió el cliente con dos fotos, la del calendario y la de la Lista:
*"volver al calendario y lista deben tener el mismo diseño, más marcado, y
volver calendario → botón más izquierda, lista → botón más derecha, cotizar se
ve bien pero debe estar al lado derecho de volver calendario. En calendario
cotizaciones debo poder filtrar también por vendedor (los tres roles arriba),
y el orden, estructura de diseño, columnas y filas debe ser coherente en todos
los elementos del sitio donde se ordenan datos de una forma/estructura
parecida"*, y *"si es necesario actualizar reglas o skills, hazlo"*.

- **La barra de arriba, en el mismo orden en las tres vistas**: *← Volver al
  calendario* al extremo izquierdo (en la Lista y *Sin fecha*), *+ Cotizar* a
  su derecha, los pendientes, y al extremo derecho *Mías / De todos*, *Sin
  fecha* y *📋 Lista*. **Los botones que cambian de vista** —*Volver*, *Sin
  fecha* y *Lista*— llevan el mismo diseño, más marcado (`BOTON_VISTA` en
  `filaCotizacion.ts`: borde doble dorado y seminegrita; el de la vista que se
  mira, relleno en dorado claro). *Sin fecha* se sumó porque es la misma pieza.
- **La segunda fila, igual en el calendario y en la Lista**, para quien ve al
  equipo (la gerencia, pagos y el administrador): *👤 Por vendedor…* a la
  izquierda y el periodo a la derecha (en la Lista, además *🤝 Por socio…* y
  las fechas). Para el vendedor el periodo sigue en la fila de arriba: solo,
  la segunda fila quedaba casi vacía.
- **Un solo *👤 Por vendedor…* para las tres vistas** (`vendedor` en
  `CotizacionesVista`, que se le pasa a `ListaCotizaciones`): elegido en una,
  sigue en las otras. En el calendario y *Sin fecha* deja los grupos de ese
  vendedor (`visiblesDe(…, vendedor)`) y pasa a *De todos*. **Es una pieza**,
  `BotonPorVendedor`, la misma de Clientes.
- **La lista de cotizaciones de la ficha de un cliente, en columnas** (la
  regla *el mismo dato va en la misma columna*): el N°, el estado y la fecha ·
  los avisos (✉, 📞, 🆕), al centro · el total · *📝 Anotar*. La fila entera
  abre la cotización, en el paso de lo apretado. ✉ entró a la columna de los
  avisos (antes iba afuera, a la derecha). En el celular, los avisos en su
  renglón y debajo el total con *Anotar*. `revisarColumnas()` la mide
  (`data-columnas="historial"`).
- **La regla de coherencia suma la estructura** (*"y si es necesario actualizar
  reglas o skills, hazlo"*): en `CLAUDE.md`, aquí arriba y en el skill
  `panel-playstation`, *la misma estructura en las pantallas parecidas*.
- **Ninguna lectura, permiso ni columna.** **Ayuda**: el `?` de Cotizaciones.
- **Lo que no cambió**: la Agenda (es una lista de cosas por hacer, cada fila con
  sus botones) y las listas de *Tus pendientes* (nombre y un dato).

## Se cae sola al día siguiente del evento (2026-11-26)

Lo preguntó el cliente: *"la cotización debería caer automáticamente a se
cayó un día después del día del evento de la cotización, ¿tiene sentido?"*.
Se le propuso hacerlo como *Vencida* —se deduce, no se escribe— y dijo *"sí,
hazlo así"*.

- **`pasoElEvento()`** (`lib/presupuestos.ts`, con pruebas): una cotización
  en carrera —candidato, borrador, enviada o en negociación—, sin reserva y
  con día exacto, cuyo evento ya pasó (el día siguiente en adelante). Sin día
  exacto (con periodo), no.
- **No se escribe nada en la planilla ni hay una tarea diaria.** Se ve como
  **perdida** (`estadoVisible()`, igual que la que se marca con *✕ Se
  cayó…*) y su próximo paso dice ***se cayó: pasó el evento***
  (`motivoVisible()`). Va a *Perdidas y vencidas* y cuenta como perdida en la
  tasa de cierre.
- **Sale de todo lo que está en carrera**: *En carrera*, gente posible y los
  calendarios (`cuentaComoPosible()`), la Agenda (`proximoContacto()` y
  *✍ Por redactar*, con `enCarrera(p, hoy)`), el 📞 (`recontactoDe()`: un
  evento pasado no lo tiene), *✉ ¿La mandaste?* (ya era así), *🆕 Nuevas* y
  *venció sin cerrar*. *✕ Se cayó…* no se ofrece: ya se cayó.
- **Si se le cambia el día, vuelve sola**: la ventana de cotizar guarda su
  estado de siempre (no escribe *Perdida*) y, arriba de todo, dice ***⌛ Se
  cayó sola: pasó el evento (dom 8 nov) sin ganarla*** con su `?`
  (`cayoSola`). En la Lista, *se cayó: pasó el evento* abre en Evento.
- **Ganarla igual** (el evento sí se hizo y nadie la marcó): la gerencia,
  pagos y el administrador, como cualquier evento pasado. `/convertir` la deja
  pasar aunque se vea perdida; antes, una así quedaba *Vencida* y no se podía
  ganar.
- **Ninguna lectura, permiso ni columna.** **Ayuda**: el `?` de Cotizaciones
  y uno nuevo, `cayoSola`.

## Las filas de cotizaciones, en columnas (2026-11-26)

Lo pidió el cliente con una foto de la Lista: *"deja los anuncios de
contactar o envío alineados en una columna pero centralizado… porque es lo
mismo como la de se cayó a la derecha"*. Las pastillas *📞* y *✉* iban
centradas en el hueco entre la fecha y los valores, y ese hueco cambiaba con
el largo del nombre: en cada fila quedaban en otro lugar.

- **En el computador, la lista es una grilla y cada fila usa sus columnas**
  (`subgrid`, `LISTA_FILAS` en `filaCotizacion.ts`): el nombre, la empresa, el
  estado y la fecha · las pastillas, **centradas en la columna del medio** ·
  los valores, a la derecha · las alternativas · el N° · *✕ Se cayó…*. Medido
  en el ejemplo: el centro de las pastillas en el mismo pixel en las 8 filas,
  y el N° también.
- **Una fila dibuja siempre sus cinco celdas**, vacías si no tiene ese dato
  (*Se cayó*): si falta una, las de la derecha se corren.
- ***2 alternativas*, en la segunda línea** (lo pidió el cliente el mismo día:
  *"2 alternativas abajo del botón sin confirmar envío, así más espacio en
  primera fila"*): en el computador, bajo la columna de los avisos y centradas
  como ellos (la segunda línea también usa las columnas). En el celular siguen
  en la primera, al lado del total: abajo, junto a *Se cayó*, el detalle
  quedaba muy apretado.
- **En el celular no cambia**: las piezas de la primera columna van en un
  `display: contents` y la fila se dobla como antes.
- Va en la Lista, el día del calendario, *Sin fecha* y *🆕 Nuevas del sitio*:
  todas usan `fila()`.
- **Y en Clientes** (lo pidió el cliente el mismo día, con una foto: *"aquí
  'sin confirmar envío' es importante, debe estar en una columna central, no
  al borde derecho"*): la cabecera de cada tarjeta usa las columnas de toda la
  lista —el nombre y su contacto · los avisos (✉, 📞, 🆕), centrados en la
  columna del medio · *Borrar*—, **una sola grilla para las tres secciones**
  (`lg:contents` en cada sección y su lista), así quedan en la misma vertical
  también entre *🆕 Nuevos*, *📞 Por contactar* y *Los demás*. Los avisos
  salieron del botón que abre la ficha: apretarlos también la abre (la
  cabecera entera abre), salvo ✉, que lleva a la cotización. En el celular van
  debajo del nombre (antes ✉ iba a la derecha).
- ***1 cotización*, también en su columna** (lo pidió el cliente el mismo día,
  con una foto de Clientes: *"ordena el 1 cotización también en una
  columna"*). La pastilla rosada iba al final del teléfono o del correo, y
  cada fila la dejaba en otro lugar. **En el computador va en su propia
  columna**, justo después del contacto más largo, con el borde izquierdo en
  la misma vertical en todas las tarjetas y las tres secciones; una tarjeta
  sin cotizaciones deja su lugar vacío. Es la segunda de cuatro: el nombre y
  su contacto · *N cotizaciones* · los avisos, centrados · *Borrar*. Apretarla
  abre la ficha, como el resto de la cabecera. **En el celular no cambia**: al
  final del contacto. `revisarColumnas()` la mide (`data-columna="cotizaciones"`).
- **Lo mide `revisarColumnas()`** (regla nueva del mismo día, *"anótalo
  así"*): cada lista lleva `data-columnas` y cada dato que se repite,
  `data-columna` —las pastillas (`avisos`, por su centro), los valores (por su
  borde derecho), el N° y *Se cayó*—. Corre en cada pantalla de `PANTALLAS` y
  en Cotizaciones como Daniela. Probado al revés: sin la grilla, falla con las
  pastillas corridas 34px.
- **Ninguna lectura, permiso ni columna.** Ninguna ayuda dice dónde van.

## Cada dato abre la cotización en su paso (2026-11-26)

Lo pidió el cliente con una foto de las pastillas *✉ sin confirmar el envío*:
*"el botón sin confirmar el envío debería terminar en paso 4 envío, no en
productos. Y luego cuando yo aprieto, debe preguntarme al tiro si quiero
confirmar el envío… así se debe revisar todo el sitio si existen más casos
(según yo sí, uno siempre solo termina en productos) en vez de terminar en el
paso correspondiente a la info donde apreté"*.

**Qué pasaba**: a la gerencia, pagos y el administrador, *✉ sin confirmar el
envío* era un aviso que no se apretaba; al apretarlo se apretaba la fila, que
abre en Productos. Y casi todo lo que abre una cotización desde afuera —los
pendientes, la bandeja, la página del día, el aviso al entrar— abría ahí
también, aunque lo apretado fuera un cobro, una fecha o un contrato.

- **✉ abre la cotización en el paso 4 y pregunta al tiro** (`PastillaEnvio`):
  a su vendedor dice *¿La mandaste?*; a la gerencia, pagos y el administrador
  —que pueden tocarla— *sin confirmar el envío*, y la pregunta es *¿Ya se le
  mandó la cotización a …?* con *✓ Sí, ya se mandó*. Es la pregunta de la
  ventana de cotizar (`preguntarEnvio`), no una ventanita aparte: se fue
  `PreguntaEnvio`. Quien solo mira sigue viendo el aviso. En Clientes, el
  mismo botón es un enlace (`linkACotizacion(id, 4, true)`), y
  `/api/clientes` manda `envio: 'abre'` a quien puede tocar la de otro.
- **Cada dato de una fila de cotización abre en su paso** (`lib/pasos.ts`,
  con pruebas). La fila sigue siendo un solo botón: lo que hay bajo el dedo
  dice su paso con `data-paso` y lo lee `pasoDelClic()`. **El nombre, el N° y
  el teclado abren como siempre, en Productos.**

  | Dato | Paso |
  |---|---|
  | La fecha | 2 · Evento |
  | El total y las alternativas | 3 · Productos |
  | El estado: Candidato o Borrador | 3 · Productos |
  | El estado: Enviada, Negociación, Vencida, Ganada o Cancelada | 4 · Envío |
  | El 📞 del recontacto; *sin respuesta*, *vence…*, *falta cobrar*, *✓ pagada*, *evento en N días sin ganar* | 4 · Envío |
  | *Contrato sin volver* | 5 · Contrato |
  | *Mandarla…* o *sin mandar* (por redactar) | 3 · Productos, como *✍ Redactarla* de la Agenda |

  Va en la Lista, el día del calendario, *Sin fecha*, *🆕 Nuevas del sitio* y
  cada cotización de la ficha de un cliente. El próximo paso de la Lista lo
  trae `proximosPasos()` en `paso`.
- **Lo que abre una cotización desde otra pantalla** (`?abrir=…&paso=4`, y
  `&preguntar=1` para la pregunta; Cotizaciones los lee al llegar):
  - *Tus pendientes*: saldo por cobrar, cobros por revisar, *vence pronto* y
    *venció sin cerrar* → Envío (los cobros y la vigencia están ahí). Lo
    demás ya iba a su paso.
  - La ventana al entrar (*Abrir →*) → Envío.
  - La bandeja: condiciones especiales → Envío (*El pago*); acuerdos
    adicionales → Contrato.
  - La página del día: *Abrir la cotización N°* de una reserva ganada → Envío
    (sus cobros); lo cotizado del día → el paso de su estado.
  - Liberar un día exclusivo: *Ya se puede marcar ganada* → Envío; *se mueve
    desde ahí* → Evento. El sobrecupo: *Abrir la cotización para cancelarla*
    → Contrato (donde está *Cancelar evento*).
- **Las escenas de prueba abren una cotización por la esquina de su fila**
  (`abrirCotizacion()` en `ventanas.mjs`, y `abrirEnvio()` en
  `capturas-ayuda.mjs`): al centro puede quedar un dato que abre otro paso.
- **Ninguna lectura, permiso ni columna nueva.** **Ayuda**: el `?` de
  Cotizaciones y el de Clientes, y `confirmarEnvio`. **Ventanas**:
  `v-confirmar-envio` (ahora la pregunta sobre el paso 4) y una nueva,
  `v-confirmar-envio-de-otro` (como el administrador), las dos de 263px.

## *✕ Se cayó…* al final de la fila (2026-11-26)

Lo pidió el cliente con una foto de la Lista: *"deja el se cayó al lado
derecho, al final de la fila, revisa dónde más aplicarlo, así queda más
ordenado"*. Hasta ese día iba antes de los valores (2026-11-22), y quedaba a una
altura distinta según el largo del monto.

- **La fila de cada cotización** (`fila()` de `CotizacionesVista`: la Lista, el
  día del calendario, *Sin fecha* y *🆕 Nuevas del sitio*): *✕ Se cayó…* va al
  final, después del N°, siempre en el mismo borde. En una fila sin él (una
  ganada, una perdida) su lugar queda vacío en el computador, así los montos y
  el N° quedan en columna en todas las filas. En el celular, como antes: al
  final de la línea del vendedor, a la derecha.
- **La Agenda**: *✕ Se cayó…* pasa al final de los botones de cada fila,
  empujado a la derecha.
- **No cambia** el pie de una reserva en la página del día ni el de la ventana
  de cotizar: ahí ya va con las acciones, a la derecha.
- **Ningún permiso, columna ni lectura.** Ninguna ayuda describe dónde va.

## La línea de cada reserva dice de dónde viene (2026-11-26)

Lo pidió el cliente con una foto de la página del día (*Diego Zapata ·
MANUAL-1795…*, *Daniel Segura · 19083510284345*): *"aquí debería decir, aparte
del número de pedido, por palabra que llega de Shopify, espacio hay
suficiente… o de cotización de tal persona, tal empresa… y también el
vendedor"*.

- **Bajo el nombre de cada reserva** (cerrada o abierta), la palabra del filtro
  de origen (`QUE_RESERVAS`): ***🛒 Shopify · 1908…***, ***✍ A mano ·
  MANUAL-…*** o ***🤝 Cotización N° 693616 · Aguas Andinas · vendió Carmen ·
  socio Turismo Valle del Maipo*** (el socio, si vino por uno: *"y si hay socio
  comercial, también"*). La persona es el nombre de la reserva (el de la
  cotización), así que no se repite.
- **En trozos que bajan enteros** en el celular: *🛒 Shopify* y su número no se
  parten a la mitad; la empresa y el vendedor se doblan si hace falta.
- **La empresa del cliente y el socio** viajan en `/api/reservas` como
  `empresaDeReserva` y `socioDeReserva` (el nombre de su ficha). `Clientes` y
  `Vendedores` se sumaron a la tanda: la ruta sigue en una lectura. No se
  recortan por rol, igual que en las cotizaciones.
- **Ningún permiso ni columna nueva.** Ninguna ayuda describía esa línea.

## Confirmar el envío y las nuevas del sitio (2026-11-25)

Lo pidió el cliente en dos mensajes del mismo día. Con la foto de la N° 693616,
lista y en *Borrador*: *"¿por qué no aparece esta cotización como posible
cotización en el calendario (ni reservas, ni cotizaciones) si el vendedor ya
vio el documento? Hay que reforzar el proceso de que tiene que confirmar si
envió la cotización, con popups y aviso dentro del sistema cuando uno pasa por
esta cotización por vendedor"*. Y de las del sitio: *"necesito que estos se
destacan… una tercera sección arriba en clientes y cotizaciones que muestra
NUEVOS para que al tiro pueden empezar el seguimiento"*. Dijo *"sí, hazlas las
dos, y sí quiero ver las sin mandar"*, y sumó: *"en paso 4 envío, el botón
correo solo copie la dirección de correo"*.

**Por qué no salía**: solo lo mandado (*Enviada*, *En negociación*) cuenta como
gente posible en los calendarios (decidido el 2026-11-11). El panel preguntaba
*¿La mandaste?* solo al volver de WhatsApp, del correo o de *Copiar link*. *Ver
el documento* no preguntaba, y una cotización mandada desde ahí (el PDF, la
dirección del documento), o con *Todavía no*, quedaba en borrador sin que nada
lo recordara. La veía solo su vendedor, como *✎ 1 tuya sin mandar*.

**Lista sin confirmar** (`lib/envio.ts`, puro y con pruebas): un borrador con
cliente y total, de un evento que no pasó (`faltaConfirmarEnvio()`); en un
grupo, ninguna alternativa mandada (`porConfirmarDelGrupo()`). Un candidato sin
productos no está listo.

- ***Ver el documento* pregunta al volver**, como WhatsApp y el correo
  (`mandar('ver')`). WhatsApp pregunta igual a los 3 s si no se fue; el correo
  y el documento esperan a que vuelva.
- **Al abrir una lista sin confirmar, la pregunta sale sola** —a quien la creó,
  con lo que tenía al abrirla (una que se está armando no pregunta a la
  mitad)—, con la línea *Está lista y todavía no figura como mandada*. Sale
  cada vez que la abre, hasta que diga que sí.
- **✉ ¿La mandaste?** (`PastillaEnvio` en `components/ConfirmarEnvio.tsx`): a
  su vendedor, un botón ámbar de 36px que abría la misma pregunta sin abrir la
  cotización (`PreguntaEnvio`, `marcarMandada()`: `seguimiento: 'enviada'`, la
  llamada de siempre). **Desde el 2026-11-26 abre la cotización en el paso 4 y
  pregunta**, también a la gerencia: ver "Cada dato abre la cotización en su
  paso". En la primera fila de cada cotización de la Lista, del
  día del calendario y de *Sin fecha* (al centro, antes del 📞), en la Agenda
  (*✍ Por redactar*) y en Clientes (la tarjeta cerrada y cada cotización de la
  ficha). **A la gerencia, pagos y el administrador** les sale como aviso,
  *✉ sin confirmar el envío*; los demás vendedores no la ven.
- **Al entrar** (Cotizaciones; hasta el 2026-11-28 también la portada), la ventana de las cotizaciones del
  sitio suma un segundo grupo, ámbar: ***Listas que no figuran como
  mandadas***, cada una con *✓ Sí, la mandé* y *Abrir →* (`avisosSinConfirmar()`,
  que mandan `/api/ocupacion` y `/api/presupuestos` como `sinConfirmar`). Se
  muestran cinco; las demás están en la Agenda y en la Lista. No hay
  *Entendido* para ellas: lo que las saca es confirmar. Mide 451px a 1280×650.
- **Lo que pidió el cliente: ver las sin mandar.** En el calendario de
  Cotizaciones, con *De todos*, quien ve al equipo ve en la tarjeta del día
  ***✉ N sin confirmar el envío*** (las listas de otros vendedores), y el día
  sale aunque no esté abierto. **No son gente posible**: eso sigue siendo solo
  lo mandado. El calendario de Reservas no cambia.

**El correo copia la dirección**: en el paso 4 y en el contrato, ***✉️ Copiar
correo*** copia la dirección del cliente (antes abría el programa de correo
con el mensaje armado) y pregunta al volver. La ventana de la pregunta ofrece
*✉️ Copiar el correo* y *📋 Copiar el link*.

**🆕 Nuevas del sitio** (`esNuevaDelSitio()`, `esNuevaPara()`): una cotización
del sitio, en carrera, no vencida y **sin ninguna nota**. Es de su vendedor; la
que llegó sin vendedor, de quien asigna. **Sale con la primera nota** (*📝
Anotar*); *Entendido* en la ventana del sitio no la saca.

- **Cotizaciones**: un bloque rosado ***🆕 Nuevas del sitio · N*** arriba del
  calendario, de *Sin fecha* y de la Lista, con cada una en su fila de siempre,
  la pastilla ***🆕 Nueva · Gran Premio · hace 4 h*** (`PastillaNueva`) y
  ***📝 Anotar el primer contacto*** (*📝 Anotar* en el celular). Sin ninguna, no
  se dibuja.
- **Clientes**: una tercera sección arriba de todo, ***🆕 Nuevos · N***, la que
  llegó último primero, con la misma pastilla. Un cliente va en una sola
  sección; con *📞 Por contactar* apretado, los nuevos van ahí.
  `/api/clientes` manda en el historial `envio`, `nueva`, `promo` y `creado`, y
  `ahora`.

- **Lecturas de Google**: ninguna más (todo sale de lo que esas rutas ya
  leían; `/api/clientes` lee `Notas` una sola vez). **Ningún permiso ni columna
  nueva.**
- **Ayuda**: el `?` de Cotizaciones y el de Clientes, *Seguimiento y envío*,
  *Mandar el contrato* y dos nuevos, `nuevasDelSitio` y `confirmarEnvio`. Las
  fotos `ven-envio`, `pag-cobros` y `ger-cobros` se rehicieron (*✉️ Copiar
  correo*).
- **Ventanas**: `v-confirmar-envio` y `v-pregunta-al-abrir` (263px); la prueba
  de espacio mira además Cotizaciones y Clientes como Daniela, que tiene una
  nueva y una sin confirmar. **`revisarEspacio()` suma ahora la fila de arriba
  entera**: en una fila que se dobla (la de una cotización, con su detalle
  debajo) comparaba solo el último elemento —el N°— y daba *dos filas que
  cabrían en una* con la de arriba llena. Y el rótulo de cada sección de
  Clientes pasó a ser un título (`h3`), que es lo que es.

## Cotizaciones: los botones de arriba no se bajan (2026-11-25)

Lo marcó el cliente con una foto del computador de un vendedor: *"mira, lista
se pone en segunda fila en el compu de mi vendedor"*. Dijo *"sí, hazlo y
mergea"*.

- **Qué pasaba**: desde el 2026-11-21 la fila de arriba de Cotizaciones lleva,
  en el computador, *+ Cotizar*, el periodo, *Tus pendientes*, *Mías / De
  todos*, *Sin fecha* y *📋 Lista*, y se dobla si no cabe. Las pastillas de los
  pendientes cambian de largo según el día y la cuenta: con una, *Lista* bajaba
  sola bajo unos 1.260px; con dos, bajaban *Mías*, *De todos*, *Sin fecha* y
  *Lista* en cualquier pantalla. La prueba de espacio no lo veía: la cuenta del
  administrador del ejemplo tiene un solo pendiente corto, y lo que bajaba no
  habría cabido arriba.
- **Qué hace ahora**: los botones fijos (`data-fila="fija"`, en la fila
  `data-fila="barra"`) se quedan siempre en la primera fila y en su lugar.
  **Si los pendientes caben, van a su lado, como antes; si no, bajan enteros**
  a su propia fila, justo debajo (después del aviso de sobrecupo, si lo hay, y
  antes de la lista del pendiente abierto). Lo decide `Pendientes` con
  `usarCabeEnLaFila()`: suma el ancho de los botones fijos, el de las pastillas
  y los espacios, al dibujar y cuando cambia el ancho de la ventana. Mide el
  ancho natural de cada pastilla, que no cambia arriba o abajo: no salta.
- **Solo desde 1024px**: en el celular no cambia nada.
- **Lo mide una prueba**: `revisarFilaFija()` (`pruebas/alineacion.mjs`) falla
  si un botón fijo de una fila `data-fila="barra"` baja de renglón. Corre en
  `npm run ventanas` como Daniela —la del ejemplo con dos pendientes— a 1280 y
  a 1024px. **Una fila nueva con lo mismo** (botones fijos y algo que cambia de
  largo) lleva las dos marcas y entra sola en la prueba si se suma ahí.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  dice dónde van los pendientes en la fila.

## Clientes: filtrar por vendedor (2026-11-25)

Lo pidió el cliente: *"pagos, gerencia y admin deberían poder filtrar por
vendedor en clientes"*.

- ***👤 Por vendedor…***, al lado de *Míos / Todos* y *📞 Por contactar*: la
  misma pieza de Cotizaciones → *Lista*. Abre el buscador (`BuscarEnLista`) con
  los vendedores que tienen clientes y cuántos; elegido, ***👤 Jorge 4 ✕*** lo
  suelta. Se suma a *📞 Por contactar* y al buscador. *Míos* o *Todos* lo
  sueltan también.
- **Los clientes de un vendedor** son los que creó o a los que les cotizó —la
  cuenta del filtro *Míos*, `clientePropio()`—, por su usuario o su nombre
  (`clientesPorVendedor()` en `lib/asignar.ts`, con pruebas).
- **Quién**: los que pueden cambiar el vendedor de un cliente
  (`asignarVendedor`: pagos, la gerencia y el administrador). `/api/clientes`
  manda `porVendedor` solo a ellos, junto con la lista de vendedores que ya les
  mandaba; sin eso, el botón no sale. **Ningún permiso nuevo.**
- **Lecturas de Google**: ninguna; sale de lo que la ruta ya leía.
- **Ayuda**: el `?` de Clientes. **Ventanas**: la pantalla
  `clientes-por-vendedor` entra en la prueba de espacio.

## Las *Notas internas* no salen en la cotización del cliente (2026-11-25, arreglo urgente)

Lo marcó el cliente con una foto de una cotización importada del CRM: *"la
cotización no tiene que contener la nota del CRM… ¿en qué momento se te
ocurrió poner las notas del CRM a la cotización? En ningún lado. Eso es
interno"*. Dijo *"sí, hazlo y luego mergea"*.

- **Qué pasaba**: el campo `Notas` de `Presupuestos` se llama ***Notas
  internas*** en el paso 2 de cotizar, pero la hoja del cliente
  (`/presupuesto/<token>`: el link, el WhatsApp y el PDF) lo imprimía al final.
  Estaba así al menos desde el 12-11; se notó cuando el importador del CRM (PR
  #293, 22-11) dejó ahí su resumen (*Del CRM (…): etapa…*) en todas las
  cotizaciones importadas. Cualquier cosa que un vendedor escribiera ahí
  también la veía el cliente.
- **Qué hace ahora**: la hoja del cliente no muestra ese campo. En el panel
  sigue igual: *Notas internas* en la cotización y lo del CRM como la primera
  nota de *🗒 Notas*. El contrato nunca lo mostró. La hoja se arma al abrirla,
  así que un link ya enviado deja de mostrarlo sin mandarlo de nuevo.
- **Una prueba lo fija** (`lib/prueba.ts`): falla si la página del cliente
  vuelve a leer las notas de la cotización. **Si algún día hace falta una
  nota para el cliente, va en otro campo**, con su nombre, no en este.
- **Ninguna lectura, permiso ni columna nueva.** Ninguna ayuda decía que esa
  nota le llegaba al cliente.

## La empresa del cliente, al lado de su nombre (2026-11-25)

Lo pidió el cliente: *"y donde mostramos cotizaciones y mostramos el nombre del
cliente, debería mostrarse la empresa también"*.

- **El dato**: `conCliente()` (`lib/cotizar.ts`) suma `empresaCliente`, de la
  ficha del cliente, igual que el nombre. No es una columna nueva y **no se
  recorta por rol**: la empresa no es un dato de contacto (lo que se tapa es el
  teléfono y el correo).
- **La pieza**: `EmpresaCliente` (`components/EmpresaCliente.tsx`), la misma
  forma de *Clientes*: después del nombre, a 14px y más clara. En una línea de
  texto, `nombreConEmpresa()` (*Ignacia Rojas · Constructora Maipo*). **Sin
  empresa, o si es igual al nombre** (un cliente que es la empresa), no se
  repite (`empresaAparte()` en `lib/clientes.ts`, con pruebas).
- **Dónde**: la fila de cada cotización (la Lista, el día del calendario y *Sin
  fecha*), la Agenda, *Tus pendientes*, lo cotizado de la página del día, la
  cabecera de la cotización (*Para …*), el título de *🗒 Notas*, la ventana de
  las cotizaciones del sitio, la bandeja (condiciones, acuerdos y liberar un
  día exclusivo) y las ventas de Vendedores, del link personal y del Informe.
- **Lecturas de Google**: ninguna; las rutas ya leían `Clientes`. **Ningún
  permiso ni columna nueva.** Ninguna ayuda describe cómo se escribe el nombre.

## El recontacto y la última nota, en todas partes (2026-11-25)

Lo pidió el cliente: *"tener notas y el recontacto en la ficha de cliente
también, se tiene que mostrar el último, no el primer comentario, en paso 2
Evento y paso 4 Envío y en todos lados, y además tiene que llegar una
notificación de recontacto en varios lugares… hay cotizaciones de Carmen que
vinieron con fecha pero no se ven en la lista… necesitamos un cuadro como el
de agenda para filtrar por recontactar"*. Eligió *Lo que viene* para la Lista
y pidió *"agrega el comentario que viene del CRM antiguo como primer
comentario"*; después, *"¿qué pasa si el cliente tiene dos cotizaciones
vigentes… puedes mostrar las notas de ambas pero filtrable por cotización?"*.

**Por qué pasaba**:

- **Las de Carmen no estaban perdidas**: la Lista abría en el mes en curso y
  cuenta por la fecha del evento; lo importado del CRM tiene el evento en
  diciembre, enero o más adelante. La Agenda no sigue al mes (*Por redactar*
  trae todos los candidatos y borradores), por eso ahí sí salían.
- **La última nota salía la primera**: `Cuándo` va al minuto, y dos notas del
  mismo minuto (*hallo* y *hallo 2*, las dos 16:20) empataban; el orden de la
  pestaña —la vieja primero— decidía.
- **Lo del CRM no estaba en *🗒 Notas***: el importador lo dejó en *Notas
  internas* (`Notas` de `Presupuestos`), con el encabezado *Del CRM
  (20-11-2026):*, que se lee desde lo más viejo.

**Qué hace ahora**:

- **La Lista abre en *Lo que viene*** (`enLoQueViene()` en
  `lib/listaCotizaciones.ts`): el evento de hoy en adelante, de cualquier mes,
  y las que no tienen día. El marco es *Lo que viene · Semana · Mes · Todo*, en
  el orden de los calendarios (desde el 2026-11-22 abría en *Mes*).
- **La tarjeta *Recontactar*** (filtro `recontactar`, `ordenarPorRecontacto()`,
  `cuentasDeRecontacto()`): todas las que tienen un día elegido para volver a
  contactarlo (`Recontactar el`), **de cualquier fecha** —no sigue al periodo,
  como la Agenda—, por ese día y lo atrasado primero. Su número se pone rojo
  si alguna ya llegó a su día (hoy o atrasada) y ámbar si todas vienen. Son siete tarjetas en una fila
  desde 1280px: para que *Tasa de cierre* no se doblara, `TarjetaNumero` bajó
  el espaciado entre letras (*wider* → *wide*) y el margen desde 1280px (12 →
  10px); el título va sin el 📞, que llevan las pastillas.
- **La pastilla 📞** (`PastillaContacto`, `textoContacto()` y `recontactoDe()`
  en `lib/agenda.ts`): *Contactar el mié 2 dic*, *Contactar hoy*, *Contactar:
  atrasado 2 días*. **Ámbar hasta el día del recontacto y rojo desde ese día**,
  con la misma forma (borde grueso) —lo pidió el cliente con una foto: *"misma
  forma pero en amarilla hasta el día del recontacto, en rojo a partir del día
  de recontacto agendado"*—; la frase dice cuándo. Solo el día elegido, no el
  recordatorio automático. Va en la tarjeta cerrada de cada cliente (el más
  cercano de sus cotizaciones), en cada cotización de su ficha y **en la
  primera fila de cada cotización de la lista, al centro** (*"deja el
  contactar el 26 en primera fila, centrado"*), entre la fecha y los valores:
  la pone `fila()` de `CotizacionesVista`, así que sale igual en la Lista, en
  el día del calendario y en *Sin fecha*. En el celular, donde la fila se
  dobla, va en su propio renglón, a la izquierda, y el total debajo: así las
  filas con pastilla quedan parejas.
- **La frase del recontacto, con la misma regla** (lo decidió el cliente el
  mismo día: *"sí, rojo desde el día"*): en la Agenda (*Tus pendientes* y
  *🗓 Agenda*) y en *Lo conversado* del paso 4, *Contactar el lun 16 nov* va en
  ámbar y *Quedaste en contactarlo hoy* o *…(hace 2 días)* en rojo, con el borde
  de la fila rojo (`fraseDe()` en `lib/agenda.ts`, con pruebas). **Solo el día
  elegido**: lo prometido (*✍ Por redactar*) y los recordatorios automáticos
  siguen como antes, ámbar hoy y rojo atrasado. La tarjeta *🗓 Agenda* de la
  Lista no cambia: cuenta todo lo de hoy.
- **Las notas, de la más nueva a la más vieja, y con la misma hora, la anotada
  después** (`ordenarNotas()`, `ultimaNota()` en `lib/notas.ts`): la que viene
  después en la lista, que es la que se anotó después. A la pantalla las notas
  llegan sin `fila`, por eso va por la posición.
- **Lo del CRM antiguo, como la primera nota** (`notasDelCrm()`): se arma al
  leer, de *Notas internas* con el encabezado *Del CRM (…)*: una por grupo,
  con el día del encabezado, sin hora, firmada *CRM antiguo* (se muestra *Del
  CRM antiguo*) y sin la marca del importador. **No se escribe nada**; no se
  corrige; si cambia *Notas internas*, cambia. La suman `/api/presupuestos` y
  `/api/clientes` antes de `notasVisibles()`: la leen los mismos que leen las
  notas.
- **La última nota, en todas partes**:
  - **En la cotización, dentro del botón *🗒 Notas***, en los cinco pasos, en
    un renglón (entera al pasar el mouse), con el día del próximo contacto como
    la pastilla: ámbar hasta ese día y rojo desde ese día. Se probó como bloque en el paso 2 y no cabía en 1280×650 (661
    a 745px, según la columna); dentro del botón, el paso 2 mide 580.
  - **En el paso 4**, *Lo conversado*, que pasó a ser una pieza propia
    (`LoConversado`, con `UltimaNota`).
  - **En cada fila de la Agenda** (`ultimaPorGrupo`), en un renglón, para quien
    lee las notas.
  - **En la ficha del cliente**, en la fila de *Cotizaciones* (en el celular,
    debajo), con su N° si tiene varias.
- **En la ficha del cliente**: cada cotización con su pastilla 📞 y ***📝
  Anotar***, que abre la misma ventanita de la cotización (`NotasCotizacion`,
  que ahora pide solo `id`, `cliente`, `recontactar` y `fecha`). `/api/clientes`
  manda en el historial `recontactar` (`recontactoDe()`) y `anota`
  (`puedeVerNotas()` sobre el grupo), y `hoy` y `usuario`. Las notas en
  *🗒 Notas* ya se pueden corregir desde ahí (antes iba sin usuario).
- **Las notas de varias cotizaciones, filtrables**: con notas en dos o más,
  *Todas · N° 420000 · N° 509127*, cada una con cuántas (botones: son pocas y
  fijas); con *Todas*, cada nota dice de qué cotización es
  (`HistorialNotas` con `cotizacionDe`).
- **Clientes, *📞 Por contactar***, al lado de *Míos / Todos*: solo los que
  tienen un recontacto, el más cercano primero. Se aprieta para filtrar y otra
  vez para soltar.
- **Clientes, en dos secciones** (lo pidió el cliente el mismo día: *"primero,
  los clientes que tienen para contactar… según su fecha… y el resto de mis
  contactos alfabéticamente"*): arriba ***📞 Por contactar · N***, por el día
  más cercano de sus cotizaciones (`primerRecontacto()`), y abajo ***Los demás
  · N***, de la A a la Z. El rótulo es el de los grupos de la Agenda. Con una
  sola sección, sin rótulo. Sigue a *Míos / Todos*, *👤 Por vendedor…* y el
  buscador. **La Lista de Cotizaciones con *Recontactar*** ya iba por el día de
  recontacto (`ordenarPorRecontacto()`); solo dos del mismo día van por nombre.
- **El medio también contacta** (lo pidió el cliente el mismo día, con una
  foto de la ventanita: *"cuando uno aprieta correo o WhatsApp, se debería
  copiar el correo o abrir el WhatsApp… y llamar debería llamar"*): en
  *Anotar*, al elegir el medio, ***Llamada*** llama (`tel:+569…`),
  ***WhatsApp*** abre el chat con el saludo de siempre (`abrirWhatsApp()`,
  `saludoAlCliente()`) y ***Correo*** copia el correo (`copiarConAviso()`).
  *Reunión* solo se elige. Al soltarlo no hace nada. Sin el dato en la ficha
  —o tapado, si el cliente es de otro vendedor (`estaTapado()`)— lo dice. La
  frase *· llama, abre el WhatsApp o copia el correo* va en la línea del
  nombre: es lo que pasa al apretar. La ventana sigue en 478px.

- **Lecturas de Google**: ninguna más. **Ningún permiso ni columna nueva.**
- **Ayuda**: el `?` de Cotizaciones y el de Clientes, `notas`, `listaPorMes` y
  uno nuevo, `listaRecontactar`. Las fotos que abren una cotización
  (`ven-envio`, `pag-cobros`, `ger-cobros`) se rehicieron: el botón *🗒 Notas*
  trae la última nota.
- **Ventanas**: `ficha-cliente-recontacto` (607px) y `v-notas-desde-ficha`
  (478px); las pantallas `cotizaciones-lista-recontactar` y
  `clientes-por-contactar` entran en la prueba de espacio.
- **El panel de ejemplo**: Gonzalo Contreras con una cotización del CRM antiguo
  (enero de 2027, atrasado en su recontacto), dos notas del mismo minuto y una
  en su otra cotización.

## Reservas de Shopify: no se repiten, *✕ Se cayó…* se queda y lo cambiado en el panel también (2026-11-25)

Lo encontró el cliente con dos fotos. Un pedido salía *"2 veces en la
planilla"* (*"¿por qué pasa esto y cómo lo podemos evitar? ¿se le habrá
cobrado doble a la clienta?"* — no: es el mismo número de pedido, una sola
compra). Y *"ayer borré esta reserva (con borrar) y hoy reapareció"*. Decidió:
*"deja borrar para el administrador, por el caso que se ingresó dos veces por
error. Sí para el resto"*, y que el resto se arme como se propuso.

**Por qué pasaba**:

- **Repetido**: al comprar, Shopify manda *pedido nuevo* (`orders/create`) y
  *pedido actualizado* (`orders/updated`) casi juntos; cada aviso lo atiende
  una copia distinta del panel, las dos miraban la planilla al mismo tiempo,
  ninguna lo encontraba y las dos lo agregaban. Google Sheets no tiene un
  candado que lo impida.
- **Volvía**: *Borrar* sacaba la fila, pero el pedido seguía vivo en Shopify
  (*por pagar*) y la revisión de cada mañana —los últimos 10 días— lo volvía a
  anotar. *La reserva se cayó…* tampoco duraba: cambiaba el estado del pago, y
  esa misma revisión lo devolvía a *por pagar*. **Lo mismo con cualquier
  cambio en el panel** de una reserva de Shopify —la fecha, los menús, el
  contacto—: la tienda lo reescribía sin avisar.

**Qué hace ahora**:

- **Un pedido recién hecho lo agrega solo el aviso de pedido nuevo**
  (`puedeAnotarPedido()` en `lib/shopify.ts`, con pruebas). El actualizado, el
  cancelado y la revisión de la mañana lo actualizan si ya está, y si no, lo
  dejan (`guardarPedido(r, { crear })` responde `esperaNuevo`). Pasados 10
  minutos (`MINUTOS_PEDIDO_RECIENTE`) cualquiera lo agrega: así se recupera un
  aviso perdido. La revisión cuenta los saltados en `recientes`.
- **Lo que ya quedó repetido se limpia desde el aviso naranjo**: ***🧹 Limpiar
  la fila de más*** (`POST /api/reservas/repetidas`, permiso `reservas`) borra
  todas las filas de ese pedido menos la primera, que es la que el panel lee y
  edita (`filasDeMas()` en `lib/filas.ts`). Las filas se buscan en el
  servidor, al momento. **No borra la reserva**: por eso no es solo del
  administrador.
- ***✕ Se cayó…*, guardado donde Shopify no lo pisa** (`lib/caida.ts`): una
  columna propia, **`Se cayó`** (*"cuándo · quién · motivo"*), que
  `camposDeShopify()` no escribe y `ocupaLugar()` respeta. Se marca con la
  ventanita de las cotizaciones (`SeCayo`, que ganó `motivos`, `titulo`,
  `queDice` y `mandar`), con los motivos *El cliente avisó que no viene · No
  pagó ni confirmó · Anotada por error* o uno escrito. Ruta `POST
  /api/reservas/cayo` (`reservas`, y un vendedor solo las suyas); `deshacer`
  la devuelve. Una de cotización se cae desde su cotización (409). En un día
  cerrado es corregirlo, con la línea en la bitácora. Una de Shopify borra su
  evento del calendario —y la ventana recuerda que el pedido sigue vivo en la
  tienda y hay que cancelarlo allá: la app del panel solo lee pedidos—.
- **Las que se cayeron salen de la lista**: van al final de la página del día,
  en ***Se cayeron (N)***, plegado (`enPie` y `caidas` en `DayView`, con la
  misma tarjeta, `tarjetaDeReserva()`). Abierta, dice el motivo y trae ***↺ No,
  sí viene***. `PastillaPago` dice *Se cayó* (o *Anotada por error*) y su marca.
- ***Anotada por error* no cuenta en Estadísticas** (`anotadaPorError()`): ni
  como reserva ni como caída, para no subir el porcentaje de cancelaciones.
- **Borrar, solo el administrador y solo una anotada a mano** (el servidor
  responde 403 a los demás y 409 a una de Shopify, que volvería sola). Para el
  caso de una reserva anotada dos veces por error.
- **Lo que se cambia en el panel se queda** (`CAMPOS_DEL_PANEL`): al editar una
  de Shopify, el servidor anota qué campos cambió una persona
  (`camposQueCambian()`: el teléfono por sus dígitos, el correo sin
  mayúsculas, el menú sin importar el orden) en la columna nueva **`Cambiado en
  el panel`** (*"fecha|menu · quién · cuándo"*), y `camposDeShopify(r,
  delPanel)` deja de escribir esos. **El pago lo sigue poniendo la tienda.**
  `guardarPedido()` devuelve la fila como quedó (`guardada`): el calendario
  sigue a lo del panel.
- **Cada cambio dice qué reserva es** (`reservaDeLaFila()` en `lib/filas.ts`):
  el panel escribe por número de fila, y al borrar una fila las de abajo suben
  un lugar; una pantalla abierta desde antes escribía en la de al lado. Ahora
  la página del día, la ventana, la mesa, la Recepción y el cobro mandan el
  `id`, y el servidor busca por él si la fila ya no calza (PATCH y DELETE de
  `/api/reservas/<fila>`, `/cobro`, `/cayo`). Sin `id`, como antes.

**La ventana *Editar reserva*, con las reglas** (lo pidió el cliente: *"el
popup aún no tiene buen diseño según nuestro estilo y reglas"*): tres grupos
con su marco —*Quién reserva*, *Menús* y *El pago*— en tres columnas en el
computador; los nombres de los campos en su columna (`FilaCampo`); en una de
Shopify, *El pago* dice de dónde viene, la modalidad, cuándo compró y la
pastilla del pago (`EstadoDelPago`), con el porqué en su `?` (`pagoShopify`);
en una a mano, *Pagada · Abonada · Por pagar* en una fila de botones de 48px.
Ya no están los tres botones rojos de *La reserva se cayó…*: ***✕ Se
cayó…*** va al pie, junto a *Guardar*, como en Cotizaciones. El monto dice
*Escrito a mano* solo si no es el calculado.

- **Columnas nuevas**, al final de `Reservas` y solas la primera vez: `Se cayó`
  y `Cambiado en el panel`. **Ningún permiso nuevo.**
- **Lecturas de Google**: ninguna más en las pantallas. `/api/reservas/cayo`
  lee una tanda; `/api/reservas/repetidas`, una lectura y una escritura.
- **Ayuda**: el `?` de la página del día, y cuatro nuevos: `seCayoReserva`,
  `pagoShopify`, `menusDeLaReserva` y `montoDeLaReserva`.
- **Ventanas**: `v-reserva-se-cayo` (nueva), `v-reserva-borrar-dia-cerrado`
  abre ahora una anotada a mano (Familia Toro); la pantalla `dia-con-caidas`
  (domingo 22) entra en la prueba de espacio. **El panel de ejemplo** trae a
  Ismael Barros caído el domingo 22 y la fila de Familia Aravena repetida.

## El buscador, en una columna angosta (2026-11-25)

Lo marcó el cliente con una foto de *Configuración → Las del sitio van a*: el
nombre de la cuenta salía **una letra por renglón** (*C r i s t o b a l…*). En
esa columna angosta, el detalle de cada opción (*Encargado de operaciones*) no
se achicaba y se quedaba con todo el ancho.

- **`BuscarEnLista`**, la pieza de todas las listas con buscador: el nombre
  tiene un ancho mínimo (8rem) y ocupa lo que sobra, y **el detalle baja a un
  segundo renglón** cuando no cabe al lado. Con ancho, todo sigue en una línea
  como antes. Llega solo a todas las pantallas que la usan.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describe cómo se dibuja la lista.

## El catálogo se filtra por tipo (2026-11-25)

Lo pidió el cliente con una foto de *Productos → 📦 Catálogo*: *"aquí deberíamos
poder filtrar entre las distintas categorías, menú, extra, etc."*.

- **Arriba de la lista, *Menú · Extra · Arriendo · Show*** (`TIPO_PRODUCTO`), con
  cuántos hay de cada uno. **La forma del filtro de origen del calendario**:
  pastillas redondas, la elegida en dorado, se aprieta para filtrar y otra vez para
  soltar; un tipo sin productos va apagado. *Mostrar desactivados* va en la misma
  fila.
- **La tarjeta abierta se sigue viendo** aunque sea de otro tipo: un producto nuevo
  nace como Menú y no desaparece si se estaba mirando *Extra*.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** **Ayuda**: el `?` de
  Productos.

## El lugar exclusivo: dos precios estándar y el show a su precio (2026-11-25, segunda pasada)

Lo marcó el cliente con una foto del cotizador, un sábado con el lugar exclusivo: la casilla decía
$1.500.000 y la boleta cobraba el arriendo a $2.000.000 y el show *incluido*. *"Si elijo un día público,
sábado… el arriendo es 2,5 millones. Y de lunes a viernes, 1,5 millones… cobras el arriendo nominal, no el
monto mínimo cotizable. Revisa esta misma lógica para el show también"*.

- **Dos números en *Configuración → Extras y arriendo → Eventos exclusivos***: *Arriendo sábado y
  domingo* (`arriendoFinde`, **$2.500.000**) y *Arriendo de lunes a viernes* (`arriendoSemana`,
  **$1.500.000**), los dos que el sitio anuncia. **Parten con esos valores**, sin que haya que
  escribirlos; en 0, vale el precio del producto Arriendo del catálogo. Mismos términos de IVA que el
  producto. Antes el estándar era siempre el del catálogo, que en producción tiene $1.500.000: un sábado
  quedaba bajo el mínimo de Configuración y la cuenta subía a ese mínimo ($2.000.000).
- **`precioArriendoEstandar(arriendo, fecha, {semana, finde}, publico)`**: sábado, domingo o un día
  público (feriado abierto) → el de fin de semana; lunes a viernes → el de semana. La misma cuenta del
  cotizador y del sitio, que recibe `arriendoSemana` y `arriendoFinde` y cambia el precio de la casilla
  según el día elegido.
- **El show, con el lugar exclusivo en un día público, ya no va incluido**: el grupo se lleva todo el
  recinto, así que el show se cobra a su precio del catálogo (sin descuento, como el arriendo). Sin lugar
  exclusivo, sigue incluido en un día público. La respuesta ya no dice *día público* en ese caso.
- **La cotización del vendedor no cambia**: ahí el precio se negocia y rige el mínimo de siempre.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.** **Ayuda**: el texto de los dos campos.

## La fecha y hora de la reserva, en su tarjeta (2026-11-25)

Lo pidió el cliente con una foto de la línea *🛒 Compró en Shopify* de una reserva en la página del día:
*"podrías mostrar en este lugar la fecha y hora de la reserva también"*. Ahora dice *🛒 Compró en Shopify ·
24 nov 2026 · 15:32* (o *✍ Anotó …* / *✍ Anotada a mano*, con su fecha y hora). Sale de la columna `Creada`,
que ya traía el instante en que Shopify creó el pedido o en que se anotó a mano: `cuandoSeReservo()`
(`lib/fechas.ts`, con pruebas) lo pasa a la hora de Chile. Una reserva sin ese dato (las importadas de antes) no
muestra nada. **Lecturas de Google**: ninguna. **Ningún permiso ni columna nueva.** Ninguna ayuda lo describe.

## Con boleta, lo que gana es líquido (2026-11-25)

Lo pidió el cliente con una foto de la tarjeta de Carmen Barros (sueldo fijo $550.000, *Pagarle
$466.125*): *"cuando se ingresa un sueldo, tiene que ser líquido… lo que recibe el trabajador… y de
ahí, si se aplica boleta, es líquido más retención… la Carmen tiene sueldo 550 líquido, entonces le
tiene que llegar líquido y las comisiones se quedan como están"*. Por ahora solo la **boleta de
honorarios**; la factura sigue con *IVA incluido / más IVA*.

- **Con boleta, `desgloseDocumento()` siempre trata el monto como líquido**: se le transfiere eso y
  la boleta va por más, con la retención del año (`brutoParaNeto()`). $550.000 → boleta $648.968,
  retención $98.968, transferencia $550.000. **La ficha de antes que decía *Retención incluida* se lee
  igual: con retención, líquido** (`incluido` ya no cuenta con boleta).
- **La única opción es *Con retención* o *Sin retención*** (`ComoSeDocumenta.sinRetencion`): sin
  retención, la boleta va por lo mismo que se le transfiere. En la ficha (`CamposDocumento`) dice
  qué monto queda en la boleta con un ejemplo, y la caja `CajaBoleta` lo muestra: bruto, retención y
  neto, o solo el monto si es sin retención.
- **Se guarda en la columna `Impuesto` de `Vendedores`**: con boleta, *Con retención* / *Sin
  retención*; con factura, *Incluido* / *Aparte*, como antes (`filaVendedor()`, `leerVendedoresDe()`).
  Sin columna ni pestaña nueva.
- **Las comisiones no cambian**: lo que cambia es lo que se le transfiere y lo que dice la boleta
  (*Pagarle*, el Informe, el link personal, la caja de la boleta). El equipo y los extras ya eran así.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** **Ayuda**: el `?` del Informe y los
  textos de la ficha. **Las fotos de la ayuda de Vendedores y del Informe se rehicieron el mismo día**
  (`ven-resumen`, `pag-vendedores`, `ger-vendedores`, `pag-informe`, `ger-informe`, `ope-informe`,
  `pag-pagar`, `ger-pagar`): la ficha ya no dice *retención incluida*.

## La rotación de las cotizaciones del sitio (2026-11-25)

Lo pidió el cliente: *"cuando caen estas cotizaciones desde el sistema… que asignas las ventas o las
cotizaciones rotativamente a los vendedores que se ponen la casilla check y ellos participan en esta
rotación"*.

- **Casilla *Participa en la rotación*** (*Cotizaciones del sitio*) en la ficha de cada vendedor
  (Vendedores), con su `?` (`vendRotacion`). Se guarda sola, como el resto del trato, con el permiso
  `pagar` (pagos, gerencia y administrador). Columna nueva al final de `Vendedores`: **`Rotación del
  sitio`** (*Sí* o en blanco). Un socio no participa.
- **A quién le toca** (`lib/rotacion.ts`, pura y con pruebas): participan las cuentas con la
  casilla, **activas y que pueden cotizar**, en orden de nombre. Cada cotización del sitio le toca
  **al que sigue** al de la última cotización con `Origen` *Sitio · …* —sin guardar un contador: la
  lista de cotizaciones es la única verdad—; al final de la lista vuelve al primero, y si la última
  fue de alguien que ya no participa, parte del primero. Quien se desmarca o se desactiva sale solo.
- **Sin nadie marcado, vale la cuenta de *Configuración → Las del sitio van a***, como antes
  (ahora es el respaldo), y sin ninguna, queda sin vendedor y la ven quienes asignan.
- **`PATCH /api/vendedores` acepta a cualquier cuenta activa que cotiza**, no solo al rol Vendedor:
  quien vende con otro rol (operaciones) aparece en la lista y puede tener su casilla.
- **Un cliente que cotiza otra vez vuelve con su vendedor** (lo pidió el cliente el mismo día: *"si un
  cliente cotiza dos veces, que caiga a un vendedor"*): `vendedorDelCliente()` mira las cotizaciones de
  esa ficha (la que ya tiene ese teléfono o correo) y usa la cuenta de la más nueva, si sigue activa y
  cotiza; una a nombre del administrador no cuenta. Sin cotización previa, el turno.
- **Qué no hace**: dos cotizaciones que llegan a la vez pueden caerle a la misma persona.
- **Lecturas de Google**: el `POST` de `/api/publico/cotizar` suma `Vendedores` a su tanda (una más
  por cotización que llega; el `GET` no cambia). **Ningún permiso cambió.** **Ayuda**: `vendRotacion` y
  el texto de *Las del sitio van a* en Configuración.

## El calendario de Cotizaciones también va al pasado (2026-11-24)

Lo pidió el cliente con una foto del marco de Reservas: *"aplícalo para
cotizaciones también"*.

- **El mismo marco** (`ElegirPeriodo`, *Lo que viene · Semana · Mes* con ◀ ▶)
  en el calendario de Cotizaciones, en la fila de *+ Cotizar*, donde en la
  Lista va *← Volver al calendario*. En el celular, a todo el ancho.
- **La cuenta es una sola para los dos calendarios**:
  `lib/periodoCalendario.ts` (`cambiarModo()`, `moverPeriodo()`,
  `rangoDelPeriodo()`, `tituloDelPeriodo()`, `lunesDelPeriodo()`), pura y con
  pruebas. El calendario de Reservas la usa desde el mismo PR: antes tenía su
  copia.
- *Lo que viene* es lo de siempre (desde esta semana, con *Ver 8 semanas
  más*). En *Semana* y *Mes*, **un día que ya pasó sale solo si tiene algo que
  se vea en su tarjeta** —lo mandado, una ganada o lo tuyo sin mandar—, y **no
  lleva *+ Cotizar este día***: se mira, no se cotiza. Si no hubo nada, dice
  *No hubo cotizaciones ese mes*.
- La ocupación se pide con las fechas del periodo (`/api/ocupacion?desde&hasta`).
  **No va en la dirección**: el calendario de Cotizaciones se abre en su
  ventana, sin página del día a la que ir y volver.
- **Lecturas de Google**: una tanda por cada cambio de periodo (la ocupación).
  **Ningún permiso cambió.** **Ayuda**: el `?` de Cotizaciones. **Ventanas**:
  la pantalla `cotizaciones-mes` entra en la prueba de espacio.

## El bloque *Equipo* de la página del día, reorganizado (2026-11-24)

Lo pidió el cliente con una foto de un día con once puestos: *"en esa vista
puedes aprovechar un montón de espacio reorganizando"*. Los puestos iban en una
columna angosta —nueve renglones—, apretados por los botones de la derecha, y
la fila de lo que costó el día quedaba con media pantalla vacía.

- **Arriba, *Equipo* y los puestos en tres columnas a todo el ancho** (en el
  computador; `columns-3`, un puesto no se parte entre dos columnas y sus
  nombres se doblan adentro).
- **Al pie, en una fila**: lo que costó el día (cuando ya se pasó lista), lo que
  falta (*Falta 1: Garzón*), ***Equipo y cuentas del día*** y la propina con
  su botón.
- **Medidas a 1280px**: un día con once puestos, de unos 9 renglones a **173px**;
  el sábado 7 del ejemplo (cuatro puestos y su costo), de 132 a **125px**. **Un
  día con pocos puestos y sin costo todavía crece** (de 90 a 125px): los
  botones van siempre al pie, en el mismo lugar. En el celular, el mismo orden
  apilado y 4px más.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describe dónde van los botones del bloque.

## Quién vino, también desde la página del día (2026-11-24)

Lo pidió el cliente con una foto de una reserva abierta en la página del día:
*"necesito poder marcar la asistencia en esta vista también, como encargado
de turno para arriba"*. El azulejo *Asistencia* solo se leía, y quién vino se
marcaba en la Recepción, que es de hoy.

- **✓ Vino y ✕ No vino, en la línea de cada reserva** (`BotonesAsistencia`
  en `DayView`): **cerrada o abierta** —lo pidió el cliente el mismo día:
  *"y también colapsado"*—, a la derecha de la línea en el computador y debajo
  del nombre en el celular. El marcado va relleno, en verde o en rojo, y
  apretarlo otra vez lo deja sin marcar. Son los colores y las palabras de la
  Recepción. El azulejo *Asistencia* de la reserva abierta solo lo lee: un
  solo lugar para marcar. La línea pasó a ser una caja con el botón que abre y
  los dos de la asistencia al lado (un botón no va dentro de otro).
- **Quién**: el permiso `asistencia` —encargado de turno, operaciones, pagos,
  la gerencia y el administrador, y la anfitriona—, **desde la hora de
  apertura del día**. Los demás ven la pastilla de siempre. **Ningún permiso
  cambió.**
- **La misma llamada de la Recepción** (`PATCH /api/reservas/<fila>` con
  `asistencia`), que ya hacía cumplir lo mismo: que el día haya llegado y
  abierto, y que la anfitriona solo marque hoy. *No vino* y *sin marcar*
  borran cuántos llegaron, como en la Recepción.
- **En un día cerrado es corregirlo** (regla *autoguardado*: se confirma a
  mano lo que corrige un día): se abre la lista con la línea
  *Reserva de Mónica Lillo: asistencia de vino a no vino*
  (`cambioDeAsistencia()` en `lib/correccion.ts`, con prueba), su casilla y
  *Guardar corrección*, y esa línea queda en la bitácora. Solo quien corrige
  (`corregir`): la anfitriona no ve los botones en un día cerrado.
- **Lo acordado y lo que pasó, lado a lado** (lo pidió el cliente el mismo
  día: *"al lado de la información que viene desde la cotización, agregar el
  mismo campo, pero para ingresar la realidad… el total de Fudo, pagó
  diferencia por transferencia, efectivo o tarjeta"*): en el computador, la
  reserva abierta lleva *Cómo ingresarla en Fudo* (`IngresoFudo`) a la
  izquierda y *La mesa* (`MesaReserva`: lo sumado, el valor final y el cobro
  de lo que falta) a la derecha. En el celular, una debajo de la otra. **La
  Recepción no cambia**: sus tarjetas van de a dos por fila y no hay ancho
  para dos columnas adentro.
- **Lecturas de Google**: ninguna más. **Ayuda**: el `?` de la página del día
  —decía que la asistencia *se marca en Turnos*, que no era cierto—.

## El calendario de Reservas va al pasado (2026-11-24)

Lo pidió el cliente: *"igual se tiene que poder revisar las reservas del
pasado. Entonces, tanto en vista calendario como en la vista de lista,
agrégame por favor flechas para moverse a semanas anteriores. O una buena
forma de hacerlo bajo nuestras reglas"*. El calendario partía siempre en hoy:
un sábado que ya pasó solo se veía escribiendo su dirección.

- **El marco del periodo** (`ElegirPeriodo`, la pieza de Cotizaciones →
  *Lista*, Estadísticas, Vendedores e Informe), en la fila de los filtros de
  origen: ***Lo que viene · Semana · Mes***.
  - *Lo que viene* es lo de siempre: desde hoy, los días de Configuración,
    con las dos primeras semanas completas y las demás en chico. Es la que
    abre.
  - *Semana* y *Mes* llevan ◀ ▶, hacia atrás y hacia adelante, sin tope, y se
    ven completos. *Semana* parte en la semana en curso (o en la primera del
    mes que se miraba); *Mes*, en el mes en curso (o en el de la semana).
- **Es la misma pantalla en el computador y en el celular** (la "vista de
  lista" del cliente es el celular, donde los días van uno debajo del otro):
  en el celular el marco ocupa el ancho.
- **Del pasado salen solo los días que se abrieron o que tuvieron reservas**
  (o algo cotizado): un sábado de la regla que nunca se abrió es ruido. Si no
  hubo ninguno, lo dice. El encabezado del mes cuenta los que se ven.
- **El periodo va en la dirección** (`/?ver=mes&en=2026-10`,
  `/?ver=semana&en=2026-11-02`) y en `sessionStorage`
  (`VOLVER_CALENDARIO`): ***← Calendario* de la página del día vuelve a la
  misma semana o mes**. Entrar por el menú abre *Lo que viene* y lo olvida.
- **Cambiar de periodo pide solo la ocupación** de esas fechas
  (`/api/ocupacion?desde=…&hasta=…`, que ya existía para Turnos y Extras): las
  reservas, las fechas y el equipo ya venían enteros. Con dos flechas
  seguidas vale la respuesta de la última. Mientras llega, las semanas se ven
  apagadas.
- *Agregar reserva* propone el primer día abierto desde hoy, nunca uno
  pasado, aunque se esté mirando octubre.
- **Lecturas de Google**: una tanda por cada cambio de periodo (la de
  `/api/ocupacion`, la misma de abrir la pantalla). **Ningún permiso
  cambió**: lo pasado lo ve quien ya veía el calendario. **Ayuda**: el `?`
  del calendario. **Ventanas**: la pantalla `calendario-mes` (octubre) entra
  en la prueba de espacio.

## Qué incluye cada producto, escrito en su ficha (2026-11-24)

Lo pidió el cliente: *"tengo que tener la posibilidad de agregar un producto y
tener un campo de descripción en cual puedo dejar el detalle de lo que incluye
este menú. Y si se rellena este campo, no se alimenta la descripción desde los
textos estándares… sino creo un menú especial… Si se rellena, corre el campo.
Si no se rellena, corre la descripción del menú estándar"*, y después: *"que
reemplace las dos partes pero mejor aún que sean dos campos, uno para el menú y
uno para bebestibles"*.

- **Dos campos en la ficha de cada producto** (*Productos*, `MenusEditor`):
  ***Qué incluye***, en todos, y ***Bebestibles***, en los de tipo Menú. Vacíos,
  muestran de ejemplo el texto del sitio que va a salir; cada uno con su `?`
  (`descripcionProducto`, `bebestiblesProducto`). Se guardan con *Guardar
  cambios*, como el resto de la ficha.
- **Cada campo reemplaza su parte** en la caja *Qué incluye* de la cotización
  y del contrato (`detalleDe()` en `lib/detalle.ts`, pura y con pruebas):
  - ***Qué incluye***: en un menú de adulto, reemplaza **el menú de la casa**
    (los cuatro tiempos, que van arriba): ese producto ya no lo lleva y muestra
    lo suyo. En otro producto, reemplaza su texto del sitio.
  - ***Bebestibles***: reemplazan los del sitio. Van con *Bebestibles:*
    adelante si no lo traen.
  - **En blanco, el texto del sitio de siempre.** Se puede cambiar solo una
    parte —los bebestibles, y que siga el menú de la casa—.
  - Un producto que el sitio no describe (un menú especial nuevo) lleva lo
    que se le escriba; sin nada, sigue sin detalle.
- **Un renglón por parte** (*Entrada: …*, *Postre: …*) se lee en dos columnas,
  como el texto del sitio (`partes()`).
- **Dos columnas nuevas al final de `Menús`: `Descripción` y `Bebestibles`**
  (`textoLargo()`: renglones limpios, hasta 1.500 letras). Una planilla vieja
  se lee igual.
- **Lo del producto es la propuesta; el texto queda fijo en cada cotización**
  (cambió el mismo día, lo pidió el cliente: *"que este texto solo
  corresponde a esta cotización. Y si uso el producto en otra cotización de
  nuevo, me puede mantener el texto propuesto, pero si lo cambio para esta
  cotización, lo guarda con el texto correspondiente a esta cotización"*, y
  *"lo tengo que poder cambiar dentro de la cotización"*). Ver la sección
  siguiente. La primera versión leía el catálogo al abrir la cotización, así
  que cambiar el producto cambiaba las cotizaciones ya mandadas: se fue.
- **Ningún permiso cambió**: lo escribe quien cambia el catálogo
  (`configurar`).
- **También en el `?` del cotizador del sitio, en español** (2026-11-25, lo
  preguntó el cliente con el karting): `promocionesParaElSitio()` manda
  `detalles` —por nombre, solo los productos con algo escrito, armado con
  `detalleDe()`— y `cotizador.js` lo usa antes que el texto escondido de la
  página. En inglés y portugués sigue el del sitio, porque lo escrito no se
  traduce. **Ninguna lectura más**: la ruta ya leía `Menús`. Ver `CLAUDE.md`
  de la raíz, "El `?` de cada producto".
- **Ayuda**: el `?` de Productos y los dos nuevos. **Ventanas**:
  `ficha-producto` mide 616px (era 495) y `ficha-producto-nuevo` 538 (era 417).

- **Al apretar adentro, el campo trae el texto del sitio para trabajar desde
  ahí** (2026-11-25, lo pidió el cliente con una foto de un producto nuevo:
  *"cuando uno aprieta adentro del campo descripción, debería quedar el texto
  por defecto editable para que puedo trabajar desde esta base"*). Al entrar a
  *Qué incluye* o *Bebestibles* en blanco, el campo se llena con el texto de
  siempre (`textoDeSiempre()`), el mismo que muestra de ejemplo; **al salir, si
  quedó igual, vuelve a blanco** (`propioOVacio()`), como el 📝 de la
  cotización: en blanco sigue al sitio y, en un menú de adulto, el menú de la
  casa sigue arriba, en común. Entrar y salir sin cambiar nada no enciende
  *Guardar cambios* (`ponerTexto()` compara con lo guardado). Un producto que el
  sitio no describe no trae nada que llenar. **Ninguna lectura, permiso ni
  columna.** **Ayuda**: `descripcionProducto`, `bebestiblesProducto` y el `?` de
  Productos. La ficha mide lo mismo: el campo sigue de 3 renglones.

### Y en cada cotización, su propio texto (2026-11-24)

- **Cada línea guarda su *Qué incluye* y sus *Bebestibles***: dos columnas
  nuevas al final de `Presupuesto Líneas`, `Descripción` y `Bebestibles`
  (`textoLargo()`). **Nacen con lo que propone el producto**
  (`textosDelProducto()`) en cada lugar donde nace una línea: agregarlo a mano
  (`lineaDeProducto()`), una promoción, el arriendo y el show que se agregan
  solos (`prepararLineas()`), el cotizador del sitio (`cotizarPromocion()`) y
  el importador. Desde ahí son de esa cotización: **cambiar el producto no
  toca las cotizaciones que ya lo tienen**, y una alternativa nueva copia las
  líneas con su texto.
- **En blanco, el texto del sitio de siempre** (`detalleDe()`), como antes.
  Las cotizaciones de antes de este cambio tienen las dos columnas en blanco:
  se ven igual que siempre.
- **Se cambia en la cotización**: en el paso Productos, cada línea trae
  ***📝*** —en el computador solo el ícono, de 36px: con *Qué incluye* escrito,
  la fila de un nombre largo como *A Brasas abiertas* se doblaba; en el
  celular, *📝 Qué incluye*, en el renglón de *Quitar*—. ***📝 ✎***, en
  dorado, si la línea ya no dice
  lo del producto (`igualAlProducto()`). Abre `TextoDeLinea`: *Qué incluye*
  y, en un menú, *Bebestibles*, con el texto que va a salir (lo de la línea, o
  el de siempre si va en blanco). Lo escrito pasa a la línea y **se guarda con
  la cotización** (autoguardado). Escrito igual al de siempre se guarda en
  blanco (`propioOVacio()`): así el menú de la casa sigue arriba, en común.
  ***↺ El texto del producto*** (o *de siempre*, si el producto no trae uno)
  vuelve a lo que propone el producto hoy. Lo que cobra otra empresa no lo
  trae: no va en el desglose. Mide 471px a 1280×650 (escena
  `v-texto-de-linea`).
- **La cotización y el contrato leen el texto de cada línea**
  (`desglose()` recibe las líneas): ya no leen `Menús`. Si la A y la B llevan
  el mismo producto con distinto texto, va en cada alternativa y no arriba.
- **En una ganada de un día cerrado**, la lista de lo que cambió dice
  *Lo Pirque: cambió qué incluye*, sin el texto (`cambiosDeLaCotizacion()`).
- **Lecturas de Google**: ninguna más; la cotización y el contrato leen una
  pestaña menos que en la primera versión. **Ningún permiso cambió**: lo
  cambia quien puede tocar esa cotización. **Ayuda**: el `?` de Cotizaciones,
  *Agregar productos*, el de Productos, *Qué incluye* del producto y uno
  nuevo, `textoDeLinea`.

## Traer los datos de producción a la prueba (2026-11-24)

Lo pidió el cliente: *"necesito una función para sincronizar la base de datos
de prueba con la base de datos de producción, que de vez en cuando tiene
sentido que la base de prueba se resincroniza con la base de datos de
producción para poder seguir probando a base de lo que hay hoy en día en la
realidad. Puede ser un botón más en configuración"*.

- **Dónde**: Configuración → Mantención → ***🔄 Traer los datos de
  producción a la prueba***, entre *Importar del CRM* y *Dejar la base en
  cero*. Solo el administrador (`mantencion`). **Se aprieta en una versión
  de prueba**: lee la planilla de producción y reemplaza con ella la de esa
  versión (*BBDD Prueba*). En producción la ventana dice que va en una
  versión de prueba y no lee nada.
- **La ventana** (`TraerProduccion`): *Desde* la planilla de producción
  (*solo se lee*) y *A* la de la prueba (*se reemplaza*), con su nombre en la
  pastilla `CualBase`; y ***Lo que se trae***, cada pestaña con sus filas en
  producción y las que la prueba tiene hoy —las que cambian, en ámbar—. Se
  confirma con ***Entiendo: lo de la prueba se reemplaza*** y ***🔄 Traer N
  filas de producción***. Al terminar, *↻ Recargar el panel*. Mide 567px a
  1280×650 (escena `v-traer-produccion`).
- **Qué se copia** (`lib/sincronizar.ts`, puro y con pruebas): las pestañas
  del panel, las mismas de *Dejar la base en cero* (`SE_VACIAN` y
  `SE_CONSERVAN`), **tal cual**: se leen sin formato y se escriben con `RAW`,
  así que un número sigue siendo número y una fecha escrita como texto sigue
  siendo texto. La prueba lee después lo mismo que lee producción.
  - **Las cuentas también**, en Lo Pirque: las cotizaciones y los vendedores
    se cruzan con ellas por nombre. **En la prueba se entra con la clave de
    producción**; una cuenta que solo existía en la prueba se pierde (el
    administrador de emergencia de Vercel sigue entrando). En otra empresa no
    se copian: la lista vive en la planilla de Lo Pirque.
  - **Se conserva la carpeta de comprobantes de la prueba**
    (`CONSERVA_DE_LA_PRUEBA`, la clave `drive_comprobantes` de `Config`):
    sin eso, una foto subida probando iría a la carpeta real. Si la prueba no
    tenía, queda la de producción.
  - **No se tocan** las pestañas de paso del importador, los comentarios ni
    una pestaña que el panel no conoce. Una que producción no tiene queda en
    la prueba con su encabezado y sin datos.
  - **La bitácora llega de producción** y la última línea es *Trajo los datos
    de producción*, con desde qué planilla y cuántas filas de cada pestaña.
- **Las tres guardas**, porque un error acá borraría lo real:
  1. **No en producción** (`bloqueoDe()`, con `VERCEL_ENV`), ni sin la
     variable, ni de una planilla a sí misma.
  2. **La planilla real solo se lee.** Su id llega por
     **`GOOGLE_SHEET_ID_PRODUCCION`**, una variable **solo de Preview**
     (`AYC_GOOGLE_SHEET_ID_PRODUCCION` para Asados y Corderos), que lee
     `empresa.ts` como `planillaProduccion`. Lo único que la recibe es
     `leerOtraPlanilla()` (`sheets.ts`), que solo pide `spreadsheets.get` y
     `values.batchGet`. Lo que se escribe va a `idPlanilla()`, como todo.
  3. **No se escribe en una planilla que se llama como la de producción**
     (`pareceProduccion()`: *produc* en el nombre, sin tildes): si alguien
     cruzara las variables en Vercel, se frena. Se mira en la vista previa y
     otra vez justo antes de escribir.
- **Cómo escribe** (`reemplazarPestanas()` en `sheets.ts`): crea las
  pestañas que faltan y agranda las que no tienen filas o columnas
  suficientes (una llamada), las vacía enteras (una) y escribe (una por cada
  4 MB, en pedazos de 2.000 filas: `enPedidos()`). **Vacía primero y escribe
  después**, al revés que `escribirBloque()`: es la copia de pruebas, y si se
  corta basta apretar de nuevo.
- **Lecturas de Google**: abrir la ventana, tres (la lista de pestañas de
  producción, sus pestañas juntas y las de la prueba juntas); traer, cinco y
  tres o cuatro escrituras. **Las dos planillas comparten la cuenta de
  servicio, y con ella el límite de 60 por minuto**: es un botón de vez en
  cuando, no de todos los días. En producción, ninguna.
- **Para encenderlo**: en Vercel → `landing-pirque` → Settings →
  Environment Variables, `GOOGLE_SHEET_ID_PRODUCCION` **solo en Preview**,
  con el id de la planilla real, y *Redeploy* de la versión de prueba. Ver
  `migracion-team/variables-vercel.md`.
- **Ningún permiso nuevo**: `mantencion`. **Ninguna columna ni pestaña
  nueva.** **Ayuda**: el `?` de Configuración, la caja *Lo que se trae*, la
  misión *La configuración* (su foto no cambia: muestra la parte de arriba) y
  lo que puede el administrador (`roles.ts`).
- **El panel de ejemplo** trae su *producción*: otra planilla falsa al lado
  (`BBDD Produccion (ejemplo)`), copia de la de ejemplo al arrancar
  (`capturas.sh`), con `GOOGLE_SHEET_ID_PRODUCCION=ejemplo-produccion`. La
  planilla falsa ahora escribe un bloque entero con `values.batchUpdate` y
  respeta `RAW`.
- **Probado en el panel de ejemplo**: con la prueba ensuciada —reservas
  borradas, el cupo en 999, otra carpeta de comprobantes, una fila de más en
  la caja y una pestaña propia—, la ventana muestra *Reservas 35 · 4* y *Caja
  chica 5 · 6* en ámbar; al traer, las pestañas del panel quedan iguales a
  producción, el cupo vuelve a 120, la carpeta de la prueba se conserva, la
  pestaña propia y las de importar no se tocan, y la bitácora termina con la
  línea nueva. Pagos recibe 403, y sin confirmar, 400.

## Un producto nuevo se guarda con su botón (2026-11-24)

Lo pidió el cliente: *"al crear un producto, sí tienes que aplicar la regla de
que tiene que guardarse con un botón, porque se me quedó abierto un producto
sin nombre, porque en verdad no lo he terminado de utilizar, pero queda ahí
dando vuelta"*. En *Productos* nada se guardaba solo —los cambios esperan
*Guardar cambios*, que guarda toda la lista—, pero un producto agregado no
tenía un guardado propio: sin nombre quedaba en la lista como *Sin nombre*
hasta recargar, y el servidor lo descartaba sin decir nada.

- **Un producto nuevo es un borrador** (`MenusEditor`): en su línea dice
  ***nuevo · sin guardar***, y al pie de la tarjeta trae ***Guardar
  producto*** —apagado hasta que tenga nombre— y ***Cancelar***, con la frase
  de lo que pasa (*Se agrega al catálogo al guardarlo*).
- **Sin nombre no se queda**: cerrarlo, o abrir otra tarjeta, lo descarta;
  *+ Agregar producto* abre el que ya está vacío en vez de apilar otro; y
  *Guardar cambios* no guarda una lista con uno sin nombre: lo abre y lo
  dice.
- **Un solo botón de guardar a la vista** (lo marcó el cliente el mismo día:
  *"se ve un botón guardar en el pop-up y el botón abajo de guardar"*): con
  una tarjeta abierta, solo el suyo —*Guardar cambios*, o *Guardar producto*
  en uno nuevo—; el de abajo, con todas cerradas.
- **Otra empresa nueva, sin salir del producto** (lo pidió el cliente el mismo
  día: *"se agrega una empresa nueva, pero termina en otra página… que el
  usuario pueda entrar en una nueva empresa que cobra y al final termina en
  su pop correcto"*): en *Lo cobra → Otra empresa…*, ***+ Empresa nueva…***
  abre una ventanita (`EmpresaNueva`) con sus datos y **un solo botón**,
  *Guardar empresa*. Al guardar, la empresa queda en *🤝 Otras empresas*
  (`POST /api/otras-empresas`: agrega una, y si ya había una con ese nombre la
  elige sin duplicarla) y **elegida en ese producto**; se sigue en el mismo
  producto, que se guarda con su botón. Antes, *+ Agregar en 🤝 Otras
  empresas* mandaba a la otra pestaña y se perdía el producto. Mide 427px
  (escena `v-empresa-nueva`).
- Lo demás de Productos no cambia: activar *Se puede cotizar* en uno que ya
  existe sigue esperando *Guardar cambios*.
- **Ningún permiso, columna ni lectura nueva.** **Ayuda**: el `?` de
  Productos. **Ventanas**: `ficha-producto-nuevo` (417px).

## *🤝 Otras empresas*: el karting, el taller de queso, un transfer (2026-11-24)

Lo pidió el cliente: *"tal vez hasta se puede tener que ingresar la otra
cuenta, la otra empresa y poder elegirla, porque el karting va a quedar ahí al
lado… con sus datos y con etcétera, para mostrarlo bien en la cotización o en
el contrato también, que es igual que el taller de queso"*. Contestó lo que se
le preguntó: *"no paga comisión, sí va en una línea del contrato"*.

- **La lista** (`lib/otrasEmpresas.ts`, pestaña nueva **`Otras empresas`**:
  `Nombre`, `RUT`, `Contacto`, `Teléfono`, `Correo`, `Qué hace`, `Activa`),
  en ***Productos → 🤝 Otras empresas*** (`OtrasEmpresasEditor`): una tarjeta
  por empresa, con sus campos en dos columnas en el computador. Se guarda con
  su botón —el nombre lo usan otros— y la cambia quien cambia el catálogo
  (`configurar`). Ruta `/api/otras-empresas`.
- **El nombre es la identidad**, como en todo el panel: el producto y la línea
  de la cotización guardan el nombre escrito (`Lo cobra`). **Cambiarlo lo
  arrastra** (`DONDE.empresa` en `lib/renombrar.ts`: `Menús` y `Presupuesto
  Líneas`), y la tarjeta lo dice antes de guardar. Lo que no arrastra: la
  marca *🤝 Ya lo coordiné* de una cotización, que queda con el nombre de
  antes y vuelve a pedir coordinar.
- **Los nombres que un producto ya usa y no están en la lista** (el *Karting
  Pirque* escrito a mano antes de la lista) salen arriba, con *+ Agregar*
  (`sinFicha()`).
- **En el producto**, *Lo cobra*: ***Nosotros*** (el directo) u ***Otra
  empresa…***, que abre la lista con buscador (`BuscarEnLista`), con *+
  Agregar en 🤝 Otras empresas* al pie. Una apagada ya no se ofrece.
- **En la cotización que ve el cliente** (`TablaCotizacion`): bajo lo que
  cobra cada empresa, su RUT, contacto, teléfono y correo. La página lee la
  lista solo si la cotización trae algo de otra empresa.
- **En el contrato**, la cláusula ***Servicios de otras empresas***, después
  de la forma de pago (así la Tercera y la Cuarta, que se citan, no cambian
  de número): *"no forman parte del Servicio ni del Precio Total: los presta y
  los cobra directamente la empresa que se indica, a quien el Cliente se los
  paga. Brasas de Lo Pirque coordina con ella su realización el día del
  Evento"*, y un renglón por empresa con lo suyo, su RUT y cuánto
  (`puntosDelContrato()`). **Dice solo los hechos**: quién responde por qué
  es del negocio y de su abogado.
- **No paga comisión** (lo decidió el cliente): ya era así, porque sus líneas
  no entran en el total (`cuentasDe()`), que es la base de la comisión. Una
  prueba lo fija.
- **Coordinar**: en la ventana de cotizar, al lado de *🤝 Ya lo coordiné*,
  ***💬 Escribirle*** abre WhatsApp con el teléfono de la empresa y un mensaje
  con el día, la gente y lo pedido (`mensajeParaCoordinar()`). Sin teléfono,
  no sale.
- **Lecturas de Google**: `/api/otras-empresas` una tanda (Productos la pide
  aparte, para el buscador); `/api/presupuestos` la suma a la tanda del `GET`
  (ninguna lectura más); la cotización y el contrato la leen solo si hace
  falta. **Ningún permiso nuevo.** *Dejar la base en cero* la **conserva**.
- **Ayuda**: el `?` de Productos, `loCobra` y uno nuevo, `otrasEmpresas`.
- **El panel de ejemplo**: *Karting Pirque*, con datos inventados.
- **Ventanas**: `ficha-otra-empresa`; la pantalla `productos-empresas` entra
  en la prueba de espacio.
- **Probado en el panel de ejemplo**: la tarjeta, elegir quién cobra el
  karting, *💬 Escribirle* en la cotización de Ignacia Rojas, sus datos en el
  documento (también en el celular) y la cláusula *QUINTO* en el contrato.
  Renombrar *Karting Pirque* arrastra 1 producto y 1 línea; el vendedor
  recibe 403.

## *🎁 Promoción…*: el vendedor aplica una promoción en su cotización (2026-11-24)

Lo pidió el cliente: *"el vendedor manualmente también tiene que poder elegir
las promociones. Y con toda la posibilidad de editarlo dentro de la
cotización según las reglas que permite la configuración. Pero sí
configurable"*, y decidió: *"sí, que valga el descuento de la promoción"*.

- **Dónde**: en el paso Productos, al lado de *Descuento sobre el total*,
  ***🎁 Promoción…*** (*🎁 Aplicar promoción…* en el celular). Abre
  `AplicarPromocion`: las promociones activas de *Productos → 🎁 Promociones*
  como botones (son pocas y fijas), con desde cuántas personas, su descuento
  con sus tramos y su arriendo; si ofrece varios menús, *¿Qué menú?*. Antes
  de aplicar dice qué pasa: *Tradiciones (70) pasa a A Brasas abiertas. Lo
  demás se queda. Con 80 personas, −20% sobre el total.* Mide 510px a
  1280×650 (escena `v-aplicar-promocion`).
- **Qué hace** (`aplicarALineas()` en `lib/promociones.ts`, puro y con
  pruebas): **el menú elegido reemplaza a los otros menús de adulto**, en su
  lugar y con su gente —una promoción es un paquete con su menú—; el de niños
  entra en 0 si no estaba; se suma lo que incluye siempre; **lo demás se
  queda** (los niños, los extras, el arriendo), y nada se repite. Lo que *se
  puede sumar* no entra solo. Pone su descuento sobre el total. Después todo
  se edita como siempre.
- **Aplicada, una pastilla** al lado de los botones de descuento: *🎁 Gran
  Premio de Fin de Año −20%*, con su `?` (`promoEnCotizacion`), *Usar −N%* si
  el descuento ya no es el de la promoción (cambiaron los invitados) y
  *Quitar*. Quitarla deja los productos; si el descuento pasa el tope de
  siempre, vuelve a cero.
- **Su descuento vale aunque pase el tope del vendedor** (`conTopes()` en
  `/api/presupuestos`, con `beneficioDePromocion()`): sube el tope de esa
  cotización como una condición aprobada, y no cuenta como condición
  especial. Es el del tramo que alcanza el grupo (los invitados). Su botón
  aparece entre los de descuento aunque no sea uno de Configuración (el 11%
  de fin de año). **Si se quita o deja de regir, el descuento vuelve a
  pasar por el tope** —también por la API—.
- **Su arriendo**: si la promoción dice *Sin arriendo de lunes a viernes* o
  *Sin arriendo* (`perdonaArriendo()`), el arriendo mínimo no se agrega ni se
  exige: en la ventana, al guardar y al ganar (`/convertir`), con la misma
  función.
- **Bajo su mínimo de personas no rige** (`rigePromocion()`): ni su
  descuento ni su arriendo. Se puede aplicar igual —el grupo puede crecer—, y
  la pastilla dice *pide desde 22: no rige*.
- **Columna nueva al final de `Presupuestos`: `Promoción`** (su ID). La
  escribe el `PATCH` de `/api/presupuestos`: una activa, o la que ya tenía
  aunque se haya apagado (lo acordado no cambia solo). Una alternativa nueva
  la hereda. **Las cotizaciones que llegan del sitio** nacen con su promoción
  puesta (`cotizacionDelSitio()`), así que el vendedor las sigue editando con
  su descuento. Bitácora: *Aplicó una promoción* / *Quitó la promoción*.
- **Lecturas de Google**: `Promociones` se suma a la tanda del `GET` y del
  `PATCH` de `/api/presupuestos` (ninguna lectura más); `/convertir` la lee
  solo si la cotización tiene una. **Ningún permiso cambió.**
- **El panel de ejemplo**: el Gran Premio con un tramo del 20% desde 60
  personas, sobre el tope de 15%: Andrés Pino, con 80, lo lleva.
- **Probado en el panel de ejemplo**, como vendedor: en Andrés Pino, el Gran
  Premio con A Brasas abiertas deja *A Brasas abiertas 70, Niños 10, Show* y
  el 20%; pedir 25% por la API queda en 20; quitarla dejando el 20% queda en
  15; una promoción apagada responde 404. En el celular, *Fin de año* deja el
  11% marcado.

### *Fuera del local* y la cabecera de cotizar en dos filas (2026-11-24)

Lo pidió el cliente al ver la ficha de promociones ordenada: *"así tal cual
deberías agregar actividades fuera del local, y cuando se crea un producto que
cobra otra empresa, aparece en este fuera del local. Puede ser también un
transfer… Y lo mismo para la cotización de un vendedor"*. Y de la cabecera:
*"tal vez los pasos tienen que llegar en una fila y ahí comprometer un poco la
eficiencia del espacio y poner las alternativas en una segunda fila abajo… y
quizás un botón grande de las notas"*.

- **🚐 Fuera del local**: en la ficha de una promoción, los extras que cobra
  otra empresa (`Lo cobra`) van en su sección, aparte de *➕ Extras*. En el
  paso Productos de cotizar, en su grupo a la derecha de *Extras y arriendo*,
  cada botón con la empresa debajo. Un producto nuevo con *Lo cobra* cae ahí
  solo.
- **La cabecera de cotizar**: los cinco pasos en una fila; debajo, las
  alternativas y **🗒 Notas** como un botón grande a la derecha. En el
  celular, como antes.
- **Los pasos 3, 4 y 5 ya no caben en 1280×650**: miden 698, 665 y 681px
  (anotados en `NO_CABEN` con este porqué). El cliente lo aceptó al pedirlo.
- Fotos de la ayuda rehechas: `ven-cotizar`, `ven-envio`, `pag-cobros` y
  `ger-cobros`.

## Vende quien cotiza, tenga el rol que tenga (2026-11-24)

Lo pidió el cliente: *"en vendedores, Cristóbal Cornejo no aparece aún que él
tenga cotizaciones. Sé que él tiene el rol de encargado de operaciones, pero él
vende también. Entonces, si alguien con otro rol, pero igual vende dentro del
sistema, tiene que aparecer en vendedores también, porque para él también
corren comisiones… y tiene que hacer su link personal"*.

- **Una sola regla, `cuentasQueVenden()`** (`lib/vendedores.ts`, con
  pruebas): el rol Vendedor (activo, o desactivado con ficha) y **cualquier
  otra cuenta con una cotización a su nombre** (`Creado por`, por nombre o
  usuario, sin tildes) **o con su ficha de vendedor**. **El administrador,
  solo con ficha**: es la cuenta general, y lo importado del CRM puede haber
  quedado a su nombre.
- **Se usa en los cuatro lugares que antes miraban solo el rol**: la lista de
  *Vendedores*, la sección de vendedores del *Informe*, crear su link
  personal (`/api/vendedores/link`) y congelar la comisión
  (`congelarComision()`). Si cada uno filtrara a su manera, saldría en uno y no
  en el otro.
- **Su trato parte en 0%** (la ficha de partida): se le escribe en su tarjeta.
  **Sin ficha, la comisión no se congela**: congelarla dejaría en $0 una venta
  pagada antes de escribirle el trato. Hasta que tenga ficha, se calcula al
  leer. Vale para todos, también para un vendedor sin fila.
- **Su link personal** es el del vendedor (`Socio.tsx`): su trato, lo que ganó
  y su boleta. Sigue la regla de siempre: vale mientras su cuenta esté activa.
- **Lecturas de Google**: el link suma `Presupuestos` a su tanda (una sola).
  Las demás ya lo leían. **Ningún permiso cambió.** **Ayuda**: el `?` de
  Vendedores.
- **Probado en el panel de ejemplo**: Marcela Díaz (operaciones) crea una
  cotización y aparece en *Vendedores* con su rol; pagos le crea el link y su
  página abre con su trato.

## Qué incluye cada producto, en la cotización (2026-11-24)

Lo pidió el cliente: *"que se desglose el detalle del producto en la
cotización, que incluye qué servicio, qué significa barra abierta… tienes la
información en el sitio público respecto a cada producto, así extráelo desde
allá… el menú es el mismo, entonces esto puedes dejarlo arriba como un
desglose general… y luego especificas abajo el producto cotizado en
alternativa A o alternativa B. ¿Qué cambia?… Y eso para todos los links"*. Se
le mostró como maqueta y quedó sin hacer hasta que lo marcó con la foto de una
cotización de producción: *"la cotización aún se ve igual"*.

- **En la cotización que ve el cliente** (`/presupuesto/<token>`: es la misma
  del link, del WhatsApp, del correo y del PDF), una caja ***Qué incluye***
  entre los datos del evento y los precios: **el menú de la casa** en cuatro
  tiempos —si algún menú de adulto lo lleva— y **cada producto que está en
  todas las alternativas**, con su texto. En cada alternativa, ***Lo que cambia
  en la B***: solo lo que la distingue. Con una sola, todo va arriba.
- **Los textos salen del sitio, tal cual** (`experiencias.html`,
  `eventos.html`, `dossier.html`), en `DETALLE_DEL_SITIO` de **`lib/detalle.ts`**
  (puro, con pruebas). **No se inventa nada**: un producto que el sitio no
  describe —el arriendo, un extra nuevo— va sin detalle. **Si cambia el texto
  en el sitio, se cambia también ahí.** Desde el mismo día, **cada producto
  puede llevar su propio texto** en *Productos* (*Qué incluye* y
  *Bebestibles*), que reemplaza al del sitio: ver "Qué incluye cada producto,
  escrito en su ficha". Sommelier lleva la lista entera del
  bar abierto: en el sitio dice *"misma libertad que Brasas"*, y una
  cotización puede no traer Brasas.
- **Un nombre que no calza exacto, calza igual** (`textoDelSitio()`): en
  producción el producto es *Desayuno* y en el sitio *Desayuno de campo*. La
  misma regla del importador (`productoParecido()`): un nombre dentro del otro,
  con dos palabras de diferencia a lo más, sin *sin* ni *no*, y solo si gana uno.
- **Lo que cobra otra empresa no entra** en el desglose: ya va aparte, con su
  detalle, bajo el total.
- **De paso, la tabla de precios cabe entera en un teléfono**
  (`TablaCotizacion`, también en el contrato): se desplazaba de lado dentro de
  su caja y se leía cortada (*SUBTOTAL NET*, *$2.882.35*). Bajo 640px, *Cant.*,
  la letra a 13px, 6px entre columnas y el total a 16px. Cabe desde 360px. El
  computador y el PDF, igual.
- **También en el contrato** (`/contrato/<token>`, lo pidió el cliente el
  mismo día: *"que en el contrato también aparece… el desglose"*), bajo la
  tabla de la cláusula del precio, con lo contratado. Es la misma pieza,
  **`QueIncluye`** (`components/QueIncluye.tsx`), en los dos documentos.
- **Lecturas de Google**: ninguna más. **Ningún permiso ni columna nueva.**
  **Ayuda**: el `?` de Cotizaciones.
- **Probado en el panel de ejemplo**: Constructora Maipo (una alternativa) con
  el menú de la casa, A Brasas abiertas y el show arriba, y el karting aparte;
  Andrés Pino con una B de Sommelier: arriba el menú de la casa, Niños y el
  show, y en cada alternativa su menú y sus bebestibles. A 393 y 360px la
  tabla no se sale.

## Los links personales abren en el mes, con su boleta (2026-11-24)

Lo pidió el cliente: *"en el link personal, tanto de los trabajadores como de
los vendedores, quiero que por defecto se muestra el mes y con el valor de la
boleta del mes. Y ahí por elección se puede bajar a semanal"*. Hasta ese día
el link del trabajador y del colaborador abría en la semana pasada (la que se
paga el lunes), y el mes se elegía con unas pastillas al pie; el del socio y
el vendedor ya era por mes, sin semanas.

- **Los tres links** —trabajador, colaborador de las actividades extras y
  vendedor o socio— **abren en el mes en curso** (`periodoDelLink()` en
  `lib/equipo.ts`) y la caja de la boleta dice la del mes.
- **La misma pieza en los tres** (`mi/[token]/Periodo.tsx`): un marco dorado
  con **📅 Mes · Semana** arriba y ◀ el mes o la semana ▶ debajo, sin tope.
  Es la idea de `ElegirPeriodo` del panel, **hecha con enlaces**: estas
  páginas son de servidor y no llevan JavaScript. El periodo viaja en la
  dirección: `?p=2026-10` un mes, `?p=2026-11-02` la semana que parte ese
  lunes; el mes en curso es la dirección limpia, la que se manda.
- **El elegido va con tinte y borde dorado**, no relleno: el relleno de la
  página es la pestaña *Lo que gané*.
- **Al pasar de un mes a *Semana*** se va a la semana de ese mes que más
  importa (`semanaParaElMes()`): la pasada si toca ese mes —la que se paga—,
  si no la en curso, y en un mes pasado su última semana. **De una semana a
  *Mes***, al mes de su lunes (`mesDeLaSemana()`).
- **En semana**, todo lo de antes sigue: *Tus semanas* con su etiqueta
  (*En curso*, *Semana pasada*…), y la boleta de la semana con *¿Boleteas por
  mes?*. **En mes**, la caja de la boleta trae *¿Boleteas por semana? Ver por
  semana →*. Se fueron las pastillas *O mira un mes entero*.
- **El socio y el vendedor** ganaron las semanas: el resumen, *Evento por
  evento* y la boleta siguen al periodo elegido.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.** **Ayuda**:
  el `?` del link en Equipo y en Extras, y el de Vendedores.
- **Probado en el panel de ejemplo**, en el celular: los tres abren en
  *Noviembre 2026* con *Tu boleta de noviembre 2026*; *Semana* lleva a
  `?p=2026-11-02`, *Mes* vuelve a la dirección limpia y ◀ a `?p=2026-10`.
  `revisarPlayStation()` sin hallazgos.

## Turnos: lo que cuesta el equipo de cada día (2026-11-24)

Lo pidió el cliente: *"agregar en la ficha de equipo, en turnos, agregar
también el monto total del costo de sueldos del equipo, como lo tienes en
reservas"*. La tarjeta del día en Reservas ya decía cuánto cuesta el equipo
(arriba a la derecha); en Turnos solo salía cuánta gente había.

- **En cada día del calendario de Turnos**, al lado de *👥 8 en el equipo*,
  una segunda pastilla dorada con el monto (*$268.000*): la misma forma que
  el costo de las actividades en Extras (dos pastillas, gente y plata).
- **Arriba de la ventana del día**, al lado de *Hay 34 personas reservadas*,
  la misma pastilla, que se mueve mientras se arma el día.
- **Es el mismo número de Reservas** (`costoPlanificado()`): la jornada, las
  horas extra y los ajustes; cuenta a quien todavía no se marcó y deja afuera
  a quien no vino. **Sin la propina**, que no es sueldo.
- **Quién lo ve**: quien ve Turnos. No es un dato nuevo para nadie: son los
  montos de cada turno, que el encargado ya escribe y ya ve en la ventana del
  día (*"cuánto costó el equipo de un día es algo que conviene que todos
  tengan claro"*, 2026-11-05).
- **En el computador** las dos pastillas no caben en una fila de la celda
  (264px): el monto va debajo, en todas las celdas con equipo por igual.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** **Ayuda**: el
  `?` de Turnos. Las ventanas del equipo miden lo mismo (614 y 853px).

## El link personal del vendedor (2026-11-24)

Lo pidió el cliente: *"necesito también que tengan copiar link personal con
su resumen, muy parecido al de los trabajadores, pero enfocado a los datos de
venta y condiciones personales en el trato de comisiones… y que también
después ya me muestra qué valor tengo que poner a la boleta para cobrar mi
comisión"*. Hasta ese día el link (`/mi/<token>`) era solo de los socios
comerciales: el vendedor veía lo suyo entrando al panel.

- **🔗 Copiar link también en la tarjeta de un vendedor** (`ResumenVendedor`),
  con *Renovar* y *Quitar*, igual que el socio. Permiso `links` (el
  administrador, pagos y la gerencia): muestra plata y trato. **Ninguno
  nuevo.** Un vendedor sin fila en `Vendedores` la gana con su trato de
  partida al darle el link (`/api/vendedores/link`).
- **La página es la del socio** (`mi/[token]/Socio.tsx`), con lo del
  vendedor:
  - ***Tu trato***, renglón por renglón (`tratoEnLineas()`): la comisión por
    etapas y sobre qué base, el bono, el monto por evento, **el sueldo fijo**,
    **cuánto cobra con un socio** y **con qué documento se le paga** (boleta
    con la retención incluida o encima; factura con o sin IVA).
  - *Lo que ganaste* suma el sueldo fijo a fin de mes, como el informe.
  - **La caja de la boleta** (`CajaBoleta`) dice el **bruto que se escribe en
    la boleta del SII**, la retención y el neto que recibe, con el sueldo fijo
    adentro (`montosDeVendedor()` con `finesDeMesEntre()`). Las mismas cuentas
    del informe y de `/vendedores`: en el ejemplo, Jorge en noviembre,
    $538.739 bruto y $456.581 neto.
  - *Lo que viene*, *Evento por evento* y *Lo que te pagamos*, como el socio.
- **El token del vendedor se guarda**: `filaVendedor()` lo escribía en blanco
  para un vendedor. `fichaPorToken()` encuentra a los dos tipos.
- **Un vendedor se desactiva en su cuenta** (*Cuentas*), no en la ficha: el
  link pide que la cuenta siga activa, y si no, dice lo mismo que un link
  inventado.
- **Lecturas de Google**: la página del link lee `Usuarios` en la misma tanda
  de las cotizaciones (solo para un vendedor). Ninguna más en las pantallas.
- **Ayuda**: el `?` de Vendedores.
- **Probado en el panel de ejemplo**: pagos crea el link de Jorge (el
  encargado recibe 403), la página muestra su trato, $538.739 con el sueldo
  fijo y la boleta, en el celular y el computador; `revisarPlayStation()` sin
  hallazgos. La tarjeta del vendedor con la fila del link mide 570px.

## Cambiar un nombre arrastra lo guardado: personas, puestos y colaboradores (2026-11-24)

Lo encontró el cliente dos veces el mismo día: *"cambié jefe de turno a
encargado de turno / caja y luego ya no aparece en el turno… se tiene que
poder cambiar el nombre independiente… avísame si hay complicaciones
respecto a cómo guardas datos en cada turno"*, y *"en equipo sale correcto
con Christopher Acevedo pero en los turnos me aparece como Christipher
Acevedo"*.

**La causa, que es de cómo se guarda**: un turno guarda **el nombre escrito**
de la persona y del puesto, no un número de ficha. Lo mismo los días de un
colaborador, los pagos, las boletas y los ajustes sueltos. Cambiar un nombre
cambiaba solo la ficha o la lista de puestos, y lo guardado seguía con el de
antes: el puesto nuevo salía vacío con *Falta 1*, la persona quedaba en un
recuadro aparte con el nombre viejo al final de la ventana del día, su link
personal y el informe no la juntaban, y en el buscador volvía a salir libre
—se la podía agregar dos veces el mismo día—.

**Qué hace ahora** (`lib/renombrar.ts`, puro y con pruebas):

- **Cambiar un nombre reescribe las celdas que dicen el de antes**, en todas
  las pestañas donde vive (`DONDE`), en **una lectura y una escritura**
  (`renombrarEnPlanilla()` en `datos.ts`, `escribirCeldas()` en `sheets.ts`,
  que manda solo esas celdas con `values.batchUpdate`: lo que otro escribió
  en el resto de la fila no se pisa).

  | Se cambia | Arrastra |
  |---|---|
  | Una persona (`PATCH /api/equipo/trabajador`) | sus turnos, ajustes sueltos, pagos y boletas |
  | Un colaborador (`PATCH /api/extras/colaborador`) | sus días, pagos y boletas |
  | Un puesto (la ventana de puestos, `PUT /api/equipo`) | sus turnos y el puesto habitual de las fichas |

- **Calza sin mayúsculas ni tildes**, como el resto del panel. Varios puestos
  a la vez se aplican juntos: *A → B* y *B → C* dejan lo de A en B y lo de B
  en C. Un nombre que pasa a ser el de otro puesto **junta** sus turnos.
- **Los puestos llevan `antes`**: cada fila de la ventana viaja con el nombre
  con que se cargó, y el servidor compara (`renombresDeLista()`). Antes de
  guardar, la ventana dice *Al guardar, Jefe de turno pasa a llamarse
  Encargado de turno / caja, con sus 14 turnos y las fichas…*.
- **La confirmación de una persona lo dice** (*Sus 8 turnos pasan al nombre
  nuevo, con sus pagos, boletas y ajustes*) y el aviso de después dice cuánto
  pasó. La bitácora: *Renombró un puesto · Jefe de turno → … · pasaron 14
  turnos y 3 fichas*.
- **Un día cerrado también se reescribe**: es el nombre, no la plata. Queda en
  la bitácora.

**Lo que ya quedó suelto se reengancha** (`ReengancharSuelto`, una pieza
para Equipo y Extras, y `POST /api/equipo/renombrar`): un nombre corregido
**directo en la planilla** —el panel no puede saber que fue un cambio— o uno
cambiado antes de este arreglo.

- **En Equipo**, el aviso *Hay turnos con un nombre que no está en la lista*
  —antes, una lista de nombres y la instrucción de corregir la planilla a
  mano— trae cada uno con cuántos turnos y **Es…** (una persona: el
  buscador, `BuscarEnLista`) o **Pasar a…** (un puesto: un botón por puesto).
  La ventana dice qué pasa antes de *Pasar a Christopher Acevedo*. **En
  Extras**, lo mismo con los colaboradores. Lo dan `sueltos()` y el campo
  `sueltos` de `GET /api/equipo` (de lo que ya leía).
- **Lo suelto tiene que estar suelto y el destino en la lista**: si el nombre
  de antes es de otra ficha, responde 409 —juntar dos fichas no se hace por
  acá—. Permisos: `equipo` para una persona, `extras` para un colaborador,
  `puestos` para un puesto (el mismo que lo cambia). **Ninguno nuevo.**
- **Si la persona ya estaba con su ficha un mismo día**, ese día queda dos
  veces: la ventana lo dice con el día y un link (`repetidosDespues()`). No
  se borra solo: cada fila puede traer su asistencia o un ajuste.
- **En la ventana del día**, un puesto que no está en la lista dice *No está
  en la lista de puestos: pásalo en Equipo* (`LineaDePlan.suelto`).

**Por qué no un número de ficha en cada fila**: el nombre ya es la identidad
en todo el panel y en la planilla que el cliente lee; cambiarlo es migrar
cinco pestañas y que la planilla deje de leerse sola. Arrastrar el nombre
cuesta una lectura y una escritura, y solo al renombrar. **La complicación
que queda**: si alguien corrige un nombre **en la planilla**, lo guardado no
se entera; para eso está *Es…*. Conviene cambiar los nombres desde el panel.

- **Lecturas de Google**: ninguna más en las pantallas. Renombrar o
  reenganchar, una tanda (las pestañas de `DONDE`) y una escritura.
- **Ayuda**: el `?` de Equipo y el de Extras, y uno nuevo, `nombreSuelto`.
- **Ventanas**: `v-reenganchar` (273px a 1280×650). **El panel de ejemplo**
  trae un turno de octubre de *Matias Peres* (suelto): en octubre no sale en
  las fotos de la ayuda.
- **Probado en el panel de ejemplo**: *Barra → Encargado de turno / caja*
  arrastra 9 turnos y una ficha, y en la ventana del sábado Catalina Vergara
  queda en el puesto nuevo sin *Falta 1*; *Rosa Espinoza → Rosa Espinosa*,
  8 turnos y 2 pagos; con turnos de *Diego Moralez* y un puesto *Jefe de
  turno* puestos a mano en la planilla, *Es…* y *Pasar a…* los reenganchan y
  avisan el sábado 14, donde quedó dos veces. Por la API: lo que no está
  suelto responde 409, un destino que no existe 404, el vendedor y el
  encargado (con un puesto) 403.

## Las promociones del sitio, su cotizador y lo que cobra otra empresa (2026-11-23)

Lo pidió el cliente: *"en cada página de promociones debe haber un cotizador,
según las reglas del sitio público elegante, simple… el Gran Premio se debe
poder incluir el karting… se cobra por la otra empresa porque el karting es de
otra… combate de parrillero… tiene fijo el [A Brasas] abiertas como menú…
aplicar las mismas reglas condicionales que se aplican para la cotización de
un vendedor… a qué vendedor se asignan estas cotizaciones… configurable…
Y yo en el sistema necesito en productos una subcategoría promociones"*.
Decidió tres cosas (*Total en vivo*, *Aparte del total*, *Enviada de
inmediato*) y sumó tres más mientras se armaba: el aviso al vendedor al entrar,
elegir si una promoción muestra el cotizador, y un link por promoción para las
campañas. **El cotizador en `promociones.html` va en el mismo PR** (ver
`CLAUDE.md` de la raíz, "El cotizador de promociones"): una versión de prueba
del sitio llama al panel de producción con `prueba: true`, y mientras no haya
promociones conectadas en producción la página queda como antes.
**De paso, en el paso 3 de cotizar** los botones para agregar productos van a
40px y 13px en el computador, y *+ Otra línea* va en la cabecera de *En la
cotización*: con el karting y la clase de parrilla, la fila de los extras se
doblaba y la ventana medía 654px; ahora 612.

### *Productos → 🎁 Promociones* (`lib/promociones.ts`, `PromocionesEditor`)

- **Una promoción es una receta de productos del catálogo**: el menú (uno queda
  fijo; con varios el cliente elige), el de niños, lo que incluye siempre, lo
  que se puede sumar, desde cuántas personas, **su descuento sobre el total**
  (la condición especial) y el arriendo (*Como siempre*, *Sin arriendo de lunes
  a viernes* —la de fin de año— o *Sin arriendo*). El precio sale de los
  productos: **un solo lugar donde se edita**.
- **Se conecta a un bloque de `promociones.html`** (`EN_EL_SITIO`: fin de año,
  Combate, Gran Premio, Día de Campo, IA a las Brasas, Directorio). Cada bloque
  tiene una sola; los que ya tienen otra salen con 🔒. Los textos y las fotos
  del bloque siguen en la página, en sus tres idiomas: **un bloque nuevo es un
  PR del sitio** y su clave se agrega a `EN_EL_SITIO`.
- ***Cotizador y link***: si el bloque muestra el cotizador (con *No*, queda
  como antes, solo WhatsApp) y **el link de campaña**
  (`promociones.html#gran-premio`, `linkDeCampana()`), con *Copiar*, *EN* y
  *PT*: abre la página con esa promoción elegida, para Instagram.
- ***☑ Mostrar en el sitio*** (2026-11-24, lo pidió el cliente: *"en
  producción solo se muestran si yo doy un chequeo… si tengo el link con el
  hashtag, lo puedo ver igual"*, en modo estricto), en la fila *En el sitio*,
  a la derecha, con su `?` (`promoMostrar`). Marcada, la promoción sale en la
  lista de `promociones.html`; sin marcar, solo con su link. **Un bloque sin
  promoción, o con la suya apagada, no sale.** Columna nueva al final de
  `Promociones`: **`Mostrar en el sitio`**; **en blanco es sí** (las de antes
  siguen saliendo) y una promoción nueva nace sin marcar. Una pantalla de
  antes que no manda el dato, al guardar la deja marcada.
  `bloquesDelSitio()` arma lo que lee el sitio, y va en
  `/api/publico/promociones` como `bloques` (ninguna lectura más). La
  cabecera de la tarjeta dice ***👁 en el sitio*** o ***🔗 solo con el
  link***; *cotizador: falta un precio* ya no dice *no sale*, que ahora es
  otra cosa. La ficha sigue en 620px.
- ***🔗 Copiar link* en la tarjeta cerrada** (lo pidió el cliente el mismo
  día: *"que puedo copiar el link del sitio público en promociones"*): al lado
  de la línea que abre la tarjeta, en cada promoción conectada y encendida.
  Copia el del español; *EN* y *PT* siguen adentro.
- Cerrada dice a qué bloque va, desde cuántas personas y **desde cuánto por
  persona** (+ IVA, con el menú más barato y el descuento: lo mismo que dirá el
  sitio). Una conectada que no puede cotizar —un producto sin precio de
  cotización— dice *no sale* y su bloque se queda con WhatsApp.
- **Se guarda con su botón**, no sola: cambia lo que ve el sitio, como la
  Configuración. Lo ve y lo cambia quien tiene `configurar`.
- **Pestaña nueva `Promociones`**: `ID`, `Nombre`, `En el sitio`, `Activa`,
  `Menús`, `Menú de niños`, `Incluye`, `Se puede sumar` (los tres con `|`),
  `Mínimo de personas`, `Descuento`, `Arriendo`, `Cotizador` y, desde el
  2026-11-24, `Más tramos`. Se crea sola con
  su encabezado; *Dejar la base en cero* la **conserva** (es configuración).
- La tarjeta abierta del Gran Premio mide 641px a 1280×650 (escena
  `ficha-promocion`): los botones van a 36px en el computador y *Cotizador y
  link* comparte fila.

### La ficha, ordenada: menús, extras y condición (2026-11-24)

Lo marcó el cliente con una foto de la ficha abierta: *"en promociones falta
todo orden según reglas gráficas y lógicas… aparecen productos doblados en
menú de niños… necesitamos poder agregar otro tramo de condición o otros
tramos de condición con un más… para el show tiene que contar la misma regla
de la configuración"*.

- **Tres secciones con su marco** (`Seccion`, más fino que el de la
  tarjeta): **🍽 Menús** y **🏷 Condición** a la izquierda y **➕ Extras** a la
  derecha en el computador; una debajo de otra en el celular. Adentro, los
  nombres en su columna de 7rem (`FilaSeccion`), para que los botones no se
  doblen en tres renglones en media tarjeta.
- **Cada menú sale una vez**: *Adultos* trae solo los de adulto y *Niños* solo
  los de niños (`esMenuDeNinos()`: *Niños*, *Pequeños*…). Antes las dos filas
  tenían la misma lista.
- **Varios menús de niños a la vez** (lo pidió el cliente el mismo día:
  *"menú niños y menú pequeños a la vez, como en los otros menús de
  adultos"*): `Promocion.ninos` pasó a ser una lista, en la misma columna
  `Menú de niños` separada con `|` (una fila de antes se lee como lista de
  uno). **En el sitio**, el cotizador dibuja un contador por cada menú de
  niños —con su nombre si son varios, *Niños* si es uno— y manda la cuenta de
  cada uno (`ninos=2,1`); `cotizarPromocion()` pone cada menú con su gente y
  todos suman a las personas. **Un número solo, como lo manda el sitio de
  antes, va al primero**: un `cotizador.js` viejo en caché sigue
  funcionando. En la cotización del vendedor, *🎁 Promoción…* suma cada uno
  en 0.
- **Cada extra sale una vez**, con su estado: ***No · Incluido · Se suma***.
  Antes *Incluye siempre* y *Se puede sumar* eran dos filas con los mismos
  productos. El servidor también lo cuida: lo incluido no queda además para
  sumar (`limpiarPromocion()`).
- **El show no dice un precio**: dice *regla de Configuración*, con su `?`
  (`promoShow`). Ya se cotizaba así —`prepararLineas()` lo deja sin costo en
  un día público y desde N personas, y con su mínimo bajo eso—; el *$400.000
  fijo* que mostraba el botón confundía.
- **La condición en tramos**: el primero es desde cuántas personas sale la
  promoción y su descuento (`Mínimo de personas` y `Descuento`, como antes);
  **+ Otro tramo**, en la línea del título, suma uno con un descuento mayor
  desde más gente, hasta cinco, cada uno con su ✕. **Rige el tramo más alto
  que alcance el grupo** (`descuentoPara()`, en `cotizarPromocion()`): con 10%
  desde 22 y 15% desde 50, 60 personas llevan el 15%. Los tramos de más van en
  la columna nueva **`Más tramos`** de `Promociones` (`50:15 | 80:20`); una
  fila de antes se lee con uno solo. La cabecera de la tarjeta dice *−10% a
  −15%*. El sitio no cambia: recibe el descuento que corresponde al cotizar.
- **Apagar, Quitar y Guardar van en la fila del nombre**, a la derecha: solos
  al pie dejaban una fila casi vacía.
- **Medidas** (`ficha-promocion`, 1280×650): 578px (era 641); con dos tramos,
  627. Desde que el Gran Premio del ejemplo trae un tramo (para *🎁
  Promoción…*), la escena mide 620.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.** **Ayuda**:
  `promoMenu`, `promoSuma`, `promoCondicion` y uno nuevo, `promoShow`.
- **Los tramos y los extras se ven en el sitio** (2026-11-25, lo pidió el
  cliente): `promocionesParaElSitio()` manda `tramos` —el primero y los de
  *Más tramos*, solo con descuento— y `promociones.html` los muestra como
  *Descuento por grupo*; *Se puede sumar* del bloque sale de `suma`. Ver
  `CLAUDE.md` de la raíz, "El cotizador de promociones". Ninguna lectura más.

- **Una línea fina entre *Adultos* y *Niños*** (2026-11-25, lo pidió el
  cliente con una foto: *"aquí ayuda con una mini separación entre adultos y
  niños"*): `FilaSeccion` con `separada`, la misma línea que separa los
  renglones de *Extras*. Sin otro marco. La ficha sigue cabiendo: 629px a
  1280×650.
- **El link en su fila; el cotizador, en su marco** (2026-11-25, lo pidió el
  cliente: *"cotizador y link tienen que separarse. El cotizador es el cuadro
  donde se configura menús, extras, condición, fuera del local, la
  anticipación… en un marco y en un campo bien visible, que aquí estoy dentro
  de un configurador de la cotización"*). Arriba, lo de la página: *Nombre*,
  *En el sitio* y *Link* (con *Copiar · EN · PT*). Debajo, un marco de grupo
  dorado (`marcoGrupo('oro')`, `TITULO_GRUPO`) **🧮 Cotizador**, con
  *⏳ Anticipación* y *En el sitio: Sí / No, solo WhatsApp* en su fila de título,
  y adentro Menús, Condición, Extras y Fuera del local. La anticipación subió a
  esa fila porque es de una línea y, como sección suelta, quedaba corrida
  respecto de los tramos (`revisarAlineacion()`). La ayuda se partió en
  `promoCotizador` (qué es el marco y el Sí/No) y `promoLink` (nueva).
  **No cabe en 1280×650**: 677px (era 629), anotado en `NO_CABEN`. Recuperarlo
  pediría juntar el link con otra fila, que es lo que el cliente pidió separar.

### Se cotiza con las reglas del vendedor (`cotizarPromocion()`)

La misma función para lo que ve el cliente y lo que se guarda: las líneas pasan
por `prepararLineas()` con **el show** (incluido en un día público, con su
mínimo en uno privado con poca gente) y **el arriendo mínimo** del día
(`arriendoDelDia()`), salvo que la promoción lo perdone. No cotiza hoy ni
antes, un día arrendado en exclusiva a otro, bajo el mínimo de personas ni con
un producto sin precio; dice por qué con **un código** (`minimo`, `fecha`,
`tomado`, `menu`, `sinPrecio`), que el sitio traduce. No pregunta *¿exclusivo?*:
eso lo conversa el vendedor.

**Con cuántos días de anticipación** (2026-11-24, lo pidió el cliente:
*"para ciertas actividades extras como taller de queso, karting… estos no se
pueden gestionar y organizar sin tiempo… necesito… un campo que me permite
definir cuántos días de anticipación tiene que tener la cotización con esta
promoción"*, y *"eso cuenta también si cotiza un vendedor una
promoción"*):

- **En la ficha de la promoción**, la sección ***⏳ Anticipación***, con el
  campo al lado del título (*21 días antes del evento, como mínimo*), en la
  columna de los extras: ahí sobra alto, y la ficha del Gran Premio sigue en
  620px. En Condición pasaba a 658 y no cabía. Columna nueva al final de
  `Promociones`: **`Días de anticipación`**; en blanco o 0, sin plazo.
- **`faltaAnticipacion()`** (`lib/promociones.ts`, con pruebas): los días que
  pide si el evento es antes de hoy + esos días; si alcanza, no pide plazo o
  no hay día exacto, 0.
- **En el sitio** no se cotiza dentro del plazo: `cotizarPromocion()`
  responde `{ codigo: 'anticipacion', dias }`, y `/api/publico/promociones`
  manda `anticipacion` para que el calendario no ofrezca un día antes.
- **El vendedor no la aplica, ni le mueve el día, dentro del plazo**: en
  *🎁 Promoción…* esa opción va apagada, punteada, con *⚠ El evento es antes
  de 21 días: no se puede aplicar*, y el `PATCH` de `/api/presupuestos`
  responde 409 si llega igual (al aplicarla o al cambiar el día con ella
  puesta). **La gerencia, pagos y el administrador sí** (`showBajoMinimo`,
  como los otros plazos), con un aviso en la ventana.
- **Se mira al aplicarla, no después**: una promoción bien aplicada no deja de
  valer porque pasen los días, y ganar no lo vuelve a mirar.
- **Ninguna lectura más, ningún permiso nuevo.** **Ayuda**: uno nuevo,
  `promoAnticipacion`, y `promoEnCotizacion`. **El panel de ejemplo**: el
  Día de Campo pide 21 días, así que para Andrés Pino (el 28) no alcanza.

**Lo que se suma va para cuántos lo pidió el cliente** (2026-11-24, lo pidió
el cliente: *"de los 22 que quieren menú, solo 15 quieren andar en
go-kart"*): el sitio manda `cuantos`, en el orden de `suma`
(`Eleccion.cuantos`); 0 o sin el dato —un `cotizador.js` de antes—, para
todo el grupo, y nunca más que el grupo. Va aparte de `suma` para que un
panel de antes lo ignore y cobre para todos, en vez de no reconocer el
extra.
Lo *Incluido* sigue yendo para todos. La línea de la cotización que llega
trae esa cantidad, y lo aparte que vuelve al sitio dice *15 × Karting*. En
la cotización del vendedor no cambia nada: la cantidad de una línea ya se
escribe. **Ninguna lectura más, ningún permiso ni columna.** **Ayuda**:
`promoSuma`.

### El lugar exclusivo en el cotizador (2026-11-25)

Lo pidió el cliente: *"en el cotizador debe haber la posibilidad también de
tener el botón quiero el lugar exclusivo. Y desde ahí calcule el precio de
arriendo del recinto… que en el cotizador usa el valor estándar, no con el
descuento aplicado… si quiere reservar un sábado, tiene que ver el precio
arriendo estándar. Y después se puede quizás negociar como el vendedor que
hace seguimiento"*. Hasta ese día el cotizador **no preguntaba ¿exclusivo?**
(lo conversaba el vendedor) y un sábado abierto no llevaba arriendo.

- **`Eleccion.exclusivo`** (`lib/promociones.ts`): si el cliente lo marca,
  `cotizarPromocion()` suma el producto de tipo Arriendo del catálogo
  (`arriendoDe()`) **a su precio de cotización**, una vez, sin descuento. Es el
  precio estándar, no el mínimo del tramo: `arriendoDelDia()` corre igual, con
  `exclusivo` en verdad, y solo sube la línea si el estándar quedara bajo el
  mínimo. En un día privado, si lo pidió, también paga el estándar.
- **El descuento de la promoción va línea por línea** cuando hay lugar
  exclusivo (`descuentoEnLineas`): el menú, lo que incluye y lo que se suma
  llevan el descuento; **el arriendo, el show y lo que cobra otra empresa no**.
  Sobre el total, el arriendo lo habría alcanzado. Las cuentas que ve el
  sitio siguen siendo *Neto · Descuento · IVA · Total*: el neto de la lista,
  lo que baja y lo que queda (`neto + iva === total`). **Sin lugar
  exclusivo, todo igual que antes** (descuento sobre el total).
- **Si la promoción perdona el arriendo ese día** (`perdonaArriendo()`), el
  lugar exclusivo va incluido: no se agrega línea y la respuesta trae
  `exclusivoGratis`. Si Configuración no arrienda ese día en exclusiva
  (`fechasSinExclusivo`), responde `sinExclusivo`; sin un Arriendo con precio
  en el catálogo (o en UF), `sinPrecio`.
- **Lo que llega al vendedor**: `cotizacionDelSitio()` deja la cotización con
  *¿Exclusivo?* en *Sí*, el descuento de sus líneas (el descuento sobre el
  total en 0) y una nota. Después el vendedor negocia el arriendo con el
  descuento de línea de siempre, o con *🎁 Promoción…*.
- **En la ventana de cotizar**: con el descuento ya en las líneas, la
  pastilla *🎁 nombre −N%* **no ofrece *Usar −N%*** (lo pondría dos veces), y
  *Quitar* también quita el descuento de esas líneas.
- **Lo que ve el sitio** (`/api/publico/promociones`): `arriendo` (el
  producto, con su precio y si va + IVA) y `arriendoIncluido` (la promoción
  *Sin arriendo*). **Un `cotizador.js` de antes ignora los dos campos nuevos, y
  un panel de antes no los manda: la casilla no sale.** `/api/publico/cotizar`
  lee `exclusivo` y devuelve `exclusivo` y `exclusivoGratis`; los netos de las
  líneas salen **de lista** (el descuento es una fila aparte).
- **Lecturas de Google**: ninguna más. **Ningún permiso ni columna nueva.**
  **Ayuda**: `promoArriendo` y `promoEnCotizacion`.
- **El precio de lunes a viernes, en Configuración** (2026-11-25, lo pidió el
  cliente: *"sí agrega número en configuración"*): *Configuración → Extras y
  arriendo → Eventos exclusivos → **Arriendo de lunes a viernes*** (`arriendoSemana`,
  clave `arriendo_semana`). El sitio anuncia $2.500.000 los fines de semana y
  $1.500.000 de lunes a viernes: el producto Arriendo del catálogo tiene el
  primero, y este número, el segundo. Va en los mismos términos del producto
  (+ IVA o IVA incluido). **En 0, el del catálogo todos los días.** La cuenta es
  `precioArriendoEstandar()` (`lib/promociones.ts`): la misma para lo que se
  cotiza y para lo que el sitio muestra, que lo recibe como `arriendoSemana` en
  `/api/publico/promociones` y cambia la etiqueta de la casilla según el día
  elegido. Un `cotizador.js` de antes ignora el campo. **Lecturas de Google**:
  `/api/publico/promociones` suma `Config` a su tanda (una más cada 5 minutos).
- **Probado**: `npm run prueba` (el sábado con y sin lugar exclusivo, el
  descuento solo sobre el menú, el martes con la promoción que perdona el
  arriendo, el día sin exclusivo, la cotización que se guarda con el mismo total
  del sitio) y el cotizador real contra el panel de ejemplo, en español, inglés
  y portugués, a 1262×573 y a 393px.

### Lo que cobra otra empresa (`Menu.loCobra`)### Lo que cobra otra empresa (`Menu.loCobra`)

- **En el catálogo**, un extra lleva *Lo cobra otra empresa* (columna nueva
  `Lo cobra` en `Menús`): el karting, el taller de queso. Solo un extra: un
  menú, el arriendo o el show son nuestros.
- **Sus líneas van aparte del total** (`cuentasDe()` las deja fuera): no entran
  en nuestra boleta o factura, el anticipo, la comisión, la reserva, la caja de
  Fudo ni el simulador. `prepararLineas()` les pone quién cobra desde el
  catálogo, y queda en la línea (columna nueva `Lo cobra` en `Presupuesto
  Líneas`). Lo decidió el cliente entre eso y sumarlo como el show.
- **Se muestra con su detalle**: en la ventana de cotizar, la pastilla *lo
  cobra Karting Pirque · aparte* y bajo el total *Aparte, lo cobra … $X* y *el
  día completo, con lo de otras empresas*; en la cotización y el contrato, el
  recuadro *Aparte: lo cobra otra empresa* con cantidad, precio y quién
  (`TablaCotizacion`).
- **El seguimiento** (lo pidió el cliente: *"tengo que organizar este karting,
  tengo que organizar el taller de queso"*): mientras no esté coordinado, la
  vendedora ve ***🤝 N por coordinar con otra empresa*** en *Tus pendientes*
  (cotizaciones vivas o ganadas con el evento por venir), y bajo el total de la
  cotización marca ***🤝 Ya lo coordiné*** —con *Deshacer*—. Columna nueva
  `Otras empresas coordinadas` en `Presupuestos` (*empresa · quién · cuándo*),
  la escribe solo `/api/presupuestos/coordinada`; queda en la bitácora.

### Las cotizaciones que llegan del sitio

- **`/api/publico/promociones`** (las conectadas, para dibujar el cotizador) y
  **`/api/publico/cotizar`**: `GET` cotiza sin escribir, `POST` manda. Las dos
  van en `PUBLICAS` del middleware, con CORS abierto como `/api/publico/fechas`,
  y **los `GET` se guardan 5 minutos en la red de Vercel** (`s-maxage`): cada
  visita no lee la planilla.
- **Al mandar**: la ficha del cliente —la que ya tiene ese teléfono o correo, o
  una nueva a nombre de la cuenta (`fichaDelContacto()`)— y la cotización
  **enviada** (lo decidió el cliente: ya vio el total; corre la vigencia y cuenta
  como gente posible), con el descuento de la promoción, el próximo contacto
  **hoy** y **`Origen` = *Sitio · Gran Premio de Fin de Año*** (columna nueva).
  Bitácora: *Llegó una cotización del sitio*.
- **A nombre de quién**: *Configuración → Cotizaciones → Las del sitio van a*
  (`vendedorSitio`, clave `cotizaciones_sitio_vendedor`), con el buscador de
  las cuentas que cotizan. Sin nadie, o si esa cuenta se desactivó, queda sin
  vendedor y la ven quienes asignan (`asignarVendedor`).
- **Lo que la protege**, porque es pública y escribe: un campo trampa (`web`)
  que una persona no ve —si llega lleno, se responde como si nada—, el
  teléfono obligatorio y **un tope de 3 por cliente al día**
  (`TOPE_SITIO_DIA`). **Una versión de prueba del sitio manda `prueba: true`**:
  se calcula todo y no se escribe.
- **La ventana que avisa** (`AvisoCotizacionesSitio`, lo pidió el cliente:
  *"al vendedor hay que avisar con un popup cuando se mete la próxima vez al
  panel"*): al entrar a la portada o a Cotizaciones, *🌐 Te llegó una
  cotización del sitio*, con el cliente, la promoción, el día, la gente y el
  total. ***✓ Entendido*** las marca vistas (columna nueva `Aviso del sitio
  visto`, *quién · cuándo*, `/api/presupuestos/sitio-visto`); *Abrir →* marca
  esa y la abre; *Después* la cierra y sale de nuevo la próxima vez. La ve su
  vendedor; las sin vendedor, quien asigna. Sale de lo que esas pantallas ya
  leen: ninguna lectura más. Mide 266px (escena `v-aviso-sitio`, como Daniela).

### Lo de siempre

- **Lecturas de Google**: `/api/promociones` una tanda; `/api/config` sumó
  `Usuarios` a su tanda (las cuentas para elegir): sigue en una. Las públicas,
  una tanda por pregunta distinta cada 5 minutos; mandar, una tanda y sus
  escrituras. `/api/ocupacion` y `/api/presupuestos`, ninguna más.
- **Ningún permiso nuevo.** Las promociones van con `configurar`; marcar visto
  y coordinado, con `presupuestos` y la cotización tiene que ser suya (o sin
  vendedor, para quien asigna).
- **Columnas nuevas**, todas al final: `Lo cobra` (`Menús` y `Presupuesto
  Líneas`), `Origen`, `Aviso del sitio visto` y `Otras empresas coordinadas`
  (`Presupuestos`). **Pestaña nueva** `Promociones`. **Clave nueva** de `Config`.
- **Ayuda**: el `?` de Productos, `loCobra`, `promoEnElSitio`,
  `promoCotizador`, `promoMenu`, `promoSuma`, `promoCondicion`, `promoArriendo`,
  y *Las del sitio van a* en Configuración.
- **El panel de ejemplo**: el karting (de *Karting Pirque*) y la clase de
  parrilla en el catálogo, cinco promociones (una apagada), las del sitio van a
  Daniela —sesión nueva `vendedora`— y una cotización del sitio de Constructora
  Maipo con el karting, todavía sin ver.
- **Probado en el panel de ejemplo**: el sábado 14 (público) el Gran Premio
  lleva el show incluido y el karting aparte; un martes, el show con su precio;
  con 5 personas responde *minimo 22*; mandar crea la ficha y la cotización
  enviada, la prueba y el campo trampa no escriben, la misma persona reutiliza
  su ficha y el cuarto envío del día responde 429. Daniela ve la ventana al
  entrar y Jorge no; *🤝 Ya lo coordiné* la saca de *por coordinar*.

## Filtrar por de dónde viene la reserva (2026-11-23)

Lo pidió el cliente: *"poder filtrar también por dónde viene la reserva…
cotización, Shopify o manual"*. Eligió las dos pantallas.

- **La misma pieza en las dos** (`QUE_RESERVAS` y `origenDeReserva()` en
  `lib/estadisticas.ts`): *🛒 Shopify · ✍ A mano · 🤝 Cotización*. Una reserva
  es de cotización si su cotización la tiene como `ID Reserva`; si no, de
  Shopify si su id es un número, y si no, a mano.
- **Estadísticas**: *Todo · Visitas · Eventos* pasó a *Todo · 🛒 Shopify · ✍ A
  mano · 🤝 Cotización* (`enTipo()`: Shopify son sus dos modalidades). *Visitas*
  juntaba Shopify y a mano. **Ahora va siempre en la fila de arriba**, junto a
  *Volver*: al lado del marco del periodo, los cuatro botones le quitaban tanto
  ancho que el marco se partía en tres renglones (lo marcó `revisarEspacio()`).
  Así el marco queda en una fila.
- **La página del día**: los tres, al lado de *Mías* y del filtro del pago, y
  se suman a ellos. **Como *Mías*, se aprietan para filtrar y otra vez para
  soltar** —un segundo *Todas* al lado del de pago confundía—, con cuántas hay
  de cada una; el que no tiene ninguna va apagado. *Exportar CSV* baja lo que
  se ve. Ir a una reserva desde un aviso suelta también este filtro.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** **Ayuda**: el `?`
  de Estadísticas y el de la página del día.

### También en el calendario de Reservas (2026-11-24)

Lo pidió el cliente: *"en reservas, en la vista de calendario, poder filtrar
por Shopify, a mano y cotizados"*.

- **Los mismos tres botones**, debajo de *Agregar reserva*, con cuántas
  reservas hay de cada origen en los días que se ven. Se aprietan para filtrar y otra vez para soltar.
- **Con el filtro, cada tarjeta cuenta solo esas reservas** (`soloDeEsas()` en
  `lib/ocupacion.ts`): la gente, la barra, *pagadas / abonadas / sin pagar* y
  lo que falta cobrar. **Lo del día se queda como es** —el cupo, lo que queda,
  el sobrecupo, el estado y su color—, porque el día lo comparten todas: un
  día lleno sigue en rojo aunque con *A mano* muestre 2 personas. **Lo
  cotizado sin ganar** (la pastilla rosada) se ve solo con *🤝 Cotización*.
- **La cuenta es la misma de siempre**: salió de `ocupacionDe()` a
  `genteDelDia()`, que usan las dos; una prueba fija que cuentan lo mismo.
- **Al abrir un día con el filtro puesto, el día abre con él** (`?de=mano`,
  que lee la página del día al llegar).
- **Los filtros van en su propio renglón**, justo encima de las semanas que
  filtran, y en el computador **el rango (*19 días, hasta…*) y *Al día* a su
  derecha**; arriba quedan las acciones (*Agregar reserva*, *Agregar fecha*,
  *Estadísticas*). En la fila de los botones no cabían todos, y *Al día*
  quedaba suelto. Son dos bloques, uno por renglón: así los mide bien
  `revisarEspacio()`, que compara un elemento con el que le sigue.
- **Se calcula en la pantalla**, con las reservas que el calendario ya cargaba:
  **ninguna lectura de Google más**. La línea de cada semana (sus avisos) sigue
  mirando el día entero. **Ningún permiso cambió.**
- **Ayuda**: el `?` del calendario y el de la página del día; la foto
  `ven-calendario` se rehízo (en el celular, los botones salen arriba).

## El cobro en la mesa y la caja chica (2026-11-23)

Lo pidió el cliente, por la encargada de turno: *"al cerrar la reserva, pone
el monto total de Fudo. Ahí hay que agregar también monto en efectivo y ese
efectivo tiene que entrar a la caja chica que la encargada de turno la
administra… entregar este dinero a Cristóbal, al encargado de operaciones. Él
lo recoge y él lo lleva al banco o decide si se hacen compras… ellos necesitan
este registro también dentro de sus roles"*. Y del cobro: *"él me hizo una
transferencia con el resto y paga… si tiene el comprobante de transferencia. O
si el cliente pagó en efectivo… o también si pagó la diferencia con tarjeta. Y
ahí solo una opción de tarjeta"*. Aprobó la propuesta (*"sí, con el resto de
las recomendaciones"*) y dio el dato de partida: **la caja tiene hoy $7.000**.

### Cobrar la mesa (`lib/cobroLocal.ts`)

- **Con el valor final anotado**, la mesa (`MesaReserva`, en la Recepción y la
  página del día) dice ***Ya pagado*** —todo si está pagada, lo abonado si está
  abonada, nada si está por pagar (`yaPagado()`)— y ***Falta por cobrar***: el
  valor final menos eso (`faltaPorCobrar()`). Sin valor final, contra el monto
  de la reserva.
- **Un toque elige el medio con todo lo que falta**: 💵 Efectivo, 🏦
  Transferencia o 💳 Tarjeta (una sola tarjeta, lo pidió el cliente). Si pagó
  con dos, *+ 💳 Tarjeta* (o el que falte) agrega el otro con el resto, y los
  montos se corrigen a mano. **Una transferencia pide la foto del comprobante**,
  que va a la carpeta de comprobantes de Drive (`Cobros en el local AAAA-MM`).
- ***✓ Pagó todo · $26.000*** solo se enciende si la suma da justo lo que
  falta: lo que sobra es propina y va en la propina del día (`limpiarCobro()`,
  también en el servidor).
- **Qué hace** (`POST /api/reservas/[fila]/cobro`, permiso `caja`, desde la
  hora de apertura del día):
  - **A mano o de Shopify**: la reserva queda *Pagada* en el panel. **A
    Shopify no se le cambia nada**: allá el pedido sigue *por pagar*, y la
    sincronización ya no la devuelve a *por pagar* mientras tenga su cobro
    (`estadoConCobroLocal()` en `guardarPedido()`; una devolución o una
    anulación de allá sí mandan).
  - **De una cotización**: el saldo entra **como cobros de su cotización**, uno
    por medio (*Saldo*, con su medio, nota *Cobrado en la mesa* y el
    comprobante en la transferencia). De ahí sale el estado de la reserva y se
    congela la comisión del vendedor, como con cualquier cobro.
  - **El efectivo entra a la caja chica** en el mismo acto (un movimiento
    *Cobro*).
  - **Le llega a pagos** como un pago anotado (`Pago anotado`, la bandeja de
    siempre): `pagoPorRevisar()` ahora incluye una de Shopify cobrada en la
    mesa, y la firma del pago (`firmaPago()`) suma el cobro al final —las
    firmas de antes siguen calzando—. **El aviso dice lo cobrado en la mesa,
    no el total de la reserva**: *Tomás Herrera cobró en la mesa a Martín
    Araya · $18.000*, con los medios debajo, y su detalle dice contra qué
    revisarlo (la caja, el banco, el cierre del POS). Los de una cotización, en
    sus cobros. Si cobra pagos, queda revisado.
- **Cobrada, se lee** *✓ Pagó todo en el local* con los medios, el comprobante
  y quién la cobró. **El valor final queda fijo** (el servidor responde 409):
  para cambiarlo, *Deshacer* primero.
- ***Deshacer*** (`DELETE`) vuelve el pago a como estaba —lo guarda la marca
  `Cobro cerrado`, *"… · antes pending/"*—, borra los cobros de la cotización y
  saca el efectivo de la caja. **Revisado, solo lo deshace pagos.**
- **Un día cerrado se corrige**: cobra quien tiene `corregir` (también el
  encargado de turno), y la bitácora dice *en un día cerrado*. En pantalla, la
  mesa de un día cerrado no se edita, como antes.
- **Tres columnas nuevas al final de `Reservas`**: `Cobrado en el local`
  (*"Efectivo 20000|Tarjeta 6000"*), `Comprobante del cobro` (el id en Drive) y
  `Cobro cerrado` (quién, cuándo y cómo estaba antes). Shopify no las toca
  (`camposDeShopify()`).
- **La anfitriona no cobra** y no recibe el pago en la Recepción: solo quien
  tiene `caja`.
- **En la página del día**, *Las mesas* suma el ***Efectivo del día*** (lo que
  entró a la caja, y la transferencia y la tarjeta en su nota), y *mesa por
  mesa* dice cómo pagó cada una.
- **Para que la ficha de la Recepción quepa en 1280×650** (637px con dos
  medios y una caja de Fudo de dos menús): mientras se elige cómo pagó, la mesa
  esconde *Agregar a la mesa*, *Cambiar el valor final* y *Nadie agregado*, y no
  hay una pregunta encima de los medios (ya lo dice *Falta por cobrar*). En el celular, el nombre del medio cede ancho y el
  `$` se esconde: el monto es lo que se escribe.

### La caja chica (`lib/caja.ts`, pantalla `/caja`)

**Una sola caja**, pestaña nueva `Caja chica`, un movimiento por fila: `ID`,
`Fecha`, `Cuándo`, `Tipo`, `Monto` (siempre positivo), `Detalle`, `Quién`,
`Para`, `Recibido`, `Comprobante`, `Reserva`, `Revisado`.

| Tipo | Lo anota | Qué hace |
|---|---|---|
| 🏁 Saldo inicial | quien lleva la caja, una vez | con cuánto parte (**hoy, $7.000**: se anota al estrenarla) |
| 💵 Cobro | solo, al cobrar una mesa en efectivo | entra a la caja |
| 🧾 Gasto | quien lleva la caja, con la foto de la boleta y en qué | sale de la caja |
| 📤 Entrega | quien lleva la caja, a alguien que recibe | sale de la caja y queda **por recibir** |
| 🏦 Depósito · 🛒 Compra | quien recibió, con la foto del comprobante o la boleta | sale de lo que tiene en la mano |

- **Arriba, lo que hay** (`saldosDeCaja()`): *En la caja*, *Por recibir* y *En
  manos de* cada persona que recibió (lo recibido menos lo depositado o
  comprado). No se puede gastar ni entregar más de lo que hay, ni depositar más
  de lo que se tiene.
- **Entregar** muestra **un botón por cada persona que puede recibir la
  plata** —el encargado de operaciones, la gerencia y pagos—, con su nombre y
  su rol, y deja elegido al encargado de operaciones (el habitual:
  *"entregar este dinero a Cristóbal"*). El monto de partida es todo lo de la
  caja. **Cambió el 2026-11-24**, lo pidió el cliente dos veces el mismo día:
  *"el botón entregar en Caja no me gusta… tiene que ser mucho más flexible.
  Tiene que ser el encargado de operaciones y la gerencia que puede recibir
  plata. Y eso de la forma más simple posible y elegible sin enredar al
  usuario"*, y *"tienen que estar el encargado de operaciones y los tres
  gerentes… todos estos nombres tengo que poder elegir en este
  formulario"*. Antes salía el habitual y los demás detrás de *Otra
  persona…*, con un buscador. Ahora la lista es `quienesRecibenCaja()`
  (`RECIBEN_CAJA` en `lib/caja.ts`, con pruebas): activas, de operaciones,
  gerencia o pagos, sin la propia, primero operaciones. **Pagos entra** porque
  un gerente puede tener su cuenta con ese rol, y quedarse fuera por el
  nombre del rol es lo que el cliente no quiere; **el administrador no**,
  porque es la cuenta general del panel. Son pocas, así que van a la vista y
  sin buscador. El servidor valida contra la misma lista. **El permiso
  `recibirCaja` no cambió.** Queda **por recibir** hasta que
  esa persona aprieta ***✓ Recibí $X*** —en *Te entregaron* de la caja o en su
  bandeja—; si recibió otro monto, *Recibí otro monto…* lo escribe y queda
  marcado para pagos (*⚠ recibió $X*, y *Recibidas con otro monto* arriba).
  Solo la persona a la que se le entregó la confirma.
- **Pagos revisa** cada movimiento con ***✓ Revisado*** (*Por revisar (N)*
  deja solo esos), sin frenar a nadie: la regla *la plata la cierra el
  encargado de pagos*. No se revisan los cobros —van con el pago de su
  reserva— ni una entrega en camino. Lo que anota pagos queda revisado.
- **Nada se edita**: lo anotado por error se borra (*Borrar*) mientras pagos no
  lo haya revisado y, si es una entrega, nadie la haya recibido. Pagos borra
  siempre. Un cobro se deshace desde su mesa.
- **La bandeja** (`pendientesDeCaja()`, desde `/api/ocupacion`): a quien
  recibe, *Tomás Herrera te entregó $20.000 de la caja chica* con ***✓ Recibí
  $20.000***; a pagos, *Caja chica: N movimientos por revisar* (y cuántas
  entregas con otro monto) con *Revisar en la caja →*. No se rechaza nada.
- **Quién y Para llevan el nombre de la cuenta**, que es lo que trae la sesión
  (`/api/sesion`), igual que *Creado por*.
- **Las fotos** van a la carpeta de comprobantes de Drive (`Caja chica
  AAAA-MM`) y se ven solo a través del panel (`/api/caja/comprobante`).
- **Dejar la base en cero vacía `Caja chica`** (`SE_VACIAN`): sus movimientos
  son de las reservas y los días que se borran. Después hay que volver a anotar
  el saldo inicial.

### Lo de siempre

- **Permisos nuevos**: `caja` —cobrar la mesa, ver la caja, anotar gastos y
  entregas— para el encargado de turno, operaciones, pagos, la gerencia y el
  administrador; y `recibirCaja` —recibir y anotar depósitos y compras— para
  operaciones, pagos, la gerencia y el administrador. **Confirmar es de
  `pagar`**, como siempre. Ningún permiso de antes cambió. *Caja* entra al
  menú, después de *Extras*.
- **Lecturas de Google**: `/api/ocupacion` suma `Caja chica` a su tanda
  (ninguna lectura más; si la pestaña no está, se crea con su encabezado la
  primera vez, como `Notas`). La Recepción y la página del día no leen nada
  nuevo: el cobro viaja en la reserva. Cobrar lee una tanda y escribe la
  reserva (y los cobros de la cotización, y la caja). `/api/caja` lee una tanda
  (`Caja chica` y `Usuarios`).
- **El menú del computador, un poco más junto** (`Nav`, solo `lg:`): con
  *Caja*, el del administrador ya no cabía en una fila a 1280px; ahora va con
  6px entre botones y 10px adentro. Los botones siguen en 36px.
- **Ayuda**: el `?` de la pantalla (`caja`), los `?` chicos `cobroMesa` y
  `cajaAnotar`, el de la Recepción y el de la página del día, y la misión del
  encargado *La recepción y qué cobrar*. Lo que puede cada rol sale solo de
  `PERMISOS` (`roles.ts`, `poderes.ts`: los dos poderes nuevos van en *La
  plata*).
- **Ventanas**: `ficha-recepcion-cobro` (637px), `ficha-caja-gasto` (262px) y
  `ficha-caja-entregar` (262px; 265 desde que lleva un botón por persona); la pantalla `caja` entra en la prueba de
  espacio. *Dejar la base en cero* suma la fila *Caja chica* y no cabía (676px):
  sus dos listas van con 2px entre filas en el computador, y mide 627px.
- **El panel de ejemplo**: la caja con su historia (saldo inicial de $7.000,
  el cobro en efectivo de Ricardo Godoy el sábado 7, un gasto, una entrega
  recibida por Marcela y su depósito, todo revisado), y Martín Araya hoy con
  valor final $112.000: le faltan $18.000 (no Valentina Castro: la foto de la
  misión de la anfitriona la muestra sin valor final). **Drive es de mentira** en la
  copia (`capturas.sh`), así que las fotos se suben y se ven; y la Configuración
  de ejemplo trae una carpeta de comprobantes.
- **Probado en el panel de ejemplo**, como encargado (en una primera versión
  del ejemplo, con Valentina Castro y $26.000 por cobrar): cobrar sin que sume justo
  o una transferencia sin foto se rechaza; con $20.000 en efectivo y $6.000 en
  transferencia, la reserva queda pagada, con su comprobante, a la bandeja de
  pagos, y los $20.000 en la caja; cobrar de nuevo responde 409; deshacer la
  devuelve a como estaba. Una de cotización (Rocío Fuenzalida, movida a hoy):
  el saldo entra como cobro de la cotización y deshacerlo la deja abonada. En
  la caja, un gasto sin boleta o una entrega de más se rechazan; la entrega a
  Marcela le llega a su bandeja, pagos no la puede recibir por ella, recibir
  $20.000 de $20.500 queda marcado, y lo revisado ya no se borra. La anfitriona
  y el vendedor reciben 403.

## La jornada de preparación (2026-11-23)

Lo pidió el cliente: *"en los trabajadores un segundo campo de monto para días
de preparación, porque regularmente se hacen días de preparación… cuando un día
de preparación, con el monto… Público, entrará con el monto estándar. Después
se puede editar igual dentro del turno"*.

- **Columna nueva al final de `Trabajadores`: `Pago jornada preparación`**, y
  el campo *Preparación* en la ficha (`/equipo` y la que se abre desde el día),
  con su `?` (`jornadaPreparacion`). En blanco, *la de siempre*. Un contratado
  no lo tiene.
- **Al agregar a alguien a un día de preparación** —con equipo, sin público y
  sin reservas (`esPreparacion()`)— se le propone ese monto
  (`jornadaPropuesta()` en `lib/equipo.ts`); en un día público o de evento, la
  jornada de siempre. En el turno se sigue pudiendo cambiar.
- Lo ve y lo edita quien ve los sueldos (`sueldos`), como la jornada; si lo
  cambia quien no es pagos, queda *por confirmar* (`cambiosDePlata()`:
  *jornada de preparación*).
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.**

## El arriendo mínimo en las cotizaciones (2026-11-23)

Lo pidió el cliente: *"tengo que evitar que un vendedor hace una reserva en un
día cerrado, o sea, en un día privado o exclusivo, y no nos sale a costo,
porque en verdad arrendó a 12 personas sin cobrar un ítem arriendo, y además
prometió el show ecuestre a costo bajo"*. Antes de configurarlo *"a puro
dedo"* pidió analizar el documento de costos de mayo a septiembre
(*Comisiones, grupos mínimos y eventos por semana*, que no está en el repo), y
después lo simplificó: *"a lo más 3 filtros… siendo agresivo"*, con dos tramos
y *"los que se marcan como público tienen otro límite de mínimo para el
arriendo exclusivo"*. Dijo *"ármalo así"*.

**La regla, en tres filtros** (`minimoDeArriendo()` en `lib/cotizar.ts`, pura
y con pruebas):

| El día | Mínimo del arriendo, neto (+ IVA) |
|---|---|
| Público, sin exclusividad | Ninguno: el grupo entra como público |
| No abierto al público (cerrado, privado o fuera del calendario) | Hasta 10 personas $400.000 · de 11 a 15 $200.000 · desde 16, ninguno |
| Exclusivo en un día público (sábado, domingo o feriado abierto) | Hasta 20 personas $1.000.000 · de 21 a 37 $600.000 · desde 38, ninguno |

- **De dónde salen los números**: abrir un día hábil para un grupo cuesta
  $592.000 entre personal extra y show; los insumos son el 24,5% de la venta;
  un día público de fin de semana deja $820.000 en meses normales. Con **Lo
  Pirque a $50.000 + IVA** —el menú de empresa más barato; Tradiciones no se
  cotiza a empresas— cada persona deja unos $37.750. El mínimo cubre **lo que
  cuesta el evento**, no el costo fijo del día ($593.000): es la apuesta
  agresiva, el costo fijo se paga con volumen. El documento pedía bastante
  más ($850.000 hasta 15 personas en un día hábil).
- **La gente** es la de los menús, o los invitados si todavía no hay menús
  (`personasParaMinimos()`, la misma cuenta del show).
- **Un día que ya tiene otras reservas no tiene mínimo**: la apertura ya la
  pagó quien abrió el día. No cuenta la reserva de la misma cotización.
- **Un sábado que todavía no está en el calendario cuenta como público** si
  cae en un día de la semana que la regla diaria abre (`esPublicoParaArriendo()`,
  con `dias_abiertos`): si no, se podría arrendar en exclusiva un sábado de
  marzo al precio de un martes. **Solo para el arriendo**: para el show y la
  tarjeta, un día fuera del calendario sigue contando como privado, como
  decidió el cliente.
- **Sin arriendo, se agrega solo** el producto de tipo Arriendo que se puede
  cotizar (`arriendoDe()`), con el mínimo. **Bajo el mínimo, sube** —la
  primera línea de arriendo hasta cubrirlo— **y pierde su descuento**. Se puede
  subir; no bajar ni quitar (el botón *Quitar* no se dibuja). Un arriendo en UF
  no se mide.
- **El descuento sobre el total no se mira**, igual que con el show: el
  mínimo es de la línea. Es parte del espacio para negociar.

**Dónde corre**:

- **En la ventana de cotizar**, con la misma función (`arriendoDelDia()`): la
  línea aparece sola, con la caja *🏠 Día no abierto al público, 12 personas:
  arriendo mínimo $200.000 + IVA. Va siempre, y no baja de ahí.* Es la misma
  pieza que la del show (ver la tabla de piezas, arriba). Al abrir una
  cotización de antes de la regla, en un día que la pide, se guarda en el acto
  con el arriendo agregado (`arriendoSubio`, como `showSubio`).
- **Al guardar** (`/api/presupuestos`, POST y PATCH): las líneas se preparan
  con el mínimo. **También cuando cambia *¿exclusivo?***, porque de eso
  depende el mínimo en un día público.
- **Al ganar** (`/convertir`): se vuelven a mirar **el arriendo y el show**
  con el día como está en ese momento —otro evento se cayó, el día pasó a
  público—. Bajo el mínimo no se gana, con un mensaje que dice cuánto es y que
  basta abrirla y guardarla.

**Quién pasa por encima**: la gerencia general, el encargado de pagos y el
administrador, con el mismo poder del show (`showBajoMinimo`, que ahora se
llama *Cotizar bajo el mínimo: el show ecuestre y el arriendo*). Para ellos la
línea no se fuerza y la caja sale en gris (*Tú puedes cobrar menos o
sacarlo*). Si guardan bajo el mínimo, queda la marca **`Arriendo bajo el
mínimo`** (*quién · cuándo*, columna nueva al final de `Presupuestos`) y en la
bitácora *Dejó el arriendo bajo el mínimo*, con el día, la gente y el mínimo.
**Mientras esté la marca, la regla no corre para esa cotización**, tampoco
para el vendedor: igual que con el show.

**Los días sin arriendo exclusivo** (`fechas_sin_exclusivo`): Día de la
Madre, del Padre, Fiestas Patrias —el documento dice que ese día el público
deja entre $5 y $7 millones—. El vendedor no puede marcar *Sí, exclusivo*: el
botón se apaga con *🚫 Ese día no se arrienda en exclusiva*, y el servidor
responde 409 si llega igual. Quien pasa por encima sí puede. Se escriben en
Configuración separadas por coma, como `2027-05-09` o `9-5-2027` (`aFechas()`).

**Configuración → Extras y arriendo**: las ocho cifras (dos tramos por caso,
*hasta N personas* y *mínimo $X*) y las fechas, con su `?`. Un 0 apaga un
tramo. **En temporada alta** (abril a junio y septiembre) el público deja el
doble: se suben los montos ahí; no hay una lógica de temporadas, a propósito.
**Cada planilla tiene su Configuración**, así que con la Fase 5 cada empresa
tendrá sus propios números (Calicanto pide además una tabla de arriendo por
día y temporada: ver `panel/FASE5.md`; esta regla es por dónde puede crecer).

**Lo que conviene saber**:

- **La ventana del paso 3 con arriendo no cabe del todo en 1280×650**: mide
  699px (el pie queda 49px abajo). Ya no cabía con arriendo antes de este
  cambio (696px), por la pregunta *¿El día es exclusivo?*, que aparece con él.
  Con la caja del mínimo llegó a 735px, y se compactó lo que se podía sin
  afear (lo pidió el cliente: *"compacta paso 3 pero solo si no se pone feo y
  no entendible"*): **la nota *Día privado: el show va solo si lo agregas* sube
  a la fila de *Extras y arriendo***, a la derecha, en vez de un renglón suelto
  (en el celular sigue debajo), y las cajas del mínimo del show y del arriendo
  tienen menos aire. Lo que queda es la fila de menús partida en dos —con seis
  menús no entran en una— y la pregunta de exclusivo: achicarlas era bajar
  botones o esconder precios, y no se hizo. La escena de `npm run ventanas`
  (Andrés Pino, 80 personas) no tiene arriendo y sigue en 604px; un caso con
  arriendo pide escribir una cotización, y una escena no escribe. Medido a mano
  en el panel de ejemplo.
- **Ganar en un sábado que todavía no está en el calendario lo crea público**
  (cambió el mismo día, lo decidió el cliente: *"sí, cambia lo del sábado"*),
  si la cotización no es exclusiva: como lo abriría la regla diaria
  (`diaParaGanar()` en `lib/dias.ts`, usado por `/convertir` vía
  `abrirElDiaSiHaceFalta(fecha, { exclusivo })`). Antes nacía privado y el
  sábado salía del sitio por un grupo que no lo había arrendado entero. Uno
  exclusivo sigue naciendo privado y queda exclusivo; un sábado que alguien
  cerró se abre solo para nosotros; **las reservas anotadas a mano y lo
  importado no cambian** (`diaParaReservaManual()`). Si la cotización se
  cancela, el día se borra como siempre (*creado*) y la regla lo vuelve a abrir
  cuando entre en sus días hacia adelante. El sitio no lo ofrece antes de
  tiempo: `/api/publico/fechas` corta en los días hacia adelante.
- **Un arriendo sin comida** (sin menús ni invitados) cae en el primer tramo.
- **Lecturas de Google**: ninguna más. `/api/presupuestos` suma `Reservas` a
  la tanda de POST y PATCH (la del GET ya la traía), y `/convertir` usa lo que
  ya leía. **Ningún permiso nuevo**: el de siempre amplió lo que cubre, con
  las mismas tres cuentas.
- **Ayuda**: el `?` de Cotizaciones y el de Configuración, *Agregar
  productos* y *¿Exclusivo?*. Ninguna foto de las misiones cambia: no muestran
  un día no público con poca gente.
- **Probado en el panel de ejemplo**: un martes con 12 personas agrega el
  arriendo a $238.000 con IVA ($200.000 + IVA); con 8, $476.000; con 20,
  nada; un sábado de enero que no está en el calendario, exclusivo y con 20
  personas, pide $1.000.000 + IVA (el arriendo del catálogo, $2.500.000, ya lo
  cubre). Por la API: el vendedor lo baja a $50.000 y vuelve a $238.000; la
  gerencia lo baja y queda con la marca; y marcar exclusivo un día sin
  exclusivo responde 409.

## Lo que el vendedor puede prometer, y los plazos contra la fecha de hoy (2026-11-23)

Lo pidió el cliente: *"revises toda la lógica dentro de cotizaciones y el
contrato de las fechas límites que se pueden configurar y compararlo a la fecha
actual para que el vendedor no puede hacer ciertas promesas de devolución de
dinero, de lo que sea, de cuántos días tiene para la anticipación, etcétera, si
ya está muy encima de la fecha"*. Se le propusieron dos reglas y dijo: *"aplica
regla A tal cual, pero deja la opción… de solicitar otro monto para esta regla.
Y ahí tiene que confirmar la gerencia o el encargado de pagos… agrego el plazo
para cambiar la fecha en configuraciones… hay que organizarlo de forma muy
buena y muy entendible"*. La lógica vive en **`lib/condiciones.ts`**, pura y
con pruebas.

**Lo que había**: cada cotización podía escribir lo que quisiera en anticipo,
saldo, cambios de fecha, cancelación y devolución —*"en blanco rige
Configuración"*—, sin tope. Un vendedor podía prometer el 100% de devolución
cancelando un día antes, y el contrato lo imprimía. Y nada miraba la fecha de
hoy: a dos días del evento, el contrato seguía ofreciendo cancelar *hasta 60
días antes* y pagar el saldo *hasta el lunes pasado*.

### Regla A: el vendedor ofrece igual o menos que Configuración, nunca más

| Condición | Más generoso para el cliente es… | Tope |
|---|---|---|
| Anticipo | menos % (o un monto menor) | `anticipoPct` |
| Saldo | pagarlo más tarde (menos días antes) | `saldoDias` |
| Descuento, por línea o sobre el total | más % | el mayor de los botones |
| Cambios de fecha | más veces | `cambiosFecha` |
| Cancelación | cancelar con menos aviso (y ofrecerla si Configuración no la ofrece) | `cancelacionDias` |
| Devolución al cancelar | más % | `reembolsoPct` |

- **Al salir del campo**, lo que se pasa queda en su tope y se dice al lado
  (*Anticipo: 10% no cabe en lo que permite Configuración; queda en 30%*). **El
  servidor hace lo mismo** (`conTopes()` en `/api/presupuestos`, con
  `aplicarTopes()`) y devuelve `recortes`. *Sin anticipo* se apaga si
  Configuración pide anticipo. Los botones de descuento ya terminaban en el
  tope; con un descuento mayor aprobado aparece su botón.
- **Al editar, solo lo que cambia** (`aplicarTopes(…, antes)`): una cotización
  que el cliente ya vio no cambia sola. Si tenía un 50% de devolución de antes
  de la regla, queda así hasta que alguien toque ese campo.
- **Quien aprueba no tiene tope**: la gerencia general, el encargado de pagos y
  el administrador, con el mismo poder de los mínimos (`showBajoMinimo`, que
  pasó a llamarse *Cotizar bajo el mínimo… y aprobar condiciones especiales*).
  Lo que dejen por encima de Configuración queda marcado como aprobado por
  ellos (*"Aprobada · Rodrigo Vera · cuándo · las dejó quien aprueba"*) y en la
  bitácora (*Dejó condiciones especiales*).

### Pedir condiciones especiales

**✋ Pedir condiciones especiales…**, en *El pago* (paso 4) y en *Cambios de
fecha y cancelación* (paso 5), abre `PedirCondiciones`: los seis campos con lo
que permite hoy al lado, y *Por qué*. Se manda solo lo escrito que de verdad
pasa el tope; lo que ya cabe se dice (*ya cabe: no hace falta pedirlo*).

- **Le llega a la bandeja** de la gerencia, pagos y el administrador
  (`PendienteCondiciones`, en la portada y la página del día): *Jorge pide
  condiciones especiales · Andrés Pino · N° 647318*, con lo pedido al lado de
  lo de Configuración, el motivo, **✓ Aprobar** y *Rechazar* (con motivo, que
  el vendedor ve). *Ver la cotización →* la abre.
- **Aprobado, pasa a ser el tope de esa cotización** (`aprobadasDe()`) y se
  escribe en ella: el anticipo, el saldo, los cambios, la cancelación y la
  devolución quedan con lo pedido. **El descuento solo sube el tope**: cuánto y
  en qué línea lo pone el vendedor.
- **En la cotización se ve cómo va**: *⏳ pedidas · esperan respuesta*, *✓
  aprobadas por …* o *✕ … no aprobó: motivo*. Un pedido nuevo conserva lo ya
  aprobado. Una alternativa nueva hereda lo aprobado, no lo pedido.
- **Dos columnas nuevas al final de `Presupuestos`**: `Condiciones pedidas`
  (*"reembolso=40|cancelacionDias=30"*) y `Condiciones especiales` (la marca,
  con el formato de *Exclusividad*). Las escriben solo el servidor y
  `/api/presupuestos/condiciones` (`pedir` con `presupuestos` y que la
  cotización sea suya; `aprobar` y `rechazar` con `showBajoMinimo`).

### Regla B: lo que el calendario ya no permite

- **La vigencia no pasa del día antes del evento** (`vigenciaHasta()`), al
  mandarla, al renovarla y si el evento se adelanta.
- **El contrato se lee con la fecha de la firma** —o, sin firmar, con la de
  hoy— (`fechaDelContrato()`, `DatosContrato.fechaRef`):
  - un saldo cuyo plazo ya pasó: *El Precio Total… se pagará al firmar el
    presente contrato, porque el Evento se realizará antes del plazo de 3 días
    que corresponde al saldo*, y los invitados se confirman al firmar;
  - una cancelación fuera de plazo: *Como el Evento se realizará en menos de 60
    días, no aplica la opción de cancelarlo con reembolso*;
  - un cambio de fecha con el aviso vencido: lo mismo, con el aviso.

  El papel firmado no cambia con los días: se lee con la fecha en que se subió.
- **La cotización que ve el cliente** dice *Saldo … al reservar, porque el
  evento es antes del plazo de 3 días*, en vez de una fecha que ya pasó.
- **En la ventana de cotizar**, lo mismo antes de mandar: *⚠ Faltan 15 días
  para el evento: el contrato no ofrece cancelar con devolución*, y el saldo
  *al firmar*.
- **Un evento que ya pasó no se gana** (`/convertir`, 409), salvo quien
  aprueba.
- **El plazo para cambiar la fecha** (nuevo, `contrato_cambios_fecha_aviso`,
  *Aviso para cambiar la fecha* en Configuración; 0 es sin plazo): el contrato
  lo dice (*avisando con al menos N días de anticipación*), y **la fecha de una
  ganada no se mueve dentro de ese plazo** salvo quien aprueba (409 en
  `/api/presupuestos`). *Cancelar evento* ya miraba su plazo.

### Configuración, ordenada

Con lo nuevo, Configuración crecía, y el cliente pidió ordenarla *"muy buena y
muy entendible"*:

| Sección | Qué tiene |
|---|---|
| Reservas del sitio · Calendario del panel | sin cambios |
| **Cotizaciones** | en grupos: *La cotización* (vigencia, seguimiento y la carpeta de comprobantes) y *Simulador de evento* (el margen y los gastos, que llegaron con la otra sesión el mismo día) |
| **Condiciones para el cliente** (nueva) | en grupos: *El pago* (anticipo, saldo), *Descuentos*, *Cambios de fecha y cancelación* (cambios, aviso para cambiar, cancelación, devolución). Su `?` dice que son el tope del vendedor |
| **Extras y arriendo** | en grupos: *Show ecuestre*, *Arriendo mínimo*, *Eventos exclusivos* (liberar un día con reservas, días sin exclusivo) |
| **La empresa** | ganó *Ciudad de firma*, que estaba en *Contrato* |

- **La sección *Contrato* se fue**: sus tres números son condiciones para el
  cliente, y la ciudad es de la empresa.
- **Un grupo** (`grupo()` en `ConfigEditor`) es un subtítulo con su raya y sus
  campos en las mismas dos columnas. **En el computador el subtítulo va a la
  izquierda**, en su columna de 9rem: encima, solo en su fila, lo marcaba
  `revisarEspacio()`. Lleva `data-grupo` para que la regla de la segunda
  columna no le quite la raya. Dentro de *Show ecuestre* los campos se llaman
  *Sin costo desde* y *Mínimo bajo ese número*: el grupo ya dice de qué son.

### Lo de siempre

- **Lecturas de Google**: ninguna más. `/api/ocupacion` saca los pedidos de la
  tanda de `Presupuestos` que ya leía para los exclusivos; `/condiciones` lee
  una tanda (`Presupuestos`, `Config`).
- **Permisos**: ninguno nuevo. `showBajoMinimo` (gerencia, pagos,
  administrador) ahora también aprueba condiciones especiales.
- **Ayuda**: el `?` de Cotizaciones y el de Configuración; *Condiciones de
  pago*, *Cambios de fecha*, *Cancela hasta*, *Devuelve*, los dos descuentos y
  uno nuevo, *Condiciones especiales*. Ninguna foto de las misiones cambia: el
  administrador no tiene tope y la del vendedor no toca esos campos.
- **Ventanas**: tres escenas nuevas, como vendedor —que es quien ve el botón—: `v-pedir-condiciones` (618px), `v-cotizar-4-envio-vendedor` y `v-cotizar-5-contrato-vendedor` (612 y 631px). Con las de la otra sesión, son 54. **El botón *✋ Pedir condiciones especiales…* va al pie de la ventana en el computador**: en la caja, los pasos 4 y 5 del vendedor medían 640 y 670px. En el celular sigue en su caja. Y la escena de *Cancelar evento* ahora espera a que termine *Revisando el contrato…*: a veces medía 195px.
- **Probado en el panel de ejemplo**: el vendedor escribe 100% de devolución y
  queda en 20; pide 40% y cancelar hasta 30 días antes, le llega a la gerencia y
  a pagos, la gerencia aprueba y la cotización queda con 40% y 30 días; después
  el vendedor no puede pasar de 40. Pagos deja 50% en otra y queda aprobada por
  ella. Con 30 días de aviso para cambiar la fecha, el vendedor no puede mover
  una ganada a 8 días del evento. Y el contrato de Andrés Pino, a 15 días,
  dice que no aplica cancelar con reembolso.

## Los otros casos: avisar, pedir o dejar libre (2026-11-23)

Al revisar *lo que el vendedor puede prometer* (sección anterior) se le
mostraron al cliente siete casos más donde el vendedor podía comprometer algo
sin que nadie lo viera. Los contestó uno por uno: *"Punto 1, pero como
recomendación… no como condición. Porque puede ser que se dice, no, ok, los
dejamos hasta las 23. Mejor vender. De acuerdo con punto 2… 3… 4. Sin
documento, haz un aviso pero no pides aprobación en ese momento. De acuerdo
con punto 6. De acuerdo con número 7."*

| Caso | Qué hace el panel | Frena |
|---|---|---|
| 1 · El horario pasa del cierre de siempre | En el paso Contrato: *⚠ Pasa del cierre (18:00): cobra el extra*, con su `?` (`horarioExtra`). Es una recomendación | No |
| 2 · Acuerdos adicionales | Le llegan al encargado de pagos, en la bandeja de lo que revisa | No: ya rigen |
| 3 · El precio de cada producto | Sigue libre: se propone y se negocia | — |
| 4 · Ganar sin anticipo ni contrato | Sigue como estaba: pregunta en serio y la reserva nace sujeta a espacio | — |
| 5 · Sin documento | *⚠ Sin boleta ni factura: queda anotado en la bitácora*, con su `?` (`sinDocumento`) | No |
| 6 · Renovar la vigencia | La primera la hace el vendedor; la segunda se pide | La segunda |
| 7 · El show o el arriendo bajo su mínimo | Se pide con el mismo botón de las condiciones especiales | Hasta que lo aprueben |

### 1 · El horario, una recomendación

- **`ElegirHorario`** compara el *hasta* con el cierre del horario de siempre
  (`datos.contrato.horario`, de Configuración) y, si pasa —o termina después
  de medianoche—, lo dice en ámbar. No cambia nada ni pide nada.
- **Para que el paso Contrato no creciera**, *↺ Volver al de siempre* subió a
  la línea del rótulo *Horario del evento*, a la derecha (36px, secundario),
  y el aviso va en un renglón. Con un horario propio el paso mide 669px a
  1280×650, lo mismo que antes del aviso (668): ya no cabía, por los avisos
  de *En Configuración falta…* del panel de ejemplo. Sin horario propio, 633.

### 2 · Los acuerdos adicionales, a la vista de pagos

Son texto libre que va al contrato como la última cláusula: ahí se puede
prometer cualquier cosa. **No se frenan** —ya rigen, como un pago anotado—:
le llegan a quien tiene `pagar` (pagos, la gerencia general y el
administrador) en la bandeja de lo que revisa, con **✓ Visto**.

- **`lib/acuerdos.ts`** (pura, con pruebas): la marca guarda **la huella del
  texto que se vio** (`huellaDe()`, sin importar los espacios). Si el vendedor
  cambia los acuerdos, la huella ya no calza y **vuelven a la bandeja solos**
  (`acuerdosPorRevisar()`).
- **Columna nueva al final de `Presupuestos`: `Acuerdos revisados`**
  (*"Visto · Verónica Lagos · cuándo · huella"*).
- **La ruta** `POST /api/presupuestos/acuerdos` (`{id, huella}`), con
  `pagar`. Si el texto cambió mientras se miraba, 409: *vuelve a leerlos*.
  Bitácora: *Revisó los acuerdos adicionales*.
- **En la bandeja** (`PendienteAcuerdos`, de `DE_PAGOS`): *Jorge escribió
  acuerdos adicionales · cliente · N°*, con el texto citado debajo, *Ya rige:
  va al contrato como la última cláusula…* y *Ver la cotización →*. No se
  rechaza: si hay que cambiarlos, se conversa con el vendedor. No salen las
  perdidas, no elegidas ni canceladas.

### 5 · Sin documento, un aviso

En el paso Envío, con *Sin documento* elegido: *⚠ Sin boleta ni factura:
queda anotado en la bitácora*. **Queda en la bitácora** —*Dejó una
cotización sin documento*— al crearla así o al pasarla a *Sin documento*; no
cada vez que se guarda.

### 6 · Renovar la vigencia

- **Columna nueva al final de `Presupuestos`: `Renovaciones`**, cuántas van.
- En el paso Envío, una cotización vencida dice *Venció el …* y tiene **↻
  Renovar la vigencia · 15 días** (los de Configuración, desde hoy, sin pasar
  del día antes del evento: `vigenciaHasta()`). La renueva el vendedor **una
  vez**; la segunda dice *Ya se renovó una vez: la siguiente se pide con ✋
  Pedir condiciones especiales…*. Quien aprueba renueva sin límite.
- **El servidor lo comprueba**: `PATCH /api/presupuestos` con
  `renovarVigencia` responde 409 si ya van una y la cuenta no tiene
  `showBajoMinimo`. Bitácora: *Renovó la vigencia de una cotización*.
- **Mandarla de nuevo no la revive**: pasar una vencida a *Todavía no se
  mandó* —que borra la vigencia para que corra de nuevo al mandarla— responde
  409 al vendedor, con *renueva la vigencia en el paso Envío*. Si no, era una
  renovación sin contar. Por eso, vencida, ese botón no se le dibuja.
- **Pedida y aprobada, se renueva en el acto** (`/condiciones`, `aprobar`) y
  cuenta una más. *Renovar* no queda en lo aprobado: si no, cada pedido nuevo
  lo arrastraría.

### 7 · El show o el arriendo bajo su mínimo, pedidos

- **El mismo botón**: en el paso Productos, cuando el show o el arriendo van
  con su mínimo, *✋ Pedir condiciones especiales…* va al pie (en el celular,
  dentro de la caja del mínimo). `PedirCondiciones` suma dos campos —*Show
  ecuestre* y *Arriendo*, el monto neto, + IVA, con el mínimo al lado— y la
  fila *Vigencia* cuando hay que renovarla.
- **En `Condiciones pedidas`** van como `show=60000|arriendo=100000|renovar=1`
  (`Pedido`, `EXTRAS_PEDIDO` en `lib/condiciones.ts`). `aprobadasDe()` sigue
  devolviendo solo los topes; **`minimosAprobados()`** devuelve el show y el
  arriendo aprobados.
- **Aprobado, es el mínimo de esa cotización**: `conMinimoShow()` y
  `conMinimoArriendo()` (`lib/cotizar.ts`) bajan el mínimo de la regla al
  aprobado (nunca lo suben; 0 es sin mínimo). Corre en la ventana, al guardar
  (`/api/presupuestos`) y al ganar (`/convertir`), con la misma función. La
  caja dice *mínimo $60.000 (aprobado)*.
- **Un pedido nuevo conserva lo ya aprobado**, también los mínimos; y lo que
  deja quien aprueba por encima de Configuración no se los borra.
- **La frase** (`frasePedido()`): *Show ecuestre a $60.000 + IVA (bajo el
  mínimo) · Arriendo a $100.000 + IVA · Renovar la vigencia (ya se renovó una
  vez)*.

### Lo de siempre

- **Lecturas de Google**: ninguna más. Los acuerdos de la bandeja salen de la
  tanda de `Presupuestos` que `/api/ocupacion` ya leía; `/acuerdos` lee una
  tanda (`Presupuestos`).
- **Permisos**: ninguno nuevo. `pagar` ve y marca los acuerdos;
  `showBajoMinimo` aprueba los mínimos y la segunda renovación.
- **Dos columnas nuevas** al final de `Presupuestos`: `Acuerdos revisados` y
  `Renovaciones`.
- **Ayuda**: `horarioExtra` y `sinDocumento` (nuevos), `acuerdos`,
  `condicionesEspeciales`, `seguimiento`, el `?` de Cotizaciones y el del
  calendario (lo que revisa pagos), y la misión *La plata de los clientes*.
  Ninguna foto cambia: ninguna muestra estos casos.
- **Ventanas**: *Pedir condiciones especiales* con el show y el arriendo mide
  442px a 1280×650 (el formulario va en dos campos por fila en el computador).
- **Probado en el panel de ejemplo**: los acuerdos le llegan a pagos y no al
  vendedor (403), con la huella vieja responde 409, y después de ✓ Visto
  salen de la bandeja y vuelven si cambia el texto; la primera renovación del
  vendedor queda hasta el día antes del evento y la segunda responde 409; pedida
  y aprobada por la gerencia, cuenta dos. En un martes con 12 personas, el
  vendedor pide el show a $60.000 y el arriendo a $100.000, la gerencia
  aprueba y la caja dice *mínimo $60.000 (aprobado)*.

## El periodo en un marco: Cotizaciones → Lista, Estadísticas, Vendedores e Informe (2026-11-22)

Lo pidió el cliente con dos fotos de Cotizaciones → *📋 Lista*: *"por
defecto debería estar puesto mes… todos, otra opción, y semanal, otra opción,
pero por defecto mes, y el mes debería estar abajo de estos botones de mes,
donde pertenecen juntos como unidad de parámetro… juntar la información que
pertenece junto, ahorrar espacio… cuidado con el tamaño de botones o tarjetas
de información que tengan demasiado espacio vacío"*. Vio la propuesta y dijo
*"dale, aplícalo y llévalo también a Estadísticas"*.

**Qué pasaba**: el periodo estaba repartido en tres lugares —*Todo · Mes ·
Semana* en una fila, las flechas con el mes en otra y *por qué fecha* en una
tercera—, con la frase *Mostrando: …* repitiendo lo que ya decían los botones.
Y la Lista partía en *Todo*.

- **`ElegirPeriodo`** (pieza nueva) junta en **un marco dorado** las tres
  cosas que deciden qué se cuenta: el periodo, ◀ el mes o la semana ▶ y por
  qué fecha. En el computador va en una sola fila; en el celular, el marco
  ocupa el ancho y cada parte su renglón. Los botones son de 40px, con el
  elegido en dorado y con borde (se distingue por forma, no solo por color).
  Las fechas se dicen largas en el computador (*Fecha del evento*) y cortas
  en el celular (*Evento*), con el nombre largo para el lector de pantalla.
- **La Lista parte en el mes en curso** (*Mes · Semana · Todo*, en ese
  orden). *Ganado mes a mes* sigue saliendo solo en *Todo*.
- **Estadísticas usa la misma pieza** (*Mes · Semana · Día · Personalizado*):
  en *Personalizado*, *Desde* y *Hasta* van dentro del marco, donde estaban
  las flechas, con cuántos días son. En la vista *👥 Equipo* no hay *por qué
  fecha*: el marco lleva solo el periodo. **Desde 1280px, *Todo · Visitas ·
  Eventos* va a la derecha del marco**, en su misma fila (lo pidió la prueba
  de espacio: *dos filas que cabrían en una*); más angosto y en
  *Personalizado* —el marco, con sus dos fechas, ocupa casi todo el ancho—,
  en la fila de *Volver*. Van en una fila que no se parte: si falta ancho,
  cede el marco, y *Todo · Visitas · Eventos* nunca queda solo en otra fila.
- **Un título largo se dobla, el marco no**: desde 1280px el título entre las
  flechas tiene un tope de 12,5rem, y *26 de octubre – 1 de noviembre 2026* va
  en dos renglones en vez de mandar las fechas a otra línea del marco. Vale en
  las tres pantallas.
- **Vendedores también**, en el mismo PR (regla *un cambio de diseño se
  lleva a sus parecidos*): tenía el mismo dibujo que la Lista antes del
  cambio —de ahí se había copiado—, *Mes · Semana* sueltos y el mes con ◀ ▶
  en otra caja. Ahora es la misma pieza, sin *por qué fecha*. Sus botones
  bajan de 15 a 13px de letra y de 44 a 40px de alto, como en las otras dos.
- **El Informe también**, en el mismo PR: se le preguntó al cliente, que
  elegía el periodo con un desplegable, y dijo *"sí, llévalo también al
  Informe"*. Ahora es *Mes · Semana · Día · Personalizado* —el orden y las
  palabras de Estadísticas; antes *Por día · Por semana · Por mes · Otro
  rango*— con ◀ ▶ en vez del desplegable. El desplegable traía solo los
  periodos con turnos; las flechas van a cualquiera. En *Día* se fue el campo
  de fecha: se mueve con ◀ ▶, y un día lejano se elige con *Personalizado*
  (las dos fechas iguales). **Sigue abriendo en la semana pasada**, y las
  claves (`dia`, `semana`, `mes`, `rango`) no cambiaron: el link de *Pagarle*
  desde Vendedores sigue abriendo un rango. Las descargas van a la derecha
  (`ml-auto`), también cuando en *Personalizado* bajan a la fila siguiente.
- **Las dos fechas de *Personalizado* son una pieza** (`DesdeHasta`, en
  `ElegirPeriodo.tsx`), en Estadísticas y en el Informe: estaban copiadas, y
  en el celular *Hasta* quedaba 5px corrido respecto de *Desde*. Ahora los
  nombres miden lo mismo y los dos campos parten en la misma vertical.
- **Se fue *Mostrando: …***, en la Lista y en Estadísticas: lo dicen el marco
  y los botones elegidos.
- **`TarjetaNumero`, más compacta** (en las tres pantallas que la usan): 8px
  de relleno arriba y abajo (eran 12), el número a 22px (era 24) y el botón de
  40px (era 44). Ninguna letra baja de 13px.

| A 1280×650 | Antes | Ahora |
|---|---|---|
| Lista: de la cabecera a los estados, en *Mes* | 357px | 280px |
| Lo mismo en *Todo* | 399px | 384px (trae *Ganado mes a mes*) |
| Lista en el celular, lo mismo | 1.076px | 982px |

- **`npm run ventanas`**: la vista medida de la Lista pasó a ser *Todo* (la
  de *Mes* es la que abre), y se suma *Estadísticas → Personalizado*. Son 19
  pantallas.
- **Ayuda**: el `?` de Cotizaciones, el de Estadísticas y el de Vendedores
  describen el marco; también el del Informe y sus dos misiones. Se
  rehicieron las fotos de Vendedores (`ven-resumen`, `pag-vendedores`,
  `ger-vendedores`) y del Informe (`pag-informe`, `ger-informe`,
  `ope-informe`, `pag-pagar`, `ger-pagar`).
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## *✕ Se cayó…*: dar por perdida una cotización en un toque (2026-11-22)

Lo pidió el cliente: *"el vendedor responsable de su venta debería tener en
cada página del pop-up de cotizaciones el botón se cayó… da igual en qué fase
está, cuando llega la llamada del cliente 'no vamos'… hasta en el enlistado…
puede ser con reconfirmación, se cayó y darle una razón, pero hacerlo muy
fácil… para que desaparezca de la lista"*. Y después: *"esta función tiene que
estar para el encargado de pagos y la gerencia también. Siempre comprobando
que es correcto"*.

- **Dónde está** (la primera versión lo ponía arriba a la derecha en la
  ventana y afuera de la fila en la lista; el cliente lo corrigió con las
  capturas: *"prefiero que se cayó esté al lado abajo de donde sale ir al
  próximo paso. Como botón clave… dentro del panel como un botón
  presente"*):
  - **en la ventana de cotizar, en el pie de cada paso, al lado del dorado**
    (*Ir al paso…*), del mismo alto y con borde rojo (`botonSeCayo` y
    `antesDeSeguir` de `PieDePaso`). En el paso 5, que no tiene dorado, al
    final del pie. En el celular comparte la fila con *← volver* y el dorado
    baja a todo el ancho, para no dejar un hueco;
  - **dentro de cada tarjeta de la lista**, antes de los valores, que siguen
    en el borde derecho. En el celular, al final de la línea del vendedor, a
    la derecha. Se dibuja dos veces en el HTML (una para cada pantalla): en
    una prueba se pide el que se ve;
  - en *Esperando respuesta*, donde reemplaza a *Se perdió*, que tenía sus
    propios botones de motivo: era el mismo dato con otra forma.
- **La fila de la lista ya no es un botón entero**: un botón no puede ir
  dentro de otro. Es una caja con un botón invisible que la cubre (`abrir`,
  *Abrir la cotización de …*) y *Se cayó…* encima (`z-10`). Apretar el nombre
  sigue abriendo la cotización. **En una prueba se aprieta ese botón por su
  nombre**, no el texto del cliente: el texto queda debajo y Playwright dice
  que otro elemento recibe el clic.
- **La ventanita `SeCayo`**: los motivos de siempre (`MOTIVOS_PERDIDA`) o uno
  escrito, y **no deja seguir sin motivo**. Antes del botón dice qué pasa:
  *Pasa a Perdidas: sale de la lista y del calendario. Se puede volver a
  abrir*, y cuántas alternativas se caen con ella. *Sí, se cayó* va en rojo.
- **Qué hace** (`seCayo()` en `lib/cotizar.ts`, pura y con pruebas; la ruta
  `POST /api/presupuestos/perdida`): la cotización y **las alternativas del
  grupo que siguen en carrera** pasan a *Perdida* con el motivo y el último
  seguimiento de hoy. Queda en la bitácora: *Marcó perdida una cotización ·
  N° · motivo: …*.
- **Quién**: quien puede tocar esa cotización (`puedeTocarPresupuesto`). El
  vendedor ve el botón en las suyas; pagos, la gerencia, operaciones y el
  administrador, en todas. **Ningún permiso cambió**: ya podían tocarlas. El
  servidor lo vuelve a comprobar: con una ajena, el vendedor recibe 403.
- **Una ganada no se cae: se cancela.** En la ventana de cotizar, el mismo
  botón abre *Cancelar el evento*, que libera el cupo y calcula la
  devolución. En la lista no aparece en las ganadas, y la ruta las rechaza
  (409).
- **En carrera** (`enCarrera()`) son candidato, borrador, enviada y en
  negociación. Una perdida se vuelve a abrir desde el paso Envío, como
  siempre (*No se perdió: volver a abrirla*).
- **El *Se perdió…* del paso Envío se fue**: el de arriba lo reemplaza. Dos
  botones para lo mismo era no saber cuál apretar.
- **En la ventana de cotizar**, antes de escribir se manda lo pendiente del
  autoguardado, y al terminar la ventana se cierra y la lista se recarga.
- **Medidas**: la ventanita, 364px a 1280×650 (escena `v-se-cayo`; son 50).
  Los pasos de cotizar no crecen: el paso 4 bajó de 625 a 612px al salir su
  botón. Una tarjeta de la lista con el botón mide 86px en el computador.
- **Ayuda**: el `?` de Cotizaciones, *En qué va* y *Esperando respuesta*
  dicen *✕ Se cayó…*. Fotos rehechas: `ven-cotizar`, `ven-envio`,
  `pag-cobros` y `ger-cobros`.
- **Lecturas de Google**: la ruta, una tanda (`Presupuestos`), y escribe una
  fila por cotización que se cae. Las pantallas, ninguna más.
- **Probado en el panel de ejemplo**: el vendedor ve el botón en sus dos y
  pagos en las tres en carrera; pagos da por caído a un candidato con
  *Precio* y sale de *En carrera*; el vendedor recibe 403 con una ajena, y
  una ganada se rechaza con el aviso de *Cancelar evento*.

## Productos: el candado del nombre mira el producto, no lo que se escribe (2026-11-22)

Lo encontró el cliente al querer agregar *A Brasas Abiertas Empresas*: *"él
detectó, mientras que yo rellené el formulario, detectó el nombre y me lo
bloqueó directamente. No lo puedo seguir editando y crear el otro
producto"*. El campo del nombre quedaba de solo lectura cuando **lo
escrito** calzaba con un producto ya vendido o cotizado: al llegar a *A
Brasas Abiertas*, el producto nuevo se bloqueaba antes de poder escribir
*Empresas*.

- **El candado es del producto guardado** (`nombreFijo()` en
  `MenusEditor`): uno agregado en esta pantalla (`nuevo`) nunca se vendió ni
  se cotizó, así que su nombre siempre se escribe. El que ya se usó sigue con
  candado, como antes.
- **Si el nuevo queda igual a otro**, se dice bajo el campo —*Ya hay un
  producto que se llama así: agrégale lo que lo distingue*— y *Guardar* no lo
  manda (`nombreRepetido()`): el servidor descarta el segundo de dos nombres
  iguales sin avisar, y el producto habría desaparecido.
- **Lo que se le recomendó al cliente para su caso**, que no es código: no
  hace falta un segundo producto. *A Brasas Abiertas* ya puede tener las dos
  caras: los precios del sitio y las reservas (en línea y en el local, IVA
  incluido) y, con *Se puede cotizar*, su precio de cotización con *El
  precio: + IVA*. Un segundo producto partiría en dos el mismo menú en *Qué
  preparar*, en las estadísticas y en lo que se le pide a la cocina.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describía el bloqueo al escribir.

## La página del día, con los marcos de la regla (2026-11-22)

Lo marcó el cliente con una foto del encabezado del día, el equipo y las
actividades extras: *"esta parte no se ve aún como siguiendo a todas las
reglas que pusimos. El botón calendario le falta un poco presencia y todo no
está en el diseño de nuestra regla"*. Los cuatro bloques tenían 1px claro,
igual que los azulejos de adentro, y sus títulos eran 13px en mayúsculas
grises: no se veía qué contenía a qué. Es la regla *el marco de la tarjeta
manda sobre lo de adentro*.

- **Cada bloque es un grupo** (`BLOQUE` en `DayView`, con `marcoGrupo()`): el
  encabezado del día, *Equipo*, *Actividades extras* y *Las mesas* llevan el
  marco de 3px oscuro de un puesto, **también en el celular** —el marco es el
  formato, no una cosa del computador—.
- **Sus títulos son `TITULO_GRUPO`** (16px en negrita): *Qué preparar*,
  *Cómo viene el pago*, *Equipo*, *Actividades extras* y *Las mesas*.
- **Lo de adentro va con menos**: los azulejos pasan a 2px con esquinas
  redondeadas (`Azulejo`, la misma pieza en la cara de reservas de la
  ventana del equipo), y la acción de cada bloque —*Planificar equipo*,
  *Agregar propina*, *Agendar actividad*— a 2px claro (`ACCION_BLOQUE`).
- ***← Calendario* con presencia**: 44px, borde de 2px, letra de 15px en
  negrita. Es lo que más se aprieta en la página. Sigue sin relleno: el único
  dorado es *Agregar reserva*.
- **La bandeja *N cosas que aprobar o revisar* también es un grupo**: el marco
  de 3px en ámbar con su título en negrita, y cada aviso una tarjeta de
  adentro con 2px (`BandejaAprobaciones`, en la portada y en la página del
  día). Su *Más ▾* pasa a 2px.

| A 1280×650 | Antes | Ahora |
|---|---|---|
| Del encabezado al fin de *Actividades extras*, sábado 14 | 304px | 314px |
| Lo mismo, sábado 7 (con el costo del equipo y de los extras) | 387px | 397px |
| La bandeja con dos pagos | 176px | 180px |

**En el celular crece**, a propósito, como pasó con la ventana de cotizar: del
encabezado al fin de *Actividades extras*, de 846 a 934px el sábado 14, por el
marco del encabezado —que antes no tenía— y los títulos más grandes.

- **Ayuda**: ningún texto describe los marcos; se rehicieron las fotos de la
  página del día (`enc-dia`, `ope-dia`) y sus puntos.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## La bandeja de lo que revisa pagos, en dos renglones (2026-11-22)

Lo pidió el cliente con una foto del aviso *2 cosas que revisar* de la
portada, con dos pagos del sitio viejo: *"en este aviso también puedes
aprovechar el espacio de la mejor forma… para achicar esta sección completa
sin perder información"*. Y eligió cómo: *"el subtítulo sube a la línea de
pagado y así ya puedes achicar la fila sin grandes cambios"*.

- **Cada aviso de un pago va en dos renglones**: arriba la frase (*brasas
  anotó el pago de … · $390.000 · sábado 28 de noviembre*), y debajo la
  pastilla del pago con su nota al lado (*✓ Pagada · Pedido LP4450 del sitio
  viejo…*). Antes eran tres: la frase, la pastilla y la nota.
- **La pastilla parte en la misma vertical en todos los avisos**, y la nota
  corre detrás de ella como texto: si es larga, se dobla debajo en vez de
  bajar entera.
- **`EstadoDelPago`**, la pastilla sola, sale de `PastillaPago`, que la sigue
  usando: el mismo ícono, color y palabra. Ninguna otra pantalla cambió.
- **Abierto un aviso**, en el computador *Ver el día →* (o *Ver la reserva
  →*, *Ver la ficha →*) va al lado de la explicación y no solo en su fila. Lo
  que pregunta —rechazar, aprobar un exclusivo— o trae un motivo sigue debajo.
- **Menos aire en el computador**: el marco, la separación entre avisos y el
  relleno de cada uno.
- **Es la misma pieza en la portada y en la página del día**
  (`BandejaAprobaciones`), así que cambió en las dos. Los avisos de los demás
  tipos ya eran de un renglón.

| A 1280×650, con dos pagos | Antes | Ahora |
|---|---|---|
| La sección | 247px | 176px |
| Cada aviso | 91px | 62px |
| Con uno abierto | 337px | 237px |

En el celular, de 440 a 423px: ahí los botones van debajo de cada aviso.

- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describe cómo se ve la bandeja, y el panel de ejemplo no trae pagos por
  revisar, así que ninguna foto cambia. Se probó marcando dos reservas a
  mano como pagadas en la copia de prueba, como el encargado, y mirando la
  portada como pagos.

## El espacio se usa bien: una prueba que mira todas las pantallas (2026-11-22)

Lo pidió el cliente con una foto de Cotizaciones → *Lista*: *"aquí podemos
ganar mucho espacio… hay mucho espacio libre y, como ya lo he pedido, que lo
anotas también como regla para que no te tengo que acordar todo el rato… te
pedí ya varias veces que lo revisas en todo el sitio y me reencuentro siempre
con otros lugares donde no se aplicó"*. La regla existía como frase; ahora es
una prueba (regla fija, arriba).

**`revisarEspacio(page)`** (`pruebas/alineacion.mjs`) busca **dos filas
seguidas que cabrían en una**: dos renglones bajos (64px o menos), uno debajo
del otro, cuyo contenido sumado —los textos y los controles, no la caja—
entra en el ancho de su contenedor con 32px de aire.

- **Qué no marca, a propósito**: un nombre con su detalle debajo (ninguna de
  las dos trae algo que se aprieta), las filas de una lista, un título de
  sección (abre algo nuevo), una columna de menos de 560px y lo que lleva
  `data-fila-propia` —hoy, `AvisoFijo`, que se cierra con su ✕—.
- **Una fila seguida de un bloque** se compara con la primera fila del
  bloque: así encontró *← Volver al calendario* solo sobre los filtros.
- **Corre al final de `npm run ventanas`**, sobre las 18 pantallas y vistas
  de `PANTALLAS`, a 1280×650. **No se pasa por las ventanas**: adentro de un
  formulario los campos van en su rejilla a propósito, y a una ventana ya se
  le exige caber en la pantalla.
- **No reemplaza al ojo**: no sabe si dos cosas deben ir juntas, ni ve un
  hueco dentro de una tarjeta. Eso lo sigue mirando quien cierra el cambio.

**Lo que encontró la primera pasada, y cómo quedó** (todo con `lg:`):

| Pantalla | Qué había | Ahora | Largo a 1280×650 |
|---|---|---|---|
| Cotizaciones → Lista | *← Volver al calendario* en su fila; *Todo el equipo, todas las fechas* en la suya; *Ganado por mes* encima de sus tarjetas; el buscador bajo los estados | *Volver* al lado de *+ Cotizar*; la frase en la fila de *Por vendedor / Por socio*; el rótulo a la izquierda de sus tarjetas; el buscador a la derecha de los estados | 1.090 → 924 |
| Cotizaciones → Lista, por mes | lo mismo | lo mismo | 978 → 812 |
| Equipo | *Trabajadores* encima del buscador | en una fila | 1.328 → 1.296 |
| Turnos | *Hay N días por cerrar* encima de sus días | en una fila | 1.505 → 1.469 |
| Configuración → Mantención | *Importar del CRM* y *Dejar la base en cero*: título, explicación y botón apilados | el botón a la derecha de su explicación | 2.333 → 2.221 |
| Cuentas | *Desactivar o quitar una cuenta* bajo los botones | en la fila de *Agregar cuenta* | 1.362 → 1.317 |

- *Volver al calendario* se dibuja dos veces en el HTML (arriba en el
  computador, sobre la lista en el celular): en una prueba se pide el que se
  ve.
- **El celular mide lo mismo** en las 18 pantallas, comparado antes y
  después a 393px.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describe dónde van estas filas, y las fotos se sacan a 400px.

## Dos empresas en el mismo panel (2026-11-23, Fase 5)

El panel atiende también a **Asados y Corderos**, en
`panel.asadosycorderos.cl`, con su propia planilla. **Está apagado hasta que
exista `AYC_GOOGLE_SHEET_ID`**. Todo el detalle, en **`panel/FASE5.md`**; lo
que hay que tener presente al tocar cualquier cosa:

- **La dirección dice la empresa**, y la fija `conLecturas()`. **Una ruta
  nueva va envuelta en `conLecturas()`** aunque no precargue nada, y una
  página que lea la planilla usa `enEmpresaDeLaPagina()`: si no, lee Lo
  Pirque.
- **Nada se guarda en una variable suelta del archivo** si es de la planilla
  o de la tienda: va con `porEmpresa()` (`lib/empresa.ts`).
- **Las cuentas son una sola lista, en la planilla de Lo Pirque**, con un rol
  por empresa. `leerUsuarios()` es la vista de la empresa en curso y **no se
  guarda**; para guardar, `leerCuentas()`.
- **La sesión vale solo en la dirección de su empresa.**
- **En la otra empresa, lo de Shopify no existe** (`configurado()` da falso).

## El simulador de evento (2026-11-23)

Lo pidió el cliente al hablar de la Fase 5: *"crear un simulador, me tinca…
piensa en la lógica primero, después se rellena"*. Dice, antes de mandar una
cotización, **cuánto cuesta el evento y cuánto deja**. El detalle, lo que
falta y los pasos están en **`panel/FASE5.md`**, "El simulador de evento".

- **Dónde**: *🧮 Simular*, en el pie del paso de productos de la
  cotización, al lado de *✕ Se cayó…* y del dorado (`SimularEvento.tsx`).
  No guarda nada. **En pausa desde el mismo día**: el cliente pidió seguir
  primero con las dos empresas.
- **La cuenta** (`lib/simulador.ts`): lo cobrado sin IVA menos lo que se
  sirve, el equipo que piden las reglas de cada puesto y los gastos del
  evento. Si falta un costo, lo nombra y no opina.
- **Quién ve qué** (lo decidió el cliente): con el permiso nuevo `costos`
  —gerencia, pagos y administrador—, los números; los demás, solo la señal.
  El costo no viaja a quien no lo ve.
- **Datos nuevos**: la columna `Costo` de `Menús` y las claves
  `margen_minimo` y `gastos_evento` de `Config`.
- **Lecturas de Google**: una tanda al simular; ninguna más en las pantallas.
- **Ayuda**: el `?` de la ventana (`simulador`) y el de los dos campos nuevos
  de Configuración.

## Importar del CRM y del sitio viejo (2026-11-21)

Lo pidió el cliente al pasar a producción, en tres mensajes del mismo día.
Sobre el CRM del socio: *"quiero una importación lo más completa posible para
que los chicos no tienen que hacer muchas cosas de forma manual. Controlarlo,
claro… no necesitamos las cotizaciones del pasado, pero sí los clientes… con
todos sus datos, para que no hay que ingresar de nuevo el cliente. Pero todo
lo que pasa hacia el futuro en el CRM, sí hay que llevarlo para acá"*, y
**solo Lo Pirque**. Después: *"si hay una cotización ganada en el CRM,
entonces se puede guardar como ganada y entonces sí ocuparía cupo en
reservas"*. Y con el export de pedidos de Shopify en la mano: *"ve si se
pueden identificar reservas a futuro, pagadas o no pagadas… y ver si nos
puede ayudar también para preparar el sistema para la producción"*.

**Dónde**: Configuración → Mantención → **📥 Importar del CRM**
(`ImportarCRM.tsx`), solo con el permiso `mantencion` (el administrador). La
ruta es `/api/mantencion/importar`: `GET` es la vista previa, `PUT` sube el
Excel y `POST` importa. Qué entra y cómo calza cada cosa vive en
**`lib/importar.ts`**, pura y con pruebas.

### De dónde lee: tres pestañas de la planilla

El plan se arma desde **tres pestañas de la misma planilla**: así **lo que se
va a importar queda a la vista** y se puede corregir antes de apretar nada,
que es el control que pidió el cliente. Se leen por nombre de columna; las
columnas de más —las que sirven para revisar— se ignoran.

### El Excel se sube desde el formulario

La primera versión le pedía a quien importa subir el archivo en Google Sheets
(Archivo → Importar → *Insertar hojas nuevas*). El cliente lo ensayó y se
quedó ahí: *"en el formulario Ver qué entra cuando aprieto pide acceso a
Google Drive. No deja subir el Excel"*. Quien importa no siempre está en el
navegador con la cuenta de Google de esa planilla, y no tiene por qué.

- **⬆ Subir el Excel…** en la misma ventana: el navegador lee el archivo, el
  panel copia sus hojas a las tres pestañas —las crea si no están— y muestra
  la vista previa. **No importa nada**: eso sigue pidiendo *Revisé lo que
  entra*.
- **`lib/xlsx.ts` lee el `.xlsx` sin librería.** Un Excel es un zip con XML,
  y el navegador ya sabe descomprimir (`DecompressionStream`); lo que hace
  falta —los nombres de las hojas y el texto de cada celda— cabe en un
  archivo. Corre igual en Node, así que tiene pruebas, y **se comparó celda
  por celda contra tres archivos de verdad** (los dos que arma el script y el
  respaldo del CRM): calzan las 28.327.
- **Solo las tres hojas del importador** viajan al servidor, por su nombre;
  las demás se ignoran en el navegador. `hojasParaSubir()` vuelve a validar
  allá: nombres, la columna `Ref`, y un tope de tamaño que frena un archivo
  equivocado.
- **Reemplaza la pestaña entera** (`escribirBloque()`) de cada hoja que
  viene, y no toca las que no vienen: corregir el Excel y subirlo de nuevo
  deja lo último. **Cada celda se escribe como texto** (el `'` adelante): lo
  que queda en la planilla es lo que decía el Excel, sin que Sheets convierta
  `2026-12-05` en fecha ni lea `44.000` según su idioma.
- **Las fechas corregidas a mano se entienden** (`fechaDeCelda()`): además
  de `2026-12-05`, el día primero (`05-12-2026`, `5/12/2026`), que es como
  el Excel de revisión las muestra, y el número con que Excel guarda una
  fecha.
- **Queda en la bitácora** como *Subió el Excel para importar*, con cuántas
  filas por pestaña y sin nombres.
- **Lo de antes sigue sirviendo**: quien tiene la planilla abierta puede
  importar el archivo ahí y apretar *↻ Volver a mirar*. Va explicado en el
  `?` de la caja.

| Pestaña | Una fila es | Columnas que se leen |
|---|---|---|
| `Importar clientes` | una persona | `Ref`, `Nombre`, `Teléfono`, `Correo`, `Empresa del cliente`, `Vendedor`, `Notas` |
| `Importar cotizaciones` | una conversación a futuro | `Ref`, `Ref cliente`, `Estado`, `Fecha del evento`, `Periodo`, `Invitados`, `Tipo de evento`, `Vendedor`, `Notas`, `Productos` |
| `Importar reservas` (opcional) | un pedido del sitio viejo | `Ref` (el número del pedido), `Fecha`, `Nombre`, `Teléfono`, `Correo`, `Menú`, `Personas`, `Monto`, `Pago`, `Nota de pago` |

- **Las fechas van como `2026-12-05`.** `Productos` lleva un producto por
  renglón, `Producto | cantidad | precio | + IVA` (sin *+ IVA*, el precio
  trae el IVA). `Pago` es *Pagada* o *Por pagar*.
- **Los Excel los arma un script fuera del repositorio**, desde el respaldo
  del CRM y el export de pedidos que el cliente sube al chat. **Los datos de
  los clientes nunca pasan por el repo**, que es público.
- **Son pestañas de paso** (`DE_PASO` en `lib/produccion.ts`): *Dejar la base
  en cero* no las vacía ni las cuenta, y quien importa las borra al terminar.

### Cómo calzan las etapas del CRM

La decisión queda escrita **fila por fila en la columna `Estado`**, que se
puede cambiar en la planilla antes de importar. El panel acepta tres:

| En el CRM | Acá |
|---|---|
| Nuevo, Contactado | **Candidato**: preguntó y todavía no se le cotiza. Con su día, su periodo, o *Sin día todavía* |
| Cotizado | **Borrador**, con los productos y precios del CRM: se revisa y se manda desde acá |
| Ganado, con fecha a futuro | **Ganada**, con su reserva: toma cupo |
| Perdido, o con el evento ya pasado | solo la ficha, con su historia en la nota |

- **Nunca se importa nada como *Enviada***: echaría a correr la vigencia y
  contaría gente posible en el calendario por un link que el cliente no vio.
- **Toda persona con algo de Lo Pirque entra como ficha**, también las de
  eventos pasados y las perdidas. Las filas del CRM con el mismo teléfono o
  correo son una sola ficha.
- **Los productos pasan por `prepararLineas()`**, la misma función de una
  cotización hecha a mano: solo los menús suman personas, un producto de
  monto fijo va una vez y el show va incluido en un día público. Un nombre
  que no está en *Productos* entra como línea libre, y la vista previa lo
  dice.
- **Un producto que en el catálogo se llama un poco distinto calza igual**
  (`productoParecido()`). Lo pidió el cliente al ver la lista de los que no
  calzaban: *"si está arriendo del recinto, eso es claramente arriendo. Y si
  está el desayuno de campo, eso es desayuno… estos productos existen, solo
  tienen un poco otro nombre"*. Primero el nombre tal cual; si no:
  1. **un nombre dentro del otro** —*Desayuno de campo* con *Desayuno*,
     *Brasas* con *A Brasas abiertas*, *Taller de quesos* con *Taller de
     queso*—: todas las palabras de uno están en el otro, sin mirar el plural
     ni *de, del, la, y…*, con dos palabras de diferencia a lo más y ninguna
     que sea *sin* o *no* (*Barra abierta sin alcohol* no es *Barra
     abierta*);
  2. **un arriendo es el arriendo**: si el nombre dice *arriendo*, el
     producto de tipo Arriendo.

  **Siempre que calce uno solo**: con *Arriendo fin de semana* y *Arriendo
  día de semana* no se adivina, y entra como línea libre. Solo mira lo
  activo y que se puede cotizar. La línea queda con el nombre y las reglas
  del producto del catálogo, y **con el precio del CRM**. La vista previa
  dice cada calce con sus dos nombres —*Calzan con otro nombre: Brasas → A
  Brasas abiertas*—: es una adivinanza acotada, y se controla ahí. Para
  cambiar una, se escribe el nombre exacto en la columna `Productos`.

### Una ganada del CRM entra ganada

- **Necesita su día exacto y gente**: sin eso no hay dónde poner la reserva.
- **Su reserva es la de *Marcar ganada*** (`reservaDesdePresupuesto()`): el
  total negociado, al menú solo las líneas que son gente, y a nombre de la
  cuenta de su vendedor —o de quien importa, si el vendedor no tiene cuenta—.
- **Nace por pagar**: el CRM no dice qué pagó cada cliente. El anticipo se
  anota en la cotización, con su comprobante, y ahí pasa a abonada. **Hasta
  entonces no tiene la preferencia de quien pagó**: el sitio sigue ofreciendo
  ese día a quien paga ahora. La ventana lo avisa a la vista, antes y después
  de importar.
- **Si el día queda sobre su cupo, entra igual y se avisa antes de
  confirmar.** Es la salida de siempre: el panel lo muestra como sobrecupo y
  en la página del día se amplía. Dejarla afuera escondería un evento que sí
  viene.
- **Un día arrendado en exclusiva a otro no se pisa**: esa fila no entra.
- **No pasa por `/convertir`**: no pide anticipo ni contrato. Eso lo decide
  quien importa, que es el administrador, con el aviso a la vista y una
  casilla.

### Las reservas del sitio viejo

El sitio viejo vendía la fecha en la variante del producto, sin
`_booking_date`, así que el panel no ve esos pedidos (se decidió no enseñarle
el modelo viejo: *"se anotan a mano"*). El export de pedidos de Shopify trae
el día en el nombre de la variante y si está pagado: alcanza para **anotarlos
de una vez** en lugar de uno por uno.

- Entran como **reservas anotadas a mano** (`MANUAL-…`, sin modalidad), con
  su menú, su gente, su monto y *Pagada* o *Por pagar*. El número del pedido
  queda en la nota —`(LP1234)`— y es lo que evita anotarlo dos veces.
- **Las pagadas le llegan a pagos para revisar** (`marcasDePago()`), aunque
  importe alguien con `pagar`: importar en lote no es haber mirado cada pago.
- **Un día que no existe se crea privado**, como al anotar a mano
  (`diaParaReservaManual()`): el sitio no lo ofrece. Si se quiere seguir
  vendiendo, se pasa a público desde el calendario. La vista previa dice
  cuáles son.
- **El export de Shopify no trae las propiedades de línea**: los pedidos del
  modelo nuevo salen sin su fecha. No hacen falta: esos ya llegan solos.

### La ventana: ver antes de escribir

Muestra, sin datos de clientes —solo cuentas, días y números de fila—:

- **📥 Entra**: fichas, candidatos, borradores, ganadas y reservas; cuántas
  reservas entran pagadas, y lo que ya estaba y no se duplica.
- **A nombre de quién queda**: qué cuenta del panel calzó con cada vendedor
  del CRM (`cuentaDelVendedor()`: el nombre o el usuario exacto, el primer
  nombre si es de una sola cuenta, o **el apodo** —2026-11-22, lo pidió el
  cliente: la cuenta se llama *Caro* y el CRM dice *Carolina Rojas*—: cada
  palabra de la cuenta es el comienzo de una del nombre, con tres letras a
  lo menos y solo si calza una cuenta). *Sin cuenta* queda sin dueño: lo ven la
  gerencia y la administración.
- **Días que toman cupo**: uno por renglón, con su gente, si se abre privado
  y si queda sobre el cupo. Las reservas y las ganadas del mismo día, juntas.
- **Avisos**: las filas que no entran y por qué, por pestaña y número de
  fila.
- **Productos de las cotizaciones**: los que calzaron con un producto que se
  llama distinto, con los dos nombres, y los que no están en *Productos*.
- Arriba, **cuál planilla es** (`CualBase`, la misma pieza de *Dejar la base
  en cero*): *🔴 Producción* o *🧪 Versión de prueba*, con su nombre.
- No importa sin ***Revisé lo que entra***. A la izquierda del pie, lo de
  preparar: *⬆ Subir otro Excel*, *↻ Volver a mirar* —relee la planilla
  después de corregir algo ahí— y *Planilla ↗*.

### Cómo escribe, y por qué en ese orden

Fichas → líneas → cotizaciones (**las ganadas, como borrador**) → reservas
(las del sitio viejo y las de las ganadas, en una sola escritura) → días →
y recién al final **gana las ganadas** (`ganarImportadas()`), que les escribe
el estado, su reserva y qué se le hizo a su día.

- **Las líneas antes que las cotizaciones**: si se corta entremedio quedan
  líneas sin cotización, que nadie ve, y al apretar de nuevo se importa todo.
- **La reserva antes que el vínculo**, como en *Marcar ganada*: si se corta
  ahí, queda un borrador con su nota y una reserva que se ve. *Marcar ganada*
  la termina —encuentra esa reserva por su nota y no la duplica—, y al volver
  a mirar la ventana la nombra como pendiente.
- **Se puede apretar dos veces.** Una ficha calza por teléfono o correo; una
  cotización, por la referencia de su fila en la nota (`(CRM-0042-a)`); una
  reserva, por el número del pedido en la suya.
- **Todo en lote**: `agregarImportados()`, `agregarReservas()` y
  `abrirDiasSiHaceFalta()` leen cada pestaña una vez y escriben una vez.

### Lo de siempre

- **Lecturas de Google**: la vista previa, **una tanda** con las pestañas
  subidas (diez pestañas en un `batchGet`); antes de subirlas, una más para
  mirar la lista de pestañas (`npm run lecturas`: 2). Subir el Excel gasta
  dos tandas —lo del panel antes de escribir y las tres pestañas después— y
  dos escrituras por pestaña. Importar gasta unas ocho. **De paso, una tanda que pregunta por varias pestañas que no existen
  mira el libro una sola vez** (`nombreReal(…, reciente)` en `sheets.ts`):
  gastaba una lectura por cada una.
- **Ningún permiso cambió.** `mantencion` sigue siendo del administrador.
- **Ninguna columna nueva.** Las tres pestañas son de paso.
- **Importar va después de la base en cero**: lo importado es justo lo que
  ese botón borra (clientes, cotizaciones, reservas).
- **Ayuda**: el `?` de Configuración lo explica; cada caja de la ventana
  tiene su `?`.
- **Ventanas**: escena nueva `v-importar-crm` (634px a 1280×650, con el Excel recién subido). Son 45.
- **Probado en el panel de ejemplo**, con gente inventada: entran 5 fichas, 3
  candidatos, 1 borrador, 2 ganadas y 4 reservas; una ficha que ya estaba no
  se duplica; un vendedor sin cuenta se dice; las dos ganadas quedan
  *Ganada* con su reserva —una crea su día privado y la otra deja el domingo
  con 19 personas sobre el cupo, que el calendario muestra como sobrecupo—;
  la reserva pagada queda anotada y sin revisar. Al volver a mirar no hay
  nada que importar, y apretar de nuevo responde 409. La gerencia y pagos
  reciben 403.

### Lo que no hace, a propósito

- **No importa cobros.** El CRM no enlaza sus pagos con cada cliente; lo que
  se pagó se anota en la cotización, que es donde vive el comprobante.
- **No marca exclusivo ningún día**: el CRM no lo dice. Se marca en la
  cotización.
- **No trae Calicanto ni otros lugares**: se pidió solo Lo Pirque. Quedan en
  el Excel de revisión.
- **No le enseña al panel el modelo viejo de Shopify**: los pedidos del sitio
  viejo entran una vez, por esta pestaña, y los nuevos siguen llegando solos.

## Clientes: Míos / Todos (2026-11-22)

Lo pidió el cliente después de importar: *"cuando uno entra a clientes, se
debería también poder filtrar por todos, míos… por lo menos poder filtrar
por los míos al tiro y buscar"*. Con el CRM importado la lista pasa de un
puñado a más de cien fichas.

- **Dos pastillas al lado del buscador**, *👤 Míos* y *👥 Todos*, con cuántos
  son: las mismas piezas de Cotizaciones y del sobrecupo (`BotonMias`,
  `BotonTodos`).
- **Míos** son los clientes que la cuenta creó o a los que les cotizó: la
  misma cuenta de `privacidad.ts` (`clientePropio()`). `/api/clientes` manda
  solo sus ids (`mios`), de lo que ya leía: ninguna lectura más.
- **Parte en *Míos*** si la cuenta tiene alguno, y si no, en *Todos*.
- **Se ve siempre, también con *Míos (0)*** (cambió el mismo día, lo marcó el
  cliente: *"falta aún el filtro míos en clientes"*). Al principio no se
  dibujaba si la cuenta no tenía ninguno o si eran todos, porque no separaba
  nada; pero después del importe las fichas quedaron a nombre de los
  vendedores del CRM, y a quien no tiene ninguna el filtro le parecía que
  faltaba. Ahora es igual que *Mías / De todos* de Cotizaciones, que no se
  esconde: el *0* también dice algo. En *Míos* sin ninguno, la lista dice
  *Todavía no tienes clientes tuyos… Mira en Todos*.
- **El buscador busca dentro de lo que se mira**; sin calce en *Míos* dice
  *Ninguno de los tuyos calza… Mira en Todos*.
- En el celular el buscador ocupa su fila y las pastillas van debajo.
- *Mejores clientes* y otros filtros quedaron para después: el cliente lo
  dejó como idea.
- **Ayuda**: el `?` de Clientes lo dice. **Ningún permiso cambió.**
- Probado en el panel de ejemplo a 1280 y 393: el vendedor ve 4 en *Míos* y
  6 en *Todos*; pagos y el administrador, que ahí no crearon ninguno, ven
  *Míos (0)* y parten en *Todos*.

## La agenda del vendedor: notas, próximo contacto y lo prometido (2026-11-23)

Lo pidió el cliente: *"pensar ese sistema para el vendedor, cómo dejar sus
notas y cómo organiza sus recontactos para un posible cliente. Diariamente
las notas se ingresan en un formulario intuitivo y luego se ordena
automáticamente por fecha… y luego poder elegir en qué fecha recontactar al
cliente y… que muestra las cotizaciones que se deberían redactar y su fecha
límite"*. Se le propuso y decidió tres cosas: *"las notas solo ve el
vendedor y la gerencia. Fusionamos esperando respuesta… y que el vendedor
elige nomás"* (el plazo para redactar, sin un valor por defecto).

**Las notas** (`lib/notas.ts`, pestaña nueva `Notas`):

- **Una fila por nota**: `ID`, `ID Presupuesto` (el grupo de alternativas:
  la A y la B son la misma conversación), `ID Cliente`, `Cuándo` (lo pone el
  servidor), `Quién`, `Medio` (*Llamada · WhatsApp · Correo · Reunión*, o en
  blanco) y `Nota`. **La pestaña se crea sola la primera vez que se abre
  Cotizaciones** (`leerNotasOCrear()`): una tanda que pregunta por una
  pestaña que no existe gasta una lectura más mirando el libro, y mientras
  nadie anotara, abrir Cotizaciones habría costado dos lecturas en vez de
  una.
- **No se borran**: son la historia con ese cliente. Su autor la corrige el
  mismo día (`sePuedeCorregir()`).
- **Las leen el vendedor de la cotización y la gerencia**
  (`puedeVerNotas()`, `notasVisibles()`): el servidor solo manda esas. **El
  administrador también**, porque es la cuenta que lo puede todo. Pagos,
  operaciones y los demás vendedores no ven el texto, y anotar les responde
  403. El texto no va a la bitácora: ahí lo leen otros roles.
- **Dónde**: *🗒 Notas · N* en la ventana de cotizar, en la fila de los
  pasos, con el próximo contacto al lado (*📞 lun 16 nov*). Abre
  `NotasCotizacion`: en el computador, a la izquierda **Anotar** —medio, qué
  conversaron y *Volver a contactarlo* (`ElegirFecha`)— y a la derecha lo ya
  conversado (`HistorialNotas`), por día y la más nueva primero. Se anota con
  *Anotar*, como un mensaje: una nota es algo que pasó, no un campo que se va
  editando (por eso no se autoguarda). Lo escrito sin anotar queda en el
  navegador (`localStorage`) y vuelve al abrir.
- **En *Clientes***, la ficha abierta trae *🗒 Notas · N*, plegado, con el
  historial de todas sus cotizaciones (solo las que esa cuenta lee).

**El próximo contacto** (`Recontactar el`, columna nueva al final de
`Presupuestos`): lo escribe solo `/api/presupuestos/notas`, en todas las
alternativas vivas del grupo. Anotar una conversación pone además `Último
seguimiento` en hoy, que posterga el recordatorio de siempre. Si ese día ya
llegó y la cotización cambia de etapa (se manda, pasa a negociación), ese
cambio fue el contacto: se borra y vuelve el recordatorio de siempre. Se
elige de hoy en adelante y, si hay evento, antes de él.

**Lo prometido** (`Redactar antes del`, la otra columna nueva): en el paso
Evento, mientras la cotización es candidato o borrador, *✍ Prometiste
mandarla antes del* con la misma pieza. Sin valor por defecto: lo elige el
vendedor. Se cumple al mandarla.

**La agenda** (`lib/agenda.ts`, pieza `Agenda`), una fila por grupo:

- **📞 Contactar**: el día elegido (`proximoContacto()`) o, si no hay, **el
  recordatorio de siempre de *Esperando respuesta***, que se fusionó acá
  (`seguimientoDe()`: sin respuesta a los días de Configuración, el evento
  cerca sin ganar, el contrato que no vuelve firmado). Mira hasta 7 días
  adelante.
- **✍ Por redactar**: los candidatos y borradores, por su plazo; los sin
  plazo al final, plegados.
- **Cada fila tiene sus botones**: *📝 Anotar*, *✍ Redactarla* (abre el paso
  Productos), *Está negociando*, *✓ Se ganó*, *📎 Sí: subir el firmado* y
  *✕ Se cayó…*. *Sigue esperando* pasó a ser *Anotar*; queda solo para quien
  toca la cotización pero no lee sus notas.
- **Dónde**: en *Tus pendientes*, la pastilla *🗓 N para hoy en tu agenda*
  (lo de hoy y lo atrasado, de las cotizaciones propias), y en *📋 Lista* la
  tarjeta **🗓 Agenda** —antes *Por seguir*— que muestra la agenda entera de
  lo que se mira (no sigue al mes de arriba). Arriba, el avance: *Hoy te
  quedan N* y *✓ N conversaciones anotadas hoy*.
- **El próximo paso de cada fila de la Lista** lo dice: *contactar hoy*,
  *contactar: atrasado 2 días*, *📞 contactar el lun 16 nov*, *mandarla hoy*,
  *✍ mandarla antes del …*. La tarjeta del día en el calendario dice
  *! contactar hoy* (antes *! esperando respuesta*).
- `EsperandoRespuesta.tsx` se borró.

**Lo de siempre**:

- **Lecturas de Google**: ninguna más en las pantallas. `Notas` entra en la
  tanda de `/api/presupuestos` y de `/api/clientes`. Anotar lee una tanda y
  escribe la nota y las filas del grupo que cambian.
- **Ningún permiso nuevo**: anotar pide `presupuestos` y ser el vendedor de
  esa cotización o la gerencia.
- **Dejar la base en cero vacía `Notas`** (`SE_VACIAN`): son de las
  cotizaciones y los clientes que se borran.
- **Ayuda**: el `?` de Cotizaciones (paso Cliente y la agenda) y los nuevos
  `agenda`, `notas`, `redactarAntes` y `listaAgenda` (reemplazan a
  `esperandoRespuesta` y `listaPorSeguir`); `seguimiento` y
  `seguimientoDias` ya no dicen *Sigue esperando*. Fotos rehechas:
  `ven-envio` y `ger-cobros` (llevan *🗒 Notas*) y `ven-cotizar`.
- **Ventanas**: `v-notas` (478px a 1280×650, con dos notas) y
  `v-cotizar-2-evento-candidato` (530px, con el plazo; son 57); la pantalla
  `cotizaciones-agenda` entra en la prueba de espacio. La prueba de
  alineación ya no cuenta un campo transparente (el calendario detrás de
  *📅 Elegir…*).
- **El panel de ejemplo** trae dos notas de Jorge con Andrés Pino, un
  próximo contacto el lunes 16 y dos plazos prometidos (Felipe Ortúzar hoy,
  Inmobiliaria Cordillera ayer).
- **Probado en el panel de ejemplo**, como vendedor: desde la agenda se anota
  una llamada a Felipe Ortúzar con *Mañana* —queda la nota, el próximo
  contacto y el último seguimiento de hoy, y la agenda suma *✓ 1
  conversación anotada hoy*—; la gerencia ve las tres notas y pagos y
  operaciones ninguna; pagos recibe 403 al anotar y una fecha pasada, 400.

### *📅 Elegir…* no abría el calendario (2026-11-23)

Lo encontró el cliente en producción, en la ventana de notas: *"no me abre
el calendario para anotar fecha de recontacto"*. Dos cosas, las dos de
`ElegirFecha` (la misma pieza en las notas y en *✍ Prometiste mandarla
antes del*):

- **El calendario**: *📅 Elegir…* es un campo de fecha transparente encima
  del botón. **En Chrome, apretar un campo de fecha solo lo enfoca**; el
  calendario se abre con su ícono, que acá no se ve. Ahora el clic llama a
  `showPicker()` (`abrirCalendario()`); en Safari ya se abría solo. Lo que
  midió la prueba —que el botón esté y no corra a sus vecinos— no podía
  verlo: se probó apretándolo, con `showPicker` contado.
- **Los atajos desaparecían con el evento mañana**: el próximo contacto va
  antes del evento, y *Mañana*, *En 3 días* y *En una semana* caían ese día
  o después. Quedaban solo *Elegir…* y *Sin fecha*, que es lo de la foto.
  Ahora, si ningún atajo cabe, aparece **Hoy**.
- **Probado en el panel de ejemplo**, como vendedor: en Andrés Pino,
  *📅 Elegir…* llama al calendario una vez; con el evento de Felipe Ortúzar
  movido a mañana (solo en la respuesta, sin escribir), los atajos son *Hoy
  · 📅 Elegir… · Sin fecha*.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describe cómo se abre el calendario.

### La última nota, en *Seguimiento y envío* (2026-11-23)

Lo pidió el cliente con una foto del paso Envío, donde la caja rosada tenía
espacio abajo: *"podías dejar… la última nota que escribió el vendedor. No
todas las notas, sino solo la última. Y en ese lugar también mostrar cuándo
debería recontactar de nuevo y cuántos recontactos hubo"*.

- **Al pie de *Seguimiento y envío*** (`LoConversado` en
  `CotizacionDialogo`): *CONTACTOS · 3* con su `?` y **📝 Anotar** (abre la
  ventana de notas), el próximo contacto con **la misma frase y el mismo
  color de la agenda** (`agendaDe()` + `fraseDe()`: *📞 Contactar el lun 16
  nov*, *Quedaste en contactarlo hoy*…), y la **última nota** —día, medio,
  quién y el texto, en dos renglones en el computador y tres en el celular—.
  Las demás siguen en *🗒 Notas*. Sin día ni recordatorio: *Sin próximo
  contacto: elígelo al anotar*.
- **Quién ve qué**: la nota y la cuenta, quien lee las notas (su vendedor y
  la gerencia); el próximo contacto, todos los que abren la cotización —el
  rótulo dice *PRÓXIMO CONTACTO*—. Es el mismo reparto de siempre.
- **Para que la ventana siguiera cabiendo** (con una cotización mandada
  medía 736px a 1280×650), solo en el computador: ***Mandarla de nuevo* se
  pliega tras *📤 Mandar…*** —**desde el 2026-12-02, *👁 Ver la cotización* a
  la vista y *📤 Mandar de nuevo***, ver abajo—, como *Recordarme* (ya se mandó: es lo
  secundario); *Enviada el lun 9 nov · vigente hasta el mar 24 nov* va con
  el día corto y en un renglón (también en el celular); y el resumen de
  *Recordarme* dice *5 días sin respuesta · 14 antes del evento*, en un
  renglón. Mide **615px** (era 612 antes de la caja).
- **De paso, el `?` que salía solo** bajo el título *Seguimiento y envío*
  (en un borrador, la fila de *Están negociando* quedaba sin botones y con
  su `?` solo): ese `?` (*En qué va*) explica el camino de arriba, así que
  va pegado a su último paso (`Camino`, en los pasos 4 y 5), y la fila se
  dibuja solo cuando tiene botones.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** **Ayuda**:
  `notas` y `estadoCotizacion`; fotos rehechas: `ven-envio`, `pag-cobros` y
  `ger-cobros`.
- **Probado en el panel de ejemplo**, como vendedor: Andrés Pino dice
  *CONTACTOS · 2*, *Contactar el lun 16 nov* y la nota de Jorge; *📝 Anotar*
  desde la caja suma una por WhatsApp y la caja queda en *CONTACTOS · 3* con
  la nueva. Pagos ve solo *PRÓXIMO CONTACTO*.

## *✎ Editar cliente*, desde la cotización (2026-11-23)

Lo pidió el cliente: *"agregar botón editar cliente en cotización"*. Para
corregir un teléfono, un correo o el RUT de quien se está cotizando había que
cerrar la cotización, ir a *Clientes*, buscarlo y abrir su ficha.

- **Dónde**: en el paso Cliente, en la caja verde del cliente elegido,
  ***✎ Editar cliente*** (44px, secundario: el relleno de ese paso sigue
  siendo *Ir al paso 2*). Abre una ventanita con la ficha.
- **Es la misma ficha de *Clientes***: los campos y su guardado salieron de
  `ClientesEditor` a una pieza, **`EditarCliente`** (con `CamposCliente`, que
  también arma el formulario de un cliente nuevo). Todo se guarda solo, con
  *✓ Guardado* a la vista; **el nombre se confirma** con *Guardar el nombre*,
  que corrige también sus cotizaciones y reservas, como siempre.
- **En la ventana**, la ficha va en su marco de grupo (*👤 Andrés Pino · se
  guarda en su ficha*), con los campos de a dos y las notas al lado del giro,
  y *✓ Listo* al pie. *✓ Listo* va relleno salvo que haya un nombre por
  confirmar: ahí el relleno es *Guardar el nombre* (un solo botón relleno).
- **Quién**: quien tiene el permiso `clientes` (el administrador,
  operaciones, pagos, la gerencia y el vendedor) y puede tocar la
  cotización. **Ningún permiso cambió**: el servidor sigue comprobando que la
  ficha sea de quien la edita (`/api/clientes`, PATCH). La de un cliente de
  otro vendedor llega tapada (🔒) y el botón no se dibuja.
- **Los datos de facturación se mantienen al día**: si en la ficha cambian la
  empresa, el RUT, el giro o el domicilio, la cotización toma lo nuevo. Si
  no, al guardarla volvería a escribir en la ficha lo de antes (`guardar()`
  le manda a la ficha lo que tiene en *Datos de facturación*).
- **Al cerrar la cotización la lista se vuelve a leer**, con el nombre nuevo.
- **El autoguardado por ficha manda lo pendiente una sola vez al cerrarse**
  (`usarGuardadoPorFicha`): al desmontar se apagan sus relojes. Antes un
  cambio escrito justo antes de cerrar se podía mandar dos veces; con la
  ficha en una ventana, que se desmonta al cerrarla, pasaba seguido.
- **De paso**: la línea del N° de la cotización (*Para … · total · ✓
  Guardado*) era un párrafo con otro adentro, y React lo marcaba como error
  de HTML. Pasó a `div`; se ve igual.
- **Medidas**: la ventana mide 505px a 1280×650 (escena
  `v-cotizar-editar-cliente`; son 55) y 834px en el celular. El paso Cliente
  no crece: el botón va en la fila del cliente.
- **Lecturas de Google**: ninguna más al abrir. Cada guardado es el PATCH de
  siempre de `/api/clientes`.
- **Ayuda**: el `?` de Cotizaciones (paso Cliente) y el de Clientes. Ninguna
  foto cambia: la de cotizar parte sin cliente elegido.
- **Probado en el panel de ejemplo**, como vendedor: el domicilio se guarda
  solo y llega a *Datos de facturación* del paso Envío; cambiar el nombre
  pide confirmación y la caja verde queda con el nuevo; la ficha en el
  servidor queda con los dos cambios. El botón se ve para el administrador,
  pagos, la gerencia, operaciones y el vendedor.

## Los encargados mandan el link personal (2026-11-23)

Lo pidió el cliente: *"agregar enviar link personal a encargado de turno"*.
El encargado de turno es quien está con la gente el día del servicio, y a
quien le dicen *"no me llegó el link"* o *"perdí el teléfono"*; hasta ese
día tenía que pedírselo a pagos.

- **Permiso nuevo, `enviarLink`**: crear el link si no tiene, copiarlo y
  renovarlo, en la ficha de un trabajador (*Equipo*) y de un colaborador
  (*Extras*). Lo tienen el encargado de turno, el de operaciones, pagos, la
  gerencia y el administrador.
- **Quitarlo sigue en `links`** (el administrador, pagos y la gerencia), y
  también los links de vendedores y socios. Es el mismo reparto de la
  planilla semanal, que el encargado crea y renueva pero no apaga. A quien
  no tiene `links` no se le dibuja *Quitar link* (`quitarLinks`, que mandan
  `/api/equipo` y `/api/extras`), y la ruta le responde 403.
- **El de operaciones también**, sin que el cliente lo nombrara: su rol dice
  *"lo del encargado de turno, más…"*, y darle algo solo al de turno lo
  dejaba al revés. Una prueba fija ahora que operaciones puede todo lo del de
  turno. Se le dijo al cliente.
- **No le abre nada que no vea**: la página del link muestra los turnos de
  esa persona y lo que se le pagó, y los encargados ya llenan la ficha
  completa (`sueldos`) desde el 2026-11-12.
- **Crear no pisa un link que ya existe** (`/api/equipo/link` y
  `/api/extras/link`): devuelve el mismo. Así nadie deja inservible el de
  otro por apretar dos veces o con la pantalla vieja; cambiarlo es
  *Renovar*. Vale para todos.
- **Guardar la lista no escribe tokens de quien solo los manda**: el `PUT`
  de `/api/equipo` acepta el token del navegador solo con `links` (con él se
  podía dejar en blanco, o sea apagarlo); los demás arrastran el guardado.
  En Extras ya no se aceptaba de nadie.
- **La vista gerencia no da `enviarLink`** (`NO_SE_LEE_CON_GERENCIA`): es
  acceso, no información.
- **Ayuda**: el `?` del link en Equipo (*Crear link personal* ya no existía
  como botón: es *Copiar link personal*) y el de Extras dicen quién lo
  quita; la lista de lo que puede cada rol sale sola de `PERMISOS`, y se
  corrigió la frase de los dos encargados (`roles.ts`: el de turno no cotiza,
  y corregir un día ya no es solo del de operaciones). Ninguna foto cambia:
  las misiones del encargado no muestran la ficha.
- **Lecturas de Google**: ninguna más. **Ninguna columna nueva.**
- **Probado en el panel de ejemplo**, como encargado: recibe los tokens, ve
  *Copiar link personal* y *Renovar* sin *Quitar link* (a 1280 y a 393, en
  Equipo y Extras); crear sobre uno existente devuelve el mismo, renovar da
  uno nuevo, quitar responde 403, y guardar la lista con el token en blanco
  no se lo borra a nadie. Pagos sigue viendo y usando *Quitar link*.

## La tarjeta del día: el tiempo no baja de renglón (2026-11-22)

Lo marcó el cliente con una foto del panel de verdad: en un día con *150/150
personas*, la pastilla del tiempo bajaba a otro renglón y la barra, las
pastillas del pago y los botones quedaban más abajo que en la tarjeta de al
lado. De ahí salió la regla *las tarjetas de una fila van parejas por
dentro* (arriba).

- **En el computador la fila del número no se dobla** (`TarjetaDia`): el cupo
  —lo que va después de la barra— va a 15px y lo tomado sigue a 22, así que
  caben tres cifras por lado, la palabra *personas* y el tiempo en los 238px
  de la tarjeta. Si aun así faltara ancho, se recorta la palabra; nada baja.
- **La fila mide siempre 24px**, con o sin pastilla del tiempo: hoy y los
  días sin pronóstico quedaban un pixel más arriba.
- La pastilla del tiempo no se encoge (`shrink-0` en `Clima`).
- **El celular no cambió**: todo va con `lg:`.
- **Lo mide `revisarTarjetasParejas()`** (`pruebas/alineacion.mjs`), al final
  de `npm run ventanas`: con pronóstico en todos los días y un cupo de 150
  lleno en uno de cada dos, la barra de cada tarjeta de una fila tiene que
  estar a la misma altura. Antes del cambio daba dos alturas.
- Medido a 1024, 1280 y 1440px: todas las filas parejas.

## El calendario de Cotizaciones con *Mías*: solo tus días (2026-11-22)

Lo pidió el cliente: *"cuando veo el calendario y aprieto mías, igual debería
solo mostrar los días mías, no solo en la lista. Ese filtro."* Con *👤 Mías*,
las tarjetas ya mostraban solo lo suyo, pero el calendario seguía dibujando
todos los días abiertos del local, casi todos con *nada cotizado*.

- **Con *Mías*, salen solo los días con algo de la cuenta**: lo que ella ve
  en su tarjeta (`seVeEnLaTarjeta`: lo mandado, una ganada o lo suyo sin
  mandar). **Con *De todos***, como antes: también los días abiertos vacíos,
  para cotizar en uno.
- **El vendedor parte en *Mías***, así que ve su calendario corto; para
  cotizar en un día sin nada suyo, *De todos* o *+ Cotizar*. Sin nada suyo
  en las semanas que se ven, el aviso lo dice.
- En el ejemplo, el vendedor ve 4 días con *Mías* y 13 con *De todos*.
- **Ayuda**: el `?` de Cotizaciones lo dice. Ninguna foto de las misiones
  cambia (la de cotizar abre la ventana, no mira el calendario).
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## La ventana de cotizar, con marcos de grupo (2026-11-22)

Lo pidió el cliente con una foto del paso 3: *"en cotizaciones no estamos
cumpliendo aún con todas las reglas y de diseño, de distribución de datos, de
poner cómo ponemos los marcos, tarjeta principal, las informaciones adentro
tienen otro marco. Por ejemplo, para distinguir mejor entre sección menú,
sección extras, aplicar todas las reglas… en todos los formularios de la
cotización"*. Es la regla *el marco de la tarjeta manda sobre lo de adentro*,
que ya regía en la ventana del equipo, llevada a los cinco pasos.

- **`marcoGrupo` ganó el color** (`TarjetaLista`): `marcoGrupo('verde' |
  'cielo' | 'rosa' | 'ambar' | 'morado' | 'oro')`, además de `true` (el ámbar
  de *falta gente*) y `false` (neutro), que siguen igual en el equipo y los
  extras. Es el mismo marco —3px, el tono fuerte, el fondo apenas teñido— con
  el color que ya decía de qué se trata cada sección.
- **`Seccion` e `Hito` son marcos de grupo**: *Documento*, *El pago*,
  *Seguimiento y envío*, *El contrato* y el *Próximo paso* pasaron de 2px
  claros a 3px en su tono, y su título de 15px en mayúsculas a `TITULO_GRUPO`
  (16px en negrita), como el nombre de un puesto. Lo de adentro —botones,
  campos, la caja de la factura, *Cambios de fecha y cancelación*— conserva
  su borde fino.
- **Paso 1**: la lista de clientes va en un grupo *Clientes*, con el
  buscador y *+ Cliente nuevo* en su primera fila, y cada cliente es una
  tarjeta de adentro (`marcoTarjeta(…, dentro)`, verde la elegida). *Cliente
  nuevo* es un grupo dorado.
- **Paso 2**: las dos columnas son dos `Seccion` —*📅 Cuándo y a qué hora* (hasta el 2026-12-02, *Cuándo y cuántos*) y
  *🎉 El evento*— del mismo alto.
- **Paso 3**: *Menús* y *Extras y arriendo* son **dos grupos**, cada uno con
  su nombre en negrita a la izquierda de sus botones; *En la cotización* es
  el tercero, con el título en la cabecera de la tabla (donde decía
  *Producto*), cada línea como tarjeta de adentro, y el descuento y el total
  al pie, bajo una raya. *¿El día es exclusivo?* es un grupo morado.
- **Para que el paso 3 siguiera cabiendo**, los botones de productos tienen
  8px de aire a los lados en el computador (eran 12): con el marco, la fila
  de *Menús* se partía en dos y la ventana medía 654px.

**Las medidas** (`npm run ventanas`, 1280×650 y en el celular a 393):

| Paso | Computador antes → ahora | Celular antes → ahora |
|---|---|---|
| 1 · Cliente | 429 → 453 | 752 → 822 |
| 1 · Cliente nuevo | 428 → 431 | 643 → 646 |
| 2 · Evento | 471 → 530 | 1.079 → 1.284 |
| 3 · Productos | 533 → 604 | 2.173 → 2.270 |
| 4 · Envío | 627 → 625 | 2.845 → 2.840 |
| 5 · Contrato | 622 → 620 | 2.088 → 2.088 |

Todo sigue cabiendo en 1280×650. **El celular crece en los pasos 1 a 3**, a
propósito: el marco y su título son el formato, no una cosa del computador.

- **Ayuda**: las fotos de las misiones que muestran la ventana se rehicieron
  (`ven-cotizar`, `ven-envio`, `pag-cobros`, `ger-cobros`); `ven-cotizar`
  pide 920px de alto, porque la lista de clientes creció. Ningún texto de
  ayuda describe los marcos.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

**Y las ventanitas que se abren desde la cotización** (el mismo día; se le
preguntó al cliente y dijo *"sí, ponle marco también a las ventanitas"*).
Cada una agrupa lo suyo en un marco de grupo con su título en negrita, y los
botones van fuera, al pie:

| Ventanita | El marco |
|---|---|
| *¿La mandaste?* | rosado (el envío), con la pregunta como título |
| *¿Marcarla ganada?* | verde, *Al marcarla ganada*; el aviso de sin anticipo, en su grupo ámbar |
| *Datos de facturación* | neutro, con el nombre del cliente: se sabe de quién es la ficha |
| *Corregir la ganada* (`CorregirGanada`) | neutro, *¿Qué pasó?*, con las salidas como botones de adentro |
| *Cancelar el evento* (`CancelarEvento`) | cielo, *Lo que dice el contrato*, y neutro, *Al cancelar*; en el computador, lado a lado |
| *Cambiar vendedor* (`CambiarVendedor`) | neutro, *Pasa a* |
| *Agregar socio comercial* (`AgregarVendedor`) | sus tres pasos, cada uno un grupo; es la misma ventana de *Agregar vendedor* en Vendedores |
| *Lo que cambia* al corregir un día cerrado (`PieCorreccion`) | ámbar. **Es la misma pieza en el equipo, los extras, las reservas y la cotización ganada**, así que cambió en todos |

- ***Cancelar el evento* no cabía**: con los marcos medía 797px a 1280×650,
  y antes tampoco cabía —no estaba en la prueba—. En el computador es ancha
  (`lg:max-w-4xl`), con los dos grupos lado a lado, y la explicación de la
  devolución pasó a su `?`: 518px.
- **Tres escenas nuevas en `npm run ventanas`**, que no estaban medidas:
  `v-cotizar-la-mandaste` (238px), `v-cotizar-corregir-ganada` (572) y
  `v-cotizar-cancelar-evento` (518). Son 49. *¿Marcarla ganada?* no tiene
  escena: ninguna cotización del ejemplo está lista para ganar sin anotar
  antes un pago, y una escena no escribe. Medida a mano, con un anticipo
  anotado en la copia de prueba: 248px.
- Con el grupo, *Agregar vendedor* pasó de 469 a 499px y *Cambiar vendedor*
  de 307 a 341; la ventana del equipo de un día cerrado corrigiendo, 622.
  Todo cabe; las dos anotadas en `NO_CABEN` no crecieron.

## La lista de cotizaciones, por fecha del evento y con el año (2026-11-22)

Lo pidió el cliente mirando Cotizaciones → *📋 Lista* en producción, con lo
importado del CRM: *"no se deberían principalmente ordenar por el vendedor,
sino en la vista de todas, se deberían ordenar por fecha de evento. Y luego
yo puedo filtrar arriba por vendedor"*, y *"escribe la fecha mejor en una
versión más corta con el día, pero incluyendo el año también"*.

- **El orden** (`ordenarLista()` en `lib/listaCotizaciones.ts`): **por fecha
  del evento en todos los estados**, de la más próxima a la más lejana, y
  las que solo tienen periodo al final. Antes, en *En carrera*, *Esperando
  respuesta* y *Negociando* lo urgente iba arriba sin importar la fecha, y
  *Ganadas* iba por el día en que se ganó; entre iguales quedaba el orden de
  la planilla, que después de importar venía agrupado por vendedor.
- **El mismo día**: primero lo urgente (lo que el próximo paso dice en rojo
  o ámbar), después **por el nombre del cliente** y recién al final por N°.
  No por N° antes: lo importado tiene los N° en el orden en que entró, y eso
  lo volvía a juntar por vendedor.
- **Lo de un vendedor** se mira con *👤 Por vendedor…*, que ya estaba arriba.
- **La fecha de cada fila es *SÁB 21 nov 2026***: la misma pieza de los
  calendarios (`FechaDia`, `tamano="aviso"`) con el año (`conAno`, nuevo),
  porque la lista mezcla años. El lector de pantalla oye *sábado 21 de
  noviembre de 2026*. Antes decía *Sábado 21 de noviembre*, sin año.
- **Se llevó a su parecido**: el historial de cotizaciones en la ficha de un
  cliente (`ClientesEditor`) muestra la fecha igual. Los avisos con
  `conMes` (*DOM 8 nov*) no cambian.
- **Ayuda**: el `?` de Cotizaciones dice el orden. Ninguna foto cambia: la
  de la lista no está entre las misiones.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

**Y *Ganado por mes* pasó a decir de quién es** (el mismo día, en un PR
aparte). El cliente lo encontró confuso: *"esto significa que lo que sale en
este ganado es lo que ganó la persona que se eligió como filtrado… no se
entiende rápido. El título debería ser entonces distinto y probable también
hasta el lugar"*. Era eso: sigue a *De quién* y no al periodo de arriba, y
nada en la pantalla lo decía.

- **El título dice de quién es**: *Ganado mes a mes · Todo el equipo*; con
  *Mías*, o para un vendedor, *· Tuyas*; con un filtro, *· Jorge* o el
  nombre del socio (los dos, si están los dos).
- **Sale solo mirando *Todo***. Con *Mes* o *Semana* no se dibuja: el
  periodo no lo movía, y lo ganado en ese periodo ya lo dice la tarjeta
  *Ganado*. Así nada en la pantalla contradice al periodo de arriba.
- **El `?`** dice que cuenta el día en que se marcó ganada (no el del
  evento) y que **lo importado del CRM cuenta el día en que se importó**:
  en producción, las ganadas del CRM salen en noviembre de 2026.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## La línea de la fecha: *HOY* no baja el estado (2026-11-22)

Lo marcó el cliente con una foto de Cotizaciones, el domingo 22 —hoy y
exclusivo—: *"El hoy hace que exclusivo baja una fila. Lo he mencionado en
este chat, lo he mencionado en Fable… debería ser regla y parece que se
anotó, pero aquí veo que no se cumple."* La regla estaba (*las tarjetas de
una fila van parejas por dentro*); la prueba no lo veía.

**Qué pasaba**: en el computador, la línea de la fecha de la tarjeta
—*DOM 22* con su pastilla *HOY*, y a la derecha *🟣 EXCLUSIVO*— llevaba
`lg:flex-wrap`. Con hoy y la palabra más larga pedía 220px en una tarjeta de
214–216, y el estado bajaba a otro renglón: todo lo de abajo quedaba corrido
respecto de las tarjetas vecinas. Igual en Reservas (`TarjetaDia`) y en
Cotizaciones (`CotizacionesVista`), que son la misma pieza.

**Qué hace ahora**, solo desde 1024px (`lg:`):

- **La línea no se dobla**: sin `flex-wrap`.
- **Cede el aire, no la letra** (regla: *cede lo secundario*): la tarjeta
  pasa de 10 a 8px de relleno a los lados; dentro de la fecha, 4px entre las
  piezas en vez de 6; la pastilla *HOY* rellena, 4px a los lados (su borde
  es del mismo color, así que se ve igual de holgada); el punto del estado
  a 13px; y el espaciado de las letras en mayúscula (*DOM*, *HOY*,
  *EXCLUSIVO*) pasa a normal. **Toda la letra sigue en 13px o más.**
- **El peor caso pide 205px** —*DOM*, *HOY* y *EXCLUSIVO*— y caben 218 a
  1024px y 220 desde 1280: sobran 13 y 15. El margen es a propósito: el
  panel usa la letra del sistema, y en un Mac es unos 8px más ancha en esta
  línea que la Inter de este entorno (medido sobre la foto del cliente).
- **Es la misma pieza en los cuatro calendarios**: `FechaDia` y `MarcaAhora`
  también achican su espacio en Turnos y Extras, donde solo ayuda.
- **La tarjeta de hoy mide un renglón menos** (17px) cuando era la que
  doblaba.
- **El celular no cambió**: ahí el punto va sobre la palabra y sobran 78px;
  medido antes y después a 393px, igual.

**La prueba, para que no vuelva** (`revisarLineaDeLaFecha()` en
`pruebas/alineacion.mjs`, dentro de `npm run ventanas`):

- Pasa por cada línea de la fecha (`data-linea-fecha`) de Reservas y
  Cotizaciones, con **hoy exclusivo** puesto a mano en la escena, y falla si
  la fecha y el estado no van en el mismo renglón.
- **Mide el peor caso, no el que tocó**: en cada línea prueba los siete
  nombres de día con cada palabra de estado y exige que sobren 10px. El
  reloj del ejemplo es un viernes, y *VIE* es más angosto que *DOM*.
- **Por qué no la veía `revisarTarjetasParejas()`**: compara la barra entre
  tarjetas de una misma fila, y el día de la foto era domingo, solo en su
  semana. Con hoy exclusivo en la escena, ahora también la ve.
- Comprobada contra el código de antes: falla en las dos pantallas, a 1024
  y a 1280.

- **Lecturas de Google**: ninguna. **Ningún permiso cambió.** Ninguna ayuda
  describe esta línea, y las fotos se sacan a 400px.

## Las fechas se escriben como texto (2026-11-22)

Lo encontró el cliente en la versión de prueba, después de dejar la base en
cero: los sábados y domingos salían *sin cupo* aunque `/api/fechas/regla`
decía haberlos abierto. En la planilla, la columna `Fecha` tenía `46347` y
`Hora Apertura`, `0,5416666667`.

- **La causa**: el panel escribe con `USER_ENTERED`, que convierte
  `2026-11-21` en el número de serie de ese día. La celda lo muestra como
  fecha **solo si tiene formato de fecha**, y una fila agregada justo bajo el
  encabezado hereda el formato del encabezado. Con filas de antes no pasaba
  —la nueva heredaba el formato de la anterior—; **en una pestaña recién
  vaciada, sí**. El panel leía `46347`, no lo reconocía como día y saltaba la
  fila: el calendario la mostraba en cero, y cada llamada a la regla volvía a
  agregar los mismos días.
- **El arreglo, en un solo lugar** (`valorSeguro()` en `lib/celdas.ts`): todo
  texto que parte con un dígito y no es un número —una fecha, una hora, un
  `2026-11-21 09:20`, un `2026-11`, un `10%`— se escribe como texto, con el
  `'` adelante. Lo que vuelve es lo que se escribió. Un número sigue siendo
  número. Vale para todas las pestañas: es justo lo que habría pasado con
  `Reservas`, `Turnos` y las demás después de la base en cero en producción.
- **Lo que ya quedó como número se lee igual** en `Fechas Hábiles`
  (`fechaDePlanilla()` y `horaDePlanilla()` en `lib/fechas.ts`): el
  calendario, la regla y *Editar* un día.
- **En la planilla, esas celdas son texto**: se ven igual, alineadas a la
  izquierda. Una fórmula de fecha que alguien tenga sobre esas columnas no
  las toma como fecha.
- **Las filas repetidas de la planilla de pruebas** se van volviendo a dejar
  la base en cero ahí, que además reescribe todo como texto.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## Cambiar el vendedor de un cliente o de una cotización (2026-11-22)

Lo pidió el cliente al ensayar el importador: *"hay que agregar la función a
la gerencia y al administrador de pagos que pueda asignar vendedores a un
cliente o a una cotización… porque se va una vendedora, pero el cliente se
queda, o porque hay una venta sin asignación"* —lo que entra *sin cuenta* al
importar—. Lógica en `lib/asignar.ts` (pura, con pruebas), la ruta en
`/api/vendedores/asignar` y la pieza en `CambiarVendedor.tsx`.

- **Permiso nuevo, `asignarVendedor`**: la gerencia, pagos y el
  administrador. El vendedor, operaciones y el encargado reciben 403.
- **Qué se cambia**: el `Creado por` de la ficha o de la cotización. De ahí
  salen qué puede editar un vendedor, de quién ve el contacto y a quién se le
  cuenta la venta: el nuevo pasa a poder y el anterior deja de poder.
- **Las dos reglas de plata, que decidió el cliente** (*"sí a los dos"*):
  1. **Una cotización ganada que se reasigna se lleva su comisión**, salvo
     que ya esté cerrada —el cliente pagó todo y pagos lo revisó, o sea
     `Comisión vendedor` ya tiene su monto—. Esa no se cambia, y la ventana
     lo dice.
  2. **Al cambiar el vendedor de un cliente, sus ganadas se quedan** con
     quien las tiene. Solo se mueven las abiertas —ni ganadas, ni perdidas,
     ni canceladas—, con una casilla que viene marcada.
- **Dónde**: al abrir la ficha en `/clientes`, *Vendedor: Jorge · Cambiar…*
  (donde decía *creada por*), y en la cotización, en el paso **Evento**, bajo
  *¿Viene por un socio comercial?*. Solo se dibuja para quien recibe la lista
  de vendedores, que el servidor manda solo con el permiso.
- **La ventana**: la lista con buscador (`BuscarEnLista`), la casilla de las
  abiertas y **la frase de lo que va a pasar** —*Pasa de Jorge a Daniela, con
  su cotización abierta. Su cotización ganada se queda con quien la tiene*—
  antes del botón *Cambiar vendedor*. Se confirma a mano: toca de quién es
  algo y su comisión.
- **A quién**: toda cuenta activa que puede cotizar (`presupuestos`). Nació
  solo para el rol Vendedor y el cliente lo amplió el mismo día
  (*"amplíalo"*): en la planilla de verdad, uno de los vendedores del CRM
  tiene cuenta con otro rol y no se le podía pasar un cliente. En la lista
  van primero los vendedores, y los demás con su rol al lado.
- **La bitácora**: *Cambió el vendedor de un cliente · Cliente C-0001: de
  Jorge a Daniela · con 1 cotización abierta*. Sin datos del cliente.
- **`Creado por` lleva el nombre de la cuenta, no su usuario.** Es lo que
  trae la sesión (`/api/sesion`) y contra lo que el panel compara para decir
  *esto es tuyo*. La ruta escribe el nombre; para leer calza con cualquiera
  de los dos (`esDelVendedor()`). **El importador escribía el usuario** y se
  corrigió en el mismo cambio: con una cuenta *Carla Rojas* / `carla`, lo
  importado a su nombre no le habría quedado como suyo.
- **Lecturas de Google**: ninguna más en las pantallas. `/api/clientes` suma
  `Usuarios` a su tanda (`npm run lecturas`: 1 de 1) y `/api/presupuestos` ya
  la traía. Cambiar lee una tanda y escribe una fila por ficha o cotización.
- **Ninguna columna nueva.**
- **Ayuda**: el `?` de Clientes, el `?` de la ventana (`cambiarVendedor`) y
  la lista de lo que puede cada rol, que sale sola de `PERMISOS`.
- **Ventanas**: escena nueva `v-cambiar-vendedor` (307px a 1280×650; 359 en
  el celular). El paso Evento de cotizar pasó de 423 a 471px. Son 46.
- **Probado en el panel de ejemplo**: pagos le pasa un cliente de un vendedor
  a otro con su cotización abierta, la ficha queda con el nuevo y apretar de
  nuevo responde *Ya es de …*. El anfitrión, el vendedor, el encargado y
  operaciones reciben 403.
- **Lo que no hace**: no cambia `Anotada por` de la reserva de una ganada, y
  no deja algo *sin vendedor* a propósito.

## El computador, más compacto (2026-11-21)

Lo pidió el cliente: *"se puede compactar todas las vistas en el computador
un poco más, sin perder la regla PlayStation y… el aspecto jugable,
intuitivo en el panel"*. Se midieron las 15 pantallas a 1280×650 en el panel
de ejemplo: en todas, el título de la página aparecía recién a los 202–209px
—casi un tercio de la pantalla de un notebook—, entre la barra (109px), la
tira *¿Primera vez acá?* (61px) y el margen de arriba (32px). **El espacio
que sobra es aire entre piezas, no tamaño de botones ni de letra.**

Se propuso en **dos capas** y el cliente aprobó primero la uno (*"dale con
la capa 1 y déjalo en preview"*) y después la dos:

**Capa 1, hecha: el marco común, solo desde 1024px de ancho.**

| | Antes | Ahora |
|---|---|---|
| La barra de arriba (`Cabecera`) | 109px | 97px |
| La tira *¿Primera vez acá?* (`Recorrido`) | 61px | 49px |
| El margen sobre la página (`layout.tsx`) | 32px | 16px |
| Bajo el título con banda (`BandaSeccion`) | 16px y 8px | 12px y 6px |
| El título de la página | a los 202–209px | a los 162–169px |
| La primera tarjeta de un día en Calendario | a los 534px | a los 472px |

- **Lo que no cambió**: los botones del menú y de la barra siguen en 36px, y
  ninguna letra bajó. Los dos botones de la tira pasaron de 40 a 36px en el
  computador (tamaño secundario); en el celular siguen en 40.
- **El celular queda igual**: todo va con `lg:`. Comprobado a 393: la barra,
  la tira y el margen miden lo mismo que antes.
- **Las páginas que se mandan afuera no cambian**: el link personal, la
  planilla semanal, la cotización, el contrato y la entrada. La barra entera
  del panel lleva `data-marco="panel"` y es `peer`; el `<main>` —su hermano—
  sube solo cuando la ve (`lg:peer-data-[marco=panel]:pt-4`). Comprobado en
  `/login`, `/mi/…`, `/presupuesto/…` y `/contrato/…`: 32px, como antes.
- **En Calendario** se tocó solo el aire de su barra; la barra entera y el
  botón *Agregar reserva* cambiaron en la capa 2, abajo.
- **Las fotos de la ayuda no cambian**: `capturas-ayuda.mjs` las saca a
  400px de ancho, y este cambio rige desde 1024. Ningún texto de ayuda
  describe estas medidas.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**
- **Probado** en el panel de ejemplo, las 16 pantallas del administrador a
  1280×650, 1024×650 y 393×740. `revisarPlayStation()` marca lo de siempre
  (los `?` de 30px, y la letra de 12px heredada de Cuentas y Bitácora), nada
  de la barra ni de la tira. Entre 1024 y 1279px el menú del administrador
  sigue en dos filas (la barra mide 141px).

**Capa 2, hecha el mismo día: pantalla por pantalla.** El cliente la pidió
(*"dale con la capa 2"*) y fue agregando sobre la marcha, mirando la
versión de prueba en su notebook. Todo va con `lg:` (o `xl:` donde se
indica): **en el celular las 15 pantallas miden lo mismo que antes**,
comprobado una por una a 393px.

**Los calendarios de Reservas y de Cotizaciones, con zoom.** Lo pidió así:
*"esta página está demasiado ampliado todo… como hacer un zoom… no quiero
que ninguna de las informaciones que mostramos hoy desaparezca, pero
compactar todo"*, y *"no al nivel del calendario de turnos"*.

- **Cinco tarjetas por fila desde 1280px** (eran cuatro): 238px de ancho en
  vez de 295. Entre 1024 y 1279 siguen cuatro, que ahí ya miden 236.
- **La tarjeta del día** (`TarjetaDia`) bajó de 285 a **236px**: menos
  relleno, la fecha y el número de personas a 22px (eran 28 y 30), el punto
  del estado **al lado** de su palabra (`enLinea` de `PuntoDia`), la pastilla
  del tiempo más baja, las pastillas del pago más juntas y el pie con menos
  aire. **Los botones siguen en 36px y ninguna letra baja de 13.**
- **Las tres pastillas del pago** (pagadas · abonadas · sin pagar): en la
  tarjeta angosta *sin pagar* se partía en dos renglones. Desde 1024px cada
  columna mide lo que pide su palabra (`.tramos-pago` en `globals.css`).
- **El piso de la tarjeta** es 236px con el pie en dos filas, y **192px
  para quien no ve el equipo** (el vendedor, con un solo botón): con el piso
  de todos le quedaba un hueco en el medio.
- **La tarjeta de Cotizaciones** bajó de 215 a **170px**, con el mismo
  criterio y las mismas piezas.
- **La caja de cada semana y la línea del mes**, con menos aire.
- No cupieron seis por fila: *Reservas* y *Editar*, con su ícono, piden
  182px y la tarjeta tendría 175.

**Lo que ocupaba varias filas, en una.** Después de ver el día en su
notebook: *"se gasta un montón de espacio… esto puede ser una fila en el
computador, un campo bien organizado con el botón actualizar, y revisa si
hay otros casos"*.

| Pantalla | Antes | Ahora, en el computador |
|---|---|---|
| Página del día | Volver, el día, el tiempo, *Al día*, las reservas, *Qué preparar* y *Cómo viene el pago*: seis filas apiladas | **Un solo campo**: a la izquierda el día (volver, la fecha, el tiempo y las reservas, *Al día* con su botón) y a la derecha los dos grupos de azulejos, lado a lado. Los avisos de la recepción, arriba del campo |
| El equipo del día | Los nombres, el botón y la propina: tres filas | Una: los nombres se doblan adentro, y el botón y la propina van a su derecha |
| Calendario | *Al día*, la frase *Toca un día…* y los botones: tres filas | Una: los botones, el rango con *Cambiar el rango* y *Al día*. La frase queda en el `?`, que ya la decía |
| Cotizaciones | *+ Cotizar* con los filtros, y debajo *Tus pendientes* | Una fila (`enFila` de `Pendientes`); la lista de un pendiente abierto y el aviso de sobrecupo, debajo a todo el ancho |
| Recepción | Título, día, tres números y buscador: cuatro filas | Dos: el título con el día, y los números con el buscador |
| Equipo | Título, aviso y *Ver el mes completo* | El título y el botón en una línea |
| Configuración | Un campo por fila, a todo el ancho (77px cada uno) | **Dos columnas** de campos, 61px cada uno: la página bajó de 3.742 a 2.208px |
| Cuentas | La columna del rol, angosta: cada cuenta medía hasta 190px | Desde 1280px el rol y *Vista gerencia* van en una fila y el resumen del rol debajo, a lo ancho: de 1.988 a 1.375px |
| Turnos y Cuentas | Dos avisos fijos, uno bajo el otro | Lado a lado |

- **El aviso fijo** (`AvisoFijo`) es más ancho en el computador —hasta
  60rem— y con menos relleno: los que pedían `max-w-2xl` se partían en tres
  o cuatro renglones con media pantalla libre al lado.
- **El botón principal y los filtros**, de 48 a 44px, juntos: *Agregar
  reserva*, *+ Cotizar*, *Sin fecha* y *📋 Lista*.
- **Lo que se muestra dos veces en el HTML**: en Calendario, *Al día* y el
  rango se dibujan una vez para el celular (`lg:hidden`) y otra para el
  computador (`hidden lg:block`), porque van en otro lugar de la fila. Solo
  una se ve cada vez.

**Cuánto mide cada pantalla a 1280×650**, de punta a punta:

| Pantalla | Antes | Ahora |
|---|---|---|
| Calendario | 2.558 | 2.085 |
| Cotizaciones | 2.279 | 1.863 |
| Página del día | 1.346 | 1.028 |
| Configuración | 3.742 | 2.208 |
| Cuentas | 1.988 | 1.375 |
| Equipo | 1.496 | 1.328 |
| Turnos | 1.714 | 1.563 |
| Extras | 1.716 | 1.631 |
| Recepción | 861 | 769 |
| Informe | 1.881 | 1.818 |
| Productos · Bitácora | 1.108 · 1.296 | 1.064 · 1.261 |

En la página del día, la lista de reservas empieza a los 440px; antes, a
los 880.

**Los formularios, alineados** (regla nueva, arriba). La pidió con una foto
de la línea de un extra: *Actividad* con su campo, *Monto* —más corto— con
el campo pegado al nombre, y *Ajustes* con los botones al otro lado.

- **`COLUMNA_ROTULO`** en `LineaDelDia`: todos los nombres de la línea
  —Actividad, Monto, Jornada, Ajustes, Propina, Total del día— miden 6rem,
  así que los campos, los botones *− Descontar / + Sumar* y los valores
  parten en la misma vertical. **Vale también en el celular**: es el formato
  de la línea, no una cosa del computador.
- **El total del día** dejó de ser una franja con fondo y relleno propios,
  que corría su nombre 10px: es una línea bajo una raya, como el total de una
  cuenta.
- **El segundo dato de una fila** —las horas extra al lado de la jornada, el
  total al lado de la propina— va a la derecha, pegado a su valor
  (`segundo` de `CampoAlLado`).
- Es la misma pieza en la ventana del equipo y en la de las actividades, así
  que cambió en las dos.
- **Medido**: en las dos ventanas, a 1280 y a 393, todos los nombres parten
  en la misma x y todos los valores también.

**Lo de siempre**

- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**
- **Ayuda**: el `?` del calendario ya decía *apreta la fecha de un día*.
  Las fotos no cambian: se sacan a 400px y ninguna muestra una línea del día
  abierta; se rehicieron `enc-dia`, `ope-dia`, `enc-cerrar` y `ope-corregir`
  para comprobarlo y salieron idénticas.
- `npm run revisar` pasa. `revisarPlayStation()` marca lo de siempre (los
  `?` de 30px, la letra de 12px de Cuentas y Bitácora, y *MET Norway* a
  10px), nada nuevo.

**Lo que quedó sin tocar ese día, y cómo siguió**

- **Vendedores y Estadísticas**: se juntaron sus filas de controles —en
  Vendedores el buscador va en la fila del periodo; en Estadísticas, *Ver*
  va en la fila de la cabecera—.
- **La regla de los formularios alineados** se llevó a todo el panel: ver
  "Los formularios alineados, en todo el panel", abajo.
- **Las ventanas que no cabían**: ver "Las ventanas caben en la pantalla
  del computador", abajo.
- **Entre 1024 y 1279px**, Cuentas sigue con la columna del rol angosta.

**El criterio, para seguir**: solo desde 1024px; se quita aire y lo que cabe
en una fila no se apila; no se achican botones bajo 36px (44 lo que se usa
seguido) ni letra bajo 13px; lo que es la misma pieza en dos pantallas
cambia en las dos; y se comprueba que el celular mida lo mismo.

## Los formularios alineados, en todo el panel (2026-11-21)

La regla nació con la línea del día; el cliente la extendió con tres fotos
el mismo día: un `?` que empujaba su campo hacia abajo respecto de los de al
lado (*"generas… saltos verticales, donde debería estar alineado todo… para
todos los elementos en el sitio. Haz la tarea completa directo"*), *Correo
del comprobante* partido en dos renglones, y *"sobre todo revisa todos los
popups, en cada uno existe este problema"*.

- **El `?` chico ya no mueve a sus vecinos** (`AyudaCorta`). Medía 30px y
  agrandaba el renglón donde iba: el campo de al lado quedaba más arriba.
  Ahora **se ve de 24px, le suma 16 al renglón y se aprieta en 36** (un
  área invisible alrededor, `before:`). Un nombre con `?` y uno sin `?`
  miden lo mismo. `revisarPlayStation()` lo sigue listando como botón de
  24px: es lo que se ve, no lo que se aprieta.
- **`rejilla-campos`** (`globals.css`): la grilla de una ficha. Va dentro de
  una `caja-campos` y **se ordena según el ancho de su caja, no de la
  pantalla** (*container query*): dos columnas angosta, cuatro desde 30rem y
  seis desde 52rem. Un campo ocupa una columna, o más con `campo-2`,
  `campo-resto` y `campo-todo`. La usan `DatosBancarios` y las fichas de
  trabajador y de colaborador (`FichaTrabajador`, `FichaColaborador`).
- **`fila-ficha`**: una fila con el nombre de la sección a la izquierda, en
  una columna de 11rem (`rotulo-ficha`), y lo suyo a la derecha. Es el
  formato de las fichas que se abren en su lista (Equipo y Extras): *Datos ·
  Link personal · Pago · Transferencia*.
- **`Campo`** dejó de pedir un ancho: sin nada ocupa una columna de la
  grilla.
- **Los nombres que se partían, más cortos**: *Correo comprobante* y *Hora
  extra*. En Cuentas, cada celda de la tabla centra lo suyo a 40px, para que
  el texto y los campos de una fila partan a la misma altura.
- **El trato de un vendedor**: el bono y *con socio* van en la misma caja y
  la misma columna que las etapas.
- **Palabras que cambiaron** (lo pidió el cliente con otra foto: *"en vez de
  decir no aplica, debería decir sin propina"*): en la línea del día, la
  propina de quien no participa del reparto dice ***sin propina*** —antes
  *no participa*, y solo si había venido—, y la jornada de un contratado
  dice ***sin jornada*** —antes *contratado · no aplica*—. Es una
  interpretación: en esa fila el dato es la jornada, no la propina.
- **Cotizar, paso 1** (*"cliente nuevo tiene que estar arriba y un botón
  notable"*): **+ Cliente nuevo** va arriba, al lado del buscador, con borde
  dorado y 48px; debajo, la lista.
- **Lo mide `revisarAlineacion(page)`** (`pruebas/alineacion.mjs`), dentro de
  `npm run ventanas`: un **salto** entre dos campos de una misma fila, un
  **nombre partido** en dos renglones y dos **bordes que casi calzan** (entre
  2 y 12px). No reemplaza al ojo: no sabe si una columna está bien elegida.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## Las ventanas caben en la pantalla del computador (2026-11-21)

Lo pidió el cliente con una foto del paso 3 de cotizar: *"lo mismo con
cotizaciones. Todas las pestañas se pueden organizar para que queden dentro
de una pantalla en el computador"*; y después, con razón: *"¿por qué tengo
que agregar yo todas las revisiones en los pop-ups… si ya debería ser regla?
¿Qué habrá que hacer para reforzar esto, para que realmente siempre tengas
presente esta regla?"*.

**La respuesta a esa pregunta es `npm run ventanas`**, que desde ese día es
parte de `npm run revisar`. La regla *una tarjeta abierta cabe en una
pantalla* estaba escrita, pero se aplicaba a lo que se iba tocando y
dependía de acordarse. Se midieron todas: **21 de 39 fichas y ventanas no
cabían en 1280×650**. Quedaron dos.

**Todo va con `lg:`** (desde 1024px; la ficha del vendedor, con `xl:`): en
el celular las ventanas miden lo mismo, comprobado una por una a 393px con
el código de antes y el de después. Tres bajaron unos pixeles y es a
propósito: la ficha de un producto (−12: el aviso del nombre quedó pegado a
su campo, que era la intención), el paso 5 de cotizar (−16: el `?` de la Ley
20.393 va al lado de su botón) y la corrección de un día cerrado (−8).

**La pieza común, `Dialogo`**: en el computador la ventana parte arriba (8px
en vez de 56) y con 16px de relleno: 48px más para el contenido, en todas.
Y admite **`alLado`**: algo que va en la línea del título, solo en el
computador.

| Ventana o ficha | Antes | Ahora | Cómo |
|---|---|---|---|
| Cotizar · 2 Evento | 807 | 423 | Dos columnas: cuándo y cuántos · qué es, por quién viene y las notas |
| Cotizar · 3 Productos | 1.417 | 533 | Los productos para agregar en dos filas con su nombre a la izquierda; **las líneas como una tabla**, una fila por producto con el nombre de cada columna una vez arriba (`subgrid`); las cuentas en una fila |
| Cotizar · 4 Envío | 1.970 | 627 | Tres columnas: el documento con el próximo paso debajo, el pago, y el seguimiento. Lo que se llena una vez va plegado |
| Cotizar · 5 Contrato | 1.565 | 622 | El contrato ocupa dos tercios, con lo suyo en dos columnas, y el próximo paso a su derecha |
| El equipo del día, con una línea abierta | 1.272 | 621 | Tres columnas parejas de puestos; las dos caras y el resumen, en la línea del título; la propina y el resumen, en el pie |
| Un día cerrado | 1.092 | 621 | Lo mismo |
| La propina (el equipo, desde la página del día) | 1.006 | 545 | Lo mismo |
| Agregar reserva | 910 | 506 | Dos columnas: quién, cuándo y el pago · los menús y el monto |
| Agregar vendedor | 870 | 469 | Los tres pasos lado a lado |
| El trato de un vendedor | 979 | 476 | Las etapas a la izquierda, el bono y el socio a la derecha; los montos y la base, debajo |
| Ver como | 903 | 612 | Los roles en dos columnas |
| Comentar | 662 | 623 | Los cuatro tipos en una fila (`tipos-en-fila`, por el ancho de la caja) |
| Dejar la base en cero | 993 | 594 | Qué se borra y qué se conserva a la izquierda; el aviso y los dos pasos a la derecha |
| Ficha de un producto | 788 | 494 | El nombre y *Qué es* en una fila, los tres interruptores en otra, los precios de la reserva al lado de los de la cotización |
| Ficha de un cliente | 692 | 516 | Cuatro campos por fila |
| Ficha de un vendedor | 740 | 501 | Dos columnas desde 1280px, y la página a todo el ancho |
| Agregar fecha · ficha de trabajador · trabajador nuevo · pago | 617–629 | 605–621 | Solo con la pieza común |

**Cotizar, lo que conviene saber para seguir**:

- **La ventana es ancha en el computador** (73rem). Los cinco pasos y las
  alternativas van en una fila; *Para quién · día · invitados · total* y
  *✓ Guardado* van en la línea del N° (`resumenArriba`); la línea *Para…* y
  el resumen que abría los pasos 4 y 5 quedan solo en el celular.
- **Las líneas del paso 3 son una tabla** con `grid-cols-subgrid`: cada
  línea es una fila de la misma grilla y el nombre de cada campo sigue ahí
  para un lector de pantalla (`rotuloClase="lg:sr-only"` de `Campo`). Un
  producto ya agregado muestra solo el ✓ en su botón. *¿Le ofreces otra
  versión?* no se dibuja: *+ Crear alternativa* está arriba, a la vista.
  **Entran cuatro líneas con precio más el show**; con más, la ventana crece.
- **Lo plegado en el computador** (regla: *lo secundario plegado, como un
  ajuste guardado*): las **condiciones de pago**, los **recordatorios** y
  *Cambios de fecha y cancelación* se leen en su frase y se abren con
  *✎ Cambiar*; los **datos de la factura** se leen en dos renglones y se
  escriben en una ventanita (`facturaAbierta`). Si falta un dato o el RUT no
  calza, lo dice en ámbar ahí mismo. **En el celular siguen a la vista**: el
  pliegue es una clase `lg:hidden`, no otro flujo.
- **El pie de cada paso** lleva, solo en el computador, lo que iba en su
  propia fila: el aviso de que los menús suman los invitados (paso 3) y
  *Borrar* / *Corregir la ganada* / *Cancelar evento* (pasos 4 y 5).
- **El próximo paso** baja de 56 a 48px en el computador y su título a 19px.

**El equipo del día**:

- **`enColumnas()`** reparte los puestos en tres columnas parejas: cada uno
  va a la columna más corta según cuánta gente tiene. **Al abrir una línea
  nada cambia de columna**, que es lo que haría una grilla que se balancea
  sola. Más angosto, las columnas se deshacen (`contents`) y cada puesto
  conserva su orden.
- ***+ Agregar…* y *+ Nuevo trabajador* van lado a lado**; al abrir el
  buscador ocupa la fila entera (`:has(input)`). Igual en la ventana de las
  actividades extras.
- **Tres piezas se dibujan en dos lugares** —`resumenDelDia()`,
  `cajaPropina()` y `cuantosVinieron()`, más `avisosDeCierre()`—: bajo los
  puestos en el celular, y en la línea del título o en el pie en el
  computador. Solo una se ve cada vez. **Ojo al buscar por nombre en una
  prueba**: hay dos *Propina del día* y dos pestañas *Reservas* en el HTML;
  se pide la visible (`button:visible`).
- **El nombre y la plata de cada persona se doblan en vez de cortarse** en
  las columnas más angostas, y solo entre un dato y el otro (*propina
  $14.438* nunca queda con el monto abajo).
- **La cara de reservas**: los tres grupos de azulejos van lado a lado.

**Lo que no cupo, con su medida** (`NO_CABEN`, solo puede bajar):

| Qué | Mide | Por qué |
|---|---|---|
| El equipo del día con el formulario de un ajuste abierto | 839 | El ajuste —monto, motivo, cómo y nota— suma 225px dentro de la línea. Guardado se pliega y la ventana vuelve a caber |
| El equipo del día, cara *Reservas* | 851 | Es una lista: crece con las reservas del día. Bajó de 859 al achicar los azulejos |

Las dos ventanas crecen con lo que tenga el día. Con más gente o más
puestos que el ejemplo (ocho personas, cuatro puestos), la de trabajadores
también pasa de una pantalla.

**La prueba** (`pruebas/ventanas.mjs`): 45 escenas. Fija el reloj del
navegador a la hora del servidor de ejemplo —si no, *hoy* es un día para
uno y otro para la página, y React avisa en rojo—, y **espera lo que se
carga antes de medir**: *Dejar la base en cero* y la cara de reservas se
estaban midiendo mientras decían *Cargando…*, y daban por buena una ventana
de 150px que en verdad medía mil.

- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**
- **El RUT del cliente de ejemplo** (`generar-planilla.mjs`) tenía el dígito
  verificador malo y salía un aviso rojo en cada foto: se corrigió.
- **Ayuda**: el `?` de *Agregar productos* decía que el botón dice *ya
  está*; ahora, que queda apagado con un ✓. Las fotos se rehicieron todas.

## Corregir un día cerrado: la lista de cambios y una casilla (2026-11-21)

Lo pidió el cliente con una foto del pie *Motivo de la corrección*: *"sobra
este motivo… el que entra con su cuenta y cambia algo —pone un adelanto y
pone la marca adelanto— ya se puede ver después por qué se hizo. En vez de
escribir, haz una casilla, confirmar, y luego la lista de los cambios que
aplicaste. Y luego guardar. Eso tiene que ser."*

- **`lib/correccion.ts`** (pura, con pruebas) compara el día como estaba
  cerrado con el día como queda y dice cada cambio con palabras:
  *Matías Pérez: se agregó un descuento de $4.000 (Adelanto ·
  Transferencia)* · *Felipe Cortés: de No vino a Vino* · *jornada de $35.000
  a $40.000* · *se agregó al día, en Barra* · *se sacó del día* · *Propina
  del día: de $100.000 a $120.000* · *Reserva de Gonzalo Contreras: de sin
  marcar a Vino*. `cambiosDelEquipo()`, `cambiosDeExtras()` y
  `cambioDeReserva()`.
- **El pie de la corrección** (`PieCorreccion`): **la lista**, la casilla
  ***Confirmo estos cambios*** y *Guardar corrección*, que se apaga hasta
  que haya algún cambio y la casilla esté marcada. **Si se cambia algo más
  después de marcarla, se suelta sola**: lo confirmado era otra lista. Sin
  cambios dice *Todavía no cambiaste nada*.
- **Esa lista es lo que queda en la bitácora** —*Corrigió el equipo de un
  día cerrado · 2026-11-07 · cambios: …*—, a nombre de quien corrigió
  (`textoDeCambios()`, que corta una lista muy larga en un cambio entero y
  dice cuántos más hubo).
- **El servidor no cambió su regla**: una corrección sin ese texto se
  rechaza igual (`corregirDiaCerrado()`), y sigue pidiendo el permiso
  `corregir`. Lo que cambió es quién escribe el texto.
- **La propina se compara por el total del día**: la parte de cada uno es
  una consecuencia. **El valor de la hora extra cuenta solo si hay horas.**
  Un ajuste al que se le cambió el monto sale como uno quitado y otro
  agregado.
- **Volver una reserva a como estaba no es un cambio**: sale de la lista.
- **Es la misma pieza en la ventana del equipo y en la de las actividades
  extras**, así que cambió en las dos.
- **Editar y borrar una reserva de un día cerrado** seguían pidiendo un
  motivo escrito; se le preguntó al cliente y pasaron a lo mismo ese día. Ver
  "Los nombres se doblan, y la reserva de un día cerrado se corrige con
  casilla", más abajo.
- **En el computador** el pie es una fila —la lista a la izquierda, la
  casilla y los botones a la derecha— y dice ahí *Estás corrigiendo un día
  cerrado*, así que el aviso de arriba no se dibuja.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.**
- **Ayuda**: el `?` de Turnos, el `?` chico *Un día cerrado* y la misión
  *Corregir un día cerrado* dicen lo nuevo.
- **Probado en el panel de ejemplo**: en el sábado 7, cerrado, un descuento
  de $4.000 por adelanto a un garzón y *No vino → Vino* a otra persona: la
  lista dice los dos, *Guardar corrección* está apagado hasta marcar la
  casilla, y la bitácora queda con *cambios: Matías Pérez: se agregó un
  descuento de $4.000 (Adelanto · Transferencia); Felipe Cortés: de No vino
  a Vino*.

## El marco del puesto manda, el puesto se elige y *falta su cuenta* es un aviso (2026-11-21)

Cuatro cosas que el cliente marcó con fotos, mirando la versión de prueba
en su notebook. Van en el PR #287.

### El marco del puesto es el más marcado de su tarjeta

*"En el pop-up de los trabajadores, donde se ven los distintos puestos, el
título del puesto debería ser más grueso. También debería ser más grueso el
marco de la tarjeta que los marcos de los botones e informaciones dentro de
la tarjeta. Eso ya lo había pedido… para identificar bien a buena vista,
aquí estoy dentro de una tarjeta. Entonces el marco principal y luego
adentro los marcos son menos."*

El marco de un puesto (`marcoGrupo`) tenía los 3px de siempre pero **más
claro** que las tarjetas de las personas, que iban adentro con 3px oscuros:
se leía al revés, la persona parecía la tarjeta y el puesto una línea fina.
Ahora son **tres escalones, de afuera hacia adentro**:

| Qué | Borde |
|---|---|
| El puesto (`marcoGrupo`) | 3px, oscuro (`hueso/60`), con sombra |
| La persona, adentro (`marcoTarjeta(…, dentro)`) | 2px, medio (`hueso/35`) |
| Botones y campos (*Vino / No vino*, *+ Agregar…*) | 2px, claros (`hueso/20`) |

- **`marcoTarjeta` ganó un cuarto argumento, `dentro`**: la tarjeta vive
  adentro de un grupo y su borde baja a 2px (abierta, dorado de 2px con un
  anillo más fino). El verde de *vino* y el rojo de *no vino* se mantienen.
  Sin `dentro` —todas las listas del panel— no cambió nada.
- **El título va con `TITULO_GRUPO`**: 16px en negrita (era 15px
  seminegrita). Es el nombre de la tarjeta.
- **El puesto al que le falta gente** sigue en ámbar, ahora con el borde
  entero (`ambar-fuerte`) y no al 70%.
- **Se llevó a su parecido en el mismo PR**: *Actividades del día* en la
  ventana de los extras usa las mismas tres piezas.
- **Regla para lo que venga**: una caja que contiene tarjetas lleva el
  borde más marcado de todo lo que tiene adentro. Si se dibuja un grupo
  nuevo, usa `marcoGrupo` + `TITULO_GRUPO` y sus tarjetas van con `dentro`.
- Cada tarjeta de persona mide 2px menos de alto, también en el celular. La
  ventana del equipo a 1280×650 bajó de 621 a 614px, y con un ajuste
  abierto, de 846 a 839 (anotado en `NO_CABEN`).

### El puesto habitual se elige de los puestos que existen

*"El puesto habitual se debería alimentar desde los posibles puestos
existentes, como un drop-down."*

En la ficha de `/equipo` ya era un desplegable; **en la ficha que se abre
desde el día (`FichaTrabajador`) era un campo de texto libre**, y un puesto
escrito a mano —*Parrillero* donde el puesto se llama *Parrilla*— no calza
con ninguno: esa persona no aparece sugerida en su puesto.

- **`ElegirPuesto`** es la pieza, en las dos fichas: los puestos de la
  pestaña `Puestos`, en su orden, y *—* para dejarlo en blanco.
- **Un puesto guardado que ya no existe no se pierde**: aparece al final
  como *Parrillero (ya no existe)*, y queda elegido hasta que alguien lo
  cambie. Así abrir y guardar una ficha no borra nada sin que se vea.
- Se compara sin mayúsculas ni tildes (`normalizar`), igual que el resto del
  panel: *garzon* muestra *Garzón*.
- `FichaTrabajador` recibe `puestos`; la ventana del equipo ya los tenía
  cargados, así que **no cuesta ninguna lectura de Google**.

### *Falta su cuenta* es un aviso, el mismo en todas partes

*"En informe el botón falta cuenta para transferir… se transformó en un
diseño casi botón, mientras que en vendedores es aún como solo vista aviso.
Y encuentro ya que no es un botón ni en informe. Esto debería estar en ambas
vistas iguales y en ambas vistas como el vendedor."*

En el Informe iba en el lugar de los botones de copiar, con borde de 2px,
esquinas de botón y el texto largo *Falta su cuenta para transferir*; en
Vendedores, Equipo y Extras, una pastilla fina que dice *falta su cuenta*.
El mismo dato con dos formas, y una de ellas parecía algo que se aprieta.

- **`Pastilla tipo="falta"`** es la pieza: borde de 1px en ámbar, sin
  relleno, en minúscula. La usan el Informe, Vendedores (*falta su cuenta* y
  *falta su factura*), Equipo y Extras.
- **En el Informe va en el renglón del detalle**, al lado de *Por turno · 2
  días que vino*, como en Vendedores. El lugar de los botones de copiar
  queda vacío para esa persona: no hay a dónde transferir. Sale solo cuando
  hay algo que pagarle, igual que antes.
- **Adentro de la tarjeta abierta**, la misma pastilla ocupa el lugar del
  botón *Copiar datos*.
- En Vendedores, las pastillas vecinas (*desactivado*, *⚠ sin trato*)
  quedaron del mismo alto que ésta.

### *falta $119.883* ya no pisa el botón de propina

*"Ten cuidado… donde sale falta tanto para pagar, choca con el botón de
propina, la información de cuánto falta."*

En la fila cerrada del Informe, la columna del total tenía **ancho fijo**
(160px; 224 en el computador). El total y la pastilla *sin pagar* cabían;
*falta $119.883* no, y como la columna va alineada a la derecha, lo que no
cabía se salía por la izquierda, encima del botón de copiar.

- **El ancho pasó a ser un mínimo** (`md:min-w-[10rem] lg:min-w-[16.5rem]`),
  con aire a la izquierda. El mínimo del computador alcanza para *falta
  $1.234.567*: los botones de copiar de todas las filas siguen partiendo en
  la misma vertical. Con algo más largo, la columna crece y los empuja.
- **La trampa, para no repetirla**: un ancho fijo en una columna alineada a
  la derecha no corta lo que no cabe, lo saca por el otro lado. Donde el
  contenido es un monto, va un mínimo.
- Comprobado con un pago parcial en el panel de ejemplo, a 1280 y a 393px.

### Una escena de `npm run ventanas` que no mide nada ya no pasa

Al correr la prueba para estos cambios apareció una línea que nadie había
mirado: `ok · ficha-cliente-nuevo: nada de 0px`. La escena abría el
formulario de un cliente nuevo, pero ese formulario no es una tarjeta que se
pliega ni una ventana, así que la prueba **no encontraba qué medir y lo daba
por bueno**.

- **Una escena sin nada que medir ahora falla**, con *"no quedó nada abierto
  que medir: hay que arreglar la escena"*. Una prueba que pasa sin medir es
  peor que no tenerla.
- **Un formulario que se abre arriba de una lista se marca con
  `data-ficha`** (hoy, el de cliente nuevo en `ClientesEditor`): la prueba lo
  busca cuando no hay ventana ni tarjeta abierta. Mide 373px, cabe.

## Los nombres se doblan, y la reserva de un día cerrado se corrige con casilla (2026-11-21)

Las dos preguntas que quedaban abiertas del PR #287. El cliente las contestó
por voz, en una línea: *"¿las listas? Sí, se doblan en vez de cortarse"*. **Se
leyó como dos sí** —la casilla + lista también para la reserva, y los nombres
que se doblan— y **van en dos commits separados**, por si lo primero no era lo
que quiso decir: sacar uno no toca el otro.

### Los nombres se doblan en vez de cortarse

En el celular, la ventana del equipo cortaba el nombre con "…" (*Matías P…*)
para que *Vino / No vino* no se movieran. Ahora el nombre **se dobla en dos
renglones**; los botones siguen en su lugar, porque el nombre ocupa lo que
sobra, y la fila crece si hace falta. Quedó como regla fija (arriba).

**Se llevó a las demás listas que cortaban un nombre**, en el mismo commit:

| Dónde | Qué se dobla |
|---|---|
| Ventana del equipo y de las actividades extras | El nombre y el renglón de la plata; el ajuste plegado (`LineaDelDia`) |
| Reservas de la página del día | El nombre de la reserva |
| Recepción | El nombre y el menú |
| Buscadores (`BuscarPersona`, `BuscarEnLista`) | El nombre de cada opción |
| Rectificar una reserva | El nombre del producto |
| Informe | El nombre de la persona (en el computador se cortaba) y la lista de la transferencia masiva |
| Estadísticas | El nombre en las listas con barra |

- **Lo que sigue con "…", a propósito**: el título del periodo entre sus dos
  flechas (Estadísticas, Vendedores, la lista de cotizaciones), el id de un
  pedido en la reserva y el correo dentro de su botón.
- **El renglón de la plata se dobla solo entre un dato y el otro**, como ya
  hacía en el computador: *propina $14.438* nunca queda con el monto abajo.
- **`revisarPlayStation()` avisa de un texto cortado con "…"**: algo con
  `truncate` al que de verdad no le cabe su texto en ese ancho. Pasado por
  nueve pantallas a 393 y a 1280: ninguno.
- **Lo que cambia de medida**: en el celular la ventana del equipo crece 10px
  con el ejemplo (un nombre con *contratado* debajo ocupa tres renglones), y
  la recepción y la reserva del día bajan 4px, por el interlineado.

### Editar o borrar una reserva de un día cerrado: la lista y la casilla

Es lo mismo que la corrección del equipo (sección anterior), llevado a las
dos cosas que seguían pidiendo un motivo escrito.

- **`cambiosDeLaReserva(antes, después)`** en `lib/correccion.ts` (pura, con
  pruebas) dice cada cambio: *Reserva de Familia Toro: menús de 8 ×
  Tradiciones + 3 × Niños a 9 × Tradiciones + 3 × Niños (de 11 personas a 12
  personas)* · *monto de $98.000 a $151.000* · *pago de Por pagar a Pagada* ·
  *se mueve del sábado 7 de noviembre al domingo 8 de noviembre* · *el nombre
  pasa a …*. Una reserva nueva en un día cerrado es un solo cambio: *Se agrega
  la reserva de …: 2 personas · 2 × Tradiciones · $98.000 · Por pagar*.
- **El teléfono y el correo se nombran sin su valor** (*cambió el teléfono*):
  la lista queda en la bitácora, y el contacto de un cliente no lo ve
  cualquier cuenta (`privacidad.ts`). Hay una prueba que lo fija.
- **Se compara lo guardado con lo que el formulario va a escribir**, con los
  menús compuestos igual en los dos lados (`componerMenu()`): la lista dice lo
  que de verdad queda en la planilla, sin cambios de puro formato.
- **El formulario** (`ReservaForm`, con `diaCerrado`; antes `pideMotivo`)
  termina en `PieCorreccion`: la lista, la casilla y *Guardar corrección*,
  apagado hasta que haya un cambio y la casilla esté marcada. Si se cambia
  algo más, la casilla se suelta sola.
- **Borrar** (`DayView`): en un día cerrado ya no hay `confirm` ni `prompt`
  del navegador. Se abre una ventana con *Se borra la reserva de Mónica
  Lillo: 6 personas · 6 × Tradiciones · $264.000 · Pagada*, la casilla y
  ***Borrar la reserva***. En un día abierto sigue igual: pregunta y borra.
- **`PieCorreccion` se acomoda según el ancho de su ventana** (`modo`): `fila`
  —la del equipo, ancha: la lista a la izquierda y los botones a la derecha—,
  `dosFilas` —el formulario de la reserva: la lista arriba y debajo la casilla
  con los botones en una fila— y `apilado` —la de borrar, angosta: como en el
  celular—. En una fila, dentro del formulario, la lista quedaba en una
  columna de doscientos pixeles. Con un solo cambio la lista no se parte en
  dos columnas.
- **La bitácora** dice *Corrigió una reserva de un día cerrado · … · cambios:
  …*, *Borró una reserva de un día cerrado · … · cambios: Se borra la reserva
  de …* y *Anotó una reserva en un día cerrado · … · cambios: Se agrega …*
  (antes, *motivo: …*).
- **El servidor no cambió su regla**: pide el permiso `corregir` y rechaza
  una corrección sin ese texto; el error ahora dice *hay que confirmar la
  lista de cambios*.
- **Lo que queda con su propio motivo, y está bien**: rectificar una reserva
  y soltarla ya piden el suyo —es el dato de esa acción— y con él corrigen el
  día. **Lo que no tenía dónde confirmarse**: editar una cotización ganada
  cuya reserva está en un día cerrado; el servidor la rechazaba y la ventana
  de cotizar no mostraba la lista. **Resuelto el mismo día**: ver "Una
  cotización ganada en un día cerrado también se corrige".
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.**
- **Ayuda**: el `?` de la página del día dice que con el día cerrado editar o
  borrar es corregirlo, con la lista y la casilla.
- **Probado en el panel de ejemplo**, en el sábado 7, cerrado: a una reserva
  se le cambia el nombre y se le suma un menú —la lista dice los dos,
  *Guardar corrección* está apagado sin cambios y sin la casilla— y otra se
  borra. La bitácora queda con *cambios: Reserva de Familia Toro: el nombre
  pasa a Familia Toro Soto; … menús de 8 × Tradiciones + 3 × Niños a 9 × …* y
  *cambios: Se borra la reserva de Mónica Lillo: 6 personas · 6 × Tradiciones
  · $264.000 · Pagada*.

### El formulario de una reserva nunca se había medido

Al agregar las escenas nuevas a `npm run ventanas` apareció otra escena que
medía lo que no era: **`v-reserva-editar` apretaba el primer botón que
empezaba con *Editar*, que es *Editar actividades***, y medía la ventana de
los extras. El formulario de editar una reserva no estaba en la prueba.

- **La escena aprieta ahora *✎ Editar***, el de la reserva. Y hay dos nuevas:
  `v-reserva-editar-dia-cerrado` —la más larga: anotada a mano y pagada, con
  un cambio ya hecho— y `v-reserva-borrar-dia-cerrado`. Son 43.
- **Medido de verdad, el formulario no cabía**: 760px con el pie de la
  corrección. Solo en el computador, ahora:
  - la fecha comparte la fila con el nombre, y el teléfono con el correo, en
    una grilla de 9,5rem + el resto;
  - *La reserva se cayó…* sube a la línea de *¿Cómo viene el pago?*, a la
    derecha (36px, es lo raro);
  - *¿Cómo pagó?* lleva sus tres botones en su misma línea;
  - la columna de la izquierda es un poco más ancha que la de los menús.
- **Las medidas a 1280×650**: reserva nueva 505px, editar una de Shopify 489,
  editar una a mano en un día cerrado con un cambio **589** (era 760), borrar
  en un día cerrado 340.
- **En el celular** el formulario de un día abierto mide lo mismo que antes
  (1.003px la reserva nueva). *La reserva se cayó…* se dibuja dos veces en el
  HTML —al pie en el celular, en la línea del pago en el computador—: en una
  prueba se pide el que se ve.

## El encabezado del día, en una línea (2026-11-21)

Lo pidió el cliente con una foto de su notebook, del domingo 29: *"Todo
puedes dejarlo todo en una línea. Solo tienes que achicar todo un poco."*

**Qué pasaba**: el encabezado de la página del día ya era un solo campo —el
día a la izquierda, *Qué preparar* y *Cómo viene el pago* a la derecha— pero
con tres azulejos por lado y *Ya no vienen*, la fila del pago bajaba debajo
de la de los menús **por veinte pixeles**, y el campo medía 250px en vez de
150.

**Qué hace ahora**, solo en el computador (`lg:`):

- **Todo un poco más chico**: el título a 18px en vez de 20, los azulejos con
  10px de relleno y el número a 26px en vez de 30, y 16px entre los bloques
  en vez de 32. Ninguna letra baja de 13px.
- **Las dos filas de azulejos se angostan antes de bajar.** Van sin
  `flex-wrap`: si falta ancho, se dobla la nota de un azulejo (*1 reserva · /
  liberaron su lugar*) en vez de mandar una fila entera abajo.
- **Qué se dobla primero** (`Azulejo`): la cuenta de la nota —*1 reserva*—
  nunca se corta; la explicación de después del ` · ` sí. El azulejo que
  tiene explicación cede ocho veces más ancho que los demás, así que se dobla
  esa nota antes que el título de su vecino. Y una palabra de hasta tres
  letras no queda sola: *A Brasas / abiertas*, no *A / Brasas / abiertas*.
- **Si ni así cabe** —muchísimos menús, o una pantalla de 1024px—, el bloque
  de azulejos pasa completo debajo del día. Lo decide el `flex-wrap` de la
  caja con el ancho mínimo de ese bloque: por eso **no lleva `min-w-0`**.
- **`Azulejo` pasó a ser una pieza** (`components/Azulejo.tsx`): estaba
  copiado en la página del día y en la cara de reservas de la ventana del
  equipo, y al tener que cambiarlo se unió (regla *un cambio de diseño se
  lleva a sus parecidos*). En la ventana del equipo va con `compacto`, que
  es el relleno que ya tenía.
- **El ancho que sobra se reparte entre los azulejos** (lo pidió el cliente
  al ver la primera versión, con todo cargado a la izquierda y un hueco a la
  derecha: *"lo puedes distribuir de mejor forma horizontal, más
  equitativo"*). Cada grupo crece según cuántos azulejos tiene y cada
  azulejo crece lo mismo (`estira`), así que la línea llega al borde
  derecho, como las cajas de abajo. **Y las dos filas miden el mismo alto**:
  un azulejo sin nota (*Tradiciones*) queda tan alto como uno con nota
  (*Pagadas · 3 reservas*). Las mesas y la ventana del equipo no se estiran.

**Medido a 1280×650** en el panel de ejemplo:

| Día | Antes | Ahora |
|---|---|---|
| 2 menús y 3 estados de pago, con *Ya no vienen* | una línea, 149px | una línea, 137px |
| 4 menús y 2 estados | una línea, 149px | una línea, 137px |
| 4 menús y 4 estados, con *Abonadas* y *Ya no vienen* (el más cargado) | **dos filas, 258px** | **una línea, 170px**, con dos notas dobladas |

El caso de la foto —3 menús y 3 estados— no está en el panel de ejemplo. Con
los anchos medidos de cada pieza, antes sumaba 1.234px en 1.214 disponibles;
ahora suma unos 1.094.

- **El celular mide lo mismo que antes** (comprobado en tres días, alto de la
  página y de cada azulejo): los cambios van con `lg:`, y el azulejo sin
  `lg:` es el de siempre.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**
- **Ayuda**: no describe el tamaño del encabezado, y las fotos se sacan a
  400px: no cambian.

## Una cotización ganada en un día cerrado también se corrige (2026-11-21)

Era lo único que quedaba sin dónde confirmarse (sección anterior). Se le
preguntó al cliente y lo decidió en una línea: *"Sí, también debería poder
corregirse."*

**Qué pasaba**: guardar una cotización ganada reescribe su reserva
(`sincronizarReserva()`). Si el día de esa reserva —o el día al que se
mueve— ya estaba cerrado, el servidor pedía la lista de cambios confirmada
(`guardaDelDia()`), y la ventana de cotizar no tenía cómo mandarla: decía
*hay que confirmar la lista de cambios* y no había dónde. Ni el
administrador podía sumarle dos invitados a un evento ya cerrado.

**Qué hace ahora**: el botón *Guardar* de una ganada, cuando su día está
cerrado, abre una ventana con **la lista de lo que cambió, la casilla y
*Guardar corrección*** (`PieCorreccion`, en `apilado`: la misma pieza del
equipo, los extras y las reservas). Esa lista es la que queda en la
bitácora.

- **`cambiosDeLaCotizacion(antes, después)`** en `lib/correccion.ts` (pura,
  con pruebas) compara lo guardado con lo que la ventana va a mandar:
  - con su valor, lo que cambia la reserva: *Se mueve del miércoles 11 de
    noviembre al sábado 7 de noviembre* · *De 42 invitados a 45* ·
    *Tradiciones: cantidad de 36 a 39* (o precio, o descuento) · *Se agregó
    Sommelier: 5 × $90.000* · *Se quitó Arriendo del recinto (1 ×
    $1.500.000)* · *Total de $1.908.000 a $2.055.000*;
  - con su valor, los datos cortos: tipo de evento, descuento sobre el
    total, documento, socio comercial, día exclusivo, anticipo, saldo y UF;
  - **sin su valor**, lo que es texto largo o dato de la ficha del cliente:
    *Cambiaron las notas*, *el horario del contrato*, *lo acordado aparte*,
    *las condiciones de cancelación*, *los recordatorios* y *los datos de
    facturación* (RUT y domicilio no van a la bitácora). Hay una prueba que
    lo fija.
- **Los renglones no llevan *"Cotización de …:"* delante**, al revés que los
  de una reserva: la ventana ya dice de quién es y la bitácora lleva su
  número. Con el nombre repetido, *Cotización de X: Tradiciones: cantidad de
  36 a 39* se leía peor que el cambio solo.
- **Lo que va incluido se dice *sin costo***: al mover un evento de un día
  privado a uno público, el show ecuestre entra solo a $0, y la lista lo
  dice —*Se agregó Show ecuestre: sin costo*— en vez de *1 × $0*.
- **En un día cerrado se sigue de paso sin guardar** (`irA()`): una ganada
  guardaba al pasar de Evento a Productos; ahí habría pedido una corrección
  por paso. Ahora lo escrito se confirma **una vez**, con *Guardar*, y la
  lista sale completa —los invitados del paso 2 junto con los menús del 3—.
- **Cómo sabe la ventana que el día está cerrado**: `/api/presupuestos`
  manda `cerrados` (solo las fechas) y `puedeCorregir`. Mira las mismas dos
  fechas que el servidor: la guardada y la nueva.
- **Quien no puede corregir** (un vendedor con su propia ganada) ve la lista
  y la frase *Un día cerrado lo corrige el administrador o quien hace los
  pagos*, con *Guardar corrección* apagado. **Ningún permiso cambió**: el
  servidor sigue pidiendo `corregir` y rechazando una corrección sin lista.
- **La red de seguridad**: si hay algo sin guardar que la lista no sabe
  nombrar, dice *Cambió otro detalle de la cotización*, para que nadie quede
  sin poder guardar.
- **La bitácora**: *Corrigió una cotización ganada de un día cerrado ·
  509127 · Ganada · cambios: De 42 invitados a 45; Tradiciones: cantidad de
  36 a 39; Total de $1.908.000 a $2.055.000* (antes, *motivo: …*, que nunca
  llegó a escribirse).
- **Lecturas de Google**: ninguna más. `Cierres` entra en la tanda que
  `/api/presupuestos` ya precarga (`npm run lecturas` sigue en 1). Guardar
  no cambió.
- **Ayuda**: el `?` de *✓ Ganada* dice que con el día cerrado, al guardar,
  aparece la lista con su casilla. Ninguna foto de las misiones cambia.
- **La prueba de ventanas**: escena nueva `v-cotizar-ganada-dia-cerrado`
  (385px a 1280×650; en el celular 524px, entera en 393×740). Son 44.
- **Probado en el panel de ejemplo**, con la cotización ganada de Gonzalo
  Contreras: se movió del miércoles 11 al sábado 7, que está cerrado —la
  lista dijo el cambio de día y el show que entra sin costo—, y después, ya
  en el día cerrado, se le sumaron tres invitados y tres menús. Las dos se
  guardaron, la reserva quedó en *39 × Tradiciones + 6 × Niños · 45 personas
  · $2.055.000* y la bitácora, con las dos listas.
- **Lo que no se tocó**: *Corregir la ganada* y *Cancelar evento* ya pasaban
  en un día cerrado, con su propio motivo. Y **cambiar el nombre de un
  cliente desde su ficha** reescribe sus reservas ganadas sin pasar por esta
  guarda, también en un día cerrado: ya era así.

## El token de Shopify de la tienda real (2026-11-21)

Desde el 1 de enero de 2026 **Shopify ya no deja crear apps propias desde
el admin**. La del panel en la tienda de desarrollo nació así y sigue con su
token fijo `shpat_`; la de la tienda real, **Reservas Pirque**, se creó en el
**Dev Dashboard** con `read_orders`. Esas apps no entregan un token fijo:
entregan un Client ID y un Client secret, y con ellos se pide un token que
**dura 24 horas** (*client credentials grant*).

- **`tokenDeAcceso()`** en `lib/admin.ts`: si están `SHOPIFY_CLIENT_ID` y
  `SHOPIFY_CLIENT_SECRET`, hace un POST con formulario a
  `https://<tienda>/admin/oauth/access_token` (`grant_type=client_credentials`)
  y guarda el token hasta cinco minutos antes de que venza; si no, usa
  `SHOPIFY_ADMIN_TOKEN` como siempre. **Las credenciales mandan sobre el
  token fijo**, así que Production pasa a la real sin borrar nada.
- **Solo en Production.** Preview no las lleva y sigue con la tienda de
  desarrollo (regla de las dos tiendas, `CLAUDE.md` de la raíz).
- **Un 401 olvida el token pedido**, para que la próxima llamada pida otro.
  **`shop_not_permitted`** —la app y la tienda no son de la misma
  organización de Shopify— se dice con palabras en el error.
- **El webhook mira la fecha antes de leer la planilla** (mismo PR): un
  pedido sin `_booking_date` —los del sitio viejo— se descarta sin gastar
  lecturas de Google, y deja en los registros de Vercel `[webhook]
  orders/create pedido #1234: descartado, sin fecha de reserva`, con el
  número y nunca datos del cliente. Antes leía *Menús* primero (se vio en
  Observability: lecturas de Google en una ruta que descartaba todo) y no
  dejaba rastro: un pedido del sitio que llegara sin fecha habría
  desaparecido en silencio. Lo fija `npm run webhook`.
- **Lo usan la revisión diaria y *Revisar Shopify ahora***
  (`/api/shopify/sincronizar`). **Los webhooks no**: se firman con el
  secreto de Notificaciones y no dependen de ninguna app.
- **No apretar *Rotar*** en las credenciales de la app: cambia el secreto y
  el panel deja de pedir el token hasta actualizar la variable.
- **Lecturas de Google**: ninguna. Pedir el token cuesta una llamada a
  Shopify por instancia y por día.
- **Probado con un Shopify falso** (`prueba.ts`): sin credenciales sigue el
  token fijo sin pedir nada; con ellas pide con `client_credentials`, lo
  reusa a las 23 horas, pide otro a minutos de vencer y al cambiar de
  tienda, y `shop_not_permitted` sale con su explicación sin mostrar el
  secreto. **Contra la tienda real se comprueba en Production** con *Revisar
  Shopify ahora*: desde este entorno `lo-pirque.myshopify.com` está
  bloqueado, y el secreto no pasa por el chat.
- **Comprobado contra la tienda real el 2026-11-21**, desde el computador
  del cliente con `curl` y las mismas credenciales: el token sale, y un
  pedido real del sitio viejo responde 200 con nombre, apellido, correo y
  teléfono. O sea: la app es de la organización de la tienda, tiene
  `read_orders` y el permiso de datos protegidos.
- **La trampa de ese día**: un secreto pegado en un campo que no muestra lo
  que se escribe se pega dos o cuatro veces sin que se note, y Shopify
  responde *"Missing or invalid client secret"*. El secreto de una app de
  Shopify empieza con `shpss_` y tiene 38 caracteres.

## El ícono de la pestaña (2026-11-22)

El mismo huaso a caballo del sitio (ver "El ícono de la pestaña" en el
`CLAUDE.md` de la raíz), **con los colores invertidos: blanco sobre negro**.
Lo pidió el cliente: *"para que se nota cuando estoy en el sitio o cuando
estoy en el panel"*; el del sitio es negro sobre blanco. Está en
`src/app/icon.svg`, `src/app/favicon.ico` y `src/app/apple-icon.png`, que
Next.js enlaza solo en todas las páginas. Si se cambia el dibujo, se cambia
también en el sitio (`assets/icono/`).

- **`/icon.svg` y `/apple-icon.png` están en `PUBLICAS`** de
  `middleware.ts`: sin eso, la entrada y los links de cotización, contrato y
  trabajador, que se abren sin sesión, quedaban con el ícono genérico. Son
  dos imágenes fijas, sin datos. `favicon.ico` ya estaba fuera del
  middleware.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**

## Lo que explica, a su `?`: la pasada por todo el panel (2026-11-21)

Lo pidió el cliente mirando Turnos: *"este texto… debería ser un botón de
ayuda nomás también… revisa si hay otros lugares… vamos a capacitar a la
gente y entonces después molesta mucho texto constante"*. De ahí salió la
regla *lo que explica va en su `?`* (arriba). Se recorrió el panel entero en
cuatro tandas, un commit cada una.

**El criterio, para seguir aplicándolo**:

- **Queda a la vista**: el dato, la acción, una advertencia de estado (*Hay
  menús vendidos que no están en esta lista*, *el día queda sobrevendido*) y
  la frase que dice qué pasa al apretar (*Se guarda con 120 y se le pide
  150*).
- **Va al `?`**: el porqué, el cómo funciona, los ejemplos, de dónde sale un
  número y qué hacer si algo no calza. Con `AyudaCorta` y `tema` si el texto
  se repite (va a `AYUDAS_CORTAS`), o con `titulo` + `children` si depende de
  datos de la pantalla.
- **Se borra**: lo que ya dice otra pieza (*se guarda solo* al lado de
  `AvisoGuardado`), lo repetido y lo que solo sirve la primera vez sin un
  `AvisoFijo` que lo pueda cerrar.
- **No se tocó, a propósito**: las ventanas que preguntan antes de algo
  manual —dicen qué va a pasar, que es lo que la regla del autoguardado
  pide—, *Dejar la base en cero* (`PasoAProduccion`, se usa una vez y cada
  línea es una advertencia) y los `AvisoFijo`, que ya tienen su ✕.

**Dónde cambió**:

| Tanda | Pantallas |
|---|---|
| 1 | Turnos (*Hay N días por cerrar*), la ventana del equipo y la de extras del día, las fichas de trabajador y colaborador, Extras (link del colaborador) |
| 2 | Informe (avisos de sin marcar y extras sin confirmar, la nota de cada tarjeta, *Todavía no suma*, la ventana de deshacer un pago), la página del día (cotizado, día cerrado, contacto tapado), la recepción, el formulario de reserva, Clientes, Sobrecupo y Liberar el día, la mesa |
| 3 | Cotizaciones (*Sin fecha*, pendientes) y la ventana de cotizar: las bajadas de los hitos, los avisos de cancelada, sujeta a espacio y ganada, invitados, comisión del socio, exclusivo, alternativas, contrato, liberar para ganar; *Agregar vendedor* y los campos del documento |
| 4 | Configuración (la ayuda de cada campo y de cada sección, *Revisar Shopify ahora*), Cuentas (desactivar o quitar, la contraseña), *Ver como*, la franja *Vista gerencia*, el link de la planilla semanal, *Agregar fecha* (qué día es, la nota), los avisos de nombres que no están en la lista (Equipo, Extras, Productos), la ventana de Puestos, Productos (*Qué es*, *En una cotización*, el nombre que no se cambia), Vendedores (etapas, con socio, el documento), Estadísticas y la Bitácora |

- **Estadísticas conserva a la vista *Datos del panel, no de Fudo***, en
  negrita: el cliente pidió que se dijera; el detalle de qué suma y qué no,
  en su `?`.
- **De paso subió letra**: los rótulos de *Agregar fecha* y las opciones de
  *Qué día es* pasaron de 12 a 13-15px, y el link de renovar la planilla
  semanal de 12 a 13. `HABIA` de `letra-chica` bajó en CalendarView (1→0),
  DiaEditor (9→1), UsuariosEditor (5→3), la bitácora (3→2), y antes en
  EquipoDialogo, ExtrasDialogo y las fichas.
- **Lecturas de Google**: ninguna. **Ningún permiso cambió.**
- **Ayuda**: el `?` de Turnos, Extras e Informe y las misiones se
  revisaron; las fotos se rehicieron en cada tanda (la última: `adm-cuentas`,
  `adm-config`, `adm-bitacora`, `adm-vercomo`, `ven-resumen`,
  `pag-vendedores`, `ger-vendedores`).

## El informe, ordenado y más compacto (2026-11-21)

Lo pidió el cliente: en el celular *"los botones quedan un 15%, a veces un
20% muy grandes… es difícil entender dónde empieza un nuevo trabajador,
hasta dónde llega la tarjeta"*; que la transferencia masiva se pliegue; que
la lista vaya ordenada —arriba los que tienen plata, al final los que no
tienen nada— con un filtro *Sin marcar*; y que en el computador las tarjetas
dejen menos espacio vacío. Se mostró primero como prototipo en el panel de
ejemplo, con capturas de antes y después, y el cliente dijo que sí. Todo en
`InformeEquipo.tsx`.

- **El orden de la lista**, en las tres secciones (`enGrupos()`):
  1. quien tiene **plata en el periodo** —algo que transferir o un pago ya
     anotado—, sin rótulo;
  2. **○ Falta marcar si vino · N · todavía no suman**: sin plata, con días
     sin marcar;
  3. **Sin nada que pagar en este periodo · N**: solo días que no vino.

  **Dentro de cada grupo, por nombre, de la A a la Z** (2026-11-28, lo pidió
  el cliente: *"mejor que dentro de cada grupo sea alfabético nomás"*), en las
  tres secciones; antes iba de lo que más se paga a lo que menos. Tampoco
  salta mientras se paga. Antes del 2026-11-21 iba solo por monto, así que
  alguien con $16.500 por pagar quedaba debajo de dos en $0.
- **Filtro *Sin marcar (N)***, al lado de *Todos · Por pagar · Sin boleta*:
  quien tiene algún día sin marcar en el periodo (equipo y extras; los
  vendedores no tienen días). **Ya no hay aviso *Hay N turnos sin
  cerrar***: lo decidió el cliente el mismo día (*"basta con el botón Sin
  marcar"*). Tenía un botón *Ver a quiénes les falta →* que activaba este
  mismo filtro y, arriba de la página, filtraba una lista que quedaba fuera
  de la pantalla. Lo que el aviso decía lo dicen el filtro, con cuántos son,
  y el *⚠ sin marcar: no suma* de cada tarjeta; el `?` del informe y su
  misión dicen que esos días no suman.
- **Dónde empieza y termina cada persona**: borde de **3px y oscuro**
  (`border-hueso/55`), más grueso que cualquier línea de adentro —que van de
  1 a 2px y claras—, una sombra y 12px entre una tarjeta y la otra; abierta,
  el borde dorado entero con un anillo ancho, y un pie **▴ Cerrar · nombre**
  que dice dónde termina y la cierra sin subir. Partió en 2px y el cliente
  lo pidió más marcado el mismo día: *"que realmente se distinguen de las
  otras líneas… dentro de la tarjeta sobre todo"*.
- **En el celular, un 10 a 15% más chico**: los botones de copiar y de pago
  de 44 a 40px, los grandes de 56 a 48px, nombre y monto un punto menos,
  márgenes de 12px. El periodo en una fila (*Día · Semana · Mes · Rango*) y
  las descargas también (*Sueldos · Propinas · Completa*); en el computador
  dicen lo de siempre (desde el 2026-11-22 el periodo va en el marco de
  `ElegirPeriodo`: ver "El periodo en un marco"). **Esto cambió la regla
  PlayStation**: 44px lo que se
  usa seguido en el computador, **40px en el celular** (lo pidió el
  cliente). La página, con una persona abierta, bajó de 6.026 a unos 5.500px.
- **La transferencia masiva va plegada**: una fila *🏦 Transferencia masiva
  · Sueldos $X · Propinas $Y · Abrir ▾*; abierta, lo de siempre.
- **En el computador, la tarjeta abierta va en dos columnas** (desde 1024px):
  lo que suma y la boleta a la izquierda, Sueldo y Propina con sus botones a
  la derecha, uno debajo del otro (lado a lado, *Pagado completo* se
  cortaba). Con una persona abierta, la página bajó de 3.654 a 3.365px.
- **Y se distingue más del celular** (lo pidió el cliente el mismo día, al
  ver la propuesta: *"achicar un poco la parte de la boleta, un poco
  nomás, y sacar los botones descontar o sumar del cuadro verde y ponerlos
  encima de la columna de la derecha"*). Solo desde 1024px:
  - **− Descontar y + Sumar** van en su fila, *Ajustar el sueldo:*, arriba de
    Sueldo y Propina, con los ajustes fuera de turno debajo. En el celular
    siguen al pie de la caja verde. Es el mismo bloque dibujado en un lado o
    en el otro (`bloqueAjuste()`), no una copia.
  - **La boleta, más chica** (`CajaBoleta` con `compacta`): *Falta la
    boleta* sube a la fila del título, bruto, retención y neto van lado a
    lado, el bruto a 20px, y la nota del pie se va (la dice su `?`). Los
    mismos datos con las mismas palabras: en el link personal no cambia.
  - **Sueldo y Propina en dos filas**: el monto al lado del concepto, y
    *Copiar datos · Pagado completo · Pago parcial* en una fila de 48px.
  - La tarjeta abierta bajó de 606 a 552px de alto.
- **En el computador, una línea por persona** (lo pidió el cliente el mismo
  día, con una foto de su notebook: *"se ven solo 3 trabajadores en una
  pantalla… es mucho"*). Lo que alargaba cada tarjeta era la fila aparte
  de *⚠ 1 sin marcar*. Desde 1024px la fila cerrada tiene menos aire, el
  nombre a 15px, el total a 17px con su estado al lado (en columna, con
  ancho fijo) y 8px entre tarjetas; **desde 1280px el aviso de los sin
  marcar sube a la línea del nombre**, a 36px (tamaño secundario). Los
  botones de copiar siguen en 44px: son lo que se usa seguido. Cada tarjeta
  cerrada mide **62px** (antes unos 90, y 140 con el aviso): en una pantalla
  de 1440×780 caben 9 personas enteras, y 8 en una de 1280×720. Entre 1024 y
  1279px el aviso sigue en su línea, bajo el nombre (106px). En el celular,
  igual que antes.
- **Abierta, cabe entera en la pantalla del computador** (lo pidió el
  cliente el mismo día, con otra foto: *"que una tarjeta cabe completamente
  en la pantalla… con los espacios vacíos"*). Desde 1024px: 8px entre cajas
  y menos aire adentro, *○ Todavía no suma* con su botón *Marcar el …* al
  lado del texto, la boleta con menos relleno, los botones de pagar y de la
  boleta en 44px (eran 48) y el pie *▴ Cerrar* en 36px. Con un día sin
  marcar, la tarjeta abierta bajó de 658 a **555px**: entra en una pantalla
  de 1280×650, que es lo que deja un notebook con la barra del navegador y
  los marcadores. **Al abrirla, la página se mueve lo justo para verla
  entera** (`scrollIntoView` con `block: 'nearest'`, solo desde 1024px): si
  ya se veía no se mueve, y si quedó cortada abajo sube hasta su pie. En el
  celular no, porque ahí la tarjeta es más larga que la pantalla.
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.**
- **Ayuda**: el `?` del informe explica el orden y *Sin marcar*, y que la
  transferencia masiva se abre; la misión del informe también; las fotos del
  informe (`pag-informe`, `ger-informe`, `ope-informe`, `pag-pagar`,
  `ger-pagar`) se rehicieron.

## La tarjeta de las listas, una sola pieza (2026-11-21)

Lo pidió el cliente después de ver los bordes nuevos del informe: *"aplica
los bordes más marcados en todos lados… se debería sentir en cada pestaña de
forma similar si mostramos información similar"*. De ahí salió también la
regla *un cambio de diseño se lleva a sus parecidos* (arriba).

- **`TarjetaLista.tsx`** reúne lo que el informe tenía dibujado a mano:
  - `marcoTarjeta(abierta, tono, teñida)`: el borde de 3px y oscuro con
    sombra, y abierta el borde dorado con el anillo;
  - los tonos: `verde` (pagada, o llegó), `rojo` (no vino, o con un aviso de
    la recepción) y `apagada` (desactivada, con el borde cortado, por forma y
    no solo por color);
  - `SignoAbrir`, el círculo + / −;
  - `PieCerrar`, el pie *▴ Cerrar · nombre*;
  - `LISTA_TARJETAS`, 12px entre tarjetas y 8px en el computador;
  - `CUERPO_ABIERTO`, la línea dorada bajo la cabecera.
- **Dónde está**: Informe, Equipo, Extras, Vendedores, Clientes,
  Productos, la Recepción, las reservas de la página del día y las ventanas
  del equipo y de las actividades extras del día. Antes eran cuatro dibujos
  distintos: línea de 1px con un `+` suelto (Equipo, Extras, Clientes,
  Productos), 2px con círculo (Vendedores, Recepción, el día) y 3px (el
  informe).
- **Los puestos de la ventana del equipo del día son un grupo** (lo pidió el
  cliente el mismo día, con una foto: *"los bordes de las tarjetas de los
  distintos puestos aún no siguen esa regla… pueden ayudar a ordenar la
  vista"*): `marcoGrupo()`, con el fondo apenas teñido, para que las tarjetas
  de adentro se lean encima; el puesto al que le falta gente, en ámbar como
  antes. **Nació más claro que las tarjetas de adentro y ese mismo día se dio
  vuelta**: el marco del puesto es el más marcado. Ver "El marco del puesto
  manda" más arriba. Es la misma ventana
  desde Turnos, desde Reservas y desde la página del día, y su cara
  *Reservas* (`ReservasDelDia`) también usa la tarjeta, verde si vino y roja
  si no vino.
- **El pie *▴ Cerrar*** va en las fichas largas: Informe, Equipo, Extras,
  Vendedores, Clientes y Productos. En la Recepción no, porque la tarjeta
  termina en *Llegó / No vino*. Tampoco en las reservas del día ni en las
  ventanas del día, que son cortas.
- **Lo que se mantuvo de cada pantalla**: la distribución (en Equipo, el
  cliente dijo que en el computador estaba bien), los fondos teñidos de la
  Recepción y del día (con `teñida`), y lo que dice cada línea.
- **Ninguna lectura de Google más, ningún permiso cambió.** Las fotos de la
  ayuda de la Recepción, el día, cerrar y corregir un día y Vendedores se
  rehicieron.

## Hoy, con el fondo iluminado (2026-11-21)

Lo pidió el cliente: *"el marco fuerte de hoy está muy bien… ilumina el fondo
un poquito, para que resalte un poquito más"*. `MARCO_HOY` ganó la clase
`.fondo-hoy` (`globals.css`): una capa encima del fondo de la tarjeta y debajo
del texto —una luz cálida de sol de día (`--hoy-luz`, 22%) y un blanco tenue
de noche (9%)—. Es la misma pieza en los cuatro calendarios (Reservas,
Cotizaciones, Turnos y Extras), así que cambió en los cuatro. Va en un
pseudoelemento y no como fondo para no pelear con el color del estado del
día ni con la sombra o el anillo de la tarjeta.

## La línea del día, una sola pieza para el equipo y los extras (2026-11-21)

Lo pidió el cliente en dos pasos el mismo día. Primero, con una foto de la
ventana del equipo: *"esta sección la tienes que compactar… se gasta mucho
espacio en espacio libre… los botones son muy grandes"*. Después, con una de
la ventana de las actividades: *"este pop-up sigue completamente otra lógica
de diseño y de distribución… la tarjeta adentro del extra tiene
completamente otro diseño… donde mostramos cosas parecidas usamos diseños
parecidos"*, y que los extras también tengan los ajustes.

- **`LineaDelDia.tsx`**: lo de adentro de la línea abierta de una persona,
  igual en las dos ventanas (`EquipoDialogo` y `ExtrasDialogo`):
  - `CampoAlLado`: cada dato con su nombre a la izquierda, en una fila. Los
    rótulos en mayúsculas encima de cada campo se fueron.
  - `AjustesDelDia`: *Ajustes* con **− Descontar** y **+ Sumar** en la misma
    fila. **Un ajuste se anota y se guarda con un botón** (lo pidió el
    cliente el mismo día: *"ingresar el número, luego la razón y luego
    guardar… y después lo dejas colapsar"*): abierto es una tarjeta de su
    color con el monto, el motivo y *Cómo* con botones de 36px y letra de
    13px (los cuatro motivos caben en una fila), la nota y **✓ Guardar
    −$4.000**, que se apaga hasta que haya monto y motivo (`ajusteListo()`),
    con *Cancelar* y, si ya existía, *✕ Quitar*. **Guardado se pliega a una
    fila**: *− Descuento $4.000 · Adelanto · Transferencia ✎*, y tocarla lo
    vuelve a abrir. Lo escrito vive en un borrador hasta *Guardar*; recién
    ahí pasa al día, que la ventana guarda sola como siempre. Uno a la vez:
    mientras se anota uno, *Descontar* y *Sumar* se apagan. Con un ajuste
    guardado, la línea abierta mide 292px en el computador.
  - `TotalDelDia`: propina (en el equipo) y total del día, en una línea.
  - `BotonesDeLaLinea`: *Ficha* y *Sacar del día* (pregunta antes).
  - `BotonNuevaPersona`: *+ Nuevo trabajador* / *+ Nuevo colaborador*.
- **Compacta**: la línea abierta del equipo bajó de 350 a 246px, y con un
  ajuste de 601 a 427px en el computador (643 a 506 en el celular). La
  jornada y las horas extra van en una fila desde 1024px; más angosto, una
  debajo de la otra, porque en una fila la jornada no se leía entera.
- **La ventana de las actividades se arma como la del equipo**: un grupo
  *Actividades del día* con el marco de un puesto (`marcoGrupo`), del ancho
  de una columna, con las tarjetas adentro y al pie *+ Agregar…* y *+ Nuevo
  colaborador* a todo el ancho. En la línea abierta, la actividad va en su
  fila y el monto debajo, donde el equipo tiene la jornada.
- **Los extras tienen varios ajustes, como un turno**: `Extra.ajustes`, que
  se guarda en las mismas dos columnas de `Actividades` con el formato de
  `Turnos` —`-20000|5000` · `Adelanto · Transferencia|Feriado`—
  (`leerAjustes()` / `escribirAjustes()`). **Ninguna columna nueva**, y una
  celda con un solo ajuste se lee y se escribe como siempre.
  - `ajuste` (lo que suman) y `motivo` (los motivos juntos) siguen
    existiendo y salen de la lista (`conAjustes()`): el costo del día, el
    informe, la planilla y el link personal los leen igual que antes.
  - **La boleta** cuenta cada ajuste por separado, como en un turno: un
    *Adelanto* no la baja y lo demás sí (`paraBoletaDeExtra()`).
  - `/api/extras/dia` recibe `ajustes` y los limpia como la ruta de los
    turnos; uno mandado a la antigua —un número y un motivo— cuenta como uno.
  - Una línea armada sin la lista (pruebas, código viejo) vale como un ajuste
    (`ajustesDe()`).
- **Lecturas de Google**: ninguna más. **Ningún permiso cambió.**
- **Ayuda**: el `?` de Extras dice cómo se ajusta; las fotos de cerrar y
  corregir un día se rehicieron.
- **Probado** en el panel de ejemplo a 1280 y 393: con un ajuste, la del
  equipo mide 427px y la de un extra 470 en el computador (la actividad va
  en su fila), y las dos 506 en el celular. Dos ajustes en un extra quedan
  en la planilla como `-20000|5000` · `Adelanto · Transferencia|Feriado`. Las pruebas de lógica fijan la
  lectura y escritura de dos ajustes en un extra, el costo, la línea a la
  antigua y la boleta con un adelanto. `revisarPlayStation()` no marca nada
  nuevo.

## El ajuste desde el informe (2026-11-21)

Lo pidió el cliente: *"el encargado de pagos, y para arriba, debería tener
la posibilidad en informe en la tarjeta del trabajador también agregar un
ajuste. Mismo ajuste que se puede agregar en turnos. Y claramente con su
fecha"*. Al abrir la línea de una persona del equipo están **− Descontar** y
**+ Sumar** —en el celular al pie de la caja verde *✓ Suma*; en el
computador arriba de los pagos—, que abren la ventana `AjusteInforme.tsx`.

- **Es el mismo dato que Turnos**: el monto sin signo, el motivo y cómo se
  pagó con los botones de `MOTIVOS_AJUSTE` y `MEDIOS_AJUSTE`, y una nota. Va
  **al turno de ese día**, en `Ajuste` y `Motivo del ajuste`, sumado a los
  que ya tenía. El link del trabajador, la boleta, la planilla y la ventana
  del día lo leen igual que uno anotado en Turnos.
- **El día** se elige con un botón por cada día que **vino** en el periodo
  que se mira (`diasParaAjustar()`), más **Hoy**. Parte en el último que
  vino. El ajuste suma en el periodo de esa fecha. Un día que no vino o sin
  marcar no se ofrece: su turno no suma, y el ajuste tampoco sumaría.
- **Hoy, fuera de turno** (lo pidió el cliente el mismo día: *"puede ser que
  un trabajador pida un adelanto en otro momento, que no sea un día de
  turno"*). Si hoy no tiene un turno marcado *Vino*, el ajuste va a una
  pestaña propia, **`Ajustes sueltos`** (ID · Fecha · Trabajador · Monto ·
  Motivo · Anotado por · Cuándo), que nace con el primero.
  - **No va a `Turnos` a propósito**: una fila de `Turnos` es un día
    trabajado, y la leen el planificador, la planilla semanal, el cierre y
    **el reparto de la propina**. Un turno inventado le habría quitado
    propina a los que sí vinieron.
  - **Las cuentas de plata lo leen igual**: `/api/informe` y el link
    personal lo mandan con los turnos, con forma de turno y marcado
    `suelto` (`comoTurno()`). `informeDelPeriodo()` le suma el monto **sin
    contarlo como día**, `pagoDelTurno()` lo cuenta tal cual, también
    negativo (`pagoDe()` no baja de cero por día, y un adelanto de un día sin
    turno nunca se habría descontado). La boleta lo cuenta como un ajuste de
    turno: un *Adelanto* no la baja y un *Rompió algo* sí.
  - **Dónde se ve**: en la línea de la persona, *Fuera de turno · vie 13 nov
    −$20.000 · Adelanto · Transferencia*, con **✕ Quitar**, que pregunta
    antes (`DELETE /api/equipo/ajuste?id=…`, con `pagar` y a la bitácora). En
    el link personal, en el *día por día*, con *fuera de turno* en vez del
    puesto. En las planillas, una fila *Ajuste fuera de turno* con su monto.
  - **Mirando otra semana**, la ventana lo dice: *Se anota hoy, viernes 13 de
    noviembre, fuera de turno: no cambia lo que ves, suma en la semana del 9
    – 15 de noviembre*.
  - **Una semana con solo un adelanto queda en negativo**: el sueldo dice
    *−$20.000* y no hay nada que transferir, hasta que sus turnos de esa
    semana se cierran y lo cubren.
  - **El nombre tiene que estar en el equipo**: sin turno, la ruta lo busca
    en `Trabajadores`.
- **La ventana cabe sin scroll** (lo pidió el cliente el mismo día: *"en el
  computador queda un poco grande"*). En el computador va en dos columnas
  (`max-w-2xl`), con la frase al lado del botón. En el celular es una sola
  columna, con los días sin el mes (*sáb 7*, *Hoy · vie 13*) y la ventana más
  arriba (`arriba` de `Dialogo`, solo en esta). Medida con Playwright de
  360×640 a 1920×1080: 418px de alto en el computador y 600px en el celular
  más chico, sin scroll en ninguno.
- **Es plata, así que se confirma a mano**: la ventana dice *Se anota en su
  turno del domingo 8 de noviembre. Su sueldo de 2 – 8 de noviembre pasa de
  $102.000 a $98.000*, y el botón relleno, *− Descontar $4.000*. Pide monto
  y motivo, y con *Otro*, qué fue (`ajusteDelCuerpo()`, la misma regla en la
  pantalla y en el servidor).
- **Quién**: el permiso `pagar`, o sea pagos, la gerencia y el
  administrador. El encargado de operaciones ve el informe, pero sin estos
  botones, y la ruta le responde 403.
- **Un día cerrado se corrige**: casi todo lo que se paga ya está cerrado,
  así que entra como corrección (`guardaDelDia()`), con el ajuste como
  motivo. Los tres roles con `pagar` tienen también `corregir`. En la
  bitácora queda *Descontó desde el informe* o *Sumó desde el informe*, con
  el día, la persona y el monto, y *día cerrado: queda como corrección* si
  lo estaba.
- **Toca una sola fila y solo sus dos celdas** (`agregarAjusteAlTurno()` en
  `datos.ts`): no pasa por `guardarEquipoDelDia()`, que borra y reescribe el
  día entero. Lo demás de la fila se escribe tal como se leyó, incluso una
  columna que el panel no conoce.
- **La pantalla no recarga**: cambia ese turno en lo que tiene, y el sueldo,
  el botón 📋 de copiar, lo que falta pagar y la boleta se recalculan solos.
- **Ruta**: `POST /api/equipo/ajuste` (`{fecha, trabajador, tipo, monto,
  razon, medio, nota}`) y `DELETE` para uno fuera de turno. **Lecturas de
  Google**: cuatro a lo más. Son la tanda de la ruta (Cierres, Turnos y
  Trabajadores), la pestaña donde escribe leída fresca, el encabezado de la
  bitácora y, la primera vez de cada instancia, la lista de pestañas. Lo
  fija `npm run ajuste`. **El informe y el link personal** suman `Ajustes
  sueltos` a su tanda: ninguna lectura más. **Mientras la pestaña no
  exista**, cada visita gasta una más —el panel vuelve a mirar la lista de
  pestañas antes de darla por inexistente—; deja de pasar con el primer
  ajuste fuera de turno.
- **Solo el equipo del restaurante**: los extras y los vendedores no tienen
  ajustes por día en el informe.
- **Ayuda**: un paso nuevo en el `?` del informe, el `?` chico al lado de
  los botones (`ajusteInforme`) y un punto en la misión *Pagarle a cada uno*,
  con su foto rehecha (`pag-pagar` y `ger-pagar`).
- **Probado en el panel de ejemplo** a 1280 y 393. Pagos le descuenta
  $4.000 a Luis Contreras el domingo 8 por *Adelanto · Transferencia*: la
  planilla queda con `-4000` · `Adelanto · Transferencia` en ese turno, el
  sueldo baja de $102.000 a $98.000 y la bitácora lo anota a su nombre.
  Operaciones no ve los botones. `revisarPlayStation()` solo marca los `?`
  de 30px de siempre.

## Los ajustes del día: Descontar y Sumar (2026-11-20)

Lo pidió el cliente: en la ventana del equipo del día, un ajuste se anotaba
con un monto con signo (−4000) y un motivo libre, y *"no tiene que jugar
con menos 4.000 y más 4.000"*. Ahora son **dos botones**, **− Descontar**
(rojo) y **+ Sumar** (verde), y cada ajuste es una tarjeta de su color:

- **El monto se escribe sin signo**; el tipo lo pone (`montoConSigno()`).
  Arriba de la tarjeta va el signo grande y la palabra —*Descuento* o
  *Suma*—, así que se distingue por forma y no solo por color.
- **El motivo con botones**, los que dio el cliente: al descontar *Adelanto
  · Llegó tarde · Rompió algo · Otro*; al sumar *Hora extra · Mérito ·
  Feriado · Otro* (`MOTIVOS_AJUSTE`). Apretar uno elegido lo desmarca.
- **Cómo se pagó, en los dos**: *Efectivo* o *Transferencia*
  (`MEDIOS_AJUSTE`). Lo pidió el cliente también para lo que se suma: un
  adelanto puede salir por transferencia del jefe.
- **Una nota libre** debajo; con *Otro* pide *qué fue*.
- **En la planilla no cambió nada**: `Ajuste` sigue con el monto con signo y
  `Motivo del ajuste` es texto, *"Adelanto · Transferencia · lo pidió el
  jueves"* (`motivoDePartes()` / `partesDeMotivo()`). Lo anotado antes se
  lee igual —*"llegó tarde"* escrito a mano reconoce su botón—, y el
  informe, el link de cada trabajador y la ventana del pago no se enteran.
  El tipo de una línea nueva en cero vive solo en la pantalla (`tipo`).
- Lo usan los mismos roles de antes. **Lecturas de Google**: ninguna más.
- **Probado en el panel de ejemplo** a 393 y 1280: un descuento de $4.000
  por adelanto por transferencia y una suma de $10.000 por feriado en
  efectivo quedan en la planilla como `-4000|10000` · `Adelanto ·
  Transferencia|Feriado · Efectivo`. `revisarPlayStation()` no marca nada
  nuevo (la letra de 12px que señala ya estaba en esa ventana).

## La boleta: cuánto boletear, en bruto y en neto (2026-11-20)

Lo pidió el cliente: que cada persona vea en su link **el valor que tiene
que boletear**, *"la boleta por semana y boleta por mes… y ahí se tienen que
arreglar entre ellos"*; que quien paga lo vea por persona; que se muestren
**el neto y el bruto**, *"porque en el SII hay que poner el bruto correcto
para llegar al neto correcto"*; que **el encargado de operaciones también lo
vea** (*"lo van a preguntar a él mucho"*), y que pagos y más arriba puedan
**filtrar a quien no ha mandado su boleta** para exigirla. Lógica en
`lib/boletas.ts` (pura, con pruebas), la pieza en `CajaBoleta.tsx`.

- **Lo que calcula el panel es el neto**: lo que la persona recibe (lo
  confirmó el cliente). El bruto se calcula hacia arriba, como las
  calculadoras de boletas: con 15,25%, $500.000 → **$589.971**
  (`brutoParaNeto()`, neto ÷ (1 − tasa) redondeado hacia arriba). Ese bruto
  deja el neto con cualquier redondeo del SII, o a lo más un peso más; la
  caja lo dice.
- **La tasa la fija la ley, no Configuración**, como el IVA: la tabla de la
  Ley 21.133 en `retencionDelAno()` —15,25% en 2026, 16% en 2027, 17% desde
  2028—, con **la del año en que se emite** (`fechaDeEmision()`): la boleta
  de diciembre hecha en enero ya va al 16%.
- **Qué entra**: sueldo o servicio —jornada, horas extra y ajustes—. **La
  propina nunca, y un contratado no tiene caja** (`pideBoleta()`). **Un
  *Adelanto* no baja la boleta** (lo confirmó el cliente: es plata ya
  entregada, no un menor pago); *Llegó tarde* y *Rompió algo* sí, y las
  sumas la suben (`paraBoletaDeTurno()`, `paraBoletaDeExtra()`). Del
  vendedor, cada comisión el día en que el cliente terminó de pagar y el
  sueldo fijo a fin de mes.
- **Una boleta cubre días**, y así se puede boletear por semana o por mes y
  mezclar. Cada monto se respalda con la primera boleta que cubre su día, en
  el orden en que se marcaron (`cuentaBoleta()`): dos semanas boleteadas y
  después el mes por lo que faltaba no cuentan nada dos veces. La caja dice
  *Ya boleteó $X de $Y: esta es la que falta*.
- **La pestaña `Boletas` ganó `Monto neto`**, al final y sola
  (`asegurarColumna()`): el neto que respalda esa boleta al marcarla. Si
  después alguien corrige un día y la boleta queda corta, la caja lo dice
  (*la boleta del 2 – 8 de noviembre fue por $80.000 y hoy suma $90.000*),
  la persona vuelve a salir en *Sin boleta*, y **✓ Llegó la de la
  diferencia** corrige el monto de esa fila. Las marcadas antes no tienen el
  monto y no inventan diferencias.
- **El link personal** (trabajador y extra): la caja **🧾 Tu boleta** sigue a
  la vista que tiene el link —por semana o por mes— y ofrece la otra (*Ver
  noviembre →*). Dice *✓ Ya la recibimos* o *○ Por mandar*.
- **El informe**: la misma caja al abrir la línea de cada uno, con el botón
  de siempre (*Falta la boleta / Boleta recibida*), que marca **el periodo
  que se mira**: la de la semana en la semana, la del mes en el mes. Lo
  cubierto por la boleta de otro periodo se ve en la caja y se desmarca
  mirando ese periodo. **Filtro 🧾 Sin boleta (N)**, al lado de *Todos* y
  *Por pagar*: quien ganó algo y no tiene todo respaldado; también el
  encargado de operaciones, que ya marcaba boletas. **Un socio comercial no
  lleva bruto ni neto** (factura con IVA): solo el botón.
- **Retención de boletas** bajo *Costo del periodo*: la suma de las
  retenciones del periodo, que la empresa paga en el F29, y el costo con
  ellas. Sin contratados ni socios.
- **Una persona, una boleta**: si alguien trabaja por turno y además es
  extra, sus montos van juntos en la misma caja.
- **Ningún permiso cambió**: el informe y el botón siguen con `informe` y
  `boleta`. **Lecturas de Google**: ninguna más en las pantallas; el link
  personal suma `Boletas` a su tanda.
- **Probado en el panel de ejemplo** a 393 y 1280, con un adelanto de
  $20.000 en un turno: la boleta de la semana queda en $102.000 neto y
  $120.354 bruto (el sueldo a transferir, $82.000), marcarla escribe
  `Monto neto` 102000 y el filtro baja de 10 a 9; en noviembre la caja dice
  *Ya boleteó $102.000 de $147.000* y pide $53.098 bruto por el resto; el
  link de la persona dice lo mismo; operaciones ve la caja y su filtro (sin
  los vendedores, que no ve). `revisarPlayStation()` sin hallazgos.

## Las pruebas que cuidan las reglas (2026-11-12)

Lo pidió el cliente: que la regla PlayStation y el límite de Google no
dependan de que alguien se acuerde. **Una regla que se puede medir es una
prueba**, y falla antes del PR:

| Comando | Qué cuida |
|---|---|
| `npm run lecturas` | **Cuántas lecturas de Google gasta cada ruta** que abre una pantalla (`pruebas/lecturas/`). Cada ruta se llama en Node contra un Google falso que cuenta las consultas, y tiene su tope en `TOPE`: hoy todas caben en **una** tanda (Productos, dos). Si un cambio se pasa, se junta la lectura nueva en la tanda de la ruta, o se sube el tope a propósito y el PR lo dice. Comprobado rompiéndolo: con tope 0 la ruta falla y nombra lo que leyó |
| `npm run letra-chica` | **Que nadie sume letra bajo 13px** (`text-xs`, `text-[9px]` a `text-[12px]`). Lo que ya había —80 en 22 archivos— quedó anotado en `HABIA` como punto de partida: solo puede bajar, y cuando baja la prueba pide anotarlo |
| `npm run webhook` | **El webhook de Shopify** (`pruebas/webhook.mjs`, 2026-11-21): sin firma o con la de otra tienda, 401; un pedido sin `_booking_date` se descarta **sin gastar lecturas** y deja la línea `descartado` con su número y sin datos del cliente; uno con fecha se anota. Comprobado rompiéndolo: contra la ruta de antes falla (gastaba 2 lecturas y no dejaba línea) |
| `npm run ajuste` | **El ajuste desde el informe** (`pruebas/ajuste.mjs`, 2026-11-21): el encargado recibe 403; pagos escribe una sola fila de `Turnos` y solo sus dos celdas de ajuste, sumado a lo que había; en un día cerrado entra como corrección; sin turno, 404; un día que no vino, 409; **hoy sin turno va a `Ajustes sueltos` sin tocar `Turnos`**, a alguien fuera del equipo 404, y quitarlo pide `pagar`; cuatro lecturas a lo más |
| `npm run ventanas` | **Que cada ficha y cada ventana quepa en la pantalla de un notebook y tenga sus campos alineados** (`pruebas/ventanas.mjs`, 2026-11-21). Levanta el panel de ejemplo, abre las 57 escenas de `ESCENAS` a 1280×650 y falla si una que cabía deja de caber, si una anotada en `NO_CABEN` crece, o si `revisarAlineacion()` (`pruebas/alineacion.mjs`) encuentra un campo que salta, un nombre partido o dos bordes que casi calzan. Tarda unos minutos. Con `VENTANAS_FOTOS=<carpeta>` deja una foto de cada una; con `VENTANAS_ANCHO=393 VENTANAS_ALTO=740 VENTANAS_MEDIDAS=<archivo>` solo mide, para comparar el celular antes y después de un cambio; con `VENTANAS_PLAYSTATION=1` lista lo que encuentra `revisarPlayStation()`. Si el 3125 está ocupado, `AYUDA_PUERTO=3127 npm run ventanas` |
| `npm run revisar` | Las de arriba más los tipos y las pruebas de lógica: **lo que se corre antes de cada PR** |

Y para la pasada con Playwright, **`revisarPlayStation(page)`** de
`pruebas/playstation.mjs`: devuelve la letra bajo 13px, los botones bajo
34px, si la página se corre de lado y —desde el 2026-11-21— **un texto
cortado con "…"**, en lo que se ve en ese momento. La
primera vez que se probó encontró lo que ya se sabía de la entrada (letra de
12px en los rótulos y el botón del tema de 26px).

- **La prueba de lecturas no necesita red ni credenciales**: los ganchos de
  `pruebas/lecturas/` cambian `googleapis` por el falso y resuelven `@/…`.
  Mide **GET**; una escritura nueva se mide igual, llamando la ruta en un
  script con los mismos ganchos.
- **El color y el contraste siguen siendo del ojo**: eso no lo mide nada.

## Autoguardado por defecto, y las fichas (2026-11-12)

La regla del bloque de arriba, aplicada de una vez a las tres listas de
fichas que todavía tenían botón *Guardar*: **Equipo, Extras y Clientes**.

- **Cada ficha se guarda sola y de a una**, por su propia ruta y con solo
  el campo que se tocó: `PATCH /api/equipo/trabajador`,
  `PATCH /api/extras/colaborador` y `PATCH /api/clientes`. Antes Equipo y
  Extras reescribían la lista entera con un botón al pie. El mecanismo es
  `usarGuardadoPorFicha()` (espera un segundo a que dejen de escribir, junta
  los campos, nunca manda dos guardados de la misma ficha a la vez y se
  lleva lo pendiente al cambiar de página), y cada ficha muestra su
  *Guardando… / ✓ Guardado* donde estaba el botón.
- **El nombre se confirma**: se escribe, aparece *Cambiaste el nombre ·
  Guardar el nombre · Deshacer*, y pregunta antes —en Equipo y Extras
  dice que sus turnos o días pasan al nombre nuevo (desde el 2026-11-24,
  ver "Cambiar un nombre arrastra lo guardado"; antes seguían con el de
  antes); en Clientes, que se corrige en sus cotizaciones y reservas—. Va por
  `nuevoNombre` en el `PATCH`, que rechaza un nombre vacío o repetido.
- **Agregar pide el nombre y crea la ficha en el acto** (`POST`), y la abre
  para completarla; lo demás se guarda solo.
- **Desactivar, activar y quitar preguntan y se guardan en el acto**, como
  antes en Equipo; en Extras desactivar dejó de ser un cambio pendiente.
- **Los puestos siguen con botón**: es la lista misma, en su ventana, y el
  `PUT` de `/api/equipo` ahora manda solo los puestos.
- **De paso**: el `PATCH` y el `POST` de trabajadores y colaboradores
  aceptaban sueldos y cuenta solo del **administrador** (`rol === admin`),
  aunque `sueldos` también lo tienen quien paga y la gerencia general: con
  el autoguardado sus cambios se habrían perdido callados. Ahora mira
  `puede(rol, 'sueldos')`. Y el de colaboradores pasó a ser **parcial de
  verdad**: lo que no viene se conserva.
- **Clientes reescribe las reservas de sus ganadas solo si cambió lo que la
  reserva copia** (nombre, teléfono, correo): una nota escrita no puede
  reescribir reservas en cada pausa.
- `AvisoGuardado` pasó de 12 a 13px, ahora que reemplaza al botón.

## El contacto de los clientes, por rol (2026-11-13)

Lo pidió el cliente mirando los botones 📞 · 💬 · ✉ de una reserva: *"tienen
que ser pensado individualizado, cada rol, cada persona, cada perfil tiene
que tener su… piensa bien la seguridad"*. **Lo que había**: `/api/reservas`
le mandaba a todo el que ve el calendario —vendedor incluido— **todas las
reservas de todos los días con teléfono, correo, monto y nota de pago**, y la
página del día le mostraba al vendedor el contacto de cualquier reserva, de
Shopify o de otro vendedor. `/api/presupuestos` y `/api/clientes` le
mandaban las fichas de todos los clientes, con RUT y domicilio. **Lo que no
se manda no se puede filtrar**, así que el recorte lo hace el servidor
(`lib/privacidad.ts`, puro y con pruebas):

| Rol | Teléfono y correo de los clientes |
|---|---|
| Administrador, operaciones, pagos, gerencia, y *Vista gerencia* | todos |
| Encargado de turno | las reservas **de hoy en adelante**; de las pasadas, tapado (la plata sí, porque cierra los días) |
| Vendedor | **solo lo suyo**: las reservas que anotó o que salieron de una cotización suya, y los clientes que creó o a los que les cotizó. De lo demás, el nombre y el teléfono tapado (`···· 5678`), sin correo, RUT, domicilio ni notas; de las reservas ajenas tampoco el monto, la nota de pago ni cómo se ingresa en Fudo |
| Anfitriona | ninguno, como antes (`/api/recepcion` nunca lo mandó) |

- **Un rol que no se conoce cae en "nada"** (`alcanceDeContacto()`): un rol
  nuevo ve de menos hasta que alguien decida, nunca de más.
- **Lo tapado se marca** (`contactoTapado`) y la pantalla lo dice: *🔒 ···· 4540 ·
  El contacto de esta reserva lo ven la administración y quien la atiende*,
  sin 📞 ni 💬. En `/clientes` la ficha ajena no se edita ni se borra.
- **Un contacto tapado nunca se escribe de vuelta**: el `PATCH` de una
  reserva descarta el teléfono y el correo si la cuenta los recibió tapados,
  y el de un cliente no guarda un teléfono con `····`. El vendedor no edita
  ni borra la ficha de otro (403, en el servidor).
- **Cotizarle a un cliente de otro lo vuelve suyo también**: es atenderlo, y
  queda en la bitácora como toda cotización. Las cotizaciones de otros las
  sigue viendo —es la regla del 2026-11-10: *"ve todas, edita las suyas"*—,
  pero sin el contacto del cliente.
- **Ver como** recorta como el rol que se mira: el administrador ve lo que
  vería ese vendedor.
- Probado contra el panel de ejemplo: el vendedor recibe contacto y monto
  de 2 de 35 reservas (las suyas), el encargado no recibe el de las 14
  pasadas, la administración las 35; de 6 clientes, el vendedor ve el
  contacto de 4. **Lecturas de Google**: ninguna más en las pantallas; crear,
  editar o borrar una ficha suma `Presupuestos` a su tanda.

## WhatsApp al tiro y firmado (2026-11-13)

Lo pidió el cliente junto con el contacto por rol: *"el WhatsApp debería
haber al tiro el WhatsApp"*, y que cada persona tenga lo suyo. Había cuatro
formas de abrir WhatsApp —un enlace pelado en la página del día,
`abrirFuera()` en la cotización y dos copias en Sobrecupo y Liberar el
día—, y ninguna firmaba.

- **Un solo botón**, `BotonWhatsApp` (y `abrirWhatsApp()` para los que ya
  tienen su propio botón, como *Mandarla* de la cotización). **En el
  celular** abre la aplicación (`wa.me`); **en el computador** va derecho
  al chat de **WhatsApp Web** con el mensaje escrito, sin la página
  intermedia de `wa.me` (`enlaceWhatsAppDirecto()` en `contacto.ts`). Si el
  navegador bloquea la pestaña nueva, se abre en la misma.
- **Firmado por quien lo manda** (`saludoAlCliente()`): *Hola Camila, te
  escribe Tomás de Brasas de Lo Pirque por tu reserva del sábado 14 de
  noviembre.* El nombre es el de la cuenta (el de pila) y la empresa, el
  nombre comercial de Configuración; en blanco, *Brasas de Lo Pirque*, que
  es lo que los mensajes ya decían escrito. Sin cuenta, *te escribimos*.
  Firman igual el WhatsApp de la página del día, el de la cotización y el
  contrato, el aviso de sobrecupo y el de liberar el día.
- **La página del día pone la firma una vez** (`FirmaWhatsApp`) y la leen
  sus bloques; `/api/reservas` manda el nombre comercial en la misma tanda
  de lecturas (ninguna más).
- **Solo aparece donde hay contacto**: con el contacto tapado
  (`privacidad.ts`) no hay número y el botón no se dibuja.

## El título de un link al llegar (2026-11-13)

Lo pidió el cliente: cuando la planilla semanal le llega al grupo, *"que diga
al tiro planilla semanal de Brasas"*. WhatsApp arma la vista previa de un
link con el `og:title` y la `og:description` de la página, y todos los links
del panel decían *Reservas — Brasas de Lo Pirque*, el título del panel
interno. Ahora cada link que se manda dice lo que es (`lib/vistaPrevia.ts`):

| Link | Título | Debajo |
|---|---|---|
| `/semana/<token>` | *Planilla semanal · Brasas de Lo Pirque* | Los turnos de la semana: quién trabaja cada día y en qué puesto. |
| `/mi/<token>` | *Tu resumen · Brasas de Lo Pirque* | Tus días, lo que ganaste y lo que ya se te pagó. |
| `/presupuesto/<token>` | *Cotización · Brasas de Lo Pirque* | La cotización del evento, con su detalle y las condiciones de pago. |
| `/contrato/<token>` | *Contrato · Brasas de Lo Pirque* | El contrato del evento, para revisarlo e imprimirlo. |

- **Sin fechas ni nombres en el título**: WhatsApp guarda la vista previa
  por dirección y la planilla semanal es el mismo link todas las semanas;
  una fecha quedaría vieja y un nombre se lo mostraría a todo el chat.
- **No lee la planilla**: es texto fijo. La empresa es la de los mensajes
  (`EMPRESA_DE_LOS_MENSAJES`, *Brasas de Lo Pirque*).
- **La dirección que se ve debajo** es la desde donde se copió el link
  (`window.location.origin`). **Desde el 2026-11-20 el panel también
  responde en `panel.brasasdelopirque.cl`** (ver "El dominio en Cloudflare"
  en el `CLAUDE.md` de la raíz): quien entra por ahí manda links con esa
  dirección, y los de `landing-pirque-alpha.vercel.app` siguen abriendo.
- **WhatsApp recuerda la vista previa vieja** de un link que ya se mandó:
  el título nuevo aparece en los links nuevos, o en el mismo después de
  unos días.

## La plata la confirma pagos (2026-11-13)

La regla *"la plata la cierra el encargado de pagos"* (arriba), pasada por
todo el panel. El cliente aprobó seis puntos el mismo día (*"punto 1, 2 y 3
confirmado. Punto 4 confirmado. Punto 5, ok… Ok, punto 6. Ok. 7"*) y pidió
que a pagos **le llegue una notificación con el mismo formato** que las
aprobaciones entre el encargado de turno y el de operaciones. **Ningún
permiso cambió**: `pagar` sigue siendo pagos, la gerencia general y el
administrador. Lo que cambió es qué se le muestra a quién y qué queda a
nombre de quién. Código en `lib/plata.ts` (puro, con pruebas).

| Punto | Qué hace |
|---|---|
| 1. El estado *revisado* de un cobro | **Solo lo ve quien tiene `pagar`**. El vendedor sigue viendo sus cobros y sus montos, sin *sin revisar* ni *Revisado por* |
| 2. Una reserva marcada **Pagada o Abonada a mano** | Queda a nombre de quien la marcó (`Pago anotado`) y le llega a la bandeja de pagos: **✓ Revisado** (`Pago revisado`) |
| 3. *✓ Devolución hecha* al liberar un día | Solo `pagar`; los demás leen *"La da por hecha el encargado de pagos"*. La ruta lo exige |
| 4. La comisión del vendedor y del socio | **Cuenta y se congela con los cobros que pagos revisó** (`confirmadaEl()`): el vendedor ve *pagó todo · esperando revisión de pagos*. Ganar sigue dependiendo del cobro anotado, no del revisado |
| 5. La **tarifa** de un trabajador o un extra (hora extra, jornada de preparación, sueldo de contrato, modalidad, monto habitual), cambiada por quien no puede confirmarla | Queda *por confirmar* (columna `Por confirmar`), le llega a la bandeja de **operaciones, pagos y la gerencia** (**✓ Confirmar**) y el informe lo avisa arriba de la línea. **La cuenta bancaria y el pago por jornada ya no** (2026-12-01): se guardan directo y quedan en la bitácora |
| 6. Un descuento de rectificación **ya aplicado** (estándar o aprobado) | Le llega a la bandeja de pagos: **✓ Visto** (`Descuento revisado`) |
| 7. Las boletas | Siguen como estaban |

- **Nada de esto frena a nadie**: lo anotado rige en el acto. La bandeja
  es para que quede revisado a nombre de alguien, no una aprobación. Por eso
  esos avisos **no tienen *Rechazar***: si algo no calza, se corrige en la
  reserva o en la ficha, que es donde está.
- **La firma de lo que se vio.** `Pago revisado` y `Descuento revisado`
  guardan *cuándo · quién · lo que vio* (`firmaPago()`: estado, abono,
  monto y nota; `firmaDescuento()`: el % y la rectificación). Si después
  alguien cambia el pago o el descuento, la firma no calza y **vuelve a la
  bandeja** solo, sin que nadie lo marque.
- **Lo que anota pagos queda revisado al anotarlo**: marcar Pagada, aplicar
  o aprobar un descuento, o cambiar una cuenta siendo pagos no le manda
  nada a su propia bandeja.
- **Solo lo de ahora en adelante**: un pago marcado antes de esto no tiene
  `Pago anotado` y no llena la bandeja de golpe. Las de Shopify las cobra la
  tienda y las de una cotización van por sus cobros, así que no entran.
- **Las marcas no se aceptan del navegador** (el `PATCH` de una reserva las
  descarta) y **van con la plata**: a quien la reserva le llega sin monto
  (`privacidad.ts`) le llegan vacías, porque la firma trae el monto y la nota.
- **La bandeja** es la misma (`BandejaAprobaciones`), con tres tipos nuevos
  en `lib/aprobaciones.ts`: `pago`, `descuentoVisto` y `cuenta` (`DE_PAGOS`).
  El título dice *que revisar* (o *que aprobar o revisar* si hay de los dos)
  y la bajada, *ya rige*. El pago va con su `PastillaPago`. En la página del
  día salen los de ese día, con *Ver la reserva →*.
- **Rutas nuevas**: `POST /api/reservas/revisar` (`{fila, que: 'pago' |
  'descuento'}`) y `POST /api/equipo/confirmar` (`{de: 'trabajador' |
  'colaborador', nombre}`), las dos con `pagar` y a la bitácora.
- **Lecturas de Google**: ninguna más en las pantallas. Los pagos y
  descuentos salen de las reservas que la portada ya carga; las cuentas,
  de `/api/ocupacion`, que sumó `Trabajadores` y `Colaboradores` a su tanda
  (solo las arma para `pagar`). El informe ya leía las dos.
- **Probado contra el panel de ejemplo**: el encargado marca Pagada una
  reserva a mano, rectifica otra con 10% y cambia la cuenta de un
  trabajador; a pagos le llegan los tres, al encargado y a operaciones
  ninguno. *✓ Revisado*, *✓ Visto* y *✓ Confirmar* los sacan y quedan en la
  bitácora a su nombre; si el encargado cambia después la nota del pago,
  vuelve. El encargado recibe 403 en las dos rutas nuevas y en *Devolución
  hecha*.

## Las reservas en el panel

Lo que sigue venía bajo "Reserva en línea" en la raíz: es cómo el panel
trata el pago, el cupo y la página de un día.

### Quien paga tiene preferencia: el sobrecupo (2026-11-12)

La regla es del cliente: **una reserva sin pagar queda sujeta a espacio**.
Si un día se llena, quien paga —en línea, o con el anticipo de una
cotización— tiene preferencia, y eso no puede chocar con un "no hay cupo"
por culpa de reservas que no pusieron un peso. Cuando el pago entra encima,
el día queda **por encima de su cupo** y alguien decide entre dos salidas:
**ampliar el cupo** (y traer más equipo) o **soltar** la reserva sin pagar y
avisarle al cliente.

- **Quién tiene prioridad** (`tienePrioridad()` en `ocupacion.ts`): las
  **pagadas y las abonadas** —una abonada ya puso plata—. Sin prioridad,
  todas las demás que ocupan lugar, **vengan de donde vengan**: Shopify
  *Solo reserva*, anotadas a mano por pagar y cotizaciones ganadas sin
  anticipo. Lo decidió el cliente: la regla es sobre la plata.
- **El sitio ofrece dos cupos**: `quedan` (todo lo tomado) para *Solo
  reservar* y `quedanPagando` (capacidad menos pagadas y abonadas) para
  *Pagar ahora*. Un día lleno de reservas sin pagar **se sigue ofreciendo**
  para pagar, y *Solo reservar* se apaga con *"ya solo hay lugar pagando
  ahora"*. Bajo los botones, el sitio dice que reservar sin pagar queda
  sujeto a disponibilidad, en los tres idiomas.
- **Una cotización con anticipo pagado se gana igual** aunque el día esté
  lleno de reservas sin pagar: `/convertir` y la ventana cuentan solo las
  que tienen prioridad cuando la cotización ya tiene cobros
  (`cobrado.pagado > 0`). Sin cobros se sigue rechazando como antes.
- **`sobrecupo`** en la ocupación: personas sobre el cupo. Solo en un día
  con cupo y abierto —uno fuera del calendario tiene cupo 0, no "lleno"—.
- **Dónde se avisa**: arriba de la portada y de Cotizaciones
  (`AvisoSobrecupo`, rojo, con quién está en riesgo y *Decidir →*), en la
  línea de la semana (*Sobrecupo el sáb: 12 personas de más*, que reemplaza
  al "lleno") y en la tarjeta del día (*⚠ 12 sobre el cupo · Decidir*).
  **El vendedor lo ve solo cuando la reserva en riesgo es suya**
  (`diasConSobrecupo()`).
- **Dónde se decide**: la página del día, bloque **Sobrecupo**
  (`BloqueSobrecupo.tsx`). Lista las reservas sin pagar, las más nuevas
  primero, y **sugiere** cuáles soltar hasta cubrir el exceso
  (`sugerirSoltar()`); decide la persona.
  - **Ampliar el cupo a N** (`/api/fechas/ampliar`, permiso `cupo` desde
    el 2026-11-12: gerente, quien paga y administrador; el encargado lo
    **pide**, ver "Subir el cupo es del gerente"): el
    servidor calcula el cupo con lo tomado de ese momento, **nunca por
    encima de la capacidad máxima del recinto** —`capacidad_maxima` en
    Configuración, **900** según el cliente—. Si ni así caben, sube al
    máximo y lo dice.
  - **Soltar esta reserva** (`/api/reservas/soltar`, con motivo): la marca
    *Se cayó por cupo* y abre el WhatsApp para el cliente con el mensaje ya
    escrito (`mensajeCaida()`, un solo lugar para cambiarlo). El vendedor
    suelta solo las suyas. **Una de una cotización no se suelta**: se
    cancela desde la cotización, que calcula la devolución.
- **El vendedor no decide: avisa** (2026-11-12, lo pidió el cliente). Sin
  el permiso `dias` no ve *Ampliar el cupo*; en su lugar, un recuadro
  *🙋 Esto lo decide la administración* con tres pasos —avísale, espera su
  respuesta, si te piden soltar una tuya suéltala— y **📋 Copiar el aviso**,
  un texto listo para WhatsApp con el día, el exceso y sus reservas en
  riesgo (`avisoParaAdministracion()`). **Antes de soltar, la ventana le
  pregunta** *✋ ¿La administración te dijo que la sueltes?*: el botón
  *Sí, soltar* queda apagado hasta que conteste que sí, y *Todavía no*
  copia el aviso. **Mías / Todas** filtra la lista; aparece solo cuando hay
  reservas que la cuenta no puede tocar, y el vendedor parte en *Mías*.
- **La columna `Se cayó por cupo`, y por qué no es un estado del pago.** El
  estado lo reescribe la sincronización con Shopify en cada pasada: una
  reserva de Shopify marcada cancelada en el panel volvería a *por pagar* y
  recuperaría su lugar sin que nadie se entere. Esta columna Shopify no la
  toca (`camposDeShopify()`) y `ocupaLugar()` la respeta. **El pedido en
  Shopify queda vivo**: hay que cancelarlo allá a mano —el panel lo
  recuerda—, porque hacerlo desde el panel pide un permiso de escritura que
  la app no tiene.
- **Lo que queda abierto**: avisar fuera del panel (correo o WhatsApp
  automático) cuando aparece un sobrecupo. Hoy se entera quien abre el
  panel.

### El estado del pago, en español y en dos grupos (2026-10-30)

Lo reclamó el cliente: al abrir una reserva, la pregunta del pago *"sale en
inglés y español, y eso confunde mucho"*. Era literal — el desplegable decía
`pending — paga al llegar` y la tabla del día mostraba el código pelado,
`pending`. Quien abre una reserva un sábado es la jefa de turno, en Pirque.

**Lo que se guarda no cambió**: la columna se llama `Estado Pago Shopify` y
lleva el código de Shopify, porque la escribe el webhook y tiene que calzar
con lo que manda la tienda. Lo que cambió es lo que se lee. El mapa vive en
`panel/src/lib/pagos.ts`, en un solo lugar para las dos pantallas:

| Guardado | En pantalla | Qué significa |
|---|---|---|
| `paid` | Pagada | ya pagó |
| `pending` | Por pagar | paga cuando llegue |
| `cancelled` | Cancelada | avisó que no viene |
| `refunded` | Reembolsada | se le devolvió la plata |
| `voided` | Anulada | se anuló antes de cobrarle |

**Y se simplificó sin perder nada**, que es lo que el cliente pidió: los
cinco estados van en **dos grupos** dentro del mismo desplegable —*Viene* y
*Ya no viene — libera el cupo*—, porque la pregunta de verdad es si esa
persona llega o no, y recién después cómo quedó la plata. Cinco opciones
parejas obligan a leerlas todas para elegir la primera.

- **La lista de los tres que liberan el cupo es una sola**
  (`ESTADOS_QUE_LIBERAN`): la usa `ocupaLugar()` y con ella el formulario
  arma su grupo. Con dos listas, el día que se agregue un estado el
  calendario y el formulario dirían cosas distintas de la misma reserva.
- **Un código que el panel no conozca se muestra tal cual.** Mejor que una
  celda vacía: por lo menos se entiende que hay algo nuevo.
- **La modalidad también se explica sola**: *Pago directo — paga en línea* /
  *Solo reserva — paga en el local*. Los nombres son los de la tienda y los
  del sitio, así que se quedan; lo que faltaba era decir qué son.
- **La asistencia del cliente pasó a los mismos botones Vino / No vino** del
  equipo y de las actividades extras. Era el último `<select>` de los tres
  lugares donde se pregunta exactamente lo mismo.

### Un solo vocabulario del pago, y cómo se ingresa en Fudo (2026-11-11)

Lo pidió el cliente: el estado del pago tenía que ser *"estilo PlayStation y
coherente… entre cotizaciones, Shopify y reservas manuales"*, y quien abre
la mesa tiene que ver **a primera vista con qué precio la ingresa en Fudo**.

- **Un estado nuevo, *Abonada*** (`partially_paid`, el mismo código que usa
  Shopify): pagó una parte. Viene y ocupa su lugar, y cuenta como **por
  cobrar**. La columna nueva `Abonado` (al final, se agrega sola) guarda
  cuánto. Shopify `partially_paid` → Abonada sin monto; una cotización ganada
  lo saca de sus cobros (`pagoPorCobros()`: todo → Pagada, algo → Abonada con
  lo cobrado, nada → Por pagar).
- **El mismo vocabulario en todas partes** (`PastillaPago`): de dónde viene
  —*Shopify · Pago directo*, *Shopify · Solo reserva*, *Cotización*,
  *Anotada a mano*— y cómo va, **✓ Pagada · ½ Abonada · ○ Por pagar**, con
  el ícono para distinguirlo sin leer. Rojo si ya no viene.
- **En el formulario son botones, no un desplegable**: tres grandes
  (Pagada · Abonada · Por pagar). Con Abonada pide **cuánto abonó** y dice
  cuánto falta; con Pagada o Abonada, **cómo pagó** con botones rápidos
  —*Transferencia · Efectivo · Tarjeta*, confirmados por el cliente— que
  escriben el medio, y el texto sigue libre. **La reserva se cayó…** es un
  botón aparte que abre los tres rojos. **De Shopify, el pago lo pone la
  tienda**: el formulario lo muestra y solo deja marcar que se cayó.
- **Cómo ingresarla en Fudo** (`comoIngresar()` en `lib/fudo.ts`, pura y con
  pruebas; la arma el servidor en `/api/reservas` y `/api/recepcion`). Una
  caja con su ícono, en la recepción, en la página del día y en la cara
  *Reservas* de /turnos:
  - **✓ Ya pagó · ingrésalo como pago directo**, menú por menú.
  - **$ Solo reserva · cobra el precio sin descuento**: *2 × Tradiciones a
    $49.000*, el precio de pagar en el local de Productos, y el total.
  - **½ Abonó $X · cobra el resto**, con lo que falta.
  - **De una cotización**, el precio acordado y no el de la carta.
  - **! Compró pago directo pero no aparece pagado**: que lo vea el jefe de
    turno antes de abrir la mesa. Reemplaza al viejo "⚠ pago directo sin
    pagar".
- **Esto le muestra montos a la anfitriona**, que antes no veía ninguno: es
  lo que el cliente pidió —saber qué cobrar al abrir la mesa—, y llega como
  instrucción armada, no como los datos del pago.

### Lo acordado en la cotización, en la caja de Fudo (2026-11-20)

Lo pidió el cliente: la encargada de turno y el de operaciones tienen que
ver en la reserva, al tiro, **cómo se cierra en Fudo una reserva que viene
de una cotización ganada** —*"si el arriendo estándar es 2,5 millones más
IVA, pero se acordó un descuento o un precio fijo para el show ecuestre o
para el arriendo… tiene que cerrarlo de esta forma"*—. Hasta ese día la caja
*Cómo ingresarla en Fudo* de esas reservas decía solo los menús y el total:
el arriendo, el show, la once y los descuentos no aparecían. Lógica en
`lib/fudo.ts` (`acordadoDe()`, `acordadosPorReserva()`, puras y con pruebas).

- **Una línea por línea de la cotización ganada**, tal como se firmó, dentro
  de la misma caja de Fudo (la de la recepción, la página del día y la cara
  *Reservas* de Turnos). Las líneas de la cotización reemplazan a la lista
  de menús: dicen lo mismo y además lo demás.
- **Lo que manda es el valor en Fudo, con IVA** (lo pidió el cliente el
  mismo día: *"Fudo siempre cuenta con IVA… eso es el valor que tiene que
  ingresar"*). Cada línea lo dice a la derecha, en su pastilla —*En Fudo
  $44.100 c/u · $2.116.800*—: el precio con su descuento y, si se acordó
  *+ IVA*, por 1,19. Debajo, chico, cómo se acordó (*acordado $2.000.000 +
  IVA* o *IVA incluido*) y **el precio de lista solo si se negoció otro**
  (`precioParaCotizar()` del catálogo). Al pie, *Total en Fudo, con IVA*: el
  total de la cotización (`cuentasDe()`), el mismo del documento firmado.
- **Lo negociado se marca por forma**: *≠* y negrita en la línea, y en la
  fila cerrada de la recepción y de la página del día una pastilla
  **≠ Acordado** (`MarcaAcordado`), para saberlo antes de abrir la mesa.
  Solo aparece si algo se negoció: un precio distinto de la lista o un
  descuento. A cero dice *$0 · incluido, sin costo* (el show de un día
  público). Un monto fijo va sin cantidad; uno en UF no se compara con la
  lista. El descuento sobre el total va al final: *−5% a la cuenta*.
- **Al anotar el valor final** (`MesaReserva`) dice *Lo acordado en la
  cotización N° …: $X con IVA*, y si el valor queda bajo eso avisa en ámbar
  y el botón pasa a *Guardar igual*. No bloquea: puede haber una
  rectificación de por medio. Guardado bajo lo acordado, la mesa lo sigue
  diciendo.
- **Quién lo ve** (lo decidió el cliente): el encargado de turno,
  operaciones, pagos, la gerencia y el administrador —los que tienen
  `ver`—, y el vendedor en lo suyo. **La anfitriona no**: ella sigue con la
  caja de siempre (*"la anfitriona es solo básica"*). `/api/recepcion`, que
  ella usa con `asistencia`, arma lo acordado solo si la cuenta puede `ver`;
  en `/api/reservas` va dentro de la caja de Fudo, así que el recorte de
  `privacidad.ts` lo saca junto con ella a quien no ve la plata de esa
  reserva.
- **Lecturas de Google**: ninguna más. `Presupuesto Líneas` se sumó a la
  tanda de `/api/reservas` y de `/api/recepcion` (`npm run lecturas`: 1 de 1
  en las dos).
- **Probado en el panel de ejemplo** con una cotización ganada con el
  arriendo a $2.000.000 + IVA (lista $2.500.000), el show a $300.000 + IVA
  (lista $450.000), Tradiciones con −10% y desayuno a precio de lista: el
  encargado ve las cinco líneas con su valor en Fudo y la marca en la fila,
  y la anfitriona la caja de siempre, sin marca. A 393 y 1280,
  `revisarPlayStation()` sin hallazgos en la recepción. En la página del día
  apareció uno que ya estaba —la pastilla *Faltan 12: 5 × Garzón…* corría la
  página a 393—, y se arregló en el PR siguiente: ver la nota de abajo.

**La pastilla de lo pendiente se dobla** (2026-11-20). `Pendiente`, en la
página del día, iba en una sola línea (`whitespace-nowrap`): con muchos
puestos faltantes —*Faltan 12: 5 × Garzón, 3 × Cocina, 2 × Parrilla, 2 ×
Barra*— corría la página 3px de lado en un teléfono de 393. Ahora puede ir
en dos renglones, y se parte **solo entre puestos** (`PartesSinCortar`):
*5 × Garzón* nunca queda con el número en un renglón y el puesto en el
otro. En el computador sigue en una línea. Comprobado en el panel de
ejemplo: `revisarPlayStation()` sin desborde a 393 en los días 13, 14 y 21.

### La modalidad la escribe Shopify; el estado del pago, cualquiera (2026-10-30)

Lo encontró el cliente, y era un error lógico de fondo: *"cuando se agrega una
reserva manualmente, en verdad no puede ser pago directo, porque pago directo
es solo Shopify… nosotros igual necesitamos poder abrir manualmente una
reserva que ya se pagó, por transferencia, adelantada, o como sea"*.

Tenía razón y se puede leer en una sola línea del código: `tipoPagoDe()` saca
`Tipo Pago` del **`variant_title`** del pedido, o sea de qué variante se
compró. **Es un hecho del pedido, no una opinión de nadie.** Una reserva
anotada a mano no compró ninguna variante, así que el formulario estaba
pidiendo elegir un dato que no existe — y traía `Solo reserva` puesto por
defecto, que es igual de inventado.

Los dos conceptos, separados de verdad:

| Columna | Qué es | Quién la escribe |
|---|---|---|
| `Tipo Pago` | **cómo se vendió** — qué variante se compró | **solo Shopify** |
| `Estado Pago Shopify` | **cómo va el pago** — pagada, por pagar, cancelada… | Shopify **y** el panel |
| `Nota de pago` | **cómo se pagó** una reserva a mano, en texto libre | el panel |

- **El formulario manual pregunta una sola cosa**: cómo va el pago, el
  desplegable que ya estaba en dos grupos. Una reserva pagada por
  transferencia se anota **Pagada** y ya no hay que mentir sobre la
  modalidad. Al editar una reserva de Shopify, la modalidad se **muestra
  como texto, no como campo**.
- **Y no se acepta del navegador**, ni al crear ni al editar: el `POST` la
  escribe vacía y el `PATCH` la descarta, así que una llamada directa a la
  API obedece la misma regla que un clic. Como la edición es parcial,
  descartarla conserva la que ya tenga la fila.
- **Con eso el aviso de "pago directo sin pagar" se vuelve confiable**, que
  es lo que más se gana. Es la única señal de que la regla de medios de pago
  de Shopify dejó de aplicar, y hasta ahora se podía disparar a mano sin que
  hubiera pasado nada en la tienda. Lleva además una guarda por el id, para
  las filas viejas de cuando el formulario sí dejaba elegir.

**El monto sugerido pasó a salir del estado del pago** y no de la modalidad:
pagada por adelantado es el precio con descuento, por pagar es el del local.
Es exactamente la regla de la tienda —el recargo son los $5.000 por no pagar
antes— y el monto sigue siendo editable encima.

#### La nota de pago es texto libre a propósito

Cuáles son los medios de pago del negocio es dato del cliente. Una lista
cerrada inventada acá terminaría en la planilla pareciendo que lo es, así que
se escribe "Transferencia 28/10" o "efectivo en el mesón" y listo. El campo
aparece **solo cuando la reserva está pagada**, que es cuando la pregunta
existe. Mismo criterio y mismo nombre que la `Nota de pago` de
`Trabajadores` y `Colaboradores`.

- **La columna se agrega sola la primera vez que hace falta**
  (`asegurarColumna()`), como `asegurarHoja()` hace con una pestaña. Sin eso
  el campo se habría podido escribir en el formulario sin quedar en ninguna
  parte: una columna que el panel conoce y la planilla no se lee vacía y
  `filaReserva()` saltea su índice en silencio. Se agrega al final y sin
  tocar ninguna celda de datos.
- **El sincronizador no la pisa**, igual que la asistencia: la escribe una
  persona, y un pedido que se actualiza —un pago que se confirma— la
  borraría. Está en la lista de omisiones de `camposDeShopify()`.

#### Lo que se arregló de paso: el cálculo decía otra cosa que el rótulo

`ocupacionDe()` separaba el día **por modalidad comprada** mientras la
tarjeta del calendario rotulaba el resultado como *"X pagadas / X en el
local"* y el comentario de `tipos.ts` decía *"personas que ya pagaron"*. No
era lo mismo: una reserva que compró la variante de pagar en línea y seguía
en `pending` se contaba como pagada, y esa plata no aparecía en ninguna
parte. **El rótulo tenía razón; el cálculo se había quedado atrás** — y
`faltaCobrar()` ya resolvía esto bien, con el porqué escrito, desde antes.

Ahora los dos campos se llaman `pagadas` y `porPagar` —los nombres viejos,
`online` y `local`, son justamente los que dejaron pasar la desalineación— y
el filtro de la página del día dice **Todas / Pagadas / Por cobrar**, que es
la pregunta del mesón.

### Lo que se mira primero en la página de un día (2026-10-30)

Lo pidió el cliente: agrandar lo principal y distinguirlo del resto. Son dos
filas de azulejos, **con la misma forma a propósito** —número grande arriba,
qué es debajo— porque son los dos datos por los que se abre esta página un
sábado en la mañana, y repetir la forma es lo que los deja leerse sin
aprender dos diseños:

| Fila | Qué dice |
|---|---|
| **Qué preparar** | cuántos de cada menú, en dorado |
| **Cómo viene el pago** | cuánta gente ya pagó (verde), a cuánta hay que cobrarle (ámbar) y, si las hay, cuántas liberaron su lugar (rojo) |

- **Los números grandes son personas**, para que las dos filas sumen lo
  mismo; cuántas reservas son va en la línea chica. Un "4" que fuera gente
  arriba y reservas abajo sería la clase de número que alguien suma mal.
- **El azulejo de los que ya no vienen aparece solo si los hay.** Un "0 ya no
  vienen" es ruido en la fila que se mira para saber cuánto falta cobrar.
- **En la tabla, la modalidad va en una pastilla de color**: verde *Pago
  directo*, ámbar *Solo reserva*, y debajo el estado en su propio color. Lo
  pidió el cliente para distinguirlas sin leerlas. El criterio del color es
  uno solo —**¿está la plata o no?**—, así que la combinación imposible
  (pastilla verde con estado ámbar) salta a la vista, que es justo lo que ese
  aviso quiere.
- Una reserva sin modalidad dice **"anotada a mano"** y no un guion mudo:
  decir qué es vale más que decir que falta algo.

## Los presupuestos (2026-11-01)

La capa comercial que faltaba: **cotizar antes de que exista una reserva.**
Lo pidió el cliente para poder armar un presupuesto para una agencia o un
matrimonio, mandárselo, y **verlo en el día** — con una condición que fija
todo el diseño:

> *"No puede que solo por enviar un presupuesto se ocupen cupos confirmados
> dentro del día. Solo muestra: mira, este día tienes dos presupuestos
> enviados con 43 posibles reservas, pero si no está confirmado, no toca
> nada de lo concreto."*

### La tercera categoría, que es lo que no existía

Hasta acá una reserva era una de dos cosas: **ocupa** su lugar, o **lo
liberó**. Un presupuesto no es ninguna de las dos — es *"todavía no se
sabe"*. Meterlo como un estado de pago más lo habría mostrado en rojo junto
a las canceladas, bajo el rótulo "ya no viene", que es exactamente lo
contrario de lo que es.

| | Cuenta cupo | Dónde se ve |
|---|---|---|
| Confirmada (`paid`, `pending`) | **sí** | la barra, el semáforo, el sitio |
| **Presupuesto vigente** | **no** | su propia línea, aparte |
| Ya no viene (`cancelled`, `refunded`, `voided`) | no | el azulejo rojo |

### Dos pestañas propias, no columnas en `Reservas`

| Pestaña | Qué guarda |
|---|---|
| `Presupuestos` | Una fila por cotización: id, fecha, cliente, contacto, estado, válido hasta, token del link, notas y **`ID Reserva`** |
| `Presupuesto Líneas` | Una fila por línea: concepto, cantidad, precio unitario y **cuántas personas representa** |

Es el mismo criterio que `Actividades`: vigencia, estado y líneas con precio
no significan nada en una reserva de Shopify, y una tabla con media fila
vacía es la forma más segura de que alguien sume lo que no debe. Además un
presupuesto cotiza cosas que una reserva no modela —el arriendo del recinto,
el show ecuestre— y eso no cabe en un `Menú` y un `Personas`.

**Las dos van por nombre de columna**, como `Reservas` y `Turnos`: se les
agregan y se les borran filas de a una y les van a crecer columnas.

### Las personas tienen su propia columna, y eso es la decisión

`20 × Tradiciones` son 20 personas. `1 × Arriendo del recinto` son **cero**,
y cuesta dos millones y medio. Si el conteo se dedujera de la cantidad, ese
`1` habría sumado una silla; y no hay forma de saber qué conceptos son gente
sin adivinar, porque los conceptos los escribe quien cotiza. Adivinar acá
sería publicar un número de personas que nadie dio.

Al agregar un menú se propone igual a la cantidad; en una línea libre nace
en cero, y se corrige.

### El precio se propone, no se impone

Lo pidió el cliente con el porqué: la línea nace con el precio de la pestaña
`Menús` **y se puede editar**, *"porque eso es parte de las negociaciones,
entonces se necesita esta libertad"*.

Una vez escrito, el precio de la línea **es** el precio: al convertirse en
reserva se transcribe el negociado, no se recalcula desde `Menús`. Mismo
criterio que los sueldos de un turno y los montos habituales de un
colaborador, y por el mismo motivo — lo acordado no puede cambiar solo
porque mañana cambie una tarifa.

### Qué apaga un presupuesto: la reserva, no la palabra

`cuentaComoPosible()` es **una sola condición** a propósito, porque cubre
los dos errores opuestos:

- **Contar dos veces.** Al aceptarse, el presupuesto se convierte en reserva
  y esa reserva ya ocupa cupo. Si además siguiera contando como posible, el
  día mostraría la misma gente dos veces. Por eso lo que lo apaga es
  **tener `ID Reserva`**, no estar marcado "Aceptado".
- **Desaparecer de las dos listas.** Si lo apagara la palabra, un
  presupuesto marcado "Aceptado" cuya conversión falló no estaría ni entre
  las reservas ni entre los posibles: gente que viene y que nadie ve.

Un **borrador sí cuenta**: una cotización a medio escribir es igual de
posible que una mandada, y el día muestra su estado al lado para que se vea
cuál es cuál.

**"Vencido" no se guarda, se deduce** de `Válido hasta`. Un estado guardado
habría necesitado que algo lo marcara cada día, y mientras eso no corriera
un presupuesto se vería vigente por olvido — justo el error que importa,
porque un presupuesto vencido que parece vigente sigue reservando gente que
ya no viene. El **último día todavía vale**: "válido hasta el 15" incluye el
15.

**La vigencia son 15 días**, los fijó el cliente, y vive en `Config`
(`vigencia_presupuesto`): cambiar un plazo comercial no puede obligar a
redesplegar. **En cero significa sin vencimiento**, no "vence hoy" — un
plazo de cero días mataría cada presupuesto al nacer.

### Dos líneas del mismo concepto NO se juntan

> **Cambió el 2026-11-12** (lo pidió el cliente: *"no quiero que se puedan
> poner dos veces el mismo ítem"*): **un producto del catálogo va una sola
> vez por cotización**. Ya agregado, su botón queda apagado y dice *ya está*;
> la cantidad se cambia en su línea (`yaEstaEnLaCotizacion()` en
> `cotizar.ts`). Una cortesía va como descuento de la línea. Lo que ya tenga
> dos líneas de antes no se junta solo, por lo que dice abajo. *Otra línea*
> sigue libre.

Al revés que `normalizarPlan()` y `normalizarExtras()`, y la diferencia es
real: dos turnos de la misma persona el mismo día son un error —no puede
estar en dos puestos—, pero *20 × Tradiciones* a precio de lista y
*5 × Tradiciones* de cortesía a cero son **un acuerdo**. Juntarlas borraría
lo negociado.

### La garantía, y que la prueba de verdad falla

Lo cotizado viaja **aparte** (`posibles`, un mapa por fecha) y sale en dos
campos propios de `Ocupacion` —`presupuestos` y `presupuestadas`— que nadie
más mira: no entran en `tomadas`, no descuentan de `quedan` y no mueven el
semáforo. Que entre como parámetro y no se calcule dentro de `ocupacionDe()`
es lo que mantiene esa función pura, y además deja ver de un vistazo que lo
posible entra y sale sin tocar nada del medio.

**Se comprobó rompiéndolo.** Sumando lo cotizado a `tomadas` a propósito,
fallan cuatro pruebas de una vez: las tomadas, los lugares que quedan, el
semáforo **y la que dice que el sitio sigue ofreciendo 50 lugares y no 20**.
Una prueba que no falla cuando debe no es una prueba.

Y contra los endpoints de verdad, con un día sembrado:

```
panel   2026-11-14  tomadas=7  quedan=53  semáforo=verde | presupuestos=2  posibles=43
sitio   { fecha: "2026-11-14", quedan: 53, pocos: false }
```

Los 43 son los dos vigentes. Un tercero ya convertido en reserva (50
personas) y un cuarto vencido (99) quedan fuera solos, sin que nadie los
marque.

### Lo que se lee aunque la pestaña no exista

`leerPresupuestos()` devuelve lista vacía si la pestaña no está, igual que
los turnos y las actividades: **el panel tiene que funcionar antes de que
nadie cotice nada.** Y `posiblesDeLosDias()` devuelve el mapa vacío ante
cualquier falla, que es la asimetría correcta: sin eso, un problema leyendo
una capa comercial dejaría sin calendario a quien vino a mirar las reservas.
Lo peor que puede pasar es que no se vea la línea de lo cotizado.

**Un día cerrado con algo cotizado sí se muestra**, igual que uno cerrado
con reservas: si alguien cotizó un día que después se cerró, esconderlo
escondería una conversación abierta con un cliente.

### La pantalla: `/presupuestos`

Una ficha por cotización, que se abre con un `+` — igual que `/equipo` y
`/extras`, y por lo mismo: adentro hay líneas con cantidad y precio, y eso
no cabe en una fila de tabla sin que las de una se peguen a las de la
siguiente. Cerrada es una línea: cliente, fecha, estado, personas y total.

**Se guarda con un botón, no solo.** Es la regla del panel: acá se edita la
lista misma —el cliente, las líneas, los precios— y guardar a mitad de
palabra mandaría una cotización a medio escribir. La ventana de un día, que
edita valores sobre algo que ya existe, se guarda sola; esto no.

- **Agregar menú** propone el precio desde `Menús` y lo deja editable;
  **Otra línea** nace vacía y con cero personas, para el arriendo, el show
  ecuestre o lo que sea.
- **Los cerrados se esconden** —rechazados, vencidos, ya confirmados— con
  una casilla que dice cuántos son. Esta lista solo crece, igual que la de
  trabajadores.
- **El token se crea al crear el presupuesto**, no al mandarlo, y ahí está
  la diferencia con la planilla semanal: esa abre datos del equipo, así que
  que exista tiene que ser una decisión. Un presupuesto **es** un documento
  para mandar — nace para eso.
- **La vigencia no se corre sola al editar.** Hay un botón *Renovar
  vigencia* aparte: corregir una línea no puede alargarle el plazo al
  cliente sin que nadie lo decida.

Dos campos **no se aceptan nunca del navegador**, y se descartan en el
servidor igual que la modalidad de una reserva: el **token**, porque
cambiarlo invalida el link que el cliente ya tiene, y el **`ID Reserva`**,
porque es lo que decide si este presupuesto todavía cuenta como gente
posible — dejarlo escribir desde afuera permitiría apagar o encender el
conteo de un día sin que exista ninguna reserva.

**Un presupuesto ya convertido en reserva no se borra**, y se comprueba en
el servidor: su `ID Reserva` es el rastro de dónde salió esa reserva.

### El documento: `/presupuesto/<token>`

Es lo que se le manda al cliente, y **se imprime a PDF desde el navegador**.
Se eligió sobre generar el archivo en el servidor por razones concretas: una
librería de PDF pesa megas en la función de Vercel, obliga a incrustar
fuentes para las tildes y la ñ, y cada cambio de diseño cuesta el triple.
Con `window.print()` el navegador ofrece "Guardar como PDF" —en el teléfono
también— y sale un PDF de verdad con el mismo diseño de la pantalla.

Y queda algo que un archivo no da: **el link sigue vivo.** Si se corrige un
precio, el cliente abre el mismo link y ve lo corregido, en vez de quedarse
con un adjunto viejo que nadie sabe que lo es.

- **Lee la planilla directo, sin pasar por una ruta de API**, igual que
  `/mi/`: así no hay ningún endpoint nuevo que se pueda llamar con un token
  prestado para sacar datos en bruto.
- **Un link inválido y uno borrado dicen lo mismo**, por lo mismo que en
  `/mi/`.
- **Un token vacío no encuentra nada**, aunque haya presupuestos sin token.
  Si calzara, entrar a `/presupuesto/` sin nada detrás abriría la primera
  cotización de la lista — con el precio que se le ofreció a otro cliente.
  Hay una prueba que lo fija.
- **No dibuja la barra del panel ni la tira de bienvenida.** La barra, por
  lo mismo que `/mi/`. La tira es peor: como el documento se imprime, se iba
  impresa arriba de la cotización —un cartel del panel interno en la hoja
  que recibe el cliente—. Se vio en la primera captura y por eso queda
  anotado.
- **El WhatsApp del pie es el de Eventos**, no el de Reservas: un
  presupuesto se cotiza conversando —agencias, empresas, matrimonios— y ese
  es el canal de ese público.
- **Las fechas van con `first-letter:uppercase` y no `capitalize`**, al
  revés que en el panel: `capitalize` pone mayúscula en cada palabra y
  "Sábado 5 De Diciembre" se lee descuidado en un documento que sale del
  negocio hacia un cliente.

#### El papel es blanco siempre

El bloque `@media print` de `globals.css` fuerza los colores claros sin
importar el tema del panel. Imprimir el tema oscuro gastaría un cartucho en
un fondo negro y en PDF se vería como un documento de otro planeta. Se
fuerza ahí y **no** cambiando el tema antes de imprimir, porque eso le haría
parpadear la pantalla a quien solo quería guardar el archivo. El oro también
se cambia por el de día: el del sitio da menos de 2,5:1 sobre blanco y el
total saldría casi invisible.

Comprobado emulando `print` con el panel en oscuro: fondo blanco, texto
negro, el botón y la barra en `display:none`.

### El rosado tiene nombre propio

`--rosa` en las dos paletas, como `verde`, `rojo`, `ámbar` y `cielo`, y por
lo mismo: es un **significado** —"cotizado, todavía no confirmado"— y no un
color. De día se oscurece igual que el dorado, porque el de noche sobre
papel da menos de 3:1 y "2 presupuestos" no se leería con sol encima.

### Dónde se ve, en rosado

| Pantalla | Qué muestra |
|---|---|
| Tarjeta del calendario | una pastilla —*1 presupuesto · 18 posibles*— **debajo** de la barra y de las pastillas de pago |
| Página del día | un bloque propio, debajo de Actividades extras, con quién, cuánta gente, cuánto y en qué va |
| `/turnos` | una línea *18 posibles* junto a lo demás de la celda |
| Planilla semanal y link personal | **nunca**, igual que las actividades extras |
| Sitio público | **nunca** |

Tres decisiones que vale la pena tener escritas:

- **En la tarjeta va debajo, no dentro.** Arriba está lo que ya es —el
  número grande, la barra, las pagadas y las por cobrar—; esto es lo que
  podría ser. Mezclarlo sería exactamente lo que el cliente pidió que no
  pasara.
- **En `/turnos` va al lado del estado, no en vez de.** Un presupuesto no es
  un estado del día —eso lo dice `PuntoDia`: público, cerrado, preparación—
  es una capa encima. Un sábado cerrado puede tener una cotización dando
  vueltas, y las dos cosas son ciertas.
- **En la página del día es una línea chica que se abre** (2026-11-12, lo
  pidió el cliente: tomaba mucho protagonismo para algo que no está
  decidido, y sumaba mal). Cerrada dice *2 cotizaciones en curso · 2
  clientes · hasta 32 personas, sin confirmar*; abierta, una fila por
  cotización —cliente, número, gente, *3 alternativas, de $714.000 a
  $1.285.200*, en qué va y *Abrir*—. **Las alternativas cuentan una sola
  vez**, la de más gente, igual que `posiblesPorDia()`: tres alternativas de
  12 personas eran 36 posibles.
- **El bloque del día dice por qué no suma.** *"18 personas posibles si se
  confirma este presupuesto. No ocupan cupo todavía: los números de arriba
  no los cuentan."* Va siempre, porque es justo lo que alguien daría por
  hecho mirando una tarjeta con gente.

### Convertirlo en reserva

Es **un botón propio**, que aparece solo con el presupuesto aceptado y
todavía sin reserva, y **pregunta antes**: que el cliente diga que sí y que
le tomemos el lugar son dos decisiones, y la segunda es la que le quita la
silla a otro.

**El orden de las dos escrituras es deliberado: primero la reserva, después
el vínculo.** Las dos van a la planilla y no hay transacción que las junte,
así que hay que elegir cuál falla mejor:

- **Reserva primero**: si el vínculo falla, queda la reserva ocupando su
  lugar **y** el presupuesto contando como posible. Se ve doble, es feo y
  **se nota en el acto**.
- **Vínculo primero**: si la reserva falla, el presupuesto deja de contar y
  no existe ninguna reserva. Esa gente desaparece de las dos listas y
  **nadie se entera** hasta que llegan.

El error visible gana siempre sobre el invisible. Convertir dos veces se
rechaza en el servidor, no solo en la pantalla: dos clics seguidos llegan
como dos peticiones.

Lo que queda anotado en `Reservas`, en `reservaDesdePresupuesto()`:

- **El monto es el total negociado del presupuesto**, no el recalculado
  desde `Menús`. Lo pidió el cliente con el porqué: *"se transcribe el
  precio de este presupuesto enviado, porque eso es parte de las
  negociaciones"*. Si se recalculara, el descuento acordado por teléfono
  desaparecería justo cuando pasa a ser plata que hay que cobrar.
- **Al `Menú` solo van las líneas con personas**, así que el arriendo del
  recinto no llega a la cocina. **Se probó primero filtrando con
  `canonizar()` contra la pestaña `Menús` y estaba mal**, aunque parezca el
  camino obvio: esa función devuelve *tal cual* lo que no reconoce —a
  propósito, para que un plato nuevo de la tienda aparezca igual— así que no
  sirve de filtro, y usarla como tal habría hecho desaparecer en silencio un
  menú nuevo de la lista de lo que hay que preparar. **Lo cazó una prueba**,
  y por eso quedó escrito.
- **Nace por pagar**, no pagada: aceptar un presupuesto es comprometerse a
  venir, no haber transferido.
- Lleva `Del presupuesto N° …` en la nota de pago, que es el rastro de dónde
  salió, y el `ID Reserva` queda escrito en el presupuesto.

Comprobado de punta a punta con un día de 60 lugares y dos cotizaciones:

```
antes       tomadas=0   quedan=60  | 2 presupuestos · 43 posibles   sitio: quedan 60
convierto A tomadas=25  quedan=35  | 1 presupuesto  · 18 posibles   sitio: quedan 35
convierto B tomadas=43  quedan=17  | 0 presupuestos ·  0 posibles   sitio: quedan 17
```

Las 43 personas pasaron de posibles a tomadas **sin contarse dos veces en
ningún paso**, y el segundo intento sobre el mismo presupuesto se rechaza.

**El link del documento no lleva botón de "acepto" para el cliente**, y es
deliberado: sería una puerta de escritura sin contraseña sobre un dato que
mueve el cupo de un día. El cliente responde por WhatsApp y el encargado lo
marca.

### Los que están por vencer, y los que ya se pasaron (2026-11-01)

Lo pidió el cliente, y era justo el pendiente que este archivo tenía
anotado. **Son dos avisos distintos arriba de `/presupuestos`, y no se
juntaron a propósito**, porque piden cosas opuestas:

| Aviso | Qué dice | Qué hay que hacer |
|---|---|---|
| **Por vencer** (ámbar) | *"2 presupuestos vencen pronto"* — con *vence hoy / vence mañana / vence en 3 días* | apurar al cliente, o renovar la vigencia: **todavía cuentan como gente posible** |
| **Vencidos sin respuesta** (neutro) | *"1 presupuesto venció y nadie lo cerró"* | marcarlo rechazado o renovarlo: **ya dejó de contar** |

Juntarlos en una sola lista habría mezclado *"apúrate, todavía se puede"*
con *"se te pasó"*, que es la diferencia que uno viene a mirar. Y el
segundo no es alarma: va en gris, porque un presupuesto que venció no
rompió nada —el día ya no lo cuenta— solo quedó sin cerrar.

- **El plazo del aviso son 3 días y es una constante del código**
  (`DIAS_AVISO_VENCIMIENTO`), no una fila de `Config`. La vigencia sí está
  en la planilla porque es un **plazo comercial** que el cliente le ofrece a
  alguien; *cuándo avisarle al encargado* no es dato del negocio, es una
  decisión de esta pantalla. Una fila más en `Config` sería una pregunta más
  que contestar para estrenar el panel.
- **"Vence hoy" y "vence mañana" no se escriben "en 0 días" y "en 1 día".**
  Un cero en un plazo se lee dos veces para entender que es hoy.
- **`diasParaVencer()` cuenta sumando fechas de texto**, no restando dos
  `Date`. Es la regla de todo el proyecto, y acá se nota: con husos, un
  presupuesto que vence hoy en Chile se vería vencido —o al revés— según la
  hora en que alguien abra la página desde Vercel.
- **El último día todavía vale**, igual que en `estaVencido()`: "válido
  hasta el 15" avisa el 15 y recién el 16 pasa al otro aviso.
- **Los dos avisos usan `cuentaComoPosible()` por debajo**, así que un
  presupuesto ya convertido en reserva o marcado rechazado no aparece en
  ninguno. No hay una segunda definición de "sigue abierto" esperando a
  desalinearse.
- **Apretar un vencido abre su ficha aunque esté escondida.** Los cerrados
  van ocultos tras la casilla, así que el botón del aviso destapa la lista
  antes de abrirlo; sin eso el clic no hacía nada visible, que es el peor
  resultado para un botón.

### El IVA, desglosado porque esto va a empresas (2026-11-01)

Lo pidió el cliente con el dato que fija todo el cálculo: *"en un presupuesto
que mayormente va dirigido hacia empresas hay que indicar el IVA… los precios
que nosotros ofrecemos hoy son con IVA"*.

**Los precios ya traen el IVA, así que el total no cambia.** Lo que se
calcula es el neto, hacia atrás. Al revés —sumándole 19% a lo escrito— cada
cotización habría salido un 19% más cara que el precio que anuncia el resto
del sitio, que es el error que más caro se paga: se descubre cuando el
cliente compara.

El pie del documento pasó de una línea a tres:

```
Neto       $3.000.000
IVA 19%      $570.000
Total      $3.570.000
```

- **El IVA sale de restar, no de multiplicar.** Con `neto × 0,19` los tres
  números no siempre suman —44.000 da neto 36.975 e IVA 7.025,25— y una hoja
  que va a la contabilidad de una empresa no puede tener un peso que no
  cuadra. Restando, `neto + iva === total` **siempre**. Mismo criterio que
  `repartirPropina()`, que reparte hasta el último peso.
  **Se comprobó rompiéndolo**: cambiando la resta por la multiplicación, la
  prueba falla con 70.000. Con un solo monto no se habría visto —44.000
  cuadra por casualidad— y por eso la prueba recorre once totales.
- **Va sobre el total y no línea por línea.** La suma de los netos
  redondeados de cada línea no da el neto del total, así que un documento con
  las dos cosas tendría dos netos distintos. Y a quien recibe la cotización
  le sirve el del total, que es el que pasa a su contabilidad.
- **Está dicho con palabras además del desglose**: *"Los precios de este
  presupuesto incluyen IVA."* Sin esa línea, quien lee un presupuesto en una
  empresa le suma 19% por costumbre y nos deja fuera por un impuesto que ya
  estaba cobrado.
- **La tasa es una constante del código** (`IVA` en `presupuestos.ts`), no
  una fila de `Config`, al revés que la vigencia. La diferencia es quién lo
  decide: el plazo lo fija el cliente, la tasa la fija la ley. Un campo
  editable sería un lugar donde un cero mal tecleado sale impreso.
- **Lo que se guarda no cambió.** La reserva que nace de un presupuesto
  sigue llevando el **total con IVA**, que es la plata que hay que cobrar;
  hay una prueba que lo fija. El desglose es para leerlo, no para calcular
  con él.
- **Quien cotiza ve los mismos tres números** en `/presupuestos`, porque una
  agencia pide el neto por teléfono y no puede haber que sacarlo aparte.

**De paso se arregló algo que venía de antes**: a 393px la tabla del
documento corría la página entera 11px hacia el lado. Ahora va en una caja
que se desplaza, con `relative`, como las tablas del panel — y esa caja
**deja de recortar al imprimir** (`.caja-tabla` en el `@media print`), porque
en la hoja hay ancho de sobra y lo que sobresaliera se perdería sin que nada
lo dijera.

### Lo que no tiene, y conviene que sea una decisión

- **No aparece en `/extras`.** Esa pantalla contesta quién hace el show; un
  presupuesto es otra pregunta, igual que las actividades no aparecen en el
  calendario de la portada.
- **No manda el link solo.** Se copia y se pega en WhatsApp.
  `enlaceWhatsApp()` ya está escrito en `contacto.ts` esperando la pantalla
  que lo use, y el teléfono del cliente ya se guarda normalizado.

## Las cotizaciones (desde el 2026-11-10)

**El CRM del socio se dejó de usar para cotizar**: el cliente decidió que
las cotizaciones se gestionan en este panel, dentro de *Presupuestos*. El
CRM tenía errores de lógica y de flujo, y trabaja sobre otra base de datos.
Su código se revisó para aprender de él; las lecciones están abajo. **La
conexión del panel con el CRM (leer sus eventos y publicarle nuestros días)
sigue activa** hasta que se decida apagarla.

### Lo que reportó la vendedora, y de dónde salía

| Error en el CRM | La causa | Cómo se evita acá |
|---|---|---|
| El cliente se escribe varias veces | Copiado en el contacto, en cada cotización y en el contrato; cada cotización sin contacto creaba uno nuevo | **Una ficha por cliente** (`Clientes`); se busca antes de crear |
| Se saca el show ecuestre y sigue apareciendo | El show estaba también en un texto libre de "incluidos" | Lo incluido sale **de las líneas** (Fase 2) |
| No se pueden editar los ganados | Calendario de solo lectura, y guardar un ganado lo devolvía a "Cotizado" | Una cotización ganada sigue siendo editable y no retrocede sola |
| Precios de once y desayuno malos | Escritos en el código | Viven en el **catálogo**, los escribe el cliente |

También: la cotización decía 30% de reserva y saldo 3 días antes, y el
contrato 20% y 10 días; y el contrato perdía el descuento. **Las condiciones
de pago van en un solo lugar** (Fase 3).

### Decisiones tomadas con el cliente

- **Dos pestañas, cotización y reserva, sincronizadas.** Al ganar, la
  cotización crea su reserva; si se edita después, el sistema actualiza esa
  reserva. La reserva que nace de una cotización **no se edita a mano**
  (salvo lo del día: asistencia y estado del pago). Se descartó una sola
  pestaña porque `Reservas` alimenta medio panel y el sitio.
- **El vendedor elige 5, 10 o 15% de descuento y también puede escribir el
  precio a mano** (por ahora). El descuento va **por línea y sobre el
  total**. Los porcentajes viven en `Config` (`descuentos`).
- **IVA estándar de cotización**: líneas en neto, y abajo neto, descuento,
  IVA 19% y total. El catálogo dice si cada precio trae IVA o va + IVA.
  Que los precios del sitio y de las cotizaciones no cuadren **se arregla
  después**, a propósito.
- **Show ecuestre**: en un día público va siempre, incluido y sin costo; en
  un día privado, exclusivo o cerrado es opcional y suma su precio. Un día
  que no está en el calendario cuenta como privado.

### El catálogo: la pestaña `Menús`, en pantalla *Productos* (Fase 1)

**Un solo catálogo para lo que se vende y lo que se cotiza**, para que una
cotización convertida en reserva use los mismos nombres. Las columnas nuevas
van **al final** de la pestaña, así que una planilla vieja se lee igual:

| Columna | Valores | En blanco vale |
|---|---|---|
| Tipo | Menú · Extra · Arriendo · Show | Menú |
| Sitio público | sí / no | sí |
| Cotización | sí / no | **no** |
| Cobro | Por persona · Monto fijo | Por persona |
| Precio cotización | número (en UF con decimales) | sin poner |
| IVA | Incluido · + IVA | Incluido |
| Moneda | Pesos · UF | Pesos |

- **El tipo decide qué es gente**: solo las líneas de tipo Menú suman
  invitados. Reemplaza la columna "Personas" que había que llenar a mano en
  cada línea de presupuesto.
- **"Sitio público" no toca Shopify**: decide qué ofrece el formulario de
  reserva a mano (`paraReservar()`: tipo Menú y sitio público).
- **"Cotización" en no para lo que ya existía**: Tradiciones, por ejemplo,
  queda solo para el sitio hasta que alguien lo marque.
- El precio que propone una cotización es el suyo, y si no tiene, el de
  pagar en el local (`precioParaCotizar()`).
- **Un producto que ya se vendió o se cotizó no se quita: se desactiva**
  (2026-11-10, lo pidió el cliente). Columna `Activo` al final; en blanco es
  sí. Desactivado deja de ofrecerse (`paraReservar()`, `paraCotizar()`, y un
  show desactivado no se agrega solo a un día público), pero sigue en el
  catálogo: las reservas y cotizaciones viejas lo encuentran con su tipo y
  su IVA. Quitarlo dejaba a esas cotizaciones sin tipo, y sus personas en
  cero al editarlas. *Quitar* queda solo para lo que nunca se usó; el
  servidor rechaza con 409 quitar —o renombrar— uno usado
  (`quitadosUsados()`), así que en pantalla su nombre no se edita.
- **Los desactivados se esconden tras un botón grande, *Mostrar
  desactivados (N)*** (`MostrarDesactivados.tsx`), el mismo en Productos,
  `/equipo` —donde era una casilla chica— y `/extras`. Apretado dice
  *Ocultar desactivados* y los muestra apagados en la misma lista.
- **Los precios del sitio público siguen en `precios.json`**, aparte de esta
  pestaña. Son dos lugares hoy; unificarlos es parte del arreglo de precios
  que quedó para después.

### Los clientes: pestaña `Clientes`, pantalla `/clientes` (Fase 1)

Una ficha por cliente: ID (`C-0001`…), nombre, empresa del cliente, RUT,
domicilio, teléfono, correo y notas. Código en `lib/clientes.ts`.

- **Para crear basta un nombre y un teléfono o correo.** El RUT y el
  domicilio los pide el contrato: pedirlos al cotizar es lo que hace que
  alguien invente un RUT para poder seguir.
- **Antes de crear, el servidor busca parecidos** por RUT, teléfono o
  correo (`parecidos()`), y la pantalla pregunta *"¿es alguno de estos?"*.
  Solo con *"No, es otro"* se crea igual. **El nombre solo no cuenta**: dos
  Ana Soto son dos personas.
- **Una ficha con cotizaciones no se borra**, y lo comprueba la ruta.
- **Permiso `clientes`**: administrador, encargado, quien paga **y el
  vendedor**, que es quien atiende al cliente. **El encargado de turno lo
  perdió el 2026-11-13**, junto con Cotizaciones: ver *El encargado de turno
  no ve cotizaciones*.
- **Los presupuestos de antes pasan a fichas con un botón** (*Crear las
  fichas*, en `/clientes`). `Presupuestos` ganó la columna `ID Cliente`, que
  se agrega sola. Dos presupuestos del mismo cliente quedan en una ficha, y
  correrlo de nuevo no duplica. Las columnas viejas de cliente se quedan
  hasta la Fase 2, para no perder nada.

### La empresa es la planilla

Cada panel lee **una sola planilla** (`GOOGLE_SHEET_ID`), así que no hay
columna "empresa" en productos, clientes ni cotizaciones: todo lo que hay en
una planilla es de esa empresa. **Calicanto tendrá su propia planilla**, con
el mismo código. Se eligió sobre una sola planilla con una columna empresa
en todo porque el error que importa es mezclar el cupo, el equipo o las
reservas de dos recintos, y con planillas separadas eso no puede pasar. La
contra a asumir: un cliente que cotiza con las dos tiene dos fichas, y la
vista del gerente general (Fase 5) las juntará por RUT.

Lo que cada panel sabe de sí mismo vive en `Config`: nombre comercial,
razón social, RUT, representante legal, domicilio, WhatsApp de ventas y los
datos para transferir el anticipo. Se editan en *Configuración* y **nacen en
blanco**: el CRM del socio los tenía escritos, pero no son dato confirmado
por el cliente.

### Fase 2: el calendario, el asistente y la reserva sincronizada (2026-11-10)

Decidido con el cliente: **candidato es el primer estado** de una
cotización (no algo aparte); **al ganar una alternativa, las otras del grupo
pasan solas a *No elegida***; **el vendedor ve todas y edita solo las
suyas**; y **se puede cotizar sin fecha exacta**, con una vista para
filtrarlas.

**Estados**: Candidato → Borrador → Enviada → Negociación → Ganada /
Perdida (con motivo) / No elegida. *Vencida* se deduce de la fecha, como
siempre. Los nombres viejos (`Enviado`, `Aceptado`, `Rechazado`) se leen
como los nuevos (`estadoNormal()`), sin reescribir la planilla.
- **Ganada no se pone a mano**: se llega por *Marcar ganada*
  (`/api/presupuestos/convertir`), que crea la reserva. **No elegida** la pone
  el sistema. Una ganada **no cambia de estado**: si el cliente cancela, se
  cancela la reserva en el día, que libera el cupo.

**Columnas nuevas** (al final, por nombre, se agregan solas):
`Presupuestos` gana *Invitados, Periodo, Tipo de evento, Grupo, Descuento
total, Motivo*; `Presupuesto Líneas` gana *Descuento, IVA, Sigue invitados*.
**Del cliente, una cotización nueva guarda solo el `ID Cliente`**: las
columnas *Cliente, Email, Teléfono* quedan en blanco y el nombre se resuelve
al leer (`conCliente()`). Las de antes de las fichas siguen mostrando lo que
tenían.

**Las reglas al guardar viven en `lib/cotizar.ts`** (`prepararLineas()`), y la
pantalla usa la misma función para mostrar, así que lo que se ve es lo que se
guarda:
- **La gente sale del tipo del producto**: Menú = su cantidad; lo demás, cero.
- **Ninguna línea sigue sola a los invitados** (desde el 2026-11-11, lo
  decidió el cliente: *"10 menús, pero solo 8 desayunan y 6 toman once"*).
  La once y el desayuno nacen con todos los invitados y se ajustan con − y
  +. El botón *Seguir a los invitados* se sacó; la columna `Sigue invitados`
  queda en la planilla por las filas viejas, que conservan su cantidad.
- **Un monto fijo —arriendo, show— no tiene cantidad**: va o no va. La
  pantalla no la muestra y `prepararLineas()` la deja siempre en 1.
- **El show ecuestre en un día público va siempre, incluido y a cero**, y no
  se puede quitar ni cobrar. En un día privado, exclusivo, cerrado o fuera
  del calendario es una línea opcional con su precio.

**Las cuentas son las de una cotización** (`cuentasDe()`): líneas en neto,
descuento por línea y sobre el total (5, 10 y 15 con un botón), IVA encima.
**Se suma en bruto y se baja a neto una sola vez**: llevar cada línea a neto,
redondear y volver a subir el IVA descuadraba por un peso (44 menús a $64.000
daban $2.816.001). Una línea sin marca de IVA —las de antes— cuenta como
"Incluido", así que su total no cambia.

**Precios en UF**: el catálogo ya los guarda, pero la conversión al valor
del día llega en la Fase 3. Hoy, al agregar un producto en UF, la línea nace
en $0 y la pantalla avisa que se escriba en pesos.

**La reserva derivada**:
- Se crea al marcar ganada, con el total de la cotización (descuentos e
  IVA) y la gente de sus menús o, si no tiene, sus invitados.
- **Editar una cotización ganada reescribe su reserva** (`sincronizarReserva()`):
  fecha, cliente, menús, personas y monto. Lo del día —asistencia, estado y
  nota del pago— no se toca. Si el día está cerrado, es una corrección con
  motivo (`guardaDelDia()`).
- **Editar la ficha del cliente reescribe las reservas** de sus ganadas.
- **Marcar ganada abre el día** (2026-11-11, lo reclamó el cliente: una
  ganada del miércoles 11 dejaba el día *sin cupo* con la gente adentro).
  Es la misma regla de una reserva a mano, `diaParaReservaManual()`, a
  través de `abrirElDiaSiHaceFalta()` en `datos.ts`: un día que no está en
  el calendario se crea **privado** con el cupo de siempre, uno cerrado se
  abre para nosotros, y uno sin cupo recibe el de siempre. Lo hace también
  `sincronizarReserva()`, así que **guardar una ganada de antes la arregla**
  y una ganada que cambia de fecha abre el día nuevo.
- **La reserva no se edita a mano** salvo lo del día, ni se borra: la ruta
  responde 409 y la página del día muestra *Cotización N° …* en vez de
  *Editar / Borrar*. **No hizo falta una columna nueva en `Reservas`**: el
  vínculo es el `ID Reserva` que la cotización ya guardaba.

**Las pantallas**:
- **`/presupuestos`** (en el menú, *Cotizaciones*): un calendario por semanas
  con una tarjeta por día —estado del día, candidatos, cotizaciones, ganadas
  y personas posibles, y *+ Cotizar este día*—, la vista **Sin fecha** y la
  vista **📋 Lista** (antes *Todas* y después *🔎 Buscar*; desde el
  2026-11-17 es la vista de la gerencia: ver *📋 Lista*) con tarjetas,
  filtros y buscador. Los avisos de por vencer y vencidas siguen arriba.
- **Mías / De todos** (2026-11-12, lo pidió el cliente): dos botones arriba
  de Cotizaciones, con cuántas hay en cada uno. Filtran la pantalla entera
  —calendario, *Sin fecha*, *🔎 Buscar*; **los avisos ya no** desde el
  2026-11-13: ver *Hoy, esta semana y los pendientes de cada cuenta*— por quién la creó
  (`esSuya()` en `auth.ts`); **un grupo de alternativas va entero** si una
  es suya. No cambia quién puede tocar qué. El vendedor parte en *Mías* y
  los demás en *De todos*; la elección se recuerda en el navegador
  (`localStorage`, `blp-cotizaciones-de`).
- **La ventana de cotizar** (`CotizacionDialogo`) son cuatro pasos con
  botones: Cliente (buscar o crear, con la misma pregunta de parecidos),
  Evento (fecha o *todavía no hay día exacto*, el horario —antes los invitados, hasta el 2026-12-02—, tipo y
  notas; *Guardar como candidato*), Productos (botones por producto, precio y
  descuento por línea, descuento total y las cuentas) y Condiciones —antes *Enviar*— (estado, motivo
  de pérdida, Guardar, *Marcar ganada*, copiar link, WhatsApp, documento,
  *Hacer una alternativa*, borrar). Lo de otro vendedor se ve en solo
  lectura.
- **El día de cada tarjeta lleva el punto de color y su palabra debajo**
  (2026-11-11, lo pidió el cliente): *público*, *privado*, *exclusivo*,
  *cerrado*, con `PuntoDia`, igual que la portada, `/turnos` y `/extras`.
  Para el semáforo la pantalla pide además `/api/ocupacion` de las semanas
  que muestra; un día sin ocupación —cerrado sin reservas, o fuera del
  calendario, que dice *sin abrir*— se dibuja igual con `PuntoYPalabra`. Si
  la ocupación no llega, el calendario sale igual.
- **Abrir un día no lo agranda** (2026-11-11): la tarjeta queda del mismo
  tamaño, marcada en dorado, y sus cotizaciones van en una franja a todo el
  ancho bajo su semana. Antes se estiraba a dos columnas y arrastraba el
  alto de toda la fila.
- **`/clientes`**: cada ficha muestra su historial de cotizaciones, la ganada
  en verde y las alternativas marcadas, y *+ Cotizarle*.
- **El documento** (`/presupuesto/<token>`) dice *Cotización*, toma el cliente
  de la ficha y los datos de la empresa de Configuración, muestra el periodo
  si no hay día, y las líneas en neto con el IVA al final.

### El documento de la venta (2026-11-10)

Cada cotización dice con qué se vende: **Sin documento, Boleta o Factura**,
tres botones en el paso *Enviar*. Columna `Documento` de `Presupuestos`, al
final y por nombre (`documentoDe()`).

- **En blanco es "por definir"**, y así nacen todas por ahora (lo dejó así
  el cliente). Las de antes quedan por definir: no se inventa un valor.
- **Por ahora no cambia el precio.** Todas se calculan igual, neto + IVA;
  cómo se cobra según el documento —en especial sin documento, que es parte
  de la negociación— queda para después.
- **Con factura, la misma ventana pide los datos de facturación**: razón
  social, RUT, giro y dirección. **Se guardan en la ficha del cliente**, no
  en la cotización, para no pedirlos dos veces; la ficha ganó la columna
  `Giro`. Si falta alguno, **avisa en ámbar y no bloquea**
  (`faltaParaFactura()`): el dato puede llegar después.
- **La hoja del cliente lo dice** —*Con factura*— y con factura muestra el
  RUT, el giro y la dirección de la ficha.
- **No pasa a la reserva todavía.** La reserva que nace de una cotización
  apunta a ella por el `ID Reserva`, así que el dato está a un paso; copiarlo
  a `Reservas` se hace cuando haga falta exportarlo (Chipax).

### Los menús se reparten los invitados (2026-11-10)

Lo reclamó el cliente: con 40 invitados, agregar Lo Pirque y después Niños
ponía 40 en cada uno —80 personas—. Ahora:

- **Los invitados son la gente completa, niños incluidos**, y el paso 2 lo
  dice así.
- **Un menú nuevo toma solo los invitados que faltan** (`lineaDeProducto()`):
  el primero nace con 40, el segundo con 0.
- ~~**Subir un menú se lo descuenta al primero**~~ — **cambió el
  2026-12-02**: cada menú se mueve solo y la gente es su suma (ver abajo, "La
  gente la definen los menús, y el paso 2 pide el horario").
- **Nada sigue solo a los invitados** (desde el 2026-11-11): ni un menú ni
  la once. Se fuerza en `prepararLineas()`.
- ~~Si igual no calzan, una línea ámbar lo dice~~ — desde el 2026-12-02 no
  hay dos números que puedan no calzar.

### La gente la definen los menús, y el paso 2 pide el horario (2026-12-02)

Empezó como un pedido chico: *"si se abre el evento con, por ejemplo, 20
personas, se agregan 20 menús X. Y luego en la negociación se suman o se bajan
personas. Debería funcionar que desde el paso 3, si simplemente agrego más
productos o quito productos, se correlaciona con el número de asistentes en paso
2"*. El cliente eligió que el paso 3 mandara y que un segundo menú sumara gente,
y al verlo fue más allá: *"hasta está mejor no preguntar en paso 2 por la
cantidad de gente… La cantidad de personas se define dentro de productos.
Cuántos productos se venden, menús, niños, bebés, da lo mismo. En paso 2 sería
mejor… la hora de inicio del evento y… la hora de cierre"*, *"y donde propones
por estándar la hora de apertura, pero editable, y hora de cierre lo mismo"*.

Hasta ese día había dos números: los invitados del paso 2 y la suma de los
menús. Podían no calzar (25 menús con 20 invitados), y lo que miraba los
invitados —el descuento por tramo de una promoción, *· 20 invitados* arriba de
la ventana, el mensaje a otras empresas, la bandeja— decía otra cosa que lo que
miraba los menús —el cupo, los mínimos, la reserva, el contrato, la comisión—.

- **El paso 2 ya no pregunta cuántos vienen: pide el horario.** Es el
  `ElegirHorario` que vivía en el paso 5 (*Desde* y *Hasta* con − y + de media
  hora, *↺ Volver al de siempre* y el aviso *Pasa del cierre*), con el mismo
  dato (`Horario`): parte en la apertura y el cierre de Configuración. **En el
  paso 5 se lee**, con *✎ Cambiar en el paso 2* (lo eligió el cliente: un solo
  lugar para editarlo).
- **La gente es la suma de los menús** (`invitadosSegunMenus()` en
  `lib/cotizar.ts`): todo lo que en Productos es de tipo Menú —adultos, niños,
  pequeños—. En la ventana, `invitados` sale de ahí (`invitadosSinMenus` es
  solo lo que la cotización traía guardado) y se guarda en la columna
  `Invitados` como siempre, así que la lista, el calendario, la bandeja y el
  mensaje a otras empresas no cambiaron. **El servidor la fuerza al guardar**
  (`p.invitados = nuevas.personas` en `/api/presupuestos`): ya no hay un
  segundo número que la pueda contradecir.
- **Sin menús**, la cotización usa lo que tenía guardado —las de antes, las
  importadas del CRM— o queda **sin cantidad**: un candidato nuevo no tiene
  gente hasta que se le agregan menús (lo eligió el cliente; lo aproximado va
  en las notas). Si se quitan todos los menús, se recuerda el último total
  (`ponerLineas()`), para que el que se agregue nazca con esa gente.
- **Un menú nuevo** nace con la gente que falta: el primero con lo guardado, o
  en 1 si no hay nada; los demás en 0. **Cada menú se mueve solo**
  (`cambiarCantidad()`): con 20 Tradiciones, Niños a 5 son 25 personas. Hasta
  ese día, subir un segundo menú se lo restaba al primero.
- **El aviso de cupo excedido pasó al paso 3**, donde se define la gente (el
  mismo `avisoCupo` rojo).
- **Se fueron las líneas** *"los menús suman X y los invitados son Y"* y
  *"✓ Los menús suman los N invitados"*: ya no hay dos números. **Queda un
  aviso**: los extras por persona para más gente que la de los menús
  (`extrasDeMas()`), *Once campestre va para 20 y los invitados son 15*. No se
  bajan solos —10 personas pueden ser 8 desayunos—. Va en el pie del paso en el
  computador y en el cuerpo en el celular (`CLASE_AVISO_GENTE`).
- **Aplicar una promoción sin menús pregunta *¿Para cuántas personas?*** en su
  ventana (`AplicarPromocion`), partiendo del mínimo de la promoción; con
  menús, usa su suma. El simulador parte de la suma.
- **Una ganada en un día cerrado** no cambia: el cambio de gente sale en la
  lista de la corrección (*de 20 invitados a 25*).
- Ayudas al día: *Cotizaciones* (el candidato y el paso Evento), *Agregar
  productos* y *Pasa del cierre*; la ayuda corta *Invitados* se borró. Sin
  lecturas de Google, columnas ni permisos nuevos. PR #433.

### *👁 Ver la cotización* y *📤 Mandar de nuevo*, en el paso Envío (2026-12-02)

Lo pidió el cliente con una foto del paso 4 de una cotización enviada: *"debería
ser más amigable, que haya el botón mandar de nuevo, pero también muy visible el
botón ver cotización"*. En *Seguimiento y envío* había un rótulo *MANDARLA DE
NUEVO* con *📤 Mandar…* chico a la derecha, y el documento quedaba plegado
adentro.

- **Dos botones en una fila**, ya mandada (o ganada): ***👁 Ver la
  cotización***, con borde dorado y un tinte —delineado: el relleno es del
  próximo paso—, y ***📤 Mandar de nuevo***, que abre *WhatsApp · Copiar correo ·
  Copiar link* (`BotonesMandar` con `sinVer`). Ver no pregunta *¿La mandaste?*:
  ya se mandó.
- **En el celular** los tres de mandar siguen a la vista, con su rótulo, y *Ver
  la cotización* arriba.

### El estado de una cotización, en su columna (2026-12-02)

Lo marcó el cliente con una foto del día abierto en el calendario de
Cotizaciones: *"¿regla de columnas? en los avisos de estado de cotización"*. La
pastilla del estado (*Borrador*, *Enviada*) iba pegada a la empresa, así que
quedaba donde terminara cada nombre. Eligió llevarlo a Cotizaciones y a la
Agenda.

- **Las filas de Cotizaciones** (`fila()` en `CotizacionesVista`: el día del
  calendario, la Lista, *Sin fecha* y *🆕 Nuevas del sitio*): en el computador
  la grilla (`LISTA_FILAS`) pasó de cinco a siete columnas —el cliente y su
  empresa · **el estado** · **la fecha** · los avisos · los valores · el N° ·
  *Se cayó*—. Sin fecha (el día del calendario), su celda queda vacía.
- **La Agenda** (*📞 Contactar*, *✉ Por mandar* y *Tus pendientes*): cada
  sección es una grilla (`FILAS_AGENDA`) —*Hoy* y *Próximos días* adentro, cada
  rótulo en una fila entera— con el cliente y su empresa (se doblan), el N°, el
  estado, 🗒 y 👤, cada uno en su columna.
- **Lo mide `revisarColumnas()`** (`data-columna="estado"`, y en la Agenda
  también `numero`, `notas` y `gestiona`). El celular no cambia.

### La UF del día (2026-11-10)

Los productos con precio en UF (columna `Moneda` del catálogo) ya se
cotizan en pesos al valor del día. `lib/uf.ts` lee las respuestas y
`lib/ufRed.ts` las pide; la ruta es `/api/uf`.

- **Fuentes: api.boostr.cl primero, mindicador.cl de respaldo**, las dos
  abiertas en Network access. **Las dos fallan a ratos** (comprobado ese
  día): boostr alterna entre el valor y un `{"status":"error"}` **con HTTP
  200**, y mindicador a veces no contesta. Por eso cada una se intenta dos
  veces, un valor fuera de $10.000–$200.000 se descarta, y **se guarda solo
  un valor bueno** seis horas con `unstable_cache`: la caché de `fetch`
  guardaría también el error, que es un 200.
- **La UF de la cotización queda fija** (columnas `UF` y `Fecha UF`). Se
  pide la primera vez que se agrega un producto en UF, y se cambia solo con
  *Usar la UF de hoy*: el cliente ya recibió una cifra en pesos.
- **La línea guarda su precio en UF** (`Precio UF` en `Presupuesto
  Líneas`) y el precio en pesos lo calcula `prepararLineas()` con la UF de
  la cotización, en la pantalla y en el servidor por igual.
- **La hoja del cliente** muestra *(UF 60,5 c/u)* en la línea y con qué UF
  se convirtió.
- **En local `/api/uf` falla con `ENOTFOUND`**, como el pronóstico: `next
  dev` no pasa por el proxy. Para probar, se baja la respuesta con `curl` y
  se le pasa a `ufDeBoostr()`.

### Avisos de plata en `/presupuestos` (2026-11-10)

`avisosDeCobro()` en `lib/cobros.ts`, con sus pruebas. Dos avisos:

- **Ya pagó el anticipo y falta marcarla ganada** (verde): el cliente
  cumplió y nadie le tomó la fecha; mientras tanto otro puede reservarla.
- **Saldos por cobrar** (ámbar) de las ganadas, desde 7 días antes de que
  venza (`DIAS_AVISO_SALDO`); vencido, el botón va en rojo.

No hay aviso de "anticipo vencido": el anticipo no tiene plazo propio,
porque es lo que permite ganar.

### Alternativas, guardado y paso a borrador (2026-11-10)

Lo pidió el cliente probando la ventana de cotizar.

- **Las alternativas viven dentro de la cotización.** Por dentro siguen
  siendo filas de `Presupuestos` con el mismo `Grupo`; lo que cambió es cómo
  se ven: **un número por cotización —el del grupo— y una letra por
  alternativa** (*Cotización N° 1002 · Alternativa B*, `letraDe()`). En la
  ventana hay una pestaña por alternativa, con su total, y *+ Otra
  alternativa*, que guarda lo escrito, crea la copia y la abre ahí mismo.
  En el calendario y las listas un grupo es **una** tarjeta, con la pastilla
  *N alternativas* (`alternativasDe()`, `principalDe()`). La hoja del
  cliente dice la letra.
- **Las alternativas no suman gente dos veces**: `posiblesPorDia()` cuenta
  de cada grupo una sola, la de más personas. Antes 40 invitados con dos
  alternativas eran 80 posibles.
- **Pasar de Evento a Productos guarda solo** (`irA()`): un candidato pasa
  a *Borrador*, y una cotización nueva se crea. La ventana se reabre sobre
  la cotización ya guardada, así que desde ahí se pueden anotar pagos y
  subir comprobantes. **La ventana de antes se queda a la vista mientras
  carga la otra** (2026-11-12, lo reclamó el cliente: *"desaparece todo el
  pop-up"*), tapada por un *Abriendo…* que impide apretar dos veces; vale
  también para crear una alternativa y cambiar entre A y B
  (`abrirOtra()` en `CotizacionesVista`). Antes se cerraba y quedaba la
  pantalla vacía hasta que contestaba la planilla. Antes, una cotización recién creada seguía tratándose
  como nueva en la misma ventana y no ofrecía pagos.
- ~~"Seguir a los invitados"~~ — **se sacó el 2026-11-11**: ver "Las reglas al
  guardar". Lo por persona se ajusta con − y +; un monto fijo no tiene
  cantidad.
- **El pie de cada paso es el mismo** (2026-11-11, lo pidió el cliente:
  *"estás con el botón abajo, ¿qué estoy haciendo?"*). A la derecha, el
  dorado dice a dónde va —*Ir al paso 3: Productos →*—; debajo, una línea
  solo si seguir hace algo más, como *"Al seguir, se crea la cotización"*;
  a la izquierda, *← 2 · Evento*. **El paso 4 dejó de llamarse *Enviar***
  —sonaba a que se le mandaba algo al cliente— y es **Condiciones**:
  documento, pago, contrato y cierre, con *Mandarla al cliente* como un
  bloque más.

### El botón de guardar es uno para todo el panel (2026-11-10)

Regla del cliente: *"cuando un botón ya se guardó, que me indique… y cuando
no hay nada para guardar, que esté en gris"*. `BotonGuardar.tsx`: dorado
*Guardar* con cambios, *Guardando…* mientras guarda, **gris *✓ Guardado***
sin nada pendiente. Lo usan la ventana de cotizar (que compara una firma
de lo escrito contra lo último guardado), Productos, Equipo, Extras,
Cuentas y Clientes. **Todo botón de guardar nuevo va con este
componente.** Lo que se guarda solo sigue con `AvisoGuardado`.

**Una cotización ya creada se guarda sola** (2026-11-10, lo pidió el
cliente: ahorrar el *Guardar* donde se pueda). **Desde el 2026-11-12 no
tiene botón Guardar**: donde estaba dice *✓ Guardado* / *Guardando…*
(`AvisoGuardado`), y abajo queda solo *Ir al paso N*. El botón vuelve solo
en una ganada. Cambiar de paso deja la ventana arriba. Es la regla de siempre —se
guarda solo lo que es un valor sobre algo que ya existe— y una cotización
creada lo es: cantidades, precios, descuentos, documento, condiciones.
`usarAutoguardado` con 1,2 s de espera; al cerrar la ventana o cambiar de
alternativa manda lo pendiente. El botón queda igual, en gris *✓ Guardado*
casi siempre. **Siguen con botón, a propósito**: una cotización **ganada**
(guardarla reescribe su reserva, y en un día cerrado es una corrección con
motivo), y las fichas de Productos, Equipo, Extras, Clientes y Cuentas (el
nombre es la identidad de la fila, y en las fichas el cliente pidió ver
*"Cambiaste teléfono"* antes de guardar). Comprobado: apretar **+** en una
cantidad manda un solo guardado y el botón vuelve a *✓ Guardado*.

### Condiciones de pago y cobros al cliente (2026-11-10)

**Un solo lugar dice cuánto es el anticipo y cuándo vence el saldo**:
`condicionesDe()` en `lib/cobros.ts`. La usan la ventana de cotizar, la
hoja del cliente y, en la Fase 4, el contrato. En el CRM del socio la
cotización decía 30% y 3 días y el contrato 20% y 10.

- **Configuración trae el valor por defecto**: anticipo 30% y saldo 3 días
  antes del evento (`anticipo_porcentaje`, `saldo_dias_antes`; se partió
  con los de la cotización del CRM). **Cada cotización los puede cambiar**
  —columnas `Anticipo %` y `Saldo días antes`—, porque se negocian. **En
  blanco rige Configuración; un 0 en el anticipo es *sin anticipo***, que
  es distinto (`numeroONulo()`). Se probó rompiéndolo: tratar el 0 como
  blanco hace fallar una prueba.
- **El anticipo se redondea al peso y el saldo es la resta**: los dos suman
  el total siempre.
- **El anticipo también se puede acordar en pesos** (2026-11-12, lo pidió el
  cliente: *"págame 500 más"*). Al lado del % hay *o un monto acordado*; si
  se escribe, **manda sobre el %** (columna `Anticipo monto` de
  `Presupuestos`, al final; `montoONulo()`), nunca pasa del total, y la
  pantalla y la hoja dicen *Anticipo acordado* en vez del %. *Volver al %*
  lo borra.
- **Lo pagado es del evento**: mientras ninguna alternativa esté ganada, la
  ventana de cada una cuenta lo anotado en todas (*"Anotado en otra
  alternativa, cuenta para esta"*), así que a la C solo le falta la
  diferencia de su anticipo. Lo mismo comprueba `/convertir`, y al ganar
  los cobros pasan a la ganadora.
- **Se guardan los cobros, no una casilla**: pestaña `Cobros` (ID · ID
  Presupuesto · Fecha de pago · Concepto · Monto · Medio · Nota ·
  Registrado por · Cuándo). Concepto *Anticipo*, *Saldo* u *Otro*; el
  medio es texto libre. **Todo lo cobrado cuenta primero para el
  anticipo**, se haya anotado con el concepto que sea. Un error se
  **deshace** (borra la fila, queda en la bitácora); una devolución de
  verdad es un cobro en negativo.
- **Los anota también el vendedor**, de sus cotizaciones
  (`puedeTocarPresupuesto()`), por `/api/presupuestos/cobros`. Lo comprueba
  la ruta.
- **Si hay anticipo, una cotización no pasa a ganada hasta que esté
  pagado** (lo decidió el cliente). Lo comprueba `/convertir` con 409; en
  pantalla el botón se apaga y una línea ámbar dice cuánto falta. Con
  *Sin anticipo* se gana sin cobros.
- **La reserva de una ganada toma su estado de pago de los cobros**
  (`actualizarPagoDeReserva()`): *Pagada* cuando cubren el total, *Por
  pagar* mientras falte. Una que liberó su lugar no se toca.
- **La hoja del cliente muestra las condiciones** y, si están en
  Configuración, los datos para transferir.
- **El comprobante y la revisión**: ver la sección que sigue.

### Comprobantes de pago en Google Drive, y la revisión (2026-11-10)

Cada cobro puede llevar **una foto o un PDF del comprobante**, y quien hace
los pagos **marca que lo revisó**. Decidido con el cliente: **Google Drive y
no Vercel Blob**, porque el dominio `lopirque.cl` es Google Workspace.

- **Dónde**: una **unidad compartida** del Workspace ("Comprobantes
  panel"), con la cuenta del panel —`brasas-panel@brasas-panel.iam.
  gserviceaccount.com`— como miembro con rol **Gestor de contenido** (sube
  y ordena, no administra miembros). Tiene que ser unidad compartida: una
  cuenta de servicio no tiene espacio propio en Drive. Su ID va en
  **Configuración → Carpeta de comprobantes** (`drive_comprobantes`; se
  puede pegar el link entero, `idDeDrive()` saca el ID). En blanco no se
  puede subir y la pantalla lo dice. La **Google Drive API** tiene que estar
  activada en el proyecto `brasas-panel` de Google Cloud.
- **Privado**: el archivo **nunca se sirve por un link público**. *Ver
  comprobante* pasa por `/api/presupuestos/cobros/comprobante`, que
  comprueba el permiso. El alcance es `drive.file`: el panel solo ve lo que
  él mismo creó, no el resto de la unidad.
- **Ordenado**: una carpeta por cotización, *Cotización 1002 – Eventos del
  Maipo*, y el archivo con fecha, concepto, monto e id del cobro.
- **Tope de 4 MB**, porque **Vercel no recibe más de 4,5 MB** en una
  petición. Las fotos las achica el navegador antes de subirlas
  (`achicarFoto()`: 1600 px, JPEG al 82%), así que una foto de celular de
  5 MB llega en unos cientos de KB. Un PDF va tal cual.
- **Lo sube quien anota el cobro** (el vendedor, en sus cotizaciones).
  **Cambiar el comprobante deja el cobro sin revisar**: lo revisado era el
  archivo anterior. Deshacer un cobro no borra su archivo de Drive.
- **La revisión** (columnas `Revisado por` y `Revisado` de `Cobros`) es del
  permiso **`pagar`** —administrador y quien paga—, no del vendedor: la
  gracia es que lo compruebe alguien distinto de quien lo anotó. Se ve por
  forma: *✓ Revisado por Felipe* relleno en verde, *sin revisar* con borde
  ámbar. **Un cobro revisado solo lo deshace quien revisa.** **Desde el
  2026-11-13 ese estado lo ve solo quien revisa**: ver *La plata la confirma
  pagos*.
- **Aviso en `/presupuestos`**, solo para quien paga: *N cotizaciones con
  cobros por revisar*, con cuántos y cuánto.
- Los errores de configuración se dicen con palabras (`errorDeDrive()`):
  la API sin activar, o la cuenta sin acceso a la unidad.

**La conexión con el CRM del socio está apagada** desde el 2026-11-10: ver
"El CRM del socio" más abajo. Con eso se cerró también que el vendedor
viera sus eventos.

### La página de Configuración, por secciones (2026-11-10)

Lo pidió el cliente porque *"ya estamos ampliando mucho esa parte"*. Son
seis tarjetas, cada una con su título en dorado y una línea que dice para
qué sirve, y arriba **un botón por sección** para saltar a ella:
**Reservas del sitio** (días, horario, cupo, días hacia adelante, últimos
lugares) · **Calendario del panel** (semáforo, grupo grande) ·
**Cotizaciones** (vigencia, descuentos, anticipo, saldo, carpeta de Drive) ·
**Extras y arriendo** (desde el 2026-11-20: el mínimo del show en un día
privado, ver más abajo) · **Contrato** (ciudad de firma y las medidas de
tranquilidad) · **La empresa** · **Mantención**. Van ordenadas por a quién afectan: primero lo
que ve el cliente del sitio, después el equipo, después la venta de
eventos. De paso pasaron a la regla PlayStation —títulos a 15px, ayudas a
13, cajas de 44px con su unidad al lado— y aparecieron dos campos que
existían en `Config` sin pantalla: la hora de cierre y la vigencia de una
cotización.

### El contrato (Fase 4, 2026-11-10)

**Sale de la cotización y no se escribe nada dos veces.** Es una página,
`/contrato/<token>` —el mismo token del link de la cotización—, que se
imprime a PDF desde el navegador como la hoja de la cotización. Código en
`lib/contrato.ts` (puro, con pruebas) y `components/HojaContrato.tsx`.

| Del contrato | De dónde sale |
|---|---|
| Prestador: razón social, RUT, representante y su cédula, ciudad de firma | Configuración (`empresa_ci_representante` y `contrato_ciudad` son nuevas) |
| Cliente: nombre, RUT, domicilio, teléfono | Su ficha. Una empresa firma por su razón social, representada por la persona de la ficha |
| Lugar, fecha, invitados | La cotización; el lugar es el del negocio |
| Horario | La columna `Horario` de la cotización; en blanco, el de Configuración |
| Precio | **La misma tabla de la cotización** (`TablaCotizacion`), con sus descuentos y el IVA |
| Anticipo y saldo | `condicionesDe()`, la misma de la cotización |

- **El texto es el del contrato del CRM del socio**, que es el que los
  clientes ya firmaban: no se redactó ninguna cláusula. Se arreglaron tres
  cosas, decididas con el cliente: el precio va línea por línea (el CRM lo
  partía en adulto/niño/"después de la comida" y perdía el descuento); la
  cláusula sexta dice el prestador, no *"Asados y Corderos"* escrito fijo; y
  **el anticipo se paga al firmar**, no "en N días": el panel ya exige el
  anticipo pagado para ganar, y otro plazo sería una cosa más que
  configurar.
- **La Ley 20.393 es una casilla** y **los acuerdos adicionales son texto
  libre**, por cotización (columnas `Ley 20.393` y `Acuerdos adicionales`).
  La numeración se corre sola: con las dos, la última es la DÉCIMA.
- **Lo que falta sale con una raya** para completarlo a mano, y la ventana
  lo avisa en ámbar sin bloquear: el RUT y el domicilio del cliente, los
  datos de la empresa en Configuración, el día. **La fecha de firma va
  siempre en raya**: se escribe a mano al firmar.
- **El RUT y el domicilio se escriben en el bloque Contrato y van a la
  ficha** del cliente, igual que los datos de la factura. Con factura no se
  repiten: son los mismos campos. El RUT se controla (`CampoRut`).
- **El horario se elige con − y + de media hora** (2026-11-12, lo pidió el
  cliente: *"siempre el mismo formato"*) —**desde el 2026-12-02, en el paso 2,
  Evento**: en el paso 5 se lee, con *✎ Cambiar en el paso 2*—, y se guarda como `13:00 a 18:00`
  (`normalizarHorario()` en `contrato.ts`, también en el servidor). En
  blanco rige el de Configuración; lo escrito a mano antes se lee si se
  entiende y si no se deja tal cual, con un aviso.
- **Ganada, el paso 5 no vuelve a ofrecer ganarla**: dice lo que falta para
  completar la reserva —*✓ Ganada y firmada · falta el saldo*, con *Pagó el
  saldo*— o *Cerrada* si no falta nada.

**Se firma en papel, en dos ejemplares, y se sube el firmado** (lo decidió
el cliente; era lo que se hacía con el CRM). La foto o el PDF va a Drive, a
la carpeta de la cotización junto a sus comprobantes, por
`/api/presupuestos/contrato` —que nunca lo sirve por un link público—.

- **Que esté subido es lo que dice "Contrato firmado"**: columnas
  `Contrato firmado` (el id en Drive), `Contrato subido por` y `Contrato
  subido`. No hay una casilla que pueda decir "firmado" sin el papel.
- Lo sube quien puede tocar la cotización (el vendedor, las suyas).
  Cambiarlo reemplaza al anterior; *Quitar* lo desvincula y el archivo
  queda en Drive. No se acepta del navegador por la ruta de las
  cotizaciones, y **una alternativa nace sin contrato**.
- **El link sigue vivo después de firmar.** Si se cambia la cotización, el
  contrato del link deja de coincidir con el papel, y la ventana lo dice:
  el que vale es el firmado.
- **No es requisito para marcar ganada**: eso sigue siendo el anticipo.
- **Las medidas de tranquilidad son configurables** (lo pidió el cliente
  el mismo día): cuántos cambios de fecha, hasta cuántos días antes se
  cancela y qué % de la reserva se devuelve, en Configuración → *Condiciones
  para el cliente* (hasta el 2026-11-23, en una sección *Contrato*) (`contrato_cambios_fecha`, `contrato_cancelacion_dias`,
  `contrato_reembolso`). Parten en 2, 60 y 20, los del CRM. **Un 0 saca la
  frase** del contrato —no se promete lo que no se ofrece— y sin ninguna de
  las dos no hay cláusula; la numeración se corre sola. Valen para los
  contratos que se impriman desde ahí: el papel ya firmado no cambia.
- **Sin la versión de matrimonio** (Novia y Novio, dos firmas) que tenía el
  CRM: queda para la Fase 5, con Calicanto.

### Mandarla, el seguimiento y los hitos (2026-11-11)

Lo pidió el cliente: que el panel acompañe al vendedor por las etapas,
*"estilo PlayStation… ayudar al usuario de la forma más fácil posible"*.

- **Mandarla abre y después pregunta.** WhatsApp y Correo (abre el programa
  de correo con el link, el asunto y el correo de la ficha) son **enlaces de
  verdad**: abren el mensaje listo para mandar, y **al volver al panel**
  —la página vuelve a estar a la vista o recupera el foco— preguntan *¿Le
  mandaste la cotización a …?*. Si la página nunca se fue, pregunta a los 3
  s. Copiar link pregunta enseguida. *Sí, la mandé* la pasa a **Enviada**.
  No hay WhatsApp ni correo conectados al panel; cuando los haya, la
  pregunta se reemplaza.
  **WhatsApp se abre con `window.open` y, si el navegador lo bloquea, en la
  misma pestaña** (`abrirFuera()`, 2026-11-12). Dos veces pasó que el botón
  solo preguntaba sin abrir nada —primero con un `window.open` sin
  respaldo, después con el enlace pelado—: un bloqueo de pestaña nueva no
  avisa, `window.open` sí (devuelve `null`). Y la pregunta trae *¿No se
  abrió WhatsApp?* con *Abrir de nuevo* y *Copiar el mensaje*.
- **El orden del paso 4** (2026-11-12, lo pidió el cliente): arriba
  *Documento* y *El pago*; al final, mandarla y *Seguimiento y envío*.
  Mientras no se haya mandado, el cuadro de mandarla va **antes** del
  seguimiento. Ya mandada, el próximo paso —el anticipo, *Marcar ganada*,
  el saldo— vuelve a ir al final, debajo del seguimiento.
- **La vigencia corre desde el envío**, no desde la creación: una nueva nace
  sin `Válido hasta`, y la primera vez que queda Enviada o en Negociación
  —con el botón o eligiendo la etapa a mano— el servidor anota `Enviada` y
  calcula la vigencia. **Un candidato o un borrador no vence** (`estaVencido()`).
- **Solo lo mandado cuenta en el calendario principal**
  (`cuentaEnElCalendario()`; `posiblesPorDia()` con `soloMandadas`). El
  borrador se conversa y cambia; recién mandado es gente que puede venir.
  En Cotizaciones siguen viéndose todas (`cuentaComoPosible()`).
- **El seguimiento** (`seguimientoDe()`): arriba de Cotizaciones,
  *Esperando respuesta*, con una tarjeta por cotización mandada que lleva
  N días sin moverse, o cuyo evento está a N días o menos sin ganarse. Se
  contesta ahí: *Está negociando*, *Se perdió* (con el motivo), *Sigue
  esperando* (posterga N días) y, si el evento está cerca, *Se ganó*. Los
  dos plazos son **por cotización** (`Recordar a los días`, `Preguntar días
  antes`) y en blanco rige Configuración (`seguimiento_dias` = 5,
  `seguimiento_antes_evento` = 14). En 0 no pregunta. El servidor pone
  `Último seguimiento`; el navegador nunca escribe esas fechas.
- **El estado no se elige con botones** (2026-11-12, lo pidió el cliente:
  *"se dobla información"*). Los botones *Candidato · Borrador · Enviada ·
  Negociación · Perdida* de la sección Seguimiento repetían el camino de
  arriba, y apretar el marcado lo devolvía a Borrador sin avisar: con eso
  desaparecía *Marcar ganada*. Ahora avanza solo con acciones: *Sí, la
  mandé* (Enviada), *Están negociando*, *Se perdió…* (con su motivo y
  *No se perdió: volver a abrirla*, que reabre también las alternativas del
  grupo) y *Marcar ganada*. **Y *Todavía no se mandó*** deshace un *Sí, la
  mandé* apretado por error: vuelve a Borrador con las alternativas del
  grupo, y el servidor borra la fecha de envío y la vigencia.
- **Cambiar precios de una Enviada** muestra una franja: *¿Están
  negociando?* con *Pasar a Negociación*. **Compara contra los precios del
  momento en que quedó Enviada**, no contra cómo se abrió la ventana: con la
  base al abrir, armar las líneas y después apretar *Sí, la mandé* sacaba la
  franja en el acto (lo reclamó el cliente el mismo día).
- **El contrato se manda igual que la cotización** (2026-11-11, lo pidió el
  cliente): WhatsApp, Correo, Copiar link y Ver el contrato, en la sección
  El contrato y en el próximo paso de una ganada. Al volver pregunta *¿Le
  mandaste el contrato?*; el sí anota `Contrato enviado` (la fecha la pone
  el servidor, con `seguimiento: 'contratoEnviado'`). Si a los N días del
  seguimiento no se subió el firmado, *Esperando respuesta* pregunta
  *¿te lo devolvió firmado?* con *Sí: subir el firmado* y *Todavía no*
  (`seguimientoDe()`, motivo `contratoSinFirmar`, que vale también para una
  ganada). Subir el firmado lo apaga.
- **El paso 4 es un camino de hitos**: arriba, *Enviada → Anticipo → Ganada
  → Contrato firmado → Pagada* como trofeos; **al final**, después de todas
  las secciones, **un solo bloque grande con el próximo paso** (mandarla, el
  anticipo, **Marcar ganada** en verde a todo el ancho, el contrato, el
  saldo). Va al final a pedido del cliente: primero se revisa el
  seguimiento, los datos y el contrato, y recién ahí se gana. Ganar se
  festeja con 🎉.
- **Las secciones tienen color**: Seguimiento y envío en rosado, Documento neutro,
  El pago en verde, El contrato en cielo con *Cambios de fecha y
  cancelación* en ámbar adentro. **Guardar, Borrar y Cancelar evento van
  abajo, chicos y separados**: nunca al lado del hito.
- **Tres tamaños de botón**: hito (ancho completo, 56–64px, con color y la
  frase de lo que pasa), acción (44px) y secundario (delineado y chico).
  Un solo hito a la vista. Es la regla para todo el panel.

### Cinco pasos: el envío y el contrato van separados (2026-11-11)

Lo pidió el cliente: el paso 4 mezclaba dos conversaciones con el cliente
—la cotización y el contrato— en una pantalla larga con hitos al medio.
Ahora la ventana de cotizar son **Cliente · Evento · Productos · Envío ·
Contrato**, y cada uno de los dos últimos termina en su propio próximo paso.

| Paso | Qué tiene | Su próximo paso |
|---|---|---|
| **4 · Envío** | En qué va, documento, condiciones de pago y los pagos del cliente, y al final mandarla y los recordatorios | Mándasela → esperando el anticipo → **Marcar ganada** |
| **5 · Contrato** | Datos, horario, Ley 20.393, acuerdos, cambios de fecha y cancelación, mandar el contrato, el firmado | Mándale el contrato → esperando el firmado → **Marcar ganada** → el saldo |

- **Marcar ganada aparece en los dos** (`puedeGanar()` en `cobros.ts`, la
  misma regla en la ruta `/convertir` y en la pantalla): con el anticipo
  pagado, **o con el contrato firmado subido aunque falte el anticipo** —lo
  decidió el cliente: *"en contratos obviamente solo puede marcar ganado si
  está el contrato"*—. Con *Sin anticipo* también se ofrece en Envío.
- **Ganar pregunta en una ventana**, no un `confirm()`: qué reserva se crea y
  para qué día, y si no hay anticipo pagado ni contrato firmado lo dice en
  ámbar —*"¿Tienes un contrato firmado? Si es así, súbelo"*— con *Ir a subir
  el contrato* y *Sí, marcarla ganada igual*.
- **Ganar sin un peso y sin contrato pregunta en serio** (2026-11-12, lo
  reclamó el cliente: con anticipo 0 se ganaba sin preguntar nada). La
  advertencia de arriba solo aparecía si la cotización pedía anticipo
  (`cond.pct > 0`), así que *Sin anticipo* se la saltaba. Ahora, sin ningún
  pago del evento y sin contrato firmado (`ganaSinRespaldo()` en
  `cobros.ts`), la ventana dice **✋ ¿Por qué la marcas ganada sin
  anticipo?** —*¿Tienes un contrato firmado? Súbelo antes*— con **📎 Sí, ir
  a subir el contrato** y **No, marcarla ganada igual**, y avisa que la
  reserva queda **sujeta a espacio**: nace *Por pagar* (`pagoPorCobros()`),
  así que `tienePrioridad()` la trata igual que una de Shopify sin pago. Ya
  ganada, el aviso de arriba de la ventana pasa de verde a ámbar cortado:
  *⚠ Ganada sin pago ni contrato: sujeta a espacio*, hasta el primer pago.
  En la bitácora, *Marcó ganada* lleva *sin pago ni contrato: sujeta a
  espacio*. **El contrato firmado sin pago respalda el ganar pero no da
  preferencia**: la preferencia sigue siendo de la plata.
  **Decisión abierta** (2026-11-12): si un contrato firmado sin pago
  debería darle preferencia a la reserva. Es una decisión comercial que la
  gerencia todavía tiene que conversar; hasta que la tome, queda como está
  —sujeta a espacio hasta el primer pago— y no se cambia sin que lo diga.
- **Los botones de mandar no se repiten**: antes de mandarla —la cotización
  o el contrato— están grandes en el próximo paso; después quedan en la
  sección como *Mandar de nuevo*. Lo mismo el subir firmado.
- **Borrar** va en Envío; **Cancelar evento** en Contrato, porque la
  devolución sale de sus condiciones. *Esperando respuesta* abre el paso 5
  cuando lo que falta es el contrato firmado.

### Las alternativas: se mandan juntas y se elige una antes de ganar (2026-11-11)

Lo pidió el cliente: crear una alternativa tenía que estar más a mano, y
*"en la sección envío tengo que ver que existen tres variantes, le mando las
tres… y sobre todo, antes de marcar como ganado, tiene que decidir cuál de
las alternativas usa"*.

- **Crear una está a la vista**: la franja *Alternativas* (A · B · C con su
  total) sale desde el paso 2 aunque haya una sola, con *+ Crear alternativa
  B*; y el paso 3 termina en un bloque *¿Le ofreces otra versión?*. Copia
  todo y se abre ahí mismo.
- **Un solo link para todo el grupo** (`paraElLink()`): mientras se decide,
  `/presupuesto/<token>` muestra las alternativas en carrera una debajo de
  la otra, cada una con su letra, su total, su tabla y sus condiciones.
  Cualquier token del grupo abre lo mismo. Un candidato no sale.
- **Lo de la conversación vale para todo el grupo**: *Sí, la mandé* —también
  *Mandar de nuevo*— pasa a Enviada a todas las que siguen en carrera; y
  pasar a Negociación, perderla o *Sigue esperando* también se copia. Solo
  hacia adelante (en el `PATCH`): pasar una de candidato a borrador no
  devuelve a las otras.
- **Elegir es un paso propio** (`/api/presupuestos/elegir`): *¿Con cuál
  alternativa se quedó?*, un botón grande por alternativa, en el próximo
  paso del 4 (ya mandada) y arriba del 5. Las otras pasan a **No elegida** y
  **el mismo link pasa a mostrar solo la elegida**. *Volver a ofrecer todas*
  lo deshace mientras ninguna esté ganada. Elegir no toca el cupo.
- ~~**Ganar exige una sola en carrera**~~ — **cambió el 2026-11-12**: **ganar
  una alternativa es elegirla** (lo decidió el cliente: *"ganar elige
  sola"*). *Marcar ganada* aparece en cada alternativa con su anticipo
  pagado, la confirmación dice *"El cliente se queda con la A: la B pasa a
  No elegida"*, y `/convertir` ya no exige elegir antes. El paso aparte se
  perdía: el cliente había elegido la B y no quedó tomado (justo ese
  minuto la planilla cortaba por el límite de lecturas). **Tampoco hay que
  elegir para el contrato** (2026-11-12, *"la que se eligió pasa a
  contrato"*): el paso 5 dice *"Este contrato es de la alternativa B"* y
  manda el de la que está abierta; ganarla con ese contrato firmado la
  elige. Una alternativa que no quedó dice *"el cliente se quedó con la
  A"* y no tiene próximo paso.
- **Una ganada a medias se vuelve a vincular, no se duplica** (2026-11-12).
  Ganar escribe la reserva y después el vínculo; si lo segundo falla (el
  límite de Google), la cotización aparece en el aviso verde *"ya pagó el
  anticipo y falta marcarla ganada"*, y apretar otra vez creaba una
  segunda reserva. `/convertir` busca primero una reserva viva de ese día
  con la nota *"De la cotización N° …"* que ninguna cotización reclame, y
  la usa. Un error al ganar sale además en el aviso flotante.
- **El aviso verde abre el paso 4**, que es donde está *Marcar ganada*.
- **Con varias alternativas, un botón por cada una** (2026-11-12, lo pidió
  el cliente: estaba en la A, la marcó ganada y el cliente había elegido la
  B). En vez de un solo *Marcar ganada*, el próximo paso pregunta *¿Con cuál
  alternativa se quedó el cliente?* con **✓ Ganó la A · $980.000** y **✓ Ganó
  la B · $900.000**, cada uno apagado si a esa le falta el anticipo. La
  confirmación muestra **la letra en grande** con su total y su gente, y qué
  pasa con las otras. Se puede ganar la B desde la ventana de la A.
- **Lo pagado es del evento, no de una alternativa**: para ofrecer ganar una
  cuenta el anticipo anotado en cualquiera del grupo (`/api/presupuestos/
  cobros?grupo=1`), y `/convertir` hace lo mismo y, al ganar, **pasa los
  cobros de las otras a la ganadora** (`moverCobros()`).
- **Corregir la ganada** (`CorregirGanada.tsx`, `/api/presupuestos/corregir`),
  un botón chico abajo de los pasos 4 y 5 en una ganada, con tres salidas:
  **El cliente eligió la B** (deshace y pasa los pagos a la B; después se
  marca ganada la B), **Volver a antes de ganar** (queda con su anticipo) y
  **El cliente ya no viene** (abre *Cancelar evento*). Deshacer **borra** la
  reserva —no la cancela: nunca debió existir—, devuelve el día como al
  cancelar (`devolverElDia()`) y deja en carrera la ganada y sus *No
  elegida* (`grupoSinGanar()`: *Enviada* si se mandó, si no *Borrador*; una
  que iba en *Negociación* vuelve a *Enviada*, porque eso no se guarda). En
  un día cerrado pide motivo, como toda corrección. Reserva primero: si algo
  falla después, se ve y se reintenta.

### Si el día se llenó mientras se cotizaba (2026-11-11)

Lo pidió el cliente: el vendedor arma el borrador con cupo de sobra, después
Shopify u otro vendedor llena el día, y al ganarla ya no cabe.
`cupoParaGanar()` (`lib/dias.ts`, con pruebas) mira el día **como va a quedar
al ganarla** —el mismo cupo que le pondría `diaParaReservaManual()` a uno que
no existe o está cerrado— menos lo ya tomado. Un día exclusivo con alguien
adentro no cabe.

- **`/convertir` lo rechaza** con 409 y el mensaje: *"Se está excediendo el
  cupo del día: quedan N lugares y la cotización es de M personas. No
  podemos tomar la reserva. Comunícate con la administración para ver si se
  pueden abrir más cupos, o si habrá que cancelar la cotización."*
- **La ventana lo avisa antes**: pide lo tomado de ese día a
  `/api/ocupacion` cuando cambia la fecha, y muestra el aviso rojo bajo la
  fecha (paso 2) y en vez de *Marcar ganada* (pasos 4 y 5).
- **La contra a asumir**: un evento más grande que el cupo de siempre, en un
  día que todavía no está en el calendario, tampoco cabe. Es lo que pide el
  mensaje: que la administración abra ese día con más cupo antes de ganar.

### El show ecuestre en un día privado con poca gente (2026-11-20)

Lo pidió el cliente: que el vendedor no pueda regalar el show en un día
privado chico. *"Se tiene que poder estipular a partir de cuántas personas
se puede dejar incluido el show ecuestre de forma gratis, y hasta esta
cantidad… se tiene que cobrar por lo menos 100.000 pesos más IVA"*. Lógica
en `lib/cotizar.ts` (`reglaShowDe()`, `aplicaReglaShow()`,
`minimoShowEnLinea()`, `showQuedaBajoMinimo()`, `showBajoMinimoDe()`, puras
y con pruebas).

- **La regla**: en un día **privado o exclusivo** —y en uno que no está en el
  calendario, que cuenta como privado—, si la cotización tiene **menos de 25
  personas** (las de sus menús; sin menús, los invitados), el show, si va,
  se cobra **al menos $100.000 + IVA**. Desde 25 se puede dejar incluido. En
  un día público no cambia nada: va incluido siempre. **Si el show no va, no
  se cobra**: el vendedor lo quita y listo (lo aclaró el cliente).
- **Los dos números viven en Configuración**, sección nueva **Extras y
  arriendo**: *Show ecuestre sin costo desde* (`show_gratis_desde`, 25) y
  *mínimo bajo ese número* (`show_minimo_privado`, 100.000, neto). Un 0 en
  cualquiera apaga la regla. El nombre de la sección deja lugar para lo que
  venga del arriendo.
- **La aplica `prepararLineas()`**, la misma función de la pantalla y del
  servidor: un show que con su descuento queda bajo el mínimo **sube al
  mínimo y pierde el descuento**. El mínimo va en la forma de la línea:
  $100.000 si va *+ IVA*, $119.000 si va *IVA incluido*. Una llamada
  directa a la API no la esquiva.
- **En la ventana de cotizar**: el precio del show se aplica al salir del
  campo (escribir 20.000 lo deja en 100.000 al soltarlo; aplicarlo a cada
  tecla no dejaba escribir), y debajo un aviso ámbar: *🐎 Día privado con
  menos de 25 personas: el show se cobra, mínimo $100.000 + IVA. Si no va,
  quítalo.* **Una cotización de antes** que abra con el show a $0 se guarda
  al tiro con el mínimo (`showSubio`), para que nadie la mande sin cobrarlo.
- **Quién puede pasar por encima** (permiso nuevo **`showBajoMinimo`**): la
  gerencia general y el administrador, que pidió el cliente, **y quien
  paga**, por dos reglas que ya estaban: pagos puede todo menos las cuentas
  y la mantención, y la gerencia puede, por ahora, lo mismo que pagos. El
  vendedor y el encargado de operaciones no. Para ellos el aviso dice *Tú
  puedes cobrar menos o dejarlo sin costo.*
- **La excepción queda marcada**: cuando uno de ellos guarda el show bajo el
  mínimo, la cotización anota quién y cuándo en la columna nueva **`Show bajo
  el mínimo`** de `Presupuestos` (la escribe solo el servidor), y la
  bitácora dice *Dejó el show bajo el mínimo*. Mientras esté, la regla no
  corre para nadie: si después la abre el vendedor, el show sigue como lo
  dejó la gerencia y el aviso dice *Lo autorizó Rodrigo Vera*. Si quien
  puede pasar por encima lo sube sobre el mínimo, la marca se borra.
- **Las cotizaciones que ya existen no se tocan solas**: la regla les llega
  cuando alguien las abre o las edita. Una alternativa nueva copia las
  líneas de la otra tal cual.
- **Lecturas de Google**: ninguna más. La configuración ya venía en la tanda
  de `/api/presupuestos`.
- **Probado en el panel de ejemplo** con una cotización de 20 personas en un
  día fuera del calendario y el show a $0: el vendedor la abre y el show
  queda en $100.000 + IVA, guardado; escribe 20.000 y vuelve a 100.000; la
  gerencia lo deja en $0 y queda la marca y la línea en la bitácora; el
  vendedor la vuelve a abrir y el show sigue en $0. `revisarPlayStation()`
  sin hallazgos (salvo los `?` de 30px de siempre) a 393 y 1280.

**Los botones de agregar van en dos filas** (2026-11-20, lo pidió el cliente:
*"separar los productos de forma muy simple"*): **Menús** arriba —lo que es
gente— y **Extras y arriendo** abajo —el arriendo, el show, el desayuno, las
actividades, y *+ Otra línea*—. Sale del tipo de cada producto en
*Productos*: un producto nuevo de tipo Extra, Arriendo o Show cae solo en la
fila de abajo.

### El evento exclusivo, y pedir liberar un día (2026-11-12)

Lo pidió el cliente: una cotización con **arriendo** tiene que preguntar si
el día es exclusivo —*"no obligarlo"*: con buena negociación puede venir
otro grupo— y, si ese día ya tiene reservas de otros, **no se automatiza
nada**: se avisa y decide alguien de arriba. Código en `lib/exclusivo.ts`
(puro, con pruebas) y `/api/presupuestos/exclusivo`.

- **La pregunta**: en el paso 3, si alguna línea es de tipo Arriendo
  (`tieneArriendo()`), un bloque morado *🟣 ¿El día es exclusivo?* con
  **Sí, exclusivo** y **No, puede venir otro grupo**. Se guarda solo, en la
  columna `Exclusivo` de `Presupuestos` (`sí`, `no` o en blanco). Sin
  contestar cuenta como no exclusivo.
- **Ganada exclusiva deja el día exclusivo**: `/convertir` pone el día en
  `Privada exclusiva` (`dejarExclusivo()` en `datos.ts`) y guarda cómo
  estaba en `Día pausado`. Cancelarla o deshacerla lo devuelve
  (`devolverExclusivo()`), solo si sigue privado y sin otra reserva.
- **Si ese día ya tiene reservas de otros, no se gana**: `/convertir`
  responde 409 y la ventana muestra la alarma morada *Es exclusivo, y ese
  día ya hay N personas reservadas*, en el paso 3 y en lugar de *Marcar
  ganada* (el hito dice *Falta liberar el día*). La regla de cupo no cambió:
  si el grupo no cabe, se pide abrir cupo como siempre.
- **El vendedor pide, no decide**: *🙋 Pedir liberar el día*
  escribe `Exclusividad` = *Pedida · quién · cuándo · nota*. Le llega a la
  **bandeja de aprobaciones** de quien tiene el permiso nuevo
  **`exclusividad`**: el encargado de operaciones, el de pagos, la gerencia
  general y el administrador. **El de operaciones entró el mismo día** (lo
  corrigió el cliente: *"lo aclaraste con la gerencia en algún momento
  puede ser, pero él al final lo tiene que gestionar"*): recibe el pedido
  en su bandeja, lo resuelve y ejecuta el plan de liberar el día.
- **El plazo vive en Configuración** (`exclusivo_dias_minimos`, 7, en
  *Cotizaciones*). Con menos días se puede pedir igual, como **caso
  especial**, y aprobarlo pide motivo.
- **En la bandeja**: quién pide, la cotización, cuántas reservas y personas
  habría que mover, y el plazo. Tres botones: **⏸ Dejar de vender el día**
  (pregunta; un día público pasa a privado mientras se decide, y se guarda
  cómo estaba), **✓ Aprobar** (pregunta qué pasa; también deja de venderlo)
  y **✕ Rechazar** (con motivo, que el vendedor ve en la cotización; si el
  día estaba pausado por este pedido, vuelve a venderse). Todo queda en la
  bitácora.
- **Los pedidos los arma `/api/ocupacion`** (`pendientesDeExclusivo()`),
  solo para quien tiene `exclusividad`, de la misma tanda de lecturas:
  `Clientes` se sumó a la precarga para el nombre. **Ninguna lectura más.**
- **Aprobado, la ventana lo dice** y manda al plan de la página del día
  (`/dia/<fecha>#liberar`).

#### Liberar el día, reserva por reserva (segunda entrega, 2026-11-12)

En la página del día, con el pedido aprobado y la cotización sin ganar, un
bloque morado **🟣 Liberando el día para un evento exclusivo**
(`BloqueLiberar.tsx`, `/api/reservas/exclusivo`): cuántas reservas siguen
en el día y cuántas están avisadas, y una tarjeta por reserva. Con el pedido
todavía esperando, solo una línea que lo dice.

- **Avisarle**: *💬 Avisarle por WhatsApp* abre el mensaje con disculpas y
  las dos salidas (`mensajeLiberacion()`: devolución completa, u otra fecha
  con un pisco sour de regalo), y *✓ Ya le avisé* lo deja escrito con quién
  y cuándo. Lo hace quien maneja los días (`dias`: los encargados también).
- **Lo que eligió**, solo con `exclusividad` y preguntando antes en la misma
  tarjeta:
  - **↺ Cambiar de fecha** **crea una reserva nueva** en el día elegido
    —mismo nombre, gente, menú, monto y pago, del mismo dueño— con la nota
    *"Reagendada desde el … por un evento exclusivo · 🎁 pisco sour de
    regalo"* (y el pedido de Shopify, si venía de ahí), y después libera la
    de este día. **No se le cambia la fecha a la misma fila** porque la de
    una reserva de Shopify la reescribe la tienda en cada sincronización.
    Reserva primero, como al ganar: si lo segundo falla, se ve doble. El
    día nuevo tiene que estar abierto y no ser exclusivo.
  - **✕ Cancelar y devolver $X**: deja su lugar y queda en **💸
    Devoluciones por hacer** —todo lo pagado, o lo abonado
    (`montoADevolver()`)— hasta que pagos marque *✓ Devolución hecha* (desde
    el 2026-11-13, solo `pagar`).
    Las de Shopify dicen el número del pedido y que el reembolso se hace
    allá: **el panel no puede**, no tiene ese permiso.
- **Qué libera el lugar es la misma columna de soltar por cupo**
  (`Se cayó por cupo`), con el motivo *"Evento exclusivo: …"*; la pastilla
  dice *Liberada: evento exclusivo*. El paso de cada reserva va en una
  columna nueva de `Reservas`, **`Evento exclusivo`** (*Avisada · Cancelada
  · Devuelta · Reagendada*, con quién y cuándo), que se agrega sola y que
  Shopify no pisa (`camposDeShopify()`).
- **Una reserva de otra cotización no se toca acá**: dice *Viene de una
  cotización: se mueve desde ahí*, igual que al soltar por cupo.
- **Con la última movida**, el bloque dice *✓ El día quedó libre* con
  *Abrir la cotización N° …*: la alarma de la ventana desaparece sola y se
  puede ganar, y el día queda exclusivo.
- **Lecturas de Google**: avisar y cancelar, dos (la tanda de la ruta y la
  relectura de `Reservas` al escribir); cambiar de fecha, tres (escribe dos
  filas). Medido con el Google falso de `pruebas/lecturas/`.

### Cancelar una cotización ganada, y la devolución (2026-11-11)

Lo pidió el cliente: *"puede pasar igual que la reserva se cae… cambiar el
estado a cancelado y cómo gestionar si hay devolución de dinero"*. Código en
`lib/cancelacion.ts` (puro, con pruebas) y `/api/presupuestos/cancelar`.

- **Las condiciones de cancelación son por cotización**: cuántos cambios de
  fecha, hasta cuántos días antes se cancela y **qué % de lo pagado** se
  devuelve. Columnas `Cambios de fecha`, `Cancelación días` y `Reembolso %`;
  **en blanco rige Configuración** (2, 60 y 20), un 0 es 0. Se escriben en
  el bloque Contrato de la ventana de cotizar. **El contrato imprime esas
  mismas** (`tranquilidadDeCotizacion()`), y dice *"de lo pagado"*: lo que
  se negocia es lo que se firma y lo que se aplica.
- **Cancela quien puede tocar la cotización, el vendedor incluido** (lo
  decidió el cliente). Botón *Cancelar evento* en el paso Enviar, solo en
  una ganada. Pregunta en serio: muestra cuántos días faltan, si está en
  plazo, cuánto pagó el cliente y **propone** la devolución
  (`devolucionSugerida()`): en plazo, el % sobre lo pagado; fuera de plazo
  o sin días de cancelación, nada. **El monto se puede cambiar** —se
  negocia—, nunca por encima de lo pagado. El motivo es obligatorio.
- **Qué hace**: la reserva pasa a `cancelled` (libera el cupo; la fila
  queda), la cotización a **Cancelada** con `Cancelada por`, `Cancelada` y
  `Devolución acordada`. Primero la reserva, después la cotización, por lo
  mismo que al ganar. En un día cerrado es una corrección (`guardaDelDia()`).
- **Una cancelada no se edita ni vuelve atrás**: el `PATCH` responde 409, y
  `sincronizarReserva()` no la toca (editar la ficha del cliente pasa por
  ahí). Se ve en solo lectura salvo sus pagos. Si el cliente vuelve, es una
  cotización nueva.
- **La devolución es un cobro *Devolución* en negativo**, y la anota
  **quien paga** (la ruta lo comprueba y le pone el signo). Lleva su
  comprobante y su revisión como cualquier cobro. Lo que falta devolver se
  deduce: acordado menos devuelto (`faltaDevolver()`), y arriba de
  `/presupuestos` sale *N devoluciones por hacer*, solo para quien paga.
  Una cancelada no recibe avisos de saldo por cobrar.
- **El día vuelve a como estaba si existía solo por ella** (2026-11-11, lo
  pidió el cliente: *"si solo había un evento cotizado, este se cancela,
  hazlo desaparecer"*). Marcar ganada guarda en la columna `Día abierto`
  qué le hizo al día (`queLeHizo()`): `creado` si no estaba, `reabierto` si
  estaba cerrado. Al cancelar, `deshacerDia()` borra el creado y vuelve a
  cerrar el reabierto — **solo si no le queda otra reserva que ocupe
  lugar**. Un día que ya existía abierto no se toca. Las ganadas de antes de
  esta columna no la tienen: su día se borra a mano.
- **Lo mismo cuando una ganada cambia de fecha** (2026-11-11): el día que
  deja se devuelve con la misma regla (`devolverElDia()` dentro de
  `sincronizarReserva()`), y `Día abierto` pasa a decir qué se le hizo al
  día nuevo. Sin esto, mover una ganada del 11 al 18 dejaba el 11 privado y
  vacío. **No hay botón de "quitar el día"**, a propósito: el día se
  devuelve solo; uno abierto a mano se cierra desde la portada.
- **Un día cerrado sin cotizaciones vivas no aparece en Cotizaciones**: no
  hay nada que cotizar ahí. Con alguna viva o una ganada sí, porque es una
  conversación abierta con un cliente.
- **Una cancelada no aparece en el calendario de Cotizaciones**: sigue en
  *🔎 Buscar* (filtro *Perdidas y vencidas*), con su devolución.

### 📋 Lista: la vista de la gerencia (2026-11-17)

Lo pidió el cliente: *"una vista lista… se listan todas las cotizaciones,
son como una sobrevista gerencial… permite buscar dentro de una lista,
filtrar por vendedor y hace distintos resúmenes"*, mirando la *Lista* del
CRM antiguo. Se revisó su código publicado (`crm-asadosycorderos.netlify.app`,
la página de inicio): seis tarjetas —oportunidades abiertas, monto en
pipeline, cerrado en 30 días, ganados, tasa de cierre, seguimientos
vencidos—, cierres por mes, filtros rápidos por etapa, desplegables de
vendedor, etapa y empresa, rango de fechas por evento o contacto, y una
tabla. Lógica en `lib/listaCotizaciones.ts` (pura, con pruebas) y la vista
en `ListaCotizaciones.tsx`.

**Reemplaza a *🔎 Buscar***: eran dos listas de lo mismo (regla de
coherencia). Decidido con el cliente:

- **Quién ve qué**: pagos, la gerencia general, el administrador **y el
  encargado de operaciones** ven todo el equipo, con *👤 Por vendedor…* y
  *🤝 Por socio…* (`BuscarEnLista`; elegir uno mira *De todos*). **El
  vendedor ve sus números**: la Lista es lo suyo, sin *Por vendedor* y sin
  *Mías / De todos* (`veElEquipo()`, con los roles escritos: `vendedores`
  lo tiene también el vendedor, por *Mi resumen*). No es un permiso nuevo
  del servidor: el vendedor ya recibía todas las cotizaciones (*"ve todas,
  edita las suyas"*); lo que cambia es lo que la Lista le resume.
- **Cuándo**: *Todo · Mes · Semana* con ◀ ▶ (la barra de `/vendedores`),
  **por fecha del evento** o **por fecha en que se cotizó** (`Creado`). Una
  cotización sin día entra en un mes si su periodo escrito lo nombra
  (*"marzo o abril"*, con el año si lo dice; `periodoTocaRango()`); si no
  nombra ningún mes, solo sale en *Todo*. Parte en *Todo*; **desde el
  2026-11-22, en el mes en curso**, con el periodo en un marco (`ElegirPeriodo`):
  ver "El periodo en un marco".
- **Seis tarjetas**, sobre lo que se mira (de quién y cuándo), y un grupo
  de alternativas cuenta una vez (`resumenLista()`):

  | Tarjeta | Qué cuenta | Al apretarla |
  |---|---|---|
  | En carrera | Las vivas —candidato, borrador, mandada, en negociación— y su gente posible | filtra *En carrera* |
  | Cotizado | Lo **mandado** (Enviada y Negociación), como el calendario; lo sin mandar, aparte en la línea | filtra lo mandado |
  | Ganado | Monto y cantidad de las ganadas | filtra *Ganadas* |
  | Tasa de cierre | Ganadas ÷ (ganadas + perdidas); no cuentan vencidas ni no elegidas | — |
  | Por seguir | Las de `seguimientoDe()`: sin respuesta, evento cerca, contrato sin volver | filtra esas |
  | Por cobrar | Lo que falta cobrar de las ganadas (total menos cobros; las devoluciones restan). La pidió el cliente; el CRM no la tenía | filtra esas |

- **Ganado por mes**: los últimos seis meses con algo ganado, **según el
  día en que se ganó**, que es el día en que nació su reserva
  (`ganadasEl()`, en hora de Chile, armado por `/api/presupuestos` con las
  reservas de la misma tanda). No hizo falta una columna nueva. Sigue a *De
  quién*, no al periodo. **Desde el 2026-11-22 se llama *Ganado mes a mes ·
  Todo el equipo*** (o *· Tuyas*, *· Jorge*, el socio) **y sale solo mirando
  *Todo***: ver "La lista de cotizaciones, por fecha del evento y con el
  año". **Es solo para mirar** (lo decidió el cliente el
  mismo día): tocar un mes no lo elige como periodo, porque el periodo va
  por fecha del evento o de cotización y estos meses van por el día en que
  se ganó; mezclarlos mostraría otra cosa que lo que el cuadro dice.
- **Estado**: *En carrera · Esperando respuesta · Negociando · Ganadas ·
  Perdidas y vencidas · Todas*, con cuántas hay. Reemplaza a los
  desplegables de etapa del CRM y a *Ver historial*: lo cerrado ya vive en
  sus botones.
- **El buscador**: cliente, N°, tipo de evento, vendedor y periodo.
- **Las filas son las de siempre** (`fila()` de `CotizacionesVista`, la de
  *Sin fecha* y la franja del día), con una segunda línea: quién la vende
  (solo para el equipo), 🤝 el socio, el tipo y **el próximo paso**
  (`proximosPasos()`): *sin respuesta hace N días*, *evento en N días sin
  ganar*, *contrato sin volver*, *vence en N días*, *falta cobrar $X* o
  *✓ pagada*, *perdida: motivo*, *sin mandar*. En *En carrera* lo más urgente
  va arriba; en *Ganadas*, la más reciente.
- **Lo que no se trajo del CRM**: el filtro por empresa (cada panel es una
  planilla) y las columnas *Recontactos* y *Visita*, que hoy no se anotan.
- **Lecturas de Google**: ninguna más. Todo sale de la tanda de
  `/api/presupuestos`.
- **Probado en el panel de ejemplo** con gerencia, operaciones y vendedor a
  393 y 1280: la gerencia ve las seis tarjetas de todo el equipo y *Por
  vendedor* (con Daniela, 1 fila), *Mes* por fecha en que se cotizó y *Por
  cobrar* con la ganada que tiene saldo; el vendedor ve las suyas, sin *Por
  vendedor* ni *Mías / De todos*. `revisarPlayStation()` solo marca los `?`
  de 30px, que son la pieza de siempre.

### Las fases

1. **Hecha**: catálogo de productos, fichas de clientes, descuentos y datos
   de la empresa.
2. **Hecha**: ver la sección de arriba.
3. **Hecha**: documento de la venta, condiciones de pago, cobros con
   comprobante y revisión, UF del día, avisos y CRM apagado.
4. **Hecha**: el contrato desde la cotización, firmado en papel y subido.
5. **En espera, pero viene sí o sí** (decidido el 2026-11-10): Calicanto,
   el rol de gerente general y la versión de matrimonio del contrato (Novia
   y Novio, dos firmas). **Antes se prueba lo hecho hasta la Fase 4** y se
   hacen las últimas adaptaciones hasta que el sistema funcione con uso
   real; recién ahí se amplía. No arrancar la Fase 5 sin que el cliente lo
   pida.

   **Las empresas van por cuenta, no por rol** (2026-11-11, idea del
   cliente). Un vendedor que trabaja para Lo Pirque, para Calicanto o para
   los dos es **el mismo rol vendedor** con una configuración en su cuenta
   —*Lo Pirque ✓ · Calicanto ✓*—, no tres roles. Mientras sean dos paneles
   con dos planillas, eso ya existe sin programar nada: es tener cuenta
   activa en uno, en el otro o en los dos. La casilla por empresa hace falta
   recién cuando haya una sola entrada para las dos (la del gerente
   general). Ver "Rol para lo que se hace, alcance para dónde".

## El equipo de ventas: el resumen del vendedor (2026-11-12)

Lo pidió el cliente: *"el vendedor necesita tener un resumen al estilo del
trabajador, mismo con filtros… y en el informe… lo mismo que para los
trabajadores y los extras, para gestionar los pagos"*. **No va por link
personal**: es una pestaña del panel. Código en `lib/vendedores.ts` (puro,
con pruebas), `/api/vendedores` y `ResumenVendedor.tsx`. El informe —pagos,
boletas y planillas de vendedores— vino en la segunda entrega, más abajo.

**Cómo se le paga lo decidió el cliente, y es flexible y por vendedor**:

- **Tres componentes, cualquiera o todos**: un **% de comisión**, un
  **monto por evento ganado** y un **sueldo fijo al mes**. Se escriben en su
  ficha, pestaña nueva **`Vendedores`** de la planilla (por nombre de
  columna; nace con la primera ficha que alguien guarda), junto a su cuenta
  bancaria. **No hay botón de agregar**: los vendedores son las cuentas con
  rol Vendedor de *Cuentas*, y su ficha nace la primera vez que se escribe.
- **La comisión se gana cuando el cliente pagó todo** y pagos revisó esos
  cobros (desde el 2026-11-13, `confirmadaEl()`; ver *La plata la confirma
  pagos*): cuenta en el periodo en que quedó revisado. Una devolución que lo baja
  la deja pendiente de nuevo. **Una cancelada no deja comisión.**
- **El % va sobre el neto** (cambió el 2026-11-12, lo fijó el cliente:
  *"tanto en socios comerciales como en los vendedores, la comisión tenemos
  que calcularla sobre el neto"*; antes era el total con IVA). Sigue
  editable por vendedor (`Base comisión`); **una celda en blanco es neto**,
  así que solo una ficha guardada con *Total con IVA* lo usa.
- **El sueldo fijo cuenta el último día de cada mes**
  (`finesDeMesEntre()`): un periodo que incluye ese día lo suma. Así una
  semana no lo parte y un rango de dos meses suma los dos, sin prorratear.
- **Las ventas son las cotizaciones ganadas que creó esa cuenta**
  (`Creado por`). Desde el 2026-11-12 el vendedor no anota reservas directo,
  así que todo lo suyo pasa por ahí.
- **`Creado por` guarda el nombre de la persona, no su usuario** (arreglado
  el 2026-11-13). Es lo que trae la sesión —`/api/sesion` firma el nombre,
  por la bitácora— mientras la lista de vendedores y sus fichas van por
  usuario. Con una cuenta *Daniela Rojas* / `daniela`, **quien paga la veía
  sin ventas** en `/vendedores` y en el informe, **ella veía su resumen sin
  su trato** (la ficha se buscaba por el nombre) y **su comisión no se
  congelaba**. Calzaba solo con nombre y usuario iguales, como en los datos
  de prueba. Ahora `esVentaDe()` calza por los dos, `/api/vendedores` busca
  la cuenta propia con `cuentaDeSesion()` y `congelarComision()` busca al
  vendedor por nombre y después por usuario. Lo encontró la planilla de
  ejemplo de las capturas, leyendo el código: no se vio en vivo.

**La pantalla** (`/vendedores`; para el vendedor la pestaña se llama **Mi
resumen**):

- **Mes o semana con flechas sin tope**, como el link del trabajador; parte
  en el mes en curso, porque el sueldo fijo es mensual.
- Azulejos: **Te toca** (comisiones + fijo del periodo), **Pagado**,
  **Falta**, **Comisiones** y **Sueldo fijo**.
- Cuatro listas: **ventas que suman** (pagadas en el periodo, con su
  comisión), **ganadas que el cliente todavía no termina de pagar** (con la
  comisión que viene), **en curso** (mandadas o en negociación, una por
  cotización, con la comisión posible) y **lo que se le pagó** (los pagos de
  la pestaña `Pagos` con el concepto nuevo **Comisión**, a su nombre).
- **Cómo se le paga**: el vendedor lo lee en una frase; quien paga lo
  escribe ahí mismo y **se guarda solo** (`usarGuardadoPorFicha`), con cada
  cambio en la bitácora.

**Quién ve qué** (permiso nuevo **`vendedores`**): el vendedor, **solo lo
suyo** —la ruta lo fuerza aunque pida otro usuario—; quien paga, la
gerencia y el administrador eligen a cualquiera con un botón por vendedor.
**Editar la ficha pide además `pagar`.** La cuenta bancaria la ven quien
paga y el propio vendedor.

### La comisión por etapas y el bono premium (modelo A, 2026-11-12)

Lo pidió el cliente: *"orientarse a la base del socio comercial… con un
extra bonus en escala a lo más valioso de los productos… una fórmula
simple"*. De tres modelos propuestos eligió este:

> **comisión = % de la etapa × total del evento + puntos de bono × líneas
> de productos con *Bono vendedor* + monto por evento**

- **Tres etapas por personas del evento**, como los socios comerciales: la
  1 desde la primera persona (es el viejo *Comisión %*), la 2 y la 3 desde
  donde diga la ficha —55 y 77 de partida, los cortes de los socios
  (`CORTES_SOCIOS`)—. Rige la más alta que alcance y tenga % puesto
  (`etapaDe()`). Columnas nuevas en `Vendedores`: `Etapa 2 desde`, `Etapa 2 %`,
  `Etapa 3 desde`, `Etapa 3 %`, `Bono premium (puntos)`.
- **El bono premium**: los puntos de la ficha suman **solo sobre las líneas
  de los productos marcados *★ Bono vendedor*** —un interruptor nuevo en
  *Productos*, columna `Bono vendedor` de `Menús`; el cliente dijo que solo
  los dos de arriba, A Brasas y Sommelier—. Es el empuje: vender el menú
  caro paga más total y además el bono.
- **Va en %, así que un descuento le baja la comisión**: lo cuida de
  regalar precio. Las personas son las de las líneas de menú; sin líneas,
  los invitados (`baseDeVenta()`).
- **Se congela cuando el cliente termina de pagar** (`congelarComision()`):
  queda en la columna `Comisión vendedor` de la cotización, con cómo se
  calculó, y desde ahí no cambia aunque se edite la ficha o un producto.
  Se llama al anotar un cobro y al ganar; **nunca lanza**, para no hacer
  repetir un cobro que ya quedó. Una alternativa nace sin ella.
- **Cada venta dice cómo se calculó**: *"60 personas → etapa 2, 3% =
  $171.000 + bono Sommelier 2% = $114.000"*, en *Mi resumen* (con *fija*
  si ya se congeló), en lo que viene y en las planillas del informe.
- **Lecturas**: anotar un cobro precarga ahora cuentas, fichas y productos
  con la cotización, así que congelar no cuesta una lectura más.

### Los vendedores en el informe (segunda entrega, 2026-11-12)

Quien paga, la gerencia y el administrador ven en `/informe` un bloque
**Vendedores**, debajo del equipo y los extras, **con lo mismo que ellos**:
lo que le toca a cada uno en el periodo (comisiones de lo pagado + sueldo
fijo de los meses que cierran adentro, `resumenDelPeriodo()`), su pastilla
de pago, *Registrar pago* con el concepto **Comisión**, la boleta
(`pideBoleta('vendedor')`: sí, como un extra), copiar los datos para
transferir y *ver cada venta →* a `/vendedores`.

- **Entran en todo lo que ya sumaba**: *Por pagar* y el buscador, el costo
  del periodo (*Vendedores $X*), *A transferir*, la transferencia masiva y
  *Todos pagados* de **sueldos** (su comisión va con los sueldos, nunca con
  las propinas), y las planillas *Solo sueldos* y *Completa*: **una fila por
  venta que suma** (*Venta: cliente (Cotización N° …)*, la comisión) y una por
  el sueldo fijo, con el pago solo en la primera fila.
- **`desglosePago()` cuenta la Comisión como la parte que no es propina**,
  igual que el sueldo y el servicio.
- **Tres botones grandes arriba de las listas** (2026-11-12, lo pidió el
  cliente: *"tres botones grandes para filtrar qué estoy viendo:
  trabajadores, extras o vendedores"*): cada uno con cuántas personas, cuánto
  hay que transferirles y lo que falta. Apretar uno deja solo esa sección;
  apretarlo de nuevo —o *Ver las tres*— vuelve a todas. Se suma a *Todos /
  Por pagar* y al buscador, cuyos contadores cuentan la sección que se ve;
  los totales de abajo siguen siendo los del periodo entero. *Vendedores*
  aparece solo para quien los ve.
- **El encargado de operaciones no los ve en el informe**: el permiso es
  `vendedores` (quien paga y más arriba, lo dijo el cliente). `/api/informe`
  ni siquiera le manda las ventas.
- **Lecturas**: la misma tanda del informe, con seis pestañas más.

**Lecturas de Google**: una tanda (cuentas, fichas, cotizaciones, líneas,
cobros, pagos y clientes). **Mientras la pestaña `Vendedores` no exista**,
cada visita gasta una más —el panel vuelve a mirar la lista de pestañas
antes de darla por inexistente—; deja de pasar con la primera ficha
guardada.

## Los socios comerciales (primera entrega, 2026-11-12)

Lo pidió el cliente: *"hay que incluir el socio comercial en todo esto…
puede venir como contacto de un vendedor o ser simplemente un contacto
comercial que pasó por la gerencia… su trato editable y pasa a ser
vendedor"*, y fijó la parte del vendedor: **50%**. Código en
`lib/vendedores.ts`, `/api/vendedores` y `ResumenVendedor.tsx`.

- **Una sola lista, dos tipos de ficha.** La pestaña `Vendedores` ganó
  `Tipo` (*Vendedor* / *Socio comercial*; en blanco, vendedor), `Etapa 1
  desde`, `Con socio cobra %` y `Activo`, al final y por nombre. **El socio
  no tiene cuenta**: su ficha se crea en `/vendedores` con *+ Agregar socio
  comercial* (pide el nombre, permiso `pagar`) y se identifica por un id,
  `S-0001`…, en la columna `Usuario` (`nuevoIdSocio()`).
- **En `/vendedores` se elige con dos botones**, *👤 Vendedores (N)* y
  *🤝 Socios comerciales (N)*, que abren su lista con buscador; arriba dice
  a quién se está mirando. *+ Agregar socio comercial* va al pie de la
  lista de socios. El primer corte traía un botón por persona y el cliente
  lo cambió: esas listas crecen.
- **Nace con el trato del landing**: 5% desde 22 personas, 10% desde 55 y
  15% desde 77, sobre el neto (`fichaSocio()`, `TRATO_SOCIO`). Todo se edita
  en su ficha y se guarda solo, como la del vendedor; no lleva sueldo fijo.
- **La etapa 1 tiene su *desde***, para los dos tipos: bajo ese número no
  hay comisión (`etapaDe()` devuelve la etapa 0, y la venta dice *"18
  personas: bajo el mínimo de 22"*). En blanco, desde la primera persona,
  que es lo que tenían los vendedores.
- **El nombre y desactivar se confirman** (reglas 6 y 8): *Guardar el
  nombre* / *Deshacer*, y *Desactivar* con su pregunta. Un desactivado deja
  de ofrecerse al cotizar; sus ventas siguen.
- **La pregunta en la cotización**: paso 2, *¿Viene por un socio
  comercial?*, con dos botones: *No, directo* y *🤝 Por un socio
  comercial…*, que abre la lista de los activos con buscador. Elegido, el
  botón dice su nombre, con *Cambiar* al lado. Se guarda solo
  en la columna nueva `Socio comercial` de `Presupuestos` (solo un id
  `S-…` o vacío: `socioDelCuerpo()`), y una alternativa la copia.
  `/api/presupuestos` manda la lista de socios —id, nombre y si está
  activo, nada de su trato ni su cuenta—, así que el vendedor los ve al
  cotizar aunque no vea sus fichas.
- **El reparto ya rige**: con socio, **el socio cobra su comisión entera**
  y **el vendedor cobra la parte de la suya que diga su ficha** —50% de
  partida, editable; 100 es toda, 0 es nada— (`comisionDe(f, venta,
  conSocio)`). La venta lo dice: *"… · con socio, 50% = $45.000"*. Vale en
  *Mi resumen*, en lo que viene, en el informe y al congelar la comisión del
  vendedor.
- **Las ventas del socio son las cotizaciones que lo nombran**, de
  cualquier vendedor (`esVentaDe()`), y su resumen es el mismo de un
  vendedor: lo que suma en el periodo, lo que viene, lo que se le pagó (los
  pagos *Comisión* a su nombre).

### Segunda entrega: congelar, informe y link personal (2026-11-12)

- **La comisión del socio se congela**, como la del vendedor: cuando el
  cliente termina de pagar, `congelarComision()` la escribe en la columna
  nueva **`Comisión socio`** de `Presupuestos` —*"300000 · 60 personas →
  etapa 2, 10% = …"*—, en la misma escritura que la del vendedor. Desde ahí
  no cambia aunque se le renegocie el trato: un trato nuevo vale para lo
  que se pague después. Lo explicó el ejemplo con que el cliente lo aprobó:
  sin congelar, bajarle la etapa 2 de 10% a 8% en enero cambiaba la venta
  de noviembre de $300.000 a $240.000. **Si se cambia el socio de una
  cotización, su comisión congelada se borra** (era del otro) y se vuelve a
  calcular para el nuevo. Una alternativa nace sin ella.
- **Los socios en el informe**, en el bloque de vendedores, que pasa a
  llamarse *Vendedores y socios* cuando hay alguno: lo que le toca en el
  periodo, su pastilla de pago, *Registrar pago* con concepto Comisión, la
  boleta, copiar la cuenta y la transferencia masiva. En la línea dice
  *socio comercial*; en la planilla, la primera columna dice *Socio
  comercial*. Sin sueldo fijo. *Sin pagar* lleva a su ficha
  (`/vendedores?usuario=S-0001`, que ahora abre directo a quien se pide).
- **El link personal del socio** (`/mi/<token>`, columna `Token de acceso`
  de `Vendedores`, solo en socios): *🔗 Copiar link personal* lo crea la
  primera vez; *Renovar* y *Quitar link* preguntan antes (regla 7). Permiso
  `links`, ruta `/api/vendedores/link`; el token no baja a quien no lo
  tiene. **Desactivar al socio apaga su link** (`socioPorToken()`).
  La página (`mi/[token]/Socio.tsx`) es la del colaborador con lo de un
  socio: su trato en una frase, *💰 Lo que gané* por mes con flechas
  —lo ganado, lo pagado, lo que falta, evento por evento con cómo se
  calculó y los pagos— y *📅 Lo que viene*, las ganadas que el cliente
  todavía no termina de pagar con la comisión que traen. **No ve al
  vendedor, ni los cobros, ni ventas ajenas.**
- **Lecturas de Google**: la ficha del socio viaja en la tanda de siempre
  de `/mi/` (se sumó `Vendedores`); **sus ventas, en una segunda tanda solo
  cuando el token es de un socio**, para no cargar las cotizaciones en cada
  visita de un trabajador. El informe, la misma tanda de antes.

### `/vendedores` con la regla PlayStation (2026-11-12)

Lo pidió el cliente: *"funcionalmente parece bien… pero bajo perspectiva de
diseño, y flujo y simplificación, de vista, no estamos cumpliendo con
nuestra regla de PlayStation"*. La prueba automática no marcaba nada
—tamaños y letra cumplían—; lo que fallaba era el flujo, y se midió: en
celular eran **4,4 pantallas**, la ficha con sus 17 campos siempre abierta
desde la pantalla 2,6, ningún botón relleno, cinco azulejos con dos
repetidos, cuatro listas apiladas y el mes partido en dos líneas. Quedó en
**2,2 pantallas** (1,6 para el vendedor; 1,3 en computador), con un solo
relleno y ningún campo a la vista:

1. **Quién**: el nombre grande y una pastilla *👤 Vendedor* (borde lleno) o
   *🤝 Socio comercial* (borde cortado); al lado, los dos botones con
   buscador.
2. **Cuándo**: *Mes / Semana* y una sola barra ◀ periodo ▶.
3. **Cuánto**: tres azulejos —*Le toca* con su desglose en una línea
   (*comisiones $X + fijo $Y*), *Pagado* y *Falta*—.
4. **El hito**, el único relleno: **💸 Pagarle $X →**, que abre
   `/informe?pagar=<nombre>&desde=…&hasta=…`: el informe parte en ese
   rango, en la sección de vendedores y **con la ventana de pago de siempre
   ya abierta en esa persona**. Así el pago se registra con la lógica del
   informe y no con una copia. Sin nada por pagar dice *✓ Al día*, sin
   botón. El vendedor no lo ve.
5. **El detalle en tres pestañas grandes**: *💰 Suma*, *📅 Viene* (ganadas
   que falta que el cliente pague, y en curso) y *💸 Pagos*, con cuántas hay
   en cada una. Una lista a la vista.
6. **Cómo se le paga**: el trato en una frase y *Cambiar el trato*, que
   abre una ventana con las tres etapas en filas de **− y +** (`Paso`: el
   campo se sigue pudiendo escribir, con coma), el bono, la parte con socio,
   el monto por evento, el sueldo fijo y la base; en un socio, también su
   nombre y *Desactivar*, que se confirman. **La transferencia** es una
   línea con su pastilla (*✓ BancoEstado · Cuenta RUT · ···5678* o *⚠ falta
   …*) y su propia ventana. **El link del socio**, otra línea. Todo se
   guarda solo, como antes.

- **Segunda vuelta, el mismo día** (lo reclamó el cliente: *"no queda bien
  indicado si se filtró por vendedores o socios… y en vista computador quedó
  muy largo, muy protagonista el mes"*). Arriba, una fila **Ver** con los dos
  grupos como un par: **el del grupo de la persona que se mira va con ✓ y
  relleno suave**, y cualquiera abre su lista con buscador; en el celular
  dicen *Vendedores 2* / *Socios 1* y en el computador *Socios comerciales*.
  Debajo, **el nombre a la izquierda y el periodo compacto a la derecha**
  (la barra mide 18rem y no todo el ancho). La página entera va con
  **`max-w-4xl`**, y en el computador *Pagarle* es del ancho de su texto,
  con su frase al lado: antes todo se estiraba a 1280px.
- **La etapa 1 parte en 22 personas también para el vendedor** (2026-11-12,
  lo fijó el cliente: *"la etapa 1 estándar debería ser 22, como es en el
  socio comercial"*). `ETAPA1_DESDE` en `vendedores.ts`: una celda en blanco
  es 22 —**también en las fichas de vendedor que ya existían**— y 1 es desde
  la primera persona; ya no se guarda en blanco. Las comisiones congeladas
  no cambian.
- **Un `?` al lado de cada número y de cada campo del trato** (lo pidió el
  cliente: *"no te olvides de los signos de interrogación y explicar bien
  cómo se calcula qué número"*): *Le toca*, *Pagado*, *Falta*, las etapas,
  el bono, la parte con socio, el monto por evento, el sueldo fijo y la base
  (`AYUDAS_CORTAS` en `ayudas.ts`, temas `vend…`). **La parte con socio va
  con un ejemplo en pesos**, porque es la que decide la gerencia: hoy son
  **dos comisiones separadas** —el socio cobra la suya completa según su
  trato y, aparte, el vendedor cobra el % de la suya (60 personas, neto
  $3.000.000: socio $300.000 + vendedor $45.000 = $345.000)—; no es el 50%
  de lo que gana el socio ni sale de su comisión. **Decidido el
  2026-11-12: es la opción A** (lo confirmó el cliente: *"vamos con la
  opción A del socio"*). Se descartaron la B —el vendedor cobra además el
  50% de lo que gana el socio: $450.000 en el ejemplo— y la C —una sola
  comisión, la del socio, repartida entre los dos: $300.000—.
- ~~**Ojo con `.boton`**: le gana a `min-h-[44px]` y a `text-[15px]`, así
  que van con `!`~~ — **arreglado de raíz el mismo día**: ver "`.boton`
  pasó a la capa de componentes". Los `!` de `ResumenVendedor.tsx` ya no
  hacen falta, pero tampoco molestan.

### `/vendedores` es una lista de tarjetas (2026-11-20)

Lo pidió el cliente: *"aplicar también la búsqueda… y la forma de colapsar
para que quede más fácil de mirar… junto a cada vendedor"*. La pantalla
mostraba **una persona a la vez** y para ver a otra había que abrir una
lista aparte: con varios vendedores no se podían mirar juntos, al revés que
en Equipo, Extras, Clientes y el informe.

- **Arriba, como antes** (lo pidió el cliente): *Ver* con **👤 Vendedores** y
  **🤝 Socios comerciales**, que ahora **filtran la lista** en vez de abrir
  un buscador aparte, y **+ Agregar socio comercial** al lado, no al pie.
  Después el periodo (Mes / Semana con ◀ ▶), una vez para toda la lista,
  el buscador por nombre y *Mostrar desactivados* (socios desactivados y
  cuentas inactivas).
- **Una tarjeta por persona**, con la forma de la línea del informe: cerrada
  dice el nombre, cuántas ventas pagadas y el fijo, lo que le toca en el
  periodo y cómo va su pago con las mismas palabras —*✓ pagado*, *falta $X*,
  *sin pagar*—, más *⚠ sin trato* o *falta su cuenta* si corresponde.
  Abierta (con el +), **todo lo de antes**: Le toca / Pagado / Falta,
  *💸 Pagarle →*, Suma · Viene · Pagos, el trato, la transferencia y el link
  del socio. **Se abre una a la vez**, y si la abierta queda arriba de la
  pantalla se trae a la vista. La abierta no se esconde aunque deje de
  calzar con el buscador.
- **`/api/vendedores` sin `usuario` manda solo la lista** (`resumenes`: una
  línea por persona, con las mismas cuentas del detalle y del informe), y
  con `usuario` además el detalle de esa persona. **Lecturas de Google**:
  ninguna más; las líneas salen de la misma tanda, y abrir una tarjeta
  cuesta lo mismo que antes elegir a alguien.
- **El vendedor no tiene lista**: *Mi resumen* sigue siendo lo suyo.
  `/vendedores?usuario=…` (desde el informe) abre esa tarjeta en su grupo.
- Probado en el panel de ejemplo a 393 y 1280: dos vendedores y un socio,
  abrir y cerrar, el buscador, cambiar de grupo, agregar un socio, llegar
  con `?usuario=S-0001` y la vista del vendedor. `revisarPlayStation()` sin
  hallazgos (salvo los `?` de siempre). Ayuda, misión *Vendedores y socios*
  y sus capturas (`pag-`, `ger-vendedores`, `ven-resumen`) al día.

### Agregar vendedores y socios, con su boleta o factura (2026-11-20)

Lo pidió el cliente: *"también se debería poder agregar el vendedor…
y tanto en vendedor y socio comercial, poder agregar al tiro los datos
necesarios para el pago… boleta o factura"*. Y el mismo día: que pagos y la
gerencia también puedan, **solo el rol Vendedor**; que **la factura vaya con
el IVA incluido y la boleta con la retención incluida**, pero editable y
reflejado en el informe; y que **el vendedor también pueda agregar un
socio**, con el trato confirmado por pagos, la gerencia o el administrador.

- **Arriba, el botón sigue al grupo**: *+ Agregar vendedor* o *+ Agregar
  socio comercial*. Abre una ventana (`AgregarVendedor.tsx`) con tres
  bloques: **quién** —un vendedor es una cuenta del panel: nombre, usuario y
  clave, con *Generar*—, **con qué documento se le paga**
  (`CamposDocumento.tsx`) y **la transferencia** (`DatosBancarios`). Crear un
  vendedor pregunta antes (toca cuentas) y después muestra el usuario y la
  clave con *📋 Copiar usuario y clave*: la clave no se vuelve a ver. El
  trato se escribe después, en *Cambiar el trato*.
- **Permisos nuevos**: `agregarVendedores` (administrador, pagos, gerencia):
  crea cuentas **solo con el rol Vendedor**; las demás cuentas y roles
  siguen siendo de `usuarios`. `agregarSocios` (los mismos y el vendedor).
  Las dos en `PALABRAS` y `PODER` (mundo *Ventas*).
- **El documento, por ficha** (columnas nuevas de `Vendedores`, al final):
  `Documento` (*Boleta* / *Factura*; en blanco, boleta el vendedor y factura
  el socio), `Impuesto` (*Incluido* / *Aparte*; en blanco, incluido) y, para
  la factura, `Razón social`, `RUT factura`, `Giro` y `Dirección`. En la
  tarjeta abierta, bajo *Cómo se le paga*, la línea **Documento** con su
  *Cambiar* (se guarda solo) y lo que se le transfiere en el periodo; si
  falta un dato de la factura, la tarjeta cerrada dice *falta su factura*.
- **Lo que se transfiere sale del documento** (`desgloseDocumento()` en
  `boletas.ts`, con pruebas):

  | Documento | Lo que gana según su trato es… | Se le transfiere |
  |---|---|---|
  | Boleta, retención incluida (de partida) | el bruto | el bruto menos la retención |
  | Boleta, retención aparte (como el equipo) | el neto | el neto; el bruto se calcula hacia arriba |
  | Factura, IVA incluido (de partida) | el total de la factura | el total |
  | Factura, más IVA | el neto | el neto más el 19% |

  Lo usan `/vendedores` (lo que falta y *Pagarle*), el informe (la línea, lo
  que falta, la transferencia masiva y la planilla) y el link del socio.
- **En el informe**: la caja de cada vendedor y socio dice su documento
  (`CajaBoleta` muestra la factura con *Total · IVA · Neto*), el botón dice
  *Factura recibida* cuando corresponde, y el **costo** de un vendedor es lo
  que va en su documento (el bruto, o la factura con IVA). *Retención de
  boletas* suma también las de los vendedores con boleta; *Costo con ella*
  agrega solo las del equipo y los extras, porque las de vendedores ya
  están en su costo.
- **El socio que agrega un vendedor** —desde la cotización, *+ Agregar socio
  comercial* al pie de la lista con buscador— nace con el trato de partida
  y queda **por confirmar** (columna `Por confirmar` de `Vendedores`,
  *cuándo · quién*). Se puede cotizar con él al tiro (la lista dice *trato
  por confirmar*). Le llega a la **bandeja de pagos** como las cuentas por
  confirmar (`pendientesDeCuenta()`, `de: 'socio'`), se confirma con *✓
  Confirmar* o en su tarjeta (`/api/equipo/confirmar` con `de: 'socio'`), y
  el informe lo avisa arriba de su línea. Cualquier cambio que guarde pagos
  en su ficha también lo confirma.
- **El link del socio** muestra su factura (o boleta) del mes con la misma
  caja, y lo que falta es contra lo que se le transfiere.
- **Lecturas de Google**: ninguna más en las pantallas; `/api/ocupacion`
  sumó `Vendedores` a su tanda (para la bandeja). Crear un vendedor escribe
  `Usuarios` y `Vendedores`.
- **Probado en el panel de ejemplo** a 393 y 1280: pagos crea a Camila Soto
  (cuenta `camila`, rol vendedor, con clave; ficha *Boleta · Incluido*) y al
  socio Turismo Sur (*Factura · Aparte*, con su razón social); Jorge, con
  boleta y la retención incluida, le tocan $538.739 y se le transfieren
  $456.581 —en `/vendedores` y en el informe—; el vendedor agrega *Agencia
  Nueva* desde la cotización, queda elegido y por confirmar, y a pagos le
  llega *"Jorge agregó el socio comercial Agencia Nueva: confirma su
  trato"*. `revisarPlayStation()` sin hallazgos.

### `.boton` pasó a la capa de componentes (2026-11-12)

Lo pidió el cliente después de ver que en `/vendedores` el *Pagarle* salía
de 36px aunque pedía 56: *"revisa los otros botones del panel con el
problema de `.boton`"*. **El problema era de todo el panel**: `.boton`,
`.boton-relleno`, `.boton-angosto` y `.boton-hito` estaban en `globals.css`
**después de `@tailwind utilities`**, con la misma especificidad que una
utilidad, así que ganaban siempre. Un inventario en los `.tsx` contó **152
`min-h-…`, 37 colores de texto, 29 tamaños de letra y 12 colores de borde**
escritos en botones y que no se aplicaban: botones que pedían 44 o 48px se
quedaban en 36, los de color salían grises y **el estado "elegido" perdía
su borde dorado**, que es justamente la forma que lo distingue.

- **El arreglo es uno**: las cuatro reglas van ahora en `@layer
  components`, así que la utilidad que se le pone a un botón le gana. No
  hubo que tocar ningún componente.
- **Medido antes y después**, con Playwright y datos de prueba, en 258
  botones de ocho vistas (`/vendedores`, `/informe` con la ventana de pago,
  los pasos 2 a 5 de la cotización, `/presupuestos` y la portada): **127
  cambian, todos hacia lo que estaba escrito** —117 suben de alto, 23
  recuperan su letra, 23 su borde y 8 su color— y **ninguno queda bajo la
  regla** (36px y 13px). `revisarPlayStation()` a 393 y 1280px sin
  hallazgos ni página corrida de lado.
- **Se revisó primero lo que podía despertar para mal**: ningún botón con
  `.boton` trae `text-xs`, letra bajo 13px ni alto bajo 36px, y ningún
  `.boton-relleno` trae un fondo o un color propio que le ganara al dorado.

### Los buscadores se cierran con un clic afuera (2026-11-12)

Lo pidió el cliente: *"que con un clic afuera de la búsqueda desaparezca el
formulario abierto"*. `BuscarEnLista` ya no tiene botón *Cerrar*, y
`BuscarPersona` (el *+ Agregar…* del equipo) también se cierra así —conserva
*Listo* para quien agregó a varios—. Escuchan `pointerdown` en el
documento, que cubre el mouse y el dedo; Escape sigue cerrando.

**Lecturas de Google**: ninguna más. `Vendedores` se sumó a la tanda de
`/api/presupuestos`; agregar un socio es la tanda de la ruta más la relectura
al escribir, como guardar una ficha.

## Las estadísticas de reservas (2026-11-19)

Lo pidió el cliente: *"para los roles encargados de operaciones para
arriba… en el calendario principal, un botón de estadísticas… filtrable por
fecha, semana o mes o personalizado… cuántas reservas se hicieron en este
rango de tiempo, cuál es la tasa de no-shows, cuál es el valor promedio y
datos que tú me propones… un panel de pura vista… para que la gerencia
pueda ver también números en grandes rasgos"*. Aprobó la propuesta entera
(*"todo, con el filtro Todo · Visitas · Eventos"*).

- **Dónde y quién**: *📊 Estadísticas* en la cabecera del calendario de
  Reservas abre **`/estadisticas`**, una página propia y no una ventana
  (filtros, gráficos y un link que se puede guardar). Permiso nuevo
  **`estadisticas`**: operaciones, pagos, gerencia general y administrador
  (y la vista gerencia mira). El encargado de turno, el vendedor y la
  anfitriona no ven el botón; la ruta les responde 403 y la página, *Esta
  parte no es tuya*. **No va en el menú**: `PAGINAS` ganó `fueraDelMenu`,
  para que siga en la ayuda por rol y en *Coméntame* sin ser pestaña.
- **Solo mirar, y sin datos de clientes**: `/api/estadisticas` manda **una
  fila chica por reserva** (fecha, día en que se reservó, origen, si ocupa,
  gente, asistencia, cuántos faltaron, monto, pagado, valor final y menús)
  y los días con su cupo. Nada de nombres ni contactos.
- **Las cuentas se hacen en el navegador** (`lib/estadisticas.ts`, puro y
  con pruebas), así que cambiar el periodo o un filtro **no vuelve a leer
  la planilla**. **Las reglas son las del calendario**, aplicadas en el
  servidor con las mismas funciones: `ocupaLugar()`, `personasEnLaMesa()`,
  `menusDe()`, el estado del pago y `reservasDeCotizaciones()` para el
  origen. Una estadística que contara distinto sería un tercer número para
  el mismo día.
- **Cuándo**: *Día · Semana · Mes · Personalizado* (dos fechas, tope de dos
  años), con ◀ ▶ como la Lista de cotizaciones; parte en el mes en curso.
  Desde el 2026-11-22, en el mismo marco que la Lista (`ElegirPeriodo`).
  **Por fecha de la visita** o **por fecha en que se reservó** (`Creada`, en
  hora de Chile). **Todo · Visitas · Eventos**: visitas son Shopify y a
  mano; eventos, las reservas que nacieron de una cotización, que son
  grandes y mueven los promedios.
- **Cada número se compara con el periodo anterior** (`cambio()`): un mes
  con el mes anterior, lo demás con el mismo largo justo antes. Los números
  en %, **las tasas en puntos** (de 10% a 15% son 5 puntos, no "50% más").
  Con flecha y palabra, no solo color, y el color dice si el cambio es bueno
  (un no-show que sube va en rojo).
- **Cuatro bloques**, cada número con su `?` (`AYUDAS_CORTAS`, temas `est…`):

  | Bloque | Qué trae |
  |---|---|
  | Cuánto se movió | Reservas que siguen en pie · personas · ocupación (personas ÷ cupo de los días que reciben gente; solo por fecha de la visita) · grupo promedio |
  | Si vinieron | **No-show**: *No vino* ÷ las marcadas, de días que ya pasaron, con las *sin marcar* aparte · **llegaron menos** (reservaron 6, llegaron 4) · **cancelaciones** sobre todas las del periodo |
  | La plata | Valor por reserva y por persona (IVA incluido, de las que tienen monto) · total reservado, pagado (con lo abonado) y por cobrar · **cuenta final por persona** (el valor final que anota la mesa) y cuánto más que lo reservado |
  | De dónde y cómo | Personas por día (por semana sobre dos meses) con el cupo de fondo, tooltip y *Ver en tabla* · de dónde vienen · menús · anticipación en tramos y su mediana · personas promedio por día de la semana |

- **La tarjeta de un número es una pieza compartida** (`TarjetaNumero.tsx`):
  nació en la Lista de cotizaciones y ganó la línea de comparación.
- **Desde el 2026-11-21 tiene una segunda vista, *👥 Equipo***, para quien
  ve el informe: ver *Las estadísticas del equipo*, más abajo.
- **Los gráficos van con un solo tono** (dorado) y barras finas con la
  punta redondeada; cada valor está también en texto o en la tabla, así que
  nada depende solo del color.
- **Lo que no es exacto, y lo dice**: el no-show depende de que la recepción
  marque *Vino / No vino*, y la cuenta final de que la mesa anote su valor
  final (desde el 2026-11-17). Con la base en cero, los números parten con
  producción.
- **Lecturas de Google**: una tanda (`Reservas`, `Fechas Hábiles`, `Menús`
  y `Presupuestos`), al abrir la página. Los filtros no leen nada.
- **Probado en el panel de ejemplo** a 393 y 1280, claro y oscuro:
  operaciones, pagos, gerencia y administrador ven el botón y la página;
  encargado, vendedor y anfitriona, 403 y sin botón. Día, semana, mes y
  personalizado (de octubre a diciembre la serie pasa a semanas), por fecha
  en que se reservó (la ocupación dice *solo por fecha de la visita*) y los
  tres tipos. `revisarPlayStation()` solo marca los `?` de 30px, la pieza de
  siempre.

## Las estadísticas del equipo (2026-11-21)

Lo pidió el cliente: *"agregar al informe un botón estadísticas… cuánto
fueron los sueldos, las propinas, en gráficas de las últimas 4 semanas,
filtrable de la semana pasada… relacionar al valor de reservas… no tenemos
todos los datos que tiene Fudo… hay que anunciar que falta el detalle… si
hay una gráfica con palos, mostrar el monto total en un palo, pero la
relación entre los distintos puestos en distintos colores"*. Aprobó la
propuesta; lo ven **los mismos que ven el informe**.

- **No es una página nueva**: es la segunda vista de **`/estadisticas`**, la
  de reservas del 2026-11-19, con un botón **📅 Reservas · 👥 Equipo** (regla
  de coherencia: el mismo periodo —día, semana, mes o personalizado, con ◀
  ▶—, las mismas `TarjetaNumero` con la comparación con el periodo
  anterior, las mismas columnas finas con tooltip y *Ver en tabla*). El
  informe tiene **📊 Estadísticas del equipo**, que abre
  `/estadisticas?vista=equipo`; desde ahí, *← Volver al informe*. En la
  vista Equipo se esconden los filtros que son solo de reservas (*por qué
  fecha* y *Todo · Visitas · Eventos*).
- **Quién**: el botón *👥 Equipo* y los datos llegan solo a quien puede ver
  el informe (`puedeVer(rol, 'informe')`), que hoy son los mismos de
  `estadisticas`: operaciones, pagos, gerencia y administrador.
- **Los datos** (`lib/estadisticasEquipo.ts`, puro y con pruebas):
  `/api/estadisticas` suma `equipo: { dias, puestos }`, **montos por día y
  por puesto, sin un solo nombre**. Por día: el costo de cada turno que vino
  (`pagoDe()`, el mismo del informe) por su puesto, las actividades extras
  confirmadas como *Actividades extras*, la propina, la gente y las reservas
  que siguieron en pie y ya pasaron, y las **ventas**: el valor final de la
  mesa si se anotó y, si no, el monto de la reserva (y cuánto de eso es
  valor final anotado). No entran los adelantos fuera de turno, las
  comisiones ni la retención de las boletas.
- **Cuatro números**: costo del equipo, propinas (aparte: no son costo del
  negocio), costo por persona atendida y **equipo sobre ventas** (en %, y se
  compara en puntos). Debajo, siempre, el aviso **Datos del panel, no de
  Fudo**: en cuántas reservas se anotó el valor final, que faltan las ventas
  sin reserva y el detalle de Fudo, y qué no incluye el costo.
- **La columna apilada por puesto** (*Sueldos por semana / por día*): un
  tramo por puesto con 2px de separación y la punta redondeada, el total
  arriba en miles de pesos, leyenda con los nombres, tooltip con los montos
  y *Ver en tabla*. **Hasta dos semanas va por día; más largo, por semana**
  (el sueldo se paga por semana); una semana cortada por el periodo se
  nombra por su primer día adentro (*1 nov*). Debajo, la tabla **Cada
  puesto**: jornadas, costo, por jornada y qué parte del total.
- **Ventas y costo**: las ventas de fondo, suaves, y el costo del equipo
  angosto adelante (como el cupo y las personas de Reservas), con el % arriba
  (no aparece si todavía no hay costo, como una semana sin cerrar).
  **Propinas** en dorado, con cuánto fue por persona en el tooltip.
- **Los colores de los puestos** (`--serie-1` a `--serie-8` en `globals.css`):
  la paleta categórica de referencia de dataviz, **validada** en los dos
  temas (diferencia para daltónicos entre vecinos ≥ 8,4; de lectura normal ≥
  19). En orden fijo: el de la pestaña *Puestos*, los que no estén ahí
  después, y las actividades extras al final (`ordenDePuestos()`), así **el
  color sigue al puesto** mire uno el periodo que mire. En el tema claro tres
  quedan bajo 3:1 sobre blanco, y por eso todo gráfico con ellos lleva
  leyenda con nombres y tabla. El costo del equipo va en el celeste del
  sueldo del informe y la propina en su dorado.
- **Lecturas de Google**: ninguna más. `/api/estadisticas` sigue en una
  tanda: sumó `Turnos`, `Actividades` y `Puestos` (`npm run lecturas`: 1 de
  1). Cambiar el periodo no lee nada.
- **Ayuda**: el `?` de Estadísticas explica la vista Equipo, cada número y
  gráfico tiene su `?` (`estEq…`), y el `?` del informe nombra el botón.
- **Probado en el panel de ejemplo** a 393 y 1280, claro y oscuro: desde el
  informe se llega a la vista Equipo; noviembre va por semana y la semana
  del 2 al 8 por día, con el tooltip de un día; *📅 Reservas* vuelve con sus
  filtros. Operaciones y la gerencia la ven; el encargado y el vendedor
  reciben 403 y no ven el botón. `revisarPlayStation()` sin hallazgos (salvo
  los `?` de 30px).

## El paso a producción: dejar la base en cero (2026-11-18)

Lo pidió el cliente: *"resetear todo a cero menos los trabajadores, el
equipo que ya se ingresó, porque eso viene del mundo real"*, y después
traer las cotizaciones y los clientes del CRM viejo. Lo que se vacía y lo
que queda lo aprobó el mismo día, sobre la propuesta. Es una herramienta de
**Configuración → Mantención** (`PasoAProduccion.tsx`), solo para el
administrador (permiso `mantencion`), con la lógica en `lib/produccion.ts`
(pura, con pruebas) y la ruta `/api/mantencion/produccion`.

| Se vacía | Se conserva |
|---|---|
| Reservas (y sus eventos en Google Calendar), Presupuestos, Presupuesto Líneas, Clientes, Cobros, Turnos, Ajustes sueltos (desde el 2026-11-21), Cierres, Actividades, Pagos, Boletas, Fechas Hábiles, Bitácora | Trabajadores, Puestos, Usuarios (las cuentas), Config, Menús (productos y precios), Colaboradores (fichas de los extras), Vendedores (fichas de vendedores y socios) y los comentarios, que viven en otra planilla |

- **Es una lista fija**, no una casilla por pestaña: elegir de a una sería
  una forma de borrar el equipo con un toque de más. Hay una prueba que fija
  que Trabajadores, Puestos, Usuarios, Config y Menús nunca se vacían.
- **Se vacían las filas, no las pestañas**: quedan los encabezados y la
  planilla sigue sirviendo. Va en **una sola llamada** (`vaciarHojas()` en
  `sheets.ts`, con `batchClear`): o se vacían todas o ninguna.
- **Pregunta en serio**: la ventana muestra cuántas filas tiene cada
  pestaña, pide marcar *Ya hice la copia* (Archivo → Hacer una copia, con
  *Abrir la planilla ↗* al lado) y escribir **BORRAR**. La ruta lo vuelve a
  comprobar (`confirmado()`): sin las dos, 400.
- **Avisa si Shopify sigue en la tienda de desarrollo** (`tiendaDe()`, por
  `SHOPIFY_DOMINIO`), porque la revisión diaria vuelve a traer los pedidos
  de los últimos 10 días de la tienda a la que esté conectado. **El orden
  acordado**: copia de la planilla → cambiar la tienda en Vercel (y crear
  allá el modelo de seis variantes) → dejar en cero → importar del CRM.
- **Los eventos de Google Calendar se borran primero**, porque salen de las
  reservas: solo los de las reservas de Shopify (id numérico,
  `idsConEvento()`), que son las únicas que el panel escribe allá. Uno que no
  se pueda borrar no detiene el resto: se cuenta y se dice.
- **La bitácora empieza con esa línea**: *Dejó la base en cero para
  producción*, a nombre de quien lo hizo, con cuántas filas de cada pestaña.
- **Al terminar vuelve a abrir los días de la regla** (`abrirDiasDeLaRegla()`,
  ver la sección que sigue), así que el sitio no queda sin fechas. La
  ventana lo dice antes y después de borrar. Si eso falla, lo borrado ya está
  borrado: lo dice y la tarea diaria los abre a la mañana siguiente.
- **Lecturas de Google**: abrir la ventana, una tanda (las 20 pestañas
  juntas). Borrar: la misma tanda, una llamada de borrado y la línea de la
  bitácora.
- **Probado en el panel de ejemplo**: 176 filas de 12 pestañas; los 9
  trabajadores, los 4 puestos, las 9 cuentas, Config, los productos, los
  extras y los vendedores, intactos y con su encabezado; la portada,
  Cotizaciones, Turnos, Equipo, Informe y Clientes abren vacíos. Sin la
  palabra o sin la copia, 400; la gerencia, 403 y sin el bloque.

### La revisión antes de apretarlo (2026-11-21)

Con las compras de prueba ya pasadas, el cliente pidió revisar el botón
antes de usarlo, y propuso el orden: *"ponemos en cero primero la base de
datos de prueba y luego, si eso está exitoso, aplicamos lo mismo en la base
de datos de producción"*. La revisión encontró un hueco y dejó el ensayo más
seguro.

- **`Ajustes sueltos` no estaba en ninguna de las dos listas.** La pestaña
  nació el 21, tres días después de la lista: la base habría quedado "en
  cero" con los ajustes de prueba vivos en el informe y en el link de cada
  trabajador. Ahora se vacía (*Ajustes fuera de turno*).
- **Una prueba para que no vuelva a pasar**: recorre todas las pestañas del
  panel —las `HOJA_…` de `lib/`— y falla si una no está en *se vacía*, en
  *se conserva* o en `FUERA_DE_LA_PLANILLA` (los comentarios, que viven en
  otra planilla). Una pestaña nueva obliga a decidir.
- **La ventana dice cuál base es**: arriba, *🔴 Producción: la planilla real
  «nombre»* o *🧪 Versión de prueba: no es la planilla real «Pruebas»*. El
  nombre sale de la planilla misma (`nombreDeLaPlanilla()`, en la consulta de
  los títulos que cada instancia ya hace: ninguna lectura más) y la versión,
  de `VERCEL_ENV` (`entornoDe()`).
- **El ensayo es válido**: la versión de prueba de un PR está conectada a la
  copia *Pruebas*, así que el mismo botón, con el mismo código, vacía esa
  copia y no toca la real. **Lo que el ensayo no cubre**: en la versión de
  prueba no hay Google Calendar (no se borran eventos) y Shopify es la tienda
  de desarrollo, así que ahí la ventana muestra el aviso ámbar de la tienda;
  en producción no tiene que aparecer.
- **Antes de apretarlo en producción, en Shopify**: devolver las compras de
  prueba pagadas y cancelar las de *solo reserva*. La revisión diaria vuelve
  a mirar los pedidos de los últimos 10 días: una compra de prueba que siga
  pagada o por pagar volvería como una reserva viva, ocupando cupo.
- **Un pedido cancelado o devuelto que no está anotado ya no se anota**
  (`guardarPedido()` devuelve `omitida`). Sin esto, las compras de prueba
  —aun devueltas— volvían a aparecer a la mañana siguiente como *Ya no
  vienen* en sus fechas, justo después de dejar la base en cero. Sirve
  también para el día a día: una reserva cancelada de Shopify que alguien
  borró a mano volvía sola al día siguiente, y así diez días. **Lo que no
  cambia**: un pedido que sí está anotado se actualiza a cancelado y libera
  su cupo, y uno pagado o por pagar se anota aunque llegue tarde. Vale para
  el webhook y para la revisión diaria, que lo cuenta aparte (*N ya
  canceladas, sin anotar*). `npm run webhook` lo fija con cuatro casos.
- **Lo que no vuelve solo**: los días abiertos a mano —un feriado, un día
  privado, un cupo distinto—. Vuelven solo los de la regla.
- **Lecturas de Google**: las mismas (una tanda al abrir). **Ningún permiso
  cambió.**

### Los días de la regla se abren solos (2026-11-18)

Lo preguntó el cliente al ver que, después de dejar la base en cero, había
que volver a abrir los días: *"en la configuración queda puesto que sábado y
domingo son días públicos. Entonces esto debería funcionar automáticamente,
¿o no?"*. **No lo hacía**: el sitio solo ofrecía los días con su fila en
`Fechas Hábiles`, y *Días que se abre* solo decidía qué días proponía la
portada, sin abrir y con cupo 0. Aprobó la primera propuesta:

- **Una tarea diaria** (`/api/fechas/regla`, en `vercel.json` a las 8:23 UTC)
  abre los días de *Días que se abre* entre hoy y *Días hacia adelante* que
  **todavía no tienen fila**, como día **público** (`Abierta`), con el **cupo
  normal** y la hora de apertura. Escribe la fila, así que todo lo demás del
  panel sigue igual: el modelo sigue siendo una fila por día.
- **Nunca toca un día que ya tiene su fila** (`diasPorAbrir()` en `lib/dias.ts`):
  cerrado, privado, exclusivo o con otro cupo, es una decisión de alguien.
  **Para que un fin de semana no se abra, se cierra**, y queda cerrado.
  Borrarlo, en cambio, lo devuelve a la regla: al día siguiente se abre.
- **Sin cupo normal no abre nada.** Los feriados y los días fuera de la regla
  se siguen abriendo a mano desde la portada.
- **Se abre también al dejar la base en cero**, y la puede correr a mano el
  administrador (`mantencion`). Si abrió algo, queda en la bitácora:
  *Abrió solos los días de la regla*, con las fechas, a nombre de *Tarea
  diaria* o de quien la corrió.
- **Lo que no cubre, y conviene saberlo**: una cotización ganada para un fin
  de semana **más allá de la ventana** crea su día **privado**, como siempre
  (`diaParaReservaManual()`); cuando ese día entra en la ventana ya tiene
  fila, así que la regla no lo vuelve público. Se cambia a mano en la
  portada si corresponde.
- **Lecturas de Google**: la tarea lee Config y `Fechas Hábiles` y escribe
  todas las filas en una llamada, una vez al día. Las pantallas no leen nada
  más.

#### Las tareas diarias no corrían (encontrado el mismo día)

Al armar la tarea se vio que **el middleware le respondía 401 a toda llamada
a `/api/` sin sesión**, y Vercel llama a sus tareas sin sesión, con
`Authorization: Bearer <CRON_SECRET>`. La comprobación del secreto estaba
dentro de las rutas, pero la llamada nunca llegaba a ellas. Comprobado contra
producción: la respuesta era el 401 del middleware, no el 403 de la ruta.
**O sea que la revisión diaria con Shopify —el respaldo de los webhooks
perdidos— y el retiro del CRM no corrieron nunca desde que el panel pide
sesión.** Ahora el middleware deja pasar `TAREAS_PROGRAMADAS` (`lib/auth.ts`)
**solo con el secreto correcto**, y la ruta lo vuelve a comprobar. Una prueba
fija que esa lista calce con `vercel.json`. Probado en el panel de ejemplo:
sin secreto o con uno equivocado, 401; con el correcto, la revisión de
Shopify llega a la ruta.

**Lo que sigue: importar del CRM.** Espera la exportación del socio
(`contactos`, `cotizaciones`, `pagos`, `profiles` en CSV), que se subirá en
el panel con vista previa y sin duplicar; nunca al repo, que es público.

## El CRM del socio (2026-11-02)

> **Apagada desde el 2026-11-10** (lo decidió el cliente: las cotizaciones
> viven en este panel). `CRM_APAGADO` en `lib/crm.ts`: el panel no lee sus
> eventos, no publica nuestros días, y la tarea diaria de `/api/crm/publicar`
> **retira lo que habíamos publicado** allá (`retirarTodo()`, solo ids
> nuestros, idempotente). El código queda: encenderla es cambiar esa
> constante. Lo de abajo describe cómo funcionaba.

El socio —Asados y Corderos— vende eventos para varios negocios, **Brasas de
Lo Pirque entre ellos**, desde su propio CRM. Hasta el 2026-11-02 eso no
llegaba al panel de ninguna forma, y lo que costaba se pudo medir contra los
dos sistemas de verdad:

```
sábado  7 de noviembre   el sitio ofrecía 112 lugares  |  el CRM: ganado de  58 personas en Lo Pirque
domingo 22 de noviembre  el sitio ofrecía 120 lugares  |  el CRM: ganado de 150 personas en Lo Pirque
```

Nadie en el panel tenía cómo saberlo. Ése es el problema que esto resuelve.

### Lo que hace, y lo que NO

**No toca el cupo**, y ésa es la decisión que fija todo lo demás. Lo que
entrega es una capa aparte, como `posibles` en los presupuestos: no entra en
`tomadas`, no descuenta de `quedan` y no mueve el semáforo. El motivo lo dio
el cliente y vale repetirlo: **un sistema que no controlamos no puede
cerrarle un sábado al sitio público sin que nadie lo mire.** Si en unas
semanas los datos calzan, que cuente es cambiar una condición — y esa
condición **todavía no existe a propósito**.

### El filtro es `lugar`, no `empresa`

La guía del socio recomienda `?empresa=brasas` como *"más fiable que el
lugar"*. **Para contar ocupación del recinto no lo es**, y se comprobó
contra los 221 eventos: los dos conjuntos difieren en las **dos**
direcciones.

```
empresa=brasas   →  32 eventos   (28 en Lo Pirque + 4 en "Otro")
lugar=Lo Pirque  →  29 eventos   (28 de brasas   + 1 de ayc)
```

- **4 eventos que vendió Brasas pero NO ocurren acá** —uno un ganado de 60
  personas el 24 de noviembre—. Por empresa, marcaríamos un día nuestro por
  un evento de otra parte.
- **1 evento en Lo Pirque que vendió el socio**, que **sí** ocupa nuestro
  recinto. Por empresa, se nos escapaba.

Leyendo su código queda claro por qué: `empresa` sale de `datos->>marca` de
la cotización más reciente del contacto, o sea contesta **quién lo vendió**.
`lugar` contesta **dónde ocurre**, que es lo que ocupa sillas.

**Se filtra en la query y otra vez de nuestro lado.** No es paranoia: ese
mismo día, antes de que el socio lo implementara, `?lugar=` se ignoraba y
devolvía los 221 eventos de todos los negocios. Sin el segundo filtro
habríamos pintado Calicanto en nuestro calendario — y **hay una prueba que lo
fija**: quitando `esNuestro()` fallan siete, entre ellas que las 200 personas
de un matrimonio en Calicanto se sumaban al sábado 7.

### Lo que el panel no muestra

- **Los períodos, como día.** Más de la mitad de los eventos del CRM son
  `periodo`: meses aproximados —"entre julio y agosto"— sin día decidido.
  **No ocupan ninguna fecha**, porque ponerlos en una sería publicar un día
  que ni el propio CRM sabe. Se devuelven **aparte** en vez de descartarse:
  un matrimonio de 120 personas que dice "marzo o abril" es una conversación
  abierta aunque no tenga fecha.

### La costura: una ruta propia, no un campo de la ocupación

`/api/crm/eventos`, con permiso `ver`. **Aparte de `/api/ocupacion` a
propósito**: si el CRM no responde, el calendario se tiene que dibujar igual.
Mezclarlo habría puesto un servicio de un tercero en el camino de la pantalla
que contesta cuánta gente viene — la misma asimetría de
`posiblesDeLosDias()`.

- **La clave vive en `CRM_API_KEY`**, una variable de Vercel, del lado del
  servidor. Nunca baja al navegador, y por eso la llamada se hace en la ruta:
  con esa clave se pueden **escribir y borrar** las fechas que este panel
  publique en el calendario del socio. **Ojo con el nombre**: cualquier cosa
  que empiece con `NEXT_PUBLIC_` la publica Next en el bundle del navegador.
- **Sin la variable no falla**: devuelve vacío con `configurado: false`. El
  panel tiene que funcionar antes de que nadie configure nada, igual que
  funciona antes de que exista la pestaña de presupuestos.
- **La respuesta se guarda una hora** en la caché de Vercel, que es lo que el
  socio pidió ("leer una vez por hora está perfecto"; no hay cuota).
- **`desde` y `hasta` son opcionales** y una fecha con basura se ignora en
  vez de romper, igual que en `/api/ocupacion`.
- **`confirmado` se deriva de la etapa, no se lee del campo.** El CRM manda
  los dos; si alguna vez dijeran cosas distintas, el panel obedece a `etapa`
  —que es lo que el propio CRM usa para pintar su calendario—. Hay una prueba
  con un `confirmado: true` sobre una etapa `Cotizado` que no cuenta como
  confirmado.
- **`etapa` se trata como texto libre.** La guía nombra cinco y los datos de
  hoy traen cuatro: una lista cerrada convertiría una etapa nueva en un
  evento que no se dibuja.

### Tolera basura, porque la hay

La data real trae un evento fechado en **2007** por un tipeo, once con los
invitados en `null` y uno sin tipo. Nada de eso puede tumbar un calendario,
así que cada campo cae a un valor vacío y el evento se queda. Lo único que se
descarta es un evento **sin id**: no hay nada que mostrar.

### Probado contra los dos servicios de verdad

```
/api/crm/eventos   19 días con eventos nuestros · 3 períodos
                   solo lugar "Lo Pirque" — ningún recinto ajeno se coló
                   sin campo "nombre" — el nombre del cliente no llega
  7 nov  1 ganado (58p)      22 nov  1 ganado (150p)      18 dic  2 ganados (190p)
?desde=2026-11-01&hasta=2026-11-30  →  solo los 4 días de noviembre
?desde=chao                         →  se ignora, 200 y los 19 días
sin CRM_API_KEY                     →  200, vacío, configurado: false
con clave mala                      →  502, vacío, "No se pudo leer el CRM."
```

### En pantalla se dice "del CRM", no "del socio" (2026-11-05)

Lo pidió el cliente: *"tú estás hablando siempre del socio cuando hablamos de
lo que viene desde el CRM… el equipo tiene que entenderlo"*. Para quien usa
el panel, "el socio" no dice nada; "el CRM" es el sistema donde se vende.
Los textos visibles dicen **del CRM** —la pastilla *150 del CRM*, el bloque
*En el CRM*, *Anotar el evento del CRM*—. En los comentarios del código y en
este archivo "el socio" sigue nombrando a quien es dueño del CRM.

### Se veía en la ruta y en ninguna pantalla (2026-11-03)

**La mitad que lee el CRM se escribió el 2026-11-02 y nunca se dibujó.** La
ruta funcionaba, tenía pruebas y estaba probada contra el servicio real — y
**ninguna pantalla la llamaba**. O sea que el panel ya le contaba al socio lo
que pasa acá y todavía no mostraba lo que pasa allá.

Lo notó el cliente mirando el domingo 22 de noviembre: *"no debería mostrarse
la reserva ganada ya?"*, con la tarjeta diciendo `0/150 personas` sobre un día
que el socio tiene vendido a 150. En la ventana había **12 eventos sin ver**,
incluidos los 190 ya ganados del 18 de diciembre.

Vale tenerlo escrito porque el modo de falla es el peor que hay: **todo verde
y nada a la vista.** Las pruebas pasaban, la ruta respondía, el build estaba
limpio. Lo único que faltaba era que alguien la llamara, y eso no lo dice
ningún error. La regla que deja: **una ruta sin pantalla no está hecha.**

### No es una vista paralela: es una bandeja de entrada

Y esa es la decisión de fondo, y la puso el cliente al ver el primer corte
—que solo mostraba—: *"cuando viene un presupuesto ganado desde el CRM, que
nosotros lo vemos, pero nosotros lo convertimos en una reserva y le damos las
informaciones que solo nosotros sabemos poner en sistema. Ya son tantos menús
de esto, etcétera."*

Es mejor que mostrarlo y listo, porque **mostrar no resuelve nada**: un ganado
del socio seguiría siendo gente que viene y que el cupo no cuenta, para
siempre. Anotarlo lo pasa a reserva de verdad.

| Lo que sabe el socio | Lo que solo sabemos acá |
|---|---|
| quién, qué día, cuánta gente | **cuántos de cada menú**, el monto, el teléfono, el correo |

Por eso lo del socio **se propone y lo nuestro se escribe**: el nombre viene
puesto y la gente se dice en una línea, pero **no se reparte sola en los
menús**. Cuántos van de cada uno es justamente el dato que el socio no tiene,
y rellenarlo con un menú cualquiera sería inventar lo que hay que cocinar.

- **Solo los ganados se ofrecen para anotar.** Un cotizado todavía no es
  gente que viene, y anotarlo le quitaría el lugar a alguien por un evento
  que el propio socio no ha cerrado.
- **Al anotarlo desaparece de esta capa**, porque ya ocupa cupo. Seguir
  mostrándolo sería contar la misma gente dos veces — el día mostraría las
  mismas 150 personas en los dos lados.

#### La columna `ID Evento CRM`, que es lo que impide contarlo dos veces

Vive en `Reservas` y **se agrega sola** la primera vez (`asegurarColumna()`),
como la `Nota de pago`. Guarda de qué evento del socio salió esa reserva.

Es el mismo papel que el `ID Reserva` de un presupuesto, y cubre el mismo par
de errores opuestos: **contar dos veces** si el ganado siguiera apareciendo, y
**perderlo de vista** si lo apagara una marca a mano en vez de un hecho. Por
eso lo que lo apaga es **que exista una reserva que lo nombre**.

- **Se asegura siempre al crear una reserva, no solo cuando viene con
  valor.** Si se creara recién al anotar el primer ganado, la fila que lo
  estrena sería justamente la que no encuentra la columna.
- **El sincronizador de Shopify no la pisa**, igual que la asistencia y la
  nota de pago: un pedido que se actualiza la borraría, y con eso el ganado
  volvería a aparecer como pendiente.
- **Sí se acepta del navegador**, al revés que el `ID Reserva` de un
  presupuesto. La diferencia es real: acá la misma llamada **crea** la
  reserva que dice estar anotando, así que no hay forma de apagar el conteo
  de un día sin agregar también a esa gente.
- **Lo ya anotado se filtra en cada llamada, no en la caché.** La respuesta
  del CRM se guarda una hora; las reservas cambian en cualquier momento. Si
  la planilla no responde se muestra todo: de más, nunca de menos.

**Se comprobó rompiéndolo**: dejando pasar el ganado ya anotado falla la
prueba que dice que deja de contarse, y tomando los `eventoCRM` vacíos como
ids falla la que dice que una reserva sin evento no apaga nada.

#### Dos colores, porque son dos cosas

El cliente propuso el rosado de los presupuestos —*"en verdad es como de
presupuestos"*— y tiene razón **para la mitad**: un evento en `Cotizado`,
`Nuevo` o `Contactado` **es** un presupuesto, el de otro, y rosado ya
significa exactamente eso acá. Mismo significado, mismo color.

**Para un `Ganado` diría lo contrario de lo que es.** Rosado quiere decir
"todavía no se sabe", y de un ganado sí se sabe: es gente que viene. Y es
justo la mitad peligrosa, así que pintarla del color de lo que no se sabe
sería tranquilizar sobre lo único que no hay que estar tranquilo. Los ganados
van en **cielo**, el color de un día privado y por el mismo motivo: gente que
viene por un camino que no es el formulario del sitio.

| Dónde | Qué muestra |
|---|---|
| Tarjeta del calendario | una pastilla **debajo** de la barra: *1 ganado · 150 del CRM*, y los cotizados aparte en rosado |
| Página del día | un bloque propio con quién, cuánta gente, en qué va y **el botón de anotarlo** |
| Planilla semanal y link personal | **nunca**, igual que los presupuestos |
| Sitio público | **nunca** |

**Y el aviso de choque, por fin usado.** `haySobreventa()` estaba escrito
desde el 2026-11-02 sin que nadie lo llamara: cuando lo que el socio ya cerró
no cabe en lo que el panel todavía ofrece, la pastilla pasa a **ámbar** y el
bloque del día lo dice con todas sus letras. **Solo donde se sabe el cupo** —
la tarjeta lo tiene, la página del día no, y ahí un `quedan` inventado haría
aparecer la alarma por un dato que nadie miró.

#### Al anotar una reserva no se inventan menús (2026-11-05)

El formulario de reserva del panel tenía un campo **"Otro menú…"** con su
*Agregar*, y se sacó a pedido del cliente: *"si se agrega un nuevo menú,
alguna variante… eso es una decisión estratégica y no alguien que pueda
hacer una reserva"*. La lista son los menús conocidos —los que vendió
Shopify y los de `/menus`— más los que ya traiga la reserva que se edita,
para no perder el desglose de una vieja. Un menú nuevo se crea en la tienda
y se le pone precio en `/menus`; recién ahí aparece para anotar.

#### El contador de menús se podía apretar y no escribir

Salió de esto y es de los que no se notan hasta que aparece el caso: en el
formulario de reserva del panel la cantidad de cada menú era un `<span>`
entre dos botones. Para una familia de seis da lo mismo; **para anotar un
evento de 150 personas el único camino era apretar `+` ciento cincuenta
veces.**

El formulario del sitio público ya tenía la regla escrita —*"los botones son
una comodidad encima, no el único camino"*— y el del panel la había perdido.
Ahora la cantidad es un campo que se escribe, con los botones al lado.

### Probado de punta a punta (2026-11-03)

Con el 22 de noviembre exclusivo y vacío, y el ganado de 150 del socio:

```
tarjeta del 22   0/150 personas  ·  ● 1 ganado · 150 del CRM   (cielo)
página del día   FELIPE IZQUIERDO · Otro · 150 personas · Ganado
                 lo lleva Cristóbal       [Anotar como reserva]
```

Apretando el botón, el formulario abre como **"Anotar el evento del CRM"**,
con el nombre puesto y la línea *"Viene del CRM, con 150 personas"*.
Repartidas en un menú y guardado, la planilla quedó con:

```
Nombre: FELIPE IZQUIERDO · Personas: 150 · Menú: 150 × Tradiciones
ID Evento CRM: bc4a7262-72dd-40b2-886c-640cd9627dd2
```

y **el ganado desapareció de la capa del socio** —ya ocupa cupo— mientras el
del 7 de noviembre, sin anotar, sigue mostrando sus 58.

Y el aviso: bajándole el cupo al 7 de noviembre a 40 lugares con 58 ya
ganadas por el socio, la pastilla pasó a ámbar.

### Privado, y privado exclusivo (2026-11-02)

Salió al diseñar la escritura hacia el CRM, y resultó ser **un estado que al
panel le faltaba**, no un detalle del socio. Lo dijo el cliente así:

> *"Existen exactamente los días privados, pero no exclusivos, donde se
> permiten distintas reservas, dos eventos paralelos. Y existe el privado
> exclusivo, y esos son cuando se arrendó el recinto completamente y de
> forma exclusiva a una empresa."*

Hasta acá `Privada` era una sola cosa, y con eso la pregunta **"¿cabe otro
evento este día?"** no tenía dónde contestarse: un cumpleaños de 40 personas
en el salón y un recinto arrendado entero se escribían igual.

| Estado | No se ofrece en el sitio | ¿Cabe otro evento? |
|---|---|---|
| `Privada` | sí | **sí** — pueden correr dos a la vez, y pasa |
| `Privada exclusiva` | sí | **no** — el recinto completo, un solo cliente |

- **Un día exclusivo ES un día privado**, y eso no es una sutileza de
  redacción: `esPrivada()` lo reconoce, así que **todo lo que ya trataba
  bien a un privado lo sigue tratando bien sin tocarse** — el recorte para
  el sitio, el azul de la tarjeta, el conteo de la semana, el que no esté
  cerrado. Lo único que agrega `esExclusiva()` es que no cabe nadie más.
- **`esExclusiva()` falla hacia lo menos restrictivo**, al revés que
  `estaCerrado()`, y también a propósito. Los dos errores no cuestan lo
  mismo: un exclusivo leído como privado deja que alguien cotice un segundo
  evento, y eso se descubre conversando; un privado leído como exclusivo le
  marca al socio la fecha como tomada y **le hace perder una venta que sí se
  podía hacer, sin que nadie se entere nunca**.
- **En el panel es una casilla dentro de "Privado", no un cuarto radio.** Lo
  que cambia entre los dos no es el tipo de día —los dos reciben reservas,
  ninguno se ofrece— sino si el recinto se arrendó completo. Dos radios lo
  contarían como dos cosas distintas y obligarían a leer las dos ayudas para
  notar que casi todo es igual.
- **Y como la casilla solo existe mientras "Privado" está elegido, un día
  abierto o cerrado no tiene cómo quedar marcado exclusivo.** Es la misma
  garantía por forma que el upgrade de menús del sitio: no hay dónde
  escribirlo.
- **Anotar una reserva a mano nunca deja un día exclusivo** —sigue creando
  `Privada`— y tampoco le quita lo exclusivo a uno que ya lo era: arrendar
  el recinto completo es una decisión comercial, no el efecto secundario de
  anotar una reserva de teléfono. Hay pruebas que fijan las dos cosas.
- ~~**En la tarjeta se distinguen por la palabra, no por el color**~~ —
  **desde el 2026-11-12 el exclusivo va en morado** (lo pidió el cliente):
  punto 🟣, borde y fondo de la tarjeta, la palabra *exclusivo* y la casilla
  de *Editar*, en los calendarios y en Cotizaciones. El privado sigue en
  azul. `morado` es un color con nombre propio en las dos paletas
  (`--morado`, `-fuerte`, `-texto`, más oscuro de día), como `cielo` y
  `rosa`: es un significado —"no cabe nadie más"—, no un adorno.
- **El sitio público no cambia en nada**: un exclusivo es privado, así que
  `paraElSitio()` ya lo omitía. Hay una prueba que lo fija.

**Se comprobó rompiéndolo**: haciendo que `esExclusiva()` devuelva lo mismo
que `esPrivada()` —o sea, que todo privado cuente como exclusivo— fallan
seis pruebas de una vez, entre ellas la que dice que un privado a secas no
lo es y las tres de la reserva a mano.

Y de punta a punta contra la planilla, con el 14 privado y el 21 exclusivo:
el día abierto no ofrece la casilla, el privado la ofrece sin marcar, el
exclusivo la ofrece marcada, y marcarla escribe `Privada exclusiva` y deja
la tarjeta diciendo *exclusivo*. Desmarcarla vuelve a `Privada`.

### La escritura hacia el CRM (2026-11-03)

El otro sentido: publicar **nuestros** días en su calendario. Vive en
`panel/src/lib/crm.ts` —la lógica pura y con pruebas— y en
`crm-escribir.ts`, que es lo que toca la red y la planilla.

**Qué día va en qué color es una sola pregunta**: *¿puede pasar otro evento
acá ese día?*

| Nuestro día | ¿Se manda? | `bloquea` | Título que ve el vendedor |
|---|---|---|---|
| Cerrado | sí | `true` | rojo · *Cerrado* |
| **Privado exclusivo** | sí | `true` | rojo · *Recinto arrendado completo* |
| **Privado** (no exclusivo) | sí | `false` | naranjo · *Evento privado* |
| Abierto con reservas | sí | `false` | naranjo · *Abierto con reservas* |
| Abierto y vacío | **no** | — | nada |
| Preparación | **no** | — | nada |

**El primer corte mandaba todo privado en rojo, y el cliente lo corrigió**:
*"privado también debería ser naranjo, porque hay eventos que se hacen sin
que sea exclusivo… pero sí debería saber de este evento privado y cuántas
reservas hay"*. De ahí salió el estado nuevo del panel — ver "Privado, y
privado exclusivo". Lo que vale guardar es que **rojo dejó de significar
"cerrado" y pasó a significar "no cabe nadie más"**, que es lo que el
vendedor necesita saber y lo que la propia guía del socio ya decía.

- **Un día abierto y vacío no se manda**, porque no tiene nada que informar
  y llenaría su calendario de naranjo sin dato. Medido contra el endpoint
  público el 2026-11-02: de 18 días abiertos hasta el 3 de enero, **3
  tienen alguna reserva**.
- **Un día de preparación tampoco, y no por un `if`.** Un día de preparación
  es uno con equipo asignado que no recibe público: si no está en `Fechas
  Hábiles` ni tiene reservas, no existe para la ocupación, así que no hay
  desde dónde publicarlo; y si está cerrado, se manda por la fila "Cerrado",
  que es lo correcto. Es la misma garantía por forma que el upgrade de menús
  del sitio: no hay dónde escribirlo.
- **El orden de las preguntas importa.** Cerrado, después exclusivo, después
  privado. Al revés —privado antes que exclusivo— todo exclusivo saldría
  naranjo y el vendedor podría vender un recinto arrendado completo; se
  comprobó dando vuelta las dos ramas y **fallan cuatro pruebas**. Cerrado va
  primero por consistencia con `estaCerrado()`, que falla cerrando: si no
  sabemos leer el estado de un día propio, nosotros tampoco deberíamos
  estarlo vendiendo.

### La ocupación va en sus campos, no escrita en el título

Lo confirmó el socio: *"El texto va en `titulo`. La ocupación mándala en
`ocupacion` y `capacidad` (enteros), no en el texto: el CRM arma el chip
solo."* Así `titulo: "Abierto con reservas", ocupacion: 8, capacidad: 120` se
ve como **"Abierto con reservas · 8/120"** del otro lado. Escribirlo a mano
habría dejado dos formatos el día que él cambie el suyo, y **hay una prueba
que falla si el título trae un `/`**.

El título se queda **bajo 30 caracteres** porque el chip lo trunca en
escritorio; el detalle va en `descripcion`, que se ve en celular y al pasar
el mouse.

**Los números van solo cuando hay gente.** Un día que bloquea se entiende con
su título —"Cerrado", "Recinto arrendado completo"— y un "0/120" al lado
leería como un dato lo que es la ausencia de uno. Cuando sí hay reservas, se
dicen: el socio pidió explícitamente *"manden todos los días con
ocupación"*. Y un campo ausente no es lo mismo que uno en `null`, así que
cuando no hay nada que contar **se omiten** en vez de mandarse vacíos.

**Lo que NUNCA sale de acá**: las `Notas` internas de un día y el nombre de
un cliente. Lo que viaja son un título, una descripción que arma el propio
archivo y dos enteros — y lo que no se manda no se puede filtrar. Hay una
prueba que busca esas palabras en el cuerpo del POST.

### El cuerpo es un array pelado, y eso costó cuatro intentos

Comprobado contra la API de verdad el 2026-11-03: `{"eventos":[…]}` y
`{"items":[…]}` devuelven **`Ítem 0: falta external_id`** —el endpoint ve el
objeto envolvente como un solo ítem— mientras `[{…}]` y un objeto solo
guardan bien. Queda anotado porque el mensaje de error manda a buscar el
problema donde no está: dice que falta un campo que sí venía.

Se manda siempre el array, también para un día solo, para tener un camino y
no dos.

### Es reconciliación, no un evento por cambio

Esa es la decisión de fondo, y la razón es **la mitad que falta de cualquier
diseño de empujón**: un sistema que solo manda novedades no tiene cómo
enterarse de una ausencia. Si un día deja de calificar —se cancela la única
reserva, se reabre un día cerrado, se le quita lo exclusivo— hay que ir a
sacarlo con `DELETE`, o le queda un día naranjo fantasma.

El `external_id` es `brasas-<fecha>`, y **sale de la fecha y de nada más**:
publicar el mismo día dos veces es un `upsert`, no dos filas. Es lo que hace
que la reconciliación sea idempotente y que un empujón perdido se recupere
solo al día siguiente. `DELETE /externos/<id>` también es idempotente del
lado del socio: un id que no existe responde 200 con `{"eliminados": 0}`.

**Primero mandar, después borrar.** Si algo falla en el medio, lo peor que
puede pasar es que quede un día de más en su calendario —que es visible y se
arregla mañana— y no un día que desaparece de los dos lados sin que nadie se
entere. Mismo criterio que convertir un presupuesto en reserva.

**Y un borrado que falla no detiene a los que vienen detrás**, al revés que el
`POST`. La diferencia es real: el `POST` es una llamada para toda la tanda,
así que si falla no hay nada que salvar; los borrados son una llamada por id,
y abortar en el primero dejaría que **un solo id permanentemente malo
bloqueara la limpieza para siempre** — cada corrida volvería a estrellarse en
el mismo. Los que fallan salen nombrados en la respuesta (`fallaron`) y se
reintentan mañana; uno que aparezca todos los días es algo que hay que ir a
mirar.

#### Qué se borra, y qué se deja quieto a propósito

| | Qué pasa |
|---|---|
| Un id que **no es nuestro** | no se toca nunca, aunque caiga en uno de nuestros días: la tabla es compartida |
| Nuestro, **dentro de la ventana**, ya no califica | se borra. Es el caso corriente |
| Nuestro, **antes de la ventana** (ya pasó) | se borra: nadie vende el pasado, y sin esto la tabla crece para siempre |
| Nuestro, **después de la ventana** | **se deja quieto** |

La última fila es la decisión con filo, y se eligió mirando cuál de los dos
errores cuesta más: un día rojo que quedó viejo le hace perder al socio una
venta que sí se podía hacer; un día rojo borrado de más le deja vender un
recinto que está arrendado en exclusiva, o sea un doble arriendo. Así que más
allá de `dias_a_futuro` esta función **no opina**, y la limpieza llega cuando
el día entra en la ventana — 90 días antes del evento, tiempo de sobra.

**"No toques lo ajeno" y "no toques un id nuestro que no sabés leer" son una
sola condición**, no dos: `fechaDelId()` devuelve vacío para cualquier otro
origen. Estuvieron partidas en dos guardas y se juntaron al revisarlas con
una mutación — sacándole una, **ninguna prueba fallaba**, porque la otra
tapaba el hueco. Una prueba que no falla cuando se le saca la guarda no está
protegiendo nada.

### Las dos puertas: el empujón y la tarea diaria

- **El empujón**, al guardar un día (`/api/fechas`), al borrarlo, y al
  anotar, editar o borrar una reserva a mano. Da inmediatez.
- **La reconciliación completa**, en `/api/crm/publicar`, una vez al día por
  `vercel.json`. Recupera lo que se haya perdido y es lo que hace que el
  calendario del socio se repare solo.

**El empujón nunca bloquea el guardado.** `empujarDias()` no lanza: si el CRM
no responde, el panel guarda igual y la tarea diaria lo pone al día. Es la
misma asimetría de `posiblesDeLosDias()`. Comprobado con el CRM caído: el día
se guardó en 22 ms y la reconciliación devolvió 502 con el motivo.

- **Se espera la respuesta en vez de dejarla corriendo sola**, con un tope de
  6 segundos. En Vercel la función se apaga cuando la petición termina, así
  que un `fetch` sin `await` se queda a medio camino.
- **Recibe varios días y lee la planilla una sola vez.** Editar una reserva
  puede moverla de fecha, y entonces hay dos días que cambiaron: el que la
  perdió y el que la ganó. Llamar dos veces costaría seis lecturas para
  contestar lo mismo.
- **Es una ruta aparte de `/api/shopify/sincronizar`** y una tarea aparte: son
  dos servicios de terceros distintos y una falla en uno no puede dejar al
  otro sin correr. **El orden entre las dos no está garantizado** —en el plan
  gratuito de Vercel la hora es aproximada y el minuto no se respeta— y no
  hace falta que lo esté: esto publica la ocupación que haya en ese momento.
- **El plan gratuito permite 100 tareas por proyecto, una vez al día cada
  una** (dato de noviembre de 2026; el límite viejo, que eran 2, es el que
  este archivo tenía en la cabeza). Hay dos usadas.
- **Lo que queda con retraso de hasta un día es una reserva comprada por
  Shopify**: llega por webhook y ahí no hay empujón, a propósito — los
  webhooks vienen de a dos por pedido y con reintentos, y meterle tres
  lecturas de planilla y una llamada al CRM a cada uno es caro y arriesga el
  ACK que Shopify espera. La diferencia que el socio vería es "8/120" en vez
  de "9/120", que no le cierra ninguna fecha.
- **Disparar la reconciliación a mano es del permiso `mantencion`**, igual
  que la de Shopify: es para arreglar el sistema, no para operarlo.
  Comprobado: un encargado recibe **403 llamando la API directo**.
- **Sin `CRM_API_KEY` no falla**: responde 200 con `configurado: false` y no
  hace nada. El panel tiene que funcionar antes de que nadie configure nada.

### Probado de punta a punta (2026-11-03)

El contrato, contra su API de verdad: `POST` con array pelado guarda y
devuelve `{"guardados":1}`; el mismo `external_id` otra vez **actualiza en
vez de duplicar**; las tildes van y vuelven intactas (`Día público, ñandú`);
`DELETE` existente da `{"eliminados":1}` e inexistente `{"eliminados":0}`. La
tabla del socio quedó vacía, como la dejó él.

Y **la cadena completa contra su tabla de verdad**, con un fin de semana
sembrado en la planilla —los cinco casos—. Esto es lo que su API devolvió
después de que el panel escribiera, o sea el chip tal como lo va a ver el
vendedor:

```
2026-11-14  naranjo  Abierto con reservas · 12/120
2026-11-15  —        abierto y vacío: NO se mandó
2026-11-21  naranjo  Evento privado · 40/120
2026-11-22  ROJO     Recinto arrendado completo · 90/120
2026-11-28  ROJO     Cerrado                      (sin números)
2027-06-12  —        más allá de la ventana: NO se mandó
```

- **Las tildes llegaron bien**: *"El restaurante abre al público ese día"*,
  *"El recinto está arrendado completo y en exclusiva"*.
- La `NOTA INTERNA` del día 14 y los nombres de los cinco clientes **no
  aparecen en ninguna fila**. Su API nos estampa `origen: restaurante_koba`
  y deja `datos` en `null`: no viaja nada más que los seis campos.
- El día 28 está cerrado y su única reserva está cancelada, así que llegó
  **sin `ocupacion` ni `capacidad`** — una cancelada no ocupa lugar.
- **Correr de nuevo sin cambiar nada mandó 0 y borró 0.**
- Pasar el 22 a privado a secas lo republicó en naranjo; reabrir el 28 y
  cancelar la reserva del 14 **los sacó a los dos**.
- Sembrando a mano un `brasas-2027-06-12` —fuera de la ventana— y un
  `brasas-2026-09-05` —ya pasado—, la reconciliación **borró solo el
  pasado** y dejó el de 2027 quieto, que es la regla con filo de más arriba.
- El empujón de un día solo: marcar el 15 exclusivo lo publicó en rojo, y
  volverlo a abierto y vacío **lo borró**.

**Lo único que no se probó contra su tabla es que un id ajeno se deje
quieto**, y es a propósito: para eso habría que escribirle una fila con el
prefijo de otro origen, o sea inventarle un dato a su sistema — y además su
API nos estampa `origen: restaurante_koba`, así que no sería una imitación
fiel de nada. Esa mitad quedó comprobada contra un servidor local que imita
su API, más la prueba de `reconciliar()`.

**La tabla del socio quedó vacía al terminar**, como la dejó él.

## El equipo de trabajadores (panel)

Desde el 2026-10-21 el panel también planifica **quién trabaja cada día**.
Nació de una idea más grande del cliente —gestionar al equipo completo desde
acá, incluidas las cuentas del día— que se partió en tres lotes para que cada
uno sirviera por sí solo:

1. **Planificar** (hecho): qué puestos existen, quién es el equipo, y quién
   trabaja qué día.
2. **Los accesos** (hecho): admin / encargado / trabajador.
3. **Las cuentas del día** (hecho): asistencia del equipo, horas extra,
   ajustes, propina, y el link de la planilla semanal.

### Tres pestañas nuevas en la misma planilla

| Pestaña | Qué guarda |
|---|---|
| `Puestos` | Jefe de turno, parrillero, asistente parrillero, jefe de cocina, asistente de cocina, garzón, runner, barman, asistente de bar — **editables**, más la regla "uno cada N personas" |
| `Trabajadores` | Nombre, teléfono, puesto habitual, activo, token, modalidad, sus dos montos, si participa en la propina y su cuenta bancaria |
| `Turnos` | Una fila por (fecha, trabajador, puesto), con asistencia, lo que se le pagó y su parte de la propina |

A esas tres se sumaron después `Colaboradores` y `Actividades`, que son las
de los jinetes y las pintacaritas —ver "Las actividades extras"—, y
**`Cierres`**, una fila por día cerrado — ver "Cerrar el día".

Las tres se editan en **`/equipo`**, salvo los turnos, que se asignan desde
el calendario de la portada o desde **`/turnos`**, el calendario del equipo
—que es el único que incluye los días cerrados, para los de preparación. **Ninguna llega al sitio público**: `/api/publico/fechas`
sigue devolviendo `fecha`, `quedan` y `pocos`, y hay una prueba que lo fija.
Quién trabaja mañana no es dato de un visitante.

### "Uno cada N personas", que es lo que hace útil al planificador

Es lo único que le permite al panel contestar **"¿alcanza este equipo?"** en
vez de mostrar una lista. Con 10 en garzón, un día de 44 personas sugiere 5.

**Nace en blanco a propósito y el panel no opina mientras lo esté.** Cuántos
garzones por comensal se atiende bien es dato del negocio y no está escrito
en ninguna parte del proyecto; sembrarlo con un número plausible haría que el
panel diera consejos que nadie dio. Mismo criterio que los precios de los
menús.

### La lista de arranque la corrigió el cliente (2026-10-22, y otra vez el 2026-11-02)

Los puestos que trae el código al partir son hoy **once**: jefe de turno,
parrillero, asistente parrillero, jefe de cocina, asistente de cocina,
garzón, **comandero**, **copero**, runner, barman y asistente de bar.

**Los dos últimos salieron de pasar su lista de gente real al panel**: en la
planilla del cliente los departamentos son `COMANDAS` y `COPERIA`, y ninguno
de los dos cabía en los otros nueve sin decir otra cosa — un comandero no es
un garzón, y un copero no es un asistente de cocina. Se los había mapeado al
más cercano y el cliente corrigió las dos: *"el puesto es comandero"*,
*"existe el puesto copero"*.

Antes eran siete y el cambio no es cosmético: `Cocina`, `Barra` y `Asistente` juntaban en una palabra cosas
que en el local son puestos distintos. Quien manda la parrilla no hace lo
mismo que quien lo asiste, y `Asistente` a secas no dice de qué. Un puesto
que no distingue no sirve para contestar si el equipo alcanza, que es para
lo único que esta lista existe.

**Eso es el arranque, no la verdad.** En cuanto alguien guarda los puestos
en `/equipo`, manda la planilla y esta lista deja de mirarse. Renombrar un
puesto tampoco toca lo ya asignado: cada turno guarda **el puesto con que se
asignó ese día**, así que un turno viejo sigue mostrándose con su nombre
aunque el puesto se llame distinto hoy (`planDelDia()` los agrega al final
de la lista, con el nombre tal como se escribió).

### Lo que falta se dice con los puestos (2026-11-12)

Lo pidió el cliente: *"Faltan 2 según las reglas de cada puesto"* no decía
dónde. Ahora dice **qué puestos**: *Faltan 3: 2 × Garzón, Runner* —misma
forma que la lista de puestos de la tarjeta, uno sin número y sin
pluralizar el nombre, que lo escribe el cliente— en el dorso de la tarjeta,
la ventana de planificar y la pastilla de la página del día
(`faltantesDe()` y `textoFaltantes()` en `equipo.ts`, con pruebas). La
celda de `/turnos` sigue con *faltan N*: no hay espacio.

- **En la ventana de planificar cada puesto que falta es un botón**: baja
  hasta su caja y le abre el buscador (`abrir` en `BuscarPersona`).
- **La caja de un puesto incompleto se ve desde lejos**: borde ámbar grueso,
  fondo ámbar suave, una pastilla *Faltan N* junto al *2 / 5* y el
  *+ Agregar…* con borde ámbar (`destacar`). Los completos quedan como
  estaban, y el orden sigue siendo el de *Administrar puestos*.

### Una persona ocupa un puesto, no dos

Asignar a alguien a un segundo puesto el mismo día lo **mueve**, no lo
duplica. No es una limitación técnica: una persona contada como garzón y como
barman a la vez haría decir al panel que hay dos donde hay una, y este es
justo el lugar donde se mira para saber si el equipo alcanza. Lo garantiza
`normalizarPlan()` **en el servidor**, no la interfaz, porque una llamada
directa a la API tiene que obedecer la misma regla.

### La lista para elegir va alfabética (2026-11-01)

Lo pidió el cliente mirando el desplegable con que se agrega a alguien a un
puesto: venía **en el orden en que se grabó cada ficha**, que no es un orden
para nadie. Con quince personas hay que leer la lista entera para encontrar
a una, y la recién creada queda al final — que es justo la que se va a
buscar.

- Va en `porNombre`, en `equipo.ts`, y lo usan el planificador del día y el
  de las actividades extras: **dos pantallas que preguntan lo mismo tienen
  que preguntarlo igual.**
- Es `localeCompare` con el idioma puesto y `sensitivity: 'base'`, no una
  comparación de cadenas: así un `hugo vergara` escrito en minúsculas va
  entre Gloria y Álvaro donde corresponde, y no al final de todo. Hay una
  prueba que lo fija con ese caso exacto.
- **Las listas de fichas de `/equipo` y `/extras` también van alfabéticas**
  (el cliente lo pidió al día siguiente, y tenía razón: es la misma gente y
  el mismo problema). Pero ahí hay una trampa que conviene tener escrita,
  porque la versión anterior de esta nota decía que no se podían ordenar:
  **se ordena lo que se dibuja, no lo que se guarda.** La posición de cada
  ficha en el array **es su fila en la planilla**, y todo lo que la edita
  —cambiar un campo, quitarla, desactivarla— usa ese índice; ordenar el
  array de verdad haría que editar a alguien escribiera sobre otro. Por eso
  cada ficha se lleva su índice al ordenarse
  (`.map((t, i) => ({ t, i })).sort(…)`). Comprobado abriendo la última de
  la pantalla, que es la novena de la planilla: se abrió la ficha correcta y
  el cambio quedó en ella sola.
- **Las fichas sin nombre van al final**, que es donde está el botón de
  agregar: una recién creada que saltara al principio se perdería de vista
  justo después de apretarlo.

### Los días de preparación, y el calendario del equipo (2026-10-22)

**Hay días en que no entra nadie y se trabaja igual**: preparar un
matrimonio, dejar la carne lista, montar el salón. Lo trajo el cliente, y el
panel no tenía dónde anotarlos: el calendario de la portada muestra **solo
los días que reciben público** —los que abre la regla, los que están en
`Fechas Hábiles` y los que tienen reservas— así que un martes cualquiera
sencillamente no existía y no se le podía asignar equipo.

Por eso existe **`/turnos`, el calendario del equipo**: el mes completo, día
por día, y cualquiera se puede planificar. Se llega desde el menú y desde un
enlace arriba en `/equipo`.

**No reemplaza al calendario de la portada, y eso se decidió así.** Ese es el
comercial, el que contesta cómo va la ocupación de un fin de semana; llenarlo
de martes vacíos le quitaría justamente eso. Son dos preguntas distintas
—"¿cómo venimos de reservas?" y "¿quién trabaja?"— y cada una tiene su
pantalla.

**Un día de preparación no es un dato nuevo: se deduce.** Si un día tiene
equipo asignado y no recibe público, es preparación. Se decidió así con el
cliente sobre la alternativa de agregar una columna y una casilla que marcar:
una marca a mano sería una segunda verdad capaz de contradecir a la primera
—un día marcado "preparación" que después se abre, o al revés—. La regla vive
en una sola función, `esPreparacion()`, porque la preguntan tres pantallas y
tres copias de la misma condición es lo que se desalinea cuando cambie.

**Planificar un día cerrado no lo abre.** Los turnos viven en su propia
pestaña y no tocan `Fechas Hábiles`, así que `/api/publico/fechas` sigue sin
ofrecer ese día. Estructuralmente no puede pasar —ese endpoint se arma desde
la ocupación y no mira los turnos— y además se comprobó a mano: con un
martes planificado, el sitio sigue ofreciendo solo el sábado y el domingo.
La pantalla lo dice igual, porque es la duda razonable al usarla.

**Preparación va en café desde el 2026-11-12** (lo pidió el cliente): el
punto 🟤, la palabra, la celda de `/turnos` y la planilla semanal. Antes iba
en amarillo, **el mismo del semáforo "casi lleno"**, y un día de montaje no
puede leerse como un día con poco cupo. Se probó rosado y el cliente lo
descartó en el acto: el rosado ya significa *"cotizado, sin confirmar"*.
`cafe` es un color con nombre propio en las dos paletas, como `morado`.

Dónde aparece un día de preparación, y cómo:

| | Qué muestra |
|---|---|
| `/turnos` | La celda en **café** (antes dorado), con **preparación** y cuánta gente hay asignada |
| Planilla semanal | La columna dice **preparación** en vez de "0 personas · 0 reservas", que se leería como un día flojo |
| Link personal | "día de preparación, no abre al público", para que quien lo lee sepa si va a atender o a montar |
| Calendario de la portada | **No aparece**, a propósito: ese día no recibe gente |

**Un día de preparación se paga como cualquier otro, y entra al informe**
(decidido el 2026-10-22). El informe no sabe —ni tiene por qué saber— si ese
día abría: suma los turnos del periodo y ya. Hay una prueba que lo fija, para
que a nadie se le ocurra filtrarlos después.

Y como el monto de un día de montaje suele ser **un acuerdo aparte**, se
resuelve con lo que ya existía: el **ajuste con su motivo** al pasar lista,
que suma o resta sobre la jornada. No hizo falta nada nuevo; lo que faltaba
era poder llegar.

**La convención la fijó el cliente el 2026-10-22: se deja la jornada como
está y la diferencia va en el ajuste**, no se edita la jornada. Los dos
caminos dan el mismo total, pero solo uno deja escrito el porqué: una
jornada editada no se distingue de un error de tipeo, y un ajuste con motivo
se explica solo cuando alguien revise ese pago un mes después. Va dicho en la
propia ventana del día, que es donde se aplica.

**Llegar era el problema**, y por un tiempo se resolvió con un enlace *"abre
el día"* dentro de la ventana de planificación. El 2026-10-23 dejó de hacer
falta: los montos y la propina se escriben en esa misma ventana, así que a
un día de preparación ya no hay que llegar por ningún lado — se planifica y
se cierra ahí. Ver "Una sola ventana para el día".

Dos detalles de implementación que vale la pena tener escritos:

- **El número del día va pegado arriba, y eso hay que pedirlo** (2026-10-23,
  lo reclamó el cliente mirando `/extras`). Las celdas de una fila se
  estiran todas a la más alta, y **el contenido de un `<button>` se centra
  en vertical por defecto** —es comportamiento propio del botón, no del CSS
  de la página—, así que el número quedaba a media altura y a distinta
  altura en cada celda según cuántas líneas trajera: el mes se veía
  desordenado sin que ninguna regla del CSS dijera nada raro. Con
  `flex-col` + `justify-start` el número queda siempre en la primera línea y
  lo demás se acumula debajo. Vale para los dos calendarios de celdas
  (`/turnos` y `/extras`).
- **`diasDelMes()` cuenta los días con una tabla y la regla de los
  bisiestos**, no pidiéndole el último día a un `Date`. Es la misma razón por
  la que todo este proyecto trata las fechas como texto: una fecha que pasa
  por `Date` se corre de día según el huso del servidor, y Vercel no está en
  Chile.
- **Siete columnas no caben en un teléfono**, así que el mes se desplaza de
  lado dentro de su caja, como las tablas del panel. Es preferible a achicar
  el texto hasta que "preparación" no se lea. De paso, **la barra de arriba
  ahora envuelve** (`flex-wrap`): con ocho páginas ya no cabía, y una barra
  que no cabe se lleva la página entera hacia el costado.

### Marcar quién llegó, desde el propio planificador (2026-10-22)

Lo pidió el cliente pensando en **la jefa de turno**: quien abre el día a las
once de la mañana no va a pasar lista con montos, va a mirar quién llegó. Por
eso cada persona asignada tiene ahí mismo un **— / Vino / No vino**, en la
misma ventana donde se elige y se agrega gente. Quien no llegó queda tachado,
y el pie dice cuántos vinieron.

**Desde el 2026-10-23 los montos están en esa misma ventana**, debajo. La
idea de separarlos —marcar presencia es de la mañana, cerrar las cuentas es
de la noche— era razonable y no sobrevivió al uso: obligaba a entrar dos
veces y a pasar por una pantalla que para un día de preparación ni siquiera
existe. Quien marca en la mañana deja los montos como están y listo; quien
cierra en la noche los llena. Ver "Una sola ventana para el día".

**La línea de cada persona son tres líneas fijas, ninguna que envuelve**
(2026-10-30, terminado el 2026-11-02). Cada cosa en su línea: **quién es**,
**si vino**, y **qué se hace con él** —*+ Ajuste*, *Ficha*, *Sacar*—. Antes
era una sola fila con `flex-wrap`, así que con un nombre corto —"Alexis"—
cabía todo junto y con uno largo se iba bajando lo que no alcanzaba: dos
personas seguidas se veían distintas sin que hubiera cambiado nada salvo el
largo del nombre, y lo que se aprieta sin querer es justamente lo que se
movió de lugar. **Ficha y Sacar además van agrupados**, para que bajen los
dos o no baje ninguno.

**El primer arreglo partió la línea de abajo y dejó la de arriba igual**, y
por eso el cliente volvió a reclamarlo el 2026-11-02 con una captura: *"no
puede ser que por la longitud del nombre y apellido depende si aparece al
lado derecho del nombre o abajo del nombre"*. Tenía razón, y es la misma
causa: mientras *Vino / No vino* compartiera fila con el nombre, el nombre
decidía dónde quedaban los dos botones que más se aprietan de esa ventana.
Ahora la asistencia **es su propia línea** y no un hueco al final de la del
nombre, así que no depende de nada.

Comprobado a 393 y a 1280, en los dos temas: las cuatro personas —"Alexis"
y "Cristopher Acevedo" incluidas— tienen los botones a la misma distancia
del nombre y en la misma posición, y ninguna pantalla se corre de lado.

**La lección, que vale para cualquier fila de estas:** `flex-wrap` no
ordena, solo deja caer lo que no cupo. Si dos cosas tienen que verse
siempre igual, van en filas distintas; si pueden acomodarse, van juntas.

**Desde el 2026-10-30 son dos botones grandes, no un desplegable.** Lo pidió
el cliente con el porqué: *"son personas rurales, que no han manejado muchos
de estos sistemas; necesitamos que para ellos sea muy fácil de entender"*. Un
`<select>` esconde las opciones hasta que alguien adivina que hay que
abrirlo, y lo que muestra mientras tanto es un guion, que no pide nada.

Lo que hay ahora, en `Asistencia.tsx` y usado también en las actividades
extras —dos pantallas que preguntan lo mismo tienen que preguntarlo igual—:

- **Los dos botones a la vista**, con la frase completa: *✓ Vino* / *✕ No
  vino*. Se lee qué hay que hacer antes de tocar nada.
- **El que se aprieta queda pintado**, verde o rojo, y la fila entera se
  tiñe: el estado se ve de lejos, sin leer.
- **Mientras nadie marque, la fila lo dice en ámbar** —*sin marcar*— porque
  es justo el estado que no suma nada y el que impide cerrar el día.
- **Unos 40px de alto**: un control de 30 se falla con el dedo, y fallar acá
  es marcar a la persona equivocada.
- **Apretar el que ya está marcado lo desmarca**, que es la única forma de
  volver a "no sé todavía" sin inventar un tercer botón.

En la misma pasada, y por el mismo criterio:

- **El botón de cerrar dice en pantalla por qué está apagado** —"falta
  marcar si una persona vino o no"—. El motivo vivía en el `title`, o sea en
  un globito que aparece al pasar el mouse: en un teléfono eso no existe, y
  lo que queda es un botón muerto sin explicación.
- **Sacar a alguien del día es un botón que dice "Sacar" y pregunta antes.**
  Era una ✕ de diez píxeles que borraba sin avisar: el único control de esa
  ventana que deshace algo, y el más fácil de apretar sin querer con el
  dedo. Lo mismo en las actividades extras.
- **Lo que se aprieta con el dedo mide para el dedo**: *Ficha*, *Sacar* y
  las flechas de los puestos pasaron de unos 20px a 36.

**Ojo con una trampa que esto abrió, y que costó cambiar una regla del
servidor.** `guardarEquipoDelDia()` heredaba los montos de la ficha **solo
mientras la asistencia estuviera sin marcar**; pasada la lista, lo que viniera
del navegador mandaba. Con la asistencia marcándose en el planificador, un
turno puede nacer ya en "vino" **y con los montos en cero**, porque la
pantalla de un encargado nunca recibe los sueldos de nadie. Esa persona habría
quedado congelada en **$0**, y el error habría aparecido el día de pagar.

La regla ahora es: **lo que venga manda, salvo que el turno no traiga ningún
monto.** Un turno con asistencia y sin montos no es un cero corregido a mano,
es uno al que todavía nadie le puso precio. Con la convención de que las
diferencias van en el ajuste, un cero deliberado en la jornada ya no existe.

**El botón "Agregar fecha" se puso acá y se sacó el mismo día** (2026-10-22),
y conviene que quede escrito para que a nadie le dé por reponerlo: **un día de
preparación no se agrega, se planifica.** Se aprieta el día —el que sea— y se
le asigna equipo; eso es todo, y no lo abre al público. *Agregar fecha* es
otra cosa: pone el día en el calendario **para recibir reservas**, así que
tenerlo en esta pantalla solo invitaba a usarlo para un montaje y abrirlo sin
querer. Abrir un día sigue siendo del calendario de la portada.

**Y desde el otro lado, el 2026-10-30, se abrió la puerta que faltaba**: el
*Agregar fecha* del calendario de la portada ofrece ahora un cuarto estado,
**Día de preparación**. Lo pidió el cliente con el caso exacto: *"se agrega
una fecha pública y al final dice en esa misma vista el encargado: ah, y
tengo que preparar una fecha"*.

**No contradice nada de lo anterior, porque no escribe una fila.** Elegirlo
cambia el botón a *Planificar el equipo* y abre la ventana del equipo de esa
fecha; `Fechas Hábiles` no se toca, así que el sitio sigue sin ofrecer ese
día. Comprobado de punta a punta: con el 11 de noviembre planificado desde
ahí, la planilla no tiene esa fila, `/turnos` lo muestra en dorado como
preparación y el calendario de la portada no lo muestra.

Lo que sí cambió es la pregunta del grupo de opciones, que decía **"quién
puede reservar"**: a eso la preparación contestaría "nadie", que no es lo que
dice. Ahora pregunta **qué día es**, y las cuatro respuestas caben.

**Solo se ofrece al agregar, no al editar un día que ya está en la hoja.**
Ese se vuelve de preparación cerrándolo y asignándole equipo, y poner acá un
atajo a eso sería explicar dos caminos para lo mismo.

**La jefa de turno es un puesto, no un rol.** Para marcar asistencia necesita
una cuenta de **encargado** en `/usuarios`; con su nombre, además, la bitácora
dice quién marcó qué.

### Las columnas de `Turnos` se leen por nombre, no por posición

Al revés de `Puestos` y `Trabajadores`. La diferencia no es gusto: esas dos
se reescriben enteras al guardar, así que la posición la fija el panel. A
`Turnos` se le agregan y se le borran filas de a una, **y le van a crecer
columnas en el lote 3** —asistencia, horas, ajustes—: con posiciones fijas,
agregar una obligaría a reescribir todas las filas ya guardadas. Es el mismo
criterio que usa `Reservas`.

Guardar el equipo de un día **borra las filas de esa fecha y escribe las
nuevas**, sin tocar los otros días: la pestaña entera son todos los fines de
semana del año, y un error guardando un sábado no puede llevarse por delante
el historial.

### El calendario se agrupa por semana (2026-10-30)

Lo pidió el cliente: *"me gustaría poner un poco más el enfoque a que juntes
los paneles semanalmente. No digo que dejas de marcar el mes, pero se piensa
mucho semanalmente en el local"*.

Las semanas ya estaban, pero marcadas **más suave que el mes** —una línea
gris sobre una grilla corrida— justamente al revés de cómo se usa. Ahora
**cada semana es una caja con su cabecera** y el mes es la línea que la
precede: sigue marcado, que es la referencia para ubicarse entre 90 días,
pero dejó de ser lo que agrupa.

En la cabecera de cada semana: el rango en palabras, **hasta tres avisos**
y el botón de mandar la planilla.

#### La línea de la semana avisa lo que se sale de lo normal (2026-11-05)

Decía *"13 personas · 2 públicos"*, y ese "2 públicos" contaba **días**
abiertos al público: el cliente lo leyó como reservas, y además ya se ve en
cada tarjeta. Pidió aprovechar la línea para *"subrayar ciertos casos
especiales"*. Ahora van **pastillas solo cuando aplican**, en orden de urgencia y **tres como máximo** (`lineaDeSemana()` en
`semana.ts`, con sus pruebas):

| Aviso | Ejemplo | Color |
|---|---|---|
| Día cerrado con gente reservada | *Sáb cerrado con 4 personas* | rojo |
| Lleno / casi lleno (semáforo rojo) | *Sáb lleno* · *Dom casi lleno* | rojo / ámbar |
| Grupo grande | *Dom: grupo de 30* · *3 grupos grandes · sáb y dom* | dorado |
| Falta equipo según las reglas de cada puesto | *Falta equipo el sáb* | ámbar |
| Ganados del CRM sin anotar | *150 del CRM el dom* | cielo |
| Presupuestos vigentes | *2 presupuestos · 43 posibles* | rosado |

- **Uno por tipo, nombrando los días**: *"Sáb y dom casi llenos"*, no dos
  pastillas que dicen lo mismo.
- **Sin conteo de personas ni reservas** (lo sacó el cliente el mismo día:
  *"se ve en los dos paneles… mejor usémoslo solo para los avisos
  importantes"*). Sin avisos, la línea es solo el rango de fechas, y eso ya
  dice que es una semana normal.
- **"Grupo grande" es desde 30 personas** y vive en `Config`
  (`grupo_grande`, editable en `/configuracion`), porque es dato del
  negocio. En cero no se avisa nunca.
- Cuántas personas hay que cobrar **no** va acá: ya está en cada tarjeta y
  no es algo que haya que hacer en la semana.

**La semana en curso va delineada en dorado y dice "esta semana".** Es la
que se mira al entrar.

**Y una semana que cruza de mes ya no se parte en dos.** Antes sí, a
propósito —mandaba el encabezado de mes—, y dejó de tener sentido cuando la
semana pasó a ser una caja: un sábado 31 y su domingo 1 son el mismo fin de
semana, el mismo turno y la misma planilla, así que verlos en dos cajas
distintas es justo lo contrario de lo que se pidió. El mes se anuncia antes
de la primera semana que lo estrena.

### La tarjeta se da vuelta

Cada día del calendario tiene **Equipo** al pie: la tarjeta gira en 3D y
muestra el resumen —cuánta gente, cuántos por puesto, cuántos faltan— con el
botón **Planificar equipo**. Dos detalles de implementación que arreglan
trampas conocidas:

- **Las dos caras van en la misma celda de una grilla**, no con
  `position:absolute`. Así el alto de la tarjeta es el de la cara más alta,
  sin fijarlo a mano — y una medida fija es justo lo que queda viejo cuando
  el contenido cambia. El pie va con `mt-auto` para que el aire sobrante
  quede en el medio y no colgando bajo los botones.
- **La cara de espaldas se apaga para todo el mundo**: `aria-hidden`,
  `pointer-events-none` y `tabIndex -1` en sus botones.
  `backface-visibility` esconde el dibujo pero **deja los enlaces
  alcanzables con el tabulador**, así que sin esto se podría tabular hacia
  botones invisibles.

**El número del pie pesa más que su propia palabra** (2026-11-01, lo pidió
el cliente). El botón *Equipo* traía al lado cuánta gente hay asignada, en
`text-hueso/60`, o sea **más apagado que el rótulo que lo acompaña** —que va
al 80—. Era al revés de lo que alguien mira: la palabra se lee una vez y el
número se mira cada vez. Ahora va en su propia cajita, en negrita y al color
completo, así que se distingue **por forma** y no solo por peso, que es lo
que pide la regla del panel. El botón sigue midiendo 36px.

**Un día salía más largo que los otros, y la causa era la cara que no se
veía** (2026-10-30, lo notó el cliente con una captura: *"el domingo está más
largo que los otros días, de hecho es el único día que pasa"*).

Medido antes de tocar nada: el frente del viernes y el del sábado medían
**178px** y el **dorso del domingo, 295** — nueve personas repartidas en
nueve puestos, **un renglón cada uno**. Como las dos caras comparten celda,
ese dorso estiraba la tarjeta entera, y el frente —que es lo que uno mira—
quedaba con un hueco bajo el borde.

**La lista vertical era el problema de fondo, y no tenía techo.** Lo dijo el
cliente al ver el primer arreglo —un recorte a cinco puestos con un "y 4
más"—: *"siempre va a haber más que seis puestos, siempre"*. Un recorte deja
el dato afuera justo cuando más puestos hay, que es cuando uno quiere mirar.
Entonces:

- **Todos los puestos, en una lista corrida separada por comas**, como lo
  escribiría una persona: *"4 × Garzón, Jefe de turno, 2 × Parrillero,
  Barman"*. **Uno no lleva número** —nueve "1 ×" seguidos son ruido, y sin
  número se lee "uno"— y el `×` es la misma convención que los menús del día.
  Con esto un sábado de 18 personas en los nueve puestos ocupa **cuatro
  renglones en vez de nueve**: el dorso pasó de 295px a 201.
- **"2 × Garzón" y no "dos garzones"**, porque los nombres de puesto los
  escribe el cliente y no hay forma de pluralizarlos bien sin inventar reglas
  del español: "asistente de bar" no se pluraliza como "garzón".
- **Un alto estándar** (`ALTO_ESTANDAR`, hoy `13rem`), que es lo otro que
  pidió: *"encontrar el tamaño estándar con el cual llegar a la tarjeta y
  poder rellenar siempre todos los puestos que se llenan"*. Con él **todas
  las tarjetas de la página miden lo mismo**, no solo las de una fila, y el
  sábado más cargado entra sin estirar nada.
- **Es `min-height` y no `height`, y esa es toda la diferencia** con la
  medida fija que este archivo venía evitando: un piso no recorta nada. Si
  algún día no alcanza —una pantalla angosta hace envolver más la lista— la
  tarjeta crece, y `h-full` deja pareja su fila igual.

**Se probó la salida obvia —que mande el frente, con el dorso `absolute`
encima— y se descartó**: la tarjeta quedaba a 178 y el dorso salía **cortado
a media línea**, sin nada que dijera que seguía. Arreglar una cara rompiendo
la otra no es arreglarlo.

El pie del frente dice ahora **"Ver reservas"** y no "Ver quiénes vienen":
con tres acciones, el texto largo se partía en dos líneas en una tarjeta de
cuatro columnas. La fecha del título lleva al mismo lugar.

**La línea de "$X por cobrar" se sacó** (2026-10-23, a pedido del cliente),
de la tarjeta del calendario **y del bloque de la página del día**. Era la
suma de las reservas que pagan en el local, y **en el local se paga otra
cosa**: una bebida más, un postre, lo que se consuma ese día. O sea que ese
número nunca iba a ser lo que hay que cobrar, y un total que no es el total
no sirve para cuadrar nada — solo para que alguien lo crea.

Lo que sí sirve, el monto de cada reserva, sigue en su fila de la tabla. Y
el cálculo tampoco se borró: `faltaCobrar()` y los campos `porCobrar` /
`sinMonto` de la ocupación siguen ahí con sus pruebas, por si algún día se
muestra de otra forma. Lo que se liberó es el espacio, para cuando aparezca
algo que de verdad ayude mirando el mes.

### El check de pago, que son pagos y no una casilla (2026-11-01)

Lo pidió el cliente pensando en quien hace la transferencia: *"un check de
pago… pero que también tendrá la posibilidad de decir yo pagué solo 100 de
esto"*.

**Lo que se guarda son los pagos, no un check.** Una casilla "pagado sí/no"
más un campo "monto pagado" son dos datos que pueden contradecirse —alguien
marca la casilla y deja el monto en cero, o al revés— y el panel tendría dos
verdades sobre la misma plata. El hecho que se guarda es **el pago**: cuánto,
cuándo y quién lo anotó. Que esté pagado del todo **se deduce de sumarlos**,
igual que "Vencido" se deduce de la fecha en los presupuestos.

Lo que eso gana, y que un check no da:

- **Un pago parcial no es un caso especial**, es un pago más chico. Pagar el
  resto después es otra fila y la suma cierra sola, sin un estado intermedio
  que alguien tenga que mantener.
- **Queda el rastro**, que es justo lo que alguien va a querer saber un mes
  después.
- **Una corrección se anota en negativo** en vez de borrar la fila, así que
  tampoco se pierde que hubo dos movimientos.

Vive en una pestaña propia, **`Pagos`** (ID · Fecha de pago · Trabajador ·
Periodo desde · Periodo hasta · Monto · Nota · Registrado por), por nombre de
columna como `Turnos` y `Cierres`. El código está en
`panel/src/lib/remuneraciones.ts` — **se llama así y no `pagos.ts` porque ese
nombre ya lo tiene el estado del pago de una reserva**, que es plata que
entra; ésta es plata que sale.

- **El pago se ancla al periodo por el que se pagó, no al día en que se
  transfirió.** Se paga el lunes la semana que terminó el domingo, así que la
  fecha de la transferencia cae fuera del periodo que está saldando.
- **Cuenta cuando cabe entero dentro del periodo que se mira**
  (`cuentaEnPeriodo()`). Pagar la semana del 9 aparece al mirar esa semana y
  al mirar noviembre entero, que es como se usa. **La contra a asumir:**
  mirar un rango de tres días metido dentro de esa semana **no** muestra ese
  pago, porque no es de esos tres días. Repartirlo a prorrata sería inventar
  —nadie pagó "un tercio del martes"—. **Se comprobó rompiéndolo**: contando
  por solape en vez de por contención, esa prueba falla.
- **Registrarlo es del permiso `pagar`: administrador y la cuenta de
  pagos.** El encargado ve el informe —se lo liberó el cliente como
  intertanto— pero leer cuánto se le debe a alguien y declarar que esa plata
  salió son dos cosas distintas. Hay una prueba que lo fija, y el encargado
  recibe **403 llamando la API directo**, no es que se le esconda el botón.
- **`pagar` es justamente lo único que distingue a `pagos` de
  `encargado`** — ver "El rol de pagos".

#### Deshacer un pago anotado por error (2026-11-04)

Lo pidió el cliente con el caso exacto: *"apreté el botón pago completo en un
trabajador, queda como pagado, pero necesito igual la posibilidad de rehacer
esta acción, porque si lo aprieto por no querer, tengo que tener la
posibilidad de volver y decir: no, esto no se pagó aún"*.

**`DELETE /api/informe` existía desde el 2026-11-01** —con su permiso `pagar`
y su línea de bitácora ya escritas— **y ninguna pantalla lo llamaba.** Es el
mismo caso que la mitad que lee el CRM, y la misma regla: **una ruta sin
pantalla no está hecha.** Lo que faltaba era el botón, no la lógica.

Y había algo que lo agravaba: con la parte pagada del todo, su tarjeta
**se quedaba sin un solo botón** — justo en el caso que lo dispara. Ahora,
mientras la persona tenga algún pago en el periodo, su tarjeta abierta
termina en **Ver el pago anotado** (o *Ver los N pagos anotados*), que abre
la lista con fecha, concepto, nota, quién lo anotó y su **Deshacer**.

**Va por persona y no por parte**, y eso importa: los pagos viejos vienen
**sin concepto** y `desglosePago()` los reparte entre sueldo y propina con
una regla suya. Filtrar acá por concepto sería reescribir esa regla en un
segundo lugar, y el día que cambie una de las dos diría otra cosa.

**Borra la fila; no anota un negativo**, y la diferencia es real:

| | Qué corresponde |
|---|---|
| **Se apretó sin querer** — ese pago nunca ocurrió | **Deshacer**, que borra la fila. No hubo movimiento que registrar, y dejar una fila y su contraria sería inventar dos. Que alguien lo deshizo queda en la bitácora |
| **Se pagó de más, o devolvieron plata** | Un **pago en negativo**, que el formulario ya acepta: ahí sí hubo dos movimientos y borrar uno escondería la mitad |

La ventana lo dice con palabras, porque es justo la distinción que alguien
tiene que hacer **antes** de apretar.

- **Deshacer solo con permiso `pagar`**, y lo comprueba la ruta: el encargado
  ve el informe pero no deshace pagos, igual que no los registra.
- Se saca de lo que hay en pantalla en vez de recargar el informe entero,
  igual que al registrarlo: lo único que cambió es esa fila.

Comprobado el circuito completo contra la planilla, que es el que el cliente
describió:

```
al llegar              SUELDO: sin pagar
✓ Pagado completo      SUELDO: ✓ pagado        · bitácora: "Registró un pago"
Deshacer               SUELDO: sin pagar       · bitácora: "Borró un pago"
```

y la pestaña `Pagos` quedó sin la fila.

**De paso, los ajustes de esa pantalla pasaron a llevar el signo adelante** —
`−$18.000` y no `$-18.000`—, que es la convención escrita del panel y la
única de sus tablas que no la cumplía.

#### La columna que faltaba: a transferir

**La propina se queda aparte del total de remuneración**, como siempre: esa
plata no sale del negocio, pasa por él, y juntarlas haría imposible
contestar "¿cuánto me costó el equipo?". Lo que se agregó es la suma que de
verdad se usa al transferir:

| | Qué es |
|---|---|
| **Total** | lo que cuesta esa persona al negocio — sin propina |
| **Propina** | lo que le tocó del reparto |
| **A transferir** | **Total + Propina** — la plata que sale en una transferencia |
| **Pagado** · **Falta** | lo registrado, y la resta |

Y el bloque del final pasó de un número a dos, porque son dos preguntas:
**Costo del periodo** (la del negocio, sin propina) y **A transferir** (la de
quien paga, con propina). Juntarlas obligaba a contestar mal una de las dos.

- **En el CSV las tres columnas van solo en la primera fila de cada
  persona.** El archivo es detalle día por día y el pago es por persona y
  periodo: repetido en cada fila, quien sume la columna cobraría cinco veces
  lo mismo. En blanco en las demás, la columna suma exactamente lo que hay
  que transferir.
- **Las actividades extras llevan las mismas columnas**, porque el punto era
  un solo pago semanal que las incluya. Su "a transferir" es su total y nada
  más: un colaborador no entra en el reparto de la propina.
- **El monto nace con lo que falta.** Lo normal es pagar todo, y entonces es
  apretar dos botones; bajarlo es lo que lo vuelve parcial, sin un modo
  aparte que haya que elegir. Si queda parcial, **la ventana lo dice antes de
  guardar**, que es cuando sirve saberlo.
- De paso esta pantalla tuvo su pasada de la regla PlayStation: **de 34
  textos bajo 13px a 2** —los dos que quedan son un `sr-only` y uno de un
  componente compartido— y **la columna del nombre queda fija** al correr la
  tabla, como en la planilla semanal y en la página del día.

### Pagar: sueldo y propina por separado, copiar datos y la boleta (2026-11-04)

Lo pidió el cliente pensando en quien hace las transferencias, con tres
ideas que van juntas:

1. *"Dos botones en cada línea de trabajador: copiar los datos de
   transferencia con el monto de propina, y con el monto de sueldo"*.
2. *"Legalmente tiene que ser un pago por propina y un pago por sueldos"*,
   así que registrar un pago tiene que poder decir **cuál** —el sueldo, la
   propina o una parte— de forma simple, estilo PlayStation.
3. *"Una casilla de mandó boleta"* para los que cobran por turno y las
   actividades extras, porque este mismo informe se exporta para alimentar
   **Chipax**, el sistema del resultado operacional.

#### Los pagos llevan concepto

La pestaña `Pagos` ganó una columna **`Concepto`** —*Sueldo*, *Propina* o
*Servicio*, este último para las actividades extras—. **Se agrega sola** la
primera vez que se registra un pago (`asegurarColumna()`), al final y sin
tocar ninguna fila.

- **Un pago viejo, sin concepto, sigue contando** (`desglosePago()`):
  primero cubre el sueldo y lo que sobra va a la propina. El total no
  cambia, y no hay que migrar nada.
- **Un concepto inventado se descarta en el servidor**, igual que un tipo de
  cuenta: llegaría hasta la planilla de Chipax.
- *"Los dos"* registra **dos filas**, una por concepto, no una por el total:
  son dos pagos.

#### La línea de cada persona: cerrada se copia, abierta se paga

**El primer corte puso los pagos en una sección aparte, debajo de las
tablas, y el cliente lo pidió al revés el mismo día**: *"en esta línea
acotada ya están los dos botones… y al apretar la línea del trabajador se
abre y ahí das las opciones"*. Y que funcione perfecto en el celular, que es
donde se va a usar: *"más PlayStation que en cualquier otro lado"*.

Por eso **el informe dejó de ser una tabla**. Once columnas no caben en un
teléfono, y botones de 44px dentro de una celda tampoco. Cada persona es una
línea-tarjeta (`LineaPersona`), como las fichas de `/equipo`, y **se abre una
a la vez**:

| | Qué muestra |
|---|---|
| **Cerrada** | nombre, modalidad y días, lo que hay que transferirle con su estado, y **un botón por parte**: *📋 Sueldo $X* y *📋 Propina $Y* (o *Servicio*). Una parte ya pagada se queda como pastilla verde *✓ Propina*, para que siempre se vean las dos |
| **Abierta** | el detalle (jornadas, horas extra, ajustes, total, propina), el botón de **boleta** cuando aplica, y cada parte con su estado y **Registrar pago de sueldo / propina** |

- **Celular y escritorio son distintos a propósito.** En el celular la línea
  cerrada son dos filas —quién y cuánto arriba, los botones de copiar abajo a
  todo el ancho, para el dedo—. En una pantalla ancha es **una sola fila**,
  con los botones entre el nombre y el monto con su ancho natural: estirados
  a lo largo de 1.200px serían barras, no botones. Abierta, en escritorio el
  sueldo y la propina van lado a lado.
- **Los botones de copiar no van dentro del botón que abre la línea**: un
  botón dentro de otro no es HTML válido y el toque se iría a los dos.
- **Quien no tiene la cuenta completa** muestra *Falta su cuenta para
  transferir* en vez de los botones de copiar.
- **El encargado ve las líneas sin botones**: ve el informe, pero copiar
  cuentas y registrar pagos es del permiso `pagar`.
- **Registrar pago** abre una ventana de dos preguntas con botones grandes:
  **¿Qué le pagaste?** (sueldo, propina, o *Los dos*) y **¿Cuánto?** (*Todo*
  o *Una parte*, que abre el campo del monto).
- **Abre en la semana pasada**, que es la que se paga y la misma con que
  abre el link personal.

#### Copiar desde adentro del bloque

**El cliente no vio los botones de copiar de la línea cerrada como lo que
eran**, y pidió el botón **dentro** de cada bloque abierto: *"dentro de la
sección sueldo, tanto como en la sección propina, copiar datos de
transferencia"*. Ahora cada bloque, abierto, tiene los dos pasos de pagar en
el orden en que se hacen: **📋 Copiar datos de transferencia** (delineado) y
**Registrar pago de sueldo / propina** (relleno, porque es lo que cierra).
Los botones de la línea cerrada se quedaron: son el atajo del lunes.

**Y registrar son dos botones, completo o parcial** (lo pidió el cliente
para acortar el trabajo): **✓ Pagado completo · $X** anota lo que falta de
esa parte **de un toque, sin ventana**, y **Pago parcial** abre la ventana
con el campo del monto ya listo. Lo normal es pagar todo, así que lo normal
es un toque.

- Mientras guarda, el botón dice *Guardando…* y se apaga: dos toques
  seguidos no pueden anotar dos pagos.
- Si falta la boleta no lo frena —puede llegar después—, pero el aviso lo
  dice en ámbar: *"Sueldo de Ana pagado · falta marcar su boleta"*.
- Con todo pagado, la línea cerrada sigue mostrando **✓ Sueldo ✓ Propina**
  en verde: que la fila desapareciera se leía como que algo se perdió.

#### La transferencia masiva

Una tarjeta arriba de las líneas, **solo para quien paga**, con una fila por
concepto —**Sueldos** y **Propinas**, porque son dos pagos—: cuántas personas
y cuánto falta, quién queda fuera por no tener cuenta, y dos botones:

1. **⬇ Planilla** — la planilla para subir al banco.
2. **✓ Todos pagados** — lo pidió el cliente: *"todos los sueldos de esta
   semana pagados, porque se hizo a través de una transferencia masiva… y
   guardar"*. Abre una confirmación con **la lista de personas y montos y el
   total**, y la nota "Transferencia masiva" ya puesta. Guardar anota **un
   pago por persona**, cada uno con su concepto, en **una sola escritura**
   (`anotarPagosEquipo()`; `POST /api/informe` acepta `{ pagos: [...] }`).

- **Los dos botones de una fila salen de la misma lista** (`pendientesDe()`):
  lo que se marca pagado es exactamente lo que salió en la planilla. Si
  cada uno armara su lista, el día que una cambie se marcaría pagado a
  alguien que nunca estuvo en la transferencia.
- **Quien no tiene cuenta no se marca**: tampoco estaba en la planilla, y la
  confirmación lo dice.
- **Si algún pago del lote viene mal, no se anota ninguno**: un lote a medias
  dejaría a la mitad del equipo pagado sin que se note cuál.
- **Cada pago lleva su propio id** aunque se anoten en el mismo milisegundo:
  con ids repetidos, borrar uno por error se llevaría a los demás.

#### Las planillas para la transferencia masiva

También lo pidió el cliente, para cuando tengan un banco con transferencia
masiva: una planilla de **sueldos** y una de **propinas** —el *⬇ Planilla*
de cada fila de la tarjeta—, una por concepto porque son dos pagos. Solo
para quien paga.

- **Una fila por persona con algo pendiente**, con **lo que falta**: lo ya
  pagado no se vuelve a transferir.
- **Los sueldos llevan también las actividades extras** (su servicio).
- **Quien no tiene la cuenta completa queda fuera y el aviso lo nombra**,
  en ámbar: una fila a medias suele hacer rechazar el archivo entero.
- **Las columnas salen del mismo `ORDEN_TRANSFERENCIA` que el botón de
  copiar** (`filaTransferencia()`): el orden y los rótulos del formulario
  del banco (ver *Los datos, como los pide el banco*).

El aviso flotante ganó un segundo tono para esto: **ámbar con "!"** cuando
no pasó lo esperado —no se descargó nada, quedó alguien fuera—. Un ✓ verde
sobre "nadie con cuenta completa" se leía como que había salido bien.

#### Sueldo en celeste, propina en dorado (2026-11-05)

Lo pidió el cliente: *"distinguir siguiendo la regla PlayStation un poco más
sueldos y propinas… con un fondo decente, de distintos colores… sin ser muy
gritón"*. Son dos pagos y se veían iguales salvo por la palabra.

- **Sueldo —y el servicio de una actividad extra— en cielo; propina en
  dorado**, como tinte suave (fondo al 7% y borde), con un punto de su
  color junto al nombre. Vive en `TINTE` / `tinteDe()` de
  `InformeEquipo.tsx`, en un solo lugar para las tres partes donde
  aparece: las filas de la transferencia masiva, los botones de copiar de
  la línea cerrada y los dos bloques de la línea abierta.
- **El verde y el ámbar del estado no cambiaron**: siguen diciendo si está
  pagado o no, en su pastilla. El tinte dice *qué* es; la pastilla, *cómo
  va*. Por eso el bloque ya no se pinta verde al quedar pagado.
- Dentro de un bloque, *Copiar datos de transferencia* va con fondo blanco
  (`bg-panel`) para despegarse del tinte.

#### Lo que suma y lo que no, dicho en la línea (2026-11-12)

Lo pidió el cliente mirando a alguien con *"3 días · 2 sin marcar"*: se leía
como 3 días de los cuales 2 sin marcar, y en realidad eran **3 que vino y 2
aparte que no suman**. El cálculo ya estaba bien —`informeDelPeriodo()`
cuenta solo la asistencia marcada—; lo que fallaba era decirlo.

- **Cerrada**, la línea dice *Por turno · 3 días que vino · 1 no vino*, y
  si hay días sin marcar, un botón aparte: **⚠ 2 sin marcar: no suman ·
  Marcar →**, que lleva a `/turnos?dia=<el primero>` (en una actividad
  extra, *sin confirmar* y `/extras`). Va fuera del botón que abre la línea:
  un enlace dentro de un botón no es HTML válido.
- **`/turnos` y `/extras` aceptan `?dia=AAAA-MM-DD`**: abren ese mes y la
  ventana de ese día, recién cuando llegan sus datos.
- **Abierta, es un recibo**: **✓ Suma: N días que vino** con jornadas, horas
  extra, ajustes, el **Sueldo** y la **Propina (aparte)**, y una línea que
  dice qué es lo que se paga (la propina en otra transferencia; un
  contratado, solo horas extra y ajustes). Al lado, **○ Todavía no suma**
  con un *Marcar el sáb 7 nov →* por día, y **✕ No se paga** con los días
  que no vino. Antes era una grilla de tres columnas con los valores lejos
  de su nombre.
- **Cada parte avisa bajo su monto** si hay días sin marcar: *"Sin los 2
  días sin marcar: si vino, después se le debe más"*.
- Los días salen de `diasQueNoSuman()` en `equipo.ts` (con pruebas), la
  misma para turnos y actividades extras; la fecha corta, de `enCorto()`.
- **El anillo azul del foco ya no se monta sobre los botones de copiar**:
  va adentro del botón de la línea y solo con teclado (`focus-visible`).

#### Filtrar: *Por pagar* y buscar por nombre (2026-11-05)

Lo pidió el cliente: *"un botón por pagar, justo arriba de la lista… y el
mismo campo de búsqueda de nombre"*. Arriba de las líneas hay dos botones
—**Todos** y **Por pagar**, cada uno con cuántas personas cuenta— y un
buscador.

- **Por pagar es quien tiene `falta` mayor que cero** en el periodo
  elegido, o sea lo mismo que dice su pastilla: el filtro y la línea no
  pueden contradecirse. A quien se le pagó todo, desaparece.
- **El buscador es el mismo criterio que `BuscarPersona`**: sin tildes ni
  mayúsculas, "perez" encuentra a José Pérez.
- **Filtra las dos listas a la vez**, equipo y actividades extras. Los
  totales de debajo de cada lista **siguen siendo los del periodo entero**:
  el filtro es para encontrar a alguien, no cambia cuánto se debe.
- Si no queda nadie, lo dice: *"✓ A nadie le falta pago en este periodo"*
  o *"Nadie calza con…"*, en vez de una pantalla en blanco.

#### Tres descargas: solo sueldos, solo propinas, completa (2026-11-12)

Lo pidió el cliente, sobre todo para quien paga: el botón *Descargar
planilla* pasó a ser tres —**Solo sueldos** (celeste), **Solo propinas**
(dorado) y **Completa**—, con el mismo tinte que el resto del informe. Son
el detalle día por día; las planillas del banco de la transferencia masiva
siguen aparte.

- **Solo sueldos**: el equipo y las actividades extras, sin la columna de
  propina, con *Sueldo del periodo · Pagado · Falta · Boleta* y los datos de
  la transferencia.
- **Solo propinas**: solo los turnos con propina —un jinete no entra en el
  reparto—, sin jornada ni ajustes, con *Propina del día · Propina del
  periodo · Pagado · Falta* y los datos de la transferencia.
- **Completa**: la de siempre, las dos cosas juntas.
- En las tres, **el pago va solo en la primera fila de cada persona**, por
  lo mismo de siempre: la columna suma exactamente lo que hay que pagar.
  Lo pagado de cada parte sale de `desglosePago()`, la misma cuenta de la
  pantalla. Sin filas, avisa en vez de bajar un archivo vacío.

#### Los datos, como los pide el banco (2026-11-21)

Lo pidió el cliente con una captura del formulario de *nuevo destinatario*
que usa el encargado de pagos: *"en las descargas de las planillas de pago
y en los botones cuando se copian los datos para la transferencia… que los
recibe en este formato, en este orden"*. Hasta ese día el orden estaba sin
confirmar —titular, RUT, banco, tipo, número, **monto, correo**, glosa—,
copiado como una fila separada por tabs y con rótulos propios.

| Formulario del banco | Sale como |
|---|---|
| Nombre y apellido | el titular de la cuenta, o la persona si está en blanco (`titularDe()`) |
| RUT | **con puntos y guion**, `12.345.678-9` (`rutConPuntos()`) |
| Banco | tal cual |
| Tipo de cuenta | tal cual |
| Número de cuenta | **solo dígitos**, con sus ceros de adelante (`numeroDeCuenta()`) |
| E-mail (opcional) | el correo para el comprobante |

Después van **Monto** (pelado, `60000`) y **Glosa**, que el banco pide en el
paso de transferir. Todo vive en `ORDEN_TRANSFERENCIA`,
`NOMBRE_COLUMNA_TRANSFERENCIA` y `filaTransferencia()` de
`remuneraciones.ts`, **que formatea el RUT y el número en un solo lugar**.

- **Copiar, en dos botones** (2026-11-24, lo pidió el cliente: *"simplemente
  copias el valor total a transferir a través de cada opción, propinas y
  sueldos. Y luego agregar un botón, copiar los datos bancarios… cuando se
  tiene que ingresar una nueva cuenta en Mercado Pago, donde es la plataforma
  que se está usando para las transferencias"*):
  - **📋 Sueldo $X** y **📋 Propina $X** copian **solo el monto que falta,
    con dígitos** (`montoParaPegar()`: `147000`), que es lo que acepta el
    campo del monto. En la tarjeta abierta, el mismo botón dice *Copiar el
    monto*.
  - **🏦 Datos bancarios**, al final de la misma fila, copia la cuenta para
    el formulario de *nueva cuenta* de Mercado Pago (el del pantallazo):
    **cada dato con el nombre de su campo**, en su orden, y solo esos seis
    (`textoDatosBancarios()`): *Nombre y apellido: Luis Contreras*, *RUT:
    15.234.567-8*… **El formulario tiene un botón ✨ que lee lo copiado y
    rellena cada campo**, y con líneas sueltas no sabía cuál era cuál. Sin
    correo, no va su línea (es opcional). Los valores son las seis primeras
    celdas de `filaTransferencia()`: copiar y descargar dicen lo mismo. Va al
    final porque la cuenta se agrega una vez y se paga muchas.
  - **La glosa ya no se copia**: va en la planilla para la transferencia
    masiva.
  - **El aviso de arriba del Informe cambió de clave** (`informe-copiar-monto`)
    para que lo vea de nuevo quien lo había cerrado: lo que hacen los botones
    cambió.
  - **La historia, por si vuelve la duda**: el 2026-11-21 nació como un solo
    botón con los nombres de los campos, el monto y la glosa; ese mismo día
    el cliente pidió solo los valores, uno por línea (*"solo copias Luis
    Contreras… el pagador copia los datos, abre… el banco y copia los datos
    nomás"*), pensando en pegar campo por campo. Con el ✨ eso no rellenaba
    el formulario, y el 2026-11-24 se partió en dos botones. Antes, una fila
    con tabs suponía que un formulario web pasa de campo con cada tab al
    pegar, y no lo hace: todo caía en el primer campo.
- **La planilla para la transferencia masiva** lleva esas ocho columnas,
  con esos nombres y en ese orden.
- **Las planillas del informe** (*Solo sueldos*, *Solo propinas*,
  *Completa*) llevan los seis datos del banco con los mismos rótulos y el
  mismo formato, y después la *Nota de pago*.
- **Lo que se guarda no cambió**: el RUT sigue sin puntos en la planilla
  (`rutLimpio()`), que es lo que sirve para comparar; los puntos se ponen
  al copiar y al descargar.
- **La glosa es corta y sin símbolos**: *"Sueldo 26/10 al 01/11"*. La
  primera versión decía *"26 de octubre – 1 de noviembre"*, y los bancos
  cortan la glosa a unos 30 caracteres y varios rechazan el guion largo y
  las tildes.
- **Ojo con Excel**: al abrir el CSV, un número de cuenta que empieza con
  cero pierde los ceros de adelante en la celda. El archivo los trae; es
  Excel el que los saca al mostrarlo como número.

#### La boleta

Una pestaña nueva, **`Boletas`** (Trabajador · Periodo desde · Periodo hasta
· Registrado por · Cuándo · Nota): **una fila por persona y periodo con la
boleta recibida**. Desmarcar borra la fila; si no está, no llegó. Es el
mismo criterio que los cierres: se guarda el hecho, la ausencia se deduce.

| | ¿Pide boleta? |
|---|---|
| Por turno | **sí** — por su sueldo de la semana |
| Actividad extra | **sí** — por su servicio |
| Contratado | **no** — va por la liquidación. Sus horas extra y ajustes quedaron para después: el cliente lo pidió así (*"no te quiero complicar la vida completa"*) |
| Propina | **nunca** |

- **Es una boleta por la semana**, no una por día: *"cuando mandó las
  boletas por los 4 días de la semana, se puede dar un check"*. La regla
  vive en `pideBoleta()`. **Desde el 2026-11-20 también puede ser por mes**,
  y cada línea dice cuánto boletear en bruto y en neto: ver *La boleta:
  cuánto boletear*, más arriba.
- **Avisa, no bloquea.** Registrar el sueldo sin boleta marcada muestra un
  aviso ámbar y se puede guardar igual: la boleta puede llegar después de la
  transferencia, y trabar el registro obligaría a anotar el pago en otro
  lado mientras tanto.
- **Marcarla es del permiso `pagar`**, por `/api/informe/boleta`, y queda en
  la bitácora.
- **En el CSV**, columna **Boleta**: *Sí*, en blanco si no llegó (lo pidió
  así el cliente) y *No aplica* para un contratado. Van además **Pagado
  sueldo o servicio** y **Pagado propina**, en la primera fila de cada
  persona como las demás columnas del pago.

### Lo que va a costar el equipo de un día, en la tarjeta (2026-11-01)

Lo pidió el cliente: en el espacio libre de arriba a la derecha del dorso,
al lado de cuánta gente trabaja, **cuánto suman las remuneraciones del
equipo planificado hasta ahí**. Ocupa el aire que ya estaba ahí, así que no
alarga la tarjeta.

**No abre ningún dato nuevo**: son los montos que viajan congelados dentro
de cada turno, los mismos que el encargado ya escribe y ya ve en la página
del día. Los sueldos de la **ficha** siguen sin bajar a su navegador.

**La trampa que hubo que resolver, y que vale como regla:** `pagoDe()`
devuelve **cero mientras nadie marque si la persona vino**, así que un
sábado recién planificado habría mostrado **$0** justo cuando uno decide
cuánta gente poner — y un cero no se lee como "falta marcar", se lee como
"no cuesta nada".

Por eso existe `costoPlanificado()`, que **cuenta a todos salvo los que ya
dijeron que no vinieron**:

- **Antes de pasar lista** es el costo del plan, que es la pregunta.
- **Después**, los que no llegaron se caen solos y **converge exactamente a
  `costoDelDia()`**. Hay una prueba que lo fija.

Un solo número que no hay que aprender a interpretar según el día que sea.
Un contratado sigue sin sumar jornada, y sus horas extra sí: son del día.

### La palabra bajo el punto: público, privado, cerrado, preparación (2026-10-23)

**En los tres calendarios, el estado de un día se lee bajo su punto de
color**, en letra chica: *público*, *privado*, *exclusivo*, *cerrado*,
*preparación* o *sin cupo*. Antes era una línea más, debajo del contenido —"PRIVADO · no
está en el sitio"—, y ahí está el problema que lo cambió: **una línea de más
cambia el alto de la tarjeta**, así que los días de una misma semana dejaban
de medir lo mismo según su estado. Bajo el punto, en cambio, el aire ya
estaba: la palabra no mueve nada.

Lo pidió el cliente **como regla general** —"en el calendario, en donde sea:
calendario, turnos, o actividades extras"—, y por eso vive en un solo
componente, `PuntoDia`, que dibuja el punto y su palabra. Un día se lee
igual en cualquier pantalla, y agregar un estado es tocar un archivo.

Dos cosas que no cambiaron, y conviene que se note:

- **Un día de preparación sigue sin aparecer en el calendario de la
  portada.** Esa pantalla es la comercial; la palabra solo se lee donde el
  día ya aparecía.
- **El aviso de un día cerrado CON gente ya reservada sigue siendo una
  línea.** No es un estado, es algo que hay que hacer —avisarle a esa
  gente—, así que no se puede esconder en una palabra de nueve píxeles.

### Baja a alguien desmarcando "activo", no quitándolo

Quitarlo de la lista no borra sus turnos pasados —esos son el registro de
quién trabajó qué día— pero los deja con un nombre que ya no está, y
`sinFicha()` lo reclama en amarillo. Es el mismo mecanismo que `desconocidos()`
usa para los menús, y por el mismo motivo: sin alias ni equivalencias, lo
único que mantiene alineadas dos listas es que alguien se entere cuando dejan
de estarlo.

**Desde el 2026-10-22 eso lo decide el panel, no un consejo al pie.** Lo
notó el cliente y tenía razón: la tabla ofrecía **Quitar** en cada fila, con
el mismo peso visual que todo lo demás, y la advertencia de no usarlo vivía
en letra chica debajo de la tabla. Un botón que no hay que apretar casi nunca
no puede estar igual de a mano que el que sí, y menos confiando en que
alguien lea el párrafo de abajo un sábado a las once de la noche.

Ahora el botón de la derecha depende de si esa persona tiene turnos
guardados (desde el 2026-10-30 vive en la línea, abierta o cerrada — ver
"La línea del trabajador"):

| | Qué ofrece |
|---|---|
| Sin ningún turno | **Quitar** — la fila escrita por error, que no tiene historia que proteger |
| Con turnos, activa | **Desactivar** — la saca del planificador y le cierra su link, conservando sus turnos |
| Con turnos, inactiva | **Activar** — vuelve al planificador y su link abre de nuevo |

El costo a asumir: **ya no se puede borrar de un clic la ficha de alguien que
sí trabajó.** Es justamente lo que no queremos que se pueda hacer sin
pensarlo; si de verdad hay que sacarla, se edita la planilla a mano, que es
un acto deliberado.

De paso, el otro botón de esa misma fila pasó a decir **"Quitar link"**: dos
"Quitar" con significados distintos a dos columnas de distancia eran una
confusión esperando a pasar.

### Una tarjeta por persona, no una tabla (2026-10-23)

Lo reclamó el cliente con una captura y tenía razón: con los datos
repartidos en tres líneas —quién es, cuánto gana, dónde se le paga—, las
líneas de uno y las del siguiente se tocaban y no se veía dónde terminaba
cada ficha.

**Fue tabla mientras cada trabajador era una fila**, y dejó de serlo cuando
dejó de serlo. Además esto no es una tabla de datos para comparar entre
filas: es **un formulario por ficha**, y una tarjeta con su borde es lo que
corresponde. Cada campo lleva su rótulo encima, pegado al campo, porque con
tarjetas una fila de encabezados allá arriba obligaría a contar columnas
para saber qué es cada caja.

Dentro de cada tarjeta, tres bloques separados por una línea: **quién es**
(con sus acciones de link a la derecha), **Pago** y **Transferencia**. Una
ficha desactivada se ve apagada, sin tener que leer la casilla.

**Lo mismo en `/extras`** para los colaboradores, por lo mismo y para que
las dos pantallas se parezcan: quien aprende una sabe usar la otra.

**Y el guardado va dentro de la ficha** (2026-10-23). Lo pidió el cliente:
se corrige el teléfono de alguien arriba y el botón quedaba al final de la
página, con todas las demás fichas en medio. Un guardado al que hay que irlo
a buscar es un guardado que se olvida — y se olvida con algo escrito a
medias. Apenas hay un cambio, cada tarjeta muestra **Guardar cambios** en su
esquina, y de paso ese botón reemplazó al aviso en gris que decía *"Guarda
para administrar el link"*: dice lo mismo y además lo hace.

Aparece **en todas las fichas, no solo en la que se editó**, porque guardar
manda las dos listas completas en una sola petición: no es el guardado de
esa persona, es el de la pantalla, y tenerlo a mano donde sea que estés
editando es justamente el punto. Los botones de abajo y de arriba siguen
donde estaban.

### La ficha se abre con un `+`, y los puestos viven en una ventana (2026-10-29)

Lo pidió el cliente mirando `/equipo`: *"que los trabajadores no se vean al
tiro todos los datos, sino que yo los pueda abrir con un más"*, y *"los
puestos, ponlos separados… para que la página no sea una lista gigante
larga"*.

Tenía razón, y la causa es acumulativa: cada ficha había ido creciendo
—quién es, cuánto gana, dónde se le transfiere— y debajo venía la tabla de
puestos. Con diez personas, `/equipo` eran varias pantallas y **había que
recorrerla entera para llegar a cualquier cosa**.

- **Cerrada, una ficha es una línea**: nombre, puesto, teléfono, y en ámbar
  un **falta su cuenta** si no se le puede transferir todavía. Ese aviso va
  justamente con la ficha cerrada, que es donde se mira la lista antes de
  pagar; adentro ya lo dice `DatosBancarios`.
- **Se abre una a la vez.** Se edita una ficha, no se comparan dos, y dejar
  varias abiertas devolvería la página larga de la que estábamos saliendo.
- **La que se acaba de agregar se abre sola**: agregar a alguien y que
  aparezca una línea vacía que además hay que apretar sería pedir dos pasos
  para uno.
- **El resumen es un `<button>` y no un `<summary>`.** En el sitio público
  la regla es `<details>` sin JavaScript, pero acá ya estamos en React y la
  ficha nueva tiene que poder abrirse sola; con `<details>` eso se controla
  igual desde el estado, así que el elemento no aportaba nada que no
  costara explicar.
- **Los puestos se abren con un botón** —*Administrar puestos*— y viven en
  una ventana. Al lado queda su resumen (cuántos son y los primeros
  nombres), que es lo único que se mira de pasada.

**Y ahí se pueden ordenar, con flechas** (lo pidió el cliente en la misma
pasada). No es cosmético: **el orden de esa lista es el orden en que el
planificador dibuja los puestos**, así que acomodarlos al orden en que se
arma un turno ahorra buscar en cada tarjeta. Antes el único modo era
reescribir los nombres de arriba abajo o editar la planilla a mano.

**Son flechas y no arrastrar**, también a propósito: arrastrar necesita o la
API de *drag and drop* del navegador —que en un teléfono no funciona— o una
librería, y este proyecto no agrega una dependencia por una comodidad. Una
flecha se aprieta con el dedo y además se puede usar con el teclado.

### Dos frases, un link, y el link personal con el peso que tiene (2026-11-01)

Lo pidió el cliente mirando `/equipo`: *"los textos de ayuda al inicio son
muy largos… en vez de empaquetar todo en frases, solo decir equipo, aquí
puedes agregar, editar, trabajadores, punto"*, y *"volviendo al crear el
link personal, este tiene que ser bien a la vista, bien PlayStation… tal
como desactivar, con la misma importancia"*.

Las dos cosas son la misma causa: **lo que explica ocupaba el lugar de lo
que se hace.**

Arriba había tres párrafos —qué se hace acá, qué es el link personal, y a
qué pantalla ir para los días cerrados— o sea media pantalla de teléfono
antes de ver a la primera persona. Y el link personal, que es lo que de
verdad se viene a hacer al abrir una ficha, eran **tres textos en gris** al
costado de los campos, del tamaño de un rótulo y sin nada que dijera que se
aprietan: exactamente lo que la regla del panel prohíbe.

- **Arriba quedan dos frases y un botón**: *"Acá puedes agregar y editar
  trabajadores"*, *"Dentro de cada trabajador puedes copiar su link
  personal"*, y **Ver el mes completo** como botón, sin el párrafo que
  explicaba los días de preparación — eso vive en la ayuda de `/turnos`.
- **El link personal es un bloque propio dentro de la ficha**, como Pago y
  Transferencia, con su **botón relleno**: *Crear link personal* la primera
  vez, *Copiar link personal* después, y al lado *Renovar* y *Quitar link*.
- **Al lado del rótulo hay un `?`** que dice **qué ve la persona al
  abrirlo** — que es la pregunta que uno se hace justo antes de mandarlo por
  WhatsApp. Ahí se fue el párrafo que estaba arriba de la lista. Es la única
  ayuda del panel que no es de una pantalla sino de un botón.
- **Con cambios sin guardar el bloque lo dice**, en vez de desaparecer: esos
  botones reescriben la pestaña entera desde la planilla, así que con
  ediciones en pantalla se perderían.

Vale notar que el relleno dorado sigue siendo **uno por vista**: solo hay
una ficha abierta a la vez, y mientras hay cambios sin guardar el botón del
link no está — el relleno es el de *Guardar cambios*.

### La línea del trabajador: se aprieta y se abre; al lado, desactivar (2026-10-30)

Lo pidió el cliente mirando `/equipo`: *"en vez de ofrecer al costado
derecho nuevamente la opción abrir, debería dar la opción activar y
desactivar… si aprietas la línea completa menos en el botón desactivar, abre
todas las opciones"*.

Tenía razón en lo redundante: la línea entera ya era el botón que abría la
ficha, y a la derecha decía *abrir* — una segunda forma de hacer lo mismo
ocupando el único lugar donde cabe una acción de verdad.

- **La línea abre; el botón de la derecha da de baja**, abierta o cerrada.
  Qué ofrece depende de la historia de esa persona: **Quitar** si no tiene
  ningún turno guardado, **Desactivar** si tiene, **Activar** si está dada de
  baja. Los tres **preguntan antes**, porque los tres cambian algo que la
  pantalla no deshace sola.
- **Esas tres acciones se aplican en el acto**, sin pasar por *Guardar*. No
  es solo coherencia con la regla de "lo que declara algo se aprieta": al
  desactivar, la línea **desaparece de la lista** —los inactivos van
  escondidos— y con ella el botón que la habría guardado.
- Van por `PATCH` y `DELETE` de `/api/equipo/trabajador`, que tocan **una
  fila**: quien aprieta ahí no tiene por qué mandar, ni pisar, lo que alguien
  escribió en otra ficha. El `PATCH` pasó a ser **parcial de verdad** —lo que
  no viene en el cuerpo se conserva—, porque antes escribía siempre el
  teléfono y el puesto, y una llamada que solo quisiera desactivar se los
  habría borrado.
- **La regla de "no se quita a quien ya trabajó" se comprueba en el
  servidor**, no solo en la pantalla: el `DELETE` cuenta sus turnos y
  responde 409 con el motivo. Una llamada directa a la API tiene que obedecer
  la misma regla que un clic.
- **Una casilla arriba, "Ver desactivados (N)"**, escondidos por defecto. Dar
  de baja no borra la ficha, así que esta lista solo crece y el equipo de hoy
  termina mezclado con el de hace dos años. El número está para que nadie los
  dé por perdidos.
- **La casilla "Activo" de adentro se sacó**: con el botón en la línea eran
  dos controles para lo mismo, a dos centímetros y con distinto peso.
- **El filtro se aplica dentro del `map`, no antes**, y eso importa: `i` es
  la posición real en la lista que se guarda, y todo lo que edita una ficha
  la usa. Con un `filter` previo, esconder a un inactivo le cambiaría el
  índice a los de abajo y editar a alguien escribiría sobre otro.

**Y el guardado de la ficha dice qué cambió.** El cliente lo pidió con el
caso exacto: *"si se cambia algo en estos campos y es el número de teléfono
sin querer, por lo menos tener el control sobre: hey, cambiaste algo"*. Un
botón que solo dice "Guardar" no distingue entre corregir un puesto a
propósito y haber tecleado encima de un teléfono sin darse cuenta. Ahora la
tarjeta dice **"Cambiaste teléfono, puesto."** al lado del botón, comparando
contra la lista tal como vino de la planilla — no contra el dibujado
anterior: lo que importa es qué quedará distinto de lo guardado.

### Una pestaña que se reescribe entera tiene que borrar lo que sobra (2026-10-30)

**Quitar a alguien de una lista dejaba al último duplicado en la planilla**, y
nadie lo había visto porque en pantalla se veía perfecto.

`values.update` de la API de Sheets escribe las filas que uno le pasa y
**deja intactas las de más abajo**. `escribirBloque()` escribía cuatro filas
sobre cinco y la quinta se quedaba donde estaba. El propio comentario de esa
función ya advertía *"no sirve para una lista que se acorta"* — y la usaban
`Trabajadores`, `Puestos`, `Menús`, `Colaboradores` y `Config`, que son
justamente listas que se acortan.

Ahora escribe y **después limpia** desde la fila siguiente hasta el final.
**En ese orden, a propósito**: al revés, un fallo entre las dos llamadas
dejaría la pestaña vacía; así, lo peor que puede pasar es quedarse con la
fila de más —que es exactamente lo que pasaba antes— y se corrige al
siguiente guardado.

### El límite de lecturas de Google (2026-11-12)

Lo vio el cliente rellenando una alternativa: *"Quota exceeded for quota
metric 'Read requests'…"*, y siguió pasando en varias pantallas. **La API de
Sheets deja 60 lecturas por minuto para la cuenta del panel, que es una sola
para todos los usuarios.** Medido antes del arreglo, cada pestaña se leía
con su propia consulta:

| | Antes | Ahora |
|---|---|---|
| Abrir el calendario de la portada | 20 | 5 (una por ruta) |
| La página de un día | 18 | 4 |
| Abrir Cotizaciones | 12 | 2 |
| Un autoguardado de una cotización | 4 a 7 | 2 a 3 |
| Recepción abierta | 6 por minuto | 1 por minuto |

Lo que se hizo, en `lib/sheets.ts`:

- **Las lecturas se juntan en un `batchGet`**, que cuesta una lectura sin
  importar cuántas pestañas pida. La primera lectura abre una tanda que
  espera 8 ms; las que llegan mientras tanto —un `Promise.all`, u otra
  petición que entró al mismo tiempo en esa instancia— van en la misma.
- **Dentro de una petición, lo leído se recuerda** (`conLecturas()`, con
  `AsyncLocalStorage`). Envuelve a todas las rutas que leen la planilla, y
  las más usadas **precargan** sus pestañas juntas al entrar. Lo que la
  propia petición escribe se olvida en el acto.
- **Entre peticiones no se recuerda nada.** Se probó guardar lo leído tres
  segundos y se sacó el mismo día: en Vercel cada ruta corre aparte, así que
  *Marcar ganada* escribía por `/convertir` y la lista que se recargaba salía
  de `/api/presupuestos` con la cotización todavía sin ganar.
- **Lo que busca en qué fila escribir lee fresco** (`leerHoja(hoja, true)`,
  y `asegurarEncabezado()` siempre): un número de fila de hace un segundo es
  otra fila si alguien borró una entremedio. Las líneas de una cotización se
  borran y se escriben en cada guardado, así que esto no es teórico.
- **La bitácora ya no se lee para escribir en ella**: cada acción traía la
  pestaña entera —la más larga— para mirar su primera fila. Ahora se mira
  solo el encabezado, una vez por instancia (`leerEncabezado()`).
- **Las líneas que no cambiaron no se reescriben** (`guardarLineas()`): el
  autoguardado las manda siempre, y borrarlas y escribirlas iguales gastaba
  dos escrituras, que tienen su propio límite de 60.
- **Ante un 429, el servidor espera y reintenta solo** (1,5 s y 4 s, en
  lecturas y escrituras: un 429 no aplicó nada, así que repetir es seguro).
  Recién si eso falla sale el mensaje en español (`MENSAJE_LIMITE`), y el
  autoguardado de una cotización se reintenta a los 30 segundos.
- **La portada ya no pide `/api/recepcion`** para contar los avisos de la
  entrada: salen de las reservas que ya cargó.
- **El id de cada pestaña se recuerda** (`idDeHoja()`), y los títulos se
  piden una vez por instancia, compartidos si llegan varias lecturas juntas.

**Cómo se midió**, para repetirlo (desde el 2026-11-12 es `npm run lecturas`, ver "Las pruebas que cuidan las reglas"): un Google falso en memoria que cuenta las
consultas, cargado con un hook de `node --import` que cambia `googleapis`
por él, y cada ruta llamada directo (`NODE_ENV=development` entra como
administrador). Si vuelve a aparecer con uso normal, lo siguiente es pedir
más cupo para el proyecto `brasas-panel` en Google Cloud (Sheets API →
Cuotas), que es gratis.

### La pantalla se mantiene al día sola (2026-11-12)

Lo pidió el cliente: la encargada abre el calendario a las 10, entra una
compra por Shopify y su pantalla sigue con el número viejo hasta que alguien
recarga. Va en el **calendario de la portada** y en la **página del día**
(`components/AlDia.tsx`, lógica pura en `lib/cambios.ts`, con pruebas).

- **Una revisión liviana cada dos minutos, solo con la pantalla a la
  vista**: `/api/cambios` lee `Reservas` y `Fechas Hábiles` en una sola
  tanda —**una lectura**— y devuelve una **firma** (`firmaDe()`, sin el
  número de fila). `/api/ocupacion` y `/api/reservas` traen la misma firma
  de lo que ya leyeron, sin costo extra. Si no calza, se recarga todo; si
  calza, no se gasta nada más. Un teléfono en el bolsillo o una pestaña de
  fondo no revisan. Al volver a la pestaña se revisa al tiro (si pasaron
  30 s). Diez pantallas abiertas todo el día gastan unas 5 de las 60
  lecturas por minuto.
- **No recarga con una ventana abierta** (`[role="dialog"]`): la línea dice
  *Hay cambios: se actualiza al cerrar la ventana* y recarga apenas se
  cierra. Así nada se mueve bajo los dedos de quien anota una reserva.
- **Los días que cambiaron de gente se marcan un minuto** en dorado, con
  *+12 personas desde las 10:04* (`diferencias()`, `MarcaCambio`). Va en
  posición absoluta: no cambia el alto de la tarjeta.
  **Solo marca lo que viene de afuera**: la revisión automática o
  ↻ Actualizar. La recarga que sigue a guardar algo en la misma pantalla
  —anotar una reserva, editar un día— no marca nada (`cargar(marcar)`),
  porque quien lo anotó ya lo sabe.
- **Si Google pide calma (429), la próxima revisión espera el doble**, hasta
  diez minutos (`siguienteIntervalo()`).
- **↻ Actualizar** al lado de *Al día · actualizado a las 10:32*, para
  cuando se quiera estar seguro.
- **Lo que no detecta**: cambios en el equipo, los turnos o las
  cotizaciones. Ahí queda el botón; si hace falta, se suma su pestaña a la
  firma.

**De paso, en Cotizaciones** (lo reclamó el cliente el mismo día): al marcar
una ganada y cerrar la ventana, la tarjeta del día ya decía *2 ganadas* pero
el cupo seguía viejo hasta recargar. La lista se recargaba y la ocupación
—que es otra ruta— no. Ahora **se vuelve a pedir al cerrar una ventana que
cambió algo**; abrir y cerrar solo para mirar no gasta una lectura.

### La planilla se comía los datos que parecen fórmula (2026-11-01)

Lo pilló el cliente con una compra de prueba: la columna de contacto de la
reserva decía **`#ERROR! (Formula parse error.)`** en vez del teléfono.

**Es nuestro, y es de los que no avisan.** Las cuatro escrituras usan
`valueInputOption: 'USER_ENTERED'`, que hace que la API interprete cada
celda **igual que si alguien la tecleara**: un `=`, un `+`, un `-` o un `@`
adelante abren una fórmula. Y este proyecto escribe dos datos que empiezan
justo así:

| Dónde | Qué se escribe | Qué guardaba |
|---|---|---|
| `Teléfono` de `Reservas`, `Trabajadores`, `Colaboradores` | `+56 9 1234 5678` | `#ERROR!` |
| `Ajuste` de `Turnos` y `Actividades`, con dos o más | `-5000\|12000` | `#ERROR!` |

El segundo es el peor: **son los ajustes del pago**, o sea plata que alguien
tiene que cobrar, y se perdía sin que nada lo dijera. Un ajuste solo
(`-5000`) nunca falló, así que el caso corriente tapaba al otro.

Lo arregla `valorSeguro()`, en **`panel/src/lib/celdas.ts`**: antepone un
`'` a lo que empiece como fórmula. Ese apóstrofo es la forma que tiene
Sheets de decir "esto es texto" — **no se guarda ni se lee**, así que lo que
vuelve por la API es el valor tal cual.

- **Solo se escapa lo que no es un número**, y eso importa: `-5000` solo
  tiene que seguir siendo el número -5000, porque esta planilla la abre una
  persona y suma columnas con sus propias fórmulas.
- **Vive aparte de `sheets.ts`**, por el mismo motivo que `filas.ts`: ahí no
  se importa `googleapis`, así que se prueba sin red y sin credenciales.
- **Ojo, y esto es lo que hay que recordar: la planilla falsa del entorno de
  desarrollo NO puede reproducir este error.** Es un archivo JSON que guarda
  las cadenas tal cual, así que `-5000|12000` "funciona" ahí y revienta en la
  planilla de verdad. Todo lo que se pruebe solo contra el arnés tiene este
  punto ciego; lo que fija el arreglo es una prueba sobre `valorSeguro()`.

**Las filas ya escritas siguen con su `#ERROR!`.** Para las reservas se
arreglan solas al correr la reconciliación de Shopify —`camposDeShopify()`
reescribe el teléfono— dentro de la ventana de diez días. Las de más atrás,
y los ajustes de un turno, hay que escribirlos de nuevo a mano.

### Un `ID Orden` repetido es el mismo pedido dos veces (2026-11-01)

En el mismo pantallazo venían **dos filas idénticas** del mismo pedido. Son
dos cosas distintas y conviene no confundirlas:

- **Si los dos `ID Orden` son distintos**, son dos pedidos de verdad y el
  panel hace bien en mostrar dos. Eso es de la tienda, no del panel.
- **Si son el mismo**, es nuestro. `guardarPedido()` es idempotente
  *buscando primero por esa columna*, pero eso es leer-y-después-escribir
  **sin bloqueo**: Shopify manda `orders/create` y `orders/paid` casi juntos,
  además reintenta, y la reconciliación diaria es un tercer escritor. Dos que
  lean la planilla antes de que el otro escriba agregan los dos.

**El caso quedó confirmado el 2026-11-01** —las dos filas del pedido
`7345141809369`, idénticas— así que el panel dejó de solo avisar: **ahora las
cuenta una sola vez al leer** y además las nombra.

**No es el ambiente de desarrollo ni el re-login del cliente en Shopify.** Los
webhooks van de servidor a servidor, de Shopify a Vercel, y no pasan por el
navegador de nadie: la sesión de la tienda no los toca. Si acaso, **en
producción es más probable**, porque hay más pedidos y más entregas de
`orders/create` y `orders/paid` casi juntas.

**La ventana no se puede cerrar sin un candado que la API de Sheets no da.**
Lo que sí se puede es dejar de contar dos veces lo mismo, y eso es correcto
por definición: **el mismo `ID Orden` es el mismo pedido**. Vive en
`leerReservasDe()`, que es puro y está en `filas.ts` —sin `googleapis`— para
poder probarlo sin red.

- **Se queda la primera fila**, que es por la que se edita la reserva, y
  lleva `duplicadas` con cuántas hay. Las anotadas a mano no entran: su id es
  `MANUAL-<timestamp>`, único por construcción, y dos iguales solo podrían
  venir de que alguien copió la fila queriendo.
- **Se nombra, no se esconde**, que es la regla de este proyecto para los
  fallos callados: **`/api/diagnostico` lista `idsRepetidos`** —con cuántas
  filas tiene cada uno— y `celdasConError`, las filas donde quedó un
  `#ERROR!`; y **la página del día marca la fila** con un *⚠ 2 filas con este
  pedido*, porque quien mira el día es quien lo va a notar.
- **Borrar la fila de más sigue siendo a mano**, y eso es a propósito: el
  panel no sabe si alguien la duplicó queriendo y la editó. Lo que ya no pasa
  es que el día cuente esa gente dos veces mientras nadie lo note.

### Un mes pasado salía entero como "preparación" (2026-11-01)

Lo pilló el cliente mirando octubre en `/turnos`: *"si ahora yo reviso el
mes octubre, solo veo fechas en preparación… me debería en el pasado igual
mostrar exactamente qué fecha fue pública, privada o preparación"*. Tenía
razón, y la causa encadena dos cosas que por separado se ven bien.

**`/api/ocupacion` devolvía siempre `hoy()` en adelante**, que es lo que
necesita el calendario de la portada. Y `/turnos` y `/extras` la pedían
**una sola vez y sin parámetros**, aunque dibujan **cualquier mes**: para un
mes de atrás no venía ni un día.

Y acá entra la segunda mitad: **la regla de preparación es "tiene equipo y
no recibe público"**. Sin ocupación, ningún día recibe público — así que
cada día con equipo pasaba el filtro y el mes entero se leía *preparación*.
De paso la tarjeta decía **0 personas** en días que sí tuvieron gente,
porque el conteo sale de esa misma ocupación.

**No era un bug de `esPreparacion()`**, que hace exactamente lo que dice;
era que se le estaba contestando "no recibe público" a una pregunta que en
realidad nadie había ido a buscar. Un dato que falta y uno que es `false` se
ven igual en un `if`, y esa es la lección que vale guardar.

El arreglo es pedir la ocupación **del mes que se está mirando**:
`/api/ocupacion` acepta ahora `desde` y `hasta`, y los dos calendarios la
vuelven a pedir al cambiar de mes. Sin esos parámetros —o con basura— se
comporta igual que antes, así que la portada no cambió.

Comprobado con un octubre sembrado: los sábados y domingos vuelven a decir
*público* con su gente real, un día marcado privado dice *privado*, y en
*preparación* quedan solo los dos que corresponden — un martes con equipo y
un sábado cerrado con equipo. La portada sigue partiendo en el día de hoy.

**Ojo con el mismo error en el otro extremo**: la ventana de siempre llega
hasta `dias_a_futuro` (hoy, 90 días), así que un mes más adelante que eso
tenía exactamente el mismo problema. Con el rango por mes, deja de
depender de esa ventana.

### Los calendarios de celdas necesitan `relative` (2026-10-30)

En `/turnos` y `/extras`, a 393px, **la página entera se corría de lado** —
títulos y botones incluidos—, que es justo lo que el desplazamiento interno
del mes viene a evitar. La caja sí recortaba el mes, pero el documento
quedaba 95px más ancho que la pantalla igual.

Lo arregla `position: relative` en la caja que hace `overflow-x-auto`.
Comprobado a 393px en las cinco pantallas del panel: ninguna se corre.

### La tabla de Equipo: los anchos van declarados (2026-10-22)

Lo reclamó el cliente con una captura: el nombre se leía a seis letras
—"Darinl"— mientras un teléfono de nueve dígitos sobraba media caja. La causa
es simple y vale tenerla escrita: **el nombre era la única columna sin ancho**,
así que en una tabla de diez columnas era la que cedía todo el espacio.

Se arregló declarando el ancho de cada columna, con `table-fixed`. **Esa
tabla ya no existe** —al día siguiente pasó a ser una tarjeta por persona,
ver arriba— pero la lección se mantiene y vale para cualquier otra: los
anchos salen de lo que cada campo muestra de verdad —un nombre y apellido,
un teléfono, "Contratado", "no aplica"— y no de repartir parejo. Un campo
sin ancho declarado es el que termina cediéndoselo todo a los demás.

**La cuenta bancaria, que llegó después, NO es una columna más** (2026-10-22):
va en **una segunda línea bajo cada persona**, de ancho completo. Con diez
columnas, la once dejaba *Crear link* y *Desactivar* fuera del borde, que es
exactamente lo que esta tabla acababa de arreglar. Y un número de cuenta con
banco, tipo y RUT necesita ancho de verdad: en una celda angosta se leería de
a seis caracteres, el mismo problema del nombre pero en el campo donde un
error se paga caro.

**De paso, el marco del panel pasó de `max-w-6xl` a `max-w-7xl`.** Esta tabla
es lo más denso que tiene y con 1152px terminaba cortando la última columna,
que es justamente donde están *Crear link* y *Desactivar*. El costo a asumir:
en el calendario, una semana de dos días deja más aire a la derecha, porque la
grilla sigue siendo de cuatro columnas. Los textos no se estiran: siguen
acotados a `max-w-2xl`.

### Una sola ventana para el día, y el cierre (2026-10-23)

**"Pasar lista" se jubiló como paso aparte.** Hasta el 2026-10-22 había tres
pantallas para un mismo día: se planificaba en el calendario, se marcaba
quién llegó en el planificador, y los montos y la propina vivían en otra
ventana —*Pasar lista*— que solo se abría desde la página del día. A un día
de preparación no se llega por ahí, así que el circuito quedaba cortado
justo antes de lo que importa: un turno sin montos no suma nada ni entra en
el informe.

El cliente lo pidió al revés, y así quedó:

| Dónde | Qué se hace |
|---|---|
| **Calendario de la portada** | Se **planifica**, con las reservas a la vista: cuánta gente viene, cuántos menús, entonces cuánto equipo |
| **`/turnos`** | Se **confirma todo**: quién vino, los montos, los ajustes, la propina — cualquier día, abierto, privado o de preparación — y **es el único lugar donde se cierra** |
| **La página del día** | Se mira ese día completo —reservas, equipo, extras— y se escriben los montos y la propina; para cerrarlo manda a `/turnos` |

Son la **misma ventana**; lo único que cambia es desde dónde se abre y si
trae el botón de cerrar.

**El botón de cerrar quedó en un solo lugar** (2026-10-30, conversado con el
cliente: *"en calendario se hace otra cosa, el fin no es cerrar la fecha
aquí"*). Estaba en las tres pantallas, y tres caminos al mismo paso final no
son una comodidad: son una duda —*¿lo cierro acá o allá? ¿es lo mismo?*—
para quien no maneja sistemas así. Se eligió `/turnos` porque es la pantalla
que **ya pide** el cierre: al entrar lista arriba los días pasados a los que
les falta algo, así que entrar es que te digan qué hacer.

**Se descartó mostrarlo según el rol**, que era la otra salida sobre la
mesa: el rol contesta *quién puede*, no *dónde se hace*, y acá cierran los
dos roles que entran al panel. Esconderlo por rol habría dejado la misma
pregunta en pie para quien sí lo ve.

El costo a asumir: desde la página del día hay que dar un salto a `/turnos`.
Las dos pantallas lo dicen con un enlace, en vez de dejar al botón ausente
pareciendo un error.

**Lo que la ventana hace ahora**, de arriba abajo: asignar por puesto, crear
a alguien que falte, marcar **— / Vino / No vino**, escribir la jornada, las
horas extra y los **ajustes con su motivo**, poner la **propina del día** —
que el panel reparte— y **cerrar el día**.

**Abajo, las tres acciones van en una sola línea** (2026-10-23). Antes
compartían fila con el resumen y la fila envolvía, así que *Guardar* quedaba
en un renglón y *Guardar y cerrar el día* en el siguiente: se leían como dos
cosas de distinta categoría, cuando justamente lo que hay que entender de un
vistazo es la diferencia entre **anotar un cambio** y **declarar cerrado el
día**. Ahora el resumen va arriba en su propia línea y los botones abajo sin
envolver —delineado el que solo guarda, relleno el que cierra—, y en un
teléfono el tercero se recorta a "Guardar y cerrar", que dice lo mismo en
menos espacio.

### La ventana del día en `/turnos` tiene dos caras: trabajadores y reservas (2026-11-03)

Lo pidió el cliente: *"un lado de las tarjetas son trabajadores y el otro
switch es de resumen reservas"*, con la posibilidad de volver. Son las dos
listas que la jefa de turno marca el mismo día —quién vino a trabajar y
quién vino a comer— y antes una vivía en esta ventana y la otra en la página
del día.

- **Dos botones a la vista, `Trabajadores` y `Reservas`**, no uno que diga
  "Ver reservas": así se lee en qué cara se está y a cuál se vuelve. El
  elegido va con tinte y borde dorado, no relleno — el relleno de la ventana
  es *Cerrar el día*. Cada uno lleva su cuenta (personas del equipo,
  reservas del día).
- **La cara que entra gira desde el canto** (`.girar` en `globals.css`), y
  no se usa el volteo de dos caras en la misma celda de la tarjeta del
  calendario: allá las caras miden lo mismo, acá una es una lista larga de
  puestos y la otra de reservas, y forzarlas al mismo alto dejaría un hueco
  enorme en la corta. Respeta `prefers-reduced-motion`.
- **Girar no pierde nada.** Lo escrito en la cara de trabajadores vive en el
  estado de `EquipoDialogo`, no en lo que se dibuja, y el autoguardado sigue
  corriendo. El pie —*Listo* y *Cerrar el día*— es de la ventana y se ve en
  las dos caras.
- **La cara de reservas (`ReservasDelDia.tsx`) es un resumen para marcar,
  no la página del día**: quién vino / no llegó / sin marcar, qué preparar,
  cómo viene el pago y una tarjeta por reserva con *Vino / No vino*, que
  guarda al instante igual que en la página del día. **Editar, borrar o
  anotar una reserva sigue allá**, con un enlace: repetir el formulario acá
  serían dos lugares donde se edita lo mismo.
- Una reserva que liberó su lugar se ve apagada y **sin los botones**: no
  viene, no hay nada que marcar.
- **Solo en `/turnos`** (`conReservas`). La página del día ya muestra las
  reservas debajo, y el calendario de la portada en el frente de su tarjeta.
- Pide las reservas cada vez que se gira a esa cara: un viaje más, y a
  cambio lo que se ve está al día aunque otra persona esté marcando en el
  mesón.

### Lo que es un valor se guarda solo; lo que declara algo se aprieta (2026-10-30)

Lo pidió el cliente con la distinción ya hecha: *"una cosa es guardar un
cambio que hiciste en un detalle, se paga ahora 30 en vez de 28. Y otra cosa
es cerrar la fecha"*. Y tenía razón en que el panel las trataba igual: abajo
de la ventana del día había dos botones hermanos —**Guardar** y **Guardar y
cerrar el día**—, del mismo tamaño y a dos centímetros, y uno de los dos no
se deshace solo.

Entonces se revisó pantalla por pantalla y salió una regla, que es lo que
hay que recordar:

- **Se guarda solo lo que es un valor sobre algo que ya existe.** La ventana
  del día y la de las actividades extras editan montos, asistencias, ajustes
  y propina de gente que ya está en la lista. Ahí el botón no decidía nada:
  solo se podía olvidar. Ya no existe — lo que se escribe se guarda, y una
  línea abajo a la izquierda lo dice (*Guardando… / ✓ Guardado*, y en rojo
  con **Reintentar** si el servidor se quejó).
- **Se aprieta Guardar cuando lo que se edita es la lista misma**: `/equipo`,
  las fichas de `/extras`, `/menus`, `/configuración`, `/usuarios`. Ahí el
  nombre **es** la identidad de la fila y la pantalla reescribe la pestaña
  entera, así que guardar a mitad de palabra —mientras alguien borra un
  nombre para reescribirlo— mandaría una fila sin nombre, el servidor la
  descartaría (hace bien) y la ficha desaparecería bajo los dedos. Esas
  pantallas ya tienen su botón **dentro de cada ficha**, que era el problema
  de verdad.
- **Cerrar el día nunca se guarda solo.** Es una declaración con nombre y
  hora: se aprieta, y **pregunta antes** — *"¿Cerrar el martes 20 de octubre?
  Queda anotado que lo cerraste tú, con la hora. Después, solo el
  administrador o quien hace los pagos podrá corregirlo, con un motivo."*
  Desde el 2026-11-03 ya no hay *Reabrir*: ver "Un día cerrado no se edita:
  se corrige".

Detalles que vale la pena tener escritos, todos en `usarAutoguardado.ts`:

- **Espera a que dejen de escribir** (600ms). Sin eso, un monto de cinco
  dígitos serían cinco guardados y el cuarto llegaría con un número a medio
  escribir.
- **Nunca hay dos peticiones a la vez**: lo que llegue mientras una está en
  vuelo queda anotado y se manda apenas vuelva. Se guarda el día entero, así
  que el último gana y eso es justo lo correcto.
- **Al cerrar la ventana se manda lo que quede en el reloj**, y además hay un
  seguro al desmontar para el escape rápido. Comprobado: escribir la propina
  y apretar Escape en el mismo segundo deja el monto guardado.
- **Cerrar el día fuerza el guardado primero**, en ese orden: al revés, el
  servidor miraría si falta alguien por marcar sobre los datos de antes del
  último cambio y rechazaría cerrar un día que se acaba de completar.
- **Editar un día cerrado ya no lo reabre.** Antes *Guardar* en un día
  cerrado mandaba `cerrar: false`, o sea que corregir un ajuste olvidado lo
  reabría sin que nadie lo pidiera. **Y desde el 2026-11-03 un día cerrado
  no guarda nada solo**: el autoguardado se apaga (`activo` en
  `usarAutoguardado`), y lo que se cambie va en una corrección con motivo.

### Un día cerrado no se edita: se corrige (2026-11-03)

Lo conversó el cliente mirando el botón *Reabrir el día*: *"una vez que
cerramos un día, queremos que el día en cierto modo no se cambie más… pero
a veces habrá que hacer un cambio"*. Y al revisarlo salió que **cerrar no
protegía nada**: era una marca con nombre y hora, el día se seguía editando
igual —montos, propina, *Vino / No vino*— y *Reabrir* borraba una marca que
no bloqueaba nada.

Ahora **cerrado quiere decir bloqueado**, y la única forma de cambiarlo es
una **corrección**:

| | Qué pasa |
|---|---|
| Día abierto | Como siempre: se escribe y se guarda solo |
| Día cerrado, encargado | **Solo lectura.** La ventana dice quién lo cerró y que, si hay que cambiar algo, se lo pida al administrador o a quien paga. **Desde el 2026-11-23 el encargado también corrige**: ve lo de la fila de abajo (ver el punto *Corrigen…*) |
| Día cerrado, administrador o pagos | Solo lectura, con un botón **Corregir este día** |
| Corrigiendo | Se edita, **nada se guarda solo**, y abajo hay un motivo obligatorio y *Guardar corrección*. **Desde el 2026-11-21 no se escribe el motivo**: abajo va la lista de lo que cambió, una casilla para confirmarla y *Guardar corrección* (ver "Corregir un día cerrado: la lista de cambios y una casilla") |

- **El día nunca deja de estar cerrado.** Reabrir, corregir y volver a
  cerrar son tres pasos, y el que se olvida es el último: queda un día
  abierto que nadie nota. Por eso la corrección entra con el día cerrado y
  el día sigue cerrado después — *Reabrir* se sacó de la pantalla. La API
  lo conserva, pero solo para quien tiene `corregir`; si no, el bloqueo se
  saltaría reabriendo.
- **Corrigen el administrador y quien paga** (permiso `corregir`). El
  encargado cierra el día, que es quien lo vive; corregirlo después, cuando
  ya es lo que se paga, le toca a alguien de arriba. Lo decidió el cliente.
  **Cambió el 2026-11-23: el encargado de turno también corrige** (lo pidió
  el cliente: *"encargado de turno debe poder corregir el día también"*).
  Lo que lo hace posible es la lista de cambios del 2026-11-21: cada
  corrección dice qué cambió, se confirma con una casilla y queda en la
  bitácora a su nombre, así que pagos ve qué se tocó antes de pagar. Es solo
  sumarlo al permiso `corregir` (`lib/auth.ts`): el botón *Corregir este
  día* y las rutas ya miran ese permiso. **Sigue sin ver cotizaciones**, así
  que una cotización ganada de un día cerrado la sigue corrigiendo quien
  cotiza. En la ayuda: el `?` de *Un día cerrado* y de *Días por cerrar*, la
  ventana *¿Cerrar el día?* y la misión *Marcar quién vino y cerrar el día*
  (su texto; la foto no cambia). Las misiones siguen siendo cuatro por rol.
  Ningún otro permiso cambió y ninguna lectura de Google más.
- **El motivo es obligatorio** y queda en la bitácora con el nombre —
  *"Corrigió el equipo de un día cerrado · motivo: faltó la propina"*—. Es lo
  que se va a preguntar un mes después, sobre todo si ese día ya se pagó.
- **Cubre el día completo**: el equipo, la asistencia de las reservas y las
  actividades extras, en las tres ventanas que lo muestran —`/turnos`, el
  calendario de la portada, la página del día y `/extras`—. En la ventana
  del día de `/turnos`, la corrección incluye las dos caras: el equipo y el
  *Vino / No vino* de las reservas van juntos, con un solo motivo.
- **En la página del día**, editar, borrar o anotar una reserva de un día
  cerrado pide el motivo (en el formulario, o en una pregunta al borrar), y
  *Vino / No vino* de la tabla queda apagado: se corrige en `/turnos`.
- **Una corrección deja el día como un día cerrado tiene que estar**: con
  equipo y sin nadie sin marcar. Si no, el servidor la rechaza, igual que
  rechazaría cerrar.
- **La regla vive en una función pura**, `corregirDiaCerrado()` en
  `cierres.ts`, con sus pruebas, y la usan todas las rutas que escriben un
  día a través de `guardaDelDia()` (`lib/guardaCierre.ts`): el equipo, las
  extras y las reservas (crear, editar —mirando el día de origen y el de
  destino— y borrar). **La comprueba el servidor**: una llamada directa a la
  API con un encargado recibe 409; la pantalla apagada es solo la cara
  visible.
- **En la pantalla, el bloqueo es un `<fieldset disabled>`**, que apaga de
  una vez todo lo que se escribe o se aprieta adentro sin tener que
  acordarse de cada control. `globals.css` les baja la opacidad para que se
  **vean** apagados: un botón que no responde y se ve igual se lee como roto.
- **Lo que no pasa por esto**: lo que escribe Shopify. Un pedido que llega o
  se actualiza para un día cerrado entra igual, porque es un hecho de la
  tienda y no una edición de nadie.

### Cerrar el día pregunta en serio (2026-11-05)

El cliente lo pensó dos veces el mismo día. Primero: *"los encargados no
deberían poder cerrar el día"*, y se le sacó el botón. Después lo corrigió:
*"el encargado tiene que poder cerrar el día, pero tiene que advertir muy
bien: ¿está seguro? Ahora está cerrando el día… ¿controlaste que todos los
detalles están ingresados?"*, y **a partir de ahí, cualquier problema pasa
por quien hace los pagos**.

- **Cerrar tiene su propio permiso, `cerrar`**, que hoy tienen los tres
  roles del panel. Está separado de `equipo` para que el día que cambie de
  manos sea tocar una línea. **Corregir y reabrir siguen siendo solo de
  quien paga y del administrador** (`corregir`).
- **La pregunta es una ventana, no un `confirm()`** (`ConfirmarCierre.tsx`):
  un `confirm()` de una línea se acepta sin leer. La ventana lista lo que
  se está declarando, cada cosa con ✓ o con **!** en ámbar:
  - **Equipo**: cuántos vinieron y cuántos no llegaron.
  - **Propina del día**: el monto, o *"Sin propina anotada"* con !.
  - **Lo que se paga**: el total, o cuántos vinieron sin jornada anotada.
    **Lo ve también el encargado** (2026-11-05, lo pidió el cliente: que
    todos tengan claro cuánto costó el equipo, *"todos están en el mismo
    barco"*). Para que ese total sea cierto, la ventana del día **rellena
    con lo que guardó el servidor** las jornadas que tenía en cero: un
    turno sin monto hereda el de la ficha al guardarse, y el encargado, que
    no recibe las fichas, antes seguía viendo el campo vacío. Lo escrito a
    mano nunca se pisa. Los sueldos habituales de la ficha siguen siendo
    solo de quien paga.
  - **Actividades extras**, si hay: *"Todas confirmadas"* o cuántas faltan.
- **El ! no impide cerrar**, pide mirarlo: un día sin propina existe. Lo que
  sí impide —alguien sin marcar— ni deja llegar a esta ventana. Con algún !
  el botón dice *"Sí, está bien así: cerrar el día"*, y el otro botón es
  *Volver a revisar*.
- Debajo, en rojo: *"Después de cerrar ya no se puede cambiar nada. Si algo
  quedó mal, solo quien hace los pagos lo puede corregir."*
- **Cómo se arregla un error de una semana ya pagada lo decide quien
  paga** (2026-11-05, lo cerró el cliente): *"está bien que se pueden hacer
  las dos cosas. Solo el encargado de pago tiene la decisión de cómo se
  gestiona. Y en muchos casos es más fácil ajustarla en la semana
  siguiente que ir para atrás"*. Las dos salidas quedan:
  - **Corregir ese día** (*Corregir este día*, con motivo): solo quien paga
    y el administrador, por el permiso `corregir`.
  - **Compensar en la semana siguiente**: un ajuste con su motivo en un día
    abierto —*"+$5.000 propina que faltó el 1/11"*—, y la semana ya pagada
    queda tal como se pagó. Es lo más común.
  - **El encargado fija cuánto se paga cada día, y anota los ajustes**,
    en los días abiertos (lo confirmó el cliente el 2026-11-05: *"muchas
    veces el encargado es el que hace el negocio con el runner que viene, ya
    te pago 25, luego te pago 35"*). La **jornada del día** es suya: es un
    campo del turno y no de la ficha, así que la escribe sin ver los
    sueldos habituales de nadie. Lo mismo un atraso o un adelanto de caja,
    como ajuste. Lo que no puede es tocar un día cerrado; decidir cómo se
    arregla lo ya pagado no es suyo.

### Cerrar el día

**Cerrar es una declaración, no un cálculo.** Se podría decir que un día
está cerrado cuando nadie quedó sin marcar, pero eso confunde dos cosas: que
no falte nada por marcar es una condición, y que alguien **haya revisado y
dado por cerrado** es un hecho. Un día sin equipo cumpliría la condición sin
que nadie lo mirara, y un día al que falta agregarle a quien llegó de más se
vería completo justamente porque falta. Por eso el cierre se guarda con el
**nombre de quien cerró y la hora**: es lo que después permite preguntarle.

- Vive en una pestaña propia, **`Cierres`** (Fecha · Cerrado por · Cuándo),
  una fila por día cerrado. Cerrar dos veces no agrega dos filas.
- **No se reabre: se corrige** (desde el 2026-11-03). Aparece un ajuste
  olvidado, alguien reclama su propina: el administrador o quien paga
  aprieta *Corregir este día*, arregla y guarda con el motivo, y el día
  sigue cerrado. Ver la sección que sigue.
- **Un día que todavía no llega no se cierra** (2026-11-05, lo pidió el
  cliente): se cierra desde el mismo día en adelante. Cerrar es declarar
  quién vino, y eso no se sabe de un día que no ha ocurrido. La regla es
  `yaLlego()` en `cierres.ts`, comparando fechas en texto contra `hoy()` de
  Chile; la comprueba el servidor (400 con el motivo) y la ventana del día
  apaga el botón y lo dice en una línea azul.
- **Y quién vino tampoco se marca antes del día** (2026-11-05, el cliente lo
  pidió a continuación). En un día futuro, en vez de *Vino / No vino* va una
  pastilla punteada que dice *se marca el día*, del mismo alto, en las tres
  listas: el equipo, las reservas y las actividades extras. El servidor lo
  comprueba con la misma `yaLlego()`:
  - **El equipo y las extras descartan la marca** al guardar un día futuro,
    en vez de rechazar el guardado: así un día que arrastre una marca vieja
    se sigue pudiendo editar, y la marca se limpia sola.
  - **Una reserva la rechaza** (400 con el motivo), porque marcar es lo
    único que pide esa llamada y descartarlo callado se vería como que se
    guardó.
- **Lo único que bloquea el cierre es la asistencia sin marcar**, y se
  comprueba en el servidor además de en la pantalla. Un turno sin marcar no
  suma, así que cerrar con turnos a medias sería cerrar con el total mal.
- **La propina y las actividades extras avisan pero no bloquean.** Un día
  sin propina existe —no todos los días dejan— y una actividad sin confirmar
  es plata de otro bolsillo que se arregla en su propia página. Bloquear por
  ellas obligaría a inventar un cero para poder cerrar, y un cero inventado
  es peor que un aviso.

**`/turnos` muestra arriba lo que falta por cerrar**, que es lo que el
cliente pidió: *"una vez que el día pasó, el panel puede mostrar: oiga,
falta confirmar tantos trabajadores y actividades extras para cerrar el
día"*. Cada día pendiente es un botón que abre su ventana, y dice qué le
falta: cuánta gente sin marcar, cuántas extras sin confirmar, si nadie anotó
propina. **Un día que todavía no llega no aparece**: nadie puede decir quién
vino a un sábado que no ha ocurrido.

**Y cada celda del mes lo dice con una pastilla** (2026-11-05, lo pidió el
cliente: el *"✓ cerrado"* era una palabra en gris que no se veía):

| | Qué muestra la celda |
|---|---|
| Cerrado | **✓ Cerrado**, pastilla verde llena con un brillo |
| Ya pasó y no está cerrado | **! Sin cerrar**, pastilla ámbar con borde, y debajo qué le falta: *N por marcar*, *N extras por confirmar*, o *listo para cerrar* |
| Sin equipo, o todavía no llega | nada |

Se distinguen por **forma además de color**: relleno contra borde. *Listo
para cerrar* es el caso que más se olvida —ya está todo marcado y solo
falta apretar el botón— y por eso tiene su propia frase.

**La celda de `/turnos`, con cada dato a su peso** (2026-11-06, lo pidió el
cliente: *"ciertos datos como cerrado aparecen súper bien visibles… otros
como la fecha misma están muy desproporcional chico… que ningún dato se
desaparece completo o un dato sobresalta completo"*). Medido antes: la
fecha a **11px**, el pronóstico a 10, y la pastilla *✓ Cerrado* en letra
extra gruesa con brillo, o sea lo más fuerte de la celda.

- **La fecha va a 18px**, en negrita si el día tiene algo y más clara —no
  borrada— si está vacío. Los días de la semana a 12px.
- **Los datos a 13px, con el número en negrita** (*__34__ personas*,
  *__9__ en el equipo*): el número es lo que se mira, la palabra lo que se
  lee una vez. El pronóstico a 12.
- **Las pastillas de cierre perdieron el brillo y la letra extra gruesa**,
  y siguen distinguiéndose por forma: la de cerrado es lo único relleno de la
  celda, la de sin cerrar lleva borde.
- **Tres líneas fijas arriba**: la fecha con el punto de color, el
  pronóstico, y la palabra del estado en su propia línea. Antes la palabra
  iba al lado de la fecha y en un teléfono *PREPARACIÓN* se cortaba. Las
  piezas salen de `partesDelDia()`, en `PuntoDia.tsx`: los mismos textos y
  colores, no una segunda lista. El mes desplazable pasó de 640 a 840px de
  ancho mínimo, para que la palabra entre entera.
- **La pastilla de cierre va siempre abajo a la izquierda** (lo pidió el
  cliente el mismo día: *"siempre en el mismo lugar… y todo el resto de la
  información arriba"*). Antes iba pegada a lo último que hubiera —en un día
  cargado quedaba abajo, en uno con poco a media altura— y el *3 por marcar*
  iba debajo de ella. Ahora la empuja `mt-auto` al fondo de la celda, que se
  estira al alto de su fila, y lo que le falta va arriba con el resto.
- **El día de la semana va en cada celda, al lado del número** —*Jue 6*,
  *Lun 7*— (lo pidió el cliente el mismo día: *"hay suficiente espacio…
  chao, Excel"*). Con el día solo en la fila de arriba había que subir la
  vista a buscar la columna, que es leer una planilla. La fila de arriba se
  queda como guía al recorrer el mes; el nombre corto sale de la misma
  lista `DIAS`.

### Lo que cuesta un día

**Un turno sin marcar no suma nada.** Antes de que alguien diga si vino o
no, el panel no da por venida a una persona ni por pagada una jornada. Esa
regla no cambió con el rediseño; lo que cambió es dónde se marca.

**Lo que se guarda queda congelado, y esa es la decisión importante.** El
monto de la jornada y la modalidad viajan **dentro del turno**, no se
recalculan desde la ficha del trabajador. Si en marzo se le sube el sueldo a
alguien, los turnos de noviembre no pueden cambiar solos: las cuentas de
meses cerrados dejarían de cuadrar.

**Los sueldos los propone el servidor, no el navegador.** Un turno sin
montos los hereda de la ficha al guardarse (`guardarEquipoDelDia`). Así el
encargado puede confirmar y corregir sin que su pantalla reciba nunca la
tabla de sueldos del equipo entero — que no necesita, y que no es dato suyo.
Con montos ya escritos manda lo que venga: ahí el monto es un hecho del día
y no una propuesta.

Un descuento mayor que la jornada deja el día en **cero, nunca en negativo**.
Si de verdad hay que cobrarle algo a alguien, eso no es un turno con monto
negativo, es otra conversación.

### Los ajustes son varios, y cada uno con su motivo (2026-10-23)

Lo pidió el cliente con el ejemplo exacto: *"extra positivo por hora extra y
extra negativo por adelanto"*. Con un solo ajuste había que sumarlos a mano
y escribir un motivo que explicara los dos, o sea perder justo lo que el
ajuste sirve para dejar: **el porqué de cada peso**, para quien revise ese
pago un mes después.

Se guardan en las **dos columnas que ya existían** —`Ajuste` y `Motivo del
ajuste`— como dos listas en paralelo separadas por `|`. Se decidió así sobre
abrir una pestaña nueva por una razón concreta: el caso corriente es **uno**,
y entonces la celda se ve exactamente como antes (`-5000` · `llegó tarde`),
así que **lo ya escrito se sigue leyendo sin migrar nada** y la planilla
sigue siendo editable a mano por alguien que no sepa de esto. Con dos dice
`5000|-20000` · `hora extra|adelanto`, que también se entiende.

**Manda la lista de montos**: si alguien edita una celda y no la otra, los
motivos que falten se leen vacíos en vez de desalinear los pares. Y el
separador se saca de los motivos al guardar, porque un motivo con `|`
partiría su propio ajuste en dos al volver a leerlo.

#### El ajuste se agrega desde la línea de la persona (2026-10-30)

**Estaban, y el cliente no los encontraba**, que a efectos prácticos es lo
mismo que no tenerlos. Lo dijo así: *"hay que ponerle un ojo al tema de
horas extras, que era pensado con comentario para definir por qué se suma o
resta un monto y que puedo agregar distintos montos. Eso en esta vista no lo
veo, y no sé si se nos perdió en el camino"*. Y el caso que dio es el de
todos los días: llegó dos horas tarde y hay que descontarle, se le adelantó
plata de la caja, le toca más por feriado, por hora extra o por haberlo hecho
muy bien.

Dos causas, las dos arregladas:

- **Estaban en la tabla de abajo de la ventana del día**, y quien planifica
  mira la parte de arriba. Ahora cada persona tiene un **`+ Ajuste`** en su
  línea; **es el mismo ajuste, no una segunda forma de anotar lo mismo**, y
  el cursor se va hasta el campo —que está más abajo— porque si no el botón
  parecería no hacer nada. La línea muestra además lo que suman, con el signo
  adelante: **−$18.000**, no `$-18.000`, que se lee como un error de tipeo
  justo donde importa saber si se suma o se resta.
- **La ficha decía "Hora extra" y parecía el lugar.** Ahí no hay ningún
  motivo que escribir porque ese campo es **cuánto vale una hora extra de esa
  persona**, de costumbre, no cuánto se le pagó un sábado. El bloque Pago de
  la ficha ahora lo dice con todas sus letras y manda al día.

#### Los días pasados se editan, y eso es a propósito

Lo pidió confirmado el cliente: *"siempre puede ser que necesito agregar o
cambiar algo en una fecha que ya está en el pasado… por lo menos poder
revisarla"*. En `/turnos` se llega a cualquier mes con *Mes anterior*, se
abre cualquier día y se revisa. **Un día abierto se edita; uno cerrado se
corrige** (desde el 2026-11-03): el administrador o quien paga aprieta
*Corregir este día* y guarda con un motivo, y el día sigue cerrado. Ver "Un
día cerrado no se edita: se corrige".

Lo que el panel no hace, y conviene tenerlo claro: **si ese día ya se pagó,
el arreglo es con la persona**. Acá queda anotado el porqué, con su monto y
su motivo, para que la próxima planilla lo recoja.

### Por turno o contratado (2026-10-21)

Lo pidió el cliente porque **los contratados se comportan distinto**:

- **Por turno** — se le paga por jornada trabajada, y cada turno suma al
  costo del día.
- **Contratado** — tiene sueldo, y ese sueldo no sale de acá. Sus turnos
  **no suman jornada**: contarlos sería pagar dos veces lo mismo, una en la
  liquidación y otra en la caja del sábado. Sí se le anotan **horas extra y
  ajustes**, que son del día y se pagan aparte.

La celda en blanco es **Por turno**, para que las fichas escritas antes de
esta distinción sigan significando lo mismo. La modalidad se congela en el
turno junto con el monto, y además explica por qué una fila vale cero:
"contratado" se entiende, un cero pelado parece un error.

El total del día se muestra como **"por turnos de este día"** y los
contratados se cuentan aparte, con su propia glosa.

### La ficha, desde el día: crear y completar sin salir (2026-10-23)

El desplegable de cada puesto tiene debajo **+ Nuevo trabajador**, y cada
persona ya asignada tiene al lado un **ficha**. Las dos abren **la misma
ventana**, porque es el mismo formulario: lo único que cambia es si la
persona ya existe. En `/extras` es igual, con los colaboradores.

Existe porque sin él la lista vacía era un callejón: no se podía planificar
sin irse a `/equipo`, agregar a alguien, volver y empezar de nuevo. **Lo que
crea no es un caso especial**: queda en la lista como cualquier otro.

**Y desde el 2026-10-23 pide también los datos de pago** —teléfono, montos,
correo del comprobante y cuenta bancaria—, al crear y al editar. Antes no:
el argumento escrito era que crear a alguien en mitad de la planificación es
apurado y un número de cuenta mal tecleado no conviene apurarlo. Suena
razonable y no resistió el uso. El cliente lo dijo sin rodeos —*"aún no
puedo agregar los datos personales de las actividades extras"*—: los campos
existían, pero **solo en `/equipo` y en `/extras`**, y quien arma un sábado
no pasa por ahí. Resultado: fichas a medias y la planilla del pago semanal
sin cuentas. Ahora se piden donde se está trabajando, *"y así todos los
colaboradores están completos directo"*.

**El nombre no se edita desde el día, a propósito.** Los turnos y las
actividades ya guardadas apuntan a la persona por su nombre; renombrarla
desde la ventana de un día dejaría los otros días apuntando a nadie. Eso se
hace en `/equipo` o en `/extras`, que es donde el panel avisa del daño
(`sinFicha()`).

Va por `POST /api/equipo/trabajador` para crear y `PATCH` para editar —y sus
gemelos en `/api/extras/colaborador`—, que tocan **una fila** en vez de
guardar la lista entera. No es un detalle: la pantalla del planificador no
tiene la lista completa en la mano —puede estar desactualizada— y mandarla
entera sería arriesgarse a pisar el cambio de otra persona. Si el nombre ya
existe no falla: devuelve el que hay y lo dice.

**Lo que un encargado no recibe, tampoco lo puede pisar.** Su ventana no
trae montos ni cuenta bancaria, y el `PATCH` conserva los que ya estaban en
vez de escribir lo que venga: si no fuera así, que un encargado corrigiera
un teléfono borraría el sueldo y la cuenta de esa persona.

**Dos ventanas abiertas a la vez obligaron a arreglar `Dialogo`**: las dos
escuchaban Escape en el documento, así que una tecla cerraba las dos de
golpe y se perdía lo escrito en la de atrás. Ahora hay una pila y solo
responde la de encima.

### La planilla semanal, el link que se manda al grupo

En el calendario, junto al rango de cada semana, **Enviar planilla semanal**
copia un link a `/semana/<llave>?semana=<lunes>`.

**Muestra lo mínimo para organizarse**: quién trabaja cada día en qué
puesto, a qué hora abre, cuánta gente se espera y cuántas reservas son.

**Y nada más: ni un peso, ni un menú, ni un nombre de cliente.** Está hecho
con la idea de que va a circular más de lo que uno quisiera. Lo que un
trabajador necesita de su propio día —los menús que hay que preparar, lo que
gana— vive en **su link personal**, que es de una sola persona. Separarlos es
justamente lo que permite mandar este sin pensarlo dos veces.

- La llave vive en `Config` (`token_planilla`) y **no se genera sola**: que
  exista un link que abre sin contraseña tiene que ser decisión de alguien.
  Se crea al apretar el botón la primera vez.
- **La manda el encargado, no solo el administrador** (2026-10-29, lo pidió
  el cliente). Mandar la planilla es parte de organizar la semana, que es su
  trabajo, y el link **no le abre nada**: esa página muestra menos de lo que
  ya ve en el panel. Antes el botón estaba a la vista para los dos pero
  crear la llave era de `links`, o sea del administrador, así que a un
  encargado le fallaba justo la primera vez — el peor momento. Ahora crear
  es del permiso `planilla`.
- **Renovarla invalida todas las copias** que anden dando vueltas, que es lo
  que hay que hacer cuando alguien deja el equipo. El costo a asumir: también
  deja de servir el link de quien sí trabaja, así que hay que volver a
  mandarlo.
- **Renovar también es del encargado**, por decisión del cliente ese mismo
  día. El primer corte dejaba renovar con el administrador —invalidar las
  copias de todo el equipo suena a administrar una credencial—, pero quien
  se entera de que alguien se fue, y quien va a tener que volver a mandar el
  link, es el mismo encargado: partir ese trabajo en dos personas era
  dejarlo a medias. **Quitarlo sí se queda en `links`**: renovar deja la
  planilla andando con un link nuevo, quitarlo la apaga.
- **El botón de renovar estaba sin hacer hasta el 2026-10-29.** La API
  aceptaba `renovar` y `quitar` desde el primer día, pero no había dónde
  apretarlo: ni el administrador podía. Hoy es una línea chica bajo los
  botones del calendario, visible **solo cuando ya hay una llave creada**, y
  **pide confirmación**, porque es el único botón de esa pantalla que rompe
  algo que ya estaba andando.
- Muestra solo los días **con alguien asignado**: siete columnas para un
  negocio que abre dos es una tabla llena de huecos, y esto se lee en un
  teléfono.
- **La columna del puesto queda fija al desplazar de lado** (2026-11-01, lo
  pidió el cliente): *"con un equipo tan grande, si no, no se va a
  entender"*. Con nueve puestos y tres días la tabla no cabe en un teléfono,
  y al correrla uno queda mirando una columna de nombres sin saber de qué
  puesto son — que es lo único que esta tabla viene a decir. Dos detalles de
  implementación: la celda fija **lleva su propio fondo** (`bg-tinta`), sin
  el cual los nombres se verían por debajo, y **su línea de corte es un
  `shadow` y no un `border`**, porque con `border-collapse: collapse` el
  borde de una celda fija se va con el desplazamiento. La caja que desplaza
  lleva `relative`, por lo mismo que los calendarios de celdas.
- **Se evaluó además agrupar los puestos por área —cocina, barra, servicio—
  y pintarlos**, y el cliente lo descartó el mismo día: *"chao con esa
  tarea, fijada columna 1 se soluciona igual"*. Queda anotado para que a
  nadie le dé por reponerlo sin que lo pidan. Si alguna vez se hace, el área
  es **dato del negocio**: va como columna de `Puestos`, editable en
  `/equipo`, no mapeada en el código — renombrar un puesto no puede dejarlo
  sin área.
- **El cuerpo va a 16px y no a los 14 del resto del panel** (2026-11-01, lo
  pidió el cliente: *"está muy, muy chica las letras"*, mirándola en el
  celular). Esta página no es el panel: **es un link que se abre en un
  teléfono, de pie y a un brazo de distancia**, para contestar "¿a quién me
  toca hoy?". Los rótulos —el encabezado *Puesto* y la bajada con la hora y
  la gente— subieron de 12 a 14. Lo que sobra de ancho se resuelve
  desplazando, que ya funciona con la columna fija.
- Un nombre **tachado** es alguien que no llegó ese día.
- Como `/mi/`, no dibuja la barra del panel — **pero sí hereda el tema**, y
  desde el 2026-11-01 eso significa que abre en claro sin que nadie elija
  nada. Ver "El interruptor".

### Lo que ve cada quien, de un vistazo

| | Planilla semanal | Link personal |
|---|---|---|
| Quién trabaja, en qué puesto | toda la semana | solo sus días |
| Personas y reservas del día | sí | sí |
| Menús a preparar | **no** | sí |
| Plata | **no** | solo la suya |
| Actividades extras (jinetes, pintacaritas) | **no** | **no** |
| A quién se manda | al grupo | a una persona |

### Los hooks van todos arriba, antes de los `return` (2026-10-22)

**La página del día estuvo caída y se vio como un "Application error" pelado.**
`DayView` tiene dos `return` tempranos —el aviso de error y el "Cargando…"— y
dos `useMemo` quedaron debajo de ellos. En la primera pasada, con las reservas
todavía sin llegar, esos dos hooks no corrían; en la segunda sí, y React tumba
el árbol completo con el error #310 (*rendered more hooks than during the
previous render*).

Vale la pena tenerlo escrito por **cómo se ve el fallo**, que es lo que lo hace
caro: una pantalla negra con una línea de texto y un número de error minificado,
sin nada que apunte al archivo. No se parece en nada a su causa.

La regla, entonces: **en un componente, todos los hooks van antes del primer
`return`.** Lo que va debajo son constantes derivadas, no hooks.

### Un componente declarado dentro de otro se lleva el foco (2026-10-23)

La hermana de la regla anterior, y se vio en la misma semana: **en `/equipo`
no se podía escribir un nombre.** Se tecleaba la primera letra y el foco se
iba a `body`; el resto se perdía en el vacío.

La causa es una línea que parece inofensiva: `Campo` —el rótulo encima del
input— estaba declarado **dentro** del componente. Una función nueva en cada
dibujado es, para React, **otro tipo de elemento**: desmonta lo que había y
monta uno nuevo. Con un `input` adentro, eso es perder el foco a cada letra.

Vale tenerlo escrito porque el síntoma no se parece a la causa —se lee como
un problema del teclado o del navegador— y porque llegó con el cambio a
tarjetas, o sea con un cambio puramente visual. La regla: **un componente se
declara al nivel del módulo, nunca dentro de otro componente.** `Campo` vive
hoy en su propio archivo, `Campo.tsx`, y lo importan las cuatro pantallas
que lo usan.

**El mismo día apareció el hermano en el guardado**: para un encargado, la
respuesta de `PUT /api/equipo` no trae `puestos` —no los puede cambiar—, y
la pantalla los tomaba igual. Con eso `puestos` quedaba en `undefined` y
toda la página caía al "Cargando…" del primer `return`: un guardado que
salía bien se veía peor que uno que falla. Ahora solo se reemplaza lo que el
servidor dice haber guardado.

### La propina (2026-10-22)

**Se reparte en partes iguales entre quienes vinieron ese día y participan.**
Esa es la regla que dio el cliente, y la excepción que pidió es una casilla
por persona en `/equipo`: quien la tiene desmarcada sigue en la planilla de
trabajo pero fuera del reparto.

**La casilla viene marcada por defecto** —en la planilla, la celda en blanco
es "sí"— porque la regla es que participa todo el equipo; no entrar es la
excepción, y una excepción se marca.

El monto lo pone un encargado **en la ventana del día**, junto con la
asistencia: escribe el **total** y el panel lo reparte. No hay que calcular
nada a mano.

**Se llega por dos puertas y las dos dan al mismo campo** (2026-10-22). En la
página del día, el bloque Equipo muestra siempre una línea "Propina del día",
con el monto repartido o un **sin anotar**, y su botón abre la ventana del
día con el cursor puesto en ese campo. No es un segundo formulario: es el
mismo, y se guarda en el mismo lugar.

El motivo es que se llega a ese día por los dos lados —a cerrar el turno, o a
acordarse de la propina— y la propina vivía al final de una tabla dentro de
una ventana que hay que abrir, o sea invisible hasta que alguien supiera que
estaba ahí. Por lo mismo la línea aparece **desde que hay alguien asignado**,
no solo cuando ya se pasó lista: un "sin anotar" es lo que hace que se note
que falta.

**La regla vive en una sola función, `repartirPropina()`.** El cliente avisó
que puede cambiar, así que cambiarla es tocar ahí y nada más — no hay un
segundo lugar donde la división esté escrita.

Decisiones que vale la pena tener escritas:

- **La propina NO es sueldo y no entra en `pagoDe()`.** Esa plata no sale del
  negocio, pasa por él: meterla en el total haría que el costo de un sábado
  subiera porque los clientes dejaron más propina, y volvería imposible
  contestar "¿cuánto me costó el equipo?". Va en su propia columna en el
  informe, en la planilla descargable y en la vista del día.
- **Se guarda lo repartido, no el pozo.** Cada turno lleva la parte de esa
  persona. Así cambiar después quién participa no reescribe lo que ya se
  entregó — el mismo criterio que los montos de la jornada. El total del día
  se recupera sumando las partes.
- **Se reparte hasta el último peso.** Dividir 100.000 entre tres da 33.333 y
  sobran 2: en vez de perderlos o dejar decimales que nadie entrega en
  efectivo, se le da un peso de más a los primeros. La suma de las partes es
  siempre exactamente el total.
- **Venir y participar son dos condiciones distintas**, y las dos se piden.
  No venir es un hecho del día; no participar es una decisión sobre la
  persona.
- **Quien todavía no tiene ficha participa.** Lo más probable es que sea
  alguien recién agregado, y dejarlo fuera en silencio sería peor que
  incluirlo de más y que alguien lo corrija.
- **En el link personal sí va sumada**, porque para quien la recibe es todo
  lo mismo, pero mostrada aparte: "$30.000 + $12.000 propina".

### El informe del equipo, por semana o por mes (2026-10-21)

`/informe`, solo administrador. Por cada persona del periodo: días que vino,
jornadas, horas extra, ajustes y total. Abajo, el total del periodo.

**La descarga es el punto, no un extra.** Quien paga tiene que juntar la
información de todos y pasarla a quien corresponda, y que esa pega sea
copiar una tabla a mano es justo lo que esto viene a evitar. Por eso el CSV
trae el **detalle día por día con el motivo de cada ajuste**, no los totales:
los totales se miran en pantalla, el detalle es lo que se entrega.

**Desde el 2026-10-22 trae además las actividades extras y las cuentas
bancarias**, en su propia tabla en pantalla y en el mismo archivo al
descargar: un solo pago a la semana, con cada fila diciendo si es equipo o
actividad extra. Ver "Las actividades extras".

**Semana, mes y rango libre son el mismo cálculo.** Por dentro todo es un
rango de fechas (`informeDelPeriodo`), así que no hay tres versiones de la
misma suma esperando a desalinearse. `rangoDelPeriodo()` distingue semana de
mes por el largo del texto: `AAAA-MM` es un mes, `AAAA-MM-DD` es la semana de
ese lunes. El **rango libre** (2026-10-22) lleva sus dos fechas aparte,
porque es justamente lo que no tiene nombre: una quincena, un fin de semana
largo, lo que quedó pendiente de pagar. Si las fechas vienen al revés **se
ordenan**, en vez de devolver un informe vacío que parece que no hubo turnos.

**Y por día** (2026-11-12, lo pidió el cliente): *Por día · Por semana · Por
mes · Otro rango*, cuatro botones de 44px con el elegido teñido de dorado.
Por día es **una fecha y nada más** —el campo de fecha con ◀ ▶ para pasar al
día anterior o al siguiente, y el día en palabras al lado— y por dentro es
el mismo rango, con desde y hasta iguales. Parte en hoy; la descarga se
llama `…-dia-AAAA-MM-DD.csv`. **Ojo con los pagos**: un pago anotado para la
semana no aparece al mirar uno de sus días (`cuentaEnPeriodo()` pide que
quepa entero), igual que pasa con un rango de tres días.

**Muestra a quien no vino y a quien quedó sin marcar, con total cero.** Una
persona que desaparece del informe se lee como que no trabajó, y lo que pudo
pasar es que nadie cerró ese día. Por eso además hay un aviso arriba cuando
quedan turnos sin pasar lista: el total está incompleto mientras tanto, y
conviene que eso se vea antes de pagar.

**Un contratado suma cero en jornadas** y lo dice en su fila, porque su
sueldo no sale de acá; lo que aparece son sus horas extra y ajustes.

### Dónde está la línea entre el encargado y el administrador, en la plata

Vale tenerla escrita porque no es obvia:

- **Los montos de un día son del encargado.** Los escribe él al pasar lista
  y los ve en la página de ese día. Es su trabajo.
- **El informe del periodo era del administrador**, con el argumento de que
  lo que el encargado necesita para cerrar un turno es el día que tiene
  delante y no el historial de sueldos de todo el equipo. **Desde el
  2026-11-01 el encargado también lo ve, y es provisorio** — ver abajo.

Esa pregunta se contestó el **2026-10-22**: sí es otra persona, así que
existe el rol **pagos** — que desde el 2026-11-01 **no es una cuenta más
chica que la del encargado, sino la misma más la plata**. Ver abajo.

#### El informe se afinó: el gerente mira, quien paga paga (2026-11-12)

Lo decidió el cliente, y cierra lo que la sección de abajo dejó abierta:
**el encargado ya no ve el informe**; **el gerente de operaciones sí, pero
no registra pagos ni copia datos de transferencia: solo marca la boleta
recibida**; quien paga y el administrador hacen todo.

- **`informe`**: administrador, gerente y quien paga. **`boleta`** (nuevo):
  los mismos tres, y es lo que pide `/api/informe/boleta`. **`pagar`** sigue
  siendo de administrador y quien paga.
- **Las cuentas bancarias solo viajan a quien paga**: `/api/informe` las
  recorta en el servidor, así que al gerente no le llegan ni a la pantalla
  ni a la planilla que descarga, que sale **sin las columnas del banco**.
  Es lo que la sección de abajo proponía hacer cuando se afinara la lista.
- En pantalla el gerente ve las líneas, el detalle y el estado de cada
  pago, y el botón **Falta la boleta / Boleta recibida**; no ve *Copiar*,
  *Pagado completo*, *Pago parcial* ni la transferencia masiva.
- Comprobado con Playwright como gerente y como encargado: el encargado ve
  *"Esta parte no es tuya"* y el menú ya no le ofrece Informe.

#### El encargado ve el informe, por ahora (2026-11-01) — reemplazado el 2026-11-12

Lo liberó el cliente en medio de una reunión, y dejó dicho que es un
intertanto: *"por ahora libéralo para encargado también… luego se define más
especificado cuál rol tiene qué derechos de ver"*. Queda anotado **como
decisión provisoria y no como la línea definitiva**, porque lo que había
antes tenía un argumento y ese argumento no se cayó, solo se postergó.

**Lo que hay que saber antes de dejarlo así**, y que no se ve en la tabla de
permisos: `/api/informe` devuelve de cada ficha **los datos de la
transferencia** —titular, RUT, banco, tipo de cuenta, número y el correo del
comprobante—, porque quien paga los necesita para hacer la transferencia sin
cruzar dos listas a mano. En pantalla no se muestran: lo que se ve es el
aviso de a quién le falta la cuenta. **Pero van en el CSV que se descarga**,
así que abrir el informe abrió también eso — y en todo el resto del panel las
cuentas bancarias son solo del administrador y de quien paga.

Comprobado con el arnés: la cuenta de encargado recibe `/api/informe` con
200 y los mismos turnos y cuentas que el administrador, le aparece
**Informe** en el menú, y la pantalla ya no le dice "esta parte no es tuya".

Si al afinar la lista se decide que el encargado vea sus cuentas pero no las
bancarias, el lugar natural es recortarlas en esa ruta según el rol, como
`/api/extras` ya hace con los montos habituales — no esconderlas en la
pantalla, que es dejar el dato viajando igual.

### El rol de pagos: el encargado, más la plata (2026-10-22, corregido el 2026-11-01)

**Nació como una cuenta mínima y el cliente lo corrigió.** El primer corte
le daba **una sola acción**, leer el informe, con el argumento de que juntar
las cuentas no necesita ver el calendario. Duró diez días. Lo dijo así:

> *"El encargado de pagos en verdad tiene que ver y tiene los mismos
> derechos que el encargado, pero él sí tiene adicionalmente los derechos de
> configurar o reescribir montos en estas filas y columnas de pago."*

Y tiene razón, porque el supuesto de atrás estaba equivocado: quien paga en
un negocio de este tamaño no es un contador externo que solo recibe una
planilla, es alguien de confianza que además opera. Entonces:

Y el 2026-11-01, en la misma conversación, lo terminó de ubicar: **es el
segundo rol más poderoso del panel**, el que *"puede hacer casi todo"*. Así
que la regla se escribe al revés, por lo que **no** puede, que es lo corto:

> **`pagos` puede todo menos dos cosas: las cuentas del panel y la
> mantención técnica.**

| | |
|---|---|
| **No puede** | `usuarios` — crear cuentas y cambiar roles · `mantencion` — Shopify a mano y el diagnóstico de la planilla |
| **Sí puede**, y el encargado no | registrar pagos · ver y editar los sueldos y cuentas bancarias de las fichas · los links personales · los puestos · la bitácora · los precios y la configuración |
| **Sí puede**, igual que el encargado | el calendario, las reservas, los turnos, las extras, los presupuestos, la planilla semanal |

Las dos que quedan fuera lo están por motivos distintos y conviene no
confundirlos:

- **Las cuentas del panel** porque ahí se decide **quién entra y con qué
  rol**. Una cuenta que pudiera editarlas podría ascenderse sola, y entonces
  no habría roles, habría un trámite.
- **La mantención** —consultar Shopify a mano, el diagnóstico de la
  planilla— porque es para arreglar el sistema, no para operarlo. No es
  cuestión de confianza: es que no es su trabajo, y el día que algo falle
  conviene saber quién estuvo tocando.

**La prueba se escribe como la lista de lo que NO puede**, y esa es la
parte que vale copiar: así, **cualquier permiso que se agregue mañana a la
tabla y no esté en esa lista, lo tiene**. Al revés —enumerando lo que sí—
cada permiso nuevo habría nacido fuera del rol sin que nadie lo decidiera,
que es justo cómo este rol terminó siendo más chico de lo que el cliente
quería y hubo que corregirlo dos veces.

**La prueba dejó de contar acciones y pasó a fijar la relación entre los dos
roles**: que `pagos` pueda todo lo del encargado, y que lo único que tenga
de más sea `pagar`. El conteo había que venir a corregirlo cada vez que la
tabla crecía, y una prueba que se corrige a mano cada vez deja de proteger.

**Se comprobó con las tres cuentas**, y lo que importa es la última línea:

```
                POST /api/informe   /menus  /config  /bitacora  /usuarios
pagos      → 200                      ✓        ✓         ✓      ✗ bloqueada
encargado  → 403                      ✗        ✗         ✗      ✗
admin      → 200                      ✓        ✓         ✓         ✓
```

Y abriendo la ficha de una persona en `/equipo`:

```
pagos      Pago ✓  Transferencia ✓  botón de link ✓  Administrar puestos ✓
encargado       ✗                ✗                ✗                     ✗
admin           ✓                ✓                ✓                     ✓
```

El encargado **recibe 403 llamando la API directo**, no es que se le esconda
el botón: el permiso se comprueba en la ruta, que es la regla de este panel.

#### Dos cosas que no cambiaron, y conviene que se note

- **El redirect de `/` a `/informe` del middleware quedó sin usarse.** Era
  para la cuenta de pagos cuando no podía ver el calendario; ahora entra por
  la puerta de siempre. Se deja porque la guarda sigue siendo correcta para
  cualquier rol que mañana tenga el informe y no el calendario, y porque es
  un `if` que no se cumple.
- **`/api/informe` sigue devolviendo de las fichas solo los datos de la
  transferencia**, sin sueldos habituales ni tokens. Eso no cambió y no es
  un olvido: lo que se paga es lo que quedó congelado en cada turno. Los
  sueldos de la ficha los ve ahora en `/equipo`, que es donde se editan.


#### `sueldos` y `links` son dos permisos, y antes eran uno solo

El cliente remató la conversación con una frase: **"que vea también los
sueldos de las fichas"**. Suena a abrir una condición, y abrirla habría
estado mal — ahí está lo que vale guardar.

**`esAdmin` estaba haciendo de dos cosas a la vez.** La misma condición
escondía:

- **los montos habituales y la cuenta bancaria** de una ficha, que son
  plata, y
- **el token del link personal**, que es una credencial.

No tienen nada que ver. Abrirle `esAdmin` a la cuenta de pagos para que
viera los sueldos le habría entregado de paso **los links personales de
todo el equipo** — y esos son del administrador justamente porque con uno
se entra a ver lo de una persona sin contraseña.

Por eso se partió en dos:

| Permiso | Qué gobierna | Quién |
|---|---|---|
| **`sueldos`** | modalidad, jornada, valor hora, propina y cuenta bancaria de la ficha | administrador y quien paga |
| **`links`** | crear, copiar, renovar y quitar el link personal | administrador y quien paga |

> **Desde el 2026-11-23, crear, copiar y renovar van en `enviarLink`**, que
> tienen también los dos encargados; `links` quedó para quitarlo y para los
> links de vendedores y socios. Ver "Los encargados mandan el link personal".

**Hoy los tiene el mismo par de roles, así que no discriminan entre ellos
—el cliente terminó dando los dos— y se dejan separados igual.** Son cosas
distintas: uno es plata y el otro una credencial. La costura queda para el
día que un rol necesite lo uno sin lo otro, que es exactamente lo que no se
podía hacer mientras eran `esAdmin`. Lo que sí separan hoy es al
**encargado**, que no tiene ninguno de los dos.

**Y de paso se fue `esAdmin` de la interfaz de `/equipo`.** Gobernaba tres
cosas sin relación —la plata, el link y la lista de puestos— así que la
pantalla manda ahora tres banderas, una por permiso. Cambiar quién ve qué
es tocar la tabla de permisos y nada más.

- **Vale para las dos pantallas y para las dos puntas.** `/api/equipo` y
  `/api/extras` recortan por `sueldos` al devolver, y **descartan por lo
  mismo al guardar**: quien no recibe un monto tampoco lo puede pisar, que
  es la regla de siempre acá. El token se recorta por `links` (`verLinks`).
- **El texto de arriba de `/equipo` —"dentro de cada trabajador puedes
  copiar su link personal"— se muestra solo a quien tiene `links`.**
  Prometerle algo a quien no lo va a encontrar es peor que no decir nada.
- ~~Una prueba fijaba que `pagos` tuviera `sueldos` y **no** `links`~~ —
  **ya no**: ese mismo 2026-11-01 el cliente le dio también los links a
  quien paga (*"él gestiona al equipo, a él le van a pedir el link"*). Hoy
  la prueba fija lo contrario, que `pagos` solo no puede `usuarios` ni
  `mantencion`. La tabla de abajo es del primer corte, cuando pagos todavía
  no veía el link.

Comprobado con las tres cuentas contra la planilla falsa:

```
pagos      verSueldos ✓  jornada 30.000  cuenta ✓  token ✗   ve Pago y Transferencia, no el link
encargado  verSueldos ✗  jornada 0       cuenta ✗  token ✗   no ve ninguno de los dos
admin      verSueldos ✓  jornada 30.000  cuenta ✓  token ✗*  ve los tres
```

*El token sale vacío también para el admin cuando la persona todavía no
tiene link creado, que es el caso de la prueba.

### Rol para lo que se hace, alcance para dónde (2026-11-11)

Regla de diseño, acordada con el cliente: **pocos roles fijos para *qué*
puede hacer alguien, y configuraciones de alcance para *dónde* o *sobre
qué*.** Antes de crear un rol nuevo hay que preguntarse si es un rol de
verdad o un rol que ya existe con otro alcance.

- **Por qué**: mezclar las dos cosas multiplica los roles. "Vendedor Lo
  Pirque", "vendedor Calicanto" y "vendedor de los dos", y después lo mismo
  para encargado y pagos: con dos empresas y cuatro roles serían doce, y
  cada permiso nuevo habría que repartirlo doce veces.
- **El panel ya lo hacía sin nombrarlo**: el vendedor es un rol más una
  regla de alcance —solo toca lo que anotó o cotizó él
  (`puedeTocarReserva()`, `puedeTocarPresupuesto()`)—, y esa regla vive al
  lado de la tabla de permisos, no dentro de ella. La empresa de una cuenta
  es el mismo tipo de cosa.
- **El límite**: el alcance no son permisos sueltos por persona. Casillas
  de "éste sí ve el informe, éste no cierra el día" en cada cuenta serían
  una jungla: nadie sabría qué puede alguien sin abrir su ficha, y la
  explicación de los roles (`roles.ts`) dejaría de decir la verdad. Lo que
  se hace lo dice el rol; el alcance solo acota dónde.

### La vista gerencia: ve todo, edita lo de su rol (2026-11-11)

Idea del cliente, y es la regla de arriba aplicada: **no es un rol, es un
agregado de la cuenta**. Se marca en *Cuentas* con el botón **+ Vista
gerencia** (columna `Vista gerencia` de `Usuarios`, al final; en blanco es
**no**, al revés que `Activo`).

- **Ve todo el panel** —calendario, reservas, recepción, equipo con sus
  sueldos, extras, cotizaciones, clientes, productos, configuración, informe
  y bitácora— y **edita solo lo de su rol**.
- **No ve** las cuentas y contraseñas, la mantención ni los links personales
  (`NO_SE_LEE_CON_GERENCIA`): no es información, es acceso.
- **Cómo funciona**: `puedeVer(rol, accion, gerencia)` en `auth.ts`. Los
  `GET` de las rutas piden `exigirVer()`; todo lo que escribe sigue con
  `exigir()`, o sea con el rol, y su 403 dice *"Con vista gerencia ves esto,
  pero tu rol (X) no lo puede cambiar"*. El `PUT` del equipo y de las extras
  ya descartaba los sueldos que el rol no puede pisar, así que verlos no
  abre escribirlos.
- **Viaja firmada en la sesión**, como el rol: vale desde la próxima vez que
  esa persona entre. La barra lo dice con la pastilla *👁 Vista gerencia*, y
  una pantalla que solo se mira por ella lleva arriba *"acá solo miras"*.
- **Las pantallas que se miran por la gerencia se apagan** (2026-11-11, lo
  pidió el cliente). El rol y la vista gerencia bajan del layout en un
  contexto (`SesionCliente.tsx`), y cada pantalla pregunta
  `usarSoloMira(accion)`: con vista gerencia y el rol sin ese permiso,
  **los campos van en un `<fieldset disabled>`** —el mismo de un día
  cerrado— y **los botones que escriben no se dibujan** (agregar, guardar,
  desactivar, cotizar, cerrar el día, Llegó / No vino). Lo que sirve para
  mirar sigue vivo: abrir fichas, cambiar de mes, filtrar, buscar, girar a
  *Reservas*. Cubre `/equipo`, `/turnos` y la ventana del día, `/extras`,
  Productos, Configuración, Cotizaciones (la ventana queda en solo lectura
  como la de otro vendedor), Clientes, Recepción y el calendario.
- **El aviso va una vez**: en las páginas lo dice la barra de arriba; dentro
  de una ventana, una franja propia (`AvisoSoloMira`); y en `/equipo` el caso
  parcial del encargado —edita las fichas, no el pago ni la cuenta—.
- **El pago y la cuenta de una ficha se ven y no se cambian** sin `sueldos`
  (`usarSoloMira('sueldos')`), en `/equipo`, `/extras` y las fichas que se
  abren desde un día. Antes se podían escribir y el servidor las descartaba
  callado.
- El servidor sigue siendo la protección: esto solo decide qué se dibuja.
- Al administrador no le suma nada: ya ve todo, y no se guarda.

### Ver como otro rol (2026-11-12)

Lo pidió el cliente: el administrador puede mirar el panel **como lo ve otra
cuenta** —encargado, pagos, vendedor o anfitrión— y volver cuando quiere.
**👁 Ver como…** está en la barra, junto al nombre, solo para el
administrador; abre una ventana con un botón grande por rol y su frase de
`RESUMEN_ROL`.

- **Va en la sesión firmada**, no en el navegador: `/api/sesion/ver-como`
  firma de nuevo el token con `como`, y `leerSesion()` devuelve `rol` = el
  rol que se mira y `rolReal` = `admin`. Así **todo obedece al rol mirado
  sin tocar nada más**: el menú, el middleware (como anfitrión entra directo
  a `/recepcion`), las pantallas y el permiso de cada ruta (como vendedor,
  `/api/equipo` responde 403).
- **Solo vale sobre una sesión de administrador y hacia un rol de la lista**
  (`ROLES_VER_COMO`); cualquier otra cosa se ignora al leer. La ruta mira el
  rol **real**, así que la vuelta siempre está abierta.
- **Quita, no agrega**: se puede lo que ese rol puede. Lo que se haga queda
  en la bitácora con el nombre del administrador y *"admin (viendo como
  vendedor)"*; pasar a otro rol y volver también se anotan.
- **Mientras mira, una franja dorada va arriba en todas las pantallas**
  —*👁 Estás mirando el panel como Vendedor* con **↩ Volver a
  administrador**—: es la única puerta de vuelta, y tiene que estar aunque
  el menú de ese rol sea una sola pastilla.
- **No alarga la sesión** (el token nuevo vence cuando vencía el anterior)
  y no lleva vista gerencia: se ve el rol tal cual.
- **El riesgo es prestar el aparato** (lo revisó el cliente el mismo día).
  Nadie puede subirse de rol con esto —el `como` va firmado y solo vale
  sobre una sesión de administrador—, pero quien tome un teléfono que
  quedó *viendo como anfitrión* vuelve a administrador con un toque y sin
  contraseña, y lo que haga queda a nombre del administrador. Por eso:
  - **Una vista dura como máximo una hora** (`DURACION_VER_COMO`, lo corta
    `firmarSesion()`, así que no se puede pedir una más larga). Pasada la
    hora la cookie vence y hay que **entrar de nuevo**: no vuelve sola a
    administrador. La franja dice a qué hora se cierra. Volver antes
    recupera el vencimiento que tenía la sesión de administrador (`vuelta`
    en el token, `expiraReal` al leerlo).
  - **La ventana lo dice antes de elegir**: *"Es para revisar, no para
    pasarle el aparato a alguien"*; quien vaya a usar el teléfono entra con
    su propia cuenta.
  - **Pedir la contraseña para volver se evaluó y no se hizo**, por decisión
    del cliente: dentro de esa hora el riesgo sigue abierto, a sabiendas.
- Con "ver como vendedor", "lo suyo" son las reservas y cotizaciones que
  anotó el propio administrador.

### Rectificar una reserva el día del servicio (2026-11-12)

Lo pidió el cliente: *"puede pasar que una reserva viene con 2 personas
menos… o 2 personas más… el encargado debería tener la posibilidad de
rectificar esta reserva para que después cuadre con lo que se ingresa a
Fudo… que tenga que documentar estos cambios obligatoriamente"*. Lógica en
`lib/rectificacion.ts` (pura, con pruebas), rutas `/api/reservas/rectificar`
(POST rectifica, DELETE deshace) y `/api/reservas/aprobar`, ventana
`RectificarReserva.tsx`.

- **Editar y rectificar son dos cosas.** Editar es cambiar lo pactado, y lo
  hace quien la anotó. Rectificar es anotar lo que pasó en la mesa —cuántos
  llegaron, qué menús, un descuento— **desde la apertura del día**
  (`yaAbrio()`, la misma hora de la recepción) y sobre **cualquier reserva**
  del día, con el permiso `rectificar` (administrador, gerente, encargado y
  quien paga). Un día cerrado se rectifica como corrección.
- **El encargado ya no edita la reserva que anotó otra persona**
  (`puedeTocarReserva()`): la suya y las sin dueño —Shopify, las de antes—
  sí. La de otro vendedor la rectifica desde la apertura, y antes la
  pantalla dice *"Se rectifica desde las 13:00 del día"*.
- **Se guarda aparte** —`Personas reales`, `Menú real`, `Descuento`,
  `Rectificación`, `Aprobación`, al final de `Reservas`, se agregan solas—.
  Shopify (`camposDeShopify()`) y la cotización no las tocan; si pisaran
  las columnas de la reserva, la rectificación se borraría sola.
- **Cambia los números del día** (lo decidió el cliente): la ocupación usa
  `personasEfectivas()` y lo que hay que preparar `menuEfectivo()`, a través
  de `ocupacionDe()` y `menusDe()`. La reserva original se sigue viendo
  (*reservó ~~6~~*, *Reservó: 6 × Tradiciones*).
- **La caja de Fudo usa lo rectificado** (`comoIngresar()`): los menús
  servidos a precio del local, lo acordado por persona si es de una
  cotización, el descuento con su monto, y si ya pagó, cuántos cobrar aparte
  o que lo pagado de más no se devuelve desde acá.
- **La ventana son cuatro preguntas con botones**: ¿cuántos llegaron? (con
  *Usar lo de la recepción*), ¿qué se sirvió? (− y + por menú, y una línea
  verde o ámbar si calzan con las personas), ¿hubo descuento? (los estándar
  de Configuración u *Otro*), y **¿por qué?** —motivo y un comentario de al
  menos 10 letras, obligatorios—. Abajo, *Así queda en Fudo*, con la misma
  función que el servidor. Los avisos: pagó y llegaron menos (no se devuelve
  desde acá), pagó y llegaron más (cobrarlos aparte), viene de una
  cotización (el contrato no cambia), se pasa del cupo, descuento por
  aprobar. **Un cambio grande** —más de 5 personas o un descuento sobre el
  tope estándar— pide una segunda confirmación.
- **Los descuentos: el encargado da los estándar** (5, 10, 15 de
  Configuración); cualquier otro queda **por aprobar** (`aprobar`: gerente,
  quien paga y administrador). Mientras tanto no cuenta y Fudo dice que no
  se ingrese. Quien puede aprobar, al rectificar, lo deja aprobado.
- **Dónde se ve**: en la línea cerrada ✎ (o ⏳ si hay descuento por
  aprobar); abierta, una tarjeta con qué cambió, quién, cuándo y por qué,
  *Aprobar N% / Rechazar* para quien aprueba, y *Deshacer la
  rectificación* (quien la hizo o quien aprueba, con motivo). Arriba de la
  lista del día y de la portada, *⏳ Descuentos por aprobar* para quien
  aprueba. Todo queda en la bitácora.
- **Lo que falta**: listar las rectificadas en la confirmación de cerrar el
  día, para revisarlas contra Fudo antes de cerrar.

**Y el filtro 👤 Mías** (2026-11-12, lo pidió el cliente) junto a *Todas ·
Pagadas · Abonadas · Sin pagar*: de un toque, solo las que anotó o vendió
esta cuenta (`esSuya()` con `Anotada por` y el vendedor de la cotización).

### La mesa: agregados y valor final (2026-11-17)

Lo pidió el cliente: *"pasa mucho que viene una reserva, comen los menús,
pero vienen dos personas más o un niño más que come a la carta… y además
poder en la misma instancia agregar el valor total final de esta mesa"*,
para que la gerencia pueda compararlo con Fudo. Lógica en `lib/mesa.ts`
(pura, con pruebas) y la pieza `MesaReserva.tsx`, **la misma en la
Recepción y en la página del día**.

- **Quién y cuándo**: quien tiene `asistencia` —la anfitriona, el
  encargado de turno, **el encargado de operaciones** (lo pidió el cliente
  el mismo día), quien paga, la gerencia general y el administrador—, en la
  Recepción o en la página del día, **desde la hora de apertura**
  (`yaAbrio()`, las 13:00 si el día no dice otra) y con el día sin cerrar.
  La anfitriona, solo hoy. Va por el mismo `PATCH` de la recepción
  (`DE_LA_ENTRADA` sumó `agregados` y `valorFinal`).
- **Agregados**: la gente que se sumó, cada uno con un menú o **a la
  carta**. Columna `Agregados`, con el formato de los menús: *"1 ×
  Tradiciones + 2 × A la carta"* (`escribirAgregados()`). Las opciones son
  los menús de la reserva, los del formulario de reserva y *a la carta*
  (`opcionesParaAgregar()`). Se eligen con − y + (`ElegirAgregados`).
- **Al apretar *Llegó* con más gente**, la misma pregunta dice *¿Qué comen
  los 2 de más?* y no deja guardar hasta repartirlos (*Falta decir qué comen
  1*). Quedan como agregados, **sin aviso** al jefe de turno: ya están
  anotados. Con menos gente, el aviso de siempre.
- **El valor final**: el total de la cuenta de la mesa en Fudo, **con lo ya
  pagado incluido** (lo decidió el cliente). Columna `Valor final`; quién y
  cuándo, en `Mesa cerrada`, que pone el servidor. Las bebidas y la carta no
  se registran producto por producto: basta el total.
- **Se guardan con un botón que dice lo que pasa** (*✓ Guardar · 2
  agregados*, *✓ Guardar $310.500*), no solos: toman cupo y son plata.
  Se pueden cambiar; vaciar el valor final lo borra.
- **Suman a los números del día** (`personasEnLaMesa()`, `menuEnLaMesa()`):
  la gente, el cupo y *Qué preparar*. *A la carta* suma gente, no menús. Si
  la recepción ya anotó cuántos llegaron, los agregados se suman ahí
  (`llegaronDespues()`), y *Rectificar* descuenta los agregados de lo de la
  recepción: rectificar es sobre la gente de la reserva, lo agregado va
  aparte.
- **La caja de Fudo los dice**: *+ 1 × Tradiciones a $49.000 · agregado, se
  cobra aparte*, *+ 2 a la carta · se cobra lo que consuman*, también en una
  reserva ya pagada.
- **El registro, para la gerencia** (lo pidió el cliente: *"no es necesario
  marcar si cuadra, solo importante el registro"*). En la página del día,
  **Las mesas**: el total de los valores finales, cuántas mesas faltan y
  cuánta gente se sumó, y *Ver mesa por mesa* con cada una —gente,
  agregados, valor final y quién lo anotó—, las que faltan primero. Lo ven
  quienes tienen `rectificar` o `informe`. **No hay marca de "cuadra con
  Fudo"** ni aviso en la bandeja.
- **El valor final va con la plata** (`privacidad.ts`): a quien la reserva
  le llega sin monto, le llega sin valor final.
- **Shopify y la cotización no lo tocan** (`camposDeShopify()`, y el
  `PATCH` de una reserva de cotización lo acepta como *lo del día*).
- **Lecturas de Google**: ninguna más. La recepción ya leía `Menús`; la
  página del día saca el registro de las reservas que ya carga.
- **Probado en el panel de ejemplo**: la anfitriona marca *Llegó* a Camila
  (4) con 2 más, reparte 1 Tradiciones y 1 a la carta, y anota $310.500;
  la encargada de operaciones suma un niño a otra mesa y anota $289.000
  desde la página del día.
  La fila dice *6 pers.*, la caja de Fudo los cobra aparte, la página del
  día de la gerencia y del encargado muestra *Las mesas · $310.500 · 1 mesa
  anotada · faltan 2* y la mesa en la reserva, y la bitácora dice *Anotó la
  mesa · Camila Rojas · +2… · valor final $310.500*. `revisarPlayStation()`
  sin hallazgos a 393 y 1280.

### La bandeja de aprobaciones (2026-11-12)

Lo pidió el cliente: que al gerente de operaciones, apenas entra, le salga
*"hey, tienes que aprobar el descuento extra que pidió la Fran"*, y que
aprobarlo sea simple. **Arriba de la portada** (y de la página del día, con
lo de ese día) va **🔔 Tienes N cosas que aprobar**, para quien tiene
`aprobar`: gerente, quien paga y administrador.

- **Una tarjeta por cosa** (desde el 2026-11-13 **una fila**: ver *Lo
  importante arriba y chico*): *Fran pide un **25%** de descuento*, para quién,
  cuánta gente, qué día y a qué hora lo pidió, y el motivo con el
  comentario. Debajo, **✓ Aprobar 25%** (verde, un toque) y **✕ Rechazar**,
  que pregunta antes —*"Se cobra sin descuento, y avísale a Fran"*—, y
  *Ver el día →*. Lo aprobado sale de la bandeja en el acto.
- **No cuesta una lectura**: sale de las reservas que la portada ya cargó
  (`pendientesDeAprobar()` en `lib/aprobaciones.ts`, con pruebas), el día
  más antiguo primero. Quién pidió sale de la marca de la rectificación
  (`partesRectificacion()`).
- **Está armada para crecer**: cada cosa es un `Pendiente` con su `tipo`, y
  la tarjeta (`BandejaAprobaciones.tsx`) dibuja cualquiera igual. Un tipo
  nuevo —lo que se vaya sumando por aprobar— es agregar sus pendientes a esa
  lista y su respuesta en la tarjeta.
- **Es dentro del panel**: no manda WhatsApp ni correo. Se entera quien
  abre la portada.
- **Trae tres tipos** desde el 2026-11-12: el descuento, **el pedido de más
  cupo** del encargado (*Carla pide subir el cupo a **140***, con *✓ Subir a
  140* y *✕ Rechazar*) y **el día sobre su cupo** (*Hay **12** personas sobre
  el cupo*, con *✓ Ampliar a 132* y *Soltar una reserva →*, que lleva al
  bloque del día). Ver la sección que sigue.

### Subir el cupo es del gerente (2026-11-12)

Lo pidió el cliente: *"el derecho de aumentar el cupo se saca del encargado
y es el gerente de operaciones o más arriba quien puede aumentar el cupo. Y
esto también se debería transformar en una notificación"*. Y aclaró: **para
los demás roles los avisos de sobrecupo quedan como estaban**.

- **Permiso `cupo`**: gerente, quien paga y administrador. El encargado
  sigue con `dias` —abre, cierra, cambia la hora y **baja** el cupo—, pero
  no lo sube. Lo comprueba el servidor: `/api/fechas` responde 403 si la
  cuenta sin `cupo` deja el día sobre su cupo de hoy (o sobre el de siempre
  si el día no tiene), y `/api/fechas/ampliar` pide `cupo`.
  `limiteSinAprobar()` y `subeElCupo()` en `lib/cupo.ts`, con pruebas.
- **El encargado lo pide**, por dos caminos:
  - En *Editar* un día, si escribe más que el cupo de hoy, aparece
    *🙋 Subir el cupo sobre 120 lo aprueba el gerente de operaciones* con un
    *¿Por qué?*, y el botón dice **Guardar con 120 y pedir 140**: guarda el
    día con el de hoy y deja el pedido.
  - En el bloque de sobrecupo del día, *Ampliar el cupo* pasa a ser
    **🙋 Pedir ampliar el cupo a 132**; ya pedido, dice *⏳ Se pidió ampliar
    el cupo a 132: esperando al gerente*. Soltar una reserva sigue siendo
    suyo.
- **El pedido vive en el día**: columna `Cupo pedido` de `Fechas Hábiles`,
  al final y se agrega sola (*"140 · Carla · 2026-11-12 10:05 · motivo"*).
  `/api/fechas/cupo` lo pide (`dias`), lo aprueba o lo rechaza (`cupo`).
  **Aprobar** sube a lo pedido sin pasar de la capacidad máxima del recinto
  ni bajar lo que hay (`cupoAlAprobar()`), y vacía la columna; **rechazar**
  solo la vacía. Todo queda en la bitácora.
- **Al gerente le llega a la bandeja**, igual que un descuento, y también
  **cada día sobre su cupo** con *Ampliar* de un toque. Un día que ya tiene
  un pedido no se repite como sobrecupo: es la misma decisión. Para quien
  tiene `cupo` el aviso rojo de sobrecupo de la portada se reemplaza por la
  bandeja; **los demás roles lo siguen viendo igual**, y Cotizaciones, la
  línea de la semana y la tarjeta del día no cambiaron.
- **No cuesta lecturas**: los pedidos salen de `/api/fechas`, que la
  portada ya pedía, y la firma de cambios ya cubre todas las columnas de
  `Fechas Hábiles`, así que un pedido nuevo aparece en la próxima revisión.

### Los nombres de los roles, y la gerencia general (2026-11-12)

Lo pidió el cliente: que los nombres digan qué hace cada uno, y un rol más
arriba, **Gerencia general**.

| En pantalla | Guardado en `Usuarios` | Qué es |
|---|---|---|
| Administrador | `admin` | la cuenta técnica: puede todo |
| **Gerencia general** | `gerencia` | **nuevo**: por ahora, lo mismo que el encargado de pagos |
| **Encargado de operaciones** | `gerente` | antes "Gerente de operaciones" |
| **Encargado de turno** | `encargado` | antes "Encargado" (el cliente dudó entre *de turno* y *de caja*) |
| **Encargado de pagos** | `pagos` | antes "Pagos" |
| Vendedor · Anfitrión | `vendedor` · `anfitrion` | sin cambios |

- **Solo cambió el nombre que se ve** (`NOMBRE_ROL` en `roles.ts`). El valor
  guardado de *Encargado de operaciones* **sigue siendo `gerente`**, porque
  es lo que ya está escrito en la columna `Rol`; en el código la llave es
  `ROL.operaciones`. Cambiar el valor dejaría sin rol a quien ya lo tiene.
- **La cabecera y los mensajes de permiso dicen el nombre**, no el valor
  guardado: *"jefe · Encargado de operaciones"*, *"Tu cuenta (Encargado de
  turno) no puede hacer esto"*.
- **Gerencia general nace igual a quien paga**: en `PERMISOS` va en cada
  lista donde está `pagos`, y una prueba fija que hoy pueden exactamente lo
  mismo. **El cliente va a definir un par de derechos y vistas distintas**;
  cuando lo haga, se cambia esa prueba a propósito. Está en *Cuentas* para
  asignarlo y en *Ver como…* (🏛).
- **Y debería reemplazar a la *vista gerencia***, el agregado de cuenta de
  más abajo: el cliente lo dijo así, *"en verdad tiene que ser un rol
  gerencia general y ella tiene distintas vistas, distintos derechos"*.
  **Todavía no se sacó**: las cuentas que la tienen marcada siguen igual
  hasta que se definan los derechos de la gerencia y se decida a qué rol
  pasan.

### El gerente de operaciones (2026-11-12) — hoy *Encargado de operaciones*

El administrador del restaurante, sobre el encargado (lo pidió el cliente).
**Puede todo lo del encargado, más aprobar descuentos (`aprobar`) y
corregir un día cerrado (`corregir`)**, y edita cualquier reserva. No ve
configuración ni cuentas del panel: eso sigue siendo de quien paga y del
administrador, que en el panel es la cuenta técnica que puede todo. Se
elige en *Cuentas* y está en *Ver como…*.

**Llena la ficha completa del equipo y de los extras** (2026-11-12, lo
pidió el cliente: *"el encargado de operaciones debería poder ingresar el
perfil completo… la encargada de turno de caja no"*). Tiene el permiso
`sueldos`: modalidad, jornada, valor hora, propina y cuenta bancaria, en
`/equipo` y en `/extras`, con el mismo autoguardado. **Registrar pagos sigue
siendo de `pagar`**, y por eso en el informe sigue sin ver las cuentas para
transferir. **Los links personales tampoco van con esto** (`links`): son
una credencial, no un dato de la ficha.

**Y el encargado de turno también, el mismo día** (lo corrigió el cliente:
*"la encargada de turno también debería poder ingresar la ficha completa
del trabajador. Tiene todo el sentido. Solo ella no puede ver el
informe"*). `sueldos` va con los dos encargados; el de turno sigue **sin el
informe**, sin registrar pagos y sin links. Con eso ve también los montos
del día en la ventana del equipo, que salen de la misma ficha.

### Quién puede hacer qué (2026-10-21; el cuarto rol el 2026-10-22, el quinto el 2026-11-05)

Seis roles —el sexto, **anfitrión**, el 2026-11-11: ver "El rol de
anfitrión y la pantalla de Recepción"—, y la tabla vive en `PERMISOS`, en
`panel/src/lib/auth.ts`:

| | Administrador | Encargado | Pagos | Vendedor | Trabajador |
|---|---|---|---|---|---|
| Ver el calendario y las reservas | sí | sí | **sí** | **sí** | — |
| Anotar reservas nuevas (`anotar`) | sí | sí | **sí** | **— (por Cotizaciones, desde el 2026-11-12)** | — |
| Editar y borrar reservas | sí | sí | **sí** | **solo las suyas** | — |
| Abrir, agregar y editar días | sí | **— (desde el 2026-11-12)** | **sí** | — | — |
| **Subir el cupo de un día** (el encargado lo pide) | sí | **lo pide** | **sí** | — | — |
| Asignar turnos y editar la lista de trabajadores | sí | sí | **sí** | — | — |
| Confirmar el día: asistencia, montos, propina | sí | sí | **sí** | — | — |
| **Cerrar el día** (con la ventana de confirmación) | sí | sí | **sí** | — | — |
| Agendar actividades extras y confirmarlas | sí | sí | **sí** | — | — |
| Crear y mandar presupuestos, y ver el CRM del socio | sí | **— (desde el 2026-11-13)** | **sí** | — | — |
| Montos habituales y cuentas bancarias de la ficha (los dos encargados desde el 2026-11-12) | sí | **sí** | **sí** | — | — |
| Puestos y su regla "uno cada N" | sí | — | **sí** | — | — |
| Precios, menús y configuración | sí | — | **sí** | — | — |
| **Links personales** | sí | — | **sí** | — | — |
| **Corregir un día cerrado** (con motivo) | sí | — | **sí** | — | — |
| Diagnóstico y Shopify a mano | sí | — | — | — | — |
| **Mandar la planilla semanal**, crear y renovar su link | sí | **sí** | **sí** | — | — |
| **La bitácora** | sí | — | **sí** | — | — |
| Cuentas del panel y sus contraseñas | sí | — | — | — | — |
| **El informe del equipo** (el gerente también: mira y marca boletas) | sí | **— (desde el 2026-11-12)** | **sí** | — | — |
| **Marcar la boleta** (también el gerente) | sí | — | **sí** | — | — |
| **Registrar que a alguien ya se le pagó** | sí | **—** | **sí** | — | — |
| Ver **sus propios** turnos | — | — | — | — | sí |

**El encargado de turno no agrega ni edita fechas** (2026-11-12, lo pidió
el cliente: *"puede agregar reserva, pero no puede agregar fecha ni
editar"*). Se le sacó el permiso `dias`: en el calendario no ve *Agregar
fecha* ni el *Editar/Abrir* de cada tarjeta —el pie queda con *Reservas* a
todo el ancho y *Equipo* debajo—, y las rutas de las fechas le responden
403. **Anotar una reserva sí**, aunque el día no esté en el calendario: eso
lo abre como privado, que es efecto de la reserva y no editar el
calendario. Lo que sí hace en el día quedó en un permiso propio,
**`operarDia`**: pedir más cupo desde el bloque de sobrecupo, soltar una
reserva por cupo y avisarle a una reserva cuando el día se libera para un
evento exclusivo.

**El encargado de turno no ve cotizaciones** (2026-11-13, lo decidió el
cliente: *"encargado de turno no ve cotizaciones"*). Se le sacaron los
permisos `presupuestos` y `clientes`: no ve las pestañas *Cotizaciones* ni
*Clientes* —la ficha de un cliente muestra su historial de cotizaciones con
los totales, y por ahí las seguiría viendo—, en la página del día no aparece
el bloque de lo cotizado, y las rutas le responden 403. **Lo que sí sigue
viendo, a propósito**: cuánta gente podría venir, *1 presupuesto · 18
posibles* en las tarjetas del calendario y en `/turnos`, sin nombres ni
montos. Le sirve para armar el equipo y sale de la ocupación, no de esos
permisos. Comprobado con *Ver como*: su menú queda en Calendario,
Recepción, Equipo, Turnos y Extras.

**El encargado sí agrega trabajadores**: lo pidió el cliente explícitamente,
y desde el 2026-11-12 llena la ficha completa, con sueldo y cuenta. Lo que
no toca es el informe, los pagos, la configuración y las credenciales.

**El trabajador no figura en ninguna fila de la tabla de permisos, y ese es
el punto**: no hay una sola acción del panel que pueda ejecutar. Su acceso no
pasa por ahí.

**El menú se dibuja consultando esa misma tabla**, no una lista aparte de
"esto es de administrador". Con cinco roles, una segunda lista era una
segunda verdad: el día que alguien agregara un rol, el menú le ofrecería
puertas cerradas o le escondería las suyas. Al vendedor le aparece **una
sola pastilla**, Calendario, sin que nadie lo haya escrito en ninguna parte.

### El rol de vendedor: ve todo, toca lo suyo (2026-11-05)

> **Cambió el 2026-11-12: el vendedor ya no anota reservas directo** (lo
> pidió el cliente: *"él tiene que tomar el camino por cotizaciones… puede
> ver calendario, reservas, y sus reservas los puede editar, pero no puede
> simplemente agregar reservas"*). Una reserva suya pasa por la cotización
> —cómo se paga, el anticipo, con o sin contrato— y nace al ganarla. Es el
> permiso nuevo **`anotar`**, que tienen todos menos él: el `POST` de
> `/api/reservas` le responde 403 con *"se hacen por Cotizaciones"*, y donde
> estaba *Agregar reserva* ve **+ Cotizar una reserva** en la portada y
> **+ Cotizar este día** en la página del día, que abre la ventana de
> cotizar con ese día puesto (`/presupuestos?cotizar=<fecha>`). Sus reservas
> las sigue editando y borrando con `reservas`.

Lo pidió el cliente, y la frase trae ya la regla entera:

> *"Necesitamos otro rol de cuenta que es vendedor. Y el vendedor solo tiene
> que ver el calendario para poder agregar reservas, quitar reservas.
> Reservas que el vendedor mismo ha hecho. No puede quitar otras reservas que
> no él mismo está gestionando. Pero ver todo. Y en verdad no necesita ver
> nada más que esto."*

Es **la cuenta más acotada que entra al panel**: dos permisos, `ver` y
`reservas`, y ninguno más. Ni días, ni equipo, ni extras, ni presupuestos, ni
plata. En la barra le aparece una sola pastilla.

#### Lo que lo distingue no es un permiso: es un límite dentro de uno

Con `reservas`, cualquiera de los otros tres roles edita y borra cualquier
fila. Un vendedor solo las suyas — y eso **no cabe en la tabla de permisos**,
que contesta *qué acciones* y no *sobre qué filas*. Son dos preguntas
distintas, así que la segunda vive aparte, en `puedeTocarReserva()`, al lado
de `puede()`.

- **Ve todas**, que es lo que el cliente pidió: el límite es sobre lo que
  toca, no sobre lo que mira. En la tabla del día aparecen las tres, y las
  que no son suyas dicen **quién las anotó** en vez de dos botones apagados —
  un botón que no responde se lee como un panel roto, y saber a quién
  pedírselo es justamente lo que hace falta.
- **Vale para editar y para borrar.** El cliente nombró agregar y quitar;
  dejarlo editar la de otro sin poder borrarla sería media regla, porque
  podría cambiarle el nombre y las personas a cualquiera. **Marcar si alguien
  vino también es editar**, así que la ruta lo trata igual — y como marcar
  vive hoy solo en `/turnos`, un vendedor no marca a nadie: esa pantalla no
  es suya.
- **Lo comprueba la ruta**, no la pantalla: un encargado o un vendedor
  llamando la API directo recibe el mismo 403 que recibiría apretando el
  botón que no tiene.

#### La columna `Anotada por`, que es lo que hace posible la regla

Vive en `Reservas` y **se agrega sola** la primera vez (`asegurarColumna()`),
como la `Nota de pago` y el `ID Evento CRM`. Guarda **el nombre de la cuenta**
—el mismo con que firma la bitácora— de quien anotó esa reserva.

- **La escribe el servidor desde la sesión, nunca se acepta del navegador.**
  Ni al crear ni al editar: el `POST` la pone él y el `PATCH` la descarta. Si
  se aceptara, un vendedor podría adjudicarse la reserva de otro y después
  borrarla, que es exactamente lo que esto impide.
- **Una reserva sin dueño no es de nadie, y por lo tanto tampoco suya.** Lo
  están todas las de Shopify —las anota el webhook, no una persona— y todas
  las que ya estaban en la planilla antes de que existiera la columna. Es el
  valor por defecto correcto: un vendedor no tomó ninguna de ésas. El error
  contrario —que un vendedor nuevo pudiera borrar el historial completo— es
  mucho más caro.
- **El sincronizador de Shopify no la pisa**, igual que la asistencia y la
  nota de pago: un pedido que se actualiza le borraría el dueño a la fila.
- **Se asegura siempre al crear una reserva**, no solo cuando viene con
  valor, por lo mismo que el `ID Evento CRM`: si se creara recién al anotar
  la primera de un vendedor, la fila que la estrena sería justamente la que
  no encuentra la columna.
- **El emparejamiento ignora mayúsculas, tildes y espacios al borde**, como
  el resto del panel. La contra a asumir: **dos cuentas con el mismo nombre
  comparten reservas.** Es el mismo supuesto que ya tenía la bitácora —*"una
  cuenta por persona y no una compartida"*— y la pantalla de cuentas lo dice.

#### De paso: `ver` estaba abriendo cuatro puertas que no eran suyas

Y esto es lo que vale guardar del cambio, porque no se veía. Cuatro rutas que
**no devuelven reservas** se contentaban con `ver`: el equipo, las
actividades extras, los presupuestos y los eventos del socio. Para los tres
roles que había daba exactamente lo mismo —los tres tenían todo— así que
nadie lo notó en un año de archivo.

Al entrar el vendedor se volvió la diferencia entre *"ve el calendario"* y
*"ve los teléfonos del equipo y lo que cobra cada jinete"*. Cada una pide
ahora **el permiso de su propia pantalla**, y para los otros tres roles no
cambió nada. Hay una prueba que lo fija.

La regla que deja: **un permiso que se llama como una pantalla tiene que
gobernar esa pantalla y nada más.** Un `ver` que además abría el equipo era
un permiso que no decía la verdad, y eso solo se descubre el día que aparece
un rol que no puede todo.

#### Las pantallas no dibujan lo que la cuenta no puede leer

Las dos a las que llega —el calendario y la página de un día— **no piden** lo
que va a devolver 403, y **no dibujan** el bloque correspondiente: ni el
equipo, ni las extras, ni lo cotizado, ni lo del socio. No es la protección
—cada ruta vuelve a preguntar— es que un bloque vacío con un botón apagado se
lee como un panel roto y no como una puerta cerrada. La tarjeta del
calendario, por lo mismo, **no tiene dorso** para quien no ve el equipo: un
botón que da vuelta la tarjeta para mostrar una cara en blanco es peor que no
tenerlo.

El rol y el nombre de la cuenta bajan **desde el servidor**, en `page.tsx` y
en `dia/[fecha]/page.tsx`, y las pantallas preguntan con `puede()` — la misma
tabla que usan el menú y las rutas, para que no haya una segunda verdad.

#### Se comprobó rompiéndolo, y de punta a punta

Tres mutaciones, y cada una tumba pruebas distintas: dejar que el vendedor
toque cualquier reserva **falla 3**; hacer que un usuario vacío calce con una
fila vacía **falla 1** —la que dice que eso abriría todas—; y meter al
vendedor en el permiso del equipo **falla 3**, incluida la que lista sus
permisos completos.

Y contra el panel corriendo, con dos cuentas de vendedor y una de encargada:

```
vendedor  /api/ocupacion /api/reservas /api/fechas  → 200
          /api/equipo /api/extras /api/presupuestos /api/crm/eventos → 403
          /api/informe /api/config /api/menus /api/usuarios → 403
          POST /api/fechas (abrir un día)                   → 403

Verónica edita la suya              → 200
Verónica edita la de Hugo           → 403 "Esa reserva la anotó Hugo el vendedor"
Verónica borra la de Shopify        → 403 "Esa reserva no la anotaste tú"
Carla (encargada) edita la de Hugo  → 200
Verónica anota una nueva            → queda con "Anotada por: Verónica la vendedora"
                                       y la borra ella misma → 200
```

En pantalla, a 1280 y a 393 en los dos temas: el menú del vendedor es una
pastilla, la tarjeta no trae *Equipo* ni *Editar*, la página del día no trae
los bloques de equipo ni de extras, y de las tres reservas solo la suya
muestra *Editar* y *Borrar* — las otras dicen *La anotó Hugo el vendedor* y
*No la anotaste tú*. Ninguna pantalla se corre de lado.

### El rol de anfitrión y la pantalla de Recepción (2026-11-11)

Lo pidió el cliente: la persona que recibe a la gente en la entrada, *"con
un tablet en la mano"*, que *"solo tiene que poder ver las reservas y decir
vino o no vino. Por ahora"*. El rol se usa **solo el día de apertura**.

- **Un solo permiso, `asistencia`**, y una sola pantalla, **`/recepcion`**.
  No tiene `ver`: no ve el calendario, otros días, montos ni contactos. Al
  entrar, el middleware la manda a `/recepcion`. *Recepción* aparece también
  en el menú de quien tiene `asistencia` (administrador, encargado, pagos).
- **`/api/recepcion`** devuelve solo las reservas de **hoy** que ocupan
  lugar, con nombre, personas, menús, si vino, cuántos llegaron y el aviso.
- **La pantalla**: tres números grandes (*llegaron N/M personas · reservas
  por llegar · no vinieron*), un buscador, y una tarjeta grande por reserva
  —las que faltan arriba— con **✓ Llegó** y **✕ No vino**. *Llegó*
  pregunta **¿Llegaron las N?**: *Sí* de un toque, o − / + si llegaron más
  o menos. **Avisar al jefe de turno** deja un texto corto.
- **"Llegaron 4 de 6" no cambia la reserva**: queda en la columna nueva
  `Llegaron` y deja solo un `Aviso recepción` (*"13:40 · Llegaron 4 de
  6"*). El jefe de turno decide si la ajusta, editándola como siempre; así
  el panel cuadra con **Fudo**, donde se cobra la mesa. **Llegaron más** ya
  no avisa: desde el 2026-11-17 pregunta qué come cada uno y se suman a la
  mesa (ver *La mesa: agregados y valor final*).
- **Lo que la anfitriona no toca** —personas, menús, pago, anotar o borrar—
  no tiene botón. En la ruta (`/api/reservas/[fila]`), con `asistencia`
  solo pasa un cambio que sea únicamente `asistencia`, `llegaron` y
  `avisoRecepcion`; cualquier otro responde *"Eso no lo puedes cambiar tú:
  avísale al jefe de turno"*. Y solo de hoy.
- **Todo lo de la entrada se anota desde la hora de apertura de ese día**
  (`yaAbrio()` en `cierres.ts`, con pruebas), para la anfitriona **y para
  el jefe de turno**: *"no puede ser ningún riesgo que influyan en algo que
  está aún en el futuro"*. La hora es la del día en `Fechas Hábiles` o la de
  Configuración. Antes, la pantalla lo dice y no muestra los botones; un día
  cerrado, igual.
- **Dónde lo ve el jefe de turno**: en la página del día, una franja ámbar
  *📣 Recepción: …* sobre la reserva, con **Editar la reserva** y
  **✓ Resuelto** (que vacía el aviso), y *llegaron N* bajo las personas; lo
  mismo en la cara *Reservas* de la ventana del día en `/turnos`; y arriba
  del calendario de la portada, *📣 La recepción dejó N avisos hoy*.
  **Desde el 2026-11-13 en rojo suave, con nombres, también los de días
  anteriores y con *Ir a la reserva →***: ver *Los avisos de la recepción
  guían hasta la reserva*.
- **El celular es la pantalla número uno**, y la tablet la segunda (lo
  pidió el cliente). Los tres números y el buscador **quedan fijos arriba**
  al bajar; una reserva ya marcada se achica a **una línea** con *Cambiar*,
  para no recorrer las que ya entraron; la frase de "para cambiar personas,
  menús o el pago" va una vez arriba y no en cada tarjeta; y en el contador
  *Llegaron N* va en su propia línea, para que entre a 360px. Desde 768px
  las tarjetas van en dos columnas. Comprobado a 360, 393, 820 y 1180 sin
  corrimiento lateral.
- **Pendiente, a propósito**: *"Llegó alguien sin reserva"*. El cliente lo
  dejó para después.
- **Compacta: cada reserva es una fila de dos pisos** (2026-11-13, lo pidió
  el cliente: *"compactar toda la información… colapsar pero sin colapsar,
  que ya hay el botón simplemente vino o no vino"*). Arriba, **la misma fila
  de la página del día**, más grande porque se usa de pie: (+), nombre y
  menú, **el círculo de Fudo** (`IconoFudo`: ✓ ya pagó, $ se cobra, ½ abonó,
  ! ojo) y la gente. Abajo, **Llegó / No vino siempre a la vista**. Con (+)
  se abre la caja entera de Fudo y *📣 Avisar al jefe de turno*; **al
  apretar Llegó, la pregunta *¿Llegaron las N?* trae la caja de Fudo**,
  porque es cuando se abre la mesa. Una ya recibida dice *✓ Llegaron 4* o
  *✕ No vino* en el segundo piso, con *Cambiar*. Los tres números de arriba
  van en una franja más baja (número y palabra en la misma línea). Medido a
  393px: una reserva por llegar pasó de unos 390px a **132**, de una y media
  por pantalla a cuatro o cinco. El rótulo *EN FUDO* subió de 12 a 13px.
  Misiones de la anfitriona y la del encargado, y el `?`, al día.

### El middleware autentica, cada ruta autoriza

Son dos preguntas distintas —"¿quién eres?" y "¿puedes hacer esto?"— y las
contesta código distinto a propósito. Si el permiso se comprobara solo en el
middleware, **cualquier forma de saltárselo abriría de una vez todas las
rutas**: es la forma exacta del CVE-2025-29927, el que obligó a subir Next
hace unos días.

Por lo mismo, **el rol se vuelve a derivar de la cookie firmada en cada
ruta**, en vez de leerlo de una cabecera que ponga el middleware: una
cabecera la puede mandar cualquiera.

De ahí salió un arreglo concreto: `/api/shopify/sincronizar` se contentaba
con un `x-panel: si`, confiando en que el middleware ya había pedido la
contraseña. **Eso dejó de alcanzar cuando el panel pasó a tener más de un
rol**, porque un encargado podía agregar esa cabecera a mano. Ahora comprueba
el permiso de verdad.

`GET /api/config` y `GET /api/menus` también son de administrador: un
encargado que entrara a esas pantallas las vería cargar y fallar en cada
guardado. Ahora le dicen "esta parte no es tuya", que es lo que pasa.

### Cuentas con nombre y sesión (2026-10-21)

**La autenticación básica se jubiló.** Hasta ese día el panel usaba la
ventanita del navegador con una clave por rol. La reemplazó una **cookie de
sesión firmada**, y el motivo no es estético: **la bitácora la necesitaba.**
Con una clave compartida, cada línea del registro decía "lo hizo un
encargado" y no servía para preguntarle a nadie.

Lo que se gana de paso, y que la autenticación básica nunca tuvo:

- **Un botón de cerrar sesión.** Antes había que cerrar el navegador entero,
  o sea que en un equipo que comparte dispositivos el turno siguiente
  entraba como el anterior — justo lo que la bitácora necesita que no pase.
- **Saber con qué cuenta estás adentro**: el nombre va en la barra.

Las piezas y por qué están separadas así:

| Archivo | Qué hace | Dónde corre |
|---|---|---|
| `sesion.ts` | Firma y lee el token (WebCrypto) | Middleware **y** rutas |
| `usuarios.ts` | Verifica contraseñas (`scrypt`, `node:crypto`) | Solo rutas |
| `permisos.ts` | Resuelve quién llama y si puede | Rutas |

**`sesion.ts` usa WebCrypto y no `node:crypto` porque el middleware corre en
Edge**, donde `node:crypto` no existe. Verificar una contraseña pasa una sola
vez, al entrar, en una ruta normal; leer la sesión pasa en cada petición,
también en el middleware. De ahí la división, y por eso todo en `sesion.ts`
es asíncrono.

**La misma trampa, del otro lado:** `ROLES_DE_CUENTA`, `LARGO_MINIMO_CLAVE` y
`ENCARGADO_COMPARTIDO` viven en `auth.ts` y no en `usuarios.ts` porque los
importa un componente de navegador, y un `import` desde el cliente arrastra
`node:crypto` al bundle y tumba el build. **Lo que toque el navegador no
puede importar `node:crypto`**, ni directo ni a través de otro archivo.

Detalles que vale la pena tener escritos:

- **La sesión dura 7 días** (decidido con el cliente el 2026-10-21).
- **El rol viaja firmado dentro del token**, para no consultar la planilla en
  cada petición. El costo a asumir: **desactivar a alguien no corta su sesión
  en curso.** Para echar a alguien ya mismo hay que cambiar `PANEL_CLAVE` o
  `SESION_SECRETO`, lo que cierra **todas** las sesiones.
- **El token está firmado, no cifrado.** Cualquiera que lo tenga puede leer
  qué usuario y qué rol dice; da lo mismo, porque esa persona ya tiene la
  sesión entera. Lo que importa es que no pueda **cambiarlos**, y eso lo
  impide la firma — hay una prueba que intenta ascenderse a admin editando el
  payload y rebota.
- **Si no hay `SESION_SECRETO`, se deriva de `PANEL_CLAVE`.** No es comodidad:
  sin eso, el primer despliegue después del cambio habría dejado a todos
  afuera hasta que alguien creara una variable nueva. La consecuencia:
  **cambiar `PANEL_CLAVE` cierra todas las sesiones abiertas.**
- **Las contraseñas se guardan como huella `scrypt`, nunca en claro**, ni
  siquiera para el administrador. La huella vive en la planilla, así que un
  SHA pelado se rompería con un diccionario; `scrypt` hace que cada intento
  cueste.
- **El panel no tiene límite de intentos.** Vercel no trae uno y montarlo con
  funciones sin estado compartido daría una falsa sensación de protección.
  El freno real es el **largo mínimo de 12 caracteres** al poner una
  contraseña.
- **Un usuario que no existe y una clave equivocada dan el mismo mensaje.**
  Distinguirlos diría cuál de las dos mitades se acertó.
- **`PANEL_USUARIO` / `PANEL_CLAVE` siguen siendo una cuenta de
  administrador**, y no se quitan nunca: es la puerta de emergencia para el
  día en que la planilla no responda o alguien borre la última cuenta.
- **`PANEL_ENCARGADO_*` sigue funcionando**, para no romper lo que ya estaba
  configurado, pero en la bitácora aparece como **"encargado (clave
  compartida)"**. Es a propósito: una línea así no identifica a nadie y
  conviene que se note.
- **Desactivar a alguien es mejor que borrarlo**: sus líneas de la bitácora
  siguen diciendo quién fue.

### La bitácora

Una pestaña `Bitácora` con cuándo, quién, rol, acción y detalle. Se lee en
`/bitacora` (las últimas 200; el resto se busca en la planilla).

- **Se escribe desde el servidor, nunca desde la interfaz.** Una llamada
  directa a la API tiene que quedar registrada igual que un clic; si
  dependiera del navegador, bastaría con no usarlo.
- **Queda el rastro, no el valor anterior.** Guardar el antes y el después
  sería un historial completo, otra cosa y mucho más pesada. Esto sirve para
  saber a quién preguntarle, no para deshacer.
- **Si la anotación falla, la acción NO se revierte.** Es una decisión con
  filo: puede quedar un cambio hecho y sin registrar. La alternativa
  —cancelar la reserva que alguien acaba de anotar porque la planilla no
  aceptó una línea de registro— es peor para el negocio, y el fallo queda en
  los logs de Vercel.
- **Las horas son de Chile**, no UTC. Una línea que diga 03:40 cuando en el
  local eran las 00:40 manda a buscar al turno equivocado, y el servidor de
  Vercel no está en Chile.
- **Los tokens de los links personales no se anotan**: la bitácora la lee
  gente, y una credencial copiada ahí sería una credencial más dando vueltas.
- El costo a asumir: **una escritura más a la planilla por cada acción.** Con
  este volumen no se nota.

### El link personal del trabajador

`/mi/<token>`. Se manda por WhatsApp y no pide contraseña ni correo. Se
administra desde `/equipo`, columna **Link personal**: crear, copiar, renovar
y quitar — **el administrador y quien paga** (permiso `links`), aunque el
encargado sí edite la lista. Un encargado ni siquiera recibe los tokens: la
ruta se los borra de la respuesta. **Cambió el 2026-11-23**: los encargados
lo crean, lo copian y lo renuevan (`enviarLink`); quitarlo sigue siendo de
`links`. Ver "Los encargados mandan el link personal".

**Si alguien de pagos no ve el botón *Crear link personal*, casi seguro su
sesión dice encargado** (pasó con la cuenta de Felipe el 2026-11-03). El rol
viaja firmado dentro de la sesión, que dura 7 días: cambiarle el rol en
`/usuarios` no toca la sesión que ya tiene abierta. Se arregla con *Salir* y
volver a entrar. El rol con que se entró se lee arriba a la derecha, junto
al nombre.

#### Un solo botón, y siempre el mismo (2026-11-04)

Lo pidió el cliente: *"se debería copiar lo más fácil posible… si se puede
hacerlo sin crear el link y luego tener que copiarlo, sino directamente
copiar el link"*.

Eran dos botones según el estado —**Crear link personal** la primera vez,
**Copiar link personal** después— y esa diferencia **era nuestra, no suya**:
por dentro `crear` ya copiaba. Quien abre una ficha para mandarle el link a
alguien viene a una sola cosa, y tenía que aprender que la primera vez el
botón se llamaba distinto. Hoy dice siempre **Copiar link personal**, y si no
hay token lo crea y lo copia en el mismo clic. *Renovar* y *Quitar link*
aparecen solo cuando ya hay uno, que es cuando significan algo.

**No contradice que un link sin contraseña tenga que ser una decisión**: eso
vale para la **planilla semanal**, que abre datos de todo el equipo. Éste es
de una persona y **nace para mandarse**, igual que el documento de un
presupuesto, que también crea su token al crearse.

**Y el nombre se queda en "link personal"**, que es lo otro que el cliente
cerró ese día: la página ya no es solo lo que ganó, también son los turnos
que vienen, así que llamarlo "sus datos de sueldo" la nombraría a medias.

**En la misma pasada, la ficha entera pasó la regla PlayStation**: de **16
textos bajo 13px a cero**. Los peores eran los siete rótulos de la cuenta
bancaria, a **10px** — el campo donde un dígito mal leído manda la plata a
otra cuenta. Y *Quitar*, *Desactivar*, *Activar* y *Descargar planilla*
dejaron de escribirse su propio botón a mano y usan `.boton`, que es para lo
que existe.

**El `?` de la ayuda salió de adentro del rótulo**: le comía 30px a la caja
de 144 y "LINK PERSONAL" se partía en dos líneas mientras "PAGO" y
"TRANSFERENCIA" iban en una — la misma etiqueta viéndose distinta según qué
tuviera al lado.

Se eligió sobre una clave compartida de solo lectura por una razón concreta:
**cuando el panel tenga sueldos y ajustes, una clave compartida dejaría que
cualquier trabajador viera lo que gana y lo que le descontaron a todos los
demás.**

- **El token se guarda tal cual en la planilla, no como hash, y es a
  propósito.** No es una contraseña: es un link que el administrador tiene
  que poder volver a copiar cuando alguien lo pierda. Con un hash habría que
  renovarlo cada vez, o sea cambiarle el link a la persona por haberlo
  extraviado. Quien ve la planilla ya es el administrador.
- **Renovar invalida el anterior en el acto**, que es lo que hay que hacer
  cuando alguien pierde el teléfono.
- **Desmarcar "activo" también cierra la puerta.** Si no, alguien que se fue
  seguiría viendo la planificación.
- **Un token vacío no encuentra a nadie**, aunque haya trabajadores sin
  token. Si calzara, entrar a `/mi/` sin nada detrás abriría la ficha del
  primero de la lista.
- **Un link inválido y uno revocado dicen lo mismo.** Decir "ese link ya no
  sirve" confirmaría que existió, y a quien sí es trabajador no le sirve de
  nada: la salida es la misma, pedir otro.
- La página **lee la planilla directo, sin pasar por una ruta de API**, así
  que no hay ningún endpoint nuevo que se pueda llamar con un token prestado
  para sacar datos en bruto. Lo único que sale es el HTML de una persona.
- **Degrada en vez de reventar**: si no se pueden leer las reservas o las
  fechas, igual muestra los turnos. Y una lista de trabajadores vacía se
  reporta como "no se pudo cargar", no como "tu link no sirve", porque no
  existe el caso de un token válido con la lista en cero.
- En `/mi/` **no se dibuja la barra del panel**: todos sus enlaces le
  pedirían una contraseña que no tiene.

**Lo que ve el trabajador**: qué día, a qué hora, en qué puesto, cuánta
gente se espera y **qué menús hay que preparar** — "30 × Tradiciones · 8 ×
Niños".

El desglose por menú lo pidió el cliente el 2026-10-21 pensando en la
cocina, y **va para todos los puestos por igual**, también por decisión
suya: saber qué viene sirve lo mismo para montar las mesas que para calcular
la parrilla, y hacer dos versiones de esta página sería mantener dos.

**No ve reservas, ni nombres de clientes, ni lo que pagó nadie, ni a los
demás trabajadores.** Los totales por menú son cuánto hay que cocinar; quién
lo pidió y cuánto pagó no es dato de un turno. **Su propia plata sí la ve
entera** —y es a lo que viene; ver abajo.

#### Es un estado de cuenta, no una agenda con montos al final (2026-11-03)

Lo pidió el cliente mirando el link y diciendo que **no mostraba los
sueldos**: *"la idea de crear link personal tiene que ser que cada
trabajador ve de forma fácil, recuerdo a la regla PlayStation, el resumen de
lo que ganó, que pueda filtrar por cada semana, mensual… eso es su
herramienta para controlar: oye, se ingresó todo el dato correcto de cuándo
trabajé, cuánta propina gané y qué me han pagado a la cuenta"*.

**Los sueldos sí estaban, y aun así tenía razón**, por cuatro razones que se
sumaban:

1. **El dinero iba abajo de todo**, después de los turnos que vienen. Con
   tres turnos asignados había que pasarlos todos para llegar.
2. **Si nadie había pasado lista, no aparecía nada.** El bloque se dibujaba
   solo con días de asistencia marcada, así que a quien no le hubieran
   cerrado sus días la página le salía **sin una sola cifra y sin nada que
   dijera por qué** — el modo de falla más caro que hay, porque se lee como
   que la página está mala.
3. **No se podía filtrar**: eran 30 días fijos hacia atrás.
4. **Lo que le pagaron no estaba.** La pestaña `Pagos` existía desde el
   2026-11-01 y esta página **nunca la leía**, o sea que no podía contestar
   justo la pregunta por la que se abre.

Ahora el orden es el otro: **primero su plata, después los turnos que
vienen.** Las tres preguntas y dónde se contestan:

| Pregunta | Dónde |
|---|---|
| ¿Cuándo trabajé, y quedó bien anotado? | el día por día, **con los días sin cerrar a la vista** |
| ¿Cuánta propina gané? | su azulejo, y su línea en cada día |
| ¿Qué me pagaron a la cuenta? | el bloque de pagos, con lo que falta |

##### Abre en la semana pasada

> **Cambió el 2026-11-24**: el link abre en el mes en curso, con la boleta del
> mes, y se baja a una semana con *Semana*. Ver "Los links personales abren en
> el mes", al inicio de este archivo. Lo de abajo es la historia.

Lo fijó el cliente: *"es la semana pasada, no la actual… porque lo primero
que quiere ver es la semana pasada"*. Y el motivo es el calendario del pago:
se paga el lunes la semana que terminó el domingo, así que la semana que le
están pagando es la pasada, no la que va corriendo.

**Se evaluó abrir en la semana más reciente con días trabajados** —que era
la forma de no mostrar nunca una pantalla vacía— y se descartó: a quien no
trabajó hace un mes le abriría un periodo de hace un mes sin que lo haya
pedido, y entonces los números que ve no son de cuando cree. Es mejor abrir
siempre en el mismo lugar y que una semana sin nada **lo diga con
palabras**, que es lo que ahora hace.

##### El filtro no usa una línea de JavaScript

El periodo viaja en la URL —`?p=2026-11-10` una semana, `?p=2026-11` un
mes— y las pastillas son enlaces. Es un componente de servidor, así que no
hacía falta nada más; misma idea que el selector de idiomas del sitio
público, que es un `<details>`.

- **La semana pasada y la actual van siempre**, tengan algo o no: son las
  dos que alguien quiere mirar, y "todavía no hay nada" es un dato. Las
  demás aparecen solo si tienen turnos, porque una pastilla que lleva a una
  pantalla en blanco enseña a desconfiar de las otras.
- **Se recortan a cuatro semanas y tres meses**, por lo mismo que el menú
  del panel dejó de ser una lista: veinte pastillas no son un filtro.
- **El periodo llega de afuera, así que se comprueba** (`esPeriodo()`).
  `?p=chao` se ignora y abre en el de siempre, en vez de armar un rango con
  `NaN` y verse vacío sin decir por qué. Un periodo más atrás que las
  pastillas **se agrega a la lista**: sin eso estaría mirando un periodo y
  ninguna pastilla se vería elegida, que se lee como que el filtro se rompió.
- **Las cuentas salen de `informeDelPeriodo()`**, la misma función con la
  que quien paga arma su planilla. Es a propósito: si la persona y quien le
  paga vieran números calculados por caminos distintos, el día que no
  coincidan nadie sabría cuál creer.

##### Los días sin cerrar se muestran

Antes se filtraban y desaparecían. **Es media razón de ser de la página**:
sirve para controlar que el dato esté bien, y un sábado que nadie cerró es
justamente lo que hay que poder ver para ir a reclamarlo. Va con su pastilla
ámbar en el día, y arriba un aviso que dice cuántos son y que no están
contados.

##### El pago que no cabe en el periodo

`cuentaEnPeriodo()` tiene escrita una contra desde que nació: un pago cuenta
solo si **cabe entero** en lo que se está mirando, así que uno registrado
por una quincena no aparece al mirar una de sus semanas. Para quien paga eso
es una nota al pie; para el trabajador que abre su link es **"no me
pagaron"**, que es lo contrario de lo que pasó.

Se resolvió **nombrando el caso**, no cambiando la regla —repartir un pago a
prorrata sería inventar: nadie pagó "un tercio del martes"—. Y dos detalles
que costaron una pasada:

- **El aviso va pegado a los azulejos, no al final de la lista de pagos.**
  Al mirar un mes con una quincena pagada, los azulejos dicen *"Te pagaron
  $0 · Te falta $68.000"*, que es cierto para ese periodo y se lee como un
  error. La explicación tiene que estar donde está la duda.
- **No dice a dónde ir a buscarlo.** La primera versión decía "míralo en el
  mes", y una quincena que cruza de mes no cabe en **ningún** periodo que
  las pastillas ofrezcan: era un consejo que no funciona justo en el caso
  que lo dispara. Dice qué es y que no está sumado, que sí es siempre
  verdad.

##### Lo que no cambió

**Sigue sin mostrar a los demás trabajadores, ni clientes, ni reservas, ni
las actividades extras**, y hay pruebas que lo fijan — incluida una de que
el aviso del pago que no cabe tampoco delata el de otra persona. El sueldo
de un contratado sigue sin salir de acá.

#### El desglose de cada día (2026-11-01)

Lo pidió el cliente: que al abrir su link la persona *"ve todos sus datos de
forma ordenada, cuánto por turno, cuánto propina, cuánto se le restó por
alguna razón, los extras"*.

Cada día del periodo es una tarjeta. Hasta ese día era
**una línea con una sola cifra** — que es justo la que no se puede revisar:
quien ve $35.000 y esperaba $40.000 no tiene cómo saber si le descontaron
algo, si le pagaron horas extra o si está mal. Ahora cada día es una tarjeta
con la jornada, las horas extra con su cálculo (`2 × $4.000`), **cada ajuste
con su motivo**, la propina y el total.

- **El motivo es la parte que importa.** Es lo único que explica un
  descuento un mes después, y es exactamente para esto que se escribe al
  cerrar el día. Cada ajuste va en su línea: sumarlos en una sería volver a
  esconder el porqué. Sin motivo escrito dice *Descuento* o *Extra* según el
  signo, no un guion mudo.
- **Acá la propina SÍ va sumada en el total**, al revés que en las cuentas
  del negocio: para quien la recibe es todo lo mismo. Mostrada aparte, eso
  sí, y **arriba del total y no debajo** — un total seguido de otra cifra se
  lee como si esa otra no estuviera contada, que es la duda que esto viene a
  sacar.
- **Los montos negativos llevan el signo adelante** —`−$20.000`— y en rojo,
  la misma convención del resto del panel.
- **Si los pedazos no suman el total, la página lo dice.** `pagoDe()` nunca
  baja de cero, así que un descuento mayor que la jornada deja ese día en
  cero y deja de cuadrar. Es raro; callarlo haría que la persona sumara con
  la calculadora y le diera otra cosa.
- **Sigue sin mostrar lo de nadie más**, y las actividades extras siguen sin
  aparecer acá: el desglose es de sus propios turnos.

#### Lo que gané y lo que viene: dos pestañas, semanas con nombre (2026-11-04)

Lo pidió el cliente: que se distinga bien qué semana se está mirando, con
flechas para ir *"próxima semana, próxima semana"*, y **un botón presente
para las semanas futuras** con lo básico de cada turno.

- **Arriba, dos botones grandes**: **💰 Lo que gané** y **📅 Lo que viene**
  (`?v=viene`), con cuántos turnos vienen en una cuenta dorada. Antes lo que
  viene estaba al pie, debajo de todas las cuentas.
- **La semana elegida va en grande, con su nombre** —*Semana pasada*, *En
  curso*, *Próxima semana*, *Hace 3 semanas*— y **flechas ◀ ▶ de 48px sin
  tope**. Sigue abriendo en la semana pasada, que es la que se paga.
- **Debajo, la escalera de semanas** (`escaleraDeSemanas()`): la próxima, la
  en curso y la pasada siempre, y las demás solo si tienen turnos. Cada fila
  dice si tuvo actividad —*2 días · $71.000*, *1 turno por venir*, *sin
  turnos*—. La en curso va rellena de dorado con un punto que late; la
  pasada en verde, porque es la que te pagan; las que vienen en celeste.
- **Un turno que viene es una tarjeta grande**: el día, el puesto, **el
  pronóstico** (ícono, máxima y en palabras), desde qué hora, **cuánta gente y
  cuántas reservas**, y qué se prepara. Ni nombres ni montos de clientes: es
  cuánto trabajo viene, no de quién. Un día de preparación lo dice.
- **El pronóstico lo pide el servidor** a MET Norway, con la misma caché de
  una hora que `/api/clima`; si no responde, la página sale igual sin el
  ícono. Llega a unos 9 días.
- **En la semana en curso, los turnos que todavía no llegan van arriba**, en
  *Por trabajar*, y ahí no se dice "no hay nada anotado": debajo de turnos
  que vienen se leía como que algo falló.
- **Se probó con una copia de la página sobre datos falsos**, porque `/mi`
  lee la planilla directo y no hay ruta que simular. A 393px no se corre de
  lado, y tres ▶ desde la semana pasada llegan a *En 2 semanas*.

### Lo que falta decidir

- **De dónde sale el monto de la propina.** Hoy lo escribe a mano un
  encargado al pasar lista, que es lo que pidió el cliente. Si alguna vez
  llega por Shopify, habría que decidir si se lee de ahí o se sigue
  escribiendo.
- **Ojo con los descuentos por atraso**: el panel los registra sin problema,
  pero si ese monto se descuenta de una liquidación formal, los descuentos al
  sueldo tienen reglas en Chile. Conviene confirmarlo con quien les lleve la
  contabilidad antes de usarlo así.
- ~~Si "el encargado de pagos" no es el administrador~~ — **resuelto el
  2026-10-22**: existe el rol `pagos`, que desde el 2026-11-01 es el
  encargado más la plata — ver "El rol de pagos".

## El panel se explica solo (2026-10-30)

Lo pidió el cliente: *"tenemos que pensar también sobre un sistema de
enseñanza interactiva dentro del sitio para los que lo acceden la primera
vez… signo de interrogación, clic, quiero aprender más y se abre y aprendo
más sobre esto"*.

Son dos cosas separadas y conviene no confundirlas: **una tira que se ofrece
al llegar** y **un `?` que se pide cuando hace falta**.

### Todos los textos viven en `ayudas.ts`

Si cada pantalla escribiera su explicación dentro de su JSX, corregir el tono
o una palabra sería recorrer doce archivos, y nadie podría leer de una
sentada lo que el panel le está enseñando a la gente. Juntos se leen enteros
y se corrigen en un lugar.

Cómo están escritos, que es la parte que importa:

- **Dicen qué se hace, no qué es.** *"Acá se mira cómo viene la ocupación"*
  sirve; *"esta pantalla muestra una grilla de fechas"* no le sirve a nadie.
- **Sin palabras del oficio.** Ni endpoint, ni registro, ni sincronizar.
- **Cortos**: dos o tres párrafos, unos pasos numerados y un *Ojo* con la
  única advertencia que conviene leer antes de tocar algo. Una ayuda larga no
  se lee, y una que no se lee es peor que ninguna porque ocupa el lugar de la
  buena.
- **No inventan datos del negocio.** Ningún precio, ningún horario, ninguna
  capacidad: eso sale de la planilla y cambia. Acá se explica el panel.

Hay una por pantalla —calendario, día, turnos, equipo, extras, informe,
menús, configuración, cuentas, bitácora— más una para **marcar quién vino**,
que es lo único que de verdad se aprende dentro de la ventana del día.

### El `?` se pide, no aparece

No hay globitos que salgan solos ni carteles que haya que cerrar: quien ya
sabe usar el panel no ve nada distinto, y quien no sabe tiene el mismo signo
en el mismo lugar en todas las pantallas. **Una ayuda que interrumpe se
aprende a cerrar sin leerla.**

### El recorrido: cuatro pantallas, ofrecido dos veces

**Son pantallas de texto, no globitos flotando sobre la página**, que era la
otra forma de hacerlo. Un globito hay que anclarlo a algo que esté a la
vista: en un teléfono la mitad quedan fuera de pantalla, y si alguien hace
scroll el globito apunta al aire. Cinco pasos leídos de corrido no se rompen
nunca. Cada uno con un enlace para ir a ver la pantalla de la que habla, y
unos puntos que dicen cuánto falta — sin eso, *Siguiente* podría ser el
segundo de cuatro o el segundo de veinte, y la diferencia es si alguien sigue
o se sale.

**Se ofrece dos veces y no más.** Una sola oferta se la pierde quien entró
apurado; una oferta eterna se vuelve parte del fondo y deja de verse. Quien
lo termina o lo cierra no lo ve nunca más, y de todas formas se puede volver
a abrir desde el `?` del calendario, que es donde vuelve quien se perdió.

**Se recuerda en `localStorage`, o sea por navegador y no por persona.** Si
el equipo comparte un teléfono, la tira aparece una vez para ese teléfono.
Hacerlo por persona obligaría a escribir en la planilla cada vez que alguien
mira un cartel, y eso no vale lo que cuesta.

**No aparece en `/mi/`, en `/semana/` ni en la entrada**: las tres las abre
gente que no administra nada, y un recorrido por el panel sería ofrecerle una
visita a una casa en la que no vive.

> **Desde el 2026-11-12 el recorrido es uno por rol**: ver "La ayuda de cada
> rol y el botón 💬 Comentar". Lo de arriba sigue valiendo —pantallas de
> texto, ofrecido dos veces, `localStorage`—, pero ya no son cuatro pasos
> fijos y la recepción ya no queda fuera.

### La ayuda de cada rol y el botón 💬 Comentar (2026-11-12)

Lo pidió el cliente al cerrar el testeo: que los recorridos por rol que se
armaron para probar el panel queden **dentro del panel**, como ayuda para
volver a revisar cosas, y que el formulario de comentarios del recorrido se
integre al sistema **con la misma planilla** donde ya los trabaja.

**La ayuda: `/ayuda`, con el botón ❓ Ayuda en la cabecera de todas las
pantallas** (`components/AyudaRol.tsx`, lógica pura en `lib/ayudaRol.ts`).

- **No hay una lista escrita por rol.** Se arma con dos fuentes que ya
  existían: qué pantallas abre la cuenta (`PAGINAS` filtrada por `puedeVer()`,
  igual que el menú) y cómo se explica cada una (`AYUDAS`, los textos del
  `?`). Un permiso que cambia de manos o un rol nuevo cambian la ayuda solos.
- **`PAGINAS` se mudó a `lib/paginas.ts`** y ganó `tema`, la llave de su
  texto en `AYUDAS`. `Nav.tsx` la vuelve a exportar. Se mudó porque la ayuda
  y las pruebas no pueden importar un componente.
- **Recepción y Vendedores no tenían texto** y ahora lo tienen. Una prueba
  fija que **toda pantalla del menú tiene el suyo**: una nueva sin texto no
  pasa `npm run prueba`.
- **La página**: arriba *▶ Ver el recorrido de tu panel* (el único relleno);
  una tarjeta por pantalla con el texto entero del `?` y *Ir a …*; y **qué
  puede y qué no tu cuenta** (`resumenRol()`), que contesta *"¿por qué no
  tengo esto?"* antes de que haya que preguntarlo. Al final, Comentar.
- **El recorrido de bienvenida ahora es por rol** (`recorridoDe()`): quién
  eres, un paso por pantalla con su botón para ir, y dónde volver. Antes eran
  cuatro pasos fijos que le mostraban Turnos y Equipo al vendedor, que no
  entra ahí. **Se recuerda por rol** (`brasas-recorrido-<rol>`), así que un
  cambio de rol vuelve a ofrecerlo. **La recepción ya no queda fuera**: la
  anfitriona tiene su recorrido de una pantalla.

**Los comentarios: 💬 Comentar en la cabecera** (`components/Comentar.tsx`,
`/api/comentarios`, lógica pura en `lib/comentarios.ts`).

- **Escribe en la planilla del testeo del cliente, no en la del panel**:
  *Gran Testeo - Panel*, de la cuenta contacto@, pestaña `Comentarios`, con
  **las mismas once columnas y en el mismo orden** que ya usaba. Su hoja
  `Panel` y su forma de trabajarlos (Estado, Prioridad, Respuesta) no cambian.
- **Se conecta con `COMENTARIOS_SHEET_ID`** y compartiendo esa planilla con
  la cuenta de servicio como editor. **Sin la variable el botón no aparece**
  y la ayuda no lo nombra: no hay un botón que responda error.
- **Nombre, rol y pantalla los pone el servidor** desde la sesión
  (`pantallaDeRuta()`), no la persona: quedan tres decisiones —qué es, qué
  pasó, para qué— en vez de siete campos. Un administrador en *Ver como…*
  queda anotado como *Vendedor (visto por Administrador)*.
- **Las cuatro clases son botones a la vista** (Me falta, Algo falla, No se
  entiende, Idea), con ✓ además del color. **Se manda a mano**, no se
  autoguarda: es un mensaje que le llega a alguien.
- **Cuesta una escritura y cero lecturas** de Google
  (`agregarFilaEnOtraPlanilla()` pone el nombre de la pestaña tal cual en el
  rango, sin pedir la lista de títulos). `npm run comentarios` lo comprueba
  contra el Google falso: una fila, once columnas, cero lecturas, y un texto
  que parece fórmula no entra como fórmula.
- **El Apps Script de esa planilla vive en `planilla-comentarios/`.** Lo que
  escribe el panel llega por la API y no dispara `onEdit`, así que su `Panel`
  se pone al día **al abrir la planilla** (`onOpen`) o con *Testeo →
  Actualizar panel*. Cuenta los roles con los nombres que lleguen, nuevos o
  viejos.
- **Lo que no hace todavía**: adjuntar una captura (se pide por WhatsApp; el
  panel ya sabe subir a Drive, es el paso siguiente), y el link personal del
  trabajador (`/mi/`) no tiene el botón, porque no tiene sesión.

### Los dos calendarios se ven iguales (2026-11-13)

Lo pidió el cliente: el calendario de **Reservas** (la portada) y el de
**Cotizaciones** tenían que *"sentirse iguales, como ya estoy en el mismo
mundo"*. Del de Reservas, el diseño general —*"más redondo, más
elaborado"*—; del de Cotizaciones, **la fecha**: *MIÉ 11* con el número
grande, que gana espacio frente a *"Miércoles 11 de noviembre"*.

- **`FechaDia.tsx`**: la fecha de toda tarjeta de día (el día de la semana
  corto y el número a 28px; 20 en la tarjeta achicada). El mes lo dice la
  caja de la semana; el nombre completo va en el `aria-label`. La usan
  `TarjetaDia` (frente y dorso), `DiaCompacto` y la tarjeta de Cotizaciones.
- **La tarjeta de Cotizaciones tomó el marco de la de Reservas**: borde y
  fondo según el estado del día (`COLOR_TARJETA`), lo reservado en grande con
  **la misma barra** (`BarraDia`, que salió de `TarjetaDia` para compartirla)
  y el botón *+ Cotizar este día* en un pie separado por una línea. Encima,
  lo propio de Cotizaciones: las pastillas de lo cotizado y *N personas
  posibles, sin confirmar* en rosado.
- **La caja de la semana es la misma** en los dos: `rounded-lg`, el rango en
  negrita con una línea debajo y la pastilla *ESTA SEMANA*, y las tarjetas
  con 12px de separación.
- **Iguales, pero cada uno con su tono** (segunda vuelta, el mismo día; lo
  pidió el cliente: *"se tiene que sentir igual, pero distintivo"*, y que
  Turnos entre en la misma familia). **Igual en los tres**: la fecha
  (`FechaDia`, también en las celdas de Turnos y en sus avisos de días por
  cerrar, ahí con el mes: *DOM 8 nov*), las tarjetas pintadas por el estado
  del día y la caja de la semana o del mes. **Distinto**: un tono por sección
  (`BandaSeccion.tsx`, `TONO`), en una **banda de título** con ícono y en el
  marco de las cajas —**Reservas dorado** 📅, **Cotizaciones rosado** 💼 (el
  color que ya significa "cotizado"), **Turnos celeste** 👥— con la pastilla
  *ESTA SEMANA* rellena del mismo tono (**cambió el 2026-11-13**: la caja
  lleva solo un borde fino del tono y *ESTA SEMANA* es una pastilla neutra,
  igual en todos; ver *Hoy, esta semana y los pendientes de cada cuenta*).
  Las clases de cada tono van escritas
  enteras, porque Tailwind solo genera las que encuentra literales. En Turnos,
  la letra de las celdas pasó de 12 a 13px como en los otros dos
  (`HABIA` 8 → 0).
- **De paso, la regla PlayStation en lo que comparten**: la palabra bajo el
  punto (*PÚBLICO*) de 12 a 13px, *ESTA SEMANA* de 10 a 13, la línea del mes
  de 12 a 13, y *Enviar planilla semanal* pasó de texto suelto a botón.
  `HABIA` de `letra-chica` bajó (PuntoDia 1 → 0, CalendarView 5 → 1). Queda
  a propósito el *Renovarlo* del link de la planilla, chico porque casi
  nunca se aprieta.

### Lo importante arriba y chico, y el calendario enseguida (2026-11-13)

Lo reclamó el cliente con una captura de Cotizaciones: *"se desproporcionó…
debería ser mucho más chico, alarmante… no puede ser que la información más
importante se anote como lista Excel… tiene que ser compacto, y luego el
calendario"*. Se midió dónde empezaba el calendario y se aprobaron las
propuestas juntas (*"sí, aplica todo junto"*):

| Pantalla | Antes | Después |
|---|---|---|
| Cotizaciones, computador | 1,75 pantallas | **0,52** |
| Cotizaciones, celular 393 | 3,06 | **1,30** |
| Portada, computador | 1,09 | **0,76** |
| Portada, celular 393 | 1,81 | **1,23** |

(Mismos datos de prueba: un sobrecupo, un pedido de exclusivo y los
pendientes de cobro de Cotizaciones.)

- **La banda de la sección es una línea** (`BandaSeccion.tsx`): ícono,
  *SECCIÓN · Título*, el `?` a la derecha y la frase al lado. **Desde la
  tarde del 2026-11-13 ya no es una caja**: iba con fondo de color y borde
  alrededor, y el cliente, después de cerrar el aviso de Cotizaciones, la
  leyó como un aviso que no se cerraba (*"no desaparece esta franja de
  aviso"*). Ahora es un título con **una línea del tono debajo**, sin fondo,
  igual en Reservas, Cotizaciones, Turnos y Extras. En celular el
  título se parte adentro —dos líneas a lo más— y nunca se va debajo del
  ícono. Vale para Reservas, Cotizaciones y Turnos.
- **Los pendientes de Cotizaciones son una fila de pastillas**
  (`Pendientes.tsx`): *↩ devoluciones*, *💰 saldos por cobrar* (con la
  insignia roja *N vencido*), *🧾 cobros por revisar*, *✓ pagó y falta
  ganarla*, *📨 esperando respuesta*, *⌛ vencen pronto*, *vencidas*. Cada
  una con su color y su número; **una lista abierta a la vez**, debajo, con
  una fila por cotización (`FilaPendiente`: quién, el dato y *Abrir →*).
  Antes eran siete cajas apiladas, cada una con su título y su lista
  abierta. *Esperando respuesta* va adentro con `embebida`.
- **El sobrecupo es una línea roja por día** (`AvisoSobrecupo.tsx`): el
  día, cuántos sobran, *158 de 150 · en riesgo: …* y *Decidir →*; la
  explicación pasó a un `?`.
- **La bandeja de aprobaciones va en filas** (`BandejaAprobaciones.tsx`):
  una línea por pedido —*Fran pide **25%** de descuento · Empresa XYZ ·
  sábado 14*— con su botón principal a la vista (*✓ Aprobar 25%*, *✓ Subir a
  140*, *✓ Ampliar a 132* + *Soltar una →*). El resto —para quién, a qué hora
  lo pidió, el motivo, *✕ Rechazar*, *Ver el día*— se abre con *Más ▾*. **El
  exclusivo** no se aprueba de un toque: su fila trae *Ver y decidir ▾*, y
  ahí están el plazo, *⏸ Dejar de vender el día*, *✓ Aprobar* y *✕
  Rechazar*, con las mismas preguntas de antes. En celular el texto va
  arriba y los botones debajo (`min-w-[14rem]`), para que no se apriete en
  una columna angosta.

#### Los avisos de la recepción guían hasta la reserva

Lo pidió el cliente: con varios avisos, *"colapsar y mostrar los distintos
avisos y ofrecer el link directamente al día de problema… iluminarlo más la
sección de problema con un fondo rojo… no rojo full… guiar más al
usuario"*.

- **En la portada** (`AvisosRecepcion.tsx`), para quien tiene
  `asistencia`: con **uno**, se ve entero —*Hoy 13:42 · Familia Soto ·
  Llegaron 6 de 4* y *Ir a la reserva →*—; con **varios**, una línea *📣 3
  avisos de la recepción sin resolver* con *Ver ▾*, que los lista igual, el
  más nuevo primero. Antes decía *"La recepción dejó 2 avisos hoy"*, sin
  nombres.
- **Entran los de días anteriores** mientras nadie los resuelva. Antes
  contaba solo los de hoy, así que uno de ayer sin resolver desaparecía de
  la portada. Sale de las reservas que la portada ya carga: **ninguna
  lectura más**.
- ***Ir a la reserva*** lleva a `/dia/<fecha>#reserva-<fila>`: la página del
  día muestra *Todas* (para que no la esconda un filtro ni *Mías*), abre
  esa reserva, baja hasta ella y **la hace destellar** dos veces (`.destello`
  en `globals.css`, apagado con `prefers-reduced-motion`).
- **En la página del día**, arriba, una franja *📣 N avisos de la recepción
  por resolver:* con un botón por nombre que hace lo mismo sin recargar. La
  reserva con aviso va **en rojo suave con borde rojo**, y el aviso —*13:42 ·
  Llegaron 6 de 4*, con *Editar la reserva* y **✓ Resuelto**— queda a la
  vista **sin abrirla**. Al resolverlo vuelve a verse como las demás.
- **Rojo suave y no ámbar**, en la portada, el día y la cara *Reservas* de
  `/turnos` (que ahora dice *Ir a la reserva →*): ámbar en el panel ya
  significa *falta cobrar*.
- `revisarPlayStation()` a 393 y 1280 sin hallazgos en la portada, la
  bandeja abierta, el día y Turnos; ninguna página se corre de lado.

### Extras entra en la familia: el añil (2026-11-13)

Lo pidió el cliente: *"llevar el calendario de extras al mismo formato que
los otros"*. `CalendarioExtras.tsx` quedó como Turnos, que también es un mes:

- **La banda** *🎠 EXTRAS · ACTIVIDADES EXTRAS* con su `?`, y **la caja del
  mes** con el tono de la sección.
- **Un tono nuevo, añil** (`--anil`, `-fuerte`, `-texto`, en las dos
  paletas; `anil` en `TONO`). Hacía falta uno propio y los que quedaban ya
  significan algo: café es *preparación*, morado *exclusivo*, verde
  *pagado*. Cambiarlo es cambiar el tono de la banda y de la caja.
- **La celda es la de Turnos**: `FechaDia` (*SÁB 14*), el punto y la palabra
  del estado (*PÚBLICO*, *CERRADO*…), el pronóstico, *112 personas* y
  **🎠 2 actividades** con su monto en añil. **La celda la pinta el estado
  del día**, como en los otros: antes un día con actividades se pintaba
  dorado y perdía el color que dice si ese día abre, que es justo lo que
  esta pantalla quiere mostrar antes de contratar un castillo.
- ***! N sin confirmar*** pasó a la pastilla con borde del pie de la celda,
  como *! Sin cerrar* en Turnos, y **solo en un día que ya pasó**: *sin
  confirmar* es que nadie marcó si vino, y en un día que todavía no llega
  eso es lo normal.
- `revisarPlayStation()` a 393 y 1280 sin hallazgos ni página corrida de
  lado.

### Hoy, esta semana y los pendientes de cada cuenta (2026-11-13)

Lo reclamó el cliente mirando Cotizaciones: la semana en curso iba con un
fondo rosado *"que no lo haces en ningún otro lado… sigue a un hilo
conectivo"*, y el rosado *"se junta mucho con los avisos en rojo arriba"*.
Y que en *Pendientes* cada cuenta vea **solo lo que ella tiene que
arreglar**, sin cambiar la forma de los avisos.

**Un solo hilo para marcar el ahora, en los cuatro calendarios.** Había
cuatro formas: un fondo dorado casi invisible en Reservas, uno rosado en
Cotizaciones y un anillo dorado en Turnos y Extras —el mismo anillo que en
Cotizaciones quiere decir *día abierto*—, y Reservas no marcaba hoy. Ahora:

- **Una palabra en una pastilla con borde, sin color** (`MarcaAhora`, en
  `FechaDia.tsx`): ***HOY*** al lado de la fecha del día —la pone
  `FechaDia` sola, así que sale igual en Reservas, Cotizaciones, Turnos y
  Extras, y el `aria-label` dice *Hoy, …*— y ***ESTA SEMANA*** al lado del
  rango de la semana en Reservas y Cotizaciones. El anillo dorado de hoy en
  Turnos y Extras se sacó.
- **Las cajas de semana y de mes no llevan fondo**: solo un borde fino del
  tono de la sección (`TONO[…].caja`). La semana en curso va en la misma
  caja que las otras. El tono sigue entero en la banda del título.
- **El color queda para lo que significa algo**: el estado del día en la
  tarjeta y los avisos.
- **Lo de cada sección, en pastilla** (2026-11-13, lo pidió el cliente: en
  Extras *"los 40 mil… no deberían ser texto libre, sino también como un
  botón, como en el otro calendario"*). En las celdas de Extras, **🎠 2** y
  **$310.000** son dos pastillas añil (`Pastilla tipo="extras"`); en Turnos,
  **👥 8 en el equipo** es una dorada (`tipo="equipo"`), que en el celular
  dice solo **👥 8** porque la celda mide 117px. Van en dos pastillas y no
  una porque juntas se partían en una burbuja en el celular. Mismo borde que
  lo cotizado: es un dato del día, no algo hecho. El `?` de las dos pantallas
  lo explica.
- **Hoy, más marcado** (2026-11-13, segunda vuelta; lo pidió el cliente:
  la pastilla *"está bien… pero ayuda mucho si está bien marcado el día
  hoy"*, sobre todo en Turnos y Extras). La tarjeta o la celda de hoy lleva
  **un borde grueso del color del texto** alrededor (`MARCO_HOY` en
  `FechaDia.tsx`: `outline` de 3px, que no mueve nada de lugar y va encima
  de las celdas vecinas), y la pastilla ***HOY*** va **rellena**
  (`MarcaAhora relleno`); *ESTA SEMANA* sigue delineada. Igual en los
  cuatro calendarios —las tarjetas de Reservas (las dos caras y la
  compacta), Cotizaciones, y las celdas de Turnos y Extras—, al tamaño de
  cada uno. **Neutro y no dorado**: en Cotizaciones el anillo dorado ya
  dice *el día que abriste*, y los dos pueden estar a la vez.

**Los pendientes son de cada cuenta** (`CotizacionesVista`, rótulo *Tus
pendientes*):

- **Los de una cotización salen de las suyas**: *saldos por cobrar*, *pagó
  y falta ganarla*, *esperando respuesta*, *vence pronto* y *vencieron sin
  cerrar*, de las cotizaciones que creó esa cuenta (con su grupo de
  alternativas entero, como en *Mías*). **No cambian con *Mías / De
  todos***: ese par sigue filtrando el calendario y las listas, y la marca
  *esperando respuesta* de cada tarjeta sigue a lo que se mira.
- **Los del rol de pagos son de quien paga**: *cobros por revisar* y
  *devoluciones por hacer*, de **todas** las cotizaciones, porque revisar y
  transferir es su trabajo y no el de quien vendió.
- **El sobrecupo** (la línea roja de arriba) ya venía por cuenta: el
  vendedor lo ve solo cuando la reserva en riesgo es suya.
- Comprobado con la mitad de las cotizaciones de prueba a nombre de una
  vendedora: el administrador ve *3 saldos (1 vencido) · 5 por revisar · 1
  pagó y falta ganarla · 2 esperando · 1 vence pronto*, y ella *3 saldos ·
  1 esperando · 1 vence pronto*. Sumados dan lo que antes veían todos.

### Cotizaciones: el calendario sin botón, y *🔎 Buscar* (2026-11-13)

Lo preguntó el cliente: *"¿es necesario el botón calendario? Creo que el
botón todas ya es el calendario"*. No lo era —*Todas* abría una lista sin
semanas, con el buscador por cliente o N° y los filtros por estado, el único
lugar para buscar una cotización o ver las perdidas—, pero la confusión
tenía dos causas reales: *Calendario* se veía como una acción suelta, y
*Todas* se confundía con *De todos*, que dice de quién son.

- **El calendario no tiene botón**: es lo que se ve siempre.
- ***Todas* pasó a llamarse *🔎 Buscar***. *Sin fecha* quedó igual.
- **Los dos se encienden al apretarlos**, y apretarlos de nuevo —o el botón
  ***← Volver al calendario***, que aparece arriba de su lista— vuelve a las
  semanas.
- Adentro de *Buscar* sigue el filtro *Todas* de los estados: ahí no se
  confunde, porque va al lado de *Activas*, *Ganadas*…

### Lo cotizado, en pastillas iguales en todo el panel (2026-11-13)

Lo pidió el cliente mirando una tarjeta de Cotizaciones: *candidato* y
*ganada* eran pastillas, y *"40 personas posibles, sin confirmar"* un texto
suelto debajo —*"no cambiar entre medio de nuevo el estilo por realmente el
mismo tipo de información"*—. Y de ahí salió la regla de coherencia de
arriba. El mismo dato iba de tres formas: en la portada una pastilla
cuadrada con un punto que decía *presupuesto*, en Cotizaciones ese texto
rosado, en Turnos otra línea de texto.

- **`Pastilla.tsx`**: `Pastilla` (*candidato*, *cotizado*, *ganada*,
  *alerta*) y `PastillaCotizado` —*1 cotización · 18 posibles*, en rosado—.
  **La forma dice qué tan firme es**: lo posible con solo borde, lo hecho
  con borde y relleno suave, lo que espera con borde grueso.
- **Las tres pantallas la usan**: la tarjeta de Cotizaciones (la gente
  posible entra en la fila de pastillas), la de la portada (dice
  *cotización* y no *presupuesto*, como la sección) y la celda de Turnos,
  en su versión corta (*18 posibles*) porque la celda es angosta.
- **En Cotizaciones, la rosada cuenta solo lo mandado** (el mismo día, lo
  pidió el cliente: *"un candidato y 40 posibles son lo mismo"* —la tarjeta
  decía *1 candidato* y *40 posibles*, y las 40 eran del candidato—). Cuenta
  solo *Enviada* y *En negociación* (`cuentaEnElCalendario()`), el mismo
  criterio de la portada, así que los dos números calzan. **La pastilla
  *candidato* se sacó**. Los candidatos y borradores **solo los ve quien los
  creó**, en una pastilla de borde cortado y sin color —*✎ 2 tuyas sin
  mandar*— para que se acuerde de recontactar; nadie más, tampoco el
  administrador. La franja que se abre al apretar el día, *Sin fecha* y
  *🔎 Buscar* siguen mostrándolas todas: ahí se trabaja con ellas.
- **Un día sin nada visible no aparece** (el mismo día, lo pidió el
  cliente): un día fuera del calendario del local se muestra solo si esa
  cuenta ve algo en su tarjeta —lo mandado, una ganada o lo suyo sin mandar
  (`seVeEnLaTarjeta`)—. Antes salía por un candidato ajeno y la tarjeta
  decía *nada cotizado*. Un día abierto del local sigue apareciendo vacío,
  porque ahí se puede cotizar.

### El botón *Mías*, igual en todo el panel (2026-11-13)

Lo pidió el cliente: *"ya en varios textos existe el botón mías —reserva
mía, cotización mía— y quiero que sutilmente le des un aspecto uniforme por
todo el sitio… no cambies nada en la estructura"*. Había tres formas:
*Mías / De todos* en Cotizaciones con borde celeste, y el *👤 Mías* de la
página del día y el *Mías / Todas* del bloque de sobrecupo en dorado —el
mismo dorado de los filtros del pago que van al lado en la página del día—.

- **`BotonMias.tsx`**: `BotonMias` (*👤 Mías*) y su pareja `BotonTodos`
  (*👥 De todos* / *👥 Todas*). Pastilla redonda de 44px, el número en una
  burbujita, y **elegido en celeste** —el que ya usaba Cotizaciones—, así no
  se confunde con un filtro dorado.
- **Solo el aspecto**: cada pantalla sigue filtrando como antes. En la
  página del día sigue siendo un botón que se prende y se apaga; en
  Cotizaciones y en el sobrecupo, un par.
- Comprobado a 393 y 1280 en las tres, el sobrecupo mirando como vendedor
  (que es cuando aparece el par): `revisarPlayStation()` sin hallazgos.

### Los avisos fijos se cierran para siempre (2026-11-13)

Lo pidió el cliente primero sobre la frase de Cotizaciones —*"Lo cotizado no
ocupa cupo: recién al marcarla ganada se vuelve reserva"*: le gusta que esté
presente, pero ocupa mucho para estar siempre— con una ✕ *"que realmente
funciona bien para que no vuelva este aviso después más, como muchas veces
pasa en otros sitios"*. Y después: *"pon esa misma X en los otros avisos
fijos del panel"*.

**Un aviso fijo es un texto que explica la pantalla y no cambia con los
datos.** Los avisos que dependen de los datos —sobrecupo, días por cerrar,
*Tus pendientes*, avisos de la recepción, fichas sin turno— **no se
cierran**: tienen que volver cada vez que haya algo.

- **`AvisoFijo`** (`AvisoFijo.tsx`): el texto en **su propia cajita** —fondo
  apenas marcado, borde fino— con **una ✕ redonda de 36px arriba a la
  derecha**. Al apretarla desaparece **la cajita entera**.
  **El primer corte salió mal, y vale saber por qué**: era un botón *✕ No
  mostrar más* dentro de la banda rosada de Cotizaciones. Al cerrarlo se iba
  la frase pero la banda —que es el título de la sección y se queda— seguía
  ahí, y el cliente lo leyó como un aviso que no se cerró. Además el botón
  con texto *"está bastante feo"*. Por eso el aviso va **fuera** de la banda.
- **Se guarda en la cuenta**: columna **`Avisos leídos`** al final de
  `Usuarios` (la séptima), con las claves separadas por coma. Por eso no
  vuelve en el teléfono, en otro computador ni al borrar los datos del
  navegador, que es lo que hace volver los avisos de otros sitios.
- **Cada pantalla lo sabe por la sesión, sin leer la planilla**: al entrar,
  la cookie firmada trae los avisos cerrados de la cuenta (`avisos` en
  `Sesion`), el layout los pasa a `SesionCliente` y `usarAvisoCerrable()`
  los mira ahí. **`POST /api/avisos`** anota la clave en la fila y **vuelve a
  sellar la cookie** con la lista nueva (`resellarConAvisos()`, que no toca el
  rol, la vista gerencia, el *Ver como* ni el vencimiento). *Ver como*
  conserva la lista.
- **La cuenta se busca por el nombre** (`cuentaDeSesion()`), porque la
  sesión guarda el nombre de la persona (*"Ana Pérez"*), no su usuario. **El
  primer corte la buscaba por usuario y en producción no la encontraba**: el
  cierre quedaba solo en ese navegador. Hay una prueba que lo fija.
- **Si la planilla no responde, la sesión igual lo recuerda** y la pantalla
  avisa que no quedó en la cuenta. También queda en el navegador
  (`blp-aviso-leido:<clave>`). La cuenta de emergencia del entorno no tiene
  fila: le queda en la sesión.
- **Solo claves conocidas** (`AVISOS_CERRABLES` en `lib/avisos.ts`, puro
  para que lo use la cookie en Edge): el navegador no puede llenar la celda
  con lo que quiera, y una clave desconocida se ignora al leer. **Sumar un
  aviso fijo nuevo es agregar su clave ahí y envolver el texto en
  `AvisoFijo`.**
- **Guardar las cuentas no la borra**: el `PUT` de `/api/usuarios` conserva
  los avisos leídos de cada fila, igual que la huella de la contraseña.

**Los que tienen ✕** (25): Cotizaciones (lo cotizado no ocupa cupo) ·
Equipo (qué se hace acá y el link personal; la propina; por turno y
contratado; desactivar y no quitar) · Turnos (el mes completo; planificar un
día cerrado; el día de preparación) · Extras (qué se contrata aparte; sin
confirmar no suma; las fichas) · Informe (transferencia masiva; copiar el
sueldo y la propina; el contratado y la propina; la planilla que se
descarga) · Productos (el nombre igual que en Shopify; desactivar y no
quitar) · Clientes · Configuración (se guarda solo; la clave del panel) ·
Cuentas (una cuenta por persona; la puerta de emergencia) · Bitácora ·
Vendedores (la comisión cuenta cuando el cliente terminó de pagar) ·
Recepción (para cambiar algo, avisa al jefe de turno).

**Se dejaron sin ✕, a propósito**: la línea de la portada *"Toca un día para
ver quiénes vienen. N días, hasta… Cambiar el rango"*, porque trae el rango
de hoy y el enlace para cambiarlo, y lo que explica cada pantalla en su `?`,
que ya se abre solo cuando se pide.

- **Lecturas de Google**: ninguna al abrir una pantalla —sale de la
  sesión—; cerrar un aviso gasta una lectura y una escritura, una vez por
  persona y por aviso.
- Comprobado con Playwright a 393 y 1280 contra el servidor y la sesión de
  verdad: la cajita se cierra entera, no vuelve al recargar, y **otro
  navegador con la misma sesión y sin nada guardado tampoco la muestra**.
  `revisarPlayStation()` sin hallazgos en Cotizaciones, Turnos, Extras y
  Equipo.

### Las misiones de la ayuda (2026-11-12, segunda vuelta)

Lo pidió el cliente: la ayuda *"de forma lúdica en distintos pasos"*, con
la regla PlayStation, **"con gráficas originales, no con gráficas que tú
inventas"**, interactiva donde se pueda, y con **el formulario de
comentarios al centro**: que cada rol entienda solo lo que puede hacer.

- **Cinco misiones por rol** (`lib/misiones.ts`): cuatro con una **captura
  real de su panel** y la quinta, **💬 Tu voz**, el formulario de
  comentarios a página completa, con ejemplos de lo que más sirve y lo que
  ya mandaste desde ahí. Cuáles son las cuatro lo aprobó el cliente
  (anfitrión: recepción, llegó, qué cobrar, avisar; vendedor: calendario,
  cotizar, ganar, Mi resumen; turno: el día, turnos, cerrar, recepción;
  operaciones: el día, turnos, corregir, informe; pagos y gerencia: informe,
  pagar, cobros, vendedores; administrador: cuentas, configuración,
  bitácora, Ver como).
- **La pantalla** (`MisionesAyuda.tsx`): cinco botones grandes con barra de
  avance y 🏆 al terminar; la captura en un marco de teléfono con **puntos
  numerados que se tocan** y, al lado, qué es cada uno (tocar un texto
  ilumina su punto y al revés); *✓ Entendido, la siguiente* es el único
  relleno; *▶ Pruébalo* abre la pantalla de verdad; *💬 ¿Esto no te sirve?
  Cuéntalo* lleva a Tu voz con la misión anotada como pantalla. El avance se
  recuerda **por rol en el navegador** (`brasas-misiones-<rol>`).
- **Más PlayStation, el mismo día** (lo pidió el cliente: *"más en partes,
  más en secciones y más claro diferenciado las etapas"*). **Un mapa de
  niveles** arriba —cinco casillas unidas por una línea; hecha en verde
  rellena con ✓, la actual dorada y más grande con *AQUÍ*, pendiente con
  borde cortado, *Tu voz* rosada—, un **marcador** *2/5 hechas* con la barra
  y el 🏆 apagado hasta terminar, y **cada misión en tres etapas con su
  franja de color y su número**: **① Mira** (celeste, la captura), **②
  Entiende** (ámbar, los puntos) y **③ Hazlo** (verde, los botones). *Tu voz*
  va en rosado con *Cuéntalo*, *Lo que más sirve* y *Ya mandaste*. La página
  tiene tres secciones con título propio: *Tus misiones*, *Consulta rápida* y
  *Tu rol*.
- **Al terminar, la misión se cierra y pregunta si quiere más ayuda**
  (2026-11-13, lo reclamó el cliente haciendo el recorrido de encargado de
  turno: *"aprieto entendido y no pasa nada"*). En la última misión,
  *✓ Entendido* la marcaba hecha y se quedaba en la misma —solo cambiaba el
  marcador, arriba y fuera de la vista—. Ahora, con todas hechas, la misión
  da paso a **🏆 Terminaste tus misiones · ¿Quieres más ayuda?** con *⚡ Lo
  que puede hacer tu rol* y *🔎 Cada pantalla, explicada* (bajan a esas
  secciones), *💬 Cuéntame qué te falta* (abre Tu voz), y abajo **No, ir a
  mi panel →** (el único relleno) y *↺ Repasar las misiones*. Las cuatro
  quedan verdes en el mapa, sin *AQUÍ*; apretar una la vuelve a abrir.
  Quien ya las terminó y vuelve a `/ayuda` cae en esa pregunta, no en la
  misión 1. *Entendido* dice *la siguiente →* mientras quede alguna sin
  hacer, en cualquier orden.
  **Es una sola pieza para los siete roles** (`MisionesAyuda`), y se
  comprobó rol por rol con *Ver como*, a 393 y 1280: administrador,
  gerencia general, encargado de operaciones, encargado de turno, pagos,
  vendedor y anfitrión llegan a la pregunta con sus cuatro misiones, sus
  capturas cargan y *Pruébalo* abre pantallas que ese rol sí ve. De paso, la
  tira de bienvenida decía *Cinco misiones* y son cuatro desde que *Tu voz*
  salió de la lista.
- ~~**Las capturas de las misiones son del 2026-11-12**~~ — **rehechas el
  2026-11-13** con el panel de ese día (el título de sección sin caja, las ✕
  de los avisos, *🔎 Buscar*, las pastillas, *Mías*, el encargado de turno
  sin Cotizaciones ni Clientes), y revisadas una por una con sus puntos
  dibujados. Ver *Rehacer las capturas es un comando* más abajo.
- **Tu voz primero, y los poderes en vez de las listas** (2026-11-13, lo
  pidió el cliente: el formulario *"tiene que estar muy presente… en primer
  paso"*, y las listas *puede / no puede* eran *"muy Excel"*).
  - **💬 Tu voz manda** (`VozAyuda.tsx`) es lo primero de `/ayuda`: un bloque
    rosado grande con el formulario abierto, *Lo que más sirve* y *Ya
    mandaste*. **Dejó de ser la quinta misión**: las misiones son cuatro.
    Cuando se baja por la página, un botón flotante **💬 Cuéntame** sube a
    él, y el **💬 Comentar** de la cabecera va en rosado en todas las
    pantallas (borde y fondo, no relleno: no compite con el botón principal).
  - **⚡ Tus poderes** (`PoderesRol.tsx`, `lib/poderes.ts`): cada permiso es
    un poder con ícono y nombre corto, en **cinco mundos** (Reservas y días,
    El equipo, Ventas, La plata, El sistema) con su marcador *2/9*.
    Desbloqueado en verde con ✓; bloqueado gris, punteado y 🔒. Tocar uno
    muestra la frase de `PALABRAS`; uno bloqueado ofrece **🙋 Lo necesito
    para mi trabajo**, que sube a Tu voz con *Me falta* elegido y el pedido
    escrito (`pedidoDePoder()`). Lo desbloqueado sale de `PERMISOS`; una
    prueba fija que cada permiso esté en exactamente un mundo.
  - *¿Esto no te sirve? Cuéntalo* de cada misión también sube a Tu voz, con
    la misión como pantalla.
- **Tu voz se pliega: *Aquí tu voz cuenta* y 💬 Coméntame** (2026-11-13,
  segunda vuelta; lo pidió el cliente: *"que no ocupe desde el inicio todo
  el espacio… lo primero que tengo que ver es: haz esta tarea"*, y el
  formulario *"como un cliquéame"*). Lo de arriba sobre el bloque grande
  abierto quedó atrás:
  - **Parte cerrado**: una barra rosada de una línea —*Aquí tu voz cuenta ·
    ¿Algo no funciona, no se entiende o te falta? Mándame tu comentario*— con
    **💬 Coméntame**. Apretado, se abre el mismo formulario con *Lo que más
    sirve* y *Ya mandaste*, y *Cerrar ✕*. Justo debajo van las misiones.
  - **El título dejó de ser *Tu voz manda***: al cliente le sonaba a texto
    genérico.
  - **Una sola palabra en todos los lugares que lo abren**: la barra, el
    flotante (*💬 Coméntame*, que ahora abre y sube), *¿Esto no te sirve
    para tu trabajo? Coméntame* de cada misión, *🙋 Lo necesito* de un poder
    bloqueado (abre con el pedido armado) y el botón de la cabecera, que
    pasó de *💬 Comentar* a **💬 Coméntame**.
  - **Coméntame no va relleno**: borde grueso y fondo rosado. El relleno de
    la vista es el *Entendido* de la misión abierta.
- **Las capturas se sacan, no se dibujan**: `pruebas/capturas-ayuda.mjs`
  entra con una sesión de cada rol, hace los clics de cada escena, guarda
  `public/ayuda/<escena>.jpg` y **mide dónde quedó cada punto** —el borde
  izquierdo del botón o texto real, para no taparlo— en
  `public/ayuda/puntos.json`. Si cambia una pantalla, se corre de nuevo
  y los puntos caen solos. **Siempre contra un panel con datos de ejemplo**,
  nunca con clientes de verdad: las fotos quedan en el repo.
- **Rehacer las capturas es un comando** (2026-11-13, para que la regla *la
  ayuda siempre al día* no dependa de armar nada a mano):

  ```
  panel/pruebas/ejemplo/capturas.sh            # las 28
  panel/pruebas/ejemplo/capturas.sh enc-dia    # solo esas escenas
  python3 panel/pruebas/ejemplo/marcar.py /tmp/revision   # los puntos dibujados, para mirarlas
  ```

  Arma una **copia** del panel en una carpeta temporal —el del repo no se
  toca— cuyo `sheets()` lee una planilla en un JSON (`sheets-falso.ts`), la
  llena con datos inventados (`generar-planilla.mjs`: Familia Soto, Andrés
  Pino de Empresa Andes SpA, correos `@ejemplo.cl`), firma una sesión por
  rol (`sesiones.mjs`), la levanta en el 3125 y saca las fotos.
  - **El reloj va fijo** en el viernes 13 de noviembre de 2026 a las 14:25
    de Chile, en el servidor (`reloj.cjs`) y en el navegador
    (`AYUDA_RELOJ`): así *hoy*, *esta semana* y los días por cerrar salen
    igual en cada corrida. Se cambia con `AYUDA_RELOJ=…`.
  - **Sin StrictMode en la copia**: en desarrollo el doble montaje abre una
    ventana dos veces, dispara un autoguardado y mueve los datos entre
    escenas. En producción no pasa.
  - **Si cambió `sheets.ts`** y la copia no encuentra dónde enchufar la
    planilla falsa, el script se detiene y lo dice.
  - Sin red hacia `api.met.no`, las fotos salen sin la pastilla del clima.
  - **Los vendedores del ejemplo** tienen nombre y usuario iguales salvo
    mayúsculas (*Jorge* / `jorge`), y los demás con nombre completo.
- **Las pruebas fijan** que cada rol tenga cuatro misiones con captura y Tu
  voz, que cada escena tenga su foto, **tantos puntos medidos como textos**,
  y que *Pruébalo* nunca mande a una pantalla que ese rol no abre.
- **La gerencia general tiene sus propias capturas** (`ger-…`), con su menú,
  y las misiones de quien paga.
- **El recorrido de bienvenida pasó a ser las misiones**: la tira *¿Primera
  vez acá?* lleva a `/ayuda`, y el `?` del calendario también. Se sacó el
  recorrido de texto (`recorridoDe()`): dos recorridos habrían enseñado dos
  versiones del mismo panel.
- **El formulario se separó** en `FormularioComentario.tsx`, el mismo en la
  ventana de 💬 Comentar y en Tu voz, y **guarda lo escrito sin mandar en la
  pestaña** (`sessionStorage`) por si se cierra la ventana sin querer.
- **Debajo de las misiones queda la consulta rápida**: cada pantalla con su
  `?` e *Ir →*, y *Tu cuenta puede / No es de tu rol*, que invita a contar en
  Tu voz si algo de esa lista hace falta.
- **Pesan 2 MB** las 28 capturas (JPEG a 1,5×, unos 70 KB cada una) y se
  cargan una a la vez, la de la misión abierta.

### La página quedaba trabada al cerrar dos ventanas (2026-10-30)

Lo reportó el cliente, y el síntoma es tan raro que vale tenerlo escrito
entero: **se abría el día en `/turnos`, dentro la ficha de alguien, se
cerraba la ficha con *Cancelar* y el día clicando afuera — y la página
quedaba trabada, sin poder subir a ver el menú.** Había que recargar.

El `body` se quedaba en `overflow: hidden`, que es lo que `Dialogo` le pone
mientras hay una ventana abierta. Reproducido con Playwright antes de tocar
nada: con las dos ventanas ya cerradas, `document.body.style.overflow`
seguía diciendo `hidden`.

**La causa son dos, y las dos valen como regla.**

**Un valor compartido no se puede guardar por copias.** Cada ventana
guardaba por su cuenta "cómo estaba el scroll antes de abrirme", y con dos
abiertas la segunda guardaba `hidden` —puesto por la primera— como si fuera
el estado original. Bastaba con que los efectos corrieran en cierto orden
para que la de abajo terminara restaurando `hidden` al cerrarse. Ahora el
valor lo guarda **la primera que abre** y lo restaura **la última que
cierra** (`trabarElFondo` / `soltarElFondo`), que es lo que de verdad
significa "mientras haya una ventana".

**Y una función escrita en el JSX es una función distinta en cada
dibujado.** `onCerrar` estaba en las dependencias del efecto, y todas las
pantallas lo pasan como `onCerrar={() => salir()}`: el efecto se desmontaba
y se volvía a montar constantemente. Eso rompía las dos cosas que ese efecto
cuida — el scroll, y **la pila de Escape**, porque al re-montarse la ventana
de abajo se sacaba y se volvía a poner *encima* de la de arriba, así que
Escape cerraba la equivocada. Hoy `onCerrar` vive en una `ref` y el efecto
corre **una vez por ventana**.

Comprobado después del arreglo, en los cuatro caminos de cierre —Cancelar,
clic afuera, Escape y *Listo*— y en la ventana de ayuda: el `body` queda
libre, la rueda vuelve a subir, y dos Escape cierran una ventana cada vez,
empezando por la de encima.

### Una ventana hereda el estilo de donde está escrita (2026-10-30)

Vale tenerlo anotado porque el síntoma es llamativo y la causa no se parece:
**la primera versión mostraba toda la ayuda EN MAYÚSCULAS Y EN NEGRITA**.

El `?` vive al lado del título de la pantalla, o sea **dentro de un `<h1>`
con `uppercase`**, y una ventana modal se dibuja donde está escrita, no en la
raíz del documento: hereda `text-transform` como cualquier otro elemento.
Tres párrafos gritados son ilegibles.

Se arregla en `Dialogo` —`normal-case font-normal tracking-normal`— y no
sacando el `?` del título, porque cualquier ventana que mañana se abra desde
otro lugar tendría exactamente el mismo problema.

### Los `?` chicos, uno por cosa (2026-11-11)

Lo pidió el cliente: *"mejor un signo de interrogación más y que explica esta
sección específica en corto que solo un gran signo de interrogación arriba y
tengo que leer todo el chorizo"*. Además del `?` de cada pantalla, ahora hay
**`AyudaCorta`**: un `?` de 30px al lado de un rótulo o un botón, que abre
dos o tres frases sobre **esa sola cosa**.

- **Los textos viven en `AYUDAS_CORTAS`**, en `ayudas.ts`, junto a los de
  pantalla. Regla extra: si una frase bajo el campo ya lo dice, no va `?`.
  Configuración, por eso, casi no tiene: cada campo ya trae su línea.
- **`Campo` acepta `ayuda="llave"`** y pone el `?` junto al rótulo.
- **La cajita va en un portal** (`document.body`): el `?` suele vivir dentro
  de un `<label>`, y sin portal tocar la explicación activaría el campo o
  marcaría una casilla. `react-dom` no trae tipos en este proyecto, así que
  `src/react-dom.d.ts` declara solo `createPortal`.
- **Escape cierra la cajita y no la ventana de atrás**: se escucha en
  captura y se marca usado, y `Dialogo` ignora un Escape ya usado.
- **Los roles se explican desde `PERMISOS`** (`lib/roles.ts`): bajo el rol
  elegido en Cuentas va una línea corta, y su `?` lista **solo qué puede** (lo pidió
  el cliente: lo que no está no es de ese rol; el administrador no lleva lista),
  deducido de la tabla. Un permiso nuevo sin su frase en `PALABRAS` no
  compila, y hay una prueba de que cada permiso aparece una vez por rol.

## El panel tiene tema claro (2026-10-30)

Lo pidió el cliente: *"créame una versión diurna… pero no simplemente blanco
y negro, sino una elegancia"*, con *"un buen contraste de toda la
información"* y *"un juguetón bien de PlayStation, dónde y cómo usar los
botones"*. **Solo el panel** — el sitio público se queda como está, por
decisión suya en la misma frase.

### Los colores son variables, no valores

`tailwind.config.ts` ya no tiene hex: cada color es `rgb(var(--x) /
<alpha-value>)`. **Las clases de los componentes no cambiaron** —`bg-tinta`,
`text-hueso/60`, `border-oro/40` se siguen escribiendo igual— y lo único que
cambia entre un tema y otro es qué vale la variable. La alternativa, prefijar
`dark:` en cada clase de cada pantalla, habría sido reescribir el panel
entero y dejar cada color nuevo con dos lugares donde equivocarse.

Van en canales sueltos (`11 11 10`) porque es lo que `<alpha-value>`
necesita para que `/60` siga funcionando.

**Los tres colores de estado pasaron a tener nombre propio** —`verde`,
`rojo`, `ambar`, `cielo`— en vez de los `emerald-400` de Tailwind, y no es
gusto: de noche el texto de un aviso es claro y de día tiene que ser oscuro,
así que el número de la paleta dejaría de significar lo mismo. Cada uno trae
los tres tonos que de verdad se usan: el base (fondos y bordes con
transparencia), `-fuerte` (bordes y rellenos sólidos) y `-texto`, que es el
único pensado para leerse.

### Qué es el tema claro

**No es blanco pelado.** Papel tibio de fondo (`#FAF7F0`), **tarjetas
blancas encima** y texto casi-negro cálido. Que las tarjetas sean más claras
que la página es lo que las despega; por eso las superficies pasaron de
`bg-hueso/[0.02]` —un tinte que de día se ve *hundido*— a **`bg-panel`**, que
es el token de "superficie levantada" y vale `#14120F` de noche y `#FFFFFF`
de día. Los tintes que **sí** son tintes —un `hover`, un chip, la barra de
ocupación— se quedaron como estaban.

**El dorado se oscurece de día**, de `#C9A227` a `#8A6B12`. El dorado del
sitio sobre crema da menos de 2,5:1: todos los enlaces del panel serían
ilegibles. El oro viejo, más profundo, se lee sobre papel y sigue siendo oro.

**La escala de transparencias no significa lo mismo sobre papel**, y eso hubo
que arreglarlo aparte. `text-hueso/45` de noche da 4,1:1 y de día cae a 2,6:1,
o sea que todo lo secundario —el puesto bajo un nombre, el id de una reserva,
los guiones de "no hay dato"— se desvanecía justo en la pantalla que se mira
con sol encima. Los tramos bajos se suben en un **solo bloque** de
`globals.css`, en vez de escribir `text-hueso/45 dark:text-hueso/60` en los
trescientos y tantos lugares donde aparece.

Ese bloque trajo su propia trampa, anotada porque es fácil de repetir:
**lleva `:root` y un atributo, así que es más específico que las clases
`hover:` de Tailwind** y los enlaces dejaban de ponerse dorados al pasarles
el mouse. Los cuatro colores de hover que usa el panel se vuelven a afirmar
después, con la misma especificidad.

Y **un botón relleno apagado no puede verse roto**: `bg-oro` con
`disabled:opacity-40` de día quedaba crema sobre oro pálido, que no se lee
como nada. Apagado es gris.

### El interruptor

Está en la barra de arriba, y también en la pantalla de entrada —que es la
primera que se abre, y donde alguien se encuentra con el tema que no quería—.
En `/mi/` y en `/semana/` no: ahí la barra es una palabra y el botón sería el
único control de una página de lectura.

- **Arranca en claro desde el 2026-11-01**, por decisión del cliente:
  *"cambia la configuración predeterminada a diurno, es mucho más lindo"*.
  Hasta entonces arrancaba en oscuro, con el argumento de que el equipo había
  aprendido el panel así; ganó el otro, que es que esto se abre de día y en un
  teléfono, muchas veces al sol. **Vale para todo lo que cuelga del layout**,
  así que `/semana/` y `/mi/` —que no tienen interruptor— también abren en
  claro, que era lo que el cliente quería de la planilla semanal.
- **Lo que NO cambió es que no sigue a `prefers-color-scheme`**, y ese
  argumento sí se sostiene: el panel lo usa gente a la que recién se le enseñó
  dónde queda cada cosa, y que la pantalla dependa de una configuración del
  sistema operativo que nadie recuerda haber tocado deja a media docena de
  personas viendo cosas distintas. Hay un valor por defecto, y encima la
  decisión de cada uno.
- **Se recuerda en `localStorage`**, o sea por navegador: el teléfono de la
  jefa de turno puede estar en oscuro y el computador de la oficina en claro.
  Si está bloqueado, abre en claro y el botón sirve para esa sesión.
- **Cambiar el valor por defecto es dar vuelta las dos puntas**: el
  `data-tema` del `<html>` en `layout.tsx` **y** la condición del guion del
  `<head>`, que ahora busca el `oscuro` guardado en vez del `claro`. Si se
  toca una sola, quien no haya elegido nada ve un tema y el guion le pinta el
  otro — el parpadeo que ese guion existe para evitar.
- **Lo pinta un guion de tres líneas en el `<head>`, antes de dibujar.** Si
  esperara a React, a quien eligió el oscuro le aparecería la pantalla clara
  y pegaría un salto a negro en cada carga — el parpadeo clásico, que además
  desconcierta justo a quien menos maneja estos sistemas. No se puede resolver en el servidor: el tema es de cada
  navegador y el HTML de Next se sirve igual para todos.

### Los botones se hunden, y la asistencia es un semáforo

Eso es el *"juguetón bien de PlayStation"*, y resuelve algo real: en un
teléfono no hay cursor que cambie ni `hover` que anticipe nada, así que un
botón y un texto se ven igual hasta que uno de los dos responde.

- **Todo botón del panel se hunde 1px al tocarlo**, con `transition` corta.
  Va sobre `button` y no sobre una clase que haya que acordarse de poner: un
  botón al que se le olvidó es justamente el que se va a sentir muerto. Un
  botón apagado **no** se hunde, porque fingir que respondió sería mentir
  sobre lo único que está diciendo. Respeta `prefers-reduced-motion`.
- **Vino / No vino llevan el punto del semáforo**: lleno cuando ese estado
  está elegido, hueco cuando no. Así la fila se entiende sin leer ninguna de
  las dos palabras —y sin depender solo del color, que para quien no lo
  distingue no diría nada—. El elegido suma un halo suave de su color.

## La regla PlayStation, que vale para todo el panel (2026-11-01)

La dio el cliente como **regla general, no como un pedido suelto**: *"todo
diseño tiene que seguir a la regla PlayStation, botones bien legible, bien
grande… y no detalle chico, letra chica"*. Venía del tema claro —*"un
juguetón bien de PlayStation, dónde y cómo usar los botones"*— y ahora
aplica a cualquier pantalla que se toque.

Qué significa en concreto, que es lo que hay que poder revisar:

- **Lo que se aprieta se ve que se aprieta.** Un botón tiene borde o
  relleno, no es un texto en gris que resulta ser un enlace. Y mide para el
  dedo: **34px de alto o más**, no 16.
- **No hay letra chica donde hay un dato.** 9, 10 y 11px son para una
  marca de agua, no para decir si un día es público o cuántos grados va a
  hacer. El piso del panel es **13px**, y lo que importa va más grande.
- **Contraste de verdad.** Las opacidades bajas —`/35`, `/40`, `/45`— se
  reservan para lo que de verdad es secundario. Un rótulo que alguien va a
  leer con sol encima va a `/60` o más, y cuando tiene color propio usa su
  token `-texto`, que es el pensado para leerse.
- **Se distingue por forma, no solo por color.** Una pastilla con borde se
  reconoce sin leerla y sin distinguir el verde del ámbar; un cuadradito de
  8px al lado de una palabra, no.
- **Los números que se miran de lejos van grandes.** El dato principal de
  una tarjeta es el que se lee cruzando la cocina.

**Esto no cambia el tema claro ni la paleta**, que el cliente pidió
explícitamente dejar como está: *"no cambiar el estilo del diurno, está
súper bonito"*. Lo que cambia es el tamaño, el peso y el contraste de lo que
ya hay.

### Copiar un link avisa abajo de la pantalla (2026-11-04)

Lo reclamó el cliente: al apretar *Copiar link personal* no pasaba nada a la
vista. El aviso existía, pero se dibujaba **arriba de la página** y el botón
vive más abajo, en una ficha o en una semana. Copiar no cambia nada visible,
así que sin un aviso que se vea el botón parecía muerto.

Ahora hay **un solo aviso flotante para todo el panel** (`AvisoFlotante.tsx`,
montado en el layout): sale abajo al centro, por encima de las ventanas, y se
va solo a los 3 segundos. Las pantallas no lo dibujan, llaman `avisar('…')`, y
`copiarConAviso()` junta copiar, avisar y el `prompt` de respaldo sin
portapapeles. Lo usan los tres links que se copian: el personal, el de la
planilla semanal y el de un presupuesto.

### Las listas largas se achican en líneas que se abren (2026-11-05)

Lo pidió el cliente como regla para todo el panel: *"siempre donde
alineamos muchos datos hacia abajo, que los compactamos de forma
inteligente… acortar cuánto tengo que hacer scroll hasta que pierdo la
orientación"*. Es el mismo patrón de las fichas de `/equipo` y de las líneas
del informe: **cerrada, una línea con lo que se hace siempre; apretándola, lo
demás. Una abierta a la vez.**

| Dónde | Cerrada | Abierta |
|---|---|---|
| **Ventana del día** (`/turnos` y *Equipo* del calendario) | nombre, cuánto lleva, y **Vino / No vino** | jornada, horas extra, ajustes con su motivo, propina, total, *Ficha* y *Sacar del día* |
| **Ventana de actividades** (`/extras`) | quién, qué hace, y **Vino / No vino** | actividad, monto, ajuste y motivo, total, *Ficha* y *Sacar del día* |
| **Calendario de la portada** | desde la **tercera semana**, cada día es un campo chico: fecha, estado, barra y gente | apretar un día —o *+ Ampliar*— abre la semana entera con sus tarjetas de siempre |

- **En la ventana del día desapareció la segunda lista**, la de *"Lo que se
  paga este día"*, que repetía a la misma gente con sus montos y doblaba el
  largo de la ventana. Los montos viven ahora en la línea de cada persona;
  abajo quedó solo la propina del día, que es del día y no de alguien.
- **La línea cerrada no envuelve**: el nombre se recorta (`truncate`) y
  *Vino / No vino* queda siempre en el mismo lugar, se llame como se llame
  —la lección de `flex-wrap` de más arriba—. En un teléfono los dos botones
  van con menos aire a los lados (`compacto` en `Asistencia`), sin perder
  alto.
- **Las dos primeras semanas del calendario van siempre abiertas**: la que
  corre y la que viene, que son las que se trabajan. Las abiertas a mano se
  recuerdan solo mientras dura la página.
- **Las grillas de la ventana llevan `grid-cols-1`** y no la columna
  implícita: sin eso, la línea con los dos botones agrandaba la caja del
  puesto por fuera de la ventana en un teléfono (la misma trampa de la
  tarjeta del calendario).

### Los avisos hablan con las palabras de la pantalla (2026-11-05)

Lo notó el cliente en el aviso del informe: decía *"turnos sin pasar
lista"* cuando en el panel el paso se llama **cerrar el día**, y además
mandaba a "la página de cada día", donde ya no se marca nada. *"Pasar
lista"* fue el nombre de una ventana que se jubiló el 2026-10-23 y quedó
viviendo en los textos.

La regla: **un aviso usa el nombre del botón que lo resuelve**, y va en ese
orden —primero qué pasa (*"Hay 4 turnos sin cerrar"*), después por qué y
dónde se arregla (*"falta que el jefe de turno marque si cada persona vino
y cierre el día en Turnos"*)—. Se corrigieron los cuatro textos visibles
que decían "pasar lista"; en los comentarios del código sigue apareciendo
como nombre histórico, y ahí no confunde a nadie.

### Agregar a alguien se busca escribiendo (2026-11-05)

Lo pidió el cliente: *"con tantos trabajadores ya sería útil que cuando
aprietas agregar… se puede buscar por nombre"*. El `<select>` de cada puesto
—y el de las actividades extras— pasó a ser `BuscarPersona`: un botón
*+ Agregar…* que abre un campo con el cursor puesto y la lista que calza
debajo, un botón de 44px por nombre.

- **Busca sin tildes ni mayúsculas, en el nombre y en el detalle** (el
  puesto habitual o la actividad): "jose" encuentra a José, "garz" a los
  garzones.
- **Elegir deja el buscador abierto y vacío**, como el desplegable volvía a
  "" después de elegir: se agregan varios seguidos. **Enter agrega al
  primero** de la lista, y *Listo* o Escape lo cierran.
- **Escape cierra el buscador y no la ventana**, y eso costó un arreglo en
  `Dialogo`: en Next la raíz de React es el propio `document`, el mismo nodo
  donde la ventana escucha el teclado, así que `stopPropagation` no la
  frena. El buscador marca el Escape con `preventDefault` y `Dialogo` ignora
  un evento ya usado (`defaultPrevented`).

### Buscador arriba de la lista de `/equipo` (2026-11-12)

Lo pidió el cliente: *"debería haber un formulario de búsqueda arriba de
toda la lista"*. Un campo **Buscar por nombre, puesto o teléfono** entre el
título *Trabajadores* y *Mostrar desactivados*.

- **Mismo criterio que `BuscarPersona` y el buscador del informe**: sin
  tildes ni mayúsculas (`normalizar()`), "perez" encuentra a José Pérez y
  "cocina" a todo el puesto. **El teléfono también se busca por dígitos
  solos** (desde 3), para que "12345678" encuentre `+56 9 1234 5678`.
- **Filtra lo que se dibuja, no lo que se guarda.** Igual que los
  desactivados, se salta dentro del `map` y no con un `filter` previo: el
  índice `i` de cada ficha tiene que seguir siendo su posición real.
- **La ficha abierta no se esconde aunque deje de calzar**: cambiarle el
  nombre o el puesto a medio escribir la haría desaparecer.
- **Respeta *Mostrar desactivados***. Si no calza nadie visible pero sí un
  desactivado, lo dice: *"Nadie calza con… Hay 1 desactivado que calza:
  muéstralos con el botón de arriba"*, en vez de una lista vacía.
- **Cero lecturas nuevas**: filtra lo que `/api/equipo` ya trajo.

### Los tres botones chicos que quedaban (2026-11-12)

`revisarPlayStation()` marcaba tres botones bajo el piso de 34px en todas
las pantallas, y el cliente pidió agrandarlos:

- **☾ / ☀ del tema** (`BotonTema`): de 26px a un círculo de **36px**, con el
  signo a 16px.
- **Ahora no** del recorrido de bienvenida (`Recorrido`): era texto suelto
  de 20px. Pasa a **botón delineado de 40px**, del mismo alto que *Ver cómo
  funciona*, que sigue siendo el único relleno.
- **El `?` de ayuda** (`Ayuda`): de 30px a **36px**, con el signo a 16px.

Con eso la pasada de Playwright a 393 y 1280px en `/equipo` queda limpia.

### Vino / No vino se marca solo en `/turnos` (2026-11-05)

Lo pidió el cliente: *"saca la opción vino o no vino de la parte del
calendario donde se planifica y donde se ven las reservas… probablemente van
a ser dos distintos roles"*. Quien planifica o mira las reservas no es
necesariamente quien pasa lista.

- **La ventana del equipo** marca asistencia solo con `conAsistencia`, que
  pasa únicamente `/turnos`. Desde el calendario de la portada y la página
  del día la línea de cada persona dice el estado con palabras —*sin
  marcar*, *no llegó*, el monto— sin botones.
- **La tabla de reservas de la página del día** muestra la asistencia como
  una pastilla de solo lectura (*✓ vino* / *✕ no vino* / *sin marcar*). Se
  marca en la cara *Reservas* de la ventana del día en `/turnos`.
- **Bajo el nombre no se repite el estado** (2026-11-05, lo notó el
  cliente: *"vino"* debajo de un botón verde que ya dice Vino). Con los
  botones a la vista, la segunda línea dice solo lo que ellos no dicen —el
  total del día, *contratado*, cuántos ajustes y su propina— y si no hay
  nada, no hay línea. Sin los botones, el estado sí va en palabras.
- **Es una decisión de pantalla, no de permiso todavía**: la API sigue
  aceptando la asistencia de quien tenga `turnos`. Si se separa el rol de
  verdad, el lugar es la tabla de `PERMISOS`, no esconder más botones.

### Tres tamaños de botón en todo el panel (2026-11-11)

La regla de la cotización, aplicada al resto (lo pidió el cliente): **hito,
acción y secundario**. El hito es lo que cierra una etapa y lleva
**`.boton-hito`** sobre `.boton` —52px, letra 16 en negrita, borde doble y
esquinas más redondas—; cambia el tamaño, no el color, así que un hito rojo
sigue rojo. **Uno por vista.**

| Hito | Dónde |
|---|---|
| Cerrar el día | ventana del día en `/turnos` (y *Sí, cerrar el día* en su confirmación) |
| Guardar corrección | un día cerrado |
| Marcar N pagados | la transferencia masiva del informe |
| Sí, cancelar el evento | la ventana de cancelar |
| Marcar ganada | la cotización (con su propio verde) |

**De paso, los botones escritos a mano** —`rounded bg-oro px-4 py-1.5
text-sm` y `rounded border … px-3 py-1.5 text-sm`, una veintena en doce
pantallas— **pasaron a `.boton` y `.boton-relleno`**, así que miden y se
ven igual en todas partes. *Listo*, *Volver* y *Cancelar* quedan como
secundarios delineados.

### El botón del panel vive en `globals.css`, no en cada pantalla

`.boton` —borde, **36px de alto y 13px**— y `.boton-relleno`, el dorado.
Nació el mismo día que la regla y por su causa: cada pantalla se escribía su
propio botón a mano, unos con borde y otros como un texto en gris que
resultaba ser un enlace, y cada uno con su tamaño. Con una sola definición,
subir el piso es tocar un archivo.

- **Un `<a>` también lo lleva.** Se le suma `.tecla`, que es lo que le da el
  hundido al tocarlo que un `<button>` ya trae de fábrica.
- **El relleno es uno por pantalla**, el que dice a qué se vino. Dos
  rellenos en la misma vista es no tener ninguno.

### El rótulo de un campo también tiene piso (2026-11-01)

`Campo` —el rótulo que va encima de cada caja de texto— estaba a **10px al
35%**, que era lo más chico del panel y en el lugar donde menos corresponde:
es lo único que dice qué se está escribiendo ahí. Pasó a **13px al 60%**, y
vale de una vez para las cuatro pantallas que lo usan, que es la gracia de
que viva en un archivo.

Comprobado que ningún rótulo se parte en dos líneas y que ninguna pantalla
se corre de lado, a 393 y 1280.

### El menú de arriba: pastillas, no una lista (2026-11-01)

Lo pidió el cliente mirándolo en el teléfono: *"no se siente cero
PlayStation, se parece a una lista de máquina de escribir"*, y *"repensar el
menú sin cambiar el menú, solo en la presentación"*.

Era eso: **nueve textos de 14px al 70%**, envueltos en dos renglones, sin
nada que dijera que se aprietan. **El menú no cambió** —las mismas páginas,
el mismo orden, la misma tabla de permisos—; cambió cómo se ve.

- **Cada página es una pastilla** con su borde y sus 36px, y **la actual va
  rellena de dorado**. Se distingue por *forma* y no solo por color, que es
  lo que la regla pide: quien no distinga el dorado igual ve cuál es, y
  `aria-current` sigue estando para los lectores de pantalla.
- **La cabecera son dos filas y no una sola que envuelve.** Antes la marca,
  las nueve páginas, el tema, el nombre y *Salir* iban todos en el mismo
  `flex-wrap`, así que en un teléfono se mezclaban — el nombre de la cuenta
  podía terminar entre dos páginas del menú. Arriba va **quién eres y dónde
  estás**; abajo, **a dónde puedes ir**.
- **El nombre de la cuenta subió de 12px al 45% a 13 al 70**, y *Salir* pasó
  a ser un botón. Ese dato contesta "¿con cuál estoy adentro?", y la
  bitácora entera depende de que alguien se dé cuenta.
- **Se descartó la fila que se desplaza de lado**, que es lo que haría una
  app de teléfono: esconde la mitad de las páginas detrás de un gesto que
  hay que adivinar, y este panel lo usa gente a la que recién se le enseñó
  dónde queda cada cosa. **El costo a asumir**: en un teléfono las nueve
  pastillas ocupan tres filas y la cabecera pasó de unos 100px a **197**.
  Se eligió a sabiendas — ocupa más alto y no esconde nada.

Comprobado a 393 y 1280, en los dos temas: nueve pastillas de 36px, **una
sola fila en escritorio** y tres en el teléfono, sin corrimiento lateral.
Cada página se marca sola, y `/dia/…` no marca ninguna —correcto, no es una
página del menú—. `/login`, `/mi/` y `/semana/` siguen sin menú.

### La tarjeta del calendario, rehecha con esa regla (2026-11-01)

Lo pidió mirando la portada: *"el icono del tiempo es demasiado chico, nadie
lo va a detectar bien"* y *"hay mucho espacio libre donde se puede
distribuir mejor la información que tenemos hoy, que no hay que cambiar"*.

Medido antes de tocar nada: la tarjeta medía **295×208**, su contenido
ocupaba **83 a 98px** y el pie 29 — o sea **unos 50 a 65px de aire muerto**
en el medio. Y el pronóstico medía **10px de alto**.

**No se agregó ni se sacó un solo dato**, que era la condición. Lo que
cambió es dónde está cada uno y cuánto pesa:

| Qué | Antes | Ahora |
|---|---|---|
| El pronóstico | 10px bajo la fecha | **pastilla con borde**, ícono a 22px, al lado del número |
| El número del día | 24px | **30px** |
| La barra de ocupación | 6px | **12px, redondeada** |
| Pagadas / por cobrar | texto gris con un cuadradito | **dos pastillas** con su borde y su color de texto |
| El pie | tres textos de 12px al 60% | **tres botones con borde**, 13px, 34px de alto |
| La palabra bajo el punto | 9px al 35% | **11px semibold**, con su color de texto |

- **El pronóstico salió de la cabecera a propósito.** Ahí era un apéndice de
  la fecha; al lado del número ocupa el aire que ya estaba muerto a la
  derecha y **no alarga la tarjeta**. Y es un dato que se mira *antes* de
  decidir si el show ecuestre se hace afuera o se arma adentro.
- **`Clima` tiene ahora tres tamaños y no dos** —`chico`, `tarjeta`,
  `grande`—, porque son tres lugares distintos: la celda de `/turnos` mide
  92px y ahí el ícono sí va de refilón; la tarjeta tiene espacio; la página
  del día además dice cuánta agua y cita la fuente.
- **`ALTO_ESTANDAR` subió de 13rem a 14.25.** Es la medida que hay que
  volver a tomar cada vez que la tarjeta cambie de contenido: quitándole el
  piso a las 52 caras de la página, la más alta pasó de 201 a **225px**, así
  que 228 las deja otra vez a todas del mismo alto. Sigue siendo
  `min-height` y no `height`, por lo de siempre: un piso no recorta nada.
- **El dorso sigue el mismo criterio**, y ahí *Planificar* pasó a ser el
  único botón **relleno** de la tarjeta: es a lo que se vino al darla vuelta.

Comprobado en los dos temas, a 1280 y a 393px: las 52 caras miden 228, el
pie entra en una sola línea con botones de 34px de alto, y a 393 la página
no se corre de lado.

#### El pie no cabía y la tarjeta se salía de su columna (2026-11-02)

Lo notó el cliente con una captura y la pregunta exacta: *"¿por qué los
paneles de sábado y domingo chocan?"*. No chocaban: **la tarjeta del sábado
era 10px más ancha que su columna y se metía en el espacio que la separa de
la del domingo.** Los 12px de separación de la grilla quedaban en 2, y dos
píxeles se leen como un choque.

Medido antes de tocar nada, a 1280 —cuatro columnas de 294,5px con 12px de
separación, o sea 261px de contenido por tarjeta—:

| El pie | Ancho mínimo | |
|---|---|---|
| `Reservas · Equipo · Editar` | 239px | cabe |
| `Reservas · Equipo [4] · Editar` | **271px** | se pasa por 10 |

O sea que **lo causó la cajita con el número**, la que el cliente había
pedido el día anterior. Los tres botones son `white-space: nowrap`, así que
no había nada que pudiera achicarse.

**La causa de fondo no es el pie, y por eso el arreglo son dos cosas.** Un
ítem de grilla nace con `min-width: auto`: cuando algo adentro no cabe,
**crece por fuera de su pista** en vez de quedarse en su sitio. Entonces:

- **`.boton-angosto`** en `globals.css`, que baja el padding lateral de
  12px a 8. Recupera 24px y **no toca la regla PlayStation**: los botones
  siguen midiendo 36px de alto y 13px de letra, que es lo que la regla pide
  — lo que cambia es el aire a los lados. Vive en `globals.css` y no en la
  tarjeta por lo mismo que `.boton`: que ninguna pantalla se invente su
  propia medida.
- **`grid-cols-1` en la cara**, que es la guarda. **`min-w-0` solo no
  alcanza, y se midió**: con la grilla implícita la *pista* se agranda con
  el contenido aunque el contenedor pueda encogerse, así que la tarjeta
  seguía saliéndose 7px. Una columna explícita `minmax(0, 1fr)` no puede
  pasarse del contenedor, y con eso lo que no quepa queda como problema
  **dentro** de su propio borde, donde se ve, en vez de ensuciar la grilla
  entera.

**La lección, que es la misma de `flex-wrap`:** estas propiedades no
ordenan, solo deciden qué pasa cuando algo no cupo. Si una medida tiene que
respetarse, hay que declararla.

**Y volvió a pasar el 2026-11-12, con más gente** (lo reclamó el cliente
con una captura: *Editar* chocando con el borde). Con *Equipo 18/23* los
tres botones piden 277px y la tarjeta tiene 261 a 1280px de ancho —197
a 1024—, así que `.boton-angosto` ya no alcanzaba. **Ahora el pie mira su
propio ancho** (container query, `.pie-tarjeta` en `globals.css`): si no
caben los tres en una línea, pasan a dos —*Reservas* y *Editar* arriba,
*Equipo* a todo el ancho abajo—. Como todas las tarjetas de la grilla miden
lo mismo, cambian todas juntas y siguen parejas. Medido a 1024, 1180, 1280,
1440 y 393: ningún pie se sale y todos quedan a 17px del borde.

**Y cada botón con su ícono** (2026-11-12, lo pidió el cliente: los tres
se veían iguales, y la cajita gris del número no aportaba): **📋 Reservas ·
✎ Editar** arriba y **🧑‍🍳 Equipo 18/23** abajo. El número va sin fondo,
en negrita; si falta gente, *"/23"* va en ámbar y el botón entero con borde
ámbar, así que se nota sin leerlo. Con los íconos el pie pide unos 325px, y
el corte a dos líneas pasó a `21rem`: en un teléfono (293px) también va en
dos. Medido a 1024, 1180, 1280, 1440 y 393: ningún pie se sale.

#### El punto ámbar solo hablaba en un globito (2026-11-02)

En la misma captura, el lunes 2 mostraba `Equipo •` — un punto ámbar que
significaba "faltan N personas según las reglas de cada puesto" y que
**solo lo decía el `title`**, o sea un globito que aparece al pasar el
mouse. En un teléfono eso no existe, y lo que queda es un punto que no dice
nada. Es exactamente el error que ya se había arreglado en el botón de
cerrar el día.

Ahora la cajita dice **`4/6`**: los asignados y, en ámbar, los que sugieren
las reglas. Se lee solo y no necesita ningún globito.

- **Va sin espacios alrededor de la barra**, y no es gusto: con `0 / 6` la
  tarjeta se pasaba otra vez, 7px. De paso queda igual que el número grande
  de la propia tarjeta —"8/120 personas"—, que es la convención que este
  panel ya usa.
- **Aparece también cuando no hay nadie asignado** (`0/6`), que es justo el
  caso del lunes de la captura: antes, con cero, la cajita no se dibujaba y
  quedaba el punto solo.
- El dorso lo sigue diciendo con todas sus letras.

#### Las pastillas de pago en cero eran ruido (2026-11-02)

El miércoles 4 y el domingo 8 no tenían a nadie y mostraban igual
`0 pagadas · 0 por cobrar`. Que no hay nadie ya lo dice el número grande, y
dos pastillas en cero son ruido justo en la fila que se mira para saber
cuánto falta cobrar. Es el mismo criterio del azulejo de "ya no vienen" en
la página del día, que tampoco se dibuja en cero.

**La barra sí se queda**, aunque vaya vacía: es lo que dibuja el cupo del
día, así que en cero dice "no hay nada tomado de los 120" — eso es un dato,
no un relleno.

#### Las abonadas, aparte: pagadas · abonadas · sin pagar (2026-11-12)

Lo pidió el cliente mirando un jueves con una reserva de 80 personas que ya
había abonado más de la mitad: la barra mostraba poco verde y mucho ámbar,
y a quien planifica el equipo eso le decía que esa gente quizás no viene.
Las abonadas se contaban con las que no han pagado nada.

- **La barra tiene tres tramos**: verde lleno (pagadas), **verde rayado
  (abonadas: casi seguro vienen, falta el resto)** y ámbar (sin pagar nada).
- **Debajo, una celda por tramo con gente**, en dos líneas —*✓ 36 /
  pagadas*, *½ 80 / abonadas*, *○ 12 / sin pagar*—, con los íconos del pago
  de las cotizaciones. Tres pastillas en una línea pedían 333px de 261 y al
  envolver estiraban la tarjeta; por eso `ALTO_ESTANDAR` subió a 15.125rem
  (242px) y todas vuelven a medir lo mismo.
- **En el cálculo, `abonadas` es parte de `porPagar`** (`estaAbonada()` en
  `ocupacion.ts`): a una abonada todavía hay que cobrarle el resto, así que
  `faltaCobrar()` y todo lo que lo usa no cambió. Sin pagar = `porPagar −
  abonadas`.
- **La página del día y la cara *Reservas* de `/turnos` dicen lo mismo**:
  tres azulejos (Pagadas · Abonadas, con borde punteado y *falta el resto*
  · Sin pagar), y el filtro de la tabla es *Todas · Pagadas · Abonadas · Sin
  pagar*.

#### "Lunes 2 De Noviembre": el `capitalize` del panel (2026-11-02)

En la misma captura, con mayúscula en **cada** palabra. Este archivo ya
tenía escrito que eso "se lee descuidado", pero solo se había arreglado en
el documento del presupuesto; en el panel quedó en nueve lugares. Ahora las
fechas van con `first-letter:uppercase`, igual que el documento.

Dos trampas que vale la pena tener escritas, porque las dos hacen que el
arreglo *parezca* hecho sin estarlo:

- **`::first-letter` no aplica a un elemento en línea**, solo a un
  contenedor de bloque. Un `<span className="first-letter:uppercase">`
  suelto no hace nada. **Un hijo directo de un `flex` sí sirve**, porque se
  blockifica solo; el único que necesitó `inline-block` fue el de
  `CalendarioEquipo`, que cuelga de un `<button>` que no es flex.
- **Una fecha en medio de una frase no lleva mayúscula.** En
  `PresupuestosEditor` el "Válido hasta el sábado 5 de diciembre" tenía
  `capitalize`, y ahí lo correcto era **sacarlo**, no reemplazarlo.

Quedan tres `capitalize` a propósito: los dos encabezados de mes
—"Noviembre 2026", una sola palabra— y un `<select>` del informe, que no es
una fecha. **El título de la página del día perdió el suyo** y quedó en
versalitas como el de las demás pantallas, que es lo que ya hacía el
`uppercase` que tenía al lado.

### La página del día, rehecha con esa regla (2026-11-01)

Medido antes de tocar nada, a 1280: **28 textos bajo 13px** y **siete
controles sin forma** —ni borde ni relleno, texto en gris o en oro que
resulta ser un botón— de 16 a 20px de alto. Después: **cero y cero**.

No se agregó ni se sacó un dato; cambió el tamaño, el peso y la forma:

| Qué | Antes | Ahora |
|---|---|---|
| *Equipo y cuentas del día*, *Agregar propina*, *Editar actividades* | texto en oro de 20px flotando en el borde | **botones** de 36px |
| *Editar* y *Borrar* de cada fila | dos textos en gris de 20px | **dos botones** de 36px, el de borrar se pone rojo |
| *← Calendario* | enlace de 17px | botón |
| Rótulos (*Qué preparar*, *Equipo*…) | 12px al 45% | **13px semibold al 60%** |
| Los totales en pesos | 12px | 13px, con el monto a 16 en negrita |
| El número de un azulejo | 24px | **30px**, como el de la tarjeta del calendario |
| La pastilla de modalidad | fondo de color, sin borde | **con borde**, para reconocerla sin distinguir el verde del ámbar |
| *Faltan N*, *sin anotar*, *N sin confirmar* | texto suelto de 12px | **pastilla ámbar con borde** |
| El `?` de la ayuda | círculo de 24px con un signo de 12 | **30px y 15px** — vale para las diez pantallas |

Dos decisiones que vale la pena tener escritas:

- **El relleno dorado sigue siendo uno solo**: *Agregar reserva*. El filtro
  elegido se pinta con un tinte (`bg-oro/15` y borde dorado) en vez de
  rellenarse entero, porque dos rellenos en una vista es no tener ninguno.
  Igual se distingue por forma, que es lo que la regla pide.
- **La columna del nombre queda fija al correr la tabla de lado**, igual que
  la del puesto en la planilla semanal y por lo mismo: con siete columnas en
  un teléfono, al correrla uno quedaba mirando pastillas de pago sin saber de
  quién eran. Mismos dos detalles de siempre — fondo propio en la celda fija,
  y `shadow` en vez de `border`, porque con `border-collapse: collapse` el
  borde se va con el desplazamiento.

Comprobado en los dos temas, a 393 y 1280: ninguna pantalla se corre de lado,
y con la tabla corrida 900px la celda del nombre sigue en su lugar con su
sombra.

### Las reservas del día se abren de a una, y dicen quién las vendió (2026-11-12)

Lo pidió el cliente: la lista de reservas de la página del día tomaba mucho
espacio, y el encargado necesitaba saber **de qué cotización viene una
reserva y quién la vendió**, para saber con quién hablar al planificar.

- **La tabla de siete columnas pasó a ser una lista de líneas que se abren**,
  una a la vez, como las fichas de `/equipo`. Cerrada: el nombre, el número
  de reserva —*Cotización N° 1002* si viene de una, si no su id— y cuántas
  personas. Lo que no puede quedar escondido lleva su marca también cerrada:
  📣 si la recepción dejó un aviso y ⚠ si el pedido está repetido. Abierta:
  contacto, menú, pago con su caja de Fudo, asistencia, el aviso y las
  acciones. Con esto la columna fija del nombre ya no hace falta en esta
  pantalla.
- **Debajo del botón *Cotización N° …* dice *vendió Verónica*** (lo pidió el
  cliente: *"ahí hay espacio"*), y debajo de *Editar / Borrar* de una
  anotada a mano, *anotó Carla*. El vendedor es el `creadoPor` de la
  cotización: `/api/reservas` lo manda en `vendedorDe` junto con
  `folioDeReserva`, de la misma tanda de lecturas, así que lo ve también
  quien no puede leer las cotizaciones.
- **Abierta, la reserva sigue la regla PlayStation** (rehecha el mismo día:
  el cliente mandó una captura de la versión en columnas, *"eso no quedó
  bonito"*). Cuatro azulejos con la forma de los de arriba de la página
  —personas en grande, menú una línea por plato, pago y asistencia—, la
  caja de **Fudo a todo el ancho**, el **contacto como botones** (📞 llamar,
  💬 WhatsApp, ✉ correo) y un pie con **quién la vendió o la anotó** a la
  izquierda y **la acción en dorado** a la derecha (*Abrir la cotización N°
  … →* o *✎ Editar*). En el teléfono van personas y pago arriba y menú y
  asistencia a todo el ancho. La línea cerrada suma **un ícono del pago**
  (✓ · ½ · ○ · ✕) junto a las personas, y al abrirla se tiñe de dorado; el
  anillo azul del navegador se cambió por `focus-visible`.
- **El número de la cotización ya no se repite cuatro veces**: lo dice la
  línea y el botón. `PastillaPago` acepta `sinOrigen`, y la nota *"De la
  cotización N° …"* no se muestra en una reserva de cotización.
- **De qué cotización viene una reserva lo dice el servidor**
  (`deCotizacion`), no solo la lista de cotizaciones de la pantalla: si esa
  lista no llegaba, la reserva de una cotización se veía *Anotada a mano* y
  con *Editar / Borrar*.

## El pronóstico del tiempo (2026-10-29)

Cada día del panel muestra en chico el pronóstico —"☀️ 28°"— en el
calendario de la portada, en `/turnos`, en `/extras` y en la página del día,
que además dice cuánta agua se espera cuando pasa de 1 mm. Al pasar el mouse
se ve el detalle: mínima, máxima y milímetros.

- **Sale de MET Norway** (`api.met.no`), el instituto meteorológico noruego.
  Es gratis **también para uso comercial**, con dos condiciones: **citar la
  fuente** —va en el `title` de cada ícono y como enlace en la página del
  día— y **decir quién pregunta** en el User-Agent (`IDENTIFICACION` en
  `clima.ts`); sin eso MET responde 403.
- **Se montó primero con Open-Meteo y se cambió el mismo día.** Su versión
  gratuita es para uso no comercial, y un panel de un restaurante no lo es.
  Además limita por IP, y en la primera prueba desde este entorno rebotó con
  *"Daily API request limit exceeded"*: la IP de salida es compartida, y en
  Vercel también puede serlo. Que no se vuelva a él sin pagar la versión
  comercial.
- **Solo en el panel, no en el sitio público** (decidido con el cliente).
  Es dato operativo —armar adentro, avisarle a los jinetes— y en
  `reservas.html` un ícono de lluvia sobre un sábado espantaría reservas.
- **Lo pide el servidor** en `/api/clima`, y la respuesta se guarda **una
  hora** en la caché de Vercel, que es más o menos cada cuánto actualiza MET.
  Next solo guarda las respuestas buenas y sigue sirviendo la última
  mientras pide la nueva, así que un rechazo de MET no borra lo que había.
- **Llega a unos 9 o 10 días**: hora a hora los primeros dos o tres, de a
  seis horas después. Más allá no hay ícono, y está bien: inventarlo sería
  peor.
- **Para Chile MET no da probabilidad de lluvia**, solo milímetros
  (comprobado contra la respuesta real el 2026-10-29: ni un
  `probability_of_precipitation`). El código la sigue leyendo por si
  aparece, pero lo que se muestra son los milímetros, con coma decimal.
- **MET entrega instantes en UTC y hay que juntarlos por día de Chile**: a
  las 02:00 UTC acá todavía es el día anterior. Lo hace `climaDe()`, y lo
  que sale son fechas en texto, como en todo el proyecto.
- **El ícono es el peor tiempo entre las 10 y las 19** (`HORARIO`), no el de
  las 24 horas. Se abre de 13 a 18: un chubasco de madrugada no cambia nada,
  y si contara, la mitad de los días saldría con lluvia. Las temperaturas y
  los milímetros sí son del día completo.
- **Las coordenadas son las de Pirque, aproximadas** (`PIRQUE` en
  `clima.ts`): a esta escala el modelo no distingue unas cuadras, y MET pide
  no mandar más de cuatro decimales.
- **Si MET no responde, los calendarios se dibujan igual**, sin íconos.
  Nada del panel depende de esto.
- **Va bajo la fecha, en el aire que ya había**, igual que la palabra bajo
  `PuntoDia`: no cambia el alto de ninguna tarjeta ni de ninguna celda.
- **`api.met.no` está abierto en Network access** (2026-10-29) y se probó
  contra la respuesta real: el sábado 31 de octubre salió con lluvia, que
  es lo que dicen los datos hora a hora desde las 14:00 de Chile. Ojo:
  `next dev` no pasa por el proxy del entorno —ni con
  `NODE_USE_ENV_PROXY`—, así que `/api/clima` en local falla con
  `ENOTFOUND` aunque `curl` sí llegue. Para revisar la lectura con datos
  reales se baja la respuesta con `curl`, con el mismo User-Agent, y se le
  pasa a `climaDe()`.

## Las actividades extras (2026-10-22)

> **El link personal de los extras** (2026-11-12, lo pidió el cliente:
> *"link personal para los extras, absolutamente corresponde"*). Igual que
> el de un trabajador: en la ficha, **Copiar link personal** (lo crea la
> primera vez), *Renovar* y *Quitar link*, con el permiso `links`
> (`/api/extras/link`). El token va en una columna nueva al final de
> `Colaboradores`, `Token de acceso`; **no se acepta del navegador** —el
> `PUT` y el `PATCH` arrastran el guardado— y solo lo recibe quien
> administra los links. **`/mi/<token>` abre la vista del colaborador**
> (`Colaborador.tsx`) cuando el token no es de un trabajador
> (`colaboradorPorToken()`, con las mismas reglas: vacío o desactivado no
> abre nada): *💰 Lo que gané* —semana con flechas o mes, *Lo que ganaste*
> (lo confirmado), *Te pagaron*, *Falta*, el aviso de días sin confirmar, día
> por día con su monto y ajuste, y los pagos— y *📅 Lo que viene*, sus días
> agendados. Las cuentas son las de `informeDeExtras()`, las mismas del
> informe. **De paso, la página del link lee todo en una tanda**
> (`conLecturas`): eran siete consultas a Google por visita; ahora es una,
> con los extras incluidos.
>
> **A la altura de Equipo** (2026-11-12, lo pidió el cliente: Extras tiene
> que cumplir *"los mismos requisitos como equipo… tanto de la user
> interface como los datos"*). Las fichas de colaboradores son ahora **una
> línea que se abre de a una** —*+ nombre · actividad · teléfono · monto
> habitual*—, con **la pastilla *falta su cuenta*** cuando no se le puede
> transferir, **Quitar / Desactivar / Activar a la derecha** de la línea y
> **el buscador arriba** (nombre, actividad o teléfono, también por los
> dígitos), igual que `/equipo`; una ficha recién agregada se abre sola. Y
> la letra pasó el piso de 13px: el calendario del mes, los rótulos y la
> nota de abajo (`CalendarioExtras.tsx` quedó en 0 en `HABIA`). El link
> personal, que era lo único que faltaba, llegó el mismo día (arriba).

Lo que se contrata aparte del equipo y por día: **jinetes** —cada uno con su
monto—, **pintacaritas**, el **castillo inflable**. Lo pidió el cliente con
una frase que fija todo el diseño: hay que tratarlas *"como los del personal,
pero separado de él"*.

Viven en **`/extras`**, su propia página con su propio calendario del mes, su
propia ventana por día y su propia lista de fichas. El código está en
`panel/src/lib/extras.ts`, espejo de `equipo.ts`.

### Por qué separadas, y dónde se juntan

Separadas porque **no son lo mismo**: un jinete no cobra una jornada, no se
le pasa lista con horas extra, y —lo más importante— **no entra en el reparto
de la propina**. Juntarlos en una sola lista haría ilegibles justamente las
dos columnas donde eso se ve.

Se juntan en **un solo lugar, que es el que lo necesita**: la planilla que
descarga quien paga. El cliente lo dijo así: *"él quiere hacer solo un pago
semanal, pero claramente distinguido"*. Entonces:

| | Equipo | Actividades extras |
|---|---|---|
| Planilla semanal del grupo (`/semana/…`) | sí | **nunca** |
| Link personal del trabajador (`/mi/…`) | sí | **nunca** |
| Calendario de la portada | sí | no |
| Página del día (`/dia/…`) | su bloque | **su propio bloque**, debajo |
| `/informe` en pantalla | su tabla | **su propia tabla**, con su total |
| El CSV que se descarga | sí | **sí, en el mismo archivo** |
| `/api/publico/fechas` (el sitio) | no | **no** |

**En la página del día van en un bloque aparte, no mezcladas con el equipo**
(2026-10-22). Están ahí porque es donde se cierra un día, y "¿cuánto costó
este sábado?" no se contesta sin el jinete: el bloque muestra quiénes vienen
—tachado quien no llegó—, lo que costaron y, cuando hay las dos cosas, el
total con el equipo. Aparte y no en la misma lista por lo mismo que son una
página aparte: mezclarlas obligaría a explicar en cada línea cuál de las dos
cosas es.

La primera fila es textual del cliente: *"el resumen semanal que yo mando al
equipo del restaurante nunca quiere ver el resumen de los jinetes y de los
pintacaritas"*.

**En el CSV cada fila dice qué es** —`Equipo` o `Actividad extra`— y las
columnas que no aplican van **en blanco, no en cero**: un cero en la columna
de propina se leería como "le tocó cero", y lo que pasa es que esa persona no
entra en el reparto. Lo mismo con la modalidad, las horas extra y el valor
hora de un jinete.

### Dos pestañas nuevas en la misma planilla

| Pestaña | Qué guarda |
|---|---|
| `Colaboradores` | Nombre, actividad, teléfono, activo, monto habitual y **cuenta bancaria** |
| `Actividades` | Una fila por (fecha, colaborador), con si vino, el monto, el ajuste y su motivo |

Se decidió abrir pestañas propias y no agregar una columna "tipo" a
`Trabajadores` y `Turnos`: las columnas de un turno —modalidad, horas extra,
propina— no significan nada para un castillo inflable, y una tabla con media
fila vacía es la forma más segura de que alguien sume lo que no debe.

**`Colaboradores` es posicional y `Actividades` va por nombre de columna**,
por lo mismo que `Trabajadores` y `Turnos`: la primera se reescribe entera al
guardar, y a la segunda se le agregan y se le borran filas de a una.

### Se guardan como fichas porque se repiten

Lo dijo el cliente: *"los jinetes se van a repetir, las personas se van a
repetir"*. Una ficha trae su **monto habitual**, que es lo que se propone al
agregarla a un día y **se congela ahí**: subirle la tarifa a alguien en marzo
no reescribe lo que se le pagó en noviembre. Mismo criterio que los sueldos
del equipo, y por el mismo motivo.

**Una actividad sin confirmar no suma.** Agendar no es pagar: hasta que
alguien diga que el jinete llegó, el panel no da por gastada esa plata. Es la
misma regla que un turno sin pasar lista, y el informe avisa arriba cuando
quedan actividades sin confirmar en el periodo.

**Una línea por colaborador y por día** (`normalizarExtras()`, en el
servidor). Si de verdad hay que pagarle dos cosas distintas al mismo
proveedor, va en una línea con el monto sumado y el detalle en el motivo.

### Los datos de la transferencia, que son lo que cierra el circuito

El cliente la pidió para el equipo **y** para los extras: *"cuando el
encargado de pago descarga la planilla del pago semanal, ya tiene hasta las
cuentas bancarias dentro de este resumen"*. Entonces:

- `Trabajadores` y `Colaboradores` llevan los campos que pide un banco en
  Chile: **titular, RUT, banco, tipo de cuenta, número y un correo para el
  comprobante**, más una **nota de pago** para lo que no cabe en ninguno.
  Viven en `panel/src/lib/banco.ts`.
- **Vive en la ficha y no en la línea del día.** Si alguien cambia de banco
  se le transfiere a la cuenta nueva, también lo que quedó pendiente: no es
  un hecho de ese día, es un dato de la persona.
- **La ve el administrador y quien paga, nadie más.** `/api/extras` se los
  recorta al encargado junto con los montos habituales, igual que los sueldos
  del equipo. Y `/api/informe` —que lee la cuenta de pagos— **devuelve de las
  fichas solo eso**: ni teléfonos, ni sueldos de hoy, ni tokens.
- El informe **avisa en pantalla a quién le falta**, antes de descargar. Es
  el momento en que importa: descubrirlo con la planilla ya bajada significa
  volver a entrar, completarla y bajarla de nuevo.

#### Por qué campos y no una sola columna de texto (2026-10-22)

Nació como **una columna de texto libre** donde cada quien escribía "Banco
Estado, cta rut 11.111.111-1" a su manera. Eso sirve para que una persona lo
lea y **no sirve para generar una transferencia**: quien paga tiene que
volver a separarlo a mano, banco por banco, y un dígito mal copiado manda la
plata a otra cuenta. Con un campo por dato, la planilla del informe **se
pega en la carga masiva del banco** sin tocar nada.

Decisiones que vale la pena tener escritas:

- **El titular en blanco es la propia persona.** Lo normal es que la cuenta
  sea suya; el campo existe para cuando no lo es —la cuenta de la señora, la
  del hermano— y obligar a repetir el nombre en cada ficha sería pedir
  trabajo para decir lo que ya se sabe. En el CSV sale resuelto: si está en
  blanco, va el nombre de la persona.
- **El tipo de cuenta es una lista cerrada y el banco no.** Los tipos son
  cuatro y se acabó; los bancos cambian de nombre, se fusionan y aparecen
  cooperativas, así que ahí hay texto libre con sugerencias. Un tipo que no
  está en la lista **se descarta en el servidor**, porque un valor inventado
  llegaría hasta la planilla del banco.
- **El RUT se empareja** (`rutLimpio()`): sin puntos y con guion, para que
  la carga masiva lo acepte. Lo que no parece un RUT se devuelve tal cual.
  **Desde el 2026-11-12 el del cliente además se controla** (`CampoRut`,
  `avisoRut()`): en la ficha, la factura y el contrato avisa en ámbar si no
  tiene forma de RUT o si el dígito verificador no calza. Avisa, no
  bloquea.
- **Falta algo = banco, tipo, número o RUT.** El titular y el correo no
  entran en esa cuenta: uno tiene valor por defecto y el otro es para el
  comprobante, no para la transferencia.
- **La columna vieja de texto libre no se borró: pasó a llamarse `Nota de
  pago`** y se quedó en su lugar. Lo que alguien hubiera escrito ahí sigue
  estando y se lee como lo que siempre fue, una nota; y de paso queda un
  campo útil para "transferir los lunes" o "avisar por WhatsApp".
- **En la tabla van en una segunda línea**, no en seis columnas más — ver
  "La tabla de Equipo: los anchos van declarados".

### Teléfonos y correos con forma, no texto libre (2026-10-23)

Lo pidió el cliente con el porqué incluido: *"donde guardamos números de
teléfono o correos electrónicos deberíamos aplicar un control de formato…
luego podremos automatizar más tareas (enviar link por WhatsApp o correo)"*.

Es el mismo argumento que los campos del banco. Un teléfono guardado como
`+56 9 1234 5678`, como `912345678` y como `9 1234-5678` es el mismo número
y tres cadenas distintas; mientras sean texto libre **nada se puede
automatizar encima**. La regla vive en `panel/src/lib/contacto.ts`:

- **Se escribe el celular con el 9 y sin el +56** — `9 1234 5678`, que es lo
  que la gente tiene en la cabeza y en su agenda. El código de país lo pone
  el panel. Pedir el `+56` es pedir que lo escriba mal dos de cada tres
  veces.
- **Se guarda siempre como `+56 9 1234 5678`**, venga escrito con puntos,
  guiones, paréntesis, con `+56`, con `56` o pelado. Y para un enlace sale
  `56912345678`, que es lo que quiere WhatsApp: `enlaceWhatsApp()` ya está
  escrito, esperando la pantalla que lo use.
- **No se inventa el 9.** Ocho dígitos no son un celular al que le falte el
  nueve: son un número que no sabemos leer, y completarlo mandaría un
  mensaje a un desconocido. La pantalla lo dice —"parece que le falta el 9"—
  y guarda lo que se escribió.
- **Avisa, no corrige ni bloquea.** Un fijo o un número extranjero se
  guardan tal cual con una marca en ámbar que dice que con ese no se va a
  poder automatizar. El panel no está para discutirle a nadie el teléfono de
  su primo; está para que lo que **sí** tiene forma de celular quede parejo.
- **Se ordena al salir del campo, no mientras se escribe.** Un `+56` que
  aparece solo bajo los dedos desconcierta; al terminar, ver el número
  ordenado confirma que quedó bien. Mismo criterio que el RUT.
- **El correo se guarda en minúsculas y sin espacios**, y la validación es
  a propósito simple: algo, una arroba, algo con un punto. La expresión
  "completa" del estándar es ilegible, acepta cosas que ningún proveedor
  entrega y aun así no dice si la casilla existe. Lo único que se puede
  atrapar es un error de tipeo evidente.
- **Lo normaliza el servidor, no solo la pantalla**, en las cinco puertas:
  trabajadores, colaboradores, los dos diálogos de creación y las reservas
  a mano. Una llamada directa a la API tiene que dejar el dato igual de
  parejo que un formulario.
- **También lo que llega de Shopify.** `telefonoDe()` y `emailDe()`
  normalizan antes de escribir en `Reservas`: una reserva comprada y una
  anotada a mano tienen que ser indistinguibles, o el día que se automatice
  algo habría que adivinar el formato fila por fila.

### Quién puede qué

**Igual que los turnos** (lo eligió el cliente): administrador y encargado
planifican y confirman; **los montos habituales y las cuentas son solo del
administrador**, y el encargado nunca los recibe. Como en el equipo, **el
monto del día lo propone el servidor** desde la ficha al guardar, así que un
encargado puede agendar y confirmar sin haber visto nunca la tarifa de nadie.

La cuenta de **pagos** no entra a `/extras` —no es suya— pero sí ve las
actividades en su informe y en su planilla, porque es quien las paga.

### Lo que no hace, a propósito

- **No reparte propina**, y no hay dónde anotarla. Hay una prueba que lo fija
  contando que ninguna de las dos pestañas tiene esa columna.
- **No cobra jornada ni horas extra.** Un extra cobra lo acordado para ese
  día; una diferencia por un acuerdo aparte va en el **ajuste con su motivo**,
  la misma convención que el equipo.
- **No aparece en el calendario de la portada.** Esa pantalla contesta cómo
  viene la ocupación; quién hace el show es otra pregunta y tiene su página.

