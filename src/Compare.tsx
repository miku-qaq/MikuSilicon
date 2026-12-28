import { useLayoutEffect, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Download, Plus, X } from 'lucide-react'
import type { Device } from './model'
import {
  D,
  A,
  devices,
  formats,
  levels,
  fmt,
  peakLabel,
  supports,
  unique,
  unit,
  variantOf,
  variants,
} from './catalog'
import {
  Cap,
  Empty,
  Heading,
  Identity,
  PickDevice,
  Ref,
  Section,
  display,
  download,
  get,
  list,
  params,
  patch,
  toggle,
  useApp,
} from './ui'
import { peakRefs, sourceOf, specsOf } from './Article'
import { Pairs } from './Home'
import { Scroller } from './Directory'

type Cell = { raw: string; node?: ReactNode }
type Line = { group: string; key: string; cells: Cell[] }
const tags = ['概览', '性能与能效', '混合精度', '基础规格', '计算架构', '存储系统', '互联与通信', '软件生态']
const makeCell = (raw: string, node?: ReactNode): Cell => ({ raw, node })
const precisionKeys = (ds: Device[]) => unique(ds.flatMap((d) => d.peaks.map(peakLabel)))
export default function Compare() {
  const { ids, setIds } = useApp()
  const selected = params().has('ids') ? unique(list('ids').filter((id) => D[id])).slice(0, 6) : ids
  const rows = selected.map((id) => D[id])
  const base = selected.includes(get('base')) ? get('base') : selected[0]
  const diff = get('diff') === '1',
    fold = list('fold')
  function update(a: string[], b = base) {
    const next = a.includes(b) ? b : a[0]
    setIds(a)
    patch({ ids: a, base: next }, false)
  }
  useLayoutEffect(() => {
    if (selected.length && (!get('ids') || get('base') !== base)) patch({ ids: selected, base })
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
          <Ref
            ids={
              k === '矩阵指令' ? d.support.filter((s) => s.level === 'matrix').flatMap((s) => s.refs) : d.refs
            }
            context={variantOf(d) + ' · ' + k}
          />
        </>,
      )
    })
  function bars(
    key: string,
    u: string,
    fn: (d: Device) => number | undefined,
    info: (d: Device) => { note?: string; refs: string[] },
    fair: (d: Device, b: Device) => boolean = () => true,
  ) {
    const high = Math.max(...rows.map((x) => fn(x) || 0)),
      b = D[base],
      den = b && fn(b)
    add(tags[1], key, (d) => {
      const n = fn(d)
      if (n === undefined) return makeCell('待核实')
      const m = info(d)
      const ratio =
        den && fair(d, b) ? (d.id === base ? '基准' : (n / den).toFixed(2) + '×') : '口径或基准待核'
      const t = display(n, u)
      return makeCell(
        [t, ratio, m.note].filter(Boolean).join(' · '),
        <>
          <strong>{t}</strong>
          <Ref ids={m.refs} context={[variantOf(d), key, t, m.note].filter(Boolean).join(' · ')} />
          <div className="bar">
            <i style={{ width: (n / high) * 100 + '%' }} />
          </div>
          <small>{ratio}</small>
          {m.note && (
            <details>
              <summary>条件</summary>
              {m.note}
            </details>
          )}
        </>,
      )
    })
  }
  const comparable = (d: Device, b: Device) =>
    ![d, b].some(
      (v) =>
        ['路线图', '待核实', '已公布', '已取消', '未发布'].includes(v.status) ||
        /芯片上限|集群|整机/.test(v.variant),
    ) || d.id === b.id
  for (const [k, label, u] of [
    ['memory', '显存容量', 'GB'],
    ['bandwidth', '显存带宽', 'GB/s'],
    ['power', '标称功耗', 'W'],
    ['duplexGBs', '互联双向带宽', 'GB/s'],
  ] as const)
    bars(
      label,
      u,
      (d) => d[k],
      (d) => ({ refs: sourceOf(d, k), note: k === 'duplexGBs' ? d.link : undefined }),
      k === 'duplexGBs' ? (d, b) => comparable(d, b) && d.link === b.link : comparable,
    )
  const keys = precisionKeys(rows)
  const metric = keys.includes(get('metric'))
    ? get('metric')
    : keys.find((k) => k.startsWith('FP32 · 通用')) || keys[0]
  for (const key of keys) {
    const peak = (d: Device) => d.peaks.find((p) => peakLabel(p) === key)
    const p = rows.map(peak).find(Boolean)!
    const info = (d: Device) => ({
      note: [peak(d)?.note, peak(d)?.formula].filter(Boolean).join(' · '),
      refs: peakRefs(d, peak(d)!),
    })
    const fair = (d: Device, b: Device) =>
      comparable(d, b) &&
      (d.id === b.id ||
        ((!p.matrix || (!!p.acc && !!p.output)) &&
          !['fp8', 'fp6', 'fp4'].includes(p.format) &&
          (!p.sparse || d.vendor === b.vendor)))
    bars(key, unit(p), (d) => peak(d)?.value, info, fair)
    if (metric === key)
      bars(
        key + ' / W',
        unit(p) + '/W',
        (d) => (d.power && peak(d) ? peak(d)!.value / d.power : undefined),
        (d) => ({
          refs: [...info(d).refs, ...sourceOf(d, 'power')],
          note: '理论峰值 ÷ 标称功耗。' + info(d).note,
        }),
        fair,
      )
  }
  for (const f of formats)
    add(tags[2], f.name, (d) => {
      const found = supports(d, f.id)
      return makeCell(
        found
          .map((s) =>
            [levels[s.level], s.instruction, s.input, s.acc, s.output, s.detail, s.software]
              .filter(Boolean)
              .join(' · '),
          )
          .join(' / ') || '待核实',
        <Cap d={d} id={f.id} />,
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
            )
          : makeCell('待核实')
      })
    }
  }
  const visible = lines.filter((l) => !diff || unique(l.cells.map((c) => c.raw)).length > 1)
  const downloadRows = () =>
    download('MikuSilicon-对比', [
      ['章节', '参数', ...rows.map(variantOf)],
      ['基准', base, ...selected],
      ...visible.map((l) => [l.group, l.key, ...l.cells.map((c) => c.raw)]),
    ])
  return (
    <>
      <Heading
        title="硬件对比"
        description="链接包含变体、顺序、基准、能效指标与显示选项。打开链接将同步当前对比栏。"
      >
        <button className="btn" disabled={rows.length < 2} onClick={downloadRows}>
          <Download />
          导出 CSV
        </button>
      </Heading>
      <div className="compareControls row between">
        <div className="row">
          {rows.length < 6 && (
            <PickDevice
              label="增加型号"
              options={devices.filter((d) => !selected.includes(d.id))}
              value=""
              change={(v) => v && update([...selected, v])}
            />
          )}
          <small>{rows.length} / 6</small>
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
            <PickDevice label="指定基准" value={base} change={(v) => patch({ base: v })} options={rows} />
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
          <p className="footnote">
            倍率 = 当前值 ÷
            基准值。仅比较同口径的标称值。矩阵累加或输出不明、编码未细分及不同层级的产品不换算算力倍率。能效按标称功耗推算，不能代表实测训练吞吐或实际能耗。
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
        <Scroller id="compare" cls="compare">
          <table className="dataTable">
            <thead>
              <tr>
                <th>参数 / 变体</th>
                {rows.map((d, i) => {
                  const swap = (dx: number) => {
                    const a = [...selected]
                    a.splice(i, 1)
                    a.splice(i + dx, 0, d.id)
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
                        <button aria-label="左移" disabled={i === 0} onClick={() => swap(-1)}>
                          <ArrowLeft />
                        </button>
                        <button aria-label="右移" disabled={i === rows.length - 1} onClick={() => swap(1)}>
                          <ArrowRight />
                        </button>
                        <button
                          className={base === d.id ? 'accent' : ''}
                          onClick={() => patch({ base: d.id })}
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
