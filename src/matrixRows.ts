import type { Device, Fact, Support } from './model'

// Compare every field, including evidence. Only record, property and citation order may vary.
function signature(records: (Support | Fact)[]) {
  return records
    .map((row) => JSON.stringify({ ...row, refs: row.refs?.slice().sort() }, Object.keys(row).sort()))
    .sort()
}

// Group the filtered variants before projecting the matrix to visible columns or one instruction.
export function matrixRows(
  rows: Device[],
  sortValue?: (d: Device) => string | number | undefined,
): Device[][] {
  // Avoid comparing support records for unique model names in this filtered view.
  const counts = new Map<string, number>()
  for (const d of rows) counts.set(d.name, (counts.get(d.name) ?? 0) + 1)
  const groups = new Map<string, Device[]>()
  for (const d of rows) {
    const mergeable = counts.get(d.name)! > 1 && d.support.some((s) => s.level !== 'unknown' && s.refs.length)
    const key = mergeable
      ? JSON.stringify([
          d.vendor,
          d.family,
          d.name,
          d.arch,
          d.chip,
          d.cc,
          d.status,
          sortValue?.(d),
          signature(d.support),
          signature(d.software),
        ])
      : d.id
    const group = groups.get(key)
    if (group) group.push(d)
    else groups.set(key, [d])
  }
  return [...groups.values()]
}

export function matrixVariants(rows: Device[]): string {
  const sizes = new Map<string, Set<number>>()
  for (const { variant, memory } of rows) {
    const label = variant.split(' · ')
    const index = label.indexOf(memory + ' GB')
    if (memory == null || index < 0) return rows.map((d) => d.variant).join('，')
    label.splice(index, 1)
    const name = label.join(' · ')
    const capacities = sizes.get(name) ?? new Set<number>()
    capacities.add(memory)
    sizes.set(name, capacities)
  }

  // Combine form factors only when their available capacities match after filtering.
  const combinations = new Map<string, string[]>()
  for (const [name, capacities] of sizes) {
    const capacity = [...capacities].sort((a, b) => a - b).join(' / ') + ' GB'
    const names = combinations.get(capacity) ?? []
    names.push(name)
    combinations.set(capacity, names)
  }
  return [...combinations]
    .map(([capacity, names]) => [names.join(' / '), capacity].filter(Boolean).join(' · '))
    .join('，')
}

// Keep expansion keys stable while an individual member is temporarily hidden.
// Only visible members can contribute to a label, evidence panel or group action.
export function visibleMatrixRows(groups: Device[][], hidden: ReadonlySet<string>) {
  return groups.flatMap((group) => {
    const members = group.filter((d) => !hidden.has(d.id))
    if (!members.length) return []
    const key = group
      .map((m) => m.id)
      .sort()
      .join('~')
    return [{ key, members }]
  })
}
