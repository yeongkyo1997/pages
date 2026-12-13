/* ───────── 41-end: 끝 — 접지 펼침 「우리 진 찍자」(인쇄), 맨 뒷장(thanks to · 참고 문헌 · 제작 기록) ───────── */
'use strict';

/* ── 인쇄: 쪽마다 p=1(넘김 전)과 독자가 손댄 그대로를 한 장씩 그림으로 바꿔 A4 가로 석 장에 ── */
/* 쪽 하나를 인쇄용으로(캐시에 안 남김: 폰 메모리) */
function printPage(issue, key, wpx) {
  const hpx = Math.round(wpx * 1.414), cv = document.createElement('canvas'); cv.width = wpx; cv.height = hpx;
  const ctx = cv.getContext('2d');
  const save = { W: E.W, H: E.H, fx: E.fx }; E.W = wpx; E.H = hpx; E.fx = { smear: 0, jitter: 0, ghosts: 0, curl: 0 }; E.pimg = true;
  const side = PAGEOWN[key][1], v = View({ x: PG(side) + 500, y: 0, z: 2 }, wpx, hpx, 0, 'contain');
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, wpx, hpx);
  try { drawPage(ctx, v, issue, key, 1); } catch (e) { console.error('print', issue, key, e); }
  E.W = save.W; E.H = save.H; E.fx = save.fx; E.pimg = false;
  const url = cv.toDataURL('image/png'); cv.width = cv.height = 1; return url;
}
/* 호마다 4×2 한 장: 윗줄 넷은 CSS로 180° 돌림. 가로 가운데 접힌선 위 가운데 두 칸 폭에 칼집 자리 */
function buildPrint() {
  const root = $('#print'); if (!root) return;
  root.textContent = '';
  E.printing = true;
  try {
    for (let i = 1; i <= 3; i++) {
      const sh = mk('section', 'psheet', null, root);
      sh.setAttribute('aria-label', `${TXT.issues[i - 1]} 판: A4 가로 한 장, 여덟 쪽`);
      IMPO.forEach(([key, c, r, rot]) => {
        const im = mk('img', 'pcell' + (rot ? ' rot' : ''), null, sh);
        im.style.gridColumn = String(c + 1); im.style.gridRow = String(r + 1);
        im.alt = `${TXT.issues[i - 1]} ${PAGE_NO[key]}${PAGE_NO[key].length < 3 ? '쪽' : ''}`;
        im.src = printPage(i, key, 600);
      });
      mk('i', 'pslit', null, sh).setAttribute('aria-hidden', 'true');
    }
  } finally { E.printing = false; }
  E.printUV = E.uv;
}
function clearPrint() { const root = $('#print'); if (root) root.textContent = ''; E.printUV = -1; }
async function printZine(b) {
  const label = b.innerHTML;
  b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = '판 짜는 중…';
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));
  try {
    buildPrint();
    await Promise.all([...document.querySelectorAll('#print img')].map(im => (im.decode ? im.decode().catch(() => 0) : 0)));
    window.print();
  } finally { b.disabled = false; b.removeAttribute('aria-busy'); b.innerHTML = label; }
}
/* 브라우저 메뉴로 인쇄할 때도 같은 석 장 */
window.addEventListener('beforeprint', () => { if (E.built && (E.printUV !== E.uv || !$('#print').children.length)) buildPrint(); });
window.addEventListener('afterprint', () => setTimeout(clearPrint, 400));

/* 접는 순서 선 그림 세 단계(블루 선, 칼집만 핑크) */
const FOLD_SVG = `<svg class="foldsvg" viewBox="0 0 372 104" aria-hidden="true" focusable="false">
<g fill="${PAPER}" stroke="${BLUE}" stroke-linejoin="round">
<g transform="translate(8,16)"><rect width="100" height="70" stroke-width="1.5"/><path d="M0 35H100M25 0V70M50 0V70M75 0V70" fill="none" stroke-width="1" stroke-dasharray="4 3"/><path d="M106 4q10 31 0 62" fill="none" stroke-width="1.2"/><path d="M101 60l5 7l5-8" fill="none" stroke-width="1.2"/></g>
<g transform="translate(150,16)"><rect width="50" height="70" stroke-width="1.5"/><path d="M50 0V70" fill="none" stroke-width="3.5"/><path d="M25 35H50" fill="none" stroke="${PINK}" stroke-width="3"/><path d="M25 35L66 24M25 35L66 46" fill="none" stroke-width="1.6"/><circle cx="72" cy="21" r="6" stroke-width="1.4"/><circle cx="72" cy="49" r="6" stroke-width="1.4"/></g>
<g transform="translate(262,16)"><path d="M6 35H30M70 35H94" fill="none" stroke-width="4"/><path d="M30 35L50 13L70 35L50 57Z" stroke-width="1.6"/><path d="M50 13V57" fill="none" stroke-width="0.8" stroke-dasharray="3 3"/><path d="M-4 29l8 6l-8 6M104 29l-8 6l8 6" fill="none" stroke-width="1.6"/></g>
</g></svg>`;

/* ════════ 끝 — 접지 펼침 「우리 진 찍자」 A4 석 장 ════════ */
SC((() => {
  /* 판 i(0 = 창간호)의 가운데: 데스크톱은 가로로, 폰은 세로로 나란히 */
  const sheetC = (e, i) => (e.phone ? [0, -3907 + 3200 * i] : [-4400 + 4400 * i, -707]);
  /* 앞 장면 끝의 더미 자리: 창간호가 맨 위 */
  const stackC = i => G3C(2 - i);
  /* 다 접힌 세 권이 나란히 설 자리(앞표지 왼쪽 위), 떨어지는 거리(세계) */
  const ROWX = [-1700, -500, 700], ROWY = -707, DROP = 760, DIP = 0.3 * DROP;
  /* 접기 ①: 긴 변끼리 반(h), 짧은 변끼리 반(v), 다시 반(q). 접었다 폄 */
  const F1 = [[0.44, 0.49], [0.49, 0.545], [0.545, 0.6]];
  const mid = r => (r[0] + r[1]) / 2;
  const fA = (cp, a, b) => 1 - Math.abs(2 * inv(a, b, cp) - 1);
  /* 책등에서 내려오는 선 열넷(권마다 넷, 권 사이 핑크 둘): j번째가 떠나는 때 */
  const FLY = j => 0.004 + j * 0.005, FLYD = 0.026;
  const lineOf = (i, k) => 5 * i + k; /* 판 i의 접힌선 k */
  /* 칼집 점선 끝: 「글자」 배율로 지나는 가운데(±60)만 천천히 */
  const slitTip = (cx, cp) => cp < 0.36 ? lerp(cx - 1000, cx - 60, ease(inv(0.34, 0.36, cp))) : cp < 0.42 ? lerp(cx - 60, cx + 60, inv(0.36, 0.42, cp)) : lerp(cx + 60, cx + 1000, ease(inv(0.42, 0.44, cp)));
  /* 표지 밑 숫자 셋: 카메라가 지나는 때 */
  const NT = [0.915, 0.925, 0.935], NUMY = 707 + 360;
  const NUMS = () => [['확인 칸', `${CNT.cc} / ${V.cells.length}`], ['비공개', `${CELL(24).num}개`], ['빈 칸', `${CNT.ce}개`]];

  function posAt(e, i, cp) {
    const s = stackC(i), c = sheetC(e, i), t = ease(inv(0, 0.09, cp));
    return [lerp(s[0], c[0], t), lerp(s[1], c[1], t)];
  }
  function sheetSt(e, i, cp) {
    const [cx, cy] = posAt(e, i, cp);
    const s = { issue: i + 1, cx, cy, coverP: 1, mode: 'flat' };
    s.guide = [0, 1, 2, 3].map(k => (cp >= FLY(lineOf(i, k)) + FLYD ? 1 : 0));
    /* 임포지션: 창간호 0.10-, 2호 0.18-, 3호 0.26- 여덟 쪽이 하나씩 */
    const t0 = 0.1 + 0.08 * i;
    if (cp < t0 + 0.073) s.inF = k => inv(t0 + k * 0.008, t0 + k * 0.008 + 0.017, cp);
    /* 접기 ①이 낸 자국: 가로(긴 변끼리), 가운데 세로, 양쪽 세로 */
    s.crease = [cp > mid(F1[0]) ? 1 : 0, cp > mid(F1[2]) ? 1 : 0, cp > mid(F1[1]) ? 1 : 0, cp > mid(F1[2]) ? 1 : 0];
    if (cp >= 0.34 && cp < 0.69) s.slitG = (slitTip(cx, cp) - (cx - 1000)) / 2000;
    if (cp >= 0.69) s.slit = [-1000, 1000];
    [[F1[0], 'h'], [F1[1], 'v'], [F1[2], 'q']].forEach(([r, ax]) => { if (cp >= r[0] && cp < r[1]) { s.mode = 'fold'; s.axis = ax; s.a = fA(cp, r[0], r[1]); } });
    /* 접기 ②: 짧은 변끼리 반 접고, 접힌 쪽 가운데 두 칸 폭을 가위로, 다시 폄 */
    if (cp >= 0.6 && cp < 0.63) { s.mode = 'fold'; s.axis = 'v'; s.a = ease(inv(0.6, 0.63, cp)); }
    else if (cp >= 0.63 && cp < 0.69) { s.mode = 'half'; s.cut = ease(inv(0.635, 0.685, cp)); }
    else if (cp >= 0.69 && cp < 0.72) { s.mode = 'fold'; s.axis = 'v'; s.a = 1 - ease(inv(0.69, 0.72, cp)); }
    /* 접기 ③: 길게 반 접어 세우고, 양 끝을 밀어 벌리고, 눌러 접어 앞표지가 밖으로 */
    else if (cp >= 0.72 && cp < 0.75) { s.mode = 'len'; s.a = ease(inv(0.72, 0.75, cp)); }
    else if (cp >= 0.75 && cp < 0.77) { s.mode = 'stand'; s.a = ease(inv(0.75, 0.77, cp)); }
    else if (cp >= 0.77 && cp < 0.84) { s.mode = 'top'; s.push = ease(inv(0.77, 0.81, cp)); s.close = inv(0.81, 0.84, cp); }
    else if (cp >= 0.84) { s.mode = 'up'; s.a = 1 - ease(inv(0.84, 0.86, cp)); }
    return s;
  }
  /* 다 접힌 책 i의 왼쪽 위: 판 자리 → 나란히 → 단추 위로 떨어짐 */
  function bookAt(e, i, cp, S) {
    const [cx, cy] = sheetC(e, i), t = ease(inv(0.86, 0.91, cp));
    let y = lerp(cy, ROWY, t);
    if (!E.still && cp > 0.955) y += cp < 0.975 ? (DROP - DIP) * ease(inv(0.955, 0.975, cp)) : DROP - DIP * (1 - confirm(S, 5, cp));
    return [lerp(cx, ROWX[i], t), y];
  }
  /* 책등 더미 선의 화면 자리(drawSpine과 같은 셈) */
  function spineSeg(j) {
    const H = E.H;
    if (E.phone) return [1, H - 10 - 2 * j, 5, H - 10 - 2 * j];
    let yy = H - 22, n = 0;
    for (let d = 0; d < 3; d++) {
      for (let k = 0; k < 4; k++, n++) { if (n === j) return [16, yy - 0.9, 86, yy - 0.9]; yy -= 1.9; }
      if (d < 2) { if (n === j) return [16, yy, 86, yy]; n++; yy -= 1.6; }
    }
    return [16, yy, 86, yy];
  }
  /* 선 j가 내려앉을 세계 선분: 판의 접힌선 넷, 핑크 둘은 판 사이 */
  function targetSeg(e, j, cp) {
    if (j === 4 || j === 9) {
      const g = j === 4 ? 0 : 1;
      if (e.phone) { const y = -3907 + 3200 * g + 1600; return [-2000, y, 2000, y]; }
      const x = -2200 + 4400 * g; return [x, -2121, x, 707];
    }
    const i = j < 4 ? 0 : j < 9 ? 1 : 2, k = j - 5 * i, [cx, cy] = posAt(e, i, cp);
    return k === 0 ? [cx - 2000, cy, cx + 2000, cy] : [cx - 2000 + 1000 * k, cy - 1414, cx - 2000 + 1000 * k, cy + 1414];
  }
  /* 판 사이 핑크 점선(책등의 권 사이 틈이 내려앉은 것). 접을 무렵 양 끝에서 거둬짐 */
  function seps(ctx, v, e, cp) {
    if (cp >= 0.86) return;
    const f = 1 - inv(0.8, 0.86, cp);
    for (const j of [4, 9]) {
      if (cp < FLY(j) + FLYD) continue;
      const [ax, ay, bx, by] = targetSeg(e, j, cp), mx = (ax + bx) / 2, my = (ay + by) / 2;
      wline(ctx, v, [lerp(mx, ax, f), lerp(my, ay, f), lerp(mx, bx, f), lerp(my, by, f)], 1.2, PINK, [8, 6]);
    }
  }
  function drawNums(ctx, v, cp) {
    NUMS().forEach(([lab, val], i) => {
      const ink = E.still ? 1 : inv(NT[i] - 0.007, NT[i] + 0.001, cp); if (ink <= 0) return;
      const x = ROWX[i] + 500;
      wtext(ctx, v, lab, x, 707 + 150, 70, F_MONO, BLUE, 'center');
      const g = wGlyph(val, F_MONO, 190, 7);
      drawWG(ctx, v, g, x - g.width / 2, NUMY, 3.5 * Math.sqrt(ink) * 1.06, BLUE);
    });
  }
  /* 마지막 카메라: 세 권이 단추 바로 위에 서도록(단추 자리는 DOM에서 잼) */
  function finalCam(e, b) {
    const rowC = [0, 150, Math.min((0.9 * e.W) / (3600 * b), (0.78 * e.H) / (1900 * b))];
    const S = E.byId.fold; if (E.still || !S || !S.goEl) return rowC;
    const r = S.goEl.getBoundingClientRect(), fr = S.fr.getBoundingClientRect();
    if (!r.width || !r.height) return rowC;
    const top = r.top - fr.top, k = Math.min((r.width * 0.94) / 3400, Math.max(40, top - 70) / (1414 + DROP * 1.15));
    const sx = r.left - fr.left + r.width / 2, landY = 707 + DROP;
    return [(e.W / 2 - sx) / k, landY - (top - 2 - e.H / 2) / k, k / b];
  }
  return {
    id: 'fold', ...IG, no: '끝', title: '접지 펼침', sub: '「우리 진 찍자」 A4 석 장', kind: 'pin', len: [540, 415], noSpread: true,
    th: [[mid(F1[0]), 4], [mid(F1[1]), 4], [mid(F1[2]), 4], [0.69, 5], [0.86, 5], [0.975, 6]],
    gnum: { text: '24→3', unit: '쪽→장', kind: '센', cap: '여덟 칸 접기 · 접을 때마다 ×1/2', at: 'r', ink: p => inv(0.1, 0.34, p), show: p => (p > 0.1 && p < 0.34) || (p > 0.845 && p < 0.905) || p > 0.96 },
    stills: [0, 0.25, 0.5, 0.75, 1],
    stillCap: p => ({ 0: '포개진 빈 A4 석 장', 0.25: '판 위로 미끄러지는 2호 쪽들', 0.5: '접기 ① 짧은 변끼리 반', 0.75: '접기 ③ 길게 반 접어 세움', 1: '나란히 선 세 권' }[p] || ''),
    cams: e => {
      const b = baseOf(e), ph = e.phone, zS = zSheet(e);
      const allC = ph ? [0, -707, Math.min((0.96 * e.W) / (4000 * b), (0.92 * e.H) / (9228 * b))] : [0, -707, Math.min((0.92 * e.W) / (12800 * b), (0.9 * e.H) / (2828 * b))];
      const sc = i => [...sheetC(e, i), zS];
      const [c1x, c1y] = sheetC(e, 1), [c2x, c2y] = sheetC(e, 2);
      const zG = (0.5 * e.H) / (40 * b), lead = (0.2 * e.W) / (b * zG), gx = cp => slitTip(c2x, cp) - lead;
      const foldC = ph ? sc(1) : [c1x, c1y, zS * 0.86];
      const zCut = ph ? Math.min((0.94 * e.W) / (2000 * b), (0.6 * e.H) / (2828 * b)) : Math.min((0.9 * e.W) / (2300 * b), (0.9 * e.H) / (2900 * b));
      const topC = ph ? allC : [0, -707, Math.min((0.92 * e.W) / (13400 * b), (0.9 * e.H) / (2600 * b))];
      const rowC = [0, 150, Math.min((0.9 * e.W) / (3600 * b), (0.78 * e.H) / (1900 * b))];
      const zN = (0.5 * e.H) / (150 * b), fin = finalCam(e, b);
      return [[0, ...stackCam(e)], [0.1, ...allC], [0.12, ...sc(0)], [0.18, ...sc(0)], [0.2, ...sc(1)], [0.26, ...sc(1)], [0.28, ...sc(2)], [0.335, ...sc(2)],
        [0.36, gx(0.36), c2y - 4, zG], [0.38, gx(0.38), c2y - 4, zG], [0.4, gx(0.4), c2y - 4, zG], [0.42, gx(0.42), c2y - 4, zG],
        [0.46, ...foldC], [0.6, ...foldC], [0.625, c1x - 1000, c1y, zCut], [0.69, c1x - 1000, c1y, zCut], ...(ph ? [[0.715, ...foldC]] : []), [0.745, ...topC], [0.86, ...topC], [0.89, ...rowC], [0.905, ...rowC],
        [NT[0], ROWX[0] + 500, NUMY - 70, zN], [NT[1], ROWX[1] + 500, NUMY - 70, zN], [NT[2], ROWX[2] + 500, NUMY - 70, zN], [0.94, ROWX[2] + 500, NUMY - 70, zN], [0.955, ...fin], [1, ...fin]];
    },
    init(S) {
      const bar = mk('div', 'gobar', null, S.ui), c20 = CELL(20), ok = c20.fn && c20.fn.length;
      S.goEl = btn(bar, 'go', '우리 진 찍자', '우리 진 찍자: A4 가로 석 장으로 인쇄');
      S.goEl.addEventListener('click', () => printZine(S.goEl));
      mk('p', 'inlet', ok ? `입고처(제공 경로) ${RN(esc(c20.show), c20.fn)}곳 <span class="slots" aria-hidden="true">${'<i></i>'.repeat(clamp(c20.num, 0, 40))}</span>` : `입고처 <span class="tg tg-unk dash">—</span>곳`, bar);
      mk('p', 'hint', '인쇄 창이 열려. A4 가로로, 여백 없이', bar);
      S.fig = mk('figure', 'foldfig', `${FOLD_SVG}<figcaption><ol>${TXT.foldSteps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></figcaption>`, S.ui);
      S.fig.setAttribute('aria-label', '접는 순서 세 단계');
      ['창간호', '2호', '3호'].forEach((n, i) => lab(S, 'sh' + i, `${n} 판 · A4 가로 한 장`, 'c'));
      lab(S, 'slit', '칼집 자리 · 가운데 두 칸 폭', '');
      NUMS().forEach((x, i) => lab(S, 'n' + i, [`확인 칸 ${PN(String(CNT.cc))} / ${CN(String(V.cells.length))}`, `비공개 ${RN(String(CELL(24).num), CELL(24).fn)}개`, `빈 칸 ${PN(String(CNT.ce))}개`][i], 'c'));
      /* 책등 선은 판 위에 있는 동안 더미에서 빠짐. 다 접혀 세 권이 되면 돌아옴 */
      E.spineOut = p => (p < 0.86 ? [...Array(14).keys()].filter(j => p >= FLY(j)).length : Math.round(14 * (1 - inv(0.86, 0.9, p))));
    },
    measure(S) { const h = S.fr.querySelector('.pghead'); S.barY = h ? h.getBoundingClientRect().bottom - S.fr.getBoundingClientRect().top + 58 : E.H * 0.2; },
    draw(L, ctx, v, cp, S) {
      if (L === 'mid') {
        if (cp < 0.86) {
          seps(ctx, v, E, cp);
          for (const i of [2, 1, 0]) drawSheetSt(ctx, v, sheetSt(E, i, cp));
          /* 가위: 석 장 다 같이. 끝나면 오른쪽으로 빠짐 */
          if (cp > 0.628 && cp < 0.7) {
            ctx.save(); ctx.beginPath(); ctx.rect(0, v.top, v.W, v.H); ctx.clip();
            for (let i = 0; i < 3; i++) { const [cx, cy] = posAt(E, i, cp), cut = ease(inv(0.635, 0.685, cp)), tx = cp < 0.685 ? cx - 1000 * cut : lerp(cx - 1000, cx + 2600, ease(inv(0.685, 0.7, cp))); blades(ctx, v, tx, cy, 0.5 + 0.5 * Math.sin(cp * 160), false); }
            ctx.restore();
          }
          return;
        }
        if (cp >= 0.9) drawNums(ctx, v, cp);
        for (let i = 0; i < 3; i++) { const [bx, by] = bookAt(E, i, cp, S); drawPageAt(ctx, v, i + 1, 'cover', bx, by, 1000, 1, false); }
        return;
      }
      /* 근경: 책등에서 내려오는 선(화면 좌표에서 판의 접힌선 자리로), 배율 눈금 */
      if (cp < 0.1 && !E.still) {
        ctx.save(); ctx.lineCap = 'butt';
        for (let j = 0; j < 14; j++) {
          const t = inv(FLY(j), FLY(j) + FLYD, cp); if (t <= 0 || t >= 1) continue;
          const a = spineSeg(j), w = targetSeg(E, j, cp), b = [v.X(w[0]), v.Y(w[1]), v.X(w[2]), v.Y(w[3])], e = ease(t);
          ctx.strokeStyle = j === 4 || j === 9 ? PINK : BLUE; ctx.lineWidth = lerp(0.5, 1.2, e);
          ctx.beginPath(); ctx.moveTo(lerp(a[0], b[0], e), lerp(a[1], b[1], e)); ctx.lineTo(lerp(a[2], b[2], e), lerp(a[3], b[3], e)); ctx.stroke();
        }
        ctx.restore();
        E.anim = Math.max(E.anim, E.t + 0.05);
      }
      if (cp > 0.44 && !E.pimg) {
        const lvl = ss(inv(mid(F1[0]) - 0.01, mid(F1[0]) + 0.01, cp)) + ss(inv(mid(F1[1]) - 0.01, mid(F1[1]) + 0.01, cp)) + ss(inv(mid(F1[2]) - 0.01, mid(F1[2]) + 0.01, cp));
        halfBar(ctx, v, S, lvl, confirm(S, 4, cp));
      }
    },
    dom(cp, S) {
      warmAll();
      S.fig.classList.toggle('on', cp > 0.86 || E.staticMode);
      for (let i = 0; i < 3; i++) { const [cx, cy] = posAt(E, i, cp); placeLab(S, 'sh' + i, cx, cy + 1414, cp > 0.1 && cp < 0.34, 0, 10); }
      const [c2x, c2y] = sheetC(E, 2);
      placeLab(S, 'slit', slitTip(c2x, cp), c2y, cp > 0.35 && cp < 0.435, -170, -64);
      for (let i = 0; i < 3; i++) placeLab(S, 'n' + i, ROWX[i] + 500, NUMY + 60, cp > NT[i] - 0.004 && cp < 0.955, 0, 6);
    },
    alt: cp => cp < 0.1 ? '포개진 빈 A4 석 장이 나란히 벌어지고, 책등의 가장자리 선 열두 줄이 넷씩 판마다 접힌선 자리로 내려앉는다' : cp < 0.34 ? '창간호부터 여덟 쪽이 하나씩 판 위 제자리로 미끄러지고 윗줄 넷은 거꾸로 돌아 앉는다. 2호, 3호가 이어서' : cp < 0.44 ? '가로 접힌선 위, 가운데 두 칸 폭에 핑크 칼집 점선이 화면을 가로지른다' : cp < 0.6 ? '석 장이 한꺼번에 긴 변끼리, 짧은 변끼리 접혔다 펴지며 여덟 칸 자국이 난다' : cp < 0.72 ? '짧은 변끼리 반 접은 채 접힌 쪽 가운데 두 칸 폭을 가위로 자르고 다시 편다' : cp < 0.86 ? '길게 반 접어 세우고 양 끝을 밀자 칼집이 마름모로 벌어져 십자가 됐다가 네 장이 앞표지 뒤로 포개진다' : cp < 0.91 ? '손바닥만 한 세 권이 표지를 보이고 나란히 선다' : cp < 0.955 ? `세 권 표지 밑에 숫자 셋: 확인 칸 ${CNT.cc} / ${V.cells.length}, 비공개 ${CELL(24).num}개, 빈 칸 ${CNT.ce}개` : '세 권이 우리 진 찍자 단추 위에 내려앉는다. 누르면 A4 가로 석 장으로 인쇄된다'
  };
})());

/* ════════ 끝 — 맨 뒷장 「thanks to · 참고 문헌 · 제작 기록」 ════════ */
/* 페이지가 지금 센 것(맨 뒷장 자신은 빼고 셈: 세는 표가 제 숫자를 다시 세지 않게) */
function liveCount() {
  const last = E.byId.last && E.byId.last.el, skip = el => (last && last.contains(el)) || el.closest('.sr,.slist,.stills');
  const nums = { 조사: 0, 파생: 0, 센: 0, 기록: 0, 설명: 0 };
  document.querySelectorAll('#doc [data-num]').forEach(el => { if (!skip(el) && el.dataset.num in nums) nums[el.dataset.num]++; });
  const cnt = sel => [...document.querySelectorAll('#doc ' + sel)].filter(el => !skip(el)).length;
  const tags = { fn: cnt('sup.tg-fn'), mem: cnt('.tg-memk'), think: cnt('.tg-thinkw'), unk: cnt('.tg-unk') };
  const band = Object.values(TXT.band).reduce((a, s) => a + chars(s || ''), 0);
  const bandMax = Object.values(TXT.band).reduce((a, s) => Math.max(a, chars(s || '')), 0);
  const plates = Object.values(TXT.plate).flat();
  const plate = plates.reduce((a, [s]) => a + chars(s), 0), plateMax = plates.reduce((a, [s]) => Math.max(a, chars(s)), 0);
  const smp = TXT.sample, fixes = new Set(); smp.fix.forEach(f => Object.values(f).forEach(s => s && fixes.add(s)));
  const sample = chars(smp.orig) + chars(smp.mine) + smp.ans.reduce((a, s) => a + chars(s), 0) + [...fixes].reduce((a, s) => a + chars(s), 0);
  /* 장면: 쪽 장면, 책장 넘김(넘기는 장 꼬리), 중철선 건너기(가운데 꼬리), 사이, 접지 펼침, 맨 뒷장 */
  const sc = { page: 0, turn: 0, gut: 0, gap: 0, fold: 0, last: 0 };
  E.secs.forEach(S => { if (S.issue) { sc.page++; if (S.leaf != null && S.turn) sc.turn++; if (S.gut) sc.gut++; } else if (S.id.startsWith('gap')) sc.gap++; else if (S.id in sc) sc[S.id]++; });
  const issues = new Set(E.secs.filter(S => S.issue).map(S => S.issue)).size;
  const pages = E.secs.filter(S => S.issue).reduce((a, S) => a + (pageKey(S) === 'p45' ? 2 : 1), 0);
  const ratio = document.documentElement.scrollHeight / Math.max(1, window.innerHeight);
  return { nums, tags, band, bandMax, plate, plateMax, plateLines: plates.length, sample, sc, scenes: Object.values(sc).reduce((a, b) => a + b, 0), issues, pages, ratio };
}
SC((() => {
  const T = 12, WT = 1.3;
  const KEYS = [['조회', () => CNT.q], ['연 문서', () => CNT.docs], ['채택', () => CNT.adopted], ['버림', () => CNT.dropped]];
  const leg = n => (Number.isFinite(n) ? 2 * n : 40); /* 한 건 = 2px(기본 배율에서 세계 1 = 화면 1px) */
  let QA = 0.25, QB = 0.7;
  const lay = e => {
    const listW = e.phone ? 0 : Math.min(38 * 16, 0.52 * e.W), free = e.W - listW, compact = e.phone || free < 660;
    return { gap: compact ? 86 : 150, cw: compact ? 52 : 70, free, listW };
  };
  const Lmax = () => Math.max(...KEYS.map(([, f]) => leg(f())));
  /* 철사 머리(크라운) 높이: q 0.4에 가장 긴 다리 끝이 종이 윗면, 0.6에 밑면을 뚫고 나옴, 0.8에 머리가 종이에 닿음 */
  function crownY(q, Lm) {
    const y0 = -Lm - 36, y1 = -1 - Lm, y2 = T + 1 - Lm;
    if (q < 0.4) return lerp(y0, y1, ease(q / 0.4));
    if (q < 0.6) return lerp(y1, y2, (q - 0.4) / 0.2);
    if (q < 0.8) return lerp(y2, 0, ease((q - 0.6) / 0.2));
    return 0;
  }
  /* 철사 한 토막: 멀리선 선, 가까이선 망점 그늘 진 원통 */
  function wire(ctx, v, ax, ay, bx, by, dashed) {
    const w = v.L(WT);
    if (w < 7 || dashed) { wline(ctx, v, [ax, ay, bx, by], Math.max(1.1, w), BLUE, dashed ? [5, 4] : null); return; }
    const dx = bx - ax, dy = by - ay, n = Math.hypot(dx, dy) || 1, nx = -dy / n * WT / 2, ny = dx / n * WT / 2;
    const P = [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]];
    ctx.save(); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y)))); ctx.closePath();
    ctx.fillStyle = PAPER; ctx.fill(); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    wht(ctx, v, BLUE, 15, WT / 7, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], (wx, wy) => { const d = Math.abs(((wx - ax) * -dy + (wy - ay) * dx) / n) / (WT / 2); return (WT / 7) * 0.5 * Math.sqrt(clamp(0.12 + 0.85 * d * d)); }, { seed: 5 });
    ctx.restore();
    ctx.strokeStyle = BLUE; ctx.lineWidth = Math.max(1, Math.min(4, w * 0.03)); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(v.X(x), v.Y(y)) : ctx.moveTo(v.X(x), v.Y(y)))); ctx.closePath(); ctx.stroke();
  }
  /* 철사 끝이 헤친 섬유(「망점」 배율) */
  function torn(ctx, v, x, y) {
    if (v.k < 18) return;
    const R = rng(91); ctx.strokeStyle = BLUE; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.8, v.k * 0.012);
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const s = R() < 0.5 ? -1 : 1, oy = (R() - 0.7) * WT * 2.2, ox = s * WT * (0.55 + R() * 0.25), len = WT * (0.4 + R() * 1.1), bend = WT * (0.2 + R() * 0.5);
      const sx = x + ox, sy = y + oy; if (sy < 0 || sy > T) continue;
      ctx.moveTo(v.X(sx), v.Y(sy)); ctx.quadraticCurveTo(v.X(sx + s * bend), v.Y(sy + len * 0.5), v.X(sx + s * bend * 1.6), v.Y(sy + len));
    }
    ctx.stroke();
  }
  return {
    id: 'last', ...IG, no: '끝', title: '맨 뒷장', sub: 'thanks to · 참고 문헌 · 제작 기록', kind: 'flow', len: [220, 200], noSpread: true,
    th: [[0.68, 4]],
    gnum: { text: String(CNT.q), unit: '건', kind: '기록', cap: `조회 수 · 다리 한 건 = ${XN('2px')}`, at: 'l', ink: p => inv(QA, lerp(QA, QB, 0.3), p), show: p => { const q = inv(QA, QB, p); return q < 0.15 || q > 0.85; } },
    cams: e => {
      const b = baseOf(e), S = E.byId.last, H = e.H, h = S && S.hh ? S.hh : (e.phone ? 2 : 2.2) * H, L = lay(e);
      const pAt = top => clamp((H - top) / (H + h));
      QA = e.phone ? pAt(0.45 * H) : pAt(0.25 * H);
      QB = e.phone ? pAt(-0.15 * H) : clamp((h - 2) / (H + h));
      if (QB < QA + 0.05) QB = Math.min(1, QA + 0.05);
      const last = E.byId.last; if (last) last.sc.th[0][0] = lerp(QA, QB, 0.97);
      const z0 = 1 / b, gx = 1.5 * L.gap, sx = e.phone ? 0.5 * e.W : L.free * 0.5, fy = e.phone ? 0.42 : 0.74;
      const base = [gx + (0.5 * e.W - sx), (0.5 - fy) * H, z0];
      const Lm = Lmax(), zD = (0.55 * Math.min(e.W, H)) / (5 * b), tx = -L.cw / 2;
      const tip = q => [tx, crownY(q, Lm) + Lm, zD], at = q => lerp(QA, QB, q);
      return [[0, ...base], [QA, ...base], [at(0.4), ...tip(0.4)], [at(0.5), ...tip(0.5)], [at(0.6), ...tip(0.6)], [at(0.72), ...base], [Math.max(at(0.72) + 0.001, 1), ...base]];
    },
    flowHTML() {
      const D = PN(String(CNT.docs));
      const thanks = TXT.thanks.map(s => `<li>${esc(s).replace('{D}', D)}</li>`).join('');
      const rows = SRC.adopted.map(s => `<tr role="row" id="ref-${s.fn}"><td role="cell" class="b-n">${s.fn}</td><td role="cell" class="b-t">${esc(s.title)}</td><td role="cell" class="b-p">${esc(s.publisher)}</td><td role="cell" class="b-g">${s.grade}등급</td><td role="cell" class="b-u"><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.url)}</a></td><td role="cell" class="b-d">${esc(s.date)}</td><td role="cell" class="b-a">열람 ${PN(esc(SRC.accessDate))}</td></tr>`).join('');
      const dc = SRC.discarded.map(d => `${esc(d.title)}(${esc(d.publisher)}) — ${esc(d.why)}`).join(' / ');
      return `<div class="endcol">
<section class="thanks" aria-labelledby="h-thx"><h3 id="h-thx">thanks to</h3><ol>${thanks}</ol></section>
<section class="bib" aria-labelledby="h-bib"><h3 id="h-bib">참고 문헌 ${PN(String(SRC.adopted.length))}건</h3>
<p class="bibhead">조사일 ${PN(esc(RD))}. 조사일 기준이야. 그 뒤 일은 여기 없어</p>
<table class="bibt" role="table" aria-labelledby="h-bib"><thead class="sr" role="rowgroup"><tr role="row"><th role="columnheader" scope="col">번호</th><th role="columnheader" scope="col">문서명</th><th role="columnheader" scope="col">발행 기관</th><th role="columnheader" scope="col">등급</th><th role="columnheader" scope="col">주소</th><th role="columnheader" scope="col">발행일·최종 수정일</th><th role="columnheader" scope="col">열람일</th></tr></thead><tbody role="rowgroup">${rows}</tbody></table>
<p class="grades">등급: 1 개발사 공식 문서 · 2 개발사 발표문 · 3 제3자 측정</p></section>
<section class="rec" aria-labelledby="h-rec"><h3 id="h-rec">제작 기록</h3>
<h4>만들 때 센 것</h4>
<dl class="recl">
<div><dt>조회</dt><dd>${PN(String(CNT.q))}건(묶음 ${PN(String(QRY.batches.length))}번)</dd></div>
<div><dt>연 문서</dt><dd>${PN(String(CNT.docs))}건</dd></div>
<div><dt>채택 출처</dt><dd>${PN(String(CNT.adopted))}건 · 1등급 ${PN(String(CNT.g1))} · 2등급 ${PN(String(CNT.g2))} · 3등급 ${PN(String(CNT.g3))}</dd></div>
<div><dt>버린 문서</dt><dd>${PN(String(CNT.dropped))}건: ${dc}</dd></div>
<div><dt>제원표</dt><dd>조회한 칸 ${PN(String(CNT.cq))} · 확인한 칸 ${PN(String(CNT.cc))} · 빈 칸 ${PN(String(CNT.ce))} (칸 ${CN(String(V.cells.length))})</dd></div>
<div><dt>문서 속 지시문</dt><dd>${PN(String(CNT.instr))}건. ${esc(QRY.embeddedInstructions.how)}</dd></div>
<div><dt>안 센 것</dt><dd><ul>${SRC.notCounted.map(s => `<li>${esc(s)}</li>`).join('')}</ul></dd></div>
<div><dt>조사일</dt><dd>${PN(esc(RD))}</dd></div>
</dl>
<h4>이 페이지가 지금 센 것</h4>
<dl class="recl" id="liveRec"></dl>
<p class="colophon">서체 Gasoek One · Gowun Batang · IBM Plex Mono / 잉크 <span class="ink ink-p">#ff4f9a</span> 핑크 · <span class="ink ink-b">#1f6fb2</span> 블루 / 종이 #ece4d2 / 이 진은 단일 HTML 파일로 찍혔음</p>
</section></div>`;
    },
    init(S) {
      KEYS.forEach(([n, f], i) => { const c = f(); lab(S, 'k' + i, Number.isFinite(c) ? `${n} ${PN(String(c))}건` : `${n} <span class="tg tg-unk">집계 안 됨</span>`, 'c'); });
      S.liveEl = S.flowc.querySelector('#liveRec');
    },
    measure(S) {
      const c = liveCount(), r = c.nums;
      S.live = c;
      S.liveEl.innerHTML = `<div><dt>호</dt><dd>${CN(String(c.issues))}권</dd></div>
<div><dt>쪽</dt><dd>${CN(String(c.pages))}쪽</dd></div>
<div><dt>장면</dt><dd>${CN(String(c.scenes))}개 = 쪽 장면 ${CN(String(c.sc.page))} · 책장 넘김 ${CN(String(c.sc.turn))} · 중철선 건너기 ${CN(String(c.sc.gut))} · 사이 ${CN(String(c.sc.gap))} · 접지 펼침 ${CN(String(c.sc.fold))} · 맨 뒷장 ${CN(String(c.sc.last))}</dd></div>
<div><dt>띠지 글</dt><dd>${CN(fmtN(c.band))}자(공백 포함, 가장 긴 줄 ${CN(String(c.bandMax))}자)</dd></div>
<div><dt>판 문구</dt><dd>${CN(String(c.plateLines))}줄 ${CN(fmtN(c.plate))}자(가장 긴 줄 ${CN(String(c.plateMax))}자)</dd></div>
<div><dt>견본 글</dt><dd>${CN(String(c.sample))}자</dd></div>
<div><dt>화면의 숫자</dt><dd>조사 ${CN(String(r.조사))} · 파생 ${CN(String(r.파생))} · 센 값 ${CN(String(r.센))} · 제작 기록 ${CN(String(r.기록))}. 설명용 ${CN(String(r.설명))}개는 따로(맨 뒷장 빼고 셈)</dd></div>
<div><dt>꼬리표</dt><dd>각주 있음 ${CN(String(c.tags.fn))} · 출처 기억 안 남 ${CN(String(c.tags.mem))} · 내 생각 ${CN(String(c.tags.think))} · 모름 ${CN(String(c.tags.unk))}</dd></div>
<div><dt>제원표</dt><dd>조회한 칸 ${CN(String(CNT.cq))} · 확인한 칸 ${CN(String(CNT.cc))} · 빈 칸 ${CN(String(CNT.ce))}</dd></div>
<div><dt>문서 길이</dt><dd>화면 높이의 ${CN(c.ratio.toFixed(1))}배(이 창 기준)</dd></div>`;
    },
    draw(L, ctx, v, cp, S) {
      const q = inv(QA, QB, cp), Lw = lay(E), Lm = Lmax(), c = crownY(q, Lm);
      if (L === 'near') {
        /* 자: 머리(0)에서 다리 쪽으로, 10건마다 눈금 */
        if (v.k > 3) return;
        const rx = -0.62 * Lw.gap, top = c, n = Math.max(40, Math.ceil(Lm / 20) * 10);
        wline(ctx, v, [rx, top, rx, top + 2 * n], 1, BLUE);
        for (let k = 0; k <= n; k += 5) wline(ctx, v, [rx, top + 2 * k, rx + (k % 10 ? 5 : 10), top + 2 * k], 1, BLUE);
        for (let k = 0; k <= n; k += 20) wtext(ctx, v, String(k), rx - 6, top + 2 * k + 5, 16, F_MONO, BLUE, 'right');
        wtext(ctx, v, '건', rx - 6, top + 2 * n + 24, 16, F_MONO, BLUE, 'right');
        return;
      }
      const x0 = -Lw.gap * 0.9, x1 = Lw.gap * 3.9;
      /* 다리와 머리 */
      const bend = q < 0.86 ? 0 : cp < S.sc.th[0][0] ? 80 * ease(inv(0.86, 0.97, q)) : 80 + 10 * confirm(S, 0, cp);
      KEYS.forEach(([, f], i) => {
        const n = f(), Lg = leg(n), dashed = !Number.isFinite(n), x = i * Lw.gap, hw = Lw.cw / 2;
        wire(ctx, v, x - hw, c, x + hw, c, dashed);
        [-1, 1].forEach(s => {
          const lx = x + s * hw, end = c + Lg;
          if (bend <= 0 || end <= T || dashed) { wire(ctx, v, lx, c, lx, end, dashed); return; }
          const r = end - T, a = bend * D2R, yb = T + WT * (s < 0 ? 0.6 : 1.8);
          wire(ctx, v, lx, c, lx, yb, false);
          wire(ctx, v, lx, yb, lx - s * Math.sin(a) * r, yb + Math.cos(a) * r, false);
        });
      });
      /* 종이(옆에서 본 단면): 철사가 지나가는 자리가 비치게 곱하기로 */
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      wrect(ctx, v, x0, 0, x1 - x0, T, PAPER);
      ctx.restore();
      if (v.k > 4) fibers(ctx, v, [x0, 0, x1, T], 1.3, 0.85);
      if (v.k > 8) { roughBar(ctx, v, x0, -0.02, x1, 0.02, 0.05, BLUE, 3); roughBar(ctx, v, x0, T - 0.02, x1, T + 0.02, 0.05, BLUE, 4); }
      else wrect(ctx, v, x0, 0, x1 - x0, T, BLUE, 0.8);
      /* 가장 긴 다리 끝이 섬유를 헤침 */
      const iL = KEYS.reduce((m, [, f], i) => (leg(f()) > leg(KEYS[m][1]()) ? i : m), 0), tipY = c + leg(KEYS[iL][1]());
      if (tipY > -2 && tipY < T + 3 && bend === 0) torn(ctx, v, iL * Lw.gap - Lw.cw / 2, tipY);
    },
    dom(cp, S) {
      const q = inv(QA, QB, cp), Lw = lay(E), on = (q < 0.3 || q > 0.7) && (!E.phone || cp < QB + 0.02);
      KEYS.forEach((k, i) => placeLab(S, 'k' + i, i * Lw.gap, T + 26, on, 0, 0));
      /* 폰: 목록이 무대를 덮어 올라오면 머리글·숫자는 비킴(띠지는 남음) */
      if (E.phone) { const covered = cp > QB + 0.04; if (covered !== S.covered) { S.covered = covered; S.fr.classList.toggle('under', covered); } }
    },
    alt: cp => { const q = inv(QA, QB, cp); return q < 0.35 ? `스테이플 네 개가 종이 위에 다리를 곧게 세우고 서 있다. 다리 길이는 제작 기록 넷: 조회 ${CNT.q}건, 연 문서 ${CNT.docs}건, 채택 ${CNT.adopted}건, 버림 ${CNT.dropped}건(한 건에 2px)` : q < 0.65 ? '가장 긴 철사 끝이 종이 섬유를 헤치며 뚫고 들어간다' : q < 0.95 ? '머리가 종이에 닿고, 뚫고 나온 다리가 뒤에서 안쪽으로 접힌다. 가장 짧은 다리는 종이 안에 머문다' : '스테이플 넷이 물렸다. 목록은 처음부터 다 찍혀 있다'; }
  };
})());
