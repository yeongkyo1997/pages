// ── 동작 줄이기·낮은 가로 화면: 핀을 풀고 완성 상태(p=1) 정지 그림과 다섯 컷 ──
const CUTS = ['S-01', 'S-02', 'S-04', 'S-05', 'S-07', 'S-10', 'S-11', 'S-12', 'S-14', 'S-15', 'S-16', 'T-1', 'T-2', 'T-3'];
function drawStill(sc, cv, p, w, h) {
  const d = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const ctx = cv.getContext('2d');
  const saved = { pL: { ...sc.pL }, thv: { ...sc.thv }, pMax: sc.pMax, sTop: sc.sTop, hs: sc.hs };
  sc.pL = { far: p, mid: p, near: p }; sc.pMax = Math.max(sc.pMax, p);
  for (const t of sc.th) sc.thv[t.id] = p >= t.p ? 1 : 0;
  ctx.fillStyle = PAL.soot; ctx.fillRect(0, 0, cv.width, cv.height);
  E.stillWH = [w, h];   // 카메라를 스스로 짜는 장면이 정지 그림의 화면비를 읽는다
  const cam = camFor(sc, p), R = { x: 0, y: 0, w, h }, k = cam.s * Math.min(w, h);
  const ox = w / 2 - cam.x * k, oy = h / 2 - cam.y * k;
  for (const L of LAY) {
    if (!sc.def[L]) continue;
    const g = {
      c: ctx, L, p, k, s: cam.s, fx: cam.x, fy: cam.y, px: 1 / k, R, ox, oy, d, W: w, H: h, sc, st: sc.st,
      x0: -ox / k, y0: -oy / k, x1: (w - ox) / k, y1: (h - oy) / k, vel: 0, q: 0.5, mob: E.mob, t: 0, sh: 0, still: true,
      th: (id) => sc.thv[id] || 0,
      world() { ctx.setTransform(d * k, 0, 0, d * k, d * ox, d * oy); },
      screen() { ctx.setTransform(d, 0, 0, d, 0, 0); },
      toS(x, y) { return [ox + x * k, oy + y * k]; }
    };
    ctx.save(); g.world();
    try { sc.def[L](g, p, sc); } catch (e) { console.error('still', sc.id, e); }
    ctx.restore();
  }
  E.stillWH = null;
  Object.assign(sc, { pL: saved.pL, thv: saved.thv, pMax: saved.pMax, sTop: saved.sTop, hs: saved.hs });
}
function renderStatics() { for (const sc of E.list) if (sc.kind !== 'end') renderStatic(sc); }
// 동작 줄임: 손잡이를 움직이면 그 잔의 정지 그림과 다섯 컷을 다시 그린다(한 잔에 1초 네 번까지)
function rmDirty() {
  for (const sc of E.list) {
    if (sc.kind === 'end' || !sc.st || !sc.st.dirty || (sc.rmT && E.t - sc.rmT < 0.25)) continue;
    sc.st.dirty = false; sc.rmT = E.t;
    if (sc.def.update) { try { sc.def.update(sc, 1); } catch (e) { console.error('rm', sc.id, e); } }
    renderStatic(sc);
  }
}
function renderStatic(sc) {
  let box = $('.statics', sc.el);
  if (!box) { box = el('div', 'statics'); const st = sc.stage; st.insertBefore(box, $('.lay', st)); }
  const W = Math.min(E.W * 0.94, 1100), H = Math.round(W * (E.mob ? 0.9 : 0.56));
  box.innerHTML = '';
  const fig = el('figure', 'stillf'); fig.style.margin = '0';
  const cv = el('canvas', 'still'); cv.setAttribute('role', 'img');
  const last = sc.row.alt ? sc.row.alt[sc.row.alt.length - 1] : '';
  cv.setAttribute('aria-label', `${sc.id} ${sc.row.name || ''} 완성 상태: ${last}`);
  fig.appendChild(cv); box.appendChild(fig);
  drawStill(sc, cv, 1, W, H);
  if (CUTS.includes(sc.id)) {
    const strip = el('div', 'cuts'); strip.setAttribute('aria-label', sc.id + ' 경과 다섯 컷');
    const ps = sc.def.cuts || [0, 0.25, 0.5, 0.75, 1];
    const cw = Math.max(140, Math.floor(W / ps.length) - 6), ch = Math.round(cw * 0.75);
    ps.forEach((p, i) => {
      const f = el('figure'); const c = el('canvas'); c.setAttribute('role', 'img');
      const alt = sc.def.altAt ? sc.def.altAt(sc, p) : (sc.row.alt ? sc.row.alt[Math.min(sc.row.alt.length - 1, Math.round(p * (sc.row.alt.length - 1)))] : '');
      c.setAttribute('aria-label', `p=${p}: ${alt}`);
      f.appendChild(c); f.appendChild(el('figcaption', '', sc.def.cutCap ? sc.def.cutCap(i, p) : `p = ${p}`));
      strip.appendChild(f); drawStill(sc, c, p, cw, ch);
    });
    box.appendChild(strip);
  }
  if (sc.def.statics) sc.def.statics(sc, box);
}
