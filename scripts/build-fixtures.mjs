#!/usr/bin/env node
// The site with sample posts, for the tests of the blog: content/content.json plus tests/fixtures/notes, written to
// content/content.fixtures.json, with the pictures in public/notes-fixtures/ (both out of git, never in a real build).
// Next reads that file instead of the real one when CONTENT=fixtures (next.config.ts, `npm run build:fixtures`).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { finishPosts, isPost, parsePage, readStream } from "./copy.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "tests/fixtures/notes");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

/** The content of the site with the sample posts in the place of the real ones. */
export function fixtureContent() {
  const content = json(join(root, "content/content.json"));
  const pages = Object.fromEntries(Object.entries(content.pages).filter(([slug]) => !isPost(slug)));
  for (const sub of ["copy", "copy/pt"])
    for (const name of readdirSync(join(dir, sub)).filter((f) => f.endsWith(".md"))) {
      const page = parsePage(readFileSync(join(dir, sub, name), "utf8"), "2026-12-28");
      pages[page.slug] = page;
    }
  const posts = finishPosts(
    pages,
    (slug, file) => {
      const path = join(dir, "assets", slug, file);
      return existsSync(path) ? readFileSync(path) : null;
    },
    "/notes-fixtures",
  );
  const stream = readStream(json(join(dir, "stream.json")), pages);
  const problems = [...posts.problems, ...stream.problems];
  if (problems.length) throw new Error(problems.join("\n"));
  return { content: { ...content, pages, stream: stream.items, visuals: { ...content.visuals, ...json(join(dir, "visuals.json")) } }, files: posts.files };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { content, files } = fixtureContent();
  writeFileSync(join(root, "content/content.fixtures.json"), JSON.stringify(content));
  rmSync(join(root, "public/notes-fixtures"), { recursive: true, force: true });
  for (const [src, bytes] of files) {
    mkdirSync(dirname(join(root, "public", src)), { recursive: true });
    writeFileSync(join(root, "public", src), bytes);
  }
  console.log(`content/content.fixtures.json: ${Object.keys(content.pages).filter(isPost).length} sample articles, ${content.stream.length} short posts`);
}
