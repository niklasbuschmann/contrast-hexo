hexo.extend.filter.register('markdown-it:renderer', parser => {
  if (!parser.renderer.rules.math_inline) parser.use(require('@traptitech/markdown-it-katex'))
})

hexo.extend.filter.register('after_init', () => hexo.loadPlugin(require.resolve('hexo-renderer-markdown-it')))
