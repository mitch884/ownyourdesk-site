/* Own Your Desk — VIP experience integration */
(function () {
  'use strict';
  var mounted = new Map();
  var heroCtrl = null;
  var liveTimer = null;
  var feedIndex = 0;

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function motionOff() {
    var s = window.OYDVIP && window.OYDVIP.getSettings ? window.OYDVIP.getSettings() : null;
    var m = (s && s.motion) || document.documentElement.getAttribute('data-oyd-motion') || 'cinematic';
    return m === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function mountHumans() {
    if (!window.OYDHumans || !window.OYDHumans.mount) return;
    document.querySelectorAll('[data-oyd-human]').forEach(function (el) {
      if (el.dataset.oydMounted === '1') return;
      var id = el.getAttribute('data-oyd-human') || 'ava';
      var size = el.getAttribute('data-size') || (el.closest('.vip-human-stage') ? 'xl' : 'lg');
      try {
        var ctrl = window.OYDHumans.mount(el, id, {
          size: size,
          interactive: true,
          label: el.closest('.experience-card') !== null
        });
        mounted.set(el, ctrl);
        el.dataset.oydMounted = '1';
        if (el.classList.contains('vip-human-stage') && !heroCtrl) heroCtrl = ctrl;
      } catch (err) {
        if (window.console && console.warn) console.warn('[OYDVIP] human mount failed', err);
      }
    });
  }

  function bindActions() {
    document.addEventListener('click', function (e) {
      var tour = e.target.closest ? e.target.closest('[data-oyd-tour]') : null;
      if (tour) {
        e.preventDefault();
        if (window.OYDVIP) window.OYDVIP.startAmbient && window.OYDVIP.startAmbient();
        if (window.OYDWalkthrough && window.OYDWalkthrough.open) window.OYDWalkthrough.open(0);
        else document.dispatchEvent(new CustomEvent('oyd:opentour'));
        return;
      }
      var who = e.target.closest ? e.target.closest('[data-oyd-concierge]') : null;
      if (who) {
        e.preventDefault();
        var persona = who.getAttribute('data-oyd-concierge') || 'ava';
        if (window.OYDVIP && window.OYDVIP.openConcierge) window.OYDVIP.openConcierge(persona);
        return;
      }
    });
    document.addEventListener('oyd:starttour', function () {
      if (window.OYDWalkthrough && window.OYDWalkthrough.open) window.OYDWalkthrough.open(0);
    });
  }

  function bindSpeechToHumans() {
    document.addEventListener('oyd:speech', function (e) {
      var active = !!(e.detail && e.detail.active);
      var persona = e.detail && e.detail.persona;
      mounted.forEach(function (ctrl, el) {
        if (!ctrl || !ctrl.setTalking) return;
        var id = el.getAttribute('data-oyd-human');
        if (!persona || id === persona) ctrl.setTalking(active);
      });
    });
  }

  /* Live inbox feed in the hero app window */
  var FEED = [
    { ini: 'SC', color: '#3A5BD9', who: 'Email customer', meta: 'Email · just now', msg: 'Can I swap the size on order #48219?', tag: 'Answered', cls: 't-done' },
    { ini: 'IG', color: '#1F9D6B', who: 'Instagram DM', meta: 'just now', msg: 'Is the linen set back in stock?', tag: 'Auto-draft', cls: 't-auto' },
    { ini: 'WA', color: '#C77E14', who: 'WhatsApp', meta: 'just now', msg: 'Where is my parcel? Tracking says LA.', tag: 'Answered', cls: 't-done' },
    { ini: 'FB', color: '#5B6478', who: 'Facebook', meta: 'just now', msg: 'Do you refund delivery fees?', tag: 'Needs you', cls: 't-wait' },
    { ini: 'TT', color: '#3A5BD9', who: 'TikTok → email', meta: 'just now', msg: 'How long does shipping take to CA?', tag: 'Answered', cls: 't-done' },
    { ini: 'CH', color: '#1F9D6B', who: 'Live chat', meta: 'just now', msg: 'Can I change the delivery address?', tag: 'Auto-draft', cls: 't-auto' }
  ];

  function startLiveFeed() {
    var feed = document.querySelector('[data-live-feed]');
    if (!feed) return;
    if (motionOff()) return;
    if (liveTimer) clearInterval(liveTimer);
    liveTimer = setInterval(function () {
      if (document.hidden || motionOff()) return;
      var item = FEED[feedIndex++ % FEED.length];
      var row = document.createElement('div');
      row.className = 'mock-row live-incoming';
      row.innerHTML =
        '<div class="mock-ava" style="background:' + item.color + ';">' + item.ini + '</div>' +
        '<div style="min-width:0;"><div class="who">' + item.who + ' <span class="meta">· ' + item.meta + '</span></div><p>' + item.msg + '</p></div>' +
        '<span class="mock-tag ' + item.cls + '">' + item.tag + '</span>';
      feed.insertBefore(row, feed.firstChild);
      while (feed.children.length > 4) feed.removeChild(feed.lastChild);
      var countEl = document.querySelector('[data-live-count]');
      if (countEl) {
        var n = 14 + (feedIndex % 9);
        countEl.textContent = n + ' auto-answered';
        countEl.classList.remove('pulse');
        void countEl.offsetWidth;
        countEl.classList.add('pulse');
      }
    }, 3200);
  }

  /* Reveal + count-up */
  function setupObservers() {
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            ro.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      reveals.forEach(function (el, i) {
        el.style.setProperty('--reveal-delay', ((i % 6) * 70) + 'ms');
        ro.observe(el);
      });

      var counters = document.querySelectorAll('[data-count]');
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          co.unobserve(el);
          animateCount(el);
        });
      }, { threshold: 0.45 });
      counters.forEach(function (el) { co.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
      document.querySelectorAll('[data-count]').forEach(function (el) {
        el.textContent = (el.dataset.prefix || '') + el.dataset.count + (el.dataset.suffix || '');
      });
    }
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count') || '0');
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var isInt = Math.floor(target) === target;
    if (motionOff() || !target) {
      el.textContent = prefix + (isInt ? target.toLocaleString('en-US') : target) + suffix;
      return;
    }
    var start = performance.now();
    var dur = 1300;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = prefix + (isInt ? Math.round(val).toLocaleString('en-US') : val.toFixed(1)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setupParallax() {
    if (setupParallax.bound) return;
    setupParallax.bound = true;
    document.addEventListener('pointermove', function (e) {
      if (motionOff()) return;
      var hero = document.querySelector('.vip-hero');
      if (!hero) return;
      var r = hero.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      var y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      hero.style.setProperty('--mx', x.toFixed(3));
      hero.style.setProperty('--my', y.toFixed(3));
    }, { passive: true });
  }

  function init() {
    mountHumans();
    bindActions();
    bindSpeechToHumans();
    startLiveFeed();
    setupObservers();
    setupParallax();
    // re-mount when settings panel changes persona/theme etc. just in case
    document.addEventListener('oyd:settings', function () {
      document.documentElement.setAttribute('data-oyd-motion', (window.OYDVIP.getSettings().motion) || 'cinematic');
      requestAnimationFrame(function () { setupParallax(); });
    });
    // Deep-link: ?tour=1 or #tour opens the cinematic walkthrough
    try {
      var qs = new URLSearchParams(window.location.search);
      if (qs.get('tour') === '1' || window.location.hash === '#tour') {
        setTimeout(function () {
          if (window.OYDWalkthrough && window.OYDWalkthrough.open) window.OYDWalkthrough.open(0);
        }, 700);
      }
    } catch (e) {}
  }

  onReady(init);
  window.OYDIntegration = { init: init, mountHumans: mountHumans };
})();
