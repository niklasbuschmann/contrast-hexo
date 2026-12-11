const { createReadStream, readdirSync } = require("node:fs");
const { dirname, join } = require("node:path");
const { createRequire } = require("node:module");
const paginate = require("hexo-pagination");
const { parse } = require("hexo-front-matter");
const { contentTools } = require("./content.mjs");
const { outputRoutes, postTitle } = require("./outputs.mjs");
const { menuSymbols } = require("./menu-icons.mjs");

module.exports = function register(hexo) {
  const { config, extend } = hexo;
  const clean = path => path.replace(/^\/+/, "").replace(/(^|\/)index\.html$/, "$1");
  const route = path => config.root + clean(path);
  const archive = () => clean(config.archive_dir).replace(/\/?$/, "/").replace(/^\/$/, "");
  const { entries, views, render, view, contentHead, assetUrl, localImage } = contentTools(hexo, route);
  // Shiki handles Markdown fences. Leave Hexo's highlighter available for codeblock tags.
  const backticks = extend.filter.list("before_post_render").find(filter => filter.name === "backtickCodeBlock");
  if (backticks) extend.filter.unregister("before_post_render", backticks);
  for (const ext of ["md", "markdown", "mdx"]) {
    extend.renderer.register(ext, "html", data => render(data));
  }
  extend.renderer.get("mdx").disableNunjucks = true;

  // Rebuild derived assets from source even when Hexo has cached the post HTML on disk.
  extend.filter.register("before_generate", () => {
    entries.clear();
    views.clear();
    const documents = hexo.model("Post").toArray().concat(hexo.model("Page").toArray());
    return Promise.all(documents.filter(item => item.content != null && /\.(md|markdown|mdx)$/.test(item.source)).map(item => {
      item.content = item._content;
      item.excerpt = parse(item.raw).excerpt;
      return hexo.post.render(item.full_source, item).then(() => item.save());
    }));
  }, 1);

  const neighbors = new Map();
  const helpers = {
    adjacent: page => neighbors.get(page.path),
    postTitle, hasRoute: path => Boolean(hexo.route.get(path)),
    route, assetUrl, contentHead, canonical: path => new URL(route(path), config.url).href, postExcerpt: post => view(post).excerpt,
    isoDate: value => value.toISOString(),
    displayDate: value => new Intl.DateTimeFormat(config.language || "en", {
      ...hexo.theme.config.date_format, timeZone: config.timezone || undefined,
    }).format(value.valueOf()),
    menuUrl: item => item.archive ? route(archive()) : ["toggle", "search"].includes(item.action) ? "javascript:" + item.action + "()" : assetUrl(item.url || "#"),
    heroImage: page => entries.get(page.full_source)?.hero,
  };
  for (const [name, fn] of Object.entries(helpers)) extend.helper.register(name, fn);

  extend.generator.register("index", () => []);
  extend.generator.register("archive", () => []);
  extend.generator.register("contrast", async locals => {
    const theme = hexo.theme.config;
    const posts = locals.posts.toArray().sort((a, b) => b.date - a.date || (a.weight ?? 0) - (b.weight ?? 0) || a.path.localeCompare(b.path));
    const pages = locals.pages.toArray();
    neighbors.clear();
    posts.forEach((post, i) => neighbors.set(post.path, { previous: posts[i + 1], next: posts[i - 1] }));
    const all = posts.concat(pages);
    const assets = new Map();
    for (const page of all) {
      const entry = entries.get(page.full_source);
      if (!entry) continue;
      if (page.heroImage) entry.hero = (await localImage(page.heroImage, page.full_source, entry.assets)) || { src: assetUrl(page.heroImage) };
      for (const [name, data] of entry.assets) assets.set(name, data);
    }
    const symbols = menuSymbols(theme);
    const generated = outputRoutes(hexo, route, posts, pages, view, symbols);
    const occupied = new Set(all.map(page => clean(page.path)));
    hexo.model("Asset").forEach(asset => occupied.add(clean(asset.path)));
    const archivePage = { title: theme.archive_title, description: theme.archive_description, hero: theme.archive_hero };
    const archivePath = archive();
    if (archivePath) generated.push({ path: archivePath + "index.html", layout: "archive", data: { ...archivePage, posts } });
    const index = config.index_generator || {};
    const format = (index.pagination_dir || config.pagination_dir) + "/%d/";
    generated.push(...paginate("", posts, {
      perPage: posts.length ? (index.per_page ?? config.per_page) : 0,
      format,
      layout: archivePath ? "home" : "archive",
      data: { ...(archivePath ? { title: "Home", excerptHome: true } : archivePage), paginationFormat: format },
    }));
    generated.push({ path: "404.html", layout: "404", data: { title: "404: Page not found" } });
    const css = createRequire(require.resolve("rehype-katex")).resolve("katex/dist/katex.min.css");
    for (const name of ["katex.min.css", ...readdirSync(join(dirname(css), "fonts")).map(f => "fonts/" + f)]) {
      assets.set("assets/katex/" + name, () => createReadStream(join(dirname(css), name)));
    }
    for (const [path, data] of assets) generated.push({ path, data });
    return generated.filter(item => !occupied.has(clean(item.path)));
  });
};
