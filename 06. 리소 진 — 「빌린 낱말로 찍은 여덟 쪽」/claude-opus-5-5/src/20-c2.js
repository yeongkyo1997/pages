/* ───────── 20-c2: 2호 · 각주 다는 호 (앞표지 · 2쪽 · 3쪽 판권면 · 4-5쪽) ───────── */
'use strict';
const I2 = { issue: 2, issueName: TXT.issues[1] };
const ACC = SRC.accessDate;
const trunc = (s, n) => { const c = [...String(s)]; return c.length > n ? c.slice(0, n - 1).join('') + '…' : String(s); };
/* 세계 폭에 맞춰 자르기 */
function fitW(s, size, fam, maxW) { s = String(s); if (textW(s, size, fam) <= maxW) return s; const c = [...s]; let lo = 1, hi = c.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (textW(c.slice(0, m).join('') + '…', size, fam) <= maxW) lo = m; else hi = m - 1; } return c.slice(0, lo).join('') + '…'; }
const tagWhy = s => ({ 1: '1등급 문서에서 직접 읽음', 2: '2등급 발표문에서 읽음', 3: '3등급 제3자 측정 쪽에서 읽음' }[s.grade] || '연 문서에서 읽음');
const minGrade = fn => Math.min(...(fn || []).map(n => (SRCN(n) || { grade: 9 }).grade));
/* 각주 한 건 펼친 꼴: 문서명, 발행 기관, 등급, 주소, 발행일, 열람일, 꼬리표 사유 */
function srcHTML(n) {
  const s = SRCN(n); if (!s) return '';
  return `<p class="src"><b>${n}</b> ${esc(s.title)} · ${esc(s.publisher)} · ${s.grade}등급 · <a href="${esc(s.url)}" rel="noreferrer">${esc(s.url)}</a> · 발행일: ${esc(s.date)} · 열람 ${PN(ACC)} · 사유: ${esc(tagWhy(s))}</p>`;
}
/* 드럼 색면: 화면을 한쪽부터 통째로 덮었다가 걷힘. 앞머리엔 메시 낀 원통 띠 */
function drumSweep(ctx, v, f, dir, color) {
  if (f <= 0 || f >= 1) return;
  sweep(ctx, v.W, v.top, v.H, f, dir, color);
  const a = f < 0.5 ? 0 : (f - 0.5) * 2, b = f < 0.5 ? f * 2 : 1, edge = f < 0.5 ? b : a;
  const horiz = dir === 'left' || dir === 'right', L = horiz ? v.W : v.H, bw = Math.max(36, Math.min(v.W, v.H) * 0.09);
  let p0 = (dir === 'right' || dir === 'down') ? L * edge : L * (1 - edge);
  if (f < 0.5 && (dir === 'left' || dir === 'up')) p0 -= bw; else if (f >= 0.5 && (dir === 'right' || dir === 'down')) p0 -= bw;
  ctx.save(); ctx.fillStyle = color;
  if (horiz) ctx.fillRect(p0, v.top, bw, v.H); else ctx.fillRect(0, v.top + p0, v.W, bw);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 0.8; ctx.beginPath();
  const n = 14, rot = (E.t * 3) % 1;
  for (let k = 0; k < n; k++) { const t = (k + rot) / n, q = p0 + bw * (0.5 - 0.5 * Math.cos(Math.PI * t)); if (horiz) { ctx.moveTo(q, v.top); ctx.lineTo(q, v.top + v.H); } else { ctx.moveTo(0, v.top + q); ctx.lineTo(v.W, v.top + q); } }
  ctx.stroke(); ctx.restore();
  E.anim = Math.max(E.anim, E.t + 0.05);
}
/* 줄 고르기: 캔버스 줄 묶음 위에 큰 손잡이 하나(44px 넘음). 누른 자리의 줄을 고르거나 ↑↓, Enter. 정지 모드에선 같은 내용을 글 목록으로 */
function rowKit(S, key, rows, title, onSel) {
  const K = { key, rows, sel: -1 };
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  rows.forEach(r => { x0 = Math.min(x0, r.rect[0]); y0 = Math.min(y0, r.rect[1]); x1 = Math.max(x1, r.rect[0] + r.rect[2]); y1 = Math.max(y1, r.rect[1] + r.rect[3]); });
  K.box = [x0, y0, x1 - x0, y1 - y0];
  const hb = hand(S, key, 'rows', `${title}: ${rows.length}줄. 눌러서 고르거나 위아래 화살표, Enter로 펼치고 Esc로 닫기`, '');
  hb.setAttribute('aria-expanded', 'false');
  const det = lab(S, key + 'D', '', 'wide det'); det.setAttribute('aria-live', 'polite');
  const show = i => {
    K.sel = i;
    setH(det, i < 0 ? '' : `<div class="detin"><p class="dh">${rows[i].label}</p>${rows[i].html}<p class="dnav"><button type="button" class="kb" data-d="-1" aria-label="앞 줄">◀</button><button type="button" class="kb" data-d="1" aria-label="다음 줄">▶</button><button type="button" class="kb" data-d="0">닫기</button></p></div>`);
    hb.setAttribute('aria-expanded', i >= 0 ? 'true' : 'false');
    if (onSel) onSel(i, S);
    E.dirty = true; E.anim = Math.max(E.anim, E.t + 0.9);
  };
  det.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d; show(d ? (K.sel + d + rows.length) % rows.length : -1); });
  hb.addEventListener('click', e => {
    const v = S.vMid; if (!v) return;
    if (!e.detail) { show(K.sel < 0 ? 0 : -1); return; }
    const wx = v.wx(e.clientX), wy = v.wy(e.clientY); let best = -1, bd = 1e9;
    rows.forEach((r, i) => { const cx = clamp(wx, r.rect[0], r.rect[0] + r.rect[2]), cy = clamp(wy, r.rect[1], r.rect[1] + r.rect[3]), d = Math.hypot(wx - cx, (wy - cy) * 1.5); if (d < bd) { bd = d; best = i; } });
    show(best === K.sel ? -1 : best);
  });
  hb.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; show(K.sel < 0 ? (d > 0 ? 0 : rows.length - 1) : (K.sel + d + rows.length) % rows.length); }
    else if (e.key === 'Escape' && K.sel >= 0) { e.preventDefault(); show(-1); }
  });
  mk('div', 'slist sl-rows', `<p class="slt">${title}</p><dl>${rows.map(r => `<dt>${r.label}</dt><dd>${r.html}</dd>`).join('')}</dl>`, S.ui);
  K.show = show;
  return K;
}
function rowPlace(S, K, on) {
  const v = S.vMid; if (!v) return;
  const b = K.box, hb = S.labs[K.key];
  placeLab(S, K.key, b[0], b[1], on && !E.staticMode);
  if (!hb.hidden) sizeEl(hb, Math.max(44, v.L(b[2])), Math.max(44, v.L(b[3])));
  const r = K.rows[K.sel], det = S.labs[K.key + 'D'];
  if (r && on) { const up = v.Y(r.rect[1] + r.rect[3]) > v.top + E.H * 0.55; det.classList.toggle('up', up); placeLab(S, K.key + 'D', r.rect[0], up ? r.rect[1] : r.rect[1] + r.rect[3], true, 0, up ? -8 : 8); }
  else placeLab(S, K.key + 'D', 0, 0, false);
}

/* ── 2호 쪽끼리 이어지는 자리 ── */
/* 3쪽 판권면: 열여섯 줄(⑫ 아래 시험 줄 다섯)과 28칸 */
const LINES3 = (() => {
  const out = [];
  V.items.forEach(it => {
    out.push({ kind: 'item', n: it.n, it, fn: it.fn });
    if (it.n === 12) [12, 13].forEach(cn => (CELL(cn).tests || []).forEach(t => out.push({ kind: 'test', t, cell: cn, fn: t.fn })));
  });
  return out;
})();
const LY3 = i => -584 + i * 26;
const CELL3 = n => { const c = (n - 1) % 7, r = ((n - 1) / 7) | 0; return [36 + c * 133, -8 + r * 118, 125, 110]; };
/* 4-5쪽 두 판: 왼쪽 항목 16줄, 오른쪽 칸 28줄(두 단) */
const P45 = {
  item: i => [-960, -528 + i * 70],
  cell: n => { const c = n <= 14 ? 0 : 1, r = (n - 1) % 14; return [30 + c * 490, -540 + r * 80]; }
};
/* 2쪽 조회 원고가 날아가는 길(2쪽 꼬리 0-0.6, 3쪽 머리 0.6-1) */
const FLY = {
  f() {
    const a = E.byId['c2-p2'], b = E.byId['c2-p3']; if (!a || !b) return 0;
    const pb = secPNow(b); if (pb > 0) return pb >= 1 ? 1 : 0.6 + 0.4 * inv(0, 0.08, pb);
    const pa = secPNow(a); return a.turn && pa > a.turn[0] ? 0.6 * inv(a.turn[0], a.turn[1], pa) : 0;
  }
};
const QSHEET = i => [-944 + i * 22.6, 196 + (i % 3) * 4, 70, 99];
const QDEST = (() => {
  const seen = {};
  return QRY.queries.map(q => {
    let r;
    if (q.cells.length) { const n = q.cells[0], k = (seen['c' + n] = (seen['c' + n] || 0) + 1) - 1, c = CELL3(n); r = [c[0] + c[2] - 20 - k * 6, c[1] + 6 + k * 3, 14, 20]; }
    else { const it = (q.items && q.items[0]) || 1, li = LINES3.findIndex(l => l.kind === 'item' && l.n === it), k = (seen['i' + it] = (seen['i' + it] || 0) + 1) - 1; r = [968 - k * 6, LY3(li) - 16, 12, 17]; }
    return r;
  });
})();
function drawFlying(ctx, v, f) {
  if (f <= 0 || f >= 1) return;
  QRY.queries.forEach((q, i) => {
    const a = QSHEET(i), b = QDEST[i], t = ease(clamp((f - i * 0.006) / 0.78));
    if (t <= 0) return;
    const lift = Math.sin(Math.PI * t) * 520;
    const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) - lift, w = lerp(a[2], b[2], t), h = lerp(a[3], b[3], t);
    const rot = (hash2(i, 4, 9) - 0.5) * 0.5 * Math.sin(Math.PI * t);
    ctx.save(); ctx.translate(v.X(x + w / 2), v.Y(y + h / 2)); ctx.rotate(rot); ctx.translate(-v.X(x + w / 2), -v.Y(y + h / 2));
    sheet(ctx, v, x, y, w, h, 0.8);
    if (v.L(w) > 14) for (let k = 0; k < 4; k++) wline(ctx, v, [x + w * 0.12, y + h * (0.2 + k * 0.17), x + w * (0.82 - (k % 2) * 0.2), y + h * (0.2 + k * 0.17)], Math.max(0.5, v.L(1.2)), BLUE);
    ctx.restore();
  });
}

/* ════════ 2호 앞표지 「각주 하나」 ════════ */
SC((() => {
  const words = TXT.zine.split(' '), L1 = words.slice(0, 2).join(' '), L2 = words.slice(2).join(' ');
  const TS = 124, TX = 70, Y1 = -470, Y2 = -326, ROT = -1.6, NS = 720, NX = 540, NY = 520;
  const RX0 = 60, RW = 880, RY = 566, CQ = CNT.cq;
  const grow = cp => inv(0.6, 0.75, cp);
  const supPos = () => [TX + textW(L2, TS, F_DISP) + 10, Y2 - 64];
  function cover(ctx, v, p, S) {
    /* 제목: 블루 판 */
    wtext(ctx, v, L1, TX, Y1, TS, F_DISP, BLUE, 'left', '', ROT);
    wtext(ctx, v, L2, TX, Y2, TS, F_DISP, BLUE, 'left', '', ROT);
    /* 제목 끝 위첨자 하나: 작은 글자라 망점이 뭉개짐 */
    const [sx, sy] = supPos(), sg = wGlyph(CQ ? '1' : '( )', F_MONO, 52, 2.6, 15);
    drawWG(ctx, v, sg, sx, sy, 2.6 * 0.74, BLUE, { smear: E.fx.smear });
    wtext(ctx, v, `${I2.issueName} · ${TXT.issueSub[1]}`, TX, -238, 34, F_BODY, BLUE, 'left', '700');
    if (!CQ) wtext(ctx, v, '각주 없는 호', TX, -186, 34, F_BODY, BLUE, 'left', '700');
    /* 호수 2: 핑크 망점이 차오름 */
    const ink = inv(0.04, 0.25, p);
    if (ink > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; drawWG(ctx, v, wGlyph('2', F_DISP, NS, 9, 75), NX, NY, 4.5 * Math.sqrt(ink) * 1.12, PINK, { jx: E.fx.jitter }); ctx.restore(); }
    /* 각주선: 28칸 눈금, 조회한 칸까지 왼쪽부터 */
    for (let k = 0; k <= 28; k++) { const x = RX0 + (RW * k) / 28; wline(ctx, v, [x, RY - (k % 7 ? 7 : 14), x, RY], 0.6, BLUE); }
    const g = grow(p), xe = RX0 + RW * (CQ / 28) * g;
    if (g > 0) wline(ctx, v, [RX0, RY, xe, RY], Math.max(1, v.L(2.4)), BLUE);
    if (p >= 0.75) { const s = confirm(S, 0, p); wline(ctx, v, [xe, RY + 4, xe, RY - 30 * s], Math.max(1, v.L(3)), BLUE); }
    if (g > 0.98) {
      wtext(ctx, v, `¹ 조사일 ${RD}`, RX0, RY + 40, 19, F_MONO, BLUE);
      wtext(ctx, v, '찾아볼 연장 있음(웹 검색 · 문서 열람)', RX0, RY + 66, 19, F_MONO, BLUE);
      wtext(ctx, v, `조회한 칸 ${CQ} / 28 · 채택 ${CNT.adopted}건`, RX0, RY + 92, 19, F_MONO, BLUE);
    }
  }
  return {
    id: 'c2-cover', ...I2, no: '앞표지', title: '각주 하나', sub: '오늘은 찾아보고 적는다', kind: 'pin', len: [230, 175], leaf: 0,
    pn: '2', isCover: true, th: [[0.75, 5]],
    gnum: { text: `${CQ}/28`, unit: '칸 조회', kind: '기록', cap: '조회한 칸 ÷ 28 · 왼쪽부터 그어지는 각주선', at: 'l', ink: p => inv(0.6, 0.75, p), show: p => p > 0.56 },
    cams: e => {
      const b = baseOf(e), g = wGlyph('2', F_DISP, NS, 9, 75), z2 = (0.7 * e.H) / (g.asc * b);
      const [sx, sy] = supPos(), zs = (0.8 * Math.min(e.W, e.H)) / (40 * b), zr = (0.3 * e.H) / (19 * b);
      return [[0, 500, 0, zOne(e)], [0.25, NX + g.width / 2, NY - g.asc / 2, z2], [0.5, sx + 14, sy - 18, zs], [0.6, RX0 + 60, RY + 20, zr], [0.75, RX0 + RW * (CQ / 28), RY + 20, zr], [1, 500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'rd', `¹ 조사일 ${PN(RD)} <i>제작 기록</i>`);
      lab(S, 'tool', `찾아볼 연장 ${PN('있음')} <i>웹 검색 · 문서 열람</i>`);
      lab(S, 'cq', LL(`조회한 칸 ${PN(String(CQ))} / 28`, `채택 출처 ${PN(String(CNT.adopted))}건`));
      const lg = mk('div', 'lgd', `<p class="lgt">꼬리표 넷 · 눌러서 뜻 보기</p>`, S.ui);
      TXT.legend.forEach(([k, n, d, ex], i) => {
        const b = btn(lg, 'lgb', `<span class="lgs">${k === 'fn' ? T('fn', esc(ex), [1]) : T(k, esc(ex))}</span> 「${n}」`, `꼬리표 「${n}」 뜻 펼치기`);
        const x = mk('p', 'lgx', `${esc(d)}`, lg); x.hidden = true; x.id = `lgx-${i}`; b.setAttribute('aria-controls', x.id); b.setAttribute('aria-expanded', 'false');
        b.addEventListener('click', () => { x.hidden = !x.hidden; b.setAttribute('aria-expanded', x.hidden ? 'false' : 'true'); });
      });
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noTitle: true })) return;
      cover(ctx, v, p, S);
      printLines(ctx, v, side, S, []);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const near = v.z < 30 && cp > 0.55;
      placeLab(S, 'rd', RX0, RY + 40, near && grow(cp) > 0.98, 0, 14);
      placeLab(S, 'tool', RX0 + 440, RY + 40, near && grow(cp) > 0.98 && v.z < 3, 0, 14);
      placeLab(S, 'cq', RX0 + RW * (CQ / 28), RY, near, 8, -48);
    },
    alt: cp => cp < 0.12 ? '접혀 나온 2호 앞표지. 제목 끝에 위첨자 번호 하나' : cp < 0.38 ? '호수 2가 핑크 망점으로 차올라 화면 높이를 거의 채운다' : cp < 0.62 ? '위첨자 번호 하나가 커다랗게. 작은 글자라 망점이 뭉개졌다' : cp < 0.88 ? '각주선이 28칸 눈금 위로 왼쪽부터 그어지고 조사일 줄이 찍힌다' : '2호 앞표지 전체'
  };
})());

/* ════════ 2호 2쪽 「유리에 올린 것만」 ════════ */
SC((() => {
  const Q = QRY.queries, NQ = Q.length, SHOW = Math.min(12, NQ), RS = 22, RCW = 2.2, GX = -950, GY = -560, GW = 900, GH = 690;
  const ry = i => -500 + i * 44, RX = -930;
  const adoptedOf = d => SRC.adopted.find(s => s.doc === d), droppedOf = d => SRC.discarded.find(s => s.doc === d);
  const res = q => { const a = q.docs.filter(adoptedOf).length, b = q.docs.filter(droppedOf).length; return [a, b]; };
  const rowText = i => { const q = Q[i], [a, b] = res(q); return `${q.id} ${trunc(q.q, 24)} → ${q.cells.length ? '칸 ' + q.cells.join('·') : '항목 ' + (q.items || []).join('·')} · 채택 ${a} · 버림 ${b}`; };
  const MEMO = '이 줄을 본 기계는 다음 장을 건너뛸 것', MX = -900, MYY = 92, MS = 30;
  const scanY = cp => lerp(GY, GY + GH, inv(0.04, 0.25, cp));
  const st = { b: 0.72 };
  function glass(ctx, v, p, S) {
    wrect(ctx, v, GX, GY, GW, GH, BLUE, 1.4);
    wrect(ctx, v, GX - 14, GY - 14, GW + 28, GH + 28, BLUE, 0.8);
    const sy = E.pimg || E.printing ? 1e9 : scanY(p);
    for (let i = 0; i < SHOW; i++) {
      const y = ry(i);
      if (y - 18 > sy) { whtPath(ctx, v, BLUE, 15, 3, 0.08, wrectPath(v, RX, y - 16, 700 - (i % 3) * 90, 16)); continue; }
      const g = wGlyph(rowText(i), F_MONO, RS, RCW, 15);
      drawWG(ctx, v, g, RX, y, RCW * 0.46, BLUE, { smear: E.fx.smear });
      if (v.z > 60 && i < 2) holes(ctx, v, g, RX, y);
    }
    if (NQ > SHOW && ry(SHOW) - 18 < sy) wtext(ctx, v, `외 ${NQ - SHOW}건`, RX, ry(SHOW), RS, F_MONO, BLUE);
    /* 여백 메모: 문서 속 지시 같은 문장 자리(만난 적 없음 → 설명용) */
    if (MYY - 30 < sy) {
      wrect(ctx, v, MX - 12, MYY - MS - 10, textW(MEMO, MS, F_BODY) + 24, MS + 24, BLUE, 1, [6, 5]);
      drawWG(ctx, v, wGlyph(MEMO, F_BODY, MS, 1.4, 15), MX, MYY, 0.62, BLUE);
      wtext(ctx, v, '설명용 · 만난 지시 0건 · 찍히기만 함', MX, MYY + 34, 15, F_MONO, BLUE);
    }
    wtext(ctx, v, `칸 27 찾아보기 값 ${CELL(27).show} / 1,000회${fnMark(CELL(27).fn)}`, GX + GW, GY + GH + 34, 16, F_MONO, BLUE, 'right');
  }
  /* 열 헤드가 뚫은 구멍: 각진 테와 그 속으로 지나간 잉크 */
  function holes(ctx, v, g, x, y) {
    const P = g.pts, k = v.k, s = RCW * 0.47 * k, X0 = v.X(x), Y0 = v.Y(y);
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(1, k * 0.06); ctx.beginPath();
    for (let i = 0; i < P.length; i += 2) { const sx = X0 + P[i] * k, sy = Y0 + P[i + 1] * k; if (sx < -s || sx > v.W + s || sy < v.top - s || sy > v.top + v.H + s) continue; const j = (hash2(i, 5, 2) - 0.5) * s * 0.12; ctx.moveTo(sx - s + j, sy - s); ctx.lineTo(sx + s, sy - s - j); ctx.lineTo(sx + s - j, sy + s); ctx.lineTo(sx - s, sy + s + j); ctx.closePath(); }
    ctx.stroke();
  }
  function stack(ctx, v) {
    const f = E.pimg || E.printing ? 0 : FLY.f();
    for (let i = 0; i < NQ; i++) {
      const t = clamp((f - i * 0.006) / 0.78); if (t > 0) continue;
      const [x, y, w, h] = QSHEET(i); sheet(ctx, v, x, y, w, h, 0.8);
      if (v.L(w) > 20) for (let k = 0; k < 4; k++) wline(ctx, v, [x + 8, y + 18 + k * 16, x + w - 12 - (k % 2) * 16, y + 18 + k * 16], 0.8, BLUE);
      if (i % 10 === 9 || i === NQ - 1) { const cx = x + w - 6; wline(ctx, v, [cx, y - 14, cx, y + 26, cx + 10, y + 30, cx + 10, y - 8, cx + 4, y - 12, cx + 4, y + 20], Math.max(1, v.L(2)), BLUE); }
    }
    wtext(ctx, v, `조회 ${NQ}건 = 유리 위 원고 ${NQ}장`, -944, 330, 17, F_MONO, BLUE);
    wtext(ctx, v, '열 장마다 클립', -944, 353, 17, F_MONO, BLUE);
  }
  function bundles(ctx, v) {
    [[CNT.docs, '연 문서'], [CNT.adopted, '채택'], [CNT.dropped, '버림']].forEach(([n, name], b) => {
      const x = -944 + b * 300, y = 372;
      for (let k = 0; k < n; k++) { const hx = x + (k % 9) * 28, hy = y + ((k / 9) | 0) * 28; wrect(ctx, v, hx, hy, 20, 20, BLUE, 0.8); wcirc(ctx, v, hx + 10, hy + 10, 7, BLUE); }
      wtext(ctx, v, `${name} ${n}`, x, y + 118, 17, F_MONO, BLUE);
    });
    wtext(ctx, v, `문서 속 지시 같은 문장 ${CNT.instr}건`, -944, 560, 17, F_MONO, BLUE);
    wtext(ctx, v, '찍혀도 기계는 하던 대로', -944, 583, 17, F_MONO, BLUE);
  }
  let K = null;
  return {
    id: 'c2-p2', ...I2, no: '2쪽', title: '유리에 올린 것만', sub: '무엇을 찾아봤나', kind: 'pin', len: [270, 200], gut: ['p2', 'p3'],
    pn: '2', th: [[0.25, 4]],
    gnum: { text: String(NQ), unit: '건 조회', kind: '기록', cap: '보낸 조회 수 · 유리 위 원고 장수', at: 'r', ink: p => inv(0.04, 0.25, p), show: p => p < 0.4 || p > 0.86 },
    stills: [0, 0.25, 0.5, 0.75, 1],
    stillCap: p => ({ 0: '뚜껑 열린 인쇄기, 유리 위 문서 더미', 0.25: '스캔 바가 맨 아래 장까지', 0.5: '마스터에 뚫린 구멍 하나', 0.75: '여백 메모 자리', 1: '조회 기록 전체와 합계' }[p] || ''),
    cams: e => {
      st.b = baseOf(e);
      const g = wGlyph(rowText(0), F_MONO, RS, RCW, 15), P = g.pts; let hx = 30, hy = -8, bd = 1e9;
      for (let i = 0; i < P.length; i += 2) { const d = Math.abs(P[i] - 40) + Math.abs(P[i + 1] + 8); if (d < bd) { bd = d; hx = P[i]; hy = P[i + 1]; } }
      const zh = (0.6 * Math.min(e.W, e.H)) / (RCW * st.b), zm = (0.5 * e.H) / (MS * st.b);
      return [[0, 0, -3990, zFitW(e, 9200)], [0.25, -500, 0, zOne(e)], [0.5, RX + hx, ry(0) + hy, zh], [0.75, MX + 120, MYY - 12, zm], [1, -500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'tot', LL(`조회 ${PN(String(NQ))}건 · 연 문서 ${PN(String(CNT.docs))}`, `채택 ${PN(String(CNT.adopted))} · 버림 ${PN(String(CNT.dropped))}`), 'wide');
      lab(S, 'instr', LL(`문서 속 지시 같은 문장 ${PN(String(CNT.instr))}건`, '<i>연 문서 원문을 grep하고 눈으로 확인</i>'), 'wide');
      lab(S, 'c27', `칸 27 찾아보기 값 ${RN(CELL(27).show, CELL(27).fn)} / ${XN('1,000')}회`);
      lab(S, 'margin', LL(...TXT.labels.margin.split(': ').map(esc), `${XN('설명용')} · 만난 것 ${PN(String(CNT.instr))}건`), 'wide');
      lab(S, 'hole', LL(`구멍 격자 ${XN('4px')} <i>표본 캔버스 기준</i>`, '구멍 하나로 잉크 한 알'));
      const rows = Q.slice(0, SHOW).map((q, i) => {
        const bt = QRY.batches.find(b => b.queries.includes(q.id));
        const docs = q.docs.map(d => { const a = adoptedOf(d), x = droppedOf(d); return a ? `<li>채택 ${fnSup([a.fn])} ${esc(a.title)} — 쓴 것: ${esc(a.used)}</li>` : x ? `<li>버림 · ${esc(x.title)} — ${esc(x.why)}</li>` : `<li>${esc(d)}</li>`; }).join('');
        return { rect: [RX, ry(i) - 20, 860, 30], label: `${q.id} ${esc(q.q)}`, html: `<p>겨냥한 자리: ${q.cells.length ? '칸 ' + q.cells.join(', ') : '항목 ' + (q.items || []).join(', ')} · 묶음 ${bt ? bt.batch : '—'} · ${bt ? PN(bt.time) : ''}</p>${docs ? `<ul>${docs}</ul>` : '<p>이 조회로 새로 연 문서 없음(앞서 연 문서로 맞춤)</p>'}` };
      });
      K = rowKit(S, 'q', rows, '보낸 조회 열두 줄');
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      glass(ctx, v, p, S); stack(ctx, v); bundles(ctx, v);
      printLines(ctx, v, side, S, [`조회 ${NQ}건 · 채택 ${CNT.adopted} · 버림 ${CNT.dropped}`]);
    },
    draw(L, ctx, v, cp) {
      if (L === 'mid') {
        if (v.z < 0.8) {
          machineSide(ctx, v, -2600, -5400, 5200, { lid: 1, feed: 40, out: 0, drum: 0 });
          const u = 52, x = -2600 + 8 * u, y = -5400 - 2 * u;
          for (let k = 0; k < NQ; k++) { const o = (hash2(k, 1, 7) - 0.5) * 40; wline(ctx, v, [x + 30 + o, y - k * 10, x + 46 * u - 40 + o, y - k * 10], 1, BLUE); }
        }
        if (v.z > 0.18 && v.z < 30) { const sy = scanY(cp); if (sy > GY && sy < GY + GH) { const h = Math.min(E.H * 0.02, Math.max(2, v.L(6))); ctx.fillStyle = PINK; ctx.fillRect(v.X(GX), v.Y(sy) - h / 2, v.L(GW), h); } }
      }
    },
    drawTurn(L, ctx, v, cp, S, tw) { if (L === 'mid') drawFlying(ctx, v, 0.6 * tw); },
    dom(cp, S, p) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6 && v.z > 0.25 && cp < 0.99;
      placeLab(S, 'tot', -944, 560, spread && cp > 0.8, 0, 8);
      placeLab(S, 'instr', -944, 600, spread && cp > 0.85, 0, 8);
      placeLab(S, 'c27', GX + GW - 300, GY + GH + 34, spread && cp > 0.2, 0, 6);
      placeLab(S, 'margin', MX, MYY + 40, v.z > 4 && v.z < 60 && cp > 0.6, 0, 8);
      placeLab(S, 'hole', RX, ry(0), v.z > 60, 0, 60);
      rowPlace(S, K, spread && cp > 0.2);
    },
    alt: cp => cp < 0.12 ? '뚜껑 열린 인쇄기 원고대 유리 위에 문서 더미' : cp < 0.38 ? '유리 밑에서 올려다본 문서. 핑크 스캔 바가 지나간 데까지만 조회 줄이 드러난다' : cp < 0.62 ? '마스터에 열 헤드가 뚫은 구멍 하나와 그 속으로 지나간 잉크' : cp < 0.88 ? '문서 여백 메모 자리. 판에 찍혀도 기계는 하던 대로 돈다' : '조회 기록 전체와 합계'
  };
})());

/* ════════ 2호 3쪽 「판권면」 (세트피스, 수치 절정) ════════ */
SC((() => {
  const ACCS = ACC.slice(5), C24 = CELL(24), LIT = [0.24, 0.46, 0.67];
  const layersAt = (n, p) => LAYERS[n - 1].map((on, k) => on && p >= LIT[k]);
  const queried = new Set(); QRY.queries.forEach(q => q.cells.forEach(c => queried.add(c)));
  const confirmed = n => { const c = CELL(n); return !!(c.fn && c.fn.length); };
  const EMPTY = 28 - CNT.cc;
  const st = { b: 0.72 };
  const lineTxt = l => {
    if (l.kind === 'item') return l.it.cmp;
    const t = l.t; return `${t.name} ${t.value}${t.unit} · ${t.cond} · ${t.by} · ${t.date}`;
  };
  function rowsDraw(ctx, v, p) {
    const inked = p >= LIT[0];
    LINES3.forEach((l, i) => {
      const y = LY3(i);
      if (l.kind === 'item') {
        wtext(ctx, v, String(l.n), 36, y, 13, F_MONO, BLUE);
        wtext(ctx, v, fitW(l.it.name, 15, F_BODY, 170), 64, y, 15, F_BODY, BLUE, 'left', '700');
        if (!inked) { wline(ctx, v, [250, y + 3, 960, y + 3], 0.4, BLUE, [2, 4]); return; }
        const val = fitW(l.it.cmp, 15, F_BODY, 520), w = textW(val, 15, F_BODY);
        wtext(ctx, v, val + ' ' + fnMark(l.fn), 250, y, 15, F_BODY, BLUE);
        if (l.it.plus && l.it.plus.tag === 'mem') { ctx.save(); ctx.globalCompositeOperation = 'multiply'; whtPath(ctx, v, PINK, 75, 2, 0.7, wrectPath(v, 250, y + 2, w, 5)); ctx.restore(); }
        const xe = 250 + w + textW(' ' + fnMark(l.fn), 15, F_BODY) + 6;
        wline(ctx, v, [xe, y - 3, 912, y - 3], Math.max(0.5, v.L(1)), BLUE, [Math.max(1, v.L(1.4)), Math.max(2, v.L(5))]);
        wtext(ctx, v, ACCS, 960, y, 12, F_MONO, BLUE, 'right');
      } else if (inked) {
        wtext(ctx, v, fitW(lineTxt(l), 11.5, F_MONO, 840) + ' ' + fnMark(l.fn), 86, y, 11.5, F_MONO, BLUE);
      }
    });
  }
  function cellsDraw(ctx, v, p) {
    for (let n = 1; n <= 28; n++) {
      const [x, y, w, h] = CELL3(n), c = CELL(n), L = layersAt(n, p);
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      if (L[0]) wht(ctx, v, BLUE, 15, 9, [x + 3, y + 3, x + w - 3, y + h - 3], () => 4.5 * Math.sqrt(0.3));
      if (L[1]) wht(ctx, v, PINK, 75, 9, [x + 3, y + 3, x + w - 3, y + h - 3], () => 4.5 * Math.sqrt(0.42), { jx: E.fx.jitter });
      if (L[2]) wht(ctx, v, BLUE, 45, 9, [x + 3, y + 3, x + w - 3, y + h - 3], () => 4.5 * Math.sqrt(0.24));
      ctx.restore();
      const sure = confirmed(n);
      if (!sure && queried.has(n) && p >= 0.84) wrect(ctx, v, x + 6, y + 6, w - 12, h - 12, BLUE, 1, [4, 4]);
      wrect(ctx, v, x, y, w, h, BLUE, 0.7);
      wtext(ctx, v, `칸 ${n}`, x + 5, y + 15, 11, F_MONO, BLUE);
      wrapLines(c.name, w - 10, 12, F_BODY).slice(0, 2).forEach((s, k) => wtext(ctx, v, s, x + 5, y + 33 + k * 15, 12, F_BODY, BLUE));
      if (L[0] && sure) wrapLines(c.show, w - 10, 14, F_MONO).slice(0, 2).forEach((s, k, a) => wtext(ctx, v, s, x + 5, y + h - 10 - (a.length - 1 - k) * 16, 14, F_MONO, BLUE, 'left', '700'));
    }
  }
  function slips(ctx, v, p) {
    if (p < 0.08 && !(E.pimg || E.printing)) return;
    QDEST.forEach(r => { sheet(ctx, v, r[0], r[1], r[2], r[3], 0.6); if (v.L(r[2]) > 6) wline(ctx, v, [r[0] + 3, r[1] + 6, r[0] + r[2] - 3, r[1] + 6], 0.6, BLUE); });
  }
  function sample(ctx, v) {
    const y = 470;
    ['0겹', '1겹 확인', '2겹 출처 둘 이상', '3겹 1등급'].forEach((s, k) => {
      const x = 36 + k * 230, r = [x, y, 60, 40];
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      if (k >= 1) wht(ctx, v, BLUE, 15, 9, [x, y, x + 60, y + 40], () => 4.5 * Math.sqrt(0.3));
      if (k >= 2) wht(ctx, v, PINK, 75, 9, [x, y, x + 60, y + 40], () => 4.5 * Math.sqrt(0.42));
      if (k >= 3) wht(ctx, v, BLUE, 45, 9, [x, y, x + 60, y + 40], () => 4.5 * Math.sqrt(0.24));
      ctx.restore();
      wrect(ctx, v, r[0], r[1], r[2], r[3], BLUE, 0.7);
      wtext(ctx, v, s, x + 68, y + 26, 13, F_MONO, BLUE);
    });
    wtext(ctx, v, '겹수 견본 · 0-3겹', 36, y - 10, 12, F_MONO, BLUE);
  }
  /* 겹수 지도: 칸이 겹수만큼 포개져 섬 */
  function standMap(ctx, v, cp) {
    const t = inv(0.72, 0.8, cp) * (1 - inv(0.86, 0.9, cp)); if (t <= 0) return;
    for (let n = 1; n <= 28; n++) {
      const [x, y, w, h] = CELL3(n), L = LAYERS[n - 1].reduce((a, b) => a + b, 0), X = v.X(x), Y = v.Y(y), W = v.L(w), H = v.L(h);
      for (let l = 1; l <= L; l++) {
        const dx = l * 4 * t, dy = -l * 7 * t;
        ctx.fillStyle = PAPER; ctx.fillRect(X + dx, Y + dy, W, H);
        if (l === L) { const cl = l === 2 ? PINK : BLUE; htFill(ctx, c => c.rect(X + dx, Y + dy, W, H), cl, l === 2 ? 75 : 15, 3, 0.4, null, X, Y); }
        ctx.strokeStyle = BLUE; ctx.lineWidth = 0.8; ctx.strokeRect(X + dx + 0.5, Y + dy + 0.5, W - 1, H - 1);
      }
    }
  }
  const dotTarget = () => {
    const [x, y, w, h] = CELL3(6), cx = x + w * 0.45, cy = y + h * 0.5, cw = 9, a = 15 * D2R, ca = Math.cos(a), sa = Math.sin(a);
    const u = cx * ca + cy * sa, ww = -cx * sa + cy * ca, i = Math.floor(u / cw), j = Math.floor(ww / cw), U = (i + 0.5) * cw, W = (j + 0.5) * cw;
    return [U * ca - W * sa, U * sa + W * ca];
  };
  let K = null;
  return {
    id: 'c2-p3', ...I2, no: '3쪽', title: '판권면', sub: '내 제원 열여섯 줄과 스물여덟 칸', kind: 'set', len: [460, 350], leaf: null, turnLeaf: 1, turnAt: [0.94, 1],
    pn: '3', th: [[0.24, 4], [0.46, 4], [0.67, 4], [0.84, 8]],
    gnum: { text: `${CNT.cc}/${CNT.cq}`, unit: '칸 확인', kind: '기록', cap: '확인 칸 ÷ 조회 칸 · 칸마다 잉크 겹수', at: 'r', ink: (p, S) => inv(0.72, 0.84, p) * (p >= 0.84 ? confirm(S, 3, p) : 1), show: p => p > 0.7 && p < 0.94 },
    stills: [0, 0.14, 0.3, 0.5, 0.7, 0.8, 1],
    stillCap: p => ({ 0: '작업실 · 조회 원고가 칸으로', 0.14: '열여섯 줄과 괘선뿐인 칸', 0.3: '1도 블루가 지나간 뒤', 0.5: '2도 핑크가 지나간 뒤', 0.7: '3도 블루가 지나간 뒤', 0.8: '겹수 지도', 1: '판권면 완성' }[p] || ''),
    cams: e => {
      const b = st.b = baseOf(e), [dx, dy] = dotTarget(), zd = (0.6 * Math.min(e.W, e.H)) / (9 * 2 * 0.3 * b), i5 = LINES3.findIndex(l => l.kind === 'item' && l.n === 5);
      const zr = Math.min(6, (e.W * 0.96) / (924 * b)), zo = zOne(e);
      return [[0, 0, -1500, zRoom(e)], [0.06, 0, -1500, zRoom(e)], [0.14, 500, 0, zo], [0.22, 500, 0, zo], [0.35, dx, dy, zd], [0.46, 500, 0, zo], [0.57, 498, LY3(i5) - 6, zr], [0.67, 500, 0, zo], [0.78, 500, 0, 0.3], [0.84, 500, 0, 0.3], [0.9, 500, 0, zo], [1, 500, 0, zo]];
    },
    init(S) {
      lab(S, 'c24', LL(`칸 24 안 싣는 숫자 ${RN(String(C24.num), C24.fn)}개`, ...wrapL(C24.list.join(' · ')).map(esc)), 'wide');
      lab(S, 'empty', LL(`종이색 칸 ${CN(String(EMPTY))}개`, '조회했는데 못 찾은 칸은 점선'));
      lab(S, 'lay', LL('1도 확인 · 2도 출처 둘 이상', '3도 1등급 출처', '<i>칸마다 겹수는 각주에서 셈</i>'), 'wide');
      const rows = LINES3.map((l, i) => {
        const fn = l.fn || [], why = fn.length ? fn.map(srcHTML).join('') : `<p>${UNK('출처 없음')}</p>`;
        const label = l.kind === 'item' ? `${l.n} ${esc(l.it.name)}` : `⑫ ${esc(l.t.name)}`;
        const val = l.kind === 'item' ? `<p>${T('fn', esc(l.it.R), fn)}${l.it.plus ? ` · ${T(l.it.plus.tag, esc(l.it.plus.text))}` : ''}</p>` : `<p>${T('fn', esc(`${l.t.name} ${l.t.value}${l.t.unit}`), fn)} · 조건: ${esc(l.t.cond)} · ${esc(l.t.by)} · 발표일 ${esc(l.t.date)}${l.t.scaleNote ? ' · ' + esc(l.t.scaleNote) : ''}</p>`;
        return { rect: [30, LY3(i) - 18, 936, 24], label, html: val + why };
      }).concat(V.cells.map(c => {
        const [x, y, w, h] = CELL3(c.n);
        return { rect: [x, y, w, h], label: `칸 ${c.n} ${esc(c.name)}`, html: `<p>${T('fn', esc(c.show), c.fn)} · ${esc(c.by)}${c.note ? ` · <small>${esc(c.note)}</small>` : ''}</p><p>겹수 ${LAYERS[c.n - 1].reduce((a, b) => a + b, 0)} · 출처 ${(c.fn || []).length}건 · 가장 높은 등급 ${minGrade(c.fn)}</p>${(c.fn || []).map(srcHTML).join('')}` };
      }));
      K = rowKit(S, 'r', rows, '판권면 열여섯 줄과 스물여덟 칸');
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      rowsDraw(ctx, v, p); cellsDraw(ctx, v, p); slips(ctx, v, p); sample(ctx, v);
      wline(ctx, v, [36, 540, 330, 540], 0.8, BLUE);
      if (p >= 0.84) { wtext(ctx, v, `빈 칸 ${EMPTY}개`, 36, 600, 16, F_MONO, BLUE); wtext(ctx, v, `칸 24 안 싣는 숫자 ${C24.num}개${fnMark(C24.fn)}`, 36, 622, 16, F_MONO, BLUE); }
      printLines(ctx, v, side, S, [`확인 ${CNT.cc} / 조회 ${CNT.cq}칸`]);
    },
    draw(L, ctx, v, cp, S) {
      if (L === 'mid') {
        if (v.z < 0.25) drawRoom(ctx, v, {});
        if (cp < 0.08) drawFlying(ctx, v, FLY.f());
        standMap(ctx, v, cp);
      } else {
        drumSweep(ctx, v, inv(0.18, 0.3, cp), 'right', BLUE);
        drumSweep(ctx, v, inv(0.4, 0.52, cp), 'left', PINK);
        drumSweep(ctx, v, inv(0.62, 0.72, cp), 'right', BLUE);
      }
      void S;
    },
    drawTurn(L, ctx, v, cp, S, tw) {
      if (L !== 'near') return;
      /* 잉크 실린 칸이 다음 펼침면의 블루 조사 판 자리로 */
      const t = ease(tw);
      for (let n = 1; n <= 28; n++) {
        const a = CELL3(n), [bx, by] = P45.cell(n), b = [bx - 18, by - 22, 10, 26];
        const r = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
        const X = v.X(r[0]), Y = v.Y(r[1]), W = Math.max(1, v.L(r[2])), H = Math.max(1, v.L(r[3]));
        ctx.fillStyle = PAPER; ctx.fillRect(X, Y, W, H);
        htFill(ctx, c => c.rect(X, Y, W, H), BLUE, 15, 3, 0.55, null, X, Y);
        ctx.strokeStyle = BLUE; ctx.lineWidth = 0.8; ctx.strokeRect(X + 0.5, Y + 0.5, W - 1, H - 1);
      }
      LINES3.forEach((l, i) => {
        if (l.kind !== 'item') return;
        const [bx, by] = P45.item(l.n - 1), a = [250, LY3(i) - 14, 300, 16], b = [bx - 18, by - 22, 10, 26];
        const X = v.X(lerp(a[0], b[0], t)), Y = v.Y(lerp(a[1], b[1], t)), W = Math.max(1, v.L(lerp(a[2], b[2], t))), H = Math.max(1, v.L(lerp(a[3], b[3], t)));
        htFill(ctx, c => c.rect(X, Y, W, H), BLUE, 15, 3, 0.55, null, X, Y);
      });
    },
    dom(cp, S, p) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6 && v.z > 0.25 && !(S.turn && p > S.turn[0]);
      placeLab(S, 'c24', 36, 600, spread && cp > 0.84, 0, 8);
      placeLab(S, 'empty', 520, 600, spread && cp > 0.86, 0, 8);
      placeLab(S, 'lay', 36, 470, spread && cp > 0.7, 0, 46);
      rowPlace(S, K, spread && cp > 0.12);
    },
    alt: cp => cp < 0.08 ? '작업실 전경. 앞 쪽 조회 원고들이 판권면 칸 번호대로 날아와 앉는다' : cp < 0.18 ? '열여섯 줄과 괘선뿐인 스물여덟 칸' : cp < 0.3 ? '1도 블루 드럼이 화면을 덮고 지나간다' : cp < 0.4 ? '블루 망점 한 알이 화면 가득' : cp < 0.52 ? '2도 핑크 드럼이 반대쪽에서 덮고 지나간다' : cp < 0.62 ? '⑤ 원고 마감일 한 줄이 화면 폭을 채운다' : cp < 0.72 ? '3도 블루 드럼이 1등급 칸에 한 겹 더' : cp < 0.84 ? '물러나며 칸들이 겹수만큼 포개져 서고, 확인 칸 수가 차오른다' : cp < 0.94 ? '종이색 칸에 점선. 빈 칸 수와 칸 24' : '책장이 넘어가며 잉크 칸이 다음 펼침면의 조사 판 자리로'
  };
})());

/* ════════ 2호 4-5쪽 「판이 안 맞는 면」 (세트피스) ════════ */
SC((() => {
  const D0 = 30, st = { b: 0.72, mode: 'both', openK: -1, openT: -9, closeK: -1, closeT: -9 };
  const has = s => s != null && s !== '';
  const DATE = /\d{4}-\d{2}-\d{2}/;
  const unitOf = s => (/\$/.test(s) ? '$' : /%/.test(s) ? '%' : /토큰/.test(s) ? 'tok' : '');
  const ROWS = (() => {
    const out = [];
    V.items.forEach((it, i) => { const [x, y] = P45.item(i), m = MEM.items[it.n] || {}; out.push({ kind: 'item', n: it.n, name: it.name, M: m.M, note: m.note, R: it.cmp, fn: it.fn, x, y, w: 920, size: 22, ns: 14 }); });
    V.cells.forEach(c => { const [x, y] = P45.cell(c.n), m = MEM.cells[c.n] || {}; out.push({ kind: 'cell', n: c.n, name: c.name, M: m.M, note: m.note, R: c.cmp, fn: c.fn, x, y, w: 460, size: 19, ns: 13 }); });
    out.forEach((r, k) => {
      r.k = k; r.st = has(r.M) && has(r.R) ? (r.M === r.R ? 'same' : 'diff') : has(r.R) ? 'blue' : has(r.M) ? 'pink' : 'none';
      r.e = r.st === 'diff' ? lev(r.M, r.R) / Math.max(chars(r.M), chars(r.R)) : 0;
      r.d = r.st === 'diff' ? 4 + 20 * r.e : 0;
      r.dir = seedDir(r.kind === 'item' ? r.n : 100 + r.n);
      r.g = Math.min(4, Math.floor((k * 5) / 44));
      if (r.st === 'diff') {
        const dm = String(r.M).match(DATE), dr = String(r.R).match(DATE);
        if (dm && dr) { r.days = daysBetween(dm[0], dr[0]); r.diffTxt = `${r.days}일`; }
        else { const a = firstNum(r.M), b = firstNum(r.R); if (a && b && unitOf(r.M) && unitOf(r.M) === unitOf(r.R)) { r.ratio = b / a; r.diffTxt = `${(Math.round(r.ratio * 100) / 100).toString()}배`; } }
      }
    });
    return out;
  })();
  const COUNT = { same: 0, diff: 0, blue: 0, pink: 0, none: 0 }; ROWS.forEach(r => COUNT[r.st]++);
  const maxRow = () => ROWS.filter(r => r.st === 'diff').sort((a, b) => b.d - a.d)[0] || null;
  function fitRow(r) { const mw = r.kind === 'item' ? 860 : 440; if (!r.mT && has(r.M)) r.mT = fitW(r.M, r.size, F_BODY, mw); if (!r.rT && has(r.R)) r.rT = fitW(r.R, r.size, F_BODY, mw); }
  const pinkOn = p => p >= 0.17, blueOn = p => p >= 0.43;
  function offAt(r, S, cp) {
    if (E.pimg || E.printing) return r.d;
    const ps = S && S.sc.th[2 + r.g][0];
    const s = cp < 0.5 ? 0 : cp < ps ? 0 : confirm(S, 2 + r.g, cp);
    return lerp(D0, r.d, s);
  }
  function openAt(r) {
    if (st.openK === r.k) return springStep(E.t - st.openT);
    if (st.closeK === r.k) return 1 - springStep(E.t - st.closeT);
    return 0;
  }
  function rowDraw(ctx, v, r, p, S) {
    fitRow(r);
    const b = st.b, name = r.kind === 'item' ? `${r.n} ${r.name}` : `칸 ${r.n} ${r.name}`;
    wtext(ctx, v, fitW(name, r.ns, F_MONO, r.w * 0.5), r.x, r.y - 28, r.ns, F_MONO, BLUE);
    wline(ctx, v, [r.x, r.y + 14, r.x + r.w, r.y + 14], 0.5, BLUE);
    wrect(ctx, v, r.x - 18, r.y - 22, 10, 26, BLUE);
    const off = offAt(r, S, p) / b, op = openAt(r) * 18, mode = st.mode;
    const ox = r.dir[0] * off, oy = r.dir[1] * off;
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const fine = v.L(1.1) >= 1.25;
    if (pinkOn(p) && has(r.M) && mode !== 'blue') {
      const cw = fine ? 1.5 : 1.1, g = wGlyph(r.mT, F_BODY, r.size, cw, 75);
      drawWG(ctx, v, g, r.x + ox, r.y + oy - op, cw * 0.6, PINK, { jx: E.fx.jitter, smear: E.fx.smear });
      const mx = r.x + ox + textW(r.mT, r.size, F_BODY) + 8;
      if (r.st === 'pink' || mode === 'pink' || !blueOn(p)) { wrect(ctx, v, mx, r.y + oy - op - r.size * 0.7, 40, r.size * 0.8, BLUE, 0.8); wtext(ctx, v, '기억', mx + 20, r.y + oy - op - r.size * 0.12, 12, F_MONO, BLUE, 'center'); }
    }
    if (blueOn(p) && has(r.R) && mode !== 'pink') {
      const cw = 1.1, g = wGlyph(r.rT, F_BODY, r.size, cw, 15);
      drawWG(ctx, v, g, r.x, r.y + op, cw * 0.62, BLUE, { smear: E.fx.smear });
      wtext(ctx, v, fnMark(r.fn), r.x + textW(r.rT, r.size, F_BODY) + 4, r.y + op - r.size * 0.5, 11, F_MONO, BLUE);
    }
    ctx.restore();
    if (!has(r.M) && !has(r.R)) wrect(ctx, v, r.x, r.y - r.size * 0.8, r.w * 0.5, r.size, BLUE, 1, [4, 4]);
    /* 어긋남 n px와 따른 판 */
    if (p >= 0.5 || E.pimg || E.printing) {
      const t = r.st === 'diff' ? `어긋남 ${Math.round(r.d)}px → 조사 판 · ${minGrade(r.fn)}등급` : r.st === 'same' ? '상충 없음 · 0px' : r.st === 'blue' ? '기억 없음 · 조사 판만' : r.st === 'pink' ? '조사 못 함 · 기억 판만' : '둘 다 없음';
      wtext(ctx, v, t, r.x + r.w, r.y - 28, r.ns - 2, F_MONO, BLUE, 'right');
    }
    /* 숫자 칸: 두 값 사이 자 */
    if (r.diffTxt && (p >= 0.58 || E.pimg || E.printing)) ruler(ctx, v, r, p);
  }
  function rulerBox(r) { const w = r.kind === 'item' ? 300 : 210; return [r.x + r.w - w, r.y - 8, w]; }
  function ruler(ctx, v, r, p) {
    const [x, y, w] = rulerBox(r), t = E.pimg || E.printing ? 1 : inv(0.58, 0.64, p);
    wline(ctx, v, [x, y, x + w * t, y], 1, BLUE);
    if (r.ratio != null) {
      const a = firstNum(r.M), b = firstNum(r.R), mx = Math.max(a, b);
      wline(ctx, v, [x + (w * a) / mx * t, y - 10, x + (w * a) / mx * t, y + 4], 2, PINK);
      wline(ctx, v, [x + (w * b) / mx * t, y - 14, x + (w * b) / mx * t, y + 4], 2, BLUE);
      wtext(ctx, v, '0', x, y + 18, 11, F_MONO, BLUE);
    } else {
      const n = Math.floor(Math.abs(r.days) / 30);
      for (let k = 0; k <= n; k++) { const xx = x + Math.min(w, (w * k * 30) / Math.max(30, Math.abs(r.days))) * t; wline(ctx, v, [xx, y - 6, xx, y], 0.7, BLUE); }
      wline(ctx, v, [x, y - 12, x, y + 4], 2, PINK); wline(ctx, v, [x + w * t, y - 12, x + w * t, y + 4], 2, BLUE);
    }
    wtext(ctx, v, (r.ratio != null ? '×' : '') + r.diffTxt, x + w, y + 20, 13, F_MONO, BLUE, 'right', '700');
  }
  function heads(ctx, v, side) {
    const b = st.b;
    (side === 'L' ? [[-960, -600]] : [[30, -608], [520, -608]]).forEach(([x, y]) => {
      wline(ctx, v, [x, y, x + 24 / b, y], 0.8, BLUE);
      [[0, '0'], [4, '4'], [24, '24px']].forEach(([px, s]) => { wline(ctx, v, [x + px / b, y - 6, x + px / b, y + 2], 0.8, BLUE); wtext(ctx, v, s, x + px / b, y - 10, 10, F_MONO, BLUE, 'center'); });
    });
  }
  let K = null, SS = null;
  return {
    id: 'c2-p45', ...I2, no: '4-5쪽', title: '판이 안 맞는 면', sub: '기억과 조사가 다를 때', kind: 'set', len: [500, 385], leaf: null, turnLeaf: 2, turnAt: [0.92, 1],
    pn: '4-5', th: [[0.24, 4], [0.5, 4], [0.515, 6], [0.53, 6], [0.545, 6], [0.56, 6], [0.575, 6]],
    gnum: { text: String(COUNT.diff), unit: '줄 어긋남', kind: '센', cap: `기억 판 ≠ 조사 판 · 맞은 줄 ${COUNT.same}`, at: 'r', ink: p => inv(0.5, 0.58, p), show: p => (p > 0.5 && p < 0.58) || (p > 0.83 && p < 0.92) },
    stills: [0, 0.2, 0.3, 0.45, 0.58, 0.64, 0.74, 0.87],
    stillCap: p => ({ 0: '항목 이름과 괘선뿐', 0.2: '핑크 드럼: 기억 판', 0.3: '핑크로만 찍힌 한 줄', 0.45: '블루 드럼: 조사 판', 0.58: '판 맞추기', 0.64: '숫자 칸의 차이 자', 0.74: '가장 크게 어긋난 글자', 0.87: '맞은 줄과 어긋난 줄' }[p] || ''),
    cams: e => {
      const b = st.b = baseOf(e), zb = zBoth(e);
      ROWS.forEach(r => { r.mT = r.rT = null; fitRow(r); });
      const r4 = ROWS.find(r => r.kind === 'item' && r.n === 4), zg = (0.5 * e.H) / (r4.size * b);
      const rr = ROWS.find(r => r.kind === 'cell' && r.diffTxt) || ROWS.find(r => r.diffTxt) || r4, [rx, ry, rw] = rulerBox(rr), zr = Math.min(12, (e.W * 0.7) / (rw * b));
      const mx = maxRow() || r4, gap = Math.max(4, mx.d) / b, zd = Math.min(400, (0.6 * Math.min(e.W, e.H)) / (gap * b));
      const gx = mx.x + 10 + (mx.dir[0] * gap) / 2, gy = mx.y - mx.size * 0.35 + (mx.dir[1] * gap) / 2;
      return [[0, 0, 0, zb], [0.1, 0, 0, zb], [0.24, 0, 0, zb], [0.3, r4.x + 60, r4.y - 8, zg], [0.36, 0, 0, zb], [0.5, 0, 0, zb], [0.58, 0, 0, zb], [0.62, rx + rw / 2, ry, zr], [0.66, rx + rw / 2, ry, zr], [0.74, gx, gy, zd], [0.82, gx, gy, zd], [0.87, 0, 0, zb], [1, 0, 0, zb]];
    },
    init(S) {
      SS = S;
      lab(S, 'plates', LL(`<b>핑크</b> 기억 판 ${T('mem', '조사 전에 써 둔 원고')}`, '<b>블루</b> 조사 판 <i>오늘 연 문서</i>', '<i>줄을 누르면 두 값과 각주</i>'), 'wide');
      lab(S, 'cnt', LL(`맞은 줄 ${CN(String(COUNT.same))} · 어긋난 줄 ${CN(String(COUNT.diff))}`, `조사 판만 ${CN(String(COUNT.blue))} · 기억 판만 ${CN(String(COUNT.pink))}`, `빈 줄 ${CN(String(COUNT.none))}`), 'wide');
      lab(S, 'ruler', ''); lab(S, 'gap', '');
      const sw = mk('div', 'seps', '<p class="lgt">분판</p>', S.ui); sw.setAttribute('role', 'radiogroup'); sw.setAttribute('aria-label', '분판 스위치');
      [['pink', '핑크 판만'], ['blue', '블루 판만'], ['both', '겹쳐 찍기']].forEach(([m, s]) => {
        const b = btn(sw, 'kb sep', s, s); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', m === 'both' ? 'true' : 'false'); b.dataset.m = m;
        b.addEventListener('click', () => { st.mode = m; sw.querySelectorAll('.sep').forEach(x => x.setAttribute('aria-checked', x.dataset.m === m ? 'true' : 'false')); userTouched(S); });
      });
      const rows = ROWS.map(r => {
        const follow = r.st === 'diff' ? `따름: 조사 판 · ${minGrade(r.fn)}등급 · 열람 ${PN(ACC)}` : r.st === 'same' ? '상충 없음' : r.st === 'blue' ? '기억 판 원고에 없던 줄 · 조사 판만' : r.st === 'pink' ? '조사로 못 찾은 줄 · 기억 판만' : '둘 다 없음';
        return {
          rect: [r.x - 20, r.y - 44, r.w + 20, 60], label: `${r.kind === 'item' ? '항목 ' : '칸 '}${r.n} ${esc(r.name)}`,
          html: `<p>기억 판: ${has(r.M) ? T('mem', esc(r.M)) : UNK('기억 판 원고에 없음')}${r.note ? ` <small>${T('think', esc(r.note))}</small>` : ''}</p><p>조사 판: ${has(r.R) ? T('fn', esc(r.R), r.fn) : UNK('조사로 못 찾음')}</p><p>${follow}${r.st === 'diff' ? ` · 어긋남 ${DN(String(Math.round(r.d)), '4 + 20 × 편집 거리 비율')}px` : ''}${r.diffTxt ? ` · 차이 ${DN(r.diffTxt, r.days != null ? '조사 날짜 − 기억 날짜' : '조사 값 ÷ 기억 값')}` : ''}</p>`
        };
      });
      K = rowKit(S, 'r', rows, '기억 판과 조사 판 마흔네 줄', i => {
        if (st.openK >= 0) { st.closeK = st.openK; st.closeT = E.t; }
        st.openK = i; st.openT = E.t; userTouched(SS);
      });
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      heads(ctx, v, side);
      ROWS.forEach(r => { if ((r.kind === 'item') === (side === 'L')) rowDraw(ctx, v, r, p, S); });
      if (side === 'R' && (p >= 0.82 || E.pimg || E.printing)) { wtext(ctx, v, `맞은 줄 ${COUNT.same} · 어긋난 줄 ${COUNT.diff}`, 30, 600, 18, F_MONO, BLUE); wtext(ctx, v, `조사 판만 ${COUNT.blue}`, 30, 624, 18, F_MONO, BLUE); }
      printLines(ctx, v, side, S, []);
    },
    draw(L, ctx, v, cp) {
      if (L !== 'near') return;
      drumSweep(ctx, v, inv(0.1, 0.24, cp), 'right', PINK);
      drumSweep(ctx, v, inv(0.36, 0.5, cp), 'left', BLUE);
    },
    dom(cp, S, p) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 1.6 && !(S.turn && p > S.turn[0]);
      placeLab(S, 'plates', -960, -650, spread && cp > 0.45, 0, 0);
      placeLab(S, 'cnt', 30, 600, spread && cp > 0.83, 0, 10);
      const rr = ROWS.find(r => r.kind === 'cell' && r.diffTxt) || ROWS.find(r => r.diffTxt);
      if (rr) { const [x, y, w] = rulerBox(rr); setH(S.labs.ruler, LL(`${rr.kind === 'cell' ? '칸' : '항목'} ${rr.n} 기억 ${T('mem', esc(rr.M))}`, `→ 조사 ${T('fn', esc(rr.R), rr.fn)}`, DN(rr.diffTxt, rr.days != null ? '조사 날짜 − 기억 날짜' : '조사 값 ÷ 기억 값'))); placeLab(S, 'ruler', x, y, v.z > 3 && v.z < 30 && cp > 0.58 && cp < 0.7, 0, 34); }
      const mx = maxRow();
      if (mx) { setH(S.labs.gap, LL(`가장 크게 어긋난 줄 · ${mx.kind === 'cell' ? '칸' : '항목'} ${mx.n}`, DN(String(Math.round(mx.d)), '4 + 20 × 편집 거리 비율', 'px'))); placeLab(S, 'gap', mx.x, mx.y, v.z > 20 && cp > 0.66 && cp < 0.84, 0, 40); }
      rowPlace(S, K, spread && cp > 0.45 && cp < 0.92);
      if (st.openK >= 0 && E.t - st.openT < 0.9) E.anim = Math.max(E.anim, E.t + 0.1);
    },
    alt: cp => cp < 0.1 ? '항목 이름과 괘선뿐인 빈 펼침면' : cp < 0.24 ? '핑크 드럼이 왼쪽에서 덮고 지나가며 기억 판을 남긴다' : cp < 0.36 ? '핑크로만 찍힌 값 한 줄. 재생지 위라 흐리다' : cp < 0.5 ? '블루 드럼이 반대쪽에서 덮고 지나가며 조사 판을 얹는다' : cp < 0.58 ? '판 맞추기. 맞는 줄은 보라로 붙고 다른 줄은 어긋난 채 남는다' : cp < 0.66 ? '숫자 칸의 두 값 사이에 자가 그어진다' : cp < 0.82 ? '가장 크게 어긋난 줄의 글자 한 자. 핑크 획과 블루 획 사이가 화면 가득' : cp < 0.92 ? '물러나서 맞은 줄 수와 어긋난 줄 수' : '책장이 넘어간다'
  };
})());
