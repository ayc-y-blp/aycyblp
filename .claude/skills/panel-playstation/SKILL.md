---
name: panel-playstation
description: Las reglas de diseño y de producto para un panel de administración — estilo "PlayStation" (botones grandes y legibles, nada de letra chica), cada tarjeta o ventana cabe en una pantalla de notebook, formularios alineados, el marco de afuera manda sobre lo de adentro, los nombres se doblan en vez de cortarse, el espacio se usa bien, la explicación va en su "?", autoguardado por defecto y la plata la confirma pagos. Úsalo al diseñar o cambiar cualquier pantalla, ventana, ficha, lista o formulario de un panel, y antes de abrir su PR.
---

# Panel: lúdico, estilo PlayStation

Son las reglas que se fueron fijando en el panel de Brasas de Lo Pirque. Los
nombres de piezas y pruebas (`TarjetaLista`, `npm run ventanas`…) son de ese
proyecto: en uno nuevo se crean sus equivalentes, y **la regla es la misma**.
Lo que se puede medir, se mide con una prueba y no con la memoria.

## 1. Lo que se aprieta se ve que se aprieta

- Botones de **36px o más**; **44px** lo que se usa seguido; **40px en el
  celular**.
- **Letra de 13px o más** donde hay un dato. 9–11px son para una marca de
  agua, no para decir un estado.
- Un botón tiene borde o relleno: no es un texto gris que resulta ser un
  enlace.
- **Se distingue por forma y no solo por color**: una pastilla con borde se
  reconoce sin leerla; un cuadradito de 8px junto a una palabra, no.
- **Un solo botón relleno por vista**, y tres tamaños: hito, acción y
  secundario.
- **Contraste de verdad**: las opacidades bajas (`/35`, `/40`) son para lo
  secundario; un rótulo que se lee con sol va a `/60` o más.
- **Un aviso no se dibuja como botón**: lo que no se aprieta va sin borde
  grueso ni esquinas de botón (una pastilla fina).
- Los números que se miran de lejos van grandes.
- **En el celular, contraste de verdad y nada que adivinar** (regla del
  cliente, 2026-12-03): un filtro o botón secundario lleva borde de 2px que se
  note y letra a `/80` o más; el elegido va relleno de su color. Una fila de
  botones hermanos no deja uno solo en el renglón de abajo: cede el número o una
  palabra, o se reparten el ancho. Se mira con una captura a 393px.
- **En el celular, cada nivel en su lugar** (2026-12-03): la acción principal,
  las vistas y filtros (juntos, en su marco con nombre, más chicos) y lo
  informativo (una línea chica o su `?`) no van apilados como un solo bloque.
- **En el celular, letra de juego en línea, no de 1985** (2026-12-03): dos
  puntos más grande que en el computador (13→15, 14→16; botones a 16 en semi
  negrita), margen de página de 12px, y una línea de datos se compacta en una
  línea. Grande con jerarquía y aire, no palabras grandes sin orden.
- **El ☰ Menú, por secciones** (2026-12-03): en el celular desde 5 páginas y
  en el computador desde 12; con menos, botones sueltos. El ☰, siempre en el
  extremo izquierdo, con las tres líneas y bien marcado. Abre un panel con las
  secciones a la vista, cada una con su color, y las páginas como botones
  grandes: un toque y se llega. La página de inicio va aparte, al lado.

- **Se juega como un videojuego, y cada sección tiene su color.** *Videojuego*
  es **cómo se usa**, no cómo se ve: agregar, editar y cambiar algo se hace ahí
  mismo, de un toque, con respuesta inmediata y vuelta atrás, sin ventanas ni
  pasos de más; el estilo del panel no cambia (nada de píxeles ni adornos). La
  vara es *un juego de la última generación*: lo importante se lee de un
  vistazo aunque esté plegado, y lo que se aprieta responde al toque —se
  ilumina, se hunde, se despliega— y dice lo que va a pasar (*Abrir ▼*). Y
  **cada sección de una pantalla lleva un color propio y contraste de verdad**:
  una banda rellena arriba con su ícono, su título y cuántos trae; dos
  secciones vecinas nunca van las dos en gris ni del mismo color. Una sección
  nueva nace así, sin que el cliente lo pida.
- **Los títulos de secciones hermanas pesan lo mismo** (regla del cliente,
  2026-12-02): fichas o bandas del **mismo ancho**, en **un renglón** y con el
  **mismo borde izquierdo**. Nunca cada ficha a la medida de su texto, ni una
  doblada en dos renglones. Se fija el ancho de la más larga.

## 2. Flujos simples

Pocos pasos, botones a la vista en vez de desplegables, y **una frase que
dice qué pasa al seguir**. Elegir de una lista que crece se hace con
**buscador**: dos botones, el directo (*No, directo*) y otro que abre la lista
con buscador (*Por un socio…*). Nunca un botón por persona.

## 3. Una tarjeta abierta cabe en una pantalla

- Se mide en **1280×650** (notebook con barra del navegador) y, donde se pueda,
  en **393×740**. Menos aire, el nombre al lado del campo, lo secundario
  plegado o en su `?`.
- Si no cabe sin romper la regla 1 (botones bajo 36px, letra bajo 13px),
  **gana la regla 1** y el PR dice que no cupo y cuánto mide.
- **Lo mide una prueba**: abre cada ficha y cada ventana a 1280×650 y falla si
  una que cabía deja de caber o aparece un campo corrido. Lo que aún no cabe
  se anota con su alto y **solo puede bajar**.
- **Una ventana o ficha nueva se agrega a la lista de escenas en el mismo
  PR**: lo que no está en la lista no se mide.
- En el computador, el espacio se gana quitando aire, no achicando botones ni
  letra. El celular tiene que medir lo mismo que antes.

## 4. Las tarjetas de una fila van parejas, y el espacio se usa bien

- En tarjetas lado a lado, **el mismo dato queda a la misma altura en todas**:
  nada baja de renglón en una y en la otra no. Se diseña con el peor caso (el
  número más largo, todas las pastillas); si falta ancho, cede lo secundario,
  no se dobla la fila.
- **Lo que cabe en una fila no se apila.** En el computador, un botón solo en
  su fila, una frase suelta bajo unos filtros o un rótulo sobre dos tarjetas
  chicas van en la fila de al lado. Lo que se deja así a propósito se anota con
  su porqué. En el celular las filas se apilan a propósito.
- Antes de cerrar un cambio en una tarjeta, se mira **una fila con tarjetas
  llenas y vacías juntas**.
- **En una lista, el mismo dato va en la misma columna en todas las filas**:
  una pastilla, un monto, un N° o un botón quedan en la misma vertical
  —centrados o al borde—, mida lo que mida el nombre de al lado. Para eso cada
  fila deja su lugar aunque esté vacío (una grilla con columnas compartidas,
  como `subgrid`). Lo mide una prueba que compara la posición del mismo dato
  entre filas; una lista nueva marca sus columnas en el mismo cambio.

## 5. Los formularios van alineados

Los **nombres de los campos van en una columna y los valores en otra**: todos
los nombres miden lo mismo, así que cada campo, valor y fila de botones parte
en la misma vertical. Nunca un campo pegado a su nombre porque la palabra es
más corta. Un segundo dato en la misma fila va a la derecha. Antes de cerrar un
cambio que toque un formulario, se mira en una captura que los bordes
izquierdos calcen.

## 6. El marco de la tarjeta manda sobre lo de adentro

El borde de afuera es **el más grueso y el más oscuro**, y su título va en
negrita; lo de adentro —otra tarjeta, un botón, un campo, un aviso— va siempre
con menos. Tres escalones: el grupo (3px oscuro), la tarjeta de adentro (2px),
botones y campos (2px claros). Se ve de un vistazo en qué tarjeta estás.

## 7. Un nombre se dobla, no se corta

En una lista, el nombre de una persona, un cliente o un producto ocupa los
renglones que necesite: *Matías P…* no dice quién es. Los botones de la fila no
se mueven; el nombre ocupa lo que sobra y la fila crece. Con "…" quedan solo un
título entre flechas, un código y el texto de un botón.

## 8. Lo que explica va en su `?`

A la vista quedan el dato y la acción. El porqué y el cómo funciona van en la
ayuda corta o en el `?` de la pantalla, porque la gente se capacita y el texto
constante molesta. Un texto que se lee una vez es un aviso con su ✕. Una frase
que dice qué pasa al apretar un botón sí se queda.

## 9. Autoguardado por defecto

Todo lo que se escribe se guarda solo, con el estado a la vista (*Guardando… /
✓ Guardado*, y *Reintentar* en rojo si falla). **Se confirma a mano solo** lo
que:

1. mueve plata (pagos, cobros, devoluciones);
2. toma o libera cupo (ganar, cancelar, soltar, ampliar, abrir o cerrar un día);
3. cierra o corrige un día;
4. aprueba o rechaza algo;
5. le llega al cliente (mandar la cotización o el contrato);
6. borra, desactiva o saca a alguien;
7. toca cuentas, roles o links;
8. cambia el nombre de algo que otros usan, o la configuración que afecta al
   sitio público.

**Lo que no está en esa lista y se puede devolver se hace de un toque, con
*↺ Deshacer* unos segundos** (marcar una tarea hecha, reabrirla): nunca un botón
que abre una caja con otro botón para lo mismo.

Lo manual pregunta con una ventana que dice qué va a pasar; si pide motivo,
queda en la bitácora. **Corregir un día cerrado no pide un motivo escrito**: el
panel arma la lista de lo que cambió, se confirma con una casilla y esa lista
es lo que queda en la bitácora.

## 10. Coherencia entre pantallas

- **El mismo dato, la misma pieza, el mismo peso** en cada pantalla (lo cotizado,
  el estado del día, *hoy*, *Mías*, un aviso, una fecha, un precio). Varía el
  tamaño, no el formato.
- **Un cambio de diseño se lleva a sus parecidos**: si es la misma pieza, en el
  mismo PR; si hay duda, se pregunta nombrando las pantallas. Lo que mejor
  cumple esto es una pieza compartida: el cambio llega solo a todas partes.
- Mantener una **lista de piezas compartidas** en el `CLAUDE.md` del panel (dato
  → pieza) y buscarla antes de dibujar algo.
- **La misma estructura en las pantallas parecidas**: dos vistas de lo mismo
  llevan las barras en el mismo orden (*← Volver* al extremo izquierdo, la
  acción principal a su lado, los botones que cambian de vista al extremo
  derecho, con el mismo diseño) y la misma segunda fila (los filtros de *de
  quién* a la izquierda, el periodo a la derecha). Una lista con los mismos
  datos que otra los ordena en las mismas columnas.

- **Un aviso se muestra solo mientras se puede hacer algo con él** (regla del
  cliente, 2026-12-23: *"establecer una regla de revisión que comprueba estas
  lógicas antes de mostrar un aviso, y en caso de duda, preguntar por multiple
  choice"*). Antes de mostrar uno —nuevo, o al tocar uno que ya está— se
  contesta: **¿sigue vivo lo que avisa?** (no una cotización perdida),
  **¿todavía es a tiempo?** (no un día que pasó o que se cerró), **¿lo que pide
  se puede hacer?** (que el servidor no rechace el botón al que lleva) y **¿hay
  plata?** (entonces no se va con la fecha: se va cuando alguien la resuelve).
  Si no está claro cuándo se va, se le pregunta al cliente con alternativas.
  **Lo mide una prueba**: todo aviso dice cuándo se va en `CUANDO_SE_VA`
  (en Brasas, `panel/src/lib/vigenciaAvisos.ts`), y uno nuevo sin eso no pasa.

## 11. La plata y los permisos

- **La plata la cierra una persona responsable** (el encargado de pagos).
  Anotar y respaldar es de quien corresponde; **confirmar** —revisado, pagado,
  devuelto— es suyo y queda a su nombre en la bitácora. Sin frenar a los demás:
  ganar una cotización sigue dependiendo del cobro anotado, no del revisado.
- **Al diseñar algo con números**: *¿quién lo confirma?*
- **Los permisos los comprueba el servidor.** La pantalla solo deja de dibujar lo
  que la cuenta no puede. Ningún permiso de plata cambia sin que el cliente lo
  diga.
- **Las lecturas a servicios externos son un presupuesto** (en Brasas, 60 por
  minuto a Google): nada nuevo lee por su cuenta; se suma a la tanda que la ruta
  ya precarga, y el PR dice cuánto cuesta.

## 12. Antes del PR

- [ ] Pruebas, tipos y la prueba de ventanas/alineación/espacio.
- [ ] Pasada visual a 393 y 1280 px, más 1262×573.
- [ ] ¿Cambió algo que una ayuda describe? Se actualiza en el mismo PR (texto,
      captura y puntos; las capturas se rehacen con el script, contra datos de
      ejemplo, nunca contra datos reales).
- [ ] ¿Es una ventana o ficha nueva? ¿Está en la lista de escenas?
- [ ] ¿Se parece a otra pantalla? ¿Se llevó el cambio a sus parecidos?
- [ ] ¿Hay plata? ¿Quién la confirma?
- [ ] ¿Muestra un aviso? ¿Cuándo se va? (vivo, a tiempo, se puede hacer, plata)
- [ ] Capturas y link de la preview al cliente; **preguntar antes de mergear**.

## Reglas del 2026-12-03

- **El dorado y el café son de los botones**: una sección, una caja de semana o
  una banda de mes lleva un color propio de la paleta (celeste, añil, morado,
  rosado, verde), nunca el dorado ni el café ni un tono parecido.
- **Una tarjeta que se despliega se pliega tocando su cabeza** (la línea de la
  fecha o del nombre); el botón *▴ Plegar* sigue al pie. Los bloques de una
  pantalla también se pliegan: la fila del título —su banda, lo importante en
  una línea y una tecla que dice *Abrir ▼ / Plegar ▲*— abre y pliega.
- **Donde un bloque despliega información que el rol puede cambiar, ese rol ve
  *✎ Editar* en la misma fila.** La acción principal (*Agregar reserva*) no se
  pliega: se aprieta también con el bloque cerrado.
- **Lo que el cliente pide de cómo se ve se lleva sin preguntar a todas las
  vistas con el mismo patrón**, en el mismo PR.

