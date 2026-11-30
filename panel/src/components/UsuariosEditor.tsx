'use client';

/**
 * Las cuentas del panel.
 *
 * Existen para que la bitácora pueda decir **quién**. Con una clave
 * compartida por rol, cada línea decía "un encargado" y no servía para
 * preguntarle a nadie.
 *
 * **Poner la contraseña es una acción aparte de guardar la lista.** No es
 * un capricho de la interfaz: separadas, guardar un cambio de nombre no
 * puede dejar a alguien sin poder entrar.
 */
import AvisoFijo from './AvisoFijo';
import BotonGuardar from './BotonGuardar';
import { useEffect, useRef, useState } from 'react';
import { avisarChoque } from './AvisoFlotante';
import Ayuda from './Ayuda';
import { Aviso } from './CalendarView';
import Dialogo from './Dialogo';
import { LARGO_MINIMO_CLAVE, ROLES_DE_CUENTA, esRolDeCuenta, type Rol } from '@/lib/auth';
import { NOMBRE_ROL, RESUMEN_ROL, resumenRol } from '@/lib/roles';
import AyudaCorta from './AyudaCorta';
import CampoClave from './CampoClave';

interface Fila {
  nombre: string;
  usuario: string;
  rol: string;
  activo: boolean;
  tieneClave: boolean;
  /** Vista gerencia: ve todo el panel, edita solo lo de su rol. */
  gerencia?: boolean;
  /** Su rol en las otras empresas, por id. En blanco: no entra ahí. */
  roles?: Record<string, string>;
  /** Cómo firma en el pie de la cotización (2026-11-30). En blanco, su rol. */
  cargo?: string;
  /** Su correo en el pie de la cotización. En blanco, el general. */
  correo?: string;
}

const ENTRADA =
  'w-full rounded border border-hueso/20 bg-tinta px-2 py-1 text-sm ' +
  'focus:border-oro focus:outline-none';

export default function UsuariosEditor() {
  const [lista, setLista] = useState<Fila[] | null>(null);
  const [error, setError] = useState('');
  const [sinPermiso, setSinPermiso] = useState(false);
  const [sucio, setSucio] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [poniendoClave, setPoniendoClave] = useState<string | null>(null);
  const [clave, setClave] = useState('');
  // Las otras empresas encendidas (Fase 5): con ninguna, la pantalla es la de siempre.
  const [otras, setOtras] = useState<{ id: string; nombre: string }[]>([]);
  // Desde otra empresa las cuentas se ven y no se cambian.
  const [soloLectura, setSoloLectura] = useState('');

  /** La huella de las cuentas como se cargaron (2026-11-30, `lib/sinPisar.ts`). */
  const huella = useRef('');
  const cargar = () => fetch('/api/usuarios').then((r) => r.json())
    .then((d) => {
      if (d.error) { setSinPermiso(!!d.permiso); return setError(d.error); }
      setLista(d.usuarios); setSucio(false);
      setOtras(d.otrasEmpresas ?? []);
      setSoloLectura(d.soloLectura ? String(d.empresa ?? 'esta empresa') : '');
      huella.current = d.huella ?? '';
    })
    .catch((e) => setError(String(e)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void cargar(); }, []);

  async function guardar() {
    setGuardando(true);
    setAviso('');
    try {
      const r = await fetch('/api/usuarios', {
        method: 'PUT', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ usuarios: lista, huella: huella.current })
      });
      const d = await r.json();
      // Otra persona cambió las cuentas mientras estaban abiertas (una creada
      // desde *Vendedores*): se carga lo nuevo y se avisa.
      if (d.choque) { await cargar(); avisarChoque(d.error); }
      else if (d.error) { setError(d.error); setSinPermiso(!!d.permiso); }
      else { setLista(d.usuarios); setSucio(false); setError(''); huella.current = d.huella ?? ''; }
    } finally { setGuardando(false); }
  }

  async function ponerClave() {
    const r = await fetch('/api/usuarios', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ usuario: poniendoClave, clave })
    });
    const d = await r.json();
    if (d.error) return setAviso(d.error);
    setLista((antes) => (antes ?? []).map(
      (u) => (u.usuario === poniendoClave ? { ...u, tieneClave: true } : u)
    ));
    setAviso(`Contraseña puesta para ${poniendoClave}. Mándasela por un canal privado.`);
    setPoniendoClave(null);
    setClave('');
  }

  if (error) return <Aviso error={error} permiso={sinPermiso} />;
  if (!lista) return <p className="text-hueso/50">Cargando…</p>;

  const cambiar = (i: number, campo: keyof Fila, valor: string | boolean) => {
    const copia = lista.map((u) => ({ ...u }));
    if (campo === 'activo') copia[i].activo = Boolean(valor);
    else if (campo === 'gerencia') copia[i].gerencia = Boolean(valor);
    else (copia[i] as unknown as Record<string, string>)[campo] = String(valor);
    setLista(copia);
    setSucio(true);
  };
  const cambiarRolEn = (i: number, empresa: string, rol: string) => {
    const copia = lista.map((u) => ({ ...u, roles: { ...(u.roles ?? {}) } }));
    if (rol) copia[i].roles[empresa] = rol; else delete copia[i].roles[empresa];
    setLista(copia);
    setSucio(true);
  };

  return (
    <section>
      <h1 className="mb-1 text-xl font-bold uppercase tracking-wide">
        Cuentas<Ayuda tema="cuentas" />
      </h1>
      {/* En el computador los dos avisos van lado a lado (2026-11-21, el
          computador más compacto). */}
      <div className="lg:flex lg:items-start lg:gap-3">
      <AvisoFijo clave="usuarios-intro" className="mb-3 max-w-2xl lg:mb-4 lg:flex-1">
        Quién entra al panel y con qué permisos. <strong>Cada acción queda
        firmada con el nombre de esta lista</strong>, así que conviene una
        cuenta por persona y no una compartida — una línea de bitácora que
        diga "encargado" no sirve para preguntarle a nadie.
      </AvisoFijo>
      <AvisoFijo clave="usuarios-emergencia" className="mb-6 max-w-2xl lg:mb-4 lg:flex-1">
        <strong>Tu cuenta de administrador de Vercel sigue funcionando</strong>{' '}
        aunque esta lista quede vacía: es la puerta de emergencia para el día
        en que la planilla no responda.
      </AvisoFijo>
      </div>

      {soloLectura && (
        <p className="mb-4 rounded-lg border-2 border-ambar-fuerte/60 bg-ambar/10 px-3 py-2 text-sm">
          Estas son las cuentas que entran a <strong>{soloLectura}</strong>, con el rol que tienen acá.{' '}
          <strong>Se cambian en el panel de Brasas de Lo Pirque</strong>: son las mismas para las dos empresas.
        </p>
      )}
      {aviso && (
        <p className="mb-5 rounded border border-hueso/20 bg-panel px-3 py-2 text-sm">
          {aviso}
        </p>
      )}

      <fieldset disabled={!!soloLectura} className="min-w-0 disabled:opacity-80">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-hueso/50">
            <tr className="border-b border-hueso/10">
              <th className="py-2 pr-3">Nombre</th>
              <th className="w-40 py-2 pr-3">Usuario</th>
              <th className="w-64 py-2 pr-3 xl:w-[31rem]">Rol <RolesExplicados /></th>
              <th className="w-20 py-2 pr-3">Activo</th>
              <th className="w-44 py-2 pr-3">Contraseña</th>
              <th className="w-20 py-2" />
            </tr>
          </thead>
          <tbody>
            {lista.map((u, i) => (
              <tr key={i} className="border-b border-hueso/5 align-top">
                {/* **Todo lo de una cuenta parte a la misma altura** (2026-11-21,
                    regla *los formularios van alineados*): la celda del rol
                    es más alta —lleva el resumen debajo— y lo demás iba
                    centrado contra ella, 10px más abajo que el rol. Ahora la
                    fila va arriba y cada dato ocupa una banda de 40px, la del
                    botón *Vista gerencia*. */}
                <td className="py-2 pr-3">
                  <div className="flex min-h-[40px] items-center">
                  <input type="text" value={u.nombre} className={ENTRADA}
                    placeholder="Nombre y apellido"
                    onChange={(e) => cambiar(i, 'nombre', e.target.value)} />
                  </div>
                  {/* **Cómo firma la cotización** (2026-11-30, lo pidió el
                      cliente): su cargo y su correo van al pie del documento
                      que recibe el cliente, con su nombre. */}
                  <div className="mt-1 flex min-h-[40px] items-center gap-1">
                    <input type="text" value={u.cargo ?? ''} className={ENTRADA}
                      aria-label={`Cargo de ${u.nombre || 'la cuenta'} en la cotización`}
                      placeholder={`Cargo: ${NOMBRE_ROL[u.rol] ?? 'su rol'}`}
                      onChange={(e) => cambiar(i, 'cargo', e.target.value)} />
                    <AyudaCorta tema="cargoCotizacion" />
                  </div>
                  <div className="mt-1 flex min-h-[40px] items-center">
                    <input type="email" value={u.correo ?? ''} className={ENTRADA}
                      aria-label={`Correo de ${u.nombre || 'la cuenta'} en la cotización`}
                      placeholder="Correo: el general"
                      onChange={(e) => cambiar(i, 'correo', e.target.value)} />
                  </div>
                </td>
                <td className="py-2 pr-3">
                  <div className="flex min-h-[40px] items-center">
                  <input type="text" value={u.usuario} className={ENTRADA}
                    placeholder="sin espacios"
                    onChange={(e) => cambiar(i, 'usuario', e.target.value)} />
                  </div>
                </td>
                {/* **Desde 1280px, el rol y *Vista gerencia* van en una
                    fila** y la línea que resume el rol, debajo, a lo ancho
                    (2026-11-21): la columna angosta la partía en cinco
                    renglones y cada cuenta medía hasta 190px. */}
                <td className="py-2 pr-3">
                  <div className="xl:flex xl:flex-wrap xl:items-center xl:gap-x-3">
                  <div className="flex min-h-[40px] items-center xl:w-72">
                    <select value={u.rol} className={ENTRADA}
                      onChange={(e) => cambiar(i, 'rol', e.target.value)}>
                      {ROLES_DE_CUENTA.map((r) => (
                        <option key={r} value={r}>{NOMBRE_ROL[r] ?? r}</option>
                      ))}
                    </select>
                    {esRolDeCuenta(u.rol) && <RolExplicado rol={u.rol} />}
                  </div>
                  {/* La línea corta, siempre a la vista: es lo que se lee al
                      elegir. El detalle está detrás del `?`. */}
                  {RESUMEN_ROL[u.rol] && (
                    <p className="mt-1 text-[13px] leading-snug text-hueso/65 xl:order-3 xl:basis-full">
                      {RESUMEN_ROL[u.rol]}
                    </p>
                  )}
                  {/* **Vista gerencia** (2026-11-11): un agregado a la cuenta,
                      no un rol. Al administrador no le suma nada. */}
                  {u.rol !== 'admin' && (
                    <div className="mt-2 flex items-center xl:order-2 xl:mt-0">
                      <button type="button" aria-pressed={!!u.gerencia}
                        onClick={() => cambiar(i, 'gerencia', !u.gerencia)}
                        className={`boton min-h-[40px] ${u.gerencia
                          ? '!border-cielo-fuerte bg-cielo/15 font-semibold text-cielo-texto' : ''}`}>
                        {u.gerencia ? '✓ 👁 Vista gerencia' : '+ Vista gerencia'}
                      </button>
                      <AyudaCorta tema="vistaGerencia" />
                    </div>
                  )}
                  {/* **El rol en la otra empresa** (2026-11-23, Fase 5): la
                      cuenta es una sola; acá se dice si entra allá y con
                      qué rol. Sale solo si esa empresa está encendida. */}
                  {otras.map((e) => (
                    <label key={e.id} className="mt-2 flex min-h-[40px] items-center gap-2 text-[13px] xl:order-4 xl:basis-full">
                      <span className="shrink-0 font-semibold text-hueso/80">En {e.nombre}</span>
                      <select value={u.roles?.[e.id] ?? ''} className={`${ENTRADA} xl:w-72`}
                        onChange={(ev) => cambiarRolEn(i, e.id, ev.target.value)}>
                        <option value="">— No entra</option>
                        {ROLES_DE_CUENTA.map((r) => (
                          <option key={r} value={r}>{NOMBRE_ROL[r] ?? r}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                  </div>
                </td>
                <td className="py-2 pr-3">
                  <div className="flex min-h-[40px] items-center">
                  <input type="checkbox" checked={u.activo}
                    aria-label={`${u.usuario || 'Sin usuario'} puede entrar`}
                    className="h-4 w-4 accent-oro"
                    onChange={(e) => cambiar(i, 'activo', e.target.checked)} />
                  </div>
                </td>
                <td className="py-2 pr-3 text-xs">
                  <div className="flex min-h-[40px] items-center">
                  {sucio ? (
                    <span className="text-hueso/40">Guarda la lista primero</span>
                  ) : (
                    <>
                      <span className={u.tieneClave ? 'text-hueso/55' : 'text-ambar-texto'}>
                        {u.tieneClave ? 'Puesta' : 'Sin poner'}
                      </span>
                      <button
                        onClick={() => { setPoniendoClave(u.usuario); setClave(''); setAviso(''); }}
                        className="ml-2 text-oro hover:underline">
                        {u.tieneClave ? 'Cambiar' : 'Poner'}
                      </button>
                    </>
                  )}
                  </div>
                </td>
                <td className="whitespace-nowrap py-2 text-right">
                  <div className="flex min-h-[40px] items-center justify-end">
                  <button
                    onClick={() => { setLista(lista.filter((_, k) => k !== i)); setSucio(true); }}
                    className="text-hueso/60 hover:text-rojo-texto">Quitar</button>
                  </div>
                </td>
              </tr>
            ))}
            {lista.length === 0 && (
              <tr><td colSpan={6} className="py-6 text-sm text-hueso/50">
                Todavía no hay cuentas. Apreta <strong>Agregar cuenta</strong>.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* En el computador, *Desactivar o quitar una cuenta* y su `?` van en
          la fila de los botones (2026-11-22, la regla del espacio). */}
      <div className="mt-5 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
      <div className="flex flex-wrap items-center gap-3 lg:contents">
        <button
          onClick={() => {
            setLista([...lista, { nombre: '', usuario: '', rol: 'encargado',
                                  activo: true, tieneClave: false }]);
            setSucio(true);
          }}
          className="boton">
          Agregar cuenta
        </button>
        <span className="flex-1 lg:order-2" />
        {sucio && <span className="text-xs text-hueso/50 lg:order-2">Hay cambios sin guardar.</span>}
        <div className="lg:order-2"><BotonGuardar sucio={sucio} guardando={guardando} onClick={guardar} /></div>
      </div>

      <p className="mt-6 flex items-center text-[14px] text-hueso/70 lg:order-1 lg:mt-0">
        Desactivar o quitar una cuenta
        <AyudaCorta titulo="Desactivar o quitar una cuenta">
          <p><strong>Desmarcar "activo" cierra la puerta, quitar borra la cuenta.</strong>{' '}
            Lo primero es lo que corresponde cuando alguien deja el equipo: sus
            líneas de la bitácora siguen diciendo quién fue.</p>
          <p><strong>Ojo:</strong> una sesión abierta sigue viva hasta que caduca
            (7 días). Para echar a alguien ya mismo hay que cambiar{' '}
            <code>PANEL_CLAVE</code> en Vercel, que cierra todas las sesiones.</p>
        </AyudaCorta>
      </p>
      </div>

      {poniendoClave && (
        <Dialogo titulo={`Contraseña de ${poniendoClave}`}
                 onCerrar={() => setPoniendoClave(null)}>
          <p className="mt-3 flex items-center text-[14px] text-hueso/70">
            Al menos {LARGO_MINIMO_CLAVE} caracteres.
            <AyudaCorta titulo="La contraseña">
              <p><strong>Larga antes que rara</strong>: tres o cuatro palabras pegadas aguantan más que ocho
                caracteres con símbolos, y se pueden dictar por teléfono.</p>
              <p>No queda guardada en ninguna parte legible, ni siquiera para ti:
                la planilla solo guarda una huella. Si se pierde, se pone una nueva.</p>
            </AyudaCorta>
          </p>
          <CampoClave value={clave} autoFocus className="mt-4" entrada={ENTRADA}
            placeholder="nueva contraseña" autoComplete="new-password"
            onChange={(e) => setClave(e.target.value)} />
          <div className="mt-5 flex items-center gap-3">
            <span className="flex-1" />
            <button onClick={() => setPoniendoClave(null)}
              className="boton">
              Cancelar
            </button>
            <button onClick={ponerClave} disabled={clave.length < LARGO_MINIMO_CLAVE}
              className="boton boton-relleno min-h-[40px] disabled:opacity-40">
              Guardar contraseña
            </button>
          </div>
        </Dialogo>
      )}
      </fieldset>
    </section>
  );
}

/**
 * El `?` de un rol: qué puede, **sacado de `PERMISOS`** a través de
 * `resumenRol()`. No hay texto escrito a mano que pueda quedar viejo.
 */
function RolExplicado({ rol }: { rol: Rol }) {
  // **Solo lo que puede** (2026-11-11, lo pidió el cliente): una lista de
  // lo que no puede era el doble de larga y tapaba lo que importa. Lo que no
  // está en la lista no es de este rol. El administrador puede todo: la
  // lista serían todas las líneas para decir eso mismo.
  const { puede, noPuede } = resumenRol(rol);
  return (
    <AyudaCorta titulo={`Rol: ${NOMBRE_ROL[rol] ?? rol}`}>
      <p>{RESUMEN_ROL[rol]}</p>
      {noPuede.length > 0 && (
        <>
          <p className="font-semibold text-verde-texto">Puede</p>
          <ul className="list-disc pl-5 text-[14px]">{puede.map((f) => <li key={f}>{f}</li>)}</ul>
        </>
      )}
    </AyudaCorta>
  );
}

/** El `?` de la columna: los roles lado a lado, una línea cada uno. */
function RolesExplicados() {
  return (
    <AyudaCorta titulo="Los roles">
      {ROLES_DE_CUENTA.map((r) => (
        <p key={r}><strong>{NOMBRE_ROL[r] ?? r}:</strong> {RESUMEN_ROL[r]}</p>
      ))}
      <p className="text-hueso/65">El rol se aplica al volver a entrar: quien ya tiene la sesión abierta tiene que salir y entrar.</p>
    </AyudaCorta>
  );
}
