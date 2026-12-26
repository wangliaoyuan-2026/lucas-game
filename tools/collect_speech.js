// 收集游戏里所有会朗读的句子，拆成小段，输出 JSON：[{pack, key}]。由 gen_voice.py 调用
const path = require('path'), R = (f) => require(path.join(__dirname, '..', f));
global.window = global; global.MutationObserver = class { observe() { } }; global.document = { documentElement: {} };
['content/math-levels.js', 'js/characters.js', 'js/math.js', 'content/hanzi.js', 'js/hanzi.js', 'content/english.js', 'js/english.js', 'content/rewards.js', 'content/logic.js', 'js/play.js', 'js/mapart.js', 'content/idioms.js', 'content/idioms-py.js', 'js/idiom.js', 'content/dino.js', 'content/ocean.js', 'content/ocean2.js', 'content/insect.js', 'content/dino-media.js', 'js/dino.js', 'js/voice.js'].forEach(R);
const seen = new Map();
const add = (pack, x) => { if (!x) return; if (Array.isArray(x)) return x.forEach((y) => add(pack, y)); const en = typeof x === 'object'; for (const k of Voice.chunks(en ? x.en : x, en ? 'en' : 'zh')) if (!seen.has(k)) seen.set(k, pack); };
// 界面
const N = { cat: 'Lucas 猫', mouse: '吱吱' };
['太棒了！', '真厉害！', '答对啦！', '好聪明！', '追上一步！', '漂亮！', '再想想哦，看看提示', '差一点点，再试一次', '没关系，看看提示', '先通过前面的关卡才能解锁哦', '这辆车还没解锁，继续闯关就能得到！', '还没得到，继续闯关就能收集到！', '你获得了一辆新车！', '太厉害啦，全部完成！', '停好啦！数一数，每个车库有几辆？',
  `Lucas，欢迎来到闯关乐园！帮${N.cat}抓住${N.mouse}吧！`, `抓到啦！${N.cat}抓住了${N.mouse}！`, `今天的油用完啦，${N.cat}要睡觉了，明天再来吧！`,
  '拼好啦，真漂亮！', '点箭头排好路线，送小车回家。', '开出地图啦，从这一步改一改。', '撞到大树啦，从这一步改一改。', '还没到家，后面再加几步。', '到家啦！你真会指路！'].forEach((t) => add('core', t));
MapArt.ISLANDS.filter((t) => !t.open).forEach((t) => add('core', `${t.name}还在建造中，很快就能去探险啦！`));
Object.values(Play.FIGURES).forEach((f) => add('core', `拼一个${f.name}，把彩色的板子拖进去。`));
VEHICLES.forEach((r) => add('core', r.name + '！'));
POSTCARDS.forEach((r) => { add('core', `你获得了一张动物明信片：${r.name}！`); add('core', `${r.name}，住在${r.home}。`); });
MAGNETS.forEach((r) => { add('core', `你获得了一个冰箱贴：${r.place}，${r.name}！`); add('core', `${r.place}，${r.name}！`); });
[MATH_LEVELS, HanziGen.levels, EnglishGen.levels, LOGIC_LEVELS].forEach((ls) => ls.forEach((l) => add('core', `第 ${l.id} 关，${l.name}！`)));
for (let i = 0; i <= 450; i++) seen.set('zh|' + i, 'core');
seen.set('zh|两', 'core');
// 数学：随机出很多题，把固定句子收全
const D = { add: 4, sub: 4, mul: 4, div: 3, missing: 4, compare: 3, word: 3, clock: 4, money: 3, pattern: 4, chain: 3 };
for (const t in D) for (let d = 1; d <= D[t]; d++) for (let i = 0; i < 6000; i++) { const q = MathGen.gen(t, d); add('core', q.speak); add('core', q.hint.say); }
// 汉字
for (const it of HanziGen.ALL) {
  const lv = HanziGen.levels.find((l) => l.chars.includes(it.c));
  for (const t of Object.keys(HanziGen.NAMES)) for (let i = 0; i < 12; i++) { const q = HanziGen.make(it.c, t, lv); add('hanzi', q.speak); add('hanzi', q.hint.say); }
  add('hanzi', `${it.w[0]}的${it.c}。${it.w.join('，')}。${it.s}`); it.w.forEach((w) => add('hanzi', w)); add('hanzi', it.s);
}
// 英文
const learn = (it) => { if (!it) return; add('english', it.say || [{ en: it.w }]); add('english', { en: it.w }); if (!it.sentenceOnly) { add('english', it.zh); if (it.s) add('english', { en: it.s }); } };
for (const lv of EnglishGen.levels) for (let r = 0; r < 400; r++) for (const t of new Set(lv.types)) { const q = EnglishGen.make(t, lv); add('english', q.speak); add('english', q.hint.say); learn(q.learn); if (q.kind === 'order') q.choices.forEach((w) => add('english', { en: w })); if (q.kind === 'spell') q.tiles.forEach((c) => add('english', { en: c })); }
// 成语接龙：成语、解释、提示用的单字
Object.values(IdiomGame.SAY).forEach((t) => add('core', t));
for (const x of IdiomGame.D.values()) if (x.kid) { add('idiom', x.w); add('idiom', x.m); [...x.w].forEach((c) => add('idiom', c)); }
// 恐龙立体书
DinoBook.LINES.forEach((t) => add('dino', t));
console.log(JSON.stringify([...seen].map(([key, pack]) => ({ pack, key }))));
