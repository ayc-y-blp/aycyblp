/**
 * **Escribir un Excel (.xlsx) sin librería** (2026-12-17).
 *
 * Lo pidió Juan Manuel (gerencia): *"en las áreas que tengan información como
 * la lista de ventas, exista un botón para ver en formato Excel y descargar
 * bases de datos"*. Se eligió un .xlsx de verdad y no un CSV: con `;` un
 * Excel con otra configuración regional (un Mac en inglés) lo abre en una sola
 * columna. Es la pareja de `xlsx.ts`, que solo lee.
 *
 * Un `.xlsx` es un zip con XML adentro. Acá el zip va **sin comprimir**
 * (método *stored*, con su CRC32): un base de datos de miles de filas pesa
 * unos cientos de kB y no hace falta nada más. Puro, corre igual en el
 * navegador y en Node, y se prueba leyéndolo de vuelta con `leerXlsx()`.
 *
 * - **Texto como texto, número como número**: la plata va en pesos enteros
 *   como número (Excel la suma) y las fechas como `AAAA-MM-DD`, que ordena.
 * - **Nada se evalúa como fórmula**: todo texto va como `inlineStr`, así que
 *   un valor que empieza con `=`, `+`, `-` o `@` (un teléfono `+56…`) se lee
 *   como texto y Excel no lo ejecuta.
 */

export type Celda = string | number | boolean | null | undefined;

const enc = new TextEncoder();

/** CRC32 del zip. */
const TABLA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABLA[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Lo que XML no admite (controles salvo tab, salto de línea y retorno) se saca. */
const limpio = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
const xml = (s: string) => limpio(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** `0` → `A`, `26` → `AA`. */
export function letraDeColumna(n: number): string {
  let s = '';
  for (let i = n + 1; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
  return s;
}

/** El nombre de una hoja: sin `[]:*?/\`, y de hasta 31 letras. */
export function nombreDeHoja(n: string): string {
  return (n.replace(/[\[\]:*?\/\\]/g, ' ').trim().slice(0, 31)) || 'Hoja1';
}

function celda(v: Celda, ref: string, estilo: number): string {
  const e = estilo ? ` s="${estilo}"` : '';
  if (v === null || v === undefined || v === '') return '';
  if (typeof v === 'number') return Number.isFinite(v) ? `<c r="${ref}"${e}><v>${v}</v></c>` : '';
  if (typeof v === 'boolean') return `<c r="${ref}"${e} t="b"><v>${v ? 1 : 0}</v></c>`;
  return `<c r="${ref}"${e} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
}

function hoja(encabezado: string[], filas: Celda[][], antes: Celda[][] = []): string {
  // `antes`: filas que van arriba del encabezado, sin negrita (el exporte de
  // Fudo trae *Desde* y *Hasta* antes de las columnas). El encabezado, los
  // filtros y la fila fija se corren hacia abajo con ellas.
  const corrido = antes.length;
  const todas = [...antes, encabezado as Celda[], ...filas];
  const anchos = encabezado.map((h, i) => {
    let m = String(h).length;
    for (const f of filas.slice(0, 200)) m = Math.max(m, String(f[i] ?? '').length);
    return Math.min(60, Math.max(8, m + 2));
  });
  const cols = anchos.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
  const filasXml = todas.map((f, r) => {
    const celdas = f.map((v, c) => celda(v, `${letraDeColumna(c)}${r + 1}`, r === corrido ? 1 : 0)).join('');
    return `<row r="${r + 1}">${celdas}</row>`;
  }).join('');
  const ancho = Math.max(encabezado.length, ...antes.map((f) => f.length), 1);
  const ultima = `${letraDeColumna(ancho - 1)}${todas.length}`;
  const filtro = `A${corrido + 1}:${letraDeColumna(Math.max(0, encabezado.length - 1))}${todas.length}`;
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + `<dimension ref="A1:${ultima}"/>`
    + `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${corrido + 1}" topLeftCell="A${corrido + 2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    + `<cols>${cols}</cols><sheetData>${filasXml}</sheetData>`
    + `<autoFilter ref="${filtro}"/></worksheet>`;
}

const ESTILOS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  + '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
  + '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'
  + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
  + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  + '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
  + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>'
  + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
  + '</styleSheet>';

function zip(archivos: { nombre: string; datos: Uint8Array }[]): Uint8Array {
  const trozos: Uint8Array[] = [];
  const indice: Uint8Array[] = [];
  let pos = 0;
  const u16 = (n: number) => [n & 255, (n >>> 8) & 255];
  const u32 = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  for (const a of archivos) {
    const nombre = enc.encode(a.nombre);
    const crc = crc32(a.datos);
    const cab = Uint8Array.from([
      ...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
      ...u32(crc), ...u32(a.datos.length), ...u32(a.datos.length), ...u16(nombre.length), ...u16(0)
    ]);
    trozos.push(cab, nombre, a.datos);
    indice.push(Uint8Array.from([
      ...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
      ...u32(crc), ...u32(a.datos.length), ...u32(a.datos.length), ...u16(nombre.length),
      ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(pos)
    ]), nombre);
    pos += cab.length + nombre.length + a.datos.length;
  }
  const tamIndice = indice.reduce((s, t) => s + t.length, 0);
  const fin = Uint8Array.from([
    ...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(archivos.length), ...u16(archivos.length),
    ...u32(tamIndice), ...u32(pos), ...u16(0)
  ]);
  const todo = [...trozos, ...indice, fin];
  const salida = new Uint8Array(todo.reduce((s, t) => s + t.length, 0));
  let o = 0;
  for (const t of todo) { salida.set(t, o); o += t.length; }
  return salida;
}

/** Una hoja de un libro: su nombre, su encabezado, sus filas y, si hace falta, filas arriba del encabezado. */
export interface HojaXlsx { nombre: string; encabezado: string[]; filas: Celda[][]; antes?: Celda[][] }

/** Un libro de una hoja: la primera fila en negrita y fija, con filtros. */
export function aXlsx(nombreHojaPedido: string, encabezado: string[], filas: Celda[][]): Uint8Array {
  return aXlsxLibro([{ nombre: nombreHojaPedido, encabezado, filas }]);
}

/**
 * **Un libro de varias hojas** (2026-12-23, para las ventas de Fudo del mes,
 * `fudoMes.ts`): cada una con su encabezado en negrita, fijo y con filtros.
 * Dos hojas con el mismo nombre se numeran: Excel no abre un libro así.
 */
export function aXlsxLibro(hojas: HojaXlsx[]): Uint8Array {
  if (!hojas.length) throw new Error('Un libro necesita al menos una hoja.');
  const usados = new Set<string>();
  const nombres = hojas.map((h) => {
    const base = nombreDeHoja(h.nombre);
    let n = base;
    for (let i = 2; usados.has(n.toLowerCase()); i++) n = `${base.slice(0, 28)} ${i}`;
    usados.add(n.toLowerCase());
    return n;
  });
  const e = (s: string) => enc.encode(s);
  const cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const parte = (i: number) => `xl/worksheets/sheet${i + 1}.xml`;
  return zip([
    { nombre: '[Content_Types].xml', datos: e(cab
      + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
      + hojas.map((_, i) => `<Override PartName="/${parte(i)}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
      + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
      + '</Types>') },
    { nombre: '_rels/.rels', datos: e(cab
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
      + '</Relationships>') },
    { nombre: 'xl/workbook.xml', datos: e(cab
      + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheets>' + nombres.map((n, i) => `<sheet name="${xml(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>') },
    { nombre: 'xl/_rels/workbook.xml.rels', datos: e(cab
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')
      + `<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
      + '</Relationships>') },
    { nombre: 'xl/styles.xml', datos: e(ESTILOS) },
    ...hojas.map((h, i) => ({ nombre: parte(i), datos: e(hoja(h.encabezado, h.filas, h.antes)) }))
  ]);
}
