# La cultura de trabajo, para llevarla a otro proyecto

Es la versión destilada y portable de las reglas que se fueron escribiendo en
Brasas de Lo Pirque (`CLAUDE.md`, `panel/CLAUDE.md` y `TRASPASO.md` tienen
~15.000 líneas con la historia completa; esto son ~500 con lo que se lleva).

| Archivo | Qué es | Dónde vive |
|---|---|---|
| `.claude/skills/como-trabajamos/` | La conducta que vale en **todos** los proyectos: selección múltiple, link de prueba, *"mergea"*, Playwright | En el repo y en la cuenta de Claude |
| `.claude/skills/ritual-de-trabajo/` | El paso a paso de un cambio, del PR de prueba al *"mergea"*; cómo anotar una *"regla: …"*; cómo arrancar un proyecto | En el repo: Claude Code lo carga solo |
| `.claude/skills/panel-playstation/` | Las reglas de diseño y de producto de un panel de administración | ídem |
| `.claude/skills/sitio-elegante/` | Las reglas del sitio público y los landings | ídem |
| `.claude/skills/traspaso-y-guias/` | Cómo se trabaja entre chats con un `TRASPASO.md` (con su plantilla) y cómo se arma una guía paso a paso para los pasos grandes (migrar, lanzar, mover un dominio) | ídem |

## En este proyecto

No hay que instalar nada: los skills están en `.claude/skills/` y cada chat
nuevo los tiene. `CLAUDE.md` (sección *La cultura de trabajo…*) dice cuándo
usar cada uno, para que se usen siempre sin que se lo pidas.

## En un proyecto nuevo

**Los cinco skills se guardan también en la cuenta de Claude del cliente**
(se le mandaron el 2026-12-23), así que un chat de un repo vacío ya los encuentra. Para no
depender de que Claude decida cargarlos, conviene que el `CLAUDE.md` del proyecto
nuevo parta con esta línea:

> Al empezar cualquier chat, carga el skill `como-trabajamos` y sigue lo que dice.

## En un computador (si algún día)

Los skills se pueden enlazar para que un `git pull` los actualice:

```bash
mkdir -p ~/.claude/skills
for s in como-trabajamos ritual-de-trabajo panel-playstation sitio-elegante traspaso-y-guias; do
  ln -sfn "$PWD/.claude/skills/$s" ~/.claude/skills/$s
done
```

## Mantenerlo al día

**La fuente es `.claude/skills/` de este repo**: se cambia ahí, con PR. **La copia
de la cuenta no se actualiza sola** —el 2026-12-23 llevaba un mes atrasada, sin la
selección múltiple ni las reglas del celular—: al mergear un cambio en un skill,
Claude manda el skill como `<nombre>.plugin` —un zip con
`.claude-plugin/plugin.json` y `skills/<nombre>/`— y el cliente aprieta *Save
plugin* en la tarjeta del archivo: reemplaza al del mismo nombre.

Cuando el cliente dice *"regla: …"*, se anota en el `CLAUDE.md` del proyecto **y**,
si vale para todos, en el skill que corresponda.

## Lo que NO se llevó, a propósito

Lo específico de Brasas queda en Brasas: precios, Shopify y las dos tiendas, el
dominio, Cloudflare, las cotizaciones, las comisiones, el equipo y la propina,
Calicanto. Si un proyecto nuevo es parecido (otra empresa en el mismo panel,
por ejemplo), se parte de las secciones de `panel/CLAUDE.md` que correspondan.
