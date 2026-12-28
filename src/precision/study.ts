import { cast } from './codec'
import { quantize, type Recipe, type Granularity } from './quantize'
import { scalars, schemes } from './specs'
import { activations, maxDepth, parseSample, record, type Activation, type Sample } from './tensorInput'

export const version = '1.3.0'
export const schema = 'MikuSilicon.precision-study/1'
export const views = { tensor: '真实张量', propagation: '误差传播', sensitivity: '逐层敏感性' }
export type View = keyof typeof views
export const ids = Object.keys({ ...schemes, ...scalars }).filter((id) => scalars[id]?.shape !== 'unsigned')
export const grains: Record<Granularity, string> = {
  none: '独立',
  tensor: '逐张量',
  channel: '逐通道',
  token: '逐行',
  block: '逐块 · 16',
}
export type Settings = {
  format: string
  element: string
  granularity: Granularity
  te: boolean
  depth: number
  gain: number
  activation: Activation
  injection: number
  protect: number[]
}
export function defaults(id: string): Settings {
  const format = ids.includes(id) ? id : 'nvfp4'
  return {
    format,
    element: schemes[format]?.elements[0] ?? format,
    granularity: 'none',
    te: false,
    depth: 6,
    gain: 1.1,
    activation: 'linear',
    injection: 1,
    protect: [],
  }
}
export const depth = (s: Sample, c: Settings) => s.layers?.length ?? c.depth
export function settings(value: unknown, sample: Sample): Settings {
  if (!record(value)) throw new Error('缺少实验配置。')
  const { format, element, granularity, te, depth: d, gain, activation, injection, protect } = value
  if (
    typeof format !== 'string' ||
    !ids.includes(format) ||
    typeof element !== 'string' ||
    !(schemes[format]?.elements ?? [format]).includes(element) ||
    typeof granularity !== 'string' ||
    !Object.hasOwn(grains, granularity) ||
    typeof te !== 'boolean' ||
    (te && (format !== 'mxfp8' || element !== 'e4m3fn')) ||
    typeof d !== 'number' ||
    !Number.isInteger(d) ||
    d < 1 ||
    d > maxDepth ||
    typeof gain !== 'number' ||
    !(gain >= 0.25 && gain <= 2) ||
    !activations.includes(activation as Activation)
  )
    throw new Error('配置中的格式、缩放或层参数无效。')
  const n = sample.layers?.length ?? d
  const isLayer = (x: unknown) => typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= n
  if (!isLayer(injection) || !Array.isArray(protect) || protect.length > n || !protect.every(isLayer))
    throw new Error('层编号超出可用范围。')
  return {
    format,
    element,
    granularity: granularity as Granularity,
    te,
    depth: d,
    gain,
    activation: activation as Activation,
    injection: injection as number,
    protect: [...new Set<number>(protect)],
  }
}
export function recipe(c: Settings): Recipe {
  return {
    id: c.format,
    element: c.element,
    granularity: schemes[c.format] ? 'block' : c.granularity,
    te: c.te,
  }
}
export interface Metrics {
  rmse: number
  mae: number
  max: number
  relative: number | null
  cosine: number | null
  zeroed: number
}
export function metrics(reference: number[], candidate: number[]): Metrics {
  if (reference.length !== candidate.length || !reference.length) throw new Error('比较张量形状不一致。')
  let norm = 0,
    other = 0,
    dot = 0,
    square = 0,
    sum = 0,
    max = 0,
    zeroed = 0
  for (let i = 0; i < reference.length; i++) {
    const x = reference[i],
      y = candidate[i],
      e = Math.abs(x - y)
    if (!Number.isFinite(e)) throw new Error('运算中出现非有限值，请降低增益、输入幅度或换用更宽的编码。')
    norm += x * x
    other += y * y
    dot += x * y
    square += e * e
    sum += e
    max = Math.max(max, e)
    if (x !== 0 && y === 0) zeroed++
  }
  return {
    rmse: Math.sqrt(square / reference.length),
    mae: sum / reference.length,
    max,
    zeroed,
    relative: norm ? Math.sqrt(square / norm) : null,
    cosine: norm && other ? Math.max(-1, Math.min(1, dot / Math.sqrt(norm * other))) : null,
  }
}
export interface Stage {
  layer: number
  local: Metrics
  chain: Metrics
  single: Metrics
  mixed: Metrics
  final: Metrics
}
export interface Analysis {
  input: Metrics
  values: number[]
  scales: number[]
  codes: string[]
  groups: number
  block: number
  stages: Stage[]
}
export type Job = { sample: Sample; config: Settings; network: boolean }
function mapScalar(values: number[], id: string) {
  return values.map((x) => Math.fround(cast(id, x)))
}
function forward(s: Sample, c: Settings, j: number, data: number[]): number[] {
  const layer = s.layers?.[j]
  const op = layer?.activation ?? c.activation
  function activate(x: number) {
    const y = Math.fround(op === 'relu' ? Math.max(0, x) : op === 'tanh' ? Math.tanh(x) : x)
    if (!Number.isFinite(y) || Math.abs(y) > 1e30)
      throw new Error('第 ' + (j + 1) + ' 层的输出超出模拟范围，请缩小输入或增益。')
    return y
  }
  if (!layer) {
    // Fixed sparse mixing example. No learned parameters, and no mixing across rows.
    const width = s.input.shape.at(-1)!
    return data.map((x, i) => {
      const row = i - (i % width),
        neighbor = row + (((i % width) + 1 + (j % 3)) % width)
      return activate(c.gain * (0.8 * x + 0.2 * data[neighbor]))
    })
  }
  const [out, inner] = layer.weight.shape
  const result: number[] = Array((data.length / inner) * out)
  for (let i = 0; i < data.length / inner; i++) {
    for (let k = 0; k < out; k++) {
      let sum = layer.bias?.[k] ?? 0
      for (let z = 0; z < inner; z++) sum += data[i * inner + z] * layer.weight.data[k * inner + z]
      result[i * out + k] = activate(sum)
    }
  }
  return result
}
export function run(job: Job): Analysis {
  const { sample: s } = job,
    c = settings(job.config, s)
  const width = s.input.shape.at(-1)!,
    r = recipe(c)
  const first = quantize(s.input.data, r, width)
  const values = first.rows.map((p) => Math.fround(p.restored))
  const result: Analysis = {
    input: metrics(s.input.data, values),
    values,
    scales: first.rows.map((p) => p.scale),
    codes: first.rows.map((p) => p.code),
    groups: first.groups,
    block: first.block,
    stages: [],
  }
  if (!job.network) return result
  const n = depth(s, c)
  const quant = (x: number[], j: number) => {
    if (!schemes[c.format] && c.granularity === 'none') return mapScalar(x, c.format)
    return quantize(x, r, s.layers?.[j].weight.shape[0] ?? width).rows.map((p) => Math.fround(p.restored))
  }
  let ref = s.input.data,
    chain = ref,
    selected = ref,
    mixed = ref
  const isolated: number[][] = []
  for (let j = 0; j < n; j++) {
    const step = (x: number[]) => forward(s, c, j, x)
    ref = step(ref)
    const once = quant(ref, j)
    chain = j === 0 ? once : quant(step(chain), j)
    selected = j + 1 === c.injection ? once : j + 1 < c.injection ? ref : step(selected)
    const mixedRaw = step(mixed)
    mixed = c.protect.includes(j + 1) ? mixedRaw : quant(mixedRaw, j)
    // Each isolated run injects error after one particular layer, then uses
    // the remaining reference operators. All comparisons use the same FP32 path.
    for (let k = 0; k < j; k++) isolated[k] = step(isolated[k])
    isolated.push(once)
    const local = metrics(ref, once)
    result.stages.push({
      layer: j + 1,
      local,
      chain: metrics(ref, chain),
      single: metrics(ref, selected),
      mixed: metrics(ref, mixed),
      final: local,
    })
  }
  for (let k = 0; k < n; k++) result.stages[k].final = metrics(ref, isolated[k])
  return result
}
export function saveStudy(
  sample: Sample,
  config: Settings,
  view: View,
  result: Analysis,
  includeInput: boolean,
) {
  const envelope = {
    schema,
    version,
    kind: includeInput ? 'snapshot' : 'results',
    view,
    source: sample.origin,
    shape: sample.input.shape,
    method: {
      network: view === 'tensor' ? 'none' : sample.layers ? 'affine-sequence' : 'fixed-mixer',
      layerCount: result.stages.length,
      quantization: view === 'tensor' ? 'input' : 'post-activation',
      input: 'float32',
      accumulation: 'binary64',
      layerOutput: 'float32',
      relative: 'norm(error)/norm(reference)',
      scope: 'simulation',
    },
    config: settings(config, sample),
    recipe: recipe(config),
    results: { input: result.input, groups: result.groups, block: result.block, stages: result.stages },
    sample: includeInput ? sample : undefined,
  }
  return JSON.stringify(envelope)
}
export function restoreStudy(x: unknown) {
  if (
    !record(x) ||
    x.schema !== schema ||
    x.version !== version ||
    x.kind !== 'snapshot' ||
    typeof x.view !== 'string' ||
    !Object.hasOwn(views, x.view)
  )
    throw new Error('请输入本版完整快照。仅含统计量的结果文件不含输入，无法复算。')
  if (!record(x.sample)) throw new Error('快照缺少张量。')
  const sample = parseSample(x.sample, '快照')
  if (x.sample.origin === 'demo') sample.origin = 'demo'
  return { sample, config: settings(x.config, sample), view: x.view as View }
}
