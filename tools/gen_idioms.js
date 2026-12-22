// 给成语自动标拼音，生成 content/idioms-py.js。用法：node tools/gen_idioms.js（只能在 Mac 上运行，用系统自带的汉字转拼音）
// 多音字系统会标错，在下面 KID_FIX / MORE_FIX 里改
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'); global.window = {}; require(path.join(ROOT, 'content/idioms.js'));
const kid = window.IDIOM_KID.split('\n').map((l) => l.split('|')[0]), more = window.IDIOM_MORE.split(/\s+/);
// 单字默认读音的修正
const CH = { 地: 'dì', 了: 'liǎo', 着: 'zhuó', 的: 'dì', 还: 'huán', 薄: 'bó', 给: 'jǐ', 佛: 'fó', 泊: 'bó', 勒: 'lè', 壳: 'qiào', 干: 'gān', 长: 'cháng', 卜: 'bǔ', 嚼: 'jiáo', 朝: 'cháo', 为: 'wéi', 露: 'lù', 冠: 'guān' };
// 出题成语：整条拼音（带声调）
const KID_FIX = { 羞羞答答: 'xiū xiū dā dā', 百发百中: 'bǎi fā bǎi zhòng', 叶公好龙: 'yè gōng hào lóng', 对牛弹琴: 'duì niú tán qín', 拔苗助长: 'bá miáo zhù zhǎng', 嫦娥奔月: 'cháng é bèn yuè', 久别重逢: 'jiǔ bié chóng féng', 里应外合: 'lǐ yìng wài hé', 长年累月: 'cháng nián lěi yuè', 日积月累: 'rì jī yuè lěi', 亲密无间: 'qīn mì wú jiàn', 数一数二: 'shǔ yī shǔ èr', 飞来横祸: 'fēi lái hèng huò', 东倒西歪: 'dōng dǎo xī wāi', 风调雨顺: 'fēng tiáo yǔ shùn', 舞文弄墨: 'wǔ wén nòng mò', 跳梁小丑: 'tiào liáng xiǎo chǒu', 怪模怪样: 'guài mú guài yàng', 歪打正着: 'wāi dǎ zhèng zháo', 朝气蓬勃: 'zhāo qì péng bó', 朝三暮四: 'zhāo sān mù sì', 应有尽有: 'yīng yǒu jìn yǒu', 得心应手: 'dé xīn yìng shǒu', 好事多磨: 'hǎo shì duō mó', 茅塞顿开: 'máo sè dùn kāi', 狼吞虎咽: 'láng tūn hǔ yàn', 众所周知: 'zhòng suǒ zhōu zhī', 纵横交错: 'zòng héng jiāo cuò', 刚正不阿: 'gāng zhèng bù ē', 兴高采烈: 'xìng gāo cǎi liè', 螳臂当车: 'táng bì dāng chē', 设身处地: 'shè shēn chǔ dì', 绝处逢生: 'jué chù féng shēng', 相提并论: 'xiāng tí bìng lùn', 迎刃而解: 'yíng rèn ér jiě', 因地制宜: 'yīn dì zhì yí', 曲径通幽: 'qū jìng tōng yōu', 鼓足干劲: 'gǔ zú gàn jìn', 外圆内方: 'wài yuán nèi fāng', 发奋图强: 'fā fèn tú qiáng', 捉襟见肘: 'zhuō jīn jiàn zhǒu', 魂不守舍: 'hún bù shǒu shè', 恋恋不舍: 'liàn liàn bù shě', 责无旁贷: 'zé wú páng dài', 浑水摸鱼: 'hún shuǐ mō yú', 论功行赏: 'lùn gōng xíng shǎng', 干净利落: 'gān jìng lì luò', 为所欲为: 'wéi suǒ yù wéi', 为人师表: 'wéi rén shī biǎo', 舍己为人: 'shě jǐ wèi rén' };
// 判断用的成语：只有第几个字读音不同（不用管声调）
const MORE_FIX = { 草长莺飞: '1zhang', 土生土长: '3zhang', 重整旗鼓: '0chong', 重见天日: '0chong', 重温旧梦: '0chong', 旧地重游: '2chong', 卷土重来: '2chong', 破镜重圆: '2chong', 山重水复: '1chong', 浴火重生: '2chong', 一朝一夕: '1zhao', 有朝一日: '1zhao', 朝思暮想: '0zhao', 朝夕相处: '0zhao', 朝令夕改: '0zhao', 字里行间: '2hang', 众口难调: '3tiao', 弹冠相庆: '0tan', 不省人事: '1xing', 好逸恶劳: '2wu', 大模大样: '1mu', 装模作样: '1mu', 全军覆没: '3mo', 神出鬼没: '3mo', 图穷匕见: '3xian', 称心如意: '0chen', 否极泰来: '0pi', 含情脉脉: '3mo' };

const chars = new Set([...kid, ...more].join(''));
// 常用字（GB2312 一级 3755 字）：语音识别成同音字时也能对上
const dec = new TextDecoder('gb2312'); for (let h = 0xB0; h <= 0xD7; h++) for (let l = 0xA1; l <= 0xFE; l++) { const c = dec.decode(Uint8Array.of(h, l)); if (/^[\u4e00-\u9fff]$/.test(c)) chars.add(c); }
const tmp = path.join(require('os').tmpdir(), 'lucas-chars.json'); fs.writeFileSync(tmp, JSON.stringify([...chars]));
const P = JSON.parse(execFileSync('osascript', ['-l', 'JavaScript', '-e', `ObjC.import('Foundation'); const a=JSON.parse(ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError('${tmp}',4,null))); const r={}; for(const c of a) r[c]=ObjC.unwrap($(c).stringByApplyingTransformReverse('Han-Latin',false)); JSON.stringify(r)`], { maxBuffer: 1e8 }).toString());
Object.assign(P, CH);
const flat = (s) => s.normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
const py = {}; kid.forEach((w) => { py[w] = KID_FIX[w] || [...w].map((c) => P[c]).join(' '); });
const sy = {}; Object.keys(P).sort().forEach((c) => { const k = flat(P[c]); if (/^[a-z]+$/.test(k)) sy[k] = (sy[k] || '') + c; else console.log('没有拼音', c, P[c]); });
for (const w of [...Object.keys(KID_FIX), ...Object.keys(MORE_FIX)]) if (!kid.includes(w) && !more.includes(w)) console.log('修正表里的词不在成语库', w);
fs.writeFileSync(path.join(ROOT, 'content/idioms-py.js'), `// 由 tools/gen_idioms.js 自动生成，不要手改\nwindow.IDIOM_PY = ${JSON.stringify(py)};\nwindow.IDIOM_FIX = ${JSON.stringify(MORE_FIX)};\nwindow.IDIOM_SY = ${JSON.stringify(sy)};\n`);
console.log('出题', kid.length, '判断', more.length, '单字', Object.keys(P).length, '音节', Object.keys(sy).length);
