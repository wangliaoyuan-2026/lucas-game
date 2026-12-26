"""给恐龙的图片和视频生成指纹表 content/dino-media.js（换了图片或视频后运行，release.py 也会自动运行）"""
import hashlib, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
M = {f.name: [hashlib.sha256(f.read_bytes()).hexdigest()[:10], f.stat().st_size] for f in sorted((R / 'img/dino').iterdir()) if f.suffix in ('.webp', '.mp4')}
(R / 'content/dino-media.js').write_text('// 由 tools/dino_media.py 自动生成，不要手改：文件名 → [指纹, 字节数]\nwindow.DINO_MEDIA = ' + json.dumps(M) + ';\n')
print(len(M), '个图片和视频', round(sum(x[1] for x in M.values()) / 1e6, 1), 'MB')
