"""v11 (phones): the intro is no longer a video. Each bike is ONE still image and the browser animates it on the GPU.

Why: a video has to be downloaded while it plays and decoded frame by frame, and the zoom + dissolve transitions are the
most expensive frames of all. Phones stuttered and buffered. Zoom / slide / fade are only `transform` and `opacity`, which
the compositor runs without touching the CPU or the network once the 8 small images are decoded.

What this script writes (all under public/film/):
  reel/<shot>.avif + .webp   the 9:16 base picture of each bike, wide enough to cover every camera move of that shot
  reel.json                  per shot: base size and keyframes [t, tx%, ty%, scale, opacity] sampled from the same camera maths
                             as build_film_v10.py (push-in, side drift, zoom-through, dissolve)
  finale-p.* / ph/000.webp   unchanged (the finale is shown by the existing sharp-still layer)

    python scripts/build_film_v11.py check OUT_DIR   # compare the CSS maths with real renders (prints errors), saves a sheet
    python scripts/build_film_v11.py                 # -> public/film/reel*
"""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_film_v7 as v7
import build_film_v10 as v10
from build_film_v7 import sharpen, smooth, finish, FILM

SHOTS, G, XT, DIR = v10.SHOTS, v10.G, v10.XT, v10.DIR
ease, out_cubic = v10.ease, v10.out_cubic
W_REF, H_REF = 900, 1600
TA = 9 / 16
HOLD = 0.35
R = (len(SHOTS) - 1) * G + XT + HOLD          # the reel ends here; the sharp finale dissolves in after it
FADE = 0.55                                    # the finale dissolve (CSS, in home.ts)
DT = 1 / 24
CAP_W = 720                                    # lighter: smaller textures to decode and hold on the GPU


def cam_params(sh, t):
    """z, focal x/y and the zoom multiplier / sideways shift (fraction of width) the transitions add at absolute time t"""
    u = (t - sh['t0']) / sh['L']
    e = 0.75 * u + 0.25 * smooth(u) if u <= 1 else 1 + 0.75 * (u - 1)
    z = sh['z'][0] + (sh['z'][1] - sh['z'][0]) * e
    fx = sh['f'][0][0] + (sh['f'][1][0] - sh['f'][0][0]) * e
    fy = sh['f'][0][1] + (sh['f'][1][1] - sh['f'][0][1]) * e
    return z, fx, fy


def trans(k, t):
    zm, dx = 1.0, 0.0
    if k >= 1:                                                   # this bike arriving
        e = (t - SHOTS[k]['t0']) / XT
        if 0 <= e < 1:
            p = out_cubic(e)
            zm *= 1.0 + 0.34 * (1 - p); dx += DIR[SHOTS[k]['side']] * 0.16 * (p - 1)
    if k + 1 < len(SHOTS):                                       # the next bike taking over
        e = (t - SHOTS[k + 1]['t0']) / XT
        if 0 <= e < 1:
            p = out_cubic(e)
            zm *= 1.0 + 0.24 * p; dx += -DIR[SHOTS[k + 1]['side']] * 0.07 * p
    return zm, dx


def rect(im_shape, z, fx, fy, ta=TA):
    """source rectangle (cx, cy, cw, ch) the camera sees: identical to build_film_v7.view() (without the roll)"""
    h, w = im_shape[:2]
    ch = h if w / h > ta else w / ta
    ch /= z; cw = ch * ta
    cx = fx * w; cy = fy * h
    cx = min(max(cx, cw / 2), w - cw / 2) if cw <= w else w / 2
    cy = min(max(cy, ch / 2), h - ch / 2) if ch <= h else h / 2
    return cx, cy, cw, ch


def active(k):
    """time span in which layer k can be seen"""
    t0 = SHOTS[k]['t0'] if k else 0.0
    t1 = SHOTS[k + 1]['t0'] + XT if k + 1 < len(SHOTS) else R + FADE + 0.2
    return t0, t1


TOL = (0.12, 0.12, 0.003, 0.012)                               # tx %, ty %, scale, opacity: errors below this are invisible


def simplify(kf):
    """Ramer-Douglas-Peucker on the keyframes: ~130 samples per layer become a handful the browser interpolates linearly"""
    keep = {0, len(kf) - 1}
    def rec(a, b):
        worst, wi = 0.0, -1
        for i in range(a + 1, b):
            f = (kf[i][0] - kf[a][0]) / max(1e-9, kf[b][0] - kf[a][0])
            e = max(abs(kf[a][j] + (kf[b][j] - kf[a][j]) * f - kf[i][j]) / TOL[j - 1] for j in range(1, 5))
            if e > worst: worst, wi = e, i
        if worst > 1.0:
            keep.add(wi); rec(a, wi); rec(wi, b)
    rec(0, len(kf) - 1)
    return [kf[i] for i in sorted(keep)]


def build_layer(k):
    sh = SHOTS[k]
    im = v7.load(sh['src'])
    h, w = im.shape[:2]
    t0, t1 = active(k)
    ts = list(np.arange(t0, t1, DT)) + [t1]
    rects = []
    for t in ts:
        z, fx, fy = cam_params(sh, t)
        zm, _ = trans(k, t)
        rects.append(rect(im.shape, z * zm, fx, fy))
    # base picture: the 9:16 window that contains every rectangle the camera visits
    x0 = min(r[0] - r[2] / 2 for r in rects); x1 = max(r[0] + r[2] / 2 for r in rects)
    y0 = min(r[1] - r[3] / 2 for r in rects); y1 = max(r[1] + r[3] / 2 for r in rects)
    cwb = max(x1 - x0, (y1 - y0) * TA); chb = cwb / TA
    cxb, cyb = (x0 + x1) / 2, (y0 + y1) / 2
    s_need = max(W_REF / r[2] for r in rects)                     # pixels per source pixel the tightest moment wants
    Wb = int(min(CAP_W, max(540, cwb * min(s_need, 1.15))))
    Wb -= Wb % 2
    Hb = int(round(Wb / TA)); Hb -= Hb % 2
    sb = Wb / cwb
    M = np.float32([[sb, 0, Wb / 2 - cxb * sb], [0, sb, Hb / 2 - cyb * sb]])
    base = cv2.warpAffine(im, M, (Wb, Hb), flags=cv2.INTER_AREA if sb < 0.8 else cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    base = finish(sharpen(base, 0.26), Wb, Hb)
    # keyframes
    kf = []
    for t in ts:
        z, fx, fy = cam_params(sh, t)
        zm, dx = trans(k, t)
        cx, cy, cw, ch = rect(im.shape, z * zm, fx, fy)
        s = Wb / cw
        S = s / sb
        tx = Wb / 2 * (1 - S) + s * (cxb - cx) + dx * Wb
        ty = Hb / 2 * (1 - S) + s * (cyb - cy)
        if k == 0:
            op = 1.0 if t < active(0)[1] - 1e-6 else 0.0
        else:
            e = (t - sh['t0']) / XT
            op = 0.0 if e < 0 else ease((e - 0.08) / 0.84) if e < 1 else 1.0
            if t >= t1 - 1e-6 and k + 1 < len(SHOTS):
                op = 0.0
        kf.append([round(float(t), 4), round(float(tx / Wb * 100), 3), round(float(ty / Hb * 100), 3), round(float(S), 4), round(float(op), 3)])
    return base, dict(k=sh['k'], w=Wb, h=Hb, kf=simplify(kf)), (sb, cxb, cyb, Wb, Hb)


def css_frame(base, kfs, t, W, H):
    """what the browser would show for this layer at time t (linear interpolation of the keyframes), as a W x H image"""
    a = None
    for i in range(len(kfs) - 1):
        if kfs[i][0] <= t <= kfs[i + 1][0]:
            f = (t - kfs[i][0]) / max(1e-9, kfs[i + 1][0] - kfs[i][0])
            a = [kfs[i][j] + (kfs[i + 1][j] - kfs[i][j]) * f for j in range(1, 5)]
            break
    if a is None:
        a = kfs[-1][1:]
    tx, ty, S, op = a
    hb, wb = base.shape[:2]
    # the layer box is the 9:16 base picture scaled to cover W x H (centred), exactly what home.css does
    k = max(W / wb, H / hb)
    bw, bh = wb * k, hb * k
    ox, oy = (W - bw) / 2, (H - bh) / 2
    M = np.float32([[S * k, 0, ox + tx / 100 * bw], [0, S * k, oy + ty / 100 * bh]])
    return cv2.warpAffine(base.astype(np.float32), M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT), op


def check(out):
    W, H = 450, 800
    errs, tiles = [], []
    for k in range(len(SHOTS)):
        base, meta, _ = build_layer(k)
        t0, t1 = active(k)
        for t in (t0 + 0.05, (t0 + t1) / 2, t1 - 0.06):
            if k == 0 and t < 0.2:
                continue
            ref = v10.cam(SHOTS[k], t, W, H, trans(k, t)[0])
            ref = finish(ref, W, H).astype(np.float32)
            zm, dx = trans(k, t)
            ref = v10.shift(ref, dx * W, W, H)
            mine, _ = css_frame(base, meta['kf'], t, W, H)
            d = float(np.mean(np.abs(mine.astype(np.float32) - ref)))
            errs.append((SHOTS[k]['k'], round(t, 2), round(d, 2)))
            if t == (t0 + t1) / 2 or True:
                tiles.append(np.hstack([ref.astype(np.uint8), np.clip(mine, 0, 255).astype(np.uint8)])[::2, ::2])
    for e in errs:
        print(e)
    print('mean abs error', round(float(np.mean([e[2] for e in errs])), 2), 'max', max(e[2] for e in errs))
    rows = [np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles) - len(tiles) % 6, 6)]
    cv2.imwrite(os.path.join(out, 'check.jpg'), np.vstack(rows))


def main():
    from PIL import Image
    os.makedirs(os.path.join(FILM, 'reel'), exist_ok=True)
    layers = []
    for k in range(len(SHOTS)):
        base, meta, _ = build_layer(k)
        stem = os.path.join(FILM, 'reel', SHOTS[k]['k'])
        cv2.imwrite(stem + '.webp', base, [cv2.IMWRITE_WEBP_QUALITY, 74])
        Image.fromarray(base[:, :, ::-1]).save(stem + '.avif', quality=52, speed=4)
        meta['bytes'] = [os.path.getsize(stem + '.avif'), os.path.getsize(stem + '.webp')]
        layers.append(meta)
        print(meta['k'], meta['w'], 'x', meta['h'], 'keyframes', len(meta['kf']), 'avif', meta['bytes'][0] // 1024, 'KB', 'webp', meta['bytes'][1] // 1024, 'KB')
    json.dump(dict(R=round(R, 3), fade=FADE, layers=layers), open(os.path.join(FILM, 'reel.json'), 'w'), separators=(',', ':'))
    print('reel', round(R, 2), 's + finale fade', FADE, 's; reel.json', os.path.getsize(os.path.join(FILM, 'reel.json')) // 1024, 'KB')


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'check':
        check(sys.argv[2])
    else:
        main()
