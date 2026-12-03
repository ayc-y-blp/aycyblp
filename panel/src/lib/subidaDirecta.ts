/**
 * **Subir un archivo grande directo a Google Drive, desde el navegador**
 * (2026-12-03). Vercel no recibe más de 4,5 MB por envío, así que lo que
 * pasa de 4 MB no cruza el panel:
 *
 * 1. `PUT` a la ruta con el tipo y el tamaño: el panel comprueba el permiso y
 *    abre la subida en Drive, en su carpeta, y devuelve su dirección.
 * 2. El archivo va con `PUT` a esa dirección; Drive responde con su id.
 * 3. `PATCH` a la ruta con ese id: el panel comprueba que sea ese archivo y
 *    lo deja guardado.
 *
 * Hoy lo usa el contrato firmado (`/api/presupuestos/contrato`).
 */
export async function subirDirectoADrive(ruta: string, id: string, archivo: File):
  Promise<{ error?: string; contratoSubidoPor?: string; contratoSubido?: string }> {
  const leer = async (r: Response, si: string) =>
    r.json().catch(() => ({ error: `${si} (error ${r.status}). Prueba de nuevo.` }));
  const r1 = await fetch(ruta, {
    method: 'PUT', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, tipo: archivo.type, tamano: archivo.size, nombre: archivo.name })
  });
  const d1 = await leer(r1, 'No se pudo preparar la subida');
  if (d1.error || !d1.url) return { error: d1.error || 'No se pudo preparar la subida.' };

  let idArchivo = '';
  try {
    const r2 = await fetch(d1.url, { method: 'PUT', headers: { 'content-type': archivo.type }, body: archivo });
    const d2 = await r2.json().catch(() => ({}));
    if (!r2.ok || !d2.id) return { error: `Google Drive no recibió el archivo (error ${r2.status}). Prueba de nuevo.` };
    idArchivo = d2.id;
  } catch {
    return { error: 'Se cortó la subida a Google Drive. Revisa la conexión y prueba de nuevo.' };
  }

  const r3 = await fetch(ruta, {
    method: 'PATCH', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, archivo: idArchivo })
  });
  return leer(r3, 'El archivo subió, pero no se pudo guardar');
}
