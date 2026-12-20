"""Split a 4-view character sheet on a white background into transparent PNGs.

Usage: python3 split_sheet.py SHEET.png OUT_DIR NAME
Writes OUT_DIR/{front,side_left,back,front_left}.png, OUT_DIR/NAME.json (embeddable WebP data URIs)
and OUT_DIR/preview.png.
"""
import base64, io, json, sys
import cv2
import numpy as np
from PIL import Image

sheet, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
a = np.array(Image.open(sheet).convert('RGB'))
ink = a.min(axis=2) < 232
cols = ink.any(axis=0)
runs, s = [], None
for x, v in enumerate(cols):
    if v and s is None:
        s = x
    if not v and s is not None:
        runs.append((s, x)); s = None
if s is not None:
    runs.append((s, len(cols)))
runs = [r for r in runs if r[1] - r[0] > 20]
# merge runs separated by small gaps (e.g. a bow tip floating next to the body)
merged = []
for r in runs:
    if merged and r[0] - merged[-1][1] < 25:
        merged[-1] = (merged[-1][0], r[1])
    else:
        merged.append(r)
# keep the 4 widest
MON = '--mon' in sys.argv  # monster sheet: 3 views (front, side facing left, back), square sprite
N = 3 if MON else 4
merged = sorted(sorted(merged, key=lambda r: r[1] - r[0])[-N:])
if len(merged) < N:  # figures nearly touch: cut at the emptiest columns near the expected gaps
    cnt = ink.sum(axis=0); W = len(cnt); cuts = [0]
    for k in range(1, N):
        lo, hi = int(W * k / N - W / 8), int(W * k / N + W / 8)
        cuts.append(lo + int(np.argmin(cnt[lo:hi])))
    cuts.append(W)
    merged = []
    for x0, x1 in zip(cuts, cuts[1:]):
        xs = np.where(cnt[x0:x1] > 0)[0]
        merged.append((x0 + xs.min(), x0 + xs.max() + 1))
print('figures:', merged)
assert len(merged) == N, merged
names = ['front', 'side_left', 'back', 'front_left'][:N]
data, crops = {}, []
for k, (x0, x1) in zip(names, merged):
    x0, x1 = max(0, x0 - 12), min(a.shape[1], x1 + 12)
    c = a[:, x0:x1].copy()
    bg = (c.min(axis=2) >= 232).astype(np.uint8) * 255
    h, w = bg.shape
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for px, py in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if bg[py, px] == 255:
            cv2.floodFill(bg, mask, (px, py), 128)
    alpha = np.where(bg == 128, 0, 255).astype(np.uint8)
    if '--holes' in sys.argv:  # clear big enclosed white areas (e.g. between a bow and its string)
        white = ((c.min(axis=2) >= 244) & (bg != 128)).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(white, 8)
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] > 1500:
                alpha[lab == i] = 0
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    rgba = np.dstack([c, alpha])
    ys, xs = np.where(alpha > 10)
    rgba = rgba[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
    im = Image.fromarray(rgba)
    im.save(f'{out}/{k}.png')
    crops.append(im)
    CW, CH = (384, 384) if MON else (256, 512)
    sc = min((CW - 16) / im.width, (CH - 12) / im.height)
    sm = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    cv_ = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    cv_.paste(sm, ((CW - sm.width) // 2, CH - 4 - sm.height), sm)
    b = io.BytesIO(); cv_.save(b, 'WEBP', quality=88, method=6)
    key = {'side_left': 'side', 'front_left': 'q'}.get(k, k)
    data[key] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
json.dump(data, open(f'{out}/{name}.json', 'w'))
W = sum(i.width for i in crops) + 40
pv = Image.new('RGB', (W, max(i.height for i in crops)), (90, 140, 90)); x = 0
for im in crops:
    pv.paste(im, (x, 0), im); x += im.width + 10
pv.thumbnail((1400, 600)); pv.save(f'{out}/preview.png')
