/**
 * Pruebas de la lógica pura del panel. Sin dependencias y sin red:
 *
 *   node --experimental-strip-types src/lib/prueba.ts
 *
 * Cubre lo que puede romperse en silencio: el semáforo, qué reserva ocupa
 * lugar, el escape del CSV y el calce de los encabezados de la planilla.
 */
import { semaforo, ocupacionDe, ocupacionDeTodos, ocupaLugar, faltaCobrar,
         enPesos, CORTES, tienePrioridad } from './ocupacion.ts';
import { enRiesgo, sugerirSoltar, cupoAmpliado, marcaLiberada, mensajeCaida,
         diasConSobrecupo, avisoParaAdministracion } from './sobrecupo.ts';
import { pagoEnEspanol, pagoConGlosa, ESTADOS_QUE_LIBERAN, pagoPorCobros,
         ESTADOS_QUE_VIENEN, CLASE_PAGO, COMO_VIENE } from './pagos.ts';
import { aCSV } from './csv.ts';
import { proximosFinesDeSemana, diaSemana, sumarDias, enPalabras, fechaEnZona,
         diasAbiertosEntre, mesDe, mesEnPalabras, semanaDe, diasDelMes, sumarMeses,
         rangoEnPalabras, esFecha } from './fechas.ts';
import { paraElSitio } from './publico.ts';
import { aReserva, estadoDe, telefonoDe, emailDe, nombreDe, personasDe, menuDe,
         desglosarMenu, menusDe, menusConocidos, componerMenu, personasDeCuenta,
         camposDeShopify, camposQueCambian, marcaCambiado, camposCambiadosEn, puedeAnotarPedido,
         type PedidoShopify } from './shopify.ts';
import * as Caida from './caida.ts';
import * as T from './tareas.ts';
import * as CM from './comentarios.ts';
import * as FV from './fudoVentas.ts';
import * as DR from './descuentoReserva.ts';
import * as VC from './vistaCalendario.ts';
import { ESTADO_PAGO, esPrivada } from './columnas.ts';
import { leerConfigDe, aFilasConfig, aDiasSemana, deDiasSemana, aDescuentos, aFechas,
         POR_DEFECTO, CLAVES } from './config.ts';
import { prepararLineas, esDiaPublico, clienteDe, conCliente, otrasAlternativas, grupoSinGanar, seCayo, enCarrera, lineaDeProducto, yaEstaEnLaCotizacion, cambiarCantidad,
  invitadosSegunMenus, genteDeMenus, extrasDeMas,
         alternativasDe, letraDe, principalDe, sigueViva, vivasDelGrupo, faltaElegir, paraElLink,
         ESTADOS_A_MANO, productoDe, showDe, reglaShowDe, showQuedaBajoMinimo, showBajoMinimoDe,
         reglaArriendoDe, minimoDeArriendo, esPublicoParaArriendo, arriendoQuedaBajoMinimo, arriendoDe , alBorrarAlternativa, porQueNoSeBorra } from './cotizar.ts';
import { estadoNormal, cuentasDe, documentoDe, DOCUMENTO, numeroONulo , juntarLinks, linksDe } from './presupuestos.ts';
import { condicionesDe, estadoCobros, leerCobrosDe, filaCobro, ENCABEZADO_COBROS, limpiarCobro,
         montoCobro, cobrosDe, CONCEPTO_COBRO, avisosDeCobro, diasEntre, porRevisar,
         problemaConArchivo, MAX_CONTRATO, puedeGanar, nombreDelPago, faltaComprobante, cobrosDeReserva } from './cobros.ts';
import { porQueNoAnotaPago } from './pagosReserva.ts';
import { idDeDrive } from './config.ts';
import { ufDeBoostr, ufDeMindicador, aPesos, enUF } from './uf.ts';
import { puedeTocarPresupuesto, puedeVer, NO_SE_LEE_CON_GERENCIA } from './auth.ts';
import { comoIngresar, acordadoDe } from './fudo.ts';
import { personasEfectivas, menuEfectivo, descuentoVigente, necesitaAprobacion, erroresRectificacion,
         avisosRectificacion, esCambioGrande, resumenRectificacion, personasDelMenu, POR_APROBAR,
         partesRectificacion, esDescuentoDeReserva } from './rectificacion.ts';
import { pendientesDeAprobar, pendientesDeCupo, pendientesDeSobrecupo, juntarPendientes, pendientesDeExclusivo } from './aprobaciones.ts';
import { limiteSinAprobar, subeElCupo, marcaCupoPedido, cupoPedidoDe, cupoAlAprobar } from './cupo.ts';
import { leerClientesDe, filaCliente, limpiarCliente, faltaEnCliente, parecidos,
         nuevoIdCliente, buscarClientes, migrarAClientes, ENCABEZADO_CLIENTES,
         faltaParaFactura, empresaAparte, nombreConEmpresa, type Cliente } from './clientes.ts';
import { diaParaReservaManual, diaParaGanar, queLeHizo, deshacerDia, cupoParaGanar } from './dias.ts';
import { valorSeguro } from './celdas.ts';
import { tranquilidadDeCotizacion, devolucionSugerida, faltaDevolver, frasesCancelacion,
         CONCEPTO_DEVOLUCION } from './cancelacion.ts';
import { tranquilidadDe, partirHorario, normalizarHorario, moverHora } from './contrato.ts';
import { clausulasDe, comparecencia, faltaDelCliente, faltaDeEmpresa, horarioDe, fechaLarga,
         RAYA, LEY_20393, type DatosContrato } from './contrato.ts';
import {
  leerEventos, esNuestro, tieneDia, eventosPorFecha, periodosNuestros,
  haySobreventa, NUESTRO_LUGAR, yaEstaAnotado, anotadosDe,
  PREFIJO, TITULOS, idExterno, esNuestroId, fechaDelId, diaParaElCRM,
  leerPublicados, reconciliar, cuerpoDe, tandas, type DiaDelPanel
} from './crm.ts';
import {
  ENCABEZADO_PAGOS, leerPagosDe, filaPago, cuentaEnPeriodo, pagadoDe,
  estadoDePago, aTransferirDe, faltaDe, pagoDelCuerpo, nuevoIdPago,
  desglosePago, conceptoDe, CONCEPTO, pideBoleta, leerBoletasDe, filaBoleta,
  ENCABEZADO_BOLETAS, boletaDe, boletaEnPlanilla, textoDatosBancarios, montoParaPegar, glosaDe,
  ORDEN_TRANSFERENCIA, filaTransferencia, NOMBRE_COLUMNA_TRANSFERENCIA,
  pagosEnPeriodo, pagosQueNoCaben,
  type PagoEquipo
} from './remuneraciones.ts';
import { indices, faltantes, normalizar, COL_RESERVAS, TIPO_PAGO, esManual }
  from './columnas.ts';
import type { Reserva, FechaHabil, Ocupacion } from './tipos.ts';
import {
  ESTADO_PRESUPUESTO, ENCABEZADO_PRESUPUESTOS, ENCABEZADO_LINEAS,
  leerPresupuestosDe, filaPresupuesto, leerLineasDe, filaLinea,
  normalizarLineas, posiblesPorDia, cuentaComoPosible, estadoVisible, porToken,
  reservaDesdePresupuesto, diasParaVencer, seguimientoDe, estaVencido, porVencer, vencidoSinCerrar,
  totalDe, validoHastaDe, personasDe as personasDeLineas, desglosarIVA, IVA,
  type Presupuesto, type LineaPresupuesto
} from './presupuestos.ts';
import { credencialValida, iguales, rolDe, puede, credencialesDelEntorno,
         ROL, PERMISOS, ROLES_DE_CUENTA, esRolDeCuenta, LARGO_MINIMO_CLAVE,
         puedeTocarReserva,
         type Rol, type Accion } from './auth.ts';
import { resumenRol, NOMBRE_ROL, RESUMEN_ROL } from './roles.ts';
import { firmarSesion, leerSesion, secretoDeSesion, DURACION_SESION, DURACION_VER_COMO, resellarConAvisos, resellarConCalendario } from './sesion.ts';
import { hashDeClave, claveCalza, leerUsuariosDe, aFilasUsuarios,
         buscarUsuario, cuentaDeSesion, type Usuario } from './usuarios.ts';
import { ahoraEnChile, filaBitacora, leerBitacoraDe, recortar,
         ENCABEZADO_BITACORA } from './bitacora.ts';
import { cookieDe } from './sesion.ts';
import { filaReserva, buscarFilaPorId, leerReservasDe, idsRepetidos, reservaDeLaFila, filasDeMas }
  from './filas.ts';
import { firmaValida } from './firma.ts';
import { eventoDe, idDeEvento } from './calendario.ts';
import { canonizar, desconocidos, leerMenusDe, aFilasMenus, aMonto, precioDe,
         nuevoProducto, aPrecio, paraReservar, paraCotizar, precioParaCotizar, usados, quitadosUsados,
         limpiarProducto, TIPO_PRODUCTO, COBRO, MONEDA, COL_MENUS,
         POR_DEFECTO_MENUS, type Menu } from './menus.ts';
import { leerPuestosDe, aFilasPuestos, leerTrabajadoresDe, aFilasTrabajadores,
         leerTurnosDe, filaTurno, normalizarPlan, planDelDia, resumenEquipo,
         sugeridos, sinFicha, esSi, aEntero, COL_TURNOS,
         nuevoToken, trabajadorPorToken, turnosDe, pagoDe, costoDelDia, costoPlanificado,
         contratadosDelDia, esContratado, MODALIDAD, VINO,
         informeDelPeriodo, diasDeTrabajador, rangoDelPeriodo, mesesConTurnos, semanasConTurnos,
         semanaPorDefecto, periodosDelLink, esPeriodo,
         semanasEntre, etiquetaSemana, escaleraDeSemanas,
         repartirPropina, propinaDelDia, porNombre,
         totalAjustes, motivosDe, leerAjustes, escribirAjustes,
         partesDeMotivo, motivoDePartes, tipoDeAjuste, montoConSigno, ajusteDelCuerpo, diasParaAjustar,
         comoTurno, pagoDelTurno, leerAjustesSueltosDe, filaAjusteSuelto, ENCABEZADO_AJUSTES_SUELTOS,
         POR_DEFECTO_PUESTOS, esPreparacion, jornadaPropuesta, jornadaSegunElDia,
         type Puesto, type Trabajador, type Turno } from './equipo.ts';
import { leerColaboradoresDe, aFilasColaboradores, actividadesConocidas,
         leerExtrasDe, filaExtra, normalizarExtras, extrasDelDia,
         costoExtrasDelDia, costoDeExtra, informeDeExtras, diasDeColaborador, ajustesDe, conAjustes as ajustesJuntos,
         COL_COLABORADORES, COL_ACTIVIDADES, ENCABEZADO_ACTIVIDADES,
         type Colaborador, type Extra } from './extras.ts';
import { telefonoNormal, telefonoParaEnlace, celularChileno, enlaceWhatsApp,
         avisoTelefono, correoNormal, correoValido, avisoCorreo,
         FORMATO_TELEFONO } from './contacto.ts';
import { estaCerrado as diaCerrado, cierreDe, faltaParaCerrar, sePuedeCerrar, yaLlego, yaAbrio, semanaLiberada,
         diasPorCerrar, leerCierresDe, corregirDiaCerrado, type Cierre } from './cierres.ts';
import { climaDe, iconoDe, climaEnPalabras, urlPronostico, horaEnChile } from './clima.ts';
import { createHmac } from 'node:crypto';
import { estaCerrado, esExclusiva, ESTADO_DIA } from './columnas.ts';
import { ASISTENCIA } from './columnas.ts';
import { lineaDeSemana, listaDeDias, MAX_AVISOS } from './semana.ts';
import { faltantesDe, textoFaltantes, diasQueNoSuman } from './equipo.ts';
import { enCorto, diasEnCorto } from './fechas.ts';
import { tieneArriendo, esExclusivo, marcaExclusividad, exclusividadDe, plazoParaLiberar, mensajeLiberacion,
  marcaLiberacion, liberacionDe, motivoLiberada, liberadaPorExclusivo, montoADevolver, esDeShopify, notaReagendada } from './exclusivo.ts';
import { firmaDe, personasPorDia, diferencias, siguienteIntervalo, REVISAR_CADA,
         REVISAR_COMO_MAXIMO } from './cambios.ts';
import { bancoVacio, limpiarBanco, leerBanco, filaBanco, faltaParaTransferir,
         sePuedeTransferir, titularDe, rutLimpio, rutConPuntos, numeroDeCuenta, TIPOS_CUENTA, COL_BANCO,
         type Banco, rutValido, avisoRut } from './banco.ts';

let fallos = 0;
const ok = (c: boolean, m: string) => { if (!c) { fallos++; console.log('  FALLA: ' + m); } };

const r = (p: Partial<Reserva>): Reserva => ({
  id: 'x', fecha: '2026-11-14', nombre: '', email: '', telefono: '',
  menu: 'Tradiciones', personas: 1, monto: null, tipoPago: TIPO_PAGO.directo, asistencia: '',
  estadoPago: 'paid', creada: '', notaPago: '', eventoCRM: '', anotadaPor: '',
  fila: 2, ...p
});
const tu = (p: Partial<Turno>): Turno => ({
  fecha: '2026-11-14', trabajador: 'Ana Pérez', puesto: 'Garzón',
  asistencia: '', modalidad: MODALIDAD.porTurno,
  pagoJornada: 0, horasExtra: 0, valorHora: 0,
  ajustes: [], propina: 0, fila: 2, ...p
});
const dia = (p: Partial<FechaHabil>): FechaHabil => ({
  fecha: '2026-11-14', capacidad: 60, apertura: '13:00',
  estado: ESTADO_DIA.abierta, notas: '', fila: 2, ...p
});

/* ---------- semáforo ---------- */
ok(semaforo(0, 60) === 'verde', 'un día vacío es verde');
ok(semaforo(35, 60) === 'verde', '35 de 60 todavía es verde');
ok(semaforo(36, 60) === 'amarillo', `${CORTES.amarillo * 100}% entra en amarillo`);
ok(semaforo(51, 60) === 'rojo', `${CORTES.rojo * 100}% entra en rojo`);
ok(semaforo(60, 60) === 'rojo', 'lleno es rojo');
ok(semaforo(70, 60) === 'rojo', 'sobrevendido también');
ok(semaforo(5, 0) === 'rojo', 'capacidad cero es rojo, no una división por cero');

/* ---------- qué reserva ocupa lugar ---------- */
ok(ocupaLugar(r({ estadoPago: 'paid' })), 'una pagada ocupa lugar');
ok(ocupaLugar(r({ estadoPago: 'pending' })),
   'una PENDIENTE también: el cliente viene igual y paga al llegar');
ok(!ocupaLugar(r({ estadoPago: 'refunded' })), 'una reembolsada libera su lugar');
ok(!ocupaLugar(r({ estadoPago: 'voided' })), 'una anulada también');
ok(!ocupaLugar(r({ estadoPago: 'REFUNDED' })), 'y no importan las mayúsculas');

/* ---------- el desglose: pagadas vs por cobrar ---------- */
let o = ocupacionDe([
  r({ personas: 4, tipoPago: TIPO_PAGO.directo, estadoPago: 'paid' }),
  r({ personas: 2, tipoPago: TIPO_PAGO.local, estadoPago: 'pending' }),
  r({ personas: 9, tipoPago: TIPO_PAGO.directo, estadoPago: 'refunded' }),
  r({ personas: 3, fecha: '2026-11-15' })
], dia({}));
ok(o.tomadas === 6, 'suma solo las del día y solo las que ocupan lugar');
ok(o.pagadas === 4 && o.porPagar === 2, 'separa lo pagado de lo que hay que cobrar');

ok(o.quedan === 54, 'quedan = capacidad - tomadas');
ok(o.semaforo === 'verde', 'y el semáforo sale de ese total');

// Lo que se rompia antes: la variante comprada decia "paga en linea" y la
// plata todavia no estaba. Mirando la modalidad, esa persona salia contada
// como pagada y nadie le cobraba en la puerta.
const oSinPagar = ocupacionDe([
  r({ personas: 5, tipoPago: TIPO_PAGO.directo, estadoPago: 'pending' })
], dia({}));
ok(oSinPagar.pagadas === 0 && oSinPagar.porPagar === 5,
   'una comprada en linea y sin pagar cuenta como por cobrar, no como pagada');

// Y una anotada a mano, que no tiene modalidad ninguna, se reparte igual.
const oAMano = ocupacionDe([
  r({ id: 'MANUAL-1', personas: 2, tipoPago: '', estadoPago: 'paid' }),
  r({ id: 'MANUAL-2', personas: 3, tipoPago: '', estadoPago: 'pending' })
], dia({}));
ok(oAMano.pagadas === 2 && oAMano.porPagar === 3,
   'una reserva a mano, sin modalidad, igual se sabe si esta pagada');

// Las abonadas: siguen por cobrar (falta el resto), pero se cuentan aparte
// para que la tarjeta muestre que esa gente ya puso plata.
const oAbono = ocupacionDe([
  r({ personas: 36, estadoPago: 'paid' }),
  r({ personas: 80, estadoPago: 'partially_paid' }),
  r({ personas: 12, estadoPago: 'pending' }),
  r({ personas: 7, estadoPago: 'cancelled' })
], dia({}));
ok(oAbono.pagadas === 36 && oAbono.porPagar === 92 && oAbono.abonadas === 80,
   'una abonada sigue por cobrar y además se cuenta como abonada');
ok(oAbono.tomadas === oAbono.pagadas + oAbono.porPagar,
   'las abonadas no se suman dos veces a lo tomado');

/* ---------- el calendario con el filtro de origen (2026-11-24) ---------- */
{
  const O = await import('./ocupacion.ts');
  const todas = [
    r({ id: '1007', personas: 4, estadoPago: 'paid', monto: 176000 }),
    r({ id: '1008', personas: 2, estadoPago: 'pending', monto: 88000 }),
    r({ id: 'MANUAL-1', personas: 50, estadoPago: 'pending', monto: null }),
    r({ id: 'MANUAL-2', personas: 6, estadoPago: 'cancelled' })
  ];
  const real = { ...ocupacionDe(todas, dia({ capacidad: 50 })), presupuestos: 2, presupuestadas: 40 };
  const deShopify = O.soloDeEsas(real, todas.filter((x) => /^\d+$/.test(x.id)), false);
  ok(deShopify.tomadas === 6 && deShopify.pagadas === 4 && deShopify.porPagar === 2 && deShopify.porCobrar === 88000,
     'con el filtro, la gente, el pago y lo que falta cobrar salen solo de esas reservas');
  ok(deShopify.capacidad === 50 && deShopify.quedan === real.quedan && deShopify.sobrecupo === real.sobrecupo
     && deShopify.semaforo === real.semaforo && deShopify.quedanPagando === real.quedanPagando,
     'el cupo, lo que queda, el sobrecupo y el color siguen siendo los del día entero');
  ok(deShopify.presupuestos === 0 && deShopify.presupuestadas === 0
     && O.soloDeEsas(real, [], true).presupuestadas === 40,
     'lo cotizado sin ganar se ve solo con el filtro de cotización');
  const aMano = O.soloDeEsas(real, todas.filter((x) => x.id.startsWith('MANUAL')), false);
  ok(aMano.tomadas === 50 && aMano.sinMonto === 1, 'una cancelada no cuenta; una sin monto se cuenta aparte');
  const g = O.genteDelDia(todas, '2026-11-14');
  ok(g.tomadas === real.tomadas && g.porCobrar === real.porCobrar && g.sinMonto === real.sinMonto,
     'genteDelDia() cuenta lo mismo que ocupacionDe(): es la misma cuenta');
}

/* ---------- un día bloqueado ---------- */
o = ocupacionDe([], dia({ estado: 'Bloqueada', notas: 'Evento privado' }));
ok(o.bloqueada === true && o.semaforo === 'rojo',
   'un día bloqueado va en rojo aunque esté vacío');
ok(o.notas === 'Evento privado', 'y su nota llega a la vista');

/* ---------- fechas ---------- */
ok(diaSemana('2026-11-14') === 6, 'el 14 de noviembre de 2026 es sábado');
ok(sumarDias('2026-11-30', 1) === '2026-12-01', 'sumar días cruza el mes');
ok(sumarDias('2026-12-31', 1) === '2027-01-01', 'y el año');
const fds = proximosFinesDeSemana('2026-11-12', 4);  // jueves
ok(JSON.stringify(fds) === JSON.stringify(
   ['2026-11-14','2026-11-15','2026-11-21','2026-11-22']),
   'los próximos fines de semana salen en orden y sin días hábiles');
ok(proximosFinesDeSemana('2026-11-14', 1)[0] === '2026-11-14',
   'si hoy ya es sábado, hoy cuenta');
ok(enPalabras('2026-11-14') === 'sábado 14 de noviembre', 'el título del día se lee');

/* ---------- CSV ---------- */
const csv = aCSV(['Nombre', 'Notas'], [['Pérez; Juan', 'Dijo "sí"'], ['Ana', 'a\nb']]);
ok(csv.startsWith('﻿'), 'lleva BOM, si no Excel se come las tildes');
ok(csv.includes('"Pérez; Juan"'), 'entrecomilla lo que trae el separador');
ok(csv.includes('"Dijo ""sí"""'), 'y duplica las comillas de adentro');
ok(csv.includes('"a\nb"'), 'un salto de línea dentro de una celda no parte la fila');
ok(csv.split('\r\n').length === 4, 'tres líneas más el cierre');

/* ---------- el calce de encabezados ---------- */
ok(normalizar('Capacidad Máx') === 'capacidad max', 'la normalización saca tildes');
ok(normalizar('  ID   Orden ') === 'id orden', 'y espacios de sobra');

const bueno = ['ID Orden','Fecha Reserva','Nombre','Email','Teléfono','Menú',
               'Personas','Monto','Tipo Pago','Estado Pago Shopify','Creada',
               'Asistencia','Nota de pago','ID Evento CRM','Anotada por',
               'Llegaron','Aviso recepción','Abonado','Se cayó por cupo',
               'Personas reales','Menú real','Descuento','Rectificación','Aprobación','Evento exclusivo',
               'Pago anotado','Pago revisado','Descuento revisado','Agregados','Valor final','Mesa cerrada',
               'Cobrado en el local','Comprobante del cobro','Cobro cerrado','Se cayó','Cambiado en el panel','Mesa','Empresa','Show a la carta','Precios anotados','Ventas de Fudo','Unida con','Descuento de la tienda'];
ok(faltantes(bueno, COL_RESERVAS).length === 0, 'el encabezado del encargo calza entero');
ok(indices(bueno, COL_RESERVAS).tipoPago === 8, 'y cada campo sabe su columna');

// Lo que de verdad pasa si alguien escribe la planilla a mano.
const sinTildes = bueno.map((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, ''));
ok(faltantes(sinTildes, COL_RESERVAS).length === 0,
   'un encabezado SIN TILDES calza igual: "Menu" encuentra a "Menú"');

const malo = ['ID Orden','Fecha Reserva','Nombre','Personas'];
ok(faltantes(malo, COL_RESERVAS).join(', ').includes('Tipo Pago'),
   'y si falta una columna de verdad, se dice cuál en vez de fallar callado');

/* ---------- abierto o cerrado, que falla cerrando ---------- */
ok(!estaCerrado('Activa'), '"Activa" abre: es lo que dicen las 24 filas de la planilla');
ok(!estaCerrado('activa '), 'y no importan may\u00fasculas ni espacios de sobra');
ok(!estaCerrado('Abierta'), '"Abierta" tambi\u00e9n: es lo que el panel escrib\u00eda antes');
ok(!estaCerrado('H\u00e1bil'), 'ni las tildes');
ok(!estaCerrado(''), 'la celda en BLANCO abre: la fila existe porque alguien puso ese dia');

ok(estaCerrado('Cerrada'), '"Cerrada" cierra');
ok(estaCerrado('Bloqueada'), '"Bloqueada" tambi\u00e9n, que es lo que se escrib\u00eda antes');
ok(estaCerrado('Inactiva'), 'y "Inactiva"');

// Esta es la prueba que importa, y la que antes fallaba.
ok(estaCerrado('Cerado'), 'un ERROR DE TECLEO cierra el dia, no lo abre');
ok(estaCerrado('no viene nadie'), 'y cualquier cosa que no reconozcamos, igual');

// Los dos errores no cuestan lo mismo: un dia abierto leido como cerrado
// pierde reservas y se ve en el panel; uno cerrado leido como abierto deja
// entrar 60 personas a un dia que no abre, y se ve cuando llegan.
let cerrado = ocupacionDe([], dia({ estado: 'Cerrada' }));
ok(cerrado.bloqueada && cerrado.semaforo === 'rojo',
   'un dia cerrado sale rojo aunque no tenga ni una reserva');
cerrado = ocupacionDe([], dia({ estado: 'Qvzx' }));
ok(cerrado.bloqueada, 'y una palabra sin sentido NO deja el dia recibiendo reservas');

/* ---------- armar la fila que se escribe en la planilla ---------- */
// El encabezado a propósito EN OTRO ORDEN que COL_RESERVAS: la fila tiene que
// salir del encabezado real, no del orden en que están declaradas las llaves.
const encRaro = ['Creada','Personas','Nombre','Asistencia','ID Orden','Fecha Reserva',
                 'Email','Teléfono','Menú','Monto','Tipo Pago','Estado Pago Shopify'];

let f = filaReserva(encRaro, r({ id: '1007', nombre: 'Ana', personas: 4, monto: 176000 }));
ok(f[4] === '1007' && f[2] === 'Ana' && f[1] === 4,
   'cada valor cae en la columna que le toca según el encabezado');
ok(f.length === encRaro.length, 'y la fila mide lo mismo que el encabezado');

// Esto es lo que hace el botón de asistencia: manda SOLO ese campo.
const previa = ['2026-10-14','4','Ana','','1007','2026-11-14',
                'ana@x.cl','+56 9','Tradiciones','176000','Pago directo','paid'];
f = filaReserva(encRaro, { asistencia: ASISTENCIA.noVino }, previa);
ok(f[3] === 'No', 'marcar la asistencia escribe esa columna');
ok(f[2] === 'Ana' && f[6] === 'ana@x.cl' && f[9] === '176000' && f[11] === 'paid',
   'y NO borra el resto de la fila: una edición parcial solo toca lo que manda');

// Vaciar un campo a propósito tiene que seguir siendo posible.
f = filaReserva(encRaro, { asistencia: ASISTENCIA.sinMarcar }, previa);
ok(f[3] === '', 'volver a "sin marcar" sí vacía la celda');

// Una columna que la planilla no tiene no puede tumbar la escritura.
const encCorto = ['ID Orden','Fecha Reserva','Personas'];
f = filaReserva(encCorto, { asistencia: ASISTENCIA.vino, personas: 2 });
ok(f.length === 3 && f[2] === 2,
   'si la planilla no tiene la columna Asistencia, se escribe el resto igual');

/* ---------- lo que se le manda al SITIO, que es una frontera ---------- */
// Al otro lado de esto no hay contrasena: lo pide cualquiera en internet.
const ocu = ocupacionDeTodos(
  [ r({ fecha: '2026-11-14', personas: 50 }),
    r({ fecha: '2026-11-15', personas: 60 }) ],
  [ dia({ fecha: '2026-11-14' }),
    dia({ fecha: '2026-11-15' }),
    dia({ fecha: '2026-11-21' }),
    dia({ fecha: '2026-11-22', estado: 'Cerrada' }) ]
);
const pub = paraElSitio(ocu, 10);

ok(pub.length === 2, 'el dia LLENO y el CERRADO no se mandan: el sitio solo dibuja lo reservable');
ok(pub.every((f) => f.fecha !== '2026-11-15'), 'el lleno no va como "quedan 0", va ausente');
ok(pub.every((f) => f.fecha !== '2026-11-22'), 'y el cerrado tampoco aparece');

// LA prueba de esta frontera: cuatro campos y nada mas. El cuarto,
// quedanPagando, es del 2026-11-12 (quien paga tiene preferencia).
const llaves = Object.keys(pub[0]).sort().join(',');
ok(llaves === 'fecha,pocos,quedan,quedanPagando',
   `al sitio van exactamente fecha, quedan, pocos y quedanPagando — y fueron: ${llaves}`);
ok(!('capacidad' in pub[0]) && !('tomadas' in pub[0]) && !('online' in pub[0]) &&
   !('local' in pub[0]) && !('notas' in pub[0]) && !('semaforo' in pub[0]),
   'NO se filtra el tamano del local, cuanta gente reservo, cuanto pago ni las notas internas');

const lleno = pub.find((f) => f.fecha === '2026-11-14')!;
ok(lleno.quedan === 10 && lleno.pocos === true, 'con 10 de 60 libres, "pocos" se enciende');
// El descuento de ciertos dias (2026-12-21): solo en los dias marcados y solo
// con un codigo de Shopify; sin codigo, ningun dia lo lleva.
const conDcto = paraElSitio(ocu, 10, { codigo: 'DIAS15', pct: 15, dias: ['2026-11-21', '2026-11-15'] });
ok(conDcto.find((f) => f.fecha === '2026-11-21')!.descuento === 15, 'un dia marcado lleva su descuento');
ok(conDcto.find((f) => f.fecha === '2026-11-14')!.descuento === undefined, 'uno sin marcar, no');
ok(paraElSitio(ocu, 10, { codigo: '', pct: 15, dias: ['2026-11-21'] }).every((f) => f.descuento === undefined),
   'sin codigo de Shopify no hay descuento en ningun dia');
ok(paraElSitio(ocu, 10, { codigo: '', ahora: true, pct: 15, dias: ['2026-11-21'] })
     .find((f) => f.fecha === '2026-11-21')!.descuento === 15,
   'con solo los codigos de pagar ahora, el dia lleva descuento igual (2026-12-22)');
const vacio = pub.find((f) => f.fecha === '2026-11-21')!;
ok(vacio.quedan === 60 && vacio.pocos === false, 'y con el dia entero libre, no');
ok(paraElSitio(ocu, 0).every((f) => !f.pocos), 'el umbral manda: en cero, nunca hay "pocos"');
ok(paraElSitio(ocu)[0].pocos === true,
   'sin umbral explicito se usa el de config.ts, que son los 10 del backend viejo');

/* ---------- quien paga tiene preferencia (2026-11-12) ---------- */
{
  // 60 de cupo: 50 sin pagar y 5 pagadas. Para solo reservar quedan 5; para
  // pagar quedan 55, porque una reserva sin pagar no le quita el lugar a
  // quien paga.
  const d = ocupacionDe([
    r({ id: 'a', personas: 50, estadoPago: 'pending' }),
    r({ id: 'b', personas: 5 })
  ], dia({}));
  ok(d.quedan === 5 && d.quedanPagando === 55 && d.sobrecupo === 0,
     'sin pagar: quedan 5 para solo reservar y 55 para pagar');
  const s = paraElSitio([d], 10)[0];
  ok(s.quedan === 5 && s.quedanPagando === 55 && s.pocos === false,
     'el sitio recibe los dos numeros, y "pocos" mira lo que se puede comprar');

  // Una abonada tiene prioridad igual que una pagada.
  const ab = ocupacionDe([r({ personas: 40, estadoPago: 'partially_paid' })], dia({}));
  ok(ab.quedanPagando === 20, 'una abonada ya puso plata: le quita el lugar a quien paga');

  // Lleno de reservas sin pagar: para solo reservar no queda nada, pero se
  // sigue ofreciendo a quien paga.
  const llenoSinPagar = ocupacionDe([r({ personas: 60, estadoPago: 'pending' })], dia({}));
  const alSitio = paraElSitio([llenoSinPagar], 10);
  ok(alSitio.length === 1 && alSitio[0].quedan === 0 && alSitio[0].quedanPagando === 60,
     'un dia lleno de reservas sin pagar se sigue ofreciendo para pagar ahora');

  // Un pago entro encima: 60 sin pagar + 12 pagadas en 60 de cupo.
  const sobre = ocupacionDe([
    r({ id: 'p1', personas: 50, estadoPago: 'pending', creada: '2026-11-01T10:00' }),
    r({ id: 'p2', personas: 10, estadoPago: 'pending', creada: '2026-11-03T10:00' }),
    r({ id: 'ok', personas: 12, creada: '2026-11-05T10:00' })
  ], dia({}));
  ok(sobre.sobrecupo === 12 && sobre.quedan === 0 && sobre.quedanPagando === 48,
     'un pago sobre reservas sin pagar deja 12 de sobrecupo');
  ok(ocupacionDe([r({ personas: 10 })], dia({ capacidad: 0 })).sobrecupo === 0,
     'un dia sin cupo (fuera del calendario) no es sobrecupo: no hay cupo que pasar');
  ok(ocupacionDe([r({ personas: 90 })], dia({ estado: 'Cerrada' })).sobrecupo === 0,
     'un dia cerrado con gente se avisa aparte, no como sobrecupo');

  // Una que se cayo por cupo deja de ocupar lugar, aunque Shopify diga por pagar.
  const soltada = r({ personas: 50, estadoPago: 'pending', liberada: '2026-11-12 14:03 · Felipe · sin cupo' });
  ok(!ocupaLugar(soltada) && !faltaCobrar(soltada) && !tienePrioridad(soltada),
     'una reserva que se cayo por cupo no ocupa lugar ni hay que cobrarle');
  ok(!('liberada' in camposDeShopify(r({ liberada: 'x' }))),
     'la sincronizacion con Shopify no pisa "Se cayo por cupo"');
  ok(filaReserva(['ID Orden', 'Se cayó por cupo'], { liberada: 'x' })[1] === 'x',
     'y se escribe en su columna');
}

/* ---------- rectificar una reserva el día del servicio (2026-11-12) ---------- */
{
  const marca = '2026-11-14 14:03 · Carla · Llegaron menos · llegaron cuatro de seis';
  const base = r({ personas: 6, menu: '6 × Tradiciones', estadoPago: 'pending' });
  const rect = { ...base, personasReales: 4, menuReal: '3 × Tradiciones + 1 × Niños', descuento: 10, rectificacion: marca, aprobacion: '' };
  ok(personasEfectivas(base) === 6 && personasEfectivas(rect) === 4, 'lo rectificado manda en las personas');
  ok(menuEfectivo(rect) === '3 × Tradiciones + 1 × Niños' && menuEfectivo(base) === '6 × Tradiciones',
     'y en los menús; sin rectificar, lo reservado');
  ok(personasEfectivas({ ...base, personasReales: 4 }) === 6,
     'personas reales sin marca de rectificación no cuentan: sin motivo no hay rectificación');
  ok(ocupacionDe([rect], dia({})).tomadas === 4, 'lo rectificado cambia los números del día');
  ok(menusDe([rect]).some((m) => m.menu === 'Niños' && m.cantidad === 1), 'y lo que hay que preparar');

  ok(descuentoVigente(rect) === 10, 'un descuento estándar vale al tiro');
  ok(descuentoVigente({ ...rect, descuento: 25, aprobacion: POR_APROBAR }) === 0,
     'uno por aprobar no cuenta todavía');
  ok(descuentoVigente({ ...rect, descuento: 25, aprobacion: 'Rechazado · Felipe · hoy' }) === 0, 'ni uno rechazado');
  ok(descuentoVigente({ ...rect, descuento: 25, aprobacion: 'Aprobado · Felipe · hoy' }) === 25, 'uno aprobado sí');
  ok(!necesitaAprobacion(10, [5, 10, 15]) && necesitaAprobacion(7, [5, 10, 15]) && necesitaAprobacion(25, [5, 10, 15]),
     'solo los estándar no piden aprobación, aunque sean más chicos');

  ok(personasDelMenu('3 × Tradiciones + 1 × Niños') === 4, 'cuenta las personas de un menú');
  const bien = { personas: 4, menu: '3 × Tradiciones + 1 × Niños', descuento: 10, motivo: 'Llegaron menos', comentario: 'llegaron cuatro de seis' };
  ok(erroresRectificacion(bien).length === 0, 'una rectificación completa se puede guardar');
  ok(erroresRectificacion({ ...bien, comentario: 'menos' }).length === 1, 'sin un comentario de verdad, no');
  ok(erroresRectificacion({ ...bien, motivo: '' }).length === 1, 'sin motivo, no');
  ok(erroresRectificacion({ ...bien, personas: 5 }).some((e) => e.includes('suman 4')),
     'si los menús no calzan con las personas, no');

  const av = avisosRectificacion(base, { personas: 4, descuento: 0 },
    { pagada: true, deCotizacion: false, estandar: [5, 10, 15], puedeAprobar: false });
  ok(av.some((a) => a.texto.includes('no se devuelve')), 'pagada y llegaron menos: avisa que no se devuelve desde acá');
  ok(avisosRectificacion(base, { personas: 6, descuento: 25 },
    { pagada: false, deCotizacion: false, estandar: [5, 10, 15], puedeAprobar: false })
    .some((a) => a.texto.includes('queda por aprobar')), 'un descuento no estándar avisa que queda por aprobar');
  ok(esCambioGrande(base, { personas: 12, descuento: 0 }, [5, 10, 15]) && esCambioGrande(base, { personas: 6, descuento: 20 }, [5, 10, 15])
     && !esCambioGrande(base, { personas: 4, descuento: 10 }, [5, 10, 15]), 'cambio grande: más de 5 personas o más del tope');
  ok(resumenRectificacion(rect) === '6 → 4 pers. · menú cambiado · −10%', 'la línea corta de una rectificada');

  // La bandeja de aprobaciones (2026-11-12).
  const partes = partesRectificacion('2026-11-14 14:03 · Fran · Cortesía · cliente habitual · cumpleaños');
  ok(partes.quien === 'Fran' && partes.motivo === 'Cortesía' && partes.comentario === 'cliente habitual · cumpleaños',
     'la marca se parte en cuándo, quién, motivo y comentario, aunque el comentario traiga su propio punto');
  const pide = (fila: number, fecha: string, extra = {}) =>
    ({ ...rect, fila, fecha, descuento: 25, aprobacion: POR_APROBAR,
       rectificacion: '2026-11-14 14:03 · Fran · Cortesía · cliente habitual', ...extra });
  const bandeja = pendientesDeAprobar([
    pide(5, '2026-11-15'), pide(6, '2026-11-14'),
    pide(7, '2026-11-14', { aprobacion: 'Aprobado · Felipe · hoy' }),
    pide(8, '2026-11-14', { estadoPago: 'cancelled' }),
    { ...rect, fila: 9 }
  ] as never);
  ok(bandeja.length === 2 && bandeja[0].fila === 6 && bandeja[1].fila === 5,
     'la bandeja trae solo lo por aprobar de reservas vivas, el día más antiguo primero');
  ok(bandeja[0].pide === 'Fran' && bandeja[0].porcentaje === 25 && bandeja[0].personas === 4,
     'y dice quién lo pidió, cuánto y para cuánta gente');

  // Subir el cupo es del gerente o más arriba (2026-11-12).
  ok(!puede('encargado' as never, 'cupo') && puede('gerente' as never, 'cupo') && puede('pagos' as never, 'cupo')
     && puede('admin' as never, 'cupo') && puede('encargado' as never, 'operarDia'),
     'subir el cupo: gerente, pagos y admin; el encargado lo pide');
  ok(limiteSinAprobar(120, 60) === 120 && limiteSinAprobar(0, 60) === 60 && limiteSinAprobar(undefined, 60) === 60,
     'sin aprobar se llega al cupo de hoy, o al de siempre si el día no tiene');
  ok(!subeElCupo(120, 120, 60) && !subeElCupo(120, 80, 60) && subeElCupo(120, 121, 60) && subeElCupo(undefined, 61, 60),
     'bajar o dejar igual no pide nada; subir sí');
  const marcaCupo = marcaCupoPedido(140, 'Carla', '2026-11-12 10:05', ' viene  un grupo · de Andes ');
  const leido = cupoPedidoDe(marcaCupo);
  ok(!!leido && leido.cupo === 140 && leido.quien === 'Carla' && leido.cuando === '2026-11-12 10:05'
     && leido.motivo === 'viene un grupo · de Andes', 'el pedido de cupo se guarda y se lee igual');
  ok(cupoPedidoDe('') === null && cupoPedidoDe('cien · Carla') === null, 'una celda vacía o rara no es un pedido');
  ok(cupoAlAprobar(140, 120, 900) === 140 && cupoAlAprobar(1000, 120, 900) === 900 && cupoAlAprobar(100, 120, 900) === 120,
     'al aprobar: lo pedido, sin pasar del recinto ni bajar lo que hay');
  const dia2 = (fecha: string, capacidad: number, cupoPedido = '') =>
    ({ fecha, capacidad, apertura: '13:00', estado: 'Abierta', notas: '', fila: 2, cupoPedido });
  const pedidos = pendientesDeCupo([dia2('2026-11-21', 120, marcaCupo), dia2('2026-11-22', 120), dia2('2026-11-28', 150, marcaCupo)],
    '2026-11-12', { '2026-11-21': 60 });
  ok(pedidos.length === 1 && pedidos[0].cupoPedido === 140 && pedidos[0].tomadas === 60 && pedidos[0].pide === 'Carla',
     'la bandeja trae los pedidos de cupo; uno que ya se cumplió no');
  const sobre = pendientesDeSobrecupo([{ fecha: '2026-11-14', capacidad: 120, tomadas: 132, sobrecupo: 12 },
    { fecha: '2026-11-21', capacidad: 120, tomadas: 130, sobrecupo: 10 }, { fecha: '2026-11-15', capacidad: 120, tomadas: 90, sobrecupo: 0 }],
    900, '2026-11-12', new Set(['2026-11-21']));
  ok(sobre.length === 1 && sobre[0].ampliarA === 132 && sobre[0].alcanza,
     'y los días sobre su cupo, salvo los que ya tienen un pedido de cupo');
  ok(pendientesDeSobrecupo([{ fecha: '2026-11-14', capacidad: 120, tomadas: 1000, sobrecupo: 880 }], 900, '2026-11-12')[0].alcanza === false,
     'si ni con el recinto completo caben, lo dice');
  ok(juntarPendientes(sobre, pedidos, bandeja).map((p) => p.fecha).join() === '2026-11-14,2026-11-14,2026-11-15,2026-11-21',
     'todo junto, el día más antiguo primero');

  // La caja de Fudo usa lo rectificado.
  const carta = [{ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 },
                 { nombre: 'Niños', precioEnLinea: 19000, precioEnLocal: 24000 }] as never;
  const ing = comoIngresar({ ...rect, id: 'MANUAL-1', tipoPago: '' }, carta);
  ok(!!ing && ing.lineas.includes('Total a cobrar: $153.900'),
     'Fudo: 3 Tradiciones y 1 Niños al precio del local, menos el 10% (171.000 → 153.900)');
  const pend = comoIngresar({ ...rect, id: 'MANUAL-1', tipoPago: '', descuento: 25, aprobacion: POR_APROBAR }, carta);
  ok(!!pend && pend.lineas.includes('Total a cobrar: $171.000') && pend.lineas.some((l) => l.includes('por aprobar')),
     'Fudo: un descuento por aprobar no se descuenta y lo dice');
  const pagada = comoIngresar({ ...rect, id: 'MANUAL-1', tipoPago: '', estadoPago: 'paid', personasReales: 8,
                                menuReal: '8 × Tradiciones', descuento: null }, carta);
  ok(!!pagada && pagada.lineas.some((l) => l.includes('Llegaron 2 más')), 'Fudo: pagada y llegaron más, los cobra aparte');
  const cot = comoIngresar({ ...rect, id: 'MANUAL-2', tipoPago: '', monto: 600000, menuReal: '4 × Tradiciones', descuento: null }, carta, true);
  ok(!!cot && cot.lineas.includes('Total a cobrar: $400.000'), 'Fudo: de una cotización, lo acordado por persona × las que llegaron');
}

/* ---------- lo acordado en la cotización, en la caja de Fudo (2026-11-20) ---------- */
{
  const catalogo = [
    { nombre: 'Lo Pirque', precioEnLinea: 0, precioEnLocal: 0, precioCotizacion: 50000, iva: '+ IVA', cobro: 'Por persona', moneda: 'Pesos' },
    { nombre: 'Arriendo del recinto', precioEnLinea: 0, precioEnLocal: 0, precioCotizacion: 2500000, iva: '+ IVA', cobro: 'Monto fijo', moneda: 'Pesos' },
    { nombre: 'Show ecuestre', precioEnLinea: 0, precioEnLocal: 0, precioCotizacion: 300000, iva: '+ IVA', cobro: 'Monto fijo', moneda: 'Pesos' },
    { nombre: 'Once campesina', precioEnLinea: 0, precioEnLocal: 0, precioCotizacion: 8000, iva: '+ IVA', cobro: 'Por persona', moneda: 'Pesos' }
  ] as never;
  const linea = (presupuesto: string, concepto: string, cantidad: number, precio: number, descuento = 0) =>
    ({ presupuesto, concepto, cantidad, precio, personas: 0, descuento, ivaIncluido: false, sigue: false, precioUF: 0, fila: 2 });
  const lineas = [
    linea('PRE-1763000001002', 'Lo Pirque', 40, 50000, 10),
    linea('PRE-1763000001002', 'Arriendo del recinto', 1, 2000000),
    linea('PRE-1763000001002', 'Show ecuestre', 1, 0),
    linea('PRE-1763000001002', 'Once campesina', 40, 8000),
    linea('PRE-OTRA', 'Arriendo del recinto', 1, 1)
  ];
  const a = acordadoDe({ id: 'PRE-1763000001002', descuento: 5 }, lineas, catalogo);
  const [lp, ar, sh, on, dt] = a.lineas;
  ok(a.folio === '001002' && a.lineas.length === 5, 'acordado: solo las líneas de su cotización, más el descuento total');
  ok(lp.que === '40 × Lo Pirque' && lp.enFudo === '$53.550 c/u · $2.142.000'
     && lp.detalle === 'acordado $50.000 + IVA · −10%' && lp.distinto,
     'acordado: en Fudo va con IVA y con el descuento (50.000 − 10% + IVA = 53.550); se marca');
  ok(ar.que === 'Arriendo del recinto' && ar.enFudo === '$2.380.000'
     && ar.detalle === 'acordado $2.000.000 + IVA · lista $2.500.000 + IVA' && ar.distinto,
     'acordado: el arriendo sin cantidad, en Fudo con IVA, y el de lista al lado');
  ok(sh.enFudo === '$0 · incluido, sin costo' && !sh.distinto, 'acordado: el show a cero va incluido');
  ok(on.enFudo === '$9.520 c/u · $380.800' && on.detalle === 'acordado $8.000 + IVA' && !on.distinto,
     'acordado: a precio de lista no se marca, pero igual dice el valor con IVA');
  ok(dt.que === 'Descuento sobre el total' && dt.enFudo === '−5% a la cuenta', 'acordado: el descuento sobre el total, al final');
  ok(a.total === 4657660, 'acordado: el total es el de la cotización, con descuentos e IVA (4.120.000 neto → 4.657.660)');
  const incluido = acordadoDe({ id: 'X', descuento: 0 },
    [{ ...linea('X', 'Lo Pirque', 2, 59500), ivaIncluido: true }], catalogo).lineas[0];
  ok(incluido.enFudo === '$59.500 c/u · $119.000' && incluido.detalle.startsWith('acordado $59.500 IVA incluido'),
     'acordado: una línea con IVA incluido va tal cual a Fudo, y lo dice');

  const base = { id: 'MANUAL-9', menu: '40 × Lo Pirque', tipoPago: '' as const, monto: 4657660, personas: 40 };
  const porPagar = comoIngresar({ ...base, estadoPago: 'pending' }, catalogo, true, a);
  ok(!!porPagar?.acordado && !porPagar.lineas.some((l) => l.startsWith('Total a cobrar'))
     && !porPagar.lineas.includes('40 × Lo Pirque'), 'Fudo: con lo acordado, la cotización reemplaza a la lista de menús y su total no se repite');
  const pagadaCot = comoIngresar({ ...base, estadoPago: 'paid' }, catalogo, true, a);
  ok(!!pagadaCot?.acordado && pagadaCot.lineas.includes('No se le cobra lo de la cotización: lo que consuma aparte, sí.'),
     'Fudo: pagada, dice que lo de la cotización no se cobra');
  const anfitriona = comoIngresar({ ...base, estadoPago: 'pending' }, catalogo, true);
  ok(!!anfitriona && !anfitriona.acordado && anfitriona.lineas.includes('40 × Lo Pirque'),
     'Fudo: sin lo acordado (la anfitriona) la caja queda como siempre');
  const noCot = comoIngresar({ ...base, estadoPago: 'pending' }, catalogo, false, a);
  ok(!!noCot && !noCot.acordado, 'Fudo: una reserva que no es de cotización no lleva lo acordado');
}

/* ---------- qué puestos faltan, con nombre (2026-11-12) ---------- */
{
  const f = faltantesDe([{ puesto: 'Garzón', faltan: 2 }, { puesto: 'Barman', faltan: 0 }, { puesto: 'Runner', faltan: 1 }]);
  ok(f.length === 2 && textoFaltantes(f) === '2 × Garzón, Runner',
     'lo que falta se dice con los puestos: varios con número, uno sin número');
  ok(textoFaltantes([]) === '', 'sin faltantes no hay texto');
}

/* ---------- la pantalla al día (2026-11-12): firma, diferencias e intervalo ---------- */
{
  const base = [r({ id: 'a', fila: 2, personas: 4 }), r({ id: 'b', fila: 3, personas: 6 })];
  const dias = [dia({ fila: 2 })];
  const f0 = firmaDe(base, dias);
  ok(f0 === firmaDe(base.map((x) => ({ ...x })), dias.map((x) => ({ ...x }))),
     'la misma planilla da la misma firma');
  ok(firmaDe([r({ id: 'a', fila: 5, personas: 4 }), r({ id: 'b', fila: 6, personas: 6 })], [dia({ fila: 9 })]) === f0,
     'correr las filas no cambia la firma: es dónde está escrita, no qué dice');
  ok(firmaDe([...base, r({ id: 'c', fila: 4, personas: 12 })], dias) !== f0,
     'una reserva nueva (una compra de Shopify) cambia la firma');
  ok(firmaDe([base[0], { ...base[1], estadoPago: 'pending' }], dias) !== f0,
     'un cambio en el pago también cambia la firma');
  ok(firmaDe(base, [dia({ fila: 2, capacidad: 999 })]) !== f0,
     'ampliar el cupo de un día cambia la firma');

  const antes = personasPorDia(base);
  const despues = personasPorDia([...base, r({ id: 'c', personas: 12 }),
    r({ id: 'x', personas: 50, estadoPago: 'cancelled' })]);
  const fecha = base[0].fecha;
  ok(antes[fecha] === 10 && despues[fecha] === 22,
     'personas por día cuenta solo lo que ocupa lugar');
  const d = diferencias(antes, despues);
  ok(d[fecha] === 12 && Object.keys(d).length === 1, 'la diferencia dice +12 en ese día');
  ok(diferencias({ '2026-11-14': 10 }, {})['2026-11-14'] === -10,
     'un día que se vació aparece con su resta');
  ok(Object.keys(diferencias(antes, antes)).length === 0, 'sin cambios de gente no hay nada que marcar');

  ok(siguienteIntervalo(REVISAR_CADA, false) === REVISAR_CADA * 2
     && siguienteIntervalo(REVISAR_COMO_MAXIMO, false) === REVISAR_COMO_MAXIMO,
     'si Google pide calma se espera el doble, con techo');
  ok(siguienteIntervalo(REVISAR_COMO_MAXIMO, true) === REVISAR_CADA,
     'y al salir bien vuelve a los dos minutos');
}

/* ---------- el sobrecupo: quien esta en riesgo y que hacer ---------- */
{
  const rs = [
    r({ id: 'vieja', personas: 50, estadoPago: 'pending', creada: '2026-11-01T10:00', anotadaPor: 'Vero' }),
    r({ id: 'nueva', personas: 10, estadoPago: 'pending', creada: '2026-11-03T10:00' }),
    r({ id: 'abono', personas: 20, estadoPago: 'partially_paid', creada: '2026-11-04T10:00' }),
    r({ id: 'paga', personas: 12, creada: '2026-11-05T10:00' })
  ];
  const riesgo = enRiesgo(rs, '2026-11-14');
  ok(riesgo.map((x) => x.id).join(',') === 'nueva,vieja',
     'en riesgo van solo las sin pagar, la mas nueva primero; la abonada y la pagada no');
  ok([...sugerirSoltar(riesgo, 8)].join(',') === 'nueva',
     'para 8 de exceso basta soltar la mas nueva (10)');
  ok([...sugerirSoltar(riesgo, 12)].join(',') === 'nueva,vieja',
     'para 12 hay que soltar las dos');
  ok(sugerirSoltar(riesgo, 0).size === 0, 'sin exceso no se sugiere nada');
  ok(cupoAmpliado(92, 900).cupo === 92 && cupoAmpliado(92, 900).alcanza,
     'ampliar sube el cupo justo a lo tomado');
  ok(cupoAmpliado(950, 900).cupo === 900 && !cupoAmpliado(950, 900).alcanza,
     'nunca por encima de la capacidad maxima, y dice que no alcanza');
  ok(marcaLiberada('2026-11-12 14:03', 'Felipe', '  sin   cupo ') === '2026-11-12 14:03 · Felipe · sin cupo',
     'la marca dice cuando, quien y por que');
  ok(mensajeCaida('Ana Soto', 'sábado 14 de noviembre').startsWith('Hola Ana, ')
     && mensajeCaida('', 'sábado 14 de noviembre').startsWith('Hola, '),
     'el mensaje saluda por el nombre de pila, o sin nombre');
  const dias = [{ fecha: '2026-11-14', sobrecupo: 12, capacidad: 80, tomadas: 92 },
                { fecha: '2026-11-15', sobrecupo: 0, capacidad: 80, tomadas: 10 }];
  ok(diasConSobrecupo(dias, rs, '2026-11-12').length === 1, 'solo los dias que se pasaron del cupo');
  ok(diasConSobrecupo(dias, rs, '2026-11-12', ROL.vendedor, 'Vero').length === 1,
     'el vendedor ve el dia cuando una reserva en riesgo es suya');
  ok(diasConSobrecupo(dias, rs, '2026-11-12', ROL.vendedor, 'Hugo').length === 0,
     'y no lo ve si ninguna es suya');
  ok(diasConSobrecupo(dias, rs, '2026-11-12', ROL.encargado, 'Carla').length === 1, 'el encargado los ve todos');
  ok(avisoParaAdministracion('sábado 14 de noviembre', 162, 150, [{ nombre: 'Empresa Grande', personas: 80 }])
       === 'Hola, hay sobrecupo el sábado 14 de noviembre: 162 personas para 150 lugares (12 de más). '
         + 'Mis reservas sin pagar ese día: Empresa Grande (80). ¿Ampliamos el cupo o suelto alguna?',
     'el aviso del vendedor dice el día, el exceso y cuáles son suyas');
  ok(!avisoParaAdministracion('sábado 14', 162, 150, []).includes('Mis reservas'),
     'sin reservas suyas, no las nombra');
}

/* ---------- "hoy" es hoy en Chile, no donde corra el codigo ---------- */
// 02:00 UTC del 21 son las 23:00 del 20 en Santiago. Con la zona del
// servidor el panel perdia el dia de hoy desde las 21:00, justo la tarde
// de un sabado.
const nocheEnChile = new Date('2026-10-21T02:00:00Z');
ok(fechaEnZona(nocheEnChile, 'America/Santiago') === '2026-10-20',
   'a las 23:00 en Pirque sigue siendo el dia 20');
ok(fechaEnZona(nocheEnChile, 'UTC') === '2026-10-21',
   'y en UTC ya es el 21: por eso no se puede usar la zona del servidor');
ok(/^\d{4}-\d{2}-\d{2}$/.test(fechaEnZona(new Date())),
   'y el formato sigue siendo AAAA-MM-DD');

/* ---------- traducir un pedido de Shopify a una fila ---------- */
const linea = (t: string, cant: number, variante = 'Pago directo', fecha = '2026-11-14') => ({
  title: t, variant_title: variante, quantity: cant,
  properties: [{ name: '_booking_date', value: fecha },
               { name: '_cowlendar_date', value: fecha }]
});
const pedido = (p: Partial<PedidoShopify> = {}): PedidoShopify => ({
  id: 1007, name: '#1007', email: 'ana@x.cl', total_price: '107000',
  created_at: '2026-10-20T15:04:00-03:00', financial_status: 'paid',
  line_items: [linea('Tradiciones', 2), linea('Niños', 1)], ...p
});

let res = aReserva(pedido())!;

/* ---------- el descuento con que llega (2026-12-26, `descuentoTienda.ts`) ---------- */
{
  const DT = await import('./descuentoTienda.ts');
  const l = (t: string, n: number, precio: number, rebaja: number, v = 'Pago directo') => ({ ...linea(t, n, v), price: String(precio),
    discount_allocations: rebaja ? [{ amount: String(rebaja), discount_application_index: 0 }] : [] });
  const fijo = { discount_applications: [{ value_type: 'fixed_amount', value: '2350.0' }] };
  const pct = { discount_applications: [{ value_type: 'percentage', value: '15.0' }] };
  const carta = [{ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000, activo: true },
    { nombre: 'A Brasas Abiertas', precioEnLinea: 70000, precioEnLocal: 75000, activo: true }] as Menu[];
  const ahora = aReserva(pedido({ ...fijo, line_items: [l('Tradiciones', 2, 44000, 4700), l('Niños', 1, 19000, 0)] }), carta)!;
  ok(DT.descuentoDePedido(pedido({ ...fijo, line_items: [l('Tradiciones', 2, 44000, 4700)] })) === '', 'sin precio de lista no inventa un %');
  ok(ahora.descuentoTienda === 'Tradiciones=15', `pagar ahora: el monto fijo es 15% sobre la lista (${ahora.descuentoTienda})`);
  ok(DT.descuentoDePedido(pedido({ ...fijo, line_items: [l('A Brasas abiertas', 2, 70000, 12500)] }), carta).endsWith('=15'), 'A Brasas pagando ahora, también 15');
  const solo = DT.descuentoDePedido(pedido({ ...pct, line_items: [l('Tradiciones', 2, 49000, 14700, 'Solo reserva'), l('Niños', 1, 24000, 3600, 'Solo reserva')] }));
  ok(solo === 'Tradiciones=15|Niños=15', `solo reservar: el % del código, en los dos (${solo})`);
  ok(aReserva(pedido())!.descuentoTienda === '' && DT.avisoDeRebaja('') === null, 'sin descuento, en blanco y sin aviso');
  ok(DT.avisoDeRebaja('Tradiciones=15')!.frases[0] === 'Tradiciones llega con el 15% de descuento incluido'
    && DT.avisoDeRebaja(solo)!.frases[0] === 'Tradiciones y Niños llegan con el 15% de descuento incluido', 'la frase, de uno y de dos');
  ok(DT.leerDescuentoTienda('=15|x|Tradiciones=0').length === 0, 'lo mal escrito no avisa');
  const base = { id: '1007', menu: '2 × Tradiciones', personas: 2, monto: 83300, descuentoTienda: 'Tradiciones=15' };
  const pagada = comoIngresar({ ...base, tipoPago: 'Pago directo', estadoPago: 'paid' }, carta)!;
  ok(pagada.rebaja?.corto === '−15%' && pagada.tono === 'verde', 'pagada: sigue en verde y avisa');
  const porCobrar = comoIngresar({ ...base, tipoPago: 'Solo reserva', estadoPago: 'pending' }, carta)!;
  ok(porCobrar.lineas.includes('Total a cobrar: $83.300') && porCobrar.lineas[0] === '2 × Tradiciones a $41.650 · con su descuento',
    `solo reserva: se cobra lo que dice el pedido (${porCobrar.lineas.join(' / ')})`);
  const escrito = comoIngresar({ ...base, tipoPago: 'Solo reserva', estadoPago: 'pending', precios: 'Tradiciones=40000' }, carta)!;
  ok(escrito.lineas.includes('Total a cobrar: $80.000'), 'el precio escrito en la reserva manda');
  ok(!comoIngresar({ ...base, tipoPago: 'Pago directo', estadoPago: 'cancelled' }, carta), 'cancelada: nada');
}
ok(res !== null, 'un pedido con _booking_date es una reserva');
ok(res.fecha === '2026-11-14', 'la fecha sale de _booking_date, no de cuando se compro');
ok(res.personas === 3, 'personas son adultos MAS ninos: el cupo son personas totales');
ok(res.menu === '2 × Tradiciones + 1 × Niños',
   'el menu lista TODO lo pedido con su cantidad, ninos incluidos y canonizado');
ok(res.monto === 107000 && res.estadoPago === ESTADO_PAGO.pagado, 'monto y estado');
ok(res.asistencia === '', 'la asistencia nace en blanco: la marca una persona, no Shopify');

// Lo que NO es una reserva.
ok(aReserva(pedido({ line_items: [{ title: 'Polera', quantity: 1 }] })) === null,
   'un pedido SIN _booking_date no es una reserva y se ignora');
ok(aReserva(pedido({ line_items: [] })) === null, 'ni un pedido sin lineas');
ok(aReserva(pedido({ line_items: [linea('Tradiciones', 2, 'Pago directo', 'no-es-fecha')] })) === null,
   'ni una fecha con basura: mejor ignorarlo que descontar cupo de un dia inventado');

/* ---------- el estado, donde una cancelacion gana ---------- */
ok(estadoDe(pedido({ financial_status: 'paid' })) === ESTADO_PAGO.pagado, 'paid es pagado');
ok(estadoDe(pedido({ financial_status: 'pending' })) === ESTADO_PAGO.pendiente, 'pending, pendiente');
ok(estadoDe(pedido({ financial_status: 'partially_paid' })) === ESTADO_PAGO.abonado,
   'partially_paid es Abonada, no "por pagar" ni "pagada"');
ok(estadoDe(pedido({ financial_status: 'authorized' })) === ESTADO_PAGO.pendiente,
   'authorized cuenta como PENDIENTE: la tarjeta esta retenida pero la plata no se cobro');
ok(estadoDe(pedido({ financial_status: 'partially_paid' })) !== ESTADO_PAGO.pagado,
   'un pago a medias tampoco esta pagado');
ok(estadoDe(pedido({ financial_status: 'refunded' })) === ESTADO_PAGO.reembolsado, 'refunded');

// Esta es la que importa: un pedido anulado CONSERVA su financial_status.
const anulado = pedido({ financial_status: 'paid', cancelled_at: '2026-10-20T18:00:00-03:00' });
ok(estadoDe(anulado) === ESTADO_PAGO.cancelado,
   'una cancelacion gana sobre el estado de pago, aunque siga diciendo "paid"');
ok(!ocupaLugar(r({ estadoPago: estadoDe(anulado) })),
   'y por eso libera el cupo de inmediato, sin esperar a que alguien procese la devolucion');

/* ---------- el telefono, que no esta donde uno creeria ---------- */
ok(telefonoDe(pedido({ phone: '', billing_address: { phone: '+56 9 1111 1111' } }))
   === '+56 9 1111 1111',
   'el telefono sale de billing_address: el checkout lo pide DENTRO de la direccion');
ok(telefonoDe(pedido({ phone: '', billing_address: null, shipping_address: { phone: '+56 9 2222 2222' } }))
   === '+56 9 2222 2222', 'y si no, de shipping_address');
ok(telefonoDe(pedido({ phone: '' })) === '', 'y si no hay en ninguna parte, queda vacio sin reventar');

/* ---------- el pedido censurado por falta de permiso ---------- */
// Confirmado contra la tienda el 2026-10-14 con el pedido #1007: la censura
// OMITE las llaves, no las pone en null. shipping_address si vino en null,
// que es correcto porque una reserva no tiene envio.
const censurado = pedido({
  email: undefined, phone: undefined,
  customer: {}, billing_address: {}, shipping_address: null
});
res = aReserva(censurado)!;
ok(res !== null, 'un pedido censurado SIGUE siendo una reserva: la fecha y las lineas estan');
ok(res.nombre === '' && res.email === '' && res.telefono === '',
   'solo quedan vacios nombre, correo y telefono, que es lo que Shopify censura');
ok(res.personas === 3 && res.monto === 107000,
   'y lo que de verdad hace falta para el cupo llega igual');

/* ---------- lo que Sheets leeria como formula ---------- */

// **Los dos casos que de verdad pasaron, los dos en silencio.** Con
// `USER_ENTERED` la API interpreta la celda como si alguien la tecleara, y
// un `=`, `+`, `-` o `@` adelante abre una formula: la planilla guarda
// `#ERROR!` y el dato se pierde.
ok(valorSeguro('+56 9 1234 5678') === "'+56 9 1234 5678",
   'el telefono normalizado se escribe como texto, no como formula');
ok(valorSeguro('-5000|12000') === "'-5000|12000",
   'dos ajustes en una celda tambien, que es plata que alguien tiene que cobrar');
ok(valorSeguro('=1+1') === "'=1+1" && valorSeguro('@algo') === "'@algo",
   'y cualquier otra cosa que empiece como formula');

// Un numero con signo SIGUE siendo un numero: la planilla la abre una
// persona y suma columnas con sus propias formulas.
ok(valorSeguro('-5000') === '-5000', 'un ajuste negativo solo se queda numero');
ok(valorSeguro('+56') === '+56', 'y cualquier numero con signo');

// Lo demas pasa intacto, incluido lo que no es texto.
ok(valorSeguro('Tradiciones') === 'Tradiciones', 'el texto corriente no se toca');
ok(valorSeguro('2026-11-14') === "'2026-11-14" && valorSeguro('13:00') === "'13:00"
   && valorSeguro('2026-11-14 09:20') === "'2026-11-14 09:20" && valorSeguro('2026-11') === "'2026-11",
   'una fecha y una hora van como texto: Sheets las volvía número en una celda sin formato de fecha');
ok(valorSeguro('150') === '150' && valorSeguro('44000.5') === '44000.5' && valorSeguro('5 × Tradiciones') === "'5 × Tradiciones",
   'un número escrito como texto sigue siendo número; lo que parte con dígito y no lo es, texto');
{
  const F = await import('./fechas.ts');
  ok(F.fechaDePlanilla('46347') === '2026-11-21' && F.fechaDePlanilla(46348) === '2026-11-22'
     && F.fechaDePlanilla('2026-11-21') === '2026-11-21' && F.fechaDePlanilla('') === '' && F.fechaDePlanilla('150') === '150',
     'una fecha que quedó como número de serie se lee como su día; lo demás, tal cual');
  ok(F.horaDePlanilla('0.5416666667') === '13:00' && F.horaDePlanilla(0.5) === '12:00' && F.horaDePlanilla('13:00') === '13:00'
     && F.horaDePlanilla('') === '',
     'y una hora que quedó como fracción del día, como su hora');
}
ok(valorSeguro(7) === 7 && valorSeguro(null) === null, 'ni lo que no es texto');
ok(valorSeguro('') === '', 'ni una celda vacia');

/* ---------- la modalidad comprada, que delata una regla caida ---------- */
res = aReserva(pedido({ financial_status: 'pending',
  line_items: [linea('Tradiciones', 2, 'Pago directo')] }))!;
ok(res.tipoPago === 'Pago directo' && res.estadoPago === ESTADO_PAGO.pendiente,
   '"Pago directo" + "pending" queda anotado tal cual: es como se ve que la regla de Shopify no aplico');

// Y esa senal solo sirve si NADIE MAS puede escribir esa columna. Desde el
// 2026-10-30 la modalidad la escribe el sincronizador y nada mas: el
// formulario manual ya no la ofrece, asi que una fila que la traiga es un
// pedido de verdad.
ok(esManual('MANUAL-1792604490985') && !esManual('1007'),
   'el id dice si la reserva se anoto a mano');
ok(!esManual(''), 'y una fila sin id no cuenta como anotada a mano');

/* ---------- lo que el sincronizador NO toca ---------- */
const campos = camposDeShopify(aReserva(pedido())!);
ok(!('asistencia' in campos),
   'Shopify NO escribe la asistencia: pisarla borraria el no-show marcado a mano');
ok(!('creada' in campos), 'ni "creada": cuando entro el pedido no cambia');
ok('estadoPago' in campos && 'personas' in campos,
   'pero si actualiza lo suyo, como el estado de pago y las personas');

/* ---------- la configuracion, que la escribe una persona a mano ---------- */
const cfg = (filas: string[][]) => leerConfigDe([['Clave', 'Valor'], ...filas]);

// Sin pestana Config el panel tiene que funcionar igual.
let c = leerConfigDe([]);
ok(c.avisoPocosLugares === 10 && c.cupoNormal === 60 && c.horaApertura === '13:00',
   'sin la pestana Config se usan los valores del backend viejo');
ok(c.diasAbiertos.join(',') === '6,0', 'y los dias son sabado y domingo');

c = cfg([[CLAVES.avisoPocosLugares, '8'], [CLAVES.cupoNormal, '80'],
         [CLAVES.horaApertura, '12:30'], [CLAVES.diasAFuturo, '120']]);
ok(c.avisoPocosLugares === 8 && c.cupoNormal === 80, 'lo escrito manda sobre el defecto');
ok(c.horaApertura === '12:30' && c.diasAFuturo === 120, 'la hora y los dias a futuro tambien');

// Las claves se buscan normalizadas: una tilde o una mayuscula no rompen nada.
ok(cfg([['AVISO POCOS LUGARES', '5']]).avisoPocosLugares === 5,
   'la clave se reconoce con espacios y en mayusculas');

/* ---------- un valor malo NO puede dejar el panel sin dibujar ---------- */
ok(cfg([[CLAVES.cupoNormal, '0']]).cupoNormal === 60,
   'un cupo en CERO se ignora: dejaria todos los dias en rojo');
ok(cfg([[CLAVES.cupoNormal, '-20']]).cupoNormal === 60, 'y uno negativo tambien');
ok(cfg([[CLAVES.cupoNormal, 'sesenta']]).cupoNormal === 60, 'y una palabra');
ok(cfg([[CLAVES.avisoPocosLugares, '']]).avisoPocosLugares === 10, 'y una celda vacia');
ok(cfg([[CLAVES.horaApertura, '  ']]).horaApertura === '13:00',
   'una hora en blanco vuelve al defecto en vez de quedar vacia');

/* ---------- los cortes del semaforo ---------- */
ok(cfg([[CLAVES.corteAmarillo, '50'], [CLAVES.corteRojo, '90']]).cortes.amarillo === 0.5,
   'se acepta 50 como porcentaje, que es lo que alguien escribe en una planilla');
ok(cfg([[CLAVES.corteAmarillo, '0.5'], [CLAVES.corteRojo, '0.9']]).cortes.rojo === 0.9,
   'y tambien 0.9 como fraccion');
ok(cfg([[CLAVES.corteAmarillo, '70%'], [CLAVES.corteRojo, '90%']]).cortes.amarillo === 0.7,
   'y con el signo de porcentaje');

// Esta es la que importa: al revés, el amarillo nunca se veria.
c = cfg([[CLAVES.corteAmarillo, '90'], [CLAVES.corteRojo, '50']]);
ok(c.cortes.amarillo === 0.6 && c.cortes.rojo === 0.85,
   'amarillo por encima de rojo se IGNORA: el amarillo nunca se dibujaria');

// Y que de verdad lleguen al semaforo.
ok(semaforo(30, 60, { amarillo: 0.9, rojo: 0.95 }) === 'verde',
   'con el corte en 90%, 30 de 60 todavia es verde');
ok(semaforo(36, 60, { amarillo: 0.9, rojo: 0.95 }) === 'verde' &&
   semaforo(36, 60) === 'amarillo',
   'los mismos 36 de 60 son amarillos con los cortes de siempre y verdes con los otros');

/* ---------- los dias de la semana como los escribe una persona ---------- */
ok(aDiasSemana('sáb,dom')!.join(',') === '6,0', '"sáb,dom" con tilde');
ok(aDiasSemana('sab, dom')!.join(',') === '6,0', 'y sin tilde, con espacio');
ok(aDiasSemana('SÁBADO DOMINGO')!.join(',') === '6,0', 'y en mayusculas, completos');
ok(aDiasSemana('viernes/sabado/domingo')!.join(',') === '5,6,0', 'y con barras');
ok(aDiasSemana('sab,sab,dom')!.join(',') === '6,0', 'sin repetir');
ok(aDiasSemana('cualquier cosa') === null, 'y si no se entiende ni uno, null');
ok(cfg([[CLAVES.diasAbiertos, 'martes']]).diasAbiertos.join(',') === '2',
   'abrir solo los martes es configurable, no esta cableado al fin de semana');
ok(cfg([[CLAVES.diasAbiertos, 'xyz']]).diasAbiertos.join(',') === '6,0',
   'y una basura vuelve a sabado y domingo en vez de dejar cero dias');

ok(proximosFinesDeSemana('2026-11-16', 3, [1, 3]).join(',') ===
   '2026-11-16,2026-11-18,2026-11-23',
   'los dias que se ofrecen salen de la configuracion');

/* ---------- ida y vuelta ---------- */
const filas = aFilasConfig(POR_DEFECTO);
ok(filas[0][0] === 'Clave' && filas[0][1] === 'Valor', 'se escribe con su encabezado');
const vuelta = leerConfigDe(filas);
ok(JSON.stringify(vuelta) === JSON.stringify(POR_DEFECTO),
   'escribir y volver a leer devuelve exactamente lo mismo');
ok(deDiasSemana([6, 0]) === 'sáb,dom', 'y los dias se guardan legibles');

/* ---------- la firma del webhook, que es lo unico que lo protege ---------- */
// La URL del webhook es publica: sin esto, cualquiera que la descubra puede
// mandar un POST y meter una reserva que descuente cupo de un dia real.
const SECRETO = 'el-client-secret-de-la-app';
const firmar = (cuerpo: string, secreto = SECRETO) =>
  createHmac('sha256', secreto).update(cuerpo, 'utf8').digest('base64');

const cuerpo = '{"id":1007,"financial_status":"paid"}';
ok(firmaValida(cuerpo, firmar(cuerpo), SECRETO), 'una firma correcta pasa');
ok(!firmaValida(cuerpo, firmar(cuerpo, 'otro-secreto'), SECRETO),
   'firmada con OTRO secreto no pasa');
ok(!firmaValida(cuerpo + ' ', firmar(cuerpo), SECRETO),
   'un cuerpo con UN ESPACIO de mas no pasa: por eso se firma el texto crudo y no el JSON reserializado');
ok(!firmaValida(cuerpo, 'no-es-base64-valido', SECRETO), 'una firma basura no pasa');
ok(!firmaValida(cuerpo, '', SECRETO), 'sin firma no pasa');
ok(!firmaValida(cuerpo, null, SECRETO), 'ni con la cabecera ausente');

// La que de verdad importa: un despliegue al que se le olvido la variable.
ok(!firmaValida(cuerpo, firmar(cuerpo), undefined),
   'SIN SECRETO configurado NO pasa nada: se cierra, no se abre');
ok(!firmaValida(cuerpo, firmar(cuerpo, ''), ''),
   'y un secreto vacio tampoco abre la puerta');

/* ---------- la idempotencia, porque Shopify REINTENTA ---------- */
// Si esta busqueda falla, un reintento anota la misma reserva dos veces y
// descuenta cupo dos veces de un dia real.
const encR = ['ID Orden', 'Fecha Reserva', 'Nombre', 'Personas'];
const hoja = [encR,
  ['1007', '2026-11-14', 'Ana', '3'],
  ['1008', '2026-11-15', 'Beto', '2'],
  ['MANUAL-123', '2026-11-15', 'A mano', '4']];

ok(buscarFilaPorId(hoja, encR, '1007') === 2, 'encuentra el pedido en su fila');
ok(buscarFilaPorId(hoja, encR, 1008) === 3,
   'y lo encuentra aunque el id venga como NUMERO: Shopify lo manda numerico');
ok(buscarFilaPorId([encR, ['1007 ', 'x', 'y', 'z']], encR, '1007') === 2,
   'y con espacios de sobra en la celda');
ok(buscarFilaPorId(hoja, encR, '9999') === -1, 'un pedido nuevo no esta: se agrega');
ok(buscarFilaPorId(hoja, encR, 'MANUAL-123') === 4,
   'una reserva hecha a mano tambien se encuentra, por si llega a tener id de Shopify');

// Un id vacio NO puede calzar con las filas que tampoco tienen id.
ok(buscarFilaPorId([encR, ['', 'x', 'y', 'z']], encR, '') === -1,
   'un id VACIO no calza con una fila sin id: esas son justo las que hay que ignorar');
ok(buscarFilaPorId([encR], encR, '1007') === -1, 'una hoja con solo encabezado no revienta');
ok(buscarFilaPorId([], [], '1007') === -1, 'ni una hoja vacia');
ok(buscarFilaPorId(hoja, ['Otra', 'Cosa'], '1007') === -1,
   'y si la planilla no tiene la columna ID Orden, no se inventa una fila');

/* ---------- y cuando el reintento IGUAL se cuela: el mismo pedido dos veces ---------- */
// Confirmado por el cliente el 2026-11-01: dos filas con el mismo
// `ID Orden` 7345141809369. `guardarPedido()` busca por esa columna, pero es
// leer-y-despues-escribir sin candado, y la API de Sheets no da ninguno. Sin
// esto el dia cuenta esa gente dos veces: el cupo se achica solo y la cocina
// prepara de mas.
const encDup = ['ID Orden', 'Fecha Reserva', 'Nombre', 'Personas', 'Monto'];
const hojaDup = [encDup,
  ['7345141809369', '2026-11-14', 'Ana', '4', '176000'],
  ['7345141809369', '2026-11-14', 'Ana', '4', '176000'],
  ['7345141809370', '2026-11-14', 'Beto', '3', '132000']];
const dedup = leerReservasDe(hojaDup);
ok(dedup.length === 2, 'el mismo ID Orden en dos filas se lee como UN pedido');
ok(dedup[0].personas + dedup[1].personas === 7,
   'y el dia suma 7 personas, no 11: el cupo no se achica solo');
ok(dedup[0].fila === 2,
   'se queda la PRIMERA fila, que es por la que se edita la reserva');
ok(dedup[0].duplicadas === 2 && dedup[1].duplicadas === undefined,
   'la que sobrevive dice cuantas filas hay, para poder avisarlo en pantalla');
ok(leerReservasDe([encDup, ['7345141809369', '2026-11-14', 'Ana', '4', '1']])[0]
     .duplicadas === undefined,
   'una reserva normal NO trae el contador: ausente es "no pasa nada"');

// Las anotadas a mano no entran: su id es unico por construccion, y dos
// MANUAL- iguales solo podrian venir de que alguien copio la fila a proposito.
const hojaManual = [encDup,
  ['MANUAL-1', '2026-11-14', 'A mano', '2', ''],
  ['MANUAL-1', '2026-11-14', 'A mano', '2', '']];
ok(leerReservasDe(hojaManual).length === 2,
   'dos filas MANUAL con el mismo id se dejan las dos: eso lo hizo una persona');
// Lo mismo una fila sin id: no hay nada por lo que agruparla.
ok(leerReservasDe([encDup, ['', '2026-11-14', 'X', '2', ''],
                           ['', '2026-11-14', 'Y', '3', '']]).length === 2,
   'y dos filas SIN id no son el mismo pedido');

// El diagnostico las nombra igual, porque la fila de mas sigue en la planilla
// y alguien tiene que borrarla.
const repes = idsRepetidos(hojaDup);
ok(repes.length === 1 && repes[0].id === '7345141809369' && repes[0].filas === 2,
   'el diagnostico nombra el id repetido y cuantas filas tiene');
ok(idsRepetidos(hojaManual).length === 0, 'y no reclama por las hechas a mano');
ok(idsRepetidos([encDup]).length === 0 && idsRepetidos([]).length === 0,
   'una hoja vacia o con solo encabezado no revienta el diagnostico');

/* ---------- que la cocina sepa que preparar ---------- */
// Antes la columna Menu decia solo "Menu Tradiciones", sin cantidades y sin
// el menu de ninos. Un pedido de 2 Tradiciones + 1 Ninos se veia IGUAL que
// uno de 3 Tradiciones, asi que el sabado en la manana no habia como saber
// que cocinar. Encontrado con las dos primeras compras de prueba reales.
const mixto = pedido({ line_items: [
  linea('Tradiciones', 2),
  linea('Niños', 1)
]});
ok(menuDe(mixto) === '2 × Tradiciones + 1 × Niños',
   'el menu lleva CANTIDADES, ya no esconde el de ninos, y queda con el nombre canonico');
ok(aReserva(mixto)!.personas === 3, 'y las personas siguen siendo el total');

// Dos lineas del mismo menu en modalidades distintas son el mismo plato.
ok(menuDe(pedido({ line_items: [
     linea('Tradiciones', 2, 'Pago directo'),
     linea('Tradiciones', 1, 'Solo reserva')
   ]})) === '3 × Tradiciones',
   'dos modalidades del mismo menu se suman: para la cocina es el mismo plato');

ok(menuDe(pedido({ line_items: [] })) === '', 'un pedido sin lineas no revienta');

/* ---------- leerlo de vuelta ---------- */
let d = desglosarMenu('2 × Tradiciones + 1 × Niños');
ok(d.length === 2 && d[0].cantidad === 2 && d[0].menu === 'Tradiciones',
   'se vuelve a leer, y de paso se canoniza el nombre de Shopify');
ok(desglosarMenu('2 x Tradiciones')[0].cantidad === 2,
   'se acepta la equis del teclado, no solo el signo de multiplicar');

// Las filas que ya estaban escritas con el formato viejo.
d = desglosarMenu('Tradiciones');
ok(d.length === 1 && d[0].cantidad === 1,
   'una entrada SIN cantidad cuenta como 1: las filas viejas siguen sumando en vez de desaparecer');
ok(desglosarMenu('')[0] === undefined, 'una celda vacia no aporta nada');
ok(desglosarMenu(null).length === 0, 'ni una celda ausente');

/* ---------- el total del dia, que es el dato ---------- */
const delDia = menusDe([
  { menu: '2 × Tradiciones + 1 × Niños' },
  { menu: '4 × A Brasas abiertas' },
  { menu: '3 × Tradiciones' },
  { menu: 'Niños' }          // fila vieja, sin cantidad
]);
ok(delDia[0].menu === 'Tradiciones' && delDia[0].cantidad === 5,
   'suma el mismo menu entre reservas distintas');
ok(delDia.find((m) => m.menu === 'A Brasas abiertas')!.cantidad === 4, 'y los demas');
ok(delDia.find((m) => m.menu === 'Niños')!.cantidad === 2,
   'y mezcla el formato nuevo con el viejo sin perder nada');
ok(delDia[0].cantidad >= delDia[delDia.length - 1].cantidad,
   'ordenado de mayor a menor, que es como se lee una lista de preparacion');
ok(menusDe([]).length === 0, 'un dia sin reservas no muestra menus');

/* ---------- la ventana de fechas que muestra el panel ---------- */
// Antes eran "los proximos 8 dias abiertos", fijos en el codigo, asi que los
// 90 dias configurados no se veian por ninguna parte. Ahora manda el RANGO.
let ventana = diasAbiertosEntre('2026-10-21', '2026-11-21', [6, 0]);
ok(ventana.length === 9,
   'nueve dias: el 22 queda FUERA porque el rango termina el 21, y eso es lo correcto');
ok(ventana[0] === '2026-10-24' && ventana[ventana.length - 1] === '2026-11-21',
   'empieza en el primer dia abierto y termina dentro del rango');
ok(ventana.every((f) => [6, 0].includes(diaSemana(f))), 'y todos caen en los dias que se abre');

// Los bordes, que son donde esto se equivoca.
ok(diasAbiertosEntre('2026-11-14', '2026-11-14', [6, 0]).length === 1,
   'desde y hasta el mismo dia abierto cuenta ese dia: el rango es inclusivo');
ok(diasAbiertosEntre('2026-11-16', '2026-11-16', [6, 0]).length === 0,
   'y si ese unico dia no se abre, no hay ninguno');
ok(diasAbiertosEntre('2026-11-21', '2026-11-14', [6, 0]).length === 0,
   'las fechas al reves dan vacio, no una vuelta infinita');
ok(diasAbiertosEntre('2026-11-01', '2026-11-30', [2]).every((f) => diaSemana(f) === 2),
   'abrir solo los martes tambien funciona: no esta cableado al fin de semana');
ok(diasAbiertosEntre('2026-11-01', '2026-11-07', []).length === 2,
   'sin dias configurados se vuelve a sabado y domingo en vez de dejar la pantalla vacia');

// 90 dias, que es el valor por defecto, tienen que caber.
ok(diasAbiertosEntre('2026-10-21', sumarDias('2026-10-21', 90), [6, 0]).length === 26,
   'los 90 dias por defecto son 26 fechas: eso es lo que antes se cortaba en 8');

/* ---------- agrupar por mes ---------- */
ok(mesDe('2026-11-14') === '2026-11', 'el mes sale de la fecha, como texto');
ok(mesEnPalabras('2026-11') === 'noviembre 2026', 'y se muestra legible');
ok(mesEnPalabras('2027-01') === 'enero 2027', 'con el ano correcto al cruzar diciembre');

/* ---------- los dias de un mes, para la grilla del calendario ---------- */
ok(diasDelMes('2026-11').length === 30, 'noviembre trae 30 dias');
ok(diasDelMes('2026-11')[0] === '2026-11-01'
   && diasDelMes('2026-11')[29] === '2026-11-30', 'del primero al ultimo, en orden');
ok(diasDelMes('2026-02').length === 28 && diasDelMes('2028-02').length === 29,
   'febrero sabe de anos bisiestos');
ok(diasDelMes('2000-02').length === 29 && diasDelMes('1900-02').length === 28,
   'incluida la regla de los siglos');
ok(diasDelMes('2026-13').length === 0, 'un mes que no existe no trae dias');

ok(sumarMeses('2026-11', 1) === '2026-12' && sumarMeses('2026-12', 1) === '2027-01',
   'el mes siguiente cruza el ano');
ok(sumarMeses('2027-01', -1) === '2026-12' && sumarMeses('2026-03', -3) === '2025-12',
   'y el anterior tambien');

// El agrupado de la vista conserva el orden y corta donde cambia el mes.
const porMes = new Map<string, number>();
for (const f of ventana) porMes.set(mesDe(f), (porMes.get(mesDe(f)) ?? 0) + 1);
ok([...porMes.keys()].join(',') === '2026-10,2026-11',
   'una ventana a caballo entre dos meses da dos grupos, en orden');

/* ---------- la reserva hecha a mano escribe IGUAL que Shopify ---------- */
// Si el formulario manual escribiera "Tradiciones" donde Shopify escribe
// "Menu Tradiciones", el total del dia contaria dos platos distintos y la
// cocina prepararia mal. Por eso los nombres salen de lo ya vendido.
const yaVendidos = menusConocidos([
  { menu: '2 × Tradiciones + 1 × Niños' },
  { menu: '4 × A Brasas abiertas' },
  { menu: '1 × Tradiciones' }
]);
ok(yaVendidos.length === 3, 'los menus conocidos salen de las reservas que ya hay');
ok(yaVendidos.includes('Tradiciones') && yaVendidos.includes('Niños'),
   'con el nombre canonico, no con el que vino de la tienda');
ok(yaVendidos.join(',') === yaVendidos.slice().sort((a, b) => a.localeCompare(b)).join(','),
   'ordenados, para que la lista no baile entre aperturas');
ok(menusConocidos([]).length === 0,
   'el dia uno no hay ninguno, y el formulario deja escribirlo a mano');

// Lo que arma el formulario tiene que volver a leerse igual.
const cuenta = { 'Tradiciones': 2, 'Niños': 1, 'A Brasas abiertas': 0 };
ok(componerMenu(cuenta) === '2 × Tradiciones + 1 × Niños',
   'un menu en CERO no se escribe, igual que el sitio no agrega una linea vacia');
ok(personasDeCuenta(cuenta) === 3,
   'las personas se CALCULAN del conteo: ya no son un campo aparte que pueda no calzar');

// Y el viaje completo: lo que escribe el formulario lo entiende la cocina.
const comoShopify = aReserva(pedido({ line_items: [
  linea('Tradiciones', 2), linea('Niños', 1)
]}))!;
ok(componerMenu(cuenta) === comoShopify.menu,
   'una reserva a mano y una de Shopify con lo mismo adentro quedan IDENTICAS');
ok(menusDe([{ menu: componerMenu(cuenta) }, comoShopify])[0].cantidad === 4,
   'y por eso se suman juntas en el total del dia, en vez de contarse aparte');

// Editar una reserva de Shopify no puede perder su desglose.
const alEditar: Record<string, number> = {};
for (const x of desglosarMenu(comoShopify.menu)) alEditar[x.menu] = x.cantidad;
ok(componerMenu(alEditar) === comoShopify.menu,
   'abrir una reserva de Shopify en el formulario y guardarla la deja igual');

ok(componerMenu({}) === '', 'sin nada elegido no se escribe un menu');
ok(personasDeCuenta({}) === 0, 'y son cero personas, que el formulario no deja guardar');

/* ---------- un solo nombre por menu, sin equivalencias ---------- */
// Se decidio no usar alias: el nombre tiene que ser el mismo en Shopify, en
// el sitio y en el panel. Lo unico que se perdona es como se escribe.
ok(canonizar('Tradiciones') === 'Tradiciones', 'el nombre de la lista se queda igual');
ok(canonizar('TRADICIONES') === 'Tradiciones', 'las mayusculas se perdonan');
ok(canonizar('  tradiciones  ') === 'Tradiciones', 'y los espacios de sobra');
ok(canonizar('Niños') === 'Niños' && canonizar('ninos') === 'Niños',
   'y las tildes: es el mismo nombre escrito con descuido, no otro menu');
ok(canonizar('') === '' && canonizar(null) === '', 'y lo vacio sigue vacio');

// YA NO hay equivalencias entre nombres distintos.
ok(canonizar('Menú Tradiciones') === 'Menú Tradiciones',
   'el nombre viejo de Shopify YA NO se traduce: sin alias es otro menu, y el aviso lo reporta');

// Lo que no esta en la lista se deja tal cual, no se fuerza al mas parecido.
ok(canonizar('Menú Degustacion') === 'Menú Degustacion',
   'un menu que la tienda empezo a vender aparece TAL CUAL, no se inventa a cual se parece');

// Escrito con descuido, se suma igual.
const mezcla = menusDe([{ menu: '2 × TRADICIONES' }, { menu: '3 × tradiciones' }]);
ok(mezcla.length === 1 && mezcla[0].cantidad === 5 && mezcla[0].menu === 'Tradiciones',
   'el mismo nombre escrito de dos formas descuidadas se cuenta junto: 5');

// Pero dos nombres DISTINTOS se cuentan aparte, a proposito.
const partido = menusDe([{ menu: '2 × Menú Tradiciones' }, { menu: '3 × Tradiciones' }]);
ok(partido.length === 2,
   'un rename en Shopify SI parte el total, y eso es visible: es el costo asumido de no tener alias');

ok(aReserva(pedido({ line_items: [linea('Tradiciones', 2)] }))!.menu === '2 × Tradiciones',
   'un pedido de Shopify se guarda con el nombre de la lista');

/* ---------- el aviso, que es lo que reemplaza a los alias ---------- */
ok(desconocidos(['Tradiciones', 'TRADICIONES'], POR_DEFECTO_MENUS).length === 0,
   'un nombre de la lista no se reporta, ni escrito en mayusculas');
ok(desconocidos(['Menú Tradiciones'], POR_DEFECTO_MENUS).join('') === 'Menú Tradiciones',
   'un rename SI se reporta: es asi como alguien se entera de que dejaron de calzar');
ok(desconocidos(['', '  '], POR_DEFECTO_MENUS).length === 0, 'lo vacio no se reporta');
ok(desconocidos(['Nuevo', 'nuevo', 'NUEVO'], POR_DEFECTO_MENUS).length === 1,
   'y no se repite el mismo escrito de tres formas');

/* ---------- ida y vuelta a la planilla ---------- */
const filasMenus = aFilasMenus(POR_DEFECTO_MENUS);
ok(filasMenus[0].slice(0, 3).join('|') === 'Menú|Precio en línea|Precio en el local',
   'las tres columnas de siempre van primero y en el mismo orden: una planilla vieja se sigue leyendo');
ok(filasMenus[0].slice(3).join('|')
     === 'Tipo|Sitio público|Cotización|Cobro|Precio cotización|IVA|Moneda|Activo|Bono vendedor|Costo|Lo cobra|Descripción|Bebestibles|En Fudo|Solo en promociones',
   'y las del catálogo van al final');
ok(filasMenus.length === POR_DEFECTO_MENUS.length + 1, 'una fila por menu, mas el encabezado');
ok(JSON.stringify(leerMenusDe(filasMenus)) === JSON.stringify(POR_DEFECTO_MENUS),
   'escribir y volver a leer devuelve exactamente la misma lista');
ok(leerMenusDe([['Menú'], ['']]).length === 0,
   'una fila sin nombre se ignora en vez de crear un menu vacio');
ok(leerMenusDe([['Menú'], ['Tradiciones'], ['TRADICIONES']]).length === 1,
   'y el mismo nombre dos veces no crea dos menus');
ok(POR_DEFECTO_MENUS.length === 6,
   'los cuatro niveles del landing mas el de ninos y el de pequenos');

/* ---------- los precios, que solo rigen para las reservas a mano ---------- */
ok(POR_DEFECTO_MENUS.every((m) => m.precioEnLinea === 0 && m.precioEnLocal === 0),
   'nacen SIN PRECIO: sembrar una tabla a medias es peor que dejarla vacia');

ok(aMonto('$44.000') === 44000, 'un monto en formato chileno se entiende');
ok(aMonto('44000') === 44000, 'y uno pelado');
ok(aMonto('44 000') === 44000, 'y con espacio');
ok(aMonto('') === 0 && aMonto(null) === 0, 'lo vacio es cero, o sea sin poner');
ok(aMonto('-5000') === 0, 'un negativo no es un precio');
ok(aMonto('abc') === 0, 'ni una palabra');

const conPrecio: Menu[] = [
  nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 }),
  nuevoProducto({ nombre: 'Ni\u00f1os', precioEnLinea: 19000, precioEnLocal: 24000 })
];
ok(precioDe(conPrecio[0], false) === 44000, 'pagando por adelantado rige el precio en linea');
ok(precioDe(conPrecio[0], true) === 49000, 'y pagando en el local, el otro');
ok(precioDe(undefined, false) === 0, 'un menu que no esta en la lista no tiene precio');
ok(precioDe(nuevoProducto({ nombre: 'X', precioEnLinea: 0, precioEnLocal: 0 }), false) === 0,
   'y uno sin precio puesto devuelve cero, no un numero inventado');

// Un cero no se escribe como "0" en la planilla: un cero se lee como
// "vale cero" y lo que queremos decir es "sin poner".
ok(aFilasMenus([nuevoProducto({ nombre: 'X', precioEnLinea: 0, precioEnLocal: 5000 })])[1]
     .slice(0, 3).join('|') === 'X||5000',
   'un precio en cero se guarda en blanco, no como cero');
ok(leerMenusDe(aFilasMenus(conPrecio))[0].precioEnLinea === 44000,
   'escribir y volver a leer conserva los precios');


/* ---------- el catálogo de productos (2026-11-10) ---------- */
{
  // Una planilla de antes del catálogo: solo nombre y dos precios.
  const vieja = leerMenusDe([['Menú', 'Precio en línea', 'Precio en el local'],
                             ['Tradiciones', '44000', '49000']]);
  ok(vieja[0].tipo === TIPO_PRODUCTO.menu && vieja[0].sitioPublico && !vieja[0].cotizacion,
     'una fila vieja sigue siendo un menú del sitio que NO se cotiza: nada cambia hasta que alguien lo decida');
  ok(vieja[0].precioEnLinea === 44000, 'y conserva sus precios');

  const cat = leerMenusDe([
    ['Menú', 'Precio en línea', 'Precio en el local', 'Tipo', 'Sitio público', 'Cotización',
     'Cobro', 'Precio cotización', 'IVA', 'Moneda'],
    ['Tradiciones', '44000', '49000', 'Menú', 'sí', 'no', '', '', '', ''],
    ['Once campestre', '', '', 'extra', 'no', 'SI', 'por persona', '8.000', '+ iva', 'pesos'],
    ['Show ecuestre', '', '', 'Show', 'no', 'sí', 'Monto fijo', '500000', 'Incluido', 'Pesos'],
    ['Matrimonio', '', '', 'Menú', 'no', 'sí', 'Por persona', '2,61', '+ IVA', 'UF'],
    ['Raro', '', '', 'Cualquiera', 'quizás', 'x', 'otro', 'abc', '??', 'dólares']
  ]);
  ok(cat[1].tipo === TIPO_PRODUCTO.extra && cat[1].iva === '+ IVA' && cat[1].precioCotizacion === 8000,
     'los valores escritos con otras mayúsculas se entienden, y $8.000 es ocho mil');
  ok(cat[3].moneda === MONEDA.uf && cat[3].precioCotizacion === 2.61,
     'un precio en UF conserva sus decimales: 2,61 UF no es 261');
  ok(cat[4].tipo === TIPO_PRODUCTO.menu && cat[4].cobro === COBRO.porPersona
     && cat[4].moneda === MONEDA.pesos && !cat[4].sitioPublico && cat[4].cotizacion,
     'lo que no se entiende vuelve a su valor de siempre en vez de quedar inventado');
  ok(JSON.stringify(leerMenusDe(aFilasMenus(cat))) === JSON.stringify(cat),
     'escribir y volver a leer el catálogo devuelve exactamente lo mismo');

  ok(paraReservar(cat).map((m) => m.nombre).join() === 'Tradiciones',
     'al anotar una reserva solo aparecen los menús del sitio: ni la once ni el show ni lo que es solo de cotización');
  ok(paraCotizar(cat).map((m) => m.nombre).join() === 'Once campestre,Show ecuestre,Matrimonio,Raro',
     'al cotizar, solo lo marcado “se puede cotizar”: Tradiciones no');
  ok(precioParaCotizar(cat[1]) === 8000, 'la cotización propone su propio precio');
  ok(precioParaCotizar(cat[0]) === 49000,
     'y uno sin precio de cotización propone el de pagar en el local, que es el del landing');

  ok(aPrecio('2,61') === 2.61 && aPrecio('2.61') === 2.61, 'la UF se escribe con coma o con punto');
  ok(aPrecio('$1.500.000') === 1500000, 'y un monto en pesos con sus puntos de miles');
  ok(aPrecio('-3') === 0 && aPrecio('') === 0, 'un negativo o un vacío es sin precio');

  const limpio = limpiarProducto({ nombre: ' Vino ', tipo: 'inventado', sitioPublico: 'sí',
    cotizacion: true, cobro: 'Monto fijo', precioCotizacion: '12.000', moneda: 'UF' });
  ok(limpio.nombre === 'Vino' && limpio.tipo === TIPO_PRODUCTO.menu,
     'del navegador: un tipo inventado vuelve a Menú');
  ok(limpio.sitioPublico === true && limpio.cotizacion === true,
     'un interruptor que no llega como sí/no de verdad conserva su valor de siempre');
  ok(limpio.cobro === COBRO.fijo && limpio.moneda === MONEDA.uf && limpio.precioCotizacion === 12000,
     'y lo válido se guarda tal cual');
}

/* ---------- descuentos y la empresa en la configuración (2026-11-10) ---------- */
{
  ok(POR_DEFECTO.descuentos.join() === '5,10,15', 'los descuentos parten en 5, 10 y 15');
  ok(aDescuentos('15, 5,10 %')?.join() === '5,10,15', 'se escriben como sea y quedan ordenados');
  ok(aDescuentos('0, 100, abc') === null, 'ni cero, ni cien, ni una palabra son un descuento');
  const c = leerConfigDe([['Clave', 'Valor'], ['descuentos', '7'],
                          ['empresa_nombre', ' Brasas de Lo Pirque ']]);
  ok(c.descuentos.join() === '7' && c.empresa.nombre === 'Brasas de Lo Pirque',
     'se leen de la planilla');
  ok(c.empresa.razonSocial === '', 'lo que nadie escribió queda en blanco: no se inventa');
  const ida = leerConfigDe(aFilasConfig({ ...POR_DEFECTO,
    empresa: { ...POR_DEFECTO.empresa, rut: '76.123.456-7', transferencia: 'Banco X, cta cte 123' } }));
  ok(ida.empresa.rut === '76.123.456-7' && ida.empresa.transferencia === 'Banco X, cta cte 123',
     'la empresa va y vuelve de la planilla');
}

/* ---------- las fichas de clientes (2026-11-10) ---------- */
{
  const cl = (x: Partial<Cliente>): Cliente => ({
    id: 'C-0001', nombre: 'Ana Soto', empresa: '', rut: '', domicilio: '', giro: '',
    telefono: '+56 9 1234 5678', correo: 'ana@correo.cl', notas: '',
    creadoPor: '', creado: '', fila: 2, ...x
  });
  const lista = [
    cl({}),
    cl({ id: 'C-0002', nombre: 'Juan Pérez', telefono: '+56 9 8765 4321', correo: '',
         rut: '12345678-5', empresa: 'Eventos SpA', fila: 3 })
  ];

  const limpio = limpiarCliente({ nombre: ' Ana ', telefono: '9 1234 5678',
    correo: ' ANA@Correo.CL ', rut: '12.345.678-5' });
  ok(limpio.telefono === '+56 9 1234 5678' && limpio.correo === 'ana@correo.cl'
     && limpio.rut === '12345678-5' && limpio.nombre === 'Ana',
     'la ficha se guarda con el mismo formato que el resto del panel');

  ok(faltaEnCliente(limpiarCliente({ telefono: '912345678' })) === 'Falta el nombre.',
     'sin nombre no hay ficha');
  ok(faltaEnCliente(limpiarCliente({ nombre: 'Ana' })) === 'Falta un teléfono o un correo.',
     'y sin una forma de contactarlo tampoco');
  ok(faltaEnCliente(limpiarCliente({ nombre: 'Ana', correo: 'a@b.cl' })) === '',
     'el RUT y el domicilio no se piden para cotizar: los pide el contrato');

  ok(parecidos(limpiarCliente({ nombre: 'Otra', telefono: '912345678' }), lista)[0]?.id === 'C-0001',
     'el mismo teléfono escrito distinto es el mismo cliente: se pregunta antes de crear otro');
  ok(parecidos(limpiarCliente({ nombre: 'X', correo: 'ANA@correo.cl' }), lista).length === 1,
     'el mismo correo también');
  ok(parecidos(limpiarCliente({ nombre: 'X', correo: 'x@y.cl', rut: '12.345.678-5' }), lista)[0]?.id
       === 'C-0002', 'y el mismo RUT');
  ok(parecidos(limpiarCliente({ nombre: 'Ana Soto', correo: 'otra@y.cl' }), lista).length === 0,
     'el nombre solo NO: dos Ana Soto son dos personas hasta que algo más diga lo contrario');
  ok(parecidos(limpiarCliente({ nombre: 'Z', telefono: '' , correo: 'z@z.cl' }),
       [cl({ telefono: '', correo: '' })]).length === 0,
     'dos fichas sin teléfono no se parecen por eso');
  ok(parecidos(limpiarCliente({ nombre: 'Ana', telefono: '912345678' }), lista, 'C-0001').length === 0,
     'al editar una ficha no se parece a sí misma');

  ok(nuevoIdCliente([]) === 'C-0001', 'el primer cliente es el C-0001');
  ok(nuevoIdCliente(lista) === 'C-0003', 'y el siguiente sigue la cuenta');
  ok(nuevoIdCliente([{ id: 'C-0009' }, { id: 'raro' }]) === 'C-0010',
     'un id que no tiene la forma no rompe la cuenta');

  ok(buscarClientes(lista, 'perez').map((c) => c.id).join() === 'C-0002',
     'se busca sin tildes');
  ok(buscarClientes(lista, 'eventos').length === 1, 'y por la empresa');
  ok(buscarClientes(lista, '8765').map((c) => c.id).join() === 'C-0002',
     'y por un pedazo del teléfono');
  ok(buscarClientes(lista, '').length === 2, 'sin búsqueda, todos');

  const filas = [ENCABEZADO_CLIENTES, ...lista.map((c) => filaCliente(ENCABEZADO_CLIENTES, c))];
  ok(JSON.stringify(leerClientesDe(filas)) === JSON.stringify(lista),
     'una ficha va y vuelve de la planilla igual');
  ok(leerClientesDe([ENCABEZADO_CLIENTES, ['', 'Sin id']]).length === 0,
     'una fila sin id no es una ficha');

  // La migración de los presupuestos de antes de las fichas.
  const pres = [
    { id: 'P1', cliente: 'Ana Soto', email: '', telefono: '912345678', idCliente: '' },
    { id: 'P2', cliente: 'Empresa Nueva', email: 'compras@nueva.cl', telefono: '', idCliente: '' },
    { id: 'P3', cliente: 'Empresa nueva', email: '', telefono: '', idCliente: '' },
    { id: 'P4', cliente: 'Ya vinculado', email: '', telefono: '', idCliente: 'C-0002' },
    { id: 'P5', cliente: '', email: '', telefono: '', idCliente: '' }
  ];
  const m = migrarAClientes(pres, lista, 'jefe', 'hoy');
  ok(m.vinculos.P1 === 'C-0001', 'un presupuesto de un cliente que ya tiene ficha apunta a esa ficha');
  ok(m.nuevos.length === 1 && m.nuevos[0].id === 'C-0003' && m.nuevos[0].nombre === 'Empresa Nueva',
     'uno nuevo crea UNA ficha');
  ok(m.vinculos.P2 === 'C-0003' && m.vinculos.P3 === 'C-0003',
     'y dos presupuestos del mismo cliente quedan en esa misma ficha');
  ok(!('P4' in m.vinculos) && !('P5' in m.vinculos),
     'lo ya vinculado no se toca, y sin nombre no se inventa una ficha');
  ok(migrarAClientes(pres.map((p) => ({ ...p, idCliente: p.idCliente || 'C-0001' })), lista, 'j', 'h')
       .nuevos.length === 0, 'correrla dos veces no duplica');
}

/* ---------- agrupar el calendario por semana ---------- */
// La semana parte en LUNES, que es la convencion chilena y la que ya usa el
// calendario del sitio.
ok(semanaDe('2026-10-24') === '2026-10-19', 'un sabado cae en la semana que empezo el lunes 19');
ok(semanaDe('2026-10-25') === '2026-10-19',
   'y su domingo en la MISMA: un fin de semana no se parte en dos');
ok(semanaDe('2026-10-19') === '2026-10-19', 'el lunes es su propio inicio de semana');
ok(semanaDe('2026-10-26') === '2026-10-26', 'y el lunes siguiente ya es otra');

ok(rangoEnPalabras(['2026-10-24', '2026-10-25']) === '24 – 25 de octubre',
   'un fin de semana se nombra como rango');
ok(rangoEnPalabras(['2026-10-31']) === '31 de octubre', 'un dia solo, sin rango');
ok(rangoEnPalabras(['2026-10-31', '2026-11-01']) === '31 de octubre – 1 de noviembre',
   'y si cruza de mes se nombran los dos, que es cuando no nombrarlos confunde');
ok(rangoEnPalabras([]) === '', 'sin dias no se nombra nada');

/* ---------- la plata que hay que cobrar en la puerta ---------- */
// Se decide por el ESTADO DEL PAGO, no por la modalidad comprada.
ok(!faltaCobrar(r({ estadoPago: 'paid' })), 'una pagada no se cobra de nuevo');
ok(faltaCobrar(r({ estadoPago: 'pending' })), 'una pendiente si');
ok(faltaCobrar(r({ estadoPago: 'partially_paid' })) && ocupaLugar(r({ estadoPago: 'partially_paid' })),
   'una abonada viene, y todavía hay que cobrarle el resto');
ok(pagoEnEspanol('partially_paid') === 'Abonada' && ESTADOS_QUE_VIENEN.includes('partially_paid'),
   'Abonada se dice en español y está entre las que vienen');
ok(pagoPorCobros(100000, 100000).estado === 'paid' && pagoPorCobros(100000, 100000).abonado === null,
   'cobros que cubren el total: Pagada');
ok(pagoPorCobros(100000, 30000).estado === 'partially_paid' && pagoPorCobros(100000, 30000).abonado === 30000,
   'cobros que cubren una parte: Abonada, con lo que entró');
ok(pagoPorCobros(100000, 0).estado === 'pending' && pagoPorCobros(0, 0).estado === 'pending',
   'sin cobros, o sin total: Sin pagar');
ok(!faltaCobrar(r({ estadoPago: 'refunded' })), 'una reembolsada no: ni viene ni paga');
ok(!faltaCobrar(r({ estadoPago: 'cancelled' })), 'ni una cancelada');

// ESTA es la que importa, y es el caso que el proyecto tiene documentado:
// "Pago directo" + "pending" significa que la regla de medios de pago de
// Shopify no aplico y la persona eligio pagar en el local igual.
ok(faltaCobrar(r({ tipoPago: TIPO_PAGO.directo, estadoPago: 'pending' })),
   'un "Pago directo" que quedo PENDIENTE si hay que cobrarlo: mirando la modalidad esa plata no aparecia');

const conPlata = ocupacionDe([
  r({ personas: 2, monto: 88000, estadoPago: 'paid' }),
  r({ personas: 3, monto: 147000, estadoPago: 'pending' }),
  r({ personas: 2, monto: 98000, estadoPago: 'pending', tipoPago: TIPO_PAGO.directo }),
  r({ personas: 4, monto: 200000, estadoPago: 'refunded' }),
  r({ personas: 1, monto: null, estadoPago: 'pending' })
], dia({}));

ok(conPlata.porCobrar === 245000,
   'se suma solo lo pendiente: 147.000 + 98.000, sin lo pagado ni lo reembolsado');
ok(conPlata.sinMonto === 1,
   'y la reserva SIN monto se cuenta aparte: un total que omite filas en silencio es peor');
ok(ocupacionDe([], dia({})).porCobrar === 0, 'un dia sin reservas no tiene nada que cobrar');

ok(enPesos(218000) === '$218.000', 'el monto va en formato chileno');
ok(enPesos(0) === '$0', 'y el cero tambien se escribe');

// El sitio NO puede enterarse de la plata.
const conDinero = paraElSitio([conPlata]);
ok(Object.keys(conDinero[0]).sort().join(',') === 'fecha,pocos,quedan,quedanPagando',
   'agregar plata a la ocupacion NO la filtra al sitio: siguen siendo cuatro campos');

/* ---------- el evento del calendario, portado del Apps Script ---------- */
// El id sale del pedido, asi NO hace falta guardarlo en la planilla. Shopify
// manda orders/updated cada vez que el pedido cambia: sin un id estable,
// cada aviso crearia un evento nuevo y el calendario se llenaria de copias.
ok(idDeEvento('1009') === idDeEvento('1009'),
   'es SIEMPRE el mismo para el mismo pedido: eso es lo que evita los duplicados');
ok(idDeEvento('1009') !== idDeEvento('1010'), 'pedidos distintos, eventos distintos');

// Google solo acepta minusculas de la a a la v, y digitos. Esta prueba
// encontro un error de verdad: el primer intento reemplazaba los caracteres
// invalidos por una "w", que TAMPOCO esta permitida.
for (const id of ['1009', 'MANUAL-123', '', 'Ñandú #7', '0']) {
  ok(/^[a-v0-9]{5,1024}$/.test(idDeEvento(id)),
     `el id de "${id}" cae dentro del alfabeto que Google acepta`);
}

// Y limpiar no puede hacer chocar dos ids distintos: dos reservas
// compartiendo evento es peor que un id ilegible.
ok(idDeEvento('MANUAL-1') !== idDeEvento('MANUAL-2'), 'dos ids manuales parecidos no chocan');
ok(idDeEvento('MANUAL-123') !== idDeEvento('MANUALx123'),
   'ni un caracter invalido se confunde con otro valido');
ok(idDeEvento('1') !== idDeEvento('10'),
   'ni un id corto con uno mas largo, que es donde fallaria un relleno');

/* ---------- lo que se lee en el celular ---------- */
// En el celular se ve el titulo del evento y nada mas, asi que ahi va lo
// que hay que tener en la mano cuando llega la gente.
let ev = eventoDe(r({ personas: 4, nombre: 'Ana Perez', estadoPago: 'pending' }));
ok(ev.summary === '4 personas · Ana Perez · POR COBRAR',
   'el titulo dice cuantos, quien, y que falta cobrarles');

ev = eventoDe(r({ personas: 4, nombre: 'Ana Perez', estadoPago: 'paid' }));
ok(ev.summary === '4 personas · Ana Perez',
   'una pagada NO dice POR COBRAR: el titulo deja de avisar cuando deja de hacer falta');

ev = eventoDe(r({ personas: 1, nombre: '', estadoPago: 'paid' }));
ok(ev.summary === '1 persona · Sin nombre',
   'sin nombre se dice "Sin nombre", y el singular esta bien escrito');

/* ---------- la hora, con la zona por NOMBRE ---------- */
ev = eventoDe(r({ fecha: '2026-11-14' }), '13:00', '18:00');
ok(ev.start.dateTime === '2026-11-14T13:00:00' && ev.end.dateTime === '2026-11-14T18:00:00',
   'empieza y termina en el horario configurado');
ok(ev.start.timeZone === 'America/Santiago',
   'la zona va por NOMBRE y no como desfase: el horario de verano lo resuelve Google y no nosotros');

ev = eventoDe(r({}), '9', '20:30');
ok(ev.start.dateTime.endsWith('T09:00:00') && ev.end.dateTime.endsWith('T20:30:00'),
   'se entiende una hora sin minutos y una con ellos');
ev = eventoDe(r({}), 'a las tres', '');
ok(ev.start.dateTime.endsWith('T13:00:00') && ev.end.dateTime.endsWith('T18:00:00'),
   'y una hora que no se entiende cae en el horario de siempre, no en medianoche');

/* ---------- la descripcion ---------- */
ev = eventoDe(r({ menu: '2 × Tradiciones', monto: 88000, telefono: '+56 9 1111 1111' }));
ok(ev.description.includes('2 × Tradiciones'), 'la descripcion lleva el menu');
ok(ev.description.includes('$88.000'), 'y el monto en formato chileno');
ok(ev.description.includes('+56 9 1111 1111'), 'y el telefono, para llamar desde el evento');
ok(eventoDe(r({ monto: null })).description.includes('sin anotar'),
   'una reserva sin monto lo dice, en vez de mostrar un cero que parece gratis');

/* ---------- el dia privado: abierto para nosotros, no para el sitio ------ */
// Es el dia del evento privado: se vendio entero, hay que verlo en el panel
// con su reserva y su cupo, y NO puede aparecer en el calendario del sitio,
// porque ahi significaria que cualquiera puede comprar un lugar en el
// cumpleanos de otro.
ok(esPrivada('Privada') && esPrivada('privado') && esPrivada('PRIVADA'),
   'se reconoce escrito de varias formas');
ok(esPrivada('Evento privado'), 'y como lo escribiria alguien a mano');
ok(!esPrivada('Abierta') && !esPrivada('Cerrada') && !esPrivada(''),
   'y no se confunde con los otros dos estados');

// LA distincion que importa: privada NO es cerrada.
ok(!estaCerrado(ESTADO_DIA.privada),
   'un dia privado NO esta cerrado: recibe reservas, tiene cupo, hay que cocinar');
ok(estaCerrado(ESTADO_DIA.cerrada), 'cerrada si lo esta');

const privado = ocupacionDe(
  [r({ fecha: '2026-11-18', personas: 40 })],
  dia({ fecha: '2026-11-18', estado: ESTADO_DIA.privada })
);
ok(privado.privada === true, 'la ocupacion lo marca');
ok(privado.bloqueada === false, 'y NO lo marca como bloqueado');
ok(privado.tomadas === 40 && privado.quedan === 20,
   'cuenta sus reservas y su cupo como cualquier otro dia');
ok(privado.semaforo !== 'rojo', 'y su semaforo sale de la ocupacion, no de estar privado');

// Y lo que de verdad hay que garantizar: que el sitio NO lo ofrezca.
ok(paraElSitio([privado]).length === 0,
   'un dia privado NO se le manda al sitio, aunque le queden 20 lugares');

const abierto = ocupacionDe(
  [r({ fecha: '2026-11-21', personas: 40 })],
  dia({ fecha: '2026-11-21', estado: ESTADO_DIA.abierta })
);
ok(paraElSitio([abierto]).length === 1, 'y uno abierto si, para que la prueba signifique algo');
ok(paraElSitio([privado, abierto])[0].fecha === '2026-11-21',
   'mezclados, solo pasa el abierto');

/* ---------- privado exclusivo: el recinto completo ---------------------- */
// El cliente lo separo el 2026-11-02, y la distincion es del negocio: un dia
// privado corriente NO toma el recinto en exclusiva --pueden correr dos
// eventos privados a la vez-- y uno exclusivo si. La pregunta "cabe otro
// evento este dia?" tiene respuestas opuestas, y hasta ahi el panel no tenia
// donde anotarla.
console.log('\nPrivado exclusivo');

ok(esExclusiva('Privada exclusiva') && esExclusiva('privado exclusivo')
   && esExclusiva('EXCLUSIVA') && esExclusiva('Recinto completo'),
   'se reconoce escrito de varias formas');
ok(!esExclusiva(ESTADO_DIA.privada) && !esExclusiva(ESTADO_DIA.abierta)
   && !esExclusiva(ESTADO_DIA.cerrada) && !esExclusiva(''),
   'y un dia privado a secas NO es exclusivo: es justo lo que hay que distinguir');

// LA invariante: un exclusivo ES privado. Con eso, todo lo que ya trataba
// bien a un privado --el recorte para el sitio, el color, el conteo de la
// semana-- lo sigue tratando bien sin tocarse.
ok(esPrivada(ESTADO_DIA.exclusiva),
   'un dia exclusivo tambien es privado: no se ofrece en el sitio');
ok(!estaCerrado(ESTADO_DIA.exclusiva),
   'y NO esta cerrado: recibe reservas, tiene cupo, hay que cocinar');

const exclusivo = ocupacionDe(
  [r({ fecha: '2026-12-05', personas: 40 })],
  dia({ fecha: '2026-12-05', estado: ESTADO_DIA.exclusiva })
);
ok(exclusivo.exclusiva === true && exclusivo.privada === true,
   'la ocupacion marca las dos, nunca exclusiva sola');
ok(exclusivo.bloqueada === false, 'y no lo marca como cerrado');
ok(exclusivo.tomadas === 40 && exclusivo.quedan === 20,
   'cuenta sus reservas y su cupo como cualquier otro dia');
ok(paraElSitio([exclusivo]).length === 0,
   'y el sitio no lo ofrece, igual que un privado');
ok(privado.exclusiva === false,
   'mientras un privado corriente sigue sin ser exclusivo');

// Falla hacia lo menos restrictivo, al revés que estaCerrado(). Un
// exclusivo leido como privado deja cotizar un segundo evento y se descubre
// conversando; un privado leido como exclusivo le marca al socio la fecha
// como tomada y le hace perder una venta sin que nadie se entere.
ok(!ocupacionDe([], dia({ estado: 'Privada con bar' })).exclusiva,
   'lo que no se reconoce queda como privado, no como exclusivo');

// Anotar una reserva a mano abre el dia en privado, NUNCA en exclusivo:
// arrendar el recinto completo es una decision comercial, no el efecto
// secundario de anotar una reserva de telefono.
const cfgExcl = { ...POR_DEFECTO, cupoNormal: 60, horaApertura: '13:00' };
for (const antes of [undefined, dia({ estado: ESTADO_DIA.cerrada }),
                     dia({ capacidad: 0, estado: '' })]) {
  const d = diaParaReservaManual(antes, '2026-12-05', cfgExcl);
  ok(d === null || !esExclusiva(d.estado),
     'anotar una reserva NUNCA deja un dia exclusivo');
}
// Y uno que ya era exclusivo no se degrada a privado por anotarle una
// reserva mas: el segundo nombre de la misma empresa es lo normal.
ok(diaParaReservaManual(
     dia({ fecha: '2026-12-05', capacidad: 60, estado: ESTADO_DIA.exclusiva }),
     '2026-12-05', cfgExcl) === null,
   'ni le quita lo exclusivo a uno que ya lo era');

/* ---------- sin configurar NO es cerrado ---------- */
// Un dia que aparece solo porque tiene reservas no tiene fila en la hoja, y
// le cae un estado vacio. estaCerrado() cierra todo lo que no reconoce --a
// proposito-- asi que con el texto "Sin definir" que se usaba antes, un dia
// que nadie habia tocado salia pintado de rojo como si alguien lo hubiera
// cerrado. Son dos cosas distintas.
const sinTocar = ocupacionDe(
  [r({ fecha: '2026-10-21', personas: 2 })],
  dia({ fecha: '2026-10-21', capacidad: 0, estado: '' })
);
ok(sinTocar.bloqueada === false,
   'un dia sin fila en la hoja NO esta cerrado: esta sin configurar');
ok(sinTocar.privada === false, 'ni privado');
ok(sinTocar.tomadas === 2,
   'y sus reservas se cuentan igual: si no, volverian a quedar invisibles');

// Pero el sitio tampoco lo ofrece, que es la garantia que importa.
ok(paraElSitio([sinTocar]).length === 0,
   'sin cupo definido el sitio no lo ofrece: anotar una reserva a mano no publica nada');

/* ---------- anotar una reserva a mano abre el dia, en PRIVADO ---------- */
// Anotar una reserva para un dia que no esta abierto lo dejaba gris y con
// cupo 0: visible pero inservible. Ahora se abre solo.
//
// SIEMPRE COMO PRIVADO, nunca como publico: abrir un dia al publico es una
// decision comercial --lo ve cualquiera, cualquiera compra-- y no puede ser
// el efecto secundario de anotar una reserva de telefono.
const cfgBase = { ...POR_DEFECTO, cupoNormal: 60, horaApertura: '13:00' };

let nuevo = diaParaReservaManual(undefined, '2026-10-21', cfgBase);
ok(nuevo !== null && nuevo.estado === ESTADO_DIA.privada,
   'un dia que no existe se crea PRIVADO, no publico');
ok(nuevo!.capacidad === 60, 'con el cupo de siempre');
ok(nuevo!.fecha === '2026-10-21', 'y en la fecha que se pidio');

// Un dia cerrado se abre, pero solo para nosotros.
nuevo = diaParaReservaManual(
  dia({ fecha: '2026-10-21', capacidad: 30, estado: ESTADO_DIA.cerrada }),
  '2026-10-21', cfgBase);
ok(nuevo !== null && nuevo.estado === ESTADO_DIA.privada, 'un dia cerrado pasa a privado');
ok(nuevo!.capacidad === 30,
   'y se le RESPETA el cupo que tenia: si alguien puso 30 a proposito, no se pisa con 60');

// Lo que NO puede pasar: que un dia publico deje de serlo, ni al reves.
ok(diaParaReservaManual(
     dia({ fecha: '2026-11-14', capacidad: 60, estado: ESTADO_DIA.abierta }),
     '2026-11-14', cfgBase) === null,
   'un dia abierto y con cupo no se toca: anotar una reserva no lo despublica');
ok(diaParaReservaManual(
     dia({ fecha: '2026-11-14', capacidad: 60, estado: ESTADO_DIA.privada }),
     '2026-11-14', cfgBase) === null,
   'ni uno privado que ya estaba listo');

// Un dia con fila pero sin cupo: se le pone cupo y se le respeta el estado.
nuevo = diaParaReservaManual(
  dia({ fecha: '2026-11-14', capacidad: 0, estado: ESTADO_DIA.abierta }),
  '2026-11-14', cfgBase);
ok(nuevo !== null && nuevo.capacidad === 60, 'se le pone el cupo de siempre');
ok(nuevo!.estado === ESTADO_DIA.abierta,
   'y SIGUE SIENDO PUBLICO: no se le quita al sitio un dia que ya ofrecia');

// Ningun camino puede devolver un dia abierto al publico que no lo fuera.
for (const antes of [undefined,
                     dia({ estado: ESTADO_DIA.cerrada }),
                     dia({ capacidad: 0, estado: '' })]) {
  const despues = diaParaReservaManual(antes, '2026-10-21', cfgBase);
  ok(despues === null || despues.estado !== ESTADO_DIA.abierta,
     'anotar una reserva NUNCA deja un dia abierto al publico');
}

// **Al ganar una cotización, un sábado que no está en el calendario nace
// público** (2026-11-23, lo decidió el cliente), como lo abriría la regla.
// 2026-12-05 es sábado; 2026-12-08, martes.
const ganarSab = diaParaGanar(undefined, '2026-12-05', cfgBase, false);
ok(ganarSab !== null && ganarSab.estado === ESTADO_DIA.abierta && ganarSab.capacidad === 60,
   'al ganar, un sábado que todavía no está en el calendario nace público, con el cupo normal');
ok(diaParaGanar(undefined, '2026-12-05', cfgBase, true)?.estado === ESTADO_DIA.privada,
   'si la cotización es exclusiva, nace privado (después queda exclusivo)');
ok(diaParaGanar(undefined, '2026-12-08', cfgBase, false)?.estado === ESTADO_DIA.privada,
   'un martes sigue naciendo privado');
ok(diaParaGanar(dia({ fecha: '2026-12-05', capacidad: 60, estado: ESTADO_DIA.cerrada }), '2026-12-05', cfgBase, false)
     ?.estado === ESTADO_DIA.privada,
   'un sábado que alguien cerró a propósito se abre solo para nosotros, como antes');
ok(diaParaReservaManual(undefined, '2026-12-05', cfgBase)?.estado === ESTADO_DIA.privada,
   'una reserva anotada a mano en ese sábado sigue creándolo privado');

/* ---------- un dia cerrado desaparece, salvo que tenga gente ---------- */
// Cerrar un dia es decir "este dia no existe para nosotros", asi que
// dejarlo en el calendario ensucia la vista con algo que no hay que hacer.
// Se reabre desde "Agregar fecha", que avisa que esa fecha ya estaba.
//
// El filtro vive en la ruta; esto fija la REGLA que aplica.
const visible = (o: { bloqueada: boolean; tomadas: number }) =>
  !o.bloqueada || o.tomadas > 0;

ok(!visible(ocupacionDe([], dia({ estado: 'Cerrada' }))),
   'un dia cerrado y vacio NO se muestra');
ok(visible(ocupacionDe([], dia({ estado: 'Abierta' }))), 'uno abierto si');
ok(visible(ocupacionDe([], dia({ estado: ESTADO_DIA.privada }))),
   'y uno privado tambien: privado no es cerrado');

// LA excepcion, que es la que importa: hay gente a la que hay que llamar.
const cerradoConGente = ocupacionDe(
  [r({ fecha: '2026-11-14', personas: 8 })],
  dia({ fecha: '2026-11-14', estado: 'Cerrada' })
);
ok(visible(cerradoConGente),
   'un dia cerrado CON reservas si se muestra: esconderlo esconderia a esas personas');
ok(cerradoConGente.tomadas === 8, 'y con sus personas a la vista, para saber a cuantos avisarle');

// Y lo de siempre: cerrado nunca llega al sitio, se vea o no en el panel.
ok(paraElSitio([cerradoConGente]).length === 0,
   'que se vea en el panel no lo devuelve al sitio');

/* ---------- la credencial del panel ---------- */
const basic = (u: string, c: string) => 'Basic ' + Buffer.from(u + ':' + c).toString('base64');

ok(credencialValida(basic('brasas', 'clave-larga'), 'brasas', 'clave-larga'),
   'la credencial correcta pasa');
ok(!credencialValida(basic('brasas', 'otra'), 'brasas', 'clave-larga'), 'clave mala no pasa');
ok(!credencialValida(basic('otro', 'clave-larga'), 'brasas', 'clave-larga'), 'usuario malo no pasa');
ok(!credencialValida('', 'brasas', 'clave-larga'), 'sin cabecera no pasa');
ok(!credencialValida('Bearer abc', 'brasas', 'clave-larga'), 'otro esquema no pasa');
ok(!credencialValida('Basic %%%no-es-base64%%%', 'brasas', 'clave-larga'),
   'base64 invalido no revienta, solo no pasa');
ok(!credencialValida('Basic ' + Buffer.from('sin-dos-puntos').toString('base64'),
   'brasas', 'clave-larga'), 'sin ":" no pasa');

// Una clave puede llevar ":" — por eso se corta en el PRIMERO y no se usa split.
ok(credencialValida(basic('brasas', 'a:b:c'), 'brasas', 'a:b:c'),
   'una clave con dos puntos adentro funciona');

ok(iguales('abc', 'abc') && !iguales('abc', 'abd') && !iguales('abc', 'abcd'),
   'la comparacion distingue contenido y largo');

/* ---------- el equipo: dias de preparacion ---------- */
ok(esPreparacion({ conEquipo: true, abierto: false, personas: 0 }),
   'un dia cerrado con equipo asignado es preparacion');
ok(!esPreparacion({ conEquipo: false, abierto: false, personas: 0 }),
   'un dia cerrado y sin nadie asignado no es nada, no es preparacion');
ok(!esPreparacion({ conEquipo: true, abierto: true, personas: 0 }),
   'un dia abierto sin reservas es un dia flojo, no preparacion');
ok(!esPreparacion({ conEquipo: true, abierto: false, personas: 12 }),
   'y uno cerrado con gente adentro es un evento privado, tampoco');

/* ---------- el equipo: puestos ---------- */
ok(POR_DEFECTO_PUESTOS.length === 11,
   'los once puestos que nombró el cliente, comandero y copero incluidos');
ok(POR_DEFECTO_PUESTOS.some((p) => p.nombre === 'Parrillero')
   && POR_DEFECTO_PUESTOS.some((p) => p.nombre === 'Jefe de turno'),
   'con la parrilla y el jefe de turno, que antes no estaban');
ok(POR_DEFECTO_PUESTOS.every((p) => p.cadaCuantas === 0),
   'y ninguno trae razón puesta: cuántos por comensal es dato del negocio');

const puestos = leerPuestosDe([
  ['Puesto', 'Uno cada N personas'],
  ['Garzón', '10'],
  ['Cocina', ''],
  ['', '5'],                    // sin nombre: no es un puesto
  ['garzon', '4'],              // el mismo de arriba escrito distinto
  ['Barman', 'uno cada 20']     // basura con un número adentro
]);
ok(puestos.length === 3, 'ignora las filas sin nombre y los repetidos');
ok(puestos[0].cadaCuantas === 10, 'lee la razón');
ok(puestos[1].cadaCuantas === 0, 'una razón en blanco es cero, o sea sin poner');
ok(puestos[2].cadaCuantas === 20, 'y rescata el número de un texto escrito a mano');
ok(aEntero('0') === 0 && aEntero('-3') === 0 && aEntero('2,7') === 27,
   'un entero escrito a mano nunca queda negativo');

const idaYVuelta = leerPuestosDe(aFilasPuestos(puestos));
ok(JSON.stringify(idaYVuelta) === JSON.stringify(puestos),
   'los puestos sobreviven la ida y vuelta a filas');
ok(aFilasPuestos([{ nombre: 'Barra', cadaCuantas: 0 }])[1][1] === '',
   'una razón sin poner se escribe en blanco, no como "0"');

/* ---------- el equipo: trabajadores ---------- */
const gente = leerTrabajadoresDe([
  ['Nombre', 'Teléfono', 'Puesto habitual', 'Activo'],
  ['Ana Pérez', '+56 9 1111 1111', 'Garzón', 'Sí'],
  ['Luis Soto', '', 'Cocina', ''],
  ['Pedro Díaz', '', 'Runner', 'No'],
  ['', '+56 9 2222 2222', 'Barra', 'Sí']
]);
ok(gente.length === 3, 'una fila sin nombre no es un trabajador');
ok(gente[1].activo === true,
   'la celda Activo en blanco cuenta como SÍ: existe la fila porque alguien lo agregó');
ok(gente[2].activo === false, 'y un "No" explícito lo da de baja');
ok(esSi('') && esSi('sí') && !esSi('NO') && !esSi('inactivo'),
   'el sí/no aguanta lo que una persona escriba');
ok(JSON.stringify(leerTrabajadoresDe(aFilasTrabajadores(gente))) === JSON.stringify(gente),
   'los trabajadores sobreviven la ida y vuelta a filas');

// **La jornada de preparación** (2026-11-23, lo pidió el cliente): un segundo
// monto en la ficha, que se propone en un día sin público ni reservas.
{
  const conPrep = [{ ...gente[0], pagoJornada: 35000, pagoPreparacion: 25000 }];
  const vuelta = leerTrabajadoresDe(aFilasTrabajadores(conPrep));
  ok(vuelta[0].pagoPreparacion === 25000 && vuelta[0].pagoJornada === 35000,
     'la jornada de preparación sobrevive la ida y vuelta, al final de la fila');
  ok(aFilasTrabajadores(conPrep)[0].at(-2) === 'Pago jornada preparación'
     && aFilasTrabajadores(conPrep)[0].at(-1) === 'Sueldo de contrato',
     'y su columna va al final, con el sueldo de contrato detrás: una planilla vieja se lee igual');
  ok(leerTrabajadoresDe(aFilasTrabajadores(gente))[0].pagoPreparacion === 0,
     'sin ese monto se lee en cero, que es la jornada de siempre');
  // La jornada sigue al estado del día de ahora (2026-12-07).
  ok(jornadaSegunElDia(25000, { pagoJornada: 35000, pagoPreparacion: 25000 }, false) === 35000,
    'jornada: el día ya no es de preparación, el monto de preparación pasa al normal');
  ok(jornadaSegunElDia(25000, { pagoJornada: 35000, pagoPreparacion: 25000 }, true) === 25000,
    'jornada: en un día de preparación no se toca');
  ok(jornadaSegunElDia(40000, { pagoJornada: 35000, pagoPreparacion: 25000 }, false) === 40000,
    'jornada: un monto escrito a mano no se toca');
  ok(jornadaSegunElDia(25000, { pagoJornada: 35000, pagoPreparacion: 0 }, false) === 25000
    && jornadaSegunElDia(25000, null, false) === 25000, 'jornada: sin monto de preparación o sin ficha, nada');
  ok(jornadaPropuesta({ pagoJornada: 35000, pagoPreparacion: 25000 }, true) === 25000,
     'en un día de preparación se propone la jornada de preparación');
  ok(jornadaPropuesta({ pagoJornada: 35000, pagoPreparacion: 25000 }, false) === 35000,
     'en un día público, la de siempre');
  ok(jornadaPropuesta({ pagoJornada: 35000, pagoPreparacion: 0 }, true) === 35000,
     'sin jornada de preparación, también en preparación va la de siempre');
  ok(jornadaPropuesta(null, true) === 0, 'sin ficha no se inventa un monto');
}

/* ---------- el equipo: turnos ---------- */
const ENC_T = [COL_TURNOS.fecha, COL_TURNOS.trabajador, COL_TURNOS.puesto];
const turnos = leerTurnosDe([
  ENC_T,
  ['2026-11-14', 'Ana Pérez', 'Garzón'],
  ['2026-11-14', 'Luis Soto', 'Cocina'],
  ['2026-11-14', 'Pedro Díaz', ''],
  ['2026-11-15', 'Ana Pérez', 'Barra'],
  ['no es fecha', 'Juan', 'Garzón'],
  ['2026-11-14', '', 'Garzón']
]);
ok(turnos.length === 4, 'descarta las filas sin fecha válida y sin nombre');
ok(turnos[2].puesto === '', 'un puesto en blanco sí se lee: viene, sin puesto definido');
ok(turnos[0].fila === 2, 'y cada turno sabe en qué fila está, para poder borrarlo');
{
  const { fila, ...sinFila } = tu({ trabajador: 'Ana', puesto: 'Barra' });
  ok(JSON.stringify(filaTurno(ENC_T, sinFila).slice(0, 3))
     === JSON.stringify(['2026-11-14', 'Ana', 'Barra']), 'un turno se escribe en sus celdas');
}

// Las columnas se buscan por ENCABEZADO, no por posición. Importa porque a
// esta pestaña le van a crecer columnas —asistencia, horas, ajustes— y con
// posiciones fijas agregar una obligaría a migrar las filas ya escritas.
const ENC_REVUELTO = ['Puesto', 'Notas', 'Trabajador', 'Fecha'];
const revueltos = leerTurnosDe([
  ENC_REVUELTO,
  ['Garzón', 'lo que sea', 'Ana Pérez', '2026-11-14']
]);
ok(revueltos.length === 1 && revueltos[0].trabajador === 'Ana Pérez'
   && revueltos[0].puesto === 'Garzón' && revueltos[0].fecha === '2026-11-14',
   'las columnas se encuentran en cualquier orden y con otras de por medio');
const { fila: _sinUsar, ...paraEscribir } = tu({ trabajador: 'Ana', puesto: 'Barra' });
const escrita = filaTurno(ENC_REVUELTO, paraEscribir);
ok(escrita[0] === 'Barra' && escrita[2] === 'Ana' && escrita[3] === '2026-11-14',
   'y al escribir, cada valor cae en SU columna');
ok(escrita[1] === '', 'una columna que no manejamos se escribe vacía, no se desplaza nada');
ok(leerTurnosDe([['Trabajador'], ['Ana']]).length === 0,
   'sin columna de fecha no se inventan turnos');

/* ---------- una persona, un puesto por día ---------- */
const plan = normalizarPlan([
  tu({ trabajador: 'Ana Pérez', puesto: 'Garzón' }),
  tu({ trabajador: 'Luis Soto', puesto: 'Cocina' }),
  tu({ trabajador: 'ANA PÉREZ', puesto: 'Barman' }),
  tu({ trabajador: '  ', puesto: 'Barra' }),
  tu({ fecha: 'cualquier cosa', trabajador: 'Juan', puesto: 'Barra' })
]);
ok(plan.length === 2, 'una persona no puede ocupar dos puestos el mismo día');
ok(plan.find((t) => t.trabajador === 'ANA PÉREZ')?.puesto === 'Barman',
   'y gana la última asignación, que es la que la persona acaba de hacer');
ok(!plan.some((t) => t.trabajador.trim() === ''), 'un nombre en blanco no es un turno');

/* ---------- ¿alcanza el equipo? ---------- */
const conRazon: Puesto[] = [
  { nombre: 'Garzón', cadaCuantas: 10 },
  { nombre: 'Cocina', cadaCuantas: 0 },
  { nombre: 'Barman', cadaCuantas: 40 }
];
ok(sugeridos(conRazon[0], 44) === 5, '44 personas con uno cada 10 son cinco');
ok(sugeridos(conRazon[1], 44) === 0, 'sin razón puesta el panel no opina');
ok(sugeridos(conRazon[0], 0) === 0, 'y con nadie reservado tampoco');

const lineas = planDelDia(turnos, conRazon, '2026-11-14', 44);
ok(lineas.length === 4, 'los tres puestos de la lista más el que no estaba en ella');
ok(lineas[0].asignados.length === 1 && lineas[0].faltan === 4,
   'un garzón para 44 personas: faltan cuatro');
ok(lineas[1].faltan === 0, 'el puesto sin razón nunca dice que falta gente');
ok(lineas[3].puesto === 'Sin puesto',
   'el turno sin puesto igual se muestra: hay alguien asignado a trabajar');
ok(planDelDia(turnos, conRazon, '2026-11-14', 44).every((l) => Array.isArray(l.asignados)),
   'un puesto vacío aparece igual: es justo el que hay que ver');

const resumen = resumenEquipo(turnos, conRazon, '2026-11-14', 44);
ok(resumen.total === 3, 'tres personas asignadas ese día');
ok(resumen.porPuesto.length === 3, 'y el resumen de la tarjeta omite los puestos vacíos');
ok(resumen.faltan === 4 + 2,
   'suma lo que falta en TODOS los puestos con razón: 4 garzones y 2 barman');
ok(resumenEquipo(turnos, conRazon, '2026-12-25', 44).total === 0,
   'un día sin nadie asignado no toma turnos de otro día');

// **Un día que ya pasó no avisa que falta gente** (2026-12-08, lo pidió el cliente).
ok(resumenEquipo(turnos, conRazon, '2026-11-14', 44, '2026-11-15').faltan === 0
   && resumenEquipo(turnos, conRazon, '2026-11-14', 44, '2026-11-15').faltantes.length === 0,
   'un día pasado no dice que faltan: ya no se puede sumar a nadie');
ok(resumenEquipo(turnos, conRazon, '2026-11-14', 44, '2026-11-14').faltan === 6,
   'hoy sí avisa: todavía se puede llamar a alguien');
ok(resumenEquipo(turnos, conRazon, '2026-11-14', 44, '2026-11-15').total === 3
   && planDelDia(turnos, conRazon, '2026-11-14', 44, '2026-11-15')[0].asignados.length === 1,
   'y lo asignado se sigue viendo igual');

/* ---------- quién quedó sin ficha ---------- */
const equipo: Trabajador[] = [
  { nombre: 'Ana Pérez', telefono: '', puesto: 'Garzón', activo: true, token: '',
    modalidad: MODALIDAD.porTurno, pagoJornada: 0, valorHora: 0, propina: true, banco: bancoVacio(), porConfirmar: '', pagoPreparacion: 0 },
  { nombre: 'luis soto', telefono: '', puesto: 'Cocina', activo: true, token: '',
    modalidad: MODALIDAD.porTurno, pagoJornada: 0, valorHora: 0, propina: true, banco: bancoVacio(), porConfirmar: '', pagoPreparacion: 0 }
];
const huerfanos = sinFicha(turnos, equipo);
ok(huerfanos.length === 1 && huerfanos[0] === 'Pedro Díaz',
   'avisa de quien tiene turnos y no está en la lista: pasa al renombrar a alguien');
ok(sinFicha(turnos, []).length === 3, 'sin lista de trabajadores, todos quedan sin ficha');
ok(!sinFicha([tu({ trabajador: 'LUIS SOTO', puesto: 'Cocina' })], equipo).length,
   'y no se queja por mayúsculas ni tildes');


/* ---------- los tres roles ---------- */
const CREDENCIALES = {
  adminUsuario: 'jefe', adminClave: 'clave-del-jefe',
  encargadoUsuario: 'turno', encargadoClave: 'clave-del-turno'
};
ok(rolDe(basic('jefe', 'clave-del-jefe'), CREDENCIALES) === ROL.admin,
   'la credencial del administrador da admin');
ok(rolDe(basic('turno', 'clave-del-turno'), CREDENCIALES) === ROL.encargado,
   'la del encargado da encargado');
ok(rolDe(basic('jefe', 'clave-del-turno'), CREDENCIALES) === ROL.ninguno,
   'cruzar usuario y clave no da ningún rol');
ok(rolDe('', CREDENCIALES) === ROL.ninguno, 'sin cabecera, ningún rol');

// **Falla cerrando.** Un rol al que le falta el usuario o la clave NO existe:
// si el blanco pasara, dejar una variable sin configurar abriría la puerta en
// vez de cerrarla, que es exactamente al revés de lo que hay que hacer.
ok(rolDe(basic('', ''), { adminUsuario: '', adminClave: '' }) === ROL.ninguno,
   'credenciales en blanco no abren nada');
ok(rolDe(basic('turno', 'clave-del-turno'),
   { adminUsuario: 'jefe', adminClave: 'clave-del-jefe' }) === ROL.ninguno,
   'sin encargado configurado, su credencial no sirve');
ok(rolDe(basic('jefe', ''), { adminUsuario: 'jefe', adminClave: '' }) === ROL.ninguno,
   'un rol con la clave vacía tampoco existe');

const delEntorno = credencialesDelEntorno({
  PANEL_USUARIO: 'a', PANEL_CLAVE: 'b',
  PANEL_ENCARGADO_USUARIO: 'c', PANEL_ENCARGADO_CLAVE: 'd'
});
ok(delEntorno.adminUsuario === 'a' && delEntorno.encargadoClave === 'd',
   'las variables de entorno se leen con los nombres de siempre');
ok(credencialesDelEntorno({}).adminUsuario === undefined,
   'un entorno vacío no inventa credenciales');

/* ---------- quién puede qué ---------- */
ok(puede(ROL.admin, 'configurar') && puede(ROL.admin, 'puestos') &&
   puede(ROL.admin, 'links') && puede(ROL.admin, 'mantencion'),
   'el administrador puede todo lo reservado');
ok(puede(ROL.encargado, 'reservas') && !puede(ROL.encargado, 'dias') && puede(ROL.encargado, 'operarDia') &&
   puede(ROL.encargado, 'equipo') && puede(ROL.encargado, 'ver'),
   'el encargado hace el día a día y anota reservas, pero no agrega ni edita fechas (2026-11-12)');
ok(!puede(ROL.encargado, 'configurar') && !puede(ROL.encargado, 'puestos') &&
   !puede(ROL.encargado, 'links') && !puede(ROL.encargado, 'mantencion'),
   'pero no toca precios, puestos ni mantención, ni apaga un link');

// **La planilla semanal es del encargado** (2026-10-29): mandarla, crear su
// link y renovarlo cuando alguien deja el equipo. Lo que no tiene es
// `links`, que es lo que apaga la planilla del todo y administra los links
// personales de cada trabajador. Las dos cosas juntas son la prueba.
ok(puede(ROL.encargado, 'planilla') && !puede(ROL.encargado, 'links'),
   'el encargado manda y renueva la planilla, pero no la apaga');
// **Y desde el 2026-11-23, lo mismo con el link personal** (lo pidió el
// cliente: *"agregar enviar link personal a encargado de turno"*): lo crea,
// lo copia y lo renueva (`enviarLink`), y quitarlo sigue en `links`.
ok(puede(ROL.encargado, 'enviarLink') && puede(ROL.operaciones, 'enviarLink')
   && puede(ROL.pagos, 'enviarLink') && puede(ROL.gerencia, 'enviarLink') && puede(ROL.admin, 'enviarLink'),
   'los dos encargados, pagos, la gerencia y el administrador le mandan su link personal a alguien del equipo');
ok(!puede(ROL.vendedor, 'enviarLink') && !puede(ROL.anfitrion, 'enviarLink'),
   'el vendedor y la anfitriona no: no ven al equipo');
ok(NO_SE_LEE_CON_GERENCIA.includes('enviarLink'),
   'la vista gerencia no da links: es acceso, no información');
// El de operaciones tiene todo lo del de turno, más lo suyo: así lo
// describe su rol (`roles.ts`). Darle algo solo al de turno lo dejaba al revés.
ok((Object.keys(PERMISOS) as Accion[]).every((a) => !puede(ROL.encargado, a) || puede(ROL.operaciones, a)),
   'el encargado de operaciones puede todo lo del encargado de turno');
ok(puede(ROL.admin, 'planilla'), 'y el administrador también la manda');
// Quien paga TAMBIÉN la manda, desde el 2026-11-01: tiene todo lo del
// encargado. El trabajador no — su acceso no pasa por la tabla de permisos.
ok(puede(ROL.pagos, 'planilla'), 'y quien paga también, que ahora opera como el encargado');
ok(!puede(ROL.trabajador, 'planilla'), 'el trabajador no: su acceso es su link personal');

// El trabajador no figura en NINGUNA fila de la tabla, y eso es el punto:
// no hay una sola acción del panel que pueda ejecutar. Entra por su link.
const acciones = Object.keys(PERMISOS) as Accion[];
ok(acciones.every((a) => !puede(ROL.trabajador, a)),
   'el trabajador no puede ninguna acción del panel');
ok(acciones.every((a) => !puede(ROL.ninguno, a)),
   'y quien no se identificó, tampoco');
ok(acciones.every((a) => puede(ROL.admin, a)),
   'el administrador sí puede todas: si alguna se le escapara, quedaría una parte sin dueño');

/* ---------- el link personal ---------- */
const t1 = nuevoToken(), t2 = nuevoToken();
ok(t1 !== t2, 'dos tokens seguidos no son iguales');
ok(t1.length >= 32, 'y son largos: 24 bytes en base64');
ok(/^[A-Za-z0-9_-]+$/.test(t1), 'solo caracteres que sobreviven a una URL');

const conAcceso: Trabajador[] = [
  { nombre: 'Ana Pérez', telefono: '', puesto: 'Garzón', activo: true, token: 'token-de-ana', modalidad: MODALIDAD.porTurno, pagoJornada: 0, valorHora: 0, propina: true, banco: bancoVacio(), porConfirmar: '', pagoPreparacion: 0 },
  { nombre: 'Luis Soto', telefono: '', puesto: 'Cocina', activo: true, token: '', modalidad: MODALIDAD.porTurno, pagoJornada: 0, valorHora: 0, propina: true, banco: bancoVacio(), porConfirmar: '', pagoPreparacion: 0 },
  { nombre: 'Pedro Díaz', telefono: '', puesto: 'Runner', activo: false, token: 'token-de-pedro', modalidad: MODALIDAD.porTurno, pagoJornada: 0, valorHora: 0, propina: true, banco: bancoVacio(), porConfirmar: '', pagoPreparacion: 0 }
];
ok(trabajadorPorToken(conAcceso, 'token-de-ana')?.nombre === 'Ana Pérez',
   'el token encuentra a su dueño');
ok(trabajadorPorToken(conAcceso, 'otra-cosa') === undefined, 'uno inventado no encuentra a nadie');

// Si el vacío calzara, entrar a /mi/ sin nada detrás abriría la ficha de
// alguien. Es el agujero que se descubre tarde.
ok(trabajadorPorToken(conAcceso, '') === undefined, 'un token vacío no encuentra a nadie');
ok(trabajadorPorToken(conAcceso, '   ') === undefined, 'ni uno de puros espacios');
ok(trabajadorPorToken(conAcceso, undefined) === undefined, 'ni uno que no vino');

// Dar de baja a alguien tiene que cerrarle la puerta: si no, seguiría viendo
// la planificación después de irse.
ok(trabajadorPorToken(conAcceso, 'token-de-pedro') === undefined,
   'un trabajador dado de baja no entra aunque conserve su token');
ok(trabajadorPorToken(conAcceso, 'TOKEN-DE-ANA') === undefined,
   'el token distingue mayúsculas: es una credencial, no un nombre');

// ===== El sueldo de contrato y ¿desde cuándo? (2026-11-28) =====
{
  const E = await import('./equipo.ts');
  ok(E.finesDeMes('2026-11-01', '2026-11-30').join() === '2026-11-30' && E.finesDeMes('2026-11-09', '2026-11-15').length === 0
     && E.finesDeMes('2026-11-15', '2027-01-31').join() === '2026-11-30,2026-12-31,2027-01-31', 'los fines de mes de un periodo');
  const tur = (fecha: string, modalidad: string, extra = {}) => ({ fecha, trabajador: 'Felipe Lopez', puesto: 'Comandero', asistencia: 'Sí',
    modalidad, propina: 0, pagoJornada: 40000, horasExtra: 0, valorHora: 0, ajustes: [], fila: 2, ...extra }) as unknown as import('./equipo.ts').Turno;
  const ficha = { nombre: 'Felipe Lopez', modalidad: 'Contratado', activo: true, sueldoContrato: 600000 };
  const base = E.informeDelPeriodo([tur('2026-11-16', 'Contratado')], '2026-11-01', '2026-11-30');
  const conC = E.sumarSueldosDeContrato(base, [ficha], [tur('2026-11-16', 'Contratado')], '2026-11-01', '2026-11-30');
  ok(conC[0].contrato === 600000 && conC[0].total === 600000, 'el mes de un contratado suma su sueldo de contrato, sin la jornada');
  ok(!E.sumarSueldosDeContrato(base, [ficha], [], '2026-11-09', '2026-11-15')[0]?.contrato, 'una semana sin fin de mes no lo suma');
  const sinTurnos = E.sumarSueldosDeContrato([], [ficha], [], '2026-11-01', '2026-11-30');
  ok(sinTurnos.length === 1 && sinTurnos[0].total === 600000, 'sin turnos en el mes aparece igual, con su sueldo');
  ok(!E.sumarSueldosDeContrato([], [ficha], [tur('2026-11-16', 'Por turno')], '2026-11-01', '2026-11-30').length,
     'un mes cuyo último turno fue por turno no suma sueldo de contrato');
  ok(!E.sumarSueldosDeContrato([], [{ ...ficha, activo: false }], [], '2026-11-01', '2026-11-30').length, 'desactivado, sin turnos, no suma');
  const tabla = [[...Object.values(E.COL_TURNOS)],
    ['2026-11-02', 'Felipe Lopez', 'Comandero', 'Sí', 'Por turno', '', '40000'],
    ['2026-11-16', 'Felipe Lopez', 'Comandero', 'Sí', 'Por turno', '', '40000'],
    ['2026-11-16', 'Otra', 'Garzón', 'Sí', 'Por turno', '', '35000']];
  const pagos = [{ quien: 'Felipe Lopez', desde: '2026-11-02', hasta: '2026-11-08', concepto: 'Sueldo' }];
  const c = E.cambioDeModalidad(tabla, 'Felipe Lopez', '2026-11-01', 'Contratado', 40000, pagos);
  ok(c.dias.length === 2 && c.dias[0].pagado && !c.dias[1].pagado && c.dias[1].antes === 40000 && c.dias[1].despues === 0,
     '¿desde cuándo?: los dos días, el pagado marcado y el otro baja la jornada');
  ok(c.celdas.length === 1 && c.celdas[0].fila === 3 && c.celdas[0].valor === 'Contratado', 'solo se escribe el día que no se pagó');
  ok(E.cambioDeModalidad(tabla, 'Felipe Lopez', '2026-11-10', 'Contratado', 40000, []).dias.length === 1, 'desde una fecha, solo desde ahí');
}

// ===== A la carta en la reserva y la mesa (2026-11-28) =====
{
  const M = await import('./mesa.ts');
  ok(M.sinCarta('2 × Tradiciones + 3 × A la carta') === '2 × Tradiciones' && M.cartaDeLaReserva('2 × Tradiciones + 3 × A la carta') === 3,
     'a la carta de la reserva cuenta gente pero no va a la cocina');
  ok(M.menuEnLaMesa({ personas: 5, menu: '2 × Tradiciones + 3 × A la carta', agregados: '1 × Niños + 2 × A la carta' }) === '2 × Tradiciones + 1 × Niños',
     'lo que se sirve: los menús de la reserva y los agregados, sin a la carta');
}

// ===== El show de quien come a la carta y el canje (2026-11-28) =====
{
  const M = await import('./mesa.ts');
  const P = await import('./pagos.ts');
  const s = M.showAparte('2|15000');
  ok(s?.cuantos === 2 && s?.precio === 15000 && M.totalShow(s) === 30000, 'show a la carta: cuántos y a cuánto');
  ok(M.showAparte('') === null && M.showAparte('0|15000') === null && M.textoShowAparte(null) === '', 'sin nadie que lo vea, no hay show');
  ok(M.textoShowAparte(M.showAparte({ cuantos: 3.4, precio: -5 })) === '3|0', 'se limpia: redondeado y sin precio negativo');
  ok(M.fraseShow(s) === '🐎 Cobrar show · 2 × $15.000', 'la frase para quien cobra');
  ok(P.esCanje({ estadoPago: 'paid', notaPago: 'Canje · influencer' }) && !P.esCanje({ estadoPago: 'pending', notaPago: 'Canje' })
     && !P.esCanje({ estadoPago: 'paid', notaPago: 'Transferencia' }), 'canje: pagada con la nota Canje');
  const canje = comoIngresar({ id: 'MANUAL-1', menu: '2 × A la carta', tipoPago: '', estadoPago: 'paid', monto: null,
    personas: 2, notaPago: 'Canje', showAparte: '2|15000' }, []);
  ok(canje?.titulo === 'Canje · ingrésalo sin cobro' && canje.lineas.some((l) => l.startsWith('🐎 Cobrar show · 2')),
     'en Fudo, el canje va sin cobro y el show se cobra');
  const porPagar = comoIngresar({ id: 'MANUAL-2', menu: '3 × A la carta', tipoPago: '', estadoPago: 'pending', monto: 30000,
    personas: 3, showAparte: '2|15000' }, []);
  ok(!!porPagar?.lineas.some((l) => l.startsWith('🐎 Cobrar show')), 'por pagar, también dice que cobre el show');
}

// ===== El precio escrito de un menú se guarda y lo usa Fudo (2026-11-29) =====
{
  const M = await import('./mesa.ts');
  ok(M.textoPrecios(M.leerPrecios('Tradiciones=44000|Niños=15000')) === 'Tradiciones=44000|Niños=15000',
     'precios anotados: se leen y se escriben igual');
  ok(M.textoPrecios(M.leerPrecios('A la carta=5000|x<y=3|Pequeños=-1|Lo Pirque=55000.4')) === 'Lo Pirque=55000',
     'precios anotados: sin a la carta, sin símbolos ni negativos, redondeados');
  ok(M.precioEnLaReserva({ Tradiciones: 44000 }, 'tradiciones', 49000) === 44000
     && M.precioEnLaReserva({}, 'Tradiciones', 49000) === 49000, 'el escrito manda; sin él, el de la lista');
  // El ✎ del precio de un menú (2026-11-29): lo que se escribe, en pesos.
  ok(M.montoDeMenu('44.000') === 44000 && M.montoDeMenu('$ 44.000') === 44000 && M.montoDeMenu('44000') === 44000,
    'el precio escrito con puntos o con el signo peso');
  ok(M.montoDeMenu('44') === 44000 && M.montoDeMenu('19') === 19000 && M.montoDeMenu('999') === 999000
    && M.montoDeMenu('1000') === 1000, 'un número bajo 1.000 se lee en miles: 19 es $19.000');
  ok(M.montoDeMenu('0') === 0 && M.montoDeMenu('') === null && M.montoDeMenu('  ') === null
    && M.montoDeMenu('abc') === null && M.montoDeMenu('-5') === null && M.montoDeMenu(null) === null,
    'cero es gratis; vacío, letras o negativo no son un precio');
  ok(M.montoDeMenu('60.000.000') === null && M.montoDeMenu('50.000.000') === 50000000,
    'un precio sobre el tope no se acepta');
  // Un 19 que quedó guardado antes de leer los miles se lee como $19.000.
  const viejos = M.leerPrecios('Niños=19|Tradiciones=44000|Pequeños=0');
  ok(viejos['Niños'] === 19000 && viejos.Tradiciones === 44000 && viejos['Pequeños'] === 0,
    'un precio guardado bajo 1.000 se lee en miles; el cero sigue siendo cero');
  ok(M.textoPrecios(viejos) === 'Niños=19000|Tradiciones=44000|Pequeños=0', 'y al guardar de nuevo queda escrito en pesos');
  ok(M.precioDeLista({ 'Niños': 24000, Tradiciones: 49000 }, 'ninos') === 24000
    && M.precioDeLista({ Tradiciones: 49000 }, 'Sommelier') === 0
    && M.precioEnLaReserva({ 'Niños': 19000 }, 'NINOS', 24000) === 19000,
    'el precio de un menú se busca sin mirar mayúsculas ni tildes');
  const carta = [{ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 }] as never;
  const anotada = comoIngresar({ id: 'MANUAL-9', menu: '4 × Tradiciones', tipoPago: '', estadoPago: 'pending', monto: 176000,
    personas: 4, precios: 'Tradiciones=44000', agregados: '1 × Tradiciones' }, carta);
  ok(!!anotada && anotada.lineas.includes('4 × Tradiciones a $44.000 · precio anotado')
     && anotada.lineas.includes('Total a cobrar: $176.000')
     && anotada.lineas.some((l) => l.startsWith('+ 1 × Tradiciones a $44.000')),
     'Fudo cobra el precio que se escribió en la reserva, no el de la carta (44 y no 49)');
  const shopify = comoIngresar({ id: '6512345', menu: '4 × Tradiciones', tipoPago: 'Solo reserva', estadoPago: 'pending', monto: 196000,
    personas: 4, precios: 'Tradiciones=44000' }, carta);
  // **Desde el 2026-11-29, también en una de Shopify por pagar** (lo decidió el cliente).
  ok(!!shopify && shopify.lineas.includes('4 × Tradiciones a $44.000 · precio anotado')
     && shopify.lineas.includes('Total a cobrar: $176.000') && shopify.titulo === 'Solo reserva · cobra el precio anotado',
     'en una de Shopify por pagar, Fudo cobra el precio anotado');
  const shopifyPagada = comoIngresar({ id: '6512346', menu: '4 × Tradiciones', tipoPago: 'Pago directo', estadoPago: 'paid', monto: 176000,
    personas: 4, precios: 'Tradiciones=30000' }, carta);
  ok(!!shopifyPagada && shopifyPagada.lineas.includes('4 × Tradiciones · pago directo')
     && !shopifyPagada.lineas.some((l) => l.includes('Total')), 'una de Shopify ya pagada no se toca: su menú no se cobra');
  ok(!!anotada && anotada.lineas.includes('Total con lo agregado: $220.000'),
     'con gente agregada, Fudo da un solo total: lo de la reserva más lo agregado');

  // **¿Quiénes llegaron y qué comen?** (2026-11-29): reemplaza, no suma.
  const R = '1 × Niños + 7 × Tradiciones';
  const ll = (real: string) => M.llegadaDe(R, M.leerAgregados(real));
  ok(ll(R).tipo === 'igual' && ll(R).personas === 8 && ll(R).agregados === '' && ll(R).menuReal === '',
     'llegó lo reservado: no cambia nada');
  const cambio = ll('2 × Niños + 6 × Tradiciones');
  ok(cambio.tipo === 'cambio' && cambio.personas === 8 && cambio.agregados === ''
     && cambio.menuReal === '2 × Niños + 6 × Tradiciones' && cambio.frase.includes('no se suma nadie'),
     'el mismo grupo con otra composición queda en 8, no en 16: es el menú real, sin agregados');
  const mas = ll('3 × Niños + 7 × Tradiciones + 1 × A la carta');
  ok(mas.tipo === 'mas' && mas.personas === 11 && mas.agregados === '2 × Niños + 1 × A la carta' && mas.menuReal === '',
     'gente de más sin nadie de menos: los de más van como agregados');
  const menos = ll('1 × Niños + 5 × Tradiciones');
  ok(menos.tipo === 'menos' && menos.personas === 6 && menos.agregados === '' && menos.menuReal === '',
     'llegaron menos: la reserva no cambia, se avisa');
  const masYCambio = ll('3 × Niños + 6 × Tradiciones');
  ok(masYCambio.tipo === 'cambio' && masYCambio.personas === 9 && masYCambio.menuReal === '3 × Niños + 6 × Tradiciones',
     'más gente y otra composición: lo que llegó, entero');
  ok(M.montoDeMenus('2 × Tradiciones + 1 × Niños + 1 × A la carta', { Tradiciones: 49000, 'Niños': 24000 }, { tradiciones: 44000 }) === 112000
     && M.montoDeMenus('1 × Sommelier', { Tradiciones: 49000 }, {}) === null
     && M.montoDeMenus('2 × Sommelier', {}, { Sommelier: 0 }) === 0,
     'el monto de los menús usa el precio escrito, o el de la lista; sin precio no se calcula');
}

const conToken = leerTrabajadoresDe(aFilasTrabajadores(conAcceso));
ok(JSON.stringify(conToken) === JSON.stringify(conAcceso.map((t) => ({ ...t, sueldoContrato: t.sueldoContrato ?? 0 }))),
   'el token sobrevive la ida y vuelta a filas');
ok(leerTrabajadoresDe([['Nombre', 'Teléfono', 'Puesto habitual', 'Activo'],
                       ['Ana', '', 'Garzón', 'Sí']])[0].token === '',
   'una planilla vieja, sin la columna, se lee con todos sin acceso');

/* ---------- los turnos de una persona ---------- */
const agenda: Turno[] = [
  tu({ fecha: '2026-11-15', trabajador: 'Ana Pérez', puesto: 'Barra', fila: 3 }),
  tu({ fecha: '2026-11-14', trabajador: 'ana perez', puesto: 'Garzón', fila: 2 }),
  tu({ fecha: '2026-11-01', trabajador: 'Ana Pérez', puesto: 'Garzón', fila: 4 }),
  tu({ fecha: '2026-11-14', trabajador: 'Luis Soto', puesto: 'Cocina', fila: 5 })
];
const deAna = turnosDe(agenda, 'Ana Pérez', '2026-11-10');
ok(deAna.length === 2, 'solo los suyos, y solo de la fecha en adelante');
ok(deAna[0].fecha === '2026-11-14' && deAna[1].fecha === '2026-11-15', 'ordenados por fecha');
ok(turnosDe(agenda, 'ANA PEREZ', '2026-11-10').length === 2,
   'el nombre se compara sin mayúsculas ni tildes, como el resto del panel');
ok(turnosDe(agenda, 'Ana Pérez', '2026-11-14')[0].fecha === '2026-11-14',
   'el día de hoy cuenta: un turno de hoy todavía no pasó');
ok(turnosDe(agenda, 'Nadie', '2026-01-01').length === 0, 'alguien sin turnos no recibe los de otro');


/* ---------- la sesión firmada ---------- */
const SECRETO_SESION = 'un-secreto-cualquiera';
const AHORA = 1_800_000_000;

const token = await firmarSesion({ usuario: 'Ana Pérez', rol: ROL.encargado }, SECRETO_SESION, AHORA);
const abierta = await leerSesion(token, SECRETO_SESION, AHORA);
ok(abierta?.usuario === 'Ana Pérez', 'la sesión conserva el nombre');
ok(abierta?.rol === ROL.encargado, 'y el rol');
ok(abierta?.expira === AHORA + DURACION_SESION, 'caduca a los siete días');

// Lo que protege la firma no es que el token sea ilegible —no lo es— sino
// que nadie pueda CAMBIARLO. Un encargado que se ascienda a admin editando
// el payload tiene que rebotar.
const [payload] = token.split('.');
const falsificado = btoa(JSON.stringify({ usuario: 'Ana Pérez', rol: 'admin',
                                          expira: AHORA + 1000 }))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
ok(await leerSesion(`${falsificado}.${token.split('.')[1]}`, SECRETO_SESION, AHORA) === null,
   'cambiarse el rol a mano invalida la firma');
ok(await leerSesion(`${payload}.firmafalsa`, SECRETO_SESION, AHORA) === null, 'una firma inventada no pasa');
ok(await leerSesion(token, 'otro-secreto', AHORA) === null, 'otro secreto no la abre');
ok(await leerSesion(token, '', AHORA) === null, 'sin secreto no se abre nada');
ok(await leerSesion('', SECRETO_SESION, AHORA) === null, 'una cookie vacía no es una sesión');
ok(await leerSesion('sin-punto', SECRETO_SESION, AHORA) === null, 'ni un texto cualquiera');
ok(await leerSesion('%%%.%%%', SECRETO_SESION, AHORA) === null, 'ni base64 roto: no revienta, no pasa');

ok(await leerSesion(token, SECRETO_SESION, AHORA + DURACION_SESION + 1) === null,
   'una sesión caducada deja de valer');
ok(await leerSesion(token, SECRETO_SESION, AHORA + DURACION_SESION - 1) !== null,
   'y un segundo antes todavía vale');

/* ---------- ver como (2026-11-12): el administrador mira como otro rol ---------- */
{
  const como = await leerSesion(await firmarSesion({ usuario: 'jefe', rol: ROL.admin, como: 'vendedor' },
    SECRETO_SESION, AHORA), SECRETO_SESION, AHORA);
  ok(como?.rol === 'vendedor' && como?.rolReal === 'admin' && como?.usuario === 'jefe',
     'un administrador mirando como vendedor: el panel obedece al vendedor y recuerda que es admin');
  const intruso = await leerSesion(await firmarSesion({ usuario: 'Vero', rol: ROL.vendedor, como: 'encargado' },
    SECRETO_SESION, AHORA), SECRETO_SESION, AHORA);
  ok(intruso?.rol === 'vendedor' && !intruso?.rolReal,
     'una cuenta que no es admin no puede "ver como": sigue con su rol');
  const inventado = await leerSesion(await firmarSesion({ usuario: 'jefe', rol: ROL.admin, como: 'dueño' },
    SECRETO_SESION, AHORA), SECRETO_SESION, AHORA);
  ok(inventado?.rol === 'admin' && !inventado?.rolReal, 'un rol inventado se ignora y queda como admin');
  const conGerencia = await leerSesion(await firmarSesion({ usuario: 'jefe', rol: ROL.admin, como: 'pagos', gerencia: true },
    SECRETO_SESION, AHORA), SECRETO_SESION, AHORA);
  ok(conGerencia?.rol === 'pagos' && conGerencia?.gerencia === false,
     'mirando como otro rol se ve ese rol tal cual, sin la vista gerencia');
  // La vista dura como máximo una hora, y recuerda cuándo vencía la de admin.
  const vista = await firmarSesion({ usuario: 'jefe', rol: ROL.admin, como: 'anfitrion' }, SECRETO_SESION, AHORA);
  const leida = await leerSesion(vista, SECRETO_SESION, AHORA);
  ok(leida?.expira === AHORA + DURACION_VER_COMO && leida?.expiraReal === AHORA + DURACION_SESION,
     'un "ver como" vence a la hora y guarda cuándo vencía la sesión de administrador');
  ok(await leerSesion(vista, SECRETO_SESION, AHORA + DURACION_VER_COMO + 1) === null,
     'pasada la hora, la vista se cierra: hay que entrar de nuevo, no vuelve sola a admin');
  const corta = await leerSesion(await firmarSesion({ usuario: 'jefe', rol: ROL.admin, como: 'vendedor' },
    SECRETO_SESION, AHORA, 600), SECRETO_SESION, AHORA);
  ok(corta?.expira === AHORA + 600, 'si a la sesión le quedaban 10 minutos, la vista no la alarga');
  const normal = await leerSesion(await firmarSesion({ usuario: 'jefe', rol: ROL.admin }, SECRETO_SESION, AHORA),
    SECRETO_SESION, AHORA);
  ok(normal?.expira === AHORA + DURACION_SESION && normal?.expiraReal === undefined,
     'sin "ver como", la sesión de administrador sigue durando lo de siempre');
}

const sinRol = await firmarSesion({ usuario: 'Ana', rol: '' }, SECRETO_SESION, AHORA);
ok(await leerSesion(sinRol, SECRETO_SESION, AHORA) === null,
   'una sesión sin rol no sirve, aunque esté bien firmada');

ok(secretoDeSesion({ SESION_SECRETO: 'propio', PANEL_CLAVE: 'otra' }) === 'propio',
   'manda SESION_SECRETO cuando existe');
ok(secretoDeSesion({ PANEL_CLAVE: 'la-clave' }) === 'sesion:la-clave',
   'sin ella se deriva de PANEL_CLAVE, para no dejar a nadie afuera en el primer despliegue');
ok(secretoDeSesion({}) === '', 'y sin ninguna de las dos no hay con qué firmar: el panel se cierra');

/* ---------- la cookie ---------- */
ok(cookieDe('a=1; sesion=abc; b=2', 'sesion') === 'abc', 'encuentra la cookie entre otras');
ok(cookieDe('sesion=abc', 'otra') === '', 'y no devuelve la equivocada');
ok(cookieDe('', 'sesion') === '' && cookieDe(null, 'sesion') === '',
   'sin cabecera no hay cookie');
ok(cookieDe('sesion=a%20b', 'sesion') === 'a b', 'desescapa el valor');
ok(cookieDe('sesionista=no; sesion=si', 'sesion') === 'si',
   'un nombre que EMPIEZA igual no cuenta como la cookie');

/* ---------- las contraseñas ---------- */
const huella = hashDeClave('tres-palabras-pegadas');
ok(huella.startsWith('scrypt$'), 'la huella dice con qué se hizo');
ok(!huella.includes('tres-palabras-pegadas'), 'y no contiene la contraseña');
ok(claveCalza('tres-palabras-pegadas', huella), 'la contraseña correcta calza');
ok(!claveCalza('tres-palabras-pegada', huella), 'una letra menos no calza');
ok(hashDeClave('misma-clave') !== hashDeClave('misma-clave'),
   'dos huellas de la misma clave son distintas: cada una lleva su sal');

// El vacío nunca abre: una cuenta sin clave puesta no es una cuenta que se
// abre con nada, es una cuenta que todavía no se puede usar.
ok(!claveCalza('', huella), 'una contraseña vacía no calza');
ok(!claveCalza('lo-que-sea', ''), 'una cuenta sin huella no se abre con nada');
ok(!claveCalza('lo-que-sea', 'basura'), 'una huella con formato raro tampoco');
ok(!claveCalza('lo-que-sea', 'scrypt$sal$'), 'ni una a medio escribir');
ok(LARGO_MINIMO_CLAVE >= 12, 'el mínimo es el único freno real al ensayo y error');

/* ---------- las cuentas ---------- */
const cuentas = leerUsuariosDe([
  ['Nombre', 'Usuario', 'Rol', 'Activo', 'Clave (huella)'],
  ['Ana Pérez', 'ana', 'admin', 'Sí', huella],
  ['Luis Soto', 'luis', 'encargado', '', ''],
  ['Pedro Díaz', 'pedro', 'encargado', 'No', huella],
  ['Sin Rol', 'raro', 'jefazo', 'Sí', huella],
  ['', 'ana', 'admin', 'Sí', huella],
  ['Sin usuario', '', 'admin', 'Sí', huella]
]);
ok(cuentas.length === 4, 'descarta la repetida y la que no tiene usuario');
ok(cuentas[1].activo === true, 'la celda Activo en blanco deja entrar');
ok(cuentas[3].rol === ROL.encargado,
   'un rol que no se reconoce cae a encargado, NO a administrador');
ok(!ROLES_DE_CUENTA.includes(ROL.trabajador),
   'el trabajador no es una cuenta del panel: entra por su link');
ok(ROLES_DE_CUENTA.every((r) => r !== ROL.ninguno),
   'y "ninguno" tampoco es un rol que se pueda asignar');
ok(esRolDeCuenta('ADMIN') && esRolDeCuenta('encargado') && !esRolDeCuenta('trabajador'),
   'los roles de cuenta se reconocen sin importar mayúsculas');

ok(buscarUsuario(cuentas, 'ANA')?.nombre === 'Ana Pérez',
   'el usuario no distingue mayúsculas');
ok(buscarUsuario(cuentas, 'pedro') === undefined,
   'una cuenta desactivada no se encuentra: es la forma de echar a alguien sin borrar su historia');
ok(buscarUsuario(cuentas, '') === undefined, 'un usuario vacío no encuentra a nadie');

const cuentasIdaYVuelta = leerUsuariosDe(aFilasUsuarios(cuentas));
ok(JSON.stringify(cuentasIdaYVuelta) === JSON.stringify(cuentas),
   'las cuentas sobreviven la ida y cuentasIdaYVuelta a filas, huella incluida');

/* ---------- la bitácora ---------- */
// En hora de Chile y no en UTC: una línea que diga 03:40 cuando en el local
// eran las 00:40 manda a buscar al turno equivocado.
const instante = new Date('2026-10-21T23:40:00Z');       // 20:40 en Santiago
ok(ahoraEnChile(instante) === '2026-10-21 20:40', 'la hora se anota en hora de Chile');
ok(ahoraEnChile(instante, 'UTC') === '2026-10-21 23:40', 'y la zona se puede cambiar para probarla');

const anotada = filaBitacora({ cuando: '2026-10-21 20:40', quien: 'Ana', rol: 'admin',
                               accion: 'Anotó una reserva', detalle: 'x' });
ok(anotada.length === ENCABEZADO_BITACORA.length, 'una anotación llena todas sus columnas');
const leidas = leerBitacoraDe([ENCABEZADO_BITACORA, anotada, ['', '', '', '', '']]);
ok(leidas.length === 1, 'una fila sin fecha no es una anotación');
ok(leidas[0].quien === 'Ana' && leidas[0].accion === 'Anotó una reserva', 'y se lee entera');

ok(recortar('  hola   mundo  ') === 'hola mundo', 'el detalle se limpia de espacios de sobra');
ok(recortar('x'.repeat(400)).length === 300, 'y se recorta para que una línea no sea ilegible');
ok(recortar('x'.repeat(400)).endsWith('…'), 'con puntos suspensivos, para que se note que había más');
ok(recortar(null) === '', 'un detalle que no vino es texto vacío, no "null"');


/* ---------- lo que vale un turno ---------- */
const jornada = { pagoJornada: 30000, valorHora: 4000 };

// **Planificar no es pagar.** Hasta que alguien diga que la persona llegó,
// el turno no suma: un día que nadie cerró no puede dar por pagadas quince
// jornadas.
ok(pagoDe(tu({ ...jornada, asistencia: VINO.sinMarcar })) === 0,
   'un turno sin pasar lista no vale nada todavía');
ok(pagoDe(tu({ ...jornada, asistencia: VINO.no })) === 0, 'y quien no llegó, tampoco');
ok(pagoDe(tu({ ...jornada, asistencia: VINO.si })) === 30000, 'quien vino cobra su jornada');
ok(pagoDe(tu({ ...jornada, asistencia: VINO.si, horasExtra: 2 })) === 38000,
   'las horas extra se multiplican por su valor hora');
ok(pagoDe(tu({ ...jornada, asistencia: VINO.si, ajustes: [{ monto: -5000, motivo: '' }] })) === 25000,
   'un ajuste negativo descuenta');
ok(pagoDe(tu({ ...jornada, asistencia: VINO.si, ajustes: [{ monto: 7000, motivo: '' }] })) === 37000,
   'y uno positivo suma');

// Un descuento mayor que la jornada deja el día en cero, no en negativo: si
// de verdad hay que cobrarle algo a alguien, eso no es un turno.
ok(pagoDe(tu({ ...jornada, asistencia: VINO.si, ajustes: [{ monto: -90000, motivo: '' }] })) === 0,
   'nunca queda en negativo');

/* ---------- contratado vs. por turno ---------- */
ok(esContratado('Contratado') && esContratado('contratada') && esContratado('CONTRATO'),
   'la modalidad se reconoce como la escriba una persona');
ok(!esContratado('') && !esContratado('Por turno'),
   'y en blanco es por turno, que es como funcionaba antes de la distinción');

const fijo = tu({ ...jornada, asistencia: VINO.si, modalidad: MODALIDAD.contratado });
ok(pagoDe(fijo) === 0,
   'un contratado no suma jornada: su sueldo no sale de esta caja');
ok(pagoDe({ ...fijo, horasExtra: 3 }) === 12000,
   'pero sus horas extra sí, que se pagan aparte');
ok(pagoDe({ ...fijo, ajustes: [{ monto: 5000, motivo: '' }] }) === 5000, 'y sus ajustes también');

const turnosDelSabado: Turno[] = [
  tu({ ...jornada, trabajador: 'Ana', asistencia: VINO.si }),
  tu({ ...jornada, trabajador: 'Luis', asistencia: VINO.si,
       modalidad: MODALIDAD.contratado }),
  tu({ ...jornada, trabajador: 'Pedro', asistencia: VINO.no }),
  tu({ ...jornada, trabajador: 'Juan', asistencia: VINO.sinMarcar }),
  tu({ ...jornada, trabajador: 'Otra', fecha: '2026-11-15', asistencia: VINO.si })
];
ok(costoDelDia(turnosDelSabado, '2026-11-14') === 30000,
   'el costo del día cuenta solo a quien vino y se le paga por turno');
ok(contratadosDelDia(turnosDelSabado, '2026-11-14') === 1,
   'y los contratados se cuentan aparte, porque no suman');
ok(costoDelDia(turnosDelSabado, '2026-11-15') === 30000, 'cada día cuenta lo suyo');
ok(costoDelDia(turnosDelSabado, '2026-12-25') === 0, 'un día sin turnos no cuesta nada');

/* ---------- el ajuste es el único monto con signo ---------- */
ok(aEntero('-5000') === 0, 'por defecto un monto negativo se recorta a cero');
ok(aEntero('-5000', true) === -5000, 'el ajuste sí admite negativos: un descuento lo es');
ok(aEntero('$44.000') === 44000, 'y se le entiende a un monto escrito a la chilena');


/* ---------- el rango de un periodo ---------- */
ok(JSON.stringify(rangoDelPeriodo('2026-11')) ===
   JSON.stringify({ desde: '2026-11-01', hasta: '2026-11-30' }),
   'un mes de 30 días termina el 30');
ok(rangoDelPeriodo('2026-12').hasta === '2026-12-31',
   'diciembre cruza el año sin salirse del mes');
ok(rangoDelPeriodo('2024-02').hasta === '2024-02-29', 'y febrero bisiesto tiene 29');
ok(rangoDelPeriodo('2026-02').hasta === '2026-02-28', 'el que no lo es, 28');

const semana = rangoDelPeriodo('2026-11-14');   // sábado
ok(semana.desde === '2026-11-09' && semana.hasta === '2026-11-15',
   'una semana va de lunes a domingo, aunque se pida con un sábado');
ok(rangoDelPeriodo('2026-11-09').desde === '2026-11-09',
   'y pedirla con su lunes da lo mismo');

/* ---------- el informe por periodo ---------- */
const mes: Turno[] = [
  // Ana: dos días, uno con horas extra y otro con descuento.
  tu({ trabajador: 'Ana', fecha: '2026-11-14', asistencia: VINO.si,
       pagoJornada: 30000, horasExtra: 2, valorHora: 4000 }),
  tu({ trabajador: 'Ana', fecha: '2026-11-15', asistencia: VINO.si,
       pagoJornada: 30000, ajustes: [{ monto: -5000, motivo: 'llegó tarde' }] }),
  // Luis contratado: su jornada no suma, sus horas extra sí.
  tu({ trabajador: 'Luis', fecha: '2026-11-14', asistencia: VINO.si,
       modalidad: MODALIDAD.contratado, pagoJornada: 30000,
       horasExtra: 3, valorHora: 4000 }),
  // Pedro no llegó, y tiene un turno que nadie cerró.
  tu({ trabajador: 'Pedro', fecha: '2026-11-14', asistencia: VINO.no,
       pagoJornada: 30000 }),
  tu({ trabajador: 'Pedro', fecha: '2026-11-21', asistencia: VINO.sinMarcar,
       pagoJornada: 30000 }),
  // Otro mes: no entra.
  tu({ trabajador: 'Ana', fecha: '2026-12-05', asistencia: VINO.si,
       pagoJornada: 99000 })
];

const noviembre = informeDelPeriodo(mes, '2026-11-01', '2026-11-30');
ok(noviembre.length === 3, 'una línea por persona con turnos en el periodo');
ok(noviembre[0].trabajador === 'Ana', 'ordenado por lo que más se paga');
ok(noviembre[0].total === 30000 + 8000 + 30000 - 5000,
   'suma jornadas, horas extra y ajustes de los días que vino');
ok(noviembre[0].dias === 2 && noviembre[0].horasExtra === 2,
   'y cuenta los días y las horas');
ok(noviembre[0].ajustes === -5000, 'los ajustes conservan su signo');

const luis = noviembre.find((l) => l.trabajador === 'Luis')!;
ok(luis.jornadas === 0, 'un contratado suma cero en jornadas');
ok(luis.total === 12000, 'pero sus horas extra sí se le pagan');

// Quien no vino y quien quedó sin marcar NO desaparecen: si desaparecieran,
// un día que nadie cerró se leería como que esa persona no trabajó.
const pedro = noviembre.find((l) => l.trabajador === 'Pedro')!;
ok(pedro.total === 0 && pedro.dias === 0, 'quien no llegó no cobra');
ok(pedro.noVino === 1 && pedro.sinMarcar === 1,
   'pero aparece igual, con sus turnos no venidos y sin marcar a la vista');

ok(informeDelPeriodo(mes, '2026-12-01', '2026-12-31')[0].total === 99000,
   'otro mes cuenta lo suyo');
ok(informeDelPeriodo(mes, '2026-11-09', '2026-11-15')
     .find((l) => l.trabajador === 'Ana')!.dias === 2,
   'la misma función sirve para una semana: es un rango de fechas');
ok(informeDelPeriodo(mes, '2026-11-16', '2026-11-22')
     .every((l) => l.dias === 0),
   'una semana sin nadie trabajado no inventa días');
ok(informeDelPeriodo([], '2026-11-01', '2026-11-30').length === 0,
   'sin turnos no hay informe');

// El día por día del Informe (2026-12-08, lo pidió el cliente: *"desglosar
// bien las jornadas trabajadas con su monto"*): las filas suman lo mismo que
// la línea, día por día.
{
  const conSuelto: Turno[] = [...mes, tu({ trabajador: 'Ana', fecha: '2026-11-20', suelto: 'AS-1',
    ajustes: [{ monto: -2000, motivo: 'Adelanto' }] })];
  const ana = informeDelPeriodo(conSuelto, '2026-11-01', '2026-11-30').find((l) => l.trabajador === 'Ana')!;
  const dias = diasDeTrabajador(conSuelto, 'ana', '2026-11-01', '2026-11-30');
  ok(dias.length === 3 && dias.filter((d) => !d.suelto).length === ana.dias,
     'día por día: una fila por día que suma, y los ajustes fuera de turno en la suya');
  ok(dias.reduce((s, d) => s + d.total, 0) === ana.total && dias.reduce((s, d) => s + d.propina, 0) === ana.propina
     && dias.reduce((s, d) => s + d.base, 0) === ana.jornadas,
     'día por día: las filas suman el sueldo, la propina y las jornadas de la línea');
  ok(dias[0].fecha === '2026-11-14' && dias[0].extra === 8000 && dias[0].horas === 2 && dias[0].total === 38000
     && dias[1].ajuste === -5000 && dias[1].motivo.includes('llegó tarde')
     && !!dias[2].suelto && dias[2].que === 'Fuera de turno' && dias[2].total === -2000,
     'día por día: cada fila con su jornada, sus horas extra, sus ajustes y su motivo, en orden');
  // Cada ajuste por separado (2026-12-08, lo pidió el cliente: *"ajustes
  // encontrar forma de verlos desglosado"*): la lista que abre *Ajustes*.
  const unoPorUno = dias.flatMap((d) => d.ajustes ?? []);
  ok(dias.every((d) => (d.ajustes ?? []).reduce((s, x) => s + x.monto, 0) === d.ajuste)
     && unoPorUno.reduce((s, x) => s + x.monto, 0) === ana.ajustes
     && unoPorUno.some((x) => x.monto === -2000 && x.motivo === 'Adelanto'),
     'día por día: cada ajuste uno por uno, con su motivo, y suman los ajustes de la línea (también el de fuera de turno)');
  ok(diasDeTrabajador(mes, 'Luis', '2026-11-01', '2026-11-30')[0].base === 0
     && diasDeTrabajador(mes, 'Pedro', '2026-11-01', '2026-11-30').length === 0,
     'día por día: un contratado no suma jornada, y quien no vino o está sin marcar no tiene filas');
  const cerrado = (f: string) => f !== '2026-11-15';
  const anaCerrado = informeDelPeriodo(mes, '2026-11-01', '2026-11-30', cerrado).find((l) => l.trabajador === 'Ana')!;
  const diasCerrado = diasDeTrabajador(mes, 'Ana', '2026-11-01', '2026-11-30', cerrado);
  ok(diasCerrado.length === anaCerrado.dias && diasCerrado.reduce((s, d) => s + d.total, 0) === anaCerrado.total,
     'día por día: un día sin cerrar no entra, igual que en la línea (va por confirmar)');
}

// Un dia de preparacion —martes, cerrado al publico— se paga igual que
// cualquier otro: el informe no sabe ni tiene por que saber si el dia abria.
// Lo fija una prueba para que a nadie se le ocurra filtrarlo despues.
const preparacion = informeDelPeriodo([
  tu({ trabajador: 'Ana', fecha: '2026-11-10', asistencia: VINO.si,  // martes
       pagoJornada: 30000, ajustes: [{ monto: 10000, motivo: 'montaje, acuerdo aparte' }] })
], '2026-11-01', '2026-11-30');
ok(preparacion[0].dias === 1 && preparacion[0].total === 40000,
   'un dia de preparacion entra al informe, con su ajuste por acuerdo especial');

/* ---------- los periodos que existen ---------- */
ok(JSON.stringify(mesesConTurnos(mes)) === JSON.stringify(['2026-12', '2026-11']),
   'los meses con turnos van del más nuevo al más viejo');
const sem = semanasConTurnos(mes);
ok(sem[0] === '2026-11-30' && sem.includes('2026-11-09'),
   'y las semanas se listan por su lunes, también de la más nueva a la más vieja');
ok(new Set(sem).size === sem.length, 'sin repetir una semana con varios turnos');


/* ---------- el rol de pagos ---------- */
ok(puede(ROL.pagos, 'informe'), 'quien hace los pagos lee el informe');
ok(ROLES_DE_CUENTA.includes(ROL.pagos), 'y se le puede crear una cuenta');

const todas = Object.keys(PERMISOS) as Accion[];

// **La regla del rol, desde el 2026-11-01: `pagos` es el encargado MÁS
// `pagar`, y nada más.** Antes era una cuenta mínima de una sola acción y
// el cliente lo corrigió: quien paga también opera. Se fija como relación
// entre los dos roles y no como un conteo, porque el conteo había que venir
// a corregirlo cada vez que la tabla crecía — y una prueba que se corrige
// sola a mano deja de proteger.
const deEncargado = todas.filter((a) => puede(ROL.encargado, a));
const dePagos = todas.filter((a) => puede(ROL.pagos, a));
ok(deEncargado.every((a) => puede(ROL.pagos, a)),
   'quien paga puede todo lo que puede el encargado: no es un rol más chico');
ok(deEncargado.length < dePagos.length,
   'y puede más cosas que él: es el segundo rol más poderoso, no uno más chico');

// **Lo que define al rol, desde el 2026-11-01: puede todo MENOS dos cosas.**
// Lo fijó el cliente — *"el encargado de pago básicamente tiene todos los
// derechos más amplios del panel, menos el administrador, que puede tomar
// ciertas configuraciones, roles, etc."*. Se escribe como la lista de lo que
// NO puede, porque es corta y es la que importa: cualquier permiso nuevo que
// se agregue a la tabla y no esté acá, lo tiene.
const soloDelAdmin = todas.filter((a) => !puede(ROL.pagos, a)).sort();
ok(soloDelAdmin.join() === 'mantencion,usuarios',
   'solo dos cosas quedan fuera: las cuentas del panel y la mantención técnica');
ok(!puede(ROL.pagos, 'usuarios'),
   'las cuentas del panel NO: quien paga no se cambia el rol a sí mismo ni crea un administrador');
ok(!puede(ROL.pagos, 'mantencion'),
   'ni Shopify a mano ni el diagnóstico: eso es mantener el sistema, no operarlo');
ok(puede(ROL.pagos, 'links') && puede(ROL.pagos, 'puestos')
   && puede(ROL.pagos, 'bitacora') && puede(ROL.pagos, 'configurar'),
   'pero sí los links personales, los puestos, la bitácora y la configuración');

// **`sueldos` y `links` siguen siendo dos permisos y no uno.** Hoy los tiene
// el mismo par de roles, así que no discriminan entre ellos — y se dejan
// separados igual, porque son cosas distintas: uno es plata y el otro una
// credencial. La costura está para el día que un rol necesite lo uno sin lo
// otro, que es exactamente lo que no se pudo hacer mientras eran `esAdmin`.
// **Y desde el 2026-11-12 la costura sirvió**: el encargado de turno llena
// la ficha completa (`sueldos`) y sigue sin los links.
ok(puede(ROL.encargado, 'sueldos') && !puede(ROL.encargado, 'links'),
   'el encargado de turno llena la ficha completa, sueldos y cuenta, y manda el link sin poder apagarlo');
ok(puede(ROL.pagos, 'pagar'), 'quien paga puede registrar que pagó');
ok(!puede(ROL.encargado, 'pagar'),
   'el encargado NO: ve el informe, pero declarar que una plata salió es otra cosa');


ok(puede(ROL.admin, 'informe'), 'el administrador lo sigue viendo');

// **Gerencia general** (2026-11-12): por ahora puede exactamente lo mismo que
// quien paga. Cuando se le definan derechos propios, esta prueba es la que
// hay que venir a cambiar, a propósito.
ok((Object.keys(PERMISOS) as Accion[]).every((a) => puede(ROL.gerencia, a) === puede(ROL.pagos, a)),
   'la gerencia general puede, por ahora, lo mismo que quien paga');
ok(ROLES_DE_CUENTA.includes(ROL.gerencia) && ROL.operaciones === 'gerente',
   'la gerencia es un rol de cuenta, y el encargado de operaciones sigue guardado como "gerente"');
// **Se afinó el 2026-11-12** (lo decidió el cliente): el encargado ya no ve
// el informe; el gerente lo ve y marca la boleta, pero no paga ni copia
// cuentas.
ok(!puede(ROL.encargado, 'informe'), 'el encargado ya no ve el informe');
ok(puede(ROL.operaciones, 'sueldos') && puede(ROL.encargado, 'sueldos') && !puede(ROL.operaciones, 'links')
   && !puede(ROL.encargado, 'informe'),
   'la ficha completa la llenan los dos encargados; el de turno sigue sin ver el informe, y los links no van con eso');
ok(puede(ROL.operaciones, 'informe') && puede(ROL.operaciones, 'boleta') && !puede(ROL.operaciones, 'pagar'),
   'el gerente ve el informe y marca la boleta, pero no registra pagos');
ok(puede(ROL.pagos, 'boleta') && puede(ROL.pagos, 'pagar') && !puede(ROL.encargado, 'boleta'),
   'quien paga hace todo; el encargado no marca boletas');


/* ---------- los días que no suman, en el informe (2026-11-12) ---------- */
{
  const tt = (fecha: string, trabajador: string, asistencia: string) =>
    ({ fecha, trabajador, asistencia }) as { fecha: string; trabajador: string; asistencia: string };
  const fuera = diasQueNoSuman([tt('2026-11-08', 'Felipe', ''), tt('2026-11-07', 'felipe ', ''), tt('2026-11-06', 'Felipe', 'No'),
    tt('2026-11-05', 'Felipe', 'Sí'), tt('2026-10-30', 'Felipe', ''), tt('2026-11-07', 'Ana', 'Sí')],
    '2026-11-02', '2026-11-08', (t) => t.trabajador, (t) => t.asistencia);
  const f = fuera.get(normalizar('Felipe'));
  ok(!!f && f.sinMarcar.join() === '2026-11-07,2026-11-08' && f.noVino.join() === '2026-11-06',
     'los días que no suman: sin marcar y no vino, ordenados, solo del periodo');
  ok(!fuera.has(normalizar('Ana')), 'quien vino todos los días no aparece');
  ok(enCorto('2026-11-07') === 'sáb 7 nov', 'la fecha corta de una lista de días');
ok(diasEnCorto(['2026-10-31', '2026-11-01', '2026-11-07']) === 'sáb 31 oct · dom 1 nov · sáb 7'
   && diasEnCorto([]) === '',
   'una lista de días corta: el mes en el primero y cuando cambia (las jornadas del Informe)');
}

/* ---------- el evento exclusivo (2026-11-12) ---------- */
{
  const cat = [{ nombre: 'Arriendo del recinto', tipo: 'Arriendo', activo: true },
               { nombre: 'Tradiciones', tipo: 'Menú', activo: true }] as never;
  ok(tieneArriendo([{ concepto: 'Tradiciones' }, { concepto: 'arriendo del recinto' }], cat)
     && !tieneArriendo([{ concepto: 'Tradiciones' }], cat), 'una cotización con arriendo pregunta si es exclusivo; sin arriendo, no');
  ok(esExclusivo('sí') && esExclusivo('Si') && !esExclusivo('no') && !esExclusivo(''), 'la respuesta se lee con o sin tilde');
  const m = marcaExclusividad('pedida', 'Cristóbal', '2026-11-12 10:05', ' caso  especial ');
  const leida = exclusividadDe(m);
  ok(leida.estado === 'pedida' && leida.quien === 'Cristóbal' && leida.nota === 'caso especial', 'el pedido se guarda y se lee igual');
  ok(exclusividadDe(marcaExclusividad('rechazada', 'Felipe', 'x', 'ofrécele el 21')).estado === 'rechazada'
     && exclusividadDe('').estado === '', 'lo rechazado y lo vacío se distinguen');
  const p1 = plazoParaLiberar('2026-11-21', '2026-11-12', 7), p2 = plazoParaLiberar('2026-11-17', '2026-11-12', 7);
  ok(p1.faltan === 9 && p1.enPlazo && p2.faltan === 5 && !p2.enPlazo, 'con menos de 7 días, liberar el día es caso especial');
  ok(mensajeLiberacion('Ana Soto', 'sábado 14 de noviembre').includes('devolución completa')
     && mensajeLiberacion('Ana Soto', 'sábado 14').includes('pisco sour'), 'el mensaje ofrece devolución u otra fecha con regalo');

  // La bandeja: solo lo pedido y exclusivo, con lo que habría que mover.
  const res = [
    { id: 'r1', fecha: '2026-11-21', personas: 4, estadoPago: 'paid' },
    { id: 'r2', fecha: '2026-11-21', personas: 6, estadoPago: 'pending' },
    { id: 'r3', fecha: '2026-11-21', personas: 9, estadoPago: 'cancelled' },
    { id: 'r4', fecha: '2026-11-28', personas: 2, estadoPago: 'paid' }
  ] as never;
  const pres = [
    { id: 'A', estado: 'Enviada', fecha: '2026-11-21', cliente: 'Empresa X', invitados: 80, exclusivo: 'sí', exclusividad: m, diaPausado: '', idReserva: '' },
    { id: 'B', estado: 'Enviada', fecha: '2026-11-21', cliente: 'Otra', invitados: 10, exclusivo: 'no', exclusividad: m, diaPausado: '', idReserva: '' },
    { id: 'C', estado: 'Enviada', fecha: '2026-11-28', cliente: 'Ya resuelta', invitados: 50, exclusivo: 'sí',
      exclusividad: marcaExclusividad('aprobada', 'Felipe', 'x'), diaPausado: 'Abierta', idReserva: '' }
  ];
  const pend = pendientesDeExclusivo(pres, res, '2026-11-12', 7, (id) => `N${id}`);
  ok(pend.length === 1 && pend[0].id === 'A' && pend[0].folio === 'NA',
     'a la bandeja llega solo el pedido vigente de una exclusiva: ni la no exclusiva ni la ya aprobada');
  ok(pend[0].reservas === 2 && pend[0].personas === 10 && pend[0].enPlazo && pend[0].faltan === 9,
     'cuenta las reservas que ocupan lugar ese día, sin las canceladas, y el plazo');

  // Liberar el día, reserva por reserva (segunda entrega).
  ok(puede(ROL.operaciones, 'exclusividad') && puede(ROL.pagos, 'exclusividad') && puede(ROL.gerencia, 'exclusividad')
     && !puede(ROL.encargado, 'exclusividad') && !puede(ROL.vendedor, 'exclusividad'),
     'deciden el encargado de operaciones, el de pagos y la gerencia; el de turno y el vendedor piden');
  const lb = liberacionDe(marcaLiberacion('reagendada', 'Felipe', '2026-11-12 10:05', 'al 2026-11-28'));
  ok(lb.estado === 'reagendada' && lb.quien === 'Felipe' && lb.nota === 'al 2026-11-28'
     && liberacionDe('').estado === '' && liberacionDe('Otra cosa · x').estado === '',
     'el estado de cada reserva que se libera se guarda y se lee igual; lo desconocido no es un estado');
  ok(liberadaPorExclusivo(`2026-11-12 · Felipe · ${motivoLiberada('cancelada')}`)
     && !liberadaPorExclusivo('2026-11-12 · Felipe · El día se llenó con reservas pagadas'),
     'una reserva liberada por el evento exclusivo se distingue de una que se cayó por cupo');
  ok(montoADevolver({ estadoPago: 'paid', monto: 88000 }) === 88000
     && montoADevolver({ estadoPago: 'partially_paid', monto: 88000, abonado: 30000 }) === 30000
     && montoADevolver({ estadoPago: 'pending', monto: 88000 }) === 0,
     'se devuelve todo lo pagado, o lo abonado; una por pagar no tiene devolución');
  ok(esDeShopify('6512345678') && !esDeShopify('MANUAL-1731'), 'una de Shopify se reembolsa allá');
  const nota = notaReagendada({ id: '6512345678', fecha: '2026-11-21', notaPago: '' });
  ok(nota.includes('2026-11-21') && nota.includes('pisco sour') && nota.includes('pedido Shopify 6512345678'),
     'la reserva nueva dice de dónde viene, el regalo y el pedido donde está el pago');
}

/* ---------- el rol de vendedor (2026-11-05) ---------- */
// Lo pidió el cliente: *"el vendedor solo tiene que ver el calendario para
// poder agregar reservas, quitar reservas. Reservas que el vendedor mismo ha
// hecho. No puede quitar otras reservas que no él mismo está gestionando.
// Pero ver todo. Y en verdad no necesita ver nada más que esto."*

ok(ROLES_DE_CUENTA.includes(ROL.vendedor), 'se le puede crear una cuenta');

// **Se escribe como la lista completa de lo que puede, al revés que `pagos`.**
// Ahí la lista corta era la de lo que NO puede; acá es la de lo que sí, y por
// el mismo motivo: es la corta, y es la que importa. Un permiso nuevo que se
// agregue a la tabla **no** entra en este rol sin que alguien venga a esta
// línea a ponerlo, que es exactamente lo que se quiere de la cuenta más
// acotada del panel.
const deVendedor = todas.filter((a) => puede(ROL.vendedor, a)).sort();
// **Agregar socios entró el 2026-11-20** (lo pidió el cliente): desde la
// cotización, con el trato por confirmar hasta que lo confirma pagos.
// **Las tareas entraron el 2026-11-26** (lo pidió el cliente: entre todas las cuentas).
ok(deVendedor.join() === 'agregarSocios,clientes,presupuestos,reservas,tareas,vendedores,ver',
   'siete permisos y ninguno más: el calendario, sus reservas, las fichas de clientes, cotizar, su resumen, agregar socios (2026-11-20) y las tareas (2026-11-26)');
ok(!puede(ROL.vendedor, 'dias'),
   'no abre ni cierra días: eso le cambiaría el cupo al sitio público');
ok(!puede(ROL.vendedor, 'equipo') && !puede(ROL.vendedor, 'extras'),
   'ni el equipo ni los jinetes: ahí viven teléfonos y montos que no son suyos');
ok(puede(ROL.vendedor, 'presupuestos'),
   'cotiza desde el 2026-11-10: es su trabajo (ve todas, edita solo las suyas)');
ok(!puede(ROL.vendedor, 'informe') && !puede(ROL.vendedor, 'pagar')
   && !puede(ROL.vendedor, 'sueldos') && !puede(ROL.vendedor, 'links') && !puede(ROL.vendedor, 'enviarLink'),
   'nada de plata, y ningún link personal de nadie');

// **Las cuatro rutas que se contentaban con `ver` y no devuelven reservas.**
// Para los tres roles de antes daba lo mismo —los tres tenían todo— y al
// entrar el vendedor se volvió la diferencia entre "ve el calendario" y "ve
// los teléfonos del equipo". Cada una pide ahora el permiso de su pantalla,
// y esto lo fija: si alguna volviera a `ver`, el vendedor la abriría.
ok(puede(ROL.vendedor, 'ver') && !puede(ROL.vendedor, 'equipo'),
   '`ver` ya no alcanza para el equipo: son dos permisos distintos');

/* --- qué reservas puede tocar --- */
// La tabla contesta *qué acciones*; esto, *sobre qué filas*. Es una pregunta
// distinta y por eso vive aparte, en `puedeTocarReserva()`.
ok(puedeTocarReserva(ROL.vendedor, 'ana', 'ana'),
   'un vendedor edita y borra la reserva que anotó él');
ok(!puedeTocarReserva(ROL.vendedor, 'ana', 'luis'),
   'y NO la que anotó otro: es lo que pidió el cliente');
ok(puedeTocarReserva(ROL.vendedor, 'Ana', 'ana ')
   && puedeTocarReserva(ROL.vendedor, 'JOSÉ', 'jose'),
   'el nombre se compara sin mayúsculas, sin tildes y sin espacios al borde');

// **Una reserva sin dueño no es de nadie, y por lo tanto tampoco suya.** Lo
// están todas las de Shopify —las anota el webhook— y todas las que ya
// estaban en la planilla antes de que existiera la columna. El error
// contrario —un vendedor nuevo pudiendo borrar el historial completo— es
// mucho más caro.
ok(!puedeTocarReserva(ROL.vendedor, 'ana', ''),
   'una reserva sin "Anotada por" —de Shopify, o vieja— no es suya');
ok(!puedeTocarReserva(ROL.vendedor, '', ''),
   'y un usuario vacío no se empareja con una fila vacía: eso las abriría todas');

// El administrador, quien paga y el gerente tocan cualquier reserva.
for (const r of [ROL.admin, ROL.operaciones, ROL.pagos]) {
  ok(puedeTocarReserva(r, 'quien sea', 'otro') && puedeTocarReserva(r, 'x', ''),
     `${r} sigue pudiendo tocar cualquier reserva, con dueño o sin él`);
}
// **El encargado, la suya y las sin dueño** (2026-11-12, lo pidió el cliente):
// la de otro la rectifica desde la apertura del día, no la edita.
ok(puedeTocarReserva(ROL.encargado, 'Carla', 'carla') && puedeTocarReserva(ROL.encargado, 'Carla', ''),
   'el encargado edita la que anotó él y las de Shopify (sin dueño)');
ok(puedeTocarReserva(ROL.encargado, 'Carla', 'Verónica'),
   'el encargado edita también la reserva que anotó otra persona (2026-11-29)');
ok(!puedeTocarReserva(ROL.trabajador, 'ana', 'ana'),
   'y quien no tiene el permiso de reservas no toca ni la que lleve su nombre');


/* ---------- la propina ---------- */
const todos = () => true;
const equipoDelSabado = [
  tu({ trabajador: 'Ana', asistencia: VINO.si }),
  tu({ trabajador: 'Luis', asistencia: VINO.si }),
  tu({ trabajador: 'Pedro', asistencia: VINO.si })
];

const repartida = repartirPropina(equipoDelSabado, 90000, todos);
ok(repartida.every((t) => t.propina === 30000), 'se reparte en partes iguales');

// **Hasta el último peso.** 100.000 entre tres da 33.333 y sobran 2: en vez
// de perderlos o dejar decimales que nadie entrega en efectivo, se le da un
// peso de más a los primeros.
const conResto = repartirPropina(equipoDelSabado, 100000, todos);
ok(conResto.reduce((s, t) => s + t.propina, 0) === 100000,
   'la suma de las partes es exactamente el total');
ok(conResto[0].propina === 33334 && conResto[2].propina === 33333,
   'y el peso que sobra se le da a los primeros, no se pierde');

// Las dos condiciones son distintas: no venir es un hecho del día, no
// participar es una decisión sobre la persona.
const conAusente = repartirPropina([
  ...equipoDelSabado, tu({ trabajador: 'Juan', asistencia: VINO.no })
], 90000, todos);
ok(conAusente.find((t) => t.trabajador === 'Juan')!.propina === 0,
   'quien no vino no recibe propina');
ok(conAusente.find((t) => t.trabajador === 'Ana')!.propina === 30000,
   'y los que vinieron siguen repartiéndose el total entre ellos');

const sinPedro = repartirPropina(equipoDelSabado, 90000, (n) => n !== 'Pedro');
ok(sinPedro.find((t) => t.trabajador === 'Pedro')!.propina === 0,
   'quien no participa no recibe, aunque haya venido');
ok(sinPedro.find((t) => t.trabajador === 'Ana')!.propina === 45000,
   'y su parte se reparte entre los demás, no se guarda');

ok(repartirPropina(equipoDelSabado, 0, todos).every((t) => t.propina === 0),
   'sin propina nadie recibe nada');
ok(repartirPropina(equipoDelSabado, -5000, todos).every((t) => t.propina === 0),
   'una propina negativa no existe: queda en cero');
ok(repartirPropina(equipoDelSabado, 90000, () => false).every((t) => t.propina === 0),
   'si nadie participa, la propina no se le queda a nadie');
ok(repartirPropina([tu({ trabajador: 'Ana', asistencia: VINO.sinMarcar })], 90000, todos)[0]
   .propina === 0, 'sin pasar lista tampoco se reparte: todavía no se sabe quién vino');

// Volver a repartir el mismo pozo tiene que dar lo mismo, no acumular.
const dosVeces = repartirPropina(repartirPropina(equipoDelSabado, 90000, todos), 90000, todos);
ok(dosVeces.every((t) => t.propina === 30000), 'repartir dos veces no acumula');

ok(propinaDelDia(repartida.map((t) => ({ ...t, fila: 2 })), '2026-11-14') === 90000,
   'el total del día se recupera sumando las partes');

// **La propina NO es sueldo.** Si entrara en pagoDe(), el costo de un sábado
// subiría porque los clientes dejaron más propina.
ok(pagoDe(tu({ asistencia: VINO.si, pagoJornada: 30000, propina: 50000 })) === 30000,
   'la propina no entra en lo que se le paga por el turno');
ok(costoDelDia([tu({ asistencia: VINO.si, pagoJornada: 30000, propina: 50000 })],
   '2026-11-14') === 30000, 'ni en lo que cuesta el equipo del día');

const conPropinas = informeDelPeriodo([
  tu({ trabajador: 'Ana', fecha: '2026-11-14', asistencia: VINO.si,
       pagoJornada: 30000, propina: 12000 })
], '2026-11-01', '2026-11-30');
ok(conPropinas[0].propina === 12000 && conPropinas[0].total === 30000,
   'y en el informe va en su propia columna, aparte del total');


/* ---------- Actividades extras: jinetes, pintacaritas, castillo ---------- */

console.log('\nActividades extras');

const co = (p: Partial<Colaborador>): Colaborador => ({
  nombre: 'Jinete', actividad: 'Show ecuestre', telefono: '', activo: true,
  monto: 0, banco: bancoVacio(), token: '', porConfirmar: '', ...p
});
const ex = (p: Partial<Extra>): Extra => ({
  fecha: '2026-11-14', colaborador: 'Jinete', actividad: 'Show ecuestre',
  estado: VINO.si, monto: 50000, ajuste: 0, motivo: '', fila: 2, ...p
});

// **Las actividades extras NO reciben propina**, y eso se fija acá para que
// agregar una columna a la planilla no se la regale sin que nadie se entere.
ok(!Object.values(COL_ACTIVIDADES).some((c) => normalizar(c).includes('propina')),
   'la pestaña Actividades no tiene columna de propina');
ok(!Object.values(COL_COLABORADORES).some((c) => normalizar(c).includes('propina')),
   'ni la ficha del colaborador: no participa del reparto');

// Agendar no es pagar, igual que un turno sin pasar lista.
ok(costoDeExtra(ex({ estado: '' })) === 0, 'sin confirmar no cuesta nada');
ok(costoDeExtra(ex({ estado: VINO.no })) === 0, 'y si no vino, tampoco');
ok(costoDeExtra(ex({ monto: 50000, ajuste: 10000, motivo: '' })) === 60000,
   'confirmada cuesta el monto más el ajuste');
ok(costoDeExtra(ex({ monto: 50000, ajuste: -80000, motivo: '' })) === 0,
   'un descuento mayor que el monto deja el día en cero, nunca en negativo');

// --- Las fichas (posicionales: la pestaña se reescribe entera) ---
const fichas = leerColaboradoresDe([
  Object.values(COL_COLABORADORES) as string[],
  ['Pedro Soto', 'Show ecuestre', '+56 9 1111 1111', 'Sí', '50000',
   'transferir los lunes', 'Juana Soto', '11.111.111-1', 'BancoEstado',
   'Cuenta vista', '123-456', 'juana@ejemplo.cl'],
  ['Carla Díaz', 'Pintacaritas', '', 'No', '', ''],
  ['', 'Castillo inflable', '', 'Sí', '80000', ''],
  ['pedro soto', 'Otra cosa', '', 'Sí', '999', '']
]);
ok(fichas.length === 2, 'una fila sin nombre no es una ficha, y un nombre repetido no entra dos veces');
ok(fichas[0].monto === 50000 && fichas[0].banco.numero === '123-456'
   && fichas[0].banco.titular === 'Juana Soto'
   && fichas[0].banco.nota === 'transferir los lunes',
   'el monto habitual y los datos de la transferencia se leen de la ficha');
ok(fichas[1].activo === false && fichas[1].monto === 0,
   'un monto en blanco es "sin poner", que es cero, y "No" desactiva');

// Una planilla escrita antes de que existieran las columnas del banco se
// lee igual: quedan en blanco en vez de reventar.
const viejas = leerColaboradoresDe([
  ['Nombre', 'Actividad', 'Teléfono', 'Activo', 'Monto habitual'],
  ['Pedro Soto', 'Show ecuestre', '', 'Sí', '50000']
]);
ok(viejas.length === 1 && viejas[0].banco.numero === ''
   && viejas[0].banco.nota === '',
   'sin las columnas del banco la ficha se lee con todo en blanco');

const filasFichas = aFilasColaboradores([
  co({ nombre: 'Pedro Soto', monto: 50000,
       banco: { ...bancoVacio(), numero: '123-456', banco: 'BancoEstado',
                tipo: 'Cuenta vista', rut: '11.111.111-1' } }),
  co({ nombre: 'Carla Díaz', actividad: 'Pintacaritas', activo: false, monto: 0 })
]);
ok(filasFichas[0].length === Object.keys(COL_COLABORADORES).length,
   'el encabezado que se escribe tiene todas las columnas');
ok(filasFichas[1][4] === '50000' && filasFichas[2][4] === '',
   'un monto en cero se escribe en blanco, para que no se lea como "cobra cero"');
const ida = leerColaboradoresDe(filasFichas);
ok(ida.length === 2 && ida[0].banco.numero === '123-456'
   && ida[0].banco.tipo === 'Cuenta vista' && ida[1].activo === false,
   'escribir y volver a leer da lo mismo');

ok(JSON.stringify(actividadesConocidas([
  co({ actividad: 'Pintacaritas' }), co({ actividad: 'pintacaritas' }),
  co({ actividad: 'Castillo inflable' }), co({ actividad: '' })
])) === JSON.stringify(['Castillo inflable', 'Pintacaritas']),
   'las actividades salen de las fichas, sin repetir ni vacías');

// --- Los días (por nombre de columna, como Turnos) ---
// A propósito con las columnas en otro orden y una de más: así se guarda una
// pestaña a la que le van a crecer columnas.
const filasDias = [
  ['Colaborador', 'Monto', 'Fecha', 'Vino', 'Nota del dueño', 'Ajuste',
   'Motivo del ajuste', 'Actividad'],
  ['Pedro Soto', '50000', '2026-11-14', 'Sí', 'lo que sea', '10000',
   'montaje aparte', 'Show ecuestre'],
  ['Carla Díaz', '40000', '2026-11-14', '', '', '', '', 'Pintacaritas'],
  ['Pedro Soto', '50000', '2026-11-15', 'No', '', '', '', 'Show ecuestre'],
  ['Sin fecha', '1', '', 'Sí', '', '', '', ''],
  ['', '1', '2026-11-14', 'Sí', '', '', '', '']
];
const dias = leerExtrasDe(filasDias);
ok(dias.length === 3, 'una fila sin fecha o sin nombre no es una actividad');
ok(dias[0].monto === 50000 && dias[0].ajuste === 10000
   && dias[0].motivo === 'montaje aparte',
   'las columnas se encuentran por nombre, en cualquier orden');
ok(dias[0].fila === 2 && dias[2].fila === 4,
   'y cada una recuerda su fila, que es lo que permite borrarla');
ok(leerExtrasDe([['Colaborador', 'Monto']]).length === 0,
   'sin la columna Fecha no se interpreta nada, en vez de inventar actividades');

const fila = filaExtra(filasDias[0], {
  fecha: '2026-11-21', colaborador: 'Pedro Soto', actividad: 'Show ecuestre',
  estado: VINO.si, monto: 50000, ajuste: 0, motivo: ''
});
ok(fila.length === filasDias[0].length && fila[2] === '2026-11-21'
   && fila[0] === 'Pedro Soto' && fila[1] === '50000',
   'y al escribir, cada valor va en la columna que le toca, no en la primera libre');
ok(fila[4] === '' && fila[5] === '',
   'una columna que el panel no conoce se deja en blanco, no se pisa');

// **Varios ajustes por actividad, como en un turno** (2026-11-21): las mismas
// dos celdas, con los montos y los motivos separados por `|`.
{
  const conDos = leerExtrasDe([filasDias[0],
    ['Pedro Soto', '50000', '2026-11-14', 'Sí', '', '-20000|5000', 'Adelanto · Transferencia|Feriado', 'Show ecuestre']]);
  ok(conDos[0].ajustes?.length === 2 && conDos[0].ajuste === -15000
     && conDos[0].motivo === 'Adelanto · Transferencia · Feriado',
     'extras: dos ajustes en una celda se leen uno por uno, y suman');
  ok(costoDeExtra(conDos[0]) === 35000, 'extras: el costo del día suma los dos');
  const vuelta = filaExtra(filasDias[0], { ...conDos[0] });
  ok(vuelta[5] === '-20000|5000' && vuelta[6] === 'Adelanto · Transferencia|Feriado',
     'extras: y se escriben igual que se leyeron');
  ok(dias[0].ajustes?.length === 1 && dias[0].ajustes[0].monto === 10000,
     'extras: uno solo, escrito antes, se lee como siempre');
  const aMano = { ajuste: -4000, motivo: 'llegó tarde' };
  ok(ajustesDe(aMano).length === 1 && ajustesDe({ ajuste: 0, motivo: '' }).length === 0,
     'extras: una línea a la antigua, sin lista, vale como un ajuste');
  const viejo = filaExtra(filasDias[0], { fecha: '2026-11-21', colaborador: 'X', actividad: '',
    estado: '', monto: 0, ...aMano });
  ok(viejo[5] === '-4000' && viejo[6] === 'llegó tarde', 'extras: y se escribe como siempre');
  const c = ajustesJuntos([{ monto: -3000, motivo: 'Rompió algo' }, { monto: 0, motivo: '' }]);
  ok(c.ajuste === -3000 && c.motivo === 'Rompió algo', 'extras: lo que suma y los motivos salen de la lista');
}

ok(extrasDelDia(dias, '2026-11-14').length === 2, 'el día trae sus dos actividades');
ok(costoExtrasDelDia(dias, '2026-11-14') === 60000,
   'y cuesta solo lo confirmado: la de Carla todavía no cuenta');
ok(costoExtrasDelDia(dias, '2026-11-15') === 0, 'un día donde no vino nadie cuesta cero');

const unaLinea = normalizarExtras([
  { fecha: '2026-11-14', colaborador: 'Pedro Soto', actividad: 'Show ecuestre',
    estado: '', monto: 50000, ajuste: 0, motivo: '' },
  { fecha: '2026-11-14', colaborador: 'pedro  soto', actividad: 'Pintacaritas',
    estado: VINO.si, monto: 70000, ajuste: 0, motivo: '' },
  { fecha: '2026-11-14', colaborador: '  ', actividad: '', estado: '',
    monto: 0, ajuste: 0, motivo: '' }
]);
ok(unaLinea.length === 1 && unaLinea[0].monto === 70000,
   'una línea por colaborador y gana la última, como el plan del equipo');
ok(unaLinea[0].colaborador === 'pedro  soto',
   'y el nombre se guarda como se escribió, sin los espacios de los bordes');

// --- El informe ---
const informe = informeDeExtras([
  ex({ colaborador: 'Pedro Soto', fecha: '2026-11-14', monto: 50000, ajuste: 10000, motivo: '' }),
  ex({ colaborador: 'Pedro Soto', fecha: '2026-11-15', monto: 50000 }),
  ex({ colaborador: 'Pedro Soto', fecha: '2026-11-16', estado: VINO.no }),
  ex({ colaborador: 'Carla Díaz', actividad: 'Pintacaritas', fecha: '2026-11-14',
       estado: '', monto: 40000 }),
  ex({ colaborador: 'Pedro Soto', fecha: '2026-10-31', monto: 999999 })
], '2026-11-01', '2026-11-30', new Map([[normalizar('Pedro Soto'),
     { ...bancoVacio(), numero: '123-456' }]]));

ok(informe.length === 2, 'una línea por colaborador');
ok(informe[0].colaborador === 'Pedro Soto' && informe[0].total === 110000,
   'suma los días confirmados del periodo y deja fuera lo de otro mes');
ok(informe[0].dias === 2 && informe[0].noVino === 1 && informe[0].sinConfirmar === 0,
   'cuenta los días que vino y los que no, por separado');
ok(informe[0].montos === 100000 && informe[0].ajustes === 10000,
   'los ajustes se ven aparte de los montos, igual que en el equipo');
ok(informe[0].banco.numero === '123-456' && informe[1].banco.numero === '',
   'los datos del banco los pone quien llama, desde las fichas');
ok(informe[1].total === 0 && informe[1].sinConfirmar === 1,
   'quien quedó sin confirmar aparece con total cero, no desaparece');
ok(informe[1].actividad === 'Pintacaritas',
   'y cada línea dice qué hizo, que es lo que distingue a un jinete de una pintacaritas');
ok(informeDeExtras([ex({ colaborador: '  ' })], '2026-11-01', '2026-11-30').length === 0,
   'una actividad sin nombre no arma una línea');
{
  const lista = [
    ex({ colaborador: 'Pedro Soto', fecha: '2026-11-15', monto: 50000 }),
    ex({ colaborador: 'Pedro Soto', fecha: '2026-11-14', monto: 50000, ajuste: 10000, motivo: 'Feriado' }),
    ex({ colaborador: 'Pedro Soto', fecha: '2026-11-16', estado: VINO.no })
  ];
  const d = diasDeColaborador(lista, 'pedro soto', '2026-11-01', '2026-11-30');
  ok(d.length === 2 && d[0].fecha === '2026-11-14' && d[0].ajuste === 10000 && d[0].motivo === 'Feriado'
     && d.reduce((s, x) => s + x.total, 0) === informeDeExtras(lista, '2026-11-01', '2026-11-30')[0].total,
     'día por día de un extra: los días que vino, en orden, con su ajuste, y suman lo de la línea');
  ok(d[0].ajustes?.length === 1 && d[0].ajustes[0].monto === 10000 && d[0].ajustes[0].motivo === 'Feriado'
     && d[1].ajustes?.length === 0,
     'día por día de un extra: su ajuste uno por uno, aunque la línea venga sin la lista');
}


/* ---------- Los datos de la transferencia ---------- */

console.log('\nDatos bancarios');

const bc = (p: Partial<Banco>): Banco => ({ ...bancoVacio(), ...p });

// **Lo que falta para transferir**, que es lo que el informe avisa antes de
// que alguien se siente a pagar con la planilla ya bajada.
ok(!sePuedeTransferir(bancoVacio()), 'una ficha vacía no permite transferir');
ok(JSON.stringify(faltaParaTransferir(bancoVacio()))
   === JSON.stringify(['banco', 'tipo de cuenta', 'número', 'RUT']),
   'y dice exactamente qué le falta, en palabras');
const bancoCompleto = bc({ banco: 'BancoEstado', tipo: 'Cuenta vista',
                      numero: '12345678', rut: '11.111.111-1' });
ok(sePuedeTransferir(bancoCompleto), 'con banco, tipo, número y RUT ya se puede');
ok(faltaParaTransferir(bancoCompleto).length === 0, 'y no falta nada');

// **El titular y el correo NO son obligatorios**, y por motivos distintos.
ok(sePuedeTransferir({ ...bancoCompleto, titular: '', correo: '' }),
   'sin titular ni correo se transfiere igual');
ok(titularDe(bancoCompleto, 'Ana Soto') === 'Ana Soto',
   'el titular en blanco es la propia persona: es el caso normal');
ok(titularDe({ ...bancoCompleto, titular: 'Juana Soto' }, 'Ana Soto') === 'Juana Soto',
   'y cuando la cuenta es de otra persona, manda el titular');

// El RUT se empareja para que la carga masiva del banco lo acepte, pero no
// se valida: el panel no está para corregirle el RUT a nadie.
ok(rutLimpio('12.345.678-9') === '12345678-9', 'se le quitan los puntos');
ok(rutLimpio('123456789') === '12345678-9', 'y se le pone el guion si no venía');
ok(rutLimpio('9.876.543-k') === '9876543-K', 'la K va en mayúscula');
ok(rutLimpio('  7.654.321-0 ') === '7654321-0', 'los espacios de los bordes no cuentan');
ok(rutLimpio('no es un rut') === 'no es un rut',
   'lo que no parece un RUT se devuelve tal cual, sin inventar');
ok(rutLimpio('') === '', 'y un RUT vacío sigue vacío');
ok(rutConPuntos('12345678-9') === '12.345.678-9' && rutConPuntos('9876543k') === '9.876.543-K',
   'para el banco, el RUT va con puntos y guion (00.000.000-0)');
ok(rutConPuntos('no es un rut') === 'no es un rut' && rutConPuntos('') === '',
   'y lo que no parece un RUT sale tal cual');
ok(numeroDeCuenta(' 00-123 456.78 ') === '0012345678' && numeroDeCuenta('') === '',
   'el número de cuenta va solo con dígitos, sin perder los ceros de adelante');


// **El tipo de cuenta es una lista cerrada.** Un valor inventado llegaría
// hasta la planilla del banco, así que se descarta en el servidor.
ok(limpiarBanco({ tipo: 'Cuenta corriente' }).tipo === 'Cuenta corriente',
   'un tipo de la lista se guarda');
ok(limpiarBanco({ tipo: 'cuenta de la abuela' }).tipo === '',
   'y uno inventado se descarta, en vez de viajar a la planilla del banco');
ok(TIPOS_CUENTA.length === 4, 'los tipos de cuenta en Chile son cuatro');
ok(limpiarBanco({ numero: '  123  ', banco: ' BancoEstado ' }).numero === '123'
   && limpiarBanco({ banco: ' BancoEstado ' }).banco === 'BancoEstado',
   'lo que venga del navegador se recorta');
ok(limpiarBanco(undefined).numero === '' && limpiarBanco(null).rut === '',
   'y si no viene nada, la ficha queda vacía en vez de reventar');

// Ida y deLaFila por la planilla, con la nota en su columna aparte —la que
// antes era toda la cuenta bancaria en texto libre—.
const filaBco = [
  'Pedro Soto', 'Show ecuestre', 'Sí',      // lo de la ficha, antes
  'la nota',                                 // la columna vieja de texto libre
  ...filaBanco(bc({
    titular: 'Juana Soto', rut: '11111111-1', banco: 'BancoEstado',
    tipo: 'Cuenta RUT', numero: '11111111', correo: 'juana@ejemplo.cl'
  }))
];
const deLaFila = leerBanco(filaBco, 4, 3);
ok(deLaFila.titular === 'Juana Soto' && deLaFila.numero === '11111111'
   && deLaFila.tipo === 'Cuenta RUT' && deLaFila.correo === 'juana@ejemplo.cl',
   'escribir y volver a leer devuelve los mismos campos');
ok(deLaFila.nota === 'la nota',
   'y la nota se lee de su propia columna, que es la vieja de texto libre');
ok(leerBanco([], 3, 2).banco === '',
   'una fila que no existe se lee vacía, no explota');
ok(Object.keys(COL_BANCO).length === 6 && filaBanco(bancoVacio()).length === 6,
   'seis campos y seis columnas: el encabezado y la fila no se pueden desalinear');

// **Los datos del banco son del administrador.** Igual que los sueldos: no
// hay ninguna pantalla de encargado que los reciba, y hay una prueba de la
// tabla de permisos que lo fija más arriba.
ok(!puede(ROL.encargado, 'configurar') && puede(ROL.admin, 'configurar'),
   'la plata y la configuración siguen siendo solo del administrador');


/* ---------- Teléfonos y correos con forma ---------- */

console.log('\nTeléfonos y correos');

// **La regla que se le pide a quien escribe**: el celular con el 9 y sin
// el +56. Pero se acepta como la gente lo escribe de verdad.
for (const escrito of ['912345678', '9 1234 5678', '+56912345678',
                       '+56 9 1234 5678', '56 9 1234-5678', '(9) 1234 5678',
                       '0 9 1234 5678', '  912345678  ']) {
  ok(telefonoNormal(escrito) === '+56 9 1234 5678',
     `"${escrito}" se guarda como +56 9 1234 5678`);
}
ok(telefonoParaEnlace('9 1234 5678') === '56912345678',
   'y para un enlace sale sin signos, como lo quiere WhatsApp');
ok(enlaceWhatsApp('9 1234 5678') === 'https://wa.me/56912345678',
   'de ahí sale el link directo a su conversación');
ok(enlaceWhatsApp('9 1234 5678', 'Hola Ana')
   === 'https://wa.me/56912345678?text=Hola%20Ana',
   'con el mensaje ya codificado, si se le pone uno');

// **No se inventa el 9.** Ocho dígitos no son un celular al que le falte
// el nueve: son un número que no sabemos leer, y completarlo mandaría un
// mensaje a un desconocido.
ok(celularChileno('12345678') === '', 'ocho dígitos no se completan solos');
ok(/falta el 9/.test(avisoTelefono('1234 5678')),
   'y la pantalla dice justamente eso: que parece faltarle el 9');

// Lo que no es un celular chileno se guarda tal cual, con su marca.
ok(telefonoNormal('22 2345 6789') === '22 2345 6789',
   'un fijo se guarda como se escribió, sin que el panel lo corrija');
ok(telefonoNormal('+1 415 555 0132') === '+1 415 555 0132',
   'y un número extranjero también');
ok(avisoTelefono('+1 415 555 0132').includes('WhatsApp'),
   'pero se avisa que con ese no se va a poder automatizar');
ok(enlaceWhatsApp('22 2345 6789') === '',
   'un fijo no da link: vacío es la señal de que no hay nada que ofrecer');
ok(telefonoNormal('') === '' && avisoTelefono('') === '',
   'un campo vacío no es un error: todavía no lo han llenado');
ok(telefonoNormal('pregunta por Juan') === 'pregunta por Juan',
   'y lo que claramente no es un número tampoco se toca');

// Un número ya normalizado no cambia al volver a guardarse: si cambiara,
// cada guardado movería el dato y las comparaciones fallarían.
ok(telefonoNormal(telefonoNormal('912345678')) === telefonoNormal('912345678'),
   'normalizar dos veces da lo mismo que normalizar una');

// Correos: minúsculas y sin bordes, y una validación deliberadamente simple
// —lo único que se puede atrapar acá es un error de tipeo evidente—.
ok(correoNormal('  Ana@Ejemplo.CL ') === 'ana@ejemplo.cl',
   'el correo se guarda en minúsculas y sin espacios');
ok(correoValido('ana@ejemplo.cl') && correoValido('a.b+c@sub.dominio.com'),
   'un correo normal pasa');
for (const malo of ['ana@ejemplo', 'ana ejemplo.cl', '@ejemplo.cl',
                    'ana@.cl', 'ana@ejemplo.c', 'a@b.cl, c@d.cl']) {
  ok(!correoValido(malo), `"${malo}" no pasa por correo`);
}
ok(avisoCorreo('') === '', 'un correo vacío no reclama');
ok(avisoCorreo('ana@ejemplo') !== '', 'uno a medio escribir sí');

// **La misma forma venga de donde venga.** Una reserva de Shopify y una
// anotada a mano tienen que quedar indistinguibles, que es lo que permite
// automatizar algo después sin adivinar el formato fila por fila.
ok(telefonoDe({ billing_address: { phone: '+56 9 8765 4321' } } as PedidoShopify)
   === '+56 9 8765 4321', 'el teléfono de un pedido se guarda normalizado');
ok(telefonoDe({ phone: '987654321' } as PedidoShopify) === '+56 9 8765 4321',
   'aunque el cliente lo haya escrito pelado en el checkout');
ok(emailDe({ email: 'Ana@Ejemplo.CL' } as PedidoShopify) === 'ana@ejemplo.cl',
   'y el correo en minúsculas');


/* ---------- Varios ajustes por turno ---------- */

console.log('\nPresupuestos: la capa que no toca el cupo');

{
  const HOY = '2026-11-01';
  const pre = (x: Partial<Presupuesto>): Presupuesto => ({
    id: 'PRE-1', fecha: '2026-11-14', cliente: 'Agencia Sur', email: '', documento: '', anticipo: null, saldoDias: null, uf: 0, fechaUF: '', horario: '', ley20393: false, acuerdos: '', contrato: '', contratoSubidoPor: '', contratoSubido: '', cambiosFecha: null, cancelacionDias: null, reembolso: null, devolucion: 0, canceladaPor: '', cancelada: '', diaAbierto: '', enviada: '', ultimoSeguimiento: '', contratoEnviado: '', seguimientoDias: null, avisoEvento: null,
    telefono: '', estado: ESTADO_PRESUPUESTO.enviado, validoHasta: '2026-11-16',
    token: '', notas: '', idReserva: '', creadoPor: 'jefe', creado: '', idCliente: '',
    invitados: 0, periodo: '', tipoEvento: '', grupo: '', descuento: 0, motivo: '',
    fila: 2, ...x
  });
  const li = (x: Partial<LineaPresupuesto>): LineaPresupuesto => ({
    presupuesto: 'PRE-1', concepto: 'Tradiciones', cantidad: 20,
    precio: 40000, personas: 20, descuento: 0, ivaIncluido: true, sigue: false, precioUF: 0,
    fila: 2, ...x
  });

  // --- Lo que se cotiza: menus que son gente, y cosas que no lo son. ---
  const lineas = [
    li({}),
    li({ concepto: 'Niños', cantidad: 10, precio: 19000, personas: 10 }),
    // El arriendo cuesta plata y no es ni una persona. Si las personas se
    // dedujeran de la cantidad, este "1" habria sumado una silla.
    li({ concepto: 'Arriendo del recinto', cantidad: 1, precio: 2500000, personas: 0 })
  ];
  ok(personasDeLineas(lineas) === 30,
     'las personas salen de su propia columna: el arriendo no suma una silla');
  ok(totalDe(lineas) === 20 * 40000 + 10 * 19000 + 2500000,
     'el total suma cantidad x precio de cada linea');

  // --- El precio es el negociado, no el de la pestana Menus. ---
  ok(totalDe([li({ cantidad: 20, precio: 35000 })]) === 700000,
     'un precio rebajado en la linea manda: la cotizacion es lo acordado');

  // --- LA prueba de esta capa: un presupuesto no mueve la ocupacion. ---
  const reservas = [r({ fecha: '2026-11-14', personas: 10 })];
  const soloDia = dia({ fecha: '2026-11-14', capacidad: 60 });
  const sinPre = ocupacionDe(reservas, soloDia);
  const posibles = posiblesPorDia([pre({})], lineas, HOY);
  const conPre = ocupacionDe(reservas, soloDia, CORTES, posibles);

  ok(conPre.tomadas === sinPre.tomadas && conPre.tomadas === 10,
     'con 30 personas cotizadas, las TOMADAS siguen siendo las 10 confirmadas');
  ok(conPre.quedan === sinPre.quedan && conPre.quedan === 50,
     'y QUEDAN los mismos 50 lugares: un presupuesto no le saca el lugar a nadie');
  ok(conPre.semaforo === sinPre.semaforo,
     'el semaforo tampoco se mueve por algo que todavia no esta confirmado');
  ok(conPre.presupuestadas === 30 && conPre.presupuestos === 1,
     'lo cotizado se ve aparte: 1 presupuesto, 30 personas posibles');

  // Y lo mismo del otro lado de la frontera: al sitio no se filtra.
  const alSitio = paraElSitio([conPre], 10);
  ok(Object.keys(alSitio[0]).sort().join(',') === 'fecha,pocos,quedan,quedanPagando',
     'al sitio siguen yendo cuatro campos: lo cotizado no cruza esa frontera');
  ok(alSitio[0].quedan === 50,
     'y el sitio sigue ofreciendo 50 lugares, no 20');

  // --- Cuando un presupuesto deja de contar ---
  ok(cuentaComoPosible(pre({}), HOY), 'uno enviado y vigente cuenta');
  ok(cuentaComoPosible(pre({ estado: ESTADO_PRESUPUESTO.borrador }), HOY),
     'un borrador tambien: es igual de posible, y el dia muestra su estado');
  ok(!cuentaComoPosible(pre({ idReserva: '7345141809369' }), HOY),
     'con reserva ya creada NO cuenta: esa gente la cuenta la reserva, y contarla dos veces mostraria el doble');
  ok(!cuentaComoPosible(pre({ estado: ESTADO_PRESUPUESTO.rechazado }), HOY),
     'un rechazado no cuenta');
  ok(!cuentaComoPosible(pre({ validoHasta: '2026-10-31' }), HOY),
     'uno vencido ayer tampoco');
  ok(cuentaComoPosible(pre({ validoHasta: HOY }), HOY),
     'el ULTIMO dia todavia vale: "valido hasta el 1" incluye el 1');
  ok(cuentaComoPosible(pre({ validoHasta: '' }), HOY),
     'sin fecha de vencimiento, no vence');

  // Lo que apaga a un aceptado es la RESERVA, no la palabra.
  ok(cuentaComoPosible(pre({ estado: ESTADO_PRESUPUESTO.aceptado }), HOY),
     'marcado "Aceptado" pero SIN reserva sigue contando: si no, esa gente no estaria en ninguna de las dos listas');

  // --- Varios presupuestos en el mismo dia se suman ---
  const dos = posiblesPorDia(
    [pre({ id: 'PRE-1' }), pre({ id: 'PRE-2' })],
    [...lineas, li({ presupuesto: 'PRE-2', concepto: 'Tradiciones', cantidad: 13, personas: 13 })],
    HOY
  );
  ok(dos.get('2026-11-14')!.presupuestos === 2,
     'dos cotizaciones del mismo dia se cuentan como dos');
  ok(dos.get('2026-11-14')!.personas === 43,
     'y su gente se suma: 30 + 13 = 43 posibles');
  ok(posiblesPorDia([pre({})], lineas, '2027-01-01').size === 0,
     'pasado el plazo, el dia deja de mostrar gente posible sin que nadie lo marque');

  // --- Vigencia ---
  ok(validoHastaDe('2026-11-01', 15) === '2026-11-16', '15 dias desde el 1 de noviembre');
  ok(validoHastaDe('2026-11-01', 0) === '',
     'cero dias es SIN vencimiento, no vencido hoy: un plazo de cero no puede matarlo al nacer');

  // --- Ida y vuelta contra la planilla ---
  const encP = ENCABEZADO_PRESUPUESTOS;
  const vuelta = leerPresupuestosDe([encP, filaPresupuesto(encP, pre({ notas: 'matrimonio' }))]);
  ok(vuelta.length === 1 && vuelta[0].id === 'PRE-1' && vuelta[0].notas === 'matrimonio',
     'un presupuesto escrito y vuelto a leer es el mismo');
  const encL = ENCABEZADO_LINEAS;
  const vueltaL = leerLineasDe([encL, filaLinea(encL, li({ personas: 0, concepto: 'Arriendo' }))]);
  ok(vueltaL.length === 1 && vueltaL[0].personas === 0,
     'una linea de cero personas se lee como cero, no se pierde');

  // Una fila a medio escribir no inventa una cotizacion.
  ok(leerPresupuestosDe([encP, ['', '2026-11-14']]).length === 0,
     'sin id no hay presupuesto que leer');
  ok(leerLineasDe([encL, ['PRE-1', '']]).length === 0,
     'una linea sin concepto no se lee: es una fila a medio escribir');

  // --- Dos lineas del mismo concepto son deliberadas ---
  const cortesia = normalizarLineas([
    { presupuesto: 'PRE-1', concepto: 'Tradiciones', cantidad: 20, precio: 40000, personas: 20 },
    { presupuesto: 'PRE-1', concepto: 'Tradiciones', cantidad: 5, precio: 0, personas: 5 }
  ]);
  ok(cortesia.length === 2,
     'dos lineas del mismo menu NO se juntan: 20 a precio y 5 de cortesia es un acuerdo, no un error');
  ok(normalizarLineas([
    { presupuesto: 'PRE-1', concepto: '  ', cantidad: 3, precio: 100, personas: 3 }
  ]).length === 0, 'una linea sin concepto se descarta al guardar');

  // --- Por vencer: el aviso de "apurate", distinto del de "se te paso" ---
  ok(diasParaVencer(pre({ validoHasta: '2026-11-04' }), HOY) === 3,
     'del 1 al 4 quedan tres dias');
  ok(diasParaVencer(pre({ validoHasta: HOY }), HOY) === 0,
     'el ultimo dia quedan cero, no es negativo');
  ok(diasParaVencer(pre({ validoHasta: '2026-10-31' }), HOY) === null,
     'uno YA vencido no tiene dias que queden: eso es otra pregunta');
  ok(diasParaVencer(pre({ validoHasta: '' }), HOY) === null,
     'y uno sin vencimiento tampoco');

  ok(porVencer(pre({ validoHasta: '2026-11-03' }), HOY), 'a dos dias, avisa');
  ok(porVencer(pre({ validoHasta: HOY }), HOY), 'el ultimo dia tambien avisa');
  ok(!porVencer(pre({ validoHasta: '2026-11-20' }), HOY),
     'a diecinueve dias no avisa: seria ruido todos los dias');
  ok(!porVencer(pre({ validoHasta: '2026-10-31' }), HOY),
     'uno VENCIDO no esta "por vencer": son dos avisos distintos y juntarlos borraria el que todavia se puede atender');
  ok(!porVencer(pre({ validoHasta: '2026-11-03', idReserva: '123' }), HOY),
     'con reserva ya creada el plazo dejo de importar');
  ok(!porVencer(pre({ validoHasta: '2026-11-03', estado: ESTADO_PRESUPUESTO.rechazado }), HOY),
     'y un rechazado tampoco');

  ok(vencidoSinCerrar(pre({ validoHasta: '2026-10-31' }), HOY),
     'uno vencido y sin cerrar se nombra: es una conversacion que se enfrio sola');
  ok(!vencidoSinCerrar(pre({ validoHasta: '2026-10-31', idReserva: '123' }), HOY),
     'uno vencido pero ya convertido NO: ese termino bien');
  ok(!vencidoSinCerrar(pre({ validoHasta: '2026-10-31',
                            estado: ESTADO_PRESUPUESTO.rechazado }), HOY),
     'ni uno rechazado: ese tambien termino');
  ok(!vencidoSinCerrar(pre({ validoHasta: '2026-11-03' }), HOY),
     'y uno vigente no esta vencido');

  // --- El IVA, que un presupuesto a una empresa tiene que desglosar ---
  // Los precios ya VIENEN con IVA (lo dijo el cliente), asi que el total no
  // se toca y el neto se calcula hacia atras.
  const d44 = desglosarIVA(44000);
  ok(d44.total === 44000,
     'el total NO cambia al desglosar: los precios ya traen el IVA, es lo que se cobra');
  ok(d44.neto === 36975, 'el neto sale de dividir por 1,19');
  ok(d44.iva === 7025, 'y el IVA, de restar el neto al total');

  // Lo que esto fija de verdad: los tres numeros CUADRAN, siempre. Con
  // neto x 0,19 el IVA de 44.000 daria 7.025,25 y la hoja no sumaria.
  for (const total of [0, 1, 7, 100, 19000, 44000, 70000, 107000, 2500000, 2975000, 999999]) {
    const d = desglosarIVA(total);
    ok(d.neto + d.iva === d.total,
       `neto + IVA da exactamente el total, con ${total}`);
    ok(d.neto >= 0 && d.iva >= 0, `y ninguno sale negativo, con ${total}`);
  }

  ok(desglosarIVA(0).total === 0 && desglosarIVA(0).iva === 0,
     'un presupuesto sin lineas no inventa un impuesto');
  ok(desglosarIVA(-5000).total === 0,
     'y un total negativo no existe: es cero, no un credito fiscal');
  ok(IVA === 0.19, 'la tasa es el 19% chileno, en un solo lugar del codigo');

  // El desglose es informativo y no toca lo que se guarda: la reserva que
  // sale de un presupuesto lleva el total negociado, con IVA, que es la
  // plata que hay que cobrar.
  const conIVA = reservaDesdePresupuesto(
    pre({ id: 'PRE-IVA', fecha: '2026-11-14', cliente: 'Agencia Austral' }),
    [li({ presupuesto: 'PRE-IVA', cantidad: 1, precio: 44000, personas: 1 })],
    [nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 })]
  );
  ok(conIVA.monto === 44000,
     'la reserva guarda el total CON IVA: es lo que se le cobra, no el neto');

  // --- El link del cliente ---
  const conToken = [
    pre({ id: 'PRE-1', token: 'abc123' }),
    // Uno sin token: todavía no se ha mandado.
    pre({ id: 'PRE-2', token: '' })
  ];
  ok(porToken(conToken, 'abc123')?.id === 'PRE-1', 'el token encuentra su presupuesto');
  ok(porToken(conToken, '') === null,
     'un token VACIO no encuentra nada, aunque haya presupuestos sin token: si calzara, entrar a /presupuesto/ sin nada abriria la cotizacion de otro cliente');
  ok(porToken(conToken, '   ') === null, 'ni con espacios');
  ok(porToken(conToken, 'ABC123') === null, 'ni con otras mayusculas');

  // --- Convertirlo en reserva ---
  {
    const catalogo = [
      nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 }),
      nuevoProducto({ nombre: 'Niños', precioEnLinea: 19000, precioEnLocal: 24000 })
    ];
    const r2 = reservaDesdePresupuesto(pre({ cliente: 'Agencia Sur' }), lineas, catalogo);

    ok(r2.monto === 20 * 40000 + 10 * 19000 + 2500000,
       'el monto de la reserva es el TOTAL NEGOCIADO del presupuesto, no el de la lista de precios');
    ok(r2.personas === 30, 'las personas son las del presupuesto');
    // El arriendo cuesta y no se cocina.
    ok(!r2.menu.includes('Arriendo'),
       'el arriendo NO va al menu: la cocina no prepara un arriendo del recinto');
    ok(r2.menu === '20 × Tradiciones + 10 × Niños',
       `el menu queda en el formato que la pagina del dia sabe leer — y fue: ${r2.menu}`);
    // Y de vuelta: lo que se escribe se tiene que poder desglosar.
    const vuelta2 = desglosarMenu(r2.menu, catalogo);
    ok(vuelta2.length === 2 && vuelta2[0].cantidad === 20,
       'y se desglosa de vuelta, que es de donde sale el "que preparar" del dia');
    ok(r2.estadoPago === ESTADO_PAGO.pendiente,
       'nace POR PAGAR: aceptar un presupuesto es comprometerse a venir, no haber transferido');
    ok(r2.tipoPago === '',
       'y sin modalidad, como cualquier reserva a mano: esa la escribe solo Shopify');

    // Un precio rebajado sobrevive la conversion, que es el punto entero.
    const rebajado = reservaDesdePresupuesto(
      pre({}), [li({ cantidad: 44, precio: 64000, personas: 44 })], catalogo);
    ok(rebajado.monto === 44 * 64000,
       'si se negocio a 64.000 la reserva vale 64.000 x 44, aunque la lista diga 44.000');
  }

  // --- El estado que se muestra resuelve el vencimiento solo ---
  ok(estadoVisible(pre({ validoHasta: '2026-10-31' }), HOY) === 'Vencida',
     'vencido se deduce de la fecha, no se guarda');
  ok(estadoVisible(pre({ idReserva: '123' }), HOY) === 'Ganada',
     'con reserva, la cotización se lee como ganada');
}

console.log('\nOrden alfabético de la gente');

// Lo pidió el cliente mirando el desplegable con que se agrega a alguien a un
// puesto: venía en el orden en que se grabó cada ficha. Lo que se comprueba
// acá es lo que ese orden tiene que resolver y una lista cruda no resuelve:
// una minúscula no manda a nadie al final, y un acento tampoco.
{
  const lista = [
    { nombre: 'Gloria' }, { nombre: 'hugo vergara' }, { nombre: 'Álvaro' },
    { nombre: 'Elvira Molina' }, { nombre: 'Bruno Cerendero' }
  ];
  const orden = [...lista].sort(porNombre).map((x) => x.nombre).join(' · ');
  ok(orden === 'Álvaro · Bruno Cerendero · Elvira Molina · Gloria · hugo vergara',
     'la lista va alfabetica, sin que la minuscula ni el acento la partan');
}

console.log('\nAjustes de un turno');

// Lo pidió el cliente con este ejemplo exacto: un extra positivo por hora
// extra y uno negativo por un adelanto, **cada uno con su motivo**.
const conDos = tu({
  asistencia: VINO.si, pagoJornada: 30000,
  ajustes: [{ monto: 5000, motivo: 'hora extra del montaje' },
            { monto: -20000, motivo: 'adelanto del viernes' }]
});
ok(totalAjustes(conDos.ajustes) === -15000, 'los ajustes se suman entre ellos');
ok(pagoDe(conDos) === 15000, 'y el turno paga la jornada más esa suma');
ok(motivosDe(conDos.ajustes) === 'hora extra del montaje · adelanto del viernes',
   'los motivos se muestran juntos, sin perder ninguno');

// La regla de siempre: un descuento mayor que todo deja el día en cero.
ok(pagoDe(tu({ asistencia: VINO.si, pagoJornada: 30000,
               ajustes: [{ monto: -50000, motivo: 'adelanto' }] })) === 0,
   'un descuento mayor que la jornada deja el día en cero, nunca en negativo');

// --- La ida y vuelta por las dos celdas de la planilla ---
ok(JSON.stringify(escribirAjustes([{ monto: -5000, motivo: 'llegó tarde' }]))
   === JSON.stringify(['-5000', 'llegó tarde']),
   'con UN ajuste la celda se ve igual que siempre: legible y editable a mano');
ok(JSON.stringify(escribirAjustes(conDos.ajustes))
   === JSON.stringify(['5000|-20000', 'hora extra del montaje|adelanto del viernes']),
   'con dos, las dos celdas quedan en paralelo');

const vueltaAjustes = leerAjustes('5000|-20000', 'hora extra|adelanto');
ok(vueltaAjustes.length === 2 && vueltaAjustes[1].monto === -20000
   && vueltaAjustes[1].motivo === 'adelanto',
   'y se leen de vuelta tal cual, con su signo y su motivo');

// **Lo que ya estaba escrito se sigue leyendo.** Una planilla anterior tiene
// un solo ajuste por celda y tiene que abrirse sin que nadie migre nada.
const viejo = leerAjustes('-5000', 'llegó tarde');
ok(viejo.length === 1 && viejo[0].monto === -5000 && viejo[0].motivo === 'llegó tarde',
   'una celda escrita cuando el ajuste era uno solo se lee como un ajuste');
ok(leerAjustes('', '').length === 0, 'y una celda vacía no inventa ninguno');

// Manda la lista de montos: si alguien edita a mano una celda y no la otra,
// los motivos que falten se leen vacíos en vez de desalinear los pares.
const cojo = leerAjustes('5000|-20000', 'hora extra');
ok(cojo.length === 2 && cojo[1].motivo === '' && cojo[1].monto === -20000,
   'si faltan motivos, los montos igual se leen en su posición');

// **Descontar y Sumar, con motivo y medio** (2026-11-20).
ok(montoConSigno(4000, 'resta') === -4000 && montoConSigno(-4000, 'suma') === 4000,
   'ajustes: el monto se escribe sin signo y el tipo lo pone');
const partes = partesDeMotivo('Adelanto · Transferencia · lo pidió el jueves');
ok(partes.razon === 'Adelanto' && partes.medio === 'Transferencia' && partes.nota === 'lo pidió el jueves',
   'ajustes: el motivo guardado se parte en razón, medio y nota');
ok(motivoDePartes({ razon: 'Hora extra', medio: '', nota: '' }) === 'Hora extra'
   && motivoDePartes({ razon: 'Mérito', medio: 'Efectivo', nota: ' ' }) === 'Mérito · Efectivo',
   'ajustes: se guarda solo lo que tiene algo, en orden');
ok(partesDeMotivo('llegó tarde').razon === 'Llegó tarde' && partesDeMotivo('se le pagó el taxi').nota === 'se le pagó el taxi',
   'ajustes: un motivo de antes se reconoce sin importar mayúsculas, y lo libre queda como nota');
ok(tipoDeAjuste({ monto: -5000, motivo: '' }) === 'resta' && tipoDeAjuste({ monto: 3000, motivo: '' }) === 'suma'
   && tipoDeAjuste({ monto: 0, motivo: 'Rompió algo' }) === 'resta' && tipoDeAjuste({ monto: 0, motivo: '', tipo: 'resta' }) === 'resta',
   'ajustes: el tipo sale de lo elegido, del signo o, en cero, del motivo');
const celdasAjustes = escribirAjustes([{ monto: montoConSigno(4000, 'resta'), motivo: 'Adelanto · Efectivo', tipo: 'resta' },
                             { monto: montoConSigno(10000, 'suma'), motivo: 'Feriado', tipo: 'suma' }]);
const vueltaConTipos = leerAjustes(celdasAjustes[0], celdasAjustes[1]);
ok(celdasAjustes[0] === '-4000|10000' && celdasAjustes[1] === 'Adelanto · Efectivo|Feriado'
   && totalAjustes(vueltaConTipos) === 6000,
   'ajustes: en la planilla queda igual que antes —monto con signo y motivo de texto— y el tipo no se guarda');

// **El ajuste desde el informe** (2026-11-21): el mismo dato que Turnos.
{
  const r = ajusteDelCuerpo({ tipo: 'resta', monto: '4.000', razon: 'Adelanto', medio: 'Transferencia', nota: 'lo pidió el jueves' });
  ok('ajuste' in r && r.ajuste.monto === -4000 && r.ajuste.motivo === 'Adelanto · Transferencia · lo pidió el jueves',
     'informe: un descuento queda como uno de Turnos, con signo y el motivo en sus tres partes');
  const s = ajusteDelCuerpo({ tipo: 'suma', monto: 10000, razon: 'Feriado' });
  ok('ajuste' in s && s.ajuste.monto === 10000 && s.ajuste.motivo === 'Feriado', 'informe: una suma, positiva');
  ok('error' in ajusteDelCuerpo({ tipo: 'resta', monto: 0, razon: 'Adelanto' }), 'informe: sin monto no se anota');
  ok('error' in ajusteDelCuerpo({ tipo: 'resta', monto: 4000 }), 'informe: sin motivo tampoco: es plata anotada después');
  ok('error' in ajusteDelCuerpo({ tipo: 'suma', monto: 4000, razon: 'Otro' }), 'informe: con Otro pide qué fue');
  ok('error' in ajusteDelCuerpo({ tipo: 'suma', monto: 4000, razon: 'Adelanto' }), 'informe: un motivo de descuento no vale para una suma');
  ok('error' in ajusteDelCuerpo({ tipo: 'suma', monto: 4000, razon: 'Mérito', medio: 'Cheque' }), 'informe: el medio, uno de los botones');
  ok('error' in ajusteDelCuerpo({ monto: 4000, razon: 'Mérito' }), 'informe: sin decir si descuenta o suma, no');
  const tur = (fecha: string, trabajador: string, asistencia: string) => ({ fecha, trabajador, puesto: '', asistencia,
    modalidad: '', pagoJornada: 0, horasExtra: 0, valorHora: 0, ajustes: [], propina: 0, fila: 2 });
  const dias = diasParaAjustar([tur('2026-11-08', 'Ana Soto', 'Sí'), tur('2026-11-07', 'ana soto', 'Sí'),
    tur('2026-11-06', 'Ana Soto', 'No'), tur('2026-11-05', 'Ana Soto', ''), tur('2026-11-01', 'Ana Soto', 'Sí'),
    tur('2026-11-07', 'Luis', 'Sí')], 'Ana Soto', '2026-11-02', '2026-11-08');
  ok(JSON.stringify(dias) === JSON.stringify(['2026-11-07', '2026-11-08']),
     'informe: se ajusta en los días que vino dentro del periodo, en orden; no en los que no vino ni sin marcar');
}

// **Fuera de turno** (2026-11-21): un adelanto de un día que no trabajó.
{
  const a = { id: 'AJ-1', fecha: '2026-11-11', trabajador: 'Ana Soto', monto: -20000,
    motivo: 'Adelanto · Transferencia', quien: 'pagos', cuando: '2026-11-11T15:00:00Z' };
  const filas = [ENCABEZADO_AJUSTES_SUELTOS, filaAjusteSuelto(ENCABEZADO_AJUSTES_SUELTOS, a)];
  const vuelta = leerAjustesSueltosDe(filas);
  ok(vuelta.length === 1 && vuelta[0].monto === -20000 && vuelta[0].motivo === 'Adelanto · Transferencia' && vuelta[0].fila === 2,
     'fuera de turno: la pestaña se escribe y se lee igual, con el monto con signo');
  const tur = (fecha: string, jornada: number) => ({ fecha, trabajador: 'Ana Soto', puesto: 'Garzón', asistencia: 'Sí',
    modalidad: 'Por turno', pagoJornada: jornada, horasExtra: 0, valorHora: 0, ajustes: [], propina: 5000, fila: 2 });
  const suelto = comoTurno(vuelta[0]);
  const linea = informeDelPeriodo([tur('2026-11-14', 45000), tur('2026-11-15', 45000), suelto], '2026-11-09', '2026-11-15')[0];
  ok(linea.dias === 2 && linea.total === 70000 && linea.ajustes === -20000 && linea.propina === 10000 && linea.modalidad === 'Por turno',
     'fuera de turno: el adelanto baja el sueldo de la semana, sin contar como día ni tocar la propina');
  const solo = informeDelPeriodo([suelto], '2026-11-09', '2026-11-15')[0];
  ok(solo.dias === 0 && solo.total === -20000, 'fuera de turno: solo, la semana queda en negativo; pagoDe() no lo habría descontado');
  ok(pagoDelTurno(suelto) === -20000 && pagoDelTurno(tur('2026-11-14', 45000)) === 45000,
     'fuera de turno: pagoDelTurno() es su monto tal cual, y en un turno es pagoDe()');
  const { paraBoletaDeTurno } = await import('./boletas.ts');
  ok(paraBoletaDeTurno(suelto) === 0
     && paraBoletaDeTurno(comoTurno({ ...vuelta[0], monto: -8000, motivo: 'Rompió algo' })) === -8000,
     'fuera de turno: un adelanto no baja la boleta; un Rompió algo sí, aunque no haya turno');
  ok(diasParaAjustar([tur('2026-11-14', 45000), suelto], 'Ana Soto', '2026-11-09', '2026-11-15').join() === '2026-11-14',
     'fuera de turno: no es un día para ajustar en Turnos');
  ok(diasQueNoSuman([suelto], '2026-11-09', '2026-11-15', (t) => t.trabajador, (t) => t.asistencia).size === 0,
     'fuera de turno: no aparece como día sin marcar');
}

// Un ajuste en cero y sin motivo es una fila que alguien abrió y no llenó.
ok(escribirAjustes([{ monto: 0, motivo: '' }])[0] === '',
   'un ajuste vacío no se guarda');
ok(leerAjustes('0', 'se le perdonó el atraso').length === 1,
   'pero uno en cero CON motivo sí: alguien lo escribió a propósito');

// El separador no puede venir dentro de un motivo, o partiría el ajuste en
// dos al volver a leerlo.
ok(!escribirAjustes([{ monto: 1000, motivo: 'a|b' }])[1].includes('|'),
   'el separador se saca de los motivos antes de guardar');

// Y el informe suma los ajustes de todos los turnos del periodo.
const conAjustes = informeDelPeriodo([
  tu({ trabajador: 'Ana', fecha: '2026-11-14', asistencia: VINO.si,
       pagoJornada: 30000,
       ajustes: [{ monto: 5000, motivo: 'hora extra' },
                 { monto: -20000, motivo: 'adelanto' }] })
], '2026-11-01', '2026-11-30');
ok(conAjustes[0].ajustes === -15000 && conAjustes[0].total === 15000,
   'el informe los suma en su columna y en el total');


/* ---------- Cerrar un día ---------- */

console.log('\nCierre del día');

const ce = (p: Partial<Cierre>): Cierre =>
  ({ fecha: '2026-11-14', quien: 'jefe', cuando: '2026-11-14 23:40', fila: 2, ...p });

ok(diaCerrado([ce({})], '2026-11-14'), 'un día con su fila está cerrado');
ok(!diaCerrado([ce({})], '2026-11-15'), 'y el de al lado no');
ok(cierreDe([ce({ quien: 'ana' })], '2026-11-14')?.quien === 'ana',
   'queda con el nombre de quien lo cerró, que es lo que permite preguntar');

const delSabado = [
  tu({ fecha: '2026-11-14', trabajador: 'Ana', asistencia: VINO.si, pagoJornada: 30000 }),
  tu({ fecha: '2026-11-14', trabajador: 'Luis', asistencia: VINO.sinMarcar })
];
const exDelSabado = [{ fecha: '2026-11-14', colaborador: 'Pedro',
  actividad: 'Show ecuestre', estado: '', monto: 50000, ajuste: 0, motivo: '', fila: 2 }];

const pendiente = faltaParaCerrar(delSabado, exDelSabado, '2026-11-14');
ok(pendiente.sinMarcar === 1, 'dice cuánta gente quedó sin marcar');
ok(pendiente.extrasSinConfirmar === 1, 'y cuántas actividades extras sin confirmar');
ok(pendiente.sinPropina, 'y avisa si vino gente y nadie anotó propina');

// **Lo único que bloquea es la asistencia.** Un turno sin marcar no suma
// nada, así que cerrar con turnos a medias sería cerrar con el total mal.
ok(!sePuedeCerrar(delSabado, exDelSabado, '2026-11-14'),
   'con alguien sin marcar no se puede cerrar');
const marcados = delSabado.map((t) => ({ ...t, asistencia: VINO.no }));
ok(sePuedeCerrar(marcados, exDelSabado, '2026-11-14'),
   'una vez marcados todos, sí — aunque queden extras sin confirmar');
ok(!sePuedeCerrar([], [], '2026-11-14'),
   'y un día sin nadie asignado no se cierra: no hay nada que cerrar');
ok(yaLlego('2026-11-14', '2026-11-14'), 'un día se cierra desde el mismo día');
ok(yaLlego('2026-11-14', '2026-11-20'), 'y después también');
ok(!yaLlego('2026-11-15', '2026-11-14'), 'pero no antes: un día que no llega no se cierra');
ok(!yaLlego('2026-12-01', '2026-11-30'), 'y se compara bien al cruzar de mes');

// Lo que el calendario muestra arriba: días pasados, con equipo, sin cerrar.
const porCerrar = diasPorCerrar(
  [tu({ fecha: '2026-11-14' }), tu({ fecha: '2026-11-15' }), tu({ fecha: '2026-11-21' })],
  [], [ce({ fecha: '2026-11-15' })], '2026-11-20'
);
ok(JSON.stringify(porCerrar) === JSON.stringify(['2026-11-14']),
   'el 15 ya está cerrado y el 21 todavía no pasa: queda solo el 14');
ok(diasPorCerrar([tu({ fecha: '2026-11-21' })], [], [], '2026-11-20').length === 0,
   'un día que no ha llegado no está pendiente: nadie puede decir quién vino');

// La ida y vuelta por la planilla.
const filasCierre = [
  ['Fecha', 'Cerrado por', 'Cuándo'],
  ['2026-11-14', 'jefe', '2026-11-14 23:40'],
  ['', 'nadie', '']
];
const leidos = leerCierresDe(filasCierre);
ok(leidos.length === 1 && leidos[0].quien === 'jefe' && leidos[0].fila === 2,
   'se lee una fila por día cerrado, y una sin fecha no cuenta');
ok(leerCierresDe([['Cerrado por']]).length === 0,
   'sin la columna Fecha no se interpreta nada');


// ---------- el pronóstico (MET Norway) ----------
// Chile está en UTC-3 en noviembre: 13:00 UTC son las 10:00 de acá.
const paso = (time: string, temp: number, uno?: [string, number, number?], seis?: [string, number, number?]) => ({
  time,
  data: {
    instant: { details: { air_temperature: temp } },
    ...(uno ? { next_1_hours: { summary: { symbol_code: uno[0] },
      details: { precipitation_amount: uno[1], probability_of_precipitation: uno[2] } } } : {}),
    ...(seis ? { next_6_hours: { summary: { symbol_code: seis[0] },
      details: { precipitation_amount: seis[1], probability_of_precipitation: seis[2] } } } : {})
  }
});
const met = { properties: { timeseries: [
  // Sábado 14 por hora. A las 02:00 UTC todavía es viernes 13 en Chile.
  paso('2026-11-14T02:00:00Z', 9, ['heavyrain', 4, 90], ['rain', 9, 90]),
  paso('2026-11-14T08:00:00Z', 8, ['rain_night', 2, 80], ['rain', 9, 80]),   // 05:00: fuera del horario
  paso('2026-11-14T13:00:00Z', 15, ['clearsky_day', 0, 0], ['fair_day', 0, 5]),
  paso('2026-11-14T17:00:00Z', 24, ['lightrainshowers_day', 0.3, 40], ['cloudy', 1, 40]),
  paso('2026-11-14T20:00:00Z', 21, ['partlycloudy_day', 0, 10], ['cloudy', 0, 10]),
  // Desde acá, de a seis horas: 06:00 UTC = 03:00 y 12:00 UTC = 09:00.
  paso('2026-11-15T06:00:00Z', 10, undefined, ['fog', 0, 0]),
  paso('2026-11-15T12:00:00Z', 14, undefined, ['partlycloudy_day', 0, 5]),
  paso('2026-11-15T18:00:00Z', 26, undefined, ['fair_day', 0, 0]),
  // El último día llega cortado en la madrugada: no toca el horario.
  paso('2026-11-16T06:00:00Z', 11, undefined, ['clearsky_night', 0, 0]),
  { time: 'basura', data: {} }
] } };
const pron = climaDe(met);
const pronDe = (f: string) => pron.find((c) => c.fecha === f);
ok(horaEnChile(new Date('2026-11-14T13:00:00Z')) === 10, 'las 13 UTC son las 10 en Chile en noviembre');
ok(pronDe('2026-11-13') === undefined,
   'la lluvia de la madrugada cae en el viernes de Chile, y fuera del horario no da ícono');
const sab = pronDe('2026-11-14');
ok(sab?.simbolo === 'lightrainshowers',
   'el sábado toma el peor símbolo del horario, no el de las 5 de la mañana');
ok(sab?.lluvia === 40, 'y la mayor probabilidad del horario: el 80% de la madrugada no cuenta');
ok(sab?.max === 24 && sab?.min === 8, 'las temperaturas son del día completo');
ok(sab?.mm === 2.3, 'los milímetros suman el día completo, una sola vez');
const dom = pronDe('2026-11-15');
ok(dom?.simbolo === 'partlycloudy',
   'con pasos de seis horas: la niebla de las 3 no cuenta, el periodo de las 9 a 15 sí');
ok(pronDe('2026-11-16') === undefined, 'un día sin nada en el horario no trae ícono');
ok(climaDe(null).length === 0 && climaDe({ properties: {} }).length === 0,
   'una respuesta rota da una lista vacía, no una excepción');
ok(iconoDe('clearsky_day').icono === '☀️' && iconoDe('rainshowers_night').texto === 'lluvia'
   && iconoDe('lightrainandthunder').texto === 'tormenta' && iconoDe('lightssleetshowers_day').texto === 'aguanieve'
   && iconoDe('heavyrain').texto === 'lluvia' && iconoDe('lightrain').texto === 'lluvia débil',
   'los símbolos de MET caen en su ícono, con o sin sufijo de día');
ok(iconoDe('algo_nuevo').texto === 'nublado', 'un símbolo desconocido se lee nublado, nunca despejado');
ok(climaEnPalabras(sab!) === 'Pronóstico: lluvia débil · máx 24° · mín 8° · 40% de lluvia · 2,3 mm',
   'el detalle redondea, dice todo y usa coma decimal');
ok(urlPronostico().includes('lat=-33.67') && !/\.\d{5}/.test(urlPronostico()),
   'MET pide como mucho cuatro decimales en las coordenadas');

/* ---------- el estado del pago, dicho en espanol ---------- */
// Lo que se GUARDA sigue siendo el codigo de Shopify; lo que se MUESTRA es
// espanol. La prueba fija las dos mitades, porque cambiar lo guardado
// rompe el webhook y cambiar lo mostrado vuelve a mezclar los idiomas.
ok(pagoEnEspanol('pending') === 'Sin pagar', 'pending se lee "Sin pagar" (2026-12-07: "Por pagar" es lo que se le debe al equipo)');
ok(pagoEnEspanol('paid') === 'Pagada' && pagoEnEspanol('cancelled') === 'Cancelada',
   'y los otros cuatro tambien tienen su palabra');
ok(pagoEnEspanol('PAID') === 'Pagada', 'da lo mismo como venga escrito');
ok(pagoEnEspanol('algo_nuevo') === 'algo_nuevo',
   'un codigo que el panel no conoce se muestra tal cual: mejor eso que una celda vacia');
ok(pagoEnEspanol('') === '', 'y uno vacio se queda vacio');
ok(pagoConGlosa('pending') === 'Sin pagar — paga cuando llegue',
   'en el formulario va la palabra y lo que significa, sin el codigo en ingles');
// **La abonada, verde punteado en todas partes** (2026-12-07): la pastilla, el
// ícono del día, la caja de Fudo y el formulario salen de la misma tabla.
ok(CLASE_PAGO.abonada.includes('border-dashed') && CLASE_PAGO.abonada.includes('verde')
   && !Object.values(CLASE_PAGO).some((c) => c.includes('cielo'))
   && COMO_VIENE.map((o) => `${o.palabra}:${o.tono}`).join() === 'Pagada:verde,Abonada:abonada,Sin pagar:ambar',
   'el pago de una reserva: Pagada verde, Abonada verde punteado, Sin pagar ámbar; ninguna en celeste');
ok(ESTADOS_QUE_LIBERAN.length === 3 && ESTADOS_QUE_VIENEN.length === 3,
   'seis estados, repartidos en los dos grupos que ofrece el formulario');
ok(ESTADOS_QUE_LIBERAN.every((e) => !ocupaLugar(r({ estadoPago: e }))),
   'los tres del grupo "ya no viene" liberan el cupo DE VERDAD: es la misma lista que mira ocupaLugar()');
ok(ESTADOS_QUE_VIENEN.every((e) => ocupaLugar(r({ estadoPago: e }))),
   'y los dos del grupo "viene" lo ocupan');


/* ---------- Lo que ya se pagó, y lo que falta ---------- */

console.log('\nPagos al equipo');
{
  const pago = (x: Partial<PagoEquipo>): PagoEquipo => ({
    id: 'PAGO-1', fecha: '2026-11-16', quien: 'Ana Soto',
    desde: '2026-11-09', hasta: '2026-11-15', monto: 50000,
    nota: '', registradoPor: 'jefe', concepto: '', fila: 2, ...x
  });

  // --- A transferir: la remuneración MÁS la propina ---
  ok(aTransferirDe(120000, 18000) === 138000,
     'a transferir es la remuneración más la propina: sale una sola plata a una sola cuenta');
  ok(aTransferirDe(120000, 0) === 120000, 'sin propina es la remuneración sola');
  ok(aTransferirDe(0, 0) === 0, 'y sin nada, cero');
  // La propina sigue fuera de pagoDe(): el costo del equipo no la ve. Eso
  // lo fija su propia prueba; acá lo que importa es que esta suma exista
  // SOLO para transferir.
  ok(aTransferirDe(-5000, 0) === 0, 'un total negativo no existe: es cero');

  // --- Qué pago cuenta en qué periodo ---
  const semana = { desde: '2026-11-09', hasta: '2026-11-15' };
  ok(cuentaEnPeriodo(pago({}), semana.desde, semana.hasta),
     'un pago por esa semana cuenta al mirar esa semana');
  ok(cuentaEnPeriodo(pago({}), '2026-11-01', '2026-11-30'),
     'y también al mirar el mes entero, que es como se usa');
  ok(!cuentaEnPeriodo(pago({}), '2026-11-10', '2026-11-12'),
     'pero NO al mirar tres días metidos dentro de esa semana: ese pago es de la semana, no de esos días');
  ok(!cuentaEnPeriodo(pago({}), '2026-12-01', '2026-12-31'),
     'ni en otro mes');
  ok(!cuentaEnPeriodo(pago({ desde: '', hasta: '' }), '2026-11-01', '2026-11-30'),
     'un pago sin periodo no cuenta en ninguno, en vez de colarse en todos');

  // --- Lo pagado se suma, y los pagos parciales se acumulan ---
  const pagos = [
    pago({ id: 'A', monto: 50000 }),
    pago({ id: 'B', monto: 30000 }),
    pago({ id: 'C', quien: 'Hugo Vergara', monto: 99000 }),
    pago({ id: 'D', monto: 999999, desde: '2026-12-05', hasta: '2026-12-05' })
  ];
  ok(pagadoDe(pagos, 'Ana Soto', semana.desde, semana.hasta) === 80000,
     'dos pagos parciales suman: 50.000 más 30.000');
  ok(pagadoDe(pagos, 'ANA soto', semana.desde, semana.hasta) === 80000,
     'y el nombre se compara normalizado, como en todo el panel');
  ok(pagadoDe(pagos, 'Hugo Vergara', semana.desde, semana.hasta) === 99000,
     'cada uno con lo suyo');
  ok(pagadoDe(pagos, 'Nadie', semana.desde, semana.hasta) === 0,
     'quien no tiene pagos lleva cero');
  ok(pagadoDe(pagos, '', semana.desde, semana.hasta) === 0,
     'y un nombre vacío no junta los pagos de todos');

  // Un pago en negativo es la corrección de uno de más, y resta.
  ok(pagadoDe([...pagos, pago({ id: 'E', monto: -20000 })],
              'Ana Soto', semana.desde, semana.hasta) === 60000,
     'un pago en negativo corrige uno de más sin borrar el rastro del primero');

  // --- El check: se deduce, no se guarda ---
  ok(estadoDePago(100000, 100000) === 'pagado', 'cubierto exacto es pagado');
  ok(estadoDePago(100000, 120000) === 'pagado', 'y de más también');
  ok(estadoDePago(100000, 40000) === 'parcial', 'una parte es parcial');
  ok(estadoDePago(100000, 0) === 'pendiente', 'nada es pendiente');
  ok(estadoDePago(0, 0) === 'pagado',
     'sin nada que transferir NO queda pendiente por cero pesos: alguien que no vino en todo el periodo no se persigue');

  ok(faltaDe(100000, 40000) === 60000, 'lo que falta es la resta');
  ok(faltaDe(100000, 150000) === 0, 'y nunca es negativo: no se le cobra de vuelta acá');

  // --- Ida y vuelta por la planilla ---
  const fila = filaPago({
    id: 'PAGO-X', fecha: '2026-11-16', quien: 'Ana Soto',
    desde: '2026-11-09', hasta: '2026-11-15', monto: 80000,
    nota: 'Transferencia 16/11', registradoPor: 'tesorera', concepto: 'Propina'
  }, ENCABEZADO_PAGOS);
  const vuelta = leerPagosDe([ENCABEZADO_PAGOS, fila.map(String)]);
  ok(vuelta.length === 1, 'una fila escrita se vuelve a leer');
  ok(vuelta[0].monto === 80000 && vuelta[0].quien === 'Ana Soto',
     'con su monto y su persona');
  ok(vuelta[0].nota === 'Transferencia 16/11' && vuelta[0].registradoPor === 'tesorera',
     'y con el rastro de quién lo anotó, que es lo que un check no deja');
  ok(vuelta[0].concepto === 'Propina', 'y con su concepto');
  // Una planilla de antes, sin la columna Concepto, se sigue leyendo.
  const vieja = leerPagosDe([ENCABEZADO_PAGOS.slice(0, -1),
    filaPago(pago({ id: 'V' }), ENCABEZADO_PAGOS.slice(0, -1)).map(String)]);
  ok(vieja.length === 1 && vieja[0].concepto === '',
     'una pestaña de antes, sin la columna Concepto, se lee igual: el pago queda sin concepto');
  ok(conceptoDe('propina') === 'Propina' && conceptoDe(' SUELDO ') === 'Sueldo'
     && conceptoDe('servicio') === 'Servicio' && conceptoDe('bono') === '',
     'el concepto se lee sin distinguir mayúsculas, y uno inventado se descarta');
  ok(pagoDelCuerpo({ quien: 'Ana', desde: '2026-11-09', hasta: '2026-11-15',
                     monto: 1000, concepto: 'regalo' })?.concepto === '',
     'del navegador tampoco se acepta un concepto inventado: llegaría a la planilla de Chipax');

  /* --- Sueldo y propina, cada uno con su pago --- */
  const sem = { desde: '2026-11-09', hasta: '2026-11-15' };
  const d0 = desglosePago([], 'Ana Soto', sem.desde, sem.hasta, 120000, 18000);
  ok(d0.sueldo.falta === 120000 && d0.propina.falta === 18000 && d0.total.falta === 138000,
     'sin pagos, falta el sueldo y falta la propina, por separado');
  const soloPropina = desglosePago([pago({ monto: 18000, concepto: 'Propina' })],
    'Ana Soto', sem.desde, sem.hasta, 120000, 18000);
  ok(soloPropina.propina.estado === 'pagado' && soloPropina.sueldo.estado === 'pendiente',
     'pagar la propina deja la propina pagada y el sueldo pendiente: son dos transferencias');
  const parcial = desglosePago([pago({ monto: 50000, concepto: 'Sueldo' })],
    'Ana Soto', sem.desde, sem.hasta, 120000, 18000);
  ok(parcial.sueldo.estado === 'parcial' && parcial.sueldo.falta === 70000
     && parcial.propina.falta === 18000,
     'una parte del sueldo deja el sueldo parcial, y la propina intacta');
  const viejo = desglosePago([pago({ monto: 130000 })],
    'Ana Soto', sem.desde, sem.hasta, 120000, 18000);
  ok(viejo.sueldo.estado === 'pagado' && viejo.propina.pagado === 10000
     && viejo.total.pagado === 130000,
     'un pago viejo sin concepto cubre primero el sueldo y lo que sobra va a la propina: el total no cambia');
  const viejoChico = desglosePago([pago({ monto: 40000 })],
    'Ana Soto', sem.desde, sem.hasta, 120000, 18000);
  ok(viejoChico.sueldo.pagado === 40000 && viejoChico.propina.pagado === 0,
     'y si no alcanza para el sueldo, no toca la propina');
  const extra = desglosePago([pago({ quien: 'Jinete', monto: 60000, concepto: 'Servicio' })],
    'Jinete', sem.desde, sem.hasta, 60000, 0);
  ok(extra.sueldo.estado === 'pagado' && extra.propina.debe === 0,
     'el servicio de una actividad extra cuenta en su parte, y no tiene propina');

  /* --- La boleta --- */
  ok(pideBoleta('equipo', false) && pideBoleta('extra', false),
     'quien cobra por turno y una actividad extra mandan boleta');
  ok(!pideBoleta('equipo', true), 'un contratado no: su sueldo va por la liquidación');
  const filaB = filaBoleta({ quien: 'Ana Soto', desde: sem.desde, hasta: sem.hasta,
    registradoPor: 'tesorera', cuando: '2026-11-16 10:00', nota: '', neto: null }, ENCABEZADO_BOLETAS);
  const boletas = leerBoletasDe([ENCABEZADO_BOLETAS, filaB]);
  ok(boletas.length === 1 && boletas[0].registradoPor === 'tesorera',
     'una boleta escrita se vuelve a leer, con quién la marcó');
  ok(!!boletaDe(boletas, 'ana SOTO', sem.desde, sem.hasta),
     'la boleta de la semana aparece al mirar esa semana');
  ok(!!boletaDe(boletas, 'Ana Soto', '2026-11-01', '2026-11-30'),
     'y al mirar el mes, igual que un pago');
  ok(!boletaDe(boletas, 'Ana Soto', '2026-11-16', '2026-11-22'),
     'pero no en la semana siguiente');
  ok(!boletaDe(boletas, 'Otra Persona', sem.desde, sem.hasta),
     'ni para otra persona');
  ok(boletaEnPlanilla(true, true) === 'Sí' && boletaEnPlanilla(true, false) === ''
     && boletaEnPlanilla(false, false) === 'No aplica',
     'en la planilla: Sí, en blanco si no llegó, y No aplica para un contratado');

  /* --- Copiar los datos de la transferencia: el formulario del banco (2026-11-21) --- */
  const ana = { titular: 'Ana Soto', rut: '11111111-1',
    banco: 'BancoEstado', tipo: 'Cuenta RUT', numero: '11111111', monto: 120000,
    correo: 'ana@correo.cl', glosa: glosaDe('Sueldo', '2026-11-09', '2026-11-15') };
  const texto = textoDatosBancarios(ana);
  ok(texto === ['Nombre y apellido: Ana Soto', 'RUT: 11.111.111-1', 'Banco: BancoEstado',
       'Tipo de cuenta: Cuenta RUT', 'Número de cuenta: 11111111', 'E-mail: ana@correo.cl'].join('\n'),
     'datos bancarios: cada dato con el nombre de su campo, en el orden del formulario (para el ✨ que lo rellena)');
  ok(!/120000|Sueldo/.test(texto), 'sin el monto ni la glosa: van aparte, no son campos de ese formulario');
  ok(!textoDatosBancarios({ ...ana, correo: '' }).includes('E-mail'),
     'sin correo no va su línea: es opcional');
  ok(montoParaPegar(147000) === '147000' && montoParaPegar(42500.4) === '42500' && montoParaPegar(-5) === '0',
     'el monto se copia solo con dígitos, sin signo peso ni puntos');
  ok(JSON.stringify(ORDEN_TRANSFERENCIA.slice(0, 6).map((k) => NOMBRE_COLUMNA_TRANSFERENCIA[k]))
     === JSON.stringify(['Nombre y apellido', 'RUT', 'Banco', 'Tipo de cuenta', 'Número de cuenta', 'E-mail']),
     'las columnas de la planilla para el banco: los mismos rótulos, en el mismo orden');
  ok(filaTransferencia(ana)[ORDEN_TRANSFERENCIA.indexOf('monto')] === '120000',
     'en la planilla, el monto va sin puntos ni signo peso: es lo que un banco acepta pegar');
  ok(glosaDe('Propina', '2026-11-09', '2026-11-15').length <= 30,
     'y la glosa cabe en los 30 caracteres que dejan los bancos');
  ok(ORDEN_TRANSFERENCIA.every((k) => !!NOMBRE_COLUMNA_TRANSFERENCIA[k]),
     'cada columna de la planilla para el banco tiene su nombre');
  const filaAna = filaTransferencia({ ...ana, rut: '9.876.543-k', numero: '00-123-45678-09' });
  ok(filaAna[ORDEN_TRANSFERENCIA.indexOf('rut')] === '9.876.543-K'
     && filaAna[ORDEN_TRANSFERENCIA.indexOf('numero')] === '001234567809',
     'la planilla lleva el RUT con puntos y la cuenta solo con dígitos, con sus ceros de adelante');
  ok(texto.split('\n').map((l) => l.slice(l.indexOf(': ') + 2)).join('|')
     === filaTransferencia(ana).slice(0, 6).join('|'),
     'copiar y la planilla para el banco dicen lo mismo: los valores son las primeras seis celdas de la fila');
  ok(CONCEPTO.propina === 'Propina', 'el concepto propina se llama así en la planilla');

  ok(leerPagosDe([ENCABEZADO_PAGOS]).length === 0, 'una pestaña vacía no inventa pagos');
  ok(leerPagosDe([]).length === 0, 'y una que no existe tampoco');
  // Una fila sin nombre no es un pago a nadie: se saltea.
  ok(leerPagosDe([ENCABEZADO_PAGOS, ENCABEZADO_PAGOS.map(() => '')]).length === 0,
     'una fila sin trabajador se saltea en vez de contarse como un pago de cero');

  // --- Lo que llega del navegador, limpiado ---
  const bueno = pagoDelCuerpo({
    quien: ' Ana Soto ', monto: '80.000', desde: '2026-11-09', hasta: '2026-11-15'
  });
  ok(bueno?.monto === 80000 && bueno?.quien === 'Ana Soto',
     'el monto se vuelve entero y el nombre se recorta');
  ok(pagoDelCuerpo({ quien: '', monto: 1, desde: '2026-11-09', hasta: '2026-11-15' }) === null,
     'sin trabajador no hay pago');
  ok(pagoDelCuerpo({ quien: 'Ana', monto: 0, desde: '2026-11-09', hasta: '2026-11-15' }) === null,
     'un pago de cero no es un pago');
  ok(pagoDelCuerpo({ quien: 'Ana', monto: 100, desde: 'cualquier cosa', hasta: '2026-11-15' }) === null,
     'con una fecha que no se entiende, no se guarda nada');
  ok(pagoDelCuerpo({ quien: 'Ana', monto: 100, desde: '2026-11-15', hasta: '2026-11-09' }) === null,
     'ni con el periodo al revés');
  ok(pagoDelCuerpo({ quien: 'Ana', monto: -5000, desde: '2026-11-09', hasta: '2026-11-15' })?.monto === -5000,
     'un negativo SÍ se acepta: es la corrección de un pago de más');

  // El id se arma solo y no se acepta de afuera, igual que el token de un
  // presupuesto: es parte del rastro, no un dato del navegador.
  ok(nuevoIdPago(0) !== nuevoIdPago(1), 'dos pagos no comparten id');
  ok((pagoDelCuerpo({ quien: 'Ana', monto: 1, desde: '2026-11-09', hasta: '2026-11-15',
                      id: 'MIO', registradoPor: 'otro' } as unknown) as Record<string, unknown>)
       ?.id === undefined,
     'el id y quién lo registró NO se aceptan del navegador');
}

/* ---------- El link personal: qué periodo abre y qué pagos muestra ---------- */

console.log('\nEl link personal del trabajador');
{
  const pago = (x: Partial<PagoEquipo>): PagoEquipo => ({
    id: 'PAGO-1', fecha: '2026-11-16', quien: 'Ana Soto',
    desde: '2026-11-09', hasta: '2026-11-15', monto: 50000,
    nota: '', registradoPor: 'jefe', concepto: '', fila: 2, ...x
  });

  /* --- Abre en la semana PASADA, que es la que le están pagando --- */
  // Se paga el lunes la semana que terminó el domingo, así que lo primero
  // que alguien quiere ver es ésa y no la que va corriendo.
  ok(semanaPorDefecto('2026-11-03') === '2026-10-26',
     'un martes abre en la semana pasada, no en la que va corriendo');
  ok(semanaPorDefecto('2026-11-02') === '2026-10-26',
     'y el lunes mismo también: es justo el día en que se paga');
  ok(semanaPorDefecto('2026-11-08') === '2026-10-26',
     'el domingo en la tarde sigue siendo la pasada: la actual todavía no termina');
  ok(semanaPorDefecto('2026-11-09') === '2026-11-02',
     'y al lunes siguiente se corre una semana sola');
  ok(rangoDelPeriodo(semanaPorDefecto('2026-11-03')).hasta === '2026-11-01',
     'la semana pasada termina el domingo anterior a hoy');
  // No depende de que haya turnos: abrir siempre en el mismo lugar es el
  // punto. Una semana vacía lo dice con palabras en la pantalla.
  ok(semanaPorDefecto('2026-11-03') === semanaPorDefecto('2026-11-03'),
     'no mira los turnos: el periodo que abre no cambia según lo que haya anotado');

  /* --- Las pastillas que se ofrecen --- */
  // **Ninguno cae en la semana pasada, y es a propósito**: si hubiera uno,
  // la prueba de que esa pastilla "va siempre" pasaría por casualidad —y de
  // hecho pasaba, hasta que una mutación lo delató.
  const suyos: Turno[] = [
    tu({ fecha: '2026-10-24', asistencia: VINO.si, pagoJornada: 30000 }),
    tu({ fecha: '2026-09-12', asistencia: VINO.si, pagoJornada: 30000 }),
    // Un turno de mañana: no es un periodo que alguien venga a revisar.
    tu({ fecha: '2026-11-21' })
  ];
  const p1 = periodosDelLink(suyos, '2026-11-03');
  ok(p1.semanas[0] === '2026-11-02', 'la primera pastilla es la semana en curso');
  ok(p1.semanas.includes('2026-10-26'),
     'y la pasada va siempre, aunque no tenga ni un turno: es la que abre por defecto');
  ok(p1.semanas.includes('2026-10-19') && p1.semanas.includes('2026-09-07'),
     'más las semanas que sí tienen turnos');
  ok(!p1.semanas.includes('2026-11-16'),
     'una semana que todavía no llega NO se ofrece: no hay nada que revisar ahí');
  ok(p1.semanas.join() === [...p1.semanas].sort().reverse().join(),
     'van de la más nueva a la más vieja');
  ok(p1.meses[0] === '2026-11' && p1.meses.includes('2026-10') && p1.meses.includes('2026-09'),
     'los meses igual, con el actual primero');
  ok(periodosDelLink(suyos, '2026-11-03', 2, 1).semanas.length === 2
     && periodosDelLink(suyos, '2026-11-03', 2, 1).meses.length === 1,
     'se recortan a unas pocas: veinte pastillas no son un filtro');
  // Sin un solo turno la pantalla igual tiene con qué abrir.
  const vacio = periodosDelLink([], '2026-11-03');
  ok(vacio.semanas.length === 2 && vacio.semanas.includes('2026-10-26'),
     'quien no tiene ningún turno igual ve la semana pasada y la actual');
  ok(vacio.meses.length === 1 && vacio.meses[0] === '2026-11',
     'y el mes en curso');

  /* --- La escalera de semanas del link personal --- */
  ok(semanasEntre('2026-11-02', '2026-11-02') === 0
     && semanasEntre('2026-11-02', '2026-10-26') === -1
     && semanasEntre('2026-11-02', '2026-11-16') === 2
     && semanasEntre('2026-11-02', '2026-03-02') === -35,
     'semanasEntre cuenta hacia los dos lados, también cruzando el cambio de horario');
  ok(etiquetaSemana('2026-11-02', '2026-11-04') === 'En curso'
     && etiquetaSemana('2026-10-26', '2026-11-04') === 'Semana pasada'
     && etiquetaSemana('2026-11-09', '2026-11-04') === 'Próxima semana'
     && etiquetaSemana('2026-10-12', '2026-11-04') === 'Hace 3 semanas'
     && etiquetaSemana('2026-11-16', '2026-11-04') === 'En 2 semanas',
     'cada semana dice qué es, no solo sus fechas');
  ok(etiquetaSemana('2026-11-02', '2026-11-08') === 'En curso',
     'el domingo todavía es la semana en curso: parte en lunes');
  const esc = escaleraDeSemanas(suyos, '2026-11-03');
  ok(esc.slice(0, 4).join() === '2026-11-16,2026-11-09,2026-11-02,2026-10-26',
     'arriba lo que viene: una semana futura con turno, la próxima, la en curso y la pasada');
  ok(esc.includes('2026-10-19') && esc.includes('2026-09-07'),
     'abajo las anteriores que tienen turnos');
  ok(esc.join() === [...esc].sort().reverse().join(), 'de la más nueva a la más vieja');
  ok(escaleraDeSemanas([], '2026-11-03').join() === '2026-11-09,2026-11-02,2026-10-26',
     'sin un solo turno igual están la próxima, la en curso y la pasada');

  /* --- El periodo llega de la URL, así que se comprueba --- */
  ok(esPeriodo('2026-11'), 'un mes es un periodo');
  ok(esPeriodo('2026-11-09'), 'y un día también: lleva a su semana');
  ok(!esPeriodo('chao') && !esPeriodo('') && !esPeriodo('2026-13'),
     'basura, vacío y un mes 13 NO lo son: sin esto el rango saldría con NaN y la página se vería vacía sin decir por qué');
  // `esFecha()` mira la forma y no el calendario, que es la tolerancia de
  // todo el proyecto. Un día que no existe pasa el filtro y se corre solo a
  // una semana real, o sea a un periodo vacío — la página lo dice con
  // palabras. Queda fijado para que nadie lo "arregle" creyendo que rompe.
  ok(esPeriodo('2026-11-99'),
     'un día imposible pasa el filtro: esFecha() mira la forma, igual que en el resto del proyecto');
  ok(esFecha(rangoDelPeriodo('2026-11-99').desde)
     && esFecha(rangoDelPeriodo('2026-11-99').hasta),
     'y aun así sale un rango con forma de fecha, así que la pantalla no se cae: queda un periodo vacío');

  /* --- Los pagos del periodo, uno por uno --- */
  const pagos = [
    pago({ id: 'A', monto: 50000, fecha: '2026-11-16' }),
    pago({ id: 'B', monto: 30000, fecha: '2026-11-18' }),
    pago({ id: 'C', quien: 'Hugo Vergara', monto: 99000 }),
    pago({ id: 'D', monto: 70000, desde: '2026-11-02', hasta: '2026-11-08' })
  ];
  const suya = pagosEnPeriodo(pagos, 'Ana Soto', '2026-11-09', '2026-11-15');
  ok(suya.length === 2, 'solo los pagos de esa persona por ese periodo');
  ok(suya[0].id === 'B', 'del más nuevo al más viejo: el último que llegó va arriba');
  ok(suya.reduce((s, x) => s + x.monto, 0)
     === pagadoDe(pagos, 'Ana Soto', '2026-11-09', '2026-11-15'),
     'la lista suma exactamente lo mismo que pagadoDe(): una sola condición de qué cuenta');
  ok(!pagosEnPeriodo(pagos, 'Ana Soto', '2026-11-09', '2026-11-15')
       .some((x) => x.quien === 'Hugo Vergara'),
     'y nunca aparece el pago de otra persona, que es lo único que esta página no puede mostrar');
  ok(pagosEnPeriodo(pagos, '', '2026-11-01', '2026-11-30').length === 0,
     'un nombre vacío no junta los pagos de todos');
  ok(pagosEnPeriodo(pagos, 'Ana Soto', '2026-11-01', '2026-11-30').length === 3,
     'al mirar el mes se ven los pagos de sus dos semanas');

  /* --- El aviso del pago que no cabe en el periodo --- */
  // Un pago por una quincena no cuenta al mirar una sola de sus semanas, y
  // para quien abre su link eso se lee como "no me pagaron".
  const quincena = [pago({ id: 'Q', monto: 160000, desde: '2026-11-02', hasta: '2026-11-15' })];
  ok(pagadoDe(quincena, 'Ana Soto', '2026-11-09', '2026-11-15') === 0,
     'el pago de una quincena no se cuenta al mirar una de sus semanas');
  const aviso = pagosQueNoCaben(quincena, 'Ana Soto', '2026-11-09', '2026-11-15');
  ok(aviso.length === 1 && aviso[0].id === 'Q',
     'pero se nombra, para que no se lea como que no le pagaron');
  ok(pagosQueNoCaben(quincena, 'Ana Soto', '2026-11-01', '2026-11-30').length === 0,
     'al mirar el mes ya cabe, así que no hay nada que avisar');
  ok(pagosQueNoCaben(pagos, 'Ana Soto', '2026-11-09', '2026-11-15').length === 0,
     'un pago que cabe entero no dispara el aviso');
  ok(pagosQueNoCaben(quincena, 'Ana Soto', '2026-12-01', '2026-12-31').length === 0,
     'ni uno que no toca el periodo para nada');
  ok(pagosQueNoCaben(quincena, 'Hugo Vergara', '2026-11-09', '2026-11-15').length === 0,
     'y el aviso tampoco delata el pago de otra persona');
}

/* ---------- Lo que va a costar el equipo de un día ---------- */

console.log('\nCosto planificado del día');
{
  const tu = (x: Partial<Turno>): Turno => ({
    fecha: '2026-11-14', trabajador: 'Ana', puesto: 'Garzón', asistencia: '',
    modalidad: '', pagoJornada: 30000, horasExtra: 0, valorHora: 4000,
    ajustes: [], propina: 0, fila: 2, ...x
  } as Turno);

  const plan = [tu({ trabajador: 'Ana' }), tu({ trabajador: 'Beto' }),
                tu({ trabajador: 'Caro' })];

  // **Lo que arregla esta función**: antes de pasar lista, costoDelDia da
  // cero, y un cero en la tarjeta se lee como "no cuesta nada".
  ok(costoDelDia(plan, '2026-11-14') === 0,
     'sin marcar a nadie, el costo confirmado es cero — correcto, pero no es lo que se pregunta al planificar');
  ok(costoPlanificado(plan, '2026-11-14') === 90000,
     'el planificado SÍ cuenta a los tres: es lo que va a costar ese día');

  // Quien ya dijo que no vino se cae; los demás siguen contando.
  const conFalta = [tu({ trabajador: 'Ana', asistencia: VINO.no }),
                    tu({ trabajador: 'Beto' }),
                    tu({ trabajador: 'Caro', asistencia: VINO.si })];
  ok(costoPlanificado(conFalta, '2026-11-14') === 60000,
     'quien no vino se cae solo, y el que falta por marcar sigue contando');

  // Ya marcado todo, los dos números son el mismo: no hay que aprender a
  // interpretar la tarjeta según el día que sea.
  const todoMarcado = plan.map((t) => ({ ...t, asistencia: VINO.si }));
  ok(costoPlanificado(todoMarcado, '2026-11-14') === costoDelDia(todoMarcado, '2026-11-14'),
     'con la lista pasada, el planificado converge exactamente al confirmado');

  // Un contratado no suma jornada ni acá: su sueldo no sale de esta caja.
  ok(costoPlanificado([tu({ modalidad: 'Contratado' })], '2026-11-14') === 0,
     'un contratado no suma jornada en el planificado tampoco');
  ok(costoPlanificado([tu({ modalidad: 'Contratado', horasExtra: 2 })], '2026-11-14') === 8000,
     'pero sus horas extra sí: esas son del día y se pagan aparte');

  ok(costoPlanificado(plan, '2026-11-15') === 0, 'otro día no suma nada');
}

/* ---------- Los eventos del CRM del socio ---------- */

console.log('\nEventos del CRM');
{
  // La forma real de la respuesta, con la basura que trae de verdad: un
  // evento fechado en 2007 por un tipeo, invitados en null, tipo vacío.
  const crudo = {
    origen: 'crm-asadosycorderos',
    total: 7,
    eventos: [
      { id: 'a', etapa: 'Ganado', confirmado: true, empresa: 'brasas',
        nombre: 'Matrimonio Perez ',
        tipo_evento: 'Otro', lugar: 'Lo Pirque', tipo_fecha: 'fecha',
        fecha: '2026-11-07', periodo_inicio: null, periodo_fin: null,
        invitados: 58, vendedor: 'Teresita Mujica' },
      { id: 'b', etapa: 'Contactado', confirmado: false, empresa: 'brasas',
        tipo_evento: 'Corporativo', lugar: 'Lo Pirque', tipo_fecha: 'fecha',
        fecha: '2026-11-07', periodo_inicio: null, periodo_fin: null,
        invitados: null, vendedor: 'Carmen Barros' },
      // Lo vendió Brasas pero NO es en nuestro recinto: no ocupa nada acá.
      { id: 'c', etapa: 'Ganado', confirmado: true, empresa: 'brasas',
        tipo_evento: 'Corporativo', lugar: 'Otro', tipo_fecha: 'fecha',
        fecha: '2026-11-24', invitados: 60, vendedor: 'Ismael Barros' },
      // Lo vendió el socio pero SÍ es acá: ocupa igual.
      { id: 'd', etapa: 'Ganado', confirmado: true, empresa: 'ayc',
        tipo_evento: 'Otro', lugar: 'Lo Pirque', tipo_fecha: 'fecha',
        fecha: '2026-11-22', invitados: 150, vendedor: 'Cristóbal' },
      { id: 'e', etapa: 'Ganado', confirmado: true, empresa: 'ayc',
        tipo_evento: 'Matrimonio', lugar: 'Calicanto', tipo_fecha: 'fecha',
        fecha: '2026-11-07', invitados: 200, vendedor: 'Carmen Barros' },
      // Un período nuestro: meses aproximados, sin día.
      { id: 'f', etapa: 'Nuevo', confirmado: false, empresa: 'brasas',
        tipo_evento: 'Matrimonio', lugar: 'Lo Pirque', tipo_fecha: 'periodo',
        fecha: null, periodo_inicio: '2027-07-01', periodo_fin: '2027-08-01',
        invitados: 120, vendedor: 'Carmen Barros' },
      // El tipeo de 2007: se lee igual, no tumba nada.
      { id: 'g', etapa: 'Nuevo', confirmado: false, empresa: 'brasas',
        tipo_evento: '', lugar: 'Lo Pirque', tipo_fecha: 'fecha',
        fecha: '2007-03-20', invitados: 60, vendedor: '' }
    ]
  };
  const ev = leerEventos(crudo);
  ok(ev.length === 7, 'se leen los siete, basura incluida');
  ok(ev[1].invitados === 0, 'invitados en null se lee cero, no NaN');
  ok(ev[6].tipo === '' && ev[6].fecha === '2007-03-20',
     'un tipo vacío y una fecha absurda no rompen la lectura');
  ok(ev[5].fecha === '' && ev[5].periodoInicio === '2027-07-01',
     'un período no trae fecha y sí sus dos meses');

  // **El nombre del cliente sí se lee, desde el 2026-11-03.** Hasta ese día
  // no, mientras Felipe lo decidía. Viene con espacios de sobra —en los datos
  // de verdad, `'FELIPE IZQUIERDO '`— y `texto()` los saca: un nombre con un
  // espacio al final se ve mal justo donde va a quedar al lado de un monto.
  ok(ev[0].nombre === 'Matrimonio Perez', 'el nombre del cliente entra al panel');
  ok(leerEventos({ eventos: [{ id: 'x', nombre: '  ACME  ' }] })[0].nombre === 'ACME',
     'y entra sin los espacios de sobra');

  // **Ésta es la prueba que fija la decisión del filtro.** La guía del socio
  // recomienda `empresa=brasas`; para ocupar el recinto manda `lugar`, y los
  // dos conjuntos difieren en las DOS direcciones.
  const deBrasasEnOtroLado = ev.find((x) => x.id === 'c')!;
  const delSocioAcá = ev.find((x) => x.id === 'd')!;
  ok(!esNuestro(deBrasasEnOtroLado),
     'un evento vendido por Brasas en otro recinto NO ocupa nuestro día');
  ok(esNuestro(delSocioAcá),
     'un evento vendido por el socio en Lo Pirque SÍ ocupa nuestro día');
  ok(!esNuestro(ev.find((x) => x.id === 'e')!), 'Calicanto no es nuestro');
  ok(NUESTRO_LUGAR === 'Lo Pirque', 'el lugar nuestro es el que escribe el CRM');

  // Un espacio de más no puede hacer desaparecer un evento.
  ok(esNuestro({ ...ev[0], lugar: '  lo pirque ' }),
     'el lugar se compara normalizado');

  ok(!tieneDia(ev[5]), 'un período no cae en ningún día');
  ok(tieneDia(ev[0]), 'uno con fecha sí');

  const dias = eventosPorFecha(ev);
  // Tres FECHAS, no tres eventos: el 7 tiene dos y es un solo día.
  ok(dias.size === 3,
     'tres días nuestros con fecha —el 7, el 22 y el de 2007— y nada de Calicanto');
  ok(!dias.has('2026-11-24'), 'el de "Otro" no aparece en ningún día nuestro');

  const d7 = dias.get('2026-11-07')!;
  ok(d7.confirmados.length === 1 && d7.tentativos.length === 1,
     'el 7 tiene un ganado y un tentativo, separados');
  ok(d7.personasConfirmadas === 58, 'las personas confirmadas del 7 son 58');
  ok(d7.personasTentativas === 0, 'el tentativo sin invitados suma cero');

  // El caso real que nadie vio: el sitio ofrecía 112 lugares ese sábado.
  ok(haySobreventa(d7, 112) === false,
     '58 personas caben en 112: no hay sobreventa, pero hay que saberlo');
  const d22 = dias.get('2026-11-22')!;
  ok(haySobreventa(d22, 120) === true,
     'el 22 el CRM tiene 150 confirmadas y el sitio ofrecía 120: eso sí es sobreventa');

  const periodos = periodosNuestros(ev);
  ok(periodos.length === 1 && periodos[0].id === 'f',
     'el período nuestro se devuelve aparte, no se descarta');

  // **`confirmado` se deriva de la etapa y no se lee del campo.** Si los dos
  // dijeran cosas distintas, el panel tiene que obedecer a la etapa — que es
  // lo que el propio CRM usa para pintar su calendario.
  const mentiroso = leerEventos({ eventos: [
    { id: 'z', etapa: 'Cotizado', confirmado: true, lugar: 'Lo Pirque',
      tipo_fecha: 'fecha', fecha: '2026-12-05', invitados: 40 }
  ] });
  ok(mentiroso[0].confirmado === false,
     'un "confirmado: true" con etapa Cotizado NO cuenta como confirmado');
  ok(eventosPorFecha(mentiroso).get('2026-12-05')!.personasConfirmadas === 0,
     'y por lo tanto no suma gente confirmada a ese día');

  // --- Anotar un ganado del socio como reserva nuestra (2026-11-03) -------
  //
  // Lo pidió el cliente: *"cuando viene un presupuesto ganado desde el CRM,
  // nosotros lo convertimos en una reserva y le damos las informaciones que
  // solo nosotros sabemos poner"*. Lo que esto fija es que **no se cuente
  // dos veces**: anotado acá, deja de aparecer como evento del socio.
  const delSocio = leerEventos({ eventos: [
    { id: 'g1', etapa: 'Ganado', lugar: 'Lo Pirque', nombre: 'Empresa Uno',
      tipo_fecha: 'fecha', fecha: '2026-11-22', invitados: 150 },
    { id: 'g2', etapa: 'Cotizado', lugar: 'Lo Pirque', nombre: 'Empresa Dos',
      tipo_fecha: 'fecha', fecha: '2026-11-22', invitados: 40 }
  ] });

  const sinAnotar = eventosPorFecha(delSocio).get('2026-11-22')!;
  ok(sinAnotar.personasConfirmadas === 150 && sinAnotar.personasTentativas === 40,
     'sin anotar, el día muestra el ganado y el cotizado del socio');

  // Y la columna de la planilla es la que lo apaga.
  const anotados = anotadosDe([
    { eventoCRM: 'g1' }, { eventoCRM: '' }, { eventoCRM: '  ' }, {}
  ]);
  ok(anotados.size === 1 && anotados.has('g1'),
     'solo los ids escritos de verdad cuentan: los vacíos no apagan nada');

  const yaAnotado = eventosPorFecha(delSocio, anotados).get('2026-11-22')!;
  ok(yaAnotado.personasConfirmadas === 0,
     'anotado como reserva, el ganado deja de contarse en esta capa: ya ocupa cupo');
  ok(yaAnotado.personasTentativas === 40,
     'y el cotizado de al lado sigue ahí, que no tiene nada que ver');

  ok(yaEstaAnotado(delSocio[0], anotados) && !yaEstaAnotado(delSocio[1], anotados),
     'la pregunta se contesta por el id del evento, no por su etapa');

  // Degradar: una respuesta rota no tumba nada.
  ok(leerEventos(null).length === 0, 'null se lee como lista vacía');
  ok(leerEventos({ eventos: 'no soy un arreglo' }).length === 0,
     'un campo eventos que no es arreglo se lee vacío');
  ok(leerEventos({ eventos: [{ etapa: 'Ganado' }] }).length === 0,
     'un evento sin id se descarta: no hay nada que mostrar');
  ok(eventosPorFecha([]).size === 0, 'sin eventos, ningún día');
}

// ---------------------------------------------------------------------------
{
  console.log('\nPublicar nuestros días en el calendario del socio');

  const pd = (p: Partial<DiaDelPanel>): DiaDelPanel => ({
    fecha: '2026-11-07', capacidad: 120, tomadas: 0,
    bloqueada: false, privada: false, exclusiva: false, ...p
  });

  // **La regla es una sola pregunta: ¿puede pasar otro evento acá ese día?**
  // `bloquea: true` es rojo —fecha tomada— y `false` es naranjo con la
  // ocupación. Fue lo que el cliente corrigió del primer corte, que mandaba
  // todo privado en rojo y le habría hecho perder ventas al socio.
  const cerrado = diaParaElCRM(pd({ bloqueada: true }))!;
  ok(cerrado.bloquea === true, 'un día cerrado bloquea');
  ok(cerrado.titulo === TITULOS.cerrado, 'y se anuncia como cerrado');

  const exclusivo = diaParaElCRM(pd({ privada: true, exclusiva: true, tomadas: 40 }))!;
  ok(exclusivo.bloquea === true, 'un privado EXCLUSIVO bloquea: el recinto completo');
  ok(exclusivo.titulo === TITULOS.exclusivo, 'y lo dice con todas sus letras');

  const privado = diaParaElCRM(pd({ privada: true, tomadas: 40 }))!;
  ok(privado.bloquea === false,
     'un privado NO exclusivo no bloquea: pueden correr dos eventos a la vez');
  ok(privado.titulo === TITULOS.privado, 'y sale como evento privado');
  ok(privado.ocupacion === 40 && privado.capacidad === 120,
     'con su ocupación, que es lo que el vendedor necesita saber');

  const conReservas = diaParaElCRM(pd({ tomadas: 8 }))!;
  ok(conReservas.bloquea === false && conReservas.titulo === TITULOS.abierto,
     'un día abierto con reservas va naranjo');
  ok(conReservas.ocupacion === 8 && conReservas.capacidad === 120,
     'y manda los dos enteros: el CRM arma el chip "8/120"');

  // **Un día abierto y vacío no se manda.** No tiene nada que informar y
  // llenaría el calendario del socio de naranjo sin dato.
  ok(diaParaElCRM(pd({})) === null, 'un día abierto y vacío no se publica');

  // Los números van solo cuando hay gente: "Cerrado · 0/120" leería como un
  // dato lo que es la ausencia de uno.
  ok(cerrado.ocupacion === null && cerrado.capacidad === null,
     'un día que bloquea y no tiene a nadie va sin números');
  ok(diaParaElCRM(pd({ bloqueada: true, tomadas: 5 }))!.ocupacion === 5,
     'pero si hay gente reservada en un día cerrado, se dice');

  // **El orden de las preguntas importa.** Exclusivo antes que privado: al
  // revés, todo exclusivo saldría naranjo y el socio podría vender un recinto
  // arrendado completo. Y cerrado primero, consistente con estaCerrado().
  ok(diaParaElCRM(pd({ privada: true, exclusiva: true }))!.bloquea === true,
     'un exclusivo nunca se lee como privado a secas');

  // Nada de lo interno viaja: la descripción la arma el propio archivo.
  for (const d of [cerrado, exclusivo, privado, conReservas]) {
    ok(d.titulo.length <= 30, `"${d.titulo}" cabe en el chip del CRM`);
    ok(!!d.descripcion, 'y lleva su descripción para el detalle');
  }

  // El id sale de la fecha y de nada más: publicar dos veces es un upsert.
  ok(idExterno('2026-11-07') === 'brasas-2026-11-07', 'el id sale de la fecha');
  ok(esNuestroId(idExterno('2026-11-07')), 'y se reconoce como nuestro');
  ok(!esNuestroId('ayc-2026-11-07'), 'el de otro origen no es nuestro');
  ok(fechaDelId('brasas-2026-11-07') === '2026-11-07', 'y se le saca la fecha');
  ok(fechaDelId('ayc-2026-11-07') === '', 'de uno ajeno no se saca ninguna');
  ok(fechaDelId(`${PREFIJO}chao`) === '', 'ni de uno nuestro con basura');

  // --- La reconciliación -------------------------------------------------
  const pub = (id: string, extra: Record<string, unknown> = {}) => ({
    external_id: id, fecha: id.slice(PREFIJO.length), titulo: TITULOS.abierto,
    descripcion: 'El restaurante abre al público ese día. Hay 8 personas con reserva.',
    bloquea: false, ocupacion: 8, capacidad: 120, ...extra
  });

  const deseado = diaParaElCRM(pd({ fecha: '2026-11-07', tomadas: 8 }))!;
  const yaIgual = leerPublicados({ externos: [pub('brasas-2026-11-07')] });
  ok(yaIgual.length === 1, 'se lee lo ya publicado');
  const sinCambios = reconciliar([deseado], yaIgual, '2026-11-01', '2027-01-30');
  ok(sinCambios.publicar.length === 0 && sinCambios.borrar.length === 0,
     'un día que ya dice lo mismo no se vuelve a mandar ni se borra');

  const cambiado = reconciliar(
    [diaParaElCRM(pd({ fecha: '2026-11-07', tomadas: 9 }))!],
    yaIgual, '2026-11-01', '2027-01-30');
  ok(cambiado.publicar.length === 1,
     'si cambió la ocupación se vuelve a mandar');

  // Lo que dejó de calificar dentro de la ventana se saca: sin esto le
  // quedaría un día naranjo fantasma.
  const yaNo = reconciliar([], yaIgual, '2026-11-01', '2027-01-30');
  ok(yaNo.borrar.length === 1 && yaNo.borrar[0] === 'brasas-2026-11-07',
     'un día nuestro que dejó de calificar se borra');

  // **Lo que no es nuestro no se toca nunca**, aunque caiga en nuestro día.
  const ajeno = leerPublicados({ externos: [
    { external_id: 'ayc-2026-11-07', fecha: '2026-11-07', titulo: 'Matrimonio',
      bloquea: true }
  ] });
  ok(reconciliar([], ajeno, '2026-11-01', '2027-01-30').borrar.length === 0,
     'un id de otro origen no se borra: la tabla es compartida');

  // Un día que ya pasó se saca: nadie vende el pasado, y sin esto la tabla
  // del socio crece para siempre.
  ok(reconciliar([], leerPublicados({ externos: [pub('brasas-2026-10-04')] }),
                 '2026-11-01', '2027-01-30').borrar.length === 1,
     'un día nuestro que ya pasó se borra');

  // **Y más allá de la ventana no se borra nada.** Es la decisión con filo:
  // un día rojo viejo le cuesta al socio una venta que sí se podía hacer; uno
  // borrado de más le deja vender un recinto arrendado en exclusiva, que es
  // un doble arriendo. Más allá de `hasta`, esta función no opina.
  ok(reconciliar([], leerPublicados({ externos: [pub('brasas-2027-06-12')] }),
                 '2026-11-01', '2027-01-30').borrar.length === 0,
     'un día nuestro más allá de la ventana se deja quieto');

  // --- El cuerpo del POST ------------------------------------------------
  // Es un array pelado, comprobado contra la API de verdad: con un objeto
  // envolvente responde "Ítem 0: falta external_id".
  const cuerpo = cuerpoDe([deseado, cerrado]) as Record<string, unknown>[];
  ok(Array.isArray(cuerpo), 'el cuerpo es un array');
  ok(cuerpo[0].external_id === 'brasas-2026-11-07' &&
     cuerpo[0].lugar === NUESTRO_LUGAR,
     'cada ítem lleva su external_id y nuestro lugar');
  ok(cuerpo[0].ocupacion === 8 && cuerpo[0].capacidad === 120,
     'la ocupación va en sus campos, no escrita en el título');
  ok(!(cuerpo[0].titulo as string).includes('/'),
     'el título NO trae el "8/120": el chip lo arma el CRM');
  ok(!('ocupacion' in cuerpo[1]) && !('capacidad' in cuerpo[1]),
     'un día sin números no manda los campos en null: los omite');

  // Nada interno viaja. Es lo que hace que no se pueda filtrar.
  const cuerpoEnTexto = JSON.stringify(cuerpo);
  for (const prohibido of ['nota', 'Nota', 'cliente', 'nombre']) {
    ok(!cuerpoEnTexto.includes(prohibido),
       `el cuerpo no lleva "${prohibido}": ni notas internas ni clientes`);
  }

  ok(tandas([1, 2, 3, 4, 5], 2).length === 3, 'se parte en tandas de a 2');
  ok(tandas([]).length === 0, 'una lista vacía no hace ninguna llamada');

  // Degradar, igual que al leer: una respuesta rota no tumba la
  // reconciliación de los demás días.
  ok(leerPublicados(null).length === 0, 'null se lee como lista vacía');
  ok(leerPublicados({ externos: 'no soy un arreglo' }).length === 0,
     'un campo externos que no es arreglo se lee vacío');
  ok(leerPublicados({ externos: [{ fecha: '2026-11-07' }] }).length === 0,
     'una fila sin external_id se descarta: no hay nada que reconciliar');
}

/* ---------- corregir un día cerrado (2026-11-03) ---------- */
{
  // Un día abierto recibe cualquier cambio, como siempre: sin motivo y de
  // cualquiera que tenga el permiso de la ruta.
  const abierto = corregirDiaCerrado({ cerrado: false, puedeCorregir: false });
  ok(abierto.ok && abierto.correccion === '', 'un día abierto no pide nada');

  // **Cerrado quiere decir bloqueado.** Antes era solo una marca y el día se
  // seguía editando igual; esta es la prueba de que ya no.
  const encargado = corregirDiaCerrado({ cerrado: true, puedeCorregir: false, motivo: 'me equivoqué' });
  ok(!encargado.ok && encargado.status === 409,
     'un día cerrado NO se toca sin el permiso de corregir, aunque traiga motivo');

  const sinMotivo = corregirDiaCerrado({ cerrado: true, puedeCorregir: true });
  ok(!sinMotivo.ok && sinMotivo.status === 400, 'quien puede corregir igual tiene que escribir el motivo');
  ok(!corregirDiaCerrado({ cerrado: true, puedeCorregir: true, motivo: '   ' }).ok,
     'un motivo en blanco no es un motivo');
  ok(!corregirDiaCerrado({ cerrado: true, puedeCorregir: true, motivo: 42 }).ok,
     'y un motivo que no es texto tampoco');

  const bien = corregirDiaCerrado({ cerrado: true, puedeCorregir: true, motivo: '  faltó la propina  ' });
  ok(bien.ok && bien.correccion === 'faltó la propina',
     'con permiso y motivo la corrección entra, con el motivo limpio para la bitácora');

  // Quién corrige: el administrador y quien paga. El encargado cierra el día
  // —con una advertencia—, pero corregirlo después ya no es suyo.
  ok(puede(ROL.admin, 'corregir') && puede(ROL.pagos, 'corregir'),
     'corrigen el administrador y quien paga');
  // **Desde el 2026-11-23 el encargado de turno también corrige** (lo pidió el cliente).
  ok(puede(ROL.encargado, 'corregir'), 'el encargado de turno corrige un día cerrado');
  ok(puede(ROL.admin, 'cerrar') && puede(ROL.encargado, 'cerrar') && puede(ROL.pagos, 'cerrar'),
     'cierran el día los tres roles del panel, el encargado incluido');
}

// ---------- La línea de la semana (2026-11-05) ----------
{
  const dia = (fecha: string, p: Record<string, unknown> = {}) => ({
    fecha, capacidad: 120, tomadas: 0, quedan: 120, pagadas: 0, porPagar: 0, abonadas: 0, quedanPagando: 120, sobrecupo: 0, porCobrar: 0,
    sinMonto: 0, privada: false, exclusiva: false, presupuestos: 0, presupuestadas: 0,
    semaforo: 'verde', bloqueada: false, notas: '', ...p
  }) as Ocupacion;
  const sab = '2026-11-28', dom = '2026-11-29';

  ok(listaDeDias([sab]) === 'sáb' && listaDeDias([sab, dom]) === 'sáb y dom'
     && listaDeDias(['2026-11-27', sab, dom]) === 'vie, sáb y dom',
     'los días se nombran como los diría una persona');

  const tranquila = lineaDeSemana({ dias: [dia(sab, { tomadas: 12 }), dia(dom, { tomadas: 5 })],
    reservas: [r({ fecha: sab, personas: 12 }), r({ fecha: dom, personas: 5 })], grupoGrande: 30 });
  ok(tranquila.personas === 17 && tranquila.reservas === 2 && tranquila.avisos.length === 0,
     'una semana normal es solo el conteo: personas y reservas, sin avisos');

  const cancelada = lineaDeSemana({ dias: [dia(sab)], grupoGrande: 30,
    reservas: [r({ fecha: sab, personas: 40, estadoPago: 'cancelled' })] });
  ok(cancelada.reservas === 0 && cancelada.avisos.length === 0,
     'una reserva que liberó su lugar no cuenta, ni como reserva ni como grupo grande');

  const grupo = lineaDeSemana({ dias: [dia(sab), dia(dom)], grupoGrande: 30,
    reservas: [r({ fecha: dom, personas: 30 }), r({ fecha: sab, personas: 29 })] });
  ok(grupo.avisos[0]?.texto === 'Dom: grupo de 30',
     'un grupo de 30 o más se avisa con su día y su tamaño; uno de 29 no');
  const varios = lineaDeSemana({ dias: [dia(sab), dia(dom)], grupoGrande: 30,
    reservas: [r({ fecha: dom, personas: 30 }), r({ fecha: sab, personas: 45 }),
               r({ fecha: dom, personas: 31 })] });
  ok(varios.avisos[0]?.texto === '3 grupos grandes · sáb y dom', 'varios grupos se cuentan en una pastilla');
  ok(lineaDeSemana({ dias: [dia(dom)], grupoGrande: 0,
       reservas: [r({ fecha: dom, personas: 90 })] }).avisos.length === 0,
     'con el umbral en cero no se avisa nunca');

  const urgente = lineaDeSemana({
    dias: [dia(sab, { bloqueada: true, tomadas: 4 }), dia(dom, { semaforo: 'rojo', quedan: 6, presupuestos: 2, presupuestadas: 43 })],
    reservas: [r({ fecha: dom, personas: 50 })], grupoGrande: 30,
    faltanEquipo: { [dom]: 2 }, crm: { [dom]: { confirmados: [], tentativos: [], personasConfirmadas: 150, personasTentativas: 0 } }
  });
  ok(urgente.avisos.length === MAX_AVISOS, 'nunca más de tres avisos');
  ok(urgente.avisos.map((a) => a.texto).join(' | ')
       === 'Sáb cerrado con 4 personas | Dom casi lleno | Dom: grupo de 50',
     'van en orden de urgencia: cerrado con gente, lleno, grupo grande');
  ok(urgente.avisos[0].tono === 'rojo' && urgente.avisos[1].tono === 'ambar',
     'cada aviso con su color');

  const resto = lineaDeSemana({ dias: [dia(sab, { presupuestos: 1, presupuestadas: 20 })],
    reservas: [], grupoGrande: 30, faltanEquipo: { [sab]: 1 },
    crm: { [sab]: { confirmados: [], tentativos: [], personasConfirmadas: 58, personasTentativas: 0 } } });
  ok(resto.avisos.map((a) => a.texto).join(' | ')
       === 'Falta equipo el sáb | 58 del CRM el sáb | 1 cotización · 20 posibles',
     'falta equipo, lo ganado en el CRM y los presupuestos, en ese orden y diciendo CRM');
  ok(lineaDeSemana({ dias: [dia(sab, { quedan: 0, semaforo: 'rojo', tomadas: 120 })],
       reservas: [], grupoGrande: 30 }).avisos[0]?.texto === 'Sáb lleno',
     'un día sin lugares dice lleno, no casi lleno');
  const sobre = lineaDeSemana({ dias: [dia(sab, { quedan: 0, semaforo: 'rojo', tomadas: 132, sobrecupo: 12 })],
       reservas: [], grupoGrande: 30 });
  ok(sobre.avisos.map((a) => a.texto).join(' | ') === 'Sobrecupo el sáb: 12 personas de más'
       && sobre.avisos[0].tono === 'rojo',
     'un día con sobrecupo lo dice en rojo, y no además "lleno"');

  ok(leerConfigDe([['Clave', 'Valor']]).grupoGrande === 30, 'grupo grande parte en 30');
  ok(leerConfigDe([['Clave', 'Valor'], ['grupo_grande', '0']]).grupoGrande === 0,
     'y se puede apagar con un cero sin que vuelva solo a 30');
}

console.log('\nCotizaciones, fase 2');
{
  const HOY = '2026-11-10';
  const pre = (x: Partial<Presupuesto>): Presupuesto => ({
    id: 'PRE-1', fecha: '2026-11-21', cliente: '', email: '', telefono: '', documento: '', anticipo: null, saldoDias: null, uf: 0, fechaUF: '', horario: '', ley20393: false, acuerdos: '', contrato: '', contratoSubidoPor: '', contratoSubido: '', cambiosFecha: null, cancelacionDias: null, reembolso: null, devolucion: 0, canceladaPor: '', cancelada: '', diaAbierto: '', enviada: '', ultimoSeguimiento: '', contratoEnviado: '', seguimientoDias: null, avisoEvento: null,
    estado: ESTADO_PRESUPUESTO.enviado, validoHasta: '2026-11-30', token: '', notas: '',
    idReserva: '', creadoPor: 'vero', creado: '', idCliente: 'C-0001',
    invitados: 0, periodo: '', tipoEvento: '', grupo: '', descuento: 0, motivo: '',
    fila: 2, ...x
  });
  const li = (x: Partial<LineaPresupuesto>): LineaPresupuesto => ({
    presupuesto: 'PRE-1', concepto: 'Tradiciones', cantidad: 10, precio: 44000,
    personas: 10, descuento: 0, ivaIncluido: true, sigue: false, precioUF: 0, fila: 2, ...x
  });
  const catalogo = [
    nuevoProducto({ nombre: 'Tradiciones', tipo: TIPO_PRODUCTO.menu, cotizacion: true }),
    nuevoProducto({ nombre: 'Once campestre', tipo: TIPO_PRODUCTO.extra, cotizacion: true,
                    iva: '+ IVA', precioCotizacion: 8000 }),
    nuevoProducto({ nombre: 'Show ecuestre', tipo: TIPO_PRODUCTO.show, cotizacion: true,
                    cobro: COBRO.fijo, precioCotizacion: 500000 })
  ];

  // --- Los estados de antes se leen con los nombres de hoy ---
  ok(estadoNormal('Aceptado') === 'Ganada' && estadoNormal('rechazado') === 'Perdida'
     && estadoNormal('Enviado') === 'Enviada',
     'los presupuestos viejos se leen con los estados nuevos, sin reescribir la planilla');
  ok(estadoNormal('negociacion') === 'Negociación', 'y los nuevos se entienden sin tilde');
  ok(!ESTADOS_A_MANO.includes('Ganada') && !ESTADOS_A_MANO.includes('No elegida'),
     'Ganada y No elegida no se ponen a mano: una la pone "Marcar ganada", la otra el sistema');

  // --- Las cuentas, como en una cotización ---
  const c1 = cuentasDe([li({ cantidad: 44, precio: 64000 })]);
  ok(c1.total === 2816000 && c1.neto + c1.iva === c1.total,
     'con IVA incluido el total es exactamente lo escrito, y neto + IVA cuadra');
  const c2 = cuentasDe([li({ cantidad: 10, precio: 8000, ivaIncluido: false })]);
  ok(c2.neto === 80000 && c2.iva === 15200 && c2.total === 95200,
     'una línea "+ IVA" es neta: se le suma el 19%');
  const c3 = cuentasDe([li({ cantidad: 10, precio: 10000, ivaIncluido: false, descuento: 10 })], 5);
  ok(c3.subtotal === 90000 && c3.neto === 85500 && c3.descuento === 4500 && c3.total === 101745,
     'el descuento de la línea y el del total se aplican los dos');
  for (const n of [1, 7, 33, 44, 120]) {
    const c = cuentasDe([li({ cantidad: n, precio: 44000 }), li({ cantidad: n, precio: 8000, ivaIncluido: false })], 15);
    ok(c.neto + c.iva === c.total && c.subtotal - c.descuento === c.neto,
       `las cuentas cuadran al peso con ${n} personas`);
  }

  // **La firma al pie de la cotización** (2026-11-30, y de cada vendedor desde
  // el 2026-12-01): el cargo escrito manda sobre el rol, el correo y el
  // teléfono son los del vendedor, y lo que falta no sale.
  {
    const { firmaDe, datosBancarios, faltaEnFirma } = await import('./negocio.ts');
    const { EMPRESA_VACIA } = await import('./config.ts');
    const emp = { ...EMPRESA_VACIA, nombre: 'Brasas de Lo Pirque', whatsapp: '56940036228', transferencia: 'Banco X | Cta. 1',
      bajada: 'Restaurante y centro de eventos', sitio: 'www.brasasdelopirque.cl' };
    const f = firmaDe({ nombre: 'Cristóbal', cargo: 'Gerente de operaciones', correo: 'c@x.cl', telefono: '56912345678',
      rolNombre: 'Encargado de operaciones' }, emp);
    ok(f.cargoYEmpresa === 'Gerente de operaciones | Brasas de Lo Pirque Restaurante y centro de eventos.'
       && f.contacto === 'c@x.cl | +56 9 1234 5678 | www.brasasdelopirque.cl' && f.banco === 'Banco X | Cta. 1',
       'la firma: el cargo escrito, la empresa con su bajada, el banco, y el correo y el teléfono de quien cotizó, con formato');
    ok(f.direccion === 'Casas de San Vicente, lote 4, Pirque, Región Metropolitana'
       && firmaDe(null, { ...emp, domicilio: 'Calle 1' }).direccion === 'Calle 1'
       && firmaDe(null, { ...emp, domicilio: 'Calle 1', direccionLocal: 'El local 2' }).direccion === 'El local 2',
       'la dirección va en la firma: la del local, si no el domicilio, si no la de siempre');
    const g = firmaDe({ nombre: 'Ana', rolNombre: 'Vendedor' }, { ...emp, transferencia: '', sitio: '' });
    ok(g.cargoYEmpresa.startsWith('Vendedor | ') && g.banco === '' && g.contacto === '',
       'sin cargo sale el rol; sin correo ni teléfono del vendedor no sale ninguno: ya no hay correo ni WhatsApp general');
    ok(!firmaDe({ nombre: 'Ana' }, emp).contacto.includes('contacto@') && !firmaDe({ nombre: 'Ana' }, emp).contacto.includes('4003'),
       'el WhatsApp de ventas de Configuración y contacto@ ya no van en la firma');
    const conCampos = { ...emp, banco: 'Banco Estado', tipoCuenta: 'Cuenta Vista', numeroCuenta: '123', rut: '76.111.111-1',
      razonSocial: 'Brasas SpA', correoComprobante: 'pagos@x.cl' };
    ok(datosBancarios(conCampos) === 'Banco Estado | Cuenta Vista 123 | RUT 76.111.111-1 | Brasas SpA | Comprobante a pagos@x.cl',
       'los datos bancarios se arman de sus campos, y el RUT y el titular que faltan son los de la empresa');
    ok(datosBancarios({ ...conCampos, rutCuenta: '77.2-2', titularCuenta: 'Otra SpA' }).includes('RUT 77.2-2 | Otra SpA')
       && datosBancarios(emp) === 'Banco X | Cta. 1' && datosBancarios(EMPRESA_VACIA) === '',
       'un RUT o titular escritos mandan; sin campos vale el texto de antes; sin nada, nada');
    ok(faltaEnFirma({}).join() === 'teléfono,correo' && faltaEnFirma({ telefono: '9', correo: 'a@b.cl' }).length === 0,
       'a una firma le falta el teléfono o el correo, y es solo un aviso');
    const U2 = await import('./usuarios.ts');
    const ida = U2.leerUsuariosDe(U2.aFilasUsuarios([{ nombre: 'Ana', usuario: 'ana', rol: 'vendedor', activo: true,
      huella: '', gerencia: false, avisosLeidos: [], cargo: 'Ejecutiva de eventos', correo: 'ana@x.cl', telefono: '+56 9 1234 5678' }] as never));
    ok(ida[0].cargo === 'Ejecutiva de eventos' && ida[0].correo === 'ana@x.cl' && ida[0].telefono === '+56 9 1234 5678',
       'el cargo, el correo y el teléfono van y vuelven de la planilla');
    const A2 = await import('./auth.ts');
    ok(A2.puede(A2.ROL.operaciones, 'firmas') && A2.puede(A2.ROL.pagos, 'firmas') && A2.puede(A2.ROL.gerencia, 'firmas')
       && A2.puede(A2.ROL.admin, 'firmas') && !A2.puede(A2.ROL.vendedor, 'firmas') && !A2.puede(A2.ROL.encargado, 'firmas')
       && !A2.puede(A2.ROL.operaciones, 'usuarios') && !A2.puede(A2.ROL.operaciones, 'vendedores'),
       'la firma la escriben operaciones, pagos, la gerencia y el administrador, sin abrirle Cuentas ni Vendedores a operaciones');
    const L = leerConfigDe(aFilasConfig({ ...leerConfigDe([]), empresa: conCampos }));
    ok(L.empresa.banco === 'Banco Estado' && L.empresa.correoComprobante === 'pagos@x.cl', 'los datos bancarios van y vuelven de Config');
  }

  // **Lo cotizado de cada día, cotización por cotización** (2026-12-01): las
  // mismas que cuenta la pastilla, con quién las gestiona y sus productos.
  {
    const { cotizadoPorDia, productosEnCorto } = await import('./cotizadoDelDia.ts');
    const base = { ...pre({}), fecha: '2026-12-05', validoHasta: '2026-12-20' };
    const lista = [
      { ...base, id: 'P1', grupo: 'G1', creadoPor: 'Carmen', cliente: 'Simón', empresaCliente: 'CEO Consultores' },
      { ...base, id: 'P2', grupo: 'G1', creadoPor: 'Carmen', cliente: 'Simón', empresaCliente: 'CEO Consultores' },
      { ...base, id: 'P3', grupo: '', creadoPor: 'Jorge', cliente: 'Ana', estado: ESTADO_PRESUPUESTO.borrador },
      { ...base, id: 'P4', grupo: '', creadoPor: '', cliente: 'Luis', fecha: '2026-12-06' }
    ];
    const ls = [
      { ...li({ concepto: 'Tradiciones', cantidad: 70, precio: 44000, personas: 70 }), presupuesto: 'P1' },
      { ...li({ concepto: 'Tradiciones', cantidad: 75, precio: 44000, personas: 75 }), presupuesto: 'P2' },
      { ...li({ concepto: 'Show ecuestre', cantidad: 1, precio: 0, personas: 0 }), presupuesto: 'P2' },
      { ...li({ concepto: 'Niños', cantidad: 5, precio: 19000, personas: 5 }), presupuesto: 'P4' }
    ];
    const c = cotizadoPorDia(lista as never, ls as never, '2026-12-01');
    const pos = posiblesPorDia(lista as never, ls as never, '2026-12-01');
    ok(c['2026-12-05']?.length === 1 && c['2026-12-05'][0].id === 'P2' && c['2026-12-05'][0].alternativas === 2
       && c['2026-12-05'][0].personas === 75 && c['2026-12-05'][0].vendedor === 'Carmen',
       'lo cotizado del día: las alternativas de un cliente son una fila, la de más gente, con su vendedor; un borrador no sale');
    ok(c['2026-12-05'].length === pos.get('2026-12-05')?.presupuestos && c['2026-12-06'].length === pos.get('2026-12-06')?.presupuestos
       && c['2026-12-05'][0].personas === pos.get('2026-12-05')?.personas,
       'la lista del día cuenta lo mismo que la pastilla');
    ok(c['2026-12-05'][0].productos === '75 × Tradiciones · Show ecuestre' && c['2026-12-06'][0].vendedor === ''
       && productosEnCorto([]) === '',
       'los productos van en un renglón corto, y una sin vendedor lo dice');

    // **Y los borradores y candidatos, para quien los ve** (2026-12-07, en el
    // calendario de Reservas): con `sinMandar`, entran con `mandada: false` y
    // van después de lo mandado; lo mandado y su cuenta no cambian.
    const { cuentaDelDia } = await import('./cotizadoDelDia.ts');
    const conMas = [...lista,
      { ...base, id: 'P5', grupo: '', creadoPor: 'Jorge', cliente: 'Eva', estado: ESTADO_PRESUPUESTO.candidato },
      { ...base, id: 'P6', grupo: '', creadoPor: 'Carmen', cliente: 'Rita', estado: ESTADO_PRESUPUESTO.borrador },
      { ...base, id: 'P7', grupo: '', creadoPor: 'Jorge', cliente: 'Perdida', estado: ESTADO_PRESUPUESTO.rechazado }];
    const todo = cotizadoPorDia(conMas as never, ls as never, '2026-12-01', () => true);
    const deJorge = cotizadoPorDia(conMas as never, ls as never, '2026-12-01', (p) => p.creadoPor === 'Jorge');
    const d5 = todo['2026-12-05'];
    ok(d5.length === 4 && d5[0].id === 'P2' && d5[0].mandada === true
       && d5.slice(1).map((f) => f.id).sort().join() === 'P3,P5,P6' && d5.slice(1).every((f) => f.mandada === false),
       'con sinMandar: lo mandado primero, después los borradores y candidatos; una perdida no entra');
    ok(deJorge['2026-12-05'].map((f) => f.id).sort().join() === 'P2,P3,P5',
       'el vendedor ve lo mandado de todos y, sin mandar, solo lo suyo');
    const cd = cuentaDelDia(d5);
    ok(cd.cotizaciones === 1 && cd.posibles === 75 && cd.borradores === 2 && cd.candidatos === 1
       && cd.cotizaciones === pos.get('2026-12-05')?.presupuestos && cd.posibles === pos.get('2026-12-05')?.personas,
       'la tarjeta cuenta lo mandado igual que la pastilla, y aparte los borradores y los candidatos');
    ok(JSON.stringify(cotizadoPorDia(conMas as never, ls as never, '2026-12-01')) === JSON.stringify(c),
       'sin sinMandar, lo de siempre: solo lo mandado');

    // **La ganada del día y la exclusiva** (2026-12-16): la ganada sale al
    // final, sin contar; la exclusiva lleva su marca.
    const { enCurso } = await import('./cotizadoDelDia.ts');
    const conGanada = cotizadoPorDia([...lista,
      { ...base, id: 'P8', grupo: '', creadoPor: 'Jorge', cliente: 'Gana', estado: ESTADO_PRESUPUESTO.aceptado, idReserva: 'MANUAL-1', exclusivo: 'sí' },
      { ...base, id: 'P9', grupo: '', creadoPor: 'Carmen', cliente: 'Exclu', exclusivo: 'sí' }] as never, ls as never, '2026-12-01');
    const g5 = conGanada['2026-12-05'];
    ok(g5.at(-1)?.id === 'P8' && g5.at(-1)?.ganada === true && g5.at(-1)?.exclusivo === true
       && g5.find((f) => f.id === 'P9')?.exclusivo === true && !g5.find((f) => f.id === 'P2')?.exclusivo
       && enCurso(g5).every((f) => !f.ganada) && enCurso(g5).length === g5.length - 1,
       'la ganada del día va al final con su marca, y la exclusiva lleva la suya');
    ok(cuentaDelDia(g5).cotizaciones === cuentaDelDia(enCurso(g5)).cotizaciones
       && cuentaDelDia(g5).posibles === cuentaDelDia(enCurso(g5)).posibles,
       'la ganada no cuenta como cotización ni como gente posible');

    // **La última nota, en la lista del día** (2026-12-16): la del grupo, la
    // más nueva; la del CRM antiguo cuenta si no hay otra.
    {
      const { conUltimaNota } = await import('./cotizadoDelDia.ts');
      const nota = (id: string, presupuesto: string, cuando: string, texto: string) =>
        ({ id, presupuesto, cliente: '', cuando, quien: 'Carmen', medio: '', nota: texto, fila: 0 });
      const conNota = conUltimaNota(c, lista as never, [nota('N1', 'G1', '2026-12-02 10:00', 'vieja'),
        nota('N2', 'G1', '2026-12-03 09:00', 'Llamar el lunes'), nota('N3', 'OTRO', '2026-12-04 09:00', 'ajena')]);
      const crm = conUltimaNota(c, [...lista.slice(0, 3), { ...lista[3], notas: 'Del CRM (20-11-2026): quiere fecha' }] as never, []);
      ok(conNota['2026-12-05'][0].nota?.texto === 'Llamar el lunes' && conNota['2026-12-05'][0].nota?.quien === 'Carmen'
         && !conNota['2026-12-06'][0].nota && crm['2026-12-06'][0].nota?.texto === 'quiere fecha'
         && JSON.stringify(conUltimaNota(c, lista as never, [])) === JSON.stringify(c),
         'la lista del día lleva la última nota de su grupo, también la del CRM antiguo');
    }

    // **El documento, a quien lo puede ver** (2026-12-08, `verCotizacion`): la
    // encargada de turno ve la hoja del cliente; la anfitriona, no.
    const { conDocumento } = await import('./cotizadoDelDia.ts');
    const conToken = cotizadoPorDia([{ ...lista[1], token: 'TOK-2' }, lista[0]] as never, ls as never, '2026-12-01');
    ok(conToken['2026-12-05'][0].token === 'TOK-2'
       && conDocumento(conToken, true)['2026-12-05'][0].token === 'TOK-2'
       && !('token' in conDocumento(conToken, false)['2026-12-05'][0])
       && conDocumento(conToken, false)['2026-12-05'][0].folio === conToken['2026-12-05'][0].folio,
       'lo cotizado del día lleva el documento solo a quien lo puede ver; a los demás, la misma fila sin el token');
    ok(puede(ROL.encargado, 'verCotizacion') && !puede(ROL.encargado, 'presupuestos')
       && !puede(ROL.anfitrion, 'verCotizacion') && puede(ROL.pagos, 'verCotizacion'),
       'la encargada de turno ve el documento de una cotización sin entrar a Cotizaciones; la anfitriona, no');
  }

  // **Sin IVA** (2026-11-30): cada precio vale lo escrito, también el "+ IVA",
  // y el total no lleva impuesto. Un número solo sigue siendo el descuento.
  const sinIva = cuentasDe([li({ cantidad: 2, precio: 44000 }), li({ cantidad: 3, precio: 8000, ivaIncluido: false })],
    { descuento: 10, sinIva: true });
  ok(sinIva.total === Math.round((88000 + 24000) * 0.9) && sinIva.iva === 0 && sinIva.neto === sinIva.total,
     'sin IVA, una linea de $44.000 queda en $44.000, la "+ IVA" no lo suma y no hay impuesto');
  ok(cuentasDe([li({ cantidad: 1, precio: 44000 })], { descuento: 0, sinIva: false }).total === 44000
     && cuentasDe([li({ cantidad: 1, precio: 10000, ivaIncluido: false })], { sinIva: false }).total === 11900,
     'con la cotizacion sin la marca, las cuentas son las de siempre');

  // --- Las líneas que se guardan ---
  const listas = prepararLineas([
    li({ cantidad: 30, personas: 0 }),
    li({ concepto: 'once campestre', cantidad: 3, precio: 8000, sigue: true, personas: 9 }),
    li({ concepto: 'Arriendo especial', cantidad: 1, precio: 100000, personas: 50 })
  ], catalogo, 40, false);
  ok(listas[0].personas === 30, 'un menú son tantas personas como su cantidad');
  ok(listas[1].concepto === 'Once campestre' && listas[1].cantidad === 3 && listas[1].personas === 0
     && !listas[1].sigue,
     'una once vieja marcada "sigue" conserva su cantidad: nada sigue solo a los invitados, y no suma gente');
  ok(listas[2].personas === 0, 'una línea libre no inventa gente, aunque venga con un número');
  ok(!listas.some((l) => l.concepto === 'Show ecuestre'),
     'en un día privado el show no aparece solo: es opcional');

  const publico = prepararLineas([li({})], catalogo, 40, true);
  const show = publico.find((l) => l.concepto === 'Show ecuestre');
  ok(!!show && show.precio === 0, 'en un día público el show va siempre, incluido y a cero');
  const conPrecio = prepararLineas(
    [li({ concepto: 'Show ecuestre', precio: 500000, descuento: 10, personas: 0, cantidad: 1 })],
    catalogo, 40, true);
  ok(conPrecio.length === 1 && conPrecio[0].precio === 0 && conPrecio[0].descuento === 0,
     'y si alguien le pone precio en un día público, se le quita: no se cobra dos veces');
  const privado = prepararLineas(
    [li({ concepto: 'Show ecuestre', precio: 500000, cantidad: 1, personas: 0 })], catalogo, 40, false);
  ok(privado[0].precio === 500000, 'en un día privado el show cobra su precio');

  // --- El mínimo del show en un día privado con poca gente (2026-11-20) ---
  const regla = reglaShowDe({ showGratisDesde: 25, showMinimo: 100000 });
  ok(reglaShowDe({ showGratisDesde: 0, showMinimo: 100000 }) === null
     && reglaShowDe({ showGratisDesde: 25, showMinimo: 0 }) === null, 'show: con un 0 en Configuración no hay mínimo');
  const elShow = (extra: Partial<LineaPresupuesto>, personas = 20, diaPublico = false, r = regla) =>
    prepararLineas([li({ cantidad: personas, personas }),
                    li({ concepto: 'Show ecuestre', cantidad: 1, personas: 0, ...extra })],
                   catalogo, personas, diaPublico, 0, r).find((l) => l.concepto === 'Show ecuestre');
  ok(elShow({ precio: 0, ivaIncluido: false })?.precio === 100000,
     'show: 20 personas en un día privado, a cero sube al mínimo de $100.000 + IVA');
  ok(elShow({ precio: 0, ivaIncluido: true })?.precio === 119000,
     'show: en una línea con IVA incluido, el mínimo es $119.000');
  const conDescuento = elShow({ precio: 110000, descuento: 15, ivaIncluido: false });
  ok(conDescuento?.precio === 100000 && conDescuento.descuento === 0,
     'show: un descuento que lo deja bajo el mínimo se saca, y queda en el mínimo');
  ok(elShow({ precio: 450000, ivaIncluido: false })?.precio === 450000, 'show: sobre el mínimo se respeta lo escrito');
  ok(elShow({ precio: 0, ivaIncluido: false }, 25)?.precio === 0, 'show: desde 25 personas puede ir sin costo');
  ok(elShow({ precio: 0 }, 20, true)?.precio === 0, 'show: en un día público va incluido y la regla no corre');
  ok(elShow({ precio: 0, ivaIncluido: false }, 20, false, null)?.precio === 0,
     'show: la gerencia y el administrador pasan por encima (la regla llega en null)');
  ok(!prepararLineas([li({ cantidad: 20, personas: 20 })], catalogo, 20, false, 0, regla)
       .some((l) => l.concepto === 'Show ecuestre'), 'show: si no va en la cotización, no se agrega ni se cobra');
  ok(prepararLineas([li({ concepto: 'Show ecuestre', cantidad: 1, personas: 0, precio: 0, ivaIncluido: false })],
       catalogo, 10, false, 0, regla)[0].precio === 100000,
     'show: sin menús todavía, cuentan los invitados');
  const gerenciaGratis = prepararLineas([li({ cantidad: 20, personas: 20 }),
    li({ concepto: 'Show ecuestre', cantidad: 1, personas: 0, precio: 0, ivaIncluido: false })], catalogo, 20, false, 0, null);
  ok(showQuedaBajoMinimo(gerenciaGratis, catalogo, regla, false, 20)
     && !showQuedaBajoMinimo(gerenciaGratis, catalogo, regla, true, 20)
     && !showQuedaBajoMinimo(gerenciaGratis, catalogo, null, false, 20),
     'show: se sabe cuándo quedó bajo el mínimo (y que en un día público o sin regla no cuenta)');
  ok(showBajoMinimoDe('', true, true, 'Rodrigo Vera', '2026-11-20 18:00') === 'Rodrigo Vera · 2026-11-20 18:00'
     && showBajoMinimoDe('Rodrigo Vera · 2026-11-20 18:00', true, true, 'Paula', 'x') === 'Rodrigo Vera · 2026-11-20 18:00'
     && showBajoMinimoDe('Rodrigo Vera · 2026-11-20 18:00', true, false, 'Paula', 'x') === ''
     && showBajoMinimoDe('Rodrigo Vera · 2026-11-20 18:00', false, false, 'Jorge', 'x') === 'Rodrigo Vera · 2026-11-20 18:00',
     'show: la marca la deja y la saca solo quien puede pasar por encima; el vendedor no la toca');
  ok(puede(ROL.gerencia, 'showBajoMinimo') && puede(ROL.admin, 'showBajoMinimo') && puede(ROL.pagos, 'showBajoMinimo')
     && !puede(ROL.vendedor, 'showBajoMinimo') && !puede(ROL.operaciones, 'showBajoMinimo'),
     'show: pasan por encima la gerencia, pagos y el administrador; el vendedor y operaciones no');

  // --- El arriendo mínimo (2026-11-23) ---
  const reglaA = reglaArriendoDe(POR_DEFECTO)!;
  ok(reglaA.privado.length === 2 && reglaA.privado[0].hasta === 10 && reglaA.privado[0].minimo === 400000
     && reglaA.privado[1].hasta === 15 && reglaA.privado[1].minimo === 200000
     && reglaA.exclusivo[0].hasta === 20 && reglaA.exclusivo[0].minimo === 1000000
     && reglaA.exclusivo[1].hasta === 37 && reglaA.exclusivo[1].minimo === 600000,
     'arriendo: los números de partida son los que fijó el cliente (10/15 y 20/37)');
  ok(reglaArriendoDe({ ...POR_DEFECTO, arriendoPrivadoHasta1: 0, arriendoPrivadoMinimo2: 0,
       arriendoExclusivoHasta1: 0, arriendoExclusivoHasta2: 0 }) === null,
     'arriendo: con todos los tramos en 0 no hay regla');
  const sinPrimero = reglaArriendoDe({ ...POR_DEFECTO, arriendoPrivadoMinimo1: 0 })!;
  ok(sinPrimero.privado.length === 1 && sinPrimero.privado[0].hasta === 15,
     'arriendo: un 0 apaga solo su tramo');
  const minA = (personas: number, publico = false, exclusivo = false, otras = 0) =>
    minimoDeArriendo(reglaA, { publico, exclusivo, otrasReservas: otras }, personas);
  ok(minA(5)?.minimo === 400000 && minA(10)?.minimo === 400000 && minA(11)?.minimo === 200000
     && minA(15)?.minimo === 200000 && minA(16) === null,
     'arriendo: en un día no público, hasta 10 son $400.000, de 11 a 15 $200.000, y desde 16 sin mínimo');
  ok(minA(12)?.caso === 'privado' && minA(12, false, true)?.minimo === 200000,
     'arriendo: en un día no público, marcarlo exclusivo no cambia el tramo');
  ok(minA(12, false, false, 1) === null,
     'arriendo: si el día ya tiene otras reservas, la apertura ya está pagada: sin mínimo');
  ok(minA(12, true) === null, 'arriendo: un grupo que se suma a un día público no paga arriendo');
  ok(minA(20, true, true)?.minimo === 1000000 && minA(21, true, true)?.minimo === 600000
     && minA(37, true, true)?.minimo === 600000 && minA(38, true, true) === null
     && minA(20, true, true)?.caso === 'exclusivo',
     'arriendo: exclusivo en un día público, hasta 20 $1.000.000, de 21 a 37 $600.000, desde 38 sin mínimo');
  ok(minA(20, true, true, 3)?.minimo === 1000000,
     'arriendo: el exclusivo en un día público cobra aunque haya otras reservas (igual no se gana hasta liberarlo)');
  ok(minimoDeArriendo(null, { publico: false, exclusivo: false, otrasReservas: 0 }, 5) === null,
     'arriendo: sin regla no hay mínimo');

  const dias = [{ fecha: '2026-11-21', estado: ESTADO_DIA.abierta }, { fecha: '2026-11-24', estado: ESTADO_DIA.privada },
                { fecha: '2026-11-28', estado: ESTADO_DIA.cerrada }];
  ok(esPublicoParaArriendo('2026-11-21', dias, [6, 0]) && !esPublicoParaArriendo('2026-11-24', dias, [6, 0])
     && !esPublicoParaArriendo('2026-11-28', dias, [6, 0]),
     'arriendo: un día del calendario es público si está abierto y no privado');
  ok(esPublicoParaArriendo('2026-12-05', dias, [6, 0]) && !esPublicoParaArriendo('2026-12-08', dias, [6, 0])
     && !esDiaPublico('2026-12-05', dias),
     'arriendo: un sábado que todavía no está en el calendario cuenta como público; un martes, no (y para el show sigue privado)');

  const conArriendo = [...catalogo, nuevoProducto({ nombre: 'Arriendo del recinto', tipo: TIPO_PRODUCTO.arriendo,
    cotizacion: true, cobro: COBRO.fijo, iva: '+ IVA', precioCotizacion: 2500000 })];
  ok(arriendoDe(conArriendo)?.nombre === 'Arriendo del recinto' && !arriendoDe(catalogo),
     'arriendo: el producto es el de tipo Arriendo que se puede cotizar');
  const conMinimo = (lineas: LineaPresupuesto[], personas = 12, f: Parameters<typeof prepararLineas>[6] = (n) => minA(n)) =>
    prepararLineas(lineas, conArriendo, personas, false, 0, null, f);
  const agregado = conMinimo([li({ cantidad: 12, personas: 12 })]).find((l) => l.concepto === 'Arriendo del recinto');
  ok(!!agregado && agregado.precio === 200000 && agregado.ivaIncluido === false && agregado.cantidad === 1
     && agregado.descuento === 0 && agregado.personas === 0,
     'arriendo: 12 personas en un martes sin arriendo: se agrega solo, a $200.000 + IVA');
  ok(conMinimo([li({ cantidad: 5, personas: 5 })], 5).find((l) => l.concepto === 'Arriendo del recinto')?.precio === 400000,
     'arriendo: con 5 personas, el primer tramo');
  ok(!conMinimo([li({ cantidad: 20, personas: 20 })], 20).some((l) => l.concepto === 'Arriendo del recinto'),
     'arriendo: con 20 personas en un martes no hay mínimo y no se agrega nada');
  const bajo = conMinimo([li({ cantidad: 12, personas: 12 }),
    li({ concepto: 'Arriendo del recinto', cantidad: 1, personas: 0, precio: 150000, descuento: 20, ivaIncluido: false })])
    .find((l) => l.concepto === 'Arriendo del recinto');
  ok(bajo?.precio === 200000 && bajo.descuento === 0,
     'arriendo: bajo el mínimo (con su descuento) sube al mínimo y pierde el descuento');
  ok(conMinimo([li({ cantidad: 12, personas: 12 }),
       li({ concepto: 'Arriendo del recinto', cantidad: 1, personas: 0, precio: 100000, ivaIncluido: true })])
       .find((l) => l.concepto === 'Arriendo del recinto')?.precio === 238000,
     'arriendo: en una línea con IVA incluido, el mínimo es $238.000');
  ok(conMinimo([li({ cantidad: 12, personas: 12 }),
       li({ concepto: 'Arriendo del recinto', cantidad: 1, personas: 0, precio: 900000, ivaIncluido: false })])
       .find((l) => l.concepto === 'Arriendo del recinto')?.precio === 900000,
     'arriendo: sobre el mínimo se respeta lo negociado');
  ok(!conMinimo([li({ cantidad: 12, personas: 12 })], 12, null).some((l) => l.concepto === 'Arriendo del recinto'),
     'arriendo: quien pasa por encima (llega null) no recibe el arriendo agregado');
  ok(!prepararLineas([li({ cantidad: 12, personas: 12 })], catalogo, 12, false, 0, null, (n) => minA(n))
       .some((l) => l.concepto === 'Arriendo del recinto'),
     'arriendo: sin producto de arriendo en el catálogo no se inventa una línea');
  const gerenciaBajo = conMinimo([li({ cantidad: 12, personas: 12 }),
    li({ concepto: 'Arriendo del recinto', cantidad: 1, personas: 0, precio: 50000, ivaIncluido: false })], 12, null);
  ok(arriendoQuedaBajoMinimo(gerenciaBajo, conArriendo, minA(12))
     && !arriendoQuedaBajoMinimo(gerenciaBajo, conArriendo, minA(20))
     && arriendoQuedaBajoMinimo([li({ cantidad: 12, personas: 12 })], conArriendo, minA(12))
     && !arriendoQuedaBajoMinimo(conMinimo([li({ cantidad: 12, personas: 12 })]), conArriendo, minA(12)),
     'arriendo: se sabe cuándo quedó bajo el mínimo, también si falta la línea; lo que arma la regla no queda bajo');

  ok(JSON.stringify(aFechas('2027-05-09, 9/5/2027 ; 20-06-2027 xx 2027-02-30 2027-9-18'))
       === JSON.stringify(['2027-05-09', '2027-06-20', '2027-09-18']),
     'fechas sin exclusivo: se entienden escritas de las dos formas, sin repetir ni inventar días');
  const cfgFechas = leerConfigDe(aFilasConfig({ ...POR_DEFECTO, fechasSinExclusivo: ['2027-05-09', '2027-09-18'],
    arriendoPrivadoMinimo1: 350000 }));
  ok(cfgFechas.fechasSinExclusivo.join() === '2027-05-09,2027-09-18' && cfgFechas.arriendoPrivadoMinimo1 === 350000,
     'el arriendo y las fechas sin exclusivo se guardan y se leen de vuelta en Configuración');

  // --- Lo que el vendedor puede prometer (2026-11-23, regla A) ---
  const C = await import('./condiciones.ts');
  const cfgC = { ...POR_DEFECTO, anticipoPct: 30, saldoDias: 3, cambiosFecha: 2, cancelacionDias: 60, reembolsoPct: 20, descuentos: [5, 10, 15] };
  const topes = C.topesDe(cfgC);
  ok(topes.anticipo === 30 && topes.saldoDias === 3 && topes.cambiosFecha === 2 && topes.cancelacionDias === 60
     && topes.reembolso === 20 && topes.descuento === 15, 'condiciones: los topes salen de Configuración');
  ok(C.masGeneroso('reembolso', 40, topes) && !C.masGeneroso('reembolso', 10, topes)
     && C.masGeneroso('anticipo', 10, topes) && !C.masGeneroso('anticipo', 50, topes)
     && C.masGeneroso('saldoDias', 1, topes) && !C.masGeneroso('saldoDias', 7, topes)
     && C.masGeneroso('cambiosFecha', 3, topes) && C.masGeneroso('cancelacionDias', 30, topes)
     && !C.masGeneroso('cancelacionDias', 0, topes) && !C.masGeneroso('cancelacionDias', 90, topes)
     && C.masGeneroso('descuento', 20, topes),
     'condiciones: más generoso es menos anticipo, saldo más tarde, más cambios, cancelar con menos aviso, más devolución o descuento');
  ok(C.alTope('cancelacionDias', 30, C.topesDe({ ...cfgC, cancelacionDias: 0 })) === 0,
     'condiciones: si Configuración no ofrece cancelar, el vendedor tampoco');
  const pVend = { anticipo: 10, anticipoMonto: null, saldoDias: 0, cambiosFecha: 5, cancelacionDias: 1, reembolso: 100, descuento: 25 };
  const r = C.aplicarTopes(pVend, [{ descuento: 30 }, { descuento: 5 }], 1000000, topes);
  ok(r.p.anticipo === 30 && r.p.saldoDias === 3 && r.p.cambiosFecha === 2 && r.p.cancelacionDias === 60
     && r.p.reembolso === 20 && r.p.descuento === 15 && r.lineas[0].descuento === 15 && r.lineas[1].descuento === 5,
     'condiciones: al guardar, lo del vendedor que se pasa queda en su tope (también el descuento de cada línea)');
  ok(r.recortes.length === 6, 'condiciones: y se sabe qué se recortó');
  const enBlanco = C.aplicarTopes({ anticipo: null, saldoDias: null, cambiosFecha: null, cancelacionDias: null, reembolso: null, descuento: 0 },
    [], 1000000, topes);
  ok(enBlanco.recortes.length === 0 && enBlanco.p.reembolso === null,
     'condiciones: lo que está en blanco rige de Configuración y no se toca');
  const antesG = { p: { ...pVend }, lineas: [{ concepto: 'Lo Pirque', descuento: 30 }] };
  const editada = C.aplicarTopes({ ...pVend, cambiosFecha: 4 },
    [{ concepto: 'Lo Pirque', descuento: 30 }, { concepto: 'Brasas', descuento: 25 }], 1000000, topes, antesG);
  ok(editada.p.reembolso === 100 && editada.p.descuento === 25 && editada.p.cambiosFecha === 2
     && editada.lineas[0].descuento === 30 && editada.lineas[1].descuento === 15 && editada.recortes.length === 2,
     'condiciones: al editar, solo pasa por el tope lo que cambió (lo que el cliente ya vio no cambia solo)');
  const monto = C.aplicarTopes({ ...enBlanco.p, anticipoMonto: 100000 }, [], 1000000, topes);
  ok(monto.p.anticipoMonto === 300000, 'condiciones: un anticipo en pesos no baja del % del tope sobre el total');
  const aprobada = { condicionesEspeciales: C.marcaCondiciones('aprobada', 'Rodrigo Vera', '2026-11-23 10:00'),
                     condicionesPedidas: C.escribirPedido({ reembolso: 40, cancelacionDias: 30 }) };
  const topesAprob = C.topesDe(cfgC, C.aprobadasDe(aprobada));
  ok(topesAprob.reembolso === 40 && topesAprob.cancelacionDias === 30 && topesAprob.anticipo === 30,
     'condiciones: lo aprobado pasa a ser el tope de esa cotización, y lo demás sigue igual');
  ok(C.aplicarTopes({ ...pVend, reembolso: 40, cancelacionDias: 30 }, [], 1000000, topesAprob).p.reembolso === 40,
     'condiciones: con lo aprobado, el vendedor puede ofrecerlo');
  ok(Object.keys(C.aprobadasDe({ ...aprobada, condicionesEspeciales: C.marcaCondiciones('pedida', 'Jorge', 'x') })).length === 0
     && Object.keys(C.aprobadasDe({ ...aprobada, condicionesEspeciales: C.marcaCondiciones('rechazada', 'Paula', 'x') })).length === 0,
     'condiciones: pedido o rechazado no cambia el tope');
  ok(JSON.stringify(C.leerPedido('reembolso=40|cancelacionDias=30|otra=5|descuento=x')) === JSON.stringify({ reembolso: 40, cancelacionDias: 30 }),
     'condiciones: el pedido se lee sin inventar nada');
  ok(JSON.stringify(C.sobreElTope({ ...pVend }, [{ descuento: 30 }], topes))
       === JSON.stringify({ anticipo: 10, saldoDias: 0, cambiosFecha: 5, cancelacionDias: 1, reembolso: 100, descuento: 30 }),
     'condiciones: se sabe qué haría falta pedir');
  ok(C.frasePedido({ reembolso: 40 }, topes) === 'Devolución al cancelar 40% (en Configuración 20%)', 'condiciones: el pedido en una frase');
  // **Lo que también se pide con el mismo botón** (2026-11-23): un mínimo menor y renovar.
  const conExtras = C.leerPedido('reembolso=40|show=50000|arriendo=0|renovar=1');
  ok(conExtras.show === 50000 && conExtras.arriendo === 0 && conExtras.renovar === 1 && conExtras.reembolso === 40,
     'condiciones: el pedido lee el show, el arriendo y renovar');
  ok(C.escribirPedido(conExtras) === 'reembolso=40|show=50000|arriendo=0|renovar=1', 'condiciones: y los vuelve a escribir igual');
  const aprobConExtras = { condicionesEspeciales: C.marcaCondiciones('aprobada', 'Rodrigo Vera', 'x'),
    condicionesPedidas: 'reembolso=40|show=50000' };
  ok(JSON.stringify(C.aprobadasDe(aprobConExtras)) === JSON.stringify({ reembolso: 40 })
     && JSON.stringify(C.minimosAprobados(aprobConExtras)) === JSON.stringify({ show: 50000 }),
     'condiciones: lo aprobado separa los topes de los mínimos');
  ok(Object.keys(C.minimosAprobados({ ...aprobConExtras, condicionesEspeciales: C.marcaCondiciones('pedida', 'Jorge', 'x') })).length === 0,
     'condiciones: un mínimo pedido no rige hasta que se aprueba');
  ok(C.frasePedido({ show: 50000, renovar: 1 }, topes) === 'Show ecuestre a $50.000 + IVA (bajo el mínimo) · Renovar la vigencia (ya se renovó una vez)',
     'condiciones: el show y renovar, en la frase');
  {
    const { conMinimoShow, conMinimoArriendo } = await import('./cotizar.ts');
    const regla = { desde: 25, minimo: 100000 };
    ok(conMinimoShow(regla, 50000)?.minimo === 50000 && conMinimoShow(regla, 200000)?.minimo === 100000
       && conMinimoShow(regla, 0) === null && conMinimoShow(regla, undefined) === regla,
       'mínimos aprobados: el del show baja al aprobado, nunca sube, y en 0 no hay mínimo');
    const fn = (_: number) => ({ caso: 'privado' as const, minimo: 400000, hasta: 10 });
    const con = conMinimoArriendo(fn, 150000);
    ok(con?.(8)?.minimo === 150000 && conMinimoArriendo(fn, 0) === null && conMinimoArriendo(null, 5) === null,
       'mínimos aprobados: el del arriendo igual');
  }
  {
    const A = await import('./acuerdos.ts');
    const texto = 'Se incluye el champagne de bienvenida';
    const marca = A.marcaAcuerdos('Verónica Lagos', '2026-11-23 10:05', texto);
    ok(A.acuerdosVistos(marca, texto)?.quien === 'Verónica Lagos' && !A.acuerdosPorRevisar({ acuerdos: texto, acuerdosRevisados: marca }),
       'acuerdos: vistos, salen de la bandeja');
    ok(A.acuerdosPorRevisar({ acuerdos: texto + ' y la torta', acuerdosRevisados: marca }),
       'acuerdos: si cambian, vuelven a la bandeja');
    ok(A.huellaDe('  Se incluye   el champagne de bienvenida ') === A.huellaDe(texto),
       'acuerdos: los espacios no cuentan como cambio');
    ok(!A.acuerdosPorRevisar({ acuerdos: '  ', acuerdosRevisados: '' }), 'acuerdos: sin texto, nada que revisar');
    const { pendientesDeAcuerdos } = await import('./aprobaciones.ts');
    const pend = pendientesDeAcuerdos([
      { id: 'P1', fecha: '2026-12-05', cliente: 'Andrés', estado: 'Enviada', acuerdos: texto, acuerdosRevisados: '', creadoPor: 'Jorge' },
      { id: 'P2', fecha: '2026-12-06', cliente: 'Rocío', estado: 'Perdida', acuerdos: texto, acuerdosRevisados: '', creadoPor: 'Jorge' },
      { id: 'P3', fecha: '2026-12-07', cliente: 'Felipe', estado: 'Ganada', acuerdos: texto, acuerdosRevisados: marca, creadoPor: 'Jorge' }
    ].map((x) => ({ ...x, idReserva: '' })), '2026-11-23', []);
    ok(pend.length === 1 && pend[0].id === 'P1' && pend[0].pide === 'Jorge' && pend[0].huella === A.huellaDe(texto),
       'acuerdos: a la bandeja de pagos solo los que siguen y nadie vio');
  }

  // --- Contra la fecha de hoy (regla B) ---
  ok(C.vigenciaHasta('2026-11-23', 15, '2026-11-30') === '2026-11-29' && C.vigenciaHasta('2026-11-23', 15, '2027-01-30') === '2026-12-08'
     && C.vigenciaHasta('2026-11-23', 15, '2026-11-23') === '2026-11-23' && C.vigenciaHasta('2026-11-23', 0, '2026-11-30') === '',
     'vigencia: nunca después del día antes del evento; en 0 no vence');
  ok(C.fechaDelContrato({ contratoSubido: '2026-11-10 12:00' }, '2026-11-23') === '2026-11-10'
     && C.fechaDelContrato({ contratoSubido: '' }, '2026-11-23') === '2026-11-23',
     'contrato: se lee con la fecha en que se firmó, o con hoy');
  const v = C.plazosVencidos('2026-12-20', '2026-11-23', { cambiosFecha: 2, cancelacionDias: 60, avisoCambio: 30 }, '2026-12-17');
  ok(v.dias === 27 && v.sinCancelacion && v.sinCambios && !v.saldoAlFirmar,
     'plazos: a 27 días, la cancelación hasta 60 antes y el cambio con 30 de aviso ya no aplican');
  ok(C.plazosVencidos('2026-11-25', '2026-11-23', { cambiosFecha: 0, cancelacionDias: 0 }, '2026-11-22').saldoAlFirmar,
     'plazos: si el saldo vencía antes de hoy, se paga al firmar');

  const CT = await import('./contrato.ts');
  const tq = { cambiosFecha: 2, cancelacionDias: 60, reembolsoPct: 20, avisoCambio: 30 };
  const lejos = CT.tranquilidadDe(tq, 90).join(' ');
  const cerca = CT.tranquilidadDe(tq, 20).join(' ');
  ok(lejos.includes('avisando con al menos 30 días') && lejos.includes('hasta con 60 días'),
     'contrato: con tiempo, ofrece el cambio con su aviso y la cancelación');
  ok(cerca.includes('no aplica la opción de cambiar su fecha') && cerca.includes('no aplica la opción de cancelarlo con reembolso')
     && !cerca.includes('reembolso del'),
     'contrato: encima de la fecha, dice que ya no aplican en vez de prometerlas');
  ok(CT.tranquilidadDe(tq).join(' ').includes('hasta con 60 días'), 'contrato: sin fecha de referencia, como siempre');

  const once = lineaDeProducto(catalogo[1], 'PRE-1', 25, 8000);
  ok(!once.sigue && once.cantidad === 25 && !once.ivaIncluido,
     'agregar la once la deja con todos los invitados, sin seguirlos, y "+ IVA" como dice el catálogo');
  ok(prepararLineas([li({ concepto: 'Show ecuestre', cantidad: 3, precio: 500000, personas: 0 })],
       catalogo, 40, false)[0].cantidad === 1,
     'un monto fijo es siempre 1, aunque llegue con otra cantidad');
  ok(yaEstaEnLaCotizacion([li({ concepto: 'Lo Pirque' })], 'lo pirque')
     && !yaEstaEnLaCotizacion([li({ concepto: 'Lo Pirque' })], 'Niños')
     && !yaEstaEnLaCotizacion([], ''),
     'un producto ya agregado se reconoce sin tildes ni mayúsculas, y uno distinto no');
  const menu = lineaDeProducto(catalogo[0], 'PRE-1', 25, 44000);
  ok(lineaDeProducto(catalogo[0], 'PRE-1', 40, 44000, 0).cantidad === 40
     && lineaDeProducto(catalogo[0], 'PRE-1', 40, 19000, 40).cantidad === 0
     && lineaDeProducto(catalogo[0], 'PRE-1', 40, 19000, 30).cantidad === 10,
     'un menú nuevo toma solo los invitados que faltan: dos menús no suman 80 de 40');
  ok(lineaDeProducto(catalogo[0], 'PRE-1', 0, 44000, 0).cantidad === 1, 'sin invitados, el menú nace en 1');
  const dosMenus = prepararLineas([
    { ...lineaDeProducto(catalogo[0], 'PRE-1', 40, 44000), cantidad: 30, sigue: true },
    { ...lineaDeProducto(catalogo[0], 'PRE-1', 40, 44000), concepto: catalogo[0].nombre, cantidad: 10, sigue: true }
  ], catalogo, 40, false);
  ok(dosMenus.reduce((n, l) => n + l.personas, 0) === 40 && dosMenus.every((l) => !l.sigue),
     'un menú marcado "sigue a los invitados" no se infla a 40: la marca se ignora en los menús');
  {
    const cat2 = [...catalogo, nuevoProducto({ nombre: 'Niños', cotizacion: true })];
    const ls = [{ concepto: catalogo[0].nombre, cantidad: 40 }, { concepto: 'Niños', cantidad: 0 },
      { concepto: catalogo[1].nombre, cantidad: 40 }];
    // **Desde el 2026-12-02 un segundo menú suma gente** y los invitados
    // siguen a los menús (lo pidió el cliente): ya no se le resta al primero.
    const a = cambiarCantidad(ls, 1, 10);
    ok(a[0].cantidad === 40 && a[1].cantidad === 10 && a[2].cantidad === 40,
       'subir los niños a 10 no toca al primer menú ni a la once');
    ok(invitadosSegunMenus(a, cat2, 40) === 50, 'los invitados siguen a los menús: 40 + 10 niños son 50');
    ok(invitadosSegunMenus(cambiarCantidad(a, 0, 30), cat2, 50) === 40,
       'bajar el primero a 30 deja 40 invitados: "de los 40, 10 son niños"');
    ok(invitadosSegunMenus(ls.filter((l) => l.concepto !== catalogo[0].nombre), cat2, 40) === 40,
       'sin gente en los menús, los invitados se quedan como estaban');
    ok(invitadosSegunMenus([ls[0], ls[2]], cat2, 25) === 40,
       'cambiar los invitados a mano no mueve los menús; tocar un menú los vuelve a igualar');
    ok(genteDeMenus(ls, cat2) === 40, 'la once no es gente: solo los menús suman');
    ok(cambiarCantidad(ls, 1, -3)[1].cantidad === 0 && cambiarCantidad(ls, 1, 2.6)[1].cantidad === 3,
       'una cantidad nunca baja de cero y va en enteros');
    ok(extrasDeMas(ls, cat2, 30).map((e) => e.concepto).join() === catalogo[1].nombre
       && extrasDeMas(ls, cat2, 40).length === 0 && extrasDeMas(ls, cat2, 0).length === 0,
       'la once para 40 con 30 invitados se avisa; para todos, o sin invitados, no');
    ok(extrasDeMas([{ concepto: catalogo[0].nombre, cantidad: 50 }], cat2, 30).length === 0,
       'un menú con más gente no es un extra de más: eso lo dice el aviso de los menús');
    const once = [{ concepto: catalogo[1].nombre, cantidad: 10 }];
    const ocho = cambiarCantidad(once, 0, 8)[0];
    ok(ocho.cantidad === 8, '8 onces para 10 invitados');
    ok(prepararLineas([{ ...lineaDeProducto(catalogo[1], 'PRE-1', 10, 8000), ...ocho }], catalogo, 10, false)[0].cantidad === 8,
       'al guardar, las 8 onces quedan en 8 y no vuelven a 10');
  }
  ok(lineaDeProducto(catalogo[1], 'PRE-1', 40, 8000, 40).cantidad === 40,
     'la once sigue siendo de todos los invitados');
  ok(!menu.sigue && menu.personas === 25,
     'un menú NO sigue a los invitados: 40 pueden ser 30 adultos y 10 niños');

  // --- Qué día es público ---
  const fechas = [{ fecha: '2026-11-21', estado: 'Abierta' }, { fecha: '2026-11-22', estado: 'Privada' }];
  ok(esDiaPublico('2026-11-21', fechas) && !esDiaPublico('2026-11-22', fechas),
     'abierto es público; privado no');
  ok(!esDiaPublico('2026-11-25', fechas), 'un día que no está en el calendario cuenta como privado');

  // --- El cliente sale de la ficha ---
  const fichas = [{ id: 'C-0001', nombre: 'Ana Soto', correo: 'ana@x.cl',
                    telefono: '+56 9 1234 5678', empresa: '' }];
  ok(clienteDe(pre({ cliente: '' }), fichas).nombre === 'Ana Soto',
     'una cotización nueva no copia el nombre: lo lee de la ficha');
  ok(clienteDe(pre({ idCliente: '', cliente: 'Viejo SA', telefono: '+56 9 1' }), fichas).nombre === 'Viejo SA',
     'una de antes de las fichas sigue mostrando lo que tenía escrito');

  // --- Alternativas ---
  const lista = [
    pre({ id: 'A', grupo: 'A' }), pre({ id: 'B', grupo: 'A' }),
    pre({ id: 'C', grupo: 'A', estado: ESTADO_PRESUPUESTO.rechazado }),
    pre({ id: 'D', grupo: 'D' })
  ];
  ok(otrasAlternativas(lista[0], lista).map((p) => p.id).join() === 'B',
     'al ganar A, solo B pasa a No elegida: la perdida y las de otro grupo no se tocan');
  ok(otrasAlternativas(pre({ id: 'X' }), [pre({ id: 'X' }), pre({ id: 'Y', grupo: 'X' })])
       .map((p) => p.id).join() === 'Y',
     'la original sin grupo es la cabeza de su grupo');
  {
    const g = [
      pre({ id: 'A', grupo: 'A', estado: ESTADO_PRESUPUESTO.aceptado, idReserva: 'R1', enviada: '2026-11-10' }),
      pre({ id: 'B', grupo: 'A', estado: ESTADO_PRESUPUESTO.noElegida, enviada: '2026-11-10' }),
      pre({ id: 'C', grupo: 'A', estado: ESTADO_PRESUPUESTO.rechazado, enviada: '2026-11-10' }),
      pre({ id: 'D', grupo: 'D', estado: ESTADO_PRESUPUESTO.noElegida })
    ];
    const r = grupoSinGanar(g[0], g);
    ok(r.map((x) => `${x.id}:${x.estado}`).join() === 'A:Enviada,B:Enviada',
       'deshacer una ganada devuelve a carrera la ganada y su no elegida; la perdida y otro grupo no se tocan');
    ok(grupoSinGanar(pre({ id: 'X', estado: ESTADO_PRESUPUESTO.aceptado, enviada: '' }), [])[0].estado
         === ESTADO_PRESUPUESTO.borrador,
       'una ganada que nunca se mandó vuelve a borrador, no a enviada');
  }
  // **Se cayó** (2026-11-22): la cotización y las alternativas del grupo que
  // siguen en carrera pasan a Perdida con el motivo; una ganada no.
  {
    const g = [
      pre({ id: 'A', grupo: 'A', estado: ESTADO_PRESUPUESTO.enviado }),
      pre({ id: 'B', grupo: 'A', estado: ESTADO_PRESUPUESTO.negociacion }),
      pre({ id: 'C', grupo: 'A', estado: ESTADO_PRESUPUESTO.rechazado, motivo: 'Precio' }),
      pre({ id: 'D', grupo: 'D', estado: ESTADO_PRESUPUESTO.borrador })
    ];
    const r = seCayo(g[0], g, '  No respondió ', '2026-11-22');
    ok(!('error' in r) && r.cambios.map((x) => `${x.id}:${x.estado}:${x.motivo}:${x.ultimoSeguimiento}`).join()
         === 'A:Perdida:No respondió:2026-11-22,B:Perdida:No respondió:2026-11-22',
       'se cae con la alternativa en carrera; la ya perdida y otro grupo no se tocan');
    ok('error' in seCayo(g[0], g, ' ', '2026-11-22'), 'sin motivo no se cae');
    ok('error' in seCayo(pre({ id: 'G', estado: ESTADO_PRESUPUESTO.aceptado, idReserva: 'R9' }), [], 'Precio', '2026-11-22'),
       'una ganada no se da por caída: se cancela');
    ok('error' in seCayo(g[2], g, 'Precio', '2026-11-22'), 'una perdida no se vuelve a caer');
    ok(enCarrera(pre({ id: 'K', estado: ESTADO_PRESUPUESTO.candidato }))
       && !enCarrera(pre({ id: 'L', estado: ESTADO_PRESUPUESTO.noElegida })),
       'un candidato está en carrera; una No elegida no');
  }
  ok(!cuentaComoPosible(pre({ estado: ESTADO_PRESUPUESTO.noElegida }), HOY),
     'una no elegida ya no es gente posible');

  // --- Elegir antes de ganar, y el link único (2026-11-11) ---
  {
    const env = ESTADO_PRESUPUESTO.enviado;
    const tres = [
      pre({ id: 'A', grupo: 'A', estado: env }), pre({ id: 'B', grupo: 'A', estado: env }),
      pre({ id: 'C', grupo: 'A', estado: ESTADO_PRESUPUESTO.borrador })
    ];
    ok(faltaElegir(tres[0], tres) && faltaElegir(tres[2], tres),
       'con tres alternativas en carrera, ninguna se puede ganar sin elegir');
    ok(paraElLink(tres[1], tres).map((x) => x.id).join() === 'A,B,C',
       'el link de cualquiera muestra las tres juntas, en orden');
    const elegida = [tres[0], { ...tres[1], estado: ESTADO_PRESUPUESTO.noElegida },
      { ...tres[2], estado: ESTADO_PRESUPUESTO.noElegida }];
    ok(!faltaElegir(elegida[0], elegida), 'elegida la A, ya se puede ganar');
    ok(paraElLink(elegida[1], elegida).map((x) => x.id).join() === 'A',
       'elegida la A, el mismo link de la B muestra solo la A');
    ok(!sigueViva(elegida[1]) && sigueViva(pre({ estado: ESTADO_PRESUPUESTO.aceptado, idReserva: 'R' })),
       'una no elegida queda fuera; la ganada sigue');
    ok(!sigueViva(pre({ estado: ESTADO_PRESUPUESTO.cancelada, idReserva: 'R' })),
       'una cancelada ya no está en carrera, aunque tenga reserva');
    const ganada = [{ ...tres[0], idReserva: 'R1', estado: ESTADO_PRESUPUESTO.aceptado }, tres[1]];
    ok(paraElLink(tres[1], ganada).map((x) => x.id).join() === 'A',
       'con una ganada, el link muestra solo la ganada');
    ok(paraElLink(pre({ id: 'S', grupo: '' }), [pre({ id: 'S', grupo: '' })]).length === 1
       && !faltaElegir(pre({ id: 'S' }), [pre({ id: 'S' })]),
       'una cotización sola no pide elegir');
    const perdida = [{ ...tres[0], estado: ESTADO_PRESUPUESTO.rechazado }];
    ok(paraElLink(perdida[0], perdida).map((x) => x.id).join() === 'A',
       'si se perdió, el link sigue mostrando la suya');
    ok(vivasDelGrupo(tres[0], [...tres, pre({ id: 'D', grupo: 'D' })]).length === 3,
       'las vivas son solo las del grupo');
    const conCandidato = [tres[0], pre({ id: 'K', grupo: 'A', estado: ESTADO_PRESUPUESTO.candidato })];
    ok(paraElLink(tres[0], conCandidato).map((x) => x.id).join() === 'A',
       'un candidato no sale en el link del cliente');
  }

  // --- Sin fecha y candidatos ---
  const encP = ENCABEZADO_PRESUPUESTOS;
  const sinDia = leerPresupuestosDe([encP, filaPresupuesto(encP,
    pre({ fecha: '', periodo: 'marzo o abril', invitados: 120 }))]);
  ok(sinDia.length === 1 && sinDia[0].fecha === '' && sinDia[0].periodo === 'marzo o abril'
     && sinDia[0].invitados === 120, 'una cotización sin día exacto se guarda con su periodo');
  ok(leerPresupuestosDe([encP, filaPresupuesto(encP, pre({ fecha: '', periodo: '' }))]).length === 0,
     'sin día ni periodo no se lee: no se sabe de cuándo es');
  const pos = posiblesPorDia([
    pre({ id: 'P1', fecha: '', periodo: 'marzo', invitados: 100 }),
    pre({ id: 'P2', estado: ESTADO_PRESUPUESTO.candidato, invitados: 30 })
  ], [], HOY, false);
  ok(pos.size === 1 && pos.get('2026-11-21')?.personas === 30,
     'la sin fecha no ocupa ningún día; el candidato sin menús suma sus invitados como posibles');
  ok(posiblesPorDia([pre({ id: 'P2', estado: ESTADO_PRESUPUESTO.candidato, invitados: 30 }),
                     pre({ id: 'P3', estado: ESTADO_PRESUPUESTO.borrador, invitados: 30 })], [], HOY).size === 0,
     'en el calendario principal no cuentan ni el candidato ni el borrador: todavía no se mandaron');
  ok(posiblesPorDia([pre({ id: 'P4', estado: ESTADO_PRESUPUESTO.negociacion, invitados: 30 })], [], HOY)
       .get('2026-11-21')?.personas === 30,
     'una en negociación sí cuenta: ya se mandó');

  // --- El vendedor ---
  ok(puedeTocarPresupuesto(ROL.vendedor, 'Vero', 'vero') && !puedeTocarPresupuesto(ROL.vendedor, 'vero', 'hugo'),
     'el vendedor edita las suyas y no las de otro');
  ok(puedeTocarPresupuesto(ROL.operaciones, 'carla', 'hugo'), 'los demás roles editan todas');
  // **El encargado de turno no ve cotizaciones** (2026-11-13, lo decidió el
  // cliente): ni las toca, ni ve las fichas de clientes, que las muestran.
  ok(!puedeTocarPresupuesto(ROL.encargado, 'carla', 'carla') && !puede(ROL.encargado, 'presupuestos')
     && !puede(ROL.encargado, 'clientes'),
     'el encargado de turno no ve cotizaciones ni clientes');
}

/* ---------- productos desactivados (2026-11-10) ---------- */
{
  const cat = [
    nuevoProducto({ nombre: 'Tradiciones' }),
    nuevoProducto({ nombre: 'Viejo', activo: false, cotizacion: true }),
    nuevoProducto({ nombre: 'Once', tipo: TIPO_PRODUCTO.extra, cotizacion: true }),
    nuevoProducto({ nombre: 'Show', tipo: TIPO_PRODUCTO.show, cotizacion: true, activo: false })
  ];
  ok(leerMenusDe([Object.values(COL_MENUS), ['Antiguo', '1', '2']])[0].activo,
     'un producto escrito antes de la columna Activo sigue activo');
  ok(JSON.stringify(leerMenusDe(aFilasMenus(cat))) === JSON.stringify(cat),
     'el desactivado se escribe y se vuelve a leer igual');
  ok(!paraReservar(cat).some((m) => m.nombre === 'Viejo')
     && paraCotizar(cat).map((m) => m.nombre).join() === 'Once',
     'un desactivado no se ofrece ni para reservar ni para cotizar');
  ok(productoDe('viejo', cat)?.nombre === 'Viejo',
     'pero lo viejo lo sigue encontrando, con su tipo y su precio');
  ok(showDe(cat) === undefined, 'un show desactivado no se agrega solo a un día público');
  ok(usados(cat, ['TRADICIONES', 'Otra cosa']).join() === 'Tradiciones',
     'usado es lo que aparece en reservas o cotizaciones, sin importar mayúsculas');
  ok(quitadosUsados(cat, cat.slice(1), ['Tradiciones']).join() === 'Tradiciones',
     'quitar uno usado se detecta');
  ok(quitadosUsados(cat, [cat[0], cat[1], cat[3]], ['Tradiciones']).length === 0,
     'quitar uno que nunca se usó se deja');
  ok(quitadosUsados(cat, [{ ...cat[0], nombre: 'Tradiciones 2' }, ...cat.slice(1)], ['Tradiciones'])
     .join() === 'Tradiciones', 'renombrar uno usado también cuenta como quitarlo');
}

/* ---------- el documento de la venta (2026-11-10) ---------- */
{
  ok(documentoDe('factura') === DOCUMENTO.factura && documentoDe(' BOLETA ') === DOCUMENTO.boleta
     && documentoDe('sin documento') === DOCUMENTO.sin, 'el documento se entiende con otras mayúsculas');
  ok(documentoDe('') === '' && documentoDe('cheque') === '',
     'en blanco o inventado queda por definir, no se inventa');
  const encP = ENCABEZADO_PRESUPUESTOS;
  const base = leerPresupuestosDe([encP, ['PRE-9', '2026-12-05']])[0];
  ok(base.documento === '', 'una cotización de antes queda por definir');
  const vuelta = leerPresupuestosDe([encP, filaPresupuesto(encP, { ...base, documento: DOCUMENTO.factura })]);
  ok(vuelta[0].documento === DOCUMENTO.factura, 'el documento va y vuelve de la planilla');
  ok(leerPresupuestosDe([encP.filter((c) => c !== 'Documento'), ['PRE-9', '2026-12-05']])[0].documento === '',
     'una planilla sin la columna se sigue leyendo');

  const c = leerClientesDe([ENCABEZADO_CLIENTES, filaCliente(ENCABEZADO_CLIENTES, {
    id: 'C-0001', nombre: 'Ana', empresa: 'Eventos SpA', rut: '76123456-7', domicilio: '',
    giro: 'Turismo', telefono: '', correo: '', notas: '', creadoPor: '', creado: '' })])[0];
  ok(c.giro === 'Turismo', 'el giro va y vuelve de la ficha');
  ok(leerClientesDe([ENCABEZADO_CLIENTES.filter((x) => x !== 'Giro'), ['C-1', 'Ana']])[0].giro === '',
     'una ficha de antes del giro se lee con el giro vacío');
  ok(faltaParaFactura(c).join() === 'dirección', 'para facturar falta solo lo que falta');
  ok(faltaParaFactura({ empresa: '', rut: '', giro: '', domicilio: '' }).length === 4,
     'y una ficha sin nada pide los cuatro');
  ok(limpiarCliente({ nombre: 'X', giro: '  Turismo ' }).giro === 'Turismo', 'el giro se limpia');
}

/* ---------- condiciones de pago y cobros (2026-11-10) ---------- */
{
  const cfg = { anticipoPct: 30, saldoDias: 3 };
  const c = condicionesDe({ anticipo: null, saldoDias: null, fecha: '2026-12-05' }, 1000001, cfg);
  ok(c.pct === 30 && c.anticipo === 300000 && c.anticipo + c.saldo === 1000001,
     'en blanco rige Configuración, y anticipo + saldo suman el total al peso');
  ok(c.saldoHasta === '2026-12-02', 'el saldo vence 3 días antes del evento');
  const neg = condicionesDe({ anticipo: 20, saldoDias: 10, fecha: '2026-12-05' }, 100000, cfg);
  ok(neg.anticipo === 20000 && neg.saldoHasta === '2026-11-25', 'lo negociado en la cotización manda');
  {
    const m = condicionesDe({ anticipo: 30, anticipoMonto: 500000, saldoDias: null, fecha: '' }, 2000000, cfg);
    ok(m.fijo && m.anticipo === 500000 && m.saldo === 1500000 && m.pct === 25,
       'un anticipo acordado en pesos manda sobre el %, y el saldo es la resta');
    ok(condicionesDe({ anticipo: null, anticipoMonto: 9000000, saldoDias: null, fecha: '' }, 100000, cfg).anticipo === 100000,
       'un anticipo acordado nunca pasa del total');
    ok(!condicionesDe({ anticipo: 20, anticipoMonto: null, saldoDias: null, fecha: '' }, 100000, cfg).fijo,
       'sin monto acordado rige el %');
  }
  const sin = condicionesDe({ anticipo: 0, saldoDias: null, fecha: '' }, 100000, cfg);
  ok(sin.pct === 0 && sin.anticipo === 0 && sin.saldoHasta === '',
     'un 0 es sin anticipo —no "en blanco"—, y sin día no hay fecha de saldo');
  ok(numeroONulo('', 100) === null && numeroONulo('0', 100) === 0 && numeroONulo('150', 100) === 100
     && numeroONulo('25%', 100) === 25, 'en blanco es nulo, un cero es cero y se acota');

  const e0 = estadoCobros({ anticipo: 30000, total: 100000 }, []);
  ok(!e0.anticipoListo && e0.faltaAnticipo === 30000 && e0.falta === 100000, 'sin cobros falta todo');
  const e1 = estadoCobros({ anticipo: 30000, total: 100000 }, [{ monto: 10000 }, { monto: 20000 }]);
  ok(e1.anticipoListo && !e1.completo && e1.falta === 70000, 'dos pagos parciales cubren el anticipo');
  ok(estadoCobros({ anticipo: 30000, total: 100000 }, [{ monto: 100000 }]).completo,
     'pagar todo de una también paga el anticipo');
  ok(estadoCobros({ anticipo: 0, total: 100000 }, []).anticipoListo, 'sin anticipo se puede ganar sin cobros');
  ok(!estadoCobros({ anticipo: 0, total: 0 }, []).completo, 'sin total no se da nada por pagado');
  ok(!estadoCobros({ anticipo: 30000, total: 100000 }, [{ monto: 30000 }, { monto: -30000 }]).anticipoListo,
     'una devolución en negativo descuenta');

  ok(montoCobro('$30.000') === 30000 && montoCobro('−20.000') === -20000, 'el monto se entiende con puntos y signo');
  const l = limpiarCobro({ monto: '50.000', concepto: '  2º   anticipo ', fecha: 'ayer' }, '2026-11-10');
  ok('cobro' in l && l.cobro.concepto === '2º anticipo' && l.cobro.fecha === '2026-11-10'
     && l.cobro.monto === 50000, 'el concepto es libre (2026-12-02), y sin fecha es hoy');
  const sinNombre = limpiarCobro({ monto: 1000 }, '2026-11-10');
  ok('cobro' in sinNombre && sinNombre.cobro.concepto === '', 'sin concepto queda en blanco: lo nombra quien anota');
  const conocido = limpiarCobro({ monto: 1000, concepto: 'anticipo' }, '2026-11-10');
  ok('cobro' in conocido && conocido.cobro.concepto === CONCEPTO_COBRO.anticipo, 'uno conocido se escribe siempre igual');
  ok('error' in limpiarCobro({ monto: 1000, fecha: '2026-11-11' }, '2026-11-10'),
     'un pago no puede tener una fecha después de hoy');
  const pasado = limpiarCobro({ monto: 1000, fecha: '2026-11-03' }, '2026-11-10');
  ok('cobro' in pasado && pasado.cobro.fecha === '2026-11-03', 'la fecha del pago es la que se elige');
  ok('error' in limpiarCobro({ monto: '' }, '2026-11-10'), 'sin monto no es un cobro');
  const cob = { id: 'COB-1', presupuesto: 'PRE-1', fecha: '2026-11-10', concepto: CONCEPTO_COBRO.anticipo,
    monto: -5000, medio: 'transferencia', nota: '', registradoPor: 'vero', cuando: '',
    comprobante: 'archivo1', revisadoPor: 'Felipe', revisado: '2026-11-10 12:00' };
  const vuelta = leerCobrosDe([ENCABEZADO_COBROS, filaCobro(ENCABEZADO_COBROS, cob),
    filaCobro(ENCABEZADO_COBROS, { ...cob, id: 'COB-2', presupuesto: 'PRE-2' })]);
  ok(vuelta.length === 2 && vuelta[0].monto === -5000 && vuelta[0].medio === 'transferencia',
     'el cobro va y vuelve de la planilla, también en negativo');
  ok(cobrosDe(vuelta, 'PRE-1').length === 1, 'cada cotización ve solo sus cobros');
  ok(cobrosDe(vuelta, '').length === 0, 'sin cotización no hay cobros');
}

/* ---------- los pagos en etapas (2026-12-02) ---------- */
{
  // Se nombran solos: 1º anticipo, 2º anticipo… y Pago final el que completa.
  ok(nombreDelPago([], 30000, 100000) === '1º anticipo', 'el primero que no completa es el 1º anticipo');
  ok(nombreDelPago([{ monto: 30000, concepto: '1º anticipo' }], 20000, 100000) === '2º anticipo',
     'el segundo, el 2º anticipo');
  ok(nombreDelPago([{ monto: 30000, concepto: '1º anticipo' }, { monto: 20000, concepto: '2º anticipo' }], 50000, 100000)
       === 'Pago final', 'el que completa el total es el Pago final');
  ok(nombreDelPago([], 100000, 100000) === 'Pago total', 'si es el único, es el Pago total');
  ok(nombreDelPago([{ monto: 30000, concepto: 'x' }], 90000, 100000) === 'Pago final', 'pagar de más también completa');
  ok(nombreDelPago([{ monto: 50000, concepto: CONCEPTO_COBRO.antes }], 10000, 100000) === '1º anticipo',
     'lo anotado antes no se cuenta en el número');
  ok(nombreDelPago([{ monto: 30000, concepto: 'a' }, { monto: -30000, concepto: CONCEPTO_COBRO.devolucion }], 10000, 100000)
       === '2º anticipo', 'una devolución resta de lo pagado y no cuenta como pago');
  ok(nombreDelPago([], 10000, 0) === '1º anticipo', 'sin total, ninguno completa');

  ok(faltaComprobante({ monto: 1000, comprobante: '', medio: 'Transferencia', concepto: '1º anticipo' }),
     'una transferencia sin archivo queda marcada');
  ok(!faltaComprobante({ monto: 1000, comprobante: 'arch', medio: '', concepto: 'x' }), 'con archivo, no');
  ok(!faltaComprobante({ monto: 1000, comprobante: '', medio: 'efectivo', concepto: 'x' }), 'el efectivo no tiene comprobante');
  ok(!faltaComprobante({ monto: 1000, comprobante: '', medio: '', concepto: CONCEPTO_COBRO.antes }),
     'lo anotado antes de los pagos en etapas, tampoco');
  ok(!faltaComprobante({ monto: -1000, comprobante: '', medio: '', concepto: CONCEPTO_COBRO.devolucion }),
     'una devolución, tampoco');

  ok(estadoCobros({ anticipo: 0, total: 100000 }, [{ monto: 60000 }, { monto: 55000 }]).deMas === 15000,
     'un pago de más se cuenta, para avisarlo');
  ok(estadoCobros({ anticipo: 0, total: 0 }, [{ monto: 1000 }]).deMas === 0, 'sin total no hay de más');

  // Un pago de una reserva a mano va y vuelve de la planilla con su reserva, y no se mezcla.
  const pago = { id: 'COB-9', presupuesto: '', reserva: 'MANUAL-1', fecha: '2026-12-01', concepto: '1º anticipo',
    monto: 20000, medio: 'Transferencia', nota: '', registradoPor: 'ana', cuando: '2026-12-01 10:00',
    comprobante: '', revisadoPor: '', revisado: '' };
  const filas = [ENCABEZADO_COBROS, filaCobro(ENCABEZADO_COBROS, pago),
    filaCobro(ENCABEZADO_COBROS, { ...pago, id: 'COB-8', fecha: '2026-11-30', cuando: '2026-11-30 09:00' }),
    filaCobro(ENCABEZADO_COBROS, { ...pago, id: 'COB-7', reserva: '', presupuesto: 'PRE-1' })];
  const leidos = leerCobrosDe(filas);
  ok(leidos.length === 3 && cobrosDeReserva(leidos, 'MANUAL-1').map((c) => c.id).join() === 'COB-8,COB-9',
     'los pagos de una reserva a mano se leen con su reserva, del más antiguo al más nuevo');
  ok(cobrosDe(leidos, 'PRE-1').length === 1 && cobrosDeReserva(leidos, '').length === 0,
     'los de una cotización no se mezclan con los de la reserva');
  ok(leerCobrosDe([ENCABEZADO_COBROS.slice(0, 12), ['COB-1', 'PRE-1', '2026-11-10', 'Anticipo', '30000']])[0].reserva === '',
     'una planilla de antes, sin la columna de la reserva, se lee igual');

  // Quién anota los pagos de una reserva.
  const hoyP = '2026-12-02';
  const manual = { id: 'MANUAL-1', anotadaPor: 'Cristóbal', fecha: '2026-12-05' };
  ok(porQueNoAnotaPago({ rol: 'encargado', usuario: 'Otra' }, manual, false, hoyP) === '',
     'el encargado de turno anota los pagos de cualquiera');
  ok(porQueNoAnotaPago({ rol: 'anfitrion', usuario: 'Ana' }, manual, false, hoyP) === '',
     'la anfitriona, en una de hoy en adelante');
  ok(porQueNoAnotaPago({ rol: 'anfitrion', usuario: 'Ana' }, { ...manual, fecha: '2026-11-30' }, false, hoyP) !== '',
     'la anfitriona no, en una de un día que pasó');
  ok(porQueNoAnotaPago({ rol: 'admin', usuario: 'x' }, { ...manual, id: '6543210' }, false, hoyP) !== '',
     'una de Shopify la cobra la tienda');
  ok(porQueNoAnotaPago({ rol: 'admin', usuario: 'x' }, manual, true, hoyP) !== '',
     'una de una cotización se cobra en la cotización');
}

/* ---------- avisos de cobro (2026-11-10) ---------- */
{
  const cfg = { anticipoPct: 30, saldoDias: 3 };
  const base = { fecha: '2026-11-20', estado: 'Enviada', idReserva: '', anticipo: null, saldoDias: null, total: 100000 };
  const cot = [
    { ...base, id: 'A' },                                           // pagó anticipo, no ganada
    { ...base, id: 'B' },                                           // no pagó nada
    { ...base, id: 'C', estado: 'Ganada', idReserva: 'R1' },        // saldo vence el 17
    { ...base, id: 'D', estado: 'Ganada', idReserva: 'R2' },        // pagada completa
    { ...base, id: 'E', estado: 'Ganada', idReserva: 'R3', fecha: '2026-12-30' }, // saldo lejano
    { ...base, id: 'F', estado: 'Perdida' }                          // cerrada
  ];
  const cobros = [{ presupuesto: 'A', monto: 30000 }, { presupuesto: 'C', monto: 30000 },
    { presupuesto: 'D', monto: 100000 }, { presupuesto: 'F', monto: 30000 }];
  const a = avisosDeCobro(cot, cobros, cfg, '2026-11-10', ['Perdida', 'No elegida']);
  ok(a.anticipoSinGanar.map((x) => x.id).join() === 'A',
     'avisa la que pagó el anticipo y nadie marcó ganada; no la que no pagó ni la perdida');
  ok(a.saldo.length === 1 && a.saldo[0].id === 'C' && a.saldo[0].dias === 7 && a.saldo[0].monto === 70000,
     'el saldo avisa una semana antes, con lo que falta; ni la pagada ni la lejana');
  ok(avisosDeCobro(cot, cobros, cfg, '2026-11-19', ['Perdida'])
       .saldo.find((x) => x.id === 'C')?.dias === -2, 'un saldo vencido sale con días negativos');
  ok(diasEntre('2026-12-30', '2027-01-02') === 3 && diasEntre('2026-11-10', '2026-11-08') === -2,
     'los días se cuentan con fechas de texto, también cruzando el año');
}

/* ---------- la UF (2026-11-10) ---------- */
{
  ok(ufDeBoostr({ status: 'success', data: { date: '2026-11-10', value: 41302.33 } })?.valor === 41302.33,
     'la respuesta real de boostr se lee');
  ok(ufDeBoostr({ status: 'error', data: '', code: 'I-01' }) === null,
     'el error de boostr —que llega con HTTP 200— no se toma por una UF');
  ok(ufDeMindicador({ serie: [{ fecha: '2026-11-10T03:00:00.000Z', valor: 41302.33 }] })?.fecha === '2026-11-10',
     'mindicador se lee con la fecha de Chile');
  ok(ufDeBoostr({ status: 'success', data: { date: '2026-11-10', value: 413.02 } }) === null,
     'una UF fuera de rango es una respuesta rota, no se usa');
  ok(aPesos(2.61, 41302.33) === 107799 && enUF(2.61) === 'UF 2,61', 'UF 2,61 son $107.799');
  const conUF = prepararLineas([{ presupuesto: 'P', concepto: 'Matrimonio', cantidad: 10, precio: 0,
    personas: 10, precioUF: 2.61 }], [nuevoProducto({ nombre: 'Matrimonio', moneda: MONEDA.uf,
    precioCotizacion: 2.61, cotizacion: true })], 10, false, 41302.33);
  ok(conUF[0].precio === 107799 && conUF[0].precioUF === 2.61,
     'una línea en UF toma su precio en pesos de la UF de la cotización');
  ok(prepararLineas([{ presupuesto: 'P', concepto: 'X', cantidad: 1, precio: 5000, personas: 0 }],
    [], 0, false, 41302.33)[0].precio === 5000, 'una línea en pesos no se toca');
}

/* ---------- comprobantes y revisión (2026-11-10) ---------- */
{
  ok(idDeDrive('https://drive.google.com/drive/folders/0AEFMvctNNn8PUk9PVA') === '0AEFMvctNNn8PUk9PVA'
     && idDeDrive('0AEFMvctNNn8PUk9PVA') === '0AEFMvctNNn8PUk9PVA',
     'la carpeta de comprobantes se entiende pegando el link o solo el ID');
  ok(idDeDrive('mi carpeta') === '' && idDeDrive('') === '', 'lo que no parece un ID queda en blanco');
  ok(leerConfigDe(aFilasConfig({ ...POR_DEFECTO, driveComprobantes: '0AEFMvctNNn8PUk9PVA' }))
       .driveComprobantes === '0AEFMvctNNn8PUk9PVA', 'la carpeta va y vuelve de la configuración');
  ok(problemaConArchivo('image/jpeg', 300000) === '' && problemaConArchivo('application/pdf', 1000) === '',
     'una foto o un PDF se aceptan');
  ok(problemaConArchivo('application/zip', 1000) !== '' && problemaConArchivo('image/png', 5 * 1024 * 1024) !== '',
     'otro tipo, o más de 4 MB (lo que Vercel no recibe), no');
  ok(problemaConArchivo('application/pdf', 11 * 1024 * 1024, MAX_CONTRATO) === ''
     && problemaConArchivo('application/pdf', 13 * 1024 * 1024, MAX_CONTRATO).includes('12 MB'),
     'el contrato firmado, directo a Drive, entra hasta 12 MB y no más');
  ok(porRevisar([{ revisadoPor: '' }, { revisadoPor: 'Felipe' }]).length === 1,
     'por revisar son los que nadie revisó');
  const enc = ENCABEZADO_COBROS;
  const vieja = enc.slice(0, 9);
  const leido = leerCobrosDe([vieja, ['COB-1', 'PRE-1', '2026-11-10', 'Anticipo', '30000']])[0];
  ok(leido.comprobante === '' && leido.revisadoPor === '',
     'un cobro de antes de los comprobantes se lee sin comprobante y sin revisar');
}

/* ---------- alternativas dentro de la cotización (2026-11-10) ---------- */
{
  const encP = ENCABEZADO_PRESUPUESTOS;
  const base = leerPresupuestosDe([encP, ['PRE-100', '2026-12-05']])[0];
  const a = { ...base, id: 'PRE-100', grupo: 'PRE-100', invitados: 40 };
  const b = { ...base, id: 'PRE-200', grupo: 'PRE-100', invitados: 50 };
  const sola = { ...base, id: 'PRE-300', grupo: '', invitados: 10 };
  const lista = [b, sola, a];
  ok(alternativasDe(b, lista).map((x) => x.id).join() === 'PRE-100,PRE-200',
     'las alternativas de un grupo, en el orden en que se crearon');
  ok(letraDe(a, lista) === 'A' && letraDe(b, lista) === 'B' && letraDe(sola, lista) === '',
     'cada alternativa tiene su letra; una cotización sola no lleva');
  ok(principalDe([a, { ...b, idReserva: 'R1' }], () => true).id === 'PRE-200',
     'la ganada representa al grupo en las listas');
  const pos = posiblesPorDia(lista, [], '2026-11-10', false);
  ok(pos.get('2026-12-05')?.presupuestos === 2 && pos.get('2026-12-05')?.personas === 60,
     'dos alternativas del mismo cliente cuentan como una cotización y su gente no se suma (50 + 10, no 100)');
}

/* ---------- el contrato (Fase 4, 2026-11-10) ---------- */
{
  const lineas = [
    { concepto: 'Menú Lo Pirque', cantidad: 40, precio: 55000, descuento: 10, ivaIncluido: true },
    { concepto: 'Arriendo', cantidad: 1, precio: 1000000, descuento: 0, ivaIncluido: false }
  ];
  const cuentas = cuentasDe(lineas as never, 5);
  const datos: DatosContrato = {
    empresa: { nombre: 'Brasas de Lo Pirque', razonSocial: 'Inversiones Brasas SpA', rut: '76.000.000-0',
               representante: 'Ana Pérez', ciRepresentante: '11.111.111-1' },
    cliente: { nombre: 'Juan Soto', empresa: '', rut: '12.345.678-9', domicilio: 'Calle 1, Pirque', telefono: '' },
    folio: '1002', tipoEvento: 'Cumpleaños', lugar: 'Brasas de Lo Pirque, Pirque',
    fecha: '2026-12-05', horario: '13:00 a 18:00', invitados: 40, total: cuentas.total,
    condiciones: condicionesDe({ anticipo: null, saldoDias: null, fecha: '2026-12-05' }, cuentas.total,
      { anticipoPct: 30, saldoDias: 3 }),
    ley20393: false, acuerdos: '',
    tranquilidad: { cambiosFecha: 2, cancelacionDias: 60, reembolsoPct: 20 }
  };
  const cl = clausulasDe(datos);
  const texto = (c: typeof cl) => c.map((x) => [x.titulo, ...x.parrafos, ...(x.puntos ?? []),
    ...(x.despues ?? [])].join(' ')).join(' ');
  ok(cl.length === 8 && cl[0].titulo === 'PRIMERO: Antecedentes' && cl[7].titulo === 'OCTAVO: Medidas de tranquilidad',
     'el contrato trae las ocho cláusulas del CRM, numeradas');
  ok(texto(cl).includes(enPesos(cuentas.total)) && cl.find((c) => c.tabla)?.titulo === 'TERCERO: Precio',
     'el precio del contrato es el total de la cotización, con sus descuentos: la tabla va en la tercera');
  ok(texto(cl).includes(enPesos(datos.condiciones.anticipo)) && texto(cl).includes(enPesos(datos.condiciones.saldo))
     && datos.condiciones.anticipo + datos.condiciones.saldo === cuentas.total,
     'anticipo y saldo del contrato salen de las mismas condiciones de la cotización y suman el total');
  ok(texto(cl).includes('al firmar el presente contrato'), 'el anticipo se paga al firmar');
  ok(texto(cl).includes('miércoles 2 de diciembre de 2026'), 'el saldo dice hasta qué día, 3 días antes del evento');
  ok(!/Asados y Corderos/.test(texto(cl)) && texto(cl).includes('Brasas de Lo Pirque no responderá'),
     'la cláusula sexta dice el prestador, no "Asados y Corderos" escrito fijo');
  const sinAnt = clausulasDe({ ...datos, condiciones: { ...datos.condiciones, pct: 0, anticipo: 0, saldo: cuentas.total } });
  ok(!texto(sinAnt).includes('al firmar') && texto(sinAnt).includes('El Precio Total, equivalente'),
     'sin anticipo, el contrato no pide pagar nada al firmar');
  const todo = clausulasDe({ ...datos, ley20393: true, acuerdos: 'Torta de regalo.\nGarzón extra.' });
  ok(todo.length === 10 && todo[8].titulo === 'NOVENO: Responsabilidad Penal Ley 20.393'
     && todo[8].parrafos[0] === LEY_20393 && todo[9].titulo === 'DÉCIMO: Acuerdos adicionales'
     && todo[9].parrafos.length === 2,
     'la Ley 20.393 y los acuerdos van solo si corresponde, y la numeración se corre sola');
  ok(clausulasDe({ ...datos, acuerdos: 'Torta.' })[8].titulo === 'NOVENO: Acuerdos adicionales',
     'sin la Ley 20.393, los acuerdos son la novena');
  // Lo que cobra otra empresa, en su cláusula (2026-11-24).
  const conTerceros = clausulasDe({ ...datos, terceros: ['Karting: Karting Pirque, RUT 76.111.222-3, por **$833.000** (IVA incluido).'] });
  ok(conTerceros[4].titulo === 'QUINTO: Servicios de otras empresas' && conTerceros[3].titulo.startsWith('CUARTO: Forma de pago')
     && !!conTerceros[4].puntos?.[0].includes('Karting Pirque') && texto(conTerceros).includes('no forman parte del Servicio ni del Precio Total')
     && !clausulasDe(datos).some((c) => c.titulo.includes('otras empresas')),
     'lo que cobra otra empresa va en su cláusula después de la forma de pago, y sin nada de otra, no hay cláusula');
  ok(comparecencia(datos, 'Pirque').includes('**Juan Soto**, RUT 12.345.678-9')
     && comparecencia(datos, 'Pirque').startsWith(`En Pirque, a ${RAYA}`),
     'una persona firma por sí misma; la fecha de firma queda para escribirla a mano');
  const conEmpresa = comparecencia({ ...datos, cliente: { ...datos.cliente, empresa: 'Eventos del Maipo SpA' } }, '');
  ok(conEmpresa.includes('**Eventos del Maipo SpA**, RUT 12.345.678-9, representada por Juan Soto')
     && conEmpresa.startsWith(`En ${RAYA}`),
     'una empresa firma por su razón social, representada por la persona de la ficha');
  ok(comparecencia({ ...datos, cliente: { ...datos.cliente, rut: '', domicilio: '' } }, 'Pirque').split(RAYA).length === 4,
     'lo que falta sale con una raya para completarlo a mano');
  ok(faltaDelCliente({ rut: '', domicilio: ' ' }).join() === 'RUT,domicilio'
     && faltaDelCliente({ rut: '1-9', domicilio: 'x' }).length === 0, 'al cliente le faltan el RUT y el domicilio');
  ok(faltaDeEmpresa({ razonSocial: 'x', rut: 'x', representante: 'x', ciRepresentante: '' }).join() === 'cédula del representante',
     'a la empresa le falta la cédula del representante');
  ok(horarioDe({ horario: '' }, { horaApertura: '13:00', horaCierre: '18:00' }) === '13:00 a 18:00'
     && horarioDe({ horario: '20:00 a 02:00' }, { horaApertura: '13:00', horaCierre: '18:00' }) === '20:00 a 02:00',
     'el horario es el de la cotización, o el de Configuración');
  ok(texto(cl).includes('la celebración de un cumpleaños')
     && texto(clausulasDe({ ...datos, tipoEvento: 'Empresa' })).includes('la celebración de un evento de empresa'),
     'el tipo de evento se lee como frase: "un evento de empresa", no "de empresa"');
  ok(texto(cl).includes('cambiar dos veces la fecha')
     && texto(cl).includes('hasta con 60 días de anticipación y con un reembolso del 20% de lo pagado'),
     'las medidas de tranquilidad dicen lo de Configuración (por defecto, las del CRM)');
  const otra = clausulasDe({ ...datos, tranquilidad: { cambiosFecha: 1, cancelacionDias: 30, reembolsoPct: 0 } });
  ok(texto(otra).includes('cambiar una vez la fecha') && texto(otra).includes('30 días de anticipación, sin reembolso'),
     'otros plazos cambian el texto; sin reembolso lo dice');
  const sinNada = clausulasDe({ ...datos, ley20393: true, tranquilidad: { cambiosFecha: 0, cancelacionDias: 0, reembolsoPct: 20 } });
  ok(!texto(sinNada).includes('tranquilidad') && sinNada[7].titulo === 'OCTAVO: Responsabilidad Penal Ley 20.393',
     'sin cambios de fecha ni cancelación no hay cláusula, y la numeración se corre');
  ok(texto(clausulasDe({ ...datos, tranquilidad: { cambiosFecha: 0, cancelacionDias: 60, reembolsoPct: 20 } })).includes('cancelar')
     && !texto(clausulasDe({ ...datos, tranquilidad: { cambiosFecha: 0, cancelacionDias: 60, reembolsoPct: 20 } })).includes('cambiar'),
     'un 0 en los cambios de fecha saca solo esa frase');
  const cfgLeida = leerConfigDe(aFilasConfig({ ...POR_DEFECTO, cambiosFecha: 3, cancelacionDias: 45, reembolsoPct: 50 }));
  ok(cfgLeida.cambiosFecha === 3 && cfgLeida.cancelacionDias === 45 && cfgLeida.reembolsoPct === 50
     && leerConfigDe([['Clave', 'Valor']]).cancelacionDias === 60,
     'los plazos del contrato van y vuelven de Config; sin la fila rigen los del CRM');
  ok(fechaLarga('') === RAYA && clausulasDe({ ...datos, fecha: '' })[0].puntos?.[1] === `Fecha: ${RAYA}`,
     'sin día, la fecha del contrato queda con raya');

  const encP = ENCABEZADO_PRESUPUESTOS;
  const base = leerPresupuestosDe([encP, ['PRE-9', '2026-12-05']])[0];
  ok(base.ley20393 === false && base.contrato === '' && base.horario === '',
     'una cotización de antes del contrato se lee sin contrato');
  const vuelta = leerPresupuestosDe([encP, filaPresupuesto(encP, { ...base, ley20393: true, acuerdos: 'Torta',
    horario: '20:00 a 02:00', contrato: 'abc', contratoSubidoPor: 'Ana', contratoSubido: '2026-11-10 12:00' })])[0];
  ok(vuelta.ley20393 && vuelta.acuerdos === 'Torta' && vuelta.horario === '20:00 a 02:00'
     && vuelta.contrato === 'abc' && vuelta.contratoSubidoPor === 'Ana',
     'lo del contrato va y vuelve de la planilla');
}

/* ---------- una cotización ganada llega entera a Reservas y ocupa el día (2026-11-11) ---------- */
{
  // El camino completo de "Marcar ganada", sin la planilla: la cotización se
  // vuelve fila de Reservas, la fila se vuelve a leer, y el día —abierto con
  // la regla de una reserva a mano— la cuenta.
  const catalogo = [nuevoProducto({ nombre: 'Lo Pirque', precioEnLinea: 25000, precioEnLocal: 25000 })];
  const encP = ENCABEZADO_PRESUPUESTOS;
  const base = leerPresupuestosDe([encP, ['PRE-77', '2026-11-11']])[0];
  const p = { ...base, cliente: 'Dei Mudder', email: 'dei@correo.cl', telefono: '+56 9 1234 5678',
    invitados: 40, descuento: 0 };
  const lineas = [{ presupuesto: 'PRE-77', concepto: 'Lo Pirque', cantidad: 40, precio: 25000,
    personas: 40, descuento: 0, ivaIncluido: true, sigue: false, precioUF: 0, fila: 2 }];
  const r = reservaDesdePresupuesto(p, lineas as never, catalogo, 'Verónica');
  const enc = Object.values(COL_RESERVAS) as string[];
  const fila = filaReserva(enc, { ...r, id: 'MANUAL-1', creada: '2026-11-11' }).map(String);
  const leida = leerReservasDe([enc, fila])[0];
  ok(leida.fecha === '2026-11-11' && leida.nombre === 'Dei Mudder' && leida.email === 'dei@correo.cl'
     && leida.telefono === '+56 9 1234 5678' && leida.personas === 40 && leida.monto === 1000000
     && /40 × Lo Pirque/.test(leida.menu) && leida.anotadaPor === 'Verónica'
     && leida.notaPago.includes('cotización'),
     'una cotización ganada llega a Reservas con fecha, cliente, contacto, menús, personas, monto y quién la ganó');
  const dia = diaParaReservaManual(undefined, '2026-11-11', POR_DEFECTO);
  ok(!!dia && dia.capacidad === POR_DEFECTO.cupoNormal && esPrivada(dia.estado),
     'el día de una ganada que no estaba en el calendario se abre privado, con el cupo de siempre');
  const occ = ocupacionDe([leida], { ...dia!, fila: 2 });
  ok(occ.tomadas === 40 && occ.quedan === POR_DEFECTO.cupoNormal - 40,
     'y ese día cuenta a la gente de la cotización: ocupa cupo');
}

console.log('\nCancelar una cotización ganada');
{
  const CFG = { cambiosFecha: 2, cancelacionDias: 60, reembolsoPct: 20 };
  // Las condiciones: en blanco rige Configuración, y un 0 escrito es 0.
  const enBlanco = { cambiosFecha: null, cancelacionDias: null, reembolso: null };
  ok(JSON.stringify(tranquilidadDeCotizacion(enBlanco, CFG)) === JSON.stringify({ ...CFG, avisoCambio: 0 }),
     'una cotización sin condiciones propias usa las de Configuración (sin plazo de aviso para cambiar la fecha)');
  const negociada = tranquilidadDeCotizacion({ cambiosFecha: 0, cancelacionDias: 30, reembolso: 50 }, CFG);
  ok(negociada.cambiosFecha === 0 && negociada.cancelacionDias === 30 && negociada.reembolsoPct === 50,
     'y las negociadas mandan, también un 0 (sin cambios de fecha)');

  // El contrato imprime las de la cotización, y dice "de lo pagado".
  const parrafos = tranquilidadDe(negociada).join(' ');
  ok(/hasta con 30 días/.test(parrafos) && /50% de lo pagado/.test(parrafos) && !/cambiar/.test(parrafos),
     'el contrato imprime las condiciones de la cotización, con el % sobre lo pagado');
  ok(/30 días antes con devolución del 50% de lo pagado/.test(frasesCancelacion(negociada)),
     'y la ventana de cotizar dice lo mismo en una frase');

  // Lo que se devuelve: el % sobre lo pagado, solo en plazo.
  const cobros = [
    { monto: 300000, concepto: 'Anticipo' }, { monto: 200000, concepto: 'Saldo' }
  ];
  const enPlazo = devolucionSugerida(cobros, '2027-03-20', '2026-11-11', CFG);
  ok(enPlazo.enPlazo && enPlazo.pagado === 500000 && enPlazo.devolver === 100000,
     'cancelando con más de 60 días se devuelve el 20% de lo pagado');
  const justo = devolucionSugerida(cobros, '2027-01-10', '2026-11-11', CFG);
  ok(justo.dias === 60 && justo.enPlazo, 'el día 60 justo todavía está en plazo ("hasta con 60 días")');
  const tarde = devolucionSugerida(cobros, '2026-12-01', '2026-11-11', CFG);
  ok(!tarde.enPlazo && tarde.devolver === 0 && tarde.dias === 20,
     'fuera de plazo el contrato no obliga a devolver nada');
  ok(devolucionSugerida(cobros, '2027-03-20', '2026-11-11', { ...CFG, cancelacionDias: 0 }).devolver === 0,
     'sin días de cancelación el contrato no promete cancelar: no hay devolución');
  const conDevuelto = devolucionSugerida([...cobros, { monto: -50000, concepto: CONCEPTO_DEVOLUCION }],
    '2027-03-20', '2026-11-11', CFG);
  ok(conDevuelto.pagado === 500000, 'lo pagado no descuenta las devoluciones: el % es sobre lo que entró');

  // Lo que falta devolver.
  const f1 = faltaDevolver(100000, cobros);
  ok(f1.devuelto === 0 && f1.falta === 100000, 'sin devoluciones anotadas falta todo lo acordado');
  const f2 = faltaDevolver(100000, [...cobros, { monto: -60000, concepto: CONCEPTO_DEVOLUCION }]);
  ok(f2.devuelto === 60000 && f2.falta === 40000, 'una devolución parcial deja lo que falta');
  ok(faltaDevolver(100000, [{ monto: -120000, concepto: CONCEPTO_DEVOLUCION }]).falta === 0,
     'devolver de más no deja un "falta" negativo');
  ok(CONCEPTO_DEVOLUCION === CONCEPTO_COBRO.devolucion,
     'el concepto de la devolución es el mismo en los cobros y en la cancelación');

  // La cotización: columnas nuevas, ida y vuelta, y el estado.
  const enc = [...ENCABEZADO_PRESUPUESTOS];
  const fila = new Array(enc.length).fill('');
  const poner = (col: string, v: string) => { fila[enc.indexOf(col)] = v; };
  poner('ID', 'PRE-9'); poner('Fecha', '2027-01-16'); poner('Estado', 'Cancelada');
  poner('ID Reserva', 'MANUAL-9'); poner('Cancelación días', '0'); poner('Reembolso %', '');
  poner('Devolución acordada', '100000'); poner('Cancelada por', 'Verónica');
  const leida = leerPresupuestosDe([enc, fila])[0];
  ok(leida.cancelacionDias === 0 && leida.reembolso === null && leida.cambiosFecha === null
     && leida.devolucion === 100000 && leida.canceladaPor === 'Verónica',
     'las condiciones de cancelación se leen con 0 distinto de en blanco, y la devolución acordada');
  const vuelta = leerPresupuestosDe([enc, filaPresupuesto(enc, leida)])[0];
  ok(vuelta.cancelacionDias === 0 && vuelta.reembolso === null && vuelta.devolucion === 100000,
     'y se escriben igual: ida y vuelta sin perder el 0');
  ok(estadoVisible(leida, '2026-11-11') === ESTADO_PRESUPUESTO.cancelada,
     'una cancelada se ve Cancelada aunque conserve su ID Reserva');
  ok(!cuentaComoPosible(leida, '2026-11-11'), 'y no cuenta como gente posible');

  // Los avisos de cobro no le cobran el saldo a una cancelada.
  const av = avisosDeCobro([{ id: 'PRE-9', fecha: '2026-11-13', estado: ESTADO_PRESUPUESTO.cancelada,
    idReserva: 'MANUAL-9', anticipo: null, saldoDias: null, total: 1000000 }],
    [{ presupuesto: 'PRE-9', monto: 300000 }], { anticipoPct: 30, saldoDias: 3 }, '2026-11-11', []);
  ok(av.saldo.length === 0, 'a una cancelada no se le avisa el saldo por cobrar');
}

console.log('\nCancelar devuelve el día a como estaba');
{
  const dia = (estado: string) => ({ fecha: '2026-11-11', capacidad: 120, apertura: '13:00', estado, notas: 'ojo', fila: 7 });
  ok(queLeHizo(undefined) === 'creado', 'ganar en un día que no estaba lo crea');
  ok(queLeHizo(dia('Cerrada')) === 'reabierto', 'ganar en un día cerrado lo reabre');
  ok(queLeHizo(dia('Abierta')) === '' && queLeHizo(dia('Privada')) === '',
     'un día que ya estaba abierto no lo abrió la cotización');
  const b = deshacerDia(dia('Privada'), 'creado', 0);
  ok(!!b && 'borrar' in b, 'cancelada la única reserva, un día creado por ella se borra');
  ok(deshacerDia(dia('Privada'), 'creado', 1) === null,
     'con otra reserva que ocupa lugar, el día se queda como está');
  const c = deshacerDia(dia('Privada'), 'reabierto', 0);
  ok(!!c && 'dia' in c && c.dia.estado === 'Cerrada' && c.dia.capacidad === 120 && c.dia.notas === 'ojo',
     'un día reabierto vuelve a cerrado, con su cupo y sus notas');
  ok(deshacerDia(dia('Abierta'), '', 0) === null, 'un día que no abrió la cotización no se toca');
  ok(deshacerDia(undefined, 'creado', 0) === null, 'si el día ya no está, no hay nada que deshacer');
}

console.log('\nLos roles se explican desde la tabla de permisos');
{
  for (const r of ROLES_DE_CUENTA) {
    const { puede: si, noPuede: no } = resumenRol(r);
    ok(si.length + no.length === Object.keys(PERMISOS).length,
       `${r}: cada permiso aparece una vez, en "puede" o en "no puede"`);
    ok(!!NOMBRE_ROL[r] && !!RESUMEN_ROL[r], `${r}: tiene nombre y línea corta`);
  }
  ok(resumenRol(ROL.admin).noPuede.length === 0, 'el administrador puede todo');
  ok(resumenRol(ROL.pagos).noPuede.length === 2, 'pagos no puede dos cosas: cuentas y mantención');
  ok(resumenRol(ROL.vendedor).puede.some((f) => f.includes('solo las suyas')),
     'al vendedor se le dice que toca solo lo suyo');
}

console.log('\nEl seguimiento de lo mandado');
{
  const HOY = '2026-11-11';
  const cfg = { seguimientoDias: 5, avisoEvento: 14 };
  const pre = (x: Partial<Presupuesto>): Presupuesto => ({
    ...leerPresupuestosDe([ENCABEZADO_PRESUPUESTOS, ['PRE-1', '2026-12-20']])[0],
    estado: ESTADO_PRESUPUESTO.enviado, enviada: '2026-11-01', ...x });
  ok(seguimientoDe(pre({ estado: ESTADO_PRESUPUESTO.borrador }), HOY, cfg) === null,
     'un borrador no pregunta: todavía no se mandó');
  const sr = seguimientoDe(pre({}), HOY, cfg);
  ok(sr?.motivo === 'sinRespuesta' && sr.dias === 10, 'mandada hace 10 días sin moverse: pregunta');
  ok(seguimientoDe(pre({ enviada: '2026-11-09' }), HOY, cfg) === null, 'mandada hace 2 días: todavía no');
  ok(seguimientoDe(pre({ ultimoSeguimiento: '2026-11-09' }), HOY, cfg) === null,
     '"sigue esperando" hace 2 días la posterga');
  ok(seguimientoDe(pre({ seguimientoDias: 15 }), HOY, cfg) === null,
     'el plazo de la cotización le gana al de Configuración');
  ok(seguimientoDe(pre({ seguimientoDias: 0 }), HOY, cfg) === null, 'en 0 no pregunta');
  const ce = seguimientoDe(pre({ fecha: '2026-11-21', enviada: '2026-11-10' }), HOY, cfg);
  ok(ce?.motivo === 'eventoCerca' && ce.dias === 10, 'el evento a 10 días pregunta aunque se mandó ayer');
  ok(seguimientoDe(pre({ fecha: '2026-11-21', avisoEvento: 7, enviada: '2026-11-10' }), HOY, cfg) === null,
     'con 7 días antes del evento, a 10 todavía no');
  ok(seguimientoDe(pre({ idReserva: 'R1' }), HOY, cfg) === null, 'una ganada no pregunta');
  ok(!estaVencido(pre({ estado: ESTADO_PRESUPUESTO.borrador, validoHasta: '2026-11-01' }), HOY),
     'un borrador no vence: la vigencia corre desde que se manda');
  ok(estaVencido(pre({ validoHasta: '2026-11-01' }), HOY), 'una mandada sí vence');
  const cs = seguimientoDe(pre({ idReserva: 'R1', contratoEnviado: '2026-11-03' }), HOY, cfg);
  ok(cs?.motivo === 'contratoSinFirmar' && cs.dias === 8,
     'una ganada con el contrato mandado hace 8 días y sin firmar pregunta si volvió firmado');
  ok(seguimientoDe(pre({ idReserva: 'R1', contratoEnviado: '2026-11-03', contrato: 'drive-id' }), HOY, cfg) === null,
     'con el firmado subido ya no pregunta');
  ok(seguimientoDe(pre({ idReserva: 'R1', contratoEnviado: '2026-11-03', ultimoSeguimiento: '2026-11-09' }), HOY, cfg) === null,
     '"sigue esperando" también posterga lo del contrato');
  ok(seguimientoDe(pre({ idReserva: 'R1', contratoEnviado: '2026-11-09' }), HOY, cfg) === null,
     'mandado hace 2 días: todavía no');
}

console.log('\nEl cupo al ganar una cotización');
{
  const cfg = { cupoNormal: 120, horaApertura: '13:00' };
  const abierto = { estado: 'Abierta', capacidad: 150 };
  ok(cupoParaGanar(abierto, '2026-11-21', cfg, 100, 40).cabe, '150 de cupo, 100 tomadas: caben 40');
  const lleno = cupoParaGanar(abierto, '2026-11-21', cfg, 130, 40);
  ok(!lleno.cabe && lleno.libres === 20, 'con 130 tomadas quedan 20 y 40 no caben');
  ok(cupoParaGanar(undefined, '2026-11-21', cfg, 0, 100).cabe
     && !cupoParaGanar(undefined, '2026-11-21', cfg, 0, 150).cabe,
     'un día que no existe se abre con el cupo de siempre: 100 caben, 150 no');
  ok(cupoParaGanar({ estado: 'Cerrada', capacidad: 0 }, '2026-11-21', cfg, 0, 100).capacidad === 120,
     'un día cerrado sin cupo se reabre con el de siempre');
  const excl = cupoParaGanar({ estado: 'Privada exclusiva', capacidad: 300 }, '2026-11-21', cfg, 50, 10);
  ok(!excl.cabe && excl.exclusivo, 'un día exclusivo con alguien adentro no recibe otro evento');
}

console.log('\nEl rol de anfitrión');
ok((Object.keys(PERMISOS) as Accion[]).filter((x) => puede(ROL.anfitrion, x)).join() === 'ver,asistencia,descontar',
   'la anfitriona ve el calendario (2026-11-29), marca la asistencia y pone el descuento de la reserva (2026-12-05); las tareas no (2026-11-26)');
ok(puede(ROL.vendedor, 'reservas') && !puede(ROL.vendedor, 'anotar') && puede(ROL.vendedor, 'presupuestos')
   && puede(ROL.encargado, 'anotar'),
   'el vendedor edita sus reservas pero no anota una directo: va por Cotizaciones (2026-11-12)');
ok(puede(ROL.anfitrion, 'ver') && !puede(ROL.anfitrion, 'reservas') && !puede(ROL.anfitrion, 'anotar'),
   've el calendario, pero no edita reservas ni tiene anotar: anota en cualquier día por una regla del servidor');
ok(!puede(ROL.vendedor, 'asistencia'), 'el vendedor no marca asistencia: marcar no es vender');
ok(esRolDeCuenta('anfitrion') && esRolDeCuenta('Anfitrión'), 'es un rol de cuenta, con o sin tilde');

console.log('\nLa entrada se marca desde la hora de apertura');
ok(!yaAbrio('2026-11-14', '13:00', '2026-11-13 20:00'), 'el día anterior, no');
ok(!yaAbrio('2026-11-14', '13:00', '2026-11-14 12:59'), 'el mismo día antes de abrir, no');
ok(yaAbrio('2026-11-14', '13:00', '2026-11-14 13:00'), 'desde la hora de apertura, sí');
ok(yaAbrio('2026-11-14', '9:30', '2026-11-14 10:00'), 'una hora de un dígito se entiende');
ok(yaAbrio('2026-11-14', '13:00', '2026-11-15 09:00'), 'un día pasado ya abrió');
ok(yaAbrio('2026-11-14', '', '2026-11-14 08:00'), 'sin hora de apertura, vale todo el día');

console.log('\nCuándo se puede marcar ganada');
ok(puedeGanar(true, false), 'con el anticipo pagado se gana');
ok(puedeGanar(false, true), 'con el contrato firmado se gana aunque falte el anticipo');
ok(!puedeGanar(false, false), 'sin anticipo pagado ni contrato firmado, no');

console.log('\nCómo se ingresa en Fudo');
{
  const carta = [
    nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 }),
    nuevoProducto({ nombre: 'Niños', precioEnLinea: 19000, precioEnLocal: 24000 })
  ];
  const base = { id: '7345', menu: '3 × Tradiciones + 1 × Niños', monto: 151000, abonado: null };
  const directo = comoIngresar({ ...base, tipoPago: 'Pago directo', estadoPago: 'paid' }, carta);
  ok(directo?.tono === 'verde' && directo.lineas[0] === '3 × Tradiciones · pago directo',
     'pago directo pagado: se ingresa como pago directo, menú por menú');
  // Cuánto pagó, en el título (2026-12-08, lo pidió el cliente).
  ok(directo?.titulo === 'Ya pagó $151.000 en Shopify · ingrésalo como pago directo',
     'y el título dice cuánto pagó en Shopify');
  ok(comoIngresar({ ...base, id: 'MANUAL-7', tipoPago: '', estadoPago: 'paid' }, carta)?.titulo === 'Ya pagó $151.000 · ingrésalo como pago directo',
     'una anotada a mano pagada dice cuánto, sin «en Shopify»');
  ok(comoIngresar({ ...base, monto: null, tipoPago: 'Pago directo', estadoPago: 'paid' }, carta)?.titulo === 'Ya pagó · ingrésalo como pago directo',
     'sin monto, el título de siempre');
  const solo = comoIngresar({ ...base, tipoPago: 'Solo reserva', estadoPago: 'pending' }, carta);
  ok(solo?.tono === 'ambar' && solo.titulo.startsWith('Solo reserva')
     && solo.lineas[0] === '3 × Tradiciones a $49.000 · sin descuento',
     'solo reserva: Tradiciones a $49.000, no a $44.000');
  ok(solo?.lineas.includes('Total a cobrar: $171.000') ?? false,
     'y el total sale de la carta sin descuento, no del monto de Shopify');
  const raro = comoIngresar({ ...base, tipoPago: 'Pago directo', estadoPago: 'pending' }, carta);
  ok(raro?.tono === 'rojo', 'compró pago directo y no aparece pagado: se avisa, no se adivina');
  const manual = comoIngresar({ ...base, id: 'MANUAL-1', tipoPago: '', estadoPago: 'paid' }, carta);
  ok(manual?.tono === 'verde', 'una reserva a mano pagada también va como pago directo');
  const abonada = comoIngresar({ ...base, id: 'MANUAL-2', tipoPago: '', estadoPago: 'partially_paid', abonado: 71000 }, carta);
  ok(abonada?.tono === 'abonada' && abonada.lineas.includes('Falta por cobrar: $100.000'),
     'abonada: dice cuánto abonó y cobra el resto de la carta');
  const cot = comoIngresar({ ...base, id: 'MANUAL-3', tipoPago: '', estadoPago: 'pending', monto: 2000000 }, carta, true);
  ok(!!cot?.lineas.includes('Total a cobrar: $2.000.000') && !!cot && !cot.lineas.some((l) => l.includes('49.000')),
     'de una cotización: el precio acordado, no el de la carta');
  ok(comoIngresar({ ...base, menu: '2 × Menú Tradiciones', tipoPago: 'Solo reserva', estadoPago: 'pending' }, carta)
       ?.lineas[0] === '2 × Menú Tradiciones a $49.000 · sin descuento',
     'una fila vieja con "Menú Tradiciones" encuentra igual su precio');
  ok(comoIngresar({ ...base, tipoPago: 'Solo reserva', estadoPago: 'cancelled' }, carta) === null,
     'una cancelada no se ingresa');
}

console.log('\nVista gerencia');
{
  ok(puedeVer(ROL.vendedor, 'informe', true) && !puede(ROL.vendedor, 'informe'),
     'un vendedor con vista gerencia VE el informe, pero su rol no lo cambia');
  ok(puedeVer(ROL.encargado, 'configurar', true) && !puede(ROL.encargado, 'configurar'),
     'el encargado con vista gerencia ve la configuración; guardarla sigue pidiendo el rol');
  ok(!puedeVer(ROL.vendedor, 'informe', false), 'sin la vista gerencia, el vendedor no ve el informe');
  // Con el vendedor, que no tiene ninguno de los cuatro: el encargado manda
  // links desde el 2026-11-23, por su rol y no por la vista.
  ok(NO_SE_LEE_CON_GERENCIA.every((a) => !puedeVer(ROL.vendedor, a, true)),
     'ni con vista gerencia se ven las cuentas, la mantención ni los links personales');
  ok(!puedeVer(ROL.ninguno, 'ver', true), 'sin sesión, la gerencia no abre nada');
  const conG = await firmarSesion({ usuario: 'Felipe', rol: ROL.pagos, gerencia: true }, SECRETO_SESION, AHORA);
  ok((await leerSesion(conG, SECRETO_SESION, AHORA))?.gerencia === true,
     'la vista gerencia viaja firmada en la sesión');
  const sinG = await firmarSesion({ usuario: 'Ana', rol: ROL.encargado }, SECRETO_SESION, AHORA);
  ok((await leerSesion(sinG, SECRETO_SESION, AHORA))?.gerencia === false, 'y sin ella, es falso');
  const cuentasG = leerUsuariosDe([['Nombre','Usuario','Rol','Activo','Clave (huella)','Vista gerencia'],
    ['Felipe', 'felipe', 'pagos', 'Sí', 'x', 'Sí'], ['Ana', 'ana', 'encargado', 'Sí', 'x']]);
  ok(cuentasG[0].gerencia && !cuentasG[1].gerencia,
     'la columna Vista gerencia se lee; en blanco, o en una planilla vieja, es no');
  ok(aFilasUsuarios(cuentasG)[0][5] === 'Vista gerencia' && aFilasUsuarios(cuentasG)[1][5] === 'Sí',
     'y se escribe al final, sin mover las columnas de antes');
  // **Los avisos cerrados para siempre** (2026-11-13): van en la cuenta.
  const conAvisos = leerUsuariosDe([['Nombre','Usuario','Rol','Activo','Clave (huella)','Vista gerencia','Avisos leídos'],
    ['Vero', 'vero', 'vendedor', 'Sí', 'x', '', 'cotizaciones-cupo, inventado'], ['Ana', 'ana', 'encargado', 'Sí', 'x']]);
  ok(conAvisos[0].avisosLeidos.join() === 'cotizaciones-cupo' && conAvisos[1].avisosLeidos.length === 0,
     'los avisos leídos se leen de la cuenta; una clave que no existe no entra, y una planilla vieja no tiene ninguno');
  const filasAvisos = aFilasUsuarios(conAvisos);
  ok(filasAvisos[0][6] === 'Avisos leídos' && filasAvisos[1][6] === 'cotizaciones-cupo'
     && leerUsuariosDe(filasAvisos)[0].avisosLeidos.join() === 'cotizaciones-cupo',
     'y se escriben en la columna siguiente, de ida y vuelta');
  // **La cuenta se busca por el nombre**, que es lo que guarda la sesión: el
  // primer corte la buscaba por usuario y en producción no la encontraba.
  const porNombre = leerUsuariosDe([['Nombre','Usuario','Rol','Activo','Clave (huella)'],
    ['Verónica Soto', 'vsoto', 'vendedor', 'Sí', 'x'], ['Ana', 'ana', 'encargado', 'Sí', 'x']]);
  ok(cuentaDeSesion(porNombre, 'veronica soto')?.usuario === 'vsoto' && cuentaDeSesion(porNombre, 'ana')?.usuario === 'ana'
     && !cuentaDeSesion(porNombre, '') && !cuentaDeSesion(porNombre, 'nadie'),
     'la cuenta de la sesión se encuentra por su nombre (o su usuario), sin tildes ni mayúsculas');
  // **Los avisos viajan en la sesión**, así ninguna pantalla lee la planilla.
  const conAv = await firmarSesion({ usuario: 'Vero', rol: ROL.vendedor, avisos: ['turnos-intro', 'inventado'] }, SECRETO_SESION, AHORA);
  ok((await leerSesion(conAv, SECRETO_SESION, AHORA))?.avisos?.join() === 'turnos-intro',
     'los avisos cerrados viajan firmados en la sesión, y una clave desconocida no entra');
  const resellada = await resellarConAvisos(conAv, SECRETO_SESION, ['turnos-intro', 'equipo-intro'], AHORA);
  const tras = await leerSesion(resellada?.token, SECRETO_SESION, AHORA);
  const antes = await leerSesion(conAv, SECRETO_SESION, AHORA);
  ok(tras?.avisos?.join() === 'turnos-intro,equipo-intro' && tras?.rol === antes?.rol && tras?.expira === antes?.expira
     && tras?.usuario === 'Vero',
     'cerrar un aviso vuelve a sellar la sesión con la lista nueva, sin cambiar el rol ni el vencimiento');
  const comoAdmin = await firmarSesion({ usuario: 'Felipe', rol: ROL.admin, como: 'vendedor' }, SECRETO_SESION, AHORA);
  const comoTras = await leerSesion((await resellarConAvisos(comoAdmin, SECRETO_SESION, ['bitacora-intro'], AHORA))?.token,
    SECRETO_SESION, AHORA);
  ok(comoTras?.rol === 'vendedor' && comoTras?.rolReal === 'admin' && comoTras?.avisos?.join() === 'bitacora-intro',
     'y mirando con Ver como, sigue siendo Ver como');
  ok(await resellarConAvisos('basura.firma', SECRETO_SESION, ['bitacora-intro'], AHORA) === null,
     'una sesión que no es válida no se vuelve a sellar');
}

{
  console.log('\nEl RUT y el horario del contrato');
  ok(rutValido('12.345.678-5') && rutValido('12345678-5') && avisoRut('12345678-5') === '',
     'un RUT con su dígito verificador bien es válido, con o sin puntos');
  ok(!rutValido('12.345.678-9') && /dígito verificador/.test(avisoRut('12.345.678-9')),
     'un dígito verificador que no calza se avisa');
  ok(rutValido('11.111.111-1') && avisoRut('') === '' && /No parece/.test(avisoRut('hola')),
     'vacío no avisa, y lo que no tiene forma de RUT dice cómo se escribe');
  ok(normalizarHorario('13.00-18.00') === '13:00 a 18:00'
     && normalizarHorario('13 hasta 18') === '13:00 a 18:00'
     && normalizarHorario('9:30 a 23:00') === '09:30 a 23:00',
     'el horario escrito a mano queda en el formato de siempre');
  ok(normalizarHorario('todo el día') === 'todo el día' && partirHorario('') === null,
     'lo que no se entiende se deja tal cual, sin inventar horas');
  ok(moverHora('23:30', 30) === '00:00' && moverHora('00:00', -30) === '23:30' && moverHora('13:00', 30) === '13:30',
     'las horas se corren de a media hora y dan la vuelta a medianoche');
}

console.log('\nEl equipo de ventas: la ficha y la comisión del vendedor');
{
  const { fichaVacia, comisionDe, pagadaEl, ventasDe, resumenDelPeriodo, finesDeMesEntre, porcentaje,
          leerVendedoresDe, filaVendedor, ENCABEZADO_VENDEDORES, porCobrar } = await import('./vendedores.ts');
  ok(porcentaje('2,5') === 2.5 && porcentaje('3%') === 3 && porcentaje('150') === 100 && porcentaje('x') === 0,
     'el % acepta coma decimal y se queda entre 0 y 100');
  ok(fichaVacia('x').base === 'neto' && leerVendedoresDe([ENCABEZADO_VENDEDORES, ['x']])[0].base === 'neto',
     'la comisión va sobre el neto por defecto, también en una ficha con la celda en blanco (2026-11-12)');
  // Estas pruebas miran el %, no el mínimo: la etapa 1 parte en la primera persona.
  const ficha = { ...fichaVacia('carla', 'Carla'), etapa1Desde: 1, comisionPct: 5, montoEvento: 10000, sueldoFijo: 400000, base: 'total' as const };
  const sinBono = { total: 0, neto: 0, productos: [] as string[] };
  ok(comisionDe(ficha, { total: 1190000, neto: 1000000, personas: 10, premium: sinBono }).monto === 69500
     && comisionDe({ ...ficha, base: 'neto' }, { total: 1190000, neto: 1000000, personas: 10, premium: sinBono }).monto === 60000,
     'la comisión es el % sobre el total con IVA (o el neto, si así se eligió) más el monto por evento');

  // Modelo A (2026-11-12): tres etapas por personas, con los cortes de los socios, y bono en los menús de arriba.
  const { baseDeVenta, etapaDe, comisionCongelada, marcaComision } = await import('./vendedores.ts');
  const a = { ...fichaVacia('diego'), etapa1Desde: 1, comisionPct: 2, etapa2Pct: 3, etapa3Pct: 4, bonoPuntos: 2, base: 'total' as const };
  ok(a.etapa2Desde === 55 && a.etapa3Desde === 77, 'las etapas parten con los cortes de los socios: 55 y 77 personas');
  ok(etapaDe(a, 20).pct === 2 && etapaDe(a, 55).pct === 3 && etapaDe(a, 77).pct === 4
     && etapaDe({ ...a, etapa3Pct: 0 }, 90).pct === 3,
     'la etapa sale de la gente; una etapa sin % no rige');
  const menusA = [{ nombre: 'Tradiciones', bonoVendedor: false }, { nombre: 'Lo Pirque', bonoVendedor: false },
                  { nombre: 'A Brasas abiertas', bonoVendedor: true }, { nombre: 'Sommelier', bonoVendedor: true }];
  const lin = (p: string, concepto: string, n: number, precio: number) =>
    ({ presupuesto: p, concepto, cantidad: n, precio, personas: n, descuento: 0, ivaIncluido: true });
  const evA = [lin('t', 'Tradiciones', 20, 49000), lin('s', 'Sommelier', 60, 95000), lin('b', 'A Brasas abiertas', 90, 75000)] as never;
  const com = (id: string) => comisionDe(a, baseDeVenta({ id, descuento: 0, invitados: 0 }, evA, menusA));
  ok(com('t').monto === 19600 && com('s').monto === 285000 && com('b').monto === 405000,
     'los ejemplos de la propuesta: 20 Tradiciones $19.600, 60 Sommelier $285.000, 90 A Brasas $405.000');
  ok(comisionDe({ ...a, base: 'neto' }, baseDeVenta({ id: 's', descuento: 0, invitados: 0 }, evA, menusA)).monto
       === Math.round(Math.round(5700000 / 1.19) * 0.03) + Math.round(Math.round(5700000 / 1.19) * 0.02),
     'sobre el neto, el mismo Sommelier deja el 3% + 2% del neto');
  ok(com('s').detalle.includes('etapa 2') && com('s').detalle.includes('bono Sommelier'),
     'y cada una dice cómo se calculó');
  const conDesc = comisionDe(a, baseDeVenta({ id: 's', descuento: 10, invitados: 0 }, evA, menusA)).monto;
  ok(conDesc < 285000, 'un descuento le baja la comisión: lo cuida de regalar precio');
  const marca = marcaComision(com('s'));
  ok(comisionCongelada(marca)?.monto === 285000 && comisionCongelada('') === null,
     'la comisión congelada se guarda y se lee igual');
  const c = (fecha: string, monto: number) => ({ fecha, monto, cuando: fecha });
  ok(pagadaEl(100, [c('2026-11-01', 30), c('2026-11-20', 70)]) === '2026-11-20'
     && pagadaEl(100, [c('2026-11-01', 30)]) === ''
     && pagadaEl(100, [c('2026-11-01', 100), c('2026-11-05', -20)]) === '',
     'la venta cuenta el día en que el cliente terminó de pagar; una devolución la deja pendiente de nuevo');
  ok(finesDeMesEntre('2026-11-10', '2026-11-16').length === 0
     && finesDeMesEntre('2026-11-01', '2026-11-30').join() === '2026-11-30'
     && finesDeMesEntre('2026-01-15', '2026-03-31').join() === '2026-01-31,2026-02-28,2026-03-31',
     'el sueldo fijo cuenta el último día de cada mes: una semana no lo parte');
  const pres = [
    { id: 'A', fecha: '2026-12-05', cliente: 'Andes', estado: 'Ganada', idReserva: 'R1', creadoPor: 'Carla', descuento: 0, grupo: '' },
    { id: 'B', fecha: '2026-12-12', cliente: 'Maipo', estado: 'Ganada', idReserva: 'R2', creadoPor: 'carla', descuento: 0, grupo: '' },
    { id: 'C', fecha: '2026-12-19', cliente: 'Otra', estado: 'Ganada', idReserva: 'R3', creadoPor: 'felipe', descuento: 0, grupo: '' },
    { id: 'D', fecha: '2026-12-26', cliente: 'Cayó', estado: 'Cancelada', idReserva: 'R4', creadoPor: 'carla', descuento: 0, grupo: '' },
    { id: 'E', fecha: '2027-01-09', cliente: 'Enviada', estado: 'Enviada', idReserva: '', creadoPor: 'carla', descuento: 0, grupo: '' }
  ] as never;
  const li = (p: string, precio: number) => ({ presupuesto: p, concepto: 'X', cantidad: 1, precio, personas: 1, descuento: 0, ivaIncluido: true });
  const lineas = [li('A', 1190000), li('B', 595000), li('C', 100000), li('D', 500000), li('E', 100000)] as never;
  const cobros = [
    { presupuesto: 'A', fecha: '2026-11-03', monto: 357000, cuando: '1', revisadoPor: 'Verónica', revisado: '2026-11-04 10:00' },
    { presupuesto: 'A', fecha: '2026-11-25', monto: 833000, cuando: '2', revisadoPor: 'Verónica', revisado: '2026-11-25 18:00' },
    { presupuesto: 'B', fecha: '2026-11-04', monto: 178500, cuando: '3' },
    { presupuesto: 'D', fecha: '2026-11-04', monto: 500000, cuando: '4' }
  ] as never;
  const ventas = ventasDe('Carla', pres, lineas, cobros, ficha);
  ok(ventas.map((v) => v.id).sort().join() === 'A,B,D',
     'son las ganadas de esa cuenta, sin distinguir mayúsculas; la de otro vendedor y la que solo se envió no');
  const r = resumenDelPeriodo(ficha, ventas, '2026-11-01', '2026-11-30');
  ok(r.cuentan.map((v) => v.id).join() === 'A' && r.comisiones === 69500 && r.sueldoFijo === 400000 && r.total === 469500,
     'en noviembre cuenta solo la que el cliente terminó de pagar, más el sueldo fijo del mes');
  ok(ventas.find((v) => v.id === 'D')!.comision === 0 && porCobrar(ventas).map((v) => v.id).join() === 'B',
     'una cancelada no deja comisión aunque haya pagado; la que falta pagar queda por cobrar');
  ok(resumenDelPeriodo(ficha, ventas, '2026-11-02', '2026-11-08').total === 0,
     'una semana sin ventas pagadas ni fin de mes no suma nada');
  // **La comisión cuenta con lo revisado por pagos** (2026-11-13).
  const { confirmadaEl } = await import('./vendedores.ts');
  const cobrosB = [{ presupuesto: 'B', fecha: '2026-11-04', monto: 595000, cuando: '3' }] as never;
  const sinRevisar = ventasDe('Carla', pres, lineas, cobrosB, ficha).find((v) => v.id === 'B')!;
  ok(sinRevisar.pagadaEl === '' && sinRevisar.porRevisar === true
     && resumenDelPeriodo(ficha, [sinRevisar], '2026-11-01', '2026-11-30').comisiones === 0,
     'pagó todo pero pagos no lo revisó: la comisión no suma todavía, y dice que espera la revisión');
  ok(confirmadaEl(100, [{ fecha: '2026-11-20', monto: 100, cuando: 'a', revisadoPor: 'Verónica', revisado: '2026-12-02 09:00' }]) === '2026-12-02'
     && confirmadaEl(100, [{ fecha: '2026-11-20', monto: 100, cuando: 'a', revisadoPor: 'Verónica', revisado: '2026-11-20 19:00' }]) === '2026-11-20'
     && confirmadaEl(100, [{ fecha: '2026-11-20', monto: 100, cuando: 'a', revisadoPor: '', revisado: '' }]) === '',
     'cuenta el día en que quedó pagada y revisada: si pagos revisa en diciembre, la comisión es de diciembre');
  const fila = filaVendedor({ ...ficha, comisionPct: 2.5 }, ENCABEZADO_VENDEDORES);
  const leida = leerVendedoresDe([ENCABEZADO_VENDEDORES, fila])[0];
  ok(leida.usuario === 'carla' && leida.comisionPct === 2.5 && leida.sueldoFijo === 400000 && leida.base === 'total',
     'la ficha se escribe y se lee igual, con el % con coma');
  // En el informe (segunda entrega): el pago con concepto Comisión cubre su parte, y el vendedor pide boleta.
  const { desglosePago: dp, CONCEPTO: CO, pideBoleta: pb, conceptoDe: cd } = await import('./remuneraciones.ts');
  const pagoV = [{ id: 'p', fecha: '2026-11-30', quien: 'Carla', desde: '2026-11-01', hasta: '2026-11-30',
    monto: 469500, nota: '', registradoPor: 'x', concepto: CO.comision, fila: 2 }];
  ok(dp(pagoV as never, 'Carla', '2026-11-01', '2026-11-30', 469500, 0).total.falta === 0
     && cd('comision') === CO.comision && pb('vendedor', false),
     'un pago de comisión salda al vendedor en el informe, y su pago pide boleta como el de un extra');
}

console.log('\nEl link personal de los extras');
{
  const { colaboradorPorToken, aFilasColaboradores: af, leerColaboradoresDe: lc } = await import('./extras.ts');
  const conLink = co({ nombre: 'Pedro', token: 'abc123' });
  const ida = lc(af([conLink, co({ nombre: 'Marta' })]));
  ok(ida[0].token === 'abc123' && ida[1].token === '', 'el token del colaborador se guarda al final de la fila y se lee igual');
  ok(colaboradorPorToken(ida, 'abc123')?.nombre === 'Pedro' && !colaboradorPorToken(ida, '')
     && !colaboradorPorToken([{ ...ida[0], activo: false }], 'abc123'),
     'el link abre su ficha; uno vacío no encuentra a nadie, y uno de una ficha desactivada tampoco');
  ok(lc([['Nombre', 'Actividad'], ['Juan', 'Karting']])[0].token === '',
     'una planilla vieja, sin la columna, se lee sin link');
}

console.log('\nLos socios comerciales (primera entrega)');
{
  const { fichaSocio, fichaVacia, nuevoIdSocio, etapaDe, comisionDe, ventasDe, comisionesPorCotizacion, leerVendedoresDe, filaVendedor,
          ENCABEZADO_VENDEDORES, CON_SOCIO_DEFECTO, esVentaDe } = await import('./vendedores.ts');
  const s1 = fichaSocio('S-0001', 'Turismo Maipo');
  ok(s1.tipo === 'socio' && s1.etapa1Desde === 22 && s1.comisionPct === 5 && s1.etapa2Desde === 55 && s1.etapa2Pct === 10
     && s1.etapa3Desde === 77 && s1.etapa3Pct === 15 && s1.base === 'neto' && s1.sueldoFijo === 0 && s1.activo,
     'el socio nace con el trato del landing: 5% desde 22, 10% desde 55, 15% desde 77, sobre el neto');
  ok(nuevoIdSocio([]) === 'S-0001' && nuevoIdSocio([{ usuario: 'carla' }, { usuario: 'S-0007' }, { usuario: 's-0002' }]) === 'S-0008',
     'el id del socio sigue al más alto, y no choca con los usuarios de los vendedores');
  ok(etapaDe(s1, 15).etapa === 0 && etapaDe(s1, 15).pct === 0 && etapaDe(s1, 22).pct === 5
     && etapaDe(s1, 60).pct === 10 && etapaDe(s1, 80).pct === 15,
     'bajo el "desde" de la etapa 1 no hay comisión; desde ahí, la etapa que alcance');
  const v0 = { ...fichaVacia('x'), comisionPct: 3 };
  ok(v0.etapa1Desde === 22 && etapaDe(v0, 21).etapa === 0 && etapaDe(v0, 22).pct === 3
     && etapaDe({ ...v0, etapa1Desde: 1 }, 1).etapa === 1,
     'la etapa 1 parte en 22 personas también para el vendedor (2026-11-12); con 1, desde la primera persona');
  const sinBono = { total: 0, neto: 0, productos: [] as string[] };
  const v60 = { total: 1190000, neto: 1000000, personas: 60, premium: sinBono };
  ok(comisionDe(s1, v60).monto === 100000 && comisionDe(s1, v60, true).monto === 100000,
     'el socio cobra su comisión entera, venga como venga: 60 personas, 10% del neto');
  const chica = comisionDe(s1, { ...v60, personas: 15 });
  ok(chica.monto === 0 && chica.detalle.includes('bajo el mínimo de 22'), 'y un grupo chico dice por qué no deja comisión');
  const vend = { ...fichaVacia('carla', 'Carla'), comisionPct: 4 };
  ok(vend.conSocio === CON_SOCIO_DEFECTO && CON_SOCIO_DEFECTO === 50, 'el vendedor parte cobrando el 50% de lo suyo cuando hay socio');
  const conS = comisionDe(vend, v60, true);
  ok(comisionDe(vend, v60).monto === 40000 && conS.monto === 20000 && conS.detalle.includes('con socio, 50%'),
     'con socio, el vendedor cobra la mitad de su comisión, y lo dice');
  ok(comisionDe({ ...vend, conSocio: 100 }, v60, true).monto === 40000 && comisionDe({ ...vend, conSocio: 0 }, v60, true).monto === 0,
     'su parte es editable: 100 es toda, 0 es nada');
  const ida = leerVendedoresDe([ENCABEZADO_VENDEDORES, filaVendedor({ ...s1, activo: false }, ENCABEZADO_VENDEDORES),
    filaVendedor({ ...vend, conSocio: 30, etapa1Desde: 10 }, ENCABEZADO_VENDEDORES)]);
  ok(ida[0].tipo === 'socio' && !ida[0].activo && ida[0].etapa1Desde === 22 && ida[0].nombre === 'Turismo Maipo'
     && ida[1].tipo === 'vendedor' && ida[1].activo && ida[1].conSocio === 30 && ida[1].etapa1Desde === 10,
     'las dos fichas se escriben y se leen igual: tipo, activo, "desde" de la etapa 1 y la parte con socio');
  const vieja = leerVendedoresDe([['Usuario', 'Nombre', 'Comisión %'], ['carla', 'Carla', '3']])[0];
  ok(vieja.tipo === 'vendedor' && vieja.activo && vieja.conSocio === 50 && vieja.etapa1Desde === 22,
     'una planilla sin las columnas nuevas se lee como vendedor activo, con la etapa 1 desde 22 y 50% con socio');
  const pres = [
    { id: 'A', fecha: '2026-12-05', cliente: 'Andes', estado: 'Ganada', idReserva: 'R1', creadoPor: 'carla', descuento: 0, grupo: '', socio: 'S-0001' },
    { id: 'B', fecha: '2026-12-12', cliente: 'Maipo', estado: 'Ganada', idReserva: 'R2', creadoPor: 'carla', descuento: 0, grupo: '', socio: '' },
    { id: 'C', fecha: '2026-12-19', cliente: 'Otra', estado: 'Ganada', idReserva: 'R3', creadoPor: 'felipe', descuento: 0, grupo: '', socio: 'S-0001',
      comisionVendedor: '999 · congelada de felipe' }
  ] as never;
  const li = (p: string) => ({ presupuesto: p, concepto: 'Tradiciones', cantidad: 60, precio: 19833, personas: 60, descuento: 0, ivaIncluido: true });
  const lineas = [li('A'), li('B'), li('C')] as never;
  const delSocio = ventasDe('S-0001', pres, lineas, [], s1);
  ok(delSocio.map((v) => v.id).join() === 'C,A' && delSocio.every((v) => v.comision > 0 && v.comision !== 999),
     'las ventas del socio son las que lo nombran, de cualquier vendedor; la comisión congelada del vendedor no es la suya');
  const deCarla = ventasDe('carla', pres, lineas, [], vend);
  ok(Math.abs(deCarla.find((v) => v.id === 'A')!.comision * 2 - deCarla.find((v) => v.id === 'B')!.comision) <= 1,
     'la venta de Carla con socio le deja la mitad que la directa');
  ok(esVentaDe('S-0001', 'socio')({ creadoPor: 'S-0001', socio: '' }) === false && esVentaDe('', 'socio')({ creadoPor: '', socio: '' }) === false,
     'un socio no "crea" ventas, y un id vacío no calza con las ventas sin socio');
  // `Creado por` guarda el NOMBRE (lo que trae la sesión); la lista va por usuario.
  const creada = { creadoPor: 'Daniela Rojas', socio: '' };
  ok(esVentaDe('daniela', 'vendedor', 'Daniela Rojas')(creada) && esVentaDe('daniela', 'vendedor')(creada) === false,
     'la venta de un vendedor calza por su nombre aunque su usuario sea otro');
  ok(esVentaDe('', 'vendedor', '')({ creadoPor: '', socio: '' }) === false
     && esVentaDe('S-0001', 'socio', 'Daniela Rojas')({ creadoPor: 'Daniela Rojas', socio: '' }) === false,
     'un vendedor sin usuario ni nombre no calza con nada, y a un socio el nombre no le suma ventas creadas');
  // **La comisión de lo ganado, para la tarjeta *Ganado*** (2026-11-26).
  const cuentas = [{ usuario: 'carla', nombre: 'Carla', rol: 'vendedor', activo: true },
    { usuario: 'felipe', nombre: 'Felipe', rol: 'vendedor', activo: true }];
  const deTodos = comisionesPorCotizacion(pres, lineas, [], [vend], [], cuentas);
  const soloCarla = comisionesPorCotizacion(pres, lineas, [], [vend], [], cuentas, { usuario: 'carla', nombre: 'Carla' });
  ok(deTodos.A.monto === deCarla.find((v) => v.id === 'A')!.comision && deTodos.B.monto === deCarla.find((v) => v.id === 'B')!.comision
     && deTodos.C.monto === 999 && !deTodos.A.pagada,
     'la comisión de cada ganada es la de Vendedores: la de su ficha, o la congelada si ya se pagó');
  ok(Object.keys(soloCarla).sort().join() === 'A,B',
     'el vendedor ve solo la comisión de las suyas');
  // Garantizada: el cliente pagó todo y pagos lo revisó; por revisar: pagó y falta la revisión.
  const totalB = deCarla.find((v) => v.id === 'B')!.total;
  const cobrosG = [{ presupuesto: 'B', fecha: '2026-11-20', monto: totalB, cuando: '2026-11-20 10:00', revisadoPor: 'Pagos', revisado: '2026-11-21' },
    { presupuesto: 'A', fecha: '2026-11-20', monto: deCarla.find((v) => v.id === 'A')!.total, cuando: '2026-11-20 10:00', revisadoPor: '', revisado: '' }] as never;
  const conPagos = comisionesPorCotizacion(pres, lineas, cobrosG, [vend], [], cuentas, { usuario: 'carla', nombre: 'Carla' });
  ok(conPagos.B.pagada && !conPagos.B.porRevisar && !conPagos.A.pagada && conPagos.A.porRevisar,
     'la comisión es garantizada cuando el cliente pagó todo y pagos lo revisó; pagada sin revisar queda por revisar');
  const { comisionPosibleYGarantizada } = await import('./vendedores.ts');
  const pg = comisionPosibleYGarantizada(
    [{ comision: 100, porRevisar: false, cancelada: false }, { comision: 50, porRevisar: true, cancelada: false },
     { comision: 999, porRevisar: false, cancelada: true }],
    [{ comision: 30 }, { comision: 20 }]);
  ok(pg.posible === 150 && pg.nPosible === 2 && pg.porRevisar === 1 && pg.garantizada === 50 && pg.nGarantizada === 2,
     'Vendedores y el link: posible es lo que viene (sin las canceladas) y garantizada lo pagado en el periodo');
}

console.log('\nLos socios comerciales (segunda entrega)');
{
  const { fichaSocio, socioPorToken, ventasDe, leerVendedoresDe, filaVendedor, ENCABEZADO_VENDEDORES,
          fichaVacia } = await import('./vendedores.ts');
  const s1 = { ...fichaSocio('S-0001', 'Turismo Maipo'), token: 'tok-1' };
  const ida = leerVendedoresDe([ENCABEZADO_VENDEDORES, filaVendedor(s1, ENCABEZADO_VENDEDORES),
    filaVendedor({ ...fichaVacia('carla'), token: 'no-va' }, ENCABEZADO_VENDEDORES)]);
  // Desde el 2026-11-24 el vendedor también tiene link personal.
  ok(ida[0].token === 'tok-1' && ida[1].token === 'no-va', 'el link del socio y el del vendedor se guardan y se leen');
  {
    const { fichaPorToken } = await import('./vendedores.ts');
    const fichas = [{ ...s1 }, { ...fichaVacia('carla', 'Carla'), token: 'tok-2' }, { ...fichaVacia('ana'), token: 'tok-3', activo: false }];
    ok(fichaPorToken(fichas, 'tok-2')?.usuario === 'carla' && fichaPorToken(fichas, 'tok-1')?.tipo === 'socio'
       && !fichaPorToken(fichas, 'tok-3') && !fichaPorToken(fichas, '') && !fichaPorToken(fichas, ' '),
       'el link encuentra al vendedor y al socio; uno desactivado o vacío no encuentra a nadie');
  }
  ok(socioPorToken(ida, 'tok-1')?.usuario === 'S-0001' && !socioPorToken(ida, '') && !socioPorToken(ida, 'otro')
     && !socioPorToken([{ ...ida[0], activo: false }], 'tok-1'),
     'el link abre al socio; vacío o inventado no abre nada, y desactivarlo apaga su link');
  const pres = [
    { id: 'A', fecha: '2026-12-05', cliente: 'Andes', estado: 'Ganada', idReserva: 'R1', creadoPor: 'carla', descuento: 0, grupo: '',
      socio: 'S-0001', comisionSocio: '300000 · 60 personas → etapa 2, 10% = $300.000', comisionVendedor: '45000 · de Carla' }
  ] as never;
  const lineas = [{ presupuesto: 'A', concepto: 'Tradiciones', cantidad: 60, precio: 59500, personas: 60, descuento: 0, ivaIncluido: true }] as never;
  const conTratoNuevo = { ...s1, etapa2Pct: 8 };
  const v = ventasDe('S-0001', pres, lineas, [], conTratoNuevo);
  ok(v[0].comision === 300000 && v[0].congelada, 'la comisión congelada del socio no cambia aunque se le baje el trato');
  const sinCongelar = ventasDe('S-0001', [{ ...(pres as never[])[0] as object, comisionSocio: '' }] as never, lineas, [], conTratoNuevo);
  ok(sinCongelar[0].comision === 240000 && !sinCongelar[0].congelada, 'sin congelar, se calcula con el trato de hoy');
}

console.log('\nGanar sin ningún respaldo');
{
  const { ganaSinRespaldo } = await import('./cobros.ts');
  const { pagoPorCobros } = await import('./pagos.ts');
  const { ESTADO_PAGO } = await import('./columnas.ts');
  const { tienePrioridad } = await import('./ocupacion.ts');
  ok(ganaSinRespaldo(0, false) && !ganaSinRespaldo(1000, false) && !ganaSinRespaldo(0, true),
     'sin un peso y sin contrato es ganar sin respaldo; un pago o el contrato firmado lo respaldan');
  const nace = pagoPorCobros(500000, 0);
  ok(nace.estado === ESTADO_PAGO.pendiente
     && !tienePrioridad({ estadoPago: nace.estado, personas: 20, liberada: '' } as never)
     && tienePrioridad({ estadoPago: pagoPorCobros(500000, 1000).estado, personas: 20, liberada: '' } as never),
     'la reserva de una ganada sin pago nace Por pagar y no tiene preferencia, igual que una de Shopify sin pago; con el primer pago sí');
}

console.log('\nLa ayuda de cada rol');
{
  const { pantallasDe, pantallaDeRuta } = await import('./ayudaRol.ts');
  const { PAGINAS } = await import('./paginas.ts');
  const { AYUDAS } = await import('./ayudas.ts');
  const { ROL, puedeVer, ROLES_DE_CUENTA } = await import('./auth.ts');
  ok(PAGINAS.every((p) => AYUDAS[p.tema]),
     'cada pantalla del menú tiene su explicación en AYUDAS: una nueva sin texto no pasa');
  ok(ROLES_DE_CUENTA.every((r) => {
       const hrefs = pantallasDe(r).map((p) => p.href);
       return hrefs.length === PAGINAS.filter((p) => puedeVer(r, p.accion)).length
         && hrefs.every((h) => PAGINAS.some((p) => p.href === h && puedeVer(r, p.accion)));
     }),
     'la ayuda de cada rol trae exactamente las pantallas que su menú abre, ni una más');
  const anf = pantallasDe(ROL.anfitrion).map((p) => p.href);
  ok(anf.length === 2 && anf.includes('/reservas') && anf.includes('/recepcion'),
     'la anfitriona ve la ayuda de Reservas (desde el 2026-11-29) y de Recepción, y nada más');
  const ven = pantallasDe(ROL.vendedor);
  ok(!ven.some((p) => p.href === '/turnos' || p.href === '/equipo')
     && ven.some((p) => p.texto === 'Mi resumen'),
     'el vendedor no recibe Turnos ni Equipo, y su pestaña de ventas se llama Mi resumen, como en su menú');
  ok(pantallaDeRuta('/presupuestos') === 'Cotizaciones' && pantallaDeRuta('/reservas') === 'Reservas'
     && pantallaDeRuta('/dia/2026-11-14') === 'Día 2026-11-14' && pantallaDeRuta('/ayuda') === 'Ayuda',
     'el comentario sabe en qué pantalla se escribió');
}

console.log('\nLas misiones de la ayuda');
{
  const { misionesDe, escenasDeLasMisiones } = await import('./misiones.ts');
  const { PAGINAS } = await import('./paginas.ts');
  const { ROL, puedeVer, ROLES_DE_CUENTA } = await import('./auth.ts');
  const fs = await import('node:fs');
  const medidas = JSON.parse(fs.readFileSync(new URL('../../public/ayuda/puntos.json', import.meta.url), 'utf8'));
  ok(ROLES_DE_CUENTA.every((r) => { const m = misionesDe(r); return m.length === 4 && m.every((x) => x.escena); }),
     'cada rol tiene cuatro misiones, cada una con su captura (Tu voz va aparte, primero en la página)');
  ok(escenasDeLasMisiones().every((e) => medidas[e]
       && fs.existsSync(new URL(`../../public/ayuda/${e}.jpg`, import.meta.url))),
     'cada escena tiene su captura y sus puntos medidos (npm: pruebas/capturas-ayuda.mjs)');
  ok(ROLES_DE_CUENTA.every((r) => misionesDe(r).every((m) => !m.escena || (medidas[m.escena]?.puntos.length === m.puntos?.length))),
     'cada captura tiene tantos puntos medidos como textos: un punto sin explicación o un texto sin punto no pasa');
  ok(ROLES_DE_CUENTA.every((r) => misionesDe(r).every((m) => !m.probar
       || PAGINAS.some((p) => (p.href === '/' ? m.probar!.url === '/' : m.probar!.url.startsWith(p.href)) && puedeVer(r, p.accion)))),
     'Pruébalo nunca manda a una pantalla que ese rol no abre');
  ok(misionesDe(ROL.gerencia)[0].escena === 'ger-informe' && misionesDe(ROL.pagos)[0].escena === 'pag-informe',
     'la gerencia general tiene sus propias capturas, con su menú');
}

console.log('\nTus poderes');
{
  const { MUNDOS, PODER, poderesDe, pedidoDePoder } = await import('./poderes.ts');
  const { PERMISOS, ROL, puede } = await import('./auth.ts');
  const todos = MUNDOS.flatMap((m) => m.poderes);
  ok(Object.keys(PERMISOS).every((a) => todos.filter((x) => x === a).length === 1) && todos.length === Object.keys(PERMISOS).length,
     'cada permiso del panel está en exactamente un mundo: uno nuevo sin mundo no pasa');
  ok(Object.keys(PERMISOS).every((a) => PODER[a as keyof typeof PODER]?.icono),
     'cada poder tiene su ícono y su nombre corto');
  const anf = poderesDe(ROL.anfitrion).flatMap((m) => m.poderes);
  ok(anf.every((p) => p.tiene === puede(ROL.anfitrion, p.accion)) && anf.some((p) => p.tiene) && anf.some((p) => !p.tiene),
     'lo desbloqueado sale de PERMISOS, igual que el menú');
  ok(poderesDe(ROL.admin).every((m) => m.tiene === m.poderes.length), 'el administrador tiene todos los mundos completos');
  ok(pedidoDePoder({ corto: 'Subir el cupo', frase: 'Subir el cupo de un día' }).startsWith('Necesito poder «Subir el cupo» (subir el cupo de un día)'),
     'Lo necesito deja el pedido escrito con el nombre del poder');
}

console.log('\nLos comentarios del equipo');
{
  const { limpiarComentario, filaComentario, ENCABEZADO_COMENTARIOS } = await import('./comentarios.ts');
  ok('error' in limpiarComentario({ tipo: 'otro', texto: 'x' }) && 'error' in limpiarComentario({ tipo: '💡 Idea', texto: '   ' })
     && 'error' in limpiarComentario(null),
     'sin una de las cuatro clases o sin texto, no se manda');
  const l = limpiarComentario({ tipo: '🧩 Me falta', texto: ' x'.repeat(3000), para: 'cobrar', pantalla: 'Recepción' });
  ok('comentario' in l && l.comentario.texto.length === 2000 && l.comentario.para === 'cobrar',
     'el texto se corta en 2000 caracteres y se limpia');
  if ('comentario' in l) {
    const f = filaComentario(l.comentario, { nombre: 'Camila', rol: 'Anfitrión' }, '2026-11-12 10:30');
    ok(f.length === ENCABEZADO_COMENTARIOS.length && f[0] === '2026-11-12 10:30' && f[1] === 'Anfitrión'
       && f[2] === 'Camila' && f[3] === '🧩 Me falta' && f[4] === 'Recepción' && f[7] === 'Nuevo' && f[8] === '',
       'la fila calza con las once columnas del testeo (y las del panel al final) y nace en Nuevo');
  }
}

console.log('\nEl contacto de los clientes, por rol');
{
  const { alcanceDeContacto, taparTelefono, estaTapado, recortarReserva, recortarCliente, clientePropio,
    recortarContactoDeCotizacion } = await import('./privacidad.ts');
  const { ROL: R } = await import('./auth.ts');
  ok([R.admin, R.operaciones, R.pagos, R.gerencia].every((r) => alcanceDeContacto(r) === 'todo')
     && alcanceDeContacto(R.encargado) === 'desdeHoy' && alcanceDeContacto(R.vendedor) === 'propio'
     && alcanceDeContacto(R.anfitrion) === 'desdeHoy' && alcanceDeContacto('rol-nuevo') === 'nada'
     && alcanceDeContacto(R.anfitrion, true) === 'todo' && alcanceDeContacto(R.ninguno, true) === 'nada',
     'cada rol con su alcance; un rol que no se conoce no ve nada, y Vista gerencia ve lo de la gerencia');
  ok(taparTelefono('+56 9 4009 6228') === '···· 6228' && taparTelefono('') === '' && estaTapado(taparTelefono('+56 9 4009 6228'))
     && !estaTapado('+56 9 4009 6228'),
     'el teléfono tapado deja solo los cuatro últimos dígitos');
  const r = { id: 'X', fecha: '2026-11-14', nombre: 'Camila', telefono: '+56 9 4009 6228', email: 'c@ejemplo.cl',
    monto: 196000, notaPago: 'transferencia', abonado: null, anotadaPor: 'Jorge' } as never as import('./tipos.ts').Reserva;
  const hoyX = '2026-11-13';
  ok(recortarReserva(r, 'todo', { hoy: hoyX, propia: false }) === r
     && recortarReserva(r, 'propio', { hoy: hoyX, propia: true }) === r
     && recortarReserva(r, 'desdeHoy', { hoy: hoyX, propia: false }) === r,
     'la administración ve todo, el vendedor lo suyo y el encargado lo de hoy en adelante, sin cambios');
  const ajena = recortarReserva(r, 'propio', { hoy: hoyX, propia: false });
  ok(ajena.telefono === '···· 6228' && ajena.email === '' && ajena.monto === null && ajena.notaPago === ''
     && ajena.contactoTapado === true && ajena.nombre === 'Camila',
     'al vendedor la reserva ajena le llega con el nombre, sin correo, sin plata y con el teléfono tapado');
  const pasada = recortarReserva({ ...r, fecha: '2026-11-07' }, 'desdeHoy', { hoy: hoyX, propia: false });
  ok(pasada.telefono === '···· 6228' && pasada.email === '' && pasada.monto === 196000,
     'al encargado una reserva pasada le llega sin contacto pero con su plata (cierra los días)');
  ok(recortarReserva(r, 'nada', { hoy: hoyX, propia: true }).telefono === '···· 6228',
     'sin alcance, ni lo propio trae contacto');
  const c = { id: 'C-1', nombre: 'Andrés', empresa: 'Andes SpA', rut: '76.543.210-K', domicilio: 'Calle 1', giro: 'g',
    telefono: '+56 9 1234 5678', correo: 'a@ejemplo.cl', notas: 'n', creadoPor: 'Daniela Rojas', creado: '', fila: 2 } as import('./clientes.ts').Cliente;
  ok(clientePropio(c, 'Daniela Rojas', []) && !clientePropio(c, 'Jorge', [])
     && clientePropio(c, 'Jorge', [{ idCliente: 'C-1', creadoPor: 'Jorge' }])
     && !clientePropio(c, '', [{ idCliente: 'C-1', creadoPor: '' }]),
     'un cliente es del vendedor que lo creó o que le cotizó; una cuenta sin nombre no es dueña de nada');
  const cAjeno = recortarCliente(c, 'propio', false);
  ok(cAjeno.telefono === '···· 5678' && cAjeno.correo === '' && cAjeno.rut === '' && cAjeno.domicilio === ''
     && cAjeno.notas === '' && cAjeno.nombre === 'Andrés' && cAjeno.empresa === 'Andes SpA' && cAjeno.contactoTapado === true
     && recortarCliente(c, 'propio', true) === c && recortarCliente(c, 'todo', false) === c,
     'la ficha de otro vendedor llega con nombre y empresa, sin RUT, domicilio, correo ni notas');
  const cot = { telefono: '+56 9 1234 5678', email: 'a@ejemplo.cl', creadoPor: 'Daniela Rojas' };
  ok(recortarContactoDeCotizacion(cot, 'propio', 'Jorge').email === ''
     && recortarContactoDeCotizacion(cot, 'propio', 'daniela rojas') === cot,
     'la cotización de otro vendedor llega sin el contacto del cliente');
}

console.log('\nWhatsApp al tiro y firmado');
{
  const { enlaceWhatsApp: wa, enlaceWhatsAppDirecto, saludoAlCliente, mensajeDeReserva } = await import('./contacto.ts');
  const e = wa('+56 9 4009 6228', 'Hola, ¿cómo estás?');
  ok(enlaceWhatsAppDirecto(e, true) === e
     && enlaceWhatsAppDirecto(e, false) === 'https://web.whatsapp.com/send?phone=56940096228&text=' + encodeURIComponent('Hola, ¿cómo estás?')
     && enlaceWhatsAppDirecto(wa('+56 9 4009 6228'), false) === 'https://web.whatsapp.com/send?phone=56940096228'
     && enlaceWhatsAppDirecto('https://otra.cosa/x', false) === 'https://otra.cosa/x',
     'en el celular va a wa.me (abre la app); en el computador, derecho al chat de WhatsApp Web con el mensaje');
  ok(saludoAlCliente('Camila Rojas', 'Tomás Herrera', 'Brasas de Lo Pirque') === 'Hola Camila, te escribe Tomás de Brasas de Lo Pirque'
     && saludoAlCliente('Camila Rojas', '', '') === 'Hola Camila, te escribimos de Brasas de Lo Pirque'
     && saludoAlCliente('', 'Tomás', 'Calicanto') === 'Hola, te escribe Tomás de Calicanto',
     'el saludo lo firma quien lo manda, con el nombre comercial (o el de esta planilla si está en blanco)');
  ok(mensajeDeReserva('Camila Rojas', 'Tomás', '', 'sábado 14 de noviembre')
       === 'Hola Camila, te escribe Tomás de Brasas de Lo Pirque por tu reserva del sábado 14 de noviembre.'
     && mensajeCaida('Ana Soto', 'sábado 14', { quien: 'Tomás', empresa: '' }).startsWith('Hola Ana, te escribe Tomás de Brasas de Lo Pirque. ')
     && mensajeLiberacion('Ana Soto', 'sábado 14', { quien: 'Tomás' }).startsWith('Hola Ana, te escribe Tomás de Brasas de Lo Pirque por tu reserva'),
     'los mensajes de la reserva, del sobrecupo y de liberar el día van firmados');
}

console.log('\nLa plata la confirma pagos');
{
  const { marcaPlata, partesMarca, firmaPago, pagoPorRevisar, descuentoPorVer, firmaDescuento, cambiosDePlata,
          porConfirmarDespues, marcasDePago, pendienteDePlata } = await import('./plata.ts');
  const { pendientesDePago, pendientesDeDescuentoVisto, pendientesDeCuenta, DE_PAGOS } = await import('./aprobaciones.ts');
  const { bancoVacio: bv } = await import('./banco.ts');
  const base = { fila: 5, id: 'MANUAL-1', fecha: '2026-11-14', nombre: 'Camila Rojas', email: '', telefono: '', menu: '',
    personas: 4, monto: 176000, tipoPago: '', estadoPago: 'paid', notaPago: 'Transferencia 10/11', asistencia: '' } as unknown as Reserva;
  const anotado = { ...base, pagoAnotado: marcaPlata('2026-11-13 10:00', 'Tomás') };
  ok(partesMarca(marcaPlata('2026-11-13 10:00', 'Tomás', 'a|b'))?.firma === 'a|b'
     && partesMarca(marcaPlata('2026-11-13 10:00', 'Tomás'))?.quien === 'Tomás' && partesMarca('') === null,
     'la marca guarda cuándo, quién y qué se vio');
  ok(pagoPorRevisar(anotado, false) && !pagoPorRevisar(base, false)
     && !pagoPorRevisar({ ...anotado, id: '6123456789' }, false) && !pagoPorRevisar(anotado, true)
     && !pagoPorRevisar({ ...anotado, estadoPago: 'pending' }, false),
     'un pago anotado a mano queda por revisar; los de antes, los de Shopify, los de una cotización y los por pagar no');
  const revisado = { ...anotado, pagoRevisado: marcaPlata('2026-11-13 11:00', 'Verónica', firmaPago(anotado)) };
  ok(!pagoPorRevisar(revisado, false) && pagoPorRevisar({ ...revisado, monto: 200000 }, false)
     && pagoPorRevisar({ ...revisado, notaPago: 'Efectivo' }, false),
     'revisado sale de la bandeja; si después cambia el monto o la nota, vuelve');
  const m1 = marcasDePago({ estadoPago: 'pending', monto: 176000, notaPago: '', abonado: null },
    { estadoPago: 'paid', notaPago: 'Transferencia' }, 'Tomás', '2026-11-13 10:00', false);
  const m2 = marcasDePago(null, { estadoPago: 'partially_paid', abonado: 50000, monto: 176000, notaPago: '' },
    'Verónica', '2026-11-13 10:00', true);
  ok(!!m1.pagoAnotado?.includes('Tomás') && !m1.pagoRevisado
     && !!m2.pagoAnotado && partesMarca(m2.pagoRevisado)?.firma === firmaPago({ estadoPago: 'partially_paid', abonado: 50000, monto: 176000, notaPago: '' })
     && Object.keys(marcasDePago(base, { asistencia: 'Vino' } as never, 'Tomás', 'x', false)).length === 0
     && Object.keys(marcasDePago(base, { notaPago: 'Transferencia 10/11' }, 'Tomás', 'x', false)).length === 0
     && Object.keys(marcasDePago(base, { estadoPago: 'cancelled' }, 'Tomás', 'x', false)).length === 0,
     'anotar un pago lo marca a nombre de quien lo anota; si es pagos, queda revisado; sin cambios de pago, nada');
  const pagos = pendientesDePago([anotado, revisado, { ...anotado, fila: 9, id: 'MANUAL-2' }], { 'MANUAL-2': 'P-1' });
  ok(pagos.length === 1 && pagos[0].pide === 'Tomás' && pagos[0].estado === 'Pagada' && DE_PAGOS.has(pagos[0].tipo),
     'la bandeja de pagos lista los pagos por revisar, sin los de una cotización');
  // **Lo que pagó** (2026-12-01): sin monto, el valor final de la mesa; si no
  // está en ninguna parte, `null` (la fila lo avisa).
  {
    const { pagadoDe, totalPagado } = await import('./aprobaciones.ts');
    const sinMonto = { ...anotado, monto: null };
    ok(pagadoDe(anotado).pagado === 176000 && !pagadoDe(anotado).deLaMesa
       && pagadoDe({ ...sinMonto, valorFinal: 98000 }).pagado === 98000 && pagadoDe({ ...sinMonto, valorFinal: 98000 }).deLaMesa === true
       && pagadoDe(sinMonto).pagado === null
       && pagadoDe({ ...anotado, estadoPago: 'partially_paid', abonado: 50000 }).pagado === 50000
       && pagadoDe({ ...sinMonto, notaPago: 'Canje · influencer' }).canje === true
       && pagadoDe({ ...sinMonto, notaPago: 'Canje · influencer' }).pagado === 0,
       'lo que pagó: el monto, sin monto el valor final de la mesa, lo abonado, un canje en 0 y si no está, nada');
    const varios = pendientesDePago([anotado, { ...anotado, fila: 10, id: 'MANUAL-3', monto: null, valorFinal: 60000 },
      { ...anotado, fila: 11, id: 'MANUAL-4', monto: null }]);
    ok(totalPagado(varios) === 236000 && varios.find((p) => p.fila === 11)?.pagado === null,
       'el casillero suma lo que pagaron; una sin monto no suma');
  }
  const conDesc = { ...base, personasReales: 4, descuento: 10, rectificacion: '2026-11-14 18:00 · Tomás · Cortesía · Llegaron tarde', aprobacion: '' } as unknown as Reserva;
  ok(descuentoPorVer(conDesc) && !descuentoPorVer({ ...conDesc, descuentoRevisado: marcaPlata('x', 'Verónica', firmaDescuento(conDesc)) })
     && !descuentoPorVer({ ...conDesc, aprobacion: 'Por aprobar' } as Reserva)
     && pendientesDeDescuentoVisto([conDesc]).length === 1,
     'un descuento ya aplicado queda por ver hasta que pagos lo ve; uno por aprobar todavía no');
  ok(cambiosDePlata({ banco: bv(), pagoJornada: 40000, pagoPreparacion: 0 },
       { banco: bv(), pagoJornada: 40000, pagoPreparacion: 30000 }).join() === 'jornada de preparación',
     'cambiar la jornada de preparación también es plata: queda por confirmar');
  ok(cambiosDePlata(null, { banco: bv(), pagoJornada: 0 }).length === 0
     && cambiosDePlata({ banco: bv(), pagoJornada: 40000 }, { banco: { ...bv(), numero: '123' }, pagoJornada: 45000 }).join() === 'cuenta bancaria,pago por jornada',
     'qué cambió de la plata, en palabras');
  // **Desde el 2026-12-01**: la cuenta bancaria y el pago por jornada no se
  // confirman; la tarifa sí, y la confirma operaciones hacia arriba.
  ok(porConfirmarDespues('', ['cuenta bancaria', 'pago por jornada'], 'Tomás', '2026-12-01 10:00', false) === '',
     'la cuenta bancaria y el pago por jornada se guardan sin quedar por confirmar');
  const pc = porConfirmarDespues('', ['cuenta bancaria', 'valor hora extra'], 'Tomás', '2026-11-13 10:00', false);
  ok(partesMarca(pc)?.firma === 'valor hora extra'
     && partesMarca(porConfirmarDespues(pc, ['monto habitual', 'pago por jornada'], 'Ana', '2026-11-13 11:00', false))?.firma === 'valor hora extra, monto habitual'
     && porConfirmarDespues(pc, ['modalidad'], 'Cristóbal', 'x', true) === ''
     && porConfirmarDespues(pc, [], 'Ana', 'x', false) === pc
     && porConfirmarDespues(pc, ['cuenta bancaria'], 'Ana', 'x', false) === pc,
     'una tarifa cambiada por otro queda por confirmar y se acumula; si la cambia quien confirma, queda confirmada');
  const vieja = '2026-11-20 10:00 · Tomás · cuenta bancaria, pago por jornada';
  ok(pendienteDePlata(vieja) === null && porConfirmarDespues(vieja, [], 'Ana', 'x', false) === ''
     && pendienteDePlata('2026-11-20 10:00 · Tomás · cuenta bancaria, valor hora extra')?.firma === 'valor hora extra'
     && pendienteDePlata('2026-11-20 10:00 · Jorge · trato de partida')?.firma === 'trato de partida',
     'una marca de antes con solo la cuenta o la jornada ya no está pendiente; el trato de un socio sí');
  const cuentas = pendientesDeCuenta([{ nombre: 'Ana Pérez', porConfirmar: pc }, { nombre: 'Luis', porConfirmar: vieja }], []);
  ok(cuentas.length === 1 && cuentas[0].de === 'trabajador' && cuentas[0].que === 'valor hora extra' && cuentas[0].fecha === '2026-11-13',
     'la bandeja lista las tarifas por confirmar, no las cuentas');
}

console.log('\nLa mesa: agregados y valor final');
{
  const m = await import('./mesa.ts');
  const { comoIngresar: ingresar } = await import('./fudo.ts');
  const { menusDe: cocina } = await import('./shopify.ts');
  const { ocupacionDe: ocupa } = await import('./ocupacion.ts');
  ok(m.escribirAgregados([{ menu: 'A la carta', cantidad: 2 }, { menu: 'Tradiciones', cantidad: 1 }, { menu: 'tradiciones', cantidad: 1 }])
       === '2 × Tradiciones + 2 × A la carta'
     && m.cuantosAgregados('2 × Tradiciones + 2 × A la carta') === 4
     && m.menusAgregados('2 × Tradiciones + 2 × a la carta') === '2 × Tradiciones'
     && m.aLaCarta('1 × Niños + 3 × A la carta') === 3,
     'los agregados se escriben como los menús, juntos, con a la carta al final');
  ok(m.limpiarAgregados('') === '' && m.limpiarAgregados('2 x Tradiciones+1 × a la carta') === '2 × Tradiciones + 1 × A la carta'
     && m.limpiarAgregados('dos tradiciones') === null && m.limpiarAgregados('99 × Tradiciones') === null
     && m.limpiarAgregados('1 × <script>') === null,
     'lo agregado que llega del navegador se limpia; lo que no se entiende se rechaza');
  ok(m.limpiarValorFinal('264.000') === 264000 && m.limpiarValorFinal('$ 1.250.500') === 1250500
     && m.limpiarValorFinal('') === null && m.limpiarValorFinal('-5') === undefined && m.limpiarValorFinal('hola') === undefined,
     'el valor final es un entero en pesos; vacío lo borra; lo raro se rechaza');
  ok(m.llegaronDespues(6, '', '2 × A la carta') === 8 && m.llegaronDespues(8, '2 × A la carta', '1 × A la carta') === 7
     && m.llegaronDespues(null, '', '2 × A la carta') === null,
     'si la recepción ya anotó cuántos llegaron, los agregados se suman ahí; si no, sigue sin anotar');
  const r = { fila: 7, id: 'MANUAL-9', fecha: '2026-11-14', nombre: 'Camila Rojas', email: '', telefono: '', menu: '4 × Tradiciones',
    personas: 4, monto: 196000, tipoPago: '', estadoPago: 'pending', notaPago: '', asistencia: 'Sí', creada: '', eventoCRM: '',
    agregados: '1 × Tradiciones + 2 × A la carta', valorFinal: 310000 } as unknown as Reserva;
  ok(m.personasEnLaMesa(r) === 7 && m.menuEnLaMesa(r) === '4 × Tradiciones + 1 × Tradiciones'
     && cocina([r], POR_DEFECTO_MENUS).find((x) => x.menu === 'Tradiciones')?.cantidad === 5,
     'la mesa suma su gente al día, y los menús agregados a lo que hay que preparar; a la carta no es un menú');
  const dia = { fecha: '2026-11-14', capacidad: 60, estado: 'Pública', notas: '', apertura: '13:00', fila: 2 } as unknown as FechaHabil;
  ok(ocupa([r], dia).tomadas === 7, 'el cupo del día cuenta a los que se sumaron a la mesa');
  const conPrecio = POR_DEFECTO_MENUS.map((x) => x.nombre === 'Tradiciones' ? { ...x, precioEnLocal: 49000 } : x);
  const caja = ingresar(r, conPrecio);
  ok(!!caja && caja.lineas.some((l) => /^\+ 1 × Tradiciones a \$49\.000 · agregado/.test(l))
     && caja.lineas.some((l) => l === '+ 2 a la carta · se cobra lo que consuman')
     && (ingresar({ ...r, estadoPago: 'paid' }, conPrecio)?.lineas.some((l) => l.startsWith('+ 2 a la carta')) ?? false),
     'la caja de Fudo dice cómo cobrar a los que se sumaron, también si la reserva ya pagó');
  const mesas = m.mesasDelDia([r, { ...r, fila: 8, agregados: '', valorFinal: null },
    { ...r, fila: 9, asistencia: 'No', agregados: '', valorFinal: null }]);
  ok(mesas.conValor === 1 && mesas.total === 310000 && mesas.sinValor === 1 && mesas.agregadas === 3 && mesas.aLaCarta === 2,
     'el registro del día: cuánto suman las mesas anotadas y cuántas que llegaron faltan');
  ok(m.opcionesParaAgregar('20 × Lo Pirque + 4 × Niños', ['Tradiciones', 'Niños']).join() === 'Lo Pirque,Niños,Tradiciones,A la carta',
     'para agregar se ofrecen los menús de la reserva primero, los del sitio y a la carta al final');
  const { recortarReserva: recorta } = await import('./privacidad.ts');
  const ajena = recorta({ ...r, mesaCerrada: '2026-11-14 17:40 · Fernanda' }, 'propio', { hoy: '2026-11-14', propia: false });
  ok(ajena.valorFinal === null && ajena.mesaCerrada === '', 'el valor final de una mesa ajena no le llega al vendedor');
}

console.log('\nLa Lista de cotizaciones');
{
  const L = await import('./listaCotizaciones.ts');
  const { ROL: R } = await import('./auth.ts');
  ok(L.veElEquipo(R.pagos) && L.veElEquipo(R.gerencia) && L.veElEquipo(R.admin) && L.veElEquipo(R.operaciones)
     && !L.veElEquipo(R.vendedor) && !L.veElEquipo(R.encargado),
     'la lista del equipo la ven pagos, gerencia general, administrador y operaciones; el vendedor ve la suya');
  ok(L.periodoTocaRango('marzo o abril', { desde: '2027-04-01', hasta: '2027-04-30' })
     && !L.periodoTocaRango('entre julio y agosto de 2027', { desde: '2026-07-01', hasta: '2026-07-31' })
     && L.periodoTocaRango('entre julio y agosto de 2027', { desde: '2027-08-01', hasta: '2027-08-31' })
     && !L.periodoTocaRango('cuando se pueda', { desde: '2026-01-01', hasta: '2026-12-31' }),
     'una cotización sin día entra en el periodo si su texto nombra un mes de él (y su año, si lo dice)');
  ok(JSON.stringify(L.rangoDe('2026-11')) === JSON.stringify({ desde: '2026-11-01', hasta: '2026-11-30' })
     && JSON.stringify(L.rangoDe('2026-11-16')) === JSON.stringify({ desde: '2026-11-16', hasta: '2026-11-22' })
     && L.rangoDe('') === null,
     'el periodo es un mes, una semana desde su lunes, o todo');
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Borrador', fecha: '2026-12-05', periodo: '',
    creado: '2026-11-01 10:00', creadoPor: 'Jorge', socio: '', idReserva: '', invitados: 0, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: 'Empresa', motivo: '', contratoEnviado: '', contrato: '', cliente: 'X', ...x } as unknown as Presupuesto);
  const lin = (presupuesto: string, precio: number, personas = 0) =>
    ({ presupuesto, concepto: 'Tradiciones', cantidad: 1, precio, personas, descuento: 0, ivaIncluido: true } as unknown as LineaPresupuesto);
  const ps = [
    cot({ id: 'A', estado: 'Enviada', enviada: '2026-11-03', validoHasta: '2026-11-25', creadoPor: 'Daniela', cliente: 'Andrés' }),
    cot({ id: 'B', estado: 'Borrador' }),
    cot({ id: 'B2', grupo: 'B', estado: 'Borrador' }),
    cot({ id: 'C', estado: 'Ganada', idReserva: 'MANUAL-1', fecha: '2026-11-21' }),
    cot({ id: 'D', estado: 'Perdida', motivo: 'Precio' }),
    cot({ id: 'E', estado: 'Enviada', enviada: '2026-10-01', validoHasta: '2026-10-16' })
  ];
  const ctx = { hoy: '2026-11-13', todas: ps, cobros: [{ presupuesto: 'C', monto: 100000 }],
    lineas: [lin('A', 100000, 20), lin('B', 50000), lin('B2', 70000), lin('C', 300000), lin('D', 80000), lin('E', 10000)],
    ganadaEl: L.ganadasEl(ps, [{ id: 'MANUAL-1', creada: '2026-11-14T02:30:00.000Z' }]),
    seguimiento: { seguimientoDias: 5, avisoEvento: 14 } };
  ok(ctx.ganadaEl.C === '2026-11-13', 'el día en que se ganó es el de la reserva, en hora de Chile');
  const base = L.unaPorGrupo(ps, ctx);
  const r = L.resumenLista(base, ctx);
  ok(base.length === 5 && r.enCarrera.n === 2 && r.enCarrera.gente === 20
     && r.cotizado.monto === 100000 && r.cotizado.n === 1 && r.cotizado.borradores === 1 && r.cotizado.montoBorradores === 50000
     && r.ganado.monto === 300000 && r.ganado.n === 1 && r.tasa.pct === 50
     && r.porCobrar.monto === 200000 && r.porCobrar.n === 1,
     'las tarjetas: en carrera, cotizado (solo lo mandado), ganado, tasa de cierre y por cobrar; las alternativas una vez');
  const paso = L.proximosPasos(ps[0], ctx)[0];
  ok(paso?.texto === 'sin respuesta hace 10 días' && paso.tono === 'rojo'
     && L.proximosPasos(ps[3], ctx).map((x) => x.texto).join() === 'falta cobrar $200.000'
     && L.proximosPasos({ ...ps[3], contratoEnviado: '2026-11-01' } as Presupuesto, ctx).map((x) => x.texto).join(' · ')
        === 'contrato sin volver hace 12 días · falta cobrar $200.000'
     && L.proximosPasos(ps[4], ctx)[0]?.texto === 'perdida: Precio',
     'cada fila dice el próximo paso: sin respuesta, falta cobrar, por qué se perdió');
  const c = L.cuentasPorFiltro(base, ctx);
  ok(c.enCarrera === 2 && c.esperando === 1 && c.ganadas === 1 && c.cerradas === 2 && c.todas === 5 && c.porCobrar === 1,
     'cada botón de estado dice cuántas hay');
  {
    // **💰 Las tarjetas de la comisión filtran la Lista** (2026-12-18).
    const g = (id: string) => cot({ id, estado: 'Ganada', idReserva: `MANUAL-${id}` });
    const gs = [g('G1'), g('G2'), g('G3'), cot({ id: 'G4', estado: 'Enviada' })];
    const cc = { ...ctx, todas: gs, comisiones: {
      G1: { monto: 10, pagada: false, porRevisar: false }, G2: { monto: 20, pagada: false, porRevisar: true },
      G3: { monto: 30, pagada: true, porRevisar: false }, G4: { monto: 40, pagada: false, porRevisar: false } } };
    const posibles = gs.filter((p) => L.pasaFiltro(p, 'comisionPosible', cc)).map((p) => p.id);
    const garantizadas = gs.filter((p) => L.pasaFiltro(p, 'comisionGarantizada', cc)).map((p) => p.id);
    const rc = L.resumenLista(gs, cc).comision!;
    ok(posibles.join() === 'G1,G2' && garantizadas.join() === 'G3' && rc.nPosible === posibles.length
       && rc.nGarantizada === garantizadas.length,
       'Posible abre las ganadas sin pagar y Garantizada las pagadas: las mismas que cuenta cada tarjeta');
    ok(L.ordenarPorRevisar(gs.filter((p) => posibles.includes(p.id)), cc)[0].id === 'G2',
       'en la comisión posible van primero las que pagos tiene por revisar');
    ok(!L.pasaFiltro(g('G1'), 'comisionPosible', ctx), 'sin comisiones (quien no las ve), el filtro no trae nada');
  }
  ok(L.calzaBusqueda(ps[0], 'daniela') && L.calzaBusqueda(ps[0], 'andres') && !L.calzaBusqueda(ps[0], 'calicanto'),
     'el buscador encuentra por cliente y por vendedor, sin tildes');
  ok(L.enRango(ps[0], L.rangoDe('2026-12'), 'evento') && !L.enRango(ps[0], L.rangoDe('2026-12'), 'cotizada')
     && L.enRango(ps[0], L.rangoDe('2026-11'), 'cotizada'),
     'el periodo va por la fecha del evento o por la fecha en que se cotizó');
  const meses = L.ganadoPorMes(base, ctx);
  ok(meses.length === 1 && meses[0].mes === '2026-11' && meses[0].monto === 300000 && meses[0].cantidad === 1,
     'lo ganado por mes sale del día en que se ganó');
  ok(L.ordenarLista(base.filter((p) => L.pasaFiltro(p, 'enCarrera', ctx)), ctx)[0].id === 'A',
     'el mismo día, lo más urgente arriba');
  {
    // **Por fecha del evento, en todos los estados** (2026-11-22): la fecha
    // manda sobre lo urgente y sobre el vendedor; sin día, al final.
    const orden = L.ordenarLista([
      cot({ id: 'P-0003', estado: 'Enviada', enviada: '2026-10-01', validoHasta: '2026-10-16', fecha: '2027-01-10', creadoPor: 'Ana' }),
      cot({ id: 'P-0010', fecha: '', periodo: 'marzo 2027', creadoPor: 'Ana' }),
      cot({ id: 'P-0002', fecha: '2026-11-22', creadoPor: 'Ana', cliente: 'Zapata' }),
      cot({ id: 'P-0001', estado: 'Ganada', idReserva: 'MANUAL-9', fecha: '2026-12-05', creadoPor: 'Ana' }),
      cot({ id: 'P-0011', fecha: '2026-11-22', creadoPor: 'Zoe', cliente: 'Álvarez' })
    ], ctx).map((p) => p.id).join();
    ok(orden === 'P-0011,P-0002,P-0001,P-0003,P-0010', `la lista va por fecha del evento, con el cliente (no el vendedor) entre iguales y lo sin día al final (${orden})`);
  }
  ok(L.vendedoresDe(ps).map((v) => v.id).join() === 'Daniela,Jorge', 'los vendedores salen de quién creó las cotizaciones');
}

console.log('\nDejar la base en cero para producción');
{
  const P = await import('./produccion.ts');
  const vacian = P.SE_VACIAN.map((p) => p.hoja);
  const conservan = P.SE_CONSERVAN.map((p) => p.hoja);
  ok(!vacian.some((h) => conservan.includes(h)), 'ninguna pestaña está en las dos listas');
  ok(['Trabajadores', 'Puestos', 'Usuarios', 'Config', 'Menús', 'Colaboradores', 'Vendedores'].every((h) => conservan.includes(h))
     && !['Trabajadores', 'Puestos', 'Usuarios', 'Config', 'Menús'].some((h) => vacian.includes(h)),
     'el equipo, las cuentas, la configuración y los productos nunca se vacían');
  ok(['Reservas', 'Presupuestos', 'Presupuesto Líneas', 'Clientes', 'Cobros', 'Turnos', 'Bitácora'].every((h) => vacian.includes(h)),
     'las reservas, las cotizaciones, los clientes, los cobros, los turnos y la bitácora se vacían');
  ok(vacian.includes('Ajustes sueltos'),
     'los ajustes fuera de turno se vacían: sin eso, los de prueba quedaban en el informe de cada trabajador');
  // **Ninguna pestaña del panel queda sin decidir** (2026-11-21): se recorren
  // todas las `HOJA_…` de `lib/` y cada una tiene que estar en una lista.
  {
    const fsP = await import('node:fs');
    const carpeta = new URL('.', import.meta.url);
    const pestanas = new Map<string, string>();
    for (const archivo of fsP.readdirSync(carpeta)) {
      if (!archivo.endsWith('.ts')) continue;
      const texto = fsP.readFileSync(new URL(archivo, carpeta), 'utf8');
      for (const m of texto.matchAll(/export const (HOJA_[A-Z_]+)\s*=\s*'([^']+)'/g)) pestanas.set(m[2], `${m[1]} (${archivo})`);
    }
    const sinDecidir = [...pestanas.keys()].filter((h) =>
      !vacian.includes(h) && !conservan.includes(h) && !P.FUERA_DE_LA_PLANILLA.includes(h) && !P.DE_PASO.includes(h)
      && !P.PROPIAS_DE_CADA_PLANILLA.includes(h));
    ok(pestanas.size >= 20 && sinDecidir.length === 0,
       'cada pestaña del panel está en "se vacía" o en "se conserva"'
       + (sinDecidir.length ? `: falta decidir ${sinDecidir.map((h) => pestanas.get(h)).join(', ')}` : ''));
  }
  ok(P.entornoDe('production') === 'produccion' && P.entornoDe('preview') === 'prueba' && P.entornoDe(undefined) === ''
     && P.entornoDe('development') === '',
     'dice si se está en producción o en una versión de prueba');
  ok(P.confirmado({ copia: true, palabra: 'borrar ' }) && !P.confirmado({ copia: false, palabra: 'BORRAR' })
     && !P.confirmado({ copia: true, palabra: 'BORRA' }) && !P.confirmado({ copia: 'true', palabra: 'BORRAR' })
     && !P.confirmado(null),
     'borrar exige la copia marcada y la palabra');
  ok(P.filasConDatos([['ID', 'Nombre'], ['1', 'Ana'], ['', ''], ['2', '']]) === 2 && P.filasConDatos([]) === 0,
     'las filas con datos no cuentan el encabezado ni las vacías');
  ok(P.tiendaDe('brasas-de-lo-pirque-development.myshopify.com').desarrollo && P.tiendaDe('').desarrollo
     && !P.tiendaDe('lo-pirque.myshopify.com').desarrollo,
     'avisa si Shopify sigue en la tienda de desarrollo');
  ok(P.idsConEvento(['1007', 'MANUAL-17', '1007', 'COT-3', ' 1008 ']).join() === '1007,1008',
     'los eventos de Calendar son los de las reservas de Shopify, sin repetir');
  ok(P.detalleDeLaLimpieza({ Reservas: 12, Clientes: 0, Bitácora: 40 }, 3) === 'Reservas 12 · Bitácora 40 · 3 eventos de Calendar'
     && P.detalleDeLaLimpieza({}, 0) === 'no había nada que borrar',
     'la bitácora dice qué se borró');
}

console.log('\nTraer los datos de producción a la prueba');
{
  const S = await import('./sincronizar.ts');
  const P = await import('./produccion.ts');
  const casa = S.pestanasACopiar(true).map((p) => p.hoja);
  const otra = S.pestanasACopiar(false).map((p) => p.hoja);
  ok(casa.length === P.SE_VACIAN.length + P.SE_CONSERVAN.length
     && [...P.SE_VACIAN, ...P.SE_CONSERVAN].every((p) => casa.includes(p.hoja)),
     'se traen todas las pestañas del panel: las que vacía y las que conserva la base en cero');
  ok(!P.DE_PASO.some((h) => casa.includes(h)) && !P.FUERA_DE_LA_PLANILLA.some((h) => casa.includes(h)),
     'no se tocan las pestañas de paso del importador ni los comentarios');
  ok(casa.includes('Usuarios') && !otra.includes('Usuarios') && otra.length === casa.length - 1,
     'las cuentas se traen en Lo Pirque; en otra empresa no, porque viven en la planilla de la casa');
  ok(S.bloqueoDe({ entorno: 'produccion', origen: 'real', destino: 'pruebas' }) === 'produccion'
     && S.bloqueoDe({ entorno: 'prueba', origen: ' ', destino: 'pruebas' }) === 'sinVariable'
     && S.bloqueoDe({ entorno: 'prueba', origen: 'real', destino: 'real' }) === 'misma'
     && S.bloqueoDe({ entorno: 'prueba', origen: 'real', destino: 'pruebas' }) === ''
     && S.bloqueoDe({ entorno: '', origen: 'real', destino: 'pruebas' }) === '',
     'no se trae en producción, sin la variable, ni de una planilla a sí misma');
  ok(S.pareceProduccion('BBDD Produccion') && S.pareceProduccion('AyC BBDD Producción') && S.pareceProduccion('PRODUCCIÓN')
     && !S.pareceProduccion('BBDD Prueba') && !S.pareceProduccion('Pruebas') && !S.pareceProduccion(''),
     'no se escribe en una planilla que se llama como la de producción');
  ok(S.textoDelBloqueo('destinoProduccion', 'BBDD Produccion').includes('«BBDD Produccion»')
     && S.textoDelBloqueo('sinVariable').includes('GOOGLE_SHEET_ID_PRODUCCION') && S.textoDelBloqueo('') === '',
     'cada bloqueo se dice en palabras');
  // La configuración: la carpeta de comprobantes de la prueba se queda.
  const prod = [['Clave', 'Valor'], ['cupo_normal', 120], ['drive_comprobantes', 'carpeta-real']];
  const conPrueba = S.conConfigDeLaPrueba(prod, [['Clave', 'Valor'], ['cupo_normal', '80'], ['drive_comprobantes', 'carpeta-prueba']]);
  ok(JSON.stringify(conPrueba) === JSON.stringify([['Clave', 'Valor'], ['cupo_normal', 120], ['drive_comprobantes', 'carpeta-prueba']])
     && prod[2][1] === 'carpeta-real',
     'se trae la configuración de producción, menos la carpeta de comprobantes de la prueba (sin tocar lo leído)');
  ok(JSON.stringify(S.conConfigDeLaPrueba(prod, [['Clave', 'Valor'], ['drive_comprobantes', ' ']])) === JSON.stringify(prod)
     && JSON.stringify(S.conConfigDeLaPrueba(prod, null)) === JSON.stringify(prod),
     'si la prueba no tenía carpeta, queda la de producción');
  ok(JSON.stringify(S.conConfigDeLaPrueba([['Clave', 'Valor'], ['cupo_normal', 120]], [['Valor', 'Clave'], ['carpeta-prueba', 'Drive_Comprobantes']]))
       === JSON.stringify([['Clave', 'Valor'], ['cupo_normal', 120], ['drive_comprobantes', 'carpeta-prueba']]),
     'la clave se agrega si producción no la tiene, y las columnas se leen por nombre');
  const leidas = new Map<string, (string | number | boolean)[][] | null>([
    ['Reservas', [['ID Orden', 'Personas'], ['1007', 4], ['MANUAL-1', 2]]],
    ['Config', prod],
    ['Caja chica', null],
    ['Notas', null]
  ]);
  const plan = S.planDeCopia(['Reservas', 'Config', 'Caja chica', 'Notas'], leidas, new Set(['Reservas', 'Caja chica']),
    [['Clave', 'Valor'], ['drive_comprobantes', 'carpeta-prueba']]);
  ok(plan.copiar.map((c) => c.hoja).join() === 'Reservas,Config' && plan.vaciar.join() === 'Caja chica'
     && plan.copiar[1].filas[2][1] === 'carpeta-prueba' && plan.copiar[0].filas[1][1] === 4,
     'se copia lo que producción tiene, con su tipo; lo que no tiene, en la prueba queda vacío; lo que ninguna tiene, nada');
  ok(S.filasConAlgo([['A'], ['x'], [''], [0]]) === 2 && S.filasConAlgo(null) === null && S.filasConAlgo([]) === 0,
     'cuenta las filas con algo, sin el encabezado; un cero es algo');
  ok(JSON.stringify(S.tamanoDe([['a', 'b'], ['c', 'd', 'e']])) === JSON.stringify({ filas: 2, columnas: 3 }),
     'mide cuántas filas y columnas ocupa una pestaña');
  {
    const larga = { hoja: 'Bitácora', filas: Array.from({ length: 4500 }, (_, i) => [`fila ${i}`]) };
    const corta = { hoja: 'Puestos', filas: [['Puesto'], ['Garzón']] };
    const juntos = S.enPedidos([larga, corta]);
    const trozos = juntos.flat();
    ok(juntos.length === 1 && trozos.map((t) => `${t.hoja}@${t.desde}:${t.filas.length}`).join()
         === 'Bitácora@1:2000,Bitácora@2001:2000,Bitácora@4001:500,Puestos@1:2',
       'una pestaña larga va en pedazos de 2.000 filas que siguen donde quedó el anterior');
    const chicos = S.enPedidos([larga, corta], 30_000);
    ok(chicos.length > 1 && chicos.flat().length === trozos.length && chicos.every((p) => p.length >= 1),
       'los pedazos se reparten en varios pedidos si no caben en uno, sin perder ninguno');
    ok(S.enPedidos([]).length === 0, 'sin nada que escribir, ningún pedido');
  }
  ok(S.detalleDeLaCopia('BBDD Produccion', plan) === 'desde «BBDD Produccion» · Reservas 2 · Config 2 · vacías: Caja chica',
     'la bitácora dice desde qué planilla y cuántas filas de cada pestaña');
}

console.log('\nImportar del CRM');
{
  const I = await import('./importar.ts');
  const M = await import('./menus.ts');
  const usuarios = [
    { nombre: 'Carla Rojas', usuario: 'carla', activo: true },
    { nombre: 'Bruno Díaz', usuario: 'bdiaz', activo: true },
    { nombre: 'Bruno Soto', usuario: 'bsoto', activo: true },
    { nombre: 'Elsa Mora', usuario: 'elsa', activo: false }
  ];
  ok(I.cuentaDelVendedor('carla rojas', usuarios) === 'carla' && I.cuentaDelVendedor('Carla', usuarios) === 'carla',
     'el vendedor calza por su nombre completo, o por su primer nombre si es de una sola cuenta');
  ok(I.cuentaDelVendedor('Bruno', usuarios) === '' && I.cuentaDelVendedor('Elsa Mora', usuarios) === '' && I.cuentaDelVendedor('', usuarios) === '',
     'con dos Bruno no se adivina; una cuenta apagada no calza; sin nombre, sin cuenta');
  {
    const conApodos = [...usuarios,
      { nombre: 'Nacho', usuario: 'nacho', activo: true },
      { nombre: 'Pame Lagos', usuario: 'pame', activo: true },
      { nombre: 'Pa', usuario: 'pa', activo: true }];
    ok(I.cuentaDelVendedor('Ignacio Lagos', conApodos) === '' && I.cuentaDelVendedor('Nachomar Vera', conApodos) === 'nacho',
       'un apodo calza solo si es el comienzo de una palabra del nombre');
    ok(I.cuentaDelVendedor('Pamela Lagos', conApodos) === 'pame' && I.cuentaDelVendedor('Pamela Vera', conApodos) === '',
       'el apodo con apellido calza con el nombre completo, y no con otro apellido; dos letras no bastan');
    ok(I.cuentaDelVendedor('Brunilda Díaz', conApodos) === '',
       'un nombre parecido a dos cuentas no calza por apodo con ninguna que no empiece igual');
  }
  ok(JSON.stringify(I.productosDeLaCelda('Lo Pirque | 80 | 50.000 | + IVA\n\nArriendo del recinto | 1 | $1.500.000\n| 3 | 2'))
       === JSON.stringify([{ concepto: 'Lo Pirque', cantidad: 80, precio: 50000, ivaIncluido: false },
                           { concepto: 'Arriendo del recinto', cantidad: 1, precio: 1500000, ivaIncluido: true }]),
     'los productos de una celda: uno por renglón, con su cantidad, su precio y si es más IVA');

  const encC = ['Ref', 'Nombre', 'Teléfono', 'Correo', 'Empresa del cliente', 'Vendedor', 'Notas', 'Etapa (CRM)'];
  const encQ = ['Ref', 'Ref cliente', 'Estado', 'Fecha del evento', 'Periodo', 'Invitados', 'Tipo de evento', 'Vendedor', 'Notas', 'Productos'];
  const filasClientes = [encC,
    ['CRM-0001', 'Ana Prueba', 'tel: +56 9 5111 2233', 'ANA@ejemplo.cl ', '', 'Carla Rojas', 'Del CRM: Matrimonio', 'Contactado'],
    ['CRM-0002', 'Beto Prueba', '', 'beto@ejemplo.cl', '', 'Bruno', '', 'Cotizado'],
    ['CRM-0003', 'Sin Contacto', '', '', '', 'Carla Rojas', '', 'Nuevo'],
    ['CRM-0004', 'Ya Estaba', '951112299', '', '', 'Carla Rojas', '', 'Ganado'],
    ['CRM-0005', 'Ana Repetida', '', 'ana@ejemplo.cl', '', 'Carla Rojas', '', 'Nuevo']];
  const filasCotizaciones = [encQ,
    ['CRM-0001-a', 'CRM-0001', 'candidato', '2027-03-14', '', '120', 'Matrimonio', 'Carla Rojas', 'Del CRM (CRM-0001-a): etapa Contactado', ''],
    ['CRM-0002-a', 'CRM-0002', 'Borrador', '', 'entre el 01-02-2027 y el 28-02-2027', '80 pers.', 'Empresa', 'Bruno', 'Cotizado en el CRM', 'Lo Pirque | 80 | 50000 | + IVA\nTaller de quesos | 1 | 90000 | + IVA'],
    ['CRM-0004-a', 'CRM-0004', 'Enviada', '2027-01-10', '', '50', 'Empresa', 'Carla Rojas', '', ''],
    ['CRM-0004-b', 'CRM-0004', 'Borrador', '2026-10-01', '', '50', 'Empresa', 'Carla Rojas', '', ''],
    ['CRM-0003-a', 'CRM-0003', 'Candidato', '2027-05-01', '', '30', 'Otro', 'Carla Rojas', '', ''],
    ['CRM-0004-c', 'CRM-0004', 'Candidato', '', '', '50', 'Empresa', 'Carla Rojas', '', ''],
    ['CRM-0004-d', 'CRM-0004', 'Candidato', '2027-06-01', '', '40', 'Empresa', 'Carla Rojas', 'ya vino antes', '']];
  const yaHay = { id: 'C-0007', nombre: 'Ya Estaba', empresa: '', rut: '', domicilio: '', giro: '', telefono: '+56 9 5111 2299', correo: '', notas: '', creadoPor: 'carla', creado: '', fila: 2 };
  let n = 0;
  type Dia = { fecha: string; estado: string; capacidad: number };
  const base = { filasClientes, filasCotizaciones, clientes: [yaHay],
    presupuestos: [] as { id: string; notas: string; estado: string; idReserva: string }[], usuarios,
    menus: M.POR_DEFECTO_MENUS, fechas: [] as Dia[], reservas: [] as import('./tipos.ts').Reserva[],
    cfg: { cupoNormal: 60, horaApertura: '13:00' }, quien: 'admin',
    hoy: '2026-11-21', cuando: '2026-11-21 18:30', ahora: 1795000000000, nuevoToken: () => `tok${++n}` };
  const plan = I.planDeImportacion(base);
  ok(plan.fichas.length === 2 && plan.fichas[0].id === 'C-0008' && plan.fichas[1].id === 'C-0009' && plan.fichasQueYaEstaban === 1,
     'entran las fichas nuevas con ids correlativos, y la que ya estaba (mismo teléfono) no se duplica');
  ok(plan.fichas[0].telefono === '+56 9 5111 2233' && plan.fichas[0].correo === 'ana@ejemplo.cl' && plan.fichas[0].creadoPor === 'Carla Rojas'
     && plan.fichas[1].creadoPor === '',
     'la ficha queda con el teléfono y el correo ordenados y a nombre de la cuenta de su vendedor; "Bruno" no calza con una sola cuenta');
  ok(plan.problemas.some((x) => x.includes('Importar clientes, fila 4') && x.includes('teléfono o un correo'))
     && plan.problemas.some((x) => x.includes('Importar clientes, fila 6') && x.includes('repite')),
     'una fila sin teléfono ni correo no entra, y una que repite el correo de otra se avisa: con el número de la fila');
  ok(!plan.problemas.some((x) => /Ana|Beto|ejemplo\.cl|5111/.test(x)), 'los avisos no llevan nombres, teléfonos ni correos');
  ok(plan.cotizaciones.length === 3 && plan.candidatos === 2 && plan.borradores === 1,
     'entran un candidato con día, un borrador con periodo y un candidato del cliente que ya estaba');
  const [cand, borr, deYa] = plan.cotizaciones;
  ok(cand.estado === 'Candidato' && cand.fecha === '2027-03-14' && cand.idCliente === 'C-0008' && cand.invitados === 120
     && cand.creadoPor === 'Carla Rojas' && cand.token === 'tok1' && cand.id === 'PRE-1795000000000' && cand.validoHasta === '' && cand.enviada === '',
     'el candidato: su día, su ficha, su vendedor, su token; sin mandar y sin vigencia');
  ok(borr.estado === 'Borrador' && borr.fecha === '' && borr.periodo.startsWith('entre el') && borr.invitados === 80
     && borr.notas.endsWith('(CRM-0002-a)') && borr.id === 'PRE-1795000000001',
     'el borrador sin día lleva su periodo, y la referencia de su fila queda en la nota');
  ok(deYa.idCliente === 'C-0007' && deYa.notas === 'ya vino antes (CRM-0004-d)', 'la cotización de un cliente que ya estaba se cuelga de su ficha');
  const lb = plan.lineas.filter((l) => l.presupuesto === borr.id);
  ok(lb.length === 2 && lb[0].concepto === 'Lo Pirque' && lb[0].cantidad === 80 && lb[0].precio === 50000 && lb[0].ivaIncluido === false
     && lb[0].personas === 80 && lb[1].personas === 0,
     'sus productos entran como líneas: el menú suma personas, lo demás no');
  ok(plan.sinCatalogo.length === 1 && plan.sinCatalogo[0].concepto === 'Taller de quesos',
     'un producto que no está en Productos entra como línea libre, y se avisa');
  ok(plan.problemas.some((x) => x.includes('fila 4') && x.includes('"Enviada"')) && plan.problemas.some((x) => x.includes('fila 5') && x.includes('ya pasó'))
     && plan.problemas.some((x) => x.includes('fila 6') && x.includes('no entró')) && plan.problemas.some((x) => x.includes('fila 7') && x.includes('ni periodo')),
     'no entran: una Enviada (nunca se importa como mandada), una fecha pasada, una cotización sin su cliente, una sin fecha ni periodo');
  ok(plan.ganadas.length === 0, 'sin filas ganadas no se toca ningún cupo');
  ok(plan.vendedores[0].nombre === 'Carla Rojas' && plan.vendedores[0].usuario === 'carla' && plan.vendedores[0].fichas === 1 && plan.vendedores[0].cotizaciones === 2
     && plan.vendedores[1].usuario === '',
     'la vista previa dice qué cuenta calzó con cada vendedor, y cuál quedó sin cuenta');
  // Correrlo de nuevo, con lo importado ya en el panel: no duplica nada.
  const otra = I.planDeImportacion({ ...base, clientes: [yaHay, ...plan.fichas.map((c, i) => ({ ...c, fila: 3 + i }))],
    presupuestos: plan.cotizaciones.map((p) => ({ id: p.id, notas: p.notas, estado: p.estado, idReserva: '' })) });
  ok(otra.fichas.length === 0 && otra.cotizaciones.length === 0 && otra.fichasQueYaEstaban === 4 && otra.cotizacionesQueYaEstaban === 3,
     'apretarlo dos veces no duplica: las fichas calzan por contacto y las cotizaciones por su referencia');
  ok(I.planDeImportacion({ ...base, filasClientes: [['Nombre', 'Correo'], ['Ana', 'a@b.cl']], filasCotizaciones: [] }).problemas[0].includes('faltan las columnas'),
     'una pestaña sin sus columnas no se adivina: se dice cuáles faltan');
  ok(I.detalleDeLaImportacion(plan) === '2 fichas · 2 candidatos · 1 borrador', 'la bitácora dice cuánto entró, sin nombres');

  // --- Una ganada del CRM entra ganada: con su reserva, y tomando cupo.
  const res = (x: Partial<import('./tipos.ts').Reserva>) => ({ id: 'R', fila: 2, fecha: '2026-12-05', nombre: 'Otro', email: '', telefono: '',
    menu: '', personas: 0, monto: 0, tipoPago: '', estadoPago: 'pending', asistencia: '', creada: '', ...x }) as import('./tipos.ts').Reserva;
  const conGanadas = { ...base,
    filasClientes: [encC, ['CRM-0001', 'Ana Prueba', '+56951112233', 'ana@ejemplo.cl', '', 'Carla Rojas', '', 'Ganado'],
                          ['CRM-0002', 'Beto Prueba', '', 'beto@ejemplo.cl', '', 'Bruno', '', 'Ganado']],
    filasCotizaciones: [encQ,
      ['CRM-0001-a', 'CRM-0001', 'Ganada', '2026-12-18', '', '80', 'Empresa', 'Carla Rojas', 'Ganada en el CRM', 'Lo Pirque | 76 | 50000 | + IVA\nNiños | 4 | 19000\nArriendo del recinto | 1 | 1500000 | + IVA'],
      ['CRM-0002-a', 'CRM-0002', 'ganada', '2026-12-05', '', '30', 'Otro', 'Bruno', '', ''],
      ['CRM-0002-b', 'CRM-0002', 'Ganada', '2026-12-05', '', '40', 'Otro', 'Bruno', '', ''],
      ['CRM-0002-c', 'CRM-0002', 'Ganada', '', 'diciembre', '40', 'Otro', 'Bruno', '', ''],
      ['CRM-0002-d', 'CRM-0002', 'Ganada', '2026-12-12', '', '', 'Otro', 'Bruno', '', 'Arriendo del recinto | 1 | 1500000 | + IVA'],
      ['CRM-0002-e', 'CRM-0002', 'Ganada', '2026-12-13', '', '20', 'Otro', 'Bruno', '', '']],
    clientes: [],
    fechas: [{ fecha: '2026-12-05', estado: 'Abierta', capacidad: 60 }, { fecha: '2026-12-13', estado: 'Privada exclusiva', capacidad: 60 }],
    reservas: [res({ fecha: '2026-12-05', personas: 10 }), res({ fecha: '2026-12-05', personas: 99, estadoPago: 'cancelled' }),
               res({ fecha: '2026-12-13', personas: 50 })] };
  const pg = I.planDeImportacion(conGanadas);
  ok(pg.ganadas.length === 3 && pg.borradores === 0 && pg.cotizaciones.length === 3 && pg.cotizaciones.every((p) => p.estado === 'Borrador' && !p.idReserva),
     'las ganadas se escriben primero como borrador, sin reserva: se ganan después, una por una');
  const [g1, g2, g3] = pg.ganadas;
  const [d5, d18] = pg.dias;
  ok(pg.dias.length === 2 && d18.fecha === '2026-12-18' && d18.personas === 80 && d18.ganadas === 1 && d18.dia === 'crea' && d18.capacidad === 60 && d18.sobre === 20,
     'un día que no existe se crea privado con el cupo de siempre, y se dice cuánta gente queda sobre ese cupo');
  ok(g1.reserva.menu.includes('76') && g1.reserva.menu.includes('Lo Pirque') && !/Arriendo/.test(g1.reserva.menu)
     && g1.reserva.monto === Math.round(76 * 50000 * 1.19) + 4 * 19000 + Math.round(1500000 * 1.19)
     && g1.reserva.estadoPago === 'pending' && g1.reserva.anotadaPor === 'Carla Rojas' && g1.reserva.nombre === 'Ana Prueba'
     && g1.reserva.notaPago === `De la cotización N° ${g1.id.slice(-6)}`,
     'su reserva es la de Marcar ganada: el total negociado, al menú solo la gente, por pagar, a nombre de su vendedor');
  ok(g2.fecha === '2026-12-05' && g2.personas === 30 && g2.reserva.anotadaPor === 'admin' && g3.personas === 40,
     'sin menús la gente son los invitados; sin cuenta del vendedor queda a nombre de quien importa');
  ok(d5.fecha === '2026-12-05' && d5.ganadas === 2 && d5.personas === 70 && d5.libres === 50 && d5.sobre === 20 && d5.dia === '',
     'en un día abierto cuenta lo ya tomado (sin las canceladas), y dos ganadas el mismo día se suman: avisa el sobrecupo');
  ok(pg.problemas.some((x) => x.includes('fila 5') && x.includes('día exacto')) && pg.problemas.some((x) => x.includes('fila 6') && x.includes('cuánta gente'))
     && pg.problemas.some((x) => x.includes('fila 7') && x.includes('exclusiva')) && pg.problemas.length === 3,
     'una ganada no entra sin su día, sin gente, o en un día arrendado en exclusiva a otro');
  ok(I.detalleDeLaImportacion(pg) === '2 fichas · 0 candidatos · 0 borradores · 3 ganadas', 'la bitácora cuenta las ganadas');
  // Se cortó después de escribirla: al volver a importar, se dice dónde terminarla.
  const aMedias = I.planDeImportacion({ ...conGanadas,
    presupuestos: [{ id: g1.id, notas: 'Ganada en el CRM (CRM-0001-a)', estado: 'Borrador', idReserva: '' },
                   { id: g2.id, notas: '(CRM-0002-a)', estado: 'Ganada', idReserva: 'MANUAL-1' }] });
  ok(aMedias.ganadas.length === 1 && aMedias.cotizacionesQueYaEstaban === 2
     && aMedias.problemas.filter((x) => x.includes('Marcar ganada')).length === 1 && aMedias.problemas.some((x) => x.includes('fila 2') && x.includes('Marcar ganada')),
     'una ganada que quedó a medias no se duplica ni se salta callada: se nombra, y la que sí se ganó no');

  // --- Un producto del CRM que en el catálogo se llama un poco distinto.
  const cat = [...M.POR_DEFECTO_MENUS.map((m) => ({ ...m, cotizacion: true })),
    M.nuevoProducto({ nombre: 'Arriendo', tipo: 'Arriendo', cotizacion: true, cobro: 'Monto fijo' }),
    M.nuevoProducto({ nombre: 'Desayuno', tipo: 'Extra', cotizacion: true }),
    M.nuevoProducto({ nombre: 'Barra abierta', tipo: 'Extra', cotizacion: true })];
  ok(I.productoParecido('Arriendo del recinto', cat)?.nombre === 'Arriendo' && I.productoParecido('Desayuno de campo', cat)?.nombre === 'Desayuno'
     && I.productoParecido('Brasas', cat)?.nombre === 'A Brasas abiertas' && I.productoParecido('lo pirque', cat)?.nombre === 'Lo Pirque',
     'un nombre dentro del otro calza: Arriendo del recinto con Arriendo, Desayuno de campo con Desayuno, Brasas con A Brasas abiertas');
  ok(I.productoParecido('Taller de Quesos', [...cat, M.nuevoProducto({ nombre: 'Taller de queso', tipo: 'Extra', cotizacion: true })])?.nombre === 'Taller de queso'
     && I.productoParecido('Karting & Paintball', [...cat, M.nuevoProducto({ nombre: 'Karting', tipo: 'Extra', cotizacion: true })])?.nombre === 'Karting',
     'el plural y un "&" no impiden calzar');
  ok(I.productoParecido('Barra abierta liquidos sin alcohol', cat) === undefined && I.productoParecido('Taller de quesos', cat) === undefined
     && I.productoParecido('Menú personalizado', cat) === undefined && I.productoParecido('', cat) === undefined,
     'no calza lo que cambia con un "sin", lo que no se parece a nada, ni un nombre vacío');
  const dosArriendos = [...M.POR_DEFECTO_MENUS, M.nuevoProducto({ nombre: 'Arriendo fin de semana', tipo: 'Arriendo', cotizacion: true }),
    M.nuevoProducto({ nombre: 'Arriendo día de semana', tipo: 'Arriendo', cotizacion: true })];
  ok(I.productoParecido('Arriendo del recinto', dosArriendos) === undefined && I.productoParecido('Arriendo', dosArriendos) === undefined,
     'con dos arriendos en el catálogo no se adivina cuál');
  const otroNombre = [...M.POR_DEFECTO_MENUS, M.nuevoProducto({ nombre: 'Recinto completo', tipo: 'Arriendo', cotizacion: true }),
    M.nuevoProducto({ nombre: 'Desayuno', tipo: 'Extra', cotizacion: true, activo: false })];
  ok(I.productoParecido('Arriendo local', otroNombre)?.nombre === 'Recinto completo' && I.productoParecido('Desayuno de campo', otroNombre) === undefined,
     'un arriendo es el único producto de tipo Arriendo, se llame como se llame; un producto desactivado no calza');
  const pe = I.planDeImportacion({ ...base, menus: cat,
    filasClientes: [encC, ['CRM-0001', 'Ana Prueba', '+56951112233', '', '', 'Carla Rojas', '', '']],
    filasCotizaciones: [encQ, ['CRM-0001-a', 'CRM-0001', 'Borrador', '2027-03-14', '', '10', 'Empresa', 'Carla Rojas', '',
      'Brasas | 10 | 70000 | + IVA\nDesayuno de campo | 10 | 8000 | + IVA\nArriendo local | 1 | 1500000 | + IVA\nTaller de quesos | 1 | 90000']] });
  ok(pe.lineas.map((l) => l.concepto).join() === 'A Brasas abiertas,Desayuno,Arriendo,Taller de quesos' && pe.lineas[0].personas === 10 && pe.lineas[2].cantidad === 1
     && pe.lineas[0].precio === 70000,
     'la línea queda con el nombre del producto del catálogo, con sus reglas (el menú suma personas) y con el precio del CRM');
  ok(pe.equivalencias.length === 3 && pe.equivalencias.some((q) => q.de === 'Brasas' && q.a === 'A Brasas abiertas' && q.veces === 1)
     && pe.sinCatalogo.length === 1 && pe.sinCatalogo[0].concepto === 'Taller de quesos',
     'la vista previa dice con qué producto calzó cada nombre distinto, y cuáles no calzaron con ninguno');

  // --- Las reservas del sitio viejo: anotadas de una vez, con su pago.
  const encR = ['Ref', 'Fecha', 'Nombre', 'Teléfono', 'Correo', 'Menú', 'Personas', 'Monto', 'Pago', 'Nota de pago', 'Comprado'];
  const conReservas = { ...base, filasClientes: [], filasCotizaciones: [],
    filasReservas: [encR,
      ['LP1001', '2026-11-28', 'Ana Prueba', '951112233', 'ANA@ejemplo.cl', '8 × tradiciones + 2 x niños', '10', '$390.000', 'Pagada', 'Pedido LP1001 del sitio viejo · Mercado Pago', '2026-11-08'],
      ['LP1002', '2026-11-28', 'Beto Prueba', '', 'beto@ejemplo.cl', '6 × Tradiciones', '', '264000', 'por pagar', '', ''],
      ['LP1003', '2026-12-04', 'Caro Prueba', '', '', '', '2', '88000', 'Por pagar', '', ''],
      ['LP1004', '2026-11-20', 'Pasada', '', '', '2 × Tradiciones', '2', '', 'Pagada', '', ''],
      ['LP1005', '2026-12-05', 'Sin Pago', '', '', '2 × Tradiciones', '2', '', 'Abonada', '', ''],
      ['', '2026-12-05', 'Sin Ref', '', '', '2 × Tradiciones', '2', '', 'Pagada', '', ''],
      ['LP1007', '2026-12-05', 'Sin Gente', '', '', '', '', '', 'Pagada', '', ''],
      ['LP1008', '2026-12-05', 'Descuadrada', '', '', '4 × Tradiciones + 1 × Pequeños', '4', '182000', 'Sin pagar', '', '']],
    fechas: [{ fecha: '2026-11-28', estado: 'Abierta', capacidad: 20 }],
    reservas: [res({ fecha: '2026-11-28', personas: 5 }), res({ fecha: '2026-12-12', personas: 3, notaPago: 'Pedido del sitio viejo (LP1009)' })] };
  const pr = I.planDeImportacion(conReservas);
  ok(pr.reservas.length === 4 && pr.fichas.length === 0 && pr.cotizaciones.length === 0, 'entran las reservas con día a futuro, aunque no haya nada del CRM');
  const [r1, r2, r3, r8] = pr.reservas;
  ok(r1.fecha === '2026-11-28' && r1.menu === '8 × Tradiciones + 2 × Niños' && r1.personas === 10 && r1.monto === 390000
     && r1.estadoPago === 'paid' && r1.tipoPago === '' && r1.email === 'ana@ejemplo.cl' && r1.telefono === '+56 9 5111 2233'
     && r1.notaPago === 'Pedido LP1001 del sitio viejo · Mercado Pago (LP1001)' && r1.anotadaPor === 'admin',
     'la reserva: su día, su menú con los nombres del catálogo, su monto, pagada, sin modalidad, y el número del pedido en la nota');
  ok(!!r1.pagoAnotado && r1.pagoAnotado.includes('admin') && !r1.pagoRevisado && !r2.pagoAnotado,
     'una pagada queda anotada a nombre de quien importa y SIN revisar: le llega a pagos. Una por pagar no lleva marca');
  ok(r2.estadoPago === 'pending' && r2.personas === 6 && r3.menu === '' && r3.personas === 2 && r8.personas === 5 && r8.estadoPago === 'pending',
     'la gente sale de los menús; sin menús, de la columna Personas. "Sin pagar" y "Por pagar" (la palabra de antes) se entienden igual');
  ok(pr.problemas.some((x) => x.includes('Importar reservas, fila 5') && x.includes('ya pasó')) && pr.problemas.some((x) => x.includes('fila 6') && x.includes('"Abonada"'))
     && pr.problemas.some((x) => x.includes('fila 7') && x.includes('Ref')) && pr.problemas.some((x) => x.includes('fila 8') && x.includes('cuánta gente'))
     && pr.problemas.some((x) => x.includes('fila 9') && x.includes('suman 5')) && !pr.problemas.some((x) => /Prueba|ejemplo\.cl|5111/.test(x)),
     'no entran una fecha pasada, un pago que no es Pagada o Sin pagar, una sin número de pedido ni una sin gente; una descuadrada entra y se avisa. Sin datos del cliente');
  ok(pr.dias.length === 3 && pr.dias[0].fecha === '2026-11-28' && pr.dias[0].reservas === 2 && pr.dias[0].personas === 16 && pr.dias[0].libres === 15 && pr.dias[0].sobre === 1
     && pr.dias[1].fecha === '2026-12-04' && pr.dias[1].dia === 'crea' && pr.dias[1].sobre === 0,
     'cada día dice cuánta gente toma, lo que tenía libre y si queda sobre el cupo; uno que no existe se crea privado');
  const otraVez = I.planDeImportacion({ ...conReservas,
    reservas: [...conReservas.reservas, ...pr.reservas.map((x, i) => ({ ...x, id: `MANUAL-${i}`, fila: 9 + i, creada: '' }) as import('./tipos.ts').Reserva)] });
  ok(otraVez.reservas.length === 0 && otraVez.reservasQueYaEstaban === 4 && otraVez.dias.length === 0,
     'apretarlo dos veces no duplica una reserva: calza por el número del pedido en su nota');
  ok(I.detalleDeLaImportacion(pr) === '0 fichas · 0 candidatos · 0 borradores · 4 reservas del sitio viejo', 'la bitácora cuenta las reservas');
  // Una ganada el mismo día que una reserva importada: la cuenta como lugar ya tomado.
  const juntas = I.planDeImportacion({ ...conGanadas, filasReservas: [encR, ['LP2001', '2026-12-05', 'Dani Prueba', '', '', '4 × Tradiciones', '', '', 'Pagada', '', '']] });
  ok(juntas.dias.find((d) => d.fecha === '2026-12-05')?.personas === 74 && juntas.dias.find((d) => d.fecha === '2026-12-05')?.reservas === 1,
     'las reservas y las ganadas de un mismo día se suman en la vista previa');
}

console.log('\nSubir el Excel para importar');
{
  const X = await import('./xlsx.ts');
  const I = await import('./importar.ts');
  const zlib = await import('node:zlib');
  /** Un zip mínimo, como el de un .xlsx: cada archivo guardado tal cual o comprimido. */
  const zip = (archivos: [string, string, boolean][]) => {
    const partes: Buffer[] = []; const indice: Buffer[] = []; let pos = 0;
    for (const [nombre, texto, comprimir] of archivos) {
      const crudo = Buffer.from(texto, 'utf8');
      const datos = comprimir ? zlib.deflateRawSync(crudo) : crudo;
      const n = Buffer.from(nombre, 'utf8');
      const local = Buffer.alloc(30);
      local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(comprimir ? 8 : 0, 8);
      local.writeUInt32LE(datos.length, 18); local.writeUInt32LE(crudo.length, 22); local.writeUInt16LE(n.length, 26);
      const central = Buffer.alloc(46);
      central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6);
      central.writeUInt16LE(comprimir ? 8 : 0, 10); central.writeUInt32LE(datos.length, 20); central.writeUInt32LE(crudo.length, 24);
      central.writeUInt16LE(n.length, 28); central.writeUInt32LE(pos, 42);
      partes.push(local, n, datos); indice.push(central, n);
      pos += 30 + n.length + datos.length;
    }
    const cd = Buffer.concat(indice);
    const fin = Buffer.alloc(22);
    fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(archivos.length, 8); fin.writeUInt16LE(archivos.length, 10);
    fin.writeUInt32LE(cd.length, 12); fin.writeUInt32LE(pos, 16);
    return new Uint8Array(Buffer.concat([...partes, cd, fin]));
  };
  const libro = zip([
    ['[Content_Types].xml', '<Types/>', false],
    ['xl/workbook.xml', '<workbook xmlns:r="x"><sheets><sheet name="Importar clientes" sheetId="1" r:id="rId1"/><sheet name="Otra &amp; más" sheetId="2" r:id="rId2"/></sheets></workbook>', true],
    ['xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId1" Type="t" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="t" Target="/xl/worksheets/sheet2.xml"/></Relationships>', false],
    ['xl/sharedStrings.xml', '<sst><si><t>Ref</t></si><si><t xml:space="preserve">Ana &amp; Cía </t></si><si><r><rPr><b/></rPr><t>Lo </t></r><r><t>Pirque</t></r><rPh><t>guía</t></rPh></si><si/></sst>', true],
    ['xl/worksheets/sheet1.xml', '<worksheet><cols><col min="1" max="1" width="9"/></cols><sheetData>'
      + '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="inlineStr"><is><t>Notas</t></is></c></row>'
      + '<row r="2" spans="1:4"><c r="A2" t="s"><v>1</v></c><c r="B2"><v>44000.0</v></c><c r="C2" s="3"/><c r="D2" t="str"><v>Lo Pirque | 80&#10;Niños | 4</v></c></row>'
      + '<row r="3"/>'
      + '<row r="5"><c r="B5" t="s"><v>2</v></c><c r="C5" t="b"><v>1</v></c><c r="D5" t="s"><v>3</v></c><c r="E5"><v>46361</v></c></row>'
      + '</sheetData></worksheet>', true],
    ['xl/worksheets/sheet2.xml', '<worksheet><sheetData><row><c><v>1</v></c><c><v>2</v></c></row></sheetData></worksheet>', false]
  ]);
  const hojas = await X.leerXlsx(libro);
  const h = hojas['Importar clientes'];
  ok(Object.keys(hojas).join() === 'Importar clientes,Otra & más' && h.length === 5,
     'lee las hojas de un .xlsx por su nombre, comprimidas o no');
  ok(h[0].join('|') === 'Ref||Notas' && h[1].join('|') === 'Ana & Cía |44000||Lo Pirque | 80\nNiños | 4' && h[2].length === 0 && h[3].length === 0
     && h[4].join('|') === '|Lo Pirque|TRUE||46361',
     'cada celda como texto: compartido, en línea, número, texto con formato, y los huecos en blanco');
  ok(hojas['Otra & más'][0].join() === '1,2', 'una hoja sin referencias en sus celdas se lee en orden');
  ok(Object.keys(await X.leerXlsx(libro, (n) => n === 'Importar clientes')).join() === 'Importar clientes',
     'con un filtro lee solo las hojas que hacen falta');
  let noEs = '';
  try { await X.leerXlsx(new TextEncoder().encode('esto no es un excel, es un texto cualquiera de prueba')); } catch (e) { noEs = (e as Error).message; }
  ok(noEs === X.NO_ES_XLSX, 'un archivo que no es un Excel se dice con palabras');

  ok(I.fechaDeCelda('2026-12-05') === '2026-12-05' && I.fechaDeCelda('05-12-2026') === '2026-12-05' && I.fechaDeCelda('5/12/2026') === '2026-12-05'
     && I.fechaDeCelda(' 2026-12-05 00:00:00') === '2026-12-05' && I.fechaDeCelda('45292') === '2024-01-01' && I.fechaDeCelda('diciembre') === 'diciembre'
     && I.fechaDeCelda('') === '',
     'una fecha se entiende escrita con el día primero o como número de Excel; lo que no es fecha queda tal cual');

  const sube = I.hojasParaSubir({ 'importar CLIENTES': [['Ref', 'Nombre'], ['CRM-1', ' Ana '], [], ['CRM-2', 'Beto'], ['', ''], []],
    'Importar reservas': [], 'Leer primero': [['hola']], 'Importar cotizaciones': 'nada' });
  ok(!('error' in sube) && Object.keys(sube.hojas).join() === 'Importar clientes' && sube.hojas['Importar clientes'].length === 4
     && sube.hojas['Importar clientes'][1][1] === 'Ana' && sube.filas['Importar clientes'] === 2,
     'de un Excel subido quedan solo las pestañas de importar, con las filas vacías del final afuera y las de entremedio en su lugar');
  const sinNada = I.hojasParaSubir({ Contactos: [['Nombre'], ['Ana']] });
  const sinRef = I.hojasParaSubir({ 'Importar clientes': [['Nombre'], ['Ana']] });
  const enorme = I.hojasParaSubir({ 'Importar clientes': Array.from({ length: 5002 }, () => ['Ref']) });
  ok('error' in sinNada && sinNada.error.includes('Importar-al-panel') && 'error' in sinRef && sinRef.error.includes('Ref')
     && 'error' in enorme && 'error' in I.hojasParaSubir(null) && !/Ana/.test(JSON.stringify([sinNada, sinRef])),
     'se rechaza un Excel sin esas pestañas, una pestaña sin su columna Ref y un archivo enorme, sin repetir datos');

  const M = await import('./menus.ts');
  const conFechas = I.planDeImportacion({
    filasClientes: [['Ref', 'Nombre', 'Teléfono', 'Correo', 'Empresa del cliente', 'Vendedor', 'Notas'], ['CRM-0001', 'Ana Prueba', '+56951112233', '', '', '', '']],
    filasCotizaciones: [['Ref', 'Ref cliente', 'Estado', 'Fecha del evento', 'Periodo', 'Invitados', 'Tipo de evento', 'Vendedor', 'Notas', 'Productos'],
      ['CRM-0001-a', 'CRM-0001', 'Candidato', '18-12-2026', '', '80', 'Empresa', '', '', ''],
      ['CRM-0001-b', 'CRM-0001', 'Candidato', '46375', '', '20', 'Empresa', '', '', '']],
    filasReservas: [['Ref', 'Fecha', 'Nombre', 'Teléfono', 'Correo', 'Menú', 'Personas', 'Monto', 'Pago', 'Nota de pago'],
      ['LP1', '5/12/2026', 'Beto Prueba', '', '', '2 × Tradiciones', '', '', 'Pagada', '']],
    clientes: [], presupuestos: [], usuarios: [], menus: M.POR_DEFECTO_MENUS, fechas: [], reservas: [],
    cfg: { cupoNormal: 60, horaApertura: '13:00' }, quien: 'admin', hoy: '2026-11-21', cuando: '2026-11-21 18:30', ahora: 1, nuevoToken: () => 't' });
  ok(conFechas.problemas.length === 0 && conFechas.cotizaciones[0].fecha === '2026-12-18' && conFechas.cotizaciones[1].fecha === '2026-12-19'
     && conFechas.reservas[0].fecha === '2026-12-05',
     'el plan acepta una fecha corregida a mano con el día primero, o guardada por Excel como número');
}

console.log('\nLos días de la regla se abren solos');
{
  const D = await import('./dias.ts');
  const A = await import('./auth.ts');
  const fsx = await import('node:fs');
  const cfg = { diasAbiertos: [6, 0], diasAFuturo: 10, cupoNormal: 60, horaApertura: '13:00' };
  // Miércoles 18: los fines de semana hasta el sábado 28, menos el 22 que ya tiene fila.
  ok(D.diasPorAbrir(['2026-11-22', '2026-11-25'], '2026-11-18', cfg).join() === '2026-11-21,2026-11-28',
     'abre los sábados y domingos de la ventana que no tienen fila, hasta el último día incluido');
  ok(D.diasPorAbrir(['2026-11-21 00:00:00'], '2026-11-18', cfg).join() === '2026-11-22,2026-11-28',
     'un día con fila no se toca, aunque la celda traiga la hora');
  ok(D.diasPorAbrir([], '2026-11-18', { ...cfg, cupoNormal: 0 }).length === 0,
     'sin cupo normal no abre nada');
  ok(D.diasPorAbrir([], '2026-11-20', { ...cfg, diasAbiertos: [5], diasAFuturo: 7 }).join() === '2026-11-20,2026-11-27',
     'sigue los días de Configuración, hoy incluido');
  const d = D.diaDeLaRegla('2026-11-21', cfg);
  ok(d.estado === 'Abierta' && d.capacidad === 60 && d.apertura === '13:00' && d.fecha === '2026-11-21',
     'nace público, con el cupo normal y la hora de apertura');
  ok(A.esTareaProgramada('/api/fechas/regla', 'Bearer s3cr3t', 's3cr3t')
     && !A.esTareaProgramada('/api/fechas/regla', 'Bearer otro', 's3cr3t')
     && !A.esTareaProgramada('/api/fechas/regla', 'Bearer ', '')
     && !A.esTareaProgramada('/api/reservas', 'Bearer s3cr3t', 's3cr3t'),
     'el middleware deja pasar solo las tareas diarias, y solo con su secreto');
  const vercel = JSON.parse(fsx.readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  const rutas = (vercel.crons ?? []).map((c: { path: string }) => c.path).sort().join();
  ok(rutas === [...A.TAREAS_PROGRAMADAS].sort().join(),
     'las tareas de vercel.json son las que el middleware deja pasar');
}

console.log('\nLas estadísticas de reservas');
{
  const E = await import('./estadisticas.ts');
  type F = import('./estadisticas.ts').FilaEst;
  const f = (x: Partial<F>): F => ({ fecha: '2026-11-14', reservadaEl: '', origen: 'directo', ocupa: true, personas: 0,
    asistencia: '', faltaron: 0, monto: null, pagado: 0, valorFinal: null, menus: [], ...x });
  const filas: F[] = [
    f({ fecha: '2026-11-14', reservadaEl: '2026-11-10', personas: 4, asistencia: 'si', monto: 176000, pagado: 176000, valorFinal: 200000, menus: [{ menu: 'Tradiciones', cantidad: 4 }] }),
    f({ fecha: '2026-11-14', reservadaEl: '2026-11-14', origen: 'soloReserva', personas: 2, asistencia: 'no', monto: 98000, menus: [{ menu: 'Tradiciones', cantidad: 2 }] }),
    f({ fecha: '2026-11-15', reservadaEl: '2026-10-01', origen: 'mano', personas: 6, asistencia: 'si', faltaron: 2, menus: [{ menu: 'A Brasas abiertas', cantidad: 6 }] }),
    f({ fecha: '2026-11-15', reservadaEl: '2026-11-01', origen: 'cotizacion', personas: 40, monto: 2000000, pagado: 600000, menus: [{ menu: 'Tradiciones', cantidad: 40 }] }),
    f({ fecha: '2026-11-15', reservadaEl: '2026-11-12', ocupa: false, personas: 3, monto: 132000 }),
    f({ fecha: '2026-11-21', reservadaEl: '2026-11-18', personas: 5, monto: 220000, pagado: 220000 }),
    f({ fecha: '2026-10-17', reservadaEl: '2026-10-01', personas: 10, asistencia: 'si', monto: 440000, pagado: 440000 })
  ];
  const dias = [
    { fecha: '2026-11-14', cupo: 60, abierto: true }, { fecha: '2026-11-15', cupo: 60, abierto: true },
    { fecha: '2026-11-21', cupo: 60, abierto: true }, { fecha: '2026-11-22', cupo: 60, abierto: true },
    { fecha: '2026-11-28', cupo: 60, abierto: false }, { fecha: '2026-10-17', cupo: 60, abierto: true }
  ];
  const nov = E.rangoDe('mes', '2026-11-20');
  const o = { base: 'visita' as const, tipo: 'todo' as const, hoy: '2026-11-20' };
  const r = E.resumen(filas, dias, nov, o);
  ok(nov.desde === '2026-11-01' && nov.hasta === '2026-11-30' && r.reservas === 5 && r.personas === 57,
     'las reservas y las personas del mes, sin las canceladas');
  ok(r.ocupacion?.cupo === 240 && r.ocupacion?.pct === 24 && r.grupo === 11.4,
     'la ocupación cuenta el cupo de los días que reciben gente (no el cerrado), y el grupo promedio va con un decimal');
  ok(r.noShow.marcadas === 3 && r.noShow.noVino === 1 && r.noShow.pct === 33 && r.noShow.personas === 2 && r.noShow.sinMarcar === 1,
     'el no-show sale de las marcadas de días que ya pasaron, y las sin marcar se cuentan aparte');
  ok(r.llegaronMenos.reservas === 1 && r.llegaronMenos.personas === 2, 'llegaron menos: la gente que faltó en las que vinieron');
  ok(r.canceladas.reservas === 1 && r.canceladas.pct === 17 && r.canceladas.personas === 3, 'las cancelaciones, sobre todas las del periodo');
  ok(r.plata.total === 2494000 && r.plata.pagado === 996000 && r.plata.porCobrar === 1498000
     && r.plata.porReserva === 623500 && r.plata.porPersona === 48902 && r.plata.sinMonto === 1,
     'la plata: total, pagado (con lo abonado), por cobrar y los promedios de las que tienen monto');
  ok(r.cuentaFinal.mesas === 1 && r.cuentaFinal.porPersona === 50000 && r.cuentaFinal.deMasPorPersona === 6000,
     'la cuenta final por persona y cuánto más que lo reservado');
  ok(r.origen.map((x) => `${x.id}:${x.reservas}:${x.personas}`).join() === 'directo:2:9,soloReserva:1:2,mano:1:6,cotizacion:1:40',
     'de dónde vienen, en su orden');
  ok(r.menus.map((m) => `${m.menu}:${m.cantidad}`).join() === 'Tradiciones:46,A Brasas abiertas:6', 'los menús, de más a menos');
  ok(r.anticipacion.tramos.map((t) => t.reservas).join() === '1,2,1,1' && r.anticipacion.mediana === 4,
     'la anticipación en tramos y su mediana');
  ok(r.porDia.map((d) => `${d.nombre}:${d.dias}:${d.promedio}`).join() === 'Sábado:2:6,Domingo:2:23',
     'por día de la semana: personas promedio por día que recibió gente, de lunes a domingo');
  ok(r.serie.map((x) => `${x.clave.slice(8)}:${x.personas}/${x.cupo}`).join() === '14:6/60,15:46/60,21:5/60,22:0/60' && !r.serieSemanal,
     'la serie por día: los días que reciben gente, con su cupo');
  const sho = E.resumen(filas, dias, nov, { ...o, tipo: 'shopify' });
  const man = E.resumen(filas, dias, nov, { ...o, tipo: 'mano' });
  const cot = E.resumen(filas, dias, nov, { ...o, tipo: 'cotizacion' });
  ok(sho.reservas === 3 && sho.personas === 11 && man.reservas === 1 && man.personas === 6
     && cot.reservas === 1 && cot.personas === 40,
     'Shopify son sus dos modalidades; a mano y cotización, cada una lo suyo');
  ok(E.origenDeReserva({ id: '6512345678901' }, false) === 'shopify' && E.origenDeReserva({ id: 'MANUAL-1' }, false) === 'mano'
     && E.origenDeReserva({ id: 'MANUAL-1' }, true) === 'cotizacion',
     'de dónde viene una reserva del panel: cotización, Shopify por su número, o a mano');
  const res = E.resumen(filas, dias, nov, { ...o, base: 'reservada' });
  ok(res.reservas === 4 && res.ocupacion === null, 'por fecha en que se reservó cuenta otras reservas, y la ocupación no aplica');
  const oct = E.resumen(filas, dias, E.anteriorDe('mes', nov), o);
  ok(oct.reservas === 1 && E.cambio(r.reservas, oct.reservas)?.texto === '▲ 400%', 'el mes se compara con el mes anterior');
  ok(E.rangoDe('semana', '2026-11-20').desde === '2026-11-16' && E.rangoDe('semana', '2026-11-20').hasta === '2026-11-22'
     && E.rangoDe('mes', '2026-02-10').hasta === '2026-02-28'
     && E.moverRango('dia', { desde: '2026-11-20', hasta: '2026-11-20' }, 1).desde === '2026-11-21'
     && E.anteriorDe('personalizado', { desde: '2026-11-10', hasta: '2026-11-19' }).desde === '2026-10-31'
     && E.largoDe({ desde: '2026-11-10', hasta: '2026-11-19' }) === 10,
     'los periodos: semana de lunes a domingo, mes entero, y el anterior del mismo largo');
  ok(E.rangoPersonalizado('2026-11-20', '2026-11-10')?.desde === '2026-11-10'
     && E.largoDe(E.rangoPersonalizado('2020-01-01', '2026-01-01')!) === 731 && E.rangoPersonalizado('ayer', '2026-11-10') === null,
     'un rango a mano se ordena, tiene tope de dos años y lo que no es fecha no se acepta');
  ok(E.cambio(15, 10, true)?.texto === '▲ 5 puntos' && E.cambio(10, 10)?.sentido === 'igual' && E.cambio(5, 0) === null
     && E.cambio(null, 3) === null && E.cambio(9, 10)?.texto === '▼ 10%',
     'la comparación: % para números, puntos para tasas, nada si no hay con qué comparar');
  const largo = E.resumen(filas, dias, { desde: '2026-09-01', hasta: '2026-12-31' }, o);
  ok(largo.serieSemanal && largo.serie.every((x) => E.rangoDe('semana', x.clave).desde === x.clave),
     'en un periodo de más de dos meses la serie va por semana');
}

console.log('\nLa boleta: bruto, neto y lo que falta boletear');
{
  const B = await import('./boletas.ts');
  const R = await import('./remuneraciones.ts');
  ok(B.retencionDelAno('2026-11-20') === 1525 && B.retencionDelAno('2027-01-02') === 1600
     && B.retencionDelAno('2028-06-01') === 1700 && B.retencionDelAno('2031-01-01') === 1700
     && B.tasaEnTexto(1525) === '15,25%' && B.tasaEnTexto(1600) === '16%',
     'la retención de la Ley 21.133: 15,25% en 2026, 16% en 2027, 17% desde 2028');
  ok(B.fechaDeEmision('2026-12-31', '2027-01-05') === '2027-01-05' && B.fechaDeEmision('2026-11-30', '2026-11-20') === '2026-11-30',
     'la tasa es la del día en que se emite: hoy si el periodo ya terminó, y si no al terminar');
  ok(B.brutoParaNeto(500000, 1525) === 589971 && B.liquidoDe(589971, 1525) === 500000,
     'el bruto para $500.000 líquidos al 15,25% es $589.971, como las calculadoras del SII');
  let todos = true;
  for (const t of [1525, 1600, 1700]) {
    for (let n = 1; n <= 30000; n++) {
      const b = B.brutoParaNeto(n, t);
      const l = B.liquidoDe(b, t);
      // Con cualquier redondeo del SII (abajo, al más cercano o arriba) llega el neto.
      if (l < n || l > n + 1 || b - Math.ceil((b * t) / 10000) < n || (b - 1) * (10000 - t) >= n * 10000) { todos = false; break; }
    }
  }
  ok(todos, 'el bruto deja siempre el neto, con cualquier redondeo del SII, y uno un peso más chico ya no alcanza');
  const d = B.desgloseDe(160000, 1525);
  ok(d.enDocumento === 188791 && d.impuesto === 28791 && d.enDocumento - d.impuesto === d.neto && d.aTransferir === 160000
     && B.desgloseDe(0, 1525).enDocumento === 0,
     'el desglose: bruto $188.791 − retención $28.791 = neto $160.000');

  const turno = { asistencia: 'Sí', modalidad: 'Por turno', pagoJornada: 40000, horasExtra: 1, valorHora: 5000,
    ajustes: [{ monto: -10000, motivo: 'Adelanto · Transferencia' }, { monto: -5000, motivo: 'Llegó tarde' },
              { monto: 8000, motivo: 'Feriado · Efectivo' }] };
  ok(B.paraBoletaDeTurno(turno) === 48000 && pagoDe(turno) === 38000,
     'un adelanto no baja la boleta; llegar tarde sí, y el feriado suma');
  ok(B.paraBoletaDeTurno({ ...turno, modalidad: 'Contratado' }) === 0 && B.paraBoletaDeTurno({ ...turno, asistencia: 'No' }) === 0,
     'un contratado y un día que no vino no van en la boleta');
  ok(B.paraBoletaDeExtra({ estado: 'Sí', monto: 60000, ajuste: -20000, motivo: 'Adelanto' }) === 60000
     && B.paraBoletaDeExtra({ estado: 'Sí', monto: 60000, ajuste: -5000, motivo: 'Rompió algo' }) === 55000,
     'en una actividad extra, lo mismo: el adelanto no baja la boleta');
  ok(B.paraBoletaDeExtra({ estado: 'Sí', monto: 60000, ajuste: -25000, motivo: '',
    ajustes: [{ monto: -20000, motivo: 'Adelanto · Efectivo' }, { monto: -5000, motivo: 'Rompió algo' }] }) === 55000,
     'y con varios ajustes, cada uno por separado: solo el adelanto queda fuera');

  const montos = ['2026-11-07', '2026-11-08', '2026-11-14', '2026-11-15', '2026-11-21', '2026-11-22', '2026-11-28', '2026-11-29']
    .map((fecha) => ({ fecha, monto: 40000 }));
  const bol = (desde: string, hasta: string, neto: number | null, fila: number) =>
    ({ quien: 'Ana Pérez', desde, hasta, registradoPor: 'pagos', cuando: '', nota: '', neto, fila });
  const nada = B.cuentaBoleta(montos, [], 'Ana Pérez', '2026-11-01', '2026-11-30', '2026-11-20');
  ok(nada.total === 320000 && nada.falta === 320000 && !nada.exacta && B.faltaBoleta(nada),
     'sin boletas, falta boletear todo lo del mes');
  const semanas = [bol('2026-11-02', '2026-11-08', 80000, 2), bol('2026-11-09', '2026-11-15', 80000, 3)];
  const mes = B.cuentaBoleta(montos, semanas, 'ana perez', '2026-11-01', '2026-11-30', '2026-11-20');
  ok(mes.boleteado === 160000 && mes.falta === 160000 && mes.otras.length === 2 && !mes.exacta
     && mes.porBoletear.neto === 160000 && mes.porBoletear.enDocumento === 188791,
     'dos semanas boleteadas: el mes dice cuánto falta y con qué bruto');
  const conMes = B.cuentaBoleta(montos, [...semanas, bol('2026-11-01', '2026-11-30', 160000, 4)], 'Ana Pérez',
    '2026-11-01', '2026-11-30', '2026-11-20');
  ok(conMes.falta === 0 && conMes.exacta?.fila === 4 && conMes.diferencias.length === 0 && !B.faltaBoleta(conMes),
     'y la del mes por lo que faltaba lo cierra, sin contar dos veces las semanas');
  const semana = B.cuentaBoleta(montos, [bol('2026-11-01', '2026-11-30', 320000, 2)], 'Ana Pérez',
    '2026-11-16', '2026-11-22', '2026-11-20');
  ok(semana.falta === 0 && !semana.exacta && semana.otras[0]?.fila === 2,
     'una semana dentro de un mes boleteado queda respaldada por la del mes');
  const corta = B.cuentaBoleta([...montos, { fecha: '2026-11-08', monto: 10000 }], semanas, 'Ana Pérez',
    '2026-11-02', '2026-11-08', '2026-11-20');
  ok(corta.falta === 10000 && corta.diferencias[0]?.dice === 80000 && corta.diferencias[0]?.suma === 90000
     && B.netoAlMarcar(corta) === 90000,
     'una boleta por menos de lo que hoy suman sus días: falta la diferencia, y marcarla otra vez la corrige');
  const vieja = B.cuentaBoleta([...montos, { fecha: '2026-11-08', monto: 10000 }], [bol('2026-11-02', '2026-11-08', null, 2)],
    'Ana Pérez', '2026-11-02', '2026-11-08', '2026-11-20');
  ok(vieja.falta === 0, 'una boleta marcada antes de guardar su monto no inventa diferencias');
  ok(B.cuentaBoleta(montos, semanas, 'Otra Persona', '2026-11-01', '2026-11-30', '2026-11-20').boleteado === 0,
     'las boletas son de cada persona');

  // El documento de vendedores y socios (2026-11-20).
  const bi = B.desgloseDocumento(300000, { documento: 'boleta', incluido: true }, 1525);
  const ba = B.desgloseDocumento(300000, { documento: 'boleta', incluido: false }, 1525);
  const fi = B.desgloseDocumento(300000, { documento: 'factura', incluido: true }, 1525);
  const fa = B.desgloseDocumento(300000, { documento: 'factura', incluido: false }, 1525);
  const bs = B.desgloseDocumento(300000, { documento: 'boleta', incluido: false, sinRetencion: true }, 1525);
  const carmen = B.desgloseDocumento(550000, { documento: 'boleta', incluido: true }, 1525);
  ok(bi.neto === 300000 && bi.aTransferir === 300000 && bi.enDocumento === B.brutoParaNeto(300000, 1525) && !bi.sinRetencion,
     'con boleta lo que gana es siempre el líquido (2026-11-25): aunque la ficha de antes diga retención incluida, se le transfiere lo que gana y la boleta va por más');
  ok(bs.sinRetencion && bs.enDocumento === 300000 && bs.impuesto === 0 && bs.aTransferir === 300000,
     'boleta sin retención: se le transfiere lo que gana y la boleta va por lo mismo');
  ok(carmen.aTransferir === 550000 && carmen.enDocumento === 648968 && carmen.impuesto === 98968,
     'un sueldo líquido de $550.000: se le transfieren $550.000 y la boleta va por $648.968');
  ok(ba.neto === 300000 && ba.aTransferir === 300000 && ba.enDocumento === B.brutoParaNeto(300000, 1525),
     'boleta con la retención aparte: lo que gana es el neto y el bruto se calcula hacia arriba');
  ok(fi.enDocumento === 300000 && fi.neto === 252101 && fi.impuesto === 47899 && fi.aTransferir === 300000,
     'factura con el IVA incluido: se transfiere lo que gana, y el neto y el IVA salen de ahí');
  ok(fa.neto === 300000 && fa.impuesto === 57000 && fa.enDocumento === 357000 && fa.aTransferir === 357000,
     'factura más IVA: se le suma el 19%');
  let cuadra = true;
  for (const m of [1, 99, 44000, 70001, 123457, 999999]) {
    for (const como of [{ documento: 'boleta', incluido: true }, { documento: 'boleta', incluido: false, sinRetencion: true },
      { documento: 'factura', incluido: true }, { documento: 'factura', incluido: false }] as const) {
      const x = B.desgloseDocumento(m, como, 1525);
      if (x.neto + (x.documento === 'factura' ? x.impuesto : x.impuesto) !== x.enDocumento || x.impuesto < 0) cuadra = false;
    }
  }
  ok(cuadra, 'en los cuatro casos el neto más el impuesto es lo que va en el documento');
  const vend = B.cuentaBoleta([{ fecha: '2026-11-15', monto: 300000 }], [], 'Jorge', '2026-11-01', '2026-11-30', '2026-11-20',
    { documento: 'boleta', incluido: true });
  ok(vend.total === 300000 && vend.porBoletear.aTransferir === 300000 && B.netoAlMarcar(vend) === 300000,
     'la cuenta de un vendedor con boleta: al marcar se guarda el líquido que recibe');
  const li = B.desgloseDocumento(300000, { documento: 'liquidacion', incluido: true }, 1525);
  ok(li.documento === 'liquidacion' && li.enDocumento === 300000 && li.impuesto === 0 && li.aTransferir === 300000,
     'con liquidación (2026-11-28): el monto es el imponible, sin retención; los descuentos legales no los calcula el panel');
  const vendL = B.cuentaBoleta([{ fecha: '2026-11-15', monto: 300000 }], [], 'Cristobal', '2026-11-01', '2026-11-30', '2026-11-20',
    { documento: 'liquidacion', incluido: true });
  ok(vendL.falta === 0 && vendL.delPeriodo.enDocumento === 300000, 'con liquidación nunca falta un documento');
  const V = await import('./vendedores.ts');
  const encV = [...V.ENCABEZADO_VENDEDORES];
  const socioF = { ...V.fichaSocio('S-0009', 'Turismo Sur'), incluido: false,
    factura: { razonSocial: 'Turismo Sur SpA', rut: '76.123.456-7', giro: 'Agencia de viajes', direccion: '' } };
  const vuelta = V.leerVendedoresDe([encV, V.filaVendedor(socioF, encV), V.filaVendedor(V.fichaVacia('jorge', 'Jorge'), encV)]);
  ok(vuelta[0].documento === 'factura' && !vuelta[0].incluido && vuelta[0].factura.giro === 'Agencia de viajes'
     && vuelta[1].documento === 'boleta' && vuelta[1].incluido && !vuelta[1].sinRetencion,
     'la ficha guarda el documento, el impuesto y los datos de la factura');
  ok(V.faltaParaFacturar(vuelta[0]).join() === 'dirección' && V.faltaParaFacturar(vuelta[1]).length === 0,
     'con factura avisa lo que falta para emitirla; con boleta, nada');
  const sinRet = V.leerVendedoresDe([encV, V.filaVendedor({ ...V.fichaVacia('ana', 'Ana'), sinRetencion: true }, encV),
    V.filaVendedor({ ...V.fichaVacia('luis', 'Luis'), incluido: false }, encV)]);
  ok(sinRet[0].sinRetencion && !sinRet[1].sinRetencion,
     'la ficha guarda si la boleta va sin retención; una de antes que decía retención incluida o aparte se lee con retención');
  const conLiq = V.leerVendedoresDe([encV, V.filaVendedor({ ...V.fichaVacia('cristobal', 'Cristóbal'), documento: 'liquidacion' }, encV)]);
  ok(conLiq[0].documento === 'liquidacion' && V.faltaParaFacturar(conLiq[0]).length === 0,
     'la ficha guarda Liquidación y no pide datos de factura');
  const deAntes = V.leerVendedoresDe([['Usuario', 'Nombre', 'Tipo'], ['S-0001', 'Agencia', 'Socio comercial'], ['ana', 'Ana', '']]);
  ok(deAntes[0].documento === 'factura' && deAntes[0].incluido && deAntes[1].documento === 'boleta' && deAntes[1].incluido,
     'una ficha de antes: el socio con factura y el vendedor con boleta, con el impuesto incluido');

  const enc = [...R.ENCABEZADO_BOLETAS];
  const fila = R.filaBoleta({ quien: 'Ana', desde: '2026-11-02', hasta: '2026-11-08', registradoPor: 'pagos',
    cuando: 'x', nota: '', neto: 80000 }, enc);
  const leidas = R.leerBoletasDe([enc, fila]);
  const antes = R.leerBoletasDe([['Trabajador', 'Periodo desde', 'Periodo hasta'], ['Ana', '2026-11-02', '2026-11-08']]);
  ok(leidas[0]?.neto === 80000 && enc.includes('Monto neto') && antes[0]?.neto === null,
     'la pestaña Boletas guarda el neto, y una planilla de antes se lee sin él');
}

// ===== El token de Shopify con las credenciales del Dev Dashboard (2026-11-21) =====
{
  const A = await import('./admin.ts');
  const antes = { ...process.env };
  const llamadas: { url: string; cuerpo: string }[] = [];
  let respuesta: () => Response = () => new Response(JSON.stringify({ access_token: 'tok-1', scope: 'read_orders', expires_in: 86399 }));
  const pedir = (async (url: string, init?: RequestInit) => {
    llamadas.push({ url: String(url), cuerpo: String(init?.body ?? '') });
    return respuesta();
  }) as unknown as typeof fetch;

  process.env.SHOPIFY_DOMINIO = 'https://lo-pirque.myshopify.com/';
  process.env.SHOPIFY_ADMIN_TOKEN = 'shpat_viejo';
  delete process.env.SHOPIFY_CLIENT_ID; delete process.env.SHOPIFY_CLIENT_SECRET;
  A.olvidarToken();
  ok(await A.tokenDeAcceso(0, pedir) === 'shpat_viejo' && llamadas.length === 0 && A.configurado(),
     'sin credenciales del Dev Dashboard sigue el token fijo, sin pedir nada (la tienda de desarrollo)');

  process.env.SHOPIFY_CLIENT_ID = 'id-app '; process.env.SHOPIFY_CLIENT_SECRET = ' secreto';
  const t1 = await A.tokenDeAcceso(1000, pedir);
  const c = new URLSearchParams(llamadas[0]?.cuerpo ?? '');
  ok(t1 === 'tok-1' && llamadas[0]?.url === 'https://lo-pirque.myshopify.com/admin/oauth/access_token'
     && c.get('grant_type') === 'client_credentials' && c.get('client_id') === 'id-app' && c.get('client_secret') === 'secreto',
     'con las credenciales, mandan sobre el token fijo: lo pide a la tienda con client_credentials');
  ok(await A.tokenDeAcceso(1000 + 23 * 3600 * 1000, pedir) === 'tok-1' && llamadas.length === 1,
     'el token pedido se reusa mientras sirve: no se pide uno por llamada');
  respuesta = () => new Response(JSON.stringify({ access_token: 'tok-2', expires_in: 86399 }));
  ok(await A.tokenDeAcceso(1000 + 86399 * 1000 - 60 * 1000, pedir) === 'tok-2' && llamadas.length === 2,
     'unos minutos antes de vencer se pide uno nuevo');

  process.env.SHOPIFY_DOMINIO = 'brasas-de-lo-pirque-development.myshopify.com';
  const deOtra = await A.tokenDeAcceso(2000, pedir);
  ok(deOtra === 'tok-2' && llamadas.length === 3, 'si cambia la tienda no se usa el token de la otra: se pide uno');

  A.olvidarToken();
  respuesta = () => new Response('{"error":"shop_not_permitted","error_description":"Client credentials cannot be performed on this shop."}', { status: 400 });
  let error = '';
  try { await A.tokenDeAcceso(3000, pedir); } catch (e) { error = (e as Error).message; }
  ok(/misma organización/.test(error) && !error.includes('secreto'),
     'shop_not_permitted dice que la app y la tienda tienen que ser de la misma organización, sin mostrar el secreto');

  respuesta = () => new Response('{}');
  error = '';
  try { await A.tokenDeAcceso(4000, pedir); } catch (e) { error = (e as Error).message; }
  ok(/sin token/.test(error), 'una respuesta sin access_token es un error, no un token vacío');

  for (const k of ['SHOPIFY_DOMINIO', 'SHOPIFY_ADMIN_TOKEN', 'SHOPIFY_CLIENT_ID', 'SHOPIFY_CLIENT_SECRET']) {
    if (antes[k] === undefined) delete process.env[k]; else process.env[k] = antes[k];
  }
  A.olvidarToken();
}

// ---------------------------------------------------------------------------
console.log('\nLas estadísticas del equipo');
{
  const E = await import('./estadisticasEquipo.ts');
  const tur = (fecha: string, puesto: string, asistencia: string, jornada: number, propina = 0, extra: Partial<Turno> = {}) => ({
    fecha, trabajador: 'X', puesto, asistencia, modalidad: 'Por turno', pagoJornada: jornada, horasExtra: 0,
    valorHora: 0, ajustes: [], propina, fila: 2, ...extra }) as Turno;
  const res = (fecha: string, personas: number, monto: number | null, valorFinal: number | null, estado = 'paid') => ({
    id: fecha + personas, fecha, nombre: 'C', email: '', telefono: '', menu: 'Tradiciones', personas, monto,
    tipoPago: '', estadoPago: estado, asistencia: '', notaPago: '', valorFinal, fila: 2 }) as unknown as Reserva & { valorFinal: number | null };
  const turnos = [
    tur('2026-11-07', 'Parrilla', 'Sí', 45000, 10000), tur('2026-11-07', 'Garzón', 'Sí', 35000, 12000),
    tur('2026-11-08', 'Garzón', 'Sí', 35000, 8000), tur('2026-11-08', 'Cocina', 'No', 40000),
    tur('2026-11-08', 'Cocina', '', 40000),
    tur('2026-11-08', '', 'Sí', 0, 0, { ajustes: [{ monto: -20000, motivo: 'Adelanto' }], suelto: 'AJ-1' }),
    tur('2026-10-31', 'Parrilla', 'Sí', 45000)
  ];
  const extras = [{ fecha: '2026-11-08', colaborador: 'J', actividad: 'Show', estado: 'Sí', monto: 250000, ajuste: 0, motivo: '', fila: 2 },
                  { fecha: '2026-11-07', colaborador: 'P', actividad: 'Pinta', estado: '', monto: 60000, ajuste: 0, motivo: '', fila: 3 }] as Extra[];
  const reservas = [res('2026-11-07', 10, 440000, 520000), res('2026-11-08', 4, 176000, null),
                    res('2026-11-08', 6, 264000, null, 'cancelled'), res('2026-11-20', 30, 1320000, null)];
  const dias = E.estadisticasPorDia({ turnos, extras, reservas, desde: '2026-11-02', hasta: '2026-11-08', hoy: '2026-11-13' });
  const sab = dias.find((d) => d.fecha === '2026-11-07')!;
  const dom = dias.find((d) => d.fecha === '2026-11-08')!;
  ok(dias.length === 2 && sab.porPuesto.Parrilla === 45000 && sab.porPuesto['Garzón'] === 35000 && sab.propina === 22000,
     'estadísticas: el sueldo de cada turno que vino, por su puesto, y la propina aparte');
  ok(!dom.porPuesto.Cocina && dom.porPuesto[E.EXTRAS] === 250000 && !sab.porPuesto[E.EXTRAS],
     'estadísticas: no cuentan los que no vinieron ni los sin marcar; las actividades extras confirmadas son un puesto más');
  ok(E.costoDelDia(dom) === 285000, 'estadísticas: un ajuste fuera de turno (un adelanto) no es costo del día');
  ok(sab.ventas === 520000 && sab.ventasAnotadas === 520000 && dom.ventas === 176000 && dom.ventasAnotadas === 0
     && dom.reservas === 1 && dom.personas === 4,
     'estadísticas: ventas con el valor final si se anotó, si no el monto; una cancelada no cuenta');
  ok(!E.estadisticasPorDia({ turnos, extras, reservas, desde: '2026-11-16', hasta: '2026-11-22', hoy: '2026-11-13' }).length,
     'estadísticas: una reserva que todavía no llega no vendió nada');
  const semanas = E.agrupar(dias, 'semana', '2026-10-26', '2026-11-08');
  ok(semanas.length === 2 && semanas[0].desde === '2026-10-26' && E.costoDelDia(semanas[0]) === 0
     && E.costoDelDia(semanas[1]) === 365000 && semanas[1].jornadas['Garzón'] === 2,
     'estadísticas: por semana, de lunes a domingo, con las semanas vacías incluidas');
  ok(E.agrupar(dias, 'dia', '2026-11-02', '2026-11-08').length === 7, 'estadísticas: por día, los siete aunque estén vacíos');
  const nov = E.agrupar(dias, 'semana', '2026-11-01', '2026-11-30');
  ok(nov[0].desde === '2026-11-01' && nov[0].hasta === '2026-11-01' && nov[1].desde === '2026-11-02'
     && nov[nov.length - 1].hasta === '2026-11-30',
     'estadísticas: una semana cortada por el periodo se nombra por su primer día adentro');
  const r = E.resumenDe(semanas);
  ok(r.costo === 365000 && r.propinas === 30000 && r.ventas === 696000 && r.personas === 14
     && r.porPersona === Math.round(365000 / 14) && r.porcentaje === 52 && r.reservasConValor === 1 && r.reservas === 2,
     'estadísticas: el resumen suma el costo, las propinas y las ventas, y saca costo por persona y % de las ventas');
  ok(E.resumenDe([]).porPersona === null && E.resumenDe([]).porcentaje === null, 'estadísticas: sin gente ni ventas, sin división por cero');
  const filas = E.porPuesto(semanas);
  ok(filas[0].puesto === E.EXTRAS && filas.find((f) => f.puesto === 'Garzón')!.promedio === 35000
     && filas.reduce((s, f) => s + f.costo, 0) === 365000,
     'estadísticas: por puesto, del que más cuesta al que menos, con el promedio por jornada');
  ok(E.ordenDePuestos(['Parrilla', 'Cocina', 'Garzón'], ['Garzón', 'Barra', E.EXTRAS, 'Parrilla']).join() === 'Parrilla,Cocina,Garzón,Barra,' + E.EXTRAS,
     'estadísticas: el color sigue al puesto: el orden de la pestaña Puestos, los nuevos después y los extras al final');
}

// ---------- La corrección de un día cerrado: la lista de cambios (2026-11-21) ----------
{
  const C = await import('./correccion.ts');
  const t = (trabajador: string, asistencia: string, mas: Record<string, unknown> = {}) => ({
    trabajador, puesto: 'Garzón', asistencia, pagoJornada: 35000, horasExtra: 0, valorHora: 5000, ajustes: [], ...mas
  });
  const antes = [t('Matías Pérez', 'Sí'), t('Felipe Cortés', 'No'), t('Rosa Espinoza', 'Sí')];
  ok(C.cambiosDelEquipo(antes, antes.map((x) => ({ ...x })), 100000, 100000).length === 0,
     'corrección: sin cambios, la lista queda vacía');
  const despues = [
    t('Matías Pérez', 'Sí', { ajustes: [{ monto: -4000, motivo: 'Adelanto · Transferencia' }] }),
    t('Felipe Cortés', 'Sí', { pagoJornada: 40000 }),
    t('Javiera Tapia', '', { puesto: 'Barra' })
  ];
  const lista = C.cambiosDelEquipo(antes, despues, 100000, 120000);
  ok(lista.join(' / ') === [
    'Matías Pérez: se agregó un descuento de $4.000 (Adelanto · Transferencia)',
    'Felipe Cortés: de No vino a Vino',
    'Felipe Cortés: jornada de $35.000 a $40.000',
    'Javiera Tapia: se agregó al día, en Barra',
    'Rosa Espinoza: se sacó del día',
    'Propina del día: de $100.000 a $120.000'
  ].join(' / '), 'corrección: el ajuste con su motivo, la asistencia, la jornada, quién entró y salió, y la propina');
  ok(C.cambiosDelEquipo([t('Ana', 'Sí', { ajustes: [{ monto: 5000, motivo: 'Feriado' }, { monto: 5000, motivo: 'Feriado' }] })],
       [t('Ana', 'Sí', { ajustes: [{ monto: 5000, motivo: 'Feriado' }] })]).join()
     === 'Ana: se quitó una suma de $5.000 (Feriado)',
     'corrección: de dos ajustes iguales, quitar uno es un solo cambio');
  ok(C.cambiosDelEquipo([t('Ana', 'Sí')], [t('Ana', 'Sí', { valorHora: 6000 })]).length === 0
     && C.cambiosDelEquipo([t('Ana', 'Sí')], [t('Ana', 'Sí', { valorHora: 6000, horasExtra: 2 })]).length === 2,
     'corrección: el valor de la hora extra cuenta solo si hay horas');
  ok(C.cambiosDelEquipo([t('ANA  ', 'Sí', { ajustes: [{ monto: 0, motivo: '' }] })], [t('Ana', 'Sí')]).length === 0,
     'corrección: un ajuste vacío y un nombre escrito distinto no son cambios');
  const e = (colaborador: string, estado: string, mas: Record<string, unknown> = {}) => ({
    colaborador, actividad: 'Show ecuestre', estado, monto: 120000, ajuste: 0, motivo: '', ...mas
  });
  ok(C.cambiosDeExtras([e('Paz Ortiz', '')], [e('Paz Ortiz', 'Sí', { monto: 100000, ajustes: [{ monto: 10000, motivo: 'Feriado' }] }),
       e('Iván Rojas', '', { actividad: 'Pintacaritas' })]).join(' / ') === [
    'Paz Ortiz: de sin marcar a Vino', 'Paz Ortiz: monto de $120.000 a $100.000',
    'Paz Ortiz: se agregó una suma de $10.000 (Feriado)', 'Iván Rojas: se agregó al día, con Pintacaritas'
  ].join(' / '), 'corrección de extras: la asistencia, el monto, el ajuste y quién se agregó');
  ok(C.cambiosDeExtras([e('Paz Ortiz', 'Sí', { ajuste: -5000, motivo: 'Llegó tarde' })],
       [e('Paz Ortiz', 'Sí', { ajustes: [{ monto: -5000, motivo: 'Llegó tarde' }] })]).length === 0,
     'corrección de extras: un ajuste guardado a la antigua es el mismo que en la lista');
  ok(C.cambioDeReserva('Gonzalo Contreras', '', 'Sí') === 'Reserva de Gonzalo Contreras: de sin marcar a Vino',
     'corrección: la asistencia de una reserva, con su nombre');
  const muchos = Array.from({ length: 60 }, (_, i) => `Persona número ${i}: de sin marcar a Vino`);
  const texto = C.textoDeCambios(muchos);
  ok(texto.length <= C.LARGO_MAXIMO_CAMBIOS + 30 && /; y \d+ cambios más$/.test(texto) && texto.startsWith(muchos[0]),
     'corrección: una lista muy larga se corta en un cambio entero y dice cuántos más hubo');
  ok(C.textoDeCambios(['a', 'b']) === 'a; b' && C.textoDeCambios([]) === '',
     'corrección: la lista corta va entera, y sin cambios no hay texto');
  // Una reserva de un día cerrado (2026-11-21): editarla, anotarla y borrarla.
  const r0 = { fecha: '2026-11-07', nombre: 'Gonzalo Contreras', menu: '2 × Tradiciones', personas: 2, monto: 98000,
               estadoPago: 'pending', abonado: null, notaPago: '', telefono: '+56 9 1111 2222', email: 'g@ejemplo.cl' };
  ok(C.cambiosDeLaReserva(r0, { ...r0 }).length === 0, 'corrección de una reserva: sin cambios, la lista queda vacía');
  ok(C.cambiosDeLaReserva(r0, { ...r0, menu: '3 × Tradiciones + 1 × Niños', personas: 4, monto: 151000,
       estadoPago: 'paid', notaPago: 'Transferencia', telefono: '+56 9 3333 4444' }).join(' / ') === [
    'Reserva de Gonzalo Contreras: menús de 2 × Tradiciones a 3 × Tradiciones + 1 × Niños (de 2 personas a 4 personas)',
    'Reserva de Gonzalo Contreras: monto de $98.000 a $151.000',
    'Reserva de Gonzalo Contreras: pago de Sin pagar a Pagada',
    'Reserva de Gonzalo Contreras: nota de pago: Transferencia',
    'Reserva de Gonzalo Contreras: cambió el teléfono'
  ].join(' / '), 'corrección de una reserva: los menús con su gente, el monto, el pago y su nota; el teléfono, sin su valor');
  ok(C.cambiosDeLaReserva(r0, { ...r0, fecha: '2026-11-08', nombre: 'Gonzalo Contreras Soto', estadoPago: 'partially_paid', abonado: 30000 })
       .join(' / ') === [
    'Reserva de Gonzalo Contreras: el nombre pasa a Gonzalo Contreras Soto',
    'Reserva de Gonzalo Contreras: se mueve del sábado 7 de noviembre al domingo 8 de noviembre',
    'Reserva de Gonzalo Contreras: pago de Sin pagar a Abonada',
    'Reserva de Gonzalo Contreras: abono de sin monto a $30.000'
  ].join(' / '), 'corrección de una reserva: el nombre, el día y el abono');
  ok(C.cambiosDeLaReserva(null, r0).join() === 'Se agrega la reserva de Gonzalo Contreras: 2 personas · 2 × Tradiciones · $98.000 · Sin pagar',
     'corrección: anotar una reserva en un día cerrado es un solo cambio, con lo que es');
  ok(C.cambioDeBorrarReserva({ ...r0, nombre: ' ', monto: null, personas: 1, menu: '1 × Niños' })
       === 'Se borra la reserva de sin nombre: 1 persona · 1 × Niños · Sin pagar',
     'corrección: borrar una reserva dice lo que era, también sin nombre ni monto');
  // Marcar quién vino en un día cerrado, desde la página del día (2026-11-24).
  ok(C.cambioDeAsistencia({ nombre: 'Tomás Gutiérrez' }, '', 'Sí') === 'Reserva de Tomás Gutiérrez: asistencia de sin marcar a vino'
     && C.cambioDeAsistencia({ nombre: ' ' }, 'Sí', 'No') === 'Reserva de sin nombre: asistencia de vino a no vino'
     && C.cambioDeAsistencia({ nombre: 'Ana' }, 'No', '').endsWith('de no vino a sin marcar'),
     'la asistencia de un día cerrado se nombra de lo que estaba a lo que queda');
  ok(!/1111|ejemplo\.cl/.test([...C.cambiosDeLaReserva(r0, { ...r0, telefono: '', email: '' }), C.cambioDeBorrarReserva(r0)].join()),
     'corrección de una reserva: el teléfono y el correo nunca van escritos en la lista');
  // La mesa, la empresa, los precios con ✎, el show y el descuento (2026-12-08,
  // lo marcó el cliente: elegir la mesa dejaba *Todavía no cambiaste nada*).
  const r1 = { ...r0, mesa: '', empresa: '', preciosEscritos: {}, show: null,
               descuentoPedido: { pct: 0, motivo: '', nota: '' } };
  ok(C.cambiosDeLaReserva(r1, { ...r1 }).length === 0
     && C.cambiosDeLaReserva(r1, { ...r1, mesa: ' ', preciosEscritos: {}, show: { cuantos: 0, precio: 8000 } }).length === 0,
     'corrección de una reserva: sin mesa, sin precios ni show de los dos lados, la lista sigue vacía');
  ok(C.cambiosDeLaReserva(r1, { ...r1, mesa: '11' }).join() === 'Reserva de Gonzalo Contreras: se le pone la mesa 11',
     'corrección de una reserva: elegir la mesa es un cambio');
  ok(C.cambiosDeLaReserva({ ...r1, mesa: '11' }, { ...r1, mesa: '11, 12' }).join()
       === 'Reserva de Gonzalo Contreras: de la mesa 11 a las mesas 11 y 12'
     && C.cambiosDeLaReserva({ ...r1, mesa: '12, 11' }, { ...r1, mesa: '11, 12' }).length === 0
     && C.cambiosDeLaReserva({ ...r1, mesa: 'Terraza 3' }, { ...r1, mesa: '' }).join()
       === 'Reserva de Gonzalo Contreras: se quita la mesa Terraza 3',
     'corrección de una reserva: cambiar o quitar la mesa; las mismas mesas en otro orden no cambian');
  ok(C.cambiosDeLaReserva(r1, { ...r1, empresa: 'Constructora Andes' }).join()
       === 'Reserva de Gonzalo Contreras: empresa: Constructora Andes'
     && C.cambiosDeLaReserva({ ...r1, empresa: 'Andes' }, { ...r1, empresa: '' }).join().endsWith('se borró la empresa (Andes)'),
     'corrección de una reserva: la empresa, con su valor');
  ok(C.cambiosDeLaReserva({ ...r1, preciosEscritos: { 'Niños': 20000 } }, { ...r1, preciosEscritos: { Tradiciones: 44000 } }).join(' / ') === [
    'Reserva de Gonzalo Contreras: precio de Niños vuelve al de la lista (era $20.000)',
    'Reserva de Gonzalo Contreras: precio de Tradiciones a $44.000 (era el de la lista)'
  ].join(' / ') && C.cambiosDeLaReserva({ ...r1, preciosEscritos: { Tradiciones: 44000 } }, { ...r1, preciosEscritos: { tradiciones: 40000 } }).join()
       === 'Reserva de Gonzalo Contreras: precio de Tradiciones de $44.000 a $40.000',
     'corrección de una reserva: los precios escritos con ✎, por menú');
  ok(C.cambiosDeLaReserva(r1, { ...r1, show: { cuantos: 4, precio: 8000 } }).join()
       === 'Reserva de Gonzalo Contreras: show a la carta: 4 × $8.000'
     && C.cambiosDeLaReserva({ ...r1, show: { cuantos: 4, precio: 8000 } }, { ...r1, show: { cuantos: 6, precio: 8000 } }).join()
       .endsWith('show a la carta de 4 × $8.000 a 6 × $8.000')
     && C.cambiosDeLaReserva({ ...r1, show: { cuantos: 4, precio: 8000 } }, r1).join().endsWith('sin show a la carta (era 4 × $8.000)'),
     'corrección de una reserva: el show de quien come a la carta');
  ok(C.cambiosDeLaReserva(r1, { ...r1, descuentoPedido: { pct: 10, motivo: 'Convenio', nota: '' } }).join()
       === 'Reserva de Gonzalo Contreras: descuento de 10% (Convenio)'
     && C.cambiosDeLaReserva(r1, { ...r1, descuentoPedido: { pct: 20, motivo: 'Reclamo', nota: '', porAprobar: true } }).join()
       .endsWith('descuento de 20% (Reclamo), queda por aprobar')
     && C.cambiosDeLaReserva({ ...r1, descuentoPedido: { pct: 10, motivo: 'Convenio', nota: '' } }, r1).join()
       .endsWith('se quita el descuento de 10%')
     && C.cambiosDeLaReserva({ ...r1, descuentoPedido: { pct: 10, motivo: 'Convenio', nota: 'a' } },
                             { ...r1, descuentoPedido: { pct: 10, motivo: 'Cortesía', nota: 'b' } }).join(' / ')
       === 'Reserva de Gonzalo Contreras: motivo del descuento: Cortesía / Reserva de Gonzalo Contreras: cambió la nota del descuento',
     'corrección de una reserva: el descuento se pone, se quita o cambia su motivo; la nota, sin su valor');
  ok(C.cambiosDeLaReserva(r0, { ...r0, mesa: '11' }).length === 1 && C.cambiosDeLaReserva(r0, { ...r0 }).length === 0,
     'corrección de una reserva: lo que no se manda de un lado no inventa cambios');

  // Una cotización ganada cuya reserva está en un día cerrado (2026-11-21).
  const q0: Parameters<typeof C.cambiosDeLaCotizacion>[0] = {
    cliente: 'Constructora Andes', fecha: '2026-11-07', invitados: 40, total: 2380000,
    lineas: [{ concepto: 'Lo Pirque', cantidad: 40, precio: 50000, descuento: 0 },
             { concepto: 'Arriendo del recinto', cantidad: 1, precio: 1500000, descuento: 0 }],
    datos: [['documento', 'Factura'], ['descuento sobre el total', '0%'], ['socio comercial', '']],
    otros: [['cambiaron las notas', 'traen torta'], ['cambiaron los datos de facturación', '76.111.111-1|Av. Uno 123']]
  };
  ok(C.cambiosDeLaCotizacion(q0, { ...q0, lineas: q0.lineas.map((l) => ({ ...l })) }).length === 0,
     'corrección de una cotización: sin cambios, la lista queda vacía');
  ok(C.cambiosDeLaCotizacion(q0, { ...q0, invitados: 45, total: 2975000,
       lineas: [{ concepto: 'Lo Pirque', cantidad: 45, precio: 50000, descuento: 0 }] }).join(' / ') === [
    'De 40 invitados a 45',
    'Lo Pirque: cantidad de 40 a 45',
    'Se quitó Arriendo del recinto (1 × $1.500.000)',
    'Total de $2.380.000 a $2.975.000'
  ].join(' / '), 'corrección de una cotización: los invitados, las líneas y el total, con sus valores');
  ok(C.cambiosDeLaCotizacion(q0, { ...q0, fecha: '2026-11-08', cliente: 'Andes SpA',
       lineas: [...q0.lineas, { concepto: 'Sommelier', cantidad: 5, precio: 90000, descuento: 10 }],
       datos: [['documento', 'Boleta'], ['descuento sobre el total', '0%'], ['socio comercial', 'Turismo Sur']] })
     .join(' / ') === [
    'El cliente pasa a Andes SpA',
    'Se mueve del sábado 7 de noviembre al domingo 8 de noviembre',
    'Se agregó Sommelier: 5 × $90.000 con 10% de descuento',
    'Documento de Factura a Boleta',
    'Socio comercial de sin definir a Turismo Sur'
  ].join(' / '), 'corrección de una cotización: el cliente, el día, un producto nuevo y los datos cortos');
  ok(C.cambiosDeLaCotizacion(q0, { ...q0, lineas: q0.lineas.map((l, k) => (k ? l : { ...l, texto: 'Entrada: ceviche|' })) })
     .join() === `${q0.lineas[0].concepto}: cambió qué incluye`,
     'cambiar qué incluye de una línea se nombra, sin el texto');
  ok(C.cambiosDeLaCotizacion(q0, { ...q0, lineas: [...q0.lineas, { concepto: 'Show ecuestre', cantidad: 1, precio: 0, descuento: 0 }] })
       .join() === 'Se agregó Show ecuestre: sin costo',
     'corrección de una cotización: lo que va incluido se dice sin costo, no "1 × $0"');
  const soloOtros = C.cambiosDeLaCotizacion(q0, { ...q0,
    otros: [['cambiaron las notas', 'sin torta'], ['cambiaron los datos de facturación', '76.222.222-2|Av. Dos 456']] });
  ok(soloOtros.join(' / ') === 'Cambiaron las notas / Cambiaron los datos de facturación',
     'corrección de una cotización: las notas y la facturación se nombran');
  ok(!/torta|76\.|Av\./.test(soloOtros.join()),
     'corrección de una cotización: lo que se nombra sin valor no lleva el texto ni el RUT');
}

console.log('\nCambiar el vendedor');
{
  const A = await import('./asignar.ts');
  const usuarios = [
    { usuario: 'carla', nombre: 'Carla Rojas', rol: 'vendedor', activo: true },
    { usuario: 'bruno', nombre: 'Bruno Díaz', rol: 'vendedor', activo: true },
    { usuario: 'elsa', nombre: 'Elsa Mora', rol: 'vendedor', activo: false },
    { usuario: 'pagos', nombre: 'Paula', rol: 'pagos', activo: true }
  ];
  const vendedores = A.vendedoresParaAsignar(usuarios as never);
  ok(vendedores.map((v) => v.usuario).join() === 'bruno,carla,pagos',
     'se le asigna a toda cuenta activa que puede cotizar: los vendedores primero; una apagada no');
  ok(A.vendedoresParaAsignar([{ usuario: 'ana', nombre: 'Ana', rol: 'anfitrion', activo: true },
    { usuario: 'tur', nombre: 'Tur', rol: 'encargado', activo: true }] as never).length === 0,
     'quien no puede cotizar no recibe clientes');
  const p = (id: string, mas: Record<string, unknown> = {}) =>
    ({ id, idCliente: 'C-0001', creadoPor: 'carla', estado: 'Borrador', idReserva: '', comisionVendedor: '', ...mas }) as never;
  const lista = [p('1'), p('2', { estado: 'Enviada' }), p('3', { estado: 'Ganada', idReserva: 'MANUAL-1' }),
    p('4', { estado: 'Perdida' }), p('5', { idCliente: 'C-0002' }), p('6', { creadoPor: '' })];
  const cliente = { id: 'C-0001', creadoPor: 'carla' };

  let plan = A.planDeAsignacion({ presupuesto: lista[0], presupuestos: lista, a: 'bruno', vendedores });
  ok(!plan.error && plan.mover.length === 1 && !plan.cliente, 'una cotización pasa sola, sin tocar la ficha');
  ok(plan.dueno === 'Bruno Díaz' && A.esDelVendedor(vendedores[0], 'Bruno Díaz') && A.esDelVendedor(vendedores[0], 'bruno')
     && !A.esDelVendedor(vendedores[0], ''),
     'se escribe el nombre de la cuenta, que es lo que trae su sesión; lo de antes calza también por usuario');
  plan = A.planDeAsignacion({ presupuesto: lista[2], presupuestos: lista, a: 'bruno', vendedores });
  ok(!plan.error && plan.mover.length === 1, 'una ganada sin cerrar se reasigna: su comisión va con ella');
  plan = A.planDeAsignacion({ presupuesto: p('7', { idReserva: 'MANUAL-2', comisionVendedor: '120000 · 5% de $2.400.000' }),
    presupuestos: lista, a: 'bruno', vendedores });
  ok(!!plan.error && plan.mover.length === 0 && plan.error.includes('Carla Rojas'),
     'con la comisión cerrada no cambia de manos, y dice con quién se queda');
  ok(!!A.planDeAsignacion({ presupuesto: lista[0], presupuestos: lista, a: 'carla', vendedores }).error
     && !!A.planDeAsignacion({ presupuesto: lista[0], presupuestos: lista, a: 'elsa', vendedores }).error
     && !!A.planDeAsignacion({ presupuesto: lista[0], presupuestos: lista, a: 'nadie', vendedores }).error
     && !A.planDeAsignacion({ presupuesto: lista[0], presupuestos: lista, a: 'pagos', vendedores }).error,
     'no se asigna al mismo, ni a una cuenta apagada, ni a una que no existe; sí a otra cuenta que cotiza');

  plan = A.planDeAsignacion({ cliente, presupuestos: lista, a: 'bruno', vendedores, conAbiertas: true });
  ok(!plan.error && plan.cliente && plan.mover.map((x) => x.id).join() === '1,2,6' && plan.quedan.map((x) => x.id).join() === '3',
     'el cliente pasa con sus abiertas; la ganada se queda, y la perdida y la de otro cliente no se tocan');
  plan = A.planDeAsignacion({ cliente, presupuestos: lista, a: 'bruno', vendedores });
  ok(!plan.error && plan.cliente && plan.mover.length === 0, 'sin pedirlo, solo cambia la ficha');
  plan = A.planDeAsignacion({ cliente, presupuestos: lista, a: 'carla', vendedores, conAbiertas: true });
  ok(!plan.error && !plan.cliente && plan.mover.map((x) => x.id).join() === '6',
     'si la ficha ya es suya, todavía recibe la abierta que estaba sin vendedor');
  ok(!!A.planDeAsignacion({ cliente, presupuestos: lista, a: 'carla', vendedores }).error, 'y sin nada que mover, lo dice');
  ok(A.nombreDelVendedor('', vendedores) === 'sin vendedor' && A.nombreDelVendedor('CARLA', vendedores) === 'Carla Rojas'
     && A.nombreDelVendedor('Alguien de antes', vendedores) === 'Alguien de antes',
     'quien la tiene se dice por su nombre, o tal como quedó escrito');
  plan = A.planDeAsignacion({ cliente, presupuestos: lista, a: 'bruno', vendedores, conAbiertas: true });
  ok(A.detalleDeAsignacion(plan, 'Cliente C-0001', 'bruno', vendedores)
     === 'Cliente C-0001: de Carla Rojas a Bruno Díaz · con 3 cotizaciones abiertas · 1 ganada se queda con quien la tenía',
     'la bitácora dice de quién a quién y cuántas, sin datos del cliente');
  const R = await import('./auth.ts');
  ok(R.puede(R.ROL.gerencia, 'asignarVendedor') && R.puede(R.ROL.pagos, 'asignarVendedor') && R.puede(R.ROL.admin, 'asignarVendedor')
     && !R.puede(R.ROL.vendedor, 'asignarVendedor') && !R.puede(R.ROL.operaciones, 'asignarVendedor') && !R.puede(R.ROL.encargado, 'asignarVendedor'),
     'cambiar el vendedor es de la gerencia, pagos y el administrador');
}

// --- El simulador de evento (Fase 5) ---
console.log('\nEl simulador de evento');
{
  const S = await import('./simulador.ts');
  const M = await import('./menus.ts');
  ok(JSON.stringify(S.aGastos('Hielo: 15000; Transporte: 800 pp\nCalefacción = $40.000; basura; Nada: 0'))
    === JSON.stringify([{ nombre: 'Hielo', monto: 15000, porPersona: false }, { nombre: 'Transporte', monto: 800, porPersona: true },
      { nombre: 'Calefacción', monto: 40000, porPersona: false }]),
    'los gastos se leen de un texto: fijo o por persona (pp), y lo que no se entiende se salta');
  ok(S.deGastos(S.aGastos('Hielo: 15000; Transporte: 800 pp')) === 'Hielo: 15000; Transporte: 800 pp', 'y se escriben de vuelta igual');

  const jornadas = S.jornadaPorPuesto([
    { puesto: 'Garzón', activo: true, pagoJornada: 30000, modalidad: '' },
    { puesto: 'garzon', activo: true, pagoJornada: 40000, modalidad: 'Por turno' },
    { puesto: 'Garzón', activo: false, pagoJornada: 90000, modalidad: '' },
    { puesto: 'Cocina', activo: true, pagoJornada: 50000, modalidad: 'Contratado' },
    { puesto: 'Barra', activo: true, pagoJornada: 0, modalidad: '' }
  ]);
  ok(jornadas.garzon === 35000 && !('cocina' in jornadas) && !('barra' in jornadas),
    'la jornada de un puesto es el promedio de sus activos por turno: sin desactivados, contratados ni fichas sin monto');

  const catalogo = [{ nombre: 'Tradiciones', costo: 15000 }, { nombre: 'Show ecuestre', costo: 200000 }, { nombre: 'Once', costo: 0 }];
  const puestos = [{ nombre: 'Garzón', cadaCuantas: 15 }, { nombre: 'Cocina', cadaCuantas: 0 }];
  const base = { catalogo, puestos, jornadas, gastos: S.aGastos('Hielo: 20000; Transporte: 1000 pp'), minimoPct: 30 };
  // 40 × $50.000 + IVA (neto 2.000.000) y el show incluido a $0.
  const lineas = [{ concepto: 'Tradiciones', cantidad: 40, precio: 50000, ivaIncluido: false },
                  { concepto: 'Show ecuestre', cantidad: 1, precio: 0, ivaIncluido: false }];
  const r = S.simular({ ...base, lineas, invitados: 40 });
  const total = (que: string) => r.grupos.find((g) => g.que === que)?.total;
  ok(r.ingreso === 2000000, 'lo cobrado va en neto, sin IVA');
  ok(total('productos') === 40 * 15000 + 200000, 'lo que se sirve: el costo por su cantidad, y lo incluido a $0 también cuesta');
  ok(total('equipo') === 3 * 35000, 'el equipo: uno cada 15 con 40 invitados son 3, por su jornada; un puesto sin regla no suma');
  ok(total('gastos') === 20000 + 40 * 1000, 'los gastos: el fijo una vez y el por persona por los invitados');
  ok(r.costo === 800000 + 105000 + 60000 && r.margen === 2000000 - 965000 && r.pct === 51.8, 'costo, margen y porcentaje');
  ok(r.senal === 'conviene' && r.faltan.length === 0, 'sobre el mínimo: conviene');
  ok(r.netoNecesario === Math.ceil(965000 / 0.7) && r.netoNecesarioPorPersona === Math.ceil(Math.ceil(965000 / 0.7) / 40),
    'cuánto habría que cobrar para llegar al mínimo, en total y por persona');

  const justo = S.simular({ ...base, invitados: 40, lineas: [{ concepto: 'Tradiciones', cantidad: 40, precio: 24000, ivaIncluido: false }] });
  ok(justo.senal === 'justo' && justo.pct !== null && justo.pct < 30 && justo.pct >= 15, 'entre la mitad del mínimo y el mínimo: justo');
  const mal = S.simular({ ...base, invitados: 40, lineas: [{ concepto: 'Tradiciones', cantidad: 40, precio: 18000, ivaIncluido: false }] });
  ok(mal.senal === 'noConviene' && mal.margen < 0, 'si se pierde plata: no conviene');
  const conDescuento = S.simular({ ...base, lineas, invitados: 40, descuentoTotal: 10 });
  ok(conDescuento.ingreso === 1800000, 'el descuento sobre el total baja lo cobrado');
  ok(S.simular({ ...base, lineas, invitados: 40, comision: 100000 }).costo === r.costo + 100000, 'la comisión, si viene, se resta');

  const falta = S.simular({ ...base, invitados: 40, lineas: [...lineas, { concepto: 'Once', cantidad: 40, precio: 7000, ivaIncluido: false }] });
  ok(falta.senal === 'sinDatos' && falta.faltan.join() === 'el costo de Once' && falta.netoNecesario === null,
    'un producto sin costo se nombra, y la señal es sin datos: no se inventa un margen');
  const sinJornada = S.simular({ ...base, lineas, invitados: 40, puestos: [{ nombre: 'Barra', cadaCuantas: 20 }] });
  ok(sinJornada.senal === 'sinDatos' && sinJornada.faltan.includes('el pago por jornada de Barra'), 'un puesto sin jornada, también');
  const conArriendo = S.simular({ ...base, invitados: 40, catalogo: [...catalogo, { nombre: 'Arriendo del recinto', costo: 0, tipo: 'Arriendo' }],
    lineas: [...lineas, { concepto: 'Arriendo del recinto', cantidad: 1, precio: 1500000, ivaIncluido: false }] });
  ok(conArriendo.faltan.length === 0 && conArriendo.costo === r.costo && conArriendo.ingreso === 3500000,
    'el arriendo del recinto propio no cuesta ni se pide: sin costo puesto va en cero');
  ok(JSON.stringify(S.soloLaSenal(r)) === '{"senal":"conviene"}', 'quien no ve los costos recibe solo la señal');

  // El costo en el catálogo: se lee, se escribe y se saca para quien no lo ve.
  const fila = ['Tradiciones', '44000', '49000', 'Menú', 'sí', 'sí', 'Por persona', '50000', '+ IVA', 'Pesos', 'sí', '', '15000'];
  const leido = M.leerMenusDe([Object.values(M.COL_MENUS), fila]);
  ok(leido[0].costo === 15000 && M.aFilasMenus(leido)[1][12] === '15000' && M.aFilasMenus(leido)[0][12] === 'Costo',
    'el costo de un producto vive en su columna, al final');
  ok(M.leerMenusDe([Object.values(M.COL_MENUS).slice(0, 12), fila.slice(0, 12)])[0].costo === 0, 'una planilla sin la columna se lee con el costo sin poner');
  ok(M.sinCostos(leido)[0].costo === 0 && leido[0].costo === 15000, 'a quien no ve los costos el catálogo le llega sin ellos');
  const R = await import('./auth.ts');
  ok(R.puede(R.ROL.gerencia, 'costos') && R.puede(R.ROL.pagos, 'costos') && R.puede(R.ROL.admin, 'costos')
    && !R.puede(R.ROL.vendedor, 'costos') && !R.puede(R.ROL.encargado, 'costos') && !R.puede(R.ROL.operaciones, 'costos'),
    'los costos los ven la gerencia, pagos y el administrador');
}

// --- La empresa, como una pieza (Fase 5, paso 1) ---
console.log('\nLa empresa es una pieza');
{
  const E = await import('./empresa.ts');
  const fs = await import('node:fs'); const ruta = await import('node:path');
  const antes = { ...process.env };
  process.env.GOOGLE_SHEET_ID = 'planilla-x'; process.env.SHOPIFY_DOMINIO = 'tienda-x.myshopify.com';
  process.env.GOOGLE_CALENDAR_ID = ''; process.env.SHOPIFY_WEBHOOK_SECRET = 'firma-x';
  const e = E.empresaActual();
  ok(e.planilla === 'planilla-x' && e.tienda.dominio === 'tienda-x.myshopify.com' && e.tienda.secretoWebhook === 'firma-x'
    && e.calendario === '', 'lee la planilla, la tienda y el calendario del entorno, en cada llamada');
  process.env.GOOGLE_SHEET_ID = 'planilla-y';
  ok(E.empresaActual().planilla === 'planilla-y', 'no guarda nada: un cambio del entorno se ve en la llamada siguiente');
  for (const k of Object.keys(process.env)) if (!(k in antes)) delete process.env[k];
  Object.assign(process.env, antes);
  // Ningún otro archivo lee por su cuenta una variable de la empresa.
  const raiz = ruta.resolve(import.meta.dirname, '..');
  const sueltas: string[] = [];
  const mirar = (carpeta: string) => {
    for (const x of fs.readdirSync(carpeta, { withFileTypes: true })) {
      const p = ruta.join(carpeta, x.name);
      if (x.isDirectory()) { mirar(p); continue; }
      if (!/\.tsx?$/.test(x.name) || /(^|\/)(empresa|prueba)\.ts$/.test(p)) continue;
      const texto = fs.readFileSync(p, 'utf8');
      for (const nombre of E.VARIABLES_DE_LA_EMPRESA) {
        if (new RegExp(`process\\.env(\\.|\\[['"])${nombre}\\b`).test(texto)) sueltas.push(`${ruta.relative(raiz, p)}: ${nombre}`);
      }
    }
  };
  mirar(raiz);
  ok(sueltas.length === 0, `solo empresa.ts lee las variables de la empresa${sueltas.length ? ' — sueltas: ' + sueltas.join(', ') : ''}`);
}

// --- La memoria de cada instancia, por empresa (Fase 5, paso 2) ---
console.log('\nLo que el panel recuerda va por empresa');
{
  const E = await import('./empresa.ts');
  const A = await import('./admin.ts');
  const base = E.empresaActual();
  const una = { ...base, id: 'lo-pirque', planilla: 'planilla-una',
    tienda: { ...base.tienda, dominio: 'una.myshopify.com', clienteId: 'app-una', clienteSecreto: 's1' } };
  const otra = { ...base, id: 'calicanto', planilla: 'planilla-otra',
    tienda: { ...base.tienda, dominio: 'otra.myshopify.com', clienteId: 'app-otra', clienteSecreto: 's2' } };
  ok(E.conEmpresa(otra, () => E.empresaActual().id) === 'calicanto' && E.empresaActual().id === 'lo-pirque',
    'conEmpresa fija la empresa adentro, y afuera sigue la del entorno');
  const despues = await E.conEmpresa(otra, async () => {
    await new Promise((r) => setTimeout(r, 5));
    return E.empresaActual().planilla;
  });
  ok(despues === 'planilla-otra', 'la empresa sigue siendo la misma después de esperar');
  // Dos peticiones a la vez, una de cada empresa: ninguna ve la de la otra.
  const juntas = await Promise.all([una, otra].map((e, i) => E.conEmpresa(e, async () => {
    await new Promise((r) => setTimeout(r, i ? 2 : 8));
    return E.empresaActual().id;
  })));
  ok(juntas.join() === 'lo-pirque,calicanto', 'dos peticiones cruzadas no se mezclan');

  const memoria = E.porEmpresa(() => ({ pestanas: [] as string[] }));
  E.conEmpresa(una, () => memoria().pestanas.push('Reservas'));
  E.conEmpresa(otra, () => memoria().pestanas.push('Matrimonios'));
  ok(E.conEmpresa(una, () => memoria().pestanas.join()) === 'Reservas'
    && E.conEmpresa(otra, () => memoria().pestanas.join()) === 'Matrimonios',
    'cada empresa tiene su memoria: la lista de pestañas de una no sale en la otra');
  ok(E.conEmpresa({ ...una, planilla: 'planilla-nueva' }, () => memoria().pestanas.length) === 0,
    'la misma empresa con otra planilla parte con la memoria en blanco');

  // El token de Shopify: uno por tienda, sin pisarse.
  A.olvidarToken();
  const pedidas: string[] = [];
  const shopify = (async (url: unknown) => {
    const tienda = String(url).split('/')[2];
    pedidas.push(tienda);
    return new Response(JSON.stringify({ access_token: 'token-de-' + tienda, expires_in: 86399 }), { status: 200 });
  }) as typeof fetch;
  const t1 = await E.conEmpresa(una, () => A.tokenDeAcceso(1000, shopify));
  const t2 = await E.conEmpresa(otra, () => A.tokenDeAcceso(1000, shopify));
  const t3 = await E.conEmpresa(una, () => A.tokenDeAcceso(2000, shopify));
  const t4 = await E.conEmpresa(otra, () => A.tokenDeAcceso(2000, shopify));
  ok(t1 === 'token-de-una.myshopify.com' && t2 === 'token-de-otra.myshopify.com' && t3 === t1 && t4 === t2,
    'cada tienda recibe su token, nunca el de la otra');
  ok(pedidas.length === 2, `y alternar entre las dos no vuelve a pedirlo (se pidió ${pedidas.length} veces)`);
  A.olvidarToken();
}

// --- Dos empresas: una dirección cada una y un rol por empresa (Fase 5, pasos 3 y 4) ---
console.log('\nDos empresas: la dirección, las cuentas y el pase');
{
  const M = await import('./empresas.ts');
  const U = await import('./usuarios.ts');
  const S = await import('./sesion.ts');
  const apagada = {};
  const env = { AYC_GOOGLE_SHEET_ID: 'planilla-ayc' };
  ok(M.empresasEncendidas(apagada).length === 1 && M.empresaDeHost('panel.asadosycorderos.cl', apagada) === M.CASA,
    'sin su planilla, Asados y Corderos está apagada: su dirección se atiende como la casa');
  ok(M.empresaDeHost('panel.asadosycorderos.cl', env) === M.AYC && M.empresaDeHost('PANEL.asadosycorderos.cl:443', env) === M.AYC,
    'encendida, su dirección es suya (sin mirar mayúsculas ni el puerto)');
  ok(['panel.brasasdelopirque.cl', 'landing-pirque-alpha.vercel.app', 'landing-pirque-git-x.vercel.app', 'localhost:3000', '']
    .every((h) => M.empresaDeHost(h, env) === M.CASA), 'cualquier otra dirección es de la casa');
  ok(M.empresaDeHost('otra.cl', { ...env, AYC_PANEL_HOSTS: 'otra.cl, 127.0.0.1:3125' }) === M.AYC
    && M.direccionDe(M.AYC, { ...env, AYC_PANEL_HOSTS: '127.0.0.1:3125' }) === 'http://127.0.0.1:3125'
    && M.direccionDe(M.AYC, env) === 'https://panel.asadosycorderos.cl',
    'las direcciones se pueden cambiar por variable, y a un computador se va sin https');

  // En una versión de prueba la empresa se elige con una cookie; en producción, nunca.
  const pide = (host: string, cookie = '') => ({ get: (n: string) => (n === 'host' ? host : n === 'cookie' ? cookie : null) });
  const prev = { ...env, VERCEL_ENV: 'preview' }; const prod = { ...env, VERCEL_ENV: 'production' };
  ok(M.esDePrueba(prev) && !M.esDePrueba(prod) && !M.esDePrueba(env) && M.esDePrueba({ NODE_ENV: 'development' }),
    'es de prueba una versión de prueba de Vercel o un computador; producción, no');
  ok(M.empresaDe(pide('landing-pirque-git-x.vercel.app', 'sesion=abc; empresa=asados-y-corderos'), prev) === M.AYC
    && M.empresaDe(pide('landing-pirque-git-x.vercel.app'), prev) === M.CASA
    && M.empresaDe(pide('landing-pirque-git-x.vercel.app', 'empresa=inventada'), prev) === M.CASA,
    'en una versión de prueba manda la cookie, si nombra una empresa encendida; sin ella, la casa');
  ok(M.empresaDe(pide('panel.brasasdelopirque.cl', 'empresa=asados-y-corderos'), prod) === M.CASA
    && M.empresaDe(pide('panel.asadosycorderos.cl', 'empresa=lo-pirque'), prod) === M.AYC,
    'en producción la cookie no se mira: manda la dirección');
  ok(M.empresaDe(pide('x.vercel.app', 'empresa=asados-y-corderos'), { VERCEL_ENV: 'preview' }) === M.CASA,
    'y con la otra empresa apagada, tampoco');

  // La pestaña de cuentas: la columna del rol en la otra empresa.
  const base = [['Nombre', 'Usuario', 'Rol', 'Activo', 'Clave (huella)', 'Vista gerencia', 'Avisos leídos'],
                ['Ana', 'ana', 'vendedor', 'Sí', 'h', 'No', ''], ['Beto', 'beto', 'encargado', 'Sí', 'h', 'No', '']];
  ok(U.leerUsuariosDe(base).every((u) => !u.roles) && U.aFilasUsuarios(U.leerUsuariosDe(base))[0].length === 7,
    'una pestaña de antes se lee igual, y mientras nadie tenga rol en otra empresa se escribe igual');
  const conRol = [[...base[0], 'rol asados y corderos'], [...base[1], 'Vendedor'], [...base[2], 'jefazo']];
  const lista = U.leerUsuariosDe(conRol);
  ok(lista[0].roles?.[M.AYC] === 'vendedor' && !lista[1].roles,
    'el rol en la otra empresa se lee por el nombre de su columna; uno mal escrito no da acceso');
  const vuelta = U.aFilasUsuarios(lista);
  ok(vuelta[0][7] === 'Rol Asados y Corderos' && vuelta[1][7] === 'vendedor' && vuelta[2][7] === '',
    'y va y vuelve de la planilla en su columna, al final');
  const vista = U.vistaDeEmpresa(lista, M.AYC);
  ok(vista.length === 1 && vista[0].usuario === 'ana' && vista[0].rol === 'vendedor' && U.vistaDeEmpresa(lista, M.CASA) === lista,
    'desde la otra empresa se ven solo quienes entran ahí, con el rol que tienen ahí');
  ok(U.rolEn(lista[1], M.AYC) === '' && U.rolEn(lista[1], M.CASA) === 'encargado'
    && U.otrasDe(lista[0], M.CASA, [M.CASA, M.AYC]).join() === M.AYC && U.otrasDe(lista[1], M.CASA, [M.CASA, M.AYC]).length === 0
    && U.otrasDe(lista[0], M.AYC, [M.CASA, M.AYC]).join() === M.CASA,
    'sin rol en una empresa no se entra ni se pasa a ella');

  // La sesión es de una empresa, y el pase no es una sesión.
  const de = async (d: Parameters<typeof S.firmarSesion>[0], dura?: number) =>
    S.firmarSesion(d, 'secreto', 1000, dura);
  const vieja = await S.leerSesion(await de({ usuario: 'Ana', rol: 'vendedor' }), 'secreto', 1001);
  ok(vieja?.empresa === M.CASA, 'una sesión sin empresa —las de antes— es de la casa');
  const deAyc = await S.leerSesion(await de({ usuario: 'Ana', rol: 'vendedor', empresa: M.AYC, otras: [M.CASA] }), 'secreto', 1001);
  ok(deAyc?.empresa === M.AYC && deAyc.otras?.join() === M.CASA, 'la sesión lleva su empresa y a cuáles puede pasar');
  const pase = await de({ usuario: 'Ana', rol: 'vendedor', empresa: M.AYC, pase: true }, S.DURACION_PASE);
  ok((await S.leerSesion(pase, 'secreto', 1001)) === null, 'un pase no abre nada como sesión');
  ok((await S.leerPase(pase, 'secreto', 1001))?.empresa === M.AYC, 'se canjea como pase, con su empresa');
  ok((await S.leerPase(pase, 'secreto', 1000 + S.DURACION_PASE + 1)) === null, 'y vence al minuto');
  ok((await S.leerPase(await de({ usuario: 'Ana', rol: 'vendedor' }), 'secreto', 1001)) === null,
    'una sesión no se canjea como pase');

  // Lo leído en una petición no se cruza entre empresas.
  const E = await import('./empresa.ts');
  const antes = process.env.AYC_GOOGLE_SHEET_ID;
  process.env.AYC_GOOGLE_SHEET_ID = 'planilla-ayc';
  ok(E.empresaPorId(M.AYC).id === M.AYC && E.empresaPorId(M.AYC).planilla === 'planilla-ayc'
    && E.empresaPorId(M.AYC).tienda.dominio === '' && E.empresaPorId('inventada').id === M.CASA,
    'Asados y Corderos tiene su planilla y no tiene tienda; una empresa que no existe es la casa');
  ok(E.empresaDeLaPeticion(new Request('http://x/', { headers: { host: 'panel.asadosycorderos.cl' } })).id === M.AYC
    && E.empresaDeLaPeticion(new Request('http://x/', { headers: { host: 'panel.brasasdelopirque.cl' } })).id === M.CASA,
    'la empresa de una petición sale de su dirección');
  if (antes === undefined) delete process.env.AYC_GOOGLE_SHEET_ID; else process.env.AYC_GOOGLE_SHEET_ID = antes;
  ok(E.empresaPorId(M.AYC).id === M.CASA, 'apagada, pedirla por su id entrega la casa');
}

console.log('\nLa agenda del vendedor y sus notas (2026-11-23)');
{
  const A = await import('./agenda.ts');
  const N = await import('./notas.ts');
  const L = await import('./listaCotizaciones.ts');
  const HOY = '2026-11-13';
  const cfg = { seguimientoDias: 5, avisoEvento: 14 };
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Borrador', fecha: '2026-12-20', periodo: '',
    creado: '2026-11-01 10:00', creadoPor: 'Jorge', socio: '', idReserva: '', invitados: 0, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', cliente: 'X',
    recontactar: '', redactarAntes: '', seguimientoDias: null, avisoEvento: null, ...x } as unknown as Presupuesto);

  // El próximo contacto: lo elegido manda; si no, el recordatorio de siempre.
  const mandada = cot({ id: 'M', estado: 'Enviada', enviada: '2026-11-03', validoHasta: '2026-11-30' });
  const auto = A.proximoContacto(mandada, HOY, cfg);
  ok(auto?.motivo === 'sinRespuesta' && auto.fecha === HOY && auto.dias === 10,
     'una mandada sin respuesta hace 10 días se contacta hoy, como decía Esperando respuesta');
  const elegida = A.proximoContacto({ ...mandada, recontactar: '2026-11-17' } as Presupuesto, HOY, cfg);
  ok(elegida?.motivo === 'elegida' && elegida.fecha === '2026-11-17',
     'si el vendedor eligió el día, ese día manda sobre el recordatorio de siempre');
  const prox = A.proximoContacto(cot({ id: 'R', estado: 'Enviada', enviada: '2026-11-10', validoHasta: '2026-11-30' }), HOY, cfg);
  ok(prox?.fecha === '2026-11-15' && prox.motivo === 'sinRespuesta',
     'una mandada hace 3 días se recuerda sola en 2 días más (los 5 de Configuración)');
  ok(A.proximoContacto(cot({ estado: 'Perdida', recontactar: '2026-11-14' }), HOY, cfg) === null
     && A.proximoContacto(cot({ estado: 'Cancelada', recontactar: '2026-11-14' }), HOY, cfg) === null,
     'una perdida o cancelada no se contacta, aunque tenga día');
  ok(A.proximoContacto(cot({ estado: 'Ganada', idReserva: 'R1', fecha: '2026-11-10', recontactar: '2026-11-14' }), HOY, cfg) === null,
     'una ganada cuyo evento ya pasó no se recuerda');

  // La agenda: una fila por grupo, lo atrasado primero, por redactar con su plazo.
  const lista = [
    mandada,
    cot({ id: 'E2', grupo: 'M', estado: 'Enviada', enviada: '2026-11-03', validoHasta: '2026-11-30', recontactar: '2026-11-12' }),
    cot({ id: 'C1', estado: 'Candidato', redactarAntes: '2026-11-12', cliente: 'Beta' }),
    cot({ id: 'C2', estado: 'Borrador', redactarAntes: '2026-11-15', cliente: 'Alfa' }),
    cot({ id: 'C3', estado: 'Borrador', cliente: 'Gamma' }),
    cot({ id: 'C4', estado: 'Candidato', recontactar: '2026-11-13', cliente: 'Delta' }),
    cot({ id: 'L', estado: 'Enviada', enviada: '2026-11-12', validoHasta: '2026-11-30', recontactar: '2026-12-01' })
  ];
  const ag = A.agendaDe(lista, HOY, cfg);
  ok(ag.contactar.length === 2 && ag.contactar[0].p.id === 'E2' && ag.contactar[0].cuando === 'atrasado'
     && ag.contactar[1].p.id === 'C4' && ag.contactar[1].cuando === 'hoy',
     'contactar: una fila por grupo (la A y la B juntas, con el día más próximo), lo atrasado primero, y nada más allá de 7 días');
  ok(ag.redactar.map((x) => x.p.id).join() === 'C1,C2,C4,C3'
     && ag.redactar[0].cuando === 'atrasado' && ag.redactar[1].cuando === 'proximo' && ag.redactar[2].cuando === 'sinPlazo',
     'por redactar: los candidatos y borradores por su plazo prometido, los sin plazo al final');
  const cuentas = A.cuentasDeHoy(ag);
  ok(cuentas.hoy === 3 && cuentas.atrasadas === 2 && cuentas.semana === 1,
     'para hoy cuenta lo atrasado y lo de hoy, de las dos listas');
  ok(A.fraseDe(ag.contactar[0], HOY).texto === 'Quedaste en contactarlo el jue 12 nov (hace 1 día)'
     && A.fraseDe(ag.redactar[1], HOY).texto === 'Mandarla antes del dom 15 nov'
     && A.fraseDe({ p: mandada, tipo: 'contactar', fecha: HOY, cuando: 'hoy', motivo: 'sinRespuesta', dias: 10 }, HOY).texto
        === 'Mandada hace 10 días sin respuesta',
     'cada fila dice qué toca y desde cuándo, y el recordatorio de siempre dice lo mismo de antes');
  ok(A.fechaDeAgenda('2026-11-12', HOY) === null && A.fechaDeAgenda('', HOY) === '' && A.fechaDeAgenda('2026-11-20', HOY) === '2026-11-20',
     'una fecha de la agenda es de hoy en adelante, o ninguna');

  // La Lista: el próximo paso y la tarjeta de la agenda.
  const ctx = { hoy: HOY, todas: lista, cobros: [], lineas: [], ganadaEl: {}, seguimiento: cfg };
  ok(L.proximosPasos(lista[5], ctx)[0]?.texto === 'contactar hoy' && L.proximosPasos(lista[2], ctx).some((x) => x.texto === 'mandarla: prometida el jue 12 nov')
     && L.proximosPasos(lista[4], ctx).some((x) => x.texto === 'sin mandar'),
     'la fila de la lista dice a quién contactar hoy y qué cotización prometida falta mandar');
  ok(L.tocaHoy(lista[2], ctx) && L.tocaHoy(lista[5], ctx) && !L.tocaHoy(lista[3], ctx) && !L.tocaHoy(lista[6], ctx),
     'el filtro de la agenda es lo que toca hoy');

  // Las notas: quién las lee, por día, y quién las corrige.
  const filas = [
    ['ID', 'ID Presupuesto', 'ID Cliente', 'Cuándo', 'Quién', 'Medio', 'Nota'],
    ['N-1', 'M', 'C-0001', '2026-11-12 10:00', 'Jorge', 'llamada', 'Lo está pensando'],
    ['N-2', 'M', 'C-0001', '2026-11-13 09:30', 'Jorge', 'WhatsApp', 'Pidió cambiar el menú'],
    ['N-3', 'Z', 'C-0002', '2026-11-13 11:00', 'Daniela', '', 'Otra'],
    ['N-4', 'M', 'C-0001', '2026-11-13 12:00', 'Jorge', '', '']
  ];
  const notas = N.leerNotasDe(filas);
  ok(notas.length === 3 && notas[0].medio === 'Llamada' && notas[2].medio === '',
     'una nota sin texto no cuenta, y el medio se lee sin importar mayúsculas');
  ok(N.filaNota(filas[0], { ...notas[0] }).join('|') === 'N-1|M|C-0001|2026-11-12 10:00|Jorge|Llamada|Lo está pensando',
     'una nota se escribe en sus columnas');
  const cots = [{ id: 'M', grupo: '', creadoPor: 'Jorge' }, { id: 'Z', grupo: '', creadoPor: 'Daniela' }];
  ok(N.notasVisibles(notas, cots, 'vendedor', 'Jorge').map((n) => n.id).join() === 'N-1,N-2'
     && N.notasVisibles(notas, cots, 'gerencia', 'Rodrigo').length === 3
     && N.notasVisibles(notas, cots, 'pagos', 'Verónica').length === 0
     && N.notasVisibles(notas, cots, 'gerente', 'Marcela').length === 0,
     'las notas las leen su vendedor y la gerencia: pagos y operaciones no');
  ok(N.puedeVerNotas('admin', 'Paula', 'Jorge') && N.puedeVerNotas('vendedor', 'Jorge', 'Jorge')
     && !N.puedeVerNotas('vendedor', 'Daniela', 'Jorge'),
     'el administrador también las lee; otro vendedor no');
  const dias = N.notasPorDia(N.notasDelGrupo(notas, 'M'));
  ok(dias.length === 2 && dias[0][0] === '2026-11-13' && dias[1][0] === '2026-11-12',
     'el historial va por día, el más nuevo primero');
  ok(N.sePuedeCorregir(notas[1], 'Jorge', HOY) && !N.sePuedeCorregir(notas[0], 'Jorge', HOY)
     && !N.sePuedeCorregir(notas[1], 'Daniela', HOY),
     'una nota la corrige su autor el mismo día; después es historia');
}

// ---------- El cobro en el local (2026-11-23, `cobroLocal.ts`) ----------
{
  const C = await import('./cobroLocal.ts');
  const lista = C.leerCobroLocal('Tarjeta 26500|efectivo 50000|Efectivo 1000|Cheque 3|Transferencia 0');
  ok(lista.map((p) => `${p.medio}:${p.monto}`).join() === 'Efectivo:51000,Tarjeta:26500',
     'el cobro se lee en su orden, junta un medio repetido y salta lo que no se entiende');
  ok(C.escribirCobroLocal([{ medio: 'Tarjeta', monto: 10 }, { medio: 'Efectivo', monto: 20.4 }]) === 'Efectivo 20|Tarjeta 10',
     'se guarda un medio una vez, en su orden y en pesos enteros');
  ok(C.yaPagado({ estadoPago: 'paid', monto: 176000 }) === 176000
     && C.yaPagado({ estadoPago: 'partially_paid', monto: 300000, abonado: 90000 }) === 90000
     && C.yaPagado({ estadoPago: 'pending', monto: 200000 }) === 0,
     'ya pagado: todo si está pagada, lo abonado si está abonada, nada si está por pagar');
  ok(C.faltaPorCobrar({ estadoPago: 'paid', monto: 176000, valorFinal: 200000 }) === 24000
     && C.faltaPorCobrar({ estadoPago: 'paid', monto: 176000, valorFinal: 150000 }) === 0
     && C.faltaPorCobrar({ estadoPago: 'pending', monto: 98000, valorFinal: null }) === 98000
     && C.faltaPorCobrar({ estadoPago: 'pending', monto: 98000, valorFinal: 120000, cobroCerrado: 'x · y' }) === 0,
     'falta: el valor final menos lo pagado (sin valor final, el monto), nunca negativo, y nada si ya se cobró');
  const bien = C.limpiarCobro([{ medio: 'efectivo', monto: 20000 }, { medio: 'Tarjeta', monto: '4000' }], 24000);
  ok('lista' in bien && C.escribirCobroLocal(bien.lista) === 'Efectivo 20000|Tarjeta 4000', 'un cobro que suma justo lo que falta pasa');
  const corto = C.limpiarCobro([{ medio: 'Efectivo', monto: 20000 }], 24000);
  const largo = C.limpiarCobro([{ medio: 'Efectivo', monto: 30000 }], 24000);
  ok('error' in corto && /faltan \$4\.000/.test(corto.error) && 'error' in largo && /propina/.test(largo.error),
     'lo cobrado tiene que sumar justo: si falta lo dice, y si sobra manda a la propina');
  ok('error' in C.limpiarCobro([{ medio: 'Cheque', monto: 24000 }], 24000) && 'error' in C.limpiarCobro([], 24000)
     && 'error' in C.limpiarCobro([{ medio: 'Efectivo', monto: 10 }], 0),
     'un medio que no es de la lista, nada elegido o nada que cobrar se rechazan');
  ok(C.efectivoDe(C.leerCobroLocal('Efectivo 20000|Tarjeta 4000')) === 20000
     && C.llevaTransferencia(C.leerCobroLocal('Transferencia 1')) && !C.llevaTransferencia(C.leerCobroLocal('Tarjeta 1')),
     'el efectivo es lo que va a la caja; una transferencia pide comprobante');
  const m = C.marcaCobro('2026-11-14 18:40', 'Fernanda', { estadoPago: 'partially_paid', abonado: 90000 });
  const p = C.partesMarcaCobro(m);
  ok(p?.quien === 'Fernanda' && p.estadoAntes === 'partially_paid' && p.abonadoAntes === 90000
     && C.partesMarcaCobro(C.marcaCobro('c', 'q', { estadoPago: 'pending' }))?.abonadoAntes === null,
     'la marca del cobro guarda cómo estaba el pago, para deshacerlo');
  ok(C.estadoConCobroLocal('pending', m) === 'paid' && C.estadoConCobroLocal('partially_paid', m) === 'paid'
     && C.estadoConCobroLocal('refunded', m) === 'refunded' && C.estadoConCobroLocal('pending', '') === 'pending',
     'Shopify no devuelve a por pagar lo cobrado en la mesa, pero una devolución de allá manda');
  const SH = await import('./shopify.ts');
  const campos = SH.camposDeShopify({ id: '1', fecha: '2026-11-14', nombre: 'A', email: '', telefono: '', menu: '', personas: 2,
    monto: 1, tipoPago: '', estadoPago: 'pending', creada: '', asistencia: '', notaPago: '', eventoCRM: '', anotadaPor: '',
    cobroLocal: 'Efectivo 1', comprobanteCobro: 'x', cobroCerrado: 'y' });
  ok(!('cobroLocal' in campos) && !('comprobanteCobro' in campos) && !('cobroCerrado' in campos),
     'la sincronización con Shopify no pisa el cobro de la mesa');
  const PL = await import('./plata.ts');
  const base = { id: '7001', fecha: '2026-11-14', nombre: 'A', email: '', telefono: '', menu: '', personas: 2, monto: 98000,
    tipoPago: 'Solo reserva' as const, estadoPago: 'paid', creada: '', asistencia: '', notaPago: '', eventoCRM: '', anotadaPor: '', fila: 5 };
  ok(!PL.pagoPorRevisar({ ...base, pagoAnotado: '2026-11-14 18:40 · Fernanda' }, false)
     && PL.pagoPorRevisar({ ...base, cobroLocal: 'Transferencia 98000', pagoAnotado: '2026-11-14 18:40 · Fernanda' }, false),
     'una de Shopify cobrada en la mesa con transferencia le llega a pagos; una pagada en la tienda no');
  {
    const anotada = { ...base, id: 'MANUAL-9', pagoAnotado: '2026-11-14 18:40 · Fernanda' };
    ok(!PL.pagoPorRevisar({ ...anotada, cobroLocal: 'Tarjeta 98000' }, false)
       && !PL.pagoPorRevisar({ ...anotada, cobroLocal: 'Efectivo 98000' }, false)
       && !PL.pagoPorRevisar({ ...anotada, cobroLocal: 'Efectivo 50000|Tarjeta 48000' }, false)
       && PL.pagoPorRevisar({ ...anotada, cobroLocal: 'Tarjeta 48000|Transferencia 50000' }, false)
       && PL.pagoPorRevisar(anotada, false),
       'con tarjeta o efectivo no se revisa; con transferencia, o sin saber cómo se pagó, sí (2026-12-22)');
  }
  ok(PL.firmaPago(base) === PL.firmaPago({ ...base, cobroLocal: '' })
     && PL.firmaPago(base) !== PL.firmaPago({ ...base, cobroLocal: 'Efectivo 98000' }),
     'la firma de un pago de antes no cambia; con cobro en la mesa, sí');
}

// ---------- La caja chica (2026-11-23, `caja.ts`) ----------
{
  const K = await import('./caja.ts');
  const filas = [
    ['ID', 'Fecha', 'Cuándo', 'Tipo', 'Monto', 'Detalle', 'Quién', 'Para', 'Recibido', 'Comprobante', 'Reserva', 'Revisado'],
    ['K-1', '2026-11-14', '2026-11-14 12:00', 'Saldo inicial', '7000', '', 'fernanda', '', '', '', '', ''],
    ['K-2', '2026-11-14', '2026-11-14 18:40', 'cobro', '50.000', 'Mesa de Toro', 'fernanda', '', '', '', '7001', ''],
    ['K-3', '2026-11-14', '2026-11-14 19:00', 'Gasto', '3000', 'Hielo', 'fernanda', '', '', 'f1', '', ''],
    ['K-4', '2026-11-14', '2026-11-14 20:00', 'Entrega', '40000', '', 'fernanda', 'cristobal', '2026-11-14 20:10 · cristobal · 39000', '', '', ''],
    ['K-5', '2026-11-15', '2026-11-15 10:00', 'Depósito', '30000', '', 'cristobal', '', '', 'f2', '', ''],
    ['K-6', '2026-11-15', '2026-11-15 18:00', 'Entrega', '5000', '', 'fernanda', 'cristobal', '', '', '', ''],
    ['', '2026-11-15', '', 'Gasto', '1', '', '', '', '', '', '', ''],
    ['K-8', '2026-11-15', '', 'Regalo', '1', '', '', '', '', '', '', '']
  ];
  const movs = K.leerCajaDe(filas);
  ok(movs.length === 6 && movs[1].tipo === 'Cobro' && movs[1].monto === 50000, 'la caja se lee: sin id o con un tipo raro, no cuenta');
  // A quién se le entrega (2026-11-24): operaciones y gerencia, sin la propia.
  const cuentasK = [
    { usuario: 'vero', nombre: 'Verónica Lagos', rol: 'pagos', activo: true },
    { usuario: 'admin', nombre: 'Admin', rol: 'admin', activo: true },
    { usuario: 'rodrigo', nombre: 'Rodrigo Vera', rol: 'gerencia', activo: true },
    { usuario: 'cris', nombre: 'Cristóbal Cornejo', rol: 'gerente', activo: true },
    { usuario: 'ana', nombre: 'Ana Ruiz', rol: 'gerencia', activo: true },
    { usuario: 'viejo', nombre: 'Pedro Antiguo', rol: 'gerente', activo: false },
    { usuario: 'tomas', nombre: 'Tomás Herrera', rol: 'encargado', activo: true }
  ];
  ok(JSON.stringify(K.quienesRecibenCaja(cuentasK, 'Tomás Herrera').map((d) => d.nombre))
     === JSON.stringify(['Cristóbal Cornejo', 'Ana Ruiz', 'Rodrigo Vera', 'Verónica Lagos']),
     'la caja se entrega a operaciones (primero), a la gerencia y a pagos, todos a la vista: ni el administrador ni una cuenta apagada');
  ok(!K.quienesRecibenCaja(cuentasK, 'Cristóbal Cornejo').some((d) => d.nombre === 'Cristóbal Cornejo')
     && !K.quienesRecibenCaja(cuentasK, 'cris').some((d) => d.nombre === 'Cristóbal Cornejo'),
     'y nunca a uno mismo, por nombre o por usuario');
  const s = K.saldosDeCaja(movs);
  ok(s.enCaja === 7000 + 50000 - 3000 - 40000 - 5000 && s.porRecibir === 5000,
     'en la caja: lo que entró menos los gastos y las entregas; lo entregado sin confirmar, por recibir');
  ok(s.enManos.length === 1 && s.enManos[0].persona === 'cristobal' && s.enManos[0].monto === 39000 - 30000,
     'en la mano: lo recibido menos lo depositado');
  ok(s.diferencias.length === 1 && s.diferencias[0].recibido === 39000 && s.diferencias[0].entregado === 40000,
     'una entrega recibida con otro monto se marca');
  ok(K.porRecibirDe(movs, { usuario: 'Cristobal' }).map((m) => m.id).join() === 'K-6'
     && K.porRecibirDe(movs, { usuario: 'fernanda' }).length === 0,
     'por recibir: las entregas a esa persona que no confirmó');
  ok(K.porRevisarCaja(movs).map((m) => m.id).join() === 'K-1,K-3,K-4,K-5',
     'pagos revisa todo menos los cobros y lo que va en camino');
  const yoF = { usuario: 'fernanda' };
  const op = { movs, cuenta: yoF, puedeRecibir: false, tieneComprobante: true, destinos: ['cristobal', 'veronica'] };
  ok('error' in K.limpiarMovimiento({ tipo: 'Saldo inicial', monto: 7000 }, op), 'el saldo inicial va una sola vez');
  const g = K.limpiarMovimiento({ tipo: 'gasto', monto: '$2.500', detalle: ' Gas  ' }, op);
  ok('nuevo' in g && g.nuevo.monto === 2500 && g.nuevo.detalle === 'Gas', 'un gasto con su boleta y en qué, pasa');
  ok('error' in K.limpiarMovimiento({ tipo: 'Gasto', monto: 2500, detalle: 'Gas' }, { ...op, tieneComprobante: false })
     && 'error' in K.limpiarMovimiento({ tipo: 'Gasto', monto: 2500 }, op)
     && 'error' in K.limpiarMovimiento({ tipo: 'Gasto', monto: 99999, detalle: 'x' }, op),
     'un gasto sin boleta, sin decir en qué o por más de lo que hay, no');
  ok('nuevo' in K.limpiarMovimiento({ tipo: 'Entrega', monto: 9000, para: 'Cristobal' }, op)
     && 'error' in K.limpiarMovimiento({ tipo: 'Entrega', monto: 9000, para: 'fernanda' }, { ...op, destinos: ['fernanda'] })
     && 'error' in K.limpiarMovimiento({ tipo: 'Entrega', monto: 9000, para: 'pedro' }, op),
     'se entrega a alguien que recibe la caja, no a una misma ni a cualquiera');
  const yoC = { ...op, cuenta: { usuario: 'cristobal' }, puedeRecibir: true };
  ok('nuevo' in K.limpiarMovimiento({ tipo: 'Depósito', monto: 9000 }, yoC)
     && 'error' in K.limpiarMovimiento({ tipo: 'Depósito', monto: 9001 }, yoC)
     && 'error' in K.limpiarMovimiento({ tipo: 'Compra', monto: 100 }, yoC)
     && 'error' in K.limpiarMovimiento({ tipo: 'Depósito', monto: 100 }, op)
     && 'error' in K.limpiarMovimiento({ tipo: 'Cobro', monto: 100 }, op),
     'depósito o compra: quien recibió, hasta lo que tiene en la mano; un cobro no se anota a mano');
  ok(K.sePuedeBorrar(movs[2], yoF, false) === '' && K.sePuedeBorrar(movs[1], yoF, true) !== ''
     && K.sePuedeBorrar(movs[3], yoF, false) !== '' && K.sePuedeBorrar(movs[2], { usuario: 'otra' }, false) !== ''
     && K.sePuedeBorrar({ ...movs[2], revisado: 'x · v' }, yoF, false) !== '' && K.sePuedeBorrar({ ...movs[2], revisado: 'x · v' }, yoF, true) === '',
     'borra su autor mientras nadie lo revise ni lo reciba; pagos, siempre; un cobro, nunca desde acá');
  const fila = K.filaCaja(filas[0], { ...movs[1] });
  ok(fila[3] === 'Cobro' && fila[4] === 50000 && fila[10] === '7001', 'un movimiento se escribe en sus columnas');
  ok(K.efectivoDelDia(movs, '2026-11-14') === 50000, 'el efectivo de las mesas de un día');
  const A = await import('./aprobaciones.ts');
  const deCaja = A.pendientesDeCaja(movs, { usuario: 'cristobal' }, { recibe: true, revisa: true });
  ok(deCaja.length === 2 && deCaja[0].que === 'recibir' && deCaja[0].monto === 5000 && deCaja[0].pide === 'fernanda'
     && deCaja[1].que === 'revisar' && deCaja[1].cuantos === 4 && deCaja[1].diferencias === 1,
     'la bandeja: la entrega por recibir y, para pagos, cuántos movimientos faltan');
  const cobrada = { id: '7001', fecha: '2026-11-14', nombre: 'Martín', email: '', telefono: '', menu: '', personas: 3, monto: 94000,
    tipoPago: '' as const, estadoPago: 'paid', creada: '', asistencia: '', notaPago: '', eventoCRM: '', anotadaPor: '', fila: 9,
    cobroLocal: 'Transferencia 15000|Tarjeta 3000', cobroCerrado: '2026-11-14 18:40 · Tomás · antes paid/', pagoAnotado: '2026-11-14 18:40 · Tomás' };
  const pp = A.pendientesDePago([cobrada]);
  ok(pp.length === 1 && pp[0].cobrado === 18000 && pp[0].pide === 'Tomás' && /Transferencia \$15\.000/.test(pp[0].cobro ?? ''),
     'la bandeja de pagos dice lo cobrado en la mesa y cómo, no el total de la reserva');
  ok(A.pendientesDeCaja(movs, { usuario: 'fernanda' }, { recibe: false, revisa: false }).length === 0,
     'quien no recibe ni revisa no ve nada de la caja en la bandeja');
}

{
  // --- Lo cobra otra empresa (2026-11-23): el karting va aparte del total ---
  const M = await import('./menus.ts');
  const P = await import('./presupuestos.ts');
  const C = await import('./cotizar.ts');
  const F = await import('./fudo.ts');
  const kart = M.nuevoProducto({ nombre: 'Karting', tipo: 'Extra', sitioPublico: false, cotizacion: true,
    precioCotizacion: 35000, iva: '+ IVA', loCobra: 'Karting Pirque' });
  const brasasC = M.nuevoProducto({ nombre: 'Brasas', sitioPublico: false, cotizacion: true,
    precioCotizacion: 70000, iva: '+ IVA' });
  const cat = [kart, brasasC];
  const vueltaM = M.leerMenusDe(M.aFilasMenus(cat));
  ok(vueltaM[0].loCobra === 'Karting Pirque' && vueltaM[1].loCobra === '',
     'quién cobra un producto se escribe y se vuelve a leer');
  ok(M.limpiarProducto({ nombre: 'X', tipo: 'Menú', loCobra: 'Otra' }).loCobra === ''
     && M.limpiarProducto({ nombre: 'X', tipo: 'Extra', loCobra: ' Otra ' }).loCobra === 'Otra',
     'solo un extra lo cobra otra empresa: un menú es nuestro');
  const lineasK = C.prepararLineas([
    { presupuesto: 'P1', concepto: 'Brasas', cantidad: 10, precio: 70000, personas: 0, ivaIncluido: false },
    { presupuesto: 'P1', concepto: 'karting', cantidad: 10, precio: 35000, personas: 0, ivaIncluido: false }
  ], cat, 10, false);
  ok(lineasK[1].loCobra === 'Karting Pirque' && lineasK[0].loCobra === '',
     'al preparar las líneas, quién cobra sale del catálogo');
  ok(P.cuentasDe(lineasK).total === 833000,
     'el total deja fuera lo que cobra otra empresa');
  const otrasK = P.otrasEmpresas(lineasK);
  ok(otrasK.length === 1 && otrasK[0].empresa === 'Karting Pirque' && otrasK[0].total === 416500
     && otrasK[0].conceptos[0] === 'Karting',
     'lo de otras empresas se suma aparte, con IVA, por empresa');
  const encLK = P.ENCABEZADO_LINEAS;
  const vueltaK = P.leerLineasDe([encLK, ...lineasK.map((l) => P.filaLinea(encLK, l))]);
  ok(vueltaK[1].loCobra === 'Karting Pirque' && vueltaK[0].loCobra === '',
     'una línea de otra empresa se escribe y se vuelve a leer así');
  const acordadoK = F.acordadoDe({ id: 'P1', descuento: 0 }, vueltaK, cat);
  ok(acordadoK.lineas.length === 1 && acordadoK.total === 833000,
     'lo que cobra otra empresa no va a la caja de Fudo');
  const pK = { id: 'P1', coordinadas: '' };
  const lineasP1 = vueltaK.map((l) => ({ ...l, presupuesto: 'P1' }));
  ok(P.porCoordinar(pK, lineasP1).map((x) => x.empresa).join() === 'Karting Pirque',
     'lo de otra empresa queda por coordinar');
  const marcada = P.marcarCoordinada('', 'karting pirque', 'Daniela', '2026-11-24 10:00', true);
  ok(P.porCoordinar({ ...pK, coordinadas: marcada }, lineasP1).length === 0
     && P.coordinadasDe(marcada).get('karting pirque')?.quien === 'Daniela'
     && P.marcarCoordinada(marcada, 'Karting Pirque', 'x', 'y', false) === '',
     'marcado coordinado deja de estar pendiente, con quién lo marcó; y se puede deshacer');
}

{
  console.log('\nLas otras empresas (2026-11-24)');
  const OE = await import('./otrasEmpresas.ts');
  const filasOE = OE.aFilasOtrasEmpresas([
    OE.limpiarOtraEmpresa({ nombre: ' Karting Pirque ', rut: '76.111.222-3', contacto: 'Pedro Soto', telefono: '+56 9 5555 1234' }),
    OE.limpiarOtraEmpresa({ nombre: 'Quesería', activa: 'no' })
  ]);
  const leidasOE = OE.leerOtrasEmpresasDe([...filasOE, ['karting pirque', 'otro']]);
  ok(leidasOE.length === 2 && leidasOE[0].nombre === 'Karting Pirque' && leidasOE[0].activa && !leidasOE[1].activa
     && leidasOE[0].rut === '76.111.222-3',
     'una empresa se escribe y se vuelve a leer igual; una repetida (sin mayúsculas) cuenta una vez');
  ok(OE.empresaDe(leidasOE, 'KARTING PIRQUE')?.contacto === 'Pedro Soto'
     && OE.sinFicha(['Karting Pirque', '', 'Transfer Sur', 'transfer sur'], leidasOE).join() === 'Transfer Sur',
     'se encuentra por nombre sin mayúsculas, y los nombres que un producto usa sin estar en la lista salen una vez');
  ok(OE.datosEnFrase(leidasOE[0]) === 'RUT 76.111.222-3 · Pedro Soto · +56 9 5555 1234' && OE.datosEnFrase(undefined) === '',
     'sus datos en una frase, solo lo que tiene');
  const puntosOE = OE.puntosDelContrato([{ empresa: 'karting pirque', total: 833000, conceptos: ['Karting'] }], leidasOE,
    (n) => '$' + n.toLocaleString('es-CL'));
  ok(puntosOE[0] === 'Karting: Karting Pirque, RUT 76.111.222-3, por **$833.000** (IVA incluido).',
     'la línea del contrato: lo suyo, la empresa con su RUT y cuánto');
  const msgOE = OE.mensajeParaCoordinar({ empresa: leidasOE[0], negocio: 'Brasas de Lo Pirque', dia: 'sábado 28 de noviembre',
    invitados: 80, conceptos: [{ concepto: 'Karting', cantidad: 20 }] });
  ok(msgOE === 'Hola Pedro, te escribo de Brasas de Lo Pirque. Tenemos un evento el sábado 28 de noviembre con 80 personas y quieren Karting para 20. ¿Lo coordinamos?',
     'el mensaje para coordinar dice el día, la gente y lo que se pidió');
  {
    // No pagan comisión: lo de otra empresa no entra en el total, que es la base de la comisión.
    const PP = await import('./presupuestos.ts');
    const base = PP.cuentasDe([
      { cantidad: 10, precio: 50000, descuento: 0, ivaIncluido: false, loCobra: '' },
      { cantidad: 10, precio: 35000, descuento: 0, ivaIncluido: false, loCobra: 'Karting Pirque' }
    ], 0);
    ok(base.subtotal === 500000, 'lo que cobra otra empresa no entra en nuestro neto: no paga comisión ni va en nuestra boleta');
  }

  console.log('\nLas promociones del sitio (2026-11-23)');
  const M = await import('./menus.ts');
  const PR = await import('./promociones.ts');
  const prod = (nombre: string, x: Partial<import('./menus.ts').Menu>) =>
    M.nuevoProducto({ nombre, sitioPublico: false, cotizacion: true, iva: '+ IVA', ...x });
  const cat = [
    prod('Lo Pirque', { precioCotizacion: 50000 }), prod('Brasas', { precioCotizacion: 70000 }),
    prod('Niños', { precioCotizacion: 19000, iva: 'Incluido' }),
    prod('Show ecuestre', { tipo: 'Show', cobro: 'Monto fijo', precioCotizacion: 300000 }),
    prod('Arriendo del recinto', { tipo: 'Arriendo', cobro: 'Monto fijo', precioCotizacion: 2500000 }),
    prod('Karting', { tipo: 'Extra', precioCotizacion: 35000, loCobra: 'Karting Pirque' }),
    prod('Sin precio', { tipo: 'Extra' })
  ];
  const gran = PR.nuevaPromocion({ id: 'PR-01', nombre: 'Gran Premio', sitio: 'gran-premio', menus: ['Lo Pirque', 'Brasas'],
    incluye: ['Show ecuestre'], suma: ['Karting'], minimo: 10 });
  const combate = PR.nuevaPromocion({ id: 'PR-02', nombre: 'Combate', sitio: 'combate', menus: ['Brasas'],
    minimo: 10, descuento: 10, arriendo: PR.ARRIENDO_PROMO.semana });
  const campo = PR.nuevaPromocion({ id: 'PR-03', nombre: 'Día de campo', sitio: 'dia-de-campo', menus: ['Lo Pirque'],
    ninos: ['Niños'], minimo: 10 });
  const ctx = {
    catalogo: cat, diasAbiertos: [0, 6], hoy: '2026-11-24',
    fechas: [{ fecha: '2026-11-28', estado: 'Abierta' }, { fecha: '2026-12-05', estado: 'Privada exclusiva' }],
    reglaShow: { desde: 25, minimo: 100000 },
    reglaArriendo: { privado: [{ hasta: 10, minimo: 400000 }, { hasta: 15, minimo: 200000 }], exclusivo: [] },
    reservasDelDia: () => 0
  };
  const sab = PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'brasas', suma: ['Karting'], fecha: '2026-11-28' }, ctx);
  ok(sab.ok && sab.publico && sab.arriendo === 0 && sab.cuentas.total === 999600
     && sab.lineas.some((l) => l.concepto === 'Show ecuestre' && l.precio === 0),
     'un sábado abierto al público: el menú elegido, el show incluido y sin arriendo');
  ok(sab.ok && sab.otras.length === 1 && sab.otras[0].total === 499800 && sab.porPersona === 83300,
     'el karting va aparte del total, con quien lo cobra');
  const mar = PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'Lo Pirque', suma: [], fecha: '2026-12-01' }, ctx);
  ok(mar.ok && !mar.publico && mar.arriendo === 200000
     && mar.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 200000)
     && mar.lineas.some((l) => l.concepto === 'Show ecuestre' && l.precio === 300000),
     'un martes con 12: el arriendo mínimo del tramo y el show con su precio, como en una cotización de vendedor');
  ok(!mar.ok || mar.otras.length === 0, 'sin sumar el karting no hay nada aparte');
  // Lo que se suma, para cuántos (2026-11-24: de 22, solo 15 andan en karting).
  const kart = (cuantos?: number[]) => {
    const r = PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'Brasas', suma: ['karting'], cuantos, fecha: '2026-11-28' }, ctx);
    return r.ok ? r.lineas.find((l) => l.concepto === 'Karting')?.cantidad : -1;
  };
  ok(kart([5]) === 5 && kart() === 12 && kart([40]) === 12 && kart([0]) === 12,
     'el karting sumado va para los que dijo el cliente, sin pasar del grupo; sin el dato, para todos');
  const kart5 = PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'Brasas', suma: ['Karting'], cuantos: [5], fecha: '2026-11-28' }, ctx);
  ok(kart5.ok && sab.ok && kart5.cuentas.total === sab.cuentas.total && kart5.otras[0].total === 208250,
     'sumarlo para menos cambia solo lo aparte: el total y el por persona no se mueven');
  const comb = PR.cotizarPromocion(combate, { adultos: 12, ninos: 0, menu: 'Lo Pirque', suma: [], fecha: '2026-12-01' }, ctx);
  ok(comb.ok && comb.arriendo === 0 && comb.lineas.length === 1 && comb.lineas[0].concepto === 'Brasas'
     && comb.cuentas.total === Math.round(12 * 70000 * 1.19 * 0.9),
     'menú fijo, sin arriendo de lunes a viernes y el descuento de la promoción');
  // Tramos de la condición (2026-11-24): el del tramo más alto que alcanza.
  const conTramos = { ...combate, tramos: PR.tramosDe('30:15 | 20:12 | 5:99 | 30:50', combate.minimo) };
  ok(JSON.stringify(conTramos.tramos) === JSON.stringify([{ desde: 20, descuento: 12 }, { desde: 30, descuento: 15 }]),
     'los tramos se ordenan, sin repetir un desde y solo sobre el primero (10)');
  ok(PR.descuentoPara(conTramos, 12) === 10 && PR.descuentoPara(conTramos, 20) === 12 && PR.descuentoPara(conTramos, 45) === 15,
     'el descuento es el del tramo más alto que alcanza el grupo');
  const comb30 = PR.cotizarPromocion(conTramos, { adultos: 30, ninos: 0, menu: '', suma: [], fecha: '2026-12-01' }, ctx);
  ok(comb30.ok && comb30.descuento === 15 && comb30.cuentas.total === Math.round(30 * 70000 * 1.19 * 0.85),
     'al cotizar, 30 personas llevan el 15%');
  const fila = PR.aFilasPromociones([conTramos])[1];
  ok(PR.leerPromocionesDe([PR.ENCABEZADO_PROMOCIONES, fila])[0].tramos.length === 2
     && PR.leerPromocionesDe([PR.ENCABEZADO_PROMOCIONES.slice(0, -4), fila.slice(0, -4)])[0].tramos.length === 0,
     'los tramos se guardan y se leen; una fila de antes, sin la columna, queda con uno solo');
  ok(PR.esMenuDeNinos('Niños') && PR.esMenuDeNinos('Menú Pequeños') && !PR.esMenuDeNinos('Lo Pirque')
     && PR.menusAdultoParaPromo(cat).every((m) => !PR.esMenuDeNinos(m.nombre))
     && PR.menusNinosParaPromo(cat).map((m) => m.nombre).join() === 'Niños',
     'los menús de niños van en su fila y los de adulto en la suya: ninguno sale dos veces');
  ok(PR.limpiarPromocion({ id: 'x', nombre: 'x', incluye: ['Karting'], suma: ['Karting', 'Show ecuestre'] }, cat).suma.join() === 'Show ecuestre',
     'un extra incluido no queda además para sumar');
  const campoC = PR.cotizarPromocion(campo, { adultos: 10, ninos: 5, menu: '', suma: [], fecha: '2026-11-28' }, ctx);
  ok(campoC.ok && campoC.invitados === 15 && campoC.lineas.some((l) => l.concepto === 'Niños' && l.cantidad === 5),
     'con menú de niños: los niños van en su línea y cuentan para el total de personas');
  // Niños y Pequeños a la vez (2026-11-24): un contador por cada uno.
  const catNP = [...cat, prod('Pequeños', { precioCotizacion: 9000, iva: 'Incluido' })];
  const campoNP = { ...campo, ninos: ['Niños', 'Pequeños'] };
  const ctxNP = { ...ctx, catalogo: catNP };
  const np = PR.cotizarPromocion(campoNP, { adultos: 10, ninos: [3, 2], menu: '', suma: [], fecha: '2026-11-28' }, ctxNP);
  ok(np.ok && np.invitados === 15 && np.lineas.some((l) => l.concepto === 'Niños' && l.cantidad === 3)
     && np.lineas.some((l) => l.concepto === 'Pequeños' && l.cantidad === 2),
     'con dos menús de niños, cada uno con su cuenta y todos suman a las personas');
  const npViejo = PR.cotizarPromocion(campoNP, { adultos: 10, ninos: 4, menu: '', suma: [], fecha: '2026-11-28' }, ctxNP);
  ok(npViejo.ok && npViejo.lineas.some((l) => l.concepto === 'Niños' && l.cantidad === 4)
     && !npViejo.lineas.some((l) => l.concepto === 'Pequeños'),
     'un número solo, como lo manda el sitio de antes, va al primer menú de niños');
  ok(PR.promocionesParaElSitio([{ ...campoNP, sitio: 'dia-de-campo' }], catNP)[0]?.ninos.map((n) => n.nombre).join() === 'Niños,Pequeños'
     && PR.limpiarPromocion({ id: 'x', nombre: 'x', ninos: 'niños | Pequeños | Inventado' }, catNP).ninos.join() === 'Niños,Pequeños',
     'el sitio recibe los dos menús de niños, y se guardan solo los que están en el catálogo');
  // El ? del cotizador con el texto escrito en Productos (2026-11-25).
  {
    const catTx = catNP.map((m) => m.nombre === 'Niños' ? { ...m, descripcion: 'Nuggets con papas' }
      : m.nombre === 'Pequeños' ? { ...m, descripcion: '', bebestibles: '' } : m);
    const det = PR.promocionesParaElSitio([{ ...campoNP, sitio: 'dia-de-campo' }], catTx)[0]?.detalles ?? {};
    ok(det['Niños']?.detalle === 'Nuggets con papas' && det['Niños']?.casa === false && !('Pequeños' in det),
       'el sitio recibe el texto propio de un producto, y nada de los que van en blanco');
    const conTramos = PR.promocionesParaElSitio([{ ...campoNP, sitio: 'dia-de-campo', minimo: 10, descuento: 5,
      tramos: [{ desde: 22, descuento: 10 }, { desde: 55, descuento: 15 }] }], catTx)[0];
    const sinDesc = PR.promocionesParaElSitio([{ ...campoNP, sitio: 'dia-de-campo', descuento: 0, tramos: [] }], catTx)[0];
    ok(conTramos?.tramos.map((t) => `${t.desde}:${t.descuento}`).join() === '10:5,22:10,55:15' && sinDesc?.tramos.length === 0,
       'el sitio recibe los tramos de descuento por grupo, y ninguno si la promoción no descuenta');
  }
  // Cuándo se hizo una reserva (2026-11-25).
  {
    const F = await import('./fechas.ts');
    ok(F.cuandoSeReservo('2026-10-20T15:04:00-03:00') === '20 oct 2026 · 15:04',
       'cuándo se reservó: la fecha y la hora en Chile, con el mes corto');
    ok(F.cuandoSeReservo('2026-11-24T23:30:00Z') === '24 nov 2026 · 20:30' && F.cuandoSeReservo('') === '' && F.cuandoSeReservo('no es una fecha') === '',
       'cuándo se reservó: un instante en UTC se pasa a la hora de Chile, y sin dato o ilegible queda vacío');
  }
  // La rotación de las cotizaciones del sitio (2026-11-25).
  {
    const R = await import('./rotacion.ts');
    const cu = (usuario: string, nombre: string, rol = 'vendedor', activo = true) => ({ usuario, nombre, rol, activo });
    const cuentas = [cu('carmen', 'Carmen Barros'), cu('jorge', 'Jorge Soto'), cu('ana', 'Ana Díaz'), cu('cris', 'Cristóbal Cornejo', 'gerente'),
      cu('luis', 'Luis Vera', 'vendedor', false), cu('enc', 'Encargada', 'encargado')];
    const f = (usuario: string, rotacionSitio = true, tipo = 'vendedor') => ({ usuario, tipo, rotacionSitio });
    const fichas = [f('carmen'), f('jorge'), f('ana', false), f('cris'), f('luis'), f('enc'), f('S-0001', true, 'socio')];
    const parte = R.participantesDeLaRotacion(fichas, cuentas).map((c) => c.nombre);
    ok(parte.join() === 'Carmen Barros,Cristóbal Cornejo,Jorge Soto',
       'participan los que tienen la casilla, con cuenta activa que cotiza, en orden de nombre; no un socio, ni una cuenta desactivada ni la que no cotiza');
    const sitio = (creadoPor: string) => ({ origen: 'Sitio · Gran Premio', creadoPor });
    const pick = (cot: { origen?: string; creadoPor: string }[], respaldo = '') =>
      R.elegirVendedorDelSitio({ fichas, cuentas, cotizaciones: cot, respaldo })?.nombre ?? '';
    ok(pick([]) === 'Carmen Barros', 'la primera cotización del sitio le toca al primero de la lista');
    ok(pick([sitio('Carmen Barros')]) === 'Cristóbal Cornejo' && pick([sitio('Carmen Barros'), sitio('Cristóbal Cornejo')]) === 'Jorge Soto',
       'cada cotización le toca al que sigue al de la anterior');
    ok(pick([sitio('Jorge Soto')]) === 'Carmen Barros', 'al final de la lista vuelve al primero');
    ok(pick([sitio('Jorge Soto'), { origen: '', creadoPor: 'Carmen Barros' }, { origen: 'Sitio', creadoPor: '' }]) === 'Carmen Barros',
       'las cotizaciones de un vendedor a mano y las del sitio sin vendedor no mueven el turno');
    ok(pick([sitio('Ana Díaz')]) === 'Carmen Barros', 'si la última fue de alguien que ya no participa, parte del primero');
    ok(R.elegirVendedorDelSitio({ fichas: [f('carmen', false)], cuentas, cotizaciones: [], respaldo: 'Jorge Soto' })?.nombre === 'Jorge Soto'
       && R.elegirVendedorDelSitio({ fichas: [f('carmen', false)], cuentas, cotizaciones: [], respaldo: '' }) === null
       && R.elegirVendedorDelSitio({ fichas: [], cuentas, cotizaciones: [], respaldo: 'Luis Vera' }) === null,
       'sin nadie en la rotación vale la cuenta de respaldo de Configuración, si está activa; y sin ninguna, nadie');
    const delCli = (...q: string[]) => q.map((creadoPor) => ({ origen: 'Sitio', creadoPor }));
    ok(R.vendedorDelCliente(delCli('Jorge Soto', 'Carmen Barros'), cuentas)?.nombre === 'Carmen Barros'
       && R.vendedorDelCliente(delCli('Carmen Barros', 'Luis Vera'), cuentas)?.nombre === 'Carmen Barros'
       && R.vendedorDelCliente(delCli('Admin'), [...cuentas, cu('admin', 'Admin', 'admin')]) === null
       && R.vendedorDelCliente([], cuentas) === null,
       'un cliente que cotiza otra vez vuelve con el vendedor de su cotización más nueva, si sigue activo; sin cuenta válida, nadie (le toca el turno)');
    const V2 = await import('./vendedores.ts');
    const enc2 = [...V2.ENCABEZADO_VENDEDORES];
    const vuelta2 = V2.leerVendedoresDe([enc2, V2.filaVendedor({ ...V2.fichaVacia('ana', 'Ana'), rotacionSitio: true }, enc2),
      V2.filaVendedor(V2.fichaVacia('luis', 'Luis'), enc2)]);
    ok(vuelta2[0].rotacionSitio && !vuelta2[1].rotacionSitio, 'la ficha guarda si participa en la rotación del sitio');
  }
  // El lugar exclusivo (2026-11-25): el arriendo a su precio estándar, sin el descuento de la promoción.
  {
    const conDesc = { ...gran, descuento: 10 };
    const pide = { adultos: 12, ninos: 0, menu: 'Brasas', suma: [] as string[], fecha: '2026-11-28' };
    const sinEx = PR.cotizarPromocion(conDesc, pide, ctx);
    const exSab = PR.cotizarPromocion(conDesc, { ...pide, exclusivo: true }, ctx);
    ok(sinEx.ok && !sinEx.exclusivo && !sinEx.descuentoEnLineas && sinEx.cuentas.total === Math.round(12 * 70000 * 1.19 * 0.9)
       && !sinEx.lineas.some((l) => l.concepto === 'Arriendo del recinto'),
       'sin pedir el lugar exclusivo, cotiza como siempre: un sábado abierto no lleva arriendo y el descuento va sobre el total');
    ok(exSab.ok && exSab.exclusivo && !exSab.exclusivoGratis && exSab.descuentoEnLineas
       && exSab.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 2500000 && l.descuento === 0)
       && exSab.lineas.some((l) => l.concepto === 'Brasas' && l.descuento === 10)
       && exSab.cuentas.subtotal === 3640000 && exSab.cuentas.descuento === 84000 && exSab.cuentas.neto === 3556000
       && exSab.cuentas.total === 4231640 && exSab.cuentas.neto + exSab.cuentas.iva === exSab.cuentas.total,
       'con el lugar exclusivo un sábado, el arriendo ($2.500.000) y el show ($300.000) van a su precio y el 10% solo baja el menú');
    ok(exSab.ok && sinEx.ok && exSab.cuentas.total - Math.round(2500000 * 1.19) - Math.round(300000 * 1.19) === sinEx.cuentas.total,
       'el descuento por línea es el mismo del total: lo único que cambia es el arriendo y el show, que se suman enteros');
    // Lo que se guarda es lo que vio el cliente: el descuento va en las líneas y la cotización queda marcada exclusiva.
    if (exSab.ok) {
      const PPx = await import('./presupuestos.ts');
      const pres = PR.cotizacionDelSitio({ id: 'PRE-10', token: 't', idCliente: 'C-0001', promo: conDesc, cotizada: exSab,
        fecha: '2026-11-28', empresa: 'Acme', vendedor: 'Carmen', hoy: '2026-11-24', ahora: '2026-11-24 10:00', vigenciaDias: 15 });
      ok(pres.exclusivo === 'sí' && pres.descuento === 0 && /exclusivo/.test(pres.notas)
         && PPx.cuentasDe(exSab.lineas, pres.descuento).total === exSab.cuentas.total,
         'la cotización que llega al vendedor sale marcada exclusiva, sin descuento sobre el total, y con el mismo total del sitio');
    }
    // El precio estándar de lunes a viernes sale de Configuración (2026-11-25); el fin de semana, del catálogo.
    const martes = { ...pide, exclusivo: true, fecha: '2026-12-01' };
    const mSin = PR.cotizarPromocion(conDesc, martes, ctx);
    const mCon = PR.cotizarPromocion(conDesc, martes, { ...ctx, arriendoSemana: 1500000 });
    const sabCon = PR.cotizarPromocion(conDesc, { ...pide, exclusivo: true }, { ...ctx, arriendoSemana: 1500000 });
    ok(mSin.ok && mCon.ok && mSin.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 2500000)
       && mCon.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 1500000 && l.descuento === 0),
       'de lunes a viernes, el lugar exclusivo usa el número de Configuración; sin él, el precio del catálogo');
    ok(sabCon.ok && sabCon.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 2500000),
       'el sábado el arriendo sigue siendo el del catálogo aunque Configuración tenga precio de semana');
    const arr = cat.find((m) => m.nombre === 'Arriendo del recinto')!;
    const dos = { semana: 1500000, finde: 2500000 };
    ok(PR.precioArriendoEstandar(arr, '2026-12-05', dos) === 2500000 && PR.precioArriendoEstandar(arr, '2026-12-04', dos) === 1500000
       && PR.precioArriendoEstandar(arr, '2026-12-08', dos, true) === 2500000 && PR.precioArriendoEstandar(arr, '2026-12-08', {}, false) === 2500000,
       'precioArriendoEstandar: el sábado y un día público, con el de fin de semana; de lunes a viernes, con el de semana; sin números, el del catálogo');
    // El caso del cliente (2026-11-25): el catálogo tiene $1.500.000 y un mínimo de $2.000.000: el sábado exclusivo debe cobrar el nominal de $2.500.000, no el mínimo.
    const catBajo = cat.map((m) => (m.nombre === 'Arriendo del recinto' ? { ...m, precioCotizacion: 1500000 } : m));
    const sabNominal = PR.cotizarPromocion(conDesc, { ...pide, exclusivo: true },
      { ...ctx, catalogo: catBajo, arriendoFinde: 2500000, arriendoSemana: 1500000 });
    ok(sabNominal.ok && sabNominal.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 2500000),
       'un sábado con el lugar exclusivo cobra el arriendo nominal de fin de semana ($2.500.000), no el mínimo ni el precio de semana');
    // El show con el lugar exclusivo en un día público: ya no va incluido, se cobra a su precio.
    const showCat = cat.find((m) => m.tipo === 'Show');
    ok(!!showCat && sabNominal.ok && sabNominal.lineas.some((l) => l.concepto === showCat!.nombre && l.precio === (showCat!.precioCotizacion || 0) && l.precio > 0)
       && sinEx.ok && sinEx.lineas.some((l) => l.concepto === showCat!.nombre && l.precio === 0),
       'con el lugar exclusivo en un día público el show se cobra a su precio; sin él, sigue incluido');
    // De lunes a viernes, la promoción que perdona el arriendo lo perdona también acá.
    const combEx = PR.cotizarPromocion(combate, { adultos: 12, ninos: 0, menu: 'Lo Pirque', suma: [], exclusivo: true, fecha: '2026-12-01' }, ctx);
    ok(combEx.ok && combEx.exclusivoGratis && !combEx.exclusivo && !combEx.descuentoEnLineas && combEx.lineas.length === 1
       && comb.ok && combEx.cuentas.total === comb.cuentas.total,
       'el martes, con la promoción que no cobra arriendo de lunes a viernes, el lugar exclusivo va incluido: el total no cambia');
    const combSab = PR.cotizarPromocion(combate, { adultos: 12, ninos: 0, menu: 'Lo Pirque', suma: [], exclusivo: true, fecha: '2026-11-28' }, ctx);
    ok(combSab.ok && combSab.exclusivo && combSab.lineas.some((l) => l.concepto === 'Arriendo del recinto' && l.precio === 2500000 && l.descuento === 0),
       'el sábado esa misma promoción sí cobra el arriendo estándar');
    // Un martes sin esa promoción: lo pidió, se cobra el estándar aunque el día sea privado.
    const marEx = PR.cotizarPromocion(conDesc, { ...pide, fecha: '2026-12-01', exclusivo: true }, ctx);
    ok(marEx.ok && marEx.lineas.filter((l) => l.concepto === 'Arriendo del recinto').length === 1
       && marEx.lineas.find((l) => l.concepto === 'Arriendo del recinto')?.precio === 2500000,
       'un día privado: si pidió el lugar exclusivo paga el arriendo estándar, no el mínimo del tramo');
    const codigo = (r: ReturnType<typeof PR.cotizarPromocion>) => (r.ok ? '' : r.codigo);
    ok(codigo(PR.cotizarPromocion(conDesc, { ...pide, exclusivo: true }, { ...ctx, fechasSinExclusivo: ['2026-11-28'] })) === 'sinExclusivo'
       && PR.cotizarPromocion(conDesc, pide, { ...ctx, fechasSinExclusivo: ['2026-11-28'] }).ok
       && codigo(PR.cotizarPromocion(conDesc, { ...pide, exclusivo: true },
         { ...ctx, catalogo: cat.filter((m) => m.tipo !== 'Arriendo') })) === 'sinPrecio',
       'un día sin arriendo exclusivo no se ofrece, y sin arriendo con precio en el catálogo no se cotiza');
    const sitioEx = PR.promocionesParaElSitio([{ ...conDesc, sitio: 'gran-premio' }], cat)[0];
    ok(sitioEx?.arriendo?.nombre === 'Arriendo del recinto' && sitioEx.arriendo.precio === 2500000 && sitioEx.arriendo.masIva
       && !sitioEx.arriendoIncluido
       && PR.promocionesParaElSitio([{ ...conDesc, sitio: 'gran-premio', arriendo: PR.ARRIENDO_PROMO.nunca }], cat)[0]?.arriendoIncluido === true,
       'el sitio recibe el arriendo estándar para su botón, y si la promoción nunca cobra arriendo, que va incluido');
  }
  const no = (r: ReturnType<typeof PR.cotizarPromocion>) => (r.ok ? '' : r.codigo);
  ok(no(PR.cotizarPromocion(gran, { adultos: 5, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-11-28' }, ctx)) === 'minimo'
     && no(PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-11-24' }, ctx)) === 'fecha'
     && no(PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-12-05' }, ctx)) === 'tomado'
     && no(PR.cotizarPromocion(gran, { adultos: 12, ninos: 0, menu: 'Sommelier', suma: [], fecha: '2026-11-28' }, ctx)) === 'menu'
     && no(PR.cotizarPromocion({ ...gran, activa: false }, { adultos: 12, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-11-28' }, ctx)) === 'promocion',
     'no se cotiza bajo el mínimo, hoy, un día tomado en exclusiva, un menú ajeno ni una promoción apagada');
  // Aplicarla en la cotización de un vendedor (2026-11-24).
  ok(PR.perdonaArriendo(combate, '2026-12-01') && !PR.perdonaArriendo(combate, '2026-11-28')
     && !PR.perdonaArriendo(gran, '2026-12-01') && !PR.perdonaArriendo(undefined, '2026-12-01')
     && PR.perdonaArriendo({ arriendo: PR.ARRIENDO_PROMO.nunca }, '2026-11-28'),
     'la promoción perdona el arriendo de lunes a viernes, o siempre, según diga');
  const b12 = PR.beneficioDePromocion(conTramos, 12, '2026-12-01');
  const b30 = PR.beneficioDePromocion(conTramos, 30, '2026-11-28');
  const b5 = PR.beneficioDePromocion(conTramos, 5, '2026-12-01');
  ok(b12.descuento === 10 && b12.sinArriendo && b30.descuento === 15 && !b30.sinArriendo
     && b5.descuento === 0 && !b5.sinArriendo && !PR.rigePromocion(conTramos, 5),
     'lo que da la promoción: el descuento del tramo y el arriendo; bajo su mínimo, nada');
  const lp = PR.lineasDeLaPromocion(campo, '', 40, 'P1', cat);
  ok(lp.map((l) => `${l.concepto}:${l.cantidad}`).join() === 'Lo Pirque:40,Niños:0',
     'aplicarla suma el menú con los invitados y el de niños en 0');
  const lg = PR.lineasDeLaPromocion(gran, 'Brasas', 40, 'P1', cat, [{ concepto: 'Lo Pirque', personas: 30 }]);
  ok(lg.map((l) => `${l.concepto}:${l.cantidad}`).join() === 'Brasas:10,Show ecuestre:1',
     'lo que ya está se queda: el menú elegido toma los invitados que faltan, y lo que incluye se suma');
  ok(PR.lineasDeLaPromocion(gran, 'Brasas', 40, 'P1', cat, [{ concepto: 'brasas', personas: 40 }, { concepto: 'Show ecuestre', personas: 0 }]).length === 0,
     'lo que ya está en la cotización no se repite');
  const ap = PR.aplicarALineas(gran, 'Brasas', 40, 'P1', cat,
    [{ concepto: 'Lo Pirque', personas: 30 }, { concepto: 'Niños', personas: 10 }, { concepto: 'Karting', personas: 0 }]);
  ok(ap.lineas.map((l) => `${l.concepto}:${l.personas}`).join() === 'Brasas:30,Niños:10,Karting:0,Show ecuestre:0'
     && ap.reemplazadas.map((l) => l.concepto).join() === 'Lo Pirque',
     'aplicarla reemplaza el menú de adulto que no es suyo, en su lugar; los niños y los extras se quedan');
  ok(PR.aplicarALineas(gran, 'Lo Pirque', 40, 'P1', cat, [{ concepto: 'Lo Pirque', personas: 40 }]).reemplazadas.length === 0,
     'un menú que sí es de la promoción se queda como está');
  const vuelta = PR.leerPromocionesDe(PR.aFilasPromociones([gran, combate, campo]));
  ok(JSON.stringify(vuelta) === JSON.stringify([gran, combate, campo]), 'una promoción se escribe y se vuelve a leer igual');
  {
    // **Por precio** (2026-12-02): el Combate de Parrillas, con el precio por
    // persona en tramos, de lunes a viernes y de fin de semana, y un producto
    // *Solo en promociones* sin precio en el catálogo.
    const catP = [...cat, prod('Combate de Parrillas', { soloPromo: true })];
    const pp = PR.limpiarPromocion({ id: 'PR-10', nombre: 'Combate de Parrillas', sitio: 'combate', menus: ['Combate de Parrillas'],
      descuento: 10, tramos: '30:15', precios: '21:85000:95000 | 10:90000:100000 | 40:80000:90000 | 50:0:0' }, catP);
    ok(pp.precios.map((t) => `${t.desde}:${t.semana}:${t.finde}`).join() === '10:90000:100000,21:85000:95000,40:80000:90000'
       && pp.minimo === 10 && pp.descuento === 0 && pp.tramos.length === 0 && PR.porPrecio(pp) && !PR.porPrecio(gran),
       'por precio: los tramos en orden y sin el que no tiene precio; el mínimo es el primero, y no lleva descuento');
    ok(JSON.stringify(PR.leerPromocionesDe(PR.aFilasPromociones([pp]))) === JSON.stringify([pp])
       && PR.leerPromocionesDe([PR.ENCABEZADO_PROMOCIONES.slice(0, -1), PR.aFilasPromociones([gran])[1].slice(0, -1)])[0].precios.length === 0,
       'los tramos por precio se escriben y se leen igual; una fila de antes de la columna va por descuento');
    ok(PR.tramosPrecioDe('10:90000:').map((t) => `${t.semana}:${t.finde}`).join() === '90000:90000'
       && PR.tramosPrecioDe([{ desde: 0, semana: 0, finde: 5000 }])[0]?.desde === 1,
       'un precio en blanco toma el del otro día, y un tramo parte desde al menos 1 persona');
    ok(PR.precioDelTramo(pp, 25, '2026-12-01') === 85000 && PR.precioDelTramo(pp, 25, '2026-11-28') === 95000
       && PR.precioDelTramo(pp, 45, '2026-11-29') === 90000 && PR.precioDelTramo(pp, 12, '') === 100000
       && PR.precioDelTramo(pp, 9, '2026-12-01') === null && PR.precioDelTramo(gran, 40, '2026-12-01') === null,
       'el precio del tramo: el más alto que alcanza el grupo, de lunes a viernes o de fin de semana (sin día, el de fin de semana); bajo el mínimo o por descuento, ninguno');
    const bp = PR.beneficioDePromocion(pp, 25, '2026-12-01');
    ok(bp.descuento === 0 && bp.precio === 85000 && PR.beneficioDePromocion(gran, 40, '2026-12-01').precio === null,
       'lo que da una promoción por precio: su precio por persona, sin descuento');
    const rp = PR.cotizarPromocion(pp, { adultos: 25, ninos: 0, menu: '', suma: [], fecha: '2026-12-01' }, { ...ctx, catalogo: catP });
    const rpSab = PR.cotizarPromocion(pp, { adultos: 25, ninos: 0, menu: '', suma: [], fecha: '2026-11-28' }, { ...ctx, catalogo: catP });
    ok(rp.ok && rp.descuento === 0 && rp.lineas[0]?.precio === 85000 && rp.cuentas.total === 2528750
       && rpSab.ok && rpSab.lineas[0]?.precio === 95000,
       'el sitio la cotiza con el precio del tramo y del día, aunque el producto no tenga precio en el catálogo');
    const sp = PR.promocionesParaElSitio([pp], catP)[0];
    ok(!!sp && sp.precios.length === 3 && sp.tramos.length === 0 && sp.descuento === 0 && sp.desde === 80000
       && sp.menus[0]?.precio === 80000 && PR.promocionesParaElSitio([gran], cat)[0]?.precios.length === 0,
       'el sitio recibe los tramos por precio, y el desde es el precio más bajo de la tabla');
    ok(PR.lineasDeLaPromocion(pp, '', 25, 'P1', catP, [], '2026-11-28')[0]?.precio === 95000
       && PR.aplicarALineas(pp, '', 45, 'P1', catP, [{ concepto: 'combate de parrillas', personas: 45, precio: 100000 }], '2026-12-01')
         .lineas[0]?.precio === 80000,
       'aplicada por un vendedor, su menú entra o queda con el precio del tramo y del día');
    // **Solo en promociones**: no sale al cotizar ni al reservar; sí en la promoción.
    const solo = prod('Curso', { soloPromo: true, sitioPublico: true });
    ok(!M.paraCotizar([solo]).length && !M.paraReservar([solo]).length && PR.menusAdultoParaPromo([solo]).length === 1
       && M.limpiarProducto({ nombre: 'X', cotizacion: false, soloPromo: true }).soloPromo === false
       && M.limpiarProducto({ nombre: 'X', cotizacion: true, soloPromo: true }).soloPromo === true
       && JSON.stringify(M.leerMenusDe(M.aFilasMenus([solo]))) === JSON.stringify([solo]),
       'un producto solo en promociones no sale al cotizar ni al reservar, se elige en una promoción, va con «se puede cotizar» y se guarda');
  }
  // Mostrar en el sitio (2026-11-24): el modo estricto.
  ok(gran.mostrar === false && PR.leerPromocionesDe(PR.aFilasPromociones([{ ...gran, mostrar: true }]))[0].mostrar === true
     && PR.leerPromocionesDe(PR.aFilasPromociones([gran]))[0].mostrar === false,
     'una promoción nueva nace sin mostrar, y la casilla se guarda y se lee');
  const filaMostrar = PR.aFilasPromociones([gran])[1];
  ok(PR.leerPromocionesDe([PR.ENCABEZADO_PROMOCIONES.slice(0, -3), filaMostrar.slice(0, -3)])[0].mostrar === true
     && PR.limpiarPromocion({ id: 'x' }, cat).mostrar === true && PR.limpiarPromocion({ id: 'x', mostrar: false }, cat).mostrar === false,
     'una fila de antes de la columna, o una pantalla de antes que no la manda, sigue saliendo');
  // Los días de anticipación (2026-11-24): el karting no se organiza de un día para otro.
  const conPlazo = { ...gran, anticipacion: 14 };
  ok(PR.leerPromocionesDe(PR.aFilasPromociones([conPlazo]))[0].anticipacion === 14
     && PR.leerPromocionesDe([PR.ENCABEZADO_PROMOCIONES.slice(0, -2), PR.aFilasPromociones([conPlazo])[1].slice(0, -2)])[0].anticipacion === 0
     && gran.anticipacion === 0 && PR.limpiarPromocion({ id: 'x', anticipacion: '20' }, cat).anticipacion === 20,
     'los días de anticipación se guardan y se leen; una fila de antes, sin la columna, no pide plazo');
  ok(PR.faltaAnticipacion(conPlazo, '2026-12-07', '2026-11-24') === 14 && PR.faltaAnticipacion(conPlazo, '2026-12-08', '2026-11-24') === 0
     && PR.faltaAnticipacion(gran, '2026-11-25', '2026-11-24') === 0 && PR.faltaAnticipacion(conPlazo, '', '2026-11-24') === 0,
     'faltan días si el evento es antes de hoy + los que pide; sin plazo o sin día exacto, nada');
  const apurada = PR.cotizarPromocion(conPlazo, { adultos: 12, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-11-28' }, ctx);
  const aTiempo = PR.cotizarPromocion(conPlazo, { adultos: 12, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-12-12' }, ctx);
  ok(!apurada.ok && apurada.codigo === 'anticipacion' && 'dias' in apurada && apurada.dias === 14 && aTiempo.ok,
     'el sitio no cotiza una promoción dentro de su plazo de anticipación, y dice cuántos días pide');
  ok(PR.promocionesParaElSitio([{ ...conPlazo, sitio: 'gran-premio' }], cat)[0]?.anticipacion === 14,
     'el sitio recibe los días de anticipación, para no ofrecer un día antes');
  const bloques = PR.bloquesDelSitio([
    { ...gran, mostrar: true }, { ...combate, mostrar: false }, { ...campo, mostrar: true, activa: false },
    PR.nuevaPromocion({ id: 'PR-07', sitio: '', mostrar: true })
  ]);
  ok(JSON.stringify(bloques) === JSON.stringify({ 'gran-premio': 'lista', combate: 'link' }),
     'en la página: la marcada en la lista, la sin marcar solo con su link, y una apagada o sin bloque no sale');
  const limpia = PR.limpiarPromocion({ id: 'PR-09', nombre: ' X ', sitio: 'no-existe', menus: ['brasas', 'Inventado'],
    incluye: 'show ecuestre | Show ecuestre', descuento: 150 }, cat);
  ok(limpia.sitio === '' && limpia.menus.join() === 'Brasas' && limpia.incluye.join() === 'Show ecuestre'
     && limpia.descuento === 100 && limpia.nombre === 'X',
     'lo que llega se limpia: productos del catálogo, sin repetidos, y una clave del sitio que existe');
  ok(PR.nuevoIdPromocion([gran, combate, campo]) === 'PR-04', 'el próximo ID de promoción');
  const sinCot = { ...gran, cotizador: false };
  ok(PR.promocionesParaElSitio([sinCot], cat).length === 0
     && no(PR.cotizarPromocion(sinCot, { adultos: 12, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-11-28' }, ctx)) === 'promocion'
     && PR.leerPromocionesDe(PR.aFilasPromociones([sinCot]))[0].cotizador === false,
     'con el cotizador apagado la promoción no sale en el sitio ni se cotiza, y se guarda así');
  // --- Lo que manda el sitio ---
  const lc = PR.limpiarContactoSitio({ nombre: '  Ana   Pérez ', telefono: '+56 9 1111-2222', correo: 'ANA@Ejemplo.cl ' });
  ok('nombre' in lc && lc.nombre === 'Ana Pérez' && lc.correo === 'ana@ejemplo.cl' && lc.telefono === '+56 9 11112222',
     'el contacto del sitio se limpia');
  ok('codigo' in PR.limpiarContactoSitio({ nombre: 'Ana', telefono: '123' })
     && 'codigo' in PR.limpiarContactoSitio({ nombre: 'Ana', telefono: '+56911112222', correo: 'no-es-correo' }),
     'sin un teléfono de verdad, o con un correo mal escrito, no se manda');
  const fichas = [{ id: 'C-0001', telefono: '9 1111 2222', correo: '' }, { id: 'C-0002', telefono: '', correo: 'luis@x.cl' }] as never[];
  ok(PR.fichaDelContacto({ telefono: '+56 9 1111 2222', correo: '' }, fichas)?.id === 'C-0001'
     && PR.fichaDelContacto({ telefono: '+56 9 3333 4444', correo: 'luis@x.cl' }, fichas)?.id === 'C-0002'
     && !PR.fichaDelContacto({ telefono: '+56 9 3333 4444', correo: '' }, fichas),
     'un cliente que vuelve calza por teléfono o correo: no queda con dos fichas');
  const sab2 = PR.cotizarPromocion(gran, { adultos: 30, ninos: 0, menu: 'Brasas', suma: [], fecha: '2026-11-28' }, ctx);
  if (sab2.ok) {
    const pres = PR.cotizacionDelSitio({ id: 'PRE-9', token: 't', idCliente: 'C-0001', promo: gran, cotizada: sab2, fecha: '2026-11-28',
      empresa: 'Acme', vendedor: 'Carmen', hoy: '2026-11-24', ahora: '2026-11-24 10:00', vigenciaDias: 15 });
    ok(pres.estado === 'Enviada' && pres.enviada === '2026-11-24 10:00' && pres.validoHasta === '2026-11-27'
       && pres.recontactar === '2026-11-24' && pres.origen === 'Sitio · Gran Premio' && pres.creadoPor === 'Carmen'
       && pres.invitados === 30 && PR.esDelSitio(pres),
       'la cotización del sitio nace enviada, vigente hasta el día antes del evento, con el contacto hoy y a nombre de la cuenta');
    ok(PR.delSitioHoy([{ idCliente: 'C-0001', origen: pres.origen, creado: '2026-11-24 10:00' },
      { idCliente: 'C-0001', origen: '', creado: '2026-11-24 11:00' }], 'C-0001', '2026-11-24') === 1,
       'el tope cuenta solo las del sitio de ese cliente, de hoy');
    const lineasP = sab2.lineas.map((l, k) => ({ ...l, presupuesto: 'PRE-9', fila: k + 2 }));
    const otra = { ...pres, id: 'PRE-8', creadoPor: '' };
    const vista = { ...pres, id: 'PRE-7', avisoVisto: 'Carmen · ayer' };
    const deCarmen = PR.avisosDelSitio([pres, otra, vista], lineasP, { usuario: 'carmen', asigna: false }, '2026-11-24');
    ok(deCarmen.length === 1 && deCarmen[0].id === 'PRE-9' && deCarmen[0].promo === 'Gran Premio'
       && deCarmen[0].total === sab2.cuentas.total,
       'el aviso: a su vendedor, las del sitio que no ha visto');
    ok(PR.avisosDelSitio([pres, otra], lineasP, { usuario: 'Rodrigo', asigna: true }, '2026-11-24').map((a) => a.id).join() === 'PRE-8'
       && PR.avisosDelSitio([{ ...pres, estado: 'Perdida' }], lineasP, { usuario: 'Carmen', asigna: false }, '2026-11-24').length === 0,
       'las sin vendedor las ve quien asigna; una que ya se cayó no avisa');
  } else ok(false, 'el sábado se cotiza para armar la cotización del sitio');
  const sitio = PR.promocionesParaElSitio([gran, combate, PR.nuevaPromocion({ id: 'PR-05', sitio: 'ia', menus: ['Brasas'], incluye: ['Sin precio'] })], cat);
  ok(sitio.length === 2 && sitio[0].desde === 50000 && sitio[1].desde === 63000
     && sitio[0].suma[0].loCobra === 'Karting Pirque' && !('costo' in sitio[0].menus[0]),
     'el sitio recibe las conectadas, desde cuánto por persona y sin costos; una con un producto sin precio no sale');
}

/* ---------- Renombrar arrastra lo guardado (2026-11-24) ---------- */
{
  const RN = await import('./renombrar.ts');
  const turnosT = [['Fecha', 'Trabajador', 'Puesto', 'Asistencia'],
    ['2026-11-14', 'Christipher Acevedo', 'Jefe de turno', ''],
    ['2026-11-15', 'christipher acevedo', 'jefe de turno', 'Sí'],
    ['2026-11-15', 'Rosa Espinoza', 'Cocina', 'Sí'],
    ['2026-11-21', 'Christopher Acevedo', 'Barra', '']];
  const fichasT = [['Nombre', 'Teléfono', 'Puesto habitual'], ['Christopher Acevedo', '', 'Jefe de turno'], ['Rosa Espinoza', '', 'Cocina']];
  const pagosT = [['ID', 'Fecha de pago', 'Trabajador'], ['P-1', '2026-11-16', 'Christipher Acevedo']];
  const tablas = { Turnos: turnosT, Trabajadores: fichasT, Pagos: pagosT };

  const deLista = RN.renombresDeLista([{ nombre: 'Garzón', antes: 'Garzón' }, { nombre: 'Encargado de turno / caja', antes: 'Jefe de turno' },
    { nombre: 'Runner' }, { nombre: '', antes: 'Barra' }]);
  ok(deLista.length === 1 && deLista[0].de === 'Jefe de turno' && deLista[0].a === 'Encargado de turno / caja',
     'de la lista de puestos sale solo lo que cambió de nombre: ni lo igual, ni lo nuevo, ni lo vacío');

  const puesto = RN.cambiosDeRenombre(tablas, 'puesto', deLista);
  ok(puesto.length === 3 && puesto.filter((c) => c.que === 'turnos').length === 2 && puesto.some((c) => c.hoja === 'Trabajadores' && c.fila === 2)
     && puesto.every((c) => c.valor === 'Encargado de turno / caja'),
     'renombrar un puesto: sus turnos (sin importar mayúsculas) y el puesto habitual de las fichas');
  ok(RN.fraseDeCambios(RN.cuentaDeCambios(puesto)) === '2 turnos y 1 ficha', 'la frase dice cuánto arrastró');

  // Otra empresa (2026-11-24): sus productos y las líneas de las cotizaciones.
  const empresaR = RN.cambiosDeRenombre({
    'Menús': [['Menú', 'Lo cobra'], ['Karting', 'Karting pirque'], ['Desayuno', '']],
    'Presupuesto Líneas': [['ID Presupuesto', 'Concepto', 'Lo cobra'], ['P1', 'Karting', 'Karting Pirque'], ['P1', 'Lo Pirque', '']]
  }, 'empresa', [{ de: 'Karting Pirque', a: 'Karting Los Andes' }]);
  ok(empresaR.length === 2 && empresaR.every((c) => c.valor === 'Karting Los Andes')
     && RN.fraseDeCambios(RN.cuentaDeCambios(empresaR)) === '1 producto y 1 línea',
     'renombrar otra empresa arrastra su producto y las líneas de las cotizaciones');

  const persona = RN.cambiosDeRenombre(tablas, 'trabajador', [{ de: 'Christipher Acevedo', a: 'Christopher Acevedo' }]);
  ok(persona.length === 3 && persona.filter((c) => c.que === 'turnos').length === 2 && persona.some((c) => c.hoja === 'Pagos')
     && persona.every((c) => c.col === (c.hoja === 'Pagos' ? 2 : 1)),
     'renombrar a una persona: sus turnos y sus pagos, en la columna que dice el encabezado');
  ok(RN.repetidosDespues(turnosT, 'Fecha', 'Trabajador', persona.filter((c) => c.hoja === 'Turnos')).length === 0,
     'sin días repetidos cuando no estaba dos veces');
  const conDoble = [...turnosT, ['2026-11-14', 'Christopher Acevedo', 'Garzón', '']];
  const doble = RN.cambiosDeRenombre({ Turnos: conDoble }, 'trabajador', [{ de: 'Christipher Acevedo', a: 'Christopher Acevedo' }]);
  ok(RN.repetidosDespues(conDoble, 'Fecha', 'Trabajador', doble).join() === '2026-11-14',
     'si el mismo día ya tenía la ficha nueva, se avisa ese día');

  const cadena = RN.cambiosDeRenombre({ Turnos: [['Fecha', 'Trabajador', 'Puesto'], ['d', 'x', 'A'], ['d', 'y', 'B']] }, 'puesto',
    [{ de: 'A', a: 'B' }, { de: 'B', a: 'C' }]);
  ok(cadena.map((c) => c.valor).join() === 'B,C', 'A → B y B → C a la vez: lo de A queda en B y lo de B en C');
  ok(RN.cambiosDeRenombre({ Turnos: [['Fecha', 'Trabajador'], ['d', 'Ana']] }, 'trabajador', [{ de: 'ana', a: 'Ana' }]).length === 0,
     'una celda que ya dice el nombre nuevo no se reescribe');
  ok(RN.cambiosDeRenombre({ Turnos: [['Fecha', 'Otra']] }, 'trabajador', [{ de: 'A', a: 'B' }]).length === 0,
     'sin la columna, no toca nada');

  const suelt = RN.sueltos(turnosT.slice(1).map((f) => ({ nombre: f[1] })), ['Christopher Acevedo', 'Rosa Espinoza']);
  ok(suelt.length === 1 && suelt[0].nombre === 'Christipher Acevedo' && suelt[0].veces === 2,
     'lo suelto: el nombre que no está en la lista, con cuántos turnos');
  ok(RN.sueltos([{ nombre: '' }, { nombre: 'Cocina' }], ['cocina']).length === 0, 'lo vacío y lo que está (sin mayúsculas) no es suelto');
  ok(RN.fraseDeCambios({}) === '' && RN.fraseDeCambios({ turnos: 1 }) === '1 turno'
     && RN.fraseDeCambios({ turnos: 6, pagos: 2, boletas: 1 }) === '6 turnos, 2 pagos y 1 boleta', 'la frase en singular y plural');
  const S = await import('./sheets.ts');
  ok(S.letraDeColumna(0) === 'A' && S.letraDeColumna(25) === 'Z' && S.letraDeColumna(26) === 'AA' && S.letraDeColumna(27) === 'AB',
     'la letra de la columna');
}

/* ---------- El link personal abre en el mes (2026-11-24) ---------- */
{
  const EQ = await import('./equipo.ts');
  ok(EQ.periodoDelLink('', '2026-11-24') === '2026-11' && EQ.periodoDelLink('chao', '2026-11-24') === '2026-11'
     && EQ.periodoDelLink('2026-11-16', '2026-11-24') === '2026-11-16' && EQ.periodoDelLink('2026-10', '2026-11-24') === '2026-10',
     'el link abre en el mes en curso; lo que viene en la URL manda si es un periodo');
  ok(EQ.semanaParaElMes('2026-11', '2026-11-24') === '2026-11-16',
     'de noviembre a semana, a mitad de mes: la semana pasada');
  ok(EQ.semanaParaElMes('2026-12', '2026-12-02') === '2026-11-30',
     'el 2 de diciembre, la semana pasada es de noviembre: va la en curso, que toca diciembre');
  ok(EQ.semanaParaElMes('2026-10', '2026-11-24') === '2026-10-26' && EQ.semanaParaElMes('2027-01', '2026-11-24') === '2026-12-28',
     'un mes que pasó abre su última semana; uno que viene, la que toca su día 1');
  ok(EQ.mesDeLaSemana('2026-10-26') === '2026-10', 'de semana a mes: el mes de su lunes');
}

/* ---------- Quién vende: también quien cotiza con otro rol (2026-11-24) ---------- */
{
  const V = await import('./vendedores.ts');
  const cuentas = [
    { usuario: 'jorge', nombre: 'Jorge', rol: 'vendedor', activo: true },
    { usuario: 'ex', nombre: 'Ex Vendedora', rol: 'vendedor', activo: false },
    { usuario: 'ccm', nombre: 'Cristobal Cornejo', rol: 'gerente', activo: true },
    { usuario: 'vero', nombre: 'Verónica Lagos', rol: 'pagos', activo: true },
    { usuario: 'rodrigo', nombre: 'Rodrigo Vera', rol: 'gerencia', activo: true },
    { usuario: 'brasas', nombre: 'brasas', rol: 'admin', activo: true }
  ];
  const cotiz = [{ creadoPor: 'Cristóbal Cornejo' }, { creadoPor: 'brasas' }, { creadoPor: 'Jorge' }];
  const nombres = (fichas: { usuario: string; tipo: 'vendedor' | 'socio' }[]) =>
    V.cuentasQueVenden(cuentas, fichas, cotiz).map((c) => c.usuario).join();
  ok(nombres([]) === 'jorge,ccm',
     'venden el rol Vendedor activo y quien tiene cotizaciones a su nombre (Cristóbal, operaciones), sin mirar tildes');
  ok(nombres([{ usuario: 'rodrigo', tipo: 'vendedor' }, { usuario: 'ex', tipo: 'vendedor' }]) === 'jorge,ex,ccm,rodrigo',
     'con ficha de vendedor también, aunque no haya cotizado o su cuenta esté desactivada');
  ok(!nombres([]).includes('brasas') && nombres([{ usuario: 'brasas', tipo: 'vendedor' }]).includes('brasas'),
     'el administrador (la cuenta general) solo con ficha: lo importado a su nombre no lo vuelve vendedor');
  ok(!nombres([{ usuario: 'vero', tipo: 'socio' }]).includes('vero'), 'una ficha de socio comercial no cuenta');
}

/* ---------- Qué incluye cada producto, en la cotización (2026-11-24) ---------- */
{
  const D = await import('./detalle.ts');
  ok(D.textoDelSitio('Desayuno')?.detalle.startsWith('Pan amasado') === true,
     'Desayuno (producción) calza con Desayuno de campo (el sitio)');
  ok(D.textoDelSitio('Menú Niños')?.detalle.startsWith('De 4 a 12 años') === true
     && D.textoDelSitio('Sommelier')?.casa === true
     && D.textoDelSitio('A Brasas Abiertas Empresas')?.detalle.includes('bar abierto') === true,
     'el menú de niños, Sommelier con el menú de la casa, y un nombre con una palabra de más');
  ok(!D.textoDelSitio('Arriendo') && !D.textoDelSitio('Barra abierta sin alcohol') && !D.textoDelSitio(''),
     'lo que el sitio no describe no lleva detalle: no se inventa');
  ok(!D.textoDelSitio('Sommelier')!.detalle.includes('misma libertad'),
     'Sommelier trae la lista del bar abierto: la cotización puede no traer Brasas');
  // La cotización de una sola alternativa: todo va arriba.
  const conceptos = (...n: string[]) => n.map((concepto) => ({ concepto }));
  const una = D.desglose([{ id: 'P-1', lineas: conceptos('Sommelier', 'Desayuno', 'Arriendo') }]);
  ok(una.casa && una.comunes.map((x) => x.nombre).join() === 'Sommelier,Desayuno' && una.propios['P-1'].length === 0,
     'con una alternativa: el menú de la casa y cada producto con texto, arriba; el arriendo, sin detalle');
  // Dos alternativas: lo común arriba, lo distinto en su caja.
  const dos = D.desglose([
    { id: 'A', lineas: conceptos('Lo Pirque', 'Menú Niños', 'Show ecuestre') },
    { id: 'B', lineas: conceptos('Sommelier', 'Menú Niños', 'Show ecuestre', 'Karting') }
  ]);
  ok(dos.casa && dos.comunes.map((x) => x.nombre).join() === 'Menú Niños,Show ecuestre',
     'con alternativas: arriba lo que está en todas');
  ok(dos.propios.A.map((x) => x.nombre).join() === 'Lo Pirque' && dos.propios.B.map((x) => x.nombre).join() === 'Sommelier,Karting',
     'y en cada una, lo que la distingue');
  ok(D.partes('Entrada: Tabla campestre').que === 'Entrada' && D.partes('De 4 a 12 años.').que === '',
     'un renglón con nombre se parte en dos; uno sin nombre va entero');

  // La descripción propia de cada producto (2026-11-24): cada campo reemplaza su parte.
  const pirque = D.textoDelSitio('Lo Pirque')!;
  ok(JSON.stringify(D.detalleDe('Lo Pirque')) === JSON.stringify({ detalle: pirque.detalle, casa: true })
     && JSON.stringify(D.detalleDe('Lo Pirque', { descripcion: ' ', bebestibles: '' })) === JSON.stringify({ detalle: pirque.detalle, casa: true }),
     'sin nada propio, el texto del sitio de siempre');
  const especial = D.detalleDe('Lo Pirque', { descripcion: 'Entrada: ceviche\nPlato principal: cordero al palo' })!;
  ok(!especial.casa && especial.detalle === `Entrada: ceviche\nPlato principal: cordero al palo\n${pirque.detalle}`,
     'con descripción propia, reemplaza el menú de la casa y quedan los bebestibles del sitio');
  const conBebidas = D.detalleDe('Lo Pirque', { bebestibles: 'jugos naturales y agua' })!;
  ok(conBebidas.casa && conBebidas.detalle === 'Bebestibles: jugos naturales y agua',
     'con bebestibles propios, reemplazan los del sitio y el menú de la casa sigue arriba');
  ok(D.detalleDe('Lo Pirque', { descripcion: 'Cóctel', bebestibles: 'Bebestibles: espumante' })!.detalle === 'Cóctel\nBebestibles: espumante',
     'con los dos, solo lo propio; y Bebestibles: no se repite si ya viene');
  ok(D.detalleDe('Menú especial matrimonio', { descripcion: 'Cóctel y cena de tres tiempos' })!.detalle === 'Cóctel y cena de tres tiempos'
     && !D.detalleDe('Menú especial matrimonio') && D.detalleDe('Karting', { descripcion: 'Pista de 400 m' })!.detalle === 'Pista de 400 m',
     'un producto que el sitio no describe lleva lo propio; otro producto, su descripción en vez del texto del sitio');
  // El texto de cada línea: el que se escribió para esta cotización (2026-11-24).
  const propio = D.desglose([{ id: 'P-2', lineas: [
    { concepto: 'Lo Pirque', descripcion: 'Entrada: ceviche' },
    { concepto: 'Menú especial matrimonio', descripcion: 'Cena de tres tiempos' }, { concepto: 'Arriendo' }] }]);
  ok(!propio.casa && propio.comunes.map((x) => x.nombre).join() === 'Lo Pirque,Menú especial matrimonio'
     && propio.comunes[0].detalle.startsWith('Entrada: ceviche'),
     'el desglose usa el texto de cada línea; sin menú de la casa si ninguno lo lleva');
  const distinto = D.desglose([
    { id: 'A', lineas: [{ concepto: 'Lo Pirque' }, { concepto: 'Menú Niños' }] },
    { id: 'B', lineas: [{ concepto: 'Lo Pirque', bebestibles: 'espumante' }, { concepto: 'Menú Niños' }] }
  ]);
  ok(distinto.comunes.map((x) => x.nombre).join() === 'Menú Niños'
     && distinto.propios.A.map((x) => x.nombre).join() === 'Lo Pirque'
     && distinto.propios.B[0]?.detalle === 'Bebestibles: espumante',
     'el mismo producto con distinto texto en la A y la B va en cada una, no arriba');

  // El texto nace con el del producto y queda en la línea (2026-11-24).
  const M = await import('./menus.ts');
  const especialProd = M.nuevoProducto({ nombre: 'Lo Pirque', descripcion: 'Entrada: ceviche', bebestibles: 'espumante' });
  const extraProd = M.nuevoProducto({ nombre: 'Karting', tipo: M.TIPO_PRODUCTO.extra, descripcion: 'Pista de 400 m', bebestibles: 'agua' });
  ok(JSON.stringify(M.textosDelProducto(especialProd)) === JSON.stringify({ descripcion: 'Entrada: ceviche', bebestibles: 'espumante' })
     && JSON.stringify(M.textosDelProducto(extraProd)) === JSON.stringify({ descripcion: 'Pista de 400 m', bebestibles: '' })
     && JSON.stringify(M.textosDelProducto(undefined)) === JSON.stringify({ descripcion: '', bebestibles: '' }),
     'lo que el producto propone: la descripción, y los bebestibles solo en un menú');
  const C = await import('./cotizar.ts');
  const nueva = C.lineaDeProducto(especialProd, 'P-9', 20, 50000);
  ok(nueva.descripcion === 'Entrada: ceviche' && nueva.bebestibles === 'espumante',
     'una línea nueva nace con el texto del producto');
  const P = await import('./presupuestos.ts');
  const [lp] = C.prepararLineas([{ ...nueva, descripcion: 'Entrada: empanadas' }], [{ ...especialProd, descripcion: 'Otra cosa' }], 20, false);
  ok(lp.descripcion === 'Entrada: empanadas' && lp.bebestibles === 'espumante',
     'lo escrito en la cotización se queda: el producto cambiado no lo toca');
  const enc = P.ENCABEZADO_LINEAS;
  const fila = P.filaLinea(enc, { ...lp, descripcion: 'Entrada: empanadas\nPostre: mote' });
  const [leida] = P.leerLineasDe([enc, fila]);
  ok(leida.descripcion === 'Entrada: empanadas\nPostre: mote' && leida.bebestibles === 'espumante',
     'la línea guarda su texto, con sus renglones, en la planilla');
}

{
  console.log('\nEl periodo de los calendarios (2026-11-24)');
  const P = await import('./periodoCalendario.ts');
  const sem = P.cambiarModo(P.LO_QUE_VIENE, 'semana', '2026-11-24');
  ok(sem.modo === 'semana' && sem.en === '2026-11-23' && P.tituloDelPeriodo(sem) === '23 – 29 de noviembre',
     'Semana parte en la semana en curso, con su título');
  ok(P.moverPeriodo(sem, -1).en === '2026-11-16' && P.moverPeriodo(P.moverPeriodo(sem, -1), 1).en === sem.en,
     '◀ ▶ mueven una semana');
  const mes = P.cambiarModo(sem, 'mes', '2026-11-24');
  ok(mes.en === '2026-11' && P.moverPeriodo(mes, -1).en === '2026-10' && P.tituloDelPeriodo(P.moverPeriodo(mes, -1)) === 'octubre 2026',
     'Mes parte en el de la semana, y ◀ va al anterior');
  ok(P.cambiarModo({ modo: 'mes', en: '2026-10' }, 'semana', '2026-11-24').en === '2026-09-28'
     && P.cambiarModo({ modo: 'mes', en: '2026-11' }, 'semana', '2026-11-24').en === '2026-11-23',
     'de un mes pasado a Semana, su primera semana; del mes en curso, esta semana');
  const r = P.rangoDelPeriodo({ modo: 'mes', en: '2026-02' });
  ok(r?.desde === '2026-02-01' && r?.hasta === '2026-02-28' && P.rangoDelPeriodo(P.LO_QUE_VIENE) === null
     && P.tituloDelPeriodo(P.LO_QUE_VIENE) === undefined && P.moverPeriodo(P.LO_QUE_VIENE, 1) === P.LO_QUE_VIENE,
     'el rango de un mes; lo que viene no tiene rango, título ni flechas');
  ok(P.lunesDelPeriodo({ modo: 'mes', en: '2026-11' }).join() === '2026-10-26,2026-11-02,2026-11-09,2026-11-16,2026-11-23,2026-11-30'
     && P.lunesDelPeriodo(sem).join() === '2026-11-23',
     'los lunes de las semanas que toca un mes, también la que empieza en el anterior');
}

/* ---------- Pedidos repetidos, Se cayó y lo cambiado en el panel (2026-11-25) ---------- */
{
  // Un pedido recién hecho lo agrega solo el aviso de pedido nuevo: el
  // actualizado llega casi junto y los dos lo anotaban.
  const ahora = Date.parse('2026-11-25T15:00:00-03:00');
  ok(puedeAnotarPedido('orders/create', '2026-11-25T14:59:50-03:00', ahora),
     'el aviso de pedido nuevo siempre puede agregarlo');
  ok(!puedeAnotarPedido('orders/updated', '2026-11-25T14:59:50-03:00', ahora)
     && !puedeAnotarPedido('', '2026-11-25T14:55:00-03:00', ahora),
     'el actualizado y la revisión de la mañana no agregan uno recién hecho');
  ok(puedeAnotarPedido('orders/updated', '2026-11-25T14:40:00-03:00', ahora)
     && puedeAnotarPedido('orders/updated', undefined, ahora),
     'pasados 10 minutos (o sin fecha) cualquiera lo agrega: así se recupera un aviso perdido');

  // Las filas de más de un pedido repetido: todas menos la primera.
  const enc = ['ID Orden', 'Fecha Reserva', 'Nombre', 'Personas'];
  const hoja = [enc, ['900', '2026-11-28', 'A', '2'], ['901', '2026-11-28', 'B', '3'],
    ['900', '2026-11-28', 'A', '2'], ['900', '2026-11-28', 'A', '2']];
  ok(filasDeMas(hoja, '900').join() === '4,5' && filasDeMas(hoja, '901').length === 0
     && filasDeMas(hoja, 'MANUAL-1').length === 0,
     'se borran las filas 4 y 5; la 2, la que el panel lee, se queda');
  ok(leerReservasDe(hoja)[0].filasRepetidas?.join() === '4,5',
     'la reserva que sobrevive sabe cuáles son sus copias');

  // La fila que se movió: con el id se encuentra la reserva que se miraba.
  const lista = [{ fila: 2, id: 'MANUAL-1' }, { fila: 3, id: '901' }];
  ok(reservaDeLaFila(lista, 3, 'MANUAL-1')?.fila === 2,
     'si alguien borró una fila arriba, se escribe en la que se estaba mirando, no en la de al lado');
  ok(reservaDeLaFila(lista, 3, '901')?.fila === 3 && reservaDeLaFila(lista, 3)?.id === '901',
     'si la fila sigue siendo esa, es esa; sin id, como siempre');
  ok(reservaDeLaFila(lista, 2, '999') === undefined, 'una que ya no está, no se inventa');

  // Lo cambiado en el panel se queda.
  const antes = { fecha: '2026-11-29', nombre: 'Ismael Barros', email: 'ISMA@x.cl', telefono: '+56 9 9435 5442',
    menu: '1 × Pequeños + 2 × Niños + 2 × Tradiciones', personas: 5, monto: 155000 };
  ok(camposQueCambian(antes, { ...antes, email: 'isma@x.cl', telefono: '+56994355442',
       menu: '2 × Tradiciones + 2 × Niños + 1 × Pequeños' }).length === 0,
     'el formulario manda todo: el mismo correo, teléfono y menú en otro orden no cuentan como cambio');
  ok(camposQueCambian(antes, { ...antes, fecha: '2026-12-06', menu: '3 × Tradiciones + 2 × Niños', personas: 5 }).join() === 'fecha,menu',
     'cambiar la fecha y los menús sí');
  const marca = marcaCambiado('menu · Ana · ayer', ['fecha'], 'Fernanda', '2026-11-25 10:31');
  ok(marca === 'fecha|menu · Fernanda · 2026-11-25 10:31' && camposCambiadosEn(marca).join() === 'fecha,menu',
     'la marca junta lo de antes con lo nuevo, y dice quién cambió lo último');
  const dePedido = { id: '19075177152569', fecha: '2026-11-29', nombre: 'Ismael Barros', email: '', telefono: '',
    menu: '2 × Tradiciones', personas: 2, monto: 98000, tipoPago: '', estadoPago: 'pending', creada: '',
    asistencia: '', notaPago: '', eventoCRM: '', anotadaPor: '' } as Parameters<typeof camposDeShopify>[0];
  const sinPanel = camposDeShopify({ ...dePedido, cayo: 'x', cambiadoEnPanel: 'y' });
  const conPanel = camposDeShopify(dePedido, ['fecha', 'menu']);
  ok(sinPanel.fecha === '2026-11-29' && !('cayo' in sinPanel) && !('cambiadoEnPanel' in sinPanel),
     'la tienda nunca escribe Se cayó ni Cambiado en el panel');
  ok(!('fecha' in conPanel) && !('menu' in conPanel) && conPanel.estadoPago === 'pending' && conPanel.nombre === 'Ismael Barros',
     'lo que se cambió en el panel no lo reescribe; el pago lo sigue poniendo la tienda');

  // Se cayó: su propia columna, que la tienda no toca.
  const m = Caida.marcaCaida('2026-11-25 10:31', 'Fernanda', '  El cliente avisó  que no viene ');
  ok(m === '2026-11-25 10:31 · Fernanda · El cliente avisó que no viene'
     && Caida.partesCaida(m)?.motivo === 'El cliente avisó que no viene' && Caida.partesCaida('') === null,
     'la marca dice cuándo, quién y por qué');
  const r0 = { estadoPago: 'pending' } as unknown as Parameters<typeof ocupaLugar>[0];
  ok(ocupaLugar(r0) && !ocupaLugar({ ...r0, cayo: m }),
     'una que se cayó deja de ocupar su lugar aunque la tienda siga diciendo por pagar');
  ok(Caida.anotadaPorError({ cayo: Caida.marcaCaida('x', 'y', Caida.POR_ERROR) }) && !Caida.anotadaPorError({ cayo: m }),
     'anotada por error se distingue: no cuenta en las estadísticas');
  ok(Caida.motivoValido(' ') === null && Caida.motivoValido('Precio') === 'Precio',
     'sin motivo no se da por caída');
}

console.log('\nEl recontacto y la última nota, en todas partes (2026-11-25)');
{
  const A = await import('./agenda.ts');
  const N = await import('./notas.ts');
  const L = await import('./listaCotizaciones.ts');
  const HOY = '2026-11-25';
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Borrador', fecha: '2026-12-20', periodo: '',
    creado: '2026-11-21 23:07', creadoPor: 'Carmen Barros', socio: '', idReserva: '', invitados: 0, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', cliente: 'X',
    recontactar: '', redactarAntes: '', seguimientoDias: null, avisoEvento: null, notas: '', idCliente: 'C-1', ...x } as unknown as Presupuesto);

  // La última nota: con la misma hora, la anotada después.
  const iguales = [
    { id: 'N-1', presupuesto: 'G', cuando: '2026-11-25 16:20', nota: 'hallo' },
    { id: 'N-2', presupuesto: 'G', cuando: '2026-11-25 16:20', nota: 'hallo 2' },
    { id: 'N-0', presupuesto: 'G', cuando: '2026-11-24 09:00', nota: 'ayer' }
  ];
  ok(N.ultimaNota(iguales, 'G')?.nota === 'hallo 2' && N.ordenarNotas(iguales).map((n) => n.nota).join() === 'hallo 2,hallo,ayer'
     && N.notasPorDia(iguales)[0][1][0].nota === 'hallo 2',
     'con la misma hora gana la que se anotó después (la de más abajo en la pestaña)');

  // Lo que vino del CRM antiguo, como la primera nota.
  const delCrm = N.notasDelCrm([
    cot({ id: 'A', notas: 'Del CRM (20-11-2026): etapa Contactado · llegó por Marketing/Redes. (CRM-0067-a)' }),
    cot({ id: 'B', grupo: 'A', notas: 'Del CRM (20-11-2026): la B repite' }),
    cot({ id: 'C', notas: 'Una nota escrita a mano' })
  ]);
  ok(delCrm.length === 1 && delCrm[0].presupuesto === 'A' && delCrm[0].cuando === '2026-11-20'
     && delCrm[0].quien === N.QUIEN_CRM && delCrm[0].nota === 'etapa Contactado · llegó por Marketing/Redes.' && delCrm[0].cliente === 'C-1',
     'el texto del CRM es una nota por grupo, con su día, sin el encabezado ni la marca del importador; lo escrito a mano no');
  const conCrm = [...delCrm, { ...iguales[1], presupuesto: 'A', cliente: '', quien: 'brasas', medio: '', fila: 3 }];
  ok(N.ordenarNotas(conCrm)[0].nota === 'hallo 2' && N.ordenarNotas(conCrm).at(-1)?.quien === N.QUIEN_CRM
     && !N.sePuedeCorregir(delCrm[0], 'brasas', '2026-11-20'),
     'la del CRM queda como la más vieja, y no la corrige nadie');

  // El recontacto elegido: lo que dice la pastilla 📞.
  ok(A.recontactoDe(cot({ recontactar: '2026-11-24' }), HOY) === '2026-11-24'
     && A.recontactoDe(cot({ estado: 'Perdida', recontactar: '2026-11-24' }), HOY) === ''
     && A.recontactoDe(cot({ estado: 'Ganada', idReserva: 'R', fecha: '2026-11-20', recontactar: '2026-11-26' }), HOY) === ''
     && A.recontactoDe(cot({}), HOY) === '',
     'el recontacto es el día elegido, salvo en una perdida o en una ganada cuyo evento ya pasó');
  ok(A.textoContacto('2026-11-22', HOY).texto === 'Contactar: atrasado 3 días' && A.textoContacto('2026-11-22', HOY).cuando === 'atrasado'
     && A.textoContacto(HOY, HOY).texto === 'Contactar hoy'
     && A.textoContacto('2026-12-02', HOY).texto === 'Contactar el mié 2 dic',
     'la pastilla dice atrasado, hoy o el día');

  // La Lista: Lo que viene y 📞 Recontactar.
  const lista = [
    cot({ id: 'D1', fecha: '2027-01-15', cliente: 'Enero' }),
    cot({ id: 'D2', fecha: '2026-11-20', cliente: 'Pasada' }),
    cot({ id: 'D3', fecha: '', periodo: 'marzo', cliente: 'Sin día' }),
    cot({ id: 'D4', fecha: HOY, cliente: 'Hoy', recontactar: '2026-11-28' }),
    cot({ id: 'D5', fecha: '2027-02-01', cliente: 'Atrasada', recontactar: '2026-11-23' })
  ];
  ok(lista.filter((p) => L.enLoQueViene(p, HOY)).map((p) => p.id).join() === 'D1,D3,D4,D5',
     'Lo que viene: de hoy en adelante, de cualquier mes, y las que no tienen día');
  const ctx = { hoy: HOY, todas: lista, cobros: [], lineas: [], ganadaEl: {}, seguimiento: { seguimientoDias: 5, avisoEvento: 14 } };
  const conDia = lista.filter((p) => L.pasaFiltro(p, 'recontactar', ctx));
  ok(L.ordenarPorRecontacto(conDia, HOY).map((p) => p.id).join() === 'D5,D4'
     && L.cuentasDeRecontacto(lista, HOY).total === 2 && L.cuentasDeRecontacto(lista, HOY).atrasadas === 1,
     '📞 Recontactar: las que tienen un día, la atrasada primero');
  ok(L.proximosPasos(lista[4], ctx)[0]?.contacto === '2026-11-23',
     'el día elegido llega a la fila de la lista para dibujarlo como pastilla');
}

console.log('\nLa empresa del cliente, al lado de su nombre (2026-11-25)');
{
  ok(empresaAparte('Ignacia Rojas', 'Constructora Maipo') === 'Constructora Maipo'
     && nombreConEmpresa('Ignacia Rojas', 'Constructora Maipo') === 'Ignacia Rojas · Constructora Maipo',
     'la empresa va al lado del nombre');
  ok(empresaAparte('Viña Santa Rita', 'viña santa rita ') === '' && nombreConEmpresa('Viña Santa Rita', 'VIÑA SANTA RITA') === 'Viña Santa Rita',
     'si la empresa es el mismo nombre, no se repite');
  ok(empresaAparte('Ana Soto', '') === '' && nombreConEmpresa('Ana Soto', undefined) === 'Ana Soto',
     'sin empresa, solo el nombre');
  const fichas = [{ id: 'C-0009', nombre: 'Ana Soto', correo: 'ana@x.cl', telefono: '+56 9 1234 5678',
    empresa: 'Andes SpA' }] as unknown as Cliente[];
  const p = { id: 'P-1', idCliente: 'C-0009', cliente: '', email: '', telefono: '' } as unknown as import('./presupuestos.ts').Presupuesto;
  ok(conCliente(p, fichas).empresaCliente === 'Andes SpA', 'la cotización trae la empresa de la ficha del cliente');
}

console.log('\nLa frase del recontacto: ámbar hasta el día, rojo desde el día (2026-11-25)');
{
  const A = await import('./agenda.ts');
  const p0 = { id: 'X' } as unknown as Presupuesto;
  const hoyF = '2026-11-13';
  const item = (fecha: string, cuando: 'proximo' | 'hoy' | 'atrasado', motivo: 'elegida' | 'sinRespuesta') =>
    A.fraseDe({ p: p0, tipo: 'contactar', fecha, cuando, motivo, dias: 3 } as Parameters<typeof A.fraseDe>[0], hoyF).tono;
  ok(item('2026-11-16', 'proximo', 'elegida') === 'ambar' && item(hoyF, 'hoy', 'elegida') === 'rojo'
     && item('2026-11-11', 'atrasado', 'elegida') === 'rojo',
     'el día elegido: ámbar hasta el día, rojo el día mismo y después');
  ok(item(hoyF, 'hoy', 'sinRespuesta') === 'ambar' && item('2026-11-16', 'proximo', 'sinRespuesta') === 'neutro',
     'un recordatorio automático sigue como antes: ámbar hoy');
}

console.log('\nClientes: filtrar por vendedor (2026-11-25)');
{
  const A = await import('./asignar.ts');
  const vend = [{ usuario: 'jorge', nombre: 'Jorge' }, { usuario: 'daniela', nombre: 'Daniela Rojas' }, { usuario: 'nadie', nombre: 'Nadie' }];
  const fichas = [{ id: 'C-1', creadoPor: 'Jorge' }, { id: 'C-2', creadoPor: 'Daniela Rojas' }, { id: 'C-3', creadoPor: 'admin' }];
  const pres = [{ idCliente: 'C-3', creadoPor: 'daniela' }, { idCliente: 'C-1', creadoPor: 'Daniela Rojas' }];
  const por = A.clientesPorVendedor(vend, fichas, pres);
  ok(por.jorge.join() === 'C-1', 'los clientes que creó el vendedor, por su nombre');
  ok(por.daniela.sort().join() === 'C-1,C-2,C-3', 'y los que tienen una cotización suya, por usuario o por nombre');
  ok(por.nadie.length === 0, 'un vendedor sin clientes sale vacío');
}

console.log('\nLas notas internas no salen en la cotización del cliente (2026-11-25)');
{
  const fs = await import('node:fs');
  const hoja = fs.readFileSync(new URL('../app/presupuesto/[token]/page.tsx', import.meta.url), 'utf8');
  ok(!/\bp\.notas\b/.test(hoja), 'la cotización que ve el cliente no imprime las Notas internas de la cotización');
}

console.log('\nConfirmar el envío y las nuevas del sitio (2026-11-25)');
{
  const E = await import('./envio.ts');
  const HOY = '2026-11-25';
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Borrador', fecha: '2026-12-15', periodo: '',
    creado: '2026-11-25 09:40', creadoPor: 'Jorge', socio: '', idReserva: '', invitados: 44, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', cliente: 'Nathalie',
    recontactar: '', redactarAntes: '', seguimientoDias: null, avisoEvento: null, notas: '', idCliente: 'C-1', origen: '',
    ...x } as unknown as Presupuesto);
  const linea = (id: string, precio: number) => ({ presupuesto: id, concepto: 'Menú', cantidad: 1, precio,
    personas: 0, descuento: 0, ivaIncluido: true, sigue: false, precioUF: 0 } as unknown as LineaPresupuesto);

  ok(E.faltaConfirmarEnvio(cot({}), 2618000, HOY), 'un borrador con cliente y total está listo sin confirmar');
  ok(E.faltaConfirmarEnvio(cot({ estado: '' }), 100, HOY), 'el estado en blanco se lee como borrador');
  ok(!E.faltaConfirmarEnvio(cot({ estado: 'Candidato' }), 100, HOY), 'un candidato no está listo');
  ok(!E.faltaConfirmarEnvio(cot({}), 0, HOY), 'sin total no está lista');
  ok(!E.faltaConfirmarEnvio(cot({ idCliente: '' }), 100, HOY), 'sin cliente no está lista');
  ok(!E.faltaConfirmarEnvio(cot({ estado: 'Enviada' }), 100, HOY), 'una mandada ya está confirmada');
  ok(!E.faltaConfirmarEnvio(cot({ fecha: '2026-11-20' }), 100, HOY), 'la de un evento que ya pasó no se pregunta');
  ok(E.faltaConfirmarEnvio(cot({ fecha: '', periodo: 'marzo' }), 100, HOY), 'sin día exacto, sí');

  const lineas = [linea('A', 1000), linea('B', 2000), linea('C', 500)];
  const a = cot({ id: 'A', grupo: 'A' }), b = cot({ id: 'B', grupo: 'A' });
  ok(E.porConfirmarDelGrupo([a, b], lineas, HOY)?.id === 'A', 'en un grupo, la primera lista');
  ok(!E.porConfirmarDelGrupo([cot({ id: 'A', grupo: 'A', estado: 'Enviada' }), b], lineas, HOY),
     'si una alternativa ya se mandó, el grupo está mandado');
  const avisos = E.avisosSinConfirmar([a, b, cot({ id: 'C', fecha: '2026-12-01' }), cot({ id: 'D', creadoPor: 'Daniela' })],
    [...lineas, linea('D', 9)], 'jorge', HOY);
  ok(avisos.map((x) => x.id).join() === 'C,A' && avisos[1].total === 1000,
     'las de esta cuenta, una por grupo y el evento más cercano primero, con su total');

  const sitio = cot({ estado: 'Enviada', origen: 'Sitio · Gran Premio de Fin de Año', validoHasta: '2026-12-10', creadoPor: 'Daniela' });
  ok(E.esNuevaDelSitio(sitio, 0, HOY), 'una del sitio sin notas es nueva');
  ok(!E.esNuevaDelSitio(sitio, 1, HOY), 'con la primera nota deja de ser nueva');
  ok(!E.esNuevaDelSitio(cot({ estado: 'Enviada' }), 0, HOY), 'una que no vino del sitio no es nueva');
  ok(!E.esNuevaDelSitio({ ...sitio, idReserva: 'MANUAL-1' }, 0, HOY), 'una ganada no es nueva');
  ok(!E.esNuevaDelSitio({ ...sitio, validoHasta: '2026-11-20' }, 0, HOY), 'una vencida no es nueva');
  ok(E.esNuevaPara(sitio, 'daniela', false) && !E.esNuevaPara(sitio, 'jorge', true)
     && E.esNuevaPara({ creadoPor: '' }, 'pagos', true) && !E.esNuevaPara({ creadoPor: '' }, 'jorge', false),
     'es de su vendedor; sin vendedor, de quien asigna');
  ok(E.promoDelOrigen('Sitio · Gran Premio de Fin de Año') === 'Gran Premio de Fin de Año', 'la promoción sale del origen');
  ok(E.haceCuanto('2026-11-25 09:40', '2026-11-25 09:42') === 'recién'
     && E.haceCuanto('2026-11-25 09:40', '2026-11-25 10:05') === 'hace 25 min'
     && E.haceCuanto('2026-11-25 09:40', '2026-11-25 13:10') === 'hace 3 h'
     && E.haceCuanto('2026-11-24 23:50', '2026-11-25 00:30') === 'hace 40 min'
     && E.haceCuanto('2026-11-24 18:00', '2026-11-25 09:00') === 'ayer'
     && E.haceCuanto('2026-11-21 18:00', '2026-11-25 09:00') === 'hace 4 días',
     'cuánto hace que llegó: recién, minutos, horas, ayer, días');
}

console.log('\nCada dato abre la cotización en su paso (2026-11-26)');
{
  const P = await import('./pasos.ts');
  ok(P.pasoDelEstado('Candidato') === 3 && P.pasoDelEstado('Borrador') === 3, 'una que se está armando, a Productos');
  ok(['Enviada', 'Negociación', 'Vencida', 'Ganada', 'Cancelada'].every((e) => P.pasoDelEstado(e) === 4),
     'mandada, vencida, ganada o cancelada, al Envío');
  ok(P.pasoDelEstado('Perdida') === undefined && P.pasoDelEstado('No elegida') === undefined, 'una perdida se abre como siempre');
  ok(P.pasoDeTexto('4') === 4 && P.pasoDeTexto('0') === undefined && P.pasoDeTexto('7') === undefined
     && P.pasoDeTexto('x') === undefined && P.pasoDeTexto(null) === undefined, 'el paso de la dirección, solo del 1 al 5');
  ok(P.linkACotizacion('P-12', 4, true) === '/presupuestos?abrir=P-12&paso=4&preguntar=1'
     && P.linkACotizacion('P-12') === '/presupuestos?abrir=P-12', 'el link con su paso y la pregunta');
}

console.log('\nSe cae sola al día siguiente del evento (2026-11-26)');
{
  const Pr = await import('./presupuestos.ts');
  const Co = await import('./cotizar.ts');
  const Ag = await import('./agenda.ts');
  const HOY = '2026-11-26';
  const base = { id: 'P', grupo: '', estado: 'Enviada', fecha: '2026-11-25', periodo: '', creado: '', creadoPor: 'Jorge',
    socio: '', idReserva: '', invitados: 30, validoHasta: '2026-12-10', enviada: '', ultimoSeguimiento: '', descuento: 0,
    tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', recontactar: '2026-11-28' } as unknown as Presupuesto;
  ok(Pr.pasoElEvento(base, HOY) && Pr.estadoVisible(base, HOY) === 'Perdida', 'el día después del evento se ve perdida');
  ok(!Pr.pasoElEvento({ ...base, fecha: HOY }, HOY) && Pr.estadoVisible({ ...base, fecha: HOY }, HOY) === 'Enviada',
     'el mismo día del evento todavía no');
  ok(!Pr.pasoElEvento({ ...base, fecha: '' , periodo: 'Diciembre' } as Presupuesto, HOY), 'sin día exacto no se cae');
  ok(!Pr.pasoElEvento({ ...base, idReserva: 'MANUAL-1' }, HOY) && Pr.estadoVisible({ ...base, idReserva: 'MANUAL-1' }, HOY) === 'Ganada',
     'una ganada no se cae');
  ok(['Candidato', 'Borrador', '', 'Negociación'].every((e) => Pr.pasoElEvento({ ...base, estado: e }, HOY))
     && !Pr.pasoElEvento({ ...base, estado: 'Perdida' }, HOY) && !Pr.pasoElEvento({ ...base, estado: 'Cancelada' }, HOY),
     'se caen las que siguen en carrera, no las cerradas');
  ok(!Pr.cuentaComoPosible(base, HOY) && !Pr.vencidoSinCerrar({ ...base, validoHasta: '2026-11-20' }, HOY),
     'deja de contar como posible y no queda como vencida sin cerrar');
  ok(Pr.motivoVisible(base, HOY) === 'pasó el evento' && Pr.motivoVisible({ ...base, motivo: 'Precio' }, HOY) === 'Precio',
     'su motivo es pasó el evento');
  ok(Co.enCarrera(base) && !Co.enCarrera(base, HOY), 'con hoy, ya no está en carrera');
  ok(Ag.recontactoDe(base, HOY) === '' && Ag.recontactoDe({ ...base, fecha: '2026-12-05' }, HOY) === '2026-11-28',
     'pierde su recontacto; si cambia el día, lo recupera');
  ok(Pr.estadoVisible({ ...base, fecha: '2026-12-05' }, HOY) === 'Enviada', 'si se le cambia el día, vuelve sola');
}

console.log('\nLa agenda: cada cotización en una sola sección (2026-11-26)');
{
  const A = await import('./agenda.ts');
  const HOY = '2026-11-26';
  const cfg = { seguimientoDias: 5, avisoEvento: 14 };
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Borrador', fecha: '2026-12-20', periodo: '',
    creado: '', creadoPor: 'Carmen', socio: '', idReserva: '', invitados: 30, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', cliente: 'X',
    recontactar: '', redactarAntes: '', seguimientoDias: null, avisoEvento: null, ...x } as unknown as Presupuesto);
  const angel = cot({ id: 'A', recontactar: HOY, cliente: 'Angel' });            // borrador con contacto hoy, sin promesa
  const prometida = cot({ id: 'B', recontactar: HOY, redactarAntes: '2026-11-28' }); // prometida y con contacto
  const lista = cot({ id: 'C', recontactar: '2026-11-27' });                       // lista sin confirmar, con contacto
  const sinNada = cot({ id: 'D' });                                                // sin plazo ni contacto
  const todas = [angel, prometida, lista, sinNada];
  const antes = A.agendaDe(todas, HOY, cfg);
  ok(antes.contactar.some((x) => x.p.id === 'A') && antes.redactar.some((x) => x.p.id === 'A'),
     'sin unaVez, como antes: el borrador con contacto sale en las dos');
  const ag = A.agendaDe(todas, HOY, cfg, { unaVez: true, listas: new Set(['C']) });
  const en = (id: string) => [ag.contactar.some((x) => x.p.id === id) ? 'contactar' : '', ag.redactar.some((x) => x.p.id === id) ? 'mandar' : '']
    .filter(Boolean).join();
  ok(en('A') === 'contactar', 'sin promesa y con contacto: solo en Contactar');
  ok(en('B') === 'mandar' && ag.redactar.find((x) => x.p.id === 'B')!.cuando === 'proximo', 'prometida: en Por mandar con su plazo, aunque tenga contacto');
  ok(en('C') === 'mandar' && !!ag.redactar.find((x) => x.p.id === 'C')!.lista && A.fraseDe(ag.redactar.find((x) => x.p.id === 'C')!, HOY).texto
     === 'Está lista y no figura como mandada', 'lista sin confirmar: en Por mandar, para hoy');
  ok(en('D') === 'mandar' && ag.redactar.find((x) => x.p.id === 'D')!.cuando === 'sinPlazo', 'sin nada: en Por mandar, sin plazo');
}

{
  console.log('\nLas tareas internas (2026-11-26)');
  const jm = { usuario: 'juanma', rol: 'gerencia' };
  const isma = { usuario: 'isma', rol: 'gerente' };
  const vale = { usuario: 'vale', rol: 'encargado' };
  const hoyT = '2026-11-26';
  const cuentas = [{ usuario: 'juanma', activo: true }, { usuario: 'Isma', activo: true }, { usuario: 'viejo', activo: false }];
  const n = T.limpiarTareaNueva({ para: 'isma', que: '  Llamar a Maipo ', plazo: '2026-11-28', enlace: 'dia:2026-11-28' }, { cuentas, hoy: hoyT });
  ok(!('error' in n) && n.para === 'Isma' && n.que === 'Llamar a Maipo' && n.enlace === 'dia:2026-11-28', 'nueva: a una cuenta activa, con el usuario como está escrito');
  ok('error' in T.limpiarTareaNueva({ para: 'viejo', que: 'x' }, { cuentas, hoy: hoyT }), 'a una cuenta desactivada no');
  ok('error' in T.limpiarTareaNueva({ para: 'isma', que: 'x', plazo: '2026-11-25' }, { cuentas, hoy: hoyT }), 'plazo en el pasado no');
  ok('error' in T.limpiarTareaNueva({ para: 'isma', que: '   ' }, { cuentas, hoy: hoyT }), 'sin texto no');
  const r = T.limpiarTareaNueva({ para: 'rol:encargado', que: 'Parrillas', enlace: 'javascript:alert(1)' }, { cuentas, hoy: hoyT });
  ok(!('error' in r) && r.para === 'rol:encargado' && r.enlace === '', 'a un rol entero; un enlace raro se descarta');
  ok('error' in T.limpiarTareaNueva({ para: 'rol:trabajador', que: 'x' }, { cuentas, hoy: hoyT }), 'a un rol sin panel no');
  ok('error' in T.limpiarTareaNueva({ para: 'rol:anfitrion', que: 'x' }, { cuentas, hoy: hoyT }), 'a la anfitriona no: no tiene tareas');
  // Varios roles a la vez (2026-11-27): una sola tarea, la cierra el primero de cualquiera.
  const dos = T.limpiarTareaNueva({ para: 'rol:pagos|rol:gerencia|rol:pagos', que: 'Revisar' }, { cuentas, hoy: hoyT });
  ok(!('error' in dos) && dos.para.split('|').length === 2 && dos.para.includes('rol:pagos') && dos.para.includes('rol:gerencia'), 'a dos roles: una tarea, sin repetir el rol');
  ok('error' in T.limpiarTareaNueva({ para: 'rol:pagos|rol:anfitrion', que: 'x' }, { cuentas, hoy: hoyT }), 'a dos roles, si uno no tiene tareas no');
  if (!('error' in dos)) {
    ok(T.esParaMi({ para: dos.para }, jm) && T.esParaMi({ para: dos.para }, { usuario: 'p', rol: 'pagos' }) && !T.esParaMi({ para: dos.para }, vale),
      'a dos roles: le llega a los dos y a nadie más');
    ok(JSON.stringify(T.rolesDelDestino(dos.para).sort()) === JSON.stringify(['gerencia', 'pagos']), 'los roles de una tarea a dos roles');
  }
  const mezcla = T.limpiarTareaNueva({ para: 'rol:pagos|isma|Isma', que: 'Revisar' }, { cuentas, hoy: hoyT });
  ok(!('error' in mezcla) && mezcla.para === 'Isma|rol:pagos', 'personas y roles juntos: las personas primero, sin repetir');
  if (!('error' in mezcla)) ok(T.esParaMi({ para: mezcla.para }, isma) && T.esParaMi({ para: mezcla.para }, { usuario: 'p', rol: 'pagos' })
    && !T.esParaMi({ para: mezcla.para }, vale), 'personas y roles: le llega a la persona y al rol, y a nadie más');
  ok('error' in T.limpiarTareaNueva({ para: 'isma|viejo', que: 'x' }, { cuentas, hoy: hoyT }), 'con una cuenta desactivada en la lista no');
  // ✎ Editar (2026-11-27): quien la mandó, mientras esté abierta.
  {
    const abierta: Omit<T.Tarea, 'fila'> = { tipo: 'tarea', vistoPor: [], id: 'T-9', creada: '2026-11-26 10:00', de: 'juanma', para: 'Isma', que: 'Llamar',
      plazo: '2026-11-28', enlace: '', estado: T.ESTADO_TAREA.pendiente, conversacion: [], cerradaPor: '', cerrada: '' };
    ok(T.puedeEditar(abierta, jm) && !T.puedeEditar(abierta, isma), 'editar: solo quien la mandó');
    ok(!T.puedeEditar({ ...abierta, estado: T.ESTADO_TAREA.hecha }, jm), 'editar: cerrada no');
    const e = T.editarTarea(abierta, { para: 'Isma|rol:pagos', que: 'Llamar', plazo: '2026-11-30', enlace: '' }, jm, '2026-11-27 09:00');
    ok(!('error' in e) && e.para === 'Isma|rol:pagos' && e.plazo === '2026-11-30' && e.conversacion.length === 1
      && e.conversacion[0].tipo === 'cambio' && e.conversacion[0].texto.includes('para quién'), 'editar: cambia y deja la línea de lo que cambió');
    ok(T.editarTarea(abierta, { para: 'Isma', que: 'Llamar', plazo: '2026-11-28', enlace: '' }, jm, 'x') === abierta, 'editar sin cambios: la misma');
    ok('error' in T.editarTarea(abierta, { para: 'Isma', que: 'Otra', plazo: '', enlace: '' }, isma, 'x'), 'editar: quien la recibió no');
  }

  const base: Omit<T.Tarea, 'fila'> = { tipo: 'tarea', vistoPor: [], id: 'T-1', creada: '2026-11-26 10:00', de: 'juanma', para: 'Isma', que: 'Llamar', plazo: '2026-11-25',
    enlace: '', estado: T.ESTADO_TAREA.pendiente, conversacion: [], cerradaPor: '', cerrada: '' };
  ok(T.esParaMi(base, isma) && !T.esParaMi(base, vale), 'para quién, sin mayúsculas');
  ok(T.leToca(base, isma) && !T.leToca(base, jm), 'pendiente: le toca a quien la recibe');
  ok(T.estaAtrasada(base, hoyT) && !T.estaAtrasada({ ...base, plazo: hoyT }, hoyT), 'atrasada desde el día siguiente al plazo');
  ok(T.tareasVisibles([base], vale).length === 0 && T.tareasVisibles([base], { usuario: 'otro', rol: 'admin' }).length === 1,
     'cada uno las suyas; el administrador ve todas');
  ok(T.puedeHacer(base, jm, 'hecha'), 'quien la mandó la da por resuelta (2026-11-28)');
  ok(!T.puedeHacer({ ...base, de: 'otro' }, jm, 'hecha'), 'la gerencia no la marca hecha por otro');
  const resuelta = T.aplicarAccion(base, 'hecha', '', jm, '2026-11-28 10:00');
  ok(!('error' in resuelta) && resuelta.estado === 'Hecha' && resuelta.cerradaPor === 'juanma', 'resuelta por quien la mandó, a su nombre');
  const preg = T.aplicarAccion(base, 'preguntar', '¿Qué número?', isma, '2026-11-26 11:00');
  ok(!('error' in preg) && preg.estado === 'Pregunta' && T.leToca(preg, jm) && !T.leToca(preg, isma), 'una pregunta vuelve a quien la mandó');
  ok('error' in T.aplicarAccion(base, 'preguntar', '  ', isma, 'x'), 'una pregunta sin texto no');
  if (!('error' in preg)) {
    const resp = T.aplicarAccion(preg, 'responder', 'El de la ficha', jm, '2026-11-26 11:05');
    ok(!('error' in resp) && resp.estado === 'Pendiente' && resp.conversacion.length === 2, 'contestada, sigue pendiente');
    if (!('error' in resp)) {
      const hecha = T.aplicarAccion(resp, 'hecha', '', isma, '2026-11-26 12:00');
      ok(!('error' in hecha) && hecha.estado === 'Hecha' && hecha.cerradaPor === 'isma', 'hecha, a su nombre');
      if (!('error' in hecha)) {
        const fila = T.filaTarea(T.ENCABEZADO_TAREAS, hecha);
        const leida = T.leerTareasDe([T.ENCABEZADO_TAREAS, fila])[0];
        ok(leida.conversacion.length === 3 && leida.conversacion[1].texto === 'El de la ficha' && leida.estado === 'Hecha',
           'la conversación ida y vuelta por la planilla');
      }
    }
  }
  // La libreta, etapa 2 (2026-12-02): avisos con visto, notas para uno y *todos*.
  {
    const av = T.limpiarTareaNueva({ tipo: 'aviso', para: 'todos', que: 'Abrimos 12:30', plazo: '2026-11-30' }, { cuentas, hoy: hoyT, yo: 'juanma' });
    ok(!('error' in av) && av.para === 'todos' && av.tipo === 'aviso' && av.plazo === '', 'un aviso a todos, sin plazo');
    ok('error' in T.limpiarTareaNueva({ para: 'todos', que: 'x' }, { cuentas, hoy: hoyT, yo: 'juanma' }), 'una tarea a todos no: la cerraría el primero');
    const nt = T.limpiarTareaNueva({ tipo: 'nota', para: 'isma', que: 'Pedir la lista' }, { cuentas, hoy: hoyT, yo: 'juanma' });
    ok(!('error' in nt) && nt.para === 'juanma' && nt.tipo === 'nota', 'una nota es para quien la escribe, diga lo que diga el formulario');
    const aviso: Omit<T.Tarea, 'fila'> = { ...base, id: 'T-A', tipo: 'aviso', para: 'todos', plazo: '' };
    ok(T.esParaMi(aviso, isma) && T.leToca(aviso, isma) && !T.leToca(aviso, jm), 'un aviso a todos le toca a quien no lo ha visto, no a quien lo mandó');
    ok(!T.esParaMi(aviso, { usuario: 'fer', rol: 'anfitrion' }), 'a todos es a quienes tienen la libreta: la anfitriona no');
    ok(!T.puedeHacer(aviso, isma, 'hecha') && T.puedeHacer(aviso, isma, 'visto') && !T.puedeHacer(aviso, jm, 'visto'),
       'un aviso no se marca hecho: se marca visto, y no por quien lo mandó');
    const visto = T.aplicarAccion(aviso, 'visto', '', isma, 'x');
    ok(!('error' in visto) && visto.vistoPor.join() === 'isma' && visto.estado === 'Pendiente' && !T.leToca(visto, isma) && T.leToca(visto, vale),
       'visto por uno: sigue vigente para los demás');
    ok(!('error' in visto) && 'error' in T.aplicarAccion(visto, 'visto', '', isma, 'x'), 'no se marca visto dos veces');
    ok(T.puedeHacer(aviso, jm, 'anular') && !T.puedeHacer(aviso, isma, 'anular'), 'lo retira quien lo mandó');
    if (!('error' in visto)) {
      const leida = T.leerTareasDe([T.ENCABEZADO_TAREAS, T.filaTarea(T.ENCABEZADO_TAREAS, visto)])[0];
      ok(leida.tipo === 'aviso' && leida.vistoPor.join() === 'isma', 'el tipo y quién lo vio, ida y vuelta por la planilla');
    }
    const vieja = T.leerTareasDe([T.ENCABEZADO_TAREAS.slice(0, 11), T.filaTarea(T.ENCABEZADO_TAREAS.slice(0, 11), base)])[0];
    ok(vieja.tipo === 'tarea' && vieja.vistoPor.length === 0, 'una planilla sin las columnas nuevas: todo son tareas');
    const nota: Omit<T.Tarea, 'fila'> = { ...base, id: 'T-N', tipo: 'nota', de: 'isma', para: 'isma', plazo: '' };
    ok(!T.leToca(nota, isma) && T.puedeHacer(nota, isma, 'hecha') && !T.puedeHacer(nota, jm, 'hecha'), 'una nota no es un pendiente y es solo de su dueño');
    ok(T.tareasVisibles([nota], { usuario: 'otro', rol: 'admin' }).length === 0 && T.tareasVisibles([nota], isma).length === 1,
       'una nota no la ve ni el administrador');
    ok(T.cuantasMeTocan([aviso, nota], isma, hoyT).total === 1, 'el contador de la portada cuenta el aviso sin ver, no la nota');
  }
  // La libreta, etapa 3 (2026-12-02): quien no tiene cuenta, por su link personal.
  {
    const ctx = { cuentas, hoy: hoyT, yo: 'juanma', equipo: ['Luis Contreras', 'Rosa Espinoza'], extras: ['Paz Ortiz'] };
    const t = T.limpiarTareaNueva({ para: 'equipo:luis contreras|isma', que: 'Traer el delantal' }, ctx);
    ok(!('error' in t) && t.para === 'Isma|equipo:Luis Contreras', 'una tarea a un trabajador sin cuenta, con su nombre de la ficha');
    ok('error' in T.limpiarTareaNueva({ para: 'equipo:Nadie', que: 'x' }, ctx), 'a alguien que no está en el equipo no');
    ok('error' in T.limpiarTareaNueva({ para: 'grupo:equipo', que: 'x' }, ctx), 'una tarea a todo el equipo no: la cerraría el primero');
    const g = T.limpiarTareaNueva({ tipo: 'aviso', para: 'grupo:equipo|grupo:extras', que: 'Cambio de hora' }, ctx);
    ok(!('error' in g) && g.para === 'grupo:equipo|grupo:extras', 'un aviso a todo el equipo y a los colaboradores');
    const luis: T.Cuenta = { usuario: 'Luis Contreras', rol: 'link', clase: 'equipo' };
    const paz: T.Cuenta = { usuario: 'Paz Ortiz', rol: 'link', clase: 'extra' };
    const tarea: Omit<T.Tarea, 'fila'> = { ...base, id: 'T-L', para: 'equipo:Luis Contreras', plazo: '' };
    ok(T.esParaMi(tarea, luis) && !T.esParaMi(tarea, paz) && !T.esParaMi(tarea, { usuario: 'Luis Contreras', rol: 'encargado' }),
       'lo de un trabajador es suyo: ni de un colaborador ni de una cuenta que se llame igual');
    ok(T.leToca(tarea, luis) && T.puedeHacer(tarea, luis, 'hecha') && T.puedeHacer(tarea, luis, 'comentar') && !T.puedeHacer(tarea, luis, 'anular'),
       'por su link la marca hecha y responde; no la anula');
    const hecha = T.aplicarAccion(tarea, 'hecha', '', luis, 'x');
    ok(!('error' in hecha) && hecha.cerradaPor === 'Luis Contreras', 'hecha desde el link, a su nombre');
    const av: Omit<T.Tarea, 'fila'> = { ...base, id: 'T-G', tipo: 'aviso', para: 'grupo:equipo', plazo: '' };
    ok(T.esParaMi(av, luis) && !T.esParaMi(av, paz) && !T.esParaMi(av, isma), 'un aviso a todo el equipo: los trabajadores, no los colaboradores ni las cuentas');
    ok(!T.laMande({ de: 'Luis Contreras' }, luis), 'quien entra por su link nunca es quien la mandó');
    ok(!T.esParaMi({ para: 'todos' }, luis), 'todos son las cuentas; al equipo se le avisa con su grupo');
  }
  // La libreta (2026-12-02): responder en el hilo y deshacer.
  {
    const m1 = T.aplicarAccion(base, 'comentar', '¿Qué número?', isma, '2026-12-02 10:00');
    ok(!('error' in m1) && m1.estado === 'Pendiente' && T.leToca(m1, isma) && T.leToca(m1, jm),
       'un mensaje en el hilo no traba la tarea, y quien la mandó la ve en lo suyo');
    ok('error' in T.aplicarAccion(base, 'comentar', '  ', isma, 'x') && !T.puedeHacer(base, vale, 'comentar'),
       'un mensaje vacío no, y quien no es parte no escribe');
    if (!('error' in m1)) {
      const m2 = T.aplicarAccion(m1, 'comentar', 'El de la ficha', jm, '2026-12-02 10:05');
      ok(!('error' in m2) && !T.leToca(m2, jm) && T.leToca(m2, isma), 'contestado: deja de tocarle a quien la mandó');
    }
    const viejaPreg = T.aplicarAccion({ ...base, estado: T.ESTADO_TAREA.pregunta as T.EstadoTarea }, 'comentar', 'ok', jm, 'x');
    ok(!('error' in viejaPreg) && viejaPreg.estado === 'Pendiente', 'una pregunta de antes, contestada en el hilo, vuelve a pendiente');
    const h = T.aplicarAccion(base, 'hecha', '', isma, 'x');
    ok(!('error' in h) && T.puedeHacer(h, isma, 'reabrir') && !T.puedeHacer(h, vale, 'reabrir'),
       'deshacer: quien la marcó hecha la reabre; otro no');
    ok(!T.puedeHacer({ ...base, estado: T.ESTADO_TAREA.anulada, cerradaPor: 'isma' }, isma, 'reabrir'), 'una anulada la reabre solo quien la mandó');
  }
  const alRol = { ...base, para: 'rol:encargado', plazo: '' as const };
  const cerrada = T.aplicarAccion(alRol, 'hecha', 'listo', vale, 'x');
  ok(!('error' in cerrada) && cerrada.cerradaPor === 'vale', 'a un rol: la cierra el primero');
  ok(T.renglonDe({ cuando: 'a', quien: 'b', tipo: 'nota', texto: 'uno\ndos' }) === 'a · b · nota · uno dos', 'un mensaje con salto de línea queda en un renglón');
  ok(T.cuantasMeTocan([base, preg as T.Tarea, alRol], isma, hoyT).total === 1, 'lo que te toca: solo lo tuyo ahora');
  const orden = T.ordenarTareas([{ ...base, id: 'b', plazo: '' }, { ...base, id: 'a' }, { ...base, id: 'c', estado: 'Hecha' }], hoyT);
  ok(orden.map((x) => x.id).join() === 'a,b,c', 'atrasadas primero, sin plazo después, cerradas al final');
  ok(T.destinoDelEnlace('dia:2026-11-28')?.href === '/dia/2026-11-28', 'el enlace a un día');
}

{
  console.log('\nLos comentarios, en la planilla del panel (2026-11-26)');
  const enc = CM.ENCABEZADO_COMENTARIOS;
  ok(enc.slice(0, 11).join() === CM.COLUMNAS_COMENTARIOS.join(), 'las once columnas del testeo van primero y en su orden');
  const base: Omit<CM.ComentarioGuardado, 'fila'> = { id: 'C-1', fecha: '2026-11-26 10:00', rol: 'Vendedor', nombre: 'Jorge',
    tipo: '💡 Idea', donde: 'Cotizaciones', texto: 'Algo', para: '', estado: 'Nuevo', prioridad: '', respuesta: '', resuelto: '',
    respondidoPor: '', vista: '', tarea: '' };
  const vuelta = CM.leerComentariosDe([enc, CM.filaDeComentario(enc, { ...base, respuesta: 'Listo' })])[0];
  ok(vuelta.id === 'C-1' && vuelta.respuesta === 'Listo' && vuelta.fila === 2, 'ida y vuelta por la planilla, por nombre de columna');
  // Una fila de Gran Testeo: once columnas, sin ID.
  const vieja = CM.leerComentariosDe([[...CM.COLUMNAS_COMENTARIOS], ['2026-11-01 09:00', 'Vendedor', 'Jorge', '🐞 Algo falla', 'X', 'Se cae', '', '', '', '', '']])[0];
  ok(vieja.id === 'fila-2' && vieja.estado === 'Nuevo', 'una fila de antes, sin ID ni estado, se lee igual: Nuevo');
  const lista = [{ ...base, fila: 2 }, { ...base, id: 'C-2', nombre: 'Tomás', respuesta: 'Sí', fila: 3 }];
  ok(CM.comentariosVisibles(lista, 'vendedor', 'jorge').length === 1 && CM.comentariosVisibles(lista, 'admin', 'x').length === 2
     && CM.comentariosVisibles(lista, 'gerencia', 'x').length === 0,
     'cada uno los suyos; solo el administrador, todos (la gerencia no, 2026-11-26)');
  ok(CM.avisosDeComentarios(lista, 'admin', 'Tomás').nuevos === 2 && CM.avisosDeComentarios(lista, 'vendedor', 'Tomás').respuestas === 1
     && CM.avisosDeComentarios(lista, 'vendedor', 'Tomás').nuevos === 0, 'los avisos: nuevos para quien los trabaja, respuestas sin ver para cada uno');
  ok(CM.comentariosPorTraer([vieja, { ...vieja, texto: 'Otro' }], [{ ...vieja, id: 'C-9' }]).length === 1,
     'traer de Gran Testeo no duplica lo que ya está');
  ok(CM.ordenarComentarios([{ ...base, estado: 'Resuelto', fila: 2 }, { ...base, fila: 3 }])[0].estado === 'Nuevo', 'los nuevos primero');
}

{
  console.log('\nGuardar sin pisar lo de otro (2026-11-30)');
  const SP = await import('./sinPisar.ts');
  // 1. La huella.
  ok(SP.huellaDe({ a: 1, b: [1, 2], c: undefined }) === SP.huellaDe({ b: [1, 2], a: 1 }),
     'la huella no depende del orden de las llaves, y una en undefined no cuenta');
  ok(SP.huellaDe([{ nombre: 'Tradiciones', precio: 44000 }]) !== SP.huellaDe([{ nombre: 'Tradiciones', precio: 49000 }]),
     'cualquier cambio cambia la huella');
  ok(SP.huellaDe([1, 2]) !== SP.huellaDe([2, 1]), 'el orden de la lista sí cuenta');
  ok(!SP.huboChoque(undefined, 'x') && !SP.huboChoque('', 'x') && !SP.huboChoque('x', 'x') && SP.huboChoque('y', 'x'),
     'sin huella no se compara (una pantalla de antes); igual, sin choque; distinta, choque');
  ok(/alguien más cambió la lista de productos/.test(SP.MENSAJE_CHOQUE('la lista de productos')), 'el aviso dice qué cambió');
  // La huella de después de guardar es la que se va a leer: ida y vuelta por la planilla, sin diferencias.
  const M = await import('./menus.ts');
  const E = await import('./equipo.ts');
  const OE = await import('./otrasEmpresas.ts');
  const PR = await import('./promociones.ts');
  const U = await import('./usuarios.ts');
  const vuelta = <T,>(leer: (f: string[][]) => T[], aFilas: (l: T[]) => string[][], l: T[]) => leer(aFilas(l));
  const menus1 = vuelta(M.leerMenusDe, M.aFilasMenus, M.POR_DEFECTO_MENUS);
  ok(SP.huellaDe(vuelta(M.leerMenusDe, M.aFilasMenus, menus1)) === SP.huellaDe(menus1), 'los productos: ida y vuelta, la misma huella');
  const puestos1 = vuelta(E.leerPuestosDe, E.aFilasPuestos, E.POR_DEFECTO_PUESTOS);
  ok(SP.huellaDe(vuelta(E.leerPuestosDe, E.aFilasPuestos, puestos1)) === SP.huellaDe(puestos1), 'los puestos: ida y vuelta, la misma huella');
  const empresas1 = vuelta(OE.leerOtrasEmpresasDe, OE.aFilasOtrasEmpresas,
    [OE.limpiarOtraEmpresa({ nombre: 'Karting Pirque', rut: '76.123.456-7', telefono: '+56 9 1234 5678', activa: 'sí' })]);
  ok(SP.huellaDe(vuelta(OE.leerOtrasEmpresasDe, OE.aFilasOtrasEmpresas, empresas1)) === SP.huellaDe(empresas1),
     'las otras empresas: ida y vuelta, la misma huella');
  const promos1 = vuelta(PR.leerPromocionesDe, PR.aFilasPromociones,
    [PR.nuevaPromocion({ id: 'P-1', nombre: 'Gran Premio', sitio: 'gran-premio', menus: ['Tradiciones'], minimo: 22, descuento: 10,
      tramos: [{ desde: 50, descuento: 15 }], mostrar: true, anticipacion: 21 })]);
  ok(SP.huellaDe(vuelta(PR.leerPromocionesDe, PR.aFilasPromociones, promos1)) === SP.huellaDe(promos1),
     'las promociones: ida y vuelta, la misma huella');
  const cuentas1 = vuelta(U.leerUsuariosDe, U.aFilasUsuarios, [
    { nombre: 'Carmen Barros', usuario: 'carmen', rol: 'vendedor', activo: true, huella: 'h', gerencia: false, avisosLeidos: [] }
  ] as unknown as Parameters<typeof U.aFilasUsuarios>[0]);
  ok(SP.huellaDe(vuelta(U.leerUsuariosDe, U.aFilasUsuarios, cuentas1)) === SP.huellaDe(cuentas1), 'las cuentas: ida y vuelta, la misma huella');
  // 2. Una sola fila: las columnas tienen que estar donde el panel las espera.
  ok(SP.encabezadoCalza(['Nombre', 'Teléfono', 'Puesto'], ['Nombre', 'Teléfono', 'Puesto']), 'el mismo encabezado calza');
  ok(SP.encabezadoCalza(['Nombre', 'Telefono'], ['Nombre', 'Teléfono', 'Puesto']),
     'sin tildes calza, y una columna que solo falta al final también');
  ok(SP.encabezadoCalza(['Nombre', 'Usuario', 'Rol', 'Rol en Asados y Corderos'], ['Nombre', 'Usuario', 'Rol']),
     'las columnas que la planilla tiene de más, después de las del panel, no estorban');
  ok(!SP.encabezadoCalza(['Nombre', 'Puesto', 'Teléfono'], ['Nombre', 'Teléfono', 'Puesto']),
     'una columna en otro lugar no calza: se guarda la lista entera, como antes');
  ok(SP.encabezadoCompleto(['Nombre', 'Teléfono'], ['Nombre', 'Teléfono', 'Puesto'])?.join() === 'Nombre,Teléfono,Puesto'
     && SP.encabezadoCompleto(['Nombre', 'Teléfono', 'Puesto'], ['Nombre', 'Teléfono', 'Puesto']) === null,
     'la columna que falta se agrega; si está completo, no se escribe');
  ok(SP.filaDelRango("'Clientes'!A130:K130") === 130 && SP.filaDelRango('Hoja 1!B7') === 7 && SP.filaDelRango(undefined) === null,
     'la fila que dice Sheets al agregar');
  // 3. El número que cede.
  const clientes = [['ID', 'Nombre'], ['C-0001', 'Ana'], ['C-0002', 'Beto'], ['C-0002', 'Carla']];
  ok(SP.numeroQueCede(clientes, 0, 4, 'C') === 'C-0003', 'la ficha de más abajo, con el mismo número que una de arriba, toma el siguiente libre');
  ok(SP.numeroQueCede(clientes, 0, 3, 'C') === null, 'la de más arriba se queda con el suyo: nunca cambian las dos');
  ok(SP.numeroQueCede([['ID'], ['C-0001'], ['C-0002']], 0, 3, 'C') === null, 'sin choque, nada');
  ok(SP.numeroQueCede([['Usuario'], ['S-0009'], ['S-0004'], ['S-0004']], 0, 4, 'S') === 'S-0010',
     'el siguiente libre es después del más alto, no del que chocó');
  const tres = [['ID'], ['C-0009'], ['C-0009'], ['C-0009']];
  ok(SP.numeroQueCede(tres, 0, 2, 'C') === null && SP.numeroQueCede(tres, 0, 3, 'C') === 'C-0010'
     && SP.numeroQueCede(tres, 0, 4, 'C') === 'C-0011',
     'tres a la vez con el mismo número: la primera se queda y las otras dos toman números distintos');
}

// **Fudo por su API** (2026-12-01, `fudoVentas.ts`): leer las ventas, juntar
// cada reserva con la venta de su mesa y armar lo que se carga.
{
  const M = await import('./menus.ts');
  const respuesta = {
    data: [
      { id: '10', type: 'Sale', attributes: { saleState: 'CLOSED', createdAt: '2026-11-14T16:10:00Z', total: 98000, people: 2 },
        relationships: { table: { data: { id: 't12', type: 'Table' } }, payments: { data: [{ id: 'p1', type: 'Payment' }, { id: 'p2', type: 'Payment' }, { id: 'p3', type: 'Payment' }] },
          tips: { data: [{ id: 'g1', type: 'Tip' }] }, items: { data: [] } } },
      { id: '11', type: 'Sale', attributes: { saleState: 'IN-COURSE', createdAt: '2026-11-14T18:30:00Z', total: 196000, people: 4 },
        relationships: { table: { data: { id: 't12', type: 'Table' } }, payments: { data: [] },
          items: { data: [{ id: 'i1', type: 'Item' }] } } },
      { id: '12', type: 'Sale', attributes: { saleState: 'IN-COURSE', createdAt: '2026-11-14T18:40:00Z', total: 0 },
        relationships: { table: { data: { id: 't3', type: 'Table' } } } },
      { id: '13', type: 'Sale', attributes: { saleState: 'CANCELED', createdAt: '2026-11-14T19:00:00Z', total: 5000 },
        relationships: { table: { data: { id: 't7', type: 'Table' } } } }
    ],
    included: [
      { id: 't12', type: 'Table', attributes: { number: 12 }, relationships: { room: { data: { id: 'r1', type: 'Room' } } } },
      { id: 't3', type: 'Table', attributes: { number: 3 }, relationships: { room: { data: { id: 'r2', type: 'Room' } } } },
      { id: 't7', type: 'Table', attributes: { number: 7 } },
      { id: 'r1', type: 'Room', attributes: { name: 'Salón' } },
      { id: 'r2', type: 'Room', attributes: { name: 'Terraza' } },
      { id: 'p1', type: 'Payment', attributes: { amount: 50000 }, relationships: { paymentMethod: { data: { id: 'm1', type: 'PaymentMethod' } } } },
      { id: 'p2', type: 'Payment', attributes: { amount: 48000 }, relationships: { paymentMethod: { data: { id: 'm1', type: 'PaymentMethod' } } } },
      { id: 'p3', type: 'Payment', attributes: { amount: 99000, canceled: true }, relationships: { paymentMethod: { data: { id: 'm2', type: 'PaymentMethod' } } } },
      { id: 'm1', type: 'PaymentMethod', attributes: { name: 'Tarjeta débito' } },
      { id: 'm2', type: 'PaymentMethod', attributes: { name: 'Efectivo' } },
      { id: 'g1', type: 'Tip', attributes: { amount: 9800 } },
      { id: 'i1', type: 'Item', attributes: { quantity: 4, price: 49000, comment: 'Panel · MANUAL-9' }, relationships: { product: { data: { id: 'x1', type: 'Product' } } } },
      { id: 'x1', type: 'Product', attributes: { name: 'Menú Tradiciones' } }
    ]
  };
  const ventas = FV.leerVentas(respuesta as never);
  ok(ventas.length === 4 && ventas[0].mesa === 12 && ventas[0].salon === 'Salón' && ventas[2].salon === 'Terraza',
     'Fudo: las ventas con su mesa y su salón, de lo que viene en included');
  const cerrada = FV.resumenVenta(ventas[0]);
  ok(cerrada.pagado === 98000 && cerrada.pagos.length === 1 && cerrada.pagos[0].monto === 98000 && cerrada.propina === 9800
     && cerrada.falta === 0 && !cerrada.abierta,
     'Fudo: lo pagado sin el pago anulado, dos pagos del mismo medio en una línea, y la propina');
  ok(FV.mesaDeTexto('12')?.numero === 12 && FV.mesaDeTexto('Terraza 3')?.salon === 'terraza'
     && FV.mesaDeTexto('Mesa 7')?.salon === '' && FV.mesaDeTexto('barra') === null && FV.mesaDeTexto('') === null,
     'Fudo: el número y el salón de lo que escribió la anfitriona');
  const doce = FV.ventaDeLaReserva('12', ventas);
  ok('venta' in doce && doce.venta.id === '11', 'Fudo: con dos ventas en la mesa, la que sigue abierta');
  ok(FV.resumenVenta(ventas[1], 'MANUAL-9').cargados === 1 && FV.resumenVenta(ventas[1], 'MANUAL-8').cargados === 0,
     'Fudo: los ítems con la marca de la reserva dicen que ya se cargó');
  const terraza = FV.ventaDeLaReserva('Terraza 3', ventas);
  ok('venta' in terraza && terraza.venta.id === '12', 'Fudo: con el salón escrito, calza');
  const otroSalon = FV.ventaDeLaReserva('Salón 3', ventas);
  ok('falta' in otroSalon && otroSalon.falta === 'venta', 'Fudo: con otro salón, no es esa mesa');
  const anulada = FV.ventaDeLaReserva('7', ventas);
  ok('falta' in anulada && anulada.falta === 'venta', 'Fudo: una venta anulada no cuenta');
  const sinMesa = FV.ventaDeLaReserva('', ventas);
  ok('falta' in sinMesa && sinMesa.falta === 'mesa', 'Fudo: sin mesa escrita no se adivina');
  const dosSalones = FV.ventaDeLaReserva('3', [...ventas, { ...ventas[2], id: '14', salon: 'Salón' }]);
  ok('falta' in dosSalones && dosSalones.falta === 'ambigua', 'Fudo: la mesa 3 en dos salones, sin salón escrito: se pregunta');

  const carta = [
    M.nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000, enFudo: 'Menú Tradiciones 49' }),
    M.nuevoProducto({ nombre: 'Niños', precioEnLinea: 19000, precioEnLocal: 24000 }),
    M.nuevoProducto({ nombre: 'Show ecuestre', tipo: M.TIPO_PRODUCTO.show, cobro: M.COBRO.fijo }),
    M.nuevoProducto({ nombre: 'Arriendo', tipo: M.TIPO_PRODUCTO.arriendo, cobro: M.COBRO.fijo })
  ];
  const base = { id: 'MANUAL-5', menu: '3 × Tradiciones + 1 × Niños', tipoPago: '', estadoPago: 'pending', monto: 171000 };
  const porPagar = FV.itemsParaFudo({ ...base, precios: 'Tradiciones=44000', agregados: '1 × Niños + 2 × A la carta', showAparte: '2|15000' } as never, carta);
  ok(porPagar.items.map((i) => `${i.cantidad}×${i.nombre}@${i.precio}`).join() === '3×Tradiciones@44000,1×Niños@24000,1×Niños@24000,2×Show ecuestre@15000'
     && porPagar.items[0].enFudo === 'Menú Tradiciones 49' && porPagar.items.every((i) => i.comentario.startsWith('Panel · MANUAL-5')),
     'Fudo: por pagar, el precio anotado o el del local, lo agregado sin a la carta, el show, y la marca de la reserva');
  const pagadaF = FV.itemsParaFudo({ ...base, estadoPago: 'paid' } as never, carta);
  ok(pagadaF.items.every((i) => i.precio === 0) && pagadaF.items[0].comentario.endsWith('pagado'),
     'Fudo: una reserva pagada se carga a $0 y dice pagado');
  const abonada = FV.itemsParaFudo({ ...base, estadoPago: 'partially_paid', abonado: 50000 } as never, carta);
  ok(abonada.items[0].precio === 49000 && abonada.avisos.some((a) => a.includes('Abonó $50.000')),
     'Fudo: abonada, el precio entero y el aviso de lo abonado');
  ok(!!FV.itemsParaFudo({ ...base, id: '123', tipoPago: 'Pago directo', estadoPago: 'pending' } as never, carta).rojo,
     'Fudo: pago directo sin pagar no se carga');
  const cot = FV.itemsParaFudo({ ...base, id: 'MANUAL-7' } as never, carta, {
    p: { id: 'P-1', descuento: 5, sinIva: false } as never,
    lineas: [
      { presupuesto: 'P-1', concepto: 'Tradiciones', cantidad: 40, precio: 40000, descuento: 10, ivaIncluido: false },
      { presupuesto: 'P-1', concepto: 'Arriendo', cantidad: 40, precio: 1000000, ivaIncluido: true },
      { presupuesto: 'P-1', concepto: 'Karting', cantidad: 10, precio: 20000, loCobra: 'Karting SpA' },
      { presupuesto: 'P-2', concepto: 'Otra', cantidad: 1, precio: 1 }
    ] as never
  });
  ok(cot.items.map((i) => `${i.cantidad}×${i.nombre}@${i.precio}`).join() === '40×Tradiciones@42840,1×Arriendo@1000000'
     && cot.avisos.some((a) => a.includes('5%')),
     'Fudo: de una cotización, el precio con IVA y su descuento, el arriendo una vez, sin lo que cobra otra empresa, y el descuento total se avisa');
  const fudo = [{ id: '1', nombre: 'Menú Tradiciones 49', activo: true }, { id: '2', nombre: 'Menu Niños', activo: false },
    { id: '3', nombre: 'Niños', activo: true }, { id: '44', nombre: 'Show', activo: true }];
  const unidos = FV.productosDeLosItems([
    { nombre: 'Tradiciones', enFudo: 'Menú Tradiciones 49', cantidad: 1, precio: 1, comentario: '' },
    { nombre: 'Niños', enFudo: 'Niños', cantidad: 1, precio: 1, comentario: '' },
    { nombre: 'Show ecuestre', enFudo: '44', cantidad: 1, precio: 1, comentario: '' },
    { nombre: 'Arriendo', enFudo: 'Arriendo', cantidad: 1, precio: 1, comentario: '' }
  ], fudo);
  ok(unidos.conProducto.map((i) => i.producto).join() === '1,3,44' && unidos.faltan.join() === 'Arriendo',
     'Fudo: el producto por nombre (sin Menú, el activo primero) o por número, y lo que falta');
  ok(FV.fechaChile('2026-11-15T02:30:00Z') === '2026-11-14' && FV.fechaChile('2026-11-14T13:00:00Z') === '2026-11-14',
     'Fudo: una venta de la noche, en hora de Chile, es del día anterior en UTC');
  ok(JSON.stringify(FV.cuerpoItem({ ...unidos.conProducto[0], comentario: 'Panel · X' }, '11', 'u')).includes('"sale":{"data":{"id":"11","type":"Sale"}}'),
     'Fudo: el cuerpo del ítem va a la venta');
  ok(M.leerMenusDe(M.aFilasMenus([carta[0]]))[0].enFudo === 'Menú Tradiciones 49', 'Productos: En Fudo, ida y vuelta');
}

console.log('\nA quién falta pagarle (2026-12-01)');
{
  const PP = await import('./porPagar.ts');
  // Hoy es martes 1 de diciembre: el corte es el domingo 29 de noviembre.
  const hoyP = '2026-12-01';
  const tu = (fecha: string, trabajador: string, jornada: number, propina = 0) => ({
    fecha, trabajador, puesto: 'Garzón', asistencia: 'Sí', modalidad: 'Por turno', pagoJornada: jornada, horasExtra: 0,
    valorHora: 0, ajustes: [], propina, fila: 2 }) as Turno;
  const pg = (quien: string, desde: string, hasta: string, monto: number) => ({
    id: quien + desde, fecha: hasta, quien, desde, hasta, monto, nota: '', registradoPor: 'Vero', concepto: '' as const, fila: 2 });
  const ex = (fecha: string, colaborador: string, monto: number) => ({
    fecha, colaborador, actividad: 'Show', estado: 'Sí', monto, ajustes: [], fila: 2 }) as unknown as import('./extras.ts').Extra;
  ok(PP.corteDePago(hoyP) === '2026-11-29' && PP.corteDePago('2026-11-30') === '2026-11-29' && PP.corteDePago('2026-11-29') === '2026-11-22',
     'se cuenta hasta el domingo de la semana pasada: el lunes ya avisa lo de la semana recién terminada');
  const r = PP.porPagarDe({
    turnos: [tu('2026-11-28', 'Ana', 40000, 10000), tu('2026-11-28', 'Luis', 40000), tu('2026-11-21', 'Rosa', 35000),
             tu('2026-12-01', 'Ana', 40000)],
    extras: [ex('2026-11-28', 'Carlos', 250000), ex('2026-11-28', 'Paz', 60000)],
    pagos: [pg('Luis', '2026-11-23', '2026-11-29', 40000), pg('Paz', '2026-11-23', '2026-11-29', 60000)],
  }, hoyP);
  ok(r.equipo.personas === 2 && r.equipo.monto === 85000 && r.equipo.quienes[0].nombre === 'Ana' && r.equipo.quienes[0].falta === 50000,
     'falta pagarle a quien trabajó hasta el domingo y no tiene su pago; el turno de esta semana todavía no cuenta');
  ok(r.equipo.atrasado && !r.extras.atrasado,
     'atrasado: lo que viene de antes de la semana pasada (Rosa, del 21)');
  ok(r.extras.personas === 1 && r.extras.quienes[0].nombre === 'Carlos' && r.extras.monto === 250000,
     'a quien ya se le pagó la semana no se le avisa');
  const cruza = PP.porPagarDe({ turnos: [tu('2026-11-28', 'Ana', 40000)], extras: [],
    pagos: [pg('Ana', '2026-11-01', '2026-11-30', 40000)] }, hoyP);
  ok(cruza.equipo.personas === 1,
     'un pago cuyo periodo termina después del corte todavía no cuenta: es la regla del Informe, y el número es el mismo');
  ok(r.vendedores.personas === 0 && r.desde === '2026-11-21' && r.hasta === '2026-11-29',
     'sin vendedores, nada; el periodo va de lo más antiguo al corte');
  const contrato = PP.porPagarDe({ turnos: [tu('2026-10-24', 'Ana', 40000)], extras: [], pagos: [],
    contratos: [{ nombre: 'Hernán', modalidad: 'Contratado', sueldoContrato: 650000, activo: true }] }, hoyP);
  ok(contrato.equipo.quienes.find((q) => q.nombre === 'Hernán')?.falta === 650000,
     'el sueldo de un contratado entra una vez por cada fin de mes desde lo más antiguo que hay (octubre), no desde siempre');
  const pagado = PP.porPagarDe({ turnos: [tu('2026-11-28', 'Ana', 40000)], extras: [],
    pagos: [pg('Ana', '2026-11-23', '2026-11-29', 25000)] }, hoyP);
  ok(pagado.equipo.personas === 1 && pagado.equipo.monto === 15000 && !pagado.equipo.atrasado,
     'un pago parcial deja lo que falta');
}

/* ---------- los pendientes de cada pantalla, para Mi panel (2026-12-01) ---------- */
{
  const PD = await import('./pendientesDePantalla.ts');
  const base = { hoy: '2026-12-01', reservas: [], deCotizacion: {}, cuentas: [], acuerdos: [], exclusivos: [], condiciones: [], caja: [],
    fechasHoja: [], capacidadMaxima: 200,
    dias: [{ fecha: '2026-12-05', capacidad: 120, tomadas: 132, sobrecupo: 12 }] as unknown as import('./tipos.ts').Ocupacion[] };
  ok(PD.pendientesDeReservas({ ...base, rol: ROL.operaciones }).length === 1
     && PD.pendientesDeReservas({ ...base, rol: ROL.vendedor }).length === 0
     && PD.pendientesDeReservas({ ...base, rol: ROL.encargado }).length === 0,
     'un día sobre su cupo es un pendiente de Reservas solo para quien sube cupos');
  const vacio = PD.pendientesDeCotizaciones({ hoy: '2026-12-01', usuario: 'jorge', rol: ROL.vendedor, presupuestos: [], lineas: [] });
  ok(PD.cuentaDeCotizaciones(vacio).n === 0 && !PD.cuentaDeCotizaciones(vacio).rojo, 'sin cotizaciones no hay pendientes');
  const con = PD.cuentaDeCotizaciones({ ...vacio, sinConfirmar: 2,
    avisos: { ...vacio.avisos, saldo: [{ id: 'a', monto: 1, dias: -1 }] as typeof vacio.avisos.saldo } });
  ok(con.n === 3 && con.rojo, 'el número suma cada tipo, y un saldo vencido lo pone en rojo');
  ok(!PD.cuentaDeCotizaciones({ ...vacio, sinConfirmar: 1 }).rojo, 'sin nada atrasado, va en ámbar');
}

/* ---------- Fudo: el filtro por día, en el formato que acepta (2026-12-01) ---------- */
{
  const FV = await import('./fudoVentas.ts');
  const r = FV.rangoDelDia('2026-11-29');
  const patron = /^and\(gte\.\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(Z)?)?,lte.\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(Z)?)?\)$/;
  ok(patron.test(`and(gte.${r.desde},lte.${r.hasta})`) && r.desde === '2026-11-29T00:00:00Z' && r.hasta === '2026-11-30T04:00:00Z',
     'el rango del día va sin milésimas, que es lo que el filtro de Fudo acepta');
}

/* ---------- la propina del día, de Fudo y aparte (2026-12-01) ---------- */
{
  const P = await import('./propinas.ts');
  const filas = [P.ENCABEZADO_PROPINAS, ['2026-11-28', '47750', '20000', 'Transferencia del evento', 'Vero', '2026-12-05 10:00']];
  const g = P.leerPropinasDe(filas);
  ok(g.length === 1 && g[0].fudo === 47750 && g[0].aparte === 20000 && g[0].nota === 'Transferencia del evento', 'se lee la fila del día');
  const p = P.partesDelDia(g, '2026-11-28', 67750);
  ok(p.fudo === 47750 && p.aparte === 20000 && p.hayFila, 'con fila, las dos partes suman el total repartido');
  ok(P.partesDelDia(g, '2026-11-28', 60000).aparte === 12250 && P.partesDelDia(g, '2026-11-28', 30000).fudo === 30000,
     'si el total ya no calza, la diferencia va a lo aparte y lo de Fudo no pasa del total');
  ok(P.partesDelDia(g, '2026-11-28', 0).fudo === 47750 && P.partesDelDia(g, '2026-11-28', 0).aparte === 20000,
     'sin nadie marcado todavía, vale lo anotado: se reparte al marcar quién vino');
  const viejo = P.partesDelDia(g, '2026-11-21', 50000);
  ok(viejo.fudo === 0 && viejo.aparte === 50000 && !viejo.hayFila, 'un día sin fila: todo el total es aparte');
  const f = P.propinaDeFudo([{ estado: 'CLOSED', propina: 47750 }, { estado: 'CANCELED', propina: 9000 }, { estado: 'IN-COURSE', propina: 0 },
    { estado: 'CLOSED', propina: 5000 }]);
  ok(f.monto === 52750 && f.mesas === 2, 'la propina de Fudo suma las ventas del día, sin las anuladas');
  ok(P.queHacerConFudo({ cerrado: false, fudo: 0, aparte: 0, hayFila: false, fudoAhora: 52750 }) === 'llenar'
     && P.queHacerConFudo({ cerrado: false, fudo: 47750, aparte: 20000, hayFila: true, fudoAhora: 52750 }) === 'llenar',
     'en un día abierto, lo de Fudo se llena solo');
  ok(P.queHacerConFudo({ cerrado: true, fudo: 47750, aparte: 0, hayFila: true, fudoAhora: 52750 }) === 'avisar', 'en un día cerrado, avisa');
  ok(P.queHacerConFudo({ cerrado: false, fudo: 0, aparte: 50000, hayFila: false, fudoAhora: 52750 }) === 'avisar',
     'un total escrito a mano antes de Fudo no se pisa solo');
  ok(P.queHacerConFudo({ cerrado: true, fudo: 52750, aparte: 0, hayFila: true, fudoAhora: 52750 }) === 'nada', 'si calza, nada');
  const t1 = P.tomarDeFudo({ fudo: 47750, aparte: 20000, hayFila: true }, 52750);
  ok(t1.fudo === 52750 && t1.aparte === 20000, 'al tomar lo de Fudo, lo aparte no se toca');
  const t2 = P.tomarDeFudo({ fudo: 0, aparte: 60000, hayFila: false }, 52750);
  ok(t2.fudo === 52750 && t2.aparte === 7250, 'sobre un total escrito a mano, lo que sobra de Fudo queda aparte y el total no baja');
  ok(P.tomarDeFudo({ fudo: 0, aparte: 40000, hayFila: false }, 52750).aparte === 0, 'y si Fudo dice más, manda Fudo');
}

/* ---------- el día en Fudo, contra las reservas (2026-12-01) ---------- */
{
  const FC = await import('./fudoCierre.ts');
  type V = import('./fudoVentas.ts').VentaFudo;
  const v = (x: Partial<V>): V => ({ id: '1', estado: 'CLOSED', creada: '2026-11-28T17:00:00Z', mesa: 0, salon: 'Salón',
    personas: 2, total: 0, pagos: [], propina: 0, descuentos: [], garzon: '', items: [], ...x });
  const menusF = [{ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 }] as unknown as Parameters<typeof FC.cierreFudo>[2];
  const res = (x: Record<string, unknown>) => ({ ...r({ fecha: '2026-11-28', asistencia: 'Sí', estadoPago: 'pending',
    tipoPago: '', menu: '2 × Tradiciones', personas: 2 }), ...x }) as unknown as Parameters<typeof FC.cierreFudo>[0][number];
  const ventasF = [
    v({ id: 'a', mesa: 12, total: 120000, pagos: [{ medio: 'Tarjeta', monto: 100000 }, { medio: 'Efectivo', monto: 20000 }], propina: 12000 }),
    v({ id: 'b', mesa: 5, total: 60000, pagos: [{ medio: 'Tarjeta', monto: 60000 }] }),
    v({ id: 'c', mesa: 7, total: 30000, estado: 'IN-COURSE' }),
    v({ id: 'd', mesa: 9, total: 99999, estado: 'CANCELED', propina: 5000 }),
    v({ id: 'e', mesa: 20, total: 45000, pagos: [{ medio: 'Efectivo', monto: 45000 }], propina: 3000 })
  ];
  const c = FC.cierreFudo([
    res({ id: 'MANUAL-1', nombre: 'Ana', numeroMesa: '12' }),
    res({ id: 'MANUAL-2', nombre: 'Luis', numeroMesa: '5' }),
    res({ id: 'MANUAL-3', nombre: 'Rosa', numeroMesa: '' }),
    res({ id: 'MANUAL-4', nombre: 'Paz', numeroMesa: '33' }),
    res({ id: 'MANUAL-5', nombre: 'No llegó', numeroMesa: '', asistencia: '' })
  ], ventasF, menusF, { presupuestos: [], lineas: [] });
  ok(c.ventas === 4 && c.total === 255000 && c.propina === 15000, 'los números del día salen de las ventas, sin las anuladas');
  ok(c.pagos[0].medio === 'Tarjeta' && c.pagos[0].monto === 160000 && c.pagos[1].monto === 65000, 'lo cobrado se suma por medio de pago');
  ok(c.abiertas.length === 1 && c.abiertas[0].mesa.includes('7'), 'una mesa que sigue abierta en Fudo');
  ok(c.sinVenta.length === 2 && c.sinVenta[0].motivo === 'mesa' && c.sinVenta[1].motivo === 'venta',
     'las que llegaron sin mesa escrita o con una mesa que no está en Fudo; la que no llegó no cuenta');
  ok(c.cobroMenos.length === 1 && c.cobroMenos[0].nombres === 'Luis' && c.cobroMenos[0].esperado === 98000 && c.cobroMenos[0].enFudo === 60000,
     'se marca solo la mesa donde Fudo cobró menos que lo esperado; la que cobró más, no');
  ok(c.sinReserva.mesas === 2 && c.sinReserva.total === 75000, 'lo vendido sin reserva: las ventas que no calzan con ninguna');
  ok(c.frenan === 3 && FC.porQueNoCierra(c).includes('1 mesa sigue abierta') && FC.porQueNoCierra(c).includes('2 reservas que llegaron no tienen'),
     'frenan el cierre las mesas abiertas y las reservas sin venta');
  ok(FC.porQueNoCierra({ abiertas: [], sinVenta: [] }) === '', 'sin nada pendiente, se puede cerrar');
  ok(FC.porQueNoCierra(c).includes('Paz: no hay una venta en Fudo para la mesa 33'), 'el mensaje dice la mesa y el porqué de cada una');
  // **Con el valor final puesto, no frena** (2026-12-07).
  const conValor = FC.cierreFudo([
    res({ id: 'MANUAL-8', nombre: 'Fran', numeroMesa: '33', valorFinal: 150000 }),
    res({ id: 'MANUAL-9', nombre: 'Sin mesa', numeroMesa: '', valorFinal: 0 }),
    res({ id: 'MANUAL-10', nombre: 'Falta', numeroMesa: '34' })
  ], ventasF.slice(0, 2), menusF, { presupuestos: [], lineas: [] });
  ok(conValor.sinVentaConValor.length === 2 && conValor.sinVentaConValor[0].valorFinal === 150000
     && conValor.sinVenta.length === 1 && conValor.sinVenta[0].nombre === 'Falta' && conValor.frenan === 1,
     'una que llegó sin venta en Fudo pero con su valor final se avisa y no frena; sin valor final, frena');
  const dos = FC.cierreFudo([res({ id: 'MANUAL-1', nombre: 'Ana', numeroMesa: '12' }), res({ id: 'MANUAL-6', nombre: 'Eva', numeroMesa: 'mesa 12' })],
    ventasF.slice(0, 1), menusF, { presupuestos: [], lineas: [] });
  ok(dos.cobroMenos.length === 1 && dos.cobroMenos[0].esperado === 196000 && dos.cobroMenos[0].nombres === 'Ana, Eva',
     'dos reservas en la misma mesa: lo esperado se suma');
  const pagada = FC.cierreFudo([res({ id: '1907', nombre: 'Pía', numeroMesa: '5', estadoPago: 'paid', tipoPago: 'Pago directo' })],
    [v({ id: 'b', mesa: 5, total: 0 })], menusF, { presupuestos: [], lineas: [] });
  ok(pagada.cobroMenos.length === 0 && pagada.frenan === 0, 'una ya pagada en Shopify no espera cobro en Fudo');

  // **Una reserva en varias mesas** (2026-12-01, lo pidió el cliente: un evento
  // grande repartido). Su venta es la suma de las de sus mesas.
  const FV = await import('./fudoVentas.ts');
  ok(FV.mesasEscritas('11, 12').join('|') === '11|12' && FV.mesasEscritas('11 y 12; Terraza 3').length === 3
     && FV.mesasEscritas('12, 12 , ').length === 1 && FV.mesasEscritas('').length === 0,
     'las mesas escritas, separadas por coma, punto y coma o «y», sin repetir');
  ok(FV.juntarMesas(['11', ' 12 ', '11']) === '11, 12', 'y se guardan juntas, separadas por coma');
  const varias = FV.ventasDeLaReserva('12, 5, 33', ventasF);
  ok(varias.ventas.length === 2 && varias.faltan.length === 1 && varias.faltan[0].mesa === '33' && varias.faltan[0].motivo === 'venta',
     'cada mesa trae su venta, y la que no tiene se dice con su número');
  const suma = FV.resumenVentas(varias.ventas);
  ok(suma.total === 180000 && suma.propina === 12000 && suma.pagos.find((x) => x.medio === 'Tarjeta')?.monto === 160000
     && suma.mesa.includes('12') && suma.mesa.includes('5') && !suma.abierta,
     'la venta de la reserva es la suma: total, propina y lo pagado por medio');
  ok(FV.ventasDeLaReserva('', ventasF).faltan[0].motivo === 'mesa', 'sin mesa, falta elegirla');
  const evento = FC.cierreFudo([res({ id: 'MANUAL-7', nombre: 'Evento', numeroMesa: '12, 5', menu: '4 × Tradiciones', personas: 4 })],
    ventasF.slice(0, 2), menusF, { presupuestos: [], lineas: [] });
  ok(evento.cobroMenos.length === 1 && evento.cobroMenos[0].esperado === 196000 && evento.cobroMenos[0].enFudo === 180000
     && evento.sinReserva.mesas === 0 && evento.frenan === 0,
     'un evento en dos mesas: lo esperado se compara con la suma de las dos ventas');
  const falta = FC.cierreFudo([res({ id: 'MANUAL-7', nombre: 'Evento', numeroMesa: '12, 33' })], ventasF.slice(0, 1), menusF, { presupuestos: [], lineas: [] });
  ok(falta.sinVenta.length === 1 && falta.frenan === 1, 'y una de sus mesas sin venta no deja cerrar');
  // **Una mesa con varias ventas el mismo día** (2026-12-20, lo pidió el
  // cliente: una reserva grande se fue sumando a la mesa 1 por etapas).
  const mesa1 = [1, 2, 3, 4].map((n) => v({ id: 'm' + n, mesa: 1, total: n * 10000, creada: `2026-11-28T1${n}:00:00Z`,
    pagos: [{ medio: 'Tarjeta', monto: n * 10000 }] }));
  const sinElegir = FV.ventasDeLaReserva('1', mesa1);
  ok(sinElegir.ventas.length === 1 && sinElegir.ventas[0].id === 'm4' && sinElegir.varias.length === 1
     && sinElegir.varias[0].ventas.length === 4 && !sinElegir.varias[0].elegidas,
     'varias ventas de la mesa: sin elegir, cuenta la última y avisa que hay varias');
  const elegidas = FV.ventasDeLaReserva('1', mesa1, { elegidas: 'm1, m2, m3' });
  ok(elegidas.ventas.map((x) => x.id).join() === 'm1,m2,m3' && elegidas.varias[0].elegidas
     && FV.resumenVentas(elegidas.ventas).total === 60000,
     'con ventas elegidas, van esas, sumadas');
  const otra = FV.ventasDeLaReserva('1', mesa1, { tomadas: new Map([['m4', 'Familia Pérez']]) });
  ok(otra.ventas[0].id === 'm3', 'sin elegir, no toma la que ya eligió otra reserva');
  ok(FV.ventasDeLaReserva('1', mesa1, { elegidas: 'x9' }).ventas[0].id === 'm4', 'una elegida que no es de la mesa no cuenta');
  const paraCargar = FV.ventaDeLaReserva('1', [...mesa1, v({ id: 'm5', mesa: 1, estado: 'IN-COURSE', creada: '2026-11-28T10:00:00Z' })],
     { elegidas: 'm2' });
  ok('venta' in paraCargar && paraCargar.venta.id === 'm2', 'para cargar, la elegida (sin abierta entre las elegidas, la última de ellas)');
  ok(FV.idsElegidos(' m1, m2 m1 ,') .join() === 'm1,m2', 'los ids elegidos, sin repetir');
  ok(FV.ventasTomadas([{ id: 'A', nombre: 'Ana', ventasFudo: 'm1' }, { id: 'B', nombre: 'Beto', ventasFudo: 'm2' }], 'A').get('m2') === 'Beto'
     && !FV.ventasTomadas([{ id: 'A', nombre: 'Ana', ventasFudo: 'm1' }], 'A').size, 'las de otra reserva, sin las propias');
  const grande = FC.cierreFudo([res({ id: 'MANUAL-9', nombre: 'Familias', numeroMesa: '1', ventasFudo: 'm1, m2, m3' })],
    mesa1, menusF, { presupuestos: [], lineas: [] });
  ok(grande.sinAsignar.length === 1 && grande.sinAsignar[0].id === 'm4' && grande.sinAsignar[0].nombres === 'Familias'
     && grande.frenan === 0,
     'en el cierre, la venta de la mesa que ninguna reserva tomó se avisa, sin frenar');
  const todas = FC.cierreFudo([res({ id: 'MANUAL-9', nombre: 'Familias', numeroMesa: '1', ventasFudo: 'm1,m2,m3,m4' })],
    mesa1, menusF, { presupuestos: [], lineas: [] });
  ok(todas.sinAsignar.length === 0 && todas.sinReserva.mesas === 0, 'con todas elegidas, no queda ninguna suelta');
  ok(FV.horaDeVenta('2026-11-28T17:05:00Z') === '14:05' && FV.horaDeVenta('') === '', 'la hora de una venta, en Chile');
  // Los descuentos dados en Fudo (2026-12-08): se leen, se dicen y se avisan.
  const conDesc = FV.leerVentas({
    data: [{ id: '20', type: 'Sale', attributes: { saleState: 'CLOSED', createdAt: '2026-11-28T17:00:00Z', total: 90000 },
      relationships: { discounts: { data: [{ id: 'd1', type: 'Discount' }, { id: 'd2', type: 'Discount' }, { id: 'd3', type: 'Discount' }] },
        waiter: { data: { id: 'u1', type: 'User' } } } }],
    included: [
      { id: 'd1', type: 'Discount', attributes: { percentage: 10, amount: 10000 } },
      { id: 'd2', type: 'Discount', attributes: { percentage: 50, canceled: true } },
      { id: 'd3', type: 'Discount', attributes: { amount: 5000 } },
      { id: 'u1', type: 'User', attributes: { name: 'Paula' } }
    ]
  } as never);
  ok(conDesc[0].descuentos.length === 2 && conDesc[0].garzon === 'Paula'
     && FV.textoDescuentos(conDesc[0].descuentos) === '10% ($10.000) + $5.000' && FV.textoDescuentos([{ porcentaje: 15, monto: 0 }]) === '15%'
     && FV.textoDescuentos([]) === '',
     'Fudo: los descuentos de la venta sin el anulado, en palabras, y quién atiende');
  ok(FV.leerVentas({ data: [{ id: '21', type: 'Sale', attributes: {} }] } as never)[0].descuentos.length === 0,
     'Fudo: una venta sin descuentos ni garzón se lee igual');
  /* Etapa 2: el nombre de la reserva en la mesa de Fudo (2026-12-08). */
  {
    const FN = await import('./fudoNombres.ts');
    const leida = FV.leerVentas({
      data: [{ id: '30', type: 'Sale', attributes: { saleState: 'IN-COURSE', comment: 'sin gluten', customerName: null },
        relationships: { customer: { data: { id: 'c9', type: 'Customer' } } } }],
      included: [{ id: 'c9', type: 'Customer', attributes: { name: 'Ana Soto' } }]
    } as never)[0];
    ok(leida.cliente?.nombre === 'Ana Soto' && leida.comentario === 'sin gluten' && leida.nombreCliente === ''
       && FV.resumenVenta(leida).aNombreDe === 'Ana Soto',
       'Fudo: de una venta se lee su cliente, su nota y a nombre de quién está');
    const rs = [
      res({ id: 'MANUAL-1', nombre: 'Ana', numeroMesa: '7', personas: 6, llegaron: 5, empresaReserva: 'El Peumo', telefono: '+56 9 5550 0111' }),
      res({ id: 'MANUAL-2', nombre: 'Luis', numeroMesa: '8', asistencia: '' }),
      res({ id: 'MANUAL-3', nombre: 'Eva', numeroMesa: '9' }),
      res({ id: 'MANUAL-4', nombre: 'Tito', numeroMesa: '7' }),
      res({ id: 'MANUAL-5', nombre: 'Rosa', numeroMesa: '10, 11' }),
      res({ id: 'MANUAL-6', nombre: 'Cerrada', numeroMesa: '12' })
    ] as never as Parameters<typeof FN.paraNombrar>[0];
    const vs = [
      v({ id: 'a', mesa: 7, estado: 'IN-COURSE', personas: 2 }), v({ id: 'b', mesa: 8, estado: 'IN-COURSE' }),
      v({ id: 'c', mesa: 9, estado: 'IN-COURSE', nombreCliente: 'Otro' }),
      v({ id: 'd', mesa: 10, estado: 'IN-COURSE', comentario: 'cumpleaños' }), v({ id: 'e', mesa: 11, estado: 'IN-COURSE', cliente: { id: '4', nombre: '' } }),
      v({ id: 'f', mesa: 12, estado: 'CLOSED' })
    ];
    const plan = FN.paraNombrar(rs, vs, (x) => (x.id === 'MANUAL-1' ? 10 : 0));
    ok(plan.length === 2 && plan[0].reserva.nombre === 'Ana' && plan[0].venta.id === 'a' && plan[0].personas === 5
       && plan[0].nota === 'Reserva: Ana · 5 pers. · El Peumo · descuento 10%',
       'Fudo: se nombra la mesa abierta de quien llegó, con sus personas y su nota; la misma mesa no se nombra dos veces');
    ok(plan[1].reserva.nombre === 'Rosa' && plan[1].venta.id === 'd' && plan[1].personas === null && plan[1].nota === '',
       'Fudo: con varias mesas no se tocan las personas, y la nota que escribió el garzón se queda');
    ok(!plan.some((x) => ['b', 'c', 'e', 'f'].includes(x.venta.id)),
       'Fudo: no se nombra la de quien no llegó, la que ya tiene nombre o cliente, ni una cerrada');
    const fichas = [{ id: '1', nombre: 'Ana', telefono: '', email: '' }, { id: '2', nombre: 'Ana Otra', telefono: '9 5550 0111', email: '' },
      { id: '3', nombre: 'Eva', telefono: '+56911112222', email: '' }];
    ok(FN.fichaDeFudo({ nombre: 'Ana', telefono: '+56 9 5550 0111', email: '' }, fichas)?.id === '2'
       && FN.fichaDeFudo({ nombre: 'Ana', telefono: '+56 9 7777 0000', email: '' }, fichas)?.id === '1'
       && FN.fichaDeFudo({ nombre: 'Eva', telefono: '+56 9 3333 0000', email: '' }, fichas) === null
       && FN.fichaDeFudo({ nombre: 'eva', telefono: '', email: '' }, fichas)?.id === '3',
       'Fudo: la ficha se reconoce por el teléfono; por el nombre solo si a una de las dos le falta el contacto');
    const cc = FN.cuerpoCliente({ nombre: ' Ana ', telefono: '123', email: 'ana@x.cl' }).data.attributes as Record<string, unknown>;
    ok(cc.name === 'Ana' && cc.phone === undefined && cc.email === 'ana@x.cl' && cc.origin === 'RESERVATION',
       'Fudo: la ficha nueva lleva el nombre y solo el contacto que sirve');
    const conFicha = FN.cuerpoVenta(plan[0], '77').data as Record<string, any>;
    const sinFicha = FN.cuerpoVenta(plan[1], null).data as Record<string, any>;
    ok(conFicha.relationships.customer.data.id === '77' && conFicha.attributes.customerName === undefined && conFicha.attributes.people === 5
       && sinFicha.relationships === undefined && sinFicha.attributes.customerName === 'Rosa' && sinFicha.attributes.comment === undefined,
       'Fudo: la venta queda con la ficha, o con el nombre escrito si no hay ficha; nunca las dos');
  }
  const dz = [{ porcentaje: 10, monto: 0 }];
  const vd = [v({ id: 'a', mesa: 12, total: 100000, descuentos: dz }), v({ id: 'b', mesa: 5, total: 100000, descuentos: dz }),
    v({ id: 'e', mesa: 20, total: 45000, descuentos: [{ porcentaje: 0, monto: 5000 }] }), v({ id: 'f', mesa: 21, total: 45000 })];
  const cd = FC.cierreFudo([res({ id: 'MANUAL-1', nombre: 'Ana', numeroMesa: '12' }), res({ id: 'MANUAL-2', nombre: 'Luis', numeroMesa: '5' })],
    vd, menusF, { presupuestos: [{ id: 'P1', idReserva: 'MANUAL-2', descuento: 10 }] as never, lineas: [] });
  ok(cd.descuentos.length === 2 && cd.descuentos[0].nombres === 'Ana' && cd.descuentos[0].enPanel === 0 && cd.descuentos[0].enFudo === '10%'
     && cd.descuentos[1].nombres === '' && cd.descuentos[1].enFudo === '$5.000' && cd.frenan === 0,
     'El día en Fudo: avisa el descuento que el panel no tiene (o de una venta sin reserva), no el que calza, y no frena');
  const mesas = FV.leerMesas({
    data: [
      { id: 'a', type: 'Table', attributes: { number: 12 }, relationships: { room: { data: { id: 'r1', type: 'Room' } } } },
      { id: 'b', type: 'Table', attributes: { number: 3 }, relationships: { room: { data: { id: 'r1', type: 'Room' } } } },
      { id: 'c', type: 'Table', attributes: { number: 12 }, relationships: { room: { data: { id: 'r2', type: 'Room' } } } }
    ],
    included: [{ id: 'r1', type: 'Room', attributes: { name: 'Salón' } }, { id: 'r2', type: 'Room', attributes: { name: 'Terraza' } }]
  } as never);
  ok(mesas.length === 3 && mesas[0].salon === 'Salón' && mesas[0].numero === 3, 'las mesas de Fudo, por salón y número');
  const t12 = mesas.find((m) => m.salon === 'Terraza')!;
  ok(FV.textoDeMesa(mesas[0], mesas) === '3' && FV.textoDeMesa(t12, mesas) === 'Terraza 12',
     'una mesa se guarda con su número; con el salón, solo si el número se repite');
  ok(FV.esLaMesa('Terraza 12', t12) && !FV.esLaMesa('Salón 12', t12) && FV.esLaMesa('12', t12) && !FV.esLaMesa('3', t12),
     'y se reconoce lo guardado en su tecla');
}


console.log('\nImportar colaboradores');
{
  const IC = await import('./importarColaboradores.ts');
  ok(IC.bancoNormal('estado') === 'BancoEstado' && IC.bancoNormal('Banco Estado') === 'BancoEstado'
     && IC.bancoNormal('Tenpo Prepago') === 'Tenpo' && IC.bancoNormal('banco falabella') === 'Banco Falabella'
     && IC.bancoNormal('Chile') === 'Banco de Chile' && IC.bancoNormal('Caja Rural') === 'Caja Rural',
     'el banco se escribe como en la lista del panel; uno que no está queda como viene');
  ok(IC.tipoNormal('vista') === 'Cuenta vista' && IC.tipoNormal('Cuenta Corriente') === 'Cuenta corriente'
     && IC.tipoNormal('Cta. RUT') === 'Cuenta RUT' && IC.tipoNormal('ahorro') === 'Cuenta de ahorro' && IC.tipoNormal('prepago') === '',
     'el tipo de cuenta sale de la lista cerrada, o en blanco si no se reconoce');
  const banco = (b: Record<string, string> = {}) => ({ titular: '', rut: '', banco: '', tipo: '', numero: '', correo: '', nota: '', ...b });
  const yaEstan = [
    { nombre: 'Rosa Pinto', actividad: 'Show ecuestre', telefono: '', activo: true, monto: 0, banco: banco(), token: '', porConfirmar: '' },
    { nombre: 'Tomás Vera', actividad: 'Show ecuestre', telefono: '', activo: true, monto: 50000,
      banco: banco({ rut: '11111111-1', banco: 'BancoEstado', tipo: 'Cuenta vista', numero: '11111111' }), token: 'x', porConfirmar: '' },
    { nombre: 'Luis Rey', actividad: 'Pintacaritas', telefono: '', activo: false, monto: 0,
      banco: banco({ numero: '999' }), token: '', porConfirmar: '' }
  ];
  const filas = [
    ['nombre', 'departamento', 'N| de cuenta', 'rut', 'banco', 'tipo de cuenta'],
    ['Ana  Soto', 'Show Ecuestre', '12.345.678-5', '12.345.678-5', 'estado', 'vista'],
    ['rosa pinto', 'Show Ecuestre', '777', '', 'Tenpo Prepago', 'vista'],
    ['Tomás Vera', 'Show Ecuestre', '11.111.111', '', 'estado', 'vista'],
    ['Luis Rey', '', '123', '', 'Banco Falabella', 'Cuenta Corriente'],
    ['T. Vera', 'Show Ecuestre', '555', '11.111.111-1', 'estado', 'vista'],
    ['Ana Soto', 'Show Ecuestre', '1', '', 'estado', 'vista'],
    ['Pía Mar', '', '42', '12.345.678-9', 'Coopeuch', 'prepago'],
    ['', '', '', '', '', '']
  ];
  const p = IC.planDeColaboradores({ filas, colaboradores: yaEstan });
  const de = (n: string) => p.filas.find((f) => f.nombre === n)!;
  ok(!p.error && p.filas.length === 7, 'lee cada fila con nombre, también con columnas que se llaman distinto');
  ok(de('Ana Soto').estado === 'nuevo' && de('Ana Soto').actividad === 'Show ecuestre' && de('Ana Soto').banco === 'BancoEstado'
     && de('Ana Soto').tipo === 'Cuenta vista' && de('Ana Soto').avisos.length === 0,
     'una nueva: la actividad como ya la tiene otro, el banco y el tipo de la lista');
  const ana = p.lista.find((c) => c.nombre === 'Ana Soto')!;
  ok(ana.activo && ana.monto === 0 && ana.token === '' && ana.banco.numero === '12.345.678-5' && ana.banco.rut === '12345678-5',
     'entra activa, sin monto ni link; el número tal como viene y el RUT sin puntos');
  ok(de('rosa pinto').estado === 'completa' && de('rosa pinto').yaComo === '',
     'la que ya estaba sin cuenta se completa; con el mismo nombre en otras mayúsculas no es otro nombre');
  const rosa = p.lista.find((c) => c.nombre === 'Rosa Pinto')!;
  ok(rosa.banco.numero === '777' && rosa.banco.banco === 'Tenpo' && p.lista.filter((c) => c.nombre === 'Rosa Pinto').length === 1,
     'se completa en su ficha, sin cambiarle el nombre ni duplicarla');
  ok(de('Tomás Vera').estado === 'igual', 'con la misma cuenta (comparando solo los dígitos), nada');
  ok(de('Luis Rey').estado === 'distinta' && de('Luis Rey').inactivo
     && p.lista.find((c) => c.nombre === 'Luis Rey')!.banco.numero === '999',
     'con otra cuenta no se toca, y se dice si está desactivado');
  ok(de('T. Vera').estado === 'distinta' && de('T. Vera').yaComo === 'Tomás Vera',
     'el mismo RUT es el mismo colaborador aunque venga con otro nombre');
  ok(p.filas.filter((f) => f.nombre === 'Ana Soto').map((f) => f.estado).join() === 'nuevo,repetida',
     'una fila que repite el nombre de otra no entra');
  ok(de('Pía Mar').actividad === '' && de('Pía Mar').avisos.join(' | ') === 'el RUT no calza | tipo de cuenta «prepago» no reconocido | falta tipo de cuenta',
     'avisa lo que conviene mirar, sin datos');
  ok(p.nuevos.join() === 'Ana Soto,Pía Mar' && p.completados.join() === 'Rosa Pinto' && p.lista.length === 5,
     'la lista queda con los de antes, la completada y los nuevos al final');
  ok(IC.detalleDeColaboradores(p) === 'nuevos (2): Ana Soto, Pía Mar · se completó la cuenta de: Rosa Pinto · no se tocó, ya tiene otra cuenta: Luis Rey, Tomás Vera',
     'la bitácora dice nombres, nunca la cuenta');
  ok(!JSON.stringify(p.filas).includes('12.345.678') && !JSON.stringify(p.filas).includes('777'),
     'la vista previa no lleva el RUT ni el número de cuenta');
  const otra = IC.planDeColaboradores({ filas: p.filas.length ? filas : [], colaboradores: p.lista });
  ok(otra.nuevos.length === 0 && otra.completados.length === 0, 'importar dos veces no duplica nada');
  ok(IC.planDeColaboradores({ filas: [['rut', 'banco'], ['1-9', 'estado']], colaboradores: [] }).error.includes('Nombre'),
     'sin columna Nombre, lo dice');
  ok(IC.esHojaDeColaboradores([['N°', 'Nombre completo']]) && !IC.esHojaDeColaboradores([['Ref', 'Cliente']]),
     'reconoce la hoja que trae los nombres');
  const r = IC.filasParaImportar([['Nombre'], [null, 3]]);
  ok('filas' in r && r.filas[1].join('|') === '|3', 'las filas llegan como texto');
  ok('error' in IC.filasParaImportar([]) && 'error' in IC.filasParaImportar([['x'.repeat(400)]]), 'y dentro de los topes');
}

/* ---------- borrar una alternativa (2026-12-02) ---------- */
{
  const enc = ENCABEZADO_PRESUPUESTOS;
  const base = leerPresupuestosDe([enc, ['PRE-900', '2026-12-20']])[0];
  const a = { ...base, id: 'PRE-900', grupo: 'PRE-900', token: 'tokA', estado: 'Enviada' };
  const b = { ...base, id: 'PRE-901', grupo: 'PRE-900', token: 'tokB', estado: 'Enviada' };
  const c = { ...base, id: 'PRE-902', grupo: 'PRE-900', token: 'tokC', estado: 'Perdida' };
  const sola = { ...base, id: 'PRE-950', grupo: '', token: 'tokS' };
  ok(alBorrarAlternativa(sola, [sola]) === null, 'la única no es una alternativa: se borra la cotización entera');
  const plan = alBorrarAlternativa(a, [a, b, c]);
  ok(plan?.queda.id === 'PRE-901' && plan?.otrosLinks === 'tokA',
     'al borrar la A queda la que sigue en carrera, y su link pasa a ella');
  ok(alBorrarAlternativa(b, [a, b, c])?.queda.id === 'PRE-900', 'al borrar la B queda la A');
  // **🗑 Borrar la cotización entera** (2026-12-22): con un pago anotado o ganada, no.
  ok(porQueNoSeBorra([a, b, c], []) === '', 'sin pagos ni reserva, la cotización entera se borra');
  ok(/un pago anotado/.test(porQueNoSeBorra([a, b], [{ presupuesto: 'PRE-901' }])),
     'un pago en cualquiera de sus alternativas la deja sin borrar');
  ok(/2 pagos anotados/.test(porQueNoSeBorra([sola], [{ presupuesto: 'PRE-950' }, { presupuesto: 'PRE-950' }, { presupuesto: 'PRE-1' }])),
     'cuenta solo los pagos de las que se borran');
  ok(/ya es una reserva/.test(porQueNoSeBorra([a, { ...b, idReserva: 'MANUAL-1' }], [])), 'una ganada no se borra');
  const ganada = { ...b, idReserva: 'MANUAL-1', estado: 'Ganada' };
  ok(alBorrarAlternativa(c, [a, ganada, c])?.queda.id === 'PRE-901', 'si hay una ganada, lo de la borrada va a la ganada');
  const conLinks = { ...a, otrosLinks: 'tokViejo' };
  const plan2 = alBorrarAlternativa(conLinks, [conLinks, b]);
  ok(plan2?.otrosLinks === 'tokA|tokViejo', 'los links que la borrada ya juntaba también pasan');
  ok(juntarLinks('tokB', 'tokB|tokA', 'tokA', '') === 'tokA', 'sin repetir y sin el token propio');
  ok(linksDe(' x | |y ').join() === 'x,y', 'los links se leen sin vacíos');
  // El link de la borrada abre la que quedó; uno vacío no abre nada.
  const quedo = { ...b, otrosLinks: 'tokA' };
  ok(porToken([quedo], 'tokA')?.id === 'PRE-901' && porToken([quedo], 'tokB')?.id === 'PRE-901',
     'el link de la alternativa borrada abre la que quedó');
  ok(porToken([quedo], '') === null && porToken([{ ...quedo, otrosLinks: '' }], 'tokA') === null,
     'un link vacío o que nadie guarda no abre nada');
  const vuelta = leerPresupuestosDe([enc, filaPresupuesto(enc, quedo)])[0];
  ok(vuelta.otrosLinks === 'tokA', 'los otros links van y vuelven de la planilla');
}

// **A dónde se entra y a dónde se vuelve** (2026-12-03, `lib/volver.ts`).
{
  const { pantallaDeEntrada, vueltaDesde } = await import('./volver.ts');
  ok(pantallaDeEntrada(ROL.vendedor) === '/tareas' && pantallaDeEntrada(ROL.encargado) === '/tareas'
     && pantallaDeEntrada(ROL.admin) === '/tareas' && pantallaDeEntrada(ROL.pagos) === '/tareas',
     'al entrar, quien tiene Mi panel cae en Mi panel');
  ok(pantallaDeEntrada(ROL.anfitrion) === '/recepcion', 'la anfitriona, que no tiene Mi panel, cae en la Recepción');
  ok(pantallaDeEntrada('' as Rol) === '/login', 'sin sesión, a entrar');
  const o = 'https://panel.ejemplo.cl';
  const comoTexto = (v: ReturnType<typeof vueltaDesde>) => (v && v !== 'misma' ? `${v.href} ${v.texto}` : String(v));
  ok(comoTexto(vueltaDesde(`${o}/tareas`, o, '/dia/')) === '/tareas ← Mi panel', 'desde Mi panel, vuelve a Mi panel');
  ok(comoTexto(vueltaDesde(`${o}/turnos?en=2026-12`, o, '/dia/')) === '/turnos ← Turnos', 'desde Turnos, vuelve a Turnos');
  ok(vueltaDesde(`${o}/reservas?ver=mes&en=2026-12`, o, '/dia/') === null && vueltaDesde(`${o}/`, o, '/dia/') === null,
     'desde el calendario, la vuelta de siempre');
  ok(vueltaDesde(`${o}/dia/2026-12-05`, o, '/dia/') === 'misma', 'de un día a otro se conserva la de antes');
  ok(vueltaDesde('https://otro.cl/tareas', o, '/dia/') === null && vueltaDesde('', o, '/dia/') === null,
     'un link de afuera o sin página anterior no decide a dónde se vuelve');
  ok(vueltaDesde(`${o}/tareasx`, o, '/dia/') === null, 'solo la pantalla entera, no un prefijo suelto');
}

// **Lo que una cotización cambió de un producto** (2026-12-04, `lib/textoCambiado.ts`).
console.log('\nTexto cambiado en una cotización');
{
  const TC = await import('./textoCambiado.ts');
  const cat = [
    nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 }),
    nuevoProducto({ nombre: 'Karting', tipo: 'Extra', descripcion: 'Diez minutos en la pista' })
  ];
  const linea = (concepto: string, l: Partial<LineaPresupuesto> = {}) =>
    ({ presupuesto: 'P1', concepto, cantidad: 1, precio: 0, personas: 0, descuento: 0, ...l }) as LineaPresupuesto;
  ok(TC.cambioDeLinea(linea('Tradiciones'), cat) === null, 'una línea con el texto del producto no está cambiada');
  ok(TC.cambioDeLinea(linea('Karting', { descripcion: 'diez minutos en la  pista' }), cat) === null,
     'ni con el mismo texto escrito con otras mayúsculas o espacios');
  const c1 = TC.cambioDeLinea(linea('Tradiciones', { bebestibles: 'Sin alcohol: jugos y bebidas' }), cat);
  ok(!!c1 && c1.bebestibles === 'Sin alcohol: jugos y bebidas' && c1.queIncluye === '',
     'cambiar los bebestibles de un menú marca solo los bebestibles');
  const c2 = TC.cambioDeLinea(linea('Karting', { descripcion: 'Veinte minutos y casco' }), cat);
  ok(!!c2 && c2.queIncluye === 'Veinte minutos y casco', 'cambiar lo que incluye un extra lo marca');
  ok(TC.cambioDeLinea(linea('Karting', { descripcion: 'Veinte minutos', loCobra: 'Pista Sur' }), cat) === null,
     'lo que cobra otra empresa no cuenta');
  const porReserva = TC.cambiosPorReserva(
    [{ id: 'P1', idReserva: 'R1' }, { id: 'P2', idReserva: '' }, { id: 'P3', idReserva: 'R3' }],
    [linea('Tradiciones', { bebestibles: 'Jugos' }), { ...linea('Karting', { descripcion: 'Otra cosa' }), presupuesto: 'P2' },
     { ...linea('Tradiciones'), presupuesto: 'P3' }], cat);
  ok(porReserva.size === 1 && porReserva.get('R1')?.[0].producto === 'Tradiciones',
     'solo las reservas de una cotización ganada con algo cambiado');
  ok(TC.diasDelAviso('2026-12-05').join(' ') === '2026-12-05 2026-12-06', 'el aviso grande: hoy y mañana');
  const ojo = TC.ojoDeLosDias([
    { id: 'R1', fecha: '2026-12-06', nombre: 'Grupo B', personas: 20 },
    { id: 'R2', fecha: '2026-12-05', nombre: 'Grupo A', personas: 10 },
    { id: 'R3', fecha: '2026-12-07', nombre: 'Grupo C', personas: 5 }
  ], { R1: [{ producto: 'Tradiciones', queIncluye: '', bebestibles: 'Jugos' }], R3: [{ producto: 'X', queIncluye: 'Y', bebestibles: '' }] },
  '2026-12-05', []);
  ok(ojo.length === 1 && ojo[0].id === 'R1', 'sale solo lo de hoy y mañana con algo cambiado');
  ok(TC.queVeElPuesto('Barra').bebestibles && !TC.queVeElPuesto('Barra').queIncluye
     && TC.queVeElPuesto('Bartender').bebestibles && !TC.queVeElPuesto('Barbacoa').bebestibles,
     'la barra ve los bebestibles');
  ok(TC.queVeElPuesto('Garzón').queIncluye && TC.queVeElPuesto('Jefe de parrilla').queIncluye
     && TC.queVeElPuesto('Jefe de Cocina').queIncluye && !TC.queVeElPuesto('Garzón').bebestibles,
     'garzones, parrilla y cocina ven lo que incluye');
  ok(!TC.queVeElPuesto('Anfitriona').queIncluye && !TC.queVeElPuesto('Aseo').bebestibles, 'los demás puestos, nada');
  const ambos = [{ producto: 'Tradiciones', queIncluye: 'Cordero', bebestibles: 'Jugos' }, { producto: 'Karting', queIncluye: 'Casco', bebestibles: '' }];
  ok(TC.paraElPuesto(ambos, 'Barra').length === 1 && TC.paraElPuesto(ambos, 'Barra')[0].queIncluye === ''
     && TC.paraElPuesto(ambos, 'Garzón').length === 2 && TC.paraElPuesto(ambos, 'Aseo').length === 0,
     'cada puesto ve solo su parte');
}

// **La semana se libera el lunes a la 01:00, y el descuento de la reserva**
// (2026-12-05, lo pidió el cliente).
{
  // El sábado 12 de diciembre de 2026 es de la semana que parte el lunes 7.
  ok(!semanaLiberada('2026-12-12', '2026-12-07 00:59'), 'la semana: el lunes antes de la 01:00, todavía no');
  ok(semanaLiberada('2026-12-12', '2026-12-07 01:00'), 'la semana: desde el lunes a la 01:00, sí');
  ok(semanaLiberada('2026-12-07', '2026-12-07 01:00'), 'el mismo lunes también');
  ok(!semanaLiberada('2026-12-14', '2026-12-12 20:00'), 'la semana siguiente, no');
  ok(semanaLiberada('2026-12-05', '2026-12-12 09:00'), 'un día de una semana pasada, sí');
  ok(!semanaLiberada('', '2026-12-12 09:00'), 'sin fecha, no');

  const quien = { quien: 'Carla', ahora: '2026-12-05 10:00', estandar: [5, 10, 15], puedeAprobar: false, esPagos: false };
  const pedido = { descuento: 10, motivo: 'Convenio', nota: 'Municipalidad' };
  ok(DR.erroresDescuento({ descuento: 10, motivo: '', nota: '' }).length === 1, 'el descuento pide su motivo');
  ok(DR.erroresDescuento({ descuento: 12.5, motivo: 'Convenio', nota: '' }).length === 1, 'el descuento es un entero');
  ok(DR.erroresDescuento({ descuento: null, motivo: '', nota: '' }).length === 0, 'sin descuento no pide nada');
  const nuevo = DR.cambiosDeDescuento(null, pedido, quien);
  ok(!!nuevo && nuevo.descuento === 10 && nuevo.aprobacion === '' && String(nuevo.rectificacion).includes('Descuento: Convenio')
     && String(nuevo.rectificacion).endsWith('Municipalidad'),
     'un descuento estándar vale al tiro, con su motivo y su nota');
  ok(esDescuentoDeReserva(nuevo as never) && DR.descuentoEnElMonto(nuevo as never) === 10, 'y es un descuento de reserva, que va en el monto');
  ok(DR.cambiosDeDescuento(nuevo as never, pedido, quien) === null, 'guardar lo mismo no lo vuelve a firmar');
  const otro = DR.cambiosDeDescuento(null, { ...pedido, descuento: 20 }, quien);
  ok(otro?.aprobacion === POR_APROBAR && DR.descuentoEnElMonto(otro as never) === 0,
     'otro % queda por aprobar, y no baja el monto hasta aprobarlo');
  const aprobado = DR.cambiosDeDescuento(null, { ...pedido, descuento: 20 }, { ...quien, puedeAprobar: true, esPagos: true });
  ok(String(aprobado?.aprobacion).startsWith('Aprobado') && !!aprobado?.descuentoRevisado,
     'quien aprueba lo deja aprobado, y si es pagos, visto');
  const mismo = DR.cambiosDeDescuento({ ...(otro as object), aprobacion: 'Aprobado · Vero · x' } as never, { ...pedido, descuento: 20, motivo: 'Reclamo' }, quien);
  ok(String(mismo?.aprobacion).startsWith('Aprobado'), 'el mismo % ya aprobado, con otro motivo, no se vuelve a pedir');
  const quitado = DR.cambiosDeDescuento(nuevo as never, { descuento: null, motivo: '', nota: '' }, quien);
  ok(quitado?.descuento === null && quitado?.rectificacion === '', 'quitarlo deja la reserva sin rectificar');
  const conGente = DR.cambiosDeDescuento({ ...(nuevo as object), personasReales: 4 } as never, { descuento: null, motivo: '', nota: '' }, quien);
  ok(String(conGente?.rectificacion).includes('Se quitó el descuento'), 'con la gente cambiada, la rectificación sigue');
  const rect = { descuento: 10, rectificacion: '2026-12-05 14:00 · Carla · Reclamo · se demoró la comida', aprobacion: '' };
  ok(!esDescuentoDeReserva(rect) && DR.descuentoEnElMonto(rect) === 0, 'un descuento de rectificar no va en el monto: lo pone Fudo');
  ok(DR.montoConDescuento(98000, 10) === 88200 && DR.montoConDescuento(98000, 0) === 98000, 'el monto con el descuento');
  const lista = DR.montoDeLista({ menu: '2 × Tradiciones', estadoPago: 'pending', showAparte: '2|15000' },
    [nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 })]);
  ok(lista?.menus === 98000 && lista?.show === 30000, 'lo que valen los menús y el show aparte');
  const sinCosas = { manual: true, deCotizacion: false, pagada: false, canje: false, liberada: false };
  ok(DR.porQueNoDescuenta(sinCosas) === '', 'a una a mano se le pone descuento');
  ok(DR.porQueNoDescuenta({ ...sinCosas, manual: false }) === '', 'a una de Shopify por pagar, también');
  ok(DR.porQueNoDescuenta({ ...sinCosas, manual: false, pagada: true }) !== '', 'a una pagada en Shopify, no');
  ok(DR.porQueNoDescuenta({ ...sinCosas, deCotizacion: true }) !== '' && DR.porQueNoDescuenta({ ...sinCosas, canje: true }) !== '',
     'ni a una de cotización ni a un canje');

  // Fudo: el monto ya trae el descuento; la carga lo pone en el precio.
  const cartaD = [nuevoProducto({ nombre: 'Tradiciones', precioEnLinea: 44000, precioEnLocal: 49000 })];
  const conDesc = { id: 'MANUAL-9', menu: '2 × Tradiciones', tipoPago: '', estadoPago: 'pending', monto: 88200, ...(nuevo as object) };
  const caja = comoIngresar(conDesc as never, cartaD);
  ok(!!caja && caja.lineas.some((l) => l.includes('Descuento −10%: −$9.800')), 'Fudo: el descuento de la reserva sale en la caja');
  const sinPrecioD = comoIngresar({ ...conDesc, menu: '2 × Desconocido' } as never, cartaD);
  ok(!!sinPrecioD && sinPrecioD.lineas.some((l) => l.includes('ya está en el monto')), 'Fudo: con el monto anotado, no se descuenta dos veces');
  const cargaD = FV.itemsParaFudo(conDesc as never, cartaD);
  ok(cargaD.items[0].precio === 44100 && cargaD.items[0].comentario.endsWith('−10%') && !cargaD.avisos.some((a) => a.includes('Descuento')),
     'Fudo: la carga pone el descuento de la reserva en el precio');
  const cargaR = FV.itemsParaFudo({ ...conDesc, ...rect } as never, cartaD);
  ok(cargaR.items[0].precio === 49000 && cargaR.avisos.some((a) => a.includes('Descuento de 10%')),
     'Fudo: uno de rectificar se avisa para ponerlo en la cuenta');
}

/* ---------- ningún aviso sobrevive a lo que avisa (2026-12-23) ---------- */
{
  const V = await import('./vigenciaAvisos.ts');
  const AP = await import('./aprobaciones.ts');
  const PD = await import('./pendientesDePantalla.ts');
  const PR = await import('./promociones.ts');
  const TC = await import('./textoCambiado.ts');
  const { marcaExclusividad: mE } = await import('./exclusivo.ts');
  const HOY = '2026-12-23', AYER = '2026-12-22', VIENE = '2026-12-27';
  const cot = (x: object) => ({ id: 'P1', grupo: '', fecha: VIENE, periodo: '', cliente: 'Grupo', empresaCliente: '', estado: 'Enviada', idReserva: '',
    idCliente: 'C-1', invitados: 30, exclusivo: 'sí', exclusividad: mE('pedida', 'Jorge', '2026-12-20 10:00'), diaPausado: '',
    condicionesPedidas: 'anticipo=0', condicionesEspeciales: mE('pedida', 'Jorge', '2026-12-20 10:00'),
    acuerdos: 'Champagne', acuerdosRevisados: '', creadoPor: 'Jorge', origen: 'Sitio · Gran Premio', avisoVisto: '', descuento: 0,
    anticipo: null, saldoDias: null, contratoEnviado: '2026-12-01', contrato: '', recontactar: '', enviada: '2026-12-01', validoHasta: '',
    ultimoSeguimiento: '', seguimientoDias: null, avisoEvento: null, devolucion: 0, ...x }) as never;
  const topes = { anticipoPct: 30, saldoDias: 3, descuentos: [5], cambiosFecha: 1, cancelacionDias: 15, reembolso: 50 } as never;
  /** Lo que sale de cada aviso de un pedido, con esa cotización y ese cierre. */
  const salen = (p: never, cerrados: string[] = []) => ({
    exclusivo: AP.pendientesDeExclusivo([p], [], HOY, 7).length,
    acuerdos: AP.pendientesDeAcuerdos([p], HOY, cerrados).length,
    delSitio: PR.avisosDelSitio([p], [], { usuario: 'Jorge', asigna: false }, HOY).length
  });
  const suma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
  ok(suma(salen(cot({}))) === 3, 'avisos: con la cotización viva y el día por venir, salen todos');
  for (const [que, x] of [['perdida', { estado: 'Perdida' }], ['no elegida', { estado: 'No elegida' }], ['cancelada', { estado: 'Cancelada' }],
    ['que se cayó sola al pasar su evento', { fecha: AYER }]] as const) {
    const r = salen(cot(x));
    ok(suma(r) === 0, `avisos: de una cotización ${que} no sale ninguno (${JSON.stringify(r)})`);
  }
  const ganada = cot({ estado: 'Ganada', idReserva: 'R1', fecha: AYER });
  ok(AP.pendientesDeAcuerdos([ganada], HOY, []).length === 1 && AP.pendientesDeAcuerdos([ganada], HOY, [AYER]).length === 0,
     'avisos: los acuerdos de una ganada siguen hasta cerrar el día del evento');
  ok(AP.pendientesDeCondiciones([cot({})], topes, HOY).length === 1
     && AP.pendientesDeCupo([{ fecha: VIENE, capacidad: 100, cupoPedido: '140 · Carla · 2026-12-20 10:00 · grupo' }] as never[], HOY).length === 1
     && AP.pendientesDeSobrecupo([{ fecha: VIENE, capacidad: 100, tomadas: 120, sobrecupo: 20 }], 900, HOY).length === 1
     && TC.ojoDeLosDias([{ id: 'R1', fecha: HOY, nombre: 'Grupo' }], { R1: [{ producto: 'X', queIncluye: 'Y', bebestibles: '' }] }, HOY, []).length === 1,
     'avisos: por venir, las condiciones, el cupo, el sobrecupo y el ojo sí salen');
  ok(AP.pendientesDeCondiciones([cot({ estado: 'Perdida' }), cot({ fecha: AYER }), ganada], topes, HOY).length === 0,
     'avisos: las condiciones pedidas se van con la cotización o con el día');
  ok(AP.pendientesDeCupo([{ fecha: AYER, capacidad: 100, cupoPedido: '140 · Carla · 2026-12-20 10:00 · grupo' }] as never[], HOY).length === 0
     && AP.pendientesDeSobrecupo([{ fecha: AYER, capacidad: 100, tomadas: 120, sobrecupo: 20 }], 900, HOY).length === 0
     && diasConSobrecupo([{ fecha: AYER, capacidad: 100, tomadas: 120, sobrecupo: 20 }], [], HOY).length === 0,
     'avisos: el cupo pedido y el sobrecupo no salen de un día que ya pasó');
  ok(TC.ojoDeLosDias([{ id: 'R1', fecha: HOY, nombre: 'Grupo' }], { R1: [{ producto: 'X', queIncluye: 'Y', bebestibles: '' }] }, HOY, [HOY]).length === 0,
     'avisos: ⚠ Ojo se va al cerrar el día');
  ok(seguimientoDe(ganada, HOY, { seguimientoDias: 5, avisoEvento: 14 }) === null,
     'avisos: con el evento hecho no se pregunta por el contrato firmado');

  // La plata no se va con la fecha: cambia lo que dice, y a quién.
  const L = [{ presupuesto: 'P1', concepto: 'Tradiciones', cantidad: 1, precio: 1000000, personas: 30, descuento: 0, iva: 'incluido' },
    { presupuesto: 'P2', concepto: 'Tradiciones', cantidad: 1, precio: 1000000, personas: 30, descuento: 0, iva: 'incluido' }] as never[];
  const datos = { hoy: HOY, usuario: 'Jorge', presupuestos: [ganada, cot({ id: 'P2', fecha: AYER })], lineas: L,
    cobros: [{ presupuesto: 'P1', monto: 600000, revisadoPor: 'x' }, { presupuesto: 'P2', monto: 500000, revisadoPor: 'x' }] };
  const vende = PD.pendientesDeCotizaciones({ ...datos, rol: ROL.vendedor, mesasCobradas: ['R1'] });
  const paga = PD.pendientesDeCotizaciones({ ...datos, usuario: 'Vero', rol: ROL.pagos, mesasCobradas: ['R1'] });
  ok(vende.avisos.saldo.length === 0 && vende.diferencias.length === 0 && paga.diferencias.map((a) => a.id).join() === 'P1',
     'avisos: con la mesa cobrada y el día cerrado, el saldo se va para el vendedor y a pagos le queda la diferencia');
  ok(PD.pendientesDeCotizaciones({ ...datos, rol: ROL.vendedor }).avisos.saldo.length === 1, 'avisos: sin la mesa cobrada, el saldo sigue vencido');
  ok(vende.avisos.anticipoSinGanar.length === 0 && vende.pasoSinGanar.map((a) => a.id).join() === 'P2' && paga.pasoSinGanar.length === 1,
     'avisos: pagó y su evento pasó: ya no pide ganarla, pide decidir la plata');

  // Una pastilla nueva en Cotizaciones no entra sin decir cuándo se va.
  const fs = await import('node:fs');
  const vista = fs.readFileSync(new URL('../components/CotizacionesVista.tsx', import.meta.url), 'utf8');
  const claves = [...vista.matchAll(/^\s+(?:return \[\{\s*)?clave: '([A-Za-z]+)', icono:/gm)].map((m) => m[1]);
  ok(claves.length >= 11 && claves.every((c) => c in V.CUANDO_SE_VA),
     `avisos: cada pastilla de Pendientes dice cuándo se va (${claves.filter((c) => !(c in V.CUANDO_SE_VA)).join() || claves.length})`);
}

/* ---------- los avisos de la recepción se van con el cierre (2026-12-23) ---------- */
{
  const AR = await import('./avisosRecepcion.ts');
  const r = (nombre: string, fecha: string, avisoRecepcion: string) => ({ nombre, fecha, avisoRecepcion }) as never;
  const lista = [r('Ana', '2026-12-05', '11:52 · Llegaron 37 de 38'), r('Beto', '2026-12-06', '13:10 · Traen torta'),
    r('Caro', '2026-12-06', '14:00 · Llegaron 2 de 3'), r('Dani', '2026-12-06', ' ')];
  ok(AR.conAviso(lista, []).map((x) => x.nombre).join() === 'Caro,Beto,Ana', 'avisos: el más nuevo primero, y uno en blanco no cuenta');
  ok(AR.conAviso(lista, ['2026-12-06']).map((x) => x.nombre).join() === 'Ana', 'avisos: los de un día cerrado se van; los de uno abierto siguen');
  ok(AR.avisoVigente(lista[0], ['2026-12-05']) === '' && AR.avisoVigente(lista[0], []) !== '', 'avisos: si el día se reabre, el aviso vuelve');
  ok(AR.avisosAlCerrar(lista, '2026-12-06').join('|') === 'Caro: Llegaron 2 de 3|Beto: Traen torta', 'avisos: al cerrar se leen los de ese día');
}

/* ---------- el día se cierra solo con todo resuelto (2026-12-07) ---------- */
{
  const CD = await import('./cierreDelDia.ts');
  const F = '2026-12-05';
  const turno = (x: object) => ({ fecha: F, trabajador: 'Ana', puesto: 'Garzón', asistencia: 'Sí', modalidad: 'por turno',
    pagoJornada: 40000, horasExtra: 0, valorHora: 0, ajustes: [], propina: 0, fila: 2, ...x }) as never;
  const reserva = (x: object) => ({ id: 'MANUAL-1', fecha: F, nombre: 'Familia Muñoz', email: '', telefono: '', menu: '4 × Tradiciones',
    personas: 4, monto: 176000, tipoPago: '', estadoPago: 'paid', creada: '', asistencia: 'Sí', notaPago: '', valorFinal: 176000, ...x }) as never;
  const propinaCerrada = { fecha: F, fudo: 30000, aparte: 10000, nota: '', cerrada: '2026-12-05 19:10 · Fernanda' };
  const todoBien = {
    fecha: F,
    turnos: [turno({ propina: 20000 }), turno({ trabajador: 'Beto', propina: 20000 })],
    extras: [{ fecha: F, colaborador: 'Jinete', actividad: 'Show', estado: 'Sí', monto: 30000 }] as never[],
    reservas: [reserva({})],
    propinas: [propinaCerrada]
  };
  ok(CD.pendientesParaCerrar(todoBien).length === 0, 'cierre: con todo resuelto, no falta nada');
  const sinNadie = CD.pendientesParaCerrar({ ...todoBien, turnos: [] });
  ok(sinNadie.some((p) => p.que === 'equipo'), 'cierre: sin nadie asignado no se cierra');
  ok(CD.pendientesParaCerrar({ ...todoBien, turnos: [turno({ propina: 40000 }), turno({ trabajador: 'Beto', asistencia: '' })] })
       .find((p) => p.que === 'equipo')?.nombres.join() === 'Beto', 'cierre: nombra a quien falta marcar');
  ok(CD.pendientesParaCerrar({ ...todoBien, extras: [{ fecha: F, colaborador: 'Jinete', actividad: 'Show', estado: '', monto: 0 }] as never[] })
       .some((p) => p.que === 'extras'), 'cierre: una actividad extra sin confirmar frena');
  ok(CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ asistencia: '' })] }).some((p) => p.que === 'reservas'),
     'cierre: una reserva sin Llegó / No vino frena');
  ok(!CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ asistencia: '', cayo: 'Cambió de fecha · Vero · hoy' })] }).length,
     'cierre: una que se cayó no cuenta');
  ok(!CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ asistencia: 'No', valorFinal: null })] }).length,
     'cierre: una que no vino no pide valor final');
  ok(CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ valorFinal: null })] }).some((p) => p.que === 'valorFinal'),
     'cierre: una que llegó sin valor final frena');
  const porCobrar = CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ estadoPago: 'pending', valorFinal: 180000 })] });
  ok(porCobrar.some((p) => p.que === 'cobro' && p.detalle.includes('$180.000')), 'cierre: lo que falta cobrar de una mesa frena, con el monto');
  ok(!CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ estadoPago: 'pending', valorFinal: 180000,
       cobroCerrado: '2026-12-05 18:00 · Fernanda' })] }).length, 'cierre: con el cobro cerrado, no');
  ok(!CD.pendientesParaCerrar({ ...todoBien, reservas: [reserva({ notaPago: 'Canje con la radio', valorFinal: 50000 })] }).length,
     'cierre: un canje no pide cobro');
  ok(CD.pendientesParaCerrar({ ...todoBien, propinas: [] }).some((p) => p.que === 'propina'),
     'cierre: sin Propina cerrada, no se cierra');
  ok(CD.pendientesParaCerrar({ ...todoBien, propinas: [{ ...propinaCerrada, aparte: 0 }] }).some((p) => p.que === 'propina'),
     'cierre: si la propina cambió después de cerrarla, hay que cerrarla de nuevo');
  ok(!CD.pendientesParaCerrar({ ...todoBien, turnos: [turno({}), turno({ trabajador: 'Beto' })],
       propinas: [{ fecha: F, fudo: 0, aparte: 0, nota: '', cerrada: '2026-12-05 19:10 · Fernanda' }] }).length,
     'cierre: un día sin propina se cierra con Propina cerrada en $0');
  ok(!CD.pendientesParaCerrar({ ...todoBien, turnos: [turno({ asistencia: 'No' })], propinas: [] }).length,
     'cierre: si nadie del equipo vino, la propina no hace falta');
  ok(!CD.pendientesParaCerrar({ ...todoBien, propinas: [], propinaAnotada: true }).length,
     'revisión de días cerrados: basta la propina anotada en los turnos');
  ok(CD.pendientesParaCerrar({ ...todoBien, turnos: [turno({}), turno({ trabajador: 'Beto' })], propinas: [], propinaAnotada: true })
       .some((p) => p.que === 'propina'), 'revisión de días cerrados: sin propina anotada, se nombra');
  ok(CD.porQueNoSeCierra([]) === '' && CD.porQueNoSeCierra(sinNadie).startsWith('Para cerrar el día falta resolver'),
     'cierre: la frase del servidor');
  ok(CD.marcaPropina('2026-12-05 19:10', 'Fernanda') === '2026-12-05 19:10 · Fernanda', 'cierre: la marca de la propina');
  const P = await import('./propinas.ts');
  const conCol = P.leerPropinasDe([[...P.ENCABEZADO_PROPINAS], [F, '30000', '10000', '', 'vero', '2026-12-05 19:10', '2026-12-05 19:10 · Fernanda']]);
  const sinCol = P.leerPropinasDe([P.ENCABEZADO_PROPINAS.slice(0, 6), [F, '30000', '10000', '', 'vero', '2026-12-05 19:10']]);
  ok(conCol[0].cerrada === '2026-12-05 19:10 · Fernanda' && sinCol[0].cerrada === '', 'propina: se lee Propina cerrada, y sin la columna queda en blanco');
  ok(CD.cierreDePropina(conCol, F)?.total === 40000 && CD.cierreDePropina(sinCol, F) === null, 'propina: lo que se cerró y cuánto');
  const cierres = [{ fecha: F, quien: 'vero', cuando: '', fila: 2 }, { fecha: '2026-12-06', quien: 'vero', cuando: '', fila: 3 },
    { fecha: F, quien: 'vero', cuando: '', fila: 4 }];
  const malos = CD.diasCerradosQueNoCumplen({ ...todoBien, cierres, propinas: [],
    reservas: [reserva({}), reserva({ fecha: '2026-12-06', asistencia: '' })],
    turnos: [...todoBien.turnos, turno({ fecha: '2026-12-06', propina: 10000 })] });
  ok(malos.length === 1 && malos[0].fecha === '2026-12-06' && malos[0].pendientes[0].que === 'reservas',
     'revisión: solo el día cerrado que no cumple, una vez, con lo que le falta');
}

console.log('\nLo confirmado y lo por confirmar: los días cerrados (2026-12-07)');
{
  const CI = await import('./cierres.ts');
  const EQ = await import('./equipo.ts');
  const EX = await import('./extras.ts');
  const PP = await import('./porPagar.ts');
  const cerrado = CI.cerradoEn([{ fecha: '2026-11-28' }]);
  ok(cerrado('2026-11-28') && !cerrado('2026-11-29'), 'cerradoEn: solo los días con su cierre');
  const tu = (fecha: string, trabajador: string, jornada: number, propina = 0, asistencia = 'Sí') => ({
    fecha, trabajador, puesto: 'Garzón', asistencia, modalidad: 'Por turno', pagoJornada: jornada, horasExtra: 0,
    valorHora: 0, ajustes: [], propina, fila: 2 }) as Turno;
  const turnosC = [tu('2026-11-28', 'Ana', 40000, 10000), tu('2026-11-29', 'Ana', 40000, 5000), tu('2026-11-22', 'Ana', 40000, 0, '')];
  const sin = EQ.informeDelPeriodo(turnosC, '2026-11-01', '2026-11-30')[0];
  const con = EQ.informeDelPeriodo(turnosC, '2026-11-01', '2026-11-30', cerrado)[0];
  ok(sin.total === 80000 && sin.propina === 15000 && (sin.porConfirmar ?? 0) === 0,
     'informe: sin la lista de cierres, todo suma como antes');
  ok(con.total === 40000 && con.propina === 10000 && con.dias === 1 && con.porConfirmar === 45000 && con.diasPorConfirmar === 1,
     'informe: lo de un día que vino y nadie cerró va aparte, con su propina, y no está en el total');
  ok(con.sinMarcar === 1, 'informe: un día sin marcar sigue siendo sin marcar, no por confirmar');
  const ex = (fecha: string, colaborador: string, monto: number) => ({
    fecha, colaborador, actividad: 'Show', estado: 'Sí', monto, ajuste: 0, motivo: '', ajustes: [], fila: 2 }) as unknown as import('./extras.ts').Extra;
  const lx = EX.informeDeExtras([ex('2026-11-28', 'Carlos', 50000), ex('2026-11-29', 'Carlos', 60000)],
    '2026-11-01', '2026-11-30', undefined, cerrado)[0];
  ok(lx.total === 50000 && lx.porConfirmar === 60000 && lx.diasPorConfirmar === 1,
     'extras: lo de un día sin cerrar, aparte');
  const soloAbierto = EQ.informeDelPeriodo([tu('2026-11-29', 'Luis', 40000)], '2026-11-01', '2026-11-30', cerrado);
  ok(soloAbierto.length === 1 && soloAbierto[0].total === 0 && soloAbierto[0].porConfirmar === 40000,
     'informe: quien solo trabajó en días sin cerrar sigue en la lista, con total cero y lo por confirmar');
  const r = PP.porPagarDe({ turnos: turnosC, extras: [ex('2026-11-29', 'Carlos', 60000)], pagos: [],
    cierres: [{ fecha: '2026-11-28' }] }, '2026-12-01');
  ok(r.equipo.monto === 50000 && r.equipo.porConfirmar === 45000,
     'por pagar: solo lo de los días cerrados; lo de un día abierto, aparte');
  ok(r.extras.personas === 0 && r.extras.porConfirmar === 60000,
     'por pagar: un extra de un día sin cerrar no está en el casillero, sí en por confirmar');
  ok(r.diasSinCerrar.join() === '2026-11-29', 'por pagar: los días sin cerrar con alguien que vino, una vez cada uno');
  const viejo = PP.porPagarDe({ turnos: turnosC, extras: [], pagos: [] }, '2026-12-01');
  ok(viejo.equipo.monto === 95000 && viejo.diasSinCerrar.length === 0,
     'por pagar: sin la lista de cierres, cuenta como antes');
}

// **El cobro armado con lo de Fudo y la propina que frena el cierre** (2026-12-07).
{
  const { cobroDesdeFudo, medioDeFudo } = await import('./cobroLocal.ts');
  const { propinaNoCalza } = await import('./propinas.ts');
  // Quedaron después del `process.exit` y no corrían (se vio el 2026-12-08).
  const ok2 = ok;
  ok2(medioDeFudo('Tarj. bancaria') === 'Tarjeta' && medioDeFudo('Efectivo') === 'Efectivo'
    && medioDeFudo('Transferencia') === 'Transferencia' && medioDeFudo('Pago directo') === '', 'fudo: los medios se leen por su nombre');
  const cerrada = { abierta: false, total: 958400, falta: 0, pagos: [{ medio: 'Tarj. bancaria', monto: 958400 }] };
  const a = cobroDesdeFudo(cerrada, 958400);
  ok2(a.directo && a.lista.length === 1 && a.lista[0].medio === 'Tarjeta' && a.lista[0].monto === 958400, 'fudo: cerrada y pagada con tarjeta, de un toque');
  ok2(!cobroDesdeFudo({ ...cerrada, abierta: true }, 958400).directo, 'fudo: una mesa abierta no se toma de un toque');
  const mixto = cobroDesdeFudo({ abierta: false, total: 100000, falta: 0,
    pagos: [{ medio: 'Efectivo', monto: 40000 }, { medio: 'Tarjeta débito', monto: 30000 }, { medio: 'Tarjeta crédito', monto: 30000 }] }, 100000);
  ok2(mixto.directo && mixto.lista.length === 2 && mixto.lista[1].monto === 60000, 'fudo: dos tarjetas son una línea, con el efectivo aparte');
  ok2(cobroDesdeFudo({ abierta: false, total: 50000, falta: 0, pagos: [{ medio: 'Transferencia', monto: 50000 }] }, 50000).directo,
    'fudo: una transferencia también va de un toque; la foto se sube después (2026-12-20)');
  const { faltaComprobanteMesa } = await import('./cobroLocal.ts');
  ok2(faltaComprobanteMesa({ cobroLocal: 'Transferencia 50000', comprobanteCobro: '' }),
    'mesa: cobrada con transferencia y sin foto, falta comprobante');
  ok2(!faltaComprobanteMesa({ cobroLocal: 'Transferencia 50000', comprobanteCobro: 'abc' }), 'mesa: con la foto subida, no falta');
  ok2(!faltaComprobanteMesa({ cobroLocal: 'Efectivo 50000', comprobanteCobro: '' }), 'mesa: el efectivo no lleva comprobante');
  ok2(!faltaComprobanteMesa({ cobroLocal: '', comprobanteCobro: '' }), 'mesa: sin cobro, no falta nada');
  const previo = cobroDesdeFudo({ abierta: false, total: 220000, falta: 0,
    pagos: [{ medio: 'Pago directo', monto: 200000 }, { medio: 'Efectivo', monto: 20000 }] }, 20000);
  ok2(previo.directo && previo.lista.length === 1 && previo.lista[0].monto === 20000, 'fudo: lo pagado antes no es cobro del local');
  const abonada = cobroDesdeFudo({ abierta: false, total: 112000, falta: 0,
    pagos: [{ medio: 'Tarjeta débito', monto: 94000 }, { medio: 'Efectivo', monto: 18000 }] }, 18000);
  ok2(abonada.directo && abonada.lista.length === 1 && abonada.lista[0].medio === 'Efectivo', 'fudo: con un abono de antes, el cobro del local es el medio que calza con lo que falta');
  ok2(cobroDesdeFudo(cerrada, 500000).lista.length === 0, 'fudo: si pasa de lo que falta y nada calza, no se propone');
  const guardadas = [{ fecha: '2026-11-29', fudo: 300000, aparte: 35050, nota: '' }] as never;
  ok2(propinaNoCalza(guardadas, '2026-11-29', 300000) === '', 'propina: calza con Fudo, no frena');
  ok2(propinaNoCalza(guardadas, '2026-11-29', 325800).includes('$325.800'), 'propina: Fudo dice otro monto, frena');
  ok2(propinaNoCalza(guardadas, '2026-11-30', 0) === '' && propinaNoCalza(guardadas, '2026-11-30', 5000) !== '', 'propina: sin fila cuenta como cero');
}

// **Volver al lugar y abrir centrado** (2026-12-08, `lib/lugar.ts`).
{
  const L = await import('./lugar.ts');
  const t = 1_000_000;
  let de = L.anotarPaso({}, '/dia/2026-12-18', '/reservas', t);
  ok(L.esVuelta('/dia/2026-12-18', '/reservas', de, t + 60_000), 'lugar: del día al calendario del que se llegó es volver');
  ok(!L.esVuelta('/dia/2026-12-18', '/turnos', de, t + 60_000), 'lugar: a otra página no es volver');
  ok(!L.esVuelta('/dia/2026-12-18', '/reservas', de, t + 2 * L.VIGENCIA), 'lugar: pasada una hora, ya no es volver');
  de = L.anotarPaso(de, '/dia/2026-12-19', '/dia/2026-12-18', t + 1000);
  ok(L.esVuelta('/dia/2026-12-19', '/reservas', de, t + 2000), 'lugar: pasando de un día a otro, sigue siendo volver');
  ok(L.fechaDeLaCadena('/dia/2026-12-19', '/reservas', de) === '2026-12-19', 'lugar: se vuelve al último día que se miró');
  ok(L.fechaDeLaCadena('/turnos', '/reservas', {}) === null, 'lugar: sin días en el camino, ninguna fecha');
  ok(L.fechaDeRuta('/dia/2026-12-18') === '2026-12-18' && L.fechaDeRuta('/dia/2026-12-18/x') === null && L.fechaDeRuta('/reservas') === null,
    'lugar: la fecha sale solo de la página de un día');
  ok(L.anotarPaso(de, '/x', '/x', t) === de, 'lugar: recargar la misma página no anota nada');
  let muchas: Record<string, { de: string; cuando: number }> = {};
  for (let i = 0; i < 60; i++) muchas = L.anotarPaso(muchas, `/p${i}`, '/a', i);
  ok(Object.keys(muchas).length === 40 && !!muchas['/p59'] && !muchas['/p0'], 'lugar: recuerda las 40 más nuevas');
  // Abrir: lo que ya se ve entero no se mueve; lo que cabe, al medio; lo alto, desde arriba.
  const pantalla = { arriba: 0, abajo: 650 };
  ok(L.cuantoMover({ arriba: 100, abajo: 400 }, pantalla) === null, 'abrir: lo que ya se ve entero no se mueve');
  ok(L.cuantoMover({ arriba: -200, abajo: 100 }, pantalla) === -375, 'abrir: lo que quedó arriba baja al medio');
  ok(L.cuantoMover({ arriba: 500, abajo: 900 }, pantalla) === 375, 'abrir: lo que se sale por abajo sube al medio');
  ok(L.cuantoMover({ arriba: -300, abajo: 700 }, pantalla) === -312, 'abrir: lo más alto que la pantalla, con su comienzo arriba');
  ok(L.cuantoMover({ arriba: 40, abajo: 300 }, { arriba: 60, abajo: 650 }) !== null, 'abrir: lo tapado por una barra fija también se mueve');
  ok(L.cuantoMoverAlVolver({ arriba: 260, abajo: 400 }, pantalla) === null, 'volver: cerca del medio, no se mueve');
  ok(L.cuantoMoverAlVolver({ arriba: 20, abajo: 160 }, pantalla) === -235, 'volver: a la vista pero lejos del medio, al medio');
  // La ventana: al medio si cabe; al crecer, sube lo justo y nunca baja.
  ok(L.margenDeVentana(200, 650, 8, 0) === 217, 'ventana: una corta queda al medio');
  ok(L.margenDeVentana(640, 650, 8, 0) === null, 'ventana: una que no cabe, arriba como siempre');
  ok(L.margenDeVentana(500, 650, 16, 40) === 59 && L.margenDeVentana(560, 650, 16, 40) === null, 'ventana: en el celular, solo si queda más abajo que el margen de siempre');
  ok(L.margenAlCrecer(217, 300, 650, 8, 0) === 217, 'ventana: si sigue cabiendo, no se mueve');
  ok(L.margenAlCrecer(217, 500, 650, 8, 0) === 134, 'ventana: al crecer sube lo justo');
  ok(L.margenAlCrecer(217, 640, 650, 8, 0) === null, 'ventana: si ya no cabe, arriba como siempre');
}

{
  console.log('\nLa vista Calendario (2026-12-08)');
  ok(VC.soloPantallasConocidas('cotizaciones, inventada, Reservas, reservas').join() === 'cotizaciones,reservas',
    'calendario: de la celda salen solo las pantallas conocidas, sin repetir');
  ok(VC.conCalendario(['cotizaciones'], 'reservas', true).join() === 'reservas,cotizaciones'
     && VC.conCalendario('reservas, cotizaciones', 'reservas', false).join() === 'cotizaciones'
     && VC.conCalendario([], 'reservas', false).length === 0,
    'calendario: el botón pone o saca su pantalla y deja la otra como estaba');
  const conCal = leerUsuariosDe([['Nombre','Usuario','Rol','Activo','Clave (huella)','Vista gerencia','Avisos leídos','Vista calendario'],
    ['Vero', 'vero', 'vendedor', 'Sí', 'x', '', '', 'cotizaciones'], ['Ana', 'ana', 'encargado', 'Sí', 'x']]);
  ok(conCal[0].calendario?.join() === 'cotizaciones' && !conCal[1].calendario,
    'calendario: la columna se lee por su nombre; en blanco, la vista de siempre');
  const filasCal = aFilasUsuarios(conCal);
  ok(filasCal[0].at(-1) === 'Vista calendario' && filasCal[1].at(-1) === 'cotizaciones'
     && leerUsuariosDe(filasCal)[0].calendario?.join() === 'cotizaciones',
    'calendario: se escribe al final, de ida y vuelta');
  ok(!aFilasUsuarios([{ ...conCal[1] }])[0].includes('Vista calendario'),
    'calendario: mientras nadie la elige, la pestaña queda como siempre');
  const ses = await firmarSesion({ usuario: 'Vero', rol: ROL.vendedor, calendario: ['reservas', 'x'] }, SECRETO_SESION, AHORA);
  ok((await leerSesion(ses, SECRETO_SESION, AHORA))?.calendario?.join() === 'reservas',
    'calendario: viaja firmada en la sesión, sin claves desconocidas');
  const res2 = await leerSesion((await resellarConCalendario(ses, SECRETO_SESION, ['reservas', 'cotizaciones'], AHORA))?.token, SECRETO_SESION, AHORA);
  const sinCal = await leerSesion((await resellarConCalendario(ses, SECRETO_SESION, [], AHORA))?.token, SECRETO_SESION, AHORA);
  ok(res2?.calendario?.join() === 'reservas,cotizaciones' && res2?.rol === 'vendedor' && sinCal?.calendario?.length === 0 && sinCal?.usuario === 'Vero',
    'calendario: el botón vuelve a sellar la sesión sin tocar el rol');
  const conAvYCal = await resellarConAvisos((await resellarConCalendario(ses, SECRETO_SESION, ['cotizaciones'], AHORA))?.token,
    SECRETO_SESION, ['turnos-intro'], AHORA);
  const ambos = await leerSesion(conAvYCal?.token, SECRETO_SESION, AHORA);
  ok(ambos?.calendario?.join() === 'cotizaciones' && ambos?.avisos?.join() === 'turnos-intro',
    'calendario: cerrar un aviso no le borra la vista, ni al revés');
  const dic = VC.semanasDelMes('2026-12');
  ok(dic.length === 5 && dic[0][0] === '2026-11-30' && dic[0][1] === '2026-12-01' && dic[4][6] === '2027-01-03'
     && dic.every((s) => s.length === 7),
    'calendario: diciembre 2026 son cinco filas de lunes a domingo, con los vecinos para completar');
  const feb = VC.semanasDelMes('2027-02');
  ok(feb.length === 4 && feb[0][0] === '2027-02-01' && feb[3][6] === '2027-02-28',
    'calendario: un febrero que parte en lunes y termina en domingo, justo cuatro filas');
  ok(VC.columnaDelDia('2026-12-07') === 0 && VC.columnaDelDia('2026-12-13') === 6, 'calendario: el lunes es la primera columna y el domingo la última');
  ok(VC.semanaEnFila('2026-12-14')[0].join() === '2026-12-14,2026-12-15,2026-12-16,2026-12-17,2026-12-18,2026-12-19,2026-12-20',
    'calendario: una semana es una sola fila de siete');
}

{
  // **Unir dos fichas** (2026-12-08): *Cristipher Acevedo* y *Christopher
  // Acevedo*, la misma persona anotada dos veces.
  console.log('\nUnir dos fichas (2026-12-08)\n');
  const RN = await import('./renombrar.ts');
  const lista = ['Christopher Acevedo', 'Cristipher Acevedo', 'Ana Pérez'];
  const u = RN.fichasAUnir(lista, 'cristipher acevedo', 'CHRISTOPHER ACEVEDO');
  ok(!('error' in u) && u.de === 'Cristipher Acevedo' && u.a === 'Christopher Acevedo',
    'unir: los dos nombres como están escritos en la lista, sin importar mayúsculas');
  ok('error' in RN.fichasAUnir(lista, 'Cristipher Acevedo', 'cristipher acevedo'),
    'unir: una ficha no se une consigo misma');
  ok('error' in RN.fichasAUnir(lista, 'Juan Soto', 'Ana Pérez') && 'error' in RN.fichasAUnir(lista, 'Ana Pérez', 'Juan Soto'),
    'unir: las dos tienen que estar en la lista');
  ok('error' in RN.fichasAUnir(lista, '', 'Ana Pérez'), 'unir: sin nombre, no');
  // Lo que se pasa es el mismo arrastre de un cambio de nombre.
  const turnos = [['Fecha', 'Trabajador', 'Puesto'], ['2026-12-05', 'Christopher Acevedo', 'Parrillero'],
    ['2026-12-06', 'Cristipher Acevedo', 'Asistente parrillero'], ['2026-12-06', 'Ana Pérez', 'Garzón']];
  const celdas = RN.cambiosDeRenombre({ Turnos: turnos }, 'trabajador', [{ de: 'Cristipher Acevedo', a: 'Christopher Acevedo' }]);
  ok(celdas.length === 1 && celdas[0].fila === 3 && celdas[0].valor === 'Christopher Acevedo'
     && RN.fraseDeCambios(RN.cuentaDeCambios(celdas)) === '1 turno',
    'unir: el turno de la ficha que sobra pasa a la que queda');
  const dosVeces = [...turnos, ['2026-12-05', 'Cristipher Acevedo', 'Garzón']];
  const c2 = RN.cambiosDeRenombre({ Turnos: dosVeces }, 'trabajador', [{ de: 'Cristipher Acevedo', a: 'Christopher Acevedo' }]);
  ok(RN.repetidosDespues(dosVeces, 'Fecha', 'Trabajador', c2).join() === '2026-12-05',
    'unir: avisa del día en que queda dos veces');
}

{
  // **La fecha de cada cambio de estado** (2026-12-16): lo decidió el cliente
  // para medir después cuánto demora cada etapa.
  console.log('\nLa fecha de cada cambio de estado (2026-12-16)\n');
  const Pr = await import('./presupuestos.ts');
  const prev = (x: Record<string, unknown>) => ({ estado: 'Borrador', historial: '', enviada: '', creado: '', ...x });
  ok(Pr.historialAlGuardar(undefined, 'Candidato', '2026-12-01') === 'Candidato 2026-12-01',
    'historial: una nueva parte con su estado');
  ok(Pr.historialAlGuardar(prev({ historial: 'Borrador 2026-12-01' }), 'Borrador', '2026-12-05') === 'Borrador 2026-12-01',
    'historial: sin cambio de estado, no se escribe nada');
  ok(Pr.historialAlGuardar(prev({ historial: 'Borrador 2026-12-01' }), 'Enviada', '2026-12-05')
     === 'Borrador 2026-12-01 | Enviada 2026-12-05', 'historial: un cambio suma su día al final');
  ok(Pr.historialAlGuardar(prev({ estado: 'Enviada', enviada: '2026-11-20' }), 'Ganada', '2026-12-05')
     === 'Enviada 2026-11-20 | Ganada 2026-12-05', 'historial: una de antes mandada se siembra con el día en que se mandó');
  ok(Pr.historialAlGuardar(prev({ estado: 'Borrador', creado: '2026-11-18 10:30' }), 'Enviada', '2026-12-05')
     === 'Borrador 2026-11-18 | Enviada 2026-12-05', 'historial: un borrador de antes se siembra con el día en que se creó');
  ok(Pr.historialAlGuardar(prev({ estado: 'Negociación', enviada: '2026-11-20' }), 'Perdida', '2026-12-05')
     === 'Perdida 2026-12-05', 'historial: en negociación no se siembra un día que nadie anotó');
  ok(Pr.historialAlGuardar(prev({ estado: 'Enviado', historial: 'Enviada 2026-12-01' }), 'Enviada', '2026-12-05')
     === 'Enviada 2026-12-01', 'historial: el nombre viejo del estado es el mismo estado');
  ok(Pr.historialDe('Borrador 2026-12-01 | basura | Enviada 2026-12-04').map((x) => x.estado + x.dia).join()
     === 'Borrador2026-12-01,Enviada2026-12-04', 'historial: lo que no se entiende se salta');
  ok(Pr.enEsteEstadoDesde(prev({ estado: 'Enviada', historial: 'Enviada 2026-12-01 | Negociación 2026-12-03 | Enviada 2026-12-06' }))
     === '2026-12-06', 'desde cuándo: la última vez que entró a ese estado');
  ok(Pr.enEsteEstadoDesde(prev({ estado: 'Negociación', enviada: '2026-11-20' })) === '2026-11-20'
     && Pr.enEsteEstadoDesde(prev({ estado: 'Ganada' }), '2026-12-02') === '2026-12-02'
     && Pr.enEsteEstadoDesde(prev({ estado: 'Candidato', creado: '2026-11-18 10:30' })) === '2026-11-18'
     && Pr.enEsteEstadoDesde(prev({ estado: 'Perdida' })) === '',
    'desde cuándo: sin historial, lo que sí se sabe, o nada');
  const enc = Pr.ENCABEZADO_PRESUPUESTOS;
  ok(enc[enc.length - 1] === 'Historial de estado', 'historial: la columna va al final de Presupuestos');
}

{
  // **Lo que falta cobrar, según el atraso, y el ranking por vendedor**
  // (2026-12-16): los eligió el cliente de lo que hace el panel de Varvacoa.
  console.log('\nPor cobrar según el atraso y el ranking por vendedor (2026-12-16)\n');
  const L = await import('./listaCotizaciones.ts');
  const HOY = '2026-12-16';
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Ganada', fecha: '2026-12-30', periodo: '',
    creado: '2026-11-01 10:00', creadoPor: 'Carmen', socio: '', idReserva: 'MANUAL-1', invitados: 0, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', cliente: 'X',
    anticipo: null, saldoDias: null, ...x } as unknown as Presupuesto);
  const lin = (presupuesto: string, precio: number) =>
    ({ presupuesto, concepto: 'Tradiciones', cantidad: 1, precio, personas: 0, descuento: 0, ivaIncluido: true } as unknown as LineaPresupuesto);
  const ps = [
    cot({ id: 'A', fecha: '2027-01-30' }),                        // al día: el saldo vence el 27 de enero
    cot({ id: 'B', fecha: '2026-12-18' }),                        // el saldo venció el 15
    cot({ id: 'C', fecha: '2026-12-01' }),                        // 15 días desde el evento
    cot({ id: 'D', fecha: '2026-11-01', creadoPor: 'Jorge' }),    // 45 días
    cot({ id: 'E', fecha: '2026-09-01', creadoPor: 'Jorge' }),    // más de 60
    cot({ id: 'F', fecha: '2026-12-01' }),                        // pagada entera
    cot({ id: 'G', estado: 'Enviada', idReserva: '', fecha: '2026-12-20', creadoPor: 'Jorge' }),
    cot({ id: 'H', estado: 'Perdida', idReserva: '', fecha: '2026-12-20', creadoPor: 'Jorge' })
  ];
  const ctx = { hoy: HOY, todas: ps, cobros: [{ presupuesto: 'A', monto: 30000 }, { presupuesto: 'F', monto: 100000 }],
    lineas: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((id) => lin(id, 100000)),
    ganadaEl: {}, seguimiento: { seguimientoDias: 5, avisoEvento: 14 }, condiciones: { anticipoPct: 30, saldoDias: 3 } };
  ok(['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((id) => L.tramoDeCobro(ps.find((p) => p.id === id)!, ctx)).join()
     === 'alDia,saldoVencido,hasta30,de31a60,mas60,,', 'cada ganada en su tramo; la pagada y la que no se ganó, en ninguno');
  ok(L.tramoDeCobro(cot({ id: 'B', fecha: '2026-12-19' }), ctx) === 'alDia',
    'el día en que vence el saldo todavía está al día');
  const d = L.cobrosPorAtraso(ps, ctx);
  ok(d.total.monto === 470000 && d.total.n === 5 && d.atrasado.monto === 400000 && d.atrasado.n === 4
     && d.tramos.alDia.monto === 70000 && d.tramos.mas60.n === 1,
    'la deuda a hoy: los tramos suman el total, y lo atrasado es todo menos al día');
  ok(d.vendedores.map((v) => `${v.vendedor}:${v.monto}:${v.atrasado}`).join() === 'Carmen:270000:200000,Jorge:200000:200000',
    'por vendedor, el que más debe arriba, con cuánto de eso está atrasado');
  ok(L.ordenarPorAtraso(ps.filter((p) => L.tramoDeCobro(p, ctx)), ctx).map((p) => p.id).join() === 'E,D,C,B,A',
    'por cobrar: lo más atrasado primero');
  const rk = L.rankingVendedores(ps, ps, ctx);
  const carmen = rk.find((f) => f.vendedor === 'Carmen')!;
  const jorge = rk.find((f) => f.vendedor === 'Jorge')!;
  ok(rk[0].vendedor === 'Carmen' && carmen.ganado.n === 4 && carmen.ganado.monto === 400000 && carmen.tasa === 100
     && carmen.porCobrar === 270000,
    'ranking: el que más ganó arriba, con su tasa y lo que le falta cobrar');
  ok(jorge.cotizado.n === 1 && jorge.cotizado.monto === 100000 && jorge.ganado.n === 2 && jorge.perdidas === 1
     && jorge.tasa === 67 && jorge.atrasado === 200000,
    'ranking: lo mandado, la tasa con las perdidas y lo atrasado de cada uno');
}

{
  // **Los números de la gerencia en Mi panel** (2026-12-16): cada uno es el
  // de la pantalla a la que lleva.
  console.log('\nLos números de la gerencia (2026-12-16)\n');
  const G = await import('./gerencia.ts');
  ok(G.proximoFinde('2026-11-13').join() === '2026-11-14,2026-11-15' && G.proximoFinde('2026-11-14').join() === '2026-11-14,2026-11-15'
     && G.proximoFinde('2026-11-15').join() === '2026-11-15',
    'el próximo fin de semana: un viernes y un sábado, ese; un domingo, solo ese día');
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Ganada', fecha: '2026-11-28', periodo: '',
    creado: '2026-10-01 10:00', creadoPor: 'Carmen', socio: '', idReserva: 'R', invitados: 0, validoHasta: '', enviada: '',
    ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '', cliente: 'X',
    anticipo: null, saldoDias: null, ...x } as unknown as Presupuesto);
  const lin = (presupuesto: string, precio: number) =>
    ({ presupuesto, concepto: 'Tradiciones', cantidad: 1, precio, personas: 0, descuento: 0, ivaIncluido: true } as unknown as LineaPresupuesto);
  const ps = [
    cot({ id: 'A', fecha: '2026-12-12' }),   // ganada en noviembre, evento en diciembre
    cot({ id: 'B', fecha: '2026-11-28' }),   // ganada en octubre, evento en noviembre
    cot({ id: 'C', fecha: '2026-11-07' }),   // ganada en noviembre, evento en noviembre, sin pagar
    cot({ id: 'D', estado: 'Enviada', idReserva: '', fecha: '2026-11-21' })
  ];
  const fila = (x: Record<string, unknown>) => ({ fecha: '2026-11-14', reservadaEl: '2026-11-01', origen: 'directo', ocupa: true,
    personas: 10, asistencia: '', faltaron: 0, monto: 0, pagado: 0, valorFinal: null, menus: [], ...x });
  const n = G.numerosDeGerencia({
    hoy: '2026-11-13', presupuestos: ps,
    ctx: { lineas: ['A', 'B', 'C', 'D'].map((id) => lin(id, 100000)), cobros: [{ presupuesto: 'A', monto: 100000 }, { presupuesto: 'B', monto: 100000 }],
      ganadaEl: { A: '2026-11-03', B: '2026-10-20', C: '2026-11-01' }, seguimiento: { seguimientoDias: 5, avisoEvento: 14 },
      condiciones: { anticipoPct: 30, saldoDias: 3 } },
    filas: [fila({}), fila({ fecha: '2026-11-15', personas: 30 }), fila({ fecha: '2026-11-08', asistencia: 'si' }),
      fila({ fecha: '2026-11-07', asistencia: 'no' }), fila({ fecha: '2026-11-01' })] as never,
    dias: [{ fecha: '2026-11-14', cupo: 50, abierto: true }, { fecha: '2026-11-15', cupo: 50, abierto: true }],
    equipo: [{ fecha: '2026-11-08', porPuesto: { Garzón: 50000 }, jornadas: {}, propina: 0, personas: 10, reservas: 1, ventas: 200000, ventasAnotadas: 0, reservasConValor: 0 },
      { fecha: '2026-10-25', porPuesto: { Garzón: 90000 }, jornadas: {}, propina: 0, personas: 10, reservas: 1, ventas: 100000, ventasAnotadas: 0, reservasConValor: 0 }]
  });
  ok(n.vendido.n === 2 && n.vendido.monto === 200000 && n.eventos.n === 2 && n.eventos.monto === 200000,
    'vendido en el mes va por el día en que se ganó; eventos del mes, por la fecha del evento; la mandada no cuenta');
  ok(n.porCobrar.monto === 100000 && n.porCobrar.atrasado === 100000, 'por cobrar: la deuda a hoy, con lo atrasado');
  ok(n.finde.dias.join() === '2026-11-14,2026-11-15' && n.finde.personas === 40 && n.finde.cupo === 100 && n.finde.pct === 40,
    'el fin de semana: personas reservadas contra el cupo de sus días abiertos');
  ok(n.noShow.marcadas === 2 && n.noShow.noVino === 1 && n.noShow.pct === 50 && n.noShow.sinMarcar === 1,
    'el no-show del mes: de las marcadas, y las sin marcar aparte');
  ok(n.equipo?.costo === 50000 && n.equipo.ventas === 200000 && n.equipo.pct === 25,
    'el equipo sobre las ventas: solo los días del mes');
  ok(G.numerosDeGerencia({ hoy: '2026-11-13', presupuestos: [], ctx: { lineas: [], cobros: [], ganadaEl: {},
    seguimiento: { seguimientoDias: 5, avisoEvento: 14 } }, filas: [], dias: [], equipo: null }).equipo === null,
    'quien no ve el informe no recibe el equipo');
}

{
  console.log('\nEl tablero por estado (2026-12-16)\n');
  const T = await import('./tablero.ts');
  const cot = (x: Record<string, unknown>) => ({ id: 'P', grupo: '', estado: 'Enviada', fecha: '2026-12-12', periodo: '',
    creado: '2026-11-01 10:00', creadoPor: 'Carmen', socio: '', idReserva: '', invitados: 30, validoHasta: '2026-12-01',
    enviada: '2026-11-05', ultimoSeguimiento: '', descuento: 0, tipoEvento: '', motivo: '', contratoEnviado: '', contrato: '',
    cliente: 'X', anticipo: null, saldoDias: null, historial: '', ...x } as unknown as Presupuesto);
  const hoy = '2026-11-13';
  ok(T.columnaDe(cot({ estado: 'Candidato' }), hoy) === 'candidato' && T.columnaDe(cot({ estado: 'Borrador' }), hoy) === 'borrador'
     && T.columnaDe(cot({}), hoy) === 'enviada' && T.columnaDe(cot({ estado: 'Negociación' }), hoy) === 'negociacion'
     && T.columnaDe(cot({ estado: 'Ganada', idReserva: 'R' }), hoy) === 'ganada',
    'cada estado va en su columna');
  ok(T.columnaDe(cot({ estado: 'Perdida' }), hoy) === null && T.columnaDe(cot({ fecha: '2026-11-01' }), hoy) === null,
    'las perdidas, y las que se cayeron solas al pasar el evento, no van en el tablero');
  ok(T.columnaDe(cot({ validoHasta: '2026-11-10' }), hoy) === 'enviada' && T.esVencida(cot({ validoHasta: '2026-11-10' }), hoy),
    'una vencida va en Mandadas, marcada');
  ok(T.diasEnEstado(cot({ historial: 'Borrador 2026-11-01 | Enviada 2026-11-03' }), hoy) === 10
     && T.diasEnEstado(cot({ historial: '' }), hoy) === 8,
    'los días en el estado: del historial, o del día de envío si es de antes');
  ok(T.avisoDeDias(6, 'enviada') === 'normal' && T.avisoDeDias(7, 'enviada') === 'ambar' && T.avisoDeDias(14, 'borrador') === 'rojo'
     && T.avisoDeDias(30, 'ganada') === 'normal' && T.avisoDeDias(null, 'enviada') === 'normal',
    'el aviso: ámbar desde 7 días, rojo desde 14; las ganadas no avisan');
  const m = T.queHaceMover;
  ok(m('enviada', 'negociacion').tipo === 'directo' && m('negociacion', 'enviada').tipo === 'directo',
    'Mandada ↔ Negociando cambia al tiro');
  ok(m('enviada', 'negociacion', { vencida: true }).tipo === 'abrir', 'una vencida se renueva antes de negociar');
  const ganar = m('negociacion', 'ganada');
  ok(ganar.tipo === 'abrir' && ganar.paso === 4 && m('borrador', 'enviada').tipo === 'abrir' && m('candidato', 'borrador').tipo === 'abrir',
    'ganar y mandar abren el Envío; un candidato abre sus productos');
  ok(m('ganada', 'enviada').tipo === 'abrir' && (m('ganada', 'borrador') as { paso: number }).paso === 5,
    'una ganada no se mueve: abre su contrato');
  ok(m('borrador', 'candidato').tipo === 'no' && m('borrador', 'negociacion').tipo === 'no' && m('negociacion', 'borrador').tipo === 'no',
    'no vuelve a candidato, no se negocia sin mandarla, y lo negociado no vuelve a borrador');
  ok(m('enviada', 'enviada').tipo === 'nada', 'soltarla en su misma columna no hace nada');
}

{
  console.log('\n🤖 Copiar prompt: una tarea o un comentario para Claude Code (2026-12-16)\n');
  const P = await import('./promptDesarrollo.ts');
  const T = await import('./tareas.ts');
  const CM = await import('./comentarios.ts');
  ok(P.puedeMandarADesarrollo('admin') && !P.puedeMandarADesarrollo('gerencia') && !P.puedeMandarADesarrollo('vendedor'),
    'solo el administrador copia el prompt y marca En desarrollo');
  const partes = P.partesDeTareaDeComentario('Un botón para bajar a Excel (para: agilidad) · 💬 de Juan Manuel Ortiz, en Reservas');
  ok(partes?.texto === 'Un botón para bajar a Excel' && partes.paraQue === 'agilidad' && partes.de === 'Juan Manuel Ortiz'
     && partes.donde === 'Reservas', 'una tarea que salió de un comentario se separa: texto, para qué, quién y dónde');
  ok(P.partesDeTareaDeComentario('Capacitar la parrilla') === null, 'una tarea escrita a mano no se toca');
  const nombre = (u: string) => ({ rkober: 'Rüdiger Kober' } as Record<string, string>)[u] ?? u;
  const deCom = P.piezaDeTarea({ id: 'T-1', de: 'Rüdiger Kober', plazo: '', creada: '2026-12-16 21:22',
    que: 'Descargar a Excel (para: agilidad) · 💬 de Juan Manuel Ortiz, en Reservas', conversacion: [] },
  { nombre, rolDe: () => 'Administrador', comentario: { id: 'C-9', nombre: 'Juan Manuel Ortiz', rol: 'Gerencia general', donde: 'Reservas', tipo: '💡 Idea' } });
  ok(deCom.que === 'Descargar a Excel' && deCom.comentario === 'C-9' && deCom.rol === 'Gerencia general' && deCom.tipo === '💡 Idea',
    'la tarea de un comentario va con el comentario: quién lo pidió es quien comentó, no quien la pasó');
  const igual = P.piezaDeTarea({ id: 'T-3', de: 'rkober', plazo: '', creada: '2026-12-16 21:22', conversacion: [],
    que: 'Descargar a Excel · 💬 de Juan Manuel Ortiz, en Reservas' },
  { nombre, rolDe: () => '', comentario: { id: 'C-9', nombre: 'Juan Manuel Ortiz', rol: 'Gerencia general', donde: 'Reservas', tipo: '',
    texto: 'Descargar a excel', para: 'Agilidad' } });
  const otra = P.piezaDeTarea({ id: 'T-4', de: 'rkober', plazo: '', creada: '2026-12-16 21:22', conversacion: [], que: 'Revisar el color del botón' },
  { nombre, rolDe: () => '', comentario: { id: 'C-8', nombre: 'Tere Mujica', rol: 'Vendedor', donde: 'Recepción', tipo: '',
    texto: 'Al marcar Llegó no cambia de color', para: '' } });
  ok(!igual.original && igual.paraQue === 'Agilidad' && otra.original === 'Al marcar Llegó no cambia de color'
     && P.armarPrompt([otra], { hoy: '2026-12-16', empresa: { id: 'lo-pirque', nombre: 'Brasas de Lo Pirque' } })
       .includes('   - El comentario decía: Al marcar Llegó no cambia de color'),
    'si la tarea se escribió con otras palabras, el comentario va también; si dice lo mismo, no se repite, y su para qué se usa');
  const aMano = P.piezaDeTarea({ id: 'T-2', de: 'rkober', que: 'Capacitar la parrilla', plazo: '2026-12-20', creada: '2026-12-01 02:16',
    conversacion: [{ quien: 'rkober', cuando: '2026-12-02 10:00', texto: '' }, { quien: 'rkober', cuando: '2026-12-02 11:00', texto: 'El jueves' }] },
  { nombre, rolDe: () => 'Administrador' });
  ok(aMano.de === 'Rüdiger Kober' && aMano.rol === 'Administrador' && aMano.hilo.length === 1 && aMano.hilo[0].texto === 'El jueves',
    'una tarea escrita a mano va con quien la mandó y su hilo, sin los renglones vacíos');
  const com = P.piezaDeComentario({ id: 'C-1', nombre: 'Tere Mujica', rol: 'Vendedor', donde: 'Cotizaciones', tipo: '🐞 Algo falla',
    texto: 'No se borra la opción', para: 'que sea editable', fecha: '2026-12-02 19:35', respuesta: '', respondidoPor: '', tarea: '' });
  ok(com.clase === 'comentario' && com.paraQue === 'que sea editable' && !com.hilo.length, 'un comentario va con su para qué');
  ok(P.cuantasEnPalabras([deCom]) === 'la tarea' && P.cuantasEnPalabras([deCom, aMano]) === 'las 2 tareas'
     && P.cuantasEnPalabras([com]) === 'el comentario de 💬' && P.cuantasEnPalabras([deCom, aMano, com]) === 'las 2 tareas y el comentario de 💬',
    'cuántas, en palabras');
  const una = P.armarPrompt([deCom], { hoy: '2026-12-16', empresa: { id: 'lo-pirque', nombre: 'Brasas de Lo Pirque' } });
  ok(una.startsWith('Trabajamos en Brasas de Lo Pirque (repo ayc-y-blp/aycyblp).') && una.includes('el 16-12-2026')
     && una.includes('La pidió Juan Manuel Ortiz (Gerencia general).') && una.includes('"BP BBDD Produccion"')
     && una.includes('1. **T-1** (comentario C-9, 💡 Idea, en Reservas) · de Juan Manuel Ortiz (Gerencia general) · 16-12-2026:')
     && una.includes('   > Descargar a Excel') && una.includes('   - Para qué: agilidad') && una.includes('Mira qué existe hoy en el código')
     && una.includes('## Al terminar') && una.includes('Un PR.'),
    'el prompt de una: el proyecto, quién la pidió, la planilla, la tarea con su comentario y el primer paso');
  const varias = P.armarPrompt([deCom, aMano, com], { hoy: '2026-12-16', empresa: { id: 'lo-pirque', nombre: 'Brasas de Lo Pirque' } });
  ok(varias.includes('resolver las 2 tareas y el comentario de 💬') && varias.includes('Las pidieron Juan Manuel Ortiz (Gerencia general), Rüdiger Kober (Administrador) y Tere Mujica (Vendedor).')
     && varias.includes('una sola pregunta de selección múltiple con el orden') && varias.includes('Un PR por tarea')
     && varias.includes('   - Plazo: 20-12-2026') && varias.includes('     - Rüdiger Kober, 02-12-2026: El jueves')
     && varias.includes('3. **C-1** (🐞 Algo falla, en Cotizaciones)'),
    'el prompt de varias: el orden primero, cada una con su plazo, su hilo y de dónde salió');
  const ayc = P.armarPrompt([com], { hoy: '2026-12-16', empresa: { id: 'asados-y-corderos', nombre: 'Asados y Corderos' } });
  ok(ayc.startsWith('Trabajamos en el panel de Asados y Corderos') && ayc.includes('"AyC BBDD Produccion"'),
    'desde el panel de Asados y Corderos, el prompt lo dice y nombra su planilla');
  ok(P.armarPrompt([], { hoy: '2026-12-16', empresa: { id: 'lo-pirque', nombre: '' } }) === '', 'sin nada elegido, no hay prompt');
  ok(P.diaDeMarca(P.marcaDesarrollo('2026-12-16 21:30', 'Rüdiger Kober')) === '2026-12-16' && P.diaDeMarca('') === '',
    'la marca guarda cuándo y quién, y de ahí sale el día');
  // La columna nueva, en las dos pestañas.
  const tarea = { id: 'T-3', creada: '2026-12-16 21:00', de: 'Rüdiger Kober', para: 'Rüdiger Kober', que: 'X', plazo: '' as const,
    enlace: '', estado: T.ESTADO_TAREA.pendiente, conversacion: [], cerradaPor: '', cerrada: '', tipo: 'tarea' as const, vistoPor: [],
    enDesarrollo: '2026-12-16 21:30 · Rüdiger Kober' };
  const leida = T.leerTareasDe([T.ENCABEZADO_TAREAS, T.filaTarea(T.ENCABEZADO_TAREAS, tarea)])[0];
  ok(leida.enDesarrollo === '2026-12-16 21:30 · Rüdiger Kober', 'la marca se guarda y se lee en Tareas');
  const vieja = T.leerTareasDe([T.ENCABEZADO_TAREAS.slice(0, 11), T.filaTarea(T.ENCABEZADO_TAREAS.slice(0, 11), tarea)])[0];
  ok(vieja.enDesarrollo === '', 'una pestaña sin la columna se lee sin marca');
  const enc = CM.ENCABEZADO_COMENTARIOS;
  const fila = CM.filaDeComentario(enc, { id: 'C-2', fecha: '', rol: '', nombre: 'Ana', tipo: '', donde: '', texto: 'Hola', para: '',
    estado: 'En curso', prioridad: '', respuesta: '', resuelto: '', respondidoPor: '', vista: '', tarea: '', enDesarrollo: '2026-12-16 21:30 · R' });
  ok(CM.leerComentariosDe([enc, fila])[0].enDesarrollo === '2026-12-16 21:30 · R', 'la marca se guarda y se lee en Comentarios');
  const sinMarca = CM.filaDeComentario(enc, { id: 'C-3', fecha: '', rol: '', nombre: 'Ana', tipo: '', donde: '', texto: 'Hola', para: '',
    estado: 'Nuevo', prioridad: '', respuesta: '', resuelto: '', respondidoPor: '', vista: '', tarea: '' });
  ok(sinMarca.every((v) => typeof v === 'string'), 'un comentario de antes, sin la marca, no deja celdas indefinidas');
}

/* ---------- Descargar a Excel (2026-12-17) ---------- */
{
  const W = await import('./xlsxEscribir.ts');
  const XL = await import('./xlsx.ts');
  const E = await import('./exportar.ts');
  ok(W.crc32(new TextEncoder().encode('123456789')) === 0xcbf43926, 'el CRC32 del zip es el estándar');
  ok(W.letraDeColumna(0) === 'A' && W.letraDeColumna(25) === 'Z' && W.letraDeColumna(26) === 'AA' && W.letraDeColumna(701) === 'ZZ',
     'las columnas se nombran como Excel');
  ok(!/[\[\]:*?\/\\]/.test(W.nombreDeHoja('Cotizaciones: [2026]/12?')) && W.nombreDeHoja('Cotizaciones: [2026]/12?').startsWith('Cotizaciones') && W.nombreDeHoja('x'.repeat(40)).length === 31,
     'el nombre de la hoja no lleva lo prohibido ni pasa de 31');
  const enc = ['Nombre', 'Teléfono', 'Monto', 'Nota'];
  const filas = [
    ['Pérez; "Juan"', '+56912345678', 44000, 'línea 1\nlínea 2 <b> & más'],
    ['=SUMA(A1)', '-5', 0, '@usuario'],
    ['Ñandú', '', '', null]
  ];
  const libro = W.aXlsx('Prueba', enc, filas);
  const hojas = await XL.leerXlsx(libro);
  const h = hojas['Prueba'];
  ok(Object.keys(hojas).join() === 'Prueba', 'el libro trae su hoja con el nombre pedido');
  ok(h[0].join('|') === enc.join('|'), 'el encabezado vuelve igual');
  ok(h[1].join('|') === 'Pérez; "Juan"|+56912345678|44000|línea 1\nlínea 2 <b> & más',
     'tildes, comillas, saltos de línea, <, & y un teléfono con + se leen de vuelta tal cual');
  ok(h[2][0] === '=SUMA(A1)' && h[2][1] === '-5' && h[2][3] === '@usuario',
     'lo que empieza con = - @ queda como texto, no como fórmula');
  ok(h[3].join('|').replace(/\|+$/, '') === 'Ñandú', 'lo vacío y nulo quedan en blanco');
  const xmlHoja = new TextDecoder().decode(libro);
  ok(/<c r="C2" t="n"|<c r="C2"><v>44000<\/v>/.test(xmlHoja) || xmlHoja.includes('<v>44000</v>'), 'la plata va como número, no como texto');
  ok(libro[0] === 0x50 && libro[1] === 0x4b, 'es un zip (PK)');
  let tapado = '';
  try { await XL.leerXlsx(new Uint8Array(libro.slice(0, 40))); } catch (e) { tapado = (e as Error).message; }
  ok(tapado === XL.NO_ES_XLSX, 'un archivo cortado no se lee como Excel');
  const grande = W.aXlsx('Grande', ['n'], Array.from({ length: 3000 }, (_, i) => [i]));
  ok((await XL.leerXlsx(grande))['Grande'].length === 3001, 'una base de miles de filas va entera');

  ok(E.nombreDeArchivo('Cotizaciones', '2026-12') === 'cotizaciones-2026-12.xlsx'
     && E.nombreDeArchivo('Página del día', '2026-12-05') === 'pagina-del-dia-2026-12-05.xlsx'
     && E.nombreDeArchivo('Clientes', '') === 'clientes.xlsx', 'el archivo dice qué es y de cuándo');

  const cot = { id: 'PRE-1700000123456', fecha: '2026-12-20', cliente: 'Ana Soto', empresaCliente: 'Soto SpA', email: 'a@x.cl', telefono: '+56 9 1',
    estado: 'Enviada', validoHasta: '2026-12-30', periodo: '', tipoEvento: 'Matrimonio', invitados: 40, creadoPor: 'Cris', creado: '2026-12-01 10:00', origen: '', socio: '' } as unknown as import('./presupuestos.ts').Presupuesto;
  const ctx = { hoy: '2026-12-17', lineas: [{ presupuesto: 'PRE-1700000123456', concepto: 'Menú', cantidad: 40, precio: 50000, personas: 40 }] as never[], cobros: [] };
  const tc = E.tablaCotizaciones([cot], ctx, (id) => id);
  ok(tc.filas.length === 1 && tc.filas[0].length === tc.encabezado.length, 'cada fila de cotizaciones calza con su encabezado');
  ok(tc.filas[0][0] === '123456' && tc.filas[0][4] === 'Ana Soto' && tc.filas[0][5] === 'Soto SpA' && typeof tc.filas[0][10] === 'number',
     'cotizaciones: folio, cliente, empresa y el total como número');
  const taparReserva = { fecha: '2026-12-20', id: 'MANUAL-1', nombre: 'Luis', email: '', telefono: '+56 9 ••• 4321', menu: 'Tradiciones', personas: 4, monto: 176000,
    tipoPago: '', estadoPago: 'paid', notaPago: '', asistencia: '', anotadaPor: 'Fer' } as unknown as import('./tipos.ts').Reserva;
  const tr = E.tablaReservas([taparReserva]);
  ok(tr.filas[0].length === tr.encabezado.length && tr.filas[0][4] === '+56 9 ••• 4321',
     'un teléfono tapado por el servidor baja tapado');
  const tcl = E.tablaClientes([{ id: 'C-0001', nombre: 'Ana', empresa: '', rut: '', domicilio: '', giro: '', telefono: '1', correo: '', notas: '', creadoPor: 'x', creado: '2026-12-01 9:00', fila: 2 }], () => 3);
  ok(tcl.filas[0].length === tcl.encabezado.length && tcl.filas[0][8] === 3, 'clientes: cada fila calza y cuenta sus cotizaciones');

  const A = await import('./auth.ts');
  ok(A.puede(A.ROL.gerencia, 'exportar') && A.puede(A.ROL.pagos, 'exportar') && A.puede(A.ROL.admin, 'exportar'),
     'gerencia, pagos y administrador descargan');
  ok(!A.puede(A.ROL.encargado, 'exportar') && !A.puede(A.ROL.operaciones, 'exportar') && !A.puede(A.ROL.vendedor, 'exportar')
     && !A.puede(A.ROL.anfitrion, 'exportar'), 'el encargado, operaciones, el vendedor y la anfitriona no');
}

/* ---------- Cada quien actualiza sus datos desde su link (2026-12-17) ---------- */
{
  const D = await import('./datosPropios.ts');
  const B = await import('./banco.ts');
  const P = await import('./plata.ts');
  const ficha = { nombre: 'Ana', telefono: '+56 9 1111 2222', pagoJornada: 30000, token: 'tok', porConfirmar: '',
    banco: { ...B.bancoVacio(), banco: 'BancoEstado', numero: '12345678', tipo: 'Cuenta vista', rut: '11111111-1' } };
  const ok1 = D.limpiarDatosPropios({ telefono: '912345678', numero: '0012-3456 78', rut: '12.345.678-5', tipo: 'Cuenta corriente',
    correo: ' ANA@Mail.CL ', nombre: 'Otra', pagoJornada: '99999', token: 'robado', banco: 'Banco de Chile' });
  ok(ok1.ok && ok1.datos.telefono === '+56 9 1234 5678' && ok1.datos.numero === '001234567' + '8' && ok1.datos.correo === 'ana@mail.cl'
     && ok1.datos.rut === '12345678-5' && ok1.datos.banco === 'Banco de Chile', 'limpia teléfono, cuenta, RUT y correo');
  ok(ok1.ok && !('nombre' in ok1.datos) && !('pagoJornada' in ok1.datos) && !('token' in ok1.datos), 'un campo de más no pasa: la lista es cerrada');
  const nueva = D.aplicarDatosPropios(ficha, ok1.ok ? ok1.datos : {});
  ok(nueva.nombre === 'Ana' && nueva.pagoJornada === 30000 && nueva.token === 'tok' && nueva.banco.banco === 'Banco de Chile'
     && nueva.telefono === '+56 9 1234 5678', 'aplicar cambia solo contacto y banco');
  const vacios = D.limpiarDatosPropios({ telefono: '', numero: '', banco: '' });
  ok(vacios.ok && Object.keys(vacios.datos).length === 0 && D.aplicarDatosPropios(ficha, vacios.ok ? vacios.datos : {}).banco.numero === '12345678',
     'un campo vacío no borra lo que había');
  ok(!D.limpiarDatosPropios({ rut: '12.345.678-9' }).ok, 'un RUT con el dígito malo se rechaza');
  ok(!D.limpiarDatosPropios({ correo: 'ana@' }).ok && !D.limpiarDatosPropios({ numero: 'abc' }).ok && !D.limpiarDatosPropios({ tipo: 'Cuenta inventada' }).ok,
     'correo, número y tipo malos se rechazan con palabras');
  ok(D.camposQueCambian(D.datosDe(ficha), { numero: '12345678', banco: 'Banco de Chile', telefono: '+56 9 1111 2222' }).join() === 'banco',
     'solo cuenta como cambiado lo que de verdad cambia');
  const m1 = D.marcaDatosPropios('', 'Ana', '2026-12-17 14:20');
  ok(m1 === '2026-12-17 14:20 · Ana · datos cambiados por él (1 hoy)', 'la marca dice cuándo, quién y cuántas veces hoy');
  ok(P.pendienteDePlata(m1)?.firma === 'datos cambiados por él (1 hoy)', 'queda pendiente: no está entre lo que no se confirma');
  const m2 = D.marcaDatosPropios(m1, 'Ana', '2026-12-17 15:00');
  ok(D.cambiosDeHoy(m2, '2026-12-17') === 2 && D.cambiosDeHoy(m2, '2026-12-18') === 0, 'cuenta los cambios del día y se reinicia al otro');
  const conTarifa = D.marcaDatosPropios('2026-12-16 10:00 · Cris · hora extra', 'Ana', '2026-12-17 14:20');
  ok(P.pendienteDePlata(conTarifa)?.firma === 'hora extra, datos cambiados por él (1 hoy)', 'lo que ya estaba por confirmar se conserva');
  ok(D.numeroTapado('12345678') === '••••5678' && D.numeroTapado('123') === '123' && D.numeroTapado('') === '', 'el número se tapa salvo los últimos 4');
}

console.log('\nlos avisos al celular (2026-12-18)');
{
  const A = await import('./avisosCelular.ts');
  const Pr = await import('./produccion.ts');
  const bien = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: 'p'.repeat(87), auth: 'a'.repeat(22) } };
  const l = A.limpiarSuscripcion(bien);
  ok(!('error' in l) && l.endpoint === bien.endpoint, 'una suscripción de Chrome pasa');
  ok('error' in A.limpiarSuscripcion({ ...bien, endpoint: 'https://ejemplo.cl/robar' }), 'una dirección que no es de un servicio de avisos no pasa');
  ok('error' in A.limpiarSuscripcion({ ...bien, endpoint: 'http://fcm.googleapis.com/x' }), 'sin https no pasa');
  ok('error' in A.limpiarSuscripcion({ endpoint: bien.endpoint, keys: { p256dh: '', auth: 'x' } }), 'sin las dos claves no pasa');
  ok(!('error' in A.limpiarSuscripcion({ ...bien, endpoint: 'https://web.push.apple.com/QGx' })), 'la de un iPhone pasa');
  const enc = ['Desde', 'Cuenta', 'Dirección', 'Clave p256dh', 'Clave auth', 'Aparato'];
  const fila = A.filaSuscripcion({ usuario: 'Carmen', endpoint: 'e1', p256dh: 'p', auth: 'a', aparato: 'iPhone · Safari', desde: '2026-12-18 10:00' }, enc);
  const leidas = A.leerSuscripcionesDe([enc, fila, ['', 'Tere', 'e2', 'p', 'a', ''], ['', 'Tere', 'e2', 'p', 'a', ''], ['', '', 'e3', 'p', 'a', '']]);
  ok(leidas.length === 3 && leidas[0].usuario === 'Carmen' && leidas[0].fila === 2 && leidas[0].aparato === 'iPhone · Safari',
     'la fila se escribe y se lee en el orden del encabezado que tenga la pestaña');
  ok(A.suscripcionesDe(leidas, ['tere']).length === 1 && A.suscripcionesDe(leidas, ['Nadie']).length === 0,
     'a una cuenta le llega a cada aparato una vez, sin mayúsculas');
  ok(A.nombreDelAparato('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit Version/17.0 Mobile Safari/604.1') === 'iPhone · Safari'
     && A.nombreDelAparato('Mozilla/5.0 (Linux; Android 14) AppleWebKit Chrome/120 Mobile Safari/537.36') === 'Android · Chrome',
     'el aparato se dice corto');
  const aviso = A.avisoDeCotizacionDelSitio({ id: 'PRE-1', folio: '123', cliente: 'Camila Rojas', empresa: 'Acme', promo: 'Gran Premio',
    fecha: '2026-12-23', personas: 30, telefono: '9 1234 5678', vendedor: 'Carmen Barros', empresaMensajes: 'Brasas de Lo Pirque' }, () => 'miércoles 23 de diciembre')!;
  ok(aviso.url === '/presupuestos?abrir=PRE-1' && aviso.cuerpo.includes('Camila Rojas · Acme') && aviso.cuerpo.includes('30 personas'),
     'el aviso dice quién, qué y cuándo, y abre la cotización');
  ok(aviso.acciones?.length === 2 && aviso.acciones[0].accion === 'whatsapp' && aviso.acciones[0].url.startsWith('https://wa.me/56912345678?text=')
     && decodeURIComponent(aviso.acciones[0].url).includes('Hola Camila, te escribe Carmen de Brasas de Lo Pirque. Te escribo por la cotización N° 123')
     && aviso.acciones[1].accion === 'ver' && aviso.acciones[1].url === aviso.url,
     'dos botones: WhatsApp al cliente con el saludo firmado, y ver la cotización');
  const sinCel = A.avisoDeCotizacionDelSitio({ id: 'PRE-2', folio: '9', cliente: 'X', telefono: '22 123 4567' }, (f) => f)!;
  ok(sinCel.acciones?.length === 1 && sinCel.acciones[0].accion === 'ver', 'sin un celular, solo *Ver la cotización*');
  ok(A.yaNoSirve(410) && A.yaNoSirve(404) && !A.yaNoSirve(500), 'una suscripción que el servicio da por muerta se borra; un error, no');
  ok(Pr.PROPIAS_DE_CADA_PLANILLA.includes(A.HOJA_AVISOS_CELULAR) && Pr.PROPIAS_DE_CADA_PLANILLA.includes(A.HOJA_LLAVES_AVISOS)
     && !Pr.SE_VACIAN.some((p) => p.hoja === A.HOJA_AVISOS_CELULAR) && !Pr.SE_CONSERVAN.some((p) => p.hoja === A.HOJA_AVISOS_CELULAR),
     'las pestañas de los avisos no se vacían ni se copian a la prueba');
}


// Los tipos de aviso al celular y los avisos automáticos (2026-12-18).
{
  const T = await import('./tiposAviso.ts');
  const A = await import('./avisosCelular.ts');
  const P = await import('./avisosProgramados.ts');
  const Pr = await import('./produccion.ts');
  ok(T.rellenar('{dia} · {personas}', { personas: '30 personas' }) === '30 personas'
     && T.rellenar('{cliente}\n{promocion}\n{dia}', { cliente: 'Camila' }) === 'Camila',
     'un hueco vacío no deja un renglón vacío ni un punto colgando');
  const igual = T.limpiarAjuste('pago', { titulo: '💵 Se te pagó', texto: 'Se te pagó {que} de {periodo}: {monto}.' });
  ok(!('error' in igual) && igual.titulo === '' && igual.texto === '', 'el texto igual al predeterminado se guarda en blanco');
  ok('error' in T.limpiarAjuste('boleta', { dia: 31 }), 'el día del mes va del 1 al 28');
  const ajustes = T.leerAjustesAvisosDe(T.filasAjustes({ pago: { clave: 'pago', encendido: false, titulo: '', texto: 'Pagado: {monto}', dia: 0 } }));
  ok(ajustes.pago?.encendido === false && ajustes.pago.texto === 'Pagado: {monto}' && ajustes.turno?.encendido === true,
     'los ajustes se guardan y se leen; lo no tocado queda encendido');
  ok(T.armarAviso(ajustes, 'pago', { monto: '$1' }, { url: '/' }) === null, 'un aviso apagado no se manda');
  const conTexto = T.armarAviso({ pago: { ...ajustes.pago!, encendido: true } }, 'pago', { monto: '$5.000' }, { url: '/', enElLink: '' });
  ok(conTexto?.cuerpo === 'Pagado: $5.000' && conTexto.titulo === '💵 Se te pagó' && conTexto.enElLink === '', 'el texto editado manda, y el título en blanco es el de siempre');
  const pagos = T.avisosDePagos([
    { quien: 'Luis Pérez', concepto: 'Sueldo', desde: '2026-12-07', hasta: '2026-12-13', monto: 185000 },
    { quien: 'luis pérez', concepto: 'Propina', desde: '2026-12-07', hasta: '2026-12-13', monto: 20000 },
    { quien: 'Paz', concepto: 'Servicio', desde: '2026-11-01', hasta: '2026-11-30', monto: 90000 },
    { quien: 'Ana', concepto: 'Sueldo', desde: '2026-12-07', hasta: '2026-12-13', monto: -5000 }]);
  ok(pagos.length === 2 && pagos[0].valores.que === 'tu sueldo y tu propina' && pagos[0].valores.monto === '$205.000'
     && pagos[0].valores.periodo === 'del 7 al 13 de diciembre' && pagos[1].valores.periodo === 'noviembre',
     'un aviso por persona con la suma; un mes entero se dice por su nombre; una corrección no avisa');
  ok(T.destinosDePersona('Luis').join() === 'Luis,equipo:Luis,extra:Luis,socio:Luis', 'a quien se le paga, por cuenta o por link');
  const lib = T.destinosDeLibreta('rol:pagos|equipo:Luis|grupo:extras', {
    personas: [{ nombre: 'Tere', rol: 'pagos' }, { nombre: 'Jorge', rol: 'vendedor' }], equipo: ['Luis', 'Ana'], extras: ['Paz'], de: 'Tere' });
  ok([...lib].sort().join() === 'equipo:Luis,extra:Paz', 'la libreta: a su rol, sus personas y sus grupos, sin quien la mandó');
  ok(T.destinosDeLibreta('todos', { personas: [{ nombre: 'Tere', rol: 'pagos' }, { nombre: 'Jorge', rol: 'vendedor' }], equipo: [], extras: [], de: 'Jorge' }).join() === 'Tere',
     'a todos: las cuentas, sin quien lo mandó');
  const aviso = { titulo: 'x', cuerpo: 'y', url: '/', enElLink: '#libreta', acciones: [{ accion: 'ver' as const, titulo: 'Ver', url: '/' }] };
  ok(A.avisoPara(aviso, { abre: '/mi/abc' }).url === '/mi/abc#libreta' && !A.avisoPara(aviso, { abre: '/mi/abc' }).acciones
     && A.avisoPara(aviso, { abre: '' }).url === '/', 'en el link, el aviso abre su link y sin los botones del panel');
  const turnos = P.avisosDeTurno({ hoy: '2026-12-11' as never, hora: '13:00', equipo: ['Luis', 'Ana'], colaboradores: ['Paz'],
    turnos: [{ fecha: '2026-12-12' as never, trabajador: 'Luis', puesto: 'Garzón', asistencia: '' },
      { fecha: '2026-12-12' as never, trabajador: 'Ana', puesto: 'Barra', asistencia: 'No' },
      { fecha: '2026-12-13' as never, trabajador: 'Luis', puesto: 'Garzón', asistencia: '' }],
    extras: [{ fecha: '2026-12-12' as never, colaborador: 'Paz', actividad: 'Pintacaritas', estado: '' }] });
  ok(turnos.length === 2 && turnos[0].destinos[0] === 'equipo:Luis' && turnos[0].valores.puesto === 'Garzón'
     && turnos[0].valores.dia.startsWith('Sábado') && turnos[1].destinos[0] === 'extra:Paz',
     'mañana trabajas: equipo y extras de mañana, sin quien ya dijo que no');
  ok(P.mesAnterior('2027-01-01' as never).desde === '2026-12-01' && P.mesAnterior('2026-03-05' as never).hasta === '2026-02-28', 'el mes anterior');
  ok(Pr.PROPIAS_DE_CADA_PLANILLA.includes(T.HOJA_AVISOS_CONFIG) && !Pr.SE_VACIAN.some((x) => x.hoja === T.HOJA_AVISOS_CONFIG),
     'la configuración de los avisos no se vacía ni se copia a la prueba');
}

// Las estadísticas de Mi panel (2026-12-18, `tableroGerencia.ts`).
{
  const G = await import('./tableroGerencia.ts');
  const m = G.doceMeses('2026-02');
  ok(m.length === 12 && m[0] === '2025-03' && m[11] === '2026-02', 'doce meses que terminan en el del periodo, cruzando el año');
  const r = G.resultadoPorMes(['2026-11'], [
    { fecha: '2026-11-14', ventas: 500000, porPuesto: {} },
    { fecha: '2026-10-31', ventas: 999999, porPuesto: {} }
  ] as never, { '2026-11': 20000 });
  ok(r[0].ingresos === 500000 && r[0].comisiones === 20000 && r[0].margen === 500000 - r[0].equipo - 20000,
    'el resultado del mes suma solo sus días y resta equipo y comisiones');
  const fila = (vendedor: string, cot: number) => ({ vendedor, cotizado: { monto: cot, n: 1 }, ganado: { monto: 0, n: 0 }, tasa: null, perdidas: 0, porCobrar: 0, atrasado: 0 });
  const rk = G.rankingDelPeriodo([fila('Ana', 100), fila('Beto', 0)],
    [{ creadoPor: 'Carla' }, { creadoPor: 'Carla' }, { creadoPor: 'Ana' }] as never, (p) => (p as { creadoPor: string }).creadoPor === 'Carla' ? 300 : 50);
  ok(rk.map((f) => f.vendedor).join() === 'Carla,Ana' && rk[0].ganado.monto === 600 && rk[0].ganado.n === 2,
    'el ranking cuenta lo ganado en el periodo aunque se haya cotizado antes, y deja fuera a quien no tiene nada');
}


// Las ventas de Fudo del mes, en Drive cada noche (2026-12-23, `fudoMes.ts`).
{
  const FM = await import('./fudoMes.ts');
  const X = await import('./xlsxEscribir.ts');
  const { leerXlsx } = await import('./xlsx.ts');
  ok(FM.otroMes('2026-12', 1) === '2027-01' && FM.otroMes('2026-01', -1) === '2025-12', 'el mes siguiente y el anterior, cruzando el año');
  ok(FM.mesesARehacer('2026-12-23').join() === '2026-12' && FM.mesesARehacer('2027-01-05').join() === '2026-12,2027-01'
     && FM.mesesARehacer('2027-01-06').join() === '2027-01', 'los primeros cinco días se rehace también el mes anterior');
  const rango = FM.rangoDelMes('2026-12');
  ok(rango.desde === '2026-12-01T00:00:00Z' && rango.hasta === '2027-01-01T06:00:00Z', 'el rango pedido sobra de los dos lados, sin milésimas');
  ok(FM.horaChile('2026-11-29T18:46:48.139Z') === '2026-11-29 15:46:48' && FM.horaChile('') === '', 'la hora de Chile del exporte');
  ok(FM.esMes('2026-12') && !FM.esMes('2026-13') && !FM.esMes('2026-1'), 'el mes va como AAAA-MM');
  ok(FM.nombreDelArchivo('2026-12') === 'Fudo 2026-12.xlsx', 'un archivo por mes, con el nombre que busca el informe');

  const r = (type: string, id: string, attributes: Record<string, unknown> = {}, relationships: Record<string, unknown> = {}) =>
    ({ type, id, attributes, relationships });
  const uno = (type: string, id: string) => ({ data: { type, id } });
  const varios = (type: string, ids: string[]) => ({ data: ids.map((id) => ({ type, id })) });
  const paginas = [{
    data: [
      r('Sale', '5570', { createdAt: '2026-11-29T18:46:48Z', closedAt: '2026-11-29T21:32:06Z', people: 4, total: 211100,
        saleType: 'EAT-IN', saleState: 'CLOSED', comment: 'Cumpleaños', customerName: '' },
        { table: uno('Table', 't14'), waiter: uno('User', 'u1'), items: varios('Item', ['i1', 'i2', 'i3', 'i4']),
          payments: varios('Payment', ['p1', 'p2', 'p3']), discounts: varios('Discount', ['d1']), tips: varios('Tip', ['tp1']) }),
      // Las 23:30 del 30 de noviembre en Chile ya es diciembre en UTC: va en noviembre.
      r('Sale', '5571', { createdAt: '2026-12-01T02:30:00Z', people: 1, total: 7000, saleType: 'TAKEAWAY', saleState: 'CANCELED' }),
      // Las 22:00 del 31 de octubre en Chile: es de octubre, no va.
      r('Sale', '5400', { createdAt: '2026-11-01T01:00:00Z', total: 1000, saleType: 'EAT-IN', saleState: 'CLOSED' })
    ],
    included: [
      r('Table', 't14', { number: 14 }, { room: uno('Room', 'r1') }), r('Room', 'r1', { name: 'Salón' }), r('User', 'u1', { name: 'Javiera' }),
      r('Item', 'i1', { createdAt: '2026-11-29T18:47:00Z', quantity: 2, price: 44000, canceled: false }, { product: uno('Product', 'pr1'), subitems: varios('Item', ['i3']), createdBy: uno('User', 'u1') }),
      r('Item', 'i2', { quantity: 1, price: 6000, canceled: true, cancellationReason: 'ERROR', cancellationComment: 'doble' }, { product: uno('Product', 'pr2') }),
      r('Item', 'i3', { quantity: 1, price: 0 }, { product: uno('Product', 'pr3') }),
      r('Item', 'i4', { quantity: 1, price: 5000 }, { product: uno('Product', 'pr4') }),
      r('Product', 'pr1', { name: 'TRADICIONES' }, { productCategory: uno('ProductCategory', 'c1') }), r('ProductCategory', 'c1', { name: 'Menu' }),
      r('Product', 'pr2', { name: 'PISCO SOUR' }), r('Product', 'pr3', { name: 'TAPABARRIGA 150G' }), r('Product', 'pr4', { name: 'JUGO' }),
      r('Payment', 'p1', { amount: 88000, createdAt: '2026-11-29T21:30:00Z' }, { paymentMethod: uno('PaymentMethod', 'm1') }),
      r('Payment', 'p2', { amount: 123100, createdAt: '2026-11-29T21:31:00Z' }, { paymentMethod: uno('PaymentMethod', 'm2') }),
      r('Payment', 'p3', { amount: 5000, canceled: true }, { paymentMethod: uno('PaymentMethod', 'm3') }),
      r('PaymentMethod', 'm1', { name: 'Shopify' }), r('PaymentMethod', 'm2', { name: 'Tarj. bancaria' }), r('PaymentMethod', 'm3', { name: 'Efectivo' }),
      r('Discount', 'd1', { amount: 18075, percentage: 15, canceled: true }), r('Tip', 'tp1', { amount: 21110, canceled: false })
    ]
  }, { data: [r('Sale', '5570', { createdAt: '2026-11-29T18:46:48Z' })], included: [] }];
  const { hojas, resumen } = FM.hojasDelMes(paginas as never, '2026-11');
  const hoja = (n: string) => hojas.find((h) => h.nombre === n)!;
  const ventas = hoja('Ventas');
  const col = (h: string, fila: unknown[], c: string) => fila[(FM.COLUMNAS as Record<string, string[]>)[h].indexOf(c)];
  ok(ventas.filas.length === 2 && ventas.filas.map((f) => col('Ventas', f, 'Id')).join() === '5570,5571',
     'van las ventas del mes en Chile, una vez cada una aunque se repita en otra página');
  const v = ventas.filas[0];
  ok(col('Ventas', v, 'Fecha') === '2026-11-29' && col('Ventas', v, 'Creación') === '2026-11-29 15:46:48'
     && col('Ventas', v, 'Estado') === 'Cerrada' && col('Ventas', v, 'Mesa') === 14 && col('Ventas', v, 'Sala') === 'Salón'
     && col('Ventas', v, 'Camarero / Repartidor') === 'Javiera' && col('Ventas', v, 'Tipo de Venta') === 'Local',
     'la venta con las palabras y la hora del exporte de Fudo');
  ok(col('Ventas', v, 'Medio de Pago') === 'Shopify-Tarj. bancaria', 'los medios de pago juntos, sin el anulado, en orden');
  ok(col('Ventas', ventas.filas[1], 'Tipo de Venta') === 'Mostrador' && col('Ventas', ventas.filas[1], 'Estado') === 'Cancelada'
     && col('Ventas', ventas.filas[1], 'Fecha') === '2026-11-30', 'el mostrador y la cancelada, con su día de Chile');
  ok(JSON.stringify(ventas.antes) === JSON.stringify([['Desde', '01/11/2026 00:00'], ['Hasta', '01/12/2026 00:00'], []]),
     'Desde y Hasta arriba del encabezado, como el exporte de Fudo');
  const ad = hoja('Adiciones').filas;
  ok(ad.length === 4 && ad.some((f) => col('Adiciones', f, 'Producto') === 'TAPABARRIGA 150G'),
     'un ítem que otro nombra en subitems también es adición, como en el exporte de Fudo');
  ok(col('Adiciones', ad[0], 'Categoría') === 'Menu' && col('Adiciones', ad[0], 'Cantidad') === 2 && col('Adiciones', ad[0], 'Precio') === 44000
     && col('Adiciones', ad[0], 'Creada por') === 'Javiera' && col('Adiciones', ad[0], 'Cancelada') === 'No',
     'la adición con su categoría, cuántos, el precio de uno y quién la cargó');
  ok(col('Adiciones', ad[1], 'Cancelada') === 'Si' && col('Adiciones', ad[1], 'Motivo de cancelación') === 'Error de registro'
     && col('Adiciones', ad[1], 'Comentario de cancelación') === 'doble', 'la anulada, con el motivo en palabras de Fudo');
  ok(hoja('Pagos').filas.length === 3 && col('Pagos', hoja('Pagos').filas[2], 'Cancelado') === 'Si', 'los pagos, también el anulado, marcado');
  ok(col('Descuentos', hoja('Descuentos').filas[0], 'Valor') === 18075 && col('Descuentos', hoja('Descuentos').filas[0], 'Cancelado') === 'Si',
     'el descuento con su valor y si se anuló');
  ok(col('Propinas', hoja('Propinas').filas[0], 'Valor') === 21110, 'la propina de la venta');
  ok(resumen.ventas === 2 && resumen.total === 211100 && resumen.adiciones === 4 && resumen.sinCategoria === 2
     && resumen.canceladas === 1 && resumen.sinDatos === 0,
     'el resumen: la cancelada no suma, y avisa de las adiciones sin categoría');
  const cojo = FM.hojasDelMes([{ data: [r('Sale', '9', { createdAt: '2026-11-29T18:00:00Z' }, { items: varios('Item', ['x1', 'x2']) })],
    included: [r('Item', 'x1', { quantity: 1, price: 1 })] }] as never, '2026-11');
  ok(cojo.resumen.sinDatos === 1 && cojo.resumen.adiciones === 1 && JSON.stringify(cojo.porVenta) === '{"9":[1,0]}',
     'avisa de un ítem que la venta nombra y Fudo no mandó, y cuenta por venta');

  const libro = await leerXlsx(X.aXlsxLibro(hojas));
  ok(Object.keys(libro).join() === 'Ventas,Adiciones,Pagos,Descuentos,Propinas', 'el libro trae las cinco hojas en orden');
  ok(libro.Ventas[0][0] === 'Desde' && libro.Ventas[3][0] === 'Id' && libro.Ventas[4][0] === '5570' && libro.Adiciones[0][2] === 'Producto',
     'el encabezado de Ventas va en la cuarta fila, y el de las demás en la primera');
  const dos = await leerXlsx(X.aXlsxLibro([{ nombre: 'A', encabezado: ['x'], filas: [] }, { nombre: 'a', encabezado: ['y'], filas: [] }]));
  ok(Object.keys(dos).join() === 'A,a 2', 'dos hojas con el mismo nombre se numeran');
  const una = await leerXlsx(X.aXlsx('Lista', ['N°', 'Nombre'], [[1, '+56 9']]));
  ok(una.Lista[1][1] === '+56 9', 'el libro de una hoja sigue igual');
}

/* ---------- Reservas unidas (2026-12-26, `lib/unidas.ts`) ---------- */
{
  const U = await import('./unidas.ts');
  const FVU = await import('./fudoVentas.ts');
  const u = (id: string, x: object = {}) => ({ id, fecha: '2026-11-13', nombre: 'Olivia Zamora', telefono: '', unidaCon: '', asistencia: 'Sí',
    estadoPago: 'paid', monto: 0, abonado: null, valorFinal: null, cobroCerrado: '', cobroLocal: '', comprobanteCobro: '', ventasFudo: '', ...x });
  const a = u('A', { unidaCon: 'A', monto: 176000 }), b = u('B', { unidaCon: 'A', monto: 44000 }), c = u('C', { nombre: 'Beto Ruiz' });
  ok(U.unidasCon(a as never, [a, b, c] as never[]).length === 2 && U.unidasCon(c as never, [a, b, c] as never[]).length === 1, 'las unidas van juntas y la suelta, sola');
  ok(U.unidasCon(a as never, [a, { ...b, fecha: '2026-11-14' }] as never[]).length === 1, 'una que se cambió de día deja el grupo sola');
  ok(U.unidasCon(a as never, [a, { ...b, estadoPago: 'cancelled' }] as never[]).length === 1, 'y una cancelada también');
  ok(U.enTarjetas([c, a, b]).map((g) => g.length).join() === '1,2', 'un grupo es una sola tarjeta');
  ok(U.enTarjetas([b], [a, b, c])[0].length === 2, 'con un filtro sale el grupo entero');

  const s1 = u('1', { telefono: '+56 9 7345 1190' }), s2 = u('2', { nombre: 'OLIVIA  Zamorá' }), s3 = u('3', { nombre: 'Otro Nombre', telefono: '973451190' });
  ok(U.parecidas(s1, [s1, s2, s3, c]).map((x) => x.id).join() === '2,3', 'sugiere por el nombre completo o el teléfono');
  ok(!U.parecidas(u('4', { nombre: 'Camila' }), [u('5', { nombre: 'Camila' })]).length, 'un solo nombre no alcanza para sugerir');
  ok(!U.parecidas(u('6', { nombre: 'X Y', telefono: '···· 1190' }), [u('7', { nombre: 'Z W', telefono: '···· 1190' })]).length, 'un teléfono tapado no se compara');
  ok(!U.parecidas(a, [a, b]).length, 'las ya unidas no se vuelven a sugerir');
  ok(U.menusJuntos(['4 × Tradiciones', '1 × Tradiciones + 2 × Niños']) === '5 × Tradiciones + 2 × Niños', 'los menús se suman');

  const suma = (l: number[]) => l.reduce((n, x) => n + x, 0);
  ok(U.repartirValorFinal(250000, [a, b]).join() === '206000,44000', 'las dos pagadas: lo de más va a la primera');
  ok(U.faltasCon(250000, [a, b]).join() === '30000,0' && !suma(U.faltasCon(220000, [a, b])), 'falta solo lo que pasa de lo pagado');
  const debe = u('D', { estadoPago: 'pending', monto: 98000 });
  ok(U.repartirValorFinal(300000, [a, debe]).join() === '176000,124000', 'una pagada y una sin pagar: el resto va a la que debe');
  const debe2 = u('E', { estadoPago: 'pending', monto: 49000 });
  ok(U.faltasCon(167000, [debe, debe2]).join() === '118000,49000', 'dos sin pagar: cada una su monto y lo de más a la primera');
  for (const t of [0, 1, 100000, 219999, 220000, 500001]) ok(suma(U.repartirValorFinal(t, [a, b, debe])) === t, `la suma siempre es el total (${t})`);
  const partes = U.partirCobro([{ medio: 'Efectivo', monto: 100000 }, { medio: 'Tarjeta', monto: 67000 }], [118000, 49000]);
  ok(JSON.stringify(partes) === '[[{"medio":"Efectivo","monto":100000},{"medio":"Tarjeta","monto":18000}],[{"medio":"Tarjeta","monto":49000}]]',
     'un solo pago se parte en lo que debe cada una');
  const cta = U.cuentaUnida([{ ...a, valorFinal: 206000 }, { ...b, valorFinal: 44000 }]);
  ok(cta.valorFinal === 250000 && cta.pagado === 220000 && cta.falta === 30000, 'la cuenta de todas, como una');
  ok(U.cuentaUnida([{ ...a, valorFinal: 206000 }, b]).valorFinal === null, 'con una sin valor, falta anotar el de todas');
  ok(U.cuentaUnida([{ ...a, valorFinal: 176000 }, { ...b, asistencia: 'No' }]).valorFinal === 176000, 'la que no vino queda fuera de la cuenta');

  const v = U.conVentasUnidas([{ ...a, ventasFudo: 'm1' }, { ...b, ventasFudo: 'm2' }, c]);
  ok(v[0].ventasFudo === 'm1, m2' && v[1].ventasFudo === 'm1, m2' && v[2].ventasFudo === '', 'las ventas de Fudo elegidas valen para el grupo');
  ok(!FVU.ventasTomadas([{ ...a, ventasFudo: 'm1' }, b], 'B').size && FVU.ventasTomadas([{ ...a, ventasFudo: 'm1' }, c], 'C').size === 1,
     'y no cuentan como de otra reserva dentro del grupo');
}

/* 🗑 Eliminar, la anfitriona (2026-12-26). */
{
  const B = await import('./borrarReserva.ts');
  const r = { id: 'MANUAL-1', fecha: '2026-12-26', anotadaPor: 'Fernanda', estadoPago: 'pending', abonado: null, cobroLocal: '', valorFinal: null };
  const F = { rol: 'anfitrion', usuario: 'fernanda' }, H = '2026-12-26';
  ok(B.ofreceEliminar(r, F, H, false), 'la anfitriona elimina la que anotó ella');
  ok(!B.ofreceEliminar({ ...r, anotadaPor: 'Otra' }, F, H, false) && !B.ofreceEliminar({ ...r, anotadaPor: '' }, F, H, false), 'no la de otra persona ni una sin dueño');
  ok(!B.ofreceEliminar({ ...r, id: '6512345678914' }, F, H, false) && !B.ofreceEliminar(r, F, H, true), 'ni una de Shopify ni una de una cotización');
  ok(!B.ofreceEliminar({ ...r, fecha: '2026-12-25' }, F, H, false), 'ni una de un día que ya pasó');
  ok(!B.ofreceEliminar(r, { rol: 'vendedor', usuario: 'fernanda' }, H, false), 'el botón es solo de la anfitriona');
  ok(!B.conPlata(r) && B.conPlata({ ...r, estadoPago: 'paid' }) && B.conPlata({ ...r, abonado: 1000 }) && B.conPlata({ ...r, cobroLocal: 'x' })
     && B.conPlata({ ...r, valorFinal: 5000 }) && B.conPlata(r, 1), 'con plata anotada, la ve la encargada');
}

console.log(fallos ?`\n${fallos} FALLAS` : '\nTodo bien: la lógica del panel pasa.');
process.exit(fallos ? 1 : 0);
