# AI Humans: `assets/ai-humans.js`

Self-contained `window.OYDHumans`. No network, images, fonts or audio. Injects one `<style id="oydh-style">` on first mount.

## Personas

| id | Name | Role | Look |
|---|---|---|---|
| `ava` | Ava | AI Desk Concierge | Fair skin, chestnut lob, navy blazer, silk shell, pearls |
| `marcus` | Marcus | AI Setup Specialist | Deep brown skin, short fade, trimmed beard, pinstripe suit, indigo tie |
| `sofia` | Sofia | AI Client Care Lead | Olive skin, long dark waves, ivory blazer, sapphire jewelry |

Each has `{id, name, role, line, palette:{skin, hair, outfit, accent, glow}}`.

## Use

```html
<script src="assets/ai-humans.js" defer></script>
```

```js
const ava = OYDHumans.mount('#stage', 'ava', { size: 'xl', interactive: true, label: true });
ava.setMood('happy');
ava.setTalking(true);
ava.react();     // smile, nod, brow lift for 1.5s
ava.destroy();
```

- **Sizes:** `sm` 72px round avatar cropped to the face, `md` 200px, `lg` 320px (default), `xl` 460px. All shrink to fit. Override with CSS `--oydh-w`.
- **Label:** on by default, except `sm`.
- **Interactive (default true):** pointer tracking, hover smile, click or Enter to react. It is a focusable `role="button"`. Do not nest it in another button or link; pass `interactive: false` there.
- **Moods:** `neutral`, `warm` (default), `happy`, `thinking`, `listening`, `surprised`, `concerned`, `confident`. Common synonyms work. Unknown moods fall back to `warm`.
- **Helpers:** `setMood(ref, mood)`, `setTalking(ref, bool)`, `setTalkingByEl` (same function), `get(ref)`. `ref` can be a controller, the element, a wrapper or a selector.
- `mount` returns `null` with a console warning if the container is missing. It appends, so call `destroy()` before swapping personas.

## Events

- Listens for `oyd:speechboundary` on `document`: adds a nod on spoken words while talking.
- Fires `oyd:human-react` (bubbles, `detail.persona`) on a reaction.
- `oyd:speech` is not wired. The integrator calls `setTalking(e.detail.active)` on the right human.

## Motion

- `html[data-oyd-motion="off"]` or `prefers-reduced-motion`: fully still. Moods still change, as instant poses.
- `calm`: half amplitude. Changes apply live.
- One shared animation loop. It pauses offscreen and in hidden tabs.

## Checked (headless Chromium)

- `node --check` passes. No console errors, no duplicate SVG ids.
- Moods, talking, blink, react, destroy and helpers work.
- Zero DOM changes and zero running animations with motion off or reduced.
- No horizontal overflow at 390px.
- Software rendering, no GPU: about 59 fps with one `lg`, about 31 fps with three.

## Limits

- Lip-sync is a natural syllable pattern, not matched to the actual audio.
- Head and shoulders only. No hands or watch; the jacket sheen and jewelry glints carry the shimmer.
- Not tested in Safari or Firefox, or on a real phone.
- Keep to about three large humans on screen at once.
