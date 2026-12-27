#!/usr/bin/env python3
"""Bilder für das Spiel verkleinern, ohne sichtbaren Verlust.

Verlustfreie WebP und PNG aus img/ und assets/ werden als WebP (Qualität 90, Transparenz verlustfrei) gespeichert,
wenn das mindestens ein Viertel spart und die Abweichung klein bleibt (PSNR ab 32 dB, bei hoher Stufe ab 31, sonst bleibt das Original). Oberflächenbilder werden zusätzlich auf das Dreifache ihrer größten
Anzeigegröße begrenzt. assets/ui_v2/books bleibt unberührt (Prüfsummen), ebenso die Figuren aus tools/figuren:
sie sind verlustfrei, damit das Spielermodell Punkt für Punkt gleich bleibt (docs/REGELN_SPIELERMODELLE_KLEIDUNG.md).

Aufruf: python3 tools/bilder-verkleinern.py [--schreiben]   (ohne Schalter: nur Bericht)
"""
import glob, io, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

# Größte Kantenlänge je Muster: Anzeigegröße in CSS-Pixeln mal drei.
MAX = [('assets/ui_v2/imported/qa3/button_send', 480), ('assets/ui_v2/imported/qa3/', 128), ('assets/ui_v2/nav_', 128)]


MIN_PSNR = 32
FIGUREN = {f'img/{n}.webp' for d in ('stuecke', 'roben') for n in re.findall(r"'(char_\w+)':(?:dict|robe_w)\(", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'figuren', d + '.py'), encoding='utf8').read())}
FIGUREN |= {f'img/char_robe_{s}_{t}_w.webp' for s in 'licht blut druide chrono runen hex dunkel voodoo scham eldritch kraft hervor verw'.split() for t in 'na' if (s, t) != ('verw', 'n')}  # tools/figuren/einfach.py
FIGUREN |= {f[:-5] + '2.webp' for f in FIGUREN if f.startswith('img/char_robe_') and f.endswith('_w.webp')} | {f'img/char_{n}_w2.webp' for n in ('robe_a', 'erzmagier', 'kampfmagier')}  # tools/figuren/zweite.py
FIGUREN |= {f'img/char_gar_{n:02d}_{m}.webp' for n in range(1, 17) for m in ('w', 'w2')}  # tools/figuren/fest.py
FIGUREN |= {f'img/{os.path.basename(f)}' for f in glob.glob('img/char_*_w3.webp')}  # third heroine, tools/figuren/dritte.py
FIGUREN |= {f'img/{os.path.basename(f)}' for f in glob.glob('img/char_schleier_robe_*_w.webp') if len(os.path.basename(f)) > len('char_schleier_robe_x_w.webp')}  # tools/figuren/schleier.py
FIGUREN |= {f'img/char_silberornat_{m}.webp' for m in ('m', 'w', 'w2')}  # tools/figuren/ornat.py
FIGUREN |= {f'img/{os.path.basename(f)}' for m in ('rc11_b*', 'robe_*_[nam]', 'gar_*') for f in glob.glob(f'img/char_{m}_m.webp')}  # the man, tools/figuren/mann.py and mannroben.py


def psnr(a, b):
    x, y = (np.asarray(i.convert('RGBA'), np.float32) for i in (a, b))
    w = x[..., 3:] / 255
    return 10 * np.log10(65025 / max((((x[..., :3] - y[..., :3]) * w) ** 2).sum() / max(1, w.sum() * 3), 1e-6))


def one(f):
    raw = open(f, 'rb').read()
    im = Image.open(io.BytesIO(raw))
    if getattr(im, 'is_animated', False):
        return f, len(raw), None
    size = next((m for p, m in MAX if f.startswith(p)), 0)
    small = size and max(im.size) > size
    if not (small or f.endswith('.png') or b'VP8L' in raw[:40]):
        return f, len(raw), None
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P', 'PA') or 'transparency' in im.info else 'RGB')
    if im.mode == 'RGBA' and im.getextrema()[3][0] == 255:
        im = im.convert('RGB')
    if small:
        im.thumbnail((size, size), Image.LANCZOS)
    # Kräftige Farben brauchen eine höhere Stufe; verkleinerte Symbole dürfen notfalls verlustfrei bleiben.
    for opts in ({'quality': 90}, {'quality': 95, 'use_sharp_yuv': True}, {'quality': 98, 'use_sharp_yuv': True}, {'lossless': True} if small else None):
        if opts is None:
            return f, len(raw), None
        out = io.BytesIO()
        im.save(out, 'WEBP', alpha_quality=100, method=6, **opts)
        b = out.getvalue()
        if 'lossless' in opts or psnr(im, Image.open(io.BytesIO(b))) >= MIN_PSNR - (opts.get('quality', 0) >= 95):
            break
    return f, len(raw), b if len(b) < len(raw) * .75 else None


def main():
    write = '--schreiben' in sys.argv
    files = sorted(f for d in ('img', 'assets') for e in ('webp', 'png') for f in glob.glob(f'{d}/**/*.{e}', recursive=True)
                   if not f.startswith('assets/ui_v2/books/') and 'vorschau' not in f and 'beispiel' not in f and f not in FIGUREN)
    n = before = after = 0
    with ProcessPoolExecutor() as ex:
        for f, old, b in ex.map(one, files, chunksize=4):
            if b is None:
                continue
            n += 1
            before += old
            after += len(b)
            if write:
                open(os.path.splitext(f)[0] + '.webp', 'wb').write(b)
                if f.endswith('.png'):
                    os.remove(f)
    print(f'{n} Bilder: {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB')


if __name__ == '__main__':
    main()
