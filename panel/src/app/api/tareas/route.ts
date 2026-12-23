import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_USUARIOS } from '@/lib/usuarios';
import {
  HOJA_TAREAS, VEN_TODAS, ROLES_CON_TAREAS, tareasVisibles, ordenarTareas, limpiarTareaNueva, aplicarAccion, editarTarea, puedeEditar,
  rolesDelDestino, personasDelDestino, externosDelDestino, gruposDelDestino, ESTADO_TAREA, type AccionTarea
} from '@/lib/tareas';
import { NOMBRE_ROL } from '@/lib/roles';
import { exigir, quienEs } from '@/lib/permisos';
import { leerTareas, leerUsuarios, agregarTarea, cambiarTarea, anotar, leerTrabajadores, leerColaboradores } from '@/lib/datos';
import { HOJA_TRABAJADORES } from '@/lib/equipo';
import { HOJA_COLABORADORES } from '@/lib/extras';
import { ahoraEnChile } from '@/lib/bitacora';
import { hoy } from '@/lib/fechas';
import { empresaActual } from '@/lib/empresa';
import { puedeMandarADesarrollo } from '@/lib/promptDesarrollo';
import { leerPresupuestos, leerLineasPresupuesto, leerClientes } from '@/lib/datos';
import { HOJA_PRESUPUESTOS, HOJA_LINEAS } from '@/lib/presupuestos';
import { HOJA_CLIENTES } from '@/lib/clientes';
import { conCliente } from '@/lib/cotizar';
import { avisosDelSitio, type AvisoSitio } from '@/lib/promociones';
import { puede, type Rol } from '@/lib/auth';

/**
 * **Las cotizaciones del sitio que la cuenta no ha visto, en *Mi panel***
 * (2026-12-18, lo pidió el cliente: *"necesitamos una solución más drástica
 * para las cotizaciones que entran por el sitio web a los vendedores"*). La
 * ventana salía solo en Reservas y Cotizaciones, y desde el 2026-12-03 todos
 * entran a *Mi panel*. Como la libreta se refresca cada dos minutos, una que
 * entra mientras se mira salta en el momento. Lo mismo que `/api/presupuestos`.
 */
async function delSitioDe(quien: { usuario: string; rol: string }): Promise<AvisoSitio[] | undefined> {
  if (!puede(quien.rol as Rol, 'presupuestos')) return undefined;
  try {
    const [presupuestos, lineas, clientes] = await Promise.all([leerPresupuestos(), leerLineasPresupuesto(), leerClientes()]);
    return avisosDelSitio(presupuestos.map((p) => conCliente(p, clientes)), lineas,
      { usuario: quien.usuario, asigna: puede(quien.rol as Rol, 'asignarVendedor') }, hoy());
  } catch {
    return undefined;   // la libreta sigue sin la ventana
  }
}

import { HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS } from '@/lib/avisosCelular';
import { HOJA_AVISOS_CONFIG, armarAviso, destinosDeLibreta } from '@/lib/tiposAviso';
import { avisarA, leerAjustesAvisos } from '@/lib/avisosCelularEnvio';

export const dynamic = 'force-dynamic';

/**
 * **Las tareas internas** (2026-11-26, `lib/tareas.ts`).
 *
 * - `GET`: las tareas que la cuenta ve (las suyas, o todas si es gerencia o
 *   administrador), a quién se le puede mandar una y los nombres de cada
 *   cuenta.
 * - `POST { para, que, plazo?, enlace? }`: manda una.
 * - `PATCH { id, accion, texto? }`: ✓ Hecha, escribir en el hilo (`comentar`),
 *   anular o reabrir (y preguntar / responder, de antes de la libreta). Lo que se puede lo decide `puedeHacer()`, con lo escrito en la
 *   planilla al momento.
 *
 * **Quién**: todas las cuentas que entran al panel (`tareas`). El texto de la
 * tarea no va a la bitácora: ahí lo leen otros roles. Va quién a quién.
 *
 * **Lecturas de Google**: una tanda (`Tareas`, `Usuarios` y, desde la etapa 3,
 * `Trabajadores` y `Colaboradores`, para mandarle a quien no tiene cuenta); cambiar una
 * relee `Tareas` para saber en qué fila escribir.
 */

const nombreDe = (c: { nombre: string; usuario: string }) => c.nombre || c.usuario;

/**
 * **Quienes no tienen cuenta** (2026-12-02, etapa 3): los trabajadores y los
 * colaboradores activos, por su nombre. Se les manda desde acá y lo ven en su
 * link personal. Si una lista no se puede leer, queda vacía: la libreta sigue.
 */
async function sinCuenta() {
  const [equipo, extras] = await Promise.all([leerTrabajadores().catch(() => []), leerColaboradores().catch(() => [])]);
  const nombres = (l: { nombre: string; activo: boolean }[]) =>
    l.filter((x) => x.activo && x.nombre).map((x) => x.nombre).sort((a, b) => a.localeCompare(b, 'es'));
  return { equipo: nombres(equipo), extras: nombres(extras) };
}

async function cuentas() {
  const lista = await leerUsuarios();
  const activas = lista.filter((c) => c.activo && ROLES_CON_TAREAS.includes(c.rol));
  return {
    lista,
    // **La identidad es el nombre**, como en la sesión y en las notas: `De` y
    // `Para` guardan el nombre de la cuenta. El usuario de entrar también se
    // traduce, por si alguien lo escribe a mano en la planilla.
    nombres: Object.fromEntries(lista.flatMap((c) => [[c.usuario, nombreDe(c)], [nombreDe(c), nombreDe(c)]])) as Record<string, string>,
    cuentasPorNombre: lista.map((c) => ({ usuario: nombreDe(c), activo: c.activo && ROLES_CON_TAREAS.includes(c.rol) })),
    personas: activas.map((c) => ({ usuario: nombreDe(c), nombre: nombreDe(c), rol: c.rol }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  };
}

const paraEnPalabras = (para: string, nombres: Record<string, string>) => {
  const roles = rolesDelDestino(para);
  if (para === 'todos') return 'todos';
  const partes = [...personasDelDestino(para).map((p) => nombres[p] ?? p),
    ...externosDelDestino(para).map((x) => x.nombre),
    ...gruposDelDestino(para).map((g) => (g === 'equipo' ? 'todo el equipo' : 'los colaboradores')),
    ...roles.map((r) => (roles.length + personasDelDestino(para).length > 1 ? NOMBRE_ROL[r] ?? r : `todos los de ${NOMBRE_ROL[r] ?? r}`))];
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0] ?? '';
};

export const GET = conLecturas([HOJA_TAREAS, HOJA_USUARIOS, HOJA_TRABAJADORES, HOJA_COLABORADORES,
  HOJA_PRESUPUESTOS, HOJA_LINEAS, HOJA_CLIENTES], async function GET(req: Request) {
  const no = await exigir(req, 'tareas');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const yo = { usuario: quien.usuario, rol: quien.rol };
    const [tareas, c, afuera, delSitio] = await Promise.all([leerTareas(), cuentas(), sinCuenta(), delSitioDe(quien)]);
    const visibles = ordenarTareas(tareasVisibles(tareas, yo), hoy()).map(({ fila: _f, ...t }) => t);
    return NextResponse.json({
      tareas: visibles, yo, hoy: hoy(), nombres: c.nombres, personas: c.personas, equipo: afuera.equipo, extras: afuera.extras,
      roles: ROLES_CON_TAREAS.map((r) => ({ rol: r, nombre: NOMBRE_ROL[r] ?? r,
        cuantos: c.personas.filter((p) => p.rol === r).length })).filter((r) => r.cuantos > 0),
      venTodas: VEN_TODAS.includes(quien.rol),
      // 🤖 Copiar prompt (2026-12-16): quién lo ve, y de qué empresa es el panel, para el prompt.
      desarrollo: puedeMandarADesarrollo(quien.rol),
      empresa: { id: empresaActual().id, nombre: empresaActual().nombre },
      ...(delSitio ? { delSitio } : {})
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const POST = conLecturas([HOJA_TAREAS, HOJA_USUARIOS, HOJA_TRABAJADORES, HOJA_COLABORADORES,
  HOJA_AVISOS_CELULAR, HOJA_LLAVES_AVISOS, HOJA_AVISOS_CONFIG], async function POST(req: Request) {
  const no = await exigir(req, 'tareas');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    const [c, afuera] = await Promise.all([cuentas(), sinCuenta()]);
    const limpio = limpiarTareaNueva(cuerpo, {
      ...afuera,
      // 📌 A mí: uno mismo siempre vale, también la cuenta de emergencia, que no está en Usuarios.
      cuentas: [...c.cuentasPorNombre, { usuario: quien.usuario, activo: true }], hoy: hoy(), yo: quien.usuario
    });
    if ('error' in limpio) return NextResponse.json({ error: limpio.error }, { status: 400 });
    const t = await agregarTarea({
      ...limpio, creada: ahoraEnChile(), de: quien.usuario, estado: ESTADO_TAREA.pendiente,
      conversacion: [], cerradaPor: '', cerrada: '', vistoPor: []
    });
    // Una nota es de uno: no va a la bitácora.
    if (t.tipo !== 'nota') {
      await anotar({ ...quien, accion: t.tipo === 'aviso' ? 'Mandó un aviso' : 'Mandó una tarea',
        detalle: `${t.id} · para ${paraEnPalabras(t.para, c.nombres)}${t.plazo ? ` · plazo ${t.plazo}` : ''}` });
    }
    // **Al celular** (2026-12-18, `lib/tiposAviso.ts`): una tarea siempre (si
    // el aviso está encendido); un aviso, solo si se marcó *📱 También al
    // celular*. Una nota es de uno: no. Nunca frena: `avisarA` no lanza.
    if (t.tipo === 'tarea' || (t.tipo === 'aviso' && cuerpo.alCelular === true)) {
      const destinos = destinosDeLibreta(t.para, { personas: c.personas, equipo: afuera.equipo, extras: afuera.extras, de: quien.usuario });
      const ajustes = await leerAjustesAvisos();
      const aviso = t.tipo === 'tarea'
        ? armarAviso(ajustes, 'tarea', { de: quien.usuario, que: t.que, plazo: t.plazo ? `Plazo: ${t.plazo.split('-').reverse().join('-')}` : '' },
          { url: '/', enElLink: '#libreta', etiqueta: `tarea-${t.id}` })
        : armarAviso(ajustes, 'avisoLibreta', { de: quien.usuario, que: t.que }, { url: '/', enElLink: '#libreta', etiqueta: `aviso-${t.id}` });
      await avisarA(destinos, aviso);
    }
    const { fila: _f, ...sinFila } = t;
    return NextResponse.json({ ok: true, tarea: sinFila });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

const ACCIONES: AccionTarea[] = ['hecha', 'preguntar', 'responder', 'anular', 'reabrir', 'comentar', 'visto'];
const EN_LA_BITACORA: Record<AccionTarea, string> = {
  hecha: 'Marcó una tarea hecha', preguntar: 'Preguntó sobre una tarea', responder: 'Contestó una pregunta de una tarea',
  anular: 'Anuló una tarea', reabrir: 'Reabrió una tarea', comentar: 'Escribió en una tarea', visto: 'Marcó visto un aviso'
};

export const PATCH = conLecturas([HOJA_TAREAS, HOJA_USUARIOS, HOJA_TRABAJADORES, HOJA_COLABORADORES], async function PATCH(req: Request) {
  const no = await exigir(req, 'tareas');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const cuerpo = (await req.json().catch(() => ({}))) ?? {};
    // ✎ Editar (2026-11-27): quien la mandó, mientras esté abierta.
    if (cuerpo.accion === 'editar') {
      const yo = { usuario: quien.usuario, rol: quien.rol };
      const [c, afuera] = await Promise.all([cuentas(), sinCuenta()]);
      const r = await cambiarTarea(String(cuerpo.id ?? '').trim(), (t) => {
        if (!puedeEditar(t, yo)) return { error: 'Esa tarea ya no se puede editar: recarga la página.' };
        const limpio = limpiarTareaNueva({ ...cuerpo, tipo: t.tipo }, {
          ...afuera,
          cuentas: [...c.cuentasPorNombre, { usuario: quien.usuario, activo: true }],
          // Un plazo que ya pasó se puede dejar como está; uno nuevo, de hoy en adelante.
          hoy: t.plazo && t.plazo < hoy() && cuerpo.plazo === t.plazo ? t.plazo : hoy(), yo: quien.usuario
        });
        if ('error' in limpio) return limpio;
        return editarTarea(t, limpio, yo, ahoraEnChile());
      });
      if (!r) return NextResponse.json({ error: 'Esa tarea ya no está.' }, { status: 404 });
      if ('error' in r) return NextResponse.json({ error: r.error }, { status: 409 });
      if (r.tipo !== 'nota') await anotar({ ...quien, accion: 'Editó una tarea', detalle: `${r.id} · para ${paraEnPalabras(r.para, c.nombres)}` });
      return NextResponse.json({ ok: true, tarea: r });
    }
    const accion = String(cuerpo.accion ?? '') as AccionTarea;
    if (!ACCIONES.includes(accion)) return NextResponse.json({ error: 'No sé qué hacer con esa tarea.' }, { status: 400 });
    const yo = { usuario: quien.usuario, rol: quien.rol };
    const r = await cambiarTarea(String(cuerpo.id ?? '').trim(),
      (t) => aplicarAccion(t, accion, String(cuerpo.texto ?? ''), yo, ahoraEnChile()));
    if (!r) return NextResponse.json({ error: 'Esa tarea ya no está.' }, { status: 404 });
    if ('error' in r) return NextResponse.json({ error: r.error }, { status: 409 });
    // Marcar visto y lo de una nota propia no van a la bitácora: no le cambian nada a otro.
    if (accion !== 'visto' && r.tipo !== 'nota') await anotar({ ...quien, accion: EN_LA_BITACORA[accion], detalle: r.id });
    return NextResponse.json({ ok: true, tarea: r });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
