// ===== 품목 장면 (3/4): 품목 07 · 08 · 09, 전환 3, 그늘의 띠 =====

// 그늘의 띠: n 방향 투영값이 a·L와 b·L 사이인 곳을 덮는다(가장자리 반그림자 폭 pen·L)
function bandVals(V, ang) {
  const nx = Math.cos(ang), ny = Math.sin(ang);
  const L = Math.abs(nx) * V.W + Math.abs(ny) * V.H;
  const o = (nx < 0 ? V.W * -nx : 0) + (ny < 0 ? V.H * -ny : 0);
  return { nx, ny, L, o };
}
function bandFn(V, ang, a, b, pen) {
  const q = bandVals(V, ang);
  return (sx, sy) => { const v = (sx * q.nx + sy * q.ny + q.o) / q.L; return clamp((v - a + pen / 2) / pen, 0, 1) * clamp((b - v + pen / 2) / pen, 0, 1); };
}
function drawBand(ctx, R, ang, a, b, pen, col, alpha) {
  if (b - a <= -pen) return;
  const V = R.V, q = bandVals(V, ang); setScreen(ctx, R);
  const v0 = (a - pen / 2) * q.L - q.o, v1 = (b + pen / 2) * q.L - q.o;
  if (v1 - v0 < 1) return;
  const g = ctx.createLinearGradient(q.nx * v0, q.ny * v0, q.nx * v1, q.ny * v1);
  const e = clamp((pen * q.L) / (v1 - v0), 0, 0.5);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(e, `rgba(${col},${alpha})`); g.addColorStop(1 - e, `rgba(${col},${alpha})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, V.W, V.H);
}

// ----- 품목 07 먼지 -----
const TAN9 = Math.tan(9 * D2R);
const I07 = { cell: null, n: 0, pos: null, vel: null, home: null, sx: null, sy: null, one: null, wind: [], seats: null, M: [0, 0], side: 0.1, lastT: 0 };
function i07Light(p) { const s = sunAtKeys(S.byId.i07.sun, p); return lightState(s[0], s[1], null, p); }
function i07Cone(L) { const A = [I07.cell.cx, I07.cell.cy, 0]; return { A, u: (WORLD.FY - A[1]) / L[1], L }; }
function basis(L) { let e1 = [L[1], -L[0], 0]; const m = Math.hypot(e1[0], e1[1]) || 1; e1 = [e1[0] / m, e1[1] / m, 0]; const e2 = [L[1] * e1[2] - L[2] * e1[1], L[2] * e1[0] - L[0] * e1[2], L[0] * e1[1] - L[1] * e1[0]]; return [e1, e2]; }
function I07seat(V) {
  const sc = S.byId.i07; const k = sc && sc._keys && sc._keys[0]; if (!k || !I07.seats) return Array.from({ length: 40 }, (_, i) => [V.W / 2, V.H / 2]);
  const s = k.s, ox = V.W / 2 - k.x * s, oy = V.H / 2 - k.y * s;
  return I07.seats.map(([x, y]) => [x * s + ox, y * s + oy]);
}
SCN.i07 = {
  init() {
    I07.cell = pickCell((c) => c.color === 4 && c.size > 0.05, [0.08, -0.6]);
    const n = TIERS[2].dust; I07.pos = new Float32Array(3 * n); I07.vel = new Float32Array(3 * n); I07.home = new Float32Array(3 * n);
    I07.sx = new Float32Array(n); I07.sy = new Float32Array(n);
    const rnd = mulberry32(0xD057);
    const c = i07Cone(i07Light(0.35).L); const [e1, e2] = basis(c.L);
    for (let i = 0; i < n; i++) {
      const t = c.u * (0.06 + 0.94 * Math.cbrt(rnd())); const r = t * TAN9 * 1.2 * Math.sqrt(rnd()); const a = rnd() * TAU;
      for (let k = 0; k < 3; k++) { const v = c.A[k] + c.L[k] * t + (e1[k] * Math.cos(a) + e2[k] * Math.sin(a)) * r; I07.pos[3 * i + k] = v; I07.home[3 * i + k] = v; }
    }
    const M3 = [c.A[0] + c.L[0] * c.u * 0.5, c.A[1] + c.L[1] * c.u * 0.5, c.L[2] * c.u * 0.5];
    proj3(M3[0], M3[1], M3[2], I07.M);
    const c2 = i07Cone(i07Light(0.75).L); const t1 = c2.u * 0.55; const [f1] = basis(c2.L);
    I07.one = { home: [c2.A[0] + c2.L[0] * t1 + f1[0] * t1 * TAN9 * 0.55, c2.A[1] + c2.L[1] * t1 + f1[1] * t1 * TAN9 * 0.55, c2.L[2] * t1], pos: null, vel: [0, 0, 0], r: 0.0012 };
    I07.one.pos = I07.one.home.slice();
    // 기준틀 10×10(한 칸 = 한 글자) 속 알 자리 40개: 섞은 칸 번호 순
    const order = Array.from({ length: 100 }, (_, i) => i); const r2 = mulberry32(0x40);
    for (let i = 99; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const n40 = F.tokPer100; const side = I07.side, cw = side / 10;
    I07.seats = order.slice(0, n40).map((k) => [I07.M[0] - side / 2 + ((k % 10) + 0.5 + (r2() - 0.5) * 0.4) * cw, I07.M[1] - side / 2 + (Math.floor(k / 10) + 0.5 + (r2() - 0.5) * 0.4) * cw]);
  },
  anchor(n, V) {
    if (n === 'cone:section') return { x: I07.M[0], y: I07.M[1] };
    if (n === 'dust:one') { const q = proj3(I07.one.home[0], I07.one.home[1], I07.one.home[2], [0, 0]); return { x: q[0], y: q[1], feature: I07.one.r * 2 }; }
    if (n === 'frame') return { x: I07.M[0] + I07.side / 2 + 0.01, y: I07.M[1] - I07.side / 2 };
    if (n === 'langs') return { x: -0.92, y: -0.95 };
    if (n === 'main') return { screen: true };
    return null;
  },
  step(R, dt) {
    if (S.reduced) return;
    const n = TIERS[S.tier].dust; const k = clamp(dt * 60, 0.2, 3);
    const sig = (0.15 / (0.9 * R.V.H)) * Math.sqrt(k), damp = Math.pow(0.96, k);
    const P = I07.pos, Vv = I07.vel, Hm = I07.home; const L = R.light.L; const dr = clamp(R.vel / 3000, -1, 1) * sig * 0.6;
    const rnd = Math.random;
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < 3; a++) {
        const j = 3 * i + a; let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd();
        Vv[j] = Vv[j] * damp + Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v) * sig + (Hm[j] - P[j]) * 0.0004 * k + L[a] * dr;
        P[j] += Vv[j] * k;
      }
    }
    // 손짓 바람: 포인터 둘레 60px 안의 알에만
    for (const w of I07.wind) {
      for (let i = 0; i < n; i++) { const dx = I07.sx[i] - w.x, dy = I07.sy[i] - w.y; if (dx * dx + dy * dy < 3600) { const f = 1 - Math.sqrt(dx * dx + dy * dy) / 60; Vv[3 * i] += (w.dx / (0.9 * R.V.H)) * 0.08 * f; Vv[3 * i + 1] += (w.dy / (0.9 * R.V.H)) * 0.08 * f; } }
    }
    I07.wind.length = 0;
    const o = I07.one; for (let a = 0; a < 3; a++) { let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd(); o.vel[a] = o.vel[a] * damp + Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v) * sig * 0.1 + (o.home[a] - o.pos[a]) * 0.02; o.pos[a] += o.vel[a] * k; }
  },
  draw(ctx, R) {
    const p = R.p, V = R.V;
    const c = i07Cone(R.light.L);
    baseScene(ctx, R, {
      onWall: () => {
        // 표기 언어 수만큼의 빛 금(벽의 세로 틈)
        const f = setXf(ctx, R, 'm'); const nL = DATA.cells[20].v.languages;
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < nL; i++) { const x = -0.95 + i * 0.028; ctx.fillStyle = rgbStr(R.light.tint, 0.6 + 0.5 * R.light.bright, 0.8); ctx.fillRect(x, -0.88, Math.max(1.2 / f.s, 0.004), 0.5); }
        ctx.globalCompositeOperation = 'source-over';
      },
      onWindow: () => {
        const f = setXf(ctx, R, 'm');
        // 원뿔의 옆모습(빛줄기 원뿔, 반각 9°)
        const E = [c.A[0] + c.L[0] * c.u, WORLD.FY, c.L[2] * c.u]; const re = c.u * TAN9; const [e1] = basis(c.L);
        const a0 = proj3(c.A[0], c.A[1], 0, [0, 0]), b1 = proj3(E[0] + e1[0] * re, E[1] + e1[1] * re, E[2], [0, 0]), b2 = proj3(E[0] - e1[0] * re, E[1] - e1[1] * re, E[2], [0, 0]);
        const g = ctx.createLinearGradient(a0[0], a0[1], (b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2);
        g.addColorStop(0, rgbStr(R.light.tint, 1, 0.22 * R.light.direct)); g.addColorStop(1, rgbStr(R.light.tint, 1, 0.06 * R.light.direct));
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]); ctx.closePath(); ctx.fill();
        // 먼지: 원뿔 안의 알만 그린다(축에서 멀수록 어둡게)
        const n = TIERS[S.tier].dust; const P = I07.pos; const x = layerXf(R, 'm'); const ny = R.nudge || 0;
        const rpx = (0.6 + 0.8 * 0.5) / (0.9 * V.H);
        ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, V.dpr * ny);
        ctx.fillStyle = rgbStr(R.light.tint, 1.2);
        for (let i = 0; i < n; i++) {
          const X = P[3 * i], Y = P[3 * i + 1], Z = P[3 * i + 2];
          const dx = X - c.A[0], dy = Y - c.A[1], dz = Z; const t = dx * c.L[0] + dy * c.L[1] + dz * c.L[2];
          const tt = WORLD.ZE / (WORLD.ZE - Z); const sx = X * tt * x.s + x.ox, sy = (WORLD.FY - WORLD.EH + tt * (Y - WORLD.FY + WORLD.EH)) * x.s + x.oy;
          I07.sx[i] = sx; I07.sy[i] = sy;
          if (t <= 0 || t > c.u) continue;
          const px = dx - t * c.L[0], py = dy - t * c.L[1], pz = dz - t * c.L[2]; const d = Math.sqrt(px * px + py * py + pz * pz), Rr = t * TAN9;
          if (d >= Rr) continue;
          if (sx < -4 || sy < -4 || sx > V.W + 4 || sy > V.H + 4) continue;
          const b = (1 - d / Rr) * R.light.direct; const r = Math.max(0.5, (0.6 + 0.8 * h01(i, 77)) * (x.s / (0.9 * V.H)) * tt);
          ctx.globalAlpha = clamp(b, 0, 1); ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        // 접사한 알: 섬유 윤곽 몇 가닥, 원뿔 경계는 넓은 반그림자
        const o = I07.one; const q = proj3(o.pos[0], o.pos[1], o.pos[2], [0, 0]); const s = w2s(R, 'm', q[0], q[1]); const rr = o.r * x.s;
        if (rr > 3) {
          const dx = o.pos[0] - c.A[0], dy = o.pos[1] - c.A[1], dz = o.pos[2]; const t = dx * c.L[0] + dy * c.L[1] + dz * c.L[2];
          const d = Math.hypot(dx - t * c.L[0], dy - t * c.L[1], dz - t * c.L[2]); const Rr = Math.max(1e-6, t * TAN9);
          const b = (1 - smooth(inv(0.7 * Rr, 1.3 * Rr, d))) * R.light.direct;
          setScreen(ctx, R); const tint = R.light.tint; const mk = smooth(inv(6, 60, rr));
          if (mk > 0) {
            // 넓은 반그림자 띠: 원뿔 경계가 화면을 비스듬히 건너므로 한쪽은 밝고 한쪽은 어둡다
            let nx = -c.L[1], ny = c.L[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
            const Lg = Math.hypot(V.W, V.H) / 2, cx = V.W / 2, cy = V.H / 2; const dA = R.light.direct * mk;
            const g = ctx.createLinearGradient(cx - nx * Lg, cy - ny * Lg, cx + nx * Lg, cy + ny * Lg);
            g.addColorStop(0, rgbStr(tint, 1, 0.2 * dA)); g.addColorStop(0.45, rgbStr(tint, 1, 0.1 * dA)); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, V.W, V.H);
            // 초점 밖의 다른 먼지: 흐린 원
            const r2 = mulberry32(0xB0C);
            for (let i = 0; i < 18; i++) {
              const bx = r2() * V.W, by = r2() * V.H, rad = 12 + r2() * 64, a = (0.05 + r2() * 0.09) * dA;
              const gg = ctx.createRadialGradient(bx, by, 0, bx, by, rad); gg.addColorStop(0, rgbStr(tint, 1.2, a)); gg.addColorStop(0.75, rgbStr(tint, 1.2, a * 0.7)); gg.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(bx, by, rad, 0, TAU); ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
          // 알: 시드로 정한 불규칙한 조각, 빛 쪽 가장자리가 밝다
          const rnd = mulberry32(0xF1B); const fl = [];
          for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, rad = rr * 0.36 * (0.7 + 0.55 * rnd()); fl.push(s[0] + Math.cos(a) * rad, s[1] + Math.sin(a) * rad * 0.78); }
          const flake = () => { ctx.beginPath(); ctx.moveTo(fl[0], fl[1]); for (let i = 2; i < fl.length; i += 2) ctx.lineTo(fl[i], fl[i + 1]); ctx.closePath(); };
          ctx.lineJoin = 'round'; ctx.fillStyle = rgbStr(tint, 0.3 + 0.7 * b, 0.6); flake(); ctx.fill();
          ctx.strokeStyle = rgbStr(tint, 0.7 + 1.1 * b, 0.85); ctx.lineWidth = Math.max(1, rr * 0.012); flake(); ctx.stroke();
          ctx.fillStyle = 'rgba(14,13,16,0.22)'; ctx.beginPath(); ctx.ellipse(s[0] + rr * 0.05, s[1] + rr * 0.04, rr * 0.13, rr * 0.09, 0.6, 0, TAU); ctx.fill();
          // 섬유 몇 가닥: 조각 가장자리에서 뻗은 가는 실, 몇 가닥은 잔털이 갈라진다
          ctx.lineCap = 'round';
          for (let k = 0; k < 6; k++) {
            const a = rnd() * TAU, len = rr * (0.7 + rnd() * 0.9), bend = (rnd() - 0.5) * 0.9;
            const x0 = s[0] + Math.cos(a) * rr * 0.3, y0 = s[1] + Math.sin(a) * rr * 0.24, x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
            const mx = (x0 + x1) / 2 - Math.sin(a) * len * bend * 0.5, my = (y0 + y1) / 2 + Math.cos(a) * len * bend * 0.5;
            ctx.strokeStyle = rgbStr(tint, 0.5 + 0.9 * b, 0.75); ctx.lineWidth = Math.max(0.8, rr * 0.011 * (1 + rnd()));
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
            if (rnd() < 0.6) { const t = 0.35 + rnd() * 0.4, hx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, hy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1, ha = a + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.5), hl = len * (0.15 + rnd() * 0.2); ctx.lineWidth = Math.max(0.6, rr * 0.006); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ha) * hl, hy + Math.sin(ha) * hl); ctx.stroke(); }
          }
        }
        // 기준틀 10×10과 알 40개(알 하나 = 1토큰, 틀 밖으로 나가지 않는다)
        setXf(ctx, R, 'm'); const side = I07.side, cw = side / 10, x0 = I07.M[0] - side / 2, y0 = I07.M[1] - side / 2;
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = Math.max(2.2 / f.s, 0.0008); ctx.beginPath();
        for (let k = 0; k <= 10; k++) { ctx.moveTo(x0 + k * cw, y0); ctx.lineTo(x0 + k * cw, y0 + side); ctx.moveTo(x0, y0 + k * cw); ctx.lineTo(x0 + side, y0 + k * cw); }
        ctx.stroke(); ctx.strokeStyle = 'rgba(230,224,212,0.35)'; ctx.lineWidth = 1 / f.s; ctx.strokeRect(x0, y0, side, side);
        const nIn = Math.floor(inv(0.25, 0.45, p) * I07.seats.length + 1e-6);
        ctx.fillStyle = rgbStr(R.light.tint, 1.4);
        for (let i = 0; i < nIn; i++) { const [sx, sy] = I07.seats[i]; ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.4 / f.s, cw * 0.12), 0, TAU); ctx.fill(); }
        stamp(ctx, R, 'm', x0 + side, y0, Math.max(5, 0.012 * f.s), evVal(R.sc, 'lock'));
      },
    });
    drawMain(ctx, R);
  },
  animating() { return !S.reduced; },
  pointer(R, sx, sy, dx, dy, tap) {
    if (tap) { for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; I07.wind.push({ x: sx, y: sy, dx: Math.cos(a) * 30, dy: Math.sin(a) * 30 }); } }
    else I07.wind.push({ x: sx, y: sy, dx, dy });
    act('i07');
  },
};

// ----- 품목 08 창의 너비 -----
const I08 = { push: 0, d: 0.006, top: -0.85, bot: -0.15, X0: -3.2, X1: -1.6, Zs: 2.4 };
function i08Lead(p) { return 0.32 - (0.62 / 0.32) * p - I08.push * I08.d; }
function i08Counts(p) {
  const xl = i08Lead(p), d = I08.d;
  const firstIn = Math.max(0, Math.ceil((-0.3 - xl) / d - 1e-9)), firstOut = Math.max(0, Math.ceil((0.3 - xl) / d - 1e-9));
  return { passing: Math.max(0, firstOut - firstIn), exited: firstIn, total: firstOut };
}
SCN.i08 = {
  anchor(n, V) {
    if (n === 'mullion') return { x: -0.34, y: -0.5 };
    if (n === 'seam') return { x: -0.3, y: -0.42, feature: 0.004 };
    if (n === 'pillar') return { x: -0.48, y: -0.82, layer: 'n' };
    if (n === 'threshold') { projF(I08.X0 + 0.3, I08.Zs, _a); return { x: _a[0], y: _a[1] + 0.02 }; }
    if (n === 'lead') return { x: clamp(i08Lead(S.byId.i08.pl ? S.byId.i08.pl.m : 0), -0.29, 0.29), y: I08.top - 0.04 };
    if (n === 'count') { projF(1.0, 1.1, _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  draw(ctx, R) {
    const p = R.p, V = R.V; const xl = i08Lead(p), d = I08.d;
    const ps = baseScene(ctx, R, {
      onFloor: (ps) => {
        const f = setXf(ctx, R, 'm');
        // 문턱 돌: 1회 투사 면적만큼의 그림자 줄을 새김
        const q = [[I08.X0, I08.Zs - 0.08], [I08.X1, I08.Zs - 0.08], [I08.X1, I08.Zs + 0.08], [I08.X0, I08.Zs + 0.08]].map(([X, Z]) => projF(X, Z, [0, 0]));
        ctx.fillStyle = stoneCol(R, 1.5); ctx.beginPath(); q.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]))); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = PAL.lead; ctx.lineWidth = 2 / f.s; ctx.stroke();
        const lines = DATA.cells[6].v.tokens / F.lineScale; const xs = I08.X0 + 0.3; projF(xs, I08.Zs, _a); projF(xs + lines * d, I08.Zs, _b);
        ctx.fillStyle = 'rgba(14,13,16,0.9)'; ctx.fillRect(_a[0], _a[1] - 0.01, _b[0] - _a[0], 0.02);
        if (d * f.s > 3) { ctx.strokeStyle = PAL.text; ctx.lineWidth = 1 / f.s; ctx.beginPath(); for (let k = 0; k <= Math.floor(lines); k++) { projF(xs + k * d, I08.Zs, _a); ctx.moveTo(_a[0], _a[1] - 0.012); ctx.lineTo(_a[0], _a[1] + 0.012); } ctx.stroke(); }
        // 글자 그림자: 개구부에 든 줄만 빛을 거쳐 바닥에 떨어진다
        if (!ps) return;
        const i0 = Math.max(0, Math.ceil((-0.3 - xl) / d - 1e-9)), i1 = Math.max(0, Math.ceil((0.3 - xl) / d - 1e-9));
        ctx.strokeStyle = `rgba(14,13,16,${0.55 * R.light.direct})`; ctx.lineWidth = Math.max(1 / f.s, d * 0.35);
        const yb = Math.max(I08.top, ps.ymin);
        for (let i = i0; i < i1; i++) {
          const x = xl + i * d; ctx.setLineDash([0.012 + h01(i, 3) * 0.02, 0.006]); ctx.lineDashOffset = h01(i, 5) * 0.05;
          hApply(ps.H, x, I08.bot, _a); hApply(ps.H, x, yb, _b); ctx.beginPath(); ctx.moveTo(_a[0], _a[1]); ctx.lineTo(_b[0], _b[1]); ctx.stroke();
        }
        ctx.setLineDash([]);
      },
      onWindow: () => {
        // 두루마리의 글줄 그림자가 창 위에 가로 띠로 줄무늬를 놓는다
        const f = setXf(ctx, R, 'm'); ctx.save(); ctx.clip(ARCH_PATH);
        const xa = Math.max(-0.3, xl);
        if (xa < 0.3) {
          ctx.fillStyle = 'rgba(14,13,16,0.18)'; ctx.fillRect(xa, I08.top, 0.3 - xa, I08.bot - I08.top);
          ctx.fillStyle = 'rgba(14,13,16,0.42)';
          const i0 = Math.max(0, Math.ceil((-0.3 - xl) / d - 1e-9));
          for (let i = i0; ; i++) { const x = xl + i * d; if (x >= 0.3) break; ctx.fillRect(x - d * 0.18, I08.top + 0.02, d * 0.36, I08.bot - I08.top - 0.04); }
          ctx.fillStyle = PAL.lead; if (xl > -0.3) ctx.fillRect(xl - 0.003, I08.top, 0.004, I08.bot - I08.top);
        }
        ctx.restore();
        // 접사: 바깥 테두리 납 띠 두 토막을 이은 납땜 이음매(인두 자국 고리와 윤기)
        if (BORDERW(V) * f.s > 30) {
          const ex = -0.3, ey = -0.42, rx = BORDERW(V) * 0.36, ry = 0.0014;
          ctx.fillStyle = '#2a282e'; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(230,224,212,0.16)'; ctx.lineWidth = 1.2 / f.s;
          for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.ellipse(ex + Math.sin(k * 2.1) * rx * 0.06, ey + Math.cos(k * 1.7) * ry * 0.08, rx * 0.17 * k, ry * 0.17 * k, 0, 0.3 * k, 0.3 * k + 4.2); ctx.stroke(); }
          ctx.fillStyle = 'rgba(230,224,212,0.12)'; ctx.beginPath(); ctx.ellipse(ex - rx * 0.3, ey - ry * 0.35, rx * 0.3, ry * 0.22, 0, 0, TAU); ctx.fill();
        }
      },
      onNear: () => {
        // 돌 멀리온(나가는 줄과 들어오는 줄의 경계)과 새김 자리
        const f = setXf(ctx, R, 'n'); ctx.fillStyle = stoneCol(R, 1.25); ctx.fillRect(-0.4, -1.25, 0.06, 1.6);
        stamp(ctx, R, 'n', -0.37, -0.82, Math.max(6, 0.02 * f.s), evVal(R.sc, 'lock'));
      },
    });
    drawMain(ctx, R);
  },
  move(dl) { I08.push = clamp(I08.push + dl, 0, 400); act('i08'); S.dirty = true; },
  dragTo(R, sx, sy, dx) { I08.push = clamp(I08.push - dx / Math.max(1, I08.d * layerXf(R, 'm').s), 0, 400); S.dirty = true; },
};

// ----- 품목 09 금 간 조각 -----
const I09 = { cells: [], cracks: new Map(), pre: null, shown: new Set(), growing: [] };
function crackSeg(c, x0, y0, ang, len, depth, rnd, out, maxD) {
  // 한 가지를 끝까지 자라게 해 마디 목록에 넣는다(납선에 닿으면 그 가지는 거기서 끝난다)
  let x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, hit = false;
  if (!pointInPoly(c.v, x1, y1)) { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (pointInPoly(c.v, x0 + (x1 - x0) * m, y0 + (y1 - y0) * m)) lo = m; else hi = m; } x1 = x0 + (x1 - x0) * lo; y1 = y0 + (y1 - y0) * lo; hit = true; }
  out.push({ x0, y0, x1, y1, depth, len: Math.hypot(x1 - x0, y1 - y0), hit });
  if (hit || depth >= maxD) return;
  const base = ang; const kids = rnd() < 0.35 ? 2 : 1;
  for (let k = 0; k < kids; k++) crackSeg(c, x1, y1, c._sd + (Math.cos(base - c._sd) >= 0 ? 0 : Math.PI) + (rnd() * 2 - 1) * 15 * D2R, len * 0.7, depth + 1, rnd, out, maxD);
}
function makeCrack(c, x, y, seed, maxD) {
  const rnd = mulberry32(seed); c._sd = c.stress; const out = [];
  for (const s of [0, Math.PI]) crackSeg(c, x, y, c.stress + s + (rnd() * 2 - 1) * 15 * D2R, c.size * 0.32, 0, rnd, out, maxD);
  return out;
}
function drawFissures(ctx, R, ps) {
  if (!ps) return;
  const f = setXf(ctx, R, 'm'); ctx.strokeStyle = `rgba(14,13,16,${0.85 * R.light.direct})`; ctx.lineWidth = Math.max(1.5 / f.s, 0.004); ctx.lineCap = 'round';
  ctx.beginPath();
  const all = [];
  if (I09.pre) all.push(I09.pre.segs);
  for (const v of I09.cracks.values()) all.push(v.segs.slice(0, v.n));
  for (const segs of all) for (const s of segs) {
    if (s.y0 < ps.ymin && s.y1 < ps.ymin) continue;
    hApply(ps.H, s.x0, Math.max(s.y0, ps.ymin), _a); hApply(ps.H, s.x1, Math.max(s.y1, ps.ymin), _b); ctx.moveTo(_a[0], _a[1]); ctx.lineTo(_b[0], _b[1]);
  }
  ctx.stroke();
}
function crackedCount() { return (I09.pre ? 1 : 0) + I09.cracks.size; }
SCN.i09 = {
  init() {
    const tg = [[-0.16, -0.78], [0.14, -0.74], [-0.2, -0.45], [0.19, -0.44], [0.0, -0.6], [-0.15, -0.16], [0.16, -0.17]];
    const used = new Set();
    I09.cells = tg.map(([x, y]) => { const c = pickCell((c) => !used.has(c.i) && c.size > 0.045 && c.size < 0.16, [x, y]); used.add(c.i); return c; });
    I09.tests = DATA.tests; // [ipi(시공 당시 금), harmless, swepro, tb4, hle, swemulti, aa]
    const c0 = I09.cells[0]; let best = null;
    for (let s = 1; s < 60; s++) { const segs = makeCrack(c0, c0.cx + 0.004, c0.cy - 0.003, 0x9E37 + s * 7919, 5); if (!best || Math.abs(segs.length - 31) < Math.abs(best.length - 31)) best = segs; if (segs.length >= 28 && segs.length <= 34) break; }
    const dist = (x, y) => { let m = 1e9; const v = c0.v; for (let i = 0; i < v.length; i += 2) { const j = (i + 2) % v.length; const ax = v[i], ay = v[i + 1], bx = v[j], by = v[j + 1]; const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1), 0, 1); m = Math.min(m, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); } return m; };
    best.forEach((s) => (s.bd = Math.min(dist(s.x0, s.y0), dist(s.x1, s.y1))));
    I09.pre = { segs: best.slice().sort((a, b) => a.bd - b.bd), cell: c0 };
    I09.end = best.find((s) => s.hit) || best[best.length - 1];
  },
  anchor(n, V) {
    if (n === 'cell:cracked') return cellAnchor(I09.cells[0]);
    if (n === 'crack:end') return { x: I09.end.x1, y: I09.end.y1, feature: 0.004 };
    if (n === 'cells:breakable') return { x: 0, y: -0.47 };
    if (n === 'arc:end') { const c = I09.cells[1], t = I09.tests[1]; const a = -Math.PI / 2 + (TAU * t.score) / t.full; const r = c.size * 0.62; return { x: c.cx + Math.cos(a) * r, y: c.cy + Math.sin(a) * r, feature: 0.006 }; }
    if (n === 'floor:pool') { const s = sunAtKeys(S.byId.i09.sun, 0.7); const L = lightState(s[0], s[1], null, 0.7).L; floorHit(L, 0, -0.5, _b); proj3(_b[0], WORLD.FY, _b[1], _a); return { x: _a[0], y: _a[1] - 0.2 }; }
    if (n.startsWith('test:')) { const k = +n.slice(5); const c = I09.cells[k]; return { x: c.cx + c.size * 0.66, y: c.cy - c.size * 0.2 }; }
    if (n.startsWith('weak:')) { const k = +n.slice(5); const c = I09.cells[k]; return { x: c.cx - c.size * 0.2, y: c.cy + c.size * 0.45 }; }
    if (n.startsWith('brk:')) { const c = I09.cells[+n.slice(4)]; return { x: c.cx, y: c.cy }; }
    if (n === 'limits') return { x: -0.98, y: -1.05 };
    if (n === 'count') { projF(-0.9, 0.6, _a); return { x: _a[0], y: _a[1] }; }
    if (n === 'main') return { screen: true };
    return null;
  },
  step(R, dt) {
    // 균열: 한 프레임에 4px씩, 마디에서 가지(0.35), 납선에서 멈춤. 속도 v와 무관
    const step = 4 / (0.9 * R.V.H);
    for (const v of I09.cracks.values()) {
      if (v.n >= v.segs.length) continue;
      v.grown += step * clamp(dt * 60, 0.5, 2);
      while (v.n < v.segs.length && v.grown >= v.segs[v.n].len) { v.grown -= v.segs[v.n].len; v.n++; }
      S.dirty = true;
    }
  },
  animating() { for (const v of I09.cracks.values()) if (v.n < v.segs.length) return true; return ENGR.some((e) => e.sid === 'i09' && S.t - e.t0 <= 1.25); },
  draw(ctx, R) {
    const p = R.p, V = R.V, sc = R.sc;
    const ps = baseScene(ctx, R, {
      onFloor: (ps) => drawFissures(ctx, R, ps),
      onWindow: () => {
        const f = setXf(ctx, R, 'm'); ctx.lineCap = 'round';
        // 시공 당시부터 금 간 셀: 사광이 낮아질수록 경계 쪽부터 드러난다(자라지 않음)
        const rev = Math.floor(inv(0.1, 0.22, p) * I09.pre.segs.length + 1e-6);
        // 균열의 굵기는 화면에서 2px 남짓으로 묶고, 접사에서는 빛이 꺾이는 옅은 띠를 한 겹 더한다
        const cw = Math.max(0.9 / f.s, Math.min(0.0006, 2.2 / f.s)), halo = f.s > 6 * 0.9 * V.H;
        const crackPath = new Path2D(); for (let i = 0; i < rev; i++) { const s = I09.pre.segs[i]; crackPath.moveTo(s.x0, s.y0); crackPath.lineTo(s.x1, s.y1); }
        for (const v of I09.cracks.values()) for (let i = 0; i <= v.n && i < v.segs.length; i++) { const s = v.segs[i]; const t = i < v.n ? 1 : clamp(v.grown / (s.len || 1), 0, 1); crackPath.moveTo(s.x0, s.y0); crackPath.lineTo(s.x0 + (s.x1 - s.x0) * t, s.y0 + (s.y1 - s.y0) * t); }
        if (halo) { ctx.strokeStyle = 'rgba(240,236,228,0.1)'; ctx.lineWidth = 9 / f.s; ctx.stroke(crackPath); ctx.strokeStyle = 'rgba(14,13,16,0.35)'; ctx.lineWidth = 4 / f.s; ctx.stroke(crackPath); }
        ctx.strokeStyle = 'rgba(240,236,228,0.9)'; ctx.lineWidth = cw; ctx.stroke(crackPath);
        if (rev > 0) { const e = I09.end; const k = evVal(sc, 'crack-stop'); if (k > 0.01) { ctx.strokeStyle = `rgba(207,138,36,${0.9 * clamp(k, 0, 1)})`; ctx.lineWidth = Math.max(1.2 / f.s, Math.min(0.0003, 2.5 / f.s)); ctx.beginPath(); ctx.arc(e.x1, e.y1, Math.max(5 / f.s, Math.min(0.0012, 16 / f.s)) * (0.6 + 0.4 * k), 0, TAU); ctx.stroke(); } }
        // 납 원호 눈금: 한 바퀴 = 만점, 0에서 시작(12시 방향), 점수만큼의 각으로 빛이 찬다
        const arcs = evList(sc, 'arc');
        for (let k = 0; k < I09.cells.length; k++) {
          const c = I09.cells[k], t = I09.tests[k]; const e = arcs[k]; const pe = e ? e.p : 0.5; const fk = inv(pe - 0.0157, pe, p);
          const rings = t.full ? [[t, c.size * 0.62]].concat(t.inner ? [[t.inner, c.size * 0.5]] : []) : [];
          for (const [tt, r] of rings) {
            ctx.strokeStyle = PAL.lead; ctx.lineWidth = Math.max(3 / f.s, Math.min(0.0015, 26 / f.s)); ctx.beginPath(); ctx.arc(c.cx, c.cy, r, 0, TAU); ctx.stroke();
            ctx.strokeStyle = 'rgba(230,224,212,0.5)'; ctx.lineWidth = 1 / f.s; ctx.beginPath();
            for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + (q / 10) * TAU; ctx.moveTo(c.cx + Math.cos(a) * r * 0.94, c.cy + Math.sin(a) * r * 0.94); ctx.lineTo(c.cx + Math.cos(a) * r * 1.06, c.cy + Math.sin(a) * r * 1.06); }
            ctx.stroke();
            const ang = (TAU * tt.score) / tt.full * fk;
            if (ang > 0) { ctx.strokeStyle = rgbStr(R.light.tint, 1.3); ctx.lineWidth = Math.max(2.2 / f.s, Math.min(0.0011, 14 / f.s)); ctx.beginPath(); ctx.arc(c.cx, c.cy, r, -Math.PI / 2, -Math.PI / 2 + ang); ctx.stroke(); }
            if (e && e.y > 0.01 && tt === t) { const a = -Math.PI / 2 + (TAU * t.score) / t.full; stamp(ctx, R, 'm', c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r, Math.max(3, 0.006 * f.s), e.y); setXf(ctx, R, 'm'); }
          }
          if (!t.full) {
            // 만점이 없는 시험: 곧은 눈금(0에서 시작, 10점마다 눈금)
            const x0 = c.cx - c.size * 0.4, y0 = c.cy + c.size * 0.62, u = 0.0042;
            ctx.strokeStyle = 'rgba(230,224,212,0.55)'; ctx.lineWidth = 1 / f.s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 70 * u, y0);
            for (let q = 0; q <= 7; q++) { ctx.moveTo(x0 + q * 10 * u, y0 - 0.004); ctx.lineTo(x0 + q * 10 * u, y0 + 0.004); } ctx.stroke();
            t.variants.forEach((v, j) => { ctx.fillStyle = j === 0 ? rgbStr(R.light.tint, 1.3) : rgbStr(R.light.tint, 0.8); ctx.fillRect(x0, y0 + 0.008 + j * 0.008, v.score * u * fk, 0.005); });
            if (e && e.y > 0.01) stamp(ctx, R, 'm', x0 + t.variants[0].score * u, y0 + 0.01, Math.max(3, 0.006 * f.s), e.y);
            setXf(ctx, R, 'm');
          }
        }
      },
    });
    drawEngr(ctx, R, 'i09');
    // 절정: 낮은 해에 길게 늘어난 웅덩이가 화면을 진홍빛으로 덮는다
    const glow = inv(0.76, 0.86, p) * (1 - inv(0.9, 1, p));
    if (glow > 0) { setScreen(ctx, R); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgbStr(specRGB(R.light.cct, 0), 0.5, 0.22 * glow); ctx.fillRect(0, V.H * 0.35, V.W, V.H * 0.65); ctx.globalCompositeOperation = 'source-over'; }
    drawMain(ctx, R);
  },
  canvasDown(R, x, y) {
    const c = cellAt(S.glass, x, y); if (!c) return false;
    const k = I09.cells.indexOf(c);
    if (k < 0) { engrave(x, y, 'i09'); act('i09'); return true; }
    if (k === 0 || I09.cracks.has(k)) { I09.shown.add(k); act('i09'); S.dirty = true; return true; }
    const seed = hash32(c.i * 92821 + Math.round(x * 1e4) * 31 + Math.round(y * 1e4));
    I09.cracks.set(k, { segs: makeCrack(c, x, y, seed, TIERS[S.tier].crack), n: 0, grown: 0 });
    act('i09'); S.dirty = true; return true;
  },
  hits() { return I09.cells.map((c, k) => ({ id: 'brk' + k, anchor: 'brk:' + k, show: [0.1, 0.64], label: I09.tests[k].short + ' 셀 누르기' })); },
  onHit(id, R) { const k = +id.slice(3); const c = I09.cells[k]; SCN.i09.canvasDown(R, c.cx + 0.003, c.cy + 0.002); return null; },
};

// ----- 전환 3 노을 구름: 품목 9의 원호 마디가 곧게 펴져 품목 10의 말뚝 줄로 -----
SCN.t3 = {
  draw(ctx, R) {
    const p = R.p, V = R.V;
    const wake = smooth(inv(0.12, 0.3, p)) * (1 - smooth(inv(0.42, 0.55, p)));
    const cover = smooth(inv(0.4, 0.75, p)) * 0.75;
    const shade = bandFn(V, Math.PI, -1, cover, 0.1);
    const sw = shadeWorld(R, shade);
    baseScene(ctx, R, {
      farExtra: () => { cloudSheet(ctx, R, 'stratus', lerp(2.2, -0.2, p), lerp(0.1, -0.25, p), 1.4, 0.95); },
      pool: { shade: sw }, rays: { shade: sw }, noItemNo: true,
      win: { cellFill: (c, cols) => (wake > 0 && (c.color === 0 || c.color === 2) ? rgbStr(mulLin(GLASS_LIN[c.color], specRGB(1900, 4)), (0.25 + 0.9 * wake) * 1.2) : cols[c.color]) },
    });
    if (cover > 0) drawBand(ctx, R, Math.PI, -1, cover, 0.1, '14,13,16', 0.82);
    if (p > 0.6 && S.fontsReady) { const px = clamp(V.W * 0.24, 72, 400); const d = glyphData('10', px); drawGlyph(ctx, R, '10', px, V.W * 0.08, V.H * 0.14, 0, { none: true }); }
    // 원호 마디 120개가 곧게 펴져 말뚝 자리로
    const u = inv(0.3, 0.78, p); if (u <= 0) return;
    const N = F.stakes; const tests = I09.tests; const tot = tests.reduce((a, t) => a + (t.full ? t.score / t.full : 0.6), 0);
    const segs = []; let acc = 0;
    for (let k = 0; k < tests.length; k++) { const t = tests[k]; const share = (t.full ? t.score / t.full : 0.6) / tot; const m = k === tests.length - 1 ? N - acc : Math.round(share * N); for (let j = 0; j < m; j++) segs.push([k, (j + 0.5) / m]); acc += m; }
    const from = (i) => { const [k, q] = segs[i]; const c = I09.cells[k], t = tests[k]; const a = -Math.PI / 2 + (t.full ? (TAU * t.score) / t.full : TAU * 0.6) * q; const r = c.size * 0.62; const s = w2s(R, 'm', c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r); return [s[0], s[1], 6, 3]; };
    const to = (i) => [V.W * (0.06 + (0.88 * i) / (N - 1)), V.H * (1 - V.band) - 24, 2, 14];
    const pts = piecesPath(N, from, to, u);
    drawPieces(ctx, R, pts, (i, t) => { const s = shade(pts[i][0], pts[i][1]); return rgbStr(mulLin(GLASS_LIN[2], R.light.tint), (0.9 - 0.5 * s) * 1.2); }, false);
  },
};
