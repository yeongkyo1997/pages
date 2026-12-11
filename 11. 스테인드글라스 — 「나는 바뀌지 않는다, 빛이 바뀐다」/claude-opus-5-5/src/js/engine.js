// ===== engine: 배치 측정, 진행도, 세 겹 평활, 카메라, 해, 문턱 스프링, 성능 단계, 단일 rAF 루프 =====
const WORLD = { FY: 0.12, EH: 12, ZE: 24, WALL_TOP: -2.6, REF: [0, -0.5], SADDLE: [-0.16, -0.32, -0.48, -0.64, -0.8] };
const TAU_L = { n: 0.08, m: 0.12, f: 0.2 };
const PAR = { n: 1.6, m: 1, f: 0.5 };
const TIERS = [
  { name: '낮음', seeds: 70, rays: 160, dust: 700, colloid: 1200, stars: 1600, crack: 4, proj: 1 / 3 },
  { name: '기본', seeds: 140, rays: 360, dust: 1600, colloid: 2000, stars: 2800, crack: 5, proj: 1 / 2 },
  { name: '높음', seeds: 220, rays: 600, dust: 3000, colloid: 3000, stars: 4000, crack: 5, proj: 1 / 2 },
];

const S = {
  V: { W: 1, H: 1, dpr: 1, min: 1, mobile: false, zone: 0.45, band: 0.18, bandPin: 44 },
  tier: 1, seedTier: 1, slowFrames: 0,
  glass: null, crcLoad: 0, crcNow: 0,
  scenes: [], byId: {}, pins: [], docH: 1, scrollY: 0, lastScrollY: 0, P: 0,
  vel: 0, t: 0, dt: 0.016, lastT: 0, dirty: true, near: new Set(),
  active: null, unpinned: false, reduced: false, fontsReady: false,
  acts: {}, // 장면별 독자 조작 횟수
  pieces: [], // 회랑 바닥에 옮겨진 빛 조각
  candle: false, candleT: -10,
};

function isReduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function isLowLandscape() { return window.innerHeight < 500 && window.innerWidth > window.innerHeight; }

function pickTier() {
  const cores = navigator.hardwareConcurrency || 4;
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (W <= 720 || cores <= 4) return 0;
  if (cores >= 8 && W * H >= 1.2e6 && dpr <= 2) return 2;
  return 1;
}

// ----- 장면 표 읽기 -----
function camKeysOf(sc) { return (sc.cam || []).map((k) => ({ p: k[0], mag: k[1], anchor: k[2] })); }
function sunAtKeys(keys, p) {
  if (!keys || !keys.length) return [-10, 0];
  if (p <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i][0]) {
      const a = keys[i - 1], b = keys[i]; const t = smooth((p - a[0]) / (b[0] - a[0] || 1));
      return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    }
  }
  const z = keys[keys.length - 1]; return [z[1], z[2]];
}
function keyAt(keys, p) { // [[p, v]] 선형 보간
  if (!keys || !keys.length) return null;
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], (p - a[0]) / (b[0] - a[0] || 1)); }
  return keys[keys.length - 1][1];
}

// ----- 해와 빛 -----
function lightState(alt, az, sc, p) {
  let cct = alt < 0 ? lerp(11000, 2600, smooth(inv(-8, 0, alt))) : lerp(2000, 5800, smooth(inv(0, 55, alt)));
  if (sc && sc.cct) cct = keyAt(sc.cct, p);
  let bright = alt <= -18 ? 0.015 : alt < 0 ? 0.015 + 0.285 * smooth(inv(-18, 0, alt)) : 0.3 + 0.7 * smooth(inv(0, 30, alt));
  if (sc && sc.glow) bright = keyAt(sc.glow, p);
  const direct = smooth(inv(-0.3, 3, alt));
  const ca = Math.cos(alt * D2R);
  const L = [ca * Math.sin(az * D2R), Math.sin(alt * D2R), ca * Math.cos(az * D2R)];
  const tint = specRGB(cct, 4);
  return { alt, az, cct, bright, direct, L, tint };
}

// ----- 배율 -----
function magScale(mag, a, V) {
  const s0 = 0.25 * V.H, s1 = 0.9 * V.H, s2 = Math.max(V.W / 0.6, 1.8 * s1);
  if (mag === 'B0') return s0;
  if (mag === 'B1') return s1;
  if (mag === 'B2') return s2;
  if (mag === 'B3') return (0.7 * V.min) / ((a && a.size) || 0.08);
  if (mag === 'B4') return (0.5 * V.min) / ((a && a.feature) || 0.004);
  if (mag.startsWith('fitw:')) return (parseFloat(mag.slice(5)) * V.W) / ((a && a.width) || 1);
  if (mag.startsWith('B0*')) return s0 * parseFloat(mag.slice(3));
  return s1;
}
function flowCam(V) {
  const zone = V.zone * V.H; const s = (0.86 * zone) / 1.0;
  return { x: 0, y: -0.5 + (V.H / 2 - zone / 2) / s, s };
}
// 핀 사이의 검수원 걸음: 앞 핀이 닫힌 자리에서 창 앞으로 다가가 한쪽 칸과 다른 쪽 칸을 차례로 보고 물러나 다음 핀의 문 앞에 선다.
// 양 끝(u=0, 1)은 기본 흐름 카메라라서 핀이 열리고 닫히는 자리와 이어진다. 창은 그대로이고 눈만 움직인다.
function flowWalk(V, u, dir) {
  const b = flowCam(V);
  if (!(u > 0 && u < 1)) return b;
  const zone = V.zone * V.H;
  const sz = clamp((0.8 * V.W) / ARCH.w, b.s * 1.6, b.s * 3.4);
  const s = b.s * Math.pow(sz / b.s, Math.sin(Math.PI * u));
  const x = (dir || 1) * Math.sin(2 * Math.PI * u) * (0.22 * V.W) / s;
  return { x, y: -0.5 + (V.H / 2 - zone / 2) / s, s };
}
function resolveKey(sc, k, V) {
  const mod = SCN[sc.id];
  const a = (mod && mod.anchor && mod.anchor(k.anchor, V)) || defaultAnchor(k.anchor, V);
  const s = magScale(k.mag, a, V);
  let x = a.x, y = a.y;
  if (a.layer === 'n') { x = (a.x + 0.6 * WORLD.REF[0]) / 1.6; y = (a.y + 0.6 * WORLD.REF[1]) / 1.6; }
  if (a.sy !== undefined) y = a.y + (a.sy * V.H) / s; // 화면 높이 비율만큼 내려 잡기
  if (a.sx !== undefined) x = x + (a.sx * V.W) / s;
  return { p: k.p, x, y, s };
}
function defaultAnchor(name, V) {
  if (name === 'corridor') return { x: 0, y: -0.3 };
  if (name === 'window') return { x: 0, y: -0.5 };
  if (name === 'window-low') return { x: 0, y: -0.2 };
  if (name === 'window-floor') return { x: 0, y: -0.25 };
  if (name && name.startsWith('bay:')) { const k = { low: 1, mid: 2, high: 3 }[name.slice(4)] || 1; return { x: 0, y: -0.16 * k + 0.08 }; }
  return { x: 0, y: -0.5 };
}
// 두 키 사이: 배율은 로그로, 위치는 고정점을 중심으로 확대(배율 차가 작으면 직선)
function camBetween(a, b, t) {
  const r = Math.log(b.s / a.s);
  const s = a.s * Math.exp(r * t);
  if (Math.abs(r) < 0.05) return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s };
  const fx = (b.s * b.x - a.s * a.x) / (b.s - a.s), fy = (b.s * b.y - a.s * a.y) / (b.s - a.s);
  return { x: fx - ((fx - a.x) * a.s) / s, y: fy - ((fy - a.y) * a.s) / s, s };
}
function camAt(sc, p, V) {
  const ks = sc._keys;
  if (!ks || !ks.length) return flowCam(V);
  if (p <= ks[0].p) return ks[0];
  for (let i = 1; i < ks.length; i++) if (p <= ks[i].p) return camBetween(ks[i - 1], ks[i], smooth((p - ks[i - 1].p) / (ks[i].p - ks[i - 1].p || 1)));
  return ks[ks.length - 1];
}
function edgeOpen(p) { return p < 0.06 ? smooth(p / 0.06) : p > 0.94 ? smooth((1 - p) / 0.06) : 1; }
function camFor(sc, p, V, stat) {
  const c = camAt(sc, p, V);
  if (stat || sc.kind !== 'pin') return c;
  const e = edgeOpen(p);
  if (e >= 1) return c;
  const f = flowCam(V);
  return camBetween(f, c, e);
}
function rebuildKeys() {
  for (const sc of S.scenes) if (sc.kind === 'pin') sc._keys = camKeysOf(sc).map((k) => resolveKey(sc, k, S.V));
}

// ----- 배치 측정 -----
function measure() {
  const W = window.innerWidth, H = window.innerHeight;
  const mobile = W <= 720;
  S.V = { W, H, dpr: Math.min(2, window.devicePixelRatio || 1), min: Math.min(W, H), mobile, zone: mobile ? 0.3 : 0.45, band: mobile ? 0.08 : 0.18, bandPin: 44 };
  const sy = window.scrollY;
  for (const sc of S.scenes) {
    const r = sc.el.getBoundingClientRect();
    sc.top = r.top + sy; sc.h = r.height;
  }
  S.docH = document.documentElement.scrollHeight;
  rebuildKeys();
  for (const id in SCN) if (SCN[id].resize) SCN[id].resize(S.V);
  S.dirty = true;
}

function progressOf(sc, y, H) {
  const top = sc.top - y;
  if (sc.kind === 'pin') return clamp(-top / (sc.h - H), 0, 1);
  return clamp((H - top) / (H + sc.h), 0, 1);
}

// ----- 문턱 사건: 스프링(ζ 0.55, ωn 16 → 초과 약 12.6%, 0.45초 안에 정착)과 무대 밀림 -----
const SPRING = { z: 0.55, w: 16 };
function initEvents(sc) {
  sc._ev = (sc.ev || []).map((e) => ({ p: e[0], name: e[1], px: e[2], on: false, y: 0, vy: 0, kick: -10, dir: 1 }));
}
function stepEvents(sc, p, dt, silent) {
  for (const e of sc._ev) {
    const on = p >= e.p;
    if (on !== e.on) {
      e.on = on;
      if (silent) { e.y = on ? 1 : 0; e.vy = 0; } else { e.kick = S.t; e.dir = on ? 1 : -1; S.dirty = true; }
    }
    const target = e.on ? 1 : 0;
    let n = Math.max(1, Math.ceil(dt / 0.008)); const h = dt / n;
    while (n--) { const a = SPRING.w * SPRING.w * (target - e.y) - 2 * SPRING.z * SPRING.w * e.vy; e.vy += a * h; e.y += e.vy * h; }
    if (Math.abs(target - e.y) < 0.001 && Math.abs(e.vy) < 0.01) { e.y = target; e.vy = 0; }
  }
}
function nudgeOf(sc) {
  let off = 0;
  for (const e of sc._ev || []) {
    const tau = S.t - e.kick;
    if (tau >= 0 && tau < 0.6) off += ((e.px * e.dir * Math.exp(-8 * tau) * Math.sin(14 * tau)) / 0.476);
  }
  return S.reduced ? 0 : off;
}
function evVal(sc, name, idx = 0) {
  let k = 0; for (const e of sc._ev || []) if (e.name === name) { if (k === idx) return e.y; k++; }
  return 0;
}
function evList(sc, name) { return (sc._ev || []).filter((e) => e.name === name); }

// ----- 세 겹 평활 -----
function smoothScene(sc, dt) {
  const tgt = sc.pT;
  let moving = false;
  for (const k of ['n', 'm', 'f']) {
    let c = sc.pl[k];
    if (S.reduced) c = tgt;
    else { c += (tgt - c) * (1 - Math.exp(-dt / TAU_L[k])); if (Math.abs(tgt - c) < 0.00003) c = tgt; else moving = true; } // 마지막 맞춤이 1px 안쪽이 되게
    sc.pl[k] = c;
  }
  return moving;
}

// ----- 렌더 맥락 -----
function makeR(sc, V, pl, stat) {
  const p = pl.m;
  const cams = { n: camFor(sc, pl.n, V, stat), m: camFor(sc, pl.m, V, stat), f: camFor(sc, pl.f, V, stat) };
  const sunM = sc.sun ? sunAtKeys(sc.sun, pl.m) : [0, 0];
  const sunF = sc.sun ? sunAtKeys(sc.sun, pl.f) : sunM;
  const light = lightState(sunM[0], sunM[1], sc, pl.m);
  light.farAlt = sunF[0]; light.farAz = sunF[1];
  return { sc, V, p, pl, cam: cams, light, t: S.t, dt: S.dt, vel: stat ? 0 : S.vel, stat: !!stat, open: stat ? 1 : sc.kind === 'pin' ? edgeOpen(p) : 1 };
}
// 층별 화면 변환
function layerXf(R, L) {
  const c = R.cam[L], V = R.V;
  if (L === 'm') return { s: c.s, ox: V.W / 2 - c.x * c.s, oy: V.H / 2 - c.y * c.s };
  if (L === 'n') { const ex = 1.6 * c.x - 0.6 * WORLD.REF[0], ey = 1.6 * c.y - 0.6 * WORLD.REF[1]; return { s: c.s, ox: V.W / 2 - ex * c.s, oy: V.H / 2 - ey * c.s }; }
  const s1 = 0.9 * V.H; const s = Math.sqrt(c.s * s1);
  const ex = 0.5 * c.x + 0.5 * WORLD.REF[0], ey = 0.5 * c.y + 0.5 * WORLD.REF[1];
  return { s, ox: V.W / 2 - ex * s, oy: V.H / 2 - ey * s };
}
function setXf(ctx, R, L) { const x = layerXf(R, L); const d = R.V.dpr; ctx.setTransform(d * x.s, 0, 0, d * x.s, d * x.ox, d * (x.oy + (R.nudge || 0))); return x; }
function setScreen(ctx, R) { const d = R.V.dpr; ctx.setTransform(d, 0, 0, d, 0, d * (R.nudge || 0)); }
function w2s(R, L, x, y) { const f = layerXf(R, L); return [x * f.s + f.ox, y * f.s + f.oy + (R.nudge || 0)]; }
function s2w(R, L, sx, sy) { const f = layerXf(R, L); return [(sx - f.ox) / f.s, (sy - (R.nudge || 0) - f.oy) / f.s]; }
function viewBox(R, L) { const f = layerXf(R, L); return [(-f.ox) / f.s, (-f.oy) / f.s, (R.V.W - f.ox) / f.s, (R.V.H - f.oy) / f.s]; }
// 3차원 → 벽 평면(시점 원근)
function proj3(X, Y, Z, out) { const t = WORLD.ZE / (WORLD.ZE - Z); const ey = WORLD.FY - WORLD.EH; out[0] = X * t; out[1] = ey + t * (Y - ey); return out; }
function floorHit(L, x, y, out) { const u = (WORLD.FY - y) / L[1]; out[0] = x + u * L[0]; out[1] = u * L[2]; return out; }
