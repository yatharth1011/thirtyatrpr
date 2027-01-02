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
import geo, blocks, rooms, groundwork, entrance, yards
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
redder = (r_ - g_).astype(np.float32); land = cv2.medianBlur(land, 5); shade3 = cv2.medianBlur(np.digitize(lum, (74, 90)).astype(np.uint8), 7)
outside = cover(polys=CORE) <= .5
ground(LAWN, polys=[L('979,902 1257,902 1232,939 1242,972 1280,1014 1290,1027 1292,1082 1080,1090 1038,1041 981,1041'), R(1398, 262, 1700, 670), R(545, 905, 735, 1000), R(560, 1050, 745, 1120)])
ground(PLAZA, polys=[R(1905, 870, 2085, 1100), L('1668,884 1920,884 1920,935 1668,935'), R(841, 634, 944, 800), R(1535, 1868, 1805, 1904), R(518, 1012, 572, 1074), R(1000, 843, 1064, 895), R(646, 1240, 750, 1337), R(1886, 1250, 1960, 1354), R(2114, 1064, 2168, 1172), R(1405, 1095, 1462, 1180), R(2248, 240, 2305, 342), R(2441, 1502, 2550, 1578)])
ROWS = {'path': PATH, 'trail': PATH, 'lane': ROAD, 'road': ROAD, 'public': ROAD}
DIRT = ('North-east track', 'Sports ground trail', 'South-east gate track', 'Scrub trail A', 'Scrub trail B', 'Old farm trail', 'Utility-LHC trail', 'Nescafe track', 'Nescafe short cut')   # bare earth, never paved: groundwork.BARE
# Between the department blocks and round them the lanes are laid in red and grey bricks, without a striped kerb (campus tour of 2025, Google's view at 40 m).
geo.ROADS = [(n, k, w, [(898, 871.3), (1008, 871.3)]) if n == 'SAC to Lecture Halls lane' else (n, k, w, p) for n, k, w, p in geo.ROADS]
AVENUE = [(85, 1245), (190, 1243), (320, 1240), (430, 1235.5), (540, 1233.4), (622, 1232.2), (803, 1230), (945, 1227.7), (1119, 1223.8), (1287, 1221), (1430, 1219), (1550, 1216.6), (1600, 1215.6), (1700, 1213.9), (1850, 1211.8), (1950, 1210.1), (2050, 1208.8), (2150, 1207.2)]   # the south avenue, its middle and its width (6 m) measured on Google's 2026 view
geo.ROADS = [(n, k, 11.5, AVENUE + [q for q in p if q[0] > 2200]) if n == 'South avenue' else (n, k, w, p) for n, k, w, p in geo.ROADS if n != 'South avenue footpath'] + [('Avenue walk ' + s, 'path', 5.4, [(x, y + o) for x, y in AVENUE if 420 < x < 1300] + [(1335, 1220.3 + o)]) for s, o in (('N', -14), ('S', 14.2))]
# The lanes round the department blocks and the ring before Admin: their middles and widths, measured on Google's 2026 view from 90 m.
LANES = {'West parking': (26, [(1341.8, 2135.5), (1362.1, 2136.3), (1386.0, 2145.9), (1417.4, 2182.7), (1450.5, 2223.3), (1483.7, 2263.8), (1513.2, 2297.0), (1527.2, 2315.4)]), 'Bhatnagar-Dhawan parking': (11, [(1019, 627), (1182, 627), (1200, 624.8), (1340, 624.8), (1384, 622), (1397, 621)]), 'Parking north link': (11, [(1063, 562), (1063, 613)]),
 'Bhatnagar-Dhawan lane': (10.5, [(1180, 632), (1180, 655), (1172, 664), (1163, 671), (1162, 700), (1162, 832), (1172, 842), (1257, 842), (1355, 842), (1374, 838), (1384, 825), (1384.5, 729), (1384.5, 712), (1391, 694), (1401, 677)]),
 'Dhawan north lane': (11, [(1163, 709), (1384, 709)]), 'Bhatnagar south lane': (11.5, [(970, 799), (1162, 799)]), 'Bose west lane': (10, [(1740, 698), (1740.5, 815), (1746, 828), (1760, 832), (1845, 832), (1884, 821), (1936, 803), (1952, 793), (1958, 780)]),
 'Admin ring': (14, [(1393, 546), (1393, 605), (1397, 630), (1398, 650), (1402, 667), (1413, 676), (1440, 679), (1550, 681), (1675, 678), (1700, 669), (1711, 655), (1716, 640), (1715, 546)]),
 'SAB west road': (11, [(1637.5, 886), (1637, 937), (1634, 978), (1630.6, 1010), (1629.5, 1070), (1627.5, 1110), (1626, 1130)]), 'SAB east road': (13, [(1969.5, 882), (1969.5, 1050), (1968, 1212)]),
 'Ramanujan east lane': (12, [(2100, 608), (2100, 776), (2098, 800), (2093, 836), (2091, 860), (2091, 884)]), 'Ramanujan north link': (10, [(2017.6, 544), (2017.6, 592)]), 'Residence short cut': (3, [(2106, 670), (2126, 680.6), (2149, 685), (2161, 691), (2162, 719)]),
 'Academic south walk': (5, [(1385, 862), (1550, 861), (1650, 858.5), (1820, 857.5), (1972, 855), (2086, 851)]), 'Admin back lane': (11, [(1384, 803), (1735, 803)]), 'Residence footpath N': (4, [(1985, 801.5), (2123, 801.5), (2157, 803)]),
 'Workshop loop': (11.5, [(1087.4, 1230), (1088.4, 1160), (1086, 1090), (1292, 1082), (1348, 1084), (1356.5, 1100), (1356.5, 1226)]), 'Dining Hall 2 loop': (10, [(1069, 1230), (1073, 1262), (1073, 1386), (1341, 1389), (1342.3, 1253), (1341.5, 1226)]),
 'Raavi south-west link': (12.5, [(817, 1204), (816.6, 1234)]), 'Raavi ring': (11, [(899, 1041.5), (819, 1044), (819.5, 1150), (817, 1204), (1049, 1204), (1050, 1046), (1040, 1039), (980, 1040), (899, 1041.5)]), 'Raavi south-east link': (13, [(1050, 1204), (1051.5, 1232)]),
 'Bose north lane': (9, [(1740, 698), (1937, 698)]), 'Bose-Ramanujan lane': (6, [(1937, 612), (1937, 776)]), 'Ramanujan south lane': (11.5, [(1950, 776), (2095, 776)]),
 'Bose-Ramanujan parking': (11, [(1721, 612.5), (1765, 611), (1911, 611), (1932, 608), (2097, 604)]), 'Bose forecourt loop': (10, [(1805, 611), (1805, 646), (1809, 664), (1820, 674.5), (1902, 674.5), (1910, 664), (1910, 611)])}
geo.ROADS = [(n, 'lane' if n == 'Bose forecourt loop' else k, *LANES[n]) if n in LANES else (n, k, w, p) for n, k, w, p in geo.ROADS] + [(n, 'path', w, p) for n, w, p in yards.WALKS] + [('Bhatnagar front lane', 'lane', 11, [(982, 667), (1060, 665.5), (1163, 664)]), ('Dhawan way in', 'lane', 16.5, [(1246.3, 684), (1246.3, 706)]), ('Bose way in', 'lane', 23, [(1832, 690), (1832, 712)]), ('Ramanujan front lane', 'lane', 8, [(1937, 650), (2100, 650)]), ('Dhawan front lane', 'lane', 10, [(1180, 684), (1300, 684), (1318, 698), (1334, 709)])]
EAST = (('West parking south', 'lane', 11, [(1524, 2306), (1536, 2328), (1537, 2350), (1527, 2376)]), ('South parking road', 'lane', 9.6, [(1341.5, 1251.6), (1440, 1251.4), (1550, 1247), (1600, 1246.3), (1700, 1245.4), (1850, 1244), (1950, 1243.5), (2050, 1242), (2084, 1242)]), ('Substation 3 loop', 'lane', 12, [(1890, 1243), (1890, 1354), (1965.6, 1354), (1965.6, 1243)]),
 *[('Library west road ' + n, 'lane', 9.6, p) for n, p in (('', [(1465, 892), (1465.5, 960), (1466, 1010), (1466, 1087), (1467.5, 1130), (1467.5, 1186)]), ('W', [(1465.6, 1182), (1459.6, 1197), (1452, 1213)]), ('E', [(1469.6, 1182), (1476.6, 1197), (1484.6, 1213)]))], *[('South parking link', 'lane', 12, [(x, y), (x, 1246)]) for x, y in ((1557.5, 1217), (1781, 1213), (1889, 1211.5))], ('Library car park walk', 'path', 3.6, yards.PARK_WALK), *[('Library car park %d' % n, 'lane', w, p) for n, (w, p) in enumerate(((12.4, [(1434.2, 1022), (1434.2, 1074)]), (18, [(1449.8, 1047), (1450.2, 1047)]), (12.6, [(1436, 1020.6), (1460, 1020.6)]), (15.6, [(1436, 1075), (1460, 1075)])))], ('SAB west road, south end', 'lane', 12, [(1626, 1130), (1626, 1216)]))   # before the Super Academic Block, measured on Google's 2026 view
EAST = [(n, k, 13.6, p) if n == 'Library west road ' else (n, k, w, p) for n, k, w, p in EAST]
geo.ROADS = [q for q in geo.ROADS if q[0] not in ('LHC-Admin trail', 'Library parking', 'South parking road', 'South parking link', 'Substation 3 loop', 'Library west road')] + list(EAST) + [('Avenue east walk %d' % n, 'path', w, p) for n, (w, p, k) in enumerate(yards.EAST_WALKS)]
BRICKS = ('Raavi south-west link', 'Raavi ring', 'Raavi south-east link', 'Dhawan front lane', 'Bhatnagar front lane', 'Dhawan way in', 'Bose way in', 'Dhawan north lane', 'Ramanujan front lane', 'SAB west road', 'SAC to Lecture Halls lane', 'Bhatnagar west lane', 'Bhatnagar south lane', 'Bhatnagar-Dhawan lane', 'Dhawan north lane', 'Admin front lane', 'Admin front lane east', 'Admin back lane', 'Bose west lane', 'Bose north lane', 'Bose-Ramanujan lane', 'Ramanujan south lane', 'Ramanujan east lane')
def trees_kind(i, j, k):   # which kind a round tree is: layered ones by the department blocks, flat-topped feathery ones here and there on the lawns (campus tour of 2025)
    x, y = X0 + i / 2 * C, Y0 + j / 2 * C; h = (i * 7919 + j * 104729) % 100
    if k > 2: return i, j, k
    if (980 < x < 1385 or 1722 < x < 2110) and 598 < y < 712 and h < 86 or 1382 < x < 1470 and 690 < y < 830 and h < 60: return i, j, 27 + k
    return (i, j, 24 + k) if k < 2 and h < 24 and 560 < x < 2110 and 640 < y < 1230 else (i, j, k)
def bend(p):   # a road turns in a curve, not at a point: each corner of the traced line is rounded over up to 14 units on either side
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        a, b, c = [np.array(q, float) for q in (a, b, c)]; l0, l1 = np.linalg.norm(b - a), np.linalg.norm(c - b)
        if min(l0, l1) < 1: out.append(tuple(b)); continue
        r = min(14, l0 * .45, l1 * .45); s, e = b + (a - b) / l0 * r, b + (c - b) / l1 * r
        if np.dot(b - a, c - b) / l0 / l1 > .995: out.append(tuple(b)); continue
        out += [tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e) for t in (0, .25, .5, .75, 1)]
    return out + [p[-1]]
for kinds in (('trail', 'path'), ('lane',), ('road', 'public')):
    for n, k, w, p in geo.ROADS:
        if k in kinds and n not in DIRT: ground(PATH if n in BRICKS else ROWS[k], .34, lines=[(bend(p), max(w, 6.5 if k in ('path', 'trail') else 9))])
# Round the Auditorium and the library, off the satellite: the paved square to the north-west, the paved garden with its planted diamonds along
# the west wall, the car park beside the library filled in, the road behind the library and the path round the lawn south of it.
ground(PATH, polys=[L('1464,892 1502,892 1506,984 1484,982'), L('1482,978 1512,978 1512,1108 1472,1108 1484,1088 1480,1066 1486,1050 1480,1030 1487,1010'), L('1422,1022 1432,1014 1458,1010 1458,1091 1432,1089 1422,1080'), L('1456,1182 1438,1222 1484,1222 1469,1182')])
ground(PLAZA, polys=[L('1428,929 1463,913 1491,970 1485,982 1441,982')])
ground(PATH, .34, lines=[(L('1462,1107 1622,1107'), 11), (L('1484,1110 1484,1190 1492,1203 1600,1203 1610,1190 1611,1110'), 5)])
ground(PATH, polys=[L('1628,1166 1960,1160 1960,1206 1628,1210')]); ground(LAWN, polys=[L('1692,1172 1752,1168 1756,1200 1686,1204'), L('1800,1172 1868,1166 1898,1180 1902,1203 1802,1205'), L('1912,1160 1948,1150 1954,1190 1944,1203 1912,1204')])   # south of the SAB
ground(LAWN, polys=[L('1493,1014 1499,1024 1493,1034 1487,1024'), L('1493,1042 1499,1052 1493,1062 1487,1052'), L('1436,1033 1454,1033 1454,1040 1436,1040'), L('1436,1061 1454,1061 1454,1068 1436,1068')])

# What each building really looks like: [id, name, wall, roof, pattern, two accent colours]. Roofs are read off the satellite
# imagery; walls and patterns off the captioned photos in IIT Ropar's annual report 2022-23 and its Omeka archive.
# Patterns: 0 plain windows, 1 none, 2 hostel balconies, 3 department panels, 4 Admin's slanted panels, 5 glass floors,
# 6 the messes' yellow-framed glass under white fins, 7 residences with a coloured base, 8 the SAB canopy, 9 tall windows,
# 13 metal panels on a slate plinth, 14 the same with a window band, 15 with two, 16 Brahmaputra's chequers, 17 Raavi's long balconies,
# 18 SAB's outer walls, 19 Utility, 20 blue-framed glass doors. 4, 6 and 13-20 were matched to two campus tours filmed in 2024 and 2025.
LOOKS = {k: [k] + v for k, v in dict(
  boys=['', '#f3f1ea', '#d5d0c4', 2, '#38b13c', '#d3e02c'], girls=['', '#f4efe6', '#d8d3c8', 17, '#f0a63a', '#e9c94a'],
  brahma=['Brahmaputra Hostel', '#efece4', '#e6e2d8', 16, '#978673', '#7d6d5d'], chint=['Chintpurni Hostel', '#f4f1ea', '#d8d3c8', 24, '#5d86a5', '#5d86a5'],
  admin=['Admin Block', '#dedcd3', '#b7afa3', 4, '#b9b4a4', '#3a4a5a'], mess1=['Annapurna Mess', '#ece7db', '#b9ae9f', 31, '#ff0000', '#7fa3bd'], mess2=['Shivalik Mess', '#ece7db', '#b9ae9f', 31, '#000000', '#5f8fc0'],
  lhc=['Lecture Hall Complex', '#f0ead9', '#92a3c0', 32, '#3f8f52', '#47555c'], aud=['Auditorium', '#cdc6b8', '#d6cbb2', 14, '#2f74c8', '#3c6f92'], audp=['Auditorium', '#cdc6b8', '#d6cbb2', 13, '#2f74c8', '#3c6f92'], dome=['Auditorium', '#d6d1c6', '#7689b2', 13, '#2f74c8', '#3c6f92'], hallroof=['Auditorium', '#7689b2', '#7689b2', 1, '#fff', '#fff'], rim=['Auditorium', '#d6d1c6', '#e4e0d6', 30, '#2f74c8', '#3c6f92'], lib=['Nalanda Library', '#cdc6b8', '#c4bca9', 15, '#2f74c8', '#3c6f92'], libroof=['Nalanda Library', '#cdc6b8', '#8396b8', 1, '#2f74c8', '#3c6f92'],
  slate=['', '#4b4d52', '#5f6166', 1, '#fff', '#fff'], door=['', '#9cc3d6', '#2f74c8', 20, '#2f74c8', '#fff'], lgate=['Lecture Hall Complex', '#f4f2ec', '#fbfaf5', 36, '#fff', '#fff'], lgatew=['Lecture Hall Complex', '#f3e8c8', '#f3e8c8', 36, '#fff', '#fff'], gdoor=['', '#9cc3d6', '#2f74c8', 20, '#2f9a44', '#fff'], sign=['', '#23262c', '#23262c', 1, '#fff', '#fff'], tank=['', '#8fc79a', '#a9d8b0', 1, '#fff', '#fff'], yellow=['', '#f0c12c', '#f0c12c', 1, '#fff', '#fff'],
  slant=['Lecture Hall Complex', '#f4f2ec', '#fbfaf5', 35, '#3f8f52', '#5d7f96'],   # walls that run at a slant: see SLANT
  balg=['', '#2f9e48', '#2f9e48', 1, '#fff', '#fff'], baly=['', '#d9dc4a', '#d9dc4a', 1, '#fff', '#fff'],
  sab=['Super Academic Block', '#efede6', '#b1a698', 18, '#4f7186', '#c23b34'], sabw=['Super Academic Block', '#ebe9e2', '#d4d0c6', 29, '#4f7186', '#c23b34'], sabx=['Super Academic Block', '#f1efe8', '#dcd8cd', 9, '#4a5a66', '#4a5a66'], sabin=['Super Academic Block', '#ece3d2', '#cdbfa6', 5, '#33424e', '#c23b34'], tent=['Super Academic Block', '#fdf9ef', '#fdf9ef', 1, '#4c5148', '#b5382f'], red=['Super Academic Block', '#b8433a', '#b8433a', 1, '#fff', '#fff'],
  tin=['Brahmaputra Hostel', '#b4c0bd', '#a6b4af', 12, '#fff', '#fff'],
  drum=['', '#c6beaf', '#dcd8cd', 5, '#33424e', '#33424e'],
  crown=['Super Academic Block', '#c9302b', '#c9302b', 1, '#fff', '#fff'], crowntop=['Super Academic Block', '#878e90', '#878e90', 1, '#fff', '#fff'],
  crf=['Central Research Facility', '#e9e5dc', '#b4aa9c', 9, '#44525e', '#44525e'], crfh=['Central Research Facility', '#e4e2dc', '#8d989d', 9, '#44525e', '#44525e'], courtd=['', '#8b8178', '#8b8178', 1, '#fff', '#fff'], yard=['', '#aaa196', '#aaa196', 1, '#fff', '#fff'], util=['Utility Block', '#f2e8d2', '#bcb2a0', 19, '#f0c12c', '#4a6678'], misc2=['', '#f4f2ec', '#fbfaf5', 1, '#fff', '#fff'],
  work=['Workshops', '#f1eee6', '#e4dfd3', 1, '#7f9cb0', '#7f9cb0'], blue=['Workshops', '#f1eee6', '#97a2b4', 1, '#7f9cb0', '#7f9cb0'],
  t4=['Faculty Residences', '#a9685a', '#d9d4c9', 7, '#8d4d42', '#dcd7cc'], t5=['Faculty Residences', '#f0e6c4', '#ddd8cc', 7, '#e2cf96', '#ffffff'], t6=['Faculty Residences', '#f3efe6', '#ddd8cc', 7, '#cf4a30', '#ecd56b'],
  visitor=['Guest House', '#e0b594', '#d2bd9f', 0, '#8a6a58', '#8a6a58'], director=["Director's Residence", '#cfa566', '#d9c49a', 0, '#6d5a44', '#6d5a44'], shop=['Shops', '#e9e4d9', '#d0554a', 0, '#7f9cb0', '#7f9cb0'], misc=['', '#eae6da', '#d6cfc0', 0, '#8aa0ad', '#8aa0ad'],
  gate=['Main Gate', '#dfc6aa', '#dcc4a9', 10, '#a48d62', '#fff'], cubic=['Main Gate', '#b9bfc6', '#d3d8dd', 40, '#fff', '#fff'], gstone=['', '#80868d', '#858b92', 1, '#fff', '#fff'], cobble=['Cafe Backyard', '#9c978f', '#a6a199', 41, '#fff', '#fff'], cafeb=['Cafe Backyard', '#cdb497', '#cdb497', 1, '#fff', '#fff'], ridge=['', '#5b6238', '#5b6238', 1, '#fff', '#fff'], solar=['', '#363d50', '#363d50', 1, '#fff', '#fff'], sheetgrey=['', '#97a2b4', '#97a2b4', 1, '#fff', '#fff'], fan=['', '#dfe6df', '#dfe6df', 1, '#fff', '#fff'], pavroof=['Sports Pavilion', '#93a0b4', '#9aa7ba', 1, '#fff', '#fff'], sheetg=['Cafe Backyard', '#77797f', '#7d8086', 1, '#fff', '#fff'], pmix=['', '#aba59f', '#aba59f', 25, '#a87a70', '#fff'], steel=['', '#aeb6bf', '#c9d0d8', 1, '#fff', '#fff'], bronze=['', '#8c7a66', '#b7a58c', 1, '#fff', '#fff'], slat=['Chai Sutta Bar', '#6e4526', '#6e4526', 1, '#fff', '#fff'], mandir=['Shiv Mandir', '#e9e6e4', '#e9e6e4', 1, '#fff', '#fff'], tinroof=['Shiv Mandir', '#8d9298', '#a9aeb4', 1, '#fff', '#fff'], pink=['', '#e4568f', '#ee6ba0', 1, '#fff', '#fff'], lilac=['', '#8f72c4', '#8f72c4', 1, '#fff', '#fff'],
  deck=['Admin Block', '#f2f1ec', '#d6d3ca', 1, '#fff', '#fff'], glass=['Admin Block', '#7fa9c0', '#7fa9c0', 1, '#fff', '#fff'], walk=['', '#7fa9a0', '#7fa9a0', 1, '#fff', '#fff'], brick=['', '#c06a50', '#c06a50', 1, '#fff', '#fff'], cream2=['', '#d9d2c0', '#d9d2c0', 1, '#fff', '#fff'], bars=['', '#ccc4b0', '#ccc4b0', 50, '#fff', '#fff'], bmesh=['', '#e79a22', '#e79a22', 49, '#fff', '#fff'], shutter=['', '#d5c7ad', '#d5c7ad', 1, '#fff', '#fff'], wgreen=['', '#2b8450', '#2b8450', 1, '#fff', '#fff'], barri=['', '#ffae22', '#ffae22', 1, '#fff', '#fff'], rosep=['', '#b99c8e', '#b99c8e', 1, '#fff', '#fff'], lines=['', '#fbf8ea', '#fbf8ea', 1, '#fff', '#fff'], turfg=['', '#3f6b46', '#476f4b', 1, '#fff', '#fff'], turf=['', '#6fa84a', '#6fa84a', 1, '#fff', '#fff'], turf2=['', '#639a43', '#639a43', 1, '#fff', '#fff'], track=['', '#96a066', '#96a066', 1, '#fff', '#fff'], pitch=['', '#bfa787', '#bfa787', 1, '#fff', '#fff'],
  cocoa=['Nescafe / Maggi Point', '#6b4632', '#4a3024', 22, '#e8502a', '#2c3138'], canteen=['Cafeteria', '#ece6d8', '#7f93ab', 22, '#f0c12c', '#3a4a58'], cabin=['Chai Sutta Bar', '#c98848', '#c9433a', 22, '#8a5428', '#f7dfae'], bakery=['Bake-o-Mocha', '#a9adb0', '#efe8d6', 22, '#23262c', '#d9b27a'],
  gshed=['', '#86a3a8', '#93b0b4', 1, '#fff', '#fff'], roofblue=['', '#8f9ab2', '#99a4ba', 1, '#fff', '#fff'], dstone=['', '#7d7973', '#8b8780', 1, '#fff', '#fff'], bay=['', '#dfcc8d', '#dfcc8d', 1, '#fff', '#fff'], concrete=['', '#c9bfad', '#c9bfad', 1, '#fff', '#fff'], eave=['', '#2f7fe0', '#4a93ea', 1, '#fff', '#fff'], maroon=['', '#8c2f2c', '#8c2f2c', 1, '#fff', '#fff'], tiles=['Super Academic Block', '#efeeea', '#e4e1d9', 21, '#cfc6b6', '#cf3b31'], glow=['', '#fff4dc', '#fff4dc', 23, '#fff', '#fff'], bulb=['', '#ffd98a', '#ffd98a', 23, '#fff', '#fff'], cream=['', '#efe3c6', '#efe3c6', 1, '#fff', '#fff'],
  pstone=['', '#a49d96', '#a49d96', 33, '#c6beb1', '#fff'], pstoneh=['', '#a49d96', '#a49d96', 34, '#c6beb1', '#fff'],
  pzig=['', '#bdb3a4', '#bdb3a4', 25, '#a5786a', '#fff'], pband=['', '#d8d0bf', '#d8d0bf', 26, '#b0604f', '#fff'], pcross=['', '#c3beb4', '#c3beb4', 27, '#b0604f', '#fff'], pcream=['', '#eadfc8', '#eadfc8', 25, '#c06a50', '#fff'], strips=['', '#cdbca5', '#cdbca5', 28, '#b3a08a', '#fff'], stripsv=['', '#c4b6a4', '#c4b6a4', 47, '#a4978a', '#fff'],
  clay=['', '#bb977b', '#bb977b', 1, '#fff', '#fff'], hard=['', '#7b7ca0', '#7b7ca0', 1, '#fff', '#fff'], teal=['', '#1f5f59', '#1f5f59', 1, '#fff', '#fff'], hardg=['', '#8b9468', '#8b9468', 1, '#fff', '#fff'], slab=['', '#b9b3a6', '#b9b3a6', 1, '#fff', '#fff'],
  sacgreen=['', '#13614c', '#13614c', 1, '#fff', '#fff'], gpave=['', '#a5a29a', '#a5a29a', 51, '#a5a29a', '#fff'], kerbst=['', '#8a8880', '#8a8880', 52, '#fff', '#fff'], sheet=['', '#8f8672', '#8f8672', 1, '#fff', '#fff'], sandred=['', '#876457', '#876457', 1, '#fff', '#fff'], sandtop=['', '#99776a', '#99776a', 1, '#fff', '#fff'], kred=['', '#d8322c', '#d8322c', 1, '#fff', '#fff'], kyellow=['', '#f2bd1d', '#f2bd1d', 1, '#fff', '#fff'], kdark=['', '#3a3d44', '#3a3d44', 1, '#fff', '#fff'], hedge=['', '#4f8a3a', '#4f8a3a', 39, '#fff', '#fff'], kgreen=['', '#2f8f57', '#2f8f57', 1, '#fff', '#fff'], kblue=['', '#3b7fc4', '#3b7fc4', 1, '#fff', '#fff'], wood=['', '#a8754a', '#a8754a', 1, '#fff', '#fff'], stone=['', '#ddd8ca', '#e6e2d6', 1, '#fff', '#fff'], shed=['', '#a39c90', '#7d7a74', 0, '#6a7076', '#6a7076'],
  cocoa1=['Chai Sutta Bar', '#4a2c1c', '#4a2c1c', 1, '#fff', '#fff'], korange=['', '#ee6a3c', '#ee6a3c', 1, '#fff', '#fff'], leaf=['', '#6f9f3a', '#7fae44', 1, '#fff', '#fff'], vine=['', '#8fa543', '#a0b54f', 1, '#fff', '#fff'], coral=['', '#e0604a', '#e0604a', 1, '#fff', '#fff'], plaster=['Super Academic Block', '#ece3d2', '#d9cfbc', 1, '#fff', '#fff'],
  amber=['', '#cf7f1c', '#cf7f1c', 1, '#fff', '#fff'], bomroof=['', '#66473f', '#66473f', 1, '#fff', '#fff'], netg=['', '#3f9a86', '#3f9a86', 1, '#fff', '#fff'], dirt=['', '#a88a64', '#a88a64', 1, '#fff', '#fff'], dbeige=['', '#c4b799', '#c4b799', 1, '#fff', '#fff'], dblack=['', '#24262a', '#2e3034', 1, '#fff', '#fff'], cabinb=['', '#3f8fd0', '#3f8fd0', 1, '#fff', '#fff'], glassy=['', '#43525c', '#43525c', 48, '#fff', '#fff'],
  sand=['', '#dcc7a8', '#d3bfa2', 1, '#fff', '#fff'],
  lattice=['', '#a98f86', '#b59c92', 1, '#fff', '#fff'], slats=['', '#c6beb1', '#d3cbbe', 1, '#fff', '#fff'], eeslats=['', '#5b3a2a', '#472c1f', 1, '#fff', '#fff'],
  crop0=['', '#4f8f3c', '#4f8f3c', 11, '#fff', '#fff'], crop1=['', '#67a548', '#67a548', 11, '#fff', '#fff'], crop2=['', '#8fb85a', '#8fb85a', 11, '#fff', '#fff'], earth=['', '#c4a377', '#c4a377', 11, '#fff', '#fff'], straw=['', '#c9b183', '#c9b183', 11, '#fff', '#fff'], clip=['', '#3f6328', '#48702d', 39, '#fff', '#fff'], river=['', '#dfcda6', '#dfcda6', 1, '#fff', '#fff'], wild=['', '#5b8240', '#5b8240', 1, '#fff', '#fff'],
  poolgreen=['Super Academic Block', '#2b7768', '#2b7768', 37, '#fff', '#fff'], mosaic=['Super Academic Block', '#7f9cc6', '#7f9cc6', 38, '#fff', '#fff'], mosaic2=['Super Academic Block', '#a9bbd3', '#a9bbd3', 1, '#fff', '#fff'], granite=['Super Academic Block', '#34363b', '#34363b', 1, '#fff', '#fff'],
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
for k, t, p in groundwork.FIELDS: mat[plain & (cover(polys=[p]) > .5)] = 16 + kind(k)   # the farmland, field by field
mat[plain & (cover(polys=[[p for run in entrance.RING for p in run]]) > .5) & np.isin(mat, [16 + kind(k) for k in ('crop0', 'crop1', 'crop2', 'earth', 'river')])] = DRY   # nothing is farmed inside the campus wall
def hole(polys, g=LAWN):
    m = (cover(polys=polys) > .5) & (hgt > 0); hgt[m] = 0; mat[m] = g
Z = 1   # storeys are drawn at their real height: sections first measured with taller ones are pressed down by this much
def deck(x0, y0, x1, y1, lo, hi, k): decks.append([round((v - o) / C * 4) for v, o in ((x0, X0), (y0, Y0), (x1, X0), (y1, Y0))] + ([round(lo * 4), round(hi * 4)] if Z == 1 else [round(lo * Z * 32) / 8, round(hi * Z * 32) / 8]) + [kind(k)])
def fine(x0, y0, x1, y1, lo, hi, k):   # like deck, but down to a tenth of a metre, for things of human size
    decks.append([round((v - o) / C * 32) / 8 for v, o in ((x0, X0), (y0, Y0), (x1, X0), (y1, Y0))] + [round(lo * 32) / 8, round(hi * 32) / 8, kind(k)])

SKEW = []   # flat faces at any slant: a look, then four corners in blocks, seen from the side they turn to
def facet(k, q, out, steel=False):
    q = [np.array(p, float) for p in q]; q = q if np.dot(np.cross(q[1] - q[0], q[2] - q[0]) + np.cross(q[2] - q[0], q[3] - q[0]), out) > 0 else q[::-1]
    SKEW.append([2016 + k if not isinstance(k, str) and k < 0 else (kind(k) if isinstance(k, str) else k) + (0 if steel else 1000)] + [round(float(v), 4) for p in q for v in p])

ox, oy = xy(30.9735, 76.4590, 18); OX, OY = int(ox * 256) + 1100, int(oy * 256) + 300
def P(q): x, y = xy(q['lat'], q['lon'], 18); return x * 256 - OX, y * 256 - OY
pl = {p[0]: p for p in geo.PL}
AT = dict(util=(937, 965, 912.5, 977), sac=(932, 922, 912.5, 935), sbi=(945, 942, 912.5, 935), badm=(332, 1053, 362, 1109), mandir=(2146, 1003, 2157, 1003), lib=(1553, 1062, 1553, 1108), bake=(1126.5, 856, 1152, 856), chai=(1921, 833, 1921, 848), amul=(718.5, 1194, 718.5, 1184), bom=(643.5, 867, 643.5, 857), burger=(812, 943, 812, 956), maggi=(815, 906, 836, 906), kerala=(770, 1083.5, 746, 1083.5), juice=(770, 1095, 746, 1095), cafe=(770, 1106.5, 746, 1106.5), lhc=(1320, 955, 1267, 906))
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
    elif cls == 'blue' and cy > 2200: build('cream', 1, [[(1899, 2291), (1915, 2286), (1940, 2282), (1949, 2305), (1905, 2318)]], pid='pav', name='Sports Pavilion')
    elif cls == 'util' and cx > 1650 and 890 < cy < 1080 and cx < 1920: build('sabw', 7, [p], pid='sab')   # the tall curved walls that stand off SAB's north and west sides
    elif cls == 'util' and 290 < cx < 360 and 1095 < cy < 1130: porch = p
    elif cls == 'old': build('shed', 1, [p])
    elif cls in ('blue', 'work'): build(cls, 2, [p], pid='work')
    elif cls == 'grey': pass   # yards.py draws it
    elif cls == 'shop': build('shop', 1, [p], .35)
    elif 880 < cx < 990 and 1110 < cy < 1130: build('girls', 3, [p], pid='raavi', name='Raavi Hostel')   # the links between Raavi's wings
    elif Y0 < cy < Y1 and X0 < cx < X1: build('misc', 1, [p])
for e in json.load(open('osm.json'))['elements']:
    t = geo.OSM_B.get(e.get('id'))
    if not t: continue
    p = [P(q) for q in e['geometry']]
    if e.get('id') == 1349204069: continue   # SAC, traced from Google below
    if t == 'hostel': hostel(p)
    elif t == 'dining': pass
    else: build('util', 1, [p])
build('chint', 3, [geo.CHINT[0]]); hole([geo.CHINT[1]])
hole(geo.HOLES)
ground(ROAD, lines=[(p, 23) for n, k, w, p in geo.ROADS if 'Ropar Road' in n])   # the highway is about 11 m across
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
OPEN = []   # the frames, drawn further down with true curves: which block, the traced outline, and how its slats run
for k in DEPT:
    look = 'lattice' if k == 'mech' else 'eeslats' if k == 'ee' else 'slats'; rim_ = set()
    for poly, how in blocks.D[k]['perg']:
        im = Image.new('L', (NX * 4, NY * 4)); q = blocks.T(k, poly)
        if k == 'ee': q = [(min(x, 1896 if y < 818 else 1790), min(y, 829)) for x, y in q]   # the tracing ran 5 m past the building on the east, and took a shadow for a tip on the south
        g = [((x - X0) / C * 4, (y - Y0) / C * 4) for x, y in q]; OPEN.append((look, q, how))
        ImageDraw.Draw(im).polygon(g, fill=1); ImageDraw.Draw(im).line(g + g[:1], fill=2, width=2); m = np.asarray(im); rim_ |= {(int(a), int(b)) for b, a in zip(*np.nonzero(m == 2))}
        if how[:4] != 'slot': continue
        # Chemistry's is a slab with thin slots in it, every second row moved along by half (Google's 2026 view)
        for b in range(int(min(y for _, y in g)) - 1, int(max(y for _, y in g)) + 2):
            run = None
            for a in range(int(min(x for x, _ in g)) - 1, int(max(x for x, _ in g)) + 3):
                on = m[b, a] and hgt[b // 4, a // 4] < 6 and (m[b, a] == 2 or not (b % 3 == 1 and (a + b // 3 % 2 * 3) % 6 < 4 if how == 'slot' else a % 3 == 1 and (b + a // 3 % 2 * 3) % 6 < 4))
                if on and run is None: run = a
                if not on and run is not None: decks.append([run, b, a, b + 1, 22.5, 23.5, kind('slats')]); run = None
    for x, y in HOLD[k]:
        u, v = (x - X0) / C * 4, (y - Y0) / C * 4; a, b = min((q for q in rim_ if hgt[q[1] // 4, q[0] // 4] < 6), key=lambda q: math.hypot(q[0] + .5 - u, q[1] + .5 - v))
        low = int(hgt[b // 4, a // 4]) * 4; print('pillar', k, x, y, 'moved', round(math.hypot(a + .5 - u, b + .5 - v) * C / 4, 1), 'from', low, 'ground', int(mat[b // 4, a // 4]))
        decks.append([a - .125, b - .125, a + 1.125, b + 1.125, low, 22.5, kind(look)]); decks.append([a - .5, b - .5, a + 1.5, b + 1.5, low, low + .5, kind('plinth' if 'plinth' in LOOKS else 'misc2')])
# Admin (the M. Visvesvaraya Block): two wings, a railed bridge between them at the third floor, a slatted pergola high above it on
# slim columns, and on the north a glass porch with the block's name over the cars. The green walk passes underneath.
# Measured on Google at 60 m: the porch and its glass 1547-1567.5 by 692-778, brick courts either side of it, the slats overhead running east to west on beams that cross them.
ground(16 + kind('yard'), polys=[[(1484, 686), (1503, 695), (1520, 701), (1521, 710), (1590, 710), (1590, 702), (1605, 699), (1630, 686)]]); ground(16 + kind('rosep'), polys=[[(1521, 709.5), (1547, 709.5), (1547, 728), (1514, 728)], R(1567, 709.5, 1590, 728)])
ground(16 + kind('yard'), polys=[R(1547, 694, 1567.5, 778)]); ground(16 + kind('rosep'), polys=[R(1547, a, b, a + 6) for a in range(712, 776, 12) for b in (1552,)] + [R(1562.5, a, 1567.5, a + 6) for a in range(712, 776, 12)] + [R(1552, a, 1562.5, a + 6) for a in range(718, 776, 12)]); ground(16 + kind('strips'), polys=[R(1549.5, 778, 1566.5, 832)])
Z = .75
deck(1505, 752, 1592, 768, 4, 4.25, 'deck')
for y in (750.5, 768):
    for lo, hi in ((4, 4.5), (4.75, 5), (5.5, 5.75)): deck(1505, y, 1592, y + 1.5, lo, hi, 'deck')
    for x in range(1509, 1592, 6): deck(x, y, x + 1.5, y + 1.5, 4.5, 5.5, 'deck')
for x in (1514, 1537.5, 1561.5, 1585): deck(x, 748.5, x + 1.5, 774, 7.75, 8, 'deck')
for k in range(9): deck(1505, 748.5 + k * 3, 1592, 750 + k * 3, 8, 8.25, 'deck')
for x in (1514, 1537.5, 1585):
    for y in (748.5, 772.5): deck(x, y, x + 1.5, y + 1.5, 0, 7.75, 'misc2')
# the porch's glass roof carries on south at the same width, under the bridge (Yatharth); the glass itself is in CLEAR
for x in (1547, 1556.5, 1566): deck(x, 692, x + 1.5, 778, 3.25, 3.5, 'misc2')
for k in range(35): fine(1547, 692.4 + k * 2.5, 1567.5, 692.8 + k * 2.5, 2.3125, 2.375, 'misc2')   # and thin bars across under the glass, a good metre apart (tour video of 2025)
deck(1545.5, 690.5, 1569, 692, 2.75, 3.75, 'misc2'); deck(1546, 689, 1568.5, 690.5, 2.75, 4.0, 'sign')
sign(1557.25, 689, 3.375, 'n', 3.65, .86, ['एम. विश्वेश्वरय्या ब्लॉक', 'M. VISVESVARAYA BLOCK'], BROWN, 'silver')
for x in (1546.25, 1566.25):
    for y in (692.5, 719, 738.5, 757.5, 776): deck(x, y, x + 2, y + 2, 0, 3, 'misc2')
Z = 1; LOOKS.update({k: [k] + v for k, v in rooms.NEW.items()})
# The Auditorium and Nalanda Library are one long building in silver-beige metal panels on a slate plinth, widest at the north.
# From the front: a low block in the middle, a leaning porch on each side of it with the blue glass doors set far back, the tall
# block of the stage behind, and out of that the drum of the hall, whose roof slopes down toward the library. Read off the satellite
# image for the plan, and off campus tours from the north-west, west and east for the rest.
def edge(j, lo, hi):   # first and last built column of row j between two columns
    c = [i for i in range(lo, hi) if hgt[j, i]]; return c[0], c[-1]
row = lambda y: int((y - Y0) // C); col = lambda x: int((x - X0) // C)
AUD = [(1500, 908), (1606, 908), (1599, 1022), (1507, 1022)]; LIB = [(1507, 1022), (1599, 1022), (1594, 1100), (1512, 1098)]
build('aud', 3, [AUD]); build('lib', 4, [LIB]); hole([R(1541, 1025, 1568, 1073)], LAWN)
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
for a, b in ((1526.6, 1538), (1568, 1579.4)):   # blue-framed strips of glass in the middle block, beside each porch
    fine(a, 895.7, b, 896, 1.0, 1.28, 'kblue')
    for q in range(3): u = a + .25 + q * (b - a) / 3; fine(u, 895.55, u + (b - a) / 3 - .5, 895.7, 1.03, 1.25, 'door')
# Silver letters at the west end of the stage tower. They can't be read in any footage; the name is the one Google Maps gives the hall, and its Hindi line (there is one: Yatharth) is worked out from it.
sign(1549, 914, 7.25, 'n', 2.6, .95, ['स्वामी विवेकानंद सभागार', 'SWAMI VIVEKANANDA', 'AUDITORIUM'], '', 'silver', '#59616b')
for q in range(10): deck(1495.5, 966 + q * 2.25, 1501, 968.25 + q * 2.25, q / 4, q / 4 + .5, 'audp')   # the outside stair on the west wall, up to its landing
deck(1495.5, 988, 1502.5, 997, 2.25, 3, 'audp'); deck(1501, 989.5, 1502.5, 994, 2.5, 3.5, 'door')
build('libroof', 5, [R(1578, 1036, 1596, 1076)], pid='lib'); build('misc2', 1, [R(1501, 1061, 1513, 1079)], pid='lib')
Z = 1; deck(1526, 1025, 1533, 1032, 4, 5, 'kdark')
for x in (1514, 1523, 1532): fine(x, 1046, x + 4, 1050, 4, 4.6, 'tank')
Z = .75
# The library's own door is at the back of the whole building, facing away from the Auditorium's (Yatharth; the satellite image shows the recess
# in the middle of that wall and the paving that runs to it from the path behind).
Z = 1; e = Y0 + (max(i for i in range(row(1085), row(1106)) if hgt[i, col(1553)]) + 1) * C
hole([R(1541, e - 9, 1565, e + 3)], PLAZA); surface_later.append(('pband', [R(1535, e - 9, 1571, 1109)])); ground(PLAZA, polys=[R(1535, e - 9, 1571, 1109)])
deck(1539.5, e - 9.75, 1566.5, e, 2.25, 4, 'audp'); deck(1541, e - 9.75, 1565, e - 9, 0, 2.25, 'dstone'); deck(1546, e - 9, 1560, e - 8.25, .25, 1.75, 'door')
for q in (0, 1): deck(1541 - 3 + q * 3, e - 9, 1565 + 3 - q * 3, e + 4.5 - q * 3, q / 8, (q + 1) / 8, 'slate')
deck(1538, e, 1568, e + 4.5, 2.25, 2.5, 'misc2')
for x in (1539.5, 1565): deck(x, e + 2.25, x + 1.5, e + 3.75, .125, 2.25, 'dstone')
sign(1553, e, 3.2, 's', 3.4, .6, ['NALANDA LIBRARY'], BROWN, 'silver')
Z = 1
# The Utility Block, which is the Student Activity Centre, after a video from September 2026: cream walls with a row of tall narrow slots, two
# gates set deep in the wall behind yellow frames, the name in silver on a long beam over the wall between them, SBI's teal board and India
# Post's red one left of the north gate, white concrete frames across the roof. It is raised: each gate has a black stone platform with a low
# step, hedges, and a wheelchair ramp along the wall, going north from the north gate and south from the south one (Yatharth). SBI is inside
# and has no door of its own. The gates' places are the two dark patches on the satellite view. The floor that was being built on top then is there now.
STAND = []   # where a walker stands higher: x0, y0, x1, y1 and the height, in blocks
def stand(x0, y0, x1, y1, h): STAND.append((x0, y0, x1, y1, h))
# Its outline is Google's of 2026 at 60 m: a round tower at the north-west end with a taller box beside it, the front wall, the wide middle.
build('util', 1, [[(919, 899), (964, 899), (964, 941), (970, 941), (970, 974), (964, 974), (964, 1013), (943, 1013), (943, 1028), (925, 1028), (925, 998), (919, 998)], [(921 + 10.4 * math.cos(q / 4), 888.6 + 10.4 * math.sin(q / 4)) for q in range(25)], R(928, 884, 937, 902)])
fine_s, sign_s, stand_s, R_s = fine, sign, stand, R   # the front was first drawn after an older outline: 7 east, 3 north of there now
fine = lambda a, b, c, d, *k: fine_s(a + 7, b - 3, c + 7, d - 3, *k); sign = lambda x, y, *k, **o: sign_s(x + 7, y - 3, *k, **o); stand = lambda a, b, c, d, h: stand_s(a + 7, b - 3, c + 7, d - 3, h); R = lambda a, b, c, d: R_s(a + 7, b - 3, c + 7, d - 3)
SACH = .1875; GATES = ((932, 944, -1), (974, 986, 1)); hole([R(910, a, 916, b) for a, b, d in GATES])
for a, b, top in ((905.6, 932, 1.5), (944, 974, 1.56), (986, 1001, 1.5)):   # the three slotted walls
    fine(909, a, 911.5, b, 0, top, 'lines')
    for q in range(int((b - a - 5) / 1.3)):
        if a + 2.8 + q * 1.3 > 916.5: fine(908.8, a + 2.8 + q * 1.3, 909, a + 3.35 + q * 1.3, .56, 1.06, 'kdark')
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
for y in (907, 912): fine(908.7, y, 909, y + 3.8, .45, .95, 'lines'); fine(908.55, y + .25, 908.7, y + 1.8, .5, .9, 'door'); fine(908.55, y + 2, 908.7, y + 3.55, .5, .9, 'door')   # two plain white windows north of SBI, no slots there
# The new floor (Yatharth; seen from the north-west in a picture of autumn 2026): it starts right of SBI's board and runs south behind the name, a
# plain cream storey with a parapet on short posts and white windows. How far back and south it goes is a guess.
fine(920, 945, 961.6, 975.6, 1.42, 2.5, 'lines'); fine(920.8, 945.8, 960.8, 974.8, 2.5, 2.52, 'slab')
for a, b, c, d in ((920, 945, 961.6, 945.8), (920, 974.8, 961.6, 975.6), (920, 945.8, 920.8, 974.8), (960.8, 945.8, 961.6, 974.8)): fine(a, b, c, d, 2.5, 2.62, 'lines')
for q in range(4): fine(919.8, 945 + q * 9.85, 920.9, 946.1 + q * 9.85, 2.5, 2.74, 'lines')
for q in range(3): y = 947.2 + q * 9.6; fine(919.7, y, 920, y + 4.6, 1.92, 2.3, 'lines'); fine(919.55, y + .3, 919.7, y + 2.2, 1.96, 2.26, 'door'); fine(919.55, y + 2.5, 919.7, y + 4.3, 1.96, 2.26, 'door')
for y in (898, 909.5, 916.4, 927.4, 939.5, 947, 954, 960, 969, 975.2, 981, 986.8, 992, 999.2):   # the frames over the roof, all along the front: a post on the wall, a beam running back, a post behind
    e = 919.4 if 944 < y < 976 else 922
    fine(909.2, y - .5, 910.6, y + .5, 1.4, 2.02, 'lines'); fine(909.2, y - .5, e, y + .5, 1.9, 2.02, 'lines'); fine(e - 1.2, y - .5, e, y + .5, 1.4, 2.02, 'lines')
fine(908.4, 941, 909.2, 977, 1.64, 1.98, 'lines'); sign(908.4, 959, 1.81, 'w', 5.6, .34, ['STUDENTS ACTIVITY CENTRE'], '', 'light', '#59616b', to=32)
fine(908.4, 917, 909, 931, 1.44, 1.86, 'teal'); sign(908.4, 924, 1.65, 'w', 2.25, .38, ['SBI'], '#2478b4', '#ffffff', to=32)
fine(908.4, 926, 909, 931, 1.26, 1.43, 'kred'); sign(908.4, 928.5, 1.345, 'w', .78, .15, ['India Post'], '#c8202c', '#ffd23c', to=32)
fine, sign, stand, R = fine_s, sign_s, stand_s, R_s
for q in ((918, 899.6, 963, 941.4), (917.5, 941.4, 968.6, 973.4), (918, 973.4, 964, 997.6), (924.2, 997.6, 964, 1012.4), (924.2, 1012.4, 942.6, 1027)): fine(*q, 1, 1.42, 'lines')   # the flat roofs, with a pale rim
for a, b, c, d in ((931, 899.6, 963, 900.4), (962.2, 900.4, 963, 941), (930.6, 900.4, 931.4, 930), (963.2, 974, 964, 1012), (943, 1011.6, 963.2, 1012.4), (924.2, 1026.2, 942.6, 1027), (924.2, 999, 925, 1026.2), (941.8, 1012.4, 942.6, 1026.2)): fine(a, b, c, d, 1.42, 1.54, 'lines')
fine(952.4, 921.5, 960.5, 934.8, 1.42, 1.98, 'lines'); fine(928.8, 884, 938, 900.8, 0, 2.3, 'lines'); fine(929.6, 884.8, 937.2, 900, 2.3, 2.32, 'slab')
for a, b, c, d in ((928.8, 884, 938, 884.8), (928.8, 900, 938, 900.8), (937.2, 884.8, 938, 900), (928.8, 884.8, 929.6, 900)): fine(a, b, c, d, 2.32, 2.42, 'lines')
def round_tower(cx, cy, r, h, n=48):   # SAC's round end: a smooth wall with very wide windows, a rim, a sunken circle in its roof
    at = lambda q, r_, z: ((cx + r_ * math.cos(q) - X0) / C, z, (cy + r_ * math.sin(q) - Y0) / C); S = 2 * math.pi / n
    for q in range(n):
        a, b = q * S, (q + 1) * S; o = (math.cos(a + S / 2), 0, math.sin(a + S / 2)); i_ = (-o[0], 0, -o[2]); up = (0, 1, 0)
        win = cy + r * o[2] < 898.6 and cx + r * o[0] < 927 and q % 5 < 4
        for lo, hi in ((0, .4375), (1.09375, h + .12)) if win else ((0, h + .12),): facet('lines', [at(a, r, lo), at(b, r, lo), at(b, r, hi), at(a, r, hi)], o)
        facet('lines', [at(a, r, h + .12), at(b, r, h + .12), at(b, r - .8, h + .12), at(a, r - .8, h + .12)], up); facet('lines', [at(a, r - .8, h), at(b, r - .8, h), at(b, r - .8, h + .12), at(a, r - .8, h + .12)], i_)
        facet('concrete', [at(a, r - .8, h), at(b, r - .8, h), at(b, 6, h), at(a, 6, h)], up); facet('slab', [at(a, 6, h), at(b, 6, h), at(b, 6, h - .3), at(a, 6, h - .3)], i_)
        if q % 2 == 0: facet('slab', [at(0, 0, h - .3), at(a, 6, h - .3), at(b, 6, h - .3), at(b + S, 6, h - .3)], up)
        t = q % 5
        if win:   # very wide windows (Yatharth): four sides of the round to a window, a thin pier between
            facet('glassy', [at(a, r, .4375), at(b, r, .4375), at(b, r, 1.09375), at(a, r, 1.09375)], o)
            for lo, hi in ((.40625, .46875), (1.0625, 1.125)): facet('kyellow', [at(a, r + .2, lo), at(b, r + .2, lo), at(b, r + .2, hi), at(a, r + .2, hi)], o)   # in yellow frames, like the gates
            for m, w, k in (((a + .2 / r, .2, 'kyellow'),) if t == 0 else ((a, .12, 'kdark'),) if t == 2 else ((b - .2 / r, .2, 'kyellow'),) if t == 3 else ()): w /= r; facet(k, [at(m - w, r + .2, .46875), at(m + w, r + .2, .46875), at(m + w, r + .2, 1.0625), at(m - w, r + .2, 1.0625)], o)
round_tower(921, 888.6, 12.1, 1.5); fine(923.6, 887.4, 925.4, 889.2, 1.2, 1.55, 'lines')
# The Lecture Hall Complex (S. Radhakrishnan Complex), read off Google's 2026 imagery: five blue-grey pitched roofs with bright blue
# eaves, all running north-west to south-east, over plain walls. Its porch is on the north-west end of the longest one and carries the
# name; the circle stands to the left of it: a low wall, a long opening and a white band, all bending round a small open court.
def lp(x, y): return 1287 + (x - 525) / 3.48, 893 + (y - 265) / 3.48
def quad(q): return [lp(*p) for p in q]
HALLS = [([(537, 330), (433, 392), (682, 655), (772, 600)], 2.25, 3), ([(540, 315), (600, 265), (700, 385), (640, 420)][::-1], 2.25, 2.8), ([(655, 440), (752, 378), (910, 555), (795, 635)], 2.25, 2.95), ([(420, 540), (487, 497), (548, 545), (480, 603)], 2.25, 2.75), ([(497, 625), (567, 562), (635, 628), (553, 688)], 2.25, 2.75)]
for q, lo, hi in HALLS: m = (cover(polys=[quad(q)]) > .55) & (hgt < 3); mat[m] = 16 + kind('lhc'); hgt[m] = np.maximum(hgt[m], int(lo))
build('misc2', 1, [(lambda q: [tuple(np.mean(q, 0) + (np.array(p) - np.mean(q, 0)) * .8) for p in q])(quad([(380, 430), (432, 393), (487, 480), (420, 505)]))], .99, pid='lhc', name='Lecture Hall Complex'); build('misc2', 2, [quad([(690, 640), (745, 597), (775, 622), (718, 678)])], pid='lhc', name='Lecture Hall Complex')
def beam(p, r, w, lo, hi, k):   # a straight beam at any slant, between two places on the map, w wide
    p, r = [np.array([(x - X0) / C, (y - Y0) / C]) for x, y in (p, r)]; d = (r - p) / (np.linalg.norm(r - p) or 1); band(p, r, np.array([-d[1], d[0]]) * w / C / 2, np.array([-d[1], d[0]]) * w / C / 2, lo, hi, k)
def band(p, r, n0, n1, lo, hi, k):
    at = lambda q, y: (q[0], y, q[1]); a, b, c, d = p + n0, r + n1, r - n1, p - n0; o = n0 + n1
    facet(k, [at(a, hi), at(b, hi), at(c, hi), at(d, hi)], (0, 1, 0)); facet(k, [at(a, lo), at(b, lo), at(c, lo), at(d, lo)], (0, -1, 0))
    facet(k, [at(a, lo), at(b, lo), at(b, hi), at(a, hi)], (o[0], 0, o[1])); facet(k, [at(d, lo), at(c, lo), at(c, hi), at(d, hi)], (-o[0], 0, -o[1]))
def frames():   # the open roofs of Mechanical, Electrical and CS: straight slats cut to the traced outline, and a smooth band along every edge that hangs free
    for look, q, how in OPEN:
        if how[:4] == 'slot': continue
        P = np.array([(float(x), float(y)) for x, y in q], np.float32); far = lambda x, y: cv2.pointPolygonTest(P, (float(x), float(y)), True); wall = lambda x, y: hgt[int((y - Y0) // C), int((x - X0) // C)] >= 6
        c = P.mean(0); R_ = 90; dirs = {'v': [(0, 1)], 'h': [(1, 0)], 'diag': [(.7071, .7071), (.7071, -.7071)]}[how]; step, w = (7.4, 1.9) if how == 'diag' else (4.6, 1.7)
        for u, v in dirs:
            for t in range(-20, 21):
                ox, oy = c[0] - v * t * step, c[1] + u * t * step; run = None
                for e in range(-R_ * 2, R_ * 2 + 2):
                    x, y = ox + u * e / 2, oy + v * e / 2; on = e <= R_ * 2 and far(x, y) > 0 and not wall(x, y)
                    if on and run is None: run = e / 2 - (1.5 if wall(ox + u * (e / 2 - 1), oy + v * (e / 2 - 1)) else 0)
                    if not on and run is not None:
                        z = e / 2 + (1 if wall(x, y) else -.5)
                        if z - run > 2: beam((ox + u * run, oy + v * run), (ox + u * z, oy + v * z), w, 5.64, 5.86, look)
                        run = None
        L = [P[0]]   # the outline, evenly spaced and eased, then the band
        for p in list(P[1:]) + [P[0]]:
            if np.linalg.norm(p - L[-1]) > 1.6: n = max(1, int(np.linalg.norm(p - L[-1]) // 9)); a = L[-1]; L += [a + (p - a) * (e + 1) / n for e in range(n)]
        n = len(L) - 1; L = L[:n]; turn = lambda i: (lambda a, b: float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)))(L[i] - L[i - 1], L[(i + 1) % n] - L[i])
        E = [L[i] * .5 + (L[i - 1] + L[(i + 1) % n]) * .25 if turn(i) > .9 else L[i] for i in range(n)]; nor = []
        for i in range(n):
            d = E[(i + 1) % n] - E[i - 1] if turn(i) > .5 else E[(i + 1) % n] - E[i]; d = d / (np.linalg.norm(d) or 1); nor.append(np.array([-d[1], d[0]]) * 1.1 / C)
        for i in range(n):
            a, b = E[i], E[(i + 1) % n]; mid = (a + b) / 2
            if wall(*mid): continue
            d = b - a; d = d / (np.linalg.norm(d) or 1); s_ = np.array([-d[1], d[0]]) * 1.1 / C; f = lambda p: np.array([(p[0] - X0) / C, (p[1] - Y0) / C])
            n0, n1 = [m_ if turn(j) > .5 else s_ for j, m_ in ((i, nor[i]), ((i + 1) % n, nor[(i + 1) % n]))]; band(f(a), f(b), n0, n1, 5.6, 5.92, look)
frames()
def roof(q, lo, hi, k, edge, wall=None, over=.1, thick=.09):   # a pitched roof over four corners as true flat sheets, ridge from the middle of the first side to the middle of the third, on straight walls
    a, b, c, d = [np.array([(x - X0) / C, (y - Y0) / C]) for x, y in q]; up = np.array([0, 1, 0]); at = lambda p, y: np.array([p[0], y, p[1]]); fall = (hi - lo) / (np.linalg.norm(b - a) / 2)
    if wall:
        mid = (a + b + c + d) / 4
        for p, r in ((b, c), (d, a)): facet(wall, [at(p, 0), at(r, 0), at(r, lo), at(p, lo)], at((p + r) / 2 - mid, 0))
        for p, r in ((a, b), (c, d)): m_ = (p + r) / 2; [facet(wall, [at(e, 0), at(m_, 0), at(m_, hi), at(e, lo)], at(m_ - mid, 0)) for e in (p, r)]
    e1 = (b - a) / np.linalg.norm(b - a); r0, r1 = (a + b) / 2, (c + d) / 2; e2 = (r1 - r0) / np.linalg.norm(r1 - r0); r0, r1 = r0 - e2 * over, r1 + e2 * over
    for p, r, s_ in ((a, d, -1), (b, c, 1)):
        p, r = p + e1 * s_ * over - e2 * over, r + e1 * s_ * over + e2 * over; y = lo - fall * over; n_ = at(e1 * s_, 0) * (hi - lo) + up * np.linalg.norm(b - a) / 2
        facet(k, [at(p, y + thick), at(r, y + thick), at(r1, hi + thick), at(r0, hi + thick)], n_); facet(edge, [at(p, y), at(r, y), at(r1, hi), at(r0, hi)], -n_)
        facet(edge, [at(p, y), at(r, y), at(r, y + thick), at(p, y + thick)], at(e1 * s_, 0))
        for u, g, o_ in ((p, r0, -1), (r, r1, 1)): facet(edge, [at(u, y), at(g, hi), at(g, hi + thick), at(u, y + thick)], at(e2 * o_, 0))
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
for q, lo, hi in HALLS: roof(quad(q), lo, hi, 'roofblue', 'eave', 'lhc')
# Brahmaputra's tin: the ridge runs straight in between the two wings, on the same slant as they do, and the sheet falls to each side
roof([(352, 1100.5), (350, 1119), (292, 1111), (296, 1095.5)], 1.93, 2.7, 'tin', 'tin', over=0, thick=.05)
# Its back is closed by an iron jaali you can see through (Yatharth), up to the slope of the tin.
for q in range(14):
    y = 1095.75 + q * 1.2; x = 293.7 - q * .16; roof_ = lambda t: 1.93 + .7 * (1 - abs(t / 6.5 - 1)); w = .1875 if q % 13 else .375
    fine(x, y, x + w, y + w, 0, roof_(q), 'kdark')
    for t in range(4 if q < 13 else 0):
        a = y + t * .3; e = x - t * .04; fine(e, a, e + .1875, a + .3, roof_(q + t / 4) - .04, roof_(q + t / 4), 'kdark')
    if q < 13: [fine(x, y, x + .1875, y + 1.2, z, z + .032, 'kdark') for z in (.06, .56, 1.06, 1.56, 2.06) if z < roof_(q) - .05 and z < roof_(q + 1) - .05]
for x, y in ((347.5, 1102), (346, 1115.5)): fine(x, y, x + 2.2, y + 2.2, 0, 1.95, 'misc2')
roof(quad([(690, 640), (745, 597), (775, 622), (718, 678)]), 2, 2.5, 'maroon', 'maroon', 'misc2')
Z = .65; hole([R(1267, 873, 1307, 913)], PLAZA)
# the porch: out from the gable toward the north-west, steps, glass doors, two posts, and the name across the front
pa, pb = np.array(lp(526, 337)), np.array(lp(444, 386)); pw = (pb - pa) / np.linalg.norm(pb - pa); po = np.array([pw[1], -pw[0]]); po = -po if po[1] > 0 else po; pm = (pa + pb) / 2; half = np.linalg.norm(pb - pa) / 2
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
fl_ = (np.array(sb, float) - sa) / np.linalg.norm(np.array(sb, float) - sa); FLIGHT = [v for t, o in ((.5, 1.6), (28.6, 1.6)) for p in [np.array(sa) + fl_ * t + np.array([fl_[1], -fl_[0]]) * o] for v in ((p[0] - X0) / C, (p[1] - Y0) / C)]   # its foot and its head
flight(2, 0); strip(sa, sb, 10.4, 15.4, -.6, 4.2, 0, FL / 2, 'slab', .375); flight(15.4, FL / 2); strip(sa, sb, 23.8, 31, -.6, 4, 0, FL, 'slab', .375)
for o in (-.6, 3.6):
    for q in range(8):
        z = FL / 2 * (q + 1) / 8; strip(sa, sb, 2 + q * 1.05, 3.05 + q * 1.05, o, o + .2, z + .28, z + .32, 'steel')
        if q % 3 == 0: strip(sa, sb, 2.2 + q * 1.05, 2.45 + q * 1.05, o, o + .2, z, z + .28, 'steel')
strip(sa, sb, 10.4, 15.4, -.6, -.4, FL / 2 + .28, FL / 2 + .32, 'steel')
strip(sa, sb, 15.4, 31, -1, 4.4, 1.92, 2.02, 'misc2', .375); strip(sa, sb, 30, 30.6, -.6, 4, FL, 1.92, 'kdark'); strip(sa, sb, 15.7, 16.3, -1.3, -.75, 0, 1.92, 'misc2', .28125)
strip(sa, sb, 11.6, 14, 3.75, 4.2, FL / 2, FL / 2 + .72, 'door')
# The circle: a low wall, wide pillars and a white band above a long opening. It is one unbroken ring that runs into the wall of the hall
# beside it, open only on the side facing the entrance (Yatharth). Its place is from the satellite view.
h2 = np.array(lp(540, 315)); n2 = np.array(lp(600, 265)) - h2; n2 = np.array([-n2[1], n2[0]]) / np.linalg.norm(n2); n2 = n2 if n2[1] > 0 else -n2
# Two wide pillars, not a ring of posts (Yatharth). The video shows one, facing the way the porch does, with one long opening from it to the
# porch and another on its other side; where the second stands, a quarter turn further from the porch, is a guess.
FACE = math.degrees(math.atan2(po[1], po[0])); AWAY = 1 if (pm - (RX, RY)) @ (-po[1], po[0]) < 0 else -1; PILLARS = (FACE, FACE + 90 * AWAY)
print('gate for world.js', [round(float(v), 4) for v in ((pa[0] - X0) / C, (pa[1] - Y0) / C, *pw, 2 * half / C)])
print('circle: faces', round(FACE), 'pillars', [round(v) for v in PILLARS], 'porch at', round(math.degrees(math.atan2(pm[1] - RY, pm[0] - RX))), 'open from', sorted(v for v in range(-180, 180, 5) if (np.array([RX + 11.7 * math.cos(math.radians(v)), RY + 11.7 * math.sin(math.radians(v))]) - h2) @ n2 < 4 and not 80 < v < 125))
def arc(r0, r1, lo, hi, posts=False, k='slant', gap=True, wall=False):
    st = .375
    for z in np.arange(RY - r1, RY + r1, st):
        run = None
        for x in np.arange(RX - r1, RX + r1 + 2 * st, st):
            c = np.array([x + st / 2, z + st / 2]); r = math.hypot(c[0] - RX, c[1] - RY); a_, o_ = (c - pm) @ pw, (c - pm) @ po; g = math.degrees(math.atan2(c[1] - RY, c[0] - RX))
            on = r0 <= r <= r1 and (c - h2) @ n2 < 4 and not (abs(a_) < half - 1.2 and o_ < 10.5) and not (gap and 92 < g < 124) and (not wall or 25 < g < 92) and (not posts or any(abs((g - q + 180) % 360 - 180) < 7.5 for q in PILLARS))
            if on and run is None: run = x
            if not on and run is not None: fine(run, z, x, z + st, lo, hi, k); run = None
arc(11, 12.4, 0, .34); arc(11, 12.4, .34, 1, True); arc(10.8, 12.6, 1, 1.62)   # 12.7 m across
# It is roofed all the way over (Abhishek; seen in the 2024 campus tour, YouTube HvesOdK6T34, 4:33): a dark ceiling just inside the band, and on
# top a second, smaller ring set back from the edge. The satellite view shows the roof lying a little below that ring.
arc(11, 12.4, .34, 1, wall=True)   # toward the halls a plain wall, floor to ceiling, as seen through the opening
arc(0, 10.8, 1.08, 1.12, k='kdark', gap=False); arc(0, 10.8, 1.12, 1.5, k='misc2', gap=False); arc(8.9, 10.1, 1.5, 1.78, gap=False); arc(0, 8.9, 1.5, 1.64, k='slab', gap=False)
# The entrance, from the same video at 4:30: a tall portal with a deep lintel that carries the name, a stout column at its free end, dark steps
# right across, and far back a cream wall with pilasters and green-framed glass, only half as high as the portal. a runs along it, o out of it. Look 36: thin rows again, so world.js
# lights them as the straight walls they stand for; it has pa, pw and the width written into it.
WD = 2 * half
def box(a0, a1, o0, o1, lo, hi, k): turned([pa + pw * a + po * o for a, o in ((a0, o0), (a1, o0), (a1, o1), (a0, o1))], lo * .65, hi * .65, k)
box(0, WD, 0, 9.4, 0, .27, 'slate'); box(0, WD, 9.4, 11, 0, .18, 'slate'); box(0, WD, 11, 12.6, 0, .09, 'slate')
box(0, WD, -.6, 9.2, 2.78, 3.02, 'lgate'); box(-.4, WD + .3, 9.2, 10.6, 2.7, 3.56, 'lgate'); box(WD - .9, WD + .3, 0, 9.2, 3.02, 3.56, 'lgate'); box(-.4, .8, 0, 9.2, 3.02, 3.56, 'lgate')
box(0, WD, -.6, .9, .27, 2.78, 'lgatew'); box(WD - 1, WD, .9, 7, .27, 2.78, 'lgatew'); box(WD - 1.7, WD + .3, 8.4, 10.4, 0, 2.7, 'lgate')
box(0, 1, .9, 2.4, .27, 2.78, 'lgatew'); box(0, 1, 2.4, 7.4, 1.5, 2.78, 'lgatew'); box(0, 1, 7.4, 10.4, 0, 2.7, 'lgate')   # the way through to the circle
for a, b in ((.2, .49), (.55, .77)):
    box(a * WD, b * WD, .9, 1.3, .27, 1.32, 'gdoor'); box(a * WD - .5, b * WD + .5, .9, 1.65, 1.32, 1.42, 'kgreen')
    for x in (a * WD - .5, b * WD): box(x, x + .5, .9, 1.65, .27, 1.32, 'kgreen')
for a in (.15, .505, .79): box(a * WD, a * WD + .95, .9, 2.7, .27, 2.78, 'lgatew')
box(.31 * WD, .4 * WD, .9, 1.3, 1.56, 1.66, 'slab')
for a in (.52, .74): box(a * WD, a * WD + .9, 3, 3.9, .27, .42, 'kred'); box(a * WD - .2, a * WD + 1.1, 2.8, 4.1, .42, .74, 'hedge')
turned([(RX + 10.6 * math.cos(math.radians(v)), RY + 10.6 * math.sin(math.radians(v))) for v in (92, 124)] + [tuple(pa + po * 8.6 + pw * .1), tuple(pa + po * 1 + pw * .1)], 1.12, 1.5, 'misc2')   # a flat roof over the step between the two
sx, sy = pm + po * 11; SIGNS.append([round((sx - X0) / C, 2), 2.03, round((sy - Y0) / C, 2), [round(float(v), 4) for v in po], 2.6, .52, ['एस. राधाकृष्णन परिसर', 'S. RADHAKRISHNAN COMPLEX'], '#7b4636', 'silver', ''])
Z = 1   # Raavi's board, on the link between two wings.
y = min(j for j in range(row(1100), row(1130)) if hgt[j, col(907)]) * C + Y0
fine(899.6, y - .8, 913.4, y, 1.58, 2.5, 'sign'); sign(906.5, y - .8, 2.04, 'n', 2.16, .82, ['रावी छात्रावास', 'RAVI HOSTEL'], '#5c3029', 'silver', to=32)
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
totem(1022, 652, 'n', ['एस. एस. भटनागर', 'ब्लॉक', 'S. S. BHATNAGAR', 'BLOCK']); totem(1603, 692.5, 'n', ['एम. विश्वेश्वरय्या', 'ब्लॉक', 'M. VISVESVARAYA', 'BLOCK'])
totem(1212, 696.5, 'n', ['सतीश धवन', 'ब्लॉक', 'SATISH DHAWAN', 'BLOCK']); totem(1968, 640, 'n', ['एस. रामानुजन', 'ब्लॉक', 'S. RAMANUJAN', 'BLOCK']); totem(1226, 900, 'w', ['एस. राधाकृष्णन', 'परिसर', 'S. RADHAKRISHNAN', 'COMPLEX']); totem(716, 634, 'n', ['सतलुज छात्रावास', 'SUTLEJ HOSTEL'])
# The institute's name in three languages, in black letters on a low pale wall on each side of the road just outside the gate. Each wall
# stands by the outer tower, turned to the road, and slopes down at its far end (drone footage; places from the satellite image).
for m in (1, -1):
    far, near_ = np.array([1543 - m * 109, 167.]), np.array([1543 - m * 89, 179.]); u = (near_ - far) / np.linalg.norm(near_ - far); nn = np.array([m * u[1], -abs(u[0])]); L_ = np.linalg.norm(near_ - far)
    P_ = lambda t, o, z: (lambda p: ((p[0] - X0) / C, z, (p[1] - Y0) / C))(far + u * t + nn * o)
    for t0, t1, h0, h1 in ((-.75, 2.9, .24, .65), (2.9, L_ + .75, .65, .65)):
        for o in (-.9, .9): facet('sand', [P_(t0, o, 0), P_(t1, o, 0), P_(t1, o, h1), P_(t0, o, h0)], (nn[0] * o, 0, nn[1] * o))
        facet('sand', [P_(t0, -.9, h0), P_(t1, -.9, h1), P_(t1, .9, h1), P_(t0, .9, h0)], (0, 1, 0))
    for t, h, o in ((-.75, .24, -1), (L_ + .75, .65, 1)): facet('sand', [P_(t, -.9, 0), P_(t, .9, 0), P_(t, .9, h), P_(t, -.9, h)], (u[0] * o, 0, u[1] * o))
    c = (far + near_) / 2 + u * 1.2 + nn * 1.25; SIGNS.append([round((c[0] - X0) / C, 3), .37, round((c[1] - Y0) / C, 3), [round(float(v), 4) for v in nn], 2.7, .5, ['ਭਾਰਤੀ ਤਕਨਾਲੋਜੀ ਸੰਸਥਾਨ ਰੋਪੜ', 'भारतीय प्रौद्योगिकी संस्थान रोपड़', 'INDIAN INSTITUTE OF TECHNOLOGY ROPAR'], '', '#17171a', ''])
# IIT ROPAR on the lawn behind the Main Gate, read by those who come in from the north: white letters, 2.7 m tall, on a pale bed that bends
# with them, half way between the gate and the Spiral. Place, size and bend are from Google's picture of 2026.
from PIL import ImageFont
def lawn_letters(x0=1599, y0=326, q=.1875):   # the bed's north-west corner; q is the grain
    W_, H_ = int(43 / q), int(20 / q); f_ = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', int(6.2 / q)); all_ = Image.new('L', (W_, H_))
    for ch, x, y, deg in (('R', 4.6, 5, 0), ('A', 10.6, 4.9, -2), ('P', 16, 5.7, -7), ('O', 20.8, 6.9, -13), ('R', 25.8, 8.7, -18), ('T', 32.5, 11.4, -23), ('I', 35.4, 12.8, -25), ('I', 38, 14, -25)):
        one = Image.new('L', (60, 60)); ImageDraw.Draw(one).text((30, 30), ch, 255, f_, anchor='mm'); one = one.rotate(180 + deg, Image.BICUBIC); all_.paste(255, (int(x / q) - 30, int(y / q) - 30), one)
    pix = (np.asarray(all_) > 120).astype(np.uint8); bed = cv2.dilate(cv2.morphologyEx(np.pad(pix, 20), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))[20:-20, 20:-20], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    for want, lo, hi, k_ in ((bed, 0, .0625, 'strips'), (pix, .0625, .1875, 'lines')):
        left = want.astype(bool).copy()
        for j in range(H_):
            i = 0
            while i < W_:
                if not left[j, i]: i += 1; continue
                e, d = i, j + 1
                while e < W_ and left[j, e]: e += 1
                while d < H_ and left[d, i:e].all(): d += 1
                left[j:d, i:e] = False; fine(x0 + i * q, y0 + j * q, x0 + e * q, y0 + d * q, lo, hi, k_); i = e
lawn_letters()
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
# its awning: ribbed sheet on a steel frame, sloping down and out over the steps (campus tour, 17:30)
at_ = lambda x, y, h: ((x - X0) / C, h, (y - Y0) / C)
for lift_, up_ in ((0, -1), (.05, 1)): facet('misc2', [at_(1190, 1262.6, 1.82 + lift_), at_(1218, 1262.6, 1.82 + lift_), at_(1218, 1249.6, 1.5 + lift_), at_(1190, 1249.6, 1.5 + lift_)], (0, up_, 0))
for x in (1190.4, 1197, 1203.8, 1210.6, 1217.4):
    for q in range(8): fine(x - .15, 1250 + q * 1.6, x + .15, 1251.6 + q * 1.6, 1.44 + q * .04, 1.52 + q * .04, 'steel')
fine(1190, 1250, 1218, 1250.4, 1.42, 1.5, 'steel'); fine(1190, 1256, 1218, 1256.4, 1.58, 1.65, 'steel')
for x in (1192, 1215.6): fine(x, 1254, x + .5, 1254.5, 0, 1.6, 'steel')
for x0_, x1_ in ((1179, 1187), (1221, 1229)): cycles_later = globals().setdefault('DINING_CYCLES', []); cycles_later.append((x0_, 1256.6, x1_, 1256.6))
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
OUT, IN = (1664, 928, 1924, 1163), (1700.4, 961.5, 1890, 1127)   # the ring of metal roof is 15 m wide in Google's 2026 picture; its eaves hang out a little
rim(OUT, IN, 0, 41, 42, 'crowntop')
for t in range(9): rim(OUT, IN, round(1 + 8 * (t / 8) ** 2), 40 - t, 41 - t, 'crown')
for q in ((1768.4, OUT[1], 1769, IN[1]), (1849.4, OUT[1], 1850, IN[1]), (1785.2, IN[3], 1785.8, OUT[3]), (1867.4, IN[3], 1868, OUT[3]), (OUT[0], 1030.6, IN[0], 1031.2), (IN[2], 1032.8, OUT[2], 1033.4)): fine(*q, 10.5, 10.53, 'lines')   # its joints
for (a, b), (c, d) in zip([(OUT[i], OUT[j]) for i, j in ((0, 1), (2, 1), (2, 3), (0, 3))], [(IN[i], IN[j]) for i, j in ((0, 1), (2, 1), (2, 3), (0, 3))]):   # and the folds at its corners
    n_ = np.array([-(d - b), c - a]) / math.hypot(c - a, d - b) * .22; q = [((x - X0) / C, 10.515, (y - Y0) / C) for x, y in ((a + n_[0], b + n_[1]), (c + n_[0], d + n_[1]), (c - n_[0], d - n_[1]), (a - n_[0], b - n_[1]))]; facet('dstone', q, (0, 1, 0))
# The canopy, as Google's 2026 satellite view shows it: a web of separate white cloths in rings round a wheel, laced together at their corners, so
# the sides, pulled tight, leave a leaf of air between each two. Sixteen lines of knots run out from the wheel, an open red metal ring with a plus
# across it (Yatharth). The knots below are read off that view by eye, in its own pixels.
def tent_h(r_): return 6 + 3.9 * min(1, r_ / 78) ** 1.3
KX, KY, KS = 516, 530, 4.4; kn = lambda t: [tuple(int(v) for v in q.split(',')) for q in t.split()]
K1 = kn('513,455 548,458 577,466 586,480 592,498 593,538 590,567 574,594 550,607 513,612 472,597 450,578 437,553 440,500 450,484 462,468')
K2 = kn('508,380 571,392 612,407 637,430 658,473 662,556 645,607 607,637 574,676 511,690 422,662 373,612 363,575 368,478 390,440 407,415')
K3 = kn('500,310 597,316 658,350 690,380 727,447 738,578 718,652 665,718 607,762 505,766 368,732 300,657 280,600 287,455 318,385 345,358')
WHEEL, WIN = 9.6, 6.8; K0 = [(KX + (WHEEL - .4) * KS * math.cos(a), KY + (WHEEL - .4) * KS * math.sin(a)) for a in [math.atan2(y - KY, x - KX) for x, y in K1]]
CLOTHS = [[A[q], A[(q + 1) % 16], B[(q + 1) % 16], B[q]] for A, B in ((K0, K1), (K1, K2), (K2, K3)) for q in range(16)] + [kn(t) for t in (
    '345,358 292,307 500,310', '345,358 318,385 242,332 292,307', '318,385 287,455 223,432 242,332', '242,332 223,432 210,308 292,307', '287,455 280,600 223,617 223,432', '280,600 300,657 225,707 223,617',
    '300,657 368,732 342,765 240,778 225,707', '368,732 505,766 342,765', '607,762 665,718 715,770', '665,718 718,652 788,697 796,776 715,770', '718,652 738,578 783,592 788,697', '738,578 727,447 780,427 783,592',
    '727,447 690,380 753,327 780,427', '753,327 690,303 783,300 780,427', '690,380 658,350 690,303 753,327', '658,350 597,316 690,303')]
def cloth_at(p, up=0): u, v = (p[0] - KX) / KS, (p[1] - KY) / KS; return ((1802 + u - X0) / C, tent_h(math.hypot(u, v)) + up, (1040 + v - Y0) / C)
for n, q_ in enumerate(CLOTHS):
    q_ = [np.array(p, float) for p in q_]; mid = sum(q_) / len(q_); rim_ = []
    for e, (a, b) in enumerate(zip(q_, q_[1:] + q_[:1])):
        d_ = b - a; o = np.array([-d_[1], d_[0]]) / np.linalg.norm(d_); o = o if np.dot(o, mid - a) > 0 else -o
        bow = 0 if n < 16 and e == 0 else (.02 if n < 16 and e in (1, 3) else .06) * np.linalg.norm(d_)
        rim_ += [a + d_ * t + o * bow * 4 * t * (1 - t) for t in (0, .25, .5, .75)]
    for e in range(0, len(rim_), 2):
        for z in (1, -1): facet('tent', [cloth_at(p, z * .012) for p in (mid, rim_[e], rim_[e + 1], rim_[(e + 2) % len(rim_)])], (0, z, 0))
for p in set(K1 + K2 + K3): x, y = 1802 + (p[0] - KX) / KS, 1040 + (p[1] - KY) / KS; h = tent_h(math.hypot(x - 1802, y - 1040)); fine(x - .35, y - .35, x + .35, y + .35, h - .04, h + .05, 'steel')
at_ = lambda a, r_, y: ((1802 + r_ * math.cos(a) - X0) / C, y, (1040 + r_ * math.sin(a) - Y0) / C)
for q in range(40):
    a, b = q * math.pi / 20, (q + 1) * math.pi / 20; m_ = (a + b) / 2; lo, hi = 6.1, 6.4
    for z, y in ((1, hi), (-1, lo)): facet('red', [at_(a, WIN, y), at_(b, WIN, y), at_(b, WHEEL, y), at_(a, WHEEL, y)], (0, z, 0))
    for z, r_ in ((1, WHEEL), (-1, WIN)): facet('red', [at_(a, r_, lo), at_(b, r_, lo), at_(b, r_, hi), at_(a, r_, hi)], (z * math.cos(m_), 0, z * math.sin(m_)))
fine(1802 - WIN - .3, 1039, 1802 + WIN + .3, 1041, 6.14, 6.38, 'red'); fine(1801, 1040 - WIN - .3, 1803, 1040 + WIN + .3, 6.14, 6.38, 'red')
# Round the courtyard (the user's photo): on every floor an open gallery that curves, a pale slab with a white railing, on round columns;
# plain plaster and glass set back behind it. Some columns wear a red band where a cable of the canopy is tied. Stair towers stand forward,
# open and round in front; two on the south, where the satellite view shows two round roofs just as wide.
def B_(p, y): return ((p[0] - X0) / C, y, (p[1] - Y0) / C)
def flat_(k, q, lo, hi, out): facet(k, [B_(q[0], lo), B_(q[1], lo), B_(q[1], hi), B_(q[0], hi)], out)   # an upright face between two points
def post_(x, y, lo, hi, k, w=.95): fine(x - w, y - w * .45, x + w, y + w * .45, lo, hi, k); fine(x - w * .45, y - w, x + w * .45, y + w, lo, hi, k); fine(x - w * .75, y - w * .75, x + w * .75, y + w * .75, lo, hi, k)
def rail_(a, b, out, h, n):
    for k_, lo, hi in (('kdark', .33, .36), ('lines', .05, .07)):
        for o in (out, tuple(-v for v in out)): flat_(k_, (a, b), h + lo, h + hi, o)
    for q in range(n): t = (q + .5) / n; x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; fine(x - .07, y - .07, x + .07, y + .07, h, h + .34, 'lines')
def gallery(p0, pm_, p1, n, cols, ground_=0):
    p0, pm_, p1 = [np.array(p, float) for p in (p0, pm_, p1)]; c1 = 2 * pm_ - (p0 + p1) / 2; mid = np.array((1802., 1040.))
    F = [(1 - t) ** 2 * p0 + 2 * t * (1 - t) * c1 + t * t * p1 for t in np.arange(n + 1) / n]; N_ = []
    for i in range(n + 1): d_ = F[min(n, i + 1)] - F[max(0, i - 1)]; d_ = np.array([d_[1], -d_[0]]) / np.linalg.norm(d_); N_.append(d_ if np.dot(d_, F[i] - mid) > 0 else -d_)   # away from the middle
    W = [f + v * 8 for f, v in zip(F, N_)]; G = [f + v * 11 for f, v in zip(F, N_)]
    hole([[tuple(p) for p in [f - v * 13 for f, v in zip(F, N_)] + G[::-1]]], PLAZA)
    for i in range(n):
        o = -(N_[i] + N_[i + 1]) / 2; out = (o[0], 0, o[1]); f0, f1, w0, w1 = F[i], F[i + 1], W[i], W[i + 1]
        flat_('plaster' if i % 5 > 2 else 'sabin', (w0, w1), 0, 7, out)
        for h in (2, 4, 6):
            flat_('plaster', (f0, f1), h - .22, h + .06, out)
            facet('plaster', [B_(f0, h + .06), B_(f1, h + .06), B_(w1, h + .06), B_(w0, h + .06)], (0, 1, 0)); facet('plaster', [B_(f0, h - .22), B_(f1, h - .22), B_(w1, h - .22), B_(w0, h - .22)], (0, -1, 0))
            rail_(f0 + N_[i] * .4, f1 + N_[i + 1] * .4, out, h + .06, max(1, round(np.linalg.norm(f1 - f0) / 1.1)))
        if ground_: turned([f0, f1, w1, w0], 0, ground_, 'slab', .75)
    for i, e in ((0, F[1] - F[0]), (n, F[n - 1] - F[n])):   # the two ends, plaster on both faces
        e = e / np.linalg.norm(e)
        for sg in (1, -1): flat_('plaster', (F[i] + N_[i] * 5, G[i]), 0, 7, (e[0] * sg, 0, e[1] * sg))
    for q in range(cols):
        t = (q + .5) / cols * n; i = int(t); f = F[i] + (F[i + 1] - F[i]) * (t - i) + N_[i] * 1.5; post_(f[0], f[1], 0, 6, 'plaster')
        if q % 2 == 1:
            post_(f[0], f[1], 3.2, 3.72, 'red', 1.05); u = f - N_[i] * 7; rr = math.hypot(u[0] - 1802, u[1] - 1040); top = tent_h(rr)
            v = np.array([N_[i][1], -N_[i][0]]) * .16
            for sg in (1, -1): facet('kdark', [B_(f - N_[i] * 1.1 - v, 3.72), B_(f - N_[i] * 1.1 + v, 3.72), B_(u + v, top), B_(u - v, top)], (-N_[i][0] * sg, 0, -N_[i][1] * sg))
STAGE = .1
gallery((1746, 986), (1734, 1036), (1742, 1085), 14, 8); gallery((1810, 996), (1836, 987), (1864, 990), 10, 5); gallery((1865, 1003), (1866, 1008.5), (1865, 1014), 2, 1)
gallery((1761, 1095), (1779, 1099), (1798, 1101), 6, 3); gallery((1816, 1101.6), (1827, 1102), (1838, 1101), 4, 3, STAGE); gallery((1856, 1098), (1860, 1097.3), (1865, 1096), 2, 1); gallery((1864, 1093), (1868, 1075), (1865, 1055), 6, 3)
# The tower: 8 m across, round toward the water, floors with rails, two flights between each, a round lid on top.
def tower(at):
    tc, tr, ta = np.array(at, float), 8, -math.pi / 2
    def tp(a, r_=tr): return tc + r_ * np.array([math.cos(ta + a), math.sin(ta + a)])
    hole([[tuple(tp(q * math.pi / 8, 10)) for q in range(16)]], PLAZA)
    TA = [(-1 + q / 7) * 1.75 for q in range(15)]; back = [tp(1.75) - 9 * np.array([math.cos(ta), math.sin(ta)]), tp(-1.75) - 9 * np.array([math.cos(ta), math.sin(ta)])]
    ring_ = [tp(a) for a in TA]; body = ring_ + back
    for h, lo, hi in ((0, 0, STAGE), (2, 1.76, 2.08), (4, 3.76, 4.08), (6, 5.76, 6.08), (8, 8.6, 9.2)):
        turned([tuple(p) for p in body], lo, hi, 'slab' if h == 0 else 'plaster', .75)
        if 1:
            for a, b in zip(ring_, ring_[1:]):
                m_ = (a + b) / 2 - tc; flat_('plaster' if h else 'slab', (a + m_ * .03, b + m_ * .03), lo, hi, (m_[0], 0, m_[1]))
                if 0 < h < 8: rail_(a, b, (m_[0], 0, m_[1]), h + .08, 3)
    dv, sv = np.array([math.cos(ta), math.sin(ta)]), np.array([-math.sin(ta), math.cos(ta)])
    for a in (-1.45, 1.45): p_ = tp(a, tr - 1); post_(p_[0], p_[1], 0, 8.6, 'plaster', 1.15)
    p_ = tc - dv * 5; post_(p_[0], p_[1], 0, 8.6, 'plaster', 1.3)
    for sg in (1, -1): q0, q1 = tc + sv * sg * 7.6 - dv * 2, tc + sv * sg * 7.6 - dv * 10; [flat_('plaster', (q0, q1), 0, 8.6, tuple(np.array([sv[0], 0, sv[1]]) * z)) for z in (1, -1)]
    flat_('plaster', (tc + sv * 7.6 - dv * 9.6, tc - sv * 7.6 - dv * 9.6), 0, 8.6, (dv[0], 0, dv[1]))
    for h in (0, 2, 4):
        for d0, s0, s1, lo in ((-1.2, -5, 4.2, h), (-5.2, 4.2, -5, h + 1)):   # up to the right in front, then up to the left behind
            a, b, w = tc + dv * d0 + sv * s0, tc + dv * d0 + sv * s1, dv * 3
            for up, z in ((1, .1), (-1, 0)): facet('slab' if up > 0 else 'plaster', [B_(a, lo + z), B_(b, lo + 1 + z), B_(b - w, lo + 1 + z), B_(a - w, lo + z)], (0, up, 0))
            for e in (a, a - w):
                for z in (1, -1): facet('lines', [B_(e, lo - .04), B_(e + (b - a), lo + .96), B_(e + (b - a), lo + 1.32), B_(e, lo + .32)], (dv[0] * z, 0, dv[1] * z))
        m_ = tc - dv * 3.2 + sv * 5.6; turned([tuple(m_ + dv * x + sv * y) for x, y in ((-3.8, -1.4), (3.8, -1.4), (3.8, 1.6), (-3.8, 1.6))], h + .92, h + 1.1, 'plaster', .75)
tower((1807, 1099)); tower((1847, 1097))
# The middle of the courtyard (three videos the user took from an upper floor and from the water's edge): a round green pool in a ring of blue
# mosaic, then a ring of lawn, then curved stone steps to sit on, in two sweeps. A fountain comes down to the pool in three basins between two
# fins that sweep apart like a tail; behind it a small round bowl stands in the way in from the north, which is how the side was told: the
# stage is on the fountain's right with a stair tower beyond it, and both towers are on the south. Black granite boxes of palms close the ring.
def az(a, r_): a = math.radians(a); return 1802 + r_ * math.sin(a), 1040 - r_ * math.cos(a)   # a from the north, turning east
def ring(k, a0, a1, r0, r1, y, st=9):   # a flat piece of ring
    n = max(1, round((a1 - a0) / st))
    for q in range(n): a, b = a0 + (a1 - a0) * q / n, a0 + (a1 - a0) * (q + 1) / n; facet(k, [B_(az(a, r0), y), B_(az(b, r0), y), B_(az(b, r1), y), B_(az(a, r1), y)], (0, 1, 0))
def wall_(k, a0, a1, r_, lo, hi, side, st=9):   # its upright edge, seen from outside (1) or from the middle (-1)
    n = max(1, round((a1 - a0) / st))
    for q in range(n): a, b = a0 + (a1 - a0) * q / n, a0 + (a1 - a0) * (q + 1) / n; m_ = math.radians((a + b) / 2); flat_(k, (az(a, r_), az(b, r_)), lo, hi, (math.sin(m_) * side, 0, -math.cos(m_) * side))
def ends(k, a, r0, r1, lo, hi):
    for z in (1, -1): m_ = math.radians(a); flat_(k, (az(a, r0), az(a, r1)), lo, hi, (math.cos(m_) * z, 0, math.sin(m_) * z))
def kerb(k, a0, a1, r0, r1, lo, hi): ring(k, a0, a1, r0, r1, hi); wall_(k, a0, a1, r0, lo, hi, -1); wall_(k, a0, a1, r1, lo, hi, 1); ends(k, a0, r0, r1, lo, hi); ends(k, a1, r0, r1, lo, hi)
def stands(a0, a1, r0, r1, h, st=2):
    for x in np.arange(1802 - r1, 1802 + r1, st):
        for y in np.arange(1040 - r1, 1040 + r1, st):
            r_ = math.hypot(x + st / 2 - 1802, y + st / 2 - 1040); a = math.degrees(math.atan2(x + st / 2 - 1802, 1040 - y - st / 2))
            if r0 <= r_ < r1 and (a0 <= a <= a1 or a0 <= a - 360 <= a1 or a0 <= a + 360 <= a1): stand(x, y, x + st, y + st, h)
FA = -23   # the fountain looks a little west of north, at the way in
# Heights go in 32nds of a block, which is as fine as the drawing holds.
ring('poolgreen', 0, 360, 0, 19, .0625); kerb('mosaic2', 0, 360, 19, 20.2, 0, .1875); ring('mosaic', 0, 360, 20.2, 27.6, .03125); kerb('mosaic2', 0, 360, 27.6, 28.3, 0, .125); ring('granite', 0, 360, 28.3, 28.8, .0625); ring('turf', 0, 360, 28.8, 35, .03125)
SEATS = ((-4, 118), (-152, -42)); RISE_ = .0625
for a0, a1 in SEATS:
    for q in range(4):
        r0 = 35 + q * 2.1; h = RISE_ * (q + 1); wall_('slab', a0, a1, r0, h - RISE_, h, -1); ring('stone', a0, a1, r0, r0 + 1.8, h); ring('granite', a0, a1, r0 + 1.8, r0 + 2.1, h); stands(a0, a1, r0, r0 + 2.1, h)
    ends('slab', a0, 35, 43.4, 0, RISE_ * 2); ends('slab', a1, 35, 43.4, 0, RISE_ * 2)
TOP = RISE_ * 4
# Behind the seats a walk, and a planted bed with small lights; the stage is where the walk opens out toward the east way in.
def bed(a0, a1, r0, r1, hi):
    kerb('granite', a0, a1, r0, r0 + .7, 0, hi); wall_('granite', a0, a1, r1, 0, hi, 1); ring('turf2', a0, a1, r0 + .7, r1, hi - .03); ends('granite', a0, r0, r1, 0, hi); ends('granite', a1, r0, r1, 0, hi)
def tuft(x, y, h, n, w, k='leaf'):   # a small arching palm: fronds that rise, then fall
    for q in range(n):
        a = q * 6.283 / n + x; c, s = math.cos(a), math.sin(a); r_ = w * (.8 + q * 5 % 4 * .12); u = (-s * .42, c * .42); z = h + .34 + q * 7 % 5 * .05
        for p0, p1, y0, y1, w0, w1 in ((0, .5, h, z, .4, 1), (.5, 1, z, z - .17, 1, .15)):
            A = [B_((x + c * r_ * p0 - u[0] * w0, y + s * r_ * p0 - u[1] * w0), y0), B_((x + c * r_ * p0 + u[0] * w0, y + s * r_ * p0 + u[1] * w0), y0), B_((x + c * r_ * p1 + u[0] * w1, y + s * r_ * p1 + u[1] * w1), y1), B_((x + c * r_ * p1 - u[0] * w1, y + s * r_ * p1 - u[1] * w1), y1)]
            for o in (1, -1): facet(k, A, (0, o, 0))
for a0, a1 in ((-4, 66), (-152, -42)):
    ring('concrete', a0, a1, 43.4, 47.4, TOP); stands(a0, a1, 43.4, 47.4, TOP); a0 = 18 if a0 == -4 else a0; bed(a0, a1, 47.4, 52.4, TOP + .1)
    for q in range(6): a = a0 + (a1 - a0) * (q + .5) / 6; x, y = az(a, 49.6); fine(x - .25, y - .25, x + .25, y + .25, TOP + .06, TOP + .2, 'bulb'); x, y = az(a + 5, 50.4); tuft(x, y, TOP + .06, 5, 1.7, 'hedge' if q % 2 else 'leaf')
ring('concrete', 66, 118, 43.4, 46.8, TOP); ring('granite', 66, 118, 46.8, 47.4, TOP); ring('concrete', 66, 118, 47.4, 55, TOP); stands(66, 118, 43.4, 55, TOP); wall_('slab', 66, 118, 55, 0, TOP, 1); ends('slab', 66, 52.4, 55, 0, TOP)
bed(118, 208, 35, 41, .42)
for q in range(9): x, y = az(123 + q * 10, 38.4); tuft(x, y, .38, 7, 3.1)
# The fountain: solid to the walk behind it, its fins high at the back and nearly flat where they meet the ring.
def off(r_): return 5 + 31 * min(1, max(0, (45 - r_) / 17.4)) ** 1.7
def fin_h(r_): return .13 + .67 * max(0, (r_ - 27.6) / 17.4) ** 1.15
FR = [45 - 17.4 * q / 8 for q in range(9)]
for sg in (1, -1):
    for a, b in zip(FR, FR[1:]):
        for w, z in ((0, 1), (1.1, -1)):   # the outer face and the inner one
            p0, p1 = az(FA + sg * (off(a) - w * 57.3 / a), a), az(FA + sg * (off(b) - w * 57.3 / b), b); d_ = np.array(p1) - np.array(p0); n_ = np.array([d_[1], -d_[0]]); n_ = n_ if np.dot(n_, np.array(az(FA + sg * 90, 1)) - np.array((1802, 1040))) > 0 else -n_
            facet('mosaic2', [B_(p0, 0), B_(p1, 0), B_(p1, fin_h(b)), B_(p0, fin_h(a))], (n_[0] * z, 0, n_[1] * z))
        q_ = [B_(az(FA + sg * (off(r_) - w * 57.3 / r_), r_), fin_h(r_)) for r_, w in ((a, 0), (b, 0), (b, 1.1), (a, 1.1))]; facet('granite', q_, (0, 1, 0))
def pond_(r0, r1, h, n=4):   # one basin across the space between the fins: a rounded lip, water behind it
    o0, o1 = off(r0), off(r1)
    for q in range(n):
        t0, t1 = -1 + 2 * q / n, -1 + 2 * (q + 1) / n; lip = lambda t: r0 - 1.5 * (1 - t * t); a, b = az(FA + t0 * o0, lip(t0)), az(FA + t1 * o0, lip(t1)); c, d = az(FA + t1 * o0, lip(t1) + .7), az(FA + t0 * o0, lip(t0) + .7); e, f = az(FA + t1 * o1, r1), az(FA + t0 * o1, r1); m_ = math.radians(FA)
        flat_('mosaic2', (a, b), 0, h + .07, (-math.sin(m_), 0, math.cos(m_))); facet('mosaic2', [B_(v, h + .07) for v in (a, b, c, d)], (0, 1, 0)); facet('poolgreen', [B_(v, h) for v in (d, c, e, f)], (0, 1, 0))
pond_(39.8, 45, .55); pond_(34.6, 39.2, .36); pond_(30.2, 34, .19)
ends_ = [az(FA - 5, 45), az(FA + 5, 45)]; flat_('mosaic2', ends_, 0, .8, (math.sin(math.radians(FA)), 0, -math.cos(math.radians(FA))))
for r_, lo, hi in ((37.9, .36, .62), (32.8, .19, .43), (28.6, .05, .26), (19.6, .06, .2)):   # water falling from each lip
    for w in (-1.1, 0, 1.1): x, y = az(FA + w * 57.3 / r_, r_); fine(x - .2, y - .2, x + .2, y + .2, lo, hi, 'lines')
ring('poolgreen', FA - 3, FA + 3, 20.2, 28.6, .0625)
for r_, w, h in ((42.6, 0, .98), (42.2, 1, .84), (43, -1, .84)): x, y = az(FA + w * 57.3 / r_, r_); fine(x - .22, y - .22, x + .22, y + .22, .55, h, 'lines')
for w in (-1, 1): ring('mosaic2', FA + w * 1.9 - .4, FA + w * 1.9 + .4, 45, 57, .1)
ring('poolgreen', FA - 1.5, FA + 1.5, 45, 57, .05); bx, by = az(FA, 61)
for q in range(12):
    f = lambda t, r_: (bx + r_ * math.cos(t * math.pi / 6), by + r_ * math.sin(t * math.pi / 6)); a, b = q, q + 1; m_ = (a + b) / 2 * math.pi / 6
    facet('poolgreen', [B_(f(a, 0), .2), B_(f(b, 0), .2), B_(f(b, 4.2), .2), B_(f(a, 4.2), .2)], (0, 1, 0)); facet('mosaic2', [B_(f(a, 4.2), .27), B_(f(b, 4.2), .27), B_(f(b, 5), .27), B_(f(a, 5), .27)], (0, 1, 0)); flat_('mosaic2', (f(a, 5), f(b, 5)), 0, .27, (math.cos(m_), 0, math.sin(m_)))
fine(bx - .25, by - .25, bx + .25, by + .25, .2, .5, 'lines')
for a in (-75, -110, 40, 80, 150, 200): x, y = az(a, 24); fine(x - .3, y - .3, x + .3, y + .3, .045, .1, 'bulb')
# Tall lamps on the walk, and the stairs that climb across the front of the west gallery, a floor at a time.
for a, r_ in ((20, 55), (48, 57), (-60, 56), (-84, 58), (-112, 57), (-140, 55)): x, y = az(a, r_); fine(x - .2, y - .2, x + .2, y + .2, 0, 1.42, 'lines'); fine(x - .7, y - .7, x + .7, y + .7, 1.42, 1.5, 'bulb')
for y0, y1, lo in ((1084, 1068, 0), (1066, 1050, 2)):
    for up, z in ((1, .1), (-1, -.02)): facet('slab' if up > 0 else 'plaster', [B_((1738.5, y0), lo + z), B_((1742.5, y0), lo + z), B_((1742.5, y1), lo + 2 + z), B_((1738.5, y1), lo + 2 + z)], (0, up, 0))
    for x in (1738.5, 1742.5):
        for z in (1, -1): facet('lines', [B_((x, y0), lo - .05), B_((x, y1), lo + 1.95), B_((x, y1), lo + 2.34), B_((x, y0), lo + .34)], (z, 0, 0))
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
for q in ((1707, 969, 1708.4, 1124.6), (1883.2, 969, 1884.6, 1124.6), (1708.4, 969, 1883.2, 970.4), (1708.4, 1123.2, 1883.2, 1124.6)): fine(*q, 9.06, 9.44, 'red')   # the frame's outer edge
for y in (982, 1104): deck(1724, y, 1873, y + 3, 9, 9.5, 'red')
for v in range(984, 1106, 24):
    for a, b, q in ((1708, 1726, 1712), (1871, 1884, 1878)): deck(a, v, b, v + 2, 9, 9.5, 'red'); deck(q, v, q + 2, v + 2, 7, 9, 'kdark')
for v in range(1728, 1872, 24):
    for a, b, q in ((970, 984, 975), (1105, 1124, 1115)): deck(v, a, v + 2, b, 9, 9.5, 'red'); deck(v, q, v + 2, q + 2, 7, 9, 'kdark')
# The gate: entry road on one side, exit on the other, the gate building between them, and two pillars beside each road.
# All of it is in entrance.py.
# The Spiral, from a photo of 2020 on Wikimedia Commons and a campus tour of 2024: one square tube of polished steel climbing in a square
# corkscrew, three turns, its last piece lifted to the sky, on a block of black granite. Sizes: the granite's top is level with the eye in both
# pictures (1.6 m), which makes the steel 15 m tall, 6 m wide and 2.1 m thick; the satellite gives the path round it, 25 m a side.
SPX, SPY, M = 1549, 481, 1 / .512
fine(SPX - 4.3 * M, SPY - 4.3 * M, SPX + 4.3 * M, SPY + 4.3 * M, 0, .5, 'kdark'); fine(SPX - 4.5 * M, SPY - 4.5 * M, SPX + 4.5 * M, SPY + 4.5 * M, .4375, .53125, 'slate')
for q in ((-12.3, -9.2, -11, 12.3), (11, -9.2, 12.3, 12.3), (-11, 11, 11, 12.3), (-11, -12.3, 11, -11)): fine(SPX + q[0] * M, SPY + q[1] * M, SPX + q[2] * M, SPY + q[3] * M, 0, .03125, 'slab')
for n in range(28):   # clipped shrubs round the granite, some of them tall cones
    t = n / 28 * 8; side_, along = int(t) // 2, (t % 2 - 1) * 6.2; px_, py_ = [(along, -6.2), (6.2, along), (-along, 6.2), (-6.2, -along)][side_]; tall_ = n % 3 == 0; px_, py_ = SPX + px_ * M, SPY + py_ * M
    for r_, lo_, hi_ in ((1.1, 0, .28), (.85, .28, .5), (.5, .5, .68)) if tall_ else ((1.2, 0, .2), (.8, .2, .28)): fine(px_ - r_, py_ - r_, px_ + r_, py_ + r_, lo_, hi_, 'hedge')
for q in (-1, 1):
    for r_ in (-1, 1): fine(SPX + q * 5.2 * M - .4, SPY + r_ * 5.2 * M - .4, SPX + q * 5.2 * M + .4, SPY + r_ * 5.2 * M + .4, 0, .09, 'bulb')
# From pictures of 2026: two rows of clipped cypress lead over the grass to the Spiral from the south. Further south, facing Admin, "I ♥ IIT ROPAR"
# in standing letters on a two-step seat of black granite, and the bare flagpole behind it (its foot is on the satellite image, its height a guess).
for q in range(6):
    for x in (1542.5, 1555.5): y = 503 + q * 7.2; [fine(x - r_, y - r_, x + r_, y + r_, lo_, hi_, 'hedge') for r_, lo_, hi_ in ((1.1, .02, .5), (.85, .5, .72), (.45, .72, .84))]
fine(1549.75, 629.6, 1564.25, 633.4, 0, .145, 'kdark'); fine(1549.75, 629.6, 1563.45, 631.8, .145, .27, 'kdark'); fine(1555.25, 631.8, 1556.45, 631.95, .165, .25, 'bronze')
fine(1550.15, 630.55, 1562.35, 630.85, .27, .285, 'kdark')
for x, n in ((1553.25, 1), (1559.25, 2)): sign(x, 630.9, .41, 's', .98, .25, ['#love%d' % n], '', '#ffffff', to=32); sign(x, 630.7, .41, 'n', .98, .25, ['#evol%d' % n], '', '#ffffff', to=32)
FLAG = entrance.flagpole(globals())
def corkscrew():   # a square section pushed along the path, cut on the slant at every corner so that each face stays flat
    side_, up_, thick, pts = 3.7, .98, 2.1, []; turn_ = math.radians(18)
    for n in range(14): c = [(-1, 1), (1, 1), (1, -1), (-1, -1)][n % 4]; pts.append(np.array([c[0] * side_ / 2, .75 + n * up_, c[1] * side_ / 2]))
    pts[-1] = pts[-2] + (pts[-1] - pts[-2]) * .55 + np.array([0, 3.2, 0]); pts = [np.array([p[0] * math.cos(turn_) - p[2] * math.sin(turn_), p[1], p[0] * math.sin(turn_) + p[2] * math.cos(turn_)]) for p in pts]
    d_ = [(b - a) / np.linalg.norm(b - a) for a, b in zip(pts, pts[1:])]; u = np.cross([0, 1, 0], d_[0]); u /= np.linalg.norm(u); v = np.cross(d_[0], u)
    ring = [pts[0] + (u * a + v * b) * thick / 2 for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]; out_ = []
    for n in range(len(d_)):
        cut_ = d_[n] + d_[n + 1] if n + 1 < len(d_) else d_[n]; nxt = [p + d_[n] * np.dot(pts[n + 1] - p, cut_) / np.dot(d_[n], cut_) for p in ring]
        mid = sum(ring + nxt) / 8
        for i in range(4): out_.append(([ring[i], nxt[i], nxt[(i + 1) % 4], ring[(i + 1) % 4]], mid))
        ring = nxt
    out_.append((ring, pts[-2])); return out_
for q, mid in corkscrew():
    facet('steel', [((SPX - X0) / C + p[0] / 3.072, .53 + max(0, p[1]) / 3.072, (SPY - Y0) / C + p[2] / 3.072) for p in q], sum(q) / 4 - mid, True)
# The library's open square (Yatharth: greenery and grey corridors; the plan is off the satellite): grey covered walks along its walls, planted
# rows between grey paths, one corridor crossing it on the slant higher up, and a small white block at the south end.
for q in ((1541, 1025, 1568, 1029), (1541, 1069, 1568, 1073), (1541, 1029, 1545, 1069), (1564, 1029, 1568, 1069)): fine(*q, 0, .08, 'slab'); fine(*q, 1.05, 1.17, 'concrete')
for y in range(1029, 1070, 8):
    for x in (1544.3, 1564): fine(x, y - .4, x + .7, y + .3, .08, 1.05, 'concrete')
for q, y in enumerate((1030.5, 1036.5, 1047, 1053, 1059)):
    fine(1546.5, y, 1553, y + 3.4, 0, .16 + q % 2 * .06, 'hedge'); fine(1556, y, 1562.5, y + 3.4, 0, .22 - q % 2 * .06, 'hedge'); fine(1545, y + 3.8, 1564, y + 5.4, 0, .05, 'slab')
fine(1553.4, 1029, 1555.6, 1069, 0, .06, 'slab')
for x, y in ((1549, 1048.5), (1559.5, 1038), (1560, 1060.5)): fine(x - .3, y - .3, x + .3, y + .3, 0, .9, 'wood'); fine(x - 2, y - 2, x + 2, y + 2, .8, 1.5, 'hedge'); fine(x - 1.2, y - 1.2, x + 1.2, y + 1.2, 1.5, 1.8, 'hedge')
turned([(1541, 1043), (1568, 1032), (1568, 1037), (1541, 1048)], 2.4, 2.55, 'concrete'); turned([(1541, 1043), (1568, 1032), (1568, 1032.6), (1541, 1043.6)], 2.55, 2.9, 'concrete'); turned([(1541, 1047.4), (1568, 1036.4), (1568, 1037), (1541, 1048)], 2.55, 2.9, 'concrete')
deck(1550, 1064.5, 1558, 1070, 0, 3, 'lines')
# Shiv Mandir, from the user's photo inside it: an open shed of white corrugated sheets under a grey sloping tin roof, on black granite. The
# back wall has two small windows, a framed picture and garlands; the right wall is open in the middle. In front of the picture the murti in
# red on a steel table; to its right the shivling on its granite block, under a copper pot on a tall stand, with Nandi beside it.
# It opens to the east (Yatharth). It is written down below as if it faced south, and `fine_` turns every piece a quarter round its middle.
fine_ = fine
def fine(x0, y0, x1, y1, lo, hi, k): fine_(y0 + 1212, 3149 - x1, y1 + 1212, 3149 - x0, lo, hi, k)
hole([R(2130, 918, 2153, 950), R(2130, 987, 2153, 1019)]); ground(16 + kind('slab'), polys=[R(2150, 991, 2155, 1015)])
fine(2135, 926, 2157, 942, 0, .06, 'kdark')
for q in (2141, 2147.4): fine(q, 928, q + .5, 941.6, .06, .075, 'slab')
fine(2136, 927, 2156, 927.4, .06, .9, 'mandir'); fine(2155.6, 927.4, 2156, 940.6, .06, .5, 'mandir'); fine(2155.6, 927.4, 2156, 940.6, .7, .95, 'mandir')
for q in range(9): fine(2136, 927.4, 2155.6, 927.6, .1 + q * .09, .14 + q * .09, 'steel')
for q in range(4): fine(2156, 927.4, 2156.2, 940.6, .1 + q * .1, .14 + q * .1, 'steel')
for q in (2136, 2142.6, 2149.2, 2155.4): fine(q, 940.4, q + .5, 940.9, .06, 1.06, 'lines'); fine(q, 927.4, q + .4, 927.8, .06, .9, 'lines')
for q in range(16): fine(2134.8, 925.8 + q, 2157.2, 926.8 + q, .9 + q * .012, .95 + q * .012, 'tinroof')
for x in (2139, 2150.4): fine(x, 927.5, x + 2.1, 927.8, .42, .62, 'lines'); fine(x + .2, 927.8, x + 1.9, 927.9, .44, .6, 'kblue')
sign(927.7 + 1212, 3149 - 2145, .7, 'e', .32, .36, ['#picture'], '#b8862e', '#ffffff', to=32)
fine(2143.8, 929.2, 2146.2, 931, .06, .3, 'steel'); fine(2143.6, 929, 2146.4, 931.2, .3, .33, 'kred')
fine(2144.3, 929.4, 2145.7, 930.6, .33, .43, 'kred'); fine(2144.6, 929.6, 2145.4, 930.4, .43, .5, 'kred'); fine(2144.75, 929.7, 2145.25, 930.3, .5, .56, 'cream'); fine(2144.7, 929.7, 2145.3, 930.3, .56, .61, 'kyellow')
fine(2141.8, 930.6, 2143.3, 931.8, .06, .13, 'maroon'); fine(2140, 933, 2143, 935.4, .06, .075, 'kred'); fine(2140.6, 933.5, 2142.4, 934.9, .075, .085, 'kyellow')
fine(2150.6, 929.4, 2153.8, 931.4, .06, .22, 'maroon'); fine(2151, 929.9, 2151.9, 930.9, .22, .25, 'kdark'); fine(2151.2, 930.1, 2151.7, 930.7, .25, .36, 'kdark'); fine(2152.4, 930, 2153.5, 930.6, .22, .29, 'lines'); fine(2153.2, 930.1, 2153.6, 930.5, .29, .33, 'lines')
for x, y in ((2150.3, 929.3), (2152.3, 929.3), (2151.3, 931.5)): fine(x, y, x + .15, y + .15, .06, .56, 'kdark')
fine(2150.9, 929.8, 2152, 931, .56, .7, 'bronze'); fine(2151.15, 930.05, 2151.75, 930.75, .7, .74, 'bronze')
for x, y, z in ((2137.6, 928, .3), (2138.2, 928, .4), (2142.1, 928, .36), (2139.4, 940.6, .82), (2146, 940.6, .84), (2152.4, 940.6, .8), (2154.6, 928.2, .62)): fine(x, y, x + .4, y + .4, z, .92 if y < 930 and x > 2150 else z + .2, 'lilac'); fine(x + .1, y, x + .6, y + .3, z + .16, z + .25, 'hedge')
fine = fine_


# ---- everything else on Map 1: sports grounds, courts, the bus stand, food stalls, gardens, car parks ----
def surface(k, **a): ground(16 + kind(k), **a)
def rect(x0, y0, x1, y1):   # painted lines, a hand wide
    for q in ((x0, y0, x1, y0 + .38), (x0, y1 - .38, x1, y1), (x0, y0, x0 + .38, y1), (x1 - .38, y0, x1, y1)): fine(*q, 0, .03125, 'lines')
def ring(x, y, r):
    n = int(r * 6.2832 / 1.1)
    for q in range(n):
        a, b = q / n * 2 * math.pi, (q + 1) / n * 2 * math.pi; u, v = (x + r * math.cos(a), y + r * math.sin(a)), (x + r * math.cos(b), y + r * math.sin(b)); fine(min(u[0], v[0]) - .1, min(u[1], v[1]) - .1, max(u[0], v[0]) + .1, max(u[1], v[1]) + .1, 0, .03125, 'lines')
import sports, yards; yards.on_the_ground(globals()); sports.on_the_ground(globals())   # the football, cricket and practice grounds
# courts
def court(k, x0, y0, x1, y1, net=True, vert=False, hoops=False):
    surface(k, polys=[R(x0, y0, x1, y1)]); rect(x0 + 4, y0 + 4, x1 - 4, y1 - 4); m = (y0 + y1) / 2
    if net:
        fine(x0 + 3, m, x1 - 3, m + .3, .08, .34, 'lines')
        for q in (x0 + 2.6, x1 - 3): fine(q, m, q + .4, m + .4, 0, .38, 'kdark')
    if hoops:
        for y in (y0 + 5, y1 - 7): x = (x0 + x1) / 2; fine(x, y, x + .5, y + .5, 0, 1, 'kdark'); fine(x - 1.5, y + .5, x + 2, y + .8, .92, 1.28, 'lines'); fine(x - .2, y + .8, x + .7, y + 1.7, .96, 1, 'kred')
surface('hardg', polys=[R(1396.5, 1901, 1442, 1969.5), R(1359.3, 1971, 1442.4, 2044)])   # olive surrounds, blue-violet courts; the volleyball courts are sand (Google, 2026). Their lines, nets and fences: yards.courts
surface('pitch', polys=[R(1332, 1901, 1394.6, 1969)]); surface('hard', polys=[R(1403.2, 1908.9, 1434.6, 1965.7), R(1369.5, 1983.8, 1391.4, 2031.6), R(1411, 1983.8, 1433, 2031.6), R(1322, 1996.3, 1341.3, 2038.7)])
surface('pitch', polys=[R(751, 912, 794, 1019)]); court('pitch', 753, 915, 789, 966); court('pitch', 753, 968, 789, 1017); surface('pitch', polys=[R(661.8, 741.5, 703, 774)]); surface('courtd', polys=[R(650.5, 774.5, 716, 842)]); surface('pitch', polys=[[(2294, 590), (2308, 592), (2311, 606), (2309, 621), (2297, 625), (2291, 612)]]); fine(2293, 607, 2309, 607.3, .08, .34, 'lines'); fine(2292.6, 607, 2293, 607.4, 0, .38, 'kdark'); fine(2309, 607, 2309.4, 607.4, 0, .38, 'kdark')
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
# ribbed paving round the department blocks, from the same view
for q in (R(1112, 748, 1136, 799), R(1048, 776, 1075, 799), R(1012, 843, 1074, 898), R(1888, 784, 1905, 808), R(1823, 816, 1842, 832), R(2001, 755, 2032, 774), R(1966, 785, 1990, 827)):
    mat[(cover(polys=[q]) > .5) & (hgt == 0) & np.isin(mat, (GRASS, LAWN, DRY))] = 16 + kind('strips')
for q in (R(882, 1124, 918, 1200), R(954, 1124, 992, 1200), R(824, 1192, 998, 1200)): mat[(cover(polys=[q]) > .5) & (hgt == 0) & np.isin(mat, (GRASS, LAWN, DRY))] = 16 + kind('yard')   # paved between Raavi's wings and in front, as Google's 2026 view shows
for x0, k in ((969, 'hard'), (893, 'slab')):   # the courts there
    m = (cover(polys=[R(x0, 1143, x0 + 17, 1177)]) > .5) & (hgt == 0); mat[m] = 16 + kind(k)
# buses and cars; every car park gets a few
def bus(x, y):   # 11 m long, 2.6 m wide, 3.1 m tall
    fine(x, y, x + 21.5, y + 5, .15, 1.02, 'kyellow'); fine(x + .8, y - .1, x + 20.6, y + 5.1, .55, .82, 'kdark'); fine(x - .1, y + .5, x + .3, y + 4.5, .5, .85, 'kdark')
    for q in (3, 16.5): fine(x + q, y - .1, x + q + 2, y + 5.1, 0, .32, 'kdark')
def car(x, y, k):   # 4.2 m long, 1.8 m wide, 1.5 m tall
    x += 1; y += 2; fine(x, y, x + 3.5, y + 8.2, .08, .3, k); fine(x + .2, y + 2, x + 3.3, y + 6.8, .3, .44, 'kdark'); fine(x + .3, y + 2.5, x + 3.2, y + 6.2, .44, .49, k)
    for q in (1.2, 5.8): fine(x - .1, y + q, x + 3.6, y + q + 1.2, 0, .2, 'kdark')
bus(904, 680); bus(850, 742)
CARS = ('lines', 'kred', 'slab', 'lines', 'kblue', 'slab')
for n, (x, y) in enumerate([(850, 645), (860, 645), (882, 645), (856, 780), (872, 780), (890, 780)] + [(x, 1872) for x in (1545, 1560, 1590, 1635, 1650, 1710, 1770)] + [(x, 1888) for x in (1560, 1605, 1680, 1740)] + [(1985, 901), (2036, 901), (2004, 919), (2038, 937), (1992, 1042), (2030, 1042), (2010, 1059), (2046, 1076)] + [(x, 862) for x in (1677.5, 1684, 1691, 1719.4, 1771, 1796, 1803, 1810, 1822.7, 1860, 1877.5)]): car(x, y, CARS[n % 6])
# The food places, from photos, the 2026 imagery and Yatharth.
P_ = lambda i: (pl[i][4], pl[i][5])
for q in [R(753, 1076, 787, 1113), R(631, 864, 643, 877), R(1912, 828, 1924, 846), R(807, 931, 834, 954), R(807, 898, 834, 916)]: hole([[(a + (4 if a > q[0][0] else -4), b + (4 if b > q[0][1] else -4)) for a, b in q]], PLAZA)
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
def shifted(n, m, s, dx, dy):   # slide everything drawn since those marks across the map
    for d in decks[n:]: d[0] += dx / 1.5; d[2] += dx / 1.5; d[1] += dy / 1.5; d[3] += dy / 1.5
    for q in SIGNS[m:]: q[0] = round(q[0] + dx / C, 3); q[2] = round(q[2] + dy / C, 3)
    STAND[s:] = [(a + dx, b + dy, c + dx, d + dy, h) for a, b, c, d, h in STAND[s:]]
def lifted(n, m, h):   # raise everything drawn since those marks
    for d in decks[n:]: d[4] += h * 4; d[5] += h * 4
    for q in SIGNS[m:]: q[1] = round(q[1] + h, 3)
# Nescafe, also Maggi Point: a brown hut with red-orange window frames, open to the east. Its one flat roof carries on far out in front as a
# shed on two posts. Under it a bench like the Rose Garden's on each side, facing each other, each with a table before it, and a wide way
# between them up the stairs to the counter. The table with the pointed roof is out on the grass (all Yatharth).
t0 = len(decks), len(SIGNS), len(STAND); base(809, 897, 832.5, 915, .1875); n0, m0 = len(decks), len(SIGNS)
fine(810.5, 898.5, 820.5, 913.5, 0, 1.25, 'cocoa'); fine(809, 896.7, 833, 915.3, 1.25, 1.5, 'cocoa'); fine(820.5, 901.5, 821.7, 910.5, .3, .345, 'wood')
for y in (897.6, 913.8): fine(831.2, y, 831.8, y + .6, 0, 1.25, 'kdark')
for y, d in ((899, 1), (913, -1)):   # the back rest is on the outside, the table toward the middle
    f = lambda x0, a, x1, b, lo, hi, k: fine(x0, min(y + a * d, y + b * d), x1, max(y + a * d, y + b * d), lo, hi, k)
    f(823.6, 0, 829.6, .9, .12, .16, 'wood'); f(823.6, -.2, 829.6, 0, .12, .3, 'wood'); f(823.8, 1.6, 829.4, 3, .21, .25, 'maroon')
    for x in (824, 828.9): f(x, 0, x + .3, .9, 0, .12, 'kdark'); f(x, 2.1, x + .3, 2.5, 0, .21, 'kdark')
for y in (902, 910): fine(826.2, y - .3, 826.8, y + .3, 1.21, 1.25, 'bulb')
fine(833, 899.6, 833.4, 912.4, 1.18, 1.58, 'cocoa'); sign(833.5, 906, 1.38, 'e', 1.9, .32, ['#nescafe'], '#c8161d', '#ffffff', to=32)
fine(809, 896.7, 833, 915.3, 1.5, 1.53, 'slate')   # weathered dark from above (Google's 2026 view, and Yatharth)
lifted(n0, m0, .1875); stairs(832.5, 902, 910, .1875, 2); shifted(*t0, -3, -3); table(839.5, 904.5, 'maroon')
# Burger House, from the user's photo of its front (south): a black printed wall with the logo, the food and gold chevrons, a glowing navy board
# over the left half, steps up to a door beside a yellow poster, an air conditioner in the wall, a blue bin at the right end, a red carpet.
t0 = len(decks), len(SIGNS), len(STAND); n0, m0 = t0[:2]; hut(809, 936.5, 825, 948, 1.15, 'lines', 'slab'); surface('strips', polys=[R(804, 949, 854, 968)])
fine(809, 948, 825, 949, 0, 1.15, 'kdark'); fine(808.6, 949, 818, 949.5, .94, 1.15, 'kdark')
sign(820, 949.1, .56, 's', 1.62, .96, ['#wall'], '#0e0e10', '#ffffff', to=32); sign(812, 949.1, .5, 's', .98, .68, ['#door'], '#0e0e10', '#ffffff', to=32)
sign(813.3, 949.6, 1.045, 's', 1.5, .21, ['#name'], '#0b1838', '#ffffff', to=32)
fine(818.3, 949, 819.9, 950.2, .56, .76, 'lines'); fine(825, 945.6, 825.8, 947.4, .72, .98, 'lines')
lifted(n0, m0, .125); base(808.2, 935.7, 825.8, 949.8, .1875); fine(809, 949.8, 815, 951, 0, .28, 'slab'); stand(809, 949.2, 815, 951, .28); stairs(951, 809, 815, .28, 4, south=True)
fine(826.2, 949.4, 828, 951.2, .22, .6, 'kblue'); fine(826, 949.2, 828.2, 951.4, .6, .66, 'kblue')
for x in (826.4, 827.5): fine(x, 950, x + .3, 950.6, 0, .22, 'steel')
fine(815.5, 951, 825, 954.5, 0, .035, 'maroon'); shifted(*t0, 6, 0)
table(829.5, 963, 'maroon', 'steel')   # just the one
# The Cafeteria: Kerala Canteen, Sohail Juice and the Cafeteria share one building and one big grey-blue roof. It looks west.
deck(757, 1078.5, 786.5, 1110.5, 0, 1.75, 'canteen'); fine(755.9, 1078.6, 757, 1110.4, 0, 1.75, 'steel')
deck(752, 1077, 788, 1112, 1.75, 2, 'roofblue')
for y in (1077, 1088.5, 1100, 1110.5): deck(752, y, 753.5, y + 1.5, 0, 1.75, 'steel')
for y in (1083.5, 1095, 1106.5):   # three doorways to the west, one each, facing the tables
    fine(755.2, y - 3.2, 755.9, y + 3.2, 0, 1.38, 'steel'); fine(755, y - 2.6, 755.2, y + 2.6, 0, 1.25, 'kdark'); fine(754.8, y - .15, 755, y + .15, 0, 1.25, 'steel'); fine(752.6, y - 3.2, 755, y + 3.2, 0, .0625, 'slab')
# Between and beside the three doors: grey metal frames of dark glass over a low wall of white brick, under a strip of white ribbed sheet;
# tall glasses of juice on Sohail's doors, a menu above, yellow stickers; idli, uttapam, vada and dosas on Kerala
# Canteen's, its printed board above, and bare earth in front (pictures from autumn 2026).
for a, b in ((1078.7, 1080.2), (1086.8, 1088.4), (1088.8, 1091.6), (1098.4, 1103.1), (1109.9, 1110.5)):
    fine(755.5, a, 755.9, b, 0, .3, 'cream'); fine(755.7, a, 755.9, b, .3, 1.38, 'steel')
    for n, y in enumerate(np.arange(a + .15, b - .5, 1.15)):
        for lo, hi in ((.34, .62), (.66, 1.02), (1.06, 1.34)) if n % 2 else ((.34, .78), (.82, 1.34)): fine(755.5, y, 755.7, min(y + 1, b - .1), lo, hi, 'glassy')
for q in range(65): fine(754.6, 1078.8 + q * .5, 755.2, 1079.1 + q * .5, 1.36, 1.6, 'lines')
fine(754.75, 1078.8, 755.2, 1111, 1.38, 1.58, 'slab')
sign(754.7, 1083.5, .82, 'w', .84, .72, ['#kerala'], '#2a2c31', '#ffffff', to=32); sign(754.4, 1083.5, 1.3, 'w', 1.9, .2, ['#canteen'], '#17180f', '#ffffff', to=32)
ground(16 + kind('dirt'), polys=[[(752, 1075), (752, 1113), (741, 1114), (733, 1110), (728, 1101), (731, 1090), (727, 1082), (735, 1074)]])
sign(754.7, 1095, .78, 'w', .84, .72, ['#juice'], '#2a2c31', '#ffffff', to=32); sign(755.3, 1090.2, 1.17, 'w', .44, .3, ['#menu'], '#f3efe2', '#ffffff', to=32)
for y in (1099.2, 1102.4): sign(755.4, y, .74, 'w', .2, .24, ['#nopark'], '#ffd400', '#ffffff', to=32)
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
# (BoM Express itself is yards.bom)
# Both are drawn in yards: bom and bake.
surface('yard', polys=[R(1145.6, 845.5, 1156.5, 865)]); surface('maroon', polys=[R(1145, 857.6, 1151, 861.4)])
# Chai Sutta Bar, from the user's night photo: brown walls of upright slats without windows, a low-pitched red tin roof with a red edge, on a
# concrete base wider than the hut. Open to the south, strung with lights. East of it, tables on paving under the trees.
# From its south-east corner (the user's photo, looking north): the long side faces south under a straight eave with a strip of white lace and
# light along it, CSB in glowing letters on the slats, and at the corner a hatch open on both sides, its white flap propped up over the east one.
fine(1911.5, 822.5, 1929, 843.5, 0, .07, 'slab'); fine(1915, 826, 1921.4, 840, .07, .98, 'slat'); fine(1921.4, 826, 1927.5, 833, .07, .98, 'slat')
fine(1921.4, 833, 1927.5, 840, .07, .42, 'slat'); fine(1921.4, 833, 1927.5, 840, .8, .98, 'slat')
fine(1921.4, 833, 1921.6, 839.8, .42, .8, 'lines'); fine(1921.6, 833, 1927.3, 833.2, .42, .8, 'lines'); fine(1921.6, 833.2, 1927.3, 839.7, .78, .8, 'bulb')
fine(1921.4, 832.8, 1927.8, 840.3, .42, .44, 'steel'); fine(1927.3, 839.8, 1927.6, 840.1, .44, .8, 'steel'); fine(1921.4, 839.9, 1921.6, 840.1, .44, .8, 'steel'); fine(1921.4, 839.9, 1927.6, 840.1, .79, .81, 'kdark')
fine(1921.8, 834, 1923.4, 837, .44, .6, 'steel'); [fine(1924 + q * .8, 838.6, 1924.5 + q * .8, 839.1, .44, .53 + q % 2 * .03, 'steel') for q in range(4)]
for q in range(7): fine(1921.5 + q * .14, 840.1, 1921.7 + q * .14, 840.25, .44 + q * .05, .5 + q * .05, 'korange')   # the prop at the left of the hatch
for q in range(8): fine(1927.6 + q * .5, 832.8, 1928.1 + q * .5, 840.1, .8 - q * .012, .815 - q * .012, 'lines'); fine(1927.6 + q * .45, 839.7, 1928.05 + q * .45, 839.9, .42 + q * .035, .46 + q * .035, 'steel')
for q in range(16):
    x = 1915 + q * .8; fine(x, 825.8, x + .4, 826, .07, .98, 'wood'); fine(x, 840, x + .4, 840.15, .07, .98 if x < 1921 else .42, 'wood')
for q in range(18): fine(1914.8, 826 + q * .8, 1915, 826.4 + q * .8, .07, .98, 'wood'); fine(1927.5, 826 + q * .8, 1927.7, 826.4 + q * .8, .07, .98 if q < 9 else .42, 'wood')
fine(1915, 840, 1927.5, 840.2, .83, .9, 'wood'); fine(1915, 840.2, 1927.5, 840.35, .9, .92, 'bulb')
fine(1916, 840.15, 1920.1, 840.35, .53, .81, 'cocoa1'); fine(1918.85, 840.35, 1920.1, 840.4, .53, .81, 'kred')
for x, l in ((1917, 'C'), (1918.2, 'S'), (1919.45, 'B')): sign(x, 840.55, .67, 's', .3, .4, [l], '', 'light', to=32)
fine(1913.2, 824.2, 1929.3, 842.6, .92, 1.02, 'maroon')
for q in range(27): fine(1913.2 + q * .6, 842.6, 1913.5 + q * .6, 842.75, .86, .92, 'cream')
for q in range(14): fine(1913.6 + q * 1.15, 842.4, 1913.8 + q * 1.15, 842.7, 1.02, 1.05, 'bulb')
for q in range(8): fine(1913.4, 824.4 + q * 1.1, 1929.1, 842.4 - q * 1.1, 1.02 + q * .05, 1.07 + q * .05, 'red')
for q in range(7):
    for x in (1913.3, 1929.1): fine(x, 825.6 + q * 1.1, x + .1, 841.2 - q * 1.1, 1.02 + q * .05, 1.07 + q * .05, 'slat')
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
surface('yard', polys=[S_(828, 192, 864, 246), S_(828, 430, 864, 494)])
BAYS = [('bay', bay_(*q)) for q in ((830, 154, 912, 180), (920, 154, 1008, 180), (872, 190, 1000, 213), (872, 225, 1000, 248), (842, 264, 900, 286), (918, 274, 944, 342), (953, 274, 978, 342), (988, 274, 1014, 342), (918, 346, 944, 412), (953, 346, 978, 412), (988, 346, 1014, 412),
    (838, 400, 904, 423), (874, 436, 998, 458), (874, 470, 998, 493), (842, 504, 924, 528), (928, 504, 1010, 528))]
def at110(t): return [(1808.6 + (float(a) - 605) * .2298, 1254.8 + (float(b) - 454) * .2298) for a, b in (q.split(',') for q in t.split())]   # a place on Google's 2026 picture taken from 110 m over the south road
BAYS += [('bay', q) for q in ([(1574, 1251), (1619, 1251), (1618, 1260.5), (1583, 1260.5)], [(1622, 1251), (1661, 1251), (1659, 1260.5), (1630, 1260.5)], [(1664, 1250.4), (1702, 1250.2), (1701, 1259.4), (1674, 1259.6)], [(1706, 1250), (1741, 1250), (1742, 1258), (1714, 1258.4)],
    [(1748, 1250), (1763, 1249.6), (1771, 1254), (1763, 1259), (1753, 1258.4)], [(1783, 1248.6), (1823, 1248.6), (1814, 1258.5), (1792, 1258.5)], [(1834, 1248.4), (1856, 1248.2), (1861, 1254), (1856, 1258), (1842, 1258)], [(1930, 1249), (1944, 1249), (1952, 1256), (1948, 1260), (1940, 1260)],
    [(1988, 1249), (2005, 1248.6), (2006, 1257), (2002, 1259.5), (1998, 1259)], [(2009, 1248.6), (2059, 1247.6), (2062, 1256), (2058, 1258), (2018, 1259)], [(1792, 1239), (1803, 1229.5), (1815, 1229), (1820, 1232), (1815, 1239)], [(1836, 1239), (1846, 1229), (1860, 1229), (1864, 1231), (1860, 1238.8)],
    [(1919, 1238), (1924, 1227.5), (1953, 1227), (1956, 1230), (1950, 1238)], [(1957, 1238), (1966, 1227), (1984, 1226), (1986, 1230), (1983, 1237.8)], [(1988, 1237.6), (1998, 1226), (2026, 1226), (2028, 1229), (2019, 1237)], [(2025, 1237), (2034, 1226), (2048, 1225), (2050, 1230), (2047, 1236.6)])]
BAYS += [('yard', q) for q in ([(1573, 1242), (1584, 1233), (1600, 1232), (1601, 1242)], [(1604, 1242), (1614, 1232.5), (1644, 1231.5), (1645, 1235), (1639, 1241.6)], [(1646, 1241.6), (1655, 1232), (1681, 1231), (1683, 1234), (1680, 1241)], [(1686, 1241), (1697, 1231), (1722, 1230), (1724, 1234), (1720, 1240.4)], [(1726, 1240.4), (1737, 1230), (1759, 1229.5), (1762, 1233), (1760, 1240)])]
def bays():   # drawn as flat sheets with their true slanted ends; the cells under them, a little smaller, only keep the grass away
    for k, p in BAYS:
        c = [sum(v) / len(p) for v in zip(*p)]; m = (cover(polys=[[(x + (c[0] - x) * .12, y + (c[1] - y) * .16) for x, y in p]]) > .55) & (hgt == 0) & (mat != ROAD); mat[m] = 16 + kind(k)
        for q in ([p[:4]] if len(p) == 4 else [p[:4], p[3:] + p[-1:] * (6 - len(p)) + p[:1]]): facet(k, [((x - X0) / C, .03125, (y - Y0) / C) for x, y in q], (0, 1, 0))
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
# White four-panel roofs on posts: where Google's 2026 imagery shows them. The hostels' own cycles stand in the open (Yatharth), in long
# rows by the entrances. Chintpurni's rows, on its north and east, are a guess.
# Each stands on a concrete floor a little above the grass; the one by Burger House is much higher, with a ramp up to it (Yatharth).
BARS = []   # the sheds' barred sides, for the directions to lead round
def shelter(x, y, up=False, lift=.04, ramp=False, size=None, back=''):   # sides of level metal bars, open between, on cream posts and beams (Yatharth's pictures): the ends closed, a way in left open in the middle of the long sides, or one long side shut and the other open
    w, h = size or ((15, 26) if up else (26, 15)); a, b = x - w / 2, y - h / 2; fine(a - .6, b - .6, a + w + .6, b + h + .6, 0, lift, 'misc2')
    if ramp:
        for q in range(16): fine(x - 2.4, b + h + .6 + q * .75, x + 2.4, b + h + 1.35 + q * .75, 0, lift * (1 - (q + .5) / 16), 'misc2')
    for p in (0, 1):
        for q in (0, 1): fine(a + p * (w / 2 + .75), b + q * (h / 2 + .75), a + w / 2 - .75 + p * (w / 2 + .75), b + h / 2 - .75 + q * (h / 2 + .75), .96 + lift, 1.035 + lift, 'lines')
        for q in (0, 1): fine(a + p * (w - .5), b + q * (h - .5), a + p * (w - .5) + .5, b + q * (h - .5) + .5, lift, .96 + lift, 'cream2')
    n = 3; wall = lambda x0, y0, x1, y1: (BARS.append((x0, y0, x1, y1)), fine(x0, y0, x1, y1, lift + .03, .84 + lift, 'bars'))
    for q in (0, 1):
        if up:
            X_ = a + .15 + q * (w - .5)
            for t in range(1, n): fine(a + q * (w - .5), b + h * t / n - .25, a + q * (w - .5) + .5, b + h * t / n + .25, lift, .96 + lift, 'cream2')
            for t in range(n):
                if t != 1: wall(X_, b + h * t / n + .3, X_ + .2, b + h * (t + 1) / n - .3)
            if not (ramp and q): wall(a + .5, b + .15 + q * (h - .5), a + w - .5, b + .35 + q * (h - .5))
        else:
            Y_ = b + .15 + q * (h - .5)
            for t in range(1, n): fine(a + w * t / n - .25, b + q * (h - .5), a + w * t / n + .25, b + q * (h - .5) + .5, lift, .96 + lift, 'cream2')
            for t in range(n):
                if (t != 1 if not back else back == 'ns'[q]): wall(a + w * t / n + .3, Y_, a + w * (t + 1) / n - .3, Y_ + .2)
            wall(a + .15 + q * (w - .5), b + .5, a + .35 + q * (w - .5), b + h - .5)
    fine(a, b, a + w, b + h, .94 + lift, .97 + lift, 'sheet')   # one unbroken roof: the strips that look open from above are only darker (Yatharth)
    for q in (0, 1): fine(a, b + q * (h - .5), a + w, b + q * (h - .5) + .5, .88 + lift, .96 + lift, 'cream2'); fine(a + q * (w - .5), b, a + q * (w - .5) + .5, b + h, .88 + lift, .96 + lift, 'cream2')
    if up: return
    for v in (b + 1.2, b + h - 4.8):   # two rows of cycles at steel hoops
        for q in range(int((w - 3) // 3)): u = a + 2.2 + q * 3; fine(u, v + .9, u + .2, v + 1.1, lift, .25, 'steel'); fine(u, v + 2.3, u + .2, v + 2.5, lift, .25, 'steel'); fine(u, v + .9, u + .2, v + 2.5, .25, .285, 'steel')
        SHEDS.append((a + 1.4, v, a + w - 1.4, v))
SHEDS = []
for x, y, up in ((721.5, 884.5, 0), (649.5, 901, 0), (598, 1023, 0), (845, 934, 1), (1147.5, 890.5, 0), (1194, 890, 0)): shelter(x, y, up, *((.36, True) if x == 845 else ()), back='s' if x > 1100 else '')
for x in (2042.5, 2063.5): shelter(x, 833.5, size=(21, 14))   # south of the CS Block, from Google's 2026 view
CYCLES = []   # where each stands, and which way it points
def cycles(x0, y0, x1, y1, lift=0):   # a row of parked cycles from one end to the other: two wheels, a frame and a seat each
    up = y1 - y0 > x1 - x0; n = int(max(x1 - x0, y1 - y0) // 1.5)
    for q in range(n):   # 1.7 m long, 1 m tall
        if lift and (q * 7 + int(x0 + y0)) % 5 == 0: continue   # a few gaps
        x, y = (x0, y0 + q * 1.5) if up else (x0 + q * 1.5, y0); k = ('kblue', 'kdark', 'kred', 'kdark', 'steel', 'kgreen', 'kdark', 'kyellow')[(q * 5 + int(x0)) % 8]
        if hgt[int((y - Y0) // C), int((x - X0) // C)] or hgt[int((y + (1 if up else 3) - Y0) // C), int((x + (3 if up else 1) - X0) // C)]: continue
        CYCLES.append((x + 1.7, y, math.pi / 2) if up else (x, y + 1.7, 0))
        f = (lambda a, b, w, lo, hi, k: fine(x + a, y - w, x + b, y + w, lo + lift, hi + lift, k)) if up else (lambda a, b, w, lo, hi, k: fine(x - w, y + a, x + w, y + b, lo + lift, hi + lift, k))
        f(0, 1.25, .1, 0, .2, 'kdark'); f(2.1, 3.35, .1, 0, .2, 'kdark'); f(.8, 2.6, .1, .16, .26, k); f(.9, 1.4, .2, .26, .32, 'kdark'); f(2.4, 2.65, .45, .28, .34, 'kdark')
surface('slab', polys=[R(546, 1096, 566, 1122)]); surface('slab', polys=[[(352, 1101), (408, 1107), (406, 1121), (352, 1120)]])
# Satluj, Beas and Chenab keep theirs across the road: a long paved strip each, two rows deep (Yatharth, and Google's 2026 imagery).
for x0, x1, y in ((586, 702, 542), (270, 376, 599), (105, 247, 599)):
    surface('slab', polys=[R(x0, y, x1, y + 13)])
    for r_ in (0, 1):
        for g in range(int(x0) + 2, int(x1) - 12, 14): cycles(g, y + 1.4 + r_ * 6.2, g + (9 if (g * 7 + r_ * 5) % 3 else 5), y + 1.4 + r_ * 6.2)
for q in SHEDS: cycles(*q, .04)
for q in DINING_CYCLES: cycles(*q)
for q in ((885.4, 890, 885.4, 905), (876, 944.5, 876, 951), (640, 911, 704, 911), (721, 926, 721, 958), (721, 981, 721, 1012)): cycles(*q)
# Brahmaputra's rows run along its slanting east walls (Yatharth), each cycle square to the wall and drawn in short steps.
def slant(p0, p1, away):   # p0 to p1 is the wall; the row stands that far out from it
    p0, p1 = np.array(p0, float), np.array(p1, float); L_ = np.linalg.norm(p1 - p0); u = (p1 - p0) / L_; o = np.array([-u[1], u[0]]); o = o if o[0] > 0 else -o
    for q in range(int(L_ // 1.6)):
        c = p0 + u * (q * 1.6 + .8) + o * away; k = ('kblue', 'kdark', 'kred', 'kdark', 'steel', 'kgreen', 'kdark', 'kyellow')[(q * 5 + int(away)) % 8]
        if any(hgt[row(v[1]), col(v[0])] for v in (c, c + o * 3.4)): continue
        CYCLES.append((*(c + o * 1.7), math.atan2(o[0], o[1])))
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
fine(706, 1006, 718, 1017, 3, 3.45, 'lines')   # the stair head on the roof's south-east corner
# Ways in from the north, so you walk south to enter (Yatharth): a canopy on posts, a dark doorway and a paved way to it.
def way_in(x, y, w, road, h=1.25, out=9):
    deck(x - w / 2, y - out, x + w / 2, y + 2, h, h + .25, 'lines'); 
    if out > 6: deck(x - w / 2 + 3, y - 1.5, x + w / 2 - 3, y + 4, 0, h - .25, 'kdark')
    for q in (x - w / 2, x + w / 2 - 1.5): deck(q, y - out, q + 1.5, y - out + 1.5, 0, h, 'steel')
    ground(PATH, polys=[R(x - w / 2 + 1, road, x + w / 2 - 1, y - 1)])
# The department blocks' own doors, as a campus tour of 2025 shows them (4:30 CS, 5:12 Electrical, 7:43 Mechanical, 8:37 Chemistry): cut deep into the front, a pale
# ceiling and side walls, a glazed wall with a double door at the back, two broad steps of black stone, a ramp on the west, red pots. Where: the gaps in the trees on Google.
def dept_door(pid, x, y, w, band=None):
    a, b, f = x - w / 2, x + w / 2, .1; hole([R(a, y - 3, b, y + 6.1)], PLAZA); fine(a, y, b, y + 7, 1.06, 4.5, pid); fine(a - .7, y + .5, b + .7, y + 7, 4.5, 4.66, 'dbeige')
    fine(a, y + .3, b, y + 7, 1.03, 1.06, 'dbeige'); fine(a, y + .2, a + .5, y + 7, 0, 1.06, 'dbeige'); fine(b - .5, y + .2, b, y + 7, 0, 1.06, 'dbeige')
    fine(a - 1, y - 4, b + 1, y + 7, 0, .05, 'dblack'); fine(a - 1, y - 3.2, b + 1, y + 7, .05, f, 'dblack')
    if band: fine(a, y - .2, b, y + .4, 1.0, 1.22, band)
    z = y + 5.2; fine(a + .5, z + .3, b - .5, z + .6, f, 1.03, 'glassy'); fine(a + .5, z + .6, b - .5, y + 7, f, 1.03, 'kdark')
    n = 6; step = (w - 1) / n
    for q in range(n + 1): v = a + .5 + q * step; fine(v - .15, z, v + .15, z + .4, f, 1.03, 'dbeige')
    for h in (.12, .42, .78, 1.0): fine(a + .5, z, b - .5, z + .35, h - .02, h + .02, 'dbeige')
    fine(x - .1, z - .15, x + .1, z, .38, .5, 'steel')
    for q in range(6): fine(a - 2 - q * 1.1, y - 3.2, a - 1 - q * 1.1, y - .2, 0, f * (1 - (q + .5) / 6), 'slate')   # the ramp
    for v in (a + 1.2, a + 2.2, b - 1.4): fine(v - .4, z - 1.4, v + .4, z - .6, f, f + .14, 'kred'); fine(v - .6, z - 1.6, v + .6, z - .4, f + .14, f + .36, 'hedge')
for q in (('chem', 1070.5, 680, 15, 'lines'), ('me', 1246, 728, 12, 'lines'), ('ee', 1831, 719, 12, 'slate'), ('cse', 1987, 665, 12)): dept_door(*q)
ground(PATH, polys=[R(1062, 664, 1080, 676), R(1238, 706, 1254.5, 725), R(1824, 700, 1840, 716), R(1979, 612, 1985, 664)])
fine(1080.5, 671, 1089, 676.6, 0, .82, 'cabinb'); [fine(1079.5 + q * 1.05, 669.8, 1080.5 + q * 1.05, 677, .82 + .02 * (q % 2), .9 + .02 * (q % 2), 'cabinb') for q in range(10)]; fine(1081, 670.9, 1088.4, 671, .36, .46, 'kdark')   # the blue booth beside Chemistry's door
hole([R(652, 632, 704, 676)], PLAZA)
hole([R(346, 664, 412, 698), R(130, 662, 186, 698)], PLAZA)
CLEAR = [[1547, 692, 1567.5, 778, 2.40625, 2.4375]]   # see-through sheets, drawn after everything solid. First the milky, faintly blue glass under the Senate bridge (Yatharth): no rain below it, and the sun comes through blurred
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
for x, y in ((1204, 962), (1222, 1004), (1252, 1040), (1200, 1044), (1130, 1046), (1088, 1000), (1018, 996)): (fine(x - 3.6, y - 1.6, x + 3.6, y + 3.4, 0, .0625, 'slab'), fine(x - 1.8, y, x + 1.8, y + .9, .12, .16, 'wood'), fine(x - 1.8, y - .2, x + 1.8, y, .12, .3, 'wood'), fine(x - 1.5, y, x - 1.2, y + .9, 0, .12, 'kdark'), fine(x + 1.2, y, x + 1.5, y + .9, 0, .12, 'kdark'))
# The stage is a permanent concrete one on the east side of the ground, facing west. Place and size (17 by 10.5 m) are from Google's picture of
# 2026, taken while it was being built: a ledge along its south, a low wall on the north, two little rooms' walls on the east, rubble about. Its
# height is from videos of the November 2026 fest; the panels, steps and ramp are guesses. Lights, flags and screens are hired for the fest.
SH = .46875; fine(1292.4, 390, 1312.6, 423.6, 0, SH - .06, 'concrete'); fine(1291.8, 389.4, 1313.2, 424.2, SH - .06, SH, 'slab'); fine(1293.6, 391.2, 1311.4, 422.4, SH, SH + .012, 'dstone'); stand(1291.8, 389.4, 1313.2, 424.2, SH)
for q in range(5): fine(1292, 391.4 + q * 6.5, 1292.4, 396.6 + q * 6.5, .06, SH - .11, 'dstone')   # sunk panels along the front
fine(1292, 387.6, 1312.8, 388.4, 0, .62, 'concrete'); fine(1291.8, 424.2, 1306, 426.8, 0, .16, 'slab')
for y0, y1 in ((397, 401), (415, 423.6)): fine(1313.2, y0, 1316, y1, 0, .3, 'concrete')
for q in range(4): z = SH * (4 - q) / 5; fine(1295, 424.2 + q * .9, 1302, 425.1 + q * .9, 0, z, 'slab'); stand(1295, 424.2 + q * .9, 1302, 425.1 + q * .9, z)
for n in range(46):   # what the builders left
    a_ = (n * 2.399) % 6.283; r_ = 17 + n % 9 * 1.9; x, y = 1300 + math.cos(a_) * r_ * .95, 404 + math.sin(a_) * r_ * 1.2; q = .25 + n % 4 * .16
    if x < 1290 or y < 386 or y > 429: fine(x, y, x + q * 2, y + q * 1.6, 0, .03 + n % 3 * .035, ('slab', 'concrete', 'dstone')[n % 3])
Z = 1
Z = .35; surface('pitch', circles=[(2342, 580, 10), (2349, 607, 5)])   # the play corner, by the lane's bend as Google shows it
for x, y in ((2337, 575), (2341.6, 575), (2337, 579.6), (2341.6, 579.6)): fine(x, y, x + .4, y + .4, 0, .95, 'kblue')
fine(2336.8, 574.8, 2342.2, 580.2, .46, .5, 'kyellow'); fine(2336.4, 574.4, 2342.6, 580.6, .95, 1.02, 'kred')
for n in range(8): fine(2342 + n * .8, 576.2, 2342.9 + n * .8, 578.6, .42 - n * .055, .47 - n * .055, 'kgreen')
for n in range(4): fine(2338.4, 580.2 + n * .7, 2340.6, 580.9 + n * .7, .32 - n * .1, .36 - n * .1, 'kyellow')
for x in (2333, 2351): fine(x, 584.6, x + .4, 585, 0, .74, 'kred')
fine(2333, 584.6, 2351.4, 585, .7, .76, 'kred')
for x in (2337, 2344): fine(x, 584.4, x + 1.6, 585.2, .16, .19, 'kblue'); fine(x + .1, 584.7, x + .2, 584.8, .19, .7, 'kdark'); fine(x + 1.4, 584.7, x + 1.5, 584.8, .19, .7, 'kdark')
for q in range(-3, 4): w = (12.2 - q * q) ** .5; fine(2349 - w, 607 + q - .5, 2349 + w, 607 + q + .5, .1, .15, 'kred' if q % 2 else 'kyellow')
fine(2348.8, 606.8, 2349.2, 607.2, 0, .42, 'steel')

Z = 1   # The round common blocks between the wings of the three boys' hostels,
# the paved way into the Super Academic Block, and the bicycles by the cycle shop.
for i, x, y in (('chenab', 160, 712), ('beas', 393, 716), ('beas', 394, 738), ('satluj', 681, 692), ('satluj', 681, 714)):   # flat-topped drums with bands of glass, not domes
    m = (cover(circles=[(x, y, 19)]) > .5); mat[m] = 16 + kind('drum', i, pl[i][1]); hgt[m] = 3
surface('brick', polys=[R(1756, 892, 1786, 917)])
for n, y in enumerate((431, 438, 445)): fine(872, y, 875.4, y + .4, .16, .3, ('kred', 'kblue', 'kred')[n]); fine(872, y, 873.2, y + .3, 0, .2, 'kdark'); fine(874.2, y, 875.4, y + .3, 0, .2, 'kdark')

# Paving, as the campus tours show it: red and grey zigzags by the departments, cream with red ones at the Lecture Halls, grey slabs with
# small red crosses by the hostels and messes, pale slabs crossed by brick bands on the main walks, and striped courts.
at = lambda x0, y0, x1, y1: cover(polys=[R(x0, y0, x1, y1)]) > .5
flat = hgt == 0
for k, m in (('pcream', at(1235, 865, 1320, 950) & np.isin(mat, (PLAZA, PATH))), ('strips', at(1060, 864, 1235, 900) & np.isin(mat, (PLAZA, PATH))), ('pzig', at(985, 640, 2110, 880) & (mat == PATH) & ~(cover(lines=[(bend(p), w + 6) for n, k_, w, p in geo.ROADS if n in BRICKS]) > .3)), ('pcross', at(110, 560, 985, 1420) & (mat == PATH)), ('pband', at(985, 60, 2110, 640) & (mat == PATH))): mat[m & flat] = 16 + kind(k)
mat[at(1220, 1830, 2130, 2640) & flat & (mat == PATH)] = 16 + kind('yard'); mat[at(1385, 60, 1720, 178) & flat & np.isin(mat, (PATH, 16 + kind('pband')))] = 16 + kind('yard')   # by the football ground and before the gate the paths are plain concrete slabs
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
    y = 1019 - q * 7; x = 821; garden.append((x, y, r))
    for t in range(4): fine(x - 5 + t * 1.3, y - 5 + t * 2.4, x - 3.6 + t * 1.3, y - 3.2 + t * 2.4, 0, .1 + .05 * ((q + t) % 3), 'hedge')
# From the Lecture Halls to the Auditorium (the user's photo): grey stone slabs with a band of small cobbles every couple of metres, young
# trees down both sides, and strings of yellow lights from tree to tree above it. The blue ones in the photo are only for the fest.
m = at(1459, 906, 1479, 1004) & (mat == PATH) & flat; mat[m] = PLAZA   # the Auditorium's car park is plain concrete
m = at(1322, 872, 1478, 1004) & (mat == PATH) & flat; mat[m] = 16 + kind('pstone'); m &= at(1408, 922, 1458, 944); mat[m] = 16 + kind('pstoneh')
m = (cover(lines=[([(1355, 905), (1391, 937)], 9.5)]) > .4) & (hgt == 0) & (mat != ROAD); mat[m] = 16 + kind('pstone')   # the lane hugs the Lecture Halls (Google)
WALK = [((1361, 903), (1394, 932), 1), ((1418, 933), (1455, 933), 1), ((1463, 886), (1463, 926), 1), ((1463, 944), (1463, 1000), 0)]; walk_trees = []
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
WIRE = []   # wire fences, solid for whoever walks in the game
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
RINGED, shut_ = entrance.ring(globals()); FENCED |= shut_   # the campus's own wall
# Brahmaputra's back is a solid wall from the tip of its upper arm to the tip of its lower one, two storeys high,
# so nobody gets out that way (Yatharth, who says it is tall; the height is a guess; the
# satellite view shows it with its shadow). It runs into both buildings, and the loop road outside it is open.
(ax, ay), (bx, by) = (338, 1015), (300, 1081); n = 88
mat[at(300, 1028, 336, 1062) & (mat == 16 + kind('pcross'))] = LAWN   # the traced path went straight through it
for q in range(n):
    x0, y0, x1, y1 = ax + (bx - ax) * q / n, ay + (by - ay) * q / n, ax + (bx - ax) * (q + 1) / n, ay + (by - ay) * (q + 1) / n
    fine(x1 - .35, y0, x0 + .35, y1, 0, 2, 'misc2'); fine(x1 - .55, y0, x0 + .55, y1, 2, 2.0625, 'slab'); FENCED.add(row((y0 + y1) / 2) * NX + col((x0 + x1) / 2))
for q in range(42): FENCED.add(row(1093 + q * .5) * NX + col(293))   # the jaali behind the tin
barrier([(611, 909.8), (801.5, 909.8), (801.5, 1025), (611, 1025), (611, 909.8)], (.18, .36, .54), (.21, .39, .57), 'kdark', .1, (6, .2, .62, 'kdark'), ((738, 1026, 8.4),))
# Satluj's tennis courts stand in a green net fence: yards.satluj
barrier([(28, 935), (27, 1040), (22, 1100), (20, 1250), (17, 1350)], (0,), (.42,), 'slab', .5)   # an old wall west of the hostels
# Chintpurni's big gate, at the foot of the lane between the hostel and its courts, facing the Cafeteria; the girls come out of the
# reception in the middle of the east side and down that lane (Yatharth).
# Tall black bars, the leaves standing open, nothing over the top, and the same bars either side of it (a picture from autumn 2026).
for x in (730, 745.3): fine(x, 1025.8, x + .6, 1026.4, 0, .86, 'kdark')
for a, b in ((719.5, 730), (745.9, 756)):
    for h in (.08, .72): fine(a, 1026, b, 1026.2, h, h + .04, 'kdark')
    for q in range(int((b - a) / .7)): fine(a + q * .7, 1026, a + q * .7 + .18, 1026.2, .03, .8, 'kdark')
for x, y in ((730.6, 1019.6), (745, 1019.6)):   # swung inward, clear of the walk outside (Yatharth)
    for h in (.08, .4, .72): fine(x, y, x + .3, y + 6, h, h + .05, 'kdark')
    for q in range(10): fine(x, y + q * .64, x + .3, y + q * .64 + .18, .05, .8, 'kdark')
m = (cover(polys=[R(721, 963, 736, 976)]) > .4) & (hgt == 0); mat[m] = 16 + kind('slab')
# Road lamps: a post every 30 m or so, on alternate sides. Map 1 doesn't mark lamps, so the spacing is ours, not surveyed.
FIELD = [(147, 918), (147, 965), (154, 984), (154, 1003), (147, 1031), (140, 1064), (236, 1069), (245.5, 1058), (304.5, 960), (309, 953.6), (317, 948.8), (325.5, 948), (339, 954), (425, 1006), (441, 994), (477, 912), (469, 895), (437, 891), (398, 900), (352, 912), (219, 905)]; LOOP = bend(next(p for n, k, w, p in geo.ROADS if n == 'Brahmaputra north path'))   # the sunken field: its bank falls away right beside this road, so nothing tall stands on it
BANK = (cover(polys=[FIELD]) > .2) & (cover(lines=[(LOOP, 46)]) > .3); at_bank = lambda x, y: BANK[int((y - Y0) / C), int((x - X0) / C)]
lamps, Z = [], 1; WAYS = ((1054, 640, 1082, 680), (1236, 690, 1257, 728), (1818, 690, 1847, 719), (1975, 612, 1996, 665))   # the ways in to the four department blocks: no lamp or tree stands in them
for n, k, w, p in geo.ROADS:
    if k not in ('road', 'lane'): continue
    run, side = 30, 1
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        L = math.hypot(x1 - x0, y1 - y0) or 1; u, v = (x1 - x0) / L, (y1 - y0) / L
        while run < L:
            x, y = x0 + u * run - v * side * (w / 2 + 3), y0 + v * run + u * side * (w / 2 + 3)
            if 100 < x < 500 and 880 < y < 1090 and at_bank(x, y): x, y = x + 2 * v * side * (w / 2 + 3), y - 2 * u * side * (w / 2 + 3)
            run += 60; side = -side; i, j = int((x - X0) / C), int((y - Y0) / C)
            if not (2 < i < NX - 3 and 2 < j < NY - 3) or hgt[j - 1:j + 2, i - 1:i + 2].max() or mat[j, i] in (ROAD, PATH) or any(math.hypot(x - a, y - b) < 38 for a, b in lamps) or any(q[0] < x < q[2] and q[1] < y < q[3] for q in WAYS) or any(math.hypot((x - X0) / C - q[0], (y - Y0) / C - q[2]) < 8 for q in SIGNS): continue   # never in front of a sign
            lamps.append((x, y)); fine(x - .2, y - .2, x + .2, y + .2, 0, 2.2, 'lines'); fine(x - 1.15, y - .55, x + 1.15, y + .55, 2.2, 2.27, 'glow'); fine(x - .55, y - 1.15, x + .55, y + 1.15, 2.2, 2.27, 'glow'); fine(x - .85, y - .85, x + .85, y + .85, 2.19, 2.29, 'glow'); fine(x - .5, y - .5, x + .5, y + .5, 2.29, 2.34, 'slab')   # a white post under a bright round head, as in the photos of the gate
           
        run -= L
print('lamps', len(lamps))
entrance.on_the_ground(globals()); yards.over_the_ground(globals()); yards.departments(globals()); yards.avenue_east(globals()); bays(); yards.walks(globals())
if FINE: np.savez_compressed(FINE, mat=mat, hgt=hgt, names=np.array(names, object)); sys.exit()
entrance.before_the_gate(globals()); sports.on_the_grass(globals()); yards.on_the_grass(globals()); entrance.cafe(globals())
# The lawns inside the four department blocks are closed off: a plastered wall across each gap between the wings, 1.5 m high under a coping,
# with one open gateway where the satellite view shows paving going in. The wall itself is a best guess from Yatharth's word.
def lawn_wall(x0, y0, x1, y1, gate=None):
    along = abs(x1 - x0) > abs(y1 - y0); a, b = (x0, x1) if along else (y0, y1); runs = [(a, b)] if gate is None else [(a, gate - 3.4), (gate + 3.4, b)]
    put = lambda p, q, w, lo, hi, k: fine(p, y0 - w, q, y0 + w, lo, hi, k) if along else fine(x0 - w, p, x0 + w, q, lo, hi, k)
    for p, q in runs:
        if q - p > 1: put(p, q, .45, 0, .47, 'cream'); put(p, q, .65, .47, .53, 'slab')
    if gate is not None:
        for q in (gate - 3.4, gate + 3.4): put(q - .8, q + .8, .8, 0, .69, 'cream'); put(q - 1, q + 1, 1, .69, .75, 'slab')
for q in ((1901, 744, 1901, 783), (1888, 783, 1901.4, 783, 1894.5), (1780, 813, 1818, 813), (1965, 692, 1965, 727), (2032, 756, 2067, 756, 2041), (1121, 757, 1129, 757), (1008, 779, 1052, 779), (1203, 752, 1203, 793), (1268, 818, 1303, 818, 1285)): lawn_wall(*q)
fine(1130, 703, 1144, 757, 0, 4.02, 'cream'); fine(1131.5, 703, 1142.5, 757.4, 4.02, 4.3, 'slab')   # Chemistry's long rounded wing on the east
# Hedges clipped square, and rows of bushes clipped into cubes: only where there is grass to grow on.
SEG = np.array([(*p_[i], *p_[i + 1], w / 2 + 1.1) for n, k, w, p in geo.ROADS if k in ('road', 'lane', 'public') and n not in DIRT for p_ in [bend(p)] for i in range(len(p_) - 1)], float)
def offroad(x, y):   # clear of every road's real edge, not only of its coarse picture
    d = SEG[:, 2:4] - SEG[:, :2]; t = np.clip(((x - SEG[:, 0]) * d[:, 0] + (y - SEG[:, 1]) * d[:, 1]) / np.maximum((d ** 2).sum(1), 1e-9), 0, 1)
    return (np.hypot(SEG[:, 0] + d[:, 0] * t - x, SEG[:, 1] + d[:, 1] * t - y) > SEG[:, 4]).all()
grown = lambda x, y: 0 < (x - X0) // C < NX - 1 and 0 < (y - Y0) // C < NY - 1 and mat[int((y - Y0) // C), int((x - X0) // C)] in (GRASS, LAWN, DRY) and hgt[int((y - Y0) // C), int((x - X0) // C)] == 0 and offroad(x, y)
for x0, y0, x1, y1, h in groundwork.HEDGES:
    if 985 < min(x0, x1) and max(x0, x1) < 1260 and 916 < y0 < 936 and abs(y1 - y0) < 6: continue   # the walk beside the rose garden has its own
    n = math.hypot(x1 - x0, y1 - y0); u, v = (x1 - x0) / n, (y1 - y0) / n; q = 0; start = None; flat_ = abs(u) > abs(v)
    while q <= n + 6:   # one long block while the line runs straight and the grass lasts
        x, y = x0 + u * q, y0 + v * q; ok = q <= n and grown(x, y) and all(grown(x + a, y + b) for a, b in ((v * 1.4, u * 1.4), (-v * 1.4, -u * 1.4)))
        if ok and start is None: start = (x, y)
        if start is not None and (not ok or math.hypot(x - start[0], y - start[1]) > 36 or (abs(y - start[1]) if flat_ else abs(x - start[0])) > .7):
            sx, sy = start; tall_ = round((h + (int(sx * 7 + sy * 3) % 3 - 1) * .03) * 32) / 32
            if flat_ and x - sx > 3: fine(sx, sy - .9, x - .1, sy + .9, 0, tall_, 'clip')
            elif not flat_ and y - sy > 3: fine(sx - .9, sy, sx + .9, y - .1, 0, tall_, 'clip')
            start = (x, y) if ok else None
        q += 3
for x0, y0, x1, y1, gap in groundwork.CUBES:
    n = int(math.hypot(x1 - x0, y1 - y0) // gap)
    for q in range(n + 1):
        x, y = x0 + (x1 - x0) * q / max(1, n), y0 + (y1 - y0) * q / max(1, n)
        if 990 < x < 1236 and 918 < y < 936: continue   # the long hedges of the walk beside the rose garden stand here
        w_ = .85 + (q * 7 % 4) * .1
        if grown(x, y) and (q * 13 % 17): fine(x - w_, y - w_, x + w_, y + w_, 0, .24 + (q * 5 % 4) * .03, 'clip')
yards.dept_things(globals())
trees = []
block = np.zeros((NY, NX), bool); block[14:36, 392:405] = True   # no tree grows through a stall, a car or a pitch
for d in decks:
    if d[6] != kind('bulb') and not (d[6] in (kind('hedge'), kind('clip')) and d[5] <= 1.8): block[max(0, int(d[1] // 4) - 1):int(d[3] // 4) + 2, max(0, int(d[0] // 4) - 1):int(d[2] // 4) + 2] = True
for x, _, z, face, w, _, says, *_ in SIGNS:   # nor in front of a sign, but for BoM Express, which stands under its trees
    if says in (['BOM EXPRESS'], ['BAKE-O-MOCHA', 'CAFÉ & BISTRO'], ['#crest']): continue
    i, j, a = int(x), int(z), int(w / 2) + 2
    if face == 'n': block[j - 9:j + 1, i - a:i + a + 1] = True
    elif face == 'w': block[j - a:j + a + 1, i - 9:i + 1] = True
    elif isinstance(face, str): block[j - 9:j + 5, i - a:i + a + 1] = True
    else: block[j - 10:j + 3, i - 10:i + 3] = True
block[cover(polys=[p for _, p in BAYS]) > .2] = True   # no tree stands where cars park
spiral = int((1549 - X0) / C), int((481 - Y0) / C)   # its lawn is open, so the sculpture can be seen
# Rows, belts, plantations and scrub come from trees.py; the trees traced one by one for Map 1 fill in between them, but not on the lake lawns
# or beyond the hostels' wall, where the newer imagery shows open grass and bare fields. A tree stands on a half block; its number is kind * 3 + size.
import trees as planted
soft = [16 + n for n, k in enumerate(names) if k[0] in ('crop0', 'crop1', 'crop2', 'earth', 'wild')] + [GRASS, LAWN, DRY, PLAZA]
stand = [(870, 648, 6), (880, 640, 6), (877, 682, 6), (877, 700, 6), (876, 716, 6), (904, 732, 6), (903, 764, 7), (926, 668, 6), (925, 728, 7), (924, 762, 6), (926, 786, 6), (848, 676, 5), (846, 730, 6), (848, 796, 4)]
old = [(x, y, 0 if r < 6 else 1 if r < 9 else 2, 0, 11, None) for x, y, r in json.load(open('trees.json')) if not (1395 < x < 1705 and 262 < y < 690) and not (y < 535 and x < 1300) and not (y > 1250 and x < 2100) and not (238 < x < 300 and 652 < y < 790) and not (555 < x < 905 and 862 < y < 1100)]
stood = {}
def plant(x, y, s, k, gap, side):
    for step in (0, 3, 6, 9, -3, -6, 12) if side else (0,):
        px, py = x + (side[0] * step if side else 0), y + (side[1] * step if side else 0); i, j = int((px - X0) // C), int((py - Y0) // C)
        if not (1 <= i < NX - 1 and 1 <= j < NY - 1) or math.hypot(i - spiral[0], j - spiral[1]) < 9: continue
        if ((px - 1543) / 125) ** 2 + ((py - 90) / 78) ** 2 < 1 or 1488 < px < 1620 and 405 < py < 512 or 890 < px < 924 and 1028 < py < 1112 or 1470 < px < 1618 and 145 < py < 262 or math.hypot(px - 1543, py - 122) < 34 or 1488 < px < 1618 and 872 < py < 910 or 1505 < px < 1597 and 584 < py < 652 or 1532 < px < 1566 and 496 < py < 584 or 1518 < px < 1580 and 640 < py < 742: continue   # the gate, its two roads and the logo stay in view, and so do the porches of Admin and the Auditorium
        if any(q[0] < px < q[2] and q[1] < py < q[3] for q in WAYS): continue
        if mat[j, i] not in soft and not (mat[j, i] == 16 + kind('yard') and 841 < px < 944 and 634 < py < 800) or block[j, i] and k != 2 or hgt[j - 1:j + 2, i - 1:i + 2].max(): continue
        if any(math.hypot(px - a, py - b) < min(gap, g) for q in range(-2, 3) for r in range(-2, 3) for a, b, g in stood.get((i + q, j + r), ())): continue
        stood.setdefault((i, j), []).append((px, py, gap)); trees.append((round((px - X0) / C * 2), round((py - Y0) / C * 2), k * 3 + s)); return
for x, y, r in garden + walk_trees + yards.trees() + yards.west_woods() + yards.edge_trees()[0]: plant(x, y, 0 if r < 6 else 1 if r < 9 else 2, 3 if r < 6 else 0, 8, None)
for x, y, r in yards.edge_trees()[1]: plant(x, y, 1 if r < 9 else 2, 1, 8, None)
for x, y, a, b in entrance.TREES + yards.PLANTER: stood.setdefault((int((x - X0) // C), int((y - Y0) // C)), []).append((x, y, 7)); trees.append((round((x - X0) / C * 2), round((y - Y0) / C * 2), b * 3 + a))
lawn = lambda t: 1745 < t[0] < 2080 and 466 < t[1] < 517 or 238 < t[0] < 300 and 652 < t[1] < 795 or 555 < t[0] < 905 and 862 < t[1] < 1100 or any(a < t[0] < c and b < t[1] < d for a, b, c, d in yards.PENS + yards.BYHAND) or yards.in_yard(t[0], t[1])   # the open strip north of the Bose block, planted tree by tree in yards.trees
for t in [t for t in planted.every() if not lawn(t)] + [(x, y, 0 if r < 6 else 1, 0, 9, None) for x, y, r in stand] + [t for t in old if not lawn(t)]: plant(*t)
def in_field(t):   # no tree stands down in the sunken field (Yatharth)
    x, y = t[0] * C / 2 + X0, t[1] * C / 2 + Y0; return cv2.pointPolygonTest(np.array(FIELD, np.float32), (float(x), float(y)), True) > -3
print('trees out of the field', sum(map(in_field, trees))); trees[:] = [t for t in trees if not in_field(t)]
def rle(a):
    out = []; a = a.ravel()
    for v in a:
        if out and out[-2] == v: out[-1] += 1
        else: out += [int(v), 1]
    return out
NORTH = dict(chem=(1070, 672), me=(1246, 716), ee=(1832, 709), cse=(1988, 658), chenab=(160, 655), beas=(393, 655), satluj=(681, 640), aud=(1513, 898), lib=(1553, 1106))   # where a walk to the place ends
cell = lambda x, y: [round((x - X0) / C, 1), round((y - Y0) / C, 1)]
places = {p[0]: [p[1]] + cell(p[4], p[5]) + cell(*NORTH.get(p[0], (p[6], p[7]))) + [p[8], p[9] or p[1]] for p in pl.values() if X0 < p[6] < X1 and Y0 < p[7] < Y1 and X0 < p[4] < X1 and Y0 < p[5] < Y1}
assert fine_run.wait() == 0, 'the fine layout failed'
F2 = np.load(tmp, allow_pickle=True); os.remove(tmp); at_ = {}
for n, k in enumerate(list(F2['names'])): k = list(k); assert k in names, ('only in the fine layout', k); at_[16 + n] = 16 + names.index(k)
mat2 = np.vectorize(lambda v: at_.get(v, v))(F2['mat']).astype(int); hgt2 = F2['hgt'].astype(int); print('fine', mat2.shape)
far_ = np.isin(mat, [16 + n for n, k in enumerate(names) if k[0] in ('crop0', 'crop1', 'crop2', 'earth', 'wild', 'river')]) & (hgt == 0); far_ = cv2.erode(far_.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # open farmland gains nothing from smaller cells
up2 = lambda a: a.repeat(2, 0).repeat(2, 1)
mat2 = np.where(up2(far_), up2(mat), mat2); hgt2 = np.where(up2(far_), 0, hgt2)
# The Lecture Halls' walls are flat sheets along their true lines; cells that stick out past a line would show as steps, so only whole ones stay, hidden inside.
inside_ = [cv2.convexHull(np.array(quad(q), np.float32)) for q, _, _ in HALLS]; hall_ = (mat2 == 16 + kind('lhc')) & (hgt2 > 0); cut_ = np.zeros_like(hall_)
for j, i in zip(*np.nonzero(hall_)):
    x, y = X0 + i * 3, Y0 + j * 3; cut_[j, i] = not any(all(cv2.pointPolygonTest(h_, (float(x + u), float(y + v)), True) > .3 for u in (0, 3) for v in (0, 3)) for h_ in inside_)
hgt2[cut_] = 0; mat2[cut_] = PLAZA; print('hall cells', hall_.sum(), 'hidden', cut_.sum())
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
yards.on_the_roofs(globals())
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
for r_ in inside.values():
    n_ = len(r_['r']); all_ = [v for d in apart([(r_['r'] + r_['shut'])[k:k + 7] for k in range(0, n_ + len(r_['shut']), 7)]) for v in d]; r_['r'], r_['shut'] = all_[:n_], all_[n_:]
# How dry the ground is, in cells of two blocks: from groundwork.py where it was read off the satellite view, from the kind of ground elsewhere.
base_ = np.full((NY, NX), .3)
for k, t in ((LAWN, .27), (DRY, .54), (16 + kind('crop0'), .16), (16 + kind('crop1'), .27), (16 + kind('crop2'), .42), (16 + kind('earth'), .74), (16 + kind('river'), 1), (16 + kind('wild'), .3)): base_[mat == k] = t
base_ = cv2.GaussianBlur(base_, (0, 0), 1.6); photo_ = np.clip((cv2.GaussianBlur(redder, (0, 0), 2) + 4) / 40, 0, 1); base_ = base_ * .8 + photo_ * .2
for t, p in groundwork.ZONES + [(t, sports.shapes(q)) for t, q in sports.WEAR]: m = cv2.GaussianBlur(cover(**p) if isinstance(p, dict) else cover(polys=[p]), (0, 0), 1.1); base_ = base_ * (1 - m) + (t * .85 + photo_ * .15) * m
for k, t, p in groundwork.FIELDS: m = cover(polys=[p]) * outside; base_ = base_ * (1 - m) + min(t, .82) * m
for p, w, t in groundwork.BARE: m = np.clip(cover(lines=[(p, max(w, 6))]) * 1.3, 0, 1); base_ = base_ * (1 - m) + t * m
LAWN_E = [(2238, 1488), (2446, 1488), (2446, 1628), (2238, 1728)]   # the faculty's lawn: mown, not wild
m = cv2.GaussianBlur(cover(polys=[yards.YARD]), (0, 0), .7); base_ = base_ * (1 - m) + .92 * m; m = cv2.GaussianBlur(cover(polys=[LAWN_E]), (0, 0), .7); base_ = base_ * (1 - m) + np.minimum(base_, .4) * m
rough = cv2.GaussianBlur(np.clip(cover(polys=groundwork.SCRUB) + (mat == 16 + kind('wild')) * .8, 0, 1) * (1 - np.clip(cover(polys=[yards.YARD, LAWN_E]), 0, 1)), (0, 0), .8)
# The wild land inside the wall is one thicket of reeds and bushes, not lawn: world.js grows it on these blocks. Tracks, and a strip along everything built, stay open.
thicket = (cover(polys=groundwork.SCRUB) > .6) & (cover(polys=[[(2250, 1490), (2443, 1490), (2443, 1626), (2250, 1722)]]) < .5) & np.isin(mat, soft) & (hgt == 0)
thicket &= (cover(polys=yards.CLEAR) < .5) & (cover(polys=[yards.YARD]) < .3)
thicket &= cv2.dilate((~np.isin(mat, soft) | (hgt > 0)).astype(np.uint8), np.ones((3, 3), np.uint8)) == 0
for p, w, t in groundwork.BARE: thicket &= cover(lines=[(p, max(w, 6) + 5)]) < .25
for d in decks: thicket[max(0, int(d[1] // 4) - 1):int(d[3] // 4) + 2, max(0, int(d[0] // 4) - 1):int(d[2] // 4) + 2] &= d[4] > 8
for id_, q in places.items(): i, j = int(q[1]), int(q[2]); thicket[max(0, j - 4):j + 5, max(0, i - 4):i + 5] = False
thicket = cv2.morphologyEx(thicket.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); print('thicket', int(thicket.sum()), 'blocks')
tone = np.clip(np.round(base_ * 31), 0, 31).astype(int) + 32 * np.clip(np.round(rough * 3), 0, 3).astype(int)
roads_ = [round(v, 2) for n, k, w, p in geo.ROADS if k in ROWS and n not in DIRT for p in [bend(p)] for (x0, y0), (x1, y1) in zip(p, p[1:]) for v in ((x0 - X0) / C, (y0 - Y0) / C, (x1 - X0) / C, (y1 - Y0) / C, (23 if k == 'public' and 'Ropar Road' in n else max(w, 6.5 if k in ('path', 'trail') else 9)) / C / 2, 2 if k == 'public' and 'Ropar Road' in n else 4 if n in BRICKS else 3 if n.startswith(('Main Gate', 'Spiral ring', 'North avenue')) else 1 if k in ('road', 'lane', 'public') else 0)]
roads_ += [round(v, 2) for p in yards.FOOT for (x0, y0), (x1, y1) in zip(p, p[1:]) for v in ((x0 - X0) / C, (y0 - Y0) / C, (x1 - X0) / C, (y1 - Y0) / C, 5 / C / 2, 0)]
trees = [trees_kind(*t) for t in trees]
for a, b, c, d in BARS: FENCED.update(row(b + (d - b) * q / 8) * NX + col(a + (c - a) * q / 8) for q in range(9))
# The grounds of the two girls' hostels, as rectangles in blocks, and the spots outside their gates: nobody else is ever sent through them (Yatharth)
GIRLS = [dict(r=[[round(v, 2) for v in ((a - X0) / C, (b - Y0) / C, (c - X0) / C, (d - Y0) / C)] for a, b, c, d in r], g=[[round((x - X0) / C, 2), round((y - Y0) / C, 2)] for x, y in p]) for r, p in (
    (((611, 910, 801, 1025.5),), ((738, 1031), (740, 904))), (((810, 1050, 1058, 1210), (810, 1038, 890, 1050), (988, 1032, 1058, 1050)), ((817, 1216), (1050, 1216), (896, 1042), (982, 1040))))]
out = dict(wire=WIRE, girls=GIRLS, milky=[round(v, 3) for v in ((1547 - X0) / C, (692 - Y0) / C, (1567.5 - X0) / C, (778 - Y0) / C)], scrub=rle(thicket), ring=RINGED, emblem=[round((entrance.E['x'] - X0) / C, 4), entrance.E['h'], round((entrance.E['y'] - Y0) / C, 4), entrance.E['r'], entrance.E['tilt'], open(ROOT + '/build/emblem.txt').read()], flag=[round(v, 4) for v in FLAG], tone=rle(tone), ways=roads_, skew=[v for t in SKEW for v in t], cycles=[round(v, 2) for x, y, a in CYCLES for v in ((x - X0) / C, (y - Y0) / C, a)], flight=[round(v, 3) for v in FLIGHT], warm=[round(v, 2) for x, y, h, b in ((1148, 856.1, .35, .95), (1148, 862.9, .35, .95), (1146.4, 856.4, 1.2, .4), (835, 906, 1.35, .6), (651.4, 873.8, .72, .55), (1918.2, 841.6, .67, .6)) for v in ((x - X0) / C, h, (y - Y0) / C, b)], lamps=[round(v, 1) for x, y in lamps for v in ((x - X0) / C, (y - Y0) / C)], mat2=rle(mat2), hgt2=rle(hgt2), rooms=inside, nx=NX, ny=NY, kinds=names, mat=rle(mat), hgt=rle(hgt), decks=[v for t in decks for v in t], trees=[v for t in trees for v in t], places=places, tent=cell(1802, 1040), hall=cell(1549, 964), mess=[round(v, 4) for v in MESS], rise=RISE, fenced=sorted(FENCED), clear=[round(v, 3) for a, b, c, d, lo, hi in CLEAR for v in ((a - X0) / C, (b - Y0) / C, (c - X0) / C, (d - Y0) / C, lo, hi)], slant=SLANT, signs=SIGNS)
missing = [p[0] for p in geo.PL if p[0] not in places]; print('places', len(places), 'of', len(geo.PL), 'missing', missing); assert not missing
os.makedirs(ROOT + '/public/home', exist_ok=True)
json.dump(out, open(ROOT + '/public/home/campus.json', 'w'), separators=(',', ':'), ensure_ascii=False)
assert len(names) <= 180, 'the shader holds 180 looks'
print(NX, NY, 'looks', len(names), 'decks', len(decks), 'trees', len(trees), 'bytes', os.path.getsize(ROOT + '/public/home/campus.json'), [n[0] for n in names])
