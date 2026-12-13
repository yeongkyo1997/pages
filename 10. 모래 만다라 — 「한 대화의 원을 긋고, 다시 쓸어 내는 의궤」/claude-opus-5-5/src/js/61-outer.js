// 첫째 겹 · 바깥 테: 긁어 내리기(동), 명문(남), 전례(서), 두 가닥 먹줄(북).
// 바깥 테는 안쪽 0.78-0.90이 작업 바닥, 바깥 0.90-1.00이 명문의 띠다.

// 문지르기: 가로 속도의 부호가 바뀐 때를 0.5초 창에 모은다.
function mkRub() { return { lastX: null, sign: 0, changes: [], down: false, acc: 0, lastKey: '' }; }
function rubMove(R, X, now) {
  if (R.lastX !== null) {
    const dx = X - R.lastX;
    if (Math.abs(dx) > 1.5) {
      const sg = dx > 0 ? 1 : -1;
      if (R.sign && sg !== R.sign) R.changes.push(now);
      R.sign = sg;
    }
  }
  R.lastX = X;
}
function rubKey(R, key, now) {
  if (R.lastKey && R.lastKey !== key) R.changes.push(now);
  R.lastKey = key;
}
// 진동수(Hz): 부호 바뀜 두 번이 한 번 오감
function rubFreq(R, now) {
  const c = R.changes;
  while (c.length && now - c[0] > 0.5) c.shift();
  return c.length / 0.5 / 2;
}

// ── 첫째 의식: 바깥 테 동문 「모래를 긁어 내리다」 ─────────────
RIT.r1 = {
  th: [[0.25, 4], [0.5, 6]],
  close: [1],
  rub: mkRub(),
  rnd: mulberry32(101),
  init() {
    F.r1 = doorFloor('E', 0.785, 0.895, 0.36, cellW * 0.5);
    const fl = F.r1;
    const t = fl.cellWorld(fl.w >> 1, 0);
    this.tip = [t[0] - fl.ch * 0.9, t[1]];
    this.pivot = doorUV('E', 0, 0.842);
    this.kf = [
      [0, 1, 0, 0, 90], [0.22, 1.12, 0.1, 0, 90], [0.5, L2, 0.84, 0, 90],
      [0.75, L3, this.tip[0], this.tip[1], 90], [1, { px: 0.7, w: fl.cw }, this.tip[0], this.tip[1], 90],
    ];
  },
  step(dt) {
    const fl = F.r1;
    const f = rubFreq(this.rub, S.t);
    if (f > 0.4) {
      this.acc = (this.acc || 0) + f * 1.5 * dt * 60;
      let n = Math.min(40, Math.floor(this.acc));
      this.acc -= n;
      while (n-- > 0) {
        const i = (fl.w >> 1) + Math.round((this.rnd() - 0.5) * 2.2);
        if (fl.mat[i]) { const o = takeGrain(S.sel); if (o) removeDrop(o, 'spill'); continue; }
        const o = takeGrain(S.sel);
        if (!o) break;
        fl.put(i, 0, S.sel, o, 1);
      }
    } else this.acc = 0;
    if (fl.act.length) { stepFall(fl, this.rnd); stepFall(fl, this.rnd); }
    setLive('drop0', fmt(fl.reader));
  },
  busy() { return F.r1 && F.r1.act.length > 0; },
  arcs(ctx, cam, t113, t81) {
    const [px, py] = this.pivot;
    const st = Math.PI - cam.rot + Math.PI / 2; // 화면 위쪽에서 시작
    const w = wpx(cam, 1.4);
    if (t113 > 0) {
      const a1 = (113 * DEG) * t113;
      arc(ctx, px, py, 0.042, st, st + a1, w, 1);
      for (let d = 0; d <= 113 * t113; d += 30) {
        const a = st + d * DEG;
        ln(ctx, px + Math.cos(a) * 0.036, py + Math.sin(a) * 0.036, px + Math.cos(a) * 0.048, py + Math.sin(a) * 0.048, w, 1);
      }
      if (t113 >= 1) { const a = st + a1; dot(ctx, px + Math.cos(a) * 0.042, py + Math.sin(a) * 0.042, wpx(cam, 2.4), 1); }
      ln(ctx, px, py, px + Math.cos(st + a1) * 0.042, py + Math.sin(st + a1) * 0.042, w * 0.7, 0.6);
    }
    if (t81 > 0) arc(ctx, px, py, 0.027, st, st + 81 * DEG * t81, w * 0.8, 1, [wpx(cam, 3), wpx(cam, 2)]);
    dot(ctx, px, py, wpx(cam, 1.8), 1);
  },
  baseline(ctx, cam, t) {
    if (t <= 0) return;
    const fl = F.r1;
    const a = fl.cellWorld(0, fl.h - 1), b = fl.cellWorld(fl.w - 1, fl.h - 1);
    const ex = [fl.v[0] * fl.ch * 0.6, fl.v[1] * fl.ch * 0.6];
    ln(ctx, a[0] + ex[0], a[1] + ex[1], lerp(a[0], b[0], t) + ex[0], lerp(a[1], b[1], t) + ex[1], wpx(cam, 1.2), 1);
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 0, 'E', clamp((p - 0.12) / 0.3));
    applyCam(ctx, cam, base);
    this.baseline(ctx, cam, clamp((p - 0.4) / 0.1));
    drawFloor(ctx, cam, base, F.r1);
    applyCam(ctx, cam, base);
    this.arcs(ctx, cam, clamp((p - 0.25) / 0.25), clamp((p - 0.5) / 0.1));
    bigNum(ctx, base, 'r1', 0.5, p, '113', '일', 'd');
  },
  res(ctx, cam, base, when, sand) {
    if (sand) drawFloor(ctx, cam, base, F.r1);
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 0, 'E', 1);
    applyCam(ctx, cam, base);
    this.baseline(ctx, cam, 1);
    this.arcs(ctx, cam, 1, 1);
  },
  near(ctx, cam, base, p) {
    const [x, y] = this.tip;
    const ang = scrAng(cam, 0) - Math.PI / 2;
    toolAt(ctx, cam, base, x, y, ang, 0.09, (c, s) => toolFunnel(c, s), p > 0.7 ? 1 : 1.6);
    if (p > 0.62 && (F.r1.reader > 0 || rubFreq(this.rub, S.t) > 0.4)) {
      const [X, Y] = w2s(cam, x + F.r1.ch * 0.4, y);
      applyScreen(ctx, base);
      drawGrain(ctx, X, Y, F.r1.cw * cam.s * 1.02, S.sel, 77);
    }
  },
  labels(p, cam) {
    if (p >= 0.3) { const [X, Y] = w2s(cam, this.pivot[0] - 0.05, this.pivot[1]); lblNear('arc', X, Y); }
    const keys = [];
    if (p >= 0.5) keys.push('k2', 'since');
    keys.push('drop');
    if (p < 0.98) keys.push('how');
    lblStack(keys, { y: E.mobile ? undefined : E.shelfH + 16 });
  },
  input: {
    down(e) { RIT.r1.rub.down = true; RIT.r1.rub.lastX = e.clientX; },
    move(e) { if (RIT.r1.rub.down) rubMove(RIT.r1.rub, e.clientX, S.t); },
    up() { RIT.r1.rub.down = false; RIT.r1.rub.lastX = null; },
    key(e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { rubKey(RIT.r1.rub, e.key, S.t); e.preventDefault(); return true; } return false; },
  },
  aria(p) { return `바깥 테 동문. 둘레 먹줄 ${p >= 0.5 ? 2 : 1}가닥, 날의 호 113°. 떨어진 사프란 알 ${fmt(F.r1 ? F.r1.reader : 0)}.`; },
};

// ── 둘째 의식: 바깥 테 남문 「명문의 테」 ─────────────────────
const SEG = (k) => (123.75 - (k - 1) * 22.5) * DEG;
RIT.r2 = {
  th: [],
  close: [0.0625],
  open: 0,
  init() {
    this.th = [];
    for (let k = 1; k <= 16; k++) this.th.push([k / 16, [6, 7, 9, 11].includes(k) ? 4 : 0]);
    this.th.push([0.5625, 8]);
    const sp = (k, r) => [Math.cos(SEG(k)) * r, Math.sin(SEG(k)) * r];
    const s1 = sp(1, 0.967), s25 = [Math.cos(SEG(2.5)) * 0.95, Math.sin(SEG(2.5)) * 0.95], s8 = sp(8, 0.95);
    this.kf = [
      [0, 1, 0, 0, 0], [0.035, L2, s1[0], s1[1], 0], [0.0625, 'G', s1[0], s1[1], 0], [0.085, 'G', s1[0], s1[1], 0],
      [0.13, L2, ...sp(2, 0.95), 0], [0.25, L2, s25[0], s25[1], 0], [0.5, L2, s8[0], s8[1], 0],
      [0.75, 1, 0, 0, 0], [1, L0, -0.9, -0.85, 0],
    ];
    // 전거 번호마다 한 줄: 그 번호를 처음 단 구획에서 서고로
    const seen = new Map();
    for (const it of DATA.items) for (const c of it.cite) if (!seen.has(c)) seen.set(c, it.no);
    this.lines = Array.from(seen.entries());
  },
  seg(ctx, cam, base, k, t) {
    const it = DATA.items[k - 1];
    const th = SEG(k);
    const drop = (1 - springX(landT('r2:' + k / 16))) * 0.012;
    applyCam(ctx, cam, base);
    const w = wpx(cam, 1);
    const a0 = th - 11.25 * DEG, a1 = th + 11.25 * DEG;
    ln(ctx, Math.cos(a0) * 0.9, Math.sin(a0) * 0.9, Math.cos(a0) * 1, Math.sin(a0) * 1, w, 0.6);
    arc(ctx, 0, 0, 0.9, a0, a1, w, 0.35);
    // 귀의 네모 낙관과 전거 번호
    const sx = Math.cos(a0 + 1.6 * DEG) * 0.985, sy = Math.sin(a0 + 1.6 * DEG) * 0.985;
    applyCam(ctx, cam, base);
    seal(ctx, sx, sy, 0.012, 'sq');
    if (cam.s * 0.03 >= 3.5) {
      arcText(ctx, cam, base, it.name, 0.967 + drop, th + 1.5 * DEG, 0.03, 1, true, true);
      arcText(ctx, cam, base, it.short, 0.925 + drop, th + 1.5 * DEG, 0.027, 1, true);
      arcText(ctx, cam, base, it.cite.join('·'), 0.985, a0 + 4.2 * DEG, 0.011, 1);
    } else {
      applyCam(ctx, cam, base);
      arc(ctx, 0, 0, 0.967, th - 7 * DEG, th + 9 * DEG, wpx(cam, 1.6), 1);
      arc(ctx, 0, 0, 0.925, th - 5 * DEG, th + 7 * DEG, wpx(cam, 1.2), 1);
    }
    applyCam(ctx, cam, base);
    // 둘째 척수들
    if (k === 8) for (let q = 0; q < 3; q++) { const a = th - 6 * DEG + q * 2.2 * DEG; const r = 0.908; const [X, Y] = w2s(cam, Math.cos(a) * r, Math.sin(a) * r); applyScreen(ctx, base); drawGrain(ctx, X, Y, Math.max(3, 0.007 * cam.s), q < 2 ? 4 : 0, 300 + q); applyCam(ctx, cam, base); }
    if (k === 10) for (let q = 0; q < 7; q++) { const a = th - 9 * DEG + q * 3 * DEG; const r = 1.03; const x = Math.cos(a) * r, y = Math.sin(a) * r; ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.lineWidth = w; ctx.strokeStyle = inkA(1); ctx.strokeRect(-0.008, -0.012, 0.016, 0.024); ln(ctx, 0, -0.012, 0, 0.012, w * 0.7, 0.6); ctx.restore(); }
    if (k === 15) { for (let q = 0; q < 9; q++) { const a = th - 9 * DEG + q * 2.2 * DEG; ln(ctx, Math.cos(a) * 0.902, Math.sin(a) * 0.902, Math.cos(a) * 0.89, Math.sin(a) * 0.89, w, 0.35); } arcText(ctx, cam, base, '—', 0.885, th, 0.02, 0.6); }
    if (k === 9) this.stakes(ctx, cam, base, t);
  },
  stakes(ctx, cam, base, t) {
    const n = Math.round(72 * t);
    if (n <= 0) return;
    applyCam(ctx, cam, base);
    const th = SEG(9), a0 = th + 11 * DEG;
    for (let q = 0; q < n; q++) {
      const a = a0 - (q + 0.5) * (22 * DEG / 72);
      const bold = (q + 1) % 10 === 0;
      const L = bold ? 0.02 : 0.013;
      ln(ctx, Math.cos(a) * 0.903, Math.sin(a) * 0.903, Math.cos(a) * (0.903 - L), Math.sin(a) * (0.903 - L), wpx(cam, bold ? 1.8 : 1), 1);
    }
  },
  closeInk(ctx, base, cam) {
    const z = Math.log(cam.s / E.s1);
    const c = clamp((z - Math.log(60)) / (Math.log(scaleOf('G') / E.s1) - Math.log(60)));
    if (c <= 0) return;
    applyScreen(ctx, base);
    plasterClose(ctx, base, 7, 0.06 * c);
    applyScreen(ctx, base);
    const cy = E.ay, h = E.short * 0.3 * c, r = mulberry32(55);
    ctx.fillStyle = inkA(0.92);
    ctx.beginPath();
    ctx.moveTo(-20, cy - h);
    for (let x = 0; x <= E.vw + 20; x += 18) ctx.lineTo(x, cy - h + (r() - 0.5) * h * 0.18);
    for (let x = E.vw + 20; x >= -20; x -= 18) ctx.lineTo(x, cy + h + (r() - 0.5) * h * 0.18);
    ctx.closePath(); ctx.fill();
    // 실의 올 자국
    ctx.strokeStyle = 'rgba(242,237,227,.16)';
    ctx.lineWidth = Math.max(1, h * 0.03);
    for (let x = -40; x < E.vw + 40; x += h * 0.22) { ctx.beginPath(); ctx.moveTo(x, cy - h * 0.9); ctx.lineTo(x + h * 0.5, cy + h * 0.9); ctx.stroke(); }
    // 번진 가장자리
    for (let q = 0; q < 260; q++) { const x = r() * E.vw, s = r() < 0.5 ? -1 : 1; const y = cy + s * (h + r() * h * 0.25); ctx.fillStyle = inkA(0.15 + r() * 0.3); ctx.fillRect(x, y, 1 + r() * 4, 1 + r() * 2); }
  },
  draw(ctx, cam, base, p, live) {
    for (let k = 1; k <= 16; k++) {
      const tk = k / 16;
      if (!live || p >= tk) this.seg(ctx, cam, base, k, k === 9 ? (live ? clamp((p - 0.53) / 0.0325) : 1) : 1);
    }
  },
  mid(ctx, cam, base, p) {
    this.draw(ctx, cam, base, p, true);
    if (p >= 0.82) {
      applyCam(ctx, cam, base);
      const t = clamp((p - 0.82) / 0.15);
      const [lx, ly] = fl2c(LIB.x + LIB.w / 2, LIB.y + LIB.h, cam.rot / DEG);
      for (const [c, no] of this.lines) {
        const a = SEG(no) + ((c % 5) - 2) * 2 * DEG;
        const x0 = Math.cos(a) * 1.0, y0 = Math.sin(a) * 1.0;
        ln(ctx, x0, y0, lerp(x0, lx, t), lerp(y0, ly, t), wpx(cam, 0.8), 0.35);
      }
    }
    this.closeInk(ctx, base, cam);
    bigNum(ctx, base, 'r2', 0.5625, p, '72', '개', 's', { hold: 0.12 });
  },
  res(ctx, cam, base, when) { if (when === 'past') this.draw(ctx, cam, base, 1, false); },
  labels(p, cam) {
    const spacing = 0.373 * cam.s;
    for (let k = 1; k <= 16; k++) {
      const a = SEG(k);
      const [X, Y] = w2s(cam, Math.cos(a) * 0.95, Math.sin(a) * 0.95);
      hotAt('seg' + k, X, Y, p >= k / 16 && spacing >= 46 && cam.s < E.s1 * 8);
      if (this.open === k) {
        if (p >= k / 16) lblNear('segbox' + k, X, Y, 26);
      }
    }
    if (p >= 0.5625) { const a = SEG(9); const [X, Y] = w2s(cam, Math.cos(a) * 0.88, Math.sin(a) * 0.88); lblNear('stakes', X, Y, 18); }
    const keys = [];
    if (p >= 0.5) keys.push('k17');
    if (p >= 0.625) keys.push('k20');
    if (p >= 0.9375) keys.push('k21');
    if (p >= 0.75) keys.push('under');
    if (keys.length) lblStack(keys, { y: E.mobile ? undefined : E.shelfH + 16 + (p >= 0.5625 ? 0 : 0) });
  },
  hot(k, el) {
    const n = Number(k.slice(3));
    this.open = this.open === n ? 0 : n;
    for (const key in PL[KEY.r2].hotEls) PL[KEY.r2].hotEls[key].setAttribute('aria-expanded', String(key === 'seg' + this.open));
  },
  aria(p) { return `바깥 테 남문. 명문 구획 ${Math.min(16, Math.floor(p * 16))} / 16을 새겼다. 말뚝 ${p >= 0.5625 ? 72 : 0}개.`; },
};

// ── 셋째 의식: 바깥 테 서문 「전례의 원」 ────────────────────
const DAY = 86400000;
const dDays = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
RIT.r3 = {
  th: [[0.9, 6]],
  close: [],
  K: 0.05,
  init() {
    const cur = DATA.lineage.find((x) => x.current);
    this.rows = DATA.lineage.map((x) => ({ ...x, X: -dDays(x.date, cur.date) * this.K }));
    const phi = -90;
    const lw = this.rows[0].X;
    this.kf = [
      [0, L2, -0.89, 0, phi], [0.25, L0 * 0.92, ...fl2c(lw * 0.42, 0.2, phi), phi], [0.5, 1, ...fl2c(lw * 0.55, 0, phi), phi],
      [0.75, 1, ...fl2c(lw, 0, phi), phi], [0.88, L0 * 1.35, ...fl2c(lw * 0.3, 0.6, phi), phi], [1, L2, -0.89, 0, phi],
    ];
  },
  ruler(ctx, cam, t) {
    if (t <= 0) return;
    const f = floorCam(cam);
    const x0 = this.rows[this.rows.length - 2].X, x1 = 0, y = 1.18;
    const w = wpx(f, 1.2);
    ln(ctx, x0, y, lerp(x0, x1, t), y, w, 1);
    const days = 60 * t;
    for (let d = 0; d <= days + 1e-6; d += 30) { const x = x0 + (d / 60) * (x1 - x0); ln(ctx, x, y - 0.05, x, y + 0.05, w, 1); }
    for (let d = 0; d <= days; d += 1) { const x = x0 + (d / 60) * (x1 - x0); ln(ctx, x, y, x, y + 0.022, w * 0.6, 0.6); }
  },
  draw(ctx, cam, base, p, live) {
    const f = floorCam(cam);
    applyCam(ctx, f, base);
    const w = wpx(f, 1.2);
    for (const r of this.rows) { if (r.current) continue; arc(ctx, r.X, 0, 1, 0, TAU, w, 0.35); }
    // 같은 계열의 작은 원 셋(칸 5): 지금의 원 오른쪽 위아래로
    for (let k = 0; k < 3; k++) arc(ctx, 1.32, -0.3 + k * 0.3, 0.09, 0, TAU, w, k === 0 ? 1 : 0.6);
    applyCam(ctx, f, base);
    this.ruler(ctx, cam, live ? clamp((p - 0.75) / 0.15) : 1);
  },
  mid(ctx, cam, base, p) {
    this.draw(ctx, cam, base, p, true);
    bigNum(ctx, base, 'r3', 0.9, p, '60', '일', 'd', { hold: 0.08, span: 0.06 });
  },
  res(ctx, cam, base, when) { if (when === 'past') this.draw(ctx, cam, base, 1, false); },
  near(ctx, cam, base, p) {
    if (p < 0.36 || p > 0.66) return;
    const f = floorCam(cam);
    let best = null, bd = 1e9;
    for (const r of this.rows) { if (r.current) continue; const d = Math.abs(r.X - f.cx); if (d < bd) { bd = d; best = r; } }
    if (!best) return;
    const [X, Y] = nearPt(f, best.X, 0, 1.6);
    applyScreen(ctx, base);
    arc(ctx, X, Y, E.vh * 0.35, 0, TAU, 1.6, 0.35);
  },
  labels(p, cam) {
    const f = floorCam(cam);
    if (cam.s > E.s1 * 0.6) {
      this.rows.forEach((r, k) => {
        const [X, Y] = w2s(f, r.X, r.current ? -1.12 : 0);
        if (X > -100 && X < E.vw + 100) lblAt('lin' + k, X, Y, 0.5, r.current ? 1 : 0.5);
      });
    } else {
      const k = this.rows.length - 1;
      const [X, Y] = w2s(f, 0, -1.12);
      lblAt('lin' + k, X, Y, 0.5, 1);
    }
    if (cam.s > E.s1 * 0.5 || p >= 0.75) {
      for (let k = 0; k < 2; k++) { const [X, Y] = w2s(f, 1.45, k * 0.3); if (X < E.vw - 20) lblAt('sib' + k, X, Y, 0, 0.5); }
    }
    const keys = ['k5'];
    if (p >= 0.84) keys.unshift('rule');
    lblStack(keys);
  },
  aria(p) { return `바깥 테 서문. 전례의 원 윤곽 ${this.rows ? this.rows.length - 1 : 5}개와 지금의 원. 세월의 자 ${p >= 0.9 ? '60일' : '펴는 중'}.`; },
};

// ── 넷째 의식: 바깥 테 북문 「두 가닥 먹줄」 ──────────────────
RIT.r4 = {
  th: [],
  close: [0.5],
  torn: false,
  open: 0,
  V0: 0.797, V1: 0.885, GAP: 0.016,
  pk(k) { return 0.08 + (k + 1) * (0.67 / 16); },
  init() {
    this.th = [];
    for (let k = 0; k < 16; k++) this.th.push([this.pk(k), DATA.items[k].cmp === 'text' || DATA.items[k].cmp === 'num' ? 4 : 0]);
    this.th.push([0.75, 8]);
    this.pairs = DATA.items.map((it, k) => {
      let g = 0;
      if (it.cmp === 'num') g = this.GAP * Math.min(1, Math.abs(Math.log(it.sealNum / it.srcNum)) / Math.log(4));
      else if (it.cmp === 'text') g = this.GAP / 2;
      return { u: -0.36 + k * 0.048, g, it };
    });
    const first = this.pairs.findIndex((q) => q.g > 0);
    this.firstMis = first;
    const pt = (k, v) => doorUV('N', this.pairs[k].u + this.pairs[k].g / 2, v);
    const mid = (this.V0 + this.V1) / 2;
    const phi = -180;
    this.kf = [
      [0, L2, ...doorUV('N', 0, 0.84), phi], [0.25, L2, ...pt(3, mid), phi], [0.42, L2, ...pt(first, mid), phi],
      [0.5, 'G', ...pt(first, mid), phi], [0.56, 'G', ...pt(first, mid), phi], [0.64, L2, ...doorUV('N', 0.05, 0.84), phi],
      [0.75, L2, ...doorUV('N', 0, 0.84), phi], [1, 1, 0, 0, phi],
    ];
    this.bundle = doorUV('N', -0.5, 0.86);
  },
  strands(ctx, cam, base, p, live) {
    const close = cam.s > E.s1 * 30;
    for (let k = 0; k < 16; k++) {
      const q = this.pairs[k];
      const [ax, ay] = doorUV('N', q.u, this.V0), [bx, by] = doorUV('N', q.u, this.V1);
      applyCam(ctx, cam, base);
      dot(ctx, ax, ay, wpx(cam, 2.2), 1); dot(ctx, bx, by, wpx(cam, 2.2), 1);
      const snapped = !live || p >= this.pk(k);
      if (!snapped) continue;
      const spr = live ? (1 - springX(landT('r4:' + this.pk(k)))) : 0;
      const bow = spr * 0.01;
      const it = q.it;
      const darkOn = true; // 전거가 없는 쌍은 이번 상고에 없다
      const lightOn = this.torn && it.cmp !== 'srcOnly';
      const g = q.g;
      const [lx0, ly0] = doorUV('N', q.u + g, this.V0), [lx1, ly1] = doorUV('N', q.u + g, this.V1);
      if (close) {
        applyScreen(ctx, base);
        const T = Math.max(3, 0.0012 * cam.s);
        const A = w2s(cam, ax, ay), B = w2s(cam, bx, by);
        if (darkOn) threadClose(ctx, A[0], A[1], B[0], B[1], T, k, false);
        if (lightOn) { const C = w2s(cam, lx0, ly0), D = w2s(cam, lx1, ly1); ctx.globalAlpha = 0.4; threadClose(ctx, C[0], C[1], D[0], D[1], T, k + 2, false); ctx.globalAlpha = 1; }
        continue;
      }
      applyCam(ctx, cam, base);
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      const [nx, ny] = doorAxes('N').u;
      if (darkOn) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx + nx * bow, my + ny * bow, bx, by); ctx.lineWidth = wpx(cam, 1.6); ctx.strokeStyle = inkA(1); ctx.stroke(); }
      if (lightOn) { ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.quadraticCurveTo((lx0 + lx1) / 2 + nx * bow, (ly0 + ly1) / 2 + ny * bow, lx1, ly1); ctx.lineWidth = wpx(cam, 1.2); ctx.strokeStyle = inkA(0.35); ctx.stroke(); }
      // 따르는 쪽(서고) 가닥 끝의 먹 원
      if ((!live || p >= 0.72) && g > 0) arc(ctx, bx, by, 0.006, 0, TAU, wpx(cam, 1.2), 1);
      if (cam.s * 0.012 >= 5) wText(ctx, cam, base, '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯'[k], ...doorUV('N', q.u, this.V0 - 0.014), 0.012, 0.6);
    }
    // 로그 눈금 기준 간격: 1배 · 2배 · 4배
    applyCam(ctx, cam, base);
    for (let r = 0; r < 3; r++) {
      const gg = this.GAP * [0, 0.5, 1][r];
      const u = 0.42 + r * 0.05;
      const [a0, a1] = doorUV('N', u, this.V0 + 0.02), [b0, b1] = doorUV('N', u, this.V1 - 0.02);
      const [c0, c1] = doorUV('N', u + gg, this.V0 + 0.02), [d0, d1] = doorUV('N', u + gg, this.V1 - 0.02);
      ln(ctx, a0, a1, b0, b1, wpx(cam, 1), 0.6); ln(ctx, c0, c1, d0, d1, wpx(cam, 1), 0.35);
    }
  },
  pot(ctx, cam, base, p) {
    if (p < 0.06 || p > 0.78) return;
    const k = clamp((p - 0.08) / 0.67) * 16 - 0.5;
    const u = -0.36 + clamp(k, 0, 15) * 0.048;
    const [x, y] = doorUV('N', u, this.V0 - 0.03);
    toolAt(ctx, cam, base, x, y, 0, 0.05, (c, s) => toolInkpot(c, s), 1.6);
  },
  bundleDraw(ctx, cam, base) {
    const [x, y] = this.bundle;
    const [X, Y] = nearPt(cam, x, y, 1.6);
    const s = Math.max(40, 0.09 * cam.s);
    if (X < -s * 2 || X > E.vw + s * 2 || Y < -s * 2 || Y > E.vh + s * 2) return;
    applyScreen(ctx, base);
    ctx.fillStyle = PAPER_CSS; ctx.strokeStyle = inkA(1); ctx.lineWidth = Math.max(1, s * 0.02);
    ctx.beginPath(); ctx.rect(X - s * 0.7, Y - s * 0.28, s * 1.4, s * 0.56); ctx.fill(); ctx.stroke();
    for (let q = 1; q < 4; q++) ln(ctx, X - s * 0.7, Y - s * 0.28 + q * s * 0.14, X + s * 0.7, Y - s * 0.28 + q * s * 0.14, 0.8, 0.25);
    if (!this.torn) { arc(ctx, X, Y, s * 0.2, 0, TAU, Math.max(2, s * 0.06), 1); }
    else { arc(ctx, X - s * 0.08, Y, s * 0.2, 0.9, 2.5, Math.max(2, s * 0.06), 1); arc(ctx, X + s * 0.08, Y, s * 0.2, -2.2, 0.4, Math.max(2, s * 0.06), 1); }
  },
  mid(ctx, cam, base, p) {
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 0, 'N', clamp(p / 0.1));
    this.strands(ctx, cam, base, p, true);
    bigNum(ctx, base, 'r4', 0.75, p, '7', '쌍', 'r', { hold: 0.14 });
  },
  res(ctx, cam, base, when) {
    if (when !== 'past') return;
    applyCam(ctx, cam, base);
    wedgeAt(ctx, cam, 0, 'N', 1);
    this.strands(ctx, cam, base, 1, false);
  },
  near(ctx, cam, base, p) { this.pot(ctx, cam, base, p); this.bundleDraw(ctx, cam, base); },
  // 단4: 두 실 사이로 보이는 회벽의 결(접사에서 크게 드러난다)
  far(ctx, cam, base) {
    const c = clamp((Math.log(cam.s / E.s1) - Math.log(30)) / (Math.log(scaleOf('G') / E.s1) - Math.log(30)));
    if (c > 0) plasterClose(ctx, base, 19, 0.09 * c);
  },
  labels(p, cam) {
    const sp = 0.048 * cam.s;
    for (let k = 0; k < 16; k++) {
      const q = this.pairs[k];
      const v = k % 2 ? this.V1 + 0.012 : this.V0 - 0.012;
      const [X, Y] = w2s(cam, ...doorUV('N', q.u + q.g / 2, v));
      hotAt('pair' + (k + 1), X, Y, p >= this.pk(k) && cam.s < E.s1 * 12 && Math.hypot(sp, (this.V1 - this.V0) * cam.s) > 46);
      if (this.open === k + 1 && p >= this.pk(k)) lblNear('pairbox' + (k + 1), X, Y, 26);
    }
    const [bx, by] = nearPt(cam, ...this.bundle, 1.6);
    hotAt('seal', bx, by, bx > 0 && bx < E.vw && by > 0 && by < E.vh);
    if (this.torn) lblStack(['sealtext'], { left: true, y: E.shelfH + 16 });
    const keys = [];
    if (p >= 0.7) keys.push('logscale', 'note6');
    if (p >= 0.85) keys.push('head');
    if (keys.length) lblStack(keys, { y: E.mobile ? undefined : E.shelfH + 16 });
  },
  hot(k) {
    const hp = PL[KEY.r4].hotEls;
    if (k === 'seal') { if (!this.torn) { this.torn = true; hp.seal.setAttribute('aria-pressed', 'true'); hp.seal.setAttribute('aria-label', '구전 봉함의 봉인(뜯김)'); hit('r4:seal', 6); } return; }
    const n = Number(k.slice(4));
    this.open = this.open === n ? 0 : n;
    for (const key in hp) if (key.startsWith('pair')) hp[key].setAttribute('aria-expanded', String(key === 'pair' + this.open));
  },
  aria(p) {
    const n = this.pairs ? this.pairs.filter((q, k) => p >= this.pk(k)).length : 0;
    return `바깥 테 북문. 먹줄 쌍 ${n} / 16을 튕겼다. 봉인 ${this.torn ? '뜯김, 옅은 가닥도 튕김' : '봉해짐'}. 어긋난 쌍 7.`;
  },
};
