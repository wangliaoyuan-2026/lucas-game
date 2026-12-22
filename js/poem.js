// 古诗出题器：听诗句补字、接下一句、把诗句排好顺序
(function () {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const POEM = POEMS.trim().split('\n').map((l, i) => { const [t, dy, by, ls, e, mean] = l.split('|'); return { i, t, dy, by, lines: ls.split('/'), e, mean }; });
  const CHARS = [...new Set(POEM.flatMap((p) => p.lines.join('').split('')))];
  const NAMES = { blank: '补缺的字', next: '接下一句', porder: '诗句排队' };
  const levels = [], stations = []; let id = 0;
  POEM_STATIONS.forEach((name, si) => {
    const ps = POEM.slice(si * 4, si * 4 + 4), ids = [];
    ps.forEach((p) => { id++; ids.push(id); levels.push({ id, name: p.t, poems: [p.i], learn: true }); });
    id++; ids.push(id); levels.push({ id, name: 'Boss：诗词大会', boss: true, poems: ps.map((p) => p.i) });
    stations.push({ name, levels: ids });
  });
  // item：诗的编号-第几句-第几个字
  function make(type, item) {
    const [pi, li, ci] = item.split('-').map(Number), p = POEM[pi], line = p.lines[li];
    let q;
    if (type === 'blank') {
      const c = line[ci], ds = shuffle(CHARS.filter((x) => !line.includes(x))).slice(0, 3);
      q = { kind: 'hz', text: line.slice(0, ci) + '□' + line.slice(ci + 1), textClass: 'hz-sent', sub: `《${p.t}》听一听，少了哪个字？`, pic: p.e, speak: `${line}。少了哪个字？`, answer: c, choices: shuffle([c, ...ds]), hint: { say: `再听一遍：${line}。` } };
    } else if (type === 'next') {
      const nx = p.lines[li + 1], ds = shuffle(POEM.flatMap((x) => x.lines).filter((l) => l !== nx && l !== line && l.length === nx.length)).slice(0, 2);
      q = { kind: 'line', text: line, textClass: 'hz-sent', sub: `《${p.t}》下一句是什么？`, pic: p.e, speak: `${line}。下一句是什么？`, answer: nx, choices: shuffle([nx, ...ds]), hint: { say: `下一句是：${nx}。` } };
    } else {
      let tiles; do { tiles = shuffle(p.lines.slice()); } while (tiles.join() === p.lines.join());
      q = { kind: 'order', zh: true, text: '', sub: `《${p.t}》按顺序点诗句`, pic: p.e, speak: `把《${p.t}》的诗句排好队。`, answer: p.lines.join(' '), choices: tiles, punct: '', hint: { say: `听一听整首诗：${p.lines.join('。')}。` } };
    }
    return Object.assign(q, { type, item, key: `po:${type}:${item}`, log: `${p.t} · ${type === 'porder' ? '全诗' : line} · ${NAMES[type]}` });
  }
  function plan(lv, review) {
    const steps = [];
    const blank = (pi, li) => ({ type: 'blank', item: `${pi}-${li}-${POEM[pi].lines[li] === '鹅鹅鹅' ? 0 : Math.floor(Math.random() * 5)}` });
    // 每句“补字”不能选“鹅鹅鹅”（三个字一样）
    const okLines = (pi) => [0, 1, 2, 3].filter((l) => new Set(POEM[pi].lines[l]).size > 1);
    if (lv.boss) {
      lv.poems.forEach((pi) => { steps.push(blank(pi, pick(okLines(pi))), { type: 'next', item: `${pi}-${pick([0, 1, 2])}-0` }); });
      shuffle(steps); steps.push({ type: 'porder', item: `${pick(lv.poems)}-0-0` });
    } else {
      const pi = lv.poems[0];
      okLines(pi).forEach((l) => steps.push(blank(pi, l)));
      steps.push({ type: 'next', item: `${pi}-${pick([0, 2])}-0` }, { type: 'next', item: `${pi}-1-0` }, { type: 'porder', item: `${pi}-0-0` });
    }
    review.filter((r) => !lv.poems.includes(+r.item.split('-')[0])).slice(0, 1).forEach((r) => steps.splice(1, 0, { review: r }));
    return steps;
  }
  window.PoemGen = { levels, stations, make, plan, POEM, NAMES };
})();
