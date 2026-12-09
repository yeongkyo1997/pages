/* ===== scenes-a: 예열 · 88.1 · 89.3 · 90.5 ===== */
const clampV = (v, a, b) => Math.max(a, Math.min(b, v));
function gfreq(c, p, e, own) { const sc = e.sc, txt = sc.id === 's983' ? '98.0–98.6' : sc.freq.toFixed(1), a = 1 - ss(.1, .17, p); if (a <= 0) return;
  const size = giantSize(txt, clampV(e.W * .24, 72, 400), e.W), fill = own ? seg(p, .01, .09) : .7 + .3 * seg(p, 0, .07); giant(c, txt, FM, size, e.W / 2, e.H * .42, fill, e.ph, { a, fine: 22 }); }
function gnum(c, p, e, txt, a0, a1, a2, a3, o) { o = o || {}; if (e.mobile && o.m) o = Object.assign({}, o, o.m); const a = ss(a0 - .03, a0, p) * (1 - ss(a2, a3, p)) * (o.dim ? lerp(1, o.dim[2], ss(o.dim[0], o.dim[1], p)) : 1); if (a <= 0) return; const k = e.kick(e.id + (o.key || 'lock'));
  const size = giantSize(txt, clampV(e.W * .28, 96, 520), e.W) * (o.sz || 1) * settle(k, .12); giant(c, txt, o.font || FM, size, e.W * (o.x || .5), e.H * (o.y || .44), seg(p, a0, a1), e.ph, Object.assign({ a }, o)); }
const vis = (p, a, b, f) => { f = f || .03; return ss(a - f, a, p) * (1 - ss(b, b + f, p)); };
// 화면 고정 라벨 자리
const scr = (k, x, y, v, an) => [k, x, y, v, an, true];
// 원경의 잡음 격자: 제 장치만 그리는 장에도 유리 창의 잡음은 옅게 깔려 있다. 원고는 큐 시트가 맡으므로 여기 칸은 끝까지 잡음이다(정지 화면 모드에서는 끈다)
function farGrid(c, p, e) { const zf = 1 - ss(2.4, 4, e.z); if (e.flow || zf <= 0) return; const st = e.st, W = e.W, H = e.H; if (st.fgw !== W || st.ftier !== e.tier) { const d = gridDims(false); st.fg = mkGrid(d[0], d[1], 31 + e.sc.i * 17); st.fgw = W; st.ftier = e.tier; }
  gridDraw(c, st.fg, 0, 0, W, H, 0, e.ph, { a: (e.sc.def.fga || .34) * zf }); } // 접사 배율에서는 물러난다

/* ---------- 전원 「예열」 ---------- */
function wg(e) { const W = e.W, H = e.H, u = Math.min(W, H), m = W * .11, ry = .7 * u / 17 / 2; const th = .111 * H, ty = H + m * 1.3, pitch = ry * 1.1;
  return { W, H, u, m, ty, th, tw: th * .52, tx: [W * .34, W * .5, W * .66], ry, rx: ry * .55, pitch, cx0: W * .5 - pitch * 2 }; }
def('warm', {
  bg: 'ink', rest: 87.5, dial: () => 87.5,
  th: [[.13, 6, 'sw'], [.56, 6, 'lock'], [.9, 4, 'knob']],
  cam(p, e) { const g = wg(e), W = e.W, H = e.H, ty = g.ty / H, x0 = g.cx0 / W, x30 = (g.cx0 + 30 * g.pitch) / W, xm = (g.cx0 + 15 * g.pitch) / W;
    if (p > .42 && p < .54) { const t = seg(p, .42, .54); return { z: Math.exp(lerp(Math.log(Z.R4), Math.log(8), t)), x: g.cx0 + 30 * g.pitch * t, y: g.ty }; }
    return camAt([[0, Z.R0, .5, .78], [.08, Z.R0, .5, .78], [.18, .5, .5, .9], [.3, Z.R3, .5, ty], [.36, Z.R4, x0, ty], [.42, Z.R4, x0, ty], [.54, 8, x30, ty], [.64, 8, x30, ty], [.76, 4.6, xm, ty], [.88, 1, .5, .5], [1, 1, .5, .5]], p, W, H); },
  far(c, p, e) { const lit = ss(.08, .18, p), W = e.W, H = e.H, front = clamp(1 - ss(.2, .27, p) + ss(.78, .86, p));
    if (lit > 0 && front > 0) { c.globalAlpha = front; c.fillStyle = col('glass'); const k = eout(lit); c.fillRect(W / 2 - W * k / 2, H / 2 - H * k / 2, W * k, H * k); c.globalAlpha = 1; } },
  mid(c, p, e) { const g = wg(e), W = e.W, H = e.H, ain = ss(.19, .27, p) * (1 - ss(.8, .88, p)), heat = ss(.64, .76, p), kc = kelvin(lerp(500, 1800, heat));
    if (ain > .01) { c.globalAlpha = ain; const lw = Math.max(e.px * 1.5, g.th * .012);
      for (let i = 0; i < 3; i++) { const x = g.tx[i], y = g.ty, w = g.tw, h = g.th; c.strokeStyle = col('cream', .85); c.lineWidth = lw; rr(c, x - w / 2, y - h / 2, w, h, w * .48); c.stroke();
        c.strokeRect(x - w * .36, y + h / 2, w * .72, h * .1); c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(x + k * w * .14, y + h * .6); c.lineTo(x + k * w * .14, y + h * .74); } c.stroke();
        c.strokeStyle = col('cream', .5); c.strokeRect(x - w * .3, y - h * .3, w * .6, h * .62); c.beginPath(); for (let k = -4; k <= 4; k++) { c.moveTo(x + k * w * .055, y - h * .26); c.lineTo(x + k * w * .055, y + h * .28); } c.lineWidth = lw * .6; c.stroke();
        if (e.z < 4.4) { c.strokeStyle = heat > 0 ? rgb(kc) : col('cream', .9); c.lineWidth = lw; c.beginPath(); for (let k = 0; k <= 14; k++) c.lineTo(x + (k % 2 ? w * .07 : -w * .07), y - h * .2 + k / 14 * h * .42); c.stroke(); } }
      const zc = ss(2.6, 4.4, e.z); if (zc > 0) { c.globalAlpha = ain * zc; const turns = 30 * seg(p, .42, .54) + (p >= .3 ? 1 : 0) * (p < .42 ? 1 : 0), N = Math.max(turns, p >= .54 ? 30 : turns), tw = g.ry * .17;
        const draw = (a0, a1, al, wd, colr) => { c.strokeStyle = colr; c.globalAlpha = ain * zc * al; c.lineWidth = wd; c.beginPath(); for (let t = a0; t <= a1 + 1e-6; t += 1 / 28) { const x = g.cx0 + g.pitch * t + g.rx * Math.cos(TAU * t), y = g.ty + g.ry * Math.sin(TAU * t); t === a0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); };
        const cc = heat > 0 ? rgb(kc) : col('cream');
        for (let i = 0; i < Math.ceil(N); i++) { const en = Math.min(i + 1, N); if (en <= i) break; draw(i, Math.min(i + .5, en), .38, tw, cc); }
        for (let i = 0; i < Math.ceil(N); i++) { const en = Math.min(i + 1, N); if (en <= i + .5) break; if (heat > 0) draw(i + .5, en, .22 * heat, tw * 3.2, rgb(kc)); draw(i + .5, en, 1, tw, cc); }
        // 기준 고리: 한 바퀴 = 1일
        const rv = vis(p, .42, .62); if (rv > 0) { c.globalAlpha = ain * zc * rv; c.strokeStyle = col('cream', .8); c.lineWidth = tw * .7; c.beginPath(); c.ellipse(g.cx0, g.ty + g.ry * 2.5, g.rx * 1.6, g.ry * .62, 0, 0, TAU); c.stroke(); c.lineWidth = e.px; ln(c, g.cx0 - g.rx * 1.6, g.ty + g.ry * 3.3, g.cx0 + g.rx * 1.6, g.ty + g.ry * 3.3); } }
      c.globalAlpha = 1; }
    // 유리 전체의 잡음
    const nz = ss(.84, .9, p); if (nz > 0) { const st = e.st; if (!st.g || st.gw !== W) { const d = gridDims(false); st.g = mkGrid(d[0], d[1], 5); st.gw = W; } gridDraw(c, st.g, 0, 0, W, H, 0, e.ph, { a: nz }); } },
  near(c, p, e) { const g = wg(e), W = e.W, H = e.H, lit = ss(.08, .18, p), front = clamp(1 - ss(.2, .27, p) + ss(.78, .86, p));
    if (e.z < 4 && front > .01) { c.globalAlpha = front; const m = g.m;
      if (lit < 1) { const outline = () => { rr(c, -m * 2.2, -m * 2, W + m * 4.4, H + m * 6.2, m * .9); c.stroke(); c.strokeRect(0, 0, W, H); rr(c, -m * .1, H + m * .55, W + m * .2, m * 1.5, m * .2); c.stroke(); circ(c, W * .92, H + m * 1.3, m * .6); c.stroke(); };
        c.strokeStyle = col('cream', .3); c.lineWidth = 1.4 * e.px; outline(); // 첫 화면: 어둠 속에 옅게 서 있는 윤곽, 그 위를 크림색 선 한 줄이 따라 그린다
        c.strokeStyle = col('cream', .9 * seg(p, 0, .06) + .05); c.lineWidth = 2.2 * e.px; c.setLineDash([4000 * e.px]); c.lineDashOffset = 4000 * e.px * (1 - seg(p, 0, .075)); outline(); c.setLineDash([]); }
      if (lit > 0) { c.save(); c.beginPath(); c.arc(W / 2, H / 2 + m, lit * (W + H) * 1.6, 0, TAU); c.clip(); cabinet(c, e, 4);
        c.fillStyle = col('ink'); for (let i = 0; i < 9; i++) { rr(c, W * .3 + i * W * .05 - W * .016, H + m * 1.22, W * .032, m * .16, m * .08); c.fill(); } c.restore(); }
      c.globalAlpha = 1; }
    const gs = vis(p, .3, .43, .02); if (gs > 0) { c.fillStyle = col('cream', .16 * gs); const s = g.ry * 1.5; for (let i = -6; i <= 6; i++) c.fillRect(g.cx0 + i * s - s * .16, g.ty - g.ry * 5, s * .32, g.ry * 10); } },
  hud(c, p, e) { const W = e.W, H = e.H, u = Math.min(W, H);
    const sv = vis(p, .06, .19, .02); if (sv > 0) { const k = e.kick('warmsw'), on = p >= .13, ang = (on ? 1 : -1) * .5 * (on ? settle(k, .25) : 1), x = W * .5, y = H * .5, r = u * .16; c.save(); c.globalAlpha = sv; c.translate(x, y);
      c.strokeStyle = col('cream'); c.lineWidth = 3; rr(c, -r * .8, -r * 1.2, r * 1.6, r * 2.4, r * .2); c.stroke(); c.fillStyle = col(on ? 'red' : 'cream'); circ(c, 0, 0, r * .22); c.fill();
      c.rotate(ang); c.strokeStyle = col('cream'); c.lineWidth = r * .2; c.lineCap = 'round'; ln(c, 0, 0, 0, -r * .95); c.restore();
      T(c, on ? '전원 · 켬' : '전원 · 끔', x, y + r * 1.7, clampV(u * .035, 13, 22), { a: 'center', c: col('cream', sv), f: FJ }); }
    gnum(c, p, e, '30', .54, .6, .63, .66, { mat: 'ring', c: 'cream', nc: 'cream', y: .27 });
    const lv = vis(p, .65, .76, .015), kc = kelvin(1800); if (lv > 0) { const n = 14, bw = W / n; for (let i = 0; i < Math.ceil(n * seg(p, .64, .69)); i++) { c.fillStyle = rgb(kc, .2 * lv); c.fillRect(i * bw + bw * .18, 0, bw * .46, e.FH); } }
    const gv = ss(.87, .9, p); if (gv > 0) { const k = e.kick('warmknob'), size = giantSize('예열', clampV(W * .24, 72, 400), W) * settle(k, .1); giant(c, '예열', FJ, size, W / 2, H * .44, seg(p, .88, .98), e.ph, { a: gv }); } },
  labels(p, e) { const g = wg(e), W = e.W, H = e.H; return [
    scr('open', W * .06, H * (e.mobile ? .05 : .14), vis(p, .44, .66)), scr('rs', W * .06, H * (e.mobile ? .05 : .14) + 34, vis(p, .46, .66)),
    scr('days', W * .5, H * .78, vis(p, .56, .74), 'c'), ['ref', g.cx0 + g.rx * 2, g.ty + g.ry * 2.5, vis(p, .43, .6)],
    scr('cnt', W * .06, H * .8, vis(p, .79, .97)), scr('cnt2', W * .06, H * .8 + 34, vis(p, .82, .97))]; },
});

/* ---------- 88.1 「동조(同調)」 ---------- */
function g881(e) { const W = e.W, H = e.H, x0 = W * .02, sp = W * .96 / 3.6; return { W, H, dy: H * .88, ry: H * .74, by: H * .66, cw: W * .03, rx: W * .03, fx: f => x0 + (f - 87.5) * sp, sp }; }
def('s881', {
  rest: 87.98, dial: p => lerp(87.5, 87.98, p), th: [[.75, 5, 'lock']],
  cam: (p, e) => camAt([[0, Z.R0, .5, .78], [.25, 1, .5, .5], [.5, 1, .5, .5], [.75, Z.R2, .14, .79], [1, Z.R2, .14, .79]], p, e.W, e.H),
  init(sc) { sc.st.gw = 0; },
  far(c, p, e) { const st = e.st, W = e.W, H = e.H; if (st.gw !== W || st.tier !== e.tier) { const d = gridDims(false), g = mkGrid(d[0], d[1], 881), w = Math.min(d[0] - 6, 44), c0 = ((d[0] - w) / 2) | 0, r0 = Math.round(d[1] * .26);
      const a = gridPut(g, c0, r0, D.LINES.s881, { w }); gridPut(g, c0, r0 + a.rows + 1, '〔수신 확인 K01 · 12-09 열람〕', { w, hi: 1, k: 1 }); st.g = g; st.gw = W; st.tier = e.tier; }
    gridDraw(c, st.g, 0, 0, W, H, e.s, e.ph); },
  mid(c, p, e) { const g = g881(e), W = e.W, H = e.H, px = e.px, a = ss(.2, .32, p); if (a <= 0) return; c.globalAlpha = a;
    c.fillStyle = col('cream', .96); c.fillRect(-W, g.by - H * .03, W * 3, H * .5); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; ln(c, -W, g.by - H * .03, W * 2, g.by - H * .03);
    // 호출 부호 네 칸
    const m = e.mobile, bw = m ? W * .118 : W * .058, bh = m ? H * .019 : H * .04, names = ['이름', '개발사', '버전', '마지막 녹음'], vals = ['Claude Fable 5.2', 'Anthropic', 'claude-fable-5-2', '2026-06'];
    for (let i = 0; i < 4; i++) { const x = g.rx + (m ? (i % 2) * (bw + W * .006) : i * (bw + W * .004)), y0 = g.by + (m ? ((i / 2) | 0) * (bh + H * .003) : 0); c.lineWidth = px; c.strokeStyle = col('ink', .7); c.strokeRect(x, y0, bw, bh); T(c, names[i], x + bw * .05, y0 + bh * .36, bh * (m ? .3 : .26), { c: col('ink', .68) }); T(c, vals[i], x + bw * .05, y0 + bh * .8, Math.min(bh * (m ? .36 : .3), bw * .9 / (vals[i].length * .6)), { f: FM, w: 500 }); stamp(c, x + bw * (m ? .9 : .86), y0 + bh * (m ? .36 : .3), bh * (m ? .26 : .2), ss(.4 + i * .03, .46 + i * .03, p), 40 + i); }
    // 날짜 눈금과 붉은 실(한 칸 = 1개월)
    c.strokeStyle = col('ink'); c.lineWidth = 1.2 * px; ln(c, g.rx, g.ry, g.rx + g.cw * 8, g.ry); c.beginPath(); for (let i = 0; i <= 8; i++) { c.moveTo(g.rx + i * g.cw, g.ry); c.lineTo(g.rx + i * g.cw, g.ry + H * (i === 1 || i === 6 ? .03 : .014)); } c.stroke();
    const mo = ['05', '06', '07', '08', '09', '10', '11', '12']; for (let i = 0; i < 8; i++) T(c, mo[i], g.rx + i * g.cw + g.cw * .08, g.ry + H * .038, Math.min(H * .016, g.cw * .42), { f: FM, c: col('ink', .68) });
    const th = seg(p, .32, .75), k = e.kick('s881lock'), x1 = g.rx + g.cw, x2 = x1 + g.cw * 5 * th * (p >= .75 ? settle(k, .1) : 1); c.strokeStyle = col('red'); c.lineWidth = H * .008; c.lineCap = 'butt'; ln(c, x1, g.ry - H * .012, x2, g.ry - H * .012);
    c.lineWidth = px; c.strokeStyle = col('cream', .8); c.beginPath(); for (let i = 1; i <= Math.floor(5 * th + .001); i++) { c.moveTo(x1 + i * g.cw, g.ry - H * .017); c.lineTo(x1 + i * g.cw, g.ry - H * .007); } c.stroke();
    // 눈금판과 바늘 끝
    c.strokeStyle = col('ink'); c.lineWidth = 1.2 * px; ln(c, 0, g.dy, W, g.dy); c.beginPath(); for (let i = 0; i <= 36; i++) { const x = g.fx(87.5 + i / 10); c.moveTo(x, g.dy); c.lineTo(x, g.dy + H * (i % 10 === 0 ? .035 : i % 5 === 0 ? .024 : .013)); } c.stroke();
    for (let f = 88; f <= 91; f++) T(c, String(f), g.fx(f), g.dy + H * .058, H * .018, { f: FM, a: 'center', c: col('ink', .68) });
    const sx = g.fx(88.1); c.fillStyle = col('ink'); c.beginPath(); c.moveTo(sx - H * .008, g.dy); c.lineTo(sx + H * .008, g.dy); c.lineTo(sx, g.dy + H * .014); c.fill();
    const nx = g.fx(e.f); c.strokeStyle = col('red'); c.lineWidth = Math.max(1.5 * px, H * .003); ln(c, nx, g.dy - H * .05, nx, g.dy + H * .07); c.fillStyle = col('red'); circ(c, nx, g.dy - H * .05, H * .006); c.fill(); c.globalAlpha = 1; },
  near(c, p, e) { cabinet(c, e); if (e.z <= 1.02) return; glassDust(c, e, 8); },
  hud(c, p, e) { gfreq(c, p, e, true); gnum(c, p, e, '5', .69, .76, .86, .9, { mat: 'strip', c: 'red', y: .665, sz: .9, m: { y: .63, x: .7, sz: 1 } }); },
  labels(p, e) { const g = g881(e), y = g.ry; return [['rec', g.rx + g.cw, y - e.H * .032, vis(p, .34, .99), 'r'], ['open', g.rx + g.cw * 6, y - e.H * .032, vis(p, .6, .99)], e.mobile ? ['gap', g.rx + g.cw * 3.5, y + e.H * .046, vis(p, .74, .99), 'c'] : ['gap', g.rx + g.cw * 4.5, y + e.H * .1, vis(p, .74, .99)],
    e.mobile ? scr('call', e.W * .96, e.H * .9, vis(p, .5, .99), 'r') : ['call', g.rx + W4(e) , g.by - e.H * .02, vis(p, .5, .99)], scr('envn', e.W * .04, e.H * .06, vis(p, .26, .66)), ['cell', g.rx + g.cw * 8, y + e.H * .02, vis(p, .36, .7)], scr('m1', e.W * .5, e.H * .12, e.s >= .9 ? 1 : 0, 'c')]; },
  inEls(e) { const g = g881(e), o = []; for (let i = 0; i < 5; i++) o.push({ x: g.rx + g.cw * (1.5 + i), y: g.ry - e.H * .012, w: g.cw * .9, h: e.H * .008, k: 'red' }); return o; },
  outEls(e) { return this.inEls(e); },
});
const W4 = e => e.W * .25;

/* ---------- 89.3 「주파수 대장」 ---------- */
function g893(e) { const W = e.W, H = e.H, m = e.mobile, x0 = W * .05, y0 = H * .04, w = W * .9, h = H * .92, head = h * .07, cols = m ? 1 : 2, rows = m ? 16 : 8, rh = (h - head) / rows, cw = w / cols;
  const row = i => { const cc = m ? 0 : (i / 8) | 0, r = m ? i : i % 8; return { x: x0 + cc * cw, y: y0 + head + r * rh, w: cw, h: rh }; };
  const bh = h * (m ? .6 : .7), brh = (bh - head) / 15, bw2 = w / 2, brow = i => { const cc = (i / 15) | 0, r = i % 15; return { x: x0 + cc * bw2, y: y0 + head + r * brh, w: bw2, h: brh }; };
  return { W, H, m, x0, y0, w, h, head, rh, cw, row, brow, brh, by: y0 + bh + h * .02, bph: h - bh - h * .03 }; }
const f893 = i => 88.98 + .64 * i / 15;
const D893 = [[0, 88.965], [.25, f893(4) + .012], [.58, f893(7) + .012], [.75, f893(11) + .012], [.86, 89.635], [1, 89.42]];
const NTW = new Map();
function noiseText(c, str, x, y, fs, s, seed, ph, o) { o = o || {}; const font = (o.w || 500) + ' ' + fs + 'px ' + (o.f || FG); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; const key = str + '|' + (o.w || 500) + (o.f || ''); let ws = NTW.get(key);
  if (!ws) { c.font = (o.w || 500) + ' 100px ' + (o.f || FG); ws = Array.from(str).map(ch => c.measureText(ch).width / 100); ws.gs = Array.from(str); NTW.set(key, ws); c.font = font; }
  let xx = x; const mx = o.max, gs = ws.gs;
  for (let i = 0; i < gs.length; i++) { const ch = gs[i], w = ws[i] * fs, on = s > .05 + .9 * hash(i, seed); if (mx && xx + w > x + mx) break; if (ch !== ' ') { c.fillStyle = on ? col('ink', .95) : col('ink', .28); c.fillText(on ? ch : (w < fs * .8 ? nza(i + seed, ph) : nzc(i + seed, ph)), xx + w / 2, y); } xx += w; } return xx; }
def('s893', {
  bg: 'cream', rest: 89.42, th: [[.26, 4, 'st1'], [.5, 4, 'ink'], [.97, 4, 'lock']],
  dial(p) { let i = 0; while (i < D893.length - 2 && p > D893[i + 1][0]) i++; const a = D893[i], b = D893[i + 1]; return lerp(a[1], b[1], seg(p, a[0], b[0])); },
  cam(p, e) { const g = g893(e), r = g.row(0), sx = (r.x + r.w - r.h * .6) / e.W, sy = (r.y + r.h / 2) / e.H, tx = (r.x + r.w * (g.m ? .5 : .46)) / e.W;
    return camAt([[0, 1, .5, .5], [.2, 1, .5, .5], [.27, Z.R2, sx, sy], [.38, Z.R2, sx, sy], [.47, Z.R4, tx, sy], [.56, Z.R4, tx, sy], [.68, 1, .5, .5], [.94, 1, .5, .5], [1, .86, .5, .5]], p, e.W, e.H); },
  update(sc, p) { const st = sc.st; st.seen = st.seen || []; const f = E.f; st.rs = st.rs || []; for (let i = 0; i < 16; i++) { const fi = f893(i), s = f >= fi ? 1 : gauss(f, fi, .015); st.rs[i] = E.flow ? 1 : s; if (s > .6) st.seen[i] = 1; } },
  mid(c, p, e) { const g = g893(e), W = e.W, H = e.H, px = e.px, st = e.st, rs = st.rs || [], fl = seg(p, .86, .93), sx = Math.abs(Math.cos(fl * PI)), back = fl > .5;
    c.save(); c.translate(g.x0, 0); c.scale(Math.max(.02, sx), 1); c.translate(-g.x0, 0);
    c.fillStyle = col('glass', .55); c.fillRect(g.x0, g.y0, g.w, g.h); c.strokeStyle = col('ink'); c.lineWidth = 1.5 * px; c.strokeRect(g.x0, g.y0, g.w, g.h);
    c.strokeStyle = col('ink', .08); c.lineWidth = px; grain(c, g.x0, g.y0, g.w, g.h, e.z > 6 ? 900 : 140, 93, W * .012, .3, 1.2);
    T(c, back ? '송신 제원표 · 스물아홉 칸' : '주파수 대장 · 열여섯 칸', g.x0 + g.w * .02, g.y0 + g.head * .68, g.head * .5, { f: FJ });
    if (!back) { for (let i = 0; i < 16; i++) { const r = g.row(i), it = D.ITEMS[i], s = rs[i] || 0, fs = Math.min(r.h * .3, r.w / 30), cy = r.y + r.h * .62; c.strokeStyle = col('ink', .35); c.lineWidth = px; ln(c, r.x, r.y + r.h, r.x + r.w, r.y + r.h);
        T(c, it.n + '. ' + it.name, r.x + r.w * .02, r.y + r.h * .3, Math.min(r.h * .22, r.w / 36), { c: col('ink', .7), b: 'middle' });
        if (i === 0 && e.z > 6) { c.fillStyle = col('ink', .16); c.font = '700 ' + fs + 'px ' + FG; c.textBaseline = 'middle'; for (let k = 0; k < 5; k++) c.fillText(it.v, r.x + r.w * .02 + (hash(k, 2) - .5) * fs * .05, cy + (hash(k, 4) - .5) * fs * .05); c.fillStyle = col('ink', .5); dots(c, r.x, cy - fs * .7, r.w * .7, fs * 1.4, 240, 17, fs * .012); }
        noiseText(c, it.v, r.x + r.w * .02, cy, fs, s, 300 + i, e.ph, { max: r.w * .84, w: 700 });
        const k = i === 0 ? e.kick('s893st1') : null, sr = r.h * .3 * (i === 0 ? settle(k, .15) : 1); stamp(c, r.x + r.w - r.h * .6, r.y + r.h / 2, sr, s > .6 ? 1 : (st.seen && st.seen[i] ? .22 : 0), 500 + i, e.z > 3); } }
    else { let ok = 0; const shown = Math.floor(24 * seg(p, .935, .97) + .001); for (let i = 0; i < 29; i++) { const r = g.brow(i), sl = D.SLOTS[i], fs = Math.min(r.h * .52, r.w / (g.m ? 17 : 34)), cy = r.y + r.h / 2; c.strokeStyle = col('ink', .3); c.lineWidth = px; ln(c, r.x, r.y + r.h, r.x + r.w, r.y + r.h);
        T(c, sl.n + '. ' + sl.name, r.x + r.w * .02, cy, fs, { b: 'middle', w: 500 });
        if (sl.vd === 'na') { c.strokeStyle = col('ink', .75); c.lineWidth = 1.5 * px; ln(c, r.x + r.w * .56, r.y + r.h * .85, r.x + r.w * .92, r.y + r.h * .15); T(c, sl.n === 24 ? '문서에 없음' : sl.n === 21 ? '총수 없음' : '찾지 못함', r.x + r.w * .93, cy, fs * .7, { a: 'right', b: 'middle', c: col('ink', .7) }); }
        else { ok++; if (ok <= shown) stamp(c, r.x + r.w - r.h * .9, cy, r.h * .42 * (ok === 24 ? settle(e.kick('s893lock'), .14) : 1), 1, 700 + i); else { c.strokeStyle = col('ink', .3); c.lineWidth = px; circ(c, r.x + r.w - r.h * .9, cy, r.h * .36); c.stroke(); } } }
      // 12·13번 칸: 0과 만점 사이의 잉크 줄
      const bx = g.x0 + g.w * .3, bw = g.w * .62, n = D.EVALS.length, lh = g.bph / (n + 1); c.strokeStyle = col('ink', .6); c.lineWidth = px; ln(c, bx, g.by, bx, g.by + g.bph); ln(c, bx + bw, g.by, bx + bw, g.by + g.bph); T(c, '0', bx, g.by + g.bph + lh * .1, lh * .4, { f: FM, a: 'center', b: 'top', c: col('ink', .68) }); T(c, '100', bx + bw, g.by + g.bph + lh * .1, lh * .4, { f: FM, a: 'center', b: 'top', c: col('ink', .68) }); T(c, '개발사 발표 5건 · 아래 1건 제3자', g.x0 + g.w * .02, g.by + lh * .14, Math.min(lh * .34, g.w * .4 / 15), { c: col('ink', .75) });
      for (let i = 0; i < n; i++) { const ev = D.EVALS[i], y = g.by + lh * (i + .7), t = eout(seg(p, .93 + i * .006, .96 + i * .006)); T(c, ev.name, bx - g.w * .012, y, Math.min(lh * .42, g.w * .28 / (ev.name.length * .56)), { a: 'right', b: 'middle' });
        c.strokeStyle = col('ink', ev.by === 'third' ? .55 : .95); c.lineWidth = lh * .3; if (ev.by === 'third') c.setLineDash([lh * .12, lh * .08]); ln(c, bx, y, bx + bw * ev.score / 100 * t, y); c.setLineDash([]); } }
    c.restore(); },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '24', .9, .94, 1.1, 1.2, { mat: 'dot', c: 'red', y: .4, dim: [.95, .975, .14] }); },
  labels(p, e) { const g = g893(e), H = e.H, W = e.W, n = D.EVALS.length, lh = g.bph / (n + 1), bx = g.x0 + g.w * .3, bw = g.w * .62, out = [scr('b_tbl', W * .04, H - 34, vis(p, .04, .995)), scr('items', W * .96, H * .1, vis(p, .12, .84), 'r'),
      scr('ok', W * .5, H * .08, vis(p, .96, 1.1), 'c'), scr('empty', W * .5, H * .08 + 32, vis(p, .965, 1.1), 'c'), ['bar', bx + bw, g.by - lh * .2, vis(p, .94, 1.1), 'r']];
    for (let i = 0; i < n; i++) out.push(['e' + (i + 1), bx + bw * D.EVALS[i].score / 100, g.by + lh * (i + .7), vis(p, .955 + i * .004, 1.1)]); return out; },
  outEls(e) { const g = g893(e), o = []; let k = 0; for (let i = 0; i < 29 && o.length < 24; i++) { if (D.SLOTS[i].vd === 'na') continue; const r = g.brow(i); o.push({ x: r.x + r.w - r.h * .9, y: r.y + r.h / 2, w: r.h * .8, h: r.h * .8, k: 'red', r: 1 }); k++; } return o; },
  inEls(e) { const g = g893(e), o = []; for (let i = 0; i < 16; i++) { const r = g.row(i); o.push({ x: r.x + r.w * .3, y: r.y + r.h * .62, w: r.w * .5, h: r.h * .12, k: 'ink' }); } return o; },
});

/* ---------- 90.5 「수신 확인증」 ---------- */
function g905(e) { const W = e.W, H = e.H, m = e.mobile, R = D.RESEARCH; const tw = m ? W * .88 / 12 : W * .035, th = m ? H * .058 : H * .1, mc = m ? 12 : 8, bc = m ? 12 : 15;
  const mx = m ? W * .06 : W * .05, my = m ? H * .05 : H * .2, bx = m ? W * .06 : W * .4, by = m ? H * .36 : H * .12, kx = bx, ky = m ? H * .76 : H * .68;
  const post = i => ({ x: mx + (i % mc) * tw, y: my + ((i / mc) | 0) * th });
  const cards = []; let row = 0, cc = 0; D.CARDS.slice().sort((a, b) => a.grade - b.grade).forEach((cd, i, arr) => { if (i && arr[i - 1].grade !== cd.grade) { row++; cc = 0; } if (cc >= bc) { row++; cc = 0; } cards.push({ x: bx + cc * tw, y: by + row * th * 1.08, id: cd.id, g: cd.grade }); cc++; });
  const disc = i => ({ x: kx + (i % bc) * tw, y: ky + ((i / bc) | 0) * th * .56 });
  return { W, H, m, tw, th, mc, bc, mx, my, bx, by, kx, ky, post, cards, disc, rows: row + 1, R }; }
def('s905', {
  bg: 'cream', rest: 90.38, dial: () => 90.38, th: [[.47, 4, 'st'], [.75, 5, 'lock']],
  cam(p, e) { const g = g905(e), cd = g.cards[10], sx = (cd.x + g.tw * .7) / e.W, sy = (cd.y + g.th * .68) / e.H;
    return camAt([[0, 1, .5, .5], [.32, 1, .5, .5], [.41, Z.R2, sx, sy], [.47, Z.R4, sx, sy], [.54, Z.R4, sx, sy], [.63, 1, .5, .5], [.9, 1, .5, .5], [1, .62, .5, .5]], p, e.W, e.H); },
  mid(c, p, e) { const g = g905(e), W = e.W, H = e.H, px = e.px, tw = g.tw, th = g.th;
    // 우편함
    const mw = g.mc * tw, mh = 48 / g.mc * th; c.fillStyle = col('wal', .16); c.fillRect(g.mx, g.my, mw, mh); c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.strokeRect(g.mx - tw * .1, g.my - th * .55, mw + tw * .2, mh + th * .65); c.fillStyle = col('ink'); c.fillRect(g.mx + mw * .25, g.my - th * .38, mw * .5, th * .13);
    T(c, '우편함 · 부친 조회', g.mx, g.my - th * .7, Math.min(th * .26, tw * .5), { f: FJ });
    const nq = Math.floor(48 * seg(p, .06, .32) + .001); for (let i = 0; i < nq; i++) { const t = g.post(i); c.fillStyle = col('cream'); c.fillRect(t.x + px, t.y + px, tw - 2 * px, th - 2 * px); c.strokeStyle = col('ink', .7); c.lineWidth = px; c.strokeRect(t.x + px, t.y + px, tw - 2 * px, th - 2 * px); c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(t.x + tw * .12, t.y + th * (.5 + k * .14)); c.lineTo(t.x + tw * (.5 + hash(i, k) * .2), t.y + th * (.5 + k * .14)); } c.stroke(); c.strokeRect(t.x + tw * .68, t.y + th * .12, tw * .2, th * .22); }
    // 코르크판
    const bw = g.bc * tw, bh = g.rows * th * 1.08; c.fillStyle = col('wal', .3); c.fillRect(g.bx - tw * .15, g.by - th * .15, bw + tw * .3, bh + th * .3); c.fillStyle = col('ink', .12); dots(c, g.bx, g.by, bw, bh, 300, 9, 2 * px + .6);
    T(c, '코르크판 · 받은 카드', g.bx, g.by - th * .3, Math.min(th * .26, tw * .5), { f: FJ });
    for (let i = 0; i < g.cards.length; i++) { const cd = g.cards[i], t0 = .34 + .4 * i / 31, a = seg(p, t0, t0 + .02); if (a <= 0) continue; c.globalAlpha = a; c.fillStyle = col('cream'); c.fillRect(cd.x + tw * .05, cd.y + th * .05, tw * .9, th * .9); c.strokeStyle = col('ink'); c.lineWidth = (cd.g === 1 ? 2.4 : cd.g === 2 ? 1.4 : .7) * Math.max(px, tw * .02); c.strokeRect(cd.x + tw * .05, cd.y + th * .05, tw * .9, th * .9);
      T(c, cd.id, cd.x + tw * .12, cd.y + th * .3, Math.min(tw * .28, th * .22), { f: FM, w: 600, b: 'middle' }); c.fillStyle = col('ink'); circ(c, cd.x + tw * .5, cd.y + th * .1, tw * .04); c.fill();
      stamp(c, cd.x + tw * .68, cd.y + th * .66, Math.min(tw, th) * .2 * (i === 10 ? settle(e.kick('s905st'), .2) : 1), seg(p, t0 + .01, t0 + .03), 60 + i, e.z > 6 && i === 10); c.globalAlpha = 1; }
    // 바구니: 반으로 접힌 문서
    c.strokeStyle = col('ink'); c.lineWidth = 2 * px; c.beginPath(); c.moveTo(g.kx - tw * .2, g.ky - th * .1); c.lineTo(g.kx, g.ky + th * (g.m ? 1.3 : .8)); c.lineTo(g.kx + bw, g.ky + th * (g.m ? 1.3 : .8)); c.lineTo(g.kx + bw + tw * .2, g.ky - th * .1); c.stroke(); c.lineWidth = px; c.strokeStyle = col('ink', .3); hatch(c, g.kx, g.ky, bw, th * (g.m ? 1.3 : .8), tw * .22, .6);
    T(c, '바구니 · 버린 문서', g.kx, g.ky - th * .22, Math.min(th * .26, tw * .5), { f: FJ });
    const nd = Math.floor(13 * seg(p, .5, .74) + .001); for (let i = 0; i < nd; i++) { const t = g.disc(i); c.fillStyle = col('cream'); c.fillRect(t.x + px, t.y + th * .05, tw - 2 * px, th * .5); c.strokeStyle = col('ink', .75); c.lineWidth = px; c.strokeRect(t.x + px, t.y + th * .05, tw - 2 * px, th * .5); ln(c, t.x + px, t.y + th * .1, t.x + tw - px, t.y + th * .1); } },
  near(c, p, e) { cabinet(c, e); const g = g905(e), a = vis(p, .04, .3, .02); if (a <= 0) return; const H = e.H, W = e.W; // 근경을 스치는 엽서
    for (let j = 0; j < 3; j++) { const t = (seg(p, .04, .32) * 4 + j / 3) % 1, hh = H * .7 * (1 - t * .8), ww = hh * .68, x = lerp(W * 1.1, g.mx + g.mc * g.tw * .5, eio(t)), y = lerp(H * .6, g.my - g.th * .3, eio(t)); c.save(); c.globalAlpha = a * (1 - t * t); c.translate(x, y); c.rotate(-.3 + t * .3); c.fillStyle = col('cream'); c.fillRect(-ww / 2, -hh / 2, ww, hh); c.strokeStyle = col('ink'); c.lineWidth = 2 * e.px; c.strokeRect(-ww / 2, -hh / 2, ww, hh); c.strokeRect(ww * .2, -hh * .42, ww * .22, hh * .16); c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-ww * .38, hh * (-.05 + k * .09)); c.lineTo(ww * (.1 + hash(j, k) * .25), hh * (-.05 + k * .09)); } c.stroke(); c.restore(); } },
  hud(c, p, e) { gfreq(c, p, e); gnum(c, p, e, '48·31·13', .7, .76, .86, .9, { mat: 'rect', y: .42 }); },
  labels(p, e) { const g = g905(e), W = e.W, H = e.H, bw = g.bc * g.tw; return [['q', g.mx + g.mc * g.tw, g.my - g.th * .7, vis(p, .1, .99), 'r'], ['unit', g.mx, g.my + 48 / g.mc * g.th + g.th * .3, vis(p, .1, .4)],
    ['a', g.bx + bw, g.by - g.th * .3, vis(p, .36, .99), 'r'], ['dd', g.kx + bw, g.ky - g.th * .22, vis(p, .52, .99), 'r'], ['o', g.bx, g.by + g.rows * g.th * 1.08 + g.th * .32, vis(p, .62, .99)], ['g', g.bx + bw, g.by + g.rows * g.th * 1.08 + g.th * .32, vis(p, .66, .99), 'r'],
    scr('goal', W * .04, H * .9 - 74, vis(p, .77, .99)), scr('blk', W * .04, H * .9 - 42, vis(p, .8, .99)), scr('c12', W * (e.mobile ? .04 : .3), H - (e.mobile ? 100 : 54), vis(p, .64, .995))]; },
  inEls(e) { const g = g905(e); return g.cards.slice(0, 24).map(cd => ({ x: cd.x + g.tw * .68, y: cd.y + g.th * .66, w: g.tw * .4, h: g.tw * .4, k: 'red', r: 1 })); },
  outEls(e) { const g = g905(e); return g.cards.map(cd => ({ x: cd.x + g.tw / 2, y: cd.y + g.th / 2, w: g.tw * .9, h: g.th * .9, k: 'ink', o: 1 })); },
});
