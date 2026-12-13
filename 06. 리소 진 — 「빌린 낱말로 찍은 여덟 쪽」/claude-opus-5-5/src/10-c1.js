/* ───────── 10-c1: 창간호 · 빚진 호 (앞표지 · 2쪽 · 3쪽) ───────── */
'use strict';
/* ── 장면 공통 연장 ── */
const baseOf = e => Math.max(e.W / 2000, e.H / 1414);
const zBoth = e => (e.phone ? (e.W / (2000 * baseOf(e))) * 0.98 : 1);
const zFitW = (e, w) => (e.W * 0.92) / (w * baseOf(e));
const zRoom = e => (e.phone ? e.W / (27000 * baseOf(e)) : 0.07);
function setH(el, h) { if (el && el.__h !== h) { el.__h = h; el.innerHTML = el.__c ? `<span class="lc">${h}</span>` : h; el.__w = 0; } }
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).replace(/\d/g, d => SUPD[d]);
/* 캔버스에 찍는 사실 옆 각주 표시(진짜 꼬리표는 곁의 DOM 라벨) */
const fnMark = fn => (fn || []).map(sup).join(',');
/* 임의 배율 뷰(루페·엽서 앞면 사진) */
function kView(k, cx, cy, W, H, z, base) {
  const ox = W / 2 - cx * k, oy = H / 2 - cy * k;
  return {
    k, ox, oy, W, H, top: 0, z, cam: { x: cx, y: cy, z }, base,
    X: x => ox + x * k, Y: y => oy + y * k, L: l => l * k, wx: sx => (sx - ox) / k, wy: sy => (sy - oy) / k,
    x0: -ox / k, x1: (W - ox) / k, y0: -oy / k, y1: (H - oy) / k,
    sees(a, b, c, d) { return c >= this.x0 && a <= this.x1 && d >= this.y0 && b <= this.y1; }
  };
}
/* 손잡이 버튼(정지 모드에선 숨김) */
function hand(S, key, cls, label, html) { const b = btn(S.labsEl, 'lab hand ' + cls, html || '', label); b.hidden = true; S.labs[key] = b; return b; }
function sizeEl(el, w, h) { const W = Math.round(w) + 'px', H = Math.round(h) + 'px'; if (el.style.width !== W) el.style.width = W; if (el.style.height !== H) el.style.height = H; }
const FILTER_OK = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
/* 장면 쪽 묶음 */
const I1 = { issue: 1, issueName: TXT.issues[0] };

/* ════════ 창간호 앞표지 「판 맞추기」 (세트피스, 아홉 단계) ════════ */
SC((() => {
  const words = TXT.zine.split(' ');
  const L1 = words.slice(0, 2).join(' '), L2 = words.slice(2).join(' ');
  const MX = -2100, MY = -5200, MW = 5200, U = MW / 100;
  const DRX = MX + 50 * U, DRY = MY + 26 * U, DRR = 13 * U;
  const RR = 260; /* 표지 위를 구르는 드럼의 반지름(세계) */
  const TS = 136, TX = 66, TY1 = -250, TY2 = -64, CW = 2.2;
  const FR = [30, -677, 940, 1354], LW = 1.4;
  const D = DER.d12;
  const st = { user: false, off: [0, 0], b: 0.72, infoDom: false, snapped: false };
  const defPx = [-18, 11];
  const resPx = (() => { const d = seedDir(5), g = 1 + hash2(2, 4, 6); return [d[0] * g, d[1] * g]; })();
  const toW = px => [px[0] / st.b, px[1] / st.b];
  function offAt(p) { if (st.user) return st.off; const a = toW(defPx), r = toW(resPx), t = ss(inv(0.6, 0.76, p)); return [lerp(a[0], r[0], t), lerp(a[1], r[1], t)]; }
  const drumY = p => lerp(-707 - RR + 120, 707 + RR, inv(0.2, 0.3, p));
  const theta = p => (D == null ? (1 - Math.abs(2 * inv(0.2, 0.3, p) - 1)) * 120 : D * 3.6 * inv(0.2, 0.3, p));
  const dialX = () => (E.phone ? 640 : 820);
  const INFO = `이름 ${V.identity.name}${fnMark(ITEM(1).fn)} · 만든 곳 ${V.identity.maker}${fnMark(ITEM(2).fn)} · 원고 마감 ${CELL(2).ym}${fnMark(CELL(2).fn)}`;
  function edgePt() {
    const g = wGlyph(L1, F_DISP, TS, CW, 15, -2); let best = null;
    for (let i = 0; i < g.pts.length; i += 2) { const x = g.pts[i], y = g.pts[i + 1]; if (y > -g.asc * 0.62 && y < -g.asc * 0.38 && (!best || x < best[0])) best = [x, y]; }
    return best ? [TX + best[0], TY1 + best[1]] : [TX + 20, TY1 - 50];
  }
  function gapTarget(e) {
    const o = offAt(1), gx = Math.abs(o[0]), gy = Math.abs(o[1]), vert = gx >= gy;
    const gw = Math.max(0.5 / st.b, vert ? gx : gy);
    const z = clamp((0.55 * Math.min(e.W, e.H)) / (gw * st.b), 110, 420);
    return vert ? { x: FR[0] + o[0] / 2 + LW / 2, y: 0, z, gw, vert } : { x: 500, y: FR[1] + o[1] / 2 + LW / 2, z, gw, vert };
  }
  /* 판의 테두리 맞춤선: 낮은 배율은 선, 높은 배율은 섬유에 번진 잉크 띠 */
  function frameBand(ctx, v, color, ox, oy, seed) {
    const x = FR[0] + ox, y = FR[1] + oy, w = FR[2], h = FR[3];
    if (v.L(LW) < 6) { ctx.strokeStyle = color; ctx.lineWidth = Math.max(0.75, v.L(LW)); ctx.strokeRect(v.X(x + LW / 2), v.Y(y + LW / 2), v.L(w - LW), v.L(h - LW)); return; }
    const c = LW / 4, rf = () => c * 0.74;
    for (const r of [[x, y, x + w, y + LW], [x, y + h - LW, x + w, y + h], [x, y, x + LW, y + h], [x + w - LW, y, x + w, y + h]]) wht(ctx, v, color, color === PINK ? 75 : 15, c, r, rf, { seed });
  }
  function bluePlate(ctx, v, S) {
    frameBand(ctx, v, BLUE, 0, 0, 3);
    drawWG(ctx, v, wGlyph(TXT.issues[0], F_DISP, 72, 1.6, 15, -2), TX, -470, 1.0, BLUE, { smear: E.fx.smear });
    wtext(ctx, v, TXT.issueSub[0], TX + 300, -478, 30, F_BODY, BLUE, 'left', '700');
    drawWG(ctx, v, wGlyph(L1, F_DISP, TS, CW, 15, -2), TX, TY1, CW * 0.6, BLUE, { smear: E.fx.smear });
    drawWG(ctx, v, wGlyph(L2, F_DISP, TS, CW, 15, -2), TX, TY2, CW * 0.6, BLUE, { smear: E.fx.smear });
    if (!(st.infoDom && v === S.vMid && !E.printing)) wtext(ctx, v, INFO, TX, 160, 24, F_BODY, BLUE);
    wline(ctx, v, [TX, 196, 934, 196], 0.8, BLUE);
  }
  function pinkPlate(ctx, v, off) {
    const [ox, oy] = off, dpx = Math.hypot(ox, oy) * st.b;
    const blur = Math.min(dpx * 0.25, 6) * Math.min(2, v.k / st.b);
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    if (FILTER_OK && blur > 0.3 && v.z < 3) ctx.filter = `blur(${blur.toFixed(2)}px)`;
    const jx = E.fx.jitter;
    frameBand(ctx, v, PINK, ox + jx / v.k, oy, 9);
    drawWG(ctx, v, wGlyph(L1, F_DISP, TS, CW, 75, -2), TX + ox, TY1 + oy, CW * 0.72, PINK, { jx });
    drawWG(ctx, v, wGlyph(L2, F_DISP, TS, CW, 75, -2), TX + ox, TY2 + oy, CW * 0.72, PINK, { jx });
    ctx.restore();
  }
  function rollDrum(ctx, v, cp) {
    const y = drumY(cp), th = theta(cp), r = [-260, y - RR, 1260, y + RR];
    ctx.fillStyle = PAPER; ctx.fillRect(v.X(r[0]), v.Y(r[1]), v.L(r[2] - r[0]), v.L(2 * RR));
    drumMesh(ctx, v, r, th, BLUE, 96, 64);
    wline(ctx, v, [r[0], r[1], r[2], r[1]], 1.2, BLUE); wline(ctx, v, [r[0], r[3], r[2], r[3]], 1.2, BLUE);
    /* 테: 10일마다 눈금, 한 바퀴 100일 */
    const dx = dialX(), R = 200;
    wcirc(ctx, v, dx, y, R + 16, PAPER); wcirc(ctx, v, dx, y, R, BLUE, 1.4); wcirc(ctx, v, dx, y, R * 0.18, BLUE, 1);
    for (let d = 0; d < 100; d += 10) { const a = (-90 + d * 3.6 - th) * D2R, l = d === 0 ? 46 : 24; wline(ctx, v, [dx + Math.cos(a) * R, y + Math.sin(a) * R, dx + Math.cos(a) * (R - l), y + Math.sin(a) * (R - l)], d === 0 ? 2 : 1, BLUE); }
    if (D != null) { const a = (-90 + D * 3.6 - th) * D2R; wline(ctx, v, [dx + Math.cos(a) * (R + 10), y + Math.sin(a) * (R + 10), dx + Math.cos(a) * (R - 52), y + Math.sin(a) * (R - 52)], 3, PINK); }
    /* 고정 바늘 */
    wline(ctx, v, [dx - 16, y - R - 40, dx, y - R - 6, dx + 16, y - R - 40, dx - 16, y - R - 40], 1.4, BLUE);
  }
  function snap() { const px = [st.off[0] * st.b, st.off[1] * st.b]; st.snapped = Math.hypot(px[0], px[1]) < 5; if (st.snapped) st.off = toW(resPx); }
  let SS = null;
  function nudge(dx, dy) { const o = offAt(SS && SS.cpPrev >= 0 ? SS.cpPrev : 1); st.user = true; st.off = [o[0] + dx / st.b, o[1] + dy / st.b]; snap(); if (SS) { userTouched(SS); SS.cams = SS.sc.cams(E); } }
  return {
    id: 'c1-cover', ...I1, no: '앞표지', title: '판 맞추기', sub: '나는 누구인가', kind: 'set', len: [460, 350], leaf: null, turnLeaf: 0, turnAt: [0.9, 1],
    pn: '창간', isCover: true, th: [[0.3, 6], [0.53, 4]],
    gnum: { text: D == null ? '—' : String(D), unit: '일', kind: '파생', cap: '칸 1 − 칸 2 · 칸 2는 그달 말일로 셈', at: 'r', ink: p => inv(0.2, 0.3, p), show: p => p >= 0.19 && p < 0.9 },
    stills: [0, 0.25, 0.58, 0.82, 1],
    stillCap: p => ({ 0: '작업실 전경', 0.25: '구르는 블루 드럼', 0.58: '핑크 판이 어긋나 찍힘', 0.82: '끝까지 남는 틈', 1: '다 찍힌 앞표지' }[p] || ''),
    cams: e => {
      st.b = baseOf(e);
      const ep = edgePt(), k14 = st.b * 14, gt = gapTarget(e), gx = ep[0] + (e.W * 0.22) / k14;
      /* 넘김 첫머리: 표지 한 쪽이 화면 폭을 채운 채로 넘어가게(폰은 이미 쪽이 화면을 채움) */
      const zt = e.phone ? 1 : Math.max(1, e.W / (1000 * st.b)), yt = e.phone ? 0 : -150;
      return [
        [0, 0, -4200, zRoom(e)], [0.08, DRX, MY + 1300, zFitW(e, 6200)], [0.15, DRX, DRY, e.phone ? 1.8 : 1.3], [0.18, 500, -2100, 0.42],
        [0.205, 500, 0, 1], [0.3, 500, 0, 1], [0.4, gx, ep[1], 14], [0.46, gx, ep[1], 16], [0.53, 500, 0, 1], [0.76, 500, 0, 1.1],
        [0.8, gt.x, gt.y, gt.z], [0.85, gt.x, gt.y, gt.z * 1.08], [0.9, 500, yt, zt]
      ];
    },
    init(S) {
      SS = S;
      lab(S, 'c19', `벽에 걸린 연장 ${RN(String(CELL(19).num), CELL(19).fn)}개 <i>칸 19</i>`);
      lab(S, 'c2', `원고 마감 ${RN(CELL(2).ym, CELL(2).fn)} <i>칸 2</i>`);
      lab(S, 'c1', `펴낸 날 ${RN(CELL(1).date, CELL(1).fn)} <i>칸 1</i>`);
      lab(S, 'info', LL(`<b>판 정보</b> 이름 ${T('fn', esc(V.identity.name), ITEM(1).fn)}`, `만든 곳 ${T('fn', esc(V.identity.maker), ITEM(2).fn)}`, `원고 마감 ${RN(CELL(2).ym, CELL(2).fn)}`), 'wide');
      lab(S, 'off', '');
      lab(S, 'gap', '');
      const g = hand(S, 'grab', 'grab', '핑크 판: 끌거나 화살표 키로 옮겨 맞추기', '<span class="sr">핑크 판</span>');
      let start = null;
      grabbable(g, {
        onGrab: () => { start = offAt(S.cpPrev >= 0 ? S.cpPrev : 1).slice(); st.user = true; st.off = start.slice(); },
        onMove: (e, dx, dy) => { const k = S.vMid ? S.vMid.k : st.b; st.off = [start[0] + dx / k, start[1] + dy / k]; },
        onDrop: () => { snap(); userTouched(S); S.cams = S.sc.cams(E); }
      });
      g.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!m) return; e.preventDefault(); const s = e.shiftKey ? 5 : 1; nudge(m[0] * s, m[1] * s); });
      const ctl = mk('div', 'ctl', '<span class="ctl-t">핑크 판 옮기기</span>', S.ui);
      [['←', -3, 0, '왼쪽'], ['↑', 0, -3, '위'], ['↓', 0, 3, '아래'], ['→', 3, 0, '오른쪽']].forEach(([s, dx, dy, w]) => btn(ctl, 'kb', s, `핑크 판 ${w}으로 3px`).addEventListener('click', () => nudge(dx, dy)));
      S.ctl = ctl;
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S, { noTitle: true })) return;
      const yCut = p < 0.2 ? -1e9 : p >= 0.3 ? 1e9 : drumY(p);
      if (yCut > -900) {
        ctx.save();
        if (yCut < 900) { ctx.beginPath(); ctx.rect(0, v.top, v.W, Math.max(0, Math.min(v.H, v.Y(yCut) - v.top))); ctx.clip(); }
        bluePlate(ctx, v, S); ctx.restore();
      }
      if (p >= 0.53) pinkPlate(ctx, v, offAt(p));
      ghosts(ctx, (dy) => { if (p >= 0.3) drawWG(ctx, v, wGlyph(L1, F_DISP, TS, CW, 15, -2), TX, TY1 + dy / v.k, CW * 0.18, BLUE); });
      printLines(ctx, v, side, S, []);
    },
    draw(L, ctx, v, cp, S) {
      if (L === 'mid') {
        if (v.z < 0.9) drawRoom(ctx, v, { mx: MX, my: MY, mst: { feed: 60, out: 0, drum: cp * 400, lid: inv(0.05, 0.12, cp), path: cp > 0.04 } });
        if (cp > 0.07 && cp < 0.21 && v.z > 0.4) {
          const r = [DRX - 900, DRY - DRR, DRX + 900, DRY + DRR];
          ctx.fillStyle = PAPER; ctx.fillRect(v.X(r[0]), v.Y(r[1]), v.L(1800), v.L(2 * DRR));
          drumMesh(ctx, v, r, cp * 900, BLUE, 96, 64);
          wline(ctx, v, [r[0], r[1], r[2], r[1]], 1.4, BLUE); wline(ctx, v, [r[0], r[3], r[2], r[3]], 1.4, BLUE);
        }
        if (cp >= 0.19 && cp < 0.305) rollDrum(ctx, v, cp);
      } else if (cp > 0.46 && cp < 0.6) {
        const f = inv(0.46, 0.6, cp);
        sweep(ctx, v.W, v.top, v.H, f, 'down', PINK);
        /* 색면 앞끝: 핑크 드럼의 메시 줄 */
        const a = f < 0.5 ? 0 : (f - 0.5) * 2, b = f < 0.5 ? f * 2 : 1, yE = v.top + v.H * (f < 0.5 ? b : a);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = BLUE; ctx.lineWidth = 1;
        for (let k = 0; k < 7; k++) { const yy = yE + (f < 0.5 ? -1 : 1) * k * k * 2.2; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(v.W, yy); ctx.stroke(); }
        ctx.restore();
      }
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      placeLab(S, 'c19', 3500, -8700, cp < 0.06);
      const roll = cp >= 0.2 && cp < 0.3, y = drumY(clamp(cp, 0.2, 0.3)), th = theta(clamp(cp, 0.2, 0.3)), dx = dialX();
      const a0 = (-90 - th) * D2R, a1 = (-90 + (D || 0) * 3.6 - th) * D2R;
      placeLab(S, 'c2', dx + Math.cos(a0) * 260, y + Math.sin(a0) * 260, roll, -40, -12);
      placeLab(S, 'c1', dx + Math.cos(a1) * 260, y + Math.sin(a1) * 260, roll && D != null, -40, 8);
      const infoOn = cp >= 0.3 && cp < 0.9 && v.z > 0.6 && v.z < 2.2 && (cp < 0.46 || cp > 0.6);
      st.infoDom = infoOn; placeLab(S, 'info', TX, 160, infoOn, 0, -v.L(24) * 0.95);
      const off = offAt(cp), plateOn = cp >= 0.55 && cp < 0.9 && v.z < 3;
      setH(S.labs.off, `핑크 판 어긋남 ${XN(`(${(off[0] * st.b).toFixed(1)}, ${(off[1] * st.b).toFixed(1)})px`)}${st.snapped ? ' · 스냅' : ''}`);
      placeLab(S, 'off', TX + off[0], 300 + off[1], plateOn && cp < 0.76);
      const gt = gapTarget(E), gpx = gt.gw * st.b;
      setH(S.labs.gap, `끝까지 남는 틈 ${XN(gpx.toFixed(1) + 'px')}`);
      placeLab(S, 'gap', gt.x, gt.y, cp >= 0.78 && cp < 0.88, 12, 40);
      const g = S.labs.grab;
      if (plateOn && !E.staticMode) { placeLab(S, 'grab', TX + off[0] - 10, -440 + off[1], true); sizeEl(g, v.L(880), v.L(420)); } else if (!g.hidden) g.hidden = true;
      S.ctl.classList.toggle('on', plateOn || E.staticMode);
    },
    alt: cp => cp < 0.08 ? '작업실 전경. 한가운데 리소 인쇄기, 벽에 연장들, 책상 위 손톱만 한 표지 종이' : cp < 0.2 ? '인쇄기 덮개 안. 블루 드럼의 원통 면이 화면을 채우고 돈다' : cp < 0.3 ? '블루 드럼이 표지 위를 굴러 내려가며 제목을 찍는다. 테의 날짜 눈금이 원고 마감에서 펴낸 날까지 돈다' : cp < 0.36 ? '블루 판이 다 찍히고 드럼이 섰다' : cp < 0.46 ? '제목 한 획의 가장자리. 블루 잉크가 재생지 섬유에 번졌다' : cp < 0.6 ? '핑크 드럼 색면이 화면을 덮었다가 굴러 나간다. 핑크 판이 어긋나 찍혔다' : cp < 0.76 ? '판 맞추는 자리. 핑크 판을 끌어 블루 판에 맞출 수 있다' : cp < 0.9 ? '망점 거리. 두 판 가장자리 사이에 끝까지 남는 틈' : '표지가 넘어가 2쪽이 드러난다'
  };
})());

/* ════════ 창간호 2쪽 「빌린 낱말」 ════════ */
SC((() => {
  const FRG = TXT.frags, C22 = CELL(22), STEP = C22.num;
  const st = { n: 24, ts: 30, fh: 46, pad: 12, home: [], slot: [], bars: [], fr: FRG.map(() => ({ stamped: null, flipped: false })), picked: -1, drag: null, btns: [], stampN: 0 };
  function layout(e) {
    const ph = e.phone; st.n = ph ? 12 : 24; st.ts = ph ? 52 : 30; st.fh = ph ? 96 : 46; st.pad = ph ? 20 : 12;
    const step = ph ? 100 : 46; st.home = []; st.slot = []; st.bars = [];
    for (let i = 0; i < st.n; i++) {
      const w = textW(FRG[i], st.ts, F_BODY) + st.pad * 2, h = st.fh, y = -560 + i * step;
      const x = -940 + hash2(i, 5, 9) * Math.max(0, 880 - w);
      st.home.push([x, y, w, h]);
      if (!ph) st.slot.push([-1730 + (i % 2) * 340, -640 + (i >> 1) * 108, w, h]);
      else { const j = i % 6; st.slot.push([-985 + (j % 2) * 500, (i < 6 ? -1130 : 745) + (j >> 1) * 132, w, h]); }
      /* 가짜 글줄(가상의 원고): 조각 자리만 비우고 낱말 막대 */
      const by = y + h * 0.42, bh = st.ts * 0.3; let bx = -940; const R = rng(i * 31 + 7);
      while (bx < -60) { const bw = 30 + R() * 110; const a = bx, b = Math.min(-60, bx + bw); if (b <= x - 10 || a >= x + w + 10) st.bars.push([a, by, b - a, bh]); bx += bw + 16; }
    }
  }
  const nStamped = () => st.fr.slice(0, st.n).filter(f => f.stamped).length;
  function posAt(i, cp) {
    const h = st.home[i], s = st.slot[i];
    if (cp < 0.5) return [h[0], h[1], 0];
    const s0 = 0.52 + (i / st.n) * 0.1, t = ease(inv(s0, s0 + 0.14, cp));
    return [lerp(h[0], s[0], t), lerp(h[1], s[1], t), t];
  }
  /* 조각 종이 한 장. ink만이면 종이 없이 잉크만(쪽에 찍을 때) */
  function slip(ctx, v, i, x, y, opt = {}) {
    const w = st.home[i][2], h = st.home[i][3], lift = opt.lift || 0, s = 1 + 0.05 * lift;
    const X0 = x + (w - w * s) / 2, Y0 = y + (h - h * s) / 2 - 6 * lift, W = w * s, Hh = h * s;
    if (!v.sees(X0 - 10, Y0 - 10, X0 + W + 10, Y0 + Hh + 10)) return;
    if (!opt.ink) sheet(ctx, v, X0, Y0, W, Hh, 0);
    if (st.fr[i].flipped && !opt.ink) {
      wrect(ctx, v, X0 + st.pad * 0.6, Y0 + Hh * 0.16, st.ts * 1.6, Hh * 0.34, BLUE, 1);
      wtext(ctx, v, '기억', X0 + st.pad * 0.6 + st.ts * 0.18, Y0 + Hh * 0.42, st.ts * 0.5, F_MONO, BLUE);
      const ls = wrapLines(TXT.fragBack, W - st.pad * 1.4, st.ts * 0.36, F_BODY);
      ls.slice(0, 2).forEach((l, k) => wtext(ctx, v, l, X0 + st.pad * 0.6, Y0 + Hh * (0.68 + k * 0.22), st.ts * 0.36, F_BODY, BLUE));
      whtPath(ctx, v, PINK, 75, 2.2, 0.55, wrectPath(v, X0 + st.pad * 0.6, Y0 + Hh * 0.72, Math.min(W - st.pad, textW(ls[0] || '', st.ts * 0.36, F_BODY)), Hh * 0.05));
    } else {
      whtPath(ctx, v, PINK, 75, 3, 0.22, wrectPath(v, X0, Y0, W, Hh));
      wtext(ctx, v, FRG[i], X0 + st.pad * s, Y0 + Hh * 0.7, st.ts * s, F_BODY, BLUE);
    }
    if (opt.ink) return;
    const cut = opt.cut;
    wrect(ctx, v, X0, Y0, W, Hh, BLUE, opt.hi ? 2.2 : 0.8, cut ? null : [5, 4]);
    /* 칸 22: 둘레 칼선에 글자 2.5개 폭마다 칼집 */
    if (STEP) {
      const sp = STEP * st.ts * s, P = 2 * (W + Hh), nl = Hh * 0.22;
      ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.6, v.L(1)); ctx.beginPath();
      for (let d = sp; d < P; d += sp) {
        let px, py, nx, ny;
        if (d < W) { px = X0 + d; py = Y0; nx = 0; ny = 1; } else if (d < W + Hh) { px = X0 + W; py = Y0 + d - W; nx = -1; ny = 0; } else if (d < 2 * W + Hh) { px = X0 + W - (d - W - Hh); py = Y0 + Hh; nx = 0; ny = -1; } else { px = X0; py = Y0 + Hh - (d - 2 * W - Hh); nx = 1; ny = 0; }
        ctx.moveTo(v.X(px), v.Y(py)); ctx.lineTo(v.X(px + nx * nl), v.Y(py + ny * nl));
      }
      ctx.stroke();
    }
  }
  function blade(ctx, v, cp) {
    const y0 = st.home[0][1];
    if (cp >= 0.62) return;
    const y = cp < 0.25 ? lerp(y0 - 1900, y0, ease(cp / 0.25)) : cp < 0.5 ? y0 : lerp(y0, y0 - 1900, ease(inv(0.5, 0.62, cp)));
    const x0 = -2000, x1 = 700;
    if (v.Y(y) < v.top) return;
    ctx.fillStyle = PAPER; ctx.fillRect(v.X(x0), v.Y(y - 3000), v.L(x1 - x0), v.L(3000));
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    whtPath(ctx, v, BLUE, 15, 7, 0.38, wrectPath(v, x0, y - 3000, x1 - x0, 3000 - 46));
    whtPath(ctx, v, BLUE, 15, 2.6, 0.95, wrectPath(v, x0, y - 46, x1 - x0, 46));
    ctx.restore();
    wline(ctx, v, [x0, y, x1, y], Math.max(1, v.L(0.9)), BLUE);
    wline(ctx, v, [x0, y - 46, x1, y - 46], Math.max(0.6, v.L(0.4)), BLUE);
  }
  /* 「망점」: 칼날이 끊은 섬유 단면 */
  function cutFibers(ctx, v, cp) {
    if (v.z < 30) return;
    const y0 = st.home[0][1], x0 = st.home[0][0], R = rng(77);
    ctx.strokeStyle = BLUE; ctx.lineCap = 'round';
    for (let k = 0; k < 28; k++) {
      const x = x0 + R() * 70 - 15, len = 3 + R() * 7, w = 0.16 + R() * 0.3, bend = (R() - 0.5) * 3, gap = cp >= 0.5 ? 0.25 + R() * 0.6 : 0, up = R() < 0.5;
      ctx.lineWidth = Math.max(1, v.L(w));
      for (const sgn of up ? [1, -1] : [1]) {
        const ya = y0 + sgn * gap, yb = ya + sgn * len;
        ctx.beginPath(); ctx.moveTo(v.X(x), v.Y(ya)); ctx.quadraticCurveTo(v.X(x + bend), v.Y((ya + yb) / 2), v.X(x + bend * 0.4), v.Y(yb)); ctx.stroke();
        if (gap) { ctx.lineWidth = Math.max(0.8, v.L(w * 0.45)); ctx.beginPath(); ctx.moveTo(v.X(x), v.Y(ya)); ctx.lineTo(v.X(x - 0.35), v.Y(ya - sgn * 0.5)); ctx.moveTo(v.X(x), v.Y(ya)); ctx.lineTo(v.X(x + 0.3), v.Y(ya - sgn * 0.45)); ctx.stroke(); ctx.lineWidth = Math.max(1, v.L(w)); }
      }
    }
  }
  let SS = null;
  const onPage = (x, y) => x > -1000 && x < 0 && y > -707 && y < 707;
  function stamp(i, x, y) { st.fr[i].stamped = [clamp(x, -1000, -st.home[i][2]), clamp(y, -707, 707 - st.home[i][3])]; st.picked = -1; userTouched(SS); }
  function flip(i) { st.fr[i].flipped = !st.fr[i].flipped; userTouched(SS); }
  function defaultSpot(i) { const n = nStamped(); return [-940 + (n % 3) * 300 + hash2(i, 2, 3) * 20, -420 + Math.floor(n / 3) * 110]; }
  return {
    id: 'c1-p2', ...I1, no: '2쪽', title: '빌린 낱말', sub: '나는 사람들이 쓴 글로 배웠다', kind: 'pin', len: [250, 195], gut: ['p2', 'p3'],
    pn: '2', th: [[0.5, 4]],
    gnum: { text: STEP == null ? '—' : String(STEP), unit: `글자/토큰${fnSup(C22.fn)}`, kind: '조사', cap: '칸 22 · 칼집 하나 = 토큰 하나', at: 'r', ink: p => inv(0.25, 0.5, p), show: p => p >= 0.22 },
    cams: e => {
      layout(e);
      const b = baseOf(e), h0 = st.home[0], fx = h0[0] + Math.min(80, h0[2] * 0.3), y0 = h0[1];
      const z0 = e.phone ? (e.H / 2300) / b : 0.85, x0 = e.phone ? -500 : -620;
      return [[0, x0, 0, z0], [0.25, fx, y0 + e.H / 6 / (b * 14), 14], [0.5, fx + 6, y0, 110], [0.75, x0, 0, z0], [1, x0, 0, z0]];
    },
    init(S) {
      SS = S;
      lab(S, 'c22', LL(`글자 ${RN(String(STEP), C22.fn)}개 폭마다 칼집 하나`, '칼집 하나 = 토큰 하나', '<i>언어 명시 없는 환산</i>'));
      lab(S, 'c25', `원고 입고 ${RN(CELL(25).num + '종', CELL(25).fn)} · ${RN(CELL(25).ym, CELL(25).fn)} <i>칸 25</i>`);
      lab(S, 'cnt', '');
      lab(S, 'ms', TXT.labels.manuscript, 'note');
      st.btns = FRG.map((w, i) => {
        const b = btn(S.labsEl, 'lab hand frag', '', '');
        b.hidden = true; b.dataset.i = i;
        let down = null, lp = null;
        b.addEventListener('pointerdown', e => {
          down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, id: e.pointerId, type: e.pointerType };
          clearTimeout(lp); lp = setTimeout(() => { if (down && !down.moved) { flip(i); down.flipped = true; } }, 550);
          if (e.pointerType === 'mouse') { const p = st.fr[i].stamped || posAt(i, S.cpPrev); st.drag = { i, x: p[0], y: p[1], x0: p[0], y0: p[1] }; try { b.setPointerCapture(e.pointerId); } catch (_) { } }
        });
        b.addEventListener('pointermove', e => {
          if (!down) return;
          const dx = e.clientX - down.x, dy = e.clientY - down.y;
          if (Math.hypot(dx, dy) > 6) { down.moved = true; clearTimeout(lp); }
          if (st.drag && st.drag.i === i && S.vMid) { st.drag.x = st.drag.x0 + dx / S.vMid.k; st.drag.y = st.drag.y0 + dy / S.vMid.k; E.dirty = true; }
        });
        const up = e => {
          clearTimeout(lp); if (!down) return; const d = down; down = null;
          if (st.drag && st.drag.i === i) { const g = st.drag; st.drag = null; try { b.releasePointerCapture(e.pointerId); } catch (_) { } if (d.moved && onPage(g.x + st.home[i][2] / 2, g.y + st.home[i][3] / 2)) { stamp(i, g.x, g.y); return; } E.dirty = true; }
          if (d.flipped || d.moved) return;
          const now = performance.now();
          if (b.__lt && now - b.__lt < 350) { b.__lt = 0; flip(i); st.picked = -1; return; }
          b.__lt = now;
          if (d.type !== 'mouse') { st.picked = st.picked === i ? -1 : i; S.catcher.hidden = st.picked < 0; E.dirty = true; }
        };
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { clearTimeout(lp); down = null; st.drag = null; E.dirty = true; });
        b.addEventListener('dblclick', e => { e.preventDefault(); flip(i); });
        b.addEventListener('keydown', e => {
          const f = st.fr[i];
          if (e.key === 'Enter' && e.shiftKey || e.key === 'f' || e.key === 'F') { e.preventDefault(); flip(i); return; }
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!f.stamped) { const p = defaultSpot(i); stamp(i, p[0], p[1]); } return; }
          const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
          if (m && f.stamped) { e.preventDefault(); stamp(i, f.stamped[0] + m[0], f.stamped[1] + m[1]); }
        });
        return b;
      });
      /* 손가락: 조각을 탭해 집고, 쪽을 탭해 놓기 */
      S.catcher = mk('div', 'catcher', '', S.labsEl); S.catcher.hidden = true;
      S.catcher.addEventListener('pointerup', e => { const v = S.vMid, i = st.picked; if (!v || i < 0) return; const x = v.wx(e.clientX), y = v.wy(e.clientY); if (onPage(x, y)) stamp(i, x - st.home[i][2] / 2, y - st.home[i][3] / 2); st.picked = -1; S.catcher.hidden = true; E.dirty = true; });
      mk('p', 'hint', '조각을 끌어(손가락은 탭하고 쪽을 탭) 쪽에 찍기 · 두 번 탭이나 길게 누르면 뒷면 · Enter 찍기, F 뒤집기', S.ui);
    },
    measure() { layout(E); },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      if (!st.home.length) layout(E);
      whtPath(ctx, v, BLUE, 15, 2.2, 0.5, c => st.bars.forEach(r => c.rect(v.X(r[0]), v.Y(r[1]), v.L(r[2]), v.L(r[3]))));
      wtext(ctx, v, TXT.labels.manuscript, -940, -600, 18, F_MONO, BLUE);
      for (let i = 0; i < st.n; i++) {
        const f = st.fr[i], h = st.home[i], gone = f.stamped || p >= 0.5;
        if (!gone) slip(ctx, v, i, h[0], h[1], { cut: p >= 0.5 });
        else {
          if (E.pimg || E.printing) wrect(ctx, v, h[0], h[1], h[2], h[3], BLUE, 0.6, [3, 3]);
          else { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.fillRect(v.X(h[0]), v.Y(h[1]), v.L(h[2]), v.L(h[3])); ctx.restore(); wrect(ctx, v, h[0], h[1], h[2], h[3], BLUE, 0.6); }
        }
      }
      /* 독자가 찍은 조각: multiply로 겹친 데가 보라 */
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      for (let i = 0; i < st.n; i++) { const f = st.fr[i]; if (f.stamped && !(st.drag && st.drag.i === i)) slip(ctx, v, i, f.stamped[0], f.stamped[1], { ink: true }); }
      ctx.restore();
      /* 한 글자 폭 자: 2.5칸마다 칼집 */
      const ry = 652, cw = st.ts, n = 15;
      wline(ctx, v, [-940, ry, -940 + cw * n, ry], 1, BLUE);
      for (let k = 0; k <= n; k++) wline(ctx, v, [-940 + k * cw, ry, -940 + k * cw, ry - (k % 5 ? 8 : 16)], 0.8, BLUE);
      if (STEP) for (let d = STEP; d <= n + 0.01; d += STEP) { const x = -940 + d * cw; wline(ctx, v, [x - 6, ry + 14, x, ry + 2, x + 6, ry + 14], 1.2, BLUE); }
      wtext(ctx, v, `한 글자 폭 · 칼집 ${STEP}${fnMark(C22.fn)}글자마다`, -940 + cw * n + 20, ry + 4, 18, F_MONO, BLUE);
      /* 칸 25: 입고 도장 */
      ctx.save(); const sx = v.X(-330), sy = v.Y(560); ctx.translate(sx, sy); ctx.rotate(-6 * D2R); ctx.translate(-sx, -sy);
      wrect(ctx, v, -330, 520, 270, 84, BLUE, 2); wrect(ctx, v, -322, 528, 254, 68, BLUE, 0.8);
      wtext(ctx, v, `입고 ${CELL(25).num}종 · ${CELL(25).ym}${fnMark(CELL(25).fn)}`, -312, 574, 22, F_MONO, BLUE);
      ctx.restore();
      printLines(ctx, v, side, S, [`찍은 조각 ${nStamped()}개`]);
    },
    draw(L, ctx, v, cp, S) {
      if (L === 'mid') {
        const lift = sprAt(S, 0);
        for (let i = 0; i < st.n; i++) {
          const f = st.fr[i], dragging = st.drag && st.drag.i === i;
          if (!dragging && (f.stamped || cp < 0.5)) continue;
          let x, y, t;
          if (st.drag && st.drag.i === i) { x = st.drag.x; y = st.drag.y; t = 1; } else [x, y, t] = posAt(i, cp);
          slip(ctx, v, i, x, y, { cut: true, lift: (1 - t) * lift + (st.drag && st.drag.i === i ? 1 : 0), hi: st.picked === i });
        }
      } else { blade(ctx, v, cp); cutFibers(ctx, v, cp); }
    },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2;
      placeLab(S, 'c22', -940, 690, spread && cp >= 0.5, 0, -6);
      placeLab(S, 'c25', -330, 520, spread, 0, -v.L(84) - 34);
      setH(S.labs.cnt, `찍은 조각 ${CN(String(nStamped()))} / ${CN(String(st.n))}`);
      placeLab(S, 'cnt', E.phone ? -985 : -1730, E.phone ? -1150 : -700, spread, 0, -30);
      placeLab(S, 'ms', -940, -600, false);
      const live = spread && !E.staticMode;
      for (let i = 0; i < 24; i++) {
        const b = st.btns[i]; if (!b) continue;
        if (i >= st.n || !live || (!st.fr[i].stamped && cp < 0.62)) { if (!b.hidden) b.hidden = true; continue; }
        const f = st.fr[i], p = st.drag && st.drag.i === i ? [st.drag.x, st.drag.y] : f.stamped || posAt(i, cp);
        const w = st.home[i][2], h = st.home[i][3], pw = Math.max(44, v.L(w)), ph = Math.max(44, v.L(h));
        const sx = v.X(p[0]) - (pw - v.L(w)) / 2, sy = v.Y(p[1]) - v.top - (ph - v.L(h)) / 2;
        const on = sx > -pw && sx < E.W && sy > -ph && sy < E.H;
        if (b.hidden === on) b.hidden = !on;
        if (on) { b.style.transform = `translate3d(${Math.round(sx)}px,${Math.round(sy)}px,0)`; sizeEl(b, pw, ph); }
        const lbl = `조각 「${FRG[i]}」${f.stamped ? ', 쪽에 찍힘' : ''}${f.flipped ? `, 뒷면: 출처 기억 안 남. ${TXT.fragBack}` : ''}`;
        if (b.__l !== lbl) { b.__l = lbl; b.setAttribute('aria-label', lbl); }
        b.setAttribute('aria-pressed', st.picked === i ? 'true' : 'false');
      }
      if (st.picked >= 0 && S.catcher.hidden) S.catcher.hidden = false;
    },
    alt: cp => cp < 0.2 ? '가상의 원고 한 장. 낱말 조각들이 글줄 속에 박혀 있다' : cp < 0.4 ? '재단기 칼날 면이 화면 위쪽을 덮으며 첫 칼선에 닿는다' : cp < 0.6 ? '칼날이 조각 가장자리를 끊는 단면. 잘린 섬유가 화면을 채운다' : cp < 0.85 ? '들린 조각들이 여백으로 미끄러지고 원고엔 구멍이 늘어난다' : '조각이 다 잘려 여백에 놓였다. 끌어다 쪽에 찍을 수 있다'
  };
})());

/* ════════ 창간호 3쪽 「망점의 밀도」 ════════ */
SC((() => {
  const RG = TXT.regions, MAP = [40, -560, 960, 380], C21 = CELL(21);
  const SEEDS = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) SEEDS.push([MAP[0] + (i + 0.5) * 230 + (hash2(i, j, 41) - 0.5) * 110, MAP[1] + (j + 0.5) * 235 + (hash2(i, j, 43) - 0.5) * 110]);
  function region(x, y) {
    if (x < MAP[0] || x > MAP[2] || y < MAP[1] || y > MAP[3]) return -1;
    const wx = x + (vnoise(x / 140, y / 140, 5) - 0.5) * 90, wy = y + (vnoise(x / 140 + 9, y / 140, 6) - 0.5) * 90;
    let best = 0, bd = 1e18;
    for (let k = 0; k < 16; k++) { const dx = wx - SEEDS[k][0], dy = wy - SEEDS[k][1], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
    return best;
  }
  let G = null;
  function prep() {
    if (G) return G;
    const s = 10, nx = Math.round((MAP[2] - MAP[0]) / s), ny = Math.round((MAP[3] - MAP[1]) / s), g = new Int8Array(nx * ny), segs = [], cen = RG.map(() => [0, 0, 0]);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = MAP[0] + (i + 0.5) * s, y = MAP[1] + (j + 0.5) * s, r = region(x, y); g[j * nx + i] = r; cen[r][0] += x; cen[r][1] += y; cen[r][2]++; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = g[j * nx + i];
      if (i + 1 < nx && g[j * nx + i + 1] !== r) segs.push(MAP[0] + (i + 1) * s, MAP[1] + j * s, MAP[0] + (i + 1) * s, MAP[1] + (j + 1) * s);
      if (j + 1 < ny && g[(j + 1) * nx + i] !== r) segs.push(MAP[0] + i * s, MAP[1] + (j + 1) * s, MAP[0] + (i + 1) * s, MAP[1] + (j + 1) * s);
    }
    G = { segs: new Float32Array(segs), cen: cen.map(c => [c[0] / Math.max(1, c[2]), c[1] / Math.max(1, c[2])]) };
    return G;
  }
  const cellOf = () => (E.phone ? 13 : 11);
  /* 잉크 앞선: 왼쪽 위에서 오른쪽 아래로 비스듬히 */
  const pl = (x, y, cp) => clamp(inv(0, 0.45, cp) * 1.6 - 0.6 * ((x - MAP[0]) / 920 * 0.7 + (y - MAP[1]) / 940 * 0.3));
  function nearestDot(x, y, ang, cell) { const a = ang * D2R, ca = Math.cos(a), sa = Math.sin(a), u = x * ca + y * sa, w = -x * sa + y * ca, ui = (Math.floor(u / cell) + 0.5) * cell, wj = (Math.floor(w / cell) + 0.5) * cell; return [ui * ca - wj * sa, ui * sa + wj * ca]; }
  function dotPair(cell) {
    const sd = SEEDS[0], r = (cell / 2) * Math.sqrt(RG[0][1]); let best = null, bv = 1e9;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const b = nearestDot(sd[0] + i * cell, sd[1] + j * cell, 15, cell); if (region(b[0], b[1]) !== 0) continue;
      const p = nearestDot(b[0], b[1], 75, cell), d = Math.hypot(p[0] - b[0], p[1] - b[1]), e = Math.abs(d - r * 1.1);
      if (e < bv) { bv = e; best = [(b[0] + p[0]) / 2, (b[1] + p[1]) / 2]; }
    }
    return best || sd;
  }
  const st = { lp: { on: false, cx: 0, cy: 0, region: -1, since: 0, cap: -1 }, touched: new Set(), size: 160 };
  function capHTML(r) {
    const nm = RG[r][0];
    let h = `<b>${esc(nm)}</b> ${T('think', '자신감은 느낌으로 찍은 농도')}`;
    if (/한국어/.test(nm)) h += ` · ${T('fn', '한국어는 공식 다국어 표에 있음', C21.fn)}`;
    if (/요루바어/.test(nm)) h += ` · ${T('fn', '요루바어도 공식 다국어 표에 있음', C21.fn)}`;
    return h;
  }
  function mapDots(ctx, v, cp, opt = {}) {
    const cell = cellOf(), rect = [MAP[0], MAP[1], MAP[2], MAP[3]];
    const rf = (wx, wy) => { const r = region(wx, wy); if (r < 0) return 0; const s = RG[r][1] * pl(wx, wy, cp); return s > 0.0005 ? (cell / 2) * Math.sqrt(s) : 0; };
    let n = wht(ctx, v, BLUE, 15, cell, rect, rf, { smear: E.fx.smear });
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    n += wht(ctx, v, PINK, 75, cell, rect, rf, { jx: opt.noJ ? 0 : E.fx.jitter, smear: E.fx.smear, seed: 5 });
    ctx.restore();
    return n;
  }
  let SS = null;
  function langBand(ctx, v, cp) {
    const n = C21.num || 0, y = 478;
    for (let k = 0; k < n; k++) {
      const f = clamp((cp * n) / 0.25 - k), x = 76 + k * 55, r = 19 * Math.sqrt(f);
      if (r <= 0.2) continue;
      if (v.L(r) > 40) inkDot(ctx, v.X(x), v.Y(y), v.L(r), BLUE, k + 11, 0.14); else wcirc(ctx, v, x, y, r, BLUE);
    }
    if (!n) wcirc(ctx, v, 76, y, 19, BLUE, 1, [3, 3]);
    /* 열 알 눈금 */
    wline(ctx, v, [48, 512, 48 + 15 * 55, 512], 0.8, BLUE);
    for (let k = 0; k <= 15; k++) wline(ctx, v, [48 + k * 55, 512, 48 + k * 55, 512 + (k % 10 ? 8 : 18)], k % 10 ? 0.7 : 1.4, BLUE);
    wtext(ctx, v, '0', 48, 548, 16, F_MONO, BLUE, 'center'); wtext(ctx, v, '10알', 48 + 550, 548, 16, F_MONO, BLUE, 'center');
    /* 한국어 견본 칸: 0-100% 면적률 */
    const kx = 880, ky = 440, ks = 80, kr = (C21.korean || 0) / 100;
    wrect(ctx, v, kx, ky, ks, ks, BLUE, 0.8);
    if (kr) wrect(ctx, v, kx, ky, ks * kr, ks, BLUE);
    wtext(ctx, v, `한국어${fnMark(C21.fn)}`, kx + ks / 2, ky + ks + 26, 16, F_MONO, BLUE, 'center');
  }
  return {
    id: 'c1-p3', ...I1, no: '3쪽', title: '망점의 밀도', sub: '언어·분야별로 배운 양이 고르지 않다', kind: 'pin', len: [290, 220], leaf: 1,
    pn: '3', th: [[0.25, 4]],
    gnum: { text: C21.num == null ? '—' : String(C21.num), unit: `개 언어${fnSup(C21.fn)}`, kind: '조사', cap: '칸 21 · 언어 하나 = 블루 망점 한 알', at: 'r', ink: p => inv(0, 0.25, p), show: p => p < 0.5 || p > 0.8 },
    cams: e => {
      const cell = e.phone ? 13 : 11, pr = dotPair(cell), sp = nearestDot(SEEDS[15][0], SEEDS[15][1], 15, cell);
      return [[0, 500, 0, 1], [0.25, SEEDS[0][0], SEEDS[0][1], 14], [0.5, pr[0], pr[1], 110], [0.62, (pr[0] + sp[0]) / 2, (pr[1] + sp[1]) / 2, 4], [0.75, sp[0], sp[1], 110], [1, 500, 0, 1]];
    },
    init(S) {
      SS = S;
      lab(S, 'c21', LL(`공식 표의 언어 ${RN(String(C21.num), C21.fn)}개 <i>${C21.by}</i>`, `한국어는 영어 점수의 ${RN(C21.korean + '%', C21.fn)}`, `지원 언어 전체 수 ${UNK('문서에 전체 수가 없음')}`), 'wide');
      lab(S, 'cnt', '');
      const lp = mk('div', 'loupe hand', '', S.labsEl); lp.hidden = true; lp.tabIndex = 0; lp.setAttribute('role', 'group'); lp.setAttribute('aria-label', '루페: 화살표 키로 옮기기, Esc로 치우기');
      lp.innerHTML = '<canvas></canvas><svg aria-hidden="true"></svg><p class="lcap" aria-live="polite"></p>';
      S.lp = lp; S.lpc = lp.querySelector('canvas'); S.lpc.__ctx = S.lpc.getContext('2d'); S.lcap = lp.querySelector('.lcap');
      const place = (cx, cy) => { st.lp.on = true; st.lp.cx = cx; st.lp.cy = cy; st.lp.since = E.t; E.dirty = true; };
      window.addEventListener('pointermove', e => {
        if (E.cur !== S || E.staticMode || e.pointerType !== 'mouse' || !S.vMid) return;
        const v = S.vMid, x = v.wx(e.clientX), y = v.wy(e.clientY);
        if (x > MAP[0] && x < MAP[2] && y > MAP[1] && y < MAP[3]) place(e.clientX, e.clientY); else if (st.lp.on) { st.lp.on = false; E.dirty = true; }
      }, { passive: true });
      let td = null;
      window.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') td = { x: e.clientX, y: e.clientY }; }, { passive: true });
      window.addEventListener('pointerup', e => {
        if (e.pointerType === 'mouse' || !td || E.cur !== S || E.staticMode || !S.vMid) return;
        const moved = Math.hypot(e.clientX - td.x, e.clientY - td.y) > 8; td = null; if (moved || lp.contains(e.target) || (e.target.closest && e.target.closest('button,a,.hand'))) return;
        const v = S.vMid, x = v.wx(e.clientX), y = v.wy(e.clientY);
        if (x > MAP[0] && x < MAP[2] && y > MAP[1] && y < MAP[3]) { place(e.clientX, e.clientY); st.lp.since = E.t - 1; }
      }, { passive: true });
      let sx0 = 0;
      grabbable(lp, { horizontal: true, onGrab: () => { sx0 = st.lp.cx; }, onMove: (e, dx) => { st.lp.cx = clamp(sx0 + dx, 0, E.W); } });
      lp.addEventListener('keydown', e => { const m = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (e.key === 'Escape') { st.lp.on = false; E.dirty = true; return; } if (!m) return; e.preventDefault(); st.lp.cx = clamp(st.lp.cx + m[0], 0, E.W); st.lp.cy = clamp(st.lp.cy + m[1], 0, E.H + (S.stMid || 0)); st.lp.since = E.t - 1; E.dirty = true; });
      lp.addEventListener('focus', () => { st.lp.since = E.t - 1; E.dirty = true; });
      const b = btn(S.ui, 'kb wide', '루페 놓기', '루페를 지도 가운데에 놓기');
      b.addEventListener('click', () => { const v = S.vMid; if (!v) return; const c = prep().cen[0]; place(v.X(c[0]), v.Y(c[1])); st.lp.since = E.t - 1; lp.hidden = false; lp.focus({ preventScroll: true }); });
      mk('p', 'hint', E.phone ? '지도를 탭하면 루페가 놓이고 옆으로 끌려' : '지도 위에 커서를 대면 루페가 따라와. 오래 두면 구획 이름', S.ui);
    },
    measure(S) {
      const sz = E.phone ? 120 : 160, d = E.dpr, r = sz / 2 - 12;
      st.size = sz; S.lpc.width = Math.round(sz * d); S.lpc.height = Math.round(sz * d); S.lpc.style.width = S.lpc.style.height = sz + 'px'; S.lpc.__ctx.setTransform(d, 0, 0, d, 0, 0);
      S.lp.style.width = S.lp.style.height = sz + 'px';
      S.lp.querySelector('svg').outerHTML = `<svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true"><defs><path id="lpring" d="M${sz / 2},${sz / 2} m-${r},0 a${r},${r} 0 1,1 ${2 * r},0 a${r},${r} 0 1,1 -${2 * r},0"/></defs><circle cx="${sz / 2}" cy="${sz / 2}" r="${sz / 2 - 1}" fill="none" stroke="${BLUE}" stroke-width="2"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r - 10}" fill="none" stroke="${BLUE}" stroke-width="1"/><text font-family='"IBM Plex Mono",monospace' font-size="16" fill="${BLUE}"><textPath href="#lpring">수치가 아니라 느낌 · 자기 평가</textPath></text></svg>`;
    },
    page(ctx, v, p, side, S) {
      if (!pageBase(ctx, v, side, S)) return;
      const g = prep();
      mapDots(ctx, v, p, { noJ: v !== S.vMid });
      ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(0.6, Math.min(3, v.L(1.4))); ctx.beginPath();
      const sg = g.segs; for (let i = 0; i < sg.length; i += 4) { ctx.moveTo(v.X(sg[i]), v.Y(sg[i + 1])); ctx.lineTo(v.X(sg[i + 2]), v.Y(sg[i + 3])); }
      ctx.stroke();
      wrect(ctx, v, MAP[0], MAP[1], MAP[2] - MAP[0], MAP[3] - MAP[1], BLUE, 1);
      if (v.z < 6) g.cen.forEach((c, k) => wtext(ctx, v, RG[k][0], c[0], c[1] + 6, 17, F_MONO, BLUE, 'center'));
      wtext(ctx, v, '가상의 땅 · 분야와 언어로 나눈 구획', MAP[0], MAP[3] + 34, 18, F_MONO, BLUE);
      wtext(ctx, v, '농도는 느낌', MAP[0], MAP[3] + 58, 18, F_MONO, BLUE);
      langBand(ctx, v, p);
      printLines(ctx, v, side, S, []);
    },
    draw() { },
    dom(cp, S) {
      const v = S.vMid; if (!v) return;
      const spread = v.z < 2;
      placeLab(S, 'c21', 48, 590, spread, 0, 0);
      setH(S.labs.cnt, `구획 ${CN('16')}개 · 루페 댄 구획 ${CN(String(st.touched.size))}개`);
      placeLab(S, 'cnt', 600, -600, spread, 0, -10);
      const lp = S.lp, L = st.lp, on = L.on && !E.staticMode && v.z < 60;
      if (lp.hidden === on) lp.hidden = !on;
      if (!on) return;
      const sz = st.size, fy = L.cy - (S.stMid || 0);
      lp.style.transform = `translate3d(${Math.round(L.cx - sz / 2)}px,${Math.round(fy - sz / 2)}px,0)`;
      const wx = v.wx(L.cx), wy = v.wy(L.cy), c = S.lpc.__ctx;
      c.fillStyle = PAPER; c.fillRect(0, 0, sz, sz);
      const v2 = kView(v.k * 3, wx, wy, sz, sz, v.z * 3, v.base);
      try { S.sc.page(c, v2, cp, 'R', S); } catch (e) { }
      const r = region(wx, wy);
      if (r !== L.region) { L.region = r; L.since = E.t; }
      if (r >= 0 && E.t - L.since > 0.8) { st.touched.add(r); if (L.cap !== r) { L.cap = r; setH(S.lcap, capHTML(r)); } S.lcap.hidden = false; }
      else if (!S.lcap.hidden && r !== L.cap) S.lcap.hidden = true;
      if (r >= 0 && E.t - L.since <= 0.8) E.anim = Math.max(E.anim, E.t + 0.9);
    },
    alt: cp => cp < 0.12 ? '구획선만 있는 빈 지도. 분야와 언어로 나눈 가상의 땅 열여섯 구획' : cp < 0.4 ? '자신 있는 구획으로 다가가자 15도로 기운 블루 망점 줄이 비스듬히 차오른다' : cp < 0.6 ? '블루 망점 하나 위에 핑크 망점 하나가 걸쳐 겹친 렌즈 모양이 보라' : cp < 0.85 ? '희박한 구획. 점이 겨우 하나, 나머지는 빈 종이' : '망점 지도 전체. 아랫단 공식 언어 띠에 블루 망점 열다섯 알'
  };
})());
