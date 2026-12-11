import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { load } from "cheerio";
import sharp from "sharp";
import { renderMarkdown } from "./markdown.mjs";
import { renderMdx } from "./mdx.mjs";

function rewrite($, resolveUrl) {
  for (const attr of ["href", "src", "poster"]) {
    $(`[${attr}]`).each((_, node) => {
      const url = $(node).attr(attr);
      if (url) $(node).attr(attr, resolveUrl(url));
    });
  }
}

export function contentTools(hexo, route) {
  const entries = new Map(), views = new Map();
  const base = hexo.config.root.replace(/\/$/, "");
  const assetUrl = url => url.startsWith("/") && !url.startsWith("//") && url !== base && !url.startsWith(base + "/") ? base + url : url;
  async function localImage(src, input, assets) {
    if (!src || /^(?:[a-z][\w+.-]*:|\/|#)/i.test(src)) return;
    const file = resolve(dirname(input), src.split(/[?#]/)[0]);
    if (!existsSync(file)) return;
    const svg = extname(file).toLowerCase() === ".svg";
    const bytes = await readFile(file);
    const image = sharp(bytes, { animated: true });
    const data = svg ? bytes : await image.webp().toBuffer();
    const { width, height, pageHeight } = await image.metadata();
    const hash = createHash("sha256").update(data).digest("hex").slice(0, 20);
    const name = `assets/img/${hash}.${svg ? "svg" : "webp"}`;
    assets.set(name, data);
    return { src: route(name), width, height: pageHeight || height };
  }
  async function render({ text, path }) {
    const assets = new Map();
    const result = extname(path) === ".mdx" ? await renderMdx(text, path, {
      cache: resolve(hexo.base_dir, "node_modules/.cache/contrast-hexo"), publicPath: route("assets/mdx"), assets,
    }) : { html: await renderMarkdown(text, path) };
    const $ = load(result.html, null, false);
    $("contrast-more").replaceWith("<!--more-->");
    await Promise.all($("img[src]").toArray().map(async node => {
      const src = $(node).attr("src");
      const image = await localImage(src, path, assets);
      if (!image) return;
      $(node).attr(image);
      $('link[rel="preload"][as="image"]').filter((_, el) => $(el).attr("href") === src).attr("href", image.src);
    }));
    rewrite($, assetUrl);
    const head = $.root().children('link[rel="stylesheet"], link[rel="preload"], style[data-precedence], meta, title').remove();
    entries.set(path, { assets, head: (result.head || "") + $.html(head) });
    return $.html();
  }
  function view(post) {
    if (views.has(post.source)) return views.get(post.source);
    const $ = load(post.content, null, false);
    const permalink = new URL(route(post.path), hexo.config.url).href;
    rewrite($, url => new URL(url, permalink).href);
    const html = $.html();
    const text = $.root().children().map((_, el) => $(el).prop("innerText")).get().join(" ").replace(/\s+/g, " ").trim();
    const excerpt = load(post.excerpt || $.html($.root().children().first()), null, false);
    rewrite(excerpt, value => {
      const url = new URL(value, permalink);
      return url.origin === new URL(permalink).origin ? url.pathname + url.search + url.hash : url.href;
    });
    const result = { html, text, excerpt: excerpt.html(), permalink };
    views.set(post.source, result);
    return result;
  }
  function contentHead(page) {
    if (!page.excerptHome) return entries.get(page.full_source)?.head || "";
    const styles = new Set();
    for (const post of page.posts) {
      const $ = load(entries.get(post.full_source)?.head || "", null, false);
      $('link[rel="stylesheet"], style').each((_, el) => styles.add($.html(el)));
    }
    return [...styles].join("\n");
  }
  return { entries, views, render, view, contentHead, assetUrl, localImage };
}
