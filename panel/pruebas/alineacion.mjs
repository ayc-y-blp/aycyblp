/**
 * **La regla de los formularios alineados, mirada en pantalla** (2026-11-21).
 * Se usa dentro de cualquier revisión con Playwright, igual que
 * `revisarPlayStation()`:
 *
 *   import { revisarAlineacion } from './pruebas/alineacion.mjs';
 *   const problemas = await revisarAlineacion(page);  // [] si está todo bien
 *
 * Nació de tres fotos del cliente del mismo día: un campo pegado a su nombre
 * porque la palabra era más corta, un `?` que empujaba su campo hacia abajo
 * respecto de los de al lado, y *Correo del comprobante* partido en dos
 * renglones, que hacía lo mismo. *"Revisa el panel por estas falencias de
 * diseño… sobre todo todos los popups."*
 *
 * Mira lo que se ve en ese momento —si hay una ventana abierta, solo la
 * ventana— y avisa de tres cosas:
 *
 * - **Un salto**: dos campos de una misma fila que no parten a la misma
 *   altura. Es lo que hace un `?` o un nombre de dos renglones sobre uno solo
 *   de ellos.
 * - **Un nombre partido**: el nombre de un campo en dos renglones.
 * - **Un borde que casi calza**: dos campos de filas distintas cuyos bordes
 *   izquierdos difieren entre 2 y 12px. Más que eso es otra columna; menos,
 *   es la misma. Entre medio es un descuido.
 *
 * No reemplaza al ojo: no sabe si una columna está bien elegida, solo si las
 * cosas que deberían calzar, calzan.
 */
export async function revisarAlineacion(page) {
  return page.evaluate(() => {
    const problemas = [];
    const raiz = [...document.querySelectorAll('[role="dialog"]')].at(-1) ?? document.querySelector('main') ?? document.body;
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      // Un campo transparente no se ve (2026-11-23): el calendario del
      // navegador detrás de *📅 Elegir…* (`ElegirFecha`) se mide por su botón.
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0';
    };
    const nombreDe = (el) => (el.getAttribute('aria-label') || el.getAttribute('placeholder')
      || el.closest('label')?.innerText || el.innerText || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);

    // Los campos: lo que se escribe o se elige. Las casillas y los botones de
    // opción son otra cosa (van al lado de su texto, no bajo un nombre).
    const campos = [...raiz.querySelectorAll('input, select, textarea')]
      .filter((el) => !['checkbox', 'radio', 'hidden', 'file', 'range'].includes(el.type) && visible(el));
    const caja = new Map(campos.map((el) => [el, el.getBoundingClientRect()]));

    // 1. Saltos: dentro del contenedor más cercano que tiene otro campo, los
    //    que comparten fila (se solapan en vertical) tienen que partir juntos.
    const vistos = new Set();
    for (const a of campos) {
      let grupo = a.parentElement;
      while (grupo && grupo !== raiz && campos.filter((c) => grupo.contains(c)).length < 2) grupo = grupo.parentElement;
      if (!grupo) continue;
      const ra = caja.get(a);
      for (const b of campos) {
        if (b === a || !grupo.contains(b)) continue;
        const rb = caja.get(b);
        const solape = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (solape < Math.min(ra.height, rb.height) * 0.4) continue;      // otra fila
        const arriba = Math.abs(ra.top - rb.top), abajo = Math.abs(ra.bottom - rb.bottom);
        const centro = Math.abs((ra.top + ra.bottom) - (rb.top + rb.bottom)) / 2;
        // Distinto alto y bien centrados entre sí no es un salto.
        if (arriba < 2 || centro < 1.5 || (abajo < 1.5)) continue;
        const llave = [nombreDe(a), nombreDe(b)].sort().join(' ↔ ');
        if (vistos.has(llave)) continue;
        vistos.add(llave);
        problemas.push(`salto de ${Math.round(arriba)}px: "${nombreDe(a)}" y "${nombreDe(b)}" comparten fila y no parten a la misma altura`);
      }
    }

    // 2. Nombres de campo partidos en dos renglones: el primer texto de un
    //    <label> que envuelve un campo, o un <dt>.
    for (const el of raiz.querySelectorAll('label > span:first-child, label > div:first-child > span:first-child, dt')) {
      if (!visible(el)) continue;
      const etiqueta = el.closest('label');
      if (etiqueta && !etiqueta.querySelector('input:not([type=checkbox]):not([type=radio]), select, textarea')) continue;
      const texto = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
      if (!texto || texto.length > 45) continue;
      const s = getComputedStyle(el);
      const renglon = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.5;
      // El alto del texto solo, sin el `?` que pueda ir al lado.
      const r = document.createRange();
      const nodos = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      r.setStartBefore(nodos[0]); r.setEndAfter(nodos.at(-1));
      const renglones = new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size;
      if (renglones > 1 || r.getBoundingClientRect().height > renglon * 1.7) {
        problemas.push(`nombre partido en ${Math.max(2, renglones)} renglones: "${texto}"`);
      }
    }

    // 3. Bordes izquierdos que casi calzan, entre campos de filas distintas.
    const casi = new Set();
    for (const a of campos) {
      for (const b of campos) {
        if (a === b) continue;
        const ra = caja.get(a), rb = caja.get(b);
        if (rb.top < ra.bottom) continue;                    // b tiene que ir más abajo
        if (rb.top - ra.bottom > 220) continue;              // y cerca
        const d = Math.abs(ra.left - rb.left);
        if (d < 2 || d > 12) continue;
        const llave = `${Math.round(Math.min(ra.left, rb.left))}-${Math.round(Math.max(ra.left, rb.left))}`;
        if (casi.has(llave)) continue;
        casi.add(llave);
        problemas.push(`bordes que casi calzan (${Math.round(d)}px): "${nombreDe(a)}" parte en ${Math.round(ra.left)} y "${nombreDe(b)}" en ${Math.round(rb.left)}`);
      }
    }
    return problemas;
  });
}

/**
 * **Las tarjetas de una misma fila van parejas por dentro** (2026-11-22, regla
 * del cliente: *"se desordena o verticalmente o horizontalmente la
 * información dentro de una tarjeta"*). En el calendario de Reservas, la barra
 * del cupo de cada tarjeta de una fila tiene que estar a la misma altura: si
 * en una el tiempo o el número bajan de renglón, todo lo de abajo queda
 * corrido respecto de su vecina. Devuelve una frase por fila despareja.
 *
 * **Y lo marcado con `data-pareja`** dentro de una `data-tarjeta` (2026-11-26,
 * lo pidió el cliente: *"deja la info de cotización siempre en la misma
 * altura pese a que falte aún el cupo y ocupación"*): en el calendario de
 * Cotizaciones, lo cotizado de cada tarjeta de una fila parte a la misma
 * altura, tenga o no el día su cupo.
 */
export async function revisarTarjetasParejas(page) {
  return page.evaluate(() => {
    const filas = new Map();
    for (const barra of document.querySelectorAll('[role=img][aria-label*="lugares"]')) {
      if (!barra.offsetParent) continue;
      const tarjeta = barra.closest('[class*="perspective"]');
      if (!tarjeta) continue;
      const t = tarjeta.getBoundingClientRect();
      const k = Math.round(t.top);
      const numero = tarjeta.querySelector('p.font-bold')?.innerText.replace(/\s+/g, ' ') ?? '';
      (filas.get(k) ?? filas.set(k, []).get(k)).push({ y: Math.round(barra.getBoundingClientRect().top - t.top), numero });
    }
    const salida = [];
    for (const f of filas.values()) {
      const ys = f.map((x) => x.y);
      if (Math.max(...ys) - Math.min(...ys) > 1) {
        salida.push(`tarjetas desparejas: la barra queda a ${[...new Set(ys)].join(' y ')}px (${f.map((x) => x.numero).join(' · ')})`);
      }
    }
    const parejas = new Map();
    for (const el of document.querySelectorAll('[data-tarjeta] [data-pareja]')) {
      if (!el.offsetParent) continue;
      const t = el.closest('[data-tarjeta]').getBoundingClientRect();
      const k = `${el.dataset.pareja}@${Math.round(t.top)}`;
      const fecha = el.closest('[data-tarjeta]').querySelector('[data-linea-fecha]')?.innerText.replace(/\s+/g, ' ') ?? '';
      (parejas.get(k) ?? parejas.set(k, []).get(k)).push({ y: Math.round(el.getBoundingClientRect().top - t.top), fecha });
    }
    for (const [k, f] of parejas) {
      const ys = f.map((x) => x.y);
      if (Math.max(...ys) - Math.min(...ys) > 1) {
        salida.push(`tarjetas desparejas: «${k.split('@')[0]}» queda a ${[...new Set(ys)].join(' y ')}px (${f.map((x) => x.fecha).join(' · ')})`);
      }
    }
    return salida;
  });
}

/**
 * **La línea de la fecha no se dobla** (2026-11-22, lo marcó el cliente con
 * una foto: *"el hoy hace que exclusivo baja una fila… debería ser regla y
 * parece que se anotó, pero aquí veo que no se cumple"*). En las tarjetas de
 * Reservas y de Cotizaciones, la fecha —con *HOY* si es hoy— y el estado del
 * día van en una línea (`data-linea-fecha`). `revisarTarjetasParejas()` no lo
 * veía: compara tarjetas vecinas, y hoy puede quedar sola en su fila.
 *
 * **Mide el peor caso, no el que tocó**: en cada línea prueba los siete
 * nombres de día y la palabra de estado más larga, y exige que sobren
 * `MARGEN` pixeles. **El margen es por la letra**: el panel usa la del
 * sistema, y la de un Mac es más ancha que la Inter de este entorno —en la
 * foto del cliente, *DOM 22 HOY* medía unos 8px más que acá—.
 */
export async function revisarLineaDeLaFecha(page) {
  return page.evaluate(() => {
    const MARGEN = 10;
    const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const PALABRAS = ['exclusivo', 'sin abrir', 'sin cupo', 'cerrado', 'privado', 'público'];
    const salida = [];
    for (const fila of document.querySelectorAll('[data-linea-fecha]')) {
      if (!fila.offsetParent) continue;
      const fecha = fila.querySelector('span[aria-label]');
      const estado = [...fila.children].find((c) => !c.contains(fecha));
      if (!fecha || !estado) continue;
      const nombre = fecha.getAttribute('aria-label');
      const rf = fecha.getBoundingClientRect(), re = estado.getBoundingClientRect();
      if (re.top > rf.bottom - 4 || rf.top > re.bottom - 4) {
        salida.push(`la línea de la fecha se dobla: ${nombre} · ${estado.innerText.replace(/\s+/g, ' ')}`);
        continue;
      }
      const dia = fecha.firstElementChild, palabra = estado.lastElementChild;
      const antes = [dia.textContent, palabra.textContent];
      const s = getComputedStyle(fila);
      const cabe = fila.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const gap = parseFloat(s.columnGap) || 0;
      let peor = { necesita: 0 };
      for (const d of DIAS) for (const w of PALABRAS) {
        dia.textContent = d; palabra.textContent = w;
        const n = fecha.getBoundingClientRect().width + gap + estado.getBoundingClientRect().width;
        if (n > peor.necesita) peor = { necesita: n, d, w };
      }
      [dia.textContent, palabra.textContent] = antes;
      if (cabe - peor.necesita < MARGEN) {
        salida.push(`la línea de la fecha queda justa: ${nombre} con ${peor.d.toUpperCase()} y ${peor.w.toUpperCase()} pide ${Math.round(peor.necesita)}px de ${Math.round(cabe)} (tienen que sobrar ${MARGEN})`);
      }
    }
    // Una sola frase por problema: las tarjetas que no son hoy repiten lo mismo.
    return [...new Set(salida.map((x) => x.replace(/: (Hoy, )?\S+ \d+ de \S+ con/, (m, h) => `: ${h ? 'hoy' : 'un día'} con`)))];
  });
}

/**
 * **Los botones fijos de una fila no bajan** (2026-11-25, lo marcó el cliente
 * con una foto del computador de un vendedor: en Cotizaciones, *📋 Lista*
 * había bajado sola a una segunda fila, porque las pastillas de *Tus
 * pendientes* —que cambian de largo según el día— no cabían). Una fila con
 * `data-fila="barra"` marca sus botones fijos con `data-fila="fija"`: tienen
 * que quedar todos en el mismo renglón. Lo que no cabe es lo que cambia, y
 * baja entero (ver `Pendientes`).
 */
export async function revisarFilaFija(page) {
  return page.evaluate(() => {
    const malas = [];
    for (const fila of document.querySelectorAll('[data-fila="barra"]')) {
      const fijos = [...fila.querySelectorAll('[data-fila="fija"]')].filter((x) => x.offsetWidth > 0);
      if (fijos.length < 2) continue;
      const arriba = Math.min(...fijos.map((x) => x.getBoundingClientRect().top));
      for (const x of fijos) {
        const bajo = x.getBoundingClientRect().top - arriba;
        if (bajo > 12) malas.push(`«${(x.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}» bajó ${Math.round(bajo)}px a otra fila`);
      }
    }
    return malas;
  });
}

/**
 * **El espacio se usa bien** (2026-11-22, regla del cliente: *"hay mucho
 * espacio libre… que lo anotas también como regla para que no te tengo que
 * acordar todo el rato de aprovechar bien los espacios"*). Mira lo que se ve
 * —la ventana abierta, o la página— y avisa de **dos filas seguidas que
 * cabrían en una**: dos renglones bajos, uno debajo del otro, cuyo contenido
 * sumado no llena el ancho de su caja. Es lo que deja media pantalla vacía a
 * la derecha: un botón solo en su fila, una frase suelta bajo unos filtros,
 * un rótulo encima de tres tarjetas chicas.
 *
 * Se usa en el computador (desde 1024px): en el celular las filas se apilan
 * a propósito. No reemplaza al ojo —no sabe si dos cosas *deben* ir
 * juntas—: lo que se decide dejar así se anota, con su porqué, en
 * `ESPACIO_ACEPTADO` de `ventanas.mjs`.
 */
export async function revisarEspacio(page) {
  return page.evaluate(() => {
    const ALTO_FILA = 64;      // más alto que esto no es un renglón: es un bloque
    const AIRE = 32;           // lo que hay que dejar entre las dos al juntarlas
    const raiz = [...document.querySelectorAll('[role="dialog"]')].at(-1) ?? document.querySelector('main') ?? document.body;
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none'
        && s.position !== 'absolute' && s.position !== 'fixed' && !el.classList.contains('sr-only');
    };
    // Hasta dónde llega de verdad lo que hay en una fila: sus textos y sus
    // controles, no la caja, que casi siempre mide todo el ancho.
    const extension = (el) => {
      const tramos = [];
      const suma = (r) => { if (r.width > 0 && r.height > 0) tramos.push([r.left, r.right]); };
      const camina = (n) => {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          const rango = document.createRange(); rango.selectNodeContents(n);
          for (const r of rango.getClientRects()) suma(r);
          return;
        }
        if (n.nodeType !== 1) return;
        const s = getComputedStyle(n);
        if (s.display === 'none' || s.visibility === 'hidden') return;
        if (/^(BUTTON|INPUT|SELECT|TEXTAREA|IMG|SVG|A)$/i.test(n.tagName) || n.getAttribute('role') === 'img') return suma(n.getBoundingClientRect());
        // Una caja con borde o con fondo ocupa su ancho entero, esté llena o no.
        // **Salvo `display: contents`** (2026-12-03): no tiene caja, aunque su
        // borde siga escrito (`MarcoVer` en el computador): se mira lo de adentro.
        if (s.display !== 'contents' && (parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderBottomWidth) > 0)) return suma(n.getBoundingClientRect());
        // **Una banda rellena también** (2026-12-03, la cabeza de la semana):
        // un fondo pleno, sin borde, es una franja de lado a lado.
        const fondo = s.backgroundColor.match(/[\d.]+/g);
        if (s.display !== 'contents' && fondo && (fondo.length < 4 || +fondo[3] >= 0.5) && n.getBoundingClientRect().height <= 64) return suma(n.getBoundingClientRect());
        for (const h of n.childNodes) camina(h);
      };
      camina(el);
      if (!tramos.length) return null;
      // Se suman los tramos ocupados: unos filtros a la izquierda y otros a la
      // derecha, con el centro vacío, ocupan lo que miden y no toda la fila.
      tramos.sort((x, y) => x[0] - y[0]);
      let ancho = 0, hasta = -Infinity;
      for (const [i, d] of tramos) { if (d > hasta) { ancho += d - Math.max(i, hasta); hasta = d; } }
      return { ancho };
    };
    const texto = (el) => (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 38);

    const propia = (el) => el.matches('[data-fila-propia]') || !!el.querySelector('[data-fila-propia]');
    const titulo = (el) => /^H[1-4]$/.test(el.tagName) || !!el.querySelector('h1, h2, h3, h4');
    // El `?` chico no cuenta: acompaña a un nombre, no es la acción de la fila.
    const control = (el) => [el, ...el.querySelectorAll('button, input, select, textarea, a')]
      .some((x) => /^(BUTTON|INPUT|SELECT|TEXTAREA|A)$/.test(x.tagName) && x.innerText?.trim() !== '?' && x.type !== 'hidden' && x.offsetParent);
    const hallazgos = [];
    const padres = [raiz, ...raiz.querySelectorAll('*')];
    for (const padre of padres) {
      if (/^(UL|OL|TABLE|TBODY|THEAD|TR|SELECT|BUTTON|A|P|LABEL|SVG)$/i.test(padre.tagName)) continue;
      if (padre.children.length < 2 || !visible(padre) && padre !== raiz) continue;
      const sp = getComputedStyle(padre);
      const ancho = padre.clientWidth - parseFloat(sp.paddingLeft) - parseFloat(sp.paddingRight);
      if (ancho < 560) continue;                                      // una columna angosta se apila a propósito
      // Lo que va dentro de un renglón de texto (una negrita, un enlace) no es una fila.
      const hijos = [...padre.children].filter((h) => visible(h) && getComputedStyle(h).display !== 'inline');
      for (let i = 0; i + 1 < hijos.length; i++) {
        const a = hijos[i]; let b = hijos[i + 1];
        if (hijos[i + 1].getBoundingClientRect().top < a.getBoundingClientRect().bottom - 1) continue;   // ya van lado a lado
        // Una fila baja seguida de un bloque: se compara con la primera fila del bloque.
        while (b.getBoundingClientRect().height > ALTO_FILA) {
          const primero = [...b.children].find((h) => visible(h) && getComputedStyle(h).display !== 'inline');
          if (!primero || /^(UL|OL|TABLE)$/.test(b.tagName) || getComputedStyle(b).display.includes('grid')) break;
          if ([...b.children].filter(visible).some((h) => h !== primero && h.getBoundingClientRect().top < primero.getBoundingClientRect().bottom - 1)) break;
          b = primero;
        }
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        if (ra.height > ALTO_FILA || rb.height > ALTO_FILA) continue;
        if (a.tagName === b.tagName && a.className === b.className) continue;   // filas de una lista
        // Lo que va en su fila a propósito: un título de sección abre algo
        // nuevo, y un aviso que se cierra (`data-fila-propia`) no es parte de la fila.
        if (propia(a) || propia(b) || titulo(b)) continue;
        // Un nombre con su detalle debajo es una ficha, no dos filas: solo
        // cuenta si alguna de las dos trae algo que se aprieta o se escribe.
        if (!control(a) && !control(b)) continue;
        // **La fila de arriba entera, no solo su último elemento** (2026-11-25):
        // en una fila que se dobla —el nombre, la fecha, el total y el N° de
        // una cotización, y debajo su detalle—, lo último de arriba mide poco,
        // pero la fila está llena. Se suma todo lo que va en esa línea.
        const enLaLinea = hijos.slice(0, i + 1).filter((h) => {
          const r = h.getBoundingClientRect();
          return r.bottom > ra.top + 1 && r.top < ra.bottom - 1;
        });
        const anchoA = enLaLinea.reduce((n, h) => n + (extension(h)?.ancho ?? 0), 0);
        const ea = anchoA > 0 ? { ancho: anchoA } : null, eb = extension(b);
        if (!ea || !eb) continue;
        if (ea.ancho + eb.ancho + AIRE > ancho) continue;
        hallazgos.push(`dos filas que cabrían en una (${Math.round(ea.ancho)} + ${Math.round(eb.ancho)} de ${Math.round(ancho)}px): "${texto(a)}" y debajo "${texto(b)}"`);
      }
    }
    return hallazgos;
  });
}

/**
 * **En una lista, el mismo dato va en la misma columna en todas las filas**
 * (2026-11-26, regla del cliente: *"deja los anuncios de contactar o envío
 * alineados en una columna pero centralizado… porque es lo mismo como la de
 * se cayó a la derecha"*, y *"anótalo así"*). Una lista lleva
 * `data-columnas="nombre"`, y cada dato que se repite fila a fila,
 * `data-columna="dato"` —con `data-eje="centro"` o `"der"` si no se mide por su
 * borde izquierdo—. Falla si en una misma lista el mismo dato se corre más de
 * 2px entre una fila y otra. Se usa en el computador: en el celular las filas
 * se doblan a propósito.
 */
export async function revisarColumnas(page) {
  return page.evaluate(() => {
    const malas = [];
    for (const lista of document.querySelectorAll('[data-columnas]')) {
      const grupos = new Map();
      for (const el of lista.querySelectorAll('[data-columna]')) {
        if (el.closest('[data-columnas]') !== lista) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        const eje = el.dataset.eje ?? 'izq';
        const x = eje === 'centro' ? r.left + r.width / 2 : eje === 'der' ? r.right : r.left;
        const k = el.dataset.columna;
        if (!grupos.has(k)) grupos.set(k, []);
        grupos.get(k).push(x);
      }
      for (const [k, xs] of grupos) {
        if (xs.length < 2) continue;
        const d = Math.max(...xs) - Math.min(...xs);
        if (d > 2) malas.push(`«${k}» se corre ${Math.round(d)}px entre las filas de «${lista.dataset.columnas}»`);
      }
      // **Una columna vacía en todas las filas** (2026-12-08, lo marcó el
      // cliente con una foto del Informe: entre *Sueldo* y *Total* quedaba el
      // hueco de *Propina*, que nadie tenía). Un lugar vacío (`data-vacio`) está
      // bien en algunas filas; en todas, la columna sobra.
      const vacias = new Map();
      for (const el of lista.querySelectorAll('[data-columna]')) {
        if (el.closest('[data-columnas]') !== lista) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        const k = el.dataset.columna;
        const v = vacias.get(k) ?? { filas: 0, vacias: 0 };
        v.filas++; if (el.hasAttribute('data-vacio')) v.vacias++;
        vacias.set(k, v);
      }
      for (const [k, v] of vacias) {
        if (v.filas >= 2 && v.vacias === v.filas) malas.push(`«${k}» está vacía en todas las filas de «${lista.dataset.columnas}»: la columna sobra`);
      }
    }
    return malas;
  });
}

/**
 * **Nada se sale de su marco** (2026-11-26, lo marcó el cliente con una foto de
 * la Lista: *"ajustar tamaño de números, por cobrar sale de su marco, revisar
 * en todo sitio"*). Para cada texto a la vista, busca el marco que lo encierra
 * —el primer elemento con borde a los dos lados— y falla si el texto pasa más
 * de 1,5px por fuera de su borde. Lo que va dentro de algo que se desplaza o
 * se corta (`overflow`) no cuenta: ahí no se sale, se esconde.
 *
 * Con `peorCaso`, antes de medir pone en cada número grande (`data-numero`:
 * `TarjetaNumero` y `Azulejo`) el más largo de su forma —*$888.888.888*,
 * *100%*, *8.888*—: un número de hoy cabe, el del mes que viene puede que no.
 * Cambia lo que se ve, así que va al final de cada pantalla.
 */
export async function revisarDesborde(page, { peorCaso = false } = {}) {
  return page.evaluate((peorCaso) => {
    const visible = (e) => {
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden';
    };
    const corta = (cs) => ['auto', 'scroll', 'hidden', 'clip'].includes(cs.overflowX);
    if (peorCaso) {
      // **Un monto en un botón** (`data-monto`, 2026-12-08, lo marcó el
      // cliente: *Sueldo $1.200.000* pisaba el borde de su botón en el
      // Informe): el más largo que puede tocar, *$12.345.678*.
      for (const e of document.querySelectorAll('[data-monto]')) {
        if (/\$\d/.test(e.textContent)) e.textContent = '$12.345.678';
      }
      for (const e of document.querySelectorAll('[data-numero]')) {
        const t = e.textContent.trim();
        if (t.includes('/') || !/\d/.test(t)) continue;
        e.textContent = t.startsWith('$') ? '$888.888.888' : t.endsWith('%') ? '100%' : '8.888';
        e.style.setProperty('--n', String(e.textContent.length));
      }
    }
    const malos = new Set();
    for (const e of document.querySelectorAll('main *, [role=dialog] *')) {
      if (!visible(e)) continue;
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if (corta(getComputedStyle(e))) continue;
      let marco = e;
      let escondido = false;
      while (marco && marco !== document.body) {
        const cs = getComputedStyle(marco);
        if (marco !== e && corta(cs)) { escondido = true; break; }
        // **Salvo `display: contents`** (2026-12-07): no tiene caja, así que su
        // borde no se dibuja (`MarcoVer` en el computador).
        if (cs.display !== 'contents' && parseFloat(cs.borderLeftWidth) >= 1 && parseFloat(cs.borderRightWidth) >= 1) break;
        marco = marco.parentElement;
      }
      if (escondido || !marco || marco === document.body) continue;
      const cs = getComputedStyle(marco);
      const rango = document.createRange(); rango.selectNodeContents(e);
      const t = rango.getBoundingClientRect();
      const m = marco.getBoundingClientRect();
      const fuera = Math.max(t.right - (m.right - parseFloat(cs.borderRightWidth)),
        (m.left + parseFloat(cs.borderLeftWidth)) - t.left);
      if (fuera > 1.5) malos.add(`«${e.textContent.trim().slice(0, 40)}» sale ${Math.round(fuera)}px de su marco`);
    }
    return [...malos];
  }, peorCaso);
}

/**
 * **El título de una tarjeta de números, en un renglón** (2026-12-17, lo marcó
 * el cliente con una foto de *📊 Los números*: *"salto línea en monto, pasó
 * revisión"*). *VENDIDO EN / DICIEMBRE* se doblaba y ninguna prueba lo veía.
 * Mira cada título de `TarjetaNumero` (`data-titulo-numero`) y avisa si ocupa
 * más de un renglón. Solo en el computador: en el celular van de a dos por
 * fila y se doblan a propósito.
 */
export async function revisarTituloNumero(page) {
  return page.evaluate(() => [...document.querySelectorAll('main [data-titulo-numero]')].filter((e) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const lh = parseFloat(getComputedStyle(e).lineHeight) || 18;
    return r.height > lh * 1.5;
  }).map((e) => `«${e.textContent.trim()}» se dobla en ${Math.round(e.getBoundingClientRect().width)}px`));
}

/**
 * **Cada sección, su color** (2026-12-02, regla del cliente: *"distinga las
 * distintas secciones más por colores y contrastes… se agrega una nueva
 * sección y te tengo que explicarlo de nuevo"*). Mira los grupos de la
 * pantalla —lo que lleva `marcoGrupo()` (`rounded-2xl border-[3px] shadow-md`)
 * y tiene título: un `<section>`, un `<details>` o algo con su `h2`— y avisa de:
 *
 * - un grupo **sin su banda de color** (`BandaGrupo`, `data-banda-grupo`), o
 *   con la banda en gris (`neutro`);
 * - **dos grupos vecinos del mismo color** (hermanos seguidos en la página).
 *
 * Devuelve una frase por hallazgo. Lo que ya estaba así se anota por pantalla
 * en `SIN_COLOR` de `ventanas.mjs` y solo puede bajar.
 */
export async function revisarColores(page) {
  return page.evaluate(() => {
    const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const grupos = [...document.querySelectorAll('main .rounded-2xl.shadow-md')]
      .filter((e) => e.className.includes('border-[3px]') && visible(e) && !e.closest('[role=dialog]'))
      // Una sección tiene título: un `<section>`, un `<details>` o algo con su `h2` o su banda.
      // Una tarjeta de una lista o un botón con el mismo marco no es una sección.
      .filter((e) => !['A', 'BUTTON', 'LI'].includes(e.tagName)
        && (e.tagName === 'SECTION' || e.tagName === 'DETAILS'
          || e.querySelector(':scope > h2, :scope > [data-banda-grupo], :scope > summary')));
    const nombre = (e) => (e.querySelector('h2, h3, summary, [data-banda-grupo]')?.innerText ?? e.innerText ?? '')
      .replace(/\s+/g, ' ').trim().slice(0, 40);
    const tono = (e) => {
      // La banda es de este grupo: la primera que no pertenece a un grupo de más adentro.
      const b = [...e.querySelectorAll('[data-banda-grupo]')].find((x) => grupos.filter((g) => g !== e && e.contains(g) && g.contains(x)).length === 0);
      return b ? b.getAttribute('data-banda-grupo') : null;
    };
    const salida = [];
    for (const g of grupos) {
      const t = tono(g);
      if (!t) salida.push(`sección sin su banda de color: "${nombre(g)}"`);
      else if (t === 'neutro') salida.push(`sección en gris: "${nombre(g)}"`);
      const sig = g.nextElementSibling;
      if (t && t !== 'neutro' && sig && grupos.includes(sig) && tono(sig) === t) {
        salida.push(`dos secciones vecinas del mismo color (${t}): "${nombre(g)}" y "${nombre(sig)}"`);
      }
    }
    return salida;
  });
}
