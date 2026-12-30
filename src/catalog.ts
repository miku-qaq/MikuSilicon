import { buildTargets, compilerSources } from './data/compileTargets'
import { isOverview, isProduct, scopeLabels, scopeOf } from './scope'
import { compareTime, releaseTime } from './chronology'
import * as nv from './data/nvidia'
import * as v from './data/vendors'
import * as precision from './precision'
import { sources as tech, terms, checked as termsChecked } from './data/terms'
import type { Device, Arch, Source, Format, Level, Peak, Support } from './model'
export { terms }
export const checked = '2026-12-30'
export const devices: Device[] = [...nv.devices, ...v.devices],
  arches: Arch[] = [...nv.arches, ...v.arches],
  sources: Source[] = [...nv.sources, ...v.sources, ...precision.sources, ...tech, ...compilerSources],
  formats: Format[] = precision.formats
// Keep archive URLs resolvable, but do not count reference pages as physical products.
export const overviews = devices.filter(isOverview)
export const products = devices.filter(isProduct)
export const plans = devices.filter((d) => scopeOf(d) === 'plan')
export const comparable = devices.filter((d) => !isOverview(d))
export const generationOf = (d: Device) =>
  d.vendor === '海光' && isProduct(d)
    ? overviews.find((g) => g.generationOverview && g.arch === d.arch)
    : undefined
export const cardGeneration = (d: Device) =>
  (generationOf(d)?.name ?? '代际未确认') + (d.generationBasis === 'inferred' ? '（推定）' : '')
export const changes = [...nv.changes, ...v.changes]
export function index<T extends { id: string }>(a: T[]): Record<string, T> {
  return Object.assign(Object.create(null), Object.fromEntries(a.map((i) => [i.id, i])))
}
export const targets = buildTargets(products)
export const G = index(targets)
export const D = index(devices),
  A = index(arches),
  F = index(formats),
  S = index(sources),
  T = index(terms)
export const canCompare = (id: string) => !!D[id] && !isOverview(D[id])
export const unique = <T>(a: T[]) => [...new Set(a)]
// The interactive source drawer and the static references must cover the same nested evidence.
export function sourceIds(item: unknown): string[] {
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
    if (!S[id]) throw Error('缺少资料 ' + id)
    return id
  })
}

export const vendors = unique(devices.map((d) => d.vendor)),
  families = unique(formats.map((f) => f.family))
export const tools = [
  ['roofline', 'Roofline 分析', '根据峰值与带宽定位计算瓶颈'],
  ['memory', '显存估算', '拆解训练状态、分片与激活开销'],
  ['storage', '存储开销', '比较打包、块级缩放因子和对齐开销'],
  ['communication', '通信开销', '集合通信、链路共享与重叠'],
  ['planner', '并行训练', 'TP、PP、CP、EP 与 MoE 预算'],
]
export const levels: Record<Level, string> = {
  matrix: '原生矩阵',
  native: '非矩阵',
  conditional: '有条件',
  convert: '转换',
  store: '仅存储',
  emulate: '模拟',
  no: '不支持',
  unknown: '待核实',
}
export const fmt = (id: string) => F[id]?.name || id.toUpperCase()
export const unit = (p: Peak) => (p.format.includes('int') ? 'TOPS' : 'TFLOP/s')
export const peakLabel = (p: Peak) =>
  [
    fmt(p.format),
    p.matrix ? '矩阵' : '通用',
    p.sparse ? '稀疏' : '稠密',
    p.acc && p.acc + ' 累加',
    p.output && p.output + ' 输出',
  ]
    .filter(Boolean)
    .join(' · ')
export const available = (s: Support) => s.level !== 'unknown' && s.level !== 'no'
export function supports(d: Device, id: string) {
  return d.support
    .filter((s) => s.format === id)
    .sort((a, b) => Object.keys(levels).indexOf(a.level) - Object.keys(levels).indexOf(b.level))
}
export const titleOf = (d: Device) => [d.vendor, d.name].join(' ')
export const variantOf = (d: Device) => [d.name, d.variant].join(' · ')
export const variants = (d: Device) => devices.filter((x) => x.vendor === d.vendor && x.name === d.name)
export const normalized = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s.,_+·/\-()®™®]/g, '')
export const textOf = (x: unknown): string =>
  typeof x === 'object' && x
    ? Object.entries(x)
        .filter(([k]) => !['refs', 'evidence'].includes(k))
        .map(([, v]) => textOf(v))
        .join(' ')
    : String(x ?? '')
export interface Entry {
  kind: string
  name: string
  href: string
  desc: string
  summary: string
  key: string
  body: string
  updated: string
}
function entry(
  kind: string,
  name: string,
  href: string,
  desc: string,
  summary: string,
  obj: unknown,
  aliases: string[] = [],
  updated = termsChecked,
): Entry {
  return {
    kind,
    name,
    href,
    desc,
    summary,
    key: normalized([name, ...aliases, desc].join('|')),
    body: normalized(textOf(obj)),
    updated,
  }
}
export const entries: Entry[] = [
  ...devices.map((d) =>
    entry(
      isOverview(d) || scopeOf(d) === 'plan' ? scopeLabels[scopeOf(d)] : '硬件',
      titleOf(d),
      '/hardware/' + d.id,
      [d.variant, d.family, d.date?.slice(0, 4) ?? releaseTime(d)?.label].filter(Boolean).join(' · '),
      d.summary,
      d,
      [d.name, d.id, d.chip || '', A[d.arch]?.name, ...(d.aliases || [])],
      d.updated,
    ),
  ),
  ...targets.map((t) =>
    entry(
      '编译目标',
      t.id,
      '/targets/' + t.id,
      t.vendor + ' · ' + (t.names.join(' / ') || '编译器特性'),
      t.summary,
      t,
      t.names,
      t.updated,
    ),
  ),
  ...arches.map((a) =>
    entry(
      '架构',
      a.name,
      '/architectures/' + a.id,
      [a.vendor, a.date].filter(Boolean).join(' · '),
      a.summary,
      a,
      [a.id, ...(a.aliases || [])],
    ),
  ),
  ...formats.map((f) =>
    entry('数值格式', f.name, '/formats/' + f.id, f.family, f.summary, f, f.aliases, f.updated),
  ),
  ...terms.map((t) => entry('技术词条', t.name, '/wiki/' + t.id, t.kind, t.summary, t)),
  entry(
    '科研工具',
    '实测数据库',
    '/benchmarks',
    'MLPerf Inference · Metal GEMM',
    '筛选整机推理实测，核查设备数量、软件和原始记录。查看 Apple M5 的 FP32 矩阵乘法样本。',
    ['Apple M5', 'Llama 2', 'Mixtral', '矩阵乘法', '系统吞吐量'],
    ['MLCommons', '实测', '基准测试', 'MLPerf', 'benchmarks'],
  ),
  ...tools.map(([id, n, s]) => entry('科研工具', n, '/tools/' + id, s, s, [id, s])),
]
export function search(q: string, all = false) {
  const k = normalized(q)
  const parts = q.split(/\s+/).map(normalized).filter(Boolean)
  const score = (e: Entry) => {
    if (e.kind === '编译目标' && normalized(e.name) === k) return -1
    if (normalized(e.name) === k || e.key.split('|').includes(k)) return 0
    if (e.key.includes(k)) return 1
    if (parts.every((p) => e.key.includes(p))) return 2
    let j = 0
    for (const c of e.key) if (c === k[j]) j++
    if (k.length >= 3 && j === k.length) return 3
    return parts.every((p) => e.body.includes(p)) ? 4 : 9
  }
  const scored = entries
    .map((e) => ({ e, s: score(e) }))
    .filter((r) => r.s < 9)
    .sort((a, b) => a.s - b.s)
  const counters = new Map<string, number>()
  return scored
    .filter(({ e, s }) => {
      const n = counters.get(e.kind) || 0
      counters.set(e.kind, n + 1)
      return all || n < (s === 4 ? 2 : 6)
    })
    .map((x) => x.e)
}
export function matches(d: Device, ids: string[], all: boolean, level: string) {
  if (!ids.length) return !level || d.support.some((s) => s.level === level)
  const hit = (id: string) => supports(d, id).some((s) => (level ? s.level === level : available(s)))
  return all ? ids.every(hit) : ids.some(hit)
}
export const datesort = (x: { date?: string }, y: { date?: string }) => compareTime(x.date, y.date, true)
export const pages: Record<string, string> = {
  '/': 'AI 硬件百科',
  '/hardware': '硬件数据库',
  '/architectures': '架构图谱',
  '/targets': '编译目标',
  '/formats': '数值格式',
  '/matrix': '精度支持矩阵',
  '/compare': '硬件对比',
  '/tools': '科研工具',
  '/library': '收藏与最近浏览',
  '/wiki': '技术百科',
  '/about': '资料与更新',
  '/search': '检索结果',
}
