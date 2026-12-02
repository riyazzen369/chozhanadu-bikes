"""Real-ESRGAN x2 masters (up4/<name>.png, 2160px) -> site photos <name>-{600,1080,1600,2160}.{webp,avif}; og.jpg 2400x1260."""
import glob, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
OUT = '/workspace/chozhanadu-bikes/public/images/bikes'
def enc(path):
    n = os.path.basename(path)[:-4]
    im = Image.open(path).convert('RGB')
    if n == 'og':
        im.save('/workspace/chozhanadu-bikes/public/og.jpg', quality=88, optimize=True, progressive=True); return n
    for w in (600, 1080, 1600, 2160):
        r = im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(f'{OUT}/{n}-{w}.webp', quality=82 if w <= 1080 else 78, method=5)
        r.save(f'{OUT}/{n}-{w}.avif', quality=60 if w <= 1080 else 55, speed=6)
    return n
if __name__ == '__main__':
    files = [f for f in glob.glob('up4/*.png') if not os.path.basename(f)[0].isupper()]
    with ProcessPoolExecutor(int(sys.argv[1]) if len(sys.argv) > 1 else 4) as ex:
        for n in ex.map(enc, files): print('enc', n, flush=True)
