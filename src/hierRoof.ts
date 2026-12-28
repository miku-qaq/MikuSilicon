import { zlibSync, unzlibSync } from 'fflate'

export const tiers = ['dram', 'l2', 'l1'] as const
export type Tier = (typeof tiers)[number]
export type TierMap<T> = Record<Tier, T>
export const titles: TierMap<string> = { dram: '显存', l2: 'L2', l1: 'L1' }
export interface Counter {
  name: string
  environment: string
  flops: number
  timeUs: number
  dramRead?: number
  dramWrite?: number
  l2Read?: number
  l2Write?: number
  l1Read?: number
  l1Write?: number
  kind: 'example' | 'measurement'
}
export type Context = { device: string; metric: string }
export type Bundle = Context & { version: 1; operators: Counter[] }
export type Limit = { bound: number; limiting: string; complete: boolean }
export type Point = Counter &
  Limit & { throughput: number; intensities: TierMap<number | null>; bytes: TierMap<number | null> }
export const traffic = ['dramRead', 'dramWrite', 'l2Read', 'l2Write', 'l1Read', 'l1Write'] as const
const positive = (x: unknown): x is number =>
  typeof x === 'number' && Number.isFinite(x) && x >= 1e-12 && x <= 1e24
function limits(peak: number, bw: TierMap<number>, ai: TierMap<number | null>): Limit {
  if (!positive(peak) || tiers.some((t) => !positive(bw[t])))
    throw new Error('请填写合法的正数峰值和各层带宽。')
  let bound = peak,
    limiting = '计算'
  let complete = true
  for (const t of tiers) {
    const i = ai[t]
    if (i === null) {
      complete = false
      continue
    }
    if (i === Infinity) continue // Measured zero traffic at this level.
    if (i !== 0 && !positive(i)) throw new Error(titles[t] + ' 强度须为 0 或 10⁻¹² 到 10²⁴ 之间的正数。')
    const ceiling = (bw[t] * i) / 1000
    if (ceiling < bound) {
      bound = ceiling
      limiting = titles[t]
    } else if (ceiling === bound) limiting += ' / ' + titles[t]
  }
  return { bound, limiting, complete }
}
export function estimate(peak: number, bw: TierMap<number>, ai: TierMap<number>) {
  if (tiers.some((t) => !Number.isFinite(ai[t]))) throw new Error('请输入所有层级的算术强度。')
  return limits(peak, bw, ai)
}
function counter(raw: unknown): Counter {
  if (!raw || typeof raw !== 'object') throw new Error('算子格式无效。')
  const x = raw as Record<string, unknown>
  if (!positive(x.flops) || !positive(x.timeUs)) throw new Error('算子 FLOP 数和耗时必须为正数。')
  if (
    typeof x.name !== 'string' ||
    !x.name.trim() ||
    x.name.length > 64 ||
    typeof x.environment !== 'string' ||
    !x.environment.trim() ||
    x.environment.length > 200
  )
    throw new Error('请填写算子名和复现环境，长度上限分别为 64、200 字符。')
  if (x.kind !== 'measurement' && x.kind !== 'example')
    throw new Error('每个算子须声明 kind 为 measurement 或 example。')
  const r: Counter = {
    name: x.name.trim(),
    environment: x.environment.trim(),
    kind: x.kind,
    flops: x.flops,
    timeUs: x.timeUs,
  }
  for (const field of traffic) {
    const v = x[field]
    if (v === undefined || v === null) continue
    if (v !== 0 && !positive(v)) throw new Error(field + ' 必须是非负的字节数。')
    r[field] = v
  }
  let nonzero = false
  for (const tier of tiers) {
    const a = r[`${tier}Read`],
      b = r[`${tier}Write`]
    if ((a === undefined) !== (b === undefined))
      throw new Error(titles[tier] + ' 读写量请同时填写，若无该层计数则都留空。')
    const total = (a ?? 0) + (b ?? 0)
    if (total > 0) {
      nonzero = true
      if (!positive(r.flops / total))
        throw new Error(titles[tier] + ' 的算术强度超出 10⁻¹² 至 10²⁴ 的可用范围。')
    }
  }
  if (!nonzero) throw new Error('至少一层需要非零读写流量。')
  return r
}
export function point(raw: unknown, peak: number, bw: TierMap<number>): Point {
  const p = counter(raw)
  const bytes: TierMap<number | null> = { dram: null, l2: null, l1: null }
  const intensities = { ...bytes }
  for (const t of tiers) {
    const read = p[`${t}Read`],
      write = p[`${t}Write`]
    if (read === undefined || write === undefined) continue
    const total = read + write
    bytes[t] = total
    intensities[t] = total ? p.flops / total : Infinity
  }
  return { ...p, bytes, intensities, throughput: p.flops / p.timeUs / 1e6, ...limits(peak, bw, intensities) }
}
export function loadBundle(text: string, scope: Context): Bundle {
  if (text.length > 12000) throw new Error('算子 JSON 过长，请缩短名称或拆分记录。')
  let input: Partial<Bundle>
  try {
    input = JSON.parse(text)
  } catch {
    throw new Error('算子 JSON 解析失败。')
  }
  if (
    !input ||
    input.version !== 1 ||
    !Array.isArray(input.operators) ||
    input.operators.length > 12 ||
    !input.operators.length
  )
    throw new Error('仅接受 version 1 的 JSON，含 1–12 个算子。')
  if (input.device !== scope.device || input.metric !== scope.metric)
    throw new Error('算子的硬件变体或算力口径与当前页面不匹配，已隔离这些点。')
  return {
    ...scope,
    version: 1,
    operators: input.operators.map((item) => {
      if (item && typeof item === 'object') {
        if (
          ('device' in item && item.device !== scope.device) ||
          ('metric' in item && item.metric !== scope.metric)
        )
          throw new Error('单条算子记录的设备或口径与模板不匹配。')
      }
      return counter(item)
    }),
  }
}

// URL snapshots only. The downloadable operator file remains plain JSON.
export function packPoints(bundle: Bundle) {
  const bytes = new TextEncoder().encode(JSON.stringify(bundle))
  if (bytes.length > 32768) throw new Error('算子记录过长，请拆分数据。')
  const encoded = btoa(String.fromCharCode(...zlibSync(bytes, { level: 6 })))
  return 'z1.' + encoded.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
export function loadPoints(stored: string, scope: Context) {
  if (!stored.startsWith('z1.')) return loadBundle(stored, scope)
  let json: string
  try {
    if (stored.length > 45000) throw new Error()
    const binary = atob(stored.slice(3).replaceAll('-', '+').replaceAll('_', '/'))
    // Read at most one byte beyond the file limit to detect truncation.
    const bytes = unzlibSync(
      Uint8Array.from(binary, (c) => c.charCodeAt(0)),
      { out: new Uint8Array(32769) },
    )
    if (bytes.length > 32768) throw new Error()
    json = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    throw new Error('算子快照无法解压，链接可能已截断。')
  }
  return loadBundle(json, scope)
}
export function example(scope: Context): Bundle {
  return {
    ...scope,
    version: 1,
    operators: [
      {
        name: '演示算子',
        environment: '手算示例，非实测',
        kind: 'example',
        flops: 1e9,
        timeUs: 100,
        dramRead: 8e6,
        dramWrite: 2e6,
        l2Read: 4e7,
        l2Write: 1e7,
        l1Read: 8e7,
        l1Write: 2e7,
      },
    ],
  }
}
