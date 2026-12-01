/**
 * **La firma de quien cotiza** (2026-12-01, lo pidió el cliente: *"cada
 * vendedor necesita su propia firma"*): su cargo, su teléfono y su correo, que
 * van al pie de la cotización (`firmaDe()` en `lib/negocio.ts`).
 *
 * `GET`: las cuentas activas que cotizan, con su firma y lo que le falta.
 * `PATCH {usuario, cargo, telefono, correo}`: guarda la de una cuenta.
 *
 * Permiso `firmas` (operaciones, pagos, la gerencia y el administrador). El
 * nombre no se cambia acá: es el de la cuenta.
 */
import { NextResponse } from 'next/server';
import { conLecturas } from '@/lib/sheets';
import { exigir, exigirVer, quienEs } from '@/lib/permisos';
import { puede, ROL, type Rol } from '@/lib/auth';
import { NOMBRE_ROL } from '@/lib/roles';
import { HOJA_USUARIOS } from '@/lib/usuarios';
import { leerUsuarios, guardarFirmaDeCuenta, anotar } from '@/lib/datos';
import { faltaEnFirma } from '@/lib/negocio';
import { telefonoNormal, correoNormal, correoValido } from '@/lib/contacto';
import { normalizar } from '@/lib/columnas';

export const dynamic = 'force-dynamic';

const cotiza = (u: { rol: string; activo: boolean }) =>
  u.activo && (u.rol === ROL.vendedor || puede(u.rol as Rol, 'presupuestos'));

export const GET = conLecturas([HOJA_USUARIOS], async function GET(req: Request) {
  const no = await exigirVer(req, 'firmas');
  if (no) return no;
  try {
    const quien = await quienEs(req);
    const cuentas = (await leerUsuarios()).filter(cotiza)
      .map((u) => ({ usuario: u.usuario, nombre: u.nombre, rolNombre: NOMBRE_ROL[u.rol] ?? u.rol,
        cargo: u.cargo ?? '', telefono: u.telefono ?? '', correo: u.correo ?? '', falta: faltaEnFirma(u) }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
    return NextResponse.json({ cuentas, puedeEditar: puede(quien.rol as Rol, 'firmas') });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});

export const PATCH = conLecturas([HOJA_USUARIOS], async function PATCH(req: Request) {
  const no = await exigir(req, 'firmas');
  if (no) return no;
  try {
    const b = (await req.json().catch(() => ({}))) ?? {};
    const cuenta = (await leerUsuarios()).find((u) => normalizar(u.usuario) === normalizar(String(b.usuario ?? '')));
    if (!cuenta || !cotiza(cuenta)) return NextResponse.json({ error: 'Esa cuenta no cotiza.' }, { status: 404 });
    const cargo = String(b.cargo ?? '').trim().slice(0, 80);
    const telefonoEscrito = String(b.telefono ?? '').trim().slice(0, 30);
    const correo = correoNormal(String(b.correo ?? '')).slice(0, 120);
    if (correo && !correoValido(correo)) return NextResponse.json({ error: 'Ese correo no se ve bien escrito.' }, { status: 400 });
    const firma = { cargo, correo, telefono: telefonoNormal(telefonoEscrito) };
    if (!(await guardarFirmaDeCuenta(cuenta.usuario, firma))) {
      return NextResponse.json({ error: 'Esa cuenta ya no existe.' }, { status: 404 });
    }
    // En la bitácora, qué campos cambiaron: el teléfono y el correo, sin su valor.
    const cambios = [cargo !== (cuenta.cargo ?? '') ? `cargo: ${cargo || 'en blanco'}` : '',
      firma.telefono !== (cuenta.telefono ?? '') ? 'teléfono' : '', correo !== (cuenta.correo ?? '') ? 'correo' : ''].filter(Boolean);
    await anotar({ ...(await quienEs(req)), accion: 'Cambió la firma de cotización', detalle: `${cuenta.nombre} · ${cambios.join(', ') || 'sin cambios'}` });
    return NextResponse.json({ ok: true, firma, falta: faltaEnFirma(firma) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
});
