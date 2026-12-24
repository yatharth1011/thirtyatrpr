#!/usr/bin/env python3
"""Turns the campus map's footprints into the block world behind /home-draft-1: public/home/campus.json.
Needs campus_map/work (kept on one machine, not in the repo). Run it only when the map changes; the page uses the json.
One block is 6 map units, about 3 m. `mat` is what each column is made of, `hgt` how many blocks tall it stands."""
import json, math, os, sys
import cv2, numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = ROOT + '/campus_map/work'
sys.path[:0] = [W, ROOT + '/build']; os.chdir(W)
import geo, blocks, rooms
from tiles import xy

C, X0, Y0, X1, Y1 = 6, -1100, -160, 3094, 2670   # the whole of Map 1
NX, NY, SS = (X1 - X0) // C, (Y1 - Y0) // C, 4
def cover(polys=(), lines=(), circles=()):
    im = Image.new('L', (NX * SS, NY * SS)); d = ImageDraw.Draw(im)
    f = lambda p: [((x - X0) / C * SS, (y - Y0) / C * SS) for x, y in p]
    for p in polys: d.polygon(f(p), fill=255)
    for p, w in lines:
        g = f(p); r = w / C * SS / 2; d.line(g, fill=255, width=max(1, round(r * 2)), joint='curve')
        for x, y in g: d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    for x, y, r in circles: d.ellipse(f([(x - r, y - r), (x + r, y + r)])[0] + f([(x + r, y + r)])[0], fill=255)
    return np.asarray(im, float).reshape(NY, SS, NX, SS).mean((1, 3)) / 255

GRASS, LAWN, SAND, ROAD, PATH, PLAZA, COURT, DRY = range(8)
mat = np.zeros((NY, NX), int); hgt = np.zeros((NY, NX), int)
R, L = geo.R, geo.L
def ground(m, k=.5, **a): mat[cover(**a) > k] = m
# Open land beyond the south avenue and the west road is dry scrub in the imagery; the middle of campus is kept green.
ground(DRY, polys=[R(X0, 1250, X1, Y1), R(X0, 880, 126, Y1), R(1010, Y0, 1385, 540), R(1715, 150, 2240, 520), R(2430, Y0, X1, Y1)])
# Around the campus: crops, bare earth, scrub, woodland and the river bed, sorted by colour from the imagery as Map 1 does.
CORE = [R(110, 535, 2430, 1238), R(1385, 60, 1712, 540), R(2240, 215, 2520, 540)]   # the kept, green middle of campus
photo = cv2.imread('esri18.png')[300 + Y0:, :][:NY * C, :NX * C]
sm = cv2.resize(cv2.GaussianBlur(photo, (0, 0), 5), (NX, NY), interpolation=cv2.INTER_AREA).astype(int)
b_, g_, r_ = sm[..., 0], sm[..., 1], sm[..., 2]; lum = (b_ + g_ + r_) / 3
land = np.full((NY, NX), 2, np.uint8); land[g_ - r_ > 4] = 0; land[(r_ - g_ > 8) & (lum > 112)] = 1; land[(lum > 148) & (r_ - b_ > 18)] = 3; land[(lum < 66) & (g_ >= r_ - 1)] = 4
land = cv2.medianBlur(land, 5); shade3 = cv2.medianBlur(np.digitize(lum, (74, 90)).astype(np.uint8), 7)
outside = cover(polys=CORE) <= .5
ground(LAWN, polys=[L('979,902 1257,902 1232,939 1242,972 1280,1014 1290,1027 1292,1082 1080,1090 1038,1041 981,1041'), R(1398, 262, 1700, 670), R(545, 905, 735, 1000), R(560, 1050, 745, 1120)])
ground(PLAZA, polys=[R(1905, 870, 2085, 1100), L('1668,884 1920,884 1920,935 1668,935'), R(841, 634, 944, 800), R(1535, 1868, 1805, 1904), R(518, 1012, 572, 1074), R(1000, 843, 1064, 895), R(646, 1240, 750, 1337), R(1886, 1250, 1960, 1354), R(2114, 1064, 2168, 1172), R(1405, 1095, 1462, 1180), R(2248, 240, 2305, 342), R(2441, 1502, 2550, 1578)])
ROWS = {'path': PATH, 'trail': PATH, 'lane': PATH, 'road': ROAD, 'public': ROAD}
for kinds in (('trail', 'path'), ('lane',), ('road', 'public')):
    for n, k, w, p in geo.ROADS:
        if k in kinds: ground(ROWS[k], .34, lines=[(p, max(w, 6.5 if k in ('path', 'trail') else 9))])

# What each building really looks like: [id, name, wall, roof, pattern, two accent colours]. Roofs are read off the satellite
# imagery; walls and patterns off the captioned photos in IIT Ropar's annual report 2022-23 and its Omeka archive.
# Patterns: 0 plain windows, 1 none, 2 hostel balconies, 3 department panels, 4 Admin's slanted panels, 5 glass floors,
# 6 the messes' yellow-framed glass under white fins, 7 residences with a coloured base, 8 the SAB canopy, 9 tall windows,
# 13 metal panels on a slate plinth, 14 the same with a window band, 15 with two, 16 Brahmaputra's chequers, 17 Raavi's long balconies,
# 18 SAB's outer walls, 19 Utility, 20 blue-framed glass doors. 4, 6 and 13-20 were matched to two campus tours filmed in 2024 and 2025.
LOOKS = {k: [k] + v for k, v in dict(
  boys=['', '#f3f1ea', '#d5d0c4', 2, '#38b13c', '#d3e02c'], girls=['', '#f4efe6', '#d8d3c8', 17, '#f0a63a', '#e9c94a'],
  brahma=['Brahmaputra Hostel', '#efece4', '#e6e2d8', 16, '#978673', '#7d6d5d'], chint=['Chintpurni Hostel', '#f4f1ea', '#d8d3c8', 24, '#5d86a5', '#5d86a5'],
  admin=['Admin Block', '#dedcd3', '#2f3c56', 4, '#b9b4a4', '#3a4a5a'], mess1=['Annapurna Mess', '#f2f1ec', '#c9c1b2', 6, '#2b2c33', '#7fa3bd'], mess2=['Shivalik Mess', '#f2f1ec', '#d9d3c6', 6, '#2b2c33', '#5f8fc0'],
  lhc=['Lecture Hall Complex', '#f3f0e9', '#92a3c0', 9, '#7d8c98', '#7d8c98'], aud=['Auditorium', '#cdc6b8', '#d6cbb2', 14, '#2f74c8', '#3c6f92'], audp=['Auditorium', '#cdc6b8', '#d6cbb2', 13, '#2f74c8', '#3c6f92'], dome=['Auditorium', '#d6d1c6', '#8d9ed8', 13, '#2f74c8', '#3c6f92'], rim=['Auditorium', '#d6d1c6', '#e4e0d6', 13, '#2f74c8', '#3c6f92'], lib=['Nalanda Library', '#cdc6b8', '#c4bca9', 15, '#2f74c8', '#3c6f92'], libroof=['Nalanda Library', '#cdc6b8', '#3f8fd0', 1, '#2f74c8', '#3c6f92'],
  slate=['', '#4b4d52', '#5f6166', 1, '#fff', '#fff'], door=['', '#9cc3d6', '#2f74c8', 20, '#2f74c8', '#fff'], sign=['', '#23262c', '#23262c', 1, '#fff', '#fff'], tank=['', '#8fc79a', '#a9d8b0', 1, '#fff', '#fff'], yellow=['', '#f0c12c', '#f0c12c', 1, '#fff', '#fff'],
  sab=['Super Academic Block', '#efede6', '#648a93', 18, '#4f7186', '#c23b34'], sabw=['Super Academic Block', '#efede6', '#d4d0c6', 21, '#cfc3ae', '#c23b34'], sabx=['Super Academic Block', '#f1efe8', '#dcd8cd', 9, '#4a5a66', '#4a5a66'], sabin=['Super Academic Block', '#ece3d2', '#cdbfa6', 5, '#33424e', '#c23b34'], tent=['Super Academic Block', '#fdf9ef', '#fdf9ef', 8, '#4c5148', '#b5382f'], red=['Super Academic Block', '#b8433a', '#b8433a', 1, '#fff', '#fff'],
  tin=['Brahmaputra Hostel', '#b4c0bd', '#a6b4af', 12, '#fff', '#fff'],
  drum=['', '#c6beaf', '#dcd8cd', 5, '#33424e', '#33424e'],
  crown=['Super Academic Block', '#c9302b', '#c9302b', 1, '#fff', '#fff'], crowntop=['Super Academic Block', '#c9302b', '#648a93', 1, '#fff', '#fff'],
  crf=['Central Research Facility', '#e9e5dc', '#6f9593', 9, '#44525e', '#44525e'], util=['Utility Block', '#f0ede4', '#b9b3a7', 19, '#f0c12c', '#4a6678'], misc2=['', '#f4f2ec', '#fbfaf5', 1, '#fff', '#fff'],
  work=['Workshops', '#f1eee6', '#e4dfd3', 0, '#7f9cb0', '#7f9cb0'], blue=['Workshops', '#f1eee6', '#62acd8', 0, '#7f9cb0', '#7f9cb0'],
  t4=['Faculty Residences', '#a9685a', '#d9d4c9', 7, '#8d4d42', '#dcd7cc'], t5=['Faculty Residences', '#f0e6c4', '#ddd8cc', 7, '#e2cf96', '#ffffff'], t6=['Faculty Residences', '#f3efe6', '#ddd8cc', 7, '#cf4a30', '#ecd56b'],
  visitor=['Guest House', '#e0b594', '#d2bd9f', 0, '#8a6a58', '#8a6a58'], director=["Director's Residence", '#cfa566', '#d9c49a', 0, '#6d5a44', '#6d5a44'], shop=['Shops', '#e9e4d9', '#d0554a', 0, '#7f9cb0', '#7f9cb0'], misc=['', '#eae6da', '#d6cfc0', 0, '#8aa0ad', '#8aa0ad'],
  gate=['Main Gate', '#d3bf96', '#dcc79c', 10, '#a48d62', '#fff'], steel=['', '#aeb6bf', '#c9d0d8', 1, '#fff', '#fff'], bronze=['', '#8c7a66', '#b7a58c', 1, '#fff', '#fff'], mandir=['Shiv Mandir', '#f4efe4', '#e8772e', 1, '#fff', '#fff'],
  deck=['Admin Block', '#f2f1ec', '#d6d3ca', 1, '#fff', '#fff'], glass=['Admin Block', '#7fa9c0', '#7fa9c0', 1, '#fff', '#fff'], walk=['', '#7fa9a0', '#7fa9a0', 1, '#fff', '#fff'], brick=['', '#c06a50', '#c06a50', 1, '#fff', '#fff'], lines=['', '#fbf8ea', '#fbf8ea', 1, '#fff', '#fff'], turf=['', '#6fa84a', '#6fa84a', 1, '#fff', '#fff'], turf2=['', '#639a43', '#639a43', 1, '#fff', '#fff'], track=['', '#96a066', '#96a066', 1, '#fff', '#fff'], pitch=['', '#c8b083', '#c8b083', 1, '#fff', '#fff'],
  cocoa=['Nescafe / Maggi Point', '#6b4632', '#4a3024', 22, '#e8502a', '#2c3138'], canteen=['Cafeteria', '#ece6d8', '#7f93ab', 22, '#f0c12c', '#3a4a58'], cabin=['Chai Sutta Bar', '#c98848', '#c9433a', 22, '#8a5428', '#f7dfae'], bakery=['Bake-o-Mocha', '#a9adb0', '#efe8d6', 22, '#23262c', '#d9b27a'],
  roofblue=['', '#8a9ab6', '#93a5c3', 12, '#fff', '#fff'], eave=['', '#2f7fe0', '#4a93ea', 1, '#fff', '#fff'], maroon=['', '#8c2f2c', '#8c2f2c', 1, '#fff', '#fff'], tiles=['Super Academic Block', '#efede6', '#e4e1d9', 21, '#cfc3ae', '#c23b34'], bulb=['', '#ffd98a', '#ffd98a', 23, '#fff', '#fff'], cream=['', '#efe3c6', '#efe3c6', 1, '#fff', '#fff'],
  pzig=['', '#b9b2a6', '#b9b2a6', 25, '#b0604f', '#fff'], pband=['', '#d8d0bf', '#d8d0bf', 26, '#b0604f', '#fff'], pcross=['', '#c3beb4', '#c3beb4', 27, '#b0604f', '#fff'], pcream=['', '#eadfc8', '#eadfc8', 25, '#c06a50', '#fff'], strips=['', '#cdbca5', '#cdbca5', 28, '#b3a08a', '#fff'],
  clay=['', '#c0805a', '#c0805a', 1, '#fff', '#fff'], hard=['', '#5aaee6', '#5aaee6', 1, '#fff', '#fff'], teal=['', '#1f5f59', '#1f5f59', 1, '#fff', '#fff'], hardg=['', '#7fbd8c', '#7fbd8c', 1, '#fff', '#fff'], slab=['', '#b9b3a6', '#b9b3a6', 1, '#fff', '#fff'],
  kred=['', '#d8322c', '#d8322c', 1, '#fff', '#fff'], kyellow=['', '#f2bd1d', '#f2bd1d', 1, '#fff', '#fff'], kdark=['', '#3a3d44', '#3a3d44', 1, '#fff', '#fff'], hedge=['', '#4f8a3a', '#4f8a3a', 1, '#fff', '#fff'], kgreen=['', '#2f8f57', '#2f8f57', 1, '#fff', '#fff'], kblue=['', '#3b7fc4', '#3b7fc4', 1, '#fff', '#fff'], wood=['', '#a8754a', '#a8754a', 1, '#fff', '#fff'], shed=['', '#a39c90', '#7d7a74', 0, '#6a7076', '#6a7076'],
  lattice=['', '#a98f86', '#b59c92', 1, '#fff', '#fff'], slats=['', '#c6beb1', '#d3cbbe', 1, '#fff', '#fff'], eeslats=['', '#5b3a2a', '#472c1f', 1, '#fff', '#fff'],
  crop0=['', '#4f8f3c', '#4f8f3c', 11, '#fff', '#fff'], crop1=['', '#67a548', '#67a548', 11, '#fff', '#fff'], crop2=['', '#8fb85a', '#8fb85a', 11, '#fff', '#fff'], earth=['', '#c4a377', '#c4a377', 11, '#fff', '#fff'], river=['', '#dfcda6', '#dfcda6', 1, '#fff', '#fff'], wild=['', '#5b8240', '#5b8240', 1, '#fff', '#fff'],
  pond=['', '#3f7f9c', '#3f7f9c', 1, '#fff', '#fff']).items()}
SIGNS = []   # real lettering: where, which way it faces, its size in blocks, its lines, board and letter colours. Only boards that could be read in the footage.
def sign(x, y, z, face, w, h, lines, bg, fg, edge=''):   # the board it hangs on is a deck, so its face is on a quarter block
    snap = lambda v, on: round(v * 4) / 4 if on else round(v, 2)
    SIGNS.append([snap((x - X0) / C, face in 'we'), z, snap((y - Y0) / C, face in 'ns'), face, w, h, lines, bg, fg, edge])
names, decks = [], []   # names[i] is what mat 16+i is made of; decks are blocks that hang in the air
def kind(k, pid=None, name=None):
    n = [pid or k, name if name is not None else LOOKS[k][1]] + LOOKS[k][2:]
    if n not in names: names.append(n)
    return names.index(n)
def build(k, h, polys, cut=.5, pid=None, name=None):
    m = cover(polys=polys) > cut; mat[m] = 16 + kind(k, pid, name); hgt[m] = h
plain = outside & np.isin(mat, (GRASS, DRY))
for k, m in (('crop0', (land == 0) & (shade3 == 0)), ('crop1', (land == 0) & (shade3 == 1)), ('crop2', (land == 0) & (shade3 == 2)), ('earth', land == 1), ('river', land == 3), ('wild', land == 4)): mat[plain & m] = 16 + kind(k)
mat[plain & (land == 2)] = DRY
def hole(polys, g=LAWN):
    m = (cover(polys=polys) > .5) & (hgt > 0); hgt[m] = 0; mat[m] = g
def deck(x0, y0, x1, y1, lo, hi, k): decks.append([round((v - o) / C * 4) for v, o in ((x0, X0), (y0, Y0), (x1, X0), (y1, Y0))] + [round(lo * 4), round(hi * 4), kind(k)])

ox, oy = xy(30.9735, 76.4590, 18); OX, OY = int(ox * 256) + 1100, int(oy * 256) + 300
def P(q): x, y = xy(q['lat'], q['lon'], 18); return x * 256 - OX, y * 256 - OY
pl = {p[0]: p for p in geo.PL}
AT = dict(bake=(1126.5, 856, 1150, 856), chai=(1921, 833, 1921, 848), amul=(718.5, 1194, 709, 1194), bom=(643.5, 867, 643.5, 857), burger=(817, 943, 817, 955), maggi=(815, 906, 826, 906), kerala=(770, 1082, 746, 1082), juice=(770, 1094.5, 746, 1094.5), cafe=(770, 1107, 746, 1107), lhc=(1320, 955, 1267, 906))
for i, q in AT.items(): pl[i] = pl[i][:4] + type(pl[i])(q) + pl[i][8:]
def near(poly, ids):
    x = sum(p[0] for p in poly) / len(poly); y = sum(p[1] for p in poly) / len(poly)
    return min(ids, key=lambda i: math.hypot(pl[i][4] - x, pl[i][5] - y))
HOSTELS = ('satluj', 'beas', 'chenab', 'brahma', 'raavi', 'chint')
def hostel(p):
    i = near(p, HOSTELS); build('brahma' if i == 'brahma' else 'girls' if i == 'raavi' else 'boys', 10 if i == 'brahma' else 8, [p], pid=i, name=pl[i][1])
for cls, h, p in geo.B:
    cx = sum(q[0] for q in p) / len(p); cy = sum(q[1] for q in p) / len(p)
    if cls == 'admin': build('admin', 8, [p])
    elif cls == 'hostel': hostel(p)
    elif cls == 'hostel2': build('mess2', 5, [p])
    elif cls == 'lhc': pass   # built from its roofs further down
    elif cls == 'hall': pass   # built by hand further down
    elif cls == 'guest': build('visitor', 8, [p], .4)
    elif cls == 'home' and 2140 < cx < 2185 and 420 < cy < 470: build('director', 3, [p], .4, pid='home')
    elif cls == 'home': t = 't5' if cy < 600 else 't4' if cy < 1100 else 't6'; build(t, 6 if t != 't6' or cy > 1500 else 4, [p], .4, pid='home')
    elif cls == 'blue' and cy > 2200: build('blue', 3, [p], pid='pav', name='Sports Pavilion')
    elif cls == 'util' and cx > 1650 and 890 < cy < 1080 and cx < 1920: build('sabw', 7, [p], pid='sab')   # the tall curved walls that stand off SAB's north and west sides
    elif cls == 'util' and 290 < cx < 360 and 1095 < cy < 1130: porch = p
    elif cls == 'old': build('shed', 2, [p])
    elif cls in ('blue', 'work'): build(cls, 3, [p], pid='work')
    elif cls == 'grey': build('crf', 6, [p])
    elif cls == 'shop': build('shop', 2, [p], .35)
    elif 880 < cx < 990 and 1110 < cy < 1130: build('girls', 5, [p], pid='raavi', name='Raavi Hostel')   # the links between Raavi's wings
    elif Y0 < cy < Y1 and X0 < cx < X1: build('misc', 2, [p])
for e in json.load(open('osm.json'))['elements']:
    t = geo.OSM_B.get(e.get('id'))
    if not t: continue
    p = [P(q) for q in e['geometry']]
    if t == 'hostel': hostel(p)
    elif t == 'dining': build('mess1', 4, [p])
    else: build('util', 3, [p])
build('chint', 8, [geo.CHINT[0]]); hole([geo.CHINT[1]])
hole(geo.HOLES)
# Brahmaputra's entrance runs between its two wings under a tin roof at half their height: walled at the back, open at the front.
under = (cover(polys=[porch, R(297, 1093, 330, 1101)]) > .3) & (hgt == 0); mat[under] = PLAZA
ridge = round((1106 - Y0) / C * 4)   # the sheet is folded along the middle, like an upside-down V, and slopes down to both wings
for j, i in zip(*np.nonzero(under)):
    for q in range(4): z = int(j) * 4 + q; y = max(15, 22 - round(abs(z + .5 - ridge) * .75)); decks.append([int(i) * 4, z, int(i) * 4 + 4, z + 1, y, y + 1, kind('tin', 'brahma')])
deck(297, 1094, 301, 1114, 0, 4.25, 'misc2')
for y in (1101, 1117): deck(346, y, 350, y + 3, 0, 4.25, 'misc2')
# The department blocks: grey and white panels. Dark glass in frames of the department's own colour: CS yellow, Electrical orange, Chemistry blue, Mechanical green. Their links are bridges you can walk under.
DEPT = dict(chem=('chem', 'Chemistry Block', '#2f7fd6', '#d9e0e6'), mech=('me', 'Mechanical Block', '#35a857', '#dfe4e2'), ee=('ee', 'Electrical Block', '#f08a24', '#d8d3c4'), cs=('cse', 'CS Block', '#f5c81e', '#e2e4e8'))
for k, (pid, n, a, b) in DEPT.items():
    LOOKS[pid] = [pid, n, '#eceeee', '#cdc4b2', 3, a, b]
    d = blocks.D[k]; T = lambda q: blocks.T(k, q)
    build(pid, 8, [T(q) for q in d['roofs']]); hole([T(d['court'])], PLAZA)
    build(pid, 8, [T(q) for q in d['roofs']]); build(pid, 7, [T(q) for q in d['late']])
    for q in d['bridge']:
        # one straight strip, carried on at both ends until it meets the buildings it joins
        ys, xs = np.nonzero(cover(polys=[T(q)]) > .5); up = np.ptp(ys) > np.ptp(xs); g = hgt if up else hgt.T; along, across = (ys, xs) if up else (xs, ys)
        lanes = range(int(across.min()), int(across.max()) + 1); mid = int(along.min() + along.max()) // 2; ends = []
        for step in (-1, 1):
            e = mid
            while abs(e - mid) < 14 and not all(g[e + step, w] for w in lanes): e += step
            assert abs(e - mid) < 14, (pid, 'bridge meets no building'); ends.append(e)
        for e in range(ends[0], ends[1] + 1):
            for w in lanes:
                x, y = (w, e) if up else (e, w)
                if hgt[y, x] == 0: decks.append([x * 4, y * 4, x * 4 + 4, y * 4 + 4, 12, 19, kind('deck')])
# The open roofs over their courtyards, from the same tracings as Map 1: Mechanical's diagonal lattice, Chemistry's slots,
# and the curved slats of Electrical (dark brown) and CS. Drawn a quarter block at a time, so the sky shows through.
for k in DEPT:
    for poly, how in blocks.D[k]['perg']:
        im = Image.new('L', (NX * 4, NY * 4)); g = [((x - X0) / C * 4, (y - Y0) / C * 4) for x, y in blocks.T(k, poly)]
        ImageDraw.Draw(im).polygon(g, fill=1); ImageDraw.Draw(im).line(g + g[:1], fill=2, width=2); m = np.asarray(im)
        for b in range(int(min(y for _, y in g)) - 1, int(max(y for _, y in g)) + 2):
            run = None
            for a in range(int(min(x for x, _ in g)) - 1, int(max(x for x, _ in g)) + 3):
                on = m[b, a] and hgt[b // 4, a // 4] < 8 and (m[b, a] == 2 or {'diag': (a + b) % 7 < 2 or (a - b) % 7 < 2, 'v': a % 5 < 2, 'h': b % 5 < 2, 'slot': a % 5 < 1 or b % 8 < 2, 'slotv': b % 5 < 1 or a % 8 < 2}[how])
                if on and run is None: run = a
                if not on and run is not None: decks.append([run, b, a, b + 1, 30, 32, kind('lattice' if how == 'diag' else 'eeslats' if k == 'ee' else 'slats')]); run = None
# Admin (the M. Visvesvaraya Block): two wings, a railed bridge between them at the third floor, a slatted pergola high above it on
# slim columns, and on the north a glass porch with the block's name over the cars. The green walk passes underneath.
ground(16 + kind('walk'), polys=[R(1540, 688, 1558, 832)]); ground(16 + kind('brick'), polys=[R(1510, 722, 1538, 738), R(1560, 722, 1588, 738)])
deck(1505, 752, 1592, 768, 4, 4.25, 'deck')
for y in (750.5, 768):
    for lo, hi in ((4, 4.5), (4.75, 5), (5.5, 5.75)): deck(1505, y, 1592, y + 1.5, lo, hi, 'deck')
    for x in range(1509, 1592, 6): deck(x, y, x + 1.5, y + 1.5, 4.5, 5.5, 'deck')
for y in (744, 759, 774): deck(1505, y, 1592, y + 1.5, 7.75, 8, 'deck')
for x in range(1506, 1592, 3): deck(x, 742.5, x + 1.5, 777, 8, 8.25, 'deck')
for x in (1523, 1547.5, 1572):
    for y in (744, 774): deck(x, y, x + 1.5, y + 1.5, 0, 7.75, 'misc2')
deck(1528, 712, 1570, 736, 3, 3.25, 'walk'); 
for x in range(1528, 1570, 6): deck(x, 712, x + 1.5, 736, 3.25, 3.5, 'misc2')
deck(1526.5, 710.5, 1571.5, 712, 2.75, 3.75, 'misc2'); deck(1531, 709, 1567, 710.5, 2.75, 4.25, 'sign')
sign(1549, 709, 3.5, 'n', 5.9, 1.4, ['एम. विश्वेश्वरय्या ब्लॉक', 'M. VISVESVARAYA BLOCK'], '#23262c', 'silver')
for x in (1530, 1565):
    for y in (713, 731): deck(x, y, x + 3, y + 3, 0, 3, 'misc2')
LOOKS.update({k: [k] + v for k, v in rooms.NEW.items()})
# The Auditorium and Nalanda Library are one long building in silver-beige metal panels on a slate plinth, widest at the north.
# From the front: a low block in the middle, a leaning porch on each side of it with the blue glass doors set far back, the tall
# block of the stage behind, and out of that the drum of the hall, whose roof slopes down toward the library. Read off the satellite
# image for the plan, and off campus tours from the north-west, west and east for the rest.
def edge(j, lo, hi):   # first and last built column of row j between two columns
    c = [i for i in range(lo, hi) if hgt[j, i]]; return c[0], c[-1]
row = lambda y: int((y - Y0) // C); col = lambda x: int((x - X0) // C)
AUD = [(1500, 908), (1606, 908), (1599, 1022), (1507, 1022)]; LIB = [(1507, 1022), (1599, 1022), (1594, 1100), (1512, 1098)]
build('aud', 4, [AUD]); build('lib', 5, [LIB]); hole([R(1540, 1040, 1566, 1066)], PLAZA)
for j in range(row(911), row(1021)):   # the parapet climbs slowly toward the library
    a, b = edge(j, col(1490), col(1615)); h = 16 + max(1, round((j - row(908)) / (row(1022) - row(908)) * 4))
    for x in (a * 4, b * 4 + 3): decks.append([x, j * 4, x + 1, j * 4 + 4, 16, h, kind('audp')])
build('audp', 3, [R(1526, 896, 1580, 914)]); hole([R(1540, 892, 1564, 903)], PLAZA)
build('dome', 9, [R(1522, 914, 1576, 944)])
cx, cy, rr = (1549 - X0) / C * 4, (964 - Y0) / C * 4, 37 / C * 4
for z in range(math.ceil(cy - rr * .9), math.ceil(cy + rr)):
    w = round(math.sqrt(max(0, rr * rr - (z + .5 - cy) ** 2))); 
    if w < 2: continue
    h = round(35 - 9 * (z - cy + rr) / (2 * rr)); a, b = round(cx) - w, round(cx) + w
    v = round(math.sqrt(max(0, (rr - 1.6) ** 2 - (z + .5 - cy) ** 2)))   # the pale rim stands a little above the blue roof
    if v < 2 or v >= w: decks.append([a, z, b, z + 1, 16, h, kind('rim')]); continue
    decks.extend([[a, z, round(cx) - v, z + 1, 16, h, kind('rim')], [round(cx) + v, z, b, z + 1, 16, h, kind('rim')], [round(cx) - v, z, round(cx) + v, z + 1, 16, h - 1, kind('dome')]])
for x0, x1, leg in ((1500, 1526, 1500), (1580, 1606, 1601.5)):
    hole([R(x0, 905, x1, 925)], PLAZA); deck(x0, 908, x1, 926, 3, 4, 'audp'); deck(x0, 906.5, x1, 908, 3.25, 4.25, 'audp')
    for q in range(12): deck(leg, 899 + q * .7, leg + 4.5, 926, q / 4, (q + 1) / 4, 'slate' if q < 3 else 'audp')   # the leaning end wall
    m = (x0 + x1) / 2; deck(x0 + 4.5, 924.5, x1 - 4.5, 926, 0, 3, 'slate'); deck(m - 7, 923, m + 7, 924.5, .5, 2.5, 'door')
    for q in (0, 1): deck(x0 + (4.5 if leg == x0 else 0), 902 + q * 3, x1 - (0 if leg == x0 else 4.5), 924, q / 4, (q + 1) / 4, 'slate')
ground(PLAZA, polys=[R(1494, 884, 1612, 899)])
# Two lines of silver letters at the west end of the stage tower. They can't be read in any footage; the name is the one Google Maps gives the hall.
sign(1535.5, 914, 7.7, 'n', 4, 1, ['SWAMI VIVEKANANDA', 'AUDITORIUM'], '', 'silver', '#59616b')
for q in range(10): deck(1495.5, 966 + q * 2.25, 1501, 968.25 + q * 2.25, q / 4, q / 4 + .5, 'audp')   # the outside stair on the west wall, up to its landing
deck(1495.5, 988, 1502.5, 997, 2.25, 3, 'audp'); deck(1501, 989.5, 1502.5, 994, 2.5, 3.5, 'door')
build('libroof', 6, [R(1578, 1036, 1596, 1076)], pid='lib'); build('misc2', 2, [R(1494, 1062, 1506, 1086)], pid='lib')
deck(1526, 1025, 1533, 1032, 5, 6.5, 'kdark')
for x in (1514, 1523, 1532): deck(x, 1046, x + 6, 1052, 5, 6, 'tank')
j = row(1055); e = X0 + (edge(j, col(1490), col(1615))[1] + 1) * C   # the library's own door, on the east
deck(e, 1046, e + 1.5, 1066, 0, 2.5, 'slate'); deck(e + 1.5, 1050, e + 3, 1062, .5, 2.25, 'door'); deck(e, 1046, e + 7.5, 1066, 2.5, 2.75, 'misc2')
for q in (0, 1): deck(e, 1045, e + 9 - q * 3, 1067, q / 4, (q + 1) / 4, 'slate')
j = row(1078); q = X0 + (edge(j, col(1490), col(1615))[1] + 1) * C; sign(q, 1080, 3.6, 'e', 3.6, .8, ['NALANDA LIBRARY'], '', 'silver', '#59616b')
# Utility: a row of slanted roof lights behind the parapet makes its sawtooth outline; SBI's blue board is over the middle door.
for y in range(906, 1008, 15):
    for q in range(5): deck(911, y + q * 2.25, 933, y + q * 2.25 + 2.25, 3, 3.25 + q * .25, 'misc2')
deck(909.5, 935, 911, 956, 2.25, 3.5, 'sign'); sign(909.5, 945.5, 2.875, 'w', 3.4, 1.15, ['SBI'], '#2f84c0', '#ffffff')
# The Lecture Hall Complex (S. Radhakrishnan Complex), read off Google's 2026 imagery: five blue-grey pitched roofs with bright blue
# eaves, all running north-west to south-east, over plain walls. Its porch is on the north-west end of the longest one and carries the
# name; the circle stands to the left of it: a low wall, a long opening and a white band, all bending round a small open court.
def lp(x, y): return 1287 + (x - 525) / 3.48, 893 + (y - 265) / 3.48
def quad(q): return [lp(*p) for p in q]
HALLS = [([(537, 330), (433, 392), (682, 655), (772, 600)], 3, 5), ([(540, 315), (600, 265), (700, 385), (640, 420)][::-1], 2.5, 3.75), ([(655, 440), (752, 378), (910, 555), (795, 635)], 2.75, 4.5), ([(420, 540), (487, 497), (548, 545), (480, 603)], 2.5, 3.5), ([(497, 625), (567, 562), (635, 628), (553, 688)], 2.5, 3.5)]
for q, lo, hi in HALLS: m = (cover(polys=[quad(q)]) > .55) & (hgt < 3); mat[m] = 16 + kind('lhc'); hgt[m] = np.maximum(hgt[m], int(lo))
build('misc2', 2, [quad([(380, 430), (432, 393), (487, 480), (420, 505)])], pid='lhc', name='Lecture Hall Complex'); build('misc2', 2, [quad([(690, 640), (745, 597), (775, 622), (718, 678)])], pid='lhc', name='Lecture Hall Complex')
def slope(q, lo, hi, k, edge):   # a pitched roof over four corners, ridge from the middle of the first side to the middle of the third
    a, b, c, d = [np.array([(x - X0) / C * 4, (y - Y0) / C * 4]) for x, y in q]; f = np.array([a, b, c, d]); got = {}
    M = np.array([b - a, (d - a + c - b) / 2]).T; inv = np.linalg.inv(M)
    for z in range(int(f[:, 1].min()) - 2, int(f[:, 1].max()) + 3):
        for x in range(int(f[:, 0].min()) - 2, int(f[:, 0].max()) + 3):
            u, v = inv @ (np.array([x + .5, z + .5]) - a)
            if -.02 <= u <= 1.02 and -.02 <= v <= 1.02: rim_ = min(u, 1 - u) * np.linalg.norm(b - a) < 1.6; got[x, z] = (round((lo + (hi - lo) * (1 - abs(2 * min(1, max(0, u)) - 1))) * 4), edge if rim_ else k)
    for (x, z), v in sorted(got.items(), key=lambda t: (t[0][1], t[0][0])):
        if got.get((x - 1, z)) == v: continue
        e = x
        while got.get((e, z)) == v: e += 1
        decks.append([x, z, e, z + 1, int(lo * 4) - 1, v[0] + 1, kind(v[1])])
for q, lo, hi in HALLS: slope(quad(q), lo, hi, 'roofblue', 'eave')
slope(quad([(690, 640), (745, 597), (775, 622), (718, 678)]), 2, 2.5, 'maroon', 'maroon')
hole([R(1267, 873, 1307, 913)], PLAZA); ground(LAWN, circles=[(1287, 893, 9)])
for q in range(200):
    t = q * math.pi / 100; x, y = 1287 + 18 * math.cos(t), 893 + 18 * math.sin(t)
    if hgt[row(y), col(x)]: continue
    deck(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 1.5, 2.5, 'misc2')
    if not .3 < (t - 3.4) % (2 * math.pi) < .9: deck(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 0, .5, 'misc2')
    if q % 25 < 2: deck(x - 1.5, y - 1.5, x + 1.5, y + 1.5, .5, 1.5, 'misc2')
# the porch: out from the gable toward the north-west, steps, glass doors, two posts, and the name across the front
pa, pb = np.array(lp(526, 337)), np.array(lp(444, 386)); pw = (pb - pa) / np.linalg.norm(pb - pa); po = np.array([pw[1], -pw[0]]); po = -po if po[1] > 0 else po; pm = (pa + pb) / 2; half = np.linalg.norm(pb - pa) / 2
def slab_(a0, a1, o0, o1, lo, hi, k):   # a turned slab: a along the front, o outward from it
    q = [pm + pw * a0 + po * o0, pm + pw * a1 + po * o0, pm + pw * a1 + po * o1, pm + pw * a0 + po * o1]; x = [p[0] for p in q]; y = [p[1] for p in q]
    for z in np.arange(math.floor(min(y) / 1.5) * 1.5, max(y) + 1.5, 1.5):
        run = [v for v in np.arange(math.floor(min(x) / 1.5) * 1.5, max(x) + 1.5, 1.5) if a0 - .4 <= (np.array([v + .75, z + .75]) - pm) @ pw <= a1 + .4 and o0 - .4 <= (np.array([v + .75, z + .75]) - pm) @ po <= o1 + .4]
        if run: deck(run[0], z, run[-1] + 1.5, z + 1.5, lo, hi, k)
slab_(-half, half, 0, 11, 2.25, 2.75, 'misc2'); slab_(-half, half, 9.5, 12, 2.25, 3.5, 'maroon'); slab_(-half + 3, half - 3, 0, 1.5, .25, 2, 'door'); slab_(-half, half, 0, 9, 0, .25, 'slate')
for a in (-half + 1, half - 1): slab_(a - .8, a + .8, 8.5, 10.5, 0, 2.25, 'misc2')
sx, sy = pm + po * 13.6; SIGNS.append([round((sx - X0) / C, 2), 2.95, round((sy - Y0) / C, 2), [round(float(v), 4) for v in po], 4.3, 1.15, ['एस. राधाकृष्णन परिसर', 'S. RADHAKRISHNAN COMPLEX'], '#7b4636', 'silver', ''])
# Raavi's board, on the link between two wings.
y = min(j for j in range(row(1100), row(1130)) if hgt[j, col(900)]) * C + Y0
deck(890.5, y - 1.5, 909.5, y, 3, 4.25, 'sign'); sign(900, y - 1.5, 3.625, 'n', 3.1, 1.2, ['रावी छात्रावास', 'RAVI HOSTEL'], '#5c3029', 'silver')
# Teal name boards by the road, each on a grey foot.
def totem(x, y, face, lines):
    a, b = (9, 1.5) if face == 'n' else (1.5, 9); deck(x - a, y - b, x + a, y + b, 0, 1, 'slab'); deck(x - a, y - b, x + a, y + b, 1, 3, 'teal')
    sign(x - (0 if face == 'n' else 1.5), y - (1.5 if face == 'n' else 0), 2, face, 2.9, 1.9, lines, '#1f5f59', '#ffffff')
totem(1022, 652, 'n', ['एस. एस. भटनागर', 'ब्लॉक', 'S. S. BHATNAGAR', 'BLOCK']); totem(1500, 706, 'n', ['एम. विश्वेश्वरय्या', 'ब्लॉक', 'M. VISVESVARAYA', 'BLOCK'])
totem(1212, 706, 'n', ['सतीश धवन', 'ब्लॉक', 'SATISH DHAWAN', 'BLOCK']); totem(1968, 640, 'n', ['एस. रामानुजन', 'ब्लॉक', 'S. RAMANUJAN', 'BLOCK']); totem(1226, 900, 'w', ['एस. राधाकृष्णन', 'परिसर', 'S. RADHAKRISHNAN', 'COMPLEX']); totem(716, 634, 'n', ['सतलुज छात्रावास', 'SUTLEJ HOSTEL'])
# The institute's name on the two low walls beside the gate, and in big planted letters in front of the Spiral.
for x in (1422, 1650):
    deck(x - 30, 214, x + 30, 217, 0, 2.75, 'gate'); sign(x, 214, 1.4, 'n', 9.6, 2.3, ['ਭਾਰਤੀ ਤਕਨਾਲੋਜੀ ਸੰਸਥਾਨ ਰੋਪੜ', 'भारतीय प्रौद्योगिकी संस्थान रोपड़', 'INDIAN INSTITUTE OF TECHNOLOGY ROPAR'], '#d8c6a0', '#1c1c1e')
deck(1496, 404, 1602, 432, 0, .25, 'kred'); deck(1497.5, 405.5, 1600.5, 430.5, .25, .5, 'hedge'); sign(1549, 418, .55, 'u', 16.6, 3.7, ['IIT ROPAR'], '', '#ffffff', '#d2452f')
# The messes: a canopy on struts over the way in on the north; Shivalik also has a white spiral stair at the end of each wing.
for x0, x1, y in ((1194, 1226, 1255), (530, 560, 1094)):
    for q in range(4): deck(x0, y + q * 2.5, x1, y + 2.5 + q * 2.5, 2.75 - q * .25, 3 - q * .25, 'misc2')
    for x in (x0, x1 - 1.5): deck(x, y + 3, x + 1.5, y + 4.5, 0, 2.5, 'steel')
for sx, sy in ((1269, 1285), (1143, 1285)):
    deck(sx - 2.25, sy - 2.25, sx + 2.25, sy + 2.25, 0, 4.25, 'misc2')
    for q in range(32): t = q * math.pi / 8; deck(sx + 5.2 * math.cos(t) - 1.8, sy + 5.2 * math.sin(t) - 1.8, sx + 5.2 * math.cos(t) + 1.8, sy + 5.2 * math.sin(t) + 1.8, q / 8, q / 8 + .5, 'misc2')
# SAB: glass floors round a courtyard. The roof crown floats over them: flat and teal on top, and below that a thick red body
# that curves in like a leaf, so it is widest at the top and thin at the bottom. The white canopy hangs inside, lowest in the middle.
build('sab', 8, [geo.SAB[0]]); hole([geo.SAB[1]], PLAZA)
for q in geo.SABW: build('sabin', 7, [q], pid='sab')
# Outside, SAB is white panels with long windows; only the walls round its courtyard are glass floors.
yard = cv2.dilate(((cover(polys=[geo.SAB[1]]) > .5) & (hgt == 0)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
mat[yard & (mat == 16 + kind('sab'))] = 16 + kind('sabin', 'sab')
ground(16 + kind('pond'), circles=[(1802, 1040, 26)])
# The way in from the north runs under the upper floors between round white columns. Halfway along the east side the wing is split:
# bare floors and columns show through, with a plain wall on each side. A white annex with tall windows stands beside the gap.
hole([R(1756, 928, 1786, 968)], PLAZA); deck(1756, 938, 1786, 966, 4, 8, 'sab')
for x in (1759, 1770, 1780):
    for y in (939, 951, 962): deck(x, y, x + 3, y + 3, 0, 4, 'misc2')
hole([R(1886, 1024, 1926, 1042)], PLAZA)
for h in (2, 4, 6): deck(1888, 1026, 1919, 1042, h, h + .25, 'misc2'); deck(1917.5, 1026, 1919, 1042, h + .25, h + .75, 'steel')
for x in (1891, 1903, 1914): deck(x, 1033, x + 2, 1035, 0, 7.75, 'misc2')
build('sabx', 4, [R(1922, 956, 1940, 1022)], pid='sab'); deck(1928, 1012, 1933, 1017, 4, 5.25, 'kdark')
def rim(o, i, inset, lo, hi, k):   # a square ring, pulled in from both edges by `inset` quarter blocks
    a = [round((v - w) / C * 4) for v, w in ((o[0], X0), (o[1], Y0), (o[2], X0), (o[3], Y0))]; b = [round((v - w) / C * 4) for v, w in ((i[0], X0), (i[1], Y0), (i[2], X0), (i[3], Y0))]
    a = [a[0] + inset, a[1] + inset, a[2] - inset, a[3] - inset]; b = [b[0] - inset, b[1] - inset, b[2] + inset, b[3] + inset]; k = kind(k, 'sab')
    for x0, y0, x1, y1 in ((a[0], a[1], a[2], b[1]), (a[0], b[3], a[2], a[3]), (a[0], b[1], b[0], b[3]), (b[2], b[1], a[2], b[3])): decks.append([x0, y0, x1, y1, lo, hi, k])
OUT, IN = (1661, 926, 1927, 1168), (1711, 974, 1878, 1120)
rim(OUT, IN, 0, 44, 45, 'crowntop')
for t in range(12): rim(OUT, IN, round(1 + 12 * (t / 11) ** 2), 43 - t, 44 - t, 'crown')
for j, i in zip(*np.nonzero(cover(polys=[geo.SAB[2]]) > .45)):
    r = math.hypot(X0 + (i + .5) * C - 1802, Y0 + (j + .5) * C - 1040); h = round((6 + 3.9 * min(1, r / 78) ** 1.3) * 4)
    decks.append([int(i) * 4, int(j) * 4, int(i) * 4 + 4, int(j) * 4 + 4, h - 3, h, kind('tent')])
# Its south-west corner: a tall curved wall of big tilted tiles bends round a planter and passes under the crown, open in the middle.
hole([R(1660, 1140, 1690, 1170)], PLAZA)
for q in range(27):
    t = -1.27 + q * .052; x, y = 1649 + 31 * math.cos(t), 1181 + 31 * math.sin(t)
    if 10 <= q <= 14: continue
    deck(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 0, 8.5, 'tiles')
for x, y in ((1676, 1154), (1688, 1142)): deck(x, y, x + 3, y + 3, 0, 8, 'misc2')
ground(LAWN, circles=[(1649, 1181, 9)])
for q in range(24): t = q * math.pi / 12; deck(1648.2 + 9 * math.cos(t), 1180.2 + 9 * math.sin(t), 1649.7 + 9 * math.cos(t), 1181.7 + 9 * math.sin(t), 0, .25, 'hedge')
for x in (1724, 1870): deck(x, 982, x + 3, 1106, 9, 9.5, 'red')
for y in (982, 1104): deck(1724, y, 1873, y + 3, 9, 9.5, 'red')
for v in range(984, 1106, 24):
    for a, b, q in ((1708, 1726, 1712), (1871, 1884, 1878)): deck(a, v, b, v + 2, 9, 9.5, 'red'); deck(q, v, q + 2, v + 2, 7, 9, 'kdark')
for v in range(1728, 1872, 24):
    for a, b, q in ((970, 984, 975), (1105, 1124, 1115)): deck(v, a, v + 2, b, 9, 9.5, 'red'); deck(v, q, v + 2, q + 2, 7, 9, 'kdark')
# The gate: entry road on one side, exit on the other, the gate building between them, and two pillars beside each road.
# The pillars rise in stepped courses of sandstone, after Harappan brickwork, and each carries an open steel cube on its corner.
def edges(size):   # the twelve edges of a cube standing on one corner, as quarter blocks
    a = np.array([1, 0, -1]) / math.sqrt(2); b = np.array([1, -2, 1]) / math.sqrt(6); n = np.array([1, 1, 1]) / math.sqrt(3); out = set()
    for u in range(3):
        for p in range(4):
            v = np.zeros(3); v[(u + 1) % 3], v[(u + 2) % 3] = p & 1, p >> 1
            for t in np.linspace(0, 1, 40): v[u] = t; out.add((round(float(v @ a) * size), round(float(v @ b) * size), round(float(v @ n) * size)))
    return out
for x, y in ((1464, 198), (1464, 236), (1608, 198), (1608, 236)):
    i, j = int((x - X0) / C), int((y - Y0) / C); cx, cy = i * 4 + 2, j * 4 + 2
    mat[j - 2:j + 3, i - 2:i + 3] = 16 + kind('gate'); hgt[j - 2:j + 3, i - 2:i + 3] = 1
    for n in range(8): r = 10 - round(n * .75); decks.append([cx - r, cy - r, cx + r, cy + r, 4 + n * 5, 9 + n * 5, kind('gate')])
    for a, b, c in edges(11): decks.append([cx + a, cy + b, cx + a + 1, cy + b + 1, 43 + c, 44 + c, kind('steel')])
build('misc', 3, [R(1521, 208, 1569, 222)], pid='gate', name='Main Gate'); deck(1512, 205, 1578, 225, 3, 3.5, 'deck')
for x in (1513, 1574): deck(x, 212, x + 3, 218, 0, 3, 'deck')
# The Spiral: steel boxes stacked in a zigzag on a dark base.
i, j = int((1549 - X0) / C) * 4, int((481 - Y0) / C) * 4
decks.append([i - 8, j - 8, i + 12, j + 12, 0, 3, kind('bronze')])
for n, (a, b) in enumerate(((0, 0), (3, 1), (0, 3), (-3, 1), (0, -2), (3, 0), (0, 2), (-2, 0))): decks.append([i - 2 + a, j - 1 + b, i + 6 + a, j + 5 + b, 3 + n * 5, 8 + n * 5, kind('steel' if n % 2 else 'bronze')])
mat[j // 4, i // 4] = PLAZA
build('mandir', 3, [R(2136, 924, 2156, 944)]); build('mandir', 7, [R(2142, 930, 2150, 938)], .4)


# ---- everything else on Map 1: sports grounds, courts, the bus stand, food stalls, gardens, car parks ----
def surface(k, **a): ground(16 + kind(k), **a)
def rect(x0, y0, x1, y1): t = 1.5; deck(x0, y0, x1, y0 + t, 0, .25, 'lines'); deck(x0, y1 - t, x1, y1, 0, .25, 'lines'); deck(x0, y0, x0 + t, y1, 0, .25, 'lines'); deck(x1 - t, y0, x1, y1, 0, .25, 'lines')
def ring(x, y, r):
    seen = set()
    for a in range(int(r * 6)):
        q = (round((x + r * math.cos(a / r)) / 1.5), round((y + r * math.sin(a / r)) / 1.5))
        if q not in seen: seen.add(q); deck(q[0] * 1.5, q[1] * 1.5, q[0] * 1.5 + 1.5, q[1] * 1.5 + 1.5, 0, .25, 'lines')
# football, inside its track
surface('track', polys=[R(1880, 1950, 2070, 2130)], circles=[(1975, 1955, 92), (1975, 2125, 92)])
surface('turf', polys=[R(1899, 1950, 2051, 2130)], circles=[(1975, 1955, 74), (1975, 2125, 74)])
for n, y in enumerate(range(1941, 2138, 24)):
    if n % 2: surface('turf2', polys=[R(1912, y, 2030, min(y + 24, 2138))])
rect(1912, 1941, 2030, 2138); deck(1912, 2039, 2030, 2040.5, 0, .25, 'lines'); ring(1971, 2040, 18); rect(1939, 1941, 2003, 1973); rect(1939, 2106, 2003, 2138)
for y in (1938, 2138): deck(1960, y, 1962, y + 2, 0, 1.75, 'lines'); deck(1980, y, 1982, y + 2, 0, 1.75, 'lines'); deck(1960, y, 1982, y + 2, 1.5, 1.75, 'lines')
# cricket
surface('turf', circles=[(1973, 2456, 131)]); surface('turf2', circles=[(1973, 2456, 70)]); surface('pitch', polys=[R(1964, 2425, 1982, 2486)]); ring(1973, 2456, 131)
for y in (2430, 2480): deck(1970, y, 1976, y + 1.5, 0, .75, 'wood')
surface('pitch', polys=[R(1779, 2491, 1815, 2537)])
# hockey
surface('turf2', polys=[R(1603, 2252, 1743, 2465)]); rect(1603, 2252, 1743, 2465); deck(1603, 2357, 1743, 2358.5, 0, .25, 'lines')
# courts
def court(k, x0, y0, x1, y1, net=True, vert=False, hoops=False):
    surface(k, polys=[R(x0, y0, x1, y1)]); rect(x0 + 4, y0 + 4, x1 - 4, y1 - 4); m = (y0 + y1) / 2
    if net: deck(x0 + 3, m, x1 - 3, m + 1.5, 0, 1, 'lines')
    if hoops:
        for y in (y0 + 5, y1 - 7): x = (x0 + x1) / 2; deck(x, y, x + 1.5, y + 1.5, 0, 3, 'kdark'); deck(x - 3, y, x + 4.5, y + 1.5, 2.5, 3.5, 'lines')
surface('hardg', polys=[R(1387, 1902, 1437, 1977), R(1350, 1976, 1437, 2052)])   # green surrounds, blue courts
court('clay', 1325, 1908, 1384, 1974); court('hard', 1390, 1908, 1431, 1974, False, hoops=True); court('hard', 1355, 1979, 1390, 2046); court('hard', 1395, 1979, 1430, 2046)
court('pitch', 750, 915, 790, 979); court('clay', 750, 981, 790, 1022); court('slab', 646, 778, 676, 846, False, hoops=True); court('slab', 678, 778, 708, 846, False, hoops=True); court('clay', *geo.FCOURT)
surface('slab', polys=[geo.BSLAB]); ground(16 + kind('hardg'), .35, polys=[geo.BC[0]])
for x0, k in ((964, 'hard'), (890, 'pitch')):   # the courts between Raavi's wings
    m = (cover(polys=[R(x0, 1156, x0 + 16, 1190)]) > .5) & (hgt == 0); mat[m] = 16 + kind(k)
# buses and cars; every car park gets a few
def bus(x, y): deck(x, y, x + 24, y + 9, .5, 2.5, 'kyellow'); deck(x + 1.5, y - .5, x + 22.5, y + 9.5, 1.5, 2, 'kdark'); deck(x + 3, y + 1, x + 7, y + 8, 0, .5, 'kdark'); deck(x + 17, y + 1, x + 21, y + 8, 0, .5, 'kdark')
def car(x, y, k): deck(x, y, x + 6, y + 12, .25, 1, k); deck(x, y + 3, x + 6, y + 9, 1, 1.5, 'kdark'); deck(x, y + 4.5, x + 6, y + 7.5, 1.5, 1.75, k)
bus(904, 680); bus(850, 742); bus(904, 712)
CARS = ('lines', 'kred', 'slab', 'lines', 'kblue', 'slab')
for n, (x, y) in enumerate([(850, 645), (860, 645), (882, 645), (856, 775), (872, 775), (918, 775)] + [(x, 1872) for x in (1545, 1560, 1590, 1635, 1650, 1710, 1770)] + [(x, 1888) for x in (1560, 1605, 1680, 1740)] + [(x, y) for y in (905, 1030) for x in (1978, 1993, 2008, 2050)] + [(x, 862) for x in (1700, 1715, 1745, 1790, 1835, 1880)] + [(x, 850) for x in (1008, 1022, 1046)]): car(x, y, CARS[n % 6])
for y in (674, 705, 734, 765): deck(848, y, 896, y + 3, 0, .75, 'kgreen')
# The food places, from photos, the 2026 imagery and Yatharth.
P_ = lambda i: (pl[i][4], pl[i][5])
for q in [R(753, 1076, 787, 1113), R(631, 864, 643, 877), R(1912, 828, 1924, 846), R(807, 931, 828, 954), R(810, 901, 834, 916)]: hole([[(a + (4 if a > q[0][0] else -4), b + (4 if b > q[0][1] else -4)) for a, b in q]], PLAZA)
def hut(x0, y0, x1, y1, h, wall, roof, over=1.5): deck(x0, y0, x1, y1, 0, h, wall); deck(x0 - over, y0 - over, x1 + over, y1 + over, h, h + .25, roof)
def table(x, y, top):   # a table with a bench on each side under a pointed four-sided roof
    deck(x - 2.25, y - 2.25, x + 2.25, y + 2.25, 0, .25, 'maroon'); deck(x - .75, y - .75, x + .75, y + .75, .25, 1, 'kdark')
    for a, b, c, d in ((-3.75, -2.25, -5.25, -3.75), (-3.75, -2.25, 3.75, 5.25)): deck(x + a, y + c, x + a + 7.5, y + d, 0, .25, 'wood'); deck(x + c, y + a, x + d, y + a + 7.5, 0, .25, 'wood')
    for q in range(3): deck(x - 5.25 + q * 1.5, y - 5.25 + q * 1.5, x + 5.25 - q * 1.5, y + 5.25 - q * 1.5, 1 + q * .25, 1.25 + q * .25, top)
# Nescafe, also Maggi Point: a brown hut with red-orange window frames under one flat roof, open to the east.
hut(810.5, 898.5, 820.5, 913.5, 1.25, 'cocoa', 'cocoa'); deck(820.5, 900, 823.5, 912, 1, 1.25, 'cocoa'); table(832.5, 904, 'maroon')
# Burger House: black front to the south with its name in white, a red-pink awning over it.
hut(809, 936.5, 825, 948, 1.75, 'lines', 'slab'); deck(809, 948, 825, 949.5, 0, .75, 'kdark'); deck(809, 948, 825, 949.5, 1, 1.75, 'kdark'); deck(810.5, 946.5, 823.5, 948.5, .75, 1, 'kgreen'); sign(817, 949.5, 1.375, 's', 2.5, .62, ['Burger House'], '#15171c', '#ffffff'); deck(807.5, 948, 826.5, 951, 1.75, 2, 'kred')
table(811, 962, 'cream'); table(826, 961, 'cream')
# The Cafeteria: Kerala Canteen, Sohail Juice and the Cafeteria share one building and one big grey-blue roof. It looks west.
deck(756, 1078.5, 786.5, 1110.5, 0, 1.75, 'canteen')
for q in range(4): deck(752 + q * 3, 1077 + q * 3, 788 - q * 3, 1112 - q * 3, 1.75 + q * .25, 2 + q * .25, 'roofblue')
for y in (1077, 1088.5, 1100, 1110.5): deck(752, y, 753.5, y + 1.5, 0, 1.75, 'steel')
for x, y in ((741.5, 1075.5), (738, 1086.5), (733, 1100)): table(x, y, 'kred')
# Amul: a red kiosk with a tall red board standing on its roof, at the end of the lane; a grey shed behind it.
hut(714, 1190.5, 723, 1197.5, 1.25, 'kred', 'kred', 0); deck(712.5, 1191.5, 714, 1196.5, .5, 1, 'kdark'); deck(712.5, 1189.5, 714, 1198.5, 1.25, 2.5, 'kred'); sign(712.5, 1194, 1.875, 'w', 1.45, 1.1, ['Amul', 'ਅਮੂਲ'], '#d8322c', '#ffffff'); hut(720, 1199, 730, 1206, 1, 'steel', 'slab', 0)
for y in (1188, 1200): deck(711, y, 712.5, y + 1.5, 0, .25, 'kblue')
# BoM Express, a kiosk facing the road by Satluj; Bake-o-Mocha, a long glass cafe under a cream roof that climbs to the north, its door on the east.
hut(638, 863, 649, 872, 1.25, 'lines', 'lines'); deck(639.5, 861.5, 647.5, 863, .5, 1, 'kdark'); deck(638, 860, 649, 863, 1.25, 1.5, 'wood')
deck(1108.5, 850, 1144.5, 862, 0, 1.5, 'bakery'); deck(1144.5, 853, 1146, 859, 0, 1.25, 'kdark'); surface('maroon', polys=[R(1145, 849, 1157, 863)])
for q in range(5): deck(1107, 860.5 - q * 3, 1146, 863.5 - q * 3, 1.5, 1.75 + q * .25, 'cream')
sign(1146, 856, 1.62, 'e', 2.1, .3, ['BAKE-O-MOCHA'], '#23262c', '#ff9a3c')
# Chai Sutta Bar: a wooden cabin with a pitched red roof, open to the south, strung with lights. East of it, tables on paving under the trees.
deck(1915, 826, 1927.5, 840, 0, 1.25, 'cabin'); deck(1916.5, 840, 1923, 841.5, .5, 1, 'bulb'); deck(1915, 840, 1927.5, 841.5, 0, .5, 'wood')
for q in range(5): deck(1913.5 + q * 1.5, 824.5, 1929 - q * 1.5, 842.5, 1.25 + q * .25, 1.5 + q * .25, 'maroon' if q == 0 else 'red')
for q in range(4): deck(1916.5 + q * 1.5, 841, 1926 - q * 1.5, 842.5, 1.25 + q * .25, 1.5 + q * .25, 'wood')
surface('strips', polys=[R(1929, 812, 1962, 848), R(1908, 842, 1935, 852)])
for x, y, k in ((1936, 819, 'maroon'), (1950, 822, 'cream'), (1937, 835, 'cream'), (1951, 838, 'maroon')): table(x, y, k)
for x0, y0, x1, y1 in ((1929, 841, 1958, 846), (1958, 813, 1958, 846), (1929, 826, 1958, 813)):
    for q in range(9): t = q / 8; deck(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, x0 + (x1 - x0) * t + 1.5, y0 + (y1 - y0) * t + 1.5, 2 - (1 if 1 < q < 7 else 0) * .25, 2.25 - (1 if 1 < q < 7 else 0) * .25, 'bulb')
for x, y in ((1958, 846), (1958, 813)): deck(x, y, x + 1.5, y + 1.5, 0, 2.25, 'steel')
hut(1283, 40, 1295, 49, 1.5, 'wood', 'kgreen')   # Cafe Backyard has no picture yet
# White four-panel roofs on posts: where Google's 2026 imagery shows them. The hostels' own cycles stand in the open (Yatharth), in long
# rows by the entrances. Chintpurni's rows, on its north and east, are a guess.
def shelter(x, y, up=False):
    w, h = (15, 26) if up else (26, 15); a, b = x - w / 2, y - h / 2
    for p in (0, 1):
        for q in (0, 1): deck(a + p * (w / 2 + .75), b + q * (h / 2 + .75), a + w / 2 - .75 + p * (w / 2 + .75), b + h / 2 - .75 + q * (h / 2 + .75), 1.25, 1.5, 'lines')
        for q in (0, 1): deck(a + p * (w - 1.5), b + q * (h - 1.5), a + p * (w - 1.5) + 1.5, b + q * (h - 1.5) + 1.5, 0, 1.25, 'kdark')
for x, y, up in ((721.5, 884.5, 0), (649.5, 901, 0), (594, 1027, 0), (841, 937, 1), (1147.5, 890.5, 0), (1194, 890, 0)): shelter(x, y, up)
def cycles(x0, y0, x1, y1):   # a row of parked cycles from one end to the other: two wheels, a frame and a seat each
    up = y1 - y0 > x1 - x0; n = int(max(x1 - x0, y1 - y0) // 3.75)
    for q in range(n):
        x, y = (x0, y0 + q * 3.75) if up else (x0 + q * 3.75, y0); k = ('kblue', 'kdark', 'kred', 'kdark', 'steel', 'kgreen', 'kdark', 'kyellow')[(q * 5 + int(x0)) % 8]
        if hgt[int((y - Y0) // C), int((x - X0) // C)] or hgt[int((y + (1 if up else 8) - Y0) // C), int((x + (8 if up else 1) - X0) // C)]: continue
        f = (lambda a, b, lo, hi, k: deck(x + a, y, x + b, y + 1.5, lo, hi, k)) if up else (lambda a, b, lo, hi, k: deck(x, y + a, x + 1.5, y + b, lo, hi, k))
        f(0, 3, 0, .5, 'kdark'); f(6, 9, 0, .5, 'kdark'); f(3, 6, .25, .5, k); f(1.5, 3, .5, .75, k); f(6, 7.5, .5, 1, k)
for q in ((646, 628, 666, 628), (690, 628, 712, 628), (344, 652, 364, 652), (396, 652, 414, 652), (126, 652, 143, 652), (174, 652, 192, 652),
          (384, 1058, 384, 1098), (366, 1134, 366, 1172), (396, 1058, 396, 1098), (378, 1134, 378, 1172), (640, 911, 704, 911), (721, 926, 721, 958), (721, 981, 721, 1012)): cycles(*q)
# Chintpurni's entrance, on the side facing the Hostel Courts: a yellow column, a maroon strip over the whole ground floor, and at the
# south end a strip of yellow, blue and red bands. The windows are framed blue below and tan above.
deck(719, 921, 723.5, 1017, 2, 2.25, 'maroon'); deck(718, 965, 720.5, 974, 0, 2, 'kdark'); deck(719, 958, 725, 964, 0, 8.5, 'kyellow')
for n in range(8): deck(719, 1008, 720.5, 1014, n + .25, n + .75, ('kyellow', 'kblue', 'kred')[n % 3])
deck(719, 1003.5, 720.5, 1006.5, .25, 7.75, 'kyellow')
for y in (921, 990, 1015.5): deck(722, y, 723.5, y + 1.5, 0, 2, 'steel')
ground(PATH, polys=[R(719, 964, 750, 975)])
# Ways in from the north, so you walk south to enter (Yatharth): a canopy on posts, a dark doorway and a paved way to it.
def way_in(x, y, w, road, h=2.75, out=9):
    deck(x - w / 2, y - out, x + w / 2, y + 2, h, h + .25, 'lines'); 
    if out > 6: deck(x - w / 2 + 3, y - 1.5, x + w / 2 - 3, y + 4, 0, h - .25, 'kdark')
    for q in (x - w / 2, x + w / 2 - 1.5): deck(q, y - out, q + 1.5, y - out + 1.5, 0, h, 'steel')
    ground(PATH, polys=[R(x - w / 2 + 1, road, x + w / 2 - 1, y - 1)])
for x, y, w, road in ((1070, 679, 26, 664), (1240, 724, 26, 710), (1826, 717, 26, 702), (2010, 666, 26, 650)): way_in(x, y, w, road)      # Chemistry, Mechanical, Electrical, CS
hole([R(652, 640, 704, 676)], PLAZA)
hole([R(346, 664, 412, 698), R(130, 662, 186, 698)], PLAZA)
# Chenab, Beas and Satluj: a gate between the two wings on the north, then a paved forecourt up to the round common block.
for x0, x1, y, end in ((130, 186, 664, 698), (346, 412, 666, 698), (652, 704, 648, 676)):
    ground(PLAZA, polys=[R(x0, y, x1, end)]); m = (x0 + x1) / 2
    for a, b in ((x0, m - 13), (m + 13, x1)): deck(a, y, b, y + 3, 0, 1.5, 'lines')
    way_in(m, y, 26, 636, 3, 5); ground(PATH, polys=[R(m - 7, y, m + 7, end + 4)])
# Rose Garden benches, the Fest Ground stage, the Kids Play Area
for x, y in ((1035, 938), (1105, 938), (1175, 938), (1220, 958), (1246, 1004), (1268, 1050), (1200, 1070), (1130, 1072), (1088, 1020), (1000, 1022)): deck(x - 6, y, x + 6, y + 3, .25, .75, 'wood'); deck(x - 6, y - 1.5, x + 6, y, .25, 1.25, 'wood')
surface('pitch', circles=[(1155, 445, 74)])
deck(1121, 378, 1189, 401, 0, 1, 'wood'); deck(1121, 370, 1189, 378, 0, 5, 'kred')
for x in (1119, 1187): deck(x, 398, x + 3, 401, 0, 5, 'kdark')
deck(1119, 398, 1190, 401, 5, 5.5, 'kyellow')
for n in range(28): a = n * math.pi / 14; x, y = 1155 + 146 * math.cos(a), 445 + 78 * math.sin(a); deck(x, y, x + 1.5, y + 1.5, 0, 2, 'kdark'); deck(x - 1.5, y, x + 4.5, y + 1.5, 1.5, 2.25, ('kred', 'kyellow', 'kgreen', 'lines')[n % 4])
surface('pitch', circles=[(2185, 606, 28), (2215, 606, 28)])
for x in (2168, 2189): deck(x, 604, x + 1.5, 606, 0, 3, 'kdark')
deck(2168, 604, 2190, 606, 3, 3.25, 'kred')
for x in (2174, 2183): deck(x, 604, x + 3, 606, .75, 1, 'kblue')
deck(2204, 590, 2211, 597, 0, 2.5, 'kyellow')
for n in range(5): deck(2211 + n * 3, 591, 2214 + n * 3, 596, 2 - n * .5, 2.5 - n * .5, 'kgreen')
deck(2225, 614, 2235, 624, .25, .5, 'kred'); deck(2196, 621, 2214, 623, .5, .75, 'kblue')

# The institute's logo wheel in the garden outside the gate, the round common blocks between the wings of the three boys' hostels,
# the paved way into the Super Academic Block, and the bicycles by the cycle shop.
surface('slab', circles=[(1543, 122, 26)])
for r, lo, hi, k in ((19, .25, .75, 'kdark'), (14, .75, 1, 'steel'), (11, 1, 1.25, 'kdark')):
    for y in range(-r, r, 2): w = math.sqrt(r * r - (y + 1) ** 2); deck(1543 - w, 122 + y, 1543 + w, 124 + y, lo, hi, k)
for n in range(8):
    for t in range(2, 11): a = n * math.pi / 4; deck(1542 + t * math.cos(a), 121 + t * math.sin(a), 1544 + t * math.cos(a), 123 + t * math.sin(a), 1.25, 1.5, 'lines')
for i, x, y in (('chenab', 160, 712), ('beas', 393, 716), ('beas', 394, 738), ('satluj', 681, 692), ('satluj', 681, 714)):   # flat-topped drums with bands of glass, not domes
    m = (cover(circles=[(x, y, 19)]) > .5); mat[m] = 16 + kind('drum', i, pl[i][1]); hgt[m] = 6
surface('brick', polys=[R(1756, 892, 1786, 917)])
for n, y in enumerate((431, 438, 445)): deck(872, y, 882, y + 1.5, .5, 1, ('kred', 'kblue', 'kred')[n]); deck(872, y, 875, y + 1.5, 0, .75, 'kdark'); deck(879, y, 882, y + 1.5, 0, .75, 'kdark')

# Paving, as the campus tours show it: red and grey zigzags by the departments, cream with red ones at the Lecture Halls, grey slabs with
# small red crosses by the hostels and messes, pale slabs crossed by brick bands on the main walks, and striped courts.
at = lambda x0, y0, x1, y1: cover(polys=[R(x0, y0, x1, y1)]) > .5
flat = hgt == 0
for k, m in (('pcream', at(1235, 865, 1320, 950) & np.isin(mat, (PLAZA, PATH))), ('strips', at(1060, 864, 1235, 900) & np.isin(mat, (PLAZA, PATH))), ('pzig', at(985, 640, 2110, 880) & (mat == PATH)), ('pcross', at(110, 560, 985, 1420) & (mat == PATH)), ('pband', at(985, 60, 2110, 640) & (mat == PATH))): mat[m & flat] = 16 + kind(k)
trees = []
block = np.zeros((NY, NX), bool)   # no tree grows through a stall, a car or a pitch
for d in decks: block[max(0, d[1] // 4 - 1):d[3] // 4 + 2, max(0, d[0] // 4 - 1):d[2] // 4 + 2] = True
for x, _, z, face, w, *_ in SIGNS:   # nor in front of a sign
    i, j, a = int(x), int(z), int(w / 2) + 2
    if face == 'n': block[j - 9:j + 1, i - a:i + a + 1] = True
    elif face == 'w': block[j - a:j + a + 1, i - 9:i + 1] = True
    elif isinstance(face, str): block[j - 9:j + 5, i - a:i + a + 1] = True
    else: block[j - 10:j + 3, i - 10:i + 3] = True
spiral = int((1549 - X0) / C), int((481 - Y0) / C)   # its lawn is open, so the sculpture can be seen
# Every tree Map 1 has: the ones traced one by one, the bus stand's, and rows wherever the imagery shows woodland.
taken = np.zeros((NY, NX), bool); rng = np.random.default_rng(4); soft = [16 + n for n, k in enumerate(names) if k[0] in ('crop0', 'crop1', 'crop2', 'earth', 'wild')] + [GRASS, LAWN, DRY, PLAZA]
wood = [(X0 + x * C + int(rng.integers(0, 6)), Y0 + y * C + int(rng.integers(0, 6)), int(rng.integers(5, 11))) for y in range(1, NY - 1, 2) for x in range(1 + (y // 2) % 2, NX - 1, 2) if land[y, x] == 4 and rng.random() < .8]
stand = [(870, 648, 6), (880, 640, 6), (877, 682, 6), (877, 700, 6), (876, 716, 6), (904, 732, 6), (903, 764, 7), (926, 668, 6), (925, 728, 7), (924, 762, 6), (926, 786, 6), (848, 676, 5), (846, 730, 6), (848, 796, 4)]
for x, y, r in json.load(open('trees.json')) + stand + wood:
    i, j = int((x - X0) // C), int((y - Y0) // C)
    if math.hypot(i - spiral[0], j - spiral[1]) < 11: continue
    if 1430 < x < 1650 and 165 < y < 290 or math.hypot(x - 1543, y - 122) < 34 or 1488 < x < 1618 and 872 < y < 910 or 1518 < x < 1580 and 640 < y < 742: continue   # the gate, its two roads and the logo stay in view, and so do the porches of Admin and the Auditorium
    if not (1 <= i < NX - 1 and 1 <= j < NY - 1) or mat[j, i] not in soft or block[j, i] or taken[j - 1:j + 2, i - 1:i + 2].any() or hgt[j - 1:j + 2, i - 1:i + 2].max(): continue
    taken[j, i] = True; trees.append((i, j, 0 if r < 6 else 1 if r < 9 else 2))
def rle(a):
    out = []; a = a.ravel()
    for v in a:
        if out and out[-2] == v: out[-1] += 1
        else: out += [int(v), 1]
    return out
NORTH = dict(chem=(1070, 672), me=(1240, 716), ee=(1826, 709), cse=(2010, 658), chenab=(158, 655), beas=(379, 655), satluj=(678, 640), aud=(1513, 898), lib=(1610, 1056))   # where a walk to the place ends
cell = lambda x, y: [round((x - X0) / C, 1), round((y - Y0) / C, 1)]
places = {p[0]: [p[1]] + cell(p[4], p[5]) + cell(*NORTH.get(p[0], (p[6], p[7]))) + [p[8], p[9] or p[1]] for p in pl.values() if X0 < p[6] < X1 and Y0 < p[7] < Y1 and X0 < p[4] < X1 and Y0 < p[5] < Y1}
out = dict(rooms=rooms.build(kind), nx=NX, ny=NY, kinds=names, mat=rle(mat), hgt=rle(hgt), decks=[v for t in decks for v in t], trees=[v for t in trees for v in t], places=places, tent=cell(1802, 1040), signs=SIGNS)
missing = [p[0] for p in geo.PL if p[0] not in places]; print('places', len(places), 'of', len(geo.PL), 'missing', missing); assert not missing
os.makedirs(ROOT + '/public/home', exist_ok=True)
json.dump(out, open(ROOT + '/public/home/campus.json', 'w'), separators=(',', ':'), ensure_ascii=False)
assert len(names) <= 128, 'the shader holds 128 looks'
print(NX, NY, 'looks', len(names), 'decks', len(decks), 'trees', len(trees), 'bytes', os.path.getsize(ROOT + '/public/home/campus.json'), [n[0] for n in names])
