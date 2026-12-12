// 공통 엔진: 상태, 배치 측정, 세 겹 스크롤 평활, 장면 판정, 카메라, 문턱 스프링, 카운터, 가닥 글자, rAF 루프 하나.
const DATA = window.__D;
const RGB = { ol: [47, 51, 36], ch: [27, 28, 25], cr: [243, 234, 210], am: [217, 137, 43], rec: [200, 56, 44] };
const _pal = {};
function col(c, a = 1) { const k = c + a; if (_pal[k]) return _pal[k]; const v = RGB[c]; return (_pal[k] = `rgba(${v[0]},${v[1]},${v[2]},${a})`); }
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const seg = (p, a, b) => clamp((p - a) / (b - a));
const TAU = Math.PI * 2;
function hash(n) { n = (n | 0) ^ 0x9e3779b9; n = Math.imul(n ^ (n >>> 16), 0x85ebca6b); n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
const h2 = (a, b) => hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663));
function hstr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmt = n => n.toLocaleString('ko-KR');
const plen = s => [...s].length;

// ---------- 화면 ----------
const V = { W: 0, H: 0, S: 0, dpr: 1, narrow: false, tier: 2, reduced: false, flat: false, mobile: false };
const CV = [0, 1, 2].map(i => document.getElementById('cv' + i));
const CX = CV.map(c => c.getContext('2d'));
const holder = $('.deck-canvas');
const root = document.documentElement;
function measureViewport() {
  V.W = holder.clientWidth || innerWidth; V.H = holder.clientHeight || innerHeight; V.S = Math.min(V.W, V.H);
  V.dpr = Math.min(2, devicePixelRatio || 1);
  V.narrow = V.W <= 720;
  V.mobile = V.narrow || matchMedia('(pointer: coarse)').matches;
  for (const c of CV) { c.width = Math.round(V.W * V.dpr); c.height = Math.round(V.H * V.dpr); }
}
// 성능 3단계(코어 수·화면 면적·DPR). 모바일 기본은 데스크톱 상위의 40-60%.
function pickTier() {
  const cores = navigator.hardwareConcurrency || 4, area = V.W * V.H * V.dpr * V.dpr;
  let t = 2;
  if (cores <= 4 || area > 6e6) t = 1;
  if (V.mobile) t = Math.min(t, 1);
  if (cores <= 2) t = 0;
  V.tier = t;
}
const TIER = [ // 단계별 밀도: 자성 알갱이 간격 배수, 릴 겹 선, 파형 샘플, 히스 점, 엉킨 가닥
  { grain: 1.8, layers: 100, wave: 240, hiss: 900, strands: 22 },
  { grain: 1.35, layers: 170, wave: 400, hiss: 1700, strands: 36 },
  { grain: 1.0, layers: 280, wave: 640, hiss: 3000, strands: 56 },
];
const T = () => TIER[V.tier];

// ---------- 장면과 배치 ----------
const SCN = {};             // 곡 표의 장치 쪽(카메라 키프레임, 문턱, 그리기, DOM). scenes-*.js가 채운다.
const SEC = DATA.scenes.map((d, i) => ({ ...d, i, el: document.getElementById(d.id), top: 0, h: 0, near: false }));
const PINS = SEC.filter(s => s.kind === 'pin');
const byId = id => SEC.find(s => s.id === id);
const bandChars = {};

// 거대한 글자의 상자는 변형 없이 한 번 재 두고, 프레임마다 계산으로 옮긴다(읽기와 쓰기를 섞지 않음).
const measureCtx = document.createElement('canvas').getContext('2d');
function relBox(el, ref) { const a = el.getBoundingClientRect(), b = ref.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }
function layout() {
  const y = scrollY;
  for (const s of SEC) { const r = s.el.getBoundingClientRect(); s.top = r.top + y; s.h = r.height; }
  for (const s of PINS) {
    s.stage = $('.stage', s.el); s.shove = $('.shove', s.el); s.lid = $('.lid', s.el);
    s.gn = $('.songnum', s.el); s.gnTxt = $('.gn', s.el); s.giantEl = $('.giant', s.el); s.gv = $('.giant .gv', s.el);
    s.altEl = $('.alt', s.el); s.bandEl = $('.band', s.el);
    if (s.gn) s.gn.style.transform = '';
    if (s.giantEl) s.giantEl.style.transform = '';
    if (s.gv) {
      s.gv.style.fontSize = '';
      const fs = parseFloat(getComputedStyle(s.gv).fontSize), txt = s.gv.textContent.trim();
      measureCtx.font = `${fs}px "Do Hyeon", "Black Han Sans", sans-serif`;
      const tw = measureCtx.measureText(txt).width, room = Math.min(V.W * 0.92, V.W - 24);
      if (tw > room) s.gv.style.fontSize = (fs * room / tw).toFixed(1) + 'px';
      s.gvFs = parseFloat(getComputedStyle(s.gv).fontSize);
      s.gvBox = relBox(s.gv, s.stage); s.giBox = relBox(s.giantEl, s.stage);
    }
    if (s.gnTxt) { s.gnFs = parseFloat(getComputedStyle(s.gnTxt).fontSize); s.gnBox = relBox(s.gnTxt, s.stage); s.snBox = relBox(s.gn, s.stage); }
    s.labs = {};
    for (const el of $$('.lab', s.el)) s.labs[el.dataset.at.split(':')[1]] = { el, w: el.offsetWidth, h: el.offsetHeight };
    // 라벨이 들어가지 않을 아래쪽 영역: 바닥에 붙은 버튼·쪽지(작은 것만)의 가장 높은 윗변, 모바일은 띠 위까지
    if (s.shove) {
      const st = s.stage.getBoundingClientRect(); let lim = V.narrow ? V.H * 0.79 - 6 : V.H - 6;
      for (const el of s.shove.children) {
        if (el.matches('canvas, .lab, .giant, .songnum, .lid, .cuts, .alt, .ejst, .band-track')) continue;
        const r = el.getBoundingClientRect(), t = r.top - st.top;
        if (r.height > 0 && r.height < V.H * 0.2 && t > V.H * 0.55) lim = Math.min(lim, t - 6);
      }
      s.botLim = lim;
    }
    bandChars[s.id] = countBand(s.bandEl);
  }
  for (const k in SCN) if (SCN[k].layout) SCN[k].layout(byId(k));
  S.dirty = 3;
}
function remeasureLab(s, key) { const L = s.labs && s.labs[key]; if (L) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; } }

// ---------- 상태 ----------
const S = {
  lastY: 0, v: 0, now: 0, dirty: 3, anim: false,
  L: [{ k: 0.6, tau: 0.20, y: 0 }, { k: 1, tau: 0.12, y: 0 }, { k: 1.6, tau: 0.08, y: 0 }],
  springs: {}, shove: null, shoveX: 0, shoveY: 0, memo: 0, dub: 0, b1off: 0, frameSlow: 0, cam: null, mid: null,
};
addEventListener('scroll', () => { S.dirty = Math.max(S.dirty, 1); }, { passive: true });

// 핀: p = clamp(−rect.top / (rect.height − innerHeight)), 흐름: p = clamp((innerHeight − rect.top) / (innerHeight + rect.height)), 장면 p = min(p/0.75, 1)
const pinP = (s, y) => clamp((y - s.top) / Math.max(1, s.h - innerHeight));
const flowP = (s, y) => Math.min(clamp((innerHeight - (s.top - y)) / (innerHeight + s.h)) / 0.75, 1);
const stageTop = (s, y) => Math.min(Math.max(s.top - y, 0), s.top + s.h - innerHeight - y);

// 스크롤 위치 → 그릴 장면. 핀 안이면 {s,p}, 핀 사이(무음)면 {a,b,g}.
function resolve(y) {
  for (let k = 0; k < PINS.length; k++) {
    const s = PINS[k], end = s.top + s.h - innerHeight;
    if (k === 0 && y < s.top) return { a: null, b: s, g: clamp(1 - (s.top - y) / (innerHeight * 1.6)) };
    if (y >= s.top && y <= end) return { s, p: pinP(s, y) };
    const nx = PINS[k + 1];
    if (nx && y > end && y < nx.top) return { a: s, b: nx, g: clamp((y - end) / (nx.top - end)) };
  }
  const last = PINS[PINS.length - 1];
  return { a: last, b: null, g: clamp((y - (last.top + last.h - innerHeight)) / innerHeight) };
}
const stOf = st => st.s ? { sc: st.s, p: st.p } : st.g < 0.5 ? (st.a ? { sc: st.a, p: 1 } : st.b ? { sc: st.b, p: 0 } : null) : (st.b ? { sc: st.b, p: 0 } : st.a ? { sc: st.a, p: 1 } : null);

// ---------- 카메라 ----------
// 배율 다섯 단계. 「책상」 데크(430u)가 화면 폭의 60%, 「창」 카세트 창(62u)이 90%, 「주행로」 30u가 화면 폭,
// 「갭」 헤드(6u)가 짧은 변의 62%, 「줄무늬」 토큰 마디(0.25u)가 짧은 변의 60%. 책상과 줄무늬의 차는 1440×900에서 약 1,000배.
const LV = {
  desk: () => 0.6 * V.W / 430,
  window: () => 0.9 * V.W / 62,
  path: () => V.W / 30,
  gap: () => 0.62 * V.S / 6,
  stripe: () => 0.6 * V.S / 0.25,
};
const levelZ = (lv, mul = 1) => (typeof lv === 'number' ? lv : typeof lv === 'function' ? lv() : LV[lv]()) * mul;
// 키프레임 [p, 배율, fx, fy, 기울기°, 배율곱]. 배율은 로그로, 초점은 닮음변환 고정점 가중치로 보간한다.
function camAt(kf, p) {
  let i = 0; while (i < kf.length - 2 && p > kf[i + 1][0]) i++;
  const A = kf[i], B = kf[Math.min(i + 1, kf.length - 1)];
  const t = A === B ? 0 : sstep((p - A[0]) / Math.max(1e-6, B[0] - A[0]));
  const z0 = levelZ(A[1], A[5] || 1), z1 = levelZ(B[1], B[5] || 1);
  const z = Math.exp(lerp(Math.log(z0), Math.log(z1), t));
  let w = t;
  if (Math.abs(z1 - z0) / z0 > 0.02) w = (1 / z - 1 / z0) / (1 / z1 - 1 / z0);
  return { x: lerp(A[2], B[2], w), y: lerp(A[3], B[3], w), z, rot: lerp(A[4] || 0, B[4] || 0, t) * Math.PI / 180 };
}
function camFor(st, li) {
  const k = S.L[li].k;
  let c;
  const camOf = (id, p) => SCN[id].camFn ? SCN[id].camFn(p) : camAt(SCN[id].cam, p);
  if (st.s) c = camOf(st.s.id, st.p);
  else {
    const out = st.g < 0.5, sc = out ? st.a : st.b;
    if (!sc) c = { x: 0, y: 10, z: LV.desk() * 0.6, rot: 0 };
    else {
      c = camOf(sc.id, out ? 1 : 0);
      // 무음 동안 한 단계 물러났다가 다음 곡 자리로
      const back = out ? sstep(st.g / 0.5) : 1 - sstep((st.g - 0.5) / 0.5);
      c.z /= 1 + 1.8 * back;
    }
  }
  return { x: c.x * k, y: c.y * k, z: c.z, rot: c.rot, k };
}
function toScreen(cam, x, y) {
  const cs = Math.cos(cam.rot), sn = Math.sin(cam.rot), dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z;
  return [V.W / 2 + dx * cs - dy * sn + S.shoveX, V.H / 2 + dx * sn + dy * cs + S.shoveY];
}
function applyCam(c, cam) {
  const d = V.dpr, cs = Math.cos(cam.rot) * cam.z * d, sn = Math.sin(cam.rot) * cam.z * d;
  c.setTransform(cs, sn, -sn, cs, (V.W / 2 + S.shoveX) * d - (cs * cam.x - sn * cam.y), (V.H / 2 + S.shoveY) * d - (sn * cam.x + cs * cam.y));
}
function viewRect(cam, pad = 0) {
  const hw = (V.W / 2 + pad) / cam.z, hh = (V.H / 2 + pad) / cam.z;
  if (!cam.rot) return [cam.x - hw, cam.y - hh, cam.x + hw, cam.y + hh];
  const r = Math.hypot(hw, hh); return [cam.x - r, cam.y - r, cam.x + r, cam.y + r];
}
// 근경 좌표: 이 카메라 초점(fx,fy)에서 세계 (x,y)에 겹쳐 보이게 둘 자리
const nearAt = (x, y, fx, fy) => [fx * 1.6 + (x - fx), fy * 1.6 + (y - fy)];

// ---------- 문턱: 스프링(초과 8-15%, 0.5초 안에 정착)과 무대 밀림(4-8px) ----------
function springVal(sp, now) {
  const t = (now - sp.t0) / 1000, a = 9, b = 9 * Math.PI / -Math.log(sp.o);
  if (t > 0.6) return sp.dir > 0 ? 1 : 0;
  const x = 1 - Math.exp(-a * t) * Math.cos(b * t);
  return sp.dir > 0 ? x : 1 - x;
}
// 문턱 이후 값: 넘었으면 1로(스프링), 아니면 0. 되감으면 거꾸로 풀린다.
function edge(id, key, p, thr) {
  const sp = S.springs[id + ':' + key], want = p >= thr ? 1 : 0;
  if (sp && sp.dir === (want ? 1 : -1) && S.now - sp.t0 < 650) return springVal(sp, S.now);
  return want;
}
const SHOVE_W = 13.3, SHOVE_N = (() => { const tp = Math.atan(SHOVE_W / 9) / SHOVE_W; return Math.exp(-9 * tp) * Math.sin(SHOVE_W * tp); })();
function fireThreshold(id, key, up, o, px) {
  S.springs[id + ':' + key] = { t0: S.now, o, dir: up ? 1 : -1 };
  if (!V.reduced && px) S.shove = { t0: S.now, px: up ? px : -px * 0.6 };
  const sc = SCN[id]; if (sc && sc.onThr) sc.onThr(key, up);
}
function checkThresholds(st, prevP) {
  if (!st.s || prevP == null) return;
  const sc = SCN[st.s.id];
  for (const [pp, o, px, key, only] of sc.thr || []) {
    const p = typeof pp === 'function' ? pp() : pp;
    const up = prevP < p && st.p >= p, down = prevP >= p && st.p < p;
    if (up || down) fireThreshold(st.s.id, key, up, o, only === 'down' && !up ? 0 : px);
  }
}
function shoveNow() {
  S.shoveX = 0; S.shoveY = 0;
  if (!S.shove) return false;
  const t = (S.now - S.shove.t0) / 1000;
  if (t > 0.55) { S.shove = null; S.dirty = Math.max(S.dirty, 1); return false; }   // 끝난 뒤 제자리(0)를 한 번 더 그린다
  S.shoveY = S.shove.px * Math.exp(-9 * t) * Math.sin(SHOVE_W * t) / SHOVE_N;
  S.shoveX = S.shoveY * 0.2;
  return true;
}

// ---------- 카운터: 지나간 본문 글자 ÷ 5 ----------
const drums = $$('.drum .col');
for (const d of drums) d.innerHTML = Array.from({ length: 11 }, (_, i) => `<span>${i % 10}</span>`).join('');
function countBand(el) { if (!el) return 0; const c = el.cloneNode(true); $$('.st, .n', c).forEach(x => x.remove()); return plen(c.textContent.replace(/\s+/g, ' ').trim()); }
// 문서 진행도에서 바로: 각 곡의 띠 글자가 그 곡의 p만큼 지나간다
function charsPassed(y) {
  let chars = 0;
  for (const s of PINS) {
    const n = bandChars[s.id] || 0; if (!n) continue;
    let f = y <= s.top ? 0 : y >= s.top + s.h - innerHeight ? 1 : pinP(s, y);
    if (s.id === 'EJ') f = Math.min(1, f / 0.4);   // 마지막 멘트는 드럼이 걸쇠에 물리는 p 0.40까지 다 지나간다
    chars += n * f;
  }
  return chars;
}
const counterRaw = y => (charsPassed(y) + S.memo + S.dub + S.b1off) / 5;
let ctrShown = -1, ctrSpoken = -1e9, ctrFinal = 0;
function setCounter(v) {
  v = clamp(v, 0, 999.4);
  if (Math.abs(v - ctrShown) < 0.003) return;
  ctrShown = v;
  // 기계식 자리올림: 아랫자리가 9→0으로 넘어갈 때만 윗자리가 따라 넘어간다
  const u = v % 10, t = Math.floor(v / 10) % 10 + Math.max(0, (v % 10) - 9), h = Math.floor(v / 100) % 10 + Math.max(0, (v % 100) - 99);
  const pos = { 0: u, 1: t, 2: h };
  for (const d of drums) d.style.transform = `translateY(${(-pos[+d.parentNode.dataset.d] * 24).toFixed(2)}px)`;
}
function counterLive(v) {
  if (S.now - ctrSpoken < 10000) return;
  ctrSpoken = S.now;
  $('#ctr-live').textContent = `테이프 카운터 ${String(Math.round(v)).padStart(3, '0')}`;
}
function counterValue(y) {
  const ej = byId('EJ');
  ctrFinal = counterRaw(ej.top + 0.4 * (ej.h - innerHeight) + 1);   // 최종 값: 테이프 전체(독자의 메모·더빙·감기 포함), p 0.40에서 확정
  if (y < ej.top) return counterRaw(y);
  // 이젝트 p 0.93: 이 순간에만 카운터가 000으로 거꾸로 구른다(새 테이프)
  return counterRaw(y) * (1 - edge('EJ', 'ctr', pinP(ej, y), 0.93));
}

// ---------- 가닥 글자: 거대한 곡 번호와 숫자 ----------
// 테이프 한 가닥이 윤곽을 따라 감기고 획 안을 왕복하며 채운다. 보조 캔버스에서 글자 모양으로 오려 낸다.
function strandText(box, fs, txt, fill, align, opt = {}) {
  if (fill <= 0.001 || !txt) return;
  if (box.y + box.h < -40 || box.y > V.H + 40) return;
  const c = CX[2], d = V.dpr;
  c.save(); c.setTransform(d, 0, 0, d, 0, 0);
  c.font = `${fs}px "Do Hyeon", "Black Han Sans", sans-serif`; c.textBaseline = 'middle'; c.textAlign = align;
  const w = c.measureText(txt).width, x = align === 'right' ? box.x + box.w : align === 'center' ? box.x + box.w / 2 : box.x;
  const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x, y = box.y + box.h / 2 + fs * 0.03;
  const g = opt.rows ? fs * 1.05 / opt.rows : Math.max(3, fs * 0.045), rows = opt.rows || Math.ceil(fs * 1.05 / g), Ld = rows * w * clamp(fill);
  // 1) 획 안: 왕복하는 가닥(클립 상자 안에서 그린 뒤 글자 모양만 남긴다)
  c.save(); c.beginPath(); c.rect(x0 - 2, y - fs * 0.56, w + 4, fs * 1.12); c.clip();
  c.beginPath();
  let left = Ld, yy = y - fs * 0.52 + g / 2, dir = 1, xx = x0; c.moveTo(xx, yy);
  for (let k = 0; k < rows && left > 0; k++) {
    const run = Math.min(w, left); left -= run;
    xx = dir > 0 ? x0 + run : x0 + w - run; c.lineTo(xx, yy);
    if (left > 0) { yy += g; c.lineTo(xx, yy); dir = -dir; }
  }
  c.lineWidth = Math.max(0.6, g * 0.8); c.lineJoin = 'round'; c.strokeStyle = opt.color || col('cr', 0.96); c.stroke();
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.fillText(txt, x, y);
  c.restore();
  // 2) 윤곽을 따라 감기는 가닥
  const per = fs * txt.length * 3.4;
  c.setLineDash([per * clamp(fill * 1.25), per]); c.lineWidth = Math.max(1, fs * 0.012); c.strokeStyle = col('cr', 0.6); c.strokeText(txt, x, y); c.setLineDash([]);
  c.restore();
}

// ---------- 활성 장면(IntersectionObserver, 위아래 25%) ----------
const io = new IntersectionObserver(es => { for (const e of es) { const s = SEC.find(q => q.el === e.target); if (s) s.near = e.isIntersecting; } S.dirty = Math.max(S.dirty, 2); }, { rootMargin: '25% 0px 25% 0px' });
SEC.forEach(s => io.observe(s.el));

// ---------- 루프 ----------
let prevMidP = null, prevMidId = null, lastFrame = performance.now(), altAt = 0;
function frame(now) {
  requestAnimationFrame(frame);
  S.now = now;
  const dt = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
  if (V.reduced || V.flat) return;
  const y = scrollY;
  // 속도 v(화면 높이/초, 지수 감쇠 평균). 멈추면 0.4-0.6초 안에 가라앉는다. 정보는 싣지 않는다.
  const vr = (y - S.lastY) / innerHeight / Math.max(dt, 1e-3); S.lastY = y;
  S.v += (vr - S.v) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(S.v) < 0.005) S.v = 0;
  // 세 겹 평활: cur += (target − cur)·(1 − exp(−dt/τ)). 차이가 화면 높이의 0.0005보다 작으면 스냅하고 그 겹을 멈춘다.
  let moving = false;
  for (const L of S.L) {
    if (Math.abs(y - L.y) / innerHeight < 0.0005) { if (L.y !== y) { L.y = y; moving = true; } }
    else { L.y += (y - L.y) * (1 - Math.exp(-dt / L.tau)); moving = true; }
  }
  const sh = shoveNow();
  // 스프링: 650ms 안은 매 프레임, 지난 뒤 한 프레임 더(프레임 간격이 길어도 최종 값이 그려지게)
  let springAnim = false;
  for (const k in S.springs) { const sp = S.springs[k]; if (!sp.done) { springAnim = true; if (S.now - sp.t0 >= 650) sp.done = true; } }
  const anim = S.anim || sh || S.v !== 0 || springAnim;
  if (!moving && !anim && S.dirty <= 0) return;
  S.dirty = Math.max(0, S.dirty - 1); S.anim = false;
  const t0 = performance.now();
  const st = S.L.map(L => resolve(L.y));
  const mid = st[1];
  if (mid.s) { checkThresholds(mid, prevMidId === mid.s.id ? prevMidP : null); prevMidP = mid.p; prevMidId = mid.s.id; } else prevMidId = null;
  const cams = st.map((x, i) => camFor(x, i));
  S.cam = cams[1]; S.mid = stOf(mid);
  domWrite(st, cams, y);
  render(st, cams);
  if (now - altAt > 1200) { altAt = now; writeAlt(st[1]); }
  const ft = performance.now() - t0;
  S.frameSlow = ft > 20 ? S.frameSlow + 1 : 0;
  if (S.frameSlow >= 10 && V.tier > 0) { V.tier--; S.frameSlow = 0; S.dirty = 2; }
}
function render(st, cams) {
  for (let i = 0; i < 3; i++) { CX[i].setTransform(1, 0, 0, 1, 0, 0); CX[i].clearRect(0, 0, CV[i].width, CV[i].height); }
  const sv = st.map(stOf);
  const f = sv[0];
  if (f) { applyCam(CX[0], cams[0]); (SCN[f.sc.id].far || drawFarDefault)(CX[0], cams[0], f.p, f.sc); }
  const m = sv[1];
  if (m) { applyCam(CX[1], cams[1]); SCN[m.sc.id].draw(CX[1], cams[1], m.p, m.sc); }
  const n = sv[2];
  if (n && SCN[n.sc.id].near) { applyCam(CX[1], cams[2]); SCN[n.sc.id].near(CX[1], cams[2], n.p, n.sc); }
  // 보조: 가닥 글자(맨 먼저), 다음 곡 번호로 들어오는 가닥, 곡별 덧그림
  for (const s of PINS) if (s.near && s.glyph) drawGlyphs(s);
  if (!st[1].s && st[1].b && st[1].g > 0.25) incomingStrand(st[1].b, (st[1].g - 0.25) / 0.75);
  if (m && SCN[m.sc.id].aux) { CX[2].setTransform(V.dpr, 0, 0, V.dpr, 0, 0); SCN[m.sc.id].aux(CX[2], cams[1], m.p, m.sc); }
}
function drawGlyphs(s) {
  const g = s.glyph;
  if (g.gn) strandText(g.gn.box, g.gn.fs, s.gnTxt.textContent.trim(), g.gn.fill, 'center', g.gn.opt);
  if (g.gv) strandText(g.gv.box, g.gv.fs, s.gv.textContent.trim(), g.gv.fill, 'right');
}
// 무음 동안 다음 곡 번호를 채울 가닥이 가장자리에서 들어온다
function incomingStrand(s, g) {
  if (!s.gnBox) return;
  const c = CX[2], d = V.dpr, st = stageTop(s, scrollY);
  const tx = s.gnBox.x + s.gnBox.w / 2, ty = st + s.gnBox.y + s.gnBox.h / 2;
  c.setTransform(d, 0, 0, d, 0, 0);
  c.beginPath();
  const k = sstep(g), sx = -30, sy = V.H * 0.18;
  for (let i = 0; i <= 48; i++) { const t = i / 48 * k; const x = lerp(sx, tx, t), yv = lerp(sy, ty, t) + Math.sin(t * 9) * 40 * (1 - t); i ? c.lineTo(x, yv) : c.moveTo(x, yv); }
  c.lineWidth = 6; c.strokeStyle = col('cr', 0.85); c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
}

// DOM 쓰기: 뚜껑, 곡 번호 도킹, 거대한 숫자, 무대 밀림, 장면별 DOM, 카운터
function domWrite(st, cams, y) {
  const m = st[1];
  for (const s of PINS) {
    if (!s.near) { s.glyph = null; continue; }
    const top = s.top - y, stT = stageTop(s, y);
    const active = m.s === s, p = active ? m.p : pinP(s, y);
    const sc = SCN[s.id];
    // 케이스 뚜껑: 들어오는 동안은 닫힌 채 무대를 덮고, 핀에 들어서는 순간(p 0-0.04) 경첩을 축으로 젖혀진다
    if (s.lid) { const e = top > 0 ? 0 : clamp(-top / Math.max(1, 0.04 * (s.h - innerHeight))); s.lid.style.transform = `perspective(1400px) rotateX(${(-96 * sstep(e)).toFixed(2)}deg)`; }
    const glyph = {};
    S.safeTop = 44; S.safeBot = s.botLim || V.H - 6; S.shelfT = -1e9; S.shelfB = 1e9;
    // 곡 번호: 채운 뒤 왼쪽 위로 물러나 작은 제목이 된다
    if (s.gn && s.gnBox && sc.num) {
      const k = sstep(seg(p, sc.num[1] + 0.02, sc.num[1] + 0.1));
      const sx = lerp(1, 0.2, k), cxn = s.snBox.x + s.snBox.w / 2, cyn = s.snBox.y + s.snBox.h / 2;
      const ty = lerp(0, -cyn + 56, k), tx = lerp(0, -(s.gnBox.x + s.gnBox.w / 2) + (V.narrow ? 46 : 70), k);
      s.gn.style.transform = `translate(${tx.toFixed(1)}px, calc(-50% + ${ty.toFixed(1)}px)) scale(${sx.toFixed(3)})`;
      const b = s.gnBox, bx = cxn + tx + sx * (b.x - cxn), by = stT + cyn + ty + sx * (b.y - cyn);
      glyph.gn = { box: { x: bx, y: by, w: b.w * sx, h: b.h * sx }, fs: s.gnFs * sx, fill: sc.numFill ? sc.numFill(p) : seg(p, sc.num[0], sc.num[1]), opt: sc.numOpt };
    }
    if (s.giantEl && s.gvBox && sc.giant) {
      const show = p >= sc.giant[0];
      const conf = edge(s.id, 'val', p, sc.giant[1]);
      const k0 = show ? 0.9 + 0.1 * (p >= sc.giant[1] ? conf : seg(p, sc.giant[0], sc.giant[1])) : 1;
      // 한 번 세운 뒤(값 문턱 + 0.10-0.18) 오른쪽 위의 작은 표시로 물러나 무대를 비운다
      const dk = sstep(seg(p, sc.giant[1] + 0.1, sc.giant[1] + 0.18)), k = k0 * lerp(1, 0.3, dk), ty = -dk * Math.max(0, s.giBox.y - (V.narrow ? 44 : 46));
      s.giantEl.style.transform = show ? `translate(0, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})` : 'translateX(-200vw)';
      // 모바일(또는 폭을 거의 채운 숫자): 거대한 숫자가 서 있는 동안 라벨은 그 아래로, 위쪽 쪽지·눈금은 잠시 비킨다
      const full = show && k > 0.5 && (V.narrow || s.giBox.w * k > V.W * 0.6);   // 폭을 거의 다 차지할 때도
      if (full) S.safeTop = Math.max(44, s.giBox.y + ty + s.giBox.h * k + 6);
      setCls(s.el, 'gfull', full);
      if (show) {
        const o = { x: s.giBox.x + s.giBox.w, y: s.giBox.y }, b = s.gvBox;
        glyph.gv = { box: { x: o.x + k * (b.x - o.x), y: stT + o.y + ty + k * (b.y - o.y), w: b.w * k, h: b.h * k }, fs: s.gvFs * k, fill: p >= sc.giant[1] ? 1 : seg(p, sc.giant[0], sc.giant[1]) * 0.97 };
      }
    }
    s.glyph = glyph;
    if (s.shove) s.shove.style.transform = active && (S.shoveX || S.shoveY) ? `translate3d(${S.shoveX.toFixed(2)}px, ${S.shoveY.toFixed(2)}px, 0)` : '';
    if (sc.dom) sc.dom(p, s, active ? cams[1] : null, active ? cams : null);
  }
  const v = counterValue(y);
  setCounter(v); counterLive(v);
  if (S.flowDom) S.flowDom(y);
}
// 라벨: 세계 좌표 곁에 DOM 글자. 보이지 않으면 화면 밖으로.
function placeLab(s, key, cam, x, y, show, dx = 0, dy = 0) {
  const L = s.labs && s.labs[key]; if (!L) return;
  if (!show || !cam) { if (L.on !== false) { L.el.style.transform = 'translate(-200vw,0)'; L.on = false; } return; }
  const [sx, sy] = toScreen(cam, x, y);
  placeAt(L, sx + dx, sy + dy);
}
function placeAt(L, x, y) {
  const t = S.safeTop || 44, b = S.safeBot || V.H - 6, px = clamp(x, 6, V.W - L.w - 6);
  // 안전 영역 밖으로 밀린 라벨은 가장자리에 차례로 쌓는다(서로 덮지 않게)
  let py = y;
  if (py < Math.max(t, S.shelfT)) { py = Math.max(t, S.shelfT); S.shelfT = py + L.h + 4; }
  else if (py > Math.min(b, S.shelfB) - L.h) { py = Math.max(t, Math.min(b, S.shelfB) - L.h); S.shelfB = py - 4; }
  L.el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`; L.on = true;
}
function placeEl(el, x, y, show, w = 44, h = 44) {
  if (!el) return;
  el.style.transform = show ? `translate(${clamp(x - w / 2, 4, V.W - w - 4).toFixed(1)}px, ${clamp(y - h / 2, 40, V.H - h - 4).toFixed(1)}px)` : 'translate(-200vw,0)';
}
function writeAlt(m) {
  const v = stOf(m); if (!v) return;
  const sc = SCN[v.sc.id];
  const txt = `${v.sc.num && v.sc.num !== '?' ? v.sc.num + ' ' : ''}「${v.sc.title}」. ${sc.alt ? sc.alt(v.p) : ''}`;
  CV[1].setAttribute('aria-label', txt);
  if (v.sc.altEl) v.sc.altEl.textContent = txt;
}
function drawFarDefault(c, cam) { drawRoom(c, cam); drawDeckInterior(c, cam); }
