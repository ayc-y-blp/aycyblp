'use client';

/**
 * La barra de arriba.
 *
 * **En la página del trabajador no hay barra.** No es cosmético: todos los
 * enlaces del panel le pedirían una contraseña que no tiene, así que una
 * barra ahí sería una fila de puertas cerradas. Lo que ve es su propia
 * página y nada más. Lo mismo en la pantalla de entrada.
 *
 * **El botón de salir existe desde que hay sesión con cookie.** Con
 * autenticación básica no se podía: el navegador recordaba la credencial
 * hasta cerrarlo entero, y en un equipo que comparte dispositivos eso
 * significaba que el turno siguiente entraba como el anterior — justo lo
 * que la bitácora necesita que no pase.
 *
 * **Son dos filas y no una sola que envuelve** (2026-11-01). Antes la marca,
 * las nueve páginas, el tema, el nombre y el botón de salir iban todos en un
 * mismo `flex-wrap`, así que en un teléfono se mezclaban: el nombre de la
 * cuenta podía terminar entre dos páginas del menú. Arriba va **quién eres y
 * dónde estás** —la marca, el tema, la cuenta y salir—; abajo, **a dónde
 * puedes ir**. Son dos preguntas distintas y ahora se ven distintas.
 */
import AyudaCorta from './AyudaCorta';
import { BotonVerComo, FranjaVerComo } from './VerComo';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Nav, { PAGINAS, SeccionesMenu, esAqui, paginasDelMenu } from './Nav';
import { puede, puedeVer, type Rol } from '@/lib/auth';
import { NOMBRE_ROL } from '@/lib/roles';
import BotonTema from './BotonTema';
import Comentar from './Comentar';

export default function Cabecera({ rol, usuario, gerencia = false, rolReal = '', verComoHasta = 0, conComentar = false,
  empresa = 'Brasas de Lo Pirque', variasEmpresas = false, otras = [], elegir = [] }: {
  rol: string; usuario: string; gerencia?: boolean;
  /** De qué empresa es esta dirección (Fase 5). */
  empresa?: string;
  /** Si hay más de una empresa encendida: recién ahí se nombra en la barra. */
  variasEmpresas?: boolean;
  /** Las otras empresas a las que esta cuenta puede pasar. */
  otras?: { id: string; nombre: string }[];
  /** Solo en una versión de prueba: las empresas entre las que se elige al entrar. */
  elegir?: { id: string; nombre: string }[];
  /** Si se dibuja 💬 Comentar (desde el 2026-11-26, siempre: viven en la planilla del panel). */
  conComentar?: boolean;
  /** 'admin' si es un administrador mirando como otro rol ("ver como"). */
  rolReal?: string;
  /** Cuándo se cierra la vista "ver como", en segundos desde epoch. */
  verComoHasta?: number;
}) {
  const ruta = usePathname();
  // **Vista gerencia** (2026-11-11): la página que se está mirando, y si se
  // ve solo por la gerencia —o sea, que el rol no la puede cambiar—.
  const pagina = [...PAGINAS].sort((a, b) => b.href.length - a.href.length)
    .find((p) => (p.href === '/' ? ruta === '/' : ruta.startsWith(p.href)));
  const soloMira = !!pagina && gerencia && !puede(rol as Rol, pagina.accion)
    && puedeVer(rol as Rol, pagina.accion, gerencia);
  // Ni la página del trabajador ni la planilla del grupo llevan barra:
  // todos sus enlaces pedirían una contraseña que quien las abre no tiene.
  //
  // **El presupuesto tampoco**, y ahí es más fuerte todavía: lo abre un
  // cliente, no alguien del equipo. Una barra con "Turnos" y "Bitácora"
  // sobre una cotización diría que hay un panel detrás al que asomarse.
  const esDeTrabajador = ruta.startsWith('/mi/') || ruta.startsWith('/semana/')
                      || ruta.startsWith('/presupuesto/')
                      || ruta.startsWith('/contrato/');
  const esEntrada = ruta === '/login';

  // Pasar a la otra empresa (Fase 5): el servidor arma un pase de un minuto
  // y la otra dirección lo canjea por una sesión, sin pedir la clave.
  const [pasando, setPasando] = useState('');
  /**
   * **El ☰ Menú** (2026-12-03). Primero solo en el celular (*"para los roles
   * que tengan más que 4 botones de menú, se debería poner el típico botón de
   * menú"*), y el mismo día **también en el computador**, por secciones
   * (*"necesitamos el botón menú también para el computador… de forma
   * videojuego amigable"*). Con más de cuatro páginas, la barra trae *Mi
   * panel* aparte y *☰ Menú* con la página en que se está; un toque abre un
   * panel con las cinco secciones a la vista (`SeccionesMenu`). Se cierra al
   * ir a una página, con ✕, con Escape o tocando fuera. En el celular, el
   * panel suma *Ver como*, *Ayuda*, *Coméntame* y *Salir*; en el computador
   * esos siguen en la barra.
   */
  const [menuAbierto, setMenuAbierto] = useState(false);
  async function pasar(a: string) {
    setPasando(a);
    try {
      const r = await fetch('/api/sesion/pasar', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a })
      });
      const d = await r.json();
      if (d.ir) { window.location.href = d.ir; return; }
      alert(d.error ?? 'No se pudo pasar a la otra empresa.');
    } catch { alert('No se pudo pasar a la otra empresa.'); }
    setPasando('');
  }

  async function salir() {
    await fetch('/api/sesion', { method: 'DELETE' });
    window.location.href = '/login';
  }

  const delMenu = paginasDelMenu(rol, gerencia);
  // **Cuándo va el ☰ Menú** (2026-12-03, regla del cliente: *"celular desde
  // 5 botón menú… computador desde 7 botones"*; el mismo día, al medir que en una fila caben 14, *"desde 12"*). Con menos, las pastillas.
  const conMenu = delMenu.length >= 5;
  const conMenuPc = delMenu.length >= 12;
  const miPanel = delMenu.find((p) => p.href === '/tareas');
  const enMiPanel = !!miPanel && esAqui(ruta, miPanel.href);
  // Cerrar con Escape o tocando fuera del panel y del botón.
  const zonaMenu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menuAbierto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuAbierto(false); };
    const toque = (e: PointerEvent) => {
      if (zonaMenu.current && !zonaMenu.current.contains(e.target as Node)) setMenuAbierto(false);
    };
    document.addEventListener('keydown', tecla);
    document.addEventListener('pointerdown', toque);
    return () => { document.removeEventListener('keydown', tecla); document.removeEventListener('pointerdown', toque); };
  }, [menuAbierto]);
  return (
    // **El marco, más compacto en el computador** (2026-11-21, lo pidió el
    // cliente: *"se puede compactar todas las vistas en el computador un poco
    // más, sin perder la regla PlayStation"*). Desde 1024px la barra lleva
    // menos aire arriba, abajo y entre sus dos filas (de 109 a 97px); los
    // botones siguen en 36px y la letra no cambia. `data-marco="panel"` le
    // avisa al `<main>` de `layout.tsx` que también suba: las páginas que se
    // mandan afuera —el link personal, la planilla semanal, la cotización, el
    // contrato— y la entrada no lo llevan, y quedan como estaban.
    <header data-marco={esDeTrabajador || esEntrada ? undefined : 'panel'}
      className="peer border-b border-hueso/10">
      <div className={`relative mx-auto max-w-7xl px-3 py-3 sm:px-5 ${esDeTrabajador || esEntrada ? '' : 'lg:py-2'}`}>
        {esDeTrabajador || esEntrada ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold uppercase tracking-widest text-oro">
              {empresa}
            </span>
            {/* En la pantalla de entrada sí, porque es la primera que se abre
                y es donde alguien se encuentra con el tema que no quería. En
                la página del trabajador no: ahí la barra es una sola palabra
                y el botón sería el único control de una página de lectura. */}
            {/* **Versión de prueba: a qué empresa se entra** (2026-11-23). En
                producción lo dice la dirección y esto no se dibuja. */}
            {esEntrada && elegir.length > 1 && (
              <span className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="font-semibold text-ambar-texto">🧪 Versión de prueba · entrar a:</span>
                {elegir.map((e) => (
                  <a key={e.id} href={`/api/empresa?a=${e.id}`} aria-current={e.nombre === empresa ? 'true' : undefined}
                    className={`boton min-h-[40px] ${e.nombre === empresa ? '!border-oro bg-oro/10 font-bold text-oro' : ''}`}>
                    {e.nombre === empresa ? '✓ ' : ''}{e.nombre}
                  </a>
                ))}
              </span>
            )}
            {esEntrada && (<><span className="flex-1" /><BotonTema /></>)}
          </div>
        ) : (
          <>
            {/* **Ver como** (2026-11-12): mientras el administrador mira como
                otro rol, esta franja va arriba en todas las pantallas. Es la
                puerta de vuelta, y tiene que estar aunque el menú de ese rol
                sea una sola pastilla. */}
            {rolReal && <FranjaVerComo rol={rol} hasta={verComoHasta} />}
            {/* Fila 1: quién eres y dónde estás. */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {conMenu && (
                <button type="button" onClick={() => setMenuAbierto((v) => !v)} aria-expanded={menuAbierto}
                  aria-controls="menu-secciones" data-menu-boton
                  className={`tecla flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-xl border-[3px] border-oro bg-oro px-3.5 text-[17px] font-extrabold uppercase tracking-wide text-tinta shadow-md lg:min-h-[44px] ${conMenuPc ? '' : 'lg:hidden'}`}>
                  <span aria-hidden className="flex w-6 flex-col gap-[5px]">
                    {menuAbierto ? <span className="text-center text-[22px] leading-none">✕</span> : <><span className="h-[3px] rounded bg-tinta" /><span className="h-[3px] rounded bg-tinta" /><span className="h-[3px] rounded bg-tinta" /></>}
                  </span>
                  Menú
                </button>
              )}
              {conMenu && miPanel && (
                <a href={miPanel.href} aria-current={enMiPanel ? 'page' : undefined}
                  // **Delineado, nunca relleno como ☰ Menú** (2026-12-03, lo
                  // marcó el cliente con una foto: *"estos dos botones no
                  // pueden ir en el mismo diseño, distinguir"*): borde y letra
                  // dorados; estando en Mi panel, un anillo y ✓.
                  className={`tecla boton min-h-[48px] shrink-0 rounded-xl !border-2 !border-oro !bg-transparent !px-3 text-[16px] font-bold !text-oro lg:min-h-[40px] ${enMiPanel ? 'ring-2 ring-oro ring-offset-2 ring-offset-tinta' : ''} ${conMenuPc ? '' : 'lg:hidden'}`}>
                  <span aria-hidden>🏠</span> {miPanel.texto}{enMiPanel && <span aria-hidden> ✓</span>}
                </a>
              )}
              {/* **Sin la palabra RESERVAS** (2026-12-03, lo marcó el cliente
                  con una foto de Extras: *"aún aparece la palabra reservas en
                  una sección nada que ver"*): era la marca del panel y se leía
                  como el nombre de la pantalla. A la portada se va con
                  *🏠 Mi panel*. */}
              {/* **En qué empresa estás** (2026-11-23, Fase 5): con dos
                  empresas el panel se ve igual en las dos direcciones, y
                  esto es lo que dice cuál es. Con una sola no se dibuja. */}
              {variasEmpresas && (
                <span className="rounded-full border-2 border-oro/60 bg-oro/10 px-2.5 py-0.5 text-[13px] font-bold text-oro">
                  {empresa}
                </span>
              )}
              {otras.map((e) => (
                <button key={e.id} type="button" onClick={() => pasar(e.id)} disabled={!!pasando}
                  className="tecla boton" title={`Pasar al panel de ${e.nombre}, con tu misma cuenta`}>
                  {pasando === e.id ? 'Pasando…' : `⇄ Ir a ${e.nombre}`}
                </button>
              ))}
              <span className="flex-1" />
              <BotonTema />
              {usuario && (
                <>
                  {/* El nombre de la cuenta ya no va a 12px y al 45%: es el
                      dato que contesta "¿con cuál estoy adentro?", y la
                      bitácora depende de que alguien se dé cuenta. */}
                  <span className="text-[13px] text-hueso/70">
                    {usuario}
                    <span className="ml-1 text-hueso/50">· {NOMBRE_ROL[rol] ?? rol}</span>
                  </span>
                  {gerencia && (
                    <span className="rounded-full border-2 border-cielo-fuerte/60 bg-cielo/10 px-2.5 py-0.5
                                     text-[13px] font-semibold text-cielo-texto">👁 Vista gerencia</span>
                  )}
                  <span className={conMenu ? 'hidden lg:contents' : 'contents'}>
                  {rol === 'admin' && !rolReal && <BotonVerComo />}
                  {/* La ayuda del rol y el canal de comentarios (2026-11-12):
                      en todas las pantallas, al lado de quién eres. */}
                  <a href="/ayuda" aria-current={ruta.startsWith('/ayuda') ? 'page' : undefined}
                    className={`tecla boton ${ruta.startsWith('/ayuda') ? 'border-oro text-oro' : ''}`}>
                    ❓ Ayuda
                  </a>
                  {conComentar && <Comentar />}
                  <button onClick={salir} className="tecla boton">Salir</button>
                  </span>
                </>
              )}
            </div>
            {/* Fila 2: a dónde puedes ir, con cuatro páginas o menos. */}
            {!conMenuPc && (
              <div className={`mt-3 lg:mt-2 ${conMenu ? 'hidden lg:block' : ''}`}>
                <Nav rol={rol} gerencia={gerencia} />
              </div>
            )}
            {conMenu && menuAbierto && (
              // Sin ☰ en el computador, el panel tampoco se ve ahí.
              <>
                {/* En el computador, un panel encima con lo de atrás oscurecido
                    (tocar ahí lo cierra). **En el celular no es una ventana:
                    baja desde el botón** (2026-12-03, lo pidió el cliente: *"que
                    salga íntegramente, que no sea otro pop-up, sino… como un
                    slide… se abre el menú como desde este punto del botón"*): va
                    en la barra misma, entero y sin barra de desplazamiento
                    propia, y empuja la página hacia abajo (`menu-baja`). */}
                <div aria-hidden className={`fixed inset-0 z-40 hidden bg-black/40 ${conMenuPc ? 'lg:block' : ''}`} />
                <div id="menu-secciones" ref={zonaMenu} data-menu-panel
                  className={`menu-baja mt-3 rounded-2xl border-[3px] border-oro bg-tinta p-3 shadow-xl ${conMenuPc ? '' : 'lg:hidden'} lg:absolute lg:inset-x-4 lg:top-full lg:z-50 lg:-mt-1 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto lg:shadow-2xl`}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-[16px] font-extrabold uppercase tracking-wide text-oro">☰ Menú</span>
                    <span className="flex-1" />
                    <button type="button" onClick={() => setMenuAbierto(false)}
                      className="tecla boton min-h-[40px] !px-3 font-bold" aria-label="Cerrar el menú">✕ Cerrar</button>
                  </div>
                  <SeccionesMenu rol={rol} gerencia={gerencia} onIr={() => setMenuAbierto(false)} />
                  {usuario && (
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t-2 border-hueso/20 pt-3 lg:hidden [&>*]:w-full [&>*>button]:w-full">
                      {rol === 'admin' && !rolReal && <BotonVerComo />}
                      <a href="/ayuda" className="tecla boton min-h-[44px]">❓ Ayuda</a>
                      {conComentar && <Comentar />}
                      <button onClick={salir} className="tecla boton min-h-[44px]">Salir</button>
                    </div>
                  )}
                </div>
              </>
            )}
            {soloMira && (
              <p className="mt-3 rounded-xl border-2 border-cielo-fuerte/60 bg-cielo/10 px-3 py-2 text-[14px]">
                <strong className="text-cielo-texto">👁 Vista gerencia: acá solo miras.</strong>
                <AyudaCorta titulo="Vista gerencia">
                  Tu rol ({NOMBRE_ROL[rol] ?? rol}) no cambia esta pantalla; si algo hay que corregir, pídeselo a quien la tiene a cargo.
                </AyudaCorta>
              </p>
            )}
          </>
        )}
      </div>
    </header>
  );
}
