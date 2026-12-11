// ── 배관 구간: 잔과 잔 사이 열두 곳 ─────────────────────────────────────
// 구리 관 한 줄이 화면을 비스듬히(폰은 세로로) 가로지르고, 가운데 둥근 점검 유리 안에서
// 물감 한 줄이 포아죄유 흐름 u(r) = Umax × (1 − r² / R²)으로 늘어난다.
(function () {
  const RB = 0.021, RG = 0.03;                       // 관 안지름의 반, 점검 유리 반지름(월드)
  const MARK = { verified: '「검정 도수」', derived: '파생', counted: '페이지가 센 값', log: '회차 기록', none: '「미검정」' };
  function plateHtml(sc) {
    const gv = sc.st.gv; if (!gv) return '';
    const kind = gv.dataset.num || 'none';
    const val = $$('b,small', gv).map((e) => e.textContent.trim()).filter(Boolean).join(' ');
    const cap = ($('.sr', gv) || { textContent: '' }).textContent.trim();
    let mk = MARK[kind] || '';
    if (kind === 'verified') { const m = cap.match(/(\d+)번/); if (m && CELL(+m[1])) mk += sup(CELL(+m[1]).src); }
    else if (kind === 'derived') mk += ' ' + esc(cap);
    return `<span class="lab plate" data-num="${kind}"><b>${esc(val)}</b><small>${sc.row.prev} · ${mk}</small></span>`;
  }
  function axis(g) { return g.mob ? { ux: 0, uy: 1 } : { ux: Math.cos(-0.32), uy: Math.sin(-0.32) }; }
  SC.pipe = {
    init(sc) {
      const prev = E.byId[sc.row.prev], next = E.byId[sc.row.next];
      sc.st.gv = prev ? $('.gv', prev.stage) : null; sc.st.grp4 = next && next.row.grp === 4;
      sc.st.lab = addLab(sc, '', { a: [0, 0], c: true, f: (s, k) => E.mob ? [-RG * k - 110, 0] : [0, -RG * k - 54] });
      sc.st.lab.el.innerHTML = plateHtml(sc);   // 번호판은 처음부터 채운다(근거 번호 요소의 수가 스크롤 경로에 따라 달라지지 않게)
      sc.st.txt = null;
    },
    update(sc) {
      const t = sc.st.gv ? sc.st.gv.textContent : '';
      if (t !== sc.st.txt) { sc.st.txt = t; sc.st.lab.el.innerHTML = plateHtml(sc); sc.st.lab.w = sc.st.lab.el.offsetWidth; sc.st.lab.h = sc.st.lab.el.offsetHeight; }
    },
    far(g) {
      // 벽: 그을음 위 먹빛 벽돌 줄(시차 0.5배)
      const c = g.c; c.strokeStyle = rgba('ink', 0.7); lw(g, 1);
      const step = 0.03; for (let y = Math.floor(g.y0 / step) * step; y < g.y1; y += step) { c.beginPath(); c.moveTo(g.x0, y); c.lineTo(g.x1, y); c.stroke(); }
    },
    mid(g, p, sc) {
      const c = g.c, { ux, uy } = axis(g), L = 2.4, col = sc.st.grp4 ? 'amber' : 'cu';
      c.save(); c.translate(0, 0); c.transform(ux, uy, -uy, ux, 0, 0);
      // 관(구리 면은 농도만으로 둥글게)
      const gr = c.createLinearGradient(0, -RB * 1.25, 0, RB * 1.25);
      gr.addColorStop(0, mix('cu', 'soot', 0.7)); gr.addColorStop(0.3, mix('cu', 'paper', 0.1)); gr.addColorStop(0.6, PAL.cu); gr.addColorStop(1, mix('cu', 'soot', 0.75));
      c.fillStyle = gr; c.fillRect(-L, -RB * 1.25, 2 * L, RB * 2.5);
      // 이음 테
      for (let u = -L; u < L; u += 0.12) { c.fillStyle = mix('cu', 'soot', 0.45); c.fillRect(u, -RB * 1.4, 0.006, RB * 2.8); }
      // 점검 유리: 놋쇠 테와 안쪽 관 보어
      c.fillStyle = PAL.soot; c.beginPath(); c.arc(0, 0, RG, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(0, 0, RG * 0.94, 0, TAU); c.clip();
      c.fillStyle = mix('ink', 'soot', 0.3); c.fillRect(-RG, -RB, 2 * RG, 2 * RB);
      // 물감 선단: u(v) = u0 + Umax × (1 − v² / R²) × τ. τ는 p에 묶인다(설명용 흐름)
      const tau = p, u0 = -RG * 1.02, Um = RG * 2.6, band = RG * 0.28, N = 48;
      c.beginPath();
      for (let i = 0; i <= N; i++) { const v = -RB + 2 * RB * i / N, u = u0 + Um * (1 - (v * v) / (RB * RB)) * tau; i ? c.lineTo(u, v) : c.moveTo(u, v); }
      for (let i = N; i >= 0; i--) { const v = -RB + 2 * RB * i / N, u = u0 - band + Um * (1 - (v * v) / (RB * RB)) * Math.max(0, tau - 0.08); c.lineTo(u, v); }
      c.closePath(); c.fillStyle = rgba(col, 0.85); c.fill();
      // 흐름 화살(속도 분포 눈금, 설명용)
      c.strokeStyle = rgba('paper', 0.3); lw(g, 1);
      for (let i = 1; i < 6; i++) { const v = -RB + 2 * RB * i / 6, l = RG * 0.5 * (1 - (v * v) / (RB * RB)); c.beginPath(); c.moveTo(-RG * 0.75, v); c.lineTo(-RG * 0.75 + l, v); c.stroke(); }
      c.restore();
      c.strokeStyle = mix('brass', 'soot', 0.3); lw(g, 6); c.beginPath(); c.arc(0, 0, RG, 0, TAU); c.stroke();
      c.strokeStyle = rgba('paper', 0.5); lw(g, 1.5); c.beginPath(); c.arc(0, 0, RG * 0.94, 0, TAU); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; circ(g, Math.cos(a) * RG * 1.08, Math.sin(a) * RG * 1.08, pw(g, 3.5), mix('brass', 'soot', 0.35)); }
      c.restore();
    },
    near(g, p) {
      // 유리 반사: 비스듬한 빛 한 줄(면)
      const c = g.c; c.save(); c.beginPath(); c.arc(0, 0, RG * 0.94, 0, TAU); c.clip();
      c.fillStyle = rgba('paper', 0.07); c.beginPath(); c.moveTo(-RG, -RG * 0.2); c.lineTo(-RG * 0.2, -RG); c.lineTo(RG * 0.1, -RG); c.lineTo(-RG, RG * 0.1); c.fill();
      c.restore();
    },
    cuts: [0, 0.5, 1]
  };
})();
