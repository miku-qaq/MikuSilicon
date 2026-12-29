import type { Device } from './model'

const events = { date: '公布', documentedBy: '公开记录', launch: '上市', supply: '供货' }
type Timeline = Pick<Device, keyof typeof events>

// Prefer the announcement. Otherwise use the earliest dated evidence for this variant.
// ISO dates retain the source's precision. Plans and database edits are never hardware events.
export function releaseTime(d: Timeline) {
  const event = (key: keyof Timeline, value: string) => ({ key, value, label: events[key] + ' ' + value })
  if (d.date) return event('date', d.date)
  let earliest: ReturnType<typeof event> | undefined
  for (const key of ['documentedBy', 'launch', 'supply'] as const) {
    const value = d[key]
    if (value && (!earliest || value < earliest.value)) earliest = event(key, value)
  }
  return earliest
}

export function timeLabel(d: Timeline) {
  return releaseTime(d)?.label ?? '时间待核实'
}

export function timeNote(rows: Timeline[]) {
  const fallback = rows.filter((d) => !d.date)
  if (!fallback.length) return ''
  const unknown = fallback.filter((d) => !releaseTime(d)).length
  return [
    fallback.length > unknown &&
      '缺少公布日期时，按已核实的公开记录、上市或供货时间排序。公开记录仅表明当时已有资料。',
    unknown > 0 && `${unknown} 个变体时间待核实，始终排在末尾。`,
  ]
    .filter(Boolean)
    .join(' ')
}
