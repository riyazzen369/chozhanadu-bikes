"""Chozhanadu Bikes home film v2 — several of the client's own bikes, each cut out with BiRefNet,
centred and fully visible inside a safe area, over a blurred/darkened version of its own photo;
finale = RC 200 on a dark studio floor with soft shadow + reflection.
Outputs portrait 720x1280 (p) and landscape 1440x810 (l) WebP frames + manifest.json."""
import json, math, os, sys
import numpy as np, cv2
from concurrent.futures import ProcessPoolExecutor
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
M = "birefnet-general-lite"
# plate boxes in source px (x0,y0,x1,y1) — pixelated + blurred before anything else
PLATES = {
    "A_himalayan": [(960, 950, 1170, 1025)],
    "B_mt15": [(930, 1110, 1150, 1215)],
    "C_interceptor": [(870, 980, 1160, 1090)],
    "D_r15": [(965, 895, 1225, 1005)],
    "F_duke250": [(365, 1265, 505, 1360), (895, 1050, 1095, 1125)],
    "H_rc200": [(1215, 1030, 1395, 1130)],
}
TEXT_TOP = {"B_mt15": 0.22, "D_r15": 0.25, "F_duke250": 0.52}
ROT = {"E_ns200": 15.0}  # straighten the dutch-angle NS200 photo (degrees)
SHOTS = [  # n frames, zoom-in a->b (1 = fills safe box), x drift, exposure ramp, studio?
    dict(s="A_himalayan", n=16, z=(0.90, 1.0), dx=(-0.02, 0.0), ex=(0.06, 1.0), sweep=(-0.3, 1.1)),
    dict(s="B_mt15", n=13, z=(0.92, 1.0), dx=(0.02, -0.01), ex=(1, 1), sweep=(1.2, -0.2)),
    dict(s="C_interceptor", n=13, z=(0.92, 1.0), dx=(-0.02, 0.01), ex=(1, 1), sweep=(-0.2, 1.2)),
    dict(s="D_r15", n=13, z=(0.92, 1.0), dx=(0.02, -0.01), ex=(1, 1), sweep=(1.2, -0.2)),
    dict(s="E_ns200", n=13, z=(0.92, 1.0), dx=(-0.02, 0.01), ex=(1, 1), sweep=(-0.2, 1.2)),
    dict(s="F_duke250", n=13, z=(0.92, 1.0), dx=(0.02, -0.01), ex=(1, 1), sweep=(1.2, -0.2)),
    dict(s="H_rc200", n=24, z=(0.86, 1.0), dx=(0.0, 0.0), ex=(1, 1), sweep=(-0.4, 1.4), studio=True),
]
XF = 5
# where the bike must sit (fraction of frame): x-centre, y-centre, max width, max height.
# Portrait keeps the bike inside the central 74% so phones down to 0.45 aspect (360x800) never crop it.
BOX = {"p": dict(cx=0.5, cy=0.67, w=0.64, h=0.34), "l": dict(cx=0.5, cy=0.645, w=0.54, h=0.55)}
SAFE = {"p": dict(x0=0.15, x1=0.85, y0=0.46, y1=0.88), "l": dict(x0=0.22, x1=0.78, y0=0.30, y1=0.96)}

def ease(t): return t * t * (3 - 2 * t)

def blur_box(im, b):
    x0, y0, x1, y1 = b
    reg = im[y0:y1, x0:x1]
    h, w = reg.shape[:2]
    small = cv2.resize(reg, (max(3, w // 12), max(2, h // 12)), interpolation=cv2.INTER_AREA)
    reg2 = cv2.resize(small, (w, h), interpolation=cv2.INTER_LINEAR)
    reg2 = cv2.GaussianBlur(reg2, (0, 0), max(4, h / 5))
    # feather the patch edges
    m = np.zeros((h, w), np.float32); e = max(3, min(h, w) // 6); m[e:-e, e:-e] = 1
    m = cv2.GaussianBlur(m, (0, 0), e / 2)[..., None]
    im[y0:y1, x0:x1] = reg * (1 - m) + reg2 * m

_src = {}
def load(name):
    if name in _src: return _src[name]
    im = cv2.imread(f"src/{name}.jpg")[:, :, ::-1].astype(np.float32) / 255.0
    for b in PLATES.get(name, []): blur_box(im, b)
    a = cv2.imread(f"masks/{name}.{M}.png", cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255.0
    # auto-level tilted (dutch-angle) photos so both tyres sit on a flat floor
    ys, xs = np.where(a > 0.5); x0, x1 = xs.min(), xs.max(); w = x1 - x0
    def low(lo, hi):
        sel = (xs >= x0 + lo * w) & (xs <= x0 + hi * w); i = np.argmax(ys[sel]); return xs[sel][i], ys[sel][i]
    (lx, ly), (rx, ry) = low(0, 0.4), low(0.6, 1)
    ang = math.degrees(math.atan2(ry - ly, rx - lx))
    rot = ROT.get(name, 0)
    if rot:  # pad first so the rotation never clips the bike
        p = int(0.18 * im.shape[1])
        im = cv2.copyMakeBorder(im, p, p, p, p, cv2.BORDER_REFLECT_101); a = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT, value=0)
        R = cv2.getRotationMatrix2D((im.shape[1] / 2, im.shape[0] / 2), rot, 1.0)
        im = cv2.warpAffine(im, R, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
        a = cv2.warpAffine(a, R, (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR)
    print(name, "tilt", round(ang, 1), flush=True)
    # edge refine: drop faint haze, keep the main object only, pull the edge in 1px, feather slightly
    a[a < 0.12] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8), 8)
    if n > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        keep = cv2.dilate((lab == big).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32)
        # also keep sizeable parts (mirrors, levers detached by thin gaps)
        bx, by, bw_, bh_ = st[big, :4]; mx, my = 0.03 * bw_, 0.03 * bh_
        for i in range(1, n):
            x, y, w_, h_ = st[i, :4]
            near = x < bx + bw_ + mx and x + w_ > bx - mx and y < by + bh_ + my and y + h_ > by - my
            if i != big and near and st[i, cv2.CC_STAT_AREA] > 0.004 * st[big, cv2.CC_STAT_AREA]:
                keep = np.maximum(keep, cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32))
        a *= keep
    a = cv2.erode(a, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(a, (0, 0), 0.9)
    a = np.clip((a - 0.04) / 0.92, 0, 1)
    # decontaminate edge colour: pull semi-transparent edge pixels toward the inner bike colour
    inner = cv2.erode((a > 0.95).astype(np.uint8), np.ones((5, 5), np.uint8))
    blurred = cv2.GaussianBlur(im * inner[..., None], (0, 0), 3); wsum = cv2.GaussianBlur(inner.astype(np.float32), (0, 0), 3)[..., None]
    fill = blurred / np.maximum(wsum, 1e-3)
    edge = ((a > 0.02) & (a < 0.95))[..., None] & (wsum > 0.05)
    fg = np.where(edge, fill * 0.6 + im * 0.4, im)
    ys, xs = np.where(a > 0.5)
    bbox = (xs.min(), ys.min(), xs.max(), ys.max())
    x0, x1 = bbox[0], bbox[2]; w = x1 - x0
    def low2(lo, hi):
        sel = (xs >= x0 + lo * w) & (xs <= x0 + hi * w); i = np.argmax(ys[sel]); return float(xs[sel][i]), float(ys[sel][i])
    contacts = (low2(0, 0.35), low2(0.65, 1))
    # background plate: own photo, very blurred, darker, desaturated (depth-of-field look)
    src_bg = im.copy()
    if name in TEXT_TOP:  # Instagram text overlays live in the top band: replace it before blurring
        yt = int(TEXT_TOP[name] * im.shape[0]); src_bg[:yt] = cv2.GaussianBlur(src_bg[yt:yt + 40].mean(axis=0, keepdims=True), (0, 0), 1)
    small = cv2.resize(src_bg, (im.shape[1] // 4, im.shape[0] // 4), interpolation=cv2.INTER_AREA)
    bg = cv2.GaussianBlur(small, (0, 0), 9)
    lum = bg @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    bg = (lum[..., None] + (bg - lum[..., None]) * 0.6) * 0.5
    _src[name] = dict(fg=fg, a=a, bbox=bbox, contacts=contacts, bg=bg, shape=im.shape[:2])
    return _src[name]

def grade_bike(v):
    lum = np.clip(v @ np.array([0.2126, 0.7152, 0.0722], np.float32), 0, 1)
    v = lum[..., None] + (v - lum[..., None]) * 0.9
    v = np.clip(v, 0, 1) ** 1.06  # a touch of contrast, keeps whites
    hi = np.clip((lum - 0.6) * 2, 0, 1)[..., None]
    return v + hi * np.array([0.03, 0.012, -0.01], np.float32)

def placement(S, kind, W, H, z, dx):
    bx0, by0, bx1, by1 = S["bbox"]; bw, bh = bx1 - bx0, by1 - by0
    B = BOX[kind]
    s = min(B["w"] * W / bw, B["h"] * H / bh) * z
    cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
    tx = W * (B["cx"] + dx) - cx * s; ty = H * B["cy"] - cy * s
    return s, tx, ty

def warp(img, s, tx, ty, W, H, border=cv2.BORDER_CONSTANT):
    Mx = np.array([[s, 0, tx], [0, s, ty]], np.float32)
    return cv2.warpAffine(img, Mx, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR, borderMode=border)

_noise = {}
def noise_field(W, H, seed):
    k = (W, H, seed)
    if k not in _noise:
        rng = np.random.default_rng(seed); acc = np.zeros((H * 2, W), np.float32); amp = 1; tot = 0
        for gw, gh in [(5, 16), (10, 32), (20, 64), (40, 128)]:
            acc += cv2.resize(rng.random((gh, gw)).astype(np.float32), (W, H * 2), interpolation=cv2.INTER_CUBIC) * amp; tot += amp; amp *= 0.5
        _noise[k] = cv2.GaussianBlur(acc / tot, (0, 0), W / 90)
    return _noise[k]
def smoke(W, H, gt):
    a = np.roll(noise_field(W, H, 7), -int(gt * 0.9 * H) % H, 0)[:H]; b = np.roll(noise_field(W, H, 11), -int((gt * 0.55 + 0.33) * H) % H, 0)[:H]
    s = np.clip((a * 0.6 + b * 0.4 - 0.4) * 2.4, 0, 1)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    return s * np.clip((yy - 0.55) / 0.45, 0, 1) ** 1.2
def sweep(W, H, pos, ang=0.5):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx /= W; yy /= H
    return np.exp(-((xx * math.cos(ang) + yy * math.sin(ang) - pos) / 0.09) ** 2)
_vig = {}
def vignette(W, H):
    if (W, H) not in _vig:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx = (xx / W - 0.5) * 2; yy = (yy / H - 0.5) * 2
        v = np.clip(1 - 0.38 * (xx ** 2 * 0.8 + yy ** 2) ** 1.1, 0, 1)
        top = np.clip(0.45 + 0.55 * ((yy + 1) / 2 / 0.42), 0.45, 1)  # darker top third for captions
        _vig[(W, H)] = (v * top)[..., None]
    return _vig[(W, H)]

def studio_bg(W, H, floor):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - W * 0.5) / W) ** 2 + ((yy - H * 0.45) / H * 1.3) ** 2)
    bg = (0.13 * np.clip(1 - r * 1.5, 0, 1))[..., None] * np.array([1, 1, 1.08], np.float32) + 0.02
    glow = np.exp(-((yy - floor) / (H * 0.045)) ** 2) * np.exp(-((xx - W * 0.5) / (W * 0.4)) ** 2)
    bg += glow[..., None] * np.array([0.58, 0.24, 0.07], np.float32) * 0.55
    below = np.clip((yy - floor) / (H * 0.25), 0, 1)[..., None]
    return bg * (1 - 0.5 * below)

def shot_frame(sh, t, W, H, gt, kind):
    S = load(sh["s"]); te = ease(t)
    z = sh["z"][0] + (sh["z"][1] - sh["z"][0]) * te
    dx = sh["dx"][0] + (sh["dx"][1] - sh["dx"][0]) * te
    s, tx, ty = placement(S, kind, W, H, z, dx)
    a = warp(S["a"], s, tx, ty, W, H)[..., None]
    fg = grade_bike(warp(S["fg"], s, tx, ty, W, H))
    bx0, by0, bx1, by1 = S["bbox"]
    bottom = by1 * s + ty; left = bx0 * s + tx; right = bx1 * s + tx; bwp = right - left
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    if sh.get("studio"):
        bg = studio_bg(W, H, bottom)
        # reflection: mirrored bike under the floor line, fading out
        Mr = np.array([[s, 0, tx], [0, -s, 2 * bottom - ty]], np.float32)
        ra = cv2.warpAffine(S["a"], Mr, (W, H), flags=cv2.INTER_LINEAR)[..., None]
        rf = cv2.warpAffine(S["fg"], Mr, (W, H), flags=cv2.INTER_LINEAR)
        fade = np.clip(1 - (yy - bottom) / (0.22 * H), 0, 1)[..., None] * (yy > bottom)[..., None]
        ra = cv2.GaussianBlur(ra[..., 0] * fade[..., 0], (0, 0), 2.5)[..., None] * 0.32
        bg = bg * (1 - ra) + cv2.GaussianBlur(rf, (0, 0), 2.5) * 0.55 * ra
    else:
        bg = warp(S["bg"], s * 4, tx, ty, W, H, border=cv2.BORDER_REPLICATE)
        # stretch far beyond the photo -> fade to black
        inside = warp(np.ones(S["shape"], np.float32), s, tx, ty, W, H)
        inside = cv2.GaussianBlur(inside, (0, 0), W * 0.06)[..., None]
        bg = bg * (0.05 + 0.95 * inside)
    # soft contact shadow under the wheels
    (c1x, c1y), (c2x, c2y) = [(px * s + tx, py * s + ty) for px, py in S["contacts"]]
    ex_ = (c2x - c1x) or 1.0; slope = (c2y - c1y) / ex_
    line_y = c1y + (xx - c1x) * slope + H * 0.002
    mid = (c1x + c2x) / 2; half = abs(c2x - c1x) / 2 + bwp * 0.08
    span = np.exp(-(((xx - mid) / half) ** 2) ** 2)
    sh_el = np.exp(-((yy - line_y) / (H * 0.009)) ** 2) * span
    sh_wide = np.exp(-((yy - line_y) / (H * 0.03)) ** 2) * np.exp(-((xx - mid) / (half * 1.25)) ** 2)
    bg = bg * (1 - (0.75 * sh_el + 0.35 * sh_wide))[..., None]
    ex = sh["ex"][0] + (sh["ex"][1] - sh["ex"][0]) * ease(min(1, t * 1.8))
    lum = np.clip(fg @ np.array([0.2126, 0.7152, 0.0722], np.float32), 0, 1)[..., None]
    sp = sh["sweep"][0] + (sh["sweep"][1] - sh["sweep"][0]) * t
    fg = fg + sweep(W, H, sp)[..., None] * (0.4 * lum ** 1.4 + 0.02) * np.array([1, 0.94, 0.86], np.float32)
    v = bg * (1 - a) + fg * a
    v = v * (ex ** 1.5)
    sm = smoke(W, H, gt)[..., None] * 0.55
    v = v * (1 - sm * 0.5) + sm * np.array([0.55, 0.57, 0.6], np.float32) * 0.35 * ex
    return v

def plan():
    st = 0
    for i, sh in enumerate(SHOTS):
        sh["start"] = st; st += sh["n"] - (XF if i < len(SHOTS) - 1 else 0)
    return st
TOTAL = plan()

def render(idx, W, H, kind):
    gt = idx / TOTAL
    acts = [(sh, (idx - sh["start"]) / (sh["n"] - 1)) for sh in SHOTS if sh["start"] <= idx < sh["start"] + sh["n"]]
    if len(acts) == 1: v = shot_frame(acts[0][0], acts[0][1], W, H, gt, kind)
    else:
        (a, ta), (b, tb) = acts; k = ease((idx - b["start"] + 1) / (XF + 1))
        v = (shot_frame(a, ta, W, H, gt, kind) * (1 - k) + shot_frame(b, tb, W, H, gt, kind) * k) * (1 - 0.4 * math.sin(math.pi * k))
    v = np.clip(v * vignette(W, H), 0, 1)
    return (v * 255 + 0.5).astype(np.uint8)

def job(args):
    idx, kind = args
    W, H = (720, 1280) if kind == "p" else (1440, 810)
    img = render(idx, W, H, kind)
    d = f"{OUT}/{kind}"; os.makedirs(d, exist_ok=True)
    cv2.imwrite(f"{d}/{idx:03d}.webp", img[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, 76 if kind == "p" else 72])
    return idx

if __name__ == "__main__":
    only = sys.argv[2:] if len(sys.argv) > 2 else None
    jobs = [(i, k) for k in ("p", "l") for i in range(TOTAL)]
    if only: jobs = [(int(i), k) for k in ("p", "l") for i in only]
    with ProcessPoolExecutor(8) as ex: list(ex.map(job, jobs))
    os.makedirs(OUT, exist_ok=True)
    json.dump({"count": TOTAL, "p": {"w": 720, "h": 1280}, "l": {"w": 1440, "h": 810}, "safe": SAFE,
               "shots": [{"s": s["s"], "start": s["start"], "n": s["n"]} for s in SHOTS]}, open(f"{OUT}/manifest.json", "w"))
    print("frames", TOTAL)
