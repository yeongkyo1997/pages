// 공통 도구: 색, 수식, 난수, DOM, 손이 남긴 상태
const PAL = { k: '#140707', r: '#9e2a1f', s: '#cfc7bd', d: '#a69c90', m: '#2a2420', w: '#fffaf0' };
const RGB = { k: [20, 7, 7], r: [158, 42, 31], s: [207, 199, 189], d: [166, 156, 144], m: [42, 36, 32], w: [255, 250, 240] };
const rgba = (c, a) => 'rgba(' + RGB[c][0] + ',' + RGB[c][1] + ',' + RGB[c][2] + ',' + a + ')';
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const seg = (p, a, b) => clamp((p - a) / (b - a));
const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const h2 = (i, j) => { let n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const $ = (q, r) => (r || document).querySelector(q);
const $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
const nf = (n, d = 0) => { const s = n.toFixed(d).split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (s[1] ? '.' + s[1] : ''); };
const pad2 = (n) => String(n).padStart(2, '0');
const utc = (d) => { const a = d.split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2] || 1); };
const dayDiff = (a, b) => Math.round((utc(a) - utc(b)) / 864e5);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function el(tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
  if (html != null) e.innerHTML = html;
  return e;
}
// 편집 거리 (대조 시험 띠의 농도 차)
function lev(a, b) {
  const A = Array.from(a), B = Array.from(b); const n = A.length, m = B.length;
  if (!n) return m; if (!m) return n;
  let prev = new Array(m + 1), cur = new Array(m + 1);
  for (let j = 0; j <= m; j++) prev[j] = j;
  for (let i = 1; i <= n; i++) {
    cur[0] = i;
    for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    const t = prev; prev = cur; cur = t;
  }
  return prev[m];
}
// 감쇠 스프링: 넘침 약 12%, 0.5초 안에 가라앉음
function spring(t) {
  if (t <= 0) return 0; if (t > 0.9) return 1;
  const z = 0.56, w = 14.3, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
const N = DATA.num;
const DAY = DATA.meta.day;
const SHEET = {}; DATA.sheets.forEach((s) => { SHEET[s.n] = s; });
// 시트 값에서 나온 계산값
const CALC = {
  gapDays: dayDiff(N.release, N.prevRelease),
  gapMonths: (+N.release.slice(0, 4) - +N.cutoff.slice(0, 4)) * 12 + (+N.release.slice(5, 7) - +N.cutoff.slice(5, 7)),
  sinceDays: dayDiff(DAY, N.release),
  spanDays: dayDiff(N.floorDay, N.release),
  ratio: N.ctx / N.out,
  T: N.out / N.speed,
  chars: N.out * N.chars,
  price: N.out * N.pout / 1e6,
  bins: Math.ceil(N.out / N.speed)
};
CALC.total = N.ttft + CALC.T;
CALC.M = Math.sqrt(CALC.ratio);

// 손이 남긴 것. 되감아도 남는 값은 여기에만 둔다.
const ST = {
  sheets: [], sheetOpen: 0, cuts: [5], cutIdx: 5, dust: 12, loupe: [], loupeAt: -1, loupeOpen: -1,
  eps: 0.4, focuser: null, masks: new Array(120).fill(null), wand: null, agit: 0, edges: [0, 0, 0, 0], stain: 0, stainSide: -1,
  steps: [], butted: false, cmpSel: -1,
  fix: [0, 0, 0, 0, 0], fixAt: [0, 0, 0, 0, 0], acc: null, rew: [],
  water: 0, unrolled: [], spots: null, clockMin: null, clockMax: null
};
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches || (window.innerWidth > window.innerHeight && window.innerHeight < 500);
const SC = {};
let TIER = 2;
function pickTier() {
  const hc = navigator.hardwareConcurrency || 4, w = window.innerWidth, dpr = window.devicePixelRatio || 1;
  let t = 2;
  if (w <= 720 || hc <= 4) t = 1;
  if (hc <= 2 || (w * window.innerHeight * dpr * dpr > 9e6 && hc < 8)) t = Math.min(t, 1);
  if (hc <= 2 && w <= 720) t = 0;
  return t;
}
const dens = () => (TIER === 2 ? 1 : TIER === 1 ? 0.5 : 0.4);
function addOnce(arr, v) { if (arr.indexOf(v) < 0) { arr.push(v); return true; } return false; }
