import { strict as assert } from 'node:assert'
import { loadEnv } from 'vite'
import { D, entries, pages, S } from '../src/catalog'
import { htmlText, routeInfo, siteOrigin, scriptData } from './static-pages'

const origin = siteOrigin(process.env.BASE_URL || 'http://127.0.0.1:4173')
const configured = siteOrigin(
  process.env.SITE_URL ?? loadEnv('production', process.cwd(), 'SITE_').SITE_URL ?? '',
)
const routes = [...Object.keys(pages), ...entries.map((e) => e.href)]
const known = new Set(routes)
const titles = new Set<string>()
const reached = new Map<string, Set<string>>()
let site: string | undefined
let docCount = 0
const malicious = '<script>&</script>\u2028\u2029'
assert(!/[<>&\u2028\u2029]/.test(scriptData(malicious)))
assert.equal(JSON.parse(scriptData(malicious)), malicious)
for (const bad of [
  'file:///tmp',
  'https://name@host.invalid',
  'https://host.invalid/page',
  'https://host.invalid?query',
  'https://host.invalid#anchor',
  'https://host.invalid\\malformed',
  'https://host.invalid\nmore',
])
  assert.throws(() => siteOrigin(bad))

async function read(path: string) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(20000) })
  assert.equal(response.status, 200, path)
  const text = await response.text()
  assert(
    !/\/Users\/|\/home\/[^/]+\/|file:\/\/|\.xlsx\b|[a-z]:\\Users\\/i.test(text),
    path + ' unexpected private path',
  )
  return text
}
function matches(html: string, re: RegExp) {
  return Array.from(html.matchAll(re), (m) => m[1])
}
for (const path of routes) {
  const p = routeInfo(path)
  const links = new Set<string>()
  assert(!titles.has(p.title), '重复标题 ' + p.title)
  titles.add(p.title)
  for (const suffix of path === '/' ? [''] : ['', '/']) {
    const url = path + suffix
    const html = await read(url)
    docCount++
    assert.deepEqual(matches(html, /<title>([^<]*)<\/title>/g), [htmlText(p.title)], url + ' title')
    assert.deepEqual(
      matches(html, /<meta name="description" content="([^"]*)"/g),
      [htmlText(p.summary)],
      url + ' description',
    )
    assert(html.includes('id="root"') && html.includes('type="module"'), url + ' SPA')
    assert.equal(html.includes('name="robots" content="noindex,follow"'), !p.indexable, url + ' indexability')
    assert(html.includes('property="og:title" content="' + htmlText(p.title) + '"'), url + ' OG title')
    assert(
      html.includes('property="og:description" content="' + htmlText(p.summary) + '"'),
      url + ' OG description',
    )
    const canonical = matches(html, /<link rel="canonical" href="([^"]*)"/g)
    if (site === undefined) {
      site = siteOrigin(canonical[0] || '')
      if (configured) assert.equal(site, configured, 'SITE_URL')
    }
    assert.deepEqual(canonical, site ? [site + path] : [], url + ' canonical')
    assert.deepEqual(matches(html, /property="og:url" content="([^"]*)"/g), canonical, url + ' OG URL')
    assert.deepEqual(
      matches(html, /property="og:image" content="([^"]*)"/g),
      site ? [site + '/silicon.webp'] : [],
      url + ' OG image',
    )
    const blocks = matches(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)
    assert.equal(blocks.length, 1, url + ' JSON-LD')
    assert(!/[<>&\u2028\u2029]/.test(blocks[0]), url + ' unescaped script data')
    const json = JSON.parse(blocks[0])
    assert.equal(json['@context'], 'https://schema.org')
    const graph: Record<string, unknown>[] = json['@graph']
    const doc = graph.find((node) => node.description === p.summary)
    assert(doc, url + ' page data')
    assert.equal(doc.name, p.heading, url + ' heading')
    assert.equal(doc.url, canonical[0], url + ' schema URL')
    assert.equal(doc.dateModified, p.updated, url + ' dateModified')
    if (site && path !== '/') {
      const crumbs = graph.find((node) => node['@type'] === 'BreadcrumbList')
      assert.deepEqual(
        crumbs?.itemListElement,
        p.trail.map(({ label, path }, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: label,
          item: site + path,
        })),
        url + ' breadcrumb',
      )
    }
    const bodies = matches(html, /<noscript>(<main class="sr-page"[\s\S]*?<\/main>)<\/noscript>/g)
    assert.equal(bodies.length, 1, url + ' no-script article')
    const body = bodies[0]
    assert.equal(matches(body, /<h1>([^<]*)<\/h1>/g).length, 1, url + ' h1')
    assert(
      body.includes('<h2>') && body.includes('</article>') && !body.includes('<script'),
      url + ' article body',
    )
    const ids = matches(body, /\sid="([^"]*)"/g)
    assert.equal(ids.length, new Set(ids).size, url + ' duplicate fragment')
    for (const href of matches(body, /<a [^>]*?href="([^"]+)"/g)) {
      if (href.startsWith('#')) assert(ids.includes(href.slice(1)), url + ' missing ' + href)
      else if (href.startsWith('/')) {
        assert(known.has(href), url + ' invalid internal link ' + href)
        links.add(href)
      } else assert(href.startsWith('https://'), url + ' invalid source link')
    }
    if (p.article) {
      const article = doc.mainEntity as { '@type': string; citation: { url: string }[] }
      assert.equal(article['@type'], 'TechArticle')
      assert(p.refs.length > 0, url + ' empty references')
      assert.deepEqual(
        article.citation.map((c) => c.url),
        p.refs.map((id) => S[id].url),
        url + ' citations',
      )
      for (const id of p.refs)
        assert(
          ids.includes('ref-' + id) && body.includes('href="' + htmlText(S[id].url) + '"'),
          url + ' source ' + id,
        )
    }
    if (p.section === 'hardware' && p.id) {
      assert(ids.includes('support') && ids.includes('peaks'), url + ' hardware sections')
      assert.equal(
        matches(body, /<details class="(sr-op)"/g).length,
        D[p.id].support.length,
        url + ' operation count',
      )
    }
  }
  reached.set(path, links)
}

const visited = new Set(['/'])
for (const path of visited) for (const next of reached.get(path)!) visited.add(next)
assert.deepEqual(
  routes.filter((path) => routeInfo(path).indexable && !visited.has(path)),
  [],
  '静态目录存在不可达入口',
)
const robots = await read('/robots.txt')
assert(robots.includes('User-agent: *') && robots.includes('Allow: /'))
if (site) {
  assert(robots.includes('Sitemap: ' + site + '/sitemap.xml'))
  const xml = await read('/sitemap.xml')
  const indexable = routes.map(routeInfo).filter((p) => p.indexable)
  assert.deepEqual(
    matches(xml, /<loc>([^<]+)<\/loc>/g),
    indexable.map((p) => site + p.path),
    'sitemap addresses',
  )
  assert.deepEqual(
    matches(xml, /<lastmod>([^<]+)<\/lastmod>/g),
    indexable.map((p) => p.updated),
    'sitemap lastmod',
  )
  const image = await fetch(origin + '/silicon.webp')
  assert(image.ok && image.headers.get('content-type')?.includes('image/webp'), 'sharing image')
  await image.body?.cancel()
} else assert(!robots.includes('Sitemap:'))
console.log(
  routes.length +
    ' 个入口、' +
    docCount +
    ' 个 HTML 响应通过标题、无脚本正文、证据、内链可达性、OG 与 JSON-LD 校验。' +
    (site ? '已核对规范地址与站点地图。' : '未设置规范域名。'),
)

// CI can verify the files without a browser. The optional pass exercises native <details>,
// internal fragments and both script modes in a fresh, isolated browser context.
if (process.argv.includes('--browser')) {
  const { chromium } = await import('playwright')
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  try {
    const sample = [
      '/',
      '/hardware',
      '/hardware/ascend-950pr',
      '/architectures/blackwell',
      '/formats/mxfp4',
      '/wiki/ptx',
      '/matrix',
      '/tools/planner',
      '/about',
      '/benchmarks',
      '/compare',
    ]
    for (const width of [360, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: 870 },
        javaScriptEnabled: false,
        colorScheme: width === 360 ? 'dark' : 'light',
      })
      const paths = width === 360 ? routes : sample
      for (const path of paths) {
        const response = await p.goto(origin + path, { waitUntil: 'domcontentloaded' })
        assert(response?.ok(), path)
        assert(await p.locator('#root').isHidden(), path + ' loading placeholder')
        assert.equal(await p.locator('h1').count(), 1, path + ' no-script heading')
        assert(await p.locator('#reader').isVisible(), path + ' static reader')
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          path + ' horizontal overflow',
        )
      }
      await p.goto(origin + '/hardware/b200')
      await p.locator('details.sr-op > summary').first().click()
      assert(await p.locator('details.sr-op p').first().isVisible())
      await p.locator('details.sr-op .sr-cites a').first().click()
      await p.locator(':target summary').first().click()
      assert(await p.locator(':target a').first().isVisible())
      await p.close()
      console.log(width + 'px 禁用脚本通过 ' + paths.length + ' 页，已抽查精度条件和来源跳转。')
    }
    const p = await browser.newPage()
    const errors: string[] = []
    p.on('pageerror', (err) => errors.push(err.message))
    for (const path of [
      '/',
      '/hardware/ascend-950pr',
      '/architectures/blackwell',
      '/formats/mxfp4',
      '/benchmarks',
    ]) {
      await p.goto(origin + path, { waitUntil: 'domcontentloaded' })
      await p.waitForSelector('#root h1', { timeout: 10000 })
      assert.equal(await p.locator('#reader').count(), 0, path + ' duplicate reader')
      assert.equal(await p.locator('h1').count(), 1, path + ' duplicate heading')
    }
    assert.deepEqual(errors, [])
    console.log('启用脚本后 5 个页面均显示独立应用正文，未检测到重复标题或运行时异常。')
  } finally {
    await browser.close()
  }
}
