// 成语接龙：玩法和界面布局参考车机上的语音接龙游戏，角色、图标、成语解释都是自己的
// 规则：接的成语第一个字要和上一个的最后一个字同音（不管声调）；只算四字成语；同一个成语最多说两次
(function () {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ---------- 成语库 ----------
  const flat = (s) => s.normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  const SY = {}; for (const k in IDIOM_SY) for (const c of IDIOM_SY[k]) SY[c] = k;
  const D = new Map();   // 成语 → { w, k: 四个音（无声调）, py: 带声调, m: 解释, kid }
  IDIOM_KID.split('\n').forEach((l) => { const [w, m] = l.split('|'); D.set(w, { w, m, kid: true, py: IDIOM_PY[w].split(' '), k: flat(IDIOM_PY[w]).split(' ') }); });
  IDIOM_MORE.split(/\s+/).forEach((w) => { if (D.has(w)) return; const k = [...w].map((c) => SY[c] || ''); const f = IDIOM_FIX[w]; if (f) k[+f[0]] = f.slice(1); D.set(w, { w, k }); });
  const ALL = [...D.values()], byHead = {}, bySound = new Map();
  // 孩子说话、语音识别常混的音：zh/z ch/c sh/s、前后鼻音、n/l。只用来认出说的是哪个成语，接得对不对仍按正确读音判断
  const blur = (k) => k.replace(/^([zcs])h/, '$1').replace(/ng$/, 'n').replace(/^n(?=.)/, 'l');
  ALL.forEach((x) => { (byHead[x.k[0]] = byHead[x.k[0]] || []).push(x); const s = x.k.map(blur).join(' '); if (!bySound.has(s)) bySound.set(s, []); bySound.get(s).push(x); });
  const next = (x, kidOnly) => (byHead[x.k[3]] || []).filter((y) => y.w !== x.w && (!kidOnly || y.kid));
  // 电脑只出“后面一定接得上”的题
  const ASK = ALL.filter((x) => x.kid && next(x, true).length > 0), inAsk = new Set(ASK);

  // ---------- 听懂孩子说的话 ----------
  // texts：语音识别给出的几种可能。返回 { cmd } | { x: 成语 } | { near } | { none }
  function understand(texts, cur) {
    const found = [];
    for (const raw of texts) {
      const t = (raw || '').replace(/[^\u4e00-\u9fff]/g, '');
      if (!t) continue;
      for (let i = 0; i + 4 <= t.length; i++) { const x = D.get(t.slice(i, i + 4)); if (x) found.push(x); }
    }
    for (const raw of texts) {
      const t = (raw || '').replace(/[^\u4e00-\u9fff]/g, ''), s = [...t].map((c) => blur(SY[c] || '?'));
      for (let i = 0; i + 4 <= s.length; i++) (bySound.get(s.slice(i, i + 4).join(' ')) || []).forEach((x) => found.push(x));
    }
    const mine = found.filter((x) => x.w !== cur.w), ok = mine.find((x) => x.k[0] === cur.k[3]);
    if (ok) return { x: ok };
    const all = texts.join(' ');
    if (/提示/.test(all)) return { cmd: 'hint' };
    if (/跳过|换一|下一个|不会|不知道/.test(all)) return { cmd: 'skip' };
    if (/解释|什么意思/.test(all)) return { cmd: 'explain' };
    if (mine.length) return { x: mine[0] };
    if (found.length) return { echo: true };   // 只是把题目念了一遍
    // 四个字对了三个：告诉孩子很接近了
    for (const raw of texts) {
      const s = [...(raw || '').replace(/[^\u4e00-\u9fff]/g, '')].map((c) => blur(SY[c] || '?'));
      for (let i = 0; i + 4 <= s.length; i++) if (next(cur).some((x) => x.k.filter((k, j) => blur(k) === s[i + j]).length === 3)) return { near: true };
    }
    return { none: true };
  }

  // ---------- 麦克风 ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // iOS：听的时候要切到“可录音”，播放时切回来，不然声音会变小或没声
  const session = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } };
  function Ear(on) {
    let rec = null, want = false, quiet = 0, fails = 0, timer = 0;
    const stop = () => { want = false; clearTimeout(timer); const r = rec; rec = null; if (r) { r.onresult = r.onerror = r.onend = r.onstart = null; try { r.abort(); } catch (e) { } session('playback'); } };
    const dead = (why) => { stop(); on.dead(why); };
    function begin() {
      let heard = false, r; clearTimeout(timer);
      try { r = new SR(); } catch (e) { return dead('none'); }
      rec = r; r.lang = 'zh-CN'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      timer = setTimeout(() => { if (rec === r) dead('start'); }, 12000);   // 一直没启动（第一次要等家长点“允许”，所以放宽）
      r.onstart = () => { clearTimeout(timer); on.state('listen'); };
      r.onresult = (e) => {
        const res = e.results[e.results.length - 1], texts = Array.from(res, (a) => a.transcript); if (!texts.join('').trim()) return;
        heard = true; quiet = fails = 0; on.text(texts, res.isFinal);
      };
      r.onerror = (e) => {
        if (/not-allowed|service-not-allowed|audio-capture|language-not-supported/.test(e.error)) dead(e.error);
        else if (e.error === 'network' && ++fails >= 2) dead('network');
      };
      r.onend = () => {
        if (rec !== r) return; rec = null; clearTimeout(timer);
        if (!want) return;
        if (!heard && ++quiet >= 5) { want = false; session('playback'); on.state('sleep'); return; }   // 很久没人说话就先休息，省电
        timer = setTimeout(() => { if (want) begin(); }, 250);
      };
      session('play-and-record');
      try { r.start(); } catch (e) { dead('start'); }
    }
    return { ok: !!SR, start() { if (!SR || want) return; want = true; quiet = 0; begin(); }, stop, get on() { return want; } };
  }

  // ---------- 徽章：看一次最多接了几个 ----------
  const BADGES = [[3, '🥚', '小龙蛋'], [10, '🐣', '破壳啦'], [20, '🦎', '小小龙'], [30, '🐲', '小飞龙'], [50, '🔥', '喷火龙'], [80, '🌟', '金龙'], [120, '👑', '接龙大王']];
  const SAY = {
    hello: '成语接龙开始啦！我先说一个，你来接。', back: '欢迎回来，我们接着玩。', none: '这个好像不是成语哦，再想想。', near: '答案很接近了，再试一次。', sound: '第一个字要和绿色的字读音一样哦。',
    used: '这个成语已经说过两次了，换一个吧。', hint: '给你两个字，猜猜是什么成语？', skip: '没关系，我们换一个。', win: '哇，我接不上了，你赢啦！我们换一个新的。', sleep: '想不出来，可以点提示哦。', record: '打破纪录啦，你真棒！', badge: '你得到了一枚新徽章！',
  };
  const RUN = 'lucas-idiom-run', MODE = 'lucas-idiom-mode';
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  // ---------- 开始页 ----------
  function open(ctx) {
    const I = ctx.data(), old = get(RUN), go = old && old.n > 0 && D.has(old.cur) && D.get(old.cur).kid;
    const nextB = BADGES.find((b) => I.best < b[0]);
    ctx.screen(`<div class="idm"><header class="bar"><button class="pill" id="back">◀ 地图</button><div class="idm-title">成语接龙</div><span class="idm-gap"></span></header>
      <div class="idm-home"><div class="idm-duo">${ctx.rider('kitty', 'happy')}${ctx.rider('mousey')}</div>
        <p class="idm-best">最好成绩：一次接了 <b>${I.best}</b> 个</p>
        <div class="idm-badges">${BADGES.map(([n, e, t]) => `<span class="${I.best >= n ? 'on' : ''}"><i>${e}</i><b>${t}</b><small>${n} 个</small></span>`).join('')}</div>
        <p class="idm-next">${nextB ? `再接到 ${nextB[0]} 个，就能得到${nextB[1]} ${nextB[2]}` : '全部徽章都拿到啦！'}</p>
        <div class="row">${go ? `<button class="big" id="goOn">接着玩（已接 ${old.n} 个）</button><button class="big ghost" id="fresh">重新开始</button>` : '<button class="big" id="fresh">开始接龙 ▶</button>'}</div></div></div>`, 'bg-idiom');
    ctx.redraw(() => open(ctx));
    ctx.el('#back').onclick = () => { ctx.fx.tap(); ctx.home(); };
    ctx.el('#fresh').onclick = () => { ctx.fx.win(); put(RUN, null); play(ctx, null); };
    if (go) ctx.el('#goOn').onclick = () => { ctx.fx.win(); play(ctx, old); };
  }

  // ---------- 游戏 ----------
  function play(ctx, old) {
    const $ = ctx.el, best0 = ctx.data().best, me = ctx.begin();
    const G = { n: old ? old.n : 0, used: old ? old.used : {}, asked: old ? old.asked || [] : [], cur: null, busy: true, hint: null, dead: null, tok: 0, record: false };
    let mode = get(MODE) || 'mic'; if (!SR) mode = 'tap';
    ctx.screen(`<div class="idm play-idm">
      <div class="idm-top"><div class="idm-face">${ctx.rider('kitty', 'happy')}</div><div class="idm-say" id="iSay">…</div></div>
      <div class="idm-panel"><button class="idm-x" id="iX" aria-label="结束">✕</button><div class="idm-n"><b id="iN">0</b><small>答对数</small><i>🐭</i></div>
        <div class="idm-word" id="iWord"></div><button class="idm-mean" id="iMean"></button><div class="idm-hint" id="iHint"></div>
        <div class="idm-btns"><button id="iTip">提示</button><button id="iSkip">跳过</button></div></div>
      <div class="idm-in" id="iIn"></div>
      <div class="idm-tabs">${SR ? '<button data-m="mic">🎤 说一说</button>' : ''}<button data-m="tap">👆 选一选</button><button data-m="key">⌨️ 写一写</button></div></div>`, 'bg-idiom');
    const alive = () => ctx.alive(me), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const bubble = (t, cls = '') => { const e = $('#iSay'); if (e) { e.textContent = t; e.className = 'idm-say ' + cls; } };
    const store = () => { put(RUN, { n: G.n, used: G.used, asked: G.asked.slice(-60), cur: G.cur && G.cur.w }); };
    const ear = Ear({
      state: (s) => { if (!alive()) return ear.stop(); mic(s); if (s === 'sleep') voice(SAY.sleep); },
      text: (texts, fin) => {
        if (!alive()) return ear.stop(); if (G.busy) return;
        bubble(texts[0], 'heard');
        const u = understand(texts, G.cur);
        if (fin || (u.x && u.x.k[0] === G.cur.k[3])) act(u);   // 还没说完但已经接对了，就不用等
      },
      dead: (why) => { G.dead = why; if (alive()) { mode = 'tap'; input(); } },
    });
    // 说话时先关麦克风，说完再听，免得听到自己的声音
    async function voice(...t) { const k = ++G.tok; ear.stop(); mic('wait'); await ctx.talk(...t); if (!alive() || k !== G.tok) return false; if (!G.busy && mode === 'mic' && document.visibilityState === 'visible') { await sleep(150); if (alive() && k === G.tok) ear.start(); } return true; }

    function mic(s) {
      const b = $('#iMic'); if (!b) return; b.className = 'idm-mic ' + s;
      b.nextElementSibling.textContent = s === 'listen' ? '我在听，说出你的成语' : s === 'sleep' ? '点一下话筒，继续说' : '等我说完…';
    }
    function input() {
      const box = $('#iIn'); if (!box) return; ear.stop();
      document.querySelectorAll('.idm-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
      if (mode === 'mic') {
        box.innerHTML = '<button class="idm-mic wait" id="iMic">🎤</button><p></p>'; mic('wait');
        $('#iMic').onclick = () => { if (G.busy) return; G.tok++; ctx.hush(); if (ear.on) { ear.stop(); mic('sleep'); } else ear.start(); };
      } else if (mode === 'key') {
        box.innerHTML = '<form class="idm-key"><input id="iKey" autocomplete="off" autocorrect="off" enterkeyhint="done" placeholder="写四个字，也可以用键盘上的话筒说"><button>好了</button></form>';
        box.querySelector('form').onsubmit = (e) => { e.preventDefault(); const t = $('#iKey').value.trim(); if (!t || G.busy) return; bubble(t, 'heard'); $('#iKey').value = ''; act(understand([t], G.cur)); };
      } else options();
    }
    const canUse = (x) => (G.used[x.w] || 0) < 2;
    const left = (x) => next(x, true).some(canUse);   // 这道题还有没用完的答案
    // 选项和提示的答案：优先选后面还能接着玩的
    const answers = () => { const all = next(G.cur, true), a = all.filter(canUse), go = a.filter((x) => next(x, true).some((y) => inAsk.has(y) && left(y))); return go.length ? go : a.length ? a : all; };
    function options() {
      const box = $('#iIn'); if (!G.cur) { box.innerHTML = ''; return; }
      if (!G.opts) { const right = G.hint ? G.hint.x : pick(answers()), bad = shuffle(ASK.filter((x) => x.k[0] !== G.cur.k[3] && x.w !== G.cur.w)).slice(0, 3); G.opts = shuffle([right, ...bad]); G.out = new Set(); }
      const why = G.dead ? `<p class="idm-note">${/not-allowed/.test(G.dead) ? '话筒没有打开，先用选的' : '这里暂时听不了声音，先用选的'}</p>` : '';
      box.innerHTML = why + `<div class="idm-opts">${G.opts.map((x) => `<div class="${G.out.has(x.w) ? 'out' : ''}"><button class="o" data-w="${x.w}"><small>${x.py.join(' ')}</small><b>${x.w}</b></button><button class="r" data-r="${x.w}" aria-label="读一读">🔊</button></div>`).join('')}</div>`;
      box.querySelectorAll('.r').forEach((b) => b.onclick = () => { if (!G.busy) voice(b.dataset.r); });
      box.querySelectorAll('.o').forEach((b) => b.onclick = () => { const x = D.get(b.dataset.w); if (G.busy || G.out.has(x.w)) return; if (x.k[0] !== G.cur.k[3]) { G.out.add(x.w); b.parentElement.className = 'out'; } act({ x }); });
    }
    function show() {
      const x = G.cur;
      $('#iWord').innerHTML = [...x.w].map((c, i) => `<span class="${i === 3 ? 'last' : ''}"><small>${x.py[i]}</small><b>${c}</b></span>`).join('');
      $('#iMean').innerHTML = `<i>释</i><span>${x.m}</span>`; $('#iHint').innerHTML = ''; $('#iN').textContent = G.n;
    }
    // 电脑出下一个：优先接孩子的，接不上就换新的
    function choose(from) {
      const recent = new Set(G.asked.slice(-40));
      let a = from ? next(from, true).filter((x) => inAsk.has(x) && left(x)) : []; const fresh = a.filter((x) => !recent.has(x.w));
      if (fresh.length) return { x: pick(fresh) }; a = a.filter((x) => !G.asked.slice(-6).includes(x.w));
      if (a.length) return { x: pick(a) };
      let pool = ASK.filter((x) => !recent.has(x.w) && left(x) && next(x, true).length >= (G.n < 10 ? 2 : 1)); if (!pool.length) pool = ASK.filter(left);
      if (!pool.length) G.used = {};   // 全部用过两遍了，从头再来
      return { x: pick(pool.length ? pool : ASK), reset: !!from };
    }
    async function ask(x, ...before) {
      if (ctx.tired()) { ear.stop(); store(); ctx.end(); return ctx.home(); }   // 今天的时间用完了，下次接着玩
      G.busy = true; G.cur = x; G.asked.push(x.w); G.hint = null; G.opts = null; store();
      if (before.length) { if (!await voice(...before)) return; }
      show(); bubble(`我出：${x.w}`); G.busy = false; if (mode === 'tap') options(); else mic('wait');
      await voice(x.w);
    }
    async function act(u) {
      if (G.busy || !alive()) return;
      if (u.cmd) return ({ hint, skip, explain })[u.cmd]();
      if (u.echo) return;
      if (!u.x) { ctx.fx.bad(); const t = u.near ? SAY.near : SAY.none; bubble(t, 'no'); return voice(t); }
      const x = u.x;
      if (x.k[0] !== G.cur.k[3]) { ctx.fx.bad(); bubble(`“${x.w}”的第一个字，要和“${[...G.cur.w][3]}”读音一样哦`, 'no'); return voice(SAY.sound); }
      if (!canUse(x)) { ctx.fx.bad(); bubble(SAY.used, 'no'); return voice(SAY.used); }
      // 接对了
      G.busy = true; G.used[x.w] = (G.used[x.w] || 0) + 1; G.n++; ctx.fx.ok();
      bubble(`✅ ${x.w}`, 'yes'); $('#iN').textContent = G.n; const nb = $('#iN').parentElement; nb.classList.remove('up'); void nb.offsetWidth; nb.classList.add('up');
      ctx.count();
      const got = BADGES.find((b) => b[0] === G.n && ctx.data().best < b[0]), rec = !G.record && best0 >= 3 && G.n > best0;
      if (rec) G.record = true;
      ctx.data().best = Math.max(ctx.data().best, G.n); ctx.save(); store();
      const c = choose(x);
      if (got) { ctx.confetti(); bubble(`${got[1]} 新徽章：${got[2]}！`, 'yes'); }
      await ask(c.x, got ? SAY.badge : rec ? SAY.record : ctx.praise(), c.reset ? SAY.win : null);
    }
    async function hint() {
      if (G.busy) return; const right = G.opts && G.opts.find((x) => x.k[0] === G.cur.k[3]);
      if (!G.hint) {
        const x = right || pick(answers()), ok = [0, 1, 2, 3].filter((i) => !IdiomGame.SKIP.includes([...x.w][i])), i2 = shuffle(ok.length >= 2 ? ok : [0, 1, 2, 3]).slice(0, 2).sort();
        G.hint = { x, i: i2 };
      }
      const { x, i } = G.hint; ctx.fx.tap(); bubble('猜猜这是什么成语？');
      $('#iHint').innerHTML = [...x.w].map((c, k) => `<span class="${i.includes(k) ? 'on' : ''}"><small>${i.includes(k) ? x.py[k] : ''}</small><b>${i.includes(k) ? c : '?'}</b></span>`).join('');
      return voice(SAY.hint, ...i.map((k) => [...x.w][k]));
    }
    async function skip() { if (G.busy) return; ctx.fx.tap(); const c = choose(null); bubble(SAY.skip); return ask(c.x, SAY.skip); }
    async function explain() { if (G.busy) return; ctx.fx.tap(); return voice(`${G.cur.w}。`, G.cur.m); }
    function leave() {
      G.tok++; ear.stop(); ctx.hush(); store(); const I = ctx.data();
      const got = BADGES.filter((b) => b[0] > best0 && b[0] <= I.best);
      const m = ctx.modal(`<h2>${G.n ? `接了 ${G.n} 个！` : '休息一下'}</h2>${I.best > best0 ? '<p>🎉 新纪录！</p>' : `<p>最好成绩：${I.best} 个</p>`}${got.length ? `<p class="idm-got">${got.map((b) => `${b[1]} ${b[2]}`).join('　')}</p>` : ''}<div class="row"><button class="big" id="iStay">接着玩</button><button class="big ghost" id="iOut">回地图</button></div>`);
      m.querySelector('#iStay').onclick = () => { m.remove(); if (!G.busy) voice(G.cur.w); else ask(G.cur); };
      m.querySelector('#iOut').onclick = () => { m.remove(); ctx.end(); ctx.home(); };
    }
    $('#iX').onclick = leave; $('#iTip').onclick = hint; $('#iSkip').onclick = skip; $('#iMean').onclick = explain;
    document.querySelectorAll('.idm-tabs button').forEach((b) => b.onclick = () => { ctx.fx.tap(); mode = b.dataset.m; put(MODE, mode); if (mode === 'mic') G.dead = null; input(); if (mode === 'mic' && !G.busy) { G.tok++; ctx.hush(); ear.start(); } });
    // 切到后台就关掉麦克风，回来再点一下
    const vis = () => { if (!alive()) return document.removeEventListener('visibilitychange', vis); if (document.visibilityState !== 'visible') { ear.stop(); mic('sleep'); } };
    document.addEventListener('visibilitychange', vis);
    input(); const first = old ? D.get(old.cur) : choose(null).x; if (old) G.asked = G.asked.filter((w) => w !== old.cur);
    ask(first, old ? SAY.back : SAY.hello);
  }

  // 单独读容易读错音的字，不拿来做提示
  window.IdiomGame = { open, understand, next, D, ASK, BADGES, SAY, SKIP: '地了着的还薄给佛泊勒壳干长卜嚼朝为露冠中好弹奔重应累间数横倒调得乐发行空降兴处难没强背一不似散色石落血说谷种分相' };
})();
