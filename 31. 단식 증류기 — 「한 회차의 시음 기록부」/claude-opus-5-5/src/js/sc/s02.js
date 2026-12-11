// ── S-02 칠판: 검정 전에 코로 적은 것 ──────────────────────────────────
// 월드: 칠판 가운데가 원점, 0.085 × 0.07. 머리 밑줄(y −0.0212)이 접사 자리의 분필 획 하나다.
(function () {
  const BW = 0.085, BH = 0.07, X0 = -0.0405, VX = -0.0165, UY = -0.0212, FS = 0.0019, PITCH = 0.00238;
  const IT = D.chalk.items;
  // 글자 폭 어림(em): 한글 1, 라틴·숫자 0.56, 공백 0.3, 구두점 0.35 — 글꼴과 무관하게 같은 줄바꿈
  const wch = (ch) => /[가-힣ㄱ-ㆎ]/.test(ch) ? 1 : ch === ' ' ? 0.3 : /[.,·:()/]/.test(ch) ? 0.35 : 0.56;
  function wrap(str, maxEm) {
    const out = []; let cur = '', w = 0;
    for (const word of str.split(/(\s+)/)) {
      const ww = Array.from(word).reduce((a, ch) => a + wch(ch), 0);
      if (w + ww > maxEm && cur.trim()) { out.push(cur.trim()); cur = ''; w = 0; if (/^\s+$/.test(word)) continue; }
      cur += word; w += ww;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  // 줄 배치(머리 밑줄 아래부터)
  const ROWS = []; let y = UY + 0.0028;
  IT.forEach((it, i) => {
    const unk = it.nose === '모름';
    const vals = unk ? [] : wrap(it.nose, (X0 + BW - 0.001 - VX) / FS);
    ROWS.push({ i, it, unk, y, vals });
    y += PITCH * Math.max(1, vals.length);
  });
  // 확신(「자가 품평」): 적을 때 남긴 근거 글에서 읽는다. 숫자나 눈금으로 보이지 않는다
  const conf = (b) => /환경 안내문/.test(b) && !/기억/.test(b) ? 0.95 : /확신 낮음|추정/.test(b) ? 0.33 : /기억 없음/.test(b) ? 0 : 0.62;
  const nUnk = ROWS.filter((r) => r.unk).length;
  const kOf = (p) => Math.min(p / 0.75, 1) * 16;
  // 접사: 칠판 표면 높이장(2옥타브 값 잡음)과 분필 알갱이
  const LAM = 0.00007, hAt = (x, y) => fbm(x / LAM, y / LAM, 2);
  let surf = null;
  function macro(g, sc) {
    const c = g.c, W = 160, H = 100;
    if (!surf) { surf = document.createElement('canvas'); surf.width = W; surf.height = H; surf.x = surf.getContext('2d'); surf.im = surf.x.createImageData(W, H); }
    const o = surf.im.data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = g.x0 + (g.x1 - g.x0) * (i + 0.5) / W, wy = g.y0 + (g.y1 - g.y0) * (j + 0.5) / H, h = hAt(wx, wy), q = (j * W + i) * 4;
      const t = 0.18 + h * 0.5; o[q] = RGB.soot[0] + (RGB.ink[0] - RGB.soot[0]) * t * 1.6; o[q + 1] = RGB.soot[1] + (RGB.ink[1] - RGB.soot[1]) * t * 1.6; o[q + 2] = RGB.soot[2] + (RGB.ink[2] - RGB.soot[2]) * t * 1.6; o[q + 3] = 255;
    }
    surf.x.putImageData(surf.im, 0, 0);
    c.imageSmoothingEnabled = true; c.drawImage(surf, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0);
    // 획(머리 밑줄): 격자 칸마다 한 점, 높이장이 1 − 압력보다 높은 점만 남긴다
    const th = 0.00034, pr = 0.56, x0 = Math.max(g.x0, X0), x1 = Math.min(g.x1, X0 + BW - 0.001);
    if (x1 <= x0) return;
    const area = (x1 - x0) * th * 1.7, sp = Math.sqrt(area / 20000);
    c.fillStyle = rgba('paper', 0.82); const s = pw(g, 2.2);
    const ix0 = Math.floor(x0 / sp), ix1 = Math.ceil(x1 / sp), iy0 = Math.floor((UY - th) / sp), iy1 = Math.ceil((UY + th) / sp);
    let n = 0;
    for (let ix = ix0; ix <= ix1; ix++) {
      const edge = th / 2 * (0.75 + 0.5 * vnoise(ix * sp / 0.0004, 3.3));
      for (let iy = iy0; iy <= iy1; iy++) {
        const px = (ix + hash2(ix, iy)) * sp, py = (iy + hash2(iy, ix + 7)) * sp;
        if (Math.abs(py - UY) > edge) continue; n++;
        if (hAt(px, py) < 1 - pr) continue;
        c.fillRect(px, py, s, s);
      }
    }
    g.st.grains = n;
  }
  function openLine(sc, r, opener) {
    const it = r.it, chk = ITEM(it.no);
    note(sc, `<h4>${it.no}. ${esc(it.item)}</h4><p>원래 뜻: ${esc(it.meaning)}</p><p>칠판(조회 전): ${nlab(esc(it.nose))} <span class="mk-n">「코 기억」</span></p><p>적을 때의 근거: ${esc(it.basis)}</p><p>이 줄은 니스 밑에 있어 고치지 않는다. 검정 값은 S-03과 S-08에서 나란히 선다.</p>`, opener);
    void chk;
  }
  SC['S-02'] = {
    init(sc) {
      const st = sc.st; st.press = false; st.sel = -1;
      // 「코 기억」 뜻풀이(처음 나오는 자리)
      addLab(sc, `<p class="legend lab n" data-t="body">${esc(D.copy.LEGEND.n)}</p>`, { a: [X0, -BH / 2], dy: -64, vis: (p, s) => p > 0.03 && p < 0.42 && camFor(s, p).s < 20 });
      addLab(sc, `<span class="lab n" data-t="deco">${esc(D.copy.DECO2['S-02'])}</span>`, { a: [X0 + BW * 0.5, -BH / 2 + 0.002], vis: (p, s) => p > 0.12 && p < 0.42 && camFor(s, p).s < 20 });
      // 줄 단추(누르면 원래 뜻이 펼쳐짐)
      st.lines = ROWS.map((r) => {
        const h = addHot(sc, `${r.it.no}번 ${r.it.item}: ${r.unk ? '모름' : r.it.nose} — 「코 기억」`, {
          a: [X0, r.y - FS * 0.45], cls: 'ln', html: `<span class="sr">${r.it.no}</span>`,
          vis: (p, s) => r.i < Math.floor(kOf(p)) && camFor(s, p).s > 7 && camFor(s, p).s < 20,
          on: (ev, hh) => { st.sel = r.i; openLine(sc, r, hh.el); }
        });
        h.c = false; h.dy = -11; return h;
      });
      ctlBtn(sc, '◀ 윗줄', () => { st.sel = st.sel <= 0 ? 15 : st.sel - 1; openLine(sc, ROWS[st.sel]); });
      ctlBtn(sc, '아랫줄 ▶', () => { st.sel = (st.sel + 1) % 16; openLine(sc, ROWS[st.sel]); });
      ctlToggle(sc, '분필 압력', false, (on) => { st.press = on; });
      // 지우개: 니스 뒤로는 받침에 붙어 움직이지 않는다
      const er = addHot(sc, '지우개', { a: [BW * 0.34, BH / 2 + 0.0045], html: '<span>지우개</span>', cls: 'wide', vis: (p, s) => camFor(s, p).s < 20 && p > 0.6,
        on: (ev, hh) => note(sc, `<h4>지우개</h4><p>${esc(D.copy.EXTRA.eraser)}</p>`, hh.el) });
      void er;
      // 본문 원본(세기용, 화면에는 쪽지로만 나옴)
      const src = el('p', 'sr', esc(D.copy.EXTRA.eraser)); src.dataset.t = 'body'; sc.el.appendChild(src);
    },
    far(g, p) {
      const c = g.c;
      c.strokeStyle = rgba('ink', 0.6); lw(g, 1);
      const step = 0.0075; for (let yy = Math.floor(g.y0 / step) * step; yy < g.y1; yy += step) { c.beginPath(); c.moveTo(g.x0, yy); c.lineTo(g.x1, yy); c.stroke(); }
      // 세이프 가장자리(왼쪽, S-01에서 이어짐)
      c.fillStyle = rgba('paper', 0.05); c.fillRect(-0.17, -0.015, 0.07, 0.05);
      c.strokeStyle = PAL.cu; lw(g, 3); c.strokeRect(-0.17, -0.015, 0.07, 0.05);
    },
    mid(g, p, sc) {
      const c = g.c, st = sc.st, k = kOf(p), nFull = Math.floor(k), frac = k - nFull;
      // 판(먹빛 석판)과 호박빛 테
      c.fillStyle = mix('ink', 'soot', 0.45); c.fillRect(-BW / 2, -BH / 2, BW, BH);
      if (g.s > 30) macro(g, sc);
      c.strokeStyle = mix('amber', 'soot', 0.55); lw(g, Math.max(3, 0.0016 * g.k)); c.strokeRect(-BW / 2, -BH / 2, BW, BH);
      // 받침, 분필, 지우개
      rect(g, -BW / 2 - 0.002, BH / 2 + 0.0015, BW + 0.004, 0.0035, mix('amber', 'soot', 0.55));
      rect(g, -0.02, BH / 2 + 0.0008, 0.009, 0.0011, PAL.paper); rect(g, -0.008, BH / 2 + 0.0008, 0.006, 0.0011, rgba('paper', 0.8));
      rect(g, BW * 0.28, BH / 2 - 0.0004, 0.013, 0.0024, PAL.ink); rect(g, BW * 0.28, BH / 2 + 0.0012, 0.013, 0.0008, CHALK);
      // 받침에 쌓인 가루(써진 줄 수만큼)
      c.fillStyle = rgba('paper', 0.35); for (let i = 0; i < nFull * 6; i++) { const r = hash2(i, 5); c.fillRect(-BW / 2 + r * BW, BH / 2 + 0.0012 - hash2(5, i) * 0.0006, pw(g, 2), pw(g, 2)); }
      if (g.s > 30) return;
      // 머리 줄과 밑줄
      const hd = smr(0.0, 0.06, p);
      if (hd > 0) {
        chalkText(g, '회차 운전 칠판', X0, UY - 0.0042, 0.0034 * 0.9, { col: rgba('paper', 0.75 * hd) });
        c.strokeStyle = rgba('paper', 0.6 * hd); lw(g, Math.max(1, 0.00034 * g.k)); c.beginPath(); c.moveTo(X0, UY); c.lineTo(X0 + (BW - 0.001) * hd, UY); c.stroke();
      }
      // 열여섯 줄: 머리는 항목 이름, 값은 조회 전 기억(모름 줄은 획 없는 빈 줄)
      for (const r of ROWS) {
        if (r.i > nFull) break;
        const part = r.i === nFull ? frac : 1; if (part <= 0) continue;
        const a = st.press ? (r.unk ? 0.5 : 0.25 + 0.7 * conf(r.it.basis)) : 0.8;
        const name = `${r.it.no}. ${r.it.item}`, nm = Array.from(name);
        const shown = nm.slice(0, Math.ceil(nm.length * Math.min(1, part * 2))).join('');
        chalkText(g, shown, X0, r.y, FS, { col: rgba('paper', a * 0.85) });
        if (part > 0.5 && !r.unk) {
          const t = (part - 0.5) * 2;
          r.vals.forEach((v, j) => { const ch = Array.from(v), n = Math.ceil(ch.length * clamp(t * r.vals.length - j)); if (n > 0) chalkText(g, ch.slice(0, n).join(''), VX, r.y + j * PITCH, FS, { col: rgba('paper', a) }); });
        }
        if (r.unk && part >= 1) { c.setLineDash([pw(g, 2), pw(g, 5)]); line(g, VX, r.y + 0.0003, VX + 0.02, r.y + 0.0003, rgba('paper', 0.16), 1); c.setLineDash([]); }
        if (st.sel === r.i) srect(g, X0 - 0.001, r.y - FS * 1.05, BW - 0.003, FS * 1.4 + (Math.max(1, r.vals.length) - 1) * PITCH, rgba('cu', 0.9), 2);
      }
      // 니스: 붓 위치는 스크롤, 광택은 가장 멀리 간 자리까지 남는다
      const gx = -BW / 2 + BW * inv(0.78, 0.94, sc.pMax);
      if (gx > -BW / 2) {
        c.save(); c.beginPath(); c.rect(-BW / 2, -BH / 2, gx + BW / 2, BH); c.clip();
        c.fillStyle = rgba('amber', 0.07); c.fillRect(-BW / 2, -BH / 2, BW, BH);
        for (let i = 0; i < 7; i++) { const xx = -BW / 2 + i * BW / 6; c.fillStyle = rgba('paper', 0.05); c.beginPath(); c.moveTo(xx, -BH / 2); c.lineTo(xx + 0.006, -BH / 2); c.lineTo(xx + 0.006 - 0.02, BH / 2); c.lineTo(xx - 0.02, BH / 2); c.fill(); }
        c.restore();
      }
      if (p > 0.76 && p < 0.99) {
        const bx = lerp(-BW / 2 - 0.006, BW / 2 + 0.002, inv(0.78, 0.94, p));
        rect(g, bx - 0.0015, -BH / 2 - 0.002, 0.004, BH + 0.004, mix('amber', 'soot', 0.4));
        rect(g, bx + 0.0025, -0.004, 0.022, 0.008, mix('amber', 'ink', 0.3));
        c.strokeStyle = rgba('paper', 0.25); lw(g, 1); for (let i = 0; i < 10; i++) { const yy = -BH / 2 + BH * i / 9; c.beginPath(); c.moveTo(bx - 0.0015, yy); c.lineTo(bx + 0.0025, yy); c.stroke(); }
      }
    },
    near(g, p) {
      // 광택 띠: 붓을 따라 화면을 가로지르는 넓은 반사 면(되감기 때는 지나가지 않음)
      if (p > 0.78 && p < 0.97) wipe(g, 'right', inv(0.78, 0.95, p), rgba('paper', 0.09), 0.4);
    },
    alt(sc, i) { return i === 3 ? `${sc.row.alt[3]}. 모름 줄 ${nUnk}개` : null; },
    cuts: [0, 0.25, 0.5, 0.75, 1]
  };
})();
