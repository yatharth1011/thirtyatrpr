"""The insides of a few places, cut open like a doll's house: no roof, and no walls on the south and east where the camera stands.
Built from what two campus tours and the public photos show. One block here is about 60 cm, so a person is 2.6 blocks tall.
Each room: r = its boxes in quarter blocks (x0, z0, x1, z1, bottom, top, look), me = where the student is and which way they face,
cam = where the camera looks and from how far."""
import math

NEW = dict(rpanel=['', '#7a5546', '#7a5546', 1, '#fff', '#fff'], rslate=['', '#2f4a40', '#2f4a40', 1, '#fff', '#fff'], rwood=['', '#a9743f', '#a9743f', 12, '#fff', '#fff'], rfloor=['', '#c99a63', '#c99a63', 1, '#fff', '#fff'], rseat=['', '#8a2433', '#a02c3d', 1, '#fff', '#fff'], rorange=['', '#e07b2c', '#e07b2c', 12, '#fff', '#fff'],
           rblue=['', '#2c4f9a', '#2c4f9a', 12, '#fff', '#fff'], rred=['', '#b3262c', '#b3262c', 12, '#fff', '#fff'], rboard=['', '#2f6b4f', '#2f6b4f', 1, '#fff', '#fff'], rcub=['', '#4f86c6', '#6b9cd6', 1, '#fff', '#fff'],
           rback=['', '#6f7680', '#6f7680', 1, '#fff', '#fff'], rwall=['', '#efe9dc', '#d8d0c0', 1, '#fff', '#fff'], rskin=['', '#d9a47a', '#33241c', 1, '#fff', '#fff'], rtile=['', '#dcd5c6', '#dcd5c6', 5, '#fff', '#fff'], rmos=['', '#2f7fc4', '#5aa9e0', 1, '#fff', '#fff'])


def build(kind):
    out = {}; r = []
    def b(x0, z0, x1, z1, lo, hi, k): r.append([round(v * 4) for v in (x0, z0, x1, z1, lo, hi)] + [kind(k)])
    def pupil(x, y, z, k): b(x - .5, z - .25, x + .5, z + .5, y, y + 1.25, k); b(x - .375, z - .25, x + .375, z + .5, y + 1.25, y + 2, 'rskin')
    def shell(w, d, h, wall, floor): b(0, 0, w, d, -.5, 0, floor); b(-.75, -.75, w, 0, -.5, h, wall); b(-.75, 0, 0, d, -.5, h, wall)
    def done(i, name, me, cam): out[i] = dict(name=name, r=[v for q in r for v in q], me=me, cam=cam); r.clear()
    shirts = ('kblue', 'lines', 'kgreen', 'kyellow', 'steel', 'kred', 'teal')

    # A ground-floor lecture hall (SRC-0xx): rows of curved wooden desks sloping down to a long board, with the two projector screens
    # above it, and orange curtains down the side.
    shell(40, 31, 12, 'rwall', 'rfloor'); b(8, 0, 32, .25, 2, 6.25, 'wood'); b(8.5, 0, 31.5, .5, 2.25, 6, 'rboard'); b(19.75, .25, 20.25, .75, 2.25, 6, 'wood')
    for x in (10, 21.5): b(x, 0, x + 8.5, .25, 7, 11, 'lines'); b(x - .25, 0, x + 8.75, .5, 11, 11.5, 'kdark')
    b(5, 3, 7.5, 5, 0, 2, 'wood'); b(27, 3, 33, 4.5, 0, 1.5, 'wood')
    for z in range(2, 30, 7): b(0, z, .5, z + 5, .5, 8.25, 'rorange')
    for n in range(5):
        y, ra = n * .75, 11 + n * 4
        if n: b(0, 5 + ra - 4.5, 40, 31, y - .75, y, 'rfloor')
    for n in range(5):
        y, ra = n * .75, 11 + n * 4
        for q in range(-18, 19):
            x = 20 + q; z = -1 + math.sqrt(max(0, (ra + 17) ** 2 - q * q)) - 17 + 5
            if abs(q) < 2 or z > 29: continue
            b(x, z, x + 1, z + .75, y, y + 1.5, 'wood'); b(x, z + 2.5, x + 1, z + 3, y + .75, y + 2, 'rorange' if q % 2 else 'kdark')
            if (q * 7 + n * 5) % 11 in (0, 3) and not (n == 2 and abs(q - 6) < 2): pupil(x + .5, y + .5, z + 1.75, shirts[(q + n * 3) % 7])
    ra = 19; done('lhc', 'Inside a ground-floor lecture hall', [26.5, 1.5, 4 - 17 + math.sqrt(36 ** 2 - 36) + 1.8, 3.14], [20, 14, 92, .5, .62])

    # A first-floor one (SRC-1xx), from Yatharth's photo: a flat floor, brown panelling under a beige wall, a long green board with the two
    # projector screens hanging from white cases over its ends, straight rows of wood-fronted desks and black chairs with open backs.
    shell(40, 31, 9.5, 'rwall', 'rtile'); b(0, 0, 40, .25, 0, 3, 'rpanel'); b(0, .25, .25, 31, 0, 3, 'rpanel')
    b(5, 0, 35, .5, 2, 6.5, 'steel'); b(5.25, .5, 34.75, .75, 2.25, 6.25, 'rslate'); b(5, .5, 35, 1, 2, 2.25, 'lines')
    for x in (4, 26.5):
        b(x, .75, x + 9.5, 1, 2.5, 7.25, 'lines'); b(x, .75, x + 9.5, 1, 7.25, 8.25, 'kdark'); b(x - .25, .5, x + 9.75, 1.25, 8.25, 8.75, 'lines'); b(x - .25, .75, x + 9.75, 1.25, 2.25, 2.5, 'lines')
        b(x + .5, 1, x + 7.5, 1.25, 6.5, 6.75, 'kblue')
        for q, w in enumerate((8, 6.5, 7.25, 4)): b(x + .75, 1, x + .75 + w, 1.25, 5.5 - q * .75, 5.75 - q * .75, 'steel')
    b(35.5, 3, 38.5, 5, 0, 1.75, 'rpanel'); b(35.25, 2.75, 38.75, 5.25, 1.75, 2, 'wood'); b(24, 2.5, 25.5, 4, .75, 1, 'kdark'); b(24, 2.25, 25.5, 2.5, 1, 2.75, 'kdark'); b(24.5, 3, 25, 3.5, 0, .75, 'kdark')
    for z in range(2, 30, 7): b(0, z, .25, z + 5, 3, 7.5, 'steel'); b(0, z + .5, .5, z + 4.5, 3.5, 7, 'glass')
    for n in range(6):
        z = 9 + n * 3.5
        for x0, x1 in ((3, 13.5), (15.5, 26), (28, 38.5)):
            b(x0, z, x1, z + 1, 1.25, 1.5, 'wood'); b(x0 + .25, z, x1 - .25, z + .25, .25, 1.25, 'rwood')
            for x in (x0, x1 - .25): b(x, z, x + .25, z + 1, 0, 1.25, 'kdark')
            for q in range(5):
                c = x0 + .5 + q * 2; b(c, z + 1.5, c + 1.5, z + 2.75, .75, 1, 'kdark'); b(c + .5, z + 1.75, c + 1, z + 2.25, 0, .75, 'kdark')
                b(c, z + 2.75, c + .25, z + 3, .75, 2.25, 'kdark'); b(c + 1.25, z + 2.75, c + 1.5, z + 3, .75, 2.25, 'kdark'); b(c, z + 2.75, c + 1.5, z + 3, 2.25, 2.5, 'kdark'); b(c + .5, z + 2.75, c + 1, z + 3, 1, 2, 'kdark')
                if (q * 3 + n * 5 + int(x0)) % 5 in (0, 2) and not (n == 2 and x0 == 15.5 and abs(q - 2) < 2): pupil(x0 + 1.25 + q * 2, 1, z + 1.75, shirts[(q + n * 3 + int(x0)) % 7])
    done('lhc1', 'Inside a first-floor lecture room', [20.75, 0, 17.8, 3.14], [20, 14, 92, .5, .62])

    # The Auditorium: maroon seats, wood on the walls, a wooden stage between red and blue curtains, cream bands of ceiling with spotlights.
    shell(48, 40, 13, 'rwood', 'rseat'); b(5, 0, 43, 9, 0, 1.25, 'rfloor'); b(5, 9, 43, 9.25, 0, 1.25, 'wood')
    b(9, 0, 39, .5, 1.25, 11, 'rblue')
    for x0, x1 in ((5, 9), (39, 43)): b(x0, 0, x1, 1.5, 1.25, 11.5, 'rred')
    b(5, 1.5, 43, 2, 10, 12, 'rred'); b(18, .5, 30, .75, 3, 9.5, 'lines'); b(10, 5, 11.75, 6.5, 1.25, 3.5, 'wood')
    for n in range(4):
        for q in range(12): x = q * 4; b(x, 2.5 + n * 2.5, x + 4, 4 + n * 2.5, 12.5 - abs(q - 5.5) * .2 + n * .5, 13 - abs(q - 5.5) * .2 + n * .5, 'cream')
        for q in (1, 4, 7, 10): b(q * 4 + 1.5, 4 + n * 2.5, q * 4 + 2.25, 4.25 + n * 2.5, 12 + n * .5, 12.5 + n * .5, 'bulb')
    for n in range(9):
        y, z = n * .5, 13 + n * 3
        if n: b(0, z - .5, 48, 40, y - .5, y, 'rseat')
    for n in range(9):
        y, z = n * .5, 13 + n * 3
        for q in range(23):
            x = 1.5 + q * 2
            if q in (6, 16): continue
            b(x, z, x + 1.5, z + 1.25, y, y + .75, 'rseat'); b(x, z + 1.25, x + 1.5, z + 1.75, y, y + 2, 'rseat')
            if (q * 5 + n * 7) % 9 in (0, 4) and not (n == 3 and abs(q - 13) < 2): pupil(x + .75, y + .75, z + .5, shirts[(q + n) % 7])
    done('aud', 'Inside the Auditorium', [28.25, 2.2, 22.6, 3.14], [24, 17, 112, .46, .6])

    # Nalanda Library: shelves of books along the walls and in short rows, blue study cubicles, long tables.
    shell(40, 30, 8, 'rwall', 'cream')
    books = ('kred', 'kblue', 'kgreen', 'kyellow', 'teal', 'maroon', 'wood', 'lines')
    def shelf(x0, z0, x1, z1, up):
        b(x0, z0, x1, z1, 0, 6, 'wood'); n = int((x1 - x0 if up else z1 - z0) / .75)
        for s in range(3):
            for q in range(n):
                k = books[(q * 5 + s * 3 + int(x0)) % 8]; h = 1 + (q * 3 + s) % 3 * .25
                if up: b(x0 + q * .75, z1, x0 + q * .75 + .75, z1 + .25, .5 + s * 1.75, .5 + s * 1.75 + h, k)
                else: b(x1, z0 + q * .75, x1 + .25, z0 + q * .75 + .75, .5 + s * 1.75, .5 + s * 1.75 + h, k)
    shelf(1, 0, 38, 1.25, True); shelf(0, 3, 1.25, 28, False)
    for z in (6, 10): shelf(6, z, 18, z + 1, True)
    for z in (6, 12):
        for q in range(4): x = 23 + q * 4; b(x, z, x + 4, z + .25, 0, 3.5, 'rcub'); b(x, z, x + .25, z + 3, 0, 3.5, 'rcub'); b(x + .25, z + .25, x + 4, z + 1.75, 1.25, 1.5, 'lines'); b(x + 1.5, z + 2.5, x + 2.75, z + 3.5, 0, .75, 'kdark')
        b(39, z, 39.25, z + 3, 0, 3.5, 'rcub')
        for q in (0, 2, 3): pupil(25.1 + q * 4, .75, z + 2.75, shirts[q + z % 5])
    for z in (18, 24):
        for x in (6, 22):
            b(x, z, x + 12, z + 2.5, 1.25, 1.5, 'wood'); b(x + .5, z + .5, x + 1, z + 2, 0, 1.25, 'kdark'); b(x + 11, z + .5, x + 11.5, z + 2, 0, 1.25, 'kdark')
            for q in range(4):
                for s in (-1.5, 3): b(x + 1 + q * 2.75, z + s, x + 2.25 + q * 2.75, z + s + 1, 0, .75, 'kdark')
                if (q + x + z) % 3 == 0 and (x, z) != (22, 18): pupil(x + 1.6 + q * 2.75, .75, z + 3.25, shirts[(q + z) % 7])
            b(x + 5, z + .75, x + 6, z + 1.5, 1.5, 1.75, 'kred')
    done('lib', 'Inside Nalanda Library', [26.4, 0, 22.6, 3.14], [20, 14, 88, .48, .66])

    # A mess: steel counters along the back, long tables with red chairs, yellow window frames.
    for i, name in (('mess1', 'Inside Annapurna Mess'), ('mess2', 'Inside Shivalik Mess')):
        shell(42, 32, 8, 'rwall', 'rtile')
        for z in range(3, 30, 6): b(0, z, .25, z + 4.5, 2, 7, 'kyellow'); b(0, z + .5, .5, z + 4, 2.5, 6.5, 'glass')
        b(5, 2.5, 37, 5, 0, 1.75, 'steel'); b(5, 5, 37, 5.25, 0, 1.75, 'lines')
        for q in range(9): b(6 + q * 3.5, 3, 8 + q * 3.5, 4.5, 1.75, 2, ('kyellow', 'maroon', 'cream', 'kgreen', 'lines')[q % 5])
        for q in (1, 4, 7): b(6.5 + q * 3.5, 1, 7.5 + q * 3.5, 1.75, 0, 2.5, 'lines'); b(6.6 + q * 3.5, 1, 7.4 + q * 3.5, 1.75, 2.5, 3.25, 'rskin')
        for x in (13, 21, 29): b(x - 1.5, 9, x + 1.5, 9.5, 8.25, 8.5, 'bulb')
        for z in (10, 17, 24):
            for x in (4, 17, 30):
                w = 10 if x < 30 else 10
                b(x, z, x + w, z + 2.5, 1.25, 1.5, 'lines'); b(x + .5, z + 1, x + 1, z + 1.5, 0, 1.25, 'steel'); b(x + w - 1, z + 1, x + w - .5, z + 1.5, 0, 1.25, 'steel')
                for q in range(4):
                    a = x + .75 + q * 2.25
                    b(a, z - 1.5, a + 1.25, z - .5, 0, .75, 'kred'); b(a, z - 1.75, a + 1.25, z - 1.5, 0, 2, 'kred'); b(a, z + 3, a + 1.25, z + 4, 0, .75, 'kred'); b(a, z + 4, a + 1.25, z + 4.25, 0, 2, 'kred')
                    n = (q * 5 + x + z * 3) % 7
                    if n in (0, 3, 5) and not (x == 17 and z == 17): pupil(a + .6, .75, z - 1, shirts[(n + q) % 7]); b(a + .1, z + .25, a + 1.1, z + 1, 1.5, 1.75, 'steel')
                    if n in (1, 3) and not (x == 17 and z == 17): pupil(a + .6, .75, z + 3.25, shirts[(n + q + 2) % 7]); b(a + .1, z + 1.5, a + 1.1, z + 2.25, 1.5, 1.75, 'steel')
        done(i, name, [21.7, .2, 15.9, 0], [21, 15, 94, .48, .62])

    # SAB's courtyard: an oval pond edged in blue mosaic, round white columns, glass floors around it, the red ring over the middle.
    b(0, 0, 44, 34, -.5, 0, 'strips'); b(-1, -1, 44, 0, -.5, 15, 'sabin'); b(-1, 0, 0, 34, -.5, 15, 'sabin')
    for y in (4, 8, 12): b(0, 0, 44, 3, y, y + .5, 'lines'); b(0, 3, 3, 34, y, y + .5, 'lines'); b(3, 2.75, 44, 3, y + .5, y + 1.25, 'steel'); b(2.75, 3, 3, 34, y + .5, y + 1.25, 'steel')
    for x in range(4, 44, 8): b(x, 2, x + 1, 3, 0, 15, 'lines')
    for z in range(9, 34, 8): b(2, z, 3, z + 1, 0, 15, 'lines')
    for z in range(-34, 35):
        w = math.sqrt(max(0, 1 - (z / 34) ** 2)) * 12
        if w > .5: b(24 - w, 18.5 + z * .25, 24 + w, 18.75 + z * .25, 0, .5, 'rmos')
    for z in range(-30, 31):
        w = math.sqrt(max(0, 1 - (z / 30) ** 2)) * 11
        if w > .5: b(24 - w, 18.5 + z * .25, 24 + w, 18.75 + z * .25, .5, .75 if abs(z) > 26 else .5, 'rmos') if abs(z) > 26 else b(24 - w, 18.5 + z * .25, 24 + w, 18.75 + z * .25, .25, .55, 'pond')
    for q in range(28): t = q * math.pi / 14; b(24 + 5 * math.cos(t) - .5, 18.5 + 5 * math.sin(t) - .5, 24 + 5 * math.cos(t) + .5, 18.5 + 5 * math.sin(t) + .5, 13, 13.75, 'kred')
    for x, z in ((8, 7), (39, 7), (8, 30), (39, 30)): b(x - 1, z - 1, x + 1, z + 1, 0, .75, 'lines'); b(x - .75, z - .75, x + .75, z + .75, .75, 2.75, 'hedge')
    for x, z, k in ((10, 12, 0), (11.5, 12.5, 1), (33, 30, 2), (37, 14, 3), (15, 29, 4), (30, 6, 5)): b(x - .5, z - .25, x + .5, z + .25, 0, 1, 'kdark'); pupil(x, 1, z, shirts[k])
    done('sab', 'Inside the Super Academic Block', [27, 0, 29.5, .4], [22, 17, 100, .5, .55])
    return out
