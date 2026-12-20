// SOM_CHAT service worker: marka hore internet (nuqulka ugu cusub), kaydka kaliya marka internet la'aan.
const V = 'somchat-v8';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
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

// ---------- Push (farriin iyo wicitaan marka app-ku xidhan yahay) ----------
self.addEventListener('push', e => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (x) { try { p = { data: { body: e.data.text() } }; } catch (y) {} }
  const d = p.data || p.notification || p || {};
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cl.some(c => c.visibilityState === 'visible')) return; // app-ku furan yahay, isagu ayaa muujinaya
    const call = d.kind === 'call';
    await self.registration.showNotification(d.title || 'SOM_CHAT', {
      body: d.body || '',
      icon: 'logo-192.png',
      badge: 'logo-192.png',
      tag: d.tag || (call ? 'somchat-call' : 'somchat-msg'),
      renotify: true,
      requireInteraction: call,
      vibrate: call ? [500, 250, 500, 250, 500, 250, 500] : [200, 100, 200],
      data: { cid: d.cid || '', group: d.group || '0', kind: d.kind || 'msg' },
      actions: call ? [] : [{ action: 'reply', title: 'Jawaab' }, { action: 'read', title: 'Akhriyay' }]
    });
  })());
});
self.addEventListener('notificationclick', e => {
  const n = e.notification, dd = n.data || {};
  n.close();
  if (e.action === 'read') return;
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const msg = { type: 'open-chat', cid: dd.cid, group: dd.group === '1', kind: dd.kind };
    if (cl.length) { try { await cl[0].focus(); } catch (x) {} cl[0].postMessage(msg); return; }
    let u = self.registration.scope + 'somchat.html';
    if (dd.cid) u += '?chat=' + encodeURIComponent(dd.cid) + (dd.group === '1' ? '&g=1' : '');
    await self.clients.openWindow(u);
  })());
});
