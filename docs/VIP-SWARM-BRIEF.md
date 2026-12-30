# Own Your Desk — VIP Live Experience Swarm Brief

Repo: `/code/ownyourdesk-site` (static site, GitHub Pages: https://ownyourdesk.online)

## Goal
Make the Own Your Desk customer experience feel unmistakably premium: cinematic, alive, human, voice-enabled, and unforgettable. Build a "walk through the app" experience led by lifelike moving AI human concierges, with VIP visuals, ambient audio, settings, captions, and accessibility. No build step, no external libraries, no network media. Pure HTML/CSS/JS/SVG/Canvas/WebAudio/SpeechSynthesis.

## Brand (from BRAND.md — binding)
- Palette: navy `#0A1B33`, charcoal `#12233D`, slate `#5B6478`, soft `#F5F7FA`, line `#E3E8F0`, accent `#3A5BD9`, accent-bright `#4C6FFF`, white, green `#1F9D6B`, amber `#C77E14`. Stay in this family; luxury comes from depth, light, motion, glass, typography, sound.
- Font: Inter (400/500/600/700/800). Headlines tracking -.02em, body line-height 1.6, never below 15px web copy.
- Voice: professional, direct, specific. No buzzwords, no exclamation marks, no unverifiable claims.

## Product facts (do not invent different ones)
- Support Desk Setup — Small: $599 one-time, up to 5 seats. Square: https://square.link/u/XxJX8d1d
- Support Desk Setup — Growth: $1,499 one-time, up to 30 seats. Square: https://square.link/u/f0b1irDG
- Own Your Desk — Setup (hosted): $899 one-time. Square: https://square.link/u/2l6GAihi
- Own Your Desk — Managed Support: $149/month, any team size. Square: https://square.link/u/wBHbuOcJ
- Live within 1 business day. 10-minute intake. No sales calls. Admin access + full data export always yours, free export. Templates approved by client before reaching customers. AI answers routine FAQs + routes urgent messages. Channels: Email, Facebook Messenger, Instagram DMs, Live chat, WhatsApp, Telegram, SMS, X/Twitter; TikTok via email forwarding. 30,000 conversations migrated in testing; 2.3s tested restore; $0 per-seat fees. Contact: desk@ownyourdesk.online. Intake: intake.html.
- Do not change pricing, phone/email, checkout URLs, existing FAQ claims, SEO meta, or JSON-LD unless asked.

## Shared APIs / files (ownership is strict — edit only your files)
1. `assets/luxe.css` — Owner: Visual Director child. Page-wide luxury visual system for updated `index.html` and shared pages. Must style existing semantic classes plus new classes used in integration (`vip-hero`, `vip-stage`, `vip-human-stage`, `experience-section`, `oyh-human` wrapper containers, etc.). Must support `html[data-oyd-theme="luxe|daylight"]`, `html[data-oyd-motion="cinematic|calm|off"]`. No JS. Keep readable, responsive, accessible (`prefers-reduced-motion`, focus-visible). Coordinate by using CSS custom properties; do not include styles for overlay internals owned by walkthrough/vip-ui (they load their own CSS).
2. `assets/ai-humans.js` — Owner: AI Human Artist child. Self-contained `window.OYDHumans`. API:
   - `PERSONAS`: array of 3 personas `{id:'ava'|'marcus'|'sofia', name, role, line, palette}`.
   - `mount(container, personaId, opts)` -> returns controller `{el, persona, setMood(mood), setTalking(bool), react(), destroy()}`. `container` may be selector or element. `opts={size:'sm'|'md'|'lg'|'xl', interactive:true, label:true}`.
   - `setMood(el, mood)`, `setTalking(el, bool)` also exported for convenience.
   - Render a detailed, realistic-feeling vector human (head/shoulders, distinct skin/hair/outfit, eyes with catchlights, brows, nose, lips, subtle shoulders), blinking, breathing, micro head/eye tracking with pointer, smiles, and lip-sync animation while `talking`. Must feel like a real luxury AI concierge, not a flat icon. Inject its own scoped `<style>` once. No external images/fonts/audio. Respect reduced motion.
3. `assets/walkthrough.js` + `assets/walkthrough.css` — Owner: Cinematic Tour Director child. Self-contained `window.OYDWalkthrough`. API: `open(startIndex=0)`, `close()`, `goTo(n)`, `next()`, `prev()`, `isOpen()`. Uses `window.OYDHumans` and `window.OYDVIP` if available; graceful fallback. 5-6 scenes that make the user feel like they are literally walking inside the Own Your Desk app: unified inbox messages arriving/routing, AI drafting/approval, omnichannel, owner dashboard metrics/live charts, VIP white-glove handoff + CTA. Must include animated cursor, spotlight, 3D/tilted app window, floating objects, progress dots, next/prev/auto-play, pause, close, keyboard Esc/arrow, captions, narration via `OYDVIP.speak`, and interactive hotspots. No autoplay sound before user gesture. Self-contained overlay CSS in `walkthrough.css`.
4. `assets/vip-engine.js` + `assets/vip-ui.css` — Owner: Voice/Audio/Settings child. Self-contained `window.OYDVIP` + auto-init on DOMContentLoaded. API:
   - settings object (persisted in localStorage key `oyd_vip_settings_v1`): `{vip:true, theme:'luxe'|'daylight', motion:'cinematic'|'calm'|'off', ambient:true, volume:0.35, soundscape:'atrium'|'night'|'rain', voice:true, voiceName:'', rate:1, captions:true, persona:'ava'}`.
   - exports `init()`, `getSettings()`, `update(partial)`, `subscribe(fn)`, `speak(text, opts)`, `stopSpeech()`, `startAmbient()`, `stopAmbient()`, `setSoundscape(id)`, `openSettings()`, `closeSettings()`, `openConcierge(personaId)`, `closeConcierge()`, `toggleConcierge()`.
   - Fires DOM CustomEvents on `document`: `oyd:settings` (detail settings), `oyd:speech` (detail `{active, text}`), `oyd:speechboundary` (detail `{charIndex}`), `oyd:opentour`/`oyd:starttour`.
   - Injects: ambient motion canvas (`#oyd-ambient`) with luminous floating ribbons/particles/glass orbs (Canvas 2D or WebGL; lightweight; pauses offscreen/reduced-motion); floating settings gear + luxury settings panel; AI concierge dock (bottom-right moving human avatar from `OYDHumans` persona, pulse/typing, opens chat panel with quick prompts, free text, answers from product facts/FAQ, voice input via SpeechRecognition if available, voice output via SpeechSynthesis, CTA links, "Take the VIP tour" button dispatching `oyd:starttour`); captions bar when speech active; header/nav enhancement hooks if present. Must work on any page and not block content; mobile responsive; keyboard dismissible; aria.
   - Audio: all synthesized via WebAudio, zero files. Ambient soundscapes: atrium (warm shimmering pad/air), night (soft deep pad + slow pulse), rain (filtered noise + gentle chimes). Start only on user gesture or when ambient setting explicitly enabled by user interaction; handle browser autoplay gracefully. SpeechSynthesis chooses best available English voices; handles no voices gracefully; rate from settings.
5. Integration (`index.html`, shared pages) — Owner: Lead thread. Will wire files, add VIP hero, AI human stage, experience section, tour CTA, and scripts. Children should not edit `index.html` unless instructed.

## Quality bar
- Look expensive at 1440px and 390px. No layout overflow. No console errors.
- Motion feels buttery, purposeful, not noisy. Respect `prefers-reduced-motion` and `data-oyd-motion="off"`.
- Every interactive control has hover/focus/active states and aria labels.
- Fallback: if JS disabled, existing site content remains fully readable and functional.
- No fabricated testimonials, logos, customer names, or numbers beyond product facts.
