# devland.3d: the prototype in blocks

The story of the four islands, before it becomes a window of the site. The scene is `lib/devland`; the texts here are drafts in Portuguese (the final ones come from career-kb).

```sh
npx rolldown design/devland/main.ts --file design/devland/bundle.js --minify
python3 -m http.server 3305 -d design/devland
```

`?debug` in the address exposes the scene as `window.s`.

## What goes through what

```sh
npx rolldown design/devland/check.ts --file design/devland/check.js
node design/devland/check.mjs
```

Compares every object as solid boxes at several moments of the story and lists the overlaps, in pixels of texture, and what has no ground under it. Expected: water with the shore, the fish, the reeds and the lily pads; the smoke with itself; contacts of about one pixel. It does not see the waterfalls nor the small particles.
