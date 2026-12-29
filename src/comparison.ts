import { isOverview, scopeOf } from './scope'
import { compareTime } from './chronology'
import { A, levels, fmt, peakLabel, unique, unit } from './catalog'
import type { Device, Peak, Support } from './model'

export const scalar = {
  memory: ['显存容量', 'GB'],
  bandwidth: ['显存带宽', 'GB/s'],
  duplexGBs: ['互联双向带宽', 'GB/s'],
  power: ['标称功耗', 'W'],
} as const
export type Scalar = keyof typeof scalar
export type Metric = Scalar | Peak
export const metricLabel = (metric: Metric) =>
  typeof metric === 'string' ? scalar[metric][0] : peakLabel(metric)
export const metricUnit = (metric: Metric) => (typeof metric === 'string' ? scalar[metric][1] : unit(metric))
export const metricId = (m: Metric) =>
  typeof m === 'string'
    ? m
    : [
        m.format,
        m.matrix ? 'matrix' : 'general',
        m.sparse ? 'sparse' : 'dense',
        m.acc || '-',
        m.output || '-',
      ]
        .map(encodeURIComponent)
        .join(':')
export const peakTypes = (rows: Device[]) => [
  ...new Map(rows.flatMap((d) => d.peaks.map((p) => [metricId(p), p] as const))).values(),
]
export const findPeak = (d: Device, p: Peak) => d.peaks.find((v) => metricId(v) === metricId(p))
export const sourcesFor = (d: Device, k: keyof Device) =>
  k === 'evidence' ? d.refs : (d.evidence?.[k] ?? d.refs)

// Absence of public evidence never implies a zero or a known matrix output.
export function scopeIssue(d: Device) {
  if (isOverview(d)) return '代际或系列概览'
  if (scopeOf(d) === 'chip') return '芯片、系统或样片口径'
  if (!['已上市', '已发布', '已部署'].includes(d.status)) return '状态为' + d.status
  if (/芯片上限|系列上限|集群|整机|代际记录|工程样片|SoC|APU|CloudMatrix/.test(d.variant))
    return '芯片、系统或样片口径'
  return ''
}
export function peakIssue(p: Peak) {
  if (['fp8', 'fp6', 'fp4'].includes(p.format)) return fmt(p.format) + ' 编码未细分'
  if (p.matrix && (!p.acc || !p.output))
    return (
      '矩阵' +
      (!p.acc ? '累加' : '') +
      (!p.acc && !p.output ? '与' : '') +
      (!p.output ? '输出' : '') +
      '精度待核'
    )
  if (p.sparse && !/2[:：]4/.test(p.note || '')) return '稀疏模式待核'
  return ''
}
export function powerKind(d: Device) {
  const text = (d.specs ?? [])
    .filter((f) => /功耗|功率|散热/.test(f.label))
    .map((f) => f.value)
    .join(' ')
  const kinds = unique(text.match(/\b(TDP|TBP|TGP)\b/g) ?? [])
  return kinds.length === 1 ? kinds[0] : ''
}
export function compareIssue(d: Device, m: Metric, base?: Device, efficiency = false): string {
  const issue = scopeIssue(d)
  if (issue) return issue
  if (typeof m !== 'string') {
    const p = findPeak(d, m)
    if (!p) return '缺少同口径峰值'
    const invalid = peakIssue(p)
    if (invalid) return invalid
    if (p.sparse && base && d.vendor !== base.vendor) return '跨厂商稀疏约定待核'
  } else if (d[m] === undefined) return '未公布该参数'
  if (m === 'duplexGBs' && (!d.link || (base && base.link !== d.link))) return '互联协议或代际不同'
  if (efficiency || m === 'power') {
    if (!d.power) return '功耗待核'
    if (efficiency && d.notes?.some((n) => n.value.includes('没有锁定同一功率')))
      return '峰值与功耗配置未对齐'
    if (!powerKind(d)) return '功耗定义待核'
    if (base && powerKind(d) !== powerKind(base)) return '功耗定义不同'
  }
  return ''
}

export interface Evidence {
  value: number | string
  refs: string[]
  unit?: string
  conditions?: string
  formula?: string
  issue?: string
  ratio?: number
  delta?: number
  percent?: number
}
export function measure(d: Device, m: Metric, base?: Device, efficiency = false): Evidence {
  const p = typeof m === 'string' ? undefined : findPeak(d, m)
  const numeric = (v: Device) => {
    const n = typeof m === 'string' ? v[m] : findPeak(v, m)?.value
    return efficiency ? (n !== undefined && v.power ? n / v.power : undefined) : n
  }
  const value = numeric(d)
  const conditions = [
    ...(typeof m === 'string' ? [] : (d.notes ?? []).filter((f) => /口径|算力|功耗|峰值|配置/.test(f.label))),
    ...(m === 'power' || efficiency ? (d.specs ?? []).filter((f) => /功耗|散热|功率/.test(f.label)) : []),
    ...(m === 'duplexGBs' ? (d.network ?? []) : []),
  ]
  const refs = unique([
    ...(typeof m === 'string' ? sourcesFor(d, m) : (p?.refs ?? sourcesFor(d, 'peaks'))),
    ...(efficiency ? sourcesFor(d, 'power') : []),
    ...conditions.flatMap((f) => f.refs ?? d.refs),
  ])
  const out: Evidence = {
    value: value ?? '待核实',
    unit: metricUnit(m) + (efficiency ? '/W' : ''),
    refs: value === undefined ? [] : refs,
    conditions: unique(
      [
        d.status,
        m === 'memory' ? d.memoryType : m === 'duplexGBs' ? d.link : undefined,
        p && peakLabel(p),
        p?.note,
        ...conditions.map((f) => f.value),
        efficiency ? '理论峰值除以标称功耗，未经任务实测。' : undefined,
      ].filter((v): v is string => !!v),
    ).join(' · '),
    formula: [p?.formula, efficiency && p && d.power ? p.value + ' ÷ ' + d.power + ' W' : '']
      .filter(Boolean)
      .join('；'),
    issue: compareIssue(d, m, base, efficiency),
  }
  if (!base || value === undefined || out.issue) return out
  const denom = numeric(base)
  const unavailable = compareIssue(base, m, undefined, efficiency)
  if (!denom || unavailable) return { ...out, issue: '基准' + (unavailable || '值不可用') }
  return { ...out, delta: value - denom, ratio: value / denom, percent: ((value - denom) * 100) / denom }
}
export function difference(e: Evidence) {
  if (e.issue) return e.issue
  if (e.ratio === undefined || e.delta === undefined || e.percent === undefined) return ''
  const signed = (v: number, digits = 6) =>
    (v > 0 ? '+' : '') + v.toLocaleString('en-US', { maximumSignificantDigits: digits })
  return (
    signed(e.delta) +
    ' ' +
    e.unit +
    ' · ' +
    signed(e.percent, 4) +
    '% · ' +
    Number(e.ratio.toPrecision(4)) +
    '×'
  )
}
export interface PeakQuery {
  precision?: string
  kind?: string
  density?: string
  basis?: string
}
export function peakMatches(p: Peak, q: PeakQuery) {
  return (
    (!q.precision || q.precision === p.format) &&
    (!q.kind || p.matrix === (q.kind === '矩阵')) &&
    (!q.density || !!p.sparse === (q.density === '稀疏')) &&
    (!q.basis || metricId(p) === q.basis)
  )
}
export function selectBasis(peaks: Peak[], q: PeakQuery) {
  const options = peaks.filter((p) => !peakIssue(p) && peakMatches(p, q))
  return (
    options.find((p) => p.format === 'fp32' && !p.matrix && !p.sparse) ??
    options.find((p) => !p.sparse) ??
    options[0]
  )
}

// Preserve catalog order within each generation. Never invent release dates.
export function generations(rows: Device[], base: Device, metric: Metric) {
  return rows
    .filter((d) => d.vendor === base.vendor && d.date)
    .map((d) => ({ d, name: A[d.arch].name, info: measure(d, metric, base) }))
    .filter((item) => item.info.ratio !== undefined)
    .sort((a, b) => compareTime(a.d.date, b.d.date))
}
export const scenarios = {
  train: {
    label: '模型训练',
    tip: '观察 BF16 稠密矩阵上限、显存和卡间通信。吞吐还受并行策略与算子效率影响。',
    metrics: ['bf16', 'memory', 'bandwidth', 'duplexGBs'],
  },
  inference: {
    label: '推理部署',
    tip: '显存限制模型和 KV 缓存规模，带宽影响逐词解码。低精度支持需再核对算子与布局。',
    metrics: ['memory', 'bandwidth', 'nvfp4', 'power'],
  },
  science: {
    label: '科学计算',
    tip: '分别核对通用 FP64、FP32 与显存带宽。矩阵峰值不能替代通用浮点吞吐。',
    metrics: ['fp64', 'fp32', 'bandwidth', 'memory'],
  },
  mixed: {
    label: '混合精度研究',
    tip: '逐项查看矩阵、转换、存储和模拟条件。点击标签可核对输入、累加、输出及软件依据。',
    metrics: ['bf16', 'mxfp8', 'mxfp4', 'nvfp4'],
  },
} as const
export type Scenario = keyof typeof scenarios
export function sceneMetric(id: string): Metric {
  if (Object.hasOwn(scalar, id)) return id as Scalar
  return {
    format: id,
    matrix: id === 'bf16',
    sparse: false,
    value: 0,
    ...(id === 'bf16' ? { acc: 'FP32', output: 'FP32' } : {}),
  }
}
export const trendPresets = [
  { name: 'NVIDIA · SXM', ids: ['p100-sxm', 'v100-sxm-32', 'a100-sxm-80', 'h100-sxm', 'b200', 'b300'] },
  { name: 'AMD · Instinct', ids: ['mi100', 'mi250x', 'mi300x', 'mi325x', 'mi355x', 'mi455x'] },
]
export function comparisonSupport(matches: Support[]): Evidence[] {
  return matches.map((s) => ({
    value: levels[s.level],
    refs: s.refs,
    conditions: [
      s.operation,
      s.instruction,
      s.input && '输入 ' + s.input,
      s.acc && '累加 ' + s.acc,
      s.output && '输出 ' + s.output,
      s.scale,
      s.layout,
      s.software,
      s.detail,
    ]
      .filter(Boolean)
      .join(' · '),
  }))
}
