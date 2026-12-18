import { NextResponse } from 'next/server';
import { EMPRESA_DE_LOS_MENSAJES } from '@/lib/contacto';

export const dynamic = 'force-dynamic';

/**
 * **El link personal como app** (2026-12-18, lo pidió el cliente: *"se puede
 * configurar que al enviar el link personal, se propone directamente
 * instalarlo como app o en iPhone en la pantalla principal?"*). Cada link
 * tiene su manifiesto: el ícono instalado abre **ese** link, no la entrada del
 * panel. No lee la planilla ni dice de quién es: con un token inventado, el
 * ícono abre *Este link no sirve*, igual que la página.
 */
export function GET(_req: Request, { params }: { params: { token: string } }) {
  const base = `/mi/${encodeURIComponent(decodeURIComponent(params.token))}`;
  return NextResponse.json({
    name: `Mi resumen · ${EMPRESA_DE_LOS_MENSAJES}`,
    short_name: 'Mi resumen',
    start_url: base,
    scope: base,
    id: base,
    display: 'standalone',
    background_color: '#0B0B0A',
    theme_color: '#0B0B0A',
    icons: [
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }
    ]
  }, { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-store' } });
}
