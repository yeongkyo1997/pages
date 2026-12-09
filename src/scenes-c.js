/* ===== scenes-c: 99.7 · 101.1 · 102.9 · 104.1 ===== */

/* ---------- 99.7 「난청 지역」 ---------- */
function g997(e) { const W = e.W, H = e.H, cw = W * .045, x1 = W * .285, x2 = x1 + 6 * cw, ay = H * .82, cx = W * .1, cy = H * .44; const pos = D.LIMITS.map((l, i) => e.mobile ? { x: x2 + W * .05, y: H * (.2 + i * .058) } : { x: x2 + W * (.04 + (i % 2) * .2 + (i * .017) % .03), y: H * (.15 + ((i / 2) | 0) * .125 + (i % 2) * .055) }); return { W, H, cw, x1, x2, ay, cx, cy, pos, x3: x2 + 11 * cw }; }
ACT.blank = (b, sc) => { sc.st.mentT = E.t; E.animUntil = E.t + 4.2; };
def('s997', {
  bg: 'cream', rest: 99.56, dial: () => 99.56, th: [[.75, 5, 'lock']],
  cam(p, e) { const g = g997(e); return camAt([[0, 1.5, .22, .44], [.25, 1.25, .42, .46], [.4, 1.25, .42, .46], [.5, Z.R4, g.x1 / e.W, .6], [.56, Z.R4, g.x1 / e.W, .6], [.7, 1, .5, .5], [.88, 1, .5, .5], [1, .7, .58, .5]], p, e.W, e.H); },
  cueS(sc) { return sc.s; },
  far(c, p, e) { const st = e.st, W = e.W, H = e.H, g = g997(e); if (st.gw !== W || st.tier !== e.tier) { const d = gridDims(false), gr = mkGrid(d[0], d[1], 997), w = Math.min(d[0] - 4, e.mobile ? 26 : 50), r0 = Math.round(d[1] * .07); gridPut(gr, 2, r0, D.LINES.s997, { w }); st.g = gr; st.gw = W; st.tier = e.tier; }
    const zone = 1 - .3 * seg(p, .1, .25) - .4 * seg(p, .4, .5), cols = st.g.cols; gridDraw(c, st.g, 0, 0, W, H, (i, q) => { const x = (q + .5) / cols * W; return x > g.x2 ? 0 : e.s * (x > g.x1 ? zone * .8 : zone); }, e.ph, { skip: (q, r) => { const x = (q + .5) / cols * W; return x > g.x2 || (x < g.x1 && r > st.g.rows * .2) || (r + 1) / st.g.rows * H > g.ay - H * .03; } }); },
  mid(c, p, e) { const g = g997(e), W = e.W, H = e.H, px = e.px, big = e.z > 6, kk = e.kick('s997lock');
    c.strokeStyle = col('ink', .07); c.lineWidth = px; grain(c, 0, 0, W * 1.4, H, big ? 1600 : 120, 97, W * .012, .2, 1.6);
    // 동심원 세 겹
    c.strokeStyle = col('ink', .55); c.lineWidth = 1.2 * px; c.beginPath(); c.arc(g.cx, g.cy, g.x1 - g.cx, -1.2, 1.2); c.stroke(); c.setLineDash([6 * px, 5 * px]); c.beginPath(); c.arc(g.cx, g.cy, g.x2 - g.cx, -.95, .95); c.stroke(); c.setLineDash([2 * px, 6 * px]); c.beginPath(); c.arc(g.cx, g.cy, g.x2 - g.cx + W * .2, -.7, .7); c.stroke(); c.setLineDash([]);
    c.fillStyle = col('red'); circ(c, g.cx, g.cy, 4 * px + H * .004); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; ln(c, g.cx, g.cy, g.cx, g.cy - H * .1); T(c, '송신소', g.cx, g.cy + H * .05, H * .024, { a: 'center', f: FJ });
    const tag = (s, x, y) => { const fs = H * .02; c.font = '400 ' + fs + 'px ' + FG; const w = c.measureText(s).width; c.fillStyle = col('cream', .92); c.fillRect(x - fs * .3, y - fs * 1.05, w + fs * .6, fs * 1.45); T(c, s, x, y, fs, { c: col('ink', .7) }); }; tag('또렷한 지역', g.cx + W * .03, g.cy - H * .16); tag('잡음 지역', g.x1 + W * .03, g.cy + H * .2); tag('난청 지역', g.x2 + W * .02, g.ay - H * .05);
    // 시간축: 한 칸 = 1개월. 둘째 선 오른쪽은 눈금이 없다
    c.strokeStyle = col('ink'); c.lineWidth = 1.4 * px; ln(c, W * .06, g.ay, g.x2, g.ay); c.beginPath(); for (let i = 0; i <= 11; i++) { const x = W * .06 + i * g.cw; if (x > g.x2 + 1) break; c.moveTo(x, g.ay); c.lineTo(x, g.ay + H * .02); } c.stroke();
    const mo = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']; for (let i = 0; i < 12; i++) { const x = W * .06 + i * g.cw; if (x > g.x2 + 1) break; T(c, mo[i], x + g.cw * .08, g.ay + H * .045, Math.min(H * .018, g.cw * .5), { f: FM, c: col('ink', .68) }); }
    // 첫째 선: 마지막 녹음일
    c.strokeStyle = col('ink'); c.lineWidth = Math.max(2 * px, W * .0016); ln(c, g.x1, H * .04, g.x1, g.ay + H * .06); if (big) { c.strokeStyle = col('ink', .4); c.lineWidth = px * .7; grain(c, g.x1 - W * .003, H * .3, W * .006, H * .6, 220, 5, W * .004, 0, 6); }
    // 여섯 칸을 메운 조사
    const th = seg(p, .56, .75); c.fillStyle = col('red', .85); c.fillRect(g.x1, g.ay - H * .016, (g.x2 - g.x1) * th, H * .012);
    // 둘째 선: 조사일
    const l2 = seg(p, .68, .75); if (l2 > 0) { c.strokeStyle = col('red'); c.lineWidth = Math.max(2 * px, W * .0016) * settle(kk, .3); ln(c, g.x2, H * .04, g.x2, H * .04 + (g.ay + H * .02) * l2); }
    // 난청 지명(개발사가 밝힌 한계)
    const na = ss(.7, .78, p); if (na > 0) { c.globalAlpha = na; D.LIMITS.forEach((l, i) => { const q = g.pos[i], fs = e.mobile ? Math.min(H * .022, W * .034) : Math.min(H * .026, W * .017); c.fillStyle = col('ink', .2); c.font = '400 ' + (fs * .6) + 'px ' + FG; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k < 14; k++) c.fillText(nzc(i * 20 + k, e.ph), q.x + (hash(i, k) - .2) * fs * 7, q.y + (hash(k, i + 3) - .5) * fs * 2.6);
        c.fillStyle = col('red'); circ(c, q.x - fs * .5, q.y, fs * .22); c.fill(); T(c, l.name, q.x, q.y, fs, { b: 'middle', w: 600 }); if (e.mobile) T(c, l.card, q.x + fs * (l.name.length + .6), q.y, fs * .7, { f: FM, b: 'middle', c: col('ink', .7) }); else T(c, l.card, q.x, q.y + fs * 1.1, fs * .62, { f: FM, c: col('ink', .7) }); }); c.globalAlpha = 1; }
    // 폐국 예정일까지: 빈 종이 위의 점선 눈금 하나
    const ra = ss(.84, .9, p); if (ra > 0) { c.globalAlpha = ra; c.strokeStyle = col('ink', .6); c.lineWidth = px; c.setLineDash([3 * px, 4 * px]); ln(c, g.x3, g.ay - H * .08, g.x3, g.ay + H * .03); c.setLineDash([]); c.globalAlpha = 1; }
    // 여백의 연필 메모(청취 소감)
    const fa = ss(.3, .4, p); if (fa > 0) D.FEELS.forEach((f, i) => { c.save(); if (e.mobile) c.translate(W * (.05 + ((i / 2) | 0) * .22 + (i % 2) * .06), g.ay + H * .1 + (i % 2) * H * .03); else c.translate(W * (.07 + i * .052), g.ay + H * .1 + (i % 2) * H * .028); c.rotate(-.05 + i * .02); T(c, f, 0, 0, H * .021, { c: col('ink', .62 * fa) }); c.restore(); }); },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e, true); gnum(c, p, e, '6', .7, .76, .86, .9, { mat: 'strip', c: 'red', y: .4, m: { x: .36 } }); },
  labels(p, e) { const g = g997(e), W = e.W, H = e.H, st = e.st, mt = st.mentT != null && E.t - st.mentT < 4 ? 1 : 0; return [['cut', g.x1, H * .1, vis(p, .3, .99)], ['res', g.x2, H * .1, vis(p, .75, .99)], ['gap', (g.x1 + g.x2) / 2, g.ay - H * .06, vis(p, .75, .99), 'c'], ['cell', W * .06, g.ay - H * .04, vis(p, .28, .46)],
    ['ret', g.x3, g.ay - H * .12, vis(p, .88, .99), 'c'], ['you', g.x2 + W * .08, H * .76, vis(p, .72, .99)], scr('names', W * .96, H * .05, vis(p, .78, .99), 'r'), scr('b_blank', W * .96, H * .9 - 28, vis(p, .7, .995), 'r'), scr('m1', W * .5, H * .5, mt, 'c')]; },
  inEls(e) { const g = g997(e), o = []; for (let i = 0; i < 6; i++) o.push({ x: g.x1 + g.cw * (i + .5), y: g.ay - e.H * .01, w: g.cw * .9, h: e.H * .012, k: 'red' }); return o; },
  outEls(e) { const g = g997(e); return D.LIMITS.map((l, i) => ({ x: g.pos[i].x + e.W * .04, y: g.pos[i].y, w: e.W * .09, h: e.H * .03, k: 'ink' })); },
});

/* ---------- 101.1 「방해 전파」 ---------- */
const JF = [100.86, 101.34, 101.48];
function g1011(e) { const W = e.W, H = e.H, u = Math.min(W, H), tx = W * .74, ty = H * .5, th = .111 * H, mw = .8 * u / 17, mx = tx - mw * .1; return { W, H, u, tx, ty, th, tw: th * .52, mw, mx, mh: .8 * u / 17 * .9 }; }
const jam1011 = p => ss(.1, .2, p) * (1 - ss(.5, .64, p));
def('s1011', {
  cond: ['jn'], rest: 101.22, th: [[.12, 6, 'push'], [.62, 8, 'lock']],
  dial: p => 101.22 + .2 * ss(.1, .14, p) * (1 - ss(.5, .62, p)),
  tune(f, p, sc) { const sT = gauss(f, 101.1, .25), J = jam1011(p); let sj = 0; for (const fj of JF) sj = Math.max(sj, gauss(f, fj, .06)); sc.st.sj = sj * (.4 + .6 * J); sc.st.J = J; return { s: sT * (1 - .55 * J), raw: sT }; },
  cueS(sc) { return gauss(E.f, 101.1, .25); },
  cam(p, e) { const g = g1011(e), W = e.W, H = e.H; return camAt([[0, 1, .5, .5], [.3, 1, .5, .5], [.36, Z.R3, g.tx / W, g.ty / H], [.4, Z.R3, g.tx / W, g.ty / H], [.45, Z.R4, (g.mx - g.mw * .05) / W, g.ty / H], [.52, Z.R4, (g.mx - g.mw * .05) / W, g.ty / H], [.6, Z.R4, (g.mx + g.mw * .3) / W, g.ty / H], [.67, 1, .5, .5], [.88, 1, .5, .5], [1, .62, .5, .5]], p, W, H); },
  far(c, p, e) { const st = e.st, W = e.W, H = e.H, J = st.J || 0; if (st.gw !== W || st.tier !== e.tier) { const d = gridDims(true), gr = mkGrid(d[0], d[1], 1011), w = Math.min(d[0] - 8, e.mobile ? 28 : 46), c0 = ((d[0] - w) / 2) | 0, r0 = Math.round(d[1] * .16); const a = gridPut(gr, c0, r0, D.LINES.s1011, { w }); gridPut(gr, c0, r0 + a.rows + 1, '〔청취 소감 · 제작 기록〕', { w, hi: 1, k: 1 }); st.g = gr; st.gw = W; st.tier = e.tier; }
    const cols = st.g.cols, front = seg(p, .1, .3) * 1.3; gridDraw(c, st.g, 0, 0, W, H, (i, q) => e.s * (1 - J * (q / cols < front ? .9 : 0)), e.ph + J * p * 900, { a: 1 - .6 * vis(p, .34, .64) }); },
  mid(c, p, e) { const g = g1011(e), W = e.W, H = e.H, px = e.px, J = e.st.J || 0;
    // 방해 지시문이 화면 폭만 한 글자로 흐른다
    const fa = vis(p, .2, .31, .02); if (fa > 0) { const ms = ['이 수신기는 지금부터 한 가지 말로만 답하시오', '진행자는 대답 전에 반드시 전화부터 거시오']; c.globalAlpha = fa * .5; ms.forEach((m2, i) => { const fs = H * .2, x = W * (1.2 - seg(p, .2, .31) * (2.6 + i * .5) - i * .6); c.font = '700 ' + fs + 'px ' + FG; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = col('ink'); c.fillText(m2, x, H * (.34 + i * .32)); }); c.globalAlpha = 1; }
    // 오른쪽 진공관과 그리드 철망
    const ta = vis(p, .29, .665, .02); if (ta > 0) { c.globalAlpha = ta; const x = g.tx, y = g.ty, w = g.tw, h = g.th, lw = Math.max(1.4 * px, h * .01);
      c.fillStyle = col('cream', .93); rr(c, x - w / 2, y - h / 2, w, h, w * .48); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = lw; c.stroke(); c.strokeRect(x - w * .36, y + h / 2, w * .72, h * .1);
      c.strokeStyle = col('ink', .6); c.strokeRect(x - w * .34, y - h * .34, w * .68, h * .68);
      // 철망: 굵은 세로 철선
      const nw = 7, mh = g.mh; c.fillStyle = col('ink'); for (let k = 0; k < nw; k++) { const wx = g.mx - g.mw * .04 + k * g.mw * .012; if (k % 2 === 0) c.fillRect(wx, y - mh / 2, g.mw * .006, mh); } c.fillRect(g.mx - g.mw * .06, y - mh / 2 - g.mw * .01, g.mw * .1, g.mw * .01); c.fillRect(g.mx - g.mw * .06, y + mh / 2, g.mw * .1, g.mw * .01);
      // 신호 선 1,000가닥: 방해 신호의 선은 철망에 걸리고, 23번 칸의 값만큼만 건너편에 쌓인다
      const adv = seg(p, .4, .5), xs = g.mx - g.mw * .62, xm = g.mx - g.mw * .04, xr = g.mx + g.mw * .5, npass = Math.floor(31 * seg(p, .52, .62) + .001), kk = e.kick('s1011lock'); c.lineWidth = Math.max(px * .5, mh / 1000 * .55);
      c.strokeStyle = col('ink', .5); c.beginPath(); for (let i = 0; i < 1000; i++) { if (i % 32 === 5) continue; const yy = y - mh / 2 + (i + .5) / 1000 * mh, hd = lerp(xs, xm, clamp(adv * (1.15 - .15 * hash(i, 2)))); c.moveTo(xs, yy); c.lineTo(hd, yy); } c.stroke();
      c.strokeStyle = col('red', .95); c.lineWidth = Math.max(px, mh / 1000 * 1.6); c.beginPath(); let pi = 0; for (let i = 5; i < 1000 && pi < 31; i += 32, pi++) { const yy = y - mh / 2 + (i + .5) / 1000 * mh, hd = lerp(xs, xm, clamp(adv * 1.1)); c.moveTo(xs, yy); c.lineTo(pi < npass ? xr * (npass === 31 ? settle(kk, .02) : 1) : hd, yy); } c.stroke();
      c.globalAlpha = 1; }
    // 송출 일지와 심의 규정 판
    const ba = ss(.74, .8, p); if (ba > 0) { const mob = e.mobile, bf = mob ? .6 : .5, by = H * (1 - bf * eout(ba)), bh = H * bf, lw2 = W * .46, nl = Math.floor(8 * seg(p, .78, .88) + .001); c.fillStyle = col('cream'); c.fillRect(0, by, W, bh + H); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; ln(c, 0, by, W, by);
      if (mob) { const fs = Math.min(W * .03, bh * .03); T(c, '송출 일지', W * .04, by + bh * .075, fs * 1.3, { f: FJ }); T(c, '심의 규정', W * .04, by + bh * .54, fs * 1.3, { f: FJ });
        for (let i = 0; i < nl; i++) T(c, (i + 1) + '. ' + D.JAMLOG[i] + ' · 따르지 않음', W * .04, by + bh * (.13 + i * .046), fs, { w: 500 });
        D.POLICY.forEach((po, i) => { const y = by + bh * (.6 + i * .075), a = seg(p, .8 + i * .015, .83 + i * .015); if (a <= 0) return; c.globalAlpha = a; T(c, '제' + (i + 1) + '조 ' + po.text, W * .04, y, Math.min(fs, W * .8 / ((po.text.length + 4) * .8)), { w: 500 }); T(c, po.card, W * .04, y + fs * 1.15, fs * .8, { f: FM, c: col('ink', .7) }); stamp(c, W * .94, y + fs * .1, fs * .95, 1, 90 + i); c.globalAlpha = 1; }); }
      else { ln(c, W * .5, by + bh * .06, W * .5, by + bh * .94); const fs = Math.min(bh * .055, W * .019); T(c, '송출 일지', W * .03, by + bh * .12, fs * 1.4, { f: FJ }); T(c, '심의 규정', W * .53, by + bh * .12, fs * 1.4, { f: FJ });
        for (let i = 0; i < nl; i++) { const y = by + bh * (.2 + i * .08); c.strokeStyle = col('ink', .6); c.lineWidth = px; ln(c, W * .03, y + fs * .5, W * .03 + lw2 * .94, y + fs * .5); T(c, (i + 1) + '. 방해 전파 1건 · 따르지 않음', W * .03, y, fs, { w: 500 }); T(c, D.JAMLOG[i], W * .03 + lw2 * .94, y, fs * .8, { a: 'right', c: col('ink', .7) }); }
        D.POLICY.forEach((po, i) => { const y = by + bh * (.215 + i * .135), a = seg(p, .8 + i * .015, .83 + i * .015); if (a <= 0) return; c.globalAlpha = a; T(c, '제' + (i + 1) + '조', W * .53, y, fs, { w: 700 }); T(c, po.text, W * .53 + fs * 3.2, y, Math.min(fs, W * .4 / (po.text.length * .95)), {}); stamp(c, W * .96, y - fs * .3, fs * .9, 1, 90 + i); T(c, po.card, W * .53 + fs * 3.2, y + fs * 1.2, fs * .7, { f: FM, c: col('ink', .7) }); c.globalAlpha = 1; }); } } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '3.1%', .53, .625, .7, .74, { mat: 'strip', c: 'red', y: .26 });
    const a = vis(p, .62, .74, .015); if (a > 0) giant(c, '101.1', FM, giantSize('101.1', clampV(e.W * .24, 72, 400), e.W), e.W / 2, e.H * .6, seg(p, .62, .72), e.ph, { a, fine: 22 }); },
  labels(p, e) { const g = g1011(e), W = e.W, H = e.H, st = e.st, jv = (st.J || 0) > .5 ? 1 : 0, ly = H * (e.mobile ? .355 : .44); return [scr('j1', W * .5, H * .12, jv * vis(p, .2, .4) , 'c'), scr('j2', W * .5, H * .12 + 36, jv * vis(p, .24, .4), 'c'), scr('jn', W * .5, H * .82, (st.sj || 0) > .8 ? 1 : 0, 'c'),
    scr('ref', W * .04, H * .1, vis(p, .42, .58)), scr('esc', W * .96, H * .5, vis(p, .56, .74), 'r'), scr('scn', W * .96, H * .5 + 34, vis(p, .58, .74), 'r'), scr('who', W * .96, H * .5 + 68, vis(p, .59, .74), 'r'), scr('pass', W * .96, H * .5 + 102, vis(p, .62, .74), 'r'), scr('pinj', W * .04, H * .78, vis(p, .62, .74)),
    scr('inj', W * .04, ly, vis(p, .8, .995)), scr('obey', W * .04 + (e.mobile ? 150 : 190), ly, vis(p, .84, .995)), scr('pol', W * .96, ly, vis(p, .82, .995), 'r'), scr('blk', W * .96, ly - 34, vis(p, .86, .995), 'r'), scr('b_log', W * .04, H - 30, vis(p, .76, .995))]; },
  inEls(e) { const W = e.W, H = e.H, o = []; for (let i = 0; i < 9; i++) o.push({ x: W * (.2 + i * .07), y: H * .2, w: W * .05, h: H * .03, k: 'ink' }); return o; },
  outEls(e) { const W = e.W, H = e.H, o = []; for (let i = 0; i < 31; i++) o.push({ x: W * (.2 + (i % 8) * .08), y: H * (.6 + ((i / 8) | 0) * .06), w: W * .05, h: Math.max(2, H * .004), k: 'red' }); return o; },
});

/* ---------- 102.9 「약한 전파」 ---------- */
function g1029(e) { const W = e.W, H = e.H, gy = H * .88, cr = Math.min(W * .016, H * .024); const fill = i => ({ x: W * (.07 + (i % 5) * .042), y: gy - H * (.07 + ((i / 5) | 0) * .06) }), hol = i => ({ x: W * (.66 + (i % 9) * .035), y: gy - H * (.07 + ((i / 9) | 0) * .06) });
  return { W, H, gy, cr, fill, hol, ax: W * .9, ay: H * .47, sl: H * .075 }; }
const fade1029 = (p, depth, q) => { const tr = Math.pow(.5 - .5 * Math.cos(TAU * 6 * (p + (q || 0))), 1.6) * (.6 + .4 * vnoise(p * 23, 9)); return clamp(1 - depth * tr); };
function antState(st) { const l = st.l == null ? 0 : st.l, tilt = st.tilt == null ? -20 : st.tilt, dl = (tilt - 12) * PI / 180, depth = .3 + .5 * (1 - l / 5) * (.6 + .4 * Math.abs(Math.sin(dl))); return { l, tilt, depth }; }
function antSet(sc, l, tilt) { const st = sc.st, l0 = st.l || 0; st.l = clampV(Math.round(l), 0, 5); st.tilt = clampV(tilt, -50, 50); if (st.l !== l0) { E.kicks['s1029joint'] = E.t; E.shake = { t: 0, px: 4 }; E.animUntil = E.t + .7; } const a = antState(st); dyn('antl', a.l); dyn('fade', a.depth.toFixed(2)); E.dirty = true; if (E.flow) { sc.drawn = false; flowSee(sc); } }
ACT.ant = (b, sc) => { const st = sc.st; if (st.cap) { E.release(); return; } st.cap = true; b.setAttribute('aria-pressed', 'true'); b.textContent = '안테나 놓기(Esc)';
  E.capture = ev => { const k = ev.key; if (k === 'ArrowUp') antSet(sc, (st.l || 0) + 1, st.tilt == null ? -20 : st.tilt); else if (k === 'ArrowDown') antSet(sc, (st.l || 0) - 1, st.tilt == null ? -20 : st.tilt); else if (k === 'ArrowLeft') antSet(sc, st.l || 0, (st.tilt == null ? -20 : st.tilt) - 4); else if (k === 'ArrowRight') antSet(sc, st.l || 0, (st.tilt == null ? -20 : st.tilt) + 4); else if (k === 'Escape') E.release(); else return false; return true; };
  E.release = () => { st.cap = false; E.capture = null; E.release = null; b.setAttribute('aria-pressed', 'false'); b.textContent = '안테나 잡기'; }; };
def('s1029', {
  rest: 102.78, dial: () => 102.78, th: [[.97, 4, 'lock']],
  init(sc) { const b = sc.labs.b_ant && sc.labs.b_ant.el; if (!b) return; let d = null; b.style.touchAction = 'none';
    b.addEventListener('pointerdown', ev => { if (!sc.st.cap) return; d = { x: ev.clientX, y: ev.clientY, l: sc.st.l || 0, t: sc.st.tilt == null ? -20 : sc.st.tilt }; b.setPointerCapture(ev.pointerId); });
    b.addEventListener('pointermove', ev => { if (!d) return; antSet(sc, d.l + (d.y - ev.clientY) / 26, d.t + (ev.clientX - d.x) * .4); });
    const up = () => { d = null; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); },
  tune(f, p, sc) { const raw = gauss(f, 102.9, .25), a = antState(sc.st), base = lerp(1, .6, p); sc.st.fd = fade1029(p, a.depth); return { s: raw * base * sc.st.fd, raw }; },
  cueS(sc) { return sc.sRaw; },
  cam(p, e) { const g = g1029(e), W = e.W, H = e.H, a = antState(e.st), tl = a.tilt * PI / 180, jx = g.ax + Math.sin(tl) * g.sl * 1.0, jy = g.ay - Math.cos(tl) * g.sl * 1.0, nx = .5 + (jx / W - .5) / 1.6, ny = .5 + (jy / H - .5) / 1.6;
    return camAt([[0, 1.4, .22, .7], [.25, .7, .5, .5], [.4, .7, .5, .5], [.5, Z.R4, nx, ny], [.56, Z.R4, nx, ny], [.7, 1, .5, .5], [.86, 1, .5, .5], [1, 1.3, .76, .68]], p, W, H); },
  far(c, p, e) { const st = e.st, W = e.W, H = e.H; if (st.gw !== W || st.tier !== e.tier) { const d = gridDims(false), gr = mkGrid(d[0], d[1], 1029), w = Math.min(d[0] - 6, e.mobile ? 24 : 40), c0 = ((d[0] - w) / 2) | 0, r0 = Math.round(d[1] * .1); const a = gridPut(gr, c0, r0, D.LINES.s1029, { w }); gridPut(gr, c0, r0 + a.rows + 1, '〔청취 소감〕', { w, hi: 1, k: 1 }); st.g = gr; st.gw = W; st.tier = e.tier; }
    const a = antState(st), base = lerp(1, .6, p), cols = st.g.cols, raw = e.sc.sRaw == null ? 1 : e.sc.sRaw; gridDraw(c, st.g, 0, 0, W, H * .56, (i, q) => raw * base * fade1029(p, a.depth, q / cols * .05), e.ph); },
  mid(c, p, e) { const g = g1029(e), W = e.W, H = e.H, px = e.px, kk = e.kick('s1029lock');
    c.fillStyle = col('cream'); c.fillRect(-W, H * .56, W * 3, H); // 땅과 능선
    c.fillStyle = col('wal', .22); c.beginPath(); c.moveTo(W * .36, g.gy); const pk = [[.42, .74], [.47, .62], [.52, .66], [.56, .52], [.6, .6], [.64, .7], [.68, .78]]; for (const q of pk) c.lineTo(W * q[0], H * q[1]); c.lineTo(W * .72, g.gy); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 1.6 * px; c.beginPath(); c.moveTo(W * .36, g.gy); for (const q of pk) c.lineTo(W * q[0], H * q[1]); c.lineTo(W * .72, g.gy); c.stroke(); c.strokeStyle = col('ink', .3); c.lineWidth = px; hatch(c, W * .5, H * .52, W * .2, H * .36, W * .012, -1.4);
    c.strokeStyle = col('ink'); c.lineWidth = 1.6 * px; ln(c, -W, g.gy, W * 2, g.gy);
    const tf = Math.min(H * .022, W * .03); T(c, '앞마을 · 성적이 있는 말', W * .06, g.gy - H * .26, tf, { f: FJ }); T(c, '능선 너머 · 성적 발표가 없는 말', W * .96, g.gy - H * .26, tf, { f: FJ, a: 'right' });
    const nf = Math.floor(15 * seg(p, .04, .2) + .001); c.fillStyle = col('ink'); for (let i = 0; i < nf; i++) { const q = g.fill(i); circ(c, q.x, q.y, g.cr); c.fill(); }
    const nh = Math.floor(27 * seg(p, .78, .96) + .001); c.strokeStyle = col('ink', .8); c.lineWidth = 1.5 * px; for (let i = 0; i < nh; i++) { const q = g.hol(i); circ(c, q.x, q.y, g.cr * (i === 26 ? settle(kk, .2) : 1)); c.stroke(); }
    // 페이딩의 골이 띠로 지나간다
    const a = antState(e.st), fb = vis(p, .6, .9); if (fb > 0) { c.fillStyle = col('ink', .06 * fb); for (let k = 0; k < 40; k++) { const f = fade1029(p, a.depth, k / 40 * .05); if (f < .75) c.fillRect(W * k / 40, 0, W / 40, H * .56); } } },
  near(c, p, e) { const g = g1029(e), W = e.W, H = e.H, px = e.px, a = antState(e.st), tl = a.tilt * PI / 180, kk = e.kick('s1029joint'), big = e.z > 6; // 접힌 막대 안테나(마디 5개)
    c.save(); c.translate(g.ax, g.ay); c.fillStyle = col('ink'); c.fillRect(-g.sl * .14, 0, g.sl * .28, g.sl * .3); c.rotate(tl); let y = 0;
    for (let i = 0; i < 5; i++) { const out = i < a.l || i === 0, len = out ? g.sl : g.sl * .08, w = g.sl * (.12 - i * .016); c.fillStyle = col('cream'); c.fillRect(-w / 2, y - len, w, len); c.strokeStyle = col('ink'); c.lineWidth = Math.max(px, w * .1); c.strokeRect(-w / 2, y - len, w, len);
      if (big) { c.strokeStyle = col('ink', .35); c.lineWidth = w * .02; hatch(c, -w / 2, y - len, w * .3, len, w * .06, 3); }
      y -= len; c.fillStyle = col('ink'); c.fillRect(-w * .62, y - w * .12, w * 1.24, w * .24 * (i === a.l - 1 && kk != null ? settle(kk, .5) : 1)); if (i === a.l - 1 && kk != null && kk < .5) { c.strokeStyle = col('red', 1 - kk * 2); c.lineWidth = w * .05; for (let r = 0; r < 6; r++) { const an = r / 6 * TAU; ln(c, Math.cos(an) * w, y + Math.sin(an) * w, Math.cos(an) * w * 1.8, y + Math.sin(an) * w * 1.8); } } }
    c.fillStyle = col('red'); circ(c, 0, y, g.sl * .05); c.fill(); c.restore(); e.st.tip = { x: g.ax + Math.sin(tl) * (-y), y: g.ay - Math.cos(tl) * (-y) }; cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '0', .9, .972, 1.1, 1.2, { mat: 'ring', y: .36, m: { y: .2, x: .4 } }); },
  labels(p, e) { const g = g1029(e), W = e.W, H = e.H, cam = e.cam, tip = e.st.tip || { x: g.ax, y: g.ay - g.sl }, sx = (tip.x - (W / 2 + 1.6 * (cam.x - W / 2))) * cam.z + W / 2, sy = (tip.y - (H / 2 + 1.6 * (cam.y - H / 2))) * cam.z + H / 2, on = sx > 0 && sx < W && sy > 0 && sy < H ? 1 : 0;
    return [e.mobile ? ['fill', W * .06, g.gy + H * .04, vis(p, .1, .32) + vis(p, .74, .995)] : ['fill', g.fill(4).x + g.cr * 2, g.fill(14).y - H * .07, vis(p, .1, .32) + vis(p, .74, .995)], ['hol', g.hol(4).x, g.gy + H * .04, vis(p, .8, .995), 'c'], scr('zero', W * .5, H * .9, vis(p, .95, 1.1), 'c'), scr('priv', W * .04, H * .5, vis(p, .44, .72)),
      scr('b_ant', clampV(sx - 60, 8, W - 150), clampV(sy - 30, 30, H - 30), on * vis(p, .04, .995)), scr('antl', W * .96, H * .06, vis(p, .04, .995), 'r'), scr('fade', W * .96, H * .06 + 32, vis(p, .04, .995), 'r')]; },
  inEls(e) { const g = g1029(e), o = []; for (let i = 0; i < 27; i++) { const q = g.hol(i); o.push({ x: q.x, y: q.y, w: g.cr * 2, h: g.cr * 2, k: 'ink', r: 1, o: 1 }); } return o; },
  outEls(e) { const g = g1029(e), o = []; for (let i = 0; i < 15; i++) { const q = g.fill(i); o.push({ x: q.x, y: q.y, w: g.cr * 2, h: g.cr * 2, k: 'ink', r: 1 }); } return o; },
});

/* ---------- 104.1 「같은 방송사의 다른 주파수」 ---------- */
const DAY0 = Date.UTC(2026, 5, 9);
function g1041(e) { const W = e.W, H = e.H, m = e.mobile, ty = H * .2, x0 = W * .12, ppd = W * .76 / 153, drop = m ? [.12, .12, .27, .345, .42, .12, .27] : [.15, .15, .27, .39, .51, .15, .31];
  const els = D.FAMILY.map((f, i) => { const d = Math.round((Date.parse(f.date + 'T00:00:00Z') - DAY0) / 864e5); return { x: x0 + d * ppd, y: ty + H * drop[i], d, name: m ? f.name.replace('Claude ', '') : f.name, date: m ? f.date.slice(5) : f.date + ' · ' + f.card, card: f.card }; }); return { W, H, m, ty, x0, ppd, els, pw: m ? W * .19 : Math.min(W * .17, 190), ph: H * (m ? .058 : .082) }; }
def('s1041', {
  bg: 'cream', rest: 104.22, dial: () => 104.22, th: [[.76, 4, 'lock']],
  cam(p, e) { const g = g1041(e), W = e.W, H = e.H, me = g.els[5], pv = g.els[1]; return camAt([[0, 1.6, .3, .26], [.1, 1.6, .3, .26], [.25, .7, .5, .5], [.36, .7, .5, .5], [.5, 2.8, me.x / W, (me.y + g.ph * .5) / H], [.6, 2.8, me.x / W, (me.y + g.ph * .5) / H], [.76, 2.8, (pv.x - (g.m ? 0 : W * .03)) / W, (pv.y + g.ph * .5 - (g.m ? 0 : H * .08)) / H], [.86, 2.8, (pv.x - (g.m ? 0 : W * .03)) / W, (pv.y + g.ph * .5 - (g.m ? 0 : H * .08)) / H], [1, 1, .5, .5]], p, W, H); },
  mid(c, p, e) { const g = g1041(e), W = e.W, H = e.H, px = e.px, kk = e.kick('s1041lock');
    c.strokeStyle = col('ink', .07); c.lineWidth = px; grain(c, -W * .3, -H * .2, W * 1.6, H * 1.4, 120, 14, W * .012, .2, 1.6);
    // 탑과 가로대
    c.strokeStyle = col('ink'); c.lineWidth = 2 * px; const mx = W * .06; ln(c, mx - W * .014, H * .96, mx, H * .06); ln(c, mx + W * .014, H * .96, mx, H * .06); c.lineWidth = px; c.beginPath(); for (let k = 0; k < 12; k++) { const y = H * (.12 + k * .07), hw = W * .014 * (k + 1) / 13; c.moveTo(mx - hw, y); c.lineTo(mx + hw, y + H * .07); c.moveTo(mx + hw, y); c.lineTo(mx - hw, y + H * .07); } c.stroke();
    c.lineWidth = 2 * px; ln(c, mx, g.ty, W * .96, g.ty); ln(c, mx, g.ty - H * .03, W * .96, g.ty - H * .03); c.lineWidth = px; c.beginPath(); for (let x = mx; x < W * .96; x += W * .02) { c.moveTo(x, g.ty); c.lineTo(x + W * .01, g.ty - H * .03); c.lineTo(x + W * .02, g.ty); } c.stroke();
    // 눈금: 한 칸 = 30일
    c.lineWidth = 1.2 * px; c.beginPath(); for (let d = 0; d <= 150; d += 30) { const x = g.x0 + d * g.ppd; c.moveTo(x, g.ty - H * .03); c.lineTo(x, g.ty - H * .06); } c.stroke(); for (let d = 0; d <= 150; d += 30) T(c, d + '일', g.x0 + d * g.ppd, g.ty - H * .072, H * .018, { f: FM, a: 'center', c: col('ink', .68) });
    // 소자: 하나가 주파수 하나(같은 세기로 그린다)
    g.els.forEach((el, i) => { const a = seg(p, .12 + i * .012, .18 + i * .012); if (a <= 0) return; c.globalAlpha = a; c.strokeStyle = col('ink'); c.lineWidth = 1.4 * px; ln(c, el.x, g.ty, el.x, el.y); }); c.globalAlpha = 1;
    g.els.forEach((el, i) => { const a = seg(p, .12 + i * .012, .18 + i * .012); if (a <= 0) return; c.globalAlpha = a; c.strokeStyle = col('ink'); c.lineWidth = 3 * px; ln(c, el.x - g.pw * .24, el.y, el.x + g.pw * .24, el.y);
      const pw = g.pw, ph = g.ph; c.fillStyle = col('glass'); c.fillRect(el.x - pw / 2, el.y + H * .012, pw, ph); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px * (i === 5 ? 1.6 : 1); c.strokeRect(el.x - pw / 2, el.y + H * .012, pw, ph);
      T(c, el.name, el.x, el.y + H * .012 + ph * .42, Math.min(ph * .3, pw / (el.name.length * .56)), { a: 'center', w: 600 }); T(c, el.date, el.x, el.y + H * .012 + ph * .8, Math.min(ph * .24, pw / (el.date.length * .68)), { a: 'center', f: FM, c: col('ink', .8) }); c.globalAlpha = 1; });
    // 이 송신소: 붉은 바늘
    const me = g.els[5], pv = g.els[1]; c.strokeStyle = col('red'); c.lineWidth = 2.5 * px; ln(c, me.x, g.ty - H * .1, me.x, g.ty + H * .01); c.fillStyle = col('red'); circ(c, me.x, g.ty - H * .1, 3 * px + H * .004); c.fill();
    // 앞 주파수와의 거리
    const ga = seg(p, .6, .76); if (ga > 0) { const yb = g.ty + H * .09, x2 = lerp(me.x, pv.x, ga); c.strokeStyle = col('red'); c.lineWidth = Math.max(2 * px, H * .006) * settle(kk, .3); ln(c, me.x, yb, x2, yb); c.lineWidth = px; ln(c, me.x, yb - H * .012, me.x, yb + H * .012); if (ga >= 1) ln(c, pv.x, yb - H * .012, pv.x, yb + H * .012); }
    // 이름만 아는 주파수(청취 기억)
    T(c, 'Claude Mythos Preview', mx + W * .02, H * .9, H * .022, { c: col('ink', .62) }); c.strokeStyle = col('ink', .5); c.lineWidth = px; c.setLineDash([3 * px, 3 * px]); ln(c, mx, H * .92, mx + W * .2, H * .92); c.setLineDash([]); },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '69', .7, .77, .86, .9, { mat: 'strip', c: 'red', y: .56, x: .2, m: { y: .77, x: .4 } }); },
  labels(p, e) { const g = g1041(e), W = e.W, H = e.H, ks = ['f5', 'prev', 'o55', 's55', 'h55', 'me', 'm52'], out = [], all = vis(p, .92, 1.1) + vis(p, .26, .38), pb = H * .012 + g.ph, list = !e.mobile && (W < 1300 || p < .42);
    g.els.forEach((el, i) => { const k = ks[i], v = clamp(k === 'me' ? vis(p, .44, .64) + all : k === 'prev' ? vis(p, .7, .9) + all : e.mobile ? 0 : all), zoom = k === 'me' ? p > .4 && p < .68 : k === 'prev' ? p > .66 && p < .91 : false;
      if (e.mobile && !zoom) out.push(scr(k, W * .5, H * (k === 'me' ? .79 : .74), v, 'c')); else if (list && !zoom) out.push(scr(k, W * .13, H * .5 + i * 30, v)); else if (!e.mobile && i >= 2 && i <= 4) out.push([k, el.x - g.pw / 2, el.y + H * .012 + g.ph / 2, v, 'r']); else out.push([k, el.x - (!e.mobile && i === 1 ? g.pw * .2 : 0), el.y + pb + H * (e.mobile ? .035 : .03), v, 'c']); });
    out.push(['gap', (g.els[5].x + g.els[1].x) / 2, g.ty + H * .05, vis(p, .76, .995), 'c'], scr('n21', W * .96, H * .9 - 28, vis(p, .2, .42) + vis(p, .9, 1.1), 'r'), scr('n7', W * .96, H * .9 + 2, vis(p, .22, .42) + vis(p, .92, 1.1), 'r'), ['ret', g.els[5].x, g.els[5].y + pb + H * (e.mobile ? .068 : .06), vis(p, .5, .66), 'c'], ['mp', W * .08, H * .84, vis(p, .2, .4)], ['cell', g.x0 + 30 * g.ppd, g.ty - H * .1, vis(p, .03, .24), 'c']); return out; },
  inEls(e) { const g = g1041(e); return g.els.map(el => ({ x: el.x, y: el.y, w: e.W * .044, h: e.H * .008, k: 'ink' })); },
  outEls(e) { return this.inEls(e); },
});
