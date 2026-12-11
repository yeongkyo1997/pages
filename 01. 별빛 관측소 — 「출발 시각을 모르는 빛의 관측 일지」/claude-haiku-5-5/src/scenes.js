/* 밤별 장면 표. 엔진(ENG)이 진행도 p와 손잡이 상태 S를 넣어 부른다. 날짜는 Date를 쓰지 않고 계산한다. */
(function () {
  'use strict';
  var E = window.ENG, RES = E.RES, D = RES.derived || {};
  var TAU = Math.PI * 2;
  var MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  function dot(g, x, y, r, a) { g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
  function scatter(g, pts, k, col) {
    if (!pts.length) return;
    g.fillStyle = col;
    for (var i = 0; i < k && i < pts.length; i++) { var q = pts[(i * 7919) % pts.length]; g.fillRect(q[0], q[1], 1.6, 1.6); }
  }
  /* 그레고리력 일수(정수 계산). 기기 시계는 읽지 않는다. */
  function dfc(y, m, d) {
    y -= m <= 2 ? 1 : 0;
    var era = Math.floor(y / 400), yoe = y - era * 400;
    var doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
    var doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
    return era * 146097 + doe;
  }
  function hz(i, j, t) { var h = Math.sin(i * 127.1 + j * 311.7 + t * 74.7) * 43758.5453; h -= Math.floor(h); return (h - 0.5) * 3.46; }
  function cellText(n) { var c = RES.cells[n - 1]; return c ? String(c.value) : ''; }
  function isoPairs(s) { var out = [], re = /(\d{4})-(\d{2})(?:-(\d{2}))?/g, m; while ((m = re.exec(s))) out.push([+m[1], +m[2], m[3] ? +m[3] : 1]); return out; }

  /* 제1야 */
  var S1 = {
    marks: [0.5],
    draw: function (g, W, H, p, S) {
      E.sky(g, W, H, p * 0.4, E.shake(), 0);
      E.ridge(g, W, H);
      var tk = Math.min(W * 0.07, H * 0.08, 52), cx = W * 0.5, cy = H * 0.5;
      var near = E.seg(p, 0.07, 0.16);
      g.fillStyle = '#d8d2c0';
      dot(g, W * 0.18, H * 0.62 - near * H * 0.12, 2.5, near);
      var days = D.c1c2 || 0, L = E.seg(p, 0.38, 0.47) * (days / 30) * tk;
      var ox = cx - 2.5 * tk, gx = cx + 2.5 * tk;
      g.strokeStyle = 'rgba(216,210,192,.9)'; g.lineWidth = 1;
      g.beginPath(); g.arc(ox, cy, 3, 0, TAU); g.stroke();
      g.setLineDash([3, 4]); g.beginPath(); g.arc(gx, cy, 10, 0, TAU); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(ox + 6, cy); g.lineTo(ox + 6 + L, cy); g.stroke();
      for (var k = 0; k <= 4; k++) { var x = ox + 6 + k * tk; g.beginPath(); g.moveTo(x, cy - 4); g.lineTo(x, cy + 4); g.stroke(); }
      var pts = E.glyph('1', W, H, Math.min(H * 0.62, W * 0.6));
      scatter(g, pts, Math.floor(pts.length * E.seg(p, 0.07, 0.25)), 'rgba(216,210,192,.7)');
      var vp = E.glyph(String(days), W, H, Math.min(H * 0.34, W * 0.46));
      scatter(g, vp, Math.floor(vp.length * E.seg(p, 0.55, 0.66)), 'rgba(216,210,192,.9)');
      E.out('n1-pick', ['가까운 별', '중간 별', '나의 별'][S.sel % 3]);
      E.out('n1-lag', '이 빛은 약 ' + days + '일 늦게 도착함(근사)');
    }
  };

  /* 제2야 */
  var S2 = {
    marks: [0.5],
    draw: function (g, W, H, p, S) {
      E.sky(g, W, H, p * 0.6 + S.hand * 0.5, E.shake(), 0);
      var R = Math.min(W, H) * 0.16, cx = W * 0.5, cy = H * 0.5;
      g.strokeStyle = 'rgba(216,210,192,.35)';
      g.setLineDash([2, 5]); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.setLineDash([]);
      var th = TAU * S.hand;
      g.fillStyle = '#d8d2c0';
      dot(g, cx + R * Math.cos(th), cy + R * Math.sin(th), 3, 1);
      var sweep = (D.c1c4 / 365) * TAU * E.seg(p, 0.25, 0.5);
      g.strokeStyle = 'rgba(216,210,192,.85)'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(cx, cy, R * 1.7, -Math.PI / 2, -Math.PI / 2 + sweep); g.stroke(); g.lineWidth = 1;
      E.out('n2-year', Math.round(S.hand * 26000) + '년 전(근사, 시뮬레이션용)');
    }
  };

  /* 제3야 */
  var PTS3 = null;
  function pts3() {
    if (PTS3) return PTS3;
    var r = E.mulberry(3), arr = [];
    for (var i = 0; i < 300; i++) { var t = r() * 600; arr.push([t, Math.sin(TAU * t) * 0.8 + (r() - 0.5) * 0.3]); }
    return (PTS3 = arr);
  }
  var S3 = {
    marks: [0.75],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var Pp = 0.8 + 0.4 * S.hand, arr = pts3(), n = Math.floor(arr.length * E.seg(p, 0, 0.7));
      var ph = [], vs = [], i, sum = 0;
      for (i = 0; i < n; i++) { ph.push((arr[i][0] / Pp) % 1); vs.push(arr[i][1]); sum += arr[i][1]; }
      var ratio = 0;
      if (n > 1) {
        var mean = sum / n, tot = 0;
        for (i = 0; i < n; i++) tot += (vs[i] - mean) * (vs[i] - mean);
        var groups = [];
        for (var b = 0; b < 10; b++) groups.push([]);
        for (i = 0; i < n; i++) groups[Math.min(9, Math.floor(ph[i] * 10))].push(vs[i]);
        var within = 0;
        groups.forEach(function (gr) {
          if (!gr.length) return;
          var m = gr.reduce(function (a, c) { return a + c; }, 0) / gr.length;
          gr.forEach(function (v) { within += (v - m) * (v - m); });
        });
        ratio = tot > 0 ? within / tot : 0;
      }
      E.out('n3-ratio', n > 1 ? ratio.toFixed(2) : '—');
      g.strokeStyle = 'rgba(216,210,192,.3)';
      g.beginPath(); g.moveTo(W * 0.08, H * 0.5); g.lineTo(W * 0.68, H * 0.5); g.stroke();
      g.fillStyle = '#d8d2c0';
      for (i = 0; i < n; i++) dot(g, W * 0.08 + ph[i] * W * 0.6, H * 0.5 - vs[i] * H * 0.22, 1.5, 0.85);
      var fee = E.seg(p, 0.5, 0.75);
      g.strokeStyle = 'rgba(216,210,192,.5)';
      g.beginPath(); g.moveTo(W * 0.85, H * 0.8); g.lineTo(W * 0.85, H * 0.2); g.stroke();
      dot(g, W * 0.85, H * 0.8 - (E.cell(8) / 0.5) * H * 0.6 * fee, 4, fee);
      dot(g, W * 0.85, H * 0.8 - (E.cell(9) / 0.5) * H * 0.6 * fee, 4, fee);
    }
  };

  /* 제4야 */
  var LN4 = [0.06, 0.12, 0.19, 0.25, 0.31, 0.37, 0.44, 0.5, 0.56, 0.62, 0.68, 0.73, 0.79, 0.85, 0.91, 0.96];
  var J4 = ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'X', 'S'];
  var S4 = {
    marks: [0.4, 0.5],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var cy = H * 0.42, close = E.seg(p, 0.08, 0.18);
      var band = E.seg(p, 0.18, 0.30) * W * 0.84, bx = (W - band) / 2;
      g.fillStyle = '#d8d2c0';
      if (p < 0.2) dot(g, W * 0.5, cy, 2.5, 1 - close * 0.5);
      if (close > 0 && close < 1) {
        var sw = W * 0.5 * (1 - close);
        g.strokeStyle = 'rgba(122,31,26,.9)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(W * 0.5 - sw, cy - H * 0.22); g.lineTo(W * 0.5 - sw, cy + H * 0.22);
        g.moveTo(W * 0.5 + sw, cy - H * 0.22); g.lineTo(W * 0.5 + sw, cy + H * 0.22); g.stroke(); g.lineWidth = 1;
      }
      g.strokeStyle = 'rgba(216,210,192,.35)'; g.strokeRect(bx, cy - 14, band, 28);
      var K = Math.floor(1000 * E.seg(p, 0.30, 0.40));
      g.fillStyle = 'rgba(216,210,192,.75)';
      for (var i = 0; i < K; i++) g.fillRect(bx + ((i * 0.618034) % 1) * band, cy - 12 + ((i * 0.381966) % 1) * 24, 1.2, 1.2);
      var rv = E.seg(p, 0.6, 0.8), sharp = 0;
      g.strokeStyle = 'rgba(5,7,13,' + (0.9 * rv).toFixed(3) + ')'; g.lineWidth = 1.5;
      for (var k = 0; k < 16; k++) {
        if (J4[k] !== 'S') continue;
        sharp++;
        var x = bx + band * LN4[k];
        g.beginPath(); g.moveTo(x, cy - 14); g.lineTo(x, cy + 14); g.stroke();
      }
      g.lineWidth = 1; g.strokeStyle = 'rgba(216,210,192,' + (0.6 * rv).toFixed(3) + ')';
      for (k = 0; k < 16; k++) {
        if (J4[k] !== 'S') continue;
        var x2 = bx + band * LN4[k];
        g.beginPath(); g.moveTo(x2, cy + 30); g.lineTo(x2, cy + 44); g.stroke();
      }
      var cr = bx + band * S.hand;
      g.strokeStyle = 'rgba(216,210,192,.9)';
      g.beginPath(); g.moveTo(cr, cy - H * 0.2); g.lineTo(cr, cy + H * 0.2); g.stroke();
      g.strokeStyle = 'rgba(216,210,192,.85)'; g.beginPath();
      for (var xx = 0; xx <= band; xx += 4) {
        var pr = 0;
        for (k = 0; k < 16; k++) { if (J4[k] === 'S') { var dd = (bx + xx - (bx + band * LN4[k])) / 3; pr += Math.exp(-dd * dd); } }
        var yy = H * 0.86 - Math.min(pr, 1) * H * 0.08;
        if (xx === 0) g.moveTo(bx, yy); else g.lineTo(bx + xx, yy);
      }
      g.stroke();
      E.out('n4-count', String(Math.round(sharp * rv)) + '/16');
    }
  };

  /* 제5야 */
  var MEM5 = null;
  function members5() {
    if (MEM5) return MEM5;
    var known = cellText(26).replace(/^\d+건:\s*/, '').split(' · ').map(function (t) {
      var i = t.lastIndexOf(' ');
      return { name: t.slice(0, i), date: t.slice(i + 1) };
    });
    var total = (RES.cells[4] && RES.cells[4].num) || known.length;
    var r = E.mulberry(5), list = [], field = [];
    for (var i = 0; i < total; i++) {
      list.push({ x: 0.12 + 0.76 * r(), y: 0.22 + 0.6 * r(), vx: 0.07 + 0.01 * r(), vy: -0.04 + 0.01 * r(), d: known[i] ? known[i].date : null, n: known[i] ? known[i].name : null });
    }
    for (i = 0; i < 90; i++) field.push({ x: r(), y: r(), vx: (r() - 0.5) * 0.12, vy: (r() - 0.5) * 0.12 });
    var earliest = Infinity, endD = dfc(2026, 12, 11);
    known.forEach(function (k) { var pr = isoPairs(k.date)[0]; var v = dfc(pr[0], pr[1], pr[2]); if (v < earliest) earliest = v; });
    MEM5 = { list: list, field: field, earliest: earliest, endD: endD, known: known, total: total };
    return MEM5;
  }
  var S5 = {
    marks: [0.7],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var M = members5(), tau = S.hand * 5, i;
      g.fillStyle = 'rgba(216,210,192,.6)';
      M.field.forEach(function (f) { dot(g, (f.x + f.vx * tau) * W, (f.y + f.vy * tau) * H, 1.2, 0.5); });
      var span = M.endD - M.earliest;
      M.list.forEach(function (m, idx) {
        var x = (m.x + m.vx * tau) * W, y = (m.y + m.vy * tau) * H;
        g.strokeStyle = 'rgba(216,210,192,.45)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(x - m.vx * W * 0.6, y - m.vy * H * 0.6); g.lineTo(x, y); g.stroke();
        var pr = m.d ? 0.3 + 0.4 * ((dfc.apply(null, isoPairs(m.d)[0]) - M.earliest) / span) : 0.7;
        if (m.d) {
          var f = E.seg(p, pr, pr + 0.04);
          g.strokeStyle = 'rgba(216,210,192,' + (0.9 * f).toFixed(3) + ')';
          g.beginPath(); g.moveTo(x - 46 * f, y - 30 * f); g.lineTo(x, y); g.stroke();
          dot(g, x, y, 3, f);
        } else {
          var f2 = E.seg(p, 0.7, 0.74);
          g.setLineDash([2, 3]); g.strokeStyle = 'rgba(216,210,192,' + (0.8 * f2).toFixed(3) + ')';
          g.beginPath(); g.arc(x, y, 6, 0, TAU); g.stroke(); g.setLineDash([]);
        }
        g.lineWidth = 1;
      });
      E.out('n5-days', D.c1first + ' (가장 이른 공개일부터)');
      E.out('n5-count', '구성원 ' + M.known.length + '명 날짜 확인, ' + (M.total - M.known.length) + '명 날짜 없음');
      void i;
    }
  };

  /* 제6야 */
  var J6 = [{ x: 0.22, shift: 0, j: '겹침' }, { x: 0.40, shift: 8, j: '짧은 어긋남' }, { x: 0.60, shift: 60, j: '긴 어긋남' }, { x: 0.78, shift: 80, j: '긴 어긋남' }];
  var S6 = {
    marks: [0.5],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(216,210,192,.3)';
      g.strokeRect(W * 0.08, H * 0.3, W * 0.84, H * 0.4);
      var mism = 0;
      J6.forEach(function (it, k) {
        var tx = W * it.x, ty = H * 0.45, sx = tx + it.shift * (W / 1440), sy = ty + (it.shift ? 10 : 0);
        g.strokeStyle = 'rgba(216,210,192,.85)';
        g.beginPath(); g.moveTo(tx - 6, ty); g.lineTo(tx + 6, ty); g.moveTo(tx, ty - 6); g.lineTo(tx, ty + 6); g.stroke();
        var mv = E.seg(p, 0.25, 0.75);
        g.fillStyle = '#d8d2c0'; dot(g, tx + (sx - tx) * mv, ty + (sy - ty) * mv, 2.5, 1);
        if (it.shift > 0) {
          mism++;
          var f = E.seg(p, 0.5 + k * 0.07, 0.6 + k * 0.07);
          g.strokeStyle = 'rgba(216,210,192,.9)';
          g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + (sx - tx) * f, ty + (sy - ty) * f); g.stroke();
        }
      });
      var rx = W * 0.08 + W * 0.84 * S.hand;
      g.strokeStyle = 'rgba(216,210,192,.5)';
      g.beginPath(); g.moveTo(rx, H * 0.3); g.lineTo(rx, H * 0.7); g.stroke();
      E.out('n6-count', mism + ' / ' + J6.length);
    }
  };

  /* 제7야 */
  var LAST7 = 54;
  var MARK7 = (function () {
    var idx = [];
    isoPairs(cellText(26)).concat(isoPairs(cellText(27))).forEach(function (pr) { idx.push((pr[0] - 2021) * 12 + (pr[1] - 9)); });
    return idx;
  })();
  var S7 = {
    marks: [0.5],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var n = 64, x0 = W * 0.1, pw = W * 0.8 / n, top = H * 0.2, hgt = H * 0.6;
      var passed = Math.floor(n * E.seg(p, 0, 0.9));
      var lo = 0, hi = n - 1, st;
      for (st = 0; st < S.step; st++) { var mid = (lo + hi) >> 1; if (mid <= LAST7) lo = mid; else hi = mid; }
      for (var i = 0; i < n; i++) {
        var x = x0 + i * pw;
        var dens = i <= LAST7 ? Math.max(0.25, Math.min(1, 1 - (i - 40) / 30)) : (i < 60 ? 0.12 : 0);
        var al = i < passed ? 0.3 : 1;
        g.strokeStyle = 'rgba(216,210,192,' + (0.35 * al).toFixed(3) + ')';
        g.strokeRect(x + 1, top, pw - 2, hgt);
        var cnt = Math.floor(120 * dens);
        g.fillStyle = 'rgba(216,210,192,' + (0.7 * al).toFixed(3) + ')';
        for (var j = 0; j < cnt; j++) g.fillRect(x + ((j * 0.381966 + i * 0.31) % 1) * (pw - 3), top + ((j * 0.618034 + i * 0.13) % 1) * hgt, 1.2, 1.2);
        if (S.step > 0 && (i === lo || i === hi)) { g.strokeStyle = 'rgba(122,31,26,.95)'; g.strokeRect(x - 1, top - 6, pw + 2, hgt + 12); }
      }
      g.strokeStyle = 'rgba(216,210,192,.9)';
      MARK7.forEach(function (m) { if (m >= 0 && m < n) { var mx = x0 + m * pw + pw / 2; g.beginPath(); g.moveTo(mx, top + hgt); g.lineTo(mx, top + hgt + 12); g.stroke(); } });
      E.out('n7-bs', S.step ? '탐색 ' + S.step + '번째: 띠는 ' + lo + '번째와 ' + hi + '번째 사이' : '탐색 전');
      E.out('n7-days', D.todayc2 + '일 (약 ' + (D.todayc2 / 30.44).toFixed(1) + '개월)');
    }
  };

  /* 제8야 */
  var S8 = {
    marks: [0.75],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var cx = W * 0.5, cy = H * 0.84, rx = W * 0.36, ry = H * 0.1;
      g.strokeStyle = 'rgba(216,210,192,.35)';
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke();
      var th = Math.PI * S.hand;
      g.fillStyle = '#d8d2c0';
      dot(g, cx + rx * Math.cos(th), cy + ry * Math.sin(th), 4, 1);
      var yrs = 1 + 15 * E.seg(p, 0, 0.9), sx = [0.2, 0.36, 0.55, 0.7, 0.26, 0.44, 0.62, 0.8], sy = [0.3, 0.42, 0.28, 0.38, 0.6, 0.52, 0.62, 0.56], far = [0, 0, 0, 0, 1, 1, 1, 1];
      for (var k = 0; k < 8; k++) {
        var amp = (far[k] ? 0.4 : 4) * Math.cos(th) * W * 0.004;
        var x = sx[k] * W + amp, y = sy[k] * H;
        dot(g, x, y, 2, 1);
        if (far[k] && yrs > 1) {
          var h = (0.5 / Math.sqrt(yrs)) * H * 0.12;
          g.strokeStyle = 'rgba(216,210,192,.6)';
          g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y + h); g.stroke();
        }
      }
      var sc = [];
      var n12 = E.cell(12) || {}, n13 = E.cell(13) || {};
      ['osworld', 'hle_no_tools', 'terminal_bench', 'frontiercode_main', 'swe_bench_pro'].forEach(function (kk) { if (typeof n12[kk] === 'number') sc.push(n12[kk] / 100); });
      ['gdpval_aa', 'aa_briefcase'].forEach(function (kk) { if (typeof n13[kk] === 'number') sc.push(n13[kk] / 2000); });
      sc.forEach(function (v, i) {
        var f = E.seg(p, 0.25 + i * 0.05, 0.4 + i * 0.05);
        var bxp = W * 0.62 + i * W * 0.045, base = H * 0.42, hh = H * 0.3 * v * f;
        g.strokeStyle = 'rgba(216,210,192,.5)'; g.strokeRect(bxp, base - H * 0.3, W * 0.03, H * 0.3);
        g.fillStyle = 'rgba(216,210,192,.85)'; g.fillRect(bxp, base - hh, W * 0.03, hh);
      });
      E.out('n8-count', sc.length + '건');
      E.out('n8-years', '누적 관측 ' + yrs.toFixed(1) + '년(근사)');
    }
  };

  /* 제9야 */
  var ST9 = (function () {
    var r = E.mulberry(9), arr = [];
    for (var k = 0; k < 12; k++) arr.push({ u: 0.12 + 0.76 * r(), v: 0.15 + 0.7 * r(), lam: k < 7 ? 2.2 + 1.2 * r() : 0.9 + 0.1 * r(), weak: k >= 7 });
    return arr;
  })();
  var S9 = {
    marks: [0.6],
    draw: function (g, W, H, p, S) {
      var T = S.T || 0, cols = E.SMALL ? 32 : 64, rows = Math.round(cols * 0.625);
      var cw = W / cols, ch = H / rows, bgk = (1 - 0.75 * E.seg(p, 0, 0.5)) * 0.12 * T, tt = Math.floor(T * 4);
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      for (var j = 0; j < rows; j++) {
        for (var i = 0; i < cols; i++) {
          var sig = 0;
          for (var k = 0; k < ST9.length; k++) {
            var du = i - ST9[k].u * cols, dv = j - ST9[k].v * rows;
            sig += ST9[k].lam * T * Math.exp(-(du * du + dv * dv) / 2.4);
          }
          var val = sig + bgk + Math.sqrt(sig + bgk + 0.01) * hz(i, j, tt);
          var a = Math.min(1, Math.max(0, val / 6));
          if (a > 0.02) { g.fillStyle = 'rgba(216,210,192,' + a.toFixed(3) + ')'; g.fillRect(i * cw, j * ch, cw - 1, ch - 1); }
        }
      }
      ST9.forEach(function (s, k) { if (s.weak) E.flag('n9-w' + (k - 6), s.lam * T >= 9); });
      E.out('n9-T', T.toFixed(1) + ' 초');
    }
  };

  /* 제10야 */
  var S10 = {
    marks: [0.44],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var R = Math.min(H * 0.3, W * 0.2), b = (S.hand * 2 - 1) * R;
      var mx = W * (0.1 + 0.8 * E.seg(p, 0, 0.4)), my = H * 0.5;
      var sx = W * 0.5, sy = H * 0.5 + b;
      g.strokeStyle = 'rgba(216,210,192,.5)';
      g.beginPath(); g.arc(mx, my, R, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(216,210,192,.08)'; g.fill();
      var covered = Math.hypot(mx - sx, my - sy) < R;
      g.fillStyle = '#d8d2c0';
      if (!covered) dot(g, sx, sy, 2.5, 1);
      var z = Math.pow(10, 3 * E.seg(p, 0.48, 0.88));
      var px0 = W * 0.1, py0 = H * 0.9, sp = Math.min(W * 0.05, 40) * z;
      g.strokeStyle = 'rgba(216,210,192,.6)';
      g.beginPath(); g.moveTo(px0, py0); g.lineTo(sx, sy); g.stroke();
      for (var t = 0; t < 40; t++) {
        var tx = px0 + t * sp;
        if (tx > W) break;
        g.beginPath(); g.moveTo(tx, py0 - 5); g.lineTo(tx, py0 + 5); g.stroke();
      }
      var rel = Math.abs(b) <= R ? (2 * Math.sqrt(1 - (b / R) * (b / R))).toFixed(2) : '스치지 않음';
      E.out('n10-T', Math.abs(b) <= R ? '가려진 길이 ' + rel + ' × 달 반지름 (설명용)' : rel);
      E.out('n10-days', String(D.todayc2));
    }
  };

  /* 제11야 */
  var ST11A = [], ST11B = [];
  (function () {
    var r = E.mulberry(11), k;
    for (k = 0; k < 420; k++) ST11A.push([r(), r()]);
    for (k = 0; k < 420; k++) ST11B.push(ST11A[k]);
    for (k = 0; k < 7; k++) ST11B.push([r(), r()]);
  })();
  var S11 = {
    marks: [0.5],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var dx = 12 * (1 - p), ang = (2 * Math.PI / 180) * (1 - p), cx = W * 0.5, cy = H * 0.5, sc = Math.min(W, H) * 0.9;
      var c = Math.cos(ang), s = Math.sin(ang), k;
      var A = [], B = [];
      for (k = 0; k < 420; k++) A.push([(ST11A[k][0] - 0.5) * sc, (ST11A[k][1] - 0.5) * sc]);
      for (k = 0; k < ST11B.length; k++) {
        var px = (ST11B[k][0] - 0.5) * sc, py = (ST11B[k][1] - 0.5) * sc;
        B.push([px * c - py * s + dx, px * s + py * c]);
      }
      var shown = S.blink ? B : A;
      g.fillStyle = '#d8d2c0';
      for (k = 0; k < shown.length; k++) g.fillRect(cx + shown[k][0], cy + shown[k][1], 1.5, 1.5);
      g.strokeStyle = 'rgba(122,31,26,.95)'; g.lineWidth = 1;
      var rings = 0;
      for (k = 0; k < B.length; k++) {
        var near = false;
        for (var m = 0; m < A.length; m++) {
          var ex = A[m][0] - B[k][0], ey = A[m][1] - B[k][1];
          if (ex * ex + ey * ey < 9) { near = true; break; }
        }
        if (!near) { rings++; g.beginPath(); g.arc(cx + B[k][0], cy + B[k][1], 7, 0, TAU); g.stroke(); }
      }
      E.out('n11-rings', String(rings));
      E.out('n11-count', String(S.count));
    }
  };

  /* 제12야 */
  var S12 = {
    marks: [0.25],
    draw: function (g, W, H, p, S) {
      g.fillStyle = '#05070d'; g.fillRect(0, 0, W, H);
      var jit = 0.2 + 2.2 * S.hand, cx = W * 0.5, cy = H * 0.5;
      var ox = Math.sin(p * 40) * jit * 6, oy = Math.cos(p * 33) * jit * 6;
      for (var r = 1; r <= 4; r++) { g.strokeStyle = 'rgba(216,210,192,' + (0.5 / r).toFixed(3) + ')'; g.beginPath(); g.arc(cx + ox, cy + oy, r * 14, 0, TAU); g.stroke(); }
      g.fillStyle = '#d8d2c0';
      dot(g, cx + ox, cy + oy, 3, 1);
      var closeN = Math.max(0, Math.min(8, Math.floor((jit - 1.5) * 4 + 1)));
      var slat = H * 0.05;
      for (var k = 0; k < closeN; k++) {
        g.fillStyle = 'rgba(216,210,192,.08)';
        g.fillRect(0, k * slat, W, slat - 2);
        g.strokeStyle = 'rgba(216,210,192,.35)';
        g.strokeRect(0.5, k * slat + 0.5, W - 1, slat - 3);
      }
      E.out('n12-rms', jit.toFixed(2));
      E.out('n12-closed', closeN + '장');
    }
  };

  /* 마지막 칸: 조견판 */
  var SL = {
    marks: [0.6],
    draw: function (g, W, H, p, S) {
      E.sky(g, W, H, p * 0.2 + (S.day / 365) * TAU * 0.5, E.shake(), 0);
      var cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.36;
      g.strokeStyle = 'rgba(216,210,192,.5)';
      g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
      g.beginPath(); g.arc(cx, cy, R * 0.8, 0, TAU); g.stroke();
      for (var d = 0; d < 365; d++) {
        var a = (d / 365) * TAU + (-S.day / 365) * TAU;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke();
      }
      for (var h = 0; h < 24; h++) {
        var ah = (h / 24) * TAU + (-S.hour / 24) * TAU;
        g.beginPath(); g.moveTo(cx + Math.cos(ah) * R * 0.58, cy + Math.sin(ah) * R * 0.58); g.lineTo(cx + Math.cos(ah) * R * 0.8, cy + Math.sin(ah) * R * 0.8); g.stroke();
      }
      g.save();
      g.beginPath(); g.ellipse(cx, cy, R * 0.3, R * 0.18, 0, 0, TAU); g.clip();
      E.sky(g, W, H, (S.day / 365) * TAU * 0.3, 0, 0);
      g.restore();
      if (S.set) {
        var mo = 0, dd = S.day + 1;
        while (dd > MONTH[mo]) { dd -= MONTH[mo]; mo++; }
        E.out('last-val', (mo + 1) + '월 ' + dd + '일 ' + S.hour + '시 (독자가 맞춤, 저장되지 않음)');
      } else {
        E.out('last-val', '( )');
      }
    }
  };

  window.SCENES = { n1: S1, n2: S2, n3: S3, n4: S4, n5: S5, n6: S6, n7: S7, n8: S8, n9: S9, n10: S10, n11: S11, n12: S12, last: SL };
})();
