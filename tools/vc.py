#!/usr/bin/env python3
"""Valcrest-Werkzeug: Gedächtnis und Testauswahl. Im Repo-Ordner starten.

  vc.py stand               was zuletzt in main kam, was andere gerade bauen, letzte Notizen
  vc.py suche WORT [WORT…]  gibt es das schon? Notizen, Entscheidungen, Commits, Code, laufende PRs
  vc.py nummer              nächste freie Entscheidungsnummer (main und offene PRs)
  vc.py tests               welche Tests diese Änderung betrifft und welche schon grün sind
  vc.py pruefe [TEST…]      genau diese laufen lassen; auf unverändertem Stand grüne werden übersprungen
      --nochmal    auch schon grüne Tests laufen lassen
      --mit-main   rote Tests zusätzlich auf origin/main laufen lassen: neu kaputt oder schon vorher?
  vc.py notiz KURZTITEL     Notizdatei für diese Änderung anlegen
  vc.py entscheidung TITEL  Datei für eine Entscheidung des Autors anlegen, mit der nächsten freien Nummer
"""
import argparse, collections, datetime, functools, hashlib, http.server, json, os, pathlib, re, shutil
import socket, subprocess, sys, tempfile, threading, time, urllib.request

PROTOKOLL = 'integration/spellcraft/Valcrest_Entscheidungen_ab_1.7.12.md'
ENTSCHEIDUNGEN = 'docs/entscheidungen'      # ab 259 eine Datei je Entscheidung, damit sich PRs nicht ins Gehege kommen
NOTIZEN = 'docs/gedaechtnis'
PORT = 8765                 # steht fest in den Browsertests
PR_FENSTER = 25             # ohne GitHub-Zugang gelten so viele der neuesten PRs als „vielleicht noch offen“
GROSS = 60                  # Dateien, die in so vielen Tests vorkommen, sagen nichts über den Test aus


def git(*a, ok=False, env=None, cwd=None):
    r = subprocess.run(['git', *a], capture_output=True, text=True, errors='replace', env=env, cwd=cwd)
    if r.returncode and not ok:
        sys.exit(f'git {" ".join(a[:3])}: {r.stderr.strip()[:300]}')
    return r.stdout


def wurzel():
    w = git('rev-parse', '--show-toplevel').strip()
    if not (pathlib.Path(w) / 'data/app').is_dir():
        sys.exit('Bitte im Valcrest-Repo starten.')
    os.chdir(w)
    ex = pathlib.Path(git('rev-parse', '--git-path', 'info/exclude').strip())
    ex.parent.mkdir(parents=True, exist_ok=True)
    t = ex.read_text() if ex.exists() else ''
    if 'test-results/' not in t:
        ex.write_text(t.rstrip('\n') + '\ntest-results/\n')


# ---------- Gedächtnis ----------
def hole_main():
    # Verlauf nur vertiefen, nie kürzen: --depth auf einem vollen Klon würde ihn abschneiden
    flach = git('rev-parse', '--is-shallow-repository').strip() == 'true' and int(git('rev-list', '--count', 'origin/main', ok=True).strip() or 0) < 500
    git('fetch', '-q', *(['--depth=600'] if flach else []), 'origin', '+refs/heads/main:refs/remotes/origin/main', ok=True)


def offene_nummern():
    """Offene PRs laut GitHub; None ohne Zugang."""
    m = re.search(r'github\.com[:/]([^/]+/[^/]+?)(?:\.git)?$', git('remote', 'get-url', 'origin', ok=True).strip())
    if not (m and shutil.which('gh')):
        return None
    r = subprocess.run(['gh', 'api', f'repos/{m[1]}/pulls?state=open&per_page=100', '--jq', '.[].number'], capture_output=True, text=True)
    return {int(x) for x in r.stdout.split()} if r.returncode == 0 else None


@functools.lru_cache(None)
def laufende_prs():
    """PRs, die nicht in main stecken: die offenen laut GitHub, ohne Zugang die neuesten (offen oder verworfen)."""
    offen = offene_nummern()
    refs = []
    for z in git('ls-remote', 'origin', 'refs/pull/*/head', ok=True).splitlines():
        sha, ref = z.split('\t')
        refs.append((int(ref.split('/')[2]), sha))
    refs = [x for x in sorted(refs) if x[0] in offen] if offen is not None else sorted(refs)[-PR_FENSTER:]
    if not refs:
        return []
    git('fetch', '-q', '--filter=blob:none', 'origin', *[f'+refs/pull/{n}/head:refs/vc/pr/{n}' for n, _ in refs], ok=True)
    aus = []
    for n, sha in reversed(refs):
        if subprocess.run(['git', 'merge-base', '--is-ancestor', sha, 'origin/main'], capture_output=True).returncode == 0:
            continue
        basis = git('merge-base', sha, 'origin/main', ok=True).strip()
        if basis:
            aus.append((n, sha, basis))
    return aus


def pr_dateien(sha, basis):
    return git('diff', '--name-only', basis, sha, ok=True).split()


def notizdateien():
    return sorted(pathlib.Path(NOTIZEN).glob('2*.md'), reverse=True)


def titel(p):
    return next((z.lstrip('# ').strip() for z in p.read_text(encoding='utf8').splitlines() if z.startswith('#')), p.stem)


def stand(_):
    hole_main()
    hinten = git('rev-list', '--count', 'HEAD..origin/main', ok=True).strip()
    print('Zweig', git('rev-parse', '--abbrev-ref', 'HEAD').strip(), '·', hinten, 'Commits hinter main')
    print('\nZuletzt in main:')
    print(git('log', 'origin/main', '--no-merges', '-15', '--format=  %cd  %s', '--date=format:%d.%m. %H:%M').rstrip())
    print('\nNoch nicht in main (hier baut gerade jemand, ohne GitHub-Zugang auch verworfene):')
    for n, sha, basis in laufende_prs():
        d = [x for x in pr_dateien(sha, basis) if x.startswith(('data/', 'index', 'sw.js', 'tests/'))]
        print(f'  #{n}', git('log', '-1', '--no-merges', '--format=%s (%cd)', '--date=format:%d.%m. %H:%M', sha).strip()[:110])
        if d:
            print('      ', ', '.join(d[:6]), f'… {len(d)} Dateien' if len(d) > 6 else '')
    n = notizdateien()
    print(f'\nNotizen ({len(n)}):' if n else f'\nNoch keine Notizen in {NOTIZEN}/.')
    for p in n[:12]:
        print(f'  {p.name}  {titel(p)}')
    offen = [(p.name, z.strip()) for p in n for z in p.read_text(encoding='utf8').splitlines() if z.strip().startswith('- [ ]')]
    if offen:
        print('\nOffene Punkte aus den Notizen:')
        for name, z in offen[:25]:
            print(f'  {z[5:].strip()}  ({name})')


def beschluesse(ref):
    """Das alte Protokoll und danach die Einzeldateien, als ein Text."""
    return git('show', f'{ref}:{PROTOKOLL}', ok=True) + '\n' + git('grep', '-h', '', ref, '--', f'{ENTSCHEIDUNGEN}/[0-9]*.md', ok=True)


def abschnitte(text):
    return re.split(r'(?m)^(?=## )', text)


def suche(a):
    hole_main()
    w = [x.lower() for x in a.wort]
    passt = lambda t: all(x in t.lower() for x in w)
    print('Entscheidungen:')
    treffer = [s for s in abschnitte(beschluesse('origin/main')) if s.startswith('## ') and passt(s)]
    for s in treffer[-12:]:
        kopf, *rest = s.splitlines()
        zeile = next((z for z in rest if any(x in z.lower() for x in w)), '')
        print(' ', kopf[3:][:140])
        if zeile:
            i = min(zeile.lower().find(x) for x in w if x in zeile.lower())
            print('     …' + zeile[max(0, i - 80):i + 160].strip())
    print(f'  ({len(treffer)} Treffer, die neueste Entscheidung gilt)' if treffer else '  keine')
    print('Notizen:')
    n = [p for p in notizdateien() if passt(p.read_text(encoding='utf8'))]
    print('\n'.join(f'  {p}  {titel(p)}' for p in n[:12]) or '  keine')
    print('Commits in main:')
    c = [z for z in git('log', 'origin/main', '--no-merges', '--format=%h %cd %s', '--date=format:%d.%m.').splitlines() if passt(z)]
    print('\n'.join('  ' + z[:150] for z in c[:12]) or '  keine')
    print('Code, Daten, Tests, Konzepte:')
    arg = ['--all-match', *[y for i, x in enumerate(a.wort) for y in (['--or'] if i else []) + ['-e', x]]]
    d = git('grep', '-ciIF', *arg, 'origin/main', '--', 'data', 'tests/*.cjs', 'docs', 'integration/*.md', 'index.html', ok=True).splitlines()
    d = sorted((z.split(':', 1)[1].rsplit(':', 1) for z in d), key=lambda x: -int(x[1]))
    print('\n'.join(f'  {f}  ({k})' for f, k in d[:15]) or '  keine')
    print('Nicht in main (vielleicht baut es gerade ein anderer Chat):')
    leer = True
    for nr, sha, basis in laufende_prs():
        t = git('log', '--no-merges', '--format=%s', f'{basis}..{sha}', ok=True)
        f = '\n'.join(pr_dateien(sha, basis))
        if passt(t + '\n' + f):
            leer = False
            print(f'  #{nr}', t.splitlines()[0][:120] if t.strip() else sha[:8])
    if leer:
        print('  keine')


def vergeben():
    """Nummer -> Überschrift -> wo zuerst gesehen, dazu die Nummern in main."""
    hole_main()
    wer = collections.defaultdict(dict)
    # Der Vergleich nimmt den Text vor der Klammer: aufeinander aufbauende PRs tragen denselben Eintrag
    lies = lambda ref: [(int(x), y.split('(')[0].strip()) for x, y in re.findall(r'(?m)^## (\d+)\b[^\w\n]*(.*)', beschluesse(ref))]
    haupt = [x for x, _ in lies('origin/main')]
    for x, y in lies('origin/main'):
        wer[x].setdefault(y, 'main')
    for n, sha, basis in laufende_prs():
        for x, y in set(lies(sha)) - set(lies(basis)):
            wer[x].setdefault(y, f'#{n}')
    if not haupt:
        sys.exit('Protokoll nicht lesbar: ' + PROTOKOLL)
    return wer, haupt


def nummer(_):
    wer, haupt = vergeben()
    print('Nächste freie Nummer:', max(wer) + 1)
    neu = [x for x in sorted(wer) if x > max(haupt) - 12]
    print('Zuletzt vergeben:', ', '.join(f'{x} ({", ".join(dict.fromkeys(wer[x].values()))})' for x in neu))
    for x in sorted(wer):
        if len(wer[x]) > 1 and x > max(haupt) - 12:
            print(f'Doppelt belegt: {x}', *(f'\n    {o}: {y[:100]}' for y, o in wer[x].items()))


def dateiname(titel):
    s = titel.lower()
    for x, y in (('ä', 'ae'), ('ö', 'oe'), ('ü', 'ue'), ('ß', 'ss')):
        s = s.replace(x, y)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:50].strip('-')


def entscheidung(a):
    n = max(max(vergeben()[0]), *(int(p.name.split('-')[0]) for p in pathlib.Path(ENTSCHEIDUNGEN).glob('[0-9]*.md')), 0) + 1
    p = pathlib.Path(ENTSCHEIDUNGEN) / f'{n}-{dateiname(a.titel)}.md'
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(f'''## {n} · {a.titel} ({datetime.date.today():%d.%m.%Y}, Autor UHRZEIT: „ZITAT“)

- 

Test: 
''', encoding='utf8')
    print(p)


def notiz(a):
    heute = datetime.date.today().isoformat()
    p = pathlib.Path(NOTIZEN) / f'{heute}-{dateiname(a.titel)}.md'
    if p.exists():
        sys.exit(f'Gibt es schon: {p}')
    p.parent.mkdir(parents=True, exist_ok=True)
    d = [f for f in geaendert() if f.startswith(('data/', 'index', 'sw.js', 'integration/', 'tests/')) and not re.search(r'\.(webp|png|jpg|mp3)$', f)]
    p.write_text(f"""# {a.titel}

**Gebaut:**

**Wo:** {', '.join(f'`{f}`' for f in d[:10])}

**Fallen:** keine

**Selbst festgelegt (bitte prüfen):** nichts

**Offen:**
""", encoding='utf8')
    print(p)


# ---------- Tests ----------
def geaendert(basis=None):
    basis = basis or git('merge-base', 'HEAD', 'origin/main', ok=True).strip() or 'HEAD'
    d = set(git('diff', '--name-only', basis).split('\n')) | set(git('ls-files', '--others', '--exclude-standard').split('\n'))
    return sorted(x for x in d if x)


@functools.lru_cache(None)
def testtexte():
    return {p.stem: p.read_text(encoding='utf8') for p in pathlib.Path('tests').glob('*.cjs')}


@functools.lru_cache(None)
def in_ci():
    """Nur was GitHub selbst als Test startet, ist ein Test; der Rest sind Hilfsprogramme."""
    t = '\n'.join(p.read_text(encoding='utf8') for p in pathlib.Path('.github/workflows').glob('*.yml'))
    namen = set(re.findall(r'tests/([\w.-]+?)\.cjs', t))
    woerter = set(re.findall(r'[\w-]+', t))
    return {n for n in testtexte() if n in namen or (n.endswith('-browser') and n[:-8] in woerter)}


def namen_im_diff(basis):
    """Funktionen und Konstanten, deren Definition oder Zeile sich geändert hat."""
    n = set()
    for z in git('diff', '-U0', basis, '--', 'data/**/*.js', 'data/*.js', 'data/**/*.mjs', 'index.html').splitlines():
        if z[:1] in '+-' and z[:3] not in ('+++', '---'):
            n |= set(re.findall(r'(?:function\s*\*?|const|let|class)\s+([A-Za-z_$][\w$]{4,})', z))
    return n


def auswahl(basis=None, verlauf='HEAD'):
    basis = basis or git('merge-base', 'HEAD', 'origin/main').strip()
    dateien, texte, ci = geaendert(basis), testtexte(), in_ci()
    grund = collections.defaultdict(dict)

    def merke(t, g, punkte):
        if t in ci:
            grund[t][g] = max(punkte, grund[t].get(g, 0))
    for f in dateien:
        p = pathlib.Path(f)
        if f.startswith('tests/') and p.suffix == '.cjs':
            merke(p.stem, 'selbst geändert', 100)
        elif f.startswith('tests/helpers/') or f.startswith('data/') or f.startswith('integration/'):
            schluessel = p.name if p.suffix != '.js' or 'app/' not in f else f
            t = [k for k, v in texte.items() if schluessel in v]
            if len(t) < GROSS:
                for k in t:
                    merke(k, f'nennt {p.name}', 40)
    for name in namen_im_diff(basis):
        muster = re.compile(r'(?<![\w$])' + re.escape(name) + r'(?![\w$])')
        t = [k for k, v in texte.items() if muster.search(v)]
        if len(t) <= 8:
            for k in t:
                merke(k, f'nutzt {name}', 30)
    # Verlauf: welche Tests wurden früher zusammen mit genau diesen Dateien angepasst?
    code = {f for f in dateien if f.startswith('data/') and re.search(r'\.(js|mjs|json|css)$', f)}
    if code:
        zusammen, gesamt = collections.Counter(), collections.Counter()
        for block in git('log', verlauf, '--no-merges', '--format=%x01', '--name-only', '-400', ok=True).split('\x01'):
            d = set(block.split('\n'))
            t = {pathlib.Path(x).stem for x in d if re.fullmatch(r'tests/[\w.-]+\.cjs', x)}
            if len(d) > 60 or not t:
                continue
            gesamt.update(t)
            anteil = len(code & d) / len(code)
            if anteil:
                for x in t:
                    zusammen[x] += anteil
        for x, k in zusammen.items():
            if k >= 1 and k / gesamt[x] >= .34:
                merke(x, 'früher oft gemeinsam geändert', 10 + int(10 * k / gesamt[x]))
    kopf = [f for f in dateien if f.startswith('data/app/') or f in ('index.html', 'sw.js')]
    if kopf:
        merke('app-files', 'Grundprüfung der Spieldateien', 100)
        merke('rc11-browser-smoke', 'Start im Browser', 50)
    if any(re.search(r'\.(webp|png|jpg)$', f) for f in dateien):
        merke('bilder-gewicht', 'Bilder geändert', 60)
    return dateien, sorted(((t, g, max(g.values()) + 5 * (len(g) - 1)) for t, g in grund.items()), key=lambda x: -x[2])


GEPRUEFT = lambda: pathlib.Path(git('rev-parse', '--git-common-dir').strip()) / 'valcrest-geprueft.json'


@functools.lru_cache(None)
def baum():
    """Inhalt aller Dateien im Arbeitsordner als (Pfad, Prüfsumme), ohne den echten Index anzufassen."""
    with tempfile.TemporaryDirectory() as t:
        env = {**os.environ, 'GIT_INDEX_FILE': t + '/index'}
        shutil.copy(git('rev-parse', '--git-path', 'index').strip(), t + '/index')
        git('add', '-A', env=env)
        return [(z.split('\t')[1], z.split()[1]) for z in git('ls-files', '-s', env=env).splitlines()]


def schluessel(test):
    """Gleicher Schlüssel = gleicher Inhalt von Spiel, Test und Hilfen. Ausgelassen wird nur, was kein Test liest."""
    text = testtexte().get(test, '')
    h = hashlib.sha256()
    for pfad, sha in baum():
        if pfad.startswith('tests/') and not pfad.startswith(('tests/helpers/', 'tests/fixtures/')) and pfad != f'tests/{test}.cjs':
            if pathlib.Path(pfad).name not in text and pathlib.Path(pfad).stem not in text:
                continue
        if pfad.startswith(('docs/', 'tools/', '.github/', 'asset_uploads/')) and pfad.split('/')[0] + '/' not in text and pathlib.Path(pfad).name not in text:
            continue
        if pfad.endswith('.md') and '.md' not in text:
            continue
        h.update(f'{pfad}\0{sha}\n'.encode())
    h.update(os.environ.get('VC_ENGINES', 'chromium').encode())
    return h.hexdigest()[:20]


def merkliste():
    try:
        return json.loads(GEPRUEFT().read_text())
    except (OSError, ValueError):
        return {}


def tests(a):
    dateien, w = auswahl()
    if not dateien:
        return print('Keine Änderung gegenüber main: nichts zu testen, main ist auf GitHub geprüft.')
    gruen = merkliste()
    print(f'{len(dateien)} Dateien geändert, {len(w)} von {len(in_ci())} Tests betroffen:')
    for t, g, _ in w:
        print(('  schon grün  ' if gruen.get(t, {}).get('stand') == schluessel(t) else '  offen       ') + f'{t:44s}', '; '.join(list(g)[:3]))
    if not w:
        print('  keiner. Reine Texte oder Bilder ohne Test: der volle Lauf auf GitHub reicht.')


class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def server(ordner):
    """Eigener Server, der mit dem Skript endet. Läuft schon einer, muss er denselben Ordner zeigen."""
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    http.server.ThreadingHTTPServer.daemon_threads = True
    try:
        s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Still, directory=str(ordner)))
    except OSError:
        probe = pathlib.Path(ordner) / 'test-results/.vc-probe'
        probe.parent.mkdir(exist_ok=True)
        probe.write_text(str(time.time()))
        try:
            gleich = urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f'http://127.0.0.1:{PORT}/test-results/.vc-probe', timeout=5).read().decode() == probe.read_text()
        except OSError:
            gleich = False
        probe.unlink()
        if not gleich:
            sys.exit(f'Auf Port {PORT} läuft ein Server für einen anderen Ordner. Den eigenen alten Server beenden, dann noch einmal.')
        return None
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


VORSPANN = """const M=require('module'),o=M._load;M._load=function(r,...a){const x=o.call(this,r,...a);
if(r==='playwright'&&x.chromium&&!x.__vc){x.__vc=1;const l=x.chromium.launch.bind(x.chromium);
x.chromium.launch=(p={})=>l({...p,executablePath:p.executablePath||process.env.CHROME})}return x};
"""


def umgebung(tmp):
    env = {**os.environ}
    env.setdefault('VC_ENGINES', 'chromium')
    module = pathlib.Path('/opt/npm-tools/node_modules')
    if module.is_dir():
        env['NODE_PATH'] = str(module)
    chrome = env.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
    if chrome:
        env['CHROME'] = chrome
        v = pathlib.Path(tmp) / 'vorspann.cjs'
        v.write_text(VORSPANN)
        env['NODE_OPTIONS'] = (env.get('NODE_OPTIONS', '') + f' --require {v}').strip()
    return env


def lauf(test, env, ordner, grenze):
    t = time.time()
    try:
        r = subprocess.run(['node', f'tests/{test}.cjs'], cwd=ordner, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace', timeout=grenze)
        return r.returncode == 0, r.stdout, time.time() - t
    except subprocess.TimeoutExpired as e:
        aus = e.stdout or b''
        return False, (aus.decode(errors='replace') if isinstance(aus, bytes) else aus) + f'\nAbbruch nach {grenze} s', time.time() - t


def pruefe(a):
    namen = [pathlib.Path(x).stem for x in a.test]
    fehlt = [x for x in namen if x not in testtexte()]
    if fehlt:
        sys.exit('Kein solcher Test: ' + ', '.join(fehlt))
    if not namen:
        namen = [t for t, _, _ in auswahl()[1]]
    gruen, log, rot, gespart = merkliste(), pathlib.Path('test-results/vc'), [], 0
    log.mkdir(parents=True, exist_ok=True)
    offen = []
    for n in namen:
        if not a.nochmal and gruen.get(n, {}).get('stand') == schluessel(n):
            gespart += gruen[n].get('dauer', 0)
            print(f'  übersprungen  {n} (auf diesem Stand schon grün)')
        else:
            offen.append(n)
    if offen:
        srv = server(os.getcwd())
        with tempfile.TemporaryDirectory() as tmp:
            env = umgebung(tmp)
            for n in sorted(offen, key=lambda n: n.endswith('-browser')):
                stand_vorher = schluessel(n)
                ok, aus, d = lauf(n, env, '.', a.grenze)
                (log / f'{n}.txt').write_text(aus)
                print(f'  {"grün" if ok else "ROT "}  {n}  {d:.0f} s', flush=True)
                if ok:
                    gruen[n] = {'stand': stand_vorher, 'dauer': round(d)}
                    GEPRUEFT().write_text(json.dumps(gruen))
                else:
                    gruen.pop(n, None)
                    GEPRUEFT().write_text(json.dumps(gruen))
                    rot.append(n)
                    z = [x for x in aus.splitlines() if x.strip()]
                    k = next((i for i, x in enumerate(z) if re.search(r'Error|Abbruch', x)), max(0, len(z) - 6))
                    print('\n'.join('        ' + x[:220] for x in z[k:k + 6]))
            if srv:
                srv.shutdown()
                srv.server_close()
            if rot and a.mit_main:
                print('Dieselben Tests auf origin/main:')
                ordner = pathlib.Path(tmp) / 'main'
                git('worktree', 'add', '-q', '--detach', str(ordner), 'origin/main')
                try:
                    srv = server(ordner)
                    if srv is None:
                        print('  Geht nur ohne laufenden eigenen Server.')
                    for n in rot if srv else []:
                        if not (ordner / f'tests/{n}.cjs').exists():
                            print(f'  {n}: gibt es dort noch nicht')
                            continue
                        ok, _, d = lauf(n, env, ordner, a.grenze)
                        print(f'  {n}: ' + ('dort grün, also durch diese Änderung kaputt' if ok else 'dort auch rot, liegt nicht an dieser Änderung (oft die Umgebung hier)'))
                    if srv:
                        srv.shutdown()
                        srv.server_close()
                finally:
                    git('worktree', 'remove', '--force', str(ordner), ok=True)
    print(f'{len(offen) - len(rot)} grün, {len(rot)} rot, {len(namen) - len(offen)} übersprungen' + (f' (spart {gespart} s)' if gespart else '') + (f'. Ausgaben: {log}/' if rot else ''))
    sys.exit(1 if rot else 0)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest='b', required=True)
    for f in (stand, nummer, tests):
        s.add_parser(f.__name__).set_defaults(f=f)
    x = s.add_parser('suche'); x.add_argument('wort', nargs='+'); x.set_defaults(f=suche)
    x = s.add_parser('notiz'); x.add_argument('titel'); x.set_defaults(f=notiz)
    x = s.add_parser('entscheidung'); x.add_argument('titel'); x.set_defaults(f=entscheidung)
    x = s.add_parser('pruefe'); x.add_argument('test', nargs='*'); x.set_defaults(f=pruefe)
    x.add_argument('--nochmal', action='store_true'); x.add_argument('--mit-main', action='store_true')
    x.add_argument('--grenze', type=int, default=280, help='Sekunden je Test')
    a = p.parse_args()
    wurzel()
    try:
        a.f(a)
        sys.stdout.flush()
    except BrokenPipeError:            # Ausgabe mit head gekürzt
        os.dup2(os.open(os.devnull, os.O_WRONLY), 1)


if __name__ == '__main__':
    main()
