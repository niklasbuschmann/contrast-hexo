const { createReadStream, readdirSync } = require('node:fs')
const { createRequire } = require('node:module')
const { dirname, join } = require('node:path')
const { menuSymbols } = require('./menu-icons.mjs')

module.exports = function assets(theme) {
  const katex = createRequire(require.resolve('@traptitech/markdown-it-katex'))
  const dir = dirname(katex.resolve('katex/dist/katex.min.css'))
  const files = ['katex.min.css', ...readdirSync(join(dir, 'fonts')).map(name => 'fonts/' + name)]
  const routes = files.map(name => ({ path: 'assets/katex/' + name, data: () => createReadStream(join(dir, name)) }))
  const credit = '<!-- Font Awesome Free 5.15.4 by @fontawesome, CC BY 4.0: https://fontawesome.com/license/free -->'
  const symbols = [credit, ...Object.values(menuSymbols(theme))].join('\n')
  routes.push({ path: 'assets/fontawesome/icons.svg', data: '<svg xmlns="http://www.w3.org/2000/svg">\n' + symbols + '\n</svg>' })
  return routes
}
