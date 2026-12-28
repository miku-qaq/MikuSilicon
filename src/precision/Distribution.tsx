import { useId, useMemo, useState, type PointerEvent, type ReactNode } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { scalars, schemes } from './specs'
import { scalingLink } from './hub'
import { neighbors, values } from './codec'
import { Elements, Field, Footer, Group, Header, labels, num, pick, useLab } from './common'

const available = Object.keys(scalars)
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))

function restoration(format: string) {
  switch (format) {
    case 'nvfp4':
      return 'q × E4M3FN 块级缩放因子 × FP32 张量级缩放因子。'
    case 'hifloat4':
      return 'q × E6M2 块级缩放因子 × 2ᵃ⁺ᵇ。微指数 a、b 分别由每 8 个和每 4 个元素共享。'
    case 'mxint8':
      return 'q × 2⁻⁶ × E8M0 块级缩放因子。INT8 数轴包含 −128，量化实验只用 −127 至 127。'
    default:
      return 'q × E8M0 块级缩放因子。'
  }
}

export default function Distribution({ format, baseline }: { format: string; baseline?: ReactNode }) {
  const def = schemes[format]
  const scopeId = useId()
  const defaultElement = def?.elements[0] ?? format
  const { state, update, reset } = useLab({
    min: '-7',
    max: '7',
    axis: 'linear',
    x: '1.375',
    element: '',
    lines: [...new Set(['e2m1', 'e3m2', 'e4m3fn', 'bf16'])]
      .filter((x) => x !== defaultElement)
      .slice(0, 3)
      .join(','),
  })
  const [hover, setHover] = useState<number>()
  const base = def ? pick(state.element, def.elements, defaultElement) : format
  const ids = Array.from(
    new Set([base, ...state.lines.split(',').filter((x) => available.includes(x))]),
  ).slice(0, 5)
  const symlog = state.axis === 'log'
  // Unlike log10(x), this monotone transform retains the origin and negative encodings.
  const project = (v: number) => (symlog ? Math.sign(v) * Math.log1p(Math.abs(v) * 512) : v)
  const invert = (v: number) => (symlog ? (Math.sign(v) * Math.expm1(Math.abs(v))) / 512 : v)
  const min = Number(state.min),
    max = Number(state.max)
  const lo = project(min),
    hi = project(max),
    span = hi - lo
  const valid =
    state.min.trim() !== '' &&
    state.max.trim() !== '' &&
    min < max &&
    span > 0 &&
    Number.isFinite(span) &&
    Math.max(Math.abs(min), Math.abs(max)) <= 1e40
  const pos = (v: number) => (100 * (project(v) - lo)) / span
  const point = (t: number) => (t === 0 ? min : t === 1 ? max : invert(lo + t * span))
  const pinned = valid ? clamp(Number.isFinite(Number(state.x)) ? Number(state.x) : 0, min, max) : 0
  const x = valid ? clamp(hover ?? pinned, min, max) : 0
  const compact = (v: number) =>
    String(+v.toPrecision(Math.max(7, Math.min(17, Math.ceil(Math.log10(Math.abs(v) / (max - min))) + 4))))
  const rows = useMemo(
    () =>
      ids.map((id, i) => {
        const s = scalars[id]
        const sampled = s.width > 8
        const ticks: number[] = []
        if (valid) {
          if (!sampled) {
            for (const v of values(s)) if (v.value >= min && v.value <= max) ticks.push(pos(v.value))
          } else {
            const seen = new Set<number>()
            for (let k = 0; k <= 384; k++) {
              const { value } = neighbors(s, point(k / 384))
              if (!seen.has(value) && value >= min && value <= max) {
                ticks.push(pos(value))
                seen.add(value)
              }
            }
          }
        }
        return { s, id, sampled, ticks, index: i }
        // project, pos and point depend only on the numerical domain and the axis mode.
      }),
    [ids.join(','), min, max, symlog, valid],
  )
  const inspect = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return Number(compact(point(clamp((e.clientX - rect.left) / rect.width, 0, 1))))
  }
  const zoom = (factor: number) => {
    const loc = project(x)
    const left = invert(loc + (lo - loc) * factor),
      right = invert(loc + (hi - loc) * factor)
    if (left < right && Math.max(Math.abs(left), Math.abs(right)) <= 1e40)
      update({ min: compact(left), max: compact(right), x: compact(x) })
  }
  return (
    <>
      <Header
        title="可表示值分布"
        reset={() => {
          setHover(undefined)
          reset()
        }}
      />
      <div className="pl-controls">
        {baseline}
        <Elements id={format} value={base} onChange={(v) => update({ element: v })} />
        <Field label="左边界">
          <input maxLength={36} value={state.min} onChange={(e) => update({ min: e.target.value })} />
        </Field>
        <Field label="右边界">
          <input maxLength={36} value={state.max} onChange={(e) => update({ max: e.target.value })} />
        </Field>
        <Field label="探针位置">
          <input maxLength={36} value={state.x} onChange={(e) => update({ x: e.target.value })} />
        </Field>
        <div className="pl-inline" style={{ whiteSpace: 'nowrap', flexGrow: 1 }}>
          <Group
            label="坐标类型"
            options={[
              ['linear', '线性'],
              ['log', '对称对数'],
            ]}
            value={symlog ? 'log' : 'linear'}
            onChange={(axis) => update({ axis })}
          />
          <div className="pl-twins">
            <button aria-label="以探针为中心放大" disabled={!valid} onClick={() => zoom(0.5)}>
              <ZoomIn />
            </button>
            <button aria-label="以探针为中心缩小" disabled={!valid} onClick={() => zoom(2)}>
              <ZoomOut />
            </button>
          </div>
        </div>
      </div>
      {def && (
        <p className="pl-context" id={scopeId}>
          <b>首行显示未缩放的 {format === 'hifloat4' ? 'E1M2（S1P2）' : labels[base]} 元素值 q。</b>
          {def.name} 还原值 = {restoration(format)}
        </p>
      )}
      <div className="pl-series">
        {ids.map((id, i) => (
          <button
            className={'pl-color' + i}
            key={id}
            disabled={!i}
            onClick={() =>
              update({
                lines: ids
                  .slice(1)
                  .filter((k) => k !== id)
                  .join(','),
              })
            }
          >
            <i />
            {labels[id]}
            {i ? ' ×' : ''}
          </button>
        ))}
        {ids.length < 5 && (
          <select
            aria-label="叠加格式"
            value=""
            onChange={(e) => update({ lines: [...ids.slice(1), e.target.value].join(',') })}
          >
            <option value="" disabled>
              ＋ 叠加格式
            </option>
            {available
              .filter((id) => !ids.includes(id))
              .map((id) => (
                <option key={id} value={id}>
                  {labels[id]}
                </option>
              ))}
          </select>
        )}
      </div>
      {!valid ? (
        <p className="pl-warning" role="alert">
          请输入递增的有限区间，端点绝对值不超过 1e40。
        </p>
      ) : (
        <>
          <div className="pl-plot">
            <div
              className="pl-track"
              role="slider"
              tabIndex={0}
              aria-label="分布探针，可用方向键移动"
              aria-describedby={def ? scopeId : undefined}
              aria-valuenow={x}
              aria-valuemin={min}
              aria-valuemax={max}
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse') setHover(inspect(e))
              }}
              onPointerLeave={() => setHover(undefined)}
              onPointerDown={(e) => {
                setHover(undefined)
                update({ x: String(inspect(e)) })
              }}
              onKeyDown={(e) => {
                if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
                  e.preventDefault()
                  const step = ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1
                  setHover(undefined)
                  update({ x: compact(point(clamp(pos(x) / 100 + step / 100, 0, 1))) })
                }
              }}
            >
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="pl-tick" style={{ left: i * 12.5 + '%' }}>
                  {i % 2 === 0 && <em>{num(point(i / 8), 3)}</em>}
                </span>
              ))}
              {rows.map(({ s, id, ticks, index, sampled }) => {
                const { value } = neighbors(s, x)
                return (
                  <div key={id} className={'pl-ruler pl-color' + index}>
                    <b>
                      {s.name}
                      <small>{sampled ? '采样' : '枚举'}</small>
                    </b>
                    <svg viewBox="0 0 1000 32" height="32" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M0 16H1000" stroke="currentColor" opacity=".35" />
                      <path
                        d={ticks.map((t) => 'M' + 10 * t + ' 6v20').join(' ')}
                        stroke="currentColor"
                        strokeWidth="1.5"
                        vectorEffect="non-scaling-stroke"
                        opacity=".76"
                      />
                    </svg>
                    {value >= min && value <= max && <i style={{ left: pos(value) + '%' }} />}
                  </div>
                )
              })}
              <div className="pl-probe" style={{ left: pos(x) + '%' }} />
            </div>
            <div className="pl-inline">
              <b>
                探针 <code>{num(x, 11)}</code>
              </b>
              {def && (
                <span>
                  {labels[base]} 舍入值 <code>q = {num(neighbors(scalars[base], x).value, 17)}</code>
                </span>
              )}
              <small>竖线为输入，圆点为量化值。点按固定后可局部缩放。</small>
            </div>
          </div>
          <div className="pl-scroll">
            <table className="pl-table">
              <thead>
                <tr>
                  <th>元素编码</th>
                  <th>下邻</th>
                  <th>舍入值</th>
                  <th>上邻</th>
                  <th>向上间隔</th>
                  <th>绝对误差</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ s, id, index }) => {
                  const { prev, value, next } = neighbors(s, x)
                  return (
                    <tr key={id}>
                      <th className={'pl-color' + index}>{s.name}</th>
                      <td>{num(prev, 17)}</td>
                      <td>
                        <strong>{num(value, 17)}</strong>
                      </td>
                      <td>{num(next, 17)}</td>
                      <td>{num(next === undefined || !Number.isFinite(value) ? undefined : next - value)}</td>
                      <td>{num(Math.abs(x - value))}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {Number(state.x) !== pinned && (
            <p className="pl-warning">探针输入无效或超出当前区间，读数已限制在图内。</p>
          )}
        </>
      )}
      <p className="pl-note">
        ≤ 8 位枚举全部有限值，±0 合并。更宽的编码沿当前坐标取 385
        个样点后舍入、去重，点密度不代表真实数量。相邻值从位型计算，边界外记为“—”。
        {symlog ? '对称对数取 sgn(x) × ln(1 + 512|x|)，保留零点，负数镜像映射。' : ''}
      </p>
      <Footer id={format} explore={baseline ? scalingLink(format, base) : true} />
    </>
  )
}
