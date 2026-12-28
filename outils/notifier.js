// Lancé par GitHub toutes les 5 minutes environ : prévient quand une fête hors GTG passe sous les 12 h.
const fs = require('fs'), webpush = require('web-push');
const H = 36e5, AVANCE = 6 * 60e3, ETAT = 'etat/envoyes.json';
const abos = JSON.parse(process.env.PUSH_ABOS || '[]');
if (!abos.length) { console.log('Aucun téléphone inscrit.'); process.exit(0); }
webpush.setVapidDetails('https://naiker03.github.io/fetes-top-force/', process.env.VAPID_PUBLIQUE, process.env.VAPID_PRIVEE);
const heure = t => new Date(t).toLocaleTimeString('fr-BE', { timeZone: 'Europe/Brussels', hour: '2-digit', minute: '2-digit' });
async function envoie(m) {
  let ok = 0;
  for (const [i, a] of abos.entries()) try { await webpush.sendNotification(a, JSON.stringify(m), { TTL: 3600 * 6, urgency: 'high' }); ok++; }
    catch (e) { console.log(`Téléphone ${i + 1} : échec ${e.statusCode || e.message}`); }
  console.log(`${m.titre} : ${ok}/${abos.length} envoyé(s)`); return ok;
}
(async () => {
  if (process.env.TEST === 'true') { if (!await envoie({ titre: 'Notifications activées', texte: 'Tu seras prévenu dès qu’une fête est récupérable.', tag: 'test' })) process.exitCode = 1; return; }
  let faits = {}; try { faits = JSON.parse(fs.readFileSync(ETAT, 'utf8')); } catch {}
  const fetes = JSON.parse(fs.readFileSync('fetes.json', 'utf8')).filter(f => f.fin && f.alliance !== 'GTG')
    .map(f => ({ ...f, fin: Date.parse(f.fin) })).filter(f => f.fin > Date.now() && f.fin - 12 * H < Date.now() + AVANCE && !faits[f.id + f.fin]).sort((a, b) => a.fin - b.fin);
  for (const f of fetes) {
    await new Promise(r => setTimeout(r, Math.max(0, f.fin - 12 * H - Date.now())));
    if (await envoie({ titre: `Fête récupérable : ${f.nom} [${f.alliance}]`, texte: `${f.x != null ? `Vers X ${f.x}, Y ${f.y}. ` : ''}${f.cadeaux}/${f.total} cadeaux vus à ${heure(f.vu)}. Finit à ${heure(f.fin)}.`, tag: f.id, image: f.img ? `img/${f.id}.jpg` : undefined })) faits[f.id + f.fin] = 1;
  }
  fs.mkdirSync('etat', { recursive: true }); fs.writeFileSync(ETAT, JSON.stringify(faits)); if (!fetes.length) console.log('Rien à annoncer.');
})();
