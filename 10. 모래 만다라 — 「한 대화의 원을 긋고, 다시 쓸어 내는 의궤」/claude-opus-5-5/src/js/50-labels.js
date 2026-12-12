// 대상 곁의 DOM 라벨. 크기는 잴 때(너비가 바뀔 때, 글꼴이 준비된 뒤) 한꺼번에 읽어 둔다.
const LB = { i: -1, shown: new Set() };
function measureLabels() {
  for (const p of PL) {
    p.lsz = {};
    for (const k in p.labelEls) { const e = p.labelEls[k]; p.lsz[k] = [e.offsetWidth, e.offsetHeight]; }
  }
}
function lblBegin(i) {
  if (LB.i !== i) {
    if (LB.i >= 0) hideAll(LB.i);
    LB.i = i;
  }
  LB.shown.clear();
}
function hideAll(i) {
  const p = PL[i];
  if (!p) return;
  for (const k in p.labelEls) setOn(p.labelEls[k], false);
  for (const k in p.hotEls) setOn(p.hotEls[k], false);
}
function setOn(e, on) {
  if (e._on === on) return;
  e._on = on;
  e.classList.toggle('on', on);
}
function setXY(e, x, y) {
  x = Math.round(x); y = Math.round(y);
  if (e._x === x && e._y === y) return;
  e._x = x; e._y = y;
  e.style.transform = `translate3d(${x}px,${y}px,0)`;
}
// (X,Y) 기준점, ax/ay 0-1 기준점의 라벨 안 위치. 화면 안으로 끌어들인다.
function lblAt(key, X, Y, ax = 0, ay = 0.5) {
  const p = PL[LB.i];
  const e = p && p.labelEls[key];
  if (!e) return null;
  const sz = (p.lsz && p.lsz[key]) || [160, 28];
  let x = X - ax * sz[0], y = Y - ay * sz[1];
  const top = E.shelfH + 6;
  x = clamp(x, 8, Math.max(8, E.vw - 8 - sz[0]));
  y = clamp(y, top, Math.max(top, E.vh - 8 - sz[1]));
  setXY(e, x, y);
  setOn(e, true);
  LB.shown.add(key);
  return [x, y, sz[0], sz[1]];
}
// 대상 쪽에서 안쪽으로: 화면 오른쪽 절반이면 왼쪽으로 편다.
function lblNear(key, X, Y, gap = 10) {
  const right = X > E.vw * 0.55;
  return lblAt(key, right ? X - gap : X + gap, Y, right ? 1 : 0, 0.5);
}
// 여러 라벨을 한 줄기로 쌓는다. 데스크톱은 오른쪽 위, 휴대 기기는 원 아래.
function lblStack(keys, opt = {}) {
  const p = PL[LB.i];
  if (!p) return;
  let x, y, ax, fit = false;
  if (E.mobile) {
    x = 10; ax = 0; y = opt.y ?? Math.min(E.vh * 0.62, E.ay + E.D1 / 2 + 10);
    // 거대한 척수가 서 있는 동안은 그 아래에서 시작하고, 화면에 들지 않는 라벨은 척수가 물러난 뒤에 낸다
    if (bigBusy(p.key, p.p ?? 0)) { y = Math.max(y, bigPos(bigSize(), 0).y + 14); fit = true; }
  } else { x = opt.left ? Math.max(16, E.vw * 0.03) : E.vw - Math.max(16, E.vw * 0.03); ax = opt.left ? 0 : 1; y = opt.y ?? E.shelfH + 16; }
  for (const k of keys) {
    if (!k) continue;
    const sz = (p.lsz && p.lsz[k]) || [160, 28];
    if (fit && y + sz[1] > E.vh - 8) break;
    lblAt(k, x, y, ax, 0);
    y += sz[1] + 6;
  }
  return y;
}
function hotAt(key, X, Y, on = true) {
  const p = PL[LB.i];
  const e = p && p.hotEls[key];
  if (!e) return;
  if (!on || X < -40 || Y < E.shelfH - 10 || X > E.vw + 40 || Y > E.vh + 40) { setOn(e, false); return; }
  setXY(e, clamp(X, 24, E.vw - 24), clamp(Y, E.shelfH + 24, E.vh - 24));
  setOn(e, true);
  LB.shown.add('#' + key);
}
function lblEnd() {
  const p = PL[LB.i];
  if (!p) return;
  for (const k in p.labelEls) if (!LB.shown.has(k)) setOn(p.labelEls[k], false);
  for (const k in p.hotEls) if (!LB.shown.has('#' + k)) setOn(p.hotEls[k], false);
}

// 살아 있는 수치: 바뀔 때만 쓴다(쓰기는 프레임 끝에).
const LIVE = {}, LIVEQ = {}, liveEls = {};
function setLive(key, val) {
  const v = String(val);
  if (LIVE[key] === v) return;
  LIVE[key] = v;
  LIVEQ[key] = v;
}
function flushLive() {
  for (const k in LIVEQ) {
    if (!liveEls[k]) liveEls[k] = Array.from(document.querySelectorAll(`[data-live="${k}"]`));
    for (const e of liveEls[k]) e.textContent = LIVEQ[k];
    delete LIVEQ[k];
  }
}
