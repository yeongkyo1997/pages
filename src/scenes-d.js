/* ===== scenes-d: 105.3 · 106.5 · 107.3 · 클로징 · 정파 · 확인증 철 ===== */

/* ---------- 105.3 「재방송」 ---------- */
function g1053(e) { const W = e.W, H = e.H, m = e.mobile, u = Math.min(W, H), r1 = u * .045, cy = m ? H * .2 : H * .31; const reels = [{ x: W * (m ? .16 : .17), R: r1 * Math.sqrt(8), k: 'in' }, { x: W * (m ? .4 : .36), R: r1 * Math.sqrt(.2), k: 'cache' }, { x: W * (m ? .7 : .64), R: r1 * Math.sqrt(40), k: 'out' }];
  const per = m ? 5 : D.REPLAY.length, ty = m ? H * .47 : H * .68, lh = m ? H * .036 : H * .055, rh = m ? lh * 2.5 : lh, sx = W * .04, sw = W * .92 / per; return { W, H, m, u, r1, cy, reels, hx: W * (m ? .4 : .4), hy: cy + r1 * Math.sqrt(40) + u * .02, ty, rh, lh, per, sx, sw }; }
const word1053 = (j, row) => { const c = D.REPLAY[j]; return c[Math.floor(hash(j * 7 + 3, 500 + row * 31) * c.length)]; };
function re1053(st) { const rows = st.rows || 2; let same = 0; for (let j = 0; j < D.REPLAY.length; j++) { let ok = 1; for (let r = 1; r < rows; r++) if (word1053(j, r) !== word1053(j, 0)) ok = 0; same += ok; } dyn('rerows', rows); dyn('resame', Math.round(same / D.REPLAY.length * 100)); }
ACT.replay = (b, sc) => { const mx = E.mobile ? 3 : 5; sc.st.rows = Math.min(mx, (sc.st.rows || 2) + 1); re1053(sc.st); if (sc.st.rows >= mx) b.textContent = mx === 3 ? '세 줄까지' : '다섯 줄까지'; };
def('s1053', {
  bg: 'cream', rest: 105.18, dial: () => 105.18, th: [[.75, 5, 'lock']],
  init(sc) { sc.st.rows = 2; },
  layout(sc) { re1053(sc.st); },
  cam(p, e) { const g = g1053(e), W = e.W, H = e.H; return camAt([[0, 1, .5, .5], [.36, 1, .5, .5], [.46, Z.R4, g.hx / W, g.hy / H], [.56, Z.R4, g.hx / W, g.hy / H], [.68, 1, .5, .5], [.9, 1, .5, .5], [1, .62, .5, .5]], p, W, H); },
  mid(c, p, e) { const g = g1053(e), W = e.W, H = e.H, px = e.px, big = e.z > 6, kk = e.kick('s1053lock'), wind = Math.sqrt(seg(p, .08, .75)) * (p >= .75 ? settle(kk, .1) : 1), st = e.st; if (!st.inited) { st.inited = 1; re1053(st); }
    c.strokeStyle = col('ink', .07); c.lineWidth = px; grain(c, 0, 0, W, H, 90, 15, W * .012, .2, 1.6);
    // 테이프 길
    c.strokeStyle = col('wal', .85); c.lineWidth = Math.max(2 * px, g.u * .012); c.beginPath(); c.moveTo(g.reels[0].x, g.cy + g.reels[0].R * wind); c.lineTo(g.hx - g.u * .08, g.hy); c.lineTo(g.hx + g.u * .08, g.hy); c.lineTo(g.reels[2].x, g.cy + g.reels[2].R * wind); c.stroke();
    if (big) { c.fillStyle = col('ink', .32); dots(c, g.hx - g.u * .08, g.hy - g.u * .006, g.u * .16, g.u * .012, 900, 7, g.u * .0006); c.fillStyle = col('cream', .3); dots(c, g.hx - g.u * .08, g.hy - g.u * .006, g.u * .16, g.u * .012, 300, 8, g.u * .0005); }
    // 헤드와 헤드 틈
    c.fillStyle = col('ink'); c.fillRect(g.hx - g.u * .02, g.hy + g.u * .006, g.u * .04, g.u * .03); c.fillStyle = col('cream'); c.fillRect(g.hx - g.u * .0012, g.hy + g.u * .006, g.u * .0024, g.u * .012);
    // 앞 주파수(11번 칸): 옅은 연필 원판
    const pa = ss(.76, .84, p); if (pa > 0) { c.globalAlpha = pa; c.strokeStyle = col('ink', .5); c.lineWidth = px; c.setLineDash([4 * px, 4 * px]); circ(c, g.reels[0].x, g.cy, g.r1 * Math.sqrt(10)); c.stroke(); circ(c, g.reels[2].x, g.cy, g.r1 * Math.sqrt(50)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    // 릴 원판의 넓이 = 청취료
    const nm = ['첫 방송', '재방송', '송출']; g.reels.forEach((r, i) => { const R = Math.max(g.r1 * .12, r.R * wind); c.fillStyle = col('wal', .55); circ(c, r.x, g.cy, R); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; c.stroke(); c.strokeStyle = col('ink', .22); c.lineWidth = px; for (let k = 1; k * g.r1 * .22 < R; k++) { circ(c, r.x, g.cy, k * g.r1 * .22); c.stroke(); }
      c.fillStyle = col('ink'); circ(c, r.x, g.cy, Math.min(R * .5, g.r1 * .12)); c.fill(); T(c, nm[i], r.x, Math.max(g.cy - Math.max(R, g.r1 * .4) - H * .014, H * .07), Math.max(11 * px, H * .02), { a: 'center', f: FJ }); });
    // 기준 원판 = 1달러
    c.strokeStyle = col('red'); c.lineWidth = 1.5 * px; circ(c, g.reels[1].x, g.cy + g.r1 * 2.6, g.r1); c.stroke();
    // 같은 원고, 다른 낱말: 줄마다 고정 시드
    const rows = st.rows || 2, n = D.REPLAY.length; for (let r = 0; r < rows; r++) { const y = g.ty + r * g.rh, t0 = r === 0 ? .2 : r === 1 ? .25 : 0, s = r < 2 ? seg(p, t0, t0 + .1) : 1; T(c, r === 0 ? '첫 방송' : '재방송 ' + r, g.sx, y - g.rh * .32, Math.min(g.rh * .22, 12), { c: col('ink', .68) });
      for (let j = 0; j < n; j++) { const w = word1053(j, r), x = g.sx + (j % g.per) * g.sw, yj = y + ((j / g.per) | 0) * g.lh; noiseText(c, w, x + g.sw * .04, yj, Math.min(g.lh * .5, g.sw / (w.length + .5)), s * 1.1, 900 + r * 20 + j, e.ph, { w: 600 });
        if (r > 0 && s > .9) { const same = word1053(j, r - 1) === w; if (g.m) { c.fillStyle = col(same ? 'ink' : 'red', same ? .5 : .9); c.fillRect(x + g.sw * .04, yj + g.lh * .34, g.sw * (same ? .5 : .2), Math.max(px, g.lh * .05)); } else { c.strokeStyle = col(same ? 'ink' : 'red', same ? .6 : .9); c.lineWidth = px * (same ? 1 : 1.5); const xm = x + g.sw * .5; if (same) ln(c, xm, y - g.rh * .72, xm, y - g.rh * .34); else { ln(c, xm, y - g.rh * .72, xm, y - g.rh * .6); ln(c, xm - g.rh * .08, y - g.rh * .54, xm + g.rh * .08, y - g.rh * .44); ln(c, xm, y - g.rh * .4, xm, y - g.rh * .34); } } } } } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e, true); gnum(c, p, e, '8·0.20·40', .7, .77, .86, .9, { mat: 'ring', y: .44, m: { y: .41 } }); },
  labels(p, e) { const g = g1053(e), W = e.W, H = e.H, R = g.reels, st = e.st, ly = g.ty + (st.rows || 2) * g.rh + H * .055; return [['in', R[0].x, g.cy + R[0].R + H * .04, vis(p, .2, .995), 'c'], ['cache', R[1].x, g.cy + g.r1 * .8, vis(p, .26, .995), 'c'], ['out', R[2].x, g.cy + R[2].R + H * .04, vis(p, .32, .995), 'c'], ['ref', R[1].x + g.r1, g.cy + g.r1 * 2.6, vis(p, .12, .44)],
    ...(e.mobile ? [scr('ratio', W * .04, ly, vis(p, .77, .995)), scr('disc', W * .04, ly + 30, vis(p, .79, .995)), scr('batch', W * .04, ly + 60, vis(p, .81, .995)), scr('prev', W * .04, ly + 90, vis(p, .83, .995))] : [scr('ratio', W * .96, H * .05, vis(p, .77, .995), 'r'), scr('disc', W * .96, H * .05 + 34, vis(p, .79, .995), 'r'), scr('batch', W * .96, H * .05 + 68, vis(p, .81, .995), 'r'), scr('prev', W * .96, H * .05 + 102, vis(p, .83, .995), 'r')]),
    ['rows', g.sx, g.ty + (st.rows || 2) * g.rh, vis(p, .3, .995)], ['same', g.sx + W * .3, g.ty + (st.rows || 2) * g.rh, vis(p, .36, .995)], scr('tag', W * .5, H * .08, vis(p, .9, 1.1), 'c'), e.mobile ? scr('b_re', W * .96, H - 30, vis(p, .26, .995), 'r') : scr('b_re', W * .04, H - 30, vis(p, .26, .995))]; },
  inEls(e) { const g = g1053(e), o = []; for (let j = 0; j < D.REPLAY.length; j++) for (let r = 0; r < 2; r++) o.push({ x: g.sx + ((j % g.per) + .5) * g.sw, y: g.ty + r * g.rh + ((j / g.per) | 0) * g.lh, w: g.sw * .8, h: g.lh * .3, k: 'ink' }); return o; },
  outEls(e) { const g = g1053(e), o = []; for (let i = 0; i < 24; i++) { const t = i / 23; o.push({ x: lerp(g.reels[0].x, g.reels[2].x, t), y: g.hy - Math.abs(t - .5) * g.u * .3, w: g.u * .03, h: g.u * .012, k: 'ink' }); } return o; },
});

/* ---------- 106.5 「시보」 ---------- */
const PL = [.22, .46, .70, .94];
function g1065(e) { const W = e.W, H = e.H, m = e.mobile; return { W, H, m, wy: H * .24, amp: H * .075, x: p => W * .06 + p * W * .88, ay: H * .9, box: i => m ? { x: W * .06, y: H * (.33 + i * .088), w: W * .88, h: H * .076 } : { x: W * (.06 + (i % 2) * .45), y: H * (.44 + ((i / 2) | 0) * .17), w: W * .43, h: H * .14 } }; }
function wave1065(q) { let v = 0; for (const pl of PL) { for (let k = 1; k <= 5; k++) { const c0 = pl - k * .03; if (Math.abs(q - c0) < .006) v = Math.max(v, .55); } if (q >= pl - .004 && q <= pl + .022) v = 1; } return v; }
function beep(len, f) { try { const ac = E.ac; if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f || 1000; g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.linearRampToValueAtTime(.12, ac.currentTime + .01); g.gain.setValueAtTime(.12, ac.currentTime + len - .02); g.gain.linearRampToValueAtTime(.0001, ac.currentTime + len); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + len + .02); o.onended = () => { o.disconnect(); g.disconnect(); }; } catch (er) { } }
ACT.sound = b => { E.sound = !E.sound; b.setAttribute('aria-pressed', String(E.sound)); b.textContent = E.sound ? '소리 끄기' : '소리 켜기'; try { if (E.sound) { E.ac = E.ac || new (window.AudioContext || window.webkitAudioContext)(); E.ac.resume(); beep(.08); } else if (E.ac) { E.ac.close(); E.ac = null; } } catch (er) { E.sound = false; } };
def('s1065', {
  bg: 'cream', rest: 106.65, dial: () => 106.65, th: PL.map((v, i) => [v, 4, 'p' + i]),
  init(sc) { sc.st.open = [0, 0, 0, 0]; },
  cam(p, e) { const g = g1065(e), W = e.W, H = e.H; return camAt([[0, 1, .5, .5], [.19, 1, .5, .5], [.25, 3.2, .5 + (g.x(.235) / W - .5) / 1.6, .5 + (g.wy / H - .5) / 1.6], [.31, 3.2, .5 + (g.x(.235) / W - .5) / 1.6, .5 + (g.wy / H - .5) / 1.6], [.4, 1, .5, .5], [.5, .62, .5, .5], [.58, .62, .5, .5], [.7, 1, .5, .56], [.8, 1, .5, .56], [1, 1, .5, .5]], p, W, H); },
  update(sc, p) { const st = sc.st; let n = 0; for (let i = 0; i < 4; i++) { if (p >= PL[i]) st.open[i] = 1; n += st.open[i]; if (E.sound && sc.prev < PL[i] && p >= PL[i]) beep(.5); } if (st.n !== n) { st.n = n; dyn('nprin', n); } if (E.flow) { st.open = [1, 1, 1, 1]; dyn('nprin', 4); } },
  far(c, p, e) { const W = e.W, H = e.H, r = Math.min(W, H) * .36, cx = W * .74, cy = H * .5; c.strokeStyle = col('ink', .14); c.lineWidth = 2 * e.px; circ(c, cx, cy, r); c.stroke(); c.beginPath(); for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, r0 = r * (k % 5 ? .95 : .88); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.stroke(); c.fillStyle = col('ink', .14); circ(c, cx, cy, r * .03); c.fill(); },
  mid(c, p, e) { const g = g1065(e), W = e.W, H = e.H, px = e.px, st = e.st;
    // 원칙 격자: 긴 펄스마다 하나씩 열린다(되감아도 흔적은 남는다)
    for (let i = 0; i < 4; i++) { const b = g.box(i), now = p >= PL[i], was = st.open && st.open[i], s = now ? seg(p, PL[i], PL[i] + .03) : 0, fs = Math.min(b.h * .34, b.w / (D.PRINCIPLES[i].length + 4)); c.strokeStyle = col('ink', now ? 1 : .4); c.lineWidth = (now ? 2 : 1) * px; c.strokeRect(b.x, b.y, b.w, b.h); T(c, '원칙 ' + (i + 1), b.x + b.w * .03, b.y + b.h * .26, Math.min(b.h * .18, 13), { c: col('ink', .68) });
      if (now) noiseText(c, D.PRINCIPLES[i], b.x + b.w * .04, b.y + b.h * .62, fs, s * 1.1, 60 + i, e.ph, { w: 700 }); else if (was) T(c, D.PRINCIPLES[i], b.x + b.w * .04, b.y + b.h * .62, fs, { b: 'middle', c: col('ink', .3), w: 700 }); else noiseText(c, D.PRINCIPLES[i], b.x + b.w * .04, b.y + b.h * .62, fs, 0, 60 + i, e.ph, { w: 700 }); }
    // 시간축: 1초 = 한 칸. 14번 칸이 수신 불능이라 눈금만 있다
    c.strokeStyle = col('ink', .8); c.lineWidth = 1.2 * px; ln(c, g.x(0), g.ay, g.x(1), g.ay); c.beginPath(); for (let k = 0; k <= 60; k++) { const x = g.x(k / 60); c.moveTo(x, g.ay); c.lineTo(x, g.ay - H * (k % 10 ? .012 : .024)); } c.stroke(); c.setLineDash([4 * px, 5 * px]); c.strokeStyle = col('ink', .5); c.strokeRect(g.x(0), g.ay - H * .05, g.x(1) - g.x(0), H * .022); c.setLineDash([]); },
  near(c, p, e) { const g = g1065(e), W = e.W, H = e.H, px = e.px; cabinet(c, e); // 근경의 펄스 파형: p까지 그린다
    c.strokeStyle = col('ink', .25); c.lineWidth = px; ln(c, g.x(0), g.wy, g.x(1), g.wy); c.strokeStyle = col('ink'); c.lineWidth = Math.max(2 * px, H * .004); c.lineJoin = 'round'; c.beginPath(); c.moveTo(g.x(0), g.wy); const N = 900;
    for (let i = 1; i <= N * p; i++) { const q = i / N, v = wave1065(q); let amp = v * g.amp; if (v === 1) { for (let k = 0; k < 4; k++) if (q >= PL[k] - .004 && q <= PL[k] + .022) amp *= settle(e.kick('s1065p' + k), .12); } c.lineTo(g.x(q), g.wy - (v > 0 ? amp * Math.sin((q * 1800) % TAU) : 0)); } c.stroke();
    c.fillStyle = col('red'); circ(c, g.x(p), g.wy, 3 * px + H * .004); c.fill(); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '—초', .88, .93, 1.1, 1.2, { y: .34, key: 'p3', dim: [.945, .975, .16] }); },
  labels(p, e) { const g = g1065(e), W = e.W, H = e.H; return [scr('m1', W * .5, H * .06, vis(p, .03, .2), 'c'), scr('el', W * .96, H * .06, vis(p, .04, .995), 'r'), scr('pr', W * .96, H * .06 + 32, vis(p, .2, .995), 'r'), g.m ? scr('rel', W * .04, H * .76, vis(p, .32, .62)) : ['rel', g.x(.3), g.wy + g.amp * 1.6, vis(p, .32, .62)], g.m ? scr('fast', W * .04, H * .76 + 32, vis(p, .36, .62)) : ['fast', g.x(.3), g.wy + g.amp * 1.6 + 34, vis(p, .36, .62)],
    ...(g.m ? [['spd', g.x(0), H * .71, vis(p, .86, 1.1)], ['ttft', g.x(0), H * .77, vis(p, .88, 1.1)], ['dur', g.x(0), H * .83, vis(p, .9, 1.1)], ['cell', g.x(1), g.ay + H * .03, vis(p, .8, .95), 'r']] : [['spd', g.x(0), g.ay - H * .1, vis(p, .86, 1.1)], ['dur', g.x(.5), g.ay - H * .1, vis(p, .9, 1.1), 'c'], ['ttft', g.x(1), g.ay - H * .1, vis(p, .88, 1.1), 'r'], ['cell', g.x(.3), g.ay + H * .03, vis(p, .8, .95)]]), scr('b_snd', W * .04, H - 30, vis(p, .04, .995))]; },
  inEls(e) { const g = g1065(e), o = []; for (let i = 0; i < 24; i++) o.push({ x: g.x((i + .5) / 24), y: g.ay - e.H * .012, w: Math.max(2, e.W * .002), h: e.H * .024, k: 'ink' }); return o; },
  outEls(e) { const g = g1065(e), o = []; for (let i = 0; i < 4; i++) { const b = g.box(i); o.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, w: b.w, h: b.h, k: 'ink', o: 1 }); } return o; },
});

/* ---------- 107.3 「송신 출력」 ---------- */
function g1073(e) { const W = e.W, H = e.H, m = e.mobile, u = Math.min(W, H), sx = W * (m ? .08 : .12), pw = W * (m ? .3 : .22), base = H * .9, t = H * .66 / 1000, mx = W * (m ? .68 : .68), my = H * (m ? .4 : .5), mr = Math.min(W * (m ? .27 : .2), H * .32); return { W, H, m, u, sx, pw, base, t, mx, my, mr, a0: PI * .75, lim: 128000 / 1000000 * 1.5 * PI }; }
ACT.page = (b, sc) => { sc.st.extra = (sc.st.extra || 0) + 1; sc.st.exT = E.t; E.animUntil = E.t + .6; dyn('extra', sc.st.extra); };
def('s1073', {
  bg: 'cream', rest: 107.18, dial: () => 107.18, th: [[.75, 6, 'lock']],
  cam(p, e) { const g = g1073(e), W = e.W, H = e.H; return camAt([[0, 6, (g.sx + g.pw * .6) / W, (g.base - H * .03) / H], [.08, 6, (g.sx + g.pw * .6) / W, (g.base - H * .03) / H], [.25, 2.2, (g.sx + g.pw * .8) / W, (g.base - H * .16) / H], [.4, 1.2, .46, .56], [.47, Z.R4, g.mx / W, g.my / H], [.56, Z.R4, g.mx / W, g.my / H], [.66, 1, .5, .5], [.9, 1, .5, .5], [1, .62, .5, .5]], p, W, H); },
  update(sc, p) { const st = sc.st, n = Math.floor(1000 * seg(p, .04, .75) + .001); if (st.n !== n) { st.n = n; dyn('pages', n.toLocaleString('en-US')); } const cam = camOf(sc, p), z = '×' + (cam.z >= 10 ? cam.z.toFixed(0) : cam.z.toFixed(1)); if (st.z !== z) { st.z = z; dyn('zoom', z); } },
  mid(c, p, e) { const g = g1073(e), W = e.W, H = e.H, px = e.px, st = e.st, n = 1000 * seg(p, .04, .75), kk = e.kick('s1073lock'), big = e.z > 6;
    c.strokeStyle = col('ink', .07); c.lineWidth = px; grain(c, 0, 0, W, H, 90, 16, W * .012, .2, 1.6);
    // 원고 대: 쪽 한 장 = 1,000토큰
    c.strokeStyle = col('ink'); c.lineWidth = 2 * px; ln(c, g.sx - W * .02, g.base, g.sx + g.pw + W * .02, g.base); ln(c, g.sx - W * .012, g.base, g.sx - W * .012, g.base - 1000 * g.t - H * .03);
    const hh = n * g.t; c.fillStyle = col('glass'); c.fillRect(g.sx, g.base - hh, g.pw, hh); c.strokeStyle = col('ink'); c.lineWidth = 1.2 * px; c.strokeRect(g.sx, g.base - hh, g.pw, hh);
    if (g.t * e.z > 2.5) { c.strokeStyle = col('ink', .55); c.lineWidth = px * .8; c.beginPath(); for (let i = 1; i < n; i++) { const y = g.base - i * g.t; c.moveTo(g.sx, y); c.lineTo(g.sx + g.pw, y); } c.stroke(); }
    else { c.strokeStyle = col('ink', .5); c.lineWidth = px; c.beginPath(); for (let i = 100; i < n; i += 100) { const y = g.base - i * g.t; c.moveTo(g.sx, y); c.lineTo(g.sx + g.pw, y); } c.stroke(); c.fillStyle = col('ink', .1); c.fillRect(g.sx, g.base - hh, g.pw, hh); }
    c.strokeStyle = col('ink', .6); c.lineWidth = px; c.beginPath(); for (let i = 0; i <= 10; i++) { const y = g.base - i * 100 * g.t; c.moveTo(g.sx - W * .012, y); c.lineTo(g.sx - W * .024, y); } c.stroke(); if (e.z < 3) for (let i = 0; i <= 10; i += 5) T(c, i * 100 + '장', g.sx - W * .03, g.base - i * 100 * g.t, Math.max(10, H * .018), { f: FM, a: 'right', b: 'middle', c: col('ink', .68) });
    // 한계 높이(1회 송출 한도): 128장
    c.strokeStyle = col('red'); c.lineWidth = 1.5 * px; c.setLineDash([5 * px, 4 * px]); ln(c, g.sx - W * .012, g.base - 128 * g.t, g.sx + g.pw + W * .03, g.base - 128 * g.t); c.setLineDash([]);
    // 기준물: 곁의 쪽 한 장
    c.fillStyle = col('glass'); c.fillRect(g.sx + g.pw + W * .02, g.base - g.t, g.pw * .5, g.t); c.strokeStyle = col('red'); c.lineWidth = px; c.strokeRect(g.sx + g.pw + W * .02, g.base - g.t, g.pw * .5, g.t);
    // 앞 주파수 제원(11번 칸): 옅은 연필 윤곽
    const pa = ss(.8, .86, p); if (pa > 0) { c.globalAlpha = pa; c.strokeStyle = col('ink', .5); c.setLineDash([3 * px, 4 * px]); c.strokeRect(g.sx - W * .005, g.base - 1000 * g.t - H * .004, g.pw + W * .01, 1000 * g.t + H * .004); c.setLineDash([]); c.globalAlpha = 1; }
    // 더 건 원고: 대가 차면 맨 아래 쪽이 밀려 흐려진다
    if (st.extra && p >= .75) { const tt = clamp((E.t - (st.exT || 0)) / .5); c.globalAlpha = 1 - tt; c.fillStyle = col('glass'); c.fillRect(g.sx - tt * g.pw * .8, g.base - g.t * 6, g.pw, g.t * 6); c.strokeStyle = col('ink'); c.strokeRect(g.sx - tt * g.pw * .8, g.base - g.t * 6, g.pw, g.t * 6); c.globalAlpha = 1; c.fillStyle = col('red', .8); c.fillRect(g.sx, g.base - 1000 * g.t - g.t * 6 * (1 - tt) - g.t * 2, g.pw, g.t * 4); }
    // 둥근 출력계: 눈금 전체 270° = 원고 대의 길이
    const a0 = g.a0, sweep = 1.5 * PI, R = g.mr; c.fillStyle = col('glass'); circ(c, g.mx, g.my, R * 1.12); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.stroke(); c.lineWidth = 1.4 * px; c.beginPath(); c.arc(g.mx, g.my, R, a0, a0 + sweep); c.stroke();
    c.beginPath(); for (let k = 0; k <= 100; k++) { const a = a0 + sweep * k / 100, r0 = R * (k % 25 === 0 ? .86 : k % 5 === 0 ? .92 : .96); if (k % 5 && !big) continue; c.moveTo(g.mx + Math.cos(a) * r0, g.my + Math.sin(a) * r0); c.lineTo(g.mx + Math.cos(a) * R, g.my + Math.sin(a) * R); } c.stroke();
    ['0', '25만', '50만', '75만', '100만'].forEach((s, k) => { const a = a0 + sweep * k / 4; T(c, s, g.mx + Math.cos(a) * R * .72, g.my + Math.sin(a) * R * .72, R * .09, { f: FM, a: 'center', b: 'middle', c: col('ink', .68) }); });
    const al = a0 + g.lim; c.strokeStyle = col('red'); c.lineWidth = Math.max(2 * px, R * .012); ln(c, g.mx + Math.cos(al) * R * .78, g.my + Math.sin(al) * R * .78, g.mx + Math.cos(al) * R * 1.06, g.my + Math.sin(al) * R * 1.06);
    const rise = eio(seg(p, .22, .75)), an = a0 + g.lim * rise * (p >= .75 ? settle(kk, .09) : 1); c.strokeStyle = col('ink'); c.lineWidth = Math.max(2 * px, R * .016); c.lineCap = 'round'; ln(c, g.mx - Math.cos(an) * R * .12, g.my - Math.sin(an) * R * .12, g.mx + Math.cos(an) * R * .9, g.my + Math.sin(an) * R * .9); c.lineCap = 'butt';
    // 축 나사
    c.fillStyle = col('ink'); circ(c, g.mx, g.my, R * .06); c.fill(); c.strokeStyle = col('cream'); c.lineWidth = R * .012; ln(c, g.mx - R * .04, g.my - R * .012, g.mx + R * .04, g.my + R * .012); if (big) { c.strokeStyle = col('cream', .4); c.lineWidth = R * .002; for (let k = 1; k < 5; k++) { circ(c, g.mx, g.my, R * .012 * k); c.stroke(); } c.strokeStyle = col('ink', .3); hatch(c, g.mx - R * .12, g.my - R * .12, R * .24, R * .24, R * .008, 1); } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '1,000,000', .7, .77, .86, .9, { mat: 'strip', y: .34 }); },
  labels(p, e) { const g = g1073(e), W = e.W, H = e.H, n = 1000 * seg(p, .04, .75), al = g.a0 + g.lim, st = e.st; return [scr('zoom', W * .04, H * .06, vis(p, .01, .995)), ['pg', g.sx + g.pw + W * .02 + g.pw * .5, g.base - g.t * .5, vis(p, .02, .36)], ['stack', g.sx + g.pw, g.base - n * g.t, vis(p, .06, .995)],
    ['ctx', g.sx, g.base - 1000 * g.t - H * .05, vis(p, .74, .995)], ['out', g.mx + Math.cos(al) * g.mr * 1.1, g.my + Math.sin(al) * g.mr * 1.1 - H * .03, vis(p, .6, .995), 'r'], scr('ang', W * .96, H * .06, vis(p, .76, .995), 'r'), scr('ratio', W * .96, H * .06 + 34, vis(p, .79, .995), 'r'), scr('prev', W * .96, H * .06 + 68, vis(p, .84, .995), 'r'),
    scr('extra', W * .04, H - 76, st.extra ? vis(p, .7, .995) : 0), scr('b_pg', W * .04, H - 30, vis(p, .74, .995))]; },
  inEls(e) { const g = g1073(e), o = []; for (let i = 0; i < 24; i++) o.push({ x: g.sx + g.pw / 2, y: g.base - (i + .5) * g.t * 4, w: g.pw, h: Math.max(2, g.t * 3), k: 'ink', o: 1 }); return o; },
  outEls(e) { return this.inEls(e); },
});

/* ---------- 마감 「클로징 멘트」 (흐름) ---------- */
function gcl(e) { const W = e.W, H = e.H, R = Math.min(W * .46, H * .62); return { W, H, R, cx: W / 2, cy: H * .8, ang: v => PI + v / 16 * PI }; }
def('closing', {
  bg: 'cream', th: [[.12, 5, 'lock']],
  cam(p, e) { const g = gcl(e), n = E.found.size, a = g.ang(n * (1 - ss(.55, .95, p))), tx = g.cx + Math.cos(a) * g.R * .9, ty = g.cy + Math.sin(a) * g.R * .9; return camAt([[0, 1, .5, .5], [.34, 1, .5, .5], [.48, 5, tx / e.W, ty / e.H], [.56, 5, tx / e.W, ty / e.H], [.78, 1, .5, .5], [1, .4, .5, .6]], p, e.W, e.H); },
  mid(c, p, e) { const g = gcl(e), W = e.W, H = e.H, px = e.px, n = E.found.size, kk = e.kick('closinglock'), v = n * (1 - ss(.55, .95, p)) * (p >= .12 && p < .5 ? settle(kk, .1) : 1), a = g.ang(v);
    c.strokeStyle = col('ink', .07); c.lineWidth = px; grain(c, -W * .5, -H * .5, W * 2, H * 2, 120, 18, W * .012, .2, 1.6);
    c.fillStyle = col('glass'); c.beginPath(); c.arc(g.cx, g.cy, g.R, PI, TAU); c.closePath(); c.fill(); c.fillStyle = col('ink', .1); c.save(); c.beginPath(); c.arc(g.cx, g.cy, g.R, PI, TAU); c.closePath(); c.clip(); dots(c, g.cx - g.R, g.cy - g.R, g.R * 2, g.R, 500, 61, Math.max(1.2 * px, g.R * .005)); c.restore();
    c.strokeStyle = col('ink', .5); c.lineWidth = px; c.beginPath(); c.arc(g.cx, g.cy, g.R * .7, PI, TAU); c.stroke(); c.beginPath(); for (let k = 0; k <= 160; k++) { const aa = g.ang(k / 10); c.moveTo(g.cx + Math.cos(aa) * g.R * .7, g.cy + Math.sin(aa) * g.R * .7); c.lineTo(g.cx + Math.cos(aa) * g.R * (k % 10 ? .715 : .74), g.cy + Math.sin(aa) * g.R * (k % 10 ? .715 : .74)); } c.stroke(); ln(c, g.cx - g.R, g.cy, g.cx + g.R, g.cy);
    c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.beginPath(); c.arc(g.cx, g.cy, g.R, PI, TAU); c.stroke(); c.lineWidth = 1.4 * px; c.beginPath(); for (let k = 0; k <= 16; k++) { const aa = g.ang(k); c.moveTo(g.cx + Math.cos(aa) * g.R * .92, g.cy + Math.sin(aa) * g.R * .92); c.lineTo(g.cx + Math.cos(aa) * g.R, g.cy + Math.sin(aa) * g.R); } c.stroke();
    for (let k = 0; k <= 16; k += e.mobile ? 4 : 2) { const aa = g.ang(k); T(c, String(k), g.cx + Math.cos(aa) * g.R * .84, g.cy + Math.sin(aa) * g.R * .84, g.R * .06, { f: FM, a: 'center', b: 'middle', c: col('ink', .68) }); }
    T(c, '오늘 찾은 방송국', g.cx, g.cy - g.R - H * .035, g.R * .08, { a: 'center', f: FJ });
    c.strokeStyle = col('red'); c.lineWidth = Math.max(2.5 * px, g.R * .012); c.lineCap = 'round'; ln(c, g.cx, g.cy, g.cx + Math.cos(a) * g.R * .9, g.cy + Math.sin(a) * g.R * .9); c.lineCap = 'butt'; c.fillStyle = col('ink'); circ(c, g.cx, g.cy, g.R * .04); c.fill(); },
  near(c, p, e) { cabinet(c, e); },
  labels(p, e) { const W = e.W, H = e.H, v = vis(p, .14, .9); return [scr('found', W * .5, H * .86, v, 'c'), scr('cards', W * .06, H * .12, v), scr('frames', W * .06, H * .12 + 34, v), scr('bands', W * .94, H * .12, v, 'r'), scr('fonts', W * .5, H * .94, vis(p, .2, .9), 'c')]; },
});

/* ---------- 마감 「정파(停波)」 ---------- */
function gso(e, p) { const W = e.W, H = e.H, m = e.mobile, k = ss(.78, .86, p), Lw = lerp(W * (m ? 5 : 3), W, k), X = f => (f - 87.5) / 20.5 * Lw, cy = H * .5, r0 = Math.min(H * .07, W * .05), r = lerp(m ? Math.min(H * .07, W * .085) : r0, r0 * .5, k); return { W, H, Lw, X, cy, r }; } // 좁은 화면은 판을 더 길게 펴서 동그라미가 서로 닿지 않게 한다
function strokes(e, p) { const g = gso(e, p), out = []; let L = 0, T = 0, px0 = g.X(87.5); for (const id of E.order) { const s = BY[id], x = g.X(s.freq), cl = TAU * g.r * 1.04, nl = s.name.length * g.r * .9, tr = Math.abs(x - px0), nw = s.name.length * g.r * .5, row = STN.indexOf(s) % 2; out.push({ id, x, name: s.name, freq: s.freq, tr, nw, nx0: x - nw / 2, ny: g.cy + g.r * (2.1 + row * .8), c0: L, c1: L + cl, n0: L + cl, n1: L + cl + nl }); L += cl + nl; T += tr; px0 = x; }
  const endX = g.X(E.order.length ? BY[E.order[E.order.length - 1]].freq : 107.18), tail = E.order.length ? 0 : Math.abs(endX - px0); return { list: out, L, T: T + tail, g, tail, endX }; }
def('signoff', {
  cond: ['m1', 'left'], bg: 'cream', th: [[.775, 4, 'lock']],
  dial() { return E.order.length ? BY[E.order[E.order.length - 1]].freq : 107.18; },
  // 연필 끝의 길: 자리에서 자리로는 종이에서 뗀 채 건너가고(자국 없음), 획은 찾은 순서대로 이어 그린다. 못 찾았으면 빈 눈금 위를 붉은 바늘 앞까지 훑는다
  tip(e, p) { const S = strokes(e, p), g = S.g, u = seg(p, .18, .66), tau = S.L > 0 ? .28 : 1; let t0 = 0, q = 0, px = g.X(87.5), py = g.cy;
    const hop = (x1, y1, d) => { const k = clamp((u - t0) / Math.max(1e-6, d)), kk = eio(k); return { x: lerp(px, x1, kk), y: lerp(py, y1, kk) - g.r * .5 * Math.sin(k * PI), S, q, hover: 1 }; };
    for (const s of S.list) { const dT = tau * s.tr / S.T, dC = (1 - tau) * (s.c1 - s.c0) / S.L, dN = (1 - tau) * (s.n1 - s.n0) / S.L, y0 = g.cy - g.r * .92;
      if (u < t0 + dT) return hop(s.x, y0, dT); t0 += dT;
      if (u < t0 + dC) { const k = (u - t0) / dC, a = -PI / 2 + k * TAU; return { x: s.x + Math.cos(a) * g.r, y: g.cy + Math.sin(a) * g.r * .92, S, q: s.c0 + k * (s.c1 - s.c0), hover: 0 }; } t0 += dC;
      if (u < t0 + dN) { const k = (u - t0) / dN; return { x: s.nx0 + k * s.nw, y: s.ny - g.r * .15, S, q: s.n0 + k * (s.n1 - s.n0), hover: 0 }; } t0 += dN; q = s.n1; px = s.nx0 + s.nw; py = s.ny - g.r * .15; }
    if (S.tail > 0) { if (u < 1) return hop(S.endX, g.cy, tau * S.tail / S.T); px = S.endX; py = g.cy; }
    return { x: px, y: py, S, q, hover: S.L > 0 ? 0 : 1 }; },
  cam(p, e) { const t = this.tip(e, p), W = e.W, H = e.H, x = t.x / W, y = t.y / H;
    return camAt([[0, 1, .5, .5], [.16, 1, .5, .5], [.2, 2.1, x, .54], [.3, 2.1, x, .54], [.34, Z.R4, x, y], [.38, Z.R4, x, y], [.42, 2.1, x, .54], [.66, 2.1, x, .54], [.78, 1, x, .5], [.86, 1, .5, .5], [.9, 1, .5, .5], [1, Z.R0, .5, .78]], p, W, H); },
  update(sc, p) { setEnv(sc, p, 1); const t = this.tip(env, p), S = t.S, q = t.q; let done = 0; for (const s of S.list) if (q >= s.c1) done++; const st = sc.st; if (st.done != null && done > st.done && !E.flow) { E.shake = { t: 0, px: 4 }; E.animUntil = E.t + .7; } st.done = done;
    const L0 = strokes(env, 0).L; if (st.L !== L0) { st.L = L0; dyn('penlen', Math.round(L0).toLocaleString('en-US')); dyn('penw', (L0 / E.W).toFixed(1)); } },
  mid(c, p, e) { const W = e.W, H = e.H, px = e.px, t = this.tip(e, p), S = t.S, g = S.g, big = e.z > 6, rise = eout(seg(p, .08, .18));
    // 시험 신호: 소리 없이 사인파 파형으로만
    const sa = 1 - ss(.1, .18, p); if (sa > 0) { c.strokeStyle = col('ink', sa); c.lineWidth = 2 * px; c.beginPath(); for (let x = 0; x <= W; x += 4) c.lineTo(x, lerp(H * .5, H * .96, seg(p, .08, .18)) + Math.sin(x / W * 22) * H * .12 * (1 - seg(p, .08, .18))); c.stroke(); }
    if (rise <= 0) return; c.save(); c.translate(0, (1 - rise) * H * 1.1);
    c.fillStyle = col('glass'); c.fillRect(-W, H * .08, g.Lw + W * 2, H * .84); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; ln(c, -W, H * .08, g.Lw + W, H * .08); ln(c, -W, H * .92, g.Lw + W, H * .92);
    c.strokeStyle = col('ink', .08); c.lineWidth = px; grain(c, t.x - W, H * .08, W * 2, H * .84, big ? 2600 : 200, 44, W * .01, .2, 2);
    const gl = ss(.86, .95, p); if (gl > 0) { const kc = kelvin(tubeT()); c.fillStyle = rgb(kc, .13 * gl); for (let i = 0; i < 3; i++) { const x = W * (.25 + i * .25); circ(c, x, H * .66, H * .26); c.fill(); circ(c, x, H * .66, H * .15); c.fill(); } }
    // 판의 인쇄: 밴드 이름과 경계, 아래 가장자리의 잔눈금, 종이 티
    c.fillStyle = col('ink', .12); dots(c, -W * .2, H * .1, g.Lw + W * .4, H * .8, 1500, 77, Math.max(1.2 * px, H * .0035));
    for (const b of D.BANDS) { const x = g.X(b.lo); c.strokeStyle = col('ink', .3); c.lineWidth = px; ln(c, x, H * .1, x, H * .9); T(c, b.name, x + g.r * .5, H * .22, Math.max(12, g.r * .9), { f: FJ, c: col('ink', .2) }); }
    c.strokeStyle = col('ink', .45); c.lineWidth = px; c.beginPath(); for (let f = 875; f <= 1080; f += (g.Lw > W * 1.5 ? 1 : 5)) { const x = g.X(f / 10); c.moveTo(x, H * .715); c.lineTo(x, H * (f % 10 === 0 ? .69 : .703)); } c.stroke(); ln(c, g.X(87.5), H * .715, g.X(108), H * .715);
    // 세 밴드를 이은 긴 눈금판
    const by = g.cy - g.r * 1.9; c.strokeStyle = col('ink', .8); c.lineWidth = 1.2 * px; ln(c, g.X(87.5), by, g.X(108), by); c.beginPath(); const stp = g.Lw > W * 1.5 ? 1 : 5; for (let f = 875; f <= 1080; f += stp) { const x = g.X(f / 10); c.moveTo(x, by); c.lineTo(x, by - H * (f % 10 === 0 ? .03 : f % 5 === 0 ? .02 : .01)); } c.stroke();
    for (let f = 88; f <= 108; f += g.Lw > W * 1.5 ? 1 : 4) T(c, String(f), g.X(f), by - H * .045, Math.max(9, H * .018), { f: FM, a: 'center', c: col('ink', .68) });
    for (const s of STN) { const x = g.X(s.freq); c.fillStyle = col('ink'); c.beginPath(); c.moveTo(x - H * .008, by); c.lineTo(x + H * .008, by); c.lineTo(x, by + H * .014); c.fill(); }
    // 찾은 자리마다 연필 동그라미(찾은 순서대로)와 이름
    for (const s of S.list) { if (t.q <= s.c0) break; pencil(c, circlePts(s.x, g.cy, g.r, s.freq * 10 | 0), clamp((t.q - s.c0) / (s.c1 - s.c0)), Math.max(1.6 * px, g.r * .05), .62);
      const nt = clamp((t.q - s.n0) / Math.max(1, s.n1 - s.n0)); if (nt > 0) { const fs = g.r * .5; c.save(); c.beginPath(); c.rect(s.nx0 - fs * .2, s.ny - fs * 1.1, (s.nw + fs * .4) * nt, fs * 1.6); c.clip(); T(c, s.name, s.x, s.ny, fs, { f: FJ, a: 'center', c: col('ink', .66) }); c.restore(); } }
    // 붉은 바늘: 마지막으로 찾은 자리
    if (E.order.length) { const nx = g.X(BY[E.order[E.order.length - 1]].freq); c.strokeStyle = col('red'); c.lineWidth = 2.5 * px; ln(c, nx, H * .1, nx, H * .9); }
    if (big) { c.fillStyle = col('ink', .5); dots(c, t.x - W * .03, t.y - H * .03, W * .06, H * .06, 260, 91, W * .0004); }
    c.restore(); },
  near(c, p, e) { const W = e.W, H = e.H; if (p <= .18 || p >= .86) cabinet(c, e); if (p < .18 || p > .78) return; const t = this.tip(e, p), cam = e.cam, x = t.x + .6 * (cam.x - W / 2), y = t.y + .6 * (cam.y - H / 2), L = Math.min(W, H) * .5 / Math.max(1, e.z * .12), w = L * .09, big = e.z > 6;
    c.save(); c.translate(x, y); c.rotate(-.62); c.fillStyle = col('ink'); c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .18, -w * .6); c.lineTo(-w * .18, -w * .6); c.fill(); // 흑연심
    c.fillStyle = col('cream'); c.beginPath(); c.moveTo(w * .18, -w * .6); c.lineTo(w * .5, -w * 2); c.lineTo(-w * .5, -w * 2); c.lineTo(-w * .18, -w * .6); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = Math.max(1, w * .03); c.stroke();
    if (big) { c.strokeStyle = col('wal', .5); c.lineWidth = w * .012; for (let k = -4; k <= 4; k++) ln(c, k * w * .035, -w * .62, k * w * .1, -w * 1.98); c.strokeStyle = col('cream', .25); for (let k = 0; k < 12; k++) ln(c, (hash(k, 1) - .5) * w * .3, -w * hash(k, 2) * .55, (hash(k, 3) - .5) * w * .3, -w * hash(k, 4) * .55); }
    c.fillStyle = col('wal'); c.fillRect(-w * .5, -L, w, L - w * 2); c.strokeStyle = col('ink'); c.strokeRect(-w * .5, -L, w, L - w * 2); c.strokeStyle = col('ink', .4); ln(c, -w * .17, -L, -w * .17, -w * 2); ln(c, w * .17, -L, w * .17, -w * 2); c.restore(); },
  hud(c, p, e) { const W = e.W, H = e.H, n = E.found.size, q2 = seg(p, .66, .775), R = D.RESEARCH; // 여백에 적는 오늘 밤의 수치(연필 숫자)
    if (q2 > 0 && p < .9) { const lines = ['찾은 방송국 ' + n + '/16', '확인증 ' + R.adopted + '장', '제원표 확인 ' + R.slots.confirmed + '칸 · 빈 ' + R.slots.empty + '칸'], fs = clampV(W * .034, 15, 30), a = 1 - ss(.86, .9, p); lines.forEach((ln2, i) => { const t = clamp(q2 * 3 - i), tw = ln2.length * fs; if (t <= 0) return; c.save(); c.globalAlpha = a; c.beginPath(); c.rect(W * .06, H * .74 + i * fs * 1.5 - fs, tw * t, fs * 1.5); c.clip(); T(c, ln2, W * .06, H * .74 + i * fs * 1.5, fs, { f: FJ, c: col('ink', .66) }); c.restore(); }); }
    gnum(c, p, e, n + '/16', .7, .775, .84, .88, { mat: 'hatch', y: .34 }); },
  labels(p, e) { const W = e.W, H = e.H, all = E.found.size >= 16; return [scr('m1', W * .5, H * .1, all ? vis(p, .02, .2) : 0, 'c'), scr('left', W * .5, H * .1, all ? 0 : vis(p, .02, .2), 'c'), scr('n', W * .96, H * .06, vis(p, .7, .995), 'r'), scr('rec1', W * .96, H * .06 + 34, vis(p, .73, .995), 'r'), scr('rec2', W * .96, H * .06 + 68, vis(p, .76, .995), 'r'),
    scr('len', W * .96, H * .9 - 60, vis(p, .8, .995), 'r'), scr('lenw', W * .96, H * .9 - 28, vis(p, .82, .995), 'r')]; },
});

/* ---------- 마감 「확인증 철」 (흐름, DOM) ---------- */
def('ledger', { bg: 'cream',
  init(sc) { sc.cards = $$('.card', sc.el); sc.fz = $$('.fz', sc.el).map((el, i, a) => ({ el, src: el.nextElementSibling, th: .5 + .44 * i / a.length, on: null, k: -1, v: null })); },
  update(sc, p) { // 송출 기록의 숫자는 잡음 칸에서 제자리 글자로 굳는다(중간값 없음)
    const ph = Math.floor(E.ph * .5); for (const f of sc.fz) { const v = f.src.textContent, on = E.flow || p >= f.th; if (on) { if (f.on !== true || f.v !== v) { f.el.textContent = v; f.el.classList.remove('nz'); f.on = true; f.v = v; } } else if (f.on !== false || f.k !== ph) { let s = ''; for (let i = 0; i < Math.max(1, v.length); i++) s += nza(i + Math.round(f.th * 100), E.ph); f.el.textContent = s; f.el.classList.add('nz'); f.on = false; f.k = ph; } }
    const n = E.flow ? sc.cards.length : Math.floor(sc.cards.length * clamp(p * 1.04) + .001); if (sc.hk === n) return; sc.hk = n; sc.cards.forEach((el, i) => el.classList.toggle('hk', i < n)); },
});

/* ---------- 원경의 원고 격자: 제 원경을 그리지 않는 장에 공통으로 ---------- */
for (const id of ['s893', 's905', 's929', 's941', 's965', 's1041', 's1053', 's1073', 'closing', 'signoff']) if (DEF[id] && !DEF[id].far) DEF[id].far = farGrid;
