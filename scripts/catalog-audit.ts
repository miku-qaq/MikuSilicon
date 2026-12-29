import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { devices, formats, unique } from '../src/catalog'
import { releaseTime, timeLabel } from '../src/chronology'
import { matrixCoverage } from '../src/coverageCounts'
import type { Device } from '../src/model'

const location = resolve('docs/catalog-audit.md')
const keys = ['memory', 'memoryType', 'bandwidth', 'power'] as const
const link = (d: Device) =>
  `[${d.name} · ${d.variant}](https://mikusilicon.mirena125194847.chatgpt.site/hardware/${d.id})`

// Keep this ledger stable across object and citation reordering. Do not merge variants.
export function auditReport(rows: Device[]) {
  const sorted = [...rows].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const groups = unique(sorted.map((d) => d.vendor)).map((v) => sorted.filter((d) => d.vendor === v))
  const columns = formats.map((f) => f.id)
  const lines = [
    '# 硬件数据核对表',
    '',
    '按具体变体列出当前可追溯的记录，包括已公布的规划项。空栏以「—」表示，涵盖尚未核实、未披露和不适用的字段，不能按零值或不支持处理。点击型号查阅原始资料。维护方法见[数据指南](data.md)。',
    '',
    '## 覆盖情况',
    '',
    '时间栏按实际排序依据计数，每个变体只计一次。公开记录只说明该型号当时已见于资料。规格栏统计已经填入数值或类型的变体数，未把整机总量或限定条件下的估计值补入单卡字段。',
    '',
    '| 厂商 | 变体 | 公布 | 公开记录 | 上市 | 供货 | 时间待核实 | 容量 | 存储类型 | 带宽 | 功耗 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]
  for (const group of [...groups, sorted]) {
    const times = group.map((d) => releaseTime(d)?.key)
    const totals = ['date', 'documentedBy', 'launch', 'supply', undefined].map(
      (k) => times.filter((t) => t === k).length,
    )
    lines.push(
      '| ' +
        [
          group === sorted ? '合计' : group[0].vendor,
          group.length,
          ...totals,
          ...keys.map((k) => group.filter((d) => d[k] != null).length),
        ].join(' | ') +
        ' |',
    )
  }
  const unknown = sorted.filter((d) => !releaseTime(d))
  const noDecision = sorted.filter((d) => !d.support.some((s) => s.level !== 'unknown'))
  lines.push(
    '',
    '## 优先复核',
    '',
    unknown.length
      ? '- 缺少可靠时间依据的条目有 ' + unknown.length + ' 个。' + unknown.map(link).join('、')
      : '- 所有条目都有排序依据。只查首发时间时，请使用标为「公布」的记录。',
    '- 没有具体精度操作结论的条目有 ' + noDecision.length + ' 个。' + noDecision.map(link).join('、'),
    '',
    '## 逐项记录',
    '',
    '每行可独立比对。时间依次列出排序依据、实际上市和供货，已知年份不补月份。资料编号对应 [sources.json](https://mikusilicon.mirena125194847.chatgpt.site/api/v1/sources.json)。精度列按「有可用路径 / 仅有明确排除 / 仅有线索 / 无记录」列出各格式数量，存储和模拟也属于可用路径，不代表原生矩阵运算。峰值和操作为记录条数。',
  )
  for (const group of groups) {
    lines.push(
      '',
      '### ' + group[0].vendor,
      '',
      '| 型号与版本 | 状态 | 排序依据 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |',
      '| --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |',
    )
    for (const d of group) {
      const { path, excluded, partial, missing } = matrixCoverage([d], columns).totals
      const ids = unique(
        (['date', 'documentedBy', 'launch', 'supply'] as const).flatMap((k) => d.evidence?.[k] ?? []),
      ).sort()
      const values = [
        link(d),
        d.status,
        timeLabel(d),
        d.launch,
        d.supply,
        ...keys.map((k) => d[k]),
        d.peaks.length,
        d.support.length,
        [path, excluded, partial, missing].join(' / '),
        ids.join('、') || undefined,
      ]
      lines.push('| ' + values.map((v) => String(v ?? '—').replaceAll('|', '\\|')).join(' | ') + ' |')
    }
  }
  return lines.join('\n') + '\n'
}

export function checkReport() {
  const expected = auditReport(devices)
  const actual = readFileSync(location, 'utf8').replaceAll('\r\n', '\n')
  if (actual === expected) return
  const prior = actual.split('\n')
  const now = expected.split('\n')
  const i = now.findIndex((line, index) => line !== prior[index])
  throw new Error(
    '硬件核对表出现差异，请核查新增、缺失或变更的字段后执行 npm run audit:catalog -- --write 并审阅 Git 差异。\n原记录 ' +
      (prior[i] ?? '') +
      '\n当前值 ' +
      (now[i] ?? ''),
  )
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) writeFileSync(location, auditReport(devices))
  checkReport()
  console.log('核对表一致，共 ' + devices.length + ' 个变体')
}
