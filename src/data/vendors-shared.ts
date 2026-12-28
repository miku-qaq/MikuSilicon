import type { Source, Fact, Peak, Support, Level } from '../model'

export const verified = '2026-12-28'
export function src(
  id: string,
  org: string,
  title: string,
  url: string,
  version: string,
  section: string,
  scope: string,
  kind = '官方资料',
): Source {
  return { id: 'v-' + id, org, title, url, version, section, scope, checked: verified, kind }
}
export const refs = (...ids: string[]) => ids.map((id) => 'v-' + id)
export const fact = (label: string, value: string, ...ids: string[]): Fact => ({
  label,
  value,
  ...(ids.length ? { refs: refs(...ids) } : {}),
})
export const peak = (
  format: string,
  value: number,
  matrix: boolean,
  source: string,
  note: string,
  extra?: Partial<Peak>,
): Peak => ({ format, value, matrix, note, refs: refs(source), ...extra })
export function cap(
  format: string,
  level: Level,
  detail: string,
  ids: string[],
  extra?: Partial<Support>,
): Support {
  return { format, level, detail, refs: refs(...ids), ...extra }
}
