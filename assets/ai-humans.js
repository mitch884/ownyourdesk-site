/*! Own Your Desk — AI concierge portraits. Self-contained: no network, fonts, images or audio.
 *  window.OYDHumans = { PERSONAS, MOODS, mount, setMood, setTalking, setTalkingByEl, get }
 *  Artwork space is 480 x 600. Key light: upper left, warm. Rim light: right, brand indigo.
 */
(function (global) {
  'use strict';
  if (global.OYDHumans || typeof document === 'undefined') return;

  /* ------------------------------------------------------------------ personas */

  var PERSONAS = [
    {
      id: 'ava', name: 'Ava', role: 'VIP Concierge',
      line: 'Welcome. I will show you how every message reaches one desk.',
      palette: { skin: '#F0C6AC', hair: '#6B4430', outfit: '#16294A', accent: '#4C6FFF', glow: '#3A5BD9' }
    },
    {
      id: 'marcus', name: 'Marcus', role: 'Support Director',
      line: 'Ten minutes of intake. Live within one business day.',
      palette: { skin: '#8E5A3E', hair: '#17110F', outfit: '#2A3750', accent: '#3A5BD9', glow: '#4C6FFF' }
    },
    {
      id: 'sofia', name: 'Sofia', role: 'Onboarding Specialist',
      line: 'You keep admin access and your data. I look after the rest.',
      palette: { skin: '#D9A07A', hair: '#2A1A16', outfit: '#EDF0F5', accent: '#4C6FFF', glow: '#5B7BE8' }
    }
  ];

  /* Rendering detail kept apart from the public persona data. */
  var LOOKS = {
    ava: {
      seed: 11, hw: 85, jw: 66, jy: 294, chin: 346, cw: 31, neck: 37, yaw: 0.22,
      skin: ['#FBDCC6', '#F0C4A9', '#D99F83'], shade: '#A65F48', deep: '#7A3B2C', light: '#FFF3E6', blush: '#E0705F', blushO: 0.17,
      iris: ['#8FB0B4', '#4E7A84', '#1D3A46'], brow: '#5A3A2A', browW: 6.2, browO: 0.72,
      lash: '#22130F', lashes: true, lid: '#A9705C',
      lipU: '#B4504F', lipL: '#CB6A66', lipHi: '#FFD9D0', lipLine: '#6E2427', mw: 27, lipT: 1,
      noseW: 14, eyeW: 44, eyeUp: 12.8, eyeLow: 6.4, tilt: 3.2
    },
    marcus: {
      seed: 29, hw: 88, jw: 74, jy: 299, chin: 356, cw: 36, neck: 54, yaw: -0.2,
      skin: ['#B27A56', '#8F5B3E', '#5E3626'], shade: '#40200F', deep: '#2A130B', light: '#F0BE92', blush: '#8E3A24', blushO: 0.18,
      iris: ['#7A4A2A', '#4A2918', '#1E0F0A'], brow: '#150D0A', browW: 9, browO: 0.86,
      lash: '#120A08', lashes: false, lid: '#5A3222',
      lipU: '#74402F', lipL: '#9A5C48', lipHi: '#E3AF97', lipLine: '#34150E', mw: 30, lipT: 1.12,
      noseW: 19, eyeW: 42, eyeUp: 10.6, eyeLow: 5.8, tilt: 1.6
    },
    sofia: {
      seed: 47, hw: 86, jw: 67, jy: 292, chin: 345, cw: 29, neck: 38, yaw: 0.16,
      skin: ['#EDBE98', '#D8A07A', '#B0744F'], shade: '#83452B', deep: '#56281A', light: '#FFE6CB', blush: '#C4523F', blushO: 0.18,
      iris: ['#A9713C', '#6B3E1E', '#2C160C'], brow: '#281713', browW: 7.4, browO: 0.82,
      lash: '#140B0A', lashes: true, lid: '#83492F',
      lipU: '#9A3537', lipL: '#B94C4A', lipHi: '#FFC9BC', lipLine: '#53161B', mw: 29, lipT: 1.16,
      noseW: 15, eyeW: 45, eyeUp: 12.8, eyeLow: 6.2, tilt: 4
    }
  };

  /* smile 0-1, open 0-1, brow = raise px, inner = inner-brow lift px, lid = eye aperture,
     squint = lower lid lift, yaw/pitch = head -1..1, roll = degrees, gx/gy = gaze -1..1 */
  var MOODS = {
    neutral:   { smile: 0.22, open: 0,    brow: 0,    inner: 0,    lid: 1,    squint: 0.05, yaw: 0,    pitch: 0,    roll: 0,    gx: 0,    gy: 0 },
    warm:      { smile: 0.55, open: 0,    brow: 1,    inner: 0.4,  lid: 0.98, squint: 0.2,  yaw: 0,    pitch: 0,    roll: 1,    gx: 0,    gy: 0 },
    happy:     { smile: 1,    open: 0.24, brow: 2.4,  inner: 0.6,  lid: 0.92, squint: 0.48, yaw: 0,    pitch: -0.1, roll: 1.8,  gx: 0,    gy: 0 },
    thinking:  { smile: 0.16, open: 0,    brow: 2.4,  inner: -1.8, lid: 0.92, squint: 0.16, yaw: 0.34, pitch: -0.3, roll: -2.6, gx: 0.6,  gy: -0.6 },
    listening: { smile: 0.36, open: 0,    brow: 2.6,  inner: 1,    lid: 1.05, squint: 0.06, yaw: -0.1, pitch: 0.12, roll: 3.4,  gx: 0,    gy: 0 },
    surprised: { smile: 0.42, open: 0.4,  brow: 6,    inner: 1,    lid: 1.18, squint: 0,    yaw: 0,    pitch: -0.18, roll: 0,   gx: 0,    gy: 0 },
    concerned: { smile: 0.02, open: 0,    brow: 0.6,  inner: 3.6,  lid: 0.96, squint: 0.12, yaw: 0,    pitch: 0.16, roll: 2.6,  gx: 0,    gy: 0 },
    confident: { smile: 0.66, open: 0,    brow: 0.6,  inner: -0.8, lid: 0.92, squint: 0.26, yaw: 0.1,  pitch: -0.16, roll: -1.2, gx: 0,   gy: 0 }
  };
  var ALIAS = {
    idle: 'neutral', calm: 'neutral', 'default': 'warm', friendly: 'warm', welcome: 'warm', smile: 'happy', joy: 'happy',
    excited: 'happy', delighted: 'happy', delight: 'happy', celebrate: 'happy', think: 'thinking', focused: 'thinking', focus: 'thinking',
    listen: 'listening', attentive: 'listening', curious: 'listening', surprise: 'surprised', wow: 'surprised',
    empathy: 'concerned', empathetic: 'concerned', sad: 'concerned', proud: 'confident', assured: 'confident'
  };

  /* ------------------------------------------------------------------- helpers */

  var CX = 240, EYE_Y = 217, EYE_DX = 39, MOUTH_Y = 299, uidN = 0;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var f = function (n) { return Math.round(n * 100) / 100; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  function seeded(s) {
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* Mirror an absolute M/L/C/Z path around the centre line. */
  function mirror(d) {
    var i = 0;
    return d.replace(/-?\d+(\.\d+)?/g, function (n) { return i++ % 2 ? n : f(480 - n); });
  }
  /* Flat cubic guide [x,y, c1,c2,p, ...] to path data. */
  function curve(g, cont) {
    var s = (cont ? 'L' : 'M') + f(g[0]) + ' ' + f(g[1]);
    for (var i = 2; i < g.length; i += 6) {
      s += 'C' + f(g[i]) + ' ' + f(g[i + 1]) + ' ' + f(g[i + 2]) + ' ' + f(g[i + 3]) + ' ' + f(g[i + 4]) + ' ' + f(g[i + 5]);
    }
    return s;
  }
  function reversed(g) {
    var o = [];
    for (var i = g.length - 2; i >= 0; i -= 2) o.push(g[i], g[i + 1]);
    return o;
  }

  /* ------------------------------------------------------------------ art kit */

  function Kit(uid, look) {
    this.uid = uid; this.look = look; this.defs = []; this.soft_ = {}; this.rnd = seeded(look.seed);
  }
  Kit.prototype.ref = function (n) { return 'url(#' + this.uid + n + ')'; };
  Kit.prototype.lin = function (n, x1, y1, x2, y2, stops) {
    this.defs.push('<linearGradient id="' + this.uid + n + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stopList(stops) + '</linearGradient>');
    return this.ref(n);
  };
  Kit.prototype.rad = function (n, cx, cy, r, stops) {
    this.defs.push('<radialGradient id="' + this.uid + n + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + stopList(stops) + '</radialGradient>');
    return this.ref(n);
  };
  /* Airbrush dab: a feathered ellipse. Far cheaper to animate than a blur filter. */
  Kit.prototype.dab = function (cx, cy, rx, ry, color, o, rot, attrs) {
    var k = 's' + color.slice(1);
    if (!this.soft_[k]) {
      this.soft_[k] = 1;
      this.defs.push('<radialGradient id="' + this.uid + k + '">' + stopList([[0, color, 1], [0.3, color, 0.78], [0.62, color, 0.3], [0.84, color, 0.07], [1, color, 0]]) + '</radialGradient>');
    }
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + this.ref(k) + '" opacity="' + o + '"' +
      (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + (attrs ? ' ' + attrs : '') + '/>';
  };
  /* Feathered line built from stacked strokes. */
  Kit.prototype.softLine = function (d, color, w, o) {
    var s = '';
    [[1, 0.05], [0.86, 0.07], [0.72, 0.09], [0.58, 0.11], [0.45, 0.13], [0.32, 0.15], [0.2, 0.17], [0.1, 0.16]].forEach(function (l) {
      s += '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + f(w * l[0]) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (o * l[1]).toFixed(3) + '"/>';
    });
    return s;
  };
  /* Lock of hair: body between two guide curves, then many interpolated strands. */
  Kit.prototype.lock = function (a, b, n, fill, tones, o) {
    o = o || {};
    var r = this.rnd, s = '<path d="' + curve(a) + curve(reversed(b), true) + 'Z" fill="' + fill + '"/>', i, j, t, g, w, tone, jit = o.jitter || 2.4;
    for (i = 0; i < n; i++) {
      t = clamp((i + r() * 0.9) / n, 0.01, 0.99);
      g = [];
      var jx = (r() - 0.5) * jit, jy = (r() - 0.5) * jit;
      for (j = 0; j < a.length; j++) g.push(mix(a[j], b[j], t) + (j > 1 ? (j % 2 ? jy : jx) * (j / a.length) : 0));
      tone = tones[Math.floor(r() * tones.length)];
      w = 0.5 + r() * (o.width || 1.5);
      s += '<path d="' + curve(g) + '" fill="none" stroke="' + tone + '" stroke-width="' + f(w) + '" stroke-linecap="round" opacity="' + f(0.22 + r() * 0.5) + '"/>';
    }
    return s;
  };
  function stopList(st) {
    return st.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? '' : ' stop-opacity="' + s[2] + '"') + '/>';
    }).join('');
  }

  /* ----------------------------------------------------------- dynamic geometry */

  function facePath(L, jaw) {
    var h = L.hw, w = L.jw, y = L.jy + jaw * 0.5, c = L.chin + jaw;
    function half(s) {
      return [[CX + s * h * 0.68, 92, CX + s * h, 138, CX + s * h, 200], [CX + s * h, 240, CX + s * (w + 10), y - 26, CX + s * w, y], [CX + s * (w - 13), y + 27, CX + s * L.cw, c, CX, c]];
    }
    var R = half(1), Q = half(-1);
    return 'M' + CX + ' 92' + R.map(function (p) { return 'C' + p.map(f).join(' '); }).join('') +
      'C' + [Q[2][2], Q[2][3], Q[2][0], Q[2][1], Q[1][4], Q[1][5]].map(f).join(' ') +
      'C' + [Q[1][2], Q[1][3], Q[1][0], Q[1][1], Q[0][4], Q[0][5]].map(f).join(' ') +
      'C' + [Q[0][2], Q[0][3], Q[0][0], Q[0][1], CX, 92].map(f).join(' ') + 'Z';
  }

  function bez(p, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
  }

  /* s = -1 screen-left eye, 1 screen-right eye. */
  function eyePaths(L, s, aperture, squint) {
    var cx = CX + s * EYE_DX, w = L.eyeW / 2, y = EYE_Y;
    var ix = cx - s * w, iy = y + 2.6, ox = cx + s * w, oy = y - L.tilt * 0.55;
    var low = L.eyeLow * (1 - squint * 0.62);
    var up = mix(-low * 0.86, L.eyeUp, aperture);
    var U = [ix, iy, cx - s * w * 0.5, y - up * 1.02, cx + s * w * 0.38, y - up * 1.16, ox, oy];
    var D = [ix, iy, cx - s * w * 0.4, y + low * 1.05, cx + s * w * 0.55, y + low * 1.3, ox, oy];
    var th = L.lashes ? 3.6 : 2.4, wing = L.lashes ? 3.4 : 0.6;
    var o = {};
    o.eye = 'M' + f(ix) + ' ' + f(iy) + 'C' + U.slice(2).map(f).join(' ') + 'C' + [D[4], D[5], D[2], D[3], ix, iy].map(f).join(' ') + 'Z';
    o.lash = 'M' + f(ix) + ' ' + f(iy) + 'C' + U.slice(2, 6).map(f).join(' ') + ' ' + f(ox + s * wing) + ' ' + f(oy - wing * 0.55) +
      'C' + [cx + s * w * 0.44, y - up * 1.16 - th * 1.25, cx - s * w * 0.5, y - up * 1.02 - th * 0.8, ix, iy].map(f).join(' ') + 'Z';
    var cy = y - L.eyeUp * 1.0 - 4.6 + (1 - Math.min(aperture, 1)) * 3.2;
    o.crease = 'M' + f(ix + s * 2) + ' ' + f(iy - 5) + 'C' + [cx - s * w * 0.5, cy - 1, cx + s * w * 0.4, cy - 2.6, ox + s * 1.5, oy - 4.4].map(f).join(' ');
    o.lid = o.crease + 'L' + f(ox) + ' ' + f(oy) + 'C' + [U[4], U[5], U[2], U[3], ix, iy].map(f).join(' ') + 'Z';
    o.lower = 'M' + f(ix + s * 3) + ' ' + f(iy + 1.2) + 'C' + [D[2], D[3] + 0.5, D[4], D[5] + 0.5, ox, oy].map(f).join(' ');
    o.lashes = '';
    if (L.lashes) {
      for (var i = 0; i < 9; i++) {
        var t = 0.34 + i * 0.079, p = bez(U, t), len = 3 + i * 0.62, k = Math.min(aperture, 1);
        o.lashes += 'M' + f(p[0]) + ' ' + f(p[1] - 1) + 'q' + f(s * len * 0.25) + ' ' + f(-len * 0.55 * k + 0.6) + ' ' + f(s * len * (0.34 + i * 0.075)) + ' ' + f(mix(len * 0.55, -len * 0.86, k));
      }
    }
    return o;
  }

  function mouthPaths(L, smile, open, pucker) {
    var y = MOUTH_Y + (L.chin - 345) * 0.25, w = L.mw * (1.02 + smile * 0.22 - pucker * 0.26), T = L.lipT * (1 - smile * 0.14 + pucker * 0.12);
    var cy = y - smile * 9 + 0.4, drop = open * 17, mid = y + smile * 2.2;
    var l = CX - w, r = CX + w, o = {};
    var topIn = mid - open * 1.6, botIn = mid + drop;
    var P = function (a) { return a.map(f).join(' '); };
    var inUp = 'C' + P([r - w * 0.4, mid + 0.6 - open, CX + 8, topIn - 0.6, CX, topIn + 0.9]) + 'C' + P([CX - 8, topIn - 0.6, l + w * 0.4, mid + 0.6 - open, l, cy]);
    var inLo = 'C' + P([l + w * 0.36, botIn + 1.2, CX - 10, botIn + 1.4, CX, botIn + 1.4]) + 'C' + P([CX + 10, botIn + 1.4, r - w * 0.36, botIn + 1.2, r, cy]);
    o.upper = 'M' + P([l, cy]) + 'C' + P([l + w * 0.34, y - 4.4 * T - smile * 3.4, CX - 11, y - 8.6 * T, CX - 6.4, y - 8.4 * T]) + 'C' + P([CX - 3.6, y - 8.2 * T, CX - 2.4, y - 6.2 * T, CX, y - 6.1 * T]) +
      'C' + P([CX + 2.4, y - 6.2 * T, CX + 3.6, y - 8.2 * T, CX + 6.4, y - 8.4 * T]) + 'C' + P([CX + 11, y - 8.6 * T, r - w * 0.34, y - 4.4 * T - smile * 3.4, r, cy]) + inUp + 'Z';
    o.inner = 'M' + P([r, cy]) + inUp + inLo + 'Z';
    var bot = botIn + 10.6 * T;
    o.lower = 'M' + P([l, cy]) + inLo + 'C' + P([r - w * 0.2, bot - 3.2, CX + 14, bot, CX, bot]) + 'C' + P([CX - 14, bot, l + w * 0.2, bot - 3.2, l, cy]) + 'Z';
    o.line = 'M' + P([r, cy]) + inUp;
    o.teethY = topIn - 4.5; o.bot = bot; o.botIn = botIn; o.cy = cy; o.l = l; o.r = r;
    return o;
  }

  /* --------------------------------------------------------------- shared anatomy */

  function eyeMarkup(k, s) {
    var L = k.look, id = s < 0 ? 'l' : 'r', cx = CX + s * EYE_DX, y = EYE_Y, i, a, fib = '';
    for (i = 0; i < 30; i++) {
      a = i / 30 * Math.PI * 2 + k.rnd() * 0.12;
      fib += 'M' + f(cx + Math.cos(a) * 3.8) + ' ' + f(y + Math.sin(a) * 3.8) + 'L' + f(cx + Math.cos(a) * (6.4 + k.rnd() * 1.3)) + ' ' + f(y + Math.sin(a) * (6.4 + k.rnd() * 1.3));
    }
    k.defs.push('<clipPath id="' + k.uid + 'ec' + id + '"><path data-p="eye' + id + '"/></clipPath>');
    var iris = k.rad('ir' + id, cx, y + 2, 9.4, [[0, L.iris[0]], [0.52, L.iris[1]], [0.86, L.iris[1]], [1, L.iris[2]]]);
    var scl = k.lin('sc' + id, 0, y - 11, 0, y + 8, [[0, '#B9BCC8'], [0.42, '#EEEDEF'], [1, '#F7F3F1']]);
    return k.dab(cx - s * 4, y - 7, 31, 18, L.shade, 0.32) + k.dab(cx - s * 19, y - 4, 13, 17, L.shade, 0.34) +
      '<path data-p="lid' + id + '" fill="' + L.lid + '" opacity="' + (L.lashes ? 0.36 : 0.28) + '"/>' +
      '<path data-p="crease' + id + '" fill="none" stroke="' + L.deep + '" stroke-width="1.15" stroke-linecap="round" opacity=".5"/>' +
      '<g clip-path="' + k.ref('ec' + id) + '"><rect x="' + (cx - 30) + '" y="' + (y - 24) + '" width="60" height="44" fill="' + scl + '"/>' +
      k.dab(cx - s * 20, y + 2.6, 6, 5, '#D98A80', 0.75) + k.dab(cx + s * 21, y, 8, 10, '#8C8590', 0.4) +
      '<g data-g="iris' + id + '"><circle cx="' + cx + '" cy="' + y + '" r="9.1" fill="' + iris + '"/>' +
      '<path d="' + fib + '" stroke="' + L.iris[0] + '" stroke-width=".55" opacity=".6"/>' +
      '<circle cx="' + cx + '" cy="' + y + '" r="8.8" fill="none" stroke="' + L.iris[2] + '" stroke-width="1" opacity=".72"/>' +
      '<circle cx="' + cx + '" cy="' + y + '" r="3.9" fill="#07090D"/>' +
      '<ellipse cx="' + (cx + 1.6) + '" cy="' + (y + 5) + '" rx="4" ry="2" fill="' + L.iris[0] + '" opacity=".42"/></g>' +
      '<ellipse cx="' + cx + '" cy="' + (y - 9) + '" rx="24" ry="6.4" fill="' + L.deep + '" opacity=".34" data-g="lidsh' + id + '"/>' +
      '<g data-g="glint' + id + '"><ellipse cx="' + (cx - 3) + '" cy="' + (y - 3.4) + '" rx="2.3" ry="2.7" fill="#fff" opacity=".96"/><circle cx="' + (cx + 3.4) + '" cy="' + (y + 3) + '" r="1.05" fill="#DCE6FF" opacity=".75"/></g></g>' +
      '<path data-p="lower' + id + '" fill="none" stroke="' + L.deep + '" stroke-width="' + (L.lashes ? 1 : 0.9) + '" stroke-linecap="round" opacity=".44"/>' +
      '<path data-p="lash' + id + '" fill="' + L.lash + '" opacity=".95"/>' +
      '<path data-p="lashes' + id + '" fill="none" stroke="' + L.lash + '" stroke-width="1" stroke-linecap="round" opacity=".88"/>' +
      k.softLine('M' + (cx - s * 17) + ' ' + (y + 12) + 'C' + (cx - s * 8) + ' ' + (y + 17) + ' ' + (cx + s * 6) + ' ' + (y + 17.5) + ' ' + (cx + s * 15) + ' ' + (y + 13), L.shade, 7, L.lashes ? 0.08 : 0.2);
  }

  function browMarkup(k, s) {
    var L = k.look, id = s < 0 ? 'l' : 'r', y = L.lashes ? 192 : 194, W = L.browW, i, t, d = '', r = k.rnd;
    var top = [CX + s * 17.4, y + W * 0.1, CX + s * 27, y - W * 1.02, CX + s * 52, y - W * 1.5 - 1, CX + s * 71, y + 2.5];
    var bot = [CX + s * 18, y + W * 0.42, CX + s * 28, y + W * 0.3, CX + s * 52, y - W * 0.56, CX + s * 71, y + 2.5];
    for (i = 0; i < 70; i++) {
      t = i / 70;
      var a = bez(bot, t), b = bez(top, Math.min(1, t + 0.1 + t * 0.06)), q = r() * 0.5, e = 0.7 + r() * 0.3;
      d += 'M' + f(mix(a[0], b[0], q)) + ' ' + f(mix(a[1], b[1], q)) + 'L' + f(mix(a[0], b[0], e) + s * (0.6 + t * 2.4)) + ' ' + f(mix(a[1], b[1], e));
    }
    return '<g data-g="brow' + id + '"><path d="M' + f(top[0]) + ' ' + f(top[1]) + 'C' + top.slice(2).map(f).join(' ') + 'C' + [bot[4], bot[5], bot[2], bot[3], bot[0], bot[1]].map(f).join(' ') + 'Z" fill="' + L.brow + '" opacity="' + f(L.browO * 0.8) + '"/>' +
      '<path d="' + d + '" fill="none" stroke="' + L.brow + '" stroke-width=".7" stroke-linecap="round" opacity="' + L.browO + '"/></g>';
  }

  function noseMarkup(k) {
    var L = k.look, w = L.noseW, y = 268;
    var ala = function (s) {
      return 'M' + f(CX + s * (w - 2)) + ' ' + (y - 11) + 'C' + f(CX + s * (w + 3)) + ' ' + (y - 7) + ' ' + f(CX + s * (w + 3)) + ' ' + (y + 1) + ' ' + f(CX + s * (w - 3.4)) + ' ' + (y + 2.4);
    };
    var nostril = function (s) {
      return 'M' + f(CX + s * 4.2) + ' ' + (y + 2.8) + 'C' + f(CX + s * 6) + ' ' + (y - 0.8) + ' ' + f(CX + s * (w - 4)) + ' ' + (y - 1.6) + ' ' + f(CX + s * (w - 3.2)) + ' ' + (y + 1.6) + 'C' + f(CX + s * (w - 6)) + ' ' + (y + 2.6) + ' ' + f(CX + s * 7) + ' ' + (y + 4.4) + ' ' + f(CX + s * 4.2) + ' ' + (y + 2.8) + 'Z';
    };
    return k.dab(CX + 13, 236, 9, 38, L.shade, 0.36, -4) + k.dab(CX - 14, 226, 6, 24, L.shade, 0.16, 4) +
      k.dab(CX, y + 7, w + 8, 8, L.shade, 0.5) + k.dab(CX + w * 0.72, y - 4, w * 0.62, 11, L.shade, 0.34) +
      k.dab(CX - 1.5, 230, 5, 36, L.light, 0.56) + k.dab(CX - 2, y - 8, w * 0.62, 8.5, L.light, 0.5) + k.dab(CX - 3, y - 10, 3.4, 3, '#FFFFFF', L.lashes ? 0.62 : 0.4) +
      k.softLine(ala(1), L.deep, 4.2, 0.62) + k.softLine(ala(-1), L.deep, 4, 0.42) +
      '<path d="' + nostril(1) + nostril(-1) + '" fill="' + L.deep + '" opacity=".68"/>' +
      k.softLine('M' + (CX - 4.6) + ' ' + (y + 3.4) + 'C' + (CX - 2) + ' ' + (y + 6) + ' ' + (CX + 2) + ' ' + (y + 6) + ' ' + (CX + 4.6) + ' ' + (y + 3.4), L.deep, 2.6, 0.5);
  }

  function mouthMarkup(k) {
    var L = k.look, y = MOUTH_Y + (L.chin - 345) * 0.25, i, teeth = '', ticks = '';
    k.defs.push('<clipPath id="' + k.uid + 'mc"><path data-p="inner"/></clipPath><clipPath id="' + k.uid + 'll"><path data-p="lower"/></clipPath>');
    for (i = -4; i <= 4; i++) ticks += 'M' + f(CX + i * 6.2 + (i < 0 ? 1.8 : -1.8) * (Math.abs(i) > 1 ? 1 : 0)) + ' ' + (y - 1) + 'v8';
    teeth = '<g data-g="teeth"><path d="M' + (CX - 27) + ' ' + (y - 6) + 'L' + (CX + 27) + ' ' + (y - 6) + 'L' + (CX + 25) + ' ' + (y + 4) + 'C' + (CX + 12) + ' ' + (y + 8.4) + ' ' + (CX - 12) + ' ' + (y + 8.4) + ' ' + (CX - 25) + ' ' + (y + 4) + 'Z" fill="' + k.lin('th', CX - 26, 0, CX + 26, 0, [[0, '#A79C9A'], [0.24, '#F3EEEA'], [0.62, '#FBF8F4'], [1, '#9C9293']]) + '"/><path d="' + ticks + '" stroke="#B7A9A6" stroke-width=".45" opacity=".5"/></g>';
    var up = k.lin('lu', 0, y - 9, 0, y + 3, [[0, L.lipL], [0.5, L.lipU], [1, L.lipLine]]);
    var lo = k.lin('lo', 0, y, 0, y + 14, [[0, L.lipU], [0.34, L.lipL], [1, L.lipU]]);
    return k.dab(CX, y - 14, 5, 9, L.shade, 0.26) + k.dab(CX - 5, y - 13, 3, 8, L.light, 0.3) +
      '<g data-g="chinsh">' + k.dab(CX, y + 18, 24, 8, L.shade, 0.52) + '</g>' +
      '<g data-g="corners">' + k.dab(CX - L.mw - 3, y, 7, 6, L.shade, 0.26, 0, 'data-c="l"') + k.dab(CX + L.mw + 3, y, 7, 6, L.shade, 0.32, 0, 'data-c="r"') + '</g>' +
      '<g clip-path="' + k.ref('mc') + '"><rect x="' + (CX - 46) + '" y="' + (y - 14) + '" width="92" height="50" fill="#2B0B10"/>' +
      '<g data-g="tongue">' + k.dab(CX, y + 15, 21, 9, '#B5525A', 0.95) + '</g>' + teeth +
      '<rect x="' + (CX - 46) + '" y="' + (y - 14) + '" width="92" height="50" fill="' + k.rad('mv', CX, y + 3, 36, [[0, '#2B0B10', 0], [0.55, '#2B0B10', 0.04], [1, '#2B0B10', 0.72]]) + '"/></g>' +
      '<path data-p="lower2" fill="' + lo + '"/><g clip-path="' + k.ref('ll') + '"><g data-g="lipshine">' +
      k.dab(CX - 5, y + 6.4, 14, 3.6, L.lipHi, L.lashes ? 0.74 : 0.42) + k.dab(CX - 8, y + 5.6, 5, 1.6, '#FFFFFF', L.lashes ? 0.7 : 0.24) + k.dab(CX + 15, y + 8, 14, 7, L.lipLine, 0.3) + '</g></g>' +
      '<path data-p="upper" fill="' + up + '"/>' + k.dab(CX - 6, y - 8.6, 9, 1.8, L.light, 0.5, -6) +
      '<path data-p="line" fill="none" stroke="' + L.lipLine + '" stroke-width="1.25" stroke-linecap="round" opacity=".82"/>';
  }

  function earMarkup(k, s) {
    var L = k.look, x = CX + s * (L.hw + 1), y = 226;
    var p = function (a) { return a.map(function (v, i) { return f(i % 2 ? y + v : x + s * v); }).join(' '); };
    return '<path d="M' + p([-6, -22]) + 'C' + p([4, -34, 17, -30, 16, -12]) + 'C' + p([15, 4, 11, 12, 8, 24]) + 'C' + p([5, 34, -4, 32, -7, 22]) + 'Z" fill="' + (s < 0 ? L.skin[1] : L.skin[2]) + '"/>' +
      k.softLine('M' + p([-1, -18]) + 'C' + p([5, -25, 12, -21, 11, -9]) + 'C' + p([10, 2, 7, 8, 4, 14]), L.deep, 4, 0.7) +
      k.softLine('M' + p([0, -8]) + 'C' + p([6, -9, 6, 3, 0, 8]), L.deep, 5, 0.6) + k.dab(x + s * 12, y - 16, 3, 9, L.light, s < 0 ? 0.5 : 0.22) + k.dab(x + s * 3, y + 22, 5, 6, L.light, 0.26);
  }

  function skinShading(k) {
    var L = k.look, fem = L.lashes, jy = L.jy;
    return k.dab(CX + 88, 236, 58, 150, L.shade, 0.6) + k.dab(CX - 98, 250, 36, 130, L.shade, 0.34) +
      k.dab(CX + 58, jy + 22, 48, 42, L.shade, 0.42, -40) + k.dab(CX - 62, jy + 26, 34, 34, L.shade, 0.26, 40) +
      k.dab(CX, L.chin + 8, 64, 20, L.shade, 0.5) +
      k.dab(CX - 20, 140, 62, 40, L.light, fem ? 0.6 : 0.4) + k.dab(CX - 24, 134, 26, 14, '#FFFFFF', fem ? 0.2 : 0.14) +
      '<g data-g="cheeks">' + k.dab(CX - 52, 254, 38, 25, L.blush, L.blushO, -18) + k.dab(CX + 53, 254, 36, 25, L.blush, L.blushO, 18) +
      k.dab(CX - 53, 243, 27, 13, L.light, fem ? 0.66 : 0.5, -22) + k.dab(CX - 56, 240, 15, 7, '#FFFFFF', fem ? 0.24 : 0.12, -24) + k.dab(CX + 50, 243, 20, 9, L.light, 0.3, 20) + '</g>' +
      k.dab(CX - 38, 203, 26, 6, L.light, 0.42, -6) + k.dab(CX + 42, 203, 24, 5, L.light, 0.24, 6) +
      '<g data-g="chin">' + k.dab(CX - 4, L.chin - 18, 19, 13, L.light, fem ? 0.5 : 0.3) + '</g>' +
      '<g data-g="folds">' + k.softLine('M' + (CX - L.noseW - 5) + ' 268C' + (CX - 31) + ' 276 ' + (CX - 37) + ' 286 ' + (CX - 38) + ' 299', L.shade, 7, 0.72) +
      k.softLine('M' + (CX + L.noseW + 5) + ' 268C' + (CX + 31) + ' 276 ' + (CX + 37) + ' 286 ' + (CX + 38) + ' 299', L.shade, 7, 0.86) + '</g>';
  }

  function neckMarkup(k, d) {
    var L = k.look, n = L.neck, fem = L.lashes;
    var g = k.lin('nk', CX - n - 30, 0, CX + n + 30, 0, [[0, L.skin[1]], [0.34, L.skin[0]], [0.62, L.skin[1]], [1, L.skin[2]]]);
    k.defs.push('<clipPath id="' + k.uid + 'nc"><path d="' + d + '"/></clipPath>');
    return '<path d="' + d + '" fill="' + g + '"/><g clip-path="' + k.ref('nc') + '">' +
      k.dab(CX + n + 8, 380, 34, 90, L.shade, 0.6) + k.dab(CX - n - 10, 380, 22, 80, L.shade, 0.36) +
      '<g data-g="neckshadow">' + k.dab(CX + 6, 340, n + 46, 54, L.deep, 0.74) + k.dab(CX + 10, 352, n + 24, 34, L.deep, 0.34) + '</g>' +
      k.softLine('M' + (CX + n - 6) + ' 352C' + (CX + n - 12) + ' 386 ' + (CX + 22) + ' 412 ' + (CX + 9) + ' 430', L.shade, 11, fem ? 0.2 : 0.4) +
      k.softLine('M' + (CX - n + 8) + ' 360C' + (CX - n + 14) + ' 390 ' + (CX - 22) + ' 412 ' + (CX - 9) + ' 430', L.shade, 10, fem ? 0.14 : 0.3) +
      k.dab(CX - 20, 396, 10, 34, L.light, 0.3, -14) +
      k.softLine('M' + (CX - 9) + ' 434C' + (CX - 34) + ' 426 ' + (CX - 60) + ' 430 ' + (CX - 84) + ' 424', L.shade, 9, 0.34) + k.dab(CX - 44, 423, 30, 4.6, L.light, 0.5, 2) +
      k.softLine('M' + (CX + 9) + ' 434C' + (CX + 34) + ' 426 ' + (CX + 60) + ' 430 ' + (CX + 84) + ' 424', L.shade, 9, 0.4) + k.dab(CX + 44, 423, 28, 4.4, L.light, 0.3, -2) +
      k.dab(CX, 440, 8, 7, L.shade, 0.4) + '</g>';
  }

  /* Tailored jacket: body, sleeves, lapels, stitching and a moving sheen. */
  function jacketMarkup(k, c) {
    var L = k.look, body = c.half + mirror(c.half), id = k.uid;
    var base = k.lin('jk', 60, 400, 420, 610, [[0, c.tone[0]], [0.42, c.tone[1]], [1, c.tone[2]]]);
    var lapL = k.lin('lp', 130, 410, 235, 560, [[0, c.lapel[0]], [0.55, c.lapel[1]], [1, c.lapel[2]]]);
    var lapR = k.lin('lq', 350, 410, 245, 560, [[0, c.lapel[1]], [0.6, c.lapel[2]], [1, c.lapel[2]]]);
    k.defs.push('<clipPath id="' + id + 'jc"><path d="' + body + '"/></clipPath>');
    k.lin('sheen', 0, 0, 150, 40, [[0, '#FFFFFF', 0], [0.5, c.sheen || '#A9BCFF', c.sheenO || 0.16], [1, '#FFFFFF', 0]]);
    var weave = '', i;
    for (i = 0; i < 46; i++) weave += 'M' + (10 + i * 10) + ' 390L' + (i * 10 - 14) + ' 612';
    var arm = 'M' + c.arm;
    return '<path d="' + body + '" fill="' + base + '"/><g clip-path="' + k.ref('jc') + '">' +
      '<path d="' + weave + '" stroke="' + c.stitch + '" stroke-width=".6" opacity="' + (c.weave || 0.1) + '"/>' +
      k.dab(108, 446, 78, 24, c.hi, c.hiO, -18) + k.dab(390, 452, 70, 18, c.hi, c.hiO * 0.45, 18) +
      k.dab(438, 560, 52, 110, c.low, 0.6) + k.dab(34, 590, 40, 90, c.low, 0.42) +
      k.softLine(arm, c.low, 15, 0.86) + k.softLine(mirror(arm), c.low, 15, 0.95) +
      k.softLine('M150 500C160 540 168 570 170 612', c.low, 20, 0.36) + k.softLine('M330 500C322 540 314 570 312 612', c.low, 20, 0.5) +
      '<rect class="oydh-sheen" x="-40" y="380" width="150" height="240" fill="' + k.ref('sheen') + '"/></g>' +
      /* lapels */
      '<g transform="translate(-3 5)" opacity=".5"><path d="' + c.lap + '" fill="' + c.low + '"/></g><g transform="translate(3 5)" opacity=".5"><path d="' + mirror(c.lap) + '" fill="' + c.low + '"/></g>' +
      '<path d="' + mirror(c.lap) + '" fill="' + lapR + '"/><path d="' + c.lap + '" fill="' + lapL + '"/>' +
      '<path d="' + c.lap + '" fill="none" stroke="' + c.hi + '" stroke-width="1" opacity=".5"/><path d="' + mirror(c.lap) + '" fill="none" stroke="' + c.hi + '" stroke-width=".9" opacity=".28"/>' +
      k.softLine(c.notch, c.low, 3.4, 1.2) + k.softLine(mirror(c.notch), c.low, 3.4, 1.2) +
      /* rim light from the right */
      '<path d="' + c.rim + '" fill="none" stroke="' + k.lin('rm', 300, 400, 456, 600, [[0, '#8FA8FF', 0.1], [0.4, '#8FA8FF', 0.85], [1, '#4C6FFF', 0.15]]) + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="' + mirror(c.rim) + '" fill="none" stroke="#FFF1DF" stroke-width="1.3" stroke-linecap="round" opacity=".3"/>';
  }

  function pearl(k, x, y, r) {
    return '<g class="oydh-jewel">' + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + k.rad('pl' + Math.round(x), x - r * 0.35, y - r * 0.4, r * 1.5, [[0, '#FFFFFF'], [0.4, '#EEF0F6'], [0.8, '#A9B2C6'], [1, '#7C86A0']]) + '"/><circle class="oydh-glint" cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.4) + '" r="' + r * 0.26 + '" fill="#fff"/></g>';
  }

  /* ---------------------------------------------------------------- wardrobe + hair */

  var ART = {
    ava: function (k) {
      var L = k.look, dark = ['#2B1812', '#3A2118', '#4A2B1F'], tones = ['#3A2018', '#5E3A28', '#7C4F36', '#9A6846', '#B98459', '#4C2D20'];
      var hb = k.lin('hb', 120, 100, 360, 420, [[0, '#6A4230'], [0.5, '#3F2519'], [1, '#22120D']]);
      var hf = k.lin('hf', 0, 80, 0, 410, [[0, '#5B3726'], [0.2, '#8A5A3D'], [0.36, '#5E3928'], [0.66, '#70462F'], [1, '#3C2318']]);
      var out = {};
      out.back = k.lock([222, 66, 128, 60, 110, 160, 116, 240, 120, 310, 118, 360, 142, 410], [222, 66, 330, 54, 370, 150, 364, 240, 360, 310, 364, 360, 338, 408], 90, hb, dark.concat(['#5B3727', '#6D4531']), { width: 1.8 });
      out.neck = 'M203 296C205 350 202 386 184 408C166 424 146 432 140 446L200 560L280 560L340 446C334 432 314 424 296 408C278 386 275 350 277 296Z';
      var bl = k.lin('bl', 180, 450, 300, 600, [[0, '#FFFFFF'], [0.45, '#E9ECF3'], [1, '#B6BFD2']]);
      out.shirt = '<path d="M170 446C196 492 284 492 310 446L330 620L150 620Z" fill="' + bl + '"/>' +
        k.softLine('M172 450C198 494 282 494 308 450', '#8D97AF', 5, 0.7) + '<path d="M171 446C197 491 283 491 309 446" fill="none" stroke="#fff" stroke-width="1.6" opacity=".85"/>' +
        k.softLine('M188 470C206 520 224 540 236 580', '#8590AB', 12, 0.5) + k.softLine('M292 470C274 516 256 536 246 580', '#8590AB', 13, 0.62) + k.softLine('M206 488C222 512 256 512 274 488', '#8590AB', 9, 0.4) +
        '<path d="M190 398C204 440 224 460 240 463C256 460 276 440 290 398" fill="none" stroke="#DDE3EE" stroke-width="1" opacity=".9"/>' + pearl(k, 240, 466, 3.8);
      out.jacket = {
        half: 'M186 402C162 424 112 430 76 450C46 468 34 520 26 612L240 612L240 584C206 532 180 452 186 402Z',
        lap: 'M186 401C174 410 162 418 154 428L126 490L158 497L143 513C166 552 206 594 238 614L241 584C206 532 182 454 186 401Z',
        notch: 'M158 497L178 487', arm: '92 500C96 540 92 580 86 612', rim: 'M302 410C326 426 368 430 404 450C434 468 446 520 454 610',
        tone: ['#2C4777', '#172B4E', '#0B172D'], lapel: ['#3B5A93', '#20396A', '#101F3D'], hi: '#7F9BE0', hiO: 0.5, low: '#050B18', stitch: '#8FA8E8'
      };
      out.extra = '<g>' + k.dab(120, 520, 6, 5, '#050B18', 0.6) + '<path d="M112 512l8 -3l8 3l-2 9l-6 4l-6 -4Z" fill="' + k.lin('pin', 112, 508, 128, 526, [[0, '#FFFFFF'], [0.5, '#A9B9E8'], [1, '#4C6FFF']]) + '"/><circle class="oydh-glint" cx="117" cy="513" r="1.3" fill="#fff"/></g>';
      out.ears = earMarkup(k, 1);
      out.jewel = pearl(k, CX + L.hw + 8, 256, 5.4);
      /* deep side part: long sweep on the left, tucked behind the ear on the right */
      out.front =
        k.lock([262, 64, 324, 66, 366, 130, 364, 220, 363, 240, 363, 250, 362, 270, 360, 320, 364, 366, 340, 412], [254, 112, 286, 116, 312, 146, 325, 196, 338, 204, 348, 222, 347, 262, 344, 310, 344, 356, 324, 408], 52, hf, tones, { width: 1.7 }) +
        k.lock([262, 64, 174, 46, 108, 120, 114, 236, 118, 306, 110, 372, 158, 416], [254, 112, 210, 120, 174, 156, 163, 214, 156, 274, 160, 344, 186, 404], 88, hf, tones, { width: 1.9 }) +
        k.softLine('M254 112C210 120 174 156 163 214C156 274 160 344 186 404', '#2A150E', 5, 0.7) +
        k.softLine('M246 80C186 84 144 140 138 214', '#E3B383', 12, 0.55) + k.softLine('M131 268C132 312 136 346 154 384', '#C58F63', 9, 0.4) + k.softLine('M290 90C324 100 342 144 350 196', '#D3A074', 8, 0.42);
      out.rim = 'M296 74C340 92 367 150 363 236C360 306 362 356 342 402';
      return out;
    },

    marcus: function (k) {
      var L = k.look, r = k.rnd, i, x, y, a, curls = '', curlsHi = '', stub = '', out = {};
      out.back = '';
      out.neck = 'M186 290C188 344 188 370 188 392L190 430L240 470L290 430L292 392C292 370 292 344 294 290Z';
      var sh = k.lin('sh', 170, 400, 310, 600, [[0, '#FFFFFF'], [0.5, '#EDF0F6'], [1, '#B9C2D4']]);
      var tie = k.lin('ti', 220, 430, 262, 600, [[0, '#6C88FF'], [0.3, '#3A5BD9'], [1, '#1D3390']]), stripes = '';
      for (i = 0; i < 15; i++) stripes += 'M210 ' + (452 + i * 13) + 'L272 ' + (424 + i * 13);
      k.defs.push('<clipPath id="' + k.uid + 'tc"><path d="M226 430L254 430L250 456L262 614L218 614L230 456Z"/></clipPath>');
      out.shirt = '<path d="M178 400L240 446L302 400L326 620L154 620Z" fill="' + sh + '"/>' + k.softLine('M206 470C214 520 214 560 212 612', '#8E98B0', 13, 0.5) + k.softLine('M274 470C268 520 268 560 270 612', '#8E98B0', 13, 0.6) +
        k.dab(246, 520, 34, 90, '#6A758F', 0.42) +
        '<path d="M230 454L250 454L262 614L218 614Z" fill="' + tie + '"/><path d="M225 430C234 426 246 426 255 430L250 456C244 459 236 459 230 456Z" fill="' + tie + '"/>' +
        '<g clip-path="' + k.ref('tc') + '"><path d="' + stripes + '" stroke="#A9BCFF" stroke-width="1.5" opacity=".34"/>' + k.dab(232, 520, 8, 90, '#AFC0FF', 0.42) + k.dab(256, 530, 10, 90, '#0B1743', 0.6) + '</g>' +
        k.softLine('M229 457C236 461 244 461 251 457', '#0B1743', 6, 0.95) + k.softLine('M240 459L239 478', '#0B1743', 5, 0.6) +
        k.softLine('M184 388L222 450', '#6A758F', 9, 0.6) +
        '<path d="M184 372C180 384 178 394 180 404L213 462L240 429C216 418 196 398 184 372Z" fill="' + sh + '"/><path d="M296 372C300 384 302 394 300 404L267 462L240 429C264 418 284 398 296 372Z" fill="' + k.lin('co', 250, 380, 304, 460, [[0, '#E4E8F0'], [1, '#B4BDD0']]) + '"/>' +
        '<path d="M184 372C196 398 216 418 240 429M180 404L213 462L240 429" fill="none" stroke="#fff" stroke-width="1.2" opacity=".9"/><path d="M300 404L267 462L240 429" fill="none" stroke="#8C97B0" stroke-width="1" opacity=".7"/>' +
        k.softLine('M185 374C197 399 217 419 240 429C263 419 283 399 295 374', L.deep, 8, 0.8);
      out.jacket = {
        half: 'M176 392C146 416 88 420 48 444C18 466 6 520 0 612L240 612L240 604C206 552 172 470 176 392Z',
        lap: 'M176 391C164 402 150 410 142 420L108 488L146 497L128 515C156 556 200 598 236 618L241 604C206 552 174 472 176 391Z',
        notch: 'M146 497L170 486', arm: '72 502C78 542 74 580 68 612', rim: 'M312 402C344 418 394 422 432 444C462 466 474 520 480 610',
        tone: ['#4A5C7E', '#26344F', '#101A2C'], lapel: ['#5C7097', '#33456A', '#1A2740'], hi: '#A3B7E4', hiO: 0.42, low: '#060B15', stitch: '#B3C3EA', weave: 0.15
      };
      out.extra = k.dab(362, 538, 26, 8, '#060B15', 0.6, -4) + '<path d="M339 535L338 524C352 526 368 524 383 520L385 531C370 535 354 537 339 535Z" fill="' + k.lin('ps', 340, 512, 384, 536, [[0, '#FFFFFF'], [0.6, '#DFE5F1'], [1, '#A8B3CB']]) + '"/><path d="M339 528.5C353 530.5 369 528.5 384 524.5" stroke="#8C97B0" stroke-width=".7"/>' +
        '<path d="M336 535C352 538 370 536 387 531" stroke="#8FA3CF" stroke-width="1.8" fill="none" opacity=".7"/>' +
        '<g><circle cx="131" cy="468" r="4.4" fill="' + k.rad('lpn', 129.6, 466.4, 6, [[0, '#FFFFFF'], [0.5, '#9DB2FF'], [1, '#2A46B4']]) + '"/><circle class="oydh-glint" cx="129.6" cy="466.4" r="1.2" fill="#fff"/></g>';
      out.ears = earMarkup(k, -1) + earMarkup(k, 1);
      out.jewel = '';
      /* short fade with a crisp hairline and tight coil texture */
      var cap = 'M151 208C144 158 148 112 176 86C204 62 276 62 304 86C332 112 336 158 329 208C326 196 324 184 321 172C318 152 312 140 304 132C286 122 262 119 240 119C218 119 194 122 176 132C168 140 162 152 159 172C156 184 154 196 151 208Z';
      k.defs.push('<clipPath id="' + k.uid + 'cap"><path d="' + cap + '"/></clipPath>');
      for (i = 0; i < 900; i++) {
        x = 146 + r() * 188; y = 66 + r() * 116; a = 0.6 + r() * 0.9;
        var seg = 'M' + f(x) + ' ' + f(y) + 'q' + f(a) + ' ' + f(-a) + ' ' + f(a * 1.8) + ' ' + f(a * 0.2) + 't' + f(-a * 0.7) + ' ' + f(a);
        if (x < 236 && y < 118 && r() < 0.5) curlsHi += seg; else curls += seg;
      }
      var fade = k.lin('fd', 0, 78, 0, 208, [[0, '#1B1412'], [0.56, '#1D1411'], [0.78, '#231511', 0.78], [1, '#2B1A13', 0.08]]);
      out.front = '<path d="' + cap + '" fill="' + fade + '"/><g clip-path="' + k.ref('cap') + '"><path d="' + curls + '" fill="none" stroke="#070505" stroke-width="1.1" opacity=".6"/>' +
        k.dab(204, 88, 56, 26, '#7A6358', 0.5, -14) + '<path d="' + curlsHi + '" fill="none" stroke="#8C7466" stroke-width=".6" opacity=".5"/>' + k.dab(312, 116, 24, 44, '#5D7BFF', 0.34, -18) + '</g>' +
        k.softLine('M176 132C194 122 218 119 240 119C262 119 286 122 304 132', '#1B1210', 4.5, 0.8);
      /* close-cut beard, feathered into the cheeks */
      var beard = 'M150 214C152 252 158 284 168 304C184 338 212 360 240 360C268 360 296 338 312 304C322 284 328 252 330 214C324 246 318 268 304 280C292 288 284 282 274 281C262 279 252 280 240 282C228 280 218 279 206 281C196 282 188 288 176 280C162 268 156 246 150 214Z';
      k.defs.push('<clipPath id="' + k.uid + 'bd"><path d="' + beard + '"/></clipPath>');
      for (i = 0; i < 900; i++) {
        x = 150 + r() * 180; y = 214 + r() * 146; a = (x - 240) / 90;
        stub += 'M' + f(x) + ' ' + f(y) + 'l' + f(a * 1.3 + r() - 0.5) + ' ' + f(1.6 + r() * 1.8);
      }
      out.beard = '<g data-g="beard"><g opacity=".9">' + k.softLine(beard, '#1A0F0B', 9, 0.5) + '<path d="' + beard + '" fill="' + k.lin('be', 0, 214, 0, 350, [[0, '#1A0F0B', 0.12], [0.42, '#1A0F0B', 0.58], [1, '#150C09', 0.86]]) + '"/></g>' +
        '<g clip-path="' + k.ref('bd') + '"><path d="' + stub + '" fill="none" stroke="#080403" stroke-width=".9" stroke-linecap="round" opacity=".62"/>' + k.dab(206, 338, 30, 12, '#8A6552', 0.34, 24) + '</g></g>';
      out.rim = 'M286 76C318 90 334 124 331 186';
      return out;
    },

    sofia: function (k) {
      var L = k.look, dark = ['#120A09', '#1C100E', '#271714'], tones = ['#170D0B', '#2C1A15', '#46291F', '#5F3A2A', '#7A4C35', '#22130F'];
      var hb = k.lin('hb', 110, 90, 370, 520, [[0, '#3A2219'], [0.5, '#1D110E'], [1, '#120A09']]);
      var hf = k.lin('hf', 0, 70, 0, 540, [[0, '#2A1812'], [0.14, '#553324'], [0.28, '#2B1913'], [0.52, '#3E251B'], [0.7, '#241410'], [0.86, '#3D241B'], [1, '#1D100D']]);
      var out = {};
      out.back = k.lock([238, 60, 142, 54, 96, 130, 104, 236, 112, 300, 74, 350, 92, 420, 100, 462, 88, 490, 104, 520], [238, 60, 336, 52, 382, 130, 376, 236, 368, 300, 406, 350, 388, 420, 380, 462, 392, 490, 376, 520], 100, hb, dark.concat(['#38211A', '#4A2C21']), { width: 1.9, jitter: 5 });
      out.neck = 'M202 296C204 350 201 386 182 408C162 424 142 432 134 446L200 566L280 566L346 446C338 432 318 424 298 408C279 386 276 350 278 296Z';
      var tp = k.lin('tp', 180, 470, 300, 610, [[0, '#24407A'], [0.5, '#13264A'], [1, '#081225']]);
      out.shirt = '<path d="M158 446C186 482 214 512 240 528C266 512 294 482 322 446L340 620L140 620Z" fill="' + tp + '"/><path d="M160 448C188 483 215 512 240 528C265 512 292 483 320 448" fill="none" stroke="#7C97E6" stroke-width="1.3" opacity=".75"/>' +
        k.softLine('M196 496C214 530 226 560 230 606', '#040A17', 12, 0.7) + k.softLine('M284 496C268 530 256 560 252 606', '#040A17', 12, 0.7) + k.dab(212, 545, 12, 40, '#6E8DEB', 0.3, -14) +
        '<path d="M188 398C196 440 222 474 240 484C258 474 284 440 292 398" fill="none" stroke="#E7ECF6" stroke-width="1.1"/><path d="M188 399C196 441 222 475 240 485" fill="none" stroke="#fff" stroke-width=".6"/>' +
        '<g class="oydh-jewel"><path d="M240 484L246 492L240 503L234 492Z" fill="' + k.lin('sp', 234, 484, 246, 503, [[0, '#C9D5FF'], [0.45, '#4C6FFF'], [1, '#1B2F86']]) + '" stroke="#EDF1FA" stroke-width="1"/><circle class="oydh-glint" cx="238" cy="490" r="1.4" fill="#fff"/></g>';
      out.jacket = {
        half: 'M184 402C158 424 108 430 72 450C42 468 30 520 22 612L240 612L240 596C200 548 172 458 184 402Z',
        lap: 'M184 401C170 410 158 418 149 429L118 484L150 494L133 510C160 554 204 598 238 618L241 596C200 548 174 460 184 401Z',
        notch: 'M150 494L172 484', arm: '90 500C94 540 90 580 84 612', rim: 'M304 410C328 426 372 430 408 450C438 468 450 520 458 610',
        tone: ['#FFFFFF', '#DDE2EC', '#97A2BA'], lapel: ['#FFFFFF', '#EDF0F6', '#BCC5D6'], hi: '#FFFFFF', hiO: 0.9, low: '#56637F', stitch: '#7F8BA6', weave: 0.13, sheen: '#FFFFFF', sheenO: 0.55
      };
      out.extra = '';
      out.ears = '';
      var hoop = function (x, y) { return '<g class="oydh-jewel"><path d="M' + x + ' ' + y + 'v9" stroke="#E3E8F2" stroke-width="1.4"/><path d="M' + x + ' ' + (y + 8) + 'l5 9l-5 15l-5 -15Z" fill="' + k.lin('ho' + x, x - 5, y + 8, x + 5, y + 32, [[0, '#FFFFFF'], [0.4, '#7F9BFF'], [1, '#22389B']]) + '" stroke="#F1F4FB" stroke-width=".9"/><circle class="oydh-glint" cx="' + (x - 1.4) + '" cy="' + (y + 16) + '" r="1.4" fill="#fff"/></g>'; };
      out.jewel = hoop(158, 256) + hoop(322, 256);
      /* soft centre-left part, long blown-out waves over the shoulders */
      out.front =
        k.lock([226, 62, 308, 44, 376, 112, 368, 214, 358, 290, 404, 332, 388, 400, 376, 446, 400, 492, 356, 540], [224, 110, 276, 114, 312, 150, 322, 208, 328, 262, 340, 320, 326, 376, 314, 424, 344, 474, 350, 526], 78, hf, tones, { width: 2, jitter: 5 }) +
        k.lock([226, 62, 156, 48, 98, 116, 110, 214, 122, 290, 76, 332, 92, 400, 104, 446, 80, 492, 124, 540], [224, 110, 192, 116, 168, 152, 158, 208, 152, 262, 140, 320, 154, 376, 166, 424, 136, 474, 130, 526], 78, hf, tones, { width: 2, jitter: 5 }) +
        k.softLine('M224 110C192 116 168 152 158 208C152 262 140 320 154 376', '#0C0605', 5, 0.8) + k.softLine('M224 110C276 114 312 150 322 208C328 262 340 320 326 376', '#0C0605', 5, 0.8) +
        k.softLine('M212 76C162 88 134 140 134 200', '#A87553', 13, 0.6) + k.softLine('M246 74C308 84 344 134 346 196', '#8B5E45', 11, 0.5) +
        k.softLine('M118 318C108 350 108 372 116 402', '#94633F', 12, 0.55) + k.softLine('M364 322C374 352 374 374 364 404', '#7A5038', 11, 0.5) + k.softLine('M112 470C108 490 112 506 122 520', '#7F5439', 10, 0.45);
      out.rim = 'M272 60C336 72 378 132 370 214C360 288 404 332 390 400C378 446 400 488 364 534';
      return out;
    }
  };

  /* ---------------------------------------------------------------------- compose */

  function compose(persona, uid, size) {
    var L = LOOKS[persona.id], k = new Kit(uid, L), art = ART[persona.id](k), face = facePath(L, 0);
    var skin = k.lin('sk', 160, 120, 330, 330, [[0, L.skin[0]], [0.5, L.skin[1]], [1, L.skin[2]]]);
    k.defs.push('<clipPath id="' + uid + 'fc"><path data-p="face" d="' + face + '"/></clipPath>');
    var glow = k.rad('gl', 240, 250, 250, [[0, persona.palette.glow, 0.62], [0.4, persona.palette.glow, 0.27], [0.7, persona.palette.glow, 0.07], [0.88, persona.palette.glow, 0.015], [1, persona.palette.glow, 0]]);
    var rim = k.lin('hr', 300, 60, 380, 420, [[0, '#9DB2FF', 0], [0.3, '#9DB2FF', 0.8], [0.7, '#6F8DFF', 0.5], [1, '#4C6FFF', 0]]);

    var svg =
      '<ellipse class="oydh-aura" cx="240" cy="260" rx="236" ry="250" fill="' + glow + '"/>' +
      '<g data-g="hairback">' + art.back + '</g>' +
      '<g data-g="body">' + neckMarkup(k, art.neck) + art.shirt + jacketMarkup(k, art.jacket) + art.extra + '</g>' +
      '<g data-g="head"><g data-g="ears">' + art.ears + '</g><g data-g="skull"><path data-p="face2" d="' + face + '" fill="' + skin + '"/>' +
      '<g clip-path="' + k.ref('fc') + '"><g data-g="features">' + skinShading(k) + (art.beard || '') +
      eyeMarkup(k, -1) + eyeMarkup(k, 1) + browMarkup(k, -1) + browMarkup(k, 1) + mouthMarkup(k) + '<g data-g="nose">' + noseMarkup(k) + '</g></g>' +
      k.softLine('M' + (CX - L.hw + 2) + ' 214C' + (CX - L.hw + 10) + ' 150 196 112 ' + CX + ' 110C286 112 ' + (CX + L.hw - 10) + ' 150 ' + (CX + L.hw - 2) + ' 214', L.deep, 34, 0.42) +
      k.softLine('M' + (CX + L.hw) + ' 220C' + (CX + L.hw - 2) + ' 256 ' + (CX + L.jw + 8) + ' ' + (L.jy - 20) + ' ' + (CX + L.jw) + ' ' + L.jy, '#6F8DFF', 7, 0.8) + '</g></g>' +
      '<g data-g="jewel">' + art.jewel + '</g>' +
      '<g data-g="hairfront">' + art.front + '<path d="' + art.rim + '" fill="none" stroke="' + rim + '" stroke-width="2.4" stroke-linecap="round"/></g></g>';

    /* Avatars crop to the face so they stay legible. */
    var box = size === 'sm' ? '100 46 280 330' : '0 0 480 600';
    return '<svg class="oydh-svg" viewBox="' + box + '" preserveAspectRatio="xMidYMid ' + (size === 'sm' ? 'slice' : 'meet') + '" aria-hidden="true" focusable="false"><defs>' + k.defs.join('') + '</defs>' + svg + '</svg>';
  }

  /* ------------------------------------------------------------------------ style */

  var CSS =
    '.oydh{--oydh-w:320px;--oydh-accent:#4C6FFF;position:relative;display:inline-block;width:var(--oydh-w);max-width:100%;margin:0;padding:0;border:0;background:none;color:inherit;font-family:Inter,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;text-align:center;vertical-align:bottom;-webkit-tap-highlight-color:transparent;box-sizing:border-box}' +
    '.oydh *{box-sizing:border-box}' +
    '.oydh--sm{--oydh-w:72px}.oydh--md{--oydh-w:200px}.oydh--lg{--oydh-w:320px}.oydh--xl{--oydh-w:460px}' +
    '.oydh-stage{position:relative;display:block;width:100%;aspect-ratio:4/5;border-radius:28px}' +
    '.oydh--sm .oydh-stage{aspect-ratio:1;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 38% 24%,#34508F,#12233D 62%,#0A1B33);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 6px 18px rgba(5,12,26,.35)}' +
    '.oydh-svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:visible;pointer-events:none}' +
    '.oydh--sm .oydh-svg{overflow:hidden}' +
    '.oydh:not(.oydh--sm) .oydh-svg{overflow:hidden;-webkit-mask-image:linear-gradient(#000 84%,transparent 99.5%);mask-image:linear-gradient(#000 84%,transparent 99.5%)}' +
    '.oydh--live{cursor:pointer}.oydh--live:focus{outline:none}' +
    '.oydh--live:focus-visible .oydh-stage{outline:2px solid var(--oydh-accent);outline-offset:4px}' +
    '.oydh-aura{opacity:.62;transform-origin:240px 260px;transition:opacity .6s ease}' +
    '.oydh--live:hover .oydh-aura{opacity:.82}' +
    '.oydh.is-talking .oydh-aura{opacity:.95;animation:oydh-aura 2.4s ease-in-out infinite}' +
    '.oydh--sm.is-talking .oydh-stage{animation:oydh-ring 1.8s ease-out infinite}' +
    '.oydh-sheen{transform:translateX(-160px);animation:oydh-sheen 9s cubic-bezier(.45,0,.3,1) infinite}' +
    '.oydh-glint{transform-box:fill-box;transform-origin:center;animation:oydh-glint 5.4s ease-in-out infinite}' +
    '.oydh-label{position:relative;display:block;margin-top:6px;line-height:1.35}' +
    '.oydh-name{display:block;font-size:18px;font-weight:700;letter-spacing:-.02em}' +
    '.oydh-role{display:inline-flex;align-items:center;gap:7px;margin-top:2px;font-size:15px;font-weight:500;opacity:.78}' +
    '.oydh-role::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:var(--oydh-accent)}' +
    '.oydh.is-talking .oydh-role::before{animation:oydh-dot 1.1s ease-in-out infinite}' +
    '@keyframes oydh-aura{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}' +
    '@keyframes oydh-ring{0%{box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 0 0 0 rgba(76,111,255,.6)}100%{box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 0 0 12px rgba(76,111,255,0)}}' +
    '@keyframes oydh-sheen{0%,38%{transform:translateX(-160px)}76%,100%{transform:translateX(560px)}}' +
    '@keyframes oydh-glint{0%,62%,100%{opacity:.7;transform:scale(1)}74%{opacity:1;transform:scale(1.9)}}' +
    '@keyframes oydh-dot{50%{transform:scale(1.6);opacity:.6}}' +
    '.oydh.is-paused *,.oydh.is-paused *::before{animation-play-state:paused!important}' +
    'html[data-oyd-motion="off"] .oydh,html[data-oyd-motion="off"] .oydh *,html[data-oyd-motion="off"] .oydh *::before{animation:none!important;transition:none!important}' +
    '@media (prefers-reduced-motion:reduce){.oydh,.oydh *,.oydh *::before{animation:none!important;transition:none!important}}';

  function injectStyle() {
    if (document.getElementById('oydh-style')) return;
    var s = document.createElement('style');
    s.id = 'oydh-style'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ----------------------------------------------------------------- shared runtime */

  var live = [], raf = 0, last = 0, bound = false, htmlObserver = null, viewObserver = null;
  var pointer = { x: 0, y: 0, t: -1e9 };
  var mq = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /* 0 = still, .5 = calm, 1 = full */
  function motionLevel() {
    var m = document.documentElement.getAttribute('data-oyd-motion');
    if (m === 'off' || (mq && mq.matches)) return 0;
    return m === 'calm' ? 0.5 : 1;
  }
  var level = 1;

  function onPointer(e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now(); }
  function onMotion() {
    level = motionLevel();
    live.forEach(function (h) { h.settle(); });
    wake();
  }
  function onBoundary() { live.forEach(function (h) { if (h.talking) h.emphasise(); }); }

  function bind() {
    if (bound) return;
    bound = true; level = motionLevel();
    global.addEventListener('pointermove', onPointer, { passive: true });
    global.addEventListener('pointerdown', onPointer, { passive: true });
    document.addEventListener('visibilitychange', wake);
    document.addEventListener('oyd:speechboundary', onBoundary);
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMotion); else if (mq.addListener) mq.addListener(onMotion); }
    if (global.MutationObserver) {
      htmlObserver = new MutationObserver(onMotion);
      htmlObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-oyd-motion'] });
    }
    if (global.IntersectionObserver) {
      viewObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          live.forEach(function (h) { if (h.el === en.target) { h.visible = en.isIntersecting; h.el.classList.toggle('is-paused', !h.visible); } });
        });
        wake();
      }, { rootMargin: '80px' });
    }
  }
  function unbind() {
    if (!bound) return;
    bound = false;
    global.removeEventListener('pointermove', onPointer);
    global.removeEventListener('pointerdown', onPointer);
    document.removeEventListener('visibilitychange', wake);
    document.removeEventListener('oyd:speechboundary', onBoundary);
    if (mq) { if (mq.removeEventListener) mq.removeEventListener('change', onMotion); else if (mq.removeListener) mq.removeListener(onMotion); }
    if (htmlObserver) htmlObserver.disconnect();
    if (viewObserver) viewObserver.disconnect();
    htmlObserver = viewObserver = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function wake() {
    if (raf || !level || document.hidden || !live.some(function (h) { return h.visible; })) return;
    last = 0; raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (!level || document.hidden) return;
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016, any = false;
    last = now;
    live.slice().forEach(function (h) { if (h.visible) { any = true; h.frame(now, dt); } });
    if (any && !raf) raf = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------- human */

  var KEYS = Object.keys(MOODS.neutral);

  function Human(container, persona, opts) {
    var self = this, size = /^(sm|md|lg|xl)$/.test(opts.size) ? opts.size : 'lg';
    var interactive = opts.interactive !== false, label = opts.label == null ? size !== 'sm' : !!opts.label;
    this.persona = persona; this.look = LOOKS[persona.id]; this.interactive = interactive;
    this.talking = false; this.visible = true; this.dead = false; this.cache = {};
    this.mood = 'warm';

    var el = document.createElement('div');
    el.className = 'oydh oydh--' + size + ' oydh--' + persona.id + (interactive ? ' oydh--live' : '');
    el.setAttribute('data-oyd-human', persona.id);
    el.setAttribute('data-mood', this.mood);
    el.style.setProperty('--oydh-accent', persona.palette.accent);
    el.setAttribute('role', interactive ? 'button' : 'img');
    el.setAttribute('aria-label', persona.name + ', ' + persona.role);
    if (interactive) el.tabIndex = 0;
    el.innerHTML = '<span class="oydh-stage">' + compose(persona, 'oydh' + (++uidN) + '-', size) + '</span>' +
      (label ? '<span class="oydh-label" aria-hidden="true"><span class="oydh-name">' + persona.name + '</span><span class="oydh-role">' + persona.role + '</span></span>' : '');
    this.el = el;

    this.p = {}; this.g = {};
    el.querySelectorAll('[data-p]').forEach(function (n) { self.p[n.getAttribute('data-p')] = n; });
    el.querySelectorAll('[data-g]').forEach(function (n) { self.g[n.getAttribute('data-g')] = n; });
    this.cl = el.querySelector('[data-c="l"]'); this.cr = el.querySelector('[data-c="r"]');

    this.s = {};
    KEYS.forEach(function (k) { self.s[k] = MOODS.warm[k]; });
    this.v = { open: 0, pucker: 0, wide: 0, to: 0, tp: 0, tw: 0, next: 0, rest: 0 };
    this.look_ = { gx: 0, gy: 0, yaw: 0, pitch: 0, sx: 0, sy: 0, next: 0 };
    this.nod = 0; this.nodV = 0; this.browPop = 0; this.pulse = 0;
    this.phase = Math.random() * 100;
    this.blinkAt = performance.now() + rand(900, 3200); this.blinkT = -1; this.hoverSmile = 0; this.reactUntil = 0;

    if (interactive) {
      this.on = {
        enter: function () { self.hover = true; }, leave: function () { self.hover = false; },
        click: function () { self.react(); },
        key: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } }
      };
      el.addEventListener('pointerenter', this.on.enter); el.addEventListener('pointerleave', this.on.leave);
      el.addEventListener('focus', this.on.enter); el.addEventListener('blur', this.on.leave);
      el.addEventListener('click', this.on.click); el.addEventListener('keydown', this.on.key);
    }
    container.appendChild(el);
    bind(); live.push(this);
    if (viewObserver) viewObserver.observe(el);
    this.draw(0, 1, 0, 0);
    wake();
  }

  var H = Human.prototype;

  H.attr = function (node, key, name, val) {
    if (node && this.cache[key] !== val) { this.cache[key] = val; node.setAttribute(name, val); }
  };
  H.move = function (name, x, y, extra) {
    this.attr(this.g[name], 'g' + name, 'transform', 'translate(' + f(x) + ' ' + f(y) + ')' + (extra || ''));
  };

  H.target = function () {
    return MOODS[this.reactUntil > performance.now() ? 'happy' : this.mood];
  };

  /* Jump to the resting pose. Used when motion is off. */
  H.settle = function () {
    if (level) return;
    var m = this.target(), s = this.s, self = this;
    KEYS.forEach(function (k) { s[k] = m[k]; });
    this.v.open = this.talking ? 0.26 : 0; this.v.pucker = this.v.wide = 0;
    this.nod = this.browPop = 0;
    ['gx', 'gy', 'yaw', 'pitch'].forEach(function (k) { self.look_[k] = 0; });
    this.draw(0, 1, 0, 0);
  };

  H.emphasise = function () {
    if (!level) return;
    this.nodV += rand(5, 11) * level; this.pulse = 1;
    if (Math.random() < 0.3) this.browPop = 1;
  };

  H.speech = function (now, dt) {
    var v = this.v, k;
    if (!this.talking) { v.to = v.tp = v.tw = 0; }
    else if (now > v.next) {
      /* Words of 2-5 syllables, short breaths between them. */
      if (v.rest <= 0) {
        v.rest = Math.floor(rand(2, 6)); v.to = 0.02; v.tp = v.tw = 0; v.next = now + (Math.random() < 0.18 ? rand(240, 420) : rand(60, 120));
        if (Math.random() < 0.42) this.emphasise();
      } else if (v.to > 0.22) { /* consonant closes the jaw */
        v.to = rand(0.03, 0.14); v.next = now + rand(45, 85); v.rest--;
      } else {
        var shape = Math.random();
        v.to = shape < 0.3 ? rand(0.28, 0.42) : rand(0.4, 0.86);
        v.tp = shape < 0.3 ? rand(0.6, 1) : 0; v.tw = shape > 0.72 ? rand(0.2, 0.42) : 0;
        v.next = now + rand(80, 150);
      }
      if (this.pulse > 0.5) v.to = Math.min(1, v.to * 1.15);
    }
    k = 1 - Math.exp(-dt / 0.042);
    v.open += (v.to - v.open) * k; v.pucker += (v.tp - v.pucker) * k * 0.8; v.wide += (v.tw - v.wide) * k * 0.8;
  };

  H.frame = function (now, dt) {
    var s = this.s, m = this.target(), t = now / 1000 + this.phase, L = this.look_, self = this;
    var k = 1 - Math.exp(-dt / 0.2);
    KEYS.forEach(function (key) { s[key] += (m[key] - s[key]) * k; });
    this.hoverSmile += (((this.hover ? 1 : 0)) - this.hoverSmile) * k;

    this.speech(now, dt);
    this.pulse *= Math.exp(-dt / 0.2); this.browPop *= Math.exp(-dt / 0.34);
    this.nodV += (-this.nod * 110 - this.nodV * 13) * dt; this.nod += this.nodV * dt;

    /* gaze: eyes lead, head follows, both return to the viewer when the pointer rests */
    if (now > L.next) {
      L.next = now + rand(700, 2600);
      var far = Math.random() < 0.16 ? 0.34 : 0.1;
      L.sx = rand(-far, far); L.sy = rand(-far, far) * 0.6;
    }
    var px = 0, py = 0;
    if (this.interactive && now - pointer.t < 4500) {
      if (!this.rect || now - this.rectAt > 250) { this.rect = this.el.getBoundingClientRect(); this.rectAt = now; }
      var r = this.rect;
      px = clamp((pointer.x - r.left - r.width / 2) / Math.max(260, global.innerWidth * 0.36), -1, 1);
      py = clamp((pointer.y - r.top - r.height * 0.36) / Math.max(240, global.innerHeight * 0.45), -1, 1);
    }
    var ke = 1 - Math.exp(-dt / 0.06), kh = 1 - Math.exp(-dt / 0.42);
    L.gx += (clamp(px * 0.85 + s.gx + L.sx, -1, 1) - L.gx) * ke;
    L.gy += (clamp(py * 0.8 + s.gy + L.sy, -1, 1) - L.gy) * ke;
    L.yaw += (px * 0.9 * level - L.yaw) * kh; L.pitch += (py * 0.8 * level - L.pitch) * kh;

    /* blink: fast close, slower open, occasional double */
    var lid = 1;
    if (this.blinkT < 0 && now > this.blinkAt) this.blinkT = now;
    if (this.blinkT >= 0) {
      var b = now - this.blinkT;
      if (b < 75) lid = 1 - b / 75; else if (b < 105) lid = 0; else if (b < 255) { lid = (b - 105) / 150; lid = lid * (2 - lid); }
      else { this.blinkT = -1; this.blinkAt = now + (Math.random() < 0.14 ? 130 : rand(2300, this.talking ? 4400 : 6200)); }
    }
    this.draw(t, lid, Math.sin(t * 1.45), 1);
  };

  H.draw = function (t, lid, breath, alive) {
    var s = this.s, v = this.v, L = this.look, g = this.look_, P = this.p, self = this, a = alive * level;
    var talk = this.talking && alive ? 1 : 0;
    var yaw = clamp(g.yaw + s.yaw + L.yaw + a * (Math.sin(t * 0.43) * 0.12 + Math.sin(t * 0.91 + 2) * 0.06 + talk * Math.sin(t * 1.7) * 0.12), -1.15, 1.15);
    var pitch = clamp(g.pitch + s.pitch + a * (Math.sin(t * 0.61 + 1) * 0.08) + this.nod * 0.5, -1.1, 1.1);
    var roll = s.roll + a * (Math.sin(t * 0.37 + 4) * 0.9 + talk * Math.sin(t * 1.23) * 0.8) + yaw * 0.9;
    var by = -breath * 1.7 * a;

    this.attr(this.g.body, 'gbody', 'transform', 'translate(0 ' + f(by + a * 0.4) + ') translate(240 600) scale(' + (1 + breath * 0.0032 * a).toFixed(5) + ' ' + (1 + breath * 0.0046 * a).toFixed(5) + ') translate(-240 -600)');
    var hx = yaw * 3.4, hy = by * 1.35 + pitch * 2.4, rot = ' rotate(' + f(roll) + ' 240 392)';
    this.move('head', hx, hy, rot);
    this.move('hairback', hx - yaw * 5.5, hy - pitch * 2, rot);
    this.move('ears', -yaw * 4.6, -pitch * 2.4);
    this.move('jewel', -yaw * 4, -pitch * 2 + Math.abs(this.nod) * 0.6);
    this.move('features', yaw * 7.4, pitch * 5.4);
    this.move('nose', yaw * 3, pitch * 1.6);
    this.move('hairfront', yaw * 1.6, pitch * 0.8);
    this.move('neckshadow', hx * 1.4, pitch * 5 + v.open * 3);

    /* mouth */
    var smile = clamp(s.smile + this.hoverSmile * 0.24 + v.wide * 0.35 - v.pucker * 0.4, 0, 1.1);
    var open = clamp(Math.max(talk ? 0 : s.open, v.open), 0, 1);
    if (this.talking && s.open) open = clamp(open + s.open * 0.2, 0, 1);
    var jaw = open * 7.5, face = facePath(L, jaw);
    this.attr(P.face, 'pf', 'd', face); this.attr(P.face2, 'pf2', 'd', face);
    var M = mouthPaths(L, smile, open, v.pucker);
    ['upper', 'inner', 'lower', 'line'].forEach(function (n) { self.attr(P[n], 'p' + n, 'd', M[n]); });
    this.attr(P.lower2, 'plower2', 'd', M.lower);
    this.attr(P.line, 'plineo', 'opacity', f(0.82 * (1 - open * 0.6)));
    this.move('lipshine', 0, open * 17 + smile * 2);
    this.move('chinsh', 0, open * 17 + smile * 1.5); this.move('chin', 0, jaw);
    this.move('teeth', 0, smile * 1.6 - 1 - open * 1.5); this.move('tongue', 0, open * 5);
    this.move('beard', 0, jaw * 0.4);
    this.attr(this.cl, 'cl', 'transform', 'translate(' + f(M.l - (CX - L.mw)) + ' ' + f(M.cy - MOUTH_Y - 1) + ')');
    this.attr(this.cr, 'cr', 'transform', 'translate(' + f(M.r - (CX + L.mw)) + ' ' + f(M.cy - MOUTH_Y - 1) + ')');
    this.attr(this.g.folds, 'folds', 'opacity', f((L.lashes ? 0 : 0.06) + Math.max(0, smile - 0.45) * (L.lashes ? 0.34 : 0.5)));
    this.move('cheeks', 0, 2 - smile * 5.5);

    /* eyes and brows */
    var squint = clamp(s.squint + this.hoverSmile * 0.16 + smile * 0.1, 0, 1), ap = clamp(s.lid * (1 - g.gy * -0.05) - Math.max(0, g.gy) * 0.16, 0.4, 1.25) * lid;
    var lift = s.brow + this.browPop * 3.4 + this.hoverSmile * 1 - (1 - lid) * 1.3;
    [-1, 1].forEach(function (d) {
      var id = d < 0 ? 'l' : 'r', E = eyePaths(L, d, ap, squint), n;
      for (n in E) self.attr(P[n + id], n + id, 'd', E[n]);
      self.move('iris' + id, g.gx * 6.2, g.gy * 3.6 - 0.8);
      self.move('glint' + id, g.gx * 5, g.gy * 2.8 - 0.8);
      self.move('lidsh' + id, 0, (1 - Math.min(ap, 1)) * 10);
      /* asymmetry keeps the expression human */
      var up = lift * (d < 0 ? 1 : 0.86) + (self.mood === 'thinking' && d > 0 ? 1.6 : 0);
      self.move('brow' + id, 0, -up, ' rotate(' + f(d * s.inner * 1.5) + ' ' + (CX + d * 62) + ' 194)');
    });
  };

  H.setMood = function (mood) {
    mood = String(mood || '').toLowerCase();
    mood = MOODS[mood] ? mood : ALIAS[mood] || 'warm';
    if (this.dead) return;
    this.mood = mood; this.el.setAttribute('data-mood', mood);
    this.settle();
  };
  H.setTalking = function (on) {
    if (this.dead) return;
    on = !!on;
    if (on === this.talking) return;
    this.talking = on; this.v.next = 0; this.v.rest = 3;
    this.el.classList.toggle('is-talking', on);
    this.settle();
  };
  H.react = function () {
    if (this.dead) return;
    var self = this;
    this.reactUntil = performance.now() + 1500;
    this.nodV += 15 * level; this.browPop = level ? 1 : 0;
    this.settle();
    clearTimeout(this.reactTimer);
    this.reactTimer = setTimeout(function () { if (!self.dead) self.settle(); }, 1520);
    this.el.dispatchEvent(new CustomEvent('oyd:human-react', { bubbles: true, detail: { persona: this.persona.id } }));
  };
  H.destroy = function () {
    if (this.dead) return;
    this.dead = true; clearTimeout(this.reactTimer);
    var el = this.el, on = this.on;
    if (on) {
      el.removeEventListener('pointerenter', on.enter); el.removeEventListener('pointerleave', on.leave);
      el.removeEventListener('focus', on.enter); el.removeEventListener('blur', on.leave);
      el.removeEventListener('click', on.click); el.removeEventListener('keydown', on.key);
    }
    if (viewObserver) viewObserver.unobserve(el);
    live = live.filter(function (h) { return h.el !== el; });
    controllers['delete'](el);
    if (el.parentNode) el.parentNode.removeChild(el);
    if (!live.length) unbind();
  };

  /* -------------------------------------------------------------------- public api */

  var controllers = new Map();

  function node(ref) { return typeof ref === 'string' ? document.querySelector(ref) : ref; }

  /* Accepts a controller, the human element, anything inside it, a wrapper, or a selector. */
  function get(ref) {
    ref = node(ref);
    if (!ref) return null;
    if (!ref.nodeType) return ref.el ? controllers.get(ref.el) || null : null;
    var el = (ref.closest && ref.closest('[data-oyd-human].oydh')) || (ref.querySelector && ref.querySelector('[data-oyd-human].oydh'));
    return (el && controllers.get(el)) || null;
  }

  function mount(container, personaId, opts) {
    var host = node(container);
    if (!host || !host.appendChild) { if (global.console) console.warn('OYDHumans.mount: container not found', container); return null; }
    var persona = PERSONAS.filter(function (p) { return p.id === personaId; })[0] || PERSONAS[0];
    injectStyle();
    var h = new Human(host, persona, opts || {});
    var api = {
      el: h.el, persona: persona,
      setMood: function (m) { h.setMood(m); return api; },
      setTalking: function (b) { h.setTalking(b); return api; },
      react: function () { h.react(); return api; },
      destroy: function () { h.destroy(); }
    };
    controllers.set(h.el, api);
    return api;
  }
  function setMood(el, mood) { var c = get(el); if (c) c.setMood(mood); return c; }
  function setTalking(el, on) { var c = get(el); if (c) c.setTalking(on); return c; }

  global.OYDHumans = {
    PERSONAS: PERSONAS, MOODS: Object.keys(MOODS), mount: mount, get: get,
    setMood: setMood, setTalking: setTalking, setTalkingByEl: setTalking
  };
})(typeof window !== 'undefined' ? window : this);
