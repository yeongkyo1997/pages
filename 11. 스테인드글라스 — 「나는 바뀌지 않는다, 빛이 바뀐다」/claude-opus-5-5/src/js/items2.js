// ===== 품목 장면 (2/4): 품목 04 · 05 · 06, 전환 2 =====

// ----- 품목 04 투과율 곡선 -----
const I04 = { sel: null, ruby: null, mono: null, slots: [] };
function monoCols() {
  let my = 0; for (const c of CMF) my = Math.max(my, c[1]);
  return CMF.map((c) => { const l = xyzLin(c); const m = Math.max(l[0], l[1], l[2], 1e-6); const k = 0.25 + 0.75 * Math.sqrt(Math.max(0, c[1]) / my); return [(l[0] / m) * k, (l[1] / m) * k, (l[2] / m) * k]; });
}
function specGeom(V) {
  const top = V.H * (V.mobile ? 0.44 : 0.52), h = V.H * 0.22, fullW = Math.min(V.W * 0.9, 980);
  return { top, h, fullW, x0: V.W / 2 - fullW / 2, strip: h * 0.24 };
}
function bandOpen(p) { return smooth(inv(0.12, 0.22, p)) * (1 - smooth(inv(0.62, 0.7, p))); }
SCN.i04 = {
  init() { I04.ruby = pickCell((c) => c.color === 0 && c.size > 0.05, [-0.06, -0.55]); I04.sel = I04.ruby; I04.mono = monoCols(); },
  anchor(n, V) {
    if (n === 'cell:ruby') return cellAnchor(I04.ruby);
    if (n === 'ruby:colloid') return { x: I04.ruby.cx, y: I04.ruby.cy, feature: 0.004 };
    if (n === 'floor:samples') { projF(0, 0.3, _a); return { x: _a[0], y: _a[1] - 0.04 }; }
    if (n === 'plate') { projF(0, 1.6, _a); return { x: _a[0] - 0.3, y: _a[1] - 0.66 }; }
    if (n === 'ref') { projF(0.62, 1.6, _a); return { x: _a[0], y: _a[1] - 0.12 }; }
    if (n === 'samples') { projF(0, 0.3, _a); return { x: _a[0], y: _a[1] + 0.03 }; }
    if (n.startsWith('slotrow:')) { const g = specGeom(V); const r = +n.slice(8); return { px: [g.x0 + 8 + 5 * Math.min(54, g.fullW / 5.4) + 10, g.top - (2 - r) * 50 + 4] }; }
    if (n === 'spec') { const g = specGeom(V); return { px: [g.x0, g.top + g.h + 10] }; }
    if (n.startsWith('pick:')) return SCN.i04.hitAnchor(n);
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V;
    const cols = glassCols(R);
    baseScene(ctx, R, {
      onFloor: () => {
        // 바닥 색 견본 원 다섯 개: 21표본 적분 색(광원 × 투과율 × 등색 함수)
        const f = setXf(ctx, R, 'm'); const inten = R.light.direct * (0.45 + 0.75 * R.light.bright);
        for (let i = 0; i < 5; i++) {
          const X = -0.6 + i * 0.3; projF(X, 0.3, _a); const t = WORLD.ZE / (WORLD.ZE - 0.3);
          ctx.fillStyle = rgbStr(specRGB(R.light.cct, i), Math.max(0.25, inten * 1.3));
          ctx.beginPath(); ctx.ellipse(_a[0], _a[1], 0.1 * t, 0.1 * t * 0.36, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = PAL.lead; ctx.lineWidth = 3 / f.s; ctx.stroke();
        }
        // 판유리 한도의 빛 판(정사각, 화면에 바로 선 판)과 100만 px 기준판: 면적이 실제 비례
        const a = 0.075, s = f.s; projF(0, 1.6, _a); const bx = _a[0], by = _a[1];
        const side = a * 8; const fill = inv(0.75, 0.92, p);
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 4 / s; ctx.strokeRect(bx - side / 2, by - side, side, side);
        ctx.strokeStyle = 'rgba(230,224,212,0.35)'; ctx.lineWidth = 1 / s; ctx.strokeRect(bx - side / 2, by - side, side, side);
        if (fill > 0) { ctx.fillStyle = rgbStr(specRGB(R.light.cct, 4), 0.55 + 0.6 * R.light.bright, 0.9); ctx.fillRect(bx - side / 2, by - side * fill, side, side * fill); }
        stamp(ctx, R, 'm', bx + side / 2 - 0.03, by - side + 0.03, Math.max(5, 0.02 * s), evVal(R.sc, 'lock'));
        setXf(ctx, R, 'm'); projF(0.62, 1.6, _b);
        ctx.fillStyle = rgbStr(specRGB(R.light.cct, 4), 0.55 + 0.6 * R.light.bright, 0.9); ctx.fillRect(_b[0] - a / 2, _b[1] - a, a, a);
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 3 / s; ctx.strokeRect(_b[0] - a / 2, _b[1] - a, a, a);
      },
      onWindow: () => {
        const f = setXf(ctx, R, 'm');
        ctx.strokeStyle = PAL.glass[2]; ctx.lineWidth = 2 / f.s; ctx.stroke(I04.sel.path);
        // B4 접사: 루비 유리 속 금 콜로이드 알갱이(모양과 크기는 설명용)
        if (f.s > 20 * 0.9 * V.H) {
          const c = I04.ruby; const n = TIERS[S.tier].colloid; const rnd = mulberry32(0xC0110 + c.i);
          ctx.save(); ctx.clip(c.path);
          for (let i = 0; i < n; i++) {
            const x = c.cx + (rnd() - 0.5) * 0.014, y = c.cy + (rnd() - 0.5) * 0.014, r = 0.00002 + rnd() * 0.00005;
            ctx.fillStyle = i % 3 ? 'rgba(120,60,20,0.75)' : 'rgba(200,140,60,0.7)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
      },
    });
    // 분광 띠: 화면 아래쪽, 높이 22%
    const open = bandOpen(p);
    if (open > 0.001) {
      const g = specGeom(V); setScreen(ctx, R);
      const w = g.fullW * open, x0 = V.W / 2 - w / 2, X = (i) => g.x0 + (i / 20) * g.fullW;
      ctx.fillStyle = PAL.stone; ctx.fillRect(x0 - 10, g.top - 110, w + 20, g.h + 130);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, g.top - 112, w, g.h + 134); ctx.clip();
      const ill = illum(R.light.cct); let im = 0; for (const v of ill) im = Math.max(im, v);
      const sweep = inv(0.38, 0.55, p), cutL = 380 + 220 * sweep;
      const cw = g.fullW / 20;
      for (let i = 0; i < 21; i++) {
        let k = ill[i] / im; if (WL[i] < cutL) k *= TRANS[0][i];
        ctx.fillStyle = rgbStr(I04.mono[i], 1.6 * k); ctx.fillRect(X(i) - cw / 2, g.top, cw + 0.5, g.strip);
      }
      const gy0 = g.top + g.strip + 12, gy1 = g.top + g.h - 22, gh = gy1 - gy0;
      ctx.strokeStyle = 'rgba(230,224,212,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.x0, gy1); ctx.lineTo(g.x0 + g.fullW, gy1); ctx.moveTo(g.x0, gy1); ctx.lineTo(g.x0, gy0); ctx.stroke();
      ctx.font = '12px "Nanum Myeongjo",serif'; ctx.fillStyle = PAL.text; ctx.textBaseline = 'top';
      for (const l of [400, 500, 600, 700]) { const x = g.x0 + ((l - 380) / 400) * g.fullW; ctx.fillRect(x, gy1, 1, 5); ctx.fillText(String(l), x - 10, gy1 + 6); }
      ctx.fillText('nm', g.x0 + g.fullW - 18, gy1 + 6); ctx.fillText('0', g.x0 - 12, gy1 - 7);
      const gi = I04.sel.color;
      ctx.beginPath(); ctx.moveTo(X(0), gy1);
      for (let i = 0; i < 21; i++) ctx.lineTo(X(i), gy1 - (ill[i] / im) * TRANS[gi][i] * gh);
      ctx.lineTo(X(20), gy1); ctx.closePath(); ctx.fillStyle = cols[gi]; ctx.fill();
      ctx.beginPath(); for (let i = 0; i < 21; i++) { const y = gy1 - (ill[i] / im) * gh; if (!i) ctx.moveTo(X(i), y); else ctx.lineTo(X(i), y); }
      ctx.strokeStyle = PAL.text; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); for (let i = 0; i < 21; i++) { const y = gy1 - TRANS[gi][i] * gh; if (!i) ctx.moveTo(X(i), y); else ctx.lineTo(X(i), y); }
      ctx.strokeStyle = PAL.lead; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(230,224,212,0.45)'; ctx.lineWidth = 1; ctx.stroke();
      // 대역 이름표 칸: 받는 것 / 내보내는 것, 빛이 든 칸만 유리
      const lit = DATA.bands;
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) {
        const x = g.x0 + 8 + k * Math.min(54, g.fullW / 5.4), y = g.top - (2 - r) * 50 + 8;
        if (lit[r][k]) { ctx.fillStyle = cols[4]; ctx.fillRect(x, y, 44, 30); }
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 4; ctx.strokeRect(x, y, 44, 30); ctx.strokeStyle = 'rgba(230,224,212,0.4)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, 44, 30);
      }
      ctx.restore();
    }
    drawMain(ctx, R);
  },
  canvasDown(R, x, y) { const c = cellAt(S.glass, x, y); if (!c) return false; I04.sel = c; act('i04'); S.dirty = true; return true; },
  hits() { return [0, 1, 2, 3, 4].map((gi) => ({ id: 'pick' + gi, anchor: 'pick:' + gi, show: [0.18, 0.62], label: DATA.text.glassNames[gi] + ' 셀 고르기' })); },
  onHit(id) { const gi = +id.slice(4); const c = pickCell((c) => c.color === gi && c.size > 0.04, [0, -0.5]); I04.sel = c; act('i04'); S.dirty = true; return null; },
  hitAnchor(n) { const gi = +n.slice(5); const c = pickCell((c) => c.color === gi && c.size > 0.04, [0, -0.5]); return { x: c.cx, y: c.cy }; },
};

// ----- 품목 05 정정 내역 -----
const I05 = { r: 0, grabbed: false, sealBroken: false, rowP: [], firstDiff: 8, y: (r) => -0.97 + (r * 0.94) / 43, gap: 0.008 };
function i05Light(p) { const s = sunAtKeys(S.byId.i05.sun, p); return lightState(s[0], s[1], null, p); }
function i05Floor(L, x, y, out) { floorHit(L, x, y, _b); return proj3(_b[0], WORLD.FY, _b[1], out); }
function sheetEdge(p) { return p < 0.85 ? lerp(-1.12, 0.08, smooth(inv(0.12, 0.3, p))) : lerp(0.08, -1.12, smooth(inv(0.85, 0.98, p))); }
SCN.i05 = {
  init(sc) {
    const rows = DATA.corr; I05.rows = rows;
    I05.diff = rows.map((r, i) => (r.status === 'diff' ? i : -1)).filter((i) => i >= 0);
    I05.firstDiff = I05.diff[0];
  },
  resize(V) {
    // 카메라가 행 그림자 위를 지나는 p를 계산해 판유리 사건과 확정 문턱을 둔다
    const sc = S.byId.i05; const ks = sc._keys; if (!ks) return;
    const a = ks.find((k) => Math.abs(k.p - 0.4) < 1e-6), b = ks.find((k) => Math.abs(k.p - 0.62) < 1e-6);
    const L = i05Light(0.51).L;
    I05.rowP = I05.rows.map((r, i) => {
      i05Floor(L, 0, I05.y(i), _a); const t = clamp((_a[1] - a.y) / (b.y - a.y), 0, 1);
      let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (smooth(m) < t) lo = m; else hi = m; }
      return 0.4 + 0.22 * lo;
    });
    const dp = I05.diff.map((i) => I05.rowP[i]);
    sc.fill = [dp[0] - 0.01, dp[dp.length - 1]];
    const keep = (sc._ev || []).filter((e) => e.name === 'seal');
    sc._ev = keep.concat(dp.map((p, k) => ({ p, name: k === dp.length - 1 ? 'lock' : 'pane', px: k === dp.length - 1 ? 5 : 0, on: false, y: 0, vy: 0, kick: -10, dir: 1 })));
  },
  anchor(n, V) {
    const L = i05Light(0.51).L;
    if (n === 'scaffold') return { x: 0, y: -0.62, layer: 'n' };
    if (n === 'rows:top') { i05Floor(i05Light(0.4).L, 0, I05.y(0), _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'rows:bottom') { i05Floor(i05Light(0.62).L, 0, I05.y(43), _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'gap') return { x: 0.1, y: I05.y(I05.firstDiff) + I05.gap / 2, feature: I05.gap * 1.6, layer: 'n' };
    if (n === 'seal') return { x: -0.17, y: -1.13, layer: 'n' };
    if (n === 'head:mem') return { x: -0.3, y: -1.2, layer: 'n' };
    if (n === 'head:src') return { x: 0.06, y: -1.2, layer: 'n' };
    if (n === 'ruler') { const Lr = i05Light(S.byId.i05.pl ? S.byId.i05.pl.m : 0.5).L; i05Floor(Lr, 0.32, I05.y(I05.r), _a); return { x: _a[0] + 0.02, y: _a[1] - 0.02 }; }
    if (n === 'rulerhead') { const Lr = i05Light(S.byId.i05.pl ? S.byId.i05.pl.m : 0.5).L; i05Floor(Lr, -0.62, I05.y(I05.r), _a); return { x: _a[0], y: _a[1] + 0.03 }; }
    if (n === 'unknown') { i05Floor(L, 0.18, I05.y(0), _a); return { x: _a[0], y: _a[1] + 0.01 }; }
    if (n === 'floorlist') { projF(-0.6, 0.5, _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V, sc = R.sc;
    if (p >= 0.12) I05.sealBroken = true;
    const edge = sheetEdge(p);
    const ps = baseScene(ctx, R, {
      noNear: true,
      onFloor: (ps) => {
        if (!ps) return;
        const f = setXf(ctx, R, 'm'); const L = ps.L; const dir = R.light.direct;
        // 행 그림자 두 겹: 같으면 한 줄, 다르면 일정한 간격으로 벌어진 두 줄, 기억이 '모름'이면 성적서 쪽 한 줄
        ctx.lineCap = 'butt';
        for (let i = 0; i < 44; i++) {
          const r = I05.rows[i]; const y = I05.y(i); if (y > edge) continue;
          const lines = [];
          if (r.status !== 'empty') lines.push([y, 'src']);
          if (r.status === 'same') lines.push([y, 'mem']);
          if (r.status === 'diff') lines.push([y + I05.gap, 'mem']);
          for (const [yy, kind] of lines) {
            i05Floor(L, -0.29, yy, _a); i05Floor(L, 0.29, yy, _b);
            ctx.strokeStyle = kind === 'mem' ? `rgba(14,13,16,${0.75 * dir})` : `rgba(14,13,16,${0.45 * dir})`;
            ctx.lineWidth = (kind === 'mem' ? 0.006 : 0.0035) * (1 + 0.6 * (1 - y));
            ctx.beginPath(); ctx.moveTo(_a[0], _a[1]); ctx.lineTo(_b[0], _b[1]); ctx.stroke();
          }
          if (r.status === 'empty') { i05Floor(L, -0.29, y, _a); i05Floor(L, 0.29, y, _b); ctx.setLineDash([0.01, 0.01]); ctx.strokeStyle = `rgba(14,13,16,${0.3 * dir})`; ctx.lineWidth = 0.002; ctx.beginPath(); ctx.moveTo(_a[0], _a[1]); ctx.lineTo(_b[0], _b[1]); ctx.stroke(); ctx.setLineDash([]); }
        }
        // 대조 자: 닿은 행을 따라 눕고, 머리에 납틀 마흔네 칸
        const yr = I05.y(I05.r);
        const pts = [[-0.7, yr - 0.006], [0.7, yr - 0.006], [0.7, yr + 0.006], [-0.7, yr + 0.006]].map(([x, y]) => i05Floor(L, x, y, [0, 0]));
        ctx.fillStyle = stoneCol(R, 1.9); ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = I05.grabbed ? PAL.glass[2] : PAL.lead; ctx.lineWidth = 2 / f.s; ctx.stroke();
        i05Floor(L, -0.7, yr, _a); i05Floor(L, 0.7, yr, _b); const ux = (_b[0] - _a[0]) / 1.4;
        // 눈금(0에서 시작) 0.1마다
        ctx.strokeStyle = 'rgba(14,13,16,0.9)'; ctx.lineWidth = 1 / f.s; ctx.beginPath();
        for (let k = 0; k <= 14; k++) { const x = _a[0] + k * 0.1 * ux; ctx.moveTo(x, _a[1] - 0.004); ctx.lineTo(x, _a[1] + (k % 5 ? 0.002 : 0.006)); } ctx.stroke();
        // 머리 납틀: 어긋난 행이 지날 때마다 판유리 한 장
        const panes = evList(sc, 'pane').concat(evList(sc, 'lock'));
        const hx = _a[0] - 0.25 * ux, hy = _a[1] - 0.05, cw = 0.0105;
        for (let k = 0; k < 44; k++) {
          const x = hx + (k % 22) * cw, y = hy + Math.floor(k / 22) * cw;
          const e = panes[k]; if (e && e.y > 0.01) { ctx.fillStyle = cols4(R, e.y); ctx.fillRect(x, y + cw * (1 - Math.min(1, e.y)), cw, cw * Math.min(1.12, e.y)); }
          ctx.strokeStyle = PAL.lead; ctx.lineWidth = Math.max(1 / f.s, 0.0012); ctx.strokeRect(x, y, cw, cw);
        }
        // 수가 있는 행: 자 위의 두 점(기억 ○, 성적서 ●)
        const cm = I05.rows[I05.r] && I05.rows[I05.r].cmp;
        if (cm) {
          const pos = cmpPos(cm); const sx = (v) => _a[0] + 0.05 * ux + v * 1.2 * ux;
          ctx.lineWidth = 2 / f.s; ctx.strokeStyle = PAL.text; ctx.setLineDash([0.006, 0.004]); ctx.beginPath(); ctx.arc(sx(pos.m), _a[1] - 0.016, 0.011, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(sx(pos.s), _a[1] - 0.016, 0.009, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8c8890'; ctx.stroke();
        }
        // 종이가 다시 말린 뒤 바닥에 남는 정정 내역(어긋난 행)
        const keepA = inv(0.88, 0.98, p);
        if (keepA > 0) {
          for (let k = 0; k < I05.diff.length; k++) { projF(-0.95, 0.42 + k * 0.07, _a); ctx.fillStyle = `rgba(14,13,16,${0.7 * keepA})`; ctx.fillRect(_a[0], _a[1], 0.34, 0.006); ctx.fillStyle = `rgba(163,40,61,${0.8 * keepA})`; ctx.fillRect(_a[0], _a[1] + 0.012, 0.34, 0.003); }
        }
      },
    });
    // 근경: 비계와 밑그림 두 장(기름 먹인 반투명 종이)
    drawNear(ctx, R, { cols: [-3.4, -1.55, 1.55, 3.4] });
    const f = setXf(ctx, R, 'n');
    const paper = mulLin(GLASS_LIN[4], R.light.tint);
    for (const [k, dx] of [[0, -0.012], [1, 0.012]]) {
      const x0 = -0.33 + dx, x1 = 0.33 + dx, top = -1.12;
      ctx.fillStyle = '#6b6870'; ctx.fillRect(x0 - 0.03, top - 0.025, x1 - x0 + 0.06, 0.018);
      if (edge > top + 0.002) {
        ctx.fillStyle = rgbStr(paper, 0.5 + 0.45 * R.light.bright, k ? 0.34 : 0.4); ctx.fillRect(x0, top, x1 - x0, edge - top);
        for (let i = 0; i < 44; i++) {
          const r = I05.rows[i]; const y = I05.y(i); if (y > edge) break;
          if (k === 1 && r.status !== 'empty') { ctx.fillStyle = 'rgba(163,40,61,0.75)'; ctx.fillRect(x0 + 0.03, y - 0.0012, x1 - x0 - 0.06, 0.0024); }
          if (k === 0 && (r.status === 'same' || r.status === 'diff')) { const yy = r.status === 'diff' ? y + I05.gap : y; ctx.fillStyle = 'rgba(14,13,16,0.85)'; ctx.fillRect(x0 + 0.03, yy - 0.0018, x1 - x0 - 0.06, 0.0036); }
        }
        // 말린 끝
        ctx.fillStyle = rgbStr(paper, 0.7 + 0.4 * R.light.bright); ctx.fillRect(x0 - 0.01, edge - 0.012, x1 - x0 + 0.02, 0.024);
      }
    }
    // 접사: 기름 먹인 종이의 섬유 결, 먹선 가장자리를 따라 섬유로 번진 털(두 장을 다 그린 뒤 한 번)
    const y0d = I05.y(I05.firstDiff);
    if (f.s > 12 * 0.9 * V.H && edge > y0d + I05.gap) {
      const mk = clamp((f.s / (0.9 * V.H) - 12) / 20, 0, 1); const rnd = mulberry32(5005);
      ctx.strokeStyle = `rgba(230,224,212,${(0.16 * mk).toFixed(3)})`; ctx.lineWidth = 0.00004; ctx.beginPath();
      for (let i = 0; i < 260; i++) { const x = 0.1 + (rnd() - 0.5) * 0.05, y = y0d + (rnd() - 0.5) * 0.03, Lf = 0.003 + rnd() * 0.01, bd = (rnd() - 0.5) * 0.0016; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Lf / 2, y + bd, x + Lf, y + bd * 0.3 + (rnd() - 0.5) * 0.0008); }
      ctx.stroke();
      const yi = y0d + I05.gap, hw = 0.0018;
      ctx.strokeStyle = `rgba(14,13,16,${(0.5 * mk).toFixed(3)})`; ctx.lineWidth = 0.00005; ctx.beginPath();
      for (let i = 0; i < 240; i++) { const x = 0.1 + (rnd() - 0.5) * 0.05, side = rnd() < 0.5 ? -1 : 1, len = 0.00008 + Math.pow(rnd(), 2) * 0.0009, y = yi + side * hw * 0.95; ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * len * 0.9, y + side * len); }
      ctx.stroke();
    }
    // 봉인 납 도장: 첫 조회 전에 찍혔고, 한 번 깨지면 붙지 않는다
    const sx = -0.17, sy = -1.13, sr = 0.03;
    ctx.fillStyle = '#4a474f'; ctx.strokeStyle = '#8c8890'; ctx.lineWidth = 1.5 / f.s;
    if (!I05.sealBroken) { ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill(); ctx.stroke(); }
    else {
      const o = 0.006 * (0.4 + 0.6 * clamp(evVal(sc, 'seal'), 0, 1.2));
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(sx + s * o, sy + o * 0.3, sr, s < 0 ? Math.PI * 0.55 : -Math.PI * 0.45, s < 0 ? Math.PI * 1.45 : Math.PI * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.strokeStyle = PAL.lead; ctx.beginPath(); ctx.moveTo(sx - 0.004, sy - sr); ctx.lineTo(sx + 0.006, sy - 0.006); ctx.lineTo(sx - 0.003, sy + 0.008); ctx.lineTo(sx + 0.004, sy + sr); ctx.stroke();
    }
    drawMain(ctx, R);
  },
  grab(on) { I05.grabbed = on; S.dirty = true; },
  move(dr) { I05.r = clamp(Math.round(I05.r + dr), 0, 43); act('i05'); S.dirty = true; },
  dragTo(R, sx, sy) {
    const L = i05Light(R.p).L; let best = 0, bd = 1e9;
    for (let i = 0; i < 44; i++) { i05Floor(L, 0, I05.y(i), _a); const s = w2s(R, 'm', _a[0], _a[1]); const d = Math.abs(s[1] - sy); if (d < bd) { bd = d; best = i; } }
    if (best !== I05.r) { I05.r = best; act('i05'); S.dirty = true; }
  },
};
function cols4(R, y) { return rgbStr(mulLin(GLASS_LIN[4], R.light.tint), (0.5 + 0.7 * R.light.bright) * clamp(y, 0, 1)); }
// 대조 자 위 두 점의 자리(0에서 시작, 둘 가운데 큰 값 = 1)
function cmpPos(cm) {
  if (cm.type === 'days') { const z = Date.UTC(2025, 0, 1); const a = (parseDay(cm.mem) - z) / 864e5, b = (parseDay(cm.src) - z) / 864e5; const m = Math.max(a, b, 1); return { m: a / m, s: b / m }; }
  const m = Math.max(cm.mem, cm.src) || 1; return { m: cm.mem / m, s: cm.src / m };
}

// ----- 품목 06 같은 창, 다른 빛 -----
const I06 = { X: 0, Z: 0.33, grabbed: false, off: null, octx: null, word: -1, k: 0.04 };
function i06Billboard(ctx, R, X, Z, k, fill, dashed, col) {
  const f = setXf(ctx, R, 'm'); projF(X, Z, _a);
  ctx.save(); ctx.translate(_a[0], _a[1]); ctx.scale(k, k);
  if (fill > 0 && !dashed) { ctx.save(); ctx.clip(ARCH_PATH); ctx.fillStyle = col; ctx.fillRect(-0.31, -fill * 1.0, 0.62, fill * 1.0); ctx.restore(); }
  ctx.lineWidth = (dashed ? 1.5 : 3) / f.s / k; ctx.strokeStyle = dashed ? 'rgba(230,224,212,0.75)' : PAL.lead;
  if (dashed) ctx.setLineDash([0.06, 0.04]);
  ctx.stroke(ARCH_PATH); ctx.setLineDash([]);
  ctx.restore();
}
SCN.i06 = {
  anchor(n, V) {
    if (n === 'floor:person') { projF(0, 0.33, _a); return { x: _a[0], y: _a[1] - 0.04 }; }
    if (n === 'floor:foot') { projF(0, 0.33, _a); return { x: _a[0], y: _a[1], feature: 0.004 }; }
    if (n === 'marker') { projF(I06.X, I06.Z, _a); return { x: _a[0] + 0.02, y: _a[1] - 0.05 }; }
    if (n === 'pool:in') { projF(-0.24, 0.33, _a); return { x: _a[0] - 0.06, y: _a[1] + 0.01 }; }
    if (n === 'pool:out') { projF(0.24, 0.33, _a); return { x: _a[0] - 0.06, y: _a[1] + 0.01 }; }
    if (n === 'pool:ref') { projF(-0.08, 0.33, _a); return { x: _a[0], y: _a[1] + 0.01 }; }
    if (n === 'pool:disc') { projF(0.36, 0.33, _a); return { x: _a[0], y: _a[1] + 0.01 }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V;
    const proj = TIERS[S.tier].proj; const ow = Math.max(8, Math.round(V.W * proj)), oh = Math.max(8, Math.round(V.H * proj));
    if (!I06.off) { I06.off = document.createElement('canvas'); I06.octx = I06.off.getContext('2d', { willReadFrequently: true }); }
    if (I06.off.width !== ow || I06.off.height !== oh) { I06.off.width = ow; I06.off.height = oh; }
    const ps = baseScene(ctx, R, {
      hidePools: true,
      onFloor: (ps) => {
        // 투영 텍스처(화면의 1/2 또는 1/3)에 웅덩이를 그리고 바닥에 얹는다
        const o = I06.octx; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, ow, oh);
        if (ps) {
          const x = layerXf(R, 'm'); const k = ow / V.W;
          o.setTransform(k * x.s, 0, 0, k * x.s, k * x.ox, k * (x.oy + (R.nudge || 0)));
          const inten = R.light.direct * (0.45 + 0.75 * R.light.bright);
          I06.cols = [0, 1, 2, 3, 4].map((i) => specRGB(R.light.cct, i).map((v) => v * inten * 1.3));
          o.globalCompositeOperation = 'lighter'; o.globalAlpha = 0.35;
          for (const q of ps.polys) { o.fillStyle = rgbStr(I06.cols[q.c.color]); const P = q.pts; o.beginPath(); o.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) o.lineTo(P[i], P[i + 1]); o.closePath(); o.fill(); }
          o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
          o.strokeStyle = 'rgba(0,0,0,1)'; o.lineWidth = LEADW(V) * 1.4; o.globalCompositeOperation = 'destination-out';
          for (const q of ps.polys) { const P = q.pts; o.beginPath(); o.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) o.lineTo(P[i], P[i + 1]); o.closePath(); o.stroke(); }
          o.globalCompositeOperation = 'source-over';
          setScreen(ctx, R); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(I06.off, 0, 0, ow, oh, 0, 0, V.W, V.H); ctx.globalCompositeOperation = 'source-over';
        }
        // 계량 웅덩이: 창 윤곽과 닮은꼴, 면적이 단가에 비례($1 기준 웅덩이 곁)
        const fill = inv(0.5, 0.82, p), col = rgbStr(specRGB(R.light.cct, 4), 0.6 + 0.6 * R.light.bright, 0.85);
        const c8 = DATA.cells[7].v.usd, c9 = DATA.cells[8].v.usd, k1 = I06.k;
        i06Billboard(ctx, R, -0.24, 0.33, k1 * Math.sqrt(c8), fill, false, col);
        i06Billboard(ctx, R, 0.24, 0.33, k1 * Math.sqrt(c9), fill, false, col);
        i06Billboard(ctx, R, -0.08, 0.33, k1, 1, false, col);
        const bp = DATA.cells[9].v.batchPct / 100;
        i06Billboard(ctx, R, -0.24, 0.33, k1 * Math.sqrt(c8 * (1 - bp)), 0, true);
        i06Billboard(ctx, R, 0.24, 0.33, k1 * Math.sqrt(c9 * (1 - bp)), 0, true);
        i06Billboard(ctx, R, 0.36, 0.33, k1 * Math.sqrt(DATA.cells[9].v.cacheRead), 0, true);
        // 석판 납선(가장자리가 닿으면 확정)
        const f = setXf(ctx, R, 'm');
        for (const [X, pr] of [[-0.24, c8], [0.24, c9]]) { projF(X, 0.33, _a); const h = k1 * Math.sqrt(pr); ctx.strokeStyle = PAL.lead; ctx.lineWidth = 3 / f.s; ctx.beginPath(); ctx.moveTo(_a[0] - 0.35 * h, _a[1] - h); ctx.lineTo(_a[0] + 0.35 * h, _a[1] - h); ctx.stroke(); stamp(ctx, R, 'm', _a[0] + 0.3 * h, _a[1] - h, Math.max(4, 0.012 * f.s), evVal(R.sc, 'lock')); }
        // 사람 표식(원과 그림자): 스크롤이 옮기지 않는다
        projF(I06.X, I06.Z, _a); const t = WORLD.ZE / (WORLD.ZE - I06.Z); setXf(ctx, R, 'm');
        const mz = smooth(inv(8, 30, f.s / (0.9 * V.H))); // 접사로 들어가면 몸은 걷히고 발밑 한 점만 남는다
        ctx.globalAlpha = 1 - mz;
        ctx.fillStyle = 'rgba(14,13,16,0.55)'; ctx.beginPath(); ctx.ellipse(_a[0] + R.light.L[0] * 0.03, _a[1] + 0.004, 0.022 * t, 0.008 * t, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = PAL.text; ctx.beginPath(); ctx.arc(_a[0], _a[1] - 0.05 * t, 0.014 * t, 0, TAU); ctx.fill();
        ctx.strokeStyle = I06.grabbed ? PAL.glass[2] : PAL.lead; ctx.lineWidth = 2 / f.s; ctx.stroke();
        ctx.strokeStyle = PAL.text; ctx.lineWidth = 0.004 * t; ctx.beginPath(); ctx.moveTo(_a[0], _a[1] - 0.036 * t); ctx.lineTo(_a[0], _a[1]); ctx.stroke();
        ctx.globalAlpha = 1;
        if (mz > 0.01) {
          const q = w2s(R, 'm', _a[0], _a[1]); setScreen(ctx, R); ctx.globalAlpha = mz; ctx.lineCap = 'butt';
          const sight = () => { ctx.beginPath(); ctx.arc(q[0], q[1], 12, 0, TAU); for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(q[0] + ux * 6, q[1] + uy * 6); ctx.lineTo(q[0] + ux * 24, q[1] + uy * 24); } ctx.stroke(); };
          ctx.strokeStyle = PAL.lead; ctx.lineWidth = 4; sight(); ctx.strokeStyle = I06.grabbed ? PAL.glass[2] : PAL.text; ctx.lineWidth = 1.5; sight();
          ctx.fillStyle = PAL.text; ctx.beginPath(); ctx.arc(q[0], q[1], 2.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; setXf(ctx, R, 'm');
        }
      },
    });
    // 발밑 좌표의 투영 텍스처 색을 읽어 셀 색에 고정 대응한 낱말을 고른다
    I06.word = -1;
    if (ps && I06.cols) {
      projF(I06.X, I06.Z, _a); const s = w2s(R, 'm', _a[0], _a[1]);
      const k = ow / V.W; const ix = Math.round(s[0] * k), iy = Math.round(s[1] * k);
      if (ix >= 0 && iy >= 0 && ix < ow && iy < oh) {
        const d = I06.octx.getImageData(ix, iy, 1, 1).data;
        if (d[3] > 20) {
          let best = -1, bd = 1e9;
          for (let i = 0; i < 5; i++) { const c = I06.cols[i].map((v) => to255(v, 1)); const dd = (c[0] - d[0]) ** 2 + (c[1] - d[1]) ** 2 + (c[2] - d[2]) ** 2; if (dd < bd) { bd = dd; best = i; } }
          I06.word = best;
        }
      }
    }
    drawMain(ctx, R);
  },
  grab(on) { I06.grabbed = on; S.dirty = true; },
  move(dx, dz) { I06.X = clamp(I06.X + dx * 0.04, -1.6, 1.6); I06.Z = clamp(I06.Z + dz * 0.04, 0.05, 3); act('i06'); S.dirty = true; },
  dragTo(R, sx, sy) {
    const w = s2w(R, 'm', sx, sy); const t = (w[1] - WORLD.FY) / WORLD.EH + 1; if (t <= 1.001) return;
    I06.Z = clamp(WORLD.ZE * (1 - 1 / t), 0.05, 3); I06.X = clamp(w[0] / t, -1.6, 1.6); act('i06'); S.dirty = true;
  },
};

// ----- 전환 2 적운: 품목 6의 계량 웅덩이 조각이 품목 7 기준틀의 알 자리로 -----
SCN.t2 = {
  draw(ctx, R) {
    const p = R.p, V = R.V;
    const cover = smooth(inv(0.08, 0.5, p)) - smooth(inv(0.62, 0.95, p));
    const sh = shadeFn(V, 0, cover * 1.2, 0.12);
    const shade = (sx, sy) => sh(sx, sy);
    const sw = shadeWorld(R, shade);
    const dark = 0.85;
    baseScene(ctx, R, {
      farExtra: () => cloudSheet(ctx, R, 'cumulus', lerp(-1.4, 1.2, p), -0.9, 1.5, 0.95),
      pool: { shade: sw }, rays: { shade: sw }, noItemNo: true,
      win: { cellFill: (c, cols) => { const s = w2s(R, 'm', c.cx, c.cy); return shade(s[0], s[1]) > 0.5 ? rgbStr(mulLin(GLASS_LIN[c.color], R.light.tint), 0.1) : cols[c.color]; }, hiA: 0.5 },
    });
    // 그늘의 면: 왼쪽에서 덮어 오고, 오른쪽 가장자리부터 다시 열린다
    if (cover > 0) drawShade(ctx, R, Math.PI, 1 - cover * 1.2, 0.12, dark);
    // 빈 윤곽의 07, 열린 쪽(오른쪽)부터 셀이 찬다
    if (p > 0.3 && S.fontsReady) {
      const px = clamp(V.W * 0.24, 72, 400); const d = glyphData('07', px);
      drawGlyph(ctx, R, '07', px, V.W * 0.5 - d.w / 2, V.H * 0.16, inv(0.75, 1, p), { rev: true, alpha: 0.9 });
    }
    // 조각 50개: 40개는 기준틀(10×10) 알 자리로, 10개는 바닥 가장자리로
    const u = inv(0.3, 0.74, p); const n = 50;
    const seat = I07seat(V);
    const from = (i) => { const left = i < 20; const k = left ? i : i - 20; const cx = V.W * (left ? 0.3 : 0.68), cy = V.H * 0.68; const a = (k / (left ? 20 : 30)) * Math.PI; return [cx + Math.cos(a) * V.min * 0.08, cy - Math.sin(a) * V.min * 0.1, 7, 7]; };
    const to = (i) => (i < 40 ? [seat[i][0], seat[i][1], 4, 4] : [V.W * (0.06 + (i - 40) * 0.098), V.H * (1 - V.band) - 10, 7, 7]);
    if (u > 0) {
      const pts = piecesPath(n, from, to, u);
      drawPieces(ctx, R, pts, (i, t) => { const s = shade(pts[i][0], pts[i][1]); return rgbStr(mulLin(GLASS_LIN[4], R.light.tint), (t >= 1 && s < 0.5 ? 1.1 : 0.7 - 0.4 * s)); }, false);
    }
  },
};
