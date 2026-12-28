import { decode, binary } from './codec'
import { scalars } from './specs'
import { generate } from './quantize'

export const maxBytes = 6 * 1024 * 1024
export const maxCount = 65536
export const maxDepth = 12
export type Tensor = { shape: number[]; data: number[] }
export type Activation = 'linear' | 'relu' | 'tanh'
export type Affine = { name: string; weight: Tensor; bias?: number[]; activation: Activation }
export type Sample = { input: Tensor; layers?: Affine[]; origin: 'demo' | 'user'; source: string }
export const activations = ['linear', 'relu', 'tanh'] as const
export const size = (shape: number[]) => shape.reduce((p, x) => p * x, 1)
export function record(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object' && !Array.isArray(x)
}
export function shapeOf(x: unknown): number[] {
  if (
    !Array.isArray(x) ||
    !x.length ||
    x.length > 4 ||
    x.some((d) => !Number.isSafeInteger(d) || d <= 0) ||
    size(x) > maxCount
  )
    throw new Error('形状需为 1 至 4 个正整数，总元素数最多 65,536。')
  return x
}
function numeric(x: unknown): number {
  if (
    typeof x !== 'number' ||
    !Number.isFinite(x) ||
    Math.abs(x) > Math.fround(1e20) ||
    (x !== 0 && Math.abs(x) < 1e-30)
  )
    throw new Error('仅接受有限数。非零值绝对值需在 1e−30 至 1e20 之间。')
  return Math.fround(x)
}
// JSON arrays must be rectangular. An explicit shape may reshape a flat payload.
export function parseTensor(x: unknown): Tensor {
  const flat: number[] = []
  function visit(value: unknown, depth: number): number[] {
    if (!Array.isArray(value)) {
      if (flat.length >= maxCount) throw new Error('单个张量最多 65,536 项，不会自动截断。')
      flat.push(numeric(value))
      return []
    }
    if (depth >= 4 || value.length === 0 || value.length > maxCount)
      throw new Error('张量不允许空维度、超过四维或超过 65,536 项。')
    const child = visit(value[0], depth + 1)
    for (let i = 1; i < value.length; i++) {
      const next = visit(value[i], depth + 1)
      if (child.join() !== next.join()) throw new Error('各行长度或张量维数不一致。')
    }
    return [value.length, ...child]
  }
  const inferred = visit(record(x) ? x.data : x, 0)
  const shape = shapeOf(record(x) && x.shape !== undefined ? x.shape : inferred)
  if (size(shape) !== flat.length || (inferred.length > 1 && shape.join() !== inferred.join()))
    throw new Error('元素数量或嵌套层级与 shape 不匹配。')
  return { shape, data: flat }
}
export function parseSample(x: unknown, source = 'JSON'): Sample {
  const input = parseTensor(record(x) && 'input' in x ? x.input : x)
  const sample: Sample = { input, origin: 'user', source }
  if (!record(x) || x.layers === undefined) return sample
  if (!Array.isArray(x.layers) || x.layers.length < 1 || x.layers.length > maxDepth)
    throw new Error('模型应包含 1 至 12 个顺序线性层。')
  let width = input.shape.at(-1)!
  const batch = input.data.length / width
  let params = 0,
    mac = 0
  sample.layers = x.layers.map((l, i) => {
    if (!record(l)) throw new Error('每层须包含 weight 矩阵。')
    const weight = parseTensor(l.weight)
    const [out, inner] = weight.shape
    if (weight.shape.length !== 2 || inner !== width)
      throw new Error('第 ' + (i + 1) + ' 层的权重应为 [输出维度, ' + width + ']。')
    const activation = l.activation ?? 'linear'
    if (!activations.includes(activation as Activation)) throw new Error('激活函数仅支持 linear、relu、tanh。')
    const bias = l.bias === undefined ? undefined : parseTensor(l.bias)
    if (bias && (bias.shape.length !== 1 || bias.data.length !== out))
      throw new Error('偏置长度必须等于输出维度。')
    if (batch * out > maxCount) throw new Error('单层输出超过 65,536 项。')
    params += out * width + (bias ? out : 0)
    mac += batch * out * width
    if (params > maxCount || mac > 4000000) throw new Error('总参数上限 65,536，单次前向上限 400 万次乘加。')
    width = out
    return {
      weight,
      bias: bias?.data,
      name: typeof l.name === 'string' && l.name.trim() ? l.name.trim().slice(0, 48) : 'L' + (i + 1),
      activation: activation as Activation,
    }
  })
  return sample
}
export function parseText(text: string): unknown {
  if (text.length > maxBytes) throw new Error('输入超过 6 MiB。')
  const value = text.trim()
  if (!value) throw new Error('请选择数据文件或粘贴张量。')
  if (value.startsWith('{') || value.startsWith('[')) {
    try {
      return JSON.parse(value)
    } catch {
      throw new Error('JSON 解析失败，请检查逗号、括号和非有限值。')
    }
  }
  const rows = value.split(/\r?\n/).map((line) =>
    line
      .trim()
      .split(/\s*[,，;；]\s*|\s+/)
      .map((token) => {
        if (
          !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(token) ||
          (Number(token) === 0 && /[1-9]/.test(token.split(/e/i)[0]))
        )
          throw new Error('请使用无表头的数值 CSV，检查空单元格或非数字内容。')
        return numeric(Number(token))
      }),
  )
  return rows
}
// NumPy .npy v1–3, C order only. Read primitive fields without evaluating
// Python literals. Objects, pickle streams and compressed archives are rejected.
export function parseNpy(buffer: ArrayBuffer): Sample {
  const bytes = new Uint8Array(buffer)
  if (bytes.length > maxBytes || bytes.length < 12 || String.fromCharCode(...bytes.slice(0, 6)) !== '\x93NUMPY')
    throw new Error('不是有效的 .npy 文件，或超过 6 MiB。')
  const view = new DataView(buffer),
    version = bytes[6]
  if (![1, 2, 3].includes(version) || bytes[7] !== 0) throw new Error('支持 .npy 1.0、2.0 和 3.0。')
  const offset = version === 1 ? 10 : 12
  const len = version === 1 ? view.getUint16(8, true) : view.getUint32(8, true)
  const start = offset + len
  if (len > 4096 || start >= bytes.length) throw new Error('NumPy 头部长度无效。')
  const header = new TextDecoder().decode(bytes.slice(offset, start))
  if (!/['"]fortran_order['"]\s*:\s*False/.test(header))
    throw new Error('仅接受 C 顺序数组，请先用 np.ascontiguousarray 转换。')
  const dtype = header.match(/['"]descr['"]\s*:\s*['"]([<>])f([248])['"]/)
  if (!dtype) throw new Error('仅接受 FP16 / FP32 / FP64 数值型 .npy，不读取对象或 pickle。')
  const match = header.match(/['"]shape['"]\s*:\s*\(([\d,\s]+)\)/)
  const shape = shapeOf(match?.[1].trim().replace(/,$/, '').split(',').map(Number))
  const n = size(shape),
    stride = Number(dtype[2]),
    little = dtype[1] === '<'
  if (start + n * stride !== bytes.length) throw new Error('NumPy 文件长度与声明形状不匹配。')
  const data = Array.from({ length: n }, (_, i) => {
    const p = start + i * stride
    return numeric(
      stride === 4
        ? view.getFloat32(p, little)
        : stride === 8
          ? view.getFloat64(p, little)
          : decode(scalars.fp16, binary(view.getUint16(p, little), 16)),
    )
  })
  return { input: { shape, data }, origin: 'user', source: 'NPY · FP' + stride * 8 }
}
export const fixture = {
  input: [
    [1, 0.125, -2, 0.75],
    [0.3, -1, 2.5, 1],
  ],
  layers: [
    {
      name: 'Projection',
      weight: [
        [0.21, 1, -0.36, 0.9],
        [1, -0.3, 0.1, 0.21],
        [0.2, 0.4, 0.6, -0.2],
      ],
      bias: [0.1, 0, -0.1],
      activation: 'relu',
    },
    {
      name: 'Readout',
      weight: [
        [0.9, -0.45, 0.7],
        [-0.5, 0.7, 0.23],
      ],
      activation: 'linear',
    },
  ],
}
export function demo(): Sample {
  return {
    input: { shape: [4, 64], data: generate('normal', 39, 7, 256) },
    origin: 'demo',
    source: '示例 · 种子 39',
  }
}
