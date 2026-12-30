# Visual system: `assets/luxe.css`

One self-contained stylesheet. No JS, no network assets, no `!important`. Link it after the page's inline `<style>` (already done in `index.html`).

## What it does

- **Look:** a private office at night. One overhead light, and every surface catches it on its top edge. Navy and indigo only, per BRAND.md.
- **Themes:** `luxe` (default) and `daylight`. Stats and the final CTA stay dark in both.
- **Motion:** `cinematic` (default), `calm` (fades only, nothing loops from this file), `off`. The OS reduce-motion setting always wins.
- **Hero:** concierge stage, tilted live inbox in front of it, floating notes, orbit rings, light beams, tour banner.
- **Sections:** seamless channel strip, persona cards, four-step timeline, pricing with a travelling light on the featured plan, stats, animated FAQ, horizon CTA.
- **Existing classes:** all restyled, including the forms and cards on `intake.html` and `thank-you.html`.

## Integration notes

1. **Inner pages:** `intake.html`, `thank-you.html`, `privacy.html` and `terms.html` did not link `luxe.css` when I last checked. Add `<link rel="stylesheet" href="assets/luxe.css">` after their inline `<style>`. I tested the first three in a scratch copy; `terms.html` shares the privacy layout.
2. **Brand tokens** (`--navy`, `--soft`, ...) are not redefined globally. This file uses `--lx-*`. Body text is light in `luxe`, so components must set their own text colour.
3. **Pointer tilt:** `--mx` and `--my` (-1 to 1) on `.vip-hero` drive the app window. Your integration script already sets them.
4. **Card tilt (optional):** set `--rx` and `--ry` in degrees on any card.
5. **Spotlight (optional):** `.vip-spotlight` follows `--lx-x` and `--lx-y`, set as lengths or percentages.
6. **Reveal:** add `.in` to `.reveal`. Delay comes from `--reveal-delay`, or `--i` times 90ms. Content stays visible without JS.
7. **Channel strip:** needs exactly nine `.chip` children. Any other count falls back to the wrapped list. It pauses on hover.
8. **Logo:** the dark theme paints `logo-light.svg` over `logo-primary.svg` in the header and footer. No HTML change needed.
9. **Live feed rows** have a fixed height, so new messages slide in without moving the page.
10. **Extra utilities:** `.vip-marquee > .vip-marquee-track` (double the items), `.vip-typing`, `.vip-orb`.

## For the lead to decide

- **Persona roles disagree.** Cards say "VIP Concierge", "Support Director", "Onboarding Specialist". `ai-humans.js` says "AI Desk Concierge", "AI Setup Specialist", "AI Client Care Lead". I hide the duplicate label inside `.experience-human`, but the names should match everywhere.
- **Setup prices disagree.** `terms.html` lists $600, $1,500 and $900. The site charges $599, $1,499 and $899. Not changed.
- **Intake length disagrees.** `thank-you.html` says a 5-minute form; the site says 10 minutes. Not changed.
- **Invented names in the live feed.** The brief bans fabricated customers. "Sarah C." is sample UI data, but a generic label is safer.

## Checked

- Chromium screenshots at 1440, 1024, 768 and 390px, across both themes and all motion modes, though not every combination.
- No horizontal overflow at any width tested.
- `off` and reduce-motion: zero running animations.
- Braces balanced, no duplicate selectors, no undefined keyframes.
- Not tested in Safari or Firefox. Newer features (scroll-linked entrances, FAQ height animation) are written to fall back to static content.
