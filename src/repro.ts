import { version } from '../package.json'
import type { Device, Peak } from './model'
export const repository = 'https://github.com/miku-qaq/MikuSilicon'
export const revision = version
export const formulaVersion = '1'
export const peakId = (p: Peak) =>
  [p.format, p.matrix ? 'matrix' : 'general', p.sparse ? 'sparse' : 'dense', p.acc || 'na', p.output || 'na']
    .map((x) => x.toLowerCase().replace(/\s+/g, '-'))
    .join('.')
export const resolvePeak = (peaks: Peak[], key: string) => {
  if (!key) return peaks.find((p) => p.format === 'fp16' && p.matrix && !p.sparse) ?? peaks[0]
  return /^\d+$/.test(key) ? peaks[Number(key)] : peaks.find((p) => peakId(p) === key)
}
export function snapshot(url: string, d: Device, fields: [string, string][]) {
  const u = new URL(url)
  u.searchParams.set('device', d.id)
  u.searchParams.set('dataRev', revision)
  u.searchParams.set('formulaRev', formulaVersion)
  for (const [key, val] of fields) if (key) u.searchParams.set(key, val || ' ')
  return u.toString()
}
