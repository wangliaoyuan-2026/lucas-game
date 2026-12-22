// 新玩法：赛车换道、打老鼠、喂怪兽（拼单词）、七巧板、编程小车；Boss 战的场面在 app.js
// 前三种只是换一种“点答案”的方式：题目、判分、提示、错题本都用正式游戏那一套（ctx.answer）
(function () {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const face = (ctx) => (ctx.avatar ? `<img src="${ctx.avatar}" alt="">` : '<i>🐱</i>');

  // ---------- 赛车换道：不限时，想好了点车道，小车冲过去 ----------
  function racer(ctx) {
    const { q, box } = ctx;
    // 赛道只有三条，去掉一个干扰项
    const keep = shuffle([q.answer, ...shuffle(q.choices.filter((c) => String(c) !== String(q.answer))).slice(0, 2)]);
    box.className = 'choices p-racer';
    box.innerHTML = `<div class="pr-road"><div class="pr-lines"></div>
      ${keep.map((c) => `<button class="pr-lane" data-v="${c}"><span class="pr-gate">${ctx.label(c)}</span></button>`).join('')}
      <div class="pr-car">${face(ctx)}<span>🏎️</span></div></div>`;
    const car = box.querySelector('.pr-car'), lanes = [...box.querySelectorAll('.pr-lane')];
    let busy = false;
    const go = (i) => { car.style.left = (i * 33.33 + 16.66) + '%'; };
    go(1);
    lanes.forEach((b, i) => b.onclick = () => {
      if (busy) return; busy = true; go(i); ctx.fx.vroom();
      setTimeout(() => car.classList.add('dash'), 250);
      setTimeout(() => { if (ctx.alive()) ctx.answer(b, b.dataset.v); }, 700);
    });
  }

  // ---------- 打老鼠：老鼠举着答案冒出来，敲对的那只 ----------
  function whack(ctx) {
    const { q, box } = ctx;
    box.className = 'choices p-whack';
    box.innerHTML = Array.from({ length: 6 }, () => '<button class="pw-hole"><span class="pw-m"><span class="pw-sign"></span><i>🐭</i></span></button>').join('');
    const holes = [...box.querySelectorAll('.pw-hole')];
    let over = false, last = 0;
    const pop = () => {
      if (over || !ctx.alive() || !box.isConnected || !box.classList.contains('p-whack')) return;
      const free = holes.filter((h) => !h.classList.contains('up'));
      if (free.length > 2) {
        const showing = holes.filter((h) => h.classList.contains('up')).map((h) => h.dataset.v);
        // 正确的那只最多隔两次就会出现
        let v = last >= 2 && !showing.includes(String(q.answer)) ? q.answer : pick(q.choices);
        if (showing.includes(String(v))) v = q.choices.find((c) => !showing.includes(String(c))) ?? v;
        last = String(v) === String(q.answer) ? 0 : last + 1;
        const h = pick(free);
        h.dataset.v = v; h.querySelector('.pw-sign').innerHTML = ctx.label(v); h.querySelector('i').textContent = '🐭';
        h.classList.add('up');
        setTimeout(() => { if (!over) h.classList.remove('up'); }, 3200);
      }
      setTimeout(pop, 850);
    };
    holes.forEach((h) => h.onclick = () => {
      if (over || !h.classList.contains('up')) return;
      over = true; const ok = h.dataset.v === String(q.answer);
      h.querySelector('i').textContent = ok ? '😵' : '😝'; h.classList.add('hit');
      holes.forEach((x) => { if (x !== h) x.classList.remove('up'); });
      setTimeout(() => { if (ctx.alive()) ctx.answer(h, h.dataset.v); }, 350);
    });
    pop(); setTimeout(pop, 300);
  }

  // ---------- 喂怪兽：按顺序点字母，拼出单词 ----------
  function spell(ctx) {
    const { q, box } = ctx, w = q.answer; let pos = 0, warned = false;
    const slot = document.querySelector('#qcard .qtext');
    const draw = () => { slot.innerHTML = w.split('').map((c, i) => `<span class="ps-l ${i < pos ? 'on' : ''}">${i < pos ? c : '_'}</span>`).join(''); };
    draw();
    box.className = 'choices p-spell';
    box.innerHTML = `<div class="ps-mon">👾</div><div class="ps-tray">${q.tiles.map((c) => `<button class="choice ps-t" data-c="${c}"><b>${c}</b></button>`).join('')}</div>`;
    const mon = box.querySelector('.ps-mon');
    box.querySelectorAll('.ps-t').forEach((b) => b.onclick = () => {
      if (!ctx.alive() || pos >= w.length) return;
      if (b.dataset.c === w[pos]) {
        b.disabled = true; b.classList.add('eaten'); pos++; draw(); ctx.fx.tap();
        mon.classList.remove('chew'); void mon.offsetWidth; mon.classList.add('chew');
        if (pos === w.length) ctx.answer(mon, w); else ctx.say([{ en: b.dataset.c }]);
      } else if (!warned) { warned = true; ctx.answer(b, b.dataset.c); setTimeout(() => b.classList.remove('wrong'), 500); }
      else { ctx.fx.bad(); b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); }
    });
  }

  // ---------- 七巧板 ----------
  // 每个图形由几块组成：[块的种类, 顶点]。种类：L 大三角 M 中三角 S 小三角 Q 正方形 P 平行四边形
  const COL = { L: ['#ef5350', '#42a5f5'], M: ['#26c6da'], S: ['#ffca28', '#ab47bc'], Q: ['#66bb6a'], P: ['#ff7043'] };
  const FIGURES = {
    tri2: { name: '大三角形', p: [['L', [[0, 0], [8, 0], [4, 4]]], ['L', [[0, 0], [4, 4], [0, 8]]]] },
    sq2: { name: '小正方形', p: [['S', [[0, 2], [2, 0], [4, 2]]], ['S', [[0, 2], [4, 2], [2, 4]]]] },
    fish: { name: '小鱼', p: [['L', [[0, 4], [4, 0], [8, 4]]], ['L', [[0, 4], [8, 4], [4, 8]]], ['S', [[8, 4], [10, 2], [10, 6]]]] },
    boat: { name: '帆船', p: [['L', [[4, 0], [8, 4], [4, 8]]], ['M', [[4, 4], [4, 8], [0, 8]]], ['P', [[0, 8], [4, 8], [6, 10], [2, 10]]], ['S', [[4, 8], [8, 8], [6, 10]]]] },
    rect: { name: '长方形', p: [['L', [[0, 4], [4, 0], [8, 4]]], ['M', [[0, 0], [4, 0], [0, 4]]], ['S', [[4, 0], [8, 0], [6, 2]]], ['S', [[8, 0], [8, 4], [6, 2]]]] },
    house: { name: '小房子', p: [['L', [[0, 4], [4, 0], [8, 4]]], ['L', [[0, 8], [4, 4], [8, 8]]], ['M', [[0, 4], [4, 4], [0, 8]]], ['S', [[4, 4], [8, 4], [6, 6]]], ['S', [[8, 4], [8, 8], [6, 6]]]] },
    tri5: { name: '五块大三角形', p: [['S', [[8, 0], [8, 4], [6, 2]]], ['Q', [[6, 2], [8, 4], [6, 6], [4, 4]]], ['S', [[4, 4], [6, 6], [2, 6]]], ['P', [[0, 8], [2, 6], [6, 6], [4, 8]]], ['M', [[4, 8], [8, 4], [8, 8]]]] },
    square7: { name: '七巧板正方形', p: [['L', [[0, 0], [8, 0], [4, 4]]], ['L', [[0, 0], [4, 4], [0, 8]]], ['S', [[8, 0], [8, 4], [6, 2]]], ['Q', [[6, 2], [8, 4], [6, 6], [4, 4]]], ['S', [[4, 4], [6, 6], [2, 6]]], ['P', [[0, 8], [2, 6], [6, 6], [4, 8]]], ['M', [[4, 8], [8, 4], [8, 8]]]] },
  };
  const min = (p, k) => Math.min(...p.map((v) => v[k])), max = (p, k) => Math.max(...p.map((v) => v[k]));
  // 形状和方向都一样的两块可以互换位置
  const shapeKey = (p) => { const x = min(p, 0), y = min(p, 1); return p.map((v) => `${v[0] - x},${v[1] - y}`).sort().join(' '); };

  function tangram(box, step, ctx) {
    const F = FIGURES[step.tan], port = innerHeight > innerWidth, all = F.p.flatMap((x) => x[1]);
    const FW = max(all, 0), FH = max(all, 1);
    ctx.say(`拼一个${F.name}，把彩色的板子拖进去。`);
    // 零件从大到小排开，互不重叠
    const area = port ? { x: 0, y: FH + 1.2, w: Math.max(9, FW) } : { x: FW + 1.6, y: 0, w: 17 };
    let cx = area.x, cy = area.y, rh = 0;
    const used = {}, pieces = F.p.map(([k, p]) => ({ k, p, col: COL[k][used[k] = (used[k] ?? -1) + 1] })).sort((a, b) => (max(b.p, 1) - min(b.p, 1)) - (max(a.p, 1) - min(a.p, 1)));
    pieces.forEach((o) => { const w = max(o.p, 0) - min(o.p, 0), h = max(o.p, 1) - min(o.p, 1); if (cx + w > area.x + area.w) { cx = area.x; cy += rh + 0.6; rh = 0; } o.tx = cx - min(o.p, 0); o.ty = cy - min(o.p, 1); cx += w + 0.6; rh = Math.max(rh, h); });
    const W = port ? area.w : area.x + area.w, H = Math.max(FH, cy + rh);
    const pts = (p) => p.map((v) => v.join(',')).join(' ');
    box.innerHTML = `<p class="pl-t">拼一个${F.name}<small>（${F.p.length} 块${step.outline ? '，只看外形' : ''}）</small></p>
      <svg class="pt-svg" viewBox="-0.5 -0.5 ${W + 1} ${H + 1}">${F.p.map(([, p]) => `<polygon class="pt-hole ${step.outline ? 'out' : ''}" points="${pts(p)}"/>`).join('')}${pieces.map((o, i) => `<polygon class="pt-piece" data-i="${i}" points="${pts(o.p)}" fill="${o.col}" transform="translate(${o.tx} ${o.ty})"/>`).join('')}</svg>`;
    const svg = box.querySelector('svg');
    const holes = F.p.map(([, p]) => ({ p, key: shapeKey(p), x: min(p, 0), y: min(p, 1), full: false }));
    let left = holes.length;
    const at = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.querySelectorAll('.pt-piece').forEach((el) => {
      const o = pieces[+el.dataset.i]; let d = null;
      el.onpointerdown = (e) => { if (o.done) return; const s = at(e); d = { x: s.x - o.tx, y: s.y - o.ty }; try { el.setPointerCapture(e.pointerId); } catch (x) { } svg.appendChild(el); ctx.fx.tap(); };
      el.onpointermove = (e) => { if (!d) return; const s = at(e); o.tx = s.x - d.x; o.ty = s.y - d.y; el.setAttribute('transform', `translate(${o.tx} ${o.ty})`); };
      el.onpointerup = el.onpointercancel = () => {
        if (!d) return; d = null;
        const x = min(o.p, 0) + o.tx, y = min(o.p, 1) + o.ty, key = shapeKey(o.p);
        const h = holes.find((z) => !z.full && z.key === key && Math.hypot(z.x - x, z.y - y) < 1.2);
        if (!h) { // 拖出画面就拉回来
          o.tx = Math.max(-min(o.p, 0), Math.min(W - max(o.p, 0), o.tx)); o.ty = Math.max(-min(o.p, 1), Math.min(H - max(o.p, 1), o.ty)); el.setAttribute('transform', `translate(${o.tx} ${o.ty})`); return;
        }
        h.full = true; o.done = true; el.classList.add('placed'); el.setAttribute('transform', `translate(${h.x - min(o.p, 0)} ${h.y - min(o.p, 1)})`); ctx.fx.ok();
        if (!--left) { ctx.say('拼好啦，真漂亮！'); setTimeout(() => ctx.alive() && ctx.next(), 1700); }
      };
    });
  }

  // ---------- 编程小车 ----------
  const DIR = { U: [0, -1, '⬆️'], D: [0, 1, '⬇️'], L: [-1, 0, '⬅️'], R: [1, 0, '➡️'] };
  function code(box, step, ctx) {
    const g = step.code, N = g.length; let car, home;
    g.forEach((r, y) => r.split('').forEach((c, x) => { if (c === 'C') car = [x, y]; if (c === 'H') home = [x, y]; }));
    box.innerHTML = `<p class="pl-t">排好路线，送小车回家</p>
      <div class="pc-wrap"><div class="pc-grid" style="--n:${N}">${g.map((r) => r.split('').map((c) => `<span>${c === 'T' ? '🌳' : c === 'H' ? '🏠' : ''}</span>`).join('')).join('')}<i class="pc-car">🚙</i></div>
      <div class="pc-side"><div class="pc-prog"></div><div class="pc-keys">${Object.keys(DIR).map((d) => `<button class="pc-k k${d}" data-d="${d}">${DIR[d][2]}</button>`).join('')}<button class="pc-k del" aria-label="删掉一步">⌫</button></div><button class="big pc-go">出发 🏁</button></div></div>`;
    const el = box.querySelector('.pc-car'), prog = box.querySelector('.pc-prog'); let cmds = [], busy = false;
    const put = ([x, y]) => { el.style.left = (x * 100 / N) + '%'; el.style.top = (y * 100 / N) + '%'; };
    const draw = (k = -1) => { prog.innerHTML = cmds.length ? cmds.map((d, i) => `<b class="${i === k ? 'on' : ''}">${DIR[d][2]}</b>`).join('') : '<small>点箭头，一步一步排路线</small>'; };
    put(car); draw(); ctx.say('点箭头排好路线，送小车回家。');
    box.querySelectorAll('.pc-k[data-d]').forEach((b) => b.onclick = () => { if (busy || cmds.length >= 20) return; ctx.fx.tap(); cmds.push(b.dataset.d); draw(); });
    box.querySelector('.del').onclick = () => { if (busy) return; ctx.fx.tap(); cmds.pop(); draw(); };
    box.querySelector('.pc-go').onclick = async () => {
      if (busy || !cmds.length) return; busy = true; let p = car.slice(); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const fail = async (msg, keep) => { ctx.miss(); ctx.fx.bad(); el.classList.add('crash'); ctx.say(msg); await sleep(1500); if (!ctx.alive()) return; el.classList.remove('crash'); put(car); cmds = cmds.slice(0, keep); draw(); busy = false; };
      for (let i = 0; i < cmds.length; i++) {
        if (!ctx.alive()) return; draw(i);
        const n = [p[0] + DIR[cmds[i]][0], p[1] + DIR[cmds[i]][1]], cell = (g[n[1]] || '')[n[0]];
        // 撞了只删掉出错的那一步和后面的，前面排对的保留
        if (!cell) return fail('开出地图啦，从这一步改一改。', i);
        if (cell === 'T') return fail('撞到大树啦，从这一步改一改。', i);
        p = n; put(p); ctx.fx.tap(); await sleep(420);
        if (p[0] === home[0] && p[1] === home[1]) { ctx.fx.ok(); ctx.say('到家啦！你真会指路！'); await sleep(1700); if (ctx.alive()) ctx.next(); return; }
      }
      fail('还没到家，后面再加几步。', cmds.length);
    };
  }
  window.Play = { racer, whack, spell, tangram, code, FIGURES };
})();
