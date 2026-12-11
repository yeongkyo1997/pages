// ── 끝의 흐름 장면 셋: 근거 철, 회차 집계, 뒷면 표시 ───────────────────────
// 그림은 화면에 붙어 있는 왼쪽 기둥(폰은 장면 첫 화면 위쪽)에 그리고, 글은 DOM으로 흐른다.
(function () {
  // 그림 자리: 데스크톱은 화면 왼쪽 기둥(뷰포트 고정), 폰은 장면 머리(장면 좌표)
  function box(g) {
    if (!E.mob) return { x: E.W * 0.03, y: E.H * 0.1, w: E.W * 0.26, h: E.H * 0.78, fixed: true };
    return { x: 16, y: g.R.y + E.H * 0.04, w: E.W - 32, h: E.H * 0.38, fixed: false };
  }
  const vp = (g) => { g.c.setTransform(g.d, 0, 0, g.d, 0, 0); };
  // ── E-1 근거 철 ──
  SC['E-1'] = {
    init(sc) {
      sc.st.slips = $$('.slip', sc.el).map((e) => ({ el: e, on: false }));
      sc.st.n = 0;
    },
    update(sc) {
      // 전표 하나가 화면 아래 85% 선을 지나면 못에 꿰인다(남음)
      let n = 0;
      for (const s of sc.st.slips) {
        if (!s.on) { const r = s.el.getBoundingClientRect(); if (r.top < E.H * 0.85) { s.on = true; s.el.classList.add('on'); } }
        if (s.on) n++;
      }
      if (n !== sc.st.n) { sc.st.n = n; sc.st.dirty = true; }
    },
    mid(g, p, sc) {
      const c = g.c, b = box(g), N = sc.st.slips.length, n = Math.max(sc.st.n, Math.round(N * clamp(sc.pMax / 0.5)));
      vp(g);
      const cx = b.x + b.w * 0.5, top = b.y + b.h * 0.04, bot = b.y + b.h * 0.96;
      const turn = smr(0.72, 1, p);                   // 카메라가 돌아 정면으로
      // 쇠못
      c.fillStyle = mix('ink', 'paper', 0.25); c.fillRect(cx - 3, top, 6, bot - top);
      c.fillStyle = mix('ink', 'paper', 0.4); c.beginPath(); c.ellipse(cx, bot, 26, 7, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(cx - 3, top); c.lineTo(cx, top - 14); c.lineTo(cx + 3, top); c.fill();
      // 꿰인 전표(위에서부터 쌓여 내려옴: 비스듬한 종이 면)
      const sw = Math.min(b.w * 0.86, 260), sh = 16, gap = Math.min(14, (bot - top - 40) / Math.max(N, 1));
      for (let i = 0; i < n; i++) {
        const y = bot - 12 - (n - 1 - i) * gap, skew = (hash2(i, 7) - 0.5) * 0.18;
        const front = i === n - 1 ? turn : 0, hh = lerp(sh, Math.min(b.h * 0.5, 210), front);
        c.save(); c.translate(cx, y - hh * front * 0.6); c.rotate(skew * (1 - front));
        c.fillStyle = mix('paper', 'ink', 0.06 + (i % 3) * 0.04); c.fillRect(-sw / 2, -hh / 2, sw, hh);
        c.strokeStyle = rgba('ink', 0.5); c.lineWidth = 1; c.strokeRect(-sw / 2, -hh / 2, sw, hh);
        c.fillStyle = PAL.ink; c.beginPath(); c.arc(0, -hh / 2 + 6, 2.5, 0, TAU); c.fill();
        if (front > 0.5) {
          const d = D.docs[D.docs.length - 1], rows = [d.n + '.', d.title, d.pub, d.grade + '등급', d.url, d.date, d.read + ' 열람'];
          c.font = `400 ${Math.max(9, Math.min(12, sw / 24))}px ${F.mono}`; c.fillStyle = PAL.ink; c.textBaseline = 'top';
          rows.forEach((t, j) => { const s = String(t); c.fillText(s.length > 34 ? s.slice(0, 33) + '…' : s, -sw / 2 + 10, -hh / 2 + 16 + j * (hh - 26) / 7); });
        }
        c.restore();
      }
      // 빈 못 자리 표시
      if (!n) { c.fillStyle = CHALK; c.font = `400 14px ${F.mono}`; c.textAlign = 'center'; c.fillText('빈 못', cx, top + 30); c.textAlign = 'left'; }
    },
    cuts: [0, 0.5, 1]
  };
  // ── E-2 회차 집계: 계량봉 ──
  SC['E-2'] = {
    init(sc) { sc.st.wet = 0; },
    mid(g, p, sc) {
      const c = g.c, b = box(g); vp(g);
      const cx = b.x + b.w * 0.5, caskTop = b.y + b.h * 0.42, caskH = b.h * 0.5, cw = Math.min(b.w * 0.8, 240);
      // 통(옆에서 본 단면): 액면 높이는 0.6
      c.fillStyle = mix('amber', 'soot', 0.75); c.beginPath(); c.ellipse(cx, caskTop + caskH / 2, cw / 2, caskH / 2, 0, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.ellipse(cx, caskTop + caskH / 2, cw / 2 - 6, caskH / 2 - 6, 0, 0, TAU); c.clip();
      const lv = caskTop + caskH * 0.38; c.fillStyle = rgba('amber', 0.7); c.fillRect(cx - cw, lv, cw * 2, caskH);
      c.restore();
      c.strokeStyle = rgba('ink', 0.9); c.lineWidth = 5; for (const f of [0.2, 0.8]) { c.beginPath(); c.moveTo(cx - cw / 2 * Math.sqrt(1 - Math.pow(f * 2 - 1, 2)), caskTop + caskH * f); c.lineTo(cx + cw / 2 * Math.sqrt(1 - Math.pow(f * 2 - 1, 2)), caskTop + caskH * f); c.stroke(); }
      // 계량봉: 0 위, 0.5 잠김, 1 들림
      const dip = p < 0.5 ? smr(0.05, 0.5, p) : 1 - smr(0.6, 1, p);
      const L = b.h * 0.62, y0 = lerp(b.y, caskTop + caskH * 0.95 - L, dip);
      const wetTo = caskTop + caskH * 0.38;          // 액면
      const wet = clamp((y0 + L - wetTo) / L); if (wet > sc.st.wet) sc.st.wet = wet;
      c.fillStyle = mix('paper', 'ink', 0.18); c.fillRect(cx - 5, y0, 10, L);
      c.fillStyle = rgba('amber', 0.55); c.fillRect(cx - 5, y0 + L * (1 - sc.st.wet), 10, L * sc.st.wet);
      c.strokeStyle = PAL.ink; c.lineWidth = 1;
      const T = 16; for (let i = 0; i <= T; i++) { const yy = y0 + L - L * i / T; c.beginPath(); c.moveTo(cx - 5, yy); c.lineTo(cx + (i % 4 === 0 ? 8 : 3), yy); c.stroke(); }
      c.fillStyle = mix('cu', 'soot', 0.2); c.fillRect(cx - 14, y0 - 8, 28, 8);
    },
    cuts: [0, 0.5, 1]
  };
  // ── E-3 뒷면 표시: 도는 병 ──
  SC['E-3'] = {
    mid(g, p) {
      const c = g.c, b = box(g); vp(g);
      const cx = b.x + b.w * 0.5, H = Math.min(b.h * 0.9, 420), W = H * 0.34, by = b.y + b.h * 0.95;
      const ang = smr(0, 1, p) * Math.PI;            // 0 앞면 → π/2 옆면 → π 뒷면
      // 병(호박색 유리, 면의 농도로 입체)
      const gr = c.createLinearGradient(cx - W / 2, 0, cx + W / 2, 0);
      gr.addColorStop(0, mix('amber', 'soot', 0.7)); gr.addColorStop(0.35, mix('amber', 'soot', 0.25)); gr.addColorStop(1, mix('amber', 'soot', 0.8));
      c.fillStyle = gr; c.beginPath();
      c.moveTo(cx - W / 2, by); c.lineTo(cx - W / 2, by - H * 0.62); c.quadraticCurveTo(cx - W / 2, by - H * 0.72, cx - W * 0.16, by - H * 0.8);
      c.lineTo(cx - W * 0.14, by - H); c.lineTo(cx + W * 0.14, by - H); c.lineTo(cx + W * 0.16, by - H * 0.8);
      c.quadraticCurveTo(cx + W / 2, by - H * 0.72, cx + W / 2, by - H * 0.62); c.lineTo(cx + W / 2, by); c.closePath(); c.fill();
      c.fillStyle = PAL.cu; c.fillRect(cx - W * 0.16, by - H, W * 0.32, H * 0.06);
      // 라벨: 원통에 감긴 종이(보이는 너비 = cos)
      const ly = by - H * 0.55, lh = H * 0.42;
      const front = Math.cos(ang), side = Math.sin(ang);
      const lx0 = cx - W / 2 * 0.94, lx1 = cx + W / 2 * 0.94;
      // 앞 라벨이 왼쪽으로 돌아 사라지고 뒷 라벨이 오른쪽에서 감겨 나온다
      const fw = (lx1 - lx0) * Math.max(0, front), bw = (lx1 - lx0) * Math.max(0, -front);
      if (fw > 1) { c.fillStyle = PAL.paper; c.fillRect(lx0, ly, fw, lh); c.fillStyle = PAL.ink; if (fw > 60) { c.font = `700 ${Math.round(lh * 0.1)}px ${F.serif}`; c.fillText('시음 기록부', lx0 + 6, ly + lh * 0.3); c.font = `400 ${Math.round(lh * 0.07)}px ${F.mono}`; c.fillText('31 · 한 회차', lx0 + 6, ly + lh * 0.5); } }
      if (side > 0.05) { c.fillStyle = mix('paper', 'ink', 0.25); c.fillRect(lx0 + fw, ly, (lx1 - lx0) * side * 0.12, lh); }
      if (bw > 1) {
        const x0 = lx1 - bw; c.fillStyle = PAL.paper; c.fillRect(x0, ly, bw, lh);
        const langs = isFilled(21) ? CELL(21).v.list.length : 0, rows = Math.max(1, langs);
        c.strokeStyle = rgba('ink', 0.7); c.lineWidth = 1;
        for (let i = 0; i < rows; i++) { const yy = ly + lh * 0.3 + (lh * 0.62) * i / rows; c.beginPath(); c.moveTo(x0 + 6, yy); c.lineTo(x0 + 6 + (bw - 12) * (0.5 + 0.4 * hash2(i, 3)), yy); c.stroke(); }
        c.fillStyle = PAL.ink; c.fillRect(x0 + 6, ly + 8, (bw - 12) * 0.6, 3); c.fillRect(x0 + 6, ly + 16, (bw - 12) * 0.4, 3);
      }
    },
    cuts: [0, 0.5, 1]
  };
})();
