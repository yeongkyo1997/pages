/* ===== scenes-b: 91.7 · 92.9 · 94.1 · 95.3 · 96.5 · 혼신 ===== */

/* ---------- 91.7 「여러 언어 방송」 (수치 절정) ---------- */
function g917(e) { const W = e.W, H = e.H, n = D.MMLU_LANGS, x0 = W * .06, dx = W * .88 / (n - 1), by = H * .88, fh = H * .4; return { W, H, n, x0, dx, by, fh, bw: dx * .62, xi: i => x0 + i * dx, ko: 9, yo: 14 }; }
const fc917 = k => 91.3 + .1 * k;
const SPK = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', sw: 'sw-KE', yo: 'yo-NG' };
ACT.speak = (b, sc) => { try { const ch = D.CHANNELS[sc.st.ch || 0], u = new SpeechSynthesisUtterance(ch.line); u.lang = SPK[ch.lang] || ch.lang; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (er) { } };
def('s917', {
  rest: 92.12, th: [[.33, 8, 'lock'], [.52, 4, 'b0'], [.6, 4, 'bk'], [.64, 4, 'bl']],
  init(sc) { if (!('speechSynthesis' in window)) { const b = sc.labs.b_say; if (b) { b.el.hidden = true; delete sc.labs.b_say; } } },
  dial(p) { const q = clamp(p, 0, .99999) * 9, k = Math.floor(q), u = q - k; let f = fc917(k) + .02; if (u > .85 && k < 8) f += .1 * ss(.85, 1.15, u); if (u < .15 && k > 0) f -= .1 * (1 - ss(-.15, .15, u)); return f; },
  tune(f, p, sc) { let b = 0, sb = 0; const ss2 = []; for (let k = 0; k < 9; k++) { const s = gauss(f, fc917(k), .03); ss2.push(s); if (s > sb) { sb = s; b = k; } } sc.st.ss = ss2; if (sc.st.ch !== b) { sc.st.ch = b; const el = $('[data-dyn="chname"]', sc.el); if (el) { el.textContent = D.CHANNELS[b].name; el.lang = D.CHANNELS[b].lang; } }
    return { s: sb * (D.CHANNELS[b].weak ? .84 : 1), raw: sb }; },
  cam(p, e) { const g = g917(e), W = e.W, H = e.H, by = g.by / H, mid = (g.by - g.fh * .42) / H, x0 = g.x0 / W, xk = g.xi(g.ko) / W, top = (g.by - g.fh * .996) / H;
    if (p > .52 && p < .64) return { z: 1.8, x: lerp(g.xi(2), g.xi(12), seg(p, .52, .64)), y: mid * H };
    return camAt([[0, 1, .5, .5], [.1, 1, .5, .5], [.15, Z.R2, x0 + .07, by - .03], [.2, Z.R2, x0 + .07, by - .03], [.32, 1.3, .36, .6], [.36, 1, .5, .5], [.42, 1, .5, .5], [.47, 1.8, g.xi(2) / W, mid], [.52, 1.8, g.xi(2) / W, mid], [.64, 1.8, g.xi(12) / W, mid], [.69, 24, xk, top], [.74, 24, xk, top], [.8, 1, .5, .5], [.86, 1, .5, .5], [1, .62, .5, .52]], p, W, H); },
  far(c, p, e) { const st = e.st, W = e.W, H = e.H; if (st.gw !== W || st.tier !== e.tier) { const d = gridDims(false), g = mkGrid(d[0], d[1], 917), w = Math.min(d[0] - 6, e.mobile ? 24 : 36), c0 = ((d[0] - w) / 2) | 0, r0 = Math.round(d[1] * .14); st.g = g; st.gw = W; st.tier = e.tier; st.w = w; st.c0 = c0; st.r0 = r0;
      st.L = D.CHANNELS.map(ch => graphemes(ch.line, ch.lang)); st.rows = Math.ceil(Math.max.apply(null, st.L.map(l => l.length)) / w); }
    const g = st.g, sv = st.ss || [1], b = st.ch || 0; let b2 = b === 0 ? 1 : b - 1; if (b < 8 && (sv[b + 1] || 0) > (sv[b2] || 0)) b2 = b + 1; const s1 = sv[b] || 0, s2 = sv[b2] || 0, wA = s1 / Math.max(1e-6, s1 + s2);
    g.cells.clear(); const tot = st.w * st.rows; for (let j = 0; j < tot; j++) { const idx = (st.r0 + ((j / st.w) | 0)) * g.cols + st.c0 + j % st.w, k = wA > hash(j, 5) * .9 + .05 ? b : b2, ch = st.L[k][j]; if (!ch || ch === ' ') continue; const weak = D.CHANNELS[k].weak, s = (k === b ? s1 : s2) * (weak ? .84 : 1) * (weak && hash(j, 8) > .82 ? 0 : 1); g.cells.set(idx, { ch, lang: D.CHANNELS[k].lang, k: 0, sv: e.flow ? (weak && hash(j, 8) > .82 ? 0 : 1) : Math.max(s, .0) }); }
    gridDraw(c, g, 0, 0, W, H, (i, q, r, cell) => cell.sv, e.ph, { a: 1 - .75 * ss(.42, .47, p) * (1 - ss(.74, .8, p)) }); },
  mid(c, p, e) { const g = g917(e), W = e.W, H = e.H, px = e.px, n15 = D.LANGS.length, a0 = ss(.08, .12, p); if (a0 <= 0) return;
    c.globalAlpha = a0; c.fillStyle = col('cream', .93); c.fillRect(-W, g.by - g.fh - H * .05, W * 3, H); c.globalAlpha = 1;
    c.strokeStyle = col('ink'); c.lineWidth = 1.4 * px; ln(c, -W, g.by, W * 2, g.by);
    const nT = p < .1 ? 0 : Math.min(n15, 1 + Math.floor(14 * seg(p, .2, .32) + .001)), nU = Math.floor((g.n - n15) * seg(p, .74, .86) + .001), big = e.z > 2.6;
    // 채널 눈금: 눈금 하나 = 언어 하나
    for (let i = 0; i < nT + nU && i < g.n; i++) { if (i >= nT && i < n15) continue; const x = g.xi(i), named = i < n15; c.strokeStyle = col('ink', named ? 1 : .55); c.lineWidth = (named ? 2 : 1.2) * px * (e.z > 2 ? 1.4 : 1); ln(c, x, g.by, x, g.by + H * (named ? .03 : .018));
      if (named && (e.z > 1.6 || !e.mobile)) T(c, D.LANGS[i].code, x, g.by + H * .048, Math.min(g.dx * .52, H * .02), { f: FM, a: 'center', c: col('ink', .8) }); }
    // 0과 만점
    const sa = ss(.42, .46, p); if (sa > 0) { c.globalAlpha = sa; c.strokeStyle = col('ink', .6); c.lineWidth = px; c.setLineDash([6 * px, 5 * px]); ln(c, g.x0 - g.dx, g.by - g.fh, g.xi(g.n - 1) + g.dx, g.by - g.fh); c.setLineDash([]); c.globalAlpha = 1; }
    // 막대: 25번 칸의 측정 성적만
    for (let i = 0; i < n15; i++) { const t0 = i === 0 ? .46 : .52 + (i - 1) * .0082, t = eout(seg(p, t0, t0 + (i === 0 ? .05 : .014))); if (t <= 0) continue; const kk = i === 0 ? e.kick('s917b0') : i === g.ko ? e.kick('s917bk') : i === 14 ? e.kick('s917bl') : null;
      const hgt = g.fh * D.LANGS[i].score / 100 * t * (t >= 1 ? settle(kk, .09) : 1), x = g.xi(i) - g.bw / 2; c.fillStyle = col('ink', .92); if (big) { const cells = 50, chh = g.fh / cells; c.beginPath(); for (let k = 0; k * chh < hgt; k++) { const hh = Math.min(chh, hgt - k * chh); c.rect(x, g.by - k * chh - hh, g.bw, Math.max(0, hh - (e.z > 8 ? chh * .06 : px))); } c.fill(); } else c.fillRect(x, g.by - hgt, g.bw, hgt);
      if (i === 0 && t > .9 && e.z > 1.5) T(c, '기준', g.xi(0), g.by - g.fh - H * .012, H * .016, { a: 'center', c: col('ink', .7) }); }
    // 한국어 막대 꼭대기 접사: 잔눈금
    if (e.z > 8) { const x = g.xi(g.ko); c.strokeStyle = col('ink', .55); c.lineWidth = px; for (const v of [99, 99.5, 100]) { const y = g.by - g.fh * v / 100; ln(c, x - g.bw * 1.4, y, x + g.bw * 1.4, y); T(c, String(v), x - g.bw * 1.45, y, g.fh * .0022, { f: FM, a: 'right', b: 'middle', c: col('ink', .68) }); }
      c.strokeStyle = col('ink', .12); grain(c, x - g.bw, g.by - g.fh * 1.004, g.bw * 2, g.fh * .012, 160, 7, g.bw * .08, 0, 6); }
    // 성적이 없는 채널: 빈 막대 틀
    for (let i = n15; i < n15 + nU; i++) { const x = g.xi(i) - g.bw / 2; c.strokeStyle = col('ink', .5); c.lineWidth = px; c.setLineDash([3 * px, 3 * px]); c.strokeRect(x, g.by - g.fh, g.bw, g.fh); c.setLineDash([]); } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e, true); gnum(c, p, e, '15', .32, .38, .41, .44, { mat: 'bar', y: .4 }); },
  labels(p, e) { const g = g917(e), W = e.W, H = e.H, st = e.st, weak = D.CHANNELS[st.ch || 0].weak, gridOn = p < .44 || p > .76;
    return [scr('ch', W * .04, H * .06, gridOn ? vis(p, .02, .995) : 0), scr('weak', W * .5, H * .42, weak && gridOn ? 1 : 0, 'c'), ['tick', g.xi(0), g.by - H * .04, vis(p, .13, .3)],
      scr('n27', W * .5, H * .66, vis(p, .34, .46), 'c'), scr('cond', W * .04, H * .05, vis(p, .46, .72)), ['s100', g.xi(0) - g.dx, g.by - g.fh, vis(p, .44, .66), 'l'], ['s0', g.xi(0) - g.dx, g.by - H * .02, vis(p, .44, .52), 'l'],
      scr('n26', W * .96, H * .05, vis(p, .58, .7), 'r'), ['ko', g.xi(g.ko) + g.bw * .8, g.by - g.fh * .9965, vis(p, .66, .78)], scr('nz', W * .04, H * .8, vis(p, .66, .78)), ['yo', g.xi(g.yo) + g.bw, g.by - g.fh * .985, vis(p, .6, .655) + vis(p, .88, .995)],
      ['emp', g.xi(28), g.by - g.fh * .55, vis(p, .77, .995), 'c'], scr('n21', W * .96, H * .06, vis(p, .88, .995), 'r'),
      scr('b_say', W * .04, H - 30, gridOn ? vis(p, .03, .995) : 0), scr('b_tbl', W * .04 + (e.mobile ? 104 : 116), H - 30, vis(p, .03, .995))]; },
  outEls(e) { const g = g917(e), o = []; for (let i = 0; i < 15; i++) o.push({ x: g.xi(i), y: g.by - g.fh * D.LANGS[i].score / 100, w: g.bw, h: g.fh * .02, k: 'ink' }); return o; },
});

/* ---------- 92.9 「다이얼 눈금 오차」 ---------- */
function g929(e) { const W = e.W, H = e.H, m = e.mobile, y0 = H * .07, rh = H * .86 / 16, xs = m ? W * .4 : W * .34, aw = W * .96 - xs, cw = W * .01736, xc = xs + aw * .62; return { W, H, m, y0, rh, xs, aw, cw, xc, ry: i => y0 + i * rh + rh * .5 }; }
const DIFF929 = [3, 7, 8, 9, 14];
def('s929', {
  fga: .2, bg: 'cream', rest: 92.78, dial: () => 92.78, th: [[.5, 4, 'clip'], [.76, 4, 'lock']],
  cam(p, e) { const g = g929(e), y3 = g.ry(3) / e.H, y14 = g.ry(14) / e.H, xm = (g.xc - 2.4 * g.cw) / e.W, x14 = (g.xc + g.cw * .9) / e.W; return camAt([[0, 1, .5, .5], [.18, 1, .5, .5], [.26, Z.R2, xm, y3], [.4, Z.R2, xm, y3], [.48, Z.R4, x14, y14], [.56, Z.R4, x14, y14], [.68, 1, .5, .5], [.9, 1, .5, .5], [1, .62, .5, .5]], p, e.W, e.H); },
  update(sc, p) { const st = sc.st, side = E.f < 92.9 ? 0 : 1, k = p < .44 ? 3 : p < .62 ? 14 : DIFF929[Math.min(4, Math.floor(seg(p, .62, .98) * 5))]; if (st.side !== side || st.k !== k) { st.side = side; st.k = k; const it = D.ITEMS[k]; dyn('winside', (side ? '붉은 실 쪽 · 수신 확인: ' + it.card : '인쇄 눈금 쪽 · 청취 기억: ' + it.mem)); } },
  mid(c, p, e) { const g = g929(e), W = e.W, H = e.H, px = e.px, dr = seg(p, 0, .2), big = e.z > 6;
    c.strokeStyle = col('ink', .07); c.lineWidth = px; grain(c, 0, 0, W, H, big ? 700 : 90, 29, W * .01, .2, 1.4);
    for (let i = 0; i < 16; i++) { const it = D.ITEMS[i], y = g.ry(i), x1 = g.xs + g.aw * dr; c.strokeStyle = col('ink', .3); c.lineWidth = px; ln(c, g.xs, y - g.rh * .16, x1, y - g.rh * .16); c.strokeStyle = col('red', .35); ln(c, g.xs, y + g.rh * .18, x1, y + g.rh * .18);
      T(c, it.n + '. ' + it.name, W * .03, y, Math.min(g.rh * .34, (g.xs - W * .04) / (it.name.length + 3) * 1.05), { b: 'middle', w: 500 });
      if (dr < .7) continue; const gap = it.cmp === 'diff' ? it.gap : 0, xm = g.xc - gap * g.cw, a = seg(p, .16, .24);
      c.globalAlpha = a;
      if (it.cmp !== 'nomem') { // 인쇄 눈금(기억값)
        c.fillStyle = col('ink'); c.fillRect(xm - g.cw * .09, y - g.rh * .4, g.cw * .18, g.rh * .28); if (big && i === 14) { c.strokeStyle = col('cream', .9); c.lineWidth = px * .6; grain(c, xm - g.cw * .09, y - g.rh * .4, g.cw * .18, g.rh * .28, 14, 3, g.cw * .1, .4, 2); }
        T(c, it.mem, xm - g.cw * .3, y - g.rh * .27, g.rh * .2, { a: 'right', b: 'middle', c: col('ink', .7) }); }
      else { c.strokeStyle = col('ink', .5); c.lineWidth = px; c.setLineDash([2 * px, 2 * px]); c.strokeRect(g.xc - g.cw * .09, y - g.rh * .4, g.cw * .18, g.rh * .28); c.setLineDash([]); T(c, '기억 없음', g.xc - g.cw * .3, y - g.rh * .27, g.rh * .2, { a: 'right', b: 'middle', c: col('ink', .68) }); }
      // 붉은 실(카드 값)
      c.strokeStyle = col('red'); c.lineWidth = Math.max(1.5 * px, g.rh * .06); if (big && i === 14) { c.lineWidth = g.rh * .028; for (let s2 = 0; s2 < 2; s2++) { c.beginPath(); for (let t = -1; t <= 1.001; t += .02) { const xx = g.xc + (s2 ? 1 : -1) * Math.sin(t * 40) * g.cw * .03, yy = y + g.rh * .3 + t * g.rh * .16; t === -1 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.stroke(); } } else ln(c, g.xc, y + g.rh * .12, g.xc, y + g.rh * .44);
      T(c, it.card, g.xc + g.cw * .3, y + g.rh * .3, g.rh * .2, { b: 'middle', c: col('ink', .9) });
      if (it.cmp === 'diff') { c.strokeStyle = col('ink', .55); c.lineWidth = px; c.beginPath(); c.moveTo(xm, y); c.lineTo(g.xc, y); for (let k = 0; k <= Math.floor(it.gap); k++) { c.moveTo(xm + k * g.cw, y - g.rh * .05); c.lineTo(xm + k * g.cw, y + g.rh * .05); } c.stroke();
        const sl = i === 14 ? seg(p, .47, .5) : i === 3 ? seg(p, .3, .34) : seg(p, .7 + DIFF929.indexOf(i) * .012, .73 + DIFF929.indexOf(i) * .012); if (sl > 0) { const kk = i === 14 ? e.kick('s929clip') : null, sw = g.cw * 5, shh = g.rh * .5 * settle(kk, .12), sx = g.xc + g.cw * 1.2, sy = y - g.rh * .62; c.globalAlpha = a * sl; c.fillStyle = col('glass'); c.fillRect(sx, sy, sw, shh); c.strokeStyle = col('ink', .7); c.strokeRect(sx, sy, sw, shh); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.beginPath(); c.moveTo(sx + sw * .1, sy - shh * .2); c.lineTo(sx + sw * .1, sy + shh * .35); c.lineTo(sx + sw * .16, sy + shh * .35); c.lineTo(sx + sw * .16, sy - shh * .1); c.stroke(); c.globalAlpha = a; } }
      else if (it.cmp === 'label') T(c, '표기 다름', g.xc - g.cw * .3, y + g.rh * .3, g.rh * .18, { a: 'right', b: 'middle', c: col('ink', .68) });
      c.globalAlpha = 1; } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '5/16', .7, .77, .86, .9, { mat: 'hatch', y: .44 }); },
  labels(p, e) { const g = g929(e), W = e.W, H = e.H, st = e.st, k = st.k == null ? 3 : st.k, y = g.ry(k), it = D.ITEMS[k], out = [scr('m1', W * .5, H * .05, vis(p, .03, .2), 'c'), scr('b_tbl', W * .04, H - 30, vis(p, .03, .995)), scr('win', W * .96, H * .05, vis(p, .24, .995), 'r'),
      ['cell', g.xc - 2 * g.cw, g.ry(3) + g.rh * .9, vis(p, .27, .46), 'c'], scr('big', W * .96, H * .05 + 34, vis(p, .76, .995), 'r'), scr('same', W * .96, H * .05 + 66, vis(p, .8, .995), 'r'), scr('nomem', W * .96, H * .05 + 98, vis(p, .82, .995), 'r'), scr('lab', W * .96, H * .05 + 130, vis(p, .84, .995), 'r')];
    const gv = vis(p, .3, .995); out.push(['g' + (k + 1), g.xc - it.gap * g.cw / 2, y + g.rh * .75, gv, 'c']); out.push(['p' + (k + 1), g.xc + g.cw * 1.3, y - g.rh * .9, p < .44 ? vis(p, .34, .44) : p < .62 ? vis(p, .5, .62) : gv]); return out; },
  inEls(e) { const g = g929(e), o = []; for (let i = 0; i < 16; i++) o.push({ x: g.xs + g.aw * .06, y: g.ry(i) - g.rh * .16, w: g.aw * .1, h: g.rh * .06, k: 'ink' }); return o; },
  outEls(e) { const g = g929(e); return DIFF929.map(i => ({ x: g.xc + g.cw * 3.7, y: g.ry(i) - g.rh * .37, w: g.cw * 5, h: g.rh * .5, k: 'ink', o: 1 })); },
});

/* ---------- 94.1 「청취자 사연함」 ---------- */
const IN941 = [['글', 'open'], ['사진', 'open'], ['녹음', 'shut'], ['영상', 'shut'], ['첨부 파일', 'file']], OUT941 = [['글 원고', 'open'], ['그림', 'shut'], ['음성', 'shut']];
function g941(e) { const W = e.W, H = e.H, u = Math.min(W, H), bx = W * .1, by = H * .05, bw = W * .8, bh = H * .6, sw = bw * .13, sh = H * .042; return { W, H, u, bx, by, bw, bh, sw, sh, iy: by + bh * .3, oy: by + bh * .72, ix: i => bx + bw * (.14 + i * .18), ox: i => bx + bw * (.3 + i * .2), gs: Math.min(H * .2, W * .26), gx: W * .08, gy: H * .7, kx: W * .44, kw: W * .5 }; }
const PC941 = [['오늘', 2], ['meeting', 0], ['끝나고', 3], ['ちょっと', 5], ['늦을', 1], ['듯,', 6], ['c’est la vie.', 4]], PC942 = [['안냥하세요,', 0], ['낼', 4], ['비', 1], ['오면', 3], ['우산', 2], ['챙겨', 5], ['주세여.', 6]];
def('s941', {
  bg: 'cream', rest: 94.22, dial: () => 94.22, th: [[.25, 5, 'lock']],
  cam(p, e) { const g = g941(e); return camAt([[0, Z.R0, .5, .78], [.2, 1, .5, .5], [.62, 1, .5, .5], [.75, 2.6, g.ix(.5) / e.W, g.iy / e.H], [.86, 2.6, g.ix(.5) / e.W, g.iy / e.H], [1, 1.5, .5, g.oy / e.H]], p, e.W, e.H); },
  mid(c, p, e) { const g = g941(e), W = e.W, H = e.H, px = e.px, fall = seg(p, .2, .27), kk = e.kick('s941lock');
    c.fillStyle = col('wal'); rr(c, g.bx, g.by, g.bw, g.bh, g.u * .02); c.fill(); c.strokeStyle = col('ink', .28); c.lineWidth = 1.2 * px; grain(c, g.bx, g.by, g.bw, g.bh, 70, 12, g.bw * .3, 0, .04); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; rr(c, g.bx, g.by, g.bw, g.bh, g.u * .02); c.stroke();
    T(c, '사연 받는 곳', g.bx + g.bw * .04, g.iy - g.sh * 2.2, g.sh * .7, { f: FJ, c: col('cream') }); T(c, '송출하는 곳', g.bx + g.bw * .04, g.oy - g.sh * 2.2, g.sh * .7, { f: FJ, c: col('cream') });
    const slot = (x, y, name, state, isOut) => { c.fillStyle = col('ink'); rr(c, x - g.sw / 2, y - g.sh / 2, g.sw, g.sh, g.sh * .3); c.fill(); c.strokeStyle = col('cream', .9); c.lineWidth = 1.5 * px; rr(c, x - g.sw / 2 - g.sh * .2, y - g.sh * .7, g.sw + g.sh * .4, g.sh * 1.4, g.sh * .35); c.stroke();
      T(c, name, x, y + g.sh * 1.55, Math.min(g.sh * .62, g.sw / (name.length * .7)), { a: 'center', c: col('cream') });
      const open = state !== 'shut', f = open ? fall : 0; if (f < 1) { c.save(); c.translate(x, y + f * H * .5); c.rotate(f * (isOut ? -.8 : .8)); c.globalAlpha = 1 - f; for (const sgn of [-1, 1]) { c.save(); c.rotate(sgn * .22); c.fillStyle = col('cream'); c.fillRect(-g.sw * .62, -g.sh * .28, g.sw * 1.24, g.sh * .56); c.strokeStyle = col('ink'); c.lineWidth = px; c.strokeRect(-g.sw * .62, -g.sh * .28, g.sw * 1.24, g.sh * .56); c.fillStyle = col('ink'); circ(c, -g.sw * .52, 0, g.sh * .07); c.fill(); circ(c, g.sw * .52, 0, g.sh * .07); c.fill(); c.restore(); } c.restore(); c.globalAlpha = 1; }
      if (state === 'file' && f > .5) { c.strokeStyle = col('cream'); c.lineWidth = 1.5 * px; c.strokeRect(x - g.sw * .2, y - g.sh * 1.9, g.sw * .4, g.sh * .9); c.beginPath(); c.moveTo(x - g.sw * .2, y - g.sh * 1.9); c.lineTo(x, y - g.sh * 1.45); c.lineTo(x + g.sw * .2, y - g.sh * 1.9); c.stroke(); } };
    IN941.forEach((s, i) => slot(g.ix(i), g.iy, s[0], s[1], 0)); OUT941.forEach((s, i) => slot(g.ox(i), g.oy, s[0], s[1], 1));
    // 오늘 밤 열린 칸과의 가는 선
    const tl = vis(p, .68, .9); if (tl > 0) { c.globalAlpha = tl; c.strokeStyle = col('cream'); c.lineWidth = px; c.setLineDash([3 * px, 3 * px]); ln(c, g.ix(0), g.iy - g.sh, g.ix(0), g.iy - g.sh * 3.4); ln(c, g.ix(0), g.iy - g.sh * 3.4, g.ix(1), g.iy - g.sh * 3.4); c.setLineDash([]); c.globalAlpha = 1; }
    // 사진 한 장의 넓이(실제 비례): 8000 × 8000px, 기준 칸 1,000 × 1,000px
    const ga = ss(.28, .34, p); if (ga > 0) { c.globalAlpha = ga; const cs = g.gs / 8, n = Math.floor(64 * seg(p, .3, .42) + .001); c.fillStyle = col('ink', .16); for (let i = 0; i < n; i++) c.fillRect(g.gx + (i % 8) * cs, g.gy + ((i / 8) | 0) * cs, cs - px, cs - px); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; c.strokeRect(g.gx, g.gy, g.gs, g.gs); c.fillStyle = col('red', .85); c.fillRect(g.gx, g.gy, cs - px, cs - px);
      // 요청당 600장: 빈 엽서 600장의 모서리
      const m = Math.floor(600 * seg(p, .34, .5) + .001); c.strokeStyle = col('ink', .8); c.lineWidth = Math.max(px * .6, g.kw / 600 * .4); c.beginPath(); for (let i = 0; i < m; i++) { const x = g.kx + i / 600 * g.kw; c.moveTo(x, g.gy); c.lineTo(x, g.gy + g.gs * .55); } c.stroke(); c.strokeStyle = col('ink'); c.lineWidth = px; c.strokeRect(g.kx, g.gy, g.kw, g.gs * .55); c.globalAlpha = 1; } },
  near(c, p, e) { cabinet(c, e); const g = g941(e), a = vis(p, .4, .62, .02); if (a <= 0) return; const H = e.H, W = e.W; // 엽서 두 장
    [PC941, PC942].forEach((words, j) => { const mob = e.mobile, t = seg(p, .41 + j * .05, .6 + j * .02), hh = (mob ? Math.min(H * .27, W * .5) : H * .7) * (1 - t * .86), ww = Math.min(W * (mob ? .86 : .8), hh * 1.5), x = lerp(mob ? W * .5 : W * (.3 + j * .4), g.ix(0), eio(t)), y = lerp(mob ? H * (.2 + j * .3) : H * .42, g.iy, eio(t)); c.save(); c.globalAlpha = a * (1 - t * t * .9); c.translate(x, y); c.rotate((j ? .06 : -.05) * (1 - t)); c.fillStyle = col('glass'); c.fillRect(-ww / 2, -hh / 2, ww, hh); c.strokeStyle = col('ink'); c.lineWidth = 2 * e.px; c.strokeRect(-ww / 2, -hh / 2, ww, hh); c.strokeRect(ww * .3, -hh * .42, ww * .13, hh * .2);
      const fs = Math.min(hh * .11, ww * .075), q = seg(p, .42 + j * .05, .52 + j * .05) * 7; let xx = -ww * .42, yy = -hh * .1; c.textBaseline = 'middle'; c.textAlign = 'left';
      words.forEach((wd, k) => { c.font = '500 ' + fs + 'px "Noto Sans JP",' + FG; const wpx = c.measureText(wd[0]).width; if (xx + wpx > ww * .42) { xx = -ww * .42; yy += fs * 1.5; } const on = q > wd[1]; c.fillStyle = col('ink', on ? .95 : .3); if (on) c.fillText(wd[0], xx, yy); else { const gs = Array.from(wd[0]); let x2 = xx; for (let m2 = 0; m2 < gs.length; m2++) { const cwid = c.measureText(gs[m2]).width; c.fillText(cwid < fs * .8 ? nza(k * 9 + m2, e.ph) : nzc(k * 9 + m2, e.ph), x2, yy); x2 += cwid; } } xx += wpx + fs * .35; });
      c.restore(); }); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '2 → 1', .24, .29, .36, .4, { mat: 'rect', y: .37, sz: .8, c: 'cream', nc: 'cream' }); /* 나무 상자 위에서는 판자 색으로 */ },
  labels(p, e) { const g = g941(e), W = e.W, H = e.H; return [['in', g.ix(0) - g.sw * .5, g.iy - g.sh * 1.6, vis(p, .27, .99) * (1 - vis(p, .4, .62))], ['out', g.ox(0) - g.sw * .5, g.oy - g.sh * 1.6, vis(p, .3, .99) * (1 - vis(p, .4, .62))],
    ['voice', g.ix(2), g.iy + g.sh * 2.6, vis(p, .3, .4) + vis(p, .64, .99), 'c'], ['shut', g.ox(1.5), g.oy + g.sh * 2.6, vis(p, .3, .4) + vis(p, .64, .99), 'c'], ['ton', g.ix(0), g.iy - g.sh * 3.4, vis(p, .7, .9)], ['pxl', g.gx + g.gs, g.gy + g.gs * .2, vis(p, .34, .99)], ['ref', g.gx + g.gs, g.gy + g.gs * .62, vis(p, .32, .6)],
    ['cnt', g.kx + g.kw, g.gy - H * .03, vis(p, .44, .99), 'r'], ['mb', g.kx, g.gy + g.gs * .72, vis(p, .5, .99)], ['pdf', g.kx + g.kw * .5, g.gy + g.gs * .72, vis(p, .54, .99)], ['app', g.kx, g.gy + g.gs * .98, vis(p, .58, .99)]]; },
  inEls(e) { const g = g941(e); return IN941.map((s, i) => ({ x: g.ix(i), y: g.iy, w: g.sw, h: g.sh, k: 'ink' })).concat(OUT941.map((s, i) => ({ x: g.ox(i), y: g.oy, w: g.sw, h: g.sh, k: 'ink' }))); },
  outEls(e) { return this.inEls(e); },
});

/* ---------- 95.3 「전리층」 ---------- */
function g953(e, p) { const W = e.W, H = e.H, tx = W * .08, yg = H * .84, R = W * 5, S = W * .52, hmax = Math.min(W * .3, H * .6), h = lerp(hmax * .4, hmax, p); const gy = x => yg + (x - tx) * (x - tx) / (2 * R);
  const vx = D.VILLAGES.map((v, i) => tx + (v.d == null ? (1.62 + (i - 6) * .1) : v.d) * S); return { W, H, tx, yg, R, S, h, gy, vx }; }
function ray953(g, th, h) { const s = Math.sin(th), co = Math.cos(th), a = s * s / (2 * g.R), t = a < 1e-9 ? h / co : (-co + Math.sqrt(co * co + 4 * a * h)) / (2 * a), xh = g.tx + t * s, yh = g.yg - t * co;
  const m = (xh - g.tx) / g.R, nl = Math.hypot(m, 1), nx = -m / nl, ny = 1 / nl, dn = s * nx - co * ny, dx = s - 2 * dn * nx, dy = -co - 2 * dn * ny; const A = dx * dx / (2 * g.R), B = (xh - g.tx) * dx / g.R - dy, disc = B * B - 4 * A * h; if (disc < 0 || dy <= 0) return { xh, yh, lost: 1 };
  const sl = A < 1e-9 ? -h / B : (-B - Math.sqrt(disc)) / (2 * A); return { xh, yh, xl: xh + sl * dx, yl: yh + sl * dy }; }
const TC953 = 16;
ACT.theta = (b, sc) => { sc.st.theta = +b.value; };
def('s953', {
  rest: 95.17, dial: () => 95.17, th: [[.25, 6, 'lock']],
  bg: (p) => 'glass',
  init(sc) { sc.st.theta = 40; },
  update(sc, p) { const st = sc.st; setEnv(sc, p, 1); const g = g953(env, p), th0 = st.theta * PI / 180, n = E.mobile || E.tier === 0 ? 28 : 64, rays = []; let lo = 1e9, hi = -1e9, sum = 0, cnt = 0; const pierce = st.theta < TC953;
    for (let j = 0; j < n; j++) { const th = th0 + (j / (n - 1) - .5) * 3 * PI / 180, hh = g.h * (1 + .14 * (vnoise(th * 23 + p * 9, 3) - .5)), r = pierce ? { xh: g.tx + hh * Math.tan(th), yh: g.yg - hh, lost: 1, pierce: 1 } : ray953(g, th, hh); rays.push(r); if (!r.lost) { lo = Math.min(lo, r.xl); hi = Math.max(hi, r.xl); sum += r.xl; cnt++; } }
    st.rays = rays; st.lost = cnt === 0; st.xc = cnt ? sum / cnt : null; st.lo = lo; st.hi = hi; let best = -1, bd = 1e9, second = -1; if (cnt) { g.vx.forEach((x, i) => { const dd = Math.abs(x - st.xc); if (dd < bd) { second = best; bd = dd; best = i; } }); if (bd > g.W * .06 + (hi - lo) / 2) best = -1; if (best >= 0) { second = -1; g.vx.forEach((x, i) => { if (i !== best && x > lo - g.W * .01 && x < hi + g.W * .01) second = i; }); } }
    const key = best + '|' + second + '|' + (st.lost ? 1 : 0); if (key !== st.key) { st.key = key; st.best = best; st.second = second; const el = $('[data-dyn="trans"]', sc.el); if (el) { if (best < 0) { el.textContent = st.lost ? '—' : '마을과 마을 사이, 닿은 곳이 없습니다'; el.lang = 'ko'; } else { const a = D.VILLAGES[best]; let txt = a.line; if (second >= 0) { const b = graphemes(D.VILLAGES[second].line), aa = graphemes(a.line); txt = aa.map((ch, i) => hash(i, 4) > .5 && b[i] ? b[i] : ch).join(''); } el.textContent = txt; el.lang = a.lang; } const L = sc.labs.tr; if (L) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; } } }
    dyn('theta', st.theta.toFixed(1)); },
  cam(p, e) { const st = e.st, g = g953(e, p), W = e.W, H = e.H, r = st.rays ? st.rays[(st.rays.length / 2) | 0] : { xh: W * .3, yh: H * .4 }, xc = st.xc != null ? st.xc : g.vx[1];
    return camAt([[0, 1.5, (g.tx + .3 * g.S) / W, .68], [.25, .7, .5, .56], [.4, .7, .5, .56], [.5, Z.R4, r.xh / W, r.yh / H], [.56, Z.R4, r.xh / W, r.yh / H], [.75, 2.2, xc / W, (g.gy(xc) - H * .08) / H], [.84, 2.2, xc / W, (g.gy(xc) - H * .08) / H], [1, .7, .5, .56]], p, W, H); },
  far(c, p, e) { const W = e.W, H = e.H, night = Math.sin(PI * p); c.fillStyle = col('ink', .06 + .3 * night); c.fillRect(-W * 2, -H * 2, W * 5, H * 5); if (night > .3) { c.fillStyle = col('cream', (night - .3) * .9); dots(c, -W, -H, W * 3, H * 1.6, 90, 53, 2 * e.px + 1); } },
  mid(c, p, e) { const st = e.st, g = g953(e, p), W = e.W, H = e.H, px = e.px, drop = 1 - eout(seg(p, .1, .25)), kk = e.kick('s953lock'), big = e.z > 6;
    // 전리층 띠와 밀도 무늬
    const thick = g.h * .14; c.fillStyle = col('cream', .5); c.beginPath(); for (let x = -W; x <= W * 2.2; x += W * .04) c.lineTo(x, g.gy(x) - g.h - thick / 2); for (let x = W * 2.2; x >= -W; x -= W * .04) c.lineTo(x, g.gy(x) - g.h + thick / 2); c.fill();
    c.fillStyle = col('ink', big ? .5 : .32); c.beginPath(); const nd = big ? 2600 : 700, rg = rng(77); for (let i = 0; i < nd; i++) { const x = -W * .2 + rg() * W * 1.7, dens = vnoise(x / W * 14 + p * 9, 3); if (rg() > dens * 1.1) continue; const y = g.gy(x) - g.h + (rg() - .5) * thick, s = (big ? .5 : 1.3) * px + thick * .012; c.rect(x, y, s, s); } c.fill();
    // 지구 곡면
    c.fillStyle = col('cream'); c.beginPath(); c.moveTo(-W, H * 3); for (let x = -W; x <= W * 2.4; x += W * .04) c.lineTo(x, g.gy(x)); c.lineTo(W * 2.4, H * 3); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.beginPath(); for (let x = -W; x <= W * 2.4; x += W * .04) c.lineTo(x, g.gy(x)); c.stroke();
    // 눈금 자: 1점
    c.strokeStyle = col('ink', .7); c.lineWidth = px; c.beginPath(); for (let k = 0; k <= 16; k++) { const x = g.tx + k * .1 * g.S, y = g.gy(x); c.moveTo(x, y); c.lineTo(x, y + H * (k % 5 === 0 ? .03 : .014)); } c.stroke(); for (const k of [0, 5, 10, 15]) { const x = g.tx + k * .1 * g.S; T(c, (k / 10).toFixed(1), x, g.gy(x) + H * .055, H * .02, { f: FM, a: 'center', c: col('ink', .68) }); }
    // 송신점
    c.strokeStyle = col('ink'); c.lineWidth = 2 * px; ln(c, g.tx, g.yg, g.tx, g.yg - H * .09); c.lineWidth = px; ln(c, g.tx, g.yg - H * .09, g.tx - W * .012, g.yg); ln(c, g.tx, g.yg - H * .09, g.tx + W * .012, g.yg); c.fillStyle = col('red'); circ(c, g.tx, g.yg - H * .09, 3 * px + H * .003); c.fill();
    // 수신 마을
    D.VILLAGES.forEach((v, i) => { const x = g.vx[i], y = g.gy(x) - drop * H * (.03 + i * .006), a = v.d == null ? .5 : 1, s = H * .022 * (i === 1 && drop <= 0 ? settle(kk, .15) : 1); c.globalAlpha = a * (1 - drop * .8); c.strokeStyle = col('ink'); c.fillStyle = col(v.d == null ? 'cream' : 'ink'); c.lineWidth = 1.4 * px; if (v.d == null) c.setLineDash([2 * px, 2 * px]);
      for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * s * 1.1 - s * .5, y); c.lineTo(x + k * s * 1.1 - s * .5, y - s * (k ? .8 : 1.1)); c.lineTo(x + k * s * 1.1, y - s * (k ? 1.3 : 1.7)); c.lineTo(x + k * s * 1.1 + s * .5, y - s * (k ? .8 : 1.1)); c.lineTo(x + k * s * 1.1 + s * .5, y); c.closePath(); c.fill(); c.stroke(); } c.setLineDash([]);
      c.font = '500 ' + (H * .022) + 'px ' + fontOf(v.lang); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col('ink', v.d == null ? .68 : 1); c.fillText(v.name, x, y - s * 2.1 - (i % 2) * H * .03); c.globalAlpha = 1; });
    // 전파 다발
    if (st.rays) { c.lineWidth = px * (big ? .8 : 1); for (let j = 0; j < st.rays.length; j++) { const r = st.rays[j], mid2 = j === (st.rays.length >> 1); c.strokeStyle = mid2 ? col('red', .9) : col('ink', .26); c.beginPath(); c.moveTo(g.tx, g.yg - H * .09); c.lineTo(r.xh, r.yh); if (r.lost) { const dx = r.xh - g.tx, dy = r.yh - (g.yg - H * .09); c.lineTo(r.xh + dx * 1.5, r.yh + dy * 1.5); } else c.lineTo(r.xl, r.yl); c.stroke(); }
      if (!st.lost && st.xc != null) { c.fillStyle = col('red', .3); c.beginPath(); c.ellipse(st.xc, g.gy(st.xc), Math.max(4 * px, (st.hi - st.lo) / 2), H * .012, 0, 0, TAU); c.fill(); } } },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '0.4', .22, .28, .34, .38, { mat: 'dot', y: .3 }); },
  labels(p, e) { const st = e.st, g = g953(e, p), W = e.W, H = e.H, wide = vis(p, .24, .42) + vis(p, .9, .995), keys = ['es', 'ko', 'ja', 'hi', 'sw', 'yo', 'vi', 'th'], out = [];
    keys.forEach((k, i) => { const x = g.vx[i], on = st.best === i ? 1 : 0, show = e.mobile ? (k === 'ko' || k === 'yo' ? wide : 0) + on * vis(p, .6, .9) : wide + on * vis(p, .6, .9); out.push([k, x, g.gy(x) + H * (.07 + (i % 3) * .045), clamp(show), 'c']); });
    out.push(['ruler', g.tx + g.S, g.gy(g.tx + g.S) + H * .1, vis(p, .26, .4), 'c'], scr('nz', W * .04, H * .06, vis(p, .28, .44)), scr('vc', W * .96, H * .06, vis(p, .9, .995), 'r'), scr('vdn', W * .96, H * .06 + 32, vis(p, .92, .995), 'r'),
      scr('b_th', W * .04, H - 28, vis(p, .04, .995)), scr('ang', W * .04, H - 70, vis(p, .04, .995)), scr('lost', W * .5, H * .2, st.lost ? vis(p, .04, .995) : 0, 'c'));
    if (st.xc != null && !st.lost) out.push(['tr', st.xc, g.gy(st.xc) - H * .16, vis(p, .04, .22) + vis(p, .58, .995), 'c']); return out; },
  inEls(e) { const g = g953(e, 0); return D.VILLAGES.map((v, i) => ({ x: g.vx[i], y: g.gy(g.vx[i]) - e.H * .02, w: e.H * .05, h: e.H * .04, k: 'ink' })); },
  outEls(e) { const g = g953(e, 1); return D.VILLAGES.map((v, i) => ({ x: g.vx[i], y: g.gy(g.vx[i]) - e.H * .02, w: e.H * .05, h: e.H * .04, k: 'ink' })); },
});

/* ---------- 96.5 「전화 연결」 ---------- */
function g965(e) { const W = e.W, H = e.H, m = e.mobile, L = m ? { x: W * .04, y: H * .03, w: W * .92, h: H * .36 } : { x: W * .04, y: H * .06, w: W * .58, h: H * .5 }, Rb = m ? { x: W * .04, y: H * .43, w: W * .92, h: H * .17 } : { x: W * .66, y: H * .06, w: W * .3, h: H * .5 };
  const jx = (i, n) => L.x + L.w * (i + .5) / n, sy = m ? H * .68 : H * .66, sh = H * .075, sx = W * .04, sw = W * .92, cols = 250, rows = 16; return { W, H, m, L, R: Rb, jx, y1: L.y + L.h * .36, y2: L.y + L.h * .76, jr: Math.min(L.w / 14 * .3, L.h * .09), sy, sh, sx, sw, cols, rows, dy: sy + sh + H * .055, dh: H * .05 }; }
def('s965', {
  bg: 'cream', rest: 96.62, dial: () => 96.62, th: [[.75, 4, 'lock']],
  cam(p, e) { const g = g965(e), x = g.jx(0, 11) / e.W, y = (g.y1 + g.jr * 1.6) / e.H; return camAt([[0, 1, .5, .5], [.16, 1, .5, .5], [.25, Z.R2, x + .04, y], [.4, Z.R2, x + .04, y], [.48, Z.R4, x, g.y1 / e.H], [.56, Z.R4, x, g.y1 / e.H], [.66, 1, .5, .5], [.9, 1, .5, .5], [1, .62, .5, .5]], p, e.W, e.H); },
  mid(c, p, e) { const g = g965(e), W = e.W, H = e.H, px = e.px, big = e.z > 6, kk = e.kick('s965lock');
    const board = (b, title) => { c.fillStyle = col('wal'); c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = col('ink', .25); c.lineWidth = 1.2 * px; grain(c, b.x, b.y, b.w, b.h, 40, 21, b.w * .3, 0, .04); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.strokeRect(b.x, b.y, b.w, b.h); T(c, title, b.x + b.w * .03, b.y + b.h * .13, Math.min(b.h * .09, b.w * .06), { f: FJ, c: col('cream') }); };
    board(g.L, '형식상 연결 가능'); board(g.R, '오늘 밤 꽂힌 회선');
    const jack = (x, y, name, sub, plugged, red) => { const r = g.jr; c.fillStyle = col('cream'); circ(c, x, y, r); c.fill(); c.strokeStyle = col('ink'); c.lineWidth = Math.max(px, r * .08); c.stroke(); if (big) { c.strokeStyle = col('ink', .5); c.lineWidth = r * .02; for (let k = 0; k < 5; k++) { circ(c, x, y, r * (.5 + k * .1)); c.stroke(); } hatch(c, x - r, y - r, r * .5, r * 2, r * .06, .4); }
      c.fillStyle = col('ink'); circ(c, x, y, r * .42); c.fill(); if (plugged) { c.fillStyle = col('cream'); circ(c, x, y, r * .3); c.fill(); c.strokeStyle = col(red ? 'red' : 'ink'); c.lineWidth = r * .34; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - r * 1.2, y + r * 4, x - r * 3 * (red ? 1 : .6), y + r * 6.5); c.stroke(); c.lineCap = 'butt'; }
      if (e.z > 1.6 || !g.m) { T(c, name, x, y + r * 1.9, Math.min(r * .62, g.L.w / 11 / (name.length * .8)), { a: 'center', c: col('cream') }); if (sub && e.z > 2) T(c, sub, x, y + r * 2.6, r * .34, { a: 'center', f: FM, c: col('cream', .85) }); } };
    D.TOOLS.forEach((t, i) => jack(g.jx(i, 11), g.y1, t.ko, 'K09', 0)); D.RELAYS.forEach((r, i) => jack(g.jx(i, 14), g.y2, e.z > 2.4 ? r.replace('Claude Models on Google Cloud', 'Google Cloud').replace('Claude ', '') : '', '', 0));
    D.TONIGHT.forEach((t, i) => jack(g.R.x + g.R.w * (i + .5) / 5, g.R.y + g.R.h * (g.m ? .45 : .34), t[0], '', 1, t[1]));
    // 오늘 꽂히지 않은 단자마다 가는 선
    const tl = ss(.66, .74, p); if (tl > 0) { c.globalAlpha = tl * .8; c.strokeStyle = col('ink', .6); c.lineWidth = px; c.setLineDash([2 * px, 3 * px]); const gx = g.m ? g.L.x + g.L.w / 2 : (g.L.x + g.L.w + g.R.x) / 2, gy = g.m ? (g.L.y + g.L.h + g.R.y) / 2 : g.L.y + g.L.h * .2; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(g.jx(i, 11), g.y1 - g.jr); c.quadraticCurveTo(g.jx(i, 11), g.L.y - H * .02, gx, gy); c.stroke(); } c.setLineDash([]); c.fillStyle = col('cream'); circ(c, gx, gy, g.jr * .5); c.fill(); c.stroke(); c.globalAlpha = 1; }
    // 1분 띠: 요청 하나가 구멍 하나
    const sa = ss(.28, .33, p); if (sa > 0) { c.globalAlpha = sa; c.fillStyle = col('glass'); c.fillRect(g.sx, g.sy, g.sw, g.sh); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; c.strokeRect(g.sx, g.sy, g.sw, g.sh); c.lineWidth = px; c.beginPath(); for (let k = 0; k <= 6; k++) { const x = g.sx + g.sw * k / 6; c.moveTo(x, g.sy + g.sh); c.lineTo(x, g.sy + g.sh + H * .016); } c.stroke(); for (let k = 0; k <= 6; k++) T(c, k * 10 + '초', g.sx + g.sw * k / 6, g.sy + g.sh + H * .038, H * .017, { f: FM, a: 'center', c: col('ink', .68) });
      const n = Math.floor(4000 * seg(p, .33, .75) + .001), cw = g.sw / g.cols, chh = g.sh / g.rows, hs = Math.max(px * .7, Math.min(cw, chh) * .5); c.fillStyle = col('ink', .9); c.beginPath(); for (let i = 0; i < n; i++) { const q = (i / g.rows) | 0, r = i % g.rows; c.rect(g.sx + (q + .5) * cw - hs / 2, g.sy + (r + .5) * chh - hs / 2, hs, hs); } c.fill();
      // 분당 토큰: 점 하나 = 1,000토큰
      const di = Math.floor(500 * seg(p, .46, .7) + .001), dou = Math.floor(100 * seg(p, .56, .74) + .001), dw = g.sw * .62 / 100, ds = Math.max(px, Math.min(dw * .6, g.dh / 5 * .6)); c.beginPath(); for (let i = 0; i < di; i++) c.rect(g.sx + (i % 100) * dw, g.dy + ((i / 100) | 0) * g.dh / 5, ds, ds); c.fill(); c.fillStyle = col('red', .9); c.beginPath(); for (let i = 0; i < dou; i++) c.rect(g.sx + g.sw * .7 + (i % 50) * dw, g.dy + ((i / 50) | 0) * g.dh / 5, ds, ds); c.fill(); c.globalAlpha = 1; } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '4,000', .7, .77, .86, .9, { mat: 'ring', y: .4 }); },
  labels(p, e) { const g = g965(e), W = e.W, H = e.H; return [['tools', g.L.x + g.L.w, g.L.y + g.L.h * .13, vis(p, .08, .44) + vis(p, .68, .995), 'r'], ['relay', g.L.x + g.L.w, g.y2 - g.jr * 2.4, vis(p, .12, .24) + vis(p, .68, .995), 'r'], ['ton', g.R.x + g.R.w, g.R.y + g.R.h * (g.m ? .92 : .8), vis(p, .1, .24) + vis(p, .68, .995), 'r'],
    ['rpm', g.sx, g.sy - H * .028, vis(p, .36, .995)], ['hole', g.sx + g.sw, g.sy - H * .028, vis(p, .34, .6), 'r'], ['itpm', g.sx, g.dy + g.dh + H * .03, vis(p, .5, .995)], ['otpm', g.sx + g.sw * .7, g.dy + g.dh + H * .03, vis(p, .6, .995)], ['dot', g.sx + g.sw * .4, g.dy - H * .02, vis(p, .48, .64)],
    e.mobile ? scr('tiers', W * .96, H * .05, vis(p, .78, .995), 'r') : ['tiers', g.sx + g.sw, g.sy - H * .068, vis(p, .78, .995), 'r'], e.mobile ? scr('tier3', W * .96, H * .05 + 32, vis(p, .8, .995), 'r') : ['tier3', g.sx + g.sw, g.sy - H * .028, vis(p, .8, .995), 'r'], scr('b_tbl', W * .04, H - 30, vis(p, .04, .995))]; },
  inEls(e) { const g = g965(e), o = []; for (let i = 0; i < 11; i++) o.push({ x: g.jx(i, 11), y: g.y1, w: g.jr * 2, h: g.jr * 2, k: 'ink', r: 1 }); return o; },
  outEls(e) { const g = g965(e), o = []; for (let i = 0; i < 24; i++) o.push({ x: g.sx + g.sw * (i + .5) / 24, y: g.sy + g.sh / 2, w: g.sw / 30, h: g.sh * .8, k: 'ink' }); return o; },
});

/* ---------- 98.0 – 98.6 「혼신」 ---------- */
def('s983', {
  rest: 98.7, dial: p => lerp(97.9, 98.7, p), th: [[.5, 5, 'lock']],
  tune(f, p, sc) { const s1 = .85 * gauss(f, 98.0, .3), s2 = .85 * gauss(f, 98.6, .3); sc.st.s1 = s1; sc.st.s2 = s2; sc.st.wA = s1 / Math.max(1e-6, s1 + s2); return { s: Math.max(s1, s2), raw: 0, ok: f >= 98.0 && f <= 98.6, any: 1 }; },
  cueS(sc) { return lerp(.72, 1, 1 - (sc.st.wA == null ? .5 : sc.st.wA)); },
  lay(e) { const st = e.st, W = e.W; if (st.gw === W && st.tier === e.tier) return st; const d = gridDims(false), g = mkGrid(d[0], d[1], 983), w = Math.min(d[0] - 6, e.mobile ? 24 : 34), c0 = ((d[0] - w) / 2) | 0, r0 = Math.round(d[1] * .2); st.g = g; st.gw = W; st.tier = e.tier; st.w = w; st.c0 = c0; st.r0 = r0;
    st.A = graphemes(D.ENGLISH_983, 'en'); st.B = graphemes(D.LINES.s983, 'ko'); st.rows = Math.ceil(Math.max(st.A.length, st.B.length) / w) + 1; return st; },
  cam(p, e) { const st = this.lay(e), W = e.W, H = e.H, g = st.g, cw = W / g.cols, ch = H / g.rows, wA = st.wA == null ? .5 : st.wA, xn = clamp(1 - ((1 - wA) - .15) / .7), bx = (st.c0 + st.w * xn) * cw / W, by = (st.r0 + 1.2) * ch / H, mx = (st.c0 + st.w * .5 + .5) * cw / W;
    return camAt([[0, 1, .5, .5], [.16, 1, .5, .5], [.25, Z.R2, clamp(bx, .2, .8), by], [.4, Z.R2, clamp(bx, .2, .8), by], [.5, Z.R4, mx, by], [.56, Z.R4, mx, by], [.7, 1, .5, .5], [1, 1, .5, .5]], p, W, H); },
  far(c, p, e) { const st = this.lay(e), W = e.W, H = e.H, wA = st.wA == null ? .5 : st.wA; // 양 끝의 두 송신탑: 우세한 쪽이 짙다
    const tower = (x, a, nm) => { c.strokeStyle = col('ink', .18 + .75 * a); c.lineWidth = 2; c.beginPath(); c.moveTo(x - W * .03, H * .98); c.lineTo(x, H * .12); c.lineTo(x + W * .03, H * .98); for (let k = 1; k < 7; k++) { const y = H * (.12 + k * .123), hw = W * .03 * k / 7; c.moveTo(x - hw, y); c.lineTo(x + hw, y); c.moveTo(x - hw, y); c.lineTo(x + hw * 1.14, y + H * .123); } c.stroke(); T(c, nm, x, H * .09, Math.max(12, H * .022), { a: 'center', c: col('ink', .3 + .7 * a), f: FJ }); };
    tower(W * .045, wA, 'A 영어'); tower(W * .955, 1 - wA, 'B 한국어'); },
  mid(c, p, e) { const st = this.lay(e), W = e.W, H = e.H, g = st.g, cw = W / g.cols, ch = H / g.rows, wA = st.wA == null ? .5 : st.wA, s1 = st.s1 || 0, s2 = st.s2 || 0, fs = Math.min(cw, ch) * .82, px = e.px; let nA = 0, nB = 0;
    gridDraw(c, g, 0, 0, W, H, 0, e.ph, { skip: (q, r) => q >= st.c0 - 1 && q <= st.c0 + st.w && r >= st.r0 - 1 && r < st.r0 + st.rows + 1 });
    c.textAlign = 'center'; c.textBaseline = 'middle'; const tot = st.w * st.rows, kk = e.kick('s983lock'), fa = ss(.3, .4, p);
    for (let j = 0; j < tot; j++) { const q = j % st.w, r = (j / st.w) | 0, x = (st.c0 + q + .5) * cw, y = (st.r0 + r + .5) * ch, a = st.A[j], b = st.B[j], thB = .7 * (1 - q / st.w) + .3 * hash(j, 6), pickB = (1 - wA) > thB;
      if (a && a !== ' ') { c.font = '500 ' + fs + 'px "Noto Sans",' + FG; c.fillStyle = col('ink', pickB ? .34 : .95); c.fillText(a, x, y); if (!pickB) nA++; }
      if (b && b !== ' ') { c.font = '500 ' + fs + 'px ' + FG; c.fillStyle = col('ink', pickB ? .95 : .34); c.fillText(b, x + cw * .5, y + ch * .5); if (pickB) nB++; } }
    if (st.nA !== nA || st.nB !== nB) { st.nA = nA; st.nB = nB; dyn('mixa', nA); dyn('mixb', nB); }
    // 토큰 테두리: A는 글자 칸 2.5개(2칸과 3칸을 번갈아), B는 값이 없어 점선
    if (fa > 0) { c.lineWidth = Math.max(px, cw * .05); for (let r = 0; r < st.rows; r++) { let q = 0, k = 0; while (q < st.w) { const n = k % 2 ? 3 : 2, j = r * st.w + q; if (st.A[j]) { c.strokeStyle = col('ink', .8 * fa * (.25 + .75 * wA)); const sc2 = (r === 0 && k === 2) ? settle(kk, .1) : 1; c.strokeRect((st.c0 + q) * cw + cw * .06, (st.r0 + r) * ch + ch * .06, Math.min(n, st.w - q) * cw * sc2 - cw * .12, ch * .88); } q += n; k++; }
        c.setLineDash([cw * .12, cw * .1]); c.strokeStyle = col('ink', .7 * fa * (.25 + .75 * (1 - wA))); let q0 = -1; for (let q2 = 0; q2 <= st.w; q2++) { const bch = st.B[r * st.w + q2], sp = !bch || bch === ' ' || q2 === st.w; if (!sp && q0 < 0) q0 = q2; if (sp && q0 >= 0) { c.strokeRect((st.c0 + q0 + .5) * cw + cw * .04, (st.r0 + r + .5) * ch + ch * .04, (q2 - q0) * cw - cw * .08, ch * .92); q0 = -1; } } c.setLineDash([]); } } },
  near(c, p, e) { cabinet(c, e); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '2.5', .5, .56, .62, .66, { mat: 'ring', y: .62 }); },
  labels(p, e) { const st = this.lay(e), W = e.W, H = e.H, g = st.g, cw = W / g.cols, ch = H / g.rows, x0 = st.c0 * cw, y0 = st.r0 * ch; return [scr('cells', W * .04, H * .06, vis(p, .06, .995)), ['a', x0 + cw * 4.5, y0 - ch * 1.2, vis(p, .32, .995), 'c'], ['b', x0 + st.w * cw * .7, y0 + (st.rows + 1.4) * ch, vis(p, .36, .995), 'c'],
    scr('ratio', W * .96, H * .06, vis(p, .56, .92), 'r'), scr('old', W * .96, H * .06 + 34, vis(p, .6, .92), 'r'), ['ref', x0, y0 + (st.rows + 1.4) * ch, vis(p, .32, .5), 'r']]; },
  inEls(e) { const st = this.lay(e), W = e.W, H = e.H, g = st.g, cw = W / g.cols, ch = H / g.rows, o = []; for (let i = 0; i < 24; i++) o.push({ x: (st.c0 + (i % 12) * 2.5 + 1.25) * cw, y: (st.r0 + ((i / 12) | 0) + .5) * ch, w: cw * 2.4, h: ch * .88, k: 'ink', o: 1 }); return o; },
  outEls(e) { return this.inEls(e); },
});
