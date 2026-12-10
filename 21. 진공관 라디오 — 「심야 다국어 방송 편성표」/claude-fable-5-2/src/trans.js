/* ===== trans: 잡음 대역 열두 곳 · 밴드 스위치 세 곳 ===== */
function toScr(sc, pt, p, oy) { setEnv(sc, p, 1); const cam = camOf(sc, p); return { x: (pt.x - cam.x) * cam.z + E.W / 2, y: (pt.y - cam.y) * cam.z + E.Hs / 2 + oy, w: Math.max(2, (pt.w || 4) * cam.z), h: Math.max(2, (pt.h || 4) * cam.z), k: pt.k || 'ink', r: pt.r ? 1 : 0, o: pt.o ? 1 : 0 }; }
function pinnedBefore(sc) { let s = sc.prevSc; while (s && !s.pinned) s = s.prevSc; return s; }
function pinnedAfter(sc) { let s = sc.nextSc; while (s && !s.pinned) s = s.nextSc; return s; }
def('nz', {
  bg: 'glass',
  far(c, p, e) { const st = e.st, W = e.W, H = e.FH; if (st.gw !== W || st.tier !== e.tier) { const d = gridDims(false); st.g = mkGrid(d[0], Math.ceil(d[1] * H / Math.max(1, e.H)), 90 + e.sc.i); st.gw = W; st.tier = e.tier; }
    const g = st.g, cover = seg(p, 0, .5), band = (p * 2.2) % 1, cols = g.cols; c.save(); c.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
    const cw = W / cols, ch = H / g.rows, fs = Math.min(cw, ch) * .82; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 ' + fs + 'px ' + FG;
    const r0 = Math.max(0, Math.floor(e.clipY / ch)), r1 = Math.min(g.rows, Math.ceil((e.clipY + e.clipH) / ch));
    for (let pass = 0; pass < 2; pass++) { c.fillStyle = col('ink', pass ? .5 : .24); for (let r = r0; r < r1; r++) for (let q = 0; q < cols; q++) { const xn = q / cols; if (xn < 1 - cover * 1.02 - g.th[r * cols + q] * .08) continue; const hot = Math.abs(xn - band) < .06; if ((hot ? 1 : 0) !== pass) continue; const i = r * cols + q; c.fillText(nzc(i + g.seed, e.ph + (hot ? p * 240 : p * 30)), (q + .5) * cw, (r + .5) * ch); } }
    c.restore(); },
  hud(c, p, e) { const nx = pinnedAfter(e.sc); if (!nx || nx.kind !== 'st') return; const a = ss(.6, .7, p); if (a <= 0) return; const txt = nx.id === 's983' ? '98.0–98.6' : nx.freq.toFixed(1), size = giantSize(txt, clampV(e.W * .24, 72, 400), e.W);
    c.save(); c.setTransform(e.dpr, 0, 0, e.dpr, 0, 0); c.beginPath(); c.rect(0, e.clipY, e.W, e.clipH); c.clip(); const ny = nx.top - E.y; giant(c, txt, FM, size, e.W / 2, Math.min(e.H * .42, ny + e.H * .42), .7 * seg(p, .62, 1), e.ph, { a, fine: 22 }); c.restore(); },
  over(c, p, e) { const sc = e.sc, a = pinnedBefore(sc), b = pinnedAfter(sc); if (!a || !b || !a.def.outEls || !b.def.inEls) return; const st = sc.st;
    setEnv(a, 1, 1); const A = a.def.outEls(env) || []; setEnv(b, 0, 1); const B = b.def.inEls(env) || []; const n = Math.min(A.length, B.length, 48), oa = (a.top + a.h - E.H) - E.y, ob = Math.max(0, b.top - E.y), W = E.W, H = E.Hs, fin = E.y >= b.top ? 1 - seg(b.pm, 0, .05) : 1; if (fin <= 0 || p <= 0) return;
    c.save(); c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); const t = eio(seg(p, .1, .9));
    const drawEl = (x, y, w, h, k, r, o, al) => { if (al <= 0) return; c.globalAlpha = al; if (o) { c.strokeStyle = col(k); c.lineWidth = Math.max(1.5, Math.min(w, h) * .08); if (r) { c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); c.stroke(); } else c.strokeRect(x - w / 2, y - h / 2, w, h); } else { c.fillStyle = col(k); if (r) { c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); c.fill(); } else c.fillRect(x - w / 2, y - h / 2, w, h); } };
    for (let i = 0; i < n; i++) { const s0 = toScr(a, A[i], 1, oa), s1 = toScr(b, B[i], 0, ob), mx = W * (.35 + .3 * hash(i, 3)), my = H * (.3 + .4 * hash(i, 4)), u = t, x = (1 - u) * (1 - u) * s0.x + 2 * u * (1 - u) * mx + u * u * s1.x, y = (1 - u) * (1 - u) * s0.y + 2 * u * (1 - u) * my + u * u * s1.y;
      const w = lerp(Math.min(s0.w, W * .2), Math.min(s1.w, W * .2), u), h = lerp(Math.min(s0.h, H * .2), Math.min(s1.h, H * .2), u); drawEl(x, y, Math.max(3, w), Math.max(3, h), u < .5 ? s0.k : s1.k, u < .5 ? s0.r : s1.r, u < .5 ? s0.o : s1.o, .92 * fin); }
    for (let i = n; i < Math.min(A.length, 60); i++) { const s0 = toScr(a, A[i], 1, oa); drawEl(s0.x, s0.y, Math.min(s0.w, W * .2), Math.min(s0.h, H * .2), s0.k, s0.r, s0.o, .9 * (1 - seg(p, .02, .3))); }
    for (let i = n; i < Math.min(B.length, 60); i++) { const s1 = toScr(b, B[i], 0, ob); drawEl(s1.x, s1.y, Math.min(s1.w, W * .2), Math.min(s1.h, H * .2), s1.k, s1.r, s1.o, .9 * seg(p, .7, 1) * fin); }
    c.restore(); },
});

/* ---------- 밴드 스위치 ---------- */
const SWC = { sw1: { from: 0, to: 1, tube: 0, prev: 90.38, mat: 'mix' }, sw2: { from: 1, to: 2, tube: 1, prev: 98.7, mat: 'ring', arc: 1 }, sw3: { from: 2, to: 3, tube: 2, prev: 104.22, mat: 'bar', sparse: 1 } };
function plate(c, e, b, y0, hgt, arc, alpha) { const W = e.W, px = e.px; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.beginPath(); if (arc) { c.moveTo(-W, y0); c.lineTo(W * 2, y0); c.lineTo(W * 2, y0 + hgt * .9); c.quadraticCurveTo(W / 2, y0 + hgt * 1.12, -W, y0 + hgt * .9); } else c.rect(-W, y0, W * 3, hgt); c.fillStyle = col('cream'); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.stroke(); c.clip();
  const base = y0 + hgt * .56, x0 = W * .06, x1 = W * .94, fxx = f => x0 + (f - b.lo) / (b.hi - b.lo) * (x1 - x0); c.strokeStyle = col('ink', .8); c.lineWidth = 1.4 * px; ln(c, x0, base, x1, base); c.beginPath();
  for (let f = Math.round(b.lo * 10); f <= Math.round(b.hi * 10); f++) { const x = fxx(f / 10), big = f % 10 === 0, mid = f % 5 === 0; c.moveTo(x, base); c.lineTo(x, base + hgt * (big ? .13 : mid ? .085 : .045)); } c.stroke();
  for (let f = Math.ceil(b.lo); f <= Math.floor(b.hi); f++) T(c, String(f), fxx(f), base + hgt * .2, Math.min(hgt * .05, (x1 - x0) / (b.hi - b.lo) * .3), { f: FM, a: 'center', c: col('ink', .68) });
  for (const s of STN) if (bandOf(s.freq) === D.BANDS.indexOf(b)) { const x = fxx(s.freq); c.fillStyle = col('ink'); c.beginPath(); c.moveTo(x - hgt * .016, base); c.lineTo(x + hgt * .016, base); c.lineTo(x, base + hgt * .03); c.fill(); if (E.found.has(s.id)) { c.strokeStyle = col('ink', .6); c.lineWidth = 2 * px; c.beginPath(); c.ellipse(x, base + hgt * .09, hgt * .04, hgt * .032, -.2, .3, TAU + .5); c.stroke(); } }
  if (b.id === 'end') T(c, '정파', x1, base - hgt * .06, hgt * .05, { a: 'right', c: col('ink', .7) });
  c.restore(); return { base, fxx }; }
function bigTube(c, x, y, h, frac, e) { const w = h * .46, k = kelvin(1800 + 1400 * frac); c.fillStyle = rgb(k, .13); circ(c, x, y, h * .62); c.fill(); circ(c, x, y, h * .42); c.fill(); c.fillStyle = col('cream', .92); rr(c, x - w / 2, y - h / 2, w, h, w * .48); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = Math.max(2, h * .008); c.stroke(); c.strokeRect(x - w * .34, y + h / 2, w * .68, h * .08);
  c.strokeStyle = col('ink', .5); c.lineWidth = Math.max(1, h * .004); c.strokeRect(x - w * .3, y - h * .3, w * .6, h * .62); c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(x + i * w * .055, y - h * .26); c.lineTo(x + i * w * .055, y + h * .28); } c.stroke();
  c.strokeStyle = rgb(k); c.lineWidth = Math.max(2, h * .012); c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(x + (i % 2 ? w * .07 : -w * .07), y - h * .2 + i / 14 * h * .42); c.stroke(); }
for (const id of ['sw1', 'sw2', 'sw3']) { const cf = SWC[id], bA = D.BANDS[cf.from], bB = D.BANDS[cf.to];
  def(id, { bg: 'wal', th: [[.5, 8, 'sw']], rest: bB.lo, dial: p => lerp(cf.prev, bB.lo, ss(.485, .515, p)),
    cam(p, e) { const u = Math.min(e.W, e.H), zs = .6 * e.H / (.2 * u); return camAt([[0, 1, .5, .5], [.12, 1, .5, .5], [.25, zs, .5, .8], [.48, zs, .5, .8], [.62, 1, .5, .5], [1, 1, .5, .5]], p, e.W, e.H); },
    mid(c, p, e) { const W = e.W, H = e.H, u = Math.min(W, H), px = e.px, t = seg(p, .5, 1), cover = 1 - Math.pow(1 - t, 1.6), k = e.kick(id + 'sw');
      c.fillStyle = col('wal'); c.fillRect(-W, -H, W * 3, H * 3.4); c.strokeStyle = col('ink', .25); c.lineWidth = 1.2 * px; grain(c, -W * .2, H * .6, W * 1.4, H * .6, 60, 31, W * .3, 0, .04);
      plate(c, e, bA, t * H * 1.05, H * .64, false);
      // 회전 스위치
      const sx = W * .5, sy = H * .8, r = u * .1, ang0 = -PI / 2 + (cf.from - 1.5) * .5, ang1 = -PI / 2 + (cf.to - 1.5) * .5, ang = p < .5 ? ang0 : lerp(ang0, ang1, clamp(settle(k, .18) * 1));
      c.fillStyle = col('cream'); circ(c, sx, sy, r * 1.55); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.stroke();
      const nm = ['신호', '언어', '원거리', '마감']; for (let i = 0; i < 4; i++) { const a = -PI / 2 + (i - 1.5) * .5; c.fillStyle = col('ink'); circ(c, sx + Math.cos(a) * r * 1.14, sy + Math.sin(a) * r * 1.14, r * .05); c.fill(); T(c, nm[i], sx + Math.cos(a) * r * 1.36, sy + Math.sin(a) * r * 1.36 - r * .02, r * .15, { a: 'center', b: 'middle', f: FJ, c: col('cream') }); }
      c.fillStyle = col('ink'); circ(c, sx, sy, r); c.fill(); c.strokeStyle = col('cream'); c.lineWidth = r * .09; c.lineCap = 'round'; ln(c, sx, sy, sx + Math.cos(ang) * r * .86, sy + Math.sin(ang) * r * .86); c.lineCap = 'butt';
      c.strokeStyle = col('cream', .3); c.lineWidth = px; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.moveTo(sx + Math.cos(a) * r * .9, sy + Math.sin(a) * r * .9); c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.stroke();
      // 새 판이 위에서 내려온다
      if (t > 0) { const hh = H * 1.06, y0 = -hh + cover * hh, pl = plate(c, e, bB, y0, hh, cf.arc); const nm2 = bB.name, size = giantSize(nm2, clampV(W * .24, 72, 400), W);
        giant(c, nm2, FJ, size, W / 2, y0 + hh * .28, seg(p, .62, .9), e.ph, { mat: cf.mat === 'mix' ? 'bar' : cf.mat, fine: cf.sparse ? 16 : 20 });
        c.strokeStyle = col('red'); c.lineWidth = 3 * px; ln(c, pl.fxx(bB.lo), pl.base - hh * .16, pl.fxx(bB.lo), pl.base + hh * .2);
        // 앞 방송국의 도형이 새 판의 잔눈금으로 옮겨 앉는다
        const pv = pinnedBefore(e.sc); if (pv && pv.def.outEls) { const sp = env.sc, sp2 = env.st; setEnv(pv, 1, 1); const A = pv.def.outEls(env) || []; setEnv(sp, p, e.z); env.st = sp2; const n = Math.min(A.length, 31), tt = eio(seg(p, .52, .94)); e.st.n = n;
          for (let i = 0; i < n; i++) { const el = A[i], tx = pl.fxx(lerp(bB.lo, bB.hi, (i + .5) / n)), ty = pl.base + hh * .02, x = lerp(el.x, tx, tt), y = lerp(el.y, ty, tt) - Math.sin(tt * PI) * H * .08, w = lerp(Math.min(el.w, W * .06), px * 2 + W * .002, tt), h2 = lerp(Math.min(el.h, H * .1), hh * .04, tt); c.globalAlpha = .9; c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; if (tt < .6) c.strokeRect(x - w / 2, y - h2 / 2, w, h2); else { c.fillStyle = col('ink'); c.fillRect(x - w / 2, y - h2 / 2, w, h2); } } c.globalAlpha = 1; } } },
    near(c, p, e) { const W = e.W, H = e.H, bc = E.bc || { sig: 0, lang: 0, far: 0 }, fr = [bc.sig / 3, bc.lang / 6, bc.far / 7], a = vis(p, .26, .7, .03);
      if (a > 0) { c.globalAlpha = a; const t = seg(p, .26, .72); bigTube(c, lerp(W * 1.4, -W * .4, t), H * .5, H * 1.5 / Math.max(1, e.z * .6), fr[cf.tube], e); c.globalAlpha = 1; }
      if (id === 'sw3') { const a3 = vis(p, .72, .93, .03); if (a3 > 0) { c.globalAlpha = a3; for (let i = 0; i < 3; i++) bigTube(c, W * (.25 + i * .25), H * .66, H * .36, fr[i], e); c.globalAlpha = 1; } } },
    labels(p, e) { const W = e.W, H = e.H; if (id === 'sw2') dyn('sw2n', e.st.n || 24); return [scr('bf', W * .5, H * .16, vis(p, .3, .68), 'c'), scr('mv', W * .5, H * .9 - 40, vis(p, .56, .97), 'c')]; },
    outEls(e) { const W = e.W, H = e.H, o = [], hh = H * 1.06, base = hh * .56, x0 = W * .06, x1 = W * .94; for (let i = 0; i < 24; i++) o.push({ x: lerp(x0, x1, (i + .5) / 24), y: base + hh * .02, w: W * .004, h: hh * .04, k: 'ink' }); return o; },
  }); }
