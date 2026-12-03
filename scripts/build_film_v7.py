"""v7: photoreal 60 fps film rendered natively from the client's own photos (no generated frames).

- every camera move (push-in / tilt) is resampled straight from the source photo for each output frame, so motion is
  sub-pixel smooth at 60 fps (the old film was 91 stills blended);
- native colour: no night grade, smoke or light sweeps; only a gentle contrast curve, light sharpening and a soft vignette;
- shots dissolve into each other (smoothstep, both shots keep moving), no dips to black;
- two extra zoomed ADV shots (Royal Enfield Himalayan 411) from the 2160 px listing masters.

    python scripts/build_film_v7.py        # -> public/film/film-{p,l}.mp4, film-{p,l}.webm, finale-{p,l}.{avif,webp}, manifest.json
Sources used (all in the repo): public/images/bikes/*-2160.webp, film-src/film/src/*, film-src/v2/src/*.
"""
import json, os, shutil, subprocess, sys
import cv2, numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = os.path.join(ROOT, 'public', 'film')
IMG = os.path.join(ROOT, 'public', 'images', 'bikes')
FS = os.path.join(ROOT, 'film-src')
FPS = 60
CRF = int(os.environ.get('CRF', '25'))
XF = 0.50          # dissolve length between shots (s)
FFMPEG = shutil.which('ffmpeg')
if not FFMPEG:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def rd(path):
    if path.endswith('.webp'):
        return cv2.imread(path, cv2.IMREAD_COLOR)
    return cv2.imread(path, cv2.IMREAD_COLOR)


H1, H2, H3 = [os.path.join(IMG, f're-himalayan-411-2021-{i}-2160.webp') for i in (1, 2, 3)]
SRC = {
    'hero': H1, 'adv1': H3, 'adv2': H2,
    's3': os.path.join(FS, 'film', 'src', 's3.jpg'), 's4': os.path.join(FS, 'film', 'src', 's4.jpg'),
    'i2': os.path.join(IMG, 're-interceptor-650-2022-2-2160.webp'), 'i3': os.path.join(IMG, 're-interceptor-650-2022-3-2160.webp'),
    'r15': os.path.join(FS, 'v2', 'src', 'D_r15.jpg'), 'mt15': os.path.join(FS, 'v2', 'src', 'B_mt15.jpg'),
    'finp': os.path.join(FS, 'film', 'src', 's6_studio_v3_p.png'), 'finl': os.path.join(FS, 'film', 'src', 's6_studio_v3_l.png'),
}
# shot: source, duration (s), zoom z0->z1 (1 = cover), focal point (fraction of photo) f0->f1
SHOTS = [
    # order alternates bikes so no two neighbouring shots show the same one: Himalayan > R15 > Interceptor > MT-15 > Himalayan > Interceptor ...
    # rot = small camera roll (degrees) for an organic, hand-guided feel; every move keeps travelling through the dissolve
    dict(k='hero', src='hero', d=1.35, z=(1.00, 1.30), f=((0.50, 0.64), (0.50, 0.55)), rot=(0.0, 0.0), fade=0.6),      # Himalayan 411 reveal
    dict(k='r15', src='r15', d=0.92, z=(1.45, 1.70), f=((0.62, 0.80), (0.67, 0.82)), rot=(0.0, 0.0)),                  # Yamaha R15
    dict(k='i2', src='i2', d=0.98, z=(1.12, 1.40), f=((0.50, 0.62), (0.54, 0.72)), rot=(0.4, -0.4)),                   # Interceptor low front three-quarter
    dict(k='mt15', src='mt15', d=0.92, z=(1.42, 1.65), f=((0.50, 0.78), (0.57, 0.80)), rot=(0.0, 0.0)),               # Yamaha MT-15
    dict(k='adv1', src='adv1', d=1.12, z=(1.22, 1.58), f=((0.44, 0.28), (0.58, 0.64)), rot=(-0.6, 0.4)),               # Himalayan ADV zoom 1: tank/headlamp tilting to the front wheel
    dict(k='s3', src='s3', d=0.88, z=(1.00, 1.20), f=((0.45, 0.50), (0.52, 0.56)), rot=(0.0, 0.0)),                    # Interceptor engine
    dict(k='adv2', src='adv2', d=1.05, z=(1.08, 1.45), f=((0.50, 0.56), (0.66, 0.50)), rot=(0.5, -0.3)),               # Himalayan ADV zoom 2: exhaust sweeping to the HIMALAYAN panel
    dict(k='s4', src='s4', d=0.88, z=(1.00, 1.20), f=((0.58, 0.55), (0.48, 0.55)), rot=(0.0, 0.0)),                    # Interceptor badge
    dict(k='i3', src='i3', d=0.95, z=(1.05, 1.34), f=((0.44, 0.40), (0.52, 0.62)), rot=(-0.4, 0.5)),                   # Interceptor tail, shock and silencer
    dict(k='fin', src='fin', d=2.1, z=None, f=None),
]
t = 0.0
for s in SHOTS:
    s['t0'] = t; t = t + s['d'] - XF
TOTAL = SHOTS[-1]['t0'] + SHOTS[-1]['d']
N = int(round(TOTAL * FPS))

_cache = {}


def load(key):
    if key not in _cache:
        _cache[key] = rd(SRC[key]).astype(np.float32)
    return _cache[key]


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def move(x):  # camera ease: nearly linear so the move keeps its speed through the dissolve ("move flow")
    return 0.75 * x + 0.25 * smooth(x)


def push(sh, u):
    """Push-through: the incoming shot settles in from slightly closer; the outgoing one keeps pushing as it dissolves away."""
    tt = u * sh['d']
    zin = 1 + 0.07 * (1 - smooth(tt / XF)) if sh is not SHOTS[0] else 1.0
    zout = 1 + 0.05 * smooth((tt - (sh['d'] - XF)) / XF) if sh is not SHOTS[-1] else 1.0
    return zin * zout


def view(im, z, fx, fy, W, H, rot=0.0):
    h, w = im.shape[:2]
    ta = W / H
    ch = h if w / h > ta else w / ta
    ch /= z; cw = ch * ta
    cx = fx * w; cy = fy * h
    cx = min(max(cx, cw / 2), w - cw / 2) if cw <= w else w / 2
    cy = min(max(cy, ch / 2), h - ch / 2) if ch <= h else h / 2
    s = W / cw
    M = np.array([[s, 0, W / 2 - cx * s], [0, s, H / 2 - cy * s]], np.float32)
    if rot:
        R = cv2.getRotationMatrix2D((W / 2, H / 2), rot, 1.0 + abs(rot) * 0.02)   # tiny extra scale keeps the corners filled
        M = (np.vstack([R, [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]]))[:2].astype(np.float32)
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA if s < 0.8 else cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)


def sharpen(img, a):
    return np.clip(img + (img - cv2.GaussianBlur(img, (0, 0), 1.2)) * a, 0, 255)


# ---- finale: the studio RC 200 still, pulled back and ending larger + centred (bike ~72% of frame width at 56% height) ----
Z_END, BIKE_Y, PAD = 1.14, 0.56, 0.16
BIKE_BOX = (0.19, 0.527, 0.82, 0.80)
_fin = {}


def fin_params(W, H):
    land = W > H
    if land not in _fin:
        im = load('finl' if land else 'finp')
        if land:
            _fin[land] = (im, (1.9, 1.0), ((0.70, 0.62), (0.5, 0.58)))
        else:
            h0 = im.shape[0]; pad = int(h0 * PAD)
            padded = cv2.copyMakeBorder(im, 0, pad, 0, 0, cv2.BORDER_REPLICATE)
            padded[h0 - 40:] = cv2.GaussianBlur(padded[h0 - 40:], (0, 0), 9)
            H2_ = h0 + pad
            by = (BIKE_BOX[0] * 0 + (BIKE_BOX[1] + BIKE_BOX[3]) / 2) * h0
            cy_end = by - (BIKE_Y - 0.5) * (h0 / Z_END)
            _fin[land] = (padded, (1.9, Z_END), ((0.70, 0.62 * h0 / H2_), ((BIKE_BOX[0] + BIKE_BOX[2]) / 2, cy_end / H2_)))
    return _fin[land]


def shot_img(sh, u, W, H):
    if sh['k'] == 'fin':
        im, z, f = fin_params(W, H)
        e = smooth(min(1.0, u / 0.82))   # pull-back over the first 82% of the shot, then hold
        out = view(im, z[0] + (z[1] - z[0]) * e, f[0][0] + (f[1][0] - f[0][0]) * e, f[0][1] + (f[1][1] - f[0][1]) * e, W, H)
        return sharpen(out, 0.15 + 0.35 * e)
    im = load(sh['src'])
    e = move(u)
    z = sh['z'][0] + (sh['z'][1] - sh['z'][0]) * e
    z *= push(sh, u)
    fx = sh['f'][0][0] + (sh['f'][1][0] - sh['f'][0][0]) * e
    fy = sh['f'][0][1] + (sh['f'][1][1] - sh['f'][0][1]) * e
    rot = sh['rot'][0] + (sh['rot'][1] - sh['rot'][0]) * e
    out = sharpen(view(im, z, fx, fy, W, H, rot), 0.30)
    if sh.get('fade'):   # natural fade-up from black at the very start
        out = out * smooth(u * sh['d'] / sh['fade'])
    return out


_vig = {}


def finish(img, W, H):
    if (W, H) not in _vig:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        xx = (xx / W - 0.5) * 2; yy = (yy / H - 0.5) * 2
        _vig[(W, H)] = np.clip(1 - 0.16 * (xx ** 2 * 0.8 + yy ** 2) ** 1.1, 0, 1)[..., None]
    x = img / 255.0
    x = np.clip(x, 0, 1)
    x = x + 0.06 * (x - 0.5) * (1 - np.abs(2 * x - 1))      # gentle S-curve, keeps highlights and shadows honest
    x = x * _vig[(W, H)]
    return np.clip(x * 255 + 0.5, 0, 255).astype(np.uint8)


def render(frame, W, H):
    t = frame / FPS
    active = [s for s in SHOTS if s['t0'] <= t < s['t0'] + s['d']] or [SHOTS[-1]]
    if len(active) == 1:
        sh = active[0]
        img = shot_img(sh, (t - sh['t0']) / sh['d'], W, H)
    else:
        a, b = active[0], active[-1]
        k = smooth((t - b['t0']) / XF)
        img = shot_img(a, (t - a['t0']) / a['d'], W, H) * (1 - k) + shot_img(b, (t - b['t0']) / b['d'], W, H) * k
    return finish(img, W, H)


def encode(W, H, name):
    out = os.path.join(FILM, name)
    cmd = [FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', str(CRF), '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p',
           '-tune', 'film', '-g', '60', '-maxrate', '6M', '-bufsize', '9M', '-movflags', '+faststart', '-an', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(N):
        p.stdin.write(render(f, W, H).tobytes())
    p.stdin.close(); p.wait()
    print(name, os.path.getsize(out) // 1024, 'KB', N, 'frames', round(TOTAL, 2), 's')


def lite(src, out, scale):
    """720p / 30 fps H.264 for weaker phones and slow networks (small enough to buffer in a second or two)."""
    dst = os.path.join(FILM, out)
    subprocess.check_call([FFMPEG, '-y', '-loglevel', 'error', '-i', os.path.join(FILM, src), '-vf', f'scale={scale},fps=30', '-c:v', 'libx264', '-preset', 'slow',
                           '-crf', '27', '-profile:v', 'main', '-level', '4.0', '-pix_fmt', 'yuv420p', '-tune', 'film', '-g', '30', '-movflags', '+faststart', '-an', dst])
    print(out, os.path.getsize(dst) // 1024, 'KB')


def webm(src, out, scale):
    dst = os.path.join(FILM, out)
    subprocess.check_call([FFMPEG, '-y', '-loglevel', 'error', '-i', os.path.join(FILM, src), '-vf', f'scale={scale}', '-c:v', 'libvpx-vp9',
                           '-crf', '36', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-an', dst])
    print(out, os.path.getsize(dst) // 1024, 'KB')


def stills():
    for kind, (W, H) in (('p', (1440, 2560)), ('l', (2560, 1440))):
        img = render(N - 1, W, H)
        rgb = img[:, :, ::-1]
        stem = os.path.join(FILM, f'finale-{kind}')
        cv2.imwrite(stem + '.webp', img, [cv2.IMWRITE_WEBP_QUALITY, 90])
        Image.fromarray(rgb).save(stem + '.avif', quality=62, speed=4)
    # poster frames (first frame) for instant first paint
    for kind, (W, H) in (('ph', (1080, 1920)), ('lh', (1920, 1080))):
        cv2.imwrite(os.path.join(FILM, kind, '000.webp'), render(0, W, H), [cv2.IMWRITE_WEBP_QUALITY, 80])
    man = json.load(open(os.path.join(FILM, 'manifest.json')))
    man['shots'] = [{'s': s['k'], 'n': int(round(s['d'] / TOTAL * 91)), 'start': int(round(s['t0'] / TOTAL * 91))} for s in SHOTS]
    man['duration'] = round(TOTAL, 3)
    json.dump(man, open(os.path.join(FILM, 'manifest.json'), 'w'))


if __name__ == '__main__':
    only = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if only == 'preview':   # write each shot's first and last framing to look at
        out = sys.argv[2]
        for i, sh in enumerate(SHOTS[:-1]):
            for j, u in enumerate((0.0, 1.0)):
                cv2.imwrite(os.path.join(out, f's{i:02d}_{j}.jpg'), finish(shot_img(sh, u, 540, 960), 540, 960))
        sys.exit()
    encode(1080, 1920, 'film-p.mp4')
    encode(1920, 1080, 'film-l.mp4')
    lite('film-p.mp4', 'film-p-lite.mp4', '720:1280')
    lite('film-l.mp4', 'film-l-lite.mp4', '1280:720')
    webm('film-p.mp4', 'film-p.webm', '720:1280')
    webm('film-l.mp4', 'film-l.webm', '1280:720')
    stills()
