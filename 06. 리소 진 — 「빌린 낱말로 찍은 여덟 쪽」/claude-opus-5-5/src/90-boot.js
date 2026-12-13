/* ───────── 90-boot: 무대 세우기 ───────── */
'use strict';
(function boot() {
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  E.reduce = !!(mq && mq.matches);
  E.stage = $('#stage');
  E.L.far.cv = $('#cvFar'); E.L.mid.cv = $('#cvMid'); E.L.near.cv = $('#cvNear'); E.spineCv = $('#cvSpine');
  [E.L.far.cv, E.L.mid.cv, E.L.near.cv, E.spineCv].forEach(setupCanvas);

  /* 화질 세 단계: 코어 수·메모리로 첫 단계를 고르고, 무거운 프레임이 이어지면 frame()이 한 단계씩 내림 */
  const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4, small = window.innerWidth <= 720;
  E.q = cores >= 8 && mem >= 8 ? 2 : cores >= 4 && mem >= 4 ? (small ? 1 : 2) : cores >= 4 || mem >= 4 ? 1 : 0;
  E.dprCap = [1, 1.5, 2][E.q];
  root.dataset.q = E.q;

  /* 낮은 가로 화면(높이 500 미만)과 동작 줄이기는 핀을 풀고 정지 그림 */
  const lowLand = () => window.innerWidth > window.innerHeight && window.innerHeight < 500;

  build();
  lastW = window.innerWidth;
  measure();
  initTOC();
  initTurner();
  $('#tocX').addEventListener('click', () => { if ($('#toc').classList.contains('open')) $('#ind').click(); });

  if (E.reduce || lowLand()) staticOn();
  else { initIO(); requestAnimationFrame(frame); }

  /* 무대 크기는 ResizeObserver로 따라감. 다시 짓는 건 창 너비가 바뀔 때만 */
  const onRO = () => { if (!E.staticMode && lowLand()) { staticOn(); return; } if (!E.staticMode) onResize(); };
  if ('ResizeObserver' in window) new ResizeObserver(onRO).observe(E.stage);
  else window.addEventListener('resize', onRO);
  window.addEventListener('scroll', () => { E.dirty = true; }, { passive: true });
  if (mq && mq.addEventListener) mq.addEventListener('change', e => { if (e.matches && !E.staticMode) { E.reduce = true; staticOn(); } });

  /* 서체가 다 오면 다시 재고(망점 글자 캐시도 비움) 한 번 더 그림 */
  const refit = () => { if (E.staticMode) return; measure(true); E.dirty = true; };
  if (document.fonts) {
    const want = ['400 40px "Gasoek One"', '400 40px "Gowun Batang"', '700 40px "Gowun Batang"', '400 40px "IBM Plex Mono"', '500 40px "IBM Plex Mono"'];
    Promise.all(want.map(f => document.fonts.load(f, '가나다 0123456789').catch(() => 0))).then(() => document.fonts.ready).then(refit);
    let ft = 0;
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { clearTimeout(ft); ft = setTimeout(refit, 250); });
  }

  function staticOn() {
    goStatic();
    /* 정지 그림 모드에선 루프가 안 도니 호·쪽 표시는 구간이 화면에 들 때 바꿈 */
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const S = E.secs[+e.target.dataset.i]; if (S) { E.cur = S; updIndicator(S); } } }), { rootMargin: '-45% 0px -45% 0px' });
      E.secs.forEach(S => io.observe(S.el));
    }
  }
})();
