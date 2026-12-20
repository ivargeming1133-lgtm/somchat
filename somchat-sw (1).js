// SOM_CHAT service worker: marka hore internet (nuqulka ugu cusub), kaydka kaliya marka internet la'aan.
const V = 'somchat-fix1';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim(); try { const cl = await self.clients.matchAll({ type: 'window' }); cl.forEach(c => { try { c.navigate(c.url); } catch (e) {} }); } catch (e) {}
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(r, { cache: 'no-store' });
      if (res && res.status === 200) { try { const c = await caches.open(V); await c.put(r, res.clone()); } catch (err) {} }
      return res;
    } catch (err) {
      const m = await caches.match(r, { ignoreSearch: true });
      return m || Response.error();
    }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});
