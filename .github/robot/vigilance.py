"""Relève la vigilance officielle de l'Isère et les prévisions de Voreppe, sans clé, puis écrit vigilance.json.
Vigilance : Météo-France, via le flux public MeteoAlarm. Prévisions : Open-Meteo (secours si un téléphone n'y accède pas).
Usage : python3 vigilance.py sortie.json [ancienne.json]"""
import json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

FLUX = 'https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-france'
ISERE = 'FR714'
A, C = '{http://www.w3.org/2005/Atom}', '{urn:oasis:names:tc:emergency:cap:1.2}'
NIVEAUX = {'yellow': 2, 'orange': 3, 'red': 4}
NOMS = {'wind': 'Vent violent', 'snow-ice': 'Neige-verglas', 'thunderstorm': 'Orages', 'fog': 'Brouillard',
        'high-temperature': 'Canicule', 'low-temperature': 'Grand froid', 'coastalevent': 'Vagues-submersion',
        'forest-fire': 'Feux de forêt', 'avalanches': 'Avalanches', 'rain': 'Pluie-inondation',
        'flooding': 'Crues', 'rain-flood': 'Pluie-inondation'}


def lire(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40) as r:
        return r.read()


def alertes(xml, maintenant):
    racine = ET.fromstring(xml)
    if racine.tag != A + 'feed':
        raise ValueError('flux inattendu')
    entrees = racine.findall(A + 'entry')
    # Le flux garde les bulletins précédents : pour un même phénomène et un même début, le dernier émis gagne
    par = {}
    for e in entrees:
        v = lambda n: (e.findtext(C + n) or '').strip()
        if ISERE not in [x.text for x in e.iter(A + 'value')] or v('status') != 'Actual':
            continue
        m = re.match(r'(\w+)\s+(.+?)\s+Warning\b', e.findtext(A + 'title') or '', re.I)
        if not m:
            raise ValueError('titre illisible : ' + str(e.findtext(A + 'title')))
        nom = NOMS.get(m[2].lower(), m[2])
        a = dict(niveau=NIVEAUX.get(m[1].lower(), 0), phenomene=nom, debut=v('effective'), fin=v('expires'), emis=v('sent'))
        if v('message_type') == 'Cancel':
            a['niveau'] = 0
        for k in ('debut', 'fin', 'emis'):
            datetime.fromisoformat(a[k])
        cle = (nom, a['debut'])
        if cle not in par or par[cle]['emis'] < a['emis']:
            par[cle] = a
    L = [a for a in par.values() if a['niveau'] and datetime.fromisoformat(a['fin']) > maintenant]
    return sorted(L, key=lambda a: (-a['niveau'], a['debut'], a['phenomene']))


if __name__ == '__main__':
    n = datetime.now(timezone.utc)
    lu = n.isoformat(timespec='seconds')
    # Une erreur ici arrête tout : l'ancien relevé reste en ligne avec son heure, l'appli le signale comme « à vérifier »
    r = {'lu': lu, 'alertes': alertes(lire(FLUX), n)}
    try:
        app = (Path(__file__).resolve().parents[2] / 'app.js').read_text(encoding='utf8')
        p = json.loads(lire(re.search(r"PREV='([^']+)'", app)[1]))
        r['p'] = {k: p[k] for k in ('current', 'hourly', 'daily')}
        r['pl'] = int(n.timestamp() * 1000)
    except Exception as x:
        print('Prévisions non relevées :', x)
        try:
            a = json.loads(Path(sys.argv[2]).read_text(encoding='utf8'))
            r['p'], r['pl'] = a['p'], a['pl']
        except Exception:
            pass
    Path(sys.argv[1]).write_text(json.dumps(r, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    print(lu, r['alertes'])
