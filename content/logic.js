// ==========================================================
// 思维迷宫岛：七巧板 + 编程小车
// tan: 七巧板图形名（见 js/play.js 的 FIGURES）；outline: true 只给外形，不画里面的线（更难）
// code: 路线图，每个字符一格：C 小车 H 车库 T 大树 . 空地
// ==========================================================
window.LOGIC_STATIONS = [
  { name: '第 1 站 · 拼拼看', levels: [1, 2, 3, 4] },
  { name: '第 2 站 · 开车回家', levels: [5, 6, 7, 8] },
  { name: '第 3 站 · 小小设计师', levels: [9, 10, 11, 12] },
];
window.LOGIC_LEVELS = [
  { id: 1, name: '七巧板入门', steps: [{ tan: 'tri2' }, { tan: 'sq2' }] },
  { id: 2, name: '小车出发', steps: [{ code: ['.....', '.....', 'C..H.', '.....', '.....'] }, { code: ['H....', '.....', '.....', 'C....', '.....'] }, { code: ['.....', '.C...', '.....', '...H.', '.....'] }] },
  { id: 3, name: '小鱼和帆船', steps: [{ tan: 'fish' }, { tan: 'boat' }] },
  { id: 4, name: 'Boss：拼图加路线', boss: true, steps: [{ tan: 'rect' }, { code: ['.....', '.T...', 'CT.H.', '.....', '.....'] }] },
  { id: 5, name: '绕过大树', steps: [{ code: ['..H..', '..T..', '.TTT.', '.....', '..C..'] }, { code: ['C.T..', '..T..', '.....', '.T.T.', '....H'] }] },
  { id: 6, name: '盖一座小房子', steps: [{ tan: 'house' }] },
  { id: 7, name: '树林小路', steps: [{ code: ['CT...', '.T.T.', '...T.', '.TTT.', '....H'] }, { code: ['...T.', '.T.TH', '.T.T.', '.T...', 'CTTT.'] }] },
  { id: 8, name: 'Boss：回家大冒险', boss: true, steps: [{ tan: 'tri5' }, { code: ['C.T..', 'T.T..', '...T.', '.T...', '.TT.H'] }] },
  { id: 9, name: '看外形拼图', steps: [{ tan: 'fish', outline: true }, { tan: 'boat', outline: true }] },
  { id: 10, name: '迷宫高手', steps: [{ code: ['CTH..', '.TTT.', '.T...', '.T.T.', '...T.'] }] },
  { id: 11, name: '看外形盖房子', steps: [{ tan: 'house', outline: true }] },
  { id: 12, name: 'Boss：七块全拼', boss: true, steps: [{ tan: 'square7' }, { code: ['..T.H', '.TT.T', '.....', 'TT.T.', 'C....'] }] },
];
