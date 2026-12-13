// 공통 상수, 수학, 시드 난수, 색, 기기 단계.
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a)));
const smooth = (t) => t * t * (3 - 2 * t);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const fmt = (n) => Math.round(n).toLocaleString('en-US');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 색: 색은 모래에만. 글자와 먹줄은 먹의 농도로만.
const PLASTER = [242, 237, 227];
const PIG = [[224, 160, 28], [44, 76, 154], [196, 63, 41], [63, 122, 90], [250, 247, 239]];
PIG.push([0, 1, 2].map((k) => Math.round(PIG.slice(0, 5).reduce((s, c) => s + c[k], 0) / 5))); // 5: 다섯 안료를 고루 섞은 회색
const PIG_NAME = ['사프란', '청금', '주홍', '녹송', '흰 모래', '섞인 회색'];
const DENS = [1, 0.82, 0.64];
// RGB 표: [색][농도] → [r,g,b]
const PAL = PIG.map((c) => DENS.map((d) => [0, 1, 2].map((k) => Math.round(PLASTER[k] + (c[k] - PLASTER[k]) * d))));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const inkA = (a) => `rgba(39,35,31,${a})`;
const PLASTER_CSS = '#f2ede3';
const SHADE_CSS = '#e4ddd0';
// 물이 빠진 뒤의 젖은 회벽: 물의 면보다 한 단 더 짙어, 물이 빠지는 자리가 보이고 한 문장에서 바래 간다
const WET_CSS = '#d9d1c3';
const INK_CSS = '#27231f';
// 두루마리의 종이: 회벽보다 한 단 희어, 덮을 때와 감겨 걷힐 때 회벽과 갈린다
const PAPER_CSS = '#fcfaf4';
function mixRGB(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

// 기기와 화면
const E = {
  vw: 0, vh: 0, dpr: 1, mobile: false, short: 0, tier: 0, cellPx: 3, reduced: false, static: false,
  shelfH: 72, ax: 0, ay: 0, s1: 100, D1: 100, kb: 0.42, bandTop: 0,
};
const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
function readEnv() {
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight;
  E.vw = vw; E.vh = vh;
  E.dpr = Math.min(window.devicePixelRatio || 1, 2);
  E.mobile = vw <= 720;
  E.short = Math.min(vw, vh);
  E.reduced = mqReduce.matches;
  E.static = E.reduced || (vh < 500 && vw > vh);
  E.shelfH = E.mobile ? Math.min(72, vh * 0.1) : 72;
  E.kb = E.mobile ? 0.6 : 0.42;
  const usable = vh - E.shelfH;
  if (E.mobile) {
    E.D1 = Math.min(vw * 0.92, vh * 0.56);
    E.ax = vw / 2;
    E.ay = E.shelfH + 10 + E.D1 / 2;
  } else {
    E.D1 = 0.9 * Math.min(vw, usable);
    E.ax = vw / 2;
    E.ay = E.shelfH + usable / 2;
  }
  E.s1 = E.D1 / 2;
}
function pickTier() {
  const hc = navigator.hardwareConcurrency || 4;
  const area = E.vw * E.vh * E.dpr * E.dpr;
  let t = hc >= 8 ? 0 : hc >= 4 ? 1 : 2;
  if (area > 7e6) t = Math.min(2, t + 1);
  return t;
}
const CELL_PX = { desk: [3, 4, 5], mob: [1.75, 2.25, 3] };
function cellPxFor(tier) { return (E.mobile ? CELL_PX.mob : CELL_PX.desk)[tier]; }
const PILE_CAP = () => (E.mobile ? 50000 : 200000);

// 페이지 상태(독자의 손이 한 일 포함). 어디에도 저장하지 않는다.
const S = {
  t: 0, dt: 0.016, last: 0, frame: 0,
  sy: 0, lastSy: 0, vel: 0, kv: 0,
  sel: 0,
  sent: false, sendT0: -1, filled: false, washed: false, shelfGone: false,
  P: 0, velSigned: 0, lastInput: -9,
  writes: 0,
  slow: 0,
};
const BOT = [4800, 4800, 4800, 4800, 4800];
const DROP = { n: 0, col: new Uint8Array(24001), removed: new Uint8Array(24001), spill: 0, scraped: 0, rm: 0 };
function takeGrain(c) {
  if (S.sent || c < 0 || c > 4 || BOT[c] <= 0) return 0;
  BOT[c]--;
  DROP.n++;
  DROP.col[DROP.n] = c;
  shelfDirty = true;
  return DROP.n;
}
function removeDrop(ord, why) {
  if (!ord || DROP.removed[ord]) return;
  DROP.removed[ord] = 1;
  DROP.rm++;
  if (why === 'spill') DROP.spill++;
}
function droppedCount() {
  let n = 0;
  for (let k = 1; k <= DROP.n; k++) if (!DROP.removed[k]) n++;
  return n;
}
let shelfDirty = true;
