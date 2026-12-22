// ==========================================================
// 数学关卡配置（题库）—— 以后加关卡、调难度只改这个文件
// ----------------------------------------------------------
// types: { 题型: [最低难度, 最高难度] }，同一关内会按孩子表现自动在范围内升降难度
//   add     加法     1 两位数+一位数(不进位)  2 两位数+一位数(进位)  3 两位数+两位数(不进位)  4 两位数+两位数(进位)
//   sub     减法     1 20以内  2 两位数-一位数(不退位)  3 两位数-一位数(退位)  4 两位数-两位数
//   mul     乘法     1 2/5/10的乘法  2 九九乘法  3 一位数×两位数(不进位)  4 一位数×两位数(进位)
//   div     除法     1 平均分(停车库)  2 乘法口诀除法  3 两位数÷一位数
//   missing 填空     1 □+b=c(20以内)  2 a+□=c  3 a-□=c  4 □×b=c
//   compare 比大小   1 比两个数  2 算式和数比  3 算式和算式比
//   word    应用题   1 20以内加减  2 两位数加减  3 乘除
//   clock   认钟表   1 整点  2 半点  3 几点几分  4 再过几小时
//   money   人民币   1 数钱（元）  2 元和角  3 买东西、找零
//   pattern 找规律   1 ABAB  2 ABC/AAB/ABB  3 数字递增  4 数字递减
//   chain   连加连减 1 a+b+c  2 a+b−c  3 a×b+c
// n: 题数（不写则普通关 8 题、Boss 关 10 题）
// ==========================================================
window.MATH_STATIONS = [
  { name: '第 1 站 · 加减出发', levels: [1, 2, 3, 4, 5] },
  { name: '第 2 站 · 减法山路', levels: [6, 7, 8, 9, 10] },
  { name: '第 3 站 · 除法车库', levels: [11, 12, 13, 14, 15] },
  { name: '第 4 站 · 冠军赛道', levels: [16, 17, 18, 19, 20] },
  { name: '第 5 站 · 钟表小镇', levels: [21, 22, 23, 24, 25] },
  { name: '第 6 站 · 购物街', levels: [26, 27, 28, 29, 30] },
];

window.MATH_LEVELS = [
  { id: 1,  name: '加法热身',     types: { add: [1, 2] } },
  { id: 2,  name: '减法小跳跳',   types: { sub: [1, 1] } },
  { id: 3,  name: '加减大混战',   types: { add: [2, 3], sub: [1, 2] } },
  { id: 4,  name: '乘法车队',     types: { mul: [1, 2] } },
  { id: 5,  name: 'Boss：吱吱加速', boss: true, types: { add: [2, 4], sub: [1, 2], mul: [1, 2] } },

  { id: 6,  name: '退位减法',     types: { sub: [2, 3] } },
  { id: 7,  name: '猜猜空格',     types: { missing: [1, 2] } },
  { id: 8,  name: '分一分',       types: { div: [1, 1] } },
  { id: 9,  name: '乘法高速',     types: { mul: [2, 3], sub: [2, 3] } },
  { id: 10, name: 'Boss：山路追击', boss: true, types: { sub: [2, 3], missing: [1, 2], div: [1, 1], add: [3, 4] } },

  { id: 11, name: '两位数减法',   types: { sub: [3, 4] } },
  { id: 12, name: '口诀除法',     types: { div: [1, 2] } },
  { id: 13, name: '比一比',       types: { compare: [1, 2] } },
  { id: 14, name: '大乘法',       types: { mul: [3, 4] } },
  { id: 15, name: 'Boss：车库大逃亡', boss: true, types: { sub: [3, 4], div: [2, 2], compare: [2, 3], mul: [3, 4] } },

  { id: 16, name: '两位数除法',   types: { div: [2, 3] } },
  { id: 17, name: '减法除法特训', types: { sub: [3, 4], div: [2, 3], missing: [3, 4] } },
  { id: 18, name: '小小应用题',   types: { word: [1, 2] } },
  { id: 19, name: '全能挑战',     types: { add: [4, 4], sub: [4, 4], mul: [3, 4], div: [2, 3], word: [2, 3] } },
  { id: 20, name: '总决赛',       boss: true, types: { sub: [4, 4], div: [3, 3], mul: [4, 4], word: [2, 3], compare: [3, 3] } },

  { id: 21, name: '认识整点',     types: { clock: [1, 1] } },
  { id: 22, name: '认识半点',     types: { clock: [1, 2] } },
  { id: 23, name: '找规律',       types: { pattern: [1, 3] } },
  { id: 24, name: '连加连减',     types: { chain: [1, 2] } },
  { id: 25, name: 'Boss：钟表小镇', boss: true, types: { clock: [2, 3], pattern: [2, 4], chain: [1, 3] } },

  { id: 26, name: '认识人民币',   types: { money: [1, 1] } },
  { id: 27, name: '元和角',       types: { money: [1, 2] } },
  { id: 28, name: '去购物',       types: { money: [3, 3], chain: [2, 3] } },
  { id: 29, name: '时间和规律',   types: { clock: [3, 4], pattern: [3, 4] } },
  { id: 30, name: 'Boss：超级总决赛', boss: true, types: { money: [2, 3], clock: [3, 4], chain: [2, 3], mul: [3, 4], div: [2, 3] } },
];
