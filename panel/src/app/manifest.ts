import type { MetadataRoute } from 'next';

/**
 * **El panel como app en el teléfono** (2026-12-18, para los avisos al
 * celular): en iPhone los avisos solo llegan si el panel está agregado a la
 * pantalla de inicio, y para eso hace falta este manifiesto. En Android y el
 * computador no hace falta, pero deja *Instalar* a mano. Abre en *Mi panel*.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Panel',
    short_name: 'Panel',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0B0B0A',
    theme_color: '#0B0B0A',
    icons: [
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }
    ]
  };
}
