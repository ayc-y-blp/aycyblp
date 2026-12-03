'use client';

/**
 * La barra de navegación, marcando dónde estás.
 *
 * Es un componente de cliente solo por eso: `usePathname` necesita el
 * navegador. El resto del layout sigue siendo de servidor.
 *
 * **Son pastillas, no una lista de enlaces** (2026-11-01). Lo pidió el
 * cliente mirándola en el teléfono: *"no se siente cero PlayStation, se
 * parece a una lista de máquina de escribir"*. Y era eso: nueve textos de
 * 14px al 70%, envueltos en dos renglones, sin nada que dijera que se
 * aprietan. **El menú no cambió** —las mismas páginas, el mismo orden, la
 * misma tabla de permisos—; cambió cómo se ve.
 *
 * La página actual se marca de tres formas a la vez y no solo con color:
 * `aria-current` para los lectores de pantalla, **la pastilla rellena de
 * dorado** —que se distingue por forma, no solo por color— y el contraste
 * del texto. Quien no distinga el dorado del hueso igual ve cuál es.
 */
import { usePathname } from 'next/navigation';
import { ROL, puedeVer, type Rol } from '@/lib/auth';
import { PAGINAS, SECCIONES_MENU } from '@/lib/paginas';
import { COLOR_BANDA, marcoGrupo } from './TarjetaLista';

// La lista vive en `lib/paginas.ts` (2026-11-12): la usan también la ayuda
// por rol y sus pruebas, que no pueden importar un componente.
export { PAGINAS };

/** Las páginas del menú de esta cuenta, con el nombre que lleva cada una. */
export function paginasDelMenu(rol: string, gerencia = false) {
  return PAGINAS.filter((p) => !p.fueraDelMenu && puedeVer(rol as Rol, p.accion, gerencia)
    // *Firmas* (2026-12-01): quien entra a *Vendedores* lo tiene ahí, en cada ficha.
    && !(p.href === '/firmas' && puedeVer(rol as Rol, 'vendedores', gerencia)))
    .map((p) => ({ ...p, texto: p.href === '/vendedores' && rol === ROL.vendedor ? 'Mi resumen' : p.texto }));
}

/** Si la ruta es la de esa página (o algo que cuelga de ella). */
export function esAqui(ruta: string, href: string) {
  return href === '/' ? ruta === '/' : ruta.startsWith(href);
}

/**
 * **El ☰ Menú por secciones** (2026-12-03, lo pidió el cliente: *"necesitamos
 * el botón menú también para el computador… secciones, pero no que tenga que
 * apretar otro botón… de forma videojuego amigable"*). Eligió cinco secciones
 * —Operación, Ventas, Registros, Pagos e informe y Configuración— con *Mi
 * panel* aparte, y que *☰ Menú* abra un panel con todas a la vista.
 *
 * Cada sección es un grupo con su color (`marcoGrupo`) y su banda rellena, y
 * sus páginas son botones grandes: **un toque y se llega**, sin submenús. En
 * el computador las secciones van lado a lado; en el celular, una debajo de
 * la otra, con los botones de a dos. Una sección sin páginas para esa cuenta
 * no se dibuja. La página actual va rellena, con ✓.
 */
export function SeccionesMenu({ rol, gerencia = false, onIr }: { rol: string; gerencia?: boolean; onIr?: () => void }) {
  const ruta = usePathname();
  const paginas = paginasDelMenu(rol, gerencia);
  const secciones = SECCIONES_MENU
    .map((s) => ({ ...s, paginas: paginas.filter((p) => p.seccion === s.clave) }))
    .filter((s) => s.paginas.length > 0);
  return (
    <nav aria-label="Menú" className="grid gap-3 lg:auto-cols-fr lg:grid-flow-col">
      {secciones.map((s) => (
        <section key={s.clave} className={`${marcoGrupo(s.tono)} overflow-hidden`}>
          <h2 data-banda-grupo={s.tono}
            className={`flex min-h-[40px] items-center gap-2 whitespace-nowrap px-3 py-1.5 text-[15px] font-extrabold uppercase tracking-wide text-tinta ${COLOR_BANDA[s.tono]}`}>
            <span aria-hidden className="text-[18px]">{s.icono}</span>{s.titulo}
          </h2>
          <div className="grid grid-cols-2 gap-2 p-2 lg:grid-cols-1">
            {s.paginas.map(({ href, texto }) => {
              const aqui = esAqui(ruta, href);
              return (
                <a key={href} href={href} onClick={onIr} aria-current={aqui ? 'page' : undefined}
                  className={`tecla boton min-h-[44px] justify-start !px-3 text-[15px] font-semibold ${aqui ? 'boton-relleno' : 'bg-panel'}`}>
                  {aqui && <span aria-hidden>✓</span>}{texto}
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </nav>
  );
}

export default function Nav({ rol, gerencia = false, enMenu = false }: { rol: string; gerencia?: boolean; enMenu?: boolean }) {
  const ruta = usePathname();

  // `flex-wrap`: la barra envuelve en vez de empujar. Con nueve páginas ya no
  // cabe en un teléfono, y una barra que no cabe se lleva toda la página
  // hacia el costado — el panel entero quedaba con scroll horizontal.
  //
  // **Se descartó la fila que se desplaza de lado**, que es lo que haría una
  // app: esconde la mitad de las páginas detrás de un gesto que hay que
  // adivinar, y este panel lo usa gente a la que recién se le enseñó dónde
  // queda cada cosa. Envolver ocupa más alto y no esconde nada.

  return (
    // **En el computador, 6px entre botones y 10px adentro** (2026-11-23): con
    // *Caja* el menú del administrador ya no cabía en una fila a 1280px.
    <nav className={enMenu ? 'grid grid-cols-2 gap-2' : 'flex flex-wrap gap-2 lg:gap-1.5'}>
      {/* Con vista gerencia aparecen también las que solo se miran. */}
      {paginasDelMenu(rol, gerencia).map(({ href, texto }) => {
        // La raíz calza exacto; las demás también con lo que cuelgue de
        // ellas. /dia/2026-11-14 no es ninguna de las tres, así que ahí no
        // se marca nada, que es correcto: no es una página del menú.
        const aqui = href === '/' ? ruta === '/' : ruta.startsWith(href);
        return (
          <a key={href} href={href}
             aria-current={aqui ? 'page' : undefined}
             className={`tecla boton ${enMenu ? 'min-h-[44px] justify-start !px-3 text-[15px]' : 'rounded-full lg:!px-2.5'} ${aqui ? 'boton-relleno' : ''}`}>
            {texto}
          </a>
        );
      })}
    </nav>
  );
}
