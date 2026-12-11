// ===== 품목 장면 (1/4): 공용 도구, 품목 01 · 02 · 03, 전환 1 =====
const SCN = {};
const _a = [0, 0], _b = [0, 0];
function projF(X, Z, out = [0, 0]) { return proj3(X, WORLD.FY, Z, out); }
function act(id) { S.acts[id] = (S.acts[id] || 0) + 1; S.dirty = true; }
function hasSrc(arr) { return arr && arr.length; }
const F = DATA.calc;

// 바닥 위 상자 (빗각 투영)
function floorBox(ctx, X, Z, w, d, h, top, front, side) {
  const c = (x, y, z) => proj3(x, y, z, [0, 0]);
  const y0 = WORLD.FY, y1 = WORLD.FY - h;
  const fl = c(X - w / 2, y0, Z + d), fr = c(X + w / 2, y0, Z + d), tl = c(X - w / 2, y1, Z + d), tr = c(X + w / 2, y1, Z + d);
  const bl = c(X - w / 2, y1, Z), br = c(X + w / 2, y1, Z);
  ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(bl[0], bl[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(tr[0], tr[1]); ctx.lineTo(tl[0], tl[1]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = front; ctx.beginPath(); ctx.moveTo(tl[0], tl[1]); ctx.lineTo(tr[0], tr[1]); ctx.lineTo(fr[0], fr[1]); ctx.lineTo(fl[0], fl[1]); ctx.closePath(); ctx.fill();
  return { fl, fr, tl, tr, bl, br };
}
function itemNoPos(R) { const V = R.V; return [V.W * 0.025, V.H * (V.mobile ? 0.075 : 0.085)]; }
function drawItemNo(ctx, R) {
  const sc = R.sc; if (!sc.no) return;
  const V = R.V; const px = clamp(V.W * 0.24, 72, 400);
  const [sx, sy] = itemNoPos(R);
  drawGlyph(ctx, R, sc.no, px, sx, sy, R.p, { alpha: 0.9 });
}
function mainSpec(id) { return DATA.main[id]; }
// 주 수치의 셀 색: 바닥 새김이라 창보다 덜 어두워진다(밤에도 읽히는 밝기를 남긴다)
function mainCols(R) {
  if (R._mc) return R._mc;
  const k = Math.max(0.62, 0.05 + 1.05 * R.light.bright) * 1.15;
  const t = mixLin(R.light.tint, [1, 1, 1], clamp(1 - R.light.bright * 2, 0, 1) * 0.6);
  R._mc = GLASS_LIN.map((g) => rgbStr(mulLin(g, t), k));
  return R._mc;
}
// 거대한 주 수치: 바닥 띠 위 오른쪽에 바닥 새김처럼 앉힌다. 화면 폭을 넘으면 글자 크기만 줄인다(값은 그대로)
function mainFloorY(R) { const sc = R.sc, V = R.V; const bt = sc._bandTop || V.H * 0.82; return bt - (V.mobile ? 8 : 14); }
function drawMain(ctx, R, pos, fillOverride) {
  const sc = R.sc, m = mainSpec(sc.id); if (!m || !sc.fill) return;
  R._main = null;
  if (!S.fontsReady) return;
  const V = R.V; let px = clamp(V.W * 0.28, 96, 520);
  if (R.p < sc.fill[0] - 0.02 && fillOverride === undefined) return;
  const txt = m.none ? '—' : m.glyph;
  setScreen(ctx, R);
  let up = Math.max(14, Math.round(px * 0.2));
  ctx.font = `${up}px "Nanum Myeongjo",serif`; let uw = m.unit ? ctx.measureText(m.unit).width : 0;
  let d = glyphData(txt, px);
  const maxW = V.W * 0.94 - (uw ? uw + up * 0.4 : 0);
  if (d.w > maxW) { px = Math.max(40, Math.floor((px * maxW) / d.w)); d = glyphData(txt, px); up = Math.max(14, Math.round(px * 0.2)); ctx.font = `${up}px "Nanum Myeongjo",serif`; uw = m.unit ? ctx.measureText(m.unit).width : 0; }
  const base = mainFloorY(R);
  const sy = base - px * 0.98;
  const sx = clamp(V.W - V.W * 0.025 - (uw ? uw + up * 0.3 : 0) - d.w + px * 0.12, 4, Math.max(4, V.W - d.w - 4));
  const fill = fillOverride !== undefined ? fillOverride : inv(sc.fill[0], sc.fill[1], R.p);
  drawGlyph(ctx, R, txt, px, sx, sy, fill, { none: m.none, cols: mainCols(R) });
  const right = sx + d.w - px * 0.12;
  if (fill >= 0.999 && m.unit) {
    setScreen(ctx, R); ctx.font = `${up}px "Nanum Myeongjo",serif`; ctx.textBaseline = 'alphabetic';
    const ux = Math.min(right + up * 0.3, V.W - 6 - uw), uy = base;
    ctx.fillStyle = PAL.stone; ctx.fillRect(ux - 5, uy - up * 1.02, uw + 10, up * 1.34);
    ctx.fillStyle = PAL.text; ctx.fillText(m.unit, ux, uy);
  }
  R._main = [sx + px * 0.12, sy + px * 0.2, right, base];
}
function baseScene(ctx, R, o = {}) {
  drawSky(ctx, R, { stars: o.stars });
  if (o.farExtra) o.farExtra();
  drawWall(ctx, R);
  if (o.onWall) o.onWall();
  if (!o.noItemNo) drawItemNo(ctx, R);
  drawFloor(ctx, R);
  const ps = o.noPools ? null : poolSet(R);
  if (ps && !o.hidePools) drawPools(ctx, R, ps, o.pool || {});
  if (o.onFloor) o.onFloor(ps);
  if (!o.noWindow) drawWindow(ctx, R, o.win || {});
  if (o.onWindow) o.onWindow(ps);
  if (ps && !o.noRays) drawRays(ctx, R, ps, o.rays || {});
  if (!o.noNear) drawNear(ctx, R, o.near || {});
  if (o.onNear) o.onNear(ps);
  return ps;
}
function pickCell(test, near) {
  let best = null, bd = 1e9;
  for (const c of S.glass.cells) { if (!test(c)) continue; const d = (c.cx - near[0]) ** 2 + (c.cy - near[1]) ** 2; if (d < bd) { bd = d; best = c; } }
  return best || S.glass.cells[0];
}
function cellAnchor(c) { return { x: c.cx, y: c.cy, size: c.size }; }
// 새김 글씨 (이미 구워짐): 1.2초 동안만 보인다
const ENGR = [];
function engrave(x, y, sid) { ENGR.push({ x, y, t0: S.t, sid }); if (ENGR.length > 40) ENGR.shift(); S.dirty = true; }
function drawEngr(ctx, R, sid) {
  const word = DATA.text.deco.i02[0];
  for (const e of ENGR) {
    if (e.sid !== sid) continue;
    const age = S.t - e.t0; if (age > 1.2 || age < 0) continue;
    const a = age < 0.15 ? age / 0.15 : age > 0.95 ? (1.2 - age) / 0.25 : 1;
    const s = w2s(R, 'm', e.x, e.y); setScreen(ctx, R);
    const px = clamp(R.cam.m.s * 0.018, 12, 64);
    ctx.font = `${px}px "Nanum Myeongjo",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,13,16,0.65)'; ctx.fillText(word, s[0] + 1, s[1] + 1);
    ctx.fillStyle = 'rgba(230,224,212,0.75)'; ctx.fillText(word, s[0], s[1]);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  return ENGR.some((e) => e.sid === sid && S.t - e.t0 <= 1.2);
}

// ----- 품목 01 자재 반입 검수 -----
const BOX = { w: 0.22, d: 0.16, h: 0.13 };
function boxPos(k) { // 1..16, 두 줄을 뱀처럼(1-8 왼→오, 9-16 오→왼)
  const r = k <= 8 ? 0 : 1; const c = k <= 8 ? k - 1 : 16 - k;
  return [-1.05 + c * 0.3, 0.5 + r * 0.5];
}
function boxTime(k) { return k <= 8 ? 0.2 + (k - 1) * 0.0075 : 0.2675 + (k - 9) * 0.0075; }
const I01 = { open: new Set(), rec: { x0: -1.66, x1: -1.06, y0: -1.12, y1: -0.3 }, grid: { x0: -0.9, y0: -1.0, cw: 0.11, ch: 0.1 } };
SCN.i01 = {
  anchor(n, V) {
    if (n.startsWith('box:')) { const k = +n.slice(4); const [X, Z] = boxPos(k); projF(X, Z + BOX.d / 2, _a); return { x: _a[0], y: _a[1] - 0.06, size: 0.3 }; }
    if (n === 'sample') { const [X, Z] = boxPos(1); proj3(X - 0.03, WORLD.FY - BOX.h - 0.02, Z + 0.08, _a); return { x: _a[0], y: _a[1], feature: 0.004 }; }
    if (n === 'record') return { x: (I01.rec.x0 + I01.rec.x1) / 2, y: (I01.rec.y0 + I01.rec.y1) / 2, size: 0.8 };
    if (n === 'grid:top') return { x: I01.grid.x0 + 0.22, y: I01.grid.y0 + 0.15, size: 0.36 };
    if (n === 'grid:bottom') return { x: I01.grid.x0 + 0.22, y: I01.grid.y0 + 0.55, size: 0.36 };
    if (n === 'grid') return { x: I01.grid.x0 + 0.22, y: I01.grid.y0 + 0.35 };
    if (n === 'clips') return { x: I01.rec.x1 - 0.06, y: I01.rec.y0 + 0.02 };
    if (n === 'hoops') { const [X, Z] = boxPos(9); projF(X, Z, _a); return { x: _a[0], y: _a[1] - 0.15 }; }
    if (n === 'cloth') return { x: 0.34, y: -0.9 };
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const sc = R.sc, p = R.p, V = R.V;
    const peel = inv(0.74, 0.88, p);
    baseScene(ctx, R, {
      onWall: () => {
        const f = setXf(ctx, R, 'm'); const rc = I01.rec;
        // 기둥 하나와 조서
        ctx.fillStyle = stoneCol(R, 1.22); ctx.fillRect(-1.5, WORLD.WALL_TOP, 0.32, -WORLD.WALL_TOP + WORLD.FY);
        const paper = rgbStr(mulLin(GLASS_LIN[4], R.light.tint), 0.22 + 0.5 * R.light.bright);
        ctx.fillStyle = paper; ctx.fillRect(rc.x0, rc.y0, rc.x1 - rc.x0, rc.y1 - rc.y0);
        const rows = 16, fillN = Math.floor(inv(0.42, 0.54, p) * rows + 1e-6);
        const rh = (rc.y1 - rc.y0 - 0.2) / rows;
        // 조서 머리 줄과 칸: 채운 칸은 손글씨 줄 셋, 「성적서 첨부」면 도장 점
        ctx.fillStyle = 'rgba(14,13,16,0.7)'; ctx.fillRect(rc.x0 + 0.04, rc.y0 + 0.05, (rc.x1 - rc.x0) * 0.6, 0.012); ctx.fillRect(rc.x0 + 0.04, rc.y0 + 0.08, (rc.x1 - rc.x0) * 0.35, 0.006);
        for (let i = 0; i < rows; i++) {
          const y = rc.y0 + 0.16 + i * rh;
          ctx.fillStyle = 'rgba(14,13,16,0.35)'; ctx.fillRect(rc.x0 + 0.03, y + rh * 0.92, rc.x1 - rc.x0 - 0.06, Math.max(0.0015, 1 / f.s));
          ctx.fillRect(rc.x0 + 0.1, y, Math.max(0.0015, 1 / f.s), rh * 0.92);
          if (i < fillN) {
            ctx.fillStyle = 'rgba(14,13,16,0.78)';
            const L = [0.18 + h01(i, 3) * 0.12, 0.1 + h01(i, 5) * 0.14, 0.06 + h01(i, 7) * 0.08];
            let x = rc.x0 + 0.12; for (const w of L) { ctx.fillRect(x, y + rh * 0.38, w, rh * 0.14); x += w + 0.025; }
            wText(ctx, R, 'm', String(i + 1), rc.x0 + 0.035, y + rh * 0.45, rh * 0.5, 'rgba(14,13,16,0.78)', 'left', 'middle');
            if (DATA.items[i].verdict === 'src') { ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(rc.x1 - 0.05, y + rh * 0.45, rh * 0.28, 0, TAU); ctx.fill(); }
          }
        }
        // 클립에 물린 성적서(채택 수만큼), 발치에 엎은 문서(버림 수만큼)
        const nClip = Math.floor(inv(0.42, 0.54, p) * DATA.intake.adopted + 1e-6);
        for (let i = 0; i < nClip; i++) { ctx.fillStyle = i % 2 ? 'rgba(230,224,212,0.5)' : 'rgba(230,224,212,0.34)'; ctx.fillRect(rc.x0 + 0.03 + i * 0.002, rc.y0 - 0.05 - i * 0.003, 0.24, 0.004); }
        ctx.fillStyle = '#6b6870'; ctx.fillRect(rc.x0 + 0.1, rc.y0 - 0.06 - nClip * 0.003, 0.06, 0.05);
        // 계량 견본창 4×7: 확인한 칸에만 판유리, 빈 칸은 빈 납틀
        const g = I01.grid; const ins = Math.floor(inv(0.54, 0.64, p) * 28 + 1e-6);
        for (let n = 1; n <= 28; n++) {
          const cx = g.x0 + ((n - 1) % 4) * g.cw, cy = g.y0 + Math.floor((n - 1) / 4) * g.ch;
          const cell = DATA.cells[n - 1];
          if (n <= ins && cell.status === 'confirmed') { ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[4], R.light.tint), 0.25 + 0.9 * R.light.bright); ctx.fillRect(cx, cy, g.cw, g.ch); ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(cx + g.cw * 0.78, cy + g.ch * 0.76, 0.012, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = PAL.lead; ctx.lineWidth = LEADW(V) * 1.2; ctx.strokeRect(cx, cy, g.cw, g.ch);
          ctx.strokeStyle = 'rgba(230,224,212,0.3)'; ctx.lineWidth = 1 / f.s; ctx.strokeRect(cx, cy, g.cw, g.ch);
        }
      },
      onFloor: () => {
        const f = setXf(ctx, R, 'm');
        // 엎은 문서
        const a = projF(-1.32, 0.18), b = projF(-1.12, 0.18), c = projF(-1.1, 0.32), d = projF(-1.3, 0.32);
        for (let i = 0; i < DATA.intake.discarded; i++) { ctx.fillStyle = 'rgba(230,224,212,0.3)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); }
        const cols = glassCols(R);
        const order = []; for (let k = 16; k >= 1; k--) order.push(k);
        order.sort((x, y) => boxPos(x)[1] - boxPos(y)[1]);
        for (const k of order) {
          const [X, Z] = boxPos(k); const it = DATA.items[k - 1];
          const top = objCol(R, 1.7), front = objCol(R, 1.15);
          const q = floorBox(ctx, X, Z, BOX.w, BOX.d, BOX.h, top, front);
          ctx.strokeStyle = 'rgba(230,224,212,0.22)'; ctx.lineWidth = 1 / f.s; ctx.beginPath(); ctx.moveTo(q.fl[0], q.fl[1]); ctx.lineTo(q.tl[0], q.tl[1]); ctx.lineTo(q.bl[0], q.bl[1]); ctx.lineTo(q.br[0], q.br[1]); ctx.lineTo(q.tr[0], q.tr[1]); ctx.lineTo(q.fr[0], q.fr[1]); ctx.moveTo(q.tl[0], q.tl[1]); ctx.lineTo(q.tr[0], q.tr[1]); ctx.stroke();
          // 견본 유리 (상자 번호 해시로 다섯 색 중 하나)
          const gi = hash32(k * 2654435761) % 5; const opened = I01.open.has(k);
          const sx0 = lerp(q.bl[0], q.tr[0], 0.25), sy0 = lerp(q.bl[1], q.tr[1], 0.3);
          ctx.fillStyle = cols[gi];
          if (opened) { ctx.save(); ctx.translate(sx0, sy0); ctx.rotate(-0.35); ctx.fillRect(0, -0.07, 0.1, 0.07); ctx.restore(); }
          else ctx.fillRect(sx0, sy0, 0.1, 0.012);
          // 뚜껑
          ctx.strokeStyle = 'rgba(14,13,16,0.9)'; ctx.lineWidth = 1.2 / f.s;
          if (opened) { ctx.beginPath(); ctx.moveTo(q.bl[0], q.bl[1]); ctx.lineTo(q.br[0], q.br[1]); ctx.lineTo(q.br[0], q.br[1] - 0.12); ctx.lineTo(q.bl[0], q.bl[1] - 0.12); ctx.closePath(); ctx.fillStyle = stoneCol(R, 1.6); ctx.fill(); ctx.stroke(); }
          else { ctx.beginPath(); ctx.moveTo(q.bl[0], q.bl[1]); ctx.lineTo(q.br[0], q.br[1]); ctx.lineTo(q.tr[0], q.tr[1]); ctx.lineTo(q.tl[0], q.tl[1]); ctx.closePath(); ctx.stroke(); }
          // 철사와 꼬리표: 모양이 곧 판정
          const wx = q.tr[0] - 0.02, wy = q.tr[1];
          ctx.strokeStyle = 'rgba(230,224,212,0.6)'; ctx.lineWidth = 1 / f.s;
          ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 0.03, wy + 0.04); ctx.stroke();
          const tx = wx + 0.03, ty = wy + 0.04;
          if (it.verdict === 'src') {
            ctx.fillStyle = 'rgba(230,224,212,0.82)'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 0.07, ty); ctx.lineTo(tx + 0.085, ty + 0.02); ctx.lineTo(tx + 0.07, ty + 0.04); ctx.lineTo(tx, ty + 0.04); ctx.closePath(); ctx.fill();
            const ev = sc._ev[k - 1]; const y = ev ? ev.y : 0;
            if (y > 0.01) { ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(tx + 0.025, ty + 0.02, 0.013 * (0.4 + 0.6 * y), 0, TAU); ctx.fill(); ctx.strokeStyle = '#8c8890'; ctx.lineWidth = 0.002; ctx.stroke(); }
            ctx.fillStyle = 'rgba(230,224,212,0.5)'; for (let s = 0; s < it.src.length; s++) ctx.fillRect(tx + 0.045 + s * 0.006, ty - 0.02, 0.004, 0.025);
          } else if (it.verdict === 'mem') {
            ctx.setLineDash([0.006, 0.004]); ctx.strokeStyle = 'rgba(230,224,212,0.8)'; ctx.strokeRect(tx, ty, 0.07, 0.04); ctx.setLineDash([]);
          } else { ctx.beginPath(); ctx.arc(tx, ty + 0.012, 0.012, 0, TAU); ctx.stroke(); }
          // 기억과 어긋난 상자에는 분필 가위표
          if (DATA.boxDiff.includes(k)) { ctx.strokeStyle = 'rgba(230,224,212,0.7)'; ctx.lineWidth = 2 / f.s; ctx.beginPath(); ctx.moveTo(q.tl[0] + 0.03, q.tl[1] + 0.02); ctx.lineTo(q.fr[0] - 0.03, q.fr[1] - 0.02); ctx.moveTo(q.tr[0] - 0.03, q.tr[1] + 0.02); ctx.lineTo(q.fl[0] + 0.03, q.fl[1] - 0.02); ctx.stroke(); }
          // 19·20번 칸: 부속 철물(9)·설치처(10) 상자에 매단 고리 수
          const hoops = k === 9 ? DATA.cells[18].v.count : k === 10 ? DATA.cells[19].v.count : 0;
          for (let h = 0; h < hoops; h++) { ctx.strokeStyle = 'rgba(230,224,212,0.7)'; ctx.lineWidth = 1 / f.s; ctx.beginPath(); ctx.arc(q.fl[0] + 0.012 + (h % 6) * 0.034, q.fl[1] + 0.02 + Math.floor(h / 6) * 0.03, 0.011, 0, TAU); ctx.stroke(); }
        }
        // B4 접사: 첫 「성적서 첨부」 상자 견본의 단면(두께 약 0.0056)과 도장의 번호 홈
        const s = f.s;
        if (s > 3 * 0.9 * V.H) {
          const an = SCN.i01.anchor('sample'); const x0 = an.x - 0.006, y0 = an.y - 0.0028;
          ctx.fillStyle = cols[hash32(1 * 2654435761) % 5]; ctx.fillRect(x0, y0, 0.03, 0.0056);
          const rnd = mulberry32(911);
          for (let i = 0; i < 46; i++) { const bx = x0 + rnd() * 0.03, by = y0 + 0.0006 + rnd() * 0.0044, br = 0.00008 + rnd() * 0.00022; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = br * 0.25; ctx.stroke(); }
          ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(an.x + 0.0042, an.y + 0.0018, 0.0016, 0, TAU); ctx.fill();
          // 도장의 번호 홈: 성적서 번호를 눌러 새긴 자리(어두운 홈 위에 밝은 턱)
          ctx.strokeStyle = 'rgba(14,13,16,0.55)'; ctx.lineWidth = 0.00012; ctx.beginPath(); ctx.arc(an.x + 0.0042, an.y + 0.0018, 0.00128, 0, TAU); ctx.stroke();
          const sn = DATA.items[0].src.join('·');
          wText(ctx, R, 'm', sn, an.x + 0.0042 + 0.00004, an.y + 0.0018 + 0.00004, 0.0009, 'rgba(230,224,212,0.35)', 'center', 'middle');
          wText(ctx, R, 'm', sn, an.x + 0.0042, an.y + 0.0018, 0.0009, 'rgba(14,13,16,0.9)', 'center', 'middle');
        }
      },
      onWindow: () => {
        // 보양 천: p 0.74-0.88에 위쪽부터 벗겨져 떨어진다
        if (peel >= 1) return;
        setXf(ctx, R, 'm');
        const top = lerp(-1.08, 0.12, peel);
        ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[4], R.light.tint), 0.12 + 0.35 * R.light.bright);
        ctx.fillRect(-0.36, top, 0.72, 0.14 - top);
        ctx.strokeStyle = 'rgba(14,13,16,0.4)'; ctx.lineWidth = 0.004;
        ctx.beginPath(); for (let i = -6; i <= 6; i++) { ctx.moveTo(i * 0.055, top); ctx.lineTo(i * 0.055 + Math.sin(i) * 0.01, 0.12); } ctx.stroke();
        if (peel > 0) { ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[4], R.light.tint), 0.2 + 0.4 * R.light.bright); ctx.beginPath(); ctx.moveTo(-0.36, top); ctx.quadraticCurveTo(0, top - 0.08 * (1 - peel), 0.36, top); ctx.lineTo(0.36, top + 0.03); ctx.lineTo(-0.36, top + 0.03); ctx.fill(); }
      },
    });
    drawMain(ctx, R);
  },
  hits(V) { const out = []; for (let k = 1; k <= 16; k++) out.push({ id: 'box' + k, anchor: 'box:' + k, show: [0.08, 0.74] }); return out; },
  onHit(id) { const k = +id.slice(3); if (I01.open.has(k)) I01.open.delete(k); else I01.open.add(k); act('i01'); return 'sheet-box' + k; },
};

// ----- 품목 02 이미 구워진 유리 -----
const I02 = { mx: 0.45, base: -0.02, dh: 0.0095 };
SCN.i02 = {
  init() { I02.cell = pickCell((c) => c.color === 4 && c.size > 0.05, [0.02, -0.42]); },
  anchor(n, V) {
    if (n === 'cell:clear') return cellAnchor(I02.cell);
    if (n === 'bay:mullion') return { x: 0.2, y: -0.12 };
    if (n === 'mullion') return { x: I02.mx, y: I02.base - 0.4, layer: 'n' };
    if (n === 'scale') return { x: I02.mx + 0.05, y: I02.base - 30 * I02.dh, layer: 'n' };
    if (n === 'mark') return { x: I02.mx + 0.05, y: I02.base - F.shipMinusCut * I02.dh, layer: 'n' };
    if (n === 'ped') return { x: I02.mx, y: I02.base + 0.05, layer: 'n' };
    if (n === 'cells') return { x: -0.3, y: -0.95 };
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V;
    baseScene(ctx, R, {
      onNear: () => {
        const f = setXf(ctx, R, 'n'); const mx = I02.mx, b = I02.base, dh = I02.dh;
        // 돌 멀리온과 날짜 눈금(0 = 소성 완료일, 30일 한 마디가 기준물)
        ctx.fillStyle = stoneCol(R, 1.3); ctx.fillRect(mx - 0.04, -1.2, 0.08, WORLD.FY + 0.3 + 1.2);
        ctx.strokeStyle = 'rgba(14,13,16,0.85)'; ctx.lineWidth = 1.2 / f.s; ctx.beginPath();
        for (let d = 0; d <= 120; d++) { const y = b - d * dh; const L = d % 30 === 0 ? 0.05 : d % 10 === 0 ? 0.025 : 0.012; ctx.moveTo(mx - 0.04, y); ctx.lineTo(mx - 0.04 + L, y); }
        ctx.stroke();
        ctx.fillStyle = 'rgba(230,224,212,0.22)'; ctx.fillRect(mx + 0.01, b - 30 * dh, 0.02, 30 * dh);
        // 새벽빛 한 줄기가 p 0.5-0.75에 n일 높이까지 오른다
        const n = F.shipMinusCut; const climb = inv(0.5, 0.75, p) * n;
        if (climb > 0) { const g = ctx.createLinearGradient(0, b, 0, b - climb * dh); g.addColorStop(0, 'rgba(217,223,227,0.1)'); g.addColorStop(1, rgbStr(mulLin(GLASS_LIN[1], R.light.tint), 2.2, 0.9)); ctx.fillStyle = g; ctx.fillRect(mx - 0.035, b - climb * dh, 0.03, climb * dh); }
        stamp(ctx, R, 'n', mx + 0.05, b - n * dh, Math.max(6, 0.02 * f.s), evVal(R.sc, 'lock'));
        // 대좌: 미공개 규격 수(24번 칸)는 성적서 없음 → 빈 납틀 하나
        setXf(ctx, R, 'n'); ctx.fillStyle = stoneCol(R, 1.1); ctx.fillRect(mx - 0.07, b, 0.14, 0.1);
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 3 / f.s; ctx.strokeRect(mx - 0.03, b + 0.025, 0.06, 0.05);
      },
    });
    drawEngr(ctx, R, 'i02');
    drawMain(ctx, R);
  },
  canvasDown(R, x, y) { if (inArch(x, y)) { engrave(x, y, 'i02'); act('i02'); I02.pressed = true; return true; } return false; },
  key() { engrave(I02.cell.cx, I02.cell.cy, 'i02'); act('i02'); I02.pressed = true; },
  animating() { return ENGR.some((e) => e.sid === 'i02' && S.t - e.t0 <= 1.25); },
};

// ----- 품목 03 가마의 소성 이력 -----
const I03 = { X0: 9.45, DW: 0.0118, slots: [], frame: { w: 0.5, sill: -0.2, top: -1.1 }, needle: 0.25 };
function dayX(day) { return I03.X0 - day * I03.DW; }
SCN.i03 = {
  init() {
    const fam = DATA.family; I03.fam = fam;
    I03.slots = fam.map((r, k) => ({ x: 9.0 - k * 0.84, r }));
    I03.selfCutDay = F.cutDayFromFirst; I03.selfShipDay = F.shipDayFromFirst;
  },
  anchor(n, V) {
    const fb = I03.frame;
    if (n === 'westwall:near') return { x: 2.1, y: -0.55 };
    if (n.startsWith('plinth:day')) { const k = +n.slice(10); const x = dayX(I03.selfCutDay) - I03.DW / 2; return { x, y: WORLD.FY - 0.13 + 0.035, feature: I03.DW * k }; }
    if (n.startsWith('arch:')) { const k = +n.slice(5); return { x: I03.slots[k].x, y: (fb.sill + fb.top) / 2 }; }
    if (n.startsWith('archfeet:')) { const k = +n.slice(9); return { x: I03.slots[k].x - 0.05, y: WORLD.FY - 0.12, size: 0.6 }; }
    if (n === 'plinth:all') return { x: 6.6, y: V && V.mobile ? 0.9 : 0.42, width: 9.0 };
    if (n === 'chart:end') return { x: -0.5 + 0.62 + 0.0012, y: 0.135 - 0.12 * 0.08 - 0.0008, layer: 'n', feature: 0.004 }; // 서랭 끝 눈금과 평평한 선이 만나는 모서리
    if (n === 'chart') return { x: -0.5, y: 0.2, layer: 'n' };
    if (n.startsWith('plate:')) { const k = +n.slice(6); return { x: I03.slots[k].x, y: fb.top - 0.05 }; }
    if (n.startsWith('gap:')) { const k = +n.slice(4); return { x: (I03.slots[k].x + I03.slots[k + 1].x) / 2, y: -0.3 }; }
    if (n.startsWith('chalk:')) { const k = +n.slice(6); const r = I03.fam[k]; return { x: dayX(F.famDay[k]), y: WORLD.FY + 0.02 }; }
    if (n === 'keystone') return { x: I03.slots[7].x, y: fb.top - 0.02 };
    if (n === 'refw') return { x: I03.slots[0].x, y: fb.sill + 0.06 };
    if (n === 'cutday') return { x: dayX(I03.selfCutDay), y: WORLD.FY - 0.13 };
    if (n === 'zero') return { x: dayX(0), y: WORLD.FY - 0.13 };
    if (n === 'logz') return { px: [V.W * 0.06, V.H * (V.mobile ? 0.58 : 0.66) + 14] };
    if (n === 'needle') { const nx = -0.5 + I03.needle; return { x: nx, y: 0.17, layer: 'n' }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V, sc = R.sc; const fb = I03.frame;
    const ps = baseScene(ctx, R, {
      onWall: () => {
        const f = setXf(ctx, R, 'm'); const vb = viewBox(R, 'm');
        // 굽도리 돌: 서쪽 끝(오른쪽)이 첫 가마 출하일 0
        const py0 = WORLD.FY - 0.13;
        ctx.fillStyle = objCol(R, 1.1); ctx.fillRect(2.4, py0, 11.0 - 2.4, 0.13);
        // 날짜 눈금: 배율에 맞춰 1일·10일·100일·1000일 단위로 다시 새긴다
        const pxDay = I03.DW * f.s; const unit = pxDay >= 5 ? 1 : pxDay * 10 >= 5 ? 10 : pxDay * 100 >= 5 ? 100 : 1000;
        const maxDay = F.sinceFirst;
        const d0 = Math.max(0, Math.floor((I03.X0 - vb[2]) / I03.DW / unit) * unit), d1 = Math.min(maxDay, Math.ceil((I03.X0 - vb[0]) / I03.DW));
        ctx.strokeStyle = 'rgba(14,13,16,0.85)'; ctx.beginPath();
        for (let d = d0; d <= d1; d += unit) { const x = dayX(d); const big = d % (unit * 10) === 0; ctx.moveTo(x, py0); ctx.lineTo(x, py0 + (big ? 0.07 : 0.035)); }
        ctx.lineWidth = Math.max(1 / f.s, I03.DW * 0.06); ctx.stroke();
        if (pxDay > 40) { // 접사: 돌결
          const rnd = mulberry32(77); ctx.strokeStyle = 'rgba(230,224,212,0.08)'; ctx.lineWidth = I03.DW * 0.01;
          for (let i = 0; i < 60; i++) { const x = vb[0] + rnd() * (vb[2] - vb[0]), y = py0 + rnd() * 0.13; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + I03.DW * 0.2, y + I03.DW * 0.05, x + I03.DW * (0.3 + rnd() * 0.5), y + I03.DW * 0.1 * (rnd() - 0.5)); ctx.stroke(); }
        }
        // 이 창의 소성 완료일 하루 한 칸 (기준물)
        ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[2], R.light.tint), 0.9 + R.light.bright, 0.75); ctx.fillRect(dayX(I03.selfCutDay) - I03.DW, py0 + 0.01, I03.DW, 0.05);
        ctx.strokeStyle = 'rgba(230,224,212,0.5)'; ctx.lineWidth = Math.max(1 / f.s, I03.DW * 0.02); ctx.strokeRect(dayX(I03.selfCutDay) - I03.DW, py0 + 0.01, I03.DW, 0.05);
        // 빛웅덩이: p 0.26-0.36 소성 완료일에서 출하일까지 굽도리를 따라 흐른다
        const flow = inv(0.26, 0.36, p);
        if (flow > 0) { const xa = dayX(I03.selfCutDay), xb = dayX(lerp(I03.selfCutDay, I03.selfShipDay, flow)); ctx.fillStyle = rgbStr(R.light.tint, 1.2, 0.45); ctx.fillRect(Math.min(xa, xb), py0 - 0.012, Math.abs(xa - xb) + 0.004, 0.012); }
        // 막힌 아치: 틀 크기는 모두 같고, 개구부 폭만 27번 칸에 비례
        // 카메라가 아치마다 멈춰 서는 자리(시공도의 arch:k 키)에 닿을 때 그 아치가 열린다
        const archAt = (k) => 0.38 + (k * 0.12) / 7;
        for (let k = 0; k < 8; k++) {
          const sl = I03.slots[k]; const r = sl.r; const x = sl.x;
          if (x + 0.4 < vb[0] || x - 0.4 > vb[2]) continue;
          ctx.save(); ctx.translate(x, fb.sill); ctx.scale(fb.w / 0.6, (fb.sill - fb.top) / 1.0);
          if (!r.self) {
            ctx.fillStyle = stoneCol(R, 1.5); ctx.fill(ARCH_PATH);
            const open = smooth(inv(archAt(k) - 0.009, archAt(k) + 0.003, p));
            if (open > 0) { const ow = (r.context / 1e6) * 0.52 * open; ctx.save(); ctx.clip(ARCH_PATH); ctx.fillStyle = rgbStr(R.light.tint, 1.1, 0.85); ctx.fillRect(-ow / 2, -1, ow, 1); ctx.restore(); }
            ctx.strokeStyle = PAL.lead; ctx.lineWidth = 6 / f.s / (fb.w / 0.6); ctx.stroke(ARCH_PATH);
          } else {
            // 이 창의 자리: 막지 않은 빈 아치(실제 창은 회랑 가운데 있다)
            ctx.fillStyle = 'rgba(14,13,16,0.55)'; ctx.fill(ARCH_PATH);
            ctx.strokeStyle = 'rgba(230,224,212,0.7)'; ctx.setLineDash([0.04, 0.03]); ctx.lineWidth = 3 / f.s / (fb.w / 0.6); ctx.stroke(ARCH_PATH); ctx.setLineDash([]);
          }
          ctx.restore();
          // 명판 도장
          if (!r.self) stamp(ctx, R, 'm', x + 0.2, fb.top + 0.08, Math.max(4, 0.025 * f.s), evVal(sc, 'arch', k));
          setXf(ctx, R, 'm');
          // 납선 지시선: 아치에서 제 출하일 눈금까지
          const dx = dayX(F.famDay[k]);
          ctx.strokeStyle = 'rgba(14,13,16,0.8)'; ctx.lineWidth = 1.5 / f.s; ctx.beginPath(); ctx.moveTo(x, fb.sill); ctx.lineTo(dx, py0); ctx.stroke();
          // 단가의 빛 띠 두 줄 (입력·출력), $1 = 0.006
          const band = inv(0.5, 0.56, p);
          if (band > 0) { ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[2], R.light.tint), 1.4, 0.9); ctx.fillRect(x - 0.22, fb.sill + 0.03, r.input * 0.006 * band, 0.012); ctx.fillRect(x - 0.22, fb.sill + 0.05, r.output * 0.006 * band, 0.012); }
          // 분필 선: 출하일 눈금에서 소성 완료일 눈금까지 거슬러
          const chalk = inv(0.52, 0.62, p);
          if (chalk > 0 && F.famLag[k] !== null) { const xa = dx, xb = dayX(F.famDay[k] - F.famLag[k] * chalk); ctx.strokeStyle = 'rgba(230,224,212,0.75)'; ctx.lineWidth = 2.2 / f.s; ctx.setLineDash([0.012, 0.006]); ctx.beginPath(); ctx.moveTo(xa, py0 + 0.1); ctx.lineTo(xb, py0 + 0.1); ctx.stroke(); ctx.setLineDash([]); }
        }
        // 머릿돌의 납 점 = 같은 가마 창 수(5번 칸)
        const ks = I03.slots[7];
        for (let i = 0; i < DATA.cells[4].v.count; i++) { ctx.fillStyle = PAL.lead; ctx.beginPath(); ctx.arc(ks.x - 0.07 + i * 0.02, fb.top - 0.04, 0.006, 0, TAU); ctx.fill(); }
        // 오른쪽 기준 폭 새김 (가장 큰 값 = 틀 안쪽 폭 전체)
        ctx.strokeStyle = 'rgba(230,224,212,0.5)'; ctx.lineWidth = 1 / f.s; ctx.beginPath(); ctx.moveTo(I03.slots[0].x - 0.26, fb.sill + 0.12); ctx.lineTo(I03.slots[0].x + 0.26, fb.sill + 0.12); ctx.stroke();
        // 빛 띠 기준 $10
        ctx.fillStyle = 'rgba(230,224,212,0.5)'; ctx.fillRect(I03.slots[0].x + 0.12, fb.sill + 0.09, 10 * 0.006, 0.006);
      },
      onNear: () => {
        // 비계 난간의 가마 온도 기록지 (곡선 모양과 눈금 간격은 설명용)
        const f = setXf(ctx, R, 'n'); const x0 = -0.5, x1 = 0.5, y0 = 0.0, y1 = 0.15;
        ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[4], R.light.tint), 0.35 + 0.5 * R.light.bright); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        const cx = (u) => x0 + u * (x1 - x0), cy = (v) => y1 - 0.015 - v * (y1 - y0 - 0.03);
        // 접사: 기록지 모눈(눈금 간격이 화면에서 8px을 넘을 때만)
        const gA = 0.18 * clamp((f.s * 0.001 - 8) / 30, 0, 1);
        if (gA > 0) {
          const vb = viewBox(R, 'n'), g1 = 0.001, xa = Math.max(vb[0], x0), xb = Math.min(vb[2], x1), ya = Math.max(vb[1], y0), yb = Math.min(vb[3], y1);
          if (xb > xa && yb > ya) {
            ctx.strokeStyle = `rgba(163,40,61,${gA.toFixed(3)})`; ctx.lineWidth = 1 / f.s; ctx.beginPath();
            for (let gx = Math.ceil(xa / g1) * g1; gx < xb; gx += g1) { ctx.moveTo(gx, ya); ctx.lineTo(gx, yb); }
            for (let gy = Math.ceil(ya / g1) * g1; gy < yb; gy += g1) { ctx.moveTo(xa, gy); ctx.lineTo(xb, gy); }
            ctx.stroke();
          }
        }
        ctx.strokeStyle = 'rgba(14,13,16,0.85)'; ctx.lineWidth = Math.max(2 / f.s, Math.min(0.0003, 22 / f.s)); ctx.lineJoin = 'round'; ctx.beginPath();
        const curve = (u) => (u < 0.3 ? u / 0.3 : u < 0.5 ? 1 : u < 0.62 ? 1 - ((u - 0.5) / 0.12) * 0.92 : 0.08);
        for (let i = 0; i <= 200; i++) { const u = i / 200; const v = curve(u); if (!i) ctx.moveTo(cx(u), cy(v)); else ctx.lineTo(cx(u), cy(v)); }
        ctx.stroke();
        // 소성 완료일(서랭 끝)과 출하일 세로 눈금, 그 뒤는 날짜 비례
        const uShip = 0.62 + (F.shipMinusCut / F.sinceCut) * 0.38;
        ctx.strokeStyle = 'rgba(14,13,16,0.9)'; ctx.lineWidth = Math.max(1.5 / f.s, Math.min(0.00012, 8 / f.s)); ctx.beginPath(); ctx.moveTo(cx(0.62), y0); ctx.lineTo(cx(0.62), y1); ctx.moveTo(cx(uShip), y0); ctx.lineTo(cx(uShip), y1); ctx.stroke();
        if (f.s > 2 * 0.9 * V.H) { // 접사: 종이 섬유를 따라 번진 잉크 털, 펜이 멈칫한 모서리에 고인 잉크
          const mk = clamp((f.s / (0.9 * V.H) - 2) / 30, 0, 1), xc = cx(0.62), yc = cy(0.08), hw = Math.min(0.00015, 11 / f.s);
          const rnd = mulberry32(5150); ctx.strokeStyle = `rgba(14,13,16,${(0.5 * mk).toFixed(3)})`; ctx.lineWidth = Math.max(0.7 / f.s, 0.00002); ctx.beginPath();
          for (let i = 0; i < 160; i++) { const x = xc - 0.0006 + rnd() * 0.01, side = rnd() < 0.5 ? -1 : 1, len = 0.00006 + Math.pow(rnd(), 2) * 0.0005, y = yc + side * hw * 0.9; ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * len, y + side * len); }
          ctx.stroke();
          ctx.fillStyle = `rgba(14,13,16,${(0.85 * mk).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(xc + hw * 0.4, yc - hw * 0.2, hw * 2.1, hw * 1.6, 0.3, 0, TAU); ctx.fill();
        }
        // 바늘 (독자가 끄는 값, 스크롤이 덮어쓰지 않는다)
        const nx = cx(I03.needle); ctx.strokeStyle = PAL.glass[0]; ctx.lineWidth = 2 / f.s; ctx.beginPath(); ctx.moveTo(nx, y0 - 0.02); ctx.lineTo(nx, y1); ctx.stroke();
      },
    });
    // 자릿수 줌 동안 화면 귀퉁이의 로그 눈금 (1 · 10 · 100 · 1000일)
    const lz = p >= 0.26 && p <= 0.36;
    if (lz) {
      setScreen(ctx, R); const x = V.W * 0.06, y = V.H * (V.mobile ? 0.58 : 0.66), w = V.W * 0.28;
      ctx.strokeStyle = 'rgba(230,224,212,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y);
      for (let i = 0; i <= 3; i++) { ctx.moveTo(x + (w * i) / 3, y - 6); ctx.lineTo(x + (w * i) / 3, y + 6); } ctx.stroke();
      const u = clamp(Math.log10(I03.DW * 0 + 1 + 99 * inv(0.26, 0.36, p) * 10) / 3, 0, 1);
      ctx.fillStyle = PAL.glass[2]; ctx.beginPath(); ctx.arc(x + w * u, y, 5, 0, TAU); ctx.fill();
    }
    drawMain(ctx, R);
  },
  hits(V) { const out = []; for (let k = 0; k < 8; k++) out.push({ id: 'arch' + k, anchor: 'arch:' + k, show: [0.36, 0.64] }); return out; },
  onHit(id) { act('i03'); return 'sheet-' + id; },
  // 바늘: 독자만 옮긴다(좌우 방향키, 가로 끌기). 서랭 끝(0.62)을 넘으면 '식음' 구간
  slide(du) { const v = clamp(I03.needle + du, 0, 1); if (v !== I03.needle) { I03.needle = v; act('i03'); } S.dirty = true; },
  dragTo(R, sx, sy, dx) { const f = layerXf(R, 'n'); SCN.i03.slide(dx / f.s); },
  value() { return I03.needle; },
  valueText() { const u = I03.needle; return u < 0.3 ? '승온' : u < 0.5 ? '유지' : u < 0.62 ? '서랭' : DATA.text.deco.i03[0]; },
};

// ----- 전환 1 권운: 품목 3의 계량 조각이 품목 4의 자리로 옮겨 앉는다 -----
function piecesPath(n, from, to, u, order) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const k = order ? order[i] : i;
    const t = smooth(clamp(u * 1.6 - (k / n) * 0.6, 0, 1));
    const a = from(i), b = to(i);
    const cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - 0.12 * Math.abs(a[0] - b[0]);
    const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * cx + t * t * b[0];
    const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * cy + t * t * b[1];
    out.push([x, y, t, a[2] !== undefined ? lerp(a[2], b[2], t) : 1, lerp(a[3] || 1, b[3] || 1, t)]);
  }
  return out;
}
function drawPieces(ctx, R, pts, col, label) {
  setScreen(ctx, R); const V = R.V; const u = Math.min(V.W, V.H) / 900;
  ctx.font = `${Math.round(11 * Math.max(1, u))}px "Nanum Myeongjo",serif`;
  for (let i = 0; i < pts.length; i++) {
    const [x, y, t, w, h] = pts[i];
    ctx.fillStyle = col(i, t); ctx.fillRect(x - (w * u) / 2, y - (h * u) / 2, w * u, h * u);
    ctx.strokeStyle = PAL.lead; ctx.lineWidth = 1.5; ctx.strokeRect(x - (w * u) / 2, y - (h * u) / 2, w * u, h * u);
    if (label) { ctx.fillStyle = 'rgba(230,224,212,0.9)'; ctx.fillText(String(i + 1), x + (w * u) / 2 + 3, y - (h * u) / 2 + 6); }
  }
}
function cloudSheet(ctx, R, kind, x, y, scale, a) {
  const f = setXf(ctx, R, 'f');
  ctx.globalAlpha = a;
  if (kind === 'cirrus') {
    ctx.strokeStyle = rgbStr(mixLin(GLASS_LIN[4], R.light.tint, 0.5), 0.7 + 0.5 * R.light.bright); ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { ctx.lineWidth = (0.006 + h01(i, 5) * 0.01) * scale; ctx.beginPath(); const yy = y + i * 0.02 * scale; ctx.moveTo(x - 0.5 * scale, yy); ctx.bezierCurveTo(x - 0.2 * scale, yy - 0.05 * scale, x + 0.2 * scale, yy + 0.04 * scale, x + (0.4 + h01(i, 9) * 0.3) * scale, yy - 0.06 * scale); ctx.stroke(); }
  } else {
    const base = kind === 'cumulus' ? mixLin(GLASS_LIN[4], [1, 1, 1], 0.3) : mixLin(GLASS_LIN[0], GLASS_LIN[2], 0.4);
    for (let i = 0; i < 18; i++) {
      const cx = x + (h01(i, 13) - 0.5) * 0.9 * scale, cy = y - h01(i, 17) * (kind === 'cumulus' ? 0.5 : 0.12) * scale, r = (0.08 + h01(i, 19) * 0.12) * scale;
      ctx.fillStyle = rgbStr(mulLin(base, R.light.tint), kind === 'cumulus' ? 0.6 + 0.6 * R.light.bright : 0.9);
      ctx.beginPath(); ctx.ellipse(cx, cy, r * (kind === 'stratus' ? 2.4 : 1), r, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
SCN.t1 = {
  draw(ctx, R) {
    const p = R.p, V = R.V;
    const front = inv(0.12, 0.62, p) * 1.25, trail = inv(0.62, 0.92, p) * 1.25;
    const ang = (135 * Math.PI) / 180; // 오른쪽 위에서 비스듬히
    const shade = bandFn(V, ang, trail, front, 0.18);
    const sw = shadeWorld(R, shade);
    baseScene(ctx, R, {
      farExtra: () => { cloudSheet(ctx, R, 'cirrus', lerp(1.6, -1.2, p), -1.05, 1.2, 0.85); },
      pool: { shade: sw }, rays: { shade: sw }, noItemNo: true,
      win: { cellFill: (c, cols) => { const s = w2s(R, 'm', c.cx, c.cy); const k = shade(s[0], s[1]); return k > 0.5 ? rgbStr(mulLin(GLASS_LIN[c.color], R.light.tint), 0.55) : cols[c.color]; } },
    });
    // 그늘의 면 (권운은 얇아 셀 색이 옅게 남는다)
    if (front > 0) drawBand(ctx, R, ang, trail, front, 0.18, '14,13,16', 0.5);
    // 묶음 이름이 구름 틈으로
    if (p > 0.38 && p < 0.7) { const s = w2s(R, 'f', 0.1, -0.9); setScreen(ctx, R); ctx.font = `${Math.round(V.min * 0.06)}px "Nanum Myeongjo",serif`; ctx.fillStyle = 'rgba(230,224,212,0.6)'; ctx.textAlign = 'center'; ctx.fillText('오전', s[0], s[1]); ctx.textAlign = 'left'; }
    // 품목 3의 개구부·빛 띠 조각(번호 순)이 품목 4의 대역 이름표 칸과 판유리 한도 자리로
    const n = 11; const u = inv(0.28, 0.72, p);
    const g = specGeom(V);
    const from = (i) => (i < 7 ? [V.W * (0.08 + i * 0.045), V.H * 0.78, 10, 34] : [V.W * (0.1 + (i - 7) * 0.06), V.H * 0.85, 30, 8]);
    const to = (i) => (i < 10 ? [g.x0 + 8 + 22 + (i % 5) * Math.min(54, g.fullW / 5.4), g.top - (2 - Math.floor(i / 5)) * 50 + 23, 26, 14] : [V.W * 0.5, V.H * 0.62, 44, 44]);
    if (u > 0) {
      const pts = piecesPath(n, from, to, u);
      drawPieces(ctx, R, pts, (i, t) => { const s = shade(pts[i][0], pts[i][1]); const lit = t >= 1 && p > 0.7 ? 1 : 0.6 - 0.3 * s; return rgbStr(mulLin(i < 7 ? GLASS_LIN[4] : GLASS_LIN[2], R.light.tint), lit * 1.2); }, true);
    }
  },
};
