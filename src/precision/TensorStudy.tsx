import { useState, useEffect, useRef } from 'react'
import { ArrowDownToLine, Upload, FileJson, RotateCcw, FileSpreadsheet } from 'lucide-react'
import { Elements, Field, Grid, labels, num } from './common'
import { schemes } from './specs'
import {
  demo,
  parseNpy,
  parseText,
  parseSample,
  record,
  fixture,
  maxBytes,
  size,
  shapeOf,
  type Sample,
} from './tensorInput'
import {
  ids,
  defaults,
  depth,
  views,
  grains,
  restoreStudy,
  saveStudy,
  version,
  type Metrics,
  type Analysis,
  type Settings,
  type View,
} from './study'
import './study.css'

function download(name: string, text: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
const pct = (v: number | null) => (v === null ? '未定义' : num(v * 100, 5) + '%')
function metrics(m: Metrics) {
  return (
    <Grid
      items={[
        ['均方根误差', num(m.rmse, 6)],
        ['相对 L₂', pct(m.relative)],
        ['最大绝对误差', num(m.max, 6)],
        ['余弦相似度', m.cosine === null ? '未定义' : num(m.cosine, 8)],
      ]}
    />
  )
}
export default function Study({
  format,
  view,
  onView,
}: {
  format: string
  view: View
  onView: (v: View) => void
}) {
  const [sample, setSample] = useState<Sample>(demo)
  const [config, setConfig] = useState<Settings>(() => defaults(format))
  const [shape, setShape] = useState('4 × 64'),
    [paste, setPaste] = useState('')
  const [invalid, setInvalid] = useState(''),
    [failed, setFailed] = useState('')
  const [result, setResult] = useState<Analysis>()
  const [busy, setBusy] = useState(false),
    [retry, restart] = useState(0)
  const file = useRef<HTMLInputElement>(null)
  const io = useRef(0)
  const n = depth(sample, config)
  const network = view !== 'tensor'
  const def = schemes[config.format]
  function replace(next: Sample, options?: Settings) {
    setResult(undefined)
    setSample(next)
    setShape(next.input.shape.join(' × '))
    setPaste('')
    setInvalid('')
    setConfig(options ?? { ...config, injection: 1, protect: [] })
  }
  function update(patch: Partial<Settings>) {
    setResult(undefined)
    setConfig({ ...config, ...patch })
  }
  function apply(x: unknown, source: string) {
    if (record(x) && 'schema' in x) {
      const saved = restoreStudy(x)
      replace(saved.sample, saved.config)
      onView(saved.view)
    } else replace(parseSample(x, source))
  }
  async function readFile(f?: File) {
    if (!f) return
    const seq = ++io.current
    setBusy(true)
    try {
      if (f.size > maxBytes) throw new Error('文件超过 6 MiB，请先截取有代表性的张量。')
      const b = await f.arrayBuffer()
      if (io.current !== seq) return
      if (f.name.toLowerCase().endsWith('.npy')) replace(parseNpy(b))
      else
        apply(
          parseText(new TextDecoder('utf-8', { fatal: true }).decode(b)),
          f.name.toLowerCase().endsWith('.json') ? 'JSON' : '文本 / CSV',
        )
    } catch (e) {
      if (io.current === seq) setInvalid((e as Error).message)
    } finally {
      if (io.current === seq) setBusy(false)
    }
  }
  function reshape() {
    try {
      const parsed = shapeOf(
        shape
          .trim()
          .split(/[×xX,，\s]+/)
          .map(Number),
      )
      if (size(parsed) !== sample.input.data.length) throw new Error('形状的乘积必须等于当前元素数量。')
      if (sample.layers && parsed.at(-1) !== sample.input.shape.at(-1))
        throw new Error('导入模型时最后一维必须与首层输入宽度一致。')
      replace({ ...sample, input: { ...sample.input, shape: parsed } }, config)
    } catch (e) {
      setInvalid((e as Error).message)
    }
  }
  useEffect(() => {
    const worker = new Worker(new URL('./study.worker.ts', import.meta.url), { type: 'module' })
    setFailed('')
    setResult(undefined)
    worker.onmessage = ({ data }) => {
      if (data.error) setFailed(data.error)
      else setResult(data.result)
      worker.terminate()
    }
    worker.onerror = () => {
      setFailed('计算线程载入失败，请重试。')
      worker.terminate()
    }
    worker.postMessage({ sample, config, network })
    return () => worker.terminate()
  }, [sample, config, network, retry])
  function save(snapshot: boolean) {
    if (result)
      download(
        'mikusilicon-' + (snapshot ? 'snapshot' : 'results') + '-' + view + '-' + version + '.json',
        saveStudy(sample, config, view, result, snapshot),
      )
  }
  return (
    <>
      <div className="pl-head">
        <h2>{views[view]}</h2>
        <span className="ps-badge">{sample.origin === 'demo' ? '内置样本' : '本地输入'} · 数值模拟</span>
        <span className="pl-grow" />
        <button
          className="pl-action"
          onClick={() => {
            io.current++
            setBusy(false)
            replace(demo(), defaults(format))
          }}
        >
          <RotateCcw />
          清除并重置
        </button>
        <button className="pl-action" disabled={!result} onClick={() => save(false)}>
          <ArrowDownToLine />
          下载结果
        </button>
        <button className="pl-action" disabled={!result} onClick={() => save(true)}>
          <FileJson />
          下载快照
        </button>
      </div>
      <div className="ps-data">
        <div className="pl-inline">
          <FileSpreadsheet size={21} />
          <strong>{sample.source}</strong>
          <code>{sample.input.shape.join(' × ')}</code>
          <small>
            {sample.input.data.length.toLocaleString()} 个值 · FP32
            {sample.layers ? ' · 导入 ' + n + ' 层权重' : ''}
          </small>
          <span className="pl-grow" />
          <input
            type="file"
            aria-label="张量或快照文件"
            ref={file}
            hidden
            accept=".json,.csv,.txt,.tsv,.npy"
            onChange={(e) => {
              void readFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <button className="btn primary" disabled={busy} onClick={() => file.current?.click()}>
            <Upload />
            {busy ? '正在读取…' : '导入张量 / 快照'}
          </button>
        </div>
        <div className="ps-privacy">
          CSV、JSON、NPY，最大 6 MiB · 1–4 维，最多 65,536 个值。仅在本页内存计算，不上传。链接不含输入。
          <b>快照含张量与权重原值</b>，结果文件仅保存配置和统计量。
        </div>
        <details>
          <summary>粘贴数据、修改形状或下载模型示例</summary>
          <div className="ps-input">
            <div>
              <Field label="粘贴无表头 CSV、JSON 数组或模型">
                <textarea
                  value={paste}
                  onChange={(e) => setPaste(e.target.value)}
                  rows={4}
                  placeholder={'1.5, 0.25, 4\n0.2, -3, 1'}
                />
              </Field>
              <button
                className="btn"
                onClick={() => {
                  try {
                    apply(parseText(paste), '粘贴')
                  } catch (e) {
                    setInvalid((e as Error).message)
                  }
                }}
              >
                载入粘贴值
              </button>
            </div>
            <div>
              <Field label="当前张量形状 · 最后一维为通道">
                <input value={shape} onChange={(e) => setShape(e.target.value)} />
              </Field>
              <div className="pl-inline">
                <button className="btn" onClick={reshape}>
                  应用形状
                </button>
                <button
                  className="pl-action"
                  onClick={() => download('example-layers.json', JSON.stringify(fixture, null, 2))}
                >
                  <ArrowDownToLine />
                  下载两层模型示例
                </button>
              </div>
              <small>
                NPY 需为 C 顺序 FP16 / FP32 / FP64 数组。非零输入幅度范围 1e−30 至 1e20。JSON 可提供 input
                和最多 12 个顺序线性层，权重布局 [输出, 输入]。模型最多 65,536 个参数，单次前向最多 400
                万次乘加。
              </small>
            </div>
          </div>
        </details>
      </div>
      {invalid && (
        <p className="pl-warning" role="alert">
          {invalid} 已保留上次有效输入。
        </p>
      )}
      <div className="pl-controls">
        <Field label="实验精度">
          <select
            value={config.format}
            onChange={(e) => {
              const next = defaults(e.target.value)
              update({ format: next.format, element: next.element, te: false, granularity: 'none' })
            }}
          >
            {ids.map((id) => (
              <option key={id} value={id}>
                {labels[id]}
              </option>
            ))}
          </select>
        </Field>
        <Elements
          id={config.format}
          value={config.element}
          onChange={(element) => update({ element, te: false })}
        />
        {!def && (
          <Field label="量化粒度">
            <select
              value={config.granularity}
              onChange={(e) => update({ granularity: e.target.value as Settings['granularity'] })}
            >
              {Object.entries(grains).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {config.format === 'mxfp8' && config.element === 'e4m3fn' && (
          <Field label="缩放因子策略">
            <select
              value={config.te ? 'te' : 'ocp'}
              onChange={(e) => update({ te: e.target.value === 'te' })}
            >
              <option value="ocp">OCP MX 1.0</option>
              <option value="te">TE 2.21</option>
            </select>
          </Field>
        )}
        {network && !sample.layers && (
          <>
            <Field label="示例网络层数">
              <select
                value={config.depth}
                onChange={(e) => {
                  const depth = Number(e.target.value)
                  update({
                    depth,
                    injection: Math.min(config.injection, depth),
                    protect: config.protect.filter((i) => i <= depth),
                  })
                }}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </Field>
            <Field label="每层增益">
              <select value={config.gain} onChange={(e) => update({ gain: Number(e.target.value) })}>
                {[0.25, 0.5, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 2].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="激活函数">
              <select
                value={config.activation}
                onChange={(e) => update({ activation: e.target.value as Settings['activation'] })}
              >
                <option value="linear">线性</option>
                <option value="relu">ReLU</option>
                <option value="tanh">tanh</option>
              </select>
            </Field>
          </>
        )}
        {view === 'propagation' && (
          <Field label="单次注入层">
            <select value={config.injection} onChange={(e) => update({ injection: Number(e.target.value) })}>
              {Array.from({ length: n }, (_, i) => (
                <option value={i + 1} key={i}>
                  L{i + 1}
                </option>
              ))}
            </select>
          </Field>
        )}
        <span className="pl-grow" />
        <a className="pl-action" href={'/formats/' + config.format}>
          {labels[config.format]} 规范 ↗
        </a>
      </div>
      {network && (
        <p className="pl-note">
          {sample.layers
            ? '使用文件中的 ' + n + ' 个顺序线性层，按激活函数计算 W·x + b。'
            : '使用固定示例网络。每层将 80% 当前通道与 20% 循环邻居加权，再乘增益和应用激活函数。未导入真实模型权重。'}{' '}
          参考路径用 FP32 输入和层输出，乘加在 binary64 中进行。仅量化层后激活值，权重与偏置保持
          FP32。结果不代表设备实测或任务精度。
        </p>
      )}
      {failed ? (
        <div role="alert" className="pl-warning">
          {failed}{' '}
          <button className="btn" onClick={() => restart(retry + 1)}>
            重试
          </button>
        </div>
      ) : result ? (
        view === 'tensor' ? (
          <TensorView result={result} sample={sample} />
        ) : (
          <NetworkView result={result} view={view} config={config} update={update} sample={sample} />
        )
      ) : (
        <p className="pl-note" role="status">
          正在本地计算，切换设置会中止前一次任务…
        </p>
      )}
      <p className="pl-note">
        相对 L₂ = ‖还原值 − 参考值‖₂ /
        ‖参考值‖₂。参考范数为零时相对误差未定义，任一向量为零时余弦未定义。离开分块实验或刷新会清除本地输入。导入
        v{version} 快照可重算。
      </p>
    </>
  )
}
function TensorView({ sample, result: r }: { sample: Sample; result: Analysis }) {
  const { data, shape } = sample.input
  const [probe, move] = useState(0)
  const index = Math.min(data.length - 1, probe)
  const bins = Math.min(192, data.length)
  const peaks = Array.from({ length: bins }, (_, i) => {
    const start = Math.floor((data.length * i) / bins),
      end = Math.floor((data.length * (i + 1)) / bins)
    let at = start,
      error = 0
    for (let j = start; j < end; j++)
      if (Math.abs(data[j] - r.values[j]) > error) {
        at = j
        error = Math.abs(data[j] - r.values[j])
      }
    return { start, end, at, error }
  })
  const coords = shape.map((dim, i) => Math.floor(index / size(shape.slice(i + 1))) % dim)
  return (
    <>
      {metrics(r.input)}
      <div className="ps-plot">
        <div className="pl-inline">
          <strong>绝对误差分布</strong>
          <small>
            {bins < data.length ? '按连续索引聚合成 192 组，取组内最大值' : '按元素顺序展示'} · 点击定位峰值
          </small>
          <span className="pl-grow" />
          <code>MAE {num(r.input.mae)}</code>
        </div>
        <div className="ps-bins">
          {peaks.map(({ start, end, at, error }) => (
            <button
              key={at}
              title={'#' + at + ' · ' + num(error)}
              aria-label={'定位元素 ' + at}
              aria-pressed={index >= start && index < end}
              onClick={() => move(at)}
            >
              <span style={{ height: (r.input.max ? (100 * error) / r.input.max : 0) + '%' }} />
            </button>
          ))}
        </div>
        <input
          className="ps-range"
          type="range"
          min={0}
          max={data.length - 1}
          value={index}
          aria-label="查看张量元素"
          onChange={(e) => move(Number(e.target.value))}
        />
        <div className="ps-axis">
          <span>0</span>
          <b>
            #{index} · [{coords.join(', ')}]
          </b>
          <span>{data.length - 1}</span>
        </div>
        <Grid
          items={[
            ['输入值', num(data[index], 9)],
            ['元素位型', <code>{r.codes[index]}</code>],
            ['有效缩放因子', num(r.scales[index], 9)],
            ['还原值', num(r.values[index], 9)],
            ['误差', num(r.values[index] - data[index], 8)],
          ]}
        />
      </div>
      <p className="pl-note">
        计算使用全部 {data.length.toLocaleString()} 项，按最后一维划分，共 {r.groups.toLocaleString()}{' '}
        个量化组。分块不跨行，末块按零补齐，统计时排除填充值。非零变零 {r.input.zeroed}{' '}
        项。输入和最终还原值统一舍入到 FP32。
      </p>
    </>
  )
}
type Curve = 'chain' | 'single' | 'local' | 'mixed'
function NetworkView({
  result: r,
  view,
  config: c,
  sample: s,
  update,
}: {
  result: Analysis
  view: View
  config: Settings
  sample: Sample
  update: (patch: Partial<Settings>) => void
}) {
  const [pick, select] = useState(99)
  const stages = r.stages
  // Switching out of tensor mode can briefly render the last tensor-only result.
  if (!stages.length) return <p role="status">正在计算各层输出…</p>
  const selected = Math.min(stages.length - 1, pick)
  const stage = stages[selected]
  const last = stages.at(-1)!
  const most = stages.reduce((a, b) => (a.final.rmse >= b.final.rmse ? a : b))
  const propagation = view === 'propagation'
  const curves: Curve[] = propagation ? ['chain', 'single', 'local'] : ['chain', 'mixed']
  const names: Record<Curve, string> = {
    chain: '逐层量化',
    single: '仅 L' + c.injection + ' 注入',
    local: '局部误差',
    mixed: '保留指定层',
  }
  const max = Math.max(...stages.flatMap((row) => curves.map((k) => row[k].rmse)))
  const peak = Math.max(...stages.map((row) => row.final.rmse))
  const x = (i: number) => (stages.length === 1 ? 50 : (100 * i) / (stages.length - 1))
  const y = (v: number) => (max ? 100 * (1 - v / max) : 100)
  function toggle(id: number) {
    update({
      protect: c.protect.includes(id)
        ? c.protect.filter((x) => x !== id)
        : [...c.protect, id].sort((a, b) => a - b),
    })
  }
  return (
    <>
      <Grid
        items={
          propagation
            ? [
                ['末层逐层 RMSE', num(last.chain.rmse)],
                ['末层单次 RMSE', num(last.single.rmse)],
                ['末层相对 L₂', pct(last.chain.relative)],
                ['末层余弦', last.chain.cosine === null ? '未定义' : num(last.chain.cosine, 7)],
              ]
            : [
                ['最高敏感层', !peak ? '无可测差异' : 'L' + most.layer],
                ['全量化 RMSE', num(last.chain.rmse)],
                ['混合策略 RMSE', num(last.mixed.rmse)],
                ['保留 FP32', c.protect.length + ' / ' + stages.length],
              ]
        }
      />
      {!propagation && (
        <>
          <div className="pl-inline">
            <strong>单层扰动后的末层误差</strong>
            <small>勾选要保留 FP32 的层，重新计算组合效果</small>
            <span className="pl-grow" />
            <button className="pl-action" disabled={!peak} onClick={() => update({ protect: [most.layer] })}>
              仅保留最高敏感层
            </button>
            <button
              className="pl-action"
              disabled={!c.protect.length}
              onClick={() => update({ protect: [] })}
            >
              清空选择
            </button>
          </div>
          <div className="pl-scroll">
            <table className="pl-table ps-layers">
              <thead>
                <tr>
                  <th>保留 FP32</th>
                  <th>本层 RMSE</th>
                  <th>末层 RMSE</th>
                  <th>末层相对 L₂</th>
                  <th>末层余弦</th>
                </tr>
              </thead>
              <tbody>
                {stages.map((row) => (
                  <tr key={row.layer} data-current={c.protect.includes(row.layer)}>
                    <th>
                      <label>
                        <input
                          type="checkbox"
                          checked={c.protect.includes(row.layer)}
                          onChange={() => toggle(row.layer)}
                        />{' '}
                        L{row.layer} {s.layers?.[row.layer - 1]?.name}
                      </label>
                    </th>
                    <td>{num(row.local.rmse, 5)}</td>
                    <td>
                      <span className="pl-bar">
                        <i style={{ width: (peak ? (100 * row.final.rmse) / peak : 0) + '%' }} />
                      </span>
                      {num(row.final.rmse, 5)}
                    </td>
                    <td>{pct(row.final.relative)}</td>
                    <td>{row.final.cosine === null ? '—' : num(row.final.cosine, 6)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="pl-note">
            每行只在该层后量化一次，其余层保留 FP32，用最终输出 RMSE
            衡量敏感性。并列时取首个最高值。下图独立重算保留策略，单层误差不能直接相加。
          </p>
        </>
      )}
      <div className="ps-plot">
        <div className="pl-inline">
          <strong>各层输出误差 · RMSE</strong>
          <span className="pl-grow" />
          {curves.map((k) => (
            <span className={'ps-line-key ps-' + k} key={k}>
              {names[k]}
            </span>
          ))}
        </div>
        <div className="ps-network">
          {[1, 0.75, 0.5, 0.25, 0].map((t) => (
            <span key={t} className="ps-gridline" style={{ top: (1 - t) * 100 + '%' }}>
              <em>{num(t * max, 3)}</em>
            </span>
          ))}
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
            {curves.map((k) => (
              <polyline
                key={k}
                className={'ps-' + k}
                points={stages.map((row, i) => x(i) * 10 + ',' + y(row[k].rmse) * 2).join(' ')}
                fill="none"
                stroke="currentColor"
                strokeWidth={2.4}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {stages.map((row, i) => (
            <button
              key={i}
              aria-label={'查看第 ' + (i + 1) + ' 层误差'}
              aria-pressed={selected === i}
              style={{ left: x(i) + '%', width: Math.min(60, 94 / Math.max(1, stages.length - 1)) + '%' }}
              onFocus={() => select(i)}
              onMouseEnter={() => select(i)}
              onClick={() => select(i)}
            >
              <b>L{i + 1}</b>
              {curves.map((k) => (
                <i key={k} className={'ps-' + k} style={{ top: y(row[k].rmse) + '%' }} />
              ))}
            </button>
          ))}
        </div>
        <div className="pl-inline">
          <strong>
            L{stage.layer} {s.layers?.[selected]?.name}
          </strong>
          {curves.map((k) => (
            <span key={k} className={'ps-line-key ps-' + k}>
              {names[k]} <code>{num(stage[k].rmse, 6)}</code>
            </span>
          ))}
        </div>
      </div>
      {propagation && (
        <p className="pl-note">
          逐层量化会把上层的还原结果继续传给下一层。单次注入只在指定层后执行一次量化。局部误差在每一层分别从参考路径开始计算，不累计上游扰动。
        </p>
      )}
    </>
  )
}
