#!/usr/bin/env python3
"""Reprend les contenus de voreppe.fr et écrit contenu.json. Python 3.9 ou plus, sans dépendance.
Usage : python3 contenu.py sortie.json reference.json [veille.json] [--copies dossier]
reference.json : le contenu.json du dépôt. veille.json : le dernier relevé publié, s'il existe.
--copies : garde les pages dans ce dossier et les relit au lieu de les redemander (essais).
Au moindre doute sur le site, le script s'arrête en erreur sans rien écrire : le relevé de la veille reste en ligne."""
import argparse, concurrent.futures as cf, datetime as dt, gzip, html, http.client, json, os, pathlib, re, sys, time, urllib.error, urllib.request
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from urllib.parse import urljoin

SITE = 'https://www.voreppe.fr'
ICI = pathlib.Path(__file__).resolve().parent
R = json.loads((ICI / 'reglages.json').read_text('utf-8'))
COPIES = None
AUJ = dt.datetime.now(dt.timezone(dt.timedelta(hours=1))).date()
VIDES = {'br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'wbr', 'col', 'area', 'embed', 'track'}
alertes, ratees = [], set()
DEBUT = time.monotonic()
PAUSE = 10  # secondes avant de redemander une page qui n'a pas répondu
rythme = 1.5  # secondes entre deux pages : le site répond 503 quand on va trop vite


class N:
    def __init__(s, tag, at=(), par=None): s.tag, s.at, s.par, s.e = tag, dict(at), par, []
    def cl(s): return (s.at.get('class') or '').split()
    def tous(s, f):
        for x in s.e:
            if isinstance(x, N):
                if f(x): yield x
                yield from x.tous(f)
    def un(s, f): return next(s.tous(f), None)
    def c(s, nom): return s.un(lambda x: nom in x.cl())
    def txt(s): return re.sub(r'\s+', ' ', ''.join(x if isinstance(x, str) else ('' if x.tag in ('script', 'style') else ' ' + x.txt() + ' ' if x.tag in BLOCS | {'br'} else x.txt()) for x in s.e)).strip()


BLOCS = {'p', 'div', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tr', 'section', 'article', 'blockquote', 'figure', 'figcaption', 'hr', 'dl', 'dt', 'dd', 'main', 'header', 'footer', 'aside', 'form', 'nav', 'fieldset', 'details', 'summary'}


class Arbre(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.r = s.x = N('racine')
    def handle_starttag(s, t, a):
        if t in ('p',) + tuple(BLOCS) and s.x.tag == 'p' and t != 'p' or t == s.x.tag == 'p': s.x = s.x.par
        n = N(t, a, s.x); s.x.e.append(n)
        if t not in VIDES: s.x = n
    def handle_startendtag(s, t, a): s.x.e.append(N(t, a, s.x))
    def handle_endtag(s, t):
        y = s.x
        while y and y.tag != t: y = y.par
        if y and y.par: s.x = y.par
    def handle_data(s, d): s.x.e.append(d)


def lire(ch):
    global rythme
    if COPIES:
        f = COPIES / (re.sub(r'[^\w-]', '_', ch) + '.html')
        if f.exists(): return f.read_text('utf-8', 'ignore')
    for essai in range(4):
        time.sleep(rythme if PAUSE else 0)
        try:
            q = urllib.request.Request(SITE + ch, headers={'User-Agent': 'appli-communale/1.0', 'Accept-Encoding': 'gzip'})
            with urllib.request.urlopen(q, timeout=30) as r: b = r.read(); t = (gzip.decompress(b) if r.headers.get('Content-Encoding') == 'gzip' else b).decode('utf-8', 'ignore')
            if COPIES: COPIES.mkdir(exist_ok=True); f.write_text(t, 'utf-8')
            return t
        except urllib.error.HTTPError as e:
            if e.code in (403, 404, 410): return ''
            if e.code in (429, 503): rythme = min(6, rythme * 1.5)
            print(f'{ch} : code {e.code}, essai {essai + 1}', flush=True)
        except (OSError, EOFError, http.client.HTTPException) as e: print(f'{ch} : {e!r}, essai {essai + 1}', flush=True)
        time.sleep(PAUSE * (essai + 1))
    alertes.append(f'Page illisible : {ch}'); ratees.add(ch); return ''


def arbre(t): a = Arbre(); a.feed(t); return a.r
def chemin(u):
    u = html.unescape(u or '').strip()
    u = re.sub(r'^https?://(www\.)?voreppe\.fr', '', u) or '/'
    return u.split('#')[0].rstrip('/') or '/' if u.startswith('/') else None


# Une page suivie : ni fichier, ni formulaire, ni page technique
HORS = re.compile(r'\.\w{2,5}$|\?|%|^/(user|sites|node|form|recherche|rss|admin|taxonomy|media|article)(/|$)')
pages = {}
def parcours():
    a_lire = {'/', '/agenda', '/actualites', '/localiser-un-equipement', '/annuaire-des-associations', '/programme-du-cinema'}
    for _ in range(5):
        with cf.ThreadPoolExecutor(1) as ex: lus = dict(zip(a_lire, ex.map(lire, a_lire)))
        print(f'{len(lus)} pages demandées, {time.monotonic() - DEBUT:.0f} s', flush=True)
        suite = set()
        for ch, t in lus.items():
            if not t: continue
            pages[ch] = (t, arbre(t))
            suite |= {c for x in pages[ch][1].tous(lambda n: n.tag == 'a') if (c := chemin(x.at.get('href'))) and not HORS.search(c)}
        a_lire = suite - set(pages) - set(lus)
        if not a_lire: break
        if len(pages) > 600: alertes.append('Plus de 600 pages, parcours arrêté'); break


ids, noeuds = {}, {}
def ident(ch): return 'p-' + re.sub(r'[^a-z0-9]+', '-', ch.lower()).strip('-')
def lien(u):
    u = html.unescape(u or '').strip()
    if re.match(r'(mailto|tel):', u): return u
    c = chemin(u)
    if c:
        c = noeuds.get(c, c)
        if c in ids: return '#' + ids[c]
        return urljoin(SITE, u) if not re.match(r'https?://', u) else u.replace(' ', '%20')
    return u.replace(' ', '%20') if re.match(r'https?://', u) else None


SAUTE = {'script', 'style', 'svg', 'form', 'nav', 'img', 'video', 'iframe', 'button', 'input', 'select', 'textarea', 'i', 'h1'}
SAUTE_CL = {'visually-hidden', 'field--name-field-form', 'field--name-field-map', 'field--name-field-gallery', 'field--name-field-gallery-media', 'field--name-field-media', 'field--name-field-address', 'field--name-field-telephone', 'view-filters', 'carousel', 'geolocation-map-wrapper', 'pager', 'team--contact', 'more-rs', 'view-empty'}
e_ = lambda s: html.escape(s, quote=True)
def saute(n): return n.tag in SAUTE or bool(SAUTE_CL & set(n.cl()))


def ligne(n):
    """Contenu en ligne : texte, gras, italique, liens."""
    s = ''
    for x in n.e:
        if isinstance(x, str): s += e_(re.sub(r'[\s\u200b]+', ' ', x)); continue
        if saute(x): continue
        t = ligne(x)
        if x.tag == 'br': s += '<br>'
        elif x.tag == 'a':
            u = lien(x.at.get('href'))
            s += f'<a href="{e_(u)}">{t}</a>' if u and t.strip() else '' if (x.at.get('href') or '').startswith('#') else t
        elif x.tag in ('strong', 'b') and t.strip(): s += f'<strong>{t}</strong>'
        elif x.tag in ('em', 'sup') and t.strip(): s += f'<{x.tag}>{t}</{x.tag}>'
        elif x.tag in BLOCS: s += ' ' + t + ' '
        else: s += t
    return s


def net(t): return re.sub(r'(<br>\s*)+$|^(\s*<br>)+', '', re.sub(r'\s*(<br>\s*){2,}', '<br>', re.sub(r' {2,}', ' ', t)).strip()).strip()
def plein(t): return bool(re.sub(r'<[^>]+>|&[^;]+;|[\s\u200b\xa0×_-]', '', t))


def blocs(n, sec):
    """Remplit sec = [{t, h}] : un accordéon du site devient une partie titrée."""
    file = N('p')
    def vide():
        t = net(ligne(file)); file.e = []
        if plein(t): sec[-1]['h'] += f'<p>{t}</p>'
    for x in n.e:
        if isinstance(x, str) or x.tag not in BLOCS and not saute(x): file.e.append(x); continue
        vide()
        if saute(x): continue
        if 'paragraph--type--accordeon-item' in x.cl():
            ti, co = x.c('field--name-field-title'), x.c('field--name-field-body')
            sec.append({'t': ti.txt() if ti else 'Détail', 'h': ''})
            if co: blocs(co, sec)
            sec.append({'t': '', 'h': ''})
        elif x.tag in ('ul', 'ol'):
            s = ''
            for li in x.e:
                if not isinstance(li, N) or li.tag != 'li': continue
                sous = [y for y in li.e if isinstance(y, N) and y.tag in ('ul', 'ol')]
                li.e = [y for y in li.e if y not in sous]; t = net(ligne(li)); g = [{'t': '', 'h': ''}]
                for y in sous: q = N('div'); q.e = [y]; blocs(q, g)
                if plein(t) or g[0]['h']: s += f'<li>{t}{g[0]["h"]}</li>'
            if s: sec[-1]['h'] += f'<{x.tag}>{s}</{x.tag}>'
        elif x.tag == 'table':
            s = ''.join('<tr>' + ''.join(f'<{c.tag}>{net(ligne(c))}</{c.tag}>' for c in r.e if isinstance(c, N) and c.tag in ('td', 'th')) + '</tr>' for r in x.tous(lambda y: y.tag == 'tr'))
            if plein(s): sec[-1]['h'] += f'<table>{s}</table>'
        elif x.tag[0] == 'h' and x.tag[1:].isdigit():
            t = net(ligne(x)); t = re.sub(r'</?(strong|em)>', '', t)
            if plein(t) and t != 'Contactez-nous': sec[-1]['h'] += f'<h{3 if x.tag in ("h2", "h3") else 4}>{t}</h{3 if x.tag in ("h2", "h3") else 4}>'
        elif x.tag in ('p', 'dt', 'dd', 'figcaption'):
            t = net(ligne(x))
            if plein(t): sec[-1]['h'] += f'<p>{t}</p>'
        else: blocs(x, sec)
    vide()


def corps(n):
    sec = [{'t': '', 'h': ''}]
    for x in n: blocs(x, sec)
    return [s if s['t'] else {'h': s['h']} for s in sec if s['h']]


def fiche(ch):
    a = pages[ch][1]; h1 = a.un(lambda n: n.tag == 'h1'); m = a.un(lambda n: n.tag == 'main') or a
    if not h1: return None
    intro = [x for x in m.tous(lambda n: 'field--name-field-introduction' in n.cl() or 'field--name-field-introduction-equipement' in n.cl())]
    cont = [x for x in m.tous(lambda n: n.at.get('id') == 'contenu')]
    f = {'id': ids[ch], 'u': ch, 't': h1.txt(), 's': corps(intro[:1] + [c for c in cont if not any(p in cont for p in ancetres(c))])}
    if m.un(lambda n: 'field--name-field-form' in n.cl()): f['form'] = 1
    ad, te = m.c('address'), m.c('field--name-field-telephone')
    if ad and (l := ad.c('address-line1')): f['ad'] = l.txt()
    if te and (v := te.c('field__item')): f['tel'] = v.txt()
    if ch.startswith('/les-equipements/') and (g := m.un(lambda n: 'data-lat' in n.at)): f['geo'] = [round(float(g.at['data-lat']), 5), round(float(g.at['data-lng']), 5)]
    return f


def ancetres(n):
    while n.par: n = n.par; yield n


def fil(a):
    return [x.txt() for x in a.tous(lambda n: 'breadcrumb-item' in n.cl())][1:]


MOIS = {m: i + 1 for i, m in enumerate('jan fév mar avr mai jui jul aoû sep oct nov déc'.split())}
def mois(m):
    m = m.lower()
    if m.startswith('juil'): return 7
    return {'fev': 2, 'aou': 8, 'dec': 12, 'juin': 6}.get(m[:4]) or {'fev': 2, 'aou': 8, 'dec': 12, 'jui': 6}.get(m[:3]) or MOIS.get(m[:3])
def date(j, m, passe=60):
    """Le site n'écrit pas l'année : on prend la date la plus proche, au plus 60 jours en arrière."""
    for y in (AUJ.year - 1, AUJ.year, AUJ.year + 1):
        try: d = dt.date(y, m, j)
        except ValueError: continue
        if d >= AUJ - dt.timedelta(passe): return d.isoformat()


def agenda():
    L = []; vus = set()
    for ch in [c for x in pages['/agenda'][1].tous(lambda n: n.tag == 'a') if (c := chemin(x.at.get('href'))) and c.startswith('/agenda/')]:
        if ch in vus or ch not in pages: continue
        vus.add(ch); a = pages[ch][1]; d = a.c('date-event'); f = fiche(ch)
        if not d or not f: continue
        s = d.txt(); D = [(int(j), mois(m)) for j, m in re.findall(r'(\d{1,2})(?:er)?\s+([a-zéûA-Z]{3,9})\b', s) if mois(m)]
        if not D: alertes.append(f'Date illisible : {ch} ({s})'); continue
        H = [h.replace('h00', 'h').lstrip('0') if h != '00h00' else h for h in re.findall(r'\d{1,2}h\d{0,2}', s)]
        L.append({**f, 'd': date(*D[0]), 'h': ' à '.join(dict.fromkeys(H))})
        if len(D) > 1 and D[-1] != D[0]: L[-1]['f'] = date(*D[-1])
        # Lieu et type : seulement dans la liste
    blocs_ = listes_agenda(); 
    for e in L: e.update(blocs_.get(e['u'], {}))
    return sorted(L, key=lambda e: (e['d'], e['h']))


def listes_agenda():
    r = {}
    for ch in ('/agenda', '/'):
        lignes = [x for x in re.split(r'\n', texte_lignes(pages[ch][0]))]
        for i, l in enumerate(lignes):
            m = re.match(r'\[(/agenda/[^\]]+)\] \S', l)
            if not m: continue
            o = {}
            for l2 in lignes[i + 1:i + 3]:
                if l2.startswith('[') or re.match(r'(dim|lun|mar|mer|jeu|ven|sam|Du) ', l2): break
                if re.fullmatch(r'\(.+\)', l2): o['c'] = l2[1:-1]
                else: o['l'] = re.sub(r'^[àÀ] (?:l[\'’])?|^Au ', lambda k: {'À l': 'L’', 'à l': 'L’'}.get(k.group(0)[:3], ''), l2); o['l'] = o['l'][:1].upper() + o['l'][1:]; break
            r.setdefault(m.group(1), o)
    return r


def texte_lignes(t):
    t = re.sub(r'(?s)<(script|style|svg).*?</\1>', '', t); t = re.sub(r'<a [^>]*href="([^"]*)"[^>]*>', r' [\1] ', t)
    return '\n'.join(l for l in (re.sub(r'\s+', ' ', x).strip() for x in html.unescape(re.sub(r'<[^>]+>', ' ', t)).split('\n')) if l)


def films():
    L = []
    for ch in sorted(pages):
        if not ch.startswith('/cinema/film/'): continue
        m = pages[ch][1].un(lambda n: n.tag == 'main'); f = fiche(ch); S = []; v = ''
        if not f: continue
        for x in m.tous(lambda n: 'horaire' in n.cl() or 'field--date' in n.cl()):
            if 'horaire' in x.cl(): v = x.txt().replace('Horaires', '').strip(); continue
            k = re.search(r'(\d\d)/(\d\d)\s*-\s*(\d{1,2}h\d\d)', x.txt())
            if k: S.append([date(int(k[1]), int(k[2])), k[3], v])
            else: alertes.append(f'Séance illisible : {ch} ({x.txt()})')
        for s in f['s']: s['h'] = re.sub(r'<h3>Horaires.*$|<p>Durée : Non renseignée</p>', '', s['h'])
        L.append({**f, 'seances': sorted(S)})
    return L


def actus():
    P = {}
    for t, l, d in re.findall(r'(?s)<title>(.*?)</title>\s*<link>(.*?)</link>.*?<pubDate>(.*?)</pubDate>', (lire('/rss/actualites.xml') or '').split('<item>', 1)[-1] and '\n'.join(re.findall(r'(?s)<item>.*?</item>', lire('/rss/actualites.xml')))):
        k = re.search(r'(\d{1,2}) (\S+) (\d{4})', d)
        if k and mois(k[2]): P[chemin(l)] = f'{k[3]}-{mois(k[2]):02}-{int(k[1]):02}'
    ordre = list(dict.fromkeys(c for ch in ('/', '/actualites') for x in pages[ch][1].tous(lambda n: n.tag == 'main') for y in x.tous(lambda n: n.tag == 'a') if (c := chemin(y.at.get('href'))) and c.startswith('/actualites/')))
    T = {m[0]: m[1] for m in re.findall(r'\[(/actualites/[^\]]+)\] [^\n]+\n(?:\[\1\] )?([^\n\[]+)', texte_lignes(pages['/'][0]))}
    L = [{**f, 'd': P.get(c, ''), 'x': '' if T.get(c) in (None, f['t'], 'Les actualités') else T[c]} for c in ordre if c in pages and (f := fiche(c))]
    return sorted(L, key=lambda a: a['d'], reverse=True)


def assos():
    """Les noms et téléphones des responsables ne sont pas repris : ce sont des particuliers. La fiche du site reste en lien."""
    L = []; n = 0
    while n < 30:
        t = lire(f'/annuaire-des-associations?page={n}'); R_ = [x for x in arbre(t).tous(lambda k: 'view-row' in k.cl())] if t else []
        if not R_: break
        for r in R_:
            ti, ty, si = r.c('field--title'), r.c('field--type'), r.c('field--site_web'); a = ti.un(lambda k: k.tag == 'a')
            P = [p.txt() for p in r.tous(lambda k: k.tag == 'p') if not {'field--type', 'field--site_web'} & set(p.cl())] if False else [p.txt() for p in r.tous(lambda k: k.tag == 'p' and not {'field--type', 'field--site_web'} & set(k.cl()))]
            d = next((p for p in P if p and not re.search(r'\d\d[ .]\d\d[ .]\d\d|@|^(Co-?)?(Pr[ée]sident|Contact|Responsable|M\.? |Mme )', p)), '')
            w = si and si.un(lambda k: k.tag == 'a')
            L.append({'t': ti.txt(), 'c': ty.txt() if ty and ty.txt() else 'Autres', 'p': d, 'w': w.at.get('href', '') if w else '', 'u': SITE + a.at['href'] if a else SITE + '/annuaire-des-associations'})
        n += 1
    return sorted({a['u'] + a['t']: a for a in L}.values(), key=lambda a: a['t'].lower())


def mairie():
    t = texte_lignes(pages['/mairie-pratique'][0]); J = 'Lundi Mardi Mercredi Jeudi Vendredi'.split(); i = t.find('La Mairie est ouverte au public'); r = []
    h = lambda x: f'{int(x[0])}:{x[1] or "00"}'
    for k, j in enumerate(J):
        m = re.search(j + r'(.*?)(?:' + (J[k + 1] if k < 4 else r'\. ') + ')', t[i:i + 700], re.S)
        P = re.findall(r'(\d{1,2})h(\d\d)?\s*à\s*(\d{1,2})h(\d\d)?', m[1]) if m and i >= 0 else []
        if not P: alertes.append('Horaires de la mairie illisibles, masqués'); return None
        r.append([h(p[:2]) + '-' + h(p[2:]) for p in P])
    return r + [[], []]


# Portables : seuls ceux déjà présents dans le contenu de référence sont repris. Un nouveau est remplacé par un renvoi au site.
PORT = re.compile(r'(?<![\w/.-])(?:(?:\+|00)33[\s.]*(?:\(0\)[\s.]*)?|0)[67](?:[\s./-]*\d\d){4}(?!\d)')
def cle(n): return re.sub(r'\D', '', n)[-9:]
def masque(s, connus):
    n = set()
    def f(m):
        if cle(m[1] if m.re is not PORT else m[0]) in connus: return m[0]
        n.add(cle(m[1] if m.re is not PORT else m[0])); return 'numéro à voir sur voreppe.fr'
    s = re.sub(r'<a href=\\"tel:([^"\\]*)\\">.*?</a>', lambda m: f(m) if PORT.fullmatch(m[1].replace('%20', ' ').strip()) else m[0], s)
    return PORT.sub(f, s), len(n)


def a_venir(k, x):
    j = AUJ.isoformat()
    return any(z[0] >= j for z in x['seances']) if k == 'films' else (x.get('f') or x['d']) >= j if k == 'agenda' else True


def controle(D, av):
    """Compare au relevé précédent. Une page qui n'a pas répondu garde sa version de la veille ; un vrai doute arrête tout."""
    if len(ratees) > 10: sys.exit(f'{len(ratees)} pages n’ont pas répondu, rien n’est modifié')
    if any(c.startswith('/annuaire-des-associations') for c in ratees): D['assos'] = av['assos']
    if any(not a['d'] for a in D['actus']) and '/rss/actualites.xml' in ratees: D['actus'] = av['actus']
    if ratees & {'/numeros-utiles', '/vos-demarches', '/mairie-pratique'}: D['numeros'] = av['numeros']
    for k in ('actus', 'agenda', 'films', 'pages'):
        la = {x['u'] for x in D[k]}
        D[k] += [x for x in av[k] if x['u'] in ratees and x['u'] not in la and a_venir(k, x)]
    D['actus'].sort(key=lambda a: a['d'], reverse=True); D['agenda'].sort(key=lambda e: (e['d'], e['h'])); D['pages'].sort(key=lambda p: p['u'])
    for k, part in (('pages', .8), ('assos', .7)):
        if len(D[k]) < part * len(av[k]): sys.exit(f'Trop de contenus perdus ({k} : {len(D[k])} contre {len(av[k])}), rien n’est modifié')
    for k in ('actus', 'agenda', 'films'):
        if not D[k] and any(a_venir(k, x) for x in av[k]): sys.exit(f'Rubrique vide alors qu’elle ne l’était pas ({k}), rien n’est modifié')
    t = lambda L: sum(len(s['h']) for x in L for s in x['s'])
    if t(D['pages']) < .7 * t(av['pages']): sys.exit('Les pages ont perdu l’essentiel de leur texte, rien n’est modifié')


def main():
    global COPIES
    o = argparse.ArgumentParser(); o.add_argument('sortie', type=pathlib.Path); o.add_argument('reference', type=pathlib.Path)
    o.add_argument('veille', type=pathlib.Path, nargs='?'); o.add_argument('--copies', type=pathlib.Path); o = o.parse_args(); COPIES = o.copies
    ref = av = json.loads(o.reference.read_text('utf-8'))
    if o.veille and o.veille.exists(): av = max(ref, json.loads(o.veille.read_text('utf-8')), key=lambda d: d['releve'])
    # Le second passage du matin ne redemande rien au site si le premier a réussi
    if os.environ.get('GITHUB_EVENT_NAME') == 'schedule' and av['releve'] == AUJ.isoformat(): print('Déjà à jour ce matin'); return
    if not lire('/'): sys.exit('Site injoignable, rien n’est modifié')
    parcours()
    if '/' not in pages or '/agenda' not in pages: sys.exit('Site injoignable, rien n’est modifié')
    ign = set(R['ignorer'])
    for ch, (t, a) in pages.items():
        if ch not in ign and a.un(lambda n: n.tag == 'h1'): ids[ch] = ident(ch)
        k = re.search(r'"currentPath":"(node\\?/\d+)"', t)
        if k: noeuds['/' + k[1].replace('\\', '')] = ch
    de = {n: k for k, r in R['rubriques'].items() for n in r['de']}
    menu = {}  # Le nom d'une page dans le menu sert aussi à la recherche
    for x in pages['/'][1].tous(lambda n: n.tag == 'nav'):
        for y in x.tous(lambda n: n.tag == 'a'):
            if (c := chemin(y.at.get('href'))): menu.setdefault(noeuds.get(c, c), y.txt())
    P = []; hors = ('/agenda/', '/cinema/film/', '/actualites/')
    for ch in sorted(ids):
        lieu = ch.startswith('/les-equipements/'); rub = 'lieux' if lieu else R['forcer'].get(ch)
        if ch.startswith(hors) and not rub: continue
        rub = rub or next((de[x] for x in reversed(fil(pages[ch][1])) if x in de), None)
        f = fiche(ch)
        if not f or not (f['s'] or f.get('form') or f.get('ad') or f.get('tel') or f.get('geo')): alertes.append(f'Page sans contenu, ignorée : {ch}'); ids_vides.add(ids[ch]); continue
        if not rub: alertes.append(f'Page sans rubrique, rangée dans Découvrir : {ch}'); rub = 'decouvrir'
        if any(p['t'] == f['t'] and p['s'] == f['s'] for p in P): ids_vides.add(ids[ch]); continue  # même page sous deux adresses
        k = ' '.join(x for x in (menu.get(ch, ''), R['mots'].get(ch, '')) if x and x != f['t'])
        if k: f['k'] = k
        P.append({**f, 't': f['t'][:1].upper() + f['t'][1:], 'r': rub})
    tout = re.sub(r'\D', '', ' '.join(texte_lignes(t) for c, (t, _) in pages.items() if c in ('/numeros-utiles', '/vos-demarches', '/mairie-pratique')))
    nums = []
    for n in R['numeros']:
        if n['t'].replace(' ', '') in tout: nums.append(n)
        else: alertes.append(f'Numéro disparu du site, retiré : {n["n"]} {n["t"]}')
    D = {'releve': AUJ.isoformat(), 'rubriques': {**{k: v['t'] for k, v in R['rubriques'].items()}, 'lieux': 'Lieux et équipements'}, 'mairie': mairie(), 'numeros': nums, 'signal': R['signal'], 'actus': [a for a in actus() if a['u'] not in R['forcer']], 'agenda': agenda(), 'films': films(), 'assos': assos(), 'pages': P}
    # Liens internes vers une page absente de l'appli : on renvoie au site
    la = {x['id'] for k in ('actus', 'agenda', 'films', 'pages') for x in D[k]}; inv = {v: k for k, v in ids.items()}
    s = json.dumps(D, ensure_ascii=False)
    s = re.sub(r'href=\\"#(p-[a-z0-9-]+)\\"', lambda m: m[0] if m[1] in la else f'href=\\"{SITE}{inv[m[1]]}\\"', s)
    s, caches = masque(s, {cle(m) for m in PORT.findall(json.dumps(ref, ensure_ascii=False))}); D = json.loads(s)
    if caches: alertes.append(f'{caches} nouveau(x) portable(s) remplacé(s) par un renvoi au site')
    controle(D, av)
    sortie = o.sortie
    l = lambda v: '[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in v) + '\n]' if isinstance(v, list) and v and isinstance(v[0], dict) else json.dumps(v, ensure_ascii=False)
    tmp = sortie.with_suffix('.tmp'); tmp.write_text('{\n' + ',\n'.join(f'"{k}":{l(v)}' for k, v in D.items()) + '\n}\n', 'utf-8'); tmp.replace(sortie)
    print({k: len(v) for k, v in D.items() if isinstance(v, list)}, f'{sortie.stat().st_size // 1024} Ko'); print(*('::warning::' + a for a in alertes), sep='\n')


ids_vides = set()
if __name__ == '__main__': main()
