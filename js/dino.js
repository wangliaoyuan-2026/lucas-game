// 立体书园：先选一本书（恐龙、海洋……），翻开书页，动物会立起来；点动物听介绍，点“看详细”看身体、大小、食物和动画；最后玩小挑战得动物卡
// 加一本新书：写一个 content/xxx.js（格式和 content/ocean.js 一样），再在下面的 BOOKS 里加一项
(function () {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const JELLY = '<svg class="em" viewBox="0 0 40 40"><path d="M5 21C5 9 12 4 20 4s15 5 15 17c-3 3-5-1-7.5 1s-5 2-7.5 0-5-1-7.5 0S8 24 5 21z" fill="#c792ea"/><path d="M11 24c-3 5 2 7 0 13M18 25c-2 5 2 6 0 13M24 25c2 5-2 6 0 13M30 24c3 5-2 7 0 13" stroke="#a86fd6" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="14" cy="12" rx="4" ry="2.6" fill="#fff" opacity=".6"/></svg>';
  // 吃什么：[图标, 名字, 卡片上的话]
  const FOOD = {
    meat: ['🥩', '肉'], plant: ['🌿', '植物'], fish: ['🐟', '鱼'], bug: ['🐛', '虫子和小动物'], mix: ['🍽️', '什么都吃一点', '什么都吃'], guess: ['🔎', '还在研究', '吃什么还在研究'], nectar: ['🌺', '花蜜'], blood: ['🩸', '血'], wood: ['🪵', '木头'], dung: ['💩', '粪球'], sap: ['💧', '植物的汁水', '喝植物的汁水'], snail: ['🐌', '小蜗牛', '宝宝吃小蜗牛'], fruit: ['🍎', '熟透的水果'], rot: ['🍂', '霉菌'], none: ['🌙', '不吃东西', '长大后不吃东西'],
    squid: ['🦑', '鱿鱼'], shell: ['🐚', '贝壳和海螺'], crab: ['🦀', '螃蟹'], shrimp: ['🦐', '小虾和磷虾'], grass: ['🌱', '海草'], jelly: [JELLY, '水母'], seal: ['🦭', '海豹'], plank: ['✨', '浮游生物'], snow: ['❄️', '海雪'], bact: ['🧫', '细菌做的食物'],
  };
  const COMMON = { no: '不对哦，再找一找。', yes: '答对啦！', hub: '欢迎来到立体书园！想看哪一本书？' };
  const BOOKS = [
    {
      id: 'dino', name: '恐龙立体书', icon: '🦖', sub: '恐龙和远古的动物', bg: 'bg-dino', card: '恐龙卡', no: (d) => d.no ? `不是恐龙，是${d.kind}` : '', wait: '🥚',
      eats: ['meat', 'plant', 'fish'], eatQ: (d) => `${d.name}最喜欢吃什么？`, tab: ['🕰️', '什么时候'], eras: ['三叠纪', '侏罗纪', '白垩纪'], now: '今天 👦', src: DINO_BOOK,
      SAY: { open: '翻开恐龙立体书，去看看恐龙吧！', all: '这一页的朋友，你全都找到啦！去玩小挑战吧！', card: '你得到了一张恐龙卡！', full: '二十四张恐龙卡全部集齐啦！你真是恐龙小专家！', none: '玩小挑战，就能得到这张恐龙卡。' },
    },
    {
      id: 'sea', name: '海洋立体书', icon: '🐳', sub: '从海边一直到深海', bg: 'bg-sea', card: '海洋卡', no: (d) => d.no ? `不是鱼，是${d.kind}` : `是${d.kind}`, wait: '🐚',
      eats: ['fish', 'shell', 'crab', 'shrimp', 'grass', 'squid', 'jelly', 'seal'], eatQ: (d) => `${d.name}常常吃什么？`, tab: ['🏠', '住在哪里'], eras: ['海边', '珊瑚礁', '近海', '远洋', '深海', '冰海'], src: OCEAN_BOOK,
      SAY: { open: '翻开海洋立体书，跟着海浪出发吧！', all: '这一页的朋友，你全都找到啦！去玩小挑战吧！', card: '你得到了一张海洋卡！', full: '三十一张海洋卡全部集齐啦！你真是海洋小专家！', none: '玩小挑战，就能得到这张海洋卡。' },
    },
    {
      id: 'sea2', name: '海洋大探险', icon: '🐋', sub: '悬崖、热泉和冰海', bg: 'bg-sea', card: '探险卡', no: (d) => d.thing ? '' : d.no ? `不是鱼，是${d.kind}` : `是${d.kind}`, wait: '🐋',
      eats: ['fish', 'shell', 'crab', 'shrimp', 'squid', 'jelly'], eatQ: (d) => `${d.name}常常吃什么？`, tab: ['🏠', '住在哪里'], eras: ['海边', '珊瑚礁', '近海', '远洋', '深海', '冰海'], src: OCEAN2_BOOK,
      SAY: { open: '翻开海洋大探险，坐上潜水艇出发吧！', all: '这一页的朋友，你全都找到啦！去玩小挑战吧！', card: '你得到了一张探险卡！', full: '二十五张探险卡全部集齐啦！你真是海洋探险家！', none: '玩小挑战，就能得到这张探险卡。' },
    },
    {
      id: 'insect', name: '昆虫立体书', icon: '🦋', sub: '34 种有趣的小虫子', bg: 'bg-insect', card: '昆虫卡', no: (d) => d.no ? `不是昆虫，是${d.kind}` : '', wait: '🐛',
      eats: ['nectar', 'plant', 'bug', 'blood', 'wood', 'dung', 'mix', 'sap', 'snail', 'fruit', 'rot'], eatQ: (d) => `${d.name}吃什么？`, tab: ['🏠', '住在哪里'], eras: ['花丛', '树上', '草丛', '水里', '地下', '空中'], src: INSECT_BOOK,
      SAY: { open: '翻开昆虫立体书，去看看昆虫吧！', all: '这一页的朋友，你全都找到啦！去玩小挑战吧！', card: '你得到了一张昆虫卡！', full: '三十四张昆虫卡全部集齐啦！你真是昆虫小专家！', none: '玩小挑战，就能得到这张昆虫卡。' },
    },
  ];
  let B = BOOKS[0];   // 正在看的书
  const find = (d) => `请找到${d.name}。`, shadow = '猜一猜，这是谁的影子？';
  const long = (d) => d.long ? d.long : d.cars === '半' ? `${d.name}比较小，身体加尾巴，只有半辆小汽车那么长。` : `${d.name}从头到尾，大约有${d.cars}辆小汽车那么长。`;
  // 小游戏里说的话
  const GSAY = {
    dig: '用手指当刷子，轻轻刷掉沙子，看看下面藏着什么！', dug: '挖出来啦！是一具霸王龙的骨架！你真是小小古生物学家！',
    join: '很久很久以前，所有的大陆是连在一起的。把它们拖回去，拼成一整块吧！', joined: '拼好啦！这就是盘古大陆。最早的恐龙，就走在这块大陆上。', split: '后来，大陆慢慢地分开了，每年只移动几厘米，变成了今天的样子。',
    long: '哪一只最长？', tall: '哪一只抬起头来最高？', small: '哪一只最小？', bigEnd: '你把恐龙的大小都比清楚啦！',
    story: '恐龙是怎么消失的？从最先发生的开始，一张一张点一点。', bird: '小鸟就是恐龙的后代！所以，恐龙其实没有全部消失，它们还在天上飞呢！',
  };
  const STORY = [['<span class="fall">☄️</span>', '小行星来了', '第一，一颗很大很大的小行星，撞上了地球。'], ['☁️', '天变暗了', '第二，灰尘飞到天上，挡住了太阳，天变得又暗又冷。'], ['🥀', '植物变少了', '第三，没有阳光，植物长不好，很多动物找不到吃的。'], ['🐦', '小鸟留下来了', '最后，有一些很早很早的小鸟活了下来。']];
  // 大陆的样子（简化过）：g 是轮廓 [经度, 纬度]，now 是今天的位置，old 是拼成盘古大陆时的位置 [横, 竖, 转多少度]
  const LAND = [
    { id: 'eu', name: '欧亚大陆', c: '#f2a65a', o: [75, 48], now: [690, 165, 0], old: [646, 140, -20], g: [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [5, 53], [10, 57], [5, 60], [14, 68], [28, 71], [42, 67], [60, 69], [70, 73], [100, 77], [125, 73], [160, 70], [178, 66], [163, 61], [160, 52], [152, 60], [137, 54], [140, 48], [128, 41], [126, 35], [121, 39], [121, 30], [110, 21], [106, 10], [100, 13], [103, 2], [96, 17], [90, 22], [80, 26], [66, 25], [57, 26], [48, 30], [36, 36], [27, 37], [23, 38], [18, 40], [12, 44], [3, 42]] },
    { id: 'na', name: '北美洲', c: '#7fb069', o: [-97, 48], now: [175, 170, 0], old: [428, 206, 20], g: [[-166, 66], [-156, 71], [-125, 70], [-95, 71], [-82, 68], [-93, 59], [-81, 52], [-77, 60], [-65, 59], [-56, 52], [-66, 45], [-75, 39], [-76, 35], [-81, 30], [-80, 25], [-84, 30], [-95, 29], [-97, 22], [-91, 18], [-87, 21], [-83, 10], [-95, 16], [-106, 23], [-114, 31], [-122, 37], [-125, 48], [-135, 58], [-152, 60], [-163, 56]], g2: [[-42, 60], [-20, 73], [-20, 81], [-60, 82], [-70, 77], [-54, 68]] },
    { id: 'sa', name: '南美洲', c: '#e4c14f', o: [-60, -18], now: [290, 370, 0], old: [480, 366, -35], g: [[-77, 8], [-71, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -15], [-41, -22], [-48, -27], [-57, -37], [-65, -43], [-69, -52], [-74, -51], [-72, -35], [-70, -18], [-80, -5]] },
    { id: 'af', name: '非洲', c: '#d9785f', o: [18, 5], now: [510, 310, 0], old: [545, 300, 0], g: [[-6, 35], [10, 37], [20, 31], [32, 31], [37, 20], [43, 11], [51, 11], [41, -3], [40, -15], [35, -22], [30, -32], [19, -34], [13, -20], [12, -5], [9, 4], [-5, 5], [-16, 13], [-16, 24]] },
    { id: 'in', name: '印度', c: '#c98bc0', o: [79, 21], now: [702, 238, 0], old: [640, 372, -30], g: [[68, 24], [74, 31], [88, 26], [90, 22], [82, 16], [79, 9], [76, 11], [72, 20]] },
    { id: 'an', name: '南极洲', c: '#dfeaf2', o: [0, 0], now: [560, 508, 0], old: [602, 450, 0], g: null },
    { id: 'au', name: '大洋洲', c: '#ef8e8e', o: [134, -25], now: [850, 385, 0], old: [692, 424, 40], g: [[114, -22], [122, -17], [131, -11], [136, -12], [140, -17], [143, -11], [146, -19], [153, -27], [150, -37], [141, -38], [131, -31], [118, -35], [115, -33]] },
  ];
  for (const b of BOOKS) { b.pages = b.src.filter((p) => p.open); b.all = b.pages.flatMap((p) => p.dinos); b.dinos = b.all.filter((d) => !d.thing); b.pages.forEach((p) => { p.book = b; }); }
  const PAGES = BOOKS.flatMap((b) => b.pages), ALL = BOOKS.flatMap((b) => b.all), DINOS = ALL.filter((d) => !d.thing);   // DINOS：有卡片的动物；ALL：还包括化石和工具
  // 所有会朗读的句子（生成声音时用）
  const LINES = [...Object.values(COMMON), ...BOOKS.flatMap((b) => [b.name + '。', ...Object.values(b.SAY)]), shadow, ...PAGES.flatMap((p) => [p.name + '。', p.hello, p.done, p.spot.say, ...(p.games || []).flatMap((g) => [g.ask, g.end, ...(g.rounds || []).map((r) => r[0])]), ...p.flaps.map((f) => f.say), ...p.dinos.filter((d) => !d.thing).map(p.book.eatQ)]),
    ...ALL.flatMap((d) => [d.name + '。', d.say, ...d.parts.map((x) => x[3]), ...(d.thing ? [] : [d.eat, d.when, d.clue, d.hid, find(d), long(d)])]),
    ...Object.values(FOOD).map((f) => f[1] + '。'), ...Object.values(GSAY), ...STORY.map((x) => x[2]), ...LAND.map((x) => x.name + '。')].filter(Boolean);

  // ---------- 图片和视频：单独存放，不会因为游戏更新而重新下载 ----------
  const CACHE = 'lucas-dino', urls = {}, going = {}, got = {}, quiet = {};   // got：每个文件已经下了多少字节；quiet：后台正在下的文件
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), soon = (p, ms) => Promise.race([p, nap(ms).then(() => { throw new Error('slow'); })]);
  let front = 0, like = new Set();   // front：有人在等着看；like：正在看的那本书的图片
  // 下载一个文件；15 秒一点都没有收到就算断了，马上重来
  async function grab(name, url, size, ab, again) {
    let t; const kick = () => { clearTimeout(t); t = setTimeout(() => ab.abort(), 15000); }; kick(); got[name] = 0;
    try {
      const r = await fetch(url, { signal: ab.signal, cache: again ? 'reload' : 'default' }); if (!r.ok) throw new Error(r.status);
      if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); if (b.byteLength !== size) throw new Error('size'); return b; }
      const rd = r.body.getReader(), out = new Uint8Array(size); let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; if (n + value.length > size) { ab.abort(); throw new Error('size'); } out.set(value, n); got[name] = n += value.length; kick(); }
      if (n !== size) throw new Error('size'); return out.buffer;
    } finally { clearTimeout(t); }
  }
  function media(name, n = 0, back = false) {
    if (urls[name]) return Promise.resolve(urls[name]);
    if (!back) delete quiet[name];
    if (going[name]) return going[name];
    const ab = new AbortController(); if (back) quiet[name] = ab;
    return going[name] = (async () => {
      const [v, size] = DINO_MEDIA[name], url = `img/dino/${name}?v=${v}`; let c = null, b = null;
      // iPad 的存储偶尔会卡住没反应：最多等 4 秒，等不到就直接从网上下
      try { c = await soon(caches.open(CACHE), 4000); const hit = await soon(c.match(url), 4000); if (hit) { b = await soon(hit.arrayBuffer(), 4000); if (b.byteLength !== size) b = null; } } catch (e) { }
      if (!b) {
        b = await grab(name, n ? `${url}-${n}` : url, size, ab, n > 0);
        if (c) keep(c, name, url, b.slice(0));   // 存起来不用等
      }
      got[name] = size;
      return urls[name] = URL.createObjectURL(new Blob([b], { type: name.endsWith('.mp4') ? 'video/mp4' : 'image/webp' }));
    })().finally(() => { delete going[name]; delete quiet[name]; });
  }
  async function keep(c, name, url, b) { try { await c.put(url, new Response(b)); for (const k of await c.keys()) if (new URL(k.url).pathname.endsWith('/' + name) && !k.url.endsWith(url)) await c.delete(k); } catch (e) { } }
  // 马上要看的：后台下载先让路，同时下 4 个，失败了自动再试
  async function rush(names, on = () => true) {
    const todo = [...new Set(names)].filter((n) => !urls[n]); let bad = null; if (!todo.length) return;
    front++; if (window.Voice) Voice.hold(true); for (const n in quiet) if (!todo.includes(n)) quiet[n].abort();
    const worker = async () => { while (todo.length && !bad && on()) { const f = todo.shift(); for (let n = 0; on(); n++) try { await media(f, n); break; } catch (e) { if (n >= 3) { bad = e; break; } await nap(800 * (n + 1)); } } };
    try { await Promise.all([worker(), worker(), worker(), worker()]); } finally { front--; if (!front && window.Voice) Voice.hold(false); }
    if (bad) throw bad;
  }
  // 进游戏后在后台慢慢下，下好以后没网也能看：先下正在看的书，再下别的图片，最后下动画；没下成的过一会儿再试
  async function preload() {
    const todo = Object.keys(DINO_MEDIA).sort((a, b) => a.endsWith('.mp4') - b.endsWith('.mp4')); let bad = 0;
    while (todo.length) {
      if (front) { await nap(400); continue; }
      const f = todo.splice(Math.max(0, todo.findIndex((n) => like.has(n))), 1)[0];
      try { await media(f, bad, true); bad = 0; } catch (e) { todo.push(f); if (!front) await nap(Math.min(30000, 2000 * ++bad)); }
    }
  }

  let ctx = null, page = null, me = null;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const my = () => ctx.data(), alive = () => ctx.alive(me);
  const img = (d, cls = '') => `<img class="${cls}" src="${urls[d.id + '.webp']}" alt="${d.name}" draggable="false">`;
  // 告诉样式图片的宽高比，竖长的图才不会超出画面
  const fitted = (d) => img(d).replace('<img', `<img onload="this.parentNode.style.setProperty('--r', this.naturalWidth / this.naturalHeight)"`);
  const see = (list, id) => { const D = my(); if (!D[list].includes(id)) { D[list].push(id); ctx.save(); } };
  const leave = () => { ctx.hush(); ctx.end(); ctx.home(); };
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  const talk = (...x) => ctx.talk(...x);

  // ---------- 立体书园：书架上选一本书 ----------
  function open(c) {
    ctx = c; me = ctx.begin(); const D = my(); if (window.Voice) Voice.prefer('dino');   // 先下载立体书的声音
    ctx.screen(`<div class="dn dn-hub"><header class="bar"><button class="pill" id="back">◀ 世界地图</button><div class="dn-title">📚 立体书园</div><span class="pill ghosty">🃏 ${D.cards.length}/${DINOS.length}</span></header>
      <div class="dn-shelf">${BOOKS.map((b) => `<button class="dn-bk ${b.id}" data-id="${b.id}"><i>${b.icon}</i><b>${b.name}</b><small>${b.sub}</small><em>🃏 ${b.dinos.filter((d) => D.cards.includes(d.id)).length}/${b.dinos.length}</em></button>`).join('')}<div class="dn-bk soon"><i>📖</i><b>新书</b><small>以后会有</small></div></div></div>`, 'bg-dino');
    $('#back').onclick = () => { ctx.fx.tap(); leave(); };
    $$('button.dn-bk').forEach((b) => b.onclick = () => { ctx.fx.tap(); B = BOOKS.find((x) => x.id === b.dataset.id); index(); });
    talk(COMMON.hub);
  }
  // ---------- 目录：摊开的书 ----------
  function index() {
    like = new Set(B.pages.flatMap((p) => [p.bg, p.spot.poster, ...p.dinos.flatMap((d) => [d.id + '.webp', d.poster])]));
    const D = my(), got = B.dinos.filter((d) => D.cards.includes(d.id)).length;
    ctx.screen(`<div class="dn dn-index ${B.id}"><header class="bar"><button class="pill" id="back">◀ 书园</button><div class="dn-title">${B.name}</div><button class="pill" id="dCards">🃏 ${got}/${B.dinos.length}</button></header>
      <div class="dn-book">${B.src.map((p) => `<button class="dn-ch ${p.open ? 'on' : ''}" data-id="${p.id}"><i>${p.icon}</i><b>${p.name}</b><small>${p.open ? `${p.dinos[0].thing ? '看过' : '找到'} ${p.dinos.filter((d) => D.seen.includes(d.id)).length}/${p.dinos.length}` : '制作中'}</small></button>`).join('')}</div></div>`, B.bg);
    $('#back').onclick = () => { ctx.fx.tap(); ctx.hush(); open(ctx); };
    $('#dCards').onclick = () => { ctx.fx.tap(); cards(index); };
    $$('.dn-ch').forEach((b) => b.onclick = () => { const p = B.src.find((x) => x.id === b.dataset.id); ctx.fx.tap(); if (p.open) enter(p); });
    talk(B.SAY.open);
  }
  // 图片还没下载好时先等一下，随时可以返回；没网就提示
  async function ready(names, next, back = index) {
    names = [...new Set(names)]; if (names.every((n) => urls[n])) return next();
    const m = me, all = names.reduce((t, n) => t + DINO_MEDIA[n][1], 0); ctx.hush();
    ctx.screen(`<div class="dn"><header class="bar"><button class="pill" id="back">◀ 返回</button><button class="pill" id="dHome">🏠 世界地图</button></header>
      <div class="dn-wait"><i>${B.wait}</i><p>正在打开书…</p><div class="dn-load"><b></b></div><small></small></div></div>`, B.bg);
    const box = $('.dn-wait'), on = () => box.isConnected && me === m && alive();   // 孩子点了返回，就不再等
    $('#back').onclick = () => { ctx.fx.tap(); back(); }; $('#dHome').onclick = () => { ctx.fx.tap(); leave(); };
    const t0 = Date.now(), tick = setInterval(() => {
      if (!on()) return clearInterval(tick);
      const p = Math.min(99, Math.floor(names.reduce((t, n) => t + (urls[n] ? DINO_MEDIA[n][1] : Math.min(got[n] || 0, DINO_MEDIA[n][1])), 0) / all * 100));
      box.querySelector('.dn-load b').style.width = p + '%'; box.querySelector('p').textContent = `正在打开书… ${p}%`;
      if (Date.now() - t0 > 8000) box.querySelector('small').textContent = '网有点慢。可以先返回玩别的，图片会自己接着下载。';
    }, 250);
    try { await rush(names, on); if (on()) next(); } catch (e) {
      if (!on()) return;
      box.innerHTML = `<i>📡</i><p>图片还没有下载好，连上网再试一次。</p><button class="big" id="dAgain">再试一次</button>`;
      $('#dAgain').onclick = () => { ctx.fx.tap(); ready(names, next, back); };
    } finally { clearInterval(tick); }
  }
  // 书页只等这一页的图；小游戏的图等点了小游戏再等
  const gameArt = (g) => [g.img, ...(g.rounds || []).flatMap((r) => r[1].map((id) => id + '.webp'))].filter(Boolean);
  const enter = (p) => ready([p.bg, ...p.dinos.map((d) => d.id + '.webp')], () => show(p, true));

  // ---------- 立体书页 ----------
  function show(p, first) {
    if (ctx.tired()) return leave();
    page = p; const thing = p.dinos[0].thing, word = thing ? '看过' : '找到', D = my(), n = () => p.dinos.filter((d) => D.seen.includes(d.id)).length;
    ctx.screen(`<div class="dn dn-page ${first ? 'pop' : ''} ${p.dark ? 'dark' : ''}">
      <header class="bar"><button class="pill" id="back">◀ 目录</button><div class="dn-title">${p.icon} ${p.name}</div>${thing ? '<span></span>' : '<button class="pill dn-go" id="dQuiz">🎯 小挑战</button>'}</header>
      <div class="dn-view"><div class="dn-stage">
        <img class="dn-bg" src="${urls[p.bg]}" alt="" draggable="false">
        <button class="dn-volc ${p.spot.icon ? 'ico' : ''}" style="left:${p.spot.at[0]}%;top:${p.spot.at[1]}%;width:${p.spot.at[2]}%;height:${p.spot.at[3]}%" aria-label="点一点">${p.spot.icon ? `<span class="fall">${p.spot.icon}</span>` : ''}</button>
        ${(p.signs || []).map((q) => `<span class="dn-sign" style="left:${q[0]}%;bottom:${q[1]}%">${q[2]}</span>`).join('')}
        ${p.flaps.map((f, i) => `<button class="dn-flap" data-i="${i}" style="left:${f.at[0]}%;bottom:${f.at[1]}%" aria-label="翻一翻"><span class="in">${f.in}</span><span class="lid">${f.icon}</span></button>`).join('')}
        ${p.dinos.map((d, i) => `<div class="dn-d ${d.flip ? 'flip' : ''} ${d.air ? 'air' : ''} ${d.flat ? 'flat' : ''} ${D.seen.includes(d.id) ? 'seen' : ''}" data-id="${d.id}" style="left:${d.at[0]}%;bottom:${d.at[1]}%;width:${d.at[2]}%;z-index:${d.z};--i:${i}">
          <span class="sh"></span><button class="pic" aria-label="${d.name}">${img(d)}</button><button class="tag">🔊 ${d.name}</button></div>`).join('')}
      </div></div>
      <div class="dn-card" id="dCard" hidden></div>
      ${p.games ? `<div class="dn-games">${p.games.map((g) => `<button class="big small" data-g="${g.id}">${g.icon} ${g.name}</button>`).join('')}</div>` : ''}
      <div class="dn-count" id="dCount">${word} ${n()}/${p.dinos.length}</div>
      ${first ? '<div class="dn-turn"></div>' : ''}</div>`, B.bg);
    const st = $('.dn-view'); st.scrollLeft = (st.scrollWidth - st.clientWidth) / 2;
    // 矮屏幕（手机横放）上，名牌会被顶栏挡住：往下挪到露出来为止
    const clear = () => { if (!st.isConnected) return window.removeEventListener('resize', clear); const low = $('.dn-page .bar').offsetHeight; $$('.dn-d').forEach((el) => { const g = el.querySelector('.tag'); g.style.top = Math.max(0, low + g.offsetHeight * 1.04 - el.offsetTop) + 'px'; }); };
    clear(); window.addEventListener('resize', clear); $$('.dn-d img').forEach((x) => { if (!x.complete) x.addEventListener('load', clear, { once: true }); });
    const hot = () => { const b = $('#dQuiz') || $('.dn-games button'); if (b) b.classList.add('hot'); }; if (n() === p.dinos.length) hot();
    const tap = (id) => {
      const d = p.dinos.find((x) => x.id === id), el = $(`.dn-d[data-id="${id}"]`), was = n();
      $$('.dn-d.act').forEach((x) => x.classList.remove('act')); el.classList.add('seen', 'act'); replay(el, 'hop'); see('seen', id);
      const c = $('#dCard'); c.hidden = false; replay(c, 'in');
      c.innerHTML = `<div><small>${d.py}</small><b>${d.name}</b></div><p>${d.say}</p><button class="big small" id="dMore">🔍 看详细</button>`;
      $('#dMore').onclick = () => { ctx.fx.tap(); detail(d); };
      $('#dCount').textContent = `${word} ${n()}/${p.dinos.length}`;
      const all = was < p.dinos.length && n() === p.dinos.length; if (all) { hot(); ctx.confetti(24); }
      talk(d.say, all ? p.done || B.SAY.all : null);
    };
    $$('.dn-d').forEach((el) => el.querySelectorAll('button').forEach((b) => b.onclick = () => tap(el.dataset.id)));
    $$('.dn-flap').forEach((b) => b.onclick = () => { ctx.fx.tap(); if (b.classList.toggle('up')) talk(p.flaps[+b.dataset.i].say); });
    $('.dn-volc').onclick = (e) => { if (p.spot.video) { ctx.fx.tap(); return cinema(p.spot); } ctx.fx.tap(); for (let i = 0; i < 5; i++) { const s = document.createElement('i'); s.textContent = p.spot.fx; s.style.animationDelay = i * .18 + 's'; s.style.left = 20 + Math.random() * 40 + '%'; e.currentTarget.append(s); setTimeout(() => s.remove(), 3200); } talk(p.spot.say); };
    $('#back').onclick = () => { ctx.fx.tap(); index(); };
    if ($('#dQuiz')) $('#dQuiz').onclick = () => { ctx.fx.tap(); quiz(p); };
    $$('.dn-games button').forEach((b) => b.onclick = () => { ctx.fx.tap(); const g = p.games.find((x) => x.id === b.dataset.g); ready(gameArt(g), () => GAMES[g.id](p, g), () => show(p)); });
    if (first) { const t = $('.dn-turn'); setTimeout(() => t.remove(), 1100); setTimeout(() => { const e = $('.dn-page'); if (e) e.classList.remove('pop'); }, 2600); talk(p.name + '。', p.hello); }
  }

  // ---------- 放动画 ----------
  function film(host, d, played, fail) {
    host.innerHTML = `<div class="scr"><img src="${urls[d.poster] || ''}" alt=""><button class="play" aria-label="播放">▶</button></div>`;
    const box = host.querySelector('.scr'), btn = host.querySelector('.play');
    const go = async () => {
      btn.textContent = '…'; btn.classList.add('load');
      let u; try { await rush([d.video], () => box.isConnected); if (!box.isConnected) return; u = urls[d.video]; } catch (e) { btn.textContent = '▶'; btn.classList.remove('load'); return fail('动画还没有下载好，连上网再试一次。'); }
      if (!box.isConnected) return;
      let v = box.querySelector('video'); if (!v) { v = document.createElement('video'); v.playsInline = true; v.src = u; v.onended = () => { btn.hidden = false; btn.textContent = '↻'; if (d.after && box.isConnected) d.after(); }; box.insertBefore(v, btn); }
      v.currentTime = 0; btn.classList.remove('load'); btn.textContent = '▶';
      try { await v.play(); btn.hidden = true; played(); } catch (e) { }   // 设备不让自动播放时，再点一下 ▶ 就行
    };
    btn.onclick = go; media(d.poster).then((u) => { const i = box.querySelector('img'); if (i) i.src = u; }).catch(() => { }); go();
  }
  // 书页上点出来的大画面（小行星）
  function cinema(d) {
    ctx.hush(); const o = document.createElement('div'); o.className = 'dn-over'; o.innerHTML = '<div class="dn-film"></div><p></p><button class="pill">✕ 关闭</button>';
    $('.dn-page').append(o); const say = () => { o.querySelector('p').textContent = d.say; talk(d.say); };
    o.querySelector('.pill').onclick = () => { ctx.fx.tap(); ctx.hush(); o.remove(); };
    film(o.firstChild, { ...d, after: say }, () => { }, (t) => { o.querySelector('p').textContent = t; });
  }

  // ---------- 一只恐龙的详细页 ----------
  const CAR = '<svg viewBox="0 0 90 32"><path d="M3 24V15l14-2 9-10h30l13 10 15 3c3 1 4 3 4 8z" fill="#e53935"/><path d="M22 12l7-7h12v7zM44 5h11l9 7H44z" fill="#cdefff"/><circle cx="21" cy="25" r="6.5" fill="#333"/><circle cx="68" cy="25" r="6.5" fill="#333"/><circle cx="21" cy="25" r="2.6" fill="#ddd"/><circle cx="68" cy="25" r="2.6" fill="#ddd"/></svg>';
  const HAND = '<svg viewBox="0 0 114 140"><g fill="#ffd9b8" stroke="#e0a878" stroke-width="3" stroke-linejoin="round"><path d="M22 74C16 60 8 50 4 46c-5-7 5-13 11-7 6 5 12 13 16 18L26 18c-1-10 13-12 15-2l6 34L48 9c0-10 15-10 15 0l1 41 7-35c2-9 16-7 14 3l-7 38 11-23c4-8 16-3 13 5-6 18-13 34-15 52-2 26-14 46-36 46-20 0-28-18-29-62z"/></g></svg>';
  function detail(d) {
    const list = page.dinos, at = list.indexOf(d);
    ctx.screen(`<div class="dn dn-detail"><header class="bar"><button class="pill" id="back">◀ 回书页</button><div class="dn-title"><small>${d.py}</small>${d.name}</div><button class="pill" id="dNext">下一${d.thing ? '个' : '只'} ▶</button></header>
      <div class="dn-main" id="dMain"></div>${B.no(d) ? `<div class="dn-no">${B.no(d)}</div>` : ''}
      <div class="dn-line" id="dLine"></div>
      <nav class="dn-tabs" ${d.thing ? 'hidden' : ''}>${[['body', '🔍', '看身体'], ...(d.thing ? [] : [ d.video ? ['film', '🎬', '看动画'] : null, ['size', '📏', '比大小'], ['eat', (FOOD[d.food] || [])[0], '吃什么'], ['when', ...B.tab]])].filter(Boolean).map(([k, e, t]) => `<button data-k="${k}"><i>${e}</i><b>${t}</b></button>`).join('')}</nav></div>`, B.bg);
    const line = (t) => { $('#dLine').textContent = t; }, main = $('#dMain');
    const VIEW = {
      body(quiet) {
        main.innerHTML = `<div class="dn-body"><div class="fit">${fitted(d)}${d.parts.map((x, i) => `<button class="dot ${x[1] < 16 ? "low" : ""}" data-i="${i}" style="left:${x[0]}%;top:${x[1]}%" aria-label="${x[2]}"></button>`).join('')}</div></div>`;
        main.querySelectorAll('.dot').forEach((b) => b.onclick = () => {
          const x = d.parts[+b.dataset.i]; ctx.fx.tap(); main.querySelectorAll('.dot').forEach((o) => { o.classList.remove('on'); o.innerHTML = ''; });
          b.classList.add('on'); b.innerHTML = `<b>${x[2]}</b>`; line(x[3]); talk(x[3]);
        });
        line(quiet ? d.say : '点一点亮亮的小圆点'); if (quiet) talk(d.say);
      },
      film() { ctx.hush(); line(''); main.innerHTML = '<div class="dn-film"></div>'; film(main.firstChild, d, () => see('films', d.id), line); },
      size() {
        // 恐龙、Lucas、小汽车用同一个比例（m = 一米多少像素），又要放得进画面
        const el = $(`#dMain`), pic = new Image(); pic.src = urls[d.id + '.webp'];
        // 很小的动物和小朋友的手比（手掌连手指约 14 厘米）
        const tiny = () => { const h = d.len * pic.naturalHeight / pic.naturalWidth, W = d.len + .18, m = Math.min(el.clientWidth * .9 / W, el.clientHeight * .8 / Math.max(h, .2)); main.innerHTML = `<div class="dn-size tiny"><div class="ruler" style="width:${W * m}px"><div class="hand" style="width:${.118 * m}px">${HAND}<b>小朋友的手</b></div><div style="width:${d.len * m}px">${img(d)}</div></div>${d.len * m < 60 ? `<div class="zoom">${img(d)}<b>🔍 放大看</b></div>` : ''}</div>`; };
        const draw = () => {
          if (d.len < .6 || d.hand) return tiny();
          const h = d.len * pic.naturalHeight / pic.naturalWidth, W = d.len + 1.9, m = Math.min(el.clientWidth * .95 / W, el.clientHeight * .88 / (Math.max(h, 2) + 1.9)), px = (x) => (x * m).toFixed(1) + 'px';
          const car = `<span style="width:${px(4.5)}">${CAR}</span>`;
          main.innerHTML = `<div class="dn-size" style="--m:${px(1)}"><div class="ruler" style="width:${px(W)}"><div class="lu" style="width:${px(1.3)}">${ctx.rider('kitty', 'happy')}<b>Lucas</b></div><div style="width:${px(d.len)}">${img(d)}</div></div>
            ${d.cars || d.len >= 2.5 ? `<div class="cars" style="width:${px(Math.max(W, 4.6))}">${car.repeat(Math.max(1, Math.round(d.len / 4.5)))}</div>` : ''}</div>`;
        };
        pic.decode().then(() => { if (el.isConnected && $('.dn-tabs .on').dataset.k === 'size') { draw(); window.onresize = () => { if (el.isConnected && el.querySelector('.dn-size')) draw(); else window.onresize = null; }; } }).catch(() => { });
        const s = long(d); line(s); talk(s);
      },
      eat() {
        const f = FOOD[d.food]; main.innerHTML = `<div class="dn-eat"><div class="fit">${fitted(d)}</div><button class="food" aria-label="喂它">${f[0]}</button></div>`;
        main.querySelector('.food').onclick = (e) => { if (d.food === 'none') { ctx.fx.tap(); return talk(d.eat); } ctx.fx.ok(); replay(e.currentTarget, 'fly'); replay(main.querySelector('.fit'), 'nod'); };
        line(d.eat); talk(d.eat);
      },
      when() {
        main.innerHTML = `<div class="dn-when"><div class="fit">${fitted(d)}</div><ol>${B.eras.map((t) => `<li class="${t === d.era ? 'on' : ''}">${t}</li>`).join('')}${B.now ? `<li class="now">${B.now}</li>` : ''}</ol></div>`;
        line(d.when); talk(d.when);
      },
    };
    const go = (k, q) => { $$('.dn-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); VIEW[k](q); };
    $$('.dn-tabs button').forEach((b) => b.onclick = () => { ctx.fx.tap(); go(b.dataset.k); });
    $('#back').onclick = () => { ctx.fx.tap(); ctx.hush(); show(page); };
    $('#dNext').onclick = () => { ctx.fx.tap(); const x = list[(at + 1) % list.length]; see('seen', x.id); detail(x); };
    go('body', true);
  }

  // ---------- 小挑战：3 道题，得一张恐龙卡 ----------
  function makeQuiz(p) {
    const b = p.book, ds = shuffle(p.dinos), three = (d) => shuffle([d, ...shuffle(p.dinos.filter((x) => x !== d)).slice(0, 2)]);
    const eater = p.dinos.filter((x) => b.eats.includes(x.food)), kinds = shuffle(['find', 'shadow', 'clue', 'eat']).slice(0, 3), used = [pick(eater)];   // 能出“吃什么”的恐龙少，先留一只
    return kinds.map((k) => {
      const d = k === 'eat' ? used[0] : ds.find((x) => !used.includes(x)); used.push(d);
      if (k === 'eat') return { k, d, ask: b.eatQ(d), opts: shuffle([d.food, ...shuffle(b.eats.filter((f) => f !== d.food && !(d.also || []).includes(f))).slice(0, 2)]), ok: d.food };
      return { k, d, ask: k === 'find' ? find(d) : k === 'clue' ? d.clue : shadow, opts: three(d).map((x) => x.id), ok: d.id };
    });
  }
  function quiz(p) {
    const Q = makeQuiz(p); let i = 0;
    const ask = () => {
      const q = Q[i]; let busy = false;
      ctx.screen(`<div class="dn dn-quiz"><header class="bar"><button class="pill" id="back">◀ 回书页</button><div class="dn-title">第 ${i + 1} 题 / ${Q.length}</div><button class="pill" id="dAsk">🔊 再听</button></header>
        <h2>${q.ask}</h2>${q.k === 'shadow' || q.k === 'eat' ? `<div class="top ${q.k}">${img(q.d)}</div>` : ''}
        <div class="opts">${q.opts.map((o) => q.k === 'eat' ? `<button data-o="${o}"><i>${FOOD[o][0]}</i><b>${FOOD[o][1]}</b></button>` : `<button data-o="${o}">${img(DINOS.find((x) => x.id === o))}<b>${DINOS.find((x) => x.id === o).name}</b></button>`).join('')}</div></div>`, B.bg);
      $('#back').onclick = () => { ctx.fx.tap(); show(p); }; $('#dAsk').onclick = () => { if (!busy) talk(q.ask); };
      $$('.opts button').forEach((b) => b.onclick = async () => {
        if (busy || b.classList.contains('out')) return;
        if (b.dataset.o !== q.ok) { ctx.fx.bad(); b.classList.add('out'); return talk(COMMON.no); }
        busy = true; ctx.fx.ok(); b.classList.add('yes'); $('.dn-quiz').classList.add('done'); const m = me;
        await Promise.race([talk(COMMON.yes, q.k === 'eat' ? q.d.eat : q.d.name + '。'), new Promise((r) => setTimeout(r, 9000))]);
        if (me !== m || !alive() || !b.isConnected) return;
        if (++i < Q.length) ask(); else prize(p);
      });
      talk(q.ask);
    };
    ask();
  }
  function prize(p) {
    const D = my(), left = p.dinos.filter((d) => !D.cards.includes(d.id)), d = left.length ? pick(left) : pick(p.dinos), fresh = left.length > 0;
    if (fresh) see('cards', d.id); ctx.fx.win(); ctx.confetti(); ctx.save();
    ctx.screen(`<div class="dn dn-prize"><h2>${fresh ? `得到一张${B.card}！` : '太棒了，全部答对！'}</h2>${card(d)}<div class="row"><button class="big" id="dOk">回书页</button><button class="big ghost" id="dMy">🃏 我的${B.card}</button></div></div>`, B.bg);
    $('#dOk').onclick = () => { ctx.fx.tap(); show(p); }; $('#dMy').onclick = () => { ctx.fx.tap(); cards(() => show(p)); };
    talk(ctx.praise(), fresh ? B.SAY.card : null, d.name + '。', fresh && left.length === 1 ? B.SAY.full : null);
  }
  const card = (d, on = true) => `<div class="dn-tc ${on ? '' : 'off'}" data-id="${d.id}"><b>${on ? d.name : '？'}</b><div class="p">${img(d)}${on && d.no ? `<em>${d.kind}</em>` : ''}</div><small>${on ? `${FOOD[d.food][0]} ${FOOD[d.food][2] || '吃' + FOOD[d.food][1]}<br>📏 ${d.size || `约 ${d.len} 米长`}` : '还没得到'}</small></div>`;
  function cards(back) {
    ready(B.dinos.map((d) => d.id + '.webp'), () => {
      const D = my();
      ctx.screen(`<div class="dn dn-cards"><header class="bar"><button class="pill" id="back">◀ 返回</button><div class="dn-title">我的${B.card}</div><div class="pill">${B.dinos.filter((d) => D.cards.includes(d.id)).length}/${B.dinos.length}</div></header><div class="grid">${B.dinos.map((d) => card(d, D.cards.includes(d.id))).join('')}</div></div>`, B.bg);
      $('#back').onclick = () => { ctx.fx.tap(); ctx.hush(); back(); };
      $$('.dn-tc').forEach((b) => b.onclick = () => { const d = DINOS.find((x) => x.id === b.dataset.id); if (!D.cards.includes(d.id)) { ctx.fx.bad(); return talk(COMMON.none); } replay(b, 'hop'); talk(d.say); });
    }, back);
  }
  // ---------- 每一页的小游戏 ----------
  const frame = (p, name, body, cls = '') => {
    ctx.screen(`<div class="dn dn-game ${cls}"><header class="bar"><button class="pill" id="back">◀ 回书页</button><div class="dn-title">${name}</div><button class="pill" id="dAsk">🔊 再听</button></header>${body}</div>`, B.bg);
    $('#back').onclick = () => { ctx.fx.tap(); ctx.hush(); show(p); };
  };
  // 说完再继续；离开这一页就不继续了
  const after = async (parts, next) => { const m = me, el = $('.dn-game'); await Promise.race([talk(...parts), new Promise((r) => setTimeout(r, 14000))]); if (me === m && alive() && el && el.isConnected) next(); };
  const finish = (p, g, extra = '') => {
    ctx.fx.win(); ctx.confetti(); const r = document.createElement('div'); r.className = 'row dn-end'; r.innerHTML = `${extra}<button class="big ghost" id="dAgain">🔁 再玩一次</button><button class="big" id="dOk">回书页</button>`;
    $('.dn-game').append(r); $('#dAgain').onclick = () => { ctx.fx.tap(); GAMES[g.id](p, g); }; $('#dOk').onclick = () => { ctx.fx.tap(); show(p); };
  };
  const GAMES = {
    // 挖化石：手指刷过的地方，沙子就没了
    dig(p, g) {
      frame(p, `${g.icon} ${g.title || '小小挖掘师'}`, `<div class="dn-dig"><div class="pit">${g.img ? `<img src="${urls[g.img]}" alt="化石" draggable="false">` : img(ALL.find((d) => d.id === (g.find || 'skel')))}<canvas></canvas></div></div><div class="dn-meter"><i></i></div>`, 'digging');
      const say = g.ask || GSAY.dig; $('#dAsk').onclick = () => talk(say); talk(say);
      const cv = $('.pit canvas'), im = $('.pit img'), x = cv.getContext('2d'), N = 40, M = 18; let need = null, total = 0, left = 0, last = null, over = false;
      const start = () => {
        const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight; if (!w || !cv.isConnected) return;
        x.globalCompositeOperation = 'source-over'; x.fillStyle = '#d9b36c'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < w * h / 90; i++) { x.fillStyle = pick(['#c99f55', '#e8c885', '#b98d47', '#f0d69a']); const z = 1 + Math.random() * 2.4; x.fillRect(Math.random() * w, Math.random() * h, z, z); }
        for (let i = 0; i < 16; i++) { x.fillStyle = pick(['#b08a50', '#a47c42']); x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 4 + Math.random() * 8, Math.random() * 3, 0, 7); x.fill(); }
        // 只数盖住骨头的小格子
        const t = document.createElement('canvas'); t.width = N; t.height = M; const y = t.getContext('2d'), ir = im.getBoundingClientRect(), cr = cv.getBoundingClientRect(), kx = N / cr.width, ky = M / cr.height;
        y.drawImage(im, (ir.left - cr.left) * kx, (ir.top - cr.top) * ky, ir.width * kx, ir.height * ky); const a = y.getImageData(0, 0, N, M).data;
        need = Array.from({ length: N * M }, (_, i) => a[i * 4 + 3] > 40); total = left = need.filter(Boolean).length; last = null; $('.dn-meter i').style.width = 0;
      };
      const rub = (e) => {
        if (over || !need) return; const b = cv.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, R = Math.max(26, b.width * .055);
        x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = R * 2; x.beginPath(); x.moveTo(last ? last[0] : px, last ? last[1] : py); x.lineTo(px + .1, py); x.stroke();
        const steps = last ? Math.ceil(Math.hypot(px - last[0], py - last[1]) / R) + 1 : 1;
        for (let s = 1; s <= steps; s++) {
          const qx = last ? last[0] + (px - last[0]) * s / steps : px, qy = last ? last[1] + (py - last[1]) * s / steps : py;
          for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) if (need[j * N + i] && Math.hypot((i + .5) * b.width / N - qx, (j + .5) * b.height / M - qy) < R * 1.1) { need[j * N + i] = false; left--; }
        }
        last = [px, py]; $('.dn-meter i').style.width = Math.min(100, (1 - left / total) / .88 * 100) + '%';
        if (left / total < .12) { over = true; cv.classList.add('gone'); im.classList.add('found'); talk(g.end || GSAY.dug); if (g.find || g.img) return finish(p, g); finish(p, g, '<button class="big" id="dLand">🌍 拼大陆</button>'); $('#dLand').onclick = () => { ctx.fx.tap(); GAMES.pangea(p, { id: 'pangea' }); }; }
      };
      let on = false; cv.onpointerdown = (e) => { on = true; last = null; try { cv.setPointerCapture(e.pointerId); } catch (x) { } rub(e); }; cv.onpointermove = (e) => { if (on) rub(e); }; cv.onpointerup = cv.onpointercancel = () => { on = false; last = null; };
      Promise.race([im.decode(), new Promise((r) => setTimeout(r, 1200))]).catch(() => { }).then(() => { start(); window.onresize = () => { if (!cv.isConnected) window.onresize = null; else if (!over) start(); }; });
    },
    // 拼大陆：把今天的大陆拖回盘古大陆，再看它们分开
    pangea(p, g) {
      const K = 2.6, line = (l, g) => 'M' + g.map(([a, b]) => `${((a - l.o[0]) * Math.cos(b * Math.PI / 180) * K).toFixed(1)} ${(-(b - l.o[1]) * K).toFixed(1)}`).join('L') + 'Z';
      const path = (l) => l.g ? line(l, l.g) + (l.g2 ? line(l, l.g2) : '') : 'M-50 -6L-62 -26L-52 -28L-38 -14L-20 -34L10 -40L36 -32L50 -8L48 16L28 34L4 38L-14 26L-20 10L-38 12Z';
      const T = (q) => `translate(${q[0]}px, ${q[1]}px) rotate(${q[2]}deg)`;
      frame(p, '🌍 拼一拼盘古大陆', `<div class="dn-land"><svg viewBox="20 30 960 530" aria-label="地图">${LAND.map((l) => `<path class="ghost" d="${path(l)}" style="transform:${T(l.old)}"/>`).join('')}${LAND.map((l) => `<g class="land" data-id="${l.id}" style="transform:${T(l.now)}"><path d="${path(l)}" fill="${l.c}"/><text style="transform:rotate(${-l.now[2]}deg)">${l.name}</text></g>`).join('')}</svg></div>`, 'landing');
      $('#dAsk').onclick = () => talk(GSAY.join); talk(GSAY.join);
      const svg = $('.dn-land svg'), at = (e) => { const m = svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; }; let left = LAND.length;
      $$('.land').forEach((el) => {
        const l = LAND.find((x) => x.id === el.dataset.id); let from = null, pos = l.now.slice(), ok = false;
        const put = (q) => { pos = q; el.style.transform = T(q); el.querySelector('text').style.transform = `rotate(${-q[2]}deg)`; };
        el.onpointerdown = (e) => { if (ok) return; e.preventDefault(); const c = at(e); from = [c[0] - pos[0], c[1] - pos[1]]; el.classList.add('drag'); svg.append(el); try { el.setPointerCapture(e.pointerId); } catch (x) { } };
        el.onpointermove = (e) => { if (!from) return; const c = at(e); put([Math.min(960, Math.max(40, c[0] - from[0])), Math.min(530, Math.max(30, c[1] - from[1])), pos[2]]); };
        el.onpointerup = el.onpointercancel = () => {
          if (!from) return; from = null; el.classList.remove('drag');
          if (Math.hypot(pos[0] - l.old[0], pos[1] - l.old[1]) > 75) return;
          ok = true; put(l.old); el.classList.add('ok'); ctx.fx.ok(); if (--left) return talk(l.name + '。');
          svg.classList.add('whole'); ctx.confetti(); after([GSAY.joined], () => {
            const b = document.createElement('button'); b.className = 'big dn-split'; b.textContent = '👋 看大陆分开'; $('.dn-game').append(b);
            b.onclick = () => { b.remove(); ctx.fx.tap(); svg.classList.remove('whole'); svg.classList.add('slow'); $$('.land').forEach((o) => { const q = LAND.find((y) => y.id === o.dataset.id); o.style.transform = T(q.now); o.querySelector('text').style.transform = ''; }); after([GSAY.split], () => finish(p, g)); };
          });
        };
      });
    },
    // 分一分：一次出一只，点它该去的篮子
    sort(p, g) {
      const list = shuffle(p.dinos); let i = 0;
      frame(p, `${g.icon} ${g.name}`, `<h2>${g.ask}</h2><div class="dn-one"></div><div class="dn-bins ${g.bins.length > 3 ? 'many' : ''}">${g.bins.map(([k, e, t]) => `<button data-k="${k}"><i>${e}</i><b>${t}</b><span></span></button>`).join('')}</div>`, 'sorting');
      const ask = () => {
        const d = list[i], box = $('.dn-one'); let busy = false; box.innerHTML = `<div class="who">${img(d)}<b>${d.name}</b></div>`; const say = () => talk(d.name + '。', g.ask); say(); $('#dAsk').onclick = () => { if (!busy) say(); };
        const right = d.bin || (d.no ? 'no' : 'yes');
        $$('.dn-bins button').forEach((b) => { b.classList.remove('out'); b.onclick = () => {
          if (busy || b.classList.contains('out')) return; if (b.dataset.k !== right) { ctx.fx.bad(); b.classList.add('out'); return talk(COMMON.no); }
          busy = true; ctx.fx.ok(); box.firstChild.classList.add('go'); b.querySelector('span').insertAdjacentHTML('beforeend', img(d));
          after([COMMON.yes, d.say], () => { if (++i < list.length) ask(); else { box.innerHTML = '<div class="who star">🌟</div>'; $$('.dn-bins button').forEach((x) => x.onclick = null); talk(g.end); finish(p, g); } });
        }; });
      };
      ask();
    },
    // 捉迷藏：动物躲在背景里，颜色和旁边很像，找到了就点一点
    hide(p, g) {
      const HID = [['octo', 6, 9, 21, 'sepia(.5) saturate(.8) brightness(.8)'], ['clown', 72, 26, 11, 'saturate(.8) brightness(.95)'], ['horse', 23, 34, 5.5, 'hue-rotate(-8deg) brightness(.92)'], ['flound', 42, 6, 19, 'sepia(1) brightness(1.4) saturate(1.1) contrast(.7)']], got = [];
      frame(p, `${g.icon} ${g.name}`, `<div class="dn-hide"><div class="hidebox"><img src="${urls[p.bg]}" alt="" draggable="false">${HID.map(([id, x, y, w, f]) => `<button data-id="${id}" aria-label="躲起来的动物" style="left:${x}%;bottom:${y}%;width:${w}%;--f:${f}">${img(p.dinos.find((d) => d.id === id))}</button>`).join('')}</div></div><div class="dn-pan">👈 左右滑一滑，那边也有 👉</div><div class="dn-found">${HID.map(([id]) => `<span data-id="${id}">？</span>`).join('')}</div>`, 'hiding');
      const v = $('.dn-hide'); $('.dn-pan').classList.toggle('on', v.scrollWidth > v.clientWidth + 4);
      $('#dAsk').onclick = () => talk(g.ask); talk(g.ask);
      $$('.hidebox button').forEach((b) => b.onclick = () => {
        const d = p.dinos.find((x) => x.id === b.dataset.id); if (got.includes(d.id)) return talk(d.hid);
        got.push(d.id); ctx.fx.ok(); b.classList.add('got'); const s = $(`.dn-found [data-id=${d.id}]`); s.className = 'on'; s.innerHTML = img(d);
        if (got.length < HID.length) talk(d.hid); else after([d.hid], () => { talk(g.end); finish(p, g); });
      });
    },
    // 手电筒：黑黑的深海，光照到哪里，才看得见哪里
    torch(p, g) {
      const got = [], AT = g.at || { colos: [50, 22, 40], angler: [15, 50, 18], gulper: [36, 82, 42], dumbo: [83, 72, 17], atolla: [66, 55, 9] };
      frame(p, `${g.icon} ${g.name}`, `<div class="dn-torch"><img class="b" src="${urls[p.bg]}" alt="" draggable="false">${p.dinos.map((d) => `<div class="t" data-id="${d.id}" style="left:${AT[d.id][0]}%;top:${AT[d.id][1]}%;width:${AT[d.id][2]}%">${img(d)}</div>`).join('')}<div class="night"></div>${p.dinos.map((d) => `<b class="n" data-id="${d.id}" style="left:${AT[d.id][0]}%;top:${AT[d.id][1]}%">${d.name}</b>`).join('')}</div><div class="dn-found">${p.dinos.map((d) => `<span data-id="${d.id}">？</span>`).join('')}</div>`, 'lighting');
      const box = $('.dn-torch'), say = () => talk(g.ask); $('#dAsk').onclick = say; say(); let over = false;
      const move = (e) => {
        const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; box.style.setProperty('--x', x + 'px'); box.style.setProperty('--y', y + 'px'); if (over) return;
        for (const d of p.dinos) {
          if (got.includes(d.id) || Math.hypot(AT[d.id][0] / 100 * r.width - x, AT[d.id][1] / 100 * r.height - y) > r.width * .085) continue;
          got.push(d.id); ctx.fx.ok(); $$(`.dn-torch [data-id=${d.id}]`).forEach((n) => n.classList.add('got')); const s = $(`.dn-found [data-id=${d.id}]`); s.className = 'on'; s.innerHTML = img(d);
          if (got.length < p.dinos.length) talk(d.say); else { over = true; after([d.say], () => { box.classList.add('day'); talk(g.end); finish(p, g); }); }
          break;
        }
      };
      box.onpointerdown = (e) => { try { box.setPointerCapture(e.pointerId); } catch (x) { } move(e); }; box.onpointermove = move;
    },
    // 比一比：所有恐龙用同一个比例画出来
    big(p, g) {
      const R = g.rounds || [['long', ['diplo', 'brachi', 'stego'], 'diplo'], ['tall', ['allo', 'brachi', 'diplo'], 'brachi'], ['small', ['cerato', 'compy', 'allo'], 'compy']]; let i = 0;
      const ask = () => {
        const [k, ids, ok] = R[i], q = GSAY[k] || k, ds = shuffle(ids).map((id) => ALL.find((d) => d.id === id)); let busy = false;
        frame(p, `📏 比一比 ${i + 1}/${R.length}`, `<h2>${q}</h2><div class="dn-race"></div>`, 'racing'); $('#dAsk').onclick = () => { if (!busy) talk(q); }; talk(q);
        const box = $('.dn-race'); box.innerHTML = ds.map((d) => `<button data-id="${d.id}">${img(d)}<b>${d.name}</b><small>${d.size}</small></button>`).join('');
        const fit = () => { const tall = innerHeight > innerWidth, ims = $$('.dn-race img'), r = (n) => n.naturalHeight / n.naturalWidth, H = ds.map((d, j) => d.len * r(ims[j])), m = tall ? Math.min(box.clientWidth * .94 / Math.max(...ds.map((d) => d.len)), (box.clientHeight - 190) / H.reduce((a, b) => a + b)) : Math.min((box.clientWidth - 60) / ds.reduce((a, d) => a + Math.max(d.len, 3), 0), (box.clientHeight - 90) / Math.max(...H)); ims.forEach((n, j) => { n.style.width = ds[j].len * m + 'px'; }); };
        Promise.all($$('.dn-race img').map((n) => n.complete || new Promise((r) => { n.onload = n.onerror = r; }))).then(() => { if (box.isConnected) fit(); }); window.onresize = () => { if (box.isConnected) fit(); else window.onresize = null; };
        $$('.dn-race button').forEach((b) => b.onclick = () => {
          if (busy || b.classList.contains('out')) return; if (b.dataset.id !== ok) { ctx.fx.bad(); b.classList.add('out'); return talk(COMMON.no); }
          busy = true; ctx.fx.ok(); box.classList.add('done'); b.classList.add('yes'); const d = ALL.find((x) => x.id === ok);
          after([COMMON.yes, long(d)], () => { if (++i < R.length) ask(); else { talk(g.rounds ? g.end : GSAY.bigEnd); finish(p, g); } });
        });
      };
      ask();
    },
    // 打扫干净：把画面上的东西一个一个点掉（帮大鱼洗澡、捡垃圾）
    clean(p, g) {
      const by = (id) => ALL.find((d) => d.id === id), L = g.items; let n = 0;
      frame(p, `${g.icon} ${g.title || g.name}`, `<div class="dn-clean ${g.who ? 'wash' : 'beach'}"><img class="b" src="${urls[p.bg]}" alt="" draggable="false"><div class="on">${g.who ? img(by(g.who), 'w') : ''}${L.map(([i, x, y], k) => `<button data-n="${k}" style="left:${x}%;top:${y}%" aria-label="点一点">${i}</button>`).join('')}${g.mover ? `<div class="mv">${img(by(g.mover))}</div>` : ''}</div>${g.mover ? '' : '<div class="bin">🗑️</div>'}</div><div class="dn-meter"><i></i></div>`, 'cleaning');
      const say = () => talk(g.ask), mv = $('.dn-clean .mv'), bin = $('.dn-clean .bin'); $('#dAsk').onclick = say; say();
      $$('.dn-clean button').forEach((b) => b.onclick = () => {
        if (b.classList.contains('gone')) return; ctx.fx.ok(); b.classList.add('gone'); n++;
        if (mv) { mv.style.left = b.style.left; mv.style.top = b.style.top; } else { const a = b.getBoundingClientRect(), c = bin.getBoundingClientRect(); b.style.setProperty('--dx', c.left + c.width / 2 - a.left - a.width / 2 + 'px'); b.style.setProperty('--dy', c.top - a.top + 'px'); replay(bin, 'hop'); }
        $('.dn-meter i').style.width = n / L.length * 100 + '%';
        if (n < L.length) talk(String(n)); else { $('.dn-clean').classList.add('done'); $('#dAsk').onclick = () => talk(g.end); talk(g.end); finish(p, g); }
      });
    },
    // 排故事：按先后点四张图
    story(p, g) {
      let i = 0, busy = false; const mix = shuffle(STORY.map((_, n) => n));
      frame(p, '🧩 排故事', `<h2>接下来发生了什么？</h2><div class="dn-slots">${STORY.map((_, n) => `<div><span>${n + 1}</span></div>`).join('<em>▶</em>')}</div><div class="dn-pool">${mix.map((n) => `<button data-n="${n}" class="s${n}"><i>${STORY[n][0]}</i><b>${STORY[n][1]}</b></button>`).join('')}</div>`, 'telling');
      $('#dAsk').onclick = () => { if (!busy) talk(GSAY.story); }; talk(GSAY.story);
      $$('.dn-pool button').forEach((b) => b.onclick = () => {
        const n = +b.dataset.n; if (busy || b.classList.contains('used')) return; if (n !== i) { ctx.fx.bad(); replay(b, 'no'); return talk(COMMON.no); }
        busy = true; ctx.fx.ok(); b.classList.add('used'); const s = $$('.dn-slots > div')[i]; s.innerHTML = `<i>${STORY[n][0]}</i><b>${STORY[n][1]}</b>`; s.className = 'on s' + n;
        after([STORY[n][2]], () => { busy = false; if (++i === STORY.length) { $('.dn-game h2').textContent = '小鸟就是恐龙的后代！'; $('.dn-pool').remove(); talk(GSAY.bird); finish(p, g); } });
      });
    },
  };
  window.DinoBook = { open, BOOKS, preload, media, makeQuiz, DINOS, ALL, PAGES, LINES, LAND, detail: (id) => { const d = ALL.find((x) => x.id === id); page = PAGES.find((p) => p.dinos.includes(d)); B = page.book; detail(d); } };
})();
