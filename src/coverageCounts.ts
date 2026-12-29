import { isProduct } from './scope'
import { available } from './catalog'
import type { Device, Support } from './model'

// One conclusion per variant and format. One operating mode can be excluded
// even when another works. Do not add exclusions on top of positive paths.
export function evidenceState(entries: Support[]) {
  if (entries.some(available)) return 'path'
  if (entries.some((s) => s.level === 'no')) return 'excluded'
  return entries.length ? 'partial' : 'missing'
}

const counts = () => ({ path: 0, excluded: 0, partial: 0, missing: 0 })

export function matrixCoverage(rows: Device[], columns: string[], instruction = '') {
  const totals = counts()
  const formats = columns.map((id) => ({ id, ...counts() }))
  const eligible = rows.filter(isProduct)
  for (const d of eligible) {
    const records = instruction ? d.support.filter((s) => s.instruction === instruction) : d.support
    for (const column of formats) {
      const state = evidenceState(records.filter((s) => s.format === column.id))
      column[state]++
      totals[state]++
    }
  }
  return { formats, totals, known: totals.path + totals.excluded, total: eligible.length * columns.length }
}
