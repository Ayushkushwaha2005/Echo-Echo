"""Build the menu's dish photographs from the owner's own pictures.

Each café has a folder of pictures named after its dishes (28 Dec 2026:
CHAIGARAM, 67 pictures; Tulips, 24). For every picture this writes
packages/media/menu/<café slug>/<dish>-<width>.webp at the widths below.

Most of the originals carry a small sparkle mark in the lower right. It is
never painted over: those pictures are framed so the mark falls outside the
crop, and every pixel that is kept is the original's. CLEAN lists the pictures
that have no mark and are used whole. Nothing is stretched or retouched, and
no metadata is carried over.

    python tools/menu-photos.py <folder holding CHAIGARAM and Tulips>
"""
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'packages', 'media', 'menu')
WIDTHS = (320, 640, 1200)
CAFES = {'CHAIGARAM': 'chai-garam', 'Tulips': 'tulips'}

# left, top, right, bottom as fractions of the original.
FRAME = {'CHAIGARAM': (0.02, 0, 0.845, 1), 'Tulips': (0, 0, 1, 0.795)}
CLEAN = {
    'CHAIGARAM': {'classic-fries', 'peri-peri-fries', 'veg-fingers-5-pcs', 'veg-nuggets-5-pcs', 'veg-oats', 'tulsi-chai'},
    'Tulips': {'blue-lagoon-slush', 'blueberry-lassi', 'choco-vanilla-softy', 'chocolate-softy', 'chocolate-sundae',
               'cold-coffee', 'hazelnut-coffee', 'lemon-ice-tea', 'mango-sundae', 'nimbupani-masala', 'peach-ice-tea',
               'vanilla-softy'},
}


def key_of(filename):
    return re.sub(r'[^a-z0-9]+', '-', os.path.splitext(filename)[0].lower().replace('&', ' and ')).strip('-')


def build(job):
    folder, src, key = job
    im = Image.open(src).convert('RGB')
    if key not in CLEAN[folder]:
        l, t, r, b = FRAME[folder]
        w, h = im.size
        im = im.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
    out = os.path.join(OUT, CAFES[folder])
    sizes = {}
    for width in WIDTHS:
        # A picture smaller than the largest width keeps its own size: nothing is enlarged.
        w = min(width, im.width)
        small = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        dest = os.path.join(out, f'{key}-{width}.webp')
        # 82-85: as high as keeps the large file near 200 KB; the small ones are all 82.
        for quality in ((85, 84, 83, 82) if width == 1200 else (82,)):
            small.save(dest, 'WEBP', quality=quality, method=6)
            if os.path.getsize(dest) <= 200_000:
                break
        sizes[width] = os.path.getsize(dest)
    return folder, key, small.size, quality, sizes


def main():
    base = sys.argv[1]
    jobs = []
    for folder, slug in CAFES.items():
        os.makedirs(os.path.join(OUT, slug), exist_ok=True)
        for f in sorted(os.listdir(os.path.join(base, folder))):
            jobs.append((folder, os.path.join(base, folder, f), key_of(f)))
    with ProcessPoolExecutor(max_workers=6) as pool:
        for folder, key, size, quality, sizes in pool.map(build, jobs):
            print(f'{CAFES[folder]:11} {key:36} {size[0]}x{size[1]} q{quality} ' + ' '.join(f'{w}:{n // 1024}KB' for w, n in sizes.items()))


if __name__ == '__main__':
    main()
