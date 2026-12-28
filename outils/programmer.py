"""Programme sur ntfy.sh un signal pour chaque fête hors GTG, à l'heure où il reste 12 h. À lancer après chaque relevé."""
import json, os, time, urllib.request, datetime as d
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); E = os.path.join(R, 'outils', 'programmees.json')
faits = json.load(open(E)) if os.path.exists(E) else {}
for f in json.load(open(os.path.join(R, 'fetes.json'), encoding='utf-8')):
    v = f.get('serveur')
    if not f.get('fin') or (f['alliance'] == 'GTG' and not v): continue
    fin = d.datetime.fromisoformat(f['fin'].replace('Z', '+00:00')).timestamp(); debut = int(fin - 12 * 3600)
    if fin < time.time() or abs(faits.get(f['id'], 0) - debut) < 300: continue  # déjà programmée
    h = lambda t: time.strftime('%H:%M', time.localtime(t)); vu = d.datetime.fromisoformat(f['vu'].replace('Z', '+00:00')).timestamp()
    c, u = f"{f['cadeaux']}/{f['total']}", f"X {f['x']}, Y {f['y']}"
    m = {'topic': 'fetes-top-force-naiker03' + (f'-s{v}' if v else ''), 'title': (f'S{v} · ' if v else '') + f"Fête récupérable / Party to claim: {f['nom']} [{f['alliance']}]", 'tags': ['gift'], 'priority': 4,
         'click': 'https://naiker03.github.io/fetes-top-force/' + (f'?server={v}' if v else ''), 'message': f"{u}\n{c} cadeaux vus à {h(vu)}, finit à {h(fin)} (heure belge).\n{c} gifts seen at {h(vu)}, ends at {h(fin)} (Belgian time)."}
    if debut > time.time() + 15: m['delay'] = str(debut)
    r = json.load(urllib.request.urlopen(urllib.request.Request('https://ntfy.sh/', json.dumps(m).encode(), {'Content-Type': 'application/json', 'User-Agent': 'fetes-top-force'}), timeout=15))
    faits[f['id']] = debut; json.dump(faits, open(E, 'w'), indent=1); print(f['nom'], time.strftime('%d/%m %H:%M', time.localtime(r['time'])))
