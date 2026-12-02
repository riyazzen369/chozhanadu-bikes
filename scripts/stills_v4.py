"""Clean, centred stills (p 1440x2560, l 2560x1440) of extra client bikes for the home film v4.
BiRefNet cut-out (plates blurred, Instagram text removed from the backdrop) over a soft, darkened
depth-of-field plate of its own photo + contact shadow. Uses Real-ESRGAN x2 sources from ../up4 when present."""
import os, sys, shutil, numpy as np, cv2
NAMES = sys.argv[1:] or ["D_r15", "F_duke250", "E_ns200"]
here = os.path.dirname(os.path.abspath(__file__))
up = os.path.join(here, "..", "up4"); work = os.path.join(here, "up_work")
os.makedirs(f"{work}/src", exist_ok=True); os.makedirs(f"{work}/masks", exist_ok=True)
import build_film2 as b
b.smoke = lambda W, H, gt: np.zeros((H, W), np.float32)
scale = {}
for n in NAMES:
    m = cv2.imread(f"{here}/masks/{n}.{b.M}.png", cv2.IMREAD_GRAYSCALE)
    if os.path.exists(f"{up}/{n}.png"):
        im = cv2.imread(f"{up}/{n}.png"); k = im.shape[1] / m.shape[1]
        cv2.imwrite(f"{work}/src/{n}.jpg", im, [cv2.IMWRITE_JPEG_QUALITY, 98])
        m = cv2.resize(m, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC)
    else:
        shutil.copy(f"{here}/src/{n}.jpg", f"{work}/src/{n}.jpg"); k = 1.0
    cv2.imwrite(f"{work}/masks/{n}.{b.M}.png", m)
    b.PLATES[n] = [tuple(int(v * k) for v in bx) for bx in b.PLATES.get(n, [])]
    scale[n] = k
os.chdir(work)
out = os.path.join(here, "..", "film", "src")
for n in NAMES:
    for kind, (W, H) in (("p", (1440, 2560)), ("l", (2560, 1440))):
        sh = dict(s=n, z=(1.0, 1.0), dx=(0.0, 0.0), ex=(1, 1), sweep=(-9, -9))
        v = np.clip(b.shot_frame(sh, 1.0, W, H, 0.0, kind), 0, 1)
        cv2.imwrite(f"{out}/v4_{n}_{kind}.png", (v[:, :, ::-1] * 255 + 0.5).astype(np.uint8))
    print("still", n, "x%.1f" % scale[n], flush=True)
