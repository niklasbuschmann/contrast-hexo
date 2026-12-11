# Contrast theme source lines

| Authored theme code | Hexo at `9f07857` | Hexo with Pug | Eleventy 1.0.0 | Astro at `e28ee61` |
| --- | ---: | ---: | ---: | ---: |
| Templates, configuration and build logic | 465 | 262 | 484 | 488 |
| Styles, including the 404 page | 424 | 422 | 402 | 402 |
| Browser JavaScript | 67 | 67 | 38 | 38 |
| **Total** | **956** | **751** | **924** | **928** |

The Pug port removes 203 lines (44%) from the Hexo templates, configuration and build logic. The 404 rules moved from an inline style block to a stylesheet, which accounts for the two-line difference in CSS. The Astro and Eleventy columns are historical measurements from the original comparison. Their feature sets include MDX.

The counter measures nonblank, noncomment physical lines in the distributed theme code and Hexo's default theme YAML. It counts inline styles as CSS and excludes dependencies, generated files, vendored assets, package metadata, documentation, examples and tests. The standalone 173-line Pug prototype had a smaller feature set and shipped prebuilt assets. This version supports homepage pagination, site-owned routes, configurable menus, and assets generated from the installed Font Awesome and KaTeX packages.

Run the counter in the theme checkout. The optional arguments include the Astro and Eleventy reference trees.

```sh
node tools/sloc.mjs
node tools/sloc.mjs /path/to/contrast-astro /path/to/contrast-eleventy
```

## Feature coverage

Run `npm ci` and `npm test` in `example/`. The example builds twice and checks Markdown, raw HTML, KaTeX, highlighted code, excerpts, navigation, the archive, search data, full-content feeds and the sitemap. The README documents the migration from MDX, Shiki and the 1.x comment integrations.
