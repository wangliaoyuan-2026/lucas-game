"""生成朗读声音包：voice/pack-*.bin + voice/index.json
用法：.venv/bin/python tools/gen_voice.py   （需要 node、ffmpeg、edge-tts）
已生成过的小段存在 private/voice-cache，改了内容再跑只会补新的。"""
import asyncio, hashlib, json, pathlib, re, subprocess
import edge_tts
ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / 'private/voice-cache'; CACHE.mkdir(parents=True, exist_ok=True)
VOICES = {'zh': ('zh-CN-YunxiaNeural', '-4%'), 'en': ('en-US-AnaNeural', '-12%')}
# 容易读错的古诗字：换成同音字给机器读（屏幕上的字不变）
FIX = {'鹿柴': '鹿寨', '返景入深林': '返影入深林', '曲项向天歌': '屈项向天歌'}
items = json.loads(subprocess.run(['node', str(ROOT / 'tools/collect_speech.js')], capture_output=True, text=True, check=True).stdout)

def path(key):
    return CACHE / (hashlib.md5((key + str(VOICES[key[:2]]) + 'trim2').encode()).hexdigest() + '.mp3')

async def one(key, sem):
    out = path(key)
    if out.exists() and out.stat().st_size > 300: return True
    lang, text = key.split('|', 1); voice, rate = VOICES[lang]
    if key == 'zh|0': text = '零'
    for a, b in FIX.items(): text = text.replace(a, b)
    if lang == 'en' and re.fullmatch(r'[A-Za-z]', text): text = text.upper() + '.'
    async with sem:
        for n in range(5):
            try:
                raw = out.with_suffix('.raw')  # 保留原始文件，以后只改裁剪参数时不用重新下载
                if not raw.exists() or raw.stat().st_size < 1000: await asyncio.wait_for(edge_tts.Communicate(text, voice, rate=rate).save(str(raw)), 30)
                # 去掉头尾静音，压小（22k 单声道 32kbps）
                p = await asyncio.create_subprocess_exec('ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af',
                    'silenceremove=start_periods=1:start_threshold=-58dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-58dB:start_silence=0.06,areverse,volume=2dB',
                    '-ac', '1', '-ar', '22050', '-b:a', '32k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', str(out))
                await p.wait()
                if out.exists() and out.stat().st_size > 300: return True
            except Exception as e:
                err = e
            await asyncio.sleep(1.5 * (n + 1))
    print('失败', key, flush=True); return False

async def main():
    sem = asyncio.Semaphore(16); done = 0
    print('共', len(items), '段', flush=True)
    for i in range(0, len(items), 200):
        r = await asyncio.gather(*(one(x['key'], sem) for x in items[i:i + 200])); done += sum(r); print(done, flush=True)
    packs, clips = [], {}
    for n, name in enumerate(['core', 'hanzi', 'english', 'poem']):
        buf = bytearray()
        for x in items:
            f = path(x['key'])
            if x['pack'] != name or not f.exists(): continue
            b = f.read_bytes(); clips[x['key']] = [n, len(buf), len(b)]; buf += b
        (ROOT / f'voice/pack-{name}.bin').write_bytes(buf)
        packs.append({'name': f'pack-{name}', 'v': hashlib.md5(buf).hexdigest()[:8]}); print(name, round(len(buf) / 1e6, 2), 'MB', flush=True)
    (ROOT / 'voice/index.json').write_text(json.dumps({'packs': packs, 'clips': clips}, ensure_ascii=False, separators=(',', ':')))
    print('完成', len(clips), '/', len(items), flush=True)
asyncio.run(main())
