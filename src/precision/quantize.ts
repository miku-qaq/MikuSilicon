import { cast, decode, encode, floorLog2 } from './codec'
import { scalars, schemes } from './specs'

export const cols = 64
export type Distribution = 'normal' | 'uniform' | 'ramp' | 'channels' | 'manual'
export type Granularity = 'none' | 'block' | 'channel' | 'token' | 'tensor'
export interface Recipe {
  id: string
  element?: string
  granularity?: Granularity
  // Active only when enabled. Non-optional constraints live in specs.ts.
  experiment?: { width: number; rule: 'default' | 'amax' | 'ceil' | 'floor' }
  te?: boolean
}
export type Point = {
  original: number
  normalized: number
  code: string
  element: number
  scale: number
  local: number
  micro8?: number
  micro4?: number
  restored: number
  error: number
  group: number
}
export type Quantized = {
  recipe: Recipe
  payload: string
  scheme: 'mx' | 'nv' | 'hi' | 'scalar'
  granularity: Granularity
  block: number
  global: number
  rows: Point[]
  mae: number
  rmse: number
  max: number
  zeroed: number
  groups: number
}
export function generate(kind: Exclude<Distribution, 'manual'>, seed: number, outlier: number, size = 128) {
  let state = seed | 0
  if (!state) state = 1
  function uniform() {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return ((state >>> 0) + 0.5) / 4294967296
  }
  const samples = Array.from({ length: size }, (_, i) => {
    if (kind === 'ramp') return Math.fround((2 * i) / Math.max(1, size - 1) - 1)
    if (kind === 'uniform') return Math.fround(2 * uniform() - 1)
    const gaussian = Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())
    return Math.fround(kind === 'channels' ? gaussian * 2 ** (Math.floor((i % cols) / 8) - 4) : gaussian)
  })
  // Consume the same random sequence regardless of whether the outlier is enabled.
  if (size && outlier) samples[Math.min(size - 1, 13)] = Math.fround(outlier)
  return samples
}
export function custom(str: string): number[] {
  const list = str.trim().split(/[\s,，;；]+/)
  if (
    !str.trim() ||
    list.length > 128 ||
    list.some(
      (x) =>
        !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(x) ||
        !Number.isFinite(Number(x)) ||
        Math.abs(Number(x)) > 1e30 ||
        (/[1-9]/.test(x.split(/e/i)[0]) && Math.abs(Number(x)) < 1e-30),
    )
  )
    throw new Error('请输入 1 至 128 个十进制数，以空格、逗号或换行分隔。非零幅值范围为 1e−30 至 1e30。')
  return list.map((x) => Math.fround(Number(x)))
}
export function mxScale(peak: number, max: number, ceil = false) {
  if (peak === 0) return 1
  const target = peak / max
  const pow = ceil
    ? floorLog2(target) + Number(2 ** floorLog2(target) < target)
    : floorLog2(peak) - floorLog2(max)
  return 2 ** Math.max(-127, Math.min(127, pow))
}
const amax = (list: number[]) => list.reduce((a, x) => Math.max(a, Math.abs(x)), 0)
const bf = (x: number) => cast('bf16', x)
export function quantize(input: number[], recipe: Recipe, rowWidth = cols): Quantized {
  if (!Number.isSafeInteger(rowWidth) || rowWidth < 1) throw new Error('最后一维长度必须为正整数。')
  if (!input.length || input.some((x) => !Number.isFinite(x) || Math.abs(x) > 1e30))
    throw new Error('仅支持有限输入，幅值不超过 1e30。')
  const id = recipe.id,
    def = schemes[id]
  const scheme = id === 'hifloat4' ? 'hi' : id === 'nvfp4' ? 'nv' : def ? 'mx' : 'scalar'
  const payload = def?.elements.includes(recipe.element ?? '') ? recipe.element! : (def?.elements[0] ?? id)
  const spec = scalars[payload]
  if (!spec || spec.shape === 'unsigned') throw new Error('请选择元素编码或分块方案。')
  const granularity = def ? 'block' : (recipe.granularity ?? 'none')
  const experiment = recipe.experiment
  const block =
    granularity === 'block'
      ? scheme === 'hi'
        ? 64
        : (experiment?.width ?? def?.block ?? 16)
      : granularity === 'token'
        ? rowWidth
        : granularity === 'tensor'
          ? input.length
          : 1
  if (!Number.isInteger(block) || block <= 0 || (granularity === 'block' && cols % block !== 0))
    throw new Error('分块长度必须整除 64。')
  const rows: Point[] = Array(input.length)
  const data = input.map((x) => (scheme === 'hi' ? bf(Math.fround(x)) : Math.fround(x)))
  const groups = new Map<number, number[]>()
  for (let i = 0; i < data.length; i++) {
    // A block never crosses the last dimension. The incomplete tail of each row
    // has implicit zero padding, which does not change its absolute maximum.
    const group =
      granularity === 'channel'
        ? i % rowWidth
        : granularity === 'block'
          ? Math.floor(i / rowWidth) * Math.ceil(rowWidth / block) + Math.floor((i % rowWidth) / block)
          : Math.floor(i / block)
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group)!.push(i)
  }
  const tensorPeak = amax(data)
  const global = scheme === 'nv' && tensorPeak ? Math.fround(tensorPeak / (448 * 6)) || 2 ** -149 : 1
  const max = id === 'mxint8' ? 127 / 64 : spec.max
  const factor = id === 'mxint8' ? 1 / 64 : 1
  for (const [group, indices] of groups) {
    const values = indices.map((i) => data[i])
    const peak = amax(values)
    const rule = experiment?.rule
    let local = 1
    if (scheme === 'hi') {
      // Luo et al., arXiv:2602.11287v2, Algorithm 1. BF16 intermediates, ties to even.
      local = cast('e6m2', bf(peak * bf(1 / 7)))
    } else if (granularity !== 'none') {
      if (rule === 'amax') local = peak ? peak / (global * max) : 1
      else if (rule === 'floor' || rule === 'ceil') local = mxScale(peak / global, max, rule === 'ceil')
      else if (scheme === 'nv') local = cast('e4m3fn', Math.fround(peak / (6 * global)))
      else if (scheme === 'mx') local = mxScale(peak, max, recipe.te === true && payload === 'e4m3fn')
      else local = peak ? peak / max : 1
    }
    const reciprocal = scheme === 'hi' ? bf(1 / local) : 1
    for (let j = 0; j < values.length; j++) {
      const i = indices[j]
      const x = values[j]
      let micro8: number | undefined, micro4: number | undefined
      if (scheme === 'hi') {
        const i8 = j - (j % 8),
          i4 = j - (j % 4)
        micro8 = Number(bf(amax(values.slice(i8, i8 + 8)) * reciprocal) >= 4)
        micro4 = Number(bf((amax(values.slice(i4, i4 + 4)) * reciprocal) / 2 ** micro8) >= 2)
      }
      const micro = 2 ** ((micro8 ?? 0) + (micro4 ?? 0))
      const scale = global * local * micro * factor
      const normalized = scheme === 'hi' ? bf((x * reciprocal) / micro) : scale ? x / scale : 0
      const code = encode(spec, id === 'mxint8' ? Math.max(-127, Math.min(127, normalized)) : normalized)
      const element = decode(spec, code)
      const restored = element * scale
      rows[i] = {
        original: input[i],
        normalized,
        code,
        element,
        scale,
        local,
        micro8,
        micro4,
        restored,
        error: restored - input[i],
        group,
      }
    }
  }
  const mae = rows.reduce((a, r) => a + Math.abs(r.error), 0) / rows.length
  const rmse = Math.sqrt(rows.reduce((a, r) => a + r.error ** 2, 0) / rows.length)
  const zeroed = rows.filter((r) => r.original !== 0 && r.restored === 0).length
  const maxError = rows.reduce((a, r) => Math.max(a, Math.abs(r.error)), 0)
  return {
    recipe,
    payload,
    scheme,
    granularity,
    block,
    global,
    rows,
    mae,
    rmse,
    zeroed,
    max: maxError,
    groups: groups.size,
  }
}
