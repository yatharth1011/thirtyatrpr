#!/usr/bin/env python3
"""App icons for THIRTY@RPR: the yellow @ of the logo (its font is Jersey 15, one letter # is one pixel) on white.

Writes public/icons/v5/. A changed icon needs a NEW path here, in the manifests and in public/sw.js (with a new cache name),
or installed copies keep the old one.
- icon-192, icon-512 (purpose "any"): on Apple's icon grid, an 824/1024 rounded square in transparent margins. Never make these
  full-bleed: macOS 26+ shrinks anything else onto a white plate. Macs get the manifests that list only these.
- icon-maskable-192, icon-maskable-512: full-bleed, the @ inside Android's safe circle.
- apple-touch-180: full-bleed, no transparency (iOS rounds it itself).
- favicon-64: a larger @, with rounded corners, for the browser tab.
Run from the portal root: python3 build/make_icons.py
"""
import os
from PIL import Image, ImageDraw

OUT, SS = 'public/icons/v5/', 4   # SS: drawn four times larger, then shrunk, for smooth edges
AT = """
...##########...
..############..
.###........###.
###..........###
##....###.##..##
##...#######..##
##..###..###..##
##..##....##..##
##..##....##..##
##..###...##.###
##...##########.
##....####.###..
###.............
.###............
..###########...
...##########...
""".split()
YELLOW, INK = '#ffd21f', '#1c1b3a'


def tile(n, fill=.6):
    """An n x n white square with the @ in the middle, outlined and standing on a one-pixel shadow like the logo; it takes up `fill` of the width."""
    w, h = len(AT[0]), len(AT)
    on = {(x, y) for y, row in enumerate(AT) for x, c in enumerate(row) if c == '#'}
    ink = {(x + i, y + j) for x, y in on for i in (-1, 0, 1) for j in (-1, 0, 1, 2)}
    u = n * fill / (w + 2)   # one pixel of the letter
    ox, oy = (n - u * w) / 2, (n - u * (h + 1)) / 2
    t = Image.new('RGBA', (n, n), 'white')
    d = ImageDraw.Draw(t)
    for cells, colour in ((ink, INK), (on, YELLOW)):
        for x, y in cells:
            d.rectangle((round(ox + x * u), round(oy + y * u), round(ox + (x + 1) * u) - 1, round(oy + (y + 1) * u) - 1), fill=colour)
    return t


def on_apple_grid(size):
    n = size * SS
    side = round(n * 824 / 1024)
    half, mask = side / 2, Image.new('L', (side, side), 0)
    d = ImageDraw.Draw(mask)
    for y in range(side):   # a superellipse: the continuous corners of Apple's shape, not a circular arc
        w = half * (1 - abs((y + .5 - half) / half) ** 5) ** .2
        d.line((half - w, y, half + w - 1, y), fill=255)
    art = tile(side)
    art.putalpha(mask)
    canvas = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    canvas.paste(art, ((n - side) // 2,) * 2)
    return canvas.resize((size, size), Image.LANCZOS)


os.makedirs(OUT, exist_ok=True)
for size in (192, 512):
    on_apple_grid(size).save(f'{OUT}icon-{size}.png', optimize=True)
    tile(size * SS, .54).convert('RGB').resize((size, size), Image.LANCZOS).save(f'{OUT}icon-maskable-{size}.png', optimize=True)
tile(180 * SS).convert('RGB').resize((180, 180), Image.LANCZOS).save(OUT + 'apple-touch-180.png', optimize=True)
fav = tile(64 * SS, .88)
mask = Image.new('L', fav.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 64 * SS - 1, 64 * SS - 1), radius=14 * SS, fill=255)
fav.putalpha(mask)
fav.resize((64, 64), Image.LANCZOS).save(OUT + 'favicon-64.png', optimize=True)
