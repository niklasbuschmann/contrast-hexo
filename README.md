# Contrast for Hexo

A Hexo 8 theme with Markdown, KaTeX, syntax highlighting, local search, full-text RSS and Atom feeds, and a sitemap.

[Live demo](https://niklasbuschmann.github.io/contrast-hexo-demo/) · [Starter](https://github.com/niklasbuschmann/contrast-hexo-demo) · [npm](https://www.npmjs.com/package/contrast-hexo)

## Start a blog

Use Node.js 24 and npm to run the demo locally.

```sh
git clone https://github.com/niklasbuschmann/contrast-hexo-demo.git my-blog
cd my-blog
npm ci
npm run dev
```

Open [the local blog](http://localhost:4000/contrast-hexo-demo/) and edit [the welcome post](https://github.com/niklasbuschmann/contrast-hexo-demo/blob/main/source/_posts/welcome.md). See the [starter README](https://github.com/niklasbuschmann/contrast-hexo-demo#deploy) for deployment.

## Add to an existing Hexo site

```sh
npm install hexo-theme-contrast@npm:contrast-hexo
```

The npm alias lets Hexo discover the theme. Set `theme: contrast` and your full public `url` in [\_config.yml](https://github.com/niklasbuschmann/contrast-hexo-demo/blob/main/_config.yml). An existing `themes/contrast` directory or link takes precedence over the npm package.

Run `npx hexo clean` and `npx hexo generate`. To update the theme, run `npm update hexo-theme-contrast`.

## Settings

- Set `archive_dir: blog` and `permalink: blog/:title/` for the starter’s URLs. Use `archive_dir: /` for an archive homepage or `per_page: 0` to show all posts.
- Choose `index` (default), `frame` or `minimal` and edit the menus in [\_config.contrast.yml](https://github.com/niklasbuschmann/contrast-hexo-demo/blob/main/_config.contrast.yml). A footer menu replaces post navigation.
- Use [Akar icon names](https://icon-sets.iconify.design/akar-icons/) such as `icon: github-fill` or `icon: rss`. Unknown names display the link title.
- Write Markdown posts in `source/_posts/`. Use `<!--more-->` to end an excerpt. By default, Hexo shows the first rendered element. Add pages such as `source/about/index.md` under `source/`.
- Use `hero` for a heading image and `photos` for a gallery. Keep images in `source/assets/` or use Hexo’s post asset folders.
- Write math as `$...$` or `$$...$$`. Add `line_number:true` after the language in a fenced code block to number the lines.
- The theme generates `feed.xml` (Atom), `rss.xml`, `sitemap.xml`, `search.json` and `404.html`. Set `sitemap: false` on a post or page to omit it from the sitemap. Site files can override theme routes.

## Development

Clone both repositories side by side and start in `contrast-hexo/`.

```sh
npm install --no-package-lock
cd ../contrast-hexo-demo
npm install --no-save hexo-theme-contrast@file:../contrast-hexo
npm run dev
```

Run `npm ci` in the demo to switch back to the published theme.

## Moving from 1.x

Convert MDX posts and React components to Markdown or HTML and Pug layouts to Nunjucks. Replace `heroImage` with `hero` and `linenos` with `line_number:true`. Version 2 drops automatic WebP conversion and the built-in Disqus and Isso embeds.

[Unlicense](https://github.com/niklasbuschmann/contrast-hexo/blob/main/UNLICENSE.txt). The package includes the PT Sans, Akar Icons and KaTeX license notices.
