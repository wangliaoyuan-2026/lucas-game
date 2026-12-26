"""把白底的恐龙图抠成透明底，裁掉空白，存成 img/dino/*.webp
用法：.venv/bin/python tools/cut_dino.py 名字=原图.png ...   （需要 ffmpeg、cwebp）"""
import pathlib, subprocess, sys
import numpy as np
W = 1300; OUT = pathlib.Path(__file__).resolve().parent.parent / 'img/dino'

def flood(ok, seed):
    """从四条边和大片纯白处出发，沿着接近白色的地方扩散，得到真正的背景（身体里面的浅色不会被抠掉）"""
    bg = seed & ok; bg[0], bg[-1], bg[:, 0], bg[:, -1] = ok[0], ok[-1], ok[:, 0], ok[:, -1]
    def sweep(b, o):
        for i in range(1, len(b)): b[i] |= b[i - 1] & o[i]
        for i in range(len(b) - 2, -1, -1): b[i] |= b[i + 1] & o[i]
    while True:
        n = bg.sum(); sweep(bg, ok); sweep(bg.T, ok.T)
        if bg.sum() == n: return bg

def near(m, r=1):
    for _ in range(r):
        p = np.pad(m, 1); m = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return m

for a in (sys.argv[1:] if __name__ == "__main__" else []):
    name, src = a.split('=')
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'scale={W}:-2:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    im = np.frombuffer(raw, np.uint8).reshape(-1, W, 3).astype(float)
    dist = 255 - im.min(2)
    # 完全封闭的空隙（比如两腿之间）：纯白又够宽，也当成背景的起点
    seed = ~near(dist >= 9, 4); bg = flood(dist < 26, seed)
    edge = near(bg, 2) & ~bg
    al = np.where(bg, 0.0, 1.0); al[edge] = np.clip(dist[edge] / 110, 0, 1)
    rgb = np.where(al[..., None] > .02, (im - (1 - al[..., None]) * 253) / np.maximum(al[..., None], .02), 0).clip(0, 255)
    ys, xs = np.where(al > .1); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    o = np.dstack([rgb, al * 255]).astype(np.uint8)[y0:y1, x0:x1]
    tmp = OUT / f'{name}.png'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{o.shape[1]}x{o.shape[0]}', '-i', '-', str(tmp)], input=o.tobytes(), check=True)
    subprocess.run(['cwebp', '-quiet', '-q', '82', '-alpha_q', '90', '-m', '6', str(tmp), '-o', str(OUT / f'{name}.webp')], check=True); tmp.unlink()
    print(name, o.shape[1], o.shape[0], (OUT / f'{name}.webp').stat().st_size)
