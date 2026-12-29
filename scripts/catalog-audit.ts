import { specFields, specLabels } from '../src/specFields'
import { isProduct, isOverview, scopeLabels, scopeOf } from '../src/scope'
import { cardGeneration } from '../src/catalog'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { devices, formats, S, unique } from '../src/catalog'
import { eventKeys, events, releaseTime, timeLabel } from '../src/chronology'
import { csvText } from '../src/comparisonExport'
import { matrixCoverage } from '../src/coverageCounts'
import type { Device } from '../src/model'

const location = resolve('docs/catalog-audit.md')
const timeFile = resolve('docs/time-evidence.csv')
const specFile = resolve('docs/spec-evidence.csv')
const keys = ['memory', 'memoryType', 'bandwidth', 'power'] as const
const link = (d: Device) =>
  `[${d.name} · ${d.variant}](https://mikusilicon.mirena125194847.chatgpt.site/hardware/${d.id})`

const byId = (a: Device, b: Device) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

// Keep a separate evidence column beside each date, even when dates coincide.
export function timeEvidence(rows: Device[]) {
  const header = [
    '记录 ID',
    '条目类型',
    '代际归属',
    '代际依据',
    '厂商',
    '型号',
    '版本',
    '状态',
    '状态依据',
    ...eventKeys.flatMap((k) => [events[k], events[k] + '依据']),
  ]
  const data = [...rows].sort(byId).map((d) => [
    d.id,
    scopeLabels[scopeOf(d)],
    d.vendor === '海光' && isProduct(d) ? cardGeneration(d) : '',
    d.vendor === '海光' && isProduct(d) ? (d.evidence?.arch ?? []).map((id) => S[id].url).join('\n') : '',
    d.vendor,
    d.name,
    d.variant,
    d.status,
    unique((d.evidence?.status ?? []).map((id) => S[id].url))
      .sort()
      .join('\n'),
    ...eventKeys.flatMap((k) => [
      d[k],
      unique(d.evidence?.[k] ?? [])
        .sort()
        .map((id) => S[id].url)
        .join('\n'),
    ]),
  ])
  return csvText([header, ...data]).replaceAll('\r\n', '\n') + '\n'
}

export function specEvidence(rows: Device[]) {
  const header = [
    '记录 ID',
    '条目类型',
    '厂商',
    '型号',
    '版本',
    ...specFields.flatMap((k) => [specLabels[k], specLabels[k] + '依据']),
  ]
  const data = [...rows].sort(byId).map((d) => [
    d.id,
    scopeLabels[scopeOf(d)],
    d.vendor,
    d.name,
    d.variant,
    ...specFields.flatMap((k) => [
      String(d[k] ?? ''),
      unique((d.evidence?.[k] ?? []).map((id) => S[id].url))
        .sort()
        .join('\n'),
    ]),
  ])
  return csvText([header, ...data]).replaceAll('\r\n', '\n') + '\n'
}

// Keep this ledger stable across object and citation reordering. Do not merge variants.
export function auditReport(rows: Device[]) {
  const sorted = [...rows].sort(byId)
  const groups = unique(sorted.map((d) => d.vendor)).map((v) => sorted.filter((d) => d.vendor === v))
  const columns = formats.map((f) => f.id)
  const lines = [
    '# 硬件数据核对表',
    '',
    '所有记录保留稳定 ID。预告、规划、系列及代际概览均单列，不参与产品精度覆盖统计。空栏以「—」表示，涵盖尚未核实、未披露和不适用的字段，不能按零值或不支持处理。点击型号查阅原始资料。维护方法见[数据指南](data.md)。',
    '',
    '## 全部资料（含概览与规划）',
    '',
    '各时间栏独立统计，同一变体可有多项时间。时间待核实表示连参考时间也没有。型号记录只能确认型号，公开记录说明在相应时间已有资料。规格栏统计已经填入数值或类型的变体数，未把整机总量或限定条件下的估计值补入单卡字段。',
    '',
    '| 厂商 | 记录 | 公布 | 正式发布 | 公开记录 | 型号记录 | 上市 | 供货 | 时间待核实 | 容量 | 存储类型 | 带宽 | 功耗 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]
  for (const group of [...groups, sorted]) {
    const totals = [
      ...eventKeys.map((k) => group.filter((d) => d[k]).length),
      group.filter((d) => !releaseTime(d)).length,
    ]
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
    '## 产品与芯片',
    '',
    '仅统计具体配置和芯片。具体配置包括板卡、模组和有独立资料的部署配置。可分别核对[代际与时间](time-evidence.csv)和[九项硬件规格](spec-evidence.csv)的原文。空白表示没有统一取值，分平台规格和冲突说明见详情页。',
    '',
    '| 厂商 | 产品与芯片 | 其中芯片 | 已核正式发布 | 预告与规划 | 系列及代际概览 |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    ...[...groups, sorted].map(
      (g) =>
        '| ' +
        [
          g === sorted ? '合计' : g[0].vendor,
          g.filter(isProduct).length,
          g.filter((d) => scopeOf(d) === 'chip').length,
          g.filter((d) => isProduct(d) && d.released).length,
          g.filter((d) => scopeOf(d) === 'plan').length,
          g.filter(isOverview).length,
        ].join(' | ') +
        ' |',
    ),
    '',
    '## 优先复核',
    '',
    unknown.length
      ? '- 缺少可靠时间依据的条目有 ' + unknown.length + ' 个。' + unknown.map(link).join('、')
      : '- 所有条目都有排序依据。查询厂商正式发布时，请单看「正式发布」列。',
    '- 没有具体精度操作结论的条目有 ' + noDecision.length + ' 个。' + noDecision.map(link).join('、'),
    '',
    '有独立正式发布依据的条目共 ' +
      sorted.filter((d) => d.released).length +
      ' 个。其他条目保留空值，未采用上市日期或软件文档日期填充。',
    '',
    '## 逐项记录',
    '',
    '每行可独立比对。型号记录、配置公开记录、公布、正式发布、上市和供货各自保留原始精度。资料编号对应 [sources.json](https://mikusilicon.mirena125194847.chatgpt.site/api/v1/sources.json)。精度列按「有可用路径 / 仅有明确排除 / 仅有线索 / 无记录」列出各格式数量，存储和模拟也属于可用路径，不代表原生矩阵运算。峰值和操作为记录条数。',
  )
  for (const group of groups) {
    lines.push(
      '',
      '### ' + group[0].vendor,
      '',
      '| 型号与版本 | 状态 | 排序依据 | 型号记录 | 公开记录 | 公布 | 正式发布 | 上市 | 供货 | 容量 GB | 存储类型 | 带宽 GB/s | 功耗 W | 峰值 | 操作 | 精度 | 时间资料编号 |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | --- | --- |',
    )
    for (const d of group) {
      const { path, excluded, partial, missing } = matrixCoverage([d], columns).totals
      const ids = unique(eventKeys.flatMap((k) => d.evidence?.[k] ?? [])).sort()
      const values = [
        link(d) + ' · ' + scopeLabels[scopeOf(d)],
        d.status,
        timeLabel(d),
        d.modelDocumentedBy,
        d.documentedBy,
        d.date,
        d.released,
        d.launch,
        d.supply,
        ...keys.map((k) => d[k]),
        d.peaks.length,
        d.support.length,
        isProduct(d) ? [path, excluded, partial, missing].join(' / ') : '不计入',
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
  if (actual === expected) {
    if (readFileSync(specFile, 'utf8').replaceAll('\r\n', '\n') !== specEvidence(devices))
      throw new Error('规格与原文链接有变化，请核查后执行 npm run audit:catalog -- --write 并审阅 CSV。')
    if (readFileSync(timeFile, 'utf8').replaceAll('\r\n', '\n') !== timeEvidence(devices))
      throw new Error('时间与原文链接有变化，请核查后执行 npm run audit:catalog -- --write 并审阅 CSV。')
    return
  }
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
  if (process.argv.includes('--write')) {
    writeFileSync(location, auditReport(devices))
    writeFileSync(timeFile, timeEvidence(devices))
    writeFileSync(specFile, specEvidence(devices))
  }
  checkReport()
  console.log('核对表一致，共 ' + devices.length + ' 个变体')
}
