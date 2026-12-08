#!/bin/bash
# **Rehace las capturas de las misiones de la ayuda**, de una (2026-11-13).
#
#   panel/pruebas/ejemplo/capturas.sh            # las 28
#   panel/pruebas/ejemplo/capturas.sh enc-dia    # solo esas escenas
#
# Arma una copia del panel en una carpeta temporal que lee la planilla de un
# JSON (`sheets-falso.ts`) en vez de Google, la llena con datos inventados
# (`generar-planilla.mjs`), la levanta con el reloj fijo en el viernes 13 de
# noviembre de 2026 a las 14:25 de Chile y corre `capturas-ayuda.mjs`. Las
# fotos y `puntos.json` quedan en `panel/public/ayuda/` del repo. **El panel
# del repo no se toca**, y nunca se ven datos de clientes de verdad.
#
# Después: `python3 pruebas/ejemplo/marcar.py <carpeta>` dibuja los puntos
# sobre cada foto para revisarlas a ojo.
#
#   panel/pruebas/ejemplo/capturas.sh --servidor   # solo levanta el panel de ejemplo
#   panel/pruebas/ejemplo/capturas.sh --ventanas   # mide las fichas y las ventanas
#
# deja el panel de ejemplo andando en el 3125 —con las sesiones en
# <copia>/sesiones.json— para probar a mano o con Playwright, hasta que se
# corte el comando.
set -euo pipefail
PANEL=$(cd "$(dirname "$0")/../.." && pwd)
E=$PANEL/pruebas/ejemplo
W=${AYUDA_TRABAJO:-$(mktemp -d)}
PUERTO=${AYUDA_PUERTO:-3125}
RELOJ=${AYUDA_RELOJ:-2026-11-13T17:25:00Z}
echo "Copia de trabajo: $W"

# 1. La copia, sin node_modules ni lo generado.
mkdir -p "$W/panel"
tar -C "$PANEL" --exclude=./node_modules --exclude=./.next --exclude=./public/ayuda \
  --exclude=./.env.local --exclude=./tsconfig.tsbuildinfo -cf - . | tar -C "$W/panel" -xf -
ln -sfn "$PANEL/node_modules" "$W/panel/node_modules"
ln -sfn "$PANEL/public/ayuda" "$W/panel/public/ayuda"
cp "$E/sheets-falso.ts" "$W/panel/src/lib/sheets-falso.ts"
# sheets() y autenticacion() de la copia apuntan a la planilla falsa. Si el
# archivo cambió y no encuentra dónde, falla acá y lo dice.
python3 - "$W/panel/src/lib/sheets.ts" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
def cambiar(a, b):
    global s
    assert s.count(a) == 1, 'capturas.sh: no encontré en sheets.ts: ' + a.strip()[:60]
    s = s.replace(a, b)
cambiar("import { celdas } from './celdas.ts';\n",
        "import { celdas } from './celdas.ts';\nimport { sheetsFalso } from './sheets-falso.ts';\n")
cambiar("  if (m.credencial) return m.credencial;\n",
        "  if (m.credencial) return m.credencial;\n"
        "  m.credencial = new google.auth.JWT({ email: 'ejemplo@ejemplo.invalid', key: 'x', scopes: ALCANCE });\n"
        "  return m.credencial;\n")
cambiar("export function sheets(): sheets_v4.Sheets {\n",
        "export function sheets(): sheets_v4.Sheets {\n  return sheetsFalso as unknown as sheets_v4.Sheets;\n")
open(p, 'w').write(s)
PY
# **Drive de mentira** (2026-11-23): los comprobantes de la copia se guardan
# al lado de la planilla de ejemplo, para probar las fotos de la caja chica y
# de los cobros sin tocar el Drive de nadie.
python3 - "$W/panel/src/lib/drive.ts" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
def cambiar(a, b):
    global s
    assert s.count(a) == 1, 'capturas.sh: no encontré en drive.ts: ' + a.strip()[:60]
    s = s.replace(a, b)
cambiar("}): Promise<string> {\n",
        "}): Promise<string> {\n"
        "  { const fs = await import('node:fs'); const id = 'ejemplo-' + Date.now().toString(36);\n"
        "    fs.writeFileSync(process.env.PLANILLA_EJEMPLO + '.' + id, o.datos);\n"
        "    fs.writeFileSync(process.env.PLANILLA_EJEMPLO + '.' + id + '.tipo', o.tipo + '\\n' + o.nombre); return id; }\n")
cambiar("export async function leerComprobante(id: string): Promise<{ tipo: string; nombre: string; datos: Buffer }> {\n",
        "export async function leerComprobante(id: string): Promise<{ tipo: string; nombre: string; datos: Buffer }> {\n"
        "  { const fs = await import('node:fs'); const base = process.env.PLANILLA_EJEMPLO + '.' + id;\n"
        "    if (!fs.existsSync(base)) return { tipo: 'image/png', nombre: 'ejemplo.png', datos: Buffer.from("
        "'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') };\n"
        "    const [tipo, nombre] = fs.readFileSync(base + '.tipo', 'utf8').split('\\n');\n"
        "    return { tipo, nombre, datos: fs.readFileSync(base) }; }\n")
# La subida directa del contrato grande (2026-12-03): la sesión es una
# dirección inventada que la prueba atrapa con Playwright, y lo subido se da
# por bueno.
cambiar("export async function abrirSubidaDirecta(o: SubidaDirecta): Promise<string> {\n",
        "export async function abrirSubidaDirecta(o: SubidaDirecta): Promise<string> {\n"
        "  return 'https://subida.ejemplo.invalid/' + encodeURIComponent(o.nombre);\n")
cambiar("export async function comprobarSubida(o: SubidaHecha): Promise<string> {\n",
        "export async function comprobarSubida(o: SubidaHecha): Promise<string> {\n"
        "  return o.id.startsWith('ejemplo-') ? '' : 'Ese archivo no es el que se subió.';\n")
open(p, 'w').write(s)
PY
# **Fudo de mentira** (2026-12-01): `pedirFudo()` le pregunta a
# `fudo-falso.ts`, que guarda lo cargado al lado de la planilla. Escribe, para
# probar *Cargar en Fudo* de punta a punta. **Se enciende solo con
# `FUDO_EJEMPLO=1`**: como en producción sin credenciales, las fotos de la
# ayuda y las medidas de las ventanas salen sin Fudo.
cp "$E/fudo-falso.ts" "$W/panel/src/lib/fudo-falso.ts"
python3 - "$W/panel/src/lib/fudoApi.ts" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
def cambiar(a, b):
    global s
    assert s.count(a) == 1, 'capturas.sh: no encontré en fudoApi.ts: ' + a.strip()[:60]
    s = s.replace(a, b)
cambiar("const API = ", "import { pedirFudoFalso } from './fudo-falso.ts';\nconst API = ")
cambiar("export function fudoEncendido(): boolean {\n", "export function fudoEncendido(): boolean {\n  return process.env.FUDO_EJEMPLO === '1';\n")
cambiar("export function fudoEscribe(): boolean {\n", "export function fudoEscribe(): boolean {\n  return process.env.FUDO_EJEMPLO === '1';\n")
cambiar("export function fudoNombra(): boolean {\n", "export function fudoNombra(): boolean {\n  return process.env.FUDO_EJEMPLO === '1';\n")
cambiar("export async function pedirFudo(ruta: string, opciones: { method?: string; body?: unknown } = {}, otraVez = true): Promise<unknown> {\n",
        "export async function pedirFudo(ruta: string, opciones: { method?: string; body?: unknown } = {}, otraVez = true): Promise<unknown> {\n"
        "  if (otraVez) return pedirFudoFalso(ruta, opciones);\n")
open(p, 'w').write(s)
PY
# Sin StrictMode: el doble montaje de desarrollo dispara autoguardados al
# abrir una ventana y mueve los datos (en producción no pasa).
echo "export default { reactStrictMode: false };" > "$W/panel/next.config.mjs"
# COMENTARIOS_SHEET_ID enciende el botón 💬 Coméntame de la cabecera, que
# sale en las fotos; ninguna escena manda un comentario.
# GOOGLE_SHEET_ID_PRODUCCION (2026-11-24): la *producción* de ejemplo para
# *Traer los datos de producción*, que es otra planilla falsa al lado.
printf 'GOOGLE_SHEET_ID=ejemplo\nGOOGLE_SHEET_ID_PRODUCCION=ejemplo-produccion\nCOMENTARIOS_SHEET_ID=ejemplo\nPANEL_USUARIO=jefe\nPANEL_CLAVE=clave-de-prueba-1234\n' > "$W/panel/.env.local"

# 2. La planilla y una sesión por rol.
cd "$PANEL"
node --no-warnings --experimental-strip-types --import ./pruebas/lecturas/registrar.mjs \
  "$E/generar-planilla.mjs" "$W/planilla.json"
node --no-warnings --experimental-strip-types "$E/sesiones.mjs" "$W/sesiones.json"
# La *producción* de ejemplo: la misma planilla con su propio nombre, para
# *Traer los datos de producción* (2026-11-24). Lo que se pruebe en la otra
# se va de ella; esta queda como se generó.
python3 - "$W/planilla.json" <<'PY'
import json, sys
p = sys.argv[1]; d = json.load(open(p))
if 'hojas' not in d: d = {'hojas': d}
d['titulo'] = 'BBDD Produccion (ejemplo)'
json.dump(d, open(p + '.ejemplo-produccion.json', 'w'))
PY

# 3. Levantarla con el reloj fijo, y bajarla al terminar pase lo que pase.
(cd "$W/panel" && PLANILLA_EJEMPLO="$W/planilla.json" RELOJ_EJEMPLO="$RELOJ" \
  NODE_OPTIONS="--require $E/reloj.cjs" PANEL_USUARIO=jefe PANEL_CLAVE=clave-de-prueba-1234 \
  exec npx next dev -p "$PUERTO" > "$W/servidor.log" 2>&1) &
trap 'pkill -f "next dev -p $PUERTO" 2>/dev/null || true' EXIT
for _ in $(seq 1 60); do
  curl -s -o /dev/null "http://localhost:$PUERTO/entrar" && break
  sleep 2
done

if [ "${1:-}" = "--servidor" ]; then
  echo "Panel de ejemplo en http://localhost:$PUERTO · sesiones en $W/sesiones.json"
  wait
  exit 0
fi

# `--ventanas`: en vez de las fotos, mide cada ficha y cada ventana en un
# notebook de 1280×650 (`pruebas/ventanas.mjs`, `npm run ventanas`).
if [ "${1:-}" = "--ventanas" ]; then
  shift
  AYUDA_URL="http://localhost:$PUERTO" AYUDA_SESIONES="$W/sesiones.json" AYUDA_RELOJ="$RELOJ" \
    node pruebas/ventanas.mjs "$@"
  exit $?
fi

# 4. Las fotos.
AYUDA_URL="http://localhost:$PUERTO" AYUDA_SESIONES="$W/sesiones.json" AYUDA_RELOJ="$RELOJ" \
  node pruebas/capturas-ayuda.mjs "$@"
