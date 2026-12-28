import { Cap } from './Capability'
import { ChevronDown, TrendingUp } from 'lucide-react'
import { D, fmt, peakLabel, variantOf } from './catalog'
import type { Device } from './model'
import { Ref, display, get, patch } from './ui'
import {
  difference,
  generations,
  measure,
  metricId,
  metricLabel,
  metricUnit,
  peakIssue,
  peakTypes,
  scalar,
  sceneMetric,
  scenarios,
  trendPresets,
  type Metric,
  type Scalar,
  type Scenario,
} from './comparison'

function Trend({ rows, base }: { rows: Device[]; base: Device }) {
  const metrics: Metric[] = [
    ...(Object.keys(scalar) as Scalar[]),
    ...peakTypes(rows).filter((p) => !peakIssue(p)),
  ]
  const m = metrics.find((k) => metricId(k) === get('trend')) ?? 'bandwidth'
  const items = generations(rows, base, m)
  const max = Math.max(...items.map((v) => Number(v.info.value)), 1)
  const width = Math.max(440, items.length * 168)
  const count = items.length
  const x = (i: number) => (width * (i + 0.5)) / count
  const y = (v: number) => 130 - (92 * v) / max
  return (
    <details
      className="cmpTrend"
      open={get('chart') === '1'}
      onToggle={(e) => {
        if (e.currentTarget.open !== (get('chart') === '1')) patch({ chart: e.currentTarget.open ? '1' : '' })
      }}
    >
      <summary>
        <TrendingUp size={17} /> 代际曲线{' '}
        <small>
          {metricLabel(m)} · {count}/{rows.length} 款
        </small>
        <ChevronDown size={15} />
      </summary>
      <div className="row between">
        <select
          value={metricId(m)}
          aria-label="代际曲线指标"
          onChange={(e) => patch({ trend: e.target.value })}
        >
          {metrics.map((k) => (
            <option key={metricId(k)} value={metricId(k)}>
              {metricLabel(k)} · {metricUnit(k)}
            </option>
          ))}
        </select>
        <div className="row">
          {trendPresets.map((p) => (
            <a
              className="chip"
              key={p.name}
              href={
                '/compare?ids=' +
                p.ids.join(',') +
                '&base=' +
                p.ids[0] +
                '&chart=1&trend=' +
                encodeURIComponent(metricId(m))
              }
            >
              查看 {p.name} 示例
            </a>
          ))}
        </div>
      </div>
      <p className="footnote">
        仅连线与基准同厂商、同口径且有发布日期的变体。横轴按公布顺序等距排列，同代不同配置也分别标注。
        {count < 2 ? '当前可比点不足两个，可选择上方示例。' : ''}
      </p>
      {count >= 2 && (
        <div className="cmpPlot" tabIndex={0}>
          <div style={{ minWidth: width }}>
            <svg
              viewBox={'0 0 ' + width + ' 140'}
              role="img"
              aria-label={metricLabel(m) + '，单位 ' + metricUnit(m)}
            >
              {[0, 0.5, 1].map((k) => (
                <line
                  key={k}
                  x1={0}
                  x2={width}
                  y1={y(k * max)}
                  y2={y(k * max)}
                  stroke="var(--line)"
                  strokeDasharray={k ? '4 4' : undefined}
                />
              ))}
              <polyline
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                points={items.map(({ info }, i) => x(i) + ',' + y(Number(info.value))).join(' ')}
              />
              {items.map(({ info, d }, i) => (
                <g key={d.id} transform={'translate(' + x(i) + ' ' + y(Number(info.value)) + ')'}>
                  <circle r="5" fill="var(--panel)" stroke="var(--accent)" strokeWidth="3" />
                  <text textAnchor="middle" y="-14" fill="var(--text)" fontWeight="600">
                    {display(Number(info.value), info.unit)}
                  </text>
                </g>
              ))}
            </svg>
            <div className="cmpLabels">
              {items.map(({ d, name, info }) => (
                <div key={d.id}>
                  <a href={'/hardware/' + d.id}>{variantOf(d)}</a>
                  <small>
                    {name} · {d.date}{' '}
                    <Ref
                      ids={info.refs}
                      context={[
                        variantOf(d),
                        metricLabel(m),
                        display(Number(info.value), info.unit),
                        info.conditions,
                        info.formula,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    />
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </details>
  )
}

export function ComparisonPanel({ rows, base }: { rows: Device[]; base: Device }) {
  const id = (Object.hasOwn(scenarios, get('scene')) ? get('scene') : 'train') as Scenario
  const scene = scenarios[id]
  const anchor =
    rows.find((v) => v.id === get('target') && v.id !== base.id) ?? rows.find((v) => v.id !== base.id)!
  const over = [base, anchor]
  return (
    <section className="cmpPanel" aria-label="差异摘要">
      <div className="row between cmpHead">
        <h2>差异摘要</h2>
        <div className="seg" role="group" aria-label="应用场景">
          {Object.entries(scenarios).map(([k, s]) => (
            <button
              key={k}
              className={k === id ? 'on' : ''}
              aria-pressed={k === id}
              onClick={() => patch({ scene: k })}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="cmpPair">
        <span>
          基准 <b>{variantOf(base)}</b>
        </span>
        <label>
          对照{' '}
          {rows.length === 2 ? (
            <b>{variantOf(anchor)}</b>
          ) : (
            <select
              aria-label="摘要对照型号"
              value={anchor.id}
              onChange={(e) => patch({ target: e.target.value })}
            >
              {rows
                .filter((d) => d !== base)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {variantOf(d)}
                  </option>
                ))}
            </select>
          )}
        </label>
      </div>
      <div className="cmpStats">
        {scene.metrics.map((k) => {
          const capability = id === 'mixed' || k === 'nvfp4'
          const m = sceneMetric(k)
          const values = over.map((d) => measure(d, m, base))
          return (
            <div key={k}>
              <strong>{capability ? fmt(k) : k === 'bf16' ? 'BF16 稠密矩阵' : metricLabel(m)}</strong>
              {capability ? (
                <div className="cmpCaps">
                  {over.map((d, i) => (
                    <div key={d.id}>
                      <small>{i ? '对照' : '基准'}</small>
                      <Cap d={d} id={k} />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <span>
                    {values.map((v, i) => (
                      <span key={i}>
                        {i ? ' → ' : ''}
                        {typeof v.value === 'number' ? display(v.value, v.unit) : '待核实'}
                        <Ref
                          ids={v.refs}
                          context={[
                            variantOf(over[i]),
                            metricLabel(m),
                            v.value + ' ' + v.unit,
                            v.conditions,
                            v.formula,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        />
                      </span>
                    ))}
                  </span>
                  <small className={values[1].issue ? '' : 'accent'}>{difference(values[1])}</small>
                </>
              )}
            </div>
          )
        })}
      </div>
      <p className="footnote">{scene.tip}</p>
      <Trend rows={rows} base={base} />
    </section>
  )
}
