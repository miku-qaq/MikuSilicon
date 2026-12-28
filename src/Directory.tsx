import { useState, useLayoutEffect, useRef, type ReactNode } from 'react'
import {
  ArrowUpDown,
  ChevronDown,
  Columns3,
  Download,
  Grid2x2,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  A,
  devices,
  arches,
  formats,
  fmt,
  levels,
  families,
  unique,
  normalized,
  matches,
  peakLabel,
  textOf,
  unit,
  vendors,
  variantOf,
} from './catalog'
import type { Device } from './model'
import {
  Add,
  Cap,
  Card,
  Empty,
  Heading,
  Identity,
  Ref,
  Star,
  download,
  get,
  list,
  params,
  patch,
  path,
  read,
  toggle,
  useApp,
  write,
} from './ui'
import { FormatNav } from './Wiki'

const labels: Record<string, string> = {
  q: '搜索',
  chip: '芯片',
  instruction: '指令',
  vendor: '厂商',
  arch: '架构',
  family: '产品系列',
  year: '发布年份',
  status: '发布状态',
  role: '定位',
  usage: '用途',
  memoryType: '显存类型',
  min: '最低显存 GB',
  max: '最高显存 GB',
  bw: '最低带宽 GB/s',
  maxBW: '最高带宽 GB/s',
  power: '最大功耗 W',
  minPower: '最小功耗 W',
  level: '支持层级',
  link: '互联',
  software: '软件 / 版本关键字',
  peak: '最低峰值 T/s',
  precision: '峰值格式',
  kind: '计算单元',
  density: '稀疏性',
  stars: '仅收藏',
}
const columns: Record<string, string> = {
  arch: '架构',
  memory: '显存 GB',
  memoryType: '类型',
  bandwidth: '带宽 GB/s',
  power: '功耗 W',
  cc: '计算能力',
  date: '发布时间',
  family: '产品系列',
  status: '状态',
  chip: '芯片',
  role: '定位',
  bus: '总线',
  link: '互联',
  software: '软件',
  peak: '理论峰值',
}
const defaults = ['arch', 'memory', 'memoryType', 'bandwidth', 'power', 'cc', 'date']
const field = (d: Device, k: string) =>
  k === 'arch'
    ? A[d.arch].name
    : k === 'software'
      ? d.software.map((s) => s.label).join(' · ')
      : k === 'peak'
        ? candidate(d)?.value
        : (d[k as keyof Device] as string | number | undefined)
function candidate(d: Device) {
  return d.peaks
    .filter(
      (p) =>
        (!get('precision') || get('precision') === p.format) &&
        (!get('kind') || p.matrix === (get('kind') === '矩阵')) &&
        (!get('density') || !!p.sparse === (get('density') === '稀疏')),
    )
    .sort((a, b) => b.value - a.value)[0]
}
function filter(d: Device, ids: string[], stars: string[]) {
  if (get('chip') && get('chip') !== d.chip) return false
  if (get('instruction') && !d.support.some((s) => s.instruction === get('instruction'))) return false
  if (get('stars') && !stars.includes(d.id)) return false
  for (const k of ['vendor', 'arch', 'family', 'status', 'role', 'memoryType'] as const)
    if (get(k) && d[k]?.toLowerCase() !== get(k).toLowerCase()) return false
  if ((get('year') && !d.date?.startsWith(get('year'))) || (get('usage') && !d.uses.includes(get('usage'))))
    return false
  for (const [k, v, large] of [
    ['min', d.memory, true],
    ['max', d.memory, false],
    ['bw', d.bandwidth, true],
    ['maxBW', d.bandwidth, false],
    ['minPower', d.power, true],
    ['power', d.power, false],
  ] as const)
    if (get(k) && (v == null || (large ? v < +get(k) : v > +get(k)))) return false
  if (
    get('q') &&
    !normalized(
      [
        d.name,
        d.id,
        d.vendor + d.name,
        d.variant,
        d.family,
        d.chip,
        A[d.arch].name,
        ...(d.aliases || []),
      ].join('|'),
    ).includes(normalized(get('q')))
  )
    return false
  if (get('link') && !normalized([d.link, d.bus].join(' ')).includes(normalized(get('link')))) return false
  if (
    get('software') &&
    !get('software')
      .split(/\s+/)
      .every((part) => normalized(textOf(d.software)).includes(normalized(part)))
  )
    return false
  if (['precision', 'kind', 'density', 'peak'].some((k) => get(k))) {
    const p = candidate(d)
    if (!p || p.value < +get('peak')) return false
  }
  return matches(
    get('instruction') ? { ...d, support: d.support.filter((s) => s.instruction === get('instruction')) } : d,
    ids,
    get('match') !== 'any',
    get('level'),
  )
}
function scrollMemory(el: HTMLDivElement, id: string) {
  const key = 'scroll:' + id
  const last = history.state?.[key] || [0, 0]
  el.scrollLeft = last[0]
  el.scrollTop = last[1]
  const remember = () =>
    history.replaceState({ ...history.state, [key]: [el.scrollLeft, el.scrollTop] }, '', location.href)
  el.addEventListener('scroll', remember)
  return () => el.removeEventListener('scroll', remember)
}
export function Scroller({ children, id, cls = '' }: { children: ReactNode; id: string; cls?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => scrollMemory(ref.current!, id), [id])
  return (
    <div className={'scrollTable ' + cls} ref={ref} tabIndex={0}>
      {children}
    </div>
  )
}
function Resize({ id, width, set }: { id: string; width: number; set: (n: number) => void }) {
  return (
    <button
      className="resize"
      aria-label={'调整列宽 ' + id}
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight'].includes(e.key)) set(width + (e.key === 'ArrowLeft' ? -12 : 12))
      }}
      onPointerDown={(e) => {
        const start = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
        const t = e.currentTarget
        t.onpointermove = (m) => set(width + m.clientX - start)
        t.onlostpointercapture = () => {
          t.onpointermove = null
        }
      }}
    />
  )
}
export function Matrix({ rows, subset = [] }: { rows: Device[]; subset?: string[] }) {
  const [fold, set] = useState<string[]>([]),
    [size, width] = useState(read<Record<string, number>>('matrixWidth', {}))
  const groups = families
    .map((k) => ({
      k,
      fs: formats.filter((f) => f.family === k && (!subset.length || subset.includes(f.id))),
    }))
    .filter((g) => g.fs.length)
  return (
    <>
      <div className="legend">
        {Object.entries(levels).map(([k, v]) => (
          <span className={'cap ' + k} key={k}>
            {v}
          </span>
        ))}
        <small>点标签查看指令、限制与依据，点组名折叠</small>
      </div>
      <Scroller id="matrix" cls="matrix">
        <table className="dataTable">
          <thead>
            <tr>
              <th rowSpan={2}>硬件变体</th>
              {groups.map(({ k, fs }) => (
                <th key={k} colSpan={fold.includes(k) ? 1 : fs.length}>
                  <button onClick={() => set(toggle(fold, k))}>
                    {fold.includes(k) ? '+' : '−'} {k}
                  </button>
                </th>
              ))}
            </tr>
            <tr>
              {groups.flatMap(({ k, fs }) =>
                fold.includes(k)
                  ? [<th key={k}>{fs.length} 项</th>]
                  : fs.map((f) => (
                      <th key={f.id} style={{ minWidth: size[f.id] || 108 }}>
                        <a href={'/formats/' + f.id}>{f.name}</a>
                        <Resize
                          id={f.name}
                          width={size[f.id] || 108}
                          set={(n) => {
                            const x = { ...size, [f.id]: Math.max(98, n) }
                            width(x)
                            write('matrixWidth', x)
                          }}
                        />
                      </th>
                    )),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td>
                  <div className="row between">
                    <Identity d={d} />
                    <Add d={d} />
                  </div>
                </td>
                {groups.flatMap(({ k, fs }) =>
                  fold.includes(k)
                    ? [<td key={k}>…</td>]
                    : fs.map((f) => (
                        <td key={f.id}>
                          <Cap d={d} id={f.id} />
                        </td>
                      )),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Scroller>
    </>
  )
}
function selectField(key: string, options: string[], names: Record<string, string> = {}) {
  return (
    <label key={key}>
      {labels[key]}
      <select value={get(key)} onChange={(e) => patch({ [key]: e.target.value })}>
        <option value="">全部{labels[key]}</option>
        {unique(options.filter(Boolean)).map((o) => (
          <option key={o} value={o}>
            {names[o] || o}
          </option>
        ))}
      </select>
    </label>
  )
}
function input(key: string, type = 'number') {
  return (
    <label key={key}>
      {labels[key]}
      <input
        type={type}
        placeholder={
          key === 'q'
            ? '型号、芯片或别名'
            : key === 'software'
              ? '如 CANN 9.1'
              : key === 'link'
                ? '如 NVLink'
                : '不限'
        }
        value={get(key)}
        min="0"
        onChange={(e) => patch({ [key]: e.target.value })}
      />
    </label>
  )
}
export default function Directory() {
  const { stars } = useApp()
  const matrix = path() === '/matrix',
    view = get('view'),
    ids = list('formats')
  const [more, expand] = useState(() =>
      ['software', 'status', 'precision', 'usage', 'year', 'link'].some((k) => get(k)),
    ),
    [pick, setPick] = useState(false),
    [chooser, setChooser] = useState(false)
  const [widths, setWidths] = useState(read<Record<string, number>>('widths', {}))
  const [fields, setFields] = useState(read<string[]>('fields', defaults).filter((k) => columns[k]))
  const opts = [...params().entries()].filter(([k]) => labels[k])
  const instruction = get('instruction')
  const byInstruction = (d: Device) => d.support.filter((s) => s.instruction === instruction)
  const sort = get('sort'),
    desc = get('dir') === 'desc'
  const peakActive = ['kind', 'density', 'peak', 'precision'].some((k) => get(k))
  const visible = unique([...fields, ...(get('chip') ? ['chip'] : []), ...(peakActive ? ['peak'] : [])])
  const rows = devices.filter((d) => filter(d, ids, stars))
  if (sort)
    rows.sort((a, b) => {
      const x = field(a, sort),
        y = field(b, sort)
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1
      return (
        (desc ? -1 : 1) *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y), 'zh-CN', { numeric: true }))
      )
    })
  const subset = ids.length
    ? ids
    : instruction
      ? unique(rows.flatMap((d) => byInstruction(d).map((s) => s.format)))
      : []
  const by = (k: string) => patch({ sort: k, dir: sort === k && !desc ? 'desc' : 'asc' })
  const cols = ['name', ...visible]
  function exportData() {
    download('MikuSilicon-' + rows.length, [
      [
        '型号',
        '厂商',
        '版本',
        ...visible.map((k) => columns[k]),
        '峰值口径',
        ...(matrix ? formats.map((f) => f.name) : ids.map(fmt)),
      ],
      ...rows.map((d) => [
        d.name,
        d.vendor,
        d.variant,
        ...visible.map((k) => field(d, k)),
        visible.includes('peak') && candidate(d) ? peakLabel(candidate(d)!) + ' ' + unit(candidate(d)!) : '',
        ...(matrix ? formats.map((f) => f.id) : ids).map(
          (id) =>
            d.support
              .filter((s) => s.format === id)
              .map((s) => levels[s.level] + ' ' + s.detail)
              .join(' / ') || '待核实',
        ),
      ]),
    ])
  }
  const formatOption = (id: string) => (
    <button
      key={id}
      aria-pressed={ids.includes(id)}
      className={'chip ' + (ids.includes(id) ? 'on' : '')}
      onClick={() => patch({ formats: toggle(ids, id) })}
    >
      {fmt(id)}
    </button>
  )
  return (
    <>
      <Heading
        title={matrix ? '精度支持矩阵' : '硬件数据库'}
        description={
          matrix
            ? '按具体变体核对硬件指令与软件条件。未核实的能力不计入支持结果。'
            : '按硬件变体检索规格，选取 2–6 款加入对比。'
        }
      >
        <button className="btn" disabled={!rows.length} onClick={exportData}>
          <Download />
          导出 CSV
        </button>
      </Heading>
      {matrix && <FormatNav matrix />}
      <section className="filters">
        <div className="fields">
          {input('q', 'search')}
          {selectField('vendor', vendors)}
          {selectField(
            'arch',
            arches.map((a) => a.id),
            Object.fromEntries(arches.map((a) => [a.id, a.name])),
          )}
          {selectField(
            'family',
            devices.map((d) => d.family),
          )}
          {input('min')}
          <button className={'btn ' + (more ? 'on' : '')} aria-expanded={more} onClick={() => expand(!more)}>
            <SlidersHorizontal />
            更多筛选
          </button>
        </div>
        {more && (
          <div className="fields advanced">
            {selectField(
              'year',
              devices
                .map((d) => d.date?.slice(0, 4) || '')
                .sort()
                .reverse(),
            )}
            {selectField(
              'status',
              devices.map((d) => d.status),
            )}
            {selectField(
              'role',
              devices.map((d) => d.role),
            )}
            {selectField(
              'chip',
              devices.map((d) => d.chip || ''),
            )}
            {selectField(
              'instruction',
              devices.flatMap((d) => d.support.map((s) => s.instruction || '')),
            )}
            {selectField(
              'usage',
              devices.flatMap((d) => d.uses),
            )}
            {selectField(
              'memoryType',
              devices.map((d) => d.memoryType?.replace(/HBM([23])E/, 'HBM$1e') || ''),
            )}
            {['max', 'bw', 'maxBW', 'minPower', 'power'].map((k) => input(k))}
            {selectField(
              'precision',
              devices.flatMap((d) => d.peaks.map((p) => p.format)),
              Object.fromEntries(devices.flatMap((d) => d.peaks.map((p) => [p.format, fmt(p.format)]))),
            )}
            {input('peak')}
            {selectField('kind', ['通用', '矩阵'])}
            {selectField('density', ['稠密', '稀疏'])}
            {input('link', 'text')}
            {input('software', 'text')}
            <label>
              <span>
                <input
                  type="checkbox"
                  checked={!!get('stars')}
                  onChange={() => patch({ stars: get('stars') ? '' : '1' })}
                />
                仅收藏
              </span>
            </label>
          </div>
        )}
        <div className="row precisionBar">
          <strong>精度格式</strong>
          {['mxfp8', 'mxfp4', 'nvfp4', 'bf16', 'hifloat8'].map(formatOption)}
          <button className="more" aria-expanded={pick} onClick={() => setPick(!pick)}>
            {pick ? '收起' : '所有格式'}
            <ChevronDown />
          </button>
          <div className="seg">
            {[
              ['all', '同时满足'],
              ['any', '任一满足'],
            ].map(([k, v]) => (
              <button
                key={k}
                className={get('match', 'all') === k ? 'on' : ''}
                onClick={() => patch({ match: k })}
              >
                {v}
              </button>
            ))}
          </div>
          <select
            aria-label="支持层级"
            value={get('level')}
            onChange={(e) => patch({ level: e.target.value })}
          >
            <option value="">全部支持层级</option>
            {Object.entries(levels)
              .filter(([k]) => k !== 'no' && k !== 'unknown')
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
        </div>
        {pick &&
          families.map((f) => (
            <div className="row formatPick" key={f}>
              <small>{f}</small>
              {formats.filter((x) => x.family === f).map((x) => formatOption(x.id))}
            </div>
          ))}
        {(opts.length > 0 || ids.length > 0) && (
          <div className="row applied">
            {opts.map(([k, v]) => (
              <button className="chip on" key={k} onClick={() => patch({ [k]: '' })}>
                {labels[k]}{' '}
                {k === 'arch'
                  ? A[v]?.name
                  : k === 'level'
                    ? levels[v as keyof typeof levels]
                    : k === 'stars'
                      ? ''
                      : v}
                <X />
              </button>
            ))}
            {ids.map((id) => (
              <button className="chip on" key={id} onClick={() => patch({ formats: toggle(ids, id) })}>
                {fmt(id)}
                <X />
              </button>
            ))}
            <a href={path()}>重置全部</a>
          </div>
        )}
      </section>
      <div className="toolbar row between">
        <strong data-testid="count">{rows.length} 个变体</strong>
        <div className="row">
          <select
            aria-label="排序"
            value={sort}
            onChange={(e) => patch({ sort: e.target.value, dir: 'desc' })}
          >
            <option value="">默认排序</option>
            {['name', ...Object.keys(columns)].map((k) => (
              <option key={k} value={k}>
                {columns[k] || '型号'}
              </option>
            ))}
          </select>
          {sort && (
            <button className="btn" onClick={() => by(sort)}>
              {desc ? '降序' : '升序'}
            </button>
          )}
          {!matrix && view !== 'grid' && (
            <div style={{ position: 'relative' }}>
              <button className="btn" onClick={() => setChooser(!chooser)}>
                <Columns3 />
                显示列
              </button>
              {chooser && (
                <div className="popover cols">
                  {Object.entries(columns).map(([k, v]) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={fields.includes(k)}
                        onChange={() => {
                          const a = toggle(fields, k)
                          setFields(a)
                          write('fields', a)
                        }}
                      />
                      {v}
                    </label>
                  ))}
                  <button
                    onClick={() => {
                      setFields(defaults)
                      setWidths({})
                      write('fields', defaults)
                      write('widths', {})
                      setChooser(false)
                    }}
                  >
                    恢复默认
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="seg">
            <a
              aria-label="表格"
              className={!matrix && view !== 'grid' ? 'on' : ''}
              href={'/hardware?' + params().toString().replace('view=grid', 'view=table')}
            >
              <List size={17} />
            </a>
            <a
              aria-label="画廊"
              className={!matrix && view === 'grid' ? 'on' : ''}
              href={'/hardware?' + new URLSearchParams({ ...Object.fromEntries(params()), view: 'grid' })}
            >
              <LayoutGrid size={17} />
            </a>
            <a className={matrix ? 'on' : ''} href={'/matrix?' + params()}>
              <Grid2x2 size={16} /> 矩阵
            </a>
          </div>
        </div>
      </div>
      {!rows.length ? (
        <Empty text="没有符合全部生效条件的硬件">
          <p>可移除上方条件，未知参数不会视作满足。</p>
          <a href={path()}>重置筛选</a>
        </Empty>
      ) : matrix ? (
        <Matrix
          rows={instruction ? rows.map((d) => ({ ...d, support: byInstruction(d) })) : rows}
          subset={subset}
        />
      ) : view === 'grid' ? (
        <div className="cards">
          {rows.map((d) => (
            <Card d={d} key={d.id} detail />
          ))}
        </div>
      ) : (
        <>
          <Scroller id="catalog">
            <table className="dataTable">
              <thead>
                <tr>
                  {(ids.length ? ['name', 'evidence', ...visible] : cols).map((k) => {
                    if (k === 'evidence')
                      return (
                        <th className="proof" key={k}>
                          入选依据
                        </th>
                      )
                    const w = widths[k] || (k === 'name' ? 228 : k === 'arch' ? 135 : 114)
                    return (
                      <th key={k} style={{ width: w, minWidth: w, maxWidth: w }}>
                        <button onClick={() => by(k)}>
                          {columns[k] || '型号与变体'}{' '}
                          {sort === k ? desc ? '↓' : '↑' : <ArrowUpDown size={13} />}
                        </button>
                        <Resize
                          id={k}
                          width={w}
                          set={(n) => {
                            const v = { ...widths, [k]: Math.max(k === 'name' ? 138 : 90, n) }
                            setWidths(v)
                            write('widths', v)
                          }}
                        />
                      </th>
                    )
                  })}
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="row between">
                        <Identity d={d} />
                        <Add d={d} />
                      </div>
                    </td>
                    {!!ids.length && (
                      <td>
                        <div className="stack">
                          {ids.map((id) => (
                            <Cap
                              key={id}
                              d={d}
                              id={id}
                              named
                              only={d.support.find((s) => s.format === id && s.level === get('level'))}
                            />
                          ))}
                        </div>
                      </td>
                    )}
                    {visible.map((k) => {
                      const v = field(d, k)
                      return (
                        <td
                          className={typeof v === 'number' ? 'mono' : ''}
                          key={k}
                          style={{ maxWidth: widths[k] || 150 }}
                        >
                          {k === 'arch' ? (
                            <a href={'/architectures/' + d.arch}>{v}</a>
                          ) : (
                            (v ?? <small>待核实</small>)
                          )}
                          {k === 'peak' && v && (
                            <small>
                              {' ' + unit(candidate(d)!)}
                              <br />
                              {peakLabel(candidate(d)!)}
                            </small>
                          )}
                        </td>
                      )
                    })}
                    <td>
                      <div className="row">
                        <Star id={d.id} />
                        <Ref ids={d.refs} context={variantOf(d)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Scroller>
          <p className="footnote">
            拖动表头右边缘调整列宽。带宽按十进制 GB/s 计。
            {visible.includes('peak') &&
              '峰值列显示符合条件的最大单项值，单位与累加条件可能不同，不能据此排名。'}
          </p>
        </>
      )}
    </>
  )
}
