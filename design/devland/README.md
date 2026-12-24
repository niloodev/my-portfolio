# devland.3d: the prototype in blocks

The visitor picks a problem of a choking computer, the frog goes there, and nothing changes without a yes. This is how it is tried before it becomes a window of the site.

- `lib/devland/story.ts`: what can happen (pure, tested in `tests/unit/devland.test.ts`).
- `lib/devland/play.ts`: the order of things, and what the page shows. No DOM.
- `lib/devland/scene.ts`, `nature.ts`, `things.ts`, `blocks.ts`: the drawing.
- `main.ts` and `index.html`: the page. The texts here are drafts in Portuguese (the final ones come from career-kb).

```sh
npx rolldown design/devland/main.ts --file design/devland/bundle.js --minify
python3 -m http.server 3305 -d design/devland
```

`?debug` in the address exposes the scene as `window.s` and the story as `window.play`.

## What goes through what

```sh
npx rolldown design/devland/check.ts --file design/devland/check.js
node design/devland/check.mjs
```

Compares every object as solid boxes at several moments of the story and lists the overlaps, in pixels of texture, and what has no ground under it. Expected: water with the shore, the fish, the reeds and the lily pads; the smoke with itself; contacts of about one pixel. It does not see the waterfalls nor the small particles.
