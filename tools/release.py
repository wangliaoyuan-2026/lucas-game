"""发布前运行：python3 tools/release.py 2.1.1
统一改版本号，并把每个文件的指纹写进 sw.js（设备更新时会核对，防止新旧文件混装）"""
import hashlib, json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent; v = sys.argv[1]
assert re.fullmatch(r"\d+\.\d+\.\d+", v)
subprocess.run([sys.executable, str(R / "tools/dino_media.py")], check=True)
a = R / "js/app.js"; s, n = re.subn(r"const VERSION = 'v[\d.]+'", f"const VERSION = 'v{v}'", a.read_text()); assert n == 1; a.write_text(s)
p = R / "sw.js"; s, n = re.subn(r"const VERSION = 'lucas-v[\d.]+'", f"const VERSION = 'lucas-v{v}'", p.read_text()); assert n == 1
files = re.findall(r"'([^']+)'", re.search(r"const FILES = \[(.*?)\];", s, re.S).group(1))
H = {f: hashlib.sha256((R / f).read_bytes()).hexdigest()[:16] for f in files if f != "./"}
s, n = re.subn(r"const HASH = \{.*?\};", lambda m: "const HASH = " + json.dumps(H) + ";", s); assert n == 1; p.write_text(s)
print("v" + v, len(H), "个文件")
