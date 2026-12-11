// ── 전환 ㄱ 맨홀 문: 묶음 I에서 II로 ─────────────────────────────────
// 월드: 맨홀 문 가운데가 원점. 문 지름은 거리2 화면 대각선의 1.2배(화면 전체를 덮는다).
// 왼쪽 x < −0.36은 S-03의 검정실(원점이 −0.99로 옮겨진 그 장면을 그대로 그린다), 오른쪽이 증류동.
// 문을 덮은 화면 안에 볼트 고리(반지름 RB)가 있고 볼트 열둘이 별 모양 순서로 풀린다.
// 6번 비중계는 근경에서 따라오다가 끝에 솥의 사이트 글라스에 꽂혀 로그 눈금으로 펴진다.
(function () {
  const OFF = -0.99, EDGE = -0.36, RB = 0.105, SG = { x: -0.04, y0: -0.07, y1: 0.15 };
  // 별 모양 순서(마주 보는 볼트를 번갈아): 0,6,3,9,1,7,4,10,2,8,5,11
  const ORDER = [0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11];
  const boltOut = (j, p) => smr(0.215 + j * 0.0275, 0.24 + j * 0.0275, p);   // 마지막 볼트가 p 0.55에 빠진다
  const boltAt = (i) => { const a = i / 12 * TAU - Math.PI / 2; return [Math.cos(a) * RB, Math.sin(a) * RB]; };
  const v6 = isFilled(6) ? CELL(6).v.tokens : null;
  // 문 반지름: 거리2 화면 대각선의 0.6배(화면 크기에 따라)
  const doorR = (g) => 0.6 * Math.hypot(g.W, g.H) / (4 * Math.min(g.W, g.H));
  // S-03의 그림을 옮겨 그리는 그리기 맥락
  function s03g(g) {
    const s = E.byId['S-03']; if (!s) return null;
    const g2 = Object.create(g);
    g2.x0 = g.x0 - OFF; g2.x1 = g.x1 - OFF; g2.sc = s; g2.st = s.st; g2.p = 1; g2.th = () => 1;
    g2.world = () => { g.world(); g.c.translate(OFF, 0); };
    return { g: g2, s };
  }
  function drawS03(g, L) {
    const r = s03g(g); if (!r || !SC['S-03'] || !SC['S-03'][L]) return;
    const c = g.c; c.save(); c.beginPath(); c.rect(-5, -5, 5 + EDGE, 10); c.clip(); c.translate(OFF, 0);
    try { SC['S-03'][L](r.g, 1, r.s); } catch (e) { /* 앞 장면이 없으면 빈 벽 */ }
    c.restore(); g.world();
  }
  SC['T-1'] = {
    init(sc) {
      addLab(sc, rlab('로그 눈금'), { a: [SG.x, SG.y0], dx: 40, dy: -34, vis: (p) => p > 0.92 });
      addLab(sc, v6 ? vlab(6, `${nf(v6)} 토큰`, { sub: '6번 충전량' }) : ulab('토큰', '6번 못 찾음'), { a: [SG.x, SG.y0], dx: 40, dy: 4, vis: (p) => p > 0.95 });
    },
    far(g, p) {
      const c = g.c;
      // 증류동 벽(오른쪽)과 검정실(왼쪽, S-03의 원경)
      rect(g, EDGE, -1, 3, 2, mix('ink', 'soot', 0.55));
      c.strokeStyle = rgba('ink', 0.9); lw(g, 1);
      for (let y = -0.6; y < 0.6; y += 0.045) { c.beginPath(); c.moveTo(EDGE, y); c.lineTo(1.4, y); c.stroke(); }
      drawS03(g, 'far');
    },
    mid(g, p, sc) {
      const c = g.c, DR = doorR(g);
      drawS03(g, 'mid');
      // 두 방 사이의 기둥
      rect(g, EDGE - 0.012, -1, 0.024, 2, mix('ink', 'soot', 0.25)); line(g, EDGE + 0.012, -1, EDGE + 0.012, 1, rgba('cu', 0.35), 1);
      // 솥 안쪽(문이 열리며 드러남): 빈 워시 스틸, 증기 코일, 사이트 글라스
      c.fillStyle = mix('cu', 'soot', 0.82); c.beginPath(); c.arc(0, 0, DR * 1.05, 0, TAU); c.fill();
      const open = smr(0.6, 0.82, p);
      if (open > 0) {
        const gr = c.createRadialGradient(0.05, 0.02, 0.02, 0, 0, DR); gr.addColorStop(0, mix('cu', 'soot', 0.55)); gr.addColorStop(1, mix('cu', 'soot', 0.9));
        c.fillStyle = gr; c.beginPath(); c.arc(0, 0, DR * 0.98, 0, TAU); c.fill();
        c.strokeStyle = mix('cu', 'soot', 0.45); lw(g, 6); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0.06, 0.2 - i * 0.02, 0.17, 0.012, 0, 0, TAU); c.stroke(); }
        c.fillStyle = rgba('paper', 0.06); c.fillRect(SG.x - 0.007, SG.y0, 0.014, SG.y1 - SG.y0);
        c.strokeStyle = rgba('paper', 0.6); lw(g, 1.5); c.strokeRect(SG.x - 0.007, SG.y0, 0.014, SG.y1 - SG.y0);
        const un = smr(0.9, 0.98, p);
        if (un > 0) {
          c.fillStyle = PAL.paper; c.fillRect(SG.x - 0.004, SG.y0 + 0.004, 0.008, (SG.y1 - SG.y0 - 0.008) * un);
          for (let e = 0; e <= 6; e++) {
            const y = SG.y1 - 0.006 - (SG.y1 - SG.y0 - 0.012) * e / 6;
            if (y < SG.y1 - (SG.y1 - SG.y0) * un) continue;
            line(g, SG.x - 0.004, y, SG.x + (v6 ? 0.004 : 0.0), y, rgba('ink', 0.9), 1.5);
            if (v6) wpow(g, e, SG.x - 0.009, y + 0.002, 0.006, F.mono, PAL.paper, 'right');
          }
        }
      }
      // 맨홀 문: 왼쪽 경첩으로 열린다(문 너비 = cos θ)
      const cosT = Math.cos(open * Math.PI * 0.46), hx = -DR;
      c.save(); c.translate(hx, 0); c.scale(cosT, 1); c.translate(-hx, 0);
      const gr = c.createRadialGradient(-0.08, -0.08, 0.02, 0, 0, DR); gr.addColorStop(0, mix('cu', 'paper', 0.12)); gr.addColorStop(0.6, PAL.cu); gr.addColorStop(1, mix('cu', 'soot', 0.55));
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, DR, 0, TAU); c.fill();
      c.strokeStyle = mix('cu', 'soot', 0.5); lw(g, 3); c.beginPath(); c.arc(0, 0, DR * 0.92, 0, TAU); c.stroke();
      // 망치 결(가까이 갈수록 보이는 구리 면)
      if (g.k > 1500) { const R = rng(3); c.fillStyle = rgba('soot', 0.14); for (let i = 0; i < 1400 * g.q; i++) { const a = R() * TAU, r = Math.sqrt(R()) * DR * 0.9; c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.0022, 0.0017, a, 0, TAU); c.fill(); } }
      // 볼트 고리(덮개 테)
      c.strokeStyle = mix('cu', 'soot', 0.45); lw(g, 10); c.beginPath(); c.arc(0, 0, RB, 0, TAU); c.stroke();
      c.strokeStyle = rgba('cu', 0.9); lw(g, 1.5); c.beginPath(); c.arc(0, 0, RB + 0.014, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, RB - 0.014, 0, TAU); c.stroke();
      // 볼트 열둘(별 모양 순서로 풀림): 돌며 빠지고 구멍이 남는다
      for (let j = 0; j < 12; j++) {
        const [bx, by] = boltAt(ORDER[j]), out = boltOut(j, p);
        c.fillStyle = mix('ink', 'soot', 0.3); c.beginPath(); c.arc(bx, by, 0.0062, 0, TAU); c.fill();
        if (out < 1) {
          c.save(); c.translate(bx, by); c.rotate(out * Math.PI * 4); const sc2 = 1 + out * 0.7; c.scale(sc2, sc2); c.globalAlpha = 1 - smr(0.8, 1, out);
          c.fillStyle = mix('ink', 'paper', 0.38); c.beginPath(); for (let q = 0; q < 6; q++) { const t = q / 6 * TAU; c.lineTo(Math.cos(t) * 0.0105, Math.sin(t) * 0.0105); } c.closePath(); c.fill();
          c.strokeStyle = rgba('ink', 0.8); lw(g, 1); c.stroke(); circ(g, 0, 0, 0.004, mix('ink', 'paper', 0.25));
          c.fillStyle = rgba('paper', 0.35); c.beginPath(); c.arc(-0.003, -0.003, 0.0025, 0, TAU); c.fill(); c.restore();
        }
      }
      // 경첩
      rect(g, -DR - 0.02, -0.06, 0.03, 0.04, mix('ink', 'paper', 0.3)); rect(g, -DR - 0.02, 0.02, 0.03, 0.04, mix('ink', 'paper', 0.3));
      c.restore();
    },
    near(g, p) {
      // 6번 비중계: 작업대에서 들려 카메라 앞을 따라오다(화면 좌표) 끝에 사이트 글라스로 꽂힌다
      const c = g.c, lift = smr(0, 0.08, p), fly = smr(0.84, 0.92, p);
      if (fly >= 1) return;
      const [tx, ty] = g.toS(SG.x, SG.y0);
      const X = lerp(g.W * 0.12, tx, fly), Y = lerp(g.H * (0.95 - 0.25 * lift), ty, fly), L = lerp(g.H * 0.5, (SG.y1 - SG.y0) * g.k, fly);
      c.save(); g.screen(); c.translate(X, Y); c.rotate(lerp(-0.25, 0, fly));
      c.fillStyle = rgba('paper', 0.14); c.fillRect(-7, 0, 14, L); c.strokeStyle = rgba('paper', 0.7); c.lineWidth = 1.5; c.strokeRect(-7, 0, 14, L);
      c.fillStyle = PAL.paper; c.fillRect(-4, L * 0.12, 8, L * 0.7);
      c.fillStyle = PAL.ink; c.font = `700 ${Math.max(9, L * 0.03)}px ${F.mono}`; c.save(); c.translate(2, L * 0.15); c.rotate(Math.PI / 2); c.fillText('6. 증류기 충전량', 0, 0); c.restore();
      c.fillStyle = rgba('paper', 0.12); c.beginPath(); c.ellipse(0, L + L * 0.12, 14, L * 0.12, 0, 0, TAU); c.fill(); c.stroke();
      c.restore(); g.world();
    },
    cuts: [0, 0.25, 0.5, 0.75, 1]
  };
})();
