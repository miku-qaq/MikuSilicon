import type { Format } from './model'

export const GiB = 2 ** 30
function requireNumbers(numbers: number[], integer = true) {
  if (!numbers.every((n) => n > 0 && n < Number.MAX_SAFE_INTEGER && (!integer || Number.isSafeInteger(n))))
    throw new RangeError(integer ? '请输入有效的正整数，或减小规模' : '请输入有效的正数')
}
export function roofline(peak: number, bw: number, intensity: number) {
  requireNumbers([peak, bw], false)
  if (!Number.isFinite(intensity) || intensity < 0) throw new RangeError('算术强度应为非负数')
  const ridge = (peak * 1000) / bw
  return {
    ridge,
    bound: Math.min(peak, (bw * intensity) / 1000),
    regime: intensity < ridge ? '访存受限' : intensity > ridge ? '计算受限' : '转折点',
  }
}
export type Packing = Pick<Format, 'bits' | 'block' | 'scaleBits' | 'globalBits'>
export function packed(
  shape: number[],
  f: Packing,
  axis = shape.length - 1,
  align = 1,
  block = f.block || 1,
) {
  if (!shape.length || !shape[axis] || !f.bits) throw new RangeError('需要有效形状、分块方向与位宽')
  const width = shape[axis],
    rows = shape.reduce((a, b, i) => (i === axis ? a : a * b), 1)
  const n = rows * width
  requireNumbers([...shape, n, align, block])
  const perRow = Math.ceil(width / block)
  const rowBytes = Math.ceil((perRow * block * f.bits) / 8 / align) * align
  const data = Math.ceil((n * f.bits) / 8),
    padded = rowBytes * rows
  const blocks = rows * perRow
  const scales = Math.ceil((blocks * (f.scaleBits || 0)) / 8)
  const global = Math.ceil((f.globalBits || 0) / 8)
  const total = padded + scales + global
  requireNumbers([total * 8])
  return {
    n,
    blocks,
    rows,
    rowBytes,
    data,
    padding: padded - data,
    scales,
    global,
    total,
    effective: (total * 8) / n,
  }
}
export interface MemoryConfig {
  params: number
  weights: Packing
  gradBits: number
  master: boolean
  optimizer: number
  dp: number
  zero: number
  micro: number
  seq: number
  layers: number
  hidden: number
  heads: number
  recompute: 'none' | 'selective' | 'full'
}
export function memory(c: MemoryConfig) {
  const {
    params,
    weights,
    gradBits,
    master,
    optimizer,
    dp,
    zero,
    micro,
    seq,
    layers,
    hidden,
    heads,
    recompute,
  } = c
  requireNumbers([params, gradBits, dp])
  if (![0, 1, 2, 3].includes(zero) || ![0, 4, 8].includes(optimizer))
    throw new RangeError('请选择有效的优化器与分片策略')
  const shard = (stage: number) => (zero >= stage ? dp : 1)
  const p = packed([params], weights)
  const states = {
    weights: p.data / shard(3),
    metadata: (p.scales + p.global + p.padding) / shard(3),
    gradients: (params * gradBits) / 8 / shard(2),
    master: master ? (params * 4) / shard(1) : 0,
    optimizer: (params * optimizer) / shard(1),
  }
  const subtotal = Object.values(states).reduce((a, b) => a + b, 0)
  const inputs = [micro, seq, layers, hidden, ...(recompute === 'none' ? [heads] : [])]
  const activation = inputs.every((n) => Number.isSafeInteger(n) && n > 0)
    ? micro *
      seq *
      layers *
      (recompute === 'full' ? 2 * hidden : 34 * hidden + (recompute === 'none' ? 5 * heads * seq : 0))
    : null
  const total = subtotal + (activation ?? 0)
  requireNumbers([total], false)
  return { ...states, activation, total, subtotal }
}

export type Op = 'All-Reduce' | 'All-Gather' | 'Reduce-Scatter' | 'All-to-All'
export interface CommConfig {
  op: Op
  n: number
  bytes: number
  bw: number
  latency: number
  local: number
  remoteBW: number
  remoteLatency: number
  algo: 'ring' | 'recursive'
}
// bytes is the full (gathered) buffer per rank, rounded up to a multiple of n
export function communication(c: CommConfig) {
  const { op, n, bytes, bw, latency, local, algo, remoteBW, remoteLatency } = c
  requireNumbers([n, bytes, local])
  requireNumbers([bw, ...(local < n ? [remoteBW] : [])], false)
  if (n < 2 || local > n || n % local) throw new RangeError('总卡数至少为 2，且须为每机卡数的整数倍')
  if (![latency, ...(local < n ? [remoteLatency] : [])].every((v) => Number.isFinite(v) && v >= 0))
    throw new RangeError('延迟须为非负数')
  const tree = algo === 'recursive'
  if (tree && (!Number.isInteger(Math.log2(n)) || op === 'All-to-All'))
    throw new RangeError('递归减半 / 倍增要求 2 的幂次卡数，且不用于 All-to-All')
  const chunk = Math.ceil(bytes / n),
    size = n * chunk
  const factor = op === 'All-Reduce' ? 2 : 1
  const rounds = factor * (tree ? Math.log2(n) : n - 1)
  const sent = factor * (n - 1) * chunk
  // XOR peer offsets 1,2,...,local/2 stay on the node. Ring has a remote hop in every step.
  const intra = tree
    ? factor * (local - 1) * chunk
    : op === 'All-to-All'
      ? (local - 1) * chunk
      : local === n
        ? sent
        : 0
  const innerRounds = tree
    ? factor * Math.log2(local)
    : op === 'All-to-All'
      ? local - 1
      : local === n
        ? rounds
        : 0
  const inter = sent - intra
  const cost = (v: number, r: number, b: number, a: number) => (v ? (r * a) / 1e3 + v / b / 1e6 : 0)
  const time =
    cost(intra, innerRounds, bw, latency) +
    cost(
      inter,
      rounds - innerRounds,
      local < n ? Math.min(bw, remoteBW) : bw,
      local < n ? Math.max(remoteLatency, latency) : latency,
    )
  return {
    input: op === 'All-Gather' ? chunk : size,
    output: op === 'Reduce-Scatter' ? chunk : size,
    rounds,
    sent,
    received: sent,
    time,
    innerRounds,
    inter,
    intra,
    padding: size - bytes,
  }
}
