import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { leerCuentas, guardarDatoDeCuenta } from '@/lib/datos';
import { HOJA_USUARIOS, cuentaDeSesion, type Usuario } from '@/lib/usuarios';
import { quienEs } from '@/lib/permisos';
import { conCalendario, esPantallaCalendario } from '@/lib/vistaCalendario';
import { cookieDe, COOKIE_SESION, leerSesion, resellarConCalendario, secretoDeSesion } from '@/lib/sesion';

/**
 * **La vista *Calendario* o la de siempre, recordada en la cuenta**
 * (2026-12-08, lo eligió el cliente: *"en su cuenta"*). El botón
 * *☰ Días con algo · 📅 Calendario* de Reservas y de Cotizaciones la manda
 * acá con `{ pantalla, calendario }`.
 *
 * Igual que cerrar un aviso (`/api/avisos`):
 *
 * 1. **La anota en la cuenta**: la celda *Vista calendario* de `Usuarios`,
 *    en la fila de quien tiene la sesión. Así lo sigue en el teléfono y en
 *    otro computador cuando vuelve a entrar.
 * 2. **Vuelve a sellar la cookie**, para que la pantalla lo sepa desde ya sin
 *    leer la planilla.
 *
 * Lo puede hacer cualquier cuenta: es cómo la persona mira, no un permiso. La
 * cuenta de emergencia no tiene fila y queda solo en su sesión. Si la
 * planilla no responde, la sesión igual lo recuerda.
 *
 * Lecturas de Google: una, la relectura de `Usuarios` antes de escribir, cada
 * vez que alguien aprieta el botón.
 */
export const POST = conLecturas([HOJA_USUARIOS], async function POST(req: Request) {
  const quien = await quienEs(req);
  if (!quien.usuario) return NextResponse.json({ error: 'Entra de nuevo al panel.' }, { status: 401 });
  try {
    const { pantalla, calendario } = await req.json().catch(() => ({}));
    if (!esPantallaCalendario(pantalla)) return NextResponse.json({ error: 'Esa pantalla no tiene vista calendario.' }, { status: 400 });

    const secreto = secretoDeSesion(process.env);
    const token = cookieDe(req.headers.get('cookie'), COOKIE_SESION);
    const sesion = await leerSesion(token, secreto);
    // Lo de la cuenta manda (pudo cambiarlo en otro aparato); sin ella, lo de la sesión.
    let lista = conCalendario(sesion?.calendario ?? [], pantalla, calendario === true);

    let cuenta: Usuario | undefined;
    let falla = '';
    try {
      cuenta = cuentaDeSesion(await leerCuentas(), quien.usuario);
      if (cuenta) {
        const enLaCuenta = conCalendario(cuenta.calendario ?? [], pantalla, calendario === true);
        lista = enLaCuenta;
        // Solo su celda (`lib/sinPisar.ts`), como los avisos.
        if (enLaCuenta.join(',') !== (cuenta.calendario ?? []).join(',')) {
          await guardarDatoDeCuenta(cuenta.usuario, 'calendario', enLaCuenta.join(', '));
        }
      }
    } catch (e) {
      falla = (e as Error).message || 'No se pudo guardar en la cuenta.';
    }

    const res = NextResponse.json({ ok: true, calendario: lista, enLaCuenta: !!cuenta && !falla, ...(falla ? { falla } : {}) });
    if (sesion) {
      const nuevo = await resellarConCalendario(token, secreto, lista);
      if (nuevo) {
        res.cookies.set(COOKIE_SESION, nuevo.token, {
          httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
          path: '/', maxAge: Math.max(60, nuevo.expira - Math.floor(Date.now() / 1000))
        });
      }
    }
    return res;
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
