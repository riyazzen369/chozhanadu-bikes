"""v10 (phones only): a lighter, faster portrait film with zoom transitions from the left, the right and the centre.

Why: the v9 portrait cut was 1080x1920 at 60 fps with big sliding edges and heavy motion blur. That is a lot for a phone
decoder (and a 9.4 s wait). This cut is 720x1280 at 30 fps, about 6.7 s, and every change of bike is a zoom-through:

- the bike that is leaving punches in (zooms) and drifts a little away from the side the next one comes from;
- the next bike starts zoomed in and a little off to the left / right (or dead centre) and settles to its place;
- the two dissolve into each other while that happens, so there are no hard edges, which also encodes very small.

Landscape (web) is untouched: build_film_v9.py still makes film-l*. Same eight bikes and the same wide RC 200 finale.

    python scripts/build_film_v10.py preview OUT_DIR   # contact sheet
    python scripts/build_film_v10.py                   # -> public/film/film-p*.mp4, film-p.webm, finale-p.*, ph/000.webp
"""
import os, sys, subprocess
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_film_v9 as v9
import build_film_v7 as v7
from build_film_v7 import view, sharpen, smooth, finish, FILM

PFPS = 30
G = 0.65            # a new bike every G seconds
XT = 0.46           # zoom-through duration
XF = 0.50           # final dissolve into the RC 200 finale
FIN_D = 1.7
SHOTS = [dict(s) for s in v9.SHOTS]
for i, s in enumerate(SHOTS):
    s['t0'] = i * G
    s['L'] = G + XT + 0.35                  # the camera keeps pushing in a little after the next bike has taken over
T_FIN = (len(SHOTS) - 1) * G + XT + 0.12
TOTAL = T_FIN + FIN_D
N = int(round(TOTAL * PFPS))
DIR = {'left': -1.0, 'right': 1.0, 'centre': 0.0}


def ease(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def out_cubic(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 3


def cam(sh, t, W, H, zm=1.0):
    """the shot's own slow push-in, with an extra zoom multiplier for the transition"""
    im = v7.load(sh['src'])
    u = (t - sh['t0']) / sh['L']
    e = 0.75 * u + 0.25 * smooth(u) if u <= 1 else 1 + 0.75 * (u - 1)
    z = (sh['z'][0] + (sh['z'][1] - sh['z'][0]) * e) * zm
    fx = sh['f'][0][0] + (sh['f'][1][0] - sh['f'][0][0]) * e
    fy = sh['f'][0][1] + (sh['f'][1][1] - sh['f'][0][1]) * e
    rot = sh['rot'][0] + (sh['rot'][1] - sh['rot'][0]) * e
    return sharpen(view(im, z, fx, fy, W, H, rot), 0.26)


def shift(img, dx, W, H):
    if abs(dx) < 0.5:
        return img
    return cv2.warpAffine(img, np.float32([[1, 0, dx], [0, 1, 0]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def hblur(img, k):
    k = int(k) | 1
    return img if k < 3 else cv2.blur(img, (k, 1))


def portrait(t, W, H):
    k = max(i for i, s in enumerate(SHOTS) if s['t0'] <= t)
    cur = SHOTS[k]
    e = (t - cur['t0']) / XT
    if k == 0:                                           # opening: the first bike zooms out of the dark
        img = cam(cur, t, W, H, 1.0 + 0.30 * (1 - out_cubic(e)))
        return img * ease(e * 1.6)
    if e >= 1:
        return cam(cur, t, W, H)
    d = DIR[cur['side']]
    p = out_cubic(e)                                     # fast start, soft landing
    x = ease(e)
    spd = 4 * e * (1 - e)                                # peak speed mid-transition
    out_img = cam(SHOTS[k - 1], t, W, H, 1.0 + 0.24 * p)
    out_img = shift(out_img, -d * 0.07 * W * p, W, H)    # the old bike drifts away from where the new one comes from
    in_img = cam(cur, t, W, H, 1.0 + 0.34 * (1 - p))
    in_img = shift(in_img, d * 0.16 * W * (p - 1), W, H) # the new bike slides in from its side (or straight on for centre)
    if d:
        out_img = hblur(out_img, 1 + 12 * spd)
        in_img = hblur(in_img, 1 + 14 * spd)
    a = ease((e - 0.08) / 0.84)
    return out_img * (1 - a) + in_img * a


def render(frame, W, H):
    t = frame / PFPS
    base = portrait(t, W, H)
    if t >= T_FIN:
        u = (t - T_FIN) / FIN_D
        fin = v7.shot_img(dict(k='fin', d=FIN_D), u, W, H)
        k = smooth((t - T_FIN) / XF)
        base = base * (1 - k) + fin * k
    return finish(base, W, H)


def encode(W, H, name):
    out = os.path.join(FILM, name)
    cmd = [v7.FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(PFPS), '-i', '-',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-profile:v', 'main', '-level', '3.1', '-pix_fmt', 'yuv420p',
           '-tune', 'film', '-g', '30', '-maxrate', '3M', '-bufsize', '4M', '-movflags', '+faststart', '-an', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(N):
        p.stdin.write(render(f, W, H).tobytes())
    p.stdin.close(); p.wait()
    print(name, os.path.getsize(out) // 1024, 'KB', N, 'frames', round(TOTAL, 2), 's')


def stills():
    from PIL import Image
    W, H = 1440, 2560
    img = render(N - 1, W, H)
    stem = os.path.join(FILM, 'finale-p')
    cv2.imwrite(stem + '.webp', img, [cv2.IMWRITE_WEBP_QUALITY, 90])
    Image.fromarray(img[:, :, ::-1]).save(stem + '.avif', quality=62, speed=4)
    cv2.imwrite(os.path.join(FILM, 'ph', '000.webp'), render(0, 1080, 1920), [cv2.IMWRITE_WEBP_QUALITY, 80])
    # the first frame is black, so use a frame in which the first bike is already visible as the poster
    cv2.imwrite(os.path.join(FILM, 'ph', '000.webp'), render(int(0.45 * PFPS), 1080, 1920), [cv2.IMWRITE_WEBP_QUALITY, 80])


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'preview':
        out = sys.argv[2]
        W, H = 270, 480
        times = [0.2, 0.45, 0.7, 0.85, 1.0, 1.2, 1.5, 1.7, 2.0, 2.3, 2.6, 3.0, 3.4, 3.7, 4.0, 4.3, 4.6, T_FIN, T_FIN + 0.3, TOTAL - 0.05]
        tiles = [render(int(t * PFPS), W, H) for t in times]
        rows = [np.hstack(tiles[i:i + 10]) for i in range(0, len(tiles), 10)]
        cv2.imwrite(os.path.join(out, 'sheet_p10.jpg'), np.vstack(rows))
        print('total', round(TOTAL, 2), 's', N, 'frames')
        sys.exit()
    encode(720, 1280, 'film-p.mp4')
    # weaker phones / slow networks: same film, smaller still
    subprocess.check_call([v7.FFMPEG, '-y', '-loglevel', 'error', '-i', os.path.join(FILM, 'film-p.mp4'), '-vf', 'scale=540:960', '-c:v', 'libx264',
                           '-preset', 'slow', '-crf', '27', '-profile:v', 'main', '-level', '3.1', '-pix_fmt', 'yuv420p', '-tune', 'film', '-g', '30',
                           '-movflags', '+faststart', '-an', os.path.join(FILM, 'film-p-lite.mp4')])
    v7.webm('film-p.mp4', 'film-p.webm', '720:1280')
    stills()
    print('lite', os.path.getsize(os.path.join(FILM, 'film-p-lite.mp4')) // 1024, 'KB')
