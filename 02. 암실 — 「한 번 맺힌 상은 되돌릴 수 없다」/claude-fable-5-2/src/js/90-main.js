// 시작: 뼈대 → 장면 → 글꼴 → 버퍼 → 루프 하나
TIER = pickTier();
buildDOM(); setupScenes(); stripInit(); countAll(); initEngine();
(function () {
  const go = () => {
    if (ready) return;
    if (RM) rmInit(); else rebuild(true);
    ready = true; countAll(); touch(); refreshDyn();
    if (!RM) requestAnimationFrame(frame);
  };
  const fs = document.fonts, text = document.body.textContent.replace(/\s+/g, ' ');
  if (!fs || !fs.load) { go(); return; }
  // 문장 잠상과 거대한 시각·수치의 마스크는 서체에서 뜬다. 서체가 온 뒤에 만든다(3.5초까지 기다린다).
  let late = false;
  const all = Promise.all(['300', '400', '500', '600'].map((w) => fs.load(w + ' 20px "Hahmlet"', text)).concat(['400', '500'].map((w) => fs.load(w + ' 20px "IBM Plex Mono"', text)))).catch(() => null);
  Promise.race([all, new Promise((r) => setTimeout(() => { late = true; r(); }, 3500))]).then(go, go);
  all.then(() => { if (!late || !ready) return; if (RM) { buildBuffers(); SCN.forEach((s) => { if (s.def.layout) s.def.layout(s); }); rmRefresh(); } else rebuild(true); });
})();
