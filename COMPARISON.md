# Contrast theme source lines

| Authored theme code | Hexo at `9f07857` | Hexo at `2830b9d` (Pug) | Hexo with Nunjucks | Eleventy 1.0.0 | Astro at `e28ee61` |
| --- | ---: | ---: | ---: | ---: | ---: |
| Templates, configuration and build logic | 465 | 262 | 247 | 484 | 488 |
| Styles, including the 404 page | 424 | 440 | 440 | 402 | 402 |
| Browser JavaScript | 67 | 67 | 67 | 38 | 38 |
| **Total** | **956** | **769** | **754** | **924** | **928** |

Moving from the compact Pug version to Nunjucks and the Hexo generators takes authored generator and integration code (`scripts/` and `lib/`) from 112 to 94 lines. The main generator goes from 79 to 63 lines. Templates go from 127 to 130 lines. Both use the same Highlight.js styles. The Astro and Eleventy columns are historical measurements from the original comparison. Their feature sets include MDX.

The counter measures nonblank, noncomment physical lines in the distributed theme code and Hexo's default theme YAML. It counts inline styles as CSS and excludes dependencies, generated files, vendored assets, package metadata, documentation, examples and tests. The standalone 173-line Pug prototype had a smaller feature set and shipped prebuilt assets. This version supports homepage pagination, site-owned routes, configurable menus, and assets generated from the installed Font Awesome and KaTeX packages.

Run the counter in the theme checkout. The optional arguments include the Astro and Eleventy reference trees.

```sh
node tools/sloc.mjs
node tools/sloc.mjs /path/to/contrast-astro /path/to/contrast-eleventy
```

## Feature coverage

Run `npm ci` and `npm test` in `example/`. The example builds twice and checks Markdown, raw HTML, KaTeX, highlighted code, excerpts, navigation, the archive, search data, full-content feeds and the sitemap. The README documents the migration from MDX, Shiki and the 1.x comment integrations.
