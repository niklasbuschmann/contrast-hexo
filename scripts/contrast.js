const { load } = require('cheerio')
const { Feed } = require('feed')
const paginate = require('hexo-pagination')
const xml = require('xml')
const assets = require('../lib/assets.cjs')

const clean = path => path.replace(/^\/+/, '').replace(/(^|\/)index\.html$/, '$1')
const href = path => new URL(hexo.config.root + clean(path), hexo.config.url).href
const titleOf = post => post.title || 'Untitled'

function articleHTML(post, content, mode) {
  const $ = load(content || '', null, false)
  const base = hexo.config.root.replace(/\/$/, '')
  const permalink = new URL(href(post.path))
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

hexo.extend.generator.register('contrast', ({ posts, pages }) => {
  const { config } = hexo
  const theme = hexo.theme.config
  const home = href('')
  const entries = posts.sort('-date').toArray()
  const updated = new Date(entries.reduce((latest, post) => Math.max(latest, +(post.updated || post.date)), 0))
  const feed = new Feed({ title: config.title, description: config.description || config.title,
    author: { name: config.author }, language: config.language, id: home, link: home, updated,
    copyright: config.author, feedLinks: { atom: home + 'feed.xml', rss: home + 'rss.xml' } })
  const search = entries.map(post => {
    const { permalink, date } = post
    const title = titleOf(post)
    const $ = articleHTML(post, post.content, 'feed')
    feed.addItem({ title, id: permalink, link: permalink, published: date.toDate(), date: (post.updated || date).toDate(),
      content: $.html(), author: [{ name: post.author || config.author }], description: post.description })
    return { title, date, url: new URL(permalink).pathname, content: $.root().children().map((_, el) => $(el).prop('innerText')).get().join(' ').replace(/\s+/g, ' ').trim(),
      tags: post.tags.map(tag => tag.name), categories: post.categories.map(category => category.name) }
  })
  const archive = clean(config.archive_dir).replace(/\/?$/, '/').replace(/^\/$/, '')
  const header = { title: theme.archive_title, description: theme.archive_description, hero: theme.archive_hero }
  const index = config.index_generator || {}
  const format = (index.pagination_dir || config.pagination_dir) + '/%d/'
  const routes = paginate('', entries, {
    perPage: entries.length ? index.per_page ?? config.per_page : 0, format, layout: archive ? 'index' : 'archive',
    data: { ...(archive ? { title: 'Home' } : header), paginationFormat: format },
  })
  if (archive) routes.push({ path: archive + 'index.html', layout: 'archive', data: { ...header, posts: entries } })
  const documents = entries.concat(pages.toArray())
  const hidden = new Set(['404.html', '500.html', ...documents.filter(p => p.sitemap === false).map(p => hexo.route.format(p.path))])
  const dates = new Map(entries.map(post => [hexo.route.format(post.path), (post.updated || post.date).toISOString()]))
  if (entries.length) dates.set('index.html', updated.toISOString())
  function sitemap() {
    const paths = hexo.route.list().filter(p => !hidden.has(p) && (p.endsWith('.html') || dates.has(p))).sort()
    const urls = paths.map(p => ({ url: dates.has(p) ? [{ loc: href(p) }, { lastmod: dates.get(p) }] : [{ loc: href(p) }] }))
    return xml({ urlset: [{ _attr: { xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9' } }, ...urls] })
  }
  routes.push(...assets(theme),
    { path: 'sitemap.xml', data: sitemap },
    { path: 'search.json', data: JSON.stringify(search) },
    { path: 'feed.xml', data: feed.atom1() },
    { path: 'rss.xml', data: feed.rss2() },
    { path: '404.html', layout: '404', data: { title: 'Page not found' } })
  const occupied = new Set(documents.map(page => clean(page.path)))
  hexo.model('Asset').forEach(asset => occupied.add(clean(asset.path)))
  return routes.filter(item => !occupied.has(clean(item.path)))
})
