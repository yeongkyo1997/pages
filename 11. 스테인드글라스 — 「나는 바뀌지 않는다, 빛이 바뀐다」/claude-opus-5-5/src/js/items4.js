// ===== 품목 장면 (4/4): 품목 10 · 11, 준공 검사 =====

// ----- 품목 10 안에서 켜는 불 -----
// 마당 평면 좌표: px = 창에서 바깥으로 떨어진 거리, py = 가로 위치. 촛불은 창 안쪽 1.5m(=1.0), 높이 1m(=0.667)
const I10 = { C: [0, WORLD.FY - 0.667, 1.0], start: 0.1, sp: 0.04, yardEnd: 5.4, Hs: null, ymin: -0.443, mob: false };
function yardOfWindow(x, y, out) { const s = (WORLD.FY - I10.C[1]) / (y - I10.C[1]); out[0] = s * x; out[1] = I10.C[2] * (s - 1); return out; } // [py, px]
function candleFront() { const k = smooth(clamp((S.t - S.candleT) / 1.6, 0, 1)); return S.candle ? k : 1 - k; }
function clockAt(p) { return inv(0.42, 0.7, p) * F.clockTotal; }
function frontPx(p) { const t = clockAt(p); return t < F.ttft ? I10.start : I10.start + ((t - F.ttft) / F.stakeSec) * I10.sp; }
function planMix(p) { return p < 0.5 ? smooth(inv(0.42, 0.44, p)) : 1 - smooth(inv(0.9, 0.97, p)); }
function flick() { return S.reduced ? 1 : 1 + 0.02 * Math.sin(TAU * 0.8 * S.t) + 0.02 * Math.sin(TAU * 2.3 * S.t); }
function planScreen(sc, px, py, V) { const p = sc.pl ? sc.pl.m : 0.5; if (planMix(p) < 0.6) return null; const c = planCam(sc, p); return { px: [(px - c.x) * c.s + V.W / 2, (py - c.y) * c.s + V.H / 2] }; }
SCN.i10 = {
  init() {
    const ym = I10.ymin; const src = [-0.3, 0, 0.3, 0, 0.3, ym, -0.3, ym]; const dst = [];
    for (let i = 0; i < 4; i++) { yardOfWindow(src[2 * i], src[2 * i + 1], _a); dst.push(_a[1], _a[0]); }
    I10.Hs = homography(src, dst); // 창 평면 → 마당 평면(px, py)
    I10.pool = [];
    for (const c of S.glass.cells) {
      let v = c.v; if (c.bb[1] < ym) { v = clipHalf(Array.from(c.v), 0, -1, -ym); if (v.length < 6) continue; }
      const out = new Float64Array(v.length); for (let i = 0; i < v.length; i += 2) { hApply(I10.Hs, v[i], v[i + 1], _a); out[i] = _a[0]; out[i + 1] = _a[1]; }
      I10.pool.push({ c, pts: out });
    }
  },
  resize(V) {
    const sc = S.byId.i10; I10.mob = V.W < V.H;
    sc._pkeys = camKeysOf(sc).filter((k) => k.p >= 0.44 && k.p <= 0.9).map((k) => { const a = SCN.i10.planAnchor(k.anchor); let s = magScale(k.mag, a, V); if (k.mag === 'B0' && I10.mob) s = Math.min(s, (0.92 * V.W) / (I10.yardEnd + 0.3)); return { p: k.p, x: a.x, y: a.y, s }; });
  },
  planAnchor(n) {
    const nStake = F.clockTravel / F.stakeSec;
    if (n === 'startline') return { x: I10.start + 0.05, y: 0 };
    if (n === 'yard:far') return { x: I10.start + nStake * I10.sp, y: 0 };
    if (n === 'plan') return { x: (I10.yardEnd + 0.05) / 2 - 0.15, y: 0 };
    if (n === 'plan:end') return { x: I10.start + (F.stakes - 1.5) * I10.sp, y: 0, size: I10.sp * 1.1 };
    return { x: 0, y: 0 };
  },
  anchor(n, V) {
    if (n === 'wick') { proj3(0, I10.C[1], I10.C[2], _a); return { x: _a[0], y: _a[1] + 0.0002, feature: 0.006 }; } // 심지 전체(0.007)가 짧은 변의 절반을 넘는다
    if (n === 'candle') { proj3(0.08, WORLD.FY - 0.3, I10.C[2], _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'startline' || n === 'yard:far' || n === 'plan' || n === 'plan:end') return { x: 0, y: -0.08, size: 0.16 };
    if (n === 'memtag') { proj3(-0.1, WORLD.FY - 0.25, I10.C[2], _a); return { x: _a[0] - 0.2, y: _a[1] }; }
    const sc = S.byId.i10;
    if (n === 'P:front') return planScreen(sc, frontPx(sc.pl ? sc.pl.m : 0.5), -0.55, V);
    if (n === 'P:end') return planScreen(sc, I10.start + (F.stakes - 1.5) * I10.sp, 0.16, V);
    if (n === 'P:start') return planScreen(sc, I10.start, 0.42, V);
    if (n === 'P:mid') return planScreen(sc, (I10.start + I10.yardEnd) / 2, 0.42, V);
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V, sc = R.sc;
    const mix = planMix(p);
    if (mix < 1) drawI10Window(ctx, R);
    if (mix > 0) {
      setScreen(ctx, R); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, V.W, V.H * mix); ctx.clip();
      drawI10Plan(ctx, R, planCam(sc, R.pl.m));
      ctx.restore();
      if (mix < 1) { setScreen(ctx, R); ctx.fillStyle = PAL.lead; ctx.fillRect(0, V.H * mix - 2, V.W, 4); }
    }
    drawMain(ctx, R);
  },
  animating() { return S.candle || S.t - S.candleT < 1.7; },
  toggle() { S.candle = !S.candle; S.candleT = S.t; act('i10'); S.dirty = true; return S.candle; },
  canvasDown(R, x, y) { proj3(0, I10.C[1], I10.C[2], _a); if (Math.abs(x - _a[0]) < 0.08 && y > _a[1] - 0.1 && y < 0.7 && planMix(R.p) < 0.5) { const on = SCN.i10.toggle(); syncCandle(on); return true; } return false; },
};
function planCam(sc, p) {
  const ks = sc._pkeys; if (!ks || !ks.length) return { x: 2.7, y: 0, s: 100 };
  if (p <= ks[0].p) return ks[0];
  for (let i = 1; i < ks.length; i++) if (p <= ks[i].p) return camBetween(ks[i - 1], ks[i], smooth((p - ks[i - 1].p) / (ks[i].p - ks[i - 1].p || 1)));
  return ks[ks.length - 1];
}
function drawI10Window(ctx, R) {
  const p = R.p, V = R.V;
  const darkF = smooth(inv(0.1, 0.22, p));
  const shade = bandFn(V, 0, -1, darkF * 1.15, 0.12);
  baseScene(ctx, R, {
    noPools: true, noRays: true,
    onFloor: () => {
      // 마지막 웅덩이(+2°의 방향, 식어 감): 어둠의 면이 동쪽부터 덮는다
      const last = 0.28 * (1 - inv(0, 0.22, p)); if (last <= 0.01) return;
      const L = lightState(2, -56, null, 0).L; const ps = poolSet(R, L);
      drawPools(ctx, R, ps, { inten: last, cct: 1900, shade: shadeWorld(R, shade) });
    },
    onWindow: () => {
      // 투명 셀 너머의 마당(눈 덮인 평면)과 말뚝 줄, 촛불이 켜져 있으면 뒤집힌 웅덩이
      const f = setXf(ctx, R, 'm'); const clear = new Path2D(); for (const c of S.glass.cells) if (c.color === 4) clear.addPath(c.path);
      ctx.save(); ctx.clip(clear);
      const snow = 0.05 + 0.08 * R.light.bright;
      ctx.fillStyle = rgbStr([0.55, 0.6, 0.7], snow * 2); ctx.fillRect(-0.4, -1.05, 0.8, 1.1);
      const yp = (px, py, out) => proj3(py, WORLD.FY, -px, out);
      const fr = candleFront();
      if (fr > 0.001) {
        const pmax = fr * I10.yardEnd; const k = flick();
        const cols = [0, 1, 2, 3, 4].map((i) => rgbStr(specRGB(1900, i), 0.9 * k));
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
        for (const q of I10.pool) {
          let pts = Array.from(q.pts); pts = clipHalf(pts, 1, 0, pmax); if (pts.length < 6) continue;
          ctx.fillStyle = cols[q.c.color]; ctx.beginPath();
          for (let i = 0; i < pts.length; i += 2) { yp(pts[i], pts[i + 1], _a); if (!i) ctx.moveTo(_a[0], _a[1]); else ctx.lineTo(_a[0], _a[1]); }
          ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
      ctx.strokeStyle = 'rgba(230,224,212,0.75)'; ctx.lineWidth = 1.2 / f.s; ctx.beginPath();
      for (let k = 0; k < F.stakes; k++) { const px = I10.start + k * I10.sp; yp(px, 0, _a); proj3(0, WORLD.FY - 0.05, -px, _b); ctx.moveTo(_a[0], _a[1]); ctx.lineTo(_b[0], _b[1]); }
      ctx.stroke(); ctx.restore();
    },
    onNear: () => {
      // 초 한 자루(선형 도형만): 촛대, 초, 심지, 불꽃 두 겹
      const f = setXf(ctx, R, 'm'); const C = I10.C;
      const base = proj3(0, WORLD.FY, C[2], [0, 0]), top = proj3(0, C[1] + 0.06, C[2], [0, 0]), wick = proj3(0, C[1], C[2], [0, 0]);
      // 접사: 화면을 어둡게 눌러 선으로만 그린 초가 서게 한다
      const mw = smooth(inv(8, 40, f.s / (0.9 * R.V.H)));
      if (mw > 0.01) { setScreen(ctx, R); ctx.fillStyle = `rgba(14,13,16,${(0.6 * mw).toFixed(3)})`; ctx.fillRect(0, 0, R.V.W, R.V.H); setXf(ctx, R, 'm'); }
      ctx.strokeStyle = stoneCol(R, 2.4); ctx.lineWidth = 2 / f.s; ctx.beginPath();
      ctx.moveTo(base[0] - 0.06, base[1]); ctx.lineTo(base[0] + 0.06, base[1]); ctx.moveTo(base[0], base[1]); ctx.lineTo(top[0], top[1] + 0.01);
      ctx.moveTo(top[0] - 0.03, top[1] + 0.01); ctx.lineTo(top[0] + 0.03, top[1] + 0.01);
      ctx.rect(wick[0] - 0.012, wick[1] + 0.004, 0.024, top[1] - wick[1]); ctx.stroke();
      const q0 = [wick[0], wick[1] + 0.004], qc = [wick[0] + 0.001, wick[1] - 0.001], q1 = [wick[0] - 0.0004, wick[1] - 0.003];
      if (mw < 0.99) { ctx.globalAlpha = 1 - mw; ctx.lineWidth = Math.max(1 / f.s, Math.min(0.0006, 3 / f.s)); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo(qc[0], qc[1], q1[0], q1[1]); ctx.stroke(); ctx.globalAlpha = 1; }
      if (mw > 0.01) {
        // 심지: 꼰 실의 두 윤곽과 비스듬한 꼰 결, 그을려 말린 끝(모두 선)
        const N = 40, Lt = [], Rt = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N, u = 1 - t, x = u * u * q0[0] + 2 * u * t * qc[0] + t * t * q1[0], y = u * u * q0[1] + 2 * u * t * qc[1] + t * t * q1[1];
          const dx = 2 * u * (qc[0] - q0[0]) + 2 * t * (q1[0] - qc[0]), dy = 2 * u * (qc[1] - q0[1]) + 2 * t * (q1[1] - qc[1]), m = Math.hypot(dx, dy) || 1, w = 0.00034 * (1 - 0.45 * t);
          Lt.push([x - (dy / m) * w, y + (dx / m) * w]); Rt.push([x + (dy / m) * w, y - (dx / m) * w]);
        }
        ctx.globalAlpha = mw; ctx.strokeStyle = PAL.text; ctx.lineWidth = 1.6 / f.s; ctx.lineCap = 'round'; ctx.beginPath();
        Lt.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); Rt.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
        for (let i = 2; i < N - 3; i += 2) { ctx.moveTo(Lt[i][0], Lt[i][1]); ctx.lineTo(Rt[i + 2][0], Rt[i + 2][1]); }
        ctx.stroke(); ctx.lineWidth = 1.2 / f.s; ctx.beginPath(); ctx.arc(q1[0] - 0.0001, q1[1] - 0.00012, 0.00022, 0.3, 5.6); ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = stoneCol(R, 2.4);
      }
      const fr = candleFront();
      if (S.candle || fr > 0.01) {
        const k = flick() * (S.candle ? 1 : fr);
        const g = ctx.createRadialGradient(wick[0], wick[1] - 0.008, 0, wick[0], wick[1] - 0.008, 0.45);
        g.addColorStop(0, rgbStr(specRGB(1900, 4), 0.9, 0.35 * k)); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(wick[0] - 0.45, wick[1] - 0.46, 0.9, 0.9); ctx.globalCompositeOperation = 'source-over';
        const lean = S.reduced ? 0 : clamp(R.vel / 3000, -1, 1) * 0.12;
        ctx.fillStyle = rgbStr(specRGB(1900, 4), 1.3, 0.9 * k); ctx.beginPath(); ctx.ellipse(wick[0] + lean * 0.01, wick[1] - 0.008, 0.0042, 0.0095, lean, 0, TAU); ctx.fill();
        ctx.fillStyle = rgbStr([1, 0.95, 0.85], 1, 0.9 * k); ctx.beginPath(); ctx.ellipse(wick[0] + lean * 0.006, wick[1] - 0.006, 0.0018, 0.0045, lean, 0, TAU); ctx.fill();
      } else {
        // 식은 밀랍: 굳은 웅덩이 테두리, 굳으며 남은 물결 두 겹, 심지 둘레의 오목한 자리(선만)
        const wy = wick[1] + 0.004; ctx.lineWidth = Math.max(1 / f.s, Math.min(0.0004, 1.4 / f.s));
        ctx.strokeStyle = 'rgba(230,224,212,0.6)'; ctx.beginPath(); ctx.ellipse(wick[0], wy, 0.0105, 0.0023, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(230,224,212,0.32)'; ctx.beginPath(); ctx.ellipse(wick[0], wy, 0.0072, 0.0016, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(wick[0], wy, 0.004, 0.0009, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(230,224,212,0.5)'; ctx.beginPath(); ctx.ellipse(wick[0], wy, 0.0011, 0.00028, 0, 0, TAU); ctx.stroke();
      }
    },
  });
  // 어둠의 면: 동쪽(왼쪽)에서 서쪽으로
  if (darkF > 0) drawBand(ctx, R, 0, -1, darkF * 1.15, 0.12, '14,13,16', 0.55);
}
function drawI10Plan(ctx, R, cam) {
  const V = R.V, p = R.p; const d = V.dpr; const ny = R.nudge || 0;
  const X = (px) => (px - cam.x) * cam.s + V.W / 2, Y = (py) => (py - cam.y) * cam.s + V.H / 2 + ny;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.fillStyle = rgbStr([0.5, 0.55, 0.66], 0.12); ctx.fillRect(0, 0, V.W, V.H);
  // 바람이 깎아 놓은 눈 둔덕: 마당 평면에 붙은 옅은 명암이라 카메라가 마당을 건너면 함께 지나간다
  if (!I10.drifts) {
    const rd = mulberry32(0xD21F7); I10.drifts = [];
    for (let i = 0; i < 90; i++) I10.drifts.push({ x: rd() * (I10.yardEnd + 0.8) - 0.3, y: (rd() - 0.5) * 3.4, rx: 0.1 + rd() * 0.5, ry: 0.025 + rd() * 0.11, a: (rd() - 0.5) * 0.5, lit: rd() < 0.55, k: 0.5 + rd() * 0.5 });
  }
  for (const q of I10.drifts) {
    const sx = X(q.x), sy = Y(q.y), rx = q.rx * cam.s, ry = Math.max(1, q.ry * cam.s);
    if (sx + rx < 0 || sx - rx > V.W || sy + rx < 0 || sy - rx > V.H) continue;
    const c = q.lit ? '230,236,245' : '14,13,16', a = (q.lit ? 0.11 : 0.18) * q.k;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(q.a); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(${c},${a.toFixed(3)})`); g.addColorStop(0.6, `rgba(${c},${(a * 0.45).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  // 눈 결
  const rnd = mulberry32(0x5A0); ctx.fillStyle = 'rgba(230,224,212,0.06)';
  for (let i = 0; i < 260; i++) { const px = rnd() * (I10.yardEnd + 1) - 0.5, py = (rnd() - 0.5) * 6; const sx = X(px), sy = Y(py); if (sx < -4 || sy < -4 || sx > V.W + 4 || sy > V.H + 4) continue; ctx.fillRect(sx, sy, 2, 1); }
  // 벽(마당 왼쪽 끝)과 창 개구부
  const wx = X(0); ctx.fillStyle = PAL.stone; ctx.fillRect(wx - Math.max(6, 0.12 * cam.s), 0, Math.max(6, 0.12 * cam.s), V.H);
  ctx.fillStyle = PAL.lead; ctx.fillRect(wx - Math.max(6, 0.12 * cam.s), Y(-0.3), Math.max(6, 0.12 * cam.s), (Y(0.3) - Y(-0.3)));
  ctx.strokeStyle = 'rgba(230,224,212,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(wx - Math.max(6, 0.12 * cam.s), Y(-0.3), Math.max(6, 0.12 * cam.s), (Y(0.3) - Y(-0.3)));
  // 뒤집힌 웅덩이: 촛불이 켜져 있을 때만, 앞전 뒤쪽만 또렷하다
  const fr = candleFront(); const fx = frontPx(p);
  if (fr > 0.001) {
    const pmax = Math.min(fr * I10.yardEnd, p >= 0.42 ? Math.max(I10.start, fx) : I10.yardEnd); const k = flick();
    const cols = [0, 1, 2, 3, 4].map((i) => rgbStr(specRGB(1900, i), 0.95 * k));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
    for (const q of I10.pool) {
      let pts = clipHalf(Array.from(q.pts), 1, 0, pmax); if (pts.length < 6) continue;
      ctx.fillStyle = cols[q.c.color]; ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) { const sx = X(pts[i]), sy = Y(pts[i + 1]); if (!i) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); } ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // 말뚝 줄: 말뚝 하나 = 10초
  const r = Math.max(1.5, 0.006 * cam.s);
  for (let k = 0; k < F.stakes; k++) {
    const sx = X(I10.start + k * I10.sp), sy = Y(0); if (sx < -10 || sx > V.W + 10) continue;
    ctx.fillStyle = k % 10 === 0 ? PAL.text : 'rgba(230,224,212,0.7)'; ctx.beginPath(); ctx.arc(sx, sy, k % 10 === 0 ? r * 1.4 : r, 0, TAU); ctx.fill();
    if (k % 10 === 0 && cam.s * I10.sp * 10 > 40) { ctx.fillStyle = PAL.text; ctx.font = '11px "Nanum Myeongjo",serif'; ctx.fillText(String(k * F.stakeSec), sx - 6, sy + r * 1.4 + 12); }
  }
  // 출발선
  ctx.strokeStyle = PAL.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(I10.start), Y(-0.36)); ctx.lineTo(X(I10.start), Y(0.36)); ctx.stroke();
  // 앞전: 켜져 있으면 따뜻한 빛 가장자리, 꺼져 있으면 서리 선
  if (p >= 0.42) {
    const sx = X(fx); ctx.strokeStyle = fr > 0.5 ? rgbStr(specRGB(1900, 4), 1.4) : 'rgba(230,236,245,0.9)'; ctx.lineWidth = fr > 0.5 ? 3 : 1.5;
    if (fr <= 0.5) ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(sx, Y(-0.5)); ctx.lineTo(sx, Y(0.5)); ctx.stroke(); ctx.setLineDash([]);
    const e = evVal(R.sc, 'lock'); if (e > 0.01) stampScreen(ctx, X(I10.start + (F.clockTravel / F.stakeSec) * I10.sp), Y(0) - 18, Math.max(6, 0.012 * cam.s), e);
  }
  // 요청 간격의 빛 금: 마지막 두 말뚝 사이
  const g = inv(0.8, 0.86, p);
  if (g > 0) { const x0 = X(I10.start + (F.stakes - 2) * I10.sp), w = Math.max(1, (F.rpmGap / F.stakeSec) * I10.sp * cam.s); ctx.fillStyle = rgbStr(specRGB(5000, 4), 1.5, g); ctx.fillRect(x0 + (X(I10.start + (F.stakes - 1) * I10.sp) - x0) / 2 - w / 2, Y(-0.12), w, Y(0.12) - Y(-0.12)); }
}
function stampScreen(ctx, x, y, r, k) {
  r = Math.min(r, 0.05 * S.V.min + 6);
  ctx.globalAlpha = clamp(k, 0, 1); const rr = r * (k > 1 ? k : 0.4 + 0.6 * k);
  ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8c8890'; ctx.lineWidth = Math.max(1, rr * 0.08); ctx.beginPath(); ctx.arc(x, y, rr * 0.78, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
}
function syncCandle(on) { for (const b of document.querySelectorAll('[data-candle]')) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? '초 끄기' : '초 켜기'; } }

// ----- 품목 11 별빛의 나이 -----
const I11 = { X0: -0.7, w: 0.0033, Z: 0.9, dots: [], lines: [] };
function i11X(day) { return I11.X0 + day * I11.w; }
SCN.i11 = {
  anchor(n, V) {
    const Z = I11.Z;
    if (n === 'sky') return { x: 0, y: -3.6 };
    if (n === 'scale') { projF(i11X(F.sinceCut / 2), Z, _a); return { x: _a[0], y: _a[1] - 0.03 }; }
    if (n === 'scale:cutoff') { projF(I11.X0, Z, _a); return { x: _a[0] + 0.0015, y: _a[1], feature: 0.004 }; }
    if (n.startsWith('slot:')) { const k = n.slice(5); const day = { cut: 0, ship: F.shipMinusCut, research: F.sinceCut, support: F.sinceCut + F.supportLeft }[k]; const X = k === 'reader' ? i11X(F.sinceCut + F.supportLeft) + 0.32 : i11X(day); projF(X, Z, _a); return { x: _a[0], y: _a[1] + 0.035 }; }
    if (n === 'hatch') { projF(i11X(F.sinceCut * 0.5), Z, _a); return { x: _a[0], y: _a[1] - 0.06 }; }
    if (n === 'dots') { projF(I11.X0 - 0.15, Z, _a); return { x: _a[0], y: _a[1] - 0.06 }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V, sc = R.sc;
    const vis = 0.35 + 0.65 * smooth(inv(0, 0.25, p));
    baseScene(ctx, R, {
      stars: vis,
      onFloor: () => {
        const f = setXf(ctx, R, 'm'); const Z = I11.Z; const t = WORLD.ZE / (WORLD.ZE - Z);
        // 시차 눈금 띠(하루 = 같은 폭): 소성 완료일 · 출하일 · 조사일 · 보수 지원 종료일, 그리고 축척 밖의 독자가 읽는 날
        const xa = i11X(-120), xb = i11X(F.sinceCut + F.supportLeft + 20);
        projF(xa, Z - 0.05, _a); projF(xb, Z + 0.05, _b);
        ctx.fillStyle = stoneCol(R, 2.2); ctx.fillRect(_a[0], _a[1], _b[0] - _a[0], _b[1] - _a[1]);
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 2 / f.s; ctx.strokeRect(_a[0], _a[1], _b[0] - _a[0], _b[1] - _a[1]);
        const yb = _a[1], ye = _b[1];
        // 빗금: 소성 완료일 오른쪽, 하루 한 칸씩, 30일마다 굵은 줄 = 유리 속에 없는 구간
        const nDay = Math.floor(inv(0.3, 0.5, p) * F.sinceCut + 1e-6);
        ctx.strokeStyle = 'rgba(230,224,212,0.55)';
        for (let dd = 1; dd <= nDay; dd++) { projF(i11X(dd), Z, _a); ctx.lineWidth = (dd % 30 === 0 ? 2.4 : 0.8) / f.s; ctx.beginPath(); ctx.moveTo(_a[0] - I11.w * t * 0.9, ye); ctx.lineTo(_a[0], yb); ctx.stroke(); }
        // 조사일 오른쪽 점선(보수 지원 종료일까지, 최소)
        projF(i11X(F.sinceCut), Z, _a); projF(i11X(F.sinceCut + F.supportLeft), Z, _b);
        ctx.setLineDash([6 / f.s, 5 / f.s]); ctx.strokeStyle = PAL.text; ctx.lineWidth = 1.5 / f.s; ctx.beginPath(); ctx.moveTo(_a[0], _a[1]); ctx.lineTo(_b[0], _b[1]); ctx.stroke(); ctx.setLineDash([]);
        // 칸 돌: 새김(성적서) / 빈 돌(독자가 읽는 날)
        const slots = [['cut', 0], ['ship', F.shipMinusCut], ['research', F.sinceCut], ['support', F.sinceCut + F.supportLeft]];
        const mg = smooth(inv(6, 24, f.s / (0.9 * V.H))); // 접사로 들어가면 소성 완료일 칸의 홈을 V자 단면으로 그린다
        for (const [k, day] of slots) { projF(i11X(day), Z, _a); ctx.fillStyle = stoneCol(R, 3.2); ctx.fillRect(_a[0] - 0.006, yb - 0.006, 0.012, ye - yb + 0.012); ctx.strokeStyle = PAL.lead; ctx.lineWidth = 1.5 / f.s; ctx.strokeRect(_a[0] - 0.006, yb - 0.006, 0.012, ye - yb + 0.012); const ga = k === 'cut' ? 0.85 * (1 - mg) : 0.85; if (ga > 0.005) { ctx.fillStyle = `rgba(14,13,16,${ga.toFixed(3)})`; ctx.fillRect(_a[0] - 0.0008, yb, 0.0016, ye - yb); } }
        projF(i11X(F.sinceCut + F.supportLeft) + 0.32, Z, _a); ctx.fillStyle = stoneCol(R, 3.4); ctx.fillRect(_a[0] - 0.05, yb - 0.01, 0.1, ye - yb + 0.02); ctx.strokeStyle = PAL.lead; ctx.strokeRect(_a[0] - 0.05, yb - 0.01, 0.1, ye - yb + 0.02);
        projF(i11X(F.sinceCut + F.supportLeft) + 0.16, Z, _b); ctx.strokeStyle = PAL.text; ctx.lineWidth = 1 / f.s; ctx.beginPath(); ctx.moveTo(_b[0] - 0.01, ye + 0.01); ctx.lineTo(_b[0], yb - 0.01); ctx.moveTo(_b[0] + 0.006, ye + 0.01); ctx.lineTo(_b[0] + 0.016, yb - 0.01); ctx.stroke();
        // 소성 완료일 칸 새김 홈의 접사
        if (mg > 0.005) {
          projF(I11.X0, Z, _a); const gx = _a[0]; const rnd = mulberry32(0x116);
          // 칸 돌 면을 한 톤 밝혀 그늘진 빗면이 읽히게 한다
          ctx.fillStyle = `rgba(230,224,212,${(0.1 * mg).toFixed(3)})`; ctx.fillRect(gx - 0.006, yb - 0.006, 0.012, ye - yb + 0.012);
          // 돌결: 작은 반점과 가는 맥(시드로 정해 둔 자리)
          for (let i = 0; i < 260; i++) { const x = gx + (rnd() - 0.5) * 0.0118, y = yb - 0.006 + rnd() * (ye - yb + 0.012), r = 0.000012 + Math.pow(rnd(), 2) * 0.00005; ctx.fillStyle = rnd() < 0.5 ? `rgba(230,224,212,${(0.12 * mg).toFixed(3)})` : `rgba(14,13,16,${(0.25 * mg).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = `rgba(230,224,212,${(0.08 * mg).toFixed(3)})`; ctx.lineWidth = 1 / f.s; ctx.beginPath();
          for (let i = 0; i < 5; i++) { const y = yb + rnd() * (ye - yb); ctx.moveTo(gx - 0.006, y); ctx.bezierCurveTo(gx - 0.002, y + (rnd() - 0.5) * 0.004, gx + 0.002, y + (rnd() - 0.5) * 0.004, gx + 0.006, y + (rnd() - 0.5) * 0.003); }
          ctx.stroke();
          // V자 홈(빛은 왼쪽에서): 왼쪽 빗면은 등을 져 그늘, 오른쪽 빗면은 빛을 받고, 바닥 금이 가장 어둡다. 왼쪽 턱에만 가는 윤기
          const hw = 0.0012, g = ctx.createLinearGradient(gx - hw, 0, gx + hw, 0);
          g.addColorStop(0, 'rgba(14,13,16,0)'); g.addColorStop(0.08, `rgba(14,13,16,${(0.55 * mg).toFixed(3)})`); g.addColorStop(0.47, `rgba(14,13,16,${(0.85 * mg).toFixed(3)})`);
          g.addColorStop(0.5, `rgba(14,13,16,${(0.97 * mg).toFixed(3)})`); g.addColorStop(0.53, `rgba(230,224,212,${(0.3 * mg).toFixed(3)})`); g.addColorStop(0.92, `rgba(230,224,212,${(0.12 * mg).toFixed(3)})`); g.addColorStop(1, 'rgba(230,224,212,0)');
          ctx.fillStyle = g; ctx.fillRect(gx - hw, yb, 2 * hw, ye - yb);
          ctx.strokeStyle = `rgba(230,224,212,${(0.5 * mg).toFixed(3)})`; ctx.lineWidth = 1.2 / f.s; ctx.beginPath(); ctx.moveTo(gx - hw * 0.96, yb); ctx.lineTo(gx - hw * 0.96, ye); ctx.stroke();
        }
        stamp(ctx, R, 'm', i11X(F.sinceCut) * t, yb - 0.02, Math.max(5, 0.012 * f.s), evVal(sc, 'lock'));
        // 독자가 찍은 점('설명용', 별빛이 떠난 시각): 언제나 소성 완료일 왼쪽
        setXf(ctx, R, 'm');
        for (const d of I11.dots) { projF(I11.X0 - 0.02 - d.u * 0.36, Z, _a); ctx.fillStyle = PAL.glass[2]; ctx.beginPath(); ctx.arc(_a[0], (_a[1] + yb) / 2, 0.004, 0, TAU); ctx.fill(); }
      },
      onWindow: () => {
        // 셀을 지나는 별만 그 셀의 색으로
        const n = TIERS[S.tier].stars; const ff = layerXf(R, 'f'); const fm = layerXf(R, 'm');
        ctx.save(); setXf(ctx, R, 'm'); ctx.clip(ARCH_PATH); setScreen(ctx, R);
        const cols = GLASS_LIN;
        for (let i = 0; i < n; i++) {
          const s = STARS[i]; const sx = s.x * ff.s + ff.ox, sy = s.y * ff.s + ff.oy + (R.nudge || 0);
          const wx = (sx - fm.ox) / fm.s, wy = (sy - fm.oy - (R.nudge || 0)) / fm.s;
          if (!inArch(wx, wy)) continue;
          const c = cellAt(S.glass, wx, wy); if (!c) continue;
          ctx.fillStyle = rgbStr(cols[c.color], 1.4, s.b * vis); const r = s.b > 0.8 ? 2 : 1.3; ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
        }
        ctx.restore();
        // 독자가 누른 별에서 창까지의 실선
        for (const d of I11.lines) { const s = STARS[d.id]; const sx = s.x * ff.s + ff.ox, sy = s.y * ff.s + ff.oy + (R.nudge || 0); const w = w2s(R, 'm', 0, -0.5); ctx.strokeStyle = 'rgba(230,224,212,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(w[0], w[1]); ctx.stroke(); }
      },
    });
    drawMain(ctx, R);
  },
  canvasDown(R, x, y, sx, sy) {
    const ff = layerXf(R, 'f'); const n = TIERS[S.tier].stars; let best = -1, bd = 22 * 22;
    for (let i = 0; i < n; i++) { const s = STARS[i]; const dx = s.x * ff.s + ff.ox - sx, dy = s.y * ff.s + ff.oy + (R.nudge || 0) - sy; const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
    if (best < 0) return false;
    if (!I11.lines.some((d) => d.id === best)) { I11.lines.push({ id: best }); I11.dots.push({ id: best, u: h01(best, 911) }); }
    act('i11'); S.dirty = true; return true;
  },
  hits() { return ['cut', 'ship', 'research', 'support', 'reader'].map((k) => ({ id: 'slot-' + k, anchor: 'slot:' + k, show: [0.4, 1], label: { cut: '소성 완료일 칸', ship: '출하일 칸', research: '조사일 칸', support: '보수 지원 종료일 칸', reader: '독자가 읽는 날 칸' }[k] })); },
  onHit(id) { act('i11'); return 'sheet-' + id; },
};

// ----- 준공 검사 -----
const FIN = { sheet: { x0: 0.42, x1: 0.98, y0: -0.86, y1: 0.06 }, per: 0, path: null, recomputed: 0 };
function finPrep() {
  const g = S.glass; let acc = 0; FIN.cum = [];
  for (const c of g.cells) { FIN.cum.push(acc); let L = 0; for (let i = 0; i < c.v.length; i += 2) { const j = (i + 2) % c.v.length; L += Math.hypot(c.v[j] - c.v[i], c.v[j + 1] - c.v[i + 1]); } c._per = L; acc += L; }
  FIN.total = acc;
  const k1 = FIN.cum.findIndex((v) => v >= 0.12 * acc); FIN.k1 = Math.max(0, k1);
  FIN.half = FIN.cum[Math.floor(g.cells.length / 2)];
  const nb = g.bytes.length; FIN.nb = nb; FIN.rows = Math.ceil(nb / 64); FIN.rpc = Math.ceil(FIN.rows / 4);
  FIN.ds = Math.min(0.46 / (4 * 64 + 3 * 8), 0.62 / FIN.rpc);
  FIN.gx = FIN.sheet.x0 + 0.05; FIN.gy = -0.66;
}
function penS(p) {
  const s1 = FIN.cum[FIN.k1];
  // 접사 동안(0.22-0.29) 펜 끝은 한 꼭짓점에 머물고, 그 뒤 첫 변을 따라 천천히 떠난다
  const keys = [[0.1, 0], [0.22, s1], [0.29, s1], [0.34, s1 + 0.0025], [0.46, FIN.half], [0.7, FIN.total]];
  if (p <= keys[0][0]) return 0;
  for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], (p - a[0]) / (b[0] - a[0])); }
  return FIN.total;
}
function penAt(s) {
  const g = S.glass; let k = 0; while (k + 1 < g.cells.length && FIN.cum[k + 1] <= s) k++;
  const c = g.cells[k]; let r = s - FIN.cum[k];
  for (let i = 0; i < c.v.length; i += 2) { const j = (i + 2) % c.v.length; const L = Math.hypot(c.v[j] - c.v[i], c.v[j + 1] - c.v[i + 1]); if (r <= L) { const t = L ? r / L : 0; return { k, i, x: lerp(c.v[i], c.v[j], t), y: lerp(c.v[i + 1], c.v[j + 1], t) }; } r -= L; }
  return { k, i: 0, x: c.v[0], y: c.v[1] };
}
function dotPos(i) { const row = Math.floor(i / 64), col = i % 64; const blk = Math.floor(row / FIN.rpc), rr = row % FIN.rpc; return [FIN.gx + blk * (64 + 8) * FIN.ds + col * FIN.ds, FIN.gy + rr * FIN.ds]; }
function recomputeCrc() { S.crcNow = crc32(serializeGlass(S.glass)); FIN.recomputed++; return S.crcNow; }
SCN.fin = {
  init() { finPrep(); },
  anchor(n, V) {
    const sh = FIN.sheet;
    if (n === 'sheet:cells') return { x: 0.1, y: -0.45 };
    if (n === 'pen') { const c = S.glass.cells[FIN.k1]; return { x: c.v[0], y: c.v[1], feature: 0.004 }; }
    if (n === 'ink') return { x: FIN.gx + 0.04, y: FIN.gy + 0.03, size: 0.075 };
    if (n === 'ink:end') { const q = dotPos(FIN.nb - 1); return { x: q[0], y: q[1] - 0.02, size: 0.075 }; }
    if (n === 'verdict') return { x: sh.x0 + 0.2, y: sh.y0 + 0.13 + 0.0035, feature: 0.012 }; // 마침표가 화면 가운데보다 조금 위
    if (n === 'head') return { x: sh.x0 + 0.02, y: sh.y0 + 0.01 };
    if (n === 'seeds') return { x: sh.x1 + 0.03, y: sh.y0 + 0.1 };
    if (n === 'crc') return { x: sh.x0 + 0.02, y: sh.y0 + 0.17 };
    if (n === 'settle') return { px: [V.W * 0.06, V.H * (V.mobile ? 0.5 : 0.6)] };
    if (n === 'floorpieces') { projF(-1.2, 1.2, _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V, sc = R.sc; const sh = FIN.sheet;
    if (p >= 0.82 && !FIN.checked) { recomputeCrc(); FIN.checked = true; }
    if (p < 0.8) FIN.checked = false;
    const dawn = smooth(inv(0.7, 0.82, p));
    baseScene(ctx, R, {
      near: { scaffold: false }, // 비계가 검사표 앞을 가리지 않게
      onWall: () => {
        // 검사표: p 0.05에 붙는다(스프링)
        const f = setXf(ctx, R, 'm'); const k = clamp(evVal(sc, 'sheet'), 0, 1.15); if (k <= 0.01) return;
        const h = (sh.y1 - sh.y0) * Math.min(1, k);
        ctx.fillStyle = rgbStr(mulLin(GLASS_LIN[4], R.light.tint), 0.32 + 0.6 * R.light.bright); ctx.fillRect(sh.x0, sh.y0, sh.x1 - sh.x0, h);
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 2 / f.s; ctx.strokeRect(sh.x0, sh.y0, sh.x1 - sh.x0, h);
        if (k < 0.9) return;
        // 머리 칸과 판정 칸
        ctx.strokeStyle = 'rgba(14,13,16,0.6)'; ctx.lineWidth = 1 / f.s; ctx.beginPath(); ctx.moveTo(sh.x0, sh.y0 + 0.08); ctx.lineTo(sh.x1, sh.y0 + 0.08); ctx.moveTo(sh.x0, sh.y0 + 0.2); ctx.lineTo(sh.x1, sh.y0 + 0.2); ctx.stroke();
        // 바이트 하나 = 잉크 점 하나(한 줄 64바이트, 네 단). 점의 농도는 바이트 값
        const nOn = Math.floor(FIN.nb * inv(0.46, 0.58, p) + 1e-6); const B = S.glass.bytes; const vb = viewBox(R, 'm');
        if (FIN.ds * f.s < 1.6) {
          ctx.fillStyle = 'rgba(14,13,16,0.6)';
          const full = Math.floor(nOn / 64);
          for (let r = 0; r < full; r++) { const q = dotPos(r * 64); ctx.fillRect(q[0], q[1], 64 * FIN.ds, FIN.ds * 0.8); }
          if (nOn % 64) { const q = dotPos(full * 64); ctx.fillRect(q[0], q[1], (nOn % 64) * FIN.ds, FIN.ds * 0.8); }
        } else {
          for (let i = 0; i < nOn; i++) {
            const q = dotPos(i); if (q[0] < vb[0] - 0.01 || q[0] > vb[2] + 0.01 || q[1] < vb[1] - 0.01 || q[1] > vb[3] + 0.01) continue;
            ctx.fillStyle = `rgba(14,13,16,${(0.25 + 0.75 * (B[i] / 255)).toFixed(3)})`; ctx.beginPath(); ctx.arc(q[0] + FIN.ds / 2, q[1] + FIN.ds / 2, FIN.ds * 0.36, 0, TAU); ctx.fill();
          }
        }
        // 시드 좌표가 여백에 흘러 적힌다(글로도 있음)
        const nSeed = Math.floor(S.glass.n * inv(0.34, 0.46, p));
        if (nSeed > 0) { ctx.fillStyle = 'rgba(14,13,16,0.55)'; for (let i = 0; i < nSeed; i++) ctx.fillRect(sh.x1 - 0.06, sh.y0 + 0.24 + (i % 120) * 0.005, 0.045 * (0.5 + 0.5 * h01(i, 5)), 0.0022); }
        // 판정 칸: 두 16진수 값과 마침표, 펜으로 쓴 판정 줄
        if (p >= 0.82) {
          const ink = 'rgba(14,13,16,0.92)', same = S.crcNow === S.crcLoad;
          wText(ctx, R, 'm', '시공 직후 ' + hex8(S.crcLoad) + ' / 지금 ' + hex8(S.crcNow), sh.x0 + 0.02, sh.y0 + 0.11, 0.018, ink);
          const w = inv(0.82, 0.87, p); const vt = same ? DATA.text.deco.fin[0] : '불일치 — 다시 계산이 필요하다';
          ctx.save(); ctx.beginPath(); ctx.rect(sh.x0, sh.y0 + 0.12, (sh.x1 - sh.x0) * w, 0.05); ctx.clip(); wText(ctx, R, 'm', vt, sh.x0 + 0.02, sh.y0 + 0.155, 0.016, ink); ctx.restore(); setXf(ctx, R, 'm');
          // 판정 칸 접사: 종이 섬유, 마침표 위에 나란한 두 16진수 값
          const qx = sh.x0 + 0.2, qy = sh.y0 + 0.13, mac = f.s > 8 * 0.9 * V.H;
          if (mac) {
            const rnd = mulberry32(0xF1F); ctx.strokeStyle = 'rgba(14,13,16,0.05)'; ctx.lineWidth = 1 / f.s; ctx.beginPath();
            for (let i = 0; i < 160; i++) { const x = qx + (rnd() - 0.5) * 0.05, y = qy + (rnd() - 0.5) * 0.03, Lf = 0.002 + rnd() * 0.008, bd = (rnd() - 0.5) * 0.0015; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Lf / 2, y + bd, x + Lf, y + (rnd() - 0.5) * 0.001); }
            ctx.stroke();
            const fz = 0.0014, cl = qx - 0.0042, cr = qx + 0.0042;
            wText(ctx, R, 'm', '시공 직후', cl, qy - 0.0068, fz * 0.62, 'rgba(14,13,16,0.6)', 'center');
            wText(ctx, R, 'm', hex8(S.crcLoad), cl, qy - 0.0042, fz, ink, 'center');
            wText(ctx, R, 'm', '지금', cr, qy - 0.0068, fz * 0.62, 'rgba(14,13,16,0.6)', 'center');
            wText(ctx, R, 'm', hex8(S.crcNow), cr, qy - 0.0042, fz, ink, 'center');
            wText(ctx, R, 'm', same ? '=' : '≠', qx, qy - 0.0042, fz, 'rgba(14,13,16,0.75)', 'center');
          }
          const pk = evVal(sc, 'period');
          if (pk > 0.01) {
            const rr = 0.003 * Math.min(1.15, pk), yy = qy + 0.006 * (1 - Math.min(pk, 1.2));
            ctx.fillStyle = PAL.lead; ctx.beginPath(); ctx.arc(qx, yy, rr, 0, TAU); ctx.fill();
            if (mac) { // 섬유로 번진 가장자리와 젖은 잉크의 윤기
              const rnd = mulberry32(0x9E1); ctx.strokeStyle = 'rgba(14,13,16,0.55)'; ctx.lineWidth = rr * 0.03; ctx.beginPath();
              for (let i = 0; i < 70; i++) { const a = rnd() * TAU, l = rr * (0.05 + Math.pow(rnd(), 2) * 0.35), a2 = a + (rnd() - 0.5) * 0.3; ctx.moveTo(qx + Math.cos(a) * rr * 0.97, yy + Math.sin(a) * rr * 0.97); ctx.lineTo(qx + Math.cos(a2) * (rr + l), yy + Math.sin(a2) * (rr + l)); }
              ctx.stroke();
              ctx.fillStyle = 'rgba(230,224,212,0.12)'; ctx.beginPath(); ctx.ellipse(qx - rr * 0.32, yy - rr * 0.36, rr * 0.34, rr * 0.18, -0.6, 0, TAU); ctx.fill();
            }
          }
        }
      },
      onFloor: () => {
        // 하루 동안 회랑 바닥에 쌓인 빛 조각
        const vis = smooth(inv(0.56, 0.6, p)); if (vis <= 0) return; setXf(ctx, R, 'm');
        ctx.globalCompositeOperation = 'lighter';
        for (const pc of S.pieces) for (const q of pc.polys) { ctx.fillStyle = rgbStr(GLASS_LIN[q.ci], 1.2, pc.alpha * vis); ctx.beginPath(); for (let i = 0; i < q.pts.length; i += 2) { projF(q.pts[i] * 0.5 - 1.2 + pc.slot * 0.36, 0.3 + q.pts[i + 1] * 0.3, _a); if (!i) ctx.moveTo(_a[0], _a[1]); else ctx.lineTo(_a[0], _a[1]); } ctx.closePath(); ctx.fill(); }
        ctx.globalCompositeOperation = 'source-over';
      },
      onWindow: () => {
        // 검사원의 펜: 직렬화 순서로 셀 윤곽을 짚는다(되감으면 걷힌다)
        const f = setXf(ctx, R, 'm'); const s = penS(p); if (s <= 0) return;
        const pen = penAt(s); const mac = smooth(inv(8, 40, f.s / (0.9 * V.H)));
        ctx.strokeStyle = 'rgba(52,86,184,0.95)'; ctx.lineWidth = Math.max(1.4 / f.s, Math.min(0.0005, 5 / f.s)); ctx.lineJoin = 'round';
        for (let k = 0; k < pen.k; k++) ctx.stroke(S.glass.cells[k].path);
        const c = S.glass.cells[pen.k]; ctx.beginPath(); ctx.moveTo(c.v[0], c.v[1]); for (let i = 2; i <= pen.i * 1 + 1 && i < c.v.length; i += 2) ctx.lineTo(c.v[i], c.v[i + 1]); ctx.lineTo(pen.x, pen.y); ctx.stroke();
        // 검사등: 펜 끝 둘레만 밝힌다
        const lr = 0.012, lg = ctx.createRadialGradient(pen.x, pen.y, 0, pen.x, pen.y, lr);
        lg.addColorStop(0, 'rgba(230,224,212,0.16)'); lg.addColorStop(1, 'rgba(230,224,212,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg; ctx.fillRect(pen.x - lr, pen.y - lr, 2 * lr, 2 * lr); ctx.globalCompositeOperation = 'source-over';
        // 잉크 방울: 꼭짓점에 머무는 동안 부푼다
        const hold = inv(0.22, 0.29, p), dr = Math.max(2 / f.s, Math.min(0.0007, 0.0005 * (0.7 + 0.3 * hold)));
        ctx.fillStyle = 'rgba(52,86,184,0.95)'; ctx.beginPath(); ctx.arc(pen.x, pen.y, dr, 0, TAU); ctx.fill();
        if (dr * f.s > 8) { ctx.strokeStyle = 'rgba(14,13,16,0.45)'; ctx.lineWidth = dr * 0.07; ctx.stroke(); ctx.fillStyle = 'rgba(230,224,212,0.55)'; ctx.beginPath(); ctx.ellipse(pen.x - dr * 0.36, pen.y - dr * 0.38, dr * 0.3, dr * 0.15, -0.5, 0, TAU); ctx.fill(); }
        // 펜: 멀리서는 가는 선, 접사에서는 갈라진 펜촉과 숨구멍
        const ux = 0.351, uy = -0.936, nx = -uy, ny = ux, hw = 0.0011, tl = 0.0065;
        if (mac < 0.99) { ctx.globalAlpha = 1 - mac; ctx.strokeStyle = PAL.text; ctx.lineWidth = Math.max(2 / f.s, Math.min(0.0009, 3 / f.s)); ctx.beginPath(); ctx.moveTo(pen.x, pen.y); ctx.lineTo(pen.x + 0.06, pen.y - 0.16); ctx.stroke(); ctx.globalAlpha = 1; }
        if (mac > 0.01) {
          ctx.globalAlpha = mac; ctx.fillStyle = 'rgba(230,224,212,0.92)'; ctx.beginPath(); ctx.moveTo(pen.x, pen.y);
          for (const [a, b] of [[tl, hw], [0.16, hw], [0.16, -hw], [tl, -hw]]) ctx.lineTo(pen.x + ux * a + nx * b, pen.y + uy * a + ny * b);
          ctx.closePath(); ctx.fill(); ctx.strokeStyle = PAL.lead; ctx.lineWidth = 1.5 / f.s; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(pen.x + ux * 0.0002, pen.y + uy * 0.0002); ctx.lineTo(pen.x + ux * 0.0042, pen.y + uy * 0.0042); ctx.stroke();
          ctx.fillStyle = PAL.lead; ctx.beginPath(); ctx.arc(pen.x + ux * 0.0047, pen.y + uy * 0.0047, 0.00022, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }
      },
    });
    // 새벽의 청회색 빛이 동쪽에서 덮어 오는 면(아직 밝지 않은 쪽에 그늘)
    if (p > 0.6 && dawn < 1) drawBand(ctx, R, 0, dawn * 1.15 - 0.05, 2, 0.12, '14,13,16', 0.45);
    drawMain(ctx, R);
  },
};
