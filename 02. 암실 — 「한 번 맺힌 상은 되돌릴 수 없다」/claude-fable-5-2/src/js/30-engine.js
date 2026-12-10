// 공통 엔진: 스크롤 → 공정 시계 G → 세 겹 카메라 → 캔버스 두 장. 루프는 하나다.
let W = 0, H = 0, DPR = 1, S1 = 1, STRIP = 84, SAT = 0, MOB = false, PWU = 90, PHU = 112;
const cf = $('#cf'), cm = $('#cm');
const xf = cf.getContext('2d'), xm = cm.getContext('2d');
const SCN = [], BY = {}, Lw = {};
let GMAX = 0, Gt = 0, vel = 0, lastSy = 0, lastT = 0, NOW = 0, STILL = false, awakeUntil = 0, slow = 0, ready = false, lastW = 0;
const GL = [0, 0, 0], TAU = [0.08, 0.12, 0.2];
const NUDGE = { t: -9, px: 0, dir: 1 };
const ZN = [[1.73, '전경'], [4.9, '작업대'], [13.9, '트레이'], [48, '인화지 면'], [200, '은 입자'], [1e9, '접사']];
const CM = [
  { m: 0, bg: PAL.m, ln: PAL.s, dim: PAL.d, a: 1, f: 1 },
  { m: 1, bg: PAL.k, ln: PAL.s, dim: PAL.d, a: 0.5, f: 1 },
  { m: 2, bg: PAL.m, ln: PAL.s, dim: PAL.d, a: 1, f: 1 }
];
function wake(ms) { awakeUntil = Math.max(awakeUntil, performance.now() + (ms || 700)); }
function nudge(px) { if (RM || STILL) return; NUDGE.t = NOW; NUDGE.px = px; NUDGE.dir = -NUDGE.dir; wake(600); }
function setupScenes() {
  DATA.rows.forEach((r, i) => {
    const sec = $('#r-' + r.id);
    const s = { i, r, id: r.id, pin: r.kind === 'pin', sec, def: SC[r.id] || {}, thr: {}, labels: [], top: 0, h: 0, g0: 0, vis: i < 2, a: 0, b: 1,
      sf: $('.sf', sec), sb: $('.sb', sec), fc: $('.fc', sec), win: $('.win', sec), hit: $('.hit', sec), ctl: $('.ctl', sec), body: $('.body', sec), mag: $('.mag', sec), gv: $('.gb .gv', sec), alt: -1 };
    s.host = s.sf || s.win;
    SCN.push(s); BY[r.id] = s;
  });
  let g = 0;
  SCN.forEach((s, i) => { s.g0 = g; const n = SCN[i + 1]; g += 1 + (n && !s.r.wall && !n.r.wall ? 1 : 0); });   // 무대가 있는 행 사이에는 넘김 한 단위
  GMAX = g;
  SCN.forEach((s) => { if (s.def.dom) s.def.dom(s); });
}
function layoutWorld() {
  S1 = Math.min(W / 1000, H / 640);
  PWU = clamp((MOB ? 0.92 : 0.7) * W / (8 * S1), 70, 122); PHU = PWU * 1.25;
  Lw.DS = [215, 445]; Lw.DEV = [435, 445]; Lw.STOP = [595, 445]; Lw.FIX = [755, 445]; Lw.WASH = [915, 445];
  Lw.TS = [515, 343]; Lw.CS = [675, 343]; Lw.SW = [984, 214]; Lw.LINE = 24; Lw.SP = PWU + 8; Lw.DRY = [672, Lw.LINE + 5 + PHU / 2];
  Lw.ZP = clamp(0.84 * (H - STRIP) / (PHU * S1), 3.4, 8);
  Lw.win = MOB ? { x: W * 0.04, y: STRIP + 6, w: W * 0.92, h: H * 0.4 } : { x: W * 0.03, y: STRIP + H * 0.05, w: W * 0.54, h: Math.min(H * 0.62, H * 0.95 - STRIP - 150) };   // 낮은 창에서도 아래 띠에 주 수치가 설 높이를 남긴다
  Lw.fit = (units) => Lw.win.w / (units * S1);
  Lw.sheets = DATA.sheets.map((s) => {
    const row = DATA.sheets.filter((q) => q.g === s.g), j = row.indexOf(s), r = rng(1000 + s.n);
    return { n: s.n, g: s.g, x: 962 - (row.length - j) * 29.5 + 2.5, y: [40, 84, 128][s.g - 1], w: 24, h: 31, rot: (r() * 4 - 2) * Math.PI / 180 };
  });
  SCN.forEach((s) => { s.keys = s.def.keys ? s.def.keys(Lw) : [[0, 500, 320, 1], [1, 500, 320, 1]]; });
  SCN.forEach((s, i) => {
    s.keys.forEach((k, j) => {
      if (k[1] === 'prev') { const q = SCN[i - 1].keys; const e = q[q.length - 1]; s.keys[j] = [k[0], e[1], e[2], e[3]]; }
    });
  });
  SCN.forEach((s, i) => {
    s.keys.forEach((k, j) => { if (k[1] === 'next') { const e = SCN[i + 1].keys[0]; s.keys[j] = [k[0], e[1], e[2], e[3]]; } });
  });
}
function measure() {
  const sy = window.scrollY;
  SCN.forEach((s) => {
    const r = s.sec.getBoundingClientRect(); s.top = r.top + sy; s.h = r.height;
    if (!s.r.wall) { s.a = s.top; s.b = s.top + s.h - H; } else { s.a = s.top - H; s.b = s.top + s.h; }   // 흐름 행의 p 도 창이 붙어 있는 동안만 흐른다
  });
  COUNT.len = document.documentElement.scrollHeight / (RM ? window.innerHeight : H);
}
function gFromScroll(sy) {
  for (let i = 0; i < SCN.length; i++) {
    const s = SCN[i];
    if (sy < s.b || i === SCN.length - 1) {
      if (sy >= s.a) return s.g0 + (!s.r.wall && s.b - sy < 1.5 ? 1 : clamp((sy - s.a) / Math.max(1, s.b - s.a)));   // 끝의 반 화소 때문에 p=1 이 비지 않게
      const q = SCN[i - 1]; if (!q) return 0;
      return q.g0 + 1 + clamp((sy - q.b) / Math.max(1, s.a - q.b));
    }
  }
  return GMAX;
}
function locate(G) {
  let i = 0; while (i < SCN.length - 1 && G >= SCN[i + 1].g0) i++;
  const s = SCN[i], d = G - s.g0;
  if (d <= 1 || !SCN[i + 1]) return { a: s, p: clamp(d), b: null, h: 0 };
  return { a: s, p: 1, b: SCN[i + 1], h: clamp(d - 1) };
}
const pOf = (s, G) => clamp(G - s.g0);
const pIn = (id, G) => clamp(G - BY[id].g0);
function camLerp(a, b, u, L) {
  const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let w = u;
  if (Math.abs(a[3] - b[3]) > 1e-6) w = (1 / z - 1 / a[3]) / (1 / b[3] - 1 / a[3]);
  if (L === 0) w = 1.6 * w - 0.6 * w * w; else if (L === 2) w = 0.5 * w + 0.5 * w * w;   // 근경은 1.6배로 먼저, 원경은 0.5배로 늦게 움직여 키프레임에서 만난다
  return [lerp(a[1], b[1], w), lerp(a[2], b[2], w), z];
}
function camAt(G, L) {
  const lc = locate(G);
  if (lc.b) return camLerp(lc.a.keys[lc.a.keys.length - 1], lc.b.keys[0], sm(lc.h), L);
  const K = lc.a.keys; let j = 0;
  while (j < K.length - 2 && lc.p > K[j + 1][0]) j++;
  let c = camLerp(K[j], K[j + 1], sm(seg(lc.p, K[j][0], K[j + 1][0])), L);
  if (lc.a.def.camFix) c = lc.a.def.camFix(c, lc.p, L) || c;
  return c;
}
function mkV(ctx, L, F) {
  const c = camAt(F.G[L], L);
  return { ctx, L, cx: c[0], cy: c[1], z: c[2], k: c[2] * F.S1, ox: F.ox, oy: F.oy, W: F.W, H: F.H, F, C: F.C, G: F.G[L] };
}
const X = (V, x) => V.ox + (x - V.cx) * V.k;
const Y = (V, y) => V.oy + (y - V.cy) * V.k;
// 문턱: 스프링으로 넘고, 되감으면 같은 길로 물러난다
let THRO = false;   // 근경·원경에서는 읽기만 한다(겹마다 p 가 달라 문턱이 떨리지 않게)
function TH(s, key, on, px) {
  on = !!on;
  if (STILL) return on ? 1 : 0;
  let t = s.thr[key];
  if (!t) { if (THRO) return on ? 1 : 0; s.thr[key] = { on, t: -1e6 }; return on ? 1 : 0; }
  if (t.on !== on && !THRO) { t.on = on; t.t = NOW; if (on && px) nudge(px); wake(900); }
  const v = RM ? 1 : spring((NOW - t.t) / 1000);
  return t.on ? v : 1 - Math.min(1, v);
}
function stageY(s, sy) { const y = s.top - sy; if (y > 0) return y; const e = s.top + s.h - H - sy; return e < 0 ? e : 0; }
// ── 거대 시각과 수치: 서체에서 마스크를 떠서 디더 밀도로 올린다
const GI = [];
let giantStale = true;
function giantDirty() { giantStale = true; wake(); }
function fitGiant(s) {
  const gn = $('.gn', s.sec); if (!gn) return;
  const v = $('.gv', gn), u = $('.gu', gn);
  const n = Array.from(v.textContent).length, ul = Array.from(u.textContent).reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 0.52 : 0.3), 0);
  const avail = s.pin ? W * 0.92 : (MOB ? W * 0.92 : Lw.win.w) - 4;
  const base = s.pin ? clamp(W * 0.28, 96, 520) : Math.min(clamp(W * 0.12, 96, 200), MOB ? 200 : Math.max(56, H - Lw.win.y - Lw.win.h - 46));   // 흐름 행: 창 아래 띠의 높이 안에서
  const fs = Math.max(40, Math.min(base, avail / (0.6 * n + ul + 0.15)));
  gn.style.setProperty('--fs', fs.toFixed(1) + 'px');
  if (!s.pin) s.sec.style.setProperty('--gbh', gn.offsetHeight + 'px');   // 흐름 행: 아래 띠의 높이(좁은 화면의 붙는 막대가 그 위에 선다)
}
function buildGiants() {
  GI.length = 0; giantStale = false;
  if (RM) return;
  const cell = TIER === 2 ? 4 : TIER === 1 ? 5 : 6;
  SCN.forEach((s) => fitGiant(s));
  const sy = window.scrollY;
  SCN.forEach((s) => {
    [['.gt', 't', s.r.t], ['.gv', 'n', null]].forEach((q) => {
      const e = $(q[0], s.sec); if (!e || (!s.pin && q[1] === 'n')) return;   // 흐름 행의 주 수치는 본문 단 아래 띠에 DOM 으로 선다
      const txt = q[2] || e.textContent;
      const base = s.pin ? s.sb.getBoundingClientRect() : s.sec.getBoundingClientRect();
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
      const cw = Math.max(1, Math.ceil(r.width / cell)), ch = Math.max(1, Math.ceil(r.height / cell));
      const oc = document.createElement('canvas'); oc.width = cw; oc.height = ch;
      const c = oc.getContext('2d', { willReadFrequently: true });
      c.scale(1 / cell, 1 / cell);
      c.font = '500 ' + fs + 'px ' + cs.fontFamily; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
      const m = c.measureText(txt), A = m.fontBoundingBoxAscent || fs * 0.8, D = m.fontBoundingBoxDescent || fs * 0.2;
      c.fillText(txt, 0, (r.height - (A + D)) / 2 + A);
      const d = c.getImageData(0, 0, cw, ch).data, list = [];
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 96) list.push([h2(x + s.i * 977, y + (q[1] === 'n' ? 331 : 0)), x, y]);
      list.sort((a, b) => a[0] - b[0]);
      const xs = new Uint16Array(list.length), ys = new Uint16Array(list.length);
      list.forEach((v, i) => { xs[i] = v[1]; ys[i] = v[2]; });
      GI.push({ s, e, kind: q[1], xs, ys, n: list.length, cell, ox: r.left - base.left, oy: r.top - base.top });
    });
  });
  void sy;
}
function drawGiants(ctx, F, lc, pinOnly, only) {
  const sy = window.scrollY;
  for (const g of GI) {
    const s = g.s; if ((Math.abs(s.i - lc.a.i) > 1 && s !== lc.b) || (pinOnly && !s.pin) || (only && s !== only)) continue;
    const p = pOf(s, F.G[2]);
    let d = g.kind === 't' ? (s.pin ? sm(seg(p, 0, 0.1)) : sm(seg(F.G[2] - s.g0 + 1, 0.15, 0.6))) : (s.def.numD ? s.def.numD(p, s) : sm(seg(p, 0.05, 0.9)));   // 흐름 행의 시각은 들어서는 동안 맺힌다
    if (s === lc.a && g.kind === 't' && s.i === 0) d = Math.max(d, 0.25 + 0.75 * sm(seg(p, 0, 0.08)));
    if (d <= 0.002) continue;
    let x0 = g.ox, y0 = (s.pin ? stageY(s, sy) : s.top - sy) + g.oy; const n = Math.floor(g.n * clamp(d)), c = g.cell, q = c - 1;
    if (!s.pin) { const r = g.e.getBoundingClientRect(); x0 = r.left; y0 = r.top; }   // 흐름 행의 본문 단은 붙어 있기도 하다: 지금 자리를 읽는다
    if (y0 > F.H || y0 + 600 < 0) continue;
    ctx.fillStyle = g.kind === 't' ? rgba('d', 0.38) : rgba('s', 0.78);
    ctx.beginPath();
    for (let i = 0; i < n; i++) ctx.rect(x0 + g.xs[i] * c, y0 + g.ys[i] * c, q, q);
    ctx.fill();
  }
}
// 흐름 행의 주 수치: 글자 안을 문턱 지도의 낱칸으로 채운다(농도 32단). 점은 제자리에서 켜진다.
const DITH = {};
function dithCanvas(level) {
  const cell = TIER === 2 ? 4 : TIER === 1 ? 5 : 6, key = level + '|' + cell; let o = DITH[key];
  if (!o) { const cv = document.createElement('canvas'); cv.width = cv.height = 128 * cell; const c = cv.getContext('2d'), d = level / 32; c.fillStyle = rgba('s', 0.78);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (TT[(y << 7) + x] < d) c.fillRect(x * cell, y * cell, cell - 1, cell - 1);
    o = DITH[key] = { cv, url: null, pat: null }; }
  return o;
}
function dithURL(level) { const o = dithCanvas(level); if (!o.url) o.url = 'url(' + o.cv.toDataURL() + ')'; return o.url; }
function dithPat(level) { const o = dithCanvas(level); if (!o.pat) o.pat = xm.createPattern(o.cv, 'repeat'); return o.pat; }
function bandGiant(s, p) {
  const lv = Math.round(32 * clamp(s.def.numD ? s.def.numD(p, s) : sm(seg(p, 0.05, 0.9)))), key = lv + '|' + TIER;
  if (s._gl !== key) { s._gl = key; s.gv.style.backgroundImage = lv ? dithURL(lv) : 'none'; }
}
// ── 피사체 곁의 DOM 라벨
function LB(s, L, html, pos, cls) {
  const e = el('div', { class: 'lb ' + (cls || '') }, html);
  s.host.appendChild(e);
  const o = { el: e, L, pos, on: false };
  s.labels.push(o); return o;
}
function hudRects(s, hostY) {   // 라벨이 비켜 갈 자리: 위쪽 표지(아래로 민다)와 아래쪽 조작부(위로 민다), 펼친 카드(거둔다). 글 띠는 흐름으로 지나가며 라벨을 잠깐 덮을 뿐이다
  if (!s._hud) s._hud = [['.hd', 0], ['.rec', 0], ['.pmb', 0], ['.ctl', 1], ['.drymemo', 1], ['.card', 3], ['.shl', 1], ['.gn', 2]].map((q) => [$(q[0], s.sec), q[1]]).filter((q) => q[0]);
  const out = [];
  for (const q of s._hud) { if (q[1] === 2 && !MOB) continue; const r = q[0].getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue; out.push([r.left, r.top - hostY, r.right, r.bottom - hostY, q[1]]); }   // 좁은 화면에서는 주 수치도 비켜 간다
  return out;
}
function placeLabels(s, F, p, hostX, hostY, show) {
  const av = show && s.pin ? hudRects(s, hostY) : null, put = [];
  const bw = s.pin ? F.W : Lw.win.w, bh = s.pin ? F.H : Lw.win.h, top = s.pin ? STRIP + 2 : 2;
  for (const o of s.labels) {
    let q = show ? o.pos(p, F) : null;
    if (q) {
      const V = F.V[o.L]; let x = (q[2] ? q[0] : X(V, q[0])) - hostX, y = (q[2] ? q[1] : Y(V, q[1])) - hostY;
      if (x < -60 || y < top - 22 || x > bw - 20 || y > bh - (s.pin ? 20 : -30)) q = null;
      else {
        const w = o.el.offsetWidth, h = o.el.offsetHeight, up = y + h / 2 > (top + bh) / 2;
        x = clamp(x, 2, Math.max(2, bw - w - 2)); y = clamp(y, top, Math.max(top, bh - h - 2));
        const under = () => { if (av) for (const r of av) if (r[4] === 3 && x < r[2] + 2 && x + w > r[0] - 2 && y < r[3] + 2 && y + h > r[1] - 2) return true; return false; };
        let hid = under();
        if (!hid) {
          if (av) for (const r of av) if (r[4] !== 3 && x < r[2] + 2 && x + w > r[0] - 2 && y < r[3] + 2 && y + h > r[1] - 2) y = r[4] ? r[1] - h - 3 : r[3] + 3;
          for (let n = 0; n < 4; n++) { let hit = null; for (const r of put) if (x < r[2] + 1 && x + w > r[0] - 1 && y < r[3] + 1 && y + h > r[1] - 1) { hit = r; break; } if (!hit) break; y = up ? hit[1] - h - 2 : hit[3] + 2; }
          hid = under();
        }
        if (hid) q = null;
        else { put.push([x, y, x + w, y + h]); o.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + (q[3] ? ' scale(' + q[3].toFixed(3) + ')' : ''); o.on = true; }
      }
    }
    if (!q && o.on) { o.el.style.transform = 'translate3d(-999px,-999px,0)'; o.on = false; }
  }
  s._av = av; s._put = put;   // 캔버스에 적는 글자가 비켜 갈 자리
}
// ── 빛: 암전과 점등은 한쪽에서 밀려오는 면이다
function lighting(G) {
  const pd = G - BY.door.g0, pl = G - BY.light.g0;
  if (pd < 0.56) return { m: 0, safe: 0 };
  if (pd < 0.88) return { m: 0, safe: 0, split: { x: lerp(-12, 1012, seg(pd, 0.56, 0.88)), l: 1, r: 0 } };
  if (pl < 0.3) return { m: 1, safe: seg(pd, 0.88, 1) };
  if (pl < 0.9) {
    const e = Lw.FIX[0] + PWU / 2 + 6, w = Lw.FIX[0] - PWU / 2 - 6;
    const x = pl < 0.42 ? lerp(1012, 880, seg(pl, 0.3, 0.42)) : pl < 0.55 ? lerp(880, e, seg(pl, 0.42, 0.55)) : pl < 0.75 ? lerp(e, w, seg(pl, 0.55, 0.75)) : lerp(w, -12, seg(pl, 0.75, 0.9));
    return { m: 1, safe: 1, split: { x, l: 1, r: 2 } };
  }
  return { m: 2, safe: 0 };
}
function flowWin(e, F) {   // 이젤의 가림 날 넷: e = 0 은 화면 전체, 1 은 날이 다 들어온 창
  const t = Lw.win, cy0 = (F.H + (F.still ? 0 : STRIP) * 0.6) / 2;
  return { x: lerp(0, t.x, e), y: lerp(0, t.y, e), w: lerp(F.W, t.w, e), h: lerp(F.H, t.h, e), cy: lerp(cy0, t.y + t.h / 2, e), e };
}
const isFlow = (s) => !!s && !s.pin && !s.r.wall;
function callScene(s, layer, V, G) { const f = s.def[layer]; if (f) { THRO = layer !== 'mid'; V.ctx.save(); f(V, pOf(s, G), s); V.ctx.restore(); THRO = false; } }
function render(F) {
  const lc = locate(F.G[1]), A = lc.a, B = lc.b, lt = lighting(F.G[2]);
  F.lc = lc; F.lt = lt;
  // 흐름 행: 들어설 때 날이 들어오고(앞 행의 넘김), 붙어 있는 동안 창, 나갈 때 날이 물러난다(다음 행으로의 넘김)
  const win = isFlow(A) ? flowWin(F.still ? 0 : B ? 1 - sm(seg(lc.h, 0, 0.8)) : 1, F) : isFlow(B) && !F.still ? flowWin(sm(seg(lc.h, 0.2, 1)), F) : null;
  F.win = win;
  F.ox = win ? win.x + win.w / 2 : F.W / 2;
  F.oy = win ? win.cy : (F.H + (F.still ? 0 : STRIP) * 0.6) / 2;
  if (A.r.wall && !F.still && F.sy != null) F.oy -= Math.max(0, F.sy - A.a);   // 벽 행: 방은 문서와 함께 밀려 올라간다
  const vis = 0.12 + 0.88 * lt.safe; CM[1].a = 0.5 * vis; CM[1].f = vis;
  const cF = F.cf, cM = F.cm;
  F.C = CM[lt.m];
  F.V = [mkV(cM, 0, F), mkV(cM, 1, F), mkV(win ? cM : cF, 2, F)];
  if (!F.still) { if (A.def.upd && A.vis) A.def.upd(A, lc.p, F); if (B && B.def.upd && B.vis) B.def.upd(B, 0, F); }
  const passes = lt.split ? [[lt.split.l, -1e5, lt.split.x], [lt.split.r, lt.split.x, 1e5]] : [[lt.m, -1e5, 1e5]];
  const clipPass = (V, ps) => {
    const c = V.ctx; c.beginPath();
    if (ps[1] < -9e4 && ps[2] > 9e4) c.rect(-5, -5, F.W + 10, F.H + 10);
    else { const a = clamp(X(V, ps[1]), -5, F.W + 5), b = clamp(X(V, ps[2]), -5, F.W + 5); c.rect(a, -5, b - a, F.H + 10); }
    c.clip();
  };
  const layerDraw = (L, name, ps) => {
    const V = F.V[L]; V.C = CM[ps[0]];
    V.ctx.save(); clipPass(V, ps);
    ROOM[name](V, F);
    callScene(A, name, V, F.G[L]);
    if (B) callScene(B, name, V, F.G[L]);
    V.ctx.restore();
  };
  // 원경 캔버스
  cF.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
  const Vb = F.V[2];
  for (const ps of passes) {
    cF.save(); cF.beginPath();
    if (win) cF.rect(0, 0, F.W, F.H); else { const a = clamp(X(Vb, ps[1]), -5, F.W + 5), b = clamp(X(Vb, ps[2]), -5, F.W + 5); cF.rect(a, -5, b - a, F.H + 10); }
    cF.clip(); cF.fillStyle = CM[ps[0]].bg; cF.fillRect(0, 0, F.W, F.H);
    if (!win) lightLayer(cF, F, ps[0], lt);
    cF.restore();
    if (win) break;
  }
  if (!F.still) drawGiants(cF, F, lc);   // 거대한 시각과 수치는 벽에 맺힌다: 방의 것들이 그 앞에 선다
  if (!win) for (const ps of passes) layerDraw(2, 'far', ps);
  // 중경·근경 캔버스
  cM.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
  cM.clearRect(0, 0, F.W, F.H);
  if (win) {
    cM.save(); cM.beginPath(); cM.rect(win.x, win.y, win.w, win.h); cM.clip();
    for (const ps of passes) { cM.save(); clipPass(F.V[2], ps); cM.fillStyle = CM[ps[0]].bg; cM.fillRect(0, 0, F.W, F.H); lightLayer(cM, F, ps[0], lt); cM.restore(); }
    for (const ps of passes) layerDraw(2, 'far', ps);
    if (!F.still && win.e < 1) drawGiants(cM, F, lc, true);   // 날이 드나드는 동안에도 이웃 행의 거대한 시각과 수치는 창 안에서 이어진다
  }
  for (const ps of passes) layerDraw(1, 'mid', ps);
  for (const ps of passes) layerDraw(0, 'near', ps);
  if (win) {
    cM.restore();
    if (win.e > 0.01 && !F.still) {   // 이젤의 마스킹 날 네 장
      const t = 9; cM.fillStyle = CM[lt.m].bg; cM.strokeStyle = PAL.d; cM.lineWidth = 1;
      [[win.x - t, win.y - t, win.w + 2 * t, t], [win.x - t, win.y + win.h, win.w + 2 * t, t], [win.x - t, win.y, t, win.h], [win.x + win.w, win.y, t, win.h]].forEach((b) => { cM.fillRect(b[0], b[1], b[2], b[3]); cM.strokeRect(b[0] + 0.5, b[1] + 0.5, b[2] - 1, b[3] - 1); });
    }
  }
}
function lightLayer(c, F, mode, lt) {
  if (mode === 1) {   // 안전등: 화면 왼쪽 위 바깥에서 비스듬히 오는 방사형 면 하나
    if (lt.safe <= 0) return;
    const sw = F.still ? 0 : clamp(F.v / 2500, -1, 1) * 6;
    const g = c.createRadialGradient(-F.W * 0.12 + sw, -F.H * 0.2, 0, -F.W * 0.12 + sw, -F.H * 0.2, Math.hypot(F.W, F.H) * 1.05);
    g.addColorStop(0, rgba('r', 0.42 * lt.safe)); g.addColorStop(0.55, rgba('r', 0.13 * lt.safe)); g.addColorStop(1, rgba('r', 0));
    c.fillStyle = g; c.fillRect(0, 0, F.W, F.H);
  } else {            // 실내등: #cfc7bd 8% 방사형 면 하나
    const g = c.createRadialGradient(F.W * 0.62, F.H * 0.1, 0, F.W * 0.62, F.H * 0.1, Math.hypot(F.W, F.H) * 0.8);
    g.addColorStop(0, rgba('s', 0.08)); g.addColorStop(1, rgba('s', 0));
    c.fillStyle = g; c.fillRect(0, 0, F.W, F.H);
    if (mode === 2) { c.fillStyle = safeGrad(c, F, 0.45); c.fillRect(0, 0, F.W, F.H); }   // 점등 뒤에도 안전등은 켜진 채 남는다
  }
}
// ── 루프
let bodyMode = -1, curRow = -1, farRow = -1, tierDrop = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (!ready || RM) return;
  if (tierDrop) { tierDrop = false; rebuild(false); }   // 등급을 낮출 때는 그리기 전에 다시 잰다: 지운 채로 한 장이 나가지 않게
  const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now; NOW = now;
  const sy = window.scrollY, inst = (sy - lastSy) / dt; lastSy = sy;
  vel += (inst - vel) * (1 - Math.exp(-dt / 0.13)); if (Math.abs(vel) < 0.6) vel = 0;
  Gt = gFromScroll(sy);
  let moving = vel !== 0;
  for (let L = 0; L < 3; L++) {
    const d = Gt - GL[L];
    if (Math.abs(d) > 3) GL[L] = Gt; else if (Math.abs(d) < 0.0005) GL[L] = Gt; else { GL[L] += d * (1 - Math.exp(-dt / TAU[L])); moving = true; }
  }
  if (!moving && now > awakeUntil && !giantStale && !dynDirty) return;
  if (giantStale) buildGiants();
  const t0 = performance.now();
  const F = { W, H, S1, dpr: DPR, G: GL, now, dt, v: vel, sy, still: false, cf: xf, cm: xm };
  trackClock(GL[1]);
  if (!ST.spots && PP.mask && GL[1] > BY.expose.g0 + 0.06) makeSpots();
  simStep(F); fxTick(F);
  render(F); LF = F;
  domUpdate(F, sy);
  const cost = performance.now() - t0;
  if (cost > 20) { if (++slow >= 10 && TIER > 0) { TIER--; slow = 0; tierDrop = true; wake(300); } } else slow = 0;
}
function domUpdate(F, sy) {
  const lc = F.lc, A = lc.a, B = lc.b;
  // 흔들림(문턱의 반동)
  const e = (NOW - NUDGE.t) / 1000;
  const n = e < 0.5 ? NUDGE.px * Math.sin(Math.PI * e / 0.24) * Math.exp(-e / 0.1) * NUDGE.dir : 0;
  const tr = n ? 'translate3d(' + (n * 0.6).toFixed(1) + 'px,' + n.toFixed(1) + 'px,0)' : '';
  if (cf._tr !== tr) { cf._tr = tr; cf.style.transform = tr; cm.style.transform = tr; }
  for (const s of SCN) {
    const act = s === A || s === B;
    if (!act && !s._lab) continue;
    const p = s === A ? lc.p : 0;
    const hx = s.pin ? 0 : (F.win ? Lw.win.x : 0), hy = s.pin ? stageY(s, sy) : (F.win ? Lw.win.y : 0);
    placeLabels(s, F, p, hx, hy, act && s.vis && (s.pin || (s === A && !B && !!F.win)));   // 흐름 행의 라벨은 창이 붙어 있는 동안만
    s._lab = act;
    if (act && s.gv) bandGiant(s, p);
    if (act && s.mag && s === A) {
      const z = F.V[1].z; let nm = ''; for (const q of ZN) if (z < q[0]) { nm = q[1]; break; }
      if (s.def.zn) nm = s.def.zn(lc.p) || nm;
      if (s.def.mac && lc.p >= s.def.mac[0] && lc.p <= s.def.mac[1]) nm = '접사';
      if (s.mag._t !== nm) { s.mag._t = nm; s.mag.textContent = '배율 · ' + nm; }
    }
  }
  const st = Math.round(lc.p * (A.pin ? 4 : 2));
  if (A.alt !== st || curRow !== A.i) { A.alt = st; cm.setAttribute('aria-label', A.r.t + ' ' + A.r.name + ': ' + A.r.alts[st]); }
  if (curRow !== A.i) { curRow = A.i; $$('#chart button').forEach((b, i) => b.setAttribute('aria-current', i === A.i ? 'true' : 'false')); }
  const pd = GL[1] - BY.door.g0, pl = GL[1] - BY.light.g0, mode = pd < 0.72 ? 0 : pl < 0.52 ? 1 : 2;
  if (mode !== bodyMode) {
    bodyMode = mode; farRow = -1; document.body.className = ['lit0', 'dark', 'lit1'][mode]; document.documentElement.className = mode === 1 ? 'dark' : '';
    const tc = $('meta[name=theme-color]'); if (tc) tc.setAttribute('content', mode === 1 ? PAL.k : PAL.m);
  }
  if (farRow !== A.i) { farRow = A.i; cf.setAttribute('aria-label', '원경: ' + (bodyMode === 1 ? '안전등만 켠 방' : '불 켠 방') + ', ' + (A.r.place || A.r.name)); }   // 원경 캔버스도 지금 상태를 말로 옮긴다
  stripUpdate(F, lc);
  if (dynDirty) refreshDyn();
}
function sizeCanvas() {
  W = document.documentElement.clientWidth; H = Math.round(cf.getBoundingClientRect().height) || window.innerHeight;
  MOB = W <= 720; DPR = Math.min(window.devicePixelRatio || 1, 2);
  const st = $('#strip'); SAT = parseFloat(getComputedStyle(st).paddingTop) || 0; STRIP = st.offsetHeight || (MOB ? 52 : 84);
  [cf, cm].forEach((c) => { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); });
}
function rebuild(full) {
  sizeCanvas(); layoutWorld(); measure();
  if (full || W !== lastW) { lastW = W; if (typeof buildBuffers === 'function') buildBuffers(); }
  SCN.forEach((s) => { if (s.def.layout) s.def.layout(s); });
  giantStale = true; dynDirty = true; wake(1200);
}
function initEngine() {
  window.addEventListener('scroll', () => { wake(300); }, { passive: true });
  let rt = 0;
  const onRes = () => { clearTimeout(rt); rt = setTimeout(() => { if (!ready || RM) return; const w = document.documentElement.clientWidth, h = Math.round(cf.getBoundingClientRect().height); if (w !== W) rebuild(true); else if (h !== H) rebuild(false); else measure(); }, 120); };
  window.addEventListener('resize', onRes);
  if (window.ResizeObserver) new ResizeObserver(onRes).observe($('#main'));
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver((es) => { es.forEach((e) => { const s = SCN[+e.target.dataset.i]; if (s) { s.vis = e.isIntersecting; wake(300); } }); }, { rootMargin: '25% 0px 25% 0px' });
    SCN.forEach((s) => io.observe(s.sec));
  } else SCN.forEach((s) => { s.vis = true; });
  $('#strip .clip').addEventListener('click', () => toggleChart());
  $('#chart').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; toggleChart(false); measure(); const s = SCN[+b.dataset.go]; window.scrollTo(0, Math.ceil(s.r.wall ? s.top - STRIP - 8 : s.a + 2)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleChart(false); });
  document.addEventListener('pointerdown', (e) => { if (!$('#chart').hidden && !e.target.closest('#chart') && !e.target.closest('.clip')) toggleChart(false); });
}
function toggleChart(on) {
  const c = $('#chart'), b = $('#strip .clip'); const open = on == null ? c.hidden : on;
  c.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.setAttribute('aria-label', open ? '공정표 접기' : '공정표 펴기');
}
