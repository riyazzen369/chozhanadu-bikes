"""Plate-blurred, text-masked Real-ESRGAN x2 masters of the R15 / Duke / MT-15 photos for tight cinematic crops."""
import sys, numpy as np, cv2
sys.path.insert(0, 'v2'); import build_film2 as b
for n, k in (('D_r15', 'r15'), ('F_duke250', 'duke'), ('B_mt15', 'mt15')):
    im = cv2.imread(f'up4/{n}.png')[:, :, ::-1].astype(np.float32) / 255.
    s = im.shape[1] / 1440
    for bx in b.PLATES.get(n, []): b.blur_box(im, tuple(int(v * s) for v in bx))
    t = b.TEXT_TOP.get(n)
    if t:  # Instagram caption band: heavy blur + darken, feathered into the photo
        H = im.shape[0]; yt = int(t * H); f = int(0.06 * H)
        soft = cv2.GaussianBlur(cv2.resize(im, (im.shape[1] // 8, H // 8)), (0, 0), 6); soft = cv2.resize(soft, (im.shape[1], H)) * 0.35
        yy = np.arange(H, dtype=np.float32)[:, None, None]; m = np.clip((yt + f - yy) / f, 0, 1)
        im = im * (1 - m) + soft * m
    cv2.imwrite(f'film/src_up/{k}.png', (np.clip(im, 0, 1)[:, :, ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
    print('prep', k, im.shape, flush=True)
