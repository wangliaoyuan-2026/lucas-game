# Lucas 的闯关乐园

一个给 5 岁小朋友的离线闯关学习游戏（PWA）。在 iPad/iPhone 的 Safari 打开网址 → 分享 → 添加到主屏幕，之后断网也能玩。

## 文件结构
- `content/math-levels.js` 数学关卡配置（加关卡、调难度只改这里）
- `content/hanzi.js` 汉字题库：每个字的拼音、词语、短句、图片（加字只改这里；加了新字要重新生成 `fonts/kai.woff2` 字体子集，否则新字会用系统字体显示）
- `js/hanzi.js` 汉字出题器
- `content/english.js` 英文题库（参考 RAZ aa–C：单词、句子、高频词、押韵词、25 关配置）；`js/english.js` 英文出题器（9 种题型）
- `content/rewards.js` 奖励：动物明信片（汉字）、世界各地冰箱贴（英文）；小汽车（数学）在 `js/characters.js`
- `js/math.js` 数学出题器（各题型和提示）
- `js/app.js` 游戏主程序（地图、闯关、车库、家长设置、每日时长）
- `js/characters.js` 角色形象和车库车辆
- `voice/` 妈妈录的语音（A 答对夸奖、B 答错鼓励、C 新车/未解锁、D 老鼠嘲笑），在 `js/app.js` 的 `VOICE` 里对应
- `sw.js` 离线缓存——**每次更新内容都要改 VERSION**，设备联网打开后会自动换新版

## 多设备同步
进度存在 GitHub 私密 Gist `21d90d80629c9809abd9da3c7ab9de4b`（`js/sync.js`）。每台设备在家长设置 → 多设备同步 里粘贴同一把只有 Gist 读写权限的 GitHub 密钥，联网时自动合并（星星取最高、汽车合并、错题在任一设备答对就清除、统计按设备分开再相加）。

## 家长入口
点 ⚙️，答对一道两位数乘两位数的题即可进入：改角色名字、设每天时长、看错题统计。

## 素材授权
- 猫、老鼠动画：[Google Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/)，CC BY 4.0
- 奶酪图片：[Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji)，MIT License，Copyright (c) Microsoft Corporation
- 楷体字体：[霞鹜文楷 LXGW WenKai](https://github.com/lxgw/LxgwWenKai)，SIL Open Font License 1.1（已按游戏用到的字做子集）
- 动画播放：[lottie-web](https://github.com/airbnb/lottie-web)，MIT License

## v2：新玩法和新声音
- `js/play.js` 新玩法：赛车换道、打老鼠、喂怪兽（拼单词）、七巧板、编程小车；Boss 战场面和“哪道题用哪种玩法”（`pickMode`）在 `js/app.js`
- `content/logic.js` 思维迷宫岛的关卡（七巧板图形名、小车路线图）
- `js/voice.js` 题目朗读：播放提前生成的童声（`voice/pack-*.bin` + `voice/index.json`），缺哪一句就用系统朗读
- **改了题目、字、诗之后**：先运行 `.venv/bin/python tools/gen_voice.py` 补声音；加了新汉字再运行 `tools/gen_font.sh` 补楷体；最后运行 `python3 tools/release.py 版本号`（改版本号并写入文件指纹，**每次发布前必须运行**）
- 声音是用 edge-tts 生成的微软神经网络语音（中文云夏、英文 Ana），走的是非官方接口，只供家庭自用

## 成语接龙（v2.2）
- 玩法参考车机上的语音接龙：接的成语第一个字要和上一个的最后一个字同音（不管声调），四字成语，不限时，同一个成语最多说两次；有提示、跳过、解释，也可以用说的
- `js/idiom.js` 游戏本体（听懂说的话、话筒、出题、徽章）；没有话筒或没网时用“选一选”“写一写”
- `content/idioms.js` 成语库：`IDIOM_KID` 会出题的（带解释），`IDIOM_MORE` 只用来判断对错的
- **加了成语之后**：`node tools/gen_idioms.js` 标拼音（多音字在里面的修正表改）→ `tools/gen_font.sh` → `.venv/bin/python tools/gen_voice.py`（已发布的声音包不动，只加新包）→ `python3 tools/release.py 版本号`

## 首页世界地图（v2.5）
- 海面和七座小岛的图片在 `img/map/`（可灵 AI 生成），布局和样式在 `css/style.css` 的“世界地图（首页）”一段；加新岛：放一张透明底的 `img/map/岛名.webp`，在 `js/mapart.js` 的 `ISLANDS` 加一条，在 `sw.js` 的 `FILES` 加上图片

## 立体书园（四本书）
- 先选书（恐龙、海洋、海洋大探险、昆虫），再翻页：点动物听介绍、看详细（身体、大小、食物、住哪里或什么时候、动画）、玩小挑战得卡片
- `js/dino.js` 所有书共用的程序；`content/dino.js`、`content/ocean.js`、`content/ocean2.js`、`content/insect.js` 是四本书的内容；图片和动画在 `img/dino/`，由可灵 AI 生成，不是真实照片，恐龙的颜色是想象的
- **加一本新书**：照 `content/ocean.js` 写一个内容文件 → 在 `js/dino.js` 的 `BOOKS` 里加一项 → 把文件加进 `index.html`、`sw.js` 的 FILES 和 `tools/collect_speech.js` → 图片放进 `img/dino/` 后运行 `python3 tools/dino_media.py` → 补声音 → 发布
- 抠图：`tools/cut_dino.py`、`tools/cut_sea.py`；`flat: true` 不画影子，`hand: true` 和小手比大小；念错的多音字在 `tools/gen_voice.py` 的 `SOUND` 里改
