// 동작 줄이기(와 높이 500px 미만 가로 화면): 핀을 풀고 흐름으로 둔다. 공정마다 정지 그림, 경과가 정보인 행은 다섯 컷.
const RMV = { W: 800, H: 500, D: 1.25, ver: 1, oc: [],
  five: ['prep', 'door', 'contact', 'focus', 'expose', 't1', 'dev', 'test', 'compare', 't2', 'fix', 'light', 't3', 'out'],
  ps: { expose: [0.2, 0.31, 0.5, 0.7, 0.8], fix: [0, 19 / 75, 37 / 75, 56 / 75, 1], out: [0, 0.25, 0.5, 0.79, 1] },
  cap: { expose: ['첫 고리 하나', '고리 10개', '고리 1,000개', '고리 10만 개', '7번 값 ' + nf(N.out) + ' 토큰'],
    test: ['가림판을 덮은 시험 띠', '첫 단이 열림', '세 단이 열림', '네 단이 열림', '다섯 단 모두 펼침'],
    fix: ['0초 · 정지액에 든 인화지', '19초 · 첫 줄 정착 중', '37초 · 첫 줄 고정', '56초 · 세 줄 고정', '75초 · 다섯 줄 모두 고정'] },
  one: { dry: '줄에 펴 둔 프린트 다섯 장. 뒷면 메모는 아래에 적어 둔다' } };
function rmStill(s, st) {   // 정지 그림 한 컷: 같은 장면 표를 같은 보간기로 읽어, 돌려 쓰는 캔버스 둘에 그린 뒤 옮긴다
  const A = RMV.oc[0], B = RMV.oc[1], G = s.g0 + Math.min(st.p, 0.99999);
  const F = { W: RMV.W, H: RMV.H, S1, dpr: RMV.D, G: [G, G, G], now: 0, dt: 0.016, v: 0, sy: null, still: true, cf: A.ctx, cm: B.ctx };
  let keep = null;
  if (s.id === 'fix') { keep = ST.fix.slice(); const t = 75 * st.p; for (let i = 0; i < 5; i++) if (keep[i] !== 3) ST.fix[i] = t >= 15 + 12 * (i + 1) ? 2 : t >= 15 + 12 * i ? 1 : 0; }
  STILL = true; NOW = 0;
  try { render(F); } finally { if (keep) { for (let i = 0; i < 5; i++) ST.fix[i] = keep[i]; PP.key = ''; } }
  const x = st.cv.getContext('2d'); x.drawImage(A.cv, 0, 0, st.cv.width, st.cv.height); x.drawImage(B.cv, 0, 0, st.cv.width, st.cv.height);
}
function rmRender(s) { if (!s.st || s._rv === RMV.ver) return; s._rv = RMV.ver; s.st.forEach((st) => rmStill(s, st)); }
function rmRefresh() {   // 버튼은 결과로 곧바로 바뀐다
  RMV.ver++; for (let f = 1; f <= 12; f++) paintFrame(f); refreshDyn();
  SCN.forEach((s) => { if (s.def.rmSync) s.def.rmSync(s); });
  SCN.forEach((s) => { if (s.near) rmRender(s); });
}
function rmInit() {
  document.body.classList.add('rm');
  W = RMV.W; H = RMV.H; DPR = RMV.D; MOB = false; STRIP = 0; SAT = 0; STILL = true;
  layoutWorld(); buildBuffers();
  RMV.oc = [0, 1].map(() => { const cv = document.createElement('canvas'); cv.width = RMV.W * RMV.D; cv.height = RMV.H * RMV.D; return { cv, ctx: cv.getContext('2d') }; });
  SCN.forEach((s) => { if (s.def.layout) s.def.layout(s); });
  SCN.forEach((s) => { if (s.pin || !s.fc) return; const hd = $('.hd', s.fc), g = $('.gb .gn', s.sec); if (g) s.fc.insertBefore(g, hd); s.labels.forEach((o) => { if (o.el.parentNode === s.win) s.fc.insertBefore(o.el, $('.rec', s.fc)); }); });
  makeSpots();
  FR.seen.fill(true, 1); ST.clockMin = ROWT[0]; ST.clockMax = clockAt(BY.out.g0 + 0.999);   // 정지 그림은 공정 전체를 다 지난 것으로 친다
  SCN.forEach((s) => { if (s.def.rm) s.def.rm(s); if (s.def.rmSync) s.def.rmSync(s); });
  ['stripfix', 'contact', 'focus', 'expose', 't1', 'dev', 'test', 'compare', 't2', 'fix'].forEach((id) => BY[id].sec.classList.add('dk'));
  SCN.forEach((s) => {
    if (s.r.wall) return;
    const five = RMV.five.indexOf(s.id) >= 0, ps = five ? (RMV.ps[s.id] || [0, 0.25, 0.5, 0.75, 1]) : [1], al = s.r.alts;
    const host = el('div', { class: 'stills' + (five ? '' : ' one') });
    s.st = ps.map((p, k) => {
      const cap = five ? (RMV.cap[s.id] ? RMV.cap[s.id][k] : al[k]) : RMV.one[s.id] || al[al.length - 1];
      const fg = el('figure'), cv = el('canvas', { role: 'img', width: five ? 560 : 1000, height: five ? 350 : 625, 'aria-label': s.r.t + ' ' + s.r.name + ': ' + cap });
      fg.appendChild(cv); fg.appendChild(el('figcaption', null, esc(cap))); host.appendChild(fg); return { p, cv };
    });
    const box = s.sf || s.fc; box.insertBefore(host, $('.rec', box));
  });
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver((es) => { es.forEach((e) => { const s = SCN[+e.target.dataset.i]; if (!s) return; s.near = e.isIntersecting; if (s.near) rmRender(s); }); }, { rootMargin: '60% 0px 60% 0px' });
    SCN.forEach((s) => io.observe(s.sec));
  } else SCN.forEach((s) => { s.near = true; rmRender(s); });
  let raf = 0; const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; rmRefresh(); }); };
  $('#main').addEventListener('click', later); $('#main').addEventListener('keyup', later); $('#main').addEventListener('pointerup', later);
  for (let f = 1; f <= 12; f++) paintFrame(f);
  $$('.rec').forEach((d) => { d.open = true; });
  // 숨겨 둔 표와 잠상의 문장은 흐름 속에 눈에 보이게 둔다
  $$('.xt').forEach((e) => { e.className = 'tw ctw'; });
  $$('.sf > p.vh').forEach((e) => { e.className = 'band'; });
  const ord = $('#order'), first = $('#r-prep'); if (ord && first) first.insertBefore(ord, first.firstChild);
  measure(); refreshDyn();
}
