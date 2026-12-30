// Audit only scientific claims, not display order or generated timestamps.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { devices, sources, targets } from '../src/catalog'
import type { Device, Source } from '../src/model'
import { specFields } from '../src/specFields'
import { eventKeys } from '../src/chronology'
import { scopeOf, isOverview } from '../src/scope'
import { operandPairs, operandSchemes } from '../src/operandPairs'
import { familyNotes, projection } from '../src/matrixView'
const file = new URL('../docs/review-lock.json', import.meta.url)
const digest = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 24)
type Lock = Record<string, string>
export function claims(ds: Device[], ss: Source[]) {
  const rows: Lock = {}
  rows['operand-schemes'] = digest(operandSchemes)
  for (const t of targets)
    rows['target/' + t.id] = digest([t.vendor, t.names, t.summary, t.facts, t.mappings])
  for (const s of ss) {
    rows['source/' + s.id] = digest([s.url, s.org, s.version, s.kind, s.section, s.scope])
  }
  for (const d of ds) {
    if (!isOverview(d)) {
      rows['matrix/' + d.id] = digest([
        projection(d, 'native').support.map(digest).sort(),
        projection(d, 'hardware').support.map(digest).sort(),
        operandPairs(d).map(digest).sort(),
        familyNotes(d),
      ])
    }
    rows['device/' + d.id] = digest([
      scopeOf(d),
      d.variant,
      d.vendor,
      d.arch,
      d.status,
      ...[...specFields, ...eventKeys].map((k) => d[k]),
      d.evidence,
      d.support.map((x) => digest(x)).sort(),
      d.peaks.map((x) => digest(x)).sort(),
      ...[d.specs, d.compute, d.storage, d.network, d.software, d.research, d.notes].map((group) =>
        group?.map((x) => digest(x)).sort(),
      ),
    ])
  }
  return rows
}
export function changesSince(lock: Lock, ds: Device[], ss: Source[]) {
  const next = claims(ds, ss)
  const changed = [...new Set([...Object.keys(lock), ...Object.keys(next)])].filter(
    (k) => lock[k] !== next[k],
  )
  const errors: string[] = []
  for (const s of ss) {
    if (
      changed.includes('source/' + s.id) &&
      ![s.org, s.version, s.section, s.scope, s.kind, s.url].every((x) => x?.trim())
    )
      errors.push(s.id + ' 新增或改版来源缺机构、版本、章节、适用范围、类别或地址')
  }
  return { changed, errors, next }
}
export function checkLock() {
  const prior: Lock = JSON.parse(readFileSync(file, 'utf8'))
  const { changed, errors, next } = changesSince(prior, devices, sources)
  if (errors.length) throw new Error(errors.join('\n'))
  if (changed.length) {
    console.log('需复核', changed.join(' '))
    if (!process.argv.includes('--accept') || fileURLToPath(import.meta.url) !== resolve(process.argv[1]))
      throw new Error('核对变更字段、来源和适用范围后运行 npm run audit:claims -- --accept，并审阅差异')
    writeFileSync(file, JSON.stringify(next, null, 2) + '\n')
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) checkLock()
