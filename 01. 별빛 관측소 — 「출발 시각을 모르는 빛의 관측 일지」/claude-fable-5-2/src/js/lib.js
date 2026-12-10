var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var TAU = Math.PI * 2, INK = '#05070d', PAPER = '#d8d2c0', RED = '#7a1f1a';
function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
function c01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function lerp(a, b, t) { return a + (b - a) * t; }
function sm(t) { t = c01(t); return t * t * (3 - 2 * t); }
function seg(p, a, b) { return c01((p - a) / (b - a)); }
function sseg(p, a, b) { return sm((p - a) / (b - a)); }
function kf(p, k, lg) {
  if (p <= k[0][0]) return k[0][1];
  for (var i = 1; i < k.length; i++) if (p <= k[i][0]) {
    var a = k[i - 1], b = k[i], t = sm((p - a[0]) / (b[0] - a[0]));
    return lg ? Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), t)) : lerp(a[1], b[1], t);
  }
  return k[k.length - 1][1];
}
function rng(s) {
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    var t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function h2(a, b) {
  var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function gss(r) { return Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(TAU * r()); }
var GA = 1, DARK = '#16171b';
function pa(a) { a *= GA; return 'rgba(216,210,192,' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')'; }
function ia(a) { a *= GA; return 'rgba(5,7,13,' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')'; }
function ra(a) { a *= GA; return 'rgba(122,31,26,' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')'; }
function da(a) { a *= GA; return 'rgba(22,23,27,' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')'; }
function ln(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r < 0 ? 0 : r, 0, TAU); c.stroke(); }
function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r < 0 ? 0 : r, 0, TAU); c.fill(); }
function FS(px, kind) { return (kind === 'm' ? '400 ' : kind === 'b' ? '700 ' : '400 ') + px.toFixed(1) + 'px ' + (kind === 'm' || kind === 'b' ? '"Space Mono","Noto Serif KR",monospace' : kind === 'p' ? '"Nanum Pen Script",cursive' : '"Noto Serif KR","Nanum Myeongjo",serif'); }
function tx(c, s, x, y, px, kind, col, al, bl) { c.font = FS(px, kind); c.fillStyle = col; c.textAlign = al || 'left'; c.textBaseline = bl || 'alphabetic'; c.fillText(s, x, y); }
function spring(t) { return t <= 0 ? 0 : 1 - Math.exp(-10 * t) * Math.cos(16 * t); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
var VDN = { ok: '성표 대조', mem: '육안 기억', self: '자기 평가', na: '관측되지 않음' };
function vdh(v, src) {
  var h = '<span class="vd" data-vd="' + v + '">' + VDN[v] + '</span>';
  if (src && src.length) h += '<span class="sn">' + src.map(function (n) { return '<a class="sref" href="#s' + n + '">' + n + '</a>'; }).join('') + '</span><span class="rd">열람 ' + D.SURVEY.slice(5) + '</span>';
  return h;
}
function vdt(v, src) { return VDN[v] ? '「' + VDN[v] + '」' + (src && src.length ? ' ' + src.join('·') : '') : ''; }
function fill(t, dv) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return dv[k] == null ? m : dv[k]; }); }
