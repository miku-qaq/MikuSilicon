// Keep HTML metadata, sitemap, and JS-free article summaries in sync with the index.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'
import { entries, pages, checked } from '../src/catalog'
const SITE = (process.env.SITE_URL || loadEnv('production', process.cwd(), 'SITE_').SITE_URL || '').replace(
  /\/$/,
  '',
)
if (SITE && !/^https?:\/\/[^/]+$/.test(SITE)) throw new Error('SITE_URL 应为站点根地址')
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const template = readFileSync('dist/index.html', 'utf8')
const routes = [...Object.keys(pages), ...entries.map((e) => e.href)]
const urls = []
for (const href of routes) {
  const item = entries.find((e) => e.href === href)
  const title = esc((item ? [item.name, item.desc].join(' · ') : pages[href]) + ' · MikuSilicon')
  const description = esc(
    item?.summary || 'MikuSilicon 中文 AI 硬件百科，探索硬件变体、计算架构、混合精度与科研估算。',
  )
  const page = template
    .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replace(/<meta\s+name="description"[^>]+>/, '<meta name="description" content="' + description + '">')
    .replace(
      '</head>',
      '<meta property="og:title" content="' +
        title +
        '"><meta property="og:description" content="' +
        description +
        '">' +
        (SITE ? '<link rel="canonical" href="' + esc(SITE + href) + '">' : '') +
        '</head>',
    )

    .replace(
      '</body>',
      '<noscript><article><h1>' +
        title +
        '</h1><p>' +
        description +
        '</p><a href="/">首页</a></article></noscript></body>',
    )
  if (!page.includes('<meta name="description" content="' + description + '">'))
    throw new Error('生成摘要失败 ' + href)
  const folder = resolve('dist', '.' + href)
  mkdirSync(folder, { recursive: true })
  writeFileSync(folder + '/index.html', page)
  // Also support clean URLs on hosts resolving /x to /x.html before SPA fallback.
  if (href !== '/') writeFileSync(folder + '.html', page)
  if (!['/search', '/library'].includes(href))
    urls.push(
      '<url><loc>' + esc(SITE + href) + '</loc><lastmod>' + (item?.updated || checked) + '</lastmod></url>',
    )
}
if (SITE)
  writeFileSync(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join('') +
      '</urlset>',
  )
writeFileSync(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\n' + (SITE ? 'Sitemap: ' + SITE + '/sitemap.xml\n' : ''),
)
console.log(
  '已导出 ' + routes.length + ' 个独立入口' + (SITE ? '与站点地图' : '（未设置 SITE_URL，省略绝对地址）'),
)
