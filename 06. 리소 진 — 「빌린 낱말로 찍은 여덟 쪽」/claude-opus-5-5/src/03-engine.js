/* ───────── 03-engine: 장면 표, 루프 하나, 겹 셋, 넘김, 책등, 차례 ───────── */
'use strict';
const V = DATA.values, MEM = DATA.memory, SRC = DATA.sources, QRY = DATA.queries;
const CELL = n => V.cells[n - 1], ITEM = n => V.items[n - 1];
const SRCN = n => SRC.adopted.find(s => s.fn === n);
const RD = V.researchDate;
const SCENES = [];
const SC = def => { SCENES.push(def); return def; };
/* 배열표 26줄의 순서 = 스크롤 구간 순서 */
const ORDER = ['c1-cover', 'c1-p2', 'c1-p3', 'c1-p45', 'c1-p6', 'c1-p7', 'c1-back', 'gap1', 'c2-cover', 'c2-p2', 'c2-p3', 'c2-p45', 'c2-p6', 'c2-p7', 'c2-back', 'gap2', 'c3-cover', 'c3-p2', 'c3-p3', 'c3-p45', 'c3-p6', 'c3-p7', 'c3-back', 'gap3', 'fold', 'last'];
/* 한 호의 쪽 → 맡은 장면 키와 쪽 위치(R 오른쪽, L 왼쪽) */
const PAGEOWN = { cover: ['cover', 'R'], p2: ['p2', 'L'], p3: ['p3', 'R'], p4: ['p45', 'L'], p5: ['p45', 'R'], p6: ['p6', 'L'], p7: ['p7', 'R'], back: ['back', 'L'] };
const PAGE_ORDER = ['cover', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'back'];
const PAGE_NO = { cover: '앞표지', p2: '2', p3: '3', p4: '4', p5: '5', p6: '6', p7: '7', back: '뒤표지' };
/* 넘기는 장 넷: [앞면, 뒷면] */
const LEAVES = [['cover', 'p2'], ['p3', 'p4'], ['p5', 'p6'], ['p7', 'back']];
/* 쪽이 놓이는 펼침면 */
const FACING = { cover: [null, 'cover'], p2: ['p2', 'p3'], p3: ['p2', 'p3'], p45: ['p4', 'p5'], p6: ['p6', 'p7'], p7: ['p6', 'p7'], back: ['back', null] };

const E = {
  W: 0, H: 0, dpr: 1, dprCap: 2, phone: false, q: 2, t: 0, dt: 1 / 60, v: 0, sy: 0, last: 0,
  secs: [], byId: {}, vis: new Set(), L: { far: {}, mid: {}, near: {} }, fx: { smear: 0, jitter: 0, ghosts: 0, curl: 0 },
  shove: { t0: -9, a: 0 }, slow: 0, built: false, staticMode: false, frameN: 0, printing: false, dirty: true, anim: 0,
  user: {}, reduce: false
};
const TAU_L = { far: 0.2, mid: 0.12, near: 0.08 };
const pageKey = S => S.id.split('-')[1];

/* ── 글자 조각: 꼬리표, 숫자, 각주 ── */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function fnSup(list) { return (list || []).map(n => `<sup class="tg tg-fn"><a href="#ref-${n}" aria-label="각주 ${n}">${n}</a></sup>`).join(''); }
function T(kind, html, fn) {
  if (kind === 'fn') return `<span class="tgw">${html}${fnSup(fn)}</span>`;
  if (kind === 'mem') return `<span class="tg-mem">${html}</span><span class="tg tg-memk" title="출처 기억 안 남">기억</span>`;
  if (kind === 'think') return `<span class="tg tg-think" aria-hidden="true">‹</span><span class="tg-thinkw">${html}</span><span class="tg tg-think" aria-hidden="true">›</span><span class="sr">(내 생각)</span>`;
  return `<span class="tg tg-unk">${html || '모름'}</span>`;
}
const UNK = (why) => `<span class="tg tg-unk"${why ? ` title="${esc(why)}"` : ''}>모름</span>`;
/* 숫자 네 가지 + 설명용 */
const NK = { 조사: 'r', 파생: 'd', 센: 'c', 기록: 'p', 설명: 'x' };
const NUM = (kind, s) => `<span class="n n-${NK[kind]}" data-num="${kind}">${s}</span>`;
const RN = (s, fn) => NUM('조사', s) + fnSup(fn);
const DN = (s, f, u = '') => `${NUM('파생', s)}${u}<span class="fx">${f}</span>`;
const CN = s => NUM('센', s);
const PN = s => NUM('기록', s);
const XN = s => NUM('설명', s);
/* 라벨 줄: 숫자 라벨은 줄마다 24자 이하(꼬리표·각주 번호는 안 셈). 긴 값은 공백에서 줄을 나눔 */
const LL = (...a) => a.filter(Boolean).map(s => `<span class="ll">${s}</span>`).join('');
function wrapL(s, n = 24) {
  const out = []; let cur = '';
  String(s).split(' ').forEach(t => { const nx = cur ? `${cur} ${t}` : t; if (chars(nx) <= n || !cur) cur = nx; else { out.push(cur); cur = t; } });
  if (cur) out.push(cur);
  return out.map(l => l.replace(/^· /, '').replace(/ ·$/, ''));
}

/* ── 파생 값: 조사 값만으로, 날짜는 조사일 기준(기기 시계 안 씀) ── */
const DER = {
  d12: daysBetween(monthEnd(CELL(2).ym), CELL(1).date),
  dR1: daysBetween(CELL(1).date, RD),
  d3R: daysBetween(RD, CELL(3).date),
  d14: daysBetween(CELL(4).date, CELL(1).date),
  r98: CELL(9).num / CELL(8).num,
  r611: CELL(6).num / CELL(11).num
};
/* ── 제작 기록 ── */
const CNT = (() => {
  const q = QRY.queries.length;
  const opened = new Set(); QRY.batches.forEach(b => b.opened.forEach(d => opened.add(d)));
  const queried = new Set(); QRY.queries.forEach(x => x.cells.forEach(c => queried.add(c)));
  V.cells.forEach(c => (c.queries || []).length && queried.add(c.n));
  const conf = V.cells.filter(c => c.fn && c.fn.length && queried.has(c.n)).length;
  return { q, docs: opened.size, adopted: SRC.adopted.length, dropped: SRC.discarded.length, cq: queried.size, cc: conf, ce: 28 - conf, instr: QRY.embeddedInstructions.count, g1: SRC.adopted.filter(s => s.grade === 1).length, g2: SRC.adopted.filter(s => s.grade === 2).length, g3: SRC.adopted.filter(s => s.grade === 3).length };
})();
/* 칸마다 잉크 겹수: 1도 확인, 2도 출처 둘 이상, 3도 1등급 */
const LAYERS = V.cells.map(c => { if (!c.fn || !c.fn.length) return [0, 0, 0]; const g1 = c.fn.some(n => SRCN(n).grade === 1); return [1, c.fn.length >= 2 ? 1 : 0, g1 ? 1 : 0]; });

/* ── 화면 ── */
const $ = (s, r = document) => r.querySelector(s);
function mk(tag, cls, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
function setupCanvas(cv) { const c = cv.getContext('2d'); cv.__ctx = c; return c; }
function sizeCanvas(cv, w, h) { const d = E.dpr; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.__ctx.setTransform(d, 0, 0, d, 0, 0); }

/* ── 구간 만들기 ── */
function build() {
  const main = $('#doc');
  SCENES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  SCENES.forEach((sc, i) => {
    const S = { i, id: sc.id, sc, issue: sc.issue || 0, kind: sc.kind, spr: {}, cpPrev: -1, labs: {}, st: {} };
    const tailOK = sc.leaf != null || sc.gut;
    S.leaf = sc.leaf != null ? sc.leaf : sc.turnLeaf; S.gut = sc.gut;
    if (sc.kind === 'pin' && tailOK) { S.remap = 0.85; S.turn = [0.85, 1]; }
    else if (sc.kind === 'flow' && tailOK) { S.remap = 0.65; S.turn = [0.65, 0.8]; }
    else if (sc.turnAt) { S.remap = 0; S.turn = sc.turnAt; }
    const el = mk('section', 'sec k-' + sc.kind, null, main);
    el.id = 's-' + sc.id; el.dataset.i = i; el.setAttribute('aria-labelledby', 'h-' + sc.id);
    el.style.setProperty('--len', sc.len[0]); el.style.setProperty('--lenp', sc.len[1]);
    const fr = mk('div', 'frame', null, el);
    mk('header', 'pghead', `<h2 id="h-${sc.id}"><span class="pgi">${sc.issueName || ''}</span><span class="pgno">${sc.no}</span><span class="pgt">${sc.title}</span></h2>${sc.sub ? `<p class="pgsub">${sc.sub}</p>` : ''}`, fr);
    S.alt = mk('p', 'alt sr', '', fr); S.alt.id = 'alt-' + sc.id;
    S.labsEl = mk('div', 'labs', null, fr);
    S.ui = mk('div', 'ui', null, fr);
    const band = TXT.band[sc.id];
    if (band) { const bw = mk('div', 'bandwrap', null, fr); S.band = mk('p', 'band', T('think', esc(band)), bw); }
    const pl = TXT.plate[sc.id];
    if (pl) S.plate = mk('div', 'plate', pl.map(([s, k]) => `<p>${T(k, plateNums(esc(s)))}</p>`).join(''), S.ui);
    if (sc.gnum) {
      const g = sc.gnum;
      S.gn = mk('div', 'gnum gn-' + (g.at || 'r'), `<span class="gv" data-num="${g.kind}">${g.text}</span><span class="gu">${g.unit || ''}</span>${g.cap ? `<span class="gcap">${g.cap}</span>` : ''}`, fr);
      S.gn.style.setProperty('--gl', Math.max(2, [...g.text].length));
    }
    S.el = el; S.fr = fr; S.flowc = sc.flowHTML ? mk('div', 'flowc', sc.flowHTML(), el) : null;
    E.secs.push(S); E.byId[sc.id] = S;
  });
  E.secs.forEach(S => { if (S.sc.init) S.sc.init(S); });
  E.secs.forEach(S => { if (S.sc.post) S.sc.post(S); });
  E.built = true;
}
/* 판 문구 속 꾸민 숫자는 설명용으로 */
function plateNums(s) { return s.replace(/(\d+px)/g, (m) => XN(m)); }

/* ── 쪽 그림 부르기 ── */
function pageOf(issue, key) { const o = PAGEOWN[key]; if (!o) return null; const S = E.byId[`c${issue}-${o[0]}`]; return S ? { S, side: o[1] } : null; }
function drawPage(ctx, v, issue, key, p) { const o = pageOf(issue, key); if (o && o.S.sc.page) o.S.sc.page(ctx, v, p, o.side, o.S); }
function drawSpread(ctx, v, S, p) {
  const key = pageKey(S), f = FACING[key]; if (!f) return;
  for (let k = 0; k < 2; k++) {
    const pk = f[k]; if (!pk) continue;
    if (PAGEOWN[pk][0] === key) S.sc.page(ctx, v, p, PAGEOWN[pk][1], S);
    else drawPage(ctx, v, S.issue, pk, k === 0 ? 1 : 0);
  }
  if (f[0] && f[1]) gutter(ctx, v, S.issue);
}
/* 가운데 그늘(망점 띠)과 스테이플 둘: 쪽 높이 25%, 75% */
function gutter(ctx, v, issue) {
  const x = v.X(0); if (x < -60 || x > v.W + 60) return;
  const n = E.spineN(issue), r = 0.6 + 0.35 * n, cell = 4.2, half = Math.max(7, Math.min(60, v.L(18)));
  const y0 = Math.max(v.top, v.Y(-707)), y1 = Math.min(v.top + v.H, v.Y(707));
  if (y1 > y0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; htDots(ctx, BLUE, 15, cell, x - half, y0, x + half, y1, (px) => r * (1 - Math.abs(px - x) / half * 0.85)); ctx.restore(); }
  for (const yy of [-353.5, 353.5]) {
    const sy = v.Y(yy), L = Math.max(10, v.L(70)), g = Math.max(1.5, v.L(2.2));
    if (sy < v.top - L || sy > v.top + v.H + L) continue;
    ctx.strokeStyle = BLUE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - g, sy - L / 2); ctx.lineTo(x - g, sy + L / 2); ctx.moveTo(x + g, sy - L / 2); ctx.lineTo(x + g, sy + L / 2); ctx.stroke();
  }
}

/* ── 원경: 작업대 커팅 매트와 기계 윤곽(카메라 이동의 0.5배) ── */
function drawFar(ctx, v) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, v.top, v.W, v.H);
  let s = 100; while (v.L(s) < 22) s *= 5;
  ctx.save(); ctx.beginPath(); ctx.rect(0, v.top, v.W, v.H); ctx.clip();
  ctx.strokeStyle = BLUE;
  for (const pass of [0, 1]) {
    const step = pass ? s * 5 : s; ctx.lineWidth = pass ? 0.9 : 0.4; ctx.beginPath();
    for (let x = Math.floor(v.x0 / step) * step; x <= v.x1; x += step) { const X = Math.round(v.X(x)) + 0.5; ctx.moveTo(X, v.top); ctx.lineTo(X, v.top + v.H); }
    for (let y = Math.floor(v.y0 / step) * step; y <= v.y1; y += step) { const Y = Math.round(v.Y(y)) + 0.5; ctx.moveTo(0, Y); ctx.lineTo(v.W, Y); }
    ctx.stroke();
  }
  /* 멀리 선 기계 윤곽 */
  const mx = -2600, my = -9800, mw = 5200, mh = 2860;
  if (v.sees(mx - 200, my - 400, mx + mw + 1600, my + mh + 1400)) {
    ctx.lineWidth = 0.8; ctx.setLineDash([6, 5]);
    ctx.strokeRect(v.X(mx), v.Y(my), v.L(mw), v.L(mh));
    ctx.beginPath(); ctx.arc(v.X(mx + mw / 2), v.Y(my + mh * 0.48), v.L(mh * 0.24), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}

/* ── 넘김: 넘어가는 장 한 장(rotateY를 아핀으로) ── */
function turnScene(ctx, L, v, issue, leaf, t, S) {
  const [front, back] = LEAVES[leaf];
  const prevL = leaf > 0 ? LEAVES[leaf - 1][1] : null, nextR = leaf < 3 ? LEAVES[leaf + 1][0] : null;
  if (L === 'mid') {
    if (prevL) drawPage(ctx, v, issue, prevL, 1);
    if (nextR) drawPage(ctx, v, issue, nextR, 0);
    if (prevL && nextR) gutter(ctx, v, issue);
    return;
  }
  const th = t * Math.PI, c = Math.cos(th), lift = Math.sin(th);
  const ax = v.X(0), ty = v.Y(0), curl = E.fx.curl * D2R * (c > 0 ? 1 : -1), sy = 1 + 0.06 * lift;
  ctx.save(); ctx.beginPath(); ctx.rect(0, v.top, v.W, v.H); ctx.clip();
  ctx.translate(ax, ty); ctx.transform(Math.max(0.001, Math.abs(c)), Math.tan(curl) * Math.abs(c) * 0.5, 0, sy, 0, 0); ctx.translate(-ax, -ty);
  if (c > 0) drawPage(ctx, v, issue, front, 1); else drawPage(ctx, v, issue, back, 0);
  ctx.restore();
  /* 넘어가는 장 바깥 끝의 그늘은 망점 띠로 */
  const ex = ax + v.L(1000) * c, w = Math.max(6, v.L(36) * lift);
  if (lift > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const a = Math.min(ex, ax), b = Math.max(ex, ax); htDots(ctx, BLUE, 15, 5, c > 0 ? b : a - w, v.top, c > 0 ? b + w : a, v.top + v.H, () => 1.2 * lift); ctx.restore(); }
  void S;
}
/* 중철선 건너기: 근경을 스치는 철사(1.7배로 빨리) */
function gutterNear(ctx, v, t) {
  const k17 = v.k * 1.7, x = v.W / 2 + (0 - v.cam.x) * k17;
  if (x < -200 || x > v.W + 200) return;
  ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(2, k17 * 3);
  for (const yy of [-353.5, 353.5]) {
    const sy = v.top + v.H / 2 + (yy - v.cam.y) * k17, L = k17 * 90, g = k17 * 4;
    ctx.beginPath(); ctx.moveTo(x - g, sy - L); ctx.lineTo(x - g, sy + L); ctx.moveTo(x + g, sy - L); ctx.lineTo(x + g, sy + L); ctx.stroke();
  }
  void t;
}

/* ── 책등: 그 권에서 넘어간 장 n ── */
E.spineN = issue => { const S = E.cur; if (!S) return 0; if (issue && S.issue !== issue) return S.issue > issue || !S.issue ? 4 : 0; return E.nCur || 0; };
const BEFORE = { cover: 0, p2: 1, p3: 1, p45: 2, p6: 3, p7: 3, back: 4 };
function computeN(S, p) {
  if (!S.issue) return 4;
  let n = BEFORE[pageKey(S)];
  if (S.leaf != null && S.turn) n += ease(inv(S.turn[0], S.turn[1], p));
  return n;
}
function doneIssues(S) { if (S.issue) return S.issue - 1; return { gap1: 1, gap2: 2, gap3: 3, fold: 3, last: 3 }[S.id] || 0; }
function drawSpine() {
  const cv = E.spineCv, ctx = cv.__ctx, W = E.W, H = E.H; ctx.clearRect(0, 0, W, H);
  const S = E.cur; if (!S) return;
  const n = E.nCur || 0, done = E.doneN || 0;
  if (E.phone) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 6, H);
    ctx.strokeStyle = BLUE; ctx.lineWidth = 0.5; ctx.strokeRect(0.25, 0.25, 5.5, H - 0.5);
    let y = H - 10, j = 0; const out = S.id === 'fold' && E.spineOut ? E.spineOut(E.curP || 0) : 0;
    for (let d = 0; d < done; d++) { for (let k = 0; k < 4; k++, j++) { if (j >= out) { ctx.strokeStyle = BLUE; ctx.beginPath(); ctx.moveTo(1, y); ctx.lineTo(5, y); ctx.stroke(); } y -= 2; } if (d < done - 1) { if (j >= out) { ctx.strokeStyle = PINK; ctx.beginPath(); ctx.moveTo(1, y); ctx.lineTo(5, y); ctx.stroke(); } j++; y -= 2; } }
    if (S.issue) { const top = 12; for (let k = 0; k < 4; k++) { const f = clamp(n - k); const yy = lerp(H * 0.5 + k * 3, top + k * 3, f); ctx.strokeStyle = BLUE; ctx.beginPath(); ctx.moveTo(1, yy); ctx.lineTo(5, yy); ctx.stroke(); } }
    return;
  }
  const y0 = H * 0.07, y1 = H * 0.8;
  const line = (x, color, a, b) => { ctx.strokeStyle = PAPER; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x, b); ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x + 0.75, a); ctx.lineTo(x + 0.75, b); ctx.stroke(); };
  if (S.issue) {
    for (let k = 0; k < 4; k++) {
      const f = clamp(n - k); /* 0이면 오른쪽 더미, 1이면 왼쪽 더미 */
      const xl = 3 + k * 1.75, xr = W - 4 - (3 - k) * 1.75;
      line(lerp(xr, xl, ease(f)), BLUE, y0, y1);
    }
  }
  /* 다 읽은 더미: 권마다 선 넷, 권 사이 핑크 0.5px 틈. 접지 펼침에선 떠난 선(아래부터 out줄)은 판 위에 있음 */
  const bx = 16, w = 70, out = S.id === 'fold' && E.spineOut ? E.spineOut(E.curP || 0) : 0; let yy = H - 22, j = 0;
  for (let d = 0; d < done; d++) {
    for (let k = 0; k < 4; k++, j++) { if (j >= out) { ctx.strokeStyle = PAPER; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx + w, yy); ctx.stroke(); ctx.strokeStyle = BLUE; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(bx, yy - 0.9); ctx.lineTo(bx + w, yy - 0.9); ctx.stroke(); } yy -= 1.9; }
    if (d < done - 1) { if (j >= out) { ctx.strokeStyle = PINK; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx + w, yy); ctx.stroke(); } j++; yy -= 1.6; }
  }
}

/* ── 프레임: 읽기 먼저, 그다음 쓰기 ── */
function layerY(L, dt) {
  const o = E.L[L], tgt = E.sy;
  if (o.y == null) o.y = tgt;
  const d = tgt - o.y;
  if (Math.abs(d) < 0.5) { o.y = tgt; o.moving = false; } else { o.y += d * (1 - Math.exp(-dt / TAU_L[L])); o.moving = true; }
  return o.y;
}
function secGeom(S, top, h) {
  const H = E.H;
  const p = S.kind === 'flow' ? clamp((H - top) / (H + h)) : clamp(-top / (h - H));
  const st = top > 0 ? top : Math.min(0, top + h - H);
  return { p, st, vis: top < H && top + h > 0 };
}
const sceneP = (S, p) => S.remap ? clamp(p / S.remap) : p;
/* 다른 구간의 지금 p(중경 스크롤 기준, 재 둔 자리로 셈): 쪽끼리 이어지는 그림에 씀 */
function secPNow(S) { if (!S || S.hh == null) return 0; const y = E.L.mid.y == null ? window.scrollY : E.L.mid.y; return secGeom(S, S.y0 - y, S.hh).p; }
function frame(now) {
  requestAnimationFrame(frame);
  if (!E.built || E.staticMode || E.printing) return;
  const t = now / 1000, dt = Math.min(0.1, E.last ? t - E.last : 1 / 60); E.last = t; E.t = t; E.dt = dt;
  /* 읽기 */
  const sy = window.scrollY, H = E.H;
  const want = new Set();
  E.vis.forEach(i => { want.add(i - 1); want.add(i); want.add(i + 1); });
  if (!want.size) { want.add(0); want.add(1); }
  const rects = new Map();
  want.forEach(i => { const S = E.secs[i]; if (S) { const r = S.el.getBoundingClientRect(); rects.set(i, { top: r.top, height: r.height }); } });
  const sh = document.documentElement.scrollHeight;
  /* 속도 */
  const vraw = (sy - E.sy) / dt; E.sy = sy;
  E.v += (vraw - E.v) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(E.v) < 8) E.v = 0;
  const av = E.reduce ? 0 : Math.abs(E.v);
  E.fx = { smear: Math.min(0.12, av / 9000), jitter: Math.min(6, av / 700) * Math.sign(E.v), ghosts: Math.min(6, Math.floor(av / 900)), curl: Math.min(6, av / 800) };
  const Ly = { far: layerY('far', dt), mid: layerY('mid', dt), near: layerY('near', dt) };
  /* 지금 장면: 화면 가운데 줄을 덮은 구간 */
  let cur = null, curP = 0;
  rects.forEach((r, i) => { const top = r.top + (sy - Ly.mid); if (top <= H * 0.5 && top + r.height > H * 0.5) { cur = E.secs[i]; curP = secGeom(cur, top, r.height).p; } });
  if (cur) { E.cur = cur; E.nCur = computeN(cur, curP); E.doneN = doneIssues(cur); E.curP = curP; }
  E.P = sy / Math.max(1, sh - H);
  /* 문턱: 장면 p가 위로 넘을 때만 스프링과 무대 밀림 */
  rects.forEach((r, i) => {
    const S = E.secs[i], g = secGeom(S, r.top + (sy - Ly.mid), r.height), cp = sceneP(S, g.p), prev = S.cpPrev; S.cpPrev = cp;
    (S.sc.th || []).forEach((x, k) => { const a = x[0]; if (prev >= 0 && prev < a && cp >= a && !E.reduce) { S.spr[k] = t; if (x[1]) E.shove = { t0: t, a: x[1] }; E.anim = Math.max(E.anim, t + 0.9); } });
  });
  const springing = t - E.shove.t0 < 0.9 || E.anim > t;
  const live = av > 0 || E.L.far.moving || E.L.mid.moving || E.L.near.moving || E.dirty || springing || E.fxPrev > 0;
  E.fxPrev = av;
  if (!live && E.frameN > 3) { E.frameN++; return; }
  E.dirty = false;
  const t0 = performance.now(); HT_COUNT.n = 0; FIB_COUNT.n = 0;
  /* 그리기 */
  for (const L of ['far', 'mid', 'near']) {
    const cv = E.L[L].cv, ctx = cv.__ctx;
    if (L === 'far') { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, E.W, H); } else ctx.clearRect(0, 0, E.W, H);
    rects.forEach((r, i) => {
      const S = E.secs[i], top = r.top + (sy - Ly[L]), g = secGeom(S, top, r.height);
      if (!g.vis) return;
      const y0 = Math.max(0, g.st), y1 = Math.min(H, g.st + H); if (y1 <= y0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, E.W, y1 - y0); ctx.clip();
      try { renderSec(ctx, L, S, g.p, g.st); } catch (e) { if (!E.err) { E.err = 1; console.error(S.id, L, e); } }
      ctx.restore();
      if (L === 'mid') { S.pMid = g.p; S.stMid = g.st; if (g.st > 0.5 && g.st < H) { ctx.strokeStyle = BLUE; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(0, g.st + 0.5); ctx.lineTo(E.W, g.st + 0.5); ctx.stroke(); } }
    });
  }
  /* 무대 밀림: 밀었다 되돌림 */
  const ts = t - E.shove.t0, sv = ts < 0.9 ? E.shove.a * (1 - springStep(ts)) : 0;
  E.stage.style.transform = Math.abs(sv) > 0.05 ? `translate3d(0,${sv.toFixed(2)}px,0)` : '';
  /* DOM 쓰기 */
  rects.forEach((r, i) => { const S = E.secs[i]; if (S.pMid == null) return; domSec(S, S.pMid); });
  drawSpine();
  if (cur) updIndicator(cur);
  /* 화질 단계: 20ms 넘는 프레임 열 번이면 한 단계 내리고 안 올림 */
  const ms = performance.now() - t0; E.slow = ms > 20 ? E.slow + 1 : 0;
  if (E.slow >= 10 && E.q > 0) { E.q--; E.slow = 0; E.dprCap = [1, 1.5, 2][E.q]; document.documentElement.dataset.q = E.q; measure(true); }
  E.frameN++; E.lastHT = HT_COUNT.n; E.lastFib = FIB_COUNT.n; E.lastMs = ms;
}
/* 구간 하나를 한 겹에 */
function renderSec(ctx, L, S, p, st) {
  const sc = S.sc, cp = sceneP(S, p);
  const tw = S.turn && p > S.turn[0] ? inv(S.turn[0], S.turn[1], p) : 0;
  let cam = camAt(S.cams, cp);
  if (tw > 0) { const nx = E.secs[S.i + 1], a = camAt(S.cams, S.remap ? 1 : S.turn[0]); cam = camMix(a, nx ? camAt(nx.cams, 0) : a, ease(tw)); }
  const v = layerView(L, cam, E.W, E.H, st, S.fit);
  if (L === 'mid') S.vMid = v;
  if (L === 'far') { drawFar(ctx, v); if (sc.drawFar) sc.drawFar(ctx, v, cp, S); return; }
  if (tw > 0) {
    if (S.leaf != null) turnScene(ctx, L, v, S.issue, S.leaf, ease(tw), S);
    else if (S.gut) { if (L === 'mid') { drawPage(ctx, v, S.issue, S.gut[0], 1); drawPage(ctx, v, S.issue, S.gut[1], 0); gutter(ctx, v, S.issue); } else gutterNear(ctx, v, tw); }
    if (sc.drawTurn) sc.drawTurn(L, ctx, v, cp, S, ease(tw));
    return;
  }
  if (L === 'mid') {
    if (!sc.noSpread) drawSpread(ctx, v, S, cp);
    if (sc.draw) sc.draw('mid', ctx, v, cp, S);
    midExtras(ctx, v, S, cp);
  } else if (sc.draw) sc.draw('near', ctx, v, cp, S);
}
function layerView(L, cam, W, H, st, fit) {
  if (L === 'mid' || L === 'near') return View(cam, W, H, st, fit);
  return View({ x: cam.x * 0.5, y: cam.y * 0.5, z: Math.pow(cam.z, 0.6) }, W, H, st, fit);
}
/* 거대한 쪽번호(핑크 망점이 p 0-0.15에 차오름)와 거대한 숫자의 망점 */
function midExtras(ctx, v, S, p) {
  const sc = S.sc, H = E.H, W = E.W;
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  if (sc.pn) {
    const cover = !!sc.isCover, px = Math.round(cover ? clamp(W * 0.30, 96, 440) : clamp(W * 0.24, 72, 400));
    const cell = Math.max(5, Math.round(px / 22)), gd = glyphDots(sc.pn, cover ? F_DISP : F_MONO, px, cell, 75);
    const r = cell / 2 * Math.sqrt(clamp(p / 0.15)) * 1.05;
    const x = E.phone ? W - gd.w - 10 : W * 0.04, y = v.top + H * 0.08 - Math.max(0, p - 0.15) * H * 1.6;
    if (y + gd.h > v.top && r > 0.1) drawGlyphDots(ctx, gd, x, y, r, PINK, E.fx.jitter, E.fx.smear);
  }
  if (S.gn && S.gnBox && !S.gnHidden) {
    const b = S.gnBox, ink = sc.gnum.ink ? sc.gnum.ink(p, S) : 1;
    if (ink > 0.001) { const gd = glyphDots(sc.gnum.text, F_MONO, b.px, b.cell, 15); drawGlyphDots(ctx, gd, b.x - gd.padX, v.top + b.y + b.base - gd.asc, b.cell / 2 * Math.sqrt(clamp(ink)) * 1.08, BLUE, 0, E.fx.smear); }
  }
  ctx.restore();
}
/* DOM 갱신: 위치는 transform만 */
function domSec(S, p) {
  const sc = S.sc, cp = sceneP(S, p), inTurn = S.turn && p > S.turn[0];
  if (S.gn) { const hide = !!inTurn || (sc.gnum.show && !sc.gnum.show(cp, S)); if (hide !== S.gnHidden) { S.gnHidden = hide; S.gn.classList.toggle('off', hide); } }
  S.fr.classList.toggle('turning', !!inTurn);
  if (sc.dom) sc.dom(cp, S, p);
  const alt = sc.alt ? sc.alt(cp, S) : '';
  if (alt && alt !== S.altText) { S.altText = alt; S.alt.textContent = alt; if (E.cur === S) E.L.mid.cv.setAttribute('aria-label', `${sc.issueName || ''} ${sc.no} ${sc.title}: ${alt}`); }
}
/* 라벨: 세계 좌표 곁에 DOM 글자(transform만) */
function lab(S, key, html, cls) { const c = /(^|\s)c(\s|$)/.test(cls || ''); const e = mk('div', 'lab ' + (cls || ''), c ? `<span class="lc">${html}</span>` : html, S.labsEl); e.__c = c; e.hidden = true; S.labs[key] = e; return e; }
function placeLab(S, key, x, y, show = true, dx = 0, dy = 0) {
  const el = S.labs[key]; if (!el) return;
  const v = S.vMid; if (!v || !show) { if (!el.hidden) el.hidden = true; return; }
  const sx = v.X(x) + dx, sy = v.Y(y) + dy - v.top, hand = el.classList.contains('hand');
  /* 손잡이는 물건 크기만큼 걸치면 보이고 자리를 안 옮김. 글자 라벨은 화면 안으로 밀어 넣음 */
  const hw = hand ? parseFloat(el.style.width) || 44 : 0, hh = hand ? parseFloat(el.style.height) || 44 : 0;
  const on = hand ? sx + hw > 0 && sx < E.W && sy + hh > 0 && sy < E.H : sx > -40 && sx < E.W + 40 && sy > -20 && sy < E.H + 20;
  if (el.hidden === on) el.hidden = !on;
  if (!on) return;
  let X = sx;
  if (!hand) {
    if (!el.__w) { const t = el.__c ? el.firstElementChild : el; el.__w = t ? t.offsetWidth : 0; }
    const w = el.__w, lo = E.phone ? 10 : 4, hi = E.W - 8;
    X = el.__c ? Math.min(hi - w / 2, Math.max(lo + w / 2, X)) : Math.min(hi - w, Math.max(lo, X));
    if (X < lo) X = lo;
  }
  el.style.transform = `translate3d(${Math.round(X)}px,${Math.round(sy)}px,0)`;
}
const sprAt = (S, k) => { const t0 = S.spr[k]; if (t0 == null) return 1; return springStep(E.t - t0); };
/* 문턱 k를 지난 뒤의 스프링 값(되감으면 0) */
const confirm = (S, k, cp) => cp < S.sc.th[k][0] ? 0 : sprAt(S, k);

/* ── 재기와 다시 짓기(너비가 바뀔 때만) ── */
function measure(keepW) {
  if (!keepW) { E.W = window.innerWidth; E.phone = E.W <= 720; }
  E.H = E.stage.clientHeight || window.innerHeight;
  E.dpr = Math.min(E.dprCap, window.devicePixelRatio || 1);
  for (const L of ['far', 'mid', 'near']) sizeCanvas(E.L[L].cv, E.W, E.H);
  sizeCanvas(E.spineCv, E.W, E.H);
  PAT.clear(); GLYPH.clear(); WG.clear();
  E.secs.forEach(S => { for (const k in S.labs) S.labs[k].__w = 0; });
  const sy0 = window.scrollY;
  E.secs.forEach(S => { const r = S.el.getBoundingClientRect(); S.y0 = r.top + sy0; S.hh = r.height; });
  E.secs.forEach(S => {
    S.cams = typeof S.sc.cams === 'function' ? S.sc.cams(E) : S.sc.cams;
    S.fit = S.sc.fit ? S.sc.fit(E) : 'cover';
    if (S.gn) {
      const gv = S.gn.querySelector('.gv'), r = gv.getBoundingClientRect(), fr = S.fr.getBoundingClientRect();
      const px = parseFloat(getComputedStyle(gv).fontSize), cell = Math.max(5, px / 22);
      const ctx = E.L.mid.cv.__ctx; ctx.font = `${px}px ${F_MONO}`; const m = ctx.measureText(S.sc.gnum.text);
      const fa = m.fontBoundingBoxAscent || px * 0.8, fd = m.fontBoundingBoxDescent || px * 0.2;
      S.gnBox = { x: r.left - fr.left, y: r.top - fr.top, px: Math.round(px), cell: Math.round(cell * 10) / 10, base: (r.height - (fa + fd)) / 2 + fa };
    }
    if (S.sc.measure) S.sc.measure(S);
  });
  E.dirty = true;
}
let lastW = 0;
function onResize() {
  const w = window.innerWidth;
  if (w === lastW) { const h = E.stage.clientHeight; if (Math.abs(h - E.H) > 1) { E.H = h; for (const L of ['far', 'mid', 'near']) sizeCanvas(E.L[L].cv, E.W, E.H); sizeCanvas(E.spineCv, E.W, E.H); E.dirty = true; } return; }
  lastW = w; measure();
}

/* ── 넘기기 손잡이: 모서리 끌기·탭·←/→ (독자가 누른 이동만 scrollTo) ── */
function goSec(i) { const S = E.secs[clamp(i, 0, E.secs.length - 1)]; if (!S) return; const y = S.el.getBoundingClientRect().top + window.scrollY + 1; window.scrollTo({ top: y, behavior: E.reduce ? 'auto' : 'smooth' }); }
function initTurner() {
  const h = $('#corner');
  let sx = 0, drag = false, id = null, d = 0;
  h.addEventListener('pointerdown', e => { drag = true; sx = e.clientX; id = e.pointerId; d = 0; h.setPointerCapture(id); h.classList.add('held'); });
  h.addEventListener('pointermove', e => { if (!drag) return; d = clamp((sx - e.clientX) / (E.W * 0.5)); h.style.transform = `rotate(${(-d * 70).toFixed(1)}deg)`; });
  const end = e => { if (!drag) return; drag = false; try { h.releasePointerCapture(id); } catch (_) { } h.classList.remove('held'); h.style.transform = ''; const i = E.cur ? E.cur.i : 0; if (d > 0.5 || Math.abs(sx - e.clientX) < 6) goSec(i + 1); };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', () => { drag = false; h.classList.remove('held'); h.style.transform = ''; });
  h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goSec((E.cur ? E.cur.i : 0) + 1); } });
  $('#cornerBack').addEventListener('click', () => goSec((E.cur ? E.cur.i : 0) - 1));
  window.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select,button,[role=slider],[tabindex]')) return;
    if ($('#toc').classList.contains('open')) return;
    if (e.key === 'ArrowRight') goSec((E.cur ? E.cur.i : 0) + 1);
    else if (e.key === 'ArrowLeft') goSec((E.cur ? E.cur.i : 0) - 1);
  });
}

/* ── 차례: 세 권의 등이 부채로 벌어짐 ── */
function initTOC() {
  const toc = $('#toc'), cols = $('#tocCols');
  const groups = [[0, 8], [8, 16], [16, 26]];
  cols.innerHTML = groups.map(([a, b], g) => `<ol class="tocspine s${g}" style="--r:${(g - 1) * 3}deg">${E.secs.slice(a, b).map(S => `<li><button type="button" data-go="${S.i}"><span class="tn">${S.sc.issueName ? S.sc.issueName + ' ' : ''}${S.sc.no}</span> <span class="tt">${S.sc.title}</span></button></li>`).join('')}</ol>`).join('');
  $('#tocLegend').innerHTML = TXT.legend.map(([k, n, d, ex]) => `<li><span class="lg">${k === 'fn' ? T('fn', esc(ex), [1]) : T(k, esc(ex))}</span> <b>「${n}」</b> ${esc(d)}</li>`).join('');
  const open = () => { toc.hidden = false; toc.classList.add('open'); toc.setAttribute('aria-hidden', 'false'); $('#ind').setAttribute('aria-expanded', 'true'); const b = cols.querySelector(`[data-go="${E.cur ? E.cur.i : 0}"]`); (b || cols.querySelector('button')).focus({ preventScroll: true }); };
  const close = () => { toc.classList.remove('open'); toc.setAttribute('aria-hidden', 'true'); toc.hidden = true; $('#ind').setAttribute('aria-expanded', 'false'); $('#ind').focus({ preventScroll: true }); };
  $('#ind').addEventListener('click', () => toc.classList.contains('open') ? close() : open());
  $('#spineBtn').addEventListener('click', open);
  toc.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { close(); goSec(+b.dataset.go); return; } if (!e.target.closest('.tocin')) close(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && toc.classList.contains('open')) close(); });
}
function updIndicator(S) {
  const s = (S.sc.issueName ? S.sc.issueName + ' · ' : '') + S.sc.no;
  if (E.indText !== s) { E.indText = s; $('#indT').textContent = s; }
}

/* ── IntersectionObserver: 걸린 구간과 앞뒤 하나만 ── */
function initIO() {
  const io = new IntersectionObserver(es => { es.forEach(e => { const i = +e.target.dataset.i; if (e.isIntersecting) E.vis.add(i); else E.vis.delete(i); }); E.dirty = true; }, { rootMargin: '25% 0px 25% 0px' });
  E.secs.forEach(S => io.observe(S.el));
}

/* ── 손잡이 공통: 마우스는 누른 채 끌기, 손가락은 탭으로 잡고 끌기(잡았을 때만 포인터 캡처) ── */
function grabbable(el, { onGrab, onMove, onDrop, horizontal }) {
  let held = false, pid = null, sx = 0, sy = 0;
  el.style.touchAction = 'pan-y';
  const release = () => { if (!held) return; held = false; el.classList.remove('held'); el.setAttribute('aria-pressed', 'false'); try { el.releasePointerCapture(pid); } catch (_) { } onDrop && onDrop(); E.dirty = true; };
  el.addEventListener('pointerdown', e => {
    sx = e.clientX; sy = e.clientY;
    if (e.pointerType === 'mouse' || horizontal || !held) { held = true; pid = e.pointerId; try { el.setPointerCapture(pid); } catch (_) { } el.classList.add('held'); el.setAttribute('aria-pressed', 'true'); onGrab && onGrab(e); }
    else release();
  });
  el.addEventListener('pointermove', e => { if (!held) return; if (e.pointerType === 'mouse' && !e.buttons) return; onMove && onMove(e, e.clientX - sx, e.clientY - sy); E.dirty = true; });
  el.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' || horizontal) release(); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') release(); });
  document.addEventListener('pointerdown', e => { if (held && !el.contains(e.target)) release(); }, true);
  return { release, get held() { return held; } };
}

/* ── 동작 줄이기·낮은 가로 화면: 핀을 풀고 정지 그림 ── */
const PROCESS = ['c1-cover', 'c1-p3', 'c1-p45', 'c2-p2', 'c2-p3', 'c2-p45', 'c3-p2', 'c3-p3', 'c3-p45', 'gap1', 'gap2', 'gap3', 'fold'];
function renderStill(S, p, w) {
  const h = Math.round(w * 0.64), cv = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); cv.__ctx = ctx;
  const save = { W: E.W, H: E.H, fx: E.fx, still: E.still }; E.W = w; E.H = h; E.fx = { smear: 0, jitter: 0, ghosts: 0, curl: 0 }; E.still = true;
  try {
    const sc = S.sc, fit = S.fit || 'cover', cams = typeof sc.cams === 'function' ? sc.cams(E) : sc.cams;
    const cam = camAt(cams, p);
    const vf = layerView('far', cam, w, h, 0, fit); drawFar(ctx, vf); if (sc.drawFar) sc.drawFar(ctx, vf, p, S);
    const v = View(cam, w, h, 0, fit); S.vMid = v;
    if (!sc.noSpread) drawSpread(ctx, v, S, p);
    if (sc.draw) sc.draw('mid', ctx, v, p, S);
    if (sc.draw) sc.draw('near', ctx, v, p, S);
  } catch (e) { console.error('still', S.id, e); }
  E.W = save.W; E.H = save.H; E.fx = save.fx; E.still = save.still;
  return cv.toDataURL('image/png');
}
function goStatic() {
  if (E.staticMode) return;
  E.staticMode = true; document.documentElement.classList.add('static');
  const w = Math.min(680, Math.max(300, E.W - 48)), h = Math.round(w * 0.64);
  /* 정지 그림은 화면 가까이 온 구간만 그림(한꺼번에 일흔여덟 장을 안 그림) */
  const paint = box => { const S = box.__S; [...box.querySelectorAll('img')].forEach((im, k) => { im.src = renderStill(S, S.stillPs[k], S.stillW); }); S.stillDone = true; };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); paint(e.target); } }), { rootMargin: '120% 0px 120% 0px' }) : null;
  E.secs.forEach(S => {
    const box = mk('div', 'stills', null, S.fr); box.__S = S;
    let ps = [1];
    if (PROCESS.includes(S.id)) ps = S.sc.stills || [0, 0.25, 0.5, 0.75, 1];
    S.stillPs = ps; S.stillBox = box; S.stillW = w;
    ps.forEach(p => { const f = mk('figure', 'still', null, box); const im = mk('img', null, null, f); im.width = w; im.height = h; im.alt = `${S.sc.issueName || ''} ${S.sc.no} ${S.sc.title}, p=${p}: ${S.sc.alt ? S.sc.alt(p, S) : ''}`; mk('figcaption', null, S.sc.stillCap ? S.sc.stillCap(p) : `p = ${p}`, f); });
    if (io) io.observe(box); else paint(box);
    if (S.sc.dom) S.sc.dom(1, S, 1);
    S.labsEl.querySelectorAll('.lab').forEach(l => { if (!l.classList.contains('hand')) { l.hidden = false; l.style.transform = ''; } });
    if (S.gn) { S.gn.classList.add('full'); S.gn.classList.remove('off'); }
    S.alt.textContent = S.sc.alt ? S.sc.alt(1, S) : '';
  });
}
E.restill = S => { if (!E.staticMode || !S.stillBox || !S.stillDone) return; clearTimeout(S.rsT); S.rsT = setTimeout(() => { [...S.stillBox.querySelectorAll('img')].forEach((im, k) => { im.src = renderStill(S, S.stillPs[k], S.stillW); }); }, 120); };
/* 독자 손대기 알림: 다시 그리고(정지 모드면 정지 그림도) */
function touched(S) { E.dirty = true; E.restill(S); }
