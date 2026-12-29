import { Cap, supportText } from './Capability'
import { useLayoutEffect, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Plus, X } from 'lucide-react'
import type { Device } from './model'
import {
  D,
  A,
  comparable as devices,
  canCompare,
  formats,
  levels,
  fmt,
  peakLabel,
  supports,
  unique,
  variantOf,
  variants,
} from './catalog'
import {
  Empty,
  Heading,
  Identity,
  PickDevice,
  Ref,
  Section,
  display,
  get,
  list,
  params,
  patch,
  toggle,
  useApp,
} from './ui'
import { specsOf } from './Article'
import {
  comparisonSupport,
  difference,
  measure,
  metricLabel,
  peakTypes,
  scalar,
  sourcesFor,
  type Evidence,
  type Metric,
  type Scalar,
} from './comparison'
import { ComparisonPanel } from './comparisonPanel'
import { ExportButtons } from './comparisonButtons'
import type { Entry } from './comparisonExport'
import { Pairs } from './Home'
import { Scroller } from './Directory'

type Cell = { raw: string; node?: ReactNode; evidence?: Evidence[] }
type Line = { group: string; key: string; cells: Cell[] }
const tags = ['概览', '性能与能效', '混合精度', '基础规格', '计算架构', '存储系统', '互联与通信', '软件生态']
const makeCell = (raw: string, node?: ReactNode, evidence?: Evidence[]): Cell => ({ raw, node, evidence })
const precisionKeys = (ds: Device[]) => unique(ds.flatMap((d) => d.peaks.map(peakLabel)))
export default function Compare() {
  const { ids, setIds } = useApp()
  const selected = params().has('ids') ? unique(list('ids').filter(canCompare)).slice(0, 6) : ids
  const omitted = unique(list('ids')).filter((id) => D[id] && !canCompare(id))
  const chosen = selected.map((id) => D[id])
  const base = selected.includes(get('base')) ? get('base') : selected[0]
  const focusing = get('focus') === '1' && chosen.length > 2
  const target =
    chosen.find((d) => d.id === get('target') && d.id !== base) ?? chosen.find((d) => d.id !== base)
  const rows = focusing ? [D[base], target!] : chosen
  const diff = get('diff') === '1',
    fold = list('fold')
  function update(a: string[], b = base) {
    const next = a.includes(b) ? b : a[0]
    setIds(a)
    const replacement = selected.findIndex((id) => id === target?.id)
    const targetId =
      a.length === selected.length && replacement >= 0 && !a.includes(target!.id)
        ? a[replacement]
        : get('target')
    patch(
      {
        ids: a,
        base: next,
        target: a.includes(targetId) ? targetId : '',
        focus: a.length > 2 ? get('focus') : '',
      },
      false,
    )
  }
  useLayoutEffect(() => {
    if (selected.length && (!get('ids') || get('base') !== base))
      patch({ ids: [...selected, ...omitted], base })
  }, [selected.join(','), base])
  const lines: Line[] = []
  function add(group: string, key: string, render: (d: Device) => Cell) {
    lines.push({ group, key, cells: rows.map(render) })
  }
  const basic: Record<string, (d: Device) => string | undefined> = {
    厂商: (d) => d.vendor,
    架构: (d) => A[d.arch].name,
    变体: (d) => d.variant,
    状态: (d) => d.status,
    'CUDA 计算能力': (d) => (d.vendor === 'NVIDIA' ? d.cc : '不适用'),
    矩阵指令: (d) =>
      unique(
        d.support
          .filter((s) => s.level === 'matrix' && s.instruction)
          .sort((a, b) => Number(b.format === 'nvfp4') - Number(a.format === 'nvfp4'))
          .map((s) => fmt(s.format) + ' · ' + s.instruction),
      ).join(' / '),
  }
  for (const [k, fn] of Object.entries(basic))
    add(tags[0], k, (d) => {
      const v = fn(d) || '待核实'
      const refs =
        k === '矩阵指令'
          ? unique(d.support.filter((s) => s.level === 'matrix' && s.instruction).flatMap((s) => s.refs))
          : sourcesFor(
              d,
              k === 'CUDA 计算能力'
                ? 'cc'
                : k === '架构'
                  ? 'arch'
                  : k === '状态'
                    ? 'status'
                    : k === '变体'
                      ? 'variant'
                      : 'vendor',
            )
      return makeCell(
        v,
        <>
          {k === '架构' ? (
            <a className="accent" href={'/architectures/' + d.arch}>
              {v}
            </a>
          ) : k === '矩阵指令' && v !== '待核实' ? (
            <details>
              <summary>
                {v.split(' / ')[0]}
                {v.includes(' / ') ? ' 等' : ''}
              </summary>
              {v}
            </details>
          ) : (
            v
          )}
          <Ref ids={refs} context={variantOf(d) + ' · ' + k} />
        </>,
        [{ value: v, refs: v === '待核实' ? [] : refs }],
      )
    })
  const keys = precisionKeys(rows)
  const metric = keys.includes(get('metric'))
    ? get('metric')
    : keys.find((k) => k.startsWith('FP32 · 通用')) || keys[0]
  function bars(m: Metric, efficiency = false) {
    const key = metricLabel(m) + (efficiency ? ' / W' : '')
    const values = rows.map((d) => measure(d, m, D[base], efficiency))
    const eligible = values.filter((v) => v.ratio !== undefined)
    const high = Math.max(0, ...eligible.map((v) => Number(v.value)))
    add(tags[1], key, (d) => {
      const info = values[rows.indexOf(d)]
      if (typeof info.value !== 'number') return makeCell('待核实', undefined, [info])
      const caption = display(info.value, info.unit)
      const note = [info.conditions, info.formula].filter(Boolean).join(' · ')
      const summary = info.issue || (d.id === base ? '基准' : difference(info))
      return makeCell(
        [info.value, info.issue, info.conditions, info.formula].join('|'),
        <>
          <strong>{caption}</strong>
          <Ref ids={info.refs} context={[variantOf(d), key, caption, note].join(' · ')} />
          {eligible.length > 1 && high > 0 && info.ratio !== undefined && (
            <div className="bar">
              <i style={{ width: (info.value / high) * 100 + '%' }} />
            </div>
          )}
          <small className={'cmpReason' + (info.issue ? ' limited' : '')}>{summary}</small>
          {note && (
            <details>
              <summary>条件与推导</summary>
              {note}
            </details>
          )}
        </>,
        [info],
      )
    })
  }
  for (const k of Object.keys(scalar) as Scalar[]) bars(k)
  for (const p of peakTypes(rows)) {
    bars(p)
    if (peakLabel(p) === metric) bars(p, true)
  }
  for (const f of formats)
    add(tags[2], f.name, (d) => {
      const found = supports(d, f.id)
      return makeCell(
        found.map((s) => [levels[s.level], supportText(s)].join(' · ')).join(' / ') || '待核实',
        <Cap d={d} id={f.id} />,
        comparisonSupport(found),
      )
    })
  const specs = rows.map(specsOf)
  for (const section of tags.slice(3) as (keyof ReturnType<typeof specsOf>)[]) {
    for (const k of unique(specs.flatMap((s) => s[section].map((f) => f.label)))) {
      add(section, k, (d) => {
        const f = specs[rows.indexOf(d)][section].filter((f) => f.label === k),
          text = f.map((x) => x.value).join(' / ')
        return text
          ? makeCell(
              text,
              <>
                {text}
                <Ref
                  ids={f.flatMap((v) => v.refs || d.refs)}
                  context={variantOf(d) + ' · ' + k + ' · ' + text}
                />
              </>,
              f.map((x) => ({ value: x.value, refs: x.value === '待核实' ? [] : (x.refs ?? d.refs) })),
            )
          : makeCell('待核实')
      })
    }
  }
  const visible = lines.filter((l) => !diff || unique(l.cells.map((c) => c.raw)).length > 1)
  function entries(): Entry[] {
    return visible.flatMap((l) =>
      l.cells.flatMap((c, i) =>
        (c.evidence?.length ? c.evidence : [{ value: c.raw, refs: [] }]).map((e) => ({
          ...e,
          group: l.group,
          key: l.key,
          device: rows[i],
        })),
      ),
    )
  }
  return (
    <>
      <Heading
        title="硬件对比"
        description="链接包含变体、顺序、基准、能效指标与显示选项。打开链接将同步当前对比栏。"
      >
        <ExportButtons
          entries={entries}
          name="对比"
          disabled={rows.length < 2 || !visible.length}
          base={base}
        />
      </Heading>
      {!!omitted.length && (
        <p className="muted">
          系列和代际概览不参与单卡对比。可单独查看{' '}
          {omitted.map((id) => (
            <a key={id} href={'/hardware/' + id}>
              {D[id].name} →　
            </a>
          ))}
        </p>
      )}
      <div className="compareControls row between">
        <div className="row">
          {chosen.length < 6 && (
            <PickDevice
              label="增加型号"
              options={devices.filter((d) => !selected.includes(d.id))}
              value=""
              change={(v) => v && update([...selected, v])}
            />
          )}
          <small>{chosen.length} / 6</small>
          {rows.length > 0 && (
            <button className="more" onClick={() => update([])}>
              清空
            </button>
          )}
        </div>
        <div className="seg">
          {['完整参数', '仅显示差异'].map((n, i) => (
            <button key={n} className={Number(diff) === i ? 'on' : ''} onClick={() => patch({ diff: i })}>
              {n}
            </button>
          ))}
        </div>
      </div>
      {rows.length > 0 && (
        <>
          <div className="row toolbar">
            <strong>相对基准</strong>
            <PickDevice label="指定基准" value={base} change={(v) => patch({ base: v })} options={chosen} />
            {chosen.length > 2 && (
              <button
                className={'btn' + (focusing ? ' on' : '')}
                aria-pressed={focusing}
                onClick={() => patch({ focus: focusing ? '' : '1' })}
              >
                {focusing ? '查看全部 ' + chosen.length + ' 款' : '双卡聚焦'}
              </button>
            )}
            {keys.length > 0 && (
              <>
                <strong>能效指标</strong>
                <select
                  aria-label="能效指标"
                  value={metric}
                  onChange={(e) => patch({ metric: e.target.value })}
                >
                  {keys.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </>
            )}
          </div>
          {chosen.length >= 2 && <ComparisonPanel rows={chosen} base={D[base]} />}
          <p className="footnote">
            差值＝当前值 − 基准，差异百分比＝差值 ÷ 基准，倍率＝当前值 ÷
            基准。仅对同口径的标称值绘制柱形并计算差异。能效按标称功耗推算，不能代表实测吞吐或能耗。导出含
            {focusing ? '聚焦的两款' : '当前选中型号'}
            {diff ? '的差异项' : '的全部参数'}及逐项证据。
          </p>
        </>
      )}
      {rows.length < 2 ? (
        <>
          <Empty text={rows.length ? '再选一款即可对比' : '请选择 2–6 款硬件'}>
            {rows.map((d) => (
              <Identity key={d.id} d={d} />
            ))}
            <a className="btn" href="/hardware">
              <Plus />
              从数据库添加
            </a>
          </Empty>
          <Section title="精选对比" />
          <Pairs />
        </>
      ) : (
        <Scroller
          id={focusing ? 'compare-focus' : 'compare'}
          cls={'compare' + (rows.length === 2 ? ' cmpTwo' : '')}
        >
          {!visible.length && <p className="footnote">所选变体在当前参数中没有差异。</p>}
          <table className="dataTable">
            <thead>
              <tr>
                <th>参数 / 变体</th>
                {rows.map((d, i) => {
                  const swap = (dx: number) => {
                    const a = [...selected]
                    const idx = a.indexOf(d.id)
                    a.splice(idx, 1)
                    a.splice(idx + dx, 0, d.id)
                    update(a)
                  }
                  return (
                    <th key={d.id}>
                      <div className="row between">
                        <a href={'/hardware/' + d.id}>{d.name}</a>
                        <button
                          aria-label={'移除 ' + d.name}
                          className="icon"
                          onClick={() => update(selected.filter((x) => x !== d.id))}
                        >
                          <X />
                        </button>
                      </div>
                      {variants(d).length > 1 ? (
                        <PickDevice
                          compact
                          label={'切换 ' + d.name + ' 版本'}
                          options={variants(d).filter((x) => x.id === d.id || !selected.includes(x.id))}
                          value={d.id}
                          change={(v) =>
                            update(
                              selected.map((id) => (id === d.id ? v : id)),
                              base === d.id ? v : base,
                            )
                          }
                        />
                      ) : (
                        <small>{d.variant}</small>
                      )}
                      <div className="row">
                        <button aria-label="左移" disabled={focusing || i === 0} onClick={() => swap(-1)}>
                          <ArrowLeft />
                        </button>
                        <button
                          aria-label="右移"
                          disabled={focusing || i === rows.length - 1}
                          onClick={() => swap(1)}
                        >
                          <ArrowRight />
                        </button>
                        <button
                          className={base === d.id ? 'accent' : ''}
                          onClick={() => patch({ base: d.id, target: focusing ? base : get('target') })}
                        >
                          {base === d.id ? '当前基准' : '设为基准'}
                        </button>
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            {tags.map((t, i) => {
              const group = visible.filter((l) => l.group === t)
              if (!group.length) return null
              const key = 's' + i
              return (
                <tbody key={t}>
                  <tr className="group">
                    <td>
                      <button onClick={() => patch({ fold: toggle(fold, key) })}>
                        {fold.includes(key) ? <ChevronRight /> : <ChevronDown />}
                        {t}
                      </button>
                    </td>
                    <td colSpan={rows.length}>
                      <small>{group.length} 项</small>
                    </td>
                  </tr>
                  {!fold.includes(key) &&
                    group.map((l) => (
                      <tr key={l.key}>
                        <td>{l.key}</td>
                        {l.cells.map((c, j) => (
                          <td key={j}>{c.node || c.raw}</td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              )
            })}
          </table>
        </Scroller>
      )}
    </>
  )
}
