// Shared route metadata. Never read browser state or user-supplied query strings here.
import {
  A,
  D,
  F,
  T,
  S,
  checked,
  entries,
  pages,
  devices,
  arches,
  formats,
  changes,
  unique,
  type Entry,
} from '../src/catalog'

const introductions: Record<string, string> = {
  '/':
    'MikuSilicon 收录 ' +
    devices.length +
    ' 条 AI 硬件记录、' +
    arches.length +
    ' 项架构与 ' +
    formats.length +
    ' 种数值格式。按型号核对规格与精度条件，查阅原始资料和科研估算方法。',
  '/hardware':
    '按厂商浏览 GPU、NPU 与 DCU 的芯片、模组、板卡及规划型号，核对显存、理论峰值、互联和软件支持。',
  '/architectures': '从历代加速器的计算单元和存储层次出发，追踪矩阵指令、互联方式与具体产品的变化。',
  '/formats': '查阅浮点、整数及分块缩放格式的编码、表示范围、缩放方法与应用条件，反查有证据的硬件。',
  '/matrix': '按数值格式查找原生矩阵和非矩阵计算记录，区分转换、存储、软件模拟与有条件支持。',
  '/compare': '比较相同精度、累加器及稀疏条件下的理论值，再结合显存、主机接口与多卡拓扑判断适用场景。',
  '/tools': '查阅 Roofline、训练显存、张量存储、集合通信和并行策略的公式与适用边界。',
  '/library': '收藏与最近浏览保存在你的浏览器中。静态页面不包含个人记录。',
  '/wiki': '查阅混合精度、编译目标、算子库、训练策略与通信原语的技术词条，继续阅读相关硬件与格式。',
  '/about': '了解硬件与数值格式的取值原则，检查来源版本、适用范围、证据冲突和最近修订。',
  '/search':
    '可在单独的硬件、架构、数值格式和技术词条目录中使用浏览器页内查找。跨目录检索需要启用 JavaScript。',
}

export function siteOrigin(value: string): string {
  if (!value) return ''
  if (!/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(value))
    throw Error('SITE_URL 仅接受无凭据、路径和查询参数的 HTTP(S) 根地址')
  const url = new URL(value)
  return url.origin
}

function sourceIds(item: unknown): string[] {
  const result: string[] = []
  function collect(node: unknown): void {
    if (!node || typeof node !== 'object') return
    const { refs, evidence } = node as { refs?: string[]; evidence?: Record<string, string[]> }
    if (refs) result.push(...refs)
    if (evidence) result.push(...Object.values(evidence).flat())
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'refs' && key !== 'evidence') collect(value)
    }
  }
  collect(item)
  return unique(result).map((id) => {
    if (!S[id]) throw Error('静态页缺少资料 ' + id)
    return id
  })
}

export const entriesByPath = new Map(entries.map((e) => [e.href, e]))
export const routes = [...Object.keys(pages), ...entriesByPath.keys()]
if (new Set(routes).size !== Object.keys(pages).length + entries.length) throw Error('静态入口重复')
for (const route of routes) {
  if (route !== '/' && !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(route)) throw Error('非法静态路径 ' + route)
}

export const pageName = (path: string) => pages[path] || entriesByPath.get(path)?.name
export const isArticle = (section: string) =>
  ['hardware', 'architectures', 'formats', 'wiki'].includes(section)

export function routeInfo(path: string) {
  const entry: Entry | undefined = entriesByPath.get(path)
  const [, section, id] = path.split('/')
  const article = !!entry && isArticle(section)
  const device = section === 'hardware' && id ? D[id] : undefined
  const source = article
    ? device
      ? [device, changes.filter((c) => c.id === id)]
      : section === 'architectures'
        ? A[id]
        : section === 'formats'
          ? F[id]
          : T[id]
    : null
  if (article && !source) throw Error('缺少静态正文 ' + path)
  const refs = sourceIds(source)
  const name = pageName(path)
  const heading = device ? name + ' · ' + device.variant : name
  const title = heading + ' · MikuSilicon'
  const summary = entry?.summary || introductions[path]
  if (!heading || !summary) throw Error('缺少静态页面标题或简介 ' + path)
  const updated = entry?.updated || checked
  const indexable = path !== '/search' && path !== '/library'
  const trail = [{ label: '首页', path: '/' }]
  if (id && pages['/' + section]) trail.push({ label: pages['/' + section], path: '/' + section })
  if (path !== '/') trail.push({ label: heading, path })
  return { path, section, id, entry, article, heading, title, summary, updated, indexable, trail, refs }
}
export type StaticPage = ReturnType<typeof routeInfo>

export const htmlText = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const scriptData = (value: unknown) =>
  JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')

function structuredData(p: StaticPage, site: string) {
  const home = p.path === '/'
  const canonical = site ? site + p.path : undefined
  const siteData = {
    '@type': 'WebSite',
    name: 'MikuSilicon',
    inLanguage: 'zh-CN',
    url: site ? site + '/' : undefined,
  }
  const graph: object[] = []
  if (home) graph.push(siteData)
  const type =
    p.path === '/about'
      ? 'AboutPage'
      : p.path === '/search'
        ? 'SearchResultsPage'
        : !p.entry && p.indexable && !home
          ? 'CollectionPage'
          : 'WebPage'
  graph.push({
    '@type': type,
    name: p.heading,
    description: p.summary,
    inLanguage: 'zh-CN',
    dateModified: p.updated,
    url: canonical,
    isPartOf: home ? undefined : siteData,
    mainEntity: p.article
      ? {
          '@type': 'TechArticle',
          headline: p.heading,
          description: p.summary,
          articleSection: p.entry?.kind,
          dateModified: p.updated,
          inLanguage: 'zh-CN',
          mainEntityOfPage: canonical,
          citation: p.refs.map((id) => ({ '@type': 'CreativeWork', name: S[id].title, url: S[id].url })),
        }
      : undefined,
  })
  if (site && !home)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: p.trail.map(({ label, path }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: label,
        item: site + path,
      })),
    })
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function headTags(p: StaticPage, site: string) {
  const canonical = site + p.path
  const graph: Record<string, string> = {
    'og:type': p.article ? 'article' : 'website',
    'og:site_name': 'MikuSilicon',
    'og:locale': 'zh_CN',
    'og:title': p.title,
    'og:description': p.summary,
    ...(site
      ? {
          'og:url': canonical,
          'og:image': site + '/silicon.webp',
          'og:image:alt': 'MikuSilicon 原创芯片封装示意图',
        }
      : {}),
  }
  return [
    ...Object.entries(graph).map(
      ([property, value]) => '<meta property="' + property + '" content="' + htmlText(value) + '">',
    ),
    ...(site ? ['<link rel="canonical" href="' + htmlText(canonical) + '">'] : []),
    ...(!p.indexable ? ['<meta name="robots" content="noindex,follow">'] : []),
    '<script type="application/ld+json">' + scriptData(structuredData(p, site)) + '</script>',
  ].join('\n')
}
