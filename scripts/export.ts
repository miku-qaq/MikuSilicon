import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { headTags, htmlText, routes, routeInfo, siteOrigin } from './static-pages'
import { renderReader } from './prerender'

const styles = readFileSync(new URL('./reader.css', import.meta.url), 'utf8')

function insertPart(part: 'head' | 'body', html: string) {
  return '<!--ms:' + part + '-->' + html + '<!--/ms:' + part + '-->'
}

export function writeStatic(dist: string, siteUrl: string) {
  const site = siteOrigin(siteUrl)
  // Repeated exports must not accumulate metadata or a stale reading view.
  const template = readFileSync(join(dist, 'index.html'), 'utf8').replace(
    /<!--ms:(head|body)-->[\s\S]*?<!--\/ms:\1-->/g,
    '',
  )
  if (
    !template.includes('id="root"') ||
    !template.includes('</body>') ||
    !template.includes('</head>') ||
    !/<title>[^<]*<\/title>/.test(template) ||
    !/<meta\s+name="description"[^>]+>/.test(template)
  )
    throw Error('Vite 模板缺少应用入口、标题或摘要')
  const urls: string[] = []
  for (const path of routes) {
    const p = routeInfo(path)
    const head = headTags(p, site) + '\n<noscript><style>' + styles + '</style></noscript>'
    const body = '<noscript>' + renderReader(p) + '</noscript>'
    // Function replacements preserve literal dollar signs in external titles and examples.
    const html = template
      .replace(/<title>[^<]*<\/title>/, () => '<title>' + htmlText(p.title) + '</title>')
      .replace(
        /<meta\s+name="description"[^>]+>/,
        () => '<meta name="description" content="' + htmlText(p.summary) + '">',
      )
      .replace('</head>', () => insertPart('head', head) + '</head>')
      .replace('</body>', () => insertPart('body', body) + '</body>')
    const folder = resolve(dist, '.' + path)
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, 'index.html'), html)
    // Some static hosts serve /x from /x.html, others resolve /x/index.html.
    if (path !== '/') writeFileSync(folder + '.html', html)
    if (site && p.indexable)
      urls.push('<url><loc>' + htmlText(site + path) + '</loc><lastmod>' + p.updated + '</lastmod></url>')
  }
  const sitemap = join(dist, 'sitemap.xml')
  if (site)
    writeFileSync(
      sitemap,
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        urls.join('\n') +
        '\n</urlset>\n',
    )
  else rmSync(sitemap, { force: true })
  writeFileSync(
    join(dist, 'robots.txt'),
    'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + site + '/sitemap.xml\n' : ''),
  )
  console.log(
    '已预渲染 ' +
      routes.length +
      ' 个独立入口' +
      (site
        ? '，站点地图收录 ' + urls.length + ' 条规范地址'
        : '（未设置 SITE_URL，省略绝对地址及站点地图）'),
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeStatic(
    resolve('dist'),
    process.env.SITE_URL ?? loadEnv('production', process.cwd(), 'SITE_').SITE_URL ?? '',
  )
}
