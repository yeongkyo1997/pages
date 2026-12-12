// 세계(설명용 축척, 단위 u). 카세트 중심이 (0,0). 데크·카세트·테이프 경로·헤드·릴은 여기서 한 번만 정의하고 모든 곡이 같이 쓴다.
const G = {
  r0: 11, t: 0.018, Lfull: 69115,            // 릴: r = √(r0² + L·t/π). 가득 찬 릴 ≈ 22.7u
  hubL: [-21, -3], hubR: [21, -3],
  shell: [-50, -32, 50, 32], win: [-31, -16, 31, 10],
  bandY: 36, bandH: 3.81,                   // 테이프 표면(폭 3.81)
  guideL: [-44, 36], guideR: [44, 36], gR: 2.2,
  erase: -26, rp: -2, headW: 6, headY0: 30.6, headY1: 41.4,
  cap: [24, 32.9], capR: 1.2, pinchX: 24, pinchR: 5,
  deck: [-215, -120, 215, 125], door: [-74, -50, 74, 60],
  cw: 0.1, tok: 0.25,                        // 테이프 표면: 글자 칸 0.1u, 토큰 마디 2.5글자(22번)
};
const reelR = L => Math.sqrt(G.r0 * G.r0 + clamp(L, 0, G.Lfull * 1.02) * G.t / Math.PI);
const spokeAng = (r, sgn = 1) => sgn * TAU * (r - G.r0) / G.t;

// 테이프에 실린 글: 곡마다의 한 줄(띠의 본문)
const LINES = DATA.scenes.filter(s => s.line.length).map(s => ({ id: s.id, text: s.line.join(' ') }));
const TXT_ALL = LINES.map(l => l.text).join(' ');
const lineOf = id => (LINES.find(l => l.id === id) || { text: '' }).text;
// A면·B면 한 줄 글자 수(설명용 감김 길이의 기준)
const sideChars = side => DATA.scenes.filter(s => s.kind === 'pin' && s.line.length && (side === 'A' ? ['A1','A2','A3','A4','A5','A6','A7','A8','A9'] : ['B1','B2','B3','B4','B5','B6','HX','B7']).includes(s.id)).reduce((n, s) => n + [...s.line.join(' ')].length, 0);
const LAM_A = 0.86 * G.Lfull / Math.max(1, sideChars('A'));   // 글자 하나 = λ u(설명용)
const LAM_B = 0.93 * G.Lfull / Math.max(1, sideChars('B'));

// ---------- 기본 도형 ----------
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function circ(c, x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
const vis = (cam, x0, y0, x1, y1) => { const v = viewRect(cam, 8); return !(x1 < v[0] || x0 > v[2] || y1 < v[1] || y0 > v[3]); };
const lw = (c, cam, px) => { c.lineWidth = px / cam.z; };
function wtext(c, s, x, y, size, font = 'var', color = col('cr'), align = 'center', base = 'middle') {
  const f = font === 'pen' ? '"Nanum Pen Script", cursive' : font === 'mono' ? '"IBM Plex Mono", monospace' : font === 'head' ? '"Do Hyeon", "Black Han Sans", sans-serif' : '"IBM Plex Sans KR", sans-serif';
  c.font = `${size}px ${f}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y);
}

// ---------- 원경: 방의 벽, 테이프 꽂이, 데크 안쪽 ----------
// 꽂이(원경 좌표). 케이스는 같은 크기, 사이 간격만 발매일 차이에 비례(하루 = DAYW).
const DAYW = 0.9, CASEW = 15, CASEH = 104;
const RACK = (() => {
  const base = Date.UTC(2026, 4, 28), day = s => Math.round((Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) - base) / 864e5);
  let x = 0; const items = [];
  DATA.spec.rack.forEach((r, i) => { const d = day(r.date); if (i) x += (d - items[i - 1].d) * DAYW; items.push({ ...r, d, x }); x += CASEW; });
  const w = x, x0 = 150, y0 = -228;
  items.forEach(it => { it.x += x0; });
  return { items, x0, y0, w, h: CASEH + 16 };
})();
function drawRoom(c, cam) {
  const v = viewRect(cam, 10);
  c.fillStyle = col('ol'); c.fillRect(v[0], v[1], v[2] - v[0], v[3] - v[1]);
  // 벽의 결: 굵기와 농도만으로
  const step = 26; lw(c, cam, 1);
  if (step * cam.z > 6) {
    c.beginPath();
    for (let x = Math.floor(v[0] / step) * step; x < v[2]; x += step) { c.moveTo(x, v[1]); c.lineTo(x, Math.min(v[3], 150)); }
    c.strokeStyle = col('ch', 0.16); c.stroke();
  }
  drawRack(c, cam, 0);
}
function drawRack(c, cam, emph, opt = {}) {
  const R = RACK, x0 = R.x0 - 10, y0 = R.y0 - 8, x1 = R.x0 + R.w + 10, y1 = R.y0 + R.h;
  if (!vis(cam, x0, y0, x1, y1 + 40)) return;
  c.save();
  c.fillStyle = col('ch', 0.55 + 0.35 * emph); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.fillStyle = col('ch'); c.fillRect(x0 - 4, y1, x1 - x0 + 8, 6);
  lw(c, cam, 1); c.strokeStyle = col('cr', 0.12 + 0.2 * emph); c.strokeRect(x0, y0, x1 - x0, y1 - y0);
  for (const it of R.items) {
    const x = it.x, y = R.y0 + 6;
    if (it.self) {
      // 이 테이프의 자리: 빈 칸. 바닥의 네모 자국과 먼지
      c.setLineDash([3 / cam.z, 3 / cam.z]); c.strokeStyle = col('cr', 0.4 + 0.4 * emph); c.strokeRect(x, y, CASEW, CASEH); c.setLineDash([]);
      c.fillStyle = col('cr', 0.06); c.fillRect(x + 1, y + CASEH - 6, CASEW - 2, 5);
      if (opt.dust) drawDust(c, cam, x, y + CASEH - 7, CASEW, 7, opt.dust);
      continue;
    }
    const pull = (opt.pull && opt.pull[it.name]) || 0;
    c.fillStyle = col('cr', 0.85 + 0.15 * emph); c.fillRect(x, y - pull * 30, CASEW, CASEH);
    c.fillStyle = col('ch', 0.9); c.fillRect(x + 1.5, y + 6 - pull * 30, CASEW - 3, 4);
    if (CASEW * cam.z > 9) {
      c.save(); c.translate(x + CASEW / 2, y + CASEH / 2 - pull * 30); c.rotate(Math.PI / 2);
      wtext(c, it.name.replace('Claude ', ''), -8, 0, 7.2, 'head', col('ch'));
      wtext(c, it.date, 34, 0, 4.4, 'mono', col('ch'));
      c.restore();
    }
  }
  c.restore();
}
function drawDust(c, cam, x, y, w, h, amt) {
  const n = Math.round(260 * amt * (0.5 + 0.25 * V.tier)), r = 0.18;
  c.beginPath();
  for (let i = 0; i < n; i++) { const px = x - 3 + h2(i, 7) * (w + 6), py = y + h2(i, 11) * h; if (px > x + 1 && px < x + w - 1 && py < y + h - 1) continue; circ(c, px, py, r * (0.4 + h2(i, 3))); }
  c.fillStyle = col('cr', 0.5); c.fill();
}
function drawDeckInterior(c, cam) {
  const v = viewRect(cam, 10), x0 = Math.max(v[0], -160), x1 = Math.min(v[2], 160), y0 = Math.max(v[1], -100), y1 = Math.min(v[3], 110);
  if (x0 >= x1 || y0 >= y1) return;
  c.fillStyle = col('ch'); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  // 안쪽 기구: 모터, 벨트, 나사 자리(농도만)
  lw(c, cam, 1.2); c.strokeStyle = col('ol', 0.9);
  c.beginPath(); circ(c, -60, 64, 16); circ(c, 60, 64, 16); c.moveTo(-60, 48); c.lineTo(60, 48); c.moveTo(-60, 80); c.lineTo(60, 80); c.stroke();
  c.beginPath(); for (let i = -3; i <= 3; i++) { circ(c, i * 38, -70, 2.4); } c.fillStyle = col('ol', 0.9); c.fill();
}

// ---------- 책상과 데크 ----------
function drawDesk(c, cam) {
  const v = viewRect(cam, 10);
  if (v[3] < 125) return;
  c.fillStyle = col('ch', 0.5); c.fillRect(v[0], 125, v[2] - v[0], v[3] - 125);
  lw(c, cam, 1.5); c.strokeStyle = col('cr', 0.12); c.beginPath(); c.moveTo(v[0], 125.5); c.lineTo(v[2], 125.5); c.stroke();
}
const BTN = ['◀◀', '▶', '▶▶', '■', '⏏', '●'];
function drawDeck(c, cam, o) {
  const [x0, y0, x1, y1] = G.deck, d = G.door;
  if (!vis(cam, x0, y0, x1, y1)) return;
  c.save();
  // 몸체(문 구멍은 비워 둔다: 데크 안쪽이 원경으로 비친다)
  c.beginPath(); rr(c, x0, y0, x1 - x0, y1 - y0, 7); rr(c, d[0], d[1], d[2] - d[0], d[3] - d[1], 4);
  c.fillStyle = col('ch'); c.fill('evenodd');
  lw(c, cam, 1); c.strokeStyle = col('cr', 0.16); c.beginPath(); rr(c, x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, 5); c.stroke();
  // 문틀
  c.strokeStyle = col('cr', 0.32); lw(c, cam, 1.4); c.beginPath(); rr(c, d[0] - 4, d[1] - 4, d[2] - d[0] + 8, d[3] - d[1] + 8, 6); c.stroke();
  // 운전 버튼 줄
  const bw = 34, gap = 12, bx0 = -((bw + gap) * 6 - gap) / 2;
  for (let i = 0; i < 6; i++) {
    const pr = (o.press && o.press[i]) || 0, x = bx0 + i * (bw + gap), y = 72 + pr * 3;
    c.fillStyle = pr > 0.5 ? col('ol') : col('ch'); c.strokeStyle = col('cr', 0.45); lw(c, cam, 1.2);
    c.beginPath(); rr(c, x, y, bw, 22 - pr * 3, 2); c.fill(); c.stroke();
    if (bw * cam.z > 14) wtext(c, BTN[i], x + bw / 2, y + 11 - pr * 1.5, 8, 'mono', i === 5 && o.recOn ? col('rec') : col('cr', 0.85));
  }
  // 엔드 센서 램프와 REC 램프, 방향 램프
  const lamp = (x, y, on, color, name) => {
    c.beginPath(); circ(c, x, y, 3.6); c.fillStyle = on ? color : col('ol'); c.fill(); lw(c, cam, 1); c.strokeStyle = col('cr', 0.3); c.stroke();
    if (8 * cam.z > 10) wtext(c, name, x, y + 9, 4.4, 'mono', col('cr', 0.6));
  };
  lamp(100, -22, o.lampEnd, col('am'), 'END');
  lamp(122, -22, o.lampRec, col('rec'), 'REC');
  const tri = (x, y, dir, on) => { c.beginPath(); c.moveTo(x - 4 * dir, y - 4); c.lineTo(x + 4 * dir, y); c.lineTo(x - 4 * dir, y + 4); c.closePath(); c.fillStyle = on ? col('am') : col('ol'); c.fill(); };
  tri(150, -22, -1, o.dir < 0); tri(170, -22, 1, o.dir > 0);
  // VU 미터 두 개
  for (let k = 0; k < 2; k++) {
    const mx = 92 + k * 62, my = -100;
    c.fillStyle = col('cr', 0.9); c.beginPath(); rr(c, mx, my, 54, 34, 2); c.fill();
    lw(c, cam, 1); c.strokeStyle = col('ch', 0.8); c.beginPath(); c.arc(mx + 27, my + 40, 30, -Math.PI * 0.78, -Math.PI * 0.22); c.stroke();
    const a = -Math.PI * 0.78 + ((o.vu && o.vu[k]) || 0) * Math.PI * 0.56;
    c.strokeStyle = col('ch'); lw(c, cam, 1.4); c.beginPath(); c.moveTo(mx + 27, my + 40); c.lineTo(mx + 27 + Math.cos(a) * 32, my + 40 + Math.sin(a) * 32); c.stroke();
  }
  // 부가 버튼 줄(A8)
  if (o.addon) {
    const n = o.addon, w = 20, g2 = 5.5, ax0 = -((w + g2) * n - g2) / 2;
    for (let i = 0; i < n; i++) {
      const pr = o.addonPress || 0, x = ax0 + i * (w + g2), y = 103 + pr * 2.5;
      c.beginPath(); rr(c, x, y, w, 12 - pr * 2.5, 1.5); c.fillStyle = col('ol'); c.fill();
      lw(c, cam, i === o.memIdx ? 2.4 : 1); c.strokeStyle = i === o.memIdx ? col('am') : col('cr', 0.5); c.stroke();
    }
  }
  // A/B 면 표시
  if (o.sideLamp) wtext(c, o.sideLamp, -190, -100, 12, 'head', o.sideLamp === 'B' ? col('am') : col('cr', 0.7), 'left');
  c.restore();
}

// ---------- 카세트와 릴 ----------
function drawReel(c, cam, cx, cy, L, ang, o = {}) {
  const r = reelR(L), r0 = G.r0, z = cam.z;
  if (!vis(cam, cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1)) return r;
  c.save();
  if (r > r0 + 0.002) {
    c.beginPath(); circ(c, cx, cy, r); c.fillStyle = o.dashed ? 'rgba(0,0,0,0)' : col('ch'); c.fill();
    // 겹 선: 10자마다 한 줄(설명용), 촘촘하면 결만
    const lam = o.lam || LAM_A, perLayer = 10 * lam;
    const nL = Math.floor(L / perLayer);
    const dr = nL ? (r - r0) / Math.max(1, nL) : 0;
    lw(c, cam, 1);
    if (o.layers !== false && dr * z >= 2.2 && nL < 400) {
      c.beginPath();
      for (let k = 1; k <= nL; k++) circ(c, cx, cy, reelR(k * perLayer));
      c.strokeStyle = col('cr', 0.22); c.stroke();
    } else {
      const n = Math.min(T().layers, Math.max(8, Math.floor((r - r0) * z / 1.6)));
      c.beginPath();
      for (let k = 1; k < n; k++) circ(c, cx, cy, r0 + (r - r0) * k / n);
      c.strokeStyle = col('cr', 0.07); c.stroke();
    }
    if (o.ring) { lw(c, cam, 2); c.strokeStyle = col('am'); c.beginPath(); circ(c, cx, cy, o.ring); c.stroke(); }
    lw(c, cam, 1.2); c.strokeStyle = col('cr', 0.35); c.beginPath(); circ(c, cx, cy, r); c.stroke();
  }
  if (o.dashed) { c.setLineDash([2 / z, 2 / z]); lw(c, cam, 1.2); c.strokeStyle = col('cr', 0.6); c.beginPath(); circ(c, cx, cy, o.dashed); c.stroke(); c.setLineDash([]); }
  // 허브와 톱니(스포크). 속도가 있으면 잔상(최대 여섯 겹)
  const ghosts = Math.min(6, Math.round(Math.abs(S.v) * 3));
  for (let g = ghosts; g >= 0; g--) {
    const a = ang - g * 0.16 * Math.sign(S.v || 1);
    c.save(); c.translate(cx, cy); c.rotate(a);
    if (g === 0) { c.beginPath(); circ(c, 0, 0, r0); circ(c, 0, 0, r0 * 0.42); c.fillStyle = col('cr', 0.92); c.fill('evenodd'); }
    c.beginPath();
    for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; c.moveTo(Math.cos(t) * r0 * 0.42, Math.sin(t) * r0 * 0.42); c.lineTo(Math.cos(t) * r0 * 0.25, Math.sin(t) * r0 * 0.25); }
    lw(c, cam, 2.2); c.strokeStyle = g ? col('cr', 0.32 / g) : col('ch'); c.stroke();
    if (g === 0) { c.beginPath(); for (let i = 0; i < 3; i++) { const t = i * TAU / 3 + 0.4; c.moveTo(Math.cos(t) * r0 * 0.52, Math.sin(t) * r0 * 0.52); c.lineTo(Math.cos(t) * r0 * 0.9, Math.sin(t) * r0 * 0.9); } lw(c, cam, 1); c.strokeStyle = col('ch', 0.5); c.stroke(); }
    c.restore();
  }
  c.restore();
  return r;
}
// o: {x,y,rot,s,flip(0-1: 뒷면), Ll,Lr, aL,aR, side, title, back:{cText, cState}, corner, leader:[0-1], lamb}
function drawCassette(c, cam, o) {
  const s = o.s || 1, x = o.x || 0, y = o.y || 0;
  if (!vis(cam, x - 60 * s, y - 40 * s, x + 60 * s, y + 40 * s)) return;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
  const fx = o.flip != null ? Math.cos(o.flip * Math.PI) : 1;
  c.scale(s * (Math.abs(fx) < 0.02 ? 0.02 : fx), s);
  const back = fx < 0;
  const [sx0, sy0, sx1, sy1] = G.shell, w = G.win;
  const cam2 = { z: cam.z * s * Math.max(0.02, Math.abs(fx)), x: 0, y: 0, rot: 0 };
  // 릴(창 너머로 보인다)
  if (!back) {
    drawReel(c, cam2, G.hubL[0], G.hubL[1], o.Ll || 0, o.aL || 0, { lam: o.lam, ring: o.ringL, dashed: o.dashL });
    drawReel(c, cam2, G.hubR[0], G.hubR[1], o.Lr || 0, o.aR || 0, { lam: o.lam, ring: o.ringR, dashed: o.dashR });
    // 창 안의 테이프 한 가닥(흔들림은 속도에서, 최대 6px)
    const wob = Math.min(6, Math.abs(S.v) * 4) / cam2.z;
    const rl = reelR(o.Ll || 0), rr2 = reelR(o.Lr || 0);
    lw(c, cam2, 1.4); c.strokeStyle = col('ch', 0.95);
    c.beginPath(); c.moveTo(G.hubL[0] - rl * 0.7, G.hubL[1] + rl * 0.7); c.quadraticCurveTo(-46, 30 + wob, -44, 33.5);
    c.moveTo(G.hubR[0] + rr2 * 0.7, G.hubR[1] + rr2 * 0.7); c.quadraticCurveTo(46, 30 - wob, 44, 33.5); c.stroke();
  }
  // 껍데기(창은 뚫려 있다)
  c.beginPath(); rr(c, sx0, sy0, sx1 - sx0, sy1 - sy0, 4);
  if (!back) rr(c, w[0], w[1], w[2] - w[0], w[3] - w[1], 5);
  else { circ(c, G.hubL[0], G.hubL[1], 6); circ(c, G.hubR[0], G.hubR[1], 6); }
  c.fillStyle = col('ch', 0.96); c.fill('evenodd');
  lw(c, cam2, 1.2); c.strokeStyle = col('cr', 0.34); c.beginPath(); rr(c, sx0, sy0, sx1 - sx0, sy1 - sy0, 4); c.stroke();
  // 아래쪽 헤드 구멍
  c.fillStyle = col('ol', 0.9); for (const hx of [-26, -2, 22]) c.fillRect(hx - 4, sy1 - 3.2, 8, 3.2);
  // 나사 다섯
  c.beginPath(); for (const [px, py] of [[-46, -28], [46, -28], [-46, 28], [46, 28], [0, 27]]) circ(c, px, py, 1.3); c.fillStyle = col('cr', 0.4); c.fill();
  if (!back) {
    // 라벨(크림). 창 위아래로
    c.fillStyle = col('cr'); c.beginPath(); rr(c, -44, -29, 88, 11.5, 1.5); c.fill();
    c.beginPath(); rr(c, -44, 12, 88, 8, 1.2); c.fill();
    if (o.title && 12 * cam2.z > 8) wtext(c, o.title, -40, -23.2, 7.4, 'pen', col('ch'), 'left');
    if (16 * cam2.z > 8) {
      wtext(c, o.side || 'A', 38, -23.2, 8, 'head', o.lampB ? col('am') : col('ch'), 'center');
      if (o.cText != null) { wtext(c, o.cText, 40, 16.2, 4.6, 'mono', col('ch'), 'right'); }
      if (o.corner) wtext(c, o.corner, -40, 16.2, 5.6, 'pen', col('ch'), 'left');
    }
    lw(c, cam2, 1); c.strokeStyle = col('cr', 0.5); c.beginPath(); rr(c, w[0], w[1], w[2] - w[0], w[3] - w[1], 5); c.stroke();
    // 리더(투명 구간)가 창에 보이는 정도
    if (o.leader) { c.fillStyle = col('cr', 0.08 * o.leader); c.fillRect(w[0], w[1], w[2] - w[0], w[3] - w[1]); }
  } else {
    // 뒷면 라벨: C-표기 칸
    c.fillStyle = col('cr'); c.beginPath(); rr(c, -44, -29, 88, 19, 1.5); c.fill();
    c.save(); c.scale(-1, 1);
    wtext(c, o.side === 'A' ? 'B' : 'A', 38, -20, 9, 'head', col('ch'));
    c.strokeStyle = col('ch'); lw(c, cam2, 1.2); c.strokeRect(-36, -26, 50, 13);
    wtext(c, 'C-', -33, -19.5, 7, 'mono', col('ch'), 'left');
    if (o.cText) wtext(c, o.cText, -24, -19.5, 6.4, 'mono', col('ch'), 'left');
    c.restore();
  }
  c.restore();
}

// ---------- 테이프 경로: 가이드 → 소거 헤드 → 녹음·재생 헤드 → 캡스턴·핀치 롤러 → 가이드 ----------
function drawHead(c, cam, x, kind, o = {}) {
  const w = G.headW, y0 = G.headY0, y1 = G.headY1;
  if (!vis(cam, x - w, y0 - 2, x + w, y1 + 2)) return;
  c.save();
  if (o.rot) { c.translate(x, G.bandY); c.rotate(o.rot); c.translate(-x, -G.bandY); }
  c.fillStyle = col('ch'); c.beginPath(); rr(c, x - w / 2 - 1, y0 - 1.2, w + 2, y1 - y0 + 2.4, 1.4); c.fill();
  lw(c, cam, 1); c.strokeStyle = col('cr', 0.35); c.stroke();
  // 극 두 쪽: 적층 줄
  const gx = kind === 'erase' ? [x - 0.5, x + 0.5] : [x];
  const pole = (a, b) => {
    c.fillStyle = col('cr', 0.13); c.fillRect(a, y0 + 0.6, b - a, y1 - y0 - 1.2);
    if (0.16 * cam.z > 3) { c.beginPath(); for (let yy = y0 + 0.8; yy < y1 - 0.6; yy += 0.16) { c.moveTo(a, yy); c.lineTo(b, yy); } lw(c, cam, 1); c.strokeStyle = col('cr', 0.09); c.stroke(); }
  };
  pole(x - w / 2 + 0.4, gx[0] - 0.004); pole(gx[gx.length - 1] + 0.004, x + w / 2 - 0.4);
  if (kind === 'erase') { c.fillStyle = col('ch'); c.fillRect(gx[0], y0 + 0.6, gx[1] - gx[0], y1 - y0 - 1.2); }
  // 갭 선(테이프 위로도 비쳐 보이게 나중에 한 번 더 긋는다)
  c.restore();
}
function headGapOverlay(c, cam, x, kind, o = {}) {
  const y0 = G.headY0, y1 = G.headY1;
  if (!vis(cam, x - 3, y0, x + 3, y1)) return;
  c.save(); if (o.rot) { c.translate(x, G.bandY); c.rotate(o.rot); c.translate(-x, -G.bandY); }
  const gxs = kind === 'erase' ? [x - 0.5, x + 0.5] : [x];
  lw(c, cam, Math.max(1.2, 0.002 * cam.z)); c.strokeStyle = kind === 'erase' && !o.on ? col('cr', 0.35) : col('cr', o.on ? 0.95 : 0.7);
  c.beginPath(); for (const gx of gxs) { c.moveTo(gx, y0 + 0.6); c.lineTo(gx, y1 - 0.6); } c.stroke();
  if (o.label && 6 * cam.z > 40 && !(V.narrow && toScreen(cam, x, y1 + 2.6)[1] > V.H * 0.6)) wtext(c, o.label, x, y1 + 2.6, 1.6, 'mono', col('cr', 0.75));   // 모바일: 아래쪽 쪽지 자리와 겹치면 생략
  c.restore();
}
function drawGuides(c, cam, dir = 1) {
  for (const [gx, gy] of [G.guideL, G.guideR]) {
    if (!vis(cam, gx - 4, gy - 4, gx + 4, gy + 4)) continue;
    c.beginPath(); circ(c, gx, gy, G.gR); c.fillStyle = col('cr', 0.8); c.fill();
    c.beginPath(); circ(c, gx, gy, G.gR * 0.4); c.fillStyle = col('ch'); c.fill();
  }
}
function drawCapstan(c, cam, pinch, o = {}) {
  const px = o.x || G.pinchX, side = o.side || 1;
  const cy = G.bandY - side * (G.bandH / 2 + G.capR), py = G.bandY + side * (G.bandH / 2 + G.pinchR + (1 - pinch) * 3.2);
  if (vis(cam, px - 7, Math.min(cy, py) - 7, px + 7, Math.max(cy, py) + 7)) {
    c.beginPath(); circ(c, px, cy, G.capR); c.fillStyle = col('cr', 0.85); c.fill();
    c.beginPath(); circ(c, px, py, G.pinchR); c.fillStyle = col('ch'); c.fill(); lw(c, cam, 1.2); c.strokeStyle = col('cr', 0.4); c.stroke();
    c.beginPath(); circ(c, px, py, 1.4); c.fillStyle = col('cr', 0.6); c.fill();
  }
}
function drawPad(c, cam, x, press) {
  const y1 = G.bandY - G.bandH / 2 - (1 - press) * 1.6, y0 = y1 - 2.4;
  if (!vis(cam, x - 3, y0, x + 3, y1)) return;
  c.fillStyle = col('cr', 0.55); c.fillRect(x - 1.6, y0, 3.2, y1 - y0);
  c.fillStyle = col('ol'); c.fillRect(x - 0.4, y0 - 3, 0.8, 3);
}

// ---------- 테이프 표면: 글자 유니코드 → 자화 줄무늬, 토큰 틈, 자성 알갱이 ----------
const _stripeCache = new Map();
function stripesOf(cp) {
  let v = _stripeCache.get(cp); if (v) return v;
  v = [];
  if (cp > 32) {
    const n = cp < 128 ? 1 + (cp % 2) : 2 + (cp % 3);
    for (let i = 0; i < n; i++) { const w = (0.14 + 0.5 * h2(cp, i)) / n, ctr = (i + 0.5) / n + (h2(i, cp) - 0.5) * 0.18 / n; v.push([clamp(ctr - w / 2), clamp(ctr + w / 2), (i + (cp & 1)) % 2]); }
  }
  _stripeCache.set(cp, v);
  return v;
}
