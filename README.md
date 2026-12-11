# Contrast for Hexo

Contrast is an installable Hexo 8 blog theme with Markdown and MDX posts, three styles, search, an archive, an excerpt homepage, Atom and RSS feeds, and a sitemap. The design follows Niklas Buschmann’s Contrast theme through Jekyll commit `54f3672`. Use Node.js 22.23.4 or newer.

## Try the included blog

From the source archive, run the following in the directory containing this README.

```sh
cd example
npm ci
npm test
npm run dev
```

Open the address printed by Hexo, normally `http://localhost:4000/`. The example installs the theme from its parent directory and creates the theme link automatically. It includes a menu, an About page, Markdown posts and an MDX post with a React component and its own stylesheet. `npm run build` writes the static blog to `example/public/`.

## Use the package in an existing Hexo site

From your Hexo site directory, install the package. Before publication use `npm install ./contrast-hexo-1.0.1.tgz` with the downloaded tarball. Once published, use:

```sh
npm install contrast-hexo
```

Hexo discovers local themes under `themes/`. On macOS or Linux, create this relative link once. It continues to point to the installed package after npm updates.

```sh
mkdir -p themes
ln -s ../node_modules/contrast-hexo themes/contrast
```

For a Git-managed site, commit the relative link with `git add themes/contrast` so deployments pick it up after `npm ci`. On Windows, the included example creates a directory junction during `npm ci`.

Set the following keys in the site’s `_config.yml`. Replace existing values for these keys.

```yaml
theme: contrast
title: My blog
author: Niklas Buschmann
url: https://example.org
language: en
timezone: UTC
updated_option: date
permalink: blog/:title/
archive_dir: blog
```

With this configuration, `/` shows excerpts and `/blog/` shows the archive. For an archive homepage with posts such as `/hello/`, set `archive_dir: /` and `permalink: :title/`. For a subdirectory deployment, set `url` to the full public site URL, including its path.

Create `source/_posts/hello.md`.

```markdown
---
title: Hello
date: 2026-01-01
description: My first post.
tags: [welcome]
---

Welcome to my blog.

<!--more-->

Here is the rest of the post.
```

Create `source/about/index.md` for the default About link.

```markdown
---
title: About
---

I write about mathematics and software.
```

Build and serve the site with the local Hexo CLI.

```sh
npx hexo clean
npx hexo generate
npx hexo server
```

## Menus and appearance

Use a site-owned `_config.contrast.yml` to customize the theme. Arrays replace the corresponding default menu.

```yaml
style: index
navigation:
  - title: Archive
    archive: true
  - title: About
    url: /about/
external:
  - title: Toggle color scheme
    action: toggle
  - title: Subscribe
    icon: rss
    url: /feed.xml
  - title: Search posts
    action: search
```

- The default stylesheet is `index.css`. Set `style: frame` or `style: minimal` to select an alternative. The color preference persists across visits.
- Set `favicon` to a custom icon URL, or `false` to omit it.
- Menu icons use Font Awesome 5 names. The build creates a sprite for the icons selected by the menus.
- Add a `footer` menu to show the site description and footer links in place of post pagination.
- Set `archive_title`, `archive_description`, and `archive_hero` to customize the archive. The theme’s `date_format` accepts `Intl.DateTimeFormat` options. The site’s `language` and `timezone` control date localization.
- For comments, set `comments.issoUrl` or `comments.disqusShortname` in the theme configuration. Set `comments: false` on any post to disable its embed.

## Writing posts

- Use Hexo’s `date`, `updated`, `permalink`, `tags`, and `categories` front matter. When migrating Contrast posts, change `pubDate` to `date` and `updatedDate` to `updated`. Put drafts in `source/_drafts/` or use `published: false`. Equal publication dates sort by ascending `weight`, then post path.
- Markdown supports tables, raw HTML, KaTeX math, Shiki highlighting and code fences. Add `linenos` after the fence language to show line numbers. The homepage uses `<!--more-->` or the first rendered element. In MDX, use `{/*more*/}` on its own line.
- Use `.mdx` for build-time React JSX/TSX imports and component CSS. Put helper files in an underscore-prefixed directory, as in `example/source/_posts/_components/`, so Hexo skips them when discovering posts. Use Hexo’s default `post_asset_folder: false` to mix Markdown and MDX posts. Astro components and hydration directives need equivalents.
- The homepage honors `index_generator.per_page` (or `per_page`). Set it to `0` to show all posts.
- For a gallery, list image URLs under `photos` in the post front matter.
- Place public images in `source/assets/`. The `hero` field takes a URL for an illustration beside the heading. The `heroImage` field takes a local path relative to the post for a full-width image. Relative body images and local heroes receive dimensions. Raster images are emitted as WebP and SVGs retain their original format.
- Feed entries include the full post with absolute links. The local search index covers titles, body text, categories and tags. Optional Hexo tag and category generators use the archive layout. Generated pages include canonical links and the sitemap follows the final HTML routes.
- A site-owned `source/index.md` can replace the homepage. A static `source/feed.xml` can replace the Atom feed. The theme generates its other routes as usual.

## Package and comparison

Run `npm pack` from the directory containing this README to create the installable tarball. The source archive includes `COMPARISON.md` and `tools/sloc.mjs` to reproduce the measurements.

The theme is released under the Unlicense. The asset directory contains license notices for PT Sans, Font Awesome, and KaTeX.
