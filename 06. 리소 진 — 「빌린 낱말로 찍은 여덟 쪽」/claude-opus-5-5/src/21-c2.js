/* ───────── 21-c2: 2호 · 각주 다는 호 (6쪽 · 7쪽 · 뒤표지) ───────── */
'use strict';

/* ════════ 2호 6쪽 「지난 호 안내」 ════════ */
SC((() => {
  const C5 = CELL(5), RACK = V.rack, SIB = V.siblings;
  const PER = (C5.num || RACK.length) > 20 ? 5 : 1, NSH = Math.ceil((C5.num || RACK.length) / PER);
  const PX0 = -940, PW = 600, SY = s => -560 + s * 150, SH = 128;
  const ps = s => (s < NSH - 1 ? 0.08 + s * (0.33 / Math.max(1, NSH - 2)) : 0.97);
  const PREV = RACK.findIndex(r => r.prev);
  const shelfOf = s => RACK.slice(s * PER, s * PER + PER);
  const st = { b: 0.72 };
  function shelfY(s, cp, S) {
    if (E.pimg || E.printing) return SY(s);
    const a = ps(s), t = inv(a - 0.06, a, cp);
    if (cp < a) return t <= 0 ? null : lerp(-700, SY(s), ease(t));
    return SY(s) + (confirm(S, s, cp) - 1) * 40;
  }
  const down = cp => { let n = 0; for (let s = 0; s < NSH; s++) if (cp >= ps(s)) n++; return n; };
  function cover(ctx, v, r, x, y, w, h, small) {
    sheet(ctx, v, x, y, w, h, 0.8);
    const fs = small ? 12 : 17;
    wtext(ctx, v, fitW(r.name, fs, F_BODY, w - 16), x + 8, y + (small ? 24 : 30), fs, F_BODY, BLUE, 'left', '700');
    wtext(ctx, v, r.date || '공개일 모름', x + 8, y + (small ? 46 : 60), small ? 11 : 14, F_MONO, BLUE);
    wtext(ctx, v, `각주 ${(r.fn || []).join(',')}`, x + 8, y + (small ? 64 : 84), small ? 10 : 12, F_MONO, BLUE);
    if (r.self) wtext(ctx, v, '마르는 중 · 이번 호', x + 8, y + h - 10, 12, F_MONO, BLUE);
    else if (r.prev) wtext(ctx, v, '지난 호', x + 8, y + h - 10, 12, F_MONO, BLUE);
  }
  function mesh(ctx, v, x, y, w, h) {
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.6, v.L(1.2)); ctx.beginPath();
    for (let xx = x; xx <= x + w + 0.1; xx += 18) { ctx.moveTo(v.X(xx), v.Y(y)); ctx.lineTo(v.X(xx), v.Y(y + h)); }
    ctx.stroke();
    wline(ctx, v, [x - 6, y, x + w + 6, y], Math.max(1, v.L(3.2)), BLUE);
    wline(ctx, v, [x - 6, y + h, x + w + 6, y + h], Math.max(1, v.L(3.2)), BLUE);
  }
  function rack(ctx, v, p, S) {
    wline(ctx, v, [PX0, -660, PX0, 640], Math.max(1, v.L(5)), BLUE);
    wline(ctx, v, [PX0 + PW + 20, -660, PX0 + PW + 20, 640], Math.max(1, v.L(5)), BLUE);
    wline(ctx, v, [PX0 - 10, -660, PX0 + PW + 30, -660], Math.max(1, v.L(4)), BLUE);
    for (let s = 0; s < NSH; s++) {
      const y = shelfY(s, p, S);
      if (y == null) { wline(ctx, v, [PX0 + 4, -652 + s * 3, PX0 + PW + 16, -652 + s * 3], 0.6, BLUE); continue; }
      const items = shelfOf(s);
      if (items.length) {
        items.forEach((r, k) => cover(ctx, v, r, PX0 + 24 + k * 112, y + 8, PER > 1 ? 104 : 220, SH - 16, PER > 1));
      } else wrect(ctx, v, PX0 + 24, y + 8, 220, SH - 16, BLUE, 1, [4, 4]);
      mesh(ctx, v, PX0 + 10, y, PW, SH);
    }
    /* 옆 고리의 자매지 */
    if (SIB.length && (p >= 0.45 || E.pimg || E.printing)) {
      const hx = -300, hy = -340;
      wline(ctx, v, [hx - 10, hy, -40, hy], Math.max(1, v.L(2)), BLUE);
      wtext(ctx, v, '자매지 · 항목 4', hx, hy - 16, 13, F_MONO, BLUE);
      SIB.forEach((r, k) => { const x = hx + k * 128; cover(ctx, v, r, x, hy + 18, 116, 120, true); wrect(ctx, v, x + 48, hy - 8, 18, 34, BLUE, 1); });
    }
    wtext(ctx, v, `칸 5 같은 계열 ${C5.num}권${fnMark(C5.fn)}`, PX0, 668 - 50, 15, F_MONO, BLUE);
    wtext(ctx, v, `선반 ${NSH}칸 · 한 칸 = ${PER}권`, PX0, 668 - 30, 15, F_MONO, BLUE);
  }
  const covC = s => [PX0 + 24 + 110, SY(s) + 8 + (SH - 16) / 2];
  let K = null;
  return {
    id: 'c2-p6', ...I2, no: '6쪽', title: '지난 호 안내', sub: '계열과 세대', kind: 'pin', len: [250, 195], gut: ['p6', 'p7'],
    pn: '6', th: Array.from({ length: NSH }, (_, s) => [ps(s), 4]),
    gnum: { text: String(C5.num), unit: `권${fnSup(C5.fn)}`, kind: '조사', cap: '칸 5 · 내려온 선반 칸 수', at: 'r', ink: p => down(p) / NSH, show: p => p < 0.44 || p > 0.9 },
    cams: e => {
      const b = st.b = baseOf(e), s6 = PREV >= 0 ? Math.floor(PREV / PER) : NSH - 2, [cx, cy] = covC(s6);
      const zc = 0.92 * Math.min(e.W / (220 * b), e.H / ((SH - 16) * b)), zg = Math.min((0.5 * e.H) / (14 * b), (0.8 * e.W) / (84 * b));
      return [[0, 4000, -3000, zRoom(e)], [0.25, -630, -40, e.phone ? zOne(e) * 0.9 : ZN.press], [0.5, cx, cy, zc], [0.75, PX0 + 74, SY(s6) + 63, zg], [1, -500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'c5', `같은 계열 ${RN(String(C5.num), C5.fn)}권 · 선반 한 칸 = ${XN(String(PER))}권`);
      lab(S, 'd14', LL(DN(String(DER.d14), '칸 1 − 칸 4', '일'), '<i>지난 호에서 이번 호까지</i>'));
      lab(S, 'r611', LL(DN(String(DER.r611), '칸 6 ÷ 칸 11', '배'), '<i>작업대 넓이끼리</i>'));
      const C11 = CELL(11);
      const rows = RACK.map((r, i) => {
        const s = Math.floor(i / PER), [cx, cy] = covC(s);
        return { rect: [PX0 + 10, SY(s), PW, SH], label: esc(r.name), html: `<p>공개일 ${r.date ? T('fn', esc(r.date), r.fn) : `${UNK('목록에만 있고 공개일 문서는 못 찾음')} · 각주 ${fnSup(r.fn)}`}${r.self ? ' · 이번 호' : r.prev ? ' · 지난 호(직전 세대)' : ''}</p><p>${r.prev ? `칸 11 지난 호 제원 ${T('fn', esc(C11.show), C11.fn)}` : r.self ? `작업대 ${T('fn', esc(CELL(6).show), CELL(6).fn)} · 정가 ${T('fn', esc(CELL(8).show + ' / ' + CELL(9).show), CELL(8).fn)}` : '이 호의 제원은 오늘 안 찾아봄'}</p>`, cx, cy };
      }).concat(SIB.map((r, k) => ({ rect: [-300 + k * 128, -322, 116, 120], label: `${esc(r.name)} · 자매지`, html: `<p>공개일 ${T('fn', esc(r.date), r.fn)} · 같은 세대의 다른 계열</p>` })));
      K = rowKit(S, 'sh', rows, '건조대 선반과 자매지');
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      rack(ctx, v, p, S);
      printLines(ctx, v, side, S, [`칸 1 − 칸 4 = ${DER.d14}일 · 칸 6 ÷ 칸 11 = ${DER.r611}배`]);
    },
    draw(L, ctx, v, cp) {
      if (L === 'mid') { if (v.z < 0.25) drawRoom(ctx, v, { rackOpen: cp > 0.12 }); return; }
      /* 근경: 철망 한 가닥이 1.7배로 스침 */
      if (v.z > 3 && cp > 0.55 && cp < 0.95) {
        const s6 = PREV >= 0 ? Math.floor(PREV / PER) : NSH - 2, k = v.k * 1.7, cam = v.cam;
        const vn = subView(v, k, v.W / 2 - cam.x * k, v.top + v.H / 2 - cam.y * k, v.z * 1.7);
        wline(ctx, vn, [PX0 + 40, SY(s6) + 20, PX0 + 200, SY(s6) + 118], Math.max(2, vn.L(2.6)), BLUE);
      }
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6 && v.z > 0.3;
      placeLab(S, 'c5', PX0, -660, spread && cp > 0.2, 0, -40);
      placeLab(S, 'd14', -300, 200, spread && cp > 0.5, 0, 0);
      placeLab(S, 'r611', -300, 250, spread && cp > 0.5, 0, 0);
      rowPlace(S, K, spread && cp > 0.45);
    },
    alt: cp => cp < 0.12 ? '작업실 벽에 접힌 건조대' : cp < 0.38 ? '선반이 위에서부터 하나씩 내려와 걸린다' : cp < 0.62 ? '지난 호 표지 한 권이 화면을 채운다. 이름, 공개일, 각주 번호뿐' : cp < 0.88 ? '철망 사이로 본 공개일과 각주 번호, 철사 한 가닥이 앞을 스친다' : '다 내려온 건조대. 맨 아래 칸엔 마르는 중인 이번 호'
  };
})());

/* ════════ 2호 7쪽 「참고 문헌」 (흐름) ════════ */
SC((() => {
  const AD = SRC.adopted.slice().sort((a, b) => a.fn - b.fn), A = AD.filter(s => s.grade <= 2), B = AD.filter(s => s.grade >= 3);
  const BY = 604, LH = 44, AX = 50, BX = 640, FS = 13, GOAL = 6;
  const pos = s => { const inA = s.grade <= 2, k = (inA ? A : B).indexOf(s); return [inA ? AX : BX, BY - k * LH, inA ? 560 : 320]; };
  const tOf = i => ((i + 1) / AD.length) * 0.6;
  const head = s => `${s.fn} ${trunc(s.title, 30)} · ${trunc(s.publisher, 18)}`;
  const tail = s => `${s.grade}등급 · ${ACC}`;
  const USES = {};
  const st = { b: 0.72 };
  function piles(ctx, v, p, S) {
    const all = E.pimg || E.printing, nA = all ? A.length : A.filter(s => p >= tOf(AD.indexOf(s))).length;
    /* 0부터 세운 높이 눈금(더미를 따라 자람)과 여섯 건 목표선 */
    const top = Math.max(1, nA);
    wline(ctx, v, [24, BY + 14, 24, BY + 14 - top * LH], 0.8, BLUE);
    for (let k = 0; k <= top; k++) { const y = BY + 14 - k * LH; wline(ctx, v, [18, y, 24, y], 0.7, BLUE); if (k % 6 === 0 || k === top) wtext(ctx, v, String(k), 14, y + 4, 11, F_MONO, BLUE, 'right'); }
    if (all || p > 0.03) {
      const gy = BY + 14 - GOAL * LH;
      wline(ctx, v, [24, gy, 980, gy], 0.8, PINK, [6, 4]);
      wtext(ctx, v, `목표선 ${GOAL}건`, 980, gy - 6, 12, F_MONO, BLUE, 'right');
    }
    wtext(ctx, v, `1·2등급 ${A.length}건`, AX, BY + 46, 13, F_MONO, BLUE);
    wtext(ctx, v, `3등급 ${B.length}건`, BX, BY + 46, 13, F_MONO, BLUE);
    AD.forEach((s, i) => {
      if (!all && p < tOf(i)) return;
      let [x, y, w] = pos(s);
      if (!all && i === AD.length - 1) y += (confirm(S, 0, p) - 1) * 30;
      if (!v.sees(x - 8, y - 30, x + w + 2, y + 10)) return;
      sheet(ctx, v, x - 8, y - 30, w + 10, 40, 0.5);
      const tw = textW(tail(s), FS, F_MONO);
      wtext(ctx, v, fitW(head(s), FS, F_MONO, w - 18 - tw), x, y - 4, FS, F_MONO, BLUE);
      wtext(ctx, v, tail(s), x + w - 6, y - 4, FS, F_MONO, BLUE, 'right');
    });
  }
  function fillUses(root) {
    root.querySelectorAll('.uses[data-fn]').forEach(el => {
      if (el.__done) return; el.__done = 1;
      const used = USES[+el.dataset.fn] || [];
      el.innerHTML = used.length ? '쓰인 자리: ' + used.map(T2 => `<button type="button" class="kb go" data-go="${T2.i}">${T2.sc.issueName || ''} ${T2.sc.no}</button>`).join(' ') : '쓰인 자리: 이 목록과 맨 뒷장';
      el.querySelectorAll('.go').forEach(b => b.addEventListener('click', () => goSec(+b.dataset.go)));
    });
  }
  let K = null;
  return {
    id: 'c2-p7', ...I2, no: '7쪽', title: '참고 문헌', sub: '각주가 닿는 곳', kind: 'flow', len: [175, 140], leaf: 3,
    pn: '7', th: [[0.6, 4]],
    gnum: { text: String(CNT.adopted), unit: '건 채택', kind: '기록', cap: '등급별 두 더미의 줄 높이 · 한 줄 = 한 건', at: 'l', ink: p => inv(0, 0.6, p), show: p => p < 0.35 || p > 0.68 },
    flowHTML: () => `<ol class="biblist sr">${AD.map(s => `<li>${s.fn}. ${esc(s.title)} · ${esc(s.publisher)} · ${s.grade}등급 · 열람 ${ACC}</li>`).join('')}</ol>`,
    cams: e => {
      const b = st.b = baseOf(e), s = AD[Math.min(12, AD.length - 1)], [x, y, w] = pos(s);
      const w2 = textW(tail(s), FS, F_MONO), zg = (0.5 * e.W) / (w2 * b);
      return [[0, 500, 0, zOne(e)], [0.5, x + w - 6 - w2 / 2, y - 8, zg], [1, 500, 0, zOne(e)]];
    },
    init(S) {
      lab(S, 'drop', LL(`버린 문서 ${PN(String(CNT.dropped))}건`, ...(SRC.discarded[0] ? [...wrapL(SRC.discarded[0].title), ...wrapL(SRC.discarded[0].why)].map(esc) : [])), 'wide');
      const c26 = CELL(26);
      lab(S, 'c26', `칸 26 각주 연장 ${RN(String(c26.num), c26.fn)}개 · 건수 한도 ${UNK('문서에서 못 찾음')}`, 'wide');
      lab(S, 'more', LL('주소까지 다 적은 목록은 맨 뒷장', `목표 ${XN(String(GOAL))}건 ${AD.length >= GOAL ? '넘김' : `${GOAL - AD.length}건 모자람`}`), 'wide');
      const rows = AD.map(s => { const [x, y, w] = pos(s); return { rect: [x - 8, y - 30, w + 10, 40], label: `${s.fn}. ${esc(s.title)}`, html: `${srcHTML(s.fn)}<p class="uses" data-fn="${s.fn}">쓰인 자리 찾는 중…</p>` }; });
      K = rowKit(S, 'b', rows, `참고 문헌 ${AD.length}줄`, i => { if (i >= 0) fillUses(S.labs.bD); });
    },
    /* 모든 장면이 라벨을 단 뒤: 문헌마다 쓰인 자리(호와 쪽)를 셈 */
    post(S) {
      AD.forEach(s => { USES[s.fn] = E.secs.filter(T2 => T2 !== S && T2.id !== 'last' && T2.el.querySelector(`a[href="#ref-${s.fn}"]`)); });
      fillUses(S.ui);
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      wline(ctx, v, [50, -560, 400, -560], 0.8, BLUE);
      piles(ctx, v, p, S);
      printLines(ctx, v, side, S, []);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6;
      placeLab(S, 'drop', 50, -560, spread && cp > 0.2, 0, 6);
      placeLab(S, 'c26', 50, -500, spread && cp > 0.3, 0, 6);
      placeLab(S, 'more', BX, BY - 3 * LH, spread && cp > 0.62, 0, 0);
      rowPlace(S, K, spread && cp > 0.62);
    },
    alt: cp => cp < 0.25 ? '각주선 하나뿐인 빈 쪽에 문헌 줄이 한 줄씩 조판된다' : cp < 0.7 ? '한 줄의 등급과 열람일이 크게' : '등급별 두 더미로 쌓인 참고 문헌 전체와 여섯 건 목표선'
  };
})());

/* ════════ 2호 뒤표지 「빈 칸」 (흐름) ════════ */
SC((() => {
  const BL = TXT.blanks, C24 = CELL(24), EMPTY = 28 - CNT.cc, NB = BL.length;
  const box = k => [-940 + (k % 2) * 470, -470 + ((k / 2) | 0) * 300, 420, 190];
  const tOf = k => [0.04 + k * 0.072, 0.04 + k * 0.072 + 0.1];
  const IS24 = 1; /* 파라미터 수 = 칸 24의 안 싣는 숫자 */
  const GAP = 9, DR = 1.5;
  /* 점선 = 잉크 점의 줄. f만큼 둘레를 돎(왼쪽 위에서 시작해 시계 방향). 크게 보면 점 하나가 섬유에 번진 잉크 */
  function dotted(ctx, v, b, f, sc = 1) {
    if (f <= 0) return;
    let [x, y, w, h] = b;
    if (sc !== 1) { const cx = x + w / 2, cy = y + h / 2; w *= sc; h *= sc; x = cx - w / 2; y = cy - h / 2; }
    const per = 2 * (w + h), n = Math.floor((per * f) / GAP), rpx = v.L(DR);
    if (!v.sees(x - 4, y - 4, x + w + 4, y + h + 4)) return;
    ctx.fillStyle = BLUE;
    for (let i = 0; i <= n; i++) {
      let d = i * GAP, px, py;
      if (d < w) { px = x + d; py = y; } else if ((d -= w) < h) { px = x + w; py = y + d; } else if ((d -= h) < w) { px = x + w - d; py = y + h; } else { d -= w; px = x; py = y + h - d; }
      if (!v.sees(px - DR * 3, py - DR * 3, px + DR * 3, py + DR * 3)) continue;
      if (rpx > 14) inkDot(ctx, v.X(px), v.Y(py), rpx, BLUE, (b[0] * 7 + b[1] * 3 + i) % 977, 0.2);
      else { ctx.beginPath(); ctx.arc(v.X(px), v.Y(py), Math.max(0.5, rpx), 0, TAU); ctx.fill(); }
    }
  }
  let K = null;
  return {
    id: 'c2-back', ...I2, no: '뒤표지', title: '빈 칸', sub: '찾아봐도 모르는 것', kind: 'flow', len: [155, 130],
    pn: '8', th: [[0.5, 4]],
    gnum: { text: String(C24.num), unit: `개${fnSup(C24.fn)}`, kind: '조사', cap: '칸 24 · 안 싣는 숫자 하나에 점선 칸 하나', at: 'r', ink: p => inv(0.3, 0.5, p), show: p => p < 0.3 || p > 0.66 },
    cams: e => { const b = box(NB - 1); return [[0, -500, 0, zOne(e)], [0.5, b[0], b[1], ZN.dot], [1, -500, 0, zOne(e)]]; },
    init(S) {
      lab(S, 'c24', LL(`칸 24 안 싣는 숫자 ${RN(String(C24.num), C24.fn)}개`, ...wrapL(C24.list.join(' · ')).map(esc)), 'wide');
      lab(S, 'empty', `제원표 빈 칸 ${CN(String(EMPTY))}개`);
      const rows = BL.map(([name, why], k) => ({ rect: box(k), label: esc(name), html: `<p>${UNK(why)} ${esc(why)}</p><p>눌러도 이 칸은 안 채워져.${k === IS24 ? ` 칸 24: ${T('fn', '비공개라고 적힌 문서 확인', C24.fn)}` : ''}</p>` }));
      K = rowKit(S, 'bl', rows, `빈 칸 ${NB}개`);
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noTitle: true })) return;
      const all = E.pimg || E.printing;
      BL.forEach(([name], k) => {
        const b = box(k), [a, z] = tOf(k), f = all ? 1 : inv(a, z, p);
        const snap = !all && k === NB - 1 && p >= 0.5 ? 1 + (1 - confirm(S, 0, p)) * 0.06 : 1;
        if (f > 0) wtext(ctx, v, fitW(name, 15, F_MONO, 420), b[0], b[1] - 14, 15, F_MONO, BLUE);
        dotted(ctx, v, b, f, snap);
        if (k === IS24 && f >= 1) wtext(ctx, v, `칸 24${fnMark(C24.fn)}`, b[0] + b[2] - 10, b[1] + b[3] - 12, 13, F_MONO, BLUE, 'right');
        if (f >= 1) wtext(ctx, v, '모름', b[0] + b[2] / 2, b[1] + b[3] / 2 + 6, 16, F_MONO, BLUE, 'center');
      });
      if (all || p > 0.55) {
        wtext(ctx, v, `제원표 빈 칸 ${EMPTY}개`, -940, 470, 15, F_MONO, BLUE);
        for (let k = 0; k < EMPTY; k++) dotted(ctx, v, [-940 + k * 34, 490, 28, 28], 1);
      }
      printLines(ctx, v, side, S, [`칸 24 안 싣는 숫자 ${C24.num}개 · 제원표 빈 칸 ${EMPTY}개`]);
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2.6, b = box(IS24);
      placeLab(S, 'c24', b[0], b[1] + b[3], spread && cp > 0.52, 0, 8);
      placeLab(S, 'empty', -940, 470, spread && cp > 0.6, 0, 10);
      rowPlace(S, K, spread && cp > 0.55);
    },
    alt: cp => cp < 0.25 ? '휑한 뒤표지에 점선 빈 칸이 하나씩 그어진다' : cp < 0.7 ? '잉크 없는 재생지 섬유가 화면 가득, 마지막 점선의 점 하나가 지나가며 칸이 닫힌다' : '빈 칸 여섯과 이름표 전부. 칸마다 모름'
  };
})());
