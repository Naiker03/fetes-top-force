// Le message reçu ne sert que de signal : le texte vient toujours de fetes.json, donc personne ne peut faire afficher autre chose.
const H = 36e5, FR = (navigator.language || '').startsWith('fr');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  const n = Date.now() + 6e4, heure = t => new Date(t).toLocaleTimeString(FR ? 'fr-BE' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  let l = [];
  try {
    l = (await (await fetch('fetes.json?' + n, { cache: 'no-store' })).json()).filter(f => f.fin && f.alliance !== 'GTG')
      .map(f => ({ ...f, fin: Date.parse(f.fin) })).filter(f => f.fin > n && f.fin - 12 * H <= n).sort((a, b) => b.fin - a.fin);
  } catch (x) {}
  const f = l[0];
  if (!f) return self.registration.showNotification(FR ? 'Fêtes Top Force' : 'Top Force parties', { body: FR ? 'Ouvre la page pour voir les fêtes.' : 'Open the page to see the parties.', tag: 'info' });
  const lieu = f.x != null ? `X ${f.x}, Y ${f.y}. ` : '';
  return self.registration.showNotification((FR ? 'Fête récupérable : ' : 'Party to claim: ') + `${f.nom} [${f.alliance}]`, {
    body: lieu + (FR ? `${f.cadeaux}/${f.total} cadeaux vus à ${heure(f.vu)}. Finit à ${heure(f.fin)}.` : `${f.cadeaux}/${f.total} gifts seen at ${heure(f.vu)}. Ends at ${heure(f.fin)}.`),
    tag: f.id, icon: f.img ? `img/${f.id}.jpg` : undefined });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('./')); });
