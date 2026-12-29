import type { Device } from './model'

// A named specification must link to the exact document(s) used for that field.
export const specLabels = {
  memory: '显存 GB',
  memoryType: '显存类型',
  bandwidth: '显存带宽 GB/s',
  power: '功耗 W',
  chip: '芯片',
  cc: 'CUDA 计算能力',
  bus: '主机总线',
  link: '加速器互联',
  duplexGBs: '双向带宽 GB/s',
} as const satisfies Partial<Record<keyof Device, string>>
export const specFields = Object.keys(specLabels) as (keyof typeof specLabels)[]
