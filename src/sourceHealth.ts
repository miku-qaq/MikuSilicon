import snapshot from './sourceHealth.snapshot.json'
import { S } from './catalog'

export const auditLabels = {
  ok: '链接可达',
  blocked: '访问受限，需人工核对',
  login: '需登录核对',
  rate: '站点限流，稍后重试',
  timeout: '检查超时',
  server: '上游服务异常',
  network: '网络异常',
  missing: '疑似失效，待复核',
  gone: '连续两次返回未找到',
  unknown: '',
}
export type AuditState = keyof typeof auditLabels
export interface AuditRow {
  ids: string[]
  url: string
  checked: string
  state: AuditState
  code?: number
  repeatCode?: number
  type?: string
  modified?: string
  etagHash?: string
  destinationHash?: string
  sample?: string
  digest?: string
}
export function auditLabel(row: AuditRow | undefined) {
  if (!row || !row.checked || !auditLabels[row.state]) return undefined
  return (
    '自动检查 · ' +
    row.checked +
    ' · ' +
    auditLabels[row.state] +
    (row.code ? '（HTTP ' + row.code + '）' : '')
  )
}
const records = new Map<string, AuditRow>()
for (const row of snapshot as AuditRow[]) for (const id of row.ids) records.set(id, row)
export function sourceHealth(id: string): string | undefined {
  const row = records.get(id)
  if (!row || !S[id]) return undefined
  const url = new URL(S[id].url)
  url.hash = ''
  return url.href === row.url ? auditLabel(row) : undefined
}
