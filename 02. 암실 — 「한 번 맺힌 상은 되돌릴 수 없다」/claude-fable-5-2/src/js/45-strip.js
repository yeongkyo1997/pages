// 상단 밀착 인화지 띠: 프레임 12칸은 독자의 손이 남긴 것으로 찍힌다. 손 조작 도우미도 여기 둔다.
const FR = { seen: new Array(13).fill(false), key: new Array(13).fill(null), cv: [], li: [], tx: null, cur: 0 };
const framesDone = () => FR.seen.filter(Boolean).length;
function stripInit() { FR.li = $$('#strip li'); FR.cv = FR.li.map((l) => $('canvas', l)); }
function stripUpdate(F, lc) {
  const ps = GL[1] - BY.stripfix.g0, e = ps <= 0 ? 0 : ps >= 1 ? 1 : sm(seg(ps, 0.06, 0.9));
  const bite = TH(BY.stripfix, 'clip', ps >= 0.93, 4);
  const tx = (-101 * (1 - e) + (1 - bite) * (ps >= 0.93 ? 0.6 : 0)).toFixed(2);
  if (tx !== FR.tx) { FR.tx = tx; $('#strip').style.transform = 'translate3d(' + tx + '%,0,0)'; }
  DATA.frames.forEach((id, i) => { const f = i + 1; if (!FR.seen[f] && GL[1] >= BY[id].g0 + 0.03) { FR.seen[f] = true; dynDirty = true; } if (FR.seen[f]) paintFrame(f); });
  let cur = 0; for (let i = 0; i <= lc.a.i; i++) if (SCN[i].r.fr) cur = SCN[i].r.fr;
  if (cur !== FR.cur) { FR.cur = cur; FR.li.forEach((l, i) => { l.classList.toggle('cur', i + 1 === cur); l.classList.toggle('prv', i + 1 === cur - 1); }); }
}
function paintFrame(f) {
  const sp = spotTally(); let key, lab;
  const side = ['왼쪽', '오른쪽', '위쪽', '아래쪽'][ST.stainSide] || '';
  switch (f) {
    case 1: key = ST.sheets.join(); lab = ST.sheets.length ? '벽에서 시트 ' + ST.sheets.length + '장을 내려 봄' : '시트를 내리지 않고 지나감'; break;
    case 2: key = ST.cuts.join() + ST.dust; lab = '캐리어 창에서 컷 ' + ST.cuts.length + '개를 봄, 먼지 ' + ST.dust + '점이 남음'; break;
    case 3: key = ST.loupe.join(); lab = ST.loupe.length ? '루페로 컷 ' + ST.loupe.length + '개를 들여다봄' : '루페를 대지 않고 지나감'; break;
    case 4: key = ST.eps.toFixed(2); lab = '초점 오차 ' + ST.eps.toFixed(2) + ' 을 남김'; break;
    case 5: key = ST.masks.map((m) => (m ? 1 : 0)).join(''); { const n = ST.masks.filter(Boolean).length; lab = n ? '노광 버퍼, 손이 지나간 구간 ' + n + '곳' : '노광 버퍼, 손대지 않아 고르게 받음'; } break;
    case 6: key = ST.agit + '|' + ST.stain.toFixed(2); lab = '트레이를 ' + ST.agit + '번 흔듦, ' + (ST.stain > 0.05 ? side + '에 줄얼룩' : '줄얼룩 없음'); break;
    case 7: key = ST.steps.join(); lab = ST.steps.length ? '시험 띠에서 처음 고른 단은 ' + (ST.steps[0] + 1) + '번째, 마지막은 ' + (ST.steps[ST.steps.length - 1] + 1) + '번째' : '시험 띠의 단을 고르지 않음'; break;
    case 8: key = String(ST.butted); lab = ST.butted ? '단 ' + DATA.compare.length + '개를 맞댐, 가장 큰 어긋남 ' + CMP.max.toFixed(2) : '두 띠를 맞대지 않고 지나감'; break;
    case 9: key = ST.fix.join() + (ST.acc ? ST.acc.t : ''); { const b = ST.fix.filter((s) => s === 3).length; lab = ST.acc ? '정착 ' + ST.acc.t + '초에 불을 켬, ' + b + '줄이 탐' : '노출 사고 없음'; } break;
    case 10: key = String(ST.water); lab = '물을 ' + ST.water + '번 갊'; break;
    case 11: key = ST.unrolled.join(); lab = '말린 인화지 ' + ST.unrolled.length + '장을 펴 봄'; break;
    default: key = sp.join(); lab = '점 ' + sp[0] + '개를 메우고 ' + sp[1] + '개는 과했고 ' + sp[2] + '개를 남김';
  }
  if (FR.key[f] === key) return; FR.key[f] = key;
  const cv = FR.cv[f - 1], c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  cv.setAttribute('aria-label', '프레임 ' + pad2(f) + ': ' + lab);
  c.fillStyle = PAL.k; c.fillRect(0, 0, 64, 42); c.fillStyle = PAL.s; c.strokeStyle = PAL.s; c.lineWidth = 1;
  const dot = (x, y, w, h) => c.fillRect(x | 0, y | 0, w || 1, h || 1);
  if (f === 1) Lw.sheets.forEach((s, i) => { const x = 4 + (i % 9) * 6.4, y = 6 + ((i / 9) | 0) * 12; if (ST.sheets.indexOf(s.n) >= 0) dot(x, y, 4, 6); else dot(x + 1, y + 2); });
  else if (f === 2) { for (let i = 0; i < 6; i++) { c.strokeRect(3.5 + i * 10, 12.5, 8, 12); if (ST.cuts.indexOf(i) >= 0) dot(5 + i * 10, 14, 5, 9); } for (let i = 0; i < ST.dust; i++) dot(4 + i * 5, 34, 2, 2); }
  else if (f === 3) for (let i = 0; i < 16; i++) { const x = 12 + (i % 4) * 11, y = 3 + ((i / 4) | 0) * 9.5; c.strokeRect(x + 0.5, y + 0.5, 8, 6); if (ST.loupe.indexOf(i) >= 0) dot(x + 2, y + 2, 5, 3); }
  else if (f === 4) { c.beginPath(); c.arc(32, 21, 1.5 + 17 * Math.abs(ST.eps), 0, 6.3); c.stroke(); dot(32, 21); }
  else if (f === 5) { for (let y = 0; y < 42; y++) for (let x = 0; x < 40; x++) if (PP.E[Math.min(EH - 1, (y + 4) * 4) * EW + x * 4] * 0.5 > TT[(y & 127) * 128 + (x & 127)]) dot(12 + x, y); }
  else if (f === 6) { for (let i = 0; i < Math.min(ST.agit, 28); i++) dot(4 + i * 2, 36, 1, 4); if (ST.stain > 0.05) for (let i = 0; i < 6; i++) { const h = ST.stainSide < 2; dot(h ? (ST.stainSide === 0 ? 6 + i * 3 : 40 + i * 3) : 8, h ? 4 : (ST.stainSide === 2 ? 4 + i * 2 : 22 + i * 2), h ? 1 : 48, h ? 28 : 1); } else c.strokeRect(8.5, 4.5, 47, 27); }
  else if (f === 7) for (let i = 0; i < 5; i++) { c.strokeRect(5.5 + i * 11, 10.5, 9, 20); if (ST.steps.indexOf(i) >= 0) for (let y = 0; y < 18; y++) for (let x = 0; x < 7; x++) if (TT[y * 128 + x + i * 9] < 0.2 + i * 0.17) dot(7 + i * 11 + x, 12 + y); if (ST.steps[0] === i) dot(6 + i * 11, 6, 8, 2); if (ST.steps[ST.steps.length - 1] === i) dot(6 + i * 11, 33, 8, 2); }
  else if (f === 8) DATA.compare.forEach((q, i) => { const x = 3 + i * 2.2; dot(x, 8, 1, 10); dot(x, ST.butted ? 18 : 24, 1, 10); if (ST.butted && CMP.d[i] > 0) dot(x, 30 + 0, 1, Math.min(10, 1 + CMP.diff[i] * 3)); });
  else if (f === 9) ST.fix.forEach((s, i) => { if (s === 3) dot(6, 5 + i * 7, 52, 5); else dot(6, 7 + i * 7, s === 2 ? 40 : 14, 1); });
  else if (f === 10) for (let i = 0; i < ST.water; i++) { c.beginPath(); c.arc(9 + i * 9, 21, 3, 0, 6.3); c.stroke(); }
  else if (f === 11) for (let i = 0; i < 5; i++) { if (ST.unrolled.indexOf(i) >= 0) c.strokeRect(4.5 + i * 12, 6.5, 9, 28); else { c.beginPath(); c.arc(9 + i * 12, 12, 4, 0, 6.3); c.stroke(); } }
  else (ST.spots || []).forEach((s, i) => { const x = 6 + (i % 6) * 9, y = 10 + ((i / 6) | 0) * 14; if (s.st === 1) dot(x, y, 3, 3); else if (s.st === 2) dot(x - 1, y - 1, 5, 5); else { c.beginPath(); c.arc(x + 1, y + 1, 3, 0, 6.3); c.stroke(); } });
}
// ── 손 조작 도우미 (Pointer Events 한 갈래)
let LF = null;   // 마지막으로 그린 프레임(손 위치를 세계 좌표로 바꿀 때 쓴다)
function btn(host, label, fn, attrs) { const b = el('button', Object.assign({ type: 'button' }, attrs || {}), label); b.addEventListener('click', (e) => { fn(e, b); touch(); }); host.appendChild(b); return b; }
function slider(host, label, o) {
  const e = el('div', { role: 'slider', tabindex: '0', 'aria-label': label, 'aria-valuemin': o.min, 'aria-valuemax': o.max });
  host.appendChild(e);
  const sync = () => { const v = o.get(); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', o.fmt(v)); e.innerHTML = '← ' + label + ' <span class="mono">' + o.fmt(v) + '</span> →'; };
  e.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); o.set(clamp(o.get() + (ev.key === 'ArrowLeft' ? -o.step : o.step), o.min, o.max)); sync(); touch(); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && o.enter) { ev.preventDefault(); o.enter(); sync(); touch(); }
  });
  let x0 = null, v0 = 0;
  e.addEventListener('pointerdown', (ev) => { x0 = ev.clientX; v0 = o.get(); try { e.setPointerCapture(ev.pointerId); } catch (_) {} });
  e.addEventListener('pointermove', (ev) => { if (x0 == null) return; const v = v0 + (ev.clientX - x0) / (o.px || 180) * (o.max - o.min); o.set(clamp(o.step >= 1 ? Math.round(v) : v, o.min, o.max)); sync(); touch(); });
  const up = () => { x0 = null; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  sync(); return { el: e, sync };
}
// 무대 위의 손: 세계 좌표(중경)로 바꿔 넘긴다
function stageHand(s, h) {
  const hit = s.hit; if (!hit) return;
  const conv = (ev) => { const r = hit.getBoundingClientRect(); const V = LF && LF.V ? LF.V[h.L == null ? 1 : h.L] : null; const x = ev.clientX, y = ev.clientY - (s.pin ? r.top : 0); return { x, y, wx: V ? V.cx + (x - V.ox) / V.k : 0, wy: V ? V.cy + (y - V.oy) / V.k : 0, ev }; };
  let down = false, sx = 0, sy = 0;
  hit.addEventListener('pointerdown', (ev) => { down = true; sx = ev.clientX; sy = ev.clientY; if (h.down) h.down(conv(ev)); wake(); });
  hit.addEventListener('pointermove', (ev) => { if (h.move) h.move(conv(ev), down); wake(400); });
  hit.addEventListener('pointerup', (ev) => { if (down && h.tap && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 9) { h.tap(conv(ev)); touch(); } down = false; if (h.up) h.up(conv(ev)); });
  hit.addEventListener('pointercancel', () => { down = false; if (h.up) h.up(null); });
  hit.addEventListener('pointerleave', () => { if (h.leave) h.leave(); });
}
