"""Bakes the 91 film frames into one hardware-decodable H.264 video per orientation.

Why: decoding 91 separate stills in JavaScript can never be fluid on a phone; a <video> is decoded by the phone's
video hardware. The playback easing (same curve as home.ts) and 60 fps motion are baked in: each output frame is a
linear blend of the two neighbouring source frames at the eased fractional position.

    python scripts/build_film_video.py            # -> public/film/film-p.mp4 (1080x1920) and film-l.mp4 (1920x1080)
Needs ffmpeg on PATH (or imageio-ffmpeg) and numpy + opencv.
"""
import glob, os, subprocess, sys, shutil
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = os.path.join(ROOT, 'public', 'film')
DUR = 5.2          # seconds, same as the old autoplay
FPS = 60
CRF = int(os.environ.get('CRF', '21'))
FFMPEG = shutil.which('ffmpeg')
if not FFMPEG:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def ease(t):  # identical to easeIO in src/pages/home.ts
    return (4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2) * 0.82 + t * 0.18


def build(src_dir, out_name, w, h):
    files = sorted(glob.glob(os.path.join(FILM, src_dir, '*.webp')))
    frames = [cv2.imread(f, cv2.IMREAD_COLOR).astype(np.float32) for f in files]
    assert frames and frames[0].shape[:2] == (h, w), (src_dir, frames[0].shape)
    n = len(frames)
    total = int(round(DUR * FPS))
    out = os.path.join(FILM, out_name)
    cmd = [FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', str(CRF), '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p',
           '-tune', 'film', '-movflags', '+faststart', '-an', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for k in range(total):
        f = ease(k / (total - 1)) * (n - 1)
        a = int(np.floor(f)); b = min(n - 1, a + 1); m = f - a
        img = frames[a] if m < 1e-3 else frames[a] * (1 - m) + frames[b] * m
        p.stdin.write(np.clip(img + 0.5, 0, 255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
    print(out_name, os.path.getsize(out) // 1024, 'KB', total, 'frames')


def webm(src, out, scale):
    """Smaller VP9 fallback for browsers without H.264 (some Linux Chromium builds, test runners)."""
    dst = os.path.join(FILM, out)
    subprocess.check_call([FFMPEG, '-y', '-loglevel', 'error', '-i', os.path.join(FILM, src), '-vf', f'scale={scale}', '-c:v', 'libvpx-vp9',
                           '-crf', '36', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-an', dst])
    print(out, os.path.getsize(dst) // 1024, 'KB')


if __name__ == '__main__':
    if 'webm' not in sys.argv:
        build('ph', 'film-p.mp4', 1080, 1920)
        build('lh', 'film-l.mp4', 1920, 1080)
    webm('film-p.mp4', 'film-p.webm', '720:1280')
    webm('film-l.mp4', 'film-l.webm', '1280:720')
