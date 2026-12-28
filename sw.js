// Affiche les notifications envoyées par outils/notifier.js
self.addEventListener('push', e => {
  const m = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(m.titre || 'Fêtes Top Force', { body: m.texte || '', tag: m.tag, icon: m.image, data: './' }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow(e.notification.data)); });
