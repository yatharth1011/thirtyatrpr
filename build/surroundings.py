"""The real land round the campus for /home-draft-1, out to about 38 km: public/home/around.json.
Land cover: ESA WorldCover 10 m 2021 v200 (CC BY 4.0, contains modified Copernicus Sentinel data). Heights: Terrain Tiles on AWS
(SRTM and others). Only the pieces needed are fetched, and kept in campus_map/work/around (local, not in git).
Three nested square rings of blocks round the campus; each has a cover class and a height for every block."""
import io, json, math, os, struct, urllib.request, zlib
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KEEP = ROOT + '/campus_map/work/around'; os.makedirs(KEEP, exist_ok=True)
C, X0, Y0, NX, NY = 6, -1100, -160, 699, 471          # as in blockworld.py: one block is 6 map units, a map unit is one z18 web-mercator pixel
N18 = 256 * 2 ** 18
_xy = lambda la, lo: ((lo + 180) / 360 * N18, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * N18)
OX, OY = int(_xy(30.9735, 76.4590)[0]) + 1100, int(_xy(30.9735, 76.4590)[1]) + 300
METRE = 156543.034 / 2 ** 18 * math.cos(math.radians(30.968)) * C      # metres in one block

def get(url, name, rng=None):
    p = KEEP + '/' + name
    if not os.path.exists(p):
        r = urllib.request.Request(url, headers={'User-Agent': 'python-urllib'}); 
        if rng: r.add_header('Range', 'bytes=%d-%d' % rng)
        b = urllib.request.urlopen(r, timeout=60).read(); open(p, 'wb').write(b)
    return open(p, 'rb').read()

# ---- a small reader for the cloud-optimised GeoTIFF: header first, then only the tiles we touch
COG = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N30E075_Map.tif'
def levels():
    b = get(COG, 'cog_head.bin', (0, 1 << 20 )); assert b[:4] == b'II*\0', b[:4]
    off = struct.unpack_from('<I', b, 4)[0]; out = []
    while off:
        n = struct.unpack_from('<H', b, off)[0]; t = {}
        for i in range(n):
            tag, ty, cnt, val = struct.unpack_from('<HHII', b, off + 2 + i * 12); sz, f = {1: (1, 'B'), 2: (1, 'B'), 3: (2, 'H'), 4: (4, 'I'), 12: (8, 'd'), 5: (8, 'Q')}.get(ty, (1, 'B'))
            at = off + 2 + i * 12 + 8 if sz * cnt <= 4 else val
            if at + sz * cnt <= len(b): t[tag] = struct.unpack_from('<%d%s' % (cnt, f), b, at)
        out.append(dict(w=t[256][0], h=t[257][0], tw=t[322][0], th=t[323][0], off=t[324], cnt=t[325], comp=t[259][0], pred=t.get(317, (1,))[0]))
        off = struct.unpack_from('<I', b, off + 2 + n * 12)[0]
    return out
LV = levels(); tiles = {}
def cover(lat, lon, lv):
    L = LV[lv]; px = np.floor((lon - 75) / 3 * L['w']).astype(int); py = np.floor((33 - lat) / 3 * L['h']).astype(int); out = np.zeros(px.shape, np.uint8)
    tx, ty = px // L['tw'], py // L['th']; across = -(-L['w'] // L['tw'])
    for k in set(zip(tx.ravel().tolist(), ty.ravel().tolist())):
        i = k[1] * across + k[0]
        if (lv, i) not in tiles:
            raw = zlib.decompress(get(COG, 'cog_%d_%d.bin' % (lv, i), (L['off'][i], L['off'][i] + L['cnt'][i] - 1))); a = np.frombuffer(raw, np.uint8).reshape(L['th'], L['tw'])
            tiles[lv, i] = np.cumsum(a, axis=1, dtype=np.uint8) if L['pred'] == 2 else a
        m = (tx == k[0]) & (ty == k[1]); out[m] = tiles[lv, i][py[m] % L['th'], px[m] % L['tw']]
    return out
def height(lat, lon, z):
    n = 256 * 2 ** z; x = (lon + 180) / 360 * n - .5; y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - .5
    x0, y0, x1, y1 = int(x.min() // 256), int(y.min() // 256), int(x.max() // 256) + 1, int(y.max() // 256) + 1; big = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for ty in range(y0, y1 + 1):
        for tx in range(x0, x1 + 1):
            im = cv2.imdecode(np.frombuffer(get('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % (z, tx, ty), 'dem_%d_%d_%d.png' % (z, tx, ty)), np.uint8), 1).astype(np.float32)
            big[(ty - y0) * 256:(ty - y0 + 1) * 256, (tx - x0) * 256:(tx - x0 + 1) * 256] = im[..., 2] * 256 + im[..., 1] + im[..., 0] / 256 - 32768
    return cv2.remap(cv2.GaussianBlur(big, (0, 0), 1.2), (x - x0 * 256).astype(np.float32), (y - y0 * 256).astype(np.float32), cv2.INTER_LINEAR)

CLASS = {10: 0, 20: 1, 30: 2, 40: 3, 50: 4, 60: 5, 80: 6, 90: 2, 70: 5, 95: 0, 100: 2, 0: 3}      # trees, scrub, grass, fields, buildings, bare ground, water
def rle(a):
    a = a.ravel(); cut = np.flatnonzero(np.diff(a)) + 1; st = np.r_[0, cut]; ln = np.diff(np.r_[st, len(a)]); return np.c_[a[st], ln].ravel().tolist()
def ring(size, half, lv, z, unit):
    n = 2 * half // size; cx, cy = round(NX / 2 / 64) * 64, round(NY / 2 / 64) * 64; gx, gy = np.meshgrid(cx - half + (np.arange(n) + .5) * size, cy - half + (np.arange(n) + .5) * size)
    mx, my = OX + X0 + gx * C, OY + Y0 + gy * C; lon = mx / N18 * 360 - 180; lat = np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * my / N18))))
    k = np.vectorize(CLASS.get, otypes=[np.uint8])(cover(lat, lon, lv)); h = (height(lat, lon, z) - GROUND) / METRE
    away = np.maximum(np.maximum(np.maximum(-gx, gx - NX), np.maximum(-gy, gy - NY)), 0)      # blocks beyond the campus: the land leaves it level
    h = h * np.clip((away - 40) / 500, 0, 1); h = np.where(np.abs(h) < 1.5, 0, h); h = np.clip(np.round(h / unit) + 20, 0, 255).astype(np.uint8)
    print('ring', size, 'blocks', n, 'reach %.1f km' % (half * METRE / 1000), 'cover', np.bincount(k.ravel(), minlength=7) * 100 // k.size, 'height', (int(h.min()) - 20) * unit, (int(h.max()) - 20) * unit)
    return dict(s=size, n=n, x=cx - half, z=cy - half, u=unit, k=rle(k), h=rle(h))
GROUND = float(np.median(height(np.linspace(30.963, 30.972, 40), np.linspace(76.464, 76.478, 40), 12))); print('levels', [(l['w'], l['comp'], l['pred']) for l in LV], 'campus height %.0f m' % GROUND)
out = [ring(4, 768, 0, 13, 1), ring(16, 3072, 2, 11, 1), ring(64, 12288, 4, 9, 3)]
p = ROOT + '/public/home/around.json'; json.dump(out, open(p, 'w'), separators=(',', ':')); print(os.path.getsize(p), 'bytes, gzipped', len(__import__('gzip').compress(open(p, 'rb').read())))
