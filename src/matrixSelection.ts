import { formats } from './precision'

// 格式目录已按矩阵的精度族和族内顺序排列，表头与导出共用这一顺序。
const order = formats.map((f) => f.id)

function ordered(ids: string[]) {
  const selected = new Set(ids.map((id) => id.trim().toLowerCase()))
  return order.filter((id) => selected.has(id))
}

export function matrixSelection(raw: string, subset: string[]) {
  const matched = ordered(subset)
  const automatic = matched.length ? matched : order.slice()
  const picked = ordered(raw.split(','))
  // 即使与当前筛选的列相同，手动指定的列也要在下次筛选时保持不变。
  const custom = picked.length > 0
  return { columns: custom ? picked : automatic, automatic, custom }
}
