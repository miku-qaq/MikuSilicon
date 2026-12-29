import { isProduct, scopeLabels, scopeOf } from './scope'
import { NavLink } from './motion'
import { Planner } from './Planner'
import { fabric } from './parallel'
import HierarchicalRoof from './HierarchicalRoof'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { D, F, formats, fmt, tools, peakLabel, unit, unique, variantOf } from './catalog'
import { Empty, Heading, PickDevice, Ref, Section, display, get, patch } from './ui'
import { FormatLinks, ToolLinks } from './Home'
import { Scroller } from './Directory'
import { peakRefs, sourceOf } from './Article'
import { GiB, communication, memory, packed, roofline, type Op, type MemoryConfig } from './math'
import { peakId, resolvePeak, snapshot, revision, formulaVersion } from './repro'
import type { Device } from './model'
import type { ReactNode } from 'react'
const val = (k: string, n?: number) => Number(get(k, n?.toString() || ''))
const number = (v: number, d = 3) =>
  v === 0 ? '0' : v < 0.0001 ? v.toExponential(3) : v.toLocaleString('en-US', { maximumFractionDigits: d })
const bytes = (n: number) =>
  n >= GiB ? number(n / GiB) + ' GiB' : n >= 1048576 ? number(n / 1048576) + ' MiB' : number(n) + ' B'
const bits = formats.filter((f) => f.bits)
const names = bits.map((f) => [f.id, f.name])
function field(
  label: string,
  id: string,
  def?: number,
  opts?: { max?: number; min?: number; step?: number },
) {
  return (
    <label>
      {label}
      <input
        aria-label={label}
        data-snapshot={id}
        placeholder={def === undefined ? '待补充' : ''}
        type="number"
        min={0}
        step="any"
        {...opts}
        value={get(id, def?.toString()).trim()}
        onChange={(e) => patch({ [id]: e.target.value || ' ' })}
      />
    </label>
  )
}
function select(label: string, id: string, options: (string | string[])[], def?: string, reset?: string[]) {
  const items = options.map((o) => (typeof o === 'string' ? [o, o] : o))
  const key = id === 'peak' ? def : get(id, def || items[0]?.[0])
  return (
    <label>
      {label}
      <select
        aria-label={label}
        data-snapshot={id}
        value={key}
        onChange={(e) =>
          patch({ ...Object.fromEntries((reset || []).map((k) => [k, ''])), [id]: e.target.value })
        }
      >
        {items.map(([k, t]) => (
          <option key={k} value={k}>
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}
function results(obj: Record<string, string>) {
  return (
    <div className="results">
      {Object.entries(obj).map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  )
}
function Details({ refs, children }: { refs: string[]; children: ReactNode }) {
  return (
    <div className="formulas">
      <div className="row between">
        <h3>公式与适用范围</h3>
        <Ref full ids={refs} />
      </div>
      {children}
    </div>
  )
}
function solve(run: () => ReactNode) {
  try {
    return run()
  } catch (e) {
    return <Empty text={e instanceof RangeError ? e.message : '请检查输入参数'} />
  }
}
function Plot({ peak, bw, intensity }: { peak: number; bw: number; intensity: number }) {
  const { ridge, bound } = roofline(peak, bw, intensity)
  const min = Math.floor(Math.log10(Math.min(ridge / 50, intensity || 1, 1)))
  const max = Math.ceil(Math.log10(Math.max(ridge * 5, intensity * 1.4, 1000)))
  const lo = Math.floor(Math.log10(bw / 1000)) + min
  const hi = Math.ceil(Math.log10(peak)) + 0.35
  const x = (v: number) => 77 + ((Math.log10(v) - min) / (max - min)) * 562
  const y = (v: number) => 24 + ((hi - Math.log10(v)) / (hi - lo)) * 233
  function ticks(a: number, b: number) {
    const step = Math.max(1, Math.ceil((b - a) / 6))
    return Array.from({ length: 1 + Math.floor((b - a) / step) }, (_, i) => a + i * step)
  }
  const tick = (n: number) => (Math.abs(n) > 3 ? '1e' + n : 10 ** n)
  return (
    <svg
      className="plotRoof"
      viewBox="0 0 680 322"
      role="img"
      aria-label={'Roofline 双对数曲线，转折点 ' + ridge + ' FLOP/B，上界 ' + bound + ' TFLOP/s'}
    >
      <text x="16" y="15">
        TFLOP/s
      </text>
      {ticks(min, max).map((t) => (
        <g key={t}>
          <line x1={x(10 ** t)} x2={x(10 ** t)} y1={24} y2={257} />
          <text x={x(10 ** t)} y={280} textAnchor="middle">
            {tick(t)}
          </text>
        </g>
      ))}
      {ticks(lo, hi).map((t) => (
        <g key={t}>
          <line x1={77} x2={639} y1={y(10 ** t)} y2={y(10 ** t)} />
          <text x="66" y={y(10 ** t) + 4} textAnchor="end">
            {tick(t)}
          </text>
        </g>
      ))}
      <path d={'M77 257 V' + y(peak) + ' H' + x(ridge) + ' V257Z'} fill="var(--tint)" opacity=".36" />
      <path
        d={'M77 ' + y((10 ** min * bw) / 1000) + ' L' + x(ridge) + ' ' + y(peak) + ' H639'}
        fill="none"
        stroke="var(--bright)"
        strokeWidth="3.5"
      />
      <path d={'M' + x(ridge) + ' 257V' + y(peak)} stroke="var(--muted)" strokeDasharray="4 5" />
      <circle cx={x(ridge)} cy={y(peak)} r="5" fill="var(--accent)" />
      {intensity > 0 && (
        <circle
          cx={x(intensity)}
          cy={y(bound)}
          r="6"
          fill="var(--text)"
          stroke="var(--panel)"
          strokeWidth="2"
        />
      )}
      <text x={(x(ridge) + 77) / 2} y={y(peak) + 26} textAnchor="middle">
        访存受限
      </text>
      <text x={(x(ridge) + 639) / 2} y={y(peak) + 26} textAnchor="middle">
        计算受限
      </text>
      <text x="358" y="311" textAnchor="middle">
        算术强度 · FLOP/Byte
      </text>
    </svg>
  )
}
function Roof({ d }: { d: Device }) {
  const peaks = d.peaks.filter((p) => unit(p) === 'TFLOP/s')
  const p = resolvePeak(peaks, get('peak'))
  if (get('peak') && !p) return <Empty text="该计算口径已失效，请复原示例或切换硬件" />
  const key = p ? peakId(p) : ''
  const peak = val('p', p?.value),
    bw = val('bw', d.bandwidth),
    intensity = val('ai', 100)
  return (
    <>
      <div className="calcLayout">
        <div className="inputs">
          {peaks.length ? (
            select(
              '计算精度与口径',
              'peak',
              peaks.map((p) => [peakId(p), peakLabel(p)]),
              key,
              ['p'],
            )
          ) : (
            <p>无可用浮点峰值，请手动输入。</p>
          )}
          {field('峰值算力 · TFLOP/s', 'p', p?.value)}
          {field('显存带宽 · GB/s', 'bw', d.bandwidth)}
          {field('算术强度 · FLOP/Byte', 'ai', 100)}
          <p className="footnote">
            {get('p') || get('bw') ? '峰值或带宽已手动设置。' : '峰值、带宽取自当前变体。'}
            {p && (
              <>
                {p.note} {p.formula}
                <Ref ids={peakRefs(d, p)} />
              </>
            )}
          </p>
        </div>
        <div>
          {solve(() => {
            if (!get('ai', '100').trim()) throw new RangeError('请输入算术强度')
            const { ridge, bound, regime } = roofline(peak, bw, intensity)
            return (
              <>
                {results({
                  理论上界: number(bound) + ' TFLOP/s',
                  转折点: number(ridge) + ' FLOP/B',
                  当前区域: regime,
                })}
                <Plot peak={peak} bw={bw} intensity={intensity} />
                <small>双对数坐标　● 深色点表示输入强度，青色点表示转折点。零强度不在对数轴内。</small>
              </>
            )
          })}
        </div>
      </div>
      {peak > 0 && bw > 0 && intensity >= 0 && (
        <HierarchicalRoof
          peak={peak}
          bw={bw}
          intensity={intensity}
          device={d.id}
          metric={key || 'custom'}
          key={d.id + key}
        />
      )}
      <Details refs={['roof', ...sourceOf(d, 'bandwidth')]}>
        <code>P = min(Pₚₑₐₖ, B × I)　　I* = Pₚₑₐₖ ÷ B</code>
        <p>
          显存带宽 {bw || '待输入'} × 10⁹ Byte/s，峰值 {peak || '待输入'} × 10¹² FLOP/s。访存上界折合{' '}
          {number((bw * intensity) / 1000)} TFLOP/s。I
          按实际穿过显存的流量计算，不包含缓存层级、利用率、调度与通信损失。稀疏曲线须按同口径的等效运算量计算强度。
        </p>
        <p>例　2250 TFLOP/s、8000 GB/s 时，转折点 281.25 FLOP/B。强度 100 时上界为 800 TFLOP/s。</p>
      </Details>
    </>
  )
}
function Breakdown({ data, total }: { data: Record<string, number>; total: number }) {
  return (
    <div className="breakdown">
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <div className="bar">
            <i style={{ width: (v / total) * 100 + '%' }} />
          </div>
          <b>{bytes(v)}</b>
        </div>
      ))}
    </div>
  )
}
function Memory({ d }: { d: Device }) {
  const f = F[get('format', 'bf16')] || F.bf16
  const c: MemoryConfig = {
    params: Math.round(val('params', 7) * 1e9),
    weights: f,
    gradBits: val('grad', 16),
    master: get('master', '1') === '1',
    optimizer: val('opt', 8),
    dp: val('dp', 8),
    zero: val('zero', 2),
    micro: val('micro', 1),
    seq: val('seq', 2048),
    layers: val('layers', 32),
    hidden: val('hidden', 4096),
    heads: val('heads', 32),
    recompute: get('recompute', 'selective') as MemoryConfig['recompute'],
  }
  const global = val('batch', 128),
    cap = val('memory', d.memory)
  return (
    <>
      <div className="calcLayout">
        <div className="inputs double">
          {field('参数量 · 十亿', 'params', 7)}
          {field('标称显存 · GB', 'memory', d.memory)}
          {select('权重精度', 'format', names, 'bf16')}
          {select('梯度', 'grad', [
            ['16', 'FP16 / BF16'],
            ['32', 'FP32'],
          ])}
          {select('优化器', 'opt', [
            ['8', 'AdamW · FP32'],
            ['4', 'SGD + 动量'],
            ['0', 'SGD'],
          ])}
          {select('FP32 主权重', 'master', [
            ['1', '保留'],
            ['0', '不保留'],
          ])}
          {select(
            '数据并行策略',
            'zero',
            [
              ['0', 'DDP'],
              ['1', 'ZeRO-1'],
              ['2', 'ZeRO-2'],
              ['3', 'ZeRO-3'],
            ],
            '2',
          )}
          {field('DP 卡数', 'dp', 8)}
          {field('全局 Batch', 'batch', 128)}
          {field('单卡微批', 'micro', 1)}
          {field('序列长度', 'seq', 2048)}
          {field('Transformer 层数', 'layers', 32)}
          {field('隐藏维度', 'hidden', 4096)}
          {field('注意力头数', 'heads', 32)}
          {select(
            '激活重计算',
            'recompute',
            [
              ['none', '不重计算'],
              ['selective', '选择性'],
              ['full', '逐层完整'],
            ],
            'selective',
          )}
        </div>
        <div>
          {solve(() => {
            const m = memory(c),
              steps = global / c.dp / c.micro
            const valid = Number.isInteger(steps) && steps > 0
            return (
              <>
                {results({
                  [m.activation === null ? '已知部分' : '单卡估算']: bytes(m.total),
                  梯度累积: valid ? steps + ' 步' : '批量待校正',
                  容量判断:
                    !cap || m.activation === null
                      ? '待补充'
                      : m.total <= cap * 1e9
                        ? '账面可容纳'
                        : '超出标称值',
                })}
                {m.activation === null && <p className="warn">缺少微批、层数、序列或维度，未计激活。</p>}
                {!valid && <p className="warn">全局 Batch 须能被 DP 卡数 × 单卡微批整除。</p>}
                <Breakdown
                  total={m.total}
                  data={{
                    权重: m.weights,
                    梯度: m.gradients,
                    优化器: m.optimizer,
                    主权重: m.master,
                    量化元数据与填充: m.metadata,
                    ...(m.activation === null ? {} : { 激活: m.activation }),
                  }}
                />
                <h3>同一模型的单卡占用</h3>
                <Scroller id="mem">
                  <table className="dataTable">
                    <thead>
                      <tr>
                        {['权重', 'DDP', 'ZeRO-1', 'ZeRO-2', 'ZeRO-3'].map((x) => (
                          <th key={x}>{x}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {unique([f.id, 'bf16', 'mxfp8', 'nvfp4']).map((id) => (
                        <tr key={id}>
                          <td>{fmt(id)}</td>
                          {[0, 1, 2, 3].map((zero) => (
                            <td key={zero}>{bytes(memory({ ...c, weights: F[id], zero }).total)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Scroller>
              </>
            )
          })}
        </div>
      </div>
      <Details refs={['zero', 'activation', ...f.refs]}>
        <code>单卡状态 = (W + M) / D₃ + G / D₂ + (O + P) / D₁</code>
        <p>
          阶段达到 i 时 Dᵢ 为数据并行卡数，否则为 1。按参数均分，权重 W 使用单个连续张量并计算元数据 M
          与末块填充。G 为所选梯度，AdamW 状态 O 每参数 8 B，主权重 P 每参数 4
          B。只切换权重表示，低位宽训练为容量假设，实际优化器与算子可能不支持。标称容量按 10⁹ B/GB 估算。
        </p>
        <p>
          标准稠密 Transformer、16 位激活、无张量及流水并行。s 为序列，b 为微批，h 为隐藏维度，a 为头数，L
          为层数。不重计算按 sbL(34h + 5as) B，选择性按 34sbhL，逐层保存输入按 2sbhL。不含非 Transformer
          层、临时与通信缓冲、碎片和参数聚合峰值，不适用于融合注意力的精确预测。
        </p>
        <p>例　10 亿参数、16 位权重和梯度、AdamW 与主权重共 16 GB。4 卡 ZeRO-3 每卡状态 4 GB，另加激活。</p>
      </Details>
    </>
  )
}
function Storage() {
  const f = F[get('format', 'nvfp4')] || F.nvfp4,
    ref = F[get('ref', 'bf16')] || F.bf16
  const shape = get('shape', '4096 × 4096')
    .trim()
    .split(/[×xX,，\s]+/)
    .map(Number)
  const axis = val('axis', shape.length - 1),
    block = val('block', f.block || 1),
    align = val('align', 1)
  return (
    <>
      <div className="calcLayout">
        <div className="inputs">
          {select('数值格式', 'format', names, 'nvfp4', ['block'])}
          {select('参考精度', 'ref', names, 'bf16')}
          <label>
            张量形状
            <input
              data-snapshot="shape"
              value={get('shape', '4096 × 4096')}
              onChange={(e) => patch({ shape: e.target.value || ' ', axis: '' })}
            />
          </label>
          {select(
            '分块方向',
            'axis',
            shape.map((s, i) => [String(i), '轴 ' + i + ' · ' + s + ' 元素']),
            String(shape.length - 1),
          )}
          {f.block && field('每块元素', 'block', f.block)}
          {select('每行对齐 · B', 'align', ['1', '2', '4', '8', '16', '32', '64', '128', '256'])}
          {f.block && block !== f.block && (
            <p className="warn">
              实验布局，偏离 {f.name} 的 {f.block} 元素分块。
            </p>
          )}
        </div>
        <div>
          {solve(() => {
            const p = packed(shape, f, axis, align, f.block ? block : 1),
              base = packed(shape, ref, axis, align)
            return (
              <>
                {results({
                  总字节数: number(p.total) + ' B',
                  有效位宽: number(p.effective) + ' bit',
                  实际压缩比: number(base.total / p.total) + '×',
                })}
                <Breakdown
                  total={p.total}
                  data={{
                    数据本体: p.data,
                    [f.id === 'hifloat4' ? '块级缩放因子与微指数' : '块级缩放因子']: p.scales,
                    张量级缩放因子: p.global,
                    对齐与填充: p.padding,
                  }}
                />
                <p>
                  {number(p.n)} 个元素分为 {number(p.rows)} 行，每行 {number(p.rowBytes)} B。
                  {f.block ? '共 ' + number(p.blocks) + ' 块。' : ''}参考 {ref.name} 占 {number(base.total)}{' '}
                  B，裸数据理论压缩比 {number(ref.bits! / f.bits!)}×。
                </p>
                <Section title="同形状紧凑布局" />
                <div className="breakdown">
                  {unique([f.id, ref.id, 'bf16', 'mxfp8', 'mxfp4', 'nvfp4', 'hifloat4']).map((id) => {
                    const s = packed(shape, F[id], axis, align)
                    return (
                      <div key={id}>
                        <a href={'/formats/' + id}>{fmt(id)}</a>
                        <small>{number(s.effective)} bit / 元素</small>
                        <b>{bytes(s.total)}</b>
                      </div>
                    )
                  })}
                </div>
              </>
            )
          })}
        </div>
      </div>
      <Details refs={['blas', ...f.refs, ...ref.refs]}>
        <code>块数 = 行数 × ⌈行长 / 块长⌉　　有效位宽 = 8 × 总字节数 / 元素数</code>
        <p>
          沿所选轴逐行打包，末块补齐，数据行按所选字节边界向上对齐。块级缩放因子单独紧密排列，张量级缩放因子另计。TF32
          按 32 位容器，FP6 按紧凑 6 位。实际内核所需的转置副本和缩放因子布局可能不同，额外开销未计入。
        </p>
        <p>
          例　2 × 17 的 NVFP4 按行划成 4 块，数据占 32 B，块级缩放因子占 4 B，FP32 张量级缩放因子占 4 B，共计
          40 B。
        </p>
      </Details>
    </>
  )
}
function Comm({ d }: { d: Device }) {
  const f = F[get('format', 'bf16')] || F.bf16,
    op = get('op', 'All-Reduce') as Op,
    n = val('n', 8),
    local = val('local', n)
  const amount = val('count', 134217728),
    def = d.duplexGBs ? d.duplexGBs / 2 : 50
  const algo = get('algo', 'ring') as 'ring' | 'recursive'
  return (
    <>
      <div className="calcLayout">
        <div className="inputs double">
          {select(
            '集合通信',
            'op',
            ['All-Reduce', 'All-Gather', 'Reduce-Scatter', 'All-to-All'],
            'All-Reduce',
            ['algo'],
          )}
          {select(
            '算法',
            'algo',
            op === 'All-to-All'
              ? [['ring', '逐对交换']]
              : [
                  ['ring', 'Ring 环形'],
                  ['recursive', '递归减半 / 倍增'],
                ],
          )}
          {select('数据类型', 'format', names, 'bf16')}
          {field('完整消息元素数', 'count', 134217728)}
          {field('总设备数', 'n', 8)}
          {field('每机设备数', 'local', n)}
          {field('机内单向 GB/s', 'bw', def)}
          {field('机内延迟 μs', 'lat', 2)}
          {local < n && (
            <>
              {field('机间单向 GB/s', 'remote', 25)}
              {field('机间延迟 μs', 'rlat', 8)}
            </>
          )}
          {local < n && (
            <>
              {field('每机网卡数', 'rails', 1)}
              {field('竞争流数', 'flows', op === 'All-to-All' ? local : 1)}
              {field('机间外部占用 %', 'busy', 0)}
            </>
          )}
          {field('本轮计算窗口 ms', 'compute', 0)}
          {field('可重叠比例 %', 'overlap', 0)}
          {select('量化元数据', 'metadata', [
            ['1', '计入缩放因子（紧密排列）'],
            ['0', '仅数据本体'],
          ])}
        </div>
        <div>
          {solve(() => {
            const p = packed([amount], f),
              msg = get('metadata', '1') === '1' ? p.total : p.data
            const c = communication({
              op,
              n,
              bytes: msg,
              local,
              algo,
              bw: val('bw', def),
              latency: val('lat', 2),
              remoteBW: val('remote', 25),
              remoteLatency: val('rlat', 8),
            })
            const net = fabric(
              c.intra,
              c.inter,
              c.innerRounds,
              c.rounds - c.innerRounds,
              {
                bandwidth: val('bw', def),
                remote: local < n ? val('remote', 25) : 25,
                latency: val('lat', 2),
                interLatency: local < n ? val('rlat', 8) : 8,
                links: local < n ? val('rails', 1) : 1,
                compute: val('compute', 0),
                overlap: val('overlap', 0),
                busy: local < n ? val('busy', 0) : 0,
              },
              local < n ? val('flows', op === 'All-to-All' ? local : 1) : 1,
            )
            return (
              <>
                {results({
                  单次理想时间: number(c.time, 5) + ' ms',
                  同步轮次: String(c.rounds),
                  完整消息: bytes(msg),
                })}
                <Breakdown
                  total={Math.max(c.sent, c.input, c.output)}
                  data={{
                    单卡输入: c.input,
                    单卡输出: c.output,
                    单卡发送: c.sent,
                    单卡接收: c.received,
                    机内阶段: c.intra,
                    跨机阶段: c.inter,
                  }}
                />
                <p>
                  {local < n && <>每流跨机带宽 {number(net.effective)} GB/s。</>}计入共享后通信{' '}
                  {number(net.time, 5)} ms，暴露通信 {number(net.exposed, 5)} ms，计算与通信合计{' '}
                  {number(net.step, 5)} ms。
                </p>
                <p>
                  等分补齐 {c.padding} B。机内阶段 {c.innerRounds} 轮，跨机瓶颈阶段 {c.rounds - c.innerRounds}{' '}
                  轮。
                </p>
              </>
            )
          })}
          <p className="footnote">
            {get('bw')
              ? '带宽由用户输入。'
              : d.duplexGBs
                ? '带宽默认取双向聚合值的一半，假设对称、独占。'
                : '该变体缺少明确双向带宽，50 GB/s 仅作演算示例。'}
            其余链路参数均为示例或用户设置。
          </p>
        </div>
      </div>
      <Details refs={['nccl', 'band', ...f.refs]}>
        <code>T = Σ (轮数 × α + 单卡发送量 / 单向带宽)</code>
        <p>
          M 取聚合后的完整缓冲大小，按 N 卡等字节分块。All-Gather 输入 M/N，Reduce-Scatter 输出
          M/N，其余输入输出均为 M。每卡发送和接收各为 (N−1)M/N，All-Reduce 两阶段再乘 2。环形每阶段 N−1
          轮，递归法每阶段 log₂N 轮且要求 N 为 2 的幂，All-to-All 使用 N−1 轮等量逐对交换。
        </p>
        <p>
          全双工收发重叠，连续 rank 同机。跨机环每轮受最慢跳限制，递归按 XOR
          伙伴分段，逐对交换先机内再机外。跨机带宽取两段较小值、延迟取较大值。图示为瓶颈阶段等效量，不是网卡实测流量。按打包字节建模，不保证规约算子支持该格式，理想值不计竞争与重叠。每流跨机可用带宽按网卡数和空闲比例均摊，单流不做多轨聚合。隐藏时间取可重叠通信与计算窗口较小值。未计编解码与路由倾斜。
        </p>
        <p>例　4 卡单机 Ring All-Reduce，4000 B、1 GB/s、2 μs，发送 6000 B，6 轮，共 18 μs。</p>
      </Details>
    </>
  )
}
export default function Toolkit({ id }: { id: string }) {
  const deviceId = get('device', 'b200')
  const d = D[deviceId]
  if (id && d && !isProduct(d))
    return (
      <Empty text={d.name + ' 属于' + scopeLabels[scopeOf(d)] + '，请使用已核实的产品配置估算。'}>
        <a className="btn" href={'/hardware?vendor=' + encodeURIComponent(d.vendor)}>
          选择具体型号
        </a>
      </Empty>
    )
  if (
    id &&
    (!Object.hasOwn(D, deviceId) ||
      (get('format') && !Object.hasOwn(F, get('format'))) ||
      (get('ref') && !Object.hasOwn(F, get('ref'))) ||
      (get('formulaRev') && get('formulaRev') !== formulaVersion))
  )
    return (
      <Empty text="链接中的硬件、格式或公式版本不可用">
        {Object.hasOwn(D, deviceId) && ['memory', 'communication'].includes(id) && (
          <a className="btn" href={'/tools/planner?device=' + d.id}>
            多维并行估算
          </a>
        )}
        <a className="btn" href={'/tools/' + id}>
          按当前版本重新计算
        </a>
      </Empty>
    )
  const makeUrl = () =>
    snapshot(
      location.href,
      d,
      Array.from(
        document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-snapshot]'),
        (el) => [el.dataset.snapshot!, el.value] as [string, string],
      ),
    )
  if (!id)
    return (
      <>
        <Heading title="科研工具" description="复用硬件与格式参数，拆解理论瓶颈和训练成本。" />
        <ToolLinks />
        <div className="row presetPlan">
          <a className="btn" href="/tools/planner?device=rtx-a6000">
            四卡 7B 训练示例
          </a>
          <a className="btn" href="/formats/nvfp4?tab=scaling&study=tensor">
            导入张量
          </a>
          <a className="btn" href="/formats/nvfp4?tab=scaling&study=sensitivity">
            逐层敏感性
          </a>
        </div>
        <Section title="数值格式实验" href="/formats" />
        <FormatLinks />
        <div className="row toolbar">
          {[
            ['encoder', '浮点编码器'],
            ['distribution', '数值分布'],
            ['scaling', '分块缩放实验'],
          ].map(([k, t]) => (
            <a key={k} href={'/formats/nvfp4?tab=' + k} className="btn">
              {t}
              <ArrowRight />
            </a>
          ))}
        </div>
      </>
    )
  const t = tools.find((v) => v[0] === id)!
  return (
    <>
      <Heading
        makeUrl={makeUrl}
        title={t[1]}
        description={t[2] + ' · 理论模型，非硬件实测'}
        parent={['科研工具', '/tools']}
      >
        {['memory', 'communication'].includes(id) && (
          <a className="btn" href={'/tools/planner?device=' + d.id}>
            多维并行估算
          </a>
        )}
        <a className="btn" href={'/tools/' + id}>
          <RotateCcw />
          复原示例
        </a>
      </Heading>
      <nav className="tabs toolTabs" aria-label="科研工具">
        {tools.map(([key, n]) => (
          <NavLink active={key === id} key={key} href={'/tools/' + key + '?device=' + d.id}>
            {n}
          </NavLink>
        ))}
      </nav>
      {get('dataRev') && (
        <p className="footnote">
          已读取参数快照 · 数据 v{get('dataRev')} · 公式 {get('formulaRev')}。
          {get('dataRev') !== revision ? '当前数据已更新，请核实差异。' : '复制链接可保存当前参数。'}
        </p>
      )}
      {/^\d+$/.test(get('peak')) && <p className="warn">旧版链接按位置选择峰值，请检查口径后重新复制。</p>}
      <div className="toolDevice row">
        <strong>硬件变体</strong>
        <PickDevice
          value={d.id}
          change={(device) => patch({ device, cap: '', p: '', peak: '', bw: '', memory: '' })}
        />
        <a className="accent" href={'/hardware/' + d.id}>
          规格与来源 →
        </a>
        <Ref ids={d.refs} context={variantOf(d)} />
        <small>
          {id === 'storage'
            ? '存储布局独立于硬件。标称容量 ' + display(d.memory, 'GB')
            : '未特别注明的参数为示例，可自行调整。'}
        </small>
      </div>
      {id === 'planner' ? (
        <Planner d={d} />
      ) : id === 'roofline' ? (
        <Roof d={d} />
      ) : id === 'memory' ? (
        <Memory d={d} />
      ) : id === 'storage' ? (
        <Storage />
      ) : (
        <Comm d={d} />
      )}
    </>
  )
}
