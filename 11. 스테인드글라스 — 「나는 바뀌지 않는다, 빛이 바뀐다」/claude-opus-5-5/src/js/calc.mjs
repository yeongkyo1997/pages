// 계산 값 공용 함수: build.mjs가 정적 글자를 만들 때와 페이지가 같은 식을 쓸 때 함께 쓴다.
// 날짜는 UTC 자정 기준으로만 다룬다. 연월만 공시된 기준 시점은 그 달 말일로 읽는다.
export const DAY_MS = 86400000;

export function parseDay(s) {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(s));
  if (!m) return NaN;
  const y = +m[1], mo = +m[2];
  return m[3] ? Date.UTC(y, mo - 1, +m[3]) : Date.UTC(y, mo, 0);
}

export function isoDay(ms) {
  const d = new Date(ms);
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

export function monthEnd(ym) { return isoDay(parseDay(ym)); }

// b − a (일)
export function daysDiff(a, b) { return Math.round((parseDay(b) - parseDay(a)) / DAY_MS); }

export function addDays(s, n) { return isoDay(parseDay(s) + n * DAY_MS); }

export function group3(n) {
  const neg = n < 0; const s = String(Math.abs(Math.trunc(n)));
  let out = '';
  for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) out += ','; out += s[i]; }
  return (neg ? '−' : '') + out;
}

// 소수 자리 d까지, 뒤 0은 지우지 않는다(표기 그대로)
export function fmt(n, d = 0) {
  const neg = n < 0; const a = Math.abs(n);
  const r = d > 0 ? a.toFixed(d) : String(Math.round(a));
  const [i, f] = r.split('.');
  return (neg ? '−' : '') + group3(+i) + (f ? '.' + f : '');
}

// 소수 자리 d까지 반올림하되 뒤 0은 지운다
export function fmtTrim(n, d = 2) {
  const r = fmt(n, d);
  return r.includes('.') ? r.replace(/0+$/, '').replace(/\.$/, '') : r;
}

export function ratio(a, b) { return a / b; }
