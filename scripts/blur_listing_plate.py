"""Blur the legible front number plate in the Interceptor 650 listing photo #2 (all sizes, AVIF + WebP), in place.

Idempotent enough: blurring an already-blurred region again changes nothing visible. Box is a fraction of the photo.
    python scripts/blur_listing_plate.py
"""
import os, cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'public', 'images', 'bikes')
BOX = (0.632, 0.306, 0.736, 0.412)


def blur(im):
    h, w = im.shape[:2]
    a, b, c, d = int(BOX[0] * w), int(BOX[1] * h), int(BOX[2] * w), int(BOX[3] * h)
    roi = im[b:d, a:c].astype(np.float32)
    k = max(2, w // 160)
    soft = cv2.GaussianBlur(cv2.resize(roi, None, fx=0.12, fy=0.12, interpolation=cv2.INTER_AREA), (0, 0), 2.2)
    soft = cv2.resize(soft, (c - a, d - b), interpolation=cv2.INTER_CUBIC)
    m = np.zeros((d - b, c - a), np.float32); m[k:-k, k:-k] = 1
    m = cv2.GaussianBlur(m, (0, 0), max(1.5, w / 300))[..., None]
    im[b:d, a:c] = np.clip(roi * (1 - m) + soft * m, 0, 255).astype(np.uint8)
    return im


for w in (600, 1080, 1600, 2160):
    stem = os.path.join(D, f're-interceptor-650-2022-2-{w}')
    im = cv2.imread(stem + '.webp', cv2.IMREAD_COLOR)
    im = blur(im)
    cv2.imwrite(stem + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88])
    Image.fromarray(im[:, :, ::-1]).save(stem + '.avif', quality=60, speed=4)
    print(w, 'ok', os.path.getsize(stem + '.webp') // 1024, 'KB webp', os.path.getsize(stem + '.avif') // 1024, 'KB avif')
