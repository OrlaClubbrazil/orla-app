/* Mostra o aviso de recado no celular. Não guarda páginas nem dados: o app continua vindo sempre da internet. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Recado do Pedro', { body: 'Tem recado novo para você no app.', icon: '../icone-192.png', tag: 'recado', renotify: true })));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const c = L.find(x => x.url.indexOf(self.registration.scope) === 0);
    if (c) { c.postMessage('recados'); return c.focus(); }
    return self.clients.openWindow('./?aba=recados');
  }));
});
