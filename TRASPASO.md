# Traspaso: Brasas de Lo Pirque (estado al 26-12-2026)

Para quien retoma el proyecto en una sesión nueva, sin haber visto las
anteriores. **Este archivo es el mapa**; el detalle de cada decisión vive en
dos documentos, ordenado por tema y con fecha:

| Archivo | Qué tiene | Cuándo se carga |
|---|---|---|
| `CLAUDE.md` (raíz) | Las reglas fijas, el sitio público, los landings, la reserva con Shopify, Vercel, el dominio, Git | Siempre (y este archivo, que importa) |
| `panel/CLAUDE.md` | Todo el panel: reservas, cotizaciones, equipo, informe, roles, la regla PlayStation, el límite de Google | Al trabajar en `panel/` |
| `migracion-team/` | Las 18 variables de Vercel (sin valores), `verificar.sh`, el entorno de Claude Code | A mano |
| `panel/DESPLIEGUE.md` | Cómo se despliega el panel, los webhooks, la planilla | A mano |
| `panel/FASE5.md` | La ampliación a Calicanto: cómo se trabaja en paralelo, la propuesta, lo que falta decidir y los pasos | Al trabajar en la Fase 5 |

**Antes de tocar algo, busca su sección** en esos archivos (`grep -n` por la
palabra o el nombre de la función): casi todo lo que parece raro tiene una
razón escrita, con la frase del cliente que la pidió.

Lo marcado **(por confirmar)** es algo que no quedó comprobado en la
conversación: hay que preguntarlo o mirarlo antes de darlo por hecho.

---

## 0. Estado en una mirada

- **El sitio nuevo está publicado en `brasasdelopirque.cl` desde el
  22-11-2026** (el lanzamiento): el dominio pasó del sitio viejo de Shopify a
  Vercel, y `tienda.brasasdelopirque.cl` es el dominio principal de la
  tienda. Antes, ese mismo día, el cliente dejó la base en cero en producción
  e importó el CRM y los pedidos del sitio viejo. **Nada se mergea a
  producción sin un *"mergea"* del cliente** (sección 9, desde el
  22-11-2026). Comprobado desde el entorno al terminar: la
  portada, `reservas.html`, `/en/` y el sitemap responden desde Vercel;
  `/pages/ticket` y el link viejo del producto redirigen a reservas;
  `/cart/c/…` va a `tienda.`; `/CLAUDE.md` da 404; y el panel le entrega al
  sitio los días con su cupo, sin el domingo 22. El cliente dijo *"todo
  funcionando"*. **El cliente confirmó el mismo día** que `www` redirige a la
  raíz, que el tema de redirección está publicado en `tienda.` y que *Menú
  Tradiciones* salió de Tienda online. **Los webhooks de la tienda de
  desarrollo no se borraron, y no hace falta**: producción los rechaza con
  401 porque la firma no calza; borrarlos es solo orden (Shopify puede
  avisar por correo que fallan y con el tiempo los quita solo). Después del
  PR #297, `verificar.sh` dio 15 de 15, y la guía *Traspaso a producción*
  quedó al día con el lanzamiento.
- **La tienda real de Shopify ya está conectada** (PR #283, mergeado el
  20-11-2026 a las 23:16): `brasas-sitio.vercel.app` y, desde el
  lanzamiento, `brasasdelopirque.cl` **cobran de verdad**. Las versiones de
  prueba de un PR, GitHub Pages y `localhost` siguen contra la tienda de
  desarrollo, que no cobra.
- **El PR #285** (todo lo de las últimas horas, sección 4) **se mergeó el
  21-11-2026** con el OK del cliente, y el panel en producción quedó
  comprobado: `/login` 200, `/api/publico/fechas` 200 y el webhook sin firma
  401.
- **El PR #287 se mergeó el 21-11-2026**, cuando el cliente dijo *"mergea"*
  (había pedido *"déjalo en preview"*). El panel en producción quedó
  comprobado después: `/login` 200, `/api/publico/fechas` 200 y el webhook
  sin firma 401. Trajo *el computador, más
  compacto* —las dos capas—, los
  formularios alineados en todo el panel, **las ventanas que caben en la
  pantalla del computador** (de 21 que no cabían quedan 2), **corregir un
  día cerrado con una casilla y la lista de cambios**, sin motivo escrito, y
  cuatro retoques que marcó con fotos (el marco del puesto, el puesto
  habitual como desplegable, *falta su cuenta* como aviso y la pastilla
  *falta $…* que pisaba el botón de propina), **los nombres que se doblan en
  vez de cortarse** y **la casilla + lista también al editar o borrar una
  reserva de un día cerrado**.
  https://github.com/ayc-y-blp/aycyblp/pull/287
- **El PR #289 se mergeó el 21-11-2026**, cuando el cliente dijo *"mergea"*.
  Trajo: una cotización ganada cuya reserva está en un día cerrado ya se
  puede corregir, con la lista de cambios y su casilla; y el encabezado de la
  página del día en una línea, con el ancho repartido entre los azulejos. El
  panel en producción quedó comprobado después (`verificar.sh`, 15 de 15).
  Detalle en la sección 4.
  https://github.com/ayc-y-blp/aycyblp/pull/289
- **Las compras de prueba en la tienda real pasaron** (lo dijo el cliente el
  21-11-2026: *"han pasado varias pruebas exitosas de pago y de solo
  reservar"*). **Lo que sigue es la base en cero** y después importar los
  contactos del CRM: pendientes 1 y 10 de la sección 7.
- **El PR #291 se mergeó el 21-11-2026**, cuando el cliente dijo *"funcionó
  en pruebas, así mergea"*: ensayó *Dejar la base en cero* en la versión de
  prueba, sobre la planilla "Pruebas", y salió bien. Trajo: la pestaña
  `Ajustes sueltos` entra en lo que se vacía —no estaba—; una prueba obliga
  a decidir cada pestaña nueva; la ventana dice arriba cuál planilla es y si
  es producción o una versión de prueba; y un pedido de Shopify cancelado o
  devuelto que no está anotado ya no se anota.
  Detalle en `panel/CLAUDE.md`, "La revisión antes de apretarlo".
  https://github.com/ayc-y-blp/aycyblp/pull/291
- **El PR #293 se mergeó el 22-11-2026**, cuando el cliente dijo *"mergea"*,
  después de ensayarlo en la versión de prueba (base en cero e importe sobre
  "BBDD Prueba", revisados con el conector de Drive). El panel en producción
  quedó comprobado después (`verificar.sh`, 15 de 15). Trajo **el
  importador** —*Importar del CRM*, en Configuración → Mantención: las fichas
  de los clientes de Lo Pirque, lo que viene a futuro como candidato,
  borrador o ganada con su reserva, y los pedidos del sitio viejo—, y lo de
  abajo. Detalle en la sección 4 y en `panel/CLAUDE.md`, "Importar del CRM y
  del sitio viejo". https://github.com/ayc-y-blp/aycyblp/pull/293
- **En el mismo PR #293, el 22-11-2026**: el Excel se sube desde el
  formulario (sin Google Drive); un vendedor del CRM calza con la cuenta que
  lleva su apodo; y **cambiar el vendedor de un cliente o de una cotización**
  (permiso nuevo `asignarVendedor`: gerencia, pagos y administrador). De paso
  se corrigió que el importador escribía el usuario y no el nombre de la
  cuenta como dueño. Detalle en `panel/CLAUDE.md`, "Cambiar el vendedor de un
  cliente o de una cotización".
- **Los días *sin cupo* de la versión de prueba, resuelto el 22-11-2026**:
  Sheets guardaba las fechas como número en una pestaña recién vaciada y el
  panel no las reconocía. Ahora las fechas y las horas se escriben como
  texto (`valorSeguro()`). **Importa para producción**: habría pasado igual
  después de la base en cero. Detalle en `panel/CLAUDE.md`, "Las fechas se
  escriben como texto".
- **El cliente dejó "BBDD Prueba" en cero e importó ahí el 22-11-2026**, con
  el arreglo de las fechas ya puesto, y compartió las dos planillas (*BBDD
  Prueba* y *BBDD Produccion*) con la cuenta del conector. Mirada la de
  prueba: las fechas quedaron como texto, 29 días, 128 fichas y 101
  cotizaciones, con el nombre de la cuenta como dueño. El conector muestra el
  encabezado y las primeras filas de cada pestaña, no todas.
- **Clientes tiene filtro *Míos / Todos*** (22-11-2026, en el PR #293). **Desde
  el PR siguiente al #309 se ve siempre**, también con *Míos (0)*: escondido,
  al cliente le parecía que faltaba.
- **El cliente autorizó mirar las dos planillas con el conector de Google
  Drive** (22-11-2026): la de pruebas y la de producción. Para diagnosticar,
  sin escribir. Ver `CLAUDE.md`, "Cómo trabajar con este proyecto".
- **Los dos Excel se le mandaron al cliente por el chat** (no están en el
  repo): el que se sube a la planilla y el de lo que hay que decidir. Se
  arman con un script que tampoco está en el repo; si llega un respaldo o un
  export nuevo, se vuelven a armar.
- **Regla nueva del 22-11-2026, con su prueba**: *el espacio se usa bien: lo
  que cabe en una fila no se apila*. `revisarEspacio()` pasa por las 18
  pantallas dentro de `npm run ventanas` y falla con dos filas que cabrían en
  una. La primera pasada arregló Cotizaciones → Lista, Equipo, Turnos,
  Configuración y Cuentas. Detalle en `panel/CLAUDE.md`, "El espacio se usa
  bien".
- **SEO del sitio, PR #298, mergeado y publicado el 22-11-2026**: canonical,
  vista previa al compartir y los datos del negocio para Google, comprobados
  en `brasasdelopirque.cl`. Lo que no es código está paso a paso en el
  documento *Traspaso a producción*, sección *SEO*.
- **PR #300 (22-11-2026, camino chico)**: en las tarjetas de Reservas y
  Cotizaciones, *HOY* ya no baja el estado (*EXCLUSIVO*) a otro renglón, con
  una prueba que mide el peor caso (`revisarLineaDeLaFecha()`); y la lista de
  cotizaciones va por fecha del evento, con la fecha como *SÁB 21 nov 2026*.
  Después, **en el PR siguiente**: *Ganado por mes* pasó a *Ganado mes a mes · Todo el
  equipo* (o el vendedor o socio elegido) y sale solo mirando *Todo*; lo
  aprobó el cliente (*"dale con tu recomendación"*).
- **PR #305, mergeado el 22-11-2026** con el *"mergea"* del cliente: la regla
  *nada se mergea a producción sin preguntar* y **la bandeja de lo que revisa
  pagos en dos renglones** (la pastilla del pago con su nota al lado; 247 →
  176px en el computador). `verificar.sh` dio 15 de 15 después. Detalle en
  `panel/CLAUDE.md`, "La bandeja de lo que revisa pagos, en dos renglones".
- **PR #307, mergeado el 22-11-2026** con el *"mergea"* del cliente: la
  página del día con los marcos de la regla (*← Calendario* con presencia, la
  bandeja como grupo) y, en *Productos*, el nombre de un producto nuevo ya no
  se bloquea al escribir el de uno vendido. Para *A Brasas Abiertas* de
  empresas se recomendó **no crear un segundo producto**: activar *Se puede
  cotizar* con $70.000 + IVA en el mismo (lo hace el cliente en *Productos*).
- **PR #308, mergeado el 22-11-2026** con el *"mergea"* del cliente: **✕ Se
  cayó…**, dar por perdida una cotización con su motivo, desde cualquier paso,
  la lista o *Esperando respuesta*. Ver `panel/CLAUDE.md`.
- **PR #310, mergeado el 22-11-2026**: en Clientes, *Míos / Todos* se ve
  siempre, también con *Míos (0)*.
- **El arriendo mínimo en las cotizaciones** (PR #312, el cliente dijo
  *"mergea"* el 23-11-2026): un día
  que no está abierto al público con poca gente, o un exclusivo en un día
  público, lleva arriendo sí o sí, con un mínimo por tramo de personas que
  vive en Configuración → *Extras y arriendo*. Se revisa al guardar y al
  ganar (también el show), y pasan por encima la gerencia, pagos y el
  administrador. Salió del documento de costos de mayo a septiembre, en
  versión agresiva. En el mismo PR: ganar en un sábado que todavía no está en
  el calendario lo crea público si no es exclusivo, y el paso 3 de cotizar se
  compactó (la nota del show sube a la fila de los extras). La presentación para la gerencia es un artifact privado
  del cliente. Ver `panel/CLAUDE.md`, "El arriendo mínimo en las
  cotizaciones".
- **Lo que el vendedor puede prometer** (23-11-2026, PR #318, mergeado con el
  *"mergea"* del cliente): las condiciones para el cliente —anticipo,
  saldo, descuentos, cambios de fecha, cancelación y devolución— tienen su tope
  en Configuración (regla A); algo más generoso se pide con *✋ Pedir
  condiciones especiales…* y lo aprueban la gerencia, pagos o el administrador
  desde la bandeja. Y lo que el calendario ya no permite (regla B): la vigencia
  no pasa del día antes del evento, el contrato no ofrece una cancelación o un
  cambio de fecha fuera de plazo y cobra el saldo al firmar si ya venció, un
  evento pasado no se gana, y hay un plazo nuevo para cambiar la fecha.
  Configuración se reordenó en grupos, con la sección nueva *Condiciones para
  el cliente* (la de *Contrato* se fue). Dos columnas nuevas en
  `Presupuestos`. Ver `panel/CLAUDE.md`, "Lo que el vendedor puede prometer".
- **Los otros siete casos** (23-11-2026, PR #326, mergeado con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después): un horario que pasa del cierre se avisa como
  recomendación; los acuerdos adicionales le llegan a pagos (✓ Visto, y
  vuelven si cambian); *sin documento* se avisa y queda en la bitácora; la
  vigencia la renueva el vendedor una vez y la segunda se pide; y el show o el
  arriendo bajo su mínimo se piden con *✋ Pedir condiciones especiales…*. Los
  precios y ganar sin anticipo quedan como estaban. Dos columnas nuevas en
  `Presupuestos` (`Acuerdos revisados`, `Renovaciones`). La presentación para
  la gerencia se rehízo con todas las reglas. Ver `panel/CLAUDE.md`, "Los
  otros casos".
- **La agenda del vendedor** (23-11-2026, PR #333, mergeado con el
  *"mergea"* del cliente): *🗒 Notas* en cada
  cotización (qué se conversó y cuándo volver a contactarlo; las leen su
  vendedor y la gerencia), *✍ Prometiste mandarla antes del* en el paso
  Evento, y la agenda —*Tus pendientes* y *📋 Lista → 🗓 Agenda*— con
  *📞 Contactar* y *✍ Por redactar*. *Esperando respuesta* se fusionó ahí.
  Pestaña nueva `Notas` y dos columnas al final de `Presupuestos`
  (`Recontactar el`, `Redactar antes del`). **En el paso Envío, al pie de
  *Seguimiento y envío***: cuántos contactos van, el próximo contacto y la
  última nota (lo pidió el cliente con una foto). **En producción, *📅
  Elegir…* no abría el calendario en Chrome** y, con el evento mañana, no
  quedaba ningún atajo: arreglado en el PR siguiente (`showPicker()` y
  *Hoy*). Ver `panel/CLAUDE.md`, "La agenda del vendedor".
- **El encargado de turno corrige un día cerrado** (23-11-2026, lo pidió el
  cliente; PR #333): se sumó al permiso `corregir`. Hasta ese día cerraba
  y le pedía la corrección a operaciones o a pagos. Ver `panel/CLAUDE.md`,
  "Corrigen el administrador y quien paga".
- **Los encargados mandan el link personal** (23-11-2026, lo pidió el
  cliente, también el de operaciones; PR #333): permiso nuevo `enviarLink` —crear, copiar y renovar
  el link de un trabajador o un colaborador—, para los dos encargados, pagos,
  la gerencia y el administrador. Quitarlo sigue en `links`. Ver
  `panel/CLAUDE.md`, "Los encargados mandan el link personal".
- ***✎ Editar cliente*, desde la cotización** (23-11-2026, PR #331,
  mergeado con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después): en el paso Cliente, la ficha del cliente en una ventanita, sin
  salir de la cotización. Es la misma pieza de *Clientes* (`EditarCliente`):
  se guarda sola y el nombre se confirma. Ningún permiso ni columna nueva.
  Ver `panel/CLAUDE.md`, "*✎ Editar cliente*, desde la cotización".
- **El periodo en un marco** (22-11-2026, PR #309, mergeado con el *"mergea"*
  del cliente): en
  Cotizaciones → *Lista*, en Estadísticas, en Vendedores y en el Informe, el periodo, ◀ ▶ y por qué fecha van juntos en
  un marco dorado (`ElegirPeriodo`); la Lista parte en el mes en curso, se fue
  la frase *Mostrando: …* y las tarjetas de números son más compactas. Ver
  `panel/CLAUDE.md`, "El periodo en un marco".
- **La reserva en tres pasos, PR #314, mergeado el 23-11-2026** con el
  *"mergea"* del cliente: el formulario de `reservas.html` en pasos
  numerados, entero en una pantalla de computador (510px en 1280×650), con
  el resumen de la fecha, *Ahorras $…* en *Pagar ahora* y una barra fija en
  el celular; *Reservar* relleno en los cierres del sitio, y todo
  *Reservar* —menú, pie y portada— llega directo al formulario. Ver `CLAUDE.md`, "La reserva en tres pasos".
- **El sitio público, el 23-11-2026, todo mergeado con el *"mergea"* del
  cliente** (sesión de Lo Pirque, solo sitio y landings, sin tocar el panel):
  - **#316 y #317, la reserva**: los nombres de los menús en Fraunces, y
    cada paso en su tarjeta, los tres lado a lado en el computador, con un
    tic en el paso listo, el borde dorado en el que sigue y el detalle del
    pedido como una boleta en el paso 3.
  - **#320, cada sección cabe en una pantalla de cualquier tamaño**: regla
    nueva en `CLAUDE.md`. Los altos salen de `--alto-util` (la ventana menos
    la barra y 24px), y en el celular las listas de tarjetas se deslizan en
    carrusel. **El notebook del cliente mide 1262×573** (Chrome con
    favoritos): se prueba con esa medida, no solo con 1280×650.
  - **#320 y #321, el desayuno y la once**: fuera de Experiencias y
    Promociones; quedan en Eventos, Socios y Dossier.
  - **#322, la foto del show** en Actividades, encuadrada con el jinete,
    la bailarina y la bandera enteros.
  - **La foto del karting**, con los dos karts enteros, en Actividades
    y en los tres landings (#329).
  - **Promociones con seis ofertas que se eligen en la cabecera** (fin de
    año y los cinco productos de empresa), #332, **publicado con precios y
    mínimos de ejemplo** y su etiqueta a la vista, porque el cliente dijo
    *"mergea"*. Falta que confirme los precios y la condición especial de
    cada uno (pendiente 13). Ver `CLAUDE.md`, "Seis
    promociones que se eligen en la cabecera".
  - **#323, el título de los bloques foto + texto** (`.split-titulo`), más
    grande en el computador, en la portada, Actividades y Eventos.
  - El detalle de cada uno, en `CLAUDE.md`, sección "Sitio público".
- **La Fase 5 partió el 22-11-2026** (el panel para Calicanto / Asados y
  Corderos): sin rama larga, en PR chicos que se mergean apagados. El plan,
  lo que el cliente tiene que decidir y los pasos están en
  **`panel/FASE5.md`**. Paso 1, *la empresa como una pieza*
  (`lib/empresa.ts`), mergeado el 23-11-2026 (PR #311). El cliente decidió:
  una dirección por empresa con una sola cuenta, Calicanto sin Shopify, y la
  caja para después. **El simulador de evento**, primera parte (permiso nuevo
  `costos`, columna `Costo` en `Menús`, *🧮 Simular* en el pie del paso de
  productos), y **el paso 2, la memoria de cada instancia por empresa**
  (`porEmpresa()`, `conEmpresa()`): PR #313, el cliente dijo *"mergea"* el
  23-11-2026. **El simulador queda en pausa**: primero las dos empresas.
  Decidido ese día: el panel de Asados y Corderos va en
  **`panel.asadosycorderos.cl`**, y en un matrimonio la recepción **puede**
  llevar la lista de invitados uno por uno (opcional).
- **Fase 5, pasos 3 y 4, en un PR abierto (23-11-2026)**: una dirección por
  empresa, una sola lista de cuentas con un rol por empresa y el botón para
  pasar de una a la otra sin clave. **Apagado** hasta que exista
  `AYC_GOOGLE_SHEET_ID`. Para encenderlo, el cliente copia la planilla de Lo
  Pirque, la vacía y agrega el dominio: pasos en `panel/FASE5.md`, "Para
  encenderla". **Regla para las dos sesiones**: una ruta nueva va envuelta en
  `conLecturas()`, y lo que un archivo recuerda de la planilla o la tienda va
  con `porEmpresa()` (ver `panel/CLAUDE.md`, "Dos empresas en el mismo
  panel").
- **Asados y Corderos se prueba en las versiones de prueba, sin producción**
  (23-11-2026): en la entrada de una versión de prueba hay un botón por
  empresa. El cliente creó las dos planillas (*AyC BBDD Produccion* y *AyC
  BBDD Prueba*) y puso `AYC_GOOGLE_SHEET_ID` en Vercel. El DNS de
  `asadosycorderos.cl` está en Netlify. Ver `panel/FASE5.md`, "Probar Asados
  y Corderos sin pasar a producción".
- **La cultura de trabajo, empaquetada para otros proyectos** (23-11-2026, lo
  pidió el cliente: *"cómo me puedo llevar toda esta cultura… a otro proyecto
  nuevo"*): carpeta **`cultura/`** con un `CLAUDE.md` de usuario destilado
  (conducta que vale en cualquier proyecto) y un `README`, y **tres skills en
  `.claude/skills/`** —`ritual-de-trabajo`, `panel-playstation`,
  `sitio-elegante` y `traspaso-y-guias` (cómo se mantiene este archivo entre
  chats y cuándo se arma una guía paso a paso, con la plantilla de
  `TRASPASO.md`; pedido por el cliente el 23-11-2026)—. **Viven en el repo y no en `~/.claude/`** porque el
  cliente trabaja solo desde la web y el contenedor de cada sesión es
  temporal: cada chat nuevo de este proyecto los tiene, y `CLAUDE.md` dice
  cuándo usar cada uno. **Un proyecto nuevo no los tiene solo**: hace falta un
  repo plantilla con `.claude/skills/` o copiarlos al partir (pendiente del
  cliente). Es una **copia destilada**: la fuente de verdad sigue siendo
  `CLAUDE.md` y `panel/CLAUDE.md`. **Cuando el cliente diga "regla: …" y valga
  para todos los proyectos, se anota también en el skill o en `cultura/`.** Es
  solo documentación: no toca el sitio ni el panel, sin lecturas de Google ni
  permisos. PR #325 y el siguiente. Ver `cultura/README.md`.
- **La caja chica, el cobro en la mesa y la jornada de preparación**
  (23-11-2026, PR #335, mergeado con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después): la encargada de turno cobra lo que
  falta de una mesa —efectivo, transferencia con su foto o tarjeta— y la deja
  pagada (a Shopify no se le toca nada); el efectivo entra a la **caja chica**
  (menú *Caja*), que se entrega a operaciones con *✓ Recibí*, se deposita o se
  gasta con su foto, y pagos revisa. **Al estrenarla se anota el saldo
  inicial: $7.000** (lo dijo el cliente). Y un segundo monto de jornada para
  los días de preparación. Dos permisos nuevos (`caja`, `recibirCaja`), la
  pestaña `Caja chica`, tres columnas al final de `Reservas` y una de
  `Trabajadores`. Ver `panel/CLAUDE.md`, "El cobro en la mesa y la caja chica"
  y "La jornada de preparación".
- **Filtrar por de dónde viene la reserva** (23-11-2026, PR #336, mergeado
  con el *"luego mergea"* del cliente; `verificar.sh` dio 15 de 15 después):
  *🛒 Shopify · ✍ A mano · 🤝 Cotización*, en Estadísticas (reemplaza a
  *Visitas · Eventos*, y va en la fila de *Volver* para que el marco del
  periodo quepa en una) y en la página del día, al lado de *Mías*. Ver
  `panel/CLAUDE.md`, "Filtrar por de dónde viene la reserva".
- **Las promociones del sitio y su cotizador** (23 y 24-11-2026, PR #338,
  mergeado el 24-11-2026 con el *"prepara todo en PR y mergea"* del cliente;
  todo lo de abajo hasta *🤝 Otras empresas* va en ese PR): *Productos → 🎁 Promociones* (una promoción es
  una receta de productos, con su descuento, y se conecta a un bloque de
  `promociones.html`), *Lo cobra otra empresa* en el catálogo (el karting va
  aparte del total, con su detalle, y la vendedora lo ve *🤝 por coordinar*),
  *Las del sitio van a* en Configuración, las rutas públicas del cotizador, la
  ventana que avisa al vendedor y el link de campaña por promoción, **y el
  cotizador en `promociones.html`** (`assets/js/cotizador.js`, la cuarta
  excepción de JavaScript del sitio, decidida por el cliente: *total en
  vivo*). En el mismo PR: mientras no haya promociones conectadas en el panel
  de producción, la página queda igual que hoy. Ver `panel/CLAUDE.md`, "Las
  promociones del sitio", y `CLAUDE.md`, "El cotizador de promociones".
  **Decidido el 24-11-2026**: un bloque nuevo (como *Karting*) es un PR chico
  del sitio, no se crea desde el panel. Los precios y datos de verdad los
  llena el cliente después, cuando se decidan.
- **Cambiar un nombre arrastra lo guardado** (24-11-2026, en el mismo PR
  #338, lo encontró el cliente: un puesto renombrado dejaba a su gente en un
  recuadro aparte, y *Christipher* seguía en los turnos después de corregir
  la ficha). Los turnos guardan el nombre escrito, no un número de ficha:
  ahora renombrar una persona, un colaborador o un puesto reescribe sus
  turnos, días, pagos, boletas, ajustes y puestos habituales, y lo que ya
  quedó suelto se reengancha con *Es…* / *Pasar a…* en Equipo y Extras. **Lo
  que se corrige directo en la planilla no se entera**: para eso es *Es…*.
  Ver `panel/CLAUDE.md`, "Cambiar un nombre arrastra lo guardado".
- **El link personal del vendedor** (24-11-2026, en el mismo PR #338, lo
  pidió el cliente): *🔗 Copiar link* también en la tarjeta de un vendedor;
  su página muestra su trato renglón por renglón, lo que ganó con el sueldo
  fijo, lo que viene, lo que se le pagó y el bruto que escribe en la boleta.
  Ver `panel/CLAUDE.md`, "El link personal del vendedor".
- **Turnos dice lo que cuesta el equipo de cada día** (24-11-2026, en el
  mismo PR #338, lo pidió el cliente): una pastilla con el monto al lado de
  *👥 8 en el equipo*, y arriba de la ventana del día; el mismo número de la
  tarjeta de Reservas, sin la propina. Ver `panel/CLAUDE.md`, "Turnos: lo que
  cuesta el equipo de cada día".
- **Los links personales abren en el mes, con su boleta** (24-11-2026, en el
  mismo PR #338, lo pidió el cliente): trabajador, colaborador, vendedor y
  socio, con *📅 Mes · Semana* y ◀ ▶ en un marco (sin JavaScript). Ver
  `panel/CLAUDE.md`, "Los links personales abren en el mes".
- **Copiar para Mercado Pago, en dos botones** (24-11-2026, en el mismo PR
  #338, lo pidió el cliente): en el Informe, *📋 Sueldo* y *📋 Propina* copian
  solo el monto, y *🏦 Datos bancarios* la cuenta con el nombre de cada campo,
  para el ✨ del formulario de cuenta nueva. Ver `panel/CLAUDE.md`, "Copiar,
  en dos botones". **El formulario es el correcto** (lo confirmó el cliente el
  24-11-2026): los campos y su orden quedan como están.
- **Caja → Entregar, a la vista** (24-11-2026, en el mismo PR #338, lo pidió
  el cliente: *"tienen que estar el encargado de operaciones y los tres
  gerentes… todos estos nombres tengo que poder elegir"*): un botón por cada
  encargado de operaciones, gerencia y pagos, con su rol, y operaciones
  elegido de partida; sin buscador. El administrador (la cuenta general) no
  aparece. El permiso `recibirCaja` no cambió. **(Por confirmar)** que los
  tres gerentes de producción tengan el rol *Gerencia general* o *Encargado de
  pagos*: si alguno tiene otro, no sale. Ver `panel/CLAUDE.md`, "El cobro en
  la mesa y la caja chica".
- **Qué incluye cada producto, en la cotización** (24-11-2026, en el mismo
  PR #338, lo pidió el cliente): arriba el menú de la casa y lo común, y en
  cada alternativa lo que la distingue, con los textos del sitio
  (`lib/detalle.ts`); y la tabla de precios cabe entera en el teléfono. Ver
  `panel/CLAUDE.md`, "Qué incluye cada producto, en la cotización". **También
  en el contrato**, bajo la tabla del precio (lo pidió el cliente).
- **Vende quien cotiza, tenga el rol que tenga** (24-11-2026, en el mismo PR
  #338, lo pidió el cliente: Cristóbal, operaciones, no salía en Vendedores):
  `cuentasQueVenden()` en la lista, el Informe, el link personal y el congelado
  de la comisión. Su trato parte en 0% y sin ficha la comisión no se congela.
  Ver `panel/CLAUDE.md`, "Vende quien cotiza".
- **La ficha de una promoción, ordenada** (24-11-2026, en el mismo PR #338,
  lo marcó el cliente con una foto): secciones *Menús* (adultos y niños, cada
  menú una vez), *Extras* (cada uno con *No · Incluido · Se suma*; el show con
  la regla de Configuración) y *Condición* en tramos con *+ Otro tramo*
  (columna nueva `Más tramos`). Ver `panel/CLAUDE.md`, "La ficha, ordenada".
- **🚐 Fuera del local y la cabecera de cotizar en dos filas** (24-11-2026,
  en el mismo PR #338, lo pidió el cliente): lo que cobra otra empresa va en
  su grupo, en la promoción y en el paso Productos; los pasos en una fila y
  las alternativas con *🗒 Notas* grande debajo. **Los pasos 3, 4 y 5 ya no
  caben en 1280×650** (698, 665 y 681px), anotados en `NO_CABEN`: el cliente
  aceptó perder espacio. Ver `panel/CLAUDE.md`, "*Fuera del local* y la
  cabecera…".
- **🎁 Promoción… en la cotización del vendedor** (24-11-2026, en el mismo PR
  #338, lo pidió el cliente): aplica una promoción activa —su menú reemplaza
  al de adulto, suma lo que incluye y pone su descuento—, y todo queda
  editable. **Su descuento vale aunque pase el tope del vendedor** (lo decidió
  el cliente) y su arriendo se perdona como diga, también al ganar. Columna
  nueva `Promoción` en `Presupuestos`; las del sitio nacen con la suya. Ver
  `panel/CLAUDE.md`, "*🎁 Promoción…*".
- **🤝 Otras empresas** (24-11-2026, en el mismo PR #338, lo pidió el
  cliente; *"no paga comisión, sí va en una línea del contrato"*): una lista
  en *Productos* con RUT, contacto, teléfono y correo; se eligen en el
  producto (*Lo cobra*); salen en la cotización, en la cláusula *Servicios de
  otras empresas* del contrato y en *💬 Escribirle* para coordinar. Cambiar
  el nombre arrastra productos y cotizaciones. Pestaña nueva `Otras
  empresas`. Ver `panel/CLAUDE.md`, "*🤝 Otras empresas*".
- **Un producto nuevo se guarda con su botón** (24-11-2026, lo pidió el
  cliente: un producto sin nombre *"queda ahí dando vuelta"*): borrador con
  *Guardar producto* y *Cancelar*; sin nombre, se descarta al cerrarlo. Ver
  `panel/CLAUDE.md`, "Un producto nuevo se guarda con su botón". En el mismo
  PR: **un solo botón de guardar a la vista**; **otra empresa nueva se crea
  desde el producto** en una ventanita con un solo botón y queda elegida; y
  **las promociones llevan varios menús de niños a la vez** (*Niños* y
  *Pequeños*), con un contador por cada uno en el cotizador del sitio. **PR
  #340, mergeado el 24-11-2026** con el *"mergea"* del cliente; `verificar.sh`
  dio 15 de 15 después.
- **Traer los datos de producción a la prueba** (24-11-2026, lo pidió el
  cliente: *"sincronizar la base de datos de prueba con la base de datos de
  producción… para poder seguir probando a base de lo que hay hoy"*): en
  Configuración → Mantención de una **versión de prueba**, deja *BBDD Prueba*
  igual a *BBDD Produccion* —las pestañas del panel, las cuentas incluidas—,
  conservando la carpeta de comprobantes de la prueba. Producción solo se
  lee, con la variable nueva **`GOOGLE_SHEET_ID_PRODUCCION`, solo en
  Preview**, que pone el cliente (pendiente 17). Ver
  `panel/CLAUDE.md`, "Traer los datos de producción a la prueba". **PR #341,
  mergeado el 24-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15
  de 15 después.
- **El calendario de Reservas se filtra por origen** (24-11-2026, lo pidió el
  cliente: *"poder filtrar por Shopify, a mano y cotizados"*): los mismos
  botones de la página del día; cada tarjeta cuenta solo esas reservas y el
  día abre con el filtro puesto. Ninguna lectura más. **PR #342, mergeado el
  24-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. Ver `panel/CLAUDE.md`, "También en el calendario de Reservas".
- **Qué incluye cada producto, escrito en su ficha** (24-11-2026, lo pidió el
  cliente: un menú especial con su propio detalle, *"en dos campos, uno para el
  menú y uno para bebestibles"*): *Qué incluye* y *Bebestibles* en *Productos*;
  cada uno reemplaza su parte del texto del sitio en la cotización y el
  contrato (en un menú de adulto, *Qué incluye* reemplaza el menú de la casa).
  Dos columnas nuevas al final de `Menús`. **El texto queda fijo en cada
  cotización** (lo pidió el cliente el mismo día: *"este texto solo
  corresponde a esta cotización… si lo cambio para esta cotización, lo guarda
  con el texto correspondiente a esta cotización"*): lo del producto es la
  propuesta y se copia a la línea al agregarlo; en la cotización se cambia con
  el 📝 de cada línea, y cambiar el producto no toca las cotizaciones hechas.
  Dos columnas nuevas al final de `Presupuesto Líneas`. **PR #343, mergeado
  el 24-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. Ver `panel/CLAUDE.md`, "Qué
  incluye cada producto, escrito en su ficha" y "Y en cada cotización, su
  propio texto".
- **Promociones: solo salen las marcadas, y con el link se ve igual**
  (24-11-2026, lo pidió el cliente; eligió el modo *estricto*): casilla
  *☑ Mostrar en el sitio* en cada promoción del panel y *🔗 Copiar link* en la
  tarjeta cerrada. En el sitio de verdad, `promociones.html` lista solo las
  marcadas; una sin marcar se abre con su link; un bloque sin promoción o con
  la suya apagada no sale. **Antes de mergear conviene revisar en el panel de
  producción qué promociones hay y marcar las que deben salir**: hoy solo
  Gran Premio tiene el cotizador encendido, y Fin de año saldría solo si tiene
  su promoción. Columna nueva al final de `Promociones`. **PR #344, mergeado
  el 24-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. **Así quedó producción**: el panel manda solo Gran Premio (en la
  lista), así que `promociones.html` abre en Gran Premio, sin fila de
  pastillas, y Fin de año no sale ni con su link. Para que salgan las otras,
  hay que crearlas en *Productos → 🎁 Promociones* de producción, conectarlas
  a su bloque y marcarlas. Ver `CLAUDE.md`, "El cotizador de promociones", y
  `panel/CLAUDE.md`.
- **Lo que se suma, para cuántos** (24-11-2026, lo pidió el cliente: *"de los
  22 que quieren menú, solo 15 quieren andar en go-kart"*): en el cotizador
  de `promociones.html`, un extra por persona que se suma muestra *¿Cuántos?*
  al marcarlo, con el grupo entero, y se baja; viaja al panel en `cuantos`,
  aparte de `suma`. Lo *Incluido* sigue para todos. **Lo que el
  cliente vio ese día —el karting desapareció al pasarlo a *Se suma*— era la
  respuesta guardada 5 minutos en Vercel**: al rato ya salía. **En el mismo
  PR, los días de anticipación de cada promoción** (lo pidió el cliente: el
  karting o el taller de queso no se organizan sin tiempo): *⏳ Anticipación*
  en la ficha; el sitio no ofrece un día antes y el vendedor no la aplica
  dentro del plazo (la gerencia, pagos y el administrador sí). Columna nueva
  al final de `Promociones`. **PR #345, mergeado el 24-11-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después, y en
  `brasasdelopirque.cl` el Gran Premio ya muestra *¿Cuántos?* al marcar el
  karting. **Ninguna promoción de producción tiene días de anticipación
  todavía**: los pone el cliente en *⏳ Anticipación*. Ver `CLAUDE.md`, "El
  cotizador de promociones", y `panel/CLAUDE.md`.
- **El calendario de Reservas va al pasado** (24-11-2026, lo pidió el
  cliente): *Lo que viene · Semana · Mes* con ◀ ▶ (`ElegirPeriodo`), en el
  computador y en el celular; del pasado salen los días que se abrieron o
  tuvieron reservas, y *← Calendario* vuelve al mismo periodo. Ver
  `panel/CLAUDE.md`, "El calendario de Reservas va al pasado". En el mismo
  PR, **✓ Vino / ✕ No vino en la línea de cada reserva de la página del día**
  (cerrada o abierta), para el encargado de turno hacia arriba, desde la
  apertura; en un día cerrado, con la casilla de la corrección. Y al abrir una
  reserva, **lo acordado en Fudo y la mesa lado a lado** en el computador.
  Ver "Quién vino, también desde la página del día". **PR #347, mergeado el
  24-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después.
- **El bloque *Equipo* de la página del día, reorganizado** (24-11-2026, lo
  pidió el cliente con una foto): los puestos en tres columnas a todo el
  ancho y, al pie, lo que costó, lo que falta, *Equipo y cuentas del día* y la
  propina. Ver `panel/CLAUDE.md`. **PR #348, mergeado el 24-11-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después.
- **El calendario de Cotizaciones también va al pasado** (24-11-2026, lo pidió
  el cliente): el mismo marco *Lo que viene · Semana · Mes*, con la cuenta
  compartida en `lib/periodoCalendario.ts`. Un día pasado se mira y no se
  cotiza. Ver `panel/CLAUDE.md`. **PR #349, mergeado el 24-11-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después.
- **El lugar exclusivo en el cotizador de promociones** (25-11-2026, lo pidió el
  cliente: *"debe haber… el botón quiero el lugar exclusivo… el arriendo… usa el
  valor estándar, no con el descuento aplicado"*): una casilla en el paso ① que
  suma el arriendo del recinto a su precio estándar, **sin el descuento de la
  promoción** (que pasa a ir línea por línea, dejando afuera el arriendo), y la
  cotización llega marcada exclusiva. Toca el sitio (`cotizador.js`, en los tres
  idiomas) y el panel (`lib/promociones.ts`, la ruta pública y la pastilla de la
  promoción). **En un PR, en preview hasta el *"mergea"*.** El precio de lunes a
  viernes es un número en Configuración (*Arriendo de lunes a viernes*, en 0 vale
  el del catálogo): el cliente tiene que escribir $1.500.000 allí, igual que el
  sitio (ver `CLAUDE.md`, "El cotizador de promociones", y `panel/CLAUDE.md`, "El lugar
  exclusivo en el cotizador").
- **Con boleta, lo que gana es líquido** (25-11-2026, lo pidió el cliente con la
  tarjeta de Carmen Barros: sueldo $550.000 líquido, se le transfieren $550.000 y
  la boleta va por $648.968): la ficha pregunta solo *Con retención / Sin
  retención* (la factura no cambia) y las comisiones quedan como estaban. Ver
  `panel/CLAUDE.md`, "Con boleta, lo que gana es líquido". **Las fotos de la ayuda
  de Vendedores e Informe se rehicieron el mismo día.**
- **La rotación de las cotizaciones del sitio** (25-11-2026, lo pidió el cliente):
  casilla *Participa en la rotación* en cada vendedor; cada cotización del sitio le
  toca al que sigue (`lib/rotacion.ts`); sin nadie marcado, vale *Las del sitio van
  a*. Columna nueva `Rotación del sitio` en `Vendedores`. Ver `panel/CLAUDE.md`,
  "La rotación de las cotizaciones del sitio".
- **El 25-11-2026, mergeado con el *"mergea"* del cliente** (`verificar.sh`, 15
  de 15 después):
  - **#353, el buscador en una columna angosta**: en Configuración → *Las del
    sitio van a*, los nombres salían de a una letra por renglón; `BuscarEnLista`
    deja que el nombre y su detalle se doblen. Ver `panel/CLAUDE.md`, "El
    buscador, en una columna angosta".
  - **#354, regla nueva *Una captura no es un sí***: una foto o un *"¿qué
    pasó?"* se contesta con el diagnóstico y una propuesta, y no se edita nada
    hasta el sí explícito (*"nunca más hagas cambios de esta magnitud en el
    sitio sin preguntarme explícitamente"*). Nació porque el arreglo de #353 se
    aplicó a partir de una captura sin proponerlo antes. Está en `CLAUDE.md`,
    `cultura/` y el skill `ritual-de-trabajo`.
  - **#354, una línea fina entre *Adultos* y *Niños*** en la ficha de una
    promoción (pedido con palabras). Ver `panel/CLAUDE.md`, "La ficha, ordenada".
- **La ficha de una promoción: el link en su fila y el cotizador en su marco**
  (25-11-2026, lo pidió el cliente): marco dorado *🧮 Cotizador* con Menús,
  Condición, Extras, Fuera del local y Anticipación. Mide 677px en 1280×650, 27
  más que la pantalla, anotado en `NO_CABEN`. Ver `panel/CLAUDE.md`, "La ficha,
  ordenada".
- **El catálogo de Productos se filtra por tipo** (25-11-2026): *Menú · Extra ·
  Arriendo · Show* arriba de la lista. Ver `panel/CLAUDE.md`. **Y regla nueva:
  el link de prueba, siempre**, con las capturas (sección 9).
- **El cotizador de promociones: la fecha en un calendario y los títulos más
  marcados** (25-11-2026, lo pidió el cliente): cuatro pasos (*¿Qué día?* primero,
  con un calendario como el de la reserva, donde los días antes del plazo no se
  aprietan), y los títulos y marcos de los pasos más marcados, también en
  `reservas.html`. En el notebook del cliente el cotizador pasa del margen
  seguro por 25 a 70px. Ver `CLAUDE.md`, "El cotizador de promociones".
- **El `?` de cada producto, en el cotizador y en la reserva** (25-11-2026, lo
  pidió el cliente): abre debajo una caja corta con los cuatro tiempos y los
  bebestibles, o la línea del extra; se cierra con el mismo botón, Escape o
  tocando fuera. Los textos están escondidos en la página, para que se
  traduzcan. Y **regla nueva de estilo del sitio: fácil de leer, con
  jerarquía** (sección 9). Ver `CLAUDE.md`, "El cotizador de promociones".
- **El `?` del cotizador muestra lo escrito en *Productos*** (25-11-2026, lo
  preguntó el cliente con el karting; eligió las dos recomendaciones): en la
  página en español, *Qué incluye* y *Bebestibles* de cada producto reemplazan
  el texto del sitio, con la regla de la cotización; en inglés y portugués
  sigue el del sitio, traducido. La reserva no cambia. Ver `CLAUDE.md`, "El
  cotizador de promociones".
- **El descuento por grupo en `promociones.html`** (25-11-2026, lo pidió el
  cliente; frase *Mientras más son, menos paga cada uno*): los tramos de cada
  promoción del panel, en tarjetas, y *hasta −N% por grupo* bajo el precio;
  *Se puede sumar* sale del panel. Ver `CLAUDE.md`, "El cotizador de
  promociones".
- **La foto nueva del castillo inflable, en Actividades** (25-11-2026, lo
  pidió el cliente); las otras fotos que mandó esperan dónde van. Ver
  `CLAUDE.md`, "La foto del castillo inflable en Actividades".
- **El cotizador con fondo propio** (25-11-2026, lo pidió el cliente): dorado
  suave de día y de noche, con los pasos claros encima. Ver `CLAUDE.md`, "El
  cotizador de promociones".
- ~~**💬 Coméntame solo en producción**~~ (**cambió el 26-11-2026**: los comentarios pasaron a la planilla del panel y 💬 aparece también en la versión de prueba) (25-11-2026, lo decidió el cliente: *"solo
  comentarán en producción"*): en una versión de prueba no aparece porque
  `COMENTARIOS_SHEET_ID` está solo en Production, y así se queda. No es un
  error: no se agrega a Preview.
- **Los precios de las cinco promociones, en pausa** (25-11-2026, el cliente:
  *"por ahora olvídate"*): siguen de ejemplo y no se le recuerdan hasta que él
  los traiga (pendiente 13).
- **Reservas de Shopify: no se repiten, *✕ Se cayó…* se queda y lo cambiado
  en el panel también** (25-11-2026, lo encontró el cliente con dos fotos: un
  pedido *"2 veces en la planilla"* —no se cobró doble: es el mismo número de
  pedido— y una reserva borrada que *"hoy reapareció"*). Un pedido recién hecho
  lo agrega solo el aviso de *pedido nuevo*; la fila de más se limpia desde el
  aviso (*🧹 Limpiar la fila de más*). *✕ Se cayó…* va en su columna (`Se
  cayó`), con motivo, y la reserva pasa a *Se cayeron*, plegado al final;
  **Borrar, solo el administrador y en una anotada a mano** (lo decidió el
  cliente). Lo que se cambia en el panel de una de Shopify ya no lo reescribe
  la tienda (`Cambiado en el panel`). Cada cambio manda el id de la reserva. La
  ventana *Editar reserva*, con las reglas. **PR #361, mergeado el
  25-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. Para la de Ismael Barros, hoy: si se cayó, cancelar el pedido
  en Shopify. Ver `panel/CLAUDE.md`, "Reservas de Shopify: no se repiten…".
- **Fotos nuevas** (25-11-2026, lo pidió el cliente): subió 10 fotos grandes; quedan achicadas en `assets/gallery/` y solo se usa la de la carne en la estaca, en la promoción *Combate de Parrillas*. Faltan 3 que no llegaron. Ver `CLAUDE.md`, "Seis promociones…".
- **El karting ya no se repite en *Se puede sumar* del Gran Premio** (25-11-2026, lo pidió el cliente): la frase esconde lo que el *Incluye* del bloque ya dice; en el panel sigue como *Se suma* y el cotizador lo ofrece con *¿Cuántos?*. Ver `CLAUDE.md`, "El cotizador de promociones".
- **El recontacto y la última nota, en todas partes** (25-11-2026, lo pidió el
  cliente: unas 20 cotizaciones de Carmen importadas del CRM no salían en la
  Lista —abría en el mes en curso y sus eventos son de diciembre en adelante—,
  y la última nota no salía —dos del mismo minuto empataban—). La Lista abre en
  *Lo que viene*; la tarjeta *Recontactar* muestra todas las que tienen un día
  para volver a contactarlas; la pastilla 📞 va en la Lista y en Clientes (con
  el filtro *📞 Por contactar*); lo del CRM antiguo es la primera nota; la
  última va en el botón *🗒 Notas* de la cotización, en la Agenda y en la ficha
  del cliente, que suma *📝 Anotar* en cada cotización y las notas filtrables
  por cotización; y en *Anotar*, elegir *Llamada* llama, *WhatsApp* abre el
  chat y *Correo* copia el correo. **La pastilla 📞 va en la primera fila de
  cada cotización de la lista, al centro, ámbar hasta el día y roja desde el
  día** (lo pidió el cliente con una foto); lo mismo en Clientes, la tarjeta
  *Recontactar* y el botón *🗒 Notas*. **Y la empresa del cliente al lado de
  su nombre** donde se muestra una cotización (`EmpresaCliente`, lo pidió el
  cliente). Ningún permiso, columna ni lectura nueva. **PR #366, mergeado el
  25-11-2026.** Ver `panel/CLAUDE.md`, "El recontacto y la
  última nota, en todas partes".
- **PR #366, mergeado el 25-11-2026** con el *"mergea"* del cliente: el
  recontacto, la última nota y la empresa del cliente, en todas partes (arriba).
- **En *Productos*, *Qué incluye* y *Bebestibles* traen el texto del sitio al
  apretar adentro** (25-11-2026, lo pidió el cliente): se trabaja desde esa
  base; si se sale sin cambiarlo, vuelve a blanco y sigue al sitio. **PR #367,
  mergeado el 25-11-2026** con el *"mergea"* del cliente, junto con lo de abajo.
  Ver `panel/CLAUDE.md`, "Qué incluye cada producto, escrito en su ficha".
- **Clientes: *👤 Por vendedor…*** (25-11-2026, lo pidió el cliente): pagos, la
  gerencia y el administrador filtran los clientes de un vendedor. En el mismo
  PR que lo del texto de *Productos*. Ver `panel/CLAUDE.md`, "Clientes:
  filtrar por vendedor". **Solo esos tres** (lo confirmó el cliente: operaciones
  no). En el mismo PR, **la frase del recontacto en la Agenda y en *Lo
  conversado*, ámbar hasta el día y roja desde el día**, como la pastilla 📞.
- **Arreglo urgente (25-11-2026): las *Notas internas* ya no salen en la
  cotización del cliente.** La hoja del link las imprimía, y con el importador
  del CRM salía su resumen en todas las importadas. Lo marcó el cliente con una
  foto y dijo *"sí, hazlo y luego mergea"*. Una prueba lo fija. Ver
  `panel/CLAUDE.md`, "Las *Notas internas* no salen en la cotización del
  cliente". **PR #368, mergeado el 25-11-2026.**
- **Clientes en dos secciones** (25-11-2026, lo pidió el cliente): arriba *📞 Por
  contactar*, por el día de recontacto, y abajo *Los demás*, de la A a la Z. **PR
  #369, mergeado el 25-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio
  15 de 15 después. Ver `panel/CLAUDE.md`, "El recontacto y
  la última nota, en todas partes".
- **Cotizaciones: los botones de arriba no se bajan** (25-11-2026, lo marcó el
  cliente con una foto del computador de un vendedor: *📋 Lista* había bajado sola
  a una segunda fila). Si *Tus pendientes* no caben al lado, bajan enteros y los
  botones fijos se quedan en su fila; una prueba nueva (`revisarFilaFija()`) lo
  mide. **PR #370, mergeado el 25-11-2026** con el *"sí, hazlo y mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`,
  "Cotizaciones: los botones de arriba no se bajan".
- **Confirmar el envío y las nuevas del sitio** (25-11-2026, lo pidió el cliente
  con la foto de la N° 693616, lista y en borrador): *Ver el documento* también
  pregunta *¿La mandaste?*; la pregunta sale al abrir una lista sin confirmar y
  en la ventana al entrar; la marca *✉ ¿La mandaste?* en las listas, la Agenda y
  Clientes; y, para la gerencia, pagos y el administrador, *✉ N sin confirmar el
  envío* en el calendario de Cotizaciones. Arriba de Cotizaciones y de Clientes,
  *🆕 Nuevas del sitio* / *🆕 Nuevos*: las del sitio sin ningún contacto
  anotado. En el paso 4, *✉️ Copiar correo* copia la dirección. **PR #371, mergeado
  el 26-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. Ver `panel/CLAUDE.md`, "Confirmar el envío y las nuevas del sitio".
- ***Ver bebestibles* en las tarjetas de las experiencias** (26-11-2026, lo pidió
  el cliente): en Experiencias y en los tres landings; se apriete el botón o
  cualquier parte, la tarjeta gira y muestra los bebestibles. Cero JavaScript.
  **PR #372, mergeado el 26-11-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 y `brasasdelopirque.cl/experiencias.html` ya trae
  los botones. Ver `CLAUDE.md`, "*Ver bebestibles* en las tarjetas de las
  experiencias".
- **Promociones: el rótulo de la oferta de fin de año dice *¿11? Me chupo los
  dedos entonces…*** (26-11-2026, lo pidió el cliente), en vez de *Bienestar y
  eventos corporativos*. **PR #373, mergeado el 26-11-2026**; `verificar.sh` dio
  15 de 15 y `brasasdelopirque.cl/promociones.html` ya lo trae.
- **La línea de cada reserva dice de dónde viene** (26-11-2026, lo pidió el
  cliente con una foto de la página del día): *🛒 Shopify · N°*, *✍ A mano ·
  MANUAL-…* o *🤝 Cotización N° … · empresa · vendió … · socio …*. **PR #374,
  mergeado el 26-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15
  de 15 después. Ver `panel/CLAUDE.md`, "La línea de cada reserva dice
  de dónde viene".
- ***✕ Se cayó…* al final de la fila** (26-11-2026, lo pidió el cliente): en la
  fila de cada cotización y en la Agenda, después del N° y a la derecha; las
  filas sin él dejan su lugar, así los montos quedan en columna. Ver
  `panel/CLAUDE.md`.
- **PR #375, mergeado el 26-11-2026** con el *"luego mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Trajo *Se cayó* al final, cada dato
  abre la cotización en su paso, *se cae sola* al día siguiente del evento,
  las filas de Cotizaciones y Clientes en columnas y la regla nueva *el mismo
  dato va en la misma columna* con `revisarColumnas()` (abajo).
- **Cada dato abre la cotización en su paso** (26-11-2026, lo pidió el
  cliente: *"el botón sin confirmar el envío debería terminar en paso 4
  envío, no en productos… preguntarme al tiro"*): ✉ abre el Envío con la
  pregunta, también para la gerencia (*¿Ya se le mandó…?*); en una fila, la
  fecha abre en Evento, el total en Productos y el estado, el 📞 o *falta
  cobrar* en Envío; y los pendientes, la bandeja, la página del día y el aviso
  al entrar abren en el paso de lo apretado (`lib/pasos.ts`). En el mismo PR
  que *Se cayó* al final. Ver `panel/CLAUDE.md`, "Cada dato abre la cotización
  en su paso".
- **Se cae sola al día siguiente del evento** (26-11-2026, lo preguntó el
  cliente y dijo *"sí, hazlo así"*): una cotización en carrera con día exacto,
  sin ganar, se ve perdida con *se cayó: pasó el evento*; no se escribe nada y
  vuelve sola si se le cambia el día (`pasoElEvento()`). **Y las filas de
  cotizaciones van en columnas** (lo pidió el cliente: las pastillas 📞 y ✉,
  centradas en una sola columna, como *Se cayó* a la derecha), **también en
  Clientes** (✉ *sin confirmar el envío* en la columna central). En el mismo PR
  #375, con la regla nueva *el mismo dato va en la misma columna* y su prueba,
  `revisarColumnas()`. Ver `panel/CLAUDE.md`.
- **Cotizaciones: la barra en orden y *👤 Por vendedor…* en el calendario**
  (26-11-2026, lo pidió el cliente): *← Volver* a la izquierda, *+ Cotizar* a
  su lado y *📋 Lista* a la derecha, con el mismo diseño; un solo filtro por
  vendedor para el calendario, *Sin fecha* y la Lista; las cotizaciones de la
  ficha de un cliente en columnas; y la regla de coherencia suma *la misma
  estructura en las pantallas parecidas*. En el mismo PR #376 (el cliente dijo
  *"mergea"* y *"dale con eso y mergea"*): **la Agenda con cada cotización en
  una sola sección** —*📞 Contactar* o *✉ Por mandar*, que reemplaza a *✍ Por
  redactar*—; **las tarjetas de la Lista en tres grupos** (*En curso*, *Por
  hacer*, *Resultado*); y **el buscador de *👤 Por vendedor…* y *🤝 Por
  socio…* flotando bajo el botón**, sin empujar la página, la misma pieza en
  todas partes (`FiltroConBuscador`). **PR #376, mergeado el 26-11-2026** con
  el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver
  `panel/CLAUDE.md`.
- **Los números caben en su marco, el `?` en la esquina y más chico**
  (26-11-2026, lo pidió el cliente con una foto: *Por cobrar* se salía de su
  tarjeta): el número de cada tarjeta toma el tamaño que cabe, la Recepción
  apila número y palabra en el celular, el `?` de ayuda es un 15% más chico y
  va arriba a la derecha de su tarjeta, y *Volver*, *Sin fecha* y *Lista* llevan
  el marco de la vista (también *Volver* y *Reservas · Equipo* de Estadísticas). Prueba nueva, `revisarDesborde()`, con los números en su
  peor caso. **PR #377, mergeado el 26-11-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`.
- ***💰 Tu comisión* en la tarjeta *Ganado*** (26-11-2026, PR #378, mergeado
  con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después). **Pasó a
  una sección propia el mismo día** (abajo).
- ***💰 Tu comisión*: posible y garantizada** (26-11-2026, lo pidió el cliente:
  *"una sección más separada… la posible ganancia por ganadas y aparte la
  comisión garantizada"*, y *"sirve también para pestaña vendedores y mi
  resumen en el link personal"*): la misma sección en Cotizaciones → *Lista*,
  *Vendedores* y el link personal. Posible: ganadas sin pagar; garantizada:
  pagadas y revisadas por pagos. **PR #379, mergeado el 26-11-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver
  `panel/CLAUDE.md`.
- **Clientes: *1 cotización* en su columna** (26-11-2026, lo pidió el cliente
  con una foto: *"ordena el 1 cotización también en una columna"*): en el
  computador, la pastilla va en su propia columna después del contacto, en la
  misma vertical en todas las tarjetas; en el celular no cambia. Lo mide
  `revisarColumnas()`. **PR #381, mergeado el 26-11-2026** con el *"mergea"*
  del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`,
  "Las filas de cotizaciones, en columnas".
- **El calendario de Cotizaciones: lo cotizado a la misma altura**
  (26-11-2026, lo pidió el cliente con una foto): en una semana con algún día
  con cupo, los días sin cupo dejan ese lugar vacío, así las pastillas quedan
  parejas encima de *+ Cotizar este día*. Lo mide `revisarTarjetasParejas()`.
  **PR #382, mergeado el 26-11-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`.
- **El calendario de Reservas: lo cotizado, pegado al pie** (26-11-2026, lo
  pidió el cliente: *"dale, hazlo también, si no me gusta, lo devolvemos"*): la
  pastilla de lo cotizado va al final de cada tarjeta, encima de *Reservas ·
  Editar · Equipo*, a la misma altura en toda la fila. **PR #383, mergeado el
  26-11-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. Si no le gusta, se revierte. Ver `panel/CLAUDE.md`,
  "Los calendarios: lo cotizado, siempre a la misma altura".
- **Las tareas internas** (26-11-2026, lo pidió el cliente: primera parte de
  un panel de gerencia): pantalla *Tareas* para todas las cuentas, *📋 Nueva
  tarea* a una persona o a un rol entero, ✓ Hecha / ❓ Preguntar, y *📋 Tienes N
  tareas* en la portada. Permiso nuevo `tareas` y pestaña nueva `Tareas` (se
  crea sola en cada planilla). **PR #384, mergeado el 26-11-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. **Lo que sigue del mismo proyecto**: los
  comentarios de 💬 dentro del panel (verlos, contestarlos, pasarlos a tarea) y
  `/gerencia` con Ventas, Reservas y ocupación, Plata y Tareas y comentarios.
  Ver `panel/CLAUDE.md`, "Las tareas internas".
- **Los comentarios de 💬, dentro del panel** (26-11-2026, el cliente:
  *"hagámoslo"*): pasaron de *Gran Testeo* a la pestaña `Comentarios` de la
  planilla del panel; se ven y contestan en *Tareas → 💬 Comentarios*, se pasan
  a tarea, y la portada avisa. Los viejos se traen una vez desde Mantención;
  después se puede borrar `COMENTARIOS_SHEET_ID`. En el mismo PR, **la
  anfitriona sin tareas** (el cliente: *"la anfitriona no"*). En preview hasta
  el *"mergea"*. **PR #385, mergeado el 26-11-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. **Falta que el cliente apriete
  *💬 Traer los comentarios de Gran Testeo*** en producción. Y **la pantalla se
  llama *Mi panel*** (el cliente: *"debería llamarse mi panel, no tareas"*), en
  un PR aparte (#386), junto con **Configuración en secciones plegables** y **los
  comentarios de todos, solo para el administrador** (la gerencia ve las tareas), y **📌 A mí** para mandarse una tarea a uno mismo. **Una tarea a varios a la vez** (27-11-2026, lo pidió el cliente: *"debo poder elegir dos roles a la vez"*, eligió una sola tarea y *"sí mezclar personas y rol"*): personas y roles juntos, la cierra el primero (PR #387, mergeado el 27-11-2026). Después, **✎ Editar** para quien la mandó, una sola fecha a la vista (*📅 Unir a un día…* escondido), los links que se aprietan y *Para* más corto; en un PR, en preview hasta el *"mergea"*. Ver `panel/CLAUDE.md`, "Los comentarios del equipo, dentro del
  panel". Lo que sigue: `/gerencia` con los números.
- **El botón *Calendario* del menú se llama *Reservas*** (28-11-2026, lo pidió
  el cliente); solo el botón del menú y la ayuda, los *← Volver al calendario*
  siguen igual. En un PR, en preview hasta el *"mergea"*.
- **La liquidación y *✓ Resuelta*** (28-11-2026): un tercer documento para
  quien vende con contrato (*📄 Liquidación*: lo que gana va imponible en su
  liquidación de sueldo, sin boleta; el panel no calcula los descuentos
  legales), pedido por Felipe para Cristóbal; y quien manda una tarea la puede
  dar por resuelta. En un PR, en preview hasta el *"mergea"*. Ver
  `panel/CLAUDE.md`, "La liquidación" y "Las tareas: quien la mandó…".
- **El sueldo de un contratado y *¿Desde cuándo?*** (28-11-2026, lo pidió el
  cliente por Felipe López): *Sueldo mensual* en la ficha del contratado, que
  entra en el Informe a fin de mes, se paga como un sueldo y cuenta en
  Estadísticas; y al cambiar la modalidad, la ventana *¿Desde cuándo?* pasa los
  turnos desde ese día (sin tocar los ya pagados). Columna nueva al final de
  `Trabajadores`: `Sueldo de contrato`. En un PR, en preview hasta el
  *"mergea"*. Ver `panel/CLAUDE.md`, "El sueldo de un contratado".
- **La Recepción anota reservas de hoy, *A la carta* y la mesa; el Informe
  abre en el mes; el ojo de la contraseña** (28-11-2026, lo pidió el cliente):
  *+ Agregar reserva* en la Recepción (la anfitriona, solo hoy); *A la carta*
  sin precio en el formulario, que suma gente y no va a la cocina; la *Mesa*
  en el formulario y en la mesa de la reserva (columna nueva `Mesa` en
  `Reservas`). En el mismo PR que el sueldo de contrato. Ver `panel/CLAUDE.md`.
- **PR #392, mergeado el 28-11-2026**: el Informe por nombre dentro de cada
  grupo y la mesa en su propia columna en la página del día (en la Recepción,
  al lado del nombre). **Después, en un PR**: *¿Las mandaste?* solo en
  Cotizaciones, los días con una cotización mandada en Reservas, Turnos y
  Extras, ***🤝 Canje*** (pagada sin monto, le llega a pagos) y ***🐎 Ven el
  show ecuestre*** para quien come a la carta (cuántos y a cuánto, columna
  nueva `Show a la carta`). **El precio del show por persona lo pone el
  cliente** en el *Precio en el local* del producto Show; sin eso, se escribe
  en cada reserva. Ver `panel/CLAUDE.md`, "El canje, el show…".
- **28 y 29-11-2026**: PR #393 (canje, show a la carta, días cotizados en los
  calendarios) y #394 (el precio de cada menú, editable en la reserva),
  mergeados con el *"mergea"* del cliente. **Después, en un PR: la anfitriona
  ve el calendario** y, de hoy en adelante, anota reservas y asigna la mesa
  (permiso `ver`; el costo del equipo y la propina no le salen). En el mismo
  PR (#395): **la anfitriona edita las reservas anotadas a mano de hoy en
  adelante, y el encargado de turno edita cualquiera**, también la que anotó
  otro. Y **el precio escrito de cada menú se guarda** (columna nueva
  `Precios anotados` en `Reservas`): la caja de Fudo lo cobra, al editar se
  ve y el monto lo sigue, y *Agregar a la mesa* tiene su ✎ (lo marcó el
  cliente: *"se le quedó en 49, aunque puso 44"*). **Después, en un PR: la
  anfitriona anota reservas también en un día pasado** (si no está cerrado).
  Ver `panel/CLAUDE.md`, "La anfitriona ve el calendario".
- **El ✎ del precio, una sola pieza** (29-11-2026, lo pidió el cliente: *"ordena
  bien el código y el flujo para que quede estable"*): `PrecioMenu` abre con
  el precio del sistema, ✓ lo deja, ✕ no cambia y ↺ vuelve al del sistema; un
  número bajo 1.000 se lee en miles. En el formulario, *Agregar a la mesa* y la
  llegada con gente de más. **PR #396, mergeado el 29-11-2026.** Las dos
  decisiones que quedaban —el precio anotado en una reserva de Shopify por
  pagar, y que *Agregar a la mesa* no se use para cambiar el precio de un
  grupo— se tomaron y están en el PR #397 (abajo). Ver `panel/CLAUDE.md`, "El
  precio de cada menú, editable en la reserva".
- **PR #396, mergeado el 29-11-2026** (el ✎ del precio); `verificar.sh` dio 15
  de 15 después. **Después, en un PR: la llegada reemplaza, no suma**
  (29-11-2026, el cliente dijo *"sí, a los tres puntos"*): en la Recepción se
  deja lo que de verdad llegó, partiendo de lo reservado (`llegadaDe()`); el
  mismo grupo con otro menú queda como menú real, los de más como agregados y
  los de menos avisan al jefe. *Agregar a la mesa* dice en cuánto queda y
  pregunta si es el mismo grupo. El precio anotado vale en Shopify por pagar
  (pagada no se toca), Fudo da un solo total y el monto sigue al precio.
  **Las dos decisiones de arriba quedaron tomadas.** Ver `panel/CLAUDE.md`,
  "¿Quiénes llegaron y qué comen?".
- **PR #397, mergeado el 29-11-2026** (la llegada reemplaza, no suma);
  `verificar.sh` dio 15 de 15 después. **Después, en un PR: ✎ Editar también en
  una reserva de Shopify, para la anfitriona** (30-11-2026, lo pidió el
  cliente): su ventana lleva lo comprado con candado, el nombre, el teléfono,
  el día, la mesa, la nota y *¿Quiénes vienen?*, y el botón está también en la
  Recepción; el
  servidor rechaza cualquier cambio a lo que vino de la tienda, y si vienen
  menos queda una nota para decidir la devolución (sin aprobación de pagos).
  **La anfitriona ve el teléfono completo de las reservas de hoy en adelante**
  (`desdeHoy`, como el encargado de turno; lo pidió el cliente). **PR #398,
  mergeado el 30-11-2026** con el *"mergea"* del cliente. Ver
  `panel/CLAUDE.md`, "✎ Editar, también en una reserva de Shopify".
- **Guardar sin pisar lo de otro** (30-11-2026, el cliente preguntó si
  convenía pasar a Supabase; se le propuso que todavía no y dijo *"dale"* a los
  dos arreglos baratos): las cinco listas que la pantalla guarda enteras
  (*Productos*, *Promociones*, *Otras empresas*, *Cuentas*, *Puestos*) llevan
  una **huella**: si otro las cambió mientras estaban abiertas, no se guarda
  encima, se avisa y se carga lo nuevo. Lo que se guarda de a uno (la ficha de
  un trabajador o un colaborador, cerrar un aviso, la clave, una cuenta o una
  empresa nueva) escribe **solo su fila o su celda**. Y el número de un cliente
  o un socio nuevo **no choca**: si dos sacan el mismo, cede el de abajo.
  Ningún permiso ni columna. **Pedir más cupo de lecturas en Google Cloud es un
  paso del cliente** (pendiente 16). **PR #400, mergeado el 30-11-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver
  `panel/CLAUDE.md`, "Guardar sin pisar lo de otro".
- **El ojo de la contraseña también en *Cuentas → Contraseña de …*** (PR #401,
  mergeado el 30-11-2026). **Y la etiqueta de Google Tag Manager de la agencia
  de marketing** (`GTM-5NTVSRGW`), tal como la mandaron, en las 27 páginas del
  sitio menos `contacto.html`; en un PR, hasta el *"mergea"*. Ver `CLAUDE.md`,
  "La etiqueta de Google Tag Manager".
- ***Sin IVA* en una cotización** (30-11-2026, lo pidió el cliente): un botón
  en el paso 3 que deja cada precio tal como está escrito, sin sumar ni
  desglosar el IVA; lo marca cualquiera que cotiza. Columna nueva al final de
  `Presupuestos`: `Sin IVA`. En un PR, en preview hasta el *"mergea"*. Ver
  `panel/CLAUDE.md`, "*Sin IVA* en una cotización".
- **La firma al pie de la cotización** (30-11-2026, lo pidió el cliente): el
  nombre de quien cotizó, su cargo (campo libre en *Cuentas*), la empresa con su
  bajada, la cuenta para transferir y el contacto. Columnas nuevas `Cargo` y
  `Correo` en `Usuarios`; *Bajada en la firma* y *Sitio web* en Configuración.
  **El cliente tiene que llenar** los datos para transferir, la bajada, el sitio
  y el cargo de cada cuenta. Ver `panel/CLAUDE.md`, "La firma al pie de la
  cotización".
- **La firma y el vendedor, PR #404, mergeado el 30-11-2026** con el
  *"mergea cuando pasa la prueba"* del cliente; `verificar.sh` dio 15 de 15
  después. **Después, en un PR: *Empresa* en una reserva a mano** (columna nueva
  `Empresa` en `Reservas`). Ver `panel/CLAUDE.md`.
  En el mismo PR (#405), **quien reserva queda en Clientes**, a mano a nombre de
  quien anotó y de Shopify sin vendedor (`fichaDeReserva()`).
- **PR #405, mergeado el 01-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. **Después, en un PR: *💬 Enviar por
  WhatsApp* el link personal** de un trabajador o un colaborador (`EnviarLink`).
- **La firma de cada vendedor, y los datos una sola vez en la cotización**
  (01-12-2026, lo pidió el cliente): en la hoja del cliente, el contacto, la
  dirección y los datos bancarios van solo en la firma, con el cargo, el
  teléfono y el correo de quien cotizó (se fueron el correo general y el
  WhatsApp de ventas). Se escriben en *Vendedores* o en la pantalla nueva
  *Firmas* (permiso nuevo `firmas`: operaciones, pagos, gerencia y
  administrador); columna nueva `Teléfono` en `Usuarios`. Configuración → *La
  empresa* en tres grupos, con *Datos bancarios* campo por campo, y quién
  participa en la rotación a la vista. **El cliente tiene que llenar** los
  datos bancarios en sus campos nuevos y el teléfono y correo de cada vendedor.
  **PR #407, mergeado el 01-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La firma de
  cada vendedor".
- **Quién gestiona, en todas partes, y las cotizaciones del día desde el
  calendario** (01-12-2026, lo pidió el cliente; regla nueva): la pastilla *N
  cotizaciones* del calendario de Reservas se aprieta y abre las cotizaciones
  de ese día, con su vendedor (👤) y sus productos, para todos los que ven el
  calendario; y el 👤 va en cada lugar que muestra una cotización o una
  reserva. Más tres retoques: *Agregar reserva* de 44px, *← Calendario* con el
  marco de la vista y *🗒 Notas* más marcado. El cargo público se quedó en
  *Vendedores* y *Firmas* (el PR #409, que lo devolvía a *Cuentas*, se cerró
  sin mergear: *"déjalo de la firma como estuvo"*). **PR #410, mergeado el
  01-12-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después. Ver `panel/CLAUDE.md`, "Quién gestiona, en todas partes".
- **La línea de cada reserva, en columnas** (01-12-2026, lo marcó el cliente
  con una foto: *"¿aquí estás usando la regla de columnas? aún no se ve bien
  distribuido"*, y *"llévalo también a la recepción"*): en la página del día,
  en el computador, la empresa sigue bajo el nombre y 👤 quién la gestiona y
  las marcas van cada una en su columna; en la Recepción, 👤 y *≠ Acordado* en un renglón con la marca
  en columna fija. El celular no cambia. Ningún permiso, columna ni lectura.
  **PR #411, mergeado el 01-12-2026**; la empresa de vuelta bajo el nombre, en el PR
  siguiente. Ver `panel/CLAUDE.md`, "La línea de cada reserva, en columnas".
- **PR #412, mergeado el 01-12-2026** (la empresa de vuelta bajo el nombre en
  la línea de la reserva); `verificar.sh` dio 15 de 15 después.
- **Qué cambios de plata se confirman, y quién** (01-12-2026, lo decidió el
  cliente): la cuenta bancaria y el pago por jornada de un trabajador o un
  extra **ya no se confirman** (basta la bitácora); la tarifa (hora extra,
  jornada de preparación, sueldo de contrato, modalidad, monto habitual) la
  confirma **operaciones hacia arriba**; el trato de un socio lo siguen
  confirmando pagos o la gerencia, y el vendedor lee que lo confirme con la
  gerencia. **PR #413, mergeado el 01-12-2026** con el *"mergea cuando pasen
  las pruebas"* del cliente; `verificar.sh` dio 15 de 15 después. La lista de
  lo que cuenta como tarifa la confirmó el cliente (*"la tarifa está bien
  así"*). Ver `panel/CLAUDE.md`, "Qué cambios de plata se confirman, y quién".
- **El Informe: *📋 Total* se copia y la fila va en otro orden** (01-12-2026,
  lo pidió el cliente): aviso · Datos bancarios · Sueldo · Propina · Total,
  también en extras y vendedores. Mergeado en el mismo PR #413. Ver
  `panel/CLAUDE.md`, "El Informe: el total se copia".
- **El traspaso se mergea altiro** (01-12-2026, lo pidió el cliente: *"¿y el
  traspaso por qué no lo mergeas siempre altiro?"*): un PR que toca solo
  `TRASPASO.md` para dejar el estado al día se mergea sin preguntar. Y la línea
  de cada cambio se escribe en su propio PR como va a quedar (*PR #N*), sin
  *en preview*, para que no quede vieja al mergear. Ver `CLAUDE.md`, "Git".
- **Regla nueva: las dudas se preguntan con alternativas** (01-12-2026): en
  selección múltiple, con la recomendada primero. Está en `CLAUDE.md`,
  `cultura/` y el skill `ritual-de-trabajo`.
- **🔔 Pendientes, los casilleros de pagos y *Mi panel* primero**
  (01-12-2026, lo pidió el cliente; PR #415): un botón plegable *🔔 Pendientes
  N* en Reservas y en Cotizaciones, en vez de avisos sueltos y pop-ups (el
  pop-up queda solo para las cotizaciones nuevas del sitio); el encargado de
  pagos —solo ese rol— ve casilleros con a quién falta pagarle (trabajadores,
  extras, vendedores: lo trabajado hasta el domingo de la semana pasada),
  edición de datos, pagos por revisar y por aprobar; y *Mi panel* va primero
  en el menú y es donde se cae al entrar. **Segunda etapa, PR #417**: los
  dos accesos de *Mi panel* llevan su número, el mismo del botón de cada
  pantalla (`lib/pendientesDePantalla.ts`, `GET /api/pendientes`: una sola
  lectura de Google). Ver `panel/CLAUDE.md`, "🔔 Pendientes, los casilleros de
  pagos…".
- **Fudo, conectado por su API** (01-12-2026; **PR #416, mergeado el
  01-12-2026** con el *"en pruebas funciona, mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después): la venta de cada mesa junto a su reserva (total, pagos por
  medio y propina) y **la propina del día en dos partes**, de Fudo —se llena
  sola— y aparte, con su nota (pestaña nueva `Propinas`). **Probado contra el
  Fudo de verdad en la versión de prueba**: la llave está asociada al rol
  *Integraciones* de Fudo, al que el cliente le marcó solo permisos de ver; no
  puede escribir. **Cargar los menús en la mesa va apagado** (`FUDO_CARGA`),
  hasta probarlo con una mesa de prueba y dar en Fudo *Crear adiciones*. Las
  credenciales están en Production y en Preview. **El día en Fudo, PR #419,
  mergeado el 01-12-2026** (*"mergea cuando pasen las pruebas"*; `verificar.sh`
  dio 15 de 15 después):
  un bloque en la página del día con lo vendido y cobrado en Fudo y lo que no
  calza con las reservas, para el encargado de turno hacia arriba; **el día no
  se cierra** con una mesa abierta en Fudo o una reserva que llegó sin venta
  (si Fudo no contesta, no frena). Ver `panel/CLAUDE.md`, "Fudo,
  conectado por su API", "La propina del día, de Fudo y aparte" y "El día en
  Fudo, contra las reservas".
- **Una reserva puede tener varias mesas** (01-12-2026, lo pidió el cliente
  para los eventos grandes; PR #421): las mesas se eligen con teclas, las de
  Fudo por salón; una ya tomada ese día sale marcada con su nombre y se puede
  compartir. La venta de la reserva es la suma de sus mesas, y para cerrar el
  día cada mesa anotada tiene que tener su venta. Misma columna `Mesa`,
  separadas por coma. **La anfitriona elige las mesas igual; usar el total de
  Fudo como valor final y cargar la reserva en Fudo es de la encargada de turno
  hacia arriba** (PR #422). Ver `panel/CLAUDE.md`, "Una reserva puede tener
  varias mesas".
- **El botón *⇄ Ir a Asados y Corderos* se ve en producción** (01-12-2026, lo
  preguntó el cliente): porque `AYC_GOOGLE_SHEET_ID` está en Production y la
  cuenta tiene rol allá. Dijo *"déjalo como es"*.
- **Cada pago por revisar dice cuánto se pagó** (01-12-2026, lo pidió el
  cliente con una foto de *Pagos por revisar*): el monto; sin monto, el total de
  la mesa; si no está, *sin monto anotado*. Y el casillero *Pagos por revisar*
  suma lo pagado. **PR #423, mergeado el 01-12-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "Cada
  pago por revisar dice cuánto se pagó".
- **La mesa, a un toque** (01-12-2026, lo pidió el cliente: la anfitriona
  *"lo usará bastante y al inicio de recibir los clientes"*): *🍽 Elegir mesa*
  en cada tarjeta de la Recepción y en la línea de la página del día, sin abrir
  la reserva, y lo primero al apretar *Llegó* (se guarda con la llegada).
  También antes de la apertura. **PR #425, mergeado el 01-12-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La mesa, a un toque". Y en el
  celular, quién gestiona la reserva ya no se parte letra a letra en la
  Recepción (**PR #426, mergeado el 01-12-2026**; `verificar.sh` dio 15 de 15
  después).
- **Las tareas no llegan al instante** (01-12-2026, lo preguntó el cliente): se
  ven al abrir o recargar una pantalla. El cliente va a confirmar primero que le
  llegan, y **al final quiere avisos al celular** (pendiente 18).
- **La libreta del equipo, etapa 1** (02-12-2026, lo pidió el cliente: *Mi
  panel* era *"arcaico… pide muchas veces doble confirmación"*; quiere una
  intranet de trabajo, un bloc de notas entre todos): la tarea se marca hecha
  con su casilla, de un toque, con *↺ Deshacer*; cada tarea es un hilo con
  *Responder…* a la vista (se fueron *Preguntar* y *Contestar*); y se escribe
  arriba, sin ventana. Regla nueva dentro de autoguardado: un toque con
  *Deshacer* en vez de doble confirmación. **Decidido para las etapas que
  siguen**: (2) avisos con *👍 Visto*, notas para mí y los comentarios de 💬 en
  la misma lista; (3) refresco solo y el link personal de trabajadores y
  colaboradores (leen, marcan y responden; no mandan). PR #428, **mergeado el 02-12-2026** con el *"mergea"*
  del cliente; `verificar.sh` dio 15 de 15 después. **Dos reglas
  nuevas el mismo día**: *apenas hay un link de prueba, se manda* y *se juega
  como un videojuego, y cada sección tiene su color* (banda rellena `BandaGrupo`; por ahora
  solo en Mi panel, las demás pantallas quedan por pasar). Ver
  `panel/CLAUDE.md`, "La libreta del equipo, etapa 1".
- **El color por sección lo mide una prueba** (02-12-2026): `revisarColores()`
  dentro de `npm run ventanas`, con lo viejo anotado en `SIN_COLOR`. **Quedan
  las pantallas por tandas, cada una en su PR** (lo eligió el cliente): Reservas
  y día · Cotizaciones y Clientes · Equipo, Turnos, Extras e Informe ·
  Productos, Configuración, Cuentas y Caja. La prueba solo ve secciones hechas
  con `marcoGrupo()`: al pasar cada pantalla, sus bloques se llevan a esa pieza.
- **Colores, tanda 1: Reservas y la página del día** (02-12-2026, el cliente:
  *"dale con la tanda 1"*): cada bloque del día con su color y su banda al
  costado, y el mes del calendario en una banda dorada. En el mismo PR #428
  (la sesión solo puede subir a su rama). **Quedan** las tandas 2 a 4 y rehacer
  las fotos de la ayuda del día y del calendario. Ver `panel/CLAUDE.md`, "Cada
  sección, su color: tanda 1".
- **Colores, tanda 2: Cotizaciones y Clientes** (02-12-2026, *"dale con la
  tanda 2"*): la Agenda, *Nuevas del sitio*, los grupos de tarjetas de la Lista
  (llega solo a Vendedores) y las secciones de Clientes. En el mismo PR #428.
  **Quedan** las tandas 3 (Equipo, Turnos, Extras e Informe) y 4 (Productos,
  Configuración, Cuentas y Caja), y rehacer las fotos de la ayuda.
- **Colores, tandas 3 y 4** (02-12-2026, *"hazlo por todas las tandas"*): las
  secciones del Informe, Equipo, Extras, Configuración y Caja con su color y
  su banda; `SIN_COLOR` quedó vacío. En el mismo PR #428. **Queda antes del
  *mergea***: rehacer las fotos de la ayuda. **Sin pasar** (no se pidieron):
  las ventanas, la Recepción, Estadísticas, la Bitácora y los links
  personales. Ver `panel/CLAUDE.md`, "Cada sección, su color: tandas 3 y 4".
- **Colores en las ventanas, la Recepción, Estadísticas y los links
  personales** (02-12-2026, lo pidió el cliente; la Bitácora no): en una
  ventana el título va en una ficha rellena (`fichaTitulo`), para no sumar
  alto. PR #429. Ver `panel/CLAUDE.md`.
- **La libreta del equipo, etapa 2** (02-12-2026, *"dale con la etapa 2"*):
  ☐ tareas, 📣 avisos con *👍 Visto* (a *Todos*, a una persona o a un rol) y
  📝 notas para mí; la pantalla en pestañas, y los comentarios de 💬 dentro de
  ellas. Dos columnas nuevas al final de `Tareas`: `Tipo` y `Visto por`.
  PR #429, **mergeado el 02-12-2026** con el *"mergea"* del cliente (con los
  colores de las ventanas); `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La libreta del equipo,
  etapa 2".
- **La libreta del equipo, etapa 3** (02-12-2026, *"vaya con etapa 3"*): se
  refresca sola (al volver a la pestaña y cada dos minutos), y a un trabajador
  o un colaborador sin cuenta se le manda con *🧑‍🍳 Del equipo…*; lo ve en su
  link personal (*📋 Tu libreta*), marca hecho o visto y responde, sin
  JavaScript (`POST /mi/<token>/libreta`). Ninguna columna ni permiso.
  PR #430, **mergeado el 02-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La libreta del
  equipo, etapa 3".
- **Colores en el paso Productos de cotizar** (02-12-2026, lo marcó el cliente
  con una foto): sus cuatro grupos, cada uno en su color, con las fichas de
  los títulos iguales y en columna (su corrección). Mergeado en el PR #430. **Falta de las ventanas**, para el próximo chat: el paso 1 de cotizar,
  las ventanas chicas de cotizaciones, las fichas de las listas y la reserva
  abierta en la Recepción (la lista está en `panel/CLAUDE.md`).
- **Cada sección, su color: la ventana de cotizar, pasos 1, 2 y 4** (02-12-2026):
  *Clientes* celeste y *Cliente nuevo* dorado; en el paso 2, *Cuándo y
  cuántos* dorado y *El evento* celeste; y *Documento* celeste (lo eligió el
  cliente). Las fichas de `Seccion` (pasos 2, 4 y 5) van del mismo ancho, por
  la regla nueva *los títulos de secciones hermanas pesan lo mismo*. El paso 3
  es el del PR #430. Ninguna ventana crece. Faltan las ventanas chicas de
  cotizaciones, las fichas de las listas y la Recepción por dentro. PR #432.
  Ver `panel/CLAUDE.md`, "Cada sección, su color: la ventana de cotizar".
- **Turnos y Extras, parejos** (02-12-2026, lo pidió el cliente con una foto;
  eligió *pastillas parejas + banda*): en cada celda las reservas, el equipo con
  su costo, lo que falta y lo cotizado son pastillas del mismo tamaño, cada una
  en su renglón fijo en toda la semana; el mes, en una banda morada (Turnos) o
  añil (Extras). Las páginas quedan igual de largas o más cortas. PR #432. Ver
  `panel/CLAUDE.md`, "Turnos y Extras: los datos de la celda, parejos".
- **Cada sección, su color: las ventanas chicas de cotizaciones** (02-12-2026,
  *"sí, sigue con las ventanas chicas"*): Notas, Pedir condiciones, Se cayó,
  Aplicar promoción, Cambiar vendedor, Cancelar evento, Corregir ganada, Editar
  cliente y Datos de facturación, cada sección con su marco y su ficha de color;
  ninguna crece, tampoco en el celular. Quedan las fichas de las listas y la
  Recepción por dentro. PR #437, mergeado el 02-12-2026 con el *"mergea"*
  del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`.
- **Cada sección, su color: las fichas de las listas** (02-12-2026, *"mergea y
  sigue con las fichas de las listas"*): trabajador, colaborador, cliente,
  producto, vendedor y promoción, con `FichaTitulo` y `marcoDentro`; ninguna
  crece. Ver `panel/CLAUDE.md`.
- **Cada sección, su color: la reserva abierta** (02-12-2026, *"sigue con la
  recepción"*): *En Fudo* café, *Los pagos* verde y *La mesa* celeste, del mismo
  ancho, en la Recepción y en la página del día; *La venta en Fudo* café. Con
  esto quedan pasadas las cuatro tareas de colores. En el mismo PR #439.
- **Cotizar: la gente la definen los menús y el paso 2 pide el horario**
  (02-12-2026, lo pidió el cliente: *"la cantidad de personas se define dentro
  de productos… En paso 2… la hora de inicio del evento y… la hora de
  cierre"*): el paso 2 trae *Desde / Hasta* (parte en el horario de
  Configuración; en el contrato se lee); la gente es la suma de los menús, cada
  menú se mueve solo, y el servidor guarda esa suma como `Invitados`. Un
  candidato queda sin cantidad hasta tener menús. En el paso 3, el aviso de
  cupo y el de los extras por persona para más gente; aplicar una promoción sin
  menús pregunta para cuántos. **Y el estado de cada cotización va en su
  columna** (lo marcó el cliente con una foto), en las filas de Cotizaciones y
  en la Agenda; y en el paso Envío de una cotización mandada, *👁 Ver la
  cotización* a la vista y *📤 Mandar de nuevo* (las dos, pedidas con fotos).
  Ninguna columna, permiso ni lectura. **PR #433, mergeado el 02-12-2026**
  con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver
  `panel/CLAUDE.md`, "La gente la definen los menús…" y "El estado de una
  cotización, en su columna".
- **Combate de Parrillas: promociones por precio y productos *Solo en
  promociones*** (02-12-2026, lo pidió el cliente con la presentación del curso
  de parrilla de Asados & Corderos): en *Productos*, la casilla *Solo en
  promociones* (no sale al cotizar ni al reservar; entra con su promoción); en
  la ficha de una promoción, la condición *Por descuento · Por precio*, con
  tramos de precio por persona de lunes a viernes y de sábado y domingo (sin
  día, el de fin de semana); en la cotización, *Usar $X* si el grupo cambia de
  tramo; y en `promociones.html`, el bloque del Combate con el curso, los datos
  de verdad (desde $80.000 + IVA, desde 10), *Precio por grupo* en una tabla y
  la foto de los dos parrilleros. Dos columnas nuevas al final: `Menús → Solo
  en promociones` y `Promociones → Precios por tramo`. **El producto y la
  promoción los crea el cliente en el panel de producción** (los textos y los
  tramos se le mandaron). PR #435. Ver `panel/CLAUDE.md`, "Promociones por
  precio", y `CLAUDE.md`, "Seis promociones…".
- **Pagos en etapas, con su comprobante** (02-12-2026, lo pidió el cliente: un
  cliente paga en varias transferencias, cada una con su comprobante, y al final
  el resto). Una sola pieza, `PagosEnEtapas`, en la cotización (paso Envío) y en
  la reserva anotada a mano (*💵 Los pagos*, en la página del día): cada pago con
  su fecha, cómo pagó y su comprobante en el mismo paso; nombrados solos (*1º
  anticipo*, *2º anticipo*… *Pago final*); sin comprobante queda marcado *falta
  comprobante*; un pago de más se anota y se avisa. Una reserva a mano saca su
  estado de sumar sus pagos. Columna nueva al final de `Cobros`: `ID Reserva`.
  **PR #436, mergeado el 02-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. El cliente trajo los datos de
  producción a la planilla de pruebas (el Combate de Parrillas no estaba ahí).
  Ver `panel/CLAUDE.md`, "Los pagos en etapas".
- **Borrar una alternativa de una cotización** (02-12-2026, lo pidió el
  cliente: *"uno prepara dos o tres alternativas pero al final el cliente decide
  antes"*; eligió borrarla de verdad): *🗑 Borrar la B*, pegado a la pestaña de
  la alternativa abierta. Pregunta antes; sus pagos pasan a la que queda y su
  link sigue abriendo (columna nueva al final de `Presupuestos`: `Otros
  links`). El *Borrar* del pie queda solo para una cotización sin
  alternativas. PR #440. Ver `panel/CLAUDE.md`, "Borrar una alternativa de una
  cotización".
- ***💰 Mis ventas* en *Mi panel*, y los pendientes arriba** (03-12-2026, lo
  pidió el cliente: *"a los vendedores se debería mostrar todo lo del link
  personal también en su botón mi panel"*, y *"intercambiar pendientes y
  mensaje/tarea"*): una pestaña nueva con lo mismo del link personal del
  vendedor —la misma pieza, `VistaSocio`—, leída de su ficha de *Vendedores*;
  lo pagado, solo lo de comisión (también en el link). Y *🔔 Pendientes* va
  arriba de la caja *Escribir*. Sobre la vendedora con *Liquidación* que veía
  *Tu boleta* en su link: el código lee bien (comprobado en el panel de
  ejemplo); queda por mirar si tiene dos filas en `Vendedores`. PR #441. Ver
  `panel/CLAUDE.md`, "*💰 Mis ventas* en *Mi panel*".
- **El paso ④ del cotizador de promociones, con los campos uno debajo del
  otro en el computador** (03-12-2026, lo marcó el cliente con una foto: los
  campos medían 118px y el nombre se cortaba; ahora 244px en su notebook, y el
  cotizador mide lo mismo). PR #441. Ver `CLAUDE.md`, "El cotizador de
  promociones".
- **La foto de las cabalgatas** (03-12-2026, lo pidió el cliente con una foto:
  *"cortarlo inteligente"*): en Actividades y en los tres landings, encuadrada
  arriba para que se vea la niña también en la tarjeta baja del computador.
  Ver `CLAUDE.md`, "La foto de las cabalgatas".
- **La cancha de beach tenis, fuera por ahora** (03-12-2026, lo pidió el
  cliente: *"saca la cancha de beach tennis por ahora en actividades (todo
  sitio)"*): sin su tarjeta en Actividades ni en los tres landings, y fuera de
  la frase de la portada; quedan cinco actividades, en una sola fila desde
  761px, sin estirar ninguna (*"en una línea y solo con 5… no agrandar"*).
  **PR #444, mergeado el 03-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. También la foto de las cabalgatas
  (**PR #443**) y lo del otro chat (**PR #442**) están mergeados ese día. Ver `CLAUDE.md`, "La cancha de beach tenis, fuera por
  ahora".
- **La foto del show en la tarjeta de actividades, con la cabeza del huaso**
  (03-12-2026, lo marcó el cliente con una captura; eligió el encuadre C): en
  Actividades y en los tres landings. Ver `CLAUDE.md`, "La foto del show en la
  tarjeta de actividades".
- **A dónde se entra y a dónde se vuelve** (03-12-2026, lo pidió el cliente):
  `/` manda a *Mi panel* (la anfitriona, a la Recepción), también con la sesión
  ya abierta, el logo y *Ver como*; el calendario pasó a `/reservas` (los links
  viejos redirigen); y la página del día vuelve a donde se venía, con su nombre
  (*← Mi panel*, *← Turnos*…). PR #446. Ver `panel/CLAUDE.md`.
- ***💰 Mis ventas*, en la fila de los pendientes** (03-12-2026, lo pidió el
  cliente: *"tiene que estar en un lugar más destacado"*): un botón rosado al
  lado de *🔔 Pendientes de Reservas · de Cotizaciones*, y ya no entre las
  pestañas. PR #446. Ver `panel/CLAUDE.md`, "*💰 Mis ventas* en *Mi panel*".
- **Con liquidación, sin caja del documento** (03-12-2026, lo pidió el
  cliente: *"esa sección solo sirve ahora en boleta y factura"*): la caja
  *📄 Liquidación · Comisión imponible* ya no sale en el link personal, en
  *💰 Mis ventas* ni en el Informe. PR #442. Ver `panel/CLAUDE.md`, "La
  liquidación".
- **`promociones.html`: las experiencias y las actividades de cada
  promoción** (03-12-2026, lo pidió el cliente: *"solo mostrar los productos
  que se ofrecen en las promociones con su descripción"*): la sección de
  experiencias muestra solo los menús de la promoción elegida, con su precio y
  su descuento del panel (Fin de año −11%, Gran Premio *hasta −15% por grupo*,
  Combate la tarjeta del curso con su menú), y *Actividades adicionales* solo
  lo que incluye o deja sumar. Sin el panel, lo escrito en la página. Y se
  fue *show ecuestre incluido* de las promociones (lo decidió el cliente: el
  show va incluido solo en los días abiertos al público; los demás, la regla de
  Configuración), y la tabla del Combate parte el segundo tramo en 20, como el
  panel. PR #442.
  Ver `CLAUDE.md`, "Las experiencias y las actividades de cada promoción".
- **Importar colaboradores desde un Excel** (03-12-2026, lo pidió el cliente
  con el Excel de los 12 jinetes del show ecuestre y sus cuentas): *🎪 Importar
  colaboradores…* en Configuración → Mantención. Se sube el Excel tal cual, se
  ve quién entra nuevo, a quién se le completa la cuenta y a quién no se le toca,
  y se confirma. El tipo de cuenta y el número, tal como vienen; sin
  departamento, sin actividad (lo eligió el cliente). Entran sin monto habitual
  ni link personal. El Excel no pasa por el repo ni por la planilla. **PR #447,
  mergeado el 03-12-2026** con el *"mergea"* del cliente, después de probarlo en
  la versión de prueba; `verificar.sh` dio 15 de 15 después. **El cliente lo
  subió en producción el 03-12-2026 y funcionó.** Queda completar en Extras el
  monto habitual y el teléfono de cada uno, y la actividad del que vino sin
  departamento. Ver
  `panel/CLAUDE.md`, "Importar colaboradores desde un Excel".
- **El panel en el celular y el ☰ Menú por secciones** (03-12-2026, PR #446,
  mergeado con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15
  después): en el celular la letra dos puntos más grande, los días plegados,
  los filtros en una fila, más contraste y *Compartir* en el paso Envío; y el
  ***☰ Menú*** con cinco secciones (Operación, Ventas, Registros, Pagos e
  informe, Configuración), siempre en el extremo izquierdo, desde 5 páginas en
  el celular (baja desde el botón, no es una ventana) y desde 12 en el
  computador. **Regla nueva: nada se sale de lado, y lo que reacomoda el ancho
  se pregunta antes.** Lo de *Actividades* más ancho que la pantalla del
  MacBook no se reprodujo: se le pidió al cliente probar con Cmd+0 (zoom). Ver
  `panel/CLAUDE.md`, "El ☰ Menú por secciones".
- **PR #452 y #453, mergeados el 03-12-2026** con el *"mergea"* del cliente
  (`verificar.sh` dio 15 de 15 después): sin la palabra *Reservas* en la barra;
  los calendarios de Reservas y Cotizaciones con 5 días por fila desde 1200px;
  *Mi panel* en tres pestañas (*Para mí · Lo que mandé · Mis notas*, lo hecho al
  pie y *👥 De otra persona…*); los días plegados también en Cotizaciones en el
  celular; **las semanas encasilladas** (borde de 3px y la fecha en una banda
  rellena: Reservas en celeste con el mes en morado, Cotizaciones en rosado);
  **en el celular, la acción de cada bloque al pie y a todo el ancho**, en todo
  el panel; el estado del día abierto en una línea, y que el día abierto se
  pliegue tocando su línea de arriba. **Tres reglas nuevas**: lo pedido de cómo
  se ve llega sin preguntar a todas las vistas del mismo patrón; las secciones
  no usan el dorado ni el café de los botones; una tarjeta que se despliega se
  pliega tocando su cabeza. Ver `panel/CLAUDE.md`.
- **El contrato firmado, hasta 12 MB** (03-12-2026, lo pidió el cliente): lo
  de más de 4 MB va directo del navegador a Drive, sin pasar por Vercel; los
  comprobantes siguen en 4 MB. **Falta comprobarlo en producción con un PDF de
  más de 4 MB** (Google tiene que aceptar la subida del navegador). Ver
  `panel/CLAUDE.md`, "El contrato firmado, hasta 12 MB".
- ***Sin anticipo* se queda puesto, y *⚠ Ojo: condiciones especiales***
  (04-12-2026, lo pidió el cliente; PR #457, mergeado el 04-12-2026 con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después): en el paso Envío, *Sin anticipo*
  ya no se saca con un segundo toque, salir de un campo no vuelve a topar lo ya
  guardado y la ventana muestra lo que guardó el servidor (así *Marcar ganada*
  no desaparece). Y lo que una cotización cambia de *Qué incluye* o
  *Bebestibles* va con el 📝 en rojo en el panel (no en la hoja del cliente) y,
  el día antes y el día del evento, sale un aviso rojo en la Recepción, en *Mi
  panel* de la encargada de turno, arriba de la página del día y en el link
  personal de la barra (los bebestibles) y de garzones, parrilla y cocina (lo
  que incluye); abierta, la reserva lo dice escrito en rojo. Ninguna lectura de
  Google más en el panel, ningún permiso ni columna. Ver `panel/CLAUDE.md`, "⚠
  Ojo: condiciones especiales…" y "*Sin anticipo* se queda puesto".
- **La semana se libera el lunes a la 01:00, y el descuento de la reserva**
  (05-12-2026, lo pidió el cliente; PR #459, mergeado el 05-12-2026 con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después): ya no se espera la hora de
  apertura. Rectificar, sumar gente a la mesa y avisar al jefe se hacen desde
  el lunes de la semana de la reserva a la 01:00 (*"ellos preplanifican las
  reservas"*), y Llegó, el valor final y cobrar la mesa, desde las 00:00 del
  día. Y ***🏷 Descuento*** al anotar o editar una reserva (en *El pago*, y en
  *✎ Editar* de la anfitriona): *Sin · 5 · 10 · 15 · Otro*, con motivo de un
  toque; el estándar vale al tiro y otro % queda por aprobar. Va en las
  columnas de la rectificación, baja el monto calculado cuando vale y la carga
  en Fudo lo pone en el precio. Permiso nuevo `descontar` (anfitriona hacia
  arriba). Ninguna columna. Ver `panel/CLAUDE.md`, "La semana se libera el
  lunes a la 01:00…".
- **El ícono del sitio, un círculo blanco con la silueta** (06-12-2026, lo
  pidió el cliente con una captura del aro gris cortado en la pestaña): PR
  #462, mergeado con su *"a"* (mergear). El iPhone y el panel no cambian. Ver
  `CLAUDE.md`, "El ícono de la pestaña".
- **La página del día, plegada** (06-12-2026, lo pidió el cliente con una
  foto: *"haz todo colapsable"*; eligió todo plegado al entrar y todos los
  bloques): cada bloque —qué preparar, las mesas, el equipo, las actividades,
  las cotizaciones, Fudo y las reservas— es una fila con su color, lo
  importante en una línea y la tecla *Abrir ▼ / Plegar ▲*; un toque en la fila
  abre y otro pliega (`BloquePlegable`). Quien puede cambiar un bloque ve *✎
  Editar* en su fila (*✎ Editar equipo*, *✎ Editar actividades*), y *Agregar
  reserva* no se pliega. Los avisos siguen a la vista. Fudo pasó del café al
  ámbar y las reservas, del dorado al celeste. Dos reglas al día: *la vara es
  un juego de la última generación* y *donde un bloque despliega información
  que el rol puede cambiar, ve ✎ Editar*. Ningún permiso, columna ni lectura.
  **PR #461, mergeado el 06-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La página del
  día, plegada".
- **La Recepción, en tres bloques** (06-12-2026, lo pidió el cliente: *"haz lo
  mismo en la recepción"*; eligió *Por llegar* abierto): *🚪 Por llegar*
  abierto, *✓ Llegaron* y *✕ No vinieron* plegados, cada fila con lo
  importante (personas, *N sin mesa*, *N sin valor final*); al buscar se abre
  el bloque donde está la persona. Ningún permiso, columna ni lectura. **PR
  #465, mergeado el 06-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La Recepción,
  en tres bloques".
- ***Qué preparar · Cómo viene el pago*, a la vista en el computador** (06-12-2026, lo
  pidió el cliente con una foto: *"esa parte, quítale el plegable, no
  aporta"*, y *"en el celular puede quedar plegable"*): en el computador el
  recuadro del encabezado del día ya no se pliega; en el celular, sí, como
  los demás bloques. **PR #467, mergeado el 06-12-2026.** Ver `panel/CLAUDE.md`, "La página del
  día, plegada".
- ***💬 Enviar por WhatsApp* también en Vendedores, y el mensaje dice cómo
  dejarlo como app** (06-12-2026, lo pidió el cliente: *"agrega enviar por
  whatsapp en vendedores también"*, y *"quiero indicarles que lo pueden
  instalar como app > android o agregar a pantalla inicio > iphone"*): el link
  personal del vendedor se manda al teléfono de su firma, con *…tu resumen y
  tus comisiones…*; un socio no lo tiene (no tiene teléfono). Los tres
  mensajes —trabajador, colaborador y vendedor— suman *Para tenerlo como app
  en tu celular* con los pasos de Android y iPhone. En el celular, los botones
  del link van de a dos (*Copiar link · 💬 WhatsApp*, *Renovar · Quitar*) en
  Vendedores, Equipo y Extras. **PR #468.** Ver
  `panel/CLAUDE.md`, "Mandar el link personal por WhatsApp".
- **La portada dice *Aquí se vive la tradición chilena*, Promociones va en el
  menú y Nocturno es un ícono** (06-12-2026, lo pidió el cliente con una foto;
  eligió entre maquetas): el título nuevo, *No es un almuerzo, es una tarde
  regaloneada* como antetítulo; *Promociones* al lado de *Reservar*, en
  dorado, en las seis páginas; y el botón Diurno/Nocturno, solo el ícono, en
  el sitio y los tres landings. **PR #469.** Ver `CLAUDE.md`, "La portada: la
  tradición chilena…".
- **Las filas más bajas y el día que se cierra solo con todo resuelto**
  (07-12-2026, PR #470, lo pidió el cliente). **Las filas**: un paso del CSS
  (`postcss-aire.cjs`) baja el aire vertical del panel —0,7 en el computador y
  0,8 en el celular— sin achicar botones ni letra; las pantallas bajan entre 9 y
  14% en el computador y 4 a 9% en el celular. **El cierre**: el día ya no se
  cierra con reservas sin *Llegó / No vino*, mesas sin valor final o con algo
  por cobrar, actividades extras sin confirmar ni la propina sin cerrar
  (*🔒 Cerrar la propina*, también en $0); *¿Cerrar el día?* lo dice en rojo
  con dónde se arregla. Un descuento por aprobar no frena. Columna nueva al
  final de `Propinas`: `Propina cerrada`. Y ***🔒 Revisar los días cerrados…***
  en Configuración → Mantención lista los días ya cerrados que no cumplen y los
  reabre al confirmar. **Pendiente del cliente**: usar esa revisión en
  producción con las instrucciones que se le mandaron. De paso, *Ver como*
  abierto desde el ☰ Menú del celular quedaba atrapado dentro del menú
  (arreglado en `globals.css`). Ver `panel/CLAUDE.md`, "El día se cierra solo
  con todo resuelto" y "Las filas, más bajas".
- **Lo confirmado y lo por confirmar: los días cerrados** (07-12-2026, lo pidió
  el cliente: *"claridad y coherencia entre lo que se ingresó / lo que se
  confirmó / lo que se pagó / lo que falta a pagar"*; etapa 1, eligió *primero
  los días cerrados* y *aparte, por confirmar*): lo que se paga es lo de los
  días cerrados; lo de un día que nadie cerró va aparte como *○ $X por
  confirmar* en el Informe, los casilleros de pagos y los links personales,
  con la pieza nueva `MarcaDia` (*🔒 Cerrado* / *○ Por cerrar*). Un día que no
  abre dice *No abre*, no *cerrado*. **Un día pasado sin cerrar deja de contar
  como por pagar hasta que se cierre.** Ninguna columna, permiso ni lectura
  más. PR #471. Ver `panel/CLAUDE.md`, "Lo confirmado y lo por confirmar".
- **Arreglo urgente: *✓ Vino / ✕ No vino* cortados en el celular** (07-12-2026,
  lo encontró la revisión del pago y el cliente dijo *"sí, en un PR aparte"*):
  bajo 1024px, en la línea de cada reserva de la página del día, quedaban fuera
  del borde derecho desde el 03-12; ahora van bajo *Elegir mesa*, de a dos, y el
  número del pedido ya no se monta sobre el ícono del pago. En el mismo PR, **la
  lista de *👤 Otra persona…* de *Mi panel → Escribir* ya no se corta** (lo
  marcó el cliente con una foto): flota entera sobre las pestañas. PR #472. Ver
  `panel/CLAUDE.md`, "En el celular, la acción de cada bloque va al pie" y "Mi
  panel en tres pestañas".
- **Con el valor final puesto, Fudo ya no frena el cierre del día**
  (07-12-2026, lo marcó el cliente con una foto: la encargada no podía cerrar
  por una reserva con mesa y valor final sin venta en Fudo; eligió *deja cerrar
  y avisa*): sale en ámbar en *El día en Fudo* y no frena; una mesa abierta en
  Fudo sigue frenando, y el mensaje dice la mesa y el porqué. PR #473. Ver
  `panel/CLAUDE.md`, "Con el valor final puesto, Fudo ya no frena el cierre".
- **Cerrar la mesa con lo de Fudo, en un toque, y la jornada que sigue al
  estado del día** (07-12-2026, lo pidió el cliente con fotos; eligió las
  cuatro recomendaciones): *✓ Usar lo de Fudo* deja el valor final y la mesa
  cobrada con los medios de Fudo; la propina de la mesa va en una línea aparte
  (no se suma al cobro); en una reserva a mano con valor final, *Los pagos* ya
  no pide plata (una sola cuenta, en *La mesa*); y el día no se cierra si la
  propina guardada no calza con la de Fudo. Además, al abrir el equipo de un
  día que dejó de ser de preparación, los montos de preparación pasan a la
  jornada normal. Ninguna columna, permiso ni lectura. PR #474. Ver
  `panel/CLAUDE.md`, "Cerrar la mesa con lo de Fudo, en un toque" y "La jornada
  sigue al estado del día".
- **Reservas también muestra los días de preparación** (07-12-2026, lo pidió
  el cliente, urgente: *"no está el día vie 11"*): un día con equipo asignado y
  sin abrir sale en el calendario de Reservas como *🟤 preparación*, con su
  equipo. Turnos y Extras no cambian. Ninguna llamada más a Google, ningún
  permiso ni columna. PR #475. Ver `panel/CLAUDE.md`, "Reservas también muestra
  los días de preparación".
- **Reservas: el precio de lista en cada fila** (07-12-2026, lo pidió el
  cliente con una foto: *"aquí se debe ver el precio sin descuento al lado del
  menú (49000)"*): las filas dicen $49.000, $24.000 y $9.000, y el paso 3 suma a
  precio de lista con una línea *Pagando ahora −$15.000* antes de *Pagar
  ahora*. Solo en Reservas; lo que se cobra no cambia. PR #476. Ver
  `CLAUDE.md`, "El precio de lista en las filas de la reserva".
- **Lo confirmado y lo por confirmar, etapa 2: el pago de las reservas**
  (07-12-2026, eligió *Sin pagar* y la abonada en verde punteado): una reserva
  que no pagó dice *Sin pagar* en todas partes (la pastilla, el ícono del día,
  la caja de Fudo, el formulario); *por pagar* queda para lo que se le debe al
  equipo. La abonada es verde punteado también en la pastilla, la caja de Fudo
  y el formulario (era celeste), y el ícono copiado de la línea del día pasó a
  la pieza compartida (`IconoPago`). El importador entiende *Sin pagar* y *Por
  pagar*. Ninguna columna, permiso ni lectura. PR #477. Ver `panel/CLAUDE.md`,
  "Lo confirmado y lo por confirmar: el pago de las reservas".
- **Reservas: lo cotizado completo, con *Todas · Mías · Por vendedor***
  (07-12-2026, lo pidió el cliente; eligió *igual que Cotizaciones*, el filtro
  solo para lo cotizado y una pastilla por estado): quien cotiza ve en el
  calendario de Reservas los *✎ borradores* y *○ candidatos* además de lo
  mandado (el vendedor, los suyos; de operaciones hacia arriba, los de todos),
  filtra lo cotizado con *Cotizado: Todas · Mías · 👤 Por vendedor…* y tiene
  *+ Agregar cotización* arriba. En el celular, la línea plegada del día lo
  dice también. Ninguna columna, permiso ni lectura. PR #478. Ver
  `panel/CLAUDE.md`, "Reservas: lo cotizado completo…".
- **Corregir un día cerrado: la mesa también cuenta como cambio** (08-12-2026,
  lo marcó el cliente con una foto: elegía la mesa en la corrección de una
  reserva y *Guardar corrección* no se podía apretar). La lista de cambios no
  miraba la mesa, la empresa, los precios con ✎, el show a la carta ni el
  descuento; ahora sí (`cambiosDeLaReserva()`, con pruebas). Ninguna columna,
  permiso ni lectura. PR #479. Ver `panel/CLAUDE.md`, "Editar o borrar una
  reserva de un día cerrado".
- **Un día que ya pasó no avisa que falta gente** (08-12-2026, lo pidió el
  cliente con una foto de Turnos): *faltan N* se fue de los días anteriores a
  hoy en Turnos, el calendario de Reservas, la banda de la semana, la página
  del día y la ventana del equipo. Ningún permiso, columna ni lectura. PR #482.
- **Cotizaciones → Lista abre en *Todas* para pagos hacia arriba**
  (08-12-2026, lo pidió el cliente): pagos, la gerencia y el administrador
  parten en *Todas* y filtran desde ahí; el vendedor y operaciones siguen en
  *En carrera*. Ningún permiso, columna ni lectura. PR #480.
- **El Informe: columnas fijas, 👤 Ficha y el día por día** (08-12-2026, lo
  pidió el cliente con fotos; eligió la maqueta): cada concepto en su columna,
  también cuando falta; *👤 Ficha* abre la ficha de Equipo o Extras; y *Día por
  día*, plegado, dice cada día cerrado con su monto y suma el total. El
  buscador ya no se sale de lado. Ningún permiso, columna ni lectura. PR #481.
  Ver `panel/CLAUDE.md`, "El Informe: columnas fijas…".
- **Volver al día donde se estaba, y lo que se abre, centrado** (08-12-2026, lo
  pidió el cliente con fotos de Reservas y de un día): con *← Calendario*, *←
  Turnos*, *← Mi panel* o el Atrás del navegador, el día que se miraba queda al
  medio y marcado un momento (y se abre su semana o su día si estaban
  plegados); entrar por el menú sigue partiendo arriba. Lo que se abre y no se
  ve entero —una ficha, un bloque, un día, una semana— se trae: al medio si
  cabe, con su comienzo arriba si no. Las ventanas se abren al medio si caben.
  Una pieza en el layout, `Movimientos`, con la cuenta en `lib/lugar.ts`.
  Ningún permiso, columna ni lectura. PR #483. Ver `panel/CLAUDE.md`, "Volver
  al lugar, y lo que se abre, centrado".
- **La vista Calendario en Reservas y Cotizaciones** (08-12-2026, lo pidió el
  cliente: un botón *"como diurno nocturno"* entre los días con algo y el mes
  como calendario; eligió la tarjeta bajo la semana, que se recuerde en la
  cuenta y *Mes y Semana*): *☰ Días con algo · 📅 Calendario* cambia la vista;
  el calendario muestra el mes (o la semana) en siete columnas, cada día en
  corto, y tocar un día abre su tarjeta de siempre bajo su semana. En
  Cotizaciones va al lado del periodo, y el periodo del vendedor pasa a su
  propia fila también desde 1280px. Columna nueva al final de `Usuarios`:
  `Vista calendario` (se crea sola). Apretar el interruptor cuesta una lectura
  de `Usuarios`; abrir las pantallas, ninguna. PR #484. Ver
  `panel/CLAUDE.md`, "La vista Calendario".
- ***⇄ Unir con…*, la misma persona en dos fichas** (08-12-2026, lo pidió el
  cliente con *Cristipher Acevedo* y *Christopher Acevedo*): en la ficha
  abierta de Equipo o de Extras, se elige la buena; los turnos, ajustes, pagos
  y boletas (o los días de un colaborador) pasan a esa y la que sobra se borra.
  Ningún permiso ni columna. PR #485. **Falta que el cliente lo use en
  producción** con Cristipher → Christopher. Ver `panel/CLAUDE.md`, "*⇄ Unir
  con…*".
- **El Informe en dos filas, con el número dentro de su botón** (08-12-2026,
  lo pidió el cliente con dos fotos): arriba el nombre y los botones de copiar,
  abajo los avisos (*○ por confirmar* en ámbar y *⚠ sin marcar* en rojo); las
  columnas de copiar y el total, más anchas, alcanzan para *$12.345.678*. Bajo
  1024px la tarjeta va como en el celular. *Propina* sale solo si alguien de la
  lista la tiene (si no le toca a uno, *sin propina* punteado), y el aviso ya no
  dice *$0 por confirmar*. Dos pruebas nuevas: una columna vacía en todas las
  filas y el peor monto en cada botón. Ninguna lectura, permiso ni columna.
  PR #486. Ver `panel/CLAUDE.md`, "El Informe: dos filas…".
- **Fudo, etapa 1: los descuentos y el garzón, leídos** (08-12-2026, lo pidió
  el cliente: *"quiero integrarme más con Fudo"*; de tres etapas dijo *"sí,
  parte con la etapa 1"*): *La venta en Fudo* dice el descuento dado en Fudo y
  quién atiende, y *El día en Fudo* avisa en ámbar las mesas con un descuento
  que el panel no tiene igual; no frena. Solo lee. **Quedan las etapas 2**
  (el nombre de la reserva, las personas y una nota en la mesa de Fudo: pide
  un permiso de modificar ventas en el rol *Integraciones*) **y 3** (cargar los
  menús y aplicar el descuento: pide *Crear adiciones*, *Modificar precio al
  adicionar*, el permiso de descuentos y un tipo de descuento creado en Fudo).
  **Por mirar con una venta de verdad**: si el total de Fudo ya trae el
  descuento restado y si la llave deja ver al garzón. PR #488. Ver
  `panel/CLAUDE.md`, "Fudo, etapa 1".
- **Fudo, etapa 2: el nombre de la reserva en la mesa de Fudo** (08-12-2026,
  *"sí, parte con la etapa 2 y cliente como ficha de fudo"*): cuando una
  reserva llegó y su mesa está abierta en Fudo, el panel le pone el cliente
  (su ficha de Fudo, o una nueva), las personas y una nota; una vez y sin pisar
  lo del garzón. Lo hace solo desde la Recepción y el día de hoy. **Apagado
  hasta que el cliente** marque en el rol *Integraciones* de Fudo *Ventas →
  Actualizar* y *Clientes → Listar* y *Crear*, y ponga **`FUDO_NOMBRES=si`** en
  Production; sin eso avisa lo que pondría. **Por probar con una mesa de
  prueba en producción.** Queda la etapa 3. PR #490. Ver `panel/CLAUDE.md`,
  "Fudo, etapa 2".
- **El periodo en un teléfono angosto** (08-12-2026, lo eligió el cliente): a
  360px el marco del periodo se salía de lado; bajo 380px *Personalizado* dice
  *Fechas* (Informe y Estadísticas) y *Lo que viene* dice *Viene* (Lista de
  Cotizaciones). Ninguna lectura, permiso ni columna. PR #487. Ver
  `panel/CLAUDE.md`, "El periodo en un teléfono angosto".
- **La caja *En Fudo* dice cuánto pagó** (08-12-2026, lo pidió el cliente: *"mostrar
  el valor de shopify pagado"*): *Ya pagó $170.000 en Shopify · ingrésalo como
  pago directo*, en la Recepción, la página del día y Turnos. Ninguna lectura,
  permiso ni columna. PR #489. Ver `panel/CLAUDE.md`, "Cuánto pagó, en la caja
  de Fudo".
- **El Informe desglosa jornadas y ajustes, y la encargada ve el documento de
  una cotización** (08-12-2026, lo pidió el cliente; eligió las dos
  recomendaciones con maqueta): en la caja *✓ Suma*, las jornadas y horas
  extra con sus días, y *Ajustes* como botón *− 2 descuentos · + 2 sumas* que
  abre cada uno con su día, comentario y monto (también en Extras); y permiso
  nuevo `verCotizacion` (encargado de turno hacia arriba): *👁 Ver* en la lista
  de las cotizaciones del día y *👁 Ver la cotización · 📝 Ver el contrato* en
  la reserva de una ganada, en solo lectura. Arregla el *Abrir la cotización*
  que la mandaba a *Esta parte no es tuya*. Ninguna lectura ni columna. **PR
  #491, mergeado el 08-12-2026** con el *"luego mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. La tarjeta de Luis del ejemplo, con los
  ajustes abiertos, mide 788px a 1280×650 y quedó en `NO_CABEN` (la lista suma
  unos 95px; el resto son sus días sin marcar y la boleta). Ver
  `panel/CLAUDE.md`, "El Informe: las jornadas con sus días…" y "La encargada
  de turno ve el documento de una cotización".
- **Los avisos del Informe: el rojo bajo el nombre y el ámbar bajo el Total**
  (08-12-2026, lo pidió el cliente con dos fotos: *"deben orientarse a las
  columnas… y no deben chocar las cajas de los montos arriba"*, y al verlo,
  *"mover el… sin marcar a la izquierda, bajo el nombre, bien alineada"*;
  eligió con maquetas): en el computador, *⚠ sin marcar* parte donde parte el
  nombre y *○ por confirmar* termina bajo el borde del Total, a 8px de las
  cajas. **Y el Total nunca baja a una tercera fila** (*"ajústalo para que el
  total no quede en tercera fila nunca"*): en ventanas de 1024 a unos 1090px,
  *sin pagar* / *falta $…* baja a esa segunda línea bajo 🏦, y 🏦 y los 📋 van
  sin palabra ni ícono (container query `fila-informe`). El celular y desde
  1100px no cambian. La tarjeta de Luis con los ajustes abiertos
  pasa de 788 a 796px en `NO_CABEN`. Ninguna lectura, permiso ni columna. PR
  #493. Ver `panel/CLAUDE.md`, "El Informe: el rojo bajo el nombre y el ámbar
  bajo el Total".
- **La gerencia: los números en *Mi panel*, lo por cobrar según el atraso y
  el ranking por vendedor** (16-12-2026, salió de la propuesta del Claude del
  panel de Varvacoa; el cliente eligió cuatro cosas con alternativas):
  - *📊 Los números* en *Mi panel* (operaciones, pagos, gerencia y
    administrador): vendido y eventos del mes como dos cifras con su nombre,
    con IVA; por cobrar con lo atrasado; el fin de semana; el no-show; el
    equipo sobre las ventas y las tareas atrasadas. Cada tarjeta abre su lista
    filtrada.
  - La tarjeta *Por cobrar* de la Lista cuenta lo que se debe a hoy, de todas
    las fechas, y abre *⏳ Por cobrar según el atraso*: tramos y reparto por
    vendedor.
  - *🏆 Por vendedor*, el ranking, en la Lista.
  - Columna nueva al final de `Presupuestos`, **`Historial de estado`**: la
    fecha de cada cambio de estado, para el tablero.
  - `/api/gerencia` cuesta una lectura. Ningún permiso nuevo.
  - **El tablero por estado se hizo después, en su propio PR** (abajo).
  - **PR #494, mergeado el 16-12-2026** con el *"mergea"* del cliente;
    `verificar.sh` dio 15 de 15 después.
  - Ver `panel/CLAUDE.md`, "La gerencia: los números en *Mi panel*…".
- ***Reservas del día* abre desplegado** en la página del día (16-12-2026, lo
  pidió el cliente con una foto); los demás bloques siguen plegados. **PR #495,
  mergeado el 16-12-2026**; `verificar.sh` dio 15 de 15 después.
- **Las cotizaciones del día: la ganada en la lista y la marca 🟣 Exclusivo**
  (16-12-2026, lo pidió el cliente con dos fotos): en el bloque *Cotizaciones*
  de la página del día y en la lista que abre la pastilla del calendario, la
  ganada sale al final con *✓ Ganada*, y la que tiene alguna alternativa
  exclusiva lleva *🟣 Exclusivo*. La ganada no cuenta como cotización ni como
  gente posible; en el calendario sale solo en la lista (lo eligió el cliente):
  un día con solo una ganada no lleva la pastilla rosada. Ninguna lectura,
  permiso ni columna. **PR #496, mergeado el 16-12-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "Las
  cotizaciones del día: la ganada y la exclusiva".
- **El tablero por estado de las cotizaciones** (16-12-2026, el cliente eligió
  con alternativas después de ver la maqueta):
  - En Cotizaciones → *Lista*, ***☰ Filas · ▦ Tablero***: cinco columnas
    (Candidatos, Borradores, Mandadas, Negociando y Ganadas) con cuántas trae
    cada una y su suma con IVA.
  - Cada tarjeta dice ⏱ los días en su estado: ámbar desde 7 y rojo desde 14.
  - Se mueve arrastrando o con *Mover ▸*. Mandada ↔ Negociando cambia al tiro,
    con ↺ Deshacer; mandarla o ganarla abre la cotización en el Envío.
  - Lo ven todos los que cotizan; el vendedor mueve solo las suyas.
  - La cuenta recuerda la vista (valor `tablero` en `Vista calendario`).
  - Ninguna lectura, permiso ni columna nueva.
  - **PR #498, mergeado el 16-12-2026** con el *"mergea"* del cliente;
    `verificar.sh` dio 15 de 15 después.
  - Ver `panel/CLAUDE.md`, "El tablero por estado de las cotizaciones".
- **La última nota en las cotizaciones del día, y la nota del día plegada**
  (16-12-2026, lo pidió el cliente con fotos del calendario): en la lista de
  cotizaciones del día (calendario y página del día), la última nota de cada
  una en cursiva, completa y para todos los que ven la lista (lo eligió el
  cliente); y en la tarjeta del calendario, la nota del día en dos renglones
  con *…*, que se abre al tocarla. Ninguna lectura más, permiso ni columna.
  **PR #501, mergeado el 16-12-2026** con el *"mergea cuando pasan las
  pruebas"* del cliente; `verificar.sh` dio 15 de 15 después. Ver
  `panel/CLAUDE.md`, "La última nota en las cotizaciones del día…".
- **🤖 Copiar prompt en *Mi panel*** (16-12-2026, lo pidió el cliente: un
  botón en cada tarea para iniciar el desarrollo; eligió con alternativas):
  - En cada tarea abierta y cada comentario abierto que no se pasó a tarea,
    solo para el administrador. Un toque copia el prompt, abre Claude Code y
    la marca *🤖 En desarrollo*, con *↺ Deshacer la marca*.
  - *🤖 Varias en un prompt* junta varias en uno.
  - El prompt tiene la forma del que el cliente pegó como modelo
    (`lib/promptDesarrollo.ts`).
  - Columna nueva al final de `Tareas` y de `Comentarios`: `En desarrollo`.
  - Ningún permiso nuevo; marcar cuesta hasta dos lecturas.
  - **PR #503, mergeado el 17-12-2026** con el *"mergea ya"* del cliente;
    `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "🤖 Copiar
    prompt".
- **⬇ Excel: descargar a Excel lo que muestra cada pantalla** (PR #505, 17-12-2026, lo
  pidió Juan Manuel, gerencia; el cliente eligió .xlsx de verdad, todas las
  pantallas y gerencia, pagos y administrador): *Lista de Cotizaciones*,
  Clientes, calendario de Reservas y página del día (reemplaza al CSV),
  Informe y Estadísticas. Pieza `BotonExcel`, escritor `lib/xlsxEscribir.ts`,
  tablas en `lib/exportar.ts`, permiso nuevo `exportar` y `POST /api/exportar`
  que deja *Descargó a Excel* en la bitácora (sin datos). Ninguna lectura de
  Google, ninguna columna. **Mergeado el 17-12-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15. Ver `panel/CLAUDE.md`, "⬇ Excel".
- **🪪 Tus datos, en el link personal** (PR #506, 17-12-2026, lo pidió Juan Manuel,
  gerencia; el cliente eligió trabajadores y colaboradores, y *se guarda y pagos
  lo ve*): el trabajador o el colaborador actualiza teléfono, cuenta y correo
  desde su link, sin JavaScript. Queda *⚠ Por confirmar: datos cambiados por él*
  en el Informe y la bandeja (misma marca de siempre, sin columna nueva) y
  *⚠ Cambiado por él* en las fichas; tope de 10 al día; la bitácora dice qué
  campos, sin valores. **Mergeado el 17-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15. Ver `panel/CLAUDE.md`, "🪪 Tus datos".
- **Lo que quedó de los cuatro comentarios de Juan Manuel Ortiz (gerencia)**
  (17-12-2026): las tareas 1 (Excel) y 2 (datos desde el link) están hechas y
  en producción. **La 3, un asistente flotante para las dudas del panel, el
  cliente la descartó** (*"olvidemos la ayuda flotante por ahora, no va"*): se
  había propuesto con Haiku 5.5 y solo la ayuda de la pantalla (~US$1,5 al
  mes); no se escribió código. **La 4, la conciliación de pagos con Mercado
  Pago, se amplió** y pasó a un chat nuevo: ver el pendiente 19.
- **Conciliar un pago una sola vez: el análisis está entregado, sin código**
  (17-12-2026, el chat nuevo del pendiente 19). Es un documento privado del
  cliente (*Conciliar un pago una sola vez: panel, Chipax y Mercado Pago*),
  fuera del repo.
  - **Lo que respondió el cliente**: las transferencias de los clientes llegan
    a **Mercado Pago**; en Chipax concilian **el encargado de pagos y otra
    persona**; la mayoría va contra factura o boleta, y también hay pagos sin
    respaldo.
  - **Lo que dice la referencia de las dos API** (leída completa el
    17-12-2026, con `ayuda.chipax.com`, `www.chipax.com`, `api.chipax.com` y
    `www.mercadopago.cl` ya abiertos en el entorno):
    - **Chipax** (`api.chipax.com/v2/swagger-docs`): `POST /login` con
      `app_id` y `secret_key` entrega un token que va en `Authorization: JWT …`.
      `GET /flujo-caja/cartolas` trae cada movimiento (id, fecha, abono o
      cargo, descripción, comentario y, si el banco lo da, RUT y nombre de
      origen) **con sus documentos conciliados**: facturas y boletas (folio,
      RUT, total), notas de venta y otros ingresos, con el monto asignado y el
      id del usuario que concilió. `GET /dtes` filtra por RUT y por pagada o
      por cobrar. **No hay ninguna ruta para conciliar ni desconciliar**; se
      puede escribir clientes, notas de venta (también *otro ingreso*) y
      gastos. Sin webhooks. Límite por empresa y por ruta: una consulta con
      filtros cada 5 segundos.
    - **Chipax y Mercado Pago**: conexión propia con un *access token*
      (publicada en septiembre de 2026); Chipax le pide a Mercado Pago un
      reporte de movimientos.
    - **Mercado Pago**: el reporte *Todas las transacciones* **no trae el
      nombre ni el RUT de quien paga**; no se encontró un token de solo
      lectura.
    - **La credencial de Chipax no cabe en el formulario seguro del entorno**
      (dos datos y un token que vence): se prueba desde el navegador, en la
      misma referencia, o con las llaves en Vercel.
  - **Lo que mostró la cuenta real** (17-12-2026, el cliente corrió
    `GET /flujo-caja/cartolas` de la cuenta de Mercado Pago en Chipax y pegó
    el resultado en el chat; no va al repo): **Mercado Pago no está conectado
    a Chipax**. La cuenta tiene siete movimientos de mayo a septiembre: seis
    son **totales por canal escritos a mano** (ventas por banco, por Shopify,
    con tarjeta), conciliados contra el resumen mensual de ventas, y uno solo
    es el pago de un cliente contra su factura. Ninguno trae RUT ni nombre de
    origen.
  - **Cómo se cierra hoy el mes** (lo dijo el cliente): cruzando a mano
    reportes de Mercado Pago, Shopify y Fudo y, desde diciembre, del panel.
    *"La idea es unificar exactamente este proceso, automatizarlo lo más
    posible."*
  - **Decidido por el cliente el 17-12-2026**: *"vamos a conectar Mercado Pago
    con Chipax y conectamos con Chipax"*. Mercado Pago se conecta a Chipax en
    automático y **el panel lee los movimientos de Chipax**; no necesita una
    llave de Mercado Pago. En Chipax se sigue conciliando a mano contra la
    factura o el resumen de ventas (la API no deja conciliar). Subir un
    archivo queda de respaldo.
  - **Las etapas**: 0 conectar Mercado Pago en Chipax, con una fecha de corte
    para no contar dos veces los meses que ya tienen totales a mano, y repetir
    la consulta para ver cómo llega cada tipo de movimiento; 1 el panel lee de
    Chipax y calza las transferencias con los cobros (pantalla *Conciliar*
    para pagos: los calces seguros se confirman juntos, con un toque); 2 el
    cuadre por canal (Shopify y tarjeta según Fudo, por totales), que
    reemplaza el cruce de reportes; 3 escribir notas de venta en Chipax
    (opcional); 4 las transferencias de la mesa, los depósitos de la caja
    chica y los pagos al equipo.
  - **El panel no guarda el folio de la factura**: entre un cobro y un
    movimiento solo hay monto y fecha; una factura ya conciliada en Chipax
    suma el RUT.
  - **Falta**: (a) **el cliente conecta Mercado Pago en Chipax** (el *access
    token* de Mercado Pago se pega en Chipax, nunca en el chat) y pregunta al
    soporte de Chipax por la fecha de corte; (b) repetir la consulta de la
    cartola y pegar el resultado, para ver cómo llegan una transferencia, un
    pago de Shopify y uno con tarjeta; (c) `app_id` y `secret_key` de Chipax
    en Vercel, solo en Production, cuando se parta la etapa 1; (d) las
    decisiones que quedan, en el documento: desde qué fecha se conecta, quién
    confirma un calce seguro, qué pasa con un pago ya conciliado en Chipax
    contra su factura y qué entra primero; (e) confirmar qué pasarela usa
    Shopify y con qué máquina se cobra la tarjeta (los totales a mano
    sugieren que las dos llegan a Mercado Pago). **Sin código hasta que la
    etapa 0 esté hecha.**
- ***📊 Los números*, en dos filas en el computador** (17-12-2026, lo marcó el
  cliente con una foto: *"salto línea en monto, pasó revisión"*; eligió *dos
  filas*): *Ventas* a todo el ancho y *Reservas* y *Equipo* abajo, desde 1100px;
  los títulos ya no se doblan. Prueba nueva, `revisarTituloNumero()`, dentro de
  `npm run ventanas`. **PR #511, mergeado el 17-12-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La
  gerencia: los números en *Mi panel*…".
- ***Mías (N)* y *De todos (N)* de Cotizaciones cuentan lo que se está
  mirando** (17-12-2026, lo marcó el cliente con una foto: *"¿por qué sale de
  todos (120)? si en este mes no hay 120…"*; eligió *que sigan el periodo*):
  en la Lista, las del periodo elegido; en el calendario, las de los días que
  se ven; en *Sin fecha*, las sin día en carrera. Las demás pantallas con
  *Mías / Todos* ya contaban lo que se ve. **PR #513, mergeado el 17-12-2026**
  con el *"mergea cuando pasen las pruebas"* del cliente; `verificar.sh` dio 15
  de 15 después. Ver `panel/CLAUDE.md`, "*Mías (N)* y *De todos (N)*…".
- **La barra del periodo, fija y en su fila** (17-12-2026, lo marcó el cliente
  con dos fotos de la Lista: *"no puede hacer estos saltos de posición…
  encontrar forma de tener un menú fijo"*, y *"revisar en las otras páginas"*):
  en el computador, `ElegirPeriodo` ocupa su fila entera con las mismas piezas
  en el mismo lugar (modos, el rango al medio con ◀ ▶, *por qué fecha* y lo de
  `alLado`), y lo que no aplica queda apagado. En la Lista, los dos calendarios,
  Estadísticas, el Informe y Vendedores. **PR #515, mergeado el 17-12-2026**;
  `verificar.sh` dio 15 de 15 después.
- **Las flechas del periodo, marcadas, y *🔔 Pendientes* guarda su lugar**
  (17-12-2026, lo pidió el cliente: *"resaltar más los botones de flechas, usar
  más el espacio horizontal… más PlayStation"*): teclas doradas de 44px con el
  mes de al lado desde 1200px (*◀ Noviembre · Enero ▶*), el rango en su caja; y
  en Reservas *Pendientes* se dibuja invisible mientras se cuenta, así la página
  no salta. **PR #516, mergeado el 17-12-2026** con el *"mergea"* del cliente;
  `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "La barra del
  periodo, fija y en su fila".
- **Una cotización nueva avisa si el cliente ya tiene una, y se crea una sola
  vez** (17-12-2026, lo encontró el cliente con Felipe Rojas: la cotización de
  24 personas nunca se ganó; se ganó una nueva, creada desde *+ Cotizarle*, con
  solo el arriendo). Ganar con solo arriendo sigue permitido. Los datos los
  arregla Cristóbal en el panel con los pasos que se le mandaron al cliente.
  Ver `panel/CLAUDE.md`, "Una cotización nueva avisa…".
- **La rotación del sitio**: Tere Mujica nunca quedó marcada (ni en la planilla
  ni en la bitácora); la casilla está en Vendedores → *Cambiar el trato*. El
  cliente la marca él; no se cambió el panel.
- **Las cotizaciones del sitio: la ventana en *Mi panel* y el aviso al
  celular** (18-12-2026, lo pidió el cliente: *"una solución más drástica para
  las cotizaciones que entran por el sitio web a los vendedores"*; eligió
  *pop-up y push*, sin escalar a la gerencia):
  - la ventana *🌐 Te llegó una cotización del sitio* salta también en *Mi
    panel*, y en el momento si entra mientras se mira (la libreta se refresca
    cada dos minutos);
  - ***🔔 Activar avisos al celular***, en la fila de los pendientes de *Mi
    panel*: cada vendedor lo activa una vez en cada aparato, y le llega cada
    cotización del sitio que le toca con ***💬 WhatsApp*** (al cliente, con
    el saludo firmado) y ***👁 Ver la cotización***. En iPhone, solo con el
    panel en la pantalla de inicio y sin los dos botones (tocarlo abre la
    cotización);
  - las llaves las crea el panel solo; dos pestañas nuevas (`Avisos al
    celular`, `Llaves de avisos`), que no se vacían ni se copian a la prueba.
  - **Falta que cada vendedor lo active** en su teléfono, y la prueba de
    verdad: una cotización del sitio en producción.
  - **PR #519, mergeado el 18-12-2026** con el *"mergea"* del cliente;
    `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "Las cotizaciones del sitio:
    la ventana en *Mi panel* y el aviso al celular".
- **Vendedores: el guardado automático ya no pisa lo que se escribe**
  (18-12-2026, lo marcó el cliente con la ventana *Transferencia*: *"se
  resetea, parece que se vuelve loco"*): después de cada guardado se refresca
  el resumen y no los campos; la ficha se vuelve a leer al cerrar la ventana.
  Las otras pantallas con guardado automático no tenían el problema. Ninguna
  lectura, permiso ni columna. El cliente dijo *"mergear cuando pasen las
  pruebas"*. Ver `panel/CLAUDE.md`, "Vendedores: el guardado automático…".
- **Los avisos al celular, configurables y también en los links** (18-12-2026,
  lo pidió el cliente; eligió con alternativas): cuatro avisos automáticos
  (*Se te pagó*, *Emite tu boleta*, *Tarea nueva*, *Tu turno de mañana*), el
  📣 Aviso de la libreta con *📱 También al celular*, y la cotización del sitio
  de antes. Cada uno con su texto predeterminado editable en **Configuración →
  Avisos al celular**, solo el administrador (pestaña nueva `Avisos
  configurados`). El link personal ofrece instalarlo como app y activar los
  avisos con un toque; *Mi panel* también ofrece instalar a quien cotiza. Tarea
  diaria nueva `/api/avisos/programados` (21:07 UTC). Columna nueva *Abre* en
  `Avisos al celular`. **PR #522, mergeado el 18-12-2026** con el *"mergea"*
  del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "Los
  avisos al celular: configurables…".
- ***Mi panel* de la gerencia, en dos pestañas** (18-12-2026, lo pidió el
  cliente; eligió con una maqueta): *💬 Comunicaciones* (la libreta de siempre)
  y *📊 Estadísticas*, con cinco bloques —Ventas, Por vendedor y por cobrar,
  Reservas y ocupación, Equipo y caja, y el resultado operacional de doce
  meses— que siguen un periodo (mes, semana o año) y llevan cada número a su
  lista. Reemplaza a *📊 Los números*. Una lectura de Google; ningún permiso ni
  columna. Chipax y Mercado Pago aparecen como *próximamente*. En el PR #522,
  con los avisos al celular, mergeado el 18-12-2026. Ver `panel/CLAUDE.md`, "*Mi panel* de la
  gerencia".
- **💰 Las tarjetas de la comisión abren sus ganadas** (18-12-2026, lo pidió el
  cliente: *"comisiones también debería ser botón que hace a pagos revisar las
  comisiones"*): *Posible* abre en la Lista las ganadas con la comisión por
  asegurar, con las 🧾 por revisar primero (cada una abre en el Envío);
  *Garantizada*, las pagadas y revisadas; desde Vendedores, las de esa persona.
  Ninguna lectura, permiso ni columna. PR #524. Ver `panel/CLAUDE.md`, "💰 Las
  tarjetas de la comisión abren sus ganadas".
- **La mesa y Fudo, también en una reserva de cotización** (19-12-2026, lo
  marcó el cliente con una foto: *"Fudo sabe lo que pasó en el restaurante, no
  la cotización"*): elegir la mesa se rechazaba en una reserva que viene de una
  cotización, y sin mesa no se traía la venta de Fudo. Ahora la mesa es *lo del
  día*; con ella, *Traer de Fudo*, el valor final y el cobro de lo que falta
  sobre lo pagado. La cotización y la comisión no cambian. Ninguna lectura,
  permiso ni columna. PR #525. Ver `panel/CLAUDE.md`, "La mesa y Fudo, también
  en una reserva que viene de una cotización".
- **Una mesa con varias ventas en Fudo: se eligen cuáles van a la reserva**
  (20-12-2026, lo pidió el cliente: una reserva grande de varias familias se
  fue sumando a la mesa 1 por etapas y el panel traía una sola de las 6 o 7
  ventas): *🧾 Elegir las ventas* en *La venta en Fudo*, que se abre solo con
  *↻ Traer de Fudo*; la encargada de turno hacia arriba marca las que van y la
  reserva suma esas. *El día en Fudo* avisa en ámbar, sin frenar, las ventas de
  una mesa con reserva que ninguna tomó. Columna nueva al final de `Reservas`:
  `Ventas de Fudo`. **PR #526, mergeado el 20-12-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "Una mesa con varias ventas en
  Fudo".
- **La transferencia de la mesa, sin foto obligatoria** (20-12-2026, lo pidió
  el cliente: el dato del pago le llega muchas veces por WhatsApp): *✓ Pagó
  todo* ya no espera la foto; queda *falta comprobante* en la mesa y en la
  bandeja de pagos, y se sube después con *📎 Subir el comprobante*. *✓ Usar lo
  de Fudo* va de un toque también con transferencia. Ninguna lectura, permiso
  ni columna. **PR #528, mergeado el 20-12-2026** con el *"mergea"* del
  cliente; `verificar.sh` dio 15 de 15 después. **Falta probar en producción**
  subir la foto después de cobrar (el panel de ejemplo no tiene Drive). Ver
  `panel/CLAUDE.md`, "La transferencia de la mesa, sin foto obligatoria".
- **Paseo de empresa, `#gracias` y los días con descuento** (21-12-2026, lo
  pidió el cliente; eligió con alternativas): en `promociones.html` la
  cabecera de Fin de año dice ***Paseo de empresa***, sin *¿11? Me chupo los
  dedos entonces…* ni el rótulo de la oferta; al mandar una cotización la
  dirección termina en `#gracias` para la agencia (Tag Manager, cambio de
  historial); y **días con descuento** en la reserva del sitio (Configuración →
  *Reservas del sitio*: fechas, % y el código de Shopify, que el sitio pone
  solo en el checkout; el 15% sobre lo que se paga, todos los menús). **El
  cliente crea el código en Shopify** y lo copia al panel. **El correo al
  cliente que cotiza quedó para después** (el cliente: *"lo veo después"*;
  opciones: Google Workspace o Resend). **PR #530, mergeado el 21-12-2026**
  con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver
  `CLAUDE.md`, "Los días con descuento en la reserva".
- **Los días con descuento: solo el 15% sobre la lista** (21-12-2026, lo marcó
  el cliente con una foto: el 15% se sumaba al descuento de pagar ahora; eligió
  *solo 15% en adultos*): pagar ahora, cada menú de adulto a lista −15% con un
  código de monto fijo por menú; niños y pequeños a su precio de pagar ahora;
  solo reservar, todo a lista −15%. Dos campos nuevos en Configuración (los
  códigos de pagar ahora). **El cliente crea en Shopify los dos códigos de
  monto fijo** y deja DIAS15 solo para las variantes *Solo reserva*. **PR #532, mergeado el
  21-12-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después.
- **✓ Marcar todos como revisados** (PR #534, mergeado el 22-12-2026, lo pidió el cliente con 97
  pagos por revisar; eligió *los pagos completos*): un botón en *Pendientes* que
  los marca juntos, con una pregunta que dice cuántos son y cuánto suman. Los sin
  monto, los canjes y los sin comprobante quedan en la lista. Ningún permiso ni
  columna. Ver `panel/CLAUDE.md`, "✓ Marcar todos como revisados".
- **Con tarjeta o en efectivo, el cobro en la mesa ya no se revisa: solo la
  transferencia** (22-12-2026, lo pidió el cliente con una foto de *98 cosas
  que revisar*; eligió también el efectivo, que se revisa en Caja chica, y
  que los que esperaban salieran solos de la lista). Ninguna columna, permiso
  ni lectura. **PR #535, mergeado el 22-12-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "El cobro en la mesa y la caja
  chica".
- **Una línea adicional de una cotización elige su IVA** (22-12-2026, lo pidió
  el cliente): *IVA incluido · + IVA* al lado del nombre de la línea de *+ Otra
  línea*; las del catálogo siguen con el de su ficha. El panel y el documento
  hacen la misma cuenta (`cuentasDe()`), comprobado en los dos casos. Mergeado en el
  mismo PR #535. Ver `panel/CLAUDE.md`, "Una línea adicional elige su IVA".
- **🗑 Borrar una cotización ingresada por error** (22-12-2026, lo pidió el
  cliente; eligió con alternativas): *🗑 Borrar* en el pie de los cinco pasos
  de cotizar (*Borrar todo* con alternativas, que borra el grupo entero); el
  vendedor solo las suyas; una ganada o una con un pago anotado no se borra.
  Ningún permiso ni columna. **PR #537, mergeado el 22-12-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "🗑 Borrar una
  cotización ingresada por error".
- **Los días con descuento, también solo pagando ahora** (22-12-2026, lo
  preguntó el cliente): basta un código; con el de Solo reservar (DIAS15) en
  blanco, el 15% vale solo para *Pagar ahora* y Solo reservar sale a precio de
  lista. Ninguna lectura, permiso ni columna. **PR #538, mergeado el
  22-12-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 y
  `brasasdelopirque.cl` ya sirve el `reserva.js` nuevo. Ver `CLAUDE.md`, "Los
  días con descuento en la reserva".
- **Los avisos de la recepción se van al cerrar el día** (23-12-2026, lo
  preguntó el cliente con una foto de *7 avisos sin resolver* de semanas
  atrás; eligió con alternativas): *¿Cerrar el día?* los lista en ámbar, sin
  frenar, y con el día cerrado quedan en gris dentro de la reserva. Se deduce
  del cierre: al reabrir el día, vuelven. Ninguna lectura, permiso ni columna.
  **PR #540, mergeado el 23-12-2026** con el *"mergea"* del cliente. Ver
  `panel/CLAUDE.md`, "Los avisos de la recepción se van al cerrar
  el día". **El cliente revisa** la reserva de un grupo que pidió pasar del 6
  al 19 de diciembre y sigue anotada el 6.
- **Ningún aviso sobrevive a lo que avisa** (23-12-2026, lo pidió el cliente:
  *"quiero que revises todos los avisos… establecer una regla de revisión"*):
  se revisaron todos los avisos del panel y diez seguían saliendo cuando ya no
  se podía hacer nada (cupo, exclusividad y condiciones pedidas de un día
  pasado o de una cotización perdida, *falta ganarla* de un evento pasado, el
  saldo de una mesa ya cobrada…). Regla nueva en `CLAUDE.md`, con su lista
  (`CUANDO_SE_VA`, `lib/vigenciaAvisos.ts`) y su prueba. Dos avisos nuevos:
  *⚠ pagó y su evento ya pasó* y, para quien paga, *≠ diferencia por revisar*.
  Ninguna llamada más a Google, ningún permiso ni columna. **PR #541, mergeado
  el 23-12-2026** con el *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "Ningún
  aviso sobrevive a lo que avisa".
- **Los skills, al día y también para proyectos nuevos** (23-12-2026, lo pidió el
  cliente: *"cuando abro un nuevo chat no tengo que explicarlo todo"*): skill
  nuevo `como-trabajamos` (la conducta general; reemplaza a
  `cultura/CLAUDE-usuario.md`) y, en `ritual-de-trabajo`, cómo se prueba con
  Playwright y el *¿mergeo?* en selección múltiple. **Para otros
  proyectos y clientes, la fuente es un repo privado del cliente**,
  `Yodakoba/base-de-trabajo` (los mismos cinco, sin datos de Brasas): falta que
  lo conecte en sus cuentas de Claude (Personalizar → Plugins) y comprobar cada
  cuánto se actualiza en la privada. PR #543 (mergeado) y #544.
  Ver `CLAUDE.md`, "La cultura de trabajo…".
- **Las ventas de Fudo del mes, en Drive cada noche** (23-12-2026, lo pidió
  el cliente para armar el resultado operacional sin bajar archivos; eligió
  *"Sí, así"*): la tarea nueva `/api/fudo/mes` deja `Fudo AAAA-MM.xlsx` en la
  carpeta *Datos para el informe* de la unidad de comprobantes, con las hojas
  y columnas del exporte de Fudo; un archivo por mes que se reemplaza, y del 1
  al 5 también el del mes anterior. Solo lee de Fudo. Una lectura de Google por
  corrida; ningún permiso ni columna. **PR #542, mergeado el 23-12-2026**
  con el *"mergea"* del cliente. Probado en la versión de
  prueba: noviembre dio 225 ventas, $45.525.110 y 2.585 adiciones, igual al
  exporte de Fudo venta por venta (la primera versión dejaba fuera 94: los
  ítems que otro ítem nombra en `subitems`). **La unidad de comprobantes se
  muda a la cuenta de Koba en asadosycorderos.cl** (lo decidió el cliente el
  mismo día): producción guarda en *Comprobantes y datos PRODUCCION* y la
  versión de prueba en su propia unidad, las dos de Koba; lo viejo sigue en la
  unidad de lopirque.cl hasta moverlo (pendiente 21). **Lo que sigue: la cuenta
  robot del panel, a un proyecto de Google Cloud nuevo de Koba** (decidido el
  mismo día; pendiente 22). Ver
  `panel/CLAUDE.md`, "Las ventas de Fudo del mes, en Drive cada noche".
- **El permiso de Drive del panel, a lo que se le comparte** (23-12-2026, el
  primer paso para mudar la cuenta del panel a un proyecto de Google Cloud de
  Koba; pendiente 22): `drive.file` pasa a `drive`, para que una cuenta de
  otro proyecto siga abriendo los comprobantes guardados. Con la cuenta de
  siempre no cambia nada. **PR #545, mergeado el 23-12-2026.** Ver
  `panel/CLAUDE.md`, "La cuenta del panel, a un proyecto de Google Cloud de
  Koba".
- **La cuenta del panel ya es la del proyecto de Koba** (23-12-2026, el
  mismo día): Koba creó el proyecto y su cuenta de servicio, y le compartió
  las cuatro planillas y sus dos unidades. En Vercel las dos variables eran
  *Sensitive*, que no se editan ni admiten un valor aparte para una rama, así
  que se borraron y se crearon de nuevo, **para Production y Preview a la
  vez**, y Redeploy de producción. Comprobado: `verificar.sh` 15 de 15, la
  planilla responde sin caché, y `/api/fudo/mes?mes=2026-11` dejó *Fudo
  2026-11.xlsx* en *Comprobantes y datos PRODUCCION*, escrito por la cuenta
  nueva (lo dice Drive). **El calendario no se le compartió**: no se usa (lo
  dijo el cliente); si falla, el panel lo anota y sigue. **Un comprobante
  viejo todavía no abre en producción** (lo probó el cliente): falta sumar la
  cuenta nueva a la unidad vieja de lopirque.cl, y lo hace el cliente el
  24-12-2026. Hasta entonces no se pierde nada: los archivos siguen ahí, falta
  el permiso. Lo que queda, en el pendiente 22.
- **🔗 Unir reservas** (26-12-2026, lo pidió el cliente por la anfitriona y la
  encargada de turno; eligió con alternativas): dos o más reservas del mismo día
  se reciben, se sientan y se cierran como una en la Recepción y en la página
  del día. Cada una conserva su pedido y su pago, y se separan de un toque. El
  panel sugiere las del mismo nombre o teléfono; nunca une solo. El valor final
  se reparte y la suma es el total de Fudo. Columna nueva al final de
  `Reservas`: `Unida con`. Ningún permiso. **PR #549, mergeado el
  26-12-2026** con el "mergea" del cliente; `verificar.sh` dio 15 de 15 después.
  **Falta verlo con una mesa de Fudo de verdad.** Ver `panel/CLAUDE.md`,
  "🔗 Unir reservas".
- **🗑 Eliminar, para la anfitriona** (26-12-2026, lo pidió el cliente: alguien
  que ella anotó a mano termina reservando por la página y la primera *"queda
  flotando"*; eligió que se borre de verdad): solo la que anotó ella, a mano, de
  hoy en adelante y sin plata anotada; en la Recepción y en la página del día.
  Ningún permiso ni columna. **PR #551, mergeado el 26-12-2026** con el
  *"mergea"* del cliente; `verificar.sh` dio 15 de 15 después. Ver `panel/CLAUDE.md`, "🗑 Eliminar, para la
  anfitriona".
- **🏷 El descuento con que llega una reserva de Shopify, en rojo** (26-12-2026,
  lo pidió el cliente para la anfitriona): *Tradiciones llega con el 15% de
  descuento incluido*, en la Recepción, la página del día y la caja *En Fudo*;
  y *Solo reservar* con descuento ya no manda a cobrar el precio de lista.
  Columna nueva al final de `Reservas`: `Descuento de la tienda`. Las de antes
  se completan con la revisión de la mañana o *Revisar Shopify ahora*. **PR
  #553, mergeado el 26-12-2026** con el *"mergea"* del cliente; `verificar.sh`
  dio 15 de 15 después. **Falta verlo con un pedido real con descuento** (se
  probó con pedidos simulados). Ver `panel/CLAUDE.md`, "🏷 El descuento con que llega…".
- **Lo que sigue**: lo de después del lanzamiento (pendientes 5, 7, 9 y 10 de
  la sección 7).
- **El cliente mira el panel en su notebook y va mandando fotos** de lo
  que quiere más junto o más alineado. Preguntó
  por qué tenía que pedir él cada revisión: desde ese día **`npm run
  ventanas` mide cada ficha y cada ventana y es parte de `npm run
  revisar`** (sección 8). Lo que queda está en el pendiente 2 (sección 7).
- Lo que falta antes y después del lanzamiento está en la sección 7, en
  orden.

---

## 1. El sistema

**Brasas de Lo Pirque** es un restaurante campestre y centro de eventos en
Pirque (Región Metropolitana, Chile). Abre al público **sábados y domingos
desde las 13:00** (una sola jornada, sin bloques de hora) y hace eventos
privados: empresas, agencias de turismo, matrimonios.

### Para quién

| Público | Por dónde entra | Cómo cierra |
|---|---|---|
| Visitas particulares (familias, grupos chicos) | Sitio público, `reservas.html` | **Reserva y paga en Shopify**, no por WhatsApp. Es el objetivo comercial del sitio |
| Empresas, agencias, municipalidades | Landings: socios comerciales, promociones, dossier | WhatsApp de Eventos → un vendedor cotiza en el panel |
| El equipo interno (anfitriona, encargados, pagos, gerencia, vendedores) | El panel, con cuenta y rol | — |
| Trabajadores y colaboradores externos | Su **link personal** (`/mi/<token>`) y la planilla semanal (`/semana/<token>`) | Sin cuenta |

Hay **dos WhatsApp, distintos a propósito**: Reservas `+56 9 4009 6228`
(público) y Eventos `+56 9 3385 8575` (empresas). No se unifican.

### Dos entregables en un repo

1. **El sitio** (raíz del repo): HTML y CSS planos, sin build, en tres
   idiomas (español en la raíz; `en/` y `pt/` generados). Diez páginas:
   `index`, `experiencias`, `actividades`, `eventos`, `reservas`, `404`,
   `contacto` (redirige a reservas), y tres landings de empresa:
   `landing-afiliados` (socios, con comisiones), `promociones` (con 11% de
   descuento) y `dossier` (para una empresa que cotiza), cada uno con su PDF.
2. **El panel** (`panel/`): Next.js en Vercel, sobre una planilla de Google
   del cliente. Es el sistema de reservas propio: **Shopify cobra, el panel
   agenda.**

### Los módulos del panel

| Módulo | Pantallas | Qué hace | Detalle en `panel/CLAUDE.md` |
|---|---|---|---|
| **Reservas y calendario** | `/` (calendario), `/dia/<fecha>`, `/recepcion` | Días abiertos con su cupo, reservas de Shopify y a mano, estado del pago, sobrecupo, la caja *Cómo ingresarla en Fudo*, la mesa (agregados y valor final), rectificación, recepción de la anfitriona (*Llegó / No vino*) | "Las reservas en el panel", "Quien paga tiene preferencia", "La mesa", "El rol de anfitrión" |
| **Cotizaciones** | `/presupuestos` (menú *Cotizaciones*), `/clientes`, `/presupuesto/<token>`, `/contrato/<token>` | Fichas de clientes, cotización en 5 pasos, alternativas A/B/C, cobros con comprobante en Drive, contrato, ganar → reserva | "Los presupuestos", "Las cotizaciones" y siguientes |
| **Vendedores y socios comerciales** | `/vendedores` | Ficha por vendedor o socio, comisión por etapas + bono + monto por evento, la parte del vendedor cuando viene con socio, documento (boleta o factura), resumen | "El equipo de ventas", "Los socios comerciales" |
| **Equipo y turnos** | `/equipo`, `/turnos` | Trabajadores, puestos con regla *uno cada N personas*, planificar el día, *Vino / No vino*, cerrar y corregir el día, planilla semanal | "El equipo de trabajadores (panel)" |
| **Actividades extras** | `/extras` | Colaboradores externos (show ecuestre, castillo inflable, pintacaritas…), agendar, confirmar, ajustes | "Las actividades extras" (dentro de equipo) |
| **Propinas** | Ventana del día | El encargado escribe el total del día y el panel lo reparte | "La propina" |
| **Informe y pagos** | `/informe` | Sueldos, propinas, comisiones; pagos registrados; boletas; transferencia masiva; planillas descargables; ajuste desde la tarjeta | "El informe, ordenado y más compacto", "Pagar: sueldo y propina por separado" |
| **Boletas** | Informe y link personal | Cuánto boletear en bruto y en neto, con la retención del año | "La boleta: cuánto boletear" |
| **Estadísticas** | `/estadisticas` | De reservas y del equipo (sueldos por puesto, propinas, ventas) | "Las estadísticas de reservas", "Las estadísticas del equipo" |
| **Administración** | `/config`, `/usuarios` (*Cuentas*), `/bitacora`, `/menus` (*Productos*) | Configuración por secciones, cuentas y roles, bitácora, catálogo, *Ver como*, bandeja de aprobaciones, *Dejar la base en cero* | "La página de Configuración", "Cuentas con nombre y sesión", "La bitácora" |
| **Ayuda** | `?` de cada pantalla, `?` chicos, misiones con capturas, botón 💬 Comentar | Se explica sola; las fotos se rehacen con un script | "El panel se explica solo", "Las misiones de la ayuda" |

---

## 2. Arquitectura y stack

### El repo

**`ayc-y-blp/aycyblp`**, rama por defecto `main`. **Es público a propósito**
(decidido el 19-11-2026): todo lo que se escribe acá lo puede leer
cualquiera. **Nunca una clave, un dato de un cliente ni algo que el negocio
no quiera mostrar.** `main` está protegida (no se borra ni se reescribe),
**sin aprobaciones ni chequeos obligatorios**, a propósito.

```
/                       el sitio público (HTML plano, sin build)
├── index.html … dossier.html   las páginas en español: la fuente de verdad
├── en/  pt/            GENERADAS por tools/traducir.py: no se editan
├── assets/
│   ├── css/site.css, tema.css   estilos del sitio y la vista diurna
│   ├── js/reserva.js   calendario y carrito de Shopify (CONFIG al inicio)
│   ├── js/idioma.js    sugerencia de idioma
│   ├── js/tema.js      recuerda Diurno / Nocturno
│   └── imgs/ imgs2/ gallery/    fotos reales del negocio
├── precios.json        TODOS los precios del sitio, en un solo lugar
├── traducciones/       en.json y pt.json (llave = el texto en español)
├── tools/
│   ├── traducir.py     genera en/ y pt/, los ?v=, los precios y sitemap.xml
│   ├── publicar_sitio.sh   Build Command del sitio en Vercel (lista PUBLICO)
│   └── dossier_pdf.mjs genera dossier.pdf y socios.pdf en los tres idiomas
├── robots.txt, sitemap.xml
├── migracion-team/     variables de Vercel, verificar.sh, entorno
├── backend/README.md   por qué se jubiló el Apps Script
└── panel/              la aplicación Next.js
    ├── vercel.json     las cinco tareas diarias (crons)
    ├── src/app/        páginas (una carpeta por pantalla) y api/
    ├── src/components/ componentes React ('use client')
    ├── src/lib/        lógica pura y acceso a la planilla (con pruebas)
    ├── src/middleware.ts   autentica; cada ruta autoriza
    ├── pruebas/        letra-chica, lecturas, webhook, ajuste, playstation,
    │                   capturas-ayuda.mjs y el panel de ejemplo (ejemplo/)
    └── public/ayuda/   las capturas de las misiones y puntos.json
```

### Vercel (equipo *Ayc y Blp*, plan pagado)

| Proyecto | Sale de | URL | Notas |
|---|---|---|---|
| **`landing-pirque`** (el panel) | Root Directory `panel`, Next.js | `landing-pirque-alpha.vercel.app` y `panel.brasasdelopirque.cl` | Las 18 variables. Las dos direcciones sirven; los links que el panel copia salen de `window.location.origin` |
| **`brasas-sitio`** (el sitio) | La raíz, preset *Other*, Build Command `bash tools/publicar_sitio.sh` | `brasas-sitio.vercel.app`; `brasasdelopirque.cl` desde el lanzamiento | Ninguna variable. El script escribe `.vercel/output` con **la lista de lo público** (`PUBLICO`) y las redirecciones 301 del sitio viejo |

- **Cada PR dispara dos chequeos**, `Vercel – landing-pirque` y
  `Vercel – brasas-sitio`, y cada uno trae su versión de prueba (preview).
  **Se espera a que los dos digan `success`** antes de mergear.
- **Cinco tareas diarias** (`panel/vercel.json`, protegidas por
  `CRON_SECRET`, solo en Production): `/api/fudo/mes` 05:37 UTC (las ventas de
  Fudo del mes, a Drive), `/api/fechas/regla` 08:23 UTC (abre los días de la
  regla), `/api/shopify/sincronizar` 09:17 UTC (reconciliación de pedidos),
  `/api/crm/publicar` 11:41 UTC (con el CRM apagado, retira lo que se había
  publicado allá) y `/api/avisos/programados` 21:07 UTC (los avisos al
  celular).
- **GitHub Pages** también publica el repo entero en
  `ayc-y-blp.github.io/aycyblp/`: es para revisar, no para clientes.

### El dominio (Cloudflare)

El DNS de `brasasdelopirque.cl` se edita en **Cloudflare** (NIC Chile solo
registra). Todo lo que apunta a Vercel o Shopify va con **nube gris (DNS
only)**. Los 5 MX y 2 TXT de Google (el correo) **no se tocan nunca**.

| Registro | Hoy | Desde el lanzamiento |
|---|---|---|
| `@` | A a Shopify | CNAME a Vercel (el valor está en `CLAUDE.md`, "El dominio en Cloudflare") |
| `www` | CNAME `shops.myshopify.com` | CNAME a Vercel; Vercel lo redirige a la raíz (el sitio va **sin www**) |
| `panel` | CNAME a Vercel | igual |
| `tienda` | CNAME `shops.myshopify.com` | igual; pasa a ser el **dominio principal** de la tienda |

### Google Sheets como base de datos

**Una planilla por empresa** (`GOOGLE_SHEET_ID`), leída y escrita por una
cuenta de servicio. **Production usa la planilla real; Preview, una copia
llamada "Pruebas"**, para que una versión de prueba nunca escriba en lo
real. Los parámetros del negocio viven en la pestaña `Config`, no en Vercel.

**Reglas de la planilla que no se rompen**:

- **Las columnas se leen por nombre**, sin distinguir mayúsculas ni tildes;
  los nombres de pestaña se resuelven una vez (`nombreReal()`). Las columnas
  nuevas **van al final** y se agregan solas (`asegurarColumna()`,
  `asegurarHoja()`).
- **Las fechas son texto `AAAA-MM-DD` de punta a punta**, nunca `Date`.
- **60 lecturas por minuto para todo el panel** (sección 9).
- `/api/diagnostico` dice columna por columna qué falta.

| Pestaña | Una fila es | Columnas clave | Se relaciona con |
|---|---|---|---|
| `Reservas` | una reserva | `ID Orden` (id de Shopify, `MANUAL-…` a mano), `Fecha Reserva`, `Nombre`, `Email`, `Teléfono`, `Menú`, `Personas`, `Monto`, `Tipo Pago` (solo Shopify: *Pago directo / Solo reserva*), `Estado Pago Shopify` (`paid`, `pending`, `partially_paid`, `cancelled`, `refunded`, `voided`), `Asistencia`, `Nota de pago`, `Abonado`, `Se cayó por cupo`, `Anotada por`, `Pago anotado`, `Pago revisado`, `Agregados`, `Valor final`, `Mesa cerrada`, `Cobrado en el local`, `Comprobante del cobro`, `Cobro cerrado`… | `Fechas Hábiles` por fecha; `Presupuestos.ID Reserva` |
| `Fechas Hábiles` | un día del calendario | `Fecha`, `Capacidad Máx`, `Hora Apertura`, `Estado` (*Abierta / Privada / Privada exclusiva / Cerrada*), `Notas`, `Cupo pedido` | `Reservas`, `Turnos`, `Actividades` por fecha |
| `Config` | un parámetro | `Clave` · `Valor` (días que se abre, cupo, vigencia, descuentos, anticipo, mínimo del show, datos de la empresa, carpeta de Drive…) | todo |
| `Menús` (pantalla *Productos*) | un producto del catálogo | `Menú` (nombre, **igual que en Shopify**), `Precio en línea`, `Precio en el local`, `Tipo` (*Menú / Extra / Arriendo / Show*), `Sitio público`, `Cotización`, `Cobro`, `Precio cotización`, `IVA`, `Moneda`, `Activo`, `Bono vendedor`, `Costo`, `Lo cobra`, `Descripción`, `Bebestibles` | Reservas (por nombre), líneas de cotización |
| `Clientes` | una ficha | `ID` (`C-0001`), `Nombre`, `Empresa del cliente`, `RUT`, `Domicilio`, `Teléfono`, `Correo`, `Giro`, `Creado por` | `Presupuestos.ID Cliente` |
| `Presupuestos` | una cotización (o una alternativa) | `ID`, `Fecha`, `Estado`, `Válido hasta`, `Token`, `ID Reserva`, `ID Cliente`, `Invitados`, `Grupo` (las alternativas comparten grupo), `Descuento total`, `Documento`, `Anticipo %`, `Anticipo monto`, `Saldo días antes`, `UF`, `Exclusivo`, `Exclusividad`, `Contrato firmado`, `Enviada`, `Comisión vendedor`, `Socio comercial`, `Comisión socio`, `Show bajo el mínimo`, `Recontactar el`, `Redactar antes del`, `Origen` (*Sitio · …*), `Aviso del sitio visto`, `Otras empresas coordinadas`, `Promoción` (la aplicada, su ID), `Otros links`, `Historial de estado` (`Borrador 2026-12-16 | Enviada 2026-12-18`, desde el 16-12-2026), `Creado por`… | `Presupuesto Líneas`, `Cobros`, `Clientes`, `Reservas`, `Notas` |
| `Presupuesto Líneas` | una línea de una cotización | `ID Presupuesto`, `Concepto`, `Cantidad`, `Precio unitario`, `Personas`, `Descuento`, `IVA`, `Precio UF`, `Lo cobra` (otra empresa: va aparte del total), `Descripción` y `Bebestibles` (qué incluye en esta cotización; en blanco, el texto del sitio) | `Presupuestos` |
| `Cobros` | un pago de una cotización o de una reserva anotada a mano | `ID`, `ID Presupuesto`, `Fecha de pago`, `Concepto` (texto libre: *1º anticipo*, *Pago final*…), `Monto`, `Medio`, `Comprobante` (id en Drive), `Revisado por`, `Revisado`, `ID Reserva` (desde el 02-12-2026: el pago de una reserva a mano) | `Presupuestos`, `Reservas` |
| `Puestos` | un puesto | `Puesto`, `Uno cada N personas` | `Turnos`, `Trabajadores` |
| `Trabajadores` | una ficha | `Nombre` (es la identidad), `Puesto habitual`, `Activo`, `Token de acceso`, `Modalidad` (*por turno / contratado*), `Pago por jornada`, `Valor hora extra`, `Participa en propina` (en blanco = sí), `Nota de pago` (datos bancarios), `Por confirmar`, `Pago jornada preparación` | `Turnos.Trabajador` por nombre |
| `Turnos` | una persona un día | `Fecha`, `Trabajador`, `Puesto`, `Asistencia` (*Sí / No* / en blanco = sin marcar), `Modalidad`, `Propina` (su parte), `Pago jornada`, `Horas extra`, `Valor hora`, `Ajuste` (varios con `\|`: `-20000\|5000`), `Motivo del ajuste` (`Adelanto · Transferencia\|Feriado`) | `Trabajadores`, `Cierres` |
| `Ajustes sueltos` | un ajuste fuera de turno | `ID`, `Fecha`, `Trabajador`, `Monto`, `Motivo`, `Anotado por`, `Cuándo` | se suma al informe como un turno sin día |
| `Cierres` | un día cerrado | `Fecha`, `Cerrado por`, `Cuándo` | un día cerrado no se edita: se corrige, y la lista de lo que cambió queda en la bitácora |
| `Colaboradores` | un colaborador externo | `Nombre`, `Actividad`, `Activo`, `Monto habitual`, `Nota de pago`, `Token de acceso`, `Por confirmar` | `Actividades` |
| `Actividades` | un colaborador un día | `Fecha`, `Colaborador`, `Actividad`, `Vino`, `Monto`, `Ajuste`, `Motivo del ajuste` (mismo formato que `Turnos`) | `Colaboradores` |
| `Pagos` | un pago registrado al equipo | `ID`, `Fecha de pago`, `Trabajador`, `Periodo desde`, `Periodo hasta`, `Monto`, `Concepto` (sueldo o propina), `Registrado por` | informe |
| `Boletas` | una boleta recibida | `Trabajador`, `Periodo desde`, `Periodo hasta`, `Registrado por`, `Cuándo`, `Monto neto` | informe y link personal |
| `Vendedores` | un vendedor o un socio comercial | `Usuario` (la cuenta; `S-0001` un socio, que no tiene cuenta), `Nombre`, `Tipo`, `Sueldo fijo mensual`, `Comisión %`, `Etapa 1 desde`, `Etapa 2 desde/%`, `Etapa 3 desde/%`, `Bono premium (puntos)`, `Monto por evento`, `Base comisión`, `Con socio cobra %`, `Documento`, `Impuesto`, datos de factura, `Token de acceso` | `Presupuestos.Creado por` y `Socio comercial` |
| `Usuarios` | una cuenta del panel | `Nombre`, `Usuario`, `Rol`, `Activo`, `Clave (huella)`, `Vista gerencia`, `Avisos leídos`, `Vista calendario` | `Bitácora`, permisos |
| `Notas` | una nota de un vendedor sobre una cotización (su grupo) | `ID`, `ID Presupuesto`, `ID Cliente`, `Cuándo`, `Quién`, `Medio`, `Nota`. Las leen su vendedor y la gerencia; no se borran | `Presupuestos` por grupo |
| `Promociones` | una promoción del sitio (desde el 23-11-2026) | `ID`, `Nombre`, `En el sitio` (la clave del bloque), `Activa`, `Menús`, `Menú de niños`, `Incluye`, `Se puede sumar`, `Mínimo de personas`, `Descuento` (el primer tramo), `Arriendo`, `Cotizador`, `Más tramos` (`50:15 \| 80:20`), `Mostrar en el sitio` (en blanco, sí), `Días de anticipación` (en blanco, sin plazo) | `Menús` por nombre |
| `Otras empresas` | una empresa que cobra directo algo del evento (desde el 24-11-2026) | `Nombre` (la identidad: lo usan `Menús.Lo cobra` y `Presupuesto Líneas.Lo cobra`), `RUT`, `Contacto`, `Teléfono`, `Correo`, `Qué hace`, `Activa` | `Menús` y `Presupuesto Líneas` por nombre |
| `Caja chica` | un movimiento de la caja (desde el 23-11-2026) | `ID`, `Fecha`, `Cuándo`, `Tipo` (*Saldo inicial / Cobro / Gasto / Entrega / Depósito / Compra*), `Monto`, `Detalle`, `Quién`, `Para`, `Recibido`, `Comprobante` (id en Drive), `Reserva`, `Revisado` | `Reservas` por `ID Orden` (un cobro en efectivo) |
| `Bitácora` | una acción | `Cuándo`, `Quién`, `Rol`, `Acción`, `Detalle` | — |
| `Tareas` | una tarea, un aviso o una nota de la libreta (desde el 26-11-2026) | `ID`, `Creada`, `De`, `Para` (un nombre, `rol:<rol>` o `todos`), `Qué hacer`, `Plazo`, `Enlace`, `Estado`, `Conversación`, `Cerrada por`, `Cerrada`, `Tipo` (en blanco, tarea; *Aviso*; *Nota*), `Visto por` | `Usuarios` por nombre |
| `Comentarios` | un comentario de 💬 (desde el 26-11-2026 en la planilla del panel; antes en *Gran Testeo*) | las once de siempre y `ID`, `Respondido por`, `Respuesta vista`, `Tarea` | `Tareas` por `Tarea` |

### Shopify

- **Dos tiendas**: la **real** (`lo-pirque.myshopify.com`) y la de
  **desarrollo** (`brasas-de-lo-pirque-development.myshopify.com`), que solo
  procesa pagos de prueba. **La real solo en las direcciones reales.**
- **El sitio usa la Storefront API** (versión `2026-10`) desde
  `assets/js/reserva.js`: `CONFIG.tiendas.real` y `.prueba`, cada una con
  dominio, token **público** de Storefront e IDs de variante por menú y
  modalidad; `tiendaDeEstaPagina()` elige por `location.hostname` contra
  `CONFIG.direccionesReales`. **Un token de Admin API jamás va en el sitio.**
- **Ocho variantes por tienda**: 4 menús (Tradiciones, A Brasas abiertas,
  Niños, Pequeños) × 2 modalidades (*Pago directo* = paga en línea, más
  barato; *Solo reserva* = paga en el local). **La fecha no es una
  variante**: viaja como propiedad de línea `_booking_date` (y
  `_cowlendar_date`, que se mantiene a propósito).
- **El panel usa la Admin API** (`read_orders`) para la reconciliación y
  *Revisar Shopify ahora*: en la tienda real, con `SHOPIFY_CLIENT_ID` +
  `SHOPIFY_CLIENT_SECRET` pide un token de 24 h (`tokenDeAcceso()` en
  `lib/admin.ts`); en Preview, el token fijo `SHOPIFY_ADMIN_TOKEN`.
- **Webhooks** `orders/create`, `orders/updated` y `orders/cancelled` a
  `/api/shopify/webhook`, firmados con HMAC (`lib/firma.ts`) con el secreto
  de *Notificaciones → Webhooks* (no el de la app).
- **Quién paga cómo lo decide el checkout**: una regla de la tienda oculta
  los medios de pago según el SKU (`pago-directo-<menú>` /
  `solo-reserva-<menú>`). Si deja de aplicar no avisa; la señal es una fila
  *Pago directo / por pagar* en el panel.
- **El checkout sale en español para todos** (`es-us`), lo fija la tienda.

### Otras integraciones

| Qué | Para qué | Dónde |
|---|---|---|
| Google Calendar | El panel anota las reservas como eventos (opcional, `GOOGLE_CALENDAR_ID`) | `lib/google-calendar.ts` |
| Google Drive | Comprobantes de pago y contratos firmados, en una unidad compartida del Workspace, carpeta en `Config` (`drive_comprobantes`); alcance `drive.file`; nunca por link público | `lib/drive.ts` |
| UF del día | Productos en UF en las cotizaciones (api.boostr.cl, respaldo mindicador.cl, se guarda 6 h solo un valor bueno) | `lib/uf.ts`, `lib/ufRed.ts`, `/api/uf` |
| Pronóstico | MET Norway (`api.met.no`), con cita de la fuente y User-Agent | `lib/clima.ts` |
| CRM del socio | **Apagado desde el 10-11-2026** (`CRM_APAGADO` en `lib/crm.ts`); el código queda | `lib/crm.ts`, `lib/crm-escribir.ts` |
| Fudo | El sistema de caja del restaurante. El panel dice cómo ingresar cada reserva (`lib/fudo.ts`) y, con `FUDO_API_KEY`/`FUDO_API_SECRET`, trae la venta de la mesa y carga la reserva en ella (desde el 01-12-2026, PR #416) | `lib/fudoVentas.ts`, `lib/fudoApi.ts`, `FudoMesa` |
| WhatsApp | Enlaces `wa.me` / WhatsApp Web con el mensaje firmado (`saludoAlCliente()`) | `lib/contacto.ts`, `BotonWhatsApp` |

### Variables de entorno del panel (nombres, sin valores)

Los valores están en la bóveda de la empresa y en Vercel → `landing-pirque`
→ Settings → Environment Variables. **Nunca en el chat ni en el repo.** El
detalle de cada una (qué es, en qué entorno, cómo recuperarla) está en
`migracion-team/variables-vercel.md`.

| Variable | Production / Preview |
|---|---|
| `GOOGLE_SHEET_ID` | planilla real / copia "Pruebas" |
| `GOOGLE_SHEET_ID_PRODUCCION` | — / la planilla real, **solo para leerla** (opcional, desde el 24-11-2026: *Traer los datos de producción a la prueba*) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` | iguales |
| `GOOGLE_CALENDAR_ID` | solo Production (opcional) |
| `PANEL_USUARIO`, `PANEL_CLAVE` | iguales (administrador de emergencia; cambiar la clave cierra todas las sesiones) |
| `SESION_SECRETO` | igual (firma las sesiones) |
| `PANEL_ENCARGADO_USUARIO`, `PANEL_ENCARGADO_CLAVE` | opcionales, de antes de las cuentas |
| `SHOPIFY_DOMINIO` | tienda real / tienda de desarrollo. **(Por confirmar)** que en Production ya diga `lo-pirque.myshopify.com`: debía ponerse justo antes del merge del PR #283 |
| `SHOPIFY_VERSION` | `2026-10` |
| `SHOPIFY_ADMIN_TOKEN` | no se usa en la real / token de la tienda de desarrollo |
| `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` | solo Production (app *Reservas Pirque* del Dev Dashboard) |
| `SHOPIFY_WEBHOOK_SECRET` | secreto de la real / de la de desarrollo |
| `CRON_SECRET` | igual |
| `COMENTARIOS_SHEET_ID` | solo Production. **Desde el 26-11-2026 solo sirve para traer una vez los comentarios viejos de *Gran Testeo***: los nuevos van a la planilla del panel. Después se puede borrar |
| `FUDO_API_KEY`, `FUDO_API_SECRET` | las mismas en los dos (desde el 01-12-2026; sin ellas, Fudo queda apagado; una versión de prueba solo lee) |
| `FUDO_NOMBRES` | opcional, solo Production: con `si`, el panel pone el nombre de la reserva en su mesa abierta de Fudo (desde el 08-12-2026). Hoy no está puesta |
| `FUDO_CARGA` | opcional, solo Production: con `si`, el panel puede cargar una reserva en su mesa de Fudo. Hoy no está puesta |
| `CRM_API_KEY` | solo Production (opcional; el CRM está apagado) |
| `VAPID_PUBLICA`, `VAPID_PRIVADA` | opcionales (desde el 18-12-2026): las llaves de los avisos al celular. Sin ellas, el panel las crea y las guarda en la pestaña `Llaves de avisos` de cada planilla. Hoy no están puestas |

El proyecto del sitio no lleva variables: es estático.

---

## 3. Flujos críticos

### A. Una compra en Shopify se vuelve reserva

1. **El calendario del sitio** (`reservas.html` + `reserva.js`) pide las
   fechas a `/api/publico/fechas` del panel. El contrato es **chico a
   propósito** y no se engorda: `{ fecha, quedan, pocos, quedanPagando }` y
   un `error` si algo falló. `quedanPagando` es lo que queda para quien paga
   ahora (puede ser más que `quedan`). El recorte vive en `lib/publico.ts`.
2. **El formulario**: **un solo contador de adultos** y una casilla que sube
   a todos a *A Brasas abiertas* (bar abierto: no se puede servir a 2 de 5),
   más niños y pequeños, que nunca suben. Dos botones con su total:
   *Pagar ahora $X* / *Solo reservar $Y*. Los precios de las filas los
   escribe `traducir.py` desde `precios.json`.
3. **`cartCreate`** contra la tienda de esa dirección, una línea por menú
   con cantidad > 0, cada una con `_booking_date` y `_cowlendar_date`.
   Redirige al `checkoutUrl`.
4. **El checkout de Shopify** cobra (o deja *pago en el local*, según el SKU).
5. **El webhook** llega a `/api/shopify/webhook`: verifica la firma (401 si
   no calza); **si el pedido no trae `_booking_date` lo descarta antes de
   leer la planilla** y deja una línea en los registros de Vercel (así se
   ignoran los pedidos del sitio viejo). Si la trae, `aReserva()` arma la
   fila: el menú por el nombre del producto (`canonizar()`), la modalidad por
   la variante (`tipoPagoDe()`), el estado por `financial_status`, el
   teléfono de los cuatro lugares posibles (`telefonoDe()`). **El `ID Orden`
   es el id del pedido y evita duplicados.**
6. **La reconciliación diaria** (`/api/shopify/sincronizar`, también el botón
   *Revisar Shopify ahora*) rellena lo que un webhook haya perdido.
7. **El cupo**: `ocupaLugar()` (todo menos cancelada, reembolsada, anulada o
   *Se cayó por cupo*) descuenta del día; `tienePrioridad()` (pagada o
   abonada) define `quedanPagando`. **Una reserva sin pagar queda sujeta a
   espacio**: si un pago entra encima, el día queda en **sobrecupo** y
   alguien decide en la página del día entre *Ampliar el cupo* o *Soltar* una
   sin pagar.
8. Si está configurado, el panel crea el evento en Google Calendar.

**Reserva a mano**: desde el panel, con `ID Orden = MANUAL-…`; sin
modalidad (eso es solo de Shopify), con estado *Pagada / Abonada / Por
pagar*, monto sugerido desde `Menús` y editable.

### B. Una cotización de un vendedor se vuelve reserva

1. **Paso 1 · Cliente**: buscar la ficha o crearla (nombre + teléfono o
   correo); el servidor avisa si hay parecidos por RUT, teléfono o correo.
2. **Paso 2 · Evento**: fecha (o *todavía no hay día exacto*), invitados con
   − y +, tipo. Al seguir se crea la cotización y desde ahí **se guarda
   sola**.
3. **Paso 3 · Productos**: del catálogo (`Menús` con *Cotización = sí*), en
   dos filas: Menús (son gente) y Extras y arriendo. El precio se propone y
   se negocia; descuento por línea y sobre el total; IVA estándar (líneas en
   neto, abajo neto, IVA 19% y total). Reglas en `prepararLineas()`
   (`lib/cotizar.ts`), la misma función en pantalla y servidor: un producto
   va una sola vez, solo los Menú suman personas, el show va incluido a $0 en
   un día público y con mínimo $100.000 + IVA en un privado bajo 25 personas.
   Con arriendo pregunta si el día es **exclusivo**.
4. **Paso 4 · Envío**: documento (boleta, factura o sin documento),
   condiciones (anticipo 30% y saldo 3 días antes por defecto, editables),
   cobros del cliente con comprobante a Drive (los revisa pagos), mandarla
   por WhatsApp o correo → *Enviada*, y desde ahí corre la vigencia (15
   días). **Solo lo mandado cuenta como gente posible en el calendario
   principal**, y **nunca ocupa cupo**.
5. **Paso 5 · Contrato**: datos legales, horario, Ley 20.393, acuerdos,
   cambios de fecha y cancelación; se imprime desde `/contrato/<token>`, se
   firma en papel y **se sube el firmado** a Drive.
6. **Ganar** (`/api/presupuestos/convertir`): pide anticipo pagado **o**
   contrato firmado (`puedeGanar()`); sin ninguno de los dos pregunta en
   serio y la reserva nace *sujeta a espacio*. Comprueba el cupo
   (`cupoParaGanar()`) y la exclusividad. **Escribe primero la reserva y
   después el vínculo** (`ID Reserva`): si falla lo segundo, se ve doble y se
   nota; al revés, la gente desaparecería sin que nadie se entere. La reserva
   (`reservaDesdePresupuesto()`) lleva el **total negociado**, solo las
   líneas con personas en `Menú`, y su estado sale de los cobros
   (`pagoPorCobros()`). Abre el día si hace falta (como privado). Las otras
   alternativas pasan a *No elegida* y sus cobros a la ganadora.
7. **Después**: editar la ganada reescribe su reserva
   (`sincronizarReserva()`); esa reserva **no se edita a mano** salvo lo del
   día. Cancelar calcula la devolución; *Corregir la ganada* deshace.
8. **En la recepción y la página del día**, la caja *Cómo ingresarla en Fudo*
   muestra lo acordado línea por línea con su valor en Fudo con IVA.

Estados: **Candidato → Borrador → Enviada → Negociación → Ganada / Perdida
(con motivo) / No elegida**; *Vencida* se deduce de la fecha.

### C. Cómo se calcula lo de cada trabajador

- **Un turno** (`pagoDe()` en `lib/equipo.ts`): si vino, **jornada** (cero
  si es contratado) **+ horas extra × valor hora + ajustes**, nunca bajo
  cero. Sin marcar o *No vino*, cero. Un ajuste fuera de turno
  (`Ajustes sueltos`) suma tal cual, también negativo.
- **Un extra**: su monto más sus ajustes, si vino.
- **La propina** (`repartirPropina()`, la regla vive solo ahí): el encargado
  escribe el **total del día** y se reparte **en partes iguales entre quienes
  vinieron y participan** (`Participa en propina`, en blanco = sí; quien no
  tiene ficha participa). **Hasta el último peso**: el resto va de a un peso a
  los primeros. **Se guarda la parte de cada uno en su turno**, no el pozo.
  **La propina no es sueldo**: no entra en `pagoDe()` ni en el costo del día,
  va en su columna, y nunca en la boleta.
- **Cerrar el día** lo congela; después se corrige: el panel arma la lista
  de lo que cambió, se confirma con una casilla y queda en la bitácora.
- **El informe** suma por periodo (día, semana, mes, rango); **pagos**
  registra lo transferido (`Pagos`, sueldo y propina por separado) y marca
  boletas.
- **La boleta** (`lib/boletas.ts`): el neto es el sueldo o servicio sin
  propina; **un *Adelanto* no la baja**, lo demás sí; el **bruto** es
  `neto ÷ (1 − tasa)` redondeado hacia arriba, con la tasa de la **Ley
  21.133 del año en que se emite** (15,25% en 2026, 16% en 2027, 17% desde
  2028). Una boleta cubre días, así que se puede boletear por semana o por
  mes. Un contratado no tiene caja; un socio factura con IVA.

### D. Cómo se calcula una comisión

`comisionDe()` en `lib/vendedores.ts` (modelo A, elegido por el cliente):

```
comisión = % de la etapa × base del evento
         + puntos de bono × base de las líneas de productos con "Bono vendedor"
         + monto por evento
```

- **Etapas por personas del evento**: rige la más alta que alcance. Bajo
  el *desde* de la etapa 1 no hay comisión.
- **La base** es el neto (sin IVA) o el total, según la ficha. Va en %, así
  que un descuento baja la comisión.
- **Con un socio comercial**: el socio cobra **su comisión completa**,
  aparte, según su trato (de partida **5% desde 22 personas, 10% desde 55 y
  15% desde 77, sobre el neto**); el vendedor cobra **un % de su propia
  comisión** (`Con socio cobra %`, 50% de partida).
- **Se congela** cuando el cliente terminó de pagar **y pagos revisó los
  cobros** (`congelarComision()`), en `Comisión vendedor` / `Comisión socio`
  con la frase de cómo se calculó. Desde ahí no cambia aunque cambie la
  ficha.
- El **sueldo fijo mensual** entra a fin de mes. Se paga desde el informe,
  con boleta o factura según el documento de la ficha.

---

## 4. Lo que se hizo en esta conversación (19 al 21-11-2026)

### Mergeado a `main`

| PR | Qué |
|---|---|
| #262, #263 | Migración: el repo pasó a `ayc-y-blp/aycyblp`, el panel al equipo *Ayc y Blp* de Vercel (pagado), `main` protegida |
| #264 → #267 | **Incidente**: un `.vercelignore` en la raíz dejó el panel en 404 de 16:59 a 17:41 UTC; se retiró de urgencia. Lección en sección 6 |
| #265 | El sitio abre en la **vista diurna** |
| #266, #268 | El sitio como proyecto propio `brasas-sitio`, con `tools/publicar_sitio.sh` y dos chequeos por PR |
| #269, #272 | Variables del panel separadas por entorno (Preview contra la planilla "Pruebas") y el secreto de los webhooks |
| #270 | El repo queda público, a propósito |
| #271 | Redirecciones 301 de las direcciones del sitio viejo |
| #273 | **Dos tiendas**: la real solo en la dirección real |
| #274 | Lo acordado en una cotización, en la caja de Fudo |
| #275 | La pastilla de lo pendiente se dobla en el teléfono |
| #276 | Mínimo del show en un día privado chico; menús y extras en dos filas |
| #277 | Ajustes del día: **− Descontar / + Sumar**, con motivo y medio |
| #278 | Boletas: bruto, neto, retención y filtro *Sin boleta* |
| #279 | Regla de los dos caminos para mergear desde el lanzamiento |
| #280, #281 | Vendedores y socios como lista de tarjetas con buscador; agregarlos con su boleta o factura |
| #282 | El dominio en Cloudflare y `panel.brasasdelopirque.cl` |
| #283 | **Tienda real conectada**; token por credenciales del Dev Dashboard; el webhook descarta sin leer la planilla; fuera los formularios de novedades (no guardaban nada); `robots.txt` y `sitemap.xml` |
| #284 | A la tienda solo lo que Shopify muestra sin su tema (pedidos, checkout, carrito con código) |

### PR #285, mergeado el 21-11-2026 (camino *con prueba*, con el OK del cliente)

| Commit | Qué |
|---|---|
| `81b9912`, `392288a` | Datos de transferencia en el orden y formato del formulario del banco; copiar solo los valores, uno por línea |
| `40eead5`, `daff068`, `b1796e3` | **Ajuste desde el informe** (− Descontar / + Sumar en la tarjeta del trabajador, con permiso `pagar`), *Hoy* fuera de turno en la pestaña nueva `Ajustes sueltos` |
| `2a380fa` | Informe ordenado (con plata / falta marcar / sin nada), filtro *Sin marcar*, bordes de 3px, celular un 10-15% más chico, transferencia masiva plegada |
| `bc1b425` | **Estadísticas del equipo**: sueldos por puesto, propinas y ventas |
| `2785bb7`, `3a231ba` | Informe en el computador: ajuste arriba de los pagos, boleta compacta, **una línea por persona (62px)** y la tarjeta abierta entera en 1280×650 |
| `2afeb73` | **`TarjetaLista`**: una sola tarjeta para todas las listas que se abren; regla *un cambio de diseño se lleva a sus parecidos* |
| `d4927ba` | Los puestos de la ventana del equipo con `marcoGrupo` |
| `d7df3bb`, `7657ec3` | Se saca el aviso *Hay N turnos sin cerrar*: basta con el filtro *Sin marcar* |
| `119445d` | **`LineaDelDia`**: la misma línea para el equipo y los extras, más compacta; **los extras con varios ajustes** |
| `ab9403b`, `10549ab` | Turnos: el porqué de los días por cerrar va a su `?`; **el ajuste se guarda con ✓ Guardar y se pliega**; hoy con el fondo iluminado; reglas *la tarjeta cabe en una pantalla* y *lo que explica va en su `?`* |
| `da65844`, `8901445`, `2ebee77`, `7f2bfa3`, `bc622ad` | **Lo que explica, a su `?`**, en todo el panel (cuatro tandas) |

Archivos que toca: `CLAUDE.md`, `panel/CLAUDE.md`; en `panel/src/lib/`:
`ayudas.ts`, `banco.ts`, `boletas.ts`, `datos.ts`, `equipo.ts`,
`estadisticasEquipo.ts`, `extras.ts`, `misiones.ts`, `poderes.ts`,
`prueba.ts`, `remuneraciones.ts`; rutas `api/equipo/ajuste`,
`api/estadisticas`, `api/extras/dia`, `api/informe`, `mi/[token]`,
`bitacora`; `globals.css`; componentes nuevos `TarjetaLista.tsx`,
`LineaDelDia.tsx`, `AjusteInforme.tsx`, `EstadisticasEquipo.tsx`, y
cambios en `InformeEquipo`, `CajaBoleta`, `EquipoDialogo`, `ExtrasDialogo`,
`EquipoEditor`, `CalendarioExtras`, `CalendarioEquipo`, `FechaDia`,
`ClientesEditor`, `MenusEditor`, `ResumenVendedor`, `RecepcionVista`,
`DayView`, `ReservasDelDia`, `ReservaForm`, `MesaReserva`, `Correccion`,
`CotizacionDialogo`, `CotizacionesVista`, `Pendientes`, `BloqueSobrecupo`,
`AvisoSobrecupo`, `BloqueLiberar`, `BloqueCancelada`, `AgregarVendedor`,
`CamposDocumento`, `FichaTrabajador`, `FichaColaborador`, `ConfigEditor`,
`UsuariosEditor`, `VerComo`, `Cabecera`, `CalendarView`, `DiaEditor`,
`Estadisticas`, `Dialogo`; pruebas `ajuste.mjs`, `capturas-ayuda.mjs`,
`lecturas/google-falso.mjs`, `letra-chica.mjs`; y las fotos de
`public/ayuda/`. **Ninguna columna nueva salvo la pestaña `Ajustes
sueltos`; ningún permiso cambió.**

### PR #287, mergeado el 21-11-2026 (estuvo en preview hasta que el cliente dijo *"mergea"*)

Lo pidió el cliente el 21-11-2026: *"se puede compactar todas las vistas en
el computador un poco más, sin perder la regla PlayStation y… el aspecto
jugable, intuitivo en el panel"*. Se midieron las 15 pantallas a 1280×650:
el título aparecía recién a los 202–209px. **Lo que sobra es aire entre
piezas, no tamaño de botones ni de letra.**

- **Capa 1, en este PR**: el marco común, **solo desde 1024px** (`lg:`). La
  barra baja de 109 a 97px, la tira *¿Primera vez acá?* de 61 a 49px y el
  margen sobre la página de 32 a 16px; el título de cada pantalla sube unos
  40px. Los botones del menú siguen en 36px y ninguna letra baja. **El
  celular y las páginas que se mandan afuera** (link personal, planilla
  semanal, cotización, contrato, entrada) **quedan igual**: la barra del
  panel lleva `data-marco="panel"` y el `<main>` sube solo cuando la ve.
- La capa 1 toca `layout.tsx`, `Cabecera`, `Recorrido` y `BandaSeccion`.
  Sin lecturas de Google, sin permisos, sin fotos de la ayuda que rehacer
  (se sacan a 400px de ancho).
- **Capa 2, en el mismo PR** (*"dale con la capa 2"*), pantalla por
  pantalla y también solo en el computador:
  - **Los calendarios de Reservas y Cotizaciones, con zoom** (*"demasiado
    ampliado todo… como hacer un zoom… que ninguna de las informaciones
    desaparezca"*): cinco tarjetas por fila, la de Reservas de 285 a 236px
    y la de Cotizaciones de 215 a 170, sin sacar ningún dato.
  - **Lo que ocupaba varias filas, en una** (*"esto puede ser una fila en el
    computador, un campo bien organizado… revisa si hay otros casos"*): el
    encabezado de la página del día es un solo campo con el día, el tiempo,
    *Al día*, *Qué preparar* y *Cómo viene el pago*; lo mismo en el equipo
    del día, Calendario, Cotizaciones, Recepción y Equipo. Configuración va
    en dos columnas y Cuentas con el rol en una fila.
  - **Los formularios, alineados** (regla nueva): en la línea del día del
    equipo y de los extras, todos los nombres miden lo mismo
    (`COLUMNA_ROTULO`) y los valores parten en la misma vertical. Esto vale
    también en el celular.
- **El celular mide lo mismo que antes** en las 15 pantallas. Sin lecturas
  de Google ni permisos; las fotos de la ayuda no cambian.
- **Los formularios alineados, en todo el panel** (commit `84a6267`): el
  `?` chico ya no mueve a sus vecinos (se ve de 24px y se aprieta en 36),
  `rejilla-campos` y `fila-ficha` para las fichas, *Correo comprobante* y
  *Hora extra* en un renglón, ***sin propina*** y ***sin jornada*** en la
  línea del día, y **+ Cliente nuevo** arriba en el paso 1 de cotizar.
- **Las ventanas caben en la pantalla del computador** (commit `0c01035`,
  *"todas las pestañas se pueden organizar para que queden dentro de una
  pantalla"*): `Dialogo` parte arriba en el computador; cotizar es ancha,
  con el paso 3 como tabla y el 4 en tres columnas con lo secundario
  plegado; el equipo del día en tres columnas parejas; y en columnas la
  reserva nueva, agregar vendedor, el trato, *Ver como*, *Comentar*,
  *Dejar la base en cero* y las fichas de cliente, producto y vendedor. La
  tabla con las medidas está en `panel/CLAUDE.md`, "Las ventanas caben en
  la pantalla del computador". **No cupieron dos**, las dos del equipo del
  día: con el formulario de un ajuste abierto (839px) y la cara de
  reservas, que es una lista (859px).
- **Corregir un día cerrado sin motivo escrito** (*"haz una casilla,
  confirmar, y luego la lista de los cambios… y luego guardar"*):
  `lib/correccion.ts` arma la lista, `PieCorreccion` la muestra con su
  casilla, y esa lista queda en la bitácora. En el equipo y en los extras.
- **`npm run ventanas`** (`pruebas/ventanas.mjs` y `alineacion.mjs`): 43
  escenas a 1280×650. Va dentro de `npm run revisar`.
- En el celular las ventanas miden lo mismo, salvo tres que bajaron unos
  pixeles a propósito (la ficha de un producto, el paso 5 de cotizar y la
  corrección). Sin lecturas de Google ni permisos. Las fotos de la ayuda se
  rehicieron todas.
- **Cuatro retoques que el cliente marcó con fotos** (detalle en
  `panel/CLAUDE.md`, "El marco del puesto manda…"):
  - **El marco del puesto es el más marcado** de la ventana del equipo del
    día: 3px oscuro y el título en negrita; las personas, adentro, con 2px
    (`marcoGrupo`, `TITULO_GRUPO`, `marcoTarjeta(…, dentro)`). Lo mismo en
    *Actividades del día* de los extras.
  - **El puesto habitual se elige de los puestos que existen**
    (`ElegirPuesto`), también en la ficha que se abre desde el día, que era
    texto libre.
  - ***Falta su cuenta* es un aviso, igual en todas partes**
    (`Pastilla tipo="falta"`): en el Informe dejó de parecer un botón y va
    en el renglón del detalle, como en Vendedores, Equipo y Extras.
  - **La pastilla *falta $119.883* ya no pisa el botón de propina**: la
    columna del total del Informe tenía ancho fijo y ahora es un mínimo.
  - **`npm run ventanas` falla si una escena no encuentra qué medir** (antes
    decía *ok · nada de 0px*, y así estuvo la del cliente nuevo). Un
    formulario que no es ventana ni tarjeta se marca con `data-ficha`.
- **Las dos preguntas que quedaban**, contestadas por el cliente en una línea
  dictada: *"¿las listas? Sí, se doblan en vez de cortarse"*. **Se leyó como
  dos sí y van en dos commits separados** (`61a4b69` y `907619a`), por si lo
  de la reserva no era lo que quiso decir. Detalle en `panel/CLAUDE.md`, "Los
  nombres se doblan, y la reserva de un día cerrado se corrige con casilla":
  - **Los nombres se doblan en vez de cortarse con "…"**, en la ventana del
    equipo y en las demás listas (extras, reservas del día, recepción,
    buscadores, informe, estadísticas). `revisarPlayStation()` avisa de un
    texto cortado.
  - **Editar o borrar una reserva de un día cerrado** muestra la lista de lo
    que cambia y una casilla, en vez de pedir un motivo escrito
    (`cambiosDeLaReserva()`, `PieCorreccion` con `modo`). El teléfono y el
    correo se nombran sin su valor. La bitácora dice *cambios: …*.
  - **El formulario de una reserva no estaba en la prueba de ventanas** (la
    escena abría *Editar actividades*). Medido, el más largo daba 760px; en
    el computador ahora mide 589.

### PR #293, mergeado el 22-11-2026 (*con prueba*): el importador del CRM y del sitio viejo

Lo pidió el cliente el 21-11-2026 (*"una importación lo más completa posible
para que los chicos no tienen que hacer muchas cosas de forma manual.
Controlarlo, claro"*; *"si hay una cotización ganada en el CRM, entonces se
puede guardar como ganada"*), y después mandó el export de pedidos de Shopify
preguntando si servía para preparar la producción.

- **`lib/importar.ts`** (pura, con pruebas): arma el plan desde tres pestañas
  de la planilla —`Importar clientes`, `Importar cotizaciones` e `Importar
  reservas`— contra lo que ya hay en el panel.
- **`/api/mantencion/importar`**: `GET` es la vista previa (sin datos de
  clientes), `PUT` sube el Excel y `POST` importa, solo con `mantencion` y
  con la casilla marcada.
- **El Excel se sube desde el mismo formulario** (lo pidió el cliente al
  ensayarlo: mandarlo a Google Sheets lo dejó frente a un *pide acceso*):
  `lib/xlsx.ts` lee el `.xlsx` en el navegador, sin librería, y el panel
  copia sus hojas a las tres pestañas.
- **`ImportarCRM.tsx`**, en Configuración → Mantención, y **`CualBase`**, la
  pastilla de cuál planilla es, que pasó a ser una pieza.
- **En `datos.ts`**: `agregarImportados()`, `agregarReservas()`,
  `abrirDiasSiHaceFalta()` y `ganarImportadas()`, todas en lote.
- **En `sheets.ts`**: una tanda que pregunta por varias pestañas que no
  existen mira el libro una sola vez.
- **`DE_PASO`** en `lib/produccion.ts`: las tres pestañas no se vacían ni se
  conservan con la base en cero.
- **El panel de ejemplo** trae las tres pestañas con gente inventada, y hay
  una escena nueva en `npm run ventanas` (son 45).
- **Ninguna columna nueva, ningún permiso cambió.** La vista previa cuesta
  una tanda de lecturas (dos si faltan pestañas).

**Lo que salió de mirar los dos archivos del cliente**, que no es código:

- **El export de Shopify venía incompleto**: 50 pedidos seguidos, que es una
  página. Hay que exportar *todos los pedidos* para no dejar afuera a quien
  compró antes para una fecha futura.
- **Las compras de prueba en la tienda real seguían vivas** en ese export:
  hay que devolverlas o cancelarlas antes de la base en cero.
- **El sitio viejo tenía bloqueado el domingo 22-11** y vendía tres días que
  no son fin de semana (4, 8 y 11 de diciembre): ver el pendiente 1.
- **Dos de las tres ganadas a futuro del CRM no calzan con su propia
  cotización** (la fecha en una, la gente en la otra): quedaron como borrador
  en el Excel hasta que el cliente diga cuál vale. Lo va a ver con los
  vendedores; está anotado en la guía *Traspaso a producción*, en *Lo que
  falta*, junto con cerrar el domingo 22, abrir los tres días de diciembre y
  ver el anticipo de las ganadas importadas.
- **Las compras de prueba vivas: el cliente dijo que se ignoran** (21-11-2026).
- **Para que cada vendedor del CRM quede dueño de lo suyo, tiene que existir
  una cuenta del panel con su nombre** (o su primer nombre, si es de una sola
  cuenta): si no, sale *sin cuenta* en la vista previa. Los nombres se los
  di al cliente por el chat.

### PR #289, mergeado el 21-11-2026: una cotización ganada en un día cerrado, y el encabezado del día

Era lo que quedaba sin dónde confirmarse. Se le preguntó al cliente: *"Sí,
también debería poder corregirse."*

- **Guardar una ganada cuyo día está cerrado** —o que se mueve a uno
  cerrado— abre la lista de lo que cambió, con su casilla y *Guardar
  corrección* (`PieCorreccion`, la misma pieza). Antes el servidor la
  rechazaba y la ventana no tenía dónde confirmar.
- **`cambiosDeLaCotizacion()`** en `lib/correccion.ts`, con pruebas: el día,
  los invitados, cada producto y el total van con su valor; las notas, el
  contrato y los datos de facturación se nombran sin su valor.
- **En un día cerrado se sigue de paso sin guardar** y se confirma una sola
  vez.
- `/api/presupuestos` manda los días cerrados y si la cuenta puede corregir.
  **Ninguna lectura de Google más, ningún permiso cambió, ninguna columna
  nueva.** La bitácora dice *cambios: …*.
- Toca `lib/correccion.ts`, `lib/prueba.ts`, `lib/ayudas.ts`,
  `api/presupuestos/route.ts`, `CotizacionDialogo.tsx` y
  `pruebas/ventanas.mjs` (escena `v-cotizar-ganada-dia-cerrado`; son 44).
- **En el mismo PR, el encabezado del día en una línea** (lo pidió el
  cliente con una foto: *"todo puedes dejarlo en una línea, solo tienes que
  achicar todo un poco"*). En el computador, el título y los azulejos son un
  poco más chicos, y las dos filas de azulejos **se angostan antes de
  bajar**: se dobla una nota en vez de mandar una fila abajo. `Azulejo` pasó
  a ser una pieza (`components/Azulejo.tsx`). El celular mide lo mismo. Y el
  ancho que sobra **se reparte entre los azulejos**, que llegan al borde
  derecho y miden el mismo alto (*"más equitativo"*).
  Detalle en `panel/CLAUDE.md`, "El encabezado del día, en una línea".
- **La guía *Traspaso a producción* quedó al día** (21-11-2026, lo pidió el
  cliente): marcado lo hecho el 20 y 21, y los pasos del domingo reordenados
  sin lo que se adelantó. Es un documento fuera del repo.
- **Las variables del panel son 18**, no 17: se sumaron `SHOPIFY_CLIENT_ID`
  y `SHOPIFY_CLIENT_SECRET` con la tienda real y la cuenta no se había
  corregido.

---

## 5. Decisiones tomadas y por qué

Cada una tiene su sección con fecha en `CLAUDE.md` o `panel/CLAUDE.md`.

**Del sistema**

- **Shopify cobra, el panel agenda.** Se descartaron **Cowlendar y toda app
  de reservas** (13-10-2026): ninguna se integra por API al 100% con el
  diseño del sitio, y un widget de terceros rompe la identidad visual y la
  regla de cero JS. La pregunta *"¿y si instalamos una app?"* está contestada
  mientras el requisito sea integración por API.
- **El Apps Script se jubiló** (21-10-2026) por el panel en Next.js: los Web
  Apps no dan cabeceras (imposible verificar el HMAC de Shopify), una
  pestaña de Sheets no tiene botones y sus diálogos fallaban.
- **Webhook + reconciliación diaria**, las dos: más robusto que cualquiera
  sola.
- **Google Sheets como base**, porque es la planilla del cliente, legible
  por una persona. **Una planilla por empresa** (Calicanto tendrá la suya) en
  vez de una columna *empresa* en todo: así no se pueden mezclar el cupo ni
  las reservas de dos recintos.
- **Las cotizaciones en el panel**, no en el CRM del socio (10-11-2026): el
  CRM tenía errores de lógica y otra base de datos. La conexión está
  apagada; el código queda.
- **Dos tiendas, la real solo en la dirección real** (20-11-2026): una
  versión de prueba nunca puede cobrar. Olvidarse de algo cae en la de
  prueba.
- **Repo público** (19-11-2026) entre tres opciones: privado costaba la
  protección de `main` o GitHub Team, cambiar el autor de los commits para
  Vercel y apagar GitHub Pages.
- **`main` protegida sin chequeos obligatorios**: con Vercel obligatorio, un
  Vercel desconectado bloquea todos los merges.
- **El sitio publica una lista de lo público** (`publicar_sitio.sh` →
  `.vercel/output`), no una de lo privado: lo que no está en la lista no
  sale. El `.vercelignore` se descartó porque Vercel lo aplica también al
  panel.
- **Sin www**, al revés de lo que propone Vercel, porque así están los
  `hreflang` y las redirecciones.
- **Los pedidos del sitio viejo para fechas futuras se anotan a mano**
  (21-11-2026); no se le enseña al panel a leer el modelo viejo (una
  variante por fecha). Ese mismo día quedó cómo anotarlos de una vez, desde
  el export de pedidos, con *Importar del CRM*.
- **El importador arma su plan desde pestañas de la planilla** (21-11-2026):
  lo que va a entrar queda a la vista, y la etapa de cada fila está escrita
  en una columna que el cliente puede cambiar antes de importar.
- **El Excel se sube desde el formulario, no en Google Sheets**
  (21-11-2026): quien importa no siempre está con la cuenta de Google de la
  planilla. El panel lo lee sin librería —un `.xlsx` es un zip con XML y el
  navegador ya descomprime— y lo copia a esas pestañas, todo como texto.
- **Una ganada del CRM entra ganada, con su reserva** (21-11-2026, lo decidió
  el cliente), aunque deje el día sobre su cupo: se avisa antes y el panel lo
  muestra como sobrecupo. Entra **por pagar**, porque el CRM no enlaza los
  pagos con cada cliente.
- **Nada se importa como *Enviada***: correría la vigencia y contaría gente
  posible por un link que el cliente nunca vio.
- **Un producto del CRM calza con el del catálogo aunque se llame un poco
  distinto** (21-11-2026, lo pidió el cliente: *"estos productos existen,
  solo tienen un poco otro nombre"*): un nombre dentro del otro, o el único
  producto de tipo Arriendo. Solo si calza uno, y la vista previa dice cuál
  eligió. El Excel lleva los nombres del CRM y el panel los resuelve.
- **Una ganada importada se escribe primero como borrador y se gana al
  final**: si se corta, *Marcar ganada* la termina sin duplicar la reserva.
- **Las reservas importadas como pagadas le llegan a pagos sin revisar**,
  aunque importe alguien con `pagar`: importar en lote no es mirar cada pago.

**Del sitio**

- **Cero JavaScript para interfaz**, con cuatro excepciones decididas que no
  sientan precedente: `reserva.js`, `idioma.js`, `tema.js` y `cotizador.js`
  (el cotizador de promociones, 2026-11-23). Menú,
  tarjetas que giran, carruseles y selector de idiomas son CSS o
  `<details>`.
- **Tres idiomas generados por `traducir.py`** en vez de duplicar a mano
  (tres ediciones por cambio) o un selector en JS (rompe la regla y Google
  indexa solo el español).
- **`?v=` con el hash del archivo** en cada asset: arregla el error del
  14-10-2026 en que un `reserva.js` viejo en caché dejaba el calendario
  vacío sin un error en consola.
- **Un solo lugar para los precios**, `precios.json`, con una guarda que se
  niega a generar si encuentra un precio escrito a mano.
- **Sugerir idioma, no redirigir** (Google lo desaconseja y atrapa).
- **La vista diurna abre** (19-11-2026, antes de publicar el dominio, que era
  el momento barato); la noche queda a un toque.
- **Los adultos van todos al mismo menú** (02-11-2026), garantizado por la
  forma del formulario: no hay un segundo contador.
- **Paneles plegables `<details>`** en los landings en vez de una ventana a
  pantalla completa (sin JS no hay Escape, foco ni botón Atrás).
- **Los formularios de novedades se sacaron** (21-11-2026): descartaban el
  correo y quien lo dejaba creía que quedó anotado.

**Del panel**

- **Quien paga tiene preferencia** (12-11-2026): una reserva sin pagar
  queda sujeta a espacio; antes, reservas sin un peso podían dejar a quien
  paga con "no hay cupo".
- **Lo cotizado nunca ocupa cupo**: es una tercera categoría (*todavía no se
  sabe*), en su propio color (rosado), y lo apaga tener reserva, no la
  palabra *Aceptado*.
- **El precio de una cotización se propone, no se impone**, y al ganar pasa
  el negociado.
- **PDF con `window.print()`** en vez de una librería en el servidor
  (megas, fuentes, triple trabajo), y el link sigue vivo.
- **Comprobantes en Google Drive**, no Vercel Blob, porque el dominio del
  correo es Google Workspace.
- **El contrato se firma en papel y se sube el firmado**: que esté subido es
  lo que dice *firmado*.
- **Comisión modelo A**, elegido entre tres: etapas + bono premium + monto
  por evento.
- **La propina en partes iguales**, guardando lo repartido.
- **La tasa de retención en el código**, como el IVA: la fija la ley, no el
  cliente.
- **El ajuste fuera de turno en su propia pestaña**, no en `Turnos`: un turno
  inventado le habría quitado propina a los que vinieron.
- **Autoguardado por defecto**, y se confirma a mano solo una lista cerrada
  de casos (sección 9).
- **Las piezas compartidas** (`TarjetaLista`, `LineaDelDia`, `Pastilla`,
  `FechaDia`, `CajaBoleta`, `Azulejo`…) en vez de copias: un cambio llega solo a todas
  partes.
- **Los extras guardan varios ajustes en las mismas dos columnas** de
  siempre, con el formato de `Turnos`: ninguna columna nueva.
- **El aviso *Hay N turnos sin cerrar* se sacó** (21-11-2026): lo dicen el
  filtro *Sin marcar* y cada tarjeta.
- **Lo que explica va en su `?`** (21-11-2026): el equipo se capacita y el
  texto constante molesta.
- **El computador se compacta quitando aire, no achicando** (21-11-2026):
  solo desde 1024px, lo que cabe en una fila no se apila y se baja la
  separación; los botones no bajan de 36px (44 lo que se usa seguido) ni la
  letra de 13, y el celular tiene que medir lo mismo. En dos capas.
- **El zoom de los calendarios es con las tarjetas, no con la letra**
  (21-11-2026): cinco por fila y los números grandes a 22px. Seis por fila
  no cupieron: los botones del pie, con su ícono, piden más ancho.
- **Los nombres de los campos, en una columna de ancho fijo**
  (21-11-2026), en vez de que cada uno mida lo que su palabra: así los
  valores y los botones quedan alineados sin calcular nada.
- **Una regla que se puede medir es una prueba** (21-11-2026): *cabe en una
  pantalla* y *los campos van alineados* estaban escritas y dependían de
  acordarse; el cliente tuvo que marcar las ventanas una por una. Ahora las
  mide `npm run ventanas`, dentro de `npm run revisar`, y lo que todavía no
  cabe está anotado con su alto (`NO_CABEN`) y solo puede bajar.
- **Las ventanas se compactan en columnas y plegando lo que se llena una
  vez**, no con una barra de desplazamiento adentro: lo que no se ve en una
  lista con scroll propio se pierde. Si una lista crece más que la pantalla
  (las líneas de una cotización, la gente de un día), crece la ventana.
- **Lo plegado en el computador es una clase, no otro flujo**: en el celular
  los mismos campos siguen a la vista, así que ahí no cambió nada.
- **Los puestos del equipo se reparten en columnas con una cuenta fija**
  (`enColumnas()`), no con columnas que se balancean solas: al abrir una
  línea nada salta de lugar.
- **La corrección de un día cerrado guarda lo que cambió, no por qué**: cada
  cambio ya trae su porqué (un ajuste lleva su motivo). El servidor sigue
  rechazando una corrección sin ese texto.
- **Una cotización ganada de un día cerrado se confirma una sola vez, al
  guardar** (21-11-2026), no al pasar de un paso a otro: así la lista sale
  completa —los invitados junto con los menús— y queda una sola entrada en
  la bitácora. Sus renglones no repiten *"Cotización de …"*: la ventana ya
  dice de quién es.
- **El `?` chico se ve de 24px y se aprieta en 36**: a 30px agrandaba su
  renglón y corría el campo de al lado.
- **El marco de afuera es el más marcado** (21-11-2026): el del puesto nació
  más claro que las tarjetas de las personas y se leía al revés. Tres
  escalones: el grupo 3px oscuro, la tarjeta de adentro 2px, botones y
  campos 2px claros.
- **Un ancho fijo en una columna alineada a la derecha no corta lo que no
  cabe: lo saca por el otro lado**, encima del vecino. Donde va un monto, va
  un mínimo (la columna del total del Informe).
- **Un aviso no se dibuja como botón**: *falta su cuenta* es una pastilla
  fina, una sola pieza para las cuatro pantallas que la muestran.
- **Un nombre se dobla, no se corta** (21-11-2026): *Matías P…* no dice quién
  es. La fila crece un renglón y los botones no se mueven.
- **La lista de cambios de una reserva no lleva el teléfono ni el correo**,
  solo que cambiaron: queda en la bitácora, y el contacto se recorta por rol.
- **Una escena de la prueba tiene que apretar el botón que dice, no el
  primero que se le parece**: dos escenas de `ventanas` midieron por semanas
  otra cosa (*nada*, y la ventana de los extras). Si una escena deja de medir
  lo suyo, ahora falla o se nota en su medida.
- **El encargado de turno no ve cotizaciones; el vendedor ve todo y toca lo
  suyo; el contacto de los clientes se recorta por rol en el servidor**
  (`lib/privacidad.ts`).
- **La encargada de turno ve el documento de una cotización, no la
  cotización** (08-12-2026, lo eligió el cliente entre alternativas: *"Ver el
  documento"*): permiso aparte, `verCotizacion` (encargado de turno,
  operaciones, pagos, gerencia y administrador; el vendedor no lo necesita
  porque ya entra a Cotizaciones). Abre `/presupuesto/<token>` y
  `/contrato/<token>` en solo lectura: revisa lo acordado sin poder editar ni
  ver la pantalla de Cotizaciones. El token viaja solo a quien tiene el
  permiso (`conDocumento()` en `lib/cotizadoDelDia.ts`, y `documentoDe` en
  `/api/reservas`).
- **El vendedor ofrece igual o menos que Configuración, nunca más**
  (23-11-2026, lo decidió el cliente: *"aplica regla A tal cual, pero deja la
  opción de solicitar otro monto"*): lo más generoso se pide y lo aprueban la
  gerencia, pagos o el administrador. Al editar, solo pasa por el tope lo que
  cambia: lo que el cliente ya vio no cambia solo.
- **El contrato se lee con la fecha de la firma, o la de hoy** (23-11-2026): no
  ofrece lo que ya no se alcanza a usar.
- **Avisar, pedir o dejar libre** (23-11-2026, lo decidió el cliente caso por
  caso): lo que puede costar plata sin que nadie lo vea se pide (los mínimos,
  la segunda renovación); lo que conviene vender igual se avisa (el horario
  extra, *sin documento*) o le llega a pagos para que lo mire (los acuerdos);
  el precio de cada producto sigue libre.
- **Esperando respuesta y la agenda son una sola lista** (23-11-2026, lo
  decidió el cliente): los dos responden *¿a quién tengo que hablarle hoy?*.
  El día que elige el vendedor manda; si no eligió, el recordatorio de
  siempre. **Las notas se anotan, no se autoguardan**: una nota es algo que
  pasó. **Las lee solo su vendedor y la gerencia** (y el administrador).
- **El arriendo mínimo cubre lo que cuesta el evento, no el costo fijo del
  día** (23-11-2026, lo decidió el cliente: *"queremos ser un poco más
  agresivos"*): tres filtros y dos tramos por caso en vez de la tabla del
  documento; el costo fijo se paga con volumen. La temporada alta se maneja
  subiendo los números en Configuración, sin lógica propia.

---

## 6. Problemas conocidos y lo que no hay que romper

### Sin resolver o asumido

- **Se puede sobrevender por un margen chico**: entre que alguien llega al
  checkout y paga, otro puede tomar los últimos lugares.
- **El panel no manda correos** (la confirmación es de Shopify) **ni
  cancela en Shopify**: una reserva soltada deja el pedido vivo allá, a
  cancelar a mano (la app no tiene permiso de escritura).
- **El idioma del checkout lo fija la tienda** y cambió dos veces en un día
  sin aviso: un visitante en inglés paga en español. Tres idiomas de verdad
  sería Shopify Markets.
- **Los pedidos del sitio viejo** con fecha posterior al lanzamiento **no
  descuentan cupo** hasta que alguien los anote a mano o los importe.
- **Una ganada importada no tiene preferencia hasta que se anote su
  anticipo**: entra por pagar, así que el sitio sigue ofreciendo ese día a
  quien paga ahora. La ventana lo avisa antes y después de importar.
- **Un día creado por la importación nace privado**, como al anotar a mano:
  el sitio no lo ofrece, y la regla diaria no lo toca porque ya tiene fila.
  Si se quiere seguir vendiendo, se pasa a público desde el calendario.
- **El importador no trae cobros, ni marca días exclusivos, ni trae lo de
  Calicanto u otros lugares.**
- **Límite de 60 lecturas por minuto** de Google para todo el panel; si
  vuelve a aparecer con uso normal, lo siguiente es pedir más cupo en Google
  Cloud (gratis). Cuándo dejar la planilla por una base de datos: pendiente
  16 (sección 7).
- **Los `?` chicos se ven de 24px** y se aprietan en 36 (un área invisible
  alrededor): `revisarPlayStation()` los sigue listando, porque mide lo que
  se ve. **(Por confirmar)** si el cliente los quiere más grandes a la vista.
- **Siete fichas y ventanas no caben en 1280×650** y están anotadas en
  `NO_CABEN` (al 08-12-2026): el equipo del día con el formulario de un ajuste
  abierto y su cara de reservas, el paso 3 de cotizar, la ficha de una
  promoción (las dos condiciones), los pagos de una reserva y la tarjeta del
  Informe con los ajustes abiertos. Las del día crecen con lo que tenga el día;
  con más gente o más puestos que el ejemplo, la de trabajadores también pasa
  de una pantalla.
- **En la página del día, *Abrir la cotización* del bloque *Liberar* sigue
  llevando a la encargada de turno a *Esta parte no es tuya*** (08-12-2026):
  es para marcar ganada, que no es de su rol, y se dejó igual a propósito. El
  resto de lo cotizado ya le abre el documento (*👁 Ver*). Si el cliente lo
  marca, se esconde ese botón para quien no tiene `presupuestos`.
- **Cambiar el nombre de un cliente desde su ficha** reescribe sus reservas
  ganadas sin pasar por la guarda del día cerrado. Ya era así. **(Por
  confirmar)** si importa: es solo el nombre y el contacto.
- **La casilla + lista para la reserva de un día cerrado** salió de una
  respuesta dictada (*"¿las listas? Sí…"*) que se leyó como un sí. Se le
  dijo así al cliente, con las capturas, y después dijo *"mergea"*. Si al
  usarla no era lo que quería, se revierte el commit `907619a` en un PR
  aparte: los nombres doblados no dependen de él.
- **Varias piezas se dibujan dos veces en el HTML** (una para el celular y
  otra para el computador): en una prueba se pide la que se ve
  (`button:visible`, `locator('visible=true')`).
- **Queda letra bajo 13px heredada** en algunos archivos, anotada en `HABIA`
  de `pruebas/letra-chica.mjs`: solo puede bajar.
- **Las traducciones al inglés y portugués no las revisó un hablante
  nativo.**
- **El recargo de *Solo reserva* del menú de pequeños es $3.000**, no
  $5.000 como los otros: lo fija la tienda. **(Por confirmar)** si fue a
  propósito.
- **Supuesto sin confirmar**: que el mínimo de 25 personas no rige para la
  venta directa del sitio.
- ~~**El nombre del negocio no calza**~~: **resuelto el 22-11-2026**, la
  ficha de Maps pasa a *Brasas de Lo Pirque*, como el sitio. Horario para
  Google: sábados y domingos de 13:00 a 19:00.
- **La tarea diaria del CRM sigue programada** con la conexión apagada:
  retira lo publicado y no hace nada más (según `panel/CLAUDE.md`).
- **Desde el entorno de Claude Code no se abren** `brasas-sitio.vercel.app`,
  `panel.` ni `tienda.`, y Drive no deja bajar fotos. Se agregan en *Allowed
  domains* del entorno si hace falta. **La Storefront API de la tienda real
  (`lo-pirque.myshopify.com`) sí responde desde acá** (comprobado el
  21-11-2026 con `migracion-team/verificar.sh`, que desde ese día prueba las
  dos tiendas).

### Lo que no hay que romper

- **Nada en la raíz del repo que configure Vercel** (`.vercelignore`,
  `vercel.json`): lo leen los dos proyectos. Así se cayó el panel 40
  minutos.
- **Después de mergear algo que toque cómo se despliega**, comprobar en
  producción: `/login` 200, `/api/publico/fechas` 200 y el webhook sin firma
  401 (`migracion-team/verificar.sh`). Si el panel no responde, se revierte
  primero y se investiga después. **Un chequeo verde de Vercel solo dice que
  construyó.**
- **El contrato del sitio con el panel**: `{fecha, quedan, pocos,
  quedanPagando, error}`. Cada campo nuevo es uno que cualquier backend
  futuro tendrá que imitar.
- **`_booking_date` (y `_cowlendar_date`) en cada línea del carrito**: es la
  única forma en que la fecha llega al pedido.
- **`tiendaDeEstaPagina()` y `CONFIG.direccionesReales`**: la tienda real
  solo en el dominio, `www` y `brasas-sitio.vercel.app`.
- **La firma del webhook**, y descartar sin fecha **antes** de leer la
  planilla.
- **Fechas como texto**, columnas por nombre y las nuevas al final.
- **`ID Orden`** es la llave de los pedidos; `MANUAL-…` las de a mano.
- **Una reserva que nace de una cotización no se edita ni se borra a mano.**
- **`en/` y `pt/` no se editan**: se corre `python3 tools/traducir.py` después
  de tocar el HTML, el CSS, el JS o `precios.json`, y se commitean las tres
  versiones juntas. Si cambia el dossier o un precio de empresa, también
  `node tools/dossier_pdf.mjs`. `--revisar` delata lo que quedó viejo.
- **Un precio cambia en `precios.json` y también en Shopify**: los menús se
  cobran con el precio de la tienda.
- **El nombre de un menú tiene que ser idéntico en `Menús` y en Shopify**
  (`canonizar()` perdona mayúsculas, tildes y espacios).
- **No cachear lecturas entre peticiones**: en Vercel cada ruta corre aparte
  y se leen datos viejos.
- **Los hooks de React van arriba, antes de cualquier `return`**, y **no se
  declara un componente dentro de otro** (se pierde el foco al escribir).
- **Una pestaña que se reescribe entera borra lo que sobra.**
- **Una lista que la pantalla guarda entera lleva su huella, y lo que se guarda
  de a uno escribe su fila** (30-11-2026, `lib/sinPisar.ts`): si no, dos
  personas que guardan a la vez se pisan sin aviso.
- **Los permisos y el recorte de datos los hace el servidor**; la pantalla
  solo deja de dibujar.
- **Las claves**: nunca en el chat ni en el repo; van directo a la bóveda y a
  Vercel. **No apretar *Rotar*** en las credenciales de la app de Shopify ni
  ***Crear secreto nuevo*** en los webhooks. **No tocar la app *Sitio
  Brasas*.** No desinstalar ni reinstalar apps sin avisar. El token de
  Storefront es público; uno de Admin (`shpat_…`) jamás va en el sitio.
- **No se ponen datos personales** del cliente ni de sus clientes en el repo
  ni en pedidos a servicios externos. El Excel del CRM se sube al chat,
  nunca al repo.

---

## 7. Pendientes, en orden

| # | Qué | Siguiente paso concreto | Quién |
|---|---|---|---|
| 1 | ~~La base en cero, en producción~~ | **Hecha el 22-11-2026**, con el importe después. Quedan de su lista: abrir a mano el vie 4, mar 8 y vie 11 de diciembre si se van a seguir vendiendo, y anotar el anticipo de la ganada importada. Lo de abajo queda como referencia. El ensayo en la versión de prueba (planilla "Pruebas") salió bien el 21-11-2026 y el PR #291 está mergeado. **Antes de apretar el botón en producción**: (a) en Shopify, devolver las compras de prueba pagadas y cancelar las de *solo reserva* —una que siga pagada o por pagar vuelve al día siguiente ocupando cupo; devuelta o cancelada ya no vuelve—; (b) confirmar que no hay nada real en lo que se borra (turnos, pagos, cotizaciones, días abiertos a mano); (c) copia de la planilla real. En la ventana tiene que decir *🔴 Producción* con el nombre de la planilla real, y **no** tiene que salir el aviso ámbar de Shopify (si sale, falta `SHOPIFY_DOMINIO`). Después: **cerrar o dejar privado el domingo 22-11** (el sitio viejo lo tenía bloqueado y la regla lo abre público), abrir a mano los días que el sitio viejo vendía y no son fin de semana (**vie 4, mar 8 y vie 11 de diciembre**), e importar (pendientes 7 y 10) | Cliente |
| 2 | **Lo que quedó de las ventanas** | (a) **Hecho**: editar y borrar una reserva de un día cerrado ya van con casilla y lista; está en producción desde el merge del PR #287. (b) Las dos de `NO_CABEN` (el ajuste abierto en la línea de una persona, y la cara de reservas): solo si el cliente las marca. (c) Cuentas entre 1024 y 1279px, con la columna del rol angosta. (d) Lo que siga marcando con fotos desde la versión de prueba. Detalle en `panel/CLAUDE.md`, "Las ventanas caben en la pantalla del computador" | Claude propone; cliente decide |
| 3 | ~~Compras de prueba en la tienda real~~ | **Hecho el 21-11-2026**, lo dijo el cliente: pasaron varias de pago y de solo reserva. Queda devolverlas o cancelarlas en Shopify antes de la base en cero (pendiente 1) | — |
| 4 | **`SHOPIFY_DOMINIO` de Production** | **(Por confirmar)** que diga `lo-pirque.myshopify.com`; si no, ponerlo y hacer Redeploy; comprobar con *Revisar Shopify ahora* | Cliente |
| 5 | **El link de estado de un pedido viejo** | Abrir uno `brasasdelopirque.cl/<id>/orders/…?key=…` después del lanzamiento y ver que llegue a `tienda.` con su `?key=` | Cliente |
| 6 | ~~Base en cero~~ | Pasó a ser el pendiente 1 | — |
| 7 | **Pedidos del sitio viejo** | **Exportar de Shopify *todos* los pedidos** (el export del 21-11 traía solo la última página, 50) y subirlo al chat: se rearma la pestaña `Importar reservas` y entran con el importador (pendiente 10). El producto viejo vendía hasta el 27-12 | Cliente sube; Claude arma |
| 8 | ~~Lanzamiento~~ | **Hecho el 22-11-2026, y confirmado por el cliente**: `www` redirige a la raíz, el *Hydrogen Redirect Theme* está publicado y *Menú Tradiciones* salió de Tienda online. Opcional: borrar los webhooks de la tienda de desarrollo (producción los rechaza con 401; no hacen daño). Los pasos, como referencia. En orden: (1) en Shopify, `tienda.` como dominio principal; (2) en Cloudflare, borrar el A de `@`, crear el CNAME a Vercel y cambiar `www`; (3) Vercel muestra *Valid Configuration*; (4) publicar el *Hydrogen Redirect Theme* con Hostname `brasasdelopirque.cl`, sin redirects ni cuentas (**recién después del DNS**); (5) comprobar: `tienda.` lleva al sitio nuevo, el link viejo del producto a reservas, una compra abre el checkout en `tienda.`, *ver pedido* abre; (6) sacar *Menú Tradiciones* de Tienda online; (7) borrar los webhooks de la tienda de desarrollo. **Vuelta atrás**: los registros a sus valores de antes y `brasasdelopirque.cl` de nuevo como principal | Cliente, con Claude |
| 9 | **Después del lanzamiento** | Links en Maps, Instagram y WhatsApp; enviar el sitemap en Google Search Console; productos en Fudo; mirar en Vercel → Logs que las tareas diarias corran en 200. **SEO** (22-11-2026): lo técnico del sitio está hecho (canonical, vista previa al compartir, datos del negocio para Google; ver `CLAUDE.md`, "Lo que el sitio le dice a Google"); lo que falta —Search Console, la ficha de Google Maps, medir visitas, las palabras clave y los enlaces— está paso a paso en el documento *Traspaso a producción*, sección *SEO* | Cliente |
| 10 | **Importar el CRM y los pedidos del sitio viejo** | El importador está en producción desde el 22-11-2026 (PR #293). **Importado en producción el 22-11-2026**, después de la base en cero. Queda: (a) el cliente decide las dos ganadas que no calzan (fecha y gente) y revisa la columna *Estado* del Excel; (b) y (c) hechos: lo ensayó y se mergeó; (d) en producción, **después de la base en cero**: *Ver qué entra* → sube el Excel, importa, y anota el anticipo de cada ganada en su cotización; (e) borra las tres pestañas `Importar …` de la planilla. **El Excel se sube con *⬆ Subir el Excel…* en la misma ventana**, sin abrir Google Sheets | Cliente, con Claude |
| 11 | **Política de privacidad y condiciones de reserva** | No existen; son del negocio y conviene que las vea un abogado. Anotado en la guía *Traspaso a producción* (documento fuera del repo) | Cliente |
| 12 | **Migración, pasos que quedan** | Pruebas a mano de punta a punta, respaldo de claves en la bóveda y apagar lo de la cuenta personal (`migracion-team/README.md`) | Cliente |
| 13 | **Decisiones abiertas** | Si un contrato firmado sin pago da preferencia (gerencia); el recargo de pequeños; el mínimo de 25 en venta directa; el desayuno y la once a $8.000 + IVA; **aclarar el tema del taller de queso** (lo pidió el cliente el 22-11-2026; hoy figura como actividad adicional en *Actividades* y en los tres landings de empresa); pintacaritas y castillo inflable en *Productos* (¿+ IVA o IVA incluido?). **Los precios, los mínimos y la condición especial de los cinco productos de promociones** (hoy de ejemplo, ver `CLAUDE.md`, "Seis promociones…"; **en pausa desde el 25-11-2026**: no se le recuerdan hasta que el cliente los traiga), y una foto de una charla para IA a las Brasas. Los dos últimos, también en la guía *Traspaso a producción* | Cliente |
| 14 | **En pausa por datos** | Video del hero (sigue vivo en el CDN de Shopify, 63 MB); logo en SVG recoloreable; Calicanto y el contrato de matrimonio (Fase 5) | Cliente |
| 15 | ~~Ganar en un sábado que todavía no está en el calendario~~ | **Hecho el 23-11-2026** (el cliente: *"sí, cambia lo del sábado"*): nace público si la cotización no es exclusiva (`diaParaGanar()`). Las reservas a mano y lo importado siguen creándolo privado | — |
| 16 | **Cuándo pasar a una base de datos de verdad** (23-11-2026, lo preguntó el cliente) | **Hoy no hace falta.** Se cambia cuando pase **cualquiera** de estas: (a) errores del límite de lecturas de Google con uso normal, aun después de pedir más cupo (es gratis); (b) más o menos 10 a 15 personas usando el panel a la vez; (c) cambios que se pisan: algo guardado que se pierde, una reserva duplicada o un día sobrevendido; (d) algo que la planilla no puede hacer: apartar un cupo mientras alguien paga en Shopify, informes de varios años o que crucen las dos empresas. **Antes, lo barato**: pedir más cupo en Google Cloud y pasar la bitácora de cada año a otra planilla. **Se revisa con un número cuando Asados y Corderos esté en uso real**: las dos empresas usan la misma cuenta del panel y comparten el límite. **Cuando toque**: Postgres desde la pestaña *Storage* de Vercel (hoy es Neon, por el Marketplace): se cobra en la misma cuenta, conecta sus variables al panel solo y cada versión de prueba puede tener su copia de la base, como hoy la planilla "Pruebas". No Blob ni Edge Config: guardan archivos y configuración, no datos. Los precios se revisan ese día. Lo que se pierde es abrir la planilla: conviene dejar una copia diaria de solo lectura en Google Sheets. Es un proyecto propio, en un mes tranquilo; lo facilita que todo pasa por `lib/sheets.ts`. **El 30-11-2026 el cliente preguntó por Supabase**: la respuesta sigue siendo *todavía no* (Supabase o el Postgres de Vercel se elige ese día). Se hicieron los dos arreglos baratos para varias cuentas a la vez —guardar sin pisar y números que no chocan, ver `panel/CLAUDE.md`, "Guardar sin pisar lo de otro"—; **queda el tercero, del cliente: pedir más cupo de lecturas en Google Cloud** (gratis: Google Cloud Console → el proyecto de la cuenta de servicio → APIs y servicios → Google Sheets API → Cuotas → *Read requests per minute per user* → pedir un aumento) | Cliente decide; Claude mide |
| 17 | **Encender *Traer los datos de producción a la prueba*** (24-11-2026) | En Vercel → `landing-pirque` → Settings → Environment Variables: agregar `GOOGLE_SHEET_ID_PRODUCCION` **solo en Preview**, con el id de *BBDD Produccion* (el mismo `GOOGLE_SHEET_ID` de Production: lo que va entre `/d/` y `/edit` en su link). Después, *Redeploy* de la versión de prueba y apretarlo en Configuración → Mantención. El valor no se pega en el chat | Cliente |
| 18 | **Avisos de las tareas al celular** (01-12-2026, lo pidió el cliente) | Hoy una tarea se ve al abrir o recargar una pantalla del panel. Primero el cliente confirma que las tareas le llegan; **después, proponerle en detalle las notificaciones al teléfono** (cada persona da permiso en su navegador; en iPhone, solo con el panel guardado en la pantalla de inicio). Es un proyecto más grande: se propone antes de hacerlo. **Desde el 18-12-2026 los avisos al celular existen** (para las cotizaciones del sitio, ver la sección 0): sumar las tareas es usar `avisarA()` al mandar una | Cliente confirma; Claude propone |
| 19 | **Conciliar un pago una sola vez: panel + Chipax + Mercado Pago** (17-12-2026, lo pidió el cliente a partir del comentario de Juan Manuel sobre Mercado Pago) | **Se piensa en un chat nuevo con Fable**; el prompt, con todo el contexto, se le entregó al cliente como archivo (`prompt-fable-conciliacion.md`), no está en el repo. El problema: el resultado operacional se lleva en **Chipax**, donde se concilian los pagos contra el banco; hoy un mismo pago se concilia dos veces a mano (el *revisado* de pagos en el panel y la conciliación en Chipax). Se quiere que pase por un solo lado y que los dos sistemas se sincronicen. **Primera tarea del chat nuevo: revisar las API.** (a) **Mercado Pago**: lo confirmado en su documentación el 17-12-2026 es que `/v1/payments/search` lista pagos de integraciones de Mercado Pago, con token de acceso, fechas y paginación, y que **no se encontró que liste las transferencias que un cliente le hace a la cuenta**, que son las que se concilian; el *reporte de liberaciones* (CSV) trae bruto, neto, descuentos e impuestos; los webhooks son solo de pagos de una integración. (b) **Chipax**: no se ha mirado nada; hay que averiguar si tiene API pública, autenticación, límites, si deja **leer** un movimiento y su estado de conciliación, si deja **crear o marcar** una conciliación, si hay webhooks, cómo entra el dinero (banco, cartola, Mercado Pago) y cómo se identifica un pago de un lado y del otro. **El chat tiene que avisar qué permisos o accesos necesita** (una llave de Mercado Pago de solo lectura, el acceso a la API de Chipax o a su documentación, dominios abiertos en *Allowed domains* del entorno, `request_credential` para probar) **antes de depender de ellos**; las llaves van a Vercel o a la herramienta de credenciales, nunca al chat ni al repo. **Falta preguntarle a Juan Manuel** si armó lo de Mercado Pago por API o a mano. Reglas que no cambian: la plata la confirma pagos y queda a su nombre, la confirmación no frena ganar una cotización, 60 lecturas de Google por minuto, nada a producción sin *"mergea"*. Sin código hasta que el cliente elija una alternativa. **El análisis se entregó el 17-12-2026** (resumen en la sección 0). **Decidido ese día: Mercado Pago se conecta a Chipax y el panel lee de Chipax.** Falta que el cliente haga la conexión, con una fecha de corte, y repita la consulta de la cartola; después, la credencial de Chipax en Vercel y la etapa 1 | Cliente conecta; Claude sigue con la etapa 1 |
| 20 | **Lo que queda del cliente, del 18 al 22-12-2026** | (a) **Días con descuento**: crear en Shopify (tienda real) los códigos de monto fijo **DIAS15TRAD** ($2.350, variante *Pago directo* de Tradiciones) y **DIAS15BRASAS** ($6.250, *Pago directo* de A Brasas abiertas), copiarlos en Configuración → *Reservas del sitio* → *Días con descuento*, y decidir si **DIAS15** queda (15% también en Solo reservar) o en blanco (solo pagando ahora); después, una reserva de prueba en un día marcado. (b) Probar en producción subir el comprobante de una transferencia después de cobrar la mesa (PR #528). (c) Que cada vendedor active *🔔 Avisos al celular* en su teléfono, y ver llegar una cotización del sitio. (d) Subir un contrato firmado de más de 4 MB (hasta 12 MB). (e) Marcar a Tere Mujica en la rotación del sitio (Vendedores → *Cambiar el trato*). (f) Chipax: la etapa 0 del pendiente 19 | Cliente |
| 21 | **La unidad de comprobantes, a la cuenta de Koba en asadosycorderos.cl, y la carpeta *Datos para el informe*** (23-12-2026) | Hasta hoy, producción y prueba guardan en la misma unidad compartida del Workspace de lopirque.cl (`contacto@lopirque.cl`), y el cliente la quiere en la de koba. **Decidido**: cambiar ya y mover lo viejo después; la prueba, en una unidad propia, también de koba. Pasos: (1) koba crea una unidad para producción (hecha el 23-12-2026, su ID ya está en producción) y otra para la prueba; (2) suma a las dos a la cuenta de servicio del panel (`GOOGLE_SERVICE_ACCOUNT_EMAIL`) como *Gestor de contenido* y Koba es miembro de las dos: **todo pasa por su cuenta, también la conexión de Google Drive de Claude** (lo dijo el cliente el 23-12-2026), que se reconecta con ella en claude.ai → Conectores; (3) cada ID va en Configuración → *Carpeta de comprobantes*: el de producción en el panel de producción, el de prueba en una versión de prueba; (4) se comprueba abriendo como administrador `/api/fudo/mes?mes=2026-11&detalle=1` en la versión de prueba: tiene que aparecer *Datos para el informe → Fudo 2026-11.xlsx* en la unidad nueva; (5) después, alguien que administre la unidad vieja mueve primero un comprobante y Claude comprueba que el panel lo sigue abriendo; recién ahí el resto. **No sacar la cuenta del panel de la unidad vieja mientras quede algo ahí.** Noviembre ya se comparó con el exporte de Fudo y calza venta por venta | Cliente (koba) crea y cambia; Claude comprueba |
| 22 | **La cuenta robot del panel, a un proyecto de Google Cloud de Koba** (23-12-2026, lo decidió el cliente: *"para que quede todo ahí"*) | **Hecho el 23-12-2026** (ver la sección 0): la cuenta de servicio de un proyecto nuevo de Koba lee y escribe en producción y en las versiones de prueba, con el permiso de Drive `drive` (PR #545). Queda: (a) **sumar la cuenta nueva a la unidad vieja de lopirque.cl** como *Gestor de contenido* (con contacto@lopirque.cl; si no deja, activar en esa unidad *Permitir que personas ajenas a lopirque.cl accedan*): el 23-12 un comprobante viejo no abría en producción, y el cliente lo hace el 24-12; después, abrir uno para comprobarlo; (b) **Asados y Corderos usa la misma cuenta**: en Vercel no están `AYC_GOOGLE_SERVICE_ACCOUNT_EMAIL` ni `AYC_GOOGLE_PRIVATE_KEY` (lo miró el cliente el 23-12), y la cuenta nueva ya es *Editor* en sus dos planillas. **Su *Carpeta de comprobantes* de producción todavía es la unidad vieja de lopirque.cl** (sin nada guardado al 23-12): el cliente eligió dejarla para después, mientras Asados y Corderos no se use en serio; cuando se use, Koba crea una unidad para esa empresa (o se usa la de Brasas), suma a la cuenta nueva como *Gestor de contenido* y su ID va en su Configuración; (c) si `GOOGLE_CALENDAR_ID` está puesta y el calendario no se usa, se puede borrar; (d) **cuando los comprobantes viejos estén en la unidad de Koba** (pendiente 21): sacar a la cuenta vieja de las cuatro planillas y de las unidades, y después borrar su llave o su proyecto en el Google Cloud de contacto@lopirque.cl; (e) el cupo de lecturas se pide en el proyecto nuevo (pendiente 16). **Las variables son *Sensitive***: no se editan; se cambian borrándolas y creándolas de nuevo. **Vuelta atrás**: borrar las dos nuevas y crearlas con los valores de la cuenta vieja (en la bóveda), y Redeploy | Cliente (Koba); Claude comprueba |

---

## 8. Convenciones del código

**Idioma**: todo en **español de Chile** —nombres, comentarios, commits,
PR, documentación—, con tuteo y sin voseo.

**Nombres**

| Qué | Cómo | Ejemplos |
|---|---|---|
| Funciones | verbo o sustantivo en español, camelCase | `leerReservas()`, `guardarLineas()`, `asegurarColumna()`, `pagoDe()`, `comisionDe()`, `esContratado()`, `puedeGanar()`, `tienePrioridad()` |
| Componentes | PascalCase, por lo que son | `BloqueSobrecupo`, `AvisoFijo`, `BotonGuardar`, `CalendarioEquipo`, `EquipoDialogo`, `ConfigEditor`, `TarjetaLista` |
| Constantes | MAYÚSCULAS | `HOJA_TURNOS`, `COL_RESERVAS`, `ESTADO_DIA`, `MOTIVOS_AJUSTE`, `MARCO_HOY` |
| Pestañas y columnas | constantes `HOJA_*` y objetos `COL_*`, nunca el texto suelto | `COL_TURNOS.ajuste` |

**Dónde va cada cosa**

- `src/lib/`: **lógica pura con pruebas** en `lib/prueba.ts` (`npm run
  prueba`). Las cuentas de plata, fechas, cupo, comisiones y boletas viven
  ahí, y la pantalla y el servidor usan **la misma función** (lo que se ve
  es lo que se guarda).
- `src/app/api/<área>/route.ts`: rutas delgadas. El patrón: leer la sesión
  → `puede(rol, 'permiso')` (si no, 403) → `conLecturas()` con la tanda de
  pestañas precargada → validar y **descartar los campos que el navegador no
  puede escribir** (token, `ID Reserva`, `Tipo Pago`, las marcas de pagos) →
  escribir → **bitácora**.
- `src/components/`: `'use client'`. Primero se busca la **pieza que ya
  existe** (tabla en `panel/CLAUDE.md`, "Coherencia").
- La planilla, solo por `lib/sheets.ts` (`leerHoja(hoja, fresco)`,
  `batchGet`, `conLecturas()`); para saber en qué fila escribir se lee
  fresco.

**Estilo**

- **Los comentarios dicen por qué**, con la fecha, la frase del cliente y la
  decisión en negrita (`**…**`), no qué hace la línea.
- **Plata en pesos enteros**, `Math.round`; el IVA sale de restar
  (`neto + iva === total` siempre); formato `'$' + n.toLocaleString('es-CL')`.
- **Tailwind con colores en variables CSS** (tema claro y oscuro):
  `bg-panel`, `text-hueso`, `text-oro`, `verde`, `rojo`, `ambar`, `cielo`,
  `rosa`, `morado`… Botones con `.boton`, `.boton-relleno`, `.tecla`
  (`globals.css`, capa de componentes); campos con `ENTRADA`.
- **Ayudas**: `AyudaCorta` con `tema` (texto en `AYUDAS_CORTAS` de
  `lib/ayudas.ts`) o con `titulo` + `children`; el `?` grande de cada
  pantalla en `AYUDAS`; las misiones en `lib/misiones.ts`.

**Cómo se prueba**

- `npm run revisar` en `panel/`: tipos, lógica, lecturas de Google, letra
  chica, comentarios, webhook, ajuste **y las ventanas**. **Antes de cada
  PR.** Tarda unos minutos más desde el 21-11-2026, porque levanta el panel
  de ejemplo.
- **`npm run ventanas`**: abre las 91 fichas y ventanas del panel de ejemplo
  a 1280×650 y falla si una no cabe o tiene un campo corrido. **Una ventana
  o una ficha nueva se agrega a `ESCENAS` de `pruebas/ventanas.mjs` en el
  mismo PR.** Con el panel de ejemplo ya andando, se corre directo y más
  rápido: `AYUDA_URL=http://localhost:3125 AYUDA_SESIONES=<carpeta>/sesiones.json
  node pruebas/ventanas.mjs [escenas]`. `VENTANAS_FOTOS=<carpeta>` deja una
  foto de cada una (es lo que se mira para reorganizar una ventana);
  `VENTANAS_ANCHO=393 VENTANAS_ALTO=740 VENTANAS_MEDIDAS=<archivo>` mide en
  el celular, para comparar antes y después; `VENTANAS_PLAYSTATION=1` lista
  lo de `revisarPlayStation()`.
- **El panel de ejemplo**, con una planilla en memoria:
  `AYUDA_TRABAJO=<carpeta> bash pruebas/ejemplo/capturas.sh --servidor` lo
  levanta en el puerto 3125 con las sesiones de cada rol en
  `<carpeta>/sesiones.json`. Copia el panel al arrancar: después de un
  cambio hay que reiniciarlo.
- **Playwright** a 393 y 1280 con `revisarPlayStation()` de
  `pruebas/playstation.mjs`, y **medir que una tarjeta abierta quepa en
  1280×650**.
- **Las fotos de la ayuda**: `bash pruebas/ejemplo/capturas.sh <escenas>`
  (con el servidor apagado). Si una escena no encuentra lo que busca, la
  ayuda quedó atrás. **Se sacan a 400px de ancho**: un cambio que rige solo
  desde 1024px (`lg:`) no las cambia.
- **En una sesión nueva en la nube**, `panel/node_modules` no existe: primero
  `npm ci` en `panel/`. Playwright es el del entorno, no el del panel: en un
  script propio se trae con `createRequire('/')('playwright')` y
  `NODE_PATH=$(npm root -g)`.
- **Antes de proponer un cambio de cómo se ve**, se puede probar en la copia
  que arma el panel de ejemplo (`<carpeta>/panel`), que no es el repo: sirve
  para mandar capturas de antes y después sin haber tocado nada.
- **Un cambio "solo del computador" se comprueba en el celular**: el largo
  de cada pantalla y de cada ventana a 393px tiene que salir igual que antes
  del cambio. Es la forma rápida de saber que ningún `lg:` se escapó. Para
  las ventanas: medir con `VENTANAS_ANCHO=393`, guardar los cambios con
  `git stash`, medir de nuevo y comparar los dos archivos.
- **El reloj del panel de ejemplo está fijo** (viernes 13-11-2026, 14:25 de
  Chile). Un script propio con Playwright tiene que fijar el del navegador
  igual (`ctx.clock.install`), o *hoy* no calza y React avisa en rojo.
- **El panel de ejemplo se apaga solo** si se lanza en segundo plano sin un
  tiempo largo. Las fotos de la ayuda se pueden sacar con el servidor de
  pruebas andando si van por otro puerto (`AYUDA_PUERTO=3126`).
- **El sitio**: `python3 -m http.server` y Playwright; `python3
  tools/traducir.py --revisar`.

**Git y PR**

- La rama la asigna cada sesión (`claude/…`). Se commitea y empuja a medida
  que se avanza, y **al terminar un lote se abre el PR en la misma pasada**.
- Commits en español: título *"Área: qué cambió"*, cuerpo con el porqué.
- **El PR dice qué cambió y por qué, qué conviene probar en la preview,
  cuántas lecturas de Google cuesta, si cambió algún permiso y qué ayuda se
  actualizó**, con capturas.
- **Abrir el PR va sin aviso; mergearlo a `main` es publicar en producción
  y espera el *"mergea"* del cliente** (22-11-2026), también lo chico.
- Si el PR de la rama ya se mergeó, lo nuevo va rebasado sobre `main` en un
  PR propio. Nunca commits nuevos sobre historia ya mergeada.
- **Varias sesiones, de distintos modelos, trabajan en paralelo en este mismo
  proyecto** (lo dijo el cliente el 23-11-2026: *"estoy trabajando en
  distintos modelos… otros chats también están mergeando"*). Por eso **este
  archivo se actualiza siempre, al terminar cada etapa**, y **antes de
  empezar y antes de pedir el *"mergea"* se hace `git fetch origin main`**:
  si `main` se movió, la rama se pone al día primero y se lee lo que dejó el
  otro chat. Una sesión que no deja su línea acá deja a la siguiente a ciegas.
- **Dos sesiones trabajan en paralelo desde el 22-11-2026**: una sigue con
  Lo Pirque y otra con la Fase 5 (Calicanto / Asados y Corderos, notas en
  `panel/FASE5.md`). Las dos en PR chicos desde el `main` del día. **Antes de
  pedir el *"mergea"*, se trae `main` y se resuelve ahí lo que choque**,
  sobre todo `TRASPASO.md`, `CLAUDE.md` y `lib/prueba.ts`, que son los que
  tocan las dos. Cada una deja escrito acá lo suyo al cerrar cada etapa: es
  por donde se enteran una de la otra.
- **Cada cambio deja escrito en `CLAUDE.md` o `panel/CLAUDE.md` qué cambió y
  por qué**, con fecha y la frase del cliente.

---

## 9. Las reglas

Están completas en el bloque *"Reglas fijas"* al inicio de `CLAUDE.md` y en
`panel/CLAUDE.md`. Cuando el cliente dice *"regla: …"*, se anota ahí en la
misma pasada.

### Siempre

- **Proponer antes de aplicar.** Sin preguntar: leer, buscar, medir con
  Playwright, capturas en una carpeta temporal. **Con confirmación**:
  editar, commits, push, PR, todo lo que toque GitHub. Al proponer, decir qué
  archivos toca y qué efecto tiene.
- **Una captura no es un sí** (25-11-2026): una foto o un *"¿qué pasó?"* se
  contesta con el diagnóstico y una propuesta —qué archivos, qué otras
  pantallas toca— y se espera el sí explícito antes de editar.
- **El link de prueba, siempre** (25-11-2026): cada cambio terminado va con el
  link de la versión de prueba y las capturas, salvo uno chico que el cliente ya
  mandó a mergear directo.
  **Apenas existe el link, se manda** (02-12-2026), sin preguntar y sin esperar
  a las capturas ni a las pruebas.
- **No inventar datos del negocio** (precios, horarios, capacidades,
  direcciones): si falta, se pide; mejor un hueco visible que algo plausible
  y falso.
- **Español de Chile, tuteo, sobrio.**
- **Las dudas se preguntan con alternativas** (01-12-2026): selección
  múltiple, pocas opciones, la recomendada primero y marcada.
- **Mostrar sin preguntar**: todo cambio que se ve se manda con capturas
  —computador y celular, y el estado que importa— en la misma pasada. Pocas
  preguntas: solo lo que de verdad decide el cliente.
- **Nada se mergea a producción sin preguntar** (22-11-2026, reemplaza a
  los *dos caminos*): la versión de prueba va sin aviso —commit, push y PR—,
  y **mergear a `main` solo con un *"mergea"* del cliente**, también lo
  chico y también un arreglo urgente (se pregunta diciendo que es urgente).
  Antes de preguntar, `npm run revisar` y los dos chequeos de Vercel en
  verde; se le mandan las capturas y el link de la preview.
- **Coherencia**: el mismo tipo de dato con la misma pieza y el mismo peso
  en todas las pantallas; puede cambiar el tamaño, no el formato.
- **Un cambio de diseño se lleva a sus parecidos**: en el mismo PR si es la
  misma pieza, o se le pregunta al cliente nombrando las pantallas.
- **La ayuda siempre al día**: lo que cambia algo que una ayuda describe la
  actualiza en el mismo PR (texto, captura, puntos).

### Panel: lúdico, estilo PlayStation

- **Lo que se aprieta se ve que se aprieta**: botones de **36px o más**
  (**44px** lo que se usa seguido; **40px en el celular**), **letra de 13px o
  más** donde hay un dato, se distingue por forma y no solo por color, **un
  solo botón relleno por vista**, y tres tamaños: hito, acción y secundario.
- **Se juega como un videojuego, y cada sección tiene su color** (02-12-2026):
  *videojuego* es la facilidad para agregar, editar y cambiar, no el aspecto; y
  cada sección lleva su banda rellena (`BandaGrupo`) con contraste de verdad.
- **Flujos simples**: pocos pasos, botones a la vista en vez de
  desplegables, una frase que dice qué pasa al seguir.
- **Una tarjeta abierta cabe en una pantalla**: se mide en 1280×650 (y,
  donde se pueda, 393×740). Si no cabe sin romper la regla de arriba, gana
  la de arriba y el PR dice cuánto mide. **Lo mide `npm run ventanas`**, y
  una ventana nueva se agrega a sus escenas en el mismo PR.
- **Lo que explica va en su `?`**, no fijo en la pantalla. A la vista, el
  dato y la acción; un texto que se lee una vez puede ser `AvisoFijo` (con
  ✕).
- **El marco de la tarjeta manda sobre lo de adentro** (21-11-2026): el
  borde de afuera es el más grueso y oscuro y su título va en negrita; lo de
  adentro —otra tarjeta, un botón, un campo— va con menos. Y un aviso no se
  dibuja como botón.
- **Un nombre se dobla, no se corta con "…"** (21-11-2026): en una lista, el
  nombre ocupa los renglones que necesite.
- **El espacio se usa bien** (22-11-2026): en el computador, lo que cabe en
  una fila no se apila. Lo mide `revisarEspacio()` dentro de `npm run
  ventanas`; una pantalla o vista nueva se agrega a `PANTALLAS`.
- **En una lista, el mismo dato va en la misma columna** (26-11-2026): una
  pastilla, un monto, un N° o un botón en la misma vertical en todas las
  filas; cada fila deja su lugar aunque esté vacío. Lo mide
  `revisarColumnas()` dentro de `npm run ventanas` (`data-columnas` /
  `data-columna`).
- **Los formularios van alineados** (21-11-2026): los nombres de los campos
  en una columna y los valores en otra, todos partiendo en la misma
  vertical; nunca un campo pegado a su nombre porque la palabra es más
  corta. Se mira con una captura antes de cerrar el cambio, y lo mide
  `revisarAlineacion()` dentro de `npm run ventanas`.
- **Elegir de una lista que crece se hace con buscador** (`BuscarEnLista`):
  el botón directo y otro que abre la lista. Nunca un botón por persona.
- **Autoguardado por defecto**, con *Guardando… / ✓ Guardado /
  Reintentar*. **Se confirma a mano solo** lo que mueve plata, toma o libera
  cupo, cierra o corrige un día, aprueba o rechaza, le llega al cliente,
  borra o saca a alguien, toca cuentas, roles o links, o renombra algo que
  otros usan (y la Configuración).
- **Las lecturas de Google son un presupuesto**: 60 por minuto para todo el
  panel. Nada nuevo lee por su cuenta: se suma a la tanda que la ruta
  precarga (`conLecturas()`), y el PR dice cuánto cuesta (`npm run lecturas`
  lo fija).
- **Los permisos los comprueba el servidor.**
- **La plata la cierra el encargado de pagos**: anotar y respaldar es de
  quien corresponde; **confirmar** (revisado, pagado, devuelto) es del
  permiso `pagar`, a su nombre. Sin frenar el trabajo de los demás. No se
  cambia un permiso de plata sin que el cliente lo diga.
- **Antes del PR**: `npm run revisar` (con las ventanas adentro),
  Playwright a 393 y 1280 con `revisarPlayStation()`, *¿cambió algo que una
  ayuda describe?* y, si se creó una ventana o una ficha, *¿está en
  `ESCENAS`?*

### Sitio y landings: elegante y sobrio

- Fotografía real como protagonista (solo fotos del negocio, sin stock),
  **Fraunces** y **Work Sans**, dorado sobre papel tibio de día y sobre negro
  de noche, **sin signos de exclamación ni superlativos**.
- **Fácil de leer, con jerarquía** (25-11-2026): aire entre párrafos, lo clave
  a la vista (rótulo chico dorado, texto en Work Sans, lo suelto en cursiva
  Fraunces, una línea fina entre grupos); sobrio pero notable.
- **Cero JavaScript para interfaz** (las cuatro excepciones no sientan
  precedente).
- **Lo que edita el cliente vive en un solo lugar**: los precios en
  `precios.json`, los textos en el español de la raíz.
- **El sitio público vende dos experiencias** (Tradiciones y A Brasas
  abiertas, IVA incluido); **los landings de empresa, tres** (Lo Pirque,
  Brasas, Sommelier, **+ IVA**).

---

## 10. Mantener este archivo

Al terminar cada etapa, se actualiza **este archivo**: el estado (sección
0), lo hecho (4), las decisiones nuevas (5), los problemas (6) y los
pendientes (7). Es el mapa: corto donde puede, y con el detalle en la
sección de `CLAUDE.md` o `panel/CLAUDE.md` a la que apunta.
