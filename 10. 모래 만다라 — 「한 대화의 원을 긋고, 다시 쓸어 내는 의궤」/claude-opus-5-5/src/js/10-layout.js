// 자리의 위치를 재고, 스크롤 위치에서 지금 장면(자리, p)과 도설 칸을 정한다.
const PL = DATA.places.map((p, i) => ({ ...p, i, el: null, stage: null, lbls: null, labelEls: {}, hotEls: {}, top: 0, h: 0 }));
const KEY = {};
PL.forEach((p) => { KEY[p.key] = p.i; });
let docH = 0;

function bindPlaces() {
  for (const p of PL) {
    p.el = document.getElementById('pl-' + p.i);
    p.stage = p.el.querySelector('.stage');
    p.lbls = p.el.querySelector('.lbls');
    if (p.lbls) {
      p.lbls.querySelectorAll('.lbl').forEach((e) => { p.labelEls[e.dataset.k] = e; });
      p.lbls.querySelectorAll('.hot').forEach((e) => { p.hotEls[e.dataset.k] = e; });
    }
  }
}

// 한 자리 안의 띠가 겹치면(좁은 화면에서 줄이 늘 때) 앞의 띠를 위로 당긴다. 크기가 바뀔 때만 읽고 쓴다.
function fitBands() {
  for (const p of PL) {
    const bs = Array.from(p.el.querySelectorAll('.bands > .band'));
    for (const e of bs) e.style.marginTop = '';
    if (bs.length < 2 || E.static) continue;
    const rs = bs.map((e) => ({ e, t0: e.offsetTop, t: e.offsetTop, h: e.offsetHeight })).sort((a, b) => a.t - b.t);
    for (let k = rs.length - 2; k >= 0; k--) {
      const a = rs[k], c = rs[k + 1];
      const over = a.t + a.h + 10 - c.t;
      if (over > 0) { a.t -= over; a.e.style.marginTop = `${Math.round(a.t - a.t0)}px`; }
    }
  }
}
function measure() {
  const sy = window.scrollY;
  for (const p of PL) {
    const r = p.el.getBoundingClientRect();
    p.top = r.top + sy;
    p.h = r.height;
  }
  docH = document.documentElement.scrollHeight;
}

// 장면 하나: { i, p } (p는 핀 자리의 p, 흐름 자리의 장면 p)
function flowP(pl, s) { return (E.vh - (pl.top - s)) / (E.vh + pl.h); }
function endOf(i) { return { i, p: 1 }; }
function sceneAt(s) {
  const vh = E.vh;
  let main = null, box = null;
  // 들어오는 핀 자리의 도설 칸
  for (const pl of PL) {
    if (pl.kind !== 'pin' || pl.i === 0) continue;
    const st = pl.top - s; // 무대 윗변의 화면 위치
    if (st > 0 && st < vh) {
      const w = E.vw * E.kb, h = E.vh * E.kb;
      box = { i: pl.i, p: 0, rect: { x: (E.vw - w) / 2, y: st + (vh - h) / 2, w, h }, grow: 0 };
      break;
    }
  }
  for (const pl of PL) {
    if (pl.kind !== 'pin') continue;
    const a = pl.top, b = pl.top + pl.h - vh;
    if (s >= a && s <= b) {
      const p = clamp((s - a) / Math.max(1, b - a));
      if (p < 0.06 && pl.i > 0) {
        const g = ease(p / 0.06);
        const w = E.vw * E.kb, h = E.vh * E.kb;
        const r0 = { x: (E.vw - w) / 2, y: (vh - h) / 2, w, h };
        box = { i: pl.i, p, grow: g, rect: { x: lerp(r0.x, 0, g), y: lerp(r0.y, 0, g), w: lerp(r0.w, E.vw, g), h: lerp(r0.h, E.vh, g) } };
        main = prevScene(pl.i);
      } else {
        main = { i: pl.i, p };
        box = null;
      }
      return { main, box };
    }
  }
  // 흐름 자리
  let pick = null;
  for (const pl of PL) {
    if (pl.kind === 'pin') continue;
    const fp = flowP(pl, s);
    if (fp > 0 && fp < 1) {
      const sp = Math.min(fp / 0.75, 1);
      if (!pick) pick = { i: pl.i, p: sp };
      else if (pick.p >= 1) pick = { i: pl.i, p: sp };
    }
  }
  if (pick) return { main: pick, box };
  // 핀과 핀 사이: 앞 자리의 끝
  let last = 0;
  for (const pl of PL) if (pl.top <= s) last = pl.i;
  if (s < 0) return { main: { i: 0, p: 0 }, box: null };
  return { main: endOf(last), box };
}
function prevScene(i) { return endOf(i - 1); }

// 세 겹: 원경 τ 0.20, 중경 τ 0.12, 근경 τ 0.08. 단위는 화면 높이.
const LAYERS = [
  { name: 'far', tau: 0.2, u: 0, ctx: null, cv: null, dirty: true, scene: null, rest: false },
  { name: 'mid', tau: 0.12, u: 0, ctx: null, cv: null, dirty: true, scene: null, rest: false },
  { name: 'near', tau: 0.08, u: 0, ctx: null, cv: null, dirty: true, scene: null, rest: false },
];
function smoothLayers(target, dt) {
  const tu = target / Math.max(1, E.vh);
  for (const L of LAYERS) {
    const d = tu - L.u;
    // 차례에서 건너뛰거나 끝으로 갈 때(화면 여섯 장 넘게)는 따라 날지 않고 그 자리에 곧바로 선다
    if (Math.abs(d) < 0.0005 || Math.abs(d) > 6) { if (L.u !== tu) { L.u = tu; L.dirty = true; } L.rest = Math.abs(d) < 0.0005; }
    else { L.u += d * (1 - Math.exp(-dt / L.tau)); L.dirty = true; L.rest = false; }
  }
}

// IntersectionObserver: 보이는 자리와 앞뒤 한 자리만 움직인다(위아래 25% 여유).
const VIS = new Set();
let io = null;
function observe() {
  io = new IntersectionObserver((ents) => {
    for (const e of ents) {
      const i = Number(e.target.dataset.i);
      if (e.isIntersecting) VIS.add(i); else VIS.delete(i);
    }
  }, { rootMargin: '25% 0px 25% 0px' });
  PL.forEach((p) => io.observe(p.el));
}
function nearVisible(i) { return VIS.has(i) || VIS.has(i - 1) || VIS.has(i + 1); }
