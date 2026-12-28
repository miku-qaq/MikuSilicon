import { useMemo, useState, type PointerEvent } from 'react'
import { ArrowDownToLine, ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'
import { schemes, scalars } from './specs'
import {
  cols,
  custom,
  generate,
  quantize,
  type Quantized,
  type Recipe,
  type Granularity,
  type Distribution,
} from './quantize'
import { Elements, Field, Footer, Grid, Group, Header, labels, num, pick, scaleText, useLab } from './common'
import { encode } from './codec'

const datasets: Record<Distribution, string> = {
  normal: '标准正态',
  uniform: '均匀分布',
  ramp: '等距序列',
  channels: '通道幅度分层',
  manual: '手动输入',
}
const scaleNames: Record<Granularity, string> = {
  none: '不缩放',
  tensor: '整张量',
  token: '逐 Token',
  channel: '逐通道',
  block: '逐块',
}
const rules = { default: '默认规则', amax: '峰值 / 最大值', ceil: '向上取 2 的幂', floor: '按指数差取幂' }
const choices = [
  ...Object.keys(schemes),
  ...Object.keys(scalars).filter((id) => scalars[id].shape !== 'unsigned'),
]
const examples = ['bf16', 'e4m3fn', 'mxfp8', 'mxfp4', 'nvfp4', 'hifloat4']
const label = (q: Quantized) => {
  const main = labels[q.recipe.id]
  if (q.recipe.experiment) return main + ' · 自定义'
  if (q.scheme === 'scalar') return main + (q.granularity === 'none' ? '' : ' · ' + scaleNames[q.granularity])
  return (
    main +
    (schemes[q.recipe.id].elements.length > 1 ? ' · ' + labels[q.payload] : '') +
    (q.recipe.te ? ' · TE' : '')
  )
}
function formula(q: Quantized) {
  const id = q.recipe.id
  const rule = q.recipe.experiment?.rule
  if (rule && rule !== 'default')
    return (
      '按“' +
      rules[rule] +
      '”规则以参考精度计算块级缩放因子。' +
      (q.scheme === 'nv' ? '张量级缩放因子保持不变。' : '')
    )
  if (q.scheme === 'nv')
    return '张量级缩放因子 g = amax(张量) / 2688，以 FP32 存储。块级缩放因子 s = E4M3FN(amax(块) / (6g))。还原值为 q × s × g。若 s 舍入为零，整块归零。'
  if (q.scheme === 'hi')
    return '按论文算法 1 先转 BF16。块级缩放因子 s 用 E6M2 编码。每 8 项和每 4 项分别按阈值 4 和 2 确定微指数 a 和 b。还原值为 q × s × 2^(a+b)。'
  if (q.scheme === 'mx') {
    const text = q.recipe.te
      ? 'Transformer Engine 2.21 规则，块级缩放因子 s = 2^⌈log₂(amax / 448)⌉。'
      : 'OCP MX §6.3 的参考规则，块级缩放因子 s = 2^(⌊log₂ amax⌋ − ⌊log₂ 元素上界⌋)。'
    return (
      text + '指数钳到 [−127, 127]。' + (id === 'mxint8' ? '元素采用对称补码，隐式缩放因子为 1/64。' : '')
    )
  }
  if (q.granularity === 'none') return '直接将输入舍入到 ' + labels[id] + '，有效缩放因子为 1。'
  return '每组的缩放因子 s = amax / 元素正上界。量化 x / s，反量化 q × s。采用零点 0 的参考策略。'
}
function inspectScales(q: Quantized) {
  const r = q.rows[0]
  if (q.recipe.experiment && q.recipe.experiment.rule !== 'default') return undefined
  return q.scheme === 'hi'
    ? scalars.e6m2
    : q.scheme === 'nv'
      ? scalars.e4m3fn
      : q.scheme === 'mx' && r
        ? scalars.e8m0
        : undefined
}
function line(x: number, y: number) {
  return 'M' + x + ' 31V' + y
}
function Tensor({
  q,
  selected,
  setSelected,
}: {
  q: Quantized
  selected: number
  setSelected: (i: number) => void
}) {
  const [hover, setHover] = useState<number>()
  const i = Math.min(hover ?? selected, q.rows.length - 1)
  const r = q.rows[i]
  const rows = q.rows
  const n = rows.length
  const { max, maxError, paths, boundaries } = useMemo(() => {
    const max = rows.reduce(
      (a, b) => Math.max(a, Math.abs(b.original), Number.isFinite(b.restored) ? Math.abs(b.restored) : 0),
      0,
    )
    const maxError = rows.reduce((a, b) => Math.max(a, Number.isFinite(b.error) ? Math.abs(b.error) : 0), 0)
    const paths = (['original', 'restored', 'error'] as const).map((name) => {
      const range = name === 'error' ? maxError : max
      return {
        name,
        d: rows
          .map((p, j) =>
            line(
              ((j + 0.5) * 1000) / n,
              31 - 29 * (Number.isFinite(p[name]) ? p[name] / (range || 1) : Math.sign(p[name])),
            ),
          )
          .join(' '),
      }
    })
    const boundaries = rows.flatMap((_, j) => {
      if (j === 0) return []
      const major = j % cols === 0
      const isBlock = q.granularity === 'block' && j % q.block === 0
      const micro = q.scheme === 'hi' && j % 4 === 0
      return major || isBlock || micro ? [{ index: j, major, minor: !major && !isBlock }] : []
    })
    return { max, maxError, paths, boundaries }
  }, [q, rows, n])
  const points = rows.map((p, j) => (p.group === r.group ? j : -1)).filter((k) => k >= 0)
  const marker = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    return Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - box.left) * n) / box.width)))
  }
  const scaleSpec = inspectScales(q)
  const scaleCode = scaleSpec ? encode(scaleSpec, r.local) : null
  return (
    <>
      <div className="pl-inline">
        <strong>张量剖面</strong>
        <small>
          {n} 个值 · {q.granularity === 'none' ? '独立编码' : q.groups + ' 组'}
          {q.granularity === 'block' ? ' · 块长 ' + q.block : ''}
        </small>
        <span className="pl-grow" />
        <div className="pl-twins">
          <button aria-label="上一个元素" disabled={i === 0} onClick={() => setSelected(i - 1)}>
            <ChevronLeft />
          </button>
          <code>#{i}</code>
          <button aria-label="下一个元素" disabled={i >= n - 1} onClick={() => setSelected(i + 1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="pl-bars">
        <div className="pl-bars-labels">
          {['原始值', '还原值', '误差'].map((v, j) => (
            <span key={v}>
              {v}
              <small>±{num(j === 2 ? maxError : max, 3)}</small>
            </span>
          ))}
        </div>
        <div
          className="pl-bars-plot"
          role="slider"
          tabIndex={0}
          aria-label="张量元素索引"
          aria-valuetext={
            '索引 ' + i + '，有效缩放因子 ' + num(r.scale, 9) + '，还原值 ' + num(r.restored, 9)
          }
          aria-valuenow={i}
          aria-valuemin={0}
          aria-valuemax={n - 1}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') setHover(marker(e))
          }}
          onPointerDown={(e) => {
            setHover(undefined)
            setSelected(marker(e))
          }}
          onPointerLeave={() => setHover(undefined)}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
              e.preventDefault()
              setHover(undefined)
              setSelected(
                Math.min(n - 1, Math.max(0, i + (['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1))),
              )
            }
          }}
        >
          {points.map((k) => (
            <div className="pl-region" key={k} style={{ left: (100 * k) / n + '%', width: 100 / n + '%' }} />
          ))}
          {boundaries.map((b) => (
            <div
              className={'pl-boundary ' + (b.major ? 'pl-major' : b.minor ? 'pl-minor' : '')}
              key={b.index}
              style={{ left: (100 * b.index) / n + '%' }}
            />
          ))}
          {paths.map(({ name, d }) => (
            <svg
              key={name}
              className={'pl-' + name}
              width="100%"
              height="62"
              viewBox="0 0 1000 62"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 31H1000" stroke="currentColor" opacity=".4" />
              <path d={d} stroke="currentColor" strokeWidth={Math.min(24, 720 / n)} fill="none" />
            </svg>
          ))}
          <div className="pl-probe" style={{ left: ((i + 0.5) * 100) / n + '%' }} />
        </div>
      </div>
      <Grid
        items={[
          ['原始值 #' + i, num(r.original, 9)],
          ['归一化值', num(r.normalized, 9)],
          ['元素位型', <code>{r.code}</code>],
          ['还原值', num(r.restored, 9)],
          ['有符号误差', num(r.error, 7)],
        ]}
      />
      <p className="pl-equation">
        <span>第 {r.group + 1} 组</span>
        <span>
          {scaleText(q, r)}{' '}
          {scaleCode && (
            <code>
              ({scaleSpec!.name} {scaleCode})
            </code>
          )}
        </span>
        <strong>
          {num(r.element, 9)} × {num(r.scale, 9)} ≈ {num(r.restored, 9)}
        </strong>
      </p>
      <p className="pl-note">
        {formula(q)} 图中底色标出共享缩放因子的元素，误差单独定标。
        {q.scheme === 'hi' ? '细虚线为微指数分组。' : ''}
        点按数据列可固定位置。
      </p>
    </>
  )
}
function download(q: Quantized) {
  const columns = [
    'index',
    'input',
    'group',
    'global',
    'local',
    'micro8',
    'micro4',
    'scale',
    'normalized',
    'code',
    'element',
    'restored',
    'error',
  ]
  const csv = [
    columns.join(','),
    ...q.rows.map((r, i) =>
      [
        i,
        r.original,
        r.group,
        q.global,
        r.local,
        r.micro8,
        r.micro4,
        r.scale,
        r.normalized,
        '0b' + r.code,
        r.element,
        r.restored,
        r.error,
      ].join(','),
    ),
  ].join('\r\n')
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  anchor.download = q.recipe.id + '-quantization.csv'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(anchor.href), 1000)
}
function Focused({
  q,
  comparisons,
  selected,
  setSelected,
  choose,
}: {
  q: Quantized
  comparisons: Quantized[]
  selected: number
  setSelected: (i: number) => void
  choose: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const worst = Math.max(...comparisons.filter((c) => Number.isFinite(c.rmse)).map((c) => c.rmse), 0)
  return (
    <>
      {!Number.isFinite(q.max) && (
        <p className="pl-warning" role="alert">
          存在溢出的元素，图中超界柱显示到边缘，统计量包含无穷。可缩小输入幅值或切换为分块缩放。
        </p>
      )}
      <Tensor q={q} selected={selected} setSelected={setSelected} />
      <div className="pl-inline">
        <strong>同一输入的误差对比</strong>
        <small>选择方案名以查看张量</small>
        <span className="pl-grow" />
        <button className="pl-action" onClick={() => download(q)}>
          <ArrowDownToLine />
          导出当前 CSV
        </button>
      </div>
      <div className="pl-scroll">
        <table className="pl-table">
          <thead>
            <tr>
              <th>方案</th>
              <th>均方根误差</th>
              <th>平均绝对误差</th>
              <th>最大绝对误差</th>
              <th>非零变零</th>
            </tr>
          </thead>
          <tbody>
            {comparisons.map((c) => (
              <tr key={label(c)} data-current={c === q}>
                <th>
                  {c === q ? (
                    <strong>{label(c)}</strong>
                  ) : (
                    <button onClick={() => choose(c.recipe.id)}>{label(c)}</button>
                  )}
                </th>
                <td>
                  <span className="pl-bar">
                    <i
                      style={{
                        width: (Number.isFinite(c.rmse) ? (worst ? (100 * c.rmse) / worst : 0) : 100) + '%',
                      }}
                    />
                  </span>
                  {num(c.rmse, 5)}
                </td>
                <td>{num(c.mae, 5)}</td>
                <td>{num(c.max, 5)}</td>
                <td>
                  {c.zeroed} / {q.rows.length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="pl-raw" onToggle={(e) => setExpanded(e.currentTarget.open)}>
        <summary>逐元素数据与缩放因子</summary>
        <div className="pl-scroll">
          <table className="pl-table">
            <thead>
              <tr>
                <th>索引</th>
                <th>原始值</th>
                <th>组</th>
                <th>缩放因子</th>
                <th>位型</th>
                <th>还原值</th>
                <th>误差</th>
              </tr>
            </thead>
            <tbody>
              {expanded &&
                q.rows.map((r, i) => (
                  <tr key={i} data-current={selected === i}>
                    <th>
                      <button onClick={() => setSelected(i)}>#{i}</button>
                    </th>
                    <td>{num(r.original, 9)}</td>
                    <td>{r.group + 1}</td>
                    <td>{scaleText(q, r)}</td>
                    <td>{r.code}</td>
                    <td>{num(r.restored, 9)}</td>
                    <td>{num(r.error, 7)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="pl-note">
        输入按 FP32 解析，每行 64 个通道，每行代表一个
        Token。末块不足按零补齐，误差统计排除填充项。除明确写出的格式转换外使用 binary64 计算。HiFloat8
        取中点远离零，其余取偶。全零 MX 块的缩放因子取
        1。这里只比较量化误差，未模拟张量核的排布、乘加、随机舍入或训练收敛。
      </p>
    </>
  )
}
function calculate(state: Record<string, string>, recipe: Recipe, kind: Distribution) {
  const seed = kind === 'ramp' ? 1 : Number(state.seed),
    peak = Number(state.outlier)
  if (
    kind !== 'manual' &&
    (!Number.isInteger(seed) ||
      seed < 1 ||
      seed > 2147483647 ||
      !state.outlier.trim() ||
      !Number.isFinite(peak) ||
      Math.abs(peak) > 1e8 ||
      (peak !== 0 && Math.abs(peak) < 1e-30))
  )
    throw new Error('种子取 1 至 2147483647 的整数，离群值非零幅度在 1e−30 到 1e8 之间。')
  const data = kind === 'manual' ? custom(state.data) : generate(kind, seed, peak)
  const q = quantize(data, recipe)
  const comparisons = [
    q,
    ...examples.map((id) => quantize(data, { id })).filter((c) => label(c) !== label(q)),
  ]
  return { q, comparisons }
}
export default function Scaling({ format, standalone }: { format: string; standalone?: boolean }) {
  const fallback = choices.includes(format) ? format : format === 'e6m2' ? 'hifloat4' : 'mxfp8'
  const { state, update, reset } = useLab({
    id: fallback,
    element: '',
    mode: 'standard',
    kind: 'normal',
    seed: '39',
    outlier: '12',
    data: '0 0.25 0.5 1 1.5 2 3 6',
    granularity: 'none',
    width: '',
    rule: 'default',
    te: '0',
    index: '5',
  })
  const id = pick(state.id, choices, fallback),
    def = schemes[id]
  const element = def ? pick(state.element, def.elements, def.elements[0]) : id
  const canTE = id === 'mxfp8' && element === 'e4m3fn'
  const granularity = pick(state.granularity, Object.keys(scaleNames) as Granularity[], 'none')
  const kind = pick(state.kind, Object.keys(datasets) as Distribution[], 'normal')
  const customMode = state.mode === 'experimental'
  const customizable = (!!def && id !== 'hifloat4') || (!def && granularity === 'block')
  const width = pick(state.width, ['4', '8', '16', '32', '64'], String(def?.block ?? 16))
  const rule = pick(state.rule, Object.keys(rules) as (keyof typeof rules)[], 'default')
  const experimental = customMode && customizable
  const recipe: Recipe = {
    id,
    element,
    granularity,
    te: canTE && state.te === '1' && (!experimental || rule === 'default'),
    experiment: experimental ? { width: Number(width), rule } : undefined,
  }
  const choose = (id: string) =>
    update({ id, element: '', granularity: 'none', width: '', rule: 'default', te: '0', mode: 'standard' })
  const result = useMemo(() => {
    try {
      return calculate(state, recipe, kind)
    } catch (e) {
      return e as Error
    }
  }, [JSON.stringify(recipe), kind, state.seed, state.data, state.outlier])
  const mode = customMode ? 'experimental' : 'standard'
  return (
    <>
      <Header title="分块缩放实验" reset={reset} manual={kind === 'manual'} />
      <div className="pl-controls">
        <Field label="量化方案">
          <select value={id} onChange={(e) => choose(e.target.value)}>
            {choices.map((k) => (
              <option key={k} value={k}>
                {labels[k]}
              </option>
            ))}
          </select>
        </Field>
        <Elements id={id} value={element} onChange={(v) => update({ element: v, te: '0' })} />
        <Field label="缩放方式">
          <select
            value={def ? 'scheme' : granularity}
            onChange={(e) => {
              if (def)
                update({
                  id: element,
                  element: '',
                  granularity: e.target.value,
                  width: '',
                  rule: 'default',
                  te: '0',
                  mode: 'standard',
                })
              else update({ granularity: e.target.value })
            }}
          >
            {def && (
              <option value="scheme">
                {id === 'nvfp4' ? '两级' : id === 'hifloat4' ? '三级' : '分块'} · {def.block} 元素
              </option>
            )}
            {Object.entries(scaleNames).map(([k, v]) => (
              <option key={k} value={k}>
                {def ? labels[element] + ' · ' : ''}
                {v}
              </option>
            ))}
          </select>
        </Field>
        {canTE && (!experimental || rule === 'default') && (
          <Field label="缩放因子策略">
            <select value={state.te === '1' ? '1' : '0'} onChange={(e) => update({ te: e.target.value })}>
              <option value="0">OCP MX 1.0</option>
              <option value="1">TE 2.21</option>
            </select>
          </Field>
        )}
        <Field label="输入分布">
          <select value={kind} onChange={(e) => update({ kind: e.target.value })}>
            {Object.entries(datasets).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        {kind !== 'manual' && (
          <>
            {kind !== 'ramp' && (
              <Field label="随机种子">
                <div className="pl-seed">
                  <input
                    type="number"
                    min={1}
                    max={2147483647}
                    value={state.seed}
                    onChange={(e) => update({ seed: e.target.value })}
                  />
                  <button
                    aria-label="更换种子"
                    onClick={(e) => {
                      e.preventDefault()
                      update({ seed: String(Math.floor(Math.random() * 2147483647) + 1) })
                    }}
                  >
                    <Shuffle />
                  </button>
                </div>
              </Field>
            )}
            <Field label="离群值 · 0 关闭">
              <input
                type="number"
                step="any"
                value={state.outlier}
                onChange={(e) => update({ outlier: e.target.value })}
              />
            </Field>
          </>
        )}
        {customizable && (
          <Group
            label="规则约束"
            options={[
              ['standard', def ? '规范模式' : '参考模式'],
              ['experimental', '实验模式'],
            ]}
            value={mode}
            onChange={(mode) => update({ mode })}
          />
        )}
      </div>
      {!standalone && format !== id && (
        <p className="pl-context">
          {scalars[format]?.shape === 'unsigned'
            ? labels[format] + ' 仅用作缩放因子。'
            : '当前词条为 ' + labels[format] + '。'}
          本次实验使用{' '}
          <b>
            {labels[id]}
            {def ? ' / ' + labels[element] : ' · ' + scaleNames[granularity]}
          </b>
          ，可从量化方案切换。
        </p>
      )}
      {kind === 'manual' && (
        <Field label="输入张量 · 最多 128 个值，请勿填写私密数据">
          <textarea
            rows={3}
            value={state.data}
            maxLength={2400}
            onChange={(e) => update({ data: e.target.value })}
          />
        </Field>
      )}
      {experimental && (
        <div className="pl-controls pl-warning">
          <Field label="实验块长">
            <select value={width} onChange={(e) => update({ width: e.target.value })}>
              {[4, 8, 16, 32, 64].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Field>
          <Field label="缩放因子规则">
            <select value={rule} onChange={(e) => update({ rule: e.target.value })}>
              {Object.entries(rules).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <p>
            实验参数不代表硬件支持。{def ? '规范块长为 ' + def.block + '。' : '参考块长为 16。'}当前块长{' '}
            {width}
            ，缩放因子按“{rules[rule]}”计算。
          </p>
        </div>
      )}
      {result instanceof Error ? (
        <p className="pl-warning" role="alert">
          {result.message}
        </p>
      ) : (
        <Focused
          {...result}
          selected={Math.max(0, Math.min(result.q.rows.length - 1, Math.trunc(Number(state.index)) || 0))}
          setSelected={(index) => update({ index: String(index) })}
          choose={choose}
        />
      )}
      <Footer id={id} />
    </>
  )
}
