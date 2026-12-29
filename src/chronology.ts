import type { Device } from './model'

// A dated specification, a public announcement and a launch can be different events.
export const events = {
  date: '公布',
  released: '正式发布',
  documentedBy: '公开记录',
  modelDocumentedBy: '型号记录',
  launch: '上市',
  supply: '供货',
} as const
export type EventKey = keyof typeof events
export const eventKeys = Object.keys(events) as EventKey[]
type Timeline = Pick<Device, EventKey>
export const timeModes = {
  date: '综合时间',
  announced: '公布时间',
  released: '正式发布',
  launch: '上市时间',
  supply: '实际供货',
  modelDocumentedBy: '型号记录',
  documentedBy: '公开记录',
} as const
export type TimeMode = keyof typeof timeModes
export function isTimeMode(key: string): key is TimeMode {
  return Object.hasOwn(timeModes, key)
}

export function displayTime(value: string) {
  return value.replace(/^(\d{4})-Q([1-4])$/, '$1 年第 $2 季度')
}

export function validTime(s: string) {
  if (/^\d{4}-Q[1-4]$/.test(s)) return true
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(s)) return false
  const padded = s.length === 4 ? s + '-01-01' : s.length === 7 ? s + '-01' : s
  const dt = new Date(padded + 'T00:00:00Z')
  return Number.isFinite(dt.valueOf()) && dt.toISOString().slice(0, 10) === padded
}

// Compare at shared precision. Never turn 2023 into January 1 in the database or UI.
function parts(s: string) {
  const [year, unit, day] = s.split('-')
  const month = Number(unit)
  const quarter = unit?.startsWith('Q') ? Number(unit[1]) : Math.ceil(month / 3)
  return [Number(year), quarter, month, Number(day)]
}

function compare(a?: string, b?: string, desc = false, overlapEqual = false) {
  if (!a || !b) return overlapEqual ? 0 : Number(!a) - Number(!b)
  const left = parts(a),
    right = parts(b)
  for (let i = 0; i < left.length; i++) {
    // Unknown subdivisions always follow the known ones within the same period.
    if (!left[i] || !right[i]) return overlapEqual ? 0 : Number(!left[i]) - Number(!right[i])
    if (left[i] !== right[i]) return (left[i] - right[i]) * (desc ? -1 : 1)
  }
  return 0
}
export function before(a?: string, b?: string) {
  return compare(a, b, false, true) < 0
}
export function compareTime(a?: string, b?: string, desc = false) {
  return compare(a, b, desc)
}

function event(key: EventKey, value: string) {
  return { key, value, label: events[key] + ' ' + displayTime(value) }
}

export function releaseTime(d: Timeline, mode: TimeMode = 'date') {
  if (mode !== 'date') {
    const key = mode === 'announced' ? 'date' : mode
    const value = d[key]
    return value ? event(key, value) : undefined
  }
  if (d.date) return event('date', d.date)
  if (d.released) return event('released', d.released)
  let earliest: ReturnType<typeof event> | undefined
  for (const key of ['documentedBy', 'launch', 'supply'] as const) {
    const value = d[key]
    if (value && (!earliest || compareTime(value, earliest.value) < 0)) earliest = event(key, value)
  }
  // Only use model-level evidence when there is no date specific to this configuration.
  return earliest ?? (d.modelDocumentedBy ? event('modelDocumentedBy', d.modelDocumentedBy) : undefined)
}

export function timeLabel(d: Timeline, mode: TimeMode = 'date') {
  return releaseTime(d, mode)?.label ?? (mode === 'date' ? '时间' : timeModes[mode]) + '待核实'
}

export function timeNote(rows: Timeline[], mode: TimeMode = 'date') {
  if (!rows.length) return ''
  const unknown = rows.filter((d) => !releaseTime(d, mode)).length
  const approximate = rows.some((d) => {
    const v = releaseTime(d, mode)?.value
    return v && v.length < 10
  })
  if (mode === 'date' && rows.every((d) => d.date) && (rows.length === 1 || !approximate)) return ''
  const info =
    mode === 'date'
      ? '优先按公布时间排序。缺失时参考正式发布、公开记录、上市或供货，没有配置时间时参考型号记录。资料日期不代表首发日。'
      : '仅按' + timeModes[mode] + '排序，' + (rows.length - unknown) + ' 个变体有依据。'
  return [
    info,
    mode === 'released' && '仅收录有正式发布依据的条目时间，未用公布、采购或供货时间推算。',
    mode === 'modelDocumentedBy' && '按型号在资料中出现的时间排列，未必涵盖本行配置。',
    mode === 'documentedBy' && '按已有公开资料的时间排列，不能据此确定首发日。',
    unknown > 0 && unknown + ' 个变体时间待核实，始终排在末尾。',
    approximate && '同一时段内，日期更精确的排在前面。',
  ]
    .filter(Boolean)
    .join(' ')
}
