// 곡별 장면 ① A면: A1-A9, 리더 ①, 오토리버스. 곡마다 카메라 키프레임, 문턱, 그리기, 무대 DOM 배치.
// ---------- 공용: 면마다의 글, 감긴 길이, 띠 ----------
const SIDE_A = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'];
const SIDE_B = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'HX', 'B7', 'EJ'];
function sideText(ids) {
  const off = {}, len = {}; let t = '';
  for (const id of ids) { const l = lineOf(id); if (!l) continue; if (t) t += ' '; off[id] = plen(t); len[id] = plen(l); t += l; }
  return { t, off, len, n: plen(t) };
}
const TA = sideText(SIDE_A), TB = sideText(SIDE_B);
const ORDER_A = ['A1', 'A2', 'A3', 'A4', 'L1', 'A5', 'A6', 'A7', 'A8', 'A9', 'AR'];
const ORDER_B = ['B1', 'B2', 'B3', 'L2', 'B4', 'B5', 'B6', 'L3', 'HX', 'B7', 'EJ'];
function cursorOf(T, order, id, p) {
  if (T.off[id] != null) return T.off[id] + p * T.len[id];
  for (let k = order.indexOf(id) - 1; k >= 0; k--) { const q = order[k]; if (T.off[q] != null) return T.off[q] + T.len[q]; }
  return 0;
}
const curA = (id, p) => cursorOf(TA, ORDER_A, id, p);
const curB = (id, p) => cursorOf(TB, ORDER_B, id, p);
// A면: 감김 릴(오른쪽)에 지나간 글자와 메모가 감긴다(글자 하나 = LAM_A u, 설명용)
function reelsA(id, p) { const Lr = Math.min(G.Lfull, LAM_A * (curA(id, p) + S.memo)); return { Ll: G.Lfull - Lr, Lr }; }
// B면: 오른쪽 릴이 공급, 왼쪽이 감김. B7 p 0.6에서 자기 테이프가 끝난다.
const B_END = TB.off.B7 + 0.6 * TB.len.B7;
const LAM_BX = G.Lfull / B_END;
function fracB(id, p) {
  if (id === 'EJ') return 1;
  if (id === 'B7') { const f0 = clamp((TB.off.B7 + S.dub) / B_END, 0, 0.995); return p < 0.6 ? lerp(f0, 1, p / 0.6) : 1; }
  return clamp((curB(id, p) + S.dub) / B_END, 0, 0.995);
}
function reelsB(id, p) { const Lr = G.Lfull * (1 - fracB(id, p)); return { Ll: G.Lfull - Lr, Lr }; }
// 띠: A면은 테이프가 오른쪽으로 흘러 방금 녹음한 글이 갭 바로 오른쪽에, B면은 왼쪽으로 흘러 돌아간 갭(x = −26) 왼쪽에 놓인다
function bandA(id, p, extra = {}) { const s = curA(id, p) * G.cw; return { text: TA.t, rev: true, shift: G.rp + s, recTo: s, ...extra }; }
function bandB(id, p, extra = {}) { const s = curB(id, p) * G.cw; return { text: TB.t, shift: -26 - s, recTo: s, ...extra }; }
function worldA(id, p) {
  const w = worldState(), R = reelsA(id, p);
  w.Ll = R.Ll; w.Lr = R.Lr; w.band = bandA(id, p); w.sideLamp = 'A'; w.headLabels = true;
  return w;
}
function worldB(id, p) {
  const w = worldState(), R = reelsB(id, p);
  Object.assign(w, { Ll: R.Ll, Lr: R.Lr, lam: LAM_BX, band: bandB(id, p), side: 'B', dir: -1, headRot: Math.PI, pinch: 0, pinchB: 1, showB: true, padX: -26, lampB: 1, sideLamp: 'B', headLabels: true });
  return w;
}
// 근경 좌표: 카메라 초점이 (fx,fy)일 때 세계 (x,y)에 겹쳐 보일 자리
const nearPt = (x, y, fx, fy) => { const q = nearAt(x, y, fx, fy); return { x: q[0], y: q[1] }; };
// 화면 크기에 맞춘 배율(세계 상자 w×h가 화면 비율 f 안에 들게)
const fitZ = (wu, hu, f = 0.9) => () => Math.min(V.W * f / wu, V.H * f / hu);
// DOM 쓰기는 바뀔 때만
const _tx = new WeakMap();
function setText(el, v) { if (!el) return; v = String(v); if (_tx.get(el) !== v) { _tx.set(el, v); el.textContent = v; } }
const _st = new WeakMap();
function setTf(el, v) { if (!el) return; if (_st.get(el) !== v) { _st.set(el, v); el.style.transform = v; } }
function setCls(el, cls, on) { if (el && el.classList.contains(cls) !== !!on) el.classList.toggle(cls, !!on); }
// 램프 깜빡임: 1.5초 간격(초당 3회 미만)
const blink = () => { S.anim = true; return Math.floor(S.now / 750) % 2 === 0; };
// 화면 좌표의 요소 하나를 a→b로 옮기는 이동(재배치). t는 0-1, 곡선은 위로 휘어 간다.
function moveRect(c, a, b, t, color, lift = 0.12) {
  const k = sstep(t), x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * V.H * lift;
  const w = lerp(a.w, b.w, k), h = lerp(a.h, b.h, k), r = lerp(a.r || 0, b.r || 0, k);
  c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = color; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
}
// 페이지가 세는 값: 숫자 종류별 개수는 ui.js가 DOM에서 센다
const _el = new Map();
const byEl = id => { let e = _el.get(id); if (e === undefined) { e = document.getElementById(id); _el.set(id, e); } return e; };

// ---------- A1 「감기는 대화」 (세트피스, 아홉 단계) ----------
// 10자 자: 테이프 표면 위에 겹쳐 긋는 글자 칸 눈금(한 칸 0.1u)
function charRuler(c, cam, x0, y, n) {
  c.save(); lw(c, cam, 1.6); c.strokeStyle = col('cr', 0.92); c.beginPath();
  c.moveTo(x0, y); c.lineTo(x0 + n * G.cw, y);
  for (let i = 0; i <= n; i++) { const x = x0 + i * G.cw, h = i % 5 === 0 ? 0.05 : 0.03; c.moveTo(x, y - h); c.lineTo(x, y + h); }
  c.stroke();
  if (G.cw * cam.z > 60) for (let i = 1; i <= n; i++) wtext(c, String(i), x0 + (i - 0.5) * G.cw, y + 0.045, 0.014, 'mono', col('cr', 0.9));
  c.restore();
}
// 21번: 언어 이름표 15장이 데크 앞 책상에 붙는다(이름표가 왼쪽부터 붙어 나간다)
function langTags(c, cam, k) {
  const L = DATA.spec.languages, n = L.length, w = 27, h = 9, gx = 3, x0 = -((w + gx) * 5 - gx) / 2;
  for (let i = 0; i < n; i++) {
    const t = clamp(k * n - i); if (t <= 0) break;
    const x = x0 + (i % 5) * (w + gx), y = 131 + Math.floor(i / 5) * (h + 3);
    c.fillStyle = col('cr', 0.92); c.fillRect(x, y, w * t, h);
    if (t >= 1 && w * cam.z > 40) wtext(c, L[i], x + w / 2, y + h / 2, 3.4, 'mono', col('ch'), 'center');
  }
}
SCN.A1 = {
  cam: [
    [0, 'desk', 0, 10], [0.08, 'desk', 0, 4, 0, 1.15],
    [0.15, 'window', 0, -3], [0.18, 'window', -8, -3, 0, 1.6],
    [0.24, 'path', -38, 16], [0.30, 'path', -41, 34],
    [0.34, 'gap', -26, 36], [0.41, 'gap', -3, 36],
    [0.46, 'stripe', -1.3, 36], [0.52, 'stripe', -1.0, 36, 0, 0.9], [0.62, 'stripe', -0.9, 36, 0, 0.9],
    [0.68, 'path', 22, 35], [0.74, 'path', 32, 22],
    [0.80, 'window', 21, -3, 0, 1.3], [0.86, 'window', 14, -1],
    [1, 'desk', 0, 10],
  ],
  thr: [[0.38, 0.12, 5, 'pad'], [0.60, 0.12, 5, 'val'], [0.68, 0.1, 4, 'pinch']],
  num: [0, 0.08], giant: [0.52, 0.60],
  cuts: [0.04, 0.36, 0.56, 0.8, 1],
  draw(c, cam, p) {
    const w = worldA('A1', p);
    w.band.tokens = seg(p, 0.52, 0.60);
    w.pad = edge('A1', 'pad', p, 0.38);
    w.pinch = edge('A1', 'pinch', p, 0.68);
    drawWorld(c, cam, w);
    if (p > 0.44 && p < 0.7) charRuler(c, cam, -1.5, 36.14, 10);
    if (p > 0.86) langTags(c, cam, seg(p, 0.87, 0.97));
  },
  near(c, cam) {
    drawNearSet(c, cam, [
      { k: 'pencil', ...nearPt(-232, 150, 0, 10), a: -0.16, len: 170, w: 7 },
      { k: 'case', ...nearPt(140, 128, 0, 10), s: 1 },
      { k: 'screw', ...nearPt(-14, 36.6, -14, 36), r: 1.3, a: 0.5 },
      { k: 'axle', ...nearPt(24, 44, 24, 36), r: 1.6 },
    ]);
  },
  dom(p, s, cam) {
    const R = reelsA('A1', p), rr = reelR(R.Lr);
    placeLab(s, 'ruler', cam, -1.5, 36.14, p > 0.46 && p < 0.66, 0, -40);
    placeLab(s, 'layer', cam, 21 + rr, -3 - rr, p > 0.76 && p < 0.92, 10, -12);
    placeLab(s, 'count', cam, 21, -3 + rr, p > 0.86, -30, 14);
    placeLab(s, 'lang', cam, -75, 160, p > 0.9, 0, 6);
    setText(byEl('A1-chars'), fmt(TA.len.A1));
    setText(byEl('A1-memo'), fmt(S.memo));
    setText(byEl('A1-layers'), fmt(Math.floor((TA.len.A1 + S.memo) / 10)));
  },
  alt(p) {
    return p < 0.08 ? '책상 위 데크 정면. 테이프 한 가닥이 곡 번호 A1의 획을 감으며 채운다.'
      : p < 0.18 ? '카세트 창 안으로 들어간다. 감김 릴은 아직 허브뿐이다.'
      : p < 0.30 ? '공급 릴에서 풀린 테이프를 따라 가이드 롤러를 돈다.'
      : p < 0.42 ? '꺼진 소거 헤드를 지나 녹음·재생 헤드의 갭에 다가간다. 패드가 테이프를 헤드에 붙인다.'
      : p < 0.52 ? '방금 기록된 테이프 표면. 지금 읽는 문장이 글자마다 자화 줄무늬가 되어 지나간다.'
      : p < 0.62 ? '2.5글자마다 무자화 틈이 그어져 테이프가 토큰 마디로 나뉜다. 22번 글자/토큰 2.5.'
      : p < 0.74 ? '캡스턴과 핀치 롤러 사이. 롤러가 테이프를 문다.'
      : p < 0.86 ? '감김 릴. 한 줄과 메모가 겹으로 감긴다. 겹 하나는 10자(설명용).'
      : '책상으로 물러난다. 감김 릴 곁에 이 곡의 글자 수, 데크 앞에 언어 이름표 15장.';
  },
};

// ---------- A2 「규격 스티커」: 껍데기와 속지의 전개도 위 열여섯 장 ----------
const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯';
const NET = { x: 0, y: -270 };   // 전개도를 펼치는 자리(데크 위 허공). 앞면은 카세트 그대로
const NF = {   // 면: 사각형(전개도 좌표)과 경첩 쪽, 펼쳐지는 p
  T: { r: [-50, -44, 50, -32], h: 'b', p: [0.12, 0.18] }, Bt: { r: [-50, 32, 50, 44], h: 't', p: [0.28, 0.31] },
  Bk: { r: [-50, 44, 50, 108], h: 't', p: [0.34, 0.40] }, L: { r: [-62, -32, -50, 32], h: 'r', p: [0.48, 0.51] },
  R: { r: [50, -32, 62, 32], h: 'l', p: [0.48, 0.51] }, J1: { r: [62, -32, 162, 32], h: 'l', p: [0.55, 0.59] },
  J2: { r: [-162, -32, -62, 32], h: 'r', p: [0.55, 0.59] }, JS: { r: [-50, 108, 50, 118], h: 't', p: [0.58, 0.62] },
};
const NF_ORDER = ['T', 'Bt', 'Bk', 'JS', 'L', 'R', 'J1', 'J2'];
// 스티커: 번호, 면, 자리 [x,y,w,h], 붙는 p
const STK = [
  [1, 'T', [-48, -43, 22, 10], 0.19], [2, 'T', [-24, -43, 22, 10], 0.22], [3, 'T', [0, -43, 22, 10], 0.25], [4, 'T', [24, -43, 24, 10], 0.28],
  [5, 'Bt', [-46, 33, 40, 10], 0.33], [6, 'Bk', [-44, 52, 48, 20], 0.42], [7, 'Bk', [8, 52, 38, 20], 0.46],
  [8, 'L', [-61.5, -24, 11, 34], 0.53], [9, 'R', [50.5, -24, 11, 34], 0.55],
  [10, 'J1', [68, -28, 44, 26], 0.60], [11, 'J1', [116, -28, 42, 26], 0.62], [12, 'J2', [-158, -28, 46, 30], 0.64], [13, 'J2', [-108, -28, 42, 30], 0.66],
  [14, 'J1', [68, 2, 44, 26], 0.68], [15, 'Bk', [-44, 76, 90, 14], 0.70], [16, 'J1', [116, 2, 42, 26], 0.72],
];
const spineP = i => 0.62 + (i + 1) * 0.13 / 29;   // 등 띠 스물아홉 칸이 붙는 p(마지막이 0.75)
function foldOf(f, p) { const F = NF[f]; return sstep(seg(p, F.p[0], F.p[1])) * (1 - sstep(seg(p, 0.86, 0.93))); }
function faceXf(c, f, u) {
  const r = NF[f].r, h = NF[f].h, hx = h === 'l' ? r[0] : h === 'r' ? r[2] : 0, hy = h === 't' ? r[1] : h === 'b' ? r[3] : 0;
  c.translate(NET.x + hx, NET.y + hy);
  if (h === 'l' || h === 'r') c.scale(Math.max(u, 0.001), 1); else c.scale(1, Math.max(u, 0.001));
  c.translate(-hx, -hy);
}
// 글을 상자 폭에 맞춰 줄바꿈해 쓴다(세계 단위 글자 크기)
function wwrap(c, s, x, y, maxW, size, font, color, lh = 1.25, maxLines = 6) {
  const f = font === 'pen' ? '"Nanum Pen Script", cursive' : font === 'mono' ? '"IBM Plex Mono", monospace' : '"IBM Plex Sans KR", sans-serif';
  c.font = `${size}px ${f}`; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'top';
  let line = '', n = 0;
  for (const ch of s) {
    if (c.measureText(line + ch).width > maxW && line) { c.fillText(line, x, y + n * size * lh); line = ''; if (++n >= maxLines) return; }
    line += ch;
  }
  if (line) c.fillText(line, x, y + n * size * lh);
}
// 종이 결: 화면 14px마다 섬유 한 올(가까이 다가갔을 때만)
function paperGrain(c, cam, x, y, w, h, seed, ink = 0.13) {
  const v = viewRect(cam, 4), x0 = Math.max(x, v[0]), x1 = Math.min(x + w, v[2]), y0 = Math.max(y, v[1]), y1 = Math.min(y + h, v[3]);
  if (x1 <= x0 || y1 <= y0) return;
  const st = 14 / cam.z; c.beginPath();
  for (let gx = Math.floor(x0 / st); gx * st < x1; gx++) for (let gy = Math.floor(y0 / st); gy * st < y1; gy++) {
    const px = (gx + h2(gx, gy + seed)) * st, py = (gy + h2(gy, gx - seed)) * st, a = h2(gx * 7, gy) * Math.PI, l = st * (0.5 + h2(gx, gy * 3));
    c.moveTo(px, py); c.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
  }
  lw(c, cam, 1); c.strokeStyle = col('ch', ink); c.stroke();
}
function drawSticker(c, cam, n, r, p, pn) {
  const it = DATA.spec.items[n - 1], [x, y, w, h] = r;
  let dy = 0, rot = 0, sc = 1;
  if (p < pn) { const t = seg(p, pn - 0.03, pn); if (t <= 0) return; dy = -(1 - t) * 16; rot = (1 - t) * 0.18; }
  else sc = 2 - edge('A2', 's' + n, p, pn);   // 붙는 순간 눌렸다 펴진다
  c.save(); c.translate(NET.x + x + w / 2, NET.y + y + h / 2 + dy); c.rotate(rot); c.scale(sc, sc); c.translate(-w / 2, -h / 2);
  c.fillStyle = col('cr'); c.fillRect(0, 0, w, h); lw(c, cam, 1.2); c.strokeStyle = col('ch'); c.strokeRect(0, 0, w, h);
  const big = h * cam.z > 260;
  if (big) paperGrain(c, { ...cam, x: cam.x - NET.x - x, y: cam.y - NET.y - y - dy }, 0, 0, w, h, n);
  if (h * cam.z > 22) {
    const vert = w < h * 0.5, fs = Math.min(h * 0.2, w * (vert ? 0.32 : 0.11), 3.4);
    if (big) { c.save(); c.strokeStyle = col('ch', 0.28); c.lineWidth = fs * 0.09; c.lineJoin = 'round'; c.font = `${fs}px "IBM Plex Sans KR", sans-serif`; c.textBaseline = 'top'; c.strokeText(CIRC[n - 1] + ' ' + it.name, w * 0.05, h * 0.08); c.restore(); }
    wtext(c, CIRC[n - 1], w * 0.05, h * 0.08, fs * 1.2, 'var', col('ch'), 'left', 'top');
    wwrap(c, it.value, w * 0.05, h * 0.08 + fs * 1.5, w * 0.9, fs * 0.82, 'var', col('ch'), 1.2, vert ? 9 : 3);
    wtext(c, it.src.join('·'), w * 0.95, h * 0.92, fs * 0.7, 'mono', col('ch', 0.8), 'right', 'bottom');
    if (n === 10 && h * cam.z > 60) for (let i = 0; i < DATA.spec.platforms.length; i++) { c.beginPath(); circ(c, w * 0.12 + i * w * 0.108, h * 0.72, h * 0.07); lw(c, cam, 1); c.strokeStyle = col('am'); c.stroke(); }
    if (n === 12 && h * cam.z > 60) {   // 12번(제조사 발표)과 13번(제3자 측정)을 0에서 시작하는 막대로
      const bars = [[89.9, 0], [93.9, 0], [66.4, 0], [67.7, 0], [59, 1], [48, 1]];
      bars.forEach(([v, k], i) => { const by = h * 0.5 + i * h * 0.075 + k * h * 0.03; c.fillStyle = col('ch', 0.12); c.fillRect(w * 0.05, by, w * 0.9, h * 0.05); c.fillStyle = k ? col('ch', 0.55) : col('ch'); c.fillRect(w * 0.05, by, w * 0.9 * v / 100, h * 0.05); });
    }
  }
  c.restore();
}
function drawNet(c, cam, p) {
  for (const f of NF_ORDER) {
    const u = foldOf(f, p); if (u < 0.01) continue;
    const r = NF[f].r, paper = f[0] === 'J';
    c.save(); faceXf(c, f, u);
    c.fillStyle = paper ? col('cr', 0.9) : col('ch', 0.97); c.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    lw(c, cam, 1); c.strokeStyle = paper ? col('ch', 0.55) : col('cr', 0.34); c.strokeRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    if (f === 'Bk') {   // 뒷면의 C-표기 칸: A2에서는 비어 있다
      c.strokeStyle = col('cr', 0.7); lw(c, cam, 1.2); c.strokeRect(-44, 94, 40, 10);
      if (10 * cam.z > 14) wtext(c, 'C-', -42, 99, 6, 'mono', col('cr', 0.85), 'left');
    }
    if (f === 'JS') {   // 등 띠 스물아홉 칸: 확인한 칸에만 인쇄 스티커, 빈 칸은 떼어 낸 자국, 모든 칸에 조회한 연필 점
      const cw = 100 / 29;
      DATA.spec.cells.forEach((cl, i) => {
        const x = -50 + i * cw, on = p >= spineP(i);
        c.beginPath(); circ(c, x + cw / 2, 116.4, 0.35); c.fillStyle = col('ch', 0.8); c.fill();
        if (!on) return;
        if (cl.st === 'ok') { c.fillStyle = col('cr'); c.fillRect(x + 0.3, 109, cw - 0.6, 6); lw(c, cam, 1); c.strokeStyle = col('ch', 0.7); c.strokeRect(x + 0.3, 109, cw - 0.6, 6); }
        else { c.setLineDash([0.6, 0.5]); lw(c, cam, 1); c.strokeStyle = col('cr', 0.6); c.strokeRect(x + 0.3, 109, cw - 0.6, 6); c.setLineDash([]); c.fillStyle = col('cr', 0.08); c.fillRect(x + 0.6, 110, cw - 1.2, 4); }
        if (cw * cam.z > 16) wtext(c, String(cl.n), x + cw / 2, 112, 1.8, 'mono', cl.st === 'ok' ? col('ch') : col('cr', 0.7));
      });
    }
    if (f === 'J2' && p > 0.72 && 30 * cam.z > 40) {
      const n = DATA.spec.items.length, k = DATA.spec.items.filter(x => x.st === 'ok').length;
      wtext(c, `「규격 표기 확인」 ${k}장 · 「귀로 기억」 ${n - k}장 · 「표기 없음」 0장`, -158, 27, 3.2, 'pen', col('ch'), 'left');
    }
    c.restore();
    c.save(); faceXf(c, f, u); c.translate(-NET.x, -NET.y);
    for (const [n, ff, rr, pn] of STK) if (ff === f) drawSticker(c, cam, n, rr, p, pn);
    c.restore();
  }
}
SCN.A2 = {
  cam: [
    [0, 'desk', 0, 10], [0.06, 'desk', 0, -70, 0, 1.2],
    [0.12, 'window', NET.x, NET.y, 0, 0.75],
    [0.20, fitZ(104, 14, 0.96), NET.x, NET.y - 38], [0.29, fitZ(104, 14, 0.96), NET.x + 4, NET.y - 38],
    [0.35, fitZ(112, 44, 0.9), NET.x, NET.y + 40],
    [0.44, 'path', NET.x - 20, NET.y + 62], [0.50, () => 0.6 * V.S / 20, NET.x - 20, NET.y + 62],
    [0.56, fitZ(150, 84, 0.9), NET.x, NET.y + 8],
    [0.75, fitZ(330, 166, 0.94), NET.x, NET.y + 36], [0.86, fitZ(330, 166, 0.94), NET.x, NET.y + 36],
    [1, 'desk', 0, 10],
  ],
  thr: [...STK.map(([n, , , pn]) => [pn, 0.12, 4, 's' + n]), [0.75, 0.12, 4, 'val']],
  num: [0, 0.07], giant: [0.62, 0.75],
  draw(c, cam, p) {
    const w = worldA('A2', p);
    const k = sstep(seg(p, 0.02, 0.11)) * (1 - sstep(seg(p, 0.90, 0.99)));
    w.cas = { x: lerp(0, NET.x, k), y: lerp(0, NET.y, k), rot: 0, s: 1, flip: 0 };
    if (k > 0.02) { w.bandX0 = w.bandX1 = 0; }
    w.cText = '';
    drawWorld(c, cam, w);
    if (p > 0.11 && p < 0.94) drawNet(c, cam, p);
  },
  near(c, cam) {
    drawNearSet(c, cam, [{ k: 'case', ...nearPt(150, 126, 0, 10), s: 1 }, { k: 'pencil', ...nearPt(-240, 152, 0, 10), a: -0.12 }]);
  },
  dom(p, s, cam) {
    const btns = s.A2b || (s.A2b = $$('#A2-net .stk'));
    for (const [n, f, r, pn] of STK) {
      const b = btns[n - 1], u = foldOf(f, p);
      let on = !!cam && p >= pn && u > 0.95, sx = 0, sy = 0;
      if (on) { [sx, sy] = toScreen(cam, NET.x + r[0], NET.y + r[1] + r[3] / 2); on = sx > -40 && sx < V.W - 20 && sy > 40 && sy < V.H - 40; }
      if (b.tabIndex !== (on ? 0 : -1)) b.tabIndex = on ? 0 : -1;
      if (!on) { setTf(b, 'translate(-200vw,0)'); continue; }
      setCls(b, 'sm', r[2] * cam.z < 140);
      setTf(b, `translate(${Math.max(4, sx).toFixed(1)}px, ${(sy - 22).toFixed(1)}px)`);
    }
    const sp = s.A2s || (s.A2s = $$('#A2-spine .sp'));
    sp.forEach((e, i) => setCls(e, 'off', p < spineP(i)));
    setTf(byEl('A2-spine'), p > 0.58 && p < 0.9 ? 'translate(-50%, 0)' : 'translate(-50%, 70svh)');
  },
  alt(p) {
    return p < 0.12 ? '뚜껑이 열리고 카세트가 데크에서 빠져나와 다가온다.'
      : p < 0.31 ? '카세트 옆면이 화면을 가로로 채우고 ①-④ 스티커가 차례로 붙는다.'
      : p < 0.56 ? '뒷면이 펼쳐진다. ⑥ 테이프 길이 스티커 한 장의 종이 결과 잉크가 화면 가득 보인다.'
      : p < 0.86 ? '속지까지 펼친 전개도 전체. 등 띠 스물아홉 칸 가운데 확인한 26칸에만 인쇄 스티커가 붙는다.'
      : '전개도가 접히고 카세트가 데크로 돌아간다. 뒷면 C-표기 칸만 비어 있다.';
  },
};

// ---------- A3 「테이프의 길이」 (세트피스, 수치 절정): 1토큰에서 C-표기까지 자릿수마다 10배씩 물러난다 ----------
// 설명용 축척: 토큰 한 마디 = 허브 둘레의 1/1000. 그러면 허브 한 바퀴 = 1,000토큰이고 카세트 한 개 = 100만 토큰이다.
const TOK3 = TAU * G.r0 / 1000;
const U3 = d => Math.pow(10, d) * TOK3 / 0.6;          // 자릿수 d에서 화면 짧은 변이 담는 세계 길이
const Z3 = d => 0.6 * V.S / (Math.pow(10, d) * TOK3);  // 자릿수 d의 배율: 10^d 토큰이 짧은 변의 60%
const R4 = 0.3 * U3(4), RG = 2.4 * R4;                 // 1만 토큰 릴(크게 그림)과 릴 사이 간격
const C4 = [G.hubR[0] + 0.45 * U3(4), 125 - R4];
const reelX = i => C4[0] + i * RG;
const R0S = 0.4 * R4, KAP = (R4 * R4 - R0S * R0S) / 1e4; // 릴 반경 r = √(r0² + N·κ)로 겹마다 다시 계산
const ringR = N => Math.sqrt(R0S * R0S + N * KAP);
const F3 = [[G.rp + 0.5 * TOK3, 36], [G.rp + 5 * TOK3, 36], [G.rp + 50 * TOK3, 36], [21, 10], [330, -60], [reelX(4.5), -300], [reelX(49.5), -2500]];
const LOGK = [[0.10, 0], [0.20, 1], [0.28, 2], [0.36, 3], [0.44, 4], [0.525, 5], [0.64, Math.log10(990000)]];
// 감긴 토큰 수 T(p): 자릿수 구간은 로그로, 마지막 릴은 선형으로 감아 정확히 1,000,000에서 멈춘다
function tokA3(p) {
  if (p >= 0.70) return 1e6;
  if (p >= 0.64) return lerp(990000, 1e6, (p - 0.64) / 0.06);
  if (p <= 0.10) return 1;
  for (let i = 0; i < LOGK.length - 1; i++) { const [a, la] = LOGK[i], [b, lb] = LOGK[i + 1]; if (p <= b) return Math.pow(10, lerp(la, lb, (p - a) / (b - a))); }
  return 990000;
}
// 미리 감기: A1에서 누적한 길이(한 줄 + 메모)부터 끝까지. 남은 양 12% 아래에서 램프가 켜진다.
const L3start = () => Math.min(G.Lfull, LAM_A * (TA.len.A1 + S.memo));
const pWarn3 = () => { const L0 = L3start(); return 0.76 + 0.14 * clamp((0.88 * G.Lfull - L0) / Math.max(1, G.Lfull - L0)); };
function prewind3(p) {
  const L0 = L3start(), L = lerp(L0, G.Lfull, seg(p, 0.76, 0.90)), rem = 1 - L / G.Lfull;
  const xs = rem >= 0.12 ? -31 - (rem - 0.12) * 600 : lerp(-31, 50, (0.12 - rem) / 0.12);
  return { L, rem, xs };
}
function camA3(p) {
  if (p < 0.10) {   // 창(뒤집힌 라벨 반대면) → 녹음·재생 갭 위 1토큰
    const t = seg(p, 0.05, 0.10), z0 = LV.window(), z1 = Z3(0), z = Math.exp(lerp(Math.log(z0), Math.log(z1), sstep(t)));
    const w = Math.abs(z1 - z0) > 1e-6 ? (1 / z - 1 / z0) / (1 / z1 - 1 / z0) : 1;
    return { x: lerp(0, F3[0][0], w), y: lerp(-3, F3[0][1], w), z, rot: 0 };
  }
  if (p < 0.72) {
    const D = clamp(Math.log10(tokA3(Math.min(p, 0.64))), 0, 6), d = Math.min(5, Math.floor(D)), f = D - d;
    const w = (Math.pow(10, f) - 1) / 9;   // 닮음변환 고정점 가중치(배율이 바뀌어도 화면 위 한 점이 머문다)
    return { x: lerp(F3[d][0], F3[d + 1][0], w), y: lerp(F3[d][1], F3[d + 1][1], w), z: Z3(D), rot: 0 };
  }
  if (p < 0.78) {   // 벽에서 주행로로 이음 없이 되돌아온다
    const t = sstep(seg(p, 0.72, 0.78)), z0 = Z3(6), z1 = LV.path(), z = Math.exp(lerp(Math.log(z0), Math.log(z1), t));
    const w = (1 / z - 1 / z0) / (1 / z1 - 1 / z0);
    return { x: lerp(F3[6][0], -20, w), y: lerp(F3[6][1], 36, w), z, rot: 0 };
  }
  const xs = prewind3(p).xs, zg = LV.gap() * 1.6;
  if (p < 0.86) { const t = sstep(seg(p, 0.78, 0.80)); return { x: lerp(-20, clamp(xs, -40, 30), t), y: 36, z: Math.exp(lerp(Math.log(LV.path()), Math.log(zg), t)), rot: 0 }; }
  const t = sstep(seg(p, 0.86, 0.92)), z = Math.exp(lerp(Math.log(zg), Math.log(LV.window() * 1.15), t)), w = (1 / z - 1 / zg) / (1 / (LV.window() * 1.15) - 1 / zg);
  return { x: lerp(clamp(xs, -40, 30), -10, w), y: lerp(36, 4, w), z, rot: 0 };
}
// 허브 한 바퀴 = 1,000토큰: 실제 개수만큼 눈금을 긋는다
function hubRing(c, cam, T) {
  const n = Math.min(1000, Math.floor(T)); if (n < 1) return;
  const [hx, hy] = G.hubR, r = G.r0 + 0.02, tick = 7 / cam.z;
  c.beginPath(); c.arc(hx, hy, r, -Math.PI / 2, -Math.PI / 2 + TAU * n / 1000);
  lw(c, cam, 2.4); c.strokeStyle = col('am'); c.stroke();
  if (TAU * r * cam.z / 1000 > 0.4) {
    c.beginPath();
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + TAU * i / 1000; c.moveTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r); c.lineTo(hx + Math.cos(a) * (r + tick), hy + Math.sin(a) * (r + tick)); }
    lw(c, cam, 0.8); c.strokeStyle = col('am', 0.7); c.stroke();
  }
}
// 설명용으로 크게 그린 1만 토큰 릴: 겹 하나 = 1,000토큰, 반경은 겹마다 √(r0² + N·κ)
function bigReel(c, cam, x, y, N) {
  if (!vis(cam, x - R4, y - R4, x + R4, y + R4)) return;
  const tiny = R4 * cam.z < 6;
  c.beginPath(); circ(c, x, y, R4); lw(c, cam, 1); c.strokeStyle = col('cr', 0.45); c.stroke();
  if (N >= 1e4 && tiny) { c.beginPath(); circ(c, x, y, R4); c.fillStyle = col('cr', 0.5); c.fill(); return; }
  const full = Math.floor(N / 1000), part = (N % 1000) / 1000;
  if (full) { c.beginPath(); circ(c, x, y, ringR(full * 1000)); c.fillStyle = col('ch', 0.85); c.fill(); }
  c.beginPath(); circ(c, x, y, R0S); c.fillStyle = col('cr', 0.85); c.fill();
  if (!tiny) {
    c.beginPath(); for (let k = 1; k <= full; k++) circ(c, x, y, ringR(k * 1000));
    lw(c, cam, 1.2); c.strokeStyle = col('cr', 0.75); c.stroke();
    if (part > 0) { const r = ringR((full + 1) * 1000); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * part); lw(c, cam, 2); c.strokeStyle = col('am'); c.stroke(); }
  }
}
// 벽을 따라 놓인 꽂이: 열 개마다 칸막이
function shelf3(c, cam, n) {
  const x0 = reelX(0) - RG / 2, x1 = reelX(Math.max(0, n - 1)) + RG / 2, top = 125 - 2.4 * R4;
  if (!vis(cam, x0, top, x1, 130)) return;
  c.beginPath(); for (let k = 0; k <= Math.ceil(n / 10); k++) { const x = reelX(k * 10) - RG / 2; c.moveTo(x, 125); c.lineTo(x, top); }
  c.moveTo(x0, top); c.lineTo(x1, top);
  lw(c, cam, 1.4); c.strokeStyle = col('cr', 0.3); c.stroke();
}
SCN.A3 = {
  camFn: camA3, cam: [[0, 'window', 0, -3]],
  thr: [[0.70, 0.12, 6, 'val'], [pWarn3, 0.1, 4, 'warn']],
  num: [0, 0.06], giant: [0.62, 0.70],
  cuts: [0.02, 0.27, 0.5, 0.74, 0.97],
  draw(c, cam, p) {
    const T = tokA3(p), w = worldA('A3', p), pre = p >= 0.74 ? prewind3(p) : null;
    w.cas.flip = 1 - sstep(seg(p, 0.05, 0.09));   // 처음엔 라벨 반대면: 빈 C-표기 칸
    w.cText = p >= 0.70 ? '1,000,000' : '';
    if (pre) {
      w.Lr = pre.L; w.Ll = G.Lfull - pre.L;
      const sh = G.rp + pre.L / LAM_A * G.cw;
      w.band = { text: TA.t, rev: true, shift: sh, recTo: curA('A3', 1) * G.cw, leaderFrom: sh - pre.xs, spliceW: 3 };
      w.lampEnd = pre.rem < 0.12 ? blink() : 0;
      w.leaderWin = clamp((0.12 - pre.rem) / 0.12);
    } else {   // 자릿수 줌: 띠에는 1토큰 마디(설명용 축척)로, 감김 릴에는 같은 길이가 실제 축척으로 감긴다
      w.Lr = Math.min(1e4, T) * TOK3; w.Ll = G.Lfull - w.Lr;
      const s = Math.min(T, 800) * TOK3;
      w.band = { text: TA.t, rev: true, shift: G.rp + s, recTo: s, cw: TOK3 / 2.5, tok: TOK3, tokens: 1 };
    }
    drawWorld(c, cam, w);
    if (pre) return;
    if (T >= 100) hubRing(c, cam, T);
    if (T > 1000) {
      const n = Math.min(100, Math.ceil(T / 1e4));
      shelf3(c, cam, p > 0.5 ? Math.max(10, n) : n);
      for (let i = 0; i < n; i++) bigReel(c, cam, reelX(i), C4[1], clamp(T - i * 1e4, 0, 1e4));
      if (p < 0.5) {   // 같은 1,000토큰을 크게 그렸다는 표시
        c.setLineDash([6 / cam.z, 5 / cam.z]); lw(c, cam, 1.2); c.strokeStyle = col('am', 0.8);
        c.beginPath(); c.moveTo(G.hubR[0] + G.r0, G.hubR[1]); c.lineTo(C4[0] - ringR(1000), C4[1]); c.stroke(); c.setLineDash([]);
      }
    }
  },
  dom(p, s, cam) {
    const T = tokA3(Math.min(p, 0.70)), D = p >= 0.70 ? 6 : Math.floor(Math.log10(T) + 1e-9);
    const lis = s.A3r || (s.A3r = $$('#A3-ruler li[data-d]'));
    lis.forEach(li => setCls(li, 'on', p > 0.08 && +li.dataset.d <= D));
    setTf(byEl('A3-ruler'), p > 0.07 && p < 0.80 ? 'none' : 'translateX(-60vw)');
    const pens = s.A3p || (s.A3p = $$('#A3-pencil li'));
    pens.forEach((li, i) => setTf(li, p > 0.70 + i * 0.012 && p < 0.80 ? 'translateX(0)' : 'translateX(-120vw)'));
    placeLab(s, 'unit', cam, C4[0] - R4, C4[1] - R4 * 1.1, p > 0.40 && p < 0.72, 0, -10);
    const L = s.labs && s.labs.drv;
    if (L && cam && p > 0.70 && p < 0.78) placeAt(L, V.W * 0.5 - L.w / 2, V.H * 0.64); else placeLab(s, 'drv', null, 0, 0, false);
    placeLab(s, 'lamp', cam, 100, -22, p > pWarn3() && p > 0.78, 14, -34);
  },
  alt(p) {
    const T = tokA3(p);
    return p < 0.08 ? '카세트가 뒤집혀 라벨 반대면이 보인다. C-표기 칸이 비어 있다.'
      : p < 0.70 ? `자릿수 줌. 지금 ${T < 1e4 ? '테이프와 허브' : T < 1e5 ? '책상 위 릴' : '벽을 따라 꽂힌 릴'} 단계. 왼쪽 로그 눈금 자가 한 칸씩 오른다(카메라가 자릿수마다 10배 물러남).`
      : p < 0.76 ? 'C-표기 1,000,000 토큰이 확정되고 연필 눈금(11번, 25번, 28번)이 선다.'
      : p < 0.90 ? '끝까지 미리 감는다. 자기 테이프와 투명 리더의 이음매가 지나가고, 남은 양이 12% 아래로 내려가면 엔드 램프가 호박색으로 깜빡인다.'
      : '카세트 창에 투명한 리더만 보인다.';
  },
};

// ---------- A4 「손글씨와 카운터」: 조사 전 손글씨와 스티커 값을 두 가닥으로 맞대어 감는다 ----------
const K4 = { x: 0, y: -250 };                                   // 대조 카드 자리(데크 위). 카드 좌표 가로 −90..90, 세로 −30..30
const SX0 = -42, SL4 = 72, BIG4 = 0.8 * SL4, TICK4 = 0.1 * SL4;  // 가닥 원점(0), 가닥 자리, 큰 값(80%), 눈금 토막(10%)
const RY4 = i => -22.5 + 3 * i;
const CMP4 = DATA.spec.compare.map((r, i) => {
  const hw = (DATA.hand.find(h => h.n === r.n) || {}).text || r.hand;
  const o = { ...r, i, hw, same: r.v === '같음', diff: r.v === '다름' };
  if (r.num) { const k = BIG4 / Math.max(r.num[0], r.num[1]); o.la = r.num[0] * k; o.lb = r.num[1] * k; o.ratioV = Math.max(r.num[0], r.num[1]) / Math.min(r.num[0], r.num[1]); }
  else { o.ca = [...hw]; o.cb = [...r.stick]; o.cell = Math.min(1.5, SL4 / Math.max(o.ca.length, o.cb.length, 1)); }
  return o;
});
// 가장 크게 갈린 숫자 줄(배수 기준)
const BIG4ROW = CMP4.filter(r => r.num).sort((a, b) => b.ratioV - a.ratioV)[0];
// 모으기: 같음은 위로, 다름은 가운데로, 손글씨 모름은 아래로
const SLOT4 = (() => { const ord = [...CMP4.filter(r => r.same), ...CMP4.filter(r => r.diff), ...CMP4.filter(r => !r.same && !r.diff)]; const m = {}; ord.forEach((r, k) => { m[r.i] = k; }); return m; })();
const rowDone4 = (i, p) => seg(p, 0.06 + i * 0.03125, 0.06 + (i + 1) * 0.03125);
const gather4 = p => sstep(seg(p, 0.62, 0.74));
const rowY4 = (r, p) => lerp(RY4(r.i), RY4(SLOT4[r.i]), gather4(p));
// 가장 크게 갈린 줄의 눈금 토막 열 개(손글씨 가닥 위 → 스티커 가닥 위). 리더 ①이 A5 눈금 마디로 옮긴다.
function pieces4(p) {
  const r = BIG4ROW, y = rowY4(r, p), out = [];
  for (let k = 0; k * TICK4 < r.la - 1e-6; k++) out.push({ x0: SX0 + k * TICK4, x1: SX0 + Math.min((k + 1) * TICK4, r.la), y: y - 0.55 });
  for (let k = 0; k * TICK4 < r.lb - 1e-6; k++) out.push({ x0: SX0 + k * TICK4, x1: SX0 + Math.min((k + 1) * TICK4, r.lb), y: y + 0.55 });
  return out;
}
function drawCard4(c, cam, p) {
  const X = K4.x, Y = K4.y, vw = S.A4v == null ? 2 : S.A4v;
  if (!vis(cam, X - 92, Y - 32, X + 92, Y + 32)) return;
  c.save(); c.translate(X, Y);
  const cam2 = { ...cam, x: cam.x - X, y: cam.y - Y };
  c.fillStyle = col('cr'); c.fillRect(-90, -30, 180, 60);
  lw(c, cam, 1.2); c.strokeStyle = col('ch', 0.6); c.strokeRect(-90, -30, 180, 60);
  if (cam.z > 6) paperGrain(c, cam2, -90, -30, 180, 60, 4, 0.08);
  const big = cam.z * 1.5 > 7, g = gather4(p), conf = edge('A4', 'val', p, 0.92);
  if (big) {
    wtext(c, '손글씨 · 조사 전', -88, -27.2, 1.5, 'var', col('ch', 0.7), 'left');
    wtext(c, '스티커(A2)', 32, -27.2, 1.5, 'var', col('ch', 0.7), 'left');
    wtext(c, '판정', 74, -27.2, 1.5, 'var', col('ch', 0.7), 'left');
  }
  for (const r of CMP4) {
    const f = rowDone4(r.i, p), y = rowY4(r, p), th = r.diff ? 0.8 + 0.45 * g : 0.8, al = r.diff ? 1 : 1 - 0.5 * g;
    const mg = r.same ? g : 0, ya = y - 0.55 * (1 - mg), yb = y + 0.55 * (1 - mg);
    if (big && vw !== 1) wtext(c, r.hw, -88, y, 2.3, 'pen', col('ch', 0.92 * al), 'left');
    if (big && vw !== 0) { c.save(); c.beginPath(); c.rect(32, y - 1.5, 41, 3); c.clip(); wtext(c, r.stick, 32, y, 1.45, 'var', col('ch', 0.9 * al), 'left'); c.restore(); }
    if (f > 0) {
      if (r.num) {
        const bar = (yy, L, other, hand) => {
          const len = L * f;
          c.fillStyle = col('ch', (hand ? 0.5 : 0.92) * al); c.fillRect(SX0, yy - th / 2, Math.min(len, other), th);
          if (len > other) { c.fillStyle = col('am', al); c.fillRect(SX0 + other, yy - th / 2, len - other, th); }
          c.fillStyle = col('cr', 0.95);
          for (let k = 1; k * TICK4 < len; k++) c.fillRect(SX0 + k * TICK4 - 0.09, yy - th / 2, 0.18, th);
        };
        if (vw !== 1) bar(ya, r.la, r.lb, true);
        if (vw !== 0) bar(yb, r.lb, r.la, false);
      } else {
        const txt = (yy, chars, other, hand, dashed) => {
          if (dashed) { c.setLineDash([0.6, 0.5]); lw(c, cam, 1); c.strokeStyle = col('ch', 0.45 * al); c.beginPath(); c.moveTo(SX0, yy); c.lineTo(SX0 + SL4 * f, yy); c.stroke(); c.setLineDash([]); return; }
          const n = Math.ceil(chars.length * f), w = r.cell;
          for (let k = 0; k < n; k++) {
            const x = SX0 + k * w;
            c.fillStyle = col('ch', (hand ? 0.5 : 0.92) * al); c.fillRect(x + 0.04, yy - th / 2, w - 0.08, th);
            if (w * cam.z > 9) wtext(c, chars[k], x + w / 2, yy, Math.min(w * 0.82, th * 0.95), hand ? 'pen' : 'var', col('cr'), 'center');
            if (chars[k] !== other[k]) { c.fillStyle = col('am', al); c.fillRect(x + 0.04, yy + th / 2 + 0.05, w - 0.08, 0.2); }
          }
        };
        const unk = r.v === '손글씨 모름';
        if (vw !== 1) txt(ya, r.ca, r.cb, true, unk);
        if (vw !== 0) txt(yb, r.cb, r.ca, false, false);
      }
      if (f >= 1 && big) wtext(c, r.v, 74, y, 1.45, 'var', r.diff ? col('am') : col('ch', 0.7 * al), 'left');
    }
    if (r.diff && conf > 0.001) {   // 따른 쪽 스티커(언제나 「규격 표기 확인」 쪽)
      c.save(); c.translate(84.5, y); c.scale(conf, conf);
      c.fillStyle = col('ch'); c.fillRect(-5, -1.25, 10, 2.5);
      if (big) wtext(c, '따름: 스티커', 0, 0, 1.05, 'var', col('cr'), 'center');
      c.restore();
    }
  }
  // 0에서 시작하는 선형 축척: 눈금 토막 열 개(토막 하나 = 가닥 자리의 10%)
  if (p > 0.05) {
    for (let k = 0; k < 10; k++) { c.fillStyle = k % 2 ? col('ch', 0.25) : col('ch', 0.8); c.fillRect(SX0 + k * TICK4, 26.1, TICK4, 0.9); }
    if (big) { wtext(c, '0', SX0, 28.3, 1.3, 'mono', col('ch'), 'center'); wtext(c, '선형 · 토막 = 10%', SX0 + SL4 + 1, 26.6, 1.2, 'var', col('ch', 0.7), 'left'); }
  }
  // 접사: 가장 크게 갈린 줄의 손글씨 숫자 한 자에 뭉친 잉크
  if (cam.z > 60) {
    const y = rowY4(BIG4ROW, p);
    for (const [dx, dy, rr2] of [[0.15, -0.62, 0.07], [1.05, 0.66, 0.09], [0.4, 0.05, 0.045], [1.02, -0.38, 0.05], [0.62, 0.7, 0.035]]) { c.beginPath(); circ(c, -88 + dx, y + dy, rr2); c.fillStyle = col('ch', 0.88); c.fill(); }
  }
  c.restore();
}
const CAM4END = () => camAt(SCN.A4.cam, 1);
SCN.A4 = {
  cam: [
    [0, fitZ(56, 66, 0.92), K4.x - 62, K4.y], [0.08, fitZ(56, 66, 0.92), K4.x - 62, K4.y],
    [0.25, 'gap', K4.x - 87.4, K4.y + RY4(BIG4ROW.i), 0, 3], [0.30, 'gap', K4.x - 87.4, K4.y + RY4(BIG4ROW.i), 0, 3],
    [0.42, 'path', K4.x - 26, K4.y - 6], [0.54, 'path', K4.x + 6, K4.y + 12],
    [0.68, 'desk', K4.x, K4.y + 70], [0.76, 'desk', K4.x, K4.y + 70],
    [0.86, () => V.W / 72 * 0.98, K4.x + SX0 + 36, K4.y + RY4(SLOT4[BIG4ROW.i])], [0.92, () => V.W / 72 * 0.98, K4.x + SX0 + 36, K4.y + RY4(SLOT4[BIG4ROW.i])],
    [1, fitZ(184, 66, 0.96), K4.x, K4.y],
  ],
  thr: [[0.92, 0.12, 4, 'val']],
  num: [0, 0.06], giant: [0.80, 0.92],
  cuts: [0.02, 0.25, 0.5, 0.75, 0.97],
  draw(c, cam, p) { drawWorld(c, cam, worldA('A4', p)); drawCard4(c, cam, p); },
  near(c, cam) { drawNearSet(c, cam, [{ k: 'pencil', ...nearPt(K4.x + 70, K4.y + 44, K4.x, K4.y), a: 0.28, len: 120, w: 5 }]); },
  dom(p, s) {
    const conf = edge('A4', 'val', p, 0.92);
    const whys = s.A4w || (s.A4w = $$('#A4-cmp .v-diff .why'));
    for (const e of whys) setTf(e, `scale(${Math.max(0, conf).toFixed(3)})`);
  },
  alt(p) {
    const done = CMP4.filter(r => rowDone4(r.i, p) >= 1).length, nd = CMP4.filter(r => r.diff).length;
    return p < 0.12 ? '라벨 위 볼펜 손글씨 열여섯 줄. 귀퉁이에 조사 전이라고 적혀 있다.'
      : p < 0.34 ? `가장 크게 갈린 ${CIRC[BIG4ROW.n - 1]} 줄의 손글씨 숫자 한 자를 접사. 뭉친 잉크와 종이 결이 보인다.`
      : p < 0.62 ? `손글씨 가닥과 스티커 가닥이 줄마다 나란히 감긴다. 대조를 마친 줄 ${done}/16. 어긋난 끝은 호박색.`
      : p < 0.80 ? `같음인 줄은 가닥이 하나로 합쳐지고 다름인 ${nd}줄이 굵게 가운데로 모인다.`
      : `${CIRC[BIG4ROW.n - 1]} 줄 두 가닥의 길이 차, 0에서 시작하는 선형 축척과 10% 눈금 토막으로 ${BIG4ROW.ratio}. 다름인 줄마다 따른 쪽 스티커가 붙는다.`;
  },
};

// ---------- A5의 화면 배치(리더 ①이 눈금 토막을 옮겨 놓을 자리이기도 하다) ----------
function geomA5() {
  const n = V.narrow;
  return { x0: V.W * (n ? 0.17 : 0.12), x1: V.W * (n ? 0.95 : 0.9), base: V.H * (n ? 0.6 : 0.68), PH: V.H * (n ? 0.2 : 0.36), sx: V.W * (n ? 0.075 : 0.07), bw: n ? 10 : 14 };
}
// 0-100% 눈금 기둥의 마디 열 개(아래부터)
function scaleSegA5(k) { const g = geomA5(), h = g.PH / 10; return { x: g.sx, y: g.base - (k + 0.5) * h, w: g.bw, h: h - 2 }; }

// ---------- 리더 ① 「A면 후반」: 투명 리더 한 토막, 카메라가 표면에서 360° 돈다 ----------
const LD1 = 40;                                    // 리더 길이(설명용, u)
const X1L = p => G.rp + LD1 * p, X2L = p => X1L(p) - LD1;   // 끝 이음매와 시작 이음매(세계 x)
function camL1(p) {
  const zp = LV.path(), zs = 1.4 * V.H / G.bandH;  // 표면: 테이프 폭이 화면 높이의 140%
  const k = sstep(seg(p, 0.04, 0.22)) * (1 - sstep(seg(p, 0.8, 0.98)));
  const z = Math.exp(lerp(Math.log(zp), Math.log(zs), k));
  // A면 테이프는 오른쪽으로 흐른다. 끝 이음매가 화면 오른쪽에서 오게 하려고 표면으로 내려가며 180°, 리더 안에서 다시 180° 돈다.
  const rot = Math.PI * (sstep(seg(p, 0.02, 0.2)) + sstep(seg(p, 0.4, 0.7)));
  let x;
  if (p < 0.3) x = X1L(p) + lerp(7, -2.6, sstep(seg(p, 0, 0.3)));
  else if (p < 0.72) x = X1L(p) - lerp(2.6, LD1 - 2.6, seg(p, 0.3, 0.72));
  else x = X2L(p) + lerp(2.6, -3, sstep(seg(p, 0.72, 0.84)));
  x = lerp(x, G.rp + 8, sstep(seg(p, 0.84, 1)));
  return { x, y: 36, z, rot };
}
// 리더를 지나며 옮겨 가는 눈금 토막: A4 끝 화면 자리 → 이음매 → A5 눈금 마디
function pieceA4Screen(k) {
  const cam = CAM4END(), P = pieces4(1), q = P[Math.min(k, P.length - 1)];
  const [sx, sy] = toScreen(cam, K4.x + (q.x0 + q.x1) / 2, K4.y + q.y);
  return { x: sx, y: sy, w: Math.max(3, (q.x1 - q.x0) * cam.z), h: Math.max(3, 0.8 * cam.z) };
}
SCN.L1 = {
  camFn: camL1, cam: [[0, 'path', 0, 36]],
  thr: [[0.25, 0.1, 4, 'sp1'], [0.78, 0.1, 4, 'sp2']],
  cuts: [0.02, 0.25, 0.5, 0.75, 0.98],
  draw(c, cam, p) {
    const w = worldA('L1', p), sEnd = curA('L1', 0) * G.cw, sh = X1L(p) + sEnd;
    w.band = { text: TA.t, rev: true, shift: sh, recTo: sEnd, leaderFrom: sEnd, spliceW: 0.5 };
    w.headLabels = false;
    w.after = (c2, cm) => {   // 시작 이음매 너머: 아직 녹음되지 않은 다음 테이프
      const x2 = X2L(p); if (x2 <= G.guideL[0]) return;
      drawBand(c2, cm, G.guideL[0], x2, G.bandY, { blank: true, rev: true, shift: sh - LD1 });
      c2.fillStyle = col('cr', 0.92); c2.fillRect(x2 - 0.25, G.bandY - G.bandH / 2 - 0.15, 0.5, G.bandH + 0.3);
      lw(c2, cm, 1); c2.strokeStyle = col('ch', 0.5); c2.strokeRect(x2 - 0.25, G.bandY - G.bandH / 2 - 0.15, 0.5, G.bandH + 0.3);
    };
    drawWorld(c, cam, w);
  },
  near(c, cam, p) {
    // 방향 화살표 줄: 근경 좌표에 있어 카메라 이동의 1.6배로 흐른다
    if (p < 0.24 || p > 0.82) return;
    const v = viewRect(cam, 20), gap = 0.55, sz = 0.13;
    c.beginPath();
    for (const dy of [-1.25, 1.25]) {
      const y = cam.y + dy;
      for (let i = Math.floor(v[0] / gap); i * gap < v[2]; i++) { const x = i * gap; c.moveTo(x - sz, y - sz); c.lineTo(x + sz * 0.6, y); c.lineTo(x - sz, y + sz); }
    }
    lw(c, cam, 3); c.strokeStyle = col('cr', 0.55); c.stroke();
  },
  aux(c, cam, p) {
    for (let k = 0; k < 10; k++) {
      const a = pieceA4Screen(k), b = scaleSegA5(k);
      const mid = { x: V.W / 2 + (k - 4.5) * 7, y: V.H * 0.5, w: b.w, h: Math.max(4, b.h * 0.6) };
      const t1 = seg(p, 0.06, 0.24), t2 = seg(p, 0.3 + k * 0.04, 0.42 + k * 0.04);
      if (t2 > 0) moveRect(c, mid, b, t2, k % 2 ? col('am', 0.95) : col('cr', 0.95), 0.08);
      else moveRect(c, a, mid, t1, k % 2 ? col('am', 0.95) : col('cr', 0.95), 0.05);
    }
  },
  dom(p, s) {
    const el = s.L1d || (s.L1d = $('.ldr', s.el));
    const t = seg(p, 0.3, 0.76);
    setTf(el, t > 0 && t < 1 ? `translateX(${((1 - 2 * t) * V.W).toFixed(1)}px)` : 'translateX(-300vw)');
  },
  alt(p) {
    return p < 0.22 ? 'A면 테이프의 끝 이음매가 다가오고 카메라가 테이프 표면으로 내려가며 돈다.'
      : p < 0.32 ? '이음매가 지나가며 차콜 면이 투명 리더로 바뀐다.'
      : p < 0.74 ? '화면 전체가 투명 리더. 너머로 데크 안쪽이 옅게 비치고 방향 화살표가 흐른다. A4의 눈금 토막 열 개가 하나씩 A5 눈금 기둥의 마디로 옮겨 간다.'
      : '다음 테이프의 시작 이음매가 왼쪽에서 화면을 덮고, 카메라가 주행로로 물러난다.';
  },
};

// ---------- A5 「늘어진 가운데」: 와우·플러터, 봉우리 높이 ----------
const A5S = () => TA.off.A5 * G.cw, A5L = () => TA.len.A5 * G.cw;
const envA5 = f => sstep(seg(f, 0.3, 0.36)) * (1 - sstep(seg(f, 0.64, 0.7)));
const W1 = TAU * 0.7 * 240, W2 = TAU * 6.2 * 240;   // t = 줄 위치 × 240(설명용 초)
// 현재 A: 연필로 감는 동안은 S.A5, 손을 떼면 30초에 걸쳐 0.06으로 돌아온다
const A5now = () => {
  if (S.A5rel) { const t = (S.now - S.A5rel.t0) / 30000; if (t < 1) return lerp(S.A5rel.a0, 0.06, t); S.A5rel = null; S.A5 = 0.06; }
  return S.A5 == null ? 0.06 : S.A5;
};
// speed = 1 + A·sin(2π·0.7t) + 0.3A·sin(2π·6.2t), 30-70% 자리에서만
const speedA5 = f => 1 + envA5(f) * A5now() * (Math.sin(W1 * f) + 0.3 * Math.sin(W2 * f));
// 테이프 좌표 s가 늘어난 만큼의 변위(speed − 1의 적분, 포락선 안 근사)
function warpA5(s) {
  const L = A5L(), f = (s - A5S()) / L; if (f <= 0.3 || f >= 0.7) return 0;
  return envA5(f) * L * A5now() * (-Math.cos(W1 * f) / W1 - 0.3 * Math.cos(W2 * f) / W2);
}
const PEAKS5 = [{ v: 91.2, f: 0.46 }, { v: 84.7, f: 0.56 }];   // 27번: ProgramBench, AA-LCR
function peakH5(p, i) {
  const conf = edge('A5', 'val', p, 0.5), v = PEAKS5[i].v / 100;
  return p < 0.5 ? v * seg(p, 0.3, 0.5) * 0.96 : v * (0.96 + 0.04 * conf);
}
function rippleA5(c, cam, p) {
  const sh = G.rp + curA('A5', p) * G.cw, sA = A5S(), L = A5L(), fe = Math.min(p, 0.7);
  if (fe <= 0.3) return;
  const amp = 0.3 * A5now() / 0.06, top = G.bandY - G.bandH / 2, bot = G.bandY + G.bandH / 2, n = 160;
  c.beginPath();
  for (const [yy, sg] of [[top, -1], [bot, 1]]) {
    for (let i = 0; i <= n; i++) {
      const f = 0.3 + (fe - 0.3) * i / n, s = sA + f * L, x = sh - s, d = sg * amp * envA5(f) * Math.sin(TAU * s / 0.22);
      i ? c.lineTo(x, yy + d) : c.moveTo(x, yy + d);
    }
  }
  lw(c, cam, 1.4); c.strokeStyle = col('cr', 0.6); c.stroke();
}
SCN.A5 = {
  cam: [
    [0, 'window', 0, -3], [0.06, 'window', -4, 4],
    [0.25, 'path', -6, 34], [0.36, 'path', -3, 36],
    [0.46, 'stripe', G.rp + 0.3, 36], [0.56, 'stripe', G.rp + 0.25, 36],
    [0.66, 'gap', G.rp, 36], [0.80, 'gap', G.rp + 1, 36],
    [0.92, 'window', 0, -3], [1, 'window', 0, -3],
  ],
  thr: [[0.5, 0.12, 4, 'val']],
  num: [0, 0.06], giant: [0.3, 0.5],
  cuts: [0.02, 0.25, 0.5, 0.75, 0.98],
  draw(c, cam, p) {
    const w = worldA('A5', p);
    w.band.warp = warpA5;
    w.after = (c2, cm) => rippleA5(c2, cm, p);
    drawWorld(c, cam, w);
    if (S.A5rel) S.anim = true;   // 연필을 뗀 뒤 30초 동안 원래 A로 돌아오는 중
  },
  near(c, cam) { drawNearSet(c, cam, [{ k: 'screw', ...nearPt(-12, 44, G.rp, 36), r: 1.2 }, { k: 'case', ...nearPt(60, 60, 0, 0), s: 0.8 }]); },
  aux(c, cam, p) {
    const g = geomA5(), text = lineOf('A5'), N = plen(text), wv = textWave(text, 1), amp = V.H * 0.045;
    // 0에서 시작하는 눈금 기둥(마디 열 개 = 리더 ①이 옮겨 온 토막)과 만점 눈금
    for (let k = 0; k < 10; k++) { const r = scaleSegA5(k); c.fillStyle = k % 2 ? col('am', 0.95) : col('cr', 0.95); c.fillRect(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h); }
    c.font = '12px "IBM Plex Mono", monospace'; c.fillStyle = col('cr'); c.textAlign = 'right'; c.textBaseline = 'middle';
    c.fillText('0', g.sx - g.bw, g.base); c.fillText('100%', g.sx - g.bw + 4, g.base - g.PH - 10);
    c.setLineDash([4, 5]); c.lineWidth = 1; c.strokeStyle = col('cr', 0.35); c.beginPath();
    c.moveTo(g.sx, g.base - g.PH); c.lineTo(g.x1, g.base - g.PH); c.moveTo(g.sx, g.base); c.lineTo(g.x1, g.base); c.stroke(); c.setLineDash([]);
    // 파형: 글자 유니코드 값으로, 재생 위치까지. 30-70%는 speed만큼 피치가 출렁인다
    const n = T().wave, play = clamp(p);
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const f = i / n, x = lerp(g.x0, g.x1, f), u = f * N + warpA5(A5S() + f * A5L()) / G.cw;
      const y = g.base - (f <= play ? amp * wv(u) : 0);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.lineWidth = 1.6; c.strokeStyle = col('cr', 0.9); c.stroke();
    // 재생 헤드 위치
    const xp = lerp(g.x0, g.x1, play); c.fillStyle = col('am'); c.fillRect(xp - 1, g.base - amp * 1.4, 2, amp * 2.8);
    // 봉우리 둘(파형 가운데에서 솟는다)
    PEAKS5.forEach((pk, i) => {
      const h = peakH5(p, i) * g.PH; if (h <= 0.5) return;
      const x = lerp(g.x0, g.x1, pk.f), wd = Math.max(10, (g.x1 - g.x0) * 0.025);
      c.beginPath(); c.moveTo(x - wd, g.base); c.lineTo(x, g.base - h); c.lineTo(x + wd, g.base); c.closePath();
      c.fillStyle = i ? col('cr', 0.55) : col('cr', 0.92); c.fill();
      c.fillStyle = col('am'); c.fillRect(x - wd * 0.7, g.base - h - 1.5, wd * 1.4, 3);
    });
    // 9.9% 표식: 27번 입력 길이 ÷ 6번의 자리
    const xm = lerp(g.x0, g.x1, 0.099);
    c.fillStyle = col('am'); c.beginPath(); c.moveTo(xm, g.base + 4); c.lineTo(xm - 6, g.base + 14); c.lineTo(xm + 6, g.base + 14); c.closePath(); c.fill();
    // 연필(허브에 꽂으면 화면 높이의 70% 길이로 들어와 박힌다)
    const pin = edge('A5', 'pen', S.A5pen ? 1 : 0, 0.5);
    if (pin > 0.001) {
      const hub = byEl('A5-hub'), r = hub.getBoundingClientRect(), hx = r.left + r.width / 2, hy = r.top + r.height / 2;
      const L = V.H * 0.7, ang = -Math.PI * 0.62 + (S.A5ang || 0), back = (1 - pin) * L * 0.6;
      c.save(); c.translate(hx, hy); c.rotate(ang); c.translate(back + 10, 0);
      c.fillStyle = col('am'); c.fillRect(0, -4, L, 8); c.fillStyle = col('cr'); c.beginPath(); c.moveTo(0, -4); c.lineTo(-16, 0); c.lineTo(0, 4); c.closePath(); c.fill();
      c.fillStyle = col('ch'); c.beginPath(); c.moveTo(-11, -1.3); c.lineTo(-16, 0); c.lineTo(-11, 1.3); c.closePath(); c.fill();
      c.restore();
    }
  },
  dom(p, s) {
    const g = geomA5(), lyr = byEl('A5-lyric'); if (!lyr) return;
    const sp = s.A5sp || (s.A5sp = $$('span', lyr)), n = sp.length;
    sp.forEach((e, k) => {
      const f = (k + 0.5) / n, dy = (speedA5(f) - 1) * 180;
      setTf(e, `translateY(${dy.toFixed(1)}px)`); setCls(e, 'on', f <= p);
    });
    const L = s.labs || {};
    PEAKS5.forEach((pk, i) => {
      const lab = L['pk' + (i + 1)]; if (!lab) return;
      const h = peakH5(p, i) * g.PH, x = lerp(g.x0, g.x1, pk.f);
      if (p > 0.42) placeAt(lab, i ? x + 16 : x - lab.w - 16, g.base - h - lab.h * (i ? 0.2 : 1.1)); else placeLab(s, 'pk' + (i + 1), null, 0, 0, false);
    });
    if (L.mark) { if (p > 0.08) placeAt(L.mark, lerp(g.x0, g.x1, 0.099) - 10, g.base + 18); else placeLab(s, 'mark', null, 0, 0, false); }
    if (L.caut) { if (p > 0.6) placeAt(L.caut, lerp(g.x0, g.x1, 0.62), g.base + 18 + (L.mark ? L.mark.h + 6 : 0)); else placeLab(s, 'caut', null, 0, 0, false); }
  },
  alt(p) {
    return p < 0.12 ? '첫 줄이 또렷하고 파형이 평탄하다.'
      : p < 0.4 ? '30% 자리에 다가가며 테이프 가장자리가 물결치기 시작한다.'
      : p < 0.6 ? `줄무늬 접사. 늘어난 표면의 줄무늬 간격이 speed만큼 벌어졌다 좁아진다. 파형 가운데 봉우리 둘이 0에서 시작하는 눈금에 닿는다: ProgramBench 91.2%, AA-LCR 84.7%.`
      : p < 0.85 ? '70% 자리에서 물결이 갭 위로 마지막으로 넘어간다.'
      : '끝 줄이 또렷하고, 지나온 파형에 물결이 흔적으로 남는다.';
  },
};

// ---------- A6 「밀려난 첫 곡」: 엔드리스 루프. 고리 길이 Lc를 넘은 문장은 소거 헤드에서 지워진다 ----------
// 고리 위 문장: A1-A5의 한 줄(문장마다), 라벨, A2 스티커 값. 칸 길이 = 글자 수.
const SENT6 = (() => {
  const out = [];
  for (const id of ['A1', 'A2', 'A3', 'A4', 'A5']) {
    const sc = DATA.scenes.find(s => s.id === id);
    sc.line.forEach(t => out.push({ id, t, kind: 'line' }));
    sc.notes.forEach(t => out.push({ id, t, kind: 'note' }));
    if (id === 'A1') out.push({ id, t: '', kind: 'memo' });
    if (id === 'A2') DATA.spec.items.forEach(it => out.push({ id, t: CIRC[it.n - 1] + ' ' + it.value, kind: 'stk' }));
  }
  out.forEach((x, i) => { x.i = i; x.n = plen(x.t); });
  return out;
})();
const T6 = SENT6.reduce((n, x) => n + x.n, 0);    // A1-A5 글자 수(페이지가 셈, 메모 제외)
const LC6 = Math.round(0.6 * T6);                 // 고리 길이(설명용 고정값)
const NEW6 = lineOf('A6');                        // 이어지는 말: A6의 한 줄부터
// 고리 모양: 아래 직선이 헤드를 지난다. 녹음 헤드에서 하류로 잰 호 길이 a
const LOOP = (() => { const r = 22, a1 = 30, a2 = a1 + Math.PI * r, a3 = a2 + 56, a4 = a3 + Math.PI * r, P = a4 + 26; return { r, a1, a2, a3, a4, P, K: (P - 24) / LC6 }; })();
function loopPt(a) {
  const { r, a1, a2, a3, a4, P } = LOOP; a = ((a % P) + P) % P;
  if (a <= a1) return [G.rp + a, 36];
  if (a <= a2) { const t = Math.PI / 2 - (a - a1) / r; return [28 + r * Math.cos(t), 14 + r * Math.sin(t)]; }
  if (a <= a3) return [28 - (a - a2), -8];
  if (a <= a4) { const t = -Math.PI / 2 - (a - a3) / r; return [-28 + r * Math.cos(t), 14 + r * Math.sin(t)]; }
  return [-28 + (a - a4), 36];
}
// 새로 녹음된 길이(구간별): p 0 → 0.97Lc(마지막 빈칸), 0.5 → Lc(첫 문장이 소거 헤드에), 1 → 2.47Lc(한 바퀴 반)
const base6 = p => LC6 * (p <= 0.5 ? 0.97 + 0.06 * p : 1 + 2.94 * (p - 0.5));
// 녹음 순서대로 늘어놓은 흐름: A1-A5 글(메모는 A1 뒤) → 이어지는 말. 다시 말해 준 문장은 누른 자리에 끼어든다.
let _st6 = null, _st6k = '';
function stream6() {
  const re = S.A6re || [], key = S.memo + ':' + re.length;
  if (_st6 && _st6k === key) return _st6;
  const items = []; let s = 0;
  const push = (o, n) => { items.push({ ...o, s0: s, s1: s + n }); s += n; };
  const base = [];
  for (const x of SENT6) base.push(x.kind === 'memo' ? (S.memo ? { ...x, n: S.memo } : null) : x);
  const body = base.filter(Boolean);
  // 다시 말해 준 문장: 누른 순간의 길이 자리(at)에 끼운다
  const ins = [...re].sort((a, b) => a.at - b.at); let k = 0, nw = 0;
  const flush = upTo => { while (k < ins.length && ins[k].at <= upTo) { const o = SENT6[ins[k].i]; push({ ...o, kind: 'again', src: o.i, key: 'a' + k }, Math.max(1, o.n)); k++; } };
  for (const x of body) { flush(s); push({ ...x, key: 'b' + x.i }, x.n); }
  while (s < LC6 * 3 + 400) { flush(s); const n = nw === 0 ? plen(NEW6) : 22; push({ t: nw === 0 ? NEW6 : '', kind: 'new', i: -1 - nw, key: 'n' + nw }, n); nw++; }
  flush(Infinity);
  let txt = ''; for (const it of items) txt += (it.t || '…'.repeat(it.s1 - it.s0)).slice(0, it.s1 - it.s0).padEnd(it.s1 - it.s0, '…');
  _st6 = { items, txt }; _st6k = key; return _st6;
}
const total6 = p => base6(p) + (S.memo || 0) + (S.A6re || []).reduce((n, r) => n + (base6(p) >= r.bp ? Math.max(1, SENT6[r.i].n) : 0), 0);
// 지워짐: L_total − s_i > Lc
function state6(p) {
  const L = total6(p), st = stream6(), on = [], gone = [];
  for (const it of st.items) { if (it.s0 >= L) break; (L - it.s0 > LC6 ? gone : on).push(it); }
  return { L, on, gone, st };
}
function drawLoop6(c, cam, p, Z) {
  const { L, on } = Z, K = LOOP.K, eraseA = LOOP.P - 24;
  // 고리 테이프(바탕)
  c.beginPath(); for (let i = 0; i <= 240; i++) { const q = loopPt(LOOP.P * i / 240); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
  c.lineWidth = G.bandH; c.strokeStyle = col('ch'); c.stroke();
  lw(c, cam, 1); c.strokeStyle = col('cr', 0.2); c.stroke();
  // 가까이서: 고리를 따라 휘는 결. 글자 k의 결 f는 호 (L − k − f)·K 자리(띠와 같은 대응).
  // 직선 두 곳(녹음 헤드 하류, 소거 헤드 앞 2)은 drawBand가 그리므로 건너뛴다. 소거~녹음 헤드 사이는 지워져 평평.
  if (K * cam.z >= 1.2) {
    const cps = codepoints(Z.st.txt), v = viewRect(cam, 6), hb = G.bandH / 2, A0 = LOOP.a1, A1 = LOOP.P - 26;
    const nrm = a => { const q = loopPt(a), q2 = loopPt(a + 0.01); const tx = (q2[0] - q[0]) / 0.01, ty = (q2[1] - q[1]) / 0.01, m = Math.hypot(tx, ty) || 1; return [q[0], q[1], -ty / m, tx / m]; };
    const strong = new Path2D(), weak = new Path2D(), minA = 0.6 / cam.z;
    const kLo = Math.max(0, Math.floor(L - A1 / K) - 1), kHi = Math.min(cps.length - 1, Math.ceil(L - A0 / K));
    for (let k = kLo; k <= kHi; k++) {
      const am = (L - k - 0.5) * K; if (am < A0 || am > A1) continue;
      const qm = loopPt(am); if (qm[0] < v[0] || qm[0] > v[2] || qm[1] < v[1] || qm[1] > v[3]) continue;
      for (const [f0, f1, pol] of stripesOf(cps[k])) {
        let aA = (L - k - f1) * K, aB = (L - k - f0) * K; if (aB - aA < minA) aB = aA + minA;
        if (aB < A0 || aA > A1) continue;
        const [x0, y0, nx0, ny0] = nrm(Math.max(aA, A0)), [x1, y1, nx1, ny1] = nrm(Math.min(aB, A1)), P2 = pol ? weak : strong;
        P2.moveTo(x0 + nx0 * hb, y0 + ny0 * hb); P2.lineTo(x1 + nx1 * hb, y1 + ny1 * hb); P2.lineTo(x1 - nx1 * hb, y1 - ny1 * hb); P2.lineTo(x0 - nx0 * hb, y0 - ny0 * hb); P2.closePath();
      }
    }
    c.fillStyle = col('cr', 0.62); c.fill(strong);
    c.fillStyle = col('cr', 0.3); c.fill(weak);
  }
  // 칸: 바깥 가장자리의 색 줄(A1-A5 글 크림, 다시 말해 준 문장 호박색, 이어지는 말 연하게)
  for (const it of on) {
    const a0 = Math.max(0, (L - Math.min(it.s1, L)) * K), a1 = Math.min(eraseA, (L - it.s0) * K);
    if (a1 - a0 < 0.05) continue;
    c.beginPath();
    const n = Math.max(2, Math.ceil((a1 - a0) / 1.5));
    for (let j = 0; j <= n; j++) {
      const a = lerp(a0 + 0.15, a1 - 0.15, j / n), q = loopPt(a), q2 = loopPt(a + 0.01), nx = -(q2[1] - q[1]) / 0.01, ny = (q2[0] - q[0]) / 0.01;
      const x = q[0] + nx * (G.bandH / 2 + 0.9), y = q[1] + ny * (G.bandH / 2 + 0.9);
      j ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.lineWidth = 1.1; c.strokeStyle = it.kind === 'again' ? col('am') : it.kind === 'new' ? col('cr', 0.35) : col('cr', 0.92); c.stroke();
  }
}
SCN.A6 = {
  cam: [
    [0, 'window', 0, 14, 0, 0.775], [0.1, 'window', 10, 8, 0, 1.05],
    [0.25, 'path', 4, 30], [0.34, 'path', -10, 34],
    [0.46, 'gap', -26, 36, 0, 1.3], [0.56, 'gap', -26, 36, 0, 1.3],
    [0.68, 'desk', 0, 10], [0.84, 'desk', 0, 10],
    [1, 'window', 0, 14, 0, 0.775],
  ],
  thr: [[0.5, 0.14, 6, 'first'], [0.96, 0.12, 4, 'val']],
  num: [0, 0.06], giant: [0.5, 0.96],
  cuts: [0.02, 0.25, 0.5, 0.75, 0.98],
  draw(c, cam, p) {
    const Z = state6(p), w = worldA('A6', p), K = LOOP.K;
    w.cas = null; w.bandX0 = w.bandX1 = 0; w.eraseOn = edge('A6', 'first', p, 0.5); w.headLabels = p > 0.4 && p < 0.62;
    // 루프 카세트 껍데기(릴 없음)
    w.after = (c2, cm) => {
      c2.beginPath(); rr(c2, -50, -32, 100, 64, 4); rr(c2, -40, -20, 80, 40, 6); c2.fillStyle = col('ch', 0.96); c2.fill('evenodd');
      lw(c2, cm, 1.2); c2.strokeStyle = col('cr', 0.34); c2.beginPath(); rr(c2, -50, -32, 100, 64, 4); c2.stroke();
      c2.fillStyle = col('cr'); c2.beginPath(); rr(c2, -44, -30, 88, 8, 1.2); c2.fill();
      if (8 * cm.z > 10) wtext(c2, '엔드리스 루프', -40, -26, 5, 'pen', col('ch'), 'left');
      // 요약 칸(이 작업 환경): 지운 글이 짧게 줄어 남는다
      const gone = Z.gone.reduce((n, it) => n + (it.s1 - it.s0), 0), sl = Math.min(36, gone / 12);
      if (sl > 0.2) { c2.fillStyle = col('am', 0.9); c2.fillRect(4, -28.4, sl, 4.8); if (8 * cm.z > 10) wtext(c2, '요약', 4 + sl + 1.5, -26, 4.2, 'var', col('ch'), 'left'); }
      drawLoop6(c2, cm, p, Z);
      // 아래 직선(헤드 앞)은 줄무늬로: 녹음 헤드 하류는 최근 글, 소거~녹음 헤드 사이는 지워져 평평
      const CW = K, sh = Z.L * K + G.rp;
      drawBand(c2, cm, G.rp, 28, G.bandY, { text: Z.st.txt, rev: true, shift: sh, cw: CW, recTo: Z.L * K, noBase: true });
      drawBand(c2, cm, -28, -26, G.bandY, { text: Z.st.txt, rev: true, shift: sh - LOOP.P, cw: CW, recTo: Z.L * K, noBase: true });
      drawBand(c2, cm, -26, G.rp, G.bandY, { blank: true, noBase: true, rev: true, shift: sh - LOOP.P });
    };
    drawWorld(c, cam, w);
  },
  near(c, cam) { drawNearSet(c, cam, [{ k: 'screw', ...nearPt(-31, 44, -26, 36), r: 1.3, a: 0.2 }]); },
  dom(p, s, cam) {
    const Z = state6(p), gone = Z.gone.length;
    setText(s.gv, String(gone));
    // 밀려난 문장 목록(되감아 돌아온 문장은 연한 흔적으로 남는다)
    const list = byEl('A6-pushed'); S.A6ever = S.A6ever || new Map();
    for (const it of Z.gone) if (!S.A6ever.has(it.key)) {
      const li = document.createElement('li');
      li.textContent = it.kind === 'memo' ? `A1 메모 ${it.s1 - it.s0}자` : it.kind === 'new' ? `이어지는 말 ${it.s1 - it.s0}자` : `${it.id} ${it.t}`;
      list.prepend(li); S.A6ever.set(it.key, li);
    }
    const goneSet = new Set(Z.gone.map(it => it.key));
    for (const [k, li] of S.A6ever) setCls(li, 'trace', !goneSet.has(k));
    setText(byEl('A6-total'), fmt(Math.round(Z.L))); setText(byEl('A6-lc'), fmt(LC6)); setText(byEl('A6-src'), fmt(T6));
    setText(byEl('A6-left'), String(Z.on.filter(it => it.kind !== 'new').length));
    // 문장 칸 버튼: 고리 위 칸의 가운데에(다시 말해 주기)
    const btns = s.A6b || (s.A6b = $$('#A6-cells button'));
    const onMap = new Map(); for (const it of Z.on) if (it.kind !== 'new' && it.kind !== 'again' && it.i >= 0) onMap.set(it.i, it);
    for (const b of btns) {
      const it = onMap.get(+b.dataset.i);
      let show = !!(cam && it);
      if (show) {
        const a = Math.min(LOOP.P - 24, (Z.L - (it.s0 + Math.min(it.s1, Z.L)) / 2) * LOOP.K), q = loopPt(a), [sx, sy] = toScreen(cam, q[0], q[1]);
        show = sx > 10 && sx < V.W - 10 && sy > 50 && sy < V.H * 0.8 && (it.s1 - it.s0) * LOOP.K * cam.z > 10;
        if (show) setTf(b, `translate(${(sx - 22).toFixed(1)}px, ${(sy - 22).toFixed(1)}px)`);
      }
      if (!show) setTf(b, 'translate(-200vw,0)');
      if (b.tabIndex !== (show ? 0 : -1)) b.tabIndex = show ? 0 : -1;
      setCls(b, 'again', (S.A6re || []).some(r => r.i === +b.dataset.i));
    }
    const L = s.labs || {};
    if (L.meter) placeAt(L.meter, V.W / 2 - L.meter.w / 2, V.narrow ? V.H * 0.32 : 48);
    if (L.env) { if (p > 0.6) placeAt(L.env, 14, V.H * (V.narrow ? 0.52 : 0.6)); else placeLab(s, 'env', null, 0, 0, false); }
  },
  alt(p) {
    const Z = state6(p);
    return p < 0.12 ? '루프 카세트의 고리와 마지막 빈칸이 막 채워진다.'
      : p < 0.4 ? '녹음 헤드 앞에서 새 문장이 기록되며 고리가 돈다.'
      : p < 0.62 ? '소거 헤드 갭 접사. 고리를 한 바퀴 돈 A1의 첫 문장이 다시 도착해 줄무늬가 평평해진다.'
      : `밀려난 문장 ${Z.gone.length}개. 지나간 길이는 ${fmt(Math.round(Z.L))}자로 늘지만 고리 길이는 ${fmt(LC6)}자(설명용) 그대로다.`;
  },
};

// ---------- A7 「고속 더빙」: 더블 데크, 대역 나누기, 1초 구간 안 토큰 줄무늬의 밀도 ----------
const DK = 215;                                        // 두 데크의 중심 x(왼쪽: 긴 원본, 오른쪽: 짧은 더빙 테이프)
const TPS7 = DATA.spec.cells.find(c => c.n === 14).num, TTF7 = DATA.spec.cells.find(c => c.n === 15).num;
const SEC7 = 0.45, LDR7 = TTF7 * SEC7;                 // 1초 구간(설명용 길이)과 첫 토큰까지의 빈 리더(같은 눈금)
const LT7 = 20, SA7 = 0.75 * LT7 - SEC7;               // 더빙 테이프에 녹음되는 길이, 1초 구간 시작(p 0.75에 끝이 헤드를 지난다)
// 대역 나누기: 숫자·라틴 문자·따옴표와 괄호 안 = 고역, 네 글자 이상 = 중역, 나머지 = 저역
const WORDS7 = (() => {
  const out = []; let q = 0;
  for (const raw of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'].map(lineOf).join(' ').split(/\s+/).filter(Boolean)) {
    const op = /[「『“‘"(（\[]/.test(raw), cl = /[」』”’")）\]]/.test(raw), inQ = q > 0 || op;
    if (op) q++; if (cl) q = Math.max(0, q - 1);
    const band = /[0-9A-Za-z]/.test(raw) || inQ ? 'hi' : plen(raw.replace(/[.,!?…·]/g, '')) >= 4 ? 'mid' : 'lo';
    out.push({ w: raw, band, h: hash(out.length * 7919 + 13) });
  }
  return out;
})();
const r7 = () => S.A7r || 2;
const cut7 = (wd, r) => (r >= 2 && wd.band === 'hi') || (r >= 4 && wd.band === 'mid' && wd.h < 0.5);
const _d7 = {};
function dubText7(r) { return _d7[r] || (_d7[r] = WORDS7.map(wd => cut7(wd, r) ? ' '.repeat(plen(wd.w)) : wd.w).join(' ')); }
const CWD7 = () => (LT7 - LDR7) / plen(dubText7(1));
function srcShift7(p) { return G.rp + p * curA('A6', 1) * G.cw * 0.5; }
function drawDouble7(c, cam, p) {
  const r = r7(), sRec = LT7 * p, CW = CWD7(), pad = ' '.repeat(Math.ceil(LDR7 / CW)), dtxt = pad + dubText7(r);
  const shD = G.rp + sRec, st = 1 + Math.min(0.12, Math.abs(S.v) * 0.06);
  const wl = worldState(), wr = worldState();
  Object.assign(wl, { Lr: 0.5 * G.Lfull * p, Ll: G.Lfull * (1 - 0.5 * p), title: 'A1-A6 원본(긴 테이프)', sideLamp: 'A', band: { text: TA.t, rev: true, shift: srcShift7(p) } });
  Object.assign(wr, { desk: false, Lr: 0.5 * G.Lfull * p, Ll: 0.5 * G.Lfull * (1 - p), title: '더빙(짧은 테이프)', sideLamp: '', headLabels: p > 0.4 && p < 0.6,
    band: { text: dtxt, rev: true, shift: shD, recTo: sRec, cw: CW, lowpass: r >= 2 ? 0.22 : 0, only: s => s >= LDR7 } });
  wr.after = (c2, cm) => {
    const toX = s => (-s + shD - cm.x) * st + cm.x, top = G.bandY - G.bandH / 2;
    // 맨 앞 빈 리더(15번 × 1초 구간)
    const xa = toX(Math.min(LDR7, sRec)), xb = toX(0);
    if (xb > xa) { c2.fillStyle = col('ol'); c2.fillRect(xa, top, xb - xa, G.bandH); c2.fillStyle = col('cr', 0.13); c2.fillRect(xa, top, xb - xa, G.bandH); if (sRec > LDR7) { c2.fillStyle = col('cr', 0.92); c2.fillRect(xa - 0.12, top - 0.15, 0.24, G.bandH + 0.3); } }
    // 1초 구간: 토큰 줄무늬를 14번 개수만큼(녹음된 만큼만)
    if (sRec > SA7) {
      const n = Math.min(TPS7, Math.floor((sRec - SA7) / SEC7 * TPS7 + 1e-6)), x0 = toX(SA7), x1 = toX(SA7 + SEC7);
      c2.beginPath();
      for (let j = 0; j < n; j++) { const x = toX(SA7 + (j + 0.5) * SEC7 / TPS7); c2.moveTo(x, top + 0.25); c2.lineTo(x, top + G.bandH - 0.25); }
      lw(c2, cm, Math.max(1, Math.min(3, SEC7 / TPS7 * cm.z * 0.35))); c2.strokeStyle = col('cr', 0.95); c2.stroke();
      lw(c2, cm, 2); c2.strokeStyle = col('am'); c2.beginPath(); c2.moveTo(x0, top - 0.6); c2.lineTo(x0, top - 0.2); c2.lineTo(Math.max(x1, toX(sRec)), top - 0.2); c2.lineTo(Math.max(x1, toX(sRec)), top - 0.6); c2.stroke();
    }
    // 두 주행로를 위아래로 겹쳐 보기: 위는 원본(가는 고역까지), 아래는 더빙(고역이 깎여 둥글다)
    const k = sstep(seg(p, 0.36, 0.44)) * (1 - sstep(seg(p, 0.6, 0.66)));
    if (k > 0.01) {
      c2.save(); c2.globalAlpha = k;
      const shS = srcShift7(p) + 0.6 * DK, srcW = textWave(TA.t, G.cw), dW = textWave(dtxt, CW), yS = G.bandY - 7.5;
      drawBand(c2, cm, G.guideL[0], G.guideR[0], yS, { text: TA.t, rev: true, shift: shS, noGrain: true });
      waveLine(c2, cm, G.guideL[0], G.guideR[0], yS - 3.6, 1.3, x => srcW(shS - x), col('cr', 0.9), 1.4);
      const smooth = x => { const s = shD - x; if (s < LDR7 || s > sRec) return 0; let a = 0; for (let i = -2; i <= 2; i++) a += dW(s + i * CW * 0.35); return r >= 2 ? a / 5 : dW(s); };
      waveLine(c2, cm, G.guideL[0], G.guideR[0], G.bandY + 4.6, 1.3, smooth, col('cr', 0.9), 1.4);
      c2.restore();
    }
  };
  c.save(); c.translate(-DK, 0); drawWorld(c, { ...cam, x: cam.x + DK }, wl); c.restore();
  c.save(); c.translate(DK, 0); drawWorld(c, { ...cam, x: cam.x - DK }, wr); c.restore();
  // 신호의 띠: 왼쪽 창에서 오른쪽 창으로
  const kb = seg(p, 0.12, 0.2) * (1 - seg(p, 0.36, 0.44));
  if (kb > 0) {
    c.beginPath(); c.moveTo(-DK + 31, -3); c.bezierCurveTo(-DK + 140, -80, DK - 140, -80, DK - 31, -3);
    c.lineWidth = G.bandH; c.strokeStyle = col('ch', kb); c.stroke();
    c.setLineDash([0.5, 0.7]); c.lineDashOffset = -p * 900; c.lineWidth = G.bandH * 0.8; c.strokeStyle = col('cr', 0.75 * kb); c.stroke(); c.setLineDash([]);
  }
}
SCN.A7 = {
  cam: [
    [0, fitZ(900, 270, 0.96), 0, 0], [0.1, fitZ(900, 270, 0.96), 0, 0],
    [0.2, 'window', -DK, -3], [0.32, 'window', DK, -3],
    [0.44, 'path', DK - 4, 32], [0.58, 'path', DK - 1, 32],
    [0.7, 'stripe', DK + G.rp + 0.22, 36], [0.8, 'stripe', DK + G.rp + 0.22, 36],
    [0.92, fitZ(540, 90, 0.94), 0, -3], [1, fitZ(540, 90, 0.94), 0, -3],
  ],
  thr: [[0.75, 0.12, 4, 'val']],
  num: [0, 0.06], giant: [0.62, 0.75],
  cuts: [0.02, 0.25, 0.5, 0.75, 0.98],
  draw(c, cam, p) { drawDouble7(c, cam, p); },
  near(c, cam) { drawNearSet(c, cam, [{ k: 'pencil', ...nearPt(-60, 150, 0, 0), a: -0.2 }, { k: 'axle', ...nearPt(DK + 24, 46, DK, 36), r: 1.6 }]); },
  dom(p, s, cam) {
    const r = r7(), dub = byEl('A7-dub');
    if (dub && dub.dataset.r !== String(r)) {   // 배속이 바뀔 때만 다시 짓는다
      dub.dataset.r = String(r);
      dub.innerHTML = WORDS7.map(wd => cut7(wd, r) ? `<u aria-label="지워진 낱말">${wd.w.replace(/[<&]/g, '')}</u>` : `<span>${wd.w.replace(/[<&]/g, '')}</span>`).join(' ');
      s.A7w = null;
      const lv = { hi: 0, mid: 0, lo: 0 }; WORDS7.forEach(wd => { lv[wd.band] += cut7(wd, r) ? 0 : 1; });
      const mx = Math.max(1, ...WORDS7.reduce((m, wd) => { m[['hi', 'mid', 'lo'].indexOf(wd.band)]++; return m; }, [0, 0, 0]));
      for (const e of $$('#A7-meters span')) e.style.setProperty('--lv', (0.04 + 0.96 * lv[e.dataset.b] / mx).toFixed(3));
    }
    const ws = s.A7w || (s.A7w = $$('span, u', dub)), shown = Math.floor(ws.length * seg(p, 0.1, 0.95) + 1e-6);
    ws.forEach((e, i) => setCls(e, 'off', i >= shown));
    const L = s.labs || {};
    if (cam && p > 0.6 && p < 0.86) {
      const st = 1 + Math.min(0.12, Math.abs(S.v) * 0.06), x = (-(SA7 + SEC7 / 2) + G.rp + LT7 * p - (cam.x - DK)) * st + (cam.x - DK);
      placeLab(s, 'sec', cam, DK + x, G.bandY - G.bandH / 2 - 0.8, true, -40, -36);
    } else placeLab(s, 'sec', null, 0, 0, false);
    if (cam && p > 0.38 && p < 0.62) placeLab(s, 'ttft', cam, DK + G.rp + LT7 * p - LDR7 / 2, G.bandY + G.bandH, true, -60, 26); else placeLab(s, 'ttft', null, 0, 0, false);
  },
  alt(p) {
    const r = r7();
    return p < 0.14 ? `책상 위 더블 데크. 왼쪽에 긴 원본 테이프, 오른쪽에 짧은 더빙 테이프. 배속 ${r}배(설명용).`
      : p < 0.36 ? '왼쪽 창에서 오른쪽 창으로 카메라가 미끄러지고 그 사이로 신호의 띠가 건너간다.'
      : p < 0.62 ? `두 주행로가 위아래로 겹친다. ${r >= 2 ? '아래 더빙 파형은 뾰족한 고역이 깎여 둥글다.' : '1배라 모든 낱말이 옮겨진다.'} 맨 앞 빈 리더는 15번 14.41초만큼.`
      : p < 0.86 ? `줄무늬 접사. 1초 구간 안에 토큰 줄무늬 ${TPS7}개가 새겨진다(14번, 제3자 측정).`
      : '짧은 테이프는 가득, 긴 테이프는 반만 감겼다. 아래쪽에 더빙된 글이 빈 밑줄과 함께 놓인다.';
  },
};

// ---------- A8 「덮어쓰기」: 소거 헤드가 앞 대화를 지우고 녹음 헤드가 새 파형만 남긴다 ----------
const OLD8 = Array(5).fill(TA.t).join(' '), NEW8 = (lineOf('A8') + ' ').repeat(60);
const D8 = 150, sh8 = p => 60 + D8 * p;              // 헤드부를 지난 길이(u): p마다 테이프가 D8만큼 흐른다
const TOOLS8 = DATA.spec.tools, MEM8 = TOOLS8.indexOf('Memory');
// 앞 대화의 문장 칸(글자 자리)
const SENTS8 = (() => {
  const one = []; let o = 0;
  for (const id of SIDE_A) { const sc = DATA.scenes.find(s => s.id === id); if (!sc || !sc.line.length) continue; sc.line.forEach(t => { one.push([o, o + plen(t)]); o += plen(t) + 1; }); }
  const out = []; for (let k = 0; k < 5; k++) for (const [a, b] of one) out.push([a + k * (TA.n + 1), b + k * (TA.n + 1)]);
  return out;
})();
function st8() { return S.A8 || (S.A8 = { on: false, touched: false, segs: [], maxP: 0 }); }
const segs8 = () => { const A = st8(); return A.touched ? A.segs : [[0.3, 0.7]]; };
const recOn8 = p => { const A = st8(); return A.touched ? A.on : p >= 0.3 && p <= 0.7; };
// 지운 테이프 자리(소거 헤드를 REC 동안 지난 곳, 이미 지나간 만큼): s 구간들
function erased8() { const A = st8(), out = []; for (const [a, b] of segs8()) { const e = Math.min(b, A.maxP); if (e > a) out.push([sh8(a) + 26, sh8(e) + 26]); } return out; }
const inE8 = (E, s) => E.some(([a, b]) => s >= a && s <= b);
function drawA8band(c, cam, p) {
  const E = erased8(), A = st8(), sh = sh8(p), newTo = sh8(A.maxP) + 2;   // 녹음 헤드를 이미 지난 자리까지 새 파형
  const isNew = s => inE8(E, s) && s <= newTo, flat = s => inE8(E, s) && !isNew(s);
  const bias = s => { if (!flat(s) || !recOn8(p)) return 0; const x = sh - s; return x >= -26 && x < -22 ? 1 - (x + 26) / 4 : 0; };
  drawBand(c, cam, G.guideL[0], G.guideR[0], G.bandY, { text: OLD8, rev: true, shift: sh, erased: s => inE8(E, s), biasAt: bias, stretch: Math.min(0.12, Math.abs(S.v) * 0.06) });
  drawBand(c, cam, G.guideL[0], G.guideR[0], G.bandY, { text: NEW8, rev: true, shift: sh, noBase: true, noGrain: true, only: isNew, stretch: Math.min(0.12, Math.abs(S.v) * 0.06) });
  // 파형: 앞 대화는 빽빽하게, 지운 자리는 톱니 뒤 0, 새로 녹음된 자리는 새 파형
  const oW = textWave(OLD8, G.cw), nW = textWave(NEW8, G.cw);
  waveLine(c, cam, G.guideL[0], G.guideR[0], G.bandY - G.bandH / 2 - 2.6, 1.2, x => { const s = sh - x; if (isNew(s)) return nW(s); if (flat(s)) { const b = bias(s); return b ? b * 0.3 * (((s / 0.03) % 1) * 2 - 1) : 0; } return oW(s); }, col('cr', 0.85), 1.3);
  // 일부 보존: 소거 헤드 옆으로 비켜 가는 짧은 구간(⑨ 확인: CLAUDE.md, Memory 도구)
  const ky = G.bandY - 11.5;
  if (vis(cam, -40, ky - 3, -18, ky + 3)) {
    drawBand(c, cam, -38, -20, ky, { text: OLD8, rev: true, shift: 40, noGrain: true, h: 2.4 });
    lw(c, cam, 1.6); c.strokeStyle = col('am'); c.strokeRect(-38.4, ky - 1.6, 18.8, 3.2);
    c.setLineDash([0.6, 0.6]); lw(c, cam, 1.2); c.beginPath(); c.moveTo(-20, ky); c.quadraticCurveTo(-17, ky + 6, -22, G.headY0 - 0.4); c.stroke(); c.setLineDash([]);
  }
}
// 부가 버튼 줄(데크 앞면을 화면 아래쪽에 크게): 버튼 하나 = 기능 하나
function rowGeom8() { const n = TOOLS8.length, w = V.narrow ? V.W * 0.92 : Math.min(V.W * 0.62, 760), gap = V.narrow ? 4 : 8, bw = (w - gap * (n - 1)) / n; return { n, x0: (V.W - w) / 2, y: V.H * (V.narrow ? 0.5 : 0.6), bw, gap, bh: V.narrow ? 18 : 22 }; }
SCN.A8 = {
  cam: [
    [0, 'path', -10, 36], [0.08, 'path', -16, 36],
    [0.25, 'gap', -26, 36], [0.33, 'gap', -24, 36],
    [0.46, 'stripe', G.rp, 36], [0.55, 'stripe', G.rp, 36],
    [0.66, 'path', -6, 34], [0.80, 'path', 0, 34],
    [0.92, 'window', 0, 10], [1, 'window', 0, 10],
  ],
  thr: [[0.3, 0.12, 5, 'val']],
  num: [0, 0.06], giant: [0.2, 0.3],
  cuts: [0.02, 0.25, 0.5, 0.75, 0.98],
  draw(c, cam, p) {
    const w = worldA('A8', p), e = edge('A8', 'val', p, 0.3), on = recOn8(p);
    Object.assign(w, { lampRec: on ? 1 : 0, recOn: on ? 1 : 0, eraseOn: on ? 1 : 0, pad: e, addon: TOOLS8.length, memIdx: MEM8, addonPress: Math.sin(Math.PI * clamp(e)) * (e < 1 ? 1 : 0) });
    w.press = [0, 1, 0, 0, 0, on ? 1 : 0];
    w.bandX0 = w.bandX1 = 0;   // 띠는 직접 그린다
    w.after = null;
    drawWorld(c, cam, w);
    drawA8band(c, cam, p);
    headGapOverlay(c, cam, G.erase, 'erase', { on: w.eraseOn, label: '소거 헤드' });
    headGapOverlay(c, cam, G.rp, 'rp', { on: 1, label: '녹음·재생 헤드 갭' });
  },
  near(c, cam) { drawNearSet(c, cam, [{ k: 'screw', ...nearPt(-31, 30, -26, 36), r: 1.2 }, { k: 'screw', ...nearPt(3, 30, G.rp, 36), r: 1.2, a: 1.2 }]); },
  aux(c, cam, p) {
    if (p < 0.1) return;
    const g = rowGeom8(), e = edge('A8', 'val', p, 0.3), pr = e < 1 && p >= 0.3 ? Math.sin(Math.PI * clamp(e)) : 0;
    for (let i = 0; i < g.n; i++) {
      const x = g.x0 + i * (g.bw + g.gap), y = g.y + pr * 4;
      c.fillStyle = col('ol'); c.fillRect(x, y, g.bw, g.bh - pr * 4);
      c.lineWidth = i === MEM8 ? 3 : 1.2; c.strokeStyle = i === MEM8 ? col('am') : col('cr', 0.6); c.strokeRect(x, y, g.bw, g.bh - pr * 4);
    }
  },
  dom(p, s, cam) {
    const A = st8(); A.maxP = Math.max(A.maxP, p);
    if (A.touched && A.on) { const sg = A.segs[A.segs.length - 1]; sg[0] = Math.min(sg[0], p); sg[1] = Math.max(sg[1], p); }
    const E = erased8(), len = E.reduce((n, [a, b]) => n + b - a, 0);
    setText(byEl('A8-cm'), (len / 10).toFixed(1));
    const ch = E.map(([a, b]) => [a / G.cw, b / G.cw]);
    setText(byEl('A8-cells'), String(SENTS8.filter(([a, b]) => ch.some(([x, y]) => b > x && a < y)).length));
    const rb = byEl('A8-rec'), on = recOn8(p);
    if (rb && rb.getAttribute('aria-pressed') !== String(on)) rb.setAttribute('aria-pressed', String(on));
    // 이름표: 버튼 줄 위아래로 엇갈려
    const g = rowGeom8(), tags = s.A8t || (s.A8t = $$('#A8-tags span')), rows = V.narrow ? 3 : 2;
    tags.forEach((t, i) => {
      if (p < 0.1) { setTf(t, 'translate(-200vw,0)'); return; }
      const cx = g.x0 + i * (g.bw + g.gap) + g.bw / 2, k = i % rows, up = k % 2 === 0, lvl = Math.floor(k / 2) + (up ? 1 : 0);
      const y = up ? g.y - 16 - (lvl - 1) * 16 - 4 : g.y + g.bh + 4 + Math.floor(k / 2) * 16;
      setTf(t, `translate(${(cx).toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`);
    });
    const L = s.labs || {};
    if (L.erase) { if (cam && p > 0.18 && p < 0.4) placeLab(s, 'erase', cam, G.erase, G.headY0, true, -20, -L.erase.h - 10); else placeAt(L.erase, 14, V.H * (V.narrow ? 0.36 : 0.42)); }
    if (cam && p > 0.08 && p < 0.42) placeLab(s, 'keep', cam, -38, G.bandY - 13.5, true, 0, -40); else placeLab(s, 'keep', null, 0, 0, false);
  },
  alt(p) {
    const on = recOn8(p);
    return p < 0.18 ? '헤드부 확대. 앞 대화 파형이 빽빽한 테이프가 지나간다. 지운 길이 0.0cm.'
      : p < 0.4 ? `소거 헤드 갭 접사. ${on ? 'REC 램프가 켜지고 패드가 테이프를 누른다. 지나간 구간이 바이어스 톱니에 덮였다 평평해진다.' : 'REC가 꺼져 있어 앞 대화가 그대로 지나간다.'} 데크 앞면의 부가 버튼 12개가 한꺼번에 눌렸다 튀어 오른다.`
      : p < 0.6 ? '줄무늬 접사. 평평해진 면과 녹음 헤드 뒤의 새 줄무늬가 한 화면에 나란하다.'
      : '램프가 꺼지고 지운 길이 누적이 멈춘다. 지운 자리에는 새 파형만 남았다.';
  },
};

// ---------- A9 「씹힌 테이프」 (세트피스, 아홉 단계): 엉킴, 주름, 격자 위 더미의 면적 ----------
const SEED9 = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'].map(lineOf).join('').split('').reduce((n, ch) => n + ch.codePointAt(0), 0);
const rnd9 = k => hash(SEED9 * 31 + k * 977);
const SC23 = DATA.spec.cells.find(c => c.n === 23).num;          // 0.58
const NCELL9 = Math.round(SC23 * 100);                            // 덮을 칸 수(칸 하나 = 0.01)
const G9 = { x0: -60, y0: 140, c: 12 };                           // 책상 위 격자(10×10)
const NW9 = 12 + Math.floor(rnd9(1) * 9);                         // 주름 12-20곳
const WR9 = Array.from({ length: NW9 }, (_, i) => ({ i, c: 0.3 + 0.68 * (i + rnd9(10 + i) * 0.8) / NW9, d: 0.45 + 0.55 * rnd9(40 + i), strand: i, t: 0.25 + 0.6 * rnd9(70 + i) }));
// 더미가 덮는 칸: 더미 중심에서 가까운 순(해시로 흔든다)
const CELLS9 = (() => { const a = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) a.push({ i, j, d: Math.hypot(i - 4.2, j - 5.6) + rnd9(200 + j * 10 + i) * 1.6 }); return a.sort((p, q) => p.d - q.d).slice(0, NCELL9); })();
const CSET9 = new Set(CELLS9.map(q => q.j * 10 + q.i));
// 쏟아진 가닥(미리 계산한 곡선): 캡스턴 근처에서 책상 위 더미로
const STR9 = Array.from({ length: 56 }, (_, k) => {
  const sx = 18 + rnd9(300 + k) * 12, ex = G9.x0 + 10 + rnd9(400 + k) * 100, ey = G9.y0 + 10 + rnd9(500 + k) * 100;
  return [[sx, 36], [sx + (rnd9(600 + k) - 0.5) * 160, 70 + rnd9(700 + k) * 60], [ex + (rnd9(800 + k) - 0.5) * 140, 110 + rnd9(900 + k) * 50], [ex, ey]];
});
const bz = (P, t) => { const u = 1 - t; return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]; };
const fix9 = i => (S.A9fix && S.A9fix[i]) || 0;
const depth9 = i => WR9[i].d * Math.pow(0.5, fix9(i));          // 펴면 절반, 두 번이면 4분의 1(0은 아니다)
const SLACK9 = 900;                                               // 감아 들일 늘어진 길이(설명용, u)
const wind9 = p => sstep(seg(p, 0.57, 0.66));
const spill9 = p => sstep(seg(p, 0.17, 0.32)) * (1 - wind9(p));
// 띠의 진행: 걸리기 전 30%, 연필로 감은 뒤 나머지
const prog9 = p => p < 0.17 ? 0.3 * (1 - Math.pow(1 - p / 0.17, 1.6)) : p < 0.66 ? 0.3 : 0.3 + 0.7 * seg(p, 0.66, 1);
function band9(p) {
  const b = bandA('A9', prog9(p)), s0 = TA.off.A9 * G.cw;
  b.erased = s => WR9.some(w => Math.abs(s - (s0 + w.c * TA.len.A9 * G.cw)) < 0.06 * depth9(w.i));   // 드롭아웃: 깊이에 비례
  return b;
}
function drawGrid9(c, cam, p) {
  const { x0, y0, c: cs } = G9, kg = seg(p, 0.42, 0.47), cover = edge('A9', 'val', p, 0.5), pileK = p < 0.5 ? seg(p, 0.45, 0.5) * 0.97 : 1, rem = 1;   // 더미는 오토리버스에서 감겨 들어갈 때까지 남는다
  if (!vis(cam, x0 - 10, y0 - 10, x0 + 130, y0 + 130) || kg <= 0) return;
  // 0에서 시작하는 격자(연필)
  c.beginPath();
  for (let k = 0; k <= 10; k++) { const t = clamp(kg * 22 - k); if (t <= 0) continue; c.moveTo(x0 + k * cs, y0 + 10 * cs); c.lineTo(x0 + k * cs, y0 + 10 * cs - 10 * cs * t); c.moveTo(x0, y0 + 10 * cs - k * cs); c.lineTo(x0 + 10 * cs * t, y0 + 10 * cs - k * cs); }
  lw(c, cam, 1); c.strokeStyle = col('cr', 0.5); c.stroke();
  if (cs * cam.z > 9) { wtext(c, '0', x0 - 3, y0 + 10 * cs + 4, 4, 'mono', col('cr'), 'center'); wtext(c, '1.00', x0 + 10 * cs + 2, y0 - 3, 4, 'mono', col('cr'), 'left'); }
  // 더미: 정해진 순서대로 칸을 덮는 가닥(되감으면 풀린다). 감아 들이면 줄고 윤곽만 연필로 남는다
  const n = Math.round(NCELL9 * pileK);
  c.save(); if (cover > 1) { c.translate(x0 + 5 * cs, y0 + 10 * cs); c.scale(1, 2 - cover); c.translate(-(x0 + 5 * cs), -(y0 + 10 * cs)); }
  for (let k = 0; k < n; k++) {
    const q = CELLS9[k], cx = x0 + q.i * cs, cy = y0 + (9 - q.j) * cs;
    if (rem > 0.02) {
      c.beginPath();
      for (let m = 0; m < 3; m++) { const a = rnd9(1000 + k * 7 + m); c.moveTo(cx + 1, cy + cs * (0.2 + 0.6 * a)); c.bezierCurveTo(cx + cs * 0.3, cy + cs * rnd9(1100 + k + m), cx + cs * 0.7, cy + cs * rnd9(1200 + k + m), cx + cs - 1, cy + cs * (0.2 + 0.6 * rnd9(1300 + k + m))); }
      c.lineWidth = 1.6; c.strokeStyle = col('ch', 0.9 * rem); c.stroke(); lw(c, cam, 1); c.strokeStyle = col('cr', 0.5 * rem); c.stroke();
      c.fillStyle = col('cr', 0.1 * rem); c.fillRect(cx + 0.3, cy + 0.3, cs - 0.6, cs - 0.6);
    }
  }
  c.restore();
  if (n >= NCELL9) {   // 더미의 윤곽(연필선)
    c.beginPath();
    for (const q of CELLS9) {
      const cx = x0 + q.i * cs, cy = y0 + (9 - q.j) * cs, has = (i, j) => CSET9.has(j * 10 + i);
      if (!has(q.i, q.j + 1)) { c.moveTo(cx, cy); c.lineTo(cx + cs, cy); }
      if (!has(q.i, q.j - 1)) { c.moveTo(cx, cy + cs); c.lineTo(cx + cs, cy + cs); }
      if (!has(q.i - 1, q.j)) { c.moveTo(cx, cy); c.lineTo(cx, cy + cs); }
      if (!has(q.i + 1, q.j)) { c.moveTo(cx + cs, cy); c.lineTo(cx + cs, cy + cs); }
    }
    lw(c, cam, 1.6); c.strokeStyle = col('am', 0.9); c.stroke();
  }
}
function drawTangle9(c, cam, p) {
  // 캡스턴 둘레의 고리: 0에서 다섯까지, 반경은 앞 고리의 0.8배씩
  const nl = 5 * sstep(seg(p, 0.1, 0.3)) * (1 - wind9(p)), [cx, cy] = G.cap;
  for (let k = 0; k < Math.ceil(nl); k++) {
    const r = 5.5 * Math.pow(0.8, k), part = clamp(nl - k);
    c.beginPath(); c.ellipse(cx, cy + 1.5, r, r * 0.8, 0, -Math.PI / 2, -Math.PI / 2 + TAU * part);
    lw(c, cam, 3); c.strokeStyle = col('ch'); c.stroke(); lw(c, cam, 1); c.strokeStyle = col('cr', 0.7); c.stroke();
  }
  // 쏟아진 가닥과 주름
  const sp = spill9(p); if (sp <= 0.01) return;
  const ns = Math.min(STR9.length, T().strands);
  for (let k = 0; k < ns; k++) {
    const P = STR9[k], te = sp; c.beginPath();
    for (let i = 0; i <= 40; i++) { const q = bz(P, te * i / 40); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
    c.lineWidth = 1.2; c.strokeStyle = col('ch', 0.92); c.stroke(); lw(c, cam, 1); c.strokeStyle = col('cr', 0.55); c.stroke();
  }
  for (const w of WR9) {
    if (w.t > sp) continue;
    const q = bz(STR9[w.strand % ns], w.t), d = depth9(w.i) * 3;
    c.beginPath(); c.moveTo(q[0] - d, q[1] - d * 0.4); c.lineTo(q[0] - d * 0.3, q[1] + d * 0.5); c.lineTo(q[0] + d * 0.3, q[1] - d * 0.5); c.lineTo(q[0] + d, q[1] + d * 0.4);
    lw(c, cam, 2); c.strokeStyle = col('am'); c.stroke();
  }
}
// 주름 접사: 꺾인 자리에서 자성층이 갈라진다(편 만큼 좁다)
function drawCrease9(c, cam, p) {
  if (p < 0.3 || p > 0.44) return;
  const xk = 14, wd = 0.05 * depth9(0), top = G.bandY - G.bandH / 2;
  if (!vis(cam, xk - 1, top, xk + 1, top + G.bandH)) return;
  const b = band9(p);
  c.save(); c.beginPath(); c.rect(xk + wd, top - 1, 8, G.bandH + 2); c.clip();
  drawBand(c, cam, xk, xk + 8, G.bandY, { ...b, shift: b.shift + wd * 3, erased: null }); c.restore();
  c.beginPath(); c.moveTo(xk, top);
  for (let i = 1; i <= 12; i++) c.lineTo(xk + (i % 2 ? wd : 0) + (rnd9(1500 + i) - 0.5) * wd * 0.6, top + G.bandH * i / 12);
  for (let i = 12; i >= 0; i--) c.lineTo(xk + wd + (rnd9(1600 + i) - 0.5) * wd * 0.6, top + G.bandH * i / 12);
  c.closePath(); c.fillStyle = col('ol'); c.fill(); lw(c, cam, 1.2); c.strokeStyle = col('cr', 0.6); c.stroke();
}
SCN.A9 = {
  cam: [
    [0, 'window', 0, -3], [0.08, 'window', 8, 0],
    [0.13, 'path', 16, 34], [0.19, 'path', 20, 33],
    [0.25, 'desk', 0, 40], [0.31, 'desk', 0, 60],
    [0.36, 'stripe', 14, 36], [0.41, 'stripe', 14.02, 36],
    [0.46, fitZ(170, 170, 0.9), 0, 200], [0.53, fitZ(170, 170, 0.9), 0, 200],
    [0.58, 'window', 10, -3], [0.65, 'window', 14, -3],
    [0.70, 'path', -8, 34], [0.77, 'path', 0, 34],
    [0.81, 'gap', 22, 36, 0, 0.7], [0.87, 'gap', 22, 36, 0, 0.7],
    [0.93, 'window', 0, -3], [1, 'window', 0, -3],
  ],
  thr: [[0.17, 0.12, 8, 'jam'], [0.5, 0.1, 6, 'val'], [0.57, 0.12, 4, 'pen'], [0.82, 0.12, 5, 'pinch']],
  num: [0, 0.1], giant: [0.42, 0.5],
  numFill: p => { const f = seg(p, 0, 0.1); return f < 0.8 ? f : f < 0.9 ? 0.8 + (f - 0.8) * 0.15 : 0.815 + (f - 0.9) * 1.85; },   // 마지막 획에서 한 번 걸린다
  cuts: [0.05, 0.27, 0.5, 0.6, 0.96],
  draw(c, cam, p) {
    const w = worldA('A9', prog9(p)), Lr0 = reelsA('A9', prog9(p)).Lr;
    w.Lr = Math.min(G.Lfull, Lr0 + SLACK9 * wind9(p)); w.Ll = G.Lfull - w.Lr - SLACK9 * (1 - wind9(p)) * sstep(seg(p, 0.17, 0.32));
    w.band = band9(p);
    w.pinch = p < 0.17 ? 1 : edge('A9', 'pinch', p, 0.82) * 1;
    const tilt = sstep(seg(p, 0.2, 0.28)) * (1 - sstep(seg(p, 0.6, 0.7)));
    w.cas = { x: 0, y: tilt * 6, rot: tilt * 0.12, s: 1, flip: 0 };
    w.after = (c2, cm) => { drawTangle9(c2, cm, p); drawCrease9(c2, cm, p); };
    drawWorld(c, cam, w);
    drawGrid9(c, cam, p);
    // 연필: 화면 높이의 80%로 들어와 감김 허브에 꽂히고, 스크롤이 돌린다(감은 길이 = 회전각 × 허브 반경)
    const e = edge('A9', 'pen', p, 0.57);
    if (e > 0.001 && p < 0.72) {
      const len = 0.8 * V.H / LV.window(), r0 = reelR(Lr0), ang = -1.0 + (spokeAng(reelR(w.Lr)) - spokeAng(r0));
      const back = (1 - Math.min(1, e)) * len * 0.7, [hx, hy] = G.hubR;
      drawPencil(c, cam, hx + Math.cos(ang) * (back + 2.2 * 1.6), hy + Math.sin(ang) * (back + 2.2 * 1.6), ang, len, 1.6);
    }
  },
  near(c, cam, p) {
    // 도어에서 쏟아진 테이프가 근경에서 화면의 70% 이상을 덮는다
    const k = sstep(seg(p, 0.2, 0.25)) * (1 - sstep(seg(p, 0.3, 0.34)));
    if (k <= 0.01) return;
    const v = viewRect(cam, 0), W = v[2] - v[0], H = v[3] - v[1], th = H * 0.11;
    for (let i = 0; i < 12; i++) {
      const y0 = v[1] + H * (i + 0.5) / 12 + (1 - k) * H * 1.2, a = rnd9(2000 + i) * TAU;
      c.beginPath();
      for (let j = 0; j <= 24; j++) { const t = j / 24, x = v[0] - W * 0.1 + W * 1.2 * t, y = y0 + Math.sin(t * 5 + a) * H * 0.06; j ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.lineWidth = th; c.strokeStyle = col('ch', 0.97); c.stroke(); lw(c, cam, 1.4); c.strokeStyle = col('cr', 0.4); c.stroke();
    }
  },
  dom(p, s, cam) {
    const btns = s.A9b || (s.A9b = $$('#A9-wr button')), sp = spill9(p), ns = Math.min(STR9.length, T().strands);
    btns.forEach((b, i) => {
      const w = WR9[i]; let show = !!(cam && w && w.t <= sp && p > 0.2 && p < 0.6);
      if (show) { const q = bz(STR9[w.strand % ns], w.t), [sx, sy] = toScreen(cam, q[0], q[1]); show = sx > 6 && sx < V.W - 6 && sy > 48 && sy < V.H * 0.8; if (show) setTf(b, `translate(${(sx - 22).toFixed(1)}px, ${(sy - 22).toFixed(1)}px)`); }
      if (!show) setTf(b, 'translate(-200vw,0)');
      if (b.tabIndex !== (show ? 0 : -1)) b.tabIndex = show ? 0 : -1;
      setCls(b, 'fixed1', fix9(i) === 1); setCls(b, 'fixed2', fix9(i) >= 2);
    });
    const passed = WR9.filter(w => p >= 0.66 && prog9(p) >= w.c).length;
    setText(byEl('A9-drops'), String(passed)); setText(byEl('A9-fixed'), String(WR9.filter(w => fix9(w.i) > 0).length));
    const list = byEl('A9-list');
    if (list) {
      const want = p >= 0.88 ? passed : 0;
      if (list.children.length !== want || list.dataset.f !== String(WR9.map(w => fix9(w.i)).join(''))) {
        list.dataset.f = WR9.map(w => fix9(w.i)).join('');
        list.innerHTML = WR9.slice(0, want).map(w => `<li>${Math.round(w.c * TA.len.A9)}자 자리 · 끊김 ${'━'.repeat(Math.max(1, Math.round(depth9(w.i) * 6)))}${fix9(w.i) ? ' (편 주름)' : ''}</li>`).join('');
      }
    }
    const L = s.labs || {};
    if (L.grid) { if (cam && p > 0.44 && p < 0.7) placeLab(s, 'grid', cam, G9.x0, G9.y0 - 6, true, 0, -L.grid.h); else placeLab(s, 'grid', null, 0, 0, false); }
    if (L.drop) placeAt(L.drop, 14, V.narrow ? 76 : V.H * 0.4);   // 모바일: 위쪽(거대한 숫자가 서 있으면 그 아래)
  },
  alt(p) {
    return p < 0.1 ? '재생 중. 감김 릴이 느려지고 장력이 출렁인다.'
      : p < 0.2 ? '테이프가 핀치 롤러 쪽으로 말려 첫 고리를 만들고 데크가 걸려 릴이 멈춘다.'
      : p < 0.32 ? '책상으로 물러난다. 엉킨 테이프가 쏟아져 화면을 덮는다.'
      : p < 0.42 ? '줄무늬 접사. 주름의 꺾인 자리에서 자성층이 갈라졌다. 편 주름이면 갈라진 폭이 좁다.'
      : p < 0.54 ? `위에서 내려다본 책상. 0에서 시작하는 10×10 격자를 더미가 ${NCELL9}칸 덮는다. 23번 AA-Omniscience 순점수 0.58(정답 비율 − 오답 비율).`
      : p < 0.66 ? '연필이 감김 허브에 꽂혀 늘어진 고리를 감아 들인다. 격자 위 더미와 그 윤곽은 남는다.'
      : p < 0.88 ? '감긴 테이프가 헤드를 다시 지나며 주름 자리마다 드롭아웃이 생기고, 핀치 롤러가 정상으로 물린다.'
      : '재생이 다시 시작되고 아래쪽에 드롭아웃 위치 목록이 적힌다.';
  },
};

// ---------- 오토리버스(일곱 단계): 헤드 블록이 180° 돈다. 카메라가 블록에 붙어 무대 전체가 함께 돈다 ----------
// A9 격자를 덮었던 가닥(칸 하나 = 한 가닥)이 회전 동안 차례로 감겨 거대한 "B"를 채우고, p 0.9 뒤에 B1 띠의 마디로 풀려 나온다.
const NSTR = NCELL9;                                   // 가닥 수 = A9에서 덮인 칸 수
const SEGW = TA.n * G.cw / NSTR;                       // B1 띠 한 마디의 길이(u)
const PERM_AR = Array.from({ length: NSTR }, (_, k) => k).sort((a, b) => rnd9(3000 + a) - rnd9(3000 + b));   // 풀려 나오는 차례(시드 해시)
const thAR = p => Math.PI * seg(p, 0.30, 0.62);        // 회전각: p 0.30-0.62를 0°-180°로 선형 사상
const tInAR = k => 0.30 + 0.27 * k / (NSTR - 1), tOutAR = k => 0.90 + 0.07 * k / (NSTR - 1);
const SWAP_AR = 0.75, BTY = G.bandH / 4;
const KF_AR1 = [[0, 'desk', 0, 70], [0.12, 'desk', 0, 70], [0.18, 'path', -14, 36], [0.24, 'gap', -14, 36, 0, 0.5], [0.56, 'gap', -14, 36, 0, 0.5], [0.64, 'stripe', -1, G.bandY + BTY], [1, 'stripe', -1, G.bandY + BTY]];
// 맞바꿈: A면 세계를 180° 돌려 본 화면 = B면 세계(헤드만 180°)를 바로 본 화면. 줄무늬 배율에서 빈 B면 트랙만 보일 때 바꾼다.
const KF_AR2 = [[0, 'stripe', -27, G.bandY - BTY], [SWAP_AR, 'stripe', -27, G.bandY - BTY], [0.82, 'gap', -26, G.bandY, 0, 0.5], [0.88, 'gap', -26, G.bandY, 0, 0.5], [0.95, 'window', -14, 30], [1, 'window', -14, 30]];
function camAR(p) { if (p < SWAP_AR) { const c = camAt(KF_AR1, p); c.rot = thAR(p); return c; } return camAt(KF_AR2, p); }
const fillAR = p => { let n = 0; for (let k = 0; k < NSTR; k++) n += clamp((p - tInAR(k) - 0.03) / 0.012) - clamp((p - tOutAR(k)) / 0.006); return n / NSTR; };
const flowAR = p => 6 * (1 - seg(p, 0.9, 1));          // B면으로 흐르기 시작한 거리(u): 띠가 오른쪽에서 왼쪽으로
const tickX = (j, p) => -26 + flowAR(p) + (PERM_AR[j] + 0.5) * SEGW;
function cellAR(c, cam, k, a) {
  const q = CELLS9[k], cs = G9.c, cx = G9.x0 + q.i * cs, cy = G9.y0 + (9 - q.j) * cs;
  c.beginPath();
  for (let m = 0; m < 3; m++) { c.moveTo(cx + 1, cy + cs * (0.2 + 0.6 * rnd9(1000 + k * 7 + m))); c.bezierCurveTo(cx + cs * 0.3, cy + cs * rnd9(1100 + k + m), cx + cs * 0.7, cy + cs * rnd9(1200 + k + m), cx + cs - 1, cy + cs * (0.2 + 0.6 * rnd9(1300 + k + m))); }
  c.lineWidth = 1.6; c.strokeStyle = col('ch', 0.9 * a); c.stroke(); lw(c, cam, 1); c.strokeStyle = col('cr', 0.5 * a); c.stroke();
}
function drawPileAR(c, cam, p) {
  const { x0, y0, c: cs } = G9;
  if (!vis(cam, x0 - 10, y0 - 10, x0 + 130, y0 + 130)) return;
  c.beginPath(); for (let k = 0; k <= 10; k++) { c.moveTo(x0 + k * cs, y0); c.lineTo(x0 + k * cs, y0 + 10 * cs); c.moveTo(x0, y0 + k * cs); c.lineTo(x0 + 10 * cs, y0 + k * cs); }
  lw(c, cam, 1); c.strokeStyle = col('cr', 0.5); c.stroke();
  for (let k = 0; k < NSTR; k++) if (p < tInAR(k)) cellAR(c, cam, k, 1);
  c.beginPath();
  for (const q of CELLS9) {
    const cx = x0 + q.i * cs, cy = y0 + (9 - q.j) * cs, has = (i, j) => CSET9.has(j * 10 + i);
    if (!has(q.i, q.j + 1)) { c.moveTo(cx, cy); c.lineTo(cx + cs, cy); }
    if (!has(q.i, q.j - 1)) { c.moveTo(cx, cy + cs); c.lineTo(cx + cs, cy + cs); }
    if (!has(q.i - 1, q.j)) { c.moveTo(cx, cy); c.lineTo(cx, cy + cs); }
    if (!has(q.i + 1, q.j)) { c.moveTo(cx + cs, cy); c.lineTo(cx + cs, cy + cs); }
  }
  lw(c, cam, 1.6); c.strokeStyle = col('am', 0.9); c.stroke();
}
// "B"의 가닥 줄 자리(strandText와 같은 계산, 줄 58개)
function rowsAR(s) {
  const g = s.glyph && s.glyph.gn; if (!g || !s.gnTxt) return null;
  const c = CX[2]; c.font = `${g.fs}px "Do Hyeon", "Black Han Sans", sans-serif`;
  const w = c.measureText(s.gnTxt.textContent.trim()).width, y = g.box.y + g.box.h / 2 + g.fs * 0.03, gg = g.fs * 1.05 / NSTR;
  return { x0: g.box.x + g.box.w / 2 - w / 2, w, y0: y - g.fs * 0.52 + gg / 2, g: gg };
}
SCN.AR = {
  camFn: camAR,
  thr: [[0.27, 0.12, 4, 'lift'], [SWAP_AR, 0.12, 5, 'touch'], [0.9, 0.12, 6, 'rev']],
  num: [0.30, 0.62], numFill: fillAR, numOpt: { rows: NSTR },
  cuts: [0.06, 0.2, 0.46, 0.7, 0.97],
  draw(c, cam, p) {
    if (p < SWAP_AR) {
      // A면 끝: 남은 테이프를 끝까지 감고 리더가 지나간다. 헤드가 들리고 A쪽 핀치 롤러가 풀린다.
      const w = worldA('AR', 0), sEnd = curA('AR', 0) * G.cw, k = sstep(seg(p, 0, 0.2)), e = edge('AR', 'lift', p, 0.27);
      w.Lr = lerp(reelsA('AR', 0).Lr, G.Lfull, k); w.Ll = G.Lfull - w.Lr;
      w.band = { ...w.band, shift: G.rp + sEnd + 40 * k, recTo: sEnd, leaderFrom: sEnd + 40 };
      w.leaderWin = sstep(seg(p, 0.12, 0.22));
      w.lampEnd = p > 0.16 && p < 0.3 ? (blink() ? 1 : 0.2) : 0;
      w.headDY = 2.2 * e; w.gapA = 1 - 0.85 * e; w.pinch = 1 - e;
      const xL = Math.max(w.bandX0, -(sEnd + 40) + w.band.shift);
      w.after = (c2, cm) => drawBand(c2, cm, xL, w.bandX1, G.bandY + BTY, { h: G.bandH / 2, blank: true });   // 아래 절반 = 아직 빈 B면 트랙
      drawWorld(c, cam, w);
      drawPileAR(c, cam, p);
      return;
    }
    // B면 세계: 헤드가 180° 돌아 있다. 갭이 닿고(0.75) 반대쪽 롤러가 물리고(0.8-0.88) p 0.9에서 방향이 바뀐다.
    const w = worldB('B1', 0), on = edge('AR', 'rev', p, 0.9), t = edge('AR', 'touch', p, SWAP_AR);
    w.band = { text: TB.t, blank: true, shift: -26 + flowAR(p) };
    w.headDY = 2.2 * (1 - t); w.gapA = 1 - 0.85 * (1 - t); w.pinchB = sstep(seg(p, 0.8, 0.88));
    w.dir = p >= 0.9 ? -1 : 1; w.sideLamp = p >= 0.9 ? 'B' : 'A'; w.side = p >= 0.9 ? 'B' : 'A'; w.lampB = clamp(on);
    // A 트랙 절반(아래): 맞바꾸기 전 화면에 보이던 A면 결을 그대로 잇는다(세계 x_B = −28 − x_A, 흐름만 더함)
    const sEnd = curA('AR', 0) * G.cw, shA = G.rp + sEnd + 40;
    w.after = (c2, cm) => {
      drawBand(c2, cm, w.bandX0, w.bandX1, G.bandY + BTY, { h: G.bandH / 2, text: TA.t, shift: -28 - shA + flowAR(p) - 6, recTo: sEnd, leaderFrom: sEnd + 40 });
      c2.fillStyle = col('am', 0.92);
      for (let j = 0; j < NSTR; j++) if (p >= tOutAR(j) + 0.02) c2.fillRect(tickX(j, p) - 0.12, G.bandY - G.bandH / 2, 0.24, G.bandH);
    };
    drawWorld(c, cam, w);
  },
  near(c, cam, p) {
    if (p < 0.2 || p > 0.66) return;     // 헤드 블록 받침의 나사(근경): 돌 때 가운데 겹과 시정수가 달라 어긋난다
    for (const [x, y, a] of [[-27, 30.5, 0.3], [-1, 30.5, 1.1], [-27, 41.5, 2.0], [-1, 41.5, 0.7]]) { const q = nearAt(x, y, -14, 36); drawScrew(c, cam, q[0], q[1], 1.3, a); }
  },
  aux(c, cam, p, s) {
    const goIn = p >= 0.3 && p < 0.66, goOut = p >= 0.9;
    if (!goIn && !goOut) return;
    const R = rowsAR(s); if (!R) return;
    const lim = Math.hypot(V.W, V.H) * 0.6;
    for (let k = 0; k < NSTR; k++) {
      if (goIn) {   // A9 격자의 칸 → "B"의 k번째 줄 머리
        const t = seg(p, tInAR(k), tInAR(k) + 0.03); if (t <= 0 || t >= 1) continue;
        const q = CELLS9[k]; let [sx, sy] = toScreen(cam, G9.x0 + (q.i + 0.5) * G9.c, G9.y0 + (9.5 - q.j) * G9.c);
        const dx = sx - V.W / 2, dy = sy - V.H / 2, d = Math.hypot(dx, dy) || 1;
        if (d > lim) { sx = V.W / 2 + dx / d * lim; sy = V.H / 2 + dy / d * lim; }
        moveRect(c, { x: sx, y: sy, w: Math.min(60, G9.c * cam.z * 0.8), h: 3, r: Math.atan2(dy, dx) }, { x: k % 2 ? R.x0 + R.w : R.x0, y: R.y0 + k * R.g, w: Math.max(4, R.g * 2), h: Math.max(1, R.g * 0.8), r: 0 }, t, col('cr', 0.96), 0.04);
      } else {      // "B"의 마지막 줄부터 풀려 B1 띠의 마디 자리로(차례는 시드 해시)
        const t = seg(p, tOutAR(k), tOutAR(k) + 0.02); if (t <= 0 || t >= 1) continue;
        const row = NSTR - 1 - k, [tx, ty] = toScreen(cam, tickX(k, p), G.bandY);
        moveRect(c, { x: R.x0 + R.w / 2, y: R.y0 + row * R.g, w: Math.max(4, R.w * 0.6), h: Math.max(1, R.g * 0.8), r: 0 }, { x: tx, y: ty, w: Math.max(2, 0.24 * cam.z), h: G.bandH * cam.z, r: 0 }, t, col('am', 0.92), 0.06);
      }
    }
  },
  dom(p) { setCls(byEl('AR-fwd'), 'on', p < 0.9); setCls(byEl('AR-rev'), 'on', p >= 0.9); },
  alt(p) {
    return p < 0.12 ? 'A면 끝. 책상 위 데크, 창의 ▶가 켜져 있고 남은 테이프가 끝까지 감긴다. 격자 위에는 A9의 더미가 있다.'
      : p < 0.24 ? '주행로를 지나 헤드 블록으로 파고든다. 블록이 화면을 다 채운다.'
      : p < 0.30 ? '헤드 갭이 테이프에서 떨어진다.'
      : p < 0.62 ? `헤드 블록이 180° 돈다. 카메라가 블록에 붙어 있어 무대 전체가 함께 돈다. 격자의 가닥 ${NSTR}개가 차례로 감겨 거대한 B를 채운다.`
      : p < 0.75 ? '줄무늬 접사. 아직 아무것도 녹음되지 않은 B면 트랙의 결.'
      : p < 0.90 ? '갭이 다시 테이프에 닿고 캡스턴과 핀치 롤러가 반대쪽에서 물린다.'
      : `릴 방향이 바뀌고 ◀가 켜지고 라벨 귀퉁이의 B가 점등된다. B에서 풀린 가닥 ${NSTR}개가 B1 띠의 마디로 놓이며 테이프가 오른쪽에서 왼쪽으로 흐른다.`;
  },
};
