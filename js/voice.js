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
  // 分成很多小包：下好一包就能用一包；断网自动重试，下次打开接着下
  let index = null, loading = null, failing = false; const packs = {}, decoded = new Map(), urgent = new Set(), flight = {}; let first = '', gaveUp = 0, held = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function grab(url, ms) {
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), ms);
    try { const r = await fetch(url, { signal: ab.signal }); if (!r.ok) throw new Error(r.status); return await r.arrayBuffer(); } finally { clearTimeout(t); }
  }
  async function getPack(p) {
    const url = `voice/${p.name}.bin?v=${p.v}`; let c = null;
    try { c = await caches.open(CACHE); const hit = await c.match(url); if (hit) { const b = await hit.arrayBuffer(); if (b.byteLength === p.n) return b; } } catch (e) { }
    const b = await grab(url, 60000); if (b.byteLength !== p.n) throw new Error('size');
    try { if (c) await c.put(url, new Response(b.slice(0))); } catch (e) { }
    return b;
  }
  // 同一包只下一次：排队下载和“马上要读”的下载共用
  const take = (p) => packs[p.name] ? Promise.resolve() : flight[p.name] || (flight[p.name] = getPack(p).then((b) => { packs[p.name] = b; }).finally(() => { delete flight[p.name]; }));
  function load() {
    if (loading) return loading;
    loading = (async () => {
      for (let n = 1; !index; n++) { try { index = JSON.parse(new TextDecoder().decode(await grab('voice/index.json', 30000))); failing = false; } catch (e) { failing = true; await sleep(Math.min(30000, 2000 * n)); } }
      const todo = index.packs.slice();
      const worker = async () => {
        let bad = 0;
        while (todo.length) {
          let i = todo.findIndex((p) => urgent.has(p.name)); if (i < 0) { if (held) { await sleep(400); continue; } i = todo.findIndex((p) => first && p.name.startsWith(first)); }   // 正要读的先下，然后是正在玩的那一类
          const p = todo.splice(Math.max(0, i), 1)[0];
          try { await take(p); bad = 0; failing = false; } catch (e) { todo.push(p); failing = true; await sleep(Math.min(20000, 1500 * ++bad)); }
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      // 删掉旧版本的声音包
      try { const c = await caches.open(CACHE); const keep = index.packs.map((p) => `${p.name}.bin?v=${p.v}`); for (const k of await c.keys()) if (!keep.some((x) => k.url.endsWith(x))) await c.delete(k); } catch (e) { }
    })();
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
    if (!ks.every(entry)) { ks.forEach((k) => { const e = index.clips[k]; if (e && !entry(k)) urgent.add(index.packs[e[0]].name); }); return null; }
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
  // 这句有童声、只是还没下好：马上下，最多等 ms 毫秒；等不到再用系统朗读（等不到之后的 20 秒内不再等）
  function wait(text, lang, ms = 6000) {
    if (Date.now() - gaveUp < 20000 || navigator.onLine === false) return null;
    if (index) {
      const ks = chunks(text, lang); if (!ks.length || !ks.every((k) => index.clips[k])) return null;
      const need = [...new Set(ks.map((k) => index.clips[k][0]))].map((i) => index.packs[i]).filter((p) => !packs[p.name]); if (!need.length) return null;
      need.forEach((p) => urgent.add(p.name));
      return Promise.race([Promise.all(need.map(take)).then(() => true, () => false), sleep(ms).then(() => false)]).then((ok) => { if (!ok) gaveUp = Date.now(); return ok; });
    }
    return null;
  }
  const prefer = (group) => { first = group ? `pack-${group}-` : ''; };
  window.Voice = { hold: (x) => { held = x; }, load, wait, prefer, speak, stop, chunks, get failing() { return failing; }, get progress() { return index ? Object.keys(packs).length / index.packs.length : 0; }, get ready() { return !!index && Object.keys(packs).length === index.packs.length; }, has: (text, lang) => !!index && chunks(text, lang).every(entry) };
})();
