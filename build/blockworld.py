#!/usr/bin/env python3
"""Turns the campus map's footprints into the block world behind /home-draft-1: public/home/campus.json.
Needs campus_map/work (kept on one machine, not in the repo). Run it only when the map changes; the page uses the json.
One block is 6 map units, about 3 m. `mat` is what each column is made of, `hgt` how many blocks tall it stands."""
import json, math, os, sys
import cv2, numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = ROOT + '/campus_map/work'
sys.path.insert(0, W); os.chdir(W)
import geo, blocks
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
# 6 dining hall stripes, 7 residences with a coloured base, 8 the SAB canopy, 9 tall windows.
LOOKS = {k: [k] + v for k, v in dict(
  boys=['', '#f3f1ea', '#d5d0c4', 2, '#38b13c', '#d3e02c'], girls=['', '#f6f2ea', '#d8d3c8', 2, '#ff9d2b', '#b9d63a'],
  brahma=['Brahmaputra Hostel', '#d9cdbb', '#e6e2d8', 7, '#85604c', '#b99c84'], chint=['Chintpurni Hostel', '#eee9df', '#d8d3c8', 0, '#5d86a5', '#5d86a5'],
  admin=['Admin Block', '#e3e6e4', '#2f3c56', 4, '#ddd6b2', '#33506e'], mess1=['Annapurna Mess', '#f2f1ec', '#c9c1b2', 6, '#2b2c33', '#7fa3bd'], mess2=['Shivalik Mess', '#f2f1ec', '#d9d3c6', 6, '#2b2c33', '#5f8fc0'],
  lhc=['Lecture Hall Complex', '#f3f0e9', '#c8c0b2', 9, '#7d8c98', '#7d8c98'], aud=['Auditorium', '#cfcdc8', '#d3cab6', 1, '#5a5f66', '#5a5f66'], dome=['Auditorium', '#bfc4ca', '#8ea6e4', 1, '#fff', '#fff'], lib=['Nalanda Library', '#d9d5cb', '#c4bca9', 9, '#4f6d86', '#4f6d86'], libroof=['Nalanda Library', '#d9d5cb', '#3f8fd0', 9, '#4f6d86', '#4f6d86'],
  sab=['Super Academic Block', '#ece3d2', '#44828a', 5, '#33424e', '#c23b34'], sabin=['Super Academic Block', '#ece3d2', '#cdbfa6', 5, '#33424e', '#c23b34'], tent=['Super Academic Block', '#fdf9ef', '#fdf9ef', 8, '#4c5148', '#b5382f'], red=['Super Academic Block', '#b8433a', '#b8433a', 1, '#fff', '#fff'],
  tin=['Brahmaputra Hostel', '#b4c0bd', '#a6b4af', 12, '#fff', '#fff'],
  drum=['', '#f3f1ea', '#e4e1d8', 5, '#33424e', '#33424e'],
  crown=['Super Academic Block', '#c9302b', '#c9302b', 1, '#fff', '#fff'], crowntop=['Super Academic Block', '#d9d8d2', '#44828a', 1, '#fff', '#fff'],
  crf=['Central Research Facility', '#e9e5dc', '#6f9593', 9, '#44525e', '#44525e'], util=['Utility Block', '#ece8de', '#b4aea3', 0, '#7f9cb0', '#7f9cb0'],
  work=['Workshops', '#f1eee6', '#e4dfd3', 0, '#7f9cb0', '#7f9cb0'], blue=['Workshops', '#f1eee6', '#62acd8', 0, '#7f9cb0', '#7f9cb0'],
  t4=['Faculty Residences', '#a9685a', '#d9d4c9', 7, '#8d4d42', '#dcd7cc'], t5=['Faculty Residences', '#f0e6c4', '#ddd8cc', 7, '#e2cf96', '#ffffff'], t6=['Faculty Residences', '#f3efe6', '#ddd8cc', 7, '#cf4a30', '#ecd56b'],
  visitor=['Guest House', '#e0b594', '#d2bd9f', 0, '#8a6a58', '#8a6a58'], director=["Director's Residence", '#cfa566', '#d9c49a', 0, '#6d5a44', '#6d5a44'], shop=['Shops', '#e9e4d9', '#d0554a', 0, '#7f9cb0', '#7f9cb0'], misc=['', '#eae6da', '#d6cfc0', 0, '#8aa0ad', '#8aa0ad'],
  gate=['Main Gate', '#d3bf96', '#dcc79c', 10, '#a48d62', '#fff'], steel=['', '#aeb6bf', '#c9d0d8', 1, '#fff', '#fff'], bronze=['', '#8c7a66', '#b7a58c', 1, '#fff', '#fff'], mandir=['Shiv Mandir', '#f4efe4', '#e8772e', 1, '#fff', '#fff'],
  deck=['Admin Block', '#f2f1ec', '#d6d3ca', 1, '#fff', '#fff'], glass=['Admin Block', '#7fa9c0', '#7fa9c0', 1, '#fff', '#fff'], walk=['', '#7fa9a0', '#7fa9a0', 1, '#fff', '#fff'], brick=['', '#c06a50', '#c06a50', 1, '#fff', '#fff'], lines=['', '#fbf8ea', '#fbf8ea', 1, '#fff', '#fff'], turf=['', '#6fa84a', '#6fa84a', 1, '#fff', '#fff'], turf2=['', '#639a43', '#639a43', 1, '#fff', '#fff'], track=['', '#96a066', '#96a066', 1, '#fff', '#fff'], pitch=['', '#c8b083', '#c8b083', 1, '#fff', '#fff'],
  clay=['', '#c0805a', '#c0805a', 1, '#fff', '#fff'], hard=['', '#8580c4', '#8580c4', 1, '#fff', '#fff'], hardg=['', '#7f9b6b', '#7f9b6b', 1, '#fff', '#fff'], slab=['', '#b9b3a6', '#b9b3a6', 1, '#fff', '#fff'],
  kred=['', '#d8322c', '#d8322c', 1, '#fff', '#fff'], kyellow=['', '#f2bd1d', '#f2bd1d', 1, '#fff', '#fff'], kdark=['', '#3a3d44', '#3a3d44', 1, '#fff', '#fff'], kgreen=['', '#2f8f57', '#2f8f57', 1, '#fff', '#fff'], kblue=['', '#3b7fc4', '#3b7fc4', 1, '#fff', '#fff'], wood=['', '#a8754a', '#a8754a', 1, '#fff', '#fff'], shed=['', '#a39c90', '#7d7a74', 0, '#6a7076', '#6a7076'],
  lattice=['', '#a98f86', '#b59c92', 1, '#fff', '#fff'], slats=['', '#c6beb1', '#d3cbbe', 1, '#fff', '#fff'], eeslats=['', '#5b3a2a', '#472c1f', 1, '#fff', '#fff'],
  crop0=['', '#4f8f3c', '#4f8f3c', 11, '#fff', '#fff'], crop1=['', '#67a548', '#67a548', 11, '#fff', '#fff'], crop2=['', '#8fb85a', '#8fb85a', 11, '#fff', '#fff'], earth=['', '#c4a377', '#c4a377', 11, '#fff', '#fff'], river=['', '#dfcda6', '#dfcda6', 1, '#fff', '#fff'], wild=['', '#5b8240', '#5b8240', 1, '#fff', '#fff'],
  pond=['', '#3f7f9c', '#3f7f9c', 1, '#fff', '#fff']).items()}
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
def near(poly, ids):
    x = sum(p[0] for p in poly) / len(poly); y = sum(p[1] for p in poly) / len(poly)
    return min(ids, key=lambda i: math.hypot(pl[i][4] - x, pl[i][5] - y))
HOSTELS = ('satluj', 'beas', 'chenab', 'brahma', 'raavi', 'chint')
def hostel(p):
    i = near(p, HOSTELS); build('brahma' if i == 'brahma' else 'girls' if i == 'raavi' else 'boys', 8, [p], pid=i, name=pl[i][1])
for cls, h, p in geo.B:
    cx = sum(q[0] for q in p) / len(p); cy = sum(q[1] for q in p) / len(p)
    if cls == 'admin': build('admin', 8, [p])
    elif cls == 'hostel': hostel(p)
    elif cls == 'hostel2': build('mess2', 5, [p])
    elif cls == 'lhc': build('lhc', 4 + (abs(cx - 1289) < 14 and abs(cy - 894) < 14), [p], .4)
    elif cls == 'hall': build('aud', 7, [p])
    elif cls == 'guest': build('visitor', 8, [p], .4)
    elif cls == 'home' and 2140 < cx < 2185 and 420 < cy < 470: build('director', 3, [p], .4, pid='home')
    elif cls == 'home': t = 't5' if cy < 600 else 't4' if cy < 1100 else 't6'; build(t, 6 if t != 't6' or cy > 1500 else 4, [p], .4, pid='home')
    elif cls == 'blue' and cy > 2200: build('blue', 3, [p], pid='pav', name='Sports Pavilion')
    elif cls == 'util' and 290 < cx < 360 and 1095 < cy < 1130: porch = p
    elif cls == 'old': build('shed', 2, [p])
    elif cls in ('blue', 'work'): build(cls, 3, [p], pid='work')
    elif cls == 'grey': build('crf', 6, [p])
    elif cls == 'shop': build('shop', 2, [p], .35)
    elif Y0 < cy < Y1 and X0 < cx < X1: build('misc', 2, [p])
for e in json.load(open('osm.json'))['elements']:
    t = geo.OSM_B.get(e.get('id'))
    if not t: continue
    p = [P(q) for q in e['geometry']]
    if t == 'hostel': hostel(p)
    elif t == 'dining': build('mess1', 4, [p])
    else: build('util', 5, [p])
build('chint', 8, [geo.CHINT[0]]); hole([geo.CHINT[1]])
hole(geo.HOLES)
# Brahmaputra's entrance runs between its two wings under a tin roof at half their height: walled at the back, open at the front.
under = (cover(polys=[porch, R(297, 1093, 330, 1101)]) > .3) & (hgt == 0); mat[under] = PLAZA
ridge = round((1106 - Y0) / C * 4)   # the sheet is folded along the middle, like an upside-down V, and slopes down to both wings
for j, i in zip(*np.nonzero(under)):
    for q in range(4): z = int(j) * 4 + q; y = max(12, 19 - round(abs(z + .5 - ridge) * .75)); decks.append([int(i) * 4, z, int(i) * 4 + 4, z + 1, y, y + 1, kind('tin', 'brahma')])
deck(297, 1094, 301, 1114, 0, 3.75, 'brahma')
for y in (1103, 1117): deck(347, y, 349, y + 2, 0, 3.75, 'steel')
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
# Admin: two wings, an open upper bridge between them, and the green walk passing underneath.
ground(16 + kind('walk'), polys=[R(1540, 688, 1558, 832)]); ground(16 + kind('brick'), polys=[R(1510, 722, 1538, 738), R(1560, 722, 1588, 738)])
for y in (747, 768): deck(1503, y, 1594, y + 5, 4, 4.5, 'deck'); deck(1503, y, 1594, y + 5, 7.25, 7.75, 'deck'); deck(1503, y + 1.5, 1594, y + 3, 5.25, 5.5, 'deck')
deck(1503, 752, 1594, 768, 4, 4.25, 'deck')
for x in range(1512, 1592, 15): deck(x, 747, x + 3, 773, 7.25, 7.75, 'deck'); deck(x, 747, x + 3, 750, 4.5, 7.25, 'deck'); deck(x, 770, x + 3, 773, 4.5, 7.25, 'deck')
for x in (1526, 1567): deck(x, 748, x + 4, 752, 0, 4, 'deck'); deck(x, 768, x + 4, 772, 0, 4, 'deck')
# The library sits behind the Auditorium, whose round roof is a shallow blue drum, not a ball.
build('lib', 6, [L('1500,1022 1606,1022 1594,1100 1512,1098')]); build('libroof', 7, [R(1578, 1036, 1596, 1076)], pid='lib'); hole([R(1540, 1040, 1566, 1066)], PLAZA)
# From the front (north): the gate block with its doors set back in the middle, a straight blue roof, then the round one.
build('aud', 7, [R(1526, 896, 1578, 916)]); hole([R(1541, 892, 1563, 903)], PLAZA); ground(PLAZA, polys=[R(1520, 884, 1584, 897)])
build('dome', 8, [R(1524, 917, 1574, 945)]); names_dome = 16 + kind('dome')
for j in range(NY):
    for i in range(NX):
        x, y = X0 + (i + .5) * C, Y0 + (j + .5) * C
        r = math.hypot(x - 1549, y - 962) / 38
        if r < 1: mat[j, i] = names_dome; hgt[j, i] = 9 if r > .72 else 10
deck(1538, 894, 1566, 904, 5, 6, 'lines'); deck(1541, 901.5, 1563, 903.5, 0, 4, 'kdark')   # the canopy over the doors
for x in (1540, 1550.5, 1561): deck(x, 895, x + 2.5, 897.5, 0, 5, 'steel')
for x in (1547.5, 1555): deck(x, 900.5, x + 1.5, 902, 0, 4, 'steel')
for q in (0, 1): deck(1536 - q * 3, 886 + (1 - q) * 3, 1568 + q * 3, 894, 0, .25 * (2 - q), 'deck')       # two wide steps
# SAB: glass floors round a courtyard. The roof crown floats over them: flat and teal on top, and below that a thick red body
# that curves in like a leaf, so it is widest at the top and thin at the bottom. The white canopy hangs inside, lowest in the middle.
build('sab', 8, [geo.SAB[0]]); hole([geo.SAB[1]], PLAZA)
for q in geo.SABW: build('sabin', 7, [q], pid='sab')
ground(16 + kind('pond'), circles=[(1802, 1040, 26)])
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
court('clay', 1325, 1908, 1384, 1974); court('hard', 1390, 1908, 1431, 1974, False, hoops=True); court('hard', 1355, 1979, 1390, 2046); court('hard', 1395, 1979, 1430, 2046)
court('pitch', 750, 915, 790, 979); court('clay', 750, 981, 790, 1022); court('slab', 646, 778, 676, 846, False, hoops=True); court('slab', 678, 778, 708, 846, False, hoops=True); court('clay', *geo.FCOURT)
surface('slab', polys=[geo.BSLAB]); ground(16 + kind('hardg'), .35, polys=[geo.BC[0]])
# buses and cars; every car park gets a few
def bus(x, y): deck(x, y, x + 24, y + 9, .5, 2.5, 'kyellow'); deck(x + 1.5, y - .5, x + 22.5, y + 9.5, 1.5, 2, 'kdark'); deck(x + 3, y + 1, x + 7, y + 8, 0, .5, 'kdark'); deck(x + 17, y + 1, x + 21, y + 8, 0, .5, 'kdark')
def car(x, y, k): deck(x, y, x + 6, y + 12, .25, 1, k); deck(x, y + 3, x + 6, y + 9, 1, 1.5, 'kdark'); deck(x, y + 4.5, x + 6, y + 7.5, 1.5, 1.75, k)
bus(904, 680); bus(850, 742); bus(904, 712)
CARS = ('lines', 'kred', 'slab', 'lines', 'kblue', 'slab')
for n, (x, y) in enumerate([(850, 645), (860, 645), (882, 645), (856, 775), (872, 775), (918, 775)] + [(x, 1872) for x in (1545, 1560, 1590, 1635, 1650, 1710, 1770)] + [(x, 1888) for x in (1560, 1605, 1680, 1740)] + [(x, y) for y in (905, 1030) for x in (1978, 1993, 2008, 2050)] + [(x, 862) for x in (1700, 1715, 1745, 1790, 1835, 1880)] + [(x, 850) for x in (1008, 1022, 1046)]): car(x, y, CARS[n % 6])
for y in (674, 705, 734, 765): deck(848, y, 896, y + 3, 0, .75, 'kgreen')
# food stalls: a white hut with a coloured awning; the Nescafe hut is all red
def stall(x, y, k, body='lines', w=18, h=12):   # the roof is as big as the stall's own outline
    a, b = w / 2, h / 2; deck(x - a + 1.5, y - b + 1.5, x + a - 1.5, y + b - 3, 0, 2, body); deck(x - a + 3, y + b - 4.5, x + a - 3, y + b - 1.5, .75, 1.5, 'kdark'); deck(x - a, y - b, x + a, y + b, 2, 2.5, k)
P_ = lambda i: (pl[i][4], pl[i][5])
for q in [R(753, 1076, 787, 1113), R(631, 864, 643, 877), R(1912, 828, 1924, 846), R(807, 931, 828, 954), R(810, 901, 834, 916)]: hole([[(a + (4 if a > q[0][0] else -4), b + (4 if b > q[0][1] else -4)) for a, b in q]], PLAZA)
# Sizes in map units (0.512 m): outlines from Map 1, Bake-o-Mocha's from its roof in the imagery. Amul and Cafe Backyard have none, so they keep a plain hut's size.
for i, k, bd, w, h in (('kerala', 'kred', 'lines', 34, 12), ('juice', 'kgreen', 'lines', 34, 12), ('cafe', 'kyellow', 'lines', 34, 12), ('burger', 'steel', 'kdark', 21, 23), ('maggi', 'kred', 'kred', 24, 15), ('amul', 'kred', 'lines', 18, 12), ('bom', 'wood', 'lines', 12, 13), ('bake', 'steel', 'lines', 26, 14), ('chai', 'kred', 'lines', 12, 18), ('backyard', 'kgreen', 'wood', 18, 12)): stall(*P_(i), k, bd, w, h)
# Cycle stands: four white panels on posts with cycles under them. The first four are where the imagery shows them;
# the ones for Beas, Chenab and the two Brahmaputra blocks are placed by their fronts.
def cycles(x, y, up=False):
    w, h = (15, 26) if up else (26, 15); a, b = x - w / 2, y - h / 2
    for p in (0, 1):
        for q in (0, 1): deck(a + p * (w / 2 + .75), b + q * (h / 2 + .75), a + w / 2 - .75 + p * (w / 2 + .75), b + h / 2 - .75 + q * (h / 2 + .75), 1.25, 1.5, 'lines')
        for q in (0, 1): deck(a + p * (w - 1.5), b + q * (h - 1.5), a + p * (w - 1.5) + 1.5, b + q * (h - 1.5) + 1.5, 0, 1.25, 'kdark')
    for n in range(6):
        k = ('kred', 'kblue', 'kdark', 'kgreen', 'kblue', 'kred')[n]
        if up: deck(x - 5, b + 3 + n * 3.75, x + 4, b + 4.5 + n * 3.75, .25, .75, k)
        else: deck(a + 3 + n * 3.75, y - 5, a + 4.5 + n * 3.75, y + 4, .25, .75, k)
for x, y, up in ((716, 888, 0), (645, 905, 0), (594, 1027, 0), (841, 937, 1), (326, 653, 0), (216, 657, 0), (398, 1078, 1), (362, 1150, 1)): cycles(x, y, up)
# Chintpurni's entrance, on the side facing the Hostel Courts.
deck(719, 962, 731, 977, 2, 2.25, 'lines'); deck(718, 965, 720.5, 974, 0, 2, 'kdark')
for y in (962, 975.5): deck(729.5, y, 731, y + 1.5, 0, 2, 'steel')
ground(PATH, polys=[R(719, 964, 750, 975)])
# Ways in from the north, so you walk south to enter (Yatharth): a canopy on posts, a dark doorway and a paved way to it.
def way_in(x, y, w, road, h=2.75, out=9):
    deck(x - w / 2, y - out, x + w / 2, y + 2, h, h + .25, 'lines'); 
    if out > 6: deck(x - w / 2 + 3, y - 1.5, x + w / 2 - 3, y + 4, 0, h - .25, 'kdark')
    for q in (x - w / 2, x + w / 2 - 1.5): deck(q, y - out, q + 1.5, y - out + 1.5, 0, h, 'steel')
    ground(PATH, polys=[R(x - w / 2 + 1, road, x + w / 2 - 1, y - 1)])
for x, y, w, road in ((1070, 679, 26, 664), (1240, 724, 26, 710), (1826, 717, 26, 702), (2010, 666, 26, 650)): way_in(x, y, w, road)      # Chemistry, Mechanical, Electrical, CS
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
for i, x, y in (('chenab', 160, 712), ('beas', 395, 722), ('satluj', 680, 690)):   # flat-topped drums with bands of glass, not domes
    m = (cover(circles=[(x, y, 19)]) > .5); mat[m] = 16 + kind('drum', i, pl[i][1]); hgt[m] = 7
surface('brick', polys=[R(1756, 892, 1786, 917)])
for n, y in enumerate((431, 438, 445)): deck(872, y, 882, y + 1.5, .5, 1, ('kred', 'kblue', 'kred')[n]); deck(872, y, 875, y + 1.5, 0, .75, 'kdark'); deck(879, y, 882, y + 1.5, 0, .75, 'kdark')

trees = []
block = np.zeros((NY, NX), bool)   # no tree grows through a stall, a car or a pitch
for d in decks: block[max(0, d[1] // 4 - 1):d[3] // 4 + 2, max(0, d[0] // 4 - 1):d[2] // 4 + 2] = True
spiral = int((1549 - X0) / C), int((481 - Y0) / C)   # its lawn is open, so the sculpture can be seen
# Every tree Map 1 has: the ones traced one by one, the bus stand's, and rows wherever the imagery shows woodland.
taken = np.zeros((NY, NX), bool); rng = np.random.default_rng(4); soft = [16 + n for n, k in enumerate(names) if k[0] in ('crop0', 'crop1', 'crop2', 'earth', 'wild')] + [GRASS, LAWN, DRY, PLAZA]
wood = [(X0 + x * C + int(rng.integers(0, 6)), Y0 + y * C + int(rng.integers(0, 6)), int(rng.integers(5, 11))) for y in range(1, NY - 1, 2) for x in range(1 + (y // 2) % 2, NX - 1, 2) if land[y, x] == 4 and rng.random() < .8]
stand = [(870, 648, 6), (880, 640, 6), (877, 682, 6), (877, 700, 6), (876, 716, 6), (904, 732, 6), (903, 764, 7), (926, 668, 6), (925, 728, 7), (924, 762, 6), (926, 786, 6), (848, 676, 5), (846, 730, 6), (848, 796, 4)]
for x, y, r in json.load(open('trees.json')) + stand + wood:
    i, j = int((x - X0) // C), int((y - Y0) // C)
    if math.hypot(i - spiral[0], j - spiral[1]) < 11: continue
    if 1430 < x < 1650 and 165 < y < 290 or math.hypot(x - 1543, y - 122) < 34: continue   # the gate, its two roads and the logo stay in view
    if not (1 <= i < NX - 1 and 1 <= j < NY - 1) or mat[j, i] not in soft or block[j, i] or taken[j - 1:j + 2, i - 1:i + 2].any() or hgt[j - 1:j + 2, i - 1:i + 2].max(): continue
    taken[j, i] = True; trees.append((i, j, 0 if r < 6 else 1 if r < 9 else 2))
def rle(a):
    out = []; a = a.ravel()
    for v in a:
        if out and out[-2] == v: out[-1] += 1
        else: out += [int(v), 1]
    return out
NORTH = dict(chem=(1070, 672), me=(1240, 716), ee=(1826, 709), cse=(2010, 658), chenab=(158, 655), beas=(379, 655), satluj=(678, 640), aud=(1552, 890))   # where a walk to the place ends
cell = lambda x, y: [round((x - X0) / C, 1), round((y - Y0) / C, 1)]
places = {p[0]: [p[1]] + cell(p[4], p[5]) + cell(*NORTH.get(p[0], (p[6], p[7]))) + [p[8], p[9] or p[1]] for p in geo.PL if X0 < p[6] < X1 and Y0 < p[7] < Y1 and X0 < p[4] < X1 and Y0 < p[5] < Y1}
out = dict(nx=NX, ny=NY, kinds=names, mat=rle(mat), hgt=rle(hgt), decks=[v for t in decks for v in t], trees=[v for t in trees for v in t], places=places, tent=cell(1802, 1040))
missing = [p[0] for p in geo.PL if p[0] not in places]; print('places', len(places), 'of', len(geo.PL), 'missing', missing); assert not missing
os.makedirs(ROOT + '/public/home', exist_ok=True)
json.dump(out, open(ROOT + '/public/home/campus.json', 'w'), separators=(',', ':'), ensure_ascii=False)
assert len(names) <= 128, 'the shader holds 128 looks'
print(NX, NY, 'looks', len(names), 'decks', len(decks), 'trees', len(trees), 'bytes', os.path.getsize(ROOT + '/public/home/campus.json'), [n[0] for n in names])
