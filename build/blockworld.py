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
import subprocess
import geo, blocks, rooms
from tiles import xy

FINE = os.environ.get('FINE')   # the campus is laid out twice: 3 m cells for walking, trees and names, and 1.5 m cells for the shapes you see
C, X0, Y0, X1, Y1 = 3 if FINE else 6, -1100, -160, 3094, 2668   # the whole of Map 1
if not FINE: tmp = W + '/fine.npz'; fine_run = subprocess.Popen([sys.executable, ROOT + '/build/blockworld.py'], env=dict(os.environ, FINE=tmp))   # side by side
NX, NY, SS = (X1 - X0) // C // 2 * 2 if FINE else (X1 - X0) // C, (Y1 - Y0) // C, 2 if FINE else 4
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
def ground(m, k=.5, **a): mat[(cover(**a) > k) & (hgt == 0)] = m   # paving never climbs a wall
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
  admin=['Admin Block', '#dedcd3', '#2f3c56', 4, '#b9b4a4', '#3a4a5a'], mess1=['Annapurna Mess', '#ece7db', '#b9b4a8', 31, '#ff0000', '#7fa3bd'], mess2=['Shivalik Mess', '#ece7db', '#c4beb0', 31, '#000000', '#5f8fc0'],
  lhc=['Lecture Hall Complex', '#f0ead9', '#92a3c0', 32, '#3f8f52', '#47555c'], aud=['Auditorium', '#cdc6b8', '#d6cbb2', 14, '#2f74c8', '#3c6f92'], audp=['Auditorium', '#cdc6b8', '#d6cbb2', 13, '#2f74c8', '#3c6f92'], dome=['Auditorium', '#d6d1c6', '#2383e8', 13, '#2f74c8', '#3c6f92'], hallroof=['Auditorium', '#2383e8', '#2383e8', 1, '#fff', '#fff'], rim=['Auditorium', '#d6d1c6', '#e4e0d6', 30, '#2f74c8', '#3c6f92'], lib=['Nalanda Library', '#cdc6b8', '#c4bca9', 15, '#2f74c8', '#3c6f92'], libroof=['Nalanda Library', '#cdc6b8', '#3f8fd0', 1, '#2f74c8', '#3c6f92'],
  slate=['', '#4b4d52', '#5f6166', 1, '#fff', '#fff'], door=['', '#9cc3d6', '#2f74c8', 20, '#2f74c8', '#fff'], sign=['', '#23262c', '#23262c', 1, '#fff', '#fff'], tank=['', '#8fc79a', '#a9d8b0', 1, '#fff', '#fff'], yellow=['', '#f0c12c', '#f0c12c', 1, '#fff', '#fff'],
  slant=['Lecture Hall Complex', '#f4f2ec', '#fbfaf5', 35, '#3f8f52', '#5d7f96'],   # walls that run at a slant: see SLANT
  balg=['', '#2f9e48', '#2f9e48', 1, '#fff', '#fff'], baly=['', '#d9dc4a', '#d9dc4a', 1, '#fff', '#fff'],
  sab=['Super Academic Block', '#efede6', '#648a93', 18, '#4f7186', '#c23b34'], sabw=['Super Academic Block', '#ebe9e2', '#d4d0c6', 29, '#4f7186', '#c23b34'], sabx=['Super Academic Block', '#f1efe8', '#dcd8cd', 9, '#4a5a66', '#4a5a66'], sabin=['Super Academic Block', '#ece3d2', '#cdbfa6', 5, '#33424e', '#c23b34'], tent=['Super Academic Block', '#fdf9ef', '#fdf9ef', 8, '#4c5148', '#b5382f'], red=['Super Academic Block', '#b8433a', '#b8433a', 1, '#fff', '#fff'],
  tin=['Brahmaputra Hostel', '#b4c0bd', '#a6b4af', 12, '#fff', '#fff'],
  drum=['', '#c6beaf', '#dcd8cd', 5, '#33424e', '#33424e'],
  crown=['Super Academic Block', '#c9302b', '#c9302b', 1, '#fff', '#fff'], crowntop=['Super Academic Block', '#c9302b', '#648a93', 1, '#fff', '#fff'],
  crf=['Central Research Facility', '#e9e5dc', '#6f9593', 9, '#44525e', '#44525e'], util=['Utility Block', '#f0ede4', '#b9b3a7', 19, '#f0c12c', '#4a6678'], misc2=['', '#f4f2ec', '#fbfaf5', 1, '#fff', '#fff'],
  work=['Workshops', '#f1eee6', '#e4dfd3', 0, '#7f9cb0', '#7f9cb0'], blue=['Workshops', '#f1eee6', '#62acd8', 0, '#7f9cb0', '#7f9cb0'],
  t4=['Faculty Residences', '#a9685a', '#d9d4c9', 7, '#8d4d42', '#dcd7cc'], t5=['Faculty Residences', '#f0e6c4', '#ddd8cc', 7, '#e2cf96', '#ffffff'], t6=['Faculty Residences', '#f3efe6', '#ddd8cc', 7, '#cf4a30', '#ecd56b'],
  visitor=['Guest House', '#e0b594', '#d2bd9f', 0, '#8a6a58', '#8a6a58'], director=["Director's Residence", '#cfa566', '#d9c49a', 0, '#6d5a44', '#6d5a44'], shop=['Shops', '#e9e4d9', '#d0554a', 0, '#7f9cb0', '#7f9cb0'], misc=['', '#eae6da', '#d6cfc0', 0, '#8aa0ad', '#8aa0ad'],
  gate=['Main Gate', '#d3bf96', '#dcc79c', 10, '#a48d62', '#fff'], steel=['', '#aeb6bf', '#c9d0d8', 1, '#fff', '#fff'], bronze=['', '#8c7a66', '#b7a58c', 1, '#fff', '#fff'], slat=['Chai Sutta Bar', '#6e4526', '#6e4526', 1, '#fff', '#fff'], mandir=['Shiv Mandir', '#e9e6e4', '#e9e6e4', 1, '#fff', '#fff'], tinroof=['Shiv Mandir', '#8d9298', '#a9aeb4', 1, '#fff', '#fff'], pink=['', '#e4568f', '#ee6ba0', 1, '#fff', '#fff'], lilac=['', '#8f72c4', '#8f72c4', 1, '#fff', '#fff'],
  deck=['Admin Block', '#f2f1ec', '#d6d3ca', 1, '#fff', '#fff'], glass=['Admin Block', '#7fa9c0', '#7fa9c0', 1, '#fff', '#fff'], walk=['', '#7fa9a0', '#7fa9a0', 1, '#fff', '#fff'], brick=['', '#c06a50', '#c06a50', 1, '#fff', '#fff'], lines=['', '#fbf8ea', '#fbf8ea', 1, '#fff', '#fff'], turf=['', '#6fa84a', '#6fa84a', 1, '#fff', '#fff'], turf2=['', '#639a43', '#639a43', 1, '#fff', '#fff'], track=['', '#96a066', '#96a066', 1, '#fff', '#fff'], pitch=['', '#c8b083', '#c8b083', 1, '#fff', '#fff'],
  cocoa=['Nescafe / Maggi Point', '#6b4632', '#4a3024', 22, '#e8502a', '#2c3138'], canteen=['Cafeteria', '#ece6d8', '#7f93ab', 22, '#f0c12c', '#3a4a58'], cabin=['Chai Sutta Bar', '#c98848', '#c9433a', 22, '#8a5428', '#f7dfae'], bakery=['Bake-o-Mocha', '#a9adb0', '#efe8d6', 22, '#23262c', '#d9b27a'],
  roofblue=['', '#a3aec4', '#aeb8cc', 1, '#fff', '#fff'], dstone=['', '#7d7973', '#8b8780', 1, '#fff', '#fff'], bay=['', '#f0d57c', '#f0d57c', 1, '#fff', '#fff'], concrete=['', '#c9bfad', '#c9bfad', 1, '#fff', '#fff'], eave=['', '#2f7fe0', '#4a93ea', 1, '#fff', '#fff'], maroon=['', '#8c2f2c', '#8c2f2c', 1, '#fff', '#fff'], tiles=['Super Academic Block', '#efeeea', '#e4e1d9', 21, '#cfc6b6', '#cf3b31'], bulb=['', '#ffd98a', '#ffd98a', 23, '#fff', '#fff'], cream=['', '#efe3c6', '#efe3c6', 1, '#fff', '#fff'],
  pstone=['', '#a49d96', '#a49d96', 33, '#c6beb1', '#fff'], pstoneh=['', '#a49d96', '#a49d96', 34, '#c6beb1', '#fff'],
  pzig=['', '#b9b2a6', '#b9b2a6', 25, '#b0604f', '#fff'], pband=['', '#d8d0bf', '#d8d0bf', 26, '#b0604f', '#fff'], pcross=['', '#c3beb4', '#c3beb4', 27, '#b0604f', '#fff'], pcream=['', '#eadfc8', '#eadfc8', 25, '#c06a50', '#fff'], strips=['', '#cdbca5', '#cdbca5', 28, '#b3a08a', '#fff'],
  clay=['', '#c0805a', '#c0805a', 1, '#fff', '#fff'], hard=['', '#5aaee6', '#5aaee6', 1, '#fff', '#fff'], teal=['', '#1f5f59', '#1f5f59', 1, '#fff', '#fff'], hardg=['', '#7fbd8c', '#7fbd8c', 1, '#fff', '#fff'], slab=['', '#b9b3a6', '#b9b3a6', 1, '#fff', '#fff'],
  kred=['', '#d8322c', '#d8322c', 1, '#fff', '#fff'], kyellow=['', '#f2bd1d', '#f2bd1d', 1, '#fff', '#fff'], kdark=['', '#3a3d44', '#3a3d44', 1, '#fff', '#fff'], hedge=['', '#4f8a3a', '#4f8a3a', 1, '#fff', '#fff'], kgreen=['', '#2f8f57', '#2f8f57', 1, '#fff', '#fff'], kblue=['', '#3b7fc4', '#3b7fc4', 1, '#fff', '#fff'], wood=['', '#a8754a', '#a8754a', 1, '#fff', '#fff'], stone=['', '#ddd8ca', '#e6e2d6', 1, '#fff', '#fff'], shed=['', '#a39c90', '#7d7a74', 0, '#6a7076', '#6a7076'],
  lattice=['', '#a98f86', '#b59c92', 1, '#fff', '#fff'], slats=['', '#c6beb1', '#d3cbbe', 1, '#fff', '#fff'], eeslats=['', '#5b3a2a', '#472c1f', 1, '#fff', '#fff'],
  crop0=['', '#4f8f3c', '#4f8f3c', 11, '#fff', '#fff'], crop1=['', '#67a548', '#67a548', 11, '#fff', '#fff'], crop2=['', '#8fb85a', '#8fb85a', 11, '#fff', '#fff'], earth=['', '#c4a377', '#c4a377', 11, '#fff', '#fff'], river=['', '#dfcda6', '#dfcda6', 1, '#fff', '#fff'], wild=['', '#5b8240', '#5b8240', 1, '#fff', '#fff'],
  pond=['', '#3f7f9c', '#3f7f9c', 1, '#fff', '#fff']).items()}
SIGNS = []   # real lettering: where, which way it faces, its size in blocks, its lines, board and letter colours. Only boards that could be read in the footage.
def sign(x, y, z, face, w, h, lines, bg, fg, edge='', to=4):   # the board it hangs on is a deck, so its face is on a quarter block
    snap = lambda v, on: round(v * to) / to if on else round(v, 2)
    SIGNS.append([snap((x - X0) / C, str(face) in 'we'), round(z * Z, 3), snap((y - Y0) / C, str(face) in 'ns'), face, w, h, lines, bg, fg, edge])
PRESS = dict({k: 2 for k in ('boys', 'girls', 'brahma', 'chint', 'visitor', 'director', 'util', 't4', 't5', 't6', 'misc', 'shop', 'work', 'blue', 'shed', 'drum')}, **{k: 1.333 for k in ('admin', 'chem', 'me', 'ee', 'cse')}, **{k: 1.5 for k in ('aud', 'audp', 'dome', 'rim', 'lib')})
BROWN = '#6b3d2b'   # silver names stand on brown everywhere but on the Auditorium (Yatharth)
names, decks = [], []   # names[i] is what mat 16+i is made of; decks are blocks that hang in the air
def kind(k, pid=None, name=None):
    n = [pid or k, name if name is not None else LOOKS[k][1]] + LOOKS[k][2:7] + [PRESS.get(k, 1)]
    if n not in names: names.append(n)
    return names.index(n)
def build(k, h, polys, cut=.5, pid=None, name=None):
    m = cover(polys=polys) > cut; mat[m] = 16 + kind(k, pid, name); hgt[m] = h
plain = outside & np.isin(mat, (GRASS, DRY))
for k, m in (('crop0', (land == 0) & (shade3 == 0)), ('crop1', (land == 0) & (shade3 == 1)), ('crop2', (land == 0) & (shade3 == 2)), ('earth', land == 1), ('river', land == 3), ('wild', land == 4)): mat[plain & m] = 16 + kind(k)
mat[plain & (land == 2)] = DRY
def hole(polys, g=LAWN):
    m = (cover(polys=polys) > .5) & (hgt > 0); hgt[m] = 0; mat[m] = g
Z = 1   # storeys are drawn at their real height: sections first measured with taller ones are pressed down by this much
def deck(x0, y0, x1, y1, lo, hi, k): decks.append([round((v - o) / C * 4) for v, o in ((x0, X0), (y0, Y0), (x1, X0), (y1, Y0))] + ([round(lo * 4), round(hi * 4)] if Z == 1 else [round(lo * Z * 32) / 8, round(hi * Z * 32) / 8]) + [kind(k)])
def fine(x0, y0, x1, y1, lo, hi, k):   # like deck, but down to a tenth of a metre, for things of human size
    decks.append([round((v - o) / C * 32) / 8 for v, o in ((x0, X0), (y0, Y0), (x1, X0), (y1, Y0))] + [round(lo * 32) / 8, round(hi * 32) / 8, kind(k)])

ox, oy = xy(30.9735, 76.4590, 18); OX, OY = int(ox * 256) + 1100, int(oy * 256) + 300
def P(q): x, y = xy(q['lat'], q['lon'], 18); return x * 256 - OX, y * 256 - OY
pl = {p[0]: p for p in geo.PL}
AT = dict(util=(930, 968, 905.5, 980), sac=(925, 925, 905.5, 938), sbi=(938, 945, 905.5, 938), badm=(332, 1053, 362, 1109), mandir=(2146, 934, 2146, 945), bake=(1126.5, 856, 1152, 856), chai=(1921, 833, 1921, 848), amul=(718.5, 1194, 718.5, 1184), bom=(643.5, 867, 643.5, 857), burger=(812, 943, 812, 956), maggi=(815, 906, 836, 906), kerala=(770, 1083.5, 746, 1083.5), juice=(770, 1095, 746, 1095), cafe=(770, 1106.5, 746, 1106.5), lhc=(1320, 955, 1267, 906))
for i, q in AT.items(): pl[i] = pl[i][:4] + type(pl[i])(q) + pl[i][8:]
def near(poly, ids):
    x = sum(p[0] for p in poly) / len(poly); y = sum(p[1] for p in poly) / len(poly)
    return min(ids, key=lambda i: math.hypot(pl[i][4] - x, pl[i][5] - y))
HOSTELS = ('satluj', 'beas', 'chenab', 'brahma', 'raavi', 'chint')
def hostel(p):
    i = near(p, HOSTELS); build('brahma' if i == 'brahma' else 'girls' if i == 'raavi' else 'boys', 5 if i == 'brahma' else 4, [p], pid=i, name=pl[i][1])
for cls, h, p in geo.B:
    cx = sum(q[0] for q in p) / len(p); cy = sum(q[1] for q in p) / len(p)
    if cls == 'admin': build('admin', 6, [p])
    elif cls == 'hostel': hostel(p)
    elif cls == 'hostel2': pass   # drawn by hand further down
    elif cls == 'lhc': pass   # built from its roofs further down
    elif cls == 'hall': pass   # built by hand further down
    elif cls == 'guest': build('visitor', 4, [p], .4)
    elif cls == 'home' and 2140 < cx < 2185 and 420 < cy < 470: build('director', 2, [p], .4, pid='home')
    elif cls == 'home': t = 't5' if cy < 600 else 't4' if cy < 1100 else 't6'; build(t, 3 if t != 't6' or cy > 1500 else 2, [p], .4, pid='home')
    elif cls == 'blue' and cy > 2200: build('blue', 2, [p], pid='pav', name='Sports Pavilion')
    elif cls == 'util' and cx > 1650 and 890 < cy < 1080 and cx < 1920: build('sabw', 7, [p], pid='sab')   # the tall curved walls that stand off SAB's north and west sides
    elif cls == 'util' and 290 < cx < 360 and 1095 < cy < 1130: porch = p
    elif cls == 'old': build('shed', 1, [p])
    elif cls in ('blue', 'work'): build(cls, 2, [p], pid='work')
    elif cls == 'grey': build('crf', 4, [p])
    elif cls == 'shop': build('shop', 1, [p], .35)
    elif 880 < cx < 990 and 1110 < cy < 1130: build('girls', 3, [p], pid='raavi', name='Raavi Hostel')   # the links between Raavi's wings
    elif Y0 < cy < Y1 and X0 < cx < X1: build('misc', 1, [p])
for e in json.load(open('osm.json'))['elements']:
    t = geo.OSM_B.get(e.get('id'))
    if not t: continue
    p = [P(q) for q in e['geometry']]
    if t == 'hostel': hostel(p)
    elif t == 'dining': pass
    else: build('util', 1, [p])
build('chint', 3, [geo.CHINT[0]]); hole([geo.CHINT[1]])
hole(geo.HOLES)
# Brahmaputra's entrance runs between its two wings under a tin roof at half their height: closed by a jaali at the back, open at the front.
under = (cover(polys=[[(293, 1094), (351, 1099), (354, 1122), (293, 1113)]]) > .3) & (hgt == 0); mat[under] = PLAZA
# The department blocks: grey and white panels. Dark glass in frames of the department's own colour: CS yellow, Electrical orange, Chemistry blue, Mechanical green. Their links are bridges you can walk under.
DEPT = dict(chem=('chem', 'Chemistry Block', '#2f7fd6', '#d9e0e6'), mech=('me', 'Mechanical Block', '#35a857', '#dfe4e2'), ee=('ee', 'Electrical Block', '#f08a24', '#d8d3c4'), cs=('cse', 'CS Block', '#f5c81e', '#e2e4e8'))
for k, (pid, n, a, b) in DEPT.items():
    LOOKS[pid] = [pid, n, '#eceeee', '#cdc4b2', 3, a, b]
    d = blocks.D[k]; T = lambda q: blocks.T(k, q)
    build(pid, 6, [T(q) for q in d['roofs']]); hole([T(d['court'])], PLAZA)
    build(pid, 6, [T(q) for q in d['roofs']]); build(pid, 5, [T(q) for q in d['late']])
    for q in d['bridge']:
        # one straight strip, carried on at both ends until it meets the buildings it joins
        ys, xs = np.nonzero(cover(polys=[T(q)]) > .5); up = np.ptp(ys) > np.ptp(xs); g = hgt if up else hgt.T; along, across = (ys, xs) if up else (xs, ys)
        lanes = range(int(across.min()), int(across.max()) + 1); mid = int(along.min() + along.max()) // 2; ends = []
        for step in (-1, 1):
            e = mid
            while abs(e - mid) < 28 and not all(g[e + step, w] for w in lanes): e += step
            assert abs(e - mid) < 28, (pid, 'bridge meets no building'); ends.append(e)
        for e in range(ends[0] - 1, ends[1] + 2):   # a block into each building: the walls are drawn on a finer grid and can stand half a block back
            for w in lanes:
                x, y = (w, e) if up else (e, w)
                decks.append([x * 4, y * 4, x * 4 + 4, y * 4 + 4, 9, 14, kind('deck')])
# The open roofs over their courtyards, from the same tracings as Map 1: Mechanical's diagonal lattice, Chemistry's slots,
# and the curved slats of Electrical (dark brown) and CS. Drawn a quarter block at a time, so the sky shows through.
# Pillars hold them up wherever a corner or a long free edge has no building beside it (the user), down to the ground or the lower roof beneath.
HOLD = dict(chem=[(1138, 712), (1125, 719), (1027, 789), (1032, 752)], mech=[(1231, 779), (1251, 783), (1271, 804), (1277, 776)],
    ee=[(1895, 767), (1880, 756), (1797, 768), (1789, 828), (1788, 811)], cs=[(2001, 704), (2044, 737)])
for k in DEPT:
    look = 'lattice' if k == 'mech' else 'eeslats' if k == 'ee' else 'slats'; rim_ = set()
    for poly, how in blocks.D[k]['perg']:
        im = Image.new('L', (NX * 4, NY * 4)); q = blocks.T(k, poly)
        if k == 'ee': q = [(min(x, 1896 if y < 818 else 1790), min(y, 829)) for x, y in q]   # the tracing ran 5 m past the building on the east, and took a shadow for a tip on the south
        g = [((x - X0) / C * 4, (y - Y0) / C * 4) for x, y in q]
        ImageDraw.Draw(im).polygon(g, fill=1); ImageDraw.Draw(im).line(g + g[:1], fill=2, width=2); m = np.asarray(im); rim_ |= {(int(a), int(b)) for b, a in zip(*np.nonzero(m == 2))}
        for b in range(int(min(y for _, y in g)) - 1, int(max(y for _, y in g)) + 2):
            run = None
            for a in range(int(min(x for x, _ in g)) - 1, int(max(x for x, _ in g)) + 3):
                on = m[b, a] and hgt[b // 4, a // 4] < 6 and (m[b, a] == 2 or {'diag': (a + b) % 7 < 2 or (a - b) % 7 < 2, 'v': a % 5 < 2, 'h': b % 5 < 2, 'slot': a % 5 < 1 or b % 8 < 2, 'slotv': b % 5 < 1 or a % 8 < 2}[how])
                if on and run is None: run = a
                if not on and run is not None: decks.append([run, b, a, b + 1, 22.5, 23.5, kind('lattice' if how == 'diag' else 'eeslats' if k == 'ee' else 'slats')]); run = None
    for x, y in HOLD[k]:
        u, v = (x - X0) / C * 4, (y - Y0) / C * 4; a, b = min((q for q in rim_ if hgt[q[1] // 4, q[0] // 4] < 6), key=lambda q: math.hypot(q[0] + .5 - u, q[1] + .5 - v))
        low = int(hgt[b // 4, a // 4]) * 4; print('pillar', k, x, y, 'moved', round(math.hypot(a + .5 - u, b + .5 - v) * C / 4, 1), 'from', low, 'ground', int(mat[b // 4, a // 4]))
        decks.append([a - .125, b - .125, a + 1.125, b + 1.125, low, 22.5, kind(look)]); decks.append([a - .5, b - .5, a + 1.5, b + 1.5, low, low + .5, kind('plinth' if 'plinth' in LOOKS else 'misc2')])
# Admin (the M. Visvesvaraya Block): two wings, a railed bridge between them at the third floor, a slatted pergola high above it on
# slim columns, and on the north a glass porch with the block's name over the cars. The green walk passes underneath.
ground(16 + kind('walk'), polys=[R(1540, 688, 1558, 832)]); ground(16 + kind('brick'), polys=[R(1510, 722, 1538, 738), R(1560, 722, 1588, 738)])
Z = .75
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
sign(1549, 709, 3.5, 'n', 5.9, 1.4, ['एम. विश्वेश्वरय्या ब्लॉक', 'M. VISVESVARAYA BLOCK'], BROWN, 'silver')
for x in (1530, 1565):
    for y in (713, 731): deck(x, y, x + 3, y + 3, 0, 3, 'misc2')
Z = 1; LOOKS.update({k: [k] + v for k, v in rooms.NEW.items()})
# The Auditorium and Nalanda Library are one long building in silver-beige metal panels on a slate plinth, widest at the north.
# From the front: a low block in the middle, a leaning porch on each side of it with the blue glass doors set far back, the tall
# block of the stage behind, and out of that the drum of the hall, whose roof slopes down toward the library. Read off the satellite
# image for the plan, and off campus tours from the north-west, west and east for the rest.
def edge(j, lo, hi):   # first and last built column of row j between two columns
    c = [i for i in range(lo, hi) if hgt[j, i]]; return c[0], c[-1]
row = lambda y: int((y - Y0) // C); col = lambda x: int((x - X0) // C)
AUD = [(1500, 908), (1606, 908), (1599, 1022), (1507, 1022)]; LIB = [(1507, 1022), (1599, 1022), (1594, 1100), (1512, 1098)]
build('aud', 3, [AUD]); build('lib', 4, [LIB]); hole([R(1540, 1040, 1566, 1066)], PLAZA)
for j in range(row(911), row(1021)):   # the parapet climbs slowly toward the library
    a, b = edge(j, col(1490), col(1615)); h = 12 + max(1, round((j - row(908)) / (row(1022) - row(908)) * 4))
    for x in (a * 4, b * 4 + 3): decks.append([x, j * 4, x + 1, j * 4 + 4, 12, h, kind('audp')])
build('audp', 2, [R(1526, 896, 1580, 914)]); hole([R(1540, 892, 1564, 903)], PLAZA)
build('dome', 6, [R(1522, 914, 1576, 944)])
# The hall: one smooth curved wall, its rim falling steadily from the stage tower to the far end, with the blue roof sloping just inside it.
# Rows a fifth of a metre deep make the curve; the shader lights it as a true curve (look 30).
hx, hy, hr = (1549 - X0) / C * 4, (964 - Y0) / C * 4, 37 / C * 4; e8 = lambda v: round(v * 8) / 8
for q in range(int(hr * 2 * .06) * 2, int(hr * 4)):
    z = e8(hy - hr + q / 2); d = z + .25 - hy; w = hr * hr - d * d
    if w <= 1 or z < (938 - Y0) / C * 4: continue
    w = math.sqrt(w); h = e8(22.75 - 6.75 * max(0, z - (944 - Y0) / C * 4) / (hy + hr - (944 - Y0) / C * 4)); v = math.sqrt(max(0, (hr - .8) ** 2 - d * d)); L, r = e8(hx - w), e8(hx + w)
    if v < 1: decks.append([L, z, r, z + .5, 11, h, kind('rim')]); continue
    decks.extend([[L, z, e8(hx - v), z + .5, 11, h, kind('rim')], [e8(hx + v), z, r, z + .5, 11, h, kind('rim')], [e8(hx - v), z, e8(hx + v), z + .5, 11, h - .5, kind('hallroof')]])
Z = .667
for x0, x1, leg in ((1500, 1526, 1500), (1580, 1606, 1601.5)):
    hole([R(x0, 905, x1, 925)], PLAZA); deck(x0, 908, x1, 926, 3, 4, 'audp'); deck(x0, 906.5, x1, 908, 3.25, 4.25, 'audp')
    for q in range(12): deck(leg, 899 + q * .7, leg + 4.5, 926, q / 4, (q + 1) / 4, 'slate' if q < 3 else 'audp')   # the leaning end wall
    m = (x0 + x1) / 2; deck(x0 + 4.5, 924.5, x1 - 4.5, 926, 0, 3, 'dstone'); deck(m - 7, 923, m + 7, 924.5, .5, 2.5, 'door')
    for q in (0, 1): deck(x0 + (4.5 if leg == x0 else 0), 902 + q * 3, x1 - (0 if leg == x0 else 4.5), 924, q / 4, (q + 1) / 4, 'slate')
    # As the user's video of the entrance shows it: a pale floor with dark stripes, dark stone inside, a round stone column, spotlights in the
    # ceiling, palms in red pots. The flowers, posters and strings of lights in it were for a festival.
    a, b = x0 + (4.5 if leg == x0 else 0), x1 - (0 if leg == x0 else 4.5); out = 1 if leg == x0 else -1; w0 = a if leg == x0 else b
    for q in range(7): fine(a, 905.25 + q * 2.625, b, 907.3125 + q * 2.625, .333, .36, 'misc2'); fine(a, 907.3125 + q * 2.625, b, 907.875 + q * 2.625, .333, .36, 'kdark')
    fine(min(w0, w0 + .4 * out), 906, max(w0, w0 + .4 * out), 924.4, .35, 2, 'dstone')
    cx, cy = w0 + 5 * out, 912
    for u, v in ((1.1, .5), (.85, .85), (.5, 1.1)): fine(cx - u, cy - v, cx + u, cy + v, .35, 2, 'dstone')
    for u in (6, 11, 17): 
        for v in (911, 918): x = w0 + u * out; fine(x - .4, v - .4, x + .4, v + .4, 1.96, 2, 'bulb')
    for x, y in ((w0 + 1.6 * out, 907.4), (w0 + 1.6 * out, 910), (w0 + 1.6 * out, 921), (m - 8 * out, 921.8), (m + 8.2 * out, 922)): fine(x - .45, y - .45, x + .45, y + .45, .35, .5, 'kred'); fine(x - .7, y - .7, x + .7, y + .7, .5, .68, 'hedge'); fine(x - .4, y - .4, x + .4, y + .4, .68, .82, 'hedge')
    # a ramp with steel rails along the middle block, up to the porch
    i0 = x1 if leg == x0 else x0
    fine(min(i0, i0 - 6 * out), 892.5, max(i0, i0 - 6 * out), 902, 0, .333, 'slate')
    for q in range(10): u0, u1 = sorted((i0 + q * 2 * out, i0 + (q + 1) * 2 * out)); fine(u0, 892.5, u1, 895.8, 0, .333 * (1 - (q + .5) / 10), 'slate')
    for q in range(6): x = i0 + q * 4 * out; h = .333 * (1 - q / 5); fine(x - .12, 892.4, x + .12, 892.65, h, h + .34, 'steel')
    for q in range(20):
        u0, u1 = sorted((i0 + q * out, i0 + (q + 1) * out)); h = .333 * (1 - (q + .5) / 20)
        for t in (.12, .22, .32): fine(u0, 892.45, u1, 892.6, h + t, h + t + .031, 'steel')
surface_later = [('pband', [R(1494, 884, 1612, 900)])]; ground(PLAZA, polys=[R(1494, 884, 1612, 899)])
# Silver letters at the west end of the stage tower. They can't be read in any footage; the name is the one Google Maps gives the hall, and its Hindi line (there is one: Yatharth) is worked out from it.
sign(1549, 914, 7.25, 'n', 2.6, .95, ['स्वामी विवेकानंद सभागार', 'SWAMI VIVEKANANDA', 'AUDITORIUM'], '', 'silver', '#59616b')
for q in range(10): deck(1495.5, 966 + q * 2.25, 1501, 968.25 + q * 2.25, q / 4, q / 4 + .5, 'audp')   # the outside stair on the west wall, up to its landing
deck(1495.5, 988, 1502.5, 997, 2.25, 3, 'audp'); deck(1501, 989.5, 1502.5, 994, 2.5, 3.5, 'door')
build('libroof', 5, [R(1578, 1036, 1596, 1076)], pid='lib'); build('misc2', 1, [R(1494, 1062, 1506, 1086)], pid='lib')
Z = 1; deck(1526, 1025, 1533, 1032, 4, 5, 'kdark')
for x in (1514, 1523, 1532): fine(x, 1046, x + 4, 1050, 4, 4.6, 'tank')
Z = .75
j = row(1055); e = X0 + (edge(j, col(1490), col(1615))[1] + 1) * C   # the library's own door, on the east
deck(e, 1046, e + 1.5, 1066, 0, 2.5, 'slate'); deck(e + 1.5, 1050, e + 3, 1062, .5, 2.25, 'door'); deck(e, 1046, e + 7.5, 1066, 2.5, 2.75, 'misc2')
for q in (0, 1): deck(e, 1045, e + 9 - q * 3, 1067, q / 4, (q + 1) / 4, 'slate')
q = 1597   # the wall steps out here
sign(q, 1080, 3.62, 'e', 2.8, .6, ['NALANDA LIBRARY'], BROWN, 'silver')
Z = 1
# The Utility Block, which is the Student Activity Centre, after a video from September 2026: cream walls with a row of tall narrow slots, two
# gates set deep in the wall behind yellow frames, the name in silver on a long beam over the wall between them, SBI's teal board and India
# Post's red one left of the north gate, white concrete frames across the roof. It is raised: each gate has a black stone platform with a low
# step, hedges, and a wheelchair ramp along the wall, going north from the north gate and south from the south one (Yatharth). SBI is inside
# and has no door of its own. The gates' places are the two dark patches on the satellite view. The floor being built on top is left out.
STAND = []   # where a walker stands higher: x0, y0, x1, y1 and the height, in blocks
def stand(x0, y0, x1, y1, h): STAND.append((x0, y0, x1, y1, h))
SACH = .1875; GATES = ((932, 944, -1), (974, 986, 1)); hole([R(910, a, 916, b) for a, b, d in GATES])
for a, b, top in ((905.6, 932, 1.5), (944, 974, 1.56), (986, 1008, 1.5)):   # the three slotted walls
    fine(909, a, 911.5, b, 0, top, 'lines')
    for q in range(int((b - a - 5) / 1.3)): fine(908.8, a + 2.8 + q * 1.3, 909, a + 3.35 + q * 1.3, .56, 1.06, 'kdark')
fine(911, 905.6, 929, 1008, 1, 1.42, 'lines')
for a, b, d in GATES:
    fine(909, a, 916.4, b, 1.08, 1.5, 'lines'); ground(16 + kind('slab'), polys=[R(898, a - 1, 916, b + 1)])
    for y in (a, b - .4): fine(909.4, y, 916, y + .4, 0, 1.1, 'cream')
    fine(901.6, a - 1.5, 909, b + 1.5, 0, SACH, 'kdark'); fine(909, a, 916.2, b, 0, SACH, 'kdark'); stand(901.6, a - 1.5, 916.2, b + 1.5, SACH)
    fine(900.4, a - 1.5, 901.6, b + 1.5, 0, SACH / 2, 'kdark'); stand(900.4, a - 1.5, 901.6, b + 1.5, SACH / 2)
    fine(915.6, a + .4, 916.1, b - .4, SACH, 1.08, 'kyellow')
    for q in range(6):
        y = a + .75 + q * 1.8
        for lo, hi in ((.05, .4), (.44, .66), (.7, .84)): fine(915.4, y, 915.6, y + 1.5, SACH + lo, SACH + hi, 'kdark')
    e = a - 1.5 if d < 0 else b + 1.5; f = b + 1.8 if d < 0 else a - 1.8
    for q in range(16):   # the ramp, between two rails
        u, v = sorted((e + d * q * .75, e + d * (q + 1) * .75)); t = SACH * (1 - (q + .5) / 16); fine(905.6, u, 908.8, v, 0, t, 'concrete')
        for x in (905.6, 908.5):
            fine(x, u, x + .2, v, t + .28, t + .31, 'steel')
            if q % 5 == 0: fine(x, u + .2, x + .2, u + .4, t, t + .28, 'steel')
    u, v = sorted((e + d * .3, e + d * 11)); fine(901.8, u, 904.6, v, 0, .36, 'hedge')
    u, v = sorted((f, f - d * 6)); fine(901.8, u, 904.6, v, 0, .3, 'hedge'); fine(905.4, u, 908.4, v, 0, .38, 'hedge')
for y in (910, 925, 940, 955, 970, 985, 1000):   # the frames over the roof: a post on the wall, a beam running back, a post behind
    fine(909.2, y, 911, y + 1.5, 1.4, 2.02, 'lines'); fine(909.2, y, 929, y + 1.5, 1.88, 2.02, 'lines'); fine(927.2, y, 929, y + 1.5, 1.4, 2.02, 'lines')
fine(908.4, 941, 909.2, 977, 1.64, 1.98, 'lines'); sign(908.4, 959, 1.81, 'w', 5.6, .34, ['STUDENTS ACTIVITY CENTRE'], '', 'light', '#59616b', to=32)
fine(908.4, 917, 909, 931, 1.44, 1.86, 'teal'); sign(908.4, 924, 1.65, 'w', 2.25, .38, ['SBI'], '#2b939b', '#ffffff', to=32)
fine(908.4, 926, 909, 931, 1.26, 1.43, 'kred'); sign(908.4, 928.5, 1.345, 'w', .78, .15, ['India Post'], '#c8202c', '#ffd23c', to=32)
for x, y, h in ((903.2, 911, 1.4), (903, 946.6, 1), (902.8, 1002, 1.6), (903.2, 971.6, 1)):   # palms
    fine(x - .35, y - .35, x + .35, y + .35, 0, h, 'concrete'); fine(x - .5, y - .5, x + .5, y + .5, h, h + .2, 'hedge')
    for q in range(8):
        c_, s_ = math.cos(q * math.pi / 4 + .3), math.sin(q * math.pi / 4 + .3)
        for t in range(4): u, v = x + c_ * (t + .7) * 1.1, y + s_ * (t + .7) * 1.1; fine(u - .5, v - .5, u + .5, v + .5, h + (.2, .24, .16, .02)[t], h + (.28, .32, .24, .12)[t], 'hedge')
for x, y in ((905, 957.5), (904.6, 961.5)):   # the small round trees under the name
    fine(x - .2, y - .2, x + .2, y + .2, 0, .5, 'wood'); fine(x - 1.5, y - 1.5, x + 1.5, y + 1.5, .45, .85, 'hedge'); fine(x - 1, y - 1, x + 1, y + 1, .85, 1.05, 'hedge')
# The Lecture Hall Complex (S. Radhakrishnan Complex), read off Google's 2026 imagery: five blue-grey pitched roofs with bright blue
# eaves, all running north-west to south-east, over plain walls. Its porch is on the north-west end of the longest one and carries the
# name; the circle stands to the left of it: a low wall, a long opening and a white band, all bending round a small open court.
def lp(x, y): return 1287 + (x - 525) / 3.48, 893 + (y - 265) / 3.48
def quad(q): return [lp(*p) for p in q]
HALLS = [([(537, 330), (433, 392), (682, 655), (772, 600)], 2.25, 3), ([(540, 315), (600, 265), (700, 385), (640, 420)][::-1], 2.25, 2.8), ([(655, 440), (752, 378), (910, 555), (795, 635)], 2.25, 2.95), ([(420, 540), (487, 497), (548, 545), (480, 603)], 2.25, 2.75), ([(497, 625), (567, 562), (635, 628), (553, 688)], 2.25, 2.75)]
for q, lo, hi in HALLS: m = (cover(polys=[quad(q)]) > .55) & (hgt < 3); mat[m] = 16 + kind('lhc'); hgt[m] = np.maximum(hgt[m], int(lo))
build('misc2', 1, [(lambda q: [tuple(np.mean(q, 0) + (np.array(p) - np.mean(q, 0)) * .8) for p in q])(quad([(380, 430), (432, 393), (487, 480), (420, 505)]))], .99, pid='lhc', name='Lecture Hall Complex'); build('misc2', 2, [quad([(690, 640), (745, 597), (775, 622), (718, 678)])], pid='lhc', name='Lecture Hall Complex')
def slope(q, lo, hi, k, edge, wall=None, thin=False):   # a pitched roof over four corners, ridge from the middle of the first side to the middle of the third
    a, b, c, d = [np.array([(x - X0) / C * 4, (y - Y0) / C * 4]) for x, y in q]; f = np.array([a, b, c, d]); got = {}
    M = np.array([b - a, (d - a + c - b) / 2]).T; inv = np.linalg.inv(M)
    for z in range(int(f[:, 1].min()) - 2, int(f[:, 1].max()) + 3):
        for x in range(int(f[:, 0].min()) - 2, int(f[:, 0].max()) + 3):
            u, v = inv @ (np.array([x + .5, z + .5]) - a)
            if -.02 <= u <= 1.02 and -.02 <= v <= 1.02: rim_ = min(u, 1 - u) * np.linalg.norm(b - a) < 1.6; got[x, z] = (round((lo + (hi - lo) * (1 - abs(2 * min(1, max(0, u)) - 1))) * 16) / 4, edge if rim_ else k, wall and min(v, 1 - v) * np.linalg.norm((d - a + c - b) / 2) < 1.6)
    for (x, z), v in sorted(got.items(), key=lambda t: (t[0][1], t[0][0])):
        if got.get((x - 1, z)) == v: continue
        e = x
        while got.get((e, z)) == v: e += 1
        decks.append([x, z, e, z + 1, v[0] - .25 if thin or v[2] else min(int(lo * 4) - 1, int(lo) * 4), v[0] + .25, kind(v[1])])
        if v[2]: decks.append([x, z, e, z + 1, int(lo) * 4, v[0] - .25, kind(wall)])
for q, lo, hi in HALLS: slope(quad(q), lo, hi, 'roofblue', 'eave', 'lhc')
# Brahmaputra's tin: the ridge runs straight in between the two wings, on the same slant as they do, and the sheet falls to each side
slope([(352, 1100.5), (350, 1119), (292, 1111), (296, 1095.5)], 1.9, 2.7, 'tin', 'tin', thin=True)
# Its back is closed by an iron jaali you can see through (Yatharth), up to the slope of the tin.
for q in range(14):
    y = 1095.75 + q * 1.2; x = 293.7 - q * .16; roof_ = lambda t: 1.93 + .7 * (1 - abs(t / 6.5 - 1)); w = .1875 if q % 13 else .375
    fine(x, y, x + w, y + w, 0, roof_(q), 'kdark')
    for t in range(4 if q < 13 else 0):
        a = y + t * .3; e = x - t * .04; fine(e, a, e + .1875, a + .3, roof_(q + t / 4) - .04, roof_(q + t / 4), 'kdark')
    if q < 13: [fine(x, y, x + .1875, y + 1.2, z, z + .032, 'kdark') for z in (.06, .56, 1.06, 1.56, 2.06) if z < roof_(q) - .05 and z < roof_(q + 1) - .05]
for x, y in ((347.5, 1102), (346, 1115.5)): fine(x, y, x + 2.2, y + 2.2, 0, 1.95, 'misc2')
slope(quad([(690, 640), (745, 597), (775, 622), (718, 678)]), 2, 2.5, 'maroon', 'maroon')
Z = .65; hole([R(1267, 873, 1307, 913)], PLAZA)
# the porch: out from the gable toward the north-west, steps, glass doors, two posts, and the name across the front
pa, pb = np.array(lp(526, 337)), np.array(lp(444, 386)); pw = (pb - pa) / np.linalg.norm(pb - pa); po = np.array([pw[1], -pw[0]]); po = -po if po[1] > 0 else po; pm = (pa + pb) / 2; half = np.linalg.norm(pb - pa) / 2
def slab_(a0, a1, o0, o1, lo, hi, k):   # a turned slab: a along the front, o outward from it
    q = [pm + pw * a0 + po * o0, pm + pw * a1 + po * o0, pm + pw * a1 + po * o1, pm + pw * a0 + po * o1]; x = [p[0] for p in q]; y = [p[1] for p in q]
    for z in np.arange(math.floor(min(y) / 1.5) * 1.5, max(y) + 1.5, 1.5):
        run = [v for v in np.arange(math.floor(min(x) / 1.5) * 1.5, max(x) + 1.5, 1.5) if a0 - .4 <= (np.array([v + .75, z + .75]) - pm) @ pw <= a1 + .4 and o0 - .4 <= (np.array([v + .75, z + .75]) - pm) @ po <= o1 + .4]
        if run: deck(run[0], z, run[-1] + 1.5, z + 1.5, lo, hi, k)
slab_(-half, half, 0, 11, 2.4, 3.1, 'misc2'); slab_(-half, half, 9.5, 12, 2.4, 3.6, 'misc2'); slab_(-half + 3, half - 3, 0, 1.5, .25, 2.2, 'door'); slab_(-half, half, 0, 9, 0, .25, 'slate')
for a in (-half + 1, half - 1): slab_(a - .8, a + .8, 8.5, 10.5, 0, 2.4, 'misc2')
# The block west of the porch, after the 2024 campus tour (YouTube HvesOdK6T34, 4:24): a plain cream wall with a row of small dark-framed windows,
# a slightly higher roof set back behind it, hedges in front. It holds the washrooms (Yatharth).
RX, RY = 1289, 896   # the middle of the circle
def turned(q, lo, hi, k, st=.375):   # a box over any four corners, in thin rows, for walls that run at a slant
    q = [np.array(p, float) for p in q]; ys = [p[1] for p in q]
    for z in np.arange(math.floor(min(ys) / st) * st, max(ys), st):
        m_ = z + st / 2; hit = [u[0] + (m_ - u[1]) / (v[1] - u[1]) * (v[0] - u[0]) for u, v in zip(q, q[1:] + q[:1]) if (u[1] <= m_) != (v[1] <= m_)]
        if len(hit) > 1 and max(hit) - min(hit) > .05: fine(min(hit), z, max(hit), z + st, lo, hi, k)
def strip(a, b, t0, t1, o0, o1, lo, hi, k, st=.1875):   # along the line a to b: t along it, o out to its left
    a, b = np.array(a, float), np.array(b, float); d_ = (b - a) / np.linalg.norm(b - a); l_ = np.array([d_[1], -d_[0]]); turned([a + d_ * t + l_ * o for t, o in ((t0, o0), (t1, o0), (t1, o1), (t0, o1))], lo, hi, k, st)
WQ = quad([(380, 430), (432, 393), (487, 480), (420, 505)]); wa, wb, wc, wd = WQ; mid_ = np.mean(WQ, 0)
turned(WQ, 0, 1.8, 'slant'); SLANT = [round(v, 4) for x, y in WQ + [(RX, RY)] for v in ((x - X0) / C, (y - Y0) / C)]   # thin rows make these walls, so world.js lights them by the true line of the wall and paints the windows on it
turned([mid_ + (np.array(p) - mid_) * 1.03 for p in WQ], 1.8, 1.88, 'slab'); turned([mid_ + (np.array(p) - mid_) * .7 + (1.2, .6) for p in WQ], 1.88, 2.2, 'misc2')
for t0, t1, h in ((3.5, 9.5, .42), (11, 16.5, .38)): strip(wa, wb, t0, t1, 1.6, 4.2, 0, h, 'hedge', .375); strip(wa, wb, t0 + 1.6, t1 - 1.8, 2, 3.8, h, h + .2, 'hedge', .375)
# The way up to the first floor (Yatharth), in the gap between that block and the small hall: open to the sky for the first half, up to a
# landing with the washroom's door on its left, then straight on under a roof. How long and wide it is comes from the gap; the rest is a guess.
sa, sb = (1254, 967.5), (1281, 956.5); FL = 1.0
def flight(t0, z0):
    for q in range(8): strip(sa, sb, t0 + q * 1.05, t0 + (q + 1) * 1.05, -.6, 3.8, 0, z0 + FL / 2 * (q + 1) / 8, 'slab')
flight(2, 0); strip(sa, sb, 10.4, 15.4, -.6, 4.2, 0, FL / 2, 'slab', .375); flight(15.4, FL / 2); strip(sa, sb, 23.8, 31, -.6, 4, 0, FL, 'slab', .375)
for o in (-.6, 3.6):
    for q in range(8):
        z = FL / 2 * (q + 1) / 8; strip(sa, sb, 2 + q * 1.05, 3.05 + q * 1.05, o, o + .2, z + .28, z + .32, 'steel')
        if q % 3 == 0: strip(sa, sb, 2.2 + q * 1.05, 2.45 + q * 1.05, o, o + .2, z, z + .28, 'steel')
strip(sa, sb, 10.4, 15.4, -.6, -.4, FL / 2 + .28, FL / 2 + .32, 'steel')
strip(sa, sb, 15.4, 31, -1, 4.4, 1.92, 2.02, 'misc2', .375); strip(sa, sb, 30, 30.6, -.6, 4, FL, 1.92, 'kdark'); strip(sa, sb, 15.7, 16.3, -1.3, -.75, 0, 1.92, 'misc2', .28125)
strip(sa, sb, 11.6, 14, 3.75, 4.2, FL / 2, FL / 2 + .72, 'door')
# The circle: a low wall, posts and a white band above a long opening. Both ends run into the buildings: one into the wall of the hall beside
# it, the other into the porch (Yatharth: they are joined). The only gap is the way in between those two. Its place is from the satellite view.
h2 = np.array(lp(540, 315)); n2 = np.array(lp(600, 265)) - h2; n2 = np.array([-n2[1], n2[0]]) / np.linalg.norm(n2); n2 = n2 if n2[1] > 0 else -n2
def arc(r0, r1, lo, hi, posts=False):
    st = .375
    for z in np.arange(RY - r1, RY + r1, st):
        run = None
        for x in np.arange(RX - r1, RX + r1 + 2 * st, st):
            c = np.array([x + st / 2, z + st / 2]); r = math.hypot(c[0] - RX, c[1] - RY); a_, o_ = (c - pm) @ pw, (c - pm) @ po; g = math.degrees(math.atan2(c[1] - RY, c[0] - RX))
            on = r0 <= r <= r1 and (c - h2) @ n2 < 4 and not (abs(a_) < half - 1.2 and o_ < 10.5) and not 80 < g < 125 and (not posts or g % 45 < 7)
            if on and run is None: run = x
            if not on and run is not None: fine(run, z, x, z + st, lo, hi, 'slant'); run = None
arc(11, 12.4, 0, .34); arc(11, 12.4, .34, 1, True); arc(10.8, 12.6, 1, 1.62)   # 12.7 m across
sx, sy = pm + po * 13.6; SIGNS.append([round((sx - X0) / C, 2), 1.95, round((sy - Y0) / C, 2), [round(float(v), 4) for v in po], 2.6, .66, ['एस. राधाकृष्णन परिसर', 'S. RADHAKRISHNAN COMPLEX'], '#7b4636', 'silver', ''])
Z = 1   # Raavi's board, on the link between two wings.
y = min(j for j in range(row(1100), row(1130)) if hgt[j, col(900)]) * C + Y0
fine(894.5, y - .8, 905.5, y, 1.62, 2.38, 'sign'); sign(900, y - .8, 2, 'n', 1.75, .68, ['रावी छात्रावास', 'RAVI HOSTEL'], '#5c3029', 'silver', to=32)
# Satluj, Beas and Chenab: a plain pale wall stands out from the front of the left wing (as you face the hostel from the road), at its outer
# end, with the name painted on maroon across the third and fourth floors (the user's photo of Chenab).
def painted(pid, x0, x1, lines):   # x0..x1: the stretch of map where that wing's outer front end lies
    cs = range(col(x0), col(x1) + 1); top = {c: next((j for j in range(row(600), row(760)) if hgt[j, c] >= 4), 999) for c in cs}; y_ = min(top.values()); c1 = max(c for c in cs if top[c] <= y_ + 6 / C)
    x = X0 + (c1 + 1) * C; y = Y0 + y_ * C; print('painted', pid, x, y, C, [t - y_ for t in top.values()])
    fine(x - 7.4, y - 1, x + .2, Y0 + max(top[c1], y_ + 1) * C, 0, 4.12, 'misc2'); sign(x - 3.6, y - 1, 2.8, 'n', 1.22, .86, lines, BROWN, 'silver', to=32)
painted('chenab', 180, 260, ['चिनाब', 'छात्रावास', 'CHENAB', 'HOSTEL']); painted('beas', 400, 480, ['ब्यास', 'छात्रावास', 'BEAS', 'HOSTEL']); painted('satluj', 700, 780, ['सतलुज', 'छात्रावास', 'SUTLEJ', 'HOSTEL'])
# Chintpurni's is at the top right of its east face, the one you see behind Nescafe: silver on brown like Chenab's (Yatharth).
fine(717.5, 919.7, 718.6, 933.5, 1.98, 3.04, 'lines'); sign(718.6, 926.6, 2.5, 'e', 2.1, .6, ['चिंतपूर्णी छात्रावास', 'CHINTPURNI HOSTEL'], BROWN, 'silver', to=32)
# Both of Brahmaputra's wings end, at each end of their road side, in a plain bay: cream, with a brown band at every floor between brown
# corner columns (the user's photo). The name is on the second panel up of the one beside the tin entrance and faces the way that does, east.
def bay_(x0, y0, x1, y1):
    fine(x0, y0, x1, y1, 0, 5.1, 'lines')
    for q in range(1, 6): fine(x0 - .2, y0 - .2, x1 + .2, y1 + .2, q - .09, q + .09 + .03 * (q == 5), 'bronze')
    for x in (x0 - .4, x1 - 1.2):
        for y in (y0 - .4, y1 - 1.2): fine(x, y, x + 1.6, y + 1.6, 0, 5.18, 'bronze')
for q in ((359, 1087, 376.2, 1101.2), (384, 1031.6, 402.8, 1048), (335, 1121.6, 352.2, 1135), (309, 1168.4, 327, 1181.2)): bay_(*q)
sign(376.2, 1094.1, 1.5, 'e', 1.86, .54, ['ब्रह्मपुत्र छात्रावास', 'BRAHMAPUTRA HOSTEL'], BROWN, 'silver', to=32)
# On the roofs: a stair head right above the glass strip and the dark panel, with a brown block behind it, a big cream box at the north end,
# and a brown block at the near end of the south wing.
fine(361, 1064, 380.4, 1077, 5, 5.94, 'bronze'); fine(360.6, 1063.4, 381, 1077.6, 5.94, 6.03, 'lines')
for y in (1063.4, 1072.6, 1076.8): fine(379.8, y, 381, y + .8, 5, 5.94, 'lines')
fine(380.4, 1073.4, 380.7, 1076.8, 5.05, 5.94, 'kdark'); fine(380.4, 1065, 380.7, 1066.9, 5.28, 5.68, 'lines'); fine(380.7, 1065.2, 380.9, 1066.7, 5.32, 5.64, 'kdark')
fine(366, 1053, 377, 1063.4, 5, 5.8, 'bronze'); fine(373, 1034.5, 394, 1050, 5, 6.25, 'lines'); fine(317, 1125, 334, 1137, 5, 5.9, 'bronze')
# Teal name boards by the road, each on a grey foot.
def totem(x, y, face, lines):
    a, b = (3, .5) if face == 'n' else (.5, 3); fine(x - a, y - b, x + a, y + b, 0, .25, 'slab'); fine(x - a, y - b, x + a, y + b, .25, 1, 'teal')
    sign(x - (0 if face == 'n' else .5), y - (.5 if face == 'n' else 0), .625, face, .95, .7, lines, '#1f5f59', '#ffffff', to=32)
totem(1022, 652, 'n', ['एस. एस. भटनागर', 'ब्लॉक', 'S. S. BHATNAGAR', 'BLOCK']); totem(1500, 706, 'n', ['एम. विश्वेश्वरय्या', 'ब्लॉक', 'M. VISVESVARAYA', 'BLOCK'])
totem(1212, 706, 'n', ['सतीश धवन', 'ब्लॉक', 'SATISH DHAWAN', 'BLOCK']); totem(1968, 640, 'n', ['एस. रामानुजन', 'ब्लॉक', 'S. RAMANUJAN', 'BLOCK']); totem(1226, 900, 'w', ['एस. राधाकृष्णन', 'परिसर', 'S. RADHAKRISHNAN', 'COMPLEX']); totem(716, 634, 'n', ['सतलुज छात्रावास', 'SUTLEJ HOSTEL'])
# The institute's name in three languages, in black letters on a low pale wall on each side of the road just outside the gate. Each wall
# stands by the outer tower, turned to the road, and slopes down at its far end (drone footage; places from the satellite image).
for m in (1, -1):
    far, near_ = np.array([1543 - m * 109, 167.]), np.array([1543 - m * 89, 179.]); u = (near_ - far) / np.linalg.norm(near_ - far); nn = np.array([m * u[1], -abs(u[0])]); L_ = np.linalg.norm(near_ - far)
    for q in range(int(L_ / .75) + 1): t = q * .75; x, y = far + u * t; fine(x - .75, y - .75, x + .75, y + .75, 0, min(.65, .3 + t * .12), 'stone')
    c = (far + near_) / 2 + u * 1.2 + nn * 1.25; SIGNS.append([round((c[0] - X0) / C, 3), .37, round((c[1] - Y0) / C, 3), [round(float(v), 4) for v in nn], 2.7, .5, ['ਭਾਰਤੀ ਤਕਨਾਲੋਜੀ ਸੰਸਥਾਨ ਰੋਪੜ', 'भारतीय प्रौद्योगिकी संस्थान रोपड़', 'INDIAN INSTITUTE OF TECHNOLOGY ROPAR'], '', '#17171a', ''])
# IIT ROPAR on the lawn before the Spiral, read from the north: real letters of white pebbles, 5 m tall, each edged with red brick, in a
# low clipped bed with a brick kerb.
from PIL import ImageFont
im = Image.new('L', (900, 120)); f_ = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 40); g_ = ImageDraw.Draw(im); x = 6
for ch in 'IIT ROPAR': g_.text((x, 6), ch, 255, f_); x += g_.textlength(ch, f_) + (5 if ch != ' ' else 3)
pix = np.asarray(im) > 120; ys, xs = np.nonzero(pix); pix = np.pad(pix[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 1); hh, ww = pix.shape; st_ = 10 / hh; edge_ = cv2.dilate(pix.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
bx, by = 1549 + ww * st_ / 2, 459   # the first letter is at the reader's left, which is the east
fine(1549 - ww * st_ / 2 - 4, by - 13, bx + 4, by + 3, 0, .125, 'kred'); fine(1549 - ww * st_ / 2 - 3.4, by - 12.4, bx + 3.4, by + 2.4, .125, .1875, 'hedge')
for want, top_, k_ in ((edge_, .25, 'red'), (pix, .3125, 'lines')):
    left = want.copy()
    for j in range(hh):
        i = 0
        while i < ww:
            if not left[j, i]: i += 1; continue
            e = i
            while e < ww and left[j, e]: e += 1
            d_ = j + 1
            while d_ < hh and left[d_, i:e].all(): d_ += 1
            left[j:d_, i:e] = False; decks.append([(bx - e * st_ - X0) / C * 4, (by - (d_) * st_ - Y0) / C * 4, (bx - i * st_ - X0) / C * 4, (by - j * st_ - Y0) / C * 4, .1875 * 4, top_ * 4, kind(k_)]); decks[-1][:4] = [round(v * 8) / 8 for v in decks[-1][:4]]; i = e
# The messes, traced from Google's 2026 imagery, their fronts from two campus tours. Both have a straight front on the north and two wings
# running back at an angle. Shivalik: two storeys of wide blue glass in yellow frames, white fins hanging over the upper row, plain ends
# with slits, and a round stair tower joined to each wing. Annapurna: one tall storey under the same fins, its way in set back between the halls.
def prism(poly, lo, hi, k, step=.75):
    p = np.array(poly, float)
    for y in np.arange(p[:, 1].min(), p[:, 1].max() - .01, step):
        c, xs = y + step / 2, []
        for (x0, y0), (x1, y1) in zip(p, np.roll(p, -1, 0)):
            if (y0 <= c) != (y1 <= c): xs.append(x0 + (c - y0) * (x1 - x0) / (y1 - y0))
        xs.sort()
        for a, b in zip(xs[::2], xs[1::2]): fine(a, y, b, y + step, lo, hi, k)
def inner(poly):   # the solid core stays a cell inside where it is drawn, or its corners poke through the slanted walls
    c = cover(polys=[poly]) > .99; return cv2.erode(c.astype(np.uint8), np.ones((3, 3), np.uint8), borderValue=0) > 0 if FINE else c
MESS = []
for k, cx, half, zc, floors, poly in (('mess2', 1203, 27, 1262.5, 3, [(1176, 1262.5), (1230, 1262.5), (1277, 1306), (1254, 1328), (1250, 1329), (1230, 1317), (1217, 1317), (1217, 1329), (1258, 1329), (1258, 1346), (1148, 1346), (1148, 1329), (1189, 1329), (1189, 1317), (1176, 1317), (1156, 1329), (1152, 1328), (1129, 1306)]),
                                     ('mess1', 556, 76, 1111.6, 2, [(480, 1111.6), (546, 1104), (546, 1122), (566, 1122), (566, 1104), (632, 1111.6), (691.5, 1174), (674, 1182), (632, 1178), (483, 1178), (446, 1186), (425, 1178)])):
    m = inner(poly); mat[m] = 16 + kind(k); hgt[m] = floors - 1; prism(poly, 0, floors + .1, k); MESS += [(cx - X0) / C, (zc - Y0) / C, half / C, floors]
    f0, f1 = (2.3, 3.4) if floors == 3 else (1.6, 2.5); r0, r1 = (47, 43.5) if floors == 3 else (59.5, 62.4); L_ = math.hypot(r0, r1); ux, uz = r0 / L_, r1 / L_
    for s in (-1, 1):
        for b in range(2 if floors == 3 else 5):
            for i in range(5): a = half - ((b + .05 + .9 * (i + .5) / 5) * 2 + .4) * C; x = cx + s * a; z = zc if floors == 3 else 1104 + 7.6 * (a - 10) / 66; fine(x - .45, z - 1.1, x + .45, z + .3, f0, f1, 'misc2')
        for b in range(1 if s < 0 else 0, 3):   # the first bay round the west corner carries the name instead (Yatharth)
            for i in range(5): a = ((b + .05 + .9 * (i + .5) / 5) * 2 + .4) * C; x, z = cx + s * (half + ux * a + uz * .55), zc + uz * a - ux * .55; fine(x - .55, z - .55, x + .55, z + .55, f0, f1, 'misc2')
    a = 8.4; x, z = cx - (half + ux * a + uz * .5), zc + uz * a - ux * .5
    sign(x, z, 1.75 if floors == 3 else 1.3, [round(-uz, 4), round(-ux, 4)], 1.86, .7, ['शिवालिक भोजनालय', 'SHIVALIK DINING HALL'] if floors == 3 else ['अन्नपूर्णा भोजनालय', 'ANNAPURNA DINING HALL'], BROWN, 'silver')
Z = 1
# Shivalik's stair towers, canopy, steps, planters and roof panels
for s in (-1, 1):
    sx, sy = 1203 + s * 72, 1283.6
    for z in np.arange(-3.75, 3.75, .75): w_ = math.sqrt(max(.2, 3.75 ** 2 - (z + .375) ** 2)); fine(sx - w_, sy + z, sx + w_, sy + z + .75, 0, 3.1, 'misc2')
    for q in range(44):
        t = q * math.pi / 11 + (0 if s > 0 else math.pi); h = .1 + q * .062
        for r, w_, lo, hi, k in ((5, 1.1, h, h + .1, 'misc2'), (6.8, 1.1, h, h + .1, 'misc2'), (7.9, .2, h + .1, h + .38, 'steel')): x, z = sx + s * r * math.cos(t), sy + r * math.sin(t); fine(x - w_, z - w_, x + w_, z + w_, lo, hi, k)
    for q in range(12): a, b = np.array([sx, sy]), np.array([1203 + s * 63, 1294.5]); x, z = a + (b - a) * (q + .5) / 12; fine(x - 1.6, z - 1.6, x + 1.6, z + 1.6, 2.85, 3, 'misc2')
    for x, z in ((86, 1292), (84, 1276), (74, 1268), (60, 1264), (50, 1256)): fine(1203 + s * x - 3, z - 1.2, 1203 + s * x + 3, z + 1.2, 0, .22, 'maroon')
fine(1191, 1253.5, 1217, 1263, 1.36, 1.46, 'misc2')
for x in (1192, 1215): fine(x, 1254, x + 1, 1255, 0, 1.36, 'steel')
for q in range(4): fine(1190, 1254 + q * 2, 1218, 1263, q * .035, (q + 1) * .035, 'slab')
for y in range(5):
    for a, b in ((1178, 1202), (1204, 1228)): fine(a, 1267 + y * 6, b, 1270 + y * 6, 3.16, 3.26, 'kdark')
# Annapurna's canopy over the way in, and the panels on its west roof
fine(544, 1096.5, 568, 1110, 1.62, 1.72, 'misc2')
for x in (545, 566): fine(x, 1097, x + 1, 1098, 0, 1.62, 'misc2')
for y in range(4):
    for x in range(4): fine(483 + x * 14, 1115 + y * 6.5, 495 + x * 14, 1119 + y * 6.5, 2.16, 2.26, 'kdark')
Z = 1   # SAB: glass floors round a courtyard. The roof crown floats over them: flat and teal on top, and below that a thick red body
# that curves in like a leaf, so it is widest at the top and thin at the bottom. The white canopy hangs inside, lowest in the middle.
build('sab', 8, [geo.SAB[0]]); hole([geo.SAB[1]], PLAZA)
for q in geo.SABW: build('sabin', 7, [q], pid='sab')
# Outside, SAB is white panels with long windows; only the walls round its courtyard are glass floors.
yard = cv2.dilate(((cover(polys=[geo.SAB[1]]) > .5) & (hgt == 0)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
mat[yard & (mat == 16 + kind('sab'))] = 16 + kind('sabin', 'sab')
ground(16 + kind('pond'), circles=[(1802, 1040, 26)])
# The way in from the north runs under the upper floors between round white columns. 
hole([R(1756, 928, 1786, 968)], PLAZA); deck(1756, 938, 1786, 966, 4, 8, 'sab')
deck(1784.5, 934, 1786, 966, 0, 4, 'misc2')
for x in (1757, 1762):
    for y in (939, 951, 962): deck(x, y, x + 3, y + 3, 0, 4, 'misc2')
# The third way in, on the east between two wings: a cut the full height of the building, 17 m wide, with a plain white wall on each side
# and the bare floors joining the wings set back inside it, like the south-west one.
hole([R(1884, 1017, 1932, 1050)], PLAZA); ground(PATH, polys=[R(1918, 1026, 1958, 1041)])
for h in (2, 4, 6): deck(1888, 1017, 1906, 1050, h, h + .25, 'misc2'); deck(1904.5, 1017, 1906, 1050, h + .25, h + .75, 'steel')
for y in (1022, 1032, 1043): deck(1896, y, 1898.5, y + 2.5, 0, 7.75, 'misc2')
for y in (1015.5, 1050): deck(1886, y, 1923, y + 1.5, 0, 8.25, 'misc2')
build('sabx', 4, [R(1922, 950, 1940, 1010)], pid='sab'); deck(1928, 1000, 1933, 1005, 4, 5.25, 'kdark')
# annam.ai's logo on the left wall of the north entrance, the one that faces A wing across the courtyard.
sign(1784.5, 949, 2.4, 'w', 2.6, .66, ['@annam.ai'], '', '#1f6b3a')
def rim(o, i, inset, lo, hi, k):   # a square ring, pulled in from both edges by `inset` quarter blocks
    a = [round((v - w) / C * 4) for v, w in ((o[0], X0), (o[1], Y0), (o[2], X0), (o[3], Y0))]; b = [round((v - w) / C * 4) for v, w in ((i[0], X0), (i[1], Y0), (i[2], X0), (i[3], Y0))]
    a = [a[0] + inset, a[1] + inset, a[2] - inset, a[3] - inset]; b = [b[0] - inset, b[1] - inset, b[2] + inset, b[3] + inset]; k = kind(k, 'sab')
    for x0, y0, x1, y1 in ((a[0], a[1], a[2], b[1]), (a[0], b[3], a[2], a[3]), (a[0], b[1], b[0], b[3]), (b[2], b[1], a[2], b[3])): decks.append([x0, y0, x1, y1, lo, hi, k])
OUT, IN = (1661, 926, 1927, 1168), (1711, 974, 1878, 1120)
rim(OUT, IN, 0, 41, 42, 'crowntop')
for t in range(9): rim(OUT, IN, round(1 + 12 * (t / 8) ** 2), 40 - t, 41 - t, 'crown')
for j, i in zip(*np.nonzero(cover(polys=[geo.SAB[2]]) > .45)):
    r = math.hypot(X0 + (i + .5) * C - 1802, Y0 + (j + .5) * C - 1040); h = round((6 + 3.9 * min(1, r / 78) ** 1.3) * 4)
    decks.append([int(i) * 4, int(j) * 4, int(i) * 4 + 4, int(j) * 4 + 4, h - 3, h, kind('tent')])
# Its south-west corner is the way in: the front stops short on both sides, a plain white wall curves inwards from each end, and the bare
# floors between them show through under the crown. The coloured blocks cover the front beside it, five blocks wide on each side.
hole([[(1650, 1141), (1670, 1141), (1697, 1120), (1713, 1138), (1692, 1163), (1692, 1175), (1650, 1175)]], PLAZA)
tile = kind('tiles', 'sab')
for x0, y0, x1, y1 in ((1692, 1146, 1722, 1168), (1662, 1110, 1686, 1141)):
    i0, j0, i1, j1 = [int(v) for v in ((x0 - X0) / C, (y0 - Y0) / C, (x1 - X0) / C, (y1 - Y0) / C)]
    m = mat[j0:j1 + 1, i0:i1 + 1]; m[m == 16 + kind('sab')] = 16 + tile
for q in range(13):
    t = q / 12; b = 6 * math.sin(math.pi * t / 2)
    for x, y in ((1694 + 17 * t - b, 1165 - 26 * t), (1669 + 27 * t, 1138 - 19 * t + b)): deck(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 0, 8.25, 'misc2')
for q in range(8):
    x, y = 1685 + 2.4 * q, 1127 + 2.4 * q
    for h in (1.75, 3.5, 5.25, 7): deck(x, y, x + 6, y + 6, h, h + .25, 'misc2'); deck(x, y + 4.5, x + 1.5, y + 6, h + .25, h + .75, 'steel')
for x, y in ((1690, 1132), (1698, 1140)): deck(x, y, x + 3, y + 3, 0, 8, 'misc2')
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
for x, y in ((1469, 199), (1469, 233), (1614, 199), (1614, 233)):   # 13 m wide at the foot, 14 m tall, and the cube another 5 m
    cx, cy = round((x - X0) / C * 4), round((y - Y0) / C * 4); w4 = 6 / C
    for n in range(18): a = (8.2 - n * .27) * w4; decks.append([round(v * 8) / 8 for v in (cx - a, cy - a, cx + a, cy + a)] + [n, n + 1, kind('gate')])
    for a, b, c in edges(9): decks.append([cx + a * w4 / 2, cy + b * w4 / 2, cx + (a + 1) * w4 / 2, cy + (b + 1) * w4 / 2, 18 + c / 2, 18.5 + c / 2, kind('steel')])
# Two white cabins under one-storey roofs with yellow windows, and a white sliding gate between them.
for x0, x1 in ((1519, 1537), (1552, 1570)): fine(x0, 213, x1, 222, 0, 1.05, 'canteen'); fine(x0 - 1, 212, x1 + 1, 223, 1.05, 1.2, 'lines')
for x in np.arange(1537.5, 1552, 1): fine(x, 217, x + .3, 217.4, 0, .5, 'lines')
for v in (.1, .45): fine(1537, 217, 1552, 217.4, v, v + .06, 'lines')
# The Spiral: five steel boxes stacked in a zigzag on a dark base, about 9 m tall, each leaning the other way.
fine(1545, 477, 1553, 485, 0, .16, 'kdark')
for n in range(5):
    for q in range(6): e = (q - 2.5) * .42 * (1 if n % 2 else -1); o_ = (.5, -.4, .3, -.5, .2)[n]; fine(1546.9 + e + o_, 479 - e * .5, 1551.1 + e + o_, 483 - e * .5, .16 + n * .56 + q * .094, .16 + n * .56 + (q + 1) * .094, 'steel' if n % 2 else 'bronze')
i, j = int((1549 - X0) / C) * 4, int((481 - Y0) / C) * 4
mat[j // 4, i // 4] = PLAZA
# Shiv Mandir, from the user's photo inside it: an open shed of white corrugated sheets under a grey sloping tin roof, on black granite. The
# back wall has two small windows, a framed picture and garlands; the right wall is open in the middle. In front of the picture the murti in
# red on a steel table; to its right the shivling on its granite block, under a copper pot on a tall stand, with Nandi beside it.
hole([R(2130, 918, 2162, 950)]); ground(16 + kind('slab'), polys=[R(2134, 941, 2158, 946)])
fine(2135, 926, 2157, 942, 0, .06, 'kdark')
for q in (2141, 2147.4): fine(q, 928, q + .5, 941.6, .06, .075, 'slab')
fine(2136, 927, 2156, 927.4, .06, .9, 'mandir'); fine(2155.6, 927.4, 2156, 940.6, .06, .5, 'mandir'); fine(2155.6, 927.4, 2156, 940.6, .7, .95, 'mandir')
for q in range(9): fine(2136, 927.4, 2155.6, 927.6, .1 + q * .09, .14 + q * .09, 'steel')
for q in range(4): fine(2156, 927.4, 2156.2, 940.6, .1 + q * .1, .14 + q * .1, 'steel')
for q in (2136, 2142.6, 2149.2, 2155.4): fine(q, 940.4, q + .5, 940.9, .06, 1.06, 'lines'); fine(q, 927.4, q + .4, 927.8, .06, .9, 'lines')
for q in range(16): fine(2134.8, 925.8 + q, 2157.2, 926.8 + q, .9 + q * .012, .95 + q * .012, 'tinroof')
for x in (2139, 2150.4): fine(x, 927.5, x + 2.1, 927.8, .42, .62, 'lines'); fine(x + .2, 927.8, x + 1.9, 927.9, .44, .6, 'kblue')
sign(2145, 927.7, .7, 's', .32, .36, ['#picture'], '#b8862e', '#ffffff', to=32)
fine(2143.8, 929.2, 2146.2, 931, .06, .3, 'steel'); fine(2143.6, 929, 2146.4, 931.2, .3, .33, 'kred')
fine(2144.3, 929.4, 2145.7, 930.6, .33, .43, 'kred'); fine(2144.6, 929.6, 2145.4, 930.4, .43, .5, 'kred'); fine(2144.75, 929.7, 2145.25, 930.3, .5, .56, 'cream'); fine(2144.7, 929.7, 2145.3, 930.3, .56, .61, 'kyellow')
fine(2141.8, 930.6, 2143.3, 931.8, .06, .13, 'maroon'); fine(2140, 933, 2143, 935.4, .06, .075, 'kred'); fine(2140.6, 933.5, 2142.4, 934.9, .075, .085, 'kyellow')
fine(2150.6, 929.4, 2153.8, 931.4, .06, .22, 'maroon'); fine(2151, 929.9, 2151.9, 930.9, .22, .25, 'kdark'); fine(2151.2, 930.1, 2151.7, 930.7, .25, .36, 'kdark'); fine(2152.4, 930, 2153.5, 930.6, .22, .29, 'lines'); fine(2153.2, 930.1, 2153.6, 930.5, .29, .33, 'lines')
for x, y in ((2150.3, 929.3), (2152.3, 929.3), (2151.3, 931.5)): fine(x, y, x + .15, y + .15, .06, .56, 'kdark')
fine(2150.9, 929.8, 2152, 931, .56, .7, 'bronze'); fine(2151.15, 930.05, 2151.75, 930.75, .7, .74, 'bronze')
for x, y, z in ((2137.6, 928, .3), (2138.2, 928, .4), (2142.1, 928, .36), (2139.4, 940.6, .82), (2146, 940.6, .84), (2152.4, 940.6, .8), (2154.6, 928.2, .62)): fine(x, y, x + .4, y + .4, z, .92 if y < 930 and x > 2150 else z + .2, 'lilac'); fine(x + .1, y, x + .6, y + .3, z + .16, z + .25, 'hedge')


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
for y in (1938, 2138): fine(1963.8, y, 1964.2, y + .4, 0, .8, 'lines'); fine(1978, y, 1978.4, y + .4, 0, .8, 'lines'); fine(1963.8, y, 1978.4, y + .4, .8, .86, 'lines')
# cricket
surface('turf', circles=[(1973, 2456, 131)]); surface('turf2', circles=[(1973, 2456, 70)]); surface('pitch', polys=[R(1964, 2425, 1982, 2486)]); ring(1973, 2456, 131)
for y in (2430, 2480): [fine(1972.4 + q * .4, y, 1972.6 + q * .4, y + .2, 0, .23, 'wood') for q in range(3)]
surface('pitch', polys=[R(1779, 2491, 1815, 2537)])
# hockey
surface('turf2', polys=[R(1603, 2252, 1743, 2465)]); rect(1603, 2252, 1743, 2465); deck(1603, 2357, 1743, 2358.5, 0, .25, 'lines')
# courts
def court(k, x0, y0, x1, y1, net=True, vert=False, hoops=False):
    surface(k, polys=[R(x0, y0, x1, y1)]); rect(x0 + 4, y0 + 4, x1 - 4, y1 - 4); m = (y0 + y1) / 2
    if net:
        fine(x0 + 3, m, x1 - 3, m + .3, .08, .34, 'lines')
        for q in (x0 + 2.6, x1 - 3): fine(q, m, q + .4, m + .4, 0, .38, 'kdark')
    if hoops:
        for y in (y0 + 5, y1 - 7): x = (x0 + x1) / 2; fine(x, y, x + .5, y + .5, 0, 1, 'kdark'); fine(x - 1.5, y + .5, x + 2, y + .8, .92, 1.28, 'lines'); fine(x - .2, y + .8, x + .7, y + 1.7, .96, 1, 'kred')
surface('hardg', polys=[R(1387, 1902, 1437, 1977), R(1350, 1976, 1437, 2052)])   # green surrounds, blue courts
court('clay', 1325, 1908, 1384, 1974); court('hard', 1390, 1908, 1431, 1974, False, hoops=True); court('hard', 1355, 1979, 1390, 2046); court('hard', 1395, 1979, 1430, 2046)
court('pitch', 750, 915, 790, 979); court('clay', 750, 981, 790, 1022); court('slab', 646, 778, 676, 846, False, hoops=True); court('slab', 678, 778, 708, 846, False, hoops=True); court('clay', *geo.FCOURT)
surface('slab', polys=[geo.BSLAB]); 
# Brahmaputra's badminton court, tilted like the yard's wall (its place and tilt from the satellite view). world.js paints the slab and the
# lines to real size; here are only the posts and the net, 1.55 m high.
b_ = np.array([.9063, .4226])
for q in range(24):
    x, y = np.array([331.5, 1053]) + b_ * (q - 12) * .497
    fine(x, y - .1, x + .5, y + .15, .47, .505, 'lines')
    for z in (.26, .33, .4): fine(x, y - .06, x + .5, y + .13, z, z + .032, 'kdark')
    if q % 3 == 0: fine(x, y - .06, x + .19, y + .13, .26, .47, 'kdark')
for q in (-12.4, 12): x, y = np.array([331.5, 1053]) + b_ * q * .497; fine(x, y - .15, x + .3, y + .2, 0, .52, 'steel')
for x0, k in ((964, 'hard'), (890, 'pitch')):   # the courts between Raavi's wings
    m = (cover(polys=[R(x0, 1156, x0 + 16, 1190)]) > .5) & (hgt == 0); mat[m] = 16 + kind(k)
# buses and cars; every car park gets a few
def bus(x, y):   # 11 m long, 2.6 m wide, 3.1 m tall
    fine(x, y, x + 21.5, y + 5, .15, 1.02, 'kyellow'); fine(x + .8, y - .1, x + 20.6, y + 5.1, .55, .82, 'kdark'); fine(x - .1, y + .5, x + .3, y + 4.5, .5, .85, 'kdark')
    for q in (3, 16.5): fine(x + q, y - .1, x + q + 2, y + 5.1, 0, .32, 'kdark')
def car(x, y, k):   # 4.2 m long, 1.8 m wide, 1.5 m tall
    x += 1; y += 2; fine(x, y, x + 3.5, y + 8.2, .08, .3, k); fine(x + .2, y + 2, x + 3.3, y + 6.8, .3, .44, 'kdark'); fine(x + .3, y + 2.5, x + 3.2, y + 6.2, .44, .49, k)
    for q in (1.2, 5.8): fine(x - .1, y + q, x + 3.6, y + q + 1.2, 0, .2, 'kdark')
bus(904, 680); bus(850, 742); bus(904, 712)
CARS = ('lines', 'kred', 'slab', 'lines', 'kblue', 'slab')
for n, (x, y) in enumerate([(850, 645), (860, 645), (882, 645), (856, 775), (872, 775), (918, 775)] + [(x, 1872) for x in (1545, 1560, 1590, 1635, 1650, 1710, 1770)] + [(x, 1888) for x in (1560, 1605, 1680, 1740)] + [(1985, 901), (2036, 901), (2004, 919), (2038, 937), (1992, 1042), (2030, 1042), (2010, 1059), (2046, 1076)] + [(x, 862) for x in (1700, 1715, 1745, 1790, 1835, 1880)] + [(x, 850) for x in (1008, 1022, 1046)]): car(x, y, CARS[n % 6])
for y in (674, 705, 734, 765): deck(848, y, 896, y + 3, 0, .75, 'kgreen')
# The food places, from photos, the 2026 imagery and Yatharth.
P_ = lambda i: (pl[i][4], pl[i][5])
for q in [R(753, 1076, 787, 1113), R(631, 864, 643, 877), R(1912, 828, 1924, 846), R(807, 931, 828, 954), R(810, 901, 834, 916)]: hole([[(a + (4 if a > q[0][0] else -4), b + (4 if b > q[0][1] else -4)) for a, b in q]], PLAZA)
def hut(x0, y0, x1, y1, h, wall, roof, over=1.5): deck(x0, y0, x1, y1, 0, h, wall); deck(x0 - over, y0 - over, x1 + over, y1 + over, h, h + .25, roof)
def table(x, y, top, board='maroon', leg='kdark'):   # a table for four, a bench on each side, under a pointed four-sided roof: 2.7 m across and 3 m to the tip
    fine(x - 1.2, y - 1.2, x + 1.2, y + 1.2, .21, .25, board); fine(x - .2, y - .2, x + .2, y + .2, 0, .72, 'kdark')
    for q in (-2.2, 1.6): fine(x - 1.2, y + q, x + 1.2, y + q + .6, .12, .16, 'wood'); fine(x + q, y - 1.2, x + q + .6, y + 1.2, .12, .16, 'wood'); [(fine(x + e, y + q + .2, x + e + .2, y + q + .4, 0, .12, leg), fine(x + q + .2, y + e, x + q + .4, y + e + .2, 0, .12, leg)) for e in (-1.1, .9)]
    for q in range(5): fine(x - 2.6 + q * .56, y - 2.6 + q * .56, x + 2.6 - q * .56, y + 2.6 - q * .56, .69 + q * .0625, .75 + q * .0625, top)
# These three stand on a raised base, with stairs up to them (Yatharth). `base` is the floor, `stairs` go down from it; STAND tells a walker how high to stand.
def base(x0, y0, x1, y1, h, k='slab'): fine(x0, y0, x1, y1, 0, h, k); stand(x0, y0, x1, y1, h)
def stairs(x, y0, y1, h, n, run=.8, k='slab', south=False):   # n steps going down east from x between y0 and y1, or going down south from y = x between them
    for q in range(1, n + 1):
        a, z = x + (q - 1) * run, h * (n + 1 - q) / (n + 1); b = (y0, a, y1, a + run) if south else (a, y0, a + run, y1); fine(*b, 0, z, k); stand(*b, z)
def lifted(n, m, h):   # raise everything drawn since those marks
    for d in decks[n:]: d[4] += h * 4; d[5] += h * 4
    for q in SIGNS[m:]: q[1] = round(q[1] + h, 3)
# Nescafe, also Maggi Point: a brown hut with red-orange window frames, open to the east. Its one flat roof carries on far out in front as a
# shed on two posts. Under it a bench like the Rose Garden's on each side, facing each other, each with a table before it, and a wide way
# between them up the stairs to the counter. The table with the pointed roof is out on the grass (all Yatharth).
base(809, 897, 832.5, 915, .1875); n0, m0 = len(decks), len(SIGNS)
fine(810.5, 898.5, 820.5, 913.5, 0, 1.25, 'cocoa'); fine(809, 896.7, 833, 915.3, 1.25, 1.5, 'cocoa'); fine(820.5, 901.5, 821.7, 910.5, .3, .345, 'wood')
for y in (897.6, 913.8): fine(831.2, y, 831.8, y + .6, 0, 1.25, 'kdark')
for y, d in ((899, 1), (913, -1)):   # the back rest is on the outside, the table toward the middle
    f = lambda x0, a, x1, b, lo, hi, k: fine(x0, min(y + a * d, y + b * d), x1, max(y + a * d, y + b * d), lo, hi, k)
    f(823.6, 0, 829.6, .9, .12, .16, 'wood'); f(823.6, -.2, 829.6, 0, .12, .3, 'wood'); f(823.8, 1.6, 829.4, 3, .21, .25, 'maroon')
    for x in (824, 828.9): f(x, 0, x + .3, .9, 0, .12, 'kdark'); f(x, 2.1, x + .3, 2.5, 0, .21, 'kdark')
for y in (902, 910): fine(826.2, y - .3, 826.8, y + .3, 1.21, 1.25, 'bulb')
fine(833, 899.6, 833.4, 912.4, 1.18, 1.58, 'cocoa'); sign(833.5, 906, 1.38, 'e', 1.9, .32, ['#nescafe'], '#c8161d', '#ffffff', to=32)
lifted(n0, m0, .1875); stairs(832.5, 902, 910, .1875, 2); table(845, 908, 'maroon')
# Burger House, from the user's photo of its front (south): a black printed wall with the logo, the food and gold chevrons, a glowing navy board
# over the left half, steps up to a door beside a yellow poster, an air conditioner in the wall, a blue bin at the right end, a red carpet.
n0, m0 = len(decks), len(SIGNS); hut(809, 936.5, 825, 948, 1.15, 'lines', 'slab'); surface('strips', polys=[R(806, 948, 832, 967)])
fine(809, 948, 825, 949, 0, 1.15, 'kdark'); fine(808.6, 949, 818, 949.5, .94, 1.15, 'kdark')
sign(820, 949.1, .56, 's', 1.62, .96, ['#wall'], '#0e0e10', '#ffffff', to=32); sign(812, 949.1, .5, 's', .98, .68, ['#door'], '#0e0e10', '#ffffff', to=32)
sign(813.3, 949.6, 1.045, 's', 1.5, .21, ['#name'], '#0b1838', '#ffffff', to=32)
fine(818.3, 949, 819.9, 950.2, .56, .76, 'lines'); fine(825, 945.6, 825.8, 947.4, .72, .98, 'lines')
lifted(n0, m0, .125); base(808.2, 935.7, 825.8, 949.8, .1875); fine(809, 949.8, 815, 951, 0, .28, 'slab'); stand(809, 949.2, 815, 951, .28); stairs(951, 809, 815, .28, 4, south=True)
fine(826.2, 949.4, 828, 951.2, .22, .6, 'kblue'); fine(826, 949.2, 828.2, 951.4, .6, .66, 'kblue')
for x in (826.4, 827.5): fine(x, 950, x + .3, 950.6, 0, .22, 'steel')
fine(815.5, 951, 825, 954.5, 0, .035, 'maroon')
table(823.5, 963, 'maroon', 'steel')   # just the one
# The Cafeteria: Kerala Canteen, Sohail Juice and the Cafeteria share one building and one big grey-blue roof. It looks west.
deck(756, 1078.5, 786.5, 1110.5, 0, 1.75, 'canteen')
deck(752, 1077, 788, 1112, 1.75, 2, 'roofblue')
for y in (1077, 1088.5, 1100, 1110.5): deck(752, y, 753.5, y + 1.5, 0, 1.75, 'steel')
for y in (1083.5, 1095, 1106.5):   # three doorways to the west, one each, facing the tables
    fine(755.2, y - 3.2, 756, y + 3.2, 0, 1.38, 'kyellow'); fine(755, y - 2.6, 755.2, y + 2.6, 0, 1.25, 'kdark'); fine(754.8, y - .15, 755, y + .15, 0, 1.25, 'steel'); fine(752.6, y - 3.2, 755, y + 3.2, 0, .0625, 'slab')
# Their boards, as filmed: red with yellow capitals; white with a blue curve and a red name; red with white letters.
for y, k, w, t_, bg, fg in ((1083.5, 'kred', 1.6, ['KERALA', 'CANTEEN'], '#c4242c', '#ffd21f'), (1095, 'kblue', 1.6, ['Sohil', 'Juice Corner'], '#ffffff', '#d8322c'), (1106.5, 'kred', 1.6, ['Welcome To', 'Cafeteria'], '#d8322c', '#ffffff')):
    fine(751.4, y - 5.2, 752, y + 5.2, 1.62, 2.3, k); sign(751.4, y, 1.96, 'w', w, .56, t_, bg, fg, to=32)
for x, y in ((741.5, 1075.5), (738, 1086.5), (733, 1100)): table(x, y, 'maroon', 'steel', 'kblue')
# The tree nearest Chintpurni, just north of the first table: pink flowers on thin branches, a strip of light wound round its trunk, and
# strings of lights with little rope wreaths hanging from it to the canteen (the user's photo).
tx, ty = 742, 1066; fine(tx - .55, ty - .55, tx + .55, ty + .55, 0, 1.15, 'wood')
for q in range(8): fine(tx - .65, ty - .65, tx + .65, ty + .65, .12 + q * .12, .145 + q * .12, 'bulb')
for a, b, z, w, h in ((-3.4, -2.6, 1.15, 3, .3), (.6, -3, 1.2, 3.2, .32), (-2.6, .4, 1.1, 3.2, .3), (.4, .6, 1.25, 3, .3), (-1.6, -1.6, 1.45, 3.2, .4), (2.6, -1, 1.05, 2, .22), (-4.4, -.6, 1.05, 1.9, .22)): fine(tx + a, ty + b, tx + a + w, ty + b + w, z, z + h, 'hedge')
for q in range(34):
    a = q * 2.4; r = 1 + 3.4 * ((q * 7 % 34) / 34); z = 1.1 + (1 - r / 4.6) * .8 + (q * 5 % 9) * .02; fine(tx + r * math.cos(a) - .35, ty + r * math.sin(a) - .35, tx + r * math.cos(a) + .35, ty + r * math.sin(a) + .35, z, z + .13, 'pink')
for y1 in (1072, 1082):
    for q in range(1, 14):
        t = q / 14; x, y, z = tx + (752 - tx) * t, ty + (y1 - ty) * t, 1.3 - .16 * math.sin(math.pi * t); fine(x, y, x + .2, y + .2, z, z + .04, 'bulb')
        if q % 3 == 0: fine(x + .05, y + .05, x + .15, y + .15, z - .28, z, 'cream'); fine(x - .15, y - .15, x + .35, y + .35, z - .4, z - .28, 'bronze')
# Amul: a red kiosk with a tall red board standing on its roof, at the end of the lane and facing north up it (Yatharth); a grey shed behind it.
hut(714, 1190.5, 723, 1197.5, 1.25, 'kred', 'kred', 0); deck(716, 1189, 721, 1190.5, .5, 1, 'kdark'); deck(714, 1189, 723, 1190.5, 1.25, 2.5, 'kred'); sign(718.5, 1189, 1.875, 'n', 1.45, 1.1, ['Amul', 'ਅਮੂਲ'], '#d8322c', '#ffffff'); hut(720, 1199, 730, 1206, 1, 'steel', 'slab', 0)
for x in (712.5, 723): deck(x, 1186, x + 1.5, 1187.5, 0, .25, 'kblue')
# BoM Express, a kiosk facing the road by Satluj; Bake-o-Mocha, a long glass cafe under a full cream roof, sloping both ways from a ridge along the middle, its door on the east.
hut(638, 863, 649, 872, 1.25, 'lines', 'lines'); deck(639.5, 861.5, 647.5, 863, .5, 1, 'kdark'); deck(638, 860, 649, 863, 1.25, 1.5, 'wood')
n0, m0 = len(decks), len(SIGNS); deck(1108.5, 847, 1144.5, 865, 0, 1.5, 'bakery'); deck(1144.5, 853, 1146, 859, 0, 1.25, 'kdark'); surface('maroon', polys=[R(1145, 849, 1157, 863)])
for q in range(14): fine(1106.5, 845 + q * .75, 1147, 867 - q * .75, 1.5 + q * .07, 1.57 + q * .07, 'cream')   # both slopes of the roof, up to a ridge along the middle
sign(1147.5, 856, 1.62, 'e', 2.1, .3, ['BAKE-O-MOCHA'], '#23262c', '#ff9a3c')
lifted(n0, m0, .1875); base(1107.3, 845.8, 1148.4, 866.2, .1875); stairs(1148.4, 851.5, 860.5, .1875, 2)
# Chai Sutta Bar, from the user's night photo: brown walls of upright slats without windows, a low-pitched red tin roof with a red edge, on a
# concrete base wider than the hut. Open to the south, strung with lights. East of it, tables on paving under the trees.
fine(1911.5, 822.5, 1929, 843.5, 0, .07, 'slab'); fine(1915, 826, 1927.5, 840, .07, .98, 'slat')
for q in range(16): fine(1915 + q * .8, 825.8, 1915.4 + q * .8, 826, .07, .98, 'wood')
for q in range(18): fine(1914.8, 826 + q * .8, 1915, 826.4 + q * .8, .07, .98, 'wood'); fine(1927.5, 826 + q * .8, 1927.7, 826.4 + q * .8, .07, .98, 'wood')
fine(1917, 840, 1925.5, 840.3, .44, .86, 'bulb'); fine(1916.5, 840, 1926, 841.4, .07, .4, 'wood'); fine(1916.3, 840, 1926.2, 841.8, .4, .44, 'slat')
fine(1913.2, 824.2, 1929.3, 842.6, .92, 1.02, 'kred')
for q in range(8): fine(1913.4 + q, 824.4, 1929.1 - q, 842.4, 1.02 + q * .05, 1.07 + q * .05, 'red')
for q in range(7): fine(1914.6 + q, 842.4, 1927.9 - q, 842.5, 1.02 + q * .05, 1.07 + q * .05, 'slat'); fine(1914.6 + q, 824.3, 1927.9 - q, 824.4, 1.02 + q * .05, 1.07 + q * .05, 'slat')
# How far it spreads: Google's 2026 satellite view. Striped paving runs from the hut to a wide court and up to the main path.
for k, q in surface_later: surface(k, polys=q)
# East of SAB (the user's photo from its C wing, and the satellite view for the plan): a wide concrete road, then a car park of yellow bays
# with pointed ends between green strips, a lane straight through it to the east road, and striped kerbs. S turns a spot on the satellite crop into the map.
def S_(x0, y0, x1, y1): return R(1560 + x0 / 2, 820 + y0 / 2, 1560 + x1 / 2, 820 + y1 / 2)
def bay_(x0, y0, x1, y1):
    if x1 - x0 > y1 - y0: m, t = (y0 + y1) / 2, (y1 - y0) * .6; q = [(x0, m), (x0 + t, y0), (x1 - t, y0), (x1, m), (x1 - t, y1), (x0 + t, y1)]
    else: m, t = (x0 + x1) / 2, (x1 - x0) * .6; q = [(m, y0), (x1, y0 + t), (x1, y1 - t), (m, y1), (x0, y1 - t), (x0, y0 + t)]
    return [(1560 + x / 2, 820 + y / 2) for x, y in q]
ground(ROAD, polys=[S_(790, 130, 1040, 545), S_(716, 384, 792, 456)])
ground(LAWN, polys=[S_(*q) for q in ((834, 148, 1032, 182), (866, 190, 1006, 248), (834, 262, 916, 290), (834, 366, 916, 424), (916, 262, 1022, 412), (866, 436, 1008, 494), (834, 503, 1032, 545), (724, 408, 784, 432))])
surface('pcream', polys=[S_(828, 192, 864, 246), S_(828, 437, 864, 494)])
surface('bay', polys=[bay_(*q) for q in ((830, 154, 912, 180), (920, 154, 1008, 180), (872, 190, 1000, 213), (872, 225, 1000, 248), (842, 264, 900, 286), (918, 274, 944, 342), (953, 274, 978, 342), (988, 274, 1014, 342), (918, 346, 944, 412), (953, 346, 978, 412), (988, 346, 1014, 412),
    (838, 400, 904, 423), (874, 436, 998, 458), (874, 470, 998, 493), (842, 504, 924, 528), (928, 504, 1010, 528))])
surface('bay', polys=[bay_(*q) for q in ((455, 820, 512, 843), (546, 820, 598, 843), (722, 820, 778, 843), (790, 820, 846, 843), (852, 820, 918, 843), (924, 820, 974, 843), (15, 862, 112, 889), (120, 862, 194, 889), (202, 862, 276, 889), (284, 862, 360, 889), (438, 860, 518, 884), (542, 860, 598, 884), (850, 860, 888, 884), (896, 860, 1000, 884))])
surface('pcream', polys=[bay_(*q) for q in ((15, 822, 98, 846), (102, 822, 170, 846), (174, 822, 240, 846), (250, 822, 324, 846), (328, 822, 404, 846))])
def kerb(x0, y0, x1, y1):
    n = int(max(abs(x1 - x0), abs(y1 - y0)) // 3)
    for q in range(n): x, y = x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n; fine(x, y, x + (3 if x1 != x0 else .6), y + (3 if y1 != y0 else .6), 0, .07, 'lines' if q % 2 else 'kdark')
kerb(1977, 1032, 2076, 1032); kerb(1995, 1037.4, 2076, 1037.4); kerb(2077, 894, 2077, 1030); kerb(2077, 1040, 2077, 1092); kerb(2094, 894, 2094, 1200); kerb(1973.4, 1000, 1973.4, 1030); kerb(1973.4, 1068, 1973.4, 1092); kerb(1922, 1024, 1952, 1024); kerb(1922, 1035.4, 1952, 1035.4)
for q in range(8):   # the yellow folding gate across the end of the drive
    y = 1024.6 + q * 1.35; fine(1953, y, 1953.2, y + .15, 0, .36, 'kyellow')
    for t in range(4): fine(1953, y + t * .34, 1953.2, y + t * .34 + .34, .06 + t * .07, .1 + t * .07, 'kyellow'); fine(1953, y + t * .34, 1953.2, y + t * .34 + .34, .31 - t * .07, .35 - t * .07, 'kyellow')
surface('strips', polys=[R(1931, 826, 2038, 850), R(1951, 778, 1998, 803), R(1969, 778, 1998, 850), R(1908, 842, 1935, 852)])
def marble(x, y):   # a round white marble table on the lawn, with three stone stools
    fine(x - .35, y - .35, x + .35, y + .35, 0, .22, 'slab')
    for a, b in ((1.4, .55), (1.15, 1), (.75, 1.3)): fine(x - a, y - b, x + a, y + b, .22, .26, 'lines')
    for u, v in ((-2.1, .3), (1.7, -1), (.4, 1.9)): fine(x + u, y + v, x + u + .8, y + v + .8, 0, .14, 'slab')
for x, y in ((1899, 829), (1903, 840), (1935, 818), (1943, 813)): marble(x, y)
for x, y, k in ((1938, 832, 'cream'), (1948, 841, 'maroon'), (1956, 831, 'cream'), (1966, 842, 'maroon'), (1978, 831, 'cream'), (1990, 841, 'maroon'), (1976, 813, 'maroon'), (1990, 819, 'cream'), (1963, 791, 'maroon'), (2006, 834, 'cream'), (2020, 842, 'maroon')): table(x, y, k)
for x0, y0, x1, y1 in ((1929, 841, 1962, 847), (1962, 847, 1997, 847), (1997, 810, 1997, 847), (1968, 810, 1997, 810), (1929, 826, 1968, 810)):
    for q in range(15): t = q / 14; x, y, z = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1.05 - .22 * math.sin(math.pi * t); fine(x, y, x + .5, y + .5, z, z + .08, 'bulb')
for x, y in ((1962, 847), (1997, 847), (1997, 810), (1968, 810)): fine(x, y, x + .5, y + .5, 0, 1.12, 'steel')
hut(1283, 40, 1295, 49, 1.5, 'wood', 'kgreen')   # Cafe Backyard has no picture yet
# White four-panel roofs on posts: where Google's 2026 imagery shows them. The hostels' own cycles stand in the open (Yatharth), in long
# rows by the entrances. Chintpurni's rows, on its north and east, are a guess.
# Each stands on a concrete floor a little above the grass; the one by Burger House is much higher, with a ramp up to it (Yatharth).
def shelter(x, y, up=False, lift=.1, ramp=False):
    w, h = (15, 26) if up else (26, 15); a, b = x - w / 2, y - h / 2; fine(a - .6, b - .6, a + w + .6, b + h + .6, 0, lift, 'misc2')
    if ramp:
        for q in range(16): fine(x - 2.4, b + h + .6 + q * .75, x + 2.4, b + h + 1.35 + q * .75, 0, lift * (1 - (q + .5) / 16), 'misc2')
    for p in (0, 1):
        for q in (0, 1): fine(a + p * (w / 2 + .75), b + q * (h / 2 + .75), a + w / 2 - .75 + p * (w / 2 + .75), b + h / 2 - .75 + q * (h / 2 + .75), .9 + lift, 1 + lift, 'lines')
        for q in (0, 1): fine(a + p * (w - .5), b + q * (h - .5), a + p * (w - .5) + .5, b + q * (h - .5) + .5, lift, .9 + lift, 'kdark')
for x, y, up in ((721.5, 884.5, 0), (649.5, 901, 0), (594, 1027, 0), (841, 937, 1), (1147.5, 890.5, 0), (1194, 890, 0)): shelter(x, y, up, *((.36, True) if x == 841 else ()))
def cycles(x0, y0, x1, y1):   # a row of parked cycles from one end to the other: two wheels, a frame and a seat each
    up = y1 - y0 > x1 - x0; n = int(max(x1 - x0, y1 - y0) // 1.5)
    for q in range(n):   # 1.7 m long, 1 m tall
        x, y = (x0, y0 + q * 1.5) if up else (x0 + q * 1.5, y0); k = ('kblue', 'kdark', 'kred', 'kdark', 'steel', 'kgreen', 'kdark', 'kyellow')[(q * 5 + int(x0)) % 8]
        if hgt[int((y - Y0) // C), int((x - X0) // C)] or hgt[int((y + (1 if up else 3) - Y0) // C), int((x + (3 if up else 1) - X0) // C)]: continue
        f = (lambda a, b, w, lo, hi, k: fine(x + a, y - w, x + b, y + w, lo, hi, k)) if up else (lambda a, b, w, lo, hi, k: fine(x - w, y + a, x + w, y + b, lo, hi, k))
        f(0, 1.25, .1, 0, .2, 'kdark'); f(2.1, 3.35, .1, 0, .2, 'kdark'); f(.8, 2.6, .1, .16, .26, k); f(.9, 1.4, .2, .26, .32, 'kdark'); f(2.4, 2.65, .45, .28, .34, 'kdark')
surface('slab', polys=[R(546, 1096, 566, 1122)]); surface('slab', polys=[[(352, 1101), (408, 1107), (406, 1121), (352, 1120)]])
# Satluj, Beas and Chenab keep theirs across the road: a long paved strip each, two rows deep (Yatharth, and Google's 2026 imagery).
for x0, x1, y in ((586, 702, 542), (270, 376, 599), (105, 247, 599)):
    surface('slab', polys=[R(x0, y, x1, y + 13)])
    for r_ in (0, 1):
        for g in range(int(x0) + 2, int(x1) - 12, 14): cycles(g, y + 1.4 + r_ * 6.2, g + (9 if (g * 7 + r_ * 5) % 3 else 5), y + 1.4 + r_ * 6.2)
for q in ((640, 911, 704, 911), (721, 926, 721, 958), (721, 981, 721, 1012)): cycles(*q)
# Brahmaputra's rows run along its slanting east walls (Yatharth), each cycle square to the wall and drawn in short steps.
def slant(p0, p1, away):   # p0 to p1 is the wall; the row stands that far out from it
    p0, p1 = np.array(p0, float), np.array(p1, float); L_ = np.linalg.norm(p1 - p0); u = (p1 - p0) / L_; o = np.array([-u[1], u[0]]); o = o if o[0] > 0 else -o
    for q in range(int(L_ // 1.6)):
        c = p0 + u * (q * 1.6 + .8) + o * away; k = ('kblue', 'kdark', 'kred', 'kdark', 'steel', 'kgreen', 'kdark', 'kyellow')[(q * 5 + int(away)) % 8]
        if any(hgt[row(v[1]), col(v[0])] for v in (c, c + o * 3.4)): continue
        for a, b, n_, w, lo, hi, kk in ((0, 1.25, 2, .12, 0, .2, 'kdark'), (2.1, 3.35, 2, .12, 0, .2, 'kdark'), (.8, 2.6, 3, .12, .16, .26, k), (.9, 1.4, 1, .2, .26, .32, 'kdark'), (2.4, 2.65, 1, .4, .28, .34, 'kdark')):
            for i in range(n_):
                e0, e1 = c + o * (a + (b - a) * i / n_), c + o * (a + (b - a) * (i + 1) / n_); fine(min(e0[0], e1[0]) - w, min(e0[1], e1[1]) - w, max(e0[0], e1[0]) + w, max(e0[1], e1[1]) + w, lo, hi, kk)
for away in (8, 19): slant((399, 1040), (374, 1081.7), away); slant((351, 1126.3), (323, 1175.7), away)
# Chintpurni's entrance, on the side facing the Hostel Courts: a yellow column, a maroon strip over the whole ground floor, and at the
# south end a strip of yellow, blue and red bands. The windows are framed blue below and tan above.
Z = .5; deck(719, 921, 723.5, 1017, 2, 2.25, 'maroon'); deck(718, 965, 720.5, 974, 0, 2, 'door'); deck(719, 958, 725, 964, 0, 6.5, 'kyellow')
for q in range(3): fine(720.5, 964.5, 723 - q * .8, 974.5, q * .05, (q + 1) * .05, 'slab')   # steps up to the glass doors, and the red fire box beside them (the user's photo; three storeys, not four)
fine(719.6, 976, 720.6, 977, .3, .65, 'kred')
for n in range(6): deck(719, 1008, 720.5, 1014, n + .25, n + .75, ('kyellow', 'kblue', 'kred')[n % 3])
deck(719, 1003.5, 720.5, 1006.5, .25, 5.75, 'kyellow')
for y in (921, 990, 1015.5): deck(722, y, 723.5, y + 1.5, 0, 2, 'steel')
Z = 1; ground(PATH, polys=[R(719, 964, 750, 975)])
# Ways in from the north, so you walk south to enter (Yatharth): a canopy on posts, a dark doorway and a paved way to it.
def way_in(x, y, w, road, h=1.25, out=9):
    deck(x - w / 2, y - out, x + w / 2, y + 2, h, h + .25, 'lines'); 
    if out > 6: deck(x - w / 2 + 3, y - 1.5, x + w / 2 - 3, y + 4, 0, h - .25, 'kdark')
    for q in (x - w / 2, x + w / 2 - 1.5): deck(q, y - out, q + 1.5, y - out + 1.5, 0, h, 'steel')
    ground(PATH, polys=[R(x - w / 2 + 1, road, x + w / 2 - 1, y - 1)])
for x, y, w, road in ((1070, 679, 26, 664), (1240, 724, 26, 710), (1826, 717, 26, 702), (2010, 666, 26, 650)): way_in(x, y, w, road)      # Chemistry, Mechanical, Electrical, CS
hole([R(652, 632, 704, 676)], PLAZA)
hole([R(346, 664, 412, 698), R(130, 662, 186, 698)], PLAZA)
CLEAR = []   # see-through sheets, drawn after everything solid
# Chenab, Beas and Satluj: a gate between the two wings on the north, then a paved forecourt up to the round common block.
# The front is a plain white wall one storey high with a doorway and barred windows, after the 2024 campus tour (YouTube HvesOdK6T34, 5:15 and
# 5:38). The doorway and the round block's own door stand on the middle of that block (Yatharth: the entrances line up).
for x0, x1, y, end, m in ((130, 188, 664, 698, 160), (346, 414, 666, 698, 393), (652, 708, 648, 676, 681)):
    ground(PLAZA, polys=[R(x0, y, x1, end)])
    for a, b in ((x0, m - 4.5), (m + 4.5, x1)):
        fine(a, y, b, y + 1.6, 0, 1, 'cream'); n = int((b - a) // 9)
        for q in range(n):
            v = a + (b - a) * (q + .5) / n; fine(v - 1.7, y - .2, v + 1.7, y, .42, .74, 'kdark')
            for g in range(5): fine(v - 1.5 + g * .7, y - .4, v - 1.3 + g * .7, y - .2, .42, .74, 'cream')
    fine(m - 4.5, y, m + 4.5, y + 1.6, .8, 1, 'cream'); fine(m - 5.6, y - .8, m - 4.3, y + 2.2, 0, 1.08, 'cream'); fine(m + 4.3, y - .8, m + 5.6, y + 2.2, 0, 1.08, 'cream'); fine(m - 5.6, y - .8, m + 5.6, y + 2.2, 1.08, 1.16, 'cream')
    fine(m - 3.6, end - 5.4, m + 3.6, end + 4, 0, .74, 'kdark'); fine(m - 4.6, end - 6, m + 4.6, end + 4, .74, .84, 'cream')   # the round block's door
    ground(PATH, polys=[R(m - 6, 636, m + 6, y)]); ground(PATH, polys=[R(m - 7, y, m + 7, end + 4)])
    # Yatharth: both courts beside the walkway have a translucent shed. Its height and frame are guesses; Beas's shows blue-grey from above.
    for a, b in ((x0 + 1, m - 7.5), (m + 7.5, x1 - 1)):
        t, e = y + 4, end; CLEAR.append([a, t, b, e, 1.4, 1.43]); n = round((e - t) / 7)
        for q in range(n + 1): v = t + (e - t - .5) * q / n; fine(a, v, b, v + .5, 1.32, 1.39, 'steel')
        for q in (a, b - .5): fine(q, t + .6, q + .5, e - .6, 1.26, 1.33, 'steel')
        for q in range(0, n + 1, 2): v = t + (e - t - .8) * q / n; g = b - .8 if a < m - 8 else a; fine(g, v, g + .8, v + .8, 0, 1.26, 'steel')
# Rose Garden benches, the Fest Ground stage, the Kids Play Area
for x, y in ((1035, 938), (1105, 938), (1175, 938), (1220, 958), (1246, 1004), (1268, 1050), (1200, 1070), (1130, 1072), (1088, 1020), (1000, 1022)): (fine(x - 3.6, y - 1.6, x + 3.6, y + 3.4, 0, .0625, 'slab'), fine(x - 1.8, y, x + 1.8, y + .9, .12, .16, 'wood'), fine(x - 1.8, y - .2, x + 1.8, y, .12, .3, 'wood'), fine(x - 1.5, y, x - 1.2, y + .9, 0, .12, 'kdark'), fine(x + 1.2, y, x + 1.5, y + .9, 0, .12, 'kdark'))
surface('pitch', circles=[(1155, 445, 74)])
# The stage is a permanent concrete one on the east side, 38 by 11 m, facing west over the ground. Yatharth marked where on a screenshot; the
# flags in it gave the spot. Its height is from videos of the November 2026 fest, the panels, steps and ramp are guesses. Lights and screens are hired.
SH = .46875; fine(1193, 412, 1215, 486, 0, SH - .06, 'concrete'); fine(1192.4, 411.4, 1215.6, 486.6, SH - .06, SH, 'slab'); fine(1194.5, 413.5, 1213.5, 484.5, SH, SH + .012, 'dstone'); stand(1192.4, 411.4, 1215.6, 486.6, SH)
for q in range(12): fine(1192.6, 413 + q * 6.05, 1193, 418.4 + q * 6.05, .06, SH - .11, 'dstone')   # sunk panels along the front
for y, d in ((411.4, -1), (486.6, 1)):   # steps at both ends, with a rail
    for q in range(5): a, b = sorted((y + d * q * .9, y + d * (q + 1) * .9)); z = SH * (5 - q) / 6; fine(1195, a, 1203, b, 0, z, 'slab'); stand(1195, a, 1203, b, z); fine(1203, a, 1203.3, b, z + .28, z + .32, 'steel'); fine(1203, a, 1203.3, a + .3, 0, z + .3, 'steel')
for q in range(16): fine(1215.6 + q * .95, 442, 1216.55 + q * .95, 456, 0, SH * (1 - (q + .5) / 16), 'concrete')   # the loading ramp behind
Z = 1
for n in range(28): a = n * math.pi / 14; x, y = 1155 + 146 * math.cos(a), 445 + 78 * math.sin(a); fine(x, y, x + .3, y + .3, 0, 1.2, 'kdark'); fine(x + .3, y, x + 2.3, y + .2, .75, 1.15, ('kred', 'kyellow', 'kgreen', 'lines')[n % 4])
Z = .35; surface('pitch', circles=[(2185, 606, 28), (2215, 606, 28)])
for x in (2168, 2189): deck(x, 604, x + 1.5, 606, 0, 3, 'kdark')
deck(2168, 604, 2190, 606, 3, 3.25, 'kred')
for x in (2174, 2183): deck(x, 604, x + 3, 606, .75, 1, 'kblue')
deck(2204, 590, 2211, 597, 0, 2.5, 'kyellow')
for n in range(5): deck(2211 + n * 3, 591, 2214 + n * 3, 596, 2 - n * .5, 2.5 - n * .5, 'kgreen')
deck(2225, 614, 2235, 624, .25, .5, 'kred'); deck(2196, 621, 2214, 623, .5, .75, 'kblue')

Z = 1   # The institute's logo wheel in the garden outside the gate, the round common blocks between the wings of the three boys' hostels,
# the paved way into the Super Academic Block, and the bicycles by the cycle shop.
surface('slab', circles=[(1543, 122, 26)])
for r, lo, hi, k in ((19, .25, .75, 'kdark'), (14, .75, 1, 'steel'), (11, 1, 1.25, 'kdark')):
    for y in range(-r, r, 2): w = math.sqrt(r * r - (y + 1) ** 2); deck(1543 - w, 122 + y, 1543 + w, 124 + y, lo, hi, k)
for n in range(8):
    for t in range(2, 11): a = n * math.pi / 4; deck(1542 + t * math.cos(a), 121 + t * math.sin(a), 1544 + t * math.cos(a), 123 + t * math.sin(a), 1.25, 1.5, 'lines')
for i, x, y in (('chenab', 160, 712), ('beas', 393, 716), ('beas', 394, 738), ('satluj', 681, 692), ('satluj', 681, 714)):   # flat-topped drums with bands of glass, not domes
    m = (cover(circles=[(x, y, 19)]) > .5); mat[m] = 16 + kind('drum', i, pl[i][1]); hgt[m] = 3
surface('brick', polys=[R(1756, 892, 1786, 917)])
for n, y in enumerate((431, 438, 445)): fine(872, y, 875.4, y + .4, .16, .3, ('kred', 'kblue', 'kred')[n]); fine(872, y, 873.2, y + .3, 0, .2, 'kdark'); fine(874.2, y, 875.4, y + .3, 0, .2, 'kdark')

# Paving, as the campus tours show it: red and grey zigzags by the departments, cream with red ones at the Lecture Halls, grey slabs with
# small red crosses by the hostels and messes, pale slabs crossed by brick bands on the main walks, and striped courts.
at = lambda x0, y0, x1, y1: cover(polys=[R(x0, y0, x1, y1)]) > .5
flat = hgt == 0
for k, m in (('pcream', at(1235, 865, 1320, 950) & np.isin(mat, (PLAZA, PATH))), ('strips', at(1060, 864, 1235, 900) & np.isin(mat, (PLAZA, PATH))), ('pzig', at(985, 640, 2110, 880) & (mat == PATH)), ('pcross', at(110, 560, 985, 1420) & (mat == PATH)), ('pband', at(985, 60, 2110, 640) & (mat == PATH))): mat[m & flat] = 16 + kind(k)
# The road past Nescafe climbs to the hostels' avenue (the user's photo): pale concrete between striped kerbs, up to a raised crossing, from
# where the avenue comes down again on both sides. RISE is where a walker stands higher: x0, z0, x1, z1 and the height, in blocks.
RISE = []; mat[at(826, 571, 838, 896) & flat] = ROAD
def rise(x0, y0, x1, y1, k): fine(x0, y0, x1, y1, 0, k / 32, 'concrete'); RISE.append([round((x0 - X0) / C, 2), round((y0 - Y0) / C, 2), round((x1 - X0) / C, 2), round((y1 - Y0) / C, 2), round(k / 32, 3)])
for q in range(10): rise(826, 641 - (q + 1) * 7, 838, 641 - q * 7, q + 1); rise(816 - (q + 1) * 9, 557.5, 816 - q * 9, 571, 10 - q); rise(848 + q * 9, 557, 848 + (q + 1) * 9, 570, 10 - q)
rise(816, 557, 848, 571, 10)
for x0, y0, x1, y1, h in STAND: RISE.append([round((x0 - X0) / C, 2), round((y0 - Y0) / C, 2), round((x1 - X0) / C, 2), round((y1 - Y0) / C, 2), round(h, 3)])
for q in range(108):
    y = 571 + q * 3; h = max(0, min(10, math.ceil((641 - y) / 7))) / 32; k = 'lines' if q % 2 else 'kdark'
    for x in (825.4, 838):
        if not (704 < y < 720 and x < 830 or 824 < y < 862): fine(x, y, x + .6, y + 3, 0, h + .06, k)
for q in range(16): fine(784 + q * 6, 556.2, 787 + q * 6, 556.9, 0, max(0, 10 - math.ceil(max(0, 816 - 784 - q * 6, 784 + q * 6 - 845) / 9)) / 32 + .06, 'lines' if q % 2 else 'kdark')
# The garden between Burger House and Chintpurni (the user's photo): an open lawn, with a row of trees and low shrubs along the path by
# Chintpurni's fence, big round ones to the south and young ones to the north.
garden = []
for q, r in enumerate((10, 10, 7, 10, 7, 5, 5)):
    y = 1034 - q * 11; e = max([c for c in range(col(770), col(822)) if mat[row(y), c] == PATH] or [col(800)]); x = X0 + (e + 1) * C + 7; garden.append((x, y, r))
    for t in range(4): fine(x - 5 + t * 1.3, y - 5 + t * 2.4, x - 3.6 + t * 1.3, y - 3.2 + t * 2.4, 0, .1 + .05 * ((q + t) % 3), 'hedge')
# From the Lecture Halls to the Auditorium (the user's photo): grey stone slabs with a band of small cobbles every couple of metres, young
# trees down both sides, and strings of yellow lights from tree to tree above it. The blue ones in the photo are only for the fest.
m = at(1322, 872, 1478, 1004) & (mat == PATH) & flat; mat[m] = 16 + kind('pstone'); m &= at(1408, 922, 1458, 944); mat[m] = 16 + kind('pstoneh')
WALK = [((1386, 884), (1411, 926), 1), ((1418, 933), (1455, 933), 1), ((1463, 886), (1463, 926), 1), ((1463, 944), (1463, 1000), 0)]; walk_trees = []
for (x0, y0), (x1, y1), lit in WALK:
    n = math.hypot(x1 - x0, y1 - y0); u, v = (x1 - x0) / n, (y1 - y0) / n
    for q in range(int(n // 13) + 1): side = 14 if q % 2 else -14; walk_trees.append((x0 + u * q * 13 - v * side, y0 + v * q * 13 + u * side, 5))
    for q in range(int(n // 5) if lit else 0):
        cx, cy = x0 + u * (q * 5 + 2), y0 + v * (q * 5 + 2)
        for t in range(9): e = (t - 4) * 2.1; z = 1.16 + .02 * (t - 4) ** 2; fine(cx - v * e - .1, cy + u * e - .1, cx - v * e + .1, cy + u * e + .1, z, z + .045, 'bulb')
m = (cover(circles=[(RX, RY, 12.4)], polys=[R(1290, 893, 1308, 911), [(1289, 896), (1293, 909), (1286, 915), (1279, 904)]]) > .3) & (hgt == 0); mat[m] = 16 + kind('slab')   # the Lecture Hall circle's floor: grey tiles
# Fences. The campus wall follows the boundary OpenStreetMap has for the institute; the hostels' are wire on thin dark posts, as in the
# campus tours: one round Chintpurni that takes in the courts beside it (Yatharth). They open wherever a way crosses.
def along(pts, step):   # points every so often along a line, with the direction there
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0)
        for q in range(max(1, round(L / step))): t = q / max(1, round(L / step)); yield x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
def clear(x, y, pad=0):
    i, j = col(x), row(y)
    return pad < i < NX - 1 - pad and pad < j < NY - 1 - pad and not hgt[j, i] and mat[j, i] not in (ROAD, PATH)
FENCED = set()   # cells a fence stands on, so that walks go round by the gate
def barrier(pts, lo, hi, k, w, post=None, gaps=()):
    off = 0; n_ = 0; shut = []
    for a, b in zip(pts, pts[1:]):
        a, b = np.array(a, float), np.array(b, float); d = np.abs(b - a); L = np.linalg.norm(b - a); n = max(1, int(np.ceil(max(L / 6, d.min() / .75))))
        run = None
        for q in range(n + 1):
            p0, p1 = a + (b - a) * q / n, a + (b - a) * min(n, q + 1) / n; c = (p0 + p1) / 2; ok = q < n and clear(*c) and not any(math.hypot(c[0] - x, c[1] - y) < r for x, y, r in gaps); n_ += 1; off += q < n and not ok
            if ok: shut.append((col(c[0]), row(c[1])))
            flat_ = run is not None and ok and (abs(p1 - run[0]).min() < .1)
            if run is not None and not flat_:
                for z0, z1 in zip(lo, hi): fine(min(run[0][0], run[1][0]) - w, min(run[0][1], run[1][1]) - w, max(run[0][0], run[1][0]) + w, max(run[0][1], run[1][1]) + w, z0, z1, k)
                run = None
            if ok: run = (run[0], p1) if run is not None else (p0, p1)
    if post:
        for x, y in along(pts, post[0]):
            if clear(x, y) and not any(math.hypot(x - g[0], y - g[1]) < g[2] for g in gaps): fine(x - post[1], y - post[1], x + post[1], y + post[1], 0, post[2], post[3])
    FENCED.update(j * NX + i for i, j in shut)
    print('fence', k, 'pieces', n_, 'open', off)
barrier([(343, 1535), (-258, 1241), (-536, 1087), (-959, 393), (-611, 427), (-637, 548), (-286, 561), (-282, 596), (352, 596), (372, 590), (428, 536), (636, 533), (635, 403), (915, 405), (958, 38), (1313, 102), (1390, 98), (1455, 196)], (0,), (.7,), 'slab', .3)   # up to the gate's towers; how it meets them is a guess
barrier([(1631, 196), (1700, 78), (1788, 72), (1787, 58), (2476, 36), (2790, 10), (2966, 21), (3036, 963), (3046, 1443), (3060, 1937), (2159, 1927), (2163, 2555), (2146, 2845), (1893, 2817), (1335, 2159), (1179, 2015), (343, 1535)], (0,), (.7,), 'slab', .3)
# Brahmaputra's back is a solid wall from the tip of its upper arm to the tip of its lower one, two storeys high,
# so nobody gets out that way (Yatharth, who says it is tall; the height is a guess; the
# satellite view shows it with its shadow). It runs into both buildings, and the loop road outside it is open.
(ax, ay), (bx, by) = (338, 1015), (300, 1081); n = 88
mat[at(300, 1028, 336, 1062) & (mat == 16 + kind('pcross'))] = LAWN   # the traced path went straight through it
for q in range(n):
    x0, y0, x1, y1 = ax + (bx - ax) * q / n, ay + (by - ay) * q / n, ax + (bx - ax) * (q + 1) / n, ay + (by - ay) * (q + 1) / n
    fine(x1 - .35, y0, x0 + .35, y1, 0, 2, 'misc2'); fine(x1 - .55, y0, x0 + .55, y1, 2, 2.0625, 'slab'); FENCED.add(row((y0 + y1) / 2) * NX + col((x0 + x1) / 2))
for q in range(42): FENCED.add(row(1093 + q * .5) * NX + col(293))   # the jaali behind the tin
barrier([(611, 909.8), (800, 909.8), (800, 1026), (611, 1026), (611, 909.8)], (.18, .36, .54), (.21, .39, .57), 'kdark', .1, (6, .2, .62, 'kdark'), ((738, 1026, 7),))
# Chintpurni's big gate, at the foot of the lane between the hostel and its courts, facing the Cafeteria; the girls come out of the
# reception in the middle of the east side and down that lane (Yatharth).
for x in (729.5, 745): fine(x, 1025, x + 1.5, 1027, 0, 1, 'misc2')
fine(729.5, 1025.4, 746.5, 1026.6, 1, 1.12, 'maroon')
for x, y in ((731, 1026.6), (744.6, 1026.6)):
    for h in (.08, .4, .72): fine(x, y, x + .3, y + 6, h, h + .05, 'kdark')
    for q in range(7): fine(x, y + q, x + .3, y + q + .2, .05, .8, 'kdark')
m = (cover(polys=[R(721, 963, 736, 976)]) > .4) & (hgt == 0); mat[m] = 16 + kind('slab')
# Road lamps: a post every 30 m or so, on alternate sides. Map 1 doesn't mark lamps, so the spacing is ours, not surveyed.
lamps, Z = [], 1
for n, k, w, p in geo.ROADS:
    if k not in ('road', 'lane'): continue
    run, side = 30, 1
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        L = math.hypot(x1 - x0, y1 - y0) or 1; u, v = (x1 - x0) / L, (y1 - y0) / L
        while run < L:
            x, y = x0 + u * run - v * side * (w / 2 + 3), y0 + v * run + u * side * (w / 2 + 3); run += 60; side = -side; i, j = int((x - X0) / C), int((y - Y0) / C)
            if not (2 < i < NX - 3 and 2 < j < NY - 3) or hgt[j - 1:j + 2, i - 1:i + 2].max() or mat[j, i] in (ROAD, PATH) or any(math.hypot(x - a, y - b) < 38 for a, b in lamps) or any(math.hypot((x - X0) / C - q[0], (y - Y0) / C - q[2]) < 8 for q in SIGNS): continue   # never in front of a sign
            lamps.append((x, y)); fine(x - .25, y - .25, x + .25, y + .25, 0, 1.95, 'steel'); fine(x - .5, y - .5, x + .5, y + .5, 1.9, 1.98, 'cream'); fine(x - 1.1, y - 1.1, x + 1.1, y + 1.1, 1.98, 2.05, 'kdark')
        run -= L
print('lamps', len(lamps))
if FINE: np.savez_compressed(FINE, mat=mat, hgt=hgt, names=np.array(names, object)); sys.exit()
trees = []
block = np.zeros((NY, NX), bool)   # no tree grows through a stall, a car or a pitch
for d in decks:
    if d[6] != kind('bulb') and not (d[6] == kind('hedge') and d[5] <= 1): block[max(0, int(d[1] // 4) - 1):int(d[3] // 4) + 2, max(0, int(d[0] // 4) - 1):int(d[2] // 4) + 2] = True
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
for x, y, r in garden + walk_trees + json.load(open('trees.json')) + stand + wood:
    i, j = int((x - X0) // C), int((y - Y0) // C)
    if math.hypot(i - spiral[0], j - spiral[1]) < 11: continue
    if ((x - 1543) / 125) ** 2 + ((y - 90) / 78) ** 2 < 1 or 1478 < x < 1620 and 405 < y < 500 or 1425 < x < 1661 and 145 < y < 290 or math.hypot(x - 1543, y - 122) < 34 or 1488 < x < 1618 and 872 < y < 910 or 1518 < x < 1580 and 640 < y < 742: continue   # the gate, its two roads and the logo stay in view, and so do the porches of Admin and the Auditorium
    if not (1 <= i < NX - 1 and 1 <= j < NY - 1) or mat[j, i] not in soft or block[j, i] or taken[j - 1:j + 2, i - 1:i + 2].any() or hgt[j - 1:j + 2, i - 1:i + 2].max(): continue
    taken[j, i] = True; trees.append((i, j, 0 if r < 6 else 1 if r < 9 else 2))
def rle(a):
    out = []; a = a.ravel()
    for v in a:
        if out and out[-2] == v: out[-1] += 1
        else: out += [int(v), 1]
    return out
NORTH = dict(chem=(1070, 672), me=(1240, 716), ee=(1826, 709), cse=(2010, 658), chenab=(160, 655), beas=(393, 655), satluj=(681, 640), aud=(1513, 898), lib=(1610, 1056))   # where a walk to the place ends
cell = lambda x, y: [round((x - X0) / C, 1), round((y - Y0) / C, 1)]
places = {p[0]: [p[1]] + cell(p[4], p[5]) + cell(*NORTH.get(p[0], (p[6], p[7]))) + [p[8], p[9] or p[1]] for p in pl.values() if X0 < p[6] < X1 and Y0 < p[7] < Y1 and X0 < p[4] < X1 and Y0 < p[5] < Y1}
assert fine_run.wait() == 0, 'the fine layout failed'
F2 = np.load(tmp, allow_pickle=True); os.remove(tmp); at_ = {}
for n, k in enumerate(list(F2['names'])): k = list(k); assert k in names, ('only in the fine layout', k); at_[16 + n] = 16 + names.index(k)
mat2 = np.vectorize(lambda v: at_.get(v, v))(F2['mat']).astype(int); hgt2 = F2['hgt'].astype(int); print('fine', mat2.shape)
far_ = np.isin(mat, [16 + n for n, k in enumerate(names) if k[0] in ('crop0', 'crop1', 'crop2', 'earth', 'wild', 'river')]) & (hgt == 0); far_ = cv2.erode(far_.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # open farmland gains nothing from smaller cells
up2 = lambda a: a.repeat(2, 0).repeat(2, 1)
mat2 = np.where(up2(far_), up2(mat), mat2); hgt2 = np.where(up2(far_), 0, hgt2)
# Two different surfaces in exactly the same plane flicker, because the graphics card keeps swapping between them. Wherever two boxes, or a
# box and a building, share a plane and overlap in it, the later box is made a tenth of a metre larger on that side until none are left.
def apart(boxes, ground=None):
    B = np.array([[round(v * 8) for v in d[:6]] + [d[6]] for d in boxes]); F = ((2, 1, 1, 3, 4, 5), (0, -1, 1, 3, 4, 5), (3, 1, 0, 2, 4, 5), (1, -1, 0, 2, 4, 5), (5, 1, 0, 2, 1, 3), (4, -1, 0, 2, 1, 3)); first = None; was = B.copy(); new = np.ones(len(B), bool)   # after the first round only boxes that moved can clash again
    for turn in range(12):
        grow = set()
        for f, (at_, way, a0, a1, b0, b1) in enumerate(F):
            order = np.argsort(B[:, at_], kind='stable'); v = B[order, at_]; cuts = np.flatnonzero(np.diff(v)) + 1
            for g in np.split(order, cuts):
                if len(g) < 2 or not new[g].any() or (f == 5 and B[g[0], at_] == 0): continue
                G = B[g]
                for s_ in range(0, len(g), 400):   # each against the ones before it
                    P_ = G[s_:s_ + 400, None]; hit = (np.minimum(P_[..., a1], G[None, :, a1]) > np.maximum(P_[..., a0], G[None, :, a0])) & (np.minimum(P_[..., b1], G[None, :, b1]) > np.maximum(P_[..., b0], G[None, :, b0])) & (P_[..., 6] != G[None, :, 6]) & (g[s_:s_ + 400, None] > g[None])
                    grow |= {(int(k), f) for k in g[s_:s_ + 400][hit.any(1)]}
        if ground is not None:
            m2, h2 = ground
            for k in np.flatnonzero(new):
                x0, z0, x1, z1, lo, hi, kd = [int(v) for v in B[k]]
                i0, i1, j0, j1 = max(0, x0 // 16), min(m2.shape[1], -(-x1 // 16)), max(0, z0 // 16), min(m2.shape[0], -(-z1 // 16))
                if hi % 32 == 0 and hi and ((h2[j0:j1, i0:i1] * 32 == hi) & (m2[j0:j1, i0:i1] != 16 + kd)).any(): grow.add((k, 4))
                for f, c, step in ((0, x1, -1), (1, x0, 0), (2, z1, -1), (3, z0, 0)):
                    if c % 16: continue
                    q = c // 16 + step; o_ = q + (1 if step else -1); n_ = m2.shape[1] if f < 2 else m2.shape[0]
                    if not (0 <= q < n_ and 0 <= o_ < n_): continue
                    a_, b_, w_ = (h2[j0:j1, q], h2[j0:j1, o_], m2[j0:j1, q]) if f < 2 else (h2[q, i0:i1], h2[o_, i0:i1], m2[q, i0:i1])
                    if ((np.minimum(a_ * 32, hi) > np.maximum(b_ * 32, lo)) & (w_ != 16 + kd)).any(): grow.add((k, f))
        if first is None: first = len(grow)
        if not grow: break
        new[:] = False
        for k, f in grow: B[k, F[f][0]] += F[f][1]; new[k] = True
    if grow: print('STUCK', [(names[was[k][6]][0], [round(v / 32, 2) for v in was[k][:6]], f) for k, f in sorted(grow)][:8])
    print('surfaces sharing a plane:', first, 'left', len(grow), 'after', turn, 'rounds; most moved', int(np.abs(B - was).max()) if len(B) else 0, {names[k][0] for k in B[np.abs(B - was).max(1) > 3][:, 6]} if len(B) else ''); return [[v / 8 if v % 8 else int(v // 8) for v in d[:6]] + [int(d[6])] for d in B]
# The low wall round the flat roofs, 70 cm high, only on the buildings a daylight drone video shows it on: the three boys' hostels, the four
# department blocks, Admin and the faculty flats beside CS (filmed while SAB was being built, so its colours are old). The others stay plain.
def parapet(ids, k, rail=False):
    own = np.isin(mat2, [16 + n for n, q in enumerate(names) if ids(q)]) & (hgt2 > 0); H_ = np.pad(hgt2, 1); n_ = 0
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        edge_ = own & (H_[1 + dy:H_.shape[0] - 1 + dy, 1 + dx:H_.shape[1] - 1 + dx] < hgt2); E, H = (edge_.T, hgt2.T) if dx else (edge_, hgt2)
        for r_ in np.flatnonzero(E.any(1)):
            c = 0; line = E[r_]
            while c < len(line):
                if not line[c]: c += 1; continue
                e = c
                while e < len(line) and line[e] and H[r_, e] == H[r_, c]: e += 1
                far = r_ * 2 + 2 if dx + dy > 0 else r_ * 2; lo, hi = (far - .375, far + .125) if dx + dy > 0 else (far - .125, far + .375); h = int(H[r_, c]) * 4
                if rail:   # a thin rail on posts, a metre high
                    m_ = far - .5 if dx + dy > 0 else far + .5; bars = [(c * 2, e * 2, h + 1.125, h + 1.25)] + [(v, v + .125, h, h + 1.125) for v in range(c * 2, e * 2, 4)]
                    for a_, b_, l_, t_ in bars: decks.append([m_, a_, m_ + .125, b_, l_, t_, kind(k)] if dx else [a_, m_, b_, m_ + .125, l_, t_, kind(k)])
                else: decks.append([lo, c * 2 - .125, hi, e * 2 + .125, h - .125, h + .875, kind(k)] if dx else [c * 2 - .125, lo, e * 2 + .125, hi, h - .125, h + .875, kind(k)])
                c = e; n_ += 1
    print('parapet', k, 'pieces', n_)
parapet(lambda q: q[0] in ('satluj', 'beas', 'chenab', 'chem', 'me', 'ee', 'cse', 'admin') and q[7] != 1, 'lines'); parapet(lambda q: q[1] == 'Faculty Residences' and q[2] == '#a9685a', 'cream')
parapet(lambda q: q[0] == 'brahma', 'steel', True)
# Balconies on Chenab, Beas and Satluj: small separate ones on the three upper floors, green or yellow in turn, as the same tour shows. Each
# covers the pair of windows that world.js paints there, so the two follow the same count along the wall.
def balconies(ids, d=.3):
    own = np.isin(mat2, [16 + n for n, q in enumerate(names) if q[0] in ids and q[4] == 2]) & (hgt2 >= 4); H_ = np.pad(hgt2, 2); n_ = 0; g_, y_ = kind('balg'), kind('baly')
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        near = lambda k: H_[2 + dy * k:H_.shape[0] - 2 + dy * k, 2 + dx * k:H_.shape[1] - 2 + dx * k] == 0
        E = own & near(1) & near(2); E = E.T if dx else E
        for i in range(E.shape[0]):
            v = np.flatnonzero(np.diff(np.concatenate(([0], E[i].astype(int), [0]))))
            for a, b in zip(v[::2] / 2, v[1::2] / 2):
                for p in range(int(a // 3), int(b // 3) + 1):
                    lo, hi = max(a, p * 3) + .1, min(b, p * 3 + 2) - .02
                    if hi - lo < 1.5: continue
                    c = (i + 1) / 2 if dx + dy > 0 else i / 2; s_ = dx + dy; n_ += 1
                    def put(u0, u1, o0, o1, y0, y1, k):
                        w0, w1 = sorted((c + s_ * o0, c + s_ * o1)); q = (w0, u0, w1, u1) if dx else (u0, w0, u1, w1); decks.append([round(t * 32) / 8 for t in q + (y0, y1)] + [k])
                    for f in (1, 2, 3):
                        k = g_ if (p + f) % 2 else y_; put(lo, hi, 0, d, f, f + .06, kind('cream')); put(lo, hi, d - .06, d, f + .06, f + .36, k)
                        put(lo, lo + .06, 0, d - .06, f + .06, f + .36, k); put(hi - .06, hi, 0, d - .06, f + .06, f + .36, k)
    print('balconies', n_ * 3)
balconies(('satluj', 'beas', 'chenab'))
decks = apart(decks, (mat2, hgt2)); inside = rooms.build(kind)
for r_ in inside.values(): r_['r'] = [v for d in apart([r_['r'][k:k + 7] for k in range(0, len(r_['r']), 7)]) for v in d]
out = dict(lamps=[round(v, 1) for x, y in lamps for v in ((x - X0) / C, (y - Y0) / C)], mat2=rle(mat2), hgt2=rle(hgt2), rooms=inside, nx=NX, ny=NY, kinds=names, mat=rle(mat), hgt=rle(hgt), decks=[v for t in decks for v in t], trees=[v for t in trees for v in t], places=places, tent=cell(1802, 1040), hall=cell(1549, 964), mess=[round(v, 4) for v in MESS], rise=RISE, fenced=sorted(FENCED), clear=[round(v, 3) for a, b, c, d, lo, hi in CLEAR for v in ((a - X0) / C, (b - Y0) / C, (c - X0) / C, (d - Y0) / C, lo, hi)], slant=SLANT, signs=SIGNS)
missing = [p[0] for p in geo.PL if p[0] not in places]; print('places', len(places), 'of', len(geo.PL), 'missing', missing); assert not missing
os.makedirs(ROOT + '/public/home', exist_ok=True)
json.dump(out, open(ROOT + '/public/home/campus.json', 'w'), separators=(',', ':'), ensure_ascii=False)
assert len(names) <= 180, 'the shader holds 180 looks'
print(NX, NY, 'looks', len(names), 'decks', len(decks), 'trees', len(trees), 'bytes', os.path.getsize(ROOT + '/public/home/campus.json'), [n[0] for n in names])
