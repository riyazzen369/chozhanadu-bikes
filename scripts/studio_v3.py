"""Clean RC 200 studio still at exact frame aspect (p 1440x2560, l 2560x1440) for the original film's finale.
Uses build_film2's refined BiRefNet cut-out (plates blurred) + studio floor, contact shadow and reflection.
Bike sits centred inside the same safe box the site uses, so the end frame is fully visible 360px..desktop."""
import sys, numpy as np, cv2
import build_film2 as b
out = sys.argv[1]
for kind, (W, H) in (("p", (1440, 2560)), ("l", (2560, 1440))):
    S = b.load("H_rc200")
    s, tx, ty = b.placement(S, kind, W, H, 1.0, 0.0)
    a = b.warp(S["a"], s, tx, ty, W, H)[..., None]
    fg = b.grade_bike(b.warp(S["fg"], s, tx, ty, W, H))
    bx0, by0, bx1, by1 = S["bbox"]
    bottom = by1 * s + ty; left = bx0 * s + tx; right = bx1 * s + tx; bwp = right - left
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    bg = b.studio_bg(W, H, bottom)
    Mr = np.array([[s, 0, tx], [0, -s, 2 * bottom - ty]], np.float32)
    ra = cv2.warpAffine(S["a"], Mr, (W, H), flags=cv2.INTER_LINEAR)
    rf = cv2.warpAffine(S["fg"], Mr, (W, H), flags=cv2.INTER_LINEAR)
    fade = np.clip(1 - (yy - bottom) / (0.22 * H), 0, 1) * (yy > bottom)
    ra = cv2.GaussianBlur(ra * fade, (0, 0), 4)[..., None] * 0.32
    bg = bg * (1 - ra) + cv2.GaussianBlur(rf, (0, 0), 4) * 0.55 * ra
    (c1x, c1y), (c2x, c2y) = [(px * s + tx, py * s + ty) for px, py in S["contacts"]]
    slope = (c2y - c1y) / ((c2x - c1x) or 1.0); line_y = c1y + (xx - c1x) * slope + H * 0.002
    mid = (c1x + c2x) / 2; half = abs(c2x - c1x) / 2 + bwp * 0.08
    sh_el = np.exp(-((yy - line_y) / (H * 0.009)) ** 2) * np.exp(-(((xx - mid) / half) ** 2) ** 2)
    sh_wide = np.exp(-((yy - line_y) / (H * 0.03)) ** 2) * np.exp(-((xx - mid) / (half * 1.25)) ** 2)
    bg = bg * (1 - (0.75 * sh_el + 0.35 * sh_wide))[..., None]
    v = np.clip(bg * (1 - a) + fg * a, 0, 1)
    cv2.imwrite(f"{out}_{kind}.png", (v[:, :, ::-1] * 255 + 0.5).astype(np.uint8))
    print(kind, W, H)
