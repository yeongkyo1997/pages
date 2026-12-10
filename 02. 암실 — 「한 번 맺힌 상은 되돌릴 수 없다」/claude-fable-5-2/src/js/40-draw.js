// 그리기 도구, 방(전경의 뼈대), 인화지(문턱 지도·디더·입자)
const MONO = '"IBM Plex Mono",ui-monospace,monospace', SERIF = '"Hahmlet","Nanum Myeongjo",serif';
function ln(V, x1, y1, x2, y2) { const c = V.ctx; c.moveTo(X(V, x1), Y(V, y1)); c.lineTo(X(V, x2), Y(V, y2)); }
function box(V, x, y, w, h) { V.ctx.rect(X(V, x), Y(V, y), w * V.k, h * V.k); }
function seen(V, x, y, w, h) { const a = X(V, x), b = Y(V, y); return a < V.W + 60 && b < V.H + 60 && a + w * V.k > -60 && b + h * V.k > -60; }
function stroke(V, col, a, lw) { const c = V.ctx; c.strokeStyle = col; c.globalAlpha = a == null ? 1 : a; c.lineWidth = lw || 1; c.stroke(); c.globalAlpha = 1; }
function fillc(V, col, a) { const c = V.ctx; c.fillStyle = col; c.globalAlpha = a == null ? 1 : a; c.fill(); c.globalAlpha = 1; }
function txt(V, s, x, y, size, o) {
  o = o || {}; const px = size * V.k; if (px < (o.min || 5.5) || px > (o.max || 1400)) return;
  const c = V.ctx; c.font = (o.w || 400) + ' ' + px.toFixed(1) + 'px ' + (o.mono ? MONO : SERIF);
  c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic'; c.fillStyle = o.col || V.C.ln; c.globalAlpha = o.a == null ? 1 : o.a;
  if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = px * 0.07; c.lineJoin = 'round'; c.strokeText(s, X(V, x), Y(V, y)); }
  c.fillText(s, X(V, x), Y(V, y)); c.globalAlpha = 1;
}
// ── 문턱 지도: 회색 단계를 겹쳐 가며 Floyd–Steinberg 오차 확산으로 점의 순서를 정한다.
// 점은 농도가 제 문턱을 넘을 때 제자리에서 켜지고, 한 번 켜진 점은 움직이지 않는다.
const TT = new Float32Array(128 * 128);
let TTok = false;
function buildThreshold() {
  if (TTok) return; TTok = true;
  const n = 128, K = 32, on = new Uint8Array(n * n), r = rng(4721), err = new Float32Array(n * n);
  for (let k = 1; k <= K; k++) {
    // 타일은 원환면이다. 넘친 오차는 다음 층으로 넘기고, 층마다 시작 자리를 옮겨 이음매를 흩는다.
    const need = (1 / K) / (1 - (k - 1) / K + 1e-9), oy = (r() * n) | 0, ox = (r() * n) | 0;
    for (let yy = 0; yy < n; yy++) {
      const y = (yy + oy) % n, dir = yy & 1 ? -1 : 1;
      for (let xi = 0; xi < n; xi++) {
        const x = ((dir > 0 ? xi : n - 1 - xi) + ox) % n, i = y * n + x; let e = err[i]; err[i] = 0;
        if (!on[i]) { const v = need + e; if (v >= 0.5) { on[i] = 1; TT[i] = (k - 1 + r()) / K; e = v - 1; } else e = v; }
        const xa = (x + dir + n) % n, xb = (x - dir + n) % n, yn = ((y + 1) % n) * n;
        err[y * n + xa] += e * 0.4375; err[yn + xb] += e * 0.1875; err[yn + x] += e * 0.3125; err[yn + xa] += e * 0.0625;
      }
    }
  }
  for (let i = 0; i < n * n; i++) if (!on[i]) TT[i] = (K - 1 + r()) / K;
}
const PATS = {};
function patt(level, col, sp) {   // 면적의 level/16 을 col 점으로 덮는 무늬. sp = 암흑 표기용 성긴 점(4px 칸에 2px 점)
  level = clamp(Math.round(level), 0, 16); const key = level + col + (sp ? 'x' : ''); let p = PATS[key];
  if (!p) {
    const oc = document.createElement('canvas'); oc.width = oc.height = 256;
    const c = oc.getContext('2d'), im = c.createImageData(256, 256), rgb = RGB[col], t = level / 16, sh = sp ? 2 : 1;
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      if (sp && ((x & 3) > 1 || (y & 3) > 1)) continue;
      if (TT[((y >> sh) & 127) * 128 + ((x >> sh) & 127)] < t) { const i = (y * 256 + x) * 4; im.data[i] = rgb[0]; im.data[i + 1] = rgb[1]; im.data[i + 2] = rgb[2]; im.data[i + 3] = 255; }
    }
    c.putImageData(im, 0, 0); p = PATS[key] = xm.createPattern(oc, 'repeat');
  }
  return p;
}
function tone(V, x, y, w, h, d, col, dense) {   // 세계에 붙은 디더 면. 암흑 표기에서는 성긴 점으로 찍어 화면을 밝히지 않는다.
  if (d <= 0.02) return; const c = V.ctx, p = patt(d * 16, col || 's', V.C.m === 1 && !dense && (col || 's') !== 'k');
  if (p.setTransform) p.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(X(V, 0)) % 256, Math.round(Y(V, 0)) % 256]));
  c.fillStyle = p; c.fillRect(X(V, x), Y(V, y), w * V.k, h * V.k);
}
function hatch(V, x, y, w, h, gap, col, a) {
  const c = V.ctx; c.save(); c.beginPath(); box(V, x, y, w, h); c.clip(); c.beginPath();
  for (let t = -h; t < w; t += gap) ln(V, x + t, y + h, x + t + h, y);
  stroke(V, col, a, 1); c.restore();
}
function doorAngle(G) { const p = G - BY.door.g0; return p < 0.16 ? 0 : p < 0.3 ? lerp(0, 60, sm(seg(p, 0.16, 0.3))) : p < 0.36 ? lerp(60, 90, seg(p, 0.3, 0.36)) : 90; }
function headM(G) {   // 확대 배율 m: 초점 공정에서만 움직이고, 그 뒤로는 오늘의 배율
  const p = G - BY.focus.g0; if (p <= 0) return 1; if (p < 0.75) return Math.pow(20, p / 0.75);
  if (p < 1) return Math.exp(lerp(Math.log(20), Math.log(CALC.M), sm(seg(p, 0.75, 0.97)))); return CALC.M;
}
const headY = (m) => 380 - 200 * Math.log(m) / Math.log(20);
function trayRect(c) { return [c[0] - PWU / 2 - 11, c[1] - PHU / 2 - 11, PWU + 22, PHU + 22]; }
const ROOM = {
  far(V, F) {
    const c = V.ctx, C = V.C, a = C.a, G = V.G;
    c.beginPath(); ln(V, -900, 318, 1900, 318); ln(V, -900, 566, 1900, 566); ln(V, 0, -900, 0, 72); ln(V, 1000, -900, 1000, 566); stroke(V, C.dim, 0.3 * a);
    // 문: 왼쪽 가장자리의 검은 판
    const ang = doorAngle(G), dw = 86 * Math.cos(ang * Math.PI / 180);
    if (seen(V, 0, 72, 90, 500)) {
      if (C.m === 0 && ang < 89) { c.beginPath(); c.moveTo(X(V, 0), Y(V, 566)); c.lineTo(X(V, 0), Y(V, 640)); c.lineTo(X(V, dw * 2.2 + 10), Y(V, 640)); c.lineTo(X(V, dw * 1.1), Y(V, 566)); c.closePath(); fillc(V, PAL.s, 0.1); }
      c.beginPath(); box(V, 0, 72, Math.max(dw, 0.6), 488); fillc(V, PAL.k, 1); c.beginPath(); box(V, 0, 72, Math.max(dw, 0.6), 488); stroke(V, C.ln, 0.7 * a);
      if (ang > 20 && V.k > 3) { c.beginPath(); box(V, Math.max(dw, 0.6) - 0.2, 318, 2.6, 4); stroke(V, C.ln, a); }
    }
    // 벽의 데이터시트
    // 벽의 데이터시트. 다른 공정의 접사에서는 벽이 초점 밖이다: 글자는 물러나고 종이의 윤곽만 남는다.
    if (seen(V, 370, 30, 600, 140)) { const fa = locate(G).a.id === 'prep' ? 1 : 1 - seg(V.z, 14, 26); for (const s of Lw.sheets) drawSheet(V, s, ST.sheetOpen === s.n, a, fa); }
    // 공정표 축소판
    if (seen(V, 112, 212, 64, 96)) {
      const cur = locate(G).a.i; c.beginPath(); box(V, 112, 212, 64, 96); stroke(V, C.ln, 0.5 * a);
      for (let i = 0; i < SCN.length; i++) { c.beginPath(); ln(V, 118, 219 + i * 4.3, 118 + (i === cur ? 52 : 30 + (i * 7) % 18), 219 + i * 4.3); stroke(V, C.ln, (i === cur ? 1 : 0.35) * a, i === cur ? 1.6 : 1); }
      txt(V, '공정표', 112, 209, 5, { a: 0.6 * a, col: C.dim });
    }
    // 약병 선반, 등갓, 스위치
    if (seen(V, 420, 262, 300, 34)) {
      c.beginPath(); ln(V, 412, 294, 712, 294);
      for (let i = 0; i < 7; i++) { const bx = 424 + i * 40, bh = 20 + (i * 5) % 9; box(V, bx, 294 - bh, 14, bh); box(V, bx + 4, 294 - bh - 5, 6, 5); }
      stroke(V, C.ln, 0.5 * a);
      ['현상액', '정지액', '정착액'].forEach((t, i) => txt(V, t, 425 + i * 40, 304, 4.6, { a: 0.6 * a, col: C.dim }));
    }
    c.beginPath(); c.moveTo(X(V, 852), Y(V, 0)); c.lineTo(X(V, 838), Y(V, 16)); c.lineTo(X(V, 886), Y(V, 16)); c.lineTo(X(V, 872), Y(V, 0)); c.closePath();
    c.moveTo(X(V, 182), Y(V, 0)); c.lineTo(X(V, 172), Y(V, 13)); c.lineTo(X(V, 208), Y(V, 13)); c.lineTo(X(V, 198), Y(V, 0)); c.closePath(); stroke(V, C.ln, 0.6 * a);
    const sw = Lw.SW;
    if (seen(V, sw[0] - 8, sw[1] - 12, 16, 24)) {
      const pd = G - BY.door.g0, pl = G - BY.light.g0, up = pd < 0.56 ? 1 : pl < 0.28 ? 0 : 1, t = F.swT != null ? F.swT : up;
      c.beginPath(); box(V, sw[0] - 5, sw[1] - 8, 10, 16); stroke(V, C.ln, Math.max(a, 0.6 * C.f));
      const ex = sw[0] - 1.5, ey = sw[1] + lerp(4.6, -4.6, t), lw = V.k * 1.1;
      if (lw < 5) { c.beginPath(); ln(V, sw[0], sw[1], ex, ey); stroke(V, C.ln, 1, Math.max(1.5, lw)); }
      else {   // 접사: 레버는 윤곽과 연필 빗금으로만. 어둠 속에 밝은 면을 만들지 않는다.
        const dx = ex - sw[0], dy = ey - sw[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln * 0.55, ny = dx / Ln * 0.55;
        c.beginPath(); c.moveTo(X(V, sw[0] + nx), Y(V, sw[1] + ny)); c.lineTo(X(V, ex + nx), Y(V, ey + ny)); c.lineTo(X(V, ex - nx), Y(V, ey - ny)); c.lineTo(X(V, sw[0] - nx), Y(V, sw[1] - ny)); c.closePath();
        fillc(V, C.bg, 1); stroke(V, C.ln, 1, 1.5);
        c.beginPath(); for (let i = 1; i < 7; i++) { const q = i / 7; ln(V, sw[0] + dx * q + nx, sw[1] + dy * q + ny, sw[0] + dx * q - nx * 0.2, sw[1] + dy * q - ny * 0.2); } stroke(V, C.dim, 0.6, 1);
      }
      txt(V, '실내등', sw[0] - 5, sw[1] - 10.5, 3.2, { a: 0.7, col: C.dim });
    }
  },
  mid(V, F) {
    const c = V.ctx, C = V.C, a = C.a;
    c.beginPath(); box(V, 100, 330, 235, 230); box(V, 350, 330, 645, 230); stroke(V, C.ln, 0.4 * a);
    txt(V, '건식대', 104, 326, 5, { a: 0.55 * a, col: C.dim }); txt(V, '습식대', 354, 326, 5, { a: 0.55 * a, col: C.dim });
    // 이젤
    const e = Lw.DS; c.beginPath(); box(V, e[0] - PWU / 2 - 13, e[1] - PHU / 2 - 13, PWU + 26, PHU + 26); stroke(V, C.ln, 0.55 * a);
    // 트레이 셋과 수세조
    [['현상', Lw.DEV], ['정지', Lw.STOP], ['정착', Lw.FIX], ['수세', Lw.WASH]].forEach((t) => {
      const r = trayRect(t[1]); if (!seen(V, r[0], r[1], r[2], r[3])) return;
      c.beginPath(); box(V, r[0] + 4, r[1] + 4, r[2] - 8, r[3] - 8); stroke(V, C.ln, 0.4 * Math.max(a, 0.3 * C.f));
      txt(V, t[0], r[0] + 2, r[1] - 2.5, 5, { a: 0.7 * Math.max(a, 0.4 * C.f), col: C.dim });
    });
    dryRest(V, F);
    roomPaper(V, F);
  },
  near(V, F) {
    const c = V.ctx, C = V.C, a = C.a, G = V.G;
    // 트레이 테두리 (근경)
    [Lw.DEV, Lw.STOP, Lw.FIX, Lw.WASH].forEach((t) => { const r = trayRect(t); if (!seen(V, r[0], r[1], r[2], r[3])) return; c.beginPath(); box(V, r[0], r[1], r[2], r[3]); stroke(V, C.ln, Math.max(a, 0.42 * C.f), Math.max(1.5, V.k * 0.5)); });
    // 확대기 기둥과 머리
    const colx = Lw.DS[0] - PWU / 2 - 24;
    if (seen(V, colx - 4, -300, 8, 860)) {
      c.beginPath(); ln(V, colx - 2.5, -300, colx - 2.5, 548); ln(V, colx + 2.5, -300, colx + 2.5, 548);
      for (const m of [1, 2, 5, 10, 20]) ln(V, colx + 2.5, headY(m), colx + 8, headY(m));
      stroke(V, C.ln, 0.5 * Math.max(a, 0.4 * C.f));
      for (const m of [1, 2, 5, 10, 20]) txt(V, m + '×', colx + 9.5, headY(m) + 1.6, 4.4, { mono: 1, a: 0.6 * Math.max(a, 0.5 * C.f), col: C.dim });
      txt(V, '로그 눈금 · 설명용 배율', colx + 9.5, headY(20) - 7, 4, { a: 0.6 * Math.max(a, 0.5 * C.f), col: C.dim });
    }
    const hy = headY(headM(G));
    if (seen(V, colx - 6, hy - 22, PWU / 2 + 60, 50)) {
      c.beginPath(); box(V, colx - 6, hy - 8, Lw.DS[0] - colx + 26, 16); box(V, Lw.DS[0] - 15, hy - 22, 30, 14); box(V, Lw.DS[0] - 7, hy + 8, 14, 9); stroke(V, C.ln, 0.6 * Math.max(a, 0.45 * C.f), 1.5);
    }
    // 건조 줄
    if (seen(V, 350, Lw.LINE - 4, 640, 8)) { const tl = F.still ? 0 : clamp(F.v / 3000, -1, 1) * 6 * Math.PI / 180; c.beginPath(); c.moveTo(X(V, 350), Y(V, Lw.LINE)); c.lineTo(X(V, 992), Y(V, Lw.LINE + Math.tan(tl) * 20)); stroke(V, C.ln, 0.5 * Math.max(a, 0.3 * C.f)); }
  }
};
function drawSheet(V, s, taken, a, fa) {
  const c = V.ctx, C = V.C, cx = X(V, s.x + s.w / 2), cy = Y(V, s.y + s.h / 2), k = V.k;
  if (cx < -s.w * k || cx > V.W + s.w * k || cy < -s.h * k || cy > V.H + s.h * k) return;
  c.save(); c.translate(cx, cy); c.rotate(s.rot);
  const w = s.w * k, h = s.h * k;
  if (taken) { c.setLineDash([3, 3]); c.strokeStyle = C.dim; c.globalAlpha = 0.5 * a; c.strokeRect(-w / 2, -h / 2, w, h); c.restore(); return; }
  c.fillStyle = C.bg; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = C.ln; c.globalAlpha = 0.75 * a; c.lineWidth = 1; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = C.ln; c.beginPath(); c.arc(0, -h / 2 + 1.6 * k, Math.max(1, 0.7 * k), 0, 6.3); c.fill();
  if (fa == null || fa > 0.02) sheetFace(c, SHEET[s.n], w, h, k, C, a * (fa == null ? 1 : fa));
  c.restore();
}
function sheetFace(c, d, w, h, k, C, a) {   // 시트 한 장의 면: 큰 번호, 문서명, 발행 기관, 발행일, 열람일
  const u = w / 24;
  if (u * 9 >= 5) { c.globalAlpha = 0.9 * a; c.fillStyle = C.ln; c.font = '500 ' + (u * 9).toFixed(1) + 'px ' + MONO; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(pad2(d.n), -w / 2 + u * 2, -h / 2 + u * 11.5); }
  if (u * 1.7 >= 6) {
    c.font = '600 ' + (u * 1.7).toFixed(1) + 'px ' + SERIF; c.globalAlpha = a;
    const words = d.t.split(' '); let line = '', y = -h / 2 + u * 15.4;
    for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > w - u * 4 && line) { c.fillText(line, -w / 2 + u * 2, y); y += u * 2.2; line = wd; } else line = t; }
    c.fillText(line, -w / 2 + u * 2, y);
    c.font = '300 ' + (u * 1.3).toFixed(1) + 'px ' + SERIF; c.fillStyle = C.dim;
    c.fillText(d.pub, -w / 2 + u * 2, h / 2 - u * 7.2); c.fillText(d.g + '등급', w / 2 - u * 6, -h / 2 + u * 4);
    c.font = '400 ' + (u * 1.15).toFixed(1) + 'px ' + MONO;
    c.fillText('발행 ' + d.date, -w / 2 + u * 2, h / 2 - u * 4.6); c.fillText('열람 ' + DAY, -w / 2 + u * 2, h / 2 - u * 2.4);
  } else if (u * 9 >= 5) { c.globalAlpha = 0.4 * a; c.fillStyle = C.dim; for (let i = 0; i < 4; i++) c.fillRect(-w / 2 + u * 2, -h / 2 + u * (15 + i * 3.4), w - u * (5 + (i * 3) % 6), Math.max(1, u * 0.6)); }
  c.globalAlpha = 1;
}
