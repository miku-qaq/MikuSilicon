import { useLayoutEffect, useRef, useState } from 'react'
import type { Arch, Device } from './model'
import { A, products as devices, fmt, unique, variantOf } from './catalog'
import { Ref, display } from './ui'
import { LocalPanel } from './localMotion'
import { slideLine } from './motion'
import './silicon-map.css'

const steps = ['封装与互联', '存储层次', '计算单元', '指令路径']
export function SiliconMap({ a }: { a: Arch }) {
  const [stage, select] = useState(2)
  const line = useRef<HTMLSpanElement>(null)
  const previous = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const from = previous.current
    const next = line.current
    if (from && next && from !== next) {
      const rect = from.getBoundingClientRect()
      // A quick reversal needs the old tab's untransformed destination.
      from.getAnimations?.().forEach((animation) => animation.cancel())
      slideLine(next, rect)
    }
    previous.current = next
  }, [stage])
  const parts = devices.filter((d) => d.arch === a.id)
  const nvidia = a.vendor === 'NVIDIA'
  const compute = nvidia ? 'SM' : a.vendor === 'AMD' ? 'CU' : a.vendor === '华为' ? 'AI Core' : '计算簇'
  const matrix = parts.flatMap((d) =>
    d.support.filter((x) => x.level === 'matrix' && x.instruction).map((x) => ({ d, x })),
  )
  const memory =
    unique(parts.map((d) => d.memoryType).filter((v): v is string => !!v))
      .slice(0, 2)
      .join(' / ') || '设备存储'
  const unit = matrix.length
    ? nvidia
      ? 'Tensor Core'
      : a.vendor === '华为'
        ? '矩阵单元 · Cube'
        : '矩阵执行通路'
    : '执行通路'
  const lower = nvidia ? 'L1 / 共享存储' : a.vendor === 'AMD' ? '局部存储 / LDS' : '局部缓冲'
  const info = [a.link, a.memory, a.units, a.isa]
  const sample = matrix.find((o) => o.x.format === 'nvfp4') || matrix[0]
  const node = (i: number, x: number, y: number, w: number, h: number, label: string) => (
    <g
      key={label + i}
      className={stage === i ? 'dieActive' : 'dieBox'}
      role="button"
      aria-pressed={stage === i}
      tabIndex={0}
      onClick={() => select(i)}
      aria-label={label + ' · ' + steps[i]}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          select(i)
        }
      }}
    >
      <rect x={x} y={y} width={w} height={h} rx={5} />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle">
        {label}
      </text>
    </g>
  )
  return (
    <div className="dieBoard">
      <div className="dieMenu">
        {steps.map((s, i) => (
          <button key={i} aria-pressed={stage === i} onClick={() => select(i)}>
            {s}
            <span aria-hidden="true" className="dieLine" ref={stage === i ? line : null} />
          </button>
        ))}
      </div>
      <div className="dieSheet">
        <svg viewBox="0 0 460 312" role="group" aria-label={a.name + ' 交互式功能示意'}>
          <rect className="dieOutline" x="8" y="9" width="444" height="286" rx="10" />
          <rect className="dieOutline" x="24" y="24" width="412" height="126" rx="7" />
          <text x="38" y="47">
            {compute}　/　逻辑视图
          </text>
          <path
            className="dieWire"
            d="M157 78 H174 M157 119 H174 M158 135 V162 M307 135 V162 M230 195 V214 M230 248 V266"
          />
          {node(3, 38, 59, 119, 35, '指令调度')}
          {node(1, 38, 101, 119, 35, lower)}
          {node(2, 174, 59, 248, 77, unit)}
          <g className="dieArray" pointerEvents="none">
            {[0, 1, 2, 3, 4].flatMap((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect key={r * 5 + c} x={185 + c * 8} y={74 + r * 10} width="5" height="7" rx="1" />
              )),
            )}
          </g>
          {node(
            1,
            24,
            162,
            412,
            33,
            nvidia || a.vendor === 'AMD' ? '片上互联　/　L2 缓存' : '片上互联与缓冲',
          )}
          {node(1, 24, 214, 412, 34, memory.length > 30 ? '设备存储' : memory)}
          {node(0, 66, 263, 328, 41, '外部互联　/　主机与设备')}
        </svg>
        <LocalPanel aria-live="polite" index={stage}>
          <small>
            {a.vendor}　/　{a.name}
          </small>
          <h3>{steps[stage]}</h3>
          <p>
            {info[stage]} <Ref ids={a.refs} context={a.name + ' · ' + steps[stage]} />
          </p>
          {stage >= 2 && sample && (
            <div className="dieExample">
              <small>可核实的变体实例</small>
              <a href={'/hardware/' + sample.d.id}>{variantOf(sample.d)}</a>
              <code>{sample.x.instruction}</code>
              <a href={'/matrix?arch=' + a.id + '&formats=' + sample.x.format}>
                {fmt(sample.x.format)} 支持条件
              </a>
              <Ref ids={sample.x.refs} />
            </div>
          )}
          {stage === 1 && (
            <a className="accent" href={'/tools/roofline' + (parts.length ? '?device=' + parts[0].id : '')}>
              在 Roofline 中分析访存
            </a>
          )}
          {stage === 0 && (
            <a
              className="accent"
              href={'/tools/communication' + (parts.length ? '?device=' + parts[0].id : '')}
            >
              估算集合通信
            </a>
          )}
        </LocalPanel>
      </div>
      <small>
        选择图中模块查看依据。连线表示逻辑关系，省略物理布局与单元数量。存储类型和指令示例来自关联产品。
      </small>
    </div>
  )
}

export function DeviceProfile({ d }: { d: Device }) {
  const arch = A[d.arch],
    siblings = devices.filter((v) => v.arch === d.arch && v.memory && v.vendor === d.vendor)
  const priority = ['nvfp4', 'mxfp4', 'mxfp8', 'hifloat8', 'bf16']
  const native = unique(d.support.filter((s) => s.level === 'matrix').map((s) => s.format)).sort(
    (x, y) => (priority.includes(y) ? 1 : 0) - (priority.includes(x) ? 1 : 0),
  )
  const [current, setCurrent] = useState('memory')
  const field = current as 'memory' | 'bandwidth' | 'power'
  const metric = { memory: '显存', bandwidth: '带宽', power: '功耗' }[field],
    unit = { memory: 'GB', bandwidth: 'GB/s', power: 'W' }[field]
  const candidates = siblings.filter(
    (v) =>
      v[field] &&
      v.id !== d.id &&
      ['已上市', '已发布', '已部署'].includes(v.status) &&
      !/系统|整机|芯片上限|集群/.test(v.variant),
  )
  const similar = [
    d,
    ...candidates
      .sort(
        (x, y) =>
          Number(y.name === d.name) - Number(x.name === d.name) ||
          Math.abs((x.memory || 0) - d.memory!) - Math.abs((y.memory || 0) - d.memory!),
      )
      .filter((v, i, rows) => v.name === d.name || i === rows.findIndex((x) => x.name === v.name))
      .slice(0, 3),
  ]
  const max = Math.max(...similar.map((v) => v[field] || 0))
  const comparable =
    d.memory &&
    ['已上市', '已发布', '已部署'].includes(d.status) &&
    !/系统|整机|芯片上限|集群/.test(d.variant)
  return (
    <div className="profileBox">
      <div>
        <small>{arch.name}　/　矩阵路径</small>
        <h3>{native.length ? '已核实 ' + native.length + ' 种格式' : '原生矩阵证据待补充'}</h3>
        <div className="row">
          {native.slice(0, 5).map((id) => (
            <a className="chip" key={id} href={'/formats/' + id + '?tab=hardware'}>
              {fmt(id)}
            </a>
          ))}
        </div>
        <a className="more" href={'/architectures/' + d.arch + '#diagram'}>
          探索架构数据流
        </a>
      </div>
      {comparable && siblings.length > 1 ? (
        <div>
          <div className="row between">
            <strong>同架构规格</strong>
            <select aria-label="查看同架构指标" value={field} onChange={(e) => setCurrent(e.target.value)}>
              <option value="memory">显存 · GB</option>
              <option value="bandwidth">带宽 · GB/s</option>
              <option value="power">功耗 · W</option>
            </select>
          </div>
          {similar.map((v) => (
            <div key={v.id} className="profileStat">
              <a title={variantOf(v)} href={'/hardware/' + v.id}>
                {variantOf(v)}
              </a>
              <span>
                <i style={{ width: max && v[field] ? (v[field]! / max) * 100 + '%' : '0%' }} />
              </span>
              <b>{display(v[field])}</b>
              <Ref
                ids={v.evidence?.[field] || v.refs}
                context={variantOf(v) + ' ' + metric + ' ' + display(v[field], unit)}
              />
            </div>
          ))}
          {similar.length === 1 && <small>暂无其他同代可对照数据。</small>}
        </div>
      ) : (
        <div>
          <small>资料状态　/　{d.status}</small>
          <p>
            {d.variant} · {d.supply || '请按具体供货规格核实，不计算跨层级倍率。'}
          </p>
          <Ref full ids={d.refs} />
        </div>
      )}
    </div>
  )
}
