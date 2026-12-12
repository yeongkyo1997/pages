// ── S-03 검정 실린더: 자기 제원 ───────────────────────────────────────
// 월드: 검정실. 작업대 윗면 y 0.09, 실린더 열여섯 x = −0.22 + 0.03i(입구 y 0, 바닥 0.09, 액면 0.045)
// 비중계 줄기 0.008-0.06, 위쪽(0.0135-0.0235)에 산으로 새긴 근거 번호. 접사는 4번 비중계의 새긴 번호.
(function () {
  const BY = 0.09, CT = 0.0, CW = 0.02, LV = 0.045, ST0 = 0.008, ST1 = 0.06, SW = 0.0036;
  const cx = (i) => -0.22 + i * 0.03;
  const MC = [0.285, 0.315, 0.345];                    // 눈금 실린더 셋(뜬 칸, 찬 병, 빈 병)
  const LOG = D.log, NI = 16;
  const items = D.items.items;
  const kind = (it) => it.verdict === '검정 도수' ? 'v' : it.verdict === '코 기억' ? 'n' : 'u';
  // 실린더 i가 채워지는 구간: 1-4번은 0.14-0.30, 5-16번은 0.56-0.80
  const slot = (i) => i < 4 ? [0.14 + i * 0.04, 0.18 + i * 0.04] : [0.56 + (i - 4) * 0.02, 0.58 + (i - 4) * 0.02];
  const counts = { v: items.filter((i) => kind(i) === 'v').length, n: items.filter((i) => kind(i) === 'n').length, u: items.filter((i) => kind(i) === 'u').length };
  // 감쇠 진동: y = A0 × exp(−ζωu) × cos(ωu) (설명용)
  const bob = (u) => u <= 0 ? -1 : 0.012 * Math.exp(-3.2 * u) * Math.cos(19 * u);
  // 새긴 번호 그림(산 부식 결): 글자 마스크 × 서리 잡음
  const ETCH = new Map();
  function etchImg(txt) {
    if (ETCH.has(txt)) return ETCH.get(txt);
    const H = 220, cv = document.createElement('canvas'), x = cv.getContext('2d');
    x.font = `700 ${H}px ${F.mono}`; const W = Math.ceil(x.measureText(txt).width) + 20; cv.width = W; cv.height = Math.round(H * 1.15);
    x.font = `700 ${H}px ${F.mono}`; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(txt, 10, cv.height / 2);
    const im = x.getImageData(0, 0, W, cv.height), d = im.data;
    for (let j = 0; j < W * cv.height; j++) {
      if (d[j * 4 + 3] < 100) { d[j * 4 + 3] = 0; continue; }
      const xx = j % W, yy = (j / W) | 0, f = fbm(xx * 0.08, yy * 0.08, 2) * 0.7 + hash2(xx, yy) * 0.45;
      d[j * 4] = RGB.paper[0]; d[j * 4 + 1] = RGB.paper[1]; d[j * 4 + 2] = RGB.paper[2]; d[j * 4 + 3] = f > 0.5 ? 150 + (f * 90 | 0) : 40;
    }
    x.putImageData(im, 0, 0); const r = { cv, ar: W / cv.height }; ETCH.set(txt, r); return r;
  }
  // 비중계 하나(그 자리의 액면에 떠 있음). top: 줄기 꼭대기 y
  function hydro(g, x, top, it, o = {}) {
    const c = g.c, len = ST1 - ST0, bot = top + len;
    // 구(유리, 아래에 납 알갱이)
    c.fillStyle = rgba('paper', 0.12); c.beginPath(); c.ellipse(x, bot + 0.012, 0.0055, 0.014, 0, 0, TAU); c.fill();
    c.strokeStyle = rgba('paper', 0.55); lw(g, 1.2); c.stroke();
    c.fillStyle = mix('ink', 'paper', 0.3); c.beginPath(); c.ellipse(x, bot + 0.021, 0.0042, 0.004, 0, 0, TAU); c.fill();
    // 줄기와 안쪽 종이 눈금
    c.fillStyle = rgba('paper', 0.1); c.fillRect(x - SW / 2, top, SW, len);
    const paper = o.pencil ? mix('paper', 'ink', 0.1) : PAL.paper;
    c.fillStyle = paper; c.fillRect(x - SW * 0.32, top + 0.012, SW * 0.64, len - 0.013);
    if (g.k * SW > 9) {
      // 스넬 법칙(굴절률 1.5)으로 휜 종이 섬유와 눈금
      c.save(); c.beginPath(); c.rect(x - SW * 0.32, top + 0.012, SW * 0.64, len - 0.013); c.clip();
      c.strokeStyle = rgba('ink', 0.5); lw(g, 1);
      for (let t = 0; t < 26; t++) { const yy = top + 0.013 + (len - 0.015) * t / 25; c.beginPath(); c.moveTo(x - SW * 0.32, yy); c.lineTo(x - SW * (t % 5 ? 0.08 : -0.1), yy); c.stroke(); }
      if (g.k * SW > 30) {
        c.strokeStyle = rgba('ink', 0.18);
        for (let f = 0; f < 22; f++) {
          const r0 = rng(f * 13 + (it ? it.n : 0)), y0 = top + 0.0125 + r0() * (len - 0.015), a = (r0() - 0.5) * 0.9;
          c.beginPath();
          for (let s = 0; s <= 12; s++) { const u = -1 + 2 * s / 12, ang = Math.asin(clamp(u)) , bend = u * (1 + 0.5 * Math.pow(Math.sin(ang), 2)); const xx = x + bend * SW * 0.3; s ? c.lineTo(xx, y0 + u * a * 0.002) : c.moveTo(xx, y0 + u * a * 0.002); }
          c.stroke();
        }
      }
      if (it && g.k * SW > 24) {
        const txt = `${it.n}. ${ITEM(it.n) ? D.chalk.items[it.n - 1].item : ''}`;
        c.save(); c.translate(x + SW * 0.05, top + 0.0215); c.rotate(Math.PI / 2);
        wtext(g, txt, 0, 0, SW * 0.32, F.mono, rgba('ink', o.pencil ? 0.55 : 0.9), 'left', 'middle', '700'); c.restore();
      }
      c.restore();
    }
    // 유리 줄기 윤곽과 반사
    c.strokeStyle = rgba('paper', 0.6); lw(g, 1.2); c.strokeRect(x - SW / 2, top, SW, len);
    c.strokeStyle = rgba('paper', 0.25); lw(g, 2); c.beginPath(); c.moveTo(x - SW * 0.38, top + 0.002); c.lineTo(x - SW * 0.38, bot - 0.002); c.stroke();
    // 새긴 근거 번호(「검정 도수」만, 연필 눈금은 번호 없음)
    if (!o.pencil && it && it.src) {
      const e = etchImg(it.src.join('·')), th = SW * 0.7, L = Math.min(0.0068, th * e.ar);
      if (g.k * SW > 120) {
        // 산 부식 결: 줄기 위쪽 유리 면이 서리처럼 거칠다
        const R = rng(it.n * 31), s = pw(g, 2); c.fillStyle = rgba('paper', 0.16);
        for (let i = 0; i < 2600 * g.q; i++) c.fillRect(x - SW / 2 + R() * SW, top + 0.0015 + R() * 0.0105, s, s);
      }
      c.save(); c.translate(x - th / 2, top + 0.0025); c.rotate(Math.PI / 2);
      c.imageSmoothingEnabled = true; c.drawImage(e.cv, 0, -th, L, th); c.restore();
      if (g.k * SW > 300) { c.save(); c.translate(x + SW * 0.42, top + 0.0025); c.rotate(Math.PI / 2); wtext(g, `${it.read} 열람`, 0, 0, 0.00034, F.mono, rgba('paper', 0.75), 'left', 'top'); c.restore(); }
    }
  }
  SC['S-03'] = {
    init(sc) {
      const st = sc.st; st.sel = -1; st.lift = 0; st.held = false;
      // 실린더마다 줄기가 액면을 뚫는 문턱(스프링 초과 9%, 무대 4px)
      for (let i = 0; i < NI; i++) { const [a, b] = slot(i), id = 'c' + i; sc.th.push({ p: a + (b - a) * 0.45, ov: 0.09, sh: 4, rw: 'r', id, on: false, t0: -9, from: 0, to: 0, v: 0 }); sc.thv[id] = 0; }
      // 회차 기록 칠판(벽): 처음부터 있다
      const L = LOG, lr = (k, v, u) => `<li><span>${k}</span><b data-num="log">${v}</b>${u}</li>`;
      addLab(sc, `<div class="runlog"><p>회차 기록 <small>회차 기록 · 검정일 ${SURVEY}</small></p><ul>${lr('뜬 횟수', L.queries, '회')}${lr('띄워 읽은 병', L.opened, '건')}${lr('못에 꿴 전표', L.adopted, '장')}${lr('쏟은 병', L.discarded, '건')}${lr('병 속 쪽지', L.notes, '건, 따르지 않음')}${lr('뜬 칸', L.cellsQueried, '칸')}${lr('찬 병', L.cellsFilled, '칸')}${lr('빈 병', L.cellsEmpty, '칸')}</ul></div>`,
        { a: [-0.62, -0.43], vis: (p) => p < 0.12, pin: true });
      addLab(sc, ilab('L = (m ÷ ρ − Vb) ÷ A'), { a: [-0.29, BY], dy: -84, vis: (p) => p > 0.16 && p < 0.3 });
      addLab(sc, ilab('y = A0 × exp(−ζ × ω × u) × cos(ω × u)'), { a: [-0.29, BY], dy: -58, vis: (p) => p > 0.18 && p < 0.3 });
      // 실린더별 검정 라벨(먹색 활자 + 위첨자 + 열람일)
      items.forEach((it, i) => {
        const short = it.value.length > 22 ? it.value.split(/[,(]|·/)[0].trim().replace(/\s*등$/, '') : it.value;
        addLab(sc, ilabV(it.n, esc(short), { sub: `${it.n}. ${D.chalk.items[i].item}` }), { a: [cx(i), BY], dy: 14, c: false, f: (s, k) => [-Math.min(150, 0.014 * k), 0],
          vis: (p, s) => p >= slot(i)[1] && camFor(s, p).s > 9 && camFor(s, p).s < 20 && (i < 4 ? p < 0.42 : p < 0.82) });
      });
      addLab(sc, `<span class="lab v" data-num="verified"><b>제3자 측정 ${CELL(13).v.tests[0].score}%</b>${sup(CELL(13).src)}<small>${esc(CELL(13).v.tests[0].test)} · ${CELL(13).read} 열람</small></span>`,
        { a: [cx(11) + 0.008, CT], dy: -62, vis: (p, s) => p >= slot(11)[1] && p < 0.82 && camFor(s, p).s > 7 && camFor(s, p).s < 20 });
      // 작업대 끝의 셈과 눈금 실린더 셋
      addLab(sc, clab(`새긴 ${counts.v}대 · 연필 ${counts.n}대 · 빈 집게 ${counts.u}개`, '작업대 끝의 셈'), { a: [MC[0] - 0.01, BY], dy: 16, vis: (p) => p > 0.84 });
      addLab(sc, `<span class="lab l"><b>뜬 칸 <i data-num="log">${LOG.cellsQueried}</i> · 찬 병 <i data-num="log">${LOG.cellsFilled}</i> · 빈 병 <i data-num="log">${LOG.cellsEmpty}</i></b><small>눈금 한 칸 = 1칸, 28칸 기준선 · 회차 기록</small></span>`, { a: [MC[0] - 0.012, CT - 0.004], dy: -64, vis: (p) => p > 0.9 });
      addLab(sc, blab(esc(D.copy.DECO2['S-03'])), { a: [MC[0] - 0.03, BY + 0.02], dy: 56, vis: (p) => p > 0.9 });
      addLab(sc, `<span class="lab b selfcard">${TULIP}「자가 품평」은 실린더에 들지 않는다</span>`, { a: [0.375, BY - 0.04], vis: (p) => p > 0.84 });
      // 비중계 고르기: 누르면 값, 판정, 근거, 문서, 주소, 날짜, 열람일, 사유
      const open = (i, opener) => {
        st.sel = i; const it = items[i], docs = it.src.map((n) => DOC(n)).filter(Boolean);
        const two = it.n === 12 ? `<p>제3자 측정: <b>${esc(D.items.twin.secondValue)}</b>${sup(D.items.twin.secondSrc)} (${esc(D.items.twin.secondMeasurer)})</p>` : '';
        note(sc, `<h4>${it.n}. ${esc(D.chalk.items[i].item)}</h4><p>값: <b>${esc(it.value)}</b>${sup(it.src)} <span class="mk-v">「${esc(it.verdict)}」</span></p>${two}${docs.map((d) => `<p>근거 ${d.n}. ${esc(d.title)} · ${esc(d.pub)} · ${d.grade}등급<br><a href="${esc(d.url)}" rel="noopener noreferrer">${esc(d.url)}</a><br>발행·수정 ${esc(d.date)} · ${d.read} 열람</p>`).join('')}<p>판정 사유: ${esc(it.reason)}</p>`, opener);
      };
      st.hots = items.map((it, i) => addHot(sc, `${it.n}번 비중계 ${D.chalk.items[i].item}`, { a: [cx(i), ST0 + 0.004], html: `<span>${it.n}</span>`, vis: (p, s) => p >= slot(i)[1] && camFor(s, p).s > 3 && camFor(s, p).s < 20, on: (ev, h) => open(i, h.el) }));
      ctlBtn(sc, '◀ 비중계', () => open(st.sel <= 0 ? NI - 1 : st.sel - 1));
      ctlBtn(sc, '비중계 ▶', () => open((st.sel + 1) % NI));
      const gb = ctlBtn(sc, '창빛에 비춰 보기', () => {});
      grabMode(sc, gb, { label: '창빛에 비춰 보기', get: () => st.lift, set: (v) => { st.lift = clamp(v); }, start: () => { if (st.sel < 0) open(0); st.held = true; }, end: () => { st.held = false; st.lift = 0; } });
    },
    far(g, p) {
      const c = g.c;
      // 검정실 벽과 창(빛은 창 쪽에서 면으로)
      c.strokeStyle = rgba('ink', 0.55); lw(g, 1); for (let y = -0.6; y < 0.09; y += 0.035) { c.beginPath(); c.moveTo(-1.2, y); c.lineTo(1.2, y); c.stroke(); }
      c.fillStyle = mix('soot', 'paper', 0.2); c.fillRect(0.42, -0.46, 0.2, 0.28);
      for (let i = 1; i < 3; i++) line(g, 0.42 + 0.2 * i / 3, -0.46, 0.42 + 0.2 * i / 3, -0.18, PAL.ink, 3);
      const gr = c.createLinearGradient(0.62, -0.4, -0.3, 0.2); gr.addColorStop(0, rgba('paper', 0.09)); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(-1.2, -0.6, 2.4, 0.7);
      // 회차 기록 칠판
      c.fillStyle = mix('ink', 'soot', 0.4); c.fillRect(-0.64, -0.45, 0.24, 0.25); c.strokeStyle = mix('brass', 'soot', 0.55); lw(g, 4); c.strokeRect(-0.64, -0.45, 0.24, 0.25);
      // 선반과 시료 병 스물여덟(계량 장부): 찬 병은 호박빛, 빈 병은 —
      rect(g, -0.36, -0.06, 0.76, 0.008, mix('brass', 'soot', 0.6));
      D.ledger.cells.forEach((cl, j) => {
        const x = -0.34 + j * 0.026, full = cl.state === '찬 병';
        c.fillStyle = rgba('paper', 0.06); c.fillRect(x - 0.007, -0.094, 0.014, 0.034);
        if (full) { c.fillStyle = rgba('brass', 0.55); c.fillRect(x - 0.006, -0.085, 0.012, 0.025); }
        c.strokeStyle = rgba('paper', 0.4); lw(g, 1); c.strokeRect(x - 0.007, -0.094, 0.014, 0.034); c.strokeRect(x - 0.0025, -0.104, 0.005, 0.01);
        if (full) { c.fillStyle = PAL.paper; c.fillRect(x - 0.0028, -0.1, 0.0056, 0.003); }
        if (g.k * 0.014 > 30) wtext(g, String(cl.n), x, -0.064, 0.004, F.mono, rgba('ink', 0.9), 'center', 'alphabetic', '700');
      });
    },
    mid(g, p, sc) {
      const c = g.c, st = sc.st;
      // 작업대
      rect(g, -0.3, BY, 0.72, 0.02, mix('brass', 'soot', 0.55)); rect(g, -0.3, BY + 0.02, 0.72, 0.004, mix('brass', 'soot', 0.75));
      rect(g, -0.29, BY + 0.024, 0.012, 0.2, mix('ink', 'soot', 0.3)); rect(g, 0.4, BY + 0.024, 0.012, 0.2, mix('ink', 'soot', 0.3));
      // 비중계 상자(누운 비중계: 아직 띄우지 않은 것만)
      rect(g, -0.29, BY - 0.012, 0.05, 0.012, mix('brass', 'soot', 0.5));
      let lying = 0; for (let i = 0; i < NI; i++) if (p < slot(i)[0]) lying++;
      for (let j = 0; j < lying; j++) line(g, -0.287, BY - 0.0105 + j * 0.0006, -0.243, BY - 0.0108 + j * 0.0006, rgba('paper', 0.55), 1.2);
      // 실린더 열여섯
      for (let i = 0; i < NI; i++) {
        const x = cx(i); if (x + 0.02 < g.x0 || x - 0.02 > g.x1) continue;
        const [a, b] = slot(i), u = inv(a, b, p), fill = smr(0, 0.45, u);
        const lv = BY - (BY - LV) * fill;
        // 액체(호박빛) — 속도에 따라 기울고 잔상
        glassCyl(g, x - CW / 2, CT, CW, BY - CT, { level: fill * (BY - LV) / (BY - CT), col: rgba('brass', 0.45), px: 1.4 });
        const it = items[i], pencil = kind(it) === 'n', empty = kind(it) === 'u';
        if (empty) { wtext(g, '—', x, LV, 0.008, F.mono, PAL.paper, 'center'); continue; }
        if (u > 0.3) {
          const d = bob(inv(0.3, 1, u)), top = lerp(-0.06, ST0, smr(0.3, 0.55, u)) + d * (u < 0.55 ? 0 : 1);
          const lifted = st.sel === i && st.held ? st.lift * 0.05 : 0;
          if (it.n === 12) { hydro(g, x - 0.0035, top - lifted, it, { pencil }); hydro(g, x + 0.0045, top + 0.004 - lifted, { n: 12, src: D.items.twin.secondSrc, read: it.read }, {}); }
          else hydro(g, x, top - lifted, it, { pencil });
          if (st.sel === i) srect(g, x - CW / 2 - 0.002, CT - 0.004, CW + 0.004, BY - CT + 0.006, rgba('cu', 0.9), 2);
        }
        void lv;
      }
      // 눈금 실린더 셋: 시료 병의 술이 정해진 순서로 따라진다(눈금 한 칸 = 1칸, 28칸 기준선)
      const vals = [D.log.cellsQueried, D.log.cellsFilled, D.log.cellsEmpty];
      MC.forEach((x, j) => {
        const t = smr(0.83 + j * 0.02, 0.88 + j * 0.02, p) * (j === 2 ? 1 : 1), H = 0.085, y0 = BY - H;
        glassCyl(g, x - 0.009, y0, 0.018, H, { level: (vals[j] / 28) * t * 0.94, col: rgba('brass', 0.6), ticks: 28 });
        line(g, x - 0.012, BY - H * 0.94, x + 0.012, BY - H * 0.94, rgba('cu', 0.9), 1.5);
        if (!vals[j] && p > 0.9) wtext(g, '0', x, BY - 0.004, 0.005, F.mono, PAL.paper, 'center');
      });
      // 「자가 품평」 시음 카드(구리색)
      c.fillStyle = mix('cu', 'soot', 0.2); c.fillRect(0.372, BY - 0.03, 0.03, 0.03); tulip(g, 0.387, BY - 0.006, 0.02, 0, { stroke: rgba('paper', 0.8) });
    },
    near(g, p, sc) {
      // 창빛 반사: 비춰 보는 동안 줄기 뒤가 밝아진다
      const st = sc.st;
      if (st.held && st.sel >= 0) { const c = g.c; c.save(); g.screen(); const gr = c.createRadialGradient(g.W * 0.7, g.H * 0.2, 10, g.W * 0.7, g.H * 0.2, g.W * 0.7); gr.addColorStop(0, rgba('paper', 0.14)); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, g.W, g.H); c.restore(); g.world(); }
      if (g.s > 30) {
        // 접사: 부식된 유리 결 위로 굴절된 종이 섬유가 휘어 비친다(줄기 둘레의 원통 반사)
        const c = g.c; c.save(); g.screen(); c.strokeStyle = rgba('paper', 0.12); c.lineWidth = 2;
        for (let i = 0; i < 5; i++) { const x = g.W * (0.2 + i * 0.15); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 30, g.H * 0.3, x - 30, g.H * 0.7, x, g.H); c.stroke(); }
        c.restore(); g.world();
      }
    },
    cuts: [0, 0.25, 0.5, 0.75, 1]
  };
})();
