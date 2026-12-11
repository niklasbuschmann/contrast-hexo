import { Feed } from "feed";
import xml from "xml-js";

export const postTitle = post => post.title || "Untitled";

export function outputRoutes(hexo, route, posts, pages, view, symbols) {
  const { config } = hexo;
  const absolute = path => new URL(route(path), config.url).href;
  const modified = post => new Date(post.updated || post.date);
  const latest = new Date(posts.reduce((time, post) => Math.max(time, +modified(post)), 0));
  const feed = new Feed({
    title: config.title, description: config.description || config.title, id: absolute(""), link: absolute(""),
    language: config.language, author: { name: config.author }, copyright: config.author, updated: latest,
    feedLinks: { atom: absolute("feed.xml"), rss: absolute("rss.xml") },
  });
  const search = posts.map(post => {
    const { permalink, text, html } = view(post);
    feed.addItem({
      title: postTitle(post), id: permalink, link: permalink, published: new Date(post.date), date: modified(post),
      description: post.description, author: [{ name: post.author || config.author }], content: html,
    });
    return {
      title: postTitle(post), date: post.date, url: new URL(permalink).pathname, content: text,
      tags: post.tags.map(tag => tag.name), categories: post.categories.map(category => category.name),
    };
  });
  const dates = new Map(posts.map(post => [route(post.path), modified(post)]));
  if (posts.length) dates.set(route(""), latest);
  const hidden = new Set(["404.html", "500.html", ...posts.concat(pages).filter(p => p.sitemap === false).map(p => hexo.route.format(p.path))]);
  function sitemap() {
    const paths = hexo.route.list().filter(path => !hidden.has(path) && (path.endsWith(".html") || dates.has(route(path)))).sort();
    const url = paths.map(path => {
      const loc = absolute(path), date = dates.get(route(path));
      return date ? { loc, lastmod: date.toISOString() } : { loc };
    });
    return xml.js2xml({ urlset: { _attributes: { xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9" }, url } }, { compact: true });
  }
  const icons = ['<svg xmlns="http://www.w3.org/2000/svg">',
    '<!-- Font Awesome Free 5.15.4 by @fontawesome, CC BY 4.0: https://fontawesome.com/license/free -->',
    ...Object.values(symbols), "</svg>"].join("\n");
  return Object.entries({ "feed.xml": feed.atom1(), "rss.xml": feed.rss2(), "search.json": JSON.stringify(search),
    "sitemap.xml": sitemap, "assets/fontawesome/icons.svg": icons }).map(([path, data]) => ({ path, data }));
}
