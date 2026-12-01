import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { HOJA_CLIENTES } from '@/lib/clientes';
import { HOJA_LINEAS, HOJA_PRESUPUESTOS } from '@/lib/presupuestos';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import {
  leerClientes, crearCliente, editarCliente, borrarCliente, leerPresupuestos,
  migrarPresupuestosAClientes, anotar, sincronizarReserva, leerLineasPresupuesto, leerUsuarios, leerNotas
} from '@/lib/datos';
import { limpiarCliente, faltaEnCliente, parecidos } from '@/lib/clientes';
import { folioDe, estadoVisible, totalDe, lineasDe } from '@/lib/presupuestos';
import { grupoDe } from '@/lib/cotizar';
import { hoy } from '@/lib/fechas';
import { puede, esSuya, puedeTocarPresupuesto, type Rol } from '@/lib/auth';
import { HOJA_USUARIOS } from '@/lib/usuarios';
import { HOJA_NOTAS, notasVisibles, notasDelCrm, puedeVerNotas, type Nota } from '@/lib/notas';
import { recontactoDe } from '@/lib/agenda';
import { porConfirmarDelGrupo, esNuevaDelSitio, esNuevaPara, promoDelOrigen } from '@/lib/envio';
import { esDelSitio } from '@/lib/promociones';
import { veElEquipo } from '@/lib/listaCotizaciones';
import { vendedoresParaAsignar, estaAbierta, clientesPorVendedor } from '@/lib/asignar';
import type { Cliente } from '@/lib/clientes';
import { alcanceDeContacto, recortarCliente, clientePropio, estaTapado } from '@/lib/privacidad';
import { ahoraEnChile } from '@/lib/bitacora';

export const dynamic = 'force-dynamic';

type Quien = Awaited<ReturnType<typeof quienEs>>;

/**
 * **Las fichas tal como las puede ver esta cuenta** (2026-11-13,
 * `privacidad.ts`): el vendedor recibe el contacto, el RUT y el domicilio
 * solo de sus clientes; de los demás, el nombre, la empresa y el teléfono
 * tapado. Toda respuesta que lleve fichas pasa por acá.
 */
async function paraLaCuenta(quien: Quien, clientes: Cliente[],
  presupuestos?: { idCliente?: string; creadoPor: string }[]): Promise<Cliente[]> {
  const alcance = alcanceDeContacto(quien.rol, quien.gerencia);
  if (alcance === 'todo') return clientes;
  const ps = presupuestos ?? await leerPresupuestos().catch(() => []);
  return clientes.map((c) => recortarCliente(c, alcance, clientePropio(c, quien.usuario, ps)));
}

/** Si esta cuenta puede tocar esta ficha: el vendedor, solo las suyas. */
async function esFichaAjena(quien: Quien, c: Cliente): Promise<boolean> {
  if (alcanceDeContacto(quien.rol, quien.gerencia) !== 'propio') return false;
  return !clientePropio(c, quien.usuario, await leerPresupuestos().catch(() => []));
}
const FICHA_AJENA = 'Esta ficha es de un cliente de otro vendedor: pídele el cambio a la administración.';

const contarPorCliente = (lista: { idCliente?: string }[]) => {
  const n: Record<string, number> = {};
  for (const p of lista) if (p.idCliente) n[p.idCliente] = (n[p.idCliente] ?? 0) + 1;
  return n;
};

/**
 * Las fichas de clientes, y cuántas cotizaciones tiene cada una.
 *
 * Trae además cuántos presupuestos todavía no tienen ficha, para que la
 * pantalla ofrezca pasarlos — pero solo a quien puede ver presupuestos.
 */
export const GET = conLecturas([HOJA_CLIENTES, HOJA_PRESUPUESTOS, HOJA_LINEAS, HOJA_USUARIOS, HOJA_NOTAS], async function GET(req: Request) {
  const no = await exigirVer(req, 'clientes');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const [clientes, presupuestos] = await Promise.all([
      leerClientes(),
      leerPresupuestos().catch(() => [])
    ]);
    const cotizaciones: Record<string, number> = {};
    for (const p of presupuestos) {
      if (p.idCliente) cotizaciones[p.idCliente] = (cotizaciones[p.idCliente] ?? 0) + 1;
    }
    const verPresupuestos = puede(quien.rol, 'presupuestos');
    // **El historial de cada cliente** (Fase 2): todas sus cotizaciones, con
    // la ganada marcada. Un cliente que pide varias, o dos alternativas,
    // las ve juntas acá.
    const historial: Record<string, {
      id: string; folio: string; fecha: string; periodo: string; estado: string;
      total: number; grupo: string;
      /** Quién la gestiona (2026-12-01). */
      vendedor?: string;
      /** El día elegido para volver a contactarlo, si sigue valiendo (`recontactoDe()`, 2026-11-25). */
      recontactar: string;
      /** Si esta cuenta lee y escribe las notas de esa cotización (`puedeVerNotas()`). */
      anota: boolean;
      /**
       * **✉ ¿La mandaste?** (2026-11-25, `lib/envio.ts`): `pregunta` si está
       * lista sin confirmar y es de esta cuenta; `abre` si es de otro y esta
       * cuenta puede tocarla (la gerencia, pagos y el administrador: desde el
       * 2026-11-26 la abren en el Envío y confirman); `aviso` si es de otro y
       * esta cuenta solo ve al equipo; vacío si no.
       */
      envio: '' | 'pregunta' | 'abre' | 'aviso';
      /** **🆕 Nueva del sitio** (2026-11-25): sin ningún contacto anotado, y de esta cuenta. */
      nueva: boolean;
      /** La promoción que la trajo y cuándo llegó, para la pastilla *🆕 Nueva*. */
      promo: string;
      creado: string;
    }[]> = {};
    // Las notas, una vez: para las de cada cliente y para saber qué cotización
    // del sitio no tiene todavía un contacto anotado. `Notas` va en la tanda.
    const notasLeidas = verPresupuestos ? await leerNotas().catch(() => []) : [];
    if (verPresupuestos) {
      const lineas = await leerLineasPresupuesto().catch(() => []);
      const h = hoy();
      const notasDelGrupo = new Map<string, number>();
      for (const n of notasLeidas) notasDelGrupo.set(n.presupuesto, (notasDelGrupo.get(n.presupuesto) ?? 0) + 1);
      const asigna = puede(quien.rol, 'asignarVendedor');
      const veEquipo = veElEquipo(quien.rol);
      const porGrupo = new Map<string, typeof presupuestos>();
      for (const p of presupuestos) porGrupo.set(grupoDe(p), [...(porGrupo.get(grupoDe(p)) ?? []), p]);
      const porConfirmar = new Set([...porGrupo.values()]
        .map((alts) => porConfirmarDelGrupo(alts, lineas, h)?.id).filter((x): x is string => !!x));
      // **El recontacto y las notas, también en la ficha del cliente**
      // (2026-11-25, lo pidió el cliente). Un grupo de alternativas es una
      // sola conversación: se anota si alguna es de esta cuenta.
      const anotaEn = new Set(presupuestos.filter((p) => puedeVerNotas(quien.rol, quien.usuario, p.creadoPor))
        .map((p) => grupoDe(p)));
      for (const p of presupuestos) {
        if (!p.idCliente) continue;
        (historial[p.idCliente] ??= []).push({
          id: p.id, folio: folioDe(p), fecha: p.fecha, periodo: p.periodo,
          estado: estadoVisible(p, h), total: totalDe(lineasDe(lineas, p.id), p),
          grupo: grupoDe(p), recontactar: recontactoDe(p, h), anota: anotaEn.has(grupoDe(p)),
          envio: !porConfirmar.has(p.id) ? '' : esSuya(quien.usuario, p.creadoPor) ? 'pregunta'
            : !veEquipo ? '' : puedeTocarPresupuesto(quien.rol as Rol, quien.usuario, p.creadoPor) ? 'abre' : 'aviso',
          nueva: esNuevaDelSitio(p, notasDelGrupo.get(grupoDe(p)) ?? 0, h) && esNuevaPara(p, quien.usuario, asigna),
          promo: esDelSitio(p) ? promoDelOrigen(p.origen) : '', creado: p.creado ?? '',
          // Quién la gestiona (2026-12-01): se ve en todas partes.
          vendedor: String(p.creadoPor ?? '').trim()
        });
      }
      for (const k of Object.keys(historial)) {
        historial[k].sort((a, b) => (b.fecha || '9').localeCompare(a.fecha || '9'));
      }
    }
    // **Las notas de sus cotizaciones** (2026-11-23, la agenda del vendedor):
    // solo las que esta cuenta lee —las de sus cotizaciones, o todas si es la
    // gerencia o el administrador—, por cliente. `Notas` va en la misma tanda.
    const notasPorCliente: Record<string, Omit<Nota, 'fila'>[]> = {};
    if (verPresupuestos) {
      const clienteDe = new Map(presupuestos.map((p) => [grupoDe(p), p.idCliente ?? '']));
      for (const n of notasVisibles([...notasDelCrm(presupuestos), ...notasLeidas],
        presupuestos, quien.rol, quien.usuario)) {
        const c = n.cliente || clienteDe.get(n.presupuesto) || '';
        if (!c) continue;
        const { fila: _f, ...sinFila } = n;
        (notasPorCliente[c] ??= []).push(sinFila);
      }
    }
    return NextResponse.json({
      clientes: await paraLaCuenta(quien, clientes, presupuestos),
      // **Los de esta cuenta** (2026-11-22, para el filtro *Míos*): los que
      // creó o a los que les cotizó, la misma cuenta de `privacidad.ts`.
      // Solo los ids, y sale de lo ya leído.
      mios: clientes.filter((c) => clientePropio(c, quien.usuario, presupuestos)).map((c) => c.id),
      cotizaciones,
      historial,
      hoy: hoy(),
      // La hora de ahora, para *llegó hace 2 h* de las nuevas del sitio (2026-11-25).
      ahora: ahoraEnChile(),
      usuario: quien.usuario,
      notas: notasPorCliente,
      sinFicha: verPresupuestos ? presupuestos.filter((p) => !p.idCliente).length : 0,
      // **A quién se le puede pasar un cliente** (2026-11-22, `asignar.ts`), y
      // cuántas cotizaciones abiertas y ganadas tiene cada uno, para decirlo
      // antes de confirmar. Solo para quien puede cambiar el vendedor.
      // `Usuarios` va en la misma tanda: ninguna lectura más.
      ...(puede(quien.rol, 'asignarVendedor') ? await (async () => {
        const vendedores = vendedoresParaAsignar(await leerUsuarios());
        return {
          vendedores,
          abiertas: contarPorCliente(presupuestos.filter(estaAbierta)),
          ganadas: contarPorCliente(presupuestos.filter((p) => !!p.idReserva)),
          // **👤 Por vendedor…** (2026-11-25): los clientes de cada uno, para
          // filtrar. Las mismas cuentas, de lo ya leído: ninguna lectura más.
          porVendedor: clientesPorVendedor(vendedores, clientes, presupuestos)
        };
      })() : {})
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Crea una ficha, o pasa los presupuestos viejos a fichas (`accion: 'migrar'`).
 *
 * **Si se parece a una que ya existe, no la crea**: devuelve las parecidas
 * para que la pantalla pregunte *"¿es este cliente?"*. Solo con
 * `forzar: true` —la persona ya vio las parecidas y dijo que no— se crea
 * igual. Es la regla que en el CRM del socio faltaba.
 */
export const POST = conLecturas([HOJA_PRESUPUESTOS], async function POST(req: Request) {
  const no = await exigir(req, 'clientes');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const cuerpo = await req.json();

    if (cuerpo?.accion === 'migrar') {
      const no2 = await exigir(req, 'presupuestos');
      if (no2) return no2;
      const r = await migrarPresupuestosAClientes(quien.usuario, ahoraEnChile());
      await anotar({ ...quien, accion: 'Pasó los presupuestos a fichas de clientes',
        detalle: `${r.creadas} fichas nuevas · ${r.vinculados} presupuestos vinculados` });
      return NextResponse.json(r);
    }

    const datos = limpiarCliente(cuerpo ?? {});
    const falta = faltaEnCliente(datos);
    if (falta) return NextResponse.json({ error: falta }, { status: 400 });

    const lista = await leerClientes();
    const iguales = parecidos(datos, lista);
    if (iguales.length && !cuerpo?.forzar) {
      return NextResponse.json({ parecidos: await paraLaCuenta(quien, iguales) });
    }
    const id = await crearCliente({ ...datos, creadoPor: quien.usuario, creado: ahoraEnChile() });
    await anotar({ ...quien, accion: 'Creó un cliente', detalle: `${id} · ${datos.nombre}` });
    return NextResponse.json({ id, clientes: await paraLaCuenta(quien, await leerClientes()) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Edita una ficha. Lo que no viene en el cuerpo se conserva, igual que el
 * `PATCH` de un trabajador. Avisa —sin bloquear— si quedó igual a otra.
 */
export const PATCH = conLecturas([HOJA_PRESUPUESTOS], async function PATCH(req: Request) {
  const no = await exigir(req, 'clientes');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const cuerpo = await req.json();
    const id = String(cuerpo?.id ?? '');
    const lista = await leerClientes();
    const previo = lista.find((c) => c.id === id);
    if (!previo) return NextResponse.json({ error: 'Ese cliente no existe.' }, { status: 404 });
    if (await esFichaAjena(quien, previo)) return NextResponse.json({ error: FICHA_AJENA }, { status: 403 });

    const mezcla: Record<string, unknown> = { ...previo };
    for (const k of ['nombre', 'empresa', 'rut', 'domicilio', 'giro', 'telefono', 'correo', 'notas']) {
      if (cuerpo?.[k] !== undefined) mezcla[k] = cuerpo[k];
    }
    // Un teléfono tapado (`···· 5678`) nunca se guarda encima del de verdad.
    if (estaTapado(mezcla.telefono)) mezcla.telefono = previo.telefono;
    const datos = limpiarCliente(mezcla);
    const falta = faltaEnCliente(datos);
    if (falta) return NextResponse.json({ error: falta }, { status: 400 });

    await editarCliente({ ...previo, ...datos });
    // **Las reservas de sus cotizaciones ganadas se corrigen solas**: llevan
    // el nombre y el contacto copiados para que la planilla se lea a mano, y
    // esa copia la escribe el sistema, no una persona.
    // **Solo si cambió lo que la reserva copia** —nombre, teléfono, correo—
    // (2026-11-12): con el autoguardado, una nota escrita no puede reescribir
    // las reservas en cada pausa.
    const tocaReserva = ['nombre', 'telefono', 'correo'].some(
      (k) => cuerpo?.[k] !== undefined && String(cuerpo[k]) !== String((previo as unknown as Record<string, unknown>)[k] ?? ''));
    if (tocaReserva) {
      for (const p of await leerPresupuestos()) {
        if (p.idCliente === id && p.idReserva) await sincronizarReserva(p.id);
      }
    }
    await anotar({ ...quien, accion: 'Editó un cliente', detalle: `${id} · ${datos.nombre}` });
    return NextResponse.json({
      clientes: await paraLaCuenta(quien, await leerClientes()),
      parecidos: await paraLaCuenta(quien, parecidos(datos, lista, id))
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

/**
 * Borra una ficha **solo si no tiene cotizaciones**. Se comprueba acá y no
 * solo en la pantalla: una cotización que apunta a una ficha borrada queda
 * sin cliente, que es justo lo que las fichas vinieron a evitar.
 */
export const DELETE = conLecturas([HOJA_PRESUPUESTOS], async function DELETE(req: Request) {
  const no = await exigir(req, 'clientes');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const id = new URL(req.url).searchParams.get('id') ?? '';
    // Sin `catch`: si no se pueden leer los presupuestos, no se borra. Mejor
    // un error que borrar una ficha que sí tenía cotizaciones.
    const presupuestos = await leerPresupuestos();
    const ficha = (await leerClientes()).find((c) => c.id === id);
    if (ficha && alcanceDeContacto(quien.rol, quien.gerencia) === 'propio'
        && !clientePropio(ficha, quien.usuario, presupuestos)) {
      return NextResponse.json({ error: FICHA_AJENA }, { status: 403 });
    }
    const suyos = presupuestos.filter((p) => p.idCliente === id).length;
    if (suyos) {
      return NextResponse.json({
        error: `No se puede borrar: tiene ${suyos} cotizaci${suyos === 1 ? 'ón' : 'ones'}.`
      }, { status: 409 });
    }
    if (!(await borrarCliente(id))) {
      return NextResponse.json({ error: 'Ese cliente no existe.' }, { status: 404 });
    }
    await anotar({ ...quien, accion: 'Borró un cliente', detalle: id });
    return NextResponse.json({ clientes: await paraLaCuenta(quien, await leerClientes(), presupuestos) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
