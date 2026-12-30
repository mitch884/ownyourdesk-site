/* Own Your Desk — cinematic VIP tour. Self-contained: window.OYDWalkthrough.
   One clock drives everything (steps, typing, counters, captions), so pause pauses all of it. */
(function () {
  'use strict';
  if (window.OYDWalkthrough) return;

  var SRC = (document.currentScript && document.currentScript.src) || '';
  var DESIGN_W = 1040, DESIGN_H = 560, MOBILE = 760;

  /* ---------- content ---------- */
  var ICON = {
    email: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>',
    wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8.3 18.8z"/><path d="M9 9.5c.3 2.7 2.6 5 5.3 5.3"/>',
    fb: '<path d="M12 4c4.7 0 8.5 3.3 8.5 7.5S16.7 19 12 19c-.9 0-1.8-.1-2.6-.4L6 20.5v-3.3c-1.6-1.4-2.5-3.4-2.5-5.7C3.5 7.3 7.3 4 12 4z"/><path d="M8 13l3-3 2.2 2L16 9.5"/>',
    chat: '<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    tg: '<path d="M21 4L3 11l6 2.5L11.5 20 21 4z"/><path d="M9 13.5L21 4"/>',
    sms: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2M10 7h4"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>',
    inbox: '<path d="M4 13l2.5-8h11L20 13v6H4z"/><path d="M4 13h5l1 2.5h4l1-2.5h5"/>',
    reply: '<path d="M5 4h14v12H10l-5 4z"/><path d="M9 10l2 2 4-4"/>',
    route: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h5.5"/>',
    chart: '<path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6"/>',
    key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l8 8M16 16l2-2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    pause: '<path d="M9 6v12M15 6v12"/>', play: '<path d="M8 5l11 7-11 7z"/>', replay: '<path d="M5 12a7 7 0 1 0 2.5-5.3"/><path d="M5 4v4h4"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sound: '<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>', mute: '<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M17 10l4 4M21 10l-4 4"/>'
  };
  function ic(n) { return '<svg class="ot-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  var GLYPH = '<svg class="ot-glyph" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 8h16a2.6 2.6 0 0 1 0 5.2H4A2.6 2.6 0 0 1 4 8Z" fill="#4C6FFF"/><path d="M4 16h21a2.6 2.6 0 0 1 0 5.2H4A2.6 2.6 0 0 1 4 16Z" fill="#fff"/><path d="M4 24h12a2.6 2.6 0 0 1 0 5.2H4A2.6 2.6 0 0 1 4 24Z" fill="#fff" opacity=".55"/><path d="M25.5 2.5l5 5a2.2 2.2 0 0 1-1.56 3.76h-5.6a2.2 2.2 0 0 1-2.2-2.2V4.06a2.2 2.2 0 0 1 3.76-1.56Z" fill="#4C6FFF"/></svg>';

  var CH = [
    ['email', 'Email'], ['ig', 'Instagram DMs'], ['wa', 'WhatsApp'], ['fb', 'Messenger'],
    ['chat', 'Live chat'], ['tg', 'Telegram'], ['sms', 'SMS'], ['x', 'X / Twitter']
  ];
  // status: done = answered from an approved template, wait = needs a person
  var MSG = [
    { q: 'Where is my order?', topic: 'Order status', to: 'Assistant', st: 'done', a: 'Your order is on its way. Here is your tracking link.' },
    { q: 'Do you ship to Canada?', topic: 'Shipping', to: 'Assistant', st: 'done', a: 'Yes, we ship to Canada. Rates show at checkout.' },
    { q: 'My parcel arrived damaged', topic: 'Urgent', to: 'Owner', st: 'wait' },
    { q: "What's your return policy?", topic: 'Returns', to: 'Assistant', st: 'done', a: 'Here is our return policy, with the steps to start a return.' },
    { q: 'Is this in stock in blue?', topic: 'Product', to: 'Assistant', st: 'done', a: 'Here is the product page with current stock by colour.' },
    { q: 'Can I change my address?', topic: 'Order change', to: 'Shipping', st: 'wait' },
    { q: 'What are your opening hours?', topic: 'General', to: 'Assistant', st: 'done', a: 'Here are our opening hours for this week.' },
    { q: 'I was charged twice', topic: 'Billing', to: 'Owner', st: 'wait' }
  ];
  var TPL = [
    { name: 'Where is my order?', q: 'Hi, where is my order? I ordered last week.',
      a: ['Thanks for checking in. Your order is on its way, and here is your tracking link. If it has not moved in two days, reply here and a person will look into it.',
          'Your order has shipped. Track it here. No movement in two days? Reply and a person will check.'] },
    { name: 'Do you ship to Canada?', q: 'Do you ship to Canada?',
      a: ['Yes, we ship to Canada. Rates and delivery times show at checkout before you pay.',
          'We do. You will see the rate and delivery time at checkout.'] }
  ];
  var NAV = [['inbox', 'Inbox'], ['reply', 'Replies'], ['route', 'Routing'], ['chart', 'Dashboard'], ['key', 'Handoff']];
  var PLANS = [
    ['Support Desk Setup — Small', '$599', 'one-time · up to 5 seats', 'https://square.link/u/XxJX8d1d', 'Buy Small'],
    ['Support Desk Setup — Growth', '$1,499', 'one-time · up to 30 seats', 'https://square.link/u/f0b1irDG', 'Buy Growth'],
    ['Own Your Desk — Setup', '$899', 'one-time · we host it, you own it', 'https://square.link/u/2l6GAihi', 'Buy Setup'],
    ['Own Your Desk — Managed Support', '$149', 'per month · any team size', 'https://square.link/u/wBHbuOcJ', 'Subscribe']
  ];
  // Sample figures for the dashboard scene. The panel labels them as sample data.
  var BARS = [['Email', 42], ['Instagram', 31], ['WhatsApp', 24], ['Messenger', 18], ['Live chat', 27], ['Other', 12]];

  /* ---------- state ---------- */
  var root, el = {}, S = null, scene = -1, opened = false, paused = false, muted = false, speaking = false, boundarySeen = false;
  var instant = false, userAct = false, tweens = [], raf = 0, last = 0, returnFocus = null, dockHuman = null, sceneHuman = null, mode = 'cinematic', prevOverflow = '', leaveTimer = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function vip() { return window.OYDVIP || null; }
  function settings() { try { return (vip() && vip().getSettings && vip().getSettings()) || {}; } catch (e) { return {}; } }
  function $(s, c) { return (c || S.el).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || S.el).querySelectorAll(s)); }
  function on(n, c) { (typeof n === 'string' ? $$(n) : [n]).forEach(function (x) { if (x) x.classList.add(c || 'on'); }); }
  function off(n, c) { (typeof n === 'string' ? $$(n) : [n]).forEach(function (x) { if (x) x.classList.remove(c || 'on'); }); }
  function isMobile() { return root.clientWidth < MOBILE; }
  function readMode() {
    mode = reduce.matches ? 'off' : (document.documentElement.getAttribute('data-oyd-motion') || settings().motion || 'cinematic');
    if (root) root.setAttribute('data-motion', mode);
  }

  /* ---------- clock ---------- */
  function tween(d, fn) {
    if (instant || mode === 'off') { fn(1); return; }
    tweens.push({ t: 0, d: d, fn: fn, user: userAct }); wake();
  }
  function later(d, fn) { tween(d, function (p) { if (p === 1) fn(); }); }
  function ease(p) { return 1 - Math.pow(1 - p, 3); }
  function count(node, to, d, fmt) { if (node) tween(d, function (p) { node.textContent = fmt(to * ease(p)); }); }
  function type(node, text, cps, done) {
    var n = -1;
    tween(text.length / cps, function (p) {
      var k = Math.round(text.length * p);
      if (k !== n) { n = k; node.textContent = text.slice(0, k); }
      if (p === 1 && done) done();
    });
  }
  function wake() { if (!raf && opened) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    if (!opened) return;
    var dt = Math.min(0.5, (now - last) / 1000); last = now;
    var mine = S, list = tweens;
    list.slice().forEach(function (w) {
      if (S !== mine || (paused && !w.user) || list.indexOf(w) < 0) return;
      w.t += dt;
      var p = Math.min(1, w.t / w.d);
      if (p === 1) list.splice(list.indexOf(w), 1);
      var u = userAct; userAct = w.user; w.fn(p); userAct = u;
    });
    if (!paused && S === mine) advance(dt);
    if (!paused || tweens.some(function (w) { return w.user; })) wake();
  }
  function advance(dt) {
    var mine = S;
    S.t += dt;
    while (S === mine && S.i < S.steps.length && S.steps[S.i][0] <= S.t) S.steps[S.i++][1]();
    if (S !== mine) return;
    if (speaking) S.dur = Math.max(S.dur, Math.min(S.base + 25, S.t + 2.2));
    if (!speaking || !boundarySeen) caption(S.t * 2.7);
    el.fill[scene].style.transform = 'scaleX(' + Math.min(1, S.t / S.dur) + ')';
    if (scene === SCENES.length - 1) { if (S.t >= S.dur) finish(); return; }
    if (!S.leaving && S.t > S.dur - 1.7) {
      S.leaving = true;
      point(scene === 0 ? $('.ot-enter') : $('.ot-nav [data-n="' + (scene + 1) + '"]'));
    }
    if (S.t >= S.dur) show(scene + 1);
  }
  function finish() { S.done = true; setPaused(true); }

  // Small screens scroll inside the app window, so bring the live part into view.
  function reveal(t, smooth) {
    var body = $('.ot-body');
    if (instant || mode === 'off' || !body || !t || !body.contains(t) || body.scrollHeight <= body.clientHeight + 1) return;
    var b = body.getBoundingClientRect(), k = b.height / body.offsetHeight || 1, q = t.getBoundingClientRect();
    if (q.bottom > b.bottom - 8 || q.top < b.top + 8) body.scrollBy({ top: (q.top + q.height / 2 - b.top - b.height / 2) / k, behavior: smooth ? 'smooth' : 'auto' });
  }

  /* ---------- ghost cursor ---------- */
  function point(t, click) {
    if (!t || instant || mode === 'off' || S.t < S.lead) return;
    reveal(t);
    var r = t.getBoundingClientRect(), o = root.getBoundingClientRect();
    var x = r.left - o.left + r.width * 0.55, y = r.top - o.top + r.height * 0.6;
    el.cursor.classList.add('on');
    el.cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    var win = $('.ot-win'), sp = $('.ot-spot');
    if (win && sp) {
      var w = win.getBoundingClientRect();
      sp.style.transform = 'translate3d(' + ((r.left + r.width / 2 - w.left) / w.width - 0.5) * 50 + '%,' + ((r.top + r.height / 2 - w.top) / w.height - 0.5) * 50 + '%,0)';
      on(sp);
    }
    later(0.86, function () {
      el.cursor.classList.remove('tap'); void el.cursor.offsetWidth; el.cursor.classList.add('tap');
      t.classList.add('is-hit');
      later(0.3, function () { t.classList.remove('is-hit'); if (sp) off(sp); });
      if (click) act(t);
    });
  }
  // Scripted click: the ghost cursor uses the same handlers as the visitor.
  function tap(sel) {
    return function () {
      var t = typeof sel === 'function' ? sel() : $(sel);
      if (!t) return;
      if (instant) act(t); else point(t, true);
    };
  }

  /* ---------- flying channel orbs ---------- */
  function fly(chan, target, i) {
    if (instant || mode !== 'cinematic' || !target || !root.animate) return;
    var o = root.getBoundingClientRect(), r = target.getBoundingClientRect(), side = i % 2 ? 1 : -1;
    var orb = document.createElement('div');
    orb.className = 'ot-fly'; orb.innerHTML = ic(chan);
    el.fx.appendChild(orb);
    var x1 = r.left - o.left + r.width / 2 - 23, y1 = r.top - o.top + r.height / 2 - 23;
    var x0 = side < 0 ? -70 : o.width + 30, y0 = o.height * (0.14 + 0.09 * (i % 6));
    var a = orb.animate([
      { transform: 'translate3d(' + x0 + 'px,' + y0 + 'px,0) scale(1.9)', opacity: 0 },
      { transform: 'translate3d(' + (x0 * 0.45 + x1 * 0.55) + 'px,' + (Math.min(y0, y1) - 46) + 'px,0) scale(1.4)', opacity: 1, offset: 0.5 },
      { transform: 'translate3d(' + x1 + 'px,' + y1 + 'px,0) scale(.6)', opacity: 0.2 }
    ], { duration: 780, easing: 'cubic-bezier(.4,0,.2,1)' });
    a.onfinish = a.oncancel = function () { orb.remove(); };
  }

  /* ---------- scene markup helpers ---------- */
  function win(active, crumb, pill, body, cls) {
    return '<div class="ot-win ' + (cls || '') + '">' +
      '<div class="ot-chrome"><i></i><i></i><i></i><b>' + crumb + '</b><span class="ot-pill">' + pill + '</span></div>' +
      '<div class="ot-shell"><div class="ot-nav" role="group" aria-label="App sections"><span class="ot-navlogo">' + GLYPH + 'Your desk</span>' +
      NAV.map(function (n, i) {
        return '<button type="button" data-act="nav" data-n="' + (i + 1) + '" aria-label="' + n[1] + '"' + (i + 1 === active ? ' class="on" aria-current="true"' : '') + '>' + ic(n[0]) + '<span>' + n[1] + '</span></button>';
      }).join('') + '<span class="ot-navfoot">' + ic('key') + 'Admin: you</span></div>' +
      '<div class="ot-body" tabindex="-1">' + body + '</div></div><div class="ot-spot" aria-hidden="true"></div></div>';
  }
  function floats(list) {
    return list.map(function (f, i) {
      return '<div class="ot-float" style="' + f[2] + ';--z:' + (f[3] || 90) + 'px;--d:' + (-i * 1.7) + 's" aria-hidden="true"><span>' + ic(f[0]) + f[1] + '</span></div>';
    }).join('');
  }
  var TAG = { done: 'Answered', wait: 'Needs you' };

  /* ---------- scenes ---------- */
  var SCENES = [
    {
      key: 'Welcome', title: 'Welcome to your front desk', dur: 12,
      say: function () { return 'Welcome. I am ' + guide().intro + '. This is your front desk: one place for every customer message, set up for you and owned by you. Walk with me.'; },
      html: function () {
        return '<div class="ot-lobby"><div class="ot-lobbycopy"><span class="ot-eyebrow">Private walkthrough</span>' +
          '<div class="ot-h1">Step up to<br><em>your own front desk.</em></div>' +
          '<div class="ot-lead">Six rooms, under two minutes. Everything on screen responds, so click whatever you like.</div>' +
          '<button type="button" class="ot-btn ot-enter" data-act="enter">Step inside' + ic('next') + '</button></div>' +
          '<div class="ot-booth"><div class="ot-halo"><i></i><i></i><i></i></div><div class="ot-human ot-human-xl"></div>' +
          '<div class="ot-counter"><div class="ot-countertop"></div><div class="ot-counterface">' + GLYPH + '<b>Own Your Desk</b><span>AI guide on duty</span></div></div>' +
          '<div class="ot-plaque p1">' + ic('inbox') + '<span><b>8 channels</b>one inbox</span></div>' +
          '<div class="ot-plaque p2">' + ic('key') + '<span><b>Admin access</b>always yours</span></div>' +
          '<div class="ot-plaque p3">' + ic('check') + '<span><b>Live</b>in 1 business day</span></div></div></div>';
      },
      steps: function () { return [[0.6, function () { on('.ot-plaque.p1'); }], [1.5, function () { on('.ot-plaque.p2'); }], [2.4, function () { on('.ot-plaque.p3'); if (sceneHuman && sceneHuman.react) try { sceneHuman.react(); } catch (e) {} }]]; }
    },
    {
      key: 'Inbox', title: 'Every channel, one inbox', dur: 17,
      say: function () { return 'Every channel arrives here: email, Instagram, WhatsApp, Messenger, live chat, Telegram, SMS and X. Each message is tagged, sorted and given an owner, so nothing slips through.'; },
      html: function () {
        return win(1, 'Inbox · All channels', '<b data-k="n">0</b> sorted',
          '<div class="ot-inbox"><div class="ot-list"><div class="ot-filters" role="group" aria-label="Filter messages">' +
          [['all', 'All'], ['done', 'Answered'], ['wait', 'Needs you']].map(function (f, i) { return '<button type="button" data-act="filter" data-f="' + f[0] + '" aria-pressed="' + (!i) + '">' + f[1] + '</button>'; }).join('') + '</div><div class="ot-rows">' +
          MSG.map(function (m, i) {
            return '<button type="button" class="ot-row" data-act="msg" data-i="' + i + '" data-st="' + m.st + '" tabindex="-1"><span class="ot-ava">' + ic(CH[i][0]) + '</span><span class="ot-rowtx"><b>' + CH[i][1] + '</b><span>' + m.q + '</span></span><span class="ot-tag t-' + m.st + '">' + TAG[m.st] + '</span></button>';
          }).join('') + '</div></div><div class="ot-read" data-k="read"><div class="ot-readempty">' + ic('inbox') + '<span>Messages are arriving</span></div></div></div>') +
          floats([['wa', 'WhatsApp', 'left:-2%;top:64%', 130], ['ig', 'Instagram', 'right:-5%;top:62%', 120], ['tg', 'Telegram', 'left:3%;top:79%', 80]]);
      },
      steps: function () {
        var s = MSG.map(function (m, i) { return [0.5 + i * 0.85, function () { arrive(i); }]; });
        return s.concat([[7.7, tap('.ot-row[data-i="2"]')], [10.4, tap('[data-f="wait"]')], [12.7, tap('[data-f="all"]')]]);
      }
    },
    {
      key: 'Replies', title: 'AI drafts. You approve.', dur: 18,
      say: function () { return 'The assistant drafts your reply templates in your voice. You read them, change the wording, and approve. Nothing reaches a customer until you do.'; },
      html: function () {
        return win(2, 'Replies · Templates', '<b data-k="ap">0</b> of 2 approved',
          '<div class="ot-replies"><div class="ot-tpls" role="group" aria-label="Templates"><div class="ot-label">Waiting for you</div>' +
          TPL.map(function (t, i) { return '<button type="button" data-act="tpl" data-i="' + i + '">' + ic('reply') + '<span><b>' + t.name + '</b><em>Draft</em></span></button>'; }).join('') +
          '<div class="ot-meter"><b data-k="big">0</b><span>approved by you</span></div></div>' +
          '<div class="ot-editor"><div class="ot-gate" data-k="gate">' + ic('lock') + '<span data-k="gatetx">Draft. Customers cannot see this.</span></div>' +
          '<div class="ot-bub in"><small>Customer asks</small><span data-k="q"></span></div>' +
          '<div class="ot-bub out"><small>Drafted by AI, in your voice</small><span class="ot-typed" data-k="a"></span><i class="ot-caret"></i><span class="ot-ghost" data-k="ghost" aria-hidden="true"></span></div>' +
          '<div class="ot-actions"><button type="button" class="ot-btn ghost" data-act="reword">Change wording</button><button type="button" class="ot-btn" data-act="approve">' + ic('check') + '<span>Approve</span></button></div>' +
          '<div class="ot-seal" aria-hidden="true">' + ic('check') + '<b>Approved</b><span>by the owner</span></div></div></div>') +
          floats([['lock', 'Nothing sent without you', 'left:17%;top:54%', 110], ['reply', 'Your voice', 'left:-2%;top:68%', 130]]);
      },
      steps: function () {
        return [[0.4, function () { loadTpl(0); }], [6.3, tap('[data-act="approve"]')], [9.2, tap('.ot-tpls [data-i="1"]')], [13.1, tap('[data-act="approve"]')]];
      }
    },
    {
      key: 'Routing', title: 'Always on, always routed', dur: 18,
      say: function () { return 'Routine questions get an approved answer. Urgent ones go to the right person. After you close for the day, the same rules keep working.'; },
      html: function () {
        return win(3, 'Routing · Rules', '<span data-k="shift">Store open</span>',
          '<div class="ot-routing"><div class="ot-orbitbox"><div class="ot-ring r1"></div><div class="ot-ring r2"></div><div class="ot-orbit">' +
          CH.map(function (c, i) { return '<div class="ot-sat" style="--a:' + i * 45 + 'deg"><i class="ot-pulse" style="--d:' + -i * 0.7 + 's"></i><button type="button" data-act="chan" data-i="' + i + '" aria-label="' + c[1] + '"><span>' + ic(c[0]) + '</span></button></div>'; }).join('') +
          '</div><div class="ot-hub">' + GLYPH + '<b data-k="hub">8 channels</b><span data-k="hub2">one inbox</span></div></div>' +
          '<div class="ot-flow"><div class="ot-try" role="group" aria-label="Send a sample message"><button type="button" data-act="flow" data-kind="routine">Send a routine question</button><button type="button" data-act="flow" data-kind="urgent">Send an urgent one</button></div>' +
          '<div class="ot-node n0">' + ic('inbox') + '<span><b>Message in</b><em data-k="fm">Waiting for a message</em></span></div>' +
          '<div class="ot-node n1">' + ic('route') + '<span><b>Your rules</b><em>Routine or urgent?</em></span></div>' +
          '<div class="ot-split"><div class="ot-node n2">' + ic('reply') + '<span><b>Approved reply</b><em>Answered automatically</em></span></div>' +
          '<div class="ot-node n3 warn">' + ic('key') + '<span><b>Right person</b><em>Assigned and flagged</em></span></div></div>' +
          '<div class="ot-node n4 warn">' + ic('next') + '<span><b>Escalation path</b><em>No reply yet? Next person. Included in Growth.</em></span></div></div>' +
          '<div class="ot-night"><div class="ot-sky"></div><div class="ot-disc"></div><svg class="ot-wave w1" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q75 5 150 30T300 30T450 30T600 30T750 30T900 30T1050 30T1200 30V60H0Z"/></svg><svg class="ot-wave w2" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34Q100 12 200 34T400 34T600 34T800 34T1000 34T1200 34V60H0Z"/></svg>' +
          '<div class="ot-nighttx"><b data-k="nt">Store open</b><span data-k="ns">Your team and the assistant share one inbox.</span></div><button type="button" class="ot-switch" data-act="night" role="switch" aria-checked="false" aria-label="After hours"><i></i></button></div></div>') +
          floats([['route', 'Your rules', 'left:-2%;top:64%', 130], ['check', 'Nothing lost', 'right:-6%;top:26%', 110]]);
      },
      steps: function () {
        return [[0.8, tap('[data-kind="routine"]')], [5, tap('[data-kind="urgent"]')], [9.8, tap('.ot-switch')], [12.8, tap('[data-kind="routine"]')]];
      }
    },
    {
      key: 'Dashboard', title: 'The owner’s view', dur: 18,
      say: function () { return 'This is your view as the owner: volume by channel, response time, and what needs you. In testing we migrated 30,000 conversations, and restored a full desk in 2.3 seconds.'; },
      html: function () {
        var max = 50;
        return win(4, 'Dashboard · Today', 'Sample data',
          '<div class="ot-dash"><div class="ot-tiles">' +
          [['t1', 'Answered automatically', 'sample'], ['t2', 'Need you', 'sample'], ['t3', 'Channels', 'one inbox'], ['t4', 'Per-seat fees', 'ever']].map(function (t) { return '<div class="ot-tile"><span>' + t[1] + '</span><b data-k="' + t[0] + '">0</b><em>' + t[2] + '</em></div>'; }).join('') + '</div>' +
          '<div class="ot-panel ot-pbars"><div class="ot-ptitle"><b>Messages by channel</b><span data-k="tip">Sample data</span></div><div class="ot-bars">' +
          BARS.map(function (b) { return '<button type="button" data-act="bar" data-l="' + b[0] + '" data-v="' + b[1] + '" aria-label="' + b[0] + ', ' + b[1] + ' messages, sample data"><i style="--h:' + b[1] / max + '"></i><span>' + b[0] + '</span></button>'; }).join('') + '</div></div>' +
          '<div class="ot-panel ot-pline"><div class="ot-ptitle"><b>First response time</b><span>Illustration, not a result</span></div><svg viewBox="0 0 320 130" role="img" aria-label="Illustration: first response time falling after go-live"><path class="g" d="M0 32H320M0 64H320M0 96H320"/><path class="v" d="M118 8V118"/><path class="ar" d="M0 34C40 26 80 38 118 32C160 26 178 88 226 98S290 104 312 105V122H0Z"/><path class="ln" pathLength="1" d="M0 34C40 26 80 38 118 32C160 26 178 88 226 98S290 104 312 105"/><circle cx="312" cy="105" r="5"/><text x="124" y="18">Desk goes live</text></svg></div>' +
          '<div class="ot-panel ot-mig"><div class="ot-ptitle"><b>Conversations migrated in testing</b><span>100% verified</span></div><div class="ot-num" data-k="mig">0</div><div class="ot-bar"><i data-k="migbar"></i></div></div>' +
          '<div class="ot-panel ot-drill"><div class="ot-ptitle"><b>Full restore, tested in a live drill</b><span data-k="ds">Ready</span></div><div class="ot-drillrow"><div class="ot-num"><span data-k="sec">0.0</span>s</div><button type="button" class="ot-btn" data-act="drill">Replay the drill</button></div><div class="ot-bar"><i data-k="drillbar"></i></div></div></div>') +
          floats([['chart', 'Your numbers', 'left:-2%;top:66%', 130], ['lock', 'Tested restore', 'right:-6%;top:69%', 110]]);
      },
      steps: function () {
        var r = function (v) { return String(Math.round(v)); };
        return [
          [0.5, function () { count($('[data-k="t1"]'), 14, 1.6, r); count($('[data-k="t2"]'), 3, 1.2, r); count($('[data-k="t3"]'), 8, 1.4, r); $('[data-k="t4"]').textContent = '$0'; on('.ot-tile'); }],
          [1.3, function () { on('.ot-bars'); }],
          [2.6, function () { on('.ot-pline'); reveal($('.ot-pline'), true); }],
          [4.2, tap('[data-act="bar"][data-l="Email"]')],
          [6.2, function () {
            var b = $('[data-k="migbar"]'); reveal($('.ot-mig'), true);
            count($('[data-k="mig"]'), 30000, 2.8, function (v) { return Math.round(v).toLocaleString('en-US'); });
            tween(2.8, function (p) { b.style.transform = 'scaleX(' + ease(p) + ')'; });
          }],
          [9.8, tap('[data-act="drill"]')]
        ];
      }
    },
    {
      key: 'Handoff', title: 'White-glove handoff', dur: 17,
      say: function () { return 'Here is the handoff. Check out, fill in a 10-minute intake, approve your replies, and go live within 1 business day. Admin access and your data stay yours.'; },
      html: function () {
        return win(5, 'Handoff · Your keys', 'No sales calls',
          '<div class="ot-hand"><div class="ot-keycard"><div class="ot-sheen"></div>' + GLYPH + '<span class="ot-eyebrow">Issued to the owner</span><b>Your desk.<br>Your keys.</b><ul><li>' + ic('check') + 'Admin access from day one</li><li>' + ic('check') + 'Full data export, free</li><li>' + ic('check') + 'A human reviews it before handover</li></ul></div>' +
          '<div class="ot-steps">' + ['Checkout', '10-minute intake', 'You approve', 'Live'].map(function (s, i) { return '<div class="ot-step"><i>' + (i === 3 ? ic('check') : i + 1) + '</i><span>' + s + '</span></div>'; }).join('') + '<div class="ot-stepbar"><i data-k="sb"></i></div></div>' +
          '<div class="ot-plans">' + PLANS.map(function (p, i) { return '<a class="ot-plan' + (i === 3 ? ' feat' : '') + '" href="' + p[3] + '" target="_blank" rel="noopener" aria-label="' + p[4] + ', ' + p[0] + ', ' + p[1] + ' ' + p[2] + '"><span class="ot-pn">' + p[0] + '</span><span class="ot-pp">' + p[1] + '</span><span class="ot-pd">' + p[2] + '</span><span class="ot-pb">' + p[4] + ic('next') + '</span></a>'; }).join('') + '</div>' +
          '<div class="ot-ctas"><a class="ot-btn" href="intake.html">Start the 10-minute intake</a><a class="ot-btn ghost" href="mailto:desk@ownyourdesk.online">Ask a question</a></div></div>', 'tall') +
          floats([['key', 'Yours to keep', 'left:-2%;top:66%', 130], ['check', 'Live in 1 business day', 'left:22%;top:33%', 90]]);
      },
      steps: function () {
        var s = [0, 1, 2, 3].map(function (i) { return [0.9 + i * 1.3, function () { on($$('.ot-step')[i]); var b = $('[data-k="sb"]'); b.style.transform = 'scaleX(' + i / 3 + ')'; }]; });
        return s.concat([[0.3, function () { on('.ot-keycard'); }], [5.9, function () { on('.ot-plan'); }], [7.5, function () { point($('.ot-plan.feat')); }], [10.5, function () { point($('.ot-ctas .ot-btn')); }]]).sort(function (a, b) { return a[0] - b[0]; });
      }
    }
  ];

  /* ---------- scene behaviour ---------- */
  function arrive(i) {
    var row = $('.ot-row[data-i="' + i + '"]');
    fly(CH[i][0], $('.ot-ava', row), i);
    later(mode === 'cinematic' ? 0.55 : 0, function () {
      on(row); row.tabIndex = 0;
      $('[data-k="n"]').textContent = S.n = (S.n || 0) + 1;
      later(0.4, function () { on(row, 'sorted'); });
    });
  }
  function loadTpl(i) {
    var t = TPL[i], a = $('[data-k="a"]');
    S.tpl = i; S.v = 0; S.typing = (S.typing || 0) + 1;
    var mine = S.typing, ok = S.ok && S.ok[i];
    $$('.ot-tpls button').forEach(function (b, k) { b.classList.toggle('on', k === i); });
    $('[data-k="q"]').textContent = t.q;
    $('[data-k="ghost"]').textContent = t.a[0];
    $('.ot-editor').classList.toggle('approved', !!ok);
    $('[data-k="gatetx"]').textContent = ok ? 'Approved by you. Active on your desk.' : 'Draft. Customers cannot see this.';
    $('[data-act="approve"]').disabled = $('[data-act="reword"]').disabled = !!ok;
    if (ok) { a.textContent = t.a[S.ok[i] - 1]; return; }
    write(t.a[0], mine);
  }
  function write(text, mine) {
    var a = $('[data-k="a"]'), n = -1;
    a.textContent = ''; on('.ot-editor', 'typing');
    tween(text.length / 42, function (p) {
      if (S.typing !== mine) return;
      var k = Math.round(text.length * p);
      if (k !== n) { n = k; a.textContent = text.slice(0, k); }
      if (p === 1) off('.ot-editor', 'typing');
    });
  }
  function runFlow(kind) {
    var urgent = kind === 'urgent', id = S.flow = (S.flow || 0) + 1;
    off('.ot-node');
    $$('.ot-try button').forEach(function (b) { b.classList.toggle('on', b.dataset.kind === kind); });
    $('[data-k="fm"]').textContent = urgent ? '“My parcel arrived damaged”' : '“Do you ship to Canada?”';
    [['.n0', 0.05], ['.n1', 0.8]].concat(urgent ? [['.n3', 1.6], ['.n4', 2.5]] : [['.n2', 1.6]]).forEach(function (x) {
      later(x[1], function () { if (S.flow === id) { on(x[0]); reveal($(x[0]), true); } });
    });
  }
  var ACT = {
    nav: function (b) { show(+b.dataset.n); },
    enter: function () { show(1); },
    filter: function (b) {
      $$('.ot-filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      $$('.ot-row').forEach(function (r) { r.classList.toggle('dim', b.dataset.f !== 'all' && r.dataset.st !== b.dataset.f); });
    },
    msg: function (b) {
      var i = +b.dataset.i, m = MSG[i], done = m.st === 'done';
      $$('.ot-row').forEach(function (r) { r.classList.toggle('sel', r === b); });
      $('[data-k="read"]').innerHTML = '<div class="ot-readin"><div class="ot-readhead"><span class="ot-ava">' + ic(CH[i][0]) + '</span><b>' + CH[i][1] + '</b><span class="ot-tag t-' + m.st + ' on">' + TAG[m.st] + '</span></div>' +
        '<div class="ot-bub in"><small>Customer</small>' + m.q + '</div>' +
        (done ? '<div class="ot-bub out"><small>Sent from your approved template</small>' + m.a + '</div>' : '<div class="ot-bub hold"><small>Held for a person</small>Not a routine question, so the assistant did not answer it. It was assigned instead.</div>') +
        '<div class="ot-facts"><span><small>Topic</small><b>' + m.topic + '</b></span><span><small>Assigned to</small><b>' + m.to + '</b></span><span><small>Status</small><b>' + (done ? 'Closed' : 'Open') + '</b></span></div></div>';
      on($('[data-k="read"]'));
      void S.el.offsetWidth; on('.ot-readin');
    },
    tpl: function (b) { loadTpl(+b.dataset.i); },
    reword: function () { if (S.tpl == null) return; S.v = 1 - S.v; var t = TPL[S.tpl].a[S.v]; $('[data-k="ghost"]').textContent = t; write(t, ++S.typing); },
    approve: function (b) {
      if (S.tpl == null || b.disabled) return;
      S.ok = S.ok || {}; S.ok[S.tpl] = S.v + 1; S.typing++;
      $('[data-k="a"]').textContent = TPL[S.tpl].a[S.v];
      off('.ot-editor', 'typing'); on('.ot-editor', 'approved');
      $('[data-k="gatetx"]').textContent = 'Approved by you. Active on your desk.';
      b.disabled = $('[data-act="reword"]').disabled = true;
      var t = $('.ot-tpls [data-i="' + S.tpl + '"]'), n = Object.keys(S.ok).length;
      on(t, 'ok'); $('em', t).textContent = 'Approved';
      $('[data-k="ap"]').textContent = $('[data-k="big"]').textContent = n;
      on('.ot-meter', 'bump'); later(0.4, function () { off('.ot-meter', 'bump'); });
    },
    chan: function (b) {
      $$('.ot-sat').forEach(function (s) { s.classList.toggle('on', s.contains(b)); });
      $('[data-k="hub"]').textContent = CH[b.dataset.i][1]; $('[data-k="hub2"]').textContent = 'same inbox, same rules';
    },
    flow: function (b) { runFlow(b.dataset.kind); },
    night: function (b) {
      var n = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', n); $('.ot-routing').classList.toggle('night', n);
      $('[data-k="nt"]').textContent = $('[data-k="shift"]').textContent = n ? 'After hours' : 'Store open';
      $('[data-k="ns"]').textContent = n ? 'Approved answers keep working. Urgent messages are flagged for you.' : 'Your team and the assistant share one inbox.';
    },
    bar: function (b) {
      $$('.ot-bars button').forEach(function (x) { x.classList.toggle('sel', x === b); });
      $('[data-k="tip"]').textContent = b.dataset.l + ' · ' + b.dataset.v + ' (sample)';
    },
    drill: function () {
      var id = S.drill = (S.drill || 0) + 1, sec = $('[data-k="sec"]'), bar = $('[data-k="drillbar"]'), st = $('[data-k="ds"]');
      st.textContent = 'Restoring';
      tween(2.3, function (p) {
        if (S.drill !== id) return;
        sec.textContent = (2.3 * p).toFixed(1); bar.style.transform = 'scaleX(' + p + ')';
        if (p === 1) st.textContent = 'Restored';
      });
    }
  };
  function act(t) { if (!t.disabled && ACT[t.dataset.act]) ACT[t.dataset.act](t); }

  /* ---------- guide ---------- */
  function guide() {
    var H = window.OYDHumans, id = settings().persona || 'ava', list = (H && H.PERSONAS) || [];
    var p = list.filter(function (x) { return x.id === id; })[0] || list[0];
    return p ? { id: p.id, name: p.name, intro: p.name + ', your AI guide' } : { id: id, name: 'Your AI guide', intro: 'your AI guide' };
  }
  var BUST = '<svg class="ot-bust" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="otb1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4C6FFF"/><stop offset="1" stop-color="#12233D"/></linearGradient><linearGradient id="otb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c6ee"/></linearGradient></defs><path d="M22 200c4-42 36-58 78-58s74 16 78 58z" fill="url(#otb1)"/><path d="M82 128h36v22c-8 12-28 12-36 0z" fill="#c9d3f2"/><ellipse cx="100" cy="88" rx="38" ry="47" fill="url(#otb2)"/><path d="M60 88c-4-44 20-60 42-60s44 16 38 60c-6-26-16-36-36-36S66 62 60 88z" fill="#0A1B33"/><g class="ot-bl" fill="#12233D"><ellipse cx="86" cy="90" rx="4" ry="5"/><ellipse cx="114" cy="90" rx="4" ry="5"/></g><path class="ot-mouth" d="M88 112q12 9 24 0" fill="none" stroke="#3A5BD9" stroke-width="4" stroke-linecap="round"/></svg>';
  function mountHuman(box, size) {
    box.innerHTML = '<div class="ot-humanhost"></div>';
    var host = box.firstChild, H = window.OYDHumans, c = null;
    if (H && H.mount) {
      try { c = H.mount(host, guide().id, { size: size, interactive: mode === 'cinematic', label: false }); } catch (e) { c = null; }
    }
    if (!c) { host.innerHTML = BUST; host.className += ' fb'; }
    fitHuman(box);
    return c;
  }
  // Persona art sets its own size, so scale whatever it renders to our frame.
  function fitHuman(box) {
    var host = box && box.firstChild, n = host && host.firstElementChild;
    if (!n || host.classList.contains('fb')) return;
    host.style.transform = 'none';
    var w = n.offsetWidth || box.clientWidth, h = n.offsetHeight || box.clientHeight;
    if (!w || !h) return;
    var k = box.classList.contains('ot-human-xl') ? Math.min(box.clientWidth / w, box.clientHeight / h) : Math.max(box.clientWidth / w, box.clientHeight / h);
    host.style.transform = 'scale(' + k + ')';
  }
  function kill(c) { if (c && c.destroy) try { c.destroy(); } catch (e) {} }
  function talk(v) {
    root.classList.toggle('is-talking', v);
    [dockHuman, sceneHuman].forEach(function (c) { if (c && c.setTalking) try { c.setTalking(v); } catch (e) {} });
  }

  /* ---------- captions + narration ---------- */
  function setCaption(text) {
    el.title.textContent = SCENES[scene].title;
    el.live.textContent = SCENES[scene].title + '. ' + text;
    var at = 0;
    S.words = text.split(' ').map(function (w) { var o = { w: w, at: at }; at += w.length + 1; return o; });
    el.cap.innerHTML = '';
    S.words.forEach(function (o) { o.el = document.createElement('span'); o.el.textContent = o.w + ' '; el.cap.appendChild(o.el); });
    S.said = 0;
  }
  function caption(n) {
    n = Math.min(S.words.length, Math.floor(n));
    while (S.said < n) S.words[S.said++].el.className = 'on';
    if (!speaking) talkState(n < S.words.length);
  }
  function talkState(v) { if (S.talk !== v) { S.talk = v; talk(v); } }
  function speak(from) {
    var v = vip(), ua = navigator.userActivation;
    if (muted || !v || !v.speak || settings().voice === false || (ua && !ua.hasBeenActive)) return;
    boundarySeen = false; S.off = from || 0;
    try { v.speak(S.text.slice(S.off), { source: 'tour', persona: guide().id }); } catch (e) {}
  }
  function hush() { speaking = false; try { if (vip() && vip().stopSpeech) vip().stopSpeech(); } catch (e) {} }
  function onSpeech(e) {
    if (!opened || !S || paused) return;
    speaking = !!(e.detail && e.detail.active);
    if (speaking) talkState(true); else if (boundarySeen) { caption(1e3); }
  }
  function onBoundary(e) {
    if (!opened || !S || !speaking || !e.detail || typeof e.detail.charIndex !== 'number') return;
    boundarySeen = true;
    var c = S.off + e.detail.charIndex;
    caption(S.words.filter(function (o) { return o.at <= c; }).length);
  }

  /* ---------- scene switching ---------- */
  function show(n, jump) {
    n = Math.max(0, Math.min(SCENES.length - 1, n | 0));
    if (n === scene && !jump) return;
    var dir = n >= scene ? 1 : -1, prev = S, d = SCENES[n];
    hush(); tweens = []; el.fx.innerHTML = '';
    clearTimeout(leaveTimer);
    Array.prototype.slice.call(el.world.children).forEach(function (c) { if (!prev || c !== prev.el) c.remove(); });
    kill(sceneHuman); sceneHuman = null;
    if (prev) {
      prev.el.inert = true; prev.el.className = 'ot-scene ' + (dir > 0 ? 'gone-fwd' : 'gone-back');
      leaveTimer = setTimeout(function () { prev.el.remove(); }, mode === 'off' ? 0 : 900);
    }
    scene = n;
    var box = document.createElement('div');
    box.className = 'ot-scene s' + n + ' ' + (dir > 0 ? 'from-fwd' : 'from-back');
    box.innerHTML = '<div class="ot-size"><div class="ot-fit"><div class="ot-sway">' + d.html() + '</div></div></div>';
    el.world.appendChild(box);
    S = { el: box, t: 0, i: 0, dur: d.dur, base: d.dur, lead: 0, steps: d.steps(), text: d.say() };
    root.setAttribute('data-scene', n);
    setCaption(S.text);
    fit();
    if (n === 0) sceneHuman = mountHuman($('.ot-human-xl'), 'xl');
    void box.offsetWidth;
    box.classList.remove('from-fwd', 'from-back'); on(box, 'here');
    dolly();
    el.tabs.forEach(function (b, i) {
      b.classList.toggle('on', i === n); b.classList.toggle('past', i < n);
      if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      el.fill[i].style.transform = 'scaleX(' + (i < n ? 1 : 0) + ')';
    });
    el.prev.disabled = n === 0; el.next.disabled = n === SCENES.length - 1;
    el.count.textContent = (n + 1) + ' / ' + SCENES.length;
    off(el.cursor);
    if (paused || mode === 'off') {
      // Paused or motion off: present the finished room at once, nothing left mid-air.
      S.whole = true; instant = true;
      S.steps.forEach(function (s) { s[1](); });
      instant = false; S.i = S.steps.length; caption(1e3);
      el.fill[n].style.transform = 'scaleX(1)'; talkState(false);
      if (!paused) speak();
    } else later(0.7, function () { speak(); });
    wake();
  }
  function dolly() {
    var z = mode === 'cinematic' ? scene * 460 : 0;
    el.hall.style.transform = 'translate3d(0,0,' + z + 'px)';
    el.arches.forEach(function (a, i) {
      var rel = -260 - i * 460 + z;
      a.style.opacity = rel > -120 ? 0 : Math.max(0.1, 1 - Math.abs(rel + 260) / 2600);
    });
  }
  function fit() {
    if (!S) return;
    var W = el.stage.clientWidth, H = el.stage.clientHeight, m = isMobile(), f = $('.ot-fit'), s = $('.ot-size');
    var w = m ? Math.min(W - 20, 520) : DESIGN_W, h = m ? Math.max(H - 16, 380) : DESIGN_H;
    var k = m ? 1 : Math.max(0.62, Math.min(1.25, (W - 90) / w, (H - 24) / h));
    root.classList.toggle('is-m', m);
    f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = 'scale(' + k + ')';
    s.style.width = w * k + 'px'; s.style.height = h * k + 'px';
    S.el.classList.toggle('scrolls', h * k > H + 2);
    fitHuman($('.ot-human-xl')); fitHuman(el.guide);
  }

  /* ---------- transport ---------- */
  function setPaused(p) {
    paused = p; root.classList.toggle('is-paused', p);
    var ended = S && S.done;
    el.play.innerHTML = ic(p ? (ended ? 'replay' : 'play') : 'pause');
    el.play.setAttribute('aria-label', p ? (ended ? 'Replay the tour' : 'Play the tour') : 'Pause the tour');
    if (p) { hush(); talkState(false); }
  }
  function toggle() {
    if (!paused) { setPaused(true); return; }
    if (S.done) { S.done = false; setPaused(false); show(0); return; }
    var whole = S.whole; setPaused(false);
    if (whole && mode !== 'off') { show(scene, true); return; }
    if (S.said < S.words.length) speak(S.words[S.said].at);
    wake();
  }
  function mute() {
    muted = !muted;
    el.snd.innerHTML = ic(muted ? 'mute' : 'sound');
    el.snd.setAttribute('aria-pressed', !muted);
    if (muted) hush(); else if (!paused && S.said < S.words.length) speak(S.words[S.said].at);
  }
  function go(n) { if (opened) { if (S) S.done = false; show(n); setPaused(paused); } }

  /* ---------- build ---------- */
  function ensureCss() {
    if (document.querySelector('link[href*="walkthrough.css"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = SRC ? SRC.replace(/walkthrough\.js/, 'walkthrough.css') : '/assets/walkthrough.css';
    l.onload = fit; document.head.appendChild(l);
  }
  function btn(k, icon, label) { return '<button type="button" class="ot-round" data-ui="' + k + '" aria-label="' + label + '">' + ic(icon) + '</button>'; }
  function build() {
    root = document.createElement('div');
    root.id = 'oyd-tour'; root.className = 'ot'; root.tabIndex = -1; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Own Your Desk guided tour');
    var arches = '', dust = '', i;
    for (i = 0; i < 9; i++) arches += '<div class="ot-arch" style="transform:translate(-50%,-50%) translateZ(' + (-260 - i * 460) + 'px)"><i></i></div>';
    for (i = 0; i < 12; i++) dust += '<i style="left:' + (i * 37 + 9) % 100 + '%;top:' + (i * 23 + 14) % 78 + '%;--s:' + (4 + (i * 5) % 12) + 'px;--d:' + -(i * 1.9) + 's"></i>';
    root.innerHTML =
      '<div class="ot-bg" aria-hidden="true"><div class="ot-aur a1"></div><div class="ot-aur a2"></div><div class="ot-aur a3"></div><div class="ot-room"><div class="ot-hall"><div class="ot-floor"></div>' + arches + '</div></div><div class="ot-dust">' + dust + '</div><div class="ot-vig"></div></div>' +
      '<div class="ot-top"><span class="ot-brand">' + GLYPH + '<b>Own Your Desk</b></span><span class="ot-count"></span><span class="ot-tools">' + btn('snd', 'sound', 'Narration') + btn('close', 'close', 'Close the tour') + '</span></div>' +
      '<div class="ot-stage"><div class="ot-world"></div></div>' +
      '<div class="ot-dock"><div class="ot-guide"><div class="ot-human ot-human-sm"></div><i class="ot-on"></i></div>' +
      '<div class="ot-say"><div class="ot-title"></div><div class="ot-cap" aria-hidden="true"></div></div>' +
      '<div class="ot-ctrl">' + btn('prev', 'prev', 'Previous room') + btn('play', 'pause', 'Pause the tour') + btn('next', 'next', 'Next room') + '</div>' +
      '<div class="ot-rail" role="group" aria-label="Tour rooms">' + SCENES.map(function (s, n) { return '<button type="button" data-ui="tab" data-n="' + n + '" aria-label="Room ' + (n + 1) + ', ' + s.key + '"><i><b></b></i><span>' + s.key + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="ot-fx" aria-hidden="true"></div><div class="ot-cursor" aria-hidden="true"><i></i><svg viewBox="0 0 24 24"><path d="M4 2l15 11-7 1.2L8.5 21z"/></svg></div><div class="ot-sr" aria-live="polite"></div>';
    document.body.appendChild(root);
    var q = function (s) { return root.querySelector(s); }, qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    el = { stage: q('.ot-stage'), world: q('.ot-world'), hall: q('.ot-hall'), arches: qa('.ot-arch'), dust: q('.ot-dust'), fx: q('.ot-fx'), cursor: q('.ot-cursor'), title: q('.ot-title'), cap: q('.ot-cap'), live: q('.ot-sr'), count: q('.ot-count'),
      tabs: qa('.ot-rail button'), fill: qa('.ot-rail b'), prev: q('[data-ui="prev"]'), next: q('[data-ui="next"]'), play: q('[data-ui="play"]'), snd: q('[data-ui="snd"]'), guide: q('.ot-human-sm') };
    el.snd.setAttribute('aria-pressed', 'true');

    root.addEventListener('click', function (e) {
      var u = e.target.closest('[data-ui]'), a = e.target.closest('[data-act]');
      if (u) {
        var k = u.dataset.ui;
        if (k === 'close') close(); else if (k === 'play') toggle(); else if (k === 'snd') mute();
        else if (k === 'prev') go(scene - 1); else if (k === 'next') go(scene + 1); else go(+u.dataset.n);
      } else if (a && S && S.el.contains(a)) { lead(); userAct = true; act(a); userAct = false; if (S) S.done = false; }
    });
    // Visitor takes over: hide the ghost cursor and hold the room for them.
    el.stage.addEventListener('pointerdown', lead);
    var px = 0, py = 0, queued = false;
    root.addEventListener('pointermove', function (e) {
      if (mode !== 'cinematic' || e.pointerType !== 'mouse') return;
      px = e.clientX / root.clientWidth - 0.5; py = e.clientY / root.clientHeight - 0.5;
      if (queued) return; queued = true;
      requestAnimationFrame(function () {
        queued = false;
        el.world.style.transform = 'rotateY(' + px * 7 + 'deg) rotateX(' + -py * 5 + 'deg)';
        el.dust.style.transform = 'translate3d(' + px * -46 + 'px,' + py * -30 + 'px,0)';
        el.hall.parentNode.style.transform = 'translate3d(' + px * -22 + 'px,' + py * -12 + 'px,0)';
      });
    });
  }
  function lead() { if (!S) return; S.lead = S.t + 6; S.dur = Math.max(S.dur, S.t + 8); S.leaving = false; off(el.cursor); off('.ot-spot'); }

  function onKey(e) {
    if (!opened) return;
    var k = e.key, t = e.target;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (k === 'ArrowRight') { e.preventDefault(); go(scene + 1); }
    else if (k === 'ArrowLeft') { e.preventDefault(); go(scene - 1); }
    else if (k === ' ' && !(t.closest && t.closest('button,a'))) { e.preventDefault(); toggle(); }
    else if (k === 'Tab') {
      var f = Array.prototype.slice.call(root.querySelectorAll('button:not(:disabled):not([tabindex="-1"]),a[href]')).filter(function (x) { return x.getClientRects().length && !x.closest('[inert]'); });
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  }
  function onSettings() {
    // Integration writes the html attribute from the same event; read after it settles.
    setTimeout(function () { if (!opened) return; var was = mode; readMode(); if (was !== mode) { if (mode !== 'cinematic') el.world.style.transform = ''; show(scene, true); } }, 0);
  }
  function onHide() { if (opened && document.hidden && !paused) setPaused(true); }

  /* ---------- API ---------- */
  function open(n) {
    n = Math.max(0, Math.min(SCENES.length - 1, parseInt(n, 10) || 0));
    if (opened) { go(n); return; }
    if (!document.body) return;
    ensureCss();
    if (!root) build();
    readMode();
    returnFocus = document.activeElement;
    opened = true; scene = -1; S = null; paused = false;
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    root.hidden = false;
    root.classList.toggle('is-m', isMobile());
    dockHuman = mountHuman(el.guide, 'sm');
    root.focus({ preventScroll: true });
    show(n); setPaused(false);
    void root.offsetWidth; root.classList.add('is-open');
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', fit);
    if (document.readyState !== 'complete') window.addEventListener('load', fit, { once: true });
  }
  function close() {
    if (!opened) return;
    hush(); opened = false; paused = true; tweens = [];
    cancelAnimationFrame(raf); raf = 0; clearTimeout(leaveTimer);
    root.classList.remove('is-open', 'is-paused'); root.hidden = true;
    kill(dockHuman); kill(sceneHuman); dockHuman = sceneHuman = null;
    el.world.innerHTML = el.fx.innerHTML = el.guide.innerHTML = '';
    S = null; scene = -1;
    document.documentElement.style.overflow = prevOverflow;
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
  }

  document.addEventListener('oyd:speech', onSpeech);
  document.addEventListener('oyd:speechboundary', onBoundary);
  document.addEventListener('oyd:settings', onSettings);
  document.addEventListener('visibilitychange', onHide);
  ['oyd:starttour', 'oyd:opentour'].forEach(function (n) { document.addEventListener(n, function () { if (!opened) open(0); }); });
  if (reduce.addEventListener) reduce.addEventListener('change', onSettings);

  window.OYDWalkthrough = {
    open: open, close: close, goTo: go,
    next: function () { go(scene + 1); }, prev: function () { go(scene - 1); },
    isOpen: function () { return opened; }
  };
})();
