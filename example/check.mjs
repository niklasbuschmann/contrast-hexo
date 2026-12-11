import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = file => readFileSync("public/" + file, "utf8");
const index = JSON.parse(read("search.json"));
assert.deepEqual(index.map(p => p.title), ["Components in a post", "Welcome to Hexo", "Markdown examples", "Advanced examples"]);
assert.deepEqual(index[0].tags, ["mdx"]);
assert.deepEqual(index[0].categories, ["examples"]);
const home = read("index.html"), post = read("blog/components/index.html");
assert.match(home, /<link rel="stylesheet" href="\/assets\/index\.css">/);
assert.match(home, /<aside class="note">/);
assert.doesNotMatch(home, /The note is rendered at build time/);
assert.match(post, /The note is rendered at build time/);
assert.match(post, /rel="prev" href="\/blog\/welcome\//);
assert.match(read("blog/welcome/index.html"), /rel="next" href="\/blog\/components\//);
const css = post.match(/href="\/(assets\/mdx\/[^"]+\.css)"/)[1];
assert.ok(home.includes(css) && existsSync("public/" + css));
const advanced = read("blog/advanced-examples/index.html");
assert.match(advanced, /class="katex-display"/);
assert.match(advanced, /class="shiki[^"]*"[^>]+data-line-numbers/);
assert.ok(existsSync("public/assets/katex/fonts/KaTeX_Main-Regular.woff2"));
assert.match(read("blog/index.html"), /class="archive"/);
assert.match(read("404.html"), /Back to home/);
for (const file of ["feed.xml", "rss.xml", "sitemap.xml"]) {
  const xml = read(file);
  for (const post of index) assert.ok(xml.includes("https://example.org" + post.url));
}
console.log("Verified four posts, excerpts, navigation, Markdown, MDX and CSS, KaTeX, Shiki, search, archive, 404, feeds and sitemap.");
