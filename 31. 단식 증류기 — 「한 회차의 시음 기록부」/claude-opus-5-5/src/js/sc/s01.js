// ── S-01 첫 방울 ─────────────────────────────────────────────────────
// 월드: 증류동(짧은 변 1). 워시 스틸(-0.15, 바닥 0.38), 웜 텁(0.42, -0.02), 세이프(0.235, 0.3), 칠판(0.37, 0.28)
(function () {
  const POT = { cx: -0.15, by: 0.38, w: 0.3 }, SPIRIT = { cx: 0.06, by: 0.38, w: 0.17 };
  const TUB = { x: 0.34, y: -0.15, w: 0.16, h: 0.26 }, SAFE = { x: 0.2, y: 0.265, w: 0.07, h: 0.05 }, SPOUT = [0.236, 0.281];
  const MARK = [-0.24, 0.16];                       // 망치 자국
  const days = DER.days();                          // 조사일 − 1번
  const turns = days == null ? 0 : days / 30;
  const nTap = isFilled(19) ? CELL(19).v.count : 0, nPipe = isFilled(20) ? CELL(20).v.count : 0;
  let heat;                                          // 1-N 192×108 열 확산 캐시
  const GW = 192, GH = 108, NSTEP = 220, CK = 20;
  function heatInit() {
    heat = { ck: [], cur: null, n: -1, img: null, cv: document.createElement('canvas') };
    heat.cv.width = GW; heat.cv.height = GH; heat.img = heat.cv.getContext('2d').createImageData(GW, GH);
    let a = new Float32Array(GW * GH); heat.ck[0] = a.slice();
    for (let n = 1; n <= NSTEP; n++) { a = heatStep(a); if (n % CK === 0) heat.ck[n / CK] = a.slice(); }
  }
  function heatStep(a) {
    const b = new Float32Array(GW * GH), k = 0.22;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x;
      if (y === GH - 1) { b[i] = 1; continue; }     // 아래 가장자리: 증기 코일
      const l = a[x > 0 ? i - 1 : i], r = a[x < GW - 1 ? i + 1 : i], u = a[y > 0 ? i - GW : i], d = a[i + GW];
      b[i] = a[i] + k * (l + r + u + d - 4 * a[i]) - 0.0009 * a[i] * (y / GH);
    }
    return b;
  }
  function heatAt(n) {                               // 같은 p에서 같은 그림: n = floor(p × N)
    if (!heat) heatInit();
    if (n === heat.n) return;
    let base = Math.floor(n / CK), a = heat.ck[base].slice();
    for (let i = base * CK; i < n; i++) a = heatStep(a);
    heat.cur = a; heat.n = n;
    const o = heat.img.data;
    for (let i = 0; i < a.length; i++) {
      const v = clamp(a[i]), j = i * 4;
      // 템퍼 색 띠: 먹빛 → 짙은 구리 → 밝은 구리(라벨지 쪽으로)
      const c = v < 0.5 ? [RGB.ink, RGB.cu, v / 0.5] : [RGB.cu, RGB.paper, (v - 0.5) / 0.5 * 0.45];
      for (let q = 0; q < 3; q++) o[j + q] = c[0][q] + (c[1][q] - c[0][q]) * c[2];
      o[j + 3] = 255;
    }
    heat.cv.getContext('2d').putImageData(heat.img, 0, 0);
  }
  const coilPt = (s) => {                            // s: 0..turns
    const yy = TUB.y + 0.035 + (TUB.h - 0.07) * (s / Math.max(turns, 0.0001)) * 0.92;
    return [TUB.x + TUB.w / 2 + Math.cos(s * TAU) * TUB.w * 0.32, yy, Math.sin(s * TAU)];
  };
  // 표찰 자리: 폰은 세로 공간이 넓어 증류기 위쪽 벽으로 올린다
  const plOff = (k) => E.mob ? [(-0.5 + 0.77) * k, (-1.0 + 0.45) * k] : [0, 0];
  SC['S-01'] = {
    init(sc) {
      const st = sc.st; st.heat = 3; st.open = false;
      // 면허 표찰(눌러 펼침)과 페이지 제목: 처음에는 화면 왼쪽 위, 거리1에서는 벽의 표찰 자리
      const it1 = ITEM(1);
      const pl = addLab(sc, `<div class="plaque"><p class="pl-k">주류 제조 면허</p><p class="pl-n"><b>${esc(it1.value.split(' · ')[0])}</b>${sup(it1.src)}</p><p class="pl-id">${esc(it1.value.split(' · ')[1])}</p><p class="pl-b">확인 근거: 실행 환경이 알려 줌</p><h1 class="ttl">한 회차의 시음 기록부</h1><p class="pl-s">단식 증류기가 자기 회차를 적는 시음실 양식</p></div>`,
        { a: [-0.77, -0.45], pin: true, cls: 'plq', f: (s, k) => plOff(k), vis: (p) => p < 0.105 || (p > 0.22 && p < 0.34) });
      const hb = el('button', 'plq-b', '표찰 펼치기'); hb.type = 'button'; hb.setAttribute('aria-expanded', 'false'); $('.plaque', pl.el).appendChild(hb);
      hb.addEventListener('click', () => {
        st.open = !st.open; hb.setAttribute('aria-expanded', String(st.open)); E.hands++;
        if (st.open) note(sc, `<h4>면허 표찰</h4><p>품명 <b>${esc(it1.value)}</b>${sup(it1.src)} <span class="mk-v">「검정 도수」</span></p><p>확인 근거: 시스템 안내문과 세션 정보가 알려 준 모델 ID(실행 환경이 알려 줌). 회차 번호는 그 모델 ID다.</p><p>판정 사유: ${esc(it1.reason)} · ${it1.read} 열람</p>`, hb);
        else note(sc, null);
      });
      // 판정 표시의 원래 뜻(처음 나오는 자리): 「검정 도수」와 「자가 품평」
      addLab(sc, `<div class="legends"><p class="legend" data-t="body"><span class="mk-v">「검정 도수」</span> ${esc(D.copy.LEGEND.v.replace('「검정 도수」', ''))}</p><p class="legend self" data-t="body">${TULIP}<span class="mk-s">「자가 품평」</span> ${esc(D.copy.LEGEND.s.replace('「자가 품평」', ''))}</p></div>`,
        { a: [-0.77, -0.45], f: (s, k) => { const o = plOff(k); return [o[0], o[1] + pl.h + 6]; }, pin: true, vis: (p) => p < 0.1 });
      addLab(sc, vlab(1, `첫 출고일 ${CELL(1).show}`), { a: [-0.77, -0.45], f: (s, k) => { const o = plOff(k); return [o[0], o[1] + pl.h + 6]; }, vis: (p) => p > 0.25 && p < 0.34 });
      addLab(sc, vlab(19, `부속 설비 ${nTap}개`), { a: [0.0, -0.395], dy: -54, vis: (p) => p > 0.28 && p < 0.34 });
      addLab(sc, vlab(20, `출하 배관 ${nPipe}곳`), { a: [0.47, -0.43], dx: -150, dy: 6, vis: (p) => p > 0.3 && p < 0.34 });
      addLab(sc, rlab('한 바퀴 = 30일'), { a: [TUB.x + TUB.w, TUB.y + 0.03], dx: 8, vis: (p) => p > 0.45 && p < 0.67 });
      addLab(sc, ilab('T(s) = Tw + (Tin − Tw) × exp(−s / L)'), { a: [TUB.x, TUB.y + TUB.h], dy: 10, vis: (p) => p > 0.46 && p < 0.56 });
      addLab(sc, dlab(days == null ? '—일' : `${days}일`, '조사일 − 1번', { sub: `감긴 바퀴 (조사일 − 1번) ÷ 30 = ${days == null ? '—' : Math.floor(turns) + '바퀴와 ' + (days % 30) + '일의 호'}` }), { a: [TUB.x + TUB.w / 2, TUB.y + TUB.h], dy: 14, c: false, dx: -90, vis: (p) => p > 0.56 && p < 0.68 });
      addLab(sc, ilab('m × g = 2π × r × γ'), { a: [SPOUT[0], SPOUT[1]], dx: 40, dy: -30, vis: (p) => p > 0.68 && p < 0.745 });
      addLab(sc, blab('초류: 받지 않는 첫 줄기'), { a: [SAFE.x + 0.01, SAFE.y + SAFE.h], dy: 8, vis: (p) => p > 0.79 && p < 0.9 });
      addLab(sc, vlab(1, `${CELL(1).show}`, { sub: '첫 출고일' }), { a: [SPOUT[0], SPOUT[1] - 0.02], dx: 30, dy: -70, vis: (p) => p > 0.9 });
      addLab(sc, dlab(days == null ? '—일' : `${days}일`, '조사일 − 1번'), { a: [SPOUT[0], SPOUT[1] - 0.02], dx: 30, dy: -10, vis: (p) => p > 0.9 });
      addLab(sc, vlab(20, `배관 ${nPipe}곳`), { a: [SPOUT[0], SPOUT[1] - 0.02], dx: 30, dy: 50, vis: (p) => p > 0.9 });
      // 증기 밸브(가열 1-5단): p 0.74 이후의 방울 간격과 줄기 굵기만 바꾼다
      ctlSlider(sc, { label: '증기 밸브(가열)', min: 1, max: 5, step: 1, val: 3, fmt: (v) => `${v}단`, on: (v) => { st.heat = v; } });
    },
    far(g, p) {
      const c = g.c;
      // 벽: 그을음 위 먹의 농도로 벽돌 줄
      if (g.k < 900) {
        c.strokeStyle = rgba('ink', 0.55); lw(g, 1);
        for (let y = -0.5; y < 0.4; y += 0.03) { c.beginPath(); c.moveTo(-1.2, y); c.lineTo(1.2, y); c.stroke(); }
      }
      // 높은 창: 빛은 창 쪽에서 면으로 번져 온다(p 0.22-0.33)
      const lt = smr(0.22, 0.31, p);
      const wx = -0.38, wy = -0.5, ww = 0.17, wh = 0.24;
      c.fillStyle = mix('soot', 'paper', 0.04 + 0.22 * lt); c.fillRect(wx, wy, ww, wh);
      c.strokeStyle = rgba('cu', 0.5); lw(g, 2); c.strokeRect(wx, wy, ww, wh);
      for (let i = 1; i < 3; i++) line(g, wx + ww * i / 3, wy, wx + ww * i / 3, wy + wh, rgba('ink', 0.9), 2);
      if (lt > 0) {
        const gr = c.createLinearGradient(wx, wy, wx + 1.1, wy + 0.9);
        gr.addColorStop(0, rgba('paper', 0.10 * lt)); gr.addColorStop(clamp(lt * 0.9), rgba('paper', 0.05 * lt)); gr.addColorStop(Math.min(1, lt * 0.9 + 0.08), 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.fillRect(-1.2, -0.6, 2.4, 1.2);
        // 창빛이 뒷벽에 떨어진 면: 창에서 오른쪽 아래로 기운 세 칸(창살 그림자 둘 사이). 워시 스틸 뒤 벽은 밝고 웜 텁 쪽 벽은 어둡다
        const y0 = -0.22, y1 = 0.37, sk = 0.3, x0 = -0.37, w = 0.2, m = 0.007;
        const quad = (a, b, al) => { c.beginPath(); c.moveTo(a, y0); c.lineTo(b, y0); c.lineTo(b + sk, y1); c.lineTo(a + sk, y1); c.closePath(); c.fillStyle = rgba('paper', al); c.fill(); };
        quad(x0 - 0.014, x0 + w + 0.014, 0.03 * lt);
        for (let i = 0; i < 3; i++) quad(x0 + w * i / 3 + (i ? m : 0), x0 + w * (i + 1) / 3 - (i < 2 ? m : 0), 0.075 * lt);
      }
    },
    mid(g, p, sc) {
      const c = g.c, st = sc.st, lt = smr(0.22, 0.31, p);
      // 바닥
      rect(g, -1.2, 0.38, 2.4, 0.4, mix('ink', 'soot', 0.5));
      // 워시 스틸(솥 어깨에 열 확산 템퍼 색)
      const s1 = still(g, POT.cx, POT.by, POT.w, { arm: [TUB.x + 0.02, TUB.y + 0.02], dark: 0.25 - lt * 0.2 });
      if (inView(g, -0.32, 0.05, 0.02, 0.38)) {
        heatAt(Math.floor(smr(0.0, 0.22, p) * NSTEP));
        c.save(); c.beginPath(); potPath(c, POT.cx, POT.by, POT.w, POT.w * 0.86); c.clip();
        c.globalAlpha = 0.55 + 0.4 * (1 - lt); c.imageSmoothingEnabled = true;
        c.drawImage(heat.cv, POT.cx - POT.w * 0.55, POT.by - POT.w * 0.86, POT.w * 1.1, POT.w * 0.86); c.globalAlpha = 1; c.restore();
      }
      // 망치 자국(거리5에서 화면 짧은 변의 60%)
      if (g.k > 2000) {
        const r = 0.0042 / 2 * 1.2;
        const gr = c.createRadialGradient(MARK[0] - r * 0.3, MARK[1] - r * 0.3, r * 0.1, MARK[0], MARK[1], r);
        gr.addColorStop(0, mix('cu', 'paper', 0.25)); gr.addColorStop(0.6, PAL.cu); gr.addColorStop(1, mix('cu', 'soot', 0.6));
        c.fillStyle = gr; c.beginPath(); c.ellipse(MARK[0], MARK[1], r, r * 0.86, 0.3, 0, TAU); c.fill();
        c.strokeStyle = rgba('ink', 0.6); lw(g, 2); c.stroke();
        // 산화막 템퍼 띠(아래에서 번짐)
        const ht = smr(0.11, 0.22, p);
        for (let i = 0; i < 3; i++) { c.strokeStyle = [rgba('paper', 0.25), rgba('cu', 0.8), rgba('ink', 0.7)][i]; lw(g, 10 + i * 6); c.beginPath(); c.arc(MARK[0], MARK[1] + r * 3, r * (2.2 + i * 0.5 + (1 - ht) * 2), Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
        const R2 = rng(7); c.fillStyle = rgba('ink', 0.35);
        for (let i = 0; i < 260 * g.q; i++) c.fillRect(MARK[0] - r * 2 + R2() * r * 4, MARK[1] - r * 2 + R2() * r * 4, pw(g, 1.5), pw(g, 1.5));
      }
      // 스피릿 스틸(윤곽)
      still(g, SPIRIT.cx, SPIRIT.by, SPIRIT.w, { arm: [SAFE.x, SAFE.y - 0.05], dark: 0.5 - lt * 0.3 });
      // 증기 선단: 솥에서 세이프 꼭지까지 올라간 길이(p)
      const fr = p;
      if (fr > 0.33 && fr < 0.45) {
        const t = inv(0.33, 0.44, fr), ny = lerp(POT.by - POT.w * 0.86, s1.neckTop, t);
        const neckW = lerp(POT.w * 0.18, POT.w * 0.06, t);
        c.fillStyle = rgba('paper', 0.22); c.beginPath(); c.ellipse(POT.cx, ny, neckW, neckW * 0.5, 0, 0, TAU); c.fill();
        // 단면으로 연 목 안쪽 증기
        c.strokeStyle = rgba('paper', 0.18); lw(g, 1.2);
        for (let i = 0; i < 10; i++) { const yy = lerp(POT.by - POT.w * 0.86, ny, i / 10); c.beginPath(); c.moveTo(POT.cx - neckW * 0.8, yy); c.quadraticCurveTo(POT.cx, yy - 0.004, POT.cx + neckW * 0.8, yy); c.stroke(); }
      }
      // 웜 텁(찬물)과 코일: 첫 출고 뒤 지난 날수만큼 감긴다
      c.fillStyle = mix('ink', 'soot', 0.2); c.fillRect(TUB.x, TUB.y, TUB.w, TUB.h);
      { const wg = c.createLinearGradient(0, TUB.y + 0.02, 0, TUB.y + TUB.h); wg.addColorStop(0, rgba('paper', 0.26)); wg.addColorStop(1, rgba('paper', 0.11));
        c.fillStyle = wg; c.fillRect(TUB.x + 0.006, TUB.y + 0.02, TUB.w - 0.012, TUB.h - 0.026);
        line(g, TUB.x + 0.006, TUB.y + 0.02, TUB.x + TUB.w - 0.006, TUB.y + 0.02, rgba('paper', 0.6), 1.5); }   // 찬물과 수면
      c.strokeStyle = rgba('cu', 0.55); lw(g, 2); c.strokeRect(TUB.x, TUB.y, TUB.w, TUB.h);
      for (let i = 1; i < 4; i++) line(g, TUB.x, TUB.y + TUB.h * i / 4, TUB.x + TUB.w, TUB.y + TUB.h * i / 4, rgba('ink', 0.9), 3);
      if (turns > 0) {
        const steam = smr(0.44, 0.56, p), cool = smr(0.5, 0.67, p);
        const N = Math.ceil(turns * 64);
        for (let i = 0; i < N; i++) {
          const s0 = turns * i / N, s1b = turns * (i + 1) / N, a = coilPt(s0), b = coilPt(s1b);
          const front = a[2] > 0, hot = s0 / turns < steam;
          // 코일 온도: T(s) = Tw + (Tin − Tw) × exp(−s / L) (설명용)
          const T = hot ? Math.exp(-(s0 / turns) * 3) * (1 - cool * 0.6) : 0;
          c.strokeStyle = mix('ink', 'cu', 0.35 + 0.65 * T, front ? 1 : 0.45);
          lw(g, front ? 5 : 3); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        }
        // 한 바퀴 = 30일 눈금
        c.strokeStyle = rgba('paper', 0.55); lw(g, 1);
        for (let t = 0; t <= Math.floor(turns); t++) { const q = coilPt(t); c.beginPath(); c.moveTo(TUB.x + TUB.w - 0.004, q[1]); c.lineTo(TUB.x + TUB.w + 0.012, q[1]); c.stroke(); }
        const q = coilPt(turns); c.strokeStyle = rgba('cu', 0.9); c.beginPath(); c.moveTo(TUB.x + TUB.w - 0.004, q[1]); c.lineTo(TUB.x + TUB.w + 0.02, q[1]); c.stroke();
      } else { c.setLineDash([pw(g, 4), pw(g, 4)]); scirc(g, TUB.x + TUB.w / 2, TUB.y + TUB.h / 2, TUB.w * 0.3, CHALK, 1); c.setLineDash([]); }
      // 웜 출구 → 세이프
      c.strokeStyle = mix('cu', 'soot', 0.3); lw(g, 3); c.beginPath(); c.moveTo(TUB.x + TUB.w * 0.3, TUB.y + TUB.h); c.quadraticCurveTo(0.27, 0.2, SAFE.x + SAFE.w * 0.4, SAFE.y); c.stroke();
      // 설비 꼭지 열둘(19번)과 출하 배관 아홉(20번): 실제 개수만큼 하나씩 불이 든다
      const lit = inv(0.25, 0.33, p);
      line(g, -0.12, -0.38, 0.5, -0.38, mix('cu', 'soot', 0.35), 4);
      for (let i = 0; i < nTap; i++) { const x = -0.1 + i * 0.05, on = lit * (nTap + nPipe) > i; c.fillStyle = on ? PAL.cu : mix('cu', 'soot', 0.7); c.fillRect(x - 0.006, -0.378, 0.012, 0.018); circ(g, x, -0.356, 0.005, on ? mix('cu', 'paper', 0.3) : rgba('ink', 1)); }
      for (let i = 0; i < nPipe; i++) {
        const on = lit * (nTap + nPipe) > nTap + i, y = -0.47 + i * 0.009;
        line(g, 0.18, y, 0.62, y + 0.002, on ? mix('cu', 'paper', 0.15) : mix('cu', 'soot', 0.7), 3);
      }
      // 세이프(놋쇠 테의 유리 상자)와 수기 셋
      c.fillStyle = rgba('paper', 0.05); c.fillRect(SAFE.x, SAFE.y, SAFE.w, SAFE.h);
      c.strokeStyle = PAL.cu; lw(g, 2.5); c.strokeRect(SAFE.x, SAFE.y, SAFE.w, SAFE.h);
      line(g, SAFE.x + SAFE.w / 3, SAFE.y, SAFE.x + SAFE.w / 3, SAFE.y + SAFE.h, rgba('cu', 0.7), 1.5);
      line(g, SAFE.x + SAFE.w * 2 / 3, SAFE.y, SAFE.x + SAFE.w * 2 / 3, SAFE.y + SAFE.h, rgba('cu', 0.7), 1.5);
      for (let i = 0; i < 3; i++) glassCyl(g, SAFE.x - 0.012 + i * 0.033, 0.335, 0.026, 0.045, { level: 0 });
      // 첫 방울: 0.67-0.74 맺혀 자라고(테이트 법칙, 설명용) 0.74에 떨어진다
      const fall = g.th('drop');
      if (p > 0.6) {
        const grow = smr(0.67, 0.735, p), r = 0.55 / 40 / 2 * grow;
        if (fall < 0.5 && r > 0) drop(g, SPOUT[0], SPOUT[1] + r * 1.1, r, 0.6 + grow * 0.6);
        if (fall > 0.02) {
          const yy = lerp(SPOUT[1] + r, SAFE.y + SAFE.h - 0.002, clamp(fall)); // 스프링으로 내려앉음
          const rr = 0.55 / 40 / 2 * (1 - 0.4 * clamp(fall - 0.9, 0, 0.1) * 10);
          c.fillStyle = rgba('paper', 0.35); c.beginPath(); c.ellipse(SPOUT[0], Math.min(yy, SAFE.y + SAFE.h - rr * 0.3), rr * (1 + 0.6 * clamp(fall)), rr * (1 - 0.5 * clamp(fall)), 0, 0, TAU); c.fill();
        }
        // 가열은 0.74 뒤 줄기 굵기만 바꾼다
        if (p > 0.77) {
          const w = 0.0006 * st.heat, x1 = SAFE.x + SAFE.w * 0.17;
          stream(g, SPOUT[0], SPOUT[1], x1, SAFE.y + SAFE.h, w, rgba('paper', 0.45));
          const gap = 0.02 / st.heat; c.fillStyle = rgba('paper', 0.6);
          for (let y = SPOUT[1] + ((p * 3) % gap); y < SAFE.y + SAFE.h; y += gap) circ(g, lerp(SPOUT[0], x1, (y - SPOUT[1]) / (SAFE.y + SAFE.h - SPOUT[1])), y, w * 0.9, rgba('paper', 0.5));
        }
      }
      // 운전 칠판(세이프 옆) — S-02의 p=0으로 이어진다
      const bx = 0.37, by = 0.28;
      c.fillStyle = mix('ink', 'soot', 0.4); c.fillRect(bx - 0.0425, by - 0.035, 0.085, 0.07);
      c.strokeStyle = mix('brass', 'soot', 0.55); lw(g, 4); c.strokeRect(bx - 0.0425, by - 0.035, 0.085, 0.07);
      rect(g, bx - 0.045, by + 0.037, 0.09, 0.004, mix('brass', 'soot', 0.55));
      // 새벽 전: 창빛이 닿기 전의 방은 그을음 속에 잠겨 있다(접사 동안은 열빛이 비춘다)
      const dark = 0.93 * (1 - smr(20, 60, g.s));
      if (dark > 0.01 && lt < 1) {
        c.save(); g.screen();
        const D = Math.hypot(g.W, g.H), ux = g.W / D, uy = g.H / D, sf = 0.3, e = lt * (1 + sf) * D;   // 창 쪽 모서리에서 대각선으로
        const gr = c.createLinearGradient(ux * (e - sf * D), uy * (e - sf * D), ux * e, uy * e);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, rgba('soot', dark));
        c.fillStyle = gr; c.fillRect(0, 0, g.W, g.H); c.restore(); g.world();
      }
    },
    near(g, p) {
      const c = g.c;
      // 첫 화면: 아래 가장자리부터 달아오른 구리빛이 면으로 덮여 올라온다
      const cov = smr(0, 0.11, p) * (1 - smr(0.22, 0.33, p));
      if (cov > 0) wipe(g, 'up', cov, rgba('cu', 0.35 * (1 - 0.7 * smr(20, 60, g.s))), 0.35);
      // 앞 유리의 물방울(세이프 거리에서만)
      if (p > 0.66 && p < 0.92) {
        const r = rng(11); c.save(); g.screen();
        for (let i = 0; i < 90 * g.q; i++) { const x = r() * g.W, y = r() * g.H, rr = 1 + r() * 3; c.fillStyle = rgba('paper', 0.08); c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
        c.restore(); g.world();
      }
      // 놋쇠 테의 세이프 창틀(거리3)
      if (p > 0.78 && p < 0.9) { c.save(); g.screen(); c.strokeStyle = rgba('cu', 0.8); c.lineWidth = 10; c.strokeRect(12, 12, g.W - 24, g.H - 24); c.restore(); g.world(); }
    }
  };
})();
