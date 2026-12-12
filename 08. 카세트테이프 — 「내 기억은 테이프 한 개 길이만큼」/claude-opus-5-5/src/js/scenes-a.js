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
