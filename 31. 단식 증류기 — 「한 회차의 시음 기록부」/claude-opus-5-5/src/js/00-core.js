// ── 공통: 팔레트, 수학, 난수, 잡음, 스프링, 서식 ─────────────────────────
const PAL = { soot: '#14100d', paper: '#eee6d3', ink: '#2b2119', cu: '#b4612e', amber: '#d39a3c' };
const RGB = {};
for (const k in PAL) { const h = PAL[k]; RGB[k] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
// 같은 색의 농도: a는 불투명도, 섞기는 두 색 사이
const rgba = (k, a = 1) => { const c = RGB[k]; return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const mix = (k1, k2, t, a = 1) => { const c1 = RGB[k1], c2 = RGB[k2]; return `rgba(${Math.round(c1[0] + (c2[0] - c1[0]) * t)},${Math.round(c1[1] + (c2[1] - c1[1]) * t)},${Math.round(c1[2] + (c2[2] - c1[2]) * t)},${a})`; };
const CHALK = rgba('paper', 0.55);
// 놋쇠: 새 색을 들이지 않고 구리를 라벨지 쪽으로 4분의 1 묽힌 농도(--cu-s와 같은 쪽). 호박은 묶음 IV에서만 쓴다
RGB.brass = RGB.cu.map((v, i) => Math.round(v + (RGB.paper[i] - v) * 0.25));
const BRASS = rgba('brass');

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const smr = (a, b, v) => sm(inv(a, b, v));
const ease = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const TAU = Math.PI * 2;

// 결정적 난수
function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = (x | 0) * 374761393 + (y | 0) * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
// 값 잡음과 옥타브 합
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o = 2) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); n += a; a *= 0.5; f *= 2; } return s / n; }
// 오차 함수(바팅·스밈의 농도 띠)
function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
const erfc = (x) => 1 - erf(x);

// 스프링: 초과 ov(0.08-0.15), 0.5초 안에 정착
function springAt(tau, ov) {
  if (tau <= 0) return 0; if (tau >= 0.6) return 1;
  const l = Math.log(ov), z = -l / Math.sqrt(Math.PI * Math.PI + l * l), w = 4 / (z * 0.5), wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * tau));
}

// 카메라: 거리 1-5 ↔ 배율 1/4/12/40/150 (배율은 설명용 카메라 값)
const SV = [1, 4, 12, 40, 150];
function scaleOf(d) { d = clamp(d, 1, 5); const i = Math.min(3, Math.floor(d - 1)); const f = d - 1 - i; return SV[i] * Math.pow(SV[i + 1] / SV[i], f); }
function distOf(s) { if (s <= 1) return 1; for (let i = 0; i < 4; i++) if (s <= SV[i + 1]) return 1 + i + Math.log(s / SV[i]) / Math.log(SV[i + 1] / SV[i]); return 5; }
function camAt(keys, p) {
  if (p <= keys[0][0]) return { s: scaleOf(keys[0][1]), x: keys[0][2], y: keys[0][3] };
  const n = keys.length;
  if (p >= keys[n - 1][0]) { const k = keys[n - 1]; return { s: scaleOf(k[1]), x: k[2], y: k[3] }; }
  let i = 0; while (i < n - 2 && p > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const t = inv(a[0], b[0], p), e = b[4] === 'lin' ? t : ease(t);
  const s1 = scaleOf(a[1]), s2 = scaleOf(b[1]), s = s1 * Math.pow(s2 / s1, e);
  let w;
  if (Math.abs(s2 - s1) < 1e-6) w = e; else if (s2 > s1) w = (1 - s1 / s) / (1 - s1 / s2); else w = 1 - (1 - s2 / s) / (1 - s2 / s1);
  return { s, x: a[2] + (b[2] - a[2]) * w, y: a[3] + (b[3] - a[3]) * w };
}

// 서식
const nf = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const glen = (s) => Array.from(String(s)).length;
// 날짜 셈(검정일 기준, UTC 자정)
const dnum = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d || 1) / 864e5; };
