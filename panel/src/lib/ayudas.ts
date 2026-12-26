/**
 * Los textos de ayuda del panel, **todos en este archivo**.
 *
 * Lo pidió el cliente: *"un sistema de enseñanza interactiva dentro del sitio
 * para los que lo acceden la primera vez… signo de interrogación, clic,
 * quiero aprender más y se abre y aprendo más sobre esto"*.
 *
 * **Están juntos a propósito.** Si cada pantalla escribiera su propia
 * explicación dentro de su JSX, corregir el tono o una palabra sería recorrer
 * doce archivos, y nadie podría leer de una sentada lo que el panel le está
 * enseñando a la gente. Acá se lee entero y se corrige en un lugar.
 *
 * **Cómo están escritos**, que es la parte que importa:
 *
 * - **Dicen qué se hace, no qué es.** "Acá se mira cómo viene la ocupación"
 *   sirve; "esta pantalla muestra una grilla de fechas" no le sirve a nadie.
 * - **Sin palabras del oficio.** Ni endpoint, ni registro, ni sincronizar.
 *   Quien abre esto es alguien que está aprendiendo a usar un panel por
 *   primera vez, muchas veces con el teléfono en la mano.
 * - **Cortos.** Tres párrafos y unos pasos. Una ayuda larga no se lee, y una
 *   que no se lee es peor que ninguna porque ocupa el lugar de la buena.
 * - **No inventan datos del negocio.** Ningún precio, ningún horario, ninguna
 *   capacidad: eso sale de la planilla y cambia. Acá se explica el panel.
 */

export interface Ayuda {
  /** El título de la ventana. */
  titulo: string;
  /** Un párrafo por elemento. */
  cuerpo: string[];
  /** "Cómo se usa", en pasos numerados. Opcional. */
  pasos?: string[];
  /** La advertencia que conviene leer antes de tocar algo. Opcional. */
  ojo?: string;
}

export const AYUDAS: Record<string, Ayuda> = {
  calendario: {
    titulo: 'El calendario de reservas',
    cuerpo: [
      '🔔 Pendientes, arriba, junta lo que te toca trabajar en esta pantalla: lo que hay que aprobar o revisar '
      + 'y tus tareas. Parte cerrado, con su número, y va en rojo si algo está atrasado. Al encargado de pagos '
      + 'le muestra además a quién falta pagarle —trabajadores, extras y vendedores—, lo trabajado hasta el '
      + 'domingo de la semana pasada: cada casillero abre el Informe ya filtrado.',
      'Acá se ve cómo viene cada día que recibe público: cuánta gente hay '
      + 'reservada, cuánto cupo queda y qué menús pidieron.',
      'En el celular cada día parte plegado, en una línea con su estado, cuánta gente '
      + 'tiene y lo cotizado: tócalo y se abre su tarjeta entera ahí mismo; ▴ Plegar el día lo vuelve a cerrar. '
      + 'En el computador se ven las tarjetas completas.',
      '☰ Días con algo · 📅 Calendario cambia cómo se ven los días. Días con algo es la vista de '
      + 'siempre: solo los días abiertos o con reservas, por semana. Calendario muestra el mes entero '
      + '(o la semana) como un calendario, siete columnas de lunes a domingo, y cada día dice en '
      + 'corto cuánta gente tiene sobre su cupo, su estado y lo cotizado. Toca un día y se abre su '
      + 'tarjeta de siempre bajo su semana; ▴ Cerrar el día, o tocarlo otra vez, la cierra. El '
      + 'panel recuerda en tu cuenta la vista que elegiste.',
      'La pastilla rosada de un día —1 cotización · 80 posibles— se aprieta: abre las cotizaciones '
      + 'en curso de ese día, con quién gestiona cada una (👤) y lo cotizado.',
      'Si cotizas, ves además ✎ borradores y ○ candidatos: lo que todavía no se manda. No cuentan como '
      + 'gente posible ni ocupan cupo. El vendedor ve los suyos; de operaciones hacia arriba, los de todos. '
      + 'Cotizado: Todas · Mías · 👤 Por vendedor… filtra solo lo cotizado: las reservas y el cupo siguen '
      + 'siendo los del día entero. + Agregar cotización abre una cotización nueva.',
      'El punto de color y la palabra que va debajo dicen en qué está ese '
      + 'día: público es un día normal abierto en el sitio, privado es un '
      + 'día tomado por un evento, cerrado es un día que no recibe gente, y '
      + 'sin cupo es un día al que todavía nadie le puso cuántas personas '
      + 'caben.'
    ],
    pasos: [
      'Apreta la fecha de un día para ver quiénes vienen.',
      '🗒 Nota es la nota del día: si es larga va cortada en dos renglones con …; apriétala (▾ Ver toda) para leerla entera y otra vez para plegarla.',
      'La anfitriona también lo ve, para preparar los días: anota reservas en la página de cualquier día, también uno que ya pasó (si no está cerrado), y de hoy en adelante corrige las anotadas a mano y les asigna la mesa. En una de Shopify, ✎ Editar le deja cambiar el nombre, el teléfono, el día, la mesa, la nota y quiénes vienen: lo comprado va con candado. Lo que costó el equipo y la propina no le salen.',
      'Apreta Equipo al pie de la tarjeta para planificar quién trabaja: la '
      + 'tarjeta se da vuelta y muestra el resumen.',
      'Agregar reserva anota a alguien que llamó o escribió por WhatsApp.',
      'Lo que viene · Semana · Mes, en el marco dorado: Lo que viene muestra '
      + 'desde hoy, como siempre; Semana y Mes, con ◀ ▶, van a las semanas y '
      + 'los meses que pasaron para revisar sus reservas. Del pasado salen los '
      + 'días que se abrieron o que tuvieron reservas. ← Calendario, en un día, '
      + 'vuelve al mismo periodo, con ese día al medio de la pantalla y marcado '
      + 'un momento.',
      '🛒 Shopify · ✍ A mano · 🤝 Cotización dejan ver solo las reservas que '
      + 'vienen de ahí: la gente, la barra y lo que falta cobrar de cada día '
      + 'cuentan solo esas, y el cupo y el color siguen siendo los del día '
      + 'entero. Con 🤝 Cotización se ve además lo cotizado sin ganar. Se '
      + 'aprieta otra vez para soltarlo, y al abrir un día sigue puesto.',
      'Enviar planilla semanal copia un link que se manda al grupo. Ese link '
      + 'no muestra plata ni nombres de clientes.',
      'Estadísticas (operaciones, pagos, gerencia y administración) abre los '
      + 'números de las reservas en grandes rasgos: cuántas, no-shows, plata '
      + 'y de dónde vienen.',
      'Si haces los pagos, arriba te llega lo que tienes que revisar: los '
      + 'pagos que alguien anotó a mano, los descuentos ya aplicados, las '
      + 'cuentas o tarifas que cambió otro y los acuerdos adicionales de una '
      + 'cotización. Ya rigen; los cierras con ✓ '
      + 'Revisado, ✓ Visto o ✓ Confirmar. Lo cobrado en la mesa con tarjeta o en '
      + 'efectivo no llega acá: se revisa solo la transferencia (el efectivo, en Caja '
      + 'chica). Cada pago dice cuánto se pagó (sin '
      + 'monto en la reserva, el total de la mesa; si no está, sin monto '
      + 'anotado), y Pagos por revisar, cuánto suman.',
      'Con varios pagos por revisar, ✓ Marcar todos como revisados cierra de una vez los '
      + 'completos: primero dice cuántos son y cuánto suman. Los que no tienen monto, los '
      + 'canjes y los que esperan su comprobante quedan en la lista.'
    ],
    ojo: 'Abrir un día acá lo pone en el sitio para recibir reservas. '
       + 'Planificar equipo, en cambio, no abre nada.'
  },

  dia: {
    titulo: 'El día completo',
    cuerpo: [
      'Todo lo de una fecha en una pantalla: quiénes reservaron, quién '
      + 'trabaja y qué actividades extras hay contratadas.',
      'En el computador, qué preparar y cómo viene el pago van siempre a la vista. '
      + 'Cada bloque —qué preparar (en el celular), las mesas, el equipo, las actividades '
      + 'extras y las cotizaciones— parte plegado, con lo '
      + 'importante en su fila: cuántos, cuánto y, en ámbar, lo que falta. Un '
      + 'toque en cualquier parte de la fila lo abre (Abrir ▼) y otro toque, en '
      + 'la misma fila, lo pliega (Plegar ▲); las reservas tienen además ▴ '
      + 'Plegar al pie. Quien puede cambiar lo que muestra un bloque tiene ✎ '
      + 'Editar en su fila. Las reservas del día parten abiertas, y se pliegan '
      + 'igual con su fila; Agregar reserva se aprieta también con las '
      + 'reservas plegadas.',
      'El botón de arriba a la izquierda vuelve a donde venías: ← Mi panel, '
      + '← Turnos, ← Recepción… Si llegaste desde el calendario, ← Calendario, '
      + 'a la misma semana o al mismo mes. Al volver, el día queda al medio de '
      + 'la pantalla y marcado un momento, también con el botón Atrás.',
      'En la lista de reservas, el círculo de cada una dice cómo va el pago; '
      + 'ábrela con “+” para ver qué compró, cómo ingresarla en Fudo y su '
      + 'contacto. 💬 WhatsApp abre el chat directo, con el saludo ya escrito y '
      + 'firmado por ti.',
      'Una reserva que viene de una cotización con precios negociados lleva '
      + '≠ Acordado: su caja de Fudo trae cada línea acordada —el arriendo, el '
      + 'show, los descuentos— con el valor que se ingresa en Fudo, siempre con '
      + 'IVA, para cerrarla con esos precios y no con la carta. Al anotar el '
      + 'valor final, si queda bajo lo acordado, avisa antes de guardar.',
      '⚠ Ojo: condiciones especiales, en rojo: la cotización de esa reserva '
      + 'cambió lo que incluye un producto o sus bebestibles, solo para ella. '
      + 'Arriba del día salen todas, y abierta, la reserva dice lo cambiado. '
      + 'El día antes y el día, lo ven también la Recepción, Mi panel de la '
      + 'encargada de turno y el link de la barra, los garzones, la parrilla y '
      + 'la cocina.',
      'El teléfono y el correo de una reserva los ve quien la atiende: la '
      + 'administración, el encargado de turno de hoy en adelante y el vendedor '
      + 'solo en las suyas. Si te llega con 🔒 y tapado (···· 5678), pídeselo a '
      + 'quien la anotó.',
      'Si una persona tiene dos reservas ese día, se atienden como una. El panel sugiere «🔗 Unir con '
      + 'la otra de…» cuando coinciden el nombre completo o el teléfono, y nunca une solo; «🔗 Unir con otra…», '
      + 'dentro de la reserva, busca cualquiera del día. Unidas, quién vino, la mesa y el valor final se marcan una '
      + 'vez para todas, y del total se descuenta lo que pagó cada una. Cada reserva conserva su pedido y su pago: '
      + 'ábrela para marcarla aparte, y con ✂ Separar vuelve a ir sola.'
    ],
    pasos: [
      'Arriba de la lista, los filtros se suman: cómo va el pago (Todas · '
      + 'Pagadas · Abonadas · Sin pagar), Mías, y de dónde viene la reserva '
      + '(🛒 Shopify · ✍ A mano · 🤝 Cotización), que se aprieta otra vez para '
      + 'soltar; si lo elegiste en el calendario, el día abre con él puesto. '
      + 'Exportar CSV baja lo que se ve.',
      '✓ Vino y ✕ No vino, en la línea de cada reserva —cerrada o abierta—, '
      + 'marcan quién vino desde el mismo día, a cualquier hora. Los usan el encargado de '
      + 'turno, operaciones, pagos, la gerencia y el administrador; apretar el '
      + 'marcado lo deja sin marcar. En un día cerrado es corregirlo: se '
      + 'confirma con la casilla. La anfitriona marca en la Recepción.',
      'Al abrir una reserva, en el computador va a la izquierda cómo '
      + 'ingresarla en Fudo —lo acordado— y a la derecha la mesa: lo que se '
      + 'sumó, el valor final de Fudo y cómo pagó lo que faltaba (efectivo, '
      + 'transferencia o tarjeta).',
      'Editar abre la reserva para corregir un teléfono, un menú o el estado '
      + 'del pago. Marcarla Pagada o Abonada le avisa al encargado de pagos, '
      + 'que la revisa. En una de Shopify, lo que cambies acá se queda: la '
      + 'tienda ya no lo reescribe. El encargado de turno edita cualquiera, '
      + 'la haya anotado quien la haya anotado; la anfitriona, las anotadas a '
      + 'mano de hoy en adelante. Ahí mismo va 🏷 Descuento: los estándar valen '
      + 'al tiro y otro % queda por aprobar.',
      'Si el cliente avisa que no viene, ✕ Se cayó… pide el motivo, libera su '
      + 'lugar y la pasa a Se cayeron, plegado al final de la lista. ↺ No, sí '
      + 'viene la devuelve. Borrar queda para el administrador, en una '
      + 'reserva anotada a mano dos veces por error; y la anfitriona tiene '
      + '🗑 Eliminar en las que anotó ella, de hoy en adelante y sin plata anotada.',
      'Si un pedido de Shopify quedó dos veces en la planilla, el aviso '
      + 'naranjo trae 🧹 Limpiar la fila de más: queda una, con todo lo que se '
      + 'le anotó.',
      'Con el día cerrado, editar una reserva o darla por caída es '
      + 'corregirlo: el panel muestra lo que cambia, lo confirmas y guardas. '
      + 'Eso queda en la bitácora, con tu nombre.',
      'La mesa, en cada reserva abierta: quién se sumó —con su menú o a la '
      + 'carta—, que se prepara desde el lunes de su semana, y el valor final de '
      + 'la cuenta en Fudo, desde el mismo día. Arriba, Las mesas suma los valores finales del día y '
      + 'dice cuántas mesas faltan, para compararlo con Fudo.',
      'Con el valor final, la mesa dice Ya pagado y Falta por cobrar: quien '
      + 'cobra elige cómo pagó el resto y aprieta ✓ Pagó todo. Las mesas suma '
      + 'además el Efectivo del día, que entró a la caja chica.',
      '✎ Editar equipo —o Planificar equipo, si todavía no hay nadie—, en la '
      + 'fila del bloque Equipo, abre la ventana donde se escriben los montos '
      + 'y la propina; ✎ Editar actividades, la de las actividades extras.'
    ],
    ojo: 'El día se cierra en Turnos, no acá.'
  },

  turnos: {
    titulo: 'El calendario del equipo',
    cuerpo: [
      'El mes completo, día por día, para asignar gente a cualquier fecha — '
      + 'incluidos los días que no reciben público, como un montaje o una '
      + 'preparación.',
      'Si un día tiene equipo asignado y no recibe gente, el panel lo llama '
      + 'día de preparación. No hay que marcarlo: se deduce solo.',
      'Arriba aparecen los días que ya pasaron y a los que les falta algo '
      + 'para poder cerrarse. Entrar acá es que la pantalla te diga qué '
      + 'queda pendiente.',
      'En cada día del mes, la pastilla 👥 dice cuánta gente hay en el equipo, '
      + 'y la de al lado cuánto cuestan sus sueldos, sin la propina: la '
      + 'jornada, las horas extra y los ajustes. Cuenta a quien todavía no se '
      + 'marcó y deja afuera a quien no vino, igual que la tarjeta del día en '
      + 'Reservas. La ventana del día lo dice arriba.',
      'Faltan N avisa que, según la regla de cada puesto, falta gente ese día. '
      + 'Desde el día siguiente ya no avisa: ese día no se puede reforzar.'
    ],
    pasos: [
      'Apreta cualquier día del mes para abrir su ventana.',
      'Elige a cada persona en el puesto que le toca.',
      'Marca Vino o No vino de cada una.',
      'Escribe la jornada, los ajustes y la propina del día. Un ajuste es '
      + '− Descontar (adelanto, llegó tarde, rompió algo) o + Sumar (hora extra, '
      + 'mérito, feriado): el monto va sin signo, el motivo con un botón y '
      + 'cómo se pagó, en efectivo o por transferencia, y se anota con ✓ '
      + 'Guardar. Guardado queda en una fila; tocarla lo vuelve a abrir.',
      'Antes de cerrar, cierra la propina: el botón 🔒 Cerrar la propina, al '
      + 'lado de la propina del día, dice que ese monto es el final (también '
      + 'si fue $0). Si después cambia el monto, se cierra de nuevo.',
      'Cerrar el día pregunta antes y muestra lo que estás declarando. No '
      + 'deja cerrar con algo sin resolver, y lo dice en rojo con dónde se '
      + 'arregla: alguien del equipo sin marcar, una actividad extra sin '
      + 'confirmar, una reserva sin Llegó o No vino, una mesa que llegó sin su '
      + 'valor final o con algo por cobrar, y la propina sin cerrar. Queda '
      + 'anotado con tu nombre y la hora, y desde ahí el día queda en solo '
      + 'lectura.',
      'Si un día cerrado tiene un error, el administrador o quien hace los '
      + 'pagos aprieta Corregir este día y arregla lo que haga falta. Abajo '
      + 'va apareciendo la lista de lo que cambió: se marca la casilla '
      + 'Confirmo estos cambios y se guarda. Esa lista queda en la bitácora, '
      + 'con su nombre. El día sigue cerrado.'
    ],
    ojo: 'Planificar el equipo de un día que no abre no lo abre al público: '
       + 'los turnos no tocan lo que ve el sitio.'
  },

  equipo: {
    titulo: 'La lista del equipo',
    cuerpo: [
      'Quiénes trabajan, en qué puesto y cómo se les paga. Cada persona es '
      + 'una línea; se aprieta y se abre su ficha completa.',
      'El link personal es una dirección que se le manda a cada uno por '
      + 'WhatsApp. Le muestra sus propios turnos y nada más: no ve reservas, '
      + 'ni a los demás, ni lo que gana nadie.'
    ],
    pasos: [
      'Apreta la línea de una persona para ver y corregir su ficha.',
      'Desactivar la saca del planificador y le cierra su link, pero conserva '
      + 'todos sus turnos pasados.',
      'La cuenta bancaria y el pago por jornada se guardan directo y quedan en '
      + 'la bitácora. La tarifa —hora extra, jornada de preparación, sueldo de '
      + 'contrato o modalidad— queda por confirmar hasta que la mire el encargado '
      + 'de operaciones, pagos o la gerencia.',
      'Administrar puestos abre la lista de puestos, donde también se ordenan '
      + 'con las flechas.',
      'Cambiarle el nombre a una persona o a un puesto se confirma, y sus '
      + 'turnos van con él: los de una persona, con sus pagos, boletas y '
      + 'ajustes; los de un puesto, con las fichas que lo tienen de habitual.',
      'Si un nombre se corrigió directo en la planilla, arriba sale "Hay '
      + 'turnos con un nombre que no está en la lista": con Es… (o Pasar a… '
      + 'para un puesto) le dices a quién corresponde.',
      'Si la misma persona quedó en dos fichas, abre la que sobra y aprieta '
      + '⇄ Unir con…: eliges la buena, sus turnos, ajustes, pagos y boletas '
      + 'pasan a esa y la ficha que sobra se borra. La buena queda como está.'
    ],
    ojo: 'A quien ya trabajó alguna vez se le desactiva, no se le quita: sus '
       + 'turnos son el registro de quién trabajó qué día.'
  },

  /**
   * El `?` que va al lado del botón del link, dentro de la ficha.
   *
   * No es la ayuda de una pantalla sino la de un botón, y es el único caso:
   * la pregunta —*¿qué va a ver esta persona cuando lo abra?*— se hace justo
   * antes de mandarlo por WhatsApp, y la respuesta decide si se manda.
   */
  link: {
    titulo: 'El link personal',
    cuerpo: [
      'Es una dirección propia de esa persona. Se la mandas por WhatsApp, '
      + 'ella la aprieta y ve su página. No pide contraseña ni correo.',
      'Lo que ve: sus próximos turnos —qué día, desde qué hora, en qué '
      + 'puesto, cuánta gente se espera y qué menús hay que preparar— y lo '
      + 'que ganó, día por día: la jornada, las horas extra, los ajustes con '
      + 'su motivo y su parte de la propina. Abre en el mes en curso, con la '
      + 'boleta del mes; con Semana baja a una semana, y con ◀ ▶ se mueve.',
      '🪪 Tus datos: ahí mismo puede actualizar su teléfono, su cuenta '
      + '(banco, tipo y número) y su correo. Se guarda al tiro, y en el '
      + 'Informe y en la bandeja de la portada queda ⚠ Por confirmar: datos '
      + 'cambiados por él, hasta que pagos o operaciones lo confirman antes de '
      + 'transferir. La ficha de Equipo lo dice con ⚠ Cambiado por él.',
      '📲 Tenlo como app y 🔔 ¿Te avisamos al celular?: arriba de su link le ofrece dejarlo como un ícono en su teléfono (en iPhone, con '
      + 'Compartir → Agregar a pantalla de inicio) y activar los avisos con un toque: cuando se le paga, el día antes de su turno, cuando '
      + 'tiene que emitir la boleta y lo que le mandes en la libreta.',
      'Lo que no ve: reservas, nombres de clientes, a los demás trabajadores '
      + 'ni lo que gana nadie más.'
    ],
    pasos: [
      'Copiar link personal te lo copia; la primera vez, además, se lo crea. '
      + 'Pégalo en su WhatsApp.',
      'Renovar crea uno nuevo y deja el anterior inservible al instante: es '
      + 'lo que hay que hacer si alguien pierde el teléfono.',
      'Quitar link lo apaga del todo. Lo hacen el administrador, el encargado '
      + 'de pagos y la gerencia; los encargados lo mandan y lo renuevan.'
    ],
    ojo: 'Quien tenga el link ve esa página, así que es de una sola persona '
       + 'y no se manda al grupo. Desactivarla también se lo cierra.'
  },

  extras: {
    titulo: 'Las actividades extras',
    cuerpo: [
      'Lo que se contrata aparte del equipo y por día: los jinetes, las '
      + 'pintacaritas, el castillo inflable.',
      'Van separadas del equipo porque no son lo mismo: no cobran una '
      + 'jornada, no entran en el reparto de la propina, y no aparecen en la '
      + 'planilla que se le manda al grupo.',
      'Se juntan en un solo lugar: la planilla que descarga quien paga, donde '
      + 'cada fila dice si es equipo o actividad extra.',
      'En cada día del mes, la pastilla 🎠 dice cuántas actividades hay y la '
      + 'de al lado, cuánto cuestan.'
    ],
    pasos: [
      'Apreta un día del mes para agendar a quien venga.',
      'Marca Vino o No vino cuando ya pasó el día.',
      'Con el + de su línea cambias la actividad o el monto, y con − Descontar '
      + 'o + Sumar anotas un ajuste con su motivo y cómo se pagó, y ✓ Guardar, '
      + 'igual que en el equipo.',
      'Abajo, la lista de colaboradores guarda a los que se repiten, con su '
      + 'monto habitual y su cuenta. La cuenta se guarda directo y queda en la '
      + 'bitácora; un monto habitual cambiado queda por confirmar hasta que lo '
      + 'mire el encargado de operaciones, pagos o la gerencia.',
      'Cambiarle el nombre a un colaborador se confirma, y sus días, pagos y '
      + 'boletas van con él. Si un nombre se corrigió en la planilla y quedó '
      + 'suelto, Es… le dice a quién corresponde.',
      'Si el mismo colaborador quedó en dos fichas, abre la que sobra y '
      + 'aprieta ⇄ Unir con…: sus días, pagos y boletas pasan a la buena y la '
      + 'que sobra se borra.'
    ],
    ojo: 'Una actividad sin confirmar no suma: agendar no es pagar.'
  },

  presupuestos: {
    titulo: 'Las cotizaciones',
    cuerpo: [
      '🔔 Pendientes, al lado de + Cotizar, junta lo que te toca: las listas que no figuran como mandadas, '
      + 'saldos por cobrar, cobros por revisar, tu agenda de hoy y lo que venció. Un aviso se va cuando ya no hay nada que hacer; si hay plata sin decidir, sigue hasta que alguien la resuelve. Parte cerrado, con su número. '
      + 'Al entrar solo salta una ventana si llegó una cotización nueva del sitio.',
      'En el celular cada día del calendario parte plegado, en una línea con su estado, lo reservado y lo cotizado: '
      + 'tócalo y se abre su tarjeta con + Cotizar este día; ▴ Plegar el día lo vuelve a cerrar.',
      '☰ Días con algo · 📅 Calendario, al final de la barra del periodo, cambia cómo se ven los días: la vista de '
      + 'siempre, por semana, o el mes entero como un calendario, con lo cotizado de cada día en corto. '
      + 'Toca un día y se abre su tarjeta bajo su semana, con sus cotizaciones debajo; un día vacío que '
      + 'viene abre de una vez la cotización nueva de ese día. El panel recuerda en tu cuenta la vista '
      + 'que elegiste.',
      'Acá se cotiza para un cliente —una agencia, un matrimonio, una '
      + 'empresa— y se le manda por un link. El calendario muestra cuántos '
      + 'candidatos y cotizaciones tiene cada día.',
      'Para cambiarle el día o los productos a una cotización, ábrela y cámbialo ahí: + Cotizar crea otra nueva. '
      + 'Si el cliente ya tiene una en curso, la cotización nueva lo avisa arriba, con un botón para abrir la que ya existe.',
      'Lo cotizado NO ocupa cupo. Recién al marcarla ganada se vuelve una '
      + 'reserva, y desde ahí la reserva se actualiza sola si cambias la '
      + 'cotización.',
      'Un candidato es alguien que preguntó: se anota con cliente, fecha y '
      + 'horario, y se cotiza después. Cuántos vienen lo dicen los menús, '
      + 'cuando se agregan; lo aproximado va en las notas.',
      'La cotización que recibe el cliente dice qué incluye cada producto: arriba el menú de la '
      + 'casa y lo que tienen todas las alternativas, y en cada una, lo que la distingue. El texto '
      + 'nace con el del producto (o el del sitio) y se cambia con el 📝 de cada línea, '
      + 'solo para esa cotización. Un producto sin texto, como el arriendo, va sin detalle.',
      'Si el cliente dice que no va, "✕ Se cayó…" la da por perdida con su motivo: '
      + 'está en cada paso de la cotización y al lado de cada fila de la lista. '
      + 'Una ganada no se cae: se cancela, con su devolución.',
      '🗑 Borrar, en el pie de cada paso, es para una cotización ingresada por error: la borra entera, con sus '
      + 'alternativas, y su link deja de abrir. El vendedor borra solo las suyas. Una ganada, o una con un pago anotado, '
      + 'no se borra: el pago se quita primero, o se usa ✕ Se cayó….',
      'Tu agenda: en 🔔 Pendientes, "🗓 N para hoy en tu agenda" son los clientes que toca contactar '
      + 'hoy y las cotizaciones prometidas que falta mandar. La agenda entera está en 📋 Lista → 🗓 Agenda. '
      + 'Cada cotización tiene sus 🗒 Notas: qué conversaron y cuándo volver a contactarlo (las ven solo su '
      + 'vendedor y la gerencia).',
      'En 📋 Lista, la tarjeta Por cobrar suma lo que se debe a hoy, de todas las fechas, y al apretarla abre ⏳ Por cobrar según '
      + 'el atraso: más de 60 días, 31 a 60, hasta 30 (desde el evento), saldo vencido (el evento viene y ya pasó el plazo del saldo) '
      + 'y al día, cada uno filtra la lista; y cuánto debe cada vendedor. Quien ve al equipo tiene además 🏆 Por vendedor: lo '
      + 'cotizado, lo ganado, la tasa y lo por cobrar de cada uno, en el periodo elegido.',
      '☰ Filas · ▦ Tablero, al final de la barra del periodo de la Lista, la muestra en cinco columnas: Candidatos, Borradores, Mandadas, '
      + 'Negociando y Ganadas, cada una con cuántas trae y su suma con IVA. Cada tarjeta dice ⏱ cuántos días lleva en su estado '
      + '—en ámbar desde 7 y en rojo desde 14— y se abre tocándola. Para moverla, arrástrala a otra columna o aprieta Mover ▸: '
      + 'de Mandada a Negociando (y de vuelta) cambia al tiro, con ↺ Deshacer; mandarla o ganarla abre la cotización en el Envío, '
      + 'donde se hace como siempre. Una ganada no se mueve. El panel recuerda en tu cuenta la vista que elegiste.',
      '🆕 Nuevas del sitio, arriba: las que llegaron por la página de promociones y '
      + 'todavía no tienen ningún contacto anotado. Contáctalo y anótalo con '
      + '📝 Anotar el primer contacto: con la primera nota sale de ahí.',
      'Solo lo mandado cuenta como gente posible en los calendarios. Una cotización '
      + 'lista (con cliente y total) que no figura como mandada lleva ✉ ¿La mandaste?: '
      + 'apriétalo, se abre en el paso 4 Envío y te lo pregunta. El panel también lo '
      + 'pregunta al abrirla, y queda en 🔔 Pendientes hasta que lo confirmes.',
      'Cada dato de una fila abre la cotización en su paso: la fecha, en Evento; el '
      + 'total, en Productos; el estado, falta cobrar o el 📞, en Envío; un contrato sin '
      + 'volver, en Contrato. El nombre abre en Productos, como siempre.',
      'El día después del evento, una cotización que no se ganó se cae sola: pasa a '
      + 'Perdidas y vencidas con se cayó: pasó el evento. Si el evento cambió de día, '
      + 'ponle el día nuevo y vuelve sola.',
      'Con 👤 Mías, el calendario muestra solo los días con cotizaciones tuyas; '
      + 'con De todos, también los días abiertos, para cotizar en uno vacío. El '
      + 'número de cada botón cuenta lo que estás mirando: en el calendario, las '
      + 'cotizaciones de los días del periodo; en Sin fecha, las sin día; en la '
      + 'Lista, las del periodo elegido. La '
      + 'gerencia, pagos y el administrador eligen además un vendedor con 👤 Por '
      + 'vendedor…, debajo de la barra del periodo: el calendario, Sin fecha y la Lista '
      + 'quedan con lo suyo hasta soltarlo con el ✕. La '
      + 'gerencia, pagos y el administrador ven además ✉ N sin confirmar el envío: '
      + 'las listas de otros vendedores que todavía no confirman que las mandaron. En '
      + 'cada una, ✉ sin confirmar el envío la abre en Envío y pregunta si ya se mandó.',
      'Lo que viene · Semana · Mes, en el marco dorado del calendario: Lo que '
      + 'viene muestra desde esta semana, como siempre; Semana y Mes, con ◀ ▶, '
      + 'van también a las que pasaron, para revisar lo que se cotizó y se '
      + 'ganó. Un día que ya pasó se mira y no se cotiza.',
      '📋 Lista muestra todas las cotizaciones con sus números, en tres grupos: '
      + 'En curso (cuántas siguen en carrera y cuánto hay cotizado), Por hacer (tu '
      + 'agenda, a quiénes quedaste en recontactar y lo que falta cobrar) y '
      + 'Resultado (cuánto se ganó y la tasa de cierre). Parte en Lo que viene (Viene, en un teléfono angosto): los eventos de hoy en adelante, '
      + 'de cualquier mes, y los que todavía no tienen día. En el marco dorado '
      + 'eliges también Semana, Mes o Todo, te mueves con ◀ ▶ y eliges si cuenta '
      + 'la fecha del evento o la de cotización. 📞 Recontactar muestra todas las '
      + 'que tienen un día para volver a contactarlo, de cualquier fecha. Se filtra '
      + 'además por estado y con el buscador; la gerencia, pagos y el administrador, '
      + 'también por vendedor (👤 Por vendedor…, el mismo del calendario: elegido en '
      + 'uno, sigue en el otro) o por socio: el buscador se abre bajo el botón, sin '
      + 'mover la página, y se cierra al elegir, con Escape o tocando fuera. '
      + 'La lista va por fecha del evento, de la más próxima a la más lejana; '
      + 'las que no tienen día exacto, al final.'
    ],
    pasos: [
      '“+ Cotizar” (o “Cotizar este día” en una tarjeta).',
      'Cliente: búscalo o créalo. Para corregir su teléfono, correo o RUT sin '
      + 'salir de la cotización, “✎ Editar cliente”: se guarda solo en su ficha, '
      + 'y el nombre se confirma con su botón. Evento: fecha —o “todavía no hay '
      + 'día”—, horario (parte en el de siempre), tipo y para cuándo le prometiste la cotización.',
      'Productos: agrégalos con los botones. Cada línea tiene su precio y su '
      + 'descuento; abajo va el descuento sobre el total y el IVA.',
      'Envío: en qué va, documento, condiciones de pago y los pagos; desde ahí '
      + 'se manda por WhatsApp, o por correo (✉️ Copiar correo copia su dirección, '
      + 'y 📋 Copiar link el link). Al volver te pregunta si la mandaste. Contrato: sus datos y condiciones, y '
      + 'se manda igual. Si el cliente '
      + 'acepta, “Ver el contrato”, imprímelo y fírmenlo en dos ejemplares.',
      'Sube la foto o el PDF del contrato firmado, anota el anticipo y '
      + '“Marcar ganada”.'
    ],
    ojo: 'En un día público el show ecuestre va incluido y no se puede '
       + 'quitar. En un día privado o exclusivo con poca gente, si va, se cobra '
       + 'al menos el mínimo de Configuración → Extras y arriendo; si no va, se '
       + 'quita. El arriendo también tiene mínimo: en un día que no está abierto '
       + 'al público con poca gente, o en un evento exclusivo en un día público, '
       + 'la línea de arriendo va siempre y no baja de lo que dice Configuración. '
       + 'La gerencia, el encargado de pagos y el administrador pueden pasar por '
       + 'encima de los dos. Las condiciones para el cliente —anticipo, saldo, '
       + 'descuentos, cambios de fecha, cancelación y devolución— tienen su tope '
       + 'en Configuración: algo más generoso se pide con “✋ Pedir condiciones '
       + 'especiales…” y lo aprueban ellos mismos; con el mismo botón se pide el '
       + 'show o el arriendo bajo su mínimo, y renovar la vigencia por segunda vez '
       + '(la primera la renueva el vendedor). Los acuerdos adicionales le llegan '
       + 'al encargado de pagos para que los mire, y una venta sin documento queda '
       + 'en la bitácora: avisan y no frenan. Con el evento encima, el '
       + 'contrato no ofrece lo que ya no se alcanza a usar: el saldo se paga al '
       + 'firmar y una cancelación o un cambio de fecha fuera de plazo no van. '
       + 'Para ofrecer otra opción al mismo cliente usa “Hacer una '
       + 'alternativa”: cuando una gana, las otras pasan solas a “No elegida”.'
  },

  caja: {
    titulo: 'La caja chica',
    cuerpo: [
      'Es la plata en efectivo del local. Entra sola cuando una mesa paga en efectivo (✓ Pagó todo, en la mesa), '
      + 'y sale con un gasto o cuando se entrega a alguien.',
      'Arriba, lo que hay: en la caja, lo entregado que nadie ha confirmado, y lo que tiene en la mano cada '
      + 'persona que recibió.'
    ],
    pasos: [
      'La primera vez, 🏁 Saldo inicial: con cuánto parte la caja.',
      '🧾 Anotar un gasto: el monto, en qué y la foto de la boleta.',
      '📤 Entregar…: a quién —el encargado de operaciones, la gerencia o pagos, todos a la vista; de partida, operaciones— y cuánto. Queda por recibir hasta que esa '
      + 'persona apriete ✓ Recibí, acá o en su bandeja. Si recibió otro monto, lo escribe y queda marcado para pagos.',
      'Quien recibió anota qué hizo con la plata: 🏦 Depósito, con la foto del comprobante, o 🛒 Compra, con la boleta.',
      'Pagos revisa cada movimiento con ✓ Revisado (Por revisar deja solo esos). No frena a nadie.',
      'Algo anotado por error se borra mientras pagos no lo haya revisado. Queda en la bitácora.'
    ]
  },
  tareas: {
    titulo: 'Mi panel: la libreta del equipo',
    cuerpo: [
      'Es la primera pantalla al entrar, y el logo de arriba te trae de vuelta. Arriba, 🔔 Pendientes de Reservas y de Cotizaciones te llevan a lo que '
      + 'tienes que trabajar en cada una, con cuántos son —en rojo si algo está atrasado—; si no hay ninguno, '
      + 'ese botón no sale. Al encargado de pagos le muestra además a quién falta pagarle —solo lo de días cerrados— y, aparte, '
      + '○ por confirmar, lo de días que nadie cerró: se paga cuando se cierren. A la encargada de turno, '
      + '⚠ Ojo: condiciones especiales, en rojo, si una reserva de hoy o de mañana trae lo que incluye o sus bebestibles cambiados.',
      '💬 Comunicaciones · 📊 Estadísticas (operaciones, pagos, la gerencia y el administrador): dos pestañas grandes arriba. Abre en Comunicaciones, que es la libreta, los pendientes y los comentarios. Estadísticas junta los números de todo el panel en cinco bloques: 💰 Ventas, 🏆 por vendedor y lo por cobrar, 🍽 Reservas y ocupación, 👥 Equipo y caja, y 📈 el resultado operacional de los últimos doce meses. Arriba eliges Mes, Semana o Año con ◀ ▶, y cada número se aprieta y te lleva a su lista. Cada uno tiene su ?.',
      'La libreta guarda tres cosas. ☐ Tarea: algo que se hace, con su plazo si lo tiene. 📣 Aviso: algo que se lee; '
      + 'cada uno marca 👍 Visto y quien lo mandó ve quiénes lo vieron. 📝 Nota para mí: tu bloc, que solo ves tú.',
      'Cada una lleva debajo su hilo: lo que se fueron diciendo. La libreta se pone al día sola: al volver a la pestaña y cada dos minutos.',
      'Tres pestañas dicen qué mirar. 👉 Para mí: lo que te toca —tareas y avisos juntos, cada uno con su ícono— y una tarea tuya en la que te '
      + 'escribieron; el número cuenta lo que falta. 📤 Lo que mandé: lo tuyo que espera a otro. 📝 Mis notas. Al pie de cada una, '
      + '✓ Ver lo hecho muestra lo cerrado. Quien ve a todo el equipo tiene además 👥 De otra persona…: lo abierto entre otros, o lo de una persona.',
      'Si cotizas, te salta acá la ventana 🌐 Te llegó una cotización del sitio cuando entra una que te toca, también mientras miras '
      + '(la libreta se pone al día cada dos minutos): Abrir te lleva a ella; Entendido la da por vista; Después la vuelve a mostrar la próxima vez.',
      '🔔 Activar avisos al celular (si cotizas, en la fila de los pendientes): te avisa en el teléfono o el computador, aunque el panel esté cerrado, '
      + 'cada cotización del sitio que te toca, con 💬 WhatsApp para escribirle al cliente y 👁 Ver la cotización. Se activa una vez en cada aparato. '
      + 'En iPhone, primero agrega el panel a la pantalla de inicio (Compartir → Agregar a pantalla de inicio) y actívalo desde ese ícono; '
      + 'ahí el aviso no trae los dos botones: tocarlo abre la cotización. Te avisa también si te pagan, cuando te mandan una tarea y los 📣 avisos '
      + 'que lleguen con 📱 También al celular. 📲 Tenlo como app, arriba, deja el panel como un ícono en tu pantalla.',
      'Al mandar un 📣 Aviso, 📱 También al celular hace que llegue además al teléfono de quien lo tenga activado, también por su link personal. '
      + 'Una ☐ Tarea llega siempre al celular de quien la recibe. Qué avisos salen y con qué texto lo decide el administrador en Configuración → Avisos al celular.',
      'Si vendes, 💰 Mis ventas —arriba, al lado de los pendientes— trae lo mismo de tu link personal: tu trato, lo que ganaste en el mes o la semana, tu comisión '
      + 'posible y garantizada, tu boleta o tu factura, evento por evento, lo que te pagamos y, en Lo que viene, los eventos que '
      + 'faltan por pagar. Sale de tu ficha de Vendedores, la misma con que te pagan.',
      'Una tarea a un rol entero (todos los encargados de turno, por ejemplo) la cierra el primero que la hace, y '
      + 'queda a su nombre. Un aviso no lo cierra nadie por otro: lo retira quien lo mandó.',
      'Los comentarios que se mandan con 💬 Coméntame están en las mismas pestañas. Quien lo escribió ve cómo va y la respuesta '
      + '(✓ Entendido apaga el aviso de la portada). El administrador ve todos en Para mí: los contesta, con 📋 Pasar a tarea se lo '
      + 'encarga a alguien y, con ⚙ Estado y prioridad, les pone estado y prioridad.',
      'El administrador ve además 🤖 Copiar prompt en cada tarea abierta y en cada comentario que no se pasó a tarea: copia el pedido, '
      + 'con quién lo pidió, dónde y su hilo, armado para pegarlo en Claude Code, que se abre en otra pestaña. La tarea queda 🤖 En '
      + 'desarrollo, con su día, y un comentario nuevo pasa a En curso. 🤖 Varias en un prompt —en la banda de la pestaña— pone una '
      + 'casilla en cada una: se eligen y van todas en un solo prompt. ↺ Deshacer la marca la saca, si fue sin querer.'
    ],
    pasos: [
      'Para escribir, elige en la caja Escribir qué es —☐ Tarea, 📣 Aviso o 📝 Nota para mí— y escribe.',
      'Una tarea: a quién —📌 A mí, una o varias personas con el buscador, o 👥 Un rol… para uno o varios roles enteros, todos juntos; la cierra el primero— y, si quieres, '
      + 'para cuándo: desde el día siguiente al plazo, si sigue abierta, se pone roja como atrasada. '
      + '📅 Unir a un día… es aparte y opcional: la tarea trae un botón a la página de ese día.',
      'Un aviso: a 📣 Todos, a una persona o a un rol. No tiene plazo. Quien lo recibe aprieta 👍 y deja de salirle en Para mí; sigue en Para mí hasta que lo retires.',
      'A quien no tiene cuenta —un trabajador o un colaborador— se le manda con 🧑‍🍳 Del equipo…: lo ve en su link personal, arriba de todo, '
      + 'y desde ahí marca ✓ Ya lo hice o 👍 Visto y responde. Un aviso puede ir a 🧑‍🍳 Todo el equipo o a 🎪 Los colaboradores. Ellos no mandan nada.',
      'Una nota para mí no pide nada más: Mandar la deja en Mis notas.',
      'Para marcar una tarea hecha, aprieta su casilla verde: se cierra al tiro, sin preguntar. Si fue sin querer, abajo queda ↺ Deshacer unos segundos. '
      + 'Si te entregaron lo que pediste, la casilla también es tuya: queda resuelta a tu nombre.',
      'Si te falta algo o quieres avisar cómo va, escribe en Responder…, dentro de la tarea o del aviso, y Enviar. Sigue abierta y el otro la ve en su Para mí.',
      'Mientras está abierta, quien la mandó la puede ✎ Editar: qué dice, para quién y el plazo. Quien la recibió ve que cambió.',
      'Quien la mandó puede ✕ Anular una tarea o ✕ Retirar un aviso (pregunta antes: se cierra para todos); una tarea hecha, ↺ Reabrir si quedó algo a medias.'
    ],
    ojo: 'La gerencia general y el administrador ven todas las tareas y los avisos, con un filtro por persona; las notas de otro no las ve nadie. Los comentarios de todos los ve solo el administrador.'
  },
  informe: {
    titulo: 'El informe para pagar',
    cuerpo: [
      'Por cada persona del periodo: cuántos días vino, cuánto suman sus '
      + 'jornadas, sus horas extra, sus ajustes y su total.',
      'Abierta, las jornadas y las horas extra dicen sus días debajo (dom 1 nov · '
      + 'sáb 7). Ajustes es un botón con cuántos descuentos y cuántas sumas tiene '
      + '(− 2 descuentos · + 2 sumas): al apretarlo sale cada uno con su día, su '
      + 'comentario y su monto. En un extra, lo mismo con sus montos.',
      'Lo que se paga es lo de los días cerrados (🔒 Cerrado). Lo de un día que '
      + 'vino y que nadie ha cerrado va aparte, con ○ $… por confirmar · N días sin '
      + 'cerrar: todavía puede cambiar, así que no está en su total, ni en la boleta, '
      + 'ni en Por pagar. Entra solo al cerrar el día, en Turnos. Su link personal '
      + 'dice lo mismo.',
      'Lo importante es el botón de descargar. El archivo trae el detalle día '
      + 'por día con el motivo de cada ajuste, y las cuentas bancarias, así '
      + 'que se puede pasar directo a la transferencia sin copiar nada a '
      + 'mano.'
    ],
    pasos: [
      'Abre en el mes en curso; para pagar la semana pasada, aprieta Semana y ◀. En el marco dorado de '
      + 'arriba eliges mes, semana, día o dos fechas (Personalizado; Fechas en un teléfono angosto), y te '
      + 'mueves con ◀ ▶.',
      'Arriba va quien tiene plata en el periodo, después quien tiene días sin '
      + 'marcar o por cerrar y al final quien no tiene nada que pagar; en cada grupo, por '
      + 'nombre, de la A a la Z.',
      'El filtro Sin marcar dice cuántas personas tienen días en que nadie marcó '
      + 'si vinieron, y deja solo a ellas: esos días no suman, así que mientras '
      + 'haya, los totales están incompletos.',
      'Los avisos de cada persona van en la segunda fila de su línea: ○ por '
      + 'confirmar en ámbar, que espera que cierren el día, y ⚠ sin marcar en '
      + 'rojo, que se aprieta y lleva al primero de esos días. En el computador el '
      + 'rojo va a la izquierda, bajo el nombre, y el ámbar a la derecha, bajo '
      + 'el Total. En una pantalla angosta, sin pagar o falta $… también baja a '
      + 'esa fila, bajo 🏦, para que el Total no pierda su lugar.',
      'En la línea de cada persona, 📋 Sueldo, 📋 Propina y 📋 Total copian el '
      + 'monto que falta, solo con números, para pegarlo en la transferencia. '
      + 'Cada uno va en su columna, en todas las filas: si a alguien no le toca '
      + 'propina, su lugar dice sin propina y lo demás no se corre; si nadie de '
      + 'la lista tiene propina, la columna no sale. '
      + '🏦 Datos bancarios copia su cuenta para agregarla en Mercado Pago: '
      + 'cada dato con el nombre de su campo —Nombre y apellido, RUT, Banco, '
      + 'Tipo de cuenta, Número de cuenta y E-mail—, y el botón ✨ del '
      + 'formulario los reparte solo. La cuenta se agrega una vez.',
      'Para ver lo que costó el equipo por puesto, las propinas y cuánto fue '
      + 'de las ventas, aprieta 📊 Estadísticas del equipo, arriba.',
      'Para descontar o sumar algo sin ir a Turnos, abre su línea: − Descontar '
      + 'y + Sumar están al pie de lo que suma en el celular, y arriba de los '
      + 'pagos en el computador. Eliges el día que vino —u Hoy, para '
      + 'un adelanto pedido un día sin turno—, el monto y el motivo, y suma en el '
      + 'periodo de ese día. Uno de hoy fuera de turno aparece en su línea, con ✕ '
      + 'Quitar por si se anotó mal.',
      'Si una línea dice ⚠ Por confirmar, alguien que no hace los pagos cambió '
      + 'su cuenta o su tarifa: revísala antes de transferir y aprieta ✓ '
      + 'Confirmar.',
      'Aprieta la línea para abrirla. Si pagaste todo, aprieta Pagado '
      + 'completo; si fue una parte, Pago parcial. Ahí también está su '
      + 'boleta: el bruto que tiene que escribir en el SII y el neto que '
      + 'recibe, y el botón para marcarla cuando llegue.',
      'Abierta, Día por día (plegado, bajo lo que suma) dice cada día que vino: '
      + 'el puesto, la jornada, las horas extra y los ajustes, lo que suma ese día '
      + 'y su propina. Los días suman el total de la línea. En un extra, cada '
      + 'actividad con su monto.',
      'Al lado de Ajustar el sueldo, 👤 Ficha abre la misma ficha de Equipo o de '
      + 'Extras —su cuenta, su tarifa, su teléfono—, sin salir del informe. Lo que '
      + 'se cambie ahí se ve en la línea al cerrarla.',
      'Para exigir las boletas, aprieta 🧾 Sin boleta: quedan solo los que '
      + 'ganaron algo en el periodo y no la han mandado.',
      'Un contratado suma su sueldo de contrato (el de su ficha en Equipo) el '
      + 'último día de cada mes, más sus horas extra y ajustes: mirando el mes se '
      + 've. Se paga igual que un sueldo y va en su liquidación, sin boleta.',
      'Vendedores y socios se pagan según su documento: con boleta, lo que '
      + 'ganan es líquido, se les transfiere eso y la boleta va por más, con la '
      + 'retención (o por lo mismo, si la ficha dice sin retención); con '
      + 'factura más IVA, el total con IVA; con liquidación (quien vende con contrato), '
      + 'lo que gana es imponible y va en su liquidación de sueldo: no lleva boleta ni caja, y su tarjeta dice Imponible.',
      'La lista va en orden: arriba quien tiene plata en el periodo, después '
      + 'a quien le falta marcar si vino y al final quien no tiene nada que '
      + 'pagar. Sin marcar deja solo a los que les falta marcar.',
      'Para una transferencia masiva, ábrela arriba (va plegada): baja la '
      + 'planilla de sueldos o de propinas, súbela al banco, y cuando esté '
      + 'pagada aprieta Todos pagados.',
      'Descarga la planilla: trae si cada pago tiene boleta.'
    ],
    ojo: 'El sueldo y la propina se pagan en dos transferencias. La propina '
       + 'tampoco se suma al costo del equipo: esa plata no sale del negocio, '
       + 'pasa por él.'
  },

  menus: {
    titulo: 'Los productos',
    cuerpo: [
      'Todo lo que se vende: los menús del sitio y lo que se cotiza, como la '
      + 'once, el desayuno, el show ecuestre o el arriendo. Un solo catálogo '
      + 'para que lo cotizado y lo reservado se llamen igual.',
      'Arriba de la lista, *Menú · Extra · Arriendo · Show* muestran solo ese tipo, '
      + 'con cuántos hay de cada uno; se aprieta otra vez para ver todos.',
      'Cada producto dice si se vende en el sitio y en las reservas, y si se '
      + 'puede cotizar. Los precios de reserva valen para las reservas anotadas '
      + 'a mano; el precio de cotización es el que propone una cotización, y '
      + 'ahí se puede cambiar.',
      '*Solo en promociones* (con *Se puede cotizar*): el producto no sale al '
      + 'armar una cotización ni al anotar una reserva; se elige en una '
      + 'promoción y entra con ella, como el curso del Combate de Parrillas.',
      'En una reserva comprada por el sitio manda lo que cobró la tienda, no '
      + 'esto: el total viene con el pedido.',
      'Los cambios esperan *Guardar cambios*. Un producto nuevo se guarda con '
      + 'su *Guardar producto*; *Cancelar* lo descarta, y si se cierra sin nombre '
      + 'no queda.',
      'Un extra que cobra otra empresa, como el karting, la elige en *Lo cobra*: '
      + 'en una cotización va aparte del total y no paga comisión.',
      '*Qué incluye* y *Bebestibles* son lo que propone ese producto para la '
      + 'cotización y el contrato. En blanco va el texto del sitio, que se ve de '
      + 'muestra y llena el campo al apretar adentro, para cambiarlo desde ahí; '
      + 'escritos, lo reemplazan: así se arma un menú especial con su '
      + 'propio detalle. Cada campo cambia solo su parte. Se copian a la cotización '
      + 'al agregar el producto, y ahí se pueden cambiar solo para esa: cambiarlos '
      + 'acá no toca las cotizaciones que ya lo tienen.',
      '*🤝 Otras empresas* son las que prestan y cobran directamente algo que se '
      + 'vende con el evento —el karting, el taller de queso, un transfer—, con su '
      + 'RUT, contacto, teléfono y correo. Sus datos salen en la cotización y en '
      + 'una cláusula del contrato, y en la cotización hay *💬 Escribirle* para '
      + 'coordinar. Cambiarle el nombre arrastra sus productos y cotizaciones.',
      '*🎁 Promociones* son las de la página de promociones del sitio: cada una '
      + 'es una receta de estos productos —el menú, lo que incluye, lo que se '
      + 'puede sumar (y para cuántos), desde cuántas personas, su descuento '
      + '(o su precio por persona en tramos, de lunes a viernes y de fin de '
      + 'semana) y con cuántos días de anticipación— y se conecta a su bloque. Ahí el '
      + 'cliente la cotiza solo, con las reglas de siempre: el show incluido en '
      + 'un día público y el arriendo mínimo en uno que no.',
      'En la página salen solo las marcadas con *Mostrar en el sitio*; las '
      + 'demás se ven con su link (*🔗 Copiar link*, en cada una). Un bloque sin '
      + 'promoción, o con la suya apagada, no sale.'
    ],
    ojo: 'Si acá aparece un menú en amarillo es que alguna reserva usa un '
       + 'nombre que no está en esta lista, y conviene revisarlo.'
  },

  clientes: {
    titulo: 'Los clientes',
    cuerpo: [
      'Una ficha por cliente, con su nombre, cómo contactarlo y, cuando haga '
      + 'falta para el contrato, su RUT y domicilio.',
      'Se escribe una vez: las cotizaciones apuntan a la ficha en vez de '
      + 'copiar los datos. Si corriges un teléfono acá, queda corregido para '
      + 'todas sus cotizaciones.',
      'Si eres vendedor, ves el contacto, el RUT y el domicilio de tus '
      + 'clientes —los que creaste o a los que les cotizaste—. De los de otro '
      + 'vendedor ves el nombre y el teléfono tapado, con 🔒, y no se editan.',
      '*Míos* muestra los clientes que creaste o a los que les cotizaste; '
      + '*Todos*, la lista entera. Si todavía no tienes ninguno, parte en *Todos*. '
      + 'El buscador busca dentro de lo que estés mirando.',
      'Arriba de todo, 🆕 Nuevos: los que mandaron una cotización por la página de '
      + 'promociones y todavía no tienen ningún contacto anotado, el último que llegó '
      + 'primero. Salen de ahí con la primera nota (📝 Anotar).',
      'Después, 📞 Por contactar, los clientes con un '
      + 'día elegido para volver a contactarlos, el más cercano primero; abajo, '
      + 'los demás, de la A a la Z. El botón 📞 Por contactar deja solo los de arriba. '
      + 'Una cotización lista que todavía no figura como mandada lleva ✉ ¿La mandaste?: '
      + 'apriétalo, se abre en el paso 4 Envío y te lo pregunta. Ese día sale en su línea, en ámbar '
      + 'hasta ese día y en rojo desde ese día. Al abrir la ficha ves la última nota y, en '
      + 'cada cotización, su próximo contacto y 📝 Anotar: la misma ventanita de la '
      + 'cotización, con qué conversaron y cuándo volver a contactarlo. Si tiene '
      + 'notas en dos o más cotizaciones, en 🗒 Notas eliges de cuál (Todas o el '
      + 'N° de cada una), y con Todas cada nota dice de qué cotización es.',
      'La gerencia, el encargado de pagos y el administrador pueden cambiar '
      + 'el vendedor de un cliente: al abrir su ficha, *Vendedor: … · Cambiar…*. '
      + 'Lo mismo en una cotización, en el paso Evento.',
      'Ellos tienen además 👤 Por vendedor…: eliges un vendedor en el buscador y '
      + 'quedan solo sus clientes, los que creó o a los que les cotizó. Se suma a '
      + '📞 Por contactar y al buscador; el ✕ del botón lo suelta.'
    ],
    pasos: [
      'Busca primero: por nombre, empresa, teléfono, correo o RUT.',
      'Si no está, aprieta “+ Nuevo cliente”. Si ya hay uno con ese teléfono, '
      + 'correo o RUT, el panel te pregunta si es el mismo.',
      'Para cambiar algo, abre la ficha con “+” y corrige: se guarda solo. El '
      + 'nombre se confirma con su botón. Desde una cotización, lo mismo con '
      + '“✎ Editar cliente”, en el paso Cliente.'
    ],
    ojo: 'Una ficha con cotizaciones no se puede borrar.'
  },

  configuracion: {
    titulo: 'La configuración',
    cuerpo: [
      'Está ordenada por secciones plegadas: cada una se abre con su +, o con su '
      + 'botón del índice de arriba, que la abre y baja a ella. Son las reservas del sitio, el calendario del panel, las '
      + 'cotizaciones, las condiciones para el cliente, los extras y el arriendo, '
      + 'los datos de la empresa, los avisos al celular y la mantención. Las secciones largas van en '
      + 'grupos, cada uno con su subtítulo.',
      'Avisos al celular: cada aviso que sale solo —la cotización del sitio, se te pagó, emite tu boleta (con el día del mes), la tarea nueva, '
      + 'el aviso de la libreta y tu turno de mañana—, con su encendido y su texto. El texto viene predeterminado y se edita como la descripción '
      + 'de una cotización: los {huecos} se llenan solos, Así llega muestra un ejemplo, ↺ El de siempre lo devuelve y 📱 Mandarme una prueba te lo '
      + 'manda. Lo cambia solo el administrador.',
      'Condiciones para el cliente: el anticipo, el saldo, los descuentos, los '
      + 'cambios de fecha —cuántos y con cuántos días de aviso— y la cancelación '
      + 'con su devolución. Son lo más generoso que un vendedor puede ofrecer: '
      + 'cada cotización parte con esto y se puede endurecer, no ablandar. Algo '
      + 'más generoso se pide en la cotización como condición especial, y lo '
      + 'aprueba la gerencia general, el encargado de pagos o el administrador.',
      'Extras y arriendo: desde cuántas personas el show ecuestre puede ir sin '
      + 'costo en un día privado, y cuánto se cobra como mínimo, más IVA, cuando '
      + 'son menos. El arriendo mínimo: dos tramos para un día que no está '
      + 'abierto al público y dos para un evento exclusivo en un día público. Y '
      + 'los eventos exclusivos: hasta cuándo se pide liberar un día con reservas, '
      + 'y los días en que no se arrienda en exclusiva. La gerencia general, el '
      + 'encargado de pagos y el administrador pueden pasar por encima.',
      'Reservas del sitio es lo que ven los clientes: qué días se abre, '
      + 'cuánta gente cabe y hasta cuándo se puede reservar. Esos días se '
      + 'abren solos cada mañana, públicos y con el cupo normal; uno que ya '
      + 'está en el calendario, cerrado o con otro cupo, no se toca. Cotizaciones es '
      + 'cómo se trabaja una cotización: su vigencia, el seguimiento y la carpeta '
      + 'de los comprobantes.',
      'En Mantención, el administrador tiene además «Dejar la base en cero»: '
      + 'borra lo que fueron pruebas —reservas, cotizaciones, clientes, pagos, '
      + 'turnos, ajustes y la bitácora— y conserva el equipo, las cuentas, los productos '
      + 'y la configuración. Arriba dice cuál planilla se va a vaciar y si es '
      + 'producción o una versión de prueba. Pide antes una copia de la planilla y escribir BORRAR. '
      + 'Al terminar, vuelve a abrir solos los días que se abre.',
      'También en Mantención, «Importar del CRM» trae de una vez lo del sistema anterior, desde un '
      + 'Excel que se sube ahí mismo: las fichas de los clientes; lo que viene a futuro —quien '
      + 'preguntó entra como candidato, lo cotizado como borrador y lo ganado como ganada, con su reserva—; '
      + 'y los pedidos del sitio viejo, como reservas pagadas o sin pagar. Antes de escribir nada muestra '
      + 'cuánto entra, a nombre de qué cuenta queda, qué filas no entran y cómo queda el cupo de cada día. '
      + 'Se puede apretar dos veces: lo que ya entró no se duplica.',
      'Al lado, «Importar colaboradores» trae a Actividades extras a quienes vienen en un Excel, con su '
      + 'actividad y la cuenta para transferirles. Antes de escribir muestra quién entra nuevo, a quién se le '
      + 'completa la cuenta y a quién no se le toca porque ya tiene otra. Entran activos, sin monto habitual '
      + 'ni link personal: eso se pone en la ficha de cada uno.',
      'En producción, «Traer los comentarios de Gran Testeo» copia una vez los comentarios que quedaron '
      + 'en esa planilla, donde iban antes de pasar al panel. Allá solo se lee, y apretarlo de nuevo no duplica.',
      'En una versión de prueba, «Traer los datos de producción a la prueba» deja la planilla de esa '
      + 'versión igual a la de producción, para probar con lo que hay hoy: las reservas, las cotizaciones, '
      + 'el equipo, la configuración, la bitácora y las cuentas (en la prueba se entra con la clave de '
      + 'producción). Producción solo se lee. Antes muestra de qué planilla a cuál y cuántas filas trae de '
      + 'cada pestaña; se conserva la carpeta de comprobantes de la prueba. En producción no se aprieta.'
    ],
    ojo: 'Esto cambia lo que ve el público. Un día suelto se abre o se cierra '
       + 'desde el calendario, sin tocar esta pantalla.'
  },

  estadisticas: {
    titulo: 'Las estadísticas',
    cuerpo: [
      'Los números de las reservas en grandes rasgos, para mirar: cuántas, '
      + 'si vinieron, cuánta plata y de dónde vienen. Acá no se cambia nada.',
      'Quien ve el informe tiene además 👥 Equipo: lo que costó el equipo por '
      + 'puesto, las propinas y su relación con las ventas, con el mismo '
      + 'periodo. Hasta dos semanas va por día; más largo, por semana. Se llega '
      + 'también desde el informe, con 📊 Estadísticas del equipo.',
      'En el marco dorado de arriba eliges el periodo —un mes, una semana, un '
      + 'día o dos fechas—, te mueves con ◀ ▶ y eliges por qué fecha se cuenta: '
      + 'la de la visita o la de reserva. Todo · Shopify · A mano · Cotización '
      + 'deja solo las reservas que vienen de ahí: los eventos de una cotización '
      + 'son grandes y mueven los promedios.',
      'Cada número se compara con el periodo anterior: un mes con el mes '
      + 'anterior, una semana con la semana anterior. Las tasas se comparan en '
      + 'puntos. El signo de pregunta de cada número dice cómo se calcula.'
    ],
    ojo: 'El no-show depende de que la recepción marque Vino o No vino, y la '
       + 'cuenta final, de que la mesa anote su valor final. Lo que no se anotó '
       + 'no cuenta, y la tarjeta lo dice.'
  },

  cuentas: {
    titulo: 'Las cuentas del panel',
    cuerpo: [
      'Quiénes pueden entrar y con qué rol. Una cuenta por persona: así la '
      + 'bitácora dice quién hizo qué.',
      'Qué puede cada rol se ve bajo el rol elegido, y el detalle en su signo de pregunta. '
      + 'Sale de la misma tabla de permisos que usa el panel, así que siempre '
      + 'está al día.',
      'Un trabajador no entra acá: su acceso es su link personal.',
      'Con dos empresas, la cuenta es una sola: bajo el rol aparece "En Asados y Corderos", '
      + 'donde se elige si la persona entra a ese panel y con qué rol. Quien tiene las dos '
      + 've arriba un botón para pasar de una a la otra sin escribir la clave de nuevo. '
      + 'Las cuentas se cambian solo desde el panel de Brasas de Lo Pirque.'
    ],
    ojo: 'Es mejor desactivar una cuenta que borrarla: así sus líneas de la '
       + 'bitácora siguen diciendo quién hizo qué. Un cambio de rol vale cuando '
       + 'la persona sale y vuelve a entrar.'
  },

  bitacora: {
    titulo: 'La bitácora',
    cuerpo: [
      'Quién hizo qué y cuándo. Sirve para preguntarle a la persona que '
      + 'corresponde, no para deshacer un cambio.',
      'Las horas son de Chile.'
    ]
  },

  // Las dos que faltaban para que cada pantalla del menú tenga la suya
  // (2026-11-12): la ayuda por rol arma un paso por pantalla desde acá.
  recepcion: {
    titulo: 'La recepción',
    cuerpo: [
      'La pantalla de la entrada: solo las reservas de hoy, en grande, para '
      + 'recibir a la gente con un tablet o el celular en la mano.',
      'Van en tres bloques: Por llegar, abierto, y Llegaron y No vinieron, '
      + 'plegados. Cada fila dice lo importante —cuántas personas, cuántas sin '
      + 'mesa, cuántas sin valor final—, y un toque en la fila abre el bloque; '
      + 'otro, lo pliega. Al buscar un nombre se abre el bloque donde está.',
      '🍽 Elegir mesa, en cada tarjeta y sin abrirla, abre las mesas del '
      + 'local: se marca la suya y Listo. Se puede hacer antes de que lleguen, '
      + 'también antes de abrir la recepción.',
      'Al apretar Llegó, lo primero es la mesa: si no tenía, aprieta la suya '
      + 'y las teclas se pliegan; si ya tenía, se ve y se cambia con Cambiar '
      + 'mesa. Después te pregunta si llegaron todos. Si llegó otra cosa, '
      + 'dejas lo que llegó: cada menú con su − y +, partiendo de lo reservado, '
      + 'y abajo dice lo que va a pasar. Reemplaza, no suma: el mismo grupo con '
      + 'otro menú sigue siendo el mismo grupo; los de más se suman a la mesa; '
      + 'y si llegaron menos, la reserva no cambia y le avisa al jefe de turno.',
      '✎ Editar, en la reserva abierta con +, cambia el nombre, el teléfono, el día, la mesa, la nota y quiénes vienen. En una de Shopify lo comprado va con candado; una de cotización se cambia en su cotización.',
      '⚠ Ojo: condiciones especiales, arriba y en rojo: una reserva de hoy o de mañana cuya cotización cambió lo que incluye un producto o sus bebestibles. La tarjeta lleva ⚠ Ojo, y abierta con + dice lo cambiado, para avisarle a la cocina y a la barra.',
      '🏷 en rojo, «Tradiciones llega con el 15% de descuento incluido»: la reserva se hizo en la página un día con '
      + 'descuento. Si ya pagó, no hay nada más que descontar; si es solo reserva, la caja En Fudo ya dice el precio con su descuento.',
      'El ✎ de cada menú cambia su precio en esa reserva, y Fudo cobra ese, '
      + 'también en una de Shopify sin pagar. Una ya pagada no se toca.',
      '+ Agregar reserva anota a quien llega sin reserva, para hoy, con el '
      + 'formulario de siempre: los menús o A la carta (sin precio), cómo viene el '
      + 'pago y la Mesa en que se sentó. Con gente a la carta, la casilla 🐎 Ven el '
      + 'show ecuestre dice cuántos lo ven y a cuánto: la reserva muestra 🐎 Cobrar '
      + 'show para quien cobra. Un canje se anota con 🤝 Canje: pagada y sin monto.',
      'Al abrir una reserva que llegó está su mesa: el N° de Mesa, Agregar a la mesa, para '
      + 'alguien que llegó después, y el valor final, que es el total de la '
      + 'cuenta en Fudo con lo ya pagado incluido. Las bebidas y lo de la carta '
      + 'no se anotan uno por uno: basta el total.',
      'Para el jefe de turno: una reserva de una cotización con precios '
      + 'negociados lleva ≠ Acordado, y su caja de Fudo trae lo acordado línea '
      + 'por línea, con el valor a ingresar en Fudo con IVA. Esa mesa la cierra '
      + 'él, con esos precios.',
      'Y la cobra él: con el valor final anotado, la mesa dice Ya pagado y '
      + 'Falta por cobrar. Eliges cómo pagó el resto —efectivo, transferencia '
      + '(con su foto, o la subes después) o tarjeta, o varios— y ✓ Pagó todo la deja '
      + 'pagada. El efectivo entra a la caja chica (Caja, en el menú).',
      'Si una persona tiene dos reservas ese día, se atienden como una. El panel sugiere «🔗 Unir con '
      + 'la otra de…» cuando coinciden el nombre completo o el teléfono, y nunca une solo; «🔗 Unir con otra…», '
      + 'dentro de la reserva, busca cualquiera del día. Unidas, quién vino, la mesa y el valor final se marcan una '
      + 'vez para todas, y del total se descuenta lo que pagó cada una. Cada reserva conserva su pedido y su pago: '
      + 'ábrela para marcarla aparte, y con ✂ Separar vuelve a ir sola.',
      '¿El cliente que anotaste a mano reservó después por la página? Abre la que anotaste tú y aprieta '
      + '🗑 Eliminar: se borra y libera sus lugares. No se puede deshacer. Con plata anotada, la ve la encargada de turno.'
    ],
    pasos: [
      'Busca la reserva por nombre.',
      'Aprieta Llegó o No vino: están a la vista en cada reserva. Una ya '
      + 'marcada dice qué quedó; Cambiar vuelve a ofrecer los dos botones.',
      'El círculo de cada reserva dice cómo viene el pago (✓ ya pagó, $ se '
      + 'cobra, ½ abonó, ! ojo). Con + la abres: cómo ingresarla en Fudo y '
      + 'Avisar al jefe de turno, para todo lo demás —personas, menús, pago, un '
      + 'pedido especial—.'
    ],
    ojo: 'Con el día cerrado, los botones no aparecen. Ya no hay que esperar '
       + 'la hora de apertura: se trabaja desde la mañana.'
  },

  firmas: {
    titulo: 'La firma de cada persona que cotiza',
    cuerpo: [
      'Al pie de cada cotización va la firma de quien la hizo: su nombre, su cargo, '
      + 'la empresa, la dirección del local, su correo y su teléfono, y los datos para transferir.',
      'Acá se escriben el cargo, el teléfono y el correo de cada cuenta que cotiza, y se guardan '
      + 'con Guardar firma. El nombre es el de la cuenta. En blanco, el cargo es el nombre de su rol; '
      + 'sin teléfono o sin correo, ese dato no sale en la cotización, y la tarjeta avisa que falta.',
      'Lo fijo de la empresa —dirección del local, datos bancarios, bajada y sitio web— está en '
      + 'Configuración → La empresa.'
    ]
  },
  vendedores: {
    titulo: 'Las ventas y lo que se le paga a cada vendedor',
    cuerpo: [
      'Por cada vendedor: lo que ganó en el periodo —comisiones de las '
      + 'cotizaciones que ganó y su sueldo fijo—, lo que ya se le pagó y lo que '
      + 'falta.',
      'Aparece todo el que vende: las cuentas con rol Vendedor y cualquiera que tenga '
      + 'cotizaciones a su nombre con otro rol, como el encargado de operaciones. Su trato '
      + 'parte en 0%: se lo escribes en su tarjeta, y hasta entonces su comisión no se congela.',
      'La comisión cuenta cuando el cliente terminó de pagar el evento y el '
      + 'encargado de pagos revisó esos cobros. Una cotización cancelada no deja '
      + 'comisión.'
    ],
    pasos: [
      'Arriba elige qué mirar: Vendedores o Socios comerciales. Ahí mismo '
      + 'está + Agregar vendedor (crea su cuenta) o + Agregar socio comercial, '
      + 'con su documento y su transferencia de una vez.',
      'En el marco dorado elige mes o semana y muévete con las flechas: vale '
      + 'para toda la lista.',
      'Cada persona es una tarjeta: cerrada dice cuánto le toca en el periodo '
      + 'y si está pagado. Busca por nombre si son muchas.',
      'Ábrela con el +: los azulejos dicen cuánto toca, cuánto se pagó y '
      + 'cuánto falta, con Pagarle, el detalle de cada venta y su trato.',
      'En Documento: boleta, factura o liquidación (quien vende con contrato: va '
      + 'imponible en su liquidación de sueldo, y el sueldo fijo de acá queda en 0). Con '
      + 'boleta o factura, si trae la retención o el IVA. Eso decide cuánto se le transfiere.',
      '🔗 Copiar link (vendedores y socios) le copia su link personal: sin '
      + 'clave, ve su trato, lo que ganó en el mes (o en una semana), lo que viene, lo que se le '
      + 'pagó y cuánto poner en la boleta o la factura. 💬 Enviar por WhatsApp se lo '
      + 'manda al teléfono de su firma, con cómo dejarlo como app en el celular (un socio '
      + 'no tiene teléfono: se le copia). Renovar crea uno nuevo; Quitar lo apaga.'
    ],
    ojo: 'Un socio que agrega un vendedor desde la cotización nace con el trato '
       + 'de partida y queda por confirmar: lo confirman pagos o la gerencia, '
       + 'y el vendedor tiene que confirmarlo con la gerencia.'
  },

  asistencia: {
    titulo: 'Marcar quién vino',
    cuerpo: [
      'Mientras nadie marque, esa persona queda en sin marcar y no suma nada: '
      + 'el panel no la da por venida ni da por pagada su jornada.',
      'Apretar el botón que ya está marcado lo desmarca, que es la forma de '
      + 'volver a "no sé todavía".'
    ],
    ojo: 'Un día no se puede cerrar mientras quede alguien sin marcar, '
       + 'porque el total quedaría mal. Tampoco con reservas, mesas, cobros, '
       + 'actividades extras o la propina sin resolver. Un aviso de la recepción '
       + 'no frena: lo lees en ¿Cerrar el día? y, al cerrar, se da por visto.'
  }
};

/** Un paso del recorrido de bienvenida. */
export interface Paso {
  titulo: string;
  cuerpo: string[];
  /** La pantalla de la que habla, para poder ir a verla. */
  ir?: { texto: string; url: string };
}

// El recorrido de bienvenida son las misiones de `/ayuda` (`lib/misiones.ts`).


/**
 * **Las ayudas chicas**: el `?` que va al lado de un campo o de un botón
 * (`AyudaCorta.tsx`), no de una pantalla entera.
 *
 * Lo pidió el cliente (2026-11-11): *"mejor un signo de interrogación más y
 * que explica esta sección específica en corto que solo un gran signo de
 * interrogación arriba y tengo que leer todo el chorizo"*. Por eso cada una
 * es **una sola cosa, en dos o tres frases**, y dice lo que pasa al tocarla
 * —qué cambia, qué no, quién la puede tocar—, que es lo que se pregunta
 * justo antes de apretar.
 *
 * Las mismas reglas que las de arriba, más una: **si una frase corta bajo el
 * campo ya lo dice, no va un `?`**. Un `?` que repite lo que está a la vista
 * enseña a no apretarlos.
 *
 * Los roles no están acá: su explicación sale de la tabla de permisos
 * (`roles.ts`), para que no pueda quedar vieja.
 */
export interface AyudaCorta {
  titulo: string;
  /** Dos o tres frases, una por elemento. */
  texto: string[];
}

export const AYUDAS_CORTAS: Record<string, AyudaCorta> = {
  // ---------- Actividades extras ----------
  actividadesDia: {
    titulo: 'Las actividades del día',
    texto: [
      'Lo que se contrata aparte del equipo: jinetes, pintacaritas, el castillo inflable.',
      'Una actividad sin confirmar no suma: agendar no es pagar. Se marca Vino o No vino desde el mismo día.',
      'El monto se propone de la ficha y se puede corregir: lo que queda es lo que se le pagó ese día. Una diferencia por un acuerdo aparte va como ajuste, con su motivo.'
    ]
  },
  // ---------- Un nombre suelto (2026-11-24) ----------
  nombreSuelto: {
    titulo: 'Un nombre que no está en la lista',
    texto: [
      'Los turnos guardan el nombre de la persona y del puesto tal como estaba escrito. Este aviso sale cuando uno de esos nombres ya no está en la lista: se corrigió directo en la planilla, o se cambió antes de que el panel lo arrastrara (desde el 24 de noviembre de 2026, cambiar un nombre en el panel lleva sus turnos).',
      'Es… te pide de quién es, de la lista: sus turnos, pagos, boletas y ajustes pasan a esa ficha. Pasar a… hace lo mismo con los turnos de un puesto y las fichas que lo tienen de habitual.',
      'Si esa persona ya estaba con su ficha un mismo día, ese día queda dos veces: el panel te dice cuál, y la sacas de uno en la ventana del equipo del día.'
    ]
  },
  linkColaborador: {
    titulo: 'El link personal',
    texto: [
      'Una dirección propia de esa persona, sin contraseña: ve sus días, lo que ganó y lo que se le pagó. Abre en el mes, con la boleta del mes, y se puede bajar a una semana. Se la mandas por WhatsApp.',
      '🪪 Tus datos: puede actualizar ahí su teléfono, su cuenta y su correo. Queda ⚠ Por confirmar en el Informe hasta que lo confirmen antes de transferir; la ficha de Extras lo dice con ⚠ Cambiado por él.',
      'Renovar crea uno nuevo y el anterior deja de servir. Quitar link lo apaga: eso lo hacen el administrador, el encargado de pagos y la gerencia.'
    ]
  },
  // ---------- El día y la recepción ----------
  cotizadoDia: {
    titulo: 'Lo cotizado del día',
    texto: [
      'Son cotizaciones en curso para este día: no ocupan cupo todavía, así que los números de arriba no las cuentan.',
      'De cada cotización cuenta una sola alternativa, la de más gente.',
      'Cada fila dice quién la gestiona (👤), para saber a quién preguntarle, y debajo lo cotizado. En el calendario de Reservas se abren apretando la pastilla rosada del día.',
      'En el calendario de Reservas, quien cotiza ve también los ✎ borradores y ○ candidatos del día, marcados en su columna de estado: van después de lo mandado y no suman gente posible.',
      'La cotización ganada del día sale al final, con ✓ Ganada en su columna: ya tiene su reserva, así que no cuenta como en curso ni como gente posible. Y la que pidió el día exclusivo —ganada o en curso— lleva 🟣 Exclusivo al lado del nombre.',
      'Bajo lo cotizado, en cursiva, va la última nota de la cotización (🗒), con quién la anotó y cuándo: lo último que se conversó con el cliente.',
      'Quien no entra a Cotizaciones —la encargada de turno— tiene 👁 Ver en cada fila: abre en otra pestaña la cotización que vio el cliente (menús, qué incluye, bebestibles y precios), sin poder cambiarla. En la reserva de una cotización ganada, 👁 Ver la cotización y 📝 Ver el contrato (horario y acuerdos).'
    ]
  },
  // ---------- Reservas: se cayó y la ventana de editar (2026-11-25) ----------
  seCayoReserva: {
    titulo: 'Cuando una reserva se cae',
    texto: [
      'Libera su lugar para otra persona y pasa a "Se cayeron", al final de la lista del día. Queda quién la marcó, cuándo y por qué.',
      'En una de Shopify el pedido sigue vivo en la tienda, y el panel no lo puede cancelar: si no viene, cancélalo también allá (el pedido → Más acciones → Cancelar).',
      '"Anotada por error" no cuenta en las estadísticas de las que se cayeron.',
      '"↺ No, sí viene" la devuelve a la lista.'
    ]
  },
  pagoShopify: {
    titulo: 'El pago de una reserva de Shopify',
    texto: [
      'Lo pone la tienda: pagada, sin pagar, devuelta o cancelada. Acá no se cambia.',
      'Lo que sí cambies acá —la fecha, los menús, el contacto, el monto— se queda: la tienda ya no lo reescribe.',
      'Si no viene, "✕ Se cayó…", al pie de la ventana.'
    ]
  },
  menusDeLaReserva: {
    titulo: 'Los menús de una reserva',
    texto: [
      'Los nombres salen de las reservas que ya hay y de Productos.',
      'Bajo cada menú va su precio, el de Productos. El ✎ lo abre con ese precio escrito: se cambia y se deja con ✓ (o Enter); ✕ lo deja como estaba. Vale solo en esta reserva.',
      'Cambiado, va en dorado con el del sistema al lado, y ↺ vuelve al del sistema. Queda guardado: la caja de Fudo cobra ese y al volver a abrirla lo trae.',
      'Si falta uno, se agrega en Productos con el mismo nombre que tiene en Shopify: así los totales del día lo cuentan junto.'
    ]
  },
  montoDeLaReserva: {
    titulo: 'El monto de la reserva',
    texto: [
      'Se calcula con los precios de Productos: el de pagar por adelantado si está pagada, el del local si no.',
      'El precio de cada menú se cambia con el ✎ de su fila, solo para esta reserva: por ejemplo, 44 en vez de 49 a quien ya pagó. El monto se recalcula con él.',
      'Con un descuento (🏷 Descuento, abajo), lo de los menús baja ese %; el show aparte no. Uno que queda por aprobar no lo baja hasta que lo aprueben.',
      'Se puede corregir encima: un grupo con un acuerdo distinto se anota así. "Volver al calculado" lo deja como antes.'
    ]
  },
  descuentoReserva: {
    titulo: 'El descuento de la reserva',
    texto: [
      'Los de Configuración (5, 10 y 15%) valen al tiro. Otro % queda por aprobar: lo aprueban operaciones, pagos o la gerencia, y mientras tanto en Fudo no se ingresa.',
      'El motivo es obligatorio —Convenio, Cliente frecuente, Cortesía o Reclamo— y la nota, opcional. Queda con tu nombre y le llega a pagos para revisarlo.',
      'Lo ponen la anfitriona, el encargado de turno y los de arriba. En una reserva de Shopify, solo si se paga en el local; una que viene de una cotización lleva el de su cotización.',
      'Para otro %, aprieta Otro y escribe el número en la misma tecla. El monto calculado ya lo trae y la caja de Fudo lo dice al ingresar la mesa. Para quitarlo, Sin.'
    ]
  },
  contactoTapado: {
    titulo: 'Contacto reservado',
    texto: [
      'El contacto de esta reserva lo ven la administración y quien la atiende.',
      'Si te toca a ti, pídeselo a la administración.'
    ]
  },
  clienteDeOtro: {
    titulo: 'Un cliente de otro vendedor',
    texto: [
      'Su contacto lo ven la administración y quien lo atiende.',
      'Si te pide una cotización, + Cotizarle lo deja también en tu lista.'
    ]
  },
  sobrecupo: {
    titulo: 'Sobrecupo',
    texto: [
      'Entraron reservas pagadas sobre reservas sin pagar. Quien paga tiene preferencia, así que ya están adentro.',
      'Se decide en el día: ampliar el cupo y traer más equipo, o soltar una reserva sin pagar y avisarle al cliente.'
    ]
  },
  liberarDia: {
    titulo: 'Liberar el día',
    texto: [
      'A cada reserva: avísale con disculpas y ofrécele la devolución completa u otra fecha con un pisco sour de regalo.',
      'Después anota lo que eligió: cambiar de fecha o cancelar y devolver.'
    ]
  },
  agregadosMesa: {
    titulo: 'Agregar a la mesa',
    texto: [
      'Se suman a la gente del día.',
      'Un menú agregado se cobra a precio del local, o al que se escriba con su ✎ (vale para toda la reserva); a la carta, lo que consuman.',
      'El ✎ abre con el precio del sistema: se cambia y se deja con ✓; ↺ vuelve al del sistema.',
      'Es para gente que se suma: antes de guardar dice en cuánto queda la mesa. Si agregas tantos como los reservados, pregunta si es el mismo grupo con otro precio, y guarda solo el precio.'
    ]
  },
  valorFinal: {
    titulo: 'El valor final',
    texto: ['Es el total de la cuenta de esta mesa en Fudo, con lo ya pagado incluido.']
  },
  fudoMesa: {
    titulo: 'La venta de esta mesa en Fudo',
    texto: [
      'El panel busca en Fudo la venta de la mesa que dice la reserva, ese día: el total, lo pagado por cada medio y la propina.',
      'Si en Fudo se le dio un descuento a la mesa, sale en ámbar con su porcentaje o su monto. También dice quién atiende la mesa, si Fudo lo informa.',
      'Si la reserva tiene varias mesas, suma las ventas de todas y debajo dice cuánto lleva cada una. Una mesa sin venta se nombra.',
      'Si una mesa tuvo varias ventas ese día —un grupo grande que se fue sumando a la misma mesa por etapas—, el panel cuenta una sola y lo avisa en ámbar. «🧾 Elegir las ventas» (o «↻ Traer de Fudo») muestra todas las ventas de esa mesa ese día, con su hora, su total y cómo se pagó: se marcan las de esta reserva y «✓ Sumar» las junta. La venta que ya eligió otra reserva lo dice. Lo hace la encargada de turno hacia arriba; «Dejar la de siempre» vuelve a contar una.',
      'Cuando la reserva llegó y su mesa está abierta en Fudo, el panel le pone a esa mesa el cliente de la reserva (su ficha de Fudo, o una nueva), cuántas personas son y una nota para el garzón. Lo hace solo, una vez, y no cambia una mesa que ya tiene nombre. El panel no puede abrir la mesa: el nombre llega cuando el garzón ya la abrió.',
      'La anfitriona elige las mesas y ve la venta. Pasarla al panel —usar su total como valor final, o cargar la reserva— es de la encargada de turno hacia arriba.',
      '«✓ Usar lo de Fudo» aparece cuando la mesa está cerrada y pagada en Fudo: en un toque deja el valor final con el total de Fudo y la mesa cobrada con los medios que Fudo dice. El efectivo entra a la caja chica y pagos lo revisa. Si los medios no suman lo que falta, guarda el valor final y deja el cobro lleno para completarlo. Una transferencia también va de un toque: su foto se sube después.',
      'La propina de Fudo no entra en el valor final ni en el cobro: va a la propina del día, y en el cobro se dice aparte.',
      '«Usar como valor final» copia solo el total de Fudo al valor final de la reserva; se guarda con su botón.',
      '«Cargar la reserva en Fudo» agrega a la mesa abierta los menús de la reserva con el precio que corresponde: el acordado, el anotado o el del local, y $0 si ya pagó. Primero muestra la lista y se confirma. La mesa la abre el garzón en Fudo, como siempre: el panel no puede abrirla. Una reserva se carga una sola vez.',
      'Si un producto se llama distinto en Fudo, su nombre de allá se escribe en Productos, en «En Fudo».'
    ]
  },
  enFudo: {
    titulo: 'El nombre en Fudo',
    texto: ['Cómo se llama este producto en Fudo, o su número allá, para que «Cargar la reserva en Fudo» lo encuentre. En blanco, se busca con el mismo nombre de acá.']
  },
  cajaAnotar: {
    titulo: 'Qué se anota en la caja',
    texto: [
      'Gasto y Entregar: quien lleva la caja. Depósito y Compra: quien recibió la plata, de lo que tiene en la mano.',
      'El efectivo de las mesas no se anota acá: entra solo al cobrar la mesa.'
    ]
  },
  cobroMesa: {
    titulo: 'Cobrar la mesa',
    texto: [
      'Ya pagado es lo que entró antes: en línea, un abono o los cobros de su cotización. Falta por cobrar es el valor final menos eso.',
      'Elige cómo pagó el resto. Si pagó con dos medios, aprieta + Otro medio y reparte el monto. Una transferencia lleva la foto del comprobante si la tienes; si el dato llegó por WhatsApp sin foto, se cobra igual, queda «falta comprobante» y la subes después con 📎 Subir el comprobante.',
      '✓ Pagó todo deja la reserva pagada. A Shopify no se le cambia nada. El efectivo entra a la caja chica, y pagos lo revisa en su bandeja.',
      'Si Fudo trae propina de esta mesa, se dice aparte: no es parte del cobro, va a la propina del día.',
      'Si te equivocaste, Deshacer lo borra mientras pagos no lo haya revisado.'
    ]
  },
  // ---------- Turnos ----------
  diasPorCerrar: {
    titulo: 'Días por cerrar',
    texto: [
      'Un día cerrado es uno donde alguien ya confirmó quién vino, cerró la propina y revisó los montos.',
      'Para cerrarlo no puede quedar nada sin resolver: el equipo y las actividades extras marcados, cada reserva con Llegó o No vino, las mesas con su valor final y lo cobrado, y la propina cerrada. Al apretar Cerrar el día, la ventana dice qué falta y dónde se arregla.',
      'Mientras no se cierre, lo de ese día no se paga: en el Informe, en los pendientes de pagos y en el link personal de cada uno va aparte, como ○ por confirmar. Al cerrarlo pasa a lo que se paga.',
      'Después de cerrarlo se puede corregir —el encargado de turno, el de operaciones, quien hace los pagos o la gerencia—: el panel muestra la lista de lo que cambia, se confirma con una casilla y queda en la bitácora.'
    ]
  },
  // ---------- La ventana de cotizar ----------
  alternativas: {
    titulo: 'Alternativas',
    texto: [
      'Son versiones de la misma cotización para el mismo cliente: otro menú, otro precio, otro día. Cada una tiene su letra y su total.',
      'Crear una copia esta tal cual —menús, precios y descuentos— para que cambies lo que difiere.',
      'Se mandan todas juntas en un solo link. Ganar una la elige: las otras pasan a "No elegida" y el link muestra solo la ganada.',
      'Si el cliente ya decidió y una sobra, 🗑 Borrar la B la saca de la cotización y del link. Sus pagos pasan a la que queda, y el link que el cliente ya tiene sigue abriendo. Las letras se reordenan.',
      'En el calendario cuentan una sola vez, la de más gente.',
      'Para borrar la cotización entera, ingresada por error, 🗑 Borrar todo, en el pie de cualquier paso, la borra con todas sus alternativas.'
    ]
  },
  sinFecha: {
    titulo: 'Sin día exacto',
    texto: [
      'Para cuando el cliente dice "marzo o abril". La cotización queda en la vista Sin fecha y no aparece en ningún día.',
      'Para marcarla ganada hay que ponerle la fecha.'
    ]
  },
  agregarProducto: {
    titulo: 'Agregar productos',
    texto: [
      'Aparecen los productos marcados "Se puede cotizar" en Productos, con el precio que proponen: arriba los menús, abajo los extras y el arriendo.',
      'Cada producto va una sola vez: ya agregado, su botón queda apagado con un ✓ y la cantidad se cambia en su línea.',
      'Los menús son la gente: adultos, niños y pequeños suman cuántos vienen. El primero nace en 1 y se escribe cuántos; los demás, en 0. Si con eso se pasa del cupo del día, aquí sale el aviso rojo.',
      'La once, el desayuno y lo demás por persona nacen con todos y se ajustan con − y +. Si quedan para más gente que la de los menús, aquí se avisa.',
      'El precio se cambia en la línea: es parte de la negociación. "Otra línea" es para algo que no está en el catálogo.',
      '📝, en cada línea: qué incluye ese producto, lo que dicen la cotización y el contrato. Nace con el texto del producto y se cambia ahí, solo para esta cotización. 📝 ✎, en rojo, es que ya se cambió: ganada, el día antes y el día del evento la anfitriona, la encargada de turno y la cocina ven ⚠ Ojo: condiciones especiales con lo cambiado. La cotización del cliente no lo marca.',
      'En un día privado con poca gente, el show ecuestre tiene un precio mínimo (Configuración → Extras y arriendo). Si no va, quítalo.',
      'El arriendo también: en un día que no está abierto al público con poca gente, o en un evento exclusivo en un día público, la línea de arriendo aparece sola con su mínimo. Se puede subir, no bajar ni quitar. Si ese día ya hay otro evento, no tiene mínimo.'
    ]
  },
  precioLinea: {
    titulo: 'Con IVA o + IVA',
    texto: [
      'Con IVA: el precio ya trae el IVA adentro. + IVA: el IVA se suma encima.',
      'Lo dice el catálogo de cada producto; una línea escrita a mano (+ Otra línea) lo elige con IVA incluido o + IVA, '
      + 'al lado de su nombre. Abajo, las cuentas muestran siempre neto, IVA y total, igual que el documento.'
    ]
  },
  descuentoLinea: {
    titulo: 'Descuento de la línea',
    texto: [
      'Rebaja solo esta línea. Se puede usar junto con el descuento sobre el total: primero se aplica el de la línea y después el del total.',
      'Los porcentajes de los botones se cambian en Configuración. El más alto es el tope: uno mayor se pide como condición especial, y si se aprueba aparece su botón.'
    ]
  },
  ufCotizacion: {
    titulo: 'La UF de la cotización',
    texto: [
      'Queda fija desde que se agregó el primer producto en UF, para que la cifra que recibió el cliente no cambie sola.',
      '"Usar la UF de hoy" la actualiza y cambia los precios en pesos: úsalo solo si vas a mandar la cotización de nuevo.'
    ]
  },
  descuentoTotal: {
    titulo: 'Descuento sobre el total',
    texto: [
      'Rebaja la cotización completa, encima de los descuentos de cada línea.',
      'Sale en la hoja del cliente, en el contrato y en el monto de la reserva al ganarla.',
      'El botón más alto es el tope de Configuración; uno mayor se pide como condición especial.',
      'Con una promoción aplicada, su descuento también vale, aunque pase ese tope.'
    ]
  },
  cargoCotizacion: {
    titulo: 'La firma en la cotización',
    texto: [
      'Va al pie del documento que recibe el cliente, bajo el nombre de quien hizo la cotización: su cargo, su teléfono y su correo.',
      'El nombre es el de su cuenta. El cargo es texto libre; en blanco, sale el nombre de su rol. Sin teléfono o sin correo, ese dato no sale.',
      'La escriben operaciones, pagos, la gerencia y el administrador. La dirección del local, los datos bancarios, la bajada y el sitio web del pie están en Configuración → La empresa.'
    ]
  },
  sinIva: {
    titulo: 'Sin IVA',
    texto: [
      '"Sacar", en la fila del IVA, lo saca de esta cotización: cada precio vale tal como está escrito, también los que dicen "+ IVA". Una línea de $44.000 queda en $44.000.',
      'El pie queda en un solo total, sin la fila del IVA, y la hoja del cliente y el contrato dicen que la cotización no lleva IVA. La reserva, el anticipo y la comisión salen de ese total.',
      'Vale solo para esta cotización; "↺ Con IVA" lo vuelve a poner.'
    ]
  },
  promoEnCotizacion: {
    titulo: 'La promoción de esta cotización',
    texto: [
      '"🎁 Promoción…", al lado del descuento sobre el total, la aplica: su menú reemplaza al de adulto que haya, suma lo que incluye y pone su descuento. Después se edita todo como siempre.',
      'Su descuento vale aunque pase el tope del vendedor: es el del tramo que alcanza el grupo. Si cambian los invitados, "Usar −N%" pone el que corresponde.',
      'Una promoción por precio pone el precio por persona de su menú según el grupo y el día (sin día, el de fin de semana). Si el grupo cambia de tramo o cambia el día, "Usar $X" lo pone; el precio se sigue pudiendo cambiar a mano.',
      'Una cotización del sitio con el lugar exclusivo trae el descuento en cada línea, menos el arriendo, que va a su precio estándar: ahí no se ofrece "Usar −N%", porque lo pondría dos veces.',
      'Si la promoción no cobra arriendo ese día (de lunes a viernes, o nunca), el arriendo mínimo no se agrega.',
      'Bajo su mínimo de personas no rige: ni su descuento ni su arriendo. "Quitar" la saca; los productos quedan.',
      'Si pide días de anticipación y el evento es antes, no se aplica, ni se le puede mover el día ahí; la gerencia, el encargado de pagos y el administrador sí.'
    ]
  },
  vistaGerencia: {
    titulo: 'Vista gerencia',
    texto: [
      'Se suma a cualquier rol: la persona ve todo el panel —calendario, reservas, informe, bitácora, cotizaciones, equipo con sus sueldos, configuración—.',
      'Edita solo lo de su rol. En las pantallas que solo mira, arriba le aparece "acá solo miras".',
      'No ve las cuentas, las contraseñas ni los links personales. Vale desde la próxima vez que entre.'
    ]
  },
  estadoCotizacion: {
    titulo: 'En qué va',
    texto: [
      'Este camino dice en qué va. Avanza con lo que haces: "Sí, la mandé" la deja Enviada, "Marcar ganada" crea la reserva.',
      '"Están negociando" es para ordenarte y para los avisos. Si el cliente dice que no va, "✕ Se cayó…" —arriba, en cualquier paso, y al lado de cada fila de la lista— pide el motivo y la pasa a Perdidas. Una perdida se puede volver a abrir.',
      'Con varias alternativas vale para todas: van en un solo link y es una sola conversación.'
    ]
  },
  documento: {
    titulo: 'Documento de la venta',
    texto: [
      'Sin documento, boleta o factura. Por ahora no cambia el precio.',
      'Con factura pide los datos de facturación, que quedan guardados en la ficha del cliente.'
    ]
  },
  condicionesPago: {
    titulo: 'Condiciones de pago',
    texto: [
      'En blanco vale lo de Configuración; lo que escribas acá vale solo para esta cotización. Se puede pedir más anticipo o el saldo antes, no menos: lo de Configuración es el tope, y algo más generoso se pide como condición especial.',
      'Sin anticipo queda marcado con ✓ hasta que escribas un % o un monto: tocarlo de nuevo no lo saca. Si no lo puedes ofrecer, al tocarlo te dice por qué y lo pides como condición especial.',
      'Si el evento ya está más cerca que el plazo del saldo, el contrato dice que todo se paga al firmar.',
      'Se marca ganada con el anticipo pagado, o con el contrato firmado subido. Son las mismas condiciones que imprime el contrato.'
    ]
  },
  tratoSocio: {
    titulo: 'El trato de los socios',
    texto: [
      '5% desde 22 personas, 10% desde 55 y 15% desde 77, sobre el neto.',
      'Lo confirma el encargado de pagos; mientras tanto ya se puede cotizar con él.'
    ]
  },
  sujetaAEspacio: {
    titulo: 'Sujeta a espacio',
    texto: [
      'Se ganó sin ningún pago y sin contrato firmado, así que su reserva se trata como una sin pago, igual que una de Shopify.',
      'Si el día se llena con gente que pagó, esa gente tiene preferencia. Con el primer pago deja de estar sujeta a espacio.'
    ]
  },
  ganada: {
    titulo: 'Ganada',
    texto: [
      'Tiene su reserva en el calendario.',
      'Si cambias algo acá —la fecha, la gente, los precios—, la reserva se actualiza sola.',
      'Si el día de esa reserva ya está cerrado, al guardar el panel muestra la lista de lo que cambia y pide marcar una casilla. Lo hace el administrador o quien hace los pagos, y queda en la bitácora.'
    ]
  },
  simulador: {
    titulo: 'El simulador del evento',
    texto: [
      'Dice cuánto cuesta el evento con lo que hay cargado en la cotización, y cuánto deja. No guarda ni cambia nada.',
      'Suma tres cosas: lo que cuesta cada producto (se carga en Productos), el equipo que piden las reglas de cada puesto por lo que se le paga la jornada, y los gastos del evento que están en Configuración.',
      'Lo cobrado va sin IVA. La señal compara lo que queda con el margen que se busca, que también está en Configuración.',
      'Si falta el costo de algo, lo nombra y no opina: un margen calculado con un costo en blanco se vería mejor de lo que es.',
      'Con − y + se prueba con más o menos invitados. Los costos y el margen los ven la gerencia, pagos y el administrador; los demás ven solo si conviene.'
    ]
  },
  cambiarVendedor: {
    titulo: 'Cambiar el vendedor',
    texto: [
      'Lo hacen la gerencia, el encargado de pagos y el administrador. Sirve cuando un vendedor se va y el cliente se queda, o para algo que quedó sin vendedor.',
      'El vendedor nuevo pasa a ver el contacto y a poder editar; el anterior deja de poder.',
      'En una cotización, su comisión pasa también, salvo que la venta ya esté cerrada: el cliente pagó todo y pagos lo revisó.',
      'En un cliente, se puede pasar junto con sus cotizaciones abiertas. Las ganadas se quedan con quien las tiene.',
      'Se le puede pasar a cualquier cuenta activa que cotiza: los vendedores primero, y los demás con su rol al lado.',
      'Queda en la bitácora.'
    ]
  },
  comisionSocio: {
    titulo: 'Con un socio comercial',
    texto: [
      'El socio cobra su comisión por esta venta, y quien la vende, la parte de la suya que diga su ficha.',
      'Un trato por confirmar lo confirman pagos o la gerencia: por favor, confírmalo con la gerencia.'
    ]
  },
  exclusivo: {
    titulo: '¿Exclusivo?',
    texto: [
      'Lleva arriendo. Exclusivo: ese día no viene nadie más, y al ganarla deja de venderse.',
      'Si se negoció que pueda venir otro grupo, no lo es.',
      'En un día público, exclusivo sube el arriendo a su mínimo: tiene que reponer lo que deja el público. En Día de la Madre, del Padre o Fiestas Patrias no se marca: lo decide la gerencia.'
    ]
  },
  liberarParaGanar: {
    titulo: 'Liberar el día',
    texto: [
      'Para ganarla hay que cancelar o cambiar de fecha las reservas que ya hay ese día, con disculpas a cada cliente.',
      'Eso no se hace solo: lo decide el encargado de operaciones, el de pagos o la gerencia, con Pedir liberar el día.'
    ]
  },
  contrato: {
    titulo: 'El contrato',
    texto: [
      'Sale de esta cotización: cliente, fecha, precio línea por línea y condiciones. No se escribe nada dos veces.',
      'Se manda, se imprime, se firma en dos ejemplares y se sube el firmado. Si después cambias la cotización, el que vale es el papel.',
      'Con varias alternativas, el contrato es de la que tienes abierta: si el cliente se quedó con otra, ábrela arriba y manda el contrato desde esa.'
    ]
  },
  mandarContrato: {
    titulo: 'Mandar el contrato',
    texto: [
      'WhatsApp abre el mensaje con el link del contrato; ✉️ Copiar correo copia la dirección del cliente, para escribirle desde tu correo con el link (📋 Copiar link). Al volver te pregunto si lo mandaste.',
      'Si no vuelve firmado, te lo recuerdo arriba de Cotizaciones. Se sube el firmado y listo.'
    ]
  },
  ley20393: {
    titulo: 'Ley 20.393',
    texto: [
      'Agrega al contrato la cláusula de prevención de delitos que suelen pedir las empresas grandes.',
      'Si el cliente no la pidió, déjala sin marcar.'
    ]
  },
  acuerdos: {
    titulo: 'Acuerdos adicionales',
    texto: [
      'Lo que se acordó aparte con el cliente. Va como la última cláusula del contrato, tal como lo escribes.',
      'Le llega al encargado de pagos para que lo mire: no te frena, ya rige. Si lo cambias, le vuelve a llegar.'
    ]
  },
  cambiosFecha: {
    titulo: 'Cambios de fecha',
    texto: [
      'Cuántas veces el cliente puede mover la fecha. En blanco vale Configuración; un 0 saca la frase del contrato. Más que Configuración se pide como condición especial.',
      'Si Configuración pide un aviso mínimo para cambiar la fecha y el evento ya está más cerca, el contrato no ofrece el cambio.'
    ]
  },
  cancelacionDias: {
    titulo: 'Cancela hasta',
    texto: [
      'Hasta cuántos días antes del evento el cliente puede cancelar con devolución. En blanco vale Configuración; un 0 saca la frase del contrato.',
      'Al apretar "Cancelar evento", el panel mira esto para proponer cuánto devolver.',
      'No puede ser menos aviso que Configuración sin pedirlo como condición especial. Si el evento ya está más cerca que esto, el contrato no ofrece cancelar.'
    ]
  },
  reembolso: {
    titulo: 'Devuelve, % de lo pagado',
    texto: [
      'Qué parte de lo que el cliente ya pagó se le devuelve si cancela a tiempo. En blanco vale Configuración.',
      'Es lo que imprime el contrato y lo que propone "Cancelar evento". Se negocia por cotización, hasta el tope de Configuración.'
    ]
  },
  horarioExtra: {
    titulo: 'Pasa del cierre de siempre',
    texto: [
      'El horario de siempre sale de Configuración (la apertura y el cierre). Se elige en el paso 2, Evento, y el contrato lo usa. Se puede pactar más tarde: es una recomendación, no una regla.',
      'Lo que conviene es que ese tiempo extra vaya en el precio —el equipo, la luz, la cocina abierta—, y no regalarlo.'
    ]
  },
  sinDocumento: {
    titulo: 'Sin documento',
    texto: [
      'La venta queda sin boleta ni factura. Se puede, pero queda en la bitácora a tu nombre, para que la gerencia lo vea.',
      'Si el cliente necesita factura más adelante, se cambia aquí mismo.'
    ]
  },
  condicionesEspeciales: {
    titulo: 'Condiciones especiales',
    texto: [
      'Lo de Configuración es lo más generoso que un vendedor puede ofrecer: el anticipo, el saldo, los descuentos, los cambios de fecha y la cancelación con su devolución. Lo que se escriba más allá queda en el tope al salir del campo.',
      'Si el cliente pide algo más —más devolución, menos anticipo, más descuento—, se pide acá con el porqué. Le llega a la gerencia general, al encargado de pagos y al administrador; si lo aprueban, pasa a ser el tope de esta cotización y queda escrito en ella.',
      'Con el mismo botón se pide el show ecuestre o el arriendo bajo su mínimo (el monto, + IVA) y renovar la vigencia por segunda vez.',
      'Ellos no tienen tope: lo que dejen por encima de Configuración queda como aprobado por ellos, en la bitácora.'
    ]
  },
  pagosCliente: {
    titulo: 'Pagos del cliente',
    texto: [
      'El cliente puede pagar en varias partes: cada transferencia se anota aparte, con su fecha, cómo pagó y su comprobante. Todo lo cobrado cuenta primero para el anticipo.',
      'Se nombran solos: 1º anticipo, 2º anticipo… y Pago final el que completa el total (Pago total si es el único). El nombre se puede cambiar antes de anotarlo.',
      'Sin comprobante se anota igual y queda marcado: falta comprobante, para subirlo después. Si paga de más, se anota y se avisa.',
      'Quien hace los pagos revisa cada comprobante; si se cambia el archivo, vuelve a quedar sin revisar.',
      'Un pago anotado por error se deshace. Una devolución es un pago en negativo.'
    ]
  },
  // La lista de pagos de una reserva anotada a mano (2026-12-02).
  pagosReserva: {
    titulo: 'Los pagos de la reserva',
    texto: [
      'Una reserva anotada a mano se puede pagar en varias partes: cada pago se anota aparte, con su fecha, cómo pagó y su comprobante. Se nombran solos —1º anticipo, 2º anticipo… y Pago final— y el nombre se puede cambiar.',
      'Pagada, Abonada o Sin pagar sale de sumar los pagos contra el monto de la reserva. Si cambia el monto, se vuelve a sacar.',
      'Cuando la mesa ya tiene su valor final, acá no se anota más: quedan los pagos de antes, y lo que falta se cobra en La mesa, contra el valor final.',
      'Sin comprobante se anota igual y queda marcado: falta comprobante. Si paga de más, se anota y se avisa.',
      'Cada pago le llega a quien hace los pagos para revisarlo. Uno que ya revisó lo deshace solo pagos.'
    ]
  },
  // **El resumen de vendedores y socios** (2026-11-12, lo pidió el cliente:
  // *"no te olvides de los signos de interrogación y explicar bien cómo se
  // calcula qué número"*).
  // ---------- La Lista de cotizaciones (2026-11-17) ----------
  listaEnCarrera: {
    titulo: 'En carrera',
    texto: [
      'Las cotizaciones que siguen vivas: candidatos, borradores, mandadas y en negociación, sin vencer y sin ganar.',
      'Una cotización con alternativas cuenta una vez. Abajo, cuánta gente traerían si se ganan todas.'
    ]
  },
  listaCotizado: {
    titulo: 'Cotizado',
    texto: [
      'La suma de lo que se le mandó al cliente y sigue en carrera: Enviadas y en Negociación. Es lo mismo que cuenta el calendario.',
      'Lo que todavía no se manda —candidatos y borradores— va aparte, en la línea de abajo.'
    ]
  },
  listaGanado: {
    titulo: 'Ganado',
    texto: [
      'La suma de las cotizaciones ganadas de lo que estás mirando, con su total con IVA.',
      'Si eliges un periodo, cuenta las ganadas cuyo evento cae en él, o que se cotizaron en él, según la fecha que elijas.'
    ]
  },
  // ---------- 💰 La comisión, en la Lista (2026-11-26) ----------
  listaComisionPosible: {
    titulo: 'Comisión posible',
    texto: [
      'Lo que te van a dejar las ganadas que el cliente todavía no termina de pagar, con tu trato de '
      + 'Vendedores de hoy. En la Lista, de las ganadas que estás mirando; en Vendedores y en tu link, todas '
      + 'las que vienen.',
      'Pasa a garantizada cuando el cliente termina de pagar y pagos lo revisa. Si pagó todo y falta la '
      + 'revisión, la nota dice cuántas están por revisar. Si la ganada se cancela, no deja comisión.',
      'La gerencia, pagos y el administrador ven la del vendedor elegido, o la de todos.',
      'Apriétala y la Lista muestra esas ganadas. Primero van las que el cliente ya pagó y pagos tiene por '
      + 'revisar (🧾): cada una se abre en el Envío, donde pagos revisa el cobro. Desde Vendedores, abre las de '
      + 'esa persona.'
    ]
  },
  listaComisionGarantizada: {
    titulo: 'Comisión garantizada',
    texto: [
      'Lo que ya ganaste: la comisión de las ganadas que el cliente terminó de pagar y pagos revisó. En la '
      + 'Lista, de las ganadas que estás mirando; en Vendedores y en tu link, las que se pagaron en el periodo.',
      'Queda fija: aunque después cambie tu trato, esa no cambia. Se te paga desde el Informe, y la ves '
      + 'en tu resumen de Vendedores y en tu link personal.',
      'Apriétala y la Lista muestra las ganadas con su comisión garantizada, de todas las fechas si vienes '
      + 'de Vendedores.'
    ]
  },
  // ---------- Las estadísticas de reservas (2026-11-19) ----------
  estReservas: {
    titulo: 'Reservas',
    texto: [
      'Las reservas del periodo que siguen en pie: sin las canceladas, reembolsadas, anuladas ni las que se cayeron por cupo.',
      'Se comparan en % con el periodo anterior.'
    ]
  },
  estPersonas: {
    titulo: 'Personas',
    texto: [
      'La gente de esas reservas, contada igual que en el calendario: si se rectificó, la que llegó de verdad, más la que se agregó en la mesa.'
    ]
  },
  estOcupacion: {
    titulo: 'Ocupación',
    texto: [
      'Las personas dividido por el cupo de los días que recibieron gente en el periodo (abiertos o privados, no los cerrados).',
      'Solo se calcula por fecha de la visita. Se compara en puntos: de 40% a 45% son 5 puntos.'
    ]
  },
  estGrupo: {
    titulo: 'Grupo promedio',
    texto: ['Cuántas personas trae una reserva en promedio: las personas dividido por las reservas.']
  },
  estNoShow: {
    titulo: 'No-show',
    texto: [
      'De las reservas que la recepción ya marcó, cuántas no vinieron: No vino dividido por las marcadas (Vino + No vino).',
      'Solo cuentan los días que ya pasaron. Las que quedaron sin marcar se dicen aparte y no entran en el %: si son muchas, la tasa no es confiable.'
    ]
  },
  estLlegaronMenos: {
    titulo: 'Llegaron menos',
    texto: [
      'En las reservas que sí vinieron, cuánta gente faltó: reservaron 6 y llegaron 4 son 2.',
      'Sale de lo que la recepción anota en "llegaron". Si no anotó cuántos, no cuenta.'
    ]
  },
  estCanceladas: {
    titulo: 'Cancelaciones',
    texto: [
      'De todas las reservas del periodo, cuántas liberaron su lugar: canceladas, reembolsadas, anuladas o caídas por cupo o por un evento exclusivo.',
      'Se compara en puntos.'
    ]
  },
  estPorReserva: {
    titulo: 'Valor por reserva',
    texto: [
      'El monto reservado dividido por las reservas que tienen monto. IVA incluido.',
      'Es lo que se acordó al reservar, no lo que se consumió: eso es la cuenta final.'
    ]
  },
  estPorPersona: {
    titulo: 'Valor por persona',
    texto: ['El monto reservado dividido por la gente de esas mismas reservas. IVA incluido.']
  },
  estTotal: {
    titulo: 'Total reservado',
    texto: [
      'La suma de los montos de las reservas del periodo que siguen en pie.',
      'Pagado es lo que ya entró (pagadas completas y lo abonado); por cobrar, el resto.'
    ]
  },
  estCuentaFinal: {
    titulo: 'Cuenta final por persona',
    texto: [
      'El valor final que anota la mesa (el total de la cuenta en Fudo, con lo prepagado) dividido por la gente de esas mesas.',
      'Debajo, cuánto más que lo reservado se consumió por persona: lo que se pidió de más en la mesa. Solo cuentan las mesas que anotaron su valor final.'
    ]
  },
  estEqCosto: {
    titulo: 'Costo del equipo',
    texto: [
      'Lo que costaron los turnos que vinieron —jornadas, horas extra y ajustes—, las actividades extras confirmadas y el sueldo de los contratados (el último día de cada mes, en la fila Sueldos de contrato). Son los mismos montos del informe.',
      'No incluye las comisiones de los vendedores, la retención de las boletas ni los adelantos fuera de turno.'
    ]
  },
  estEqPropinas: {
    titulo: 'Propinas',
    texto: [
      'La propina de los turnos del periodo. Va aparte del costo: es plata de los clientes que pasa por el negocio.',
      'En el gráfico, toca una columna para ver cuánto fue por persona atendida.'
    ]
  },
  estEqPorPersona: {
    titulo: 'Por persona atendida',
    texto: [
      'El costo del equipo dividido por la gente de las reservas que siguieron en pie y ya pasaron (la rectificada, si se rectificó).',
      'Sirve para comparar semanas con distinta cantidad de gente.'
    ]
  },
  estEqPorcentaje: {
    titulo: 'Equipo sobre ventas',
    texto: [
      'Qué parte de las ventas se llevó el equipo. Las ventas son el valor final que anotó la mesa y, si no se anotó, el monto de la reserva.',
      'No es el dato de Fudo: faltan las ventas sin reserva y el detalle de la cuenta. Se compara en puntos.'
    ]
  },
  estEqPuestos: {
    titulo: 'Sueldos por puesto',
    texto: [
      'Cada columna es lo que costó el equipo ese día o esa semana; cada color, un puesto, y arriba el total en miles de pesos.',
      'Un puesto tiene siempre el mismo color, en el orden de la lista de puestos. Toca una columna para ver los montos, o abre la tabla.'
    ]
  },
  estEqVentas: {
    titulo: 'Ventas y costo del equipo',
    texto: [
      'El fondo claro son las ventas y la barra azul, lo que costó el equipo; arriba, qué porcentaje fue.',
      'Las ventas son el valor final de la mesa o, si no se anotó, el monto de la reserva.'
    ]
  },
  estSerie: {
    titulo: 'Personas por día',
    texto: [
      'Cada columna es un día que recibió gente o tuvo reservas; en un periodo de más de dos meses, una semana.',
      'La barra dorada son las personas y el fondo claro, el cupo de ese día. Toca una columna para ver los números, o abre la tabla.'
    ]
  },
  estOrigen: {
    titulo: 'De dónde vienen',
    texto: [
      'Las reservas según cómo llegaron: Shopify pagando en línea (pago directo), Shopify pagando en el local (solo reserva), anotadas a mano o nacidas de una cotización ganada.'
    ]
  },
  estMenus: {
    titulo: 'Menús',
    texto: ['Cuántas personas comieron cada menú, contando lo rectificado y lo agregado en la mesa. Es lo mismo que "Qué preparar" del día, sumado.']
  },
  estAnticipacion: {
    titulo: 'Anticipación',
    texto: [
      'Con cuántos días de anticipación se reserva: del día en que se hizo la reserva al día de la visita.',
      'La mediana es el valor del medio: la mitad reserva con menos días y la otra mitad con más.'
    ]
  },
  estPorDia: {
    titulo: 'Por día de la semana',
    texto: [
      'Las personas promedio de cada día de la semana: las personas de esos días dividido por cuántos de esos días recibieron gente en el periodo.'
    ]
  },

  listaTasa: {
    titulo: 'Tasa de cierre',
    texto: [
      'De las cotizaciones que ya se decidieron, cuántas se ganaron: ganadas dividido por ganadas más perdidas.',
      'Las que siguen en carrera, las vencidas y las alternativas no elegidas no cuentan.'
    ]
  },
  listaAgenda: {
    titulo: 'Agenda',
    texto: [
      'Lo que toca hoy de lo que estás mirando: clientes a quienes quedaste en contactar, mandadas sin respuesta, eventos cerca sin ganar, contratos que no vuelven firmados y cotizaciones prometidas que falta mandar.',
      'Apriétala para ver la agenda entera: lo de hoy y lo de los próximos 7 días. No sigue al mes de arriba.'
    ]
  },
  listaRecontactar: {
    titulo: '📞 Recontactar',
    texto: [
      'Las cotizaciones con un día elegido para volver a contactar al cliente, de cualquier fecha: no sigue al periodo de arriba.',
      'El día se elige al anotar, en 📝 Anotar. Apriétala y la lista las muestra por ese día, las atrasadas primero.',
      'Cada una lleva su pastilla 📞 en su primera fila, al centro: en ámbar hasta ese día y en rojo desde ese día. La tarjeta se pone roja si alguna ya llegó a su día.'
    ]
  },
  nuevasDelSitio: {
    titulo: '🆕 Nuevas del sitio',
    texto: [
      'Las cotizaciones que llegaron por el cotizador de la página de promociones y que todavía no tienen ningún contacto anotado. Al cliente ya le llegaron con su total.',
      'Contáctalo cuanto antes y anótalo con 📝 Anotar el primer contacto (llamé, le escribí por WhatsApp): con la primera nota sale de acá y sigue como cualquier otra, con su día de recontacto.',
      'Cada una es tuya, o, si llegó sin vendedor, de quien asigna (la gerencia, pagos y el administrador). En Clientes salen arriba, en 🆕 Nuevos.'
    ]
  },
  cayoSola: {
    titulo: '⌛ Se cayó sola',
    texto: [
      'El día después del evento, una cotización que no se ganó se cae sola: se ve como perdida, sale de En carrera, de la Agenda y de los avisos, y cuenta como perdida en la tasa de cierre. No se borra nada.',
      'Si el evento se cambió de día, ponle el día nuevo: vuelve sola a como estaba.',
      'Si el evento sí se hizo y se olvidó marcarla ganada, la gerencia, pagos o el administrador la pueden ganar igual.'
    ]
  },
  confirmarEnvio: {
    titulo: '✉ ¿La mandaste?',
    texto: [
      'Una cotización lista —con cliente y total— que todavía no figura como mandada. Solo lo mandado cuenta como gente posible en los calendarios.',
      'Si ya se la mandaste (por WhatsApp, por correo, con el PDF o con el link), apriétala: se abre en el paso 4 Envío y te pregunta. Contesta ✓ Sí, la mandé: pasa a Enviada y desde hoy corre su vigencia.',
      'El panel también lo pregunta al volver de WhatsApp, del correo o de Ver el documento, al abrir la cotización, y la deja en 🔔 Pendientes hasta que lo confirmes. A la gerencia, pagos y el administrador les sale ✉ sin confirmar el envío: también se aprieta, abre el Envío y pregunta si ya se mandó.'
    ]
  },
  listaPorCobrar: {
    titulo: 'Por cobrar',
    texto: [
      'Lo que falta cobrar de las ganadas: su total con IVA menos los pagos anotados. Las devoluciones restan.',
      'Es la deuda a hoy: no sigue al periodo de arriba, así que también cuenta un evento que ya pasó.',
      'Apriétala para verla según el atraso y la lista de cuáles son.'
    ]
  },
  listaCobranza: {
    titulo: 'Por cobrar según el atraso',
    texto: [
      'Lo que falta cobrar, en cinco tramos. Al día: el evento no llega y el saldo todavía no vence. Saldo vencido: el evento no llega, pero pasó el día en que había que pagar el saldo.',
      'Hasta 30 días, 31 a 60 y más de 60: los días desde que pasó el evento.',
      'Toca un tramo para dejar la lista en ese tramo, y otra vez para soltarlo. Toca un vendedor para ver solo lo suyo.',
      'Los montos van con IVA, como el total de cada cotización.'
    ]
  },
  listaRanking: {
    titulo: 'Por vendedor',
    texto: [
      'Una fila por vendedor, el que más ganó arriba. Cotizado es lo mandado que sigue vivo; Ganado, las ganadas; Tasa, ganadas dividido por ganadas más perdidas. Los tres son del periodo de arriba.',
      'Por cobrar es lo que le falta cobrar a hoy, de todas las fechas, con cuánto de eso está atrasado.',
      'Los montos van con IVA. Toca un vendedor para ver solo lo suyo.'
    ]
  },
  // **⬇ Excel** (2026-12-17, `BotonExcel`).
  excel: {
    titulo: '⬇ Excel',
    texto: [
      'Descarga a un archivo de Excel (.xlsx) lo que estás viendo ahora: las mismas filas, con el buscador, los filtros y el periodo que tengas puestos.',
      'La plata va como número, para que Excel la sume, y las fechas como año-mes-día, para que ordenen. El teléfono y el correo salen como los ves: si tu cuenta los ve tapados, bajan tapados.',
      'Lo ven la gerencia, pagos y el administrador. Cada descarga queda en la bitácora, con la pantalla, los filtros y cuántas filas, sin los datos.'
    ]
  },
  // **El tablero por estado** (2026-12-16, `TableroCotizaciones`).
  tablero: {
    titulo: 'El tablero',
    texto: [
      'Cinco columnas: Candidatos, Borradores, Mandadas, Negociando y Ganadas. Cada una dice cuántas trae y su suma con IVA. Las vencidas van en Mandadas, marcadas.',
      '⏱ son los días que lleva en ese estado: en ámbar desde 7 y en rojo desde 14. Una ganada no avisa.',
      'Para moverla, arrástrala a otra columna o aprieta Mover ▸. De Mandada a Negociando, y de vuelta, cambia al tiro y queda ↺ Deshacer. Mandarla, ganarla o volverla a borrador abre la cotización en su paso. Una ganada no se mueve.',
      'Cada uno mueve las suyas; operaciones, pagos, la gerencia y el administrador, todas. Tocar la tarjeta la abre.'
    ]
  },
  // **📊 Estadísticas de Mi panel** (2026-12-18, `lib/tableroGerencia.ts`). Siguen el periodo de arriba salvo donde dice *a hoy*.
  gerenciaVendido: {
    titulo: 'Ganado',
    texto: [
      'Las cotizaciones ganadas en el periodo, contadas por el día en que se ganaron, sea cuando sea su evento. Con IVA.',
      'Debajo, cuánto suman los eventos del periodo (por la fecha del evento): es otra forma de contar, no se suma. La flecha compara con el periodo anterior.',
      'Apriétala para ver las ganadas en Cotizaciones → Lista.'
    ]
  },
  gerenciaCotizado: {
    titulo: 'Cotizado',
    texto: [
      'Lo que se cotizó en el periodo, por el día en que se creó la cotización: mandadas, en negociación, borradores y las que ya se ganaron. Con IVA.',
      'Apriétala para ver la Lista.'
    ]
  },
  gerenciaTasa: {
    titulo: 'Tasa de cierre',
    texto: [
      'De lo cotizado en el periodo que ya se decidió, cuánto se ganó: ganadas ÷ (ganadas + perdidas). Las que siguen en carrera no cuentan todavía.',
      'La flecha dice cuántos puntos subió o bajó contra el periodo anterior.'
    ]
  },
  gerenciaEmbudo: {
    titulo: 'En carrera hoy',
    texto: [
      'Cuántas cotizaciones hay hoy en cada estado, como las columnas del tablero, y cuánto suman. La última fila son las ganadas del periodo.',
      'Cada fila abre la Lista con ese filtro.'
    ]
  },
  gerenciaPorCobrar: {
    titulo: 'Por cobrar hoy',
    texto: [
      'Lo que falta cobrar de las ganadas, a hoy y de todas las fechas: no sigue al periodo. La barra lo reparte según el atraso: más de 60 días, 31 a 60, hasta 30, saldo vencido y al día.',
      'Apriétala para verlo en la Lista, ordenado por atraso.'
    ]
  },
  gerenciaFinde: {
    titulo: 'Este fin de semana',
    texto: [
      'El sábado y el domingo que vienen: las personas reservadas contra el cupo de los días abiertos. El anillo es la misma cuenta. No sigue al periodo.',
      'Apriétala para ir al calendario de Reservas.'
    ]
  },
  gerenciaOcupacion: {
    titulo: 'Ocupación',
    texto: [
      'En los días abiertos del periodo, las personas reservadas contra el cupo, como en Estadísticas de reservas. La flecha compara con el periodo anterior, en puntos.',
      'Apriétala para ver el detalle.'
    ]
  },
  gerenciaNoShow: {
    titulo: 'No-show',
    texto: [
      'De las reservas del periodo que ya pasaron y que la recepción marcó, cuántas no vinieron. Las sin marcar no cuentan.',
      'Apriétala para ver las estadísticas de reservas.'
    ]
  },
  gerenciaPorPersona: {
    titulo: 'Gasto por persona',
    texto: [
      'Lo vendido en los días del periodo dividido por las personas que vinieron, con lo agregado en la mesa si se anotó el valor final.'
    ]
  },
  gerenciaOrigen: {
    titulo: 'De dónde vienen',
    texto: [
      'Las personas del periodo según cómo llegó la reserva: 🛒 Shopify (las dos modalidades), ✍ anotada a mano o 🤝 de una cotización ganada.'
    ]
  },
  gerenciaEquipo: {
    titulo: 'Equipo sobre ventas',
    texto: [
      'Lo que costó el equipo en el periodo, como parte de lo vendido en las reservas. Es el número de las estadísticas del equipo: las ventas son las del panel, no las de Fudo. Acá bajar es bueno.',
      'Apriétala para ver el detalle.'
    ]
  },
  gerenciaJornadas: {
    titulo: 'Jornadas',
    texto: [
      'Cuántas veces vino alguien del equipo a trabajar en el periodo: una persona en un día es una jornada.',
      'Apriétala para ir a Turnos.'
    ]
  },
  gerenciaPropinas: {
    titulo: 'Propinas',
    texto: [
      'La propina repartida al equipo en los días del periodo. No es sueldo: no entra en el costo del equipo.'
    ]
  },
  gerenciaDiasPorCerrar: {
    titulo: 'Días por cerrar',
    texto: [
      'Los días que ya pasaron, con gente que vino, y que nadie cerró en Turnos. Lo de esos días va por confirmar y no se paga hasta cerrarlo.',
      'Apriétala para ir a Turnos.'
    ]
  },
  gerenciaPorPagar: {
    titulo: 'Por pagar al equipo',
    texto: [
      'Lo que se le debe al equipo, a los extras y a los vendedores, de los días cerrados, como los casilleros de pagos. No sigue al periodo. En rojo si hay algo de más de una semana.',
      'Apriétala para ir al Informe.'
    ]
  },
  gerenciaPorRevisar: {
    titulo: 'Pagos por revisar',
    texto: [
      'Los cobros de cotizaciones que se anotaron y que el encargado de pagos todavía no revisó, y cuánto suman.',
      'Apriétala para ver los pendientes.'
    ]
  },
  gerenciaCajaChica: {
    titulo: 'Caja chica',
    texto: [
      'El efectivo que hay hoy en la caja chica, según lo anotado en Caja.',
      'Apriétala para ir a Caja.'
    ]
  },
  gerenciaResultado: {
    titulo: 'Resultado operacional',
    texto: [
      'Lo que pasa por el panel, mes a mes: los ingresos de las reservas y los eventos, menos lo que costó el equipo y los extras (sin la propina) y las comisiones de vendedores y socios. Las cifras de arriba son del último mes.',
      'No trae insumos, arriendos ni otros gastos: eso llegará cuando se conecten Chipax y Mercado Pago.'
    ]
  },
  listaPorMes: {
    titulo: 'Ganado mes a mes',
    texto: [
      'Lo que ganó quien dice el título —todo el equipo, tú, o el vendedor o el socio que elegiste arriba—, mes a mes. Muestra los últimos seis meses con algo ganado.',
      'Cuenta el día en que se marcó ganada, no el día del evento. Lo importado del CRM cuenta el día en que se importó.',
      'Sale cuando miras Todo. Con Lo que viene, Semana o Mes, lo ganado en ese periodo lo dice la tarjeta Ganado.'
    ]
  },

  vendLeToca: {
    titulo: 'Le toca',
    texto: [
      'Las comisiones de las ventas que el cliente terminó de pagar —y pagos revisó— dentro de este periodo, más el sueldo fijo si el último día de un mes cae adentro.',
      'Una venta cuenta en el periodo en que el cliente completó el pago, no en el del evento. Una cancelada no deja comisión.'
    ]
  },
  vendPagado: {
    titulo: 'Pagado',
    texto: ['Lo que se le registró en el informe con el concepto Comisión, dentro de este periodo.']
  },
  vendFalta: {
    titulo: 'Falta',
    texto: ['Le toca menos lo pagado. Es lo que paga el botón Pagarle.']
  },
  vendEtapas: {
    titulo: 'Comisión por etapas',
    texto: [
      'El % depende de las personas del evento: rige la etapa más alta que alcance. Con 2% desde 22, 3% desde 55 y 4% desde 77, un evento de 60 personas paga el 3% y uno de 15 no paga comisión.',
      'Bajo el "desde" de la etapa 1 no hay comisión; de partida es 22, y 1 es desde la primera persona. El % va sobre el neto de la venta (sin IVA), salvo que se elija el total.',
      'Se congela cuando el cliente termina de pagar y pagos lo revisa: cambiar el trato vale para lo que se pague después.'
    ]
  },
  vendConSocio: {
    titulo: 'Cuando la venta viene con un socio',
    texto: [
      'Son dos comisiones separadas. El socio cobra su propia comisión, completa, según su trato. Aparte, el vendedor cobra este % de su propia comisión.',
      'Ejemplo: 60 personas, neto $3.000.000. El socio (10%) cobra $300.000. El vendedor (3%) cobraría $90.000; con socio al 50% cobra $45.000. En total se pagan $345.000.',
      'No es el 50% de lo que gana el socio, ni sale de su comisión.'
    ]
  },
  vendRotacion: {
    titulo: 'Rotación de las cotizaciones del sitio',
    texto: [
      'Las cotizaciones que un cliente arma en la página de promociones se reparten por turno entre los vendedores que tienen marcada esta casilla.',
      'Le toca a quien sigue al que recibió la última, en orden de nombre. Quien desmarca la casilla, o cuya cuenta se desactiva, sale de la rotación.',
      'Sin nadie marcado, quedan a nombre de la cuenta de Configuración → Las del sitio van a.'
    ]
  },
  vendBono: {
    titulo: 'Bono en menús premium',
    texto: [
      'Puntos que se suman al % de la etapa, solo sobre las líneas de los productos marcados ★ Bono vendedor en Productos.',
      'Ejemplo: 2 puntos sobre $1.000.000 neto de Sommelier son $20.000 más.'
    ]
  },
  vendMontoEvento: {
    titulo: 'Monto por evento',
    texto: ['Un monto fijo por cada venta ganada, además del %. Cuenta cuando el cliente termina de pagar y pagos lo revisa.']
  },
  vendSueldoFijo: {
    titulo: 'Sueldo fijo',
    texto: ['Se suma una vez por mes, el último día del mes: un periodo que incluye ese día lo cuenta. Una semana que no lo incluye no suma fijo.', 'Con liquidación (quien vende con contrato), el sueldo va en su liquidación: aquí se deja en 0.']
  },
  vendBase: {
    titulo: 'Neto o total',
    texto: ['Sobre qué monto se calcula el %: el neto, sin IVA, que es el de partida, o el total con IVA.']
  },
  marcarGanada: {
    titulo: 'Marcar ganada',
    texto: [
      'Crea la reserva en el calendario y le toma el cupo al día. Si el día no estaba abierto, lo abre como privado.',
      'Se puede con el anticipo pagado (paso Envío) o con el contrato firmado subido (paso Contrato). Sin ninguno de los dos, avisa antes.',
      'Las otras alternativas pasan a "No elegida". La cotización se sigue pudiendo editar, y su reserva se actualiza sola.'
    ]
  },
  corregirGanada: {
    titulo: 'Corregir la ganada',
    texto: [
      'Para cuando se marcó ganada por error, o la ganada se cayó.',
      'Puedes volver a antes de ganar —la reserva sale del calendario y la cotización queda con su anticipo—, pasar a otra alternativa con sus pagos, o cancelar el evento si el cliente ya no viene.'
    ]
  },
  cancelarEvento: {
    titulo: 'Cancelar evento',
    texto: [
      'Deja la reserva cancelada y libera el cupo. Propone cuánto devolver según las condiciones de esta cotización, y el monto se puede cambiar.',
      'Si el día existía solo por este evento, vuelve a como estaba. No se deshace: si el cliente vuelve, es una cotización nueva.'
    ]
  },

  seguimiento: {
    titulo: 'Seguimiento y envío',
    texto: [
      'WhatsApp abre el mensaje con el link y tu nombre, listo para mandar: en el celular se abre la aplicación y en el computador WhatsApp Web, directo en el chat. ✉️ Copiar correo copia la dirección del cliente, para escribirle desde tu correo con el link (📋 Copiar link).',
      'Al volver al panel —también después de Ver el documento— te pregunta si la mandaste y la pasa a Enviada. Desde ahí corre la vigencia y aparece como posible en el calendario de reservas. Si queda lista sin confirmar, el panel te lo vuelve a preguntar al abrirla, la deja en 🔔 Pendientes y la marca con ✉ ¿La mandaste? en las listas.',
      'Después te recuerda preguntarle al cliente: en tu agenda (arriba, en 🔔 Pendientes, y en 📋 Lista → 🗓 Agenda).',
      'Si venció, "↻ Renovar la vigencia" le da los días de Configuración desde hoy, sin pasar del día antes del evento. La primera vez la renueva el vendedor; la segunda se pide con "✋ Pedir condiciones especiales…".'
    ]
  },
  agenda: {
    titulo: 'Tu agenda',
    texto: [
      '📞 Contactar: los clientes a quienes quedaste en hablarles (el día que elegiste al anotar) y los recordatorios de siempre: mandadas sin respuesta hace días, el evento cerca sin ganar y el contrato que no vuelve firmado.',
      '✉ Por mandar: arriba, las que prometiste mandar (por ese día) y las listas que no figuran como mandadas (✉ ¿La mandaste?). Abajo, plegadas en Sin plazo, las que no tienen ni promesa ni contacto. Se cumple al mandarla.',
      'Cada cotización sale en una sola sección: si prometiste mandarla o está lista sin confirmar, en Por mandar; si no, y toca contactarlo, en Contactar.',
      'En cada fila: "📝 Anotar" dice qué conversaron y cuándo volver a contactarlo; también "Está negociando", "✕ Se cayó…" o "✍ Redactarla". Lo atrasado va en rojo, y el día que elegiste para contactarlo, en ámbar hasta ese día y en rojo desde ese día.'
    ]
  },
  notas: {
    titulo: 'Las notas',
    texto: [
      'Qué conversaron con el cliente, por qué medio y cuándo volver a contactarlo. Se ordenan solas por día, la más nueva primero, y valen para todas las alternativas de la cotización.',
      'Las leen solo el vendedor de la cotización y la gerencia. Una nota no se borra: quien la escribió la corrige el mismo día.',
      'El día que elijas aparece en tu agenda. Si no eliges uno, una cotización mandada te la recuerda sola a los días de Configuración.',
      'La última nota sale arriba, en el botón 🗒 Notas, en todos los pasos de la cotización. En el paso Envío ves además cuántos contactos van anotados (Contactos · N) y cuándo toca el próximo. La última también sale en la Agenda y en la ficha del cliente.',
      'Lo que vino del CRM antiguo es la primera nota, firmada Del CRM antiguo.',
      'Al elegir el medio, Llamada llama al cliente, WhatsApp abre el chat con tu saludo y Correo copia su correo. Si no tiene ese dato en su ficha, te lo dice.'
    ]
  },
  redactarAntes: {
    titulo: 'Prometiste mandarla antes del',
    texto: [
      'El día para el que le dijiste al cliente que le llegaba la cotización. Va a tu agenda, en ✉ Por mandar, y en rojo si se pasa.',
      'Se cumple al mandarla. Sin plazo, queda al final de la lista.'
    ]
  },
  seguimientoDias: {
    titulo: 'Sin respuesta, a los días',
    texto: [
      'Cuántos días después de mandarla te pregunto "¿y?", si nada se movió. Anotar una conversación lo posterga otro tanto, salvo que elijas el día.',
      'En blanco vale Configuración; en 0 no pregunta.'
    ]
  },
  avisoEvento: {
    titulo: 'Días antes del evento',
    texto: [
      'Cuántos días antes del evento te pregunto si se ganó o se perdió, si todavía no está ganada.',
      'En blanco vale Configuración; en 0 no pregunta.'
    ]
  },

  // ---------- Productos ----------
  preciosReserva: {
    titulo: 'Precios de reserva',
    texto: [
      'Se usan para el monto sugerido al anotar una reserva a mano.',
      'No cambian el precio del sitio público ni el de Shopify: esos se cambian aparte.'
    ]
  },
  promoEnElSitio: {
    titulo: 'En el sitio',
    texto: [
      'A qué promoción de la página de promociones se conecta: ahí aparece su cotizador. Los textos y la foto '
      + 'de cada bloque están en la página; de acá salen los productos y los precios.',
      'Cada bloque tiene una sola promoción. Con *Ninguna* queda guardada sin salir.'
    ]
  },
  promoMostrar: {
    titulo: 'Mostrar en el sitio',
    texto: [
      'Marcada, la promoción sale en la página de promociones, con su pastilla y en las flechas, para todos.',
      'Sin marcar, no sale en la lista: solo la ve quien llega con su link (*🔗 Copiar link*), que la abre '
      + 'con su cotizador. Sirve para mandársela a una empresa sin ofrecérsela a todos. No es secreta: su '
      + 'texto sigue en la página.',
      'Un bloque sin promoción, o con la suya apagada, no sale ni con el link. Una promoción nueva nace sin '
      + 'marcar. Marcar o desmarcar tarda hasta 5 minutos en verse en el sitio.',
      'Vale en el sitio de verdad. En una versión de prueba se ven todas, con una marca en las que no salen.'
    ]
  },
  promoCotizador: {
    titulo: 'El cotizador',
    texto: [
      'Lo que va en este marco es lo que trae la promoción: los menús, la condición, los extras, lo de fuera del '
      + 'local y la anticipación. Con eso cotiza el sitio, y lo mismo aplica el vendedor con *🎁 Promoción…*.',
      'Con *Sí*, el bloque de la promoción en el sitio muestra el cotizador: el cliente elige cuántos son, el día '
      + 'y el menú, ve el total y manda su cotización. Con *No*, el bloque queda solo con el botón de WhatsApp.'
    ]
  },
  promoLink: {
    titulo: 'El link',
    texto: [
      'El link abre la página de promociones con esta ya elegida: es el que va en una publicación de Instagram o '
      + 'en un anuncio, y el que abre una que no se muestra en el sitio. *Copiar* da el del español (también '
      + 'está en la tarjeta cerrada, *🔗 Copiar link*); *EN* y *PT*, el de la página en inglés y en portugués. '
      + 'Para medir de qué campaña llega cada visita, se le pueden sumar parámetros UTM antes del #.'
    ]
  },
  promoMenu: {
    titulo: 'Los menús',
    texto: [
      'Adultos: con un menú, va fijo. Con varios, el cliente elige uno en el sitio, para todos los adultos.',
      'Niños: los menús de niños que lleva la promoción, uno o varios (Niños y Pequeños a la vez). En el sitio, cada uno tiene su contador. Los menús de niños van solo en esa fila.',
      'Los precios son los de cotización del catálogo.'
    ]
  },
  promoAnticipacion: {
    titulo: 'La anticipación',
    texto: [
      'Con cuántos días de anticipación como mínimo se cotiza esta promoción: el karting o el taller de queso no se organizan de un día para otro.',
      'En el sitio, el calendario no deja elegir un día antes. Un vendedor no la puede aplicar, ni mover el día, si el evento queda antes; la gerencia, el encargado de pagos y el administrador sí, con un aviso.',
      'Se mira al aplicarla: una promoción bien aplicada sigue valiendo aunque pasen los días. En blanco o 0, sin plazo.'
    ]
  },
  promoSuma: {
    titulo: 'Los extras',
    texto: [
      'Cada extra, una vez: No, Incluido (va siempre en la promoción) o Se suma (el cliente lo elige en el sitio).',
      'Incluido va para todo el grupo. Lo que se suma y va por persona, el cliente elige para cuántos: al marcarlo sale ¿Cuántos?, con el grupo entero, y lo baja (de 22, el karting para 15). Un monto fijo va una vez.',
      'Lo que cobra otra empresa, como el karting, va aparte del total.',
      'Lo que va en Se suma es lo que dice «Se puede sumar» en el bloque de la promoción en el sitio.'
    ]
  },
  promoShow: {
    titulo: 'El show en una promoción',
    texto: [
      'El show sigue la misma regla de Configuración que en una cotización: sin costo en un día abierto al público '
      + 'y desde el número de personas de Configuración; con menos gente en un día privado, su mínimo.'
    ]
  },
  promoCondicion: {
    titulo: 'La condición: personas y descuento, o precio',
    texto: [
      'Va por descuento o por precio: se elige arriba, al lado de + Otro tramo.',
      'Por descuento, el primer tramo dice desde cuántas personas se cotiza en el sitio y su descuento sobre el total.',
      '+ Otro tramo agrega un descuento mayor desde más gente: rige el tramo más alto que alcanza el grupo. '
      + 'Por ejemplo, 10% desde 22 y 15% desde 50: con 60 personas, el 15%.',
      'Es la condición especial: la pone quien arma la promoción.',
      'En el sitio, los tramos salen en el bloque de la promoción como «Descuento por grupo», y '
      + '«hasta −N% por grupo» bajo el precio.',
      'Por precio, cada tramo dice cuánto vale el menú por persona: ver el ? de Tramos.'
    ]
  },
  promoPrecios: {
    titulo: 'Los tramos por precio',
    texto: [
      'Cada tramo: desde cuántas personas, y cuánto vale el menú de adultos por persona de lunes a viernes y '
      + 'sábado o domingo. Rige el tramo más alto que alcanza el grupo: con 25 personas y tramos desde 10 y '
      + 'desde 21, el de 21.',
      'El precio se escribe como el del producto: si el producto es + IVA, sin el IVA.',
      'Sin día exacto, una cotización toma el precio de fin de semana; con el día, el que corresponde.',
      'Por precio no hay descuento: el precio del tramo ya es lo que vale. Lo que se incluye o se suma va '
      + 'con su propio precio, y el vendedor puede cambiar todo en la cotización.',
      'En el sitio, los tramos salen en el bloque como «Precio por grupo», y «desde $X» bajo el precio.'
    ]
  },
  promoArriendo: {
    titulo: 'El arriendo',
    texto: [
      '*Como siempre*: un día que no abrimos al público, con poca gente, lleva el arriendo mínimo de Configuración. '
      + 'Las otras dos lo perdonan: siempre, o solo de lunes a viernes.',
      'Un día que abrimos al público no lleva arriendo, y ahí el show va incluido.',
      'Si el cliente marca *Quiero el lugar exclusivo* en el cotizador del sitio, se suma el arriendo del recinto a su '
      + 'precio estándar, el del producto de tipo Arriendo de *Productos* (de lunes a viernes, el de Configuración → *Arriendo de lunes a viernes*, si está puesto), y sin el descuento de la promoción: ese '
      + 'lo conversa después el vendedor. Si la promoción perdona el arriendo ese día, va incluido. La cotización llega '
      + 'marcada exclusiva.'
    ]
  },
  descripcionProducto: {
    titulo: 'Qué incluye',
    texto: [
      'Lo que sale en la cotización y en el contrato, en «Qué incluye», para este producto. '
      + 'En blanco va el texto del sitio, que se ve de muestra en el campo. Al apretar adentro, el '
      + 'campo se llena con ese texto para que lo cambies desde ahí; si sales sin cambiarlo, vuelve a '
      + 'quedar en blanco y sigue al sitio.',
      'En un menú de adulto, lo que escribas reemplaza el menú de la casa (entrada, plato principal, '
      + 'acompañamientos y postre): sirve para un menú especial. Un renglón por parte, como '
      + '«Entrada: ceviche de reineta», se lee en dos columnas.',
      'Es la propuesta: se copia a cada cotización al agregar el producto. Cambiarlo acá no toca '
      + 'las cotizaciones que ya lo tienen; en una cotización se cambia con el 📝 de su línea.',
      'También sale en el «?» del producto en el cotizador de promociones del sitio, en la página en '
      + 'español: llega tal cual lo escribes, así que en inglés y portugués sigue el texto del sitio, '
      + 'ya traducido. Puede tardar hasta 5 minutos en verse.'
    ]
  },
  textoDeLinea: {
    titulo: 'Qué incluye, en esta cotización',
    texto: [
      'Es lo que dice la cotización y el contrato de este producto. Nació con el texto del producto '
      + '(o el del sitio, si el producto no trae uno) y lo que escribas acá vale solo para esta '
      + 'cotización: el producto y las otras cotizaciones no cambian. Se guarda solo.',
      'En un menú de adulto, si cambias «Qué incluye» ese menú deja de llevar el menú de la casa y '
      + 'muestra lo tuyo. Un renglón por parte, como «Entrada: ceviche de reineta», se lee en dos '
      + 'columnas. ↺ vuelve a lo que propone el producto.',
      'En una cotización ganada de un día cerrado, el cambio entra en la lista de lo que cambió.'
    ]
  },
  bebestiblesProducto: {
    titulo: 'Bebestibles',
    texto: [
      'Los bebestibles de este menú, en la cotización y el contrato. Reemplazan los del sitio; '
      + 'en blanco van los de siempre. Al apretar adentro, el campo se llena con los de siempre para '
      + 'cambiarlos desde ahí; sin cambios, vuelve a blanco. Se pueden cambiar solo los bebestibles y '
      + 'dejar el menú de la casa, o al revés.',
      'También salen en el «?» del cotizador de promociones, en la página en español.'
    ]
  },
  loCobra: {
    titulo: 'Lo cobra otra empresa',
    texto: [
      'Para un extra que no cobramos nosotros, como el karting: "Otra empresa…" la elige de la '
      + 'lista de *🤝 Otras empresas*; si no está, "+ Empresa nueva…" la crea ahí mismo, con un solo '
      + 'botón, y queda elegida. En una cotización va aparte del total, con “lo cobra …”: '
      + 'no entra en nuestra boleta o factura, el anticipo ni la comisión. Debajo se dice cuánto '
      + 'queda el día completo.',
      'Sus datos salen en la cotización y en una cláusula del contrato. "Nosotros": lo cobramos nosotros.'
    ]
  },
  otrasEmpresas: {
    titulo: 'Otras empresas',
    texto: [
      'Las que prestan y cobran directamente algo que se vende con el evento: el karting, el taller '
      + 'de queso, un transfer. Su plata no pasa por nosotros: no entra en el total, la boleta ni la '
      + 'comisión.',
      'Se eligen en un producto (*Lo cobra*). Su RUT, contacto, teléfono y correo salen bajo lo que '
      + 'cobran en la cotización, en una cláusula del contrato y en *💬 Escribirle* para coordinar.',
      'Se guardan con su botón. Cambiar el nombre lo cambia también en sus productos y cotizaciones; '
      + 'una apagada ya no se ofrece al elegir.'
    ]
  },
  cobro: {
    titulo: 'Cómo se cobra',
    texto: [
      'Por persona: el precio se multiplica por la cantidad, que se ajusta con − y + en cada cotización. Monto fijo: un solo precio, sin cantidad, como el arriendo o el show: va o no va.'
    ]
  },
  moneda: {
    titulo: 'Pesos o UF',
    texto: [
      'En UF, la cotización lo convierte a pesos con la UF del día en que se agrega, y esa UF queda fija en la cotización.'
    ]
  },
  ivaProducto: {
    titulo: 'IVA del precio',
    texto: [
      'Incluido: el precio que escribes ya trae el IVA. + IVA: el IVA se suma encima en la cotización.'
    ]
  },

  // ---------- Equipo ----------
  modalidad: {
    titulo: 'Por turno o contratado',
    texto: [
      'Por turno: se le paga la jornada de cada día que viene.',
      'Contratado: no cobra jornada. Su sueldo mensual se escribe en Sueldo mensual y entra en el Informe a fin de mes, junto con sus horas extra y ajustes del día; se paga por su liquidación.',
      'Esto es lo que gana de costumbre. Lo de un día —cuántas horas extra hizo, un atraso, un adelanto, un feriado— se anota en ese día, con su motivo.',
      'Al cambiarla, el panel pregunta desde cuándo rige: sus turnos desde ese día pasan a la modalidad nueva.'
    ]
  },
  showALaCarta: {
    titulo: 'El show, para quien come a la carta',
    texto: [
      'A quien come a la carta el show ecuestre se le cobra aparte. Marca la casilla, di cuántos lo ven (no más de los que comen a la carta) y a cuánto cada uno: parte con el Precio en el local del producto Show de Productos (si no tiene, se escribe) y se puede cambiar.',
      'Suma al monto de la reserva y la reserva muestra 🐎 Cobrar show, en la Recepción, en la página del día y en cómo ingresarla en Fudo.'
    ]
  },
  canje: {
    titulo: 'Canje',
    texto: [
      'Una reserva que no se cobra porque es un canje: queda pagada, sin monto, con la nota Canje y lo que escribas (con quién o por qué).',
      'Ocupa su cupo como cualquier reserva, y le llega a pagos para revisarla, como toda reserva que se anota pagada. Lo que consuma aparte sí se cobra.'
    ]
  },
  compradoShopify: {
    titulo: 'Lo comprado en Shopify',
    texto: [
      'Los menús, las personas y el pago vienen de la tienda: se ven, no se cambian acá.',
      'Lo que cambió se deja en ¿Quiénes vienen?: parte de lo comprado y dejas lo que viene de verdad. Los de más se suman a la mesa y se cobran aparte; el mismo grupo con otro menú sigue siendo el mismo grupo.',
      'Si vienen menos, lo comprado no cambia: queda una nota en la reserva, y con ella se decide si se devuelve algo.',
      'Nada de esto lo pisa la revisión diaria de Shopify.'
    ]
  },
  reservadoAMano: {
    titulo: 'Lo reservado',
    texto: [
      'Acá cambias el nombre, el teléfono, el día, la mesa, la nota y quiénes vienen.',
      'El pago y el monto se cambian en Reservas, con ✎ Editar en la página del día.'
    ]
  },
  numeroMesa: {
    titulo: 'La mesa',
    texto: [
      'En qué mesa se sentó. Con Fudo conectado, «🍽 Elegir mesa» abre las mesas del local y se marca la suya; sin Fudo, se escribe el número. El botón está en cada tarjeta de la Recepción y en la línea de cada reserva de la página del día, sin abrirla, y es lo primero al apretar Llegó.',
      'Un grupo grande puede tener varias mesas: se marcan todas (11 y 12), o se escriben separadas por coma. Una mesa que ya tiene otra reserva ese día sale con su nombre, y se puede elegir igual si la comparten.',
      'La anota quien recibe —la anfitriona o el encargado de turno—, de hoy en adelante y también antes de la hora de apertura: así se preparan las mesas antes de que llegue la gente.',
      'Con Fudo conectado, cuando la reserva llegó y el garzón ya abrió esa mesa en Fudo, la mesa queda allá a nombre de la reserva: el panel lo hace solo y avisa «👤 En Fudo: … a nombre de …».'
    ]
  },
  sueldoContrato: {
    titulo: 'El sueldo de un contratado',
    texto: [
      'Lo que gana al mes por contrato. Entra en el Informe el último día de cada mes en que está contratado: mirando el mes se ve; una semana suelta no lo suma.',
      'Se paga desde el Informe, como un sueldo, y va en su liquidación: no lleva boleta. El panel no calcula AFP, salud ni impuesto.',
      'También cuenta en Estadísticas, en su propia fila, Sueldos de contrato.'
    ]
  },
  desdeCuando: {
    titulo: '¿Desde cuándo?',
    texto: [
      'Cada turno guarda cómo se le pagaba ese día. Cambiar la ficha no cambia los turnos que ya están anotados.',
      'Elige desde qué día rige la modalidad nueva: sus turnos desde ese día cambian. Antes de cambiar, se ve cada día y cuánto.',
      'Un día que ya tiene un pago de sueldo no se toca: esa plata ya salió.',
      'Queda en la bitácora, también si algún día estaba cerrado.'
    ]
  },
  jornadaPreparacion: {
    titulo: 'La jornada de preparación',
    texto: [
      'Lo que gana en un día de preparación: un día con equipo, sin público y sin reservas (montaje, limpieza, preparar un evento).',
      'Al sumarlo a ese día se propone este monto; en un día público o con evento, la jornada de siempre. En blanco, también la de siempre.',
      'Si el día deja de ser de preparación —se abre o le llegan reservas—, al abrir su equipo los montos de preparación pasan solos a la jornada de siempre. Un monto escrito a mano no se toca.',
      'Lo de un día se puede cambiar en su turno.'
    ]
  },
  propinaFicha: {
    titulo: 'Entra en la propina',
    texto: [
      'La propina de un día se reparte en partes iguales entre quienes vinieron y tienen esta casilla marcada.',
      'Desmárcala solo para quien no participa del reparto.'
    ]
  },

  // ---------- El día ----------
  diaCerrado: {
    titulo: 'Un día cerrado',
    texto: [
      'Ya no se edita: lo cerró alguien que revisó quién vino y cuánto se paga.',
      'Si algo quedó mal, lo corrige el encargado de turno, el de operaciones o quien hace los pagos —lo que cambió queda en la bitácora, con su nombre—, o se compensa con un ajuste en la semana siguiente.'
    ]
  },
  fudoDelDia: {
    titulo: 'El día en Fudo',
    texto: [
      'Lo que Fudo vendió y cobró ese día, por medio de pago, y la propina. El panel solo lo lee: no cambia nada en Fudo.',
      'Abajo, lo que no calza con las reservas. En rojo, lo que no deja cerrar el día: una mesa que sigue abierta en '
      + 'Fudo, o una reserva que llegó y no tiene venta ni valor final (falta elegir su mesa, o el número no es el de Fudo). Con varias mesas, cada una tiene que tener la suya.',
      'Si la reserva ya tiene su valor final puesto, no frena aunque Fudo no muestre la venta de esa mesa: sale en ámbar, para revisarla.',
      'En ámbar, las mesas donde Fudo cobró menos que lo esperado por su reserva: se avisa para revisarlas y no frena. '
      + 'Que una mesa cobre más es normal, y no se marca.',
      'También en ámbar, las mesas con un descuento dado en Fudo que el panel no tiene igual: la reserva no lleva descuento, lleva otro, o la venta no es de una reserva. No frena.',
      'Y en ámbar, las ventas de una mesa con reserva que ninguna reserva tomó: la mesa tuvo varias ventas ese día. Si son de la reserva, se eligen en ella, en «La venta en Fudo». No frena.',
      'Sin reserva es lo vendido a quien llegó sin reservar. Fudo no avisa los cambios: ↻ Traer de Fudo vuelve a preguntar.'
    ]
  },
  propinaDia: {
    titulo: 'Propina del día',
    texto: [
      'Se escribe el total del día. El panel lo reparte en partes iguales entre quienes vinieron y participan.',
      'Con Fudo conectado va en dos partes. De Fudo: la suma de las propinas de todas las mesas del día; se pone sola '
      + 'cada vez que se abre esta ventana, mientras el día esté abierto. Aparte: lo que llegó por fuera de Fudo, como '
      + 'una transferencia días después, con una nota de qué es. El total es la suma de las dos.',
      'En un día ya cerrado nada cambia solo: si Fudo dice otro monto se avisa, y se toma corrigiendo el día.',
      'Cuando el monto es el final, aprieta 🔒 Cerrar la propina (también si fue $0): sin eso el día no se cierra. '
      + 'Si después cambia, dice que hay que cerrarla de nuevo; Reabrir la deja abierta otra vez.',
      'No suma al costo del equipo: es plata que pasa por el negocio, no que sale de él.',
      'Para cerrar el día, lo guardado de Fudo tiene que calzar con lo que Fudo dice en ese momento: si no, el cierre avisa y se toma acá.'
    ]
  },

  // ---------- Informe ----------
  boleta: {
    titulo: 'La boleta',
    texto: [
      'Por su sueldo o su servicio, por semana o por mes: lo arreglan entre ustedes. La propina nunca va, y un contratado no boletea.',
      'El bruto es lo que escribe en el SII; el SII retiene la tasa del año y queda el neto, que es lo que recibe. Un adelanto no baja la boleta.',
      'Marca "Boleta recibida" mirando el mismo periodo de la boleta: la de la semana en la semana, la del mes en el mes. Si falta, igual se puede pagar.'
    ]
  },
  retenciones: {
    titulo: 'Retención de boletas',
    texto: [
      'Lo que se paga a cada uno es el neto. La retención de sus boletas la paga la empresa aparte, en el F29: por eso el costo real es el bruto.',
      'Es la suma de las boletas del periodo, sin los contratados ni los socios comerciales, que facturan.'
    ]
  },
  ajusteInforme: {
    titulo: 'Descontar o sumar desde acá',
    texto: [
      'Es el mismo ajuste de Turnos: va en el turno del día que elijas, así que suma en el periodo de esa fecha, y lo ven su link y su boleta.',
      'Hoy sirve para un adelanto pedido un día sin turno: queda fuera de turno, suma en la semana de hoy y no cuenta como día trabajado. Se quita desde su línea.',
      'Si el día ya está cerrado, queda como corrección en la bitácora, a tu nombre.'
    ]
  },
  transferenciaMasiva: {
    titulo: 'Transferencia masiva',
    texto: [
      'La planilla trae a quien le falta pago y tiene su cuenta completa. "Todos pagados" marca exactamente a esa misma gente.',
      'Las columnas van con los nombres y en el orden del formulario del banco, con el RUT con puntos, y al final el monto y la glosa.',
      'Sueldos y propinas van por separado: son dos pagos.'
    ]
  },
  deshacerPago: {
    titulo: 'Deshacer o pago negativo',
    texto: [
      'Deshacer es para un pago anotado sin querer, que nunca ocurrió: borra la fila.',
      'Si se pagó de más o devolvieron plata, anota un pago en negativo: ahí sí hubo dos movimientos.'
    ]
  }
};
