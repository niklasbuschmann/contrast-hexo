const { load } = require('cheerio')
const generateFeed = require('hexo-generator-feed/lib/generator')
const assets = require('../lib/assets.cjs')
const { config, extend, route } = hexo
const archiveAtHome = !config.archive_dir.replace(/^\/+|\/+$/g, '')

function articleHTML(post, content, mode) {
  const $ = load(content || '', null, false)
  const base = hexo.config.root.replace(/\/$/, '')
  const permalink = new URL(config.root + post.path.replace(/^\/+/, ''), config.url)
  for (const attr of ['href', 'src', 'poster']) {
    $(`[${attr}]`).attr(attr, (_, value) => {
      if (!value) return value
      const path = value.split(/[?#]/, 1)[0]
      if (base && path.startsWith('/') && !path.startsWith('//') && path !== base && !path.startsWith(base + '/')) value = base + value
      if (mode === 'page') return value
      const url = new URL(value, permalink)
      return mode === 'excerpt' && url.origin === permalink.origin ? url.pathname + url.search + url.hash : url.href
    })
  }
  return $
}

hexo.extend.helper.register('contrast_content', post => articleHTML(post, post.content, 'page').html())
hexo.extend.helper.register('contrast_excerpt', post => {
  const $ = articleHTML(post, post.excerpt || post.content, 'excerpt')
  return post.excerpt ? $.html() : $.html($.root().children().first())
})
hexo.extend.helper.register('contrast_has_route', path => Boolean(hexo.route.get(path)))
hexo.extend.helper.register('contrast_date', date => new Intl.DateTimeFormat(hexo.config.language || 'en', {
  ...hexo.theme.config.date_format, timeZone: hexo.config.timezone || undefined,
}).format(date.valueOf()))

config.index_generator.layout = archiveAtHome ? 'archive' : 'index'
if (config.archive_generator) Object.assign(config.archive_generator, { per_page: 0, yearly: false })
Object.assign(config.sitemap, { path: 'sitemap.xml', tags: !!extend.generator.get('tag'), categories: !!extend.generator.get('category') })
Object.assign(config.feed, { limit: 0, content: true, autodiscovery: false })

// Run the installed generators together so a site-owned file can override any output.
const pageGenerators = ['index', 'sitemap', ...(archiveAtHome ? [] : ['archive'])]
  .map(name => extend.generator.get(name)).filter(Boolean)
for (const name of ['index', 'archive', 'sitemap', 'atom', 'rss2']) extend.generator.register(name, () => [])

extend.generator.register('contrast', async locals => {
  const { posts, pages } = locals
  const routes = await Promise.all(pageGenerators.map(generate => generate.call(hexo, locals)))
  const feedItems = []
  const search = posts.sort('-date').map(post => {
    const $ = articleHTML(post, post.content, 'feed')
    const title = post.title || 'Untitled'
    const { permalink, tags, categories, date } = post
    // The feed template strips literal control characters, including preformatted line breaks.
    const html = $.html().replace(/[\t\n\r]/g, char => `&#${char.charCodeAt(0)};`).replaceAll(']]>', ']]]]><![CDATA[>')
    feedItems.push({ ...post, title, permalink, tags, categories, content: html })
    const content = $.root().children().map((_, el) => $(el).prop('innerText')).get().join(' ').replace(/\s+/g, ' ').trim()
    return { title, date, content, url: new URL(permalink).pathname, tags: tags.map(t => t.name), categories: categories.map(t => t.name) }
  })
  const feedLocals = { posts: new posts.constructor(feedItems) }
  for (const [type, path] of [['atom', 'feed.xml'], ['rss2', 'rss.xml']]) {
    routes.push(generateFeed.call(hexo, feedLocals, type, path))
  }
  if (!posts.length) {
    if (config.index_generator.per_page) routes.push({ path: config.index_generator.path || '', layout: config.index_generator.layout, data: { __index: true, posts: [] } })
    if (!archiveAtHome && config.archive_generator?.enabled !== false) routes.push({ path: config.archive_dir.replace(/\/?$/, '/'), layout: 'archive', data: { archive: true, posts: [] } })
  }
  routes.push(...assets(hexo.theme.config), { path: 'search.json', data: JSON.stringify(search) },
    { path: '404.html', layout: '404', data: { title: 'Page not found' } })
  const owned = new Set([posts, pages, hexo.model('Asset')].flatMap(files => files.map(file => route.format(file.path))))
  return routes.flat().filter(item => item && !owned.has(route.format(item.path)))
})
