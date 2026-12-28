import { strict as assert } from 'node:assert'
import { entries, pages } from '../src/catalog'
const origin = process.env.BASE_URL || 'http://127.0.0.1:4173'
const routes = [...Object.keys(pages), ...entries.map((e) => e.href)]
for (const path of routes) {
  const entry = entries.find((e) => e.href === path)
  const expected = entry?.name || pages[path]
  for (const suffix of path === '/' ? [''] : ['', '/']) {
    const url = origin + path + suffix
    const response = await fetch(url)
    assert.equal(response.status, 200, url)
    const html = await response.text()
    const title = html.match(/<title>(.*?)<\/title>/)?.[1]
    assert(title?.includes(expected.replaceAll('&', '&amp;')), url + ' ' + title)
    assert(html.includes('<meta name="description" content="'), url + ' description')
    assert(html.includes('property="og:title"'), url + ' OG')
    assert(!/\/Users\/|\.xlsx/i.test(html), url + ' unexpected private path')
  }
}
console.log(routes.length + ' 个独立入口均返回正确的 HTML 标题和元数据，已覆盖两种尾斜线形式')
