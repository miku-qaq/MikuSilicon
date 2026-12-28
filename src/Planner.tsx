import { example, plan, type Plan } from './parallel'
import { GiB } from './math'
import { get, patch, Empty, display } from './ui'
import type { Device } from './model'
import { saveText } from './cite'
import { revision, formulaVersion } from './repro'
import './planner.css'

const fields = [
  [
    '训练配置',
    [
      ['paramsB', '总参数 · 十亿'],
      ['layers', 'Transformer 层数'],
      ['hidden', '隐藏维度'],
      ['heads', '注意力头'],
      ['batch', '全局 Batch'],
      ['micro', '单卡微批'],
      ['seq', '序列长度'],
      ['bytes', '权重字节'],
      ['zero', '数据分片'],
      ['attention', '注意力与重算'],
      ['reserve', '额外预留 · GiB'],
    ],
  ],
  [
    '并行与专家',
    [
      ['dp', 'DP 数据'],
      ['tp', 'TP 张量'],
      ['pp', 'PP 流水'],
      ['cp', 'CP 上下文'],
      ['ep', 'EP 专家'],
      ['experts', '专家总数'],
      ['topK', '每 token 选用'],
      ['expertPercent', '专家参数占比 %'],
    ],
  ],
  [
    '拓扑与重叠',
    [
      ['local', '每机卡数'],
      ['links', '每机网卡数'],
      ['bandwidth', '机内单向 GB/s'],
      ['remote', '每网卡单向 GB/s'],
      ['latency', '机内延迟 μs'],
      ['interLatency', '跨机延迟 μs'],
      ['busy', '外部占用 %'],
      ['compute', '每步计算 ms'],
      ['overlap', '可重叠比例 %'],
    ],
  ],
] as const
const choices: Record<string, [number | string, string][]> = {
  attention: [
    ['flash', 'FlashAttention 近似'],
    ['classic', '标准注意力'],
    ['full', '逐层完整重算'],
  ],
  zero: [
    [0, 'DDP'],
    [1, 'ZeRO-1'],
    [2, 'ZeRO-2'],
    [3, 'ZeRO-3'],
  ],
  bytes: [
    [2, 'BF16 / FP16'],
    [4, 'FP32'],
    [1, '8 位容量假设'],
  ],
}
const format = (n: number) => display(+n.toFixed(3))
export function Planner({ d }: { d: Device }) {
  const c = { ...example }
  for (const k of Object.keys(c) as (keyof Plan)[]) {
    const v = get(k, String(c[k]))
    if (k === 'attention') c[k] = v
    else c[k] = v.trim() ? Number(v) : NaN
  }
  const capacity = get('cap', String(d.memory || '')).trim()
  const cap = Number(capacity)
  let result
  try {
    if (capacity && (!(cap > 0) || !Number.isFinite(cap * 1e9)))
      throw new RangeError('单卡容量须为正数，未知时请留空。')
    result = plan(c)
  } catch (e) {
    result = e instanceof Error ? e.message : '参数错误'
  }
  const p = typeof result === 'string' ? null : result
  const values = p ? [...p.states, p.activation, p.dispatch, p.reserve] : []
  const memory = ['权重', '梯度', 'FP32 主权重', 'AdamW 动量', '保留激活', '路由缓冲', '预留']
  const load = (overrides: Partial<Plan>) =>
    patch({ ...example, ...overrides, cap: '', device: 'rtx-a6000', dataRev: '', formulaRev: '' }, false)
  return (
    <>
      <div className="row presetPlan">
        <strong>训练示例</strong>
        <button className="chip" onClick={() => load({})}>
          7B · 4 × RTX A6000
        </button>
        <button className="chip" onClick={() => load({ dp: 2, tp: 2, pp: 2, cp: 2, seq: 8192, local: 4 })}>
          8K 长序列 · 16 卡
        </button>
        <button
          className="chip"
          onClick={() => load({ paramsB: 46.7, experts: 8, topK: 2, expertPercent: 92, ep: 4, dp: 8, tp: 2 })}
        >
          8 专家 · Top 2
        </button>
      </div>
      <div className="planner">
        <div>
          {fields.map(([title, data], i) => (
            <details open={i !== 2} key={title}>
              <summary>{title}</summary>
              <div className="inputs double">
                {data.map(([k, t]) => (
                  <label key={k}>
                    {t}
                    {choices[k] ? (
                      <select
                        aria-label={t}
                        data-snapshot={k}
                        value={c[k]}
                        onChange={(e) => patch({ [k]: e.target.value })}
                      >
                        {choices[k].map(([v, label]) => (
                          <option key={v} value={v}>
                            {label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        step="any"
                        min="0"
                        aria-label={t}
                        data-snapshot={k}
                        value={get(k, String(c[k])).trim()}
                        onChange={(e) => patch({ [k]: e.target.value || ' ' })}
                      />
                    )}
                  </label>
                ))}
                {i === 0 && (
                  <label>
                    单卡容量 · GB
                    <input
                      type="number"
                      step="any"
                      aria-label="单卡容量 · GB"
                      data-snapshot="cap"
                      value={capacity}
                      onChange={(e) => patch({ cap: e.target.value || ' ' })}
                    />
                  </label>
                )}
              </div>
            </details>
          ))}
        </div>
        <div className="planResult" aria-live="polite">
          {!p ? (
            <Empty text={String(result)} />
          ) : (
            <>
              <div className="results">
                {[
                  ['单卡占用', format(p.total / GiB) + ' GiB'],
                  ['设备与节点', p.n + ' 卡 · ' + p.n / c.local + ' 机'],
                  ['累积步数', p.grad + ' 步'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <p className={p.total > cap * 1e9 ? 'warn' : 'accent'}>
                {!(cap > 0)
                  ? '缺少可用的容量信息'
                  : (p.total > cap * 1e9 ? '账面超出 ' : '账面剩余 ') +
                    format(Math.abs(cap * 1e9 - p.total) / GiB) +
                    ' GiB'}{' '}
                · 已含预留，不保证实际可运行。
              </p>
              <h3>单卡显存分解</h3>
              {values.map((n, i) => (
                <div className="planLine" key={memory[i]}>
                  <span>{memory[i]}</span>
                  <span>
                    <i style={{ width: (n / Math.max(...values)) * 100 + '%' }} />
                  </span>
                  <b>{format(n / GiB)} GiB</b>
                </div>
              ))}
              <h3>同配置下的分片选择</h3>
              <div className="strategy">
                {[0, 1, 2, 3].map((zero) => {
                  let q
                  try {
                    q = zero === c.zero ? p : plan({ ...c, zero })
                  } catch (e) {
                    if (!(e instanceof RangeError)) throw e
                    return (
                      <button key={zero} disabled title={e.message}>
                        {zero ? 'ZeRO-' + zero : 'DDP'}
                        <small>超出范围</small>
                      </button>
                    )
                  }
                  return (
                    <button key={zero} aria-pressed={zero === c.zero} onClick={() => patch({ zero })}>
                      {zero ? 'ZeRO-' + zero : 'DDP'}
                      <b>{format(q.total / GiB)}</b>
                      <small>GiB</small>
                    </button>
                  )
                })}
              </div>
              <h3>每优化步 · 单卡代表性流量</h3>
              {p.transfers.map((t) => (
                <div key={t.name} className="planTransfer">
                  <span>
                    {t.name}
                    <small>
                      {t.cross ? '跨机瓶颈 · ' + t.streams + ' 流' : '机内'} · {t.rounds} 轮
                    </small>
                  </span>
                  <span>{format(t.bytes / GiB)} GiB</span>
                  <b>{format(t.time)} ms</b>
                </div>
              ))}
              {!p.transfers.length && <p>单卡无跨设备通信。</p>}
              <p>
                共发送 {format(p.sent / GiB)} GiB。通信串行 {format(p.comm)} ms，可隐藏 {format(p.hiddenMs)}{' '}
                ms，暴露 {format(p.exposed)} ms。
              </p>
              {c.compute > 0 ? (
                <strong>计算与通信合计 {format(p.step)} ms / 步</strong>
              ) : (
                <small>填写每步计算时间，即可估算重叠后的耗时。</small>
              )}
              <p className="footnote">
                带宽、延迟与占用率均为可编辑假设。CP 和 EP
                会改变路由与通信，估算忽略流水线气泡、负载倾斜、额外重算通信和临时聚合峰值。 ZeRO-2/3
                只计分片梯度，未计全梯度累积缓冲。若实现先在每张卡累积完整梯度再分散，请额外预留显存。
              </p>
              <button
                className="btn"
                onClick={() =>
                  saveText(
                    'MikuSilicon-plan.json',
                    JSON.stringify(
                      {
                        revision,
                        formulaVersion,
                        device: d.id,
                        capacityGB: capacity ? cap : null,
                        inputs: c,
                        outputs: p,
                        units: 'bytes, ms',
                      },
                      null,
                      2,
                    ),
                    'application/json',
                  )
                }
              >
                导出参数与结果
              </button>
            </>
          )}
        </div>
      </div>
      <div className="formulas">
        <h3>计算约定与参考资料</h3>
        <p>
          总卡数 = DP × TP × PP × CP，EP 在 DP 内分组。TP 配合序列并行，层均分至各级，专家副本数 DP /
          EP。状态按权重、2 B 梯度、4 B 主权重、8 B AdamW
          逐项分片。低位宽仅估容量，未计入缩放因子的存储开销。显存以十进制 GB 换算 GiB。
        </p>
        <p>
          每卡同时保留 min(梯度累积步数, PP) 个微批的激活。每层每个本地 token 按 (34h + 5as) / TP B
          估算，h、a、s 为隐藏宽度、头数和完整序列。FlashAttention 近似去掉二次项，完整重算仅保留 2h / TP
          B。MoE 额外计入一次 Top-K 分发缓冲。
        </p>
        <p>
          按 TP、CP、DP、PP
          从快到慢连续排布。跨机组按最慢跳估计，每流上限取机内带宽和空闲网卡均摊带宽的较小值。暴露通信 =
          串行时间 − min(计算窗口, 通信 × 可重叠比例)。
        </p>
        <div className="row">
          {[
            ['模型推导', 'https://github.com/miku-qaq/MikuSilicon/blob/main/docs/planner.md'],
            [
              'Megatron Core',
              'https://docs.nvidia.com/megatron-core/developer-guide/0.15.0/user-guide/parallelism-guide.html',
            ],
            ['激活估算', 'https://arxiv.org/abs/2205.05198'],
            ['FlashAttention', 'https://arxiv.org/abs/2205.14135'],
          ].map(([t, url]) => (
            <a className="accent" key={t} href={url} target="_blank" rel="noreferrer">
              {t}
            </a>
          ))}
        </div>
      </div>
    </>
  )
}
