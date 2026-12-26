"""把纯色底（白、粉、蓝都行）的海洋动物图抠成透明底，裁掉空白，存成 img/dino/*.webp
用法：.venv/bin/python tools/cut_sea.py 名字=原图.png ...   （需要 ffmpeg、cwebp）
图上有白色花纹被误抠时，加 @左,上,右,下（百分比），这块里面不挖洞：clown=原图.png@22,18,78,64
白色的动物放在粉底、蓝底上时，加 !12（数字越小，越浅的颜色也会留下）：puffin=原图.png!12"""
import pathlib, subprocess, sys
import numpy as np
from cut_dino import flood, near, OUT, W

for a in sys.argv[1:]:
    name, src = a.split('='); src, _, low = src.partition('!'); src, _, box = src.partition('@')
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'scale={W}:-2:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    im = np.frombuffer(raw, np.uint8).reshape(-1, W, 3).astype(float); H = len(im)
    # 底色不完全均匀：用四条边上的颜色拟合出每个位置的底色
    yy, xx = np.mgrid[0:H, 0:W]; f = lambda y, x: np.stack([np.ones_like(x, float), x / W, y / H, (x / W) ** 2, (y / H) ** 2, x * y / W / H], -1)
    e = np.zeros((H, W), bool); e[:8] = e[-8:] = True; e[:, :8] = e[:, -8:] = True
    A, B = f(yy[e], xx[e]), im[e]
    for _ in range(4):
        k = np.linalg.lstsq(A, B, rcond=None)[0]; r = np.abs(A @ k - B).max(1); ok = r < max(6, np.percentile(r, 80)); A, B = A[ok], B[ok]
    base = (f(yy, xx) @ k).clip(0, 255); white = base.mean() > 235
    dist = np.abs(im - base).max(2); lo, full = (26, 110) if white else (30, 120)
    if low: lo = float(low); full = lo * 3
    seed = ~near(dist >= (lo * .7 if low else 9 if white else 16), 4)
    if box: l, t, r, b = map(float, box.split(',')); seed[int(H * t / 100):int(H * b / 100), int(W * l / 100):int(W * r / 100)] = False
    bg = flood(dist < lo, seed)
    pink = base[..., 0].mean() > base[..., 2].mean()
    if not white and pink:   # 粉色底上的影子也是粉的，一起去掉
        c = np.minimum(im[..., 0], im[..., 2]) - im[..., 1]; bg |= (c > .22 * im.max(2)) & (yy > H * .5)
    edge = near(bg, 3) & ~bg
    al = np.where(bg, 0.0, 1.0); al[edge] = np.clip(dist[edge] / full, 0, 1)
    rgb = np.where(al[..., None] > .02, (im - (1 - al[..., None]) * base) / np.maximum(al[..., None], .02), 0).clip(0, 255)
    if not white:   # 边上还沾着一点底色：去掉
        s = near(bg, 5) & ~bg; r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        if pink: c = np.minimum(r, b); m = s & (c > g + 8); d = (c - g) * .9; r[m] -= d[m]; b[m] -= d[m]
        else: m = s & (b > np.maximum(r, g) + 8); b[m] = np.maximum(r, g)[m] + 4
    # 去掉离得很远的小碎点
    keep = al > .1; ys, xs = np.where(keep & near(near(al > .6, 1) & keep, 1)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    o = np.dstack([rgb, al * 255]).astype(np.uint8)[y0:y1, x0:x1]; tmp = OUT / f'{name}.png'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{o.shape[1]}x{o.shape[0]}', '-i', '-', str(tmp)], input=o.tobytes(), check=True)
    subprocess.run(['cwebp', '-quiet', '-q', '82', '-alpha_q', '90', '-m', '6', str(tmp), '-o', str(OUT / f'{name}.webp')], check=True); tmp.unlink()
    print(name, o.shape[1], o.shape[0], (OUT / f'{name}.webp').stat().st_size)
