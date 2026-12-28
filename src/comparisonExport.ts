import { S, unique, variantOf } from './catalog'
import type { Device } from './model'
import type { Evidence } from './comparison'

export interface Entry extends Evidence {
  group: string
  key: string
  device: Device
}
type Row = (string | number | undefined)[]
type Sheet = Row[]
const sources = (e: Entry) =>
  unique(e.refs)
    .map((id) => S[id])
    .filter(Boolean)
const sourceFields = [
  '资料 ID',
  '资料标题',
  '机构',
  '原文 URL',
  '原文版本',
  '章节 / 页码',
  '适用范围',
  '核验日期',
]
const entryFields = [
  '变体 ID',
  '厂商',
  '型号',
  '版本',
  '章节',
  '参数',
  '数值或结论',
  '单位',
  '基准 ID',
  '绝对差',
  '差异 %',
  '倍率',
  '限制原因',
  '条件',
  '推导式',
  '数据更新日',
]
const sourceValues = (id: string) => {
  const s = S[id]
  return [id, s.title, s.org, s.url, s.version, s.section, s.scope, s.checked]
}
export function evidenceTable(entries: Entry[], base = ''): Sheet {
  return [
    [...entryFields, ...sourceFields],
    ...entries.map((e) => {
      const refs = sources(e).map((s) => sourceValues(s.id))
      return [
        e.device.id,
        e.device.vendor,
        e.device.name,
        e.device.variant,
        e.group,
        e.key,
        e.value,
        e.unit,
        base,
        e.delta,
        e.percent,
        e.ratio,
        e.issue,
        e.conditions,
        e.formula,
        e.device.updated,
        ...sourceFields.map((_, i) => refs.map((r) => r[i] || '—').join('\n')),
      ]
    }),
  ]
}
const bibliography = (entries: Entry[]): Sheet => [
  sourceFields,
  ...unique(entries.flatMap((e) => sources(e).map((s) => s.id))).map(sourceValues),
]

export function csvText(table: Sheet) {
  return (
    '\ufeff' +
    table
      .map((row) =>
        row
          .map((v) => {
            if (typeof v === 'number') return String(v)
            const s = v ?? ''
            return '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
          })
          .join(','),
      )
      .join('\r\n')
  )
}

const texEscape: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  '%': '\\%',
  '#': '\\#',
  '&': '\\&',
  _: '\\_',
  $: '\\$',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
  '×': '$\\times$',
  '÷': '$\\div$',
  '≤': '$\\leq$',
  '≥': '$\\geq$',
  '→': '$\\to$',
  '−': '$-$',
}
const tex = (value: unknown) =>
  String(value ?? '')
    .replace(/[\\{}%#&_$~^×÷≤≥→−]/g, (c) => texEscape[c])
    .replaceAll('\n', ' ')
    // Permit a line break in long PTX names, while preserving digits after decimals.
    .replace(/([a-zA-Z0-9])(\.|::)(?=[a-zA-Z])/g, '$1$2\\allowbreak{}')
export function latex(entries: Entry[], base = '') {
  const ids = unique(entries.flatMap((e) => sources(e).map((s) => s.id)))
  const doc = [
    '\\documentclass[UTF8,a4paper,fontset=fandol]{ctexart}',
    '\\usepackage[margin=15mm,landscape]{geometry}',
    '\\usepackage{longtable,array,booktabs,xurl,hyperref}',
    '\\newcolumntype{L}[1]{>{\\raggedright\\arraybackslash}p{#1}}',
    '\\xeCJKsetup{AutoFallBack=true}',
    '\\setCJKfallbackfamilyfont{\\CJKrmdefault}{HaranoAjiMincho-Regular.otf}',
    '\\begin{document}',
    '\\section*{MikuSilicon 硬件参数与证据}',
    base ? '基准变体 ' + tex(base) + '。差值为当前值减去基准值，倍率为当前值除以基准值。' : '',
    '理论值仅适用于列出的口径。方括号内的序号对应文末资料。\\par',
    '\\footnotesize\\setlength{\\tabcolsep}{3pt}\\renewcommand{\\arraystretch}{1.2}',
    '\\begin{longtable}{L{36mm}L{44mm}L{59mm}L{83mm}L{27mm}}',
    '\\toprule 型号与变体 & 章节与参数 & 数值与差异 & 条件、推导与限制 & 来源 \\\\ \\midrule\\endhead',
  ]
  for (const e of entries) {
    const diffs =
      e.ratio === undefined
        ? ''
        : '；差值 ' +
          Number(e.delta!.toPrecision(6)) +
          ' ' +
          e.unit +
          '，' +
          Number(e.percent!.toPrecision(5)) +
          '%，' +
          Number(e.ratio.toPrecision(5)) +
          '×'
    doc.push(
      [
        variantOf(e.device),
        e.group + ' · ' + e.key,
        String(e.value) + ' ' + (e.unit || '') + diffs,
        [e.conditions, e.formula, e.issue].filter(Boolean).join(' · '),
        sources(e)
          .map((s) => '[' + (ids.indexOf(s.id) + 1) + ']')
          .join(' '),
      ]
        .map(tex)
        .join(' & ') + ' \\\\',
    )
  }
  doc.push('\\bottomrule\\end{longtable}', '\\section*{原始资料}', '\\begin{enumerate}')
  for (const id of ids) {
    const s = S[id]
    doc.push(
      '\\item[{[' +
        (ids.indexOf(id) + 1) +
        ']}] ' +
        tex(
          [s.org, s.title, s.version, s.section, s.scope, '核验于 ' + s.checked].filter(Boolean).join(' · '),
        ) +
        ' \\url{' +
        s.url.replaceAll('{', '%7B').replaceAll('}', '%7D') +
        '}',
    )
  }
  if (!ids.length) doc.push('\\item 暂无可核实的来源。')
  doc.push('\\end{enumerate}', '\\end{document}')
  return doc.join('\n')
}

const xml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)
const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
function sheetXml(rows: Sheet, widths: number[]) {
  const header = rows[0]
  const end = String.fromCharCode(64 + header.length) + rows.length
  const cols = header
    .map(
      (_, i) =>
        '<col min="' +
        (i + 1) +
        '" max="' +
        (i + 1) +
        '" width="' +
        (widths[i] || 24) +
        '" customWidth="1"/>',
    )
    .join('')
  const content = rows
    .map(
      (row, r) =>
        '<row r="' +
        (r + 1) +
        '">' +
        row
          .map((v, c) => {
            const cell = '<c r="' + String.fromCharCode(65 + c) + (r + 1) + '" s="' + (r === 0 ? 1 : 0) + '"'
            return typeof v === 'number'
              ? cell + '><v>' + v + '</v></c>'
              : cell + ' t="inlineStr"><is><t xml:space="preserve">' + xml(v ?? '') + '</t></is></c>'
          })
          .join('') +
        '</row>',
    )
    .join('')
  return (
    '<worksheet xmlns="' +
    ns +
    '"><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>' +
    cols +
    '</cols><sheetData>' +
    content +
    '</sheetData><autoFilter ref="A1:' +
    end +
    '"/></worksheet>'
  )
}
export async function workbook(entries: Entry[], base = '') {
  const { zipSync, strToU8 } = await import('fflate')
  const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
  const meta = 'http://schemas.openxmlformats.org/package/2006/'
  const relations = (items: string[][]) =>
    '<Relationships xmlns="' +
    meta +
    'relationships">' +
    items
      .map(
        ([kind, to], i) =>
          '<Relationship Id="rId' + (i + 1) + '" Type="' + rel + '/' + kind + '" Target="' + to + '"/>',
      )
      .join('') +
    '</Relationships>'
  const parts: Record<string, string> = {
    '[Content_Types].xml':
      '<Types xmlns="' +
      meta +
      'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      [
        ['workbook', 'sheet.main'],
        ['styles', 'styles'],
        ['worksheets/sheet1', 'worksheet'],
        ['worksheets/sheet2', 'worksheet'],
      ]
        .map(([p, k]) => '<Override PartName="/xl/' + p + '.xml" ContentType="' + type + k + '+xml"/>')
        .join('') +
      '</Types>',
    '_rels/.rels': relations([['officeDocument', 'xl/workbook.xml']]),
    'xl/workbook.xml':
      '<workbook xmlns="' +
      ns +
      '" xmlns:r="' +
      rel +
      '"><sheets><sheet name="逐项数据" sheetId="1" r:id="rId1"/><sheet name="原始资料" sheetId="2" r:id="rId2"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': relations([
      ['worksheet', 'worksheets/sheet1.xml'],
      ['worksheet', 'worksheets/sheet2.xml'],
      ['styles', 'styles.xml'],
    ]),
    'xl/styles.xml':
      '<styleSheet xmlns="' +
      ns +
      '"><fonts count="2"><font><sz val="11"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF007F76"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf xfId="0" numFmtId="0" fontId="0" fillId="0" borderId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf xfId="0" numFmtId="0" fontId="1" fillId="2" borderId="0" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    'xl/worksheets/sheet1.xml': sheetXml(
      evidenceTable(entries, base),
      [23, 15, 25, 29, 18, 38, 45, 14, 23, 15, 15, 15, 25, 65, 32, 17, 22, 55, 22, 72, 30, 36, 38, 18],
    ),
    'xl/worksheets/sheet2.xml': sheetXml(bibliography(entries), [23, 56, 23, 77, 30, 40, 43, 18]),
  }
  return zipSync(Object.fromEntries(Object.entries(parts).map(([path, body]) => [path, strToU8(body)])), {
    level: 4,
  })
}
