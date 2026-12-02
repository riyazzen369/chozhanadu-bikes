"""v6 finale: re-renders the last RC 200 frames (portrait) so the bike ends larger and centred, and
renders full-resolution finale stills (the film swaps to them once it lands, so the final picture is crisp).

Needs only film-src/ (no Real-ESRGAN masters): the frames before idx FROM are kept exactly as in v5.
Run from a working dir laid out like film-src/ (film/src/s1-s5.jpg + s6_studio_v3_{p,l}.png):

    cd <workdir> && python <repo>/scripts/build_finale_v6.py <outdir> <repo>/public/film/manifest.json

Writes <outdir>/{p,ph}/NNN.{avif,webp} for idx >= FROM, <outdir>/finale-{p,l}.{avif,webp} and manifest.json.
"""
import json, os, sys
import cv2, numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
MANIFEST = sys.argv[2]
sys.argv = [sys.argv[0], OUT]  # build_film_v5 reads argv[1] at import
sys.path.insert(0, HERE)
import build_film_v5 as v5  # noqa: E402

FROM = 70                  # frames before this are the baked mt15->s6 crossfade; keep them
Z_END = 1.14               # portrait: bike spans ~72% of the frame width at the end
BIKE_Y = 0.56              # portrait: bike centre sits at 56% of the frame height at the end
PAD = 0.16                 # extra dark floor added below the portrait still (fraction of height)
BIKE_BOX = (0.19, 0.527, 0.82, 0.80)   # bike bbox in the 1440x2560 still (x0,y0,x1,y1; measured)
HD = {'p': (1440, 2560), 'l': (2560, 1440)}

s6 = next(s for s in v5.SHOTS if s['s'] == 's6')
OLD = dict(z=s6['z'], f=s6['f'])

# ---- padded portrait source: replicate the (near-black) floor downwards so the bike can sit higher ----
src = cv2.imread(v5.SRC['s6'], cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float32) / 255.
h0, w0 = src.shape[:2]
pad = int(h0 * PAD)
padded = cv2.copyMakeBorder(src, 0, pad, 0, 0, cv2.BORDER_REPLICATE)
band = padded[h0 - 40:]
padded[h0 - 40:] = cv2.GaussianBlur(band, (0, 0), 9)  # hide the seam
v5._cache['s6'] = padded
H2 = h0 + pad
bx = (BIKE_BOX[0] + BIKE_BOX[2]) / 2
by = (BIKE_BOX[1] + BIKE_BOX[3]) / 2 * h0
ch_end = h0 / Z_END                                   # window height (source px) at the end
cy_end = by - (BIKE_Y - 0.5) * ch_end
P_PARAMS = dict(z=(OLD['z'][0], Z_END), f=((OLD['f'][0][0], OLD['f'][0][1] * h0 / H2), (bx, cy_end / H2)))


def use(kind):
    s6.update(P_PARAMS if kind == 'p' else OLD)


def sharpen(img, amount):
    blur = cv2.GaussianBlur(img, (0, 0), 1.3)
    return np.clip(img + (img - blur) * amount, 0, 1)


_shot_frame = v5.shot_frame


def shot_frame(sh, t, W, H, gt):
    v = _shot_frame(sh, t, W, H, gt)
    if sh['s'] == 's6' and H > W:
        v = sharpen(v, 0.15 + 0.35 * v5.ease(t))
    return v


v5.shot_frame = shot_frame


def save(img, stem, q_avif, q_webp):
    cv2.imwrite(stem + '.webp', img[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, q_webp])
    Image.fromarray(img).save(stem + '.avif', quality=q_avif, speed=4)


def main():
    use('p')
    last = None
    for kind, (W, H), d, qa, qw in (('p', (720, 1280), 'p', 52, 76), ('P', (1080, 1920), 'ph', 56, 80)):
        os.makedirs(f'{OUT}/{d}', exist_ok=True)
        for i in range(FROM, v5.TOTAL):
            img = v5.render(i, W, H)
            save(img, f'{OUT}/{d}/{i:03d}', qa, qw)
            last = img
    # safe box for the new portrait composition (bright pixels of the last frame, + margin)
    g = cv2.cvtColor(last, cv2.COLOR_RGB2GRAY)
    ys, xs = np.where(g > 60)
    hh, ww = g.shape
    m = 0.03
    safe_p = dict(x0=round(max(0, xs.min() / ww - m), 3), x1=round(min(1, xs.max() / ww + m), 3),
                  y0=round(max(0, ys.min() / hh - m), 3), y1=round(min(1, ys.max() / hh + m), 3))
    # full-resolution finale stills (same composition as the last frame, rendered at the larger size)
    for k in ('p', 'l'):
        use(k)
        W, H = HD[k]
        img = v5.render(v5.TOTAL - 1, W, H)
        save(img, f'{OUT}/finale-{k}', 62, 90)
    man = json.load(open(MANIFEST))
    man['safe']['p'] = safe_p
    man['finale'] = {k: {'w': HD[k][0], 'h': HD[k][1]} for k in HD}
    json.dump(man, open(f'{OUT}/manifest.json', 'w'))
    print('safe.p', safe_p, 'cy_end', round(cy_end / H2, 3))


if __name__ == '__main__':
    main()
