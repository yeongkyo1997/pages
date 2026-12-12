// ── S-08 블라인드 잔: 코와 검정 ─────────────────────────────────────
// 월드: 시음실. 펠트 매트의 칸은 가로 화면 4×4(1-4번이 첫 줄), 세로 화면 2×8(1-8번 왼쪽 열 위에서 아래, 9-16번 오른쪽 열 아래에서 위).
// 칸 하나(PX × 0.066): 왼쪽에 받침·튤립 잔·카드(검정 값)·원뿔 덮개, 오른쪽 위에 분필 머리, 그 아래 '따름' 쪽지, 바닥선 아래에 분필(코 값)과 판정.
// p는 벗겨진 덮개의 수: 0.09-0.305 첫 넷, 0.3-0.6 다섯째 덮개가 들린 채 멈춤(접사), 0.6-0.9 나머지 열둘.
(function () {
  const IT = D.items.items, NO = D.chalk.items, N = 16;
  const NOCHK = !(D.log && D.log.queries > 0);
  const PY = 0.066, BASE = 0.053, GXO = 0.028, RXO = 0.057;
  const CV = { h: 0.05, w: 0.026, ry: 0.0032 }, CW = 0.036, CH = 0.0125, GH = 0.031;
  const FC = 0.0034, FN = 0.0036, FH = 0.003, PEEK = 0.22;
  // 카드(검정 값)와 분필(코 값)의 줄임 글. 전체 값과 근거는 잔을 누르면 쪽지에 펼쳐진다.
  const CARDS = [['Claude Opus 5.5'], ['Anthropic'], ['2026-09-22'], ['앞 통', 'Claude Opus 5'], ['2026년 6월'], ['1,000,000 토큰'], ['128,000 토큰'], ['글·이미지·PDF', '→ 글'],
    ['기능 12종', '적응형 사고 상시'], ['출하 경로 9곳'], ['입력 4 · 출력 20', 'USD / 100만 토큰'], ['66.4% 제조장', '59.6% 제3자'], ['언어마다 품질 차', '악성 지시에 약함'],
    ['CB-1, 안전장치', '생물·사이버'], ['15개 언어', '한국어 99.1%'], ['2027-09-22', '이후']];
  const NOSES = ['Claude Opus 5.5', 'Anthropic', null, '앞 통 Opus 4 계열', '2026년 6월', '200,000 토큰', '64,000 토큰', '글·이미지(PDF 포함) → 글', '기능 10종, 확장 사고',
    '경로 5곳', '입력 5 · 출력 25 USD', null, '지어냄, 기준 시점 뒤 모름', 'ASL-3 보호 조치', '한국어 포함 다국어', null];
  // 쪽지의 이유 한 줄(따르는 쪽은 모두 검정), 펼칠 때의 다른 곳, 맞음의 근거
  const SLIP = { 4: '1등급 모델 문서', 6: '1등급 개요 문서', 7: '1등급 개요 문서', 9: '1등급 새 기능 문서', 10: '1등급 개요 문서', 11: '1등급 가격표', 14: '1등급 시스템 카드' };
  const DIFF = { 4: '앞 통은 Opus 4 계열이 아니라 Claude Opus 5', 6: '코 값은 기억 속의 흔한 창 크기', 7: '코 값은 확신이 낮던 기억', 9: '확장 사고가 아니라 늘 켜진 적응형 사고',
    10: 'Claude Platform on AWS 등 네 곳을 빠뜨림', 11: '코 값은 앞 통(Claude Opus 5)의 가격', 14: 'ASL 등급이 아니라 CB-1 취급과 안전장치' };
  const WHY = { 1: '이름이 같음', 2: '이름이 같음', 5: '달까지 같음', 8: '형식이 같음',
    13: '코가 적은 두 경고가 시스템 카드 1.1절(지식 기준 시점)과 6.5.4절(환각)에 있음. 문서는 다른 경고 둘을 더 적음', 15: '한국어 지원은 같음. 수치는 코가 몰랐음' };
  const verdict = (i) => NOCHK ? null : IT[i].cmp;
  const cnt = (v) => NOCHK ? 0 : IT.filter((it) => it.cmp === v).length;
  const nM = cnt('맞음'), nD = cnt('다름'), nU = cnt('기억 없음');
  // 둘째 수치: 검정 값 ÷ 코 값(6, 7, 11번), 날짜 차이(3, 5, 16번). 입력 하나가 코 값이라 「코 기억」
  const fmt = (v) => String(+v.toFixed(3));
  const SEC = {}, SECV = {};
  for (const n of [6, 7, 11]) {
    const r = ITEM(n).ratio;
    if (NOCHK || !r || NO[n - 1].nose === '모름') { SECV[n] = '—'; SEC[n] = '검정 ÷ 코 —'; continue; }
    const v = r.chk / r.nose, v2 = r.nose2 ? r.chk2 / r.nose2 : v;
    SECV[n] = `${fmt(v)}배${r.nose2 && Math.abs(v - v2) < 1e-9 ? '(입력·출력 모두)' : ''}`; SEC[n] = `검정 ÷ 코 = ${SECV[n]}`;
  }
  for (const n of [3, 5, 16]) {
    const r = ITEM(n).ratio;
    SECV[n] = NOCHK || !r || NO[n - 1].nose === '모름' ? '—' : r.nose === r.chk ? '0일(달 단위)' : '—'; SEC[n] = `날짜 차이 ${SECV[n]}`;
  }

  // 배치(화면 방향마다 하나)
  const LAYS = {};
  function lay() {
    const VW = E.stillWH ? E.stillWH[0] : E.W, VH = E.stillWH ? E.stillWH[1] : E.H, port = VW < VH;
    if (LAYS[port]) return LAYS[port];
    const cols = port ? 2 : 4, rows = N / cols, PX = port ? 0.094 : 0.1, gw = cols * PX, gh = rows * PY;
    const X0 = -gw / 2, Y0 = -gh / 2 + 0.04, cells = [];
    for (let i = 0; i < N; i++) {
      const c = port ? (i < 8 ? 0 : 1) : i % 4, r = port ? (i < 8 ? i : 15 - i) : Math.floor(i / 4);
      const x = X0 + c * PX, y = Y0 + r * PY;
      cells.push({ i, n: i + 1, r, c, x, y, gx: x + GXO, base: y + BASE, rx: x + RXO, rw: PX - RXO - 0.004, cx: x + PX / 2, cy: y + PY / 2 });
    }
    const board = { x: -0.085, y: Y0 - 0.115, w: 0.17, h: 0.076 };
    const mat = { x: X0 - 0.014, y: Y0 - 0.01, w: gw + 0.028, h: gh + 0.026 };
    const tf = mat.y + mat.h + 0.03;
    return (LAYS[port] = { port, cols, rows, PX, gw, gh, X0, Y0, cells, board, mat, wallB: Y0 - 0.022, tf, floor: tf + 0.3 });
  }

  // 덮개가 벗겨지는 정도(0 덮임 → 1 벗겨짐). 손님이 먼저 벗긴 덮개는 되감아도 그대로
  // 접사로 보는 덮개: 첫 줄 넷째 잔 바로 아래 칸(가로 화면 8번, 세로 화면 5번)
  const macI = () => lay().port ? 4 : 7;
  function tRaw(i, p) {
    if (i < 4) { const a = 0.09 + 0.05 * i; return inv(a, a + 0.065, p); }
    const a = 0.6 + (i - 4) * 0.0218;
    if (i === macI()) return p < a ? PEEK * smr(0.3, 0.37, p) : lerp(PEEK, 1, inv(a, a + 0.06, p));
    return inv(a, a + 0.06, p);
  }
  function tOf(i, p, st) { let t = tRaw(i, p); const u = st.user && st.user[i]; if (u != null) t = Math.max(t, clamp((E.t - u) / 0.9)); return t; }
  function pose(t) { const e = sm(t); return { lift: 0.08 * e, dx: 0.02 * e * e, rot: 0.32 * e * e, a: 1 - smr(0.72, 1, t), wr: Math.sin(Math.PI * clamp(t * 1.5)) }; }
  // 접사 자리: 들린 덮개의 앞 테 왼쪽
  function macroPt(L) { const cl = L.cells[macI()], P = pose(PEEK), th = Math.PI * 0.76; return [cl.gx + P.dx + CV.w * Math.cos(th), cl.base + 0.0006 - P.lift + CV.ry * Math.sin(th)]; }

  // ── 카메라: 칸 배치에서 계산(장면 표의 키프레임은 거리만 적은 계획) ──
  function cam8(sc, p) {
    const L = lay(), VW = E.stillWH ? E.stillWH[0] : E.W, VH = E.stillWH ? E.stillWH[1] : (sc.hs || E.H), S = Math.min(VW, VH), vw = VW / S, vh = VH / S;
    const fit = (w, h) => Math.min(vw / w, vh / h);
    const C = L.cells, top = L.board.y - 0.012, bot = L.mat.y + L.mat.h + 0.006;
    // 첫 모습: 칠판과 매트 전체를 아래 띠(잔 줄·단추) 위의 자리에 맞춘다
    const res = E.stillWH ? 0 : botRes(sc), sA = Math.min(4, vw / (L.gw + 0.05), (VH - res) / S / (bot - top));
    const A = { s: sA, x: 0, y: (top + bot) / 2 + res / 2 / (sA * S) };
    const s1 = Math.min(12, fit(L.PX * (L.port ? 1.12 : 1.6), PY * 1.8));
    const sLeg = 12 / (FN * S);
    const sR = Math.min(s1, Math.max(sLeg, Math.min(4.5, fit(L.gw + 0.03, (L.port ? L.gh : 3 * PY) + 0.03))));
    const box = [L.X0 - 0.012, L.Y0 - 0.008, L.X0 + L.gw + 0.012, L.Y0 + L.gh + 0.008];
    const at = (cl, s) => {
      const hw = vw / s / 2, hh = vh / s / 2;
      return { s, x: hw * 2 >= box[2] - box[0] ? (box[0] + box[2]) / 2 : clamp(cl.cx, box[0] + hw, box[2] - hw), y: hh * 2 >= box[3] - box[1] ? (box[1] + box[3]) / 2 : clamp(cl.cy, box[1] + hh, box[3] - hh) };
    };
    // 칸마다 머물렀다 다음 칸으로(계단)
    const walk = (list, u, s) => {
      const n = list.length, v = clamp(u) * (n - 1), i = Math.min(n - 2, Math.floor(v)), f = sm(clamp((v - i - 0.25) / 0.5));
      const a = at(list[i], s), b = at(list[i + 1], s); return { s, x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
    };
    const M = macroPt(L), Mc = { s: 150, x: M[0], y: M[1] + 0.0004 }, Me = { s: 150, x: M[0] + 0.0008, y: M[1] + 0.0004 };
    const row1 = C.slice(0, 4), rest = C.slice(4);
    // 끝(거리1): 매트 아래에 셈 자리를 둔다. 셈이 아래 띠에 닿으면 매트를 그만큼 위로 올린다
    const end = { s: 1, x: 0, y: L.Y0 + L.gh / 2 + (L.port ? 0.06 : -0.06) };
    const tl = sc.st && sc.st.tal;
    if (!E.stillWH && tl && tl.h) { const want = VH - botRes(sc) - tl.h - 26; end.y = Math.max(end.y, L.mat.y + L.mat.h - (want - VH / 2) / S); }
    const mixc = (a, b, pa, pb) => camAt([[pa, distOf(a.s), a.x, a.y], [pb, distOf(b.s), b.x, b.y]], p);
    if (p <= 0.06) return A;
    if (p < 0.12) return mixc(A, walk(row1, 0, s1), 0.06, 0.12);
    if (p <= 0.32) return walk(row1, inv(0.12, 0.27, p), s1);
    if (p < 0.44) return mixc(walk(row1, 1, s1), Mc, 0.32, 0.44);
    if (p <= 0.56) return { s: 150, x: lerp(Mc.x, Me.x, smr(0.44, 0.56, p)), y: Mc.y };
    if (p < 0.64) return mixc(Me, walk(rest, 0, sR), 0.56, 0.64);
    if (p <= 0.88) return walk(rest, inv(0.64, 0.86, p), sR);
    if (p < 0.94) return mixc(walk(rest, 1, sR), end, 0.88, 0.94);
    return end;
  }

  // ── 글자 ──
  function tw(g, str, hW, fam, weight = '400') { const c = g.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = `${weight} 100px ${fam}`; const w = c.measureText(str).width / 100 * hW; c.restore(); return w; }
  // 너무 작으면 글자 대신 엷은 줄(같은 자리, 같은 길이)
  function txt(g, str, x, y, hW, fam, col, weight = '400', align = 'left') {
    if (hW * g.k > 160) return;
    if (hW * g.k >= 5) { wtext(g, str, x, y, hW, fam, col, align, 'alphabetic', weight); return; }
    if (hW * g.k < 0.8) return;
    const w = tw(g, str, hW, fam, weight), c = g.c; c.save(); c.globalAlpha *= 0.45; c.fillStyle = col; c.fillRect(align === 'center' ? x - w / 2 : x, y - hW * 0.62, w, hW * 0.5); c.restore();
  }
  const chalk = (a) => rgba('paper', 0.62 * a);

  // ── 원경: 시음실 벽, 창, 칠판, 선반, 등 ──
  function room(g, L) {
    const c = g.c, wb = L.floor;
    const gr = c.createLinearGradient(0, g.y0, 0, wb); gr.addColorStop(0, mix('soot', 'ink', 0.25)); gr.addColorStop(1, mix('ink', 'soot', 0.35));
    c.fillStyle = gr; c.fillRect(g.x0, g.y0, g.x1 - g.x0, Math.max(0, wb - g.y0));
    // 판벽(징두리)
    rect(g, g.x0, wb - 0.17, g.x1 - g.x0, 0.17, mix('ink', 'cu', 0.18));
    c.strokeStyle = rgba('soot', 0.6); lw(g, 1.4);
    for (let x = Math.floor(g.x0 / 0.09) * 0.09; x < g.x1; x += 0.09) { c.beginPath(); c.moveTo(x, wb - 0.17); c.lineTo(x, wb); c.stroke(); }
    line(g, g.x0, wb - 0.17, g.x1, wb - 0.17, rgba('brass', 0.25), 2);
    // 바닥
    if (g.y1 > wb) {
      rect(g, g.x0, wb, g.x1 - g.x0, g.y1 - wb, mix('ink', 'soot', 0.6));
      c.strokeStyle = rgba('brass', 0.07); lw(g, 1);
      for (let y = wb + 0.04; y < g.y1; y += 0.05 + (y - wb) * 0.05) { c.beginPath(); c.moveTo(g.x0, y); c.lineTo(g.x1, y); c.stroke(); }
    }
    // 높은 창(왼쪽): 흐린 낮빛
    const wx = L.port ? -0.44 : -0.66, ww = L.port ? 0.2 : 0.24, wy = L.board.y - 0.2, wh = 0.42;
    c.save(); c.beginPath(); c.moveTo(wx, wy + wh); c.lineTo(wx, wy + ww / 2); c.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); c.lineTo(wx + ww, wy + wh); c.closePath();
    const wg = c.createLinearGradient(0, wy, 0, wy + wh); wg.addColorStop(0, rgba('paper', 0.34)); wg.addColorStop(1, rgba('brass', 0.16));
    c.fillStyle = wg; c.fill(); c.clip();
    c.strokeStyle = mix('ink', 'soot', 0.3); lw(g, Math.max(2, 0.004 * g.k));
    for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(wx + ww * i / 3, wy); c.lineTo(wx + ww * i / 3, wy + wh); c.stroke(); }
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(wx, wy + wh * i / 5); c.lineTo(wx + ww, wy + wh * i / 5); c.stroke(); }
    c.restore();
    c.fillStyle = rgba('paper', 0.035); c.beginPath(); c.moveTo(wx, wy + wh * 0.3); c.lineTo(wx + ww, wy + wh * 0.2); c.lineTo(wx + ww + 0.5, wb); c.lineTo(wx + 0.15, wb); c.fill();
    // 선반(오른쪽)과 시료 병
    const sx = L.port ? 0.24 : 0.42, sw = L.port ? 0.22 : 0.3;
    for (const [k, sy] of [[0, L.board.y - 0.04], [1, L.board.y + 0.07]]) {
      rect(g, sx, sy, sw, 0.008, mix('cu', 'ink', 0.55));
      const r = rng(31 + k);
      for (let b = 0; b < 7; b++) {
        const bx = sx + 0.012 + b * (sw - 0.02) / 7, bh = 0.045 + r() * 0.02, bw = 0.018, lv = 0.35 + r() * 0.45;
        c.fillStyle = rgba('paper', 0.08); c.fillRect(bx, sy - bh, bw, bh); c.fillRect(bx + bw * 0.3, sy - bh - 0.012, bw * 0.4, 0.012);
        c.fillStyle = mix('brass', 'cu', r(), 0.45); c.fillRect(bx, sy - bh * lv, bw, bh * lv - 0.0005);
        srect(g, bx, sy - bh, bw, bh, rgba('paper', 0.25), 1);
      }
    }
    // 칠판(S-02의 회차 운전 칠판): 머리 줄과 열여섯 줄
    const B = L.board;
    rect(g, B.x - 0.004, B.y - 0.004, B.w + 0.008, B.h + 0.008, mix('brass', 'soot', 0.55));
    rect(g, B.x, B.y, B.w, B.h, mix('ink', 'soot', 0.45));
    txt(g, '회차 운전 칠판', B.x + 0.008, B.y + 0.011, 0.0055, F.chalk, chalk(1));
    line(g, B.x + 0.008, B.y + 0.0135, B.x + B.w - 0.008, B.y + 0.0135, chalk(0.7), 1.2);
    for (let i = 0; i < N; i++) {
      const col = i < 8 ? 0 : 1, row = i % 8, x = B.x + 0.008 + col * (B.w / 2), y = B.y + 0.02 + row * 0.0068;
      const s = NO[i].nose === '모름' ? '' : NO[i].nose;
      txt(g, `${i + 1}. ${NO[i].item}`, x, y, 0.0028, F.chalk, chalk(0.8));
      if (s) line(g, x + 0.04, y - 0.0009, x + 0.04 + Math.min(0.035, s.length * 0.0011), y - 0.0009, chalk(0.5), 1);
    }
    // 등: 줄, 구리 갓, 빛 원뿔
    for (const lx of L.port ? [0] : [-0.24, 0.24]) {
      const ly = L.port ? L.board.y - 0.06 : L.board.y + 0.01;
      line(g, lx, g.y0, lx, ly - 0.03, rgba('paper', 0.25), 1);
      poly(g, [lx - 0.012, ly - 0.03, lx + 0.012, ly - 0.03, lx + 0.03, ly, lx - 0.03, ly], mix('cu', 'soot', 0.2));
      circ(g, lx, ly + 0.002, 0.009, rgba('paper', 0.8));
      const lg = c.createLinearGradient(0, ly, 0, L.tf); lg.addColorStop(0, rgba('brass', 0.12)); lg.addColorStop(1, rgba('brass', 0));
      c.fillStyle = lg; c.beginPath(); c.moveTo(lx - 0.028, ly); c.lineTo(lx + 0.028, ly); c.lineTo(lx + 0.2, L.tf); c.lineTo(lx - 0.2, L.tf); c.fill();
    }
  }

  // ── 중경: 탁자, 펠트 매트, 칸 ──
  function table(g, L) {
    const c = g.c, M = L.mat, tx0 = Math.min(-0.56, M.x - 0.1), tx1 = -tx0;
    for (const x of [tx0 + 0.03, tx1 - 0.05]) rect(g, x, L.tf + 0.03, 0.02, L.floor - L.tf - 0.01, mix('cu', 'ink', 0.72));
    // 윗판(위에서 비스듬히 본 면)과 앞판
    const tg = c.createLinearGradient(0, L.wallB, 0, L.tf); tg.addColorStop(0, mix('cu', 'ink', 0.62)); tg.addColorStop(1, mix('cu', 'ink', 0.48));
    c.fillStyle = tg; c.fillRect(tx0, L.wallB, tx1 - tx0, L.tf - L.wallB);
    if (g.s < 30) grainLines(g, tx0, L.wallB, tx1, L.tf, 14, rgba('soot', 0.18), 7);
    rect(g, tx0, L.tf, tx1 - tx0, 0.03, mix('cu', 'ink', 0.7));
    line(g, tx0, L.tf, tx1, L.tf, rgba('brass', 0.35), 1.5);
    // 펠트 매트
    c.fillStyle = mix('ink', 'soot', 0.25); c.fillRect(M.x, M.y, M.w, M.h);
    if (g.s > 6 && g.s < 40) {
      const r = rng(88), n = 1600;
      c.strokeStyle = rgba('paper', 0.045); lw(g, 1); c.beginPath();
      for (let i = 0; i < n; i++) { const x = M.x + r() * M.w, y = M.y + r() * M.h, a = r() * TAU, l = 0.0008 + r() * 0.002; if (!inView(g, x, y, x, y, 0.003)) continue; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
      c.stroke();
    }
    srect(g, M.x, M.y, M.w, M.h, rgba('brass', 0.3), 1.5);
    // 등빛이 닿는 자리
    const cy = L.Y0 + L.gh * 0.5, R = Math.max(L.gw, L.gh) * 0.75;
    const rg = c.createRadialGradient(0, cy, 0, 0, cy, R); rg.addColorStop(0, rgba('brass', 0.1)); rg.addColorStop(1, rgba('brass', 0));
    c.fillStyle = rg; c.fillRect(M.x, M.y, M.w, M.h);
  }
  // 원뿔 덮개의 꼴(바닥 앞 테는 찢긴 결)
  function coneTo(c, i) {
    const w = CV.w, h = CV.h, ry = CV.ry;
    c.moveTo(-w, 0); c.lineTo(-0.0011, -h + 0.0009); c.quadraticCurveTo(0, -h - 0.0004, 0.0011, -h + 0.0009); c.lineTo(w, 0);
    const n = 30;
    for (let j = 1; j < n; j++) { const th = Math.PI * j / n, jg = (hash2(i * 31 + j, 7) - 0.5) * 0.0005; c.lineTo(w * Math.cos(th), ry * Math.sin(th) + jg); }
    c.closePath();
  }
  function cover(g, cl, t) {
    if (t >= 1) return;
    const P = pose(t), c = g.c, w = CV.w, h = CV.h, bx = cl.gx + P.dx, by = cl.base + 0.0006 - P.lift;
    if (!inView(g, bx - w - 0.01, by - h - 0.01, bx + w + 0.01, by + 0.01)) return;
    c.save(); c.globalAlpha *= P.a;
    c.translate(bx, by); c.rotate(P.rot);
    // 그림자(매트 위): 들릴수록 엷고 넓게
    if (P.lift > 0.001) { c.fillStyle = rgba('soot', 0.35 * (1 - P.lift / 0.08)); c.beginPath(); c.ellipse(0, P.lift, w * (1 + P.lift * 6), CV.ry * 1.4, -P.rot, 0, TAU); c.fill(); }
    c.beginPath(); coneTo(c, cl.i);
    const gr = c.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, mix('ink', 'paper', 0.14)); gr.addColorStop(0.35, mix('ink', 'soot', 0.2)); gr.addColorStop(1, PAL.soot);
    c.fillStyle = gr; c.fill();
    c.save(); c.clip();
    // 감은 이음매와 종이 메시
    c.strokeStyle = rgba('paper', 0.12); lw(g, 1.2); c.beginPath(); c.moveTo(0.0004, -h + 0.001); c.quadraticCurveTo(w * 0.55, -h * 0.45, w * 0.32, CV.ry * 0.95); c.stroke();
    if (g.s > 7) {
      const r = rng(500 + cl.i); c.strokeStyle = rgba('paper', 0.05); lw(g, 1);
      for (let f = 0; f < 40; f++) { const y0 = -h * r(), x0 = (r() - 0.5) * 2 * w * (1 + y0 / h), l = 0.002 + r() * 0.004, a = r() * TAU; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + l * 0.6, y0 + (r() - 0.5) * l, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); c.stroke(); }
    }
    // 미끄러질 때의 주름
    if (P.wr > 0.02) {
      for (let k = 0; k < 5; k++) {
        const th = Math.PI * (0.18 + k * 0.16), x0 = w * Math.cos(th), y0 = CV.ry * Math.sin(th), x1 = x0 * 0.55, y1 = -h * (0.22 + 0.18 * hash2(k, cl.i)) * P.wr;
        line(g, x0, y0, x1, y1, rgba('soot', 0.7 * P.wr), 2.2); line(g, x0 + 0.0006, y0, x1 + 0.0005, y1, rgba('paper', 0.14 * P.wr), 1);
      }
    }
    c.restore();
    // 찢긴 테의 섬유(접사에서만): 등빛 앞의 실루엣
    if (g.s > 18 && inView(g, bx - w, by - 0.004, bx + w, by + 0.005)) fringe(g, cl.i, smr(18, 70, g.s));
    c.restore();
  }
  // 앞 테 왼쪽 반의 섬유(덮개 국소 좌표). 뿌리는 테 위, 끝은 바깥 아래로 휜다
  function fringe(g, i, a) {
    const c = g.c, w = CV.w, ry = CV.ry, r = rng(9000 + i * 17);
    c.save(); c.globalAlpha *= a;
    // 테 가까운 종이 속(뒤에서 빛을 받아 결이 비침)
    c.strokeStyle = rgba('brass', 0.2); lw(g, 1);
    for (let f = 0; f < 160; f++) {
      const th = Math.PI * (0.45 + r() * 0.55), x = w * Math.cos(th), y = ry * Math.sin(th) - r() * 0.0018, l = 0.0004 + r() * 0.0012, an = r() * TAU;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(an + 1) * l * 0.5, y + Math.sin(an + 1) * l * 0.5, x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke();
    }
    c.strokeStyle = PAL.soot;
    for (let f = 0; f < 1100; f++) {
      const th = Math.PI * (0.45 + r() * 0.55), ex = w * Math.cos(th), ey = ry * Math.sin(th) + (hash2(i * 31 + Math.round(th / Math.PI * 30), 7) - 0.5) * 0.0005;
      let nx = Math.cos(th) / w, ny = Math.sin(th) / ry; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const an = Math.atan2(ny, nx) + (r() - 0.5) * 1.8, L = 0.00008 + 0.0015 * Math.pow(r(), 3), cu = (r() - 0.5) * 0.9;
      const x0 = ex - nx * r() * 0.0002, y0 = ey - ny * r() * 0.0002, x1 = x0 + Math.cos(an) * L, y1 = y0 + Math.sin(an) * L;
      const mx = (x0 + x1) / 2 - Math.sin(an) * L * cu, my = (y0 + y1) / 2 + Math.cos(an) * L * cu;
      lw(g, Math.max(0.6, (0.000008 + r() * 0.000024) * g.k));
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    }
    c.restore();
  }
  // 카드(검정 값): 먹색 활자, 끝에 위첨자 근거 번호(줄 끝에 자리가 없으면 오른쪽 위 모서리)
  function card(g, cl) {
    const x = cl.gx - CW / 2, y = cl.base - CH - 0.0008, it = IT[cl.i];
    rect(g, x, y, CW, CH, PAL.paper); srect(g, x, y, CW, CH, rgba('ink', 0.35), 1);
    if (NOCHK) return;
    const L = CARDS[cl.i], by = (j) => y + (L.length === 1 ? 0.0078 : 0.0051 + j * 0.0046);
    L.forEach((s, j) => txt(g, s, x + 0.0022, by(j), FC, F.mono, PAL.ink, '700'));
    if (g.k * 0.0021 < 5) return;
    const sp = it.src.join('·'), sw = tw(g, sp, 0.0021, F.mono), j = L.length - 1, ex = x + 0.0022 + tw(g, L[j], FC, F.mono, '700') + 0.0005;
    if (ex + sw <= x + CW - 0.001) txt(g, sp, ex, by(j) - 0.0017, 0.0021, F.mono, PAL.cu);
    else txt(g, sp, x + CW - 0.0012 - sw, y + 0.0024, 0.0021, F.mono, PAL.cu);
  }
  // '따름' 쪽지: 받침에 꽂힌 핀, 모두 같은 크기·같은 색
  function slip(g, cl, u) {
    if (u <= 0) return;
    const x = cl.rx + 0.002, y = cl.base - 0.027, w = cl.rw - 0.002, h = 0.0175 * u, c = g.c;
    line(g, x + 0.0015, y + 0.001, x + 0.0015, cl.base + 0.0012, rgba('paper', 0.55), 1.2);
    c.fillStyle = mix('brass', 'ink', 0.5); c.beginPath(); c.ellipse(x + 0.0015, cl.base + 0.0012, 0.004, 0.0012, 0, 0, TAU); c.fill();
    rect(g, x, y, w, h, PAL.paper); srect(g, x, y, w, h, rgba('ink', 0.3), 1);
    circ(g, x + 0.0015, y + 0.0015, 0.0009, PAL.cu);
    if (u < 0.85) return;
    txt(g, '따름: 검정', x + 0.0035, y + 0.0065, FC, F.mono, PAL.ink, '700');
    txt(g, SLIP[cl.n] || '', x + 0.0035, y + 0.0128, 0.0029, F.mono, PAL.ink);
  }
  // 칸 하나
  function cell(g, cl, sc, p) {
    const c = g.c, st = sc.st, i = cl.i, v = verdict(i), L = lay();
    if (!inView(g, cl.x, cl.y - 0.05, cl.x + L.PX + 0.03, cl.y + PY, 0.01)) return;
    const t = tOf(i, p, st), tm = Math.max(t, st.tmax ? st.tmax[i] : 0), lit = smr(0.3, 0.8, t);
    // 분필: 머리(번호와 항목), 코 값, 판정 줄
    txt(g, `${cl.n} ${NO[i].item}`, cl.rx, cl.y + 0.0052, FH, F.chalk, chalk(0.85));
    const nose = NOSES[i], ny = cl.base + 0.0068, x0 = cl.x + 0.004;
    if (nose) txt(g, nose, x0, ny, FN, F.chalk, chalk(1));
    else { c.setLineDash([pw(g, 3), pw(g, 5)]); line(g, x0, ny - 0.0008, x0 + 0.03, ny - 0.0008, chalk(0.5), 1.2); c.setLineDash([]); txt(g, '모름', x0 + 0.032, ny, FH, F.chalk, chalk(0.55)); }
    const m = smr(0.45, 1, tm);
    if (v && m > 0) {
      const sec = SEC[cl.n] ? ` · ${SEC[cl.n]} 「코 기억」` : '';
      c.save(); c.globalAlpha *= m; txt(g, v + sec, x0, cl.base + 0.0118, FH, F.chalk, chalk(0.95)); c.restore();
      // 맞음: 코 값 밑의 분필 획 하나(되감아도 남는다)
      if (v === '맞음' && nose) { const w = tw(g, nose, FN, F.chalk) * m; line(g, x0, ny + 0.0012, x0 + w, ny + 0.0015, chalk(0.9), Math.max(1.2, 0.0005 * g.k)); }
    }
    // 받침, 빛, 잔, 카드
    c.fillStyle = mix('brass', 'ink', 0.55); c.beginPath(); c.ellipse(cl.gx, cl.base, 0.0135, 0.0032, 0, 0, TAU); c.fill();
    if (lit > 0) { const rg = c.createRadialGradient(cl.gx, cl.base - 0.018, 0, cl.gx, cl.base - 0.018, 0.022); rg.addColorStop(0, rgba('brass', 0.28 * lit)); rg.addColorStop(1, rgba('brass', 0)); c.fillStyle = rg; c.fillRect(cl.gx - 0.023, cl.base - 0.042, 0.046, 0.045); }
    tulip(g, cl.gx, cl.base - 0.0004, GH, 0.55, { col: rgba('paper', 0.2 + 0.16 * lit), stroke: rgba('paper', 0.45 + 0.3 * lit) });
    card(g, cl);
    // 접사의 역광: 들린 덮개 밑 틈으로 불 켜진 유리가 하얗게 번진다
    if (i === macI() && g.s > 18) {
      const P = pose(t), mx = cl.gx + P.dx - CV.w * 0.55, my = cl.base - P.lift * 0.4, a = smr(18, 70, g.s);
      const rg = c.createRadialGradient(mx, my, 0, mx, my, 0.016); rg.addColorStop(0, rgba('paper', 0.95 * a)); rg.addColorStop(0.45, rgba('brass', 0.7 * a)); rg.addColorStop(1, rgba('brass', 0));
      c.fillStyle = rg; c.fillRect(mx - 0.016, my - 0.016, 0.032, 0.032);
    }
    if (v === '다름') slip(g, cl, smr(0.55, 1, t) * (1 + 0.6 * Math.max(0, g.th('lastCover') - 1)));
    if (st.sel === i && g.s < 30) srect(g, cl.x + 0.001, cl.y + 0.001, L.PX - 0.002, PY - 0.002, rgba('cu', 0.9), 2);
  }

  function openGlass(sc, i, opener) {
    const st = sc.st, it = IT[i], no = NO[i], n = i + 1, v = verdict(i);
    if (st.user[i] == null && tOf(i, sc.pL.mid, st) < 1) st.user[i] = E.t;
    st.sel = i; st.dirty = true;
    const val = NOCHK ? '— (무검정 회차)' : `<span class="lab v" data-item="${n}"><b>${esc(it.value)}</b>${sup(it.src)}<small>${it.read} 열람</small></span>`;
    const why = v === '다름' ? `<p>따름: 검정 — ${esc(SLIP[n] || '')}. 다른 곳: ${esc(DIFF[n] || '')}</p>`
      : v === '맞음' ? `<p>근거: ${esc(WHY[n] || '같음')}</p>` : v === '기억 없음' ? '<p>코가 적지 못한 줄이라 견줄 값이 없다.</p>' : '';
    const sec = SEC[n] ? `<p>${esc(SEC[n])} <span class="mk-n">「코 기억」</span></p>` : '';
    note(sc, `<h4>${n}. ${esc(no.item)}</h4><p>코 값(조회 전): <span class="lab n">${esc(no.nose)}</span> <span class="mk-n">「코 기억」</span></p><p>검정 값: ${val}</p><p>판정: <b>${v || '견줄 검정 값 없음'}</b></p>${why}${sec}`, opener);
  }

  SC['S-08'] = {
    init(sc) {
      const st = sc.st; st.user = new Array(N).fill(null); st.tmax = new Array(N).fill(0); st.open = new Array(N).fill(null); st.sel = -1;
      const L = lay();
      // 잔 단추(누르면 덮개를 벗기고 판정을 펼친다. 먼저 벗긴 덮개는 되감아도 벗겨진 채)
      st.hots = L.cells.map((cl) => addHot(sc, `${cl.n}번 잔`, { a: [cl.gx, cl.base - 0.02], cls: 'g8', html: `<span class="g8n" aria-hidden="true">${cl.n}</span>`,
        vis: (p, s) => { const cm = camFor(s, p), S = Math.min(E.W, s.hs || E.H); return cm.s < 30 && lay().PX * cm.s * S > 96; },
        on: (ev, hh) => openGlass(sc, cl.i, hh.el) }));
      ctlBtn(sc, '◀ 앞 잔', () => openGlass(sc, st.sel <= 0 ? N - 1 : st.sel - 1));
      ctlBtn(sc, '다음 잔 ▶', () => openGlass(sc, (st.sel + 1) % N));
      // 매트 가장자리의 셈(마지막 덮개 뒤). 다름의 수는 거대한 숫자와 같은 값이라 여기서는 세지 않는다
      const dupD = `<span class="lab c"><b>다름 ${nD}</b><small>따름 쪽지 · 페이지가 센 값</small></span>`;
      const row = NOCHK ? '<span class="lab u"><b>무검정 회차: 견줄 검정 값 없음</b></span>'
        : nD === 0 ? clab('상충 없음', '따름 쪽지 0장') : `${clab(`맞음 ${nM}`, '분필 획')}${dupD}${clab(`기억 없음 ${nU}`, '빈 받침')}`;
      const sec = `<span class="lab n s8sec" data-num="nose"><span>검정 값 ÷ 코 값: 6번 ${SECV[6]} · 7번 ${SECV[7]} · 11번 ${SECV[11]}<br>날짜 차이: 3번 ${SECV[3]} · 5번 ${SECV[5]} · 16번 ${SECV[16]} <span class="mk-n">「코 기억」</span></span></span>`;
      // 가로 화면은 매트 왼쪽 끝에, 세로 화면은 매트 가운데 아래에
      st.tal = addLab(sc, `<div class="lstack s8tal"><div class="s8row">${row}</div>${sec}</div>`, { a: [L.mat.x, L.mat.y + L.mat.h], cls: 'wide s8t',
        f: (s, k) => { const M = lay().mat; return lay().port ? [(M.w / 2) * k - (st.tal.w || 300) / 2, 10] : [0, 10]; }, vis: (p) => p > 0.905 });
    },
    update(sc, p) {
      const st = sc.st; let anim = false;
      // 화면 방향이 바뀌면 단추와 셈의 자리도 그 배치로
      const L = lay();
      if (st.layK !== L) { st.layK = L; L.cells.forEach((cl, i) => { st.hots[i].ax = cl.gx; st.hots[i].ay = cl.base - 0.02; }); st.tal.ax = L.mat.x; st.tal.ay = L.mat.y + L.mat.h; }
      for (let i = 0; i < N; i++) {
        const t = tOf(i, p, st); if (t > st.tmax[i]) st.tmax[i] = t;
        const u = st.user[i]; if (u != null && E.t - u < 1) anim = true;
        const open = t >= 0.999;
        if (open !== st.open[i]) {
          st.open[i] = open; const v = verdict(i);
          st.hots[i].el.setAttribute('aria-label', open ? `${i + 1}번 ${NO[i].item} 잔: ${v || '견줄 검정 값 없음'} — 자세히 펼치기` : `${i + 1}번 ${NO[i].item} 잔: 덮개를 벗기고 코 값과 검정 값 보기`);
        }
      }
      if (anim) st.dirty = true;
    },
    cam(sc, p) { return cam8(sc, p); },
    far(g) { room(g, lay()); },
    mid(g, p, sc) {
      const L = lay();
      table(g, L);
      // 위 줄부터(들린 덮개가 윗줄 위로 지나간다)
      const order = L.cells.slice().sort((a, b) => a.r - b.r || a.c - b.c);
      for (const cl of order) cell(g, cl, sc, p);
      for (const cl of order) cover(g, cl, tOf(cl.i, p, sc.st));
    },
    // 거대한 숫자 08은 첫 줄을 다 읽은 뒤 엷어진다(접사와 열여섯 잔을 가리지 않게)
    gnXf(sc, b) { return b.el.classList.contains('gn') ? { m: 1, a: 1 - smr(0.26, 0.38, sc.pL.near), cx: 0, cy: 0 } : null; },
    cuts: [0, 0.25, 0.5, 0.75, 1],
    cutCap: (i) => ['덮인 잔 열여섯과 분필 글씨', '첫 줄 네 잔의 카드', '덮개 가장자리의 찢긴 섬유', '둘째-넷째 줄과 따름 쪽지', '매트 가장자리의 셈'][i]
  };
})();
