const { load } = require('cheerio')
const generateFeed = require('hexo-generator-feed/lib/generator')
const { config, extend, route } = hexo
const archiveAtHome = !config.archive_dir.replace(/^\/+|\/+$/g, '')

const { createReadStream, readdirSync } = require('node:fs')
const { createRequire } = require('node:module')
const { dirname, join } = require('node:path')

const { fab } = require('@fortawesome/free-brands-svg-icons')
const { fas } = require('@fortawesome/free-solid-svg-icons')

const icons = new Map()
for (const { iconName, icon } of [...Object.values(fab), ...Object.values(fas)]) {
  const aliases = icon[2].filter(alias => typeof alias === 'string')
  for (const name of [iconName, ...aliases]) icons.set(name, icon)
}

function menuSymbols({ navigation, external, footer }) {
  const selected = new Set([...navigation, ...external, ...footer].map(item => item.icon || item[2]))
  const symbols = []
  for (const name of selected) {
    if (!icons.has(name)) continue
    const [width, height, , , path] = icons.get(name)
    symbols.push(`<symbol id="${name}" viewBox="0 0 ${width} ${height}"><path fill="currentColor" d="${path}"/></symbol>`)
  }
  return symbols
}

function assets(theme) {
  const katex = createRequire(require.resolve('@traptitech/markdown-it-katex'))
  const dir = dirname(katex.resolve('katex/dist/katex.min.css'))
  const files = ['katex.min.css', ...readdirSync(join(dir, 'fonts')).map(name => 'fonts/' + name)]
  const routes = files.map(name => ({ path: 'assets/katex/' + name, data: () => createReadStream(join(dir, name)) }))
  const credit = '<!-- Font Awesome Free 7.3.1 by @fontawesome, Copyright 2026 Fonticons, Inc., CC BY 4.0: https://fontawesome.com/license/free -->'
  const symbols = [credit, ...menuSymbols(theme)].join('\n')
  routes.push({ path: 'assets/fontawesome/icons.svg', data: '<svg xmlns="http://www.w3.org/2000/svg">\n' + symbols + '\n</svg>' })
  return routes
}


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
hexo.extend.helper.register('contrast_has_icon', name => icons.has(name))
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
  // The shared search script inserts snippets as HTML.
  const searchText = text => text.replace(/&(?=#|\w+;)/g, '&amp;').replaceAll('<', '&lt;')
  const search = posts.sort('-date').map(post => {
    const $ = articleHTML(post, post.content, 'feed')
    const title = post.title || 'Untitled'
    const { permalink, tags, categories, date } = post
    // The feed template strips literal control characters, including preformatted line breaks.
    const html = $.html().replace(/[\t\n\r]/g, char => `&#${char.charCodeAt(0)};`).replaceAll(']]>', ']]]]><![CDATA[>')
    feedItems.push({ ...post, title, permalink, tags, categories, content: html })
    const content = $.root().children().map((_, el) => $(el).prop('innerText')).get().join(' ').replace(/\s+/g, ' ').trim()
    return { title: searchText(title), date, content: searchText(content), url: new URL(permalink).pathname.replaceAll("'", '%27').replaceAll('&', '&amp;'),
      tags: tags.map(t => t.name), categories: categories.map(t => t.name) }
  })
  const feed = (type, path, items) => generateFeed.call(hexo, { posts: new posts.constructor(items) }, type, path)
  routes.push(feed('atom', 'feed.xml', feedItems))
  routes.push(feed('rss2', 'rss.xml', feedItems.map(post => ({ ...post, description: post.content }))))
  if (!posts.length) {
    if (config.index_generator.per_page) routes.push({ path: config.index_generator.path || '', layout: config.index_generator.layout, data: { __index: true, posts: [] } })
    if (!archiveAtHome && config.archive_generator?.enabled !== false) routes.push({ path: config.archive_dir.replace(/\/?$/, '/'), layout: 'archive', data: { archive: true, posts: [] } })
  }
  routes.push(...assets(hexo.theme.config), { path: 'search.json', data: JSON.stringify(search) },
    { path: '404.html', layout: '404', data: { title: 'Page not found' } })
  const owned = new Set([posts, pages, hexo.model('Asset')].flatMap(files => files.map(file => route.format(file.path))))
  return routes.flat().filter(item => item && !owned.has(route.format(item.path)))
})
