"""Real-ESRGAN x2plus (ONNX fp16, CPU) — process pool, 2 ORT threads per worker. args: in1 out1 in2 out2 ..."""
import sys, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
_s = None
def sess():
    global _s
    if _s is None:
        import onnxruntime as ort
        o = ort.SessionOptions(); o.intra_op_num_threads = 2; o.inter_op_num_threads = 1
        _s = ort.InferenceSession('/workspace/rideback-work/models/realesrgan-x2plus-fp16.onnx', o, providers=['CPUExecutionProvider'])
    return _s
def up(job):
    path, out = job
    if os.path.exists(out): return out
    s = sess()
    im0 = Image.open(path).convert('RGB'); im0 = im0.crop((0, 0, im0.width // 2 * 2, im0.height // 2 * 2))
    im = np.asarray(im0).astype(np.float32) / 255.
    H, W, _ = im.shape; T = 256; P = 16; res = np.zeros((H * 2, W * 2, 3), np.float32)
    for y in range(0, H, T):
        for x in range(0, W, T):
            y0, x0 = max(y - P, 0), max(x - P, 0); y1, x1 = min(y + T + P, H), min(x + T + P, W)
            o = s.run(None, {'input': im[y0:y1, x0:x1].transpose(2, 0, 1)[None]})[0][0].transpose(1, 2, 0)
            oy, ox = (y - y0) * 2, (x - x0) * 2; h, w = min(T, H - y) * 2, min(T, W - x) * 2
            res[y * 2:y * 2 + h, x * 2:x * 2 + w] = o[oy:oy + h, ox:ox + w]
    Image.fromarray((np.clip(res, 0, 1) * 255 + .5).astype(np.uint8)).save(out + '.tmp.png', compress_level=1)
    os.replace(out + '.tmp.png', out)
    return out
if __name__ == '__main__':
    a = sys.argv[1:]; jobs = list(zip(a[::2], a[1::2]))
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(up, jobs): print('done', r, flush=True)
