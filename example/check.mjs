import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = file => readFileSync("public/" + file, "utf8");
const index = JSON.parse(read("search.json"));
assert.deepEqual(index.map(p => p.title), ["HTML in Markdown", "Welcome to Hexo", "Markdown examples", "Advanced examples"]);
assert.ok(index[0].content.includes("This paragraph appears only in the full article"));
assert.deepEqual(index[0].tags, ["markdown"]);
assert.deepEqual(index[0].categories, ["examples"]);
const home = read("index.html"), post = read("blog/components/index.html");
assert.match(home, /<link rel="stylesheet" href="\/assets\/index\.css">/);
assert.match(home, /<aside class="note">/);
assert.doesNotMatch(home, /This paragraph appears only in the full article/);
assert.match(post, /This paragraph appears only in the full article/);
assert.match(post, /rel="prev" href="\/blog\/welcome\//);
assert.match(read("blog/welcome/index.html"), /rel="next" href="\/blog\/components\//);
const sprite = read("assets/fontawesome/icons.svg");
for (const name of ["github", "rss", "search"]) assert.ok(sprite.includes('id="' + name + '"'));
const advanced = read("blog/advanced-examples/index.html");
assert.match(advanced, /class="katex-display"/);
assert.match(advanced, /class="highlight c"/);
assert.match(advanced, /class="gutter"/);
assert.match(advanced, /<span class="type">static<\/span>/);
assert.doesNotMatch(advanced, /<figcaption><span>linenos<\/span>/);
assert.ok(existsSync("public/assets/katex/fonts/KaTeX_Main-Regular.woff2"));
assert.match(read("blog/index.html"), /class="archive"/);
assert.match(read("404.html"), /Back to home/);
for (const file of ["feed.xml", "rss.xml", "sitemap.xml"]) {
  const xml = read(file);
  for (const post of index) assert.ok(xml.includes("https://example.org" + post.url));
}
assert.match(read("feed.xml"), /<content type="html">/);
assert.match(read("rss.xml"), /<content:encoded>/);
for (const name of ["feed.xml", "rss.xml"]) assert.ok(read(name).includes("This paragraph appears only in the full article"));
console.log("Verified four posts, excerpts, navigation, Nunjucks layouts, Markdown, KaTeX, Hexo highlighting, search, archive, 404, feeds and sitemap.");
