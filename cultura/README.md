# La cultura de trabajo, para llevarla a otro proyecto

Es la versión destilada y portable de las reglas que se fueron escribiendo en
Brasas de Lo Pirque (`CLAUDE.md`, `panel/CLAUDE.md` y `TRASPASO.md` tienen
~15.000 líneas con la historia completa; esto son ~500 con lo que se lleva).

| Archivo | Qué es | Dónde vive |
|---|---|---|
| `.claude/skills/como-trabajamos/` | La conducta que vale en **todos** los proyectos: selección múltiple, link de prueba, *"mergea"*, Playwright | En el repo |
| `.claude/skills/ritual-de-trabajo/` | El paso a paso de un cambio, del PR de prueba al *"mergea"*; cómo anotar una *"regla: …"*; cómo arrancar un proyecto | En el repo: Claude Code lo carga solo |
| `.claude/skills/panel-playstation/` | Las reglas de diseño y de producto de un panel de administración | ídem |
| `.claude/skills/sitio-elegante/` | Las reglas del sitio público y los landings | ídem |
| `.claude/skills/traspaso-y-guias/` | Cómo se trabaja entre chats con un `TRASPASO.md` (con su plantilla) y cómo se arma una guía paso a paso para los pasos grandes (migrar, lanzar, mover un dominio) | ídem |

## En este proyecto

No hay que instalar nada: los skills están en `.claude/skills/` y cada chat
nuevo los tiene. `CLAUDE.md` (sección *La cultura de trabajo…*) dice cuándo
usar cada uno, para que se usen siempre sin que se lo pidas.

## En un proyecto nuevo, con cualquier cliente

La fuente es el repo privado **`Yodakoba/base-de-trabajo`**: los mismos cinco
skills, sin nada de Brasas. Se conecta una vez en cada cuenta de Claude
(Personalizar → Plugins); su `README.md` dice cómo, y la línea que lleva el
`CLAUDE.md` del proyecto nuevo.

## En un computador (si algún día)

Los skills se pueden enlazar para que un `git pull` los actualice:

```bash
mkdir -p ~/.claude/skills
for s in como-trabajamos ritual-de-trabajo panel-playstation sitio-elegante traspaso-y-guias; do
  ln -sfn "$PWD/.claude/skills/$s" ~/.claude/skills/$s
done
```

## Mantenerlo al día

En Brasas mandan los de `.claude/skills/`: se cambian ahí, con PR. **Si el cambio
vale para cualquier proyecto, se lleva también a `Yodakoba/base-de-trabajo`** en
la misma pasada, escrito en general. Cuando el cliente dice *"regla: …"*, se anota
en el `CLAUDE.md` del proyecto **y**, si vale para todos, en los dos skills.

## Lo que NO se llevó, a propósito

Lo específico de Brasas queda en Brasas: precios, Shopify y las dos tiendas, el
dominio, Cloudflare, las cotizaciones, las comisiones, el equipo y la propina,
Calicanto. Si un proyecto nuevo es parecido (otra empresa en el mismo panel,
por ejemplo), se parte de las secciones de `panel/CLAUDE.md` que correspondan.
