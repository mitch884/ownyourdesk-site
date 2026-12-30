# VIP engine: `assets/vip-engine.js` + `assets/vip-ui.css`

`window.OYDVIP` starts itself on DOMContentLoaded. No dependencies, media files or network calls.

## Wiring

```html
<link rel="stylesheet" href="assets/vip-ui.css">
<script src="assets/ai-humans.js" defer></script>
<script src="assets/vip-engine.js" defer></script>
```

- If the stylesheet link is missing, the engine adds it from its own path.
- It reuses an existing `<canvas id="oyd-ambient">` or creates one at `z-index:-1`.
- Load it in `<head>` to set the theme attributes before first paint.

## API

All methods in the brief, plus:

- `startAmbient({enable:true})` also turns the setting on. Without it, the visitor's setting is respected.
- `speak(text, {persona, rate, caption, onstart, onboundary, onend})` returns a Promise of `{completed, silent}`.
- `startTour()` closes the panels and fires `oyd:starttour`. It opens `OYDWalkthrough` if nothing else did, or scrolls to `#how` if that file is absent.
- `answer(text)` returns the concierge reply object for a question.
- `oyd:speech` detail also carries `persona` and `silent`.
- Optional markup hooks: `data-oyd-action="settings|concierge|tour|sound"`, with `data-oyd-persona` for the concierge.

## Behaviour worth knowing

- **Sound:** nothing plays on load. It starts from Experience, the sound button, a tour start or `startAmbient()`. Opening the chat alone does not start it. It ducks under speech and the mic, and stops in hidden tabs.
- **Voice:** if voice is off, blocked or missing, the same events run on a reading-pace clock. Captions, lip-sync and tour timing still work.
- **Captions:** the bar stays hidden while the tour is open (it has its own) and on phones while the chat is open.
- **Reduced motion:** the device setting always wins. `data-oyd-motion` becomes `off` and the panel says why.
- **VIP off:** daylight theme, no motion, no sound, no voice. The concierge still answers in text.
- **Concierge:** keyword matching over the product facts, not a language model. It says it is an AI. Unknown questions go to desk@ownyourdesk.online.
- **Mic:** uses the browser's SpeechRecognition, which may send audio to the browser vendor. The panel says the browser handles it.
- **Layers:** launcher and dock 900, captions 940, chat 950, settings 1000.

## Tested in Chromium

- Widths 1440, 1024, 390 and 320. Both themes. No script errors on index, intake, privacy and thank-you.
- Esc and focus return, chat, persona switch, settings, tour launch, reduced motion, VIP off.
- 21 sample questions against the concierge.
- Soundscape levels at full volume: peak 0.43 to 0.62, no clipping.
- Whole-page script time about 0.8% of one core at 320px wide with cinematic motion.

Voices and the mic were tested with stubs because the sandbox has neither. **Not tested:** real voices, a real mic, Safari, Firefox, a physical phone, or how the soundscapes sound to a person.

## For the integrator

1. `vip-integration.js` calls `setupParallax()` on every `oyd:settings`. Each call adds another `pointermove` listener, so dragging the volume slider stacks dozens. Call it once.
2. Its `oyd:speech` handler makes the hero Ava lip-sync when Marcus or Sofia speaks. Check `e.detail.persona`.
3. Persona roles in `index.html` (Support Director, Onboarding Specialist) differ from `ai-humans.js` (AI Setup Specialist, AI Client Care Lead). The dock uses `ai-humans.js`.
4. `index.html` says the tour takes 60 seconds. The tour itself says "under two minutes".
