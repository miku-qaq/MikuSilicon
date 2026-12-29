import type { Device } from './model'

// Scope describes what the cited specification covers, independently of product status.
// A deployment such as H20-3e can have an old "announced" status and still be a configuration.
export const scopeLabels = {
  configuration: '具体配置',
  chip: '芯片',
  plan: '预告与规划',
  generation: '代际概览',
  series: '系列概览',
} as const
export type RecordScope = keyof typeof scopeLabels
const silicon = new Set(['rubin-gpu', 'ascend-310', 'ascend-910', 'ascend-950dt', 'ascend-950pr'])
const previews = new Set(['b100', 'rubin-cpx', 'mi430x', 'mi440x'])

export function scopeOf(d: Device): RecordScope {
  if (d.generationOverview) return 'generation'
  if (d.id === 'br2xx') return 'series'
  if (['路线图', '已取消', '未发布'].includes(d.status) || previews.has(d.id)) return 'plan'
  if (silicon.has(d.id)) return 'chip'
  return 'configuration'
}

export const isOverview = (d: Device) => ['generation', 'series'].includes(scopeOf(d))
export const isProduct = (d: Device) => ['configuration', 'chip'].includes(scopeOf(d))
