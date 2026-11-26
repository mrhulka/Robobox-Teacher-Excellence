// Robobox service worker: only phone notifications. No offline caching, so a new deploy always reaches everyone.
// A push carries no data; it wakes this worker, which asks the server what the push was about.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let notes = [];
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await fetch('api.php?a=inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub && sub.endpoint }), cache: 'no-store' });
    notes = (await r.json()).notes || [];
  } catch (x) { /* offline: fall back below */ }
  if (!notes.length) notes = [{ id: 'rb', title: 'Robobox', body: 'You have a new update.' }];
  await Promise.all(notes.map((n) => self.registration.showNotification(n.title, { body: n.body, tag: n.id, icon: 'assets/icon-192.png', badge: 'assets/icon-192.png' })));
})()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => ws.length ? ws[0].focus() : self.clients.openWindow('./')));
});
