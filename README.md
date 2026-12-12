# Contrast for Hexo

Contrast is a Nunjucks theme for Hexo 8 with an excerpt homepage, archive, local search, Markdown and KaTeX, full-text Atom and RSS feeds, and a sitemap. It ships three Contrast styles and uses `index.css` by default. Use Node.js 22.23.4 or newer.

## Try the included blog

From this repository, build the sample blog, then open the address printed by Hexo.

```sh
cd example
npm install
npm run build
npm run dev
```

## Install in another Hexo site

Run `npm pack` at the root of this checkout. From your site's root, install the resulting tarball and make the installed package available under the theme name `contrast`.

```sh
npm install /path/to/contrast-hexo-2.0.0.tgz
mkdir -p themes
ln -s ../node_modules/contrast-hexo themes/contrast
```

Existing sites with this link can reuse it. On Windows, the included example uses a directory junction. The npm package retains the name `contrast-hexo`.

Set your public URL and theme in the site's `_config.yml`. This example places the archive at `/blog/` and posts below it.

```yaml
theme: contrast
title: My blog
author: Blog Author
url: https://example.org
permalink: blog/:title/
archive_dir: blog
language: en
timezone: UTC
updated_option: date
```

Run `npx hexo clean` and `npx hexo generate`. The homepage uses `index_generator.per_page` or `per_page`. Set it to zero to show every post. Set `archive_dir: /` for an archive homepage. Set `url` to the full site URL, including its path, for subdirectory deployments. A site-owned page or static file can override a theme route.

## Writing and appearance

- Write posts in `source/_posts/` and pages in their own directories under `source/`. Put `<!--more-->` at the excerpt boundary or use the default first rendered element. Create `source/about/index.md` for the default About link.
- Markdown supports raw HTML, tables, syntax-highlighted code fences, inline math with `$...$`, and display math with `$$...$$`. For a numbered C block, write `c line_number:true` after the opening backticks. In older posts, replace the Shiki fence option `linenos` with `line_number:true`. KaTeX renders at build time.
- Set `hero` to an image URL for an illustrated heading. The `photos` list displays a gallery in a post. Publish static images in `source/assets/`, or use Hexo's post asset folders and asset tags for post-local files.
- Customize menus, archive fields, date formatting, and the footer in `_config.contrast.yml`. A footer menu replaces the previous/next post navigation. The theme includes only the selected Font Awesome 7 Free icons in the SVG sprite. It accepts both current names and aliases such as `home` for `house`. Unknown icons display the menu label.
- Hexo’s index and archive generators build the excerpt homepage and archive. Tagged and categorized archives appear when the site installs the corresponding Hexo generators.
- The theme configures `hexo-generator-feed` for full-content Atom at `feed.xml` and RSS at `rss.xml`. Both `description` and `content:encoded` carry the full article in RSS. Links inside entries resolve against the published post. Atom uses the site author and RSS omits item authors. Both feeds start with the first published post.
- `hexo-generator-sitemap` lists the homepage, eligible posts and pages, and installed tag/category archives. Static HTML and pagination are outside its index. Set `sitemap: false` on a post or page to exclude it. An empty site with no posts or pages has no sitemap.
- Local search uses `search.json`. The theme also supplies `404.html`. Site-owned pages and files can override the default outputs.

```yaml
style: frame
navigation:
  - { title: Archive, archive: true }
  - { title: About, url: /about/ }
external:
  - { title: Toggle color scheme, action: toggle }
  - { title: Subscribe, icon: rss, url: /rss.xml }
  - { title: Search posts, action: search }
footer: []
```

## Moving from 1.x

The 2.x theme uses Markdown and Hexo's highlighter. Convert MDX posts and React components to Markdown or HTML, publish any component styles and image assets separately, and change local `heroImage` front matter to `hero` with a published URL. Automatic WebP conversion, Shiki-specific markup, and built-in Disqus/Isso embeds were part of the 1.x renderer. This version uses Hexo’s built-in Nunjucks renderer. Sites with custom Pug layouts should convert those overrides to Nunjucks.

The theme uses the Unlicense. The asset directory contains license notices for PT Sans, Font Awesome, and KaTeX.
