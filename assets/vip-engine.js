/*!
 * Own Your Desk: VIP engine (window.OYDVIP)
 * Settings, synthesized ambience, narration + captions, ambient canvas, AI concierge.
 * No dependencies, no media files, no network calls. Styles: vip-ui.css.
 */
(function () {
  'use strict';
  if (window.OYDVIP) return;

  var doc = document, root = doc.documentElement;
  var SCRIPT_SRC = (doc.currentScript && doc.currentScript.src) || '';

  /* ------------------------------------------------------------------ *
   * Settings
   * ------------------------------------------------------------------ */
  var KEY = 'oyd_vip_settings_v1';
  var DEFAULTS = {
    vip: true, theme: 'luxe', motion: 'cinematic',
    ambient: true, volume: 0.35, soundscape: 'atrium',
    voice: true, voiceName: '', rate: 1, captions: true, persona: 'ava'
  };
  var ENUMS = {
    theme: ['luxe', 'daylight'],
    motion: ['cinematic', 'calm', 'off'],
    soundscape: ['atrium', 'night', 'rain'],
    persona: ['ava', 'marcus', 'sofia']
  };
  var RANGES = { volume: [0, 1], rate: [0.7, 1.4] };

  // Merge untrusted values (storage or callers) over a valid base.
  function merge(base, input) {
    var out = Object.assign({}, base);
    if (!input || typeof input !== 'object') return out;
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = input[k];
      if (v === undefined || v === null) return;
      if (ENUMS[k]) { if (ENUMS[k].indexOf(v) > -1) out[k] = v; }
      else if (RANGES[k]) { v = Number(v); if (isFinite(v)) out[k] = Math.min(RANGES[k][1], Math.max(RANGES[k][0], v)); }
      else if (typeof DEFAULTS[k] === 'boolean') out[k] = !!v;
      else out[k] = String(v);
    });
    return out;
  }
  function load() {
    try { return merge(DEFAULTS, JSON.parse(localStorage.getItem(KEY) || 'null')); }
    catch (e) { return merge(DEFAULTS); }
  }

  var settings = load();
  var subscribers = [];
  var reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var sheetQuery = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };

  function getSettings() { return Object.assign({}, settings); }
  function motionLevel() { return (!settings.vip || reducedQuery.matches) ? 'off' : settings.motion; }

  function applyAttributes() {
    root.setAttribute('data-oyd-vip', settings.vip ? 'on' : 'off');
    root.setAttribute('data-oyd-theme', settings.vip ? settings.theme : 'daylight');
    root.setAttribute('data-oyd-motion', motionLevel());
  }
  applyAttributes(); // Before first paint where possible.

  function emit(name, detail) {
    doc.dispatchEvent(new CustomEvent(name, { detail: detail }));
  }

  function update(partial) {
    var prev = settings;
    settings = merge(settings, partial);
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* private mode */ }
    applyAttributes();
    if (prev.voice !== settings.voice || prev.vip !== settings.vip) {
      if (!settings.voice || !settings.vip) stopSpeech();
    }
    audio.sync();
    canvas.sync();
    ui.sync(prev);
    var snap = getSettings();
    subscribers.slice().forEach(function (fn) { try { fn(snap); } catch (e) { setTimeout(function () { throw e; }); } });
    emit('oyd:settings', snap);
    applyAttributes(); // Page listeners may write the raw motion value. Reduced motion and VIP-off win.
    return snap;
  }
  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    subscribers.push(fn);
    return function () { subscribers = subscribers.filter(function (f) { return f !== fn; }); };
  }

  /* ------------------------------------------------------------------ *
   * DOM helpers
   * ------------------------------------------------------------------ */
  function h(tag, attrs) {
    var el = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v === undefined || v === null) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'icon') el.innerHTML = ICONS[v]; // constant markup only
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (c) { if (c) el.append(c); });
    }
    return el;
  }
  function svg(body) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  }
  var ICONS = {
    gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    send: svg('<path d="M5 12h13M12.5 6l6 6-6 6"/>'),
    mic: svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v2.5"/>'),
    voice: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 010 6M18 6.500a7.500 7.500 0 010 11"/>'),
    mute: svg('<path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
    play: svg('<path d="M8 5.500v13l10.500-6.500z"/>')
  };

  /* ------------------------------------------------------------------ *
   * Ambient sound (WebAudio, fully synthesized)
   * ------------------------------------------------------------------ */
  var audio = (function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx, master, wet, noise, current = null, unlocked = false, suspendTimer = 0;
    var ducks = {};

    function build() {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ctx.destination);

      // Reverb from a decaying noise impulse.
      var len = Math.floor(ctx.sampleRate * 3.2), imp = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var d = imp.getChannelData(c);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      wet = ctx.createConvolver(); wet.buffer = imp; wet.connect(master);

      // Six seconds of pink noise, shared by every scape.
      var n = ctx.sampleRate * 6; noise = ctx.createBuffer(2, n, ctx.sampleRate);
      for (c = 0; c < 2; c++) {
        var o = noise.getChannelData(c), b0 = 0, b1 = 0, b2 = 0;
        for (i = 0; i < n; i++) {
          var w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
          o[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
        }
        // Crossfade the tail into the head so the loop has no click.
        var f = 4000;
        for (i = 0; i < f; i++) o[n - f + i] = o[n - f + i] * (1 - i / f) + o[i] * (i / f);
      }
    }

    // A scape owns its nodes and timers so it can be faded out and torn down as one.
    function scape(id) {
      var out = ctx.createGain(), send = ctx.createGain(), nodes = [], timers = {}, seq = 0, dead = false;
      out.gain.value = 0; out.connect(master); send.connect(wet); out.connect(send);
      var api = {
        id: id,
        osc: function (type, freq, detune, gain, dest) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = type; o.frequency.value = freq; o.detune.value = detune || 0; g.gain.value = gain;
          o.connect(g); g.connect(dest); o.start(); nodes.push(o);
          return { osc: o, gain: g };
        },
        lfo: function (freq, depth, param) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.frequency.value = freq; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); nodes.push(o);
        },
        noise: function (dest, gain) {
          var s = ctx.createBufferSource(), g = ctx.createGain();
          s.buffer = noise; s.loop = true; g.gain.value = gain;
          s.connect(g); g.connect(dest); s.start(0, Math.random() * 5); nodes.push(s);
          return g;
        },
        filter: function (type, freq, q, dest) {
          var f = ctx.createBiquadFilter();
          f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(dest); return f;
        },
        ping: function (freq, peak, decay, attack, type) {
          var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
          o.type = type || 'sine'; o.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(peak, t + (attack || 0.01));
          g.gain.exponentialRampToValueAtTime(0.0001, t + (attack || 0.01) + decay);
          o.connect(g);
          if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = Math.random() * 1.4 - 0.7; g.connect(p); p.connect(out); }
          else g.connect(out);
          o.start(t); o.stop(t + decay + (attack || 0.01) + 0.05);
        },
        every: function (min, max, fn) {
          var k = ++seq;
          (function tick() {
            timers[k] = setTimeout(function () {
              if (dead) return;
              if (ctx.state === 'running') fn();
              tick();
            }, min + Math.random() * (max - min));
          })();
        },
        fade: function (to, secs) {
          var t = ctx.currentTime;
          out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(to, t, secs / 3);
        },
        stop: function (secs) {
          dead = true; Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); });
          api.fade(0, secs);
          setTimeout(function () {
            nodes.forEach(function (n) { try { n.stop(); } catch (e) { /* already stopped */ } });
            out.disconnect(); send.disconnect();
          }, secs * 1000 + 600);
        }
      };
      SCAPES[id](api, out, send);
      return api;
    }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

    var SCAPES = {
      atrium: function (s, out, send) {
        send.gain.value = 0.55;
        var lp = s.filter('lowpass', 950, 0.3, out);
        s.lfo(0.045, 320, lp.frequency);
        var voicings = [[146.83, 220, 277.18, 329.63, 440], [123.47, 185, 293.66, 329.63, 440]];
        var voices = voicings[0].map(function (f, i) {
          var a = s.osc('triangle', f, -5, 0.05 - i * 0.006, lp), b = s.osc('sine', f, 6, 0.055 - i * 0.006, lp);
          s.lfo(0.05 + i * 0.017, 0.018, a.gain.gain);
          return [a.osc, b.osc];
        });
        var step = 0;
        s.every(16000, 20000, function () {
          step = 1 - step;
          voices.forEach(function (v, i) {
            v.forEach(function (o) { o.frequency.setTargetAtTime(voicings[step][i], ctx.currentTime, 2.2); });
          });
        });
        s.noise(s.filter('bandpass', 2600, 0.4, out), 0.05);
        s.every(2800, 7200, function () {
          var f = pick([587.33, 659.25, 880, 987.77, 1108.73, 1318.51]);
          s.ping(f, 0.028, 3.6, 0.04); s.ping(f * 2.003, 0.007, 2.2, 0.03);
        });
      },
      night: function (s, out, send) {
        send.gain.value = 0.45;
        var lp = s.filter('lowpass', 430, 0.4, out);
        s.lfo(0.03, 140, lp.frequency);
        [73.42, 110, 146.83, 174.61, 220].forEach(function (f, i) {
          var a = s.osc('triangle', f, -4, 0.046 - i * 0.005, lp);
          s.osc('sine', f, 5, 0.04 - i * 0.005, lp);
          s.lfo(0.035 + i * 0.013, 0.014, a.gain.gain);
        });
        s.every(2600, 2600, function () { s.ping(73.42, 0.07, 1.5, 0.12); });
        s.every(9000, 17000, function () { s.ping(pick([440, 523.25, 587.33, 698.46]), 0.014, 5, 0.5); });
      },
      rain: function (s, out, send) {
        send.gain.value = 0.18;
        var hp = s.filter('highpass', 700, 0.2, s.filter('lowpass', 6800, 0.2, out));
        var body = s.noise(hp, 0.42); s.lfo(0.07, 0.08, body.gain);
        var low = s.noise(s.filter('lowpass', 320, 0.3, out), 0.4); s.lfo(0.04, 0.12, low.gain);
        s.every(50, 260, function () { s.ping(1100 + Math.random() * 2600, 0.004 + Math.random() * 0.012, 0.04, 0.003); });
        s.every(5500, 12000, function () {
          var f = pick([523.25, 587.33, 783.99, 880, 1046.5]);
          s.ping(f, 0.03, 4.2, 0.02); s.ping(f * 1.5, 0.01, 3, 0.02);
        });
      }
    };

    function wanted() { return unlocked && settings.vip && settings.ambient && !doc.hidden; }
    function level() {
      var ducked = Object.keys(ducks).some(function (k) { return ducks[k]; });
      return Math.pow(settings.volume, 1.4) * 1.6 * (ducked ? 0.3 : 1);
    }
    function retryOnGesture() {
      function go() {
        doc.removeEventListener('pointerdown', go, true); doc.removeEventListener('keydown', go, true);
        if (ctx && wanted()) ctx.resume().then(ui.syncSound, function () {});
      }
      doc.addEventListener('pointerdown', go, true); doc.addEventListener('keydown', go, true);
    }
    function sync() {
      if (!AC) return;
      if (!wanted()) {
        if (current) { current.stop(1.4); current = null; }
        if (ctx && !suspendTimer) suspendTimer = setTimeout(function () { suspendTimer = 0; if (!current) ctx.suspend(); }, 2400);
        ui.syncSound(); return;
      }
      if (!ctx) { try { build(); } catch (e) { AC = null; return; } }
      clearTimeout(suspendTimer); suspendTimer = 0;
      if (ctx.state !== 'running') {
        ctx.resume().then(ui.syncSound, function () {});
        setTimeout(function () { if (wanted() && ctx.state !== 'running') retryOnGesture(); }, 250);
      }
      if (!current || current.id !== settings.soundscape) {
        if (current) current.stop(2.4);
        current = scape(settings.soundscape);
        current.fade(1, 3.2);
      }
      master.gain.setTargetAtTime(level(), ctx.currentTime, 0.35);
      ui.syncSound();
    }
    return {
      supported: !!AC,
      sync: sync,
      unlock: function () { if (!unlocked) { unlocked = true; sync(); } },
      stop: function () { unlocked = false; sync(); },
      duck: function (who, on) {
        ducks[who] = on;
        if (current) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.25);
      },
      playing: function () { return !!(current && ctx.state === 'running'); }
    };
  })();

  // Respects the visitor's ambient setting. Pass {enable:true} from an explicit "sound on" control.
  function startAmbient(opts) {
    if (opts && opts.enable && !settings.ambient) update({ ambient: true });
    audio.unlock();
    return audio.supported && settings.vip && settings.ambient;
  }
  function stopAmbient() { audio.stop(); }
  function setSoundscape(id) { return update({ soundscape: id }); }

  /* ------------------------------------------------------------------ *
   * Narration + captions
   * ------------------------------------------------------------------ */
  var synth = ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) ? window.speechSynthesis : null;
  var speech = { token: 0, active: false, finish: null, utter: null, primed: false };
  var PERSONA_VOICES = {
    ava: /\b(ava|aria|samantha|jenny|allison)\b|google us english/i,
    marcus: /\b(andrew|guy|davis|evan|tom|alex|daniel|ryan|david|mark)\b|google uk english male/i,
    sofia: /\b(emma|sonia|serena|libby|karen|moira|zoe|hazel)\b|google uk english female/i
  };
  var NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|espeak/i;

  function englishVoices() {
    if (!synth) return [];
    return synth.getVoices().filter(function (v) { return /^en([-_]|$)/i.test(v.lang); });
  }
  function voiceScore(v, persona) {
    var s = 0;
    if (/natural|neural|premium|enhanced|siri/i.test(v.name)) s += 40;
    if (/google|online/i.test(v.name)) s += 18;
    if (/en[-_]us/i.test(v.lang)) s += 8; else if (/en[-_]gb/i.test(v.lang)) s += 6;
    if (PERSONA_VOICES[persona] && PERSONA_VOICES[persona].test(v.name)) s += 30;
    if (NOVELTY.test(v.name)) s -= 100;
    return s;
  }
  function bestVoice(persona) {
    var list = englishVoices();
    var chosen = settings.voiceName && list.filter(function (v) { return v.name === settings.voiceName; })[0];
    if (chosen) return chosen;
    return list.sort(function (a, b) { return voiceScore(b, persona) - voiceScore(a, persona); })[0] || null;
  }

  // Sentences with their offsets. Short utterances avoid Chrome's long-speech cutoff.
  function sentences(text) {
    var out = [], re = /[^.?!]+(?:[.?!]+(?=\s|$)|[.?!](?=\S)[^.?!]*)*[.?!]*\s*/g, m;
    while ((m = re.exec(text))) if (m[0].trim()) out.push({ at: m.index, text: m[0] });
    return out.length ? out : [{ at: 0, text: text }];
  }

  // iOS only allows later speech if the first call happens inside a tap.
  function primeSpeech() {
    if (!synth || speech.primed || !settings.voice || !settings.vip) return;
    speech.primed = true;
    var u = new SpeechSynthesisUtterance(' '); u.volume = 0;
    try { synth.speak(u); } catch (e) { /* ignore */ }
  }

  /**
   * speak(text, {persona, rate, caption, onstart, onboundary, onend}) -> Promise<{completed, silent}>
   * With voice off or unavailable the same events fire on a reading-pace clock, so
   * captions, lip-sync and tour timing still work.
   */
  function speak(text, opts) {
    opts = opts || {};
    text = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    stopSpeech();
    if (!text) return Promise.resolve({ completed: true, silent: true });

    var token = speech.token, persona = opts.persona || settings.persona, rate = opts.rate || settings.rate;
    var parts = sentences(text), index = 0, clock = 0, guard = 0, last = -1;
    var audible = !!(synth && settings.voice && settings.vip);
    var live = function () { return token === speech.token; };
    var resolve, promise = new Promise(function (r) { resolve = r; });

    function mark(ci) {
      if (!live() || ci <= last) return;
      last = ci;
      captions.progress(ci);
      emit('oyd:speechboundary', { charIndex: ci });
      if (opts.onboundary) opts.onboundary(ci);
    }
    // Steps through words at speaking pace until real boundary events take over.
    function runClock(part, done) {
      var words = [], re = /\S+/g, m;
      while ((m = re.exec(part.text))) words.push([m.index, m[0].length]);
      var i = 0;
      (function tick() {
        if (!live()) return;
        if (i >= words.length) { if (done) clock = setTimeout(done, 260); return; }
        mark(part.at + words[i][0]);
        clock = setTimeout(tick, (120 + words[i][1] * 48) / rate); i++;
      })();
    }
    function end(completed) {
      clearTimeout(clock); clearTimeout(guard);
      speech.active = false; speech.finish = null; speech.utter = null;
      audio.duck('speech', false);
      captions.hide();
      emit('oyd:speech', { active: false, text: text, persona: persona, silent: !audible });
      if (opts.onend) opts.onend(completed);
      resolve({ completed: completed, silent: !audible });
    }
    function next() {
      if (!live()) return;
      if (index >= parts.length) { end(true); return; }
      var part = parts[index++], started = false, settled = false;
      if (!audible) { runClock(part, next); return; }

      var u = speech.utter = new SpeechSynthesisUtterance(part.text.trim());
      var v = bestVoice(persona);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.rate = rate; u.pitch = 1;
      function goSilent() {
        if (settled || !live()) return;
        settled = true; audible = false; clearTimeout(clock); clearTimeout(guard);
        synth.cancel(); audio.duck('speech', false);
        runClock(part, next);
      }
      u.onstart = function () {
        if (settled || !live()) return;
        started = true; clearTimeout(guard); runClock(part);
        // Some engines never fire onend. Do not let that strand the caller.
        guard = setTimeout(function () { if (!settled && live()) { settled = true; next(); } }, 4000 + part.text.length * 160 / rate);
      };
      u.onboundary = function (e) {
        if (settled || !live() || (e.name && e.name !== 'word')) return;
        clearTimeout(clock); mark(part.at + e.charIndex);
      };
      u.onend = function () {
        if (settled || !live()) return;
        settled = true; clearTimeout(clock); clearTimeout(guard); next();
      };
      u.onerror = function () { if (started) u.onend(); else goSilent(); };
      guard = setTimeout(function () { if (!started) goSilent(); }, 3000);
      try { synth.speak(u); if (synth.paused) synth.resume(); } catch (e) { goSilent(); }
    }

    speech.active = true; speech.finish = end;
    audio.duck('speech', audible);
    if (opts.caption !== false) captions.show(text, parts, persona);
    emit('oyd:speech', { active: true, text: text, persona: persona, silent: !audible });
    if (opts.onstart) opts.onstart();
    if (synth && (synth.speaking || synth.pending)) { synth.cancel(); clock = setTimeout(next, 70); }
    else next();
    return promise;
  }
  function stopSpeech() {
    speech.token++;
    var finish = speech.finish;
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    if (finish) finish(false);
  }

  function tourOpen() {
    try { return !!(window.OYDWalkthrough && window.OYDWalkthrough.isOpen()); } catch (e) { return false; }
  }

  var captions = (function () {
    var bar, who, line, parts = [], shown = -1, spans = [], timer = 0, visible = false;
    function renderPart(i) {
      if (i === shown) return;
      shown = i; spans = []; line.textContent = '';
      var re = /\S+/g, m;
      while ((m = re.exec(parts[i].text))) {
        var s = h('span', { text: m[0] });
        spans.push([parts[i].at + m.index, s]); line.append(s, ' ');
      }
    }
    return {
      mount: function (host) {
        who = h('span', { class: 'oydv-cap-who' }); line = h('span', { class: 'oydv-cap-line' });
        bar = h('div', { class: 'oydv-captions', role: 'region', 'aria-label': 'Captions', hidden: true }, who, line);
        host.append(bar);
      },
      // The tour renders its own captions, so the bar stays out of its way.
      show: function (text, p, persona) {
        if (!bar || !settings.captions || tourOpen()) return;
        clearTimeout(timer); parts = p; shown = -1; visible = true;
        who.textContent = personaInfo(persona).name;
        renderPart(0); bar.hidden = false;
        void bar.offsetWidth; bar.classList.add('is-on');
      },
      progress: function (ci) {
        if (!visible) return;
        var i = 0;
        while (i < parts.length - 1 && parts[i + 1].at <= ci) i++;
        renderPart(i);
        spans.forEach(function (s) { s[1].classList.toggle('is-said', s[0] <= ci); });
      },
      hide: function () {
        if (!visible) return;
        visible = false;
        timer = setTimeout(function () {
          bar.classList.remove('is-on');
          timer = setTimeout(function () { bar.hidden = true; }, 400);
        }, 500);
      }
    };
  })();

  /* ------------------------------------------------------------------ *
   * Ambient canvas
   * ------------------------------------------------------------------ */
  var canvas = (function () {
    var el, g, W = 0, H = 0, raf = 0, last = 0, t = 0, orbs = [], dust = [], glow, orbSprite, grads = [];
    var px = 0, py = 0, tx = 0, ty = 0;
    var LOOK = {
      luxe: { blend: 'lighter', ribbon: 0.17, orb: 0.5, dust: 0.6, cols: ['76,111,255', '58,91,217', '157,185,255'] },
      daylight: { blend: 'source-over', ribbon: 0.13, orb: 0.42, dust: 0.34, cols: ['58,91,217', '76,111,255', '91,120,200'] }
    };
    function look() { return LOOK[settings.theme]; }

    function sprite(size, paint) {
      var c = doc.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size / 2); return c;
    }
    function makeSprites() {
      glow = sprite(64, function (x, r) {
        var a = x.createRadialGradient(r, r, 0, r, r, r);
        a.addColorStop(0, 'rgba(' + look().cols[2] + ',1)'); a.addColorStop(0.25, 'rgba(' + look().cols[0] + ',.5)'); a.addColorStop(1, 'rgba(' + look().cols[0] + ',0)');
        x.fillStyle = a; x.fillRect(0, 0, r * 2, r * 2);
      });
      orbSprite = sprite(256, function (x, r) {
        var R = r * 0.94, a = x.createRadialGradient(r * 0.72, r * 0.62, r * 0.05, r, r, R);
        a.addColorStop(0, 'rgba(255,255,255,.34)'); a.addColorStop(0.35, 'rgba(' + look().cols[2] + ',.13)');
        a.addColorStop(0.82, 'rgba(' + look().cols[0] + ',.10)'); a.addColorStop(1, 'rgba(' + look().cols[0] + ',.42)');
        x.fillStyle = a; x.beginPath(); x.arc(r, r, R, 0, 7); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; x.beginPath(); x.arc(r, r, R - 4, 3.5, 5); x.stroke();
      });
    }
    function resize() {
      if (!el) return;
      var s = Math.min(window.devicePixelRatio || 1, 1.25);
      W = window.innerWidth; H = window.innerHeight;
      el.width = Math.round(W * s); el.height = Math.round(H * s);
      g.setTransform(s, 0, 0, s, 0, 0);
      grads = look().cols.map(function (c) {
        var a = g.createLinearGradient(0, 0, W, 0);
        a.addColorStop(0, 'rgba(' + c + ',0)'); a.addColorStop(0.3, 'rgba(' + c + ',1)');
        a.addColorStop(0.7, 'rgba(' + c + ',.8)'); a.addColorStop(1, 'rgba(' + c + ',0)');
        return a;
      });
      seed();
      if (!raf) draw();
    }
    function seed() {
      var small = W < 700, i;
      orbs = []; dust = [];
      for (i = 0; i < (small ? 3 : 5); i++) orbs.push({ x: (i * 0.618 + 0.12) % 1, y: (i * 0.37 + 0.16) % 1, r: (small ? 26 : 38) + (i * 47 % 60), d: 0.4 + (i % 3) * 0.35, p: i * 1.9 });
      for (i = 0; i < (small ? 18 : 38); i++) dust.push({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 4.5, d: 0.2 + Math.random(), p: Math.random() * 6.3 });
    }
    function draw() {
      var L = look(), i, j, x;
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = L.blend;
      var gap = Math.max(26, W / 40);
      for (i = 0; i < 3; i++) {
        var base = H * (0.24 + i * 0.27) + py * (10 + i * 8), amp = H * (0.07 + i * 0.018);
        g.strokeStyle = grads[i]; g.lineWidth = 1.1;
        for (j = 0; j < 11; j++) {
          g.globalAlpha = L.ribbon * Math.sin((j + 1) / 12 * Math.PI);
          g.beginPath();
          for (x = -gap; x <= W + gap; x += gap) {
            var u = x / W, y = base + Math.sin(u * (3.1 + i * 0.7) + t * (0.16 + i * 0.05) + i * 2 + px * 0.25) * amp
              + Math.sin(u * 6.4 - t * 0.11 + j * 0.13) * amp * 0.34 + (j - 5) * (9 + 5 * Math.sin(u * 2.6 + t * 0.13 + i));
            if (x < 0) g.moveTo(x, y); else g.lineTo(x, y);
          }
          g.stroke();
        }
      }
      orbs.forEach(function (o) {
        var ox = o.x * W + Math.sin(t * 0.11 + o.p) * 34 + px * 36 * o.d, oy = o.y * H + Math.cos(t * 0.09 + o.p) * 26 + py * 28 * o.d;
        g.globalAlpha = L.orb; g.drawImage(orbSprite, ox - o.r, oy - o.r, o.r * 2, o.r * 2);
      });
      dust.forEach(function (p) {
        var y = ((p.y - t * 0.0045 * p.d) % 1 + 1) % 1;
        g.globalAlpha = L.dust * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.4 * p.d + p.p)));
        g.drawImage(glow, p.x * W + Math.sin(t * 0.2 + p.p) * 14 + px * 22 * p.d - p.r, y * H + py * 16 * p.d - p.r, p.r * 2, p.r * 2);
      });
      g.globalAlpha = 1;
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var calm = motionLevel() === 'calm', step = calm ? 50 : 32;
      if (now - last < step || tourOpen()) return;
      t += Math.min(now - last, 100) / 1000 * (calm ? 0.45 : 1); last = now;
      draw();
    }
    return {
      mount: function () {
        el = doc.getElementById('oyd-ambient') || h('canvas', { id: 'oyd-ambient', 'aria-hidden': 'true' });
        g = el.getContext('2d');
        if (!g) { el = null; return; }
        if (!el.isConnected) doc.body.prepend(el);
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', function (e) {
          tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1;
        }, { passive: true });
        this.theme = '';
        this.sync();
      },
      sync: function () {
        if (!el) return;
        el.hidden = !settings.vip;
        if (this.theme !== settings.theme) { this.theme = settings.theme; makeSprites(); resize(); }
        var run = settings.vip && motionLevel() !== 'off' && !doc.hidden;
        if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
        if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      }
    };
  })();

  /* ------------------------------------------------------------------ *
   * Personas and avatars
   * ------------------------------------------------------------------ */
  var PERSONAS = {
    ava: { name: 'Ava', role: 'VIP concierge', offer: 'Ask me about pricing, setup or channels, or let me show you around.' },
    marcus: { name: 'Marcus', role: 'Support director', offer: 'Routing, escalation and the metrics that matter. I can show how every message gets an owner and a clear next step.' },
    sofia: { name: 'Sofia', role: 'Onboarding specialist', offer: 'From checkout to live desk in one business day. Ask me about intake, templates, approval and handover.' }
  };
  function personaInfo(id) {
    var base = PERSONAS[id] || PERSONAS.ava, list = (window.OYDHumans && window.OYDHumans.PERSONAS) || [];
    var p = list.filter(function (x) { return x.id === id; })[0] || {};
    return { id: id, name: p.name || base.name, role: p.role || base.role, offer: base.offer };
  }
  // Always says AI, even if the persona file does not. Sentence case.
  function roleText(p) { return 'AI ' + p.role.replace(/^AI\s+/i, '').toLowerCase().replace(/\bvip\b/g, 'VIP'); }
  // Mounts the living human, or a still orb with initials when ai-humans.js is absent.
  function mountAvatar(host, id, size) {
    host.textContent = '';
    if (window.OYDHumans && window.OYDHumans.mount) {
      try {
        var c = window.OYDHumans.mount(host, id, { size: size, interactive: false, label: false });
        if (c) return c;
      } catch (e) { host.textContent = ''; }
    }
    var orb = h('span', { class: 'oydv-orb', 'aria-hidden': 'true', text: personaInfo(id).name.charAt(0) });
    host.append(orb);
    return {
      fallback: true, setMood: function () {}, react: function () {},
      setTalking: function (on) { orb.classList.toggle('is-talking', !!on); },
      destroy: function () { orb.remove(); }
    };
  }

  /* ------------------------------------------------------------------ *
   * Concierge knowledge. Product facts only.
   * ------------------------------------------------------------------ */
  var EMAIL = 'desk@ownyourdesk.online';
  function plansHref() { return doc.getElementById('plans') ? '#plans' : 'index.html#plans'; }
  var CTA = {
    plans: function () { return { label: 'View plans', href: plansHref(), primary: true }; },
    intake: function () { return { label: 'Open the intake form', href: 'intake.html' }; },
    tour: function () { return { label: 'Take the VIP tour', act: startTour }; },
    email: function () { return { label: 'Email a person', href: 'mailto:' + EMAIL, primary: true }; }
  };
  var PROMPT = {
    pricing: 'What does it cost?', live: 'How fast can I be live?', channels: 'Which channels work?',
    tour: 'Take the tour', human: 'Talk to a human', approve: 'Do I approve the replies?',
    leave: 'What if I leave?', which: 'Which plan fits me?', history: 'What about my old tickets?', seats: 'Any per-seat fees?'
  };
  var INTENTS = [
    { id: 'human', re: /\b(human|real person|someone|representative|contact|email (you|address|a person)|phone|call (you|me)|talk to (a|the|your)|speak (to|with))\b/i, w: 3,
      say: "I'm an AI, so for a person, write to desk@ownyourdesk.online. There are no sales calls. Email gets your question to the team in writing.",
      cta: ['email', 'intake'], next: ['pricing', 'live'] },
    { id: 'identity', re: /\b(are you (a |an )?(human|real|ai|bot|robot|person)|who are you|your name)\b/i, w: 5,
      say: "I'm an AI concierge. I answer from the same product facts you see on this site. For a person, write to desk@ownyourdesk.online.",
      cta: ['email'], next: ['pricing', 'tour'] },
    { id: 'tour', re: /\b(tour|walk ?through|show me|demo|look around|see (it|the app))\b/i, w: 3,
      say: "The tour takes you inside the desk: messages arriving, AI drafts waiting for approval, and the owner's view. Opening it now.",
      act: startTour, next: ['pricing', 'live'] },
    { id: 'managed', re: /\b(managed|monthly|per month|149|run it for me)\b/i, w: 2,
      say: 'Managed Support is $149 a month for any team size. We run the desk for you, and there are $0 per-seat fees.',
      cta: ['plans', 'intake'], next: ['which', 'leave', 'live'] },
    { id: 'hosted', re: /\b(hosted|hosting|host it|899)\b/i, w: 2,
      say: 'Own Your Desk Setup is $899 one-time. We host the desk. Admin access and full data export stay yours.',
      cta: ['plans'], next: ['which', 'leave', 'live'] },
    { id: 'growth', re: /\b(growth|1,?499|30 seats)\b/i, w: 2,
      say: 'Support Desk Setup Growth is $1,499 one-time, for teams up to 30 seats.', cta: ['plans', 'intake'], next: ['which', 'history', 'live'] },
    { id: 'small', re: /\b(small plan|small setup|599|5 seats|cheapest|starter)\b/i, w: 2,
      say: 'Support Desk Setup Small is $599 one-time, for teams up to 5 seats.', cta: ['plans', 'intake'], next: ['which', 'channels', 'live'] },
    { id: 'seats', re: /\b(per[- ]seat|hidden fees?|extra (cost|fee|charge)s?|per user)\b/i, w: 4,
      say: 'There are $0 per-seat fees. Setup plans are one-time. Managed Support is one flat $149 a month for any team size.', cta: ['plans'], next: ['pricing', 'leave'] },
    { id: 'which', re: /\b(which plan|what plan|right plan|recommend|fits? me|best for|compare|difference)\b/i, w: 4,
      say: 'Start with team size. Up to 5 seats, choose Small at $599. Up to 30 seats, choose Growth at $1,499. If you want us to host it, Setup is $899. If you want us to run it, Managed Support is $149 a month. Tell me how many people answer messages and I will narrow it down.',
      cta: ['plans'], next: ['pricing', 'live'] },
    { id: 'pricing', re: /\b(pric(e|es|ing)|costs?|how much|plans?|fees?|rates?|expensive|budget|\$)/i, w: 2,
      say: 'Four flat prices, with $0 per-seat fees.',
      rows: [['Setup, Small (up to 5 seats)', '$599 one-time'], ['Setup, Growth (up to 30 seats)', '$1,499 one-time'], ['Own Your Desk Setup, hosted', '$899 one-time'], ['Managed Support, any team size', '$149 / month']],
      cta: ['plans', 'intake'], next: ['which', 'seats', 'live'] },
    { id: 'intake', re: /\b(intake|form|get(ting)? started|sign ?up|begin|next step|onboard(ing)?)\b/i, w: 2,
      say: 'Choose a plan, then complete the 10-minute intake. Your desk is live within 1 business day. No sales calls.', cta: ['plans', 'intake'], next: ['which', 'approve'] },
    { id: 'live', re: /\b(how (fast|long|soon|quick(ly)?)|live (in|within)|business day|be live|go live|going live|timeline|turnaround|when (can|will))\b/i, w: 3,
      say: 'Within 1 business day. You complete a 10-minute intake, we build the desk, and you approve the reply templates before any reach a customer.',
      cta: ['plans', 'intake'], next: ['approve', 'pricing', 'history'] },
    { id: 'tiktok', re: /\btik ?tok\b/i, w: 5,
      say: 'TikTok works through email forwarding, so those messages still arrive in your inbox.', cta: ['plans'], next: ['channels', 'pricing'] },
    { id: 'channels', re: /\b(channels?|integrat\w*|facebook|messenger|instagram|dms?|whats ?app|telegram|sms|text messages?|twitter|live chat|connect)\b/i, w: 2,
      say: 'One inbox for Email, Facebook Messenger, Instagram DMs, Live chat, WhatsApp, Telegram, SMS and X. TikTok works through email forwarding.',
      cta: ['plans', 'tour'], next: ['live', 'approve', 'pricing'] },
    { id: 'approve', re: /\b(approv\w*|templates?|without my|control what|ai (reply|replies|answers?|talk|assistant)|automat\w*|chat ?bot|wrong answer|tone)\b/i, w: 3,
      say: 'You approve reply templates before they reach customers. The AI answers routine FAQs and routes urgent messages.',
      cta: ['tour', 'plans'], next: ['live', 'channels', 'leave'] },
    { id: 'leave', re: /\b(leav(e|ing)|cancel|locked? in|lock-in|exit|own (my|the) data|export|admin access|contract)\b/i, w: 3,
      say: 'Admin access and full data export are always yours, and the export is free. If you leave, you take everything with you.', cta: ['plans'], next: ['pricing', 'history'] },
    { id: 'history', re: /\b(migrat\w*|import\w*|histor(y|ical)|old tickets?|existing tickets?|switch(ing)? from|move from|zendesk|gorgias|freshdesk|intercom)\b/i, w: 3,
      say: 'Your existing conversations can come with you. We have migrated 30,000 conversations in testing.', cta: ['intake', 'plans'], next: ['live', 'leave'] },
    { id: 'safety', re: /\b(backups?|restore|secur\w*|safe|downtime|privacy|data loss)\b/i, w: 3,
      say: 'Restores are tested. Our measured restore took 2.3 seconds. You also keep admin access and a free, full data export.', cta: ['plans', 'email'], next: ['leave', 'history'] },
    { id: 'pay', re: /\b(pay(ment)?|checkout|credit card|invoice|square|buy|purchase)\b/i, w: 2,
      say: 'Checkout runs through secure Square links in the plans section. After that, the intake takes about 10 minutes.', cta: ['plans', 'intake'], next: ['which', 'live'] },
    { id: 'what', re: /\b(what (is|does|do you)|how does (it|this) work|explain|about)\b/i, w: 1,
      say: 'We set up a support desk that brings your customer messages into one inbox. AI answers routine FAQs and routes urgent messages. You approve the templates and keep admin access.',
      cta: ['tour', 'plans'], next: ['pricing', 'live', 'channels'] },
    { id: 'thanks', re: /\b(thanks?|thank you|great|perfect|appreciate)\b/i, w: 1, say: 'You are welcome. I am here if anything else comes up.', next: ['pricing', 'tour', 'human'] },
    { id: 'hello', re: /^\s*(hi|hey|hello|good (morning|afternoon|evening))\b/i, w: 1, say: 'Hello. What would you like to know about your support desk?', next: ['pricing', 'live', 'channels'] }
  ];
  function teamSize(q) {
    var m = q.match(/\b(\d{1,5})\s*(?:-\s*person|people|persons?|seats?|agents?|users?|staff|employees|team ?members|of us)\b/i) || q.match(/\bteam (?:of|is)\s*(\d{1,5})\b/i);
    if (m) return +m[1];
    return /\b(just me|only me|solo|by myself)\b/i.test(q) ? 1 : 0;
  }
  function answer(q) {
    var size = teamSize(q);
    if (size) {
      var managed = ' Managed Support is $149 a month for any team size, and we run the desk for you.';
      var say = size <= 5 ? 'Small fits your team: $599 one-time, up to 5 seats.' + managed
        : size <= 30 ? 'Growth fits your team: $1,499 one-time, up to 30 seats.' + managed
        : 'Our setup plans cover up to 30 seats.' + managed;
      return { say: say, cta: ['plans', 'intake'], next: ['live', 'channels', 'seats'] };
    }
    var best = null, top = 0;
    INTENTS.forEach(function (it) {
      var hits = q.match(new RegExp(it.re.source, 'gi'));
      if (hits) { var s = it.w + hits.length * 0.5; if (s > top) { top = s; best = it; } }
    });
    return best || { say: "I don't have a verified answer to that. The team does: write to desk@ownyourdesk.online. I can help with pricing, timing, channels, approvals and your data.", cta: ['email'], next: ['pricing', 'live', 'channels'], unsure: true };
  }

  function startTour() {
    ui.closeAll();
    stopSpeech();
    audio.unlock();
    emit('oyd:starttour', { source: 'vip' });
    // The walkthrough normally opens itself from the event. This covers load order and absence.
    setTimeout(function () {
      if (tourOpen()) return;
      if (window.OYDWalkthrough && window.OYDWalkthrough.open) window.OYDWalkthrough.open(0);
      else { var how = doc.getElementById('how'); if (how) how.scrollIntoView({ behavior: motionLevel() === 'off' ? 'auto' : 'smooth' }); }
    }, 80);
  }

  /* ------------------------------------------------------------------ *
   * Interface
   * ------------------------------------------------------------------ */
  var ui = (function () {
    var host, launcher, soundBtn, gearBtn, dock, dockFace, dockName, dockRole, nudge, nudgeWho;
    var panel, panelFace, panelName, panelRole, log, chips, input, micBtn, voiceBtn, micNote, personaRow;
    var sheet, fields = {}, voiceSelect, castRow, castFaces = [];
    var human = null, chatOpen = false, settingsOpen = false, greeted = false, returnTo = {}, busy = 0, recog = null, listening = false;

    function btn(cls, icon, label, fn, extra) {
      return h('button', Object.assign({ type: 'button', class: cls, 'aria-label': label, title: label, icon: icon, onclick: fn }, extra || {}));
    }

    /* ---- settings sheet ---- */
    function toggleRow(key, title, note) {
      var box = h('input', { type: 'checkbox', role: 'switch', id: 'oydv-' + key, 'aria-describedby': note ? 'oydv-' + key + '-n' : null, onchange: function () { update(pair(key, box.checked)); } });
      fields[key] = function () { box.checked = settings[key]; };
      return h('div', { class: 'oydv-row' },
        h('div', { class: 'oydv-row-t' }, h('label', { for: 'oydv-' + key, text: title }), note && h('small', { id: 'oydv-' + key + '-n', text: note })),
        h('span', { class: 'oydv-switch' }, box, h('i', { 'aria-hidden': 'true' })));
    }
    function pair(k, v) { var o = {}; o[k] = v; return o; }
    function choice(key, legend, options, cls) {
      var inputs = [];
      var set = h('fieldset', { class: 'oydv-choice ' + (cls || '') }, h('legend', { text: legend }), h('div', { class: 'oydv-seg' }, options.map(function (o) {
        var r = h('input', { type: 'radio', name: 'oydv-' + key, value: o[0], onchange: function () { update(pair(key, o[0])); } });
        inputs.push(r);
        return h('label', { 'data-v': o[0] }, r, h('span', {}, o[2] && h('i', { class: 'oydv-swatch', 'aria-hidden': 'true' }), h('b', { text: o[1] }), o[2] && h('small', { text: o[2] })));
      })));
      fields[key] = function () { inputs.forEach(function (r) { r.checked = r.value === settings[key]; }); };
      return set;
    }
    function slider(key, title, min, max, step, fmt) {
      var out = h('output', { for: 'oydv-' + key });
      var r = h('input', { type: 'range', id: 'oydv-' + key, min: min, max: max, step: step, oninput: function () { update(pair(key, +r.value)); } });
      fields[key] = function () {
        r.value = settings[key]; out.textContent = fmt(settings[key]); r.setAttribute('aria-valuetext', out.textContent);
        r.style.setProperty('--fill', ((settings[key] - min) / (max - min) * 100) + '%');
      };
      return h('div', { class: 'oydv-slider' }, h('div', {}, h('label', { for: 'oydv-' + key, text: title }), out), r);
    }
    function fillVoices() {
      if (!voiceSelect) return;
      var list = englishVoices().filter(function (v) { return !NOVELTY.test(v.name); });
      voiceSelect.textContent = '';
      voiceSelect.append(h('option', { value: '', text: list.length ? 'Best match for your concierge' : 'No English voices found' }));
      list.sort(function (a, b) { return voiceScore(b) - voiceScore(a); }).forEach(function (v) {
        voiceSelect.append(h('option', { value: v.name, text: v.name.replace(/^Microsoft |^Google /, '') + ' (' + v.lang.replace('_', '-') + ')' }));
      });
      voiceSelect.disabled = !list.length;
      voiceSelect.value = settings.voiceName;
      if (voiceSelect.selectedIndex < 0) voiceSelect.value = '';
    }
    function group(title) {
      return h('div', { class: 'oydv-group' }, h('h3', { text: title }), [].slice.call(arguments, 1));
    }
    function buildSettings() {
      voiceSelect = h('select', { id: 'oydv-voiceName', onchange: function () { update({ voiceName: voiceSelect.value }); preview(); } });
      function preview() { speak('This is how I sound. Your desk is live within 1 business day.'); }
      castRow = choice('persona', 'Who greets you', ENUMS.persona.map(function (id) { return [id, personaInfo(id).name]; }), 'oydv-cast');
      sheet = h('div', { class: 'oydv-sheet oydv-glass', role: 'dialog', 'aria-labelledby': 'oydv-set-t', id: 'oydv-settings', hidden: true, tabindex: '-1' },
        h('div', { class: 'oydv-head' },
          h('div', {}, h('h2', { id: 'oydv-set-t', text: 'Your experience' }), h('p', { text: 'Set the light, motion, sound and voice.' })),
          btn('oydv-icon', 'close', 'Close settings', closeSettings)),
        h('div', { class: 'oydv-body' },
          h('div', { class: 'oydv-group' }, toggleRow('vip', 'VIP mode', 'Turn off for the plain, quiet version.')),
          h('div', { class: 'oydv-vip-only' },
            group('Look',
              choice('theme', 'Theme', [['luxe', 'Luxe', 'Deep navy'], ['daylight', 'Daylight', 'Bright and open']], 'oydv-theme'),
              choice('motion', 'Motion', [['cinematic', 'Cinematic'], ['calm', 'Calm'], ['off', 'Off']]),
              h('p', { class: 'oydv-note oydv-reduced', text: 'Your device asks for reduced motion, so movement stays off.' })),
            group('Sound',
              toggleRow('ambient', 'Ambient sound', audio.supported ? '' : 'Not supported in this browser.'),
              choice('soundscape', 'Soundscape', [['atrium', 'Atrium'], ['night', 'Night'], ['rain', 'Rain']]),
              slider('volume', 'Volume', 0, 1, 0.01, function (v) { return Math.round(v * 100) + '%'; })),
            group('Voice',
              toggleRow('voice', 'Spoken replies', synth ? '' : 'Not supported in this browser. Captions still work.'),
              h('div', { class: 'oydv-field' }, h('label', { for: 'oydv-voiceName', text: 'Voice' }), h('div', {}, voiceSelect, btn('oydv-icon', 'play', 'Preview voice', preview))),
              slider('rate', 'Speaking pace', 0.7, 1.4, 0.05, function (v) { return v.toFixed(2).replace(/0$/, '') + '×'; }),
              toggleRow('captions', 'Captions')),
            group('Concierge', castRow))),
        h('div', { class: 'oydv-foot' },
          h('button', { type: 'button', class: 'oydv-btn is-quiet', text: 'Reset', onclick: function () { update(DEFAULTS); } }),
          h('button', { type: 'button', class: 'oydv-btn', text: 'Take the VIP tour', onclick: startTour })));
      fields.voiceName = fillVoices;
      host.append(sheet);
      if (synth) {
        if (synth.addEventListener) synth.addEventListener('voiceschanged', fillVoices); else synth.onvoiceschanged = fillVoices;
      }
    }

    /* ---- open / close ---- */
    function reveal(el) { el.hidden = false; void el.offsetWidth; el.classList.add('is-open'); }
    function conceal(el) {
      el.classList.remove('is-open');
      setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, motionLevel() === 'off' ? 0 : 360);
    }
    function restoreFocus(key, el, fallback) {
      var target = returnTo[key];
      if (el.contains(doc.activeElement) || doc.activeElement === doc.body) {
        (target && target !== doc.body && target.isConnected && target.getClientRects().length ? target : fallback).focus({ preventScroll: true });
      }
    }
    function openSettings() {
      if (!host) init();
      audio.unlock(); primeSpeech();
      if (settingsOpen) return;
      if (sheetQuery.matches && chatOpen) closeConcierge();
      settingsOpen = true; returnTo.settings = doc.activeElement;
      syncFields(); reveal(sheet);
      if (window.OYDHumans) {
        castRow.querySelectorAll('label').forEach(function (l) {
          var face = h('span', { class: 'oydv-face', 'aria-hidden': 'true' });
          l.querySelector('span').prepend(face);
          castFaces.push([face, mountAvatar(face, l.getAttribute('data-v'), 'sm')]);
        });
      }
      gearBtn.setAttribute('aria-expanded', 'true');
      sheet.focus({ preventScroll: true });
    }
    function closeSettings() {
      if (!settingsOpen) return;
      settingsOpen = false;
      restoreFocus('settings', sheet, gearBtn);
      conceal(sheet); gearBtn.setAttribute('aria-expanded', 'false');
      castFaces.forEach(function (c) { c[1].destroy(); c[0].remove(); }); castFaces = [];
    }

    /* ---- concierge ---- */
    function personaButtons() {
      return h('div', { class: 'oydv-personas', role: 'radiogroup', 'aria-label': 'Choose your concierge' }, ENUMS.persona.map(function (id) {
        var r = h('input', { type: 'radio', name: 'oydv-chat-persona', value: id, onchange: function () { update({ persona: id }); } });
        return h('label', {}, r, h('span', { text: personaInfo(id).name }));
      }));
    }
    function buildConcierge() {
      dockFace = h('span', { class: 'oydv-face', 'aria-hidden': 'true' });
      dockName = h('b'); dockRole = h('small');
      dock = h('button', { type: 'button', class: 'oydv-dock', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'oydv-chat', onclick: function () { openConcierge(); } },
        h('span', { class: 'oydv-dock-id' }, dockName, dockRole),
        h('span', { class: 'oydv-ring' }, dockFace, h('i', { class: 'oydv-pulse', 'aria-hidden': 'true' })));
      nudge = h('div', { class: 'oydv-nudge oydv-glass', hidden: true },
        h('button', { type: 'button', class: 'oydv-nudge-go', onclick: function () { openConcierge(); } },
          nudgeWho = h('small'), h('span', { text: 'Want a look inside your new desk?' })),
        btn('oydv-icon', 'close', 'Dismiss', hideNudge));

      panelFace = h('span', { class: 'oydv-face', 'aria-hidden': 'true' });
      panelName = h('h2', { id: 'oydv-chat-t' }); panelRole = h('p');
      voiceBtn = btn('oydv-icon', 'voice', 'Spoken replies', function () { update({ voice: !settings.voice }); }, { 'aria-pressed': 'true' });
      log = h('div', { class: 'oydv-log', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversation', tabindex: '0' });
      chips = h('div', { class: 'oydv-chips', role: 'group', 'aria-label': 'Suggested questions' });
      input = h('input', { type: 'text', id: 'oydv-q', autocomplete: 'off', maxlength: '400', placeholder: 'Ask about your desk', 'aria-label': 'Your question', enterkeyhint: 'send' });
      micNote = h('p', { class: 'oydv-mic-note', role: 'status' });
      var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      micBtn = Rec ? btn('oydv-icon', 'mic', 'Speak your question', function () { toggleMic(Rec); }, { 'aria-pressed': 'false' }) : null;
      personaRow = personaButtons();
      panel = h('div', { class: 'oydv-chat oydv-glass', role: 'dialog', 'aria-labelledby': 'oydv-chat-t', id: 'oydv-chat', hidden: true, tabindex: '-1' },
        h('div', { class: 'oydv-stage' },
          h('div', { class: 'oydv-stage-tools' }, voiceBtn, btn('oydv-icon', 'gear', 'Experience settings', openSettings), btn('oydv-icon', 'close', 'Close concierge', closeConcierge)),
          h('div', { class: 'oydv-stage-id' }, h('span', { class: 'oydv-ring' }, panelFace, h('i', { class: 'oydv-pulse', 'aria-hidden': 'true' })), h('div', {}, panelName, panelRole)),
          h('div', { class: 'oydv-stage-row' }, personaRow, h('button', { type: 'button', class: 'oydv-btn is-small', text: 'Take the VIP tour', onclick: startTour }))),
        log, chips, micNote,
        h('form', { class: 'oydv-ask', onsubmit: function (e) { e.preventDefault(); ask(input.value); } }, input, micBtn, btn('oydv-icon is-send', 'send', 'Send', null, { type: 'submit' })));
      host.append(nudge, dock, panel);
    }
    function hideNudge() { nudge.classList.remove('is-open'); nudge.hidden = true; }

    function mountHuman() {
      if (human) human.destroy();
      human = mountAvatar(chatOpen ? panelFace : dockFace, settings.persona, 'sm');
      if (speech.active) human.setTalking(true);
    }
    function openConcierge(id) {
      if (!host) init();
      primeSpeech(); hideNudge();
      if (sheetQuery.matches && settingsOpen) closeSettings();
      if (!chatOpen) {
        returnTo.chat = doc.activeElement; chatOpen = true;
        reveal(panel); dock.classList.add('is-away'); dock.setAttribute('aria-expanded', 'true'); root.setAttribute('data-oyd-chat', 'open');
        mountHuman();
        // Avoid popping the on-screen keyboard over the greeting.
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? panel : input).focus({ preventScroll: true });
      }
      if (ENUMS.persona.indexOf(id) > -1 && id !== settings.persona) { greeted = true; update({ persona: id }); }
      else if (!greeted) { greeted = true; greet(); }
    }
    function closeConcierge() {
      if (!chatOpen) return;
      chatOpen = false; stopMic(); stopSpeech();
      if (!log.querySelector('.oydv-msg:not(.is-typing)')) greeted = false; // Closed before the greeting landed.
      dock.classList.remove('is-away'); dock.setAttribute('aria-expanded', 'false'); root.removeAttribute('data-oyd-chat');
      restoreFocus('chat', panel, dock);
      conceal(panel); mountHuman();
    }
    function greet() {
      var p = personaInfo(settings.persona);
      reply({ say: "I'm " + p.name + ', ' + roleText(p) + ' at Own Your Desk. ' + p.offer, next: ['pricing', 'live', 'channels', 'tour', 'human'] }, 250);
    }

    /* ---- conversation ---- */
    function scrollLog() { log.scrollTop = log.scrollHeight; }
    function setChips(keys) {
      chips.textContent = '';
      if (keys.indexOf('human') < 0) keys = keys.concat('human');
      keys.forEach(function (k) {
        chips.append(h('button', { type: 'button', text: PROMPT[k], onclick: function () { ask(PROMPT[k]); } }));
      });
      chips.scrollLeft = 0;
    }
    function ask(q) {
      q = String(q || '').trim();
      if (!q) { input.focus(); return; }
      stopMic(); stopSpeech(); primeSpeech();
      input.value = '';
      log.append(h('div', { class: 'oydv-msg is-you' }, h('p', { text: q }))); scrollLog();
      var a = answer(q);
      if (human) { human.setMood(a.unsure ? 'thinking' : 'happy'); human.react(); }
      reply(a, 650);
    }
    function reply(a, delay) {
      var turn = ++busy, off = motionLevel() === 'off';
      log.querySelectorAll('.is-typing').forEach(function (n) { n.remove(); });
      var dots = h('div', { class: 'oydv-msg is-typing', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
      log.append(dots); scrollLog();
      setTimeout(function () {
        dots.remove();
        if (turn !== busy || !chatOpen) return;
        // Screen readers get the full sentence once. Sighted visitors watch it arrive.
        var words = a.say.split(' '), shown = h('span', { 'aria-hidden': 'true', text: off ? a.say : '' });
        var p = h('p', {}, h('span', { class: 'oydv-sr', text: a.say }), shown), bubble = h('div', { class: 'oydv-msg' }, p);
        log.append(bubble); scrollLog();
        if (settings.voice && settings.vip) speak(a.say);
        else if (human) { human.setTalking(true); setTimeout(function () { if (human && !speech.active) human.setTalking(false); }, off ? 0 : words.length * 60); }
        var i = 0;
        (function type() {
          if (!off && i < words.length && turn === busy) { shown.textContent = words.slice(0, ++i).join(' '); scrollLog(); setTimeout(type, 45); return; }
          shown.textContent = a.say;
          if (a.rows) bubble.append(h('dl', {}, a.rows.map(function (r) { return h('div', {}, h('dt', { text: r[0] }), h('dd', { text: r[1] })); })));
          if (a.cta) {
            bubble.append(h('div', { class: 'oydv-ctas' }, a.cta.map(function (k) {
              var c = CTA[k](), cls = 'oydv-btn is-small' + (c.primary ? '' : ' is-quiet');
              return c.act ? h('button', { type: 'button', class: cls, text: c.label, onclick: c.act })
                : h('a', { class: cls, href: c.href, text: c.label, onclick: function () { if (sheetQuery.matches && c.href.charAt(0) === '#') closeConcierge(); } });
            })));
          }
          if (turn === busy) { setChips(a.next || ['pricing', 'live']); if (human) human.setMood('warm'); }
          scrollLog();
          if (a.act && turn === busy) setTimeout(function () { if (turn === busy && chatOpen) a.act(); }, 1500);
        })();
      }, off ? 0 : delay);
    }

    /* ---- microphone ---- */
    function toggleMic(Rec) {
      if (listening) { stopMic(); return; }
      stopSpeech();
      var heard = '', failed = false;
      recog = new Rec(); recog.lang = 'en-US'; recog.interimResults = true; recog.maxAlternatives = 1;
      recog.onresult = function (e) {
        heard = Array.prototype.map.call(e.results, function (r) { return r[0].transcript; }).join('');
        input.value = heard;
      };
      recog.onerror = function (e) {
        failed = true;
        micNote.textContent = /not-allowed|service/.test(e.error) ? 'Microphone access is blocked. You can type instead.' : e.error === 'no-speech' ? 'I did not catch that. Try again or type.' : 'Voice input is unavailable right now. You can type instead.';
      };
      recog.onend = function () { var me = recog; setListening(false); recog = null; if (me && heard && !failed) ask(heard); };
      try { recog.start(); setListening(true); micNote.textContent = 'Listening. Your browser handles the speech recognition.'; }
      catch (e) { recog = null; setListening(false); }
    }
    function setListening(on) {
      listening = on; audio.duck('mic', on);
      if (!on && /^Listening/.test(micNote.textContent)) micNote.textContent = '';
      if (micBtn) { micBtn.classList.toggle('is-live', on); micBtn.setAttribute('aria-pressed', String(on)); }
      if (human) human.setMood(on ? 'listening' : 'warm');
    }
    function stopMic() {
      if (!recog) return;
      var r = recog; recog = null; r.onend = r.onresult = r.onerror = null;
      try { r.abort(); } catch (e) { /* ignore */ }
      setListening(false);
    }

    /* ---- sync ---- */
    function syncFields() { Object.keys(fields).forEach(function (k) { fields[k](); }); }
    function syncSound() {
      if (!soundBtn) return;
      var on = audio.playing();
      soundBtn.classList.toggle('is-on', on); soundBtn.setAttribute('aria-pressed', String(on));
    }
    function sync(prev) {
      if (!host) return;
      if (settingsOpen) Object.keys(fields).forEach(function (k) { if (!prev || prev[k] !== settings[k]) fields[k](); });
      sheet.classList.toggle('is-plain', !settings.vip);
      sheet.classList.toggle('is-reduced', !!reducedQuery.matches);
      soundBtn.hidden = !settings.vip || !audio.supported;
      var p = personaInfo(settings.persona);
      dockName.textContent = panelName.textContent = p.name;
      dockRole.textContent = roleText(p);
      nudgeWho.textContent = p.name + ', ' + dockRole.textContent;
      panelRole.textContent = dockRole.textContent + ' · online';
      dock.setAttribute('aria-label', 'Chat with ' + p.name + ', ' + dockRole.textContent);
      personaRow.querySelectorAll('input').forEach(function (r) { r.checked = r.value === settings.persona; });
      voiceBtn.hidden = !settings.vip || !synth;
      voiceBtn.innerHTML = ICONS[settings.voice ? 'voice' : 'mute']; voiceBtn.setAttribute('aria-pressed', String(settings.voice));
      if (!human || (prev && prev.persona !== settings.persona)) {
        stopSpeech(); mountHuman();
        if (prev && chatOpen) greet(); else if (prev) greeted = false;
      }
    }

    function trap(e, el) {
      var f = [].filter.call(el.querySelectorAll('button,a[href],input,select,[tabindex="0"]'), function (n) { return !n.disabled && n.getClientRects().length; });
      if (!f.length) return;
      var a = doc.activeElement, first = f[0], end = f[f.length - 1];
      if (e.shiftKey && (a === first || a === el)) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && a === end) { e.preventDefault(); first.focus(); }
    }

    return {
      sync: sync, syncSound: syncSound,
      openSettings: openSettings, closeSettings: closeSettings, openConcierge: openConcierge, closeConcierge: closeConcierge,
      toggleConcierge: function (id) { if (chatOpen) closeConcierge(); else openConcierge(id); },
      closeAll: function () { closeSettings(); closeConcierge(); },
      mount: function () {
        host = h('div', { id: 'oyd-vip-root', class: 'oydv' });
        soundBtn = h('button', { type: 'button', class: 'oydv-sound', 'aria-label': 'Ambient sound', title: 'Ambient sound', 'aria-pressed': 'false', onclick: function () {
          if (audio.playing()) update({ ambient: false }); else startAmbient({ enable: true });
        } }, h('i'), h('i'), h('i'), h('i'));
        gearBtn = h('button', { type: 'button', class: 'oydv-gear', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'oydv-settings', 'aria-label': 'Experience settings', onclick: function () { if (settingsOpen) closeSettings(); else openSettings(); } });
        gearBtn.innerHTML = ICONS.gear; gearBtn.append(h('span', { text: 'Experience' }));
        launcher = h('div', { class: 'oydv-launcher oydv-glass' }, gearBtn, soundBtn);
        host.append(launcher);
        buildConcierge(); buildSettings(); captions.mount(host);
        doc.body.append(host);
        syncFields(); sync();

        doc.addEventListener('oyd:speech', function (e) { if (human && !tourOpen()) human.setTalking(e.detail.active); });
        // Capture phase, so Esc closes our panel without also closing the tour under it.
        window.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && (settingsOpen || chatOpen)) {
            e.preventDefault(); e.stopPropagation();
            if (settingsOpen) closeSettings(); else closeConcierge();
          } else if (e.key === 'Tab' && sheetQuery.matches && (settingsOpen || chatOpen)) trap(e, settingsOpen ? sheet : panel);
        }, true);
        doc.addEventListener('pointerdown', function (e) {
          if (settingsOpen && !sheet.contains(e.target) && !launcher.contains(e.target) && !panel.contains(e.target)) closeSettings();
        });
        // Optional hooks for page markup: data-oyd-action="settings|concierge|tour|sound".
        doc.addEventListener('click', function (e) {
          var t = e.target.closest && e.target.closest('[data-oyd-action]');
          if (!t) return;
          var a = t.getAttribute('data-oyd-action');
          if (a === 'settings') openSettings();
          else if (a === 'concierge') openConcierge(t.getAttribute('data-oyd-persona'));
          else if (a === 'tour') startTour();
          else if (a === 'sound') soundBtn.click();
          else return;
          e.preventDefault();
        });

        var seen = false;
        try { seen = sessionStorage.getItem('oyd_nudge'); } catch (e) { /* ignore */ }
        if (!seen && !sheetQuery.matches) setTimeout(function () {
          if (chatOpen || settingsOpen || tourOpen() || !settings.vip) return;
          try { sessionStorage.setItem('oyd_nudge', '1'); } catch (e) { /* ignore */ }
          reveal(nudge); setTimeout(function () { if (!nudge.contains(doc.activeElement)) hideNudge(); }, 10000);
        }, 7000);
      },
      refreshHuman: function () { if (human && human.fallback && window.OYDHumans) { mountHuman(); sync(); } }
    };
  })();

  /* ------------------------------------------------------------------ *
   * Boot
   * ------------------------------------------------------------------ */
  var started = false;
  function init() {
    if (started || !doc.body) return window.OYDVIP;
    started = true;
    if (SCRIPT_SRC && !doc.querySelector('link[href*="vip-ui.css"]')) {
      doc.head.append(h('link', { rel: 'stylesheet', href: SCRIPT_SRC.replace(/vip-engine\.js.*$/, 'vip-ui.css') }));
    }
    canvas.mount();
    ui.mount();
    doc.addEventListener('visibilitychange', function () {
      canvas.sync(); audio.sync();
      if (doc.hidden) stopSpeech();
    });
    window.addEventListener('pagehide', stopSpeech);
    if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', function () { applyAttributes(); canvas.sync(); ui.sync(settings); });
    window.addEventListener('load', ui.refreshHuman);
    emit('oyd:settings', getSettings());
    applyAttributes();
    return window.OYDVIP;
  }

  window.OYDVIP = {
    init: init, getSettings: getSettings, update: update, subscribe: subscribe,
    speak: speak, stopSpeech: stopSpeech,
    startAmbient: startAmbient, stopAmbient: stopAmbient, setSoundscape: setSoundscape,
    openSettings: ui.openSettings, closeSettings: ui.closeSettings,
    openConcierge: ui.openConcierge, closeConcierge: ui.closeConcierge, toggleConcierge: ui.toggleConcierge,
    startTour: startTour, answer: answer
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
