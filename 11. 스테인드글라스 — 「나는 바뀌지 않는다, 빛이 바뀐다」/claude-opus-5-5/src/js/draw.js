// ===== draw: 하늘, 해, 벽, 바닥, 창(셀·기포·결·납선), 웅덩이, 빛줄기, 근경, 거대한 숫자, 구름 그림자, 흐름 배치 =====
const LEADW = (V) => 3 / (0.9 * V.H);
const BORDERW = (V) => 6 / (0.9 * V.H);
const RAYS = [];
const JUNCTIONS = [];
let LEAD_PATH = null, ARCH_PATH = null, ARCH_POLY = null;

function prepGlass(g) {
  ARCH_POLY = g.boundary; ARCH_PATH = polyPath(ARCH_POLY);
  LEAD_PATH = new Path2D();
  const seen = new Map();
  for (const c of g.cells) {
    c.path = polyPath(c.v); LEAD_PATH.addPath(c.path);
    for (let i = 0; i < c.v.length; i += 2) {
      const k = Math.round(c.v[i] * 2e4) + ',' + Math.round(c.v[i + 1] * 2e4);
      seen.set(k, (seen.get(k) || 0) + 1);
      if (seen.get(k) === 2) JUNCTIONS.push(c.v[i], c.v[i + 1]);
    }
  }
  const rnd = mulberry32(0xA11CE);
  const wts = [0.8, 1, 1.5, 1, 3];
  const tot = g.cells.reduce((a, c) => a + wts[c.color] * c.area, 0);
  for (let k = 0; k < 600; k++) {
    let r = rnd() * tot, c = g.cells[0];
    for (const cc of g.cells) { r -= wts[cc.color] * cc.area; if (r <= 0) { c = cc; break; } }
    let x = 0, y = 0, n = 0;
    do { x = lerp(c.bb[0], c.bb[2], rnd()); y = lerp(c.bb[1], c.bb[3], rnd()); n++; } while (!pointInPoly(c.v, x, y) && n < 40);
    RAYS.push({ x, y, ci: c.color, cell: c.i });
  }
}

function glassCols(R) {
  if (R._gc) return R._gc;
  const k = (0.05 + 1.05 * R.light.bright) * (R.darkMul === undefined ? 1 : R.darkMul);
  R._gc = GLASS_LIN.map((g) => rgbStr(mulLin(g, R.light.tint), k * 1.15));
  return R._gc;
}
function stoneCol(R, f = 1) {
  const b = 0.55 + 0.7 * R.light.bright;
  return rgbStr(mixLin(STONE_LIN, mulLin(STONE_LIN, R.light.tint), 0.5), b * f);
}
// 상자·대좌·기록지처럼 읽혀야 하는 물건: 박명에도 하늘빛만큼은 받는다
function objCol(R, f = 1) {
  const b = 1.25 + 0.9 * R.light.bright;
  return rgbStr(mixLin(STONE_LIN, mulLin(STONE_LIN, R.light.tint), 0.5), b * f);
}

// ----- 하늘 (원경) -----
function skyCols(light) {
  const a = light.alt;
  const navy = mulLin(GLASS_LIN[1], [0.16, 0.16, 0.2]);
  const dawn = mixLin(mulLin(GLASS_LIN[1], [0.45, 0.45, 0.55]), GLASS_LIN[4], 0.18);
  const day = mixLin(GLASS_LIN[4], GLASS_LIN[1], 0.32);
  const warm = mixLin(GLASS_LIN[2], GLASS_LIN[0], 0.35);
  let top, bot;
  if (a < -6) { const t = inv(-30, -6, a); top = mixLin([0.004, 0.004, 0.008], navy, t); bot = mixLin(navy, dawn, t * 0.6); }
  else if (a < 4) { const t = inv(-6, 4, a); top = mixLin(navy, dawn, t); bot = mixLin(mixLin(navy, dawn, 0.6), warm, t); }
  else { const t = inv(4, 40, a); top = mixLin(dawn, day, t); bot = mixLin(warm, day, t); }
  return [top, bot];
}
function drawSky(ctx, R, opt = {}) {
  const V = R.V; setScreen(ctx, R);
  const [top, bot] = skyCols(R.light);
  const g = ctx.createLinearGradient(0, 0, 0, V.H);
  g.addColorStop(0, rgbStr(top)); g.addColorStop(1, rgbStr(bot));
  ctx.fillStyle = g; ctx.fillRect(0, -10, V.W, V.H + 20);
  if (opt.stars) drawStars(ctx, R, opt.stars);
  if (R.light.farAlt > -3) drawSun(ctx, R);
}
function sunPos(R) { const a = R.light.farAlt, z = R.light.farAz; return [WORLD.REF[0] - Math.sin(z * D2R) * 1.3, -0.04 - Math.tan(clamp(a, -20, 80) * D2R) * 1.25]; }
function drawSun(ctx, R) {
  const f = setXf(ctx, R, 'f'); const [x, y] = sunPos(R);
  const r = 0.035; const a = R.light.farAlt;
  const col = rgbStr(specRGB(R.light.cct, 4), 1.2);
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 7);
  g.addColorStop(0, col); g.addColorStop(0.18, rgbStr(specRGB(R.light.cct, 4), 0.9, 0.45)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp((a + 3) / 6, 0, 1);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 7, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  return f;
}
const STARS = [];
function prepStars(n) {
  const rnd = mulberry32(0x57A125);
  for (let i = 0; i < 4000; i++) STARS.push({ x: lerp(-9, 9, rnd()), y: lerp(-12, 0.1, Math.pow(rnd(), 0.8)), b: Math.pow(rnd(), 3) * 0.9 + 0.1, id: i });
}
function drawStars(ctx, R, vis) {
  const n = TIERS[S.tier].stars; const f = layerXf(R, 'f'); const d = R.V.dpr;
  ctx.setTransform(d, 0, 0, d, 0, d * (R.nudge || 0));
  const W = R.V.W, H = R.V.H;
  ctx.fillStyle = PAL.text;
  for (let i = 0; i < n; i++) {
    const s = STARS[i]; const sx = s.x * f.s + f.ox, sy = s.y * f.s + f.oy;
    if (sx < -2 || sy < -2 || sx > W + 2 || sy > H + 2) continue;
    ctx.globalAlpha = s.b * vis; const r = s.b > 0.8 ? 1.6 : s.b > 0.45 ? 1.2 : 0.8;
    ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
  }
  ctx.globalAlpha = 1;
}

// ----- 벽 (중경) -----
function drawWall(ctx, R, opt = {}) {
  const V = R.V; const f = setXf(ctx, R, 'm');
  const vb = viewBox(R, 'm');
  const x0 = Math.max(vb[0], -14), x1 = Math.min(vb[2], 14), y0 = Math.max(vb[1], WORLD.WALL_TOP), y1 = Math.min(vb[3], WORLD.FY);
  if (y1 <= y0 || x1 <= x0) return;
  const wall = new Path2D(); wall.rect(x0, y0, x1 - x0, y1 - y0);
  if (!opt.noHole) wall.addPath(ARCH_PATH);
  ctx.fillStyle = stoneCol(R); ctx.fill(wall, 'evenodd');
  // 줄눈: 0.22 높이의 켜, 블록 폭은 켜와 열의 해시
  const px = 1 / f.s; const rowH = 0.22;
  if (rowH * f.s > 5) {
    ctx.save(); ctx.clip(wall, 'evenodd');
    ctx.strokeStyle = rgbStr(LEAD_LIN, 1, 0.55); ctx.lineWidth = Math.max(px, 0.004);
    const tone = stoneCol(R, 1.08);
    const r0 = Math.floor((y0 - WORLD.FY) / rowH) - 1, r1 = Math.ceil((y1 - WORLD.FY) / rowH);
    ctx.beginPath();
    for (let r = r0; r <= r1; r++) {
      const yy = WORLD.FY + r * rowH; ctx.moveTo(x0, yy); ctx.lineTo(x1, yy);
      let x = -14 + h01(r + 50, 9) * 0.6;
      let k = 0;
      while (x < x1 && k < 200) {
        const w = 0.42 + h01(r * 131 + k, 17) * 0.36;
        if (x > x0 - 1) { ctx.moveTo(x, yy - rowH); ctx.lineTo(x, yy); }
        x += w; k++;
      }
    }
    ctx.stroke();
    // 돌결 농담
    ctx.fillStyle = tone; ctx.globalAlpha = 0.18;
    for (let r = r0; r <= r1; r++) {
      const yy = WORLD.FY + r * rowH; let x = -14 + h01(r + 50, 9) * 0.6, k = 0;
      while (x < x1 && k < 200) { const w = 0.42 + h01(r * 131 + k, 17) * 0.36; if (x + w > x0 && h01(r * 7 + k, 23) > 0.55) ctx.fillRect(x, yy - rowH, w, rowH); x += w; k++; }
    }
    ctx.globalAlpha = 1; ctx.restore();
  }
  // 기둥 장식(벽기둥)과 아치 둘레 몰딩
  ctx.fillStyle = stoneCol(R, 1.18);
  for (const cx of [-2.2, -1.0, 1.0, 2.2]) if (cx + 0.12 > x0 && cx - 0.12 < x1) ctx.fillRect(cx - 0.09, y0, 0.18, y1 - y0);
  ctx.strokeStyle = stoneCol(R, 1.35); ctx.lineWidth = 0.035;
  ctx.save(); ctx.translate(0, 0); ctx.scale(1.12, 1.06); ctx.stroke(ARCH_PATH); ctx.restore();
  ctx.fillStyle = stoneCol(R, 0.8); ctx.fillRect(x0, WORLD.FY - 0.06, x1 - x0, 0.06);
}

// ----- 바닥 (중경, 시점 원근) -----
const _p = [0, 0], _q = [0, 0];
function drawFloor(ctx, R, opt = {}) {
  const V = R.V; const f = setXf(ctx, R, 'm'); const vb = viewBox(R, 'm');
  if (vb[3] <= WORLD.FY) return;
  const y0 = Math.max(WORLD.FY, vb[1]);
  ctx.fillStyle = stoneCol(R, 0.78); ctx.fillRect(vb[0], y0, vb[2] - vb[0], vb[3] - y0 + 0.01);
  ctx.strokeStyle = rgbStr(LEAD_LIN, 1, 0.5); ctx.lineWidth = Math.max(1 / f.s, 0.003);
  ctx.beginPath();
  const zmax = WORLD.ZE * 0.92;
  for (let k = 1; k < 46; k++) { const z = k * 0.5; if (z > zmax) break; proj3(0, WORLD.FY, z, _p); if (_p[1] < vb[1] || _p[1] > vb[3] + 0.5) continue; const t = WORLD.ZE / (WORLD.ZE - z); ctx.moveTo(vb[0], _p[1]); ctx.lineTo(vb[2], _p[1]); }
  for (let k = -40; k <= 40; k++) {
    const X = k * 0.5; proj3(X, WORLD.FY, 0, _p); proj3(X, WORLD.FY, zmax, _q);
    if (Math.max(_p[0], _q[0]) < vb[0] - 1 || Math.min(_p[0], _q[0]) > vb[2] + 1) continue;
    ctx.moveTo(_p[0], _p[1]); ctx.lineTo(_q[0], _q[1]);
  }
  ctx.stroke();
}

// ----- 창 (중경) -----
function drawWindow(ctx, R, opt = {}) {
  const V = R.V, g = S.glass; const f = setXf(ctx, R, 'm'); const vb = viewBox(R, 'm');
  if (vb[2] < -0.35 || vb[0] > 0.35 || vb[3] < -1.05 || vb[1] > 0.05) return;
  const cols = opt.cols || glassCols(R);
  const vis = [];
  for (const c of g.cells) if (c.bb[2] >= vb[0] && c.bb[0] <= vb[2] && c.bb[3] >= vb[1] && c.bb[1] <= vb[3]) vis.push(c);
  for (const c of vis) { ctx.fillStyle = opt.cellFill ? opt.cellFill(c, cols) : cols[c.color]; ctx.fill(c.path); }
  // 해가 창 뒤에 있으면 유리 위로 번지는 빛
  if (!opt.noSunGlow && R.light.farAlt > -2 && R.light.direct > 0) {
    const sf = layerXf(R, 'f'); const sp = sunPos(R);
    const sx = (sp[0] * sf.s + sf.ox - f.ox) / f.s, sy = (sp[1] * sf.s + sf.oy - f.oy) / f.s;
    const rr = 0.25; const gg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr);
    gg.addColorStop(0, rgbStr(R.light.tint, 1, 0.35 * R.light.direct)); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.clip(ARCH_PATH); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gg; ctx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2); ctx.restore();
  }
  // 기포와 결: 배율이 충분할 때만, 화면에 든 셀만
  const s = f.s;
  if (s * 0.0004 > 0.6 && vis.length < 40) {
    for (const c of vis) {
      const nb = c.bub.length / 3;
      ctx.save(); ctx.clip(c.path);
      if (s > 2.2 * 0.9 * V.H) {
        ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 0.0009;
        for (let k = 0; k < 7; k++) {
          ctx.beginPath(); const yy = c.bb[1] + ((k + 0.5) / 7) * (c.bb[3] - c.bb[1]);
          for (let xx = c.bb[0]; xx <= c.bb[2] + 0.004; xx += 0.002) { const y2 = yy + Math.sin(xx * 160 + c.grain + k) * 0.0022 + Math.sin(xx * 47 + c.grain * 2) * 0.004; if (xx === c.bb[0]) ctx.moveTo(xx, y2); else ctx.lineTo(xx, y2); }
          ctx.stroke();
        }
      }
      for (let k = 0; k < nb; k++) {
        const b = bubbleAt(c, k);
        if (b[0] + b[2] < vb[0] || b[0] - b[2] > vb[2] || b[1] + b[2] < vb[1] || b[1] - b[2] > vb[3]) continue;
        ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = Math.max(b[2] * 0.18, 0.8 / s); ctx.stroke();
        if (b[2] * s > 6) { ctx.beginPath(); ctx.arc(b[0] - b[2] * 0.35, b[1] - b[2] * 0.35, b[2] * 0.22, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); }
      }
      ctx.restore();
    }
  }
  // 납선: 진한 납 위에 1px 밝은 하이라이트 (두 번 그림)
  const lw = LEADW(V);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PAL.lead; ctx.lineWidth = lw;
  for (const c of vis) ctx.stroke(c.path);
  ctx.strokeStyle = `rgba(230,224,212,${opt.hiA || 0.34})`; ctx.lineWidth = 1 / s;
  for (const c of vis) ctx.stroke(c.path);
  // 납땜 자리
  if (s > 1.4 * 0.9 * V.H) {
    for (let i = 0; i < JUNCTIONS.length; i += 2) {
      const x = JUNCTIONS[i], y = JUNCTIONS[i + 1]; const r = lw * 0.85;
      if (x + r < vb[0] || x - r > vb[2] || y + r < vb[1] || y - r > vb[3]) continue;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#2a282e'; ctx.fill();
      if (r * s > 20) {
        ctx.strokeStyle = 'rgba(230,224,212,0.16)'; ctx.lineWidth = r * 0.04;
        for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.arc(x + Math.sin(k * 2.1) * r * 0.08, y + Math.cos(k * 1.7) * r * 0.08, r * (0.18 * k), 0.3 * k, 0.3 * k + 4.2); ctx.stroke(); }
      }
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.35, 0, TAU); ctx.fillStyle = 'rgba(230,224,212,0.12)'; ctx.fill();
    }
  }
  // 창살(가로 철봉)과 바깥 테두리
  ctx.strokeStyle = '#08080a'; ctx.lineWidth = lw * 1.5;
  ctx.save(); ctx.clip(ARCH_PATH); ctx.beginPath();
  for (const y of WORLD.SADDLE) { ctx.moveTo(-0.32, y); ctx.lineTo(0.32, y); }
  ctx.stroke(); ctx.restore();
  ctx.strokeStyle = PAL.lead; ctx.lineWidth = BORDERW(V); ctx.stroke(ARCH_PATH);
  ctx.strokeStyle = 'rgba(230,224,212,0.3)'; ctx.lineWidth = 1 / s; ctx.stroke(ARCH_PATH);
}

// ----- 웅덩이: 창 네 꼭짓점의 바닥 대응으로 호모그래피를 풀고 셀 꼭짓점을 옮긴다 -----
function poolSet(R, Lv, opt = {}) {
  const L = Lv || R.light.L;
  if (L[1] < 0.004 || L[2] < 0.01) return null;
  const ymin = Math.max(-1.001, WORLD.FY - (0.92 * WORLD.ZE * L[1]) / L[2]);
  const src = [-0.3, 0, 0.3, 0, 0.3, ymin, -0.3, ymin];
  const dst = [];
  for (let i = 0; i < 4; i++) { floorHit(L, src[2 * i], src[2 * i + 1], _p); proj3(_p[0], WORLD.FY, _p[1], _q); dst.push(_q[0], _q[1]); }
  const H = homography(src, dst);
  if (!H) return null;
  const polys = [];
  for (const c of S.glass.cells) {
    let v = c.v;
    if (c.bb[1] < ymin) { v = clipHalf(Array.from(c.v), 0, -1, -ymin); if (v.length < 6) continue; }
    const out = new Float64Array(v.length);
    for (let i = 0; i < v.length; i += 2) { hApply(H, v[i], v[i + 1], _p); out[i] = _p[0]; out[i + 1] = _p[1]; }
    polys.push({ c, pts: out });
  }
  return { H, polys, ymin, L };
}
function drawPools(ctx, R, ps, opt = {}) {
  if (!ps) return;
  setXf(ctx, R, 'm');
  const inten = opt.inten !== undefined ? opt.inten : R.light.direct * (0.45 + 0.75 * R.light.bright);
  if (inten <= 0.002) return;
  const cols = [0, 1, 2, 3, 4].map((i) => rgbStr(specRGB(opt.cct || R.light.cct, i), inten * (opt.gain || 1.3)));
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = opt.alpha || 0.35;
  for (const q of ps.polys) {
    if (opt.shade && opt.shade(q.c.cx, q.c.cy) > 0.5) continue;
    ctx.fillStyle = opt.colOf ? opt.colOf(q.c, cols) : cols[q.c.color];
    const P = q.pts; ctx.beginPath(); ctx.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

// ----- 빛줄기 -----
function drawRays(ctx, R, ps, opt = {}) {
  if (!ps) return;
  const f = setXf(ctx, R, 'm');
  const n = Math.min(opt.n || TIERS[S.tier].rays, RAYS.length);
  const inten = R.light.direct * (0.35 + 0.8 * R.light.bright) * (opt.gain || 1);
  if (inten <= 0.003) return;
  const vel = clamp(Math.abs(R.vel) / 3000, 0, 1);
  const stretch = 0.86 * (1 + 0.12 * vel);
  const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  const L = ps.L;
  for (let k = 0; k < n; k++) {
    const r = RAYS[k];
    if (r.y < ps.ymin) continue;
    if (opt.shade && opt.shade(r.x, r.y) > 0.5) continue;
    if (opt.only && !opt.only(r)) continue;
    floorHit(L, r.x, r.y, _p); proj3(_p[0], WORLD.FY, _p[1], _q);
    const ex = r.x + (_q[0] - r.x) * stretch, ey = r.y + (_q[1] - r.y) * stretch;
    paths[r.ci].moveTo(r.x, r.y); paths[r.ci].lineTo(ex, ey);
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const trails = R.stat ? 0 : Math.round(6 * vel);
  for (let tr = trails; tr >= 0; tr--) {
    const dy = (tr * R.vel * 0.004) / f.s;
    ctx.save(); ctx.translate(0, -dy);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = rgbStr(specRGB(R.light.cct, i), 1, (opt.alpha || 0.07) * inten * (tr ? 0.45 * (1 - tr / 7) : 1));
      ctx.lineWidth = Math.max(0.006, 1.2 / f.s); ctx.stroke(paths[i]);
    }
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ----- 근경: 회랑 기둥, 비계(다림추, 발판) -----
function drawNear(ctx, R, opt = {}) {
  const V = R.V; const f = setXf(ctx, R, 'n'); const vb = viewBox(R, 'n');
  const cols = opt.cols || [-3.4, -1.55, 1.55, 3.4];
  for (const cx of cols) {
    if (cx + 0.2 < vb[0] || cx - 0.2 > vb[2]) continue;
    const g = ctx.createLinearGradient(cx - 0.16, 0, cx + 0.16, 0);
    g.addColorStop(0, stoneCol(R, 0.55)); g.addColorStop(0.45, stoneCol(R, 1.25)); g.addColorStop(1, stoneCol(R, 0.5));
    ctx.fillStyle = g; ctx.fillRect(cx - 0.16, Math.max(vb[1], -6), 0.32, Math.min(vb[3], 6) - Math.max(vb[1], -6));
    ctx.fillStyle = stoneCol(R, 0.9); ctx.fillRect(cx - 0.2, WORLD.FY + 0.25, 0.4, 0.06);
  }
  if (opt.scaffold === false) return;
  // 비계: 다림추 기울기와 발판 흔들림만 속도를 따른다
  const v = clamp(R.vel / 3000, -1, 1);
  const sx = opt.sx || 0.78;
  if (sx + 0.4 < vb[0] || sx - 0.4 > vb[2]) return;
  ctx.strokeStyle = stoneCol(R, 1.6); ctx.lineWidth = 0.012;
  ctx.beginPath();
  ctx.moveTo(sx - 0.2, -1.3); ctx.lineTo(sx - 0.2, WORLD.FY + 0.3); ctx.moveTo(sx + 0.2, -1.3); ctx.lineTo(sx + 0.2, WORLD.FY + 0.3);
  ctx.moveTo(sx - 0.24, -0.62); ctx.lineTo(sx + 0.24, -0.62); ctx.moveTo(sx - 0.2, -0.62); ctx.lineTo(sx + 0.2, WORLD.FY + 0.2);
  ctx.stroke();
  const sway = (6 * v * Math.sin(S.t * 9)) / f.s;
  ctx.fillStyle = stoneCol(R, 1.3); ctx.fillRect(sx - 0.26 + sway, -0.06, 0.52, 0.022);
  const tilt = 6 * v * D2R; const L = 0.34;
  const bx = sx + Math.sin(tilt) * L, by = -0.6 + Math.cos(tilt) * L;
  ctx.strokeStyle = 'rgba(230,224,212,0.55)'; ctx.lineWidth = 1 / f.s;
  ctx.beginPath(); ctx.moveTo(sx, -0.6); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = '#6b6870'; ctx.beginPath(); ctx.moveTo(bx - 0.012, by); ctx.lineTo(bx + 0.012, by); ctx.lineTo(bx, by + 0.032); ctx.closePath(); ctx.fill();
}

// ----- 거대한 숫자: 글자 윤곽 안의 작은 보로노이 셀이 p를 따라 한 칸씩 찬다 -----
const GLY = new Map();
let GBUF = null;
function glyphData(text, px) {
  const key = text + '|' + Math.round(px);
  if (GLY.has(key)) return GLY.get(key);
  const font = `${Math.round(px)}px "Moirai One","Nanum Myeongjo",serif`;
  const mc = document.createElement('canvas'); const g = mc.getContext('2d'); g.font = font;
  const w = Math.ceil(g.measureText(text).width + px * 0.24), h = Math.ceil(px * 1.22);
  mc.width = Math.max(4, w); mc.height = Math.max(4, h);
  g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(text, px * 0.12, px * 0.98);
  const img = g.getImageData(0, 0, mc.width, mc.height).data;
  const inside = (x, y) => { const ix = x | 0, iy = y | 0; return ix >= 0 && iy >= 0 && ix < mc.width && iy < mc.height && img[(iy * mc.width + ix) * 4 + 3] > 120; };
  let ink = 0; for (let i = 3; i < img.length; i += 16) if (img[i] > 120) ink++;
  const n = clamp(Math.round((ink * 4) / (px * px * 0.028)), 10, 140);
  const rnd = mulberry32(hash32(key.length * 7919 + Math.round(px)));
  const [xs, ys] = bestCandidateSeeds(n, rnd, inside, [0, 0, mc.width, mc.height]);
  const rect = [0, 0, mc.width, 0, mc.width, mc.height, 0, mc.height];
  const polys = voronoiIn(rect, xs, ys);
  const order = xs.map((x, i) => i).sort((a, b) => xs[a] + ys[a] * 0.35 - (xs[b] + ys[b] * 0.35));
  const cells = order.map((i, k) => ({ path: polyPath(polys[i]), ci: hash32(i * 31 + n) % 5 }));
  const d = { text, px, w: mc.width, h: mc.height, mask: mc, cells, font };
  GLY.set(key, d);
  return d;
}
function drawGlyph(ctx, R, text, px, sx, sy, fill, opt = {}) {
  if (!S.fontsReady && !opt.force) return null;
  const d = glyphData(text, px);
  if (!GBUF) GBUF = document.createElement('canvas');
  if (GBUF.width < d.w || GBUF.height < d.h) { GBUF.width = Math.max(GBUF.width, d.w); GBUF.height = Math.max(GBUF.height, d.h); }
  const b = GBUF.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, GBUF.width, GBUF.height);
  const k = opt.none ? 0 : Math.floor(clamp(fill, 0, 1) * d.cells.length + 1e-6);
  if (k > 0) {
    const cols = opt.cols || glassCols(R);
    const N = d.cells.length; const at = (i) => d.cells[opt.rev ? N - 1 - i : i];
    for (let i = 0; i < k; i++) { const c = at(i); b.fillStyle = cols[opt.mono !== undefined ? opt.mono : c.ci]; b.fill(c.path); }
    b.strokeStyle = PAL.lead; b.lineWidth = Math.max(1.5, px / 90);
    for (let i = 0; i < k; i++) b.stroke(at(i).path);
    b.globalCompositeOperation = 'destination-in'; b.drawImage(d.mask, 0, 0); b.globalCompositeOperation = 'source-over';
  }
  setScreen(ctx, R);
  ctx.globalAlpha = opt.alpha === undefined ? 1 : opt.alpha;
  if (k > 0) ctx.drawImage(GBUF, 0, 0, d.w, d.h, sx, sy, d.w, d.h);
  ctx.font = d.font; ctx.textBaseline = 'alphabetic';
  const done = opt.none || fill >= 0.999;
  ctx.lineJoin = 'round';
  if (done) { ctx.strokeStyle = PAL.lead; ctx.lineWidth = Math.max(3, px / 60); ctx.strokeText(text, sx + px * 0.12, sy + px * 0.98); ctx.strokeStyle = 'rgba(230,224,212,0.55)'; ctx.lineWidth = 1; ctx.strokeText(text, sx + px * 0.12, sy + px * 0.98); }
  else { ctx.strokeStyle = 'rgba(230,224,212,0.16)'; ctx.lineWidth = 1; ctx.strokeText(text, sx + px * 0.12, sy + px * 0.98); }
  ctx.globalAlpha = 1;
  return d;
}

// ----- 구름 그림자: 한쪽에서 덮여 오는 면 (반그림자 띠) -----
function shadeFn(V, ang, front, pen) {
  const nx = Math.cos(ang), ny = Math.sin(ang);
  const L = Math.abs(nx) * V.W + Math.abs(ny) * V.H;
  const o = (nx < 0 ? V.W * -nx : 0) + (ny < 0 ? V.H * -ny : 0);
  return (sx, sy) => clamp((front * L + (pen * L) / 2 - (sx * nx + sy * ny + o)) / (pen * L), 0, 1);
}
function drawShade(ctx, R, ang, front, pen, dark) {
  const V = R.V; setScreen(ctx, R);
  const nx = Math.cos(ang), ny = Math.sin(ang);
  const L = Math.abs(nx) * V.W + Math.abs(ny) * V.H;
  const o = (nx < 0 ? V.W * -nx : 0) + (ny < 0 ? V.H * -ny : 0);
  const d0 = front * L - (pen * L) / 2 - o, d1 = front * L + (pen * L) / 2 - o;
  const g = ctx.createLinearGradient(nx * d0, ny * d0, nx * d1, ny * d1);
  g.addColorStop(0, `rgba(14,13,16,${dark})`); g.addColorStop(1, 'rgba(14,13,16,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, V.W, V.H);
}
// 화면 좌표 그늘 함수를 월드 점에 쓰도록 감싼다
function shadeWorld(R, fn) { return (x, y) => { const s = w2s(R, 'm', x, y); return fn(s[0], s[1]); }; }

// ----- 흐름 배치: 위 창 구역, 가운데 포석(문서와 함께 흐름) 위의 빛웅덩이 -----
function drawPaving(ctx, V, y0, y1, offset, light) {
  if (y1 <= y0) return;
  const d = V.dpr; ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, V.W, y1 - y0); ctx.clip();
  const rowH = V.mobile ? 46 : 70;
  const r0 = Math.floor((y0 + offset) / rowH) - 1, r1 = Math.ceil((y1 + offset) / rowH) + 1;
  const b = 0.5 + 0.6 * light.bright;
  for (let r = r0; r <= r1; r++) {
    const yy = r * rowH - offset; let x = -h01(r, 41) * 120, k = 0;
    while (x < V.W && k < 60) {
      const w = (V.mobile ? 70 : 110) + h01(r * 977 + k, 43) * (V.mobile ? 80 : 130);
      const tone = 0.82 + h01(r * 131 + k * 7, 47) * 0.32;
      ctx.fillStyle = rgbStr(mixLin(STONE_LIN, mulLin(STONE_LIN, light.tint), 0.5), b * tone);
      ctx.fillRect(x + 1, yy + 1, w - 2, rowH - 2);
      x += w; k++;
    }
  }
  ctx.fillStyle = 'rgba(14,13,16,0.6)';
  for (let r = r0; r <= r1; r++) ctx.fillRect(0, r * rowH - offset - 1, V.W, 2);
  ctx.restore();
}
function drawFlowPool(ctx, V, light, y, k, alpha) {
  const L = light.L; if (L[1] < 0.004 || L[2] < 0.01) return;
  const d = V.dpr; ctx.setTransform(d, 0, 0, d, 0, 0);
  const inten = light.direct * (0.45 + 0.75 * light.bright);
  const cols = [0, 1, 2, 3, 4].map((i) => rgbStr(specRGB(light.cct, i), inten * 1.3));
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
  for (const c of S.glass.cells) {
    ctx.fillStyle = cols[c.color]; ctx.beginPath();
    for (let i = 0; i < c.v.length; i += 2) {
      floorHit(L, c.v[i], c.v[i + 1], _p);
      const Z = Math.min(_p[1], 9);
      const sx = V.W / 2 + _p[0] * k, sy = y + Z * k * 0.5;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
// 흐름 배치 전체: 창 구역은 고정 틀, 가운데는 포석이 문서와 함께 지나간다
function drawFlowComp(ctx, V, light, scrollY, poolDocY, extra) {
  const R = { V, light, cam: { n: flowCam(V), m: flowCam(V), f: flowCam(V) }, t: S.t, vel: S.vel, nudge: 0, stat: false, p: 0, pl: { n: 0, m: 0, f: 0 } };
  const zone = V.zone * V.H;
  ctx.save(); ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.beginPath(); ctx.rect(0, 0, V.W, zone); ctx.clip();
  drawSky(ctx, R); drawWall(ctx, R); drawWindow(ctx, R);
  if (extra && extra.window) extra.window(ctx, R);
  const ps = poolSet(R); drawRays(ctx, R, ps, { n: 120, gain: 0.8 });
  ctx.restore();
  drawPaving(ctx, V, zone, V.H, scrollY, light);
  if (poolDocY !== null && poolDocY !== undefined) drawFlowPool(ctx, V, light, poolDocY - scrollY, V.H * 0.2, 0.42);
  if (extra && extra.floor) extra.floor(ctx, R, zone);
  ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  ctx.fillStyle = stoneCol(R, 0.6); ctx.fillRect(0, zone - 3, V.W, 6);
  ctx.fillStyle = 'rgba(230,224,212,0.18)'; ctx.fillRect(0, zone - 3, V.W, 1);
  return R;
}
// 핀 앞뒤의 석재 판: 줄눈을 따라 위아래로 갈라진다
function drawSlabs(ctx, R, open, offset) {
  if (open >= 1) return;
  const V = R.V; const z = V.zone * V.H; const j = (z + V.H * (1 - V.band)) / 2;
  const topEnd = lerp(j, z, open), botStart = lerp(j, V.H, open);
  ctx.save(); ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  drawPaving(ctx, V, z, topEnd, offset, R.light);
  drawPaving(ctx, V, botStart, V.H, offset, R.light);
  ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  ctx.fillStyle = 'rgba(14,13,16,0.85)';
  if (topEnd > z + 1) ctx.fillRect(0, topEnd - 2, V.W, 3);
  if (botStart < V.H - 1) ctx.fillRect(0, botStart - 1, V.W, 3);
  ctx.fillStyle = stoneCol(R, 0.6); ctx.fillRect(0, z - 3, V.W, 6);
  ctx.restore();
}

// ----- 작은 그림 도구 -----
function lineW(ctx, R, px) { const f = layerXf(R, 'm'); ctx.lineWidth = px / f.s; }
function textAt(ctx, R, L, txt, x, y, px, col, align = 'left') {
  const s = w2s(R, L, x, y); setScreen(ctx, R);
  ctx.font = `${px}px "Nanum Myeongjo",serif`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(txt, s[0], s[1]); ctx.textAlign = 'left';
}
function stamp(ctx, R, L, x, y, r, y01, label) {
  if (y01 <= 0.001) return;
  const s = w2s(R, L, x, y); setScreen(ctx, R);
  const k = y01; const rr = r * (k > 1 ? k : 0.4 + 0.6 * k);
  ctx.globalAlpha = clamp(k, 0, 1);
  ctx.fillStyle = '#4a474f'; ctx.beginPath(); ctx.arc(s[0], s[1], rr, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8c8890'; ctx.lineWidth = Math.max(1, rr * 0.08); ctx.beginPath(); ctx.arc(s[0], s[1], rr * 0.78, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
}
