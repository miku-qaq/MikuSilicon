import { scopeLabels, scopeOf, isProduct } from './scope'
import { HygonOverview, hygonCards } from './Overview'
import {
  compareTime,
  eventKeys,
  events,
  isTimeMode,
  releaseTime,
  timeLabel,
  timeModes,
  timeNote,
  type TimeMode,
} from './chronology'
import { Cap } from './Capability'
import {
  matrixMode,
  viewNames,
  projection,
  allowsLevel,
  proofLabels,
  viewLabel,
  targetOf,
  nativeColumns,
  familyNotes,
  type MatrixMode,
  type ViewSupport,
} from './matrixView'
import { operandPairs, pairMatch, schemeLabel, type OperandPair } from './operandPairs'
import { TargetBadge, PairTable, ViewControls, pairQuery } from './MatrixMode'
import { Fragment, useState, type ReactNode } from 'react'
import {
  ArrowUpDown,
  ChevronDown,
  Columns3,
  Grid2x2,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  A,
  D,
  comparable as devices,
  overviews,
  cardGeneration,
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
import type { Device, Peak } from './model'
import {
  powerKind,
  compareIssue,
  comparisonSupport,
  findPeak,
  measure,
  metricId,
  peakIssue,
  peakMatches,
  peakTypes,
  scopeIssue,
  selectBasis,
  sourcesFor,
  type PeakQuery,
} from './comparison'
import { ExportButtons } from './comparisonButtons'
import type { Entry } from './comparisonExport'
import {
  Add,
  Card,
  Empty,
  Heading,
  Identity,
  Ref,
  Star,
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
import MatrixColumns from './MatrixColumns'
import MatrixCoverage from './MatrixCoverage'
import { matrixSelection } from './matrixSelection'
import { HideRow } from './HideRow'
import { HiddenDevices, useHiddenDevices } from './HiddenDevices'
import { matrixRows, matrixVariants, visibleMatrixRows } from './matrixRows'
import './matrixRows.css'

const labels: Record<string, string> = {
  q: '搜索',
  chip: '芯片',
  target: '编译目标',
  instruction: '指令',
  vendor: '厂商',
  arch: '架构',
  family: '产品系列',
  year: '公布年份',
  releaseYear: '正式发布年份',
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
  peak: '最低理论峰值',
  basis: '比较口径',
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
  date: '时间依据',
  family: '产品系列',
  status: '状态',
  chip: '芯片',
  role: '定位',
  bus: '总线',
  link: '互联',
  software: '软件',
  peak: '理论峰值',
}
const releaseYearLabels: Record<string, string> = { known: '已核实', unknown: '待核实' }
const defaults = ['arch', 'memory', 'memoryType', 'bandwidth', 'power', 'cc', 'date']
const field = (d: Device, k: string, candidate: (d: Device) => Peak | undefined) =>
  k === 'arch'
    ? A[d.arch].name
    : k === 'software'
      ? d.software.map((s) => s.label).join(' · ')
      : k === 'peak'
        ? candidate(d)?.value
        : (d[k as keyof Device] as string | number | undefined)
const peaks = peakTypes(devices)
function filter(d: Device, ids: string[], stars: string[], scopeMode: MatrixMode) {
  if (get('target') && targetOf(d)?.target !== get('target')) return false
  const releaseYear = get('releaseYear')
  if (
    releaseYear &&
    !(releaseYear === 'known'
      ? d.released
      : releaseYear === 'unknown'
        ? !d.released
        : d.released?.startsWith(releaseYear))
  )
    return false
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
        targetOf(d)?.target,
        A[d.arch].name,
        ...(d.aliases || []),
      ].join('|'),
    ).includes(normalized(get('q')))
  )
    return false
  if (get('link') && !normalized([d.link, d.bus].join(' ')).includes(normalized(get('link')))) return false
  if (
    scopeMode === 'all' &&
    get('software') &&
    !get('software')
      .split(/\s+/)
      .every((part) => normalized(textOf(d.software)).includes(normalized(part)))
  )
    return false
  return matches(d, ids, get('match') !== 'any', allowsLevel(scopeMode, get('level')) ? get('level') : '')
}
export function Scroller({ children, id, cls = '' }: { children: ReactNode; id: string; cls?: string }) {
  return (
    <div className={'scrollTable ' + cls} key={id} data-scroll-key={id} tabIndex={0}>
      {children}
    </div>
  )
}
function Resize({ id, width, set }: { id: string; width?: number; set: (n: number) => void }) {
  // Start resizing an automatic matrix column from its rendered width.
  const currentWidth = (button: HTMLButtonElement) => width ?? button.closest('th')!.offsetWidth
  return (
    <button
      className="resize"
      aria-label={'调整列宽 ' + id}
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          set(currentWidth(e.currentTarget) + (e.key === 'ArrowLeft' ? -12 : 12))
        }
      }}
      onPointerDown={(e) => {
        const start = e.clientX,
          initialWidth = currentWidth(e.currentTarget)
        e.currentTarget.setPointerCapture(e.pointerId)
        const t = e.currentTarget
        t.onpointermove = (m) => set(initialWidth + m.clientX - start)
        t.onlostpointercapture = () => {
          t.onpointermove = null
        }
      }}
    />
  )
}
function Matrix({
  scopeMode,
  rows,
  hide,
  subset,
  instruction,
  showDate,
}: {
  scopeMode: MatrixMode
  showDate?: TimeMode
  rows: ReturnType<typeof visibleMatrixRows>
  hide: (members: Device[]) => void
  subset: string[]
  instruction: string
}) {
  const keys = rows.filter(({ members }) => members.length > 1).map(({ key }) => key)
  const expanded = list('expanded')
  const allOpen = expanded.includes('all')
  const openGroups = allOpen ? keys : keys.filter((k) => expanded.includes(k))
  const allExpanded = openGroups.length === keys.length
  const [fold, set] = useState<string[]>([]),
    [size, width] = useState(read<Record<string, number>>('matrixWidth', {}))
  const groups = families
    .map((k) => ({
      k,
      fs: formats.filter((f) => f.family === k && (!subset.length || subset.includes(f.id))),
    }))
    .filter((g) => g.fs.length)
  const span = groups.reduce((total, { k, fs }) => total + (fold.includes(k) ? 1 : fs.length), 0)
  function cells(device: Device, members?: Device[]) {
    const d = projection(device, scopeMode, instruction)
    return groups.flatMap(({ k, fs }) =>
      fold.includes(k)
        ? [<td key={k}>…</td>]
        : fs.map((f) => (
            <td key={f.id}>
              <Cap d={d} id={f.id} members={members} mode={scopeMode} />
            </td>
          )),
    )
  }
  function deviceRow(d: Device, child = false) {
    return (
      <tr key={d.id} className={child ? 'matrixVariant' : undefined}>
        <td>
          <div className="row between deviceWithActions">
            <Identity d={d} time={showDate ? timeLabel(d, showDate) : undefined} />
            <div className="deviceActions">
              <Add d={d} />
              <HideRow members={[d]} onHide={hide} />
            </div>
          </div>
          <TargetBadge d={d} />
        </td>
        {cells(d)}
      </tr>
    )
  }
  return (
    <>
      <div className="legend">
        {scopeMode === 'native' ? (
          <>
            <span className="cap matrix">原生矩阵</span>
            <span className="cap conditional">仅缩放</span>
            <span className="cap proofNote">点积</span>
            <span className="cap proofNote">整机合列</span>
            <span className="cap design">设计指标</span>
            <span className="cap no">× 所列操作不支持</span>
            <span className="cap unknown">待核实</span>
          </>
        ) : (
          Object.entries(levels)
            .filter(([k]) => scopeMode === 'all' || !['store', 'emulate'].includes(k))
            .map(([k, v]) => (
              <span className={'cap ' + k} key={k}>
                {k === 'no' ? '× 不支持' : v}
              </span>
            ))
        )}
        <small>点标签看依据，点列组折叠</small>
        {keys.length > 0 && (
          <div className="matrixGrouping">
            <span>
              {openGroups.length
                ? '已展开 ' + openGroups.length + ' / ' + keys.length + ' 组'
                : '同型号精度一致时合并 · ' + rows.length + ' 行'}
            </span>
            <button type="button" onClick={() => patch({ expanded: allExpanded ? '' : 'all' })}>
              {allExpanded ? '全部收起' : '全部展开'}
            </button>
          </div>
        )}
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
                      <th key={f.id} style={{ minWidth: size[f.id] }}>
                        <a href={'/formats/' + f.id}>{f.name}</a>
                        <Resize
                          id={f.name}
                          width={size[f.id]}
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
            {rows.map(({ key, members }) => {
              const d = members[0]
              if (members.length === 1) return deviceRow(d)
              const open = openGroups.includes(key)
              const description = matrixVariants(members).replaceAll(' / ', '/')
              return (
                <Fragment key={key}>
                  <tr
                    className={'matrixGroup' + (open ? ' expanded' : '')}
                    data-variants={members.map((m) => m.id).join(',')}
                  >
                    <td>
                      <div className="deviceWithActions">
                        <button
                          type="button"
                          className="matrixGroupToggle"
                          aria-label={
                            (open ? '收起 ' : '展开 ') + d.name + ' 的 ' + members.length + ' 个变体'
                          }
                          aria-expanded={open}
                          title={d.vendor + ' · ' + d.name + ' · ' + description}
                          onClick={() => patch({ expanded: toggle(openGroups, key).join(',') })}
                        >
                          <span>
                            <b>{d.name}</b>
                            <span className="matrixBadge">
                              {members.length} 款 <ChevronDown size={13} />
                            </span>
                          </span>
                          <small>
                            {d.vendor} · {d.vendor === '海光' ? cardGeneration(d) + ' · ' : ''}
                            {description}
                          </small>
                          {showDate && <small>{timeLabel(d, showDate)}</small>}
                        </button>
                        <HideRow members={members} onHide={hide} />
                      </div>
                      <TargetBadge d={d} />
                    </td>
                    {open ? (
                      <td className="matrixGroupNote" colSpan={span}>
                        <span>精度支持一致，可按变体查看规格或加入对比。</span>
                      </td>
                    ) : (
                      cells(d, members)
                    )}
                  </tr>
                  {open && members.map((m) => deviceRow(m, true))}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </Scroller>
    </>
  )
}
function dcuDirectory(vendor = get('vendor'), family = get('family')) {
  if (vendor && vendor !== '海光') return false
  return family ? family.toLowerCase() === '深算 dcu' : vendor === '海光'
}
function filterPatch(key: string, value: string) {
  const next: Record<string, string> = { [key]: value }
  if (key === 'vendor' || key === 'family') {
    if (key === 'vendor' && value !== '海光') next.target = ''
    if (!dcuDirectory() || !dcuDirectory(next.vendor, next.family)) next.dcu = ''
  }
  return next
}
function selectField(key: string, options: string[], names: Record<string, string> = {}) {
  return (
    <label key={key}>
      {labels[key]}
      <select
        value={get(key)}
        onChange={(e) =>
          patch({
            ...filterPatch(key, e.target.value),
            ...(['precision', 'kind', 'density'].includes(key) ? { basis: '' } : {}),
          })
        }
      >
        <option value="">{key === 'releaseYear' ? '全部年份' : '全部' + labels[key]}</option>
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
  if (get('dcu') === 'generations' && (!get('vendor') || get('vendor') === '海光')) return <HygonOverview />
  return <HardwareDirectory />
}
function HardwareDirectory() {
  const { stars } = useApp()
  const matrix = path() === '/matrix',
    view = get('view'),
    ids = list('formats')
  const scopeMode = matrixMode(get('mode'))
  const pair = pairQuery()
  const pairFilter = scopeMode === 'native' && !!(pair.lhs || pair.rhs || pair.scaling)
  const pairActive = matrix && pairFilter
  const pairRows = new Map<string, OperandPair[]>()
  const [more, expand] = useState(() =>
      [
        'scope',
        'software',
        'status',
        'precision',
        'usage',
        'year',
        'releaseYear',
        'link',
        'kind',
        'density',
        'peak',
        'basis',
      ].some((k) => get(k)),
    ),
    [pick, setPick] = useState(false),
    [chooser, setChooser] = useState(false)
  const [widths, setWidths] = useState(read<Record<string, number>>('widths', {}))
  const [fields, setFields] = useState(read<string[]>('fields', defaults).filter((k) => columns[k]))
  const opts = [...params().entries()].filter(
    ([k, v]) =>
      labels[k] && (k !== 'level' || allowsLevel(scopeMode, v)) && (k !== 'software' || scopeMode === 'all'),
  )
  const instruction = get('instruction')
  const byInstruction = (d: Device) => d.support.filter((s) => s.instruction === instruction)
  const sort = get('sort'),
    desc = get('dir') === 'desc'
  const mode = isTimeMode(sort) ? sort : undefined
  const showTime = (d: Device) => timeLabel(d, mode)
  const query: PeakQuery = { precision: get('precision'), kind: get('kind'), density: get('density') }
  const ranking = sort === 'peak' || !!get('peak') || !!get('basis')
  const peakActive = ranking || Object.values(query).some(Boolean)
  const basisOptions = peaks.filter((p) => peakMatches(p, query) && !peakIssue(p) && !p.sparse)
  const basis = ranking ? selectBasis(basisOptions, { ...query, basis: get('basis') }) : undefined
  const candidate = (d: Device) =>
    ranking ? (basis ? findPeak(d, basis) : undefined) : d.peaks.find((p) => peakMatches(p, query))
  const visible = unique([...fields, ...(get('chip') ? ['chip'] : []), ...(peakActive ? ['peak'] : [])])
  const visibility = useHiddenDevices()
  const { hidden, hide, restore } = visibility
  const matched = devices
    .map((d) => projection(d, scopeMode, instruction))
    .filter((d) => {
      if (!filter(d, ids, stars, scopeMode)) return false
      if (pairFilter) {
        const found = operandPairs(D[d.id], instruction).filter((p) => pairMatch(p, pair))
        if (!found.length) return false
        pairRows.set(d.id, found)
      }
      if (peakActive) {
        const p = candidate(d)
        if (
          !p ||
          (ranking &&
            (compareIssue(d, p) || p.value < Number(get('peak')) || !Number.isFinite(Number(get('peak')))))
        )
          return false
      }
      return true
    })
  const showDcu =
    dcuDirectory() ||
    get('arch').startsWith('dcu-') ||
    (!!matched.length && matched.every((d) => d.vendor === '海光'))
  const pending = matched.filter((d) => scopeOf(d) === 'plan')
  const current = matched.filter(isProduct)
  const scope = get('scope')
  const planning = scope === 'plan' || (!scope && !current.length && pending.length > 0)
  const filtered = planning
    ? pending
    : ['chip', 'configuration'].includes(scope)
      ? current.filter((d) => scopeOf(d) === scope)
      : current
  const sortable = (d: Device) => {
    if (mode) return releaseTime(d, mode)?.value
    if (['power', 'memory', 'bandwidth'].includes(sort) && scopeIssue(d)) return undefined
    if (sort === 'power' && compareIssue(d, 'power')) return undefined
    return field(d, sort, candidate)
  }
  if (sort)
    filtered.sort((a, b) => {
      if (mode) return compareTime(releaseTime(a, mode)?.value, releaseTime(b, mode)?.value, desc)
      const x = sortable(a),
        y = sortable(b)
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1
      return (
        (sort === 'power' ? powerKind(a).localeCompare(powerKind(b)) : 0) ||
        (desc ? -1 : 1) *
          (typeof x === 'number' && typeof y === 'number'
            ? x - y
            : String(x).localeCompare(String(y), 'zh-CN', { numeric: true }))
      )
    })
  const rows = filtered.filter((d) => !hidden.has(d.id))
  const dateNote =
    mode === 'released' && showDcu && rows.length > 0 && rows.every((d) => !d.released)
      ? '这些板卡尚无可独立确认的正式发布日期。选择“型号记录”或“公开记录”可查到带时间的资料。'
      : mode && timeNote(rows, mode)
  // Hiding a row must not change the selected columns, even for instruction links.
  const subset = ids.length
    ? ids
    : instruction
      ? unique(filtered.flatMap((d) => byInstruction(d).map((s) => s.format)))
      : []
  const columnMode = get('cols')
  // Keep a stable selection for DCU even when the user hides a row or narrows the search.
  const focusDcu = scopeMode !== 'native' && showDcu && !ids.length && !instruction && !columnMode
  const focusNative = scopeMode === 'native' && !ids.length && !instruction && !columnMode
  const selection = matrixSelection(
    columnMode,
    focusNative
      ? nativeColumns
      : focusDcu
        ? unique(hygonCards.flatMap((d) => d.support.map((s) => s.format)))
        : subset,
  )
  const focusedColumns = selection.columns.join(',')
  const resetQuery = new URLSearchParams()
  if (matrix && columnMode) resetQuery.set('cols', columnMode)
  if (matrix && scopeMode !== 'all') resetQuery.set('mode', scopeMode)
  const resetFilters = path() + (resetQuery.size ? '?' + resetQuery : '')
  const hardwareQuery = params()
  const matrixQuery = params()
  // Old format and instruction links without a column setting open on their relevant formats.
  // New filtering in the directory keeps the independently selected columns instead.
  if (!matrix && !columnMode && (ids.length || instruction)) matrixQuery.set('cols', 'all')
  function toggleFormat(id: string) {
    const next = toggle(ids, id).join(',')
    if (matrix && !columnMode && !ids.length && !instruction)
      patch({ formats: next, cols: focusDcu || focusNative ? focusedColumns : 'all' })
    else patch({ formats: next })
  }
  function changeColumns(next: string[] | null) {
    const value = next === null ? 'auto' : next.length === formats.length ? 'all' : next.join(',')
    if (value !== columnMode) patch({ cols: value }, false)
  }
  const by = (k: string) => patch({ sort: k, dir: sort === k && !desc ? 'desc' : 'asc' })
  const pairCount = pairFilter ? rows.reduce((n, d) => n + (pairRows.get(d.id)?.length ?? 0), 0) : 0
  const cols = ['name', ...visible]
  function entries() {
    const out: Entry[] = []
    for (const d of rows) {
      const group = '硬件规格',
        device = d
      out.push({ group, device, key: '条目类型', value: scopeLabels[scopeOf(d)], refs: d.refs })
      if (d.vendor === '海光')
        out.push({
          group,
          device,
          key: '产品代际',
          value: cardGeneration(d),
          refs: d.evidence?.arch ?? d.refs,
        })
      const target = targetOf(d)
      if (target) out.push({ group, device, key: '编译目标', value: target.target, refs: [...target.refs] })
      if (scopeMode !== 'all') {
        out.push({
          group,
          device,
          key: '判定范围',
          value: pairFilter ? '原生矩阵乘 · 左右输入' : viewNames[scopeMode],
          refs: [],
        })
        for (const note of familyNotes(d))
          out.push({ group: '规格旁证', device, key: note.label, value: note.value, refs: note.refs })
      }
      if (visible.includes('date') || mode) {
        const time = releaseTime(d, mode)
        out.push({
          group,
          device,
          key: mode ? '排序依据 · ' + timeModes[mode] : '时间依据',
          value: showTime(d),
          refs: time ? sourcesFor(d, time.key) : [],
        })
        for (const event of eventKeys) {
          if (d[event])
            out.push({
              group,
              device,
              key: events[event] + '时间',
              value: d[event],
              refs: sourcesFor(d, event),
            })
        }
      }
      for (const k of visible) {
        if (k === 'date' || (k === 'software' && scopeMode !== 'all')) continue
        const key = columns[k]
        const p = candidate(d)
        if (k === 'peak' && p) out.push({ group, device, key: peakLabel(p), ...measure(d, p) })
        else if (k === 'memory' || k === 'bandwidth' || k === 'power')
          out.push({ group, device, key, ...measure(d, k) })
        else if (k === 'software' && d.software.length) {
          for (const f of d.software)
            out.push({ group, device, key: f.label, value: f.value, refs: f.refs ?? d.refs })
        } else {
          const value = field(d, k, candidate)
          out.push({
            group,
            device,
            key,
            value: value ?? '待核实',
            refs: value === undefined ? [] : sourcesFor(d, k as keyof Device),
          })
        }
      }
      if (pairFilter) {
        for (const p of pairRows.get(d.id) ?? []) {
          const side = (id: string, scheme?: string) =>
            fmt(id) + (scheme ? '（' + schemeLabel(scheme) + '）' : '')
          out.push({
            group: '左右输入',
            device,
            key: side(p.left, p.leftScheme) + ' × ' + side(p.right, p.rightScheme),
            value: p.instruction,
            conditions: [
              proofLabels[p.proof],
              p.scale || '无块级缩放因子',
              '累加 ' + (p.acc || '待核实'),
              '输出 ' + (p.output || '待核实'),
              p.layout,
            ]
              .filter(Boolean)
              .join(' · '),
            refs: p.refs,
          })
        }
      } else
        for (const f of matrix ? selection.columns : ids) {
          const records: ViewSupport[] = d.support.filter((s) => s.format === f)
          const summaries = comparisonSupport(records)
          if (!summaries.length) summaries.push({ value: '待核实', refs: [] })
          summaries.forEach((entry, i) => {
            const record = records[i]
            if (record?.proof) {
              entry.conditions = [proofLabels[record.proof], entry.conditions].filter(Boolean).join(' · ')
              entry.value = viewLabel(record) ?? entry.value
            }
            out.push({ group: '混合精度', device, key: fmt(f), ...entry })
          })
        }
      if (!visible.length && !matrix && !ids.length)
        out.push({ group, device, key: '硬件变体', value: variantOf(d), refs: d.refs })
    }
    return out
  }
  const formatOption = (id: string) => (
    <button
      key={id}
      aria-pressed={ids.includes(id)}
      className={'chip ' + (ids.includes(id) ? 'on' : '')}
      onClick={() => toggleFormat(id)}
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
            ? pairActive
              ? '两侧按乘数编码和分块方式分别列出。点型号旁的 × 可暂时隐藏该配置。'
              : '型号旁的 × 可暂时隐藏该行。精度标签中的 × 表示不支持标注的操作。'
            : '按硬件变体检索规格，选取 2–6 款加入对比。'
        }
      >
        <ExportButtons
          name={
            (pairFilter
              ? '左右输入'
              : matrix
                ? scopeMode === 'all'
                  ? '精度矩阵'
                  : viewNames[scopeMode]
                : '硬件目录') +
            '-' +
            rows.length
          }
          entries={entries}
          disabled={!rows.length}
        />
      </Heading>
      {matrix && <FormatNav matrix />}
      <section className="filters">
        {matrix && <ViewControls mode={scopeMode} q={pair} matches={pairActive ? pairCount : rows.length} />}
        {!matrix && scopeMode !== 'all' && (
          <div className="row scopeReminder">
            <button
              className="chip on"
              onClick={() => patch({ mode: '', level: '', lhs: '', rhs: '', scaling: '' })}
            >
              {viewNames[scopeMode]} <X />
            </button>
            {pairFilter ? (
              <>
                <button className="chip on" onClick={() => patch({ lhs: '', rhs: '', scaling: '' })}>
                  {pair.lhs ? fmt(pair.lhs) : '任意'} × {pair.rhs ? fmt(pair.rhs) : '任意'}{' '}
                  {pair.scaling === 'block'
                    ? '带块缩放'
                    : pair.scaling === 'none'
                      ? '无块缩放'
                      : schemeLabel(pair.scaling)}{' '}
                  <X />
                </button>
                <a className="more" href={'/matrix?' + matrixQuery}>
                  查看 {pairCount} 条输入组合 →
                </a>
              </>
            ) : (
              <small>沿用矩阵的精度筛选范围</small>
            )}
          </div>
        )}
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
            <label>
              条目范围
              <select
                value={planning ? 'plan' : scope === 'chip' || scope === 'configuration' ? scope : ''}
                onChange={(e) => patch({ scope: e.target.value })}
              >
                <option value="">产品与芯片</option>
                <option value="configuration">具体配置</option>
                <option value="chip">独立芯片</option>
                <option value="plan">预告与规划</option>
              </select>
            </label>
            {selectField(
              'year',
              devices
                .map((d) => d.date?.slice(0, 4) || '')
                .sort()
                .reverse(),
            )}
            {selectField(
              'releaseYear',
              [
                'known',
                'unknown',
                ...devices
                  .map((d) => d.released?.slice(0, 4) || '')
                  .sort()
                  .reverse(),
              ],
              releaseYearLabels,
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
            {scopeMode === 'all' && input('software', 'text')}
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
        {showDcu && (
          <div className="row dcuScope">
            <button
              className="more openGenerations"
              onClick={() => patch({ dcu: 'generations' }, false, false)}
            >
              深算代际概览 →
            </button>
            <a href="/targets">编译目标 →</a>
            <small>
              海光共 {unique(hygonCards.map((d) => d.name)).length} 个型号，{hygonCards.length} 种配置。
              {focusDcu && matrix ? '默认显示有记录的精度列，可在“显示列”中全选。' : '代际概览单独列出。'}
            </small>
          </div>
        )}
        {overviews
          .filter(
            (d) =>
              !d.generationOverview &&
              (d.vendor === get('vendor') ||
                d.arch === get('arch') ||
                d.family === get('family') ||
                (get('q') && normalized(d.name).includes(normalized(get('q'))))),
          )
          .map((d) => (
            <div className="row dcuScope" key={d.id}>
              <a href={'/hardware/' + d.id}>{d.name} · 系列概览 →</a>
              <small>系列披露单独列出。</small>
            </div>
          ))}
        <div className="row precisionBar">
          <strong>{matrix ? '按精度筛选' : '精度格式'}</strong>
          {['mxfp8', 'mxfp4', 'nvfp4', 'bf16', 'hifloat8'].map(formatOption)}
          <button className="more" aria-expanded={pick} onClick={() => setPick(!pick)}>
            {pick ? '收起' : '所有格式'}
            <ChevronDown />
          </button>
          <div className="precisionRules">
            <div className="seg" role="group" aria-label="匹配方式">
              {[
                ['all', '同时满足'],
                ['any', '任一满足'],
              ].map(([k, v]) => (
                <button
                  key={k}
                  aria-pressed={get('match', 'all') === k}
                  className={get('match', 'all') === k ? 'on' : ''}
                  onClick={() => patch({ match: k })}
                >
                  {v}
                </button>
              ))}
            </div>
            {scopeMode !== 'native' && (
              <select
                aria-label="支持层级"
                value={allowsLevel(scopeMode, get('level')) ? get('level') : ''}
                onChange={(e) => patch({ level: e.target.value })}
              >
                <option value="">全部支持层级</option>
                {Object.entries(levels)
                  .filter(([k]) => k !== 'no' && k !== 'unknown' && allowsLevel(scopeMode, k))
                  .map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>
        {pick &&
          families.map((f) => (
            <div className="row formatPick" key={f}>
              <small>{f}</small>
              {formats.filter((x) => x.family === f).map((x) => formatOption(x.id))}
            </div>
          ))}
        {(opts.length > 0 || ids.length > 0 || pairActive) && (
          <div className="row applied">
            {opts.map(([k, v]) => (
              <button className="chip on" key={k} onClick={() => patch(filterPatch(k, ''))}>
                {labels[k]}{' '}
                {k === 'releaseYear'
                  ? releaseYearLabels[v] || v
                  : k === 'arch'
                    ? A[v]?.name
                    : k === 'basis'
                      ? basis
                        ? peakLabel(basis)
                        : '失效'
                      : k === 'level'
                        ? levels[v as keyof typeof levels]
                        : k === 'stars'
                          ? ''
                          : v}
                <X />
              </button>
            ))}
            {ids.map((id) => (
              <button className="chip on" key={id} onClick={() => toggleFormat(id)}>
                {fmt(id)}
                <X />
              </button>
            ))}
            <a href={resetFilters}>重置筛选</a>
          </div>
        )}
      </section>
      {planning && (
        <p className="muted">当前仅列预告与规划。产品尚未按此配置核实交付，不计入现有产品的精度覆盖率。</p>
      )}
      {!planning && (scope === 'chip' || scope === 'configuration') && (
        <button className="chip on" onClick={() => patch({ scope: '' })}>
          {scopeLabels[scope]} <X />
        </button>
      )}
      <div id="matrix-results" className="toolbar row between">
        <div className="directoryCount">
          <strong data-testid="count" tabIndex={-1}>
            <span className="resultNumber" key={rows.length}>
              {rows.length}
            </span>{' '}
            {planning ? '项规划或预告' : showDcu ? '种配置' : '个变体'}
          </strong>
          {planning ? (
            <button className="more" onClick={() => patch({ scope: 'product' }, false)}>
              返回具体产品
            </button>
          ) : (
            pending.length > 0 && (
              <button className="more" onClick={() => patch({ scope: 'plan' }, false)}>
                另有 {pending.length} 项预告与规划 →
              </button>
            )
          )}
          {pairActive && <small>{pairCount} 条输入组合</small>}
          {matrix && !pairActive && !planning && rows.length > 0 && (
            <MatrixCoverage
              mode={scopeMode}
              rows={rows}
              columns={selection.columns}
              instruction={instruction}
              onChange={changeColumns}
            />
          )}
          <HiddenDevices visibility={visibility} filtered={filtered} />
        </div>
        <div className="row directoryActions">
          <select
            aria-label="排序"
            value={sort}
            onChange={(e) => patch({ sort: e.target.value, dir: 'desc' })}
          >
            <option value="">默认排序</option>
            <optgroup label="按时间排序">
              {Object.entries(timeModes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </optgroup>
            {['name', ...Object.keys(columns).filter((k) => k !== 'date')].map((k) => (
              <option key={k} value={k}>
                {columns[k] || '型号'}
              </option>
            ))}
          </select>
          {sort && (
            <button className="btn sortDirection" onClick={() => by(sort)}>
              {desc ? '降序' : '升序'}
            </button>
          )}
          {matrix && !pairActive && <MatrixColumns {...selection} onChange={changeColumns} />}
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
              href={'/hardware?' + hardwareQuery.toString().replace('view=grid', 'view=table')}
            >
              <List size={17} />
            </a>
            <a
              aria-label="画廊"
              className={!matrix && view === 'grid' ? 'on' : ''}
              href={
                '/hardware?' + new URLSearchParams({ ...Object.fromEntries(hardwareQuery), view: 'grid' })
              }
            >
              <LayoutGrid size={17} />
            </a>
            <a className={matrix ? 'on' : ''} href={'/matrix?' + matrixQuery}>
              <Grid2x2 size={16} /> 矩阵
            </a>
          </div>
        </div>
      </div>
      {(peakActive || visible.includes('peak')) && (
        <div className="cmpBasis">
          <label>
            峰值比较口径
            <select
              aria-label="峰值比较口径"
              value={get('basis') || (ranking && basis ? metricId(basis) : '')}
              onChange={(e) => patch({ basis: e.target.value })}
            >
              <option value="">{ranking && !basis ? '无可比口径' : '自动选择'}</option>
              {basisOptions.map((p) => (
                <option key={metricId(p)} value={metricId(p)}>
                  {peakLabel(p)} · {unit(p)}
                </option>
              ))}
            </select>
          </label>
          <p>
            {ranking
              ? basis
                ? '仅保留同口径、已发布或已部署的具体变体。最低峰值单位为 ' + unit(basis) + '。'
                : '该条件下没有可排序的明确口径，请清除最低峰值或取消峰值排序，以查看原始披露。'
              : '未指定口径时按资料顺序展示首项。指定门槛或排序后限定同一精度、计算单元、稀疏性、累加和输出。'}
          </p>
          {ranking && (
            <button
              className="more"
              onClick={() => patch({ basis: '', peak: '', sort: sort === 'peak' ? '' : sort })}
            >
              取消峰值比较
            </button>
          )}
        </div>
      )}
      {['power', 'memory', 'bandwidth'].includes(sort) && (
        <p className="footnote">
          只排列已发布或已部署变体的已知值。{sort === 'power' ? '按功耗定义分组，缺少定义的保留原顺序。' : ''}{' '}
          口径不明的项目置于末尾。
        </p>
      )}
      {dateNote && <p className="footnote">{dateNote}</p>}
      {!rows.length && filtered.length ? (
        <Empty text="当前筛选结果已全部隐藏">
          <button className="btn restoreCurrent" type="button" onClick={() => restore(filtered)}>
            恢复当前结果
          </button>
        </Empty>
      ) : !rows.length ? (
        <Empty text={pairFilter ? '暂未收录符合条件的左右输入组合' : '没有符合全部生效条件的硬件'}>
          <p>可移除上方条件，未知参数不会视作满足。</p>
          <a href={resetFilters}>重置筛选</a>
        </Empty>
      ) : pairActive ? (
        <PairTable rows={rows} pairs={pairRows} hide={hide} time={mode ? showTime : undefined} />
      ) : matrix ? (
        <Matrix
          scopeMode={scopeMode}
          key={(selection.custom ? 'manual:' : 'auto:') + selection.columns.join(',')}
          showDate={mode}
          rows={visibleMatrixRows(
            matrixRows(
              filtered.map((d) => D[d.id]),
              mode ? showTime : sort ? sortable : undefined,
            ),
            hidden,
          )}
          hide={hide}
          instruction={instruction}
          subset={selection.columns}
        />
      ) : view === 'grid' ? (
        <div className="cards">
          {rows.map((d) => (
            <Card
              d={d}
              key={d.id}
              detail
              action={<HideRow members={[d]} onHide={hide} />}
              time={mode ? showTime(d) : undefined}
            />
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
                    const order = k === 'date' && mode ? mode : k
                    const w = widths[k] || (k === 'name' ? 228 : k === 'arch' || k === 'date' ? 144 : 114)
                    return (
                      <th key={k} style={{ width: w, minWidth: w, maxWidth: w }}>
                        <button onClick={() => by(order)}>
                          {k === 'date' && mode ? timeModes[mode] : columns[k] || '型号与变体'}{' '}
                          {sort === order ? desc ? '↓' : '↑' : <ArrowUpDown size={13} />}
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
                      <div className="row between deviceWithActions">
                        <Identity d={d} time={mode && !visible.includes('date') ? showTime(d) : undefined} />
                        <div className="deviceActions">
                          <Add d={d} />
                          <HideRow members={[d]} onHide={hide} />
                        </div>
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
                              mode={scopeMode}
                              only={d.support.find((s) => s.format === id && s.level === get('level'))}
                            />
                          ))}
                        </div>
                      </td>
                    )}
                    {visible.map((k) => {
                      const v = field(d, k, candidate)
                      return (
                        <td
                          className={typeof v === 'number' ? 'mono' : ''}
                          key={k}
                          style={{ maxWidth: widths[k] || 150 }}
                        >
                          {k === 'date' ? (
                            <small>{showTime(d)}</small>
                          ) : k === 'arch' ? (
                            <a href={'/architectures/' + d.arch}>{v}</a>
                          ) : (
                            (v ?? <small>待核实</small>)
                          )}
                          {k === sort && sortable(d) === undefined && v !== undefined && (
                            <small className="cmpReason limited">不参与排序</small>
                          )}
                          {k === 'peak' && v && (
                            <small>
                              {' ' + unit(candidate(d)!)}
                              <br />
                              {peakLabel(candidate(d)!)}
                              <Ref
                                ids={measure(d, candidate(d)!).refs}
                                context={[
                                  variantOf(d),
                                  peakLabel(candidate(d)!),
                                  measure(d, candidate(d)!).conditions,
                                  candidate(d)!.formula,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              />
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
          <p className="footnote">拖动表头右边缘调整列宽。带宽按十进制 GB/s 计。</p>
        </>
      )}
    </>
  )
}
