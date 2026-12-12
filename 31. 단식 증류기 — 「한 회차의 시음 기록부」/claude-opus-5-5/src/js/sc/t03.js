// ── 전환 ㄷ 통 굴리기: 묶음 III에서 IV로 ─────────────────────────────
// 앞 절반은 S-11의 월드다. 정류탑 옆 출입구 앞으로 빈 오크통이 굴러 와 서고, 공비점의 토큰 한 방울이 마개 구멍 가장자리로 옮겨 앉는다.
// 카메라가 마구리로 다가가 마구리(지름 = 화면 대각선의 1.3배)가 화면을 덮는 동안(p 0.42-0.58) 스텐실 판으로 IV를 칠하고, 그 뒤에서 월드가 S-12의 충전실로 바뀐다.
// 뒤 절반: 통이 받침대 위를 한 바퀴 굴러 고임목에 멈추고(p 0.8 문턱), 그 충격으로 방울이 실린더에 떨어져 바닥에 퍼지며 S-12의 기준 층이 된다.
// 모든 것을 근경 한 캔버스에 그린다: 두 월드와 통과 방울이 한 카메라로 맞물린다.
(function () {
  const RH1 = 0.022;                                    // S-11 월드의 통 마구리 반지름
  const s11 = () => E.byId['S-11'], s12 = () => E.byId['S-12'];
  const roll = () => TAU * SC['S-12'].geo.RB;           // 한 바퀴 굴러가는 거리
  const dims = (sc) => { const st = !!E.stillWH, W = st ? E.stillWH[0] : E.W, H = st ? E.stillWH[1] : (sc.hs || E.H); return { W, H, S: Math.min(W, H), diag: Math.hypot(W, H), res: st ? 0 : botRes(sc) }; };
  const K = ([q, v]) => [q, distOf(v.s), v.x, v.y];

  // S-11 월드의 통: 0.12-0.22에 왼쪽 밖에서 굴러 와 출입구 앞에 선다(마개 구멍이 위)
  function cask11(p) {
    const D = SC['S-11'].DOOR, xs = (D.x0 + D.x1) / 2, e = sm(inv(0.12, 0.22, p)), x = xs - 0.16 * (1 - e);
    return { x, y: SC['S-11'].FLOOR - 0.006, rh: RH1, phi: (x - xs) / (1.16 * RH1) };
  }
  // S-12 월드의 통: 0.58-0.8에 받침대 위를 한 바퀴 굴러 고임목에 멈춘다(문턱에서 조금 되튄다)
  function cask12(p, th) {
    const G = SC['S-12'].geo, e = sm(inv(0.58, 0.8, p)), x = G.XK - roll() * (1 - e) - Math.max(0, th - 1) * 0.02;
    return { x, y: G.YK, rh: G.RH, phi: (x - G.XK) / G.RB };
  }

  // 카메라: S-11 끝(거리5, 방울) → 출입구(거리2) → 마구리 정면(거리4) | 충전실의 마구리 정면 → S-12 p=0(거리2)
  function camT(sc, p) {
    const { W, H, S, diag, res } = dims(sc), d11 = SC['S-11'], d12 = SC['S-12'], G = d12.geo, r2 = 0.65 * diag;
    if (p < 0.5) {
      const D = d11.DOOR, k1 = cask11(1);
      const bx0 = D.x0 - 0.06, bx1 = -0.02, by0 = D.y0 - 0.05, by1 = d11.FLOOR + 0.035, s1 = Math.min(4, (W - 24) / ((bx1 - bx0) * S), (H - res - 24) / ((by1 - by0) * S));
      const C1 = { s: s1, x: (bx0 + bx1) / 2, y: (by0 + by1) / 2 + res / 2 / (s1 * S) };
      const C2 = { s: r2 / (RH1 * S), x: k1.x, y: k1.y };
      return camAt([[0, d11.cam(s11(), 1)], [0.06, d11.cam(s11(), 1)], [0.22, C1], [0.3, { s: s1 * 1.06, x: C1.x - 0.004, y: C1.y }], [0.42, C2], [0.5, C2]].map(K), p);
    }
    const C3 = d12.cam(s12(), 0), C2 = { s: r2 / (G.RH * S), x: G.XK - roll(), y: G.YK };
    const sm2 = Math.sqrt(C2.s * C3.s), km = cask12(0.68, 0), Cm = { s: sm2, x: km.x + 0.15 * W / (sm2 * S), y: G.YK - 0.004 };
    return camAt([[0.5, C2], [0.58, C2], [0.68, Cm], [0.8, C3], [1, C3]].map(K), p);
  }
  // 그리지 않고 자리만 셈하는 맥락(거대한 숫자를 마구리에 맞출 때)
  function gLite(sc, p) {
    const { W, H, S } = dims(sc), cam = camT(sc, p), k = cam.s * S, par = E.stillWH ? { x: 0, y: 0 } : parOf(sc, 'near'), ox = W / 2 - cam.x * k + par.x, oy = H / 2 - cam.y * k + par.y;
    return { k, W, H, R: { x: 0, y: 0 }, toS: (x, y) => [ox + x * k, oy + y * k] };
  }
  function poseAt(g, p, th) { const k = p < 0.5 ? cask11(p) : cask12(p, th); return SC['S-12'].poseW(g, k.x, k.y, k.rh, k.phi); }

  // 토큰 한 방울: 공비점 → 마개 구멍 가장자리 → (통과 함께 돈다) → 고임목의 충격으로 실린더 아가리 → 바닥에서 퍼진다
  function theDrop(g, p, th, sc) {
    const d11 = SC['S-11'], d12 = SC['S-12'], R = (s11().st && s11().st.R) || 6;
    const rOn = (P) => clamp(0.16 * P.r, 6, 26);
    const onBung = (P) => { const B = d12.bungOf(P), rd = rOn(P), bw = B.r * 0.05; return { x: B.x + B.nx * rd * 0.82 - B.ny * bw, y: B.y + B.ny * rd * 0.82 + B.nx * bw, r: rd, a: B.vis }; };
    let X, Y, r, a = 1, lens = 0;
    if (p < 0.5) {
      const xa = d11.XA(), s0 = g.toS(xa[0], xa[1]), r0 = d11.RD * g.k;
      if (p < 0.1) { X = s0[0]; Y = s0[1]; r = r0; lens = 1; }
      else {
        // 날아가는 동안 카메라가 물러나므로, 출입구 화면(p 0.24)에서 마개 구멍이 설 자리를 겨눈다
        const T = onBung(poseAt(p < 0.24 ? gLite(sc, 0.24) : g, p < 0.24 ? 0.24 : p, 0)), e = sm(inv(0.1, 0.24, p));
        X = lerp(s0[0], T.x, e); Y = lerp(s0[1], T.y, e) - Math.sin(Math.PI * e) * 0.1 * g.H; r = Math.exp(lerp(Math.log(r0), Math.log(T.r), e));
        lens = 1 - smr(0.1, 0.14, p); a = e < 0.98 ? 1 : T.a;
      }
    } else if (p < 0.8) { const T = onBung(poseAt(g, p, 0)); X = T.x; Y = T.y; r = T.r; a = T.a; }
    else {
      // 월드 좌표: 마개 구멍 위에서 튀어 올라 아가리로, 바닥까지 떨어져 퍼진다
      const G = d12.geo, Pw = { x: G.XK, y: G.YK, r: G.RH, vx: G.XK + G.OV[0], vy: G.YK + G.OV[1], rho: G.RHO, phi: 0 };
      const rw = rOn(d12.poseW(g, G.XK, G.YK, G.RH, 0)) / g.k, B = d12.bungOf(Pw), b0 = [B.x, B.y - rw * 0.82];
      let wx, wy, rr = rw;
      if (p < 0.88) { const e = inv(0.8, 0.88, p); wx = lerp(b0[0], G.CX + 0.004, e); wy = lerp(b0[1], G.YM + 0.004, e) - Math.sin(Math.PI * e) * 0.035; }
      else if (p < 0.93) { const e = inv(0.88, 0.93, p); wx = G.CX + 0.004; wy = lerp(G.YM + 0.004, G.YB - rw * 0.9, e * e); }
      else { const e = sm(inv(0.93, 1, p)); wx = G.CX; wy = G.YB - rw * 0.9 * (1 - e); rr = rw * (1 - e); }
      [X, Y] = g.toS(wx, wy); r = rr * g.k;
    }
    if (a < 0.02 || r < 0.6) return;
    const c = g.c; c.save(); c.globalAlpha = a;
    d11.dropAt(g, (X + g.R.x - g.ox) / g.k, (Y + g.R.y - g.oy) / g.k, r / g.k, lens, R);
    c.restore(); g.world();
  }

  // 스텐실 판: 얇은 쇠판에 IV 구멍(거대한 숫자의 모양 그대로), 오른쪽에서 밀려 들어와(0.36-0.42) 칠하는 동안 서 있다가 위로 들린다(0.57-0.61)
  const PL = { cv: null, x: null };
  function plate(g, p, sc) {
    const eIn = sm(inv(0.36, 0.42, p)), eOut = sm(inv(0.57, 0.61, p)); if (eIn <= 0 || eOut >= 1) return;
    const W = g.W, H = g.H, b = !g.still && sc.gnBox ? sc.gnBox.find((x) => x.el.classList.contains('gn')) : null;
    const fs = Math.min(Math.max(72, 0.24 * W), 400), bw = b ? b.w : fs * 1.3, bh = b ? b.h : fs, bcx = b ? b.x + bw / 2 : W / 2, bcy = b ? b.y + bh / 2 : H / 2;
    const pw = Math.round(bw * 1.5 + 40), ph = Math.round(bh * 1.7 + 30), x0 = bcx - pw / 2 + (1 - eIn) * (W / 2 + pw), y0 = bcy - ph / 2 - eOut * (H / 2 + ph);
    const d = g.d, cw = Math.ceil(pw * d), chh = Math.ceil(ph * d);
    if (!PL.cv) { PL.cv = document.createElement('canvas'); PL.x = PL.cv.getContext('2d'); }
    if (PL.cv.width !== cw || PL.cv.height !== chh) { PL.cv.width = cw; PL.cv.height = chh; }
    const x = PL.x; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, pw, ph);
    const gr = x.createLinearGradient(0, 0, pw, ph); gr.addColorStop(0, mix('ink', 'paper', 0.32)); gr.addColorStop(0.45, mix('ink', 'paper', 0.17)); gr.addColorStop(1, mix('ink', 'soot', 0.3));
    x.fillStyle = gr; x.fillRect(0, 0, pw, ph);
    x.strokeStyle = rgba('paper', 0.35); x.lineWidth = 2; x.strokeRect(6, 6, pw - 12, ph - 12);
    x.strokeStyle = rgba('soot', 0.5); x.lineWidth = 1; x.strokeRect(10, 10, pw - 20, ph - 20);
    // 지난 칠이 앉은 자국(판 가장자리와 구멍 둘레)
    const r = rng(3303); for (let i = 0; i < 70; i++) { const a = r() * TAU, rr = (0.3 + r() * 0.45) * Math.min(pw, ph), px = pw / 2 + Math.cos(a) * rr * (pw / ph), py = ph / 2 + Math.sin(a) * rr; x.fillStyle = rgba('amber', 0.05 + r() * 0.12); x.beginPath(); x.arc(px, py, 2 + r() * 9, 0, TAU); x.fill(); }
    for (const [hx, hy] of [[22, 22], [pw - 22, 22]]) { x.fillStyle = mix('soot', 'ink', 0.3); x.beginPath(); x.arc(hx, hy, 7, 0, TAU); x.fill(); x.strokeStyle = rgba('paper', 0.3); x.lineWidth = 1.5; x.stroke(); }
    // 구멍
    x.globalCompositeOperation = 'destination-out';
    if (b && b.mask) x.drawImage(b.mask, (pw - bw) / 2, (ph - bh) / 2, bw, bh);
    else { x.font = `700 ${fs}px ${F.sten}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText('IV', pw / 2, ph / 2 + fs * 0.04); }
    x.globalCompositeOperation = 'source-over';
    const c = g.c; c.save(); SC['S-12'].stagePx(g);
    c.fillStyle = rgba('soot', 0.4); c.fillRect(x0 + 10, y0 + 14, pw, ph);   // 판 그늘
    c.drawImage(PL.cv, x0, y0, pw, ph);
    // 칠을 뿜는 앞: 거대한 숫자의 칠이 쓸고 가는 자리(0.42-0.57)
    const t = inv(0.42, 0.57, p);
    if (t > 0 && t < 1 && eOut <= 0) {
      const fx = bcx - bw / 2 + (t * 1.25 - 0.12) * bw, fy = bcy, mr = 0.42 * bh;
      const mg = c.createRadialGradient(fx, fy, 0, fx, fy, mr); mg.addColorStop(0, rgba('amber', 0.32)); mg.addColorStop(1, rgba('amber', 0));
      c.fillStyle = mg; c.beginPath(); c.arc(fx, fy, mr, 0, TAU); c.fill();
      // 뿜개: 위에서 비스듬히 내려온 구리 주둥이
      c.save(); c.translate(fx + 0.12 * bh, fy - 0.62 * bh); c.rotate(0.5);
      c.fillStyle = mix('cu', 'soot', 0.2); c.fillRect(-0.05 * bh, -0.5 * bh, 0.1 * bh, 0.42 * bh);
      c.beginPath(); c.moveTo(-0.05 * bh, -0.08 * bh); c.lineTo(0.05 * bh, -0.08 * bh); c.lineTo(0.02 * bh, 0); c.lineTo(-0.02 * bh, 0); c.closePath(); c.fillStyle = mix('cu', 'paper', 0.2); c.fill();
      c.restore();
    }
    c.restore(); g.world();
  }

  SC['T-3'] = {
    cam(sc, p) { return camT(sc, p); },
    near(g, p, sc) {
      const d11 = SC['S-11'], d12 = SC['S-12'], c = g.c, th = g.th('chock'), still = !!g.still;
      if (!d11 || !d12 || !d11.paint || !d12.paint) return;
      if (p < 0.5) {
        const sc11 = s11(); d11.paint(g, { sc: sc11, R: (sc11.st && sc11.st.R) || 6, drop: false, rd: p < 0.12 ? d11.RD : 0 }); g.world();
        if (p > 0.11) { const P = poseAt(g, p, 0); c.save(); d12.stagePx(g); d12.caskDraw(c, P, { iv: { a: still && p >= 0.42 ? 1 : 0, px: d12.ivPx(g, P.r) } }); c.restore(); g.world(); }
      } else {
        const ivA = still ? 1 : smr(0.8, 0.84, p);
        d12.paint(g, { sc: s12(), ref: sm(inv(0.93, 1, p)), caskFn: (gg) => { const P = poseAt(gg, p, th); gg.c.save(); d12.stagePx(gg); d12.caskDraw(gg.c, P, { iv: { a: ivA, px: d12.ivPx(gg, P.r) } }); gg.c.restore(); gg.world(); } });
        g.world();
      }
      theDrop(g, p, th, sc);
      plate(g, p, sc);
    },
    // 거대한 숫자 IV는 마구리에 칠해져 통과 함께 움직이고 돈다(칠은 되감아도 남는다). 통이 서면 캔버스의 칠로 넘긴다
    gnXf(sc, b) {
      if (!b.el.classList.contains('gn')) return null;
      const p = sc.pL.near, g = gLite(sc, p), P = poseAt(g, p, sc.thv.chock || 0), { diag } = dims(sc);
      return { m: P.r / (0.65 * diag), a: 1 - smr(0.8, 0.84, p), px: P.x, py: P.y, r: P.phi, cx: 0, cy: 0 };
    },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['공비점의 토큰 한 방울', '출입구 앞의 빈 통, 마개 구멍의 방울', '마구리를 덮은 스텐실 판과 IV', '구르는 통과 열리는 충전실', '희석 실린더 바닥의 기준 층'][i]
  };
})();
