// ── 전환 ㄴ 세이프 덮개: 묶음 II에서 III으로 ─────────────────────────────
// 월드: S-06의 끝 배치를 원점 그대로 둔다(카메라 (−0.1, 0) 거리1에서 시작). 세이프는 Q에 선다.
// S-07의 월드를 O7 = Q − (0, −0.05)로 옮겨 그리므로, 끝(Q, 거리3 · 폰은 거리2.6)이 S-07 p=0과 같은 화면이다.
// 덮개는 카메라 바로 앞의 화면 크기 유리판(화면 좌표)이다. 그 뒤의 중경은 놋쇠 살 사이 판마다 굴절로 휜다.
// 구리 띠 둘(길이 = 8번 원료값, 10번 캐시 읽기 값)은 홈 위에 떠 있다가 덮개 앞을 지나 곡선판의 절단선 자리로 간다.
(function () {
  const Qof = () => (E.W >= E.H ? { x: 0.42, y: 0 } : { x: 0.12, y: 0.5 });
  const O7of = () => { const q = Qof(); return { x: q.x, y: q.y + 0.05 }; };
  const BARS = [0.14, 0.3, 0.7, 0.86];
  const RB = { cv: null, x: null };
  const gnFont = (W) => Math.min(Math.max(72, 0.24 * W), 400);

  // 옮긴 월드에 그리는 맥락(wtext가 ox/oy로 자리를 잡으므로 함께 옮긴다)
  function offG(g, O) {
    const g2 = Object.create(g), d = g.d, k = g.k;
    g2.ox = g.ox + O.x * k; g2.oy = g.oy + O.y * k;
    g2.x0 = g.x0 - O.x; g2.x1 = g.x1 - O.x; g2.y0 = g.y0 - O.y; g2.y1 = g.y1 - O.y; g2.fx = g.fx - O.x; g2.fy = g.fy - O.y;
    g2.world = () => g.c.setTransform(d * k, 0, 0, d * k, d * g2.ox, d * g2.oy);
    g2.toS = (x, y) => g.toS(x + O.x, y + O.y);
    return g2;
  }

  // 카메라: S-06 끝에서 세이프로 다가가며(세이프의 화면 자리가 곧게 가운데로 온다) 거리2, 덮개 뒤에서 거리3
  function camT(p) {
    const q = Qof(), sE = scaleOf(E.mob ? 2.6 : 3), a = sm(inv(0.06, 0.25, p)), b = sm(inv(0.25, 0.42, p));
    const sa = Math.pow(4, a), s = sa * Math.pow(sE / 4, b);
    return { s, x: q.x - (1 - a) * (q.x + 0.1) / sa, y: q.y - (1 - a) * q.y / sa };
  }

  // 덮개의 화면 자리: 위에서 내려와(p 0.08-0.25) 유리 줄 위까지 덮고, p 0.8-0.96에 카메라가 지나가며 커지고 엷어진다
  function lidGeo(g, p) {
    const W = g.W, H = g.H, sh = Math.min(W, H), rowH = g.still ? 0 : E.mob ? Math.min(0.12 * H, 56) : Math.min(0.09 * H, 66);
    const cover = sm(inv(0.08, 0.25, p)), thr = sm(inv(0.8, 0.96, p)), topR = 0.032 * sh, Hl = H - rowH;
    const yb = lerp(-topR, Hl, cover);
    return { W, H, sh, cover, thr, yb, top: yb - Hl, rail: 0.05 * sh, topR, stile: 0.026 * sh, bar: Math.max(10, 0.02 * sh), bars: BARS.map((f) => f * W), m: 1 + 2.4 * thr * thr };
  }
  const tx = (G, x) => G.W / 2 + (x - G.W / 2) * G.m, ty = (G, y) => G.H / 2 + (y - G.H / 2) * G.m;

  // 굴절: 방금 그린 중경을 판마다 가는 띠로 떠서, 판 가운데로 조금 부풀리고 물결지게 다시 그린다
  function refract(g, G) {
    const amt = G.cover * (1 - G.thr); if (amt < 0.02) return;
    const c = g.c, cv = c.canvas, d = g.d, R = g.R;
    const yA = Math.max(0, ty(G, G.top)), yB = Math.min(G.H, ty(G, G.yb - G.rail * 0.5));
    const cy0 = Math.max(0, R.y + yA), cy1 = Math.min(cv.height / d, R.y + yB); if (cy1 - cy0 < 6) return;
    const pw = cv.width, ph = Math.ceil((cy1 - cy0) * d);
    if (!RB.cv) { RB.cv = document.createElement('canvas'); RB.x = RB.cv.getContext('2d'); }
    if (RB.cv.width !== pw || RB.cv.height < ph) { RB.cv.width = pw; RB.cv.height = ph; }
    RB.x.clearRect(0, 0, pw, ph); RB.x.drawImage(cv, 0, Math.round(cy0 * d), pw, ph, 0, 0, pw, ph);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const edges = [0, ...G.bars.map((x) => tx(G, x)), G.W].map((x) => clamp(x, 0, G.W)), n = Math.round(40 + 60 * (g.q == null ? 0.5 : g.q));
    for (let j = 0; j < edges.length - 1; j++) {
      const a = edges[j], b = edges[j + 1], pc = (a + b) / 2, pwid = b - a; if (pwid < 2) continue;
      for (let i = 0; i < n; i++) {
        const sy = ph * i / n, sh2 = ph / n + 1, t = cy0 + sy / d - R.y;
        const mg = 1 + amt * (0.05 + 0.03 * Math.sin(t * 0.006 + j * 1.7)), off = amt * 4 * Math.sin(t * 0.011 + j * 2.3);
        const sw = pwid / mg, sx = pc - sw / 2 + off;
        c.drawImage(RB.cv, sx * d, sy, sw * d, sh2, a * d, Math.round(cy0 * d) + sy, pwid * d, sh2);
      }
    }
    c.restore(); g.world();
  }

  const brass = (c, x0, y0, x1, y1) => { const gr = c.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, mix('brass', 'soot', 0.6)); gr.addColorStop(0.28, mix('brass', 'paper', 0.28)); gr.addColorStop(0.5, mix('brass', 'cu', 0.3)); gr.addColorStop(1, mix('brass', 'soot', 0.62)); return gr; };
  function rivet(c, x, y, r) { c.fillStyle = mix('brass', 'soot', 0.45); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = rgba('paper', 0.55); c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU); c.fill(); }

  // 덮개: 두꺼운 유리, 놋쇠 살 넷, 테, 아래 가로대의 걸쇠와 자물쇠
  function lid(g, G) {
    if (G.cover <= 0 || G.thr >= 1) return;
    const c = g.c, { W, sh } = G, top = G.top, yb = G.yb, h = yb - top;
    c.save(); g.screen(); c.globalAlpha = 1 - G.thr;
    c.translate(W / 2, G.H / 2); c.scale(G.m, G.m); c.translate(-W / 2, -G.H / 2);
    // 유리: 엷은 푸른 기, 판 가장자리 두께, 비스듬한 빛줄기
    c.fillStyle = rgba('paper', 0.07); c.fillRect(0, top, W, h);
    const edges = [0, ...G.bars, W];
    for (let j = 0; j < edges.length - 1; j++) {
      const a = edges[j] + (j ? G.bar / 2 : G.stile), b = edges[j + 1] - (j < edges.length - 2 ? G.bar / 2 : G.stile), e = Math.min(22, (b - a) * 0.2);
      let gr = c.createLinearGradient(a, 0, a + e, 0); gr.addColorStop(0, rgba('soot', 0.42)); gr.addColorStop(1, rgba('soot', 0)); c.fillStyle = gr; c.fillRect(a, top, e, h);
      gr = c.createLinearGradient(b - e, 0, b, 0); gr.addColorStop(0, rgba('paper', 0)); gr.addColorStop(1, rgba('paper', 0.16)); c.fillStyle = gr; c.fillRect(b - e, top, e, h);
    }
    c.save(); c.beginPath(); c.rect(0, top, W, h); c.clip();
    for (const [x, w, al] of [[0.16, 0.07, 0.05], [0.25, 0.012, 0.08], [0.6, 0.1, 0.04], [0.74, 0.016, 0.07]]) { c.fillStyle = rgba('paper', al); c.beginPath(); c.moveTo(x * W, top); c.lineTo((x + w) * W, top); c.lineTo((x + w) * W - 0.45 * h, yb); c.lineTo(x * W - 0.45 * h, yb); c.fill(); }
    c.restore();
    // 놋쇠 살 넷과 테
    for (const bx of G.bars) { c.fillStyle = brass(c, bx - G.bar / 2, 0, bx + G.bar / 2, 0); c.fillRect(bx - G.bar / 2, top, G.bar, h); }
    c.fillStyle = brass(c, 0, top, 0, top + G.topR); c.fillRect(0, top, W, G.topR);
    c.fillStyle = brass(c, 0, 0, G.stile, 0); c.fillRect(0, top, G.stile, h);
    c.fillStyle = brass(c, W, 0, W - G.stile, 0); c.fillRect(W - G.stile, top, G.stile, h);
    c.fillStyle = brass(c, 0, yb - G.rail, 0, yb); c.fillRect(0, yb - G.rail, W, G.rail);
    for (const bx of G.bars) { rivet(c, bx, top + G.topR / 2, G.bar * 0.22); rivet(c, bx, yb - G.rail / 2, G.bar * 0.22); }
    for (const x of [G.stile / 2, W - G.stile / 2]) { rivet(c, x, top + G.topR / 2, G.stile * 0.2); rivet(c, x, yb - G.rail / 2, G.stile * 0.2); }
    latch(c, g, G);
    c.restore(); g.world();
  }
  // 검정관의 걸쇠: 가운데 띠쇠의 경첩에서 내려와 가로대의 고리를 덮고, 자물쇠 고리가 내려앉는다(문턱 p 0.75)
  function latch(c, g, G) {
    const th = g.th('latch'), u = 0.0105 * G.sh, cx = G.W / 2, ry = G.yb - G.rail / 2, hy = ry - 15 * u;
    // 띠쇠(경첩 받침)
    c.fillStyle = brass(c, cx - 2.2 * u, 0, cx + 2.2 * u, 0); c.fillRect(cx - 2.2 * u, hy - 4 * u, 4.4 * u, 3.2 * u); rivet(c, cx - 1.2 * u, hy - 2.4 * u, 0.5 * u); rivet(c, cx + 1.2 * u, hy - 2.4 * u, 0.5 * u);
    // 고리(가로대에 박힌 놋쇠 고리)
    c.strokeStyle = mix('brass', 'soot', 0.25); c.lineWidth = 0.9 * u; c.beginPath(); c.ellipse(cx, ry - 2.6 * u, 1.2 * u, 1.6 * u, 0, Math.PI, TAU); c.stroke();
    // 걸쇠 판: 열림(위로 젖힘) → 닫힘(아래로), 스프링 초과는 조금 더 내려갔다 돌아온다
    const ang = -2.5 * (1 - th);
    c.save(); c.translate(cx, hy - 0.8 * u); c.rotate(ang);
    c.fillStyle = brass(c, -1.9 * u, 0, 1.9 * u, 0); c.beginPath(); c.moveTo(-1.9 * u, 0); c.lineTo(1.9 * u, 0); c.lineTo(1.9 * u, 12.2 * u); c.arc(0, 12.2 * u, 1.9 * u, 0, Math.PI); c.closePath(); c.fill();
    c.strokeStyle = rgba('soot', 0.5); c.lineWidth = 1; c.stroke();
    c.fillStyle = mix('soot', 'ink', 0.4); c.beginPath(); c.ellipse(0, 11.4 * u, 0.7 * u, 1.5 * u, 0, 0, TAU); c.fill();   // 고리가 지나는 틈
    rivet(c, 0, 0.9 * u, 0.7 * u);
    c.restore();
    // 자물쇠: 고리에 걸려 있다가 닫히면 걸쇠 고리가 내려앉는다
    const lk = clamp(th), by = ry - 0.2 * u, bw = 6.4 * u, bh = 5.4 * u, lift = (1 - lk) * 2.4 * u;
    c.strokeStyle = mix('paper', 'soot', 0.35); c.lineWidth = 1.1 * u; c.beginPath();
    c.moveTo(cx - 1.9 * u, by); c.lineTo(cx - 1.9 * u, by - 3.2 * u - lift); c.arc(cx, by - 3.2 * u - lift, 1.9 * u, Math.PI, 0); c.lineTo(cx + 1.9 * u, by - (lk > 0.98 ? 0 : 1.2 * u) - lift * 0.4); c.stroke();
    c.fillStyle = brass(c, cx - bw / 2, 0, cx + bw / 2, 0); c.beginPath(); c.moveTo(cx - bw / 2, by); c.lineTo(cx + bw / 2, by); c.lineTo(cx + bw / 2, by + bh - u); c.quadraticCurveTo(cx + bw / 2, by + bh, cx + bw / 2 - u, by + bh); c.lineTo(cx - bw / 2 + u, by + bh); c.quadraticCurveTo(cx - bw / 2, by + bh, cx - bw / 2, by + bh - u); c.closePath(); c.fill();
    c.strokeStyle = rgba('soot', 0.55); c.lineWidth = 1; c.stroke();
    c.fillStyle = mix('soot', 'ink', 0.3); c.beginPath(); c.arc(cx, by + bh * 0.42, 0.75 * u, 0, TAU); c.fill(); c.fillRect(cx - 0.3 * u, by + bh * 0.42, 0.6 * u, 1.6 * u);
  }

  // 구리 띠 둘: ① 홈 위에 뜬 자리(월드) → ② 덮개 앞(화면, III의 양옆에 세로로) → ③ 곡선판 절단선(S-07 월드)
  function stripState(g, p) {
    const s6 = SC['S-06'], s7 = SC['S-07']; if (!s6 || !s6.geo || !s7 || !s7.cutAt) return [];
    const geo = s6.geo(), L = geo.L, U = L.U, O7 = O7of();
    const lens = [geo.v8 != null ? geo.v8 * U : 4 * U, geo.c10 ? geo.c10.cacheRead * U : 0.2 * U];
    const ths = [geo.GA.h * 0.7, geo.GB.h * 0.7], gys = [L.y0 + geo.GA.d, L.y0 + geo.GB.d];
    const sh = Math.min(g.W, g.H), hx = Math.min(0.9 * gnFont(g.W) + 0.06 * g.W, 0.4 * g.W), lenS = 0.4 * g.H;
    const fy = [L.y0 - 0.07, L.y0 - 0.105];   // 단면 위 눈금자보다 높이 떠 있는 자리
    const e1 = sm(inv(0.03, 0.3, p)), e2 = sm(inv(0.82, 1, p)), lg = (a, b, t) => Math.exp(lerp(Math.log(Math.max(a, 0.5)), Math.log(Math.max(b, 0.5)), t));
    return [0, 1].map((i) => {
      // 출발점은 p=0 화면에 고정한다: 카메라가 세이프로 다가가는 동안 띠는 카메라 곁에 떠서 따라온다
      const c0 = camT(0), k0 = c0.s * sh, w0 = [g.W / 2 + (L.x0 + lens[i] / 2 - c0.x) * k0, g.H / 2 + (fy[i] - c0.y) * k0];
      const A0 = { x: w0[0], y: w0[1], a: 0, l: lens[i] * k0, t: ths[i] * k0 };
      const A1 = { x: g.W / 2 + (i ? hx : -hx), y: g.H * 0.46, a: Math.PI / 2, l: lenS * lens[i] / lens[0], t: Math.max(9, 0.022 * sh) };
      const ct = s7.cutAt(i + 1), w2 = g.toS(O7.x + ct.x, O7.y + (ct.y0 + ct.y1) / 2);
      const A2 = { x: w2[0], y: w2[1], a: Math.PI / 2, l: (ct.y1 - ct.y0) * g.k, t: ct.w * g.k };
      const [P, Qs, e] = e2 > 0 ? [A1, A2, e2] : [A0, A1, e1];
      const arc = Math.sin(Math.PI * e) * (e2 > 0 ? -0.06 : -0.1) * g.H;
      return { x: lerp(P.x, Qs.x, e), y: lerp(P.y, Qs.y, e) + arc, a: lerp(P.a, Qs.a, e), l: lg(P.l, Qs.l, e), t: lg(P.t, Qs.t, e), tag: i ? '10번' : '8번', tagA: 1 - e2 };
    });
  }
  // S-06 끝(p 0.9-1): 깎여 나온 띠가 홈에서 떠올라 이 전환 p=0의 자리(A0)에 선다. rise 0 = 홈 안, 1 = 뜬 자리
  function chips(g, rise) {
    const S = stripState(g, 0); if (!S.length) return;
    const geo = SC['S-06'].geo(), L = geo.L, gys = [L.y0 + geo.GA.d, L.y0 + geo.GB.d], c0 = camT(0), k0 = c0.s * Math.min(g.W, g.H);
    const e = sm(rise);
    drawStrips(g, S.map((s, i) => ({ ...s, y: lerp(g.H / 2 + (gys[i] - c0.y) * k0, s.y, e), tagA: smr(0.4, 0.9, rise) })));
  }
  function strips(g, p) { drawStrips(g, stripState(g, p)); }
  function drawStrips(g, S) {
    if (!S.length) return;
    const c = g.c; c.save(); g.screen();
    for (const s of S) {
      c.save(); c.translate(s.x, s.y); c.rotate(s.a);
      c.fillStyle = rgba('soot', 0.38); c.fillRect(-s.l / 2 + 0.25 * s.t, -s.t / 2 + 0.35 * s.t, s.l, s.t);
      const gr = c.createLinearGradient(0, -s.t / 2, 0, s.t / 2); gr.addColorStop(0, mix('cu', 'soot', 0.55)); gr.addColorStop(0.3, mix('cu', 'paper', 0.18)); gr.addColorStop(0.55, mix('cu', 'soot', 0.12)); gr.addColorStop(1, mix('cu', 'soot', 0.68));
      c.fillStyle = gr; c.fillRect(-s.l / 2, -s.t / 2, s.l, s.t);
      const cutW = Math.min(3, s.l * 0.12); c.fillStyle = mix('cu', 'paper', 0.55); c.fillRect(-s.l / 2, -s.t / 2, cutW, s.t); c.fillRect(s.l / 2 - cutW, -s.t / 2, cutW, s.t);   // 갓 깎인 양끝
      c.restore();
      if (s.tagA > 0.02) {
        // 띠가 누워 있으면 오른쪽 끝에(홈의 새김 글씨처럼), 서 있으면 위에
        const fs = clamp(0.016 * Math.min(g.W, g.H), 11, 15), lie = Math.abs(Math.cos(s.a)) > 0.7;
        c.globalAlpha = s.tagA; c.font = `400 ${fs}px ${F.mono}`; c.fillStyle = PAL.paper;
        if (lie) { c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s.tag, s.x + Math.abs(Math.cos(s.a)) * s.l / 2 + 8, s.y); }
        else { const vy = Math.abs(Math.sin(s.a)) * s.l / 2 + Math.abs(Math.cos(s.a)) * s.t / 2; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(s.tag, s.x, s.y - vy - 6); }
        c.globalAlpha = 1;
      }
    }
    c.restore(); g.world();
  }
  // 정지 그림(동작 줄이기)에는 거대한 숫자가 캔버스에 그려지지 않으므로 유리의 III을 직접 서리 글씨로 남긴다
  function stillIII(g, p) {
    if (p < 0.45 || p >= 0.9) return;
    const c = g.c; c.save(); g.screen();
    c.font = `700 ${Math.round(gnFont(g.W) * 0.8)}px ${F.mono}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = rgba('paper', 0.32); c.fillText('III', g.W / 2, g.H / 2); c.strokeStyle = rgba('paper', 0.55); c.lineWidth = 1; c.strokeText('III', g.W / 2, g.H / 2);
    c.restore(); g.world();
  }

  SC['T-2'] = {
    update(sc) { if (sc.dirty.mid) sc.dirty.near = true; },
    gnXf(sc, b) { if (b.el.classList.contains('gv')) return null; const G = lidGeo({ W: E.W, H: sc.hs || E.H }, sc.pL.mid); return { m: G.m, a: 1 - G.thr, cx: E.W / 2, cy: (sc.hs || E.H) / 2 }; },
    cam(sc, p) { return camT(p); },
    far(g, p) {
      const s6 = SC['S-06'], s7 = SC['S-07'], f = smr(0.3, 0.6, p), c = g.c;
      if (s6 && s6.far && f < 1) s6.far(g, 1);
      if (s7 && s7.far && f > 0) { c.save(); c.globalAlpha = f; const g2 = offG(g, O7of()); g2.world(); s7.far(g2, 0); c.restore(); g.world(); }
    },
    mid(g, p, sc) {
      const c = g.c, s6 = SC['S-06'], s7 = SC['S-07'], f6 = 1 - smr(0.3, 0.6, p), O7 = O7of();
      if (s6 && s6.mid && f6 > 0) { c.save(); c.globalAlpha = f6; const g6 = Object.create(g); g6.th = () => 1; try { s6.mid(g6, 1); } catch (e) { /* 앞 장면이 없으면 빈 벽 */ } c.restore(); g.world(); }
      if (s7 && s7.scene0) {
        const geo = s6 && s6.geo ? s6.geo() : null, floor = geo && !geo.L.P ? geo.L.st.by + 0.004 - O7.y : 0.25;
        const rev = g.still ? 1 : smr(0, 0.14, p);
        if (rev > 0) {
          c.save(); g.screen(); c.beginPath(); c.rect(g.W * (1 - rev), 0, g.W * rev + 1, g.H); c.clip();
          const g2 = offG(g, O7); g2.world(); s7.scene0(g2, 'safe', lerp(0.25, Math.max(0.25, floor), f6), E.W >= E.H ? null : -0.33);
          c.restore(); g.world();
        }
      }
      refract(g, lidGeo(g, g.still ? p : sc.pL.mid));
    },
    near(g, p, sc) {
      lid(g, lidGeo(g, g.still ? p : sc.pL.mid));
      strips(g, p);
      if (g.still) stillIII(g, p);
    },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['홈에서 깎여 나온 구리 띠 둘', '덮개가 내려와 화면을 덮음', '유리에 새겨지는 III', '검정관의 걸쇠가 닫힘', '유리 너머 회전 주둥이'][i],
    chips
  };
})();
