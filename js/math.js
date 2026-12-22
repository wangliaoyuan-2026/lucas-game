// 数学出题器：MathGen.gen(题型, 难度) 出一道新题；MathGen.build(题型, 难度, 参数) 复现错题
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  const tens = (n) => n - (n % 10);

  // 生成 4 个数字选项：正确答案 + 容易混淆的干扰项
  function numChoices(ans) {
    const set = new Set([ans]);
    const swap = ans >= 10 && ans < 100 ? (ans % 10) * 10 + Math.floor(ans / 10) : -1;
    const cands = shuffle([ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2, swap]);
    for (const c of cands) {
      if (set.size >= 4) break;
      if (c >= 0 && c !== ans) set.add(c);
    }
    let k = 3;
    while (set.size < 4) { set.add(ans + k); k++; }
    return shuffle([...set]);
  }

  const CMP = ['>', '<', '='];
  const cmpOf = (l, r) => (l > r ? '>' : l < r ? '<' : '=');

  // 算式工具：返回 {t: 显示, s: 朗读, v: 值}
  function expr(kind) {
    if (kind === 'add') { const a = R(10, 60), b = R(3, 39); return { t: `${a} + ${b}`, s: `${a} 加 ${b}`, v: a + b }; }
    if (kind === 'sub') { const a = R(30, 99), b = R(3, a - 10); return { t: `${a} − ${b}`, s: `${a} 减 ${b}`, v: a - b }; }
    const a = R(2, 9), b = R(3, 12); return { t: `${a} × ${b}`, s: `${a} 乘 ${b}`, v: a * b };
  }

  const T = {};

  // ---------- 加法 ----------
  T.add = {
    params(d) {
      let a, b;
      if (d === 1) do { a = R(10, 89); b = R(2, 9); } while (a % 10 + b >= 10);
      else if (d === 2) do { a = R(10, 89); b = R(2, 9); } while (a % 10 + b < 10);
      else if (d === 3) do { a = R(10, 79); b = R(10, 89); } while (a % 10 + b % 10 >= 10 || a + b > 99);
      else do { a = R(15, 79); b = R(12, 79); } while (a % 10 + b % 10 < 10 || a + b > 99);
      return { a, b };
    },
    build({ a, b }, d) {
      let hint;
      if (d === 1) hint = { say: `看看个位：${a % 10} 加 ${b} 是几？十位不变哦。`, vis: { kind: 'blocks', nums: [a, b] } };
      else if (d === 2) {
        const k = 10 - (a % 10);
        hint = { say: `凑十法：把 ${b} 拆成 ${k} 和 ${b - k}。${a} 加 ${k} 等于 ${a + k}，再加 ${b - k} 是几？` };
      } else hint = { say: `先加十位：${a} 加 ${tens(b)} 等于 ${a + tens(b)}，再加 ${b % 10} 是几？` };
      return { text: `${a} + ${b} = ?`, speak: `${a} 加 ${b} 等于几？`, answer: a + b, choices: numChoices(a + b), hint };
    },
  };

  // ---------- 减法 ----------
  T.sub = {
    params(d) {
      let a, b;
      if (d === 1) { a = R(11, 20); b = R(2, 9); }
      else if (d === 2) do { a = R(20, 99); b = R(1, 9); } while (a % 10 < b);
      else if (d === 3) do { a = R(21, 99); b = R(2, 9); } while (a % 10 >= b);
      else do { a = R(30, 99); b = R(11, a - 5); } while (b % 10 === 0);
      return { a, b };
    },
    build({ a, b }, d) {
      let hint;
      if (d === 1) hint = { say: `从 ${a} 往回跳 ${b} 格，停在几？`, vis: { kind: 'numline', lo: 0, hi: 20, start: a } };
      else if (d === 2) hint = { say: `个位 ${a % 10} 减 ${b} 是几？十位不变哦。` };
      else if (d === 3) {
        const o = a % 10;
        hint = o > 0
          ? { say: `先减 ${o}：${a} 减 ${o} 等于 ${a - o}，再减 ${b - o} 是几？`, vis: { kind: 'numline', lo: Math.max(0, a - b - 3), hi: a + 1, start: a } }
          : { say: `从 ${a} 往回跳 ${b} 格，停在几？`, vis: { kind: 'numline', lo: Math.max(0, a - b - 3), hi: a + 1, start: a } };
      } else hint = { say: `先减十位：${a} 减 ${tens(b)} 等于 ${a - tens(b)}，再减 ${b % 10} 是几？` };
      return { text: `${a} − ${b} = ?`, speak: `${a} 减 ${b} 等于几？`, answer: a - b, choices: numChoices(a - b), hint };
    },
  };

  // ---------- 乘法 ----------
  T.mul = {
    params(d) {
      let a, b;
      if (d === 1) { a = pick([2, 5, 10]); b = R(2, 9); }
      else if (d === 2) { a = R(2, 9); b = R(2, 9); }
      else if (d === 3) { a = R(2, 4); const t = R(1, Math.floor(9 / a)), o = R(1, Math.floor(9 / a)); b = t * 10 + o; }
      else do { a = R(2, 9); b = R(11, 49); } while ((b % 10) * a < 10);
      return { a, b, flip: d <= 2 && Math.random() < 0.5 };
    },
    build({ a, b, flip }, d) {
      let hint;
      if (d <= 2) hint = { say: `${b} 个 ${a} 加起来是几？`, vis: { kind: 'chips', val: a, count: b } };
      else hint = { say: `拆开算：${a} 乘 ${tens(b)} 等于 ${a * tens(b)}，${a} 乘 ${b % 10} 等于 ${a * (b % 10)}，合起来是几？` };
      const [x, y] = flip ? [b, a] : [a, b];
      return { text: `${x} × ${y} = ?`, speak: `${x} 乘 ${y} 等于几？`, answer: a * b, choices: numChoices(a * b), hint };
    },
  };

  // ---------- 除法 ----------
  T.div = {
    params(d) {
      if (d === 1) { const k = R(2, 4), q = R(2, 5); return { a: k * q, b: k }; }
      if (d === 2) { const b = R(2, 9), q = R(2, 9); return { a: b * q, b }; }
      const b = R(2, 5), q = R(11, Math.floor(99 / b)); return { a: b * q, b };
    },
    build({ a, b }, d) {
      const q = a / b;
      if (d === 1) {
        return {
          text: `${a} ÷ ${b} = ?`,
          sub: `把 ${a} 辆小汽车平均停进 ${b} 个车库，每个车库停几辆？`,
          speak: `把 ${a} 辆小汽车，平均停进 ${b} 个车库，每个车库停几辆？`,
          answer: q, choices: numChoices(q),
          hint: { say: `点“发车”，一辆一辆轮流停进车库，看看每个车库有几辆。`, vis: { kind: 'deal', total: a, k: b } },
        };
      }
      let hint;
      if (d === 2) hint = { say: `想一想：${b} 乘几等于 ${a}？`, vis: { kind: 'chips', val: b, count: 0, target: a } };
      else {
        const t = Math.floor(q / 10) * 10 * b, rest = a - t;
        hint = { say: `拆开算：${a} 等于 ${t} 加 ${rest}。${t} 除以 ${b} 等于 ${t / b}，${rest} 除以 ${b} 等于 ${rest / b}，合起来是几？` };
      }
      return { text: `${a} ÷ ${b} = ?`, speak: `${a} 除以 ${b} 等于几？`, answer: q, choices: numChoices(q), hint };
    },
  };

  // ---------- 填空（帮助理解减法、除法） ----------
  T.missing = {
    params(d) {
      if (d === 1) { const c = R(11, 20), b = R(2, 9); return { a: c - b, b, c }; }
      if (d === 2) { const a = R(10, 60), x = R(3, 35); return { a, b: x, c: a + x }; }
      if (d === 3) { const a = R(25, 99), x = R(3, a - 10); return { a, b: x, c: a - x }; }
      const b = R(2, 9), x = R(2, 9); return { a: x, b, c: x * b };
    },
    build({ a, b, c }, d) {
      if (d === 1) return { text: `□ + ${b} = ${c}`, speak: `几加 ${b} 等于 ${c}？`, answer: a, choices: numChoices(a), hint: { say: `想一想：${c} 减 ${b} 等于几？` } };
      if (d === 2) return { text: `${a} + □ = ${c}`, speak: `${a} 加几等于 ${c}？`, answer: c - a, choices: numChoices(c - a), hint: { say: `想一想：${c} 减 ${a} 等于几？` } };
      if (d === 3) return { text: `${a} − □ = ${c}`, speak: `${a} 减几等于 ${c}？`, answer: b, choices: numChoices(b), hint: { say: `想一想：${a} 减 ${c} 等于几？` } };
      return { text: `□ × ${b} = ${c}`, speak: `几乘 ${b} 等于 ${c}？`, answer: a, choices: numChoices(a), hint: { say: `想一想：${c} 除以 ${b} 等于几？` } };
    },
  };

  // ---------- 比大小 ----------
  T.compare = {
    params(d) {
      if (d === 1) { let x, y; do { x = R(10, 99); y = Math.random() < 0.5 ? tens(x) + R(0, 9) : R(10, 99); } while (x === y); return { x, y }; }
      if (d === 2) { const L = expr(pick(['add', 'sub'])); const r = L.v + pick([-3, -2, -1, 0, 0, 1, 2, 3]); return { L, r }; }
      const L = expr(pick(['add', 'sub', 'mul'])); let Rr = expr(pick(['add', 'sub', 'mul']));
      return { L, R: Rr };
    },
    build(p, d) {
      if (d === 1) {
        return {
          kind: 'pick', text: `${p.x}    ${p.y}`, sub: '哪个数大？点一点',
          speak: `${p.x} 和 ${p.y}，哪个数大？`, answer: Math.max(p.x, p.y), choices: [p.x, p.y],
          hint: { say: '先比十位，十位大的数就大；十位一样，再比个位。' },
        };
      }
      const l = p.L, rv = d === 2 ? p.r : p.R.v, rt = d === 2 ? `${p.r}` : p.R.t, rs = d === 2 ? `${p.r}` : p.R.s;
      return {
        kind: 'cmp', text: `${l.t}  ○  ${rt}`, sub: '选 大于、小于 还是 等于',
        speak: `${l.s}，和 ${rs} 比，选大于、小于，还是等于？`, answer: cmpOf(l.v, rv), choices: CMP.slice(),
        hint: { say: d === 2 ? `先算左边：${l.s} 等于几？再和 ${rs} 比。` : `先算左边：${l.s} 等于几？再算右边：${rs} 等于几？` },
      };
    },
  };

  // ---------- 应用题 ----------
  const WORD = {
    add: [
      { pic: '🅿️🚗', t: (a, b) => `停车场有 ${a} 辆车，又开来 ${b} 辆，现在一共有几辆？` },
      { pic: '🎁🚙', t: (a, b) => `Lucas 有 ${a} 辆玩具车，生日又收到 ${b} 辆，现在有几辆？` },
    ],
    sub: [
      { pic: '🅿️🚕', t: (a, b) => `停车场有 ${a} 辆车，开走了 ${b} 辆，还剩几辆？` },
      { pic: '🧀🐭', t: (a, b) => `吱吱有 ${a} 块奶酪，吃掉了 ${b} 块，还剩几块？` },
      { pic: '🚌👦', t: (a, b) => `公交车上有 ${a} 个人，到站下去 ${b} 个，车上还有几个人？` },
    ],
    mul: [
      { pic: '🚗🛞', t: (a, b) => `每辆汽车有 4 个轮子，${b} 辆汽车一共有几个轮子？`, a: 4 },
      { pic: '🚌👧', t: (a, b) => `每辆小巴坐 ${a} 个人，${b} 辆小巴一共坐几个人？` },
    ],
    div: [
      { pic: '🧀🐭', t: (a, b) => `${a} 块奶酪平均分给 ${b} 只小老鼠，每只分几块？` },
      { pic: '🛞🚗', t: (a, b) => `有 ${a} 个轮子，每辆车装 4 个，可以装几辆车？`, b: 4 },
    ],
  };
  T.word = {
    params(d) {
      const op = d === 3 ? pick(['mul', 'div']) : pick(['add', 'sub', 'sub']);
      const ti = R(0, WORD[op].length - 1), tpl = WORD[op][ti];
      let a, b;
      if (op === 'add') { if (d === 1) { a = R(3, 12); b = R(2, 8); } else { a = R(15, 60); b = R(5, 30); } }
      else if (op === 'sub') { if (d === 1) { a = R(11, 20); b = R(2, 9); } else { a = R(25, 90); b = R(6, a - 8); } }
      else if (op === 'mul') { a = tpl.a || R(3, 9); b = R(2, 9); }
      else { b = tpl.b || R(2, 5); a = b * R(2, 9); }
      return { op, ti, a, b };
    },
    build({ op, ti, a, b }) {
      const tpl = WORD[op][ti];
      const ans = op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : a / b;
      const sign = { add: '+', sub: '−', mul: '×', div: '÷' }[op];
      const sayOp = { add: '加', sub: '减', mul: '乘', div: '除以' }[op];
      const eq = `${a} ${sign} ${b}`;
      const eqs = `${a} ${sayOp} ${b}`;
      const story = tpl.t(a, b);
      return {
        kind: 'word', pic: tpl.pic, text: story, speak: story, answer: ans, choices: numChoices(ans),
        hint: { say: `列个算式：${eqs}，等于几？`, eq: `${eq} = ?` },
      };
    },
  };

  // ---------- 认钟表 ----------
  function clockSVG(h, m) {
    const ang = (deg, len) => { const r = (deg - 90) * Math.PI / 180; return [60 + len * Math.cos(r), 60 + len * Math.sin(r)]; };
    const nums = Array.from({ length: 12 }, (_, i) => { const [x, y] = ang((i + 1) * 30, 42); return `<text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#4e342e">${i + 1}</text>`; }).join('');
    const ticks = Array.from({ length: 60 }, (_, i) => { const [x1, y1] = ang(i * 6, i % 5 ? 52 : 49), [x2, y2] = ang(i * 6, 54); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8d6e63" stroke-width="${i % 5 ? 0.8 : 1.6}"/>`; }).join('');
    const [hx, hy] = ang((h % 12) * 30 + m * 0.5, 27), [mx, my] = ang(m * 6, 40);
    return `<svg class="clock" viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="#fff" stroke="#ff8a3d" stroke-width="5"/>${ticks}${nums}
      <line x1="60" y1="60" x2="${hx}" y2="${hy}" stroke="#d84315" stroke-width="5" stroke-linecap="round"/>
      <line x1="60" y1="60" x2="${mx}" y2="${my}" stroke="#1e88e5" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="4" fill="#4e342e"/></svg>`;
  }
  const tLabel = (h, m) => (m === 0 ? `${h} 点` : m === 30 ? `${h} 点半` : `${h} 点 ${m} 分`);
  T.clock = {
    params(d) {
      const h = R(1, 12);
      if (d === 1) return { h, m: 0 };
      if (d === 2) return { h, m: pick([0, 30, 30]) };
      if (d === 3) return { h, m: pick([15, 45, 30, 0, 5, 10, 20, 40, 50]) };
      return { h, m: pick([0, 30]), add: R(1, 4) };
    },
    build({ h, m, add }, d) {
      if (d === 4) {
        const h2 = ((h + add - 1) % 12) + 1, ans = tLabel(h2, m);
        const opts = new Set([ans]);
        [h2 + 1, h2 - 1, h, h2 + 2].forEach((x) => { if (opts.size < 4) opts.add(tLabel(((x - 1 + 12) % 12) + 1, m)); });
        return { kind: 'txt', svg: clockSVG(h, m), text: `再过 ${add} 小时是几点？`, textClass: 'small', speak: `钟表上现在是${tLabel(h, m).replace(/ /g, '')}，再过 ${add} 个小时是几点？`,
          answer: ans, choices: shuffle([...opts]), hint: { say: `现在是${tLabel(h, m).replace(/ /g, '')}，短针往前走 ${add} 格。` } };
      }
      const ans = tLabel(h, m), opts = new Set([ans]);
      const near = [[h % 12 + 1, m], [(h + 10) % 12 + 1, m], [m === 0 ? h : h, m === 0 ? 30 : 0], [h, (m + 15) % 60], [((h + 5) % 12) + 1, m]];
      for (const [x, y] of shuffle(near)) { if (opts.size >= 4) break; opts.add(tLabel(x, y)); }
      return {
        kind: 'txt', svg: clockSVG(h, m), text: '现在是几点？', textClass: 'small', speak: '看钟表，现在是几点？', answer: ans, choices: shuffle([...opts]),
        hint: { say: m === 0 ? '短短的红针指着几，就是几点。长长的蓝针指着 12，就是整点。' : m === 30 ? '长长的蓝针指着 6，就是半点；短针刚走过几，就是几点半。' : '长针每走一大格是 5 分钟。数一数长针走了几大格。' },
      };
    },
  };

  // ---------- 人民币 ----------
  const COIN = { '1角': { v: 1, c: '#cfd8dc', r: 13 }, '5角': { v: 5, c: '#ffd54f', r: 15 }, '1元': { v: 10, c: '#e0e0e0', r: 18 } };
  const NOTE = { '5元': { v: 50, c: '#ba68c8' }, '10元': { v: 100, c: '#4fc3f7' }, '20元': { v: 200, c: '#a1887f' }, '50元': { v: 500, c: '#81c784' } };
  function moneySVG(items) {
    let x = 6, out = '';
    items.forEach((k) => {
      if (COIN[k]) { const c = COIN[k]; out += `<g><circle cx="${x + c.r}" cy="40" r="${c.r}" fill="${c.c}" stroke="#9e9e9e" stroke-width="1.5"/><text x="${x + c.r}" y="${44}" text-anchor="middle" font-size="${c.r > 15 ? 11 : 9}" font-weight="800" fill="#5d4037">${k}</text></g>`; x += c.r * 2 + 6; }
      else { const n = NOTE[k]; out += `<g><rect x="${x}" y="20" width="62" height="40" rx="4" fill="${n.c}" stroke="rgba(0,0,0,.25)"/><rect x="${x + 4}" y="24" width="54" height="32" rx="2" fill="none" stroke="rgba(255,255,255,.6)"/><text x="${x + 31}" y="46" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${k}</text></g>`; x += 68; }
    });
    return `<svg class="money" viewBox="0 0 ${x} 80">${out}</svg>`;
  }
  const yuanLabel = (jiao) => { const y = Math.floor(jiao / 10), j = jiao % 10; return y && j ? `${y} 元 ${j} 角` : y ? `${y} 元` : `${j} 角`; };
  function moneyChoices(ans, step) {
    const set = new Set([ans]);
    for (const dlt of shuffle([step, -step, 2 * step, -2 * step, 5, -5, 10, -10])) { if (set.size >= 4) break; if (ans + dlt > 0) set.add(ans + dlt); }
    return shuffle([...set]).map(yuanLabel);
  }
  T.money = {
    params(d) {
      if (d === 1) { const pool = ['1元', '1元', '5元', '10元', '20元']; return { items: Array.from({ length: R(2, 4) }, () => pick(pool)) }; }
      if (d === 2) { const pool = ['1元', '5角', '1角', '1元', '5角']; return { items: Array.from({ length: R(2, 4) }, () => pick(pool)) }; }
      const kind = pick(['buy', 'change', 'buy2']);
      if (kind === 'buy') return { kind, p: R(2, 9), n: R(2, 4), it: pick(['🍎 苹果', '🍦 冰淇淋', '🚗 玩具车', '🧃 果汁']) };
      if (kind === 'buy2') { const a = R(2, 9), b = R(2, 9); return { kind, a, b, ia: pick(['🍞 面包', '🥛 牛奶']), ib: pick(['🍌 香蕉', '🍪 饼干']) }; }
      return { kind, pay: pick([10, 20]), cost: R(3, 9) };
    },
    build(p, d) {
      if (d <= 2) {
        const order = ['50元', '20元', '10元', '5元', '1元', '5角', '1角'];
        const items = p.items.slice().sort((x, y) => order.indexOf(x) - order.indexOf(y));
        const jiao = items.reduce((t, k) => t + (COIN[k] || NOTE[k]).v, 0);
        return { kind: 'txt', svg: moneySVG(items), text: '一共有多少钱？', textClass: 'small', speak: '数一数，一共有多少钱？',
          answer: yuanLabel(jiao), choices: moneyChoices(jiao, jiao % 10 ? 1 : 10),
          hint: { say: '先数纸币和 1 元，再数角。10 角就是 1 元。' } };
      }
      if (p.kind === 'buy') {
        const [e, name] = p.it.split(' ');
        return { kind: 'txt', pic: e.repeat(p.n), text: `一个${name} ${p.p} 元，买 ${p.n} 个要多少钱？`, textClass: 'word', speak: `一个${name} ${p.p} 元，买 ${p.n} 个，要多少钱？`,
          answer: yuanLabel(p.p * p.n * 10), choices: moneyChoices(p.p * p.n * 10, 10), hint: { say: `${p.n} 个 ${p.p} 元，就是 ${p.p} 乘 ${p.n}。` } };
      }
      if (p.kind === 'buy2') {
        const [ea, na] = p.ia.split(' '), [eb, nb] = p.ib.split(' ');
        return { kind: 'txt', pic: ea + eb, text: `${na} ${p.a} 元，${nb} ${p.b} 元，一共多少钱？`, textClass: 'word', speak: `${na} ${p.a} 元，${nb} ${p.b} 元，一共要多少钱？`,
          answer: yuanLabel((p.a + p.b) * 10), choices: moneyChoices((p.a + p.b) * 10, 10), hint: { say: `把两个价钱加起来：${p.a} 加 ${p.b}。` } };
      }
      return { kind: 'txt', svg: moneySVG([`${p.pay}元`]), text: `用 ${p.pay} 元买 ${p.cost} 元的东西，找回多少钱？`, textClass: 'word', speak: `用 ${p.pay} 元，买 ${p.cost} 元的东西，要找回多少钱？`,
        answer: yuanLabel((p.pay - p.cost) * 10), choices: moneyChoices((p.pay - p.cost) * 10, 10), hint: { say: `找回的钱就是 ${p.pay} 减 ${p.cost}。` } };
    },
  };

  // ---------- 找规律 ----------
  const PAT = [['🍎', '🍌', '🍇'], ['🔴', '🔵', '🟢'], ['🐱', '🐭', '🧀'], ['⭐', '🌙', '☀️'], ['🚗', '🚌', '🚲'], ['🟥', '🟨', '🟦'], ['🐶', '🐱', '🐰'], ['🍓', '🍊', '🍇'],
    ['🌸', '🍀', '🌻'], ['🐶', '🦴', '🎾'], ['🚀', '🛸', '⭐'], ['🍦', '🍩', '🍪'], ['🐸', '🐢', '🐟'], ['🎈', '🎁', '🎂']];
  T.pattern = {
    params(d) {
      if (d === 1) return { k: 'ab', g: R(0, PAT.length - 1) };
      if (d === 2) return { k: pick(['abc', 'aab', 'abb']), g: R(0, PAT.length - 1) };
      if (d === 3) return { k: 'num', a: R(1, 10), s: pick([2, 5, 10, 3]) };
      return { k: 'down', a: R(30, 60), s: pick([2, 5, 10]) };
    },
    build(p) {
      if (p.k === 'num' || p.k === 'down') {
        const sign = p.k === 'num' ? 1 : -1, seq = Array.from({ length: 5 }, (_, i) => p.a + sign * p.s * i);
        const ans = seq[4];
        return { kind: 'num', text: `${seq.slice(0, 4).join(' , ')} , ?`, textClass: 'small', speak: `${seq.slice(0, 4).join('，')}，下一个是几？`,
          answer: ans, choices: numChoices(ans), hint: { say: `每次都${sign > 0 ? '多' : '少'} ${p.s}。${seq[3]} ${sign > 0 ? '加' : '减'} ${p.s} 是几？` } };
      }
      const g = PAT[p.g % PAT.length];
      const unit = p.k === 'ab' ? [g[0], g[1]] : p.k === 'abc' ? [g[0], g[1], g[2]] : p.k === 'aab' ? [g[0], g[0], g[1]] : [g[0], g[1], g[1]];
      const seq = Array.from({ length: unit.length * 2 + 2 }, (_, i) => unit[i % unit.length]);
      const ans = unit[(seq.length) % unit.length];
      const pool = [...new Set([...g, ...PAT.flat()])].filter((x) => x !== ans);
      const choices = shuffle([ans, ...shuffle(g.filter((x) => x !== ans)).slice(0, 2), ...shuffle(pool).slice(0, 3)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4));
      if (!choices.includes(ans)) choices[0] = ans;
      return { kind: 'emo', text: `${seq.join(' ')} ?`, textClass: 'pattern', speak: '找一找规律，下一个是什么？', answer: ans, choices: shuffle(choices),
        hint: { say: `一组一组地看：${unit.join('')}，然后又重复。` } };
    },
  };

  // ---------- 连加连减 ----------
  T.chain = {
    params(d) {
      if (d === 1) return { a: R(5, 20), b: R(3, 15), c: R(2, 12), op: '++' };
      if (d === 2) { const a = R(20, 50), b = R(5, 20); return { a, b, c: R(3, Math.min(30, a + b - 2)), op: '+-' }; }
      return { a: R(2, 9), b: R(2, 9), c: R(3, 20), op: '*+' };
    },
    build({ a, b, c, op }) {
      const s1 = op[0] === '*' ? '×' : '+', s2 = op[1] === '-' ? '−' : '+';
      const first = op[0] === '*' ? a * b : a + b, ans = op[1] === '-' ? first - c : first + c;
      const say1 = op[0] === '*' ? '乘' : '加', say2 = op[1] === '-' ? '减' : '加';
      return { text: `${a} ${s1} ${b} ${s2} ${c} = ?`, speak: `${a} ${say1} ${b} ${say2} ${c} 等于几？`, answer: ans, choices: numChoices(ans),
        hint: { say: `先算前面：${a} ${say1} ${b} 等于 ${first}，再${say2} ${c} 是几？` } };
    },
  };

  const NAMES = { add: '加法', sub: '减法', mul: '乘法', div: '除法', missing: '填空', compare: '比大小', word: '应用题', clock: '认钟表', money: '人民币', pattern: '找规律', chain: '连加连减' };

  window.MathGen = {
    NAMES,
    gen(type, d) {
      const p = T[type].params(d);
      return this.build(type, d, p);
    },
    build(type, d, p) {
      const q = T[type].build(p, d);
      q.type = type; q.d = d; q.p = p;
      q.kind = q.kind || 'num';
      q.key = type + ':' + JSON.stringify(p);
      return q;
    },
  };
})();
