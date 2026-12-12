// 문턱의 충격: 스프링(초과 약 12.6%, 0.5초 안에 정착)과 무대 밀기(4-8px).
const ZETA = 0.55, OMEGA = 14.5, OMD = OMEGA * Math.sqrt(1 - ZETA * ZETA);
function springX(t) {
  if (!(t >= 0)) return 0;
  if (t > 1.2) return 1;
  const e = Math.exp(-ZETA * OMEGA * t);
  return 1 - e * (Math.cos(OMD * t) + (ZETA * OMEGA / OMD) * Math.sin(OMD * t));
}
function shakeY(t) {
  if (!(t >= 0) || t > 1.2) return 0;
  return (Math.exp(-ZETA * OMEGA * t) * Math.sin(OMD * t)) / 0.4357;
}
const IMP = { t0: {}, nudges: [] };
function hit(key, amp) {
  IMP.t0[key] = S.t;
  if (amp) IMP.nudges.push({ t0: S.t, amp });
  if (IMP.nudges.length > 6) IMP.nudges.shift();
}
// 박힌 지 얼마나 되었나(문턱을 건너뛰어 왔으면 이미 정착한 것으로 본다)
function landT(key) { const t = IMP.t0[key]; return t === undefined ? 9 : S.t - t; }
function landX(key) { return E.static ? 1 : springX(landT(key)); }
function nudgeNow() {
  if (E.static) return 0;
  let y = 0;
  for (const n of IMP.nudges) y += n.amp * shakeY(S.t - n.t0);
  return y;
}
function anyImpactLive() {
  for (const n of IMP.nudges) if (S.t - n.t0 < 1.2) return true;
  for (const k in IMP.t0) if (S.t - IMP.t0[k] < 1.2) return true;
  return false;
}
// 같은 자리 안에서 p가 문턱을 위로 건널 때만 충격. 자리가 바뀌면 문턱을 다시 센다.
const TH = { i: -1, p: 0 };
function checkThresholds(i, p) {
  if (E.static) return;
  if (TH.i !== i) { TH.i = i; TH.p = p; return; }
  const R = RIT[PL[i].key];
  if (R && R.th && p > TH.p) {
    for (const t of R.th) {
      if (TH.p < t[0] && p >= t[0]) hit(PL[i].key + ':' + t[0], t[1]);
    }
  }
  TH.p = p;
}
