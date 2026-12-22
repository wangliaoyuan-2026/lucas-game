// 可爱童声：题目朗读提前生成好，打包成 voice/pack-*.bin（很多小段 mp3 连在一起），voice/index.json 记录每段的位置
// 中文 = 云夏，英文 = Ana。生成工具在 tools/gen_voice.py；缺哪一段，整句退回系统朗读
(function () {
  const CACHE = 'lucas-voice';
  // ---------- 拆句：生成工具和游戏用同一套规则 ----------
  const MEASURE = /^[个辆只块元角点格张条朵支颗]/;
  const clean = (s) => s.replace(/−/g, '减').replace(/×/g, '乘').replace(/÷/g, '除以').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{20E3}\u{1F1E6}-\u{1F1FF}]/gu, '');
  const trim = (s) => s.replace(/^[\s，、。！？；：“”（）,.!?;:~～—…·]+|[\s，、。！？；：“”（）,.;:~～—…·]+$/g, '').trim();
  function chunks(text, lang) {
    if (lang === 'en') return [text.trim()].filter(Boolean).map((t) => 'en|' + t);
    const out = [];
    clean(text).split(/(?<=[。！？；：])/).forEach((sent) => {
      const q = /[？]\s*$/.test(sent) ? '？' : '';
      const parts = sent.split(/(\d+)/);
      parts.forEach((p, i) => {
        if (/^\d+$/.test(p)) {
          const next = (parts[i + 1] || '').trim();
          out.push('zh|' + (p === '2' && MEASURE.test(next) ? '两' : p));
        } else {
          const t = trim(p.replace(/([\u4e00-\u9fff]) +(?=[\u4e00-\u9fff])/g, '$1'));
          if (t) out.push('zh|' + t + (i === parts.length - 1 && q && !t.endsWith('？') ? q : ''));
        }
      });
    });
    return out;
  }

  // ---------- 下载（单独的缓存，不会因为游戏更新而重新下载） ----------
  let index = null, loading = null; const packs = {}, decoded = new Map();
  async function cached(url) {
    try {
      const c = await caches.open(CACHE);
      const hit = await c.match(url); if (hit) return hit;
      const r = await fetch(url); if (!r.ok) throw new Error(r.status);
      await c.put(url, r.clone());
      return r;
    } catch (e) { const r = await fetch(url); if (!r.ok) throw e; return r; }
  }
  function load() {
    if (loading) return loading;
    loading = (async () => {
      const idx = await (await fetch('voice/index.json')).json();
      index = idx;
      for (const p of idx.packs) packs[p.name] = await (await cached(`voice/${p.name}.bin?v=${p.v}`)).arrayBuffer();
      // 删掉旧版本的声音包
      try { const c = await caches.open(CACHE); const keep = idx.packs.map((p) => `${p.name}.bin?v=${p.v}`); for (const k of await c.keys()) if (!keep.some((x) => k.url.endsWith(x))) await c.delete(k); } catch (e) { }
    })().catch(() => { loading = null; });
    return loading;
  }
  const entry = (k) => { const e = index && index.clips[k]; return e && packs[index.packs[e[0]].name] ? e : null; };
  function decode(ac, k) {
    if (decoded.has(k)) return decoded.get(k);
    const e = entry(k), buf = packs[index.packs[e[0]].name].slice(e[1], e[1] + e[2]);
    const p = new Promise((ok, no) => ac.decodeAudioData(buf, ok, no));
    p.catch(() => decoded.delete(k));
    decoded.set(k, p); if (decoded.size > 150) decoded.delete(decoded.keys().next().value);
    return p;
  }

  // ---------- 播放 ----------
  let playing = [], tok = 0;
  function stop() { tok++; playing.forEach((s) => { try { s.stop(); } catch (e) { } }); playing = []; }
  // 能读就返回 Promise；有任何一段没有录音，返回 null（调用方改用系统朗读）
  function speak(ac, text, lang) {
    if (!ac || !index) return null;
    const ks = chunks(text, lang);
    if (!ks.length) return Promise.resolve();
    if (!ks.every(entry)) return null;
    const my = tok;
    return (async () => {
      const bufs = await Promise.race([Promise.all(ks.map((k) => decode(ac, k))), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
      if (my !== tok) return;
      let t = ac.currentTime + 0.03; const t0 = t;
      bufs.forEach((b, i) => {
        const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(t); playing.push(s);
        const num = /^zh\|(\d+|两)$/;
        t += b.duration + (num.test(ks[i]) || num.test(ks[i + 1] || '') ? 0.02 : 0.22);
      });
      // 不等 onended（iOS 会暂停声音系统），按长度计时，游戏不会卡住
      await new Promise((r) => setTimeout(r, (t - t0) * 1000));
    })().catch(() => { });
  }
  window.Voice = { load, speak, stop, chunks, get ready() { return !!index && Object.keys(packs).length === index.packs.length; }, has: (text, lang) => !!index && chunks(text, lang).every(entry) };
})();
