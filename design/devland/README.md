# devland.3d: checking the scene in blocks

The visitor picks a problem of a choking computer, the frog goes there, and nothing changes without a yes. The scene runs in the frog-devland page, over the whole desk.

- `lib/devland/story.ts`: what can happen. Pure.
- `lib/devland/play.ts`: the order of things, and what the page shows. No DOM.
- `lib/devland/hold.ts`: the button that has to be held.
- `lib/devland/place.ts`: where labels, balloon and card go. Pure.
- `lib/devland/scene.ts`, `nature.ts`, `things.ts`, `blocks.ts`: the drawing.
- `components/visuals/Scene.tsx`: the window that asks for permission. `components/desktop/Islands.tsx`: the scene over the desk.
- The words come from career-kb (`copy/_data/visuals.json`).

## What goes through what

```sh
npx rolldown design/devland/check.ts --file design/devland/check.js
python3 -m http.server 3305 -d design/devland   # in another terminal
node design/devland/check.mjs
```

Compares every object as solid boxes at several moments of the story and lists the overlaps, in pixels of texture, and what has no ground under it. Expected: water with the shore, the fish, the reeds and the lily pads; the smoke with itself; contacts of about one pixel. It does not see the waterfalls nor the small particles.
