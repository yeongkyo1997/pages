/* ===== boot ===== */
function runtimeCounts() {
  const L = s => Array.from(s.replace(/\s+/g, ' ').trim()).length;
  const st = $$('section.sc[data-kind="st"]').length, wm = $$('section.sc[data-kind="warm"]').length, all = $$('section.sc').length;
  dyn('nst', st); dyn('c_st', st + wm); dyn('nsc', all); dyn('c_sc', all);
  dyn('c_script', $$('.sline').reduce((a, el) => a + L(el.textContent), 0));
  dyn('c_ment', $$('.ment').reduce((a, el) => a + L(el.textContent), 0));
  dyn('c_chl', $$('.chl').reduce((a, el) => a + L(el.textContent), 0));
  dyn('c_len', (root.scrollHeight / (E.flow ? innerHeight : E.H)).toFixed(1));
  dyn('nlim', D.LIMITS.length); dyn('nfam', D.FAMILY.length); dyn('vill', D.VILLAGES.length); dyn('villd', D.VILLAGES.filter(v => v.d != null).length);
  for (const k of ['survey', 'derived', 'page', 'record', 'empty']) dyn('c_' + k, $$('[data-n="' + k + '"]').filter(el => E.flow || !el.closest('.sc:not(#ledger) .tbl')).length);
}
function boot() {
  tierInit(); root.classList.add('js');
  CV.far = $('#cf').getContext('2d'); CV.mid = $('#cm').getContext('2d'); CV.near = $('#cn').getContext('2d'); CV.dial = $('#cd').getContext('2d');
  E.flow = mqRM.matches || mqLand.matches; setup(); if (E.flow) flowInit(); inputs();
  for (const b of $$('[data-act]')) b.addEventListener(b.tagName === 'INPUT' ? 'input' : 'click', ev => { const sc = BY[b.closest('section').id], f = ACT[b.dataset.act]; if (f) f(b, sc, ev); E.dirty = true; if (E.flow && sc) { sc.drawn = false; flowSee(sc); } });
  for (const b of $$('[data-close]')) b.addEventListener('click', closePanels);
  const start = () => { measure(); if (E.flow) flowLayout(); if (!E.ready) { E.t0 = performance.now(); E.last = E.t0; E.ready = true; } runtimeCounts(); counts(); E.dirty = true; };
  setInterval(() => { dyn('elapsed', Math.floor((performance.now() - E.t0) / 60000)); }, 5000);
  window.__radio = { E, BY, SCN, nudge, markFound, jump };
  requestAnimationFrame(tick);
  const fl = document.fonts;
  if (fl && fl.load) { const ko = NZ + Object.values(D.LINES).join('') + '예열신호언어원거리밴드마감대역정파확인수청취기억소감불능0123456789', la = D.CHANNELS.map(c => c.line).join('') + D.ENGLISH_983;
    const want = [['400 24px "Jua"', ko], ['400 16px "Gothic A1"', ko], ['500 16px "Gothic A1"', ko], ['700 16px "Gothic A1"', ko], ['400 16px "IBM Plex Mono"', '0123456789.,%–—KMHz'], ['500 16px "IBM Plex Mono"', '0123456789'], ['400 16px "Noto Sans JP"', D.CHANNELS[2].line], ['400 16px "Noto Sans SC"', D.CHANNELS[3].line], ['400 16px "Noto Sans"', la]];
    let done = false; const go = () => { if (done) return; done = true; start(); };
    Promise.all(want.map(w => fl.load(w[0], w[1]).catch(() => 0))).then(go, go); setTimeout(go, 2600);
    if (fl.ready) fl.ready.then(() => { setTimeout(() => { if (E.ready) { measure(); if (E.flow) flowLayout(); runtimeCounts(); counts(); } }, 400); });
  } else start();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
