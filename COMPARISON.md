# Contrast theme source lines

| Authored theme code | Hexo 1.0.0 | Eleventy 1.0.0 | Astro at e28ee61 |
| --- | ---: | ---: | ---: |
| Templates, configuration and build logic | 433 | 484 | 488 |
| Styles, including the 404 page | 408 | 402 | 402 |
| Browser JavaScript | 67 | 38 | 38 |
| **Total** | **908** | **924** | **928** |

Hexo saves 20 physical lines against Astro (2.2%) and 16 against Eleventy (1.7%). Its templates and build logic use 55 fewer lines than Astro’s. Part of that saving goes into the search UI. The Hexo client creates keyboard-accessible result links, highlights the original letter case, and displays empty and failed-search states.

The counter includes nonblank, noncomment physical lines in the distributed theme code and Hexo’s default theme YAML. It counts inline styles as CSS. It excludes dependencies, generated files, binary and vendored font/icon assets, package metadata, documentation, examples and tests. The Astro baseline is commit `e28ee61196017e80a40c6b9129b497640fa387ea`. The Eleventy baseline is the Contrast 1.0.0 source archive. The Hexo styling includes the changes through Jekyll commit `54f3672`.

From the Hexo theme source, run the following commands. The first counts Hexo alone. The second includes both reference implementations.

```sh
node tools/sloc.mjs
node tools/sloc.mjs /path/to/contrast-astro /path/to/contrast-eleventy
```

## Feature coverage

The example builds the same Markdown and MDX content used by the Eleventy port. It exercises the excerpt homepage, archive, posts, About page, illustrated 404, highlighted code, numbered fences, KaTeX, a React component with imported CSS, previous/next links, search data, full-content Atom and RSS, sitemap and fonts. Run `npm ci` and `npm test` in `example/` to build twice and check the resulting files.

The Hexo port was also exercised in the upstream Hexo starter and a project deployed under `/demo/`. Additional checks covered drafts, root archives, site-owned landing pages and feeds, relative links and images, a local hero, update dates, German date formatting, a custom footer, and generated comment embeds. Chromium checks at widths of 375 and 1200 pixels covered search, keyboard navigation and persisted color schemes. A running Hexo server picked up edits to an imported JSX component.

The port follows Hexo’s content conventions. Posts live in `source/_posts/` and use native dates, drafts and permalinks. MDX uses build-time React. The theme regenerates rendered Markdown and MDX on each generation so imported assets and excerpt styles stay current across cached builds. The line count measures the maintenance surface of the theme. It does not measure build speed or dependency size.
