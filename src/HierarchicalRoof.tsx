import { useEffect, useRef, useState } from 'react'
import { Download, Upload, Plus, Trash2 } from 'lucide-react'
import { get, patch } from './ui'
import {
  example,
  estimate,
  loadBundle,
  loadPoints,
  packPoints,
  point,
  tiers,
  titles,
  traffic,
  type Bundle,
  type Counter,
  type Point,
  type Tier,
} from './hierRoof'
import './hierRoof.css'
const fmt = (v: number | null) =>
  v === null ? '未采集' : v === Infinity ? '零流量' : v === 0 ? '0' : String(Number(v.toPrecision(5)))
const raw = (key: string, defaultValue?: number) =>
  get(key, defaultValue === undefined ? '' : String(defaultValue)).trim()
const read = (key: string, defaultValue?: number) =>
  raw(key, defaultValue) ? Number(raw(key, defaultValue)) : NaN
type Props = { peak: number; bw: number; intensity: number; device: string; metric?: string }
function Chart({
  tier,
  peak,
  bw,
  ai,
  points,
  picked,
  select,
}: {
  tier: Tier
  peak: number
  bw: number
  ai: number
  points: Point[]
  picked: number
  select: (i: number) => void
}) {
  const ridge = (peak * 1000) / bw,
    mark = Math.min(peak, (ai * bw) / 1000)
  const pts = points.flatMap((p, i) => {
    const x = p.intensities[tier]
    return x && Number.isFinite(x) ? [{ x, y: p.throughput, i, p }] : []
  })
  const min = Math.floor(Math.log10(Math.min(ridge / 8, ai || ridge, ...pts.map((p) => p.x)))) - 0.1
  const max = Math.ceil(Math.log10(Math.max(ridge * 4, ai, ...pts.map((p) => p.x)))) + 0.1
  const bottom = Math.log10(Math.min((10 ** min * bw) / 1000, ...pts.map((p) => p.y))) - 0.15
  const top = Math.log10(Math.max(peak, ...pts.map((p) => p.y))) + 0.32
  const x = (v: number) => 62 + (240 * (Math.log10(v) - min)) / (max - min)
  const y = (v: number) => 16 + (124 * (top - Math.log10(v))) / (top - bottom)
  const ticks = (a: number, b: number) =>
    Array.from(
      { length: 1 + Math.floor((Math.floor(b) - Math.ceil(a)) / Math.max(1, Math.ceil((b - a) / 3))) },
      (_, k) => Math.ceil(a) + k * Math.max(1, Math.ceil((b - a) / 3)),
    )
  const label = (v: number) => (Math.abs(v) > 3 ? '1e' + v : String(10 ** v))
  return (
    <div className="hr-chart">
      <h3>
        {titles[tier]} <small>{fmt(bw)} GB/s</small>
      </h3>
      <svg
        viewBox="0 0 326 180"
        role="img"
        aria-label={titles[tier] + ' 独立流量 Roofline，转折点 ' + fmt(ridge) + ' FLOP/B'}
      >
        {ticks(bottom, top).map((t) => (
          <g key={t}>
            <line x1={62} y1={y(10 ** t)} x2={302} y2={y(10 ** t)} />
            <text x={53} y={y(10 ** t) + 4} textAnchor="end">
              {label(t)}
            </text>
          </g>
        ))}
        {ticks(min, max).map((t) => (
          <g key={t}>
            <line x1={x(10 ** t)} x2={x(10 ** t)} y1={16} y2={140} />
            <text x={x(10 ** t)} y={156} textAnchor="middle">
              {label(t)}
            </text>
          </g>
        ))}
        <text x="7" y="10">
          TFLOP/s
        </text>
        <text x="299" y="176" textAnchor="end">
          {titles[tier]} FLOP/B
        </text>
        <path
          d={'M62 ' + y((10 ** min * bw) / 1000) + ' L' + x(ridge) + ' ' + y(peak) + ' H302'}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.5}
        />
        <path d={'M' + x(ridge) + ' ' + y(peak) + 'V140'} stroke="var(--muted)" strokeDasharray="3 4" />
        {ai > 0 && (
          <circle r={5} cx={x(ai)} cy={y(mark)} fill="var(--panel)" stroke="var(--accent)" strokeWidth={2.5} />
        )}
        {pts.map(({ x: a, y: b, i, p }) => (
          <g
            key={i}
            transform={'translate(' + x(a) + ' ' + y(b) + ')'}
            onClick={() => select(i)}
            style={{ cursor: 'pointer' }}
          >
            <title>
              {p.name} · {fmt(a)} FLOP/B · {fmt(b)} TFLOP/s
            </title>
            <rect
              x="-5"
              y="-5"
              width="10"
              height="10"
              rx={1}
              fill={i === picked ? 'var(--warning)' : 'var(--muted)'}
            />
            {i === picked && (
              <text x={8} y={-6}>
                #{i + 1}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div>
        <small>本层转折点</small>
        <code>{fmt(ridge)} FLOP/B</code>
      </div>
      <div>
        <small>本层理论上界</small>
        <code>{fmt(mark)} TFLOP/s</code>
      </div>
    </div>
  )
}
function download(bundle: Bundle) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }))
  a.download = 'operators-' + bundle.device + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const editorKeys = ['hrName', 'hrEnv', 'hrFlops', 'hrTime', ...traffic.map((x) => 'hr_' + x)]
const clearEditor = Object.fromEntries(editorKeys.map((k) => [k, '']))
function error(e: unknown) {
  return e instanceof Error ? e.message : '输入无效，请检查。'
}
export default function HierarchicalRoof({ peak, bw, intensity, device, metric = 'custom' }: Props) {
  const scope = { device, metric },
    stamp = device + '|' + metric
  const token = useRef(stamp)
  useEffect(() => {
    token.current = stamp
    return () => {
      token.current = ''
    }
  }, [stamp])
  const [message, setMessage] = useState('')
  const [picked, select] = useState(0)
  const oldInputs = get('hrOwner') && get('hrOwner') !== stamp && editorKeys.some((k) => !!raw(k))
  const oldMemory = get('hrDevice') && get('hrDevice') !== device
  const refs = oldMemory
    ? { l2bw: 20000, l1bw: 60000, l2ai: 30, l1ai: 12 }
    : { l2bw: read('l2bw', 20000), l1bw: read('l1bw', 60000), l2ai: read('l2ai', 30), l1ai: read('l1ai', 12) }
  const bandwidths = { dram: bw, l2: refs.l2bw, l1: refs.l1bw },
    ais = { dram: intensity, l2: refs.l2ai, l1: refs.l1ai }
  const stored = get('hrPoints').trim()
  let bundle: Bundle = { ...scope, version: 1, operators: [] },
    problem = ''
  if (stored)
    try {
      bundle = loadPoints(stored, scope)
    } catch (e) {
      problem = error(e)
    }
  const setPoints = (b: Bundle) => {
    const text = JSON.stringify(b)
    if (text.length > 12000 || b.operators.length > 12) throw new Error('最多保留 12 个点，请先移除部分算子。')
    patch({ hrPoints: b.operators.length ? packPoints(b) : '', ...clearEditor, hrOwner: '', hrKind: '' })
    select(Math.max(0, b.operators.length - 1))
    setMessage('')
  }
  function clear() {
    setPoints({ ...scope, version: 1, operators: [] })
  }
  function upload() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        if (file.size > 32768) throw new Error('文件超过 32 KiB。')
        const b = loadBundle(await file.text(), scope)
        if (token.current !== stamp) throw new Error('加载期间设备或精度已变化，请重新选择文件。')
        setPoints(b)
      } catch (e) {
        setMessage(error(e))
      }
    }
    input.click()
  }
  function field(key: string, label: string, def?: number, text = false) {
    const memory = def !== undefined
    const value =
      memory && oldMemory ? String(def) : !memory && oldInputs ? '' : text ? get(key) : raw(key, def)
    return (
      <label>
        {label}
        <input
          type={text ? 'text' : 'number'}
          min={text ? undefined : 0}
          step={text ? undefined : 'any'}
          maxLength={text ? (key === 'hrName' ? 64 : 200) : undefined}
          data-snapshot={key}
          aria-label={label}
          value={value}
          onChange={(e) => {
            setMessage('')
            patch({
              ...(memory
                ? { ...(oldMemory ? refs : {}), hrDevice: device }
                : { ...(oldInputs ? clearEditor : {}), hrOwner: stamp }),
              [key]: text ? e.target.value : e.target.value || ' ',
            })
          }}
        />
      </label>
    )
  }
  function add() {
    try {
      if (oldInputs || problem) throw new Error('请先清除不匹配的数据。')
      const p: Counter = {
        name: raw('hrName'),
        environment: raw('hrEnv'),
        flops: read('hrFlops'),
        timeUs: read('hrTime'),
        kind: get('hrKind', 'measurement') === 'measurement' ? 'measurement' : 'example',
      }
      for (const k of traffic) if (raw('hr_' + k)) p[k] = read('hr_' + k)
      point(p, peak, bandwidths)
      setPoints({ ...bundle, operators: [...bundle.operators, p] })
    } catch (e) {
      setMessage(error(e))
    }
  }
  let result,
    points: Point[] = [],
    invalid = ''
  try {
    if (!get('ai', '100').trim()) throw new Error('请在上方填写显存算术强度。')
    result = estimate(peak, bandwidths, ais)
    points = bundle.operators.map((o) => point(o, peak, bandwidths))
  } catch (e) {
    invalid = error(e)
  }
  const active = Math.min(picked, points.length - 1)
  return (
    <section className="hr-study">
      <div className="row between">
        <h2>分层 Roofline</h2>
        <button className="btn" onClick={() => patch({ l1bw: '', l2bw: '', l1ai: '', l2ai: '', hrDevice: '' })}>
          恢复缓存示例
        </button>
      </div>
      <p>
        显存沿用上方参数。L2 和 L1 默认为<b>演示数值</b>
        ，请按目标设备的测试带宽与同一算子的分层流量修改。每层独立计算强度，不用显存流量代替缓存流量。
      </p>
      <div className="hr-fields">
        {field('l2bw', 'L2 带宽 · GB/s', 20000)}
        {field('l2ai', 'L2 强度 · FLOP/B', 30)}
        {field('l1bw', 'L1 带宽 · GB/s', 60000)}
        {field('l1ai', 'L1 强度 · FLOP/B', 12)}
      </div>
      <input type="hidden" data-snapshot="hrDevice" value={device} readOnly />
      {stored && <input type="hidden" data-snapshot="hrPoints" value={stored} readOnly />}
      {oldMemory && <p className="warn">已切换硬件，先前缓存参数不参与本次计算，当前为示例。</p>}
      {invalid && (
        <p role="alert" className="warn">
          {invalid}
        </p>
      )}
      {result && !invalid && (
        <>
          <div className="hr-summary">
            <span>输入强度下的综合上界</span>
            <strong>{fmt(result.bound)} TFLOP/s</strong>
            <span>潜在限制 · {result.limiting}</span>
          </div>
          <div className="hr-plots">
            {tiers.map((t) => (
              <Chart
                tier={t}
                key={t}
                peak={peak}
                bw={bandwidths[t]}
                ai={ais[t]}
                points={points}
                picked={active}
                select={select}
              />
            ))}
          </div>
          <small>
            各图独立双对数坐标。○ 输入强度对应的上界　■
            导入或填写的算子　虚线为转折点。零强度、零流量或未采集的点不显示在对数图内。
          </small>
        </>
      )}
      <div className="row between">
        <h3>算子计时与流量</h3>
        <div className="row">
          <button className="btn" onClick={() => download(example(scope))}>
            <Download />
            JSON 模板
          </button>
          <button className="btn" onClick={upload}>
            <Upload />
            导入算子 JSON
          </button>
          {(stored || oldInputs) && (
            <button className="btn" onClick={clear}>
              清空算子
            </button>
          )}
        </div>
      </div>
      <p className="hr-note">
        变体 <code>{device}</code> · 口径 <code>{metric}</code>
        。导入会替换当前算子列表。算子名、环境和计数会写入 URL 与分享快照，请勿输入机密内容。
      </p>
      {problem || oldInputs ? (
        <p role="alert" className="warn">
          {problem || '编辑中的数据属于另一设备或精度，已隔离。'} 可切回原选项或清空算子。
        </p>
      ) : (
        <>
          <input type="hidden" data-snapshot="hrOwner" readOnly value={get('hrOwner') || stamp} />
          <details className="hr-editor">
            <summary>手动录入算子点</summary>
            <p>
              填入同一时间窗内的总 FLOP、耗时与读写字节数。没有采集的层留空，明确未读或未写才填
              0。至少一个层级需有非零流量。
            </p>
            <div className="hr-fields">
              {field('hrName', '算子名', undefined, true)}
              {field('hrEnv', '测试环境与来源', undefined, true)}
              {field('hrFlops', '算子总 FLOP')}
              {field('hrTime', '耗时 · μs')}
            </div>
            <div className="hr-fields hr-traffic">
              {tiers
                .flatMap((t) => [
                  field('hr_' + t + 'Read', titles[t] + ' 读取 · B'),
                  field('hr_' + t + 'Write', titles[t] + ' 写入 · B'),
                ])
                .map((el, i) => (
                  <div key={i}>{el}</div>
                ))}
            </div>
            <div className="row">
              <label>
                数据性质{' '}
                <select
                  data-snapshot="hrKind"
                  value={get('hrKind', 'measurement') === 'measurement' ? 'measurement' : 'example'}
                  onChange={(e) => patch({ hrKind: e.target.value })}
                >
                  <option value="measurement">用户测量输入</option>
                  <option value="example">演示，非实测</option>
                </select>
              </label>
              <button className="btn primary" onClick={add}>
                <Plus />
                添加算子点
              </button>
            </div>
          </details>
        </>
      )}
      {message && (
        <p role="alert" className="warn">
          {message}
        </p>
      )}
      {points.length ? (
        <>
          <div className="hr-table">
            <table>
              <thead>
                <tr>
                  <th>算子</th>
                  <th>耗时 μs</th>
                  <th>吞吐 TFLOP/s</th>
                  {tiers.map((t) => (
                    <th key={t}>{titles[t]} FLOP/B</th>
                  ))}
                  <th>上界 TFLOP/s</th>
                  <th>限制层</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p, i) => (
                  <tr key={i} data-active={i === active}>
                    <th>
                      <button onClick={() => select(i)}>
                        #{i + 1} {p.name}
                      </button>
                      <small>{p.kind === 'example' ? '演示，非实测' : '用户测量输入'}</small>
                    </th>
                    <td>{fmt(p.timeUs)}</td>
                    <td>{fmt(p.throughput)}</td>
                    {tiers.map((t) => (
                      <td key={t}>{fmt(p.intensities[t])}</td>
                    ))}
                    <td>
                      {fmt(p.bound)}
                      {!p.complete ? '（部分）' : ''}
                    </td>
                    <td>{p.limiting}</td>
                    <td>
                      <button
                        aria-label={'移除算子 ' + p.name}
                        onClick={() =>
                          setPoints({ ...bundle, operators: bundle.operators.filter((_, k) => k !== i) })
                        }
                      >
                        <Trash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hr-note">
            #{active + 1} {points[active].environment} · {fmt(points[active].flops)} FLOP ·{' '}
            {tiers
              .map(
                (t) =>
                  titles[t] +
                  ' ' +
                  (points[active].bytes[t] === null ? '未采集' : fmt(points[active].bytes[t]) + ' B'),
              )
              .join(' / ')}
          </p>
          {points.some((p) => p.throughput > p.bound * (1 + 1e-9)) && (
            <p className="warn">
              有算子超出当前模型上界。请核对测量时间窗、带宽、峰值、流量和稀疏等效运算的口径。
            </p>
          )}
          {location.href.length > 6000 && (
            <p className="warn">当前链接过长，部分服务可能拒绝打开。请同时导出 JSON 以便留存或分享。</p>
          )}
          <div>
            <button className="btn" onClick={() => download(bundle)}>
              导出当前算子 JSON
            </button>
          </div>
        </>
      ) : (
        !problem && !stored && <small>暂无算子记录。可用手工计时数据，或下载当前变体的示例模板再导入。</small>
      )}
      <p>
        第 i 层强度 Iᵢ = FLOP / (读 + 写)ᵢ，转折点为 1000 × 峰值 / Bᵢ。综合上界取峰值与各层 Bᵢ × Iᵢ / 1000
        的最小值，单位 TFLOP/s。实测点纵坐标为 FLOP / 耗时 μs / 10⁶。未采集层不参与最小值，部分上界可能偏松。
        <a href="https://docs.nvidia.com/nsight-compute/NsightCompute/" target="_blank" rel="noreferrer">
          Nsight Compute 分层 Roofline ↗
        </a>
      </p>
    </section>
  )
}
