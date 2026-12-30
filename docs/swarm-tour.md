# VIP tour: summary

Files: `assets/walkthrough.js`, `assets/walkthrough.css`. No dependencies, images or fonts of its own.

## API

`window.OYDWalkthrough`: `open(startIndex=0)`, `close()`, `goTo(n)`, `next()`, `prev()`, `isOpen()`.

- It opens itself on `oyd:starttour` and `oyd:opentour`. Calling `open()` again while open is safe.
- It adds `walkthrough.css` if the page has no link to it.

## Rooms

0. **Welcome**: lobby corridor, AI guide behind the desk.
1. **Inbox**: messages from 8 channels fly in, get tagged and assigned. Filters and messages are clickable.
2. **Replies**: a draft types itself. The owner rewords or approves it, and the counter moves.
3. **Routing**: orbiting channels, routine and urgent flows, after-hours switch.
4. **Dashboard**: tiles, bars, response-time line, 30,000 migration counter, 2.3s restore drill.
5. **Handoff**: four plans with the brief's Square links, plus intake and email.

## Behaviour

- One clock runs steps, typing, counters and captions, so pause stops all of them. It stops on close.
- The ghost cursor uses the same click handlers as the visitor. A visitor click hides it and holds the room.
- Keys: Esc closes, left/right arrows change room, space pauses (on a focused button, space presses it). Tab stays inside the tour.
- Narration uses `OYDVIP.speak` only after a user gesture. Without it, captions run at reading pace.
- The guide uses `OYDHumans.mount`, with a drawn fallback.
- Motion `off` or reduced motion shows each finished room with no animation. It still moves to the next room by itself unless paused. `calm` drops the sway and depth moves.
- Hiding the browser tab pauses the tour.

## Facts

- Prices, links and claims come from the brief and `index.html`.
- Dashboard volumes are invented and labelled as sample data. The response-time line is labelled "Illustration, not a result". Do not present either as customer results.

## For whoever edits this next

- Keep `pointer-events:none` on the 3D wrappers, and do not add a transform to `.ot-btn:active`. Either one breaks real mouse clicks inside the tilted window.
