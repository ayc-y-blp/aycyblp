/*
 * Los avisos al celular del panel (2026-12-18). Este archivo lo instala el
 * navegador cuando alguien aprieta *🔔 Activar avisos* en *Mi panel*, y queda
 * corriendo aunque el panel esté cerrado: recibe el aviso cifrado que manda
 * el servidor (`lib/avisosCelularEnvio.ts`) y lo muestra.
 *
 * Los dos botones (lo pidió el cliente: *"uno para responder directamente en
 * WhatsApp, el otro para ver la cotización"*) los dibujan Android y el
 * computador. El iPhone no dibuja botones: tocar el aviso abre la cotización.
 *
 * No guarda nada en caché ni intercepta páginas: el panel funciona igual que
 * sin él.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let a = {};
  try { a = e.data ? e.data.json() : {}; } catch { a = { cuerpo: e.data ? e.data.text() : '' }; }
  const acciones = Array.isArray(a.acciones) ? a.acciones.slice(0, 2) : [];
  const urls = {};
  for (const x of acciones) urls[x.accion] = x.url;
  e.waitUntil(self.registration.showNotification(a.titulo || 'Panel', {
    body: a.cuerpo || '',
    icon: '/apple-icon.png',
    badge: '/icon.svg',
    tag: a.etiqueta || undefined,
    renotify: !!a.etiqueta,
    requireInteraction: true,
    data: { url: a.url || '/', urls },
    actions: acciones.map((x) => ({ action: x.accion, title: x.titulo }))
  }));
});

/** En un computador, `wa.me` cae en una página intermedia: se va directo a WhatsApp Web. */
function whatsappDirecto(url) {
  const m = /^https:\/\/wa\.me\/(\d+)(?:\?text=(.*))?$/.exec(url || '');
  const celular = /Android|iPhone|iPad|Mobile/i.test(self.navigator.userAgent || '');
  if (!m || celular) return url;
  return 'https://web.whatsapp.com/send?phone=' + m[1] + (m[2] ? '&text=' + m[2] : '');
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  if (e.action === 'whatsapp' && d.urls && d.urls.whatsapp) {
    e.waitUntil(self.clients.openWindow(whatsappDirecto(d.urls.whatsapp)));
    return;
  }
  const destino = new URL((e.action && d.urls && d.urls[e.action]) || d.url || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Si el panel ya está abierto, se usa esa pestaña en vez de abrir otra.
    const del = abiertas.find((c) => new URL(c.url).origin === self.location.origin);
    if (del) {
      await del.focus();
      if ('navigate' in del) return del.navigate(destino);
      return undefined;
    }
    return self.clients.openWindow(destino);
  })());
});
