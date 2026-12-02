"""Real-ESRGAN x2 (ONNX, CPU) upscale of the film source photos -> film/src_up/<name>.png"""
import sys, glob, os, numpy as np, onnxruntime as ort
from PIL import Image
s = ort.InferenceSession('/workspace/rideback-work/models/realesrgan-x2plus-fp16.onnx', providers=['CPUExecutionProvider'])
def up(path, out):
    im0 = Image.open(path).convert('RGB'); im0 = im0.crop((0, 0, im0.width // 2 * 2, im0.height // 2 * 2))
    im = np.asarray(im0).astype(np.float32) / 255.
    H, W, _ = im.shape; T = 256; P = 16; res = np.zeros((H * 2, W * 2, 3), np.float32)
    for y in range(0, H, T):
        for x in range(0, W, T):
            y0, x0 = max(y - P, 0), max(x - P, 0); y1, x1 = min(y + T + P, H), min(x + T + P, W)
            o = s.run(None, {'input': im[y0:y1, x0:x1].transpose(2, 0, 1)[None]})[0][0].transpose(1, 2, 0)
            oy, ox = (y - y0) * 2, (x - x0) * 2; h, w = min(T, H - y) * 2, min(T, W - x) * 2
            res[y * 2:y * 2 + h, x * 2:x * 2 + w] = o[oy:oy + h, ox:ox + w]
    Image.fromarray((np.clip(res, 0, 1) * 255 + .5).astype(np.uint8)).save(out, compress_level=1)
for k in sys.argv[1:]:
    f = glob.glob(f'film/src/{k}.*')[0]; up(f, f'film/src_up/{k}.png'); print('done', k, flush=True)
