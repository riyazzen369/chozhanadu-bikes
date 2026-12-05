"""v9: eight different bikes, nothing repeated, each one drops in from the left, the right or the centre.

- one shot per distinct bike: Himalayan, R15, KLX 230 (green adventure bikes), Interceptor, ZX-10R (Ninja), MT-15,
  Kawasaki Z, NS200, then the wide RC 200 finale;
- the three Kawasaki shots are stills taken from the dealer's own Instagram reel (shortcode Dfwbg7NTxFo): they live in
  film-src/film/src/{klx230,kawa_zx10r,kawa_z900}.jpg (720x1280, no number plates in frame);
- phones / portrait: each bike slides or drops over the previous one (centre, left, right ...) with a soft shadow edge,
  a little motion blur and a settle at the end;
- web / landscape: three panels (left, centre, right); each bike drops into its panel, then the RC 200 finale dissolves in;
- camera moves, colour and sharpening come from build_film_v7.py (60 fps, rendered from the photos themselves).

    python scripts/build_film_v9.py preview OUT_DIR     # contact frames to look at
    python scripts/build_film_v9.py                     # -> public/film/*
"""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_film_v7 as v7
from build_film_v7 import view, sharpen, smooth, finish, FILM, FPS, IMG, FS, lite, webm

v7.SRC['ns'] = os.path.join(IMG, 'bajaj-ns200-2019-2-2160.webp')
v7.SRC['klx'] = os.path.join(FS, 'film', 'src', 'klx230.jpg')
v7.SRC['zx10'] = os.path.join(FS, 'film', 'src', 'kawa_zx10r.jpg')
v7.SRC['z900'] = os.path.join(FS, 'film', 'src', 'kawa_z900.jpg')

# number plates must never be legible (hard rule 5). Boxes are fractions of the source photo: x0, y0, x1, y1
PLATES = {'i2': [(0.632, 0.306, 0.736, 0.412)]}


def blur_plates(key):
    im = v7.load(key)
    h, w = im.shape[:2]
    for x0, y0, x1, y1 in PLATES.get(key, []):
        a, b, c, d = int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)
        roi = im[b:d, a:c]
        soft = cv2.GaussianBlur(cv2.resize(roi, None, fx=0.12, fy=0.12, interpolation=cv2.INTER_AREA), (0, 0), 2.2)
        soft = cv2.resize(soft, (c - a, d - b), interpolation=cv2.INTER_CUBIC)
        m = np.zeros((d - b, c - a), np.float32); m[8:-8, 8:-8] = 1
        m = cv2.GaussianBlur(m, (0, 0), 7)[..., None]
        im[b:d, a:c] = roi * (1 - m) + soft * m


for _k in PLATES:
    blur_plates(_k)

# ---- wide-screen finale: the RC 200 sits centred in the lower half so the headline, buttons and phone numbers above it
# never touch it. The studio still has the bike at x .315-.694, y .381-.892; shrink it and re-place it at y .50-.90. ----
FIN_BIKE_SRC = (0.504, 0.6365, 0.51)       # centre x, centre y, height (fractions of the studio still)
FIN_BIKE_DST = (0.50, 0.70, 0.40)          # where the bike centre goes and how tall it is in the finale frame


def build_wide_finale():
    im = v7.load('finl')
    h, w = im.shape[:2]
    sc = FIN_BIKE_DST[2] / FIN_BIKE_SRC[2]
    ox = FIN_BIKE_DST[0] * w - FIN_BIKE_SRC[0] * w * sc
    oy = FIN_BIKE_DST[1] * h - FIN_BIKE_SRC[1] * h * sc
    M = np.float32([[sc, 0, ox], [0, sc, oy]])
    placed = cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    soft = cv2.GaussianBlur(placed, (0, 0), 28)                 # whatever the shrink uncovers is a soft continuation of the studio
    m = np.zeros((h, w), np.float32)
    x0, y0, x1, y1 = int(ox), int(oy), int(ox + w * sc), int(oy + h * sc)
    m[max(0, y0):min(h, y1), max(0, x0):min(w, x1)] = 1
    m = cv2.GaussianBlur(m, (0, 0), 40)[..., None]
    return placed * m + soft * (1 - m)


v7._fin[True] = (build_wide_finale(), (1.9, 1.0), ((0.52, 0.66), (0.5, 0.5)))

TR = 0.78           # time a new bike takes to arrive
GAP = 0.90          # time between arrivals
XF = 0.60           # final dissolve to the RC 200 studio finale
# key, source, entry side (portrait) / panel (landscape), zoom z0->z1, focal f0->f1, roll
SHOTS = [
    dict(k='hero', src='hero', side='centre', slot=1, z=(1.00, 1.28), f=((0.50, 0.64), (0.50, 0.55)), rot=(0.0, 0.0)),    # Himalayan 411
    dict(k='r15', src='r15', side='left', slot=0, z=(1.42, 1.62), f=((0.62, 0.80), (0.67, 0.82)), rot=(0.0, 0.0)),        # Yamaha R15
    dict(k='klx', src='klx', side='right', slot=2, z=(1.00, 1.22), f=((0.50, 0.58), (0.46, 0.64)), rot=(0.3, -0.3)),      # Kawasaki KLX 230 x2 (green adventure)
    dict(k='i2', src='i2', side='centre', slot=1, z=(1.12, 1.34), f=((0.50, 0.62), (0.54, 0.72)), rot=(0.4, -0.4)),       # Interceptor 650
    dict(k='zx10', src='zx10', side='left', slot=0, z=(1.00, 1.32), f=((0.50, 0.50), (0.40, 0.62)), rot=(-0.3, 0.3)),     # Kawasaki Ninja ZX-10R
    dict(k='mt15', src='mt15', side='right', slot=2, z=(1.40, 1.60), f=((0.50, 0.78), (0.57, 0.80)), rot=(0.0, 0.0)),     # Yamaha MT-15
    dict(k='z900', src='z900', side='centre', slot=1, z=(1.00, 1.30), f=((0.50, 0.55), (0.66, 0.66)), rot=(0.3, -0.3)),   # Kawasaki Z (green)
    dict(k='ns', src='ns', side='left', slot=0, z=(1.10, 1.32), f=((0.46, 0.56), (0.60, 0.66)), rot=(-0.4, 0.4)),         # Bajaj Pulsar NS200
]
for i, s in enumerate(SHOTS):
    s['t0'] = i * GAP
    s['L'] = GAP + TR + 0.2          # camera keeps moving a little after it has been covered
T_FIN = len(SHOTS) * GAP - GAP + TR + 0.25   # finale starts once the last bike has settled
FIN = dict(k='fin', d=2.1)
TOTAL = T_FIN + FIN['d']
N = int(round(TOTAL * FPS))


def out_cubic(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 3


def out_quint(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 5


def settle(x):
    """ease-out with a tiny overshoot, so a dropped photo lands softly"""
    x = min(1.0, max(0.0, x)); c1 = 1.1; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def shot_view(sh, t, W, H):
    """the shot's own camera (push, drift, roll) at absolute time t, resampled from the source photo"""
    im = v7.load(sh['src'])
    u = (t - sh['t0']) / sh['L']
    e = 0.75 * u + 0.25 * smooth(u) if u <= 1 else 1 + 0.75 * (u - 1)
    z = sh['z'][0] + (sh['z'][1] - sh['z'][0]) * e
    fx = sh['f'][0][0] + (sh['f'][1][0] - sh['f'][0][0]) * e
    fy = sh['f'][0][1] + (sh['f'][1][1] - sh['f'][0][1]) * e
    rot = sh['rot'][0] + (sh['rot'][1] - sh['rot'][0]) * e
    return sharpen(view(im, z, fx, fy, W, H, rot), 0.30)


def blur(img, k, vertical=False):
    k = int(k) | 1
    return img if k < 3 else cv2.blur(img, (1, k) if vertical else (k, 1))


def drop_in(base, layer, side, e, W, H, shadow=True):
    """place `layer` over `base` as it arrives: left / right slide, centre drops from above (with a soft landing)"""
    out = base.copy()
    if side == 'centre':
        off = int(round(-H * (1 - settle(e))))
        spd = (1 - out_quint(e)) * 1.0
        lay = blur(layer, 2 + 46 * spd * spd, True)
        if off < 0:
            vis = H + off
            if vis > 0:
                out[:vis] = lay[-off:]                       # the photo comes down from the top edge
        elif off > 0:                                        # tiny overshoot past the landing line
            out[off:] = lay[:H - off]; out[:off] = lay[0:1]
        else:
            out = lay.copy()
        if shadow and off < 0 and H + off > 0:
            y0 = H + off; band = min(140, H - y0)
            if band > 0:
                g = (1 - np.linspace(0, 1, band, dtype=np.float32))[:, None, None] ** 2 * 0.55
                out[y0:y0 + band] = out[y0:y0 + band] * (1 - g)
        return out
    sgn = -1 if side == 'left' else 1
    off = int(round(sgn * W * (1 - out_quint(e))))
    spd = (1 - out_quint(e))
    lay = blur(layer, 2 + 40 * spd * spd)
    if off < 0:
        out[:, :W + off] = lay[:, -off:]
        edge = W + off
        if shadow and 0 < edge < W:
            band = min(150, W - edge)
            g = (1 - np.linspace(0, 1, band, dtype=np.float32))[None, :, None] ** 2 * 0.55
            out[:, edge:edge + band] = out[:, edge:edge + band] * (1 - g)
    elif off > 0:
        out[:, off:] = lay[:, :W - off]
        edge = off
        if shadow and edge > 0:
            band = min(150, edge)
            g = np.linspace(0, 1, band, dtype=np.float32)[None, :, None] ** 2 * 0.55
            out[:, edge - band:edge] = out[:, edge - band:edge] * (1 - g)
    else:
        out = lay.copy()
    return out


def portrait(t, W, H):
    k = max(i for i, s in enumerate(SHOTS) if s['t0'] <= t)
    cur = SHOTS[k]
    e = (t - cur['t0']) / TR
    if k == 0:                                    # opening reveal: the first bike drops from the top out of black
        img = shot_view(cur, t, W, H)
        base = np.zeros_like(img)
        return drop_in(base, img, 'centre', min(1.0, e), W, H, shadow=False) * smooth(e * 2.2)
    prev = SHOTS[k - 1]
    base = shot_view(prev, t, W, H)
    if e < 1:
        ee = out_quint(e)
        dim = 1 - 0.30 * ee                      # what is being covered sinks back a little
        base = base * dim
        tx = {'left': 0.05, 'right': -0.05, 'centre': 0.0}[cur['side']] * W * ee
        if tx:
            M = np.float32([[1, 0, tx], [0, 1, 0]])
            base = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        return drop_in(base, shot_view(cur, t, W, H), cur['side'], e, W, H)
    return shot_view(cur, t, W, H)


_bg = {}


def background(W, H):
    if (W, H) not in _bg:
        y = np.linspace(0, 1, H, dtype=np.float32)[:, None]
        x = np.linspace(-1, 1, W, dtype=np.float32)[None, :]
        v = 10 + 16 * (1 - y) * (1 - 0.6 * x ** 2) + 8 * y
        _bg[(W, H)] = np.repeat(v[..., None], 3, axis=2).astype(np.float32) * np.array([1.0, 1.0, 1.04], np.float32)
    return _bg[(W, H)]


def landscape(t, W, H):
    gap = 8
    pw = (W - 2 * gap) // 3
    xs = [0, pw + gap, 2 * (pw + gap)]
    wid = [pw, pw, W - xs[2]]
    img = background(W, H).copy()
    occ = {}                                   # slot -> list of shots that have arrived there, in order
    for s in SHOTS:
        if s['t0'] <= t:
            occ.setdefault(s['slot'], []).append(s)
    for slot, lst in occ.items():
        cur = lst[-1]
        pwid = wid[slot]
        e = (t - cur['t0']) / TR
        panel = shot_view(cur, t, pwid, H)
        if len(lst) > 1 and e < 1:
            under = shot_view(lst[-2], t, pwid, H) * (1 - 0.30 * out_quint(e))
        else:
            under = background(pwid, H).copy()
        if e < 1:
            panel = drop_in(under, panel, 'centre', e, pwid, H)
            if len(lst) == 1:
                panel = panel * smooth(e * 2.4) + under * (1 - smooth(e * 2.4))
        img[:, xs[slot]:xs[slot] + pwid] = panel
    return img


def render(frame, W, H):
    t = frame / FPS
    base = (landscape if W > H else portrait)(t, W, H)
    if t >= T_FIN:
        u = (t - T_FIN) / FIN['d']
        fin = v7.shot_img(FIN, u, W, H)
        k = smooth((t - T_FIN) / XF)
        base = base * (1 - k) + fin * k
    return finish(base, W, H)


def encode(W, H, name):
    import subprocess
    out = os.path.join(FILM, name)
    cmd = [v7.FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', str(v7.CRF), '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p',
           '-tune', 'film', '-g', '60', '-maxrate', '6M', '-bufsize', '9M', '-movflags', '+faststart', '-an', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(N):
        p.stdin.write(render(f, W, H).tobytes())
    p.stdin.close(); p.wait()
    print(name, os.path.getsize(out) // 1024, 'KB', N, 'frames', round(TOTAL, 2), 's')


def stills():
    from PIL import Image
    for kind, (W, H) in (('p', (1440, 2560)), ('l', (2560, 1440))):
        img = render(N - 1, W, H)
        stem = os.path.join(FILM, f'finale-{kind}')
        cv2.imwrite(stem + '.webp', img, [cv2.IMWRITE_WEBP_QUALITY, 90])
        Image.fromarray(img[:, :, ::-1]).save(stem + '.avif', quality=62, speed=4)
    for kind, (W, H) in (('ph', (1080, 1920)), ('lh', (1920, 1080))):
        cv2.imwrite(os.path.join(FILM, kind, '000.webp'), render(0, W, H), [cv2.IMWRITE_WEBP_QUALITY, 80])
    man = json.load(open(os.path.join(FILM, 'manifest.json')))
    shots = SHOTS + [dict(k='fin', t0=T_FIN)]
    man['shots'] = [{'s': s['k'], 'start': int(round(s['t0'] / TOTAL * 91))} for s in shots]
    man['safe']['l'] = {'x0': 0.30, 'x1': 0.70, 'y0': 0.46, 'y1': 0.94}   # the wide finale bike, with a margin
    man['bike'] = {'l': {'x0': 0.35, 'x1': 0.65, 'y0': 0.49, 'y1': 0.93}}      # measured bike box in the wide finale frame (for the overlap test)
    man['duration'] = round(TOTAL, 3)
    json.dump(man, open(os.path.join(FILM, 'manifest.json'), 'w'))


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'preview':
        out = sys.argv[2]
        times = [0.3, 0.6, 1.0, 1.5, 1.9, 2.4, 2.8, 3.3, 3.8, 4.4, 4.8, T_FIN - 0.05, T_FIN + 0.3, TOTAL - 0.05]
        for kind, (W, H) in (('p', (432, 768)), ('l', (960, 540))):
            tiles = [render(int(t * FPS), W, H) for t in times]
            cols = 7 if kind == 'l' else 14
            rows = [np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]
            cv2.imwrite(os.path.join(out, f'sheet_{kind}.jpg'), np.vstack(rows))
        print('total', round(TOTAL, 2), 's')
        sys.exit()
    encode(1080, 1920, 'film-p.mp4')
    encode(1920, 1080, 'film-l.mp4')
    lite('film-p.mp4', 'film-p-lite.mp4', '720:1280')
    lite('film-l.mp4', 'film-l-lite.mp4', '1280:720')
    webm('film-p.mp4', 'film-p.webm', '720:1280')
    webm('film-l.mp4', 'film-l.webm', '1280:720')
    stills()
