// 游戏实验室：新玩法的试玩样品。用正式游戏的题库（数学、汉字、英文），家长试玩后挑选要放进正式游戏的玩法
(function () {
  const root = document.getElementById('lab');
  const $ = (s, el = document) => el.querySelector(s);
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  // ================= 朗读 =================
  let zhV = null, enV = null;
  function pickVoices() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    zhV = vs.find((v) => /zh[-_]CN/i.test(v.lang) && /Tingting|婷婷|Lili/i.test(v.name)) || vs.find((v) => /zh[-_]CN/i.test(v.lang)) || null;
    enV = vs.find((v) => /en[-_]US/i.test(v.lang) && /Samantha|Ava/i.test(v.name)) || vs.find((v) => /en[-_]US/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }
  function say(...parts) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    parts.flat().filter(Boolean).forEach((p) => {
      const en = typeof p === 'object';
      const u = new SpeechSynthesisUtterance(en ? p.en : String(p).replace(/−/g, '减').replace(/×/g, '乘').replace(/÷/g, '除以'));
      u.lang = en ? 'en-US' : 'zh-CN'; u.voice = en ? enV : zhV; u.rate = en ? 0.8 : 0.95; u.pitch = 1.15;
      speechSynthesis.speak(u);
    });
  }

  // ================= 音效 =================
  let ac = null;
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state !== 'running') ac.resume().catch(() => { }); return ac; };
  function tone(f, d, type = 'sine', v = 0.16, when = 0, slide = 0) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  }
  const fx = {
    tap: () => tone(520, 0.06, 'sine', 0.1),
    ok: () => { tone(660, 0.12); tone(990, 0.2, 'sine', 0.16, 0.1); },
    bad: () => tone(300, 0.28, 'triangle', 0.16, 0, 0.6),
    pop: () => tone(900, 0.08, 'square', 0.08, 0, 0.4),
    bonk: () => { tone(180, 0.12, 'square', 0.12, 0, 0.5); tone(700, 0.08, 'sine', 0.1, 0.05); },
    zap: () => tone(1200, 0.25, 'sawtooth', 0.06, 0, 0.2),
    vroom: () => tone(90, 0.5, 'sawtooth', 0.06, 0, 2.5),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.26, 'square', 0.06, i * 0.12)),
    chomp: () => { tone(260, 0.07, 'square', 0.1); tone(200, 0.07, 'square', 0.1, 0.09); },
  };
  function confetti(n = 36) {
    const box = document.createElement('div'); box.className = 'confetti';
    for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.textContent = pick(['⭐', '🎉', '✨', '🧀', '🚗', '🎈']); s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() + 's'; s.style.fontSize = 4 + Math.random() * 4 + 'vmin'; box.appendChild(s); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  }

  // ================= 题库接口：把三套题库变成统一格式 =================
  // 返回 { speak, show, answer, choices: [值], label(值)→显示 }
  const NUM = (v) => `<b class="num">${v}</b>`;
  const Q = {
    math(n = 3, level = 'easy') {
      const types = level === 'easy' ? [['add', 1], ['add', 2], ['sub', 1], ['sub', 2], ['mul', 1], ['mul', 2]] : [['add', 3], ['sub', 2], ['sub', 3], ['mul', 2], ['div', 2]];
      const [t, d] = pick(types);
      const q = MathGen.gen(t, d);
      const ch = shuffle([q.answer, ...shuffle(q.choices.filter((c) => c !== q.answer)).slice(0, n - 1)]);
      return { speak: q.speak, show: q.text.replace('= ?', '= <i class="qm">?</i>'), answer: String(q.answer), choices: ch.map(String), label: NUM };
    },
    hanzi(n = 3) {
      const pool = HanziGen.ALL.filter((x) => x.li <= 14);
      const it = pick(pool);
      const tl = (py) => py.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const others = shuffle(pool.filter((x) => x.c !== it.c && tl(x.py) !== tl(it.py))).slice(0, n - 1);
      return { speak: `找一找：${it.c}。${it.w[0]}的${it.c}。`, show: `🔊 <small>${it.w.map((w) => w.split(it.c).join('□')).join('　')}</small>`, answer: it.c, choices: shuffle([it.c, ...others.map((x) => x.c)]), label: (v) => `<b class="kai">${v}</b>`, item: it };
    },
    en(n = 3) {
      const W = EnglishGen.WORDS.filter((x) => /^[a-z]+$/.test(x.w));
      const x = pick(W);
      const seen = new Set([x.e]);
      const others = shuffle(W.filter((y) => y.topic === x.topic && !seen.has(y.e))).filter((y) => !seen.has(y.e) && seen.add(y.e)).slice(0, n - 1);
      while (others.length < n - 1) { const y = pick(W); if (!seen.has(y.e)) { seen.add(y.e); others.push(y); } }
      return { speak: [{ en: x.w }], show: `🔊 <small>${'_ '.repeat(x.w.length)}</small>`, answer: x.e, choices: shuffle([x.e, ...others.map((y) => y.e)]), label: (v) => `<b class="emo">${v}</b>`, item: x };
    },
    sight(n = 4) {
      const list = [...EN_SIGHT[1], ...EN_SIGHT[2]];
      const w = pick(list);
      return { speak: [{ en: w }], show: '🔊', answer: w, choices: shuffle([w, ...shuffle(list.filter((y) => y.toLowerCase() !== w.toLowerCase())).slice(0, n - 1)]), label: (v) => `<b class="enw">${v}</b>` };
    },
  };
  const SUBJ = { math: '🔢 数学', hanzi: '🀄 汉字', en: '🔤 英文', sight: '👁️ 英文高频词' };

  // ================= 页面框架 =================
  let cur = null; // 当前游戏 { id, subj }
  function shell(game, subj, inner) {
    clearTimers(); speechSynthesis && speechSynthesis.cancel();
    root.className = 'lab-game ' + game.id;
    root.innerHTML = `
      <header class="lg-bar">
        <button class="pill" id="lgBack">◀ 实验室</button>
        <div class="lg-title">${game.icon} ${game.name}${subj ? ` · ${SUBJ[subj] || subj}` : ''}</div>
        <div class="pill" id="lgScore">⭐ 0</div>
      </header>
      <div class="lg-stage" id="stage">${inner || ''}</div>`;
    $('#lgBack').onclick = () => { fx.tap(); home(); };
    cur = { game, subj, right: 0, wrong: 0 };
    return $('#stage');
  }
  const score = (d = 1) => { if (!cur) return; cur.right += d; const s = $('#lgScore'); if (s) s.textContent = `⭐ ${cur.right}`; };
  const miss = () => { if (cur) cur.wrong++; };
  function finish(text) {
    if (!cur) return;
    clearTimers();
    const { game, subj, right, wrong } = cur;
    const acc = right / Math.max(1, right + wrong);
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    fx.win(); confetti();
    say(text || '太棒了，完成啦！');
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="box"><h2>完成啦！</h2><div class="bigstars">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('')}</div>
      <p class="meta">${text || ''}答对 ${right} 次 · 答错 ${wrong} 次</p>
      <div class="row"><button class="big ghost" id="mHome">换一个游戏</button><button class="big" id="mAgain">再玩一次</button></div></div>`;
    document.body.appendChild(m);
    $('#mHome', m).onclick = () => { m.remove(); home(); };
    $('#mAgain', m).onclick = () => { m.remove(); game.start(subj); };
  }

  // ================= 1. 赛车换道 =================
  const racer = {
    id: 'racer', icon: '🏎️', name: '赛车换道', cat: '反应', subjects: ['math', 'en', 'hanzi'],
    desc: '小车往前冲，三条车道上写着答案，点一点换到正确的车道。答对加速，答错撞路障。',
    fit: '口算、英文听词、认字。他最爱汽车。',
    start(subj) {
      const st = shell(this, subj, `
        <div class="rq" id="rq"></div>
        <div class="road3" id="road"><div class="lanes"></div>
          <div class="gates" id="gates"></div>
          <div class="mycar" id="car"><img src="img/lucas.jpg" alt=""><span>🏎️</span></div>
        </div>
        <div class="steer"><button class="big ghost" id="L">◀</button><button class="big ghost" id="Rt">▶</button></div>`);
      let lane = 1, round = 0, speed = 6500;
      const car = $('#car'), gates = $('#gates');
      const setLane = (l) => { lane = Math.max(0, Math.min(2, l)); car.style.left = (lane * 33.33 + 16.66) + '%'; };
      setLane(1);
      $('#L').onclick = () => { fx.tap(); setLane(lane - 1); };
      $('#Rt').onclick = () => { fx.tap(); setLane(lane + 1); };
      $('#road').onpointerdown = (e) => { if (e.target.closest('.steer')) return; const r = e.currentTarget.getBoundingClientRect(); setLane(Math.floor((e.clientX - r.left) / r.width * 3)); fx.tap(); };
      const next = () => {
        if (round >= 8) return finish('赛车冲过终点！');
        round++;
        const q = Q[subj](3);
        $('#rq').innerHTML = `<div class="rq-show">${q.show}</div>`;
        $('#rq').onclick = () => say(q.speak);
        say(q.speak);
        gates.innerHTML = q.choices.map((c) => `<div class="gate">${q.label(c)}</div>`).join('');
        gates.style.transition = 'none'; gates.style.top = '-22%'; void gates.offsetWidth;
        gates.style.transition = `top ${speed}ms linear`; gates.style.top = '64%';
        later(() => {
          const ok = q.choices[lane] === q.answer;
          const g = gates.children[lane];
          if (ok) { g.classList.add('good'); fx.ok(); score(); car.classList.add('boost'); speed = Math.max(4200, speed - 250); }
          else { g.classList.add('bad'); gates.children[q.choices.indexOf(q.answer)].classList.add('good'); fx.bad(); miss(); car.classList.add('bump'); say('哎呀，撞到啦！正确的在这里。'); }
          later(() => { car.classList.remove('boost', 'bump'); next(); }, ok ? 900 : 1800);
        }, speed);
      };
      later(next, 600);
    },
  };

  // ================= 2. 打老鼠 =================
  const whack = {
    id: 'whack', icon: '🐭', name: '打老鼠', cat: '反应', subjects: ['hanzi', 'sight', 'math'],
    desc: '杰瑞们从洞里钻出来，举着牌子。听清楚要找哪个，快点敲对的那只！',
    fit: '认字、英文高频词、口算答案。和猫抓老鼠主题最搭。',
    start(subj) {
      const st = shell(this, subj, `<div class="wq" id="wq"></div><div class="holes">${Array.from({ length: 9 }, (_, i) => `<div class="hole" data-i="${i}"><div class="mouse"><span class="sign"></span><span class="mface">🐭</span></div></div>`).join('')}</div><div class="whits" id="whits"></div>`);
      let round = 0, q = null, hits = 0;
      const holes = [...st.querySelectorAll('.hole')];
      const newTarget = () => {
        if (round >= 6) return finish('老鼠都被敲晕啦！');
        round++; hits = 0;
        q = Q[subj](5);
        $('#wq').innerHTML = `<span class="wq-show">${subj === 'math' ? q.show : q.show}</span><small>敲中 2 只就过关</small>`;
        $('#wq').onclick = () => say(q.speak);
        say(q.speak);
        $('#whits').innerHTML = '';
      };
      const popOne = () => {
        if (!q) return;
        const free = holes.filter((h) => !h.classList.contains('up'));
        if (!free.length) return;
        const h = pick(free);
        const val = Math.random() < 0.45 ? q.answer : pick(q.choices.filter((c) => c !== q.answer));
        h.dataset.v = val; h.querySelector('.sign').innerHTML = q.label(val);
        h.querySelector('.mface').textContent = '🐭';
        h.classList.add('up');
        later(() => h.classList.remove('up', 'hit'), 1700);
      };
      holes.forEach((h) => h.onpointerdown = () => {
        if (!h.classList.contains('up') || h.classList.contains('hit')) return;
        if (h.dataset.v === q.answer) {
          h.classList.add('hit'); h.querySelector('.mface').textContent = '😵'; fx.bonk(); score(); hits++;
          $('#whits').innerHTML = '🔨'.repeat(hits);
          later(() => h.classList.remove('up', 'hit'), 400);
          if (hits >= 2) { fx.ok(); q = null; later(newTarget, 700); }
        } else { fx.bad(); miss(); h.querySelector('.mface').textContent = '😝'; say('不是这只哦'); }
      });
      const loop = () => { popOne(); later(loop, R(550, 900)); };
      newTarget(); later(loop, 900);
    },
  };

  // ================= 3. 射气球 =================
  const balloon = {
    id: 'balloon', icon: '🎈', name: '射气球', cat: '反应', subjects: ['math', 'en', 'hanzi'],
    desc: '带答案的气球往上飘，戳破正确的那个。',
    fit: '口算、听词选图、认字。',
    start(subj) {
      const st = shell(this, subj, `<div class="bq" id="bq"></div><div class="sky" id="sky"></div>`);
      let round = 0, q = null;
      const sky = $('#sky');
      const COLORS = ['#ef5350', '#ffa726', '#66bb6a', '#42a5f5', '#ab47bc', '#ec407a'];
      const spawn = (v, i, n) => {
        const b = document.createElement('div'); b.className = 'bal';
        b.style.left = (8 + (i * (84 / n)) + R(0, 6)) + '%';
        b.style.setProperty('--c', pick(COLORS));
        b.style.animationDuration = R(6, 9) + 's'; b.style.animationDelay = (-Math.random() * 4) + 's';
        b.innerHTML = `<span>${q.label(v)}</span>`; b.dataset.v = v;
        b.onpointerdown = () => {
          if (b.classList.contains('boom')) return;
          if (v === q.answer) { b.classList.add('boom'); fx.pop(); fx.ok(); score(); later(next, 700); }
          else { b.classList.add('boom', 'wrongb'); fx.pop(); miss(); say('不对哦，再找找'); later(() => b.remove(), 400); }
        };
        sky.appendChild(b);
      };
      const next = () => {
        sky.innerHTML = '';
        if (round >= 8) return finish('气球全部打完啦！');
        round++; q = Q[subj](5);
        $('#bq').innerHTML = q.show; $('#bq').onclick = () => say(q.speak); say(q.speak);
        q.choices.forEach((v, i) => spawn(v, i, q.choices.length));
      };
      next();
    },
  };

  // ================= 4. 喂怪兽 =================
  const feed = {
    id: 'feed', icon: '👾', name: '喂怪兽', cat: '动手', subjects: ['count', 'spell'],
    desc: '数数模式：怪兽说要吃几个，就喂几个，最后点“吃饱了”。拼词模式：按顺序把字母喂给怪兽，拼出单词。',
    fit: '数与运算（数数、凑数）、英文拼读（CVC 单词）。',
    start(subj) {
      const st = shell(this, subj === 'count' ? null : null, `<div class="monster" id="mon"><div class="m-body">🐲</div><div class="m-say" id="msay"></div><div class="m-belly" id="belly"></div></div><div class="m-tray" id="tray"></div><div class="m-act" id="act"></div>`);
      $('.lg-title').textContent = `👾 喂怪兽 · ${subj === 'count' ? '🍎 数数' : '🔤 拼单词'}`;
      let round = 0;
      const mon = $('#mon');
      const chew = () => { fx.chomp(); mon.classList.remove('chew'); void mon.offsetWidth; mon.classList.add('chew'); };
      const countRound = () => {
        if (round >= 6) return finish('怪兽吃得饱饱的！');
        round++;
        const already = round > 3 ? R(1, 5) : 0, want = R(already + 2, Math.min(15, already + 9));
        let eaten = already;
        const food = pick(['🍎', '🍌', '🍓', '🧀', '🍪']);
        $('#msay').innerHTML = already ? `我已经吃了 ${already} 个${food}<br>想吃到 <b>${want}</b> 个！` : `我想吃 <b>${want}</b> 个${food}！`;
        say(already ? `我已经吃了 ${already} 个，想吃到 ${want} 个，还要喂我几个？` : `我想吃 ${want} 个，喂我吧！`);
        $('#belly').innerHTML = food.repeat(already);
        $('#tray').innerHTML = Array.from({ length: 15 }, (_, i) => `<button class="food" data-i="${i}">${food}</button>`).join('');
        $('#act').innerHTML = '<button class="big" id="full">😋 吃饱了</button>';
        st.querySelectorAll('.food').forEach((f) => f.onclick = () => { f.classList.add('eaten'); f.disabled = true; eaten++; chew(); $('#belly').innerHTML = food.repeat(eaten); });
        $('#full').onclick = () => {
          if (eaten === want) { fx.ok(); score(); say(`刚刚好 ${want} 个，谢谢你！`); mon.classList.add('happy'); later(() => { mon.classList.remove('happy'); countRound(); }, 1600); }
          else { fx.bad(); miss(); say(eaten > want ? `太多啦，我只要 ${want} 个，肚子好撑！` : `还不够哦，我要 ${want} 个，再喂一点！`); if (eaten > want) later(countRoundRetry, 1500); }
        };
        const countRoundRetry = () => { round--; countRound(); };
      };
      const spellRound = () => {
        if (round >= 6) return finish('怪兽学会了好多单词！');
        round++;
        const W = EnglishGen.WORDS.filter((x) => /^[a-z]{3,4}$/.test(x.w));
        const x = pick(W);
        let pos = 0;
        const extra = shuffle('abcdefghijklmnoprstuvwy'.split('').filter((c) => !x.w.includes(c))).slice(0, 2);
        const tiles = shuffle([...x.w.split(''), ...extra]);
        $('#msay').innerHTML = `<span class="emo">${x.e}</span> 我要吃 <b>${'_ '.repeat(x.w.length)}</b>`;
        say([{ en: x.w }, '，按顺序喂我字母吧！']);
        $('#belly').innerHTML = '';
        $('#tray').innerHTML = tiles.map((c, i) => `<button class="letter" data-c="${c}">${c}</button>`).join('');
        $('#act').innerHTML = `<button class="big ghost" id="hear">🔊 再听一遍</button>`;
        $('#hear').onclick = () => say([{ en: x.w }, { en: x.w.split('').join(', ') }]);
        st.querySelectorAll('.letter').forEach((b) => b.onclick = () => {
          if (b.dataset.c === x.w[pos]) {
            b.classList.add('eaten'); b.disabled = true; chew(); say([{ en: b.dataset.c }]); pos++;
            $('#msay').innerHTML = `<span class="emo">${x.e}</span> 我要吃 <b>${x.w.slice(0, pos)}${'_ '.repeat(x.w.length - pos)}</b>`;
            if (pos === x.w.length) { fx.ok(); score(); later(() => say([{ en: `${x.w.split('').join(', ')}. ${x.w}!` }]), 300); mon.classList.add('happy'); later(() => { mon.classList.remove('happy'); spellRound(); }, 2600); }
          } else { fx.bad(); miss(); b.classList.add('shake'); later(() => b.classList.remove('shake'), 400); say([`下一个字母不是`, { en: b.dataset.c }]); }
        });
      };
      (subj === 'count' ? countRound : spellRound)();
    },
  };

  // ================= 5. 翻牌配对 =================
  const memory = {
    id: 'memory', icon: '🃏', name: '翻牌配对', cat: '动手', subjects: ['hanzi', 'en', 'math'],
    desc: '翻开两张牌，字和图、单词和图、算式和答案配成一对就消掉。考记忆力。',
    fit: '认字、英文单词、口算。',
    start(subj) {
      const st = shell(this, subj, `<div class="mm-grid" id="grid"></div>`);
      let pairs = [];
      if (subj === 'hanzi') pairs = shuffle(HanziGen.ALL.filter((x) => x.e && x.li <= 14)).slice(0, 6).map((x) => [`<b class="kai">${x.c}</b>`, `<b class="emo">${x.e}</b>`, `${x.w[0]}的${x.c}`]);
      else if (subj === 'en') pairs = shuffle(EnglishGen.WORDS.filter((x) => /^[a-z]+$/.test(x.w))).slice(0, 6).map((x) => [`<b class="enw">${x.w}</b>`, `<b class="emo">${x.e}</b>`, { en: x.w }]);
      else { const seen = new Set(); while (pairs.length < 6) { const a = R(2, 9), b = R(2, 9), t = pick(['+', '×']), v = t === '+' ? a + b : a * b; if (seen.has(v)) continue; seen.add(v); pairs.push([`<b class="num sm">${a} ${t} ${b}</b>`, `<b class="num">${v}</b>`, `${a} ${t === '+' ? '加' : '乘'} ${b} 等于 ${v}`]); } }
      const cards = shuffle(pairs.flatMap((p, i) => [{ i, html: p[0], s: p[2] }, { i, html: p[1], s: p[2] }]));
      $('#grid').innerHTML = cards.map((c, k) => `<button class="card" data-k="${k}"><span class="back">⭐</span><span class="front">${c.html}</span></button>`).join('');
      let open = [], lock = false, done = 0;
      st.querySelectorAll('.card').forEach((el) => el.onclick = () => {
        if (lock || el.classList.contains('open') || el.classList.contains('gone')) return;
        fx.tap(); el.classList.add('open'); open.push(el);
        if (open.length === 2) {
          lock = true;
          const [a, b] = open.map((e) => cards[+e.dataset.k]);
          if (a.i === b.i) { later(() => { fx.ok(); score(); say(a.s); open.forEach((e) => e.classList.add('gone')); open = []; lock = false; if (++done === 6) later(() => finish('全部配对成功！'), 900); }, 500); }
          else { miss(); later(() => { fx.bad(); open.forEach((e) => e.classList.remove('open')); open = []; lock = false; }, 1000); }
        }
      });
      say('翻开两张牌，找到一样的一对。');
    },
  };

  // ================= 6. 天平称重 =================
  const balance = {
    id: 'balance', icon: '⚖️', name: '天平称重', cat: '思维', subjects: ['logic'], book: '飞跃篇 · 重量代换',
    desc: '看上面的天平知道“1 个苹果 = 2 根香蕉”，算出下面要放几根香蕉才能平衡。',
    fit: '逻辑推理（代换），摩比大班内容，可以当提前预习。',
    start() {
      const st = shell(this, null, `<div class="bal-rule" id="rule"></div><div class="bal-q" id="bq"></div><div class="choices n4" id="ch"></div>`);
      let round = 0;
      const pan = (items) => `<div class="pan">${items}</div>`;
      const scale = (L, Rr, tilt = 0) => `<div class="scale" style="--tilt:${tilt}deg"><div class="beam">${pan(L)}${pan(Rr)}</div><div class="post">▲</div></div>`;
      const next = () => {
        if (round >= 6) return finish('天平小专家！');
        round++;
        const two = round > 3;
        const [A, B, C] = shuffle(['🍎', '🍌', '🍓', '🍇', '🍐', '🥕']);
        const k1 = R(2, 3), k2 = R(2, 3), n = two ? 1 : R(1, 3);
        const ans = two ? k1 * k2 * n : k1 * n;
        $('#rule').innerHTML = scale(A, B.repeat(k1)) + (two ? scale(B, C.repeat(k2)) : '');
        $('#bq').innerHTML = scale(A.repeat(n), '<b class="qm">?</b>' + (two ? C : B), -10);
        say(two ? `1 个${A}等于 ${k1} 个${B}，1 个${B}等于 ${k2} 个${C}。${n} 个${A}等于几个${C}？` : `1 个${A}和 ${k1} 个${B}一样重。${n} 个${A}要放几个${B}才平衡？`);
        const opts = shuffle([...new Set([ans, ans + 1, Math.max(1, ans - 1), ans + k1, n + k1].filter((v) => v > 0))].slice(0, 4));
        if (!opts.includes(ans)) opts[0] = ans;
        $('#ch').innerHTML = shuffle(opts).map((v) => `<button class="choice" data-v="${v}"><b>${v}</b></button>`).join('');
        st.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
          if (+b.dataset.v === ans) { b.classList.add('right'); fx.ok(); score(); $('#bq').innerHTML = scale(A.repeat(n), (two ? C : B).repeat(ans), 0); later(next, 1600); }
          else { b.classList.add('wrong'); b.disabled = true; fx.bad(); miss(); say(two ? `先想一想：1 个${A}等于几个${C}？` : `1 个${A}等于 ${k1} 个${B}，那 ${n} 个呢？`); }
        });
      };
      next();
    },
  };

  // ================= 7. 编程小车 =================
  const LEVELS_CODE = [
    { car: [0, 2], home: [3, 2], trees: [] },
    { car: [0, 3], home: [0, 0], trees: [] },
    { car: [0, 0], home: [3, 3], trees: [[1, 1], [2, 2]] },
    { car: [0, 3], home: [4, 0], trees: [[1, 3], [1, 2], [3, 1], [3, 0]] },
    { car: [2, 4], home: [2, 0], trees: [[2, 2], [1, 2], [3, 2]] },
    { car: [0, 0], home: [4, 4], trees: [[1, 0], [1, 1], [1, 2], [3, 2], [3, 3], [3, 4]] },
  ];
  const code = {
    id: 'code', icon: '🚗', name: '编程小车', cat: '思维', subjects: ['logic'], book: '飞跃篇 · 编程启蒙路线推演',
    desc: '用箭头排好路线，点“出发”，让小车绕过大树开进车库。',
    fit: '有序思考、方向感（前后左右），编程启蒙。',
    start() {
      const st = shell(this, null, `<div class="cg" id="cg"></div><div class="prog" id="prog"></div>
        <div class="cmds"><button class="cmd" data-d="U">⬆️</button><button class="cmd" data-d="L">⬅️</button><button class="cmd" data-d="D">⬇️</button><button class="cmd" data-d="R">➡️</button><button class="cmd del" id="del">⌫</button><button class="big" id="go">出发 🏁</button></div>`);
      let lv = 0, prog = [], running = false;
      const N = 5, D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, ICON = { U: '⬆️', D: '⬇️', L: '⬅️', R: '➡️' };
      const draw = (carPos, crash) => {
        const L = LEVELS_CODE[lv];
        let h = '';
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const tree = L.trees.some(([a, b]) => a === x && b === y), home = L.home[0] === x && L.home[1] === y, car = carPos[0] === x && carPos[1] === y;
          h += `<div class="cell">${tree ? '🌳' : home ? '🏠' : ''}${car ? `<span class="cc ${crash ? 'crash' : ''}">🚙</span>` : ''}</div>`;
        }
        $('#cg').innerHTML = h;
        $('#prog').innerHTML = prog.length ? prog.map((d) => ICON[d]).join('') : '<span class="ph">点下面的箭头排路线</span>';
      };
      const load = () => { prog = []; draw(LEVELS_CODE[lv].car); say(`第 ${lv + 1} 关，帮小车开回家！`); };
      st.querySelectorAll('.cmd[data-d]').forEach((b) => b.onclick = () => { if (running || prog.length >= 12) return; fx.tap(); prog.push(b.dataset.d); draw(LEVELS_CODE[lv].car); });
      $('#del').onclick = () => { if (running) return; prog.pop(); draw(LEVELS_CODE[lv].car); };
      $('#go').onclick = async () => {
        if (running || !prog.length) return; running = true;
        const L = LEVELS_CODE[lv]; let p = [...L.car];
        for (const d of prog) {
          const np = [p[0] + D[d][0], p[1] + D[d][1]];
          const out = np[0] < 0 || np[1] < 0 || np[0] >= N || np[1] >= N, tree = L.trees.some(([a, b]) => a === np[0] && b === np[1]);
          if (out || tree) { draw(p, true); fx.bonk(); miss(); say(tree ? '哎呀，撞到大树啦！再试一次。' : '开出地图啦！再试一次。'); await wait(1400); running = false; prog = []; draw(L.car); return; }
          p = np; fx.tap(); draw(p); await wait(420);
        }
        if (p[0] === L.home[0] && p[1] === L.home[1]) { fx.ok(); score(); say('到家啦！'); await wait(1200); running = false; lv++; if (lv >= LEVELS_CODE.length) return finish('你是编程小高手！'); load(); }
        else { fx.bad(); miss(); say('还没到车库哦，再想想路线。'); await wait(1200); running = false; prog = []; draw(L.car); }
      };
      load();
    },
  };

  // ================= 8. 七巧板 =================
  // 经典七巧板正方形（8×8），每块的位置就是答案
  const TAN = {
    L1: { pts: [[0, 0], [8, 0], [4, 4]], c: '#ef5350' }, L2: { pts: [[0, 0], [4, 4], [0, 8]], c: '#42a5f5' },
    S1: { pts: [[8, 0], [8, 4], [6, 2]], c: '#ffca28' }, SQ: { pts: [[6, 2], [8, 4], [6, 6], [4, 4]], c: '#66bb6a' },
    S2: { pts: [[4, 4], [6, 6], [2, 6]], c: '#ab47bc' }, PA: { pts: [[0, 8], [2, 6], [6, 6], [4, 8]], c: '#ff7043' },
    M: { pts: [[4, 8], [8, 4], [8, 8]], c: '#26c6da' },
  };
  const TAN_PUZ = [
    { name: '大三角形', ids: ['L1', 'L2'] },
    { name: '另一个大三角形', ids: ['S1', 'SQ', 'S2', 'PA', 'M'] },
    { name: '七巧板正方形', ids: ['L1', 'L2', 'S1', 'SQ', 'S2', 'PA', 'M'] },
  ];
  const tangram = {
    id: 'tangram', icon: '🧩', name: '七巧板', cat: '思维', subjects: ['logic'], book: '探索篇 4 · 第 1 讲 七巧板',
    desc: '把彩色的七巧板拖进虚线框里，拼出图形。',
    fit: '正好是他现在学的探索 4 第 1 讲。',
    start() {
      const st = shell(this, null, `<p class="tg-name" id="tgn"></p><svg id="tg" viewBox="-1 -1 30 12"></svg>`);
      let pi = 0;
      const cen = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
      const load = () => {
        const P = TAN_PUZ[pi]; const svg = $('#tg');
        $('#tgn').textContent = `第 ${pi + 1} 关：拼一个${P.name}（${P.ids.length} 块）`;
        say(`拼一个${P.name}，把彩色的板子拖进虚线框里。`);
        let h = P.ids.map((id) => `<polygon class="tg-target" data-id="${id}" points="${TAN[id].pts.map((p) => p.join(',')).join(' ')}"/>`).join('');
        const slots = shuffle(P.ids.slice());
        // 横屏：目标在左、零件在右；竖屏：目标在上、零件在下
        const port = innerHeight > innerWidth;
        // 零件区：按每块的大小一块块往后排，排满一行换行，互不重叠
        const area = port ? { x0: 0, y0: 9.6, w: 9.4 } : { x0: 9.6, y0: 0, w: 18.4 };
        let cx0 = area.x0, cy0 = area.y0, rowH = 0; const place = {};
        slots.forEach((id) => {
          const xs = TAN[id].pts.map((p) => p[0]), ys = TAN[id].pts.map((p) => p[1]);
          const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
          if (cx0 + bw > area.x0 + area.w) { cx0 = area.x0; cy0 += rowH + 0.5; rowH = 0; }
          place[id] = [cx0 - Math.min(...xs), cy0 - Math.min(...ys)];
          cx0 += bw + 0.5; rowH = Math.max(rowH, bh);
        });
        const bottom = cy0 + rowH;
        svg.setAttribute('viewBox', port ? `-0.5 -0.5 10.5 ${Math.max(18, bottom + 1)}` : `-0.5 -0.5 29 ${Math.max(9, bottom + 1)}`);
        h += slots.map((id) => {
          const [tx, ty] = place[id];
          return `<polygon class="tg-piece" data-id="${id}" data-tx="${tx}" data-ty="${ty}" transform="translate(${tx} ${ty})" points="${TAN[id].pts.map((p) => p.join(',')).join(' ')}" fill="${TAN[id].c}"/>`;
        }).join('');
        svg.innerHTML = h;
        let left = P.ids.length;
        svg.querySelectorAll('.tg-piece').forEach((el) => {
          let drag = null;
          el.onpointerdown = (e) => {
            if (el.classList.contains('placed')) return;
            const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const sp = pt.matrixTransform(svg.getScreenCTM().inverse());
            drag = { sx: sp.x, sy: sp.y, tx: +el.dataset.tx, ty: +el.dataset.ty }; el.setPointerCapture(e.pointerId); svg.appendChild(el); fx.tap();
          };
          el.onpointermove = (e) => {
            if (!drag) return;
            const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const sp = pt.matrixTransform(svg.getScreenCTM().inverse());
            const tx = drag.tx + sp.x - drag.sx, ty = drag.ty + sp.y - drag.sy;
            el.setAttribute('transform', `translate(${tx} ${ty})`); el.dataset.cx = tx; el.dataset.cy = ty;
          };
          el.onpointerup = () => {
            if (!drag) return; drag = null;
            const tx = +(el.dataset.cx ?? el.dataset.tx), ty = +(el.dataset.cy ?? el.dataset.ty);
            if (Math.hypot(tx, ty) < 1.3) {
              el.setAttribute('transform', 'translate(0 0)'); el.classList.add('placed'); fx.ok(); score(); left--;
              if (!left) { later(() => { pi++; if (pi >= TAN_PUZ.length) return finish('七巧板全部拼好啦！'); load(); }, 1200); say('拼好啦！'); }
            } else { el.dataset.tx = tx; el.dataset.ty = ty; }
          };
        });
      };
      load();
    },
  };

  // ================= 9. Boss 对战 =================
  const boss = {
    id: 'boss', icon: '⚔️', name: 'Boss 对战', cat: '挑战', subjects: ['math', 'hanzi', 'en'],
    desc: '大 Boss 杰瑞有 8 格血。答对一题扔一块奶酪砸它，连对 3 题会暴击！',
    fit: '放在每一站的 Boss 关，制造“打大怪”的高潮。',
    start(subj) {
      const st = shell(this, subj, `<div class="arena"><div class="hero"><img src="img/lucas.jpg" alt=""><span>Lucas 猫</span></div>
        <div class="foe" id="foe"><div class="hp" id="hp"></div><span class="foe-e">🐭</span><span class="foe-say" id="fsay">来呀！</span></div><span class="shot" id="shot">🧀</span></div>
        <div class="bossq" id="bq"></div><div class="choices n3" id="ch"></div><div class="combo" id="combo"></div>`);
      let hp = 8, combo = 0;
      const drawHp = () => { $('#hp').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i < hp ? 'on' : ''}"></i>`).join(''); };
      const next = () => {
        const q = Q[subj](3);
        $('#bq').innerHTML = q.show; $('#bq').onclick = () => say(q.speak); say(q.speak);
        $('#ch').innerHTML = q.choices.map((v) => `<button class="choice" data-v="${v}">${q.label(v)}</button>`).join('');
        st.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
          if (b.dataset.v === q.answer) {
            b.classList.add('right'); combo++; score();
            const crit = combo >= 3; const dmg = crit ? 2 : 1;
            const shot = $('#shot'); shot.classList.remove('fly'); void shot.offsetWidth; shot.classList.add('fly'); fx.zap();
            later(() => {
              hp = Math.max(0, hp - dmg); drawHp(); fx.bonk(); $('#foe').classList.add('hit'); $('#fsay').textContent = crit ? '啊！暴击！' : '哎哟！';
              $('#combo').innerHTML = combo >= 2 ? `<b>${combo} 连击！</b>${crit ? ' 💥暴击 ×2' : ''}` : '';
              if (crit) combo = 0;
              later(() => $('#foe').classList.remove('hit'), 400);
              if (hp <= 0) { $('.foe-e').textContent = '😵'; later(() => finish('打败了 Boss 杰瑞！'), 900); } else later(next, 900);
            }, 450);
          } else { b.classList.add('wrong'); b.disabled = true; fx.bad(); miss(); combo = 0; $('#combo').innerHTML = ''; $('#fsay').textContent = '略略略～打不着！'; }
        });
      };
      drawHp(); next();
    },
  };

  // ================= 10. 60 秒挑战 =================
  const speed = {
    id: 'speed', icon: '⏱️', name: '60 秒挑战', cat: '挑战', subjects: ['math', 'hanzi', 'en'],
    desc: '一分钟内能答对几题？和自己的最高纪录比。',
    fit: '口算熟练度、认字速度。',
    start(subj) {
      const st = shell(this, subj, `<div class="timer"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="tb"/><circle cx="20" cy="20" r="17" class="tf" id="tf"/></svg><b id="tleft">60</b></div>
        <div class="bossq" id="sq"></div><div class="choices n3" id="ch"></div><p class="best" id="best"></p>`);
      const KEY = 'lab-best-' + subj; let best = 0; try { best = +localStorage.getItem(KEY) || 0; } catch (e) { }
      $('#best').textContent = best ? `最高纪录：${best} 题` : '还没有纪录，来创造第一个！';
      let left = 60, over = false;
      const tick = () => {
        left--; $('#tleft').textContent = left; $('#tf').style.strokeDashoffset = (1 - left / 60) * 106.8;
        if (left <= 10) $('#tleft').classList.add('hurry');
        if (left <= 0) { over = true; const n = cur.right; let rec = false; if (n > best) { rec = true; try { localStorage.setItem(KEY, n); } catch (e) { } } return finish(rec ? `新纪录！一分钟答对 ${n} 题！` : `一分钟答对 ${n} 题，最高纪录是 ${best} 题。`); }
        later(tick, 1000);
      };
      const next = () => {
        if (over) return;
        const q = Q[subj](3);
        $('#sq').innerHTML = q.show; $('#sq').onclick = () => say(q.speak); say(q.speak);
        $('#ch').innerHTML = q.choices.map((v) => `<button class="choice" data-v="${v}">${q.label(v)}</button>`).join('');
        st.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
          if (over) return;
          if (b.dataset.v === q.answer) { fx.ok(); score(); next(); } else { fx.bad(); miss(); b.classList.add('wrong'); b.disabled = true; }
        });
      };
      later(tick, 1000); next();
    },
  };

  // ================= 11. 对称补全 =================
  const symmetry = {
    id: 'symmetry', icon: '🪞', name: '对称补全', cat: '思维', subjects: ['logic'], book: '探索篇 2 · 对称图形',
    desc: '左边已经涂好颜色，在右边涂出对称的另一半，像照镜子一样。',
    fit: '几何与空间（对称）。',
    start() {
      const st = shell(this, null, `<p class="tg-name" id="sn"></p><div class="sym" id="sym"></div><div class="row"><button class="big" id="chk">✔️ 检查</button></div>`);
      let round = 0, N = 6, cells = [];
      const COLOR = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28'];
      const load = () => {
        if (round >= 4) return finish('对称小能手！');
        round++; N = round < 3 ? 4 : 6;
        const col = pick(COLOR), half = N / 2;
        cells = Array.from({ length: N * N }, (_, i) => ({ x: i % N, y: Math.floor(i / N), on: false, given: false }));
        const k = round < 3 ? R(3, 4) : R(5, 7);
        shuffle(cells.filter((c) => c.x < half)).slice(0, k).forEach((c) => { c.on = true; c.given = true; });
        $('#sn').textContent = `第 ${round} 关：照着左边，把右边涂成对称的样子`;
        say('照镜子！把右边涂成和左边对称的样子。');
        const sym = $('#sym'); sym.style.setProperty('--n', N); sym.style.setProperty('--c', col);
        sym.innerHTML = cells.map((c, i) => `<button class="sc ${c.x < half ? 'left' : 'right'} ${c.on ? 'on' : ''} ${c.x === half - 1 ? 'mid' : ''}" data-i="${i}"></button>`).join('');
        sym.querySelectorAll('.sc.right').forEach((b) => b.onclick = () => { const c = cells[+b.dataset.i]; c.on = !c.on; b.classList.toggle('on', c.on); fx.tap(); });
      };
      $('#chk').onclick = () => {
        const half = N / 2; let bad = 0;
        cells.filter((c) => c.x >= half).forEach((c) => {
          const m = cells.find((d) => d.y === c.y && d.x === N - 1 - c.x);
          const wrong = c.on !== m.on;
          const el = $(`#sym .sc[data-i="${c.y * N + c.x}"]`); el.classList.toggle('err', wrong); if (wrong) bad++;
        });
        if (!bad) { fx.ok(); score(); say('完全对称，真棒！'); later(load, 1300); } else { fx.bad(); miss(); say(`有 ${bad} 个格子不对，红框的地方再看看。`); }
      };
      load();
    },
  };

  // ================= 12. 空间方位 =================
  const space = {
    id: 'space', icon: '🧭', name: '空间方位', cat: '思维', subjects: ['logic'], book: '探索篇 2 · 空间方位',
    desc: '小猫在房间中间。听指令把奶酪放到小猫的上、下、左、右；后面几关反过来问老鼠在哪边。',
    fit: '几何与空间（方位词）。',
    start() {
      const st = shell(this, null, `<p class="tg-name" id="pn"></p><div class="room" id="room"></div><div class="choices n4" id="ch"></div>`);
      let round = 0;
      const DIRS = { 上面: [0, -1], 下面: [0, 1], 左边: [-1, 0], 右边: [1, 0], 左上角: [-1, -1], 右下角: [1, 1] };
      const next = () => {
        if (round >= 8) return finish('方向感超强！');
        round++;
        const names = round <= 4 ? ['上面', '下面', '左边', '右边'] : Object.keys(DIRS);
        const dir = pick(names), [dx, dy] = DIRS[dir];
        const room = $('#room'); $('#ch').innerHTML = '';
        const cellsHtml = (put) => Array.from({ length: 9 }, (_, i) => { const x = i % 3 - 1, y = Math.floor(i / 3) - 1; return `<button class="rc" data-x="${x}" data-y="${y}">${x === 0 && y === 0 ? '🐱' : put && put[0] === x && put[1] === y ? put[2] : ''}</button>`; }).join('');
        if (round % 2) {
          $('#pn').textContent = `把 🧀 放到小猫的${dir}`; say(`把奶酪放到小猫的${dir}`);
          room.innerHTML = cellsHtml();
          room.querySelectorAll('.rc').forEach((b) => b.onclick = () => {
            const x = +b.dataset.x, y = +b.dataset.y; if (!x && !y) return;
            if (x === dx && y === dy) { b.textContent = '🧀'; fx.ok(); score(); later(next, 1000); } else { fx.bad(); miss(); b.textContent = '❌'; later(() => { b.textContent = ''; }, 600); say(`这里不是${dir}哦`); }
          });
        } else {
          room.innerHTML = cellsHtml([dx, dy, '🐭']);
          $('#pn').textContent = '老鼠在小猫的哪边？'; say('老鼠在小猫的哪边？');
          const opts = shuffle([dir, ...shuffle(names.filter((n) => n !== dir)).slice(0, 3)]);
          $('#ch').innerHTML = opts.map((o) => `<button class="choice" data-v="${o}"><b class="sm">${o}</b></button>`).join('');
          st.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
            if (b.dataset.v === dir) { b.classList.add('right'); fx.ok(); score(); later(next, 1000); } else { b.classList.add('wrong'); b.disabled = true; fx.bad(); miss(); }
          });
        }
      };
      next();
    },
  };

  // ================= 13. 找不同类 =================
  const CATS = {
    水果: ['🍎', '🍌', '🍇', '🍓', '🍉', '🍐', '🍑'], 动物: ['🐶', '🐱', '🐰', '🐯', '🐼', '🐸', '🐵'], 交通工具: ['🚗', '🚌', '🚲', '✈️', '🚂', '⛵', '🚒'],
    衣服: ['👕', '👗', '🧦', '👟', '🧢', '🧥', '🧤'], 文具: ['✏️', '🖍️', '📏', '✂️', '📒', '🎒'], 蔬菜: ['🥕', '🌽', '🥦', '🍆', '🥬', '🥔'],
  };
  const odd = {
    id: 'odd', icon: '🗂️', name: '找不同类', cat: '思维', subjects: ['logic'], book: '探索篇 1 · 多角度分类',
    desc: '4 个东西里有 3 个是一类，找出不一样的那一个。答完会告诉你为什么。',
    fit: '逻辑（分类），顺便学词语。',
    start() {
      const st = shell(this, null, `<p class="tg-name">哪一个和别的不一样？</p><div class="choices n4 big4" id="ch"></div><p class="why" id="why"></p>`);
      let round = 0;
      const next = () => {
        if (round >= 8) return finish('分类小专家！');
        round++; $('#why').textContent = '';
        const [a, b] = shuffle(Object.keys(CATS));
        const three = shuffle(CATS[a].slice()).slice(0, 3), one = pick(CATS[b]);
        const items = shuffle([...three, one]);
        say('哪一个和别的不一样？');
        $('#ch').innerHTML = items.map((v) => `<button class="choice" data-v="${v}"><b class="emo">${v}</b></button>`).join('');
        st.querySelectorAll('.choice').forEach((btn) => btn.onclick = () => {
          if (btn.dataset.v === one) { btn.classList.add('right'); fx.ok(); score(); const t = `${one} 是${b}，其他都是${a}。`; $('#why').textContent = t; say(t); later(next, 2200); }
          else { btn.classList.add('wrong'); btn.disabled = true; fx.bad(); miss(); }
        });
      };
      next();
    },
  };

  // ================= 14. 图画数独 =================
  const sudoku = {
    id: 'sudoku', icon: '🔢', name: '图画数独', cat: '思维', subjects: ['logic'], book: '探索篇 · 数独启蒙',
    desc: '4×4 的格子，每一行、每一列、每个小方块里，四种图案都只能出现一次。',
    fit: '逻辑推理（排除法）。',
    start() {
      const st = shell(this, null, `<p class="tg-name" id="dn"></p><div class="sdk" id="sdk"></div><div class="pal" id="pal"></div>`);
      const SYM = ['🐱', '🐭', '🧀', '🚗'];
      let round = 0, grid, sol, given, sel = -1;
      const make = () => {
        const base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
        const map = shuffle([0, 1, 2, 3]);
        let rows = base.map((r) => r.map((v) => map[v]));
        if (Math.random() < 0.5) rows = [rows[1], rows[0], rows[3], rows[2]];
        if (Math.random() < 0.5) rows = rows.map((r) => [r[1], r[0], r[3], r[2]]);
        return rows.flat();
      };
      const draw = () => {
        $('#sdk').innerHTML = grid.map((v, i) => `<button class="sq ${given.has(i) ? 'given' : ''} ${i === sel ? 'sel' : ''} ${(Math.floor(i / 4) < 2) !== (i % 4 < 2) ? 'shade' : ''}" data-i="${i}">${v === null ? '' : SYM[v]}</button>`).join('');
        $('#sdk').querySelectorAll('.sq').forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (given.has(i) || grid[i] !== null) return; sel = i; fx.tap(); draw(); });
      };
      const load = () => {
        if (round >= 3) return finish('数独小侦探！');
        round++; sol = make(); sel = -1;
        const blanks = new Set(shuffle([...Array(16).keys()]).slice(0, round === 1 ? 4 : round === 2 ? 6 : 8));
        grid = sol.map((v, i) => (blanks.has(i) ? null : v));
        given = new Set([...Array(16).keys()].filter((i) => !blanks.has(i)));
        $('#dn').textContent = `第 ${round} 关：每行、每列、每个小方块，🐱🐭🧀🚗 都只能有一个`;
        say('先点一个空格子，再选图案。每一行、每一列、每个小方块里，四个图案都只能出现一次。');
        draw();
      };
      $('#pal').innerHTML = SYM.map((s, k) => `<button class="choice" data-k="${k}"><b class="emo">${s}</b></button>`).join('');
      $('#pal').querySelectorAll('.choice').forEach((b) => b.onclick = () => {
        if (sel < 0) { say('先点一个空格子'); return; }
        const k = +b.dataset.k;
        if (sol[sel] === k) { grid[sel] = k; fx.ok(); score(); sel = -1; draw(); if (grid.every((v) => v !== null)) { say('全部填对啦！'); later(load, 1400); } }
        else { fx.bad(); miss(); say('放这里会重复哦，看看同一行、同一列。'); }
      });
      load();
    },
  };

  // ================= 15. 排队问题 =================
  const queue = {
    id: 'queue', icon: '🧒', name: '排队问题', cat: '思维', subjects: ['logic'], book: '飞跃篇 · 排队的学问（大班预习）',
    desc: '小朋友排成一队，Lucas 在里面。从前数第几、从后数第几、一共几个人？',
    fit: '序数、数数推理，大班内容可以提前玩。',
    start() {
      const st = shell(this, null, `<p class="tg-name" id="qn"></p><div class="line" id="line"></div><div class="choices n4" id="ch"></div>`);
      let round = 0;
      const KIDS = ['👦', '👧', '🧒', '👱', '👩‍🦱', '🧑‍🦰'];
      const next = () => {
        if (round >= 6) return finish('排队问题难不倒你！');
        round++;
        const n = R(5, 9), me = R(1, n), front = me, back = n - me + 1;
        const kind = round <= 2 ? 'front' : round <= 4 ? 'back' : 'total';
        const show = kind === 'total';
        $('#line').innerHTML = `<span class="flag">⬅️ 队头</span>` + Array.from({ length: n }, (_, i) => i + 1 === me ? `<span class="kid me"><img src="img/lucas.jpg" alt=""></span>` : `<span class="kid ${show ? 'cover' : ''}">${show ? '❓' : pick(KIDS)}</span>`).join('');
        let q, ans;
        if (kind === 'front') { q = 'Lucas 从前面数是第几个？'; ans = front; }
        else if (kind === 'back') { q = 'Lucas 从后面数是第几个？'; ans = back; }
        else { q = `Lucas 从前面数是第 ${front} 个，从后面数是第 ${back} 个，这一队一共有几个人？`; ans = n; }
        $('#qn').textContent = q; say(q);
        const opts = shuffle([...new Set([ans, ans + 1, Math.max(1, ans - 1), front + back, ans + 2])].slice(0, 4));
        $('#ch').innerHTML = opts.map((v) => `<button class="choice" data-v="${v}"><b>${v}</b></button>`).join('');
        st.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
          if (+b.dataset.v === ans) { b.classList.add('right'); fx.ok(); score(); st.querySelectorAll('.kid.cover').forEach((k) => { k.classList.remove('cover'); k.textContent = pick(KIDS); }); later(next, 1600); }
          else { b.classList.add('wrong'); b.disabled = true; fx.bad(); miss(); say(kind === 'total' ? `前面数到 Lucas 是 ${front} 个，后面数到 Lucas 是 ${back} 个，Lucas 被数了两次哦。` : '用手指一个一个数一数。'); }
        });
      };
      next();
    },
  };

  // ================= 16. 数正方体 =================
  function cubeSVG(h) { // h[行][列] 高度，等轴测画法
    const W = 22, H = 12, Z = 24; let out = '';
    const rows = h.length, cols = h[0].length;
    // 从远到近画（r+c 小的在后面），被挡住的先画，前面的盖在上面
    const order = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) order.push([r, c]);
    order.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    for (const [r, c] of order) for (let z = 0; z < h[r][c]; z++) {
      const x = 120 + (c - r) * W, y = 70 + (c + r) * H - z * Z;
      out += `<g><polygon points="${x},${y} ${x + W},${y + H} ${x},${y + 2 * H} ${x - W},${y + H}" fill="#ffd54f" stroke="#8d6e63"/>
        <polygon points="${x - W},${y + H} ${x},${y + 2 * H} ${x},${y + 2 * H + Z} ${x - W},${y + H + Z}" fill="#ffb300" stroke="#8d6e63"/>
        <polygon points="${x + W},${y + H} ${x},${y + 2 * H} ${x},${y + 2 * H + Z} ${x + W},${y + H + Z}" fill="#ff8f00" stroke="#8d6e63"/></g>`;
    }
    return `<svg class="cubes" viewBox="20 0 200 170">${out}</svg>`;
  }
  const cubes = {
    id: 'cubes', icon: '🧊', name: '数正方体', cat: '思维', subjects: ['logic'], book: '飞跃篇 · 巧数正方体（大班预习）',
    desc: '数一数一共有几个小正方体。注意被挡住、看不见的也要算！',
    fit: '空间想象，大班内容可以提前玩。',
    start() {
      const st = shell(this, null, `<p class="tg-name">一共有几个小正方体？</p><div class="cubebox" id="cb"></div><div class="choices n4" id="ch"></div>`);
      let round = 0;
      const next = () => {
        if (round >= 6) return finish('空间小达人！');
        round++;
        const rows = round <= 2 ? 1 : 2, cols = round <= 2 ? R(2, 3) : R(2, 3), maxH = round <= 2 ? 2 : 3;
        const h = Array.from({ length: rows }, () => Array.from({ length: cols }, () => R(1, maxH)));
        // 后排不能比前排矮太多，避免完全看不见
        const ans = h.flat().reduce((a, b) => a + b, 0);
        $('#cb').innerHTML = cubeSVG(h);
        say('数一数，一共有几个小正方体？看不见的也要算哦。');
        const opts = shuffle([...new Set([ans, ans + 1, ans - 1, ans + 2].filter((v) => v > 0))].slice(0, 4));
        $('#ch').innerHTML = opts.map((v) => `<button class="choice" data-v="${v}"><b>${v}</b></button>`).join('');
        st.querySelectorAll('.choice').forEach((b) => b.onclick = () => {
          if (+b.dataset.v === ans) { b.classList.add('right'); fx.ok(); score(); say(`一共 ${ans} 个！`); later(next, 1500); }
          else { b.classList.add('wrong'); b.disabled = true; fx.bad(); miss(); say('一列一列地数，下面垫着的也要数上。'); }
        });
      };
      next();
    },
  };

  const GAMES = [racer, whack, balloon, boss, speed, feed, memory, tangram, symmetry, space, odd, sudoku, balance, code, queue, cubes];
  const CAT = { 反应: '⚡ 反应类：节奏快、刺激，换个方式做现有的题', 挑战: '🏆 挑战类：有对手、有纪录', 动手: '✋ 动手类：拖、点、喂，边玩边学', 思维: '🧠 思维类：对齐摩比爱数学的“几何与空间、逻辑与推理”' };

  // ================= 声音样本 =================
  const VOICES = [
    ['zh-current.mp3', '现在用的系统声音（对比用）', '中文'],
    ['zh-xiaoyi.mp3', '晓伊 · 活泼小姐姐（卡通风）', '中文'],
    ['zh-xiaoyi-cute.mp3', '晓伊 · 调高音调、放慢一点（更可爱）', '中文'],
    ['zh-yunxia.mp3', '云夏 · 可爱小男孩（卡通风）', '中文'],
    ['zh-xiaoxiao.mp3', '晓晓 · 温柔大姐姐', '中文'],
    ['en-current.mp3', '现在用的系统声音（对比用）', '英文'],
    ['en-ana.mp3', 'Ana · 卡通小女孩', '英文'],
    ['en-emma.mp3', 'Emma · 开朗清楚', '英文'],
    ['en-ava.mp3', 'Ava · 温柔亲切', '英文'],
  ];


  // ================= 新方案（草案） =================
  const PLAN = `
  <section class="lh-sec plan"><h2>📋 新游戏方案（草案，等你挑选后再定）</h2>
  <details open><summary>一、设计思路：怎么从“做题”变成“玩游戏”</summary>
    <ol>
      <li><b>把学习藏进玩法里</b>：赛车换道、打老鼠、喂怪兽、拼七巧板……玩法本身就在用知识，而不是“做选择题 → 得奖励”。</li>
      <li><b>每关换着玩</b>：一关 8 题不再全是选择题，会从玩法池里轮流抽 2～3 种玩法，最后用 Boss 战或 60 秒挑战收尾。</li>
      <li><b>保留原来的好东西</b>：世界地图和城堡、一关 3 分钟、答错温和提示、错题回炉复习、三种收藏奖励、妈妈的录音、多设备同步，全部保留。</li>
      <li><b>对齐他现在的教材</b>：摩比爱数学探索篇 4、摩比爱识字上册、RAZ Level C 第 30 课左右。</li>
      <li><b>贴他的兴趣</b>：猫抓老鼠 + 汽车，赛车、编程小车、工程车都往这上面靠。</li>
    </ol></details>
  <details open><summary>二、新的世界地图</summary>
    <table class="pt"><tr><th>岛</th><th>学什么</th><th>对应教材</th><th>主要玩法（编号见下方）</th></tr>
      <tr><td>🧀 Jerry 探险岛</td><td>计算：加减乘除、钟表、人民币、规律</td><td>摩比数学“数与运算”（游戏已超前，保留现有 30 关）</td><td>1 赛车 · 3 气球 · 4 Boss · 5 60秒 · 6 喂怪兽(数数)</td></tr>
      <tr><td>🧩 <b>新：思维迷宫岛</b></td><td>几何与空间、逻辑与推理</td><td>摩比数学探索 1→6 顺序：分类、方位、对称、七巧板(探索4)、数独、行列；后面接飞跃篇预习</td><td>8 七巧板 · 9 对称 · 10 方位 · 11 分类 · 12 数独 · 13 天平 · 14 编程小车 · 15 排队 · 16 数正方体</td></tr>
      <tr><td>🏮 汉字城堡山</td><td>认字 + 词语 + 句子</td><td>摩比爱识字上册（等你拍目录，按书重排）</td><td>2 打老鼠 · 7 翻牌 · 3 气球 · 1 赛车；新增“易混字”专项（长/短、左/右、春/秋）</td></tr>
      <tr><td>🍭 ABC 糖果岛</td><td>听词、认读、拼读、句子</td><td>RAZ aa–C（C 级第 30 课附近的主题优先）</td><td>1 赛车 · 2 打老鼠(高频词) · 6 喂怪兽(拼单词) · 7 翻牌；第 1–15 关加“快速通道”</td></tr>
      <tr><td>🎵 可选新岛</td><td>拼音、古诗</td><td>摩比爱语文里有拼音 1–3 册、古诗 4 册</td><td>听音选拼音、古诗填字（你决定要不要）</td></tr>
      <tr><td>🦉 成语森林</td><td>成语</td><td>等你给素材</td><td>—</td></tr>
      <tr><td>🚢 宝物港口</td><td>收藏</td><td>—</td><td>汽车 / 动物明信片 / 冰箱贴（不变）</td></tr>
    </table></details>
  <details open><summary>三、换声音</summary>
    <ul>
      <li>现在题目用的是 iPad 自带的系统朗读，所以听着像机器。</li>
      <li>新方案：选定一个可爱的声音后，我把<b>所有题目、提示、学习卡的朗读提前生成成音频</b>放进游戏。汉字、英文的内容是固定的，可以全部生成；数学的数字会变，就用“数字 + 固定句子”拼起来读。离线也能用，大约增加 15～25 MB。</li>
      <li>妈妈和又又姐姐的录音继续用在夸奖、鼓励这些地方。</li>
      <li>候选声音在本页最下面，可以直接点播放对比。说明：这些是微软的“神经网络语音”，我用开源工具 edge-tts 生成（走的是 Edge 浏览器朗读功能的非官方接口），只给 Lucas 家里自用。</li>
    </ul></details>
  <details open><summary>四、做的顺序</summary>
    <ol>
      <li><b>你挑</b>：在下面试玩，告诉我喜欢的玩法编号，以及中文、英文各选哪个声音。</li>
      <li><b>先换声音</b>：影响所有科目，效果最明显。</li>
      <li><b>Jerry 岛、英文岛换玩法</b>：题目不变，换成你挑的玩法。</li>
      <li><b>新建思维迷宫岛</b>：按摩比探索篇的顺序排关卡。</li>
      <li><b>汉字岛按教材重排</b>，加易混字专项（需要识字上册的目录照片）。</li>
      <li><b>拼音、古诗岛</b>（如果你需要）。</li>
    </ol></details>
  <details open><summary>五、需要你决定或提供</summary>
    <ul>
      <li>☐ 喜欢的玩法编号（可以多选，不喜欢的直接划掉）</li>
      <li>☐ 声音：中文选哪个，英文选哪个</li>
      <li>☐ 照片：《摩比爱识字》上册的目录或字表、《摩比爱数学》探索篇 4 的目录</li>
      <li>☐ 要不要加拼音岛、古诗岛</li>
    </ul></details>
  </section>`;

  // ================= 首页 =================
  function home() {
    clearTimers(); speechSynthesis && speechSynthesis.cancel(); cur = null;
    root.className = 'lab-home';
    const cats = ['反应', '挑战', '动手', '思维'];
    root.innerHTML = `
      <header class="lh-head"><h1>🧪 Lucas 的游戏实验室</h1>
        <p>这里是新玩法的<b>试玩样品</b>（共 ${GAMES.length} 种），用的都是正式游戏里的题库。请和 Lucas 一起试玩，<b>喜欢的告诉我编号</b>，我再正式放进探险地图。这里的成绩不会影响正式游戏。</p>
        <a class="pill" href="./">◀ 回正式游戏</a></header>
      ${PLAN}
      <section class="lh-sec"><h2>🎮 下面是 ${GAMES.length} 种新玩法的试玩（点科目按钮就能玩）</h2></section>
      ${cats.map((c) => `<section class="lh-sec"><h2>${CAT[c]}</h2><div class="lh-grid">
        ${GAMES.filter((g) => g.cat === c).map((g) => `<div class="lh-card">
          <div class="lh-top"><span class="lh-no">${GAMES.indexOf(g) + 1}</span><span class="lh-icon">${g.icon}</span><div><b>${g.name}</b>${g.book ? `<small class="book">📘 ${g.book}</small>` : ''}</div></div>
          <p>${g.desc}</p><p class="fit">适合：${g.fit}</p>
          <div class="lh-btns">${g.subjects.map((s) => `<button class="mini go" data-g="${g.id}" data-s="${s}">${{ math: '🔢 数学', hanzi: '🀄 汉字', en: '🔤 英文', sight: '👁️ 高频词', logic: '▶ 开始玩', count: '🍎 数数', spell: '🔤 拼单词' }[s]}</button>`).join('')}</div>
        </div>`).join('')}</div></section>`).join('')}
      <section class="lh-sec voices"><h2>🔊 换声音：听一听，选一个最喜欢的</h2>
        <p>现在题目是用 iPad 自带的系统声音读的，听起来比较像机器。下面是几种更自然的“神经网络”声音，读的都是游戏里真实的题目。选好后，我会把所有题目、提示、学习卡的朗读<b>提前生成成音频</b>放进游戏，离线也能用。</p>
        <div class="vlist">${VOICES.map(([f, n, l]) => `<div class="vrow"><span class="vlang">${l}</span><span class="vname">${n}</span><audio controls preload="none" src="lab/voices/${f}"></audio></div>`).join('')}</div>
      </section>`;
    root.querySelectorAll('.go').forEach((b) => b.onclick = () => { audio(); fx.tap(); GAMES.find((g) => g.id === b.dataset.g).start(b.dataset.s); });
    window.scrollTo(0, 0);
  }

  document.addEventListener('gesturestart', (e) => e.preventDefault());
  home();
  window.LAB = { GAMES, home };
})();
