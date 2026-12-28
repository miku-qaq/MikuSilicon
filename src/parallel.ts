import { GiB } from './math'

export const example = {
  paramsB: 7,
  dp: 4,
  tp: 1,
  pp: 1,
  cp: 1,
  ep: 1,
  experts: 1,
  topK: 1,
  expertPercent: 0,
  layers: 32,
  hidden: 4096,
  heads: 32,
  seq: 2048,
  micro: 1,
  batch: 64,
  zero: 3,
  attention: 'flash',
  bytes: 2,
  reserve: 2,
  local: 4,
  bandwidth: 24,
  remote: 12.5,
  links: 1,
  busy: 0,
  overlap: 40,
  latency: 4,
  interLatency: 10,
  compute: 0,
}
export type Plan = typeof example
export const axes = ['TP', 'CP', 'DP', 'EP', 'PP'] as const
const pos = (v: number) => Number.isFinite(v) && v > 0
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
export function fabric(
  intra: number,
  inter: number,
  innerRounds: number,
  outerRounds: number,
  c: Pick<Plan, 'bandwidth' | 'remote' | 'busy' | 'links' | 'latency' | 'interLatency' | 'compute' | 'overlap'>,
  streams = 1,
) {
  if (
    ![intra, inter, innerRounds, outerRounds, c.latency, c.interLatency, c.compute, c.busy, c.overlap].every(
      (n) => Number.isFinite(n) && n >= 0,
    ) ||
    c.busy >= 100 ||
    c.overlap > 100 ||
    !Number.isSafeInteger(c.links) ||
    c.links < 1 ||
    !pos(c.bandwidth) ||
    !pos(c.remote) ||
    !Number.isSafeInteger(streams) ||
    streams < 1
  )
    throw new RangeError('请检查带宽、链路数、延迟、计算时间和比例')
  const effective = Math.min(c.bandwidth, c.remote * Math.min(1, c.links / streams) * (1 - c.busy / 100))
  const inner = intra / c.bandwidth / 1e6 + (innerRounds * c.latency) / 1e3
  const outer = inter / effective / 1e6 + (outerRounds * Math.max(c.interLatency, c.latency)) / 1e3
  const time = inner + outer
  const hidden = Math.min((time * c.overlap) / 100, c.compute)
  if (!Number.isFinite(time) || !Number.isFinite(c.compute + time)) throw new RangeError('链路时间溢出')
  return { inner, outer, effective, time, hidden, exposed: time - hidden, step: c.compute + time - hidden }
}
export function plan(c: Plan) {
  const {
    dp,
    tp,
    pp,
    cp,
    ep,
    experts,
    topK,
    layers,
    hidden,
    heads,
    seq,
    micro,
    batch,
    expertPercent,
    attention,
    zero,
    local,
  } = c
  const n = dp * tp * pp * cp,
    grad = batch / micro / dp
  if (
    ![dp, tp, pp, cp, ep, experts, topK, layers, hidden, heads, seq, micro, batch, local, n].every(
      (x) => Number.isSafeInteger(x) && x > 0,
    ) ||
    n > 65536 ||
    !Number.isSafeInteger(Math.round(c.paramsB * 1e9)) ||
    c.paramsB < 1e-9 ||
    ![1, 2, 4].includes(c.bytes) ||
    ![0, 1, 2, 3].includes(zero) ||
    !['full', 'flash', 'classic'].includes(attention)
  )
    throw new RangeError('并行度与结构需为正整数，总卡数上限 65536。请检查权重、精度和策略')
  if (!Number.isInteger(grad) || n % local)
    throw new RangeError('全局批量须整除分到各 DP 组和微批，总卡数须为每机卡数的整数倍')
  if (
    dp % ep ||
    experts % ep ||
    topK > experts ||
    !Number.isFinite(expertPercent) ||
    expertPercent < 0 ||
    expertPercent > 100 ||
    (!expertPercent && (ep > 1 || experts > 1)) ||
    (expertPercent > 0 && experts < 2)
  )
    throw new RangeError(
      'EP 须整除 DP 和专家总数，Top-K 不得超过专家数。启用 MoE 时请填写专家参数占比和至少两个专家',
    )
  if (hidden % heads || heads % tp || layers % pp || seq % (cp * tp))
    throw new RangeError('请检查整除关系：隐藏维度 ÷ 头数、头数 ÷ TP、层数 ÷ PP、序列 ÷ (CP × TP)')
  if (c.reserve < 0 || !Number.isFinite(c.reserve)) throw new RangeError('额外预留不能为负')
  // A single replica may have no transfer calls. Validate its compute and link
  // inputs as well, before calculating overlap or serializing a snapshot.
  fabric(0, 0, 0, 0, c)
  const x = expertPercent / 100,
    p = Math.round(c.paramsB * 1e9) / (tp * pp)
  // CP replicas are deliberately not used to further shard optimizer state.
  const state = (P: number, D: number) => [
    (P * c.bytes) / (zero >= 3 ? D : 1),
    (P * 2) / (zero >= 2 ? D : 1),
    (P * 4) / (zero >= 1 ? D : 1),
    (P * 8) / (zero >= 1 ? D : 1),
  ]
  const dense = p * (1 - x),
    routed = (p * x) / ep
  const expert = state(routed, dp / ep)
  const states = state(dense, dp).map((v, i) => v + expert[i])
  const tokens = (seq * micro) / cp,
    depth = layers / pp,
    live = Math.min(grad, pp)
  const quadratic = attention === 'classic' ? 5 * heads * seq : 0
  const activation =
    ((tokens * depth * live) / tp) * (attention === 'full' ? 2 * hidden : 34 * hidden + quadratic)
  const dispatch = tokens * hidden * topK * 2 * (x ? 1 : 0)
  const reserve = c.reserve * GiB
  const total = sum(states) + activation + dispatch + reserve
  const volume = tokens * hidden * 2
  // Contiguous ranks are ordered TP, CP, DP, PP (fastest first). EP is inside DP.
  const transfers: {
    name: string
    bytes: number
    time: number
    cross: boolean
    rounds: number
    streams: number
  }[] = []
  function transfer(
    name: string,
    group: number,
    stride: number,
    message: number,
    phases: number,
    kind: 'ring' | 'pair' | 'point' = 'ring',
  ) {
    if (group <= 1 || message === 0 || !phases) return
    const bytes = message * phases * (kind === 'point' ? 1 : (group - 1) / group)
    const rounds = phases * (kind === 'point' ? 1 : group - 1)
    const span = group * stride
    const cross = local % span !== 0 && local < n
    // One egress per strided ring across a node boundary. Pairwise traffic is a conservative bound.
    const streams = kind === 'ring' ? Math.min(stride, local) : local
    const cost = fabric(
      cross ? 0 : bytes,
      cross ? bytes : 0,
      cross ? 0 : rounds,
      cross ? rounds : 0,
      c,
      streams,
    )
    transfers.push({ name, bytes, time: cost.time, cross, rounds, streams })
  }
  transfer('TP · 层内归约', tp, 1, volume, 8 * grad * depth)
  transfer('CP · K/V 交换', cp, tp, (2 * volume * cp) / tp, 3 * grad * depth)
  transfer('CP · 副本梯度', cp, tp, (dense + routed) * 2, 2)
  const gradient = (name: string, count: number, group: number, stride: number) => {
    transfer(name + ' · 梯度', group, stride, count * 2, zero ? 1 : 2)
    transfer(name + ' · 权重', group, stride, count * c.bytes, zero === 3 ? 2 * grad : zero ? 1 : 0)
  }
  gradient('DP', dense, dp, tp * cp)
  gradient('专家 DP', routed, dp / ep, tp * cp * ep)
  transfer('EP · 分发与汇合', ep, tp * cp, dispatch / tp, 4 * grad * depth, 'pair')
  transfer('PP · 相邻级', pp, tp * dp * cp, volume / tp, grad * (pp > 2 ? 2 : 1), 'point')
  const comm = sum(transfers.map((t) => t.time)),
    hiddenMs = Math.min(c.compute, (comm * c.overlap) / 100)
  const sent = sum(transfers.map((t) => t.bytes))
  if (![sent, total, comm, grad].every((x) => Number.isFinite(x) && x < Number.MAX_SAFE_INTEGER))
    throw new RangeError('超出安全计算范围，请减小规模')
  return {
    states,
    activation,
    dispatch,
    reserve,
    total,
    n,
    grad,
    live,
    transfers,
    comm,
    sent,
    hiddenMs,
    exposed: comm - hiddenMs,
    step: c.compute + comm - hiddenMs,
  }
}
