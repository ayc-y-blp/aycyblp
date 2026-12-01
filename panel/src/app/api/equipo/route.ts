import { NextResponse } from 'next/server';
import { ahoraEnChile } from '@/lib/bitacora';
import { cambiosDePlata, porConfirmarDespues } from '@/lib/plata';
import { conLecturas } from '@/lib/sheets';
import { HOJA_PROPINAS } from '@/lib/propinas';
import { leerPropinas } from '@/lib/datos';
import { HOJA_CIERRES } from '@/lib/cierres';
import { HOJA_PUESTOS, HOJA_TRABAJADORES, HOJA_TURNOS, leerPuestosDe, aFilasPuestos, POR_DEFECTO_PUESTOS,
         type Puesto as PuestoDeLaLista } from '@/lib/equipo';
import { huellaDe, huboChoque, MENSAJE_CHOQUE } from '@/lib/sinPisar';
import { HOJA_ACTIVIDADES } from '@/lib/extras';
import {
  leerPuestos, guardarPuestos, leerTrabajadores, guardarTrabajadores, leerTurnos,
  leerCierres, leerExtras, renombrarEnPlanilla
} from '@/lib/datos';
import { renombresDeLista, sueltos, fraseDeCambios, cuentaDeCambios, type Renombre } from '@/lib/renombrar';
import { aEntero, esSi, sinFicha, esContratado, MODALIDAD,
         type Puesto, type Trabajador } from '@/lib/equipo';
import { normalizar } from '@/lib/columnas';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { anotar } from '@/lib/datos';
import { ROL, puede, puedeVer, type Rol } from '@/lib/auth';
import { bancoVacio, limpiarBanco } from '@/lib/banco';
import { telefonoNormal } from '@/lib/contacto';

export const dynamic = 'force-dynamic';

/**
 * Todo el equipo en una llamada: los puestos, la gente y los turnos.
 *
 * Va junto porque el calendario los necesita los tres a la vez para dibujar
 * el resumen de cada día, y tres peticiones para pintar una pantalla son tres
 * oportunidades de que una llegue tarde y la vista quede a medias.
 */
/**
 * Los links personales **solo los ve el administrador.**
 *
 * Un encargado administra la lista de trabajadores —eso lo pidió el
 * cliente— pero no tiene por qué recibir las llaves con las que cada
 * persona entra a ver lo suyo. No es que un encargado vaya a hacer algo
 * malo con ellas: es que no las necesita, y una credencial que viaja a
 * quien no la necesita es una credencial de más dando vueltas.
 */
const recortada = (gente: Trabajador[], verLinks: boolean, verSueldos: boolean) =>
  gente.map((t) => ({
    ...t,
    // **El token lo recibe quien administra los links.** Un encargado no:
    // una credencial que viaja a quien no la usa es una credencial de más
    // dando vueltas.
    token: verLinks ? t.token : '',
    // **Los sueldos y la cuenta bancaria van por su propio permiso.**
    // Hasta el 2026-11-01 esto iba con `esAdmin`, la misma condición que el
    // token, y los dos se abrieron para la cuenta de pagos. Siguen
    // separados igual: uno es plata y el otro una credencial, así que el
    // día que un rol necesite ver lo uno y no lo otro, la costura está.
    // Un encargado sigue sin recibir ninguno de los dos.
    ...(verSueldos ? {} : { banco: bancoVacio(), pagoJornada: 0, pagoPreparacion: 0, valorHora: 0, sueldoContrato: 0 })
    // La modalidad y la participación en la propina SÍ bajan siempre: el
    // encargado las necesita al pasar lista —a quién no se le paga por
    // turno, entre quiénes se reparte— y ninguna dice cuánto gana nadie.
  }));

/**
 * **La huella de los puestos** (2026-11-30, `lib/sinPisar.ts`): la pantalla la
 * trae al cargar y la devuelve al guardar la lista. La de después de guardar
 * sale de la lista tal como se va a volver a leer.
 */
const huellaPuestos = (l: PuestoDeLaLista[]) => huellaDe(l.map((p) => ({ nombre: p.nombre, cadaCuantas: p.cadaCuantas })));
const puestosComoSeLeen = (l: PuestoDeLaLista[]) => {
  const x = leerPuestosDe(aFilasPuestos(l));
  return x.length ? x : POR_DEFECTO_PUESTOS;
};

export const GET = conLecturas([HOJA_PUESTOS, HOJA_TRABAJADORES, HOJA_TURNOS, HOJA_CIERRES, HOJA_ACTIVIDADES, HOJA_PROPINAS], async function GET(req: Request) {
  // **`equipo` y no `ver`** (2026-11-05). Esto devuelve la lista entera del
  // equipo —nombres, teléfonos, puesto— y quién trabaja cada día, que no es
  // el calendario de reservas. Mientras los tres roles que entraban al panel
  // tenían los dos permisos la diferencia no existía; con el vendedor sí,
  // y es justo la que el cliente pidió: *"no necesita ver nada más que
  // esto"*. Para el administrador, el encargado y quien paga no cambia nada.
  const no = await exigirVer(req, 'equipo');
  if (no) return no;
  try {
    // Los cierres y las actividades extras viajan con el resto porque las
    // dos pantallas que planifican necesitan saber qué días están cerrados
    // y qué falta por confirmar. Son dos listas chicas: una fila por día
    // cerrado y una por actividad.
    const [puestos, trabajadores, turnos, cierres, extras, propinas] = await Promise.all([
      leerPuestos(), leerTrabajadores(), leerTurnos(), leerCierres(), leerExtras(), leerPropinas()
    ]);
    const { rol, gerencia } = await quienEs(req);
    // **Tres banderas, una por permiso**, en vez de un `esAdmin` que
    // gobernaba cosas sin relación: la plata, las credenciales y la lista
    // de puestos. Hoy las tres las tiene el mismo par de roles, pero cada
    // una dice qué gobierna, así que moverlas por separado es cambiar la
    // tabla de permisos y nada más.
    // Los sueldos se VEN también con vista gerencia; guardarlos sigue
    // pidiendo el rol (el `PUT` de abajo descarta lo que no puede pisar).
    const verSueldos = puedeVer(rol, 'sueldos', gerencia);
    // El link personal lo recibe quien lo manda (`enviarLink`, también el
    // encargado de turno desde el 2026-11-23); quitarlo es de `links`.
    const verLinks = puede(rol, 'enviarLink');
    const quitarLinks = puede(rol, 'links');
    const editarPuestos = puede(rol, 'puestos');
    // Si puede corregir un día cerrado. Solo decide qué botón se dibuja: la
    // regla de verdad la vuelve a comprobar cada ruta que escribe un día.
    const puedeCorregir = puede(rol, 'corregir');
    const puedeCerrar = puede(rol, 'cerrar');
    return NextResponse.json({
      puestos, huellaPuestos: huellaPuestos(puestos),
      trabajadores: recortada(trabajadores, verLinks, verSueldos),
      // De dónde salió la propina de cada día (2026-12-01): de Fudo y aparte.
      propinas,
      turnos, cierres, extras, verSueldos, verLinks, quitarLinks, editarPuestos, puedeCorregir, puedeCerrar,
      // Quién tiene turnos y no está en la lista. Pasa al renombrar a
      // alguien que ya estaba asignado; el panel lo muestra en vez de que
      // se descubra cuando el conteo del día no cuadre.
      sinFicha: sinFicha(turnos, trabajadores),
      // **Lo suelto, con cuántos turnos** (2026-11-24): las personas y los
      // puestos que están en los turnos y no en las listas. Desde ese día un
      // cambio de nombre arrastra lo guardado; esto queda para lo que se
      // corrigió directo en la planilla, o antes del arreglo, y se reengancha
      // con *Es…* / *Pasar a…* (`/api/equipo/renombrar`).
      sueltos: {
        personas: sueltos(turnos.map((t) => ({ nombre: t.trabajador })), trabajadores.map((t) => t.nombre)),
        puestos: sueltos(turnos.map((t) => ({ nombre: t.puesto })), puestos.map((p) => p.nombre))
      }
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Guarda la lista de puestos, la de trabajadores, o las dos.
 *
 * Se limpia antes de escribir, con el mismo criterio que los menús: sin
 * nombres vacíos y sin repetidos, donde "repetido" se decide normalizado,
 * para que no convivan `Garzón` y `GARZON` como si fueran dos puestos. Lo
 * que se guarda es exactamente lo que se va a volver a leer.
 */
export const PUT = conLecturas([], async function PUT(req: Request) {
  const no = await exigir(req, 'equipo');
  if (no) return no;
  const rol = (await quienEs(req)).rol as Rol;
  // Lo que no se recibe, tampoco se puede pisar: quien no ve los sueldos
  // tampoco los escribe, y lo que mande el navegador se descarta a favor de
  // lo que ya había. Ver `recortada()`.
  const verSueldos = puede(rol, 'sueldos');
  // **El token del navegador se acepta solo de quien tiene `links`**: con él
  // se puede apagar un link (dejarlo en blanco), y eso no es de quien solo
  // los manda. Los demás arrastran el guardado. La respuesta sí lo lleva
  // para quien lo manda (`enviarLink`), para que no se pierda en pantalla.
  const aceptaToken = puede(rol, 'links');
  const verLinks = puede(rol, 'enviarLink');
  try {
    const cuerpo = await req.json();
    const salida: { puestos?: Puesto[]; huellaPuestos?: string; trabajadores?: Trabajador[];
                    renombrados?: (Renombre & { frase: string })[] } = {};
    /**
     * **Los puestos que cambiaron de nombre** (2026-11-24, lo pidió el
     * cliente: *"cambié jefe de turno a encargado de turno / caja y luego ya
     * no aparece en el turno"*). Cada fila trae `antes`, el nombre con que se
     * cargó; si cambió, sus turnos y las fichas que lo tienen de puesto
     * habitual pasan al nombre nuevo. Se hace al final, después de guardar
     * las dos listas, para que una ficha recién guardada también lo tome.
     */
    let renombres: Renombre[] = [];

    if (Array.isArray(cuerpo?.puestos)) {
      // Los puestos y su regla son del administrador: ahí se decide cuánta
      // gente hace falta, que es una decisión del negocio y no del turno.
      const noPuestos = await exigir(req, 'puestos');
      if (noPuestos) return noPuestos;
      // **Si otro los cambió mientras estaban abiertos, no se guardan encima**
      // (2026-11-30, `lib/sinPisar.ts`): la pantalla avisa y carga lo nuevo.
      if (huboChoque(cuerpo.huellaPuestos, huellaPuestos(await leerPuestos()))) {
        return NextResponse.json({ error: MENSAJE_CHOQUE('los puestos'), choque: true }, { status: 409 });
      }
      const limpia: Puesto[] = [];
      const vistos = new Set<string>();
      for (const p of cuerpo.puestos) {
        const nombre = String(p?.nombre ?? '').trim();
        if (!nombre || vistos.has(normalizar(nombre))) continue;
        vistos.add(normalizar(nombre));
        limpia.push({ nombre, cadaCuantas: aEntero(p?.cadaCuantas) });
      }
      await guardarPuestos(limpia);
      salida.puestos = limpia;
      salida.huellaPuestos = huellaPuestos(puestosComoSeLeen(limpia));
      renombres = renombresDeLista(cuerpo.puestos);
      await anotar({ ...(await quienEs(req)), accion: 'Cambió los puestos',
        detalle: limpia.map((p) => p.nombre).join(', ') });
    }

    if (Array.isArray(cuerpo?.trabajadores)) {
      // Los tokens que vengan del navegador se IGNORAN salvo que escriba
      // quien tiene `links` (el administrador, pagos y la gerencia; no el
      // encargado, que solo los manda). Para los demás se arrastra el que ya estaba, buscado
      // por nombre: así guardar la lista no le borra el acceso a nadie.
      // Se arrastra la ficha entera anterior, no solo el token: los sueldos
      // también son del administrador, y un encargado guardando la lista no
      // puede cambiarlos ni borrarlos por el camino.
      const previos = new Map(
        (await leerTrabajadores()).map((t) => [normalizar(t.nombre), t])
      );
      const limpia: Trabajador[] = [];
      const vistos = new Set<string>();
      for (const t of cuerpo.trabajadores) {
        const nombre = String(t?.nombre ?? '').trim();
        if (!nombre || vistos.has(normalizar(nombre))) continue;
        vistos.add(normalizar(nombre));
        limpia.push({
          nombre,
          telefono: telefonoNormal(t?.telefono),
          puesto: String(t?.puesto ?? '').trim(),
          // Si no viene el campo, activo. Es la misma regla que la celda en
          // blanco de la planilla, y por el mismo motivo: existe la fila
          // porque alguien agregó a esa persona al equipo.
          activo: t?.activo === undefined ? true : esSi(t.activo),
          token: aceptaToken
            ? String(t?.token ?? '').trim()
            : (previos.get(normalizar(nombre))?.token ?? ''),
          // La modalidad la fija el administrador, igual que los montos:
          // marcar a alguien como contratado cambia lo que cuesta el día.
          modalidad: verSueldos
            ? (esContratado(t?.modalidad) ? MODALIDAD.contratado : MODALIDAD.porTurno)
            : (previos.get(normalizar(nombre))?.modalidad ?? MODALIDAD.porTurno),
          pagoJornada: verSueldos
            ? aEntero(t?.pagoJornada)
            : (previos.get(normalizar(nombre))?.pagoJornada ?? 0),
          valorHora: verSueldos
            ? aEntero(t?.valorHora)
            : (previos.get(normalizar(nombre))?.valorHora ?? 0),
          // La jornada de preparación (2026-11-23), con la misma regla.
          pagoPreparacion: verSueldos
            ? aEntero(t?.pagoPreparacion)
            : (previos.get(normalizar(nombre))?.pagoPreparacion ?? 0),
          sueldoContrato: verSueldos
            ? aEntero(t?.sueldoContrato)
            : (previos.get(normalizar(nombre))?.sueldoContrato ?? 0),
          // Quién entra en el reparto de la propina también lo fija el
          // administrador: decide a dónde va plata, aunque no sea del
          // negocio. En blanco es SÍ, que es la regla; no entrar es la
          // excepción y por eso se marca.
          propina: verSueldos
            ? (t?.propina === undefined ? true : esSi(t.propina))
            : (previos.get(normalizar(nombre))?.propina ?? true),
          // Los datos bancarios van con los montos: quien no los recibe
          // (ver `recortada()`) tampoco los guarda, porque si pudiera los
          // borraría sin querer al guardar la lista.
          banco: verSueldos
            ? limpiarBanco(t?.banco)
            : (previos.get(normalizar(nombre))?.banco ?? bancoVacio()),
          porConfirmar: previos.get(normalizar(nombre))?.porConfirmar ?? ''
        });
      }
      // **La plata la confirma pagos** (2026-11-13, `plata.ts`): si quien
      // guarda no es pagos y cambió una cuenta o una tarifa, queda por
      // confirmar con su nombre.
      {
        const q = await quienEs(req);
        const esPagos = puede(q.rol as Rol, 'aprobar'); // quien confirma una tarifa (2026-12-01, `plata.ts`)
        for (const t of limpia) {
          const antes = previos.get(normalizar(t.nombre)) ?? null;
          t.porConfirmar = porConfirmarDespues(t.porConfirmar, cambiosDePlata(antes, t), q.usuario, ahoraEnChile(), esPagos);
        }
      }
      await guardarTrabajadores(limpia);
      salida.trabajadores = recortada(limpia, verLinks, verSueldos);
      await anotar({ ...(await quienEs(req)), accion: 'Cambió la lista de trabajadores',
        detalle: `${limpia.length} en la lista · ` +
                 `${limpia.filter((t) => t.activo).length} activos` });
    }

    // Todos a la vez (una tanda y una escritura), y después se cuenta cuánto
    // arrastró cada uno para decirlo.
    if (renombres.length) {
      const { celdas } = await renombrarEnPlanilla('puesto', renombres);
      salida.renombrados = [];
      for (const r of renombres) {
        const frase = fraseDeCambios(cuentaDeCambios(celdas, r.de));
        salida.renombrados.push({ ...r, frase });
        await anotar({ ...(await quienEs(req)), accion: 'Renombró un puesto',
          detalle: `${r.de} → ${r.a}${frase ? ` · pasaron ${frase}` : ''}` });
      }
    }

    if (!salida.puestos && !salida.trabajadores) {
      return NextResponse.json(
        { error: 'No vino ninguna lista para guardar.' }, { status: 400 }
      );
    }
    return NextResponse.json(salida);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
