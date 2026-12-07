/**
 * **El aire del panel, en un solo número** (2026-12-07, lo pidió el cliente:
 * *"juega en todo el sitio con un -15% en la altura de las filas, creo que hay
 * espacio a eficientar sin perder la esencia de playstation o videojuego"*, y
 * *"revisa el efecto entre compu y cel, puede tener distintos resultados"*).
 *
 * Multiplica todo el aire **vertical** del CSS del panel —relleno de arriba y
 * de abajo, márgenes de arriba y de abajo, la separación entre filas
 * (`row-gap`, `space-y-*`)— por `var(--aire)`. Los anchos, la letra, los
 * bordes y los altos mínimos de los botones no se tocan: las filas bajan
 * quitando aire, no achicando lo que se aprieta.
 *
 * `--aire` vale 1 en `:root`, y lo bajan `globals.css` dentro del `<main>` del
 * panel: 0,8 en el celular y 0,7 desde 1024px. Así las páginas que se mandan
 * afuera (el link personal, la cotización, el contrato) y la entrada quedan
 * como estaban.
 *
 * - Corre después de Tailwind (`OnceExit`), sobre lo que ya generó.
 * - Un valor de menos de 4px (`py-0.5`, `pt-[3px]`), `auto`, `0` o negativo
 *   queda igual: son líneas finas y ajustes a mano.
 * - `padding`, `margin` y `gap` se separan en sus partes, y solo la vertical
 *   lleva `--aire`; el orden de las reglas no cambia, así que la cascada es la
 *   misma de antes.
 */
const VERTICAL = new Set(['padding-top', 'padding-bottom', 'margin-top', 'margin-bottom', 'row-gap']);

/** Cuánto mide el primer número del valor, en px (o `null` si no hay). */
function px(valor) {
  const m = String(valor).match(/(-?\d*\.?\d+)(rem|px|em)\b/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] === 'px' ? n : n * 16;
}

function conAire(valor) {
  const v = String(valor).trim();
  if (!v || /auto|var\(--aire/.test(v) || v.startsWith('-')) return null;
  const medida = px(v);
  if (medida === null || medida < 4) return null;
  return `calc(${v} * var(--aire, 1))`;
}

/** `a b c d` de un `padding`/`margin`: arriba, derecha, abajo, izquierda. */
function lados(valor) {
  const partes = String(valor).trim().split(/\s+(?![^(]*\))/);
  if (partes.length === 1) return [partes[0], partes[0], partes[0], partes[0]];
  if (partes.length === 2) return [partes[0], partes[1], partes[0], partes[1]];
  if (partes.length === 3) return [partes[0], partes[1], partes[2], partes[1]];
  return partes.slice(0, 4);
}

module.exports = () => ({
  postcssPlugin: 'aire-del-panel',
  OnceExit(root) {
    root.walkDecls((d) => {
      if (d.parent && d.parent.type === 'atrule') return;
      if (d.parent && d.parent.parent && d.parent.parent.type === 'atrule' && /keyframes/.test(d.parent.parent.name)) return;
      const prop = d.prop.toLowerCase();
      if (VERTICAL.has(prop)) {
        const nuevo = conAire(d.value);
        if (nuevo) d.value = nuevo;
        return;
      }
      if (prop === 'padding' || prop === 'margin') {
        const [arriba, derecha, abajo, izquierda] = lados(d.value);
        const a = conAire(arriba), b = conAire(abajo);
        if (!a && !b) return;
        d.cloneBefore({ prop: `${prop}-top`, value: a ?? arriba });
        d.cloneBefore({ prop: `${prop}-right`, value: derecha });
        d.cloneBefore({ prop: `${prop}-bottom`, value: b ?? abajo });
        d.cloneBefore({ prop: `${prop}-left`, value: izquierda });
        d.remove();
        return;
      }
      if (prop === 'gap') {
        const partes = String(d.value).trim().split(/\s+(?![^(]*\))/);
        const fila = partes[0], columna = partes[1] ?? partes[0];
        const nuevo = conAire(fila);
        if (!nuevo) return;
        d.cloneBefore({ prop: 'row-gap', value: nuevo });
        d.cloneBefore({ prop: 'column-gap', value: columna });
        d.remove();
      }
    });
  }
});
module.exports.postcss = true;
