// The Contrast generator owns these routes, including in a stock Hexo starter.
hexo.extend.generator.register('index', () => [])
hexo.extend.generator.register('archive', () => [])

hexo.extend.filter.register('markdown-it:renderer', parser => {
  if (!parser.renderer.rules.math_inline) parser.use(require('@traptitech/markdown-it-katex'))
})
// Select the Markdown renderer after Hexo discovers any others installed by the site.
hexo.extend.filter.register('after_init', () => hexo.loadPlugin(require.resolve('hexo-renderer-markdown-it')))
