import { empresaDe, empresasEncendidas, esDePrueba, fichaDe } from '@/lib/empresas';
import type { Metadata } from 'next';
import './globals.css';
import Cabecera from '@/components/Cabecera';
import { SesionCliente } from '@/components/SesionCliente';
import Recorrido from '@/components/Recorrido';
import AvisoFlotante from '@/components/AvisoFlotante';
import Movimientos from '@/components/Movimientos';
import { headers } from 'next/headers';
import { leerSesion, secretoDeSesion, cookieDe, COOKIE_SESION } from '@/lib/sesion';

export const metadata: Metadata = {
  title: 'Reservas — Brasas de Lo Pirque',
  // Uso interno: que no lo indexe nadie aunque quede accesible.
  robots: { index: false, follow: false },
  // Guardado en la pantalla de inicio del iPhone, abre como app: es lo que
  // deja llegar los avisos al celular (2026-12-18).
  appleWebApp: { capable: true, title: 'Panel', statusBarStyle: 'default' }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // El rol se deriva acá, en el servidor, para que la barra no le ofrezca al
  // encargado enlaces que le van a devolver 403. **No es la protección**:
  // esa está en cada ruta. Esto es para no mentirle a quien mira.
  //
  // El nombre va a la barra por un motivo concreto: con cuentas compartidas
  // nadie sabía con cuál estaba entrando, y ahora cada acción queda firmada.
  // Ver quién eres antes de tocar algo es parte de que la bitácora sirva.
  const sesion = await leerSesion(
    cookieDe(headers().get('cookie'), COOKIE_SESION), secretoDeSesion(process.env)
  );
  // **El botón 💬 Comentar, siempre** (2026-11-26): los comentarios pasaron a
  // la planilla del panel, así que hay dónde anotarlos en producción y en
  // cada versión de prueba. Antes aparecía solo con `COMENTARIOS_SHEET_ID`.
  const conComentar = true;
  // **De qué empresa es esta dirección** (2026-11-23, Fase 5), y a cuáles
  // puede pasar la cuenta. Con una sola empresa encendida no se dibuja nada.
  const encendidas = empresasEncendidas(process.env);
  const empresa = fichaDe(empresaDe(headers(), process.env), process.env);
  // En una versión de prueba la empresa se elige con un botón, en la entrada.
  const elegir = esDePrueba(process.env) && encendidas.length > 1
    ? encendidas.map((e) => ({ id: e.id, nombre: e.nombre })) : [];
  const otras = encendidas.filter((e) => e.id !== empresa.id && (sesion?.otras ?? []).includes(e.id))
    .map((e) => ({ id: e.id, nombre: e.nombre }));
  return (
    <html lang="es" data-tema="claro">
      <head>
        {/*
          **El tema se pinta antes de dibujar nada.** Si esperara a React, cada
          carga aparecería con el tema por defecto y pegaría un salto al otro
          un instante después — el clásico parpadeo, que además desconcierta
          justo a quien menos maneja estos sistemas.

          Por eso es un guión bloqueante de tres líneas en el `<head>`: no hay
          forma de leer `localStorage` en el servidor, porque el tema es de
          cada navegador y el HTML de Next se sirve igual para todos.

          Va entre `try` porque en navegación privada `localStorage` lanza al
          tocarlo, y un error acá dejaría la página entera en blanco.
        */}
        <script dangerouslySetInnerHTML={{ __html:
          "try{var t=localStorage.getItem('brasas-tema');"
          + "if(t==='oscuro')document.documentElement.dataset.tema='oscuro'}catch(e){}"
        }} />
      </head>
      <body className="min-h-screen">
        <Cabecera rol={sesion?.rol ?? ''} usuario={sesion?.usuario ?? ''} gerencia={sesion?.gerencia === true}
          rolReal={sesion?.rolReal ?? ''} verComoHasta={sesion?.rolReal ? sesion.expira : 0}
          conComentar={conComentar} empresa={empresa.nombre} variasEmpresas={encendidas.length > 1} otras={otras} elegir={elegir} />
        <Recorrido rol={sesion?.rol ?? ''} />
        {/* El rol y la vista gerencia, para que cada pantalla sepa qué se
            mira y qué se toca (ver `usarSoloMira()`). */}
        <SesionCliente rol={sesion?.rol ?? ''} gerencia={sesion?.gerencia === true} avisos={sesion?.avisos ?? []}>
          {/* **En el computador, la página parte más arriba** (2026-11-21):
              16px en vez de 32 bajo la barra, solo desde 1024px y solo en las
              pantallas del panel —las que llevan la barra entera, que se
              marca con `data-marco="panel"` en `Cabecera`—. El `<main>` es
              hermano de esa barra, y por eso alcanza con `peer`. */}
          <main className="mx-auto max-w-7xl px-3 py-5 sm:px-5 lg:py-8 lg:peer-data-[marco=panel]:pt-4">{children}</main>
        </SesionCliente>
        <AvisoFlotante />
        {/* Volver al lugar y abrir centrado, en todo el panel (2026-12-08). */}
        <Movimientos />
      </body>
    </html>
  );
}
