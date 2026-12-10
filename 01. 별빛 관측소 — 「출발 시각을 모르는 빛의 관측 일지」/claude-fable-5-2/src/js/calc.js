// 날짜 셈과 숫자 표기. 기기 시계를 읽지 않는다: 문자열로 받은 날짜만 셈한다.
function dnum(s) {
  var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +(s.slice(8, 10) || 1);
  if (m <= 2) y -= 1;
  var era = Math.floor(y / 400), yoe = y - era * 400;
  var doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
function ddiff(a, b) { return dnum(a) - dnum(b); }
function mdiff(a, b) { return (+a.slice(0, 4) - +b.slice(0, 4)) * 12 + (+a.slice(5, 7) - +b.slice(5, 7)); }
function doy0(s) { return dnum(s) - dnum(s.slice(0, 4) + '-01-01'); }
function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function mdOf(day) {
  var ml = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], m = 0;
  day = ((Math.round(day) % 365) + 365) % 365;
  while (day >= ml[m]) { day -= ml[m]; m++; }
  return [m + 1, day + 1];
}
// 파생 값: 조사 값에서 페이지가 계산함 (빌드도 같은 함수를 불러 글자 수를 점검함)
function derive(D) {
  var V = D.V, S = D.SURVEY, c = D.CMP, k = [0, 0, 0], i;
  for (i = 0; i < c.length; i++) k[c[i].k]++;
  return { d12: ddiff(V.d1, V.d2), ds2: ddiff(S, V.d2), ds1: ddiff(S, V.d1), d14: ddiff(V.d1, V.d4), d31: ddiff(V.d3, V.d1), d1f: ddiff(V.d1, V.first), dsf: ddiff(S, V.first),
    ms2: mdiff(S, V.ym2), r98: V.pout / V.pin, r67: V.ctx / V.out, r611: V.ctx / V.pctx, c622: fmt(V.ctx * V.cpt), pct: (Math.round(D.MAKING.confirmed / D.MAKING.asked * 1000) / 10).toFixed(1),
    cmpN: c.length, cmpD: k[1] + k[2], cmp0: k[0], cmp1: k[1], cmp2: k[2], evN: D.EVALS.length, sealN: D.SEALED.length, memN: D.CLUSTER.length, grainN: fmt(V.ctx / 1000) };
}
