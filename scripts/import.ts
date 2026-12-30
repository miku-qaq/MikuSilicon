import { checkLock } from './review-lock'
import { specFields } from '../src/specFields'
import { scopeOf } from '../src/scope'
import { generationOf, targets } from '../src/catalog'
import { operandPairs, operandSchemes } from '../src/operandPairs'
import { projection, targetOf, type ViewSupport } from '../src/matrixView'
import { isOverview } from '../src/scope'
import { before, eventKeys, validTime } from '../src/chronology'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync, type SQLInputValue, type StatementSync } from 'node:sqlite'
import {
  arches,
  changes,
  checked,
  devices,
  entries,
  formats,
  levels,
  normalized,
  pages,
  sources,
  terms,
  unit,
  type Entry,
} from '../src/catalog'
import type { Arch, Change, Device, Fact, Format, Peak, Source, Support } from '../src/model'
import { schemes, scalars } from '../src/precision/specs'

export interface Catalog {
  devices: Device[]
  targets: typeof targets
  arches: Arch[]
  formats: Format[]
  sources: Source[]
  terms: typeof terms
  changes: Change[]
  entries: Entry[]
}
export const catalog: Catalog = { devices, targets, arches, formats, sources, terms, changes, entries }
const fields = ['memory', 'power', 'bandwidth', 'duplexGBs'] as const
const units = { memory: 'GB', power: 'W', bandwidth: 'GB/s', duplexGBs: 'GB/s' }
const sections = ['specs', 'compute', 'storage', 'network', 'software', 'research', 'notes'] as const
const formatSections = ['encoding', 'properties', 'scaling', 'applications'] as const
const status = ['已部署', '有公开记录', '已发布', '已公布', '路线图', '待核实', '未发布', '已取消', '已上市']
const groups = ['fp4', 'fp6', 'fp8']
const filled = (s: unknown) => typeof s === 'string' && s.trim().length > 0
const stable = (kind: string, ...parts: unknown[]) =>
  kind + '-' + createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 24)
const supportKey = (id: string, s: Support) =>
  stable(
    'support',
    id,
    s.format,
    s.instruction,
    s.operation,
    s.input,
    s.acc,
    s.output,
    s.scale,
    s.layout,
    s.software,
  )
const peakKey = (id: string, p: Peak) =>
  stable('peak', id, p.format, p.matrix, !!p.sparse, p.acc, p.output, p.note)
export function validate(data: Catalog) {
  const errors: string[] = []
  function check(ok: unknown, reason: string) {
    if (!ok) errors.push(reason)
  }
  function collect<T>(rows: T[], key: (t: T) => string, label: string) {
    const seen = new Set<string>()
    for (const row of rows) {
      const id = key(row)
      check(filled(id) && !seen.has(id), label + ' 缺失或重复 ' + id)
      seen.add(id)
    }
    return seen
  }
  const variantIds = collect(data.devices, (d) => d.id, '变体 ID')
  const archIds = collect(data.arches, (a) => a.id, '架构 ID')
  const formatIds = collect(data.formats, (f) => f.id, '格式 ID')
  const sourceIds = collect(data.sources, (s) => s.id, '资料 ID')
  const termIds = collect(data.terms, (t) => t.id, '技术词条 ID')
  const targetIds = collect(data.targets, (t) => t.id, '编译目标 ID')
  const routes = collect(data.entries, (e) => e.href, '检索路径')
  for (const id of [...variantIds, ...archIds, ...formatIds, ...sourceIds, ...termIds, ...targetIds]) {
    check(/^[a-z0-9][a-z0-9_-]*$/.test(id) && !(id in Object.prototype), '非法 ID ' + id)
  }
  for (const [route, set] of [
    ['hardware', variantIds],
    ['targets', targetIds],
    ['architectures', archIds],
    ['formats', formatIds],
    ['wiki', termIds],
  ] as const) {
    for (const id of set) check(routes.has('/' + route + '/' + id), '检索漏项 ' + id)
  }
  collect(data.devices, (d) => [d.vendor, d.name, d.variant].map(normalized).join('|'), '型号与变体组合')
  collect(data.formats, (f) => normalized(f.name), '格式名称')
  collect(data.sources, (s) => [s.url, s.version, s.section, s.scope].join('|'), '同版资料的章节与范围')
  function refs(context: string, list: string[] | undefined) {
    check(list?.length, context + ' 缺少来源')
    if (list) check(new Set(list).size === list.length, context + ' 来源重复')
    for (const id of list ?? []) check(sourceIds.has(id), context + ' 引用失效 ' + id)
  }
  function date(context: string, d?: string, required = false) {
    if (!required && d === undefined) return
    check(d && validTime(d) && !before(checked, d), context + ' 日期无效或晚于核验日 ' + d)
  }
  function facts(context: string, rows: Fact[] | undefined, base: string[]) {
    for (const row of rows ?? []) {
      check(filled(row.label) && filled(row.value), context + ' 字段缺少名称或内容')
      refs(context + '/' + row.label, row.refs ?? base)
    }
  }
  const linked = new Set<string>()
  for (const target of data.targets) {
    const name = '编译目标 ' + target.id
    date(name, target.updated, true)
    check(filled(target.summary) && target.facts.length > 0, name + ' 缺说明或证据')
    facts(name, target.facts, [])
    for (const m of target.mappings) {
      const d = data.devices.find((d) => d.id === m.device)
      check(
        d &&
          d.vendor === target.vendor &&
          !isOverview(d) &&
          targetOf(d)?.target === target.id &&
          !linked.has(m.device),
        name + ' 设备映射不一致 ' + m.device,
      )
      refs(name + '/' + m.device, m.refs)
      linked.add(m.device)
    }
  }
  for (const d of data.devices) if (targetOf(d)) check(linked.has(d.id), '缺少目标关联 ' + d.id)
  for (const s of data.sources) {
    check([s.title, s.org, s.version].every(filled), s.id + ' 缺标题、机构或版本')
    date(s.id, s.checked, true)
    let url: URL | undefined
    try {
      url = new URL(s.url)
    } catch {}
    check(
      url && ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password,
      s.id + ' 来源 URL 无效',
    )
  }
  for (const a of data.arches) {
    check(
      [a.name, a.summary, a.change, a.units, a.isa, a.memory, a.link, a.vendor].every(filled),
      a.id + ' 架构条目不全',
    )
    refs(a.id, a.refs)
    date(a.id, a.date)
    facts(a.id, a.notes, a.refs)
    const seen = new Set<string>([a.id])
    let parent = a.previous
    while (parent) {
      const prev = data.arches.find((row) => row.id === parent)
      check(prev && prev.vendor === a.vendor, a.id + ' 前代架构失效 ' + parent)
      if (!prev) break
      if (seen.has(parent)) {
        errors.push(a.id + ' 前代架构成环')
        break
      }
      seen.add(parent)
      parent = prev.previous
    }
  }
  for (const f of data.formats) {
    check([f.name, f.summary, f.origin, f.family].every(filled), f.id + ' 格式说明不全')
    refs(f.id, f.refs)
    date(f.id, f.updated)
    check(f.bits && Number.isSafeInteger(f.bits) && f.bits > 0, f.id + ' 位宽无效')
    for (const key of formatSections) {
      check(f[key]?.length, f.id + ' 缺少 ' + key)
      facts(f.id, f[key], f.refs)
    }
    const spec = scalars[f.id],
      scheme = schemes[f.id]
    if (spec) check(f.bits === (f.id === 'tf32' ? 32 : spec.width) && !f.element, f.id + ' 位宽与编码器冲突')
    if (f.element || scheme) {
      const element = data.formats.find((candidate) => candidate.id === f.element)
      check(element && !element.element && element.bits === f.bits, f.id + ' 元素编码失效或位宽不一致')
      check(
        f.block &&
          f.scaleBits &&
          Number.isSafeInteger(f.block) &&
          Number.isSafeInteger(f.scaleBits) &&
          f.block > 0 &&
          f.scaleBits > 0,
        f.id + ' 分块参数错误',
      )
      if (f.globalBits !== undefined)
        check(Number.isSafeInteger(f.globalBits) && f.globalBits > 0, f.id + ' 张量级缩放因子位宽错误')
      if (scheme)
        check(
          scheme.block === f.block &&
            scheme.scaleBits === f.scaleBits &&
            scheme.globalBits === f.globalBits &&
            scheme.elements[0] === f.element &&
            scheme.elements.every((id) => formatIds.has(id)),
          f.id + ' 缩放方案与实验冲突',
        )
    } else
      check(
        [f.block, f.globalBits, f.scaleBits].every((x) => x === undefined),
        f.id + ' 独立编码混入分块字段',
      )
  }
  for (const d of data.devices) {
    const name = d.id
    check(
      [d.vendor, d.name, d.variant, d.family, d.role, d.summary].every(filled),
      name + ' 变体必填信息缺失',
    )
    check(
      data.arches.some((a) => a.id === d.arch && a.vendor === d.vendor),
      name + ' 架构失效或厂商不一致 ' + d.arch,
    )
    const capacity = d.variant.match(/(?:^|[^.\d])(\d+(?:\.\d+)?)\s*GB\b(?!\s*\/s)/i)
    if (capacity) check(Number(capacity[1]) === d.memory, name + ' 变体标注容量与显存字段不一致')
    if (d.duplexGBs !== undefined) check(filled(d.link), name + ' 互联带宽缺少互联类型')
    if (d.cc !== undefined)
      check(d.vendor === 'NVIDIA' && /^\d+\.\d+$/.test(d.cc), name + ' CUDA 计算能力或厂商无效')
    refs(name, d.refs)
    check(d.evidence?.status?.length, name + ' 缺少状态依据')
    for (const k of specFields) {
      if (d[k] !== undefined) check(d.evidence?.[k]?.length, name + '/' + k + ' 缺少规格字段依据')
    }
    for (const [key, list] of Object.entries(d.evidence ?? {})) {
      check(d[key as keyof Device] !== undefined, name + ' 证据指向空字段 ' + key)
      refs(name + '/' + key, list)
    }
    for (const key of sections) facts(name + '/' + key, d[key], d.refs)
    date(name + '/updated', d.updated, true)
    for (const key of eventKeys) {
      if (d[key] === undefined) continue
      date(name + '/' + key, d[key])
      check(!before(d.updated, d[key]), name + ' 时间晚于词条更新日期 ' + key)
      check(
        d.evidence?.[key]?.length,
        name + (key === 'documentedBy' ? ' 公开记录' : '/' + key) + '缺少独立来源',
      )
    }
    check(!before(d.released, d.date), name + ' 正式发布早于公布日期')
    if (d.released)
      check(!['路线图', '未发布', '已取消', '有公开记录'].includes(d.status), name + ' 状态与正式发布冲突')
    if (d.documentedBy) {
      check(!before(d.documentedBy, d.modelDocumentedBy), name + ' 配置记录早于型号记录')
      check(!before(d.documentedBy, d.date), name + ' 公开记录早于公布日期')
    }
    check(!before(d.launch, d.date) && !before(d.supply, d.date), name + ' 上市或供货早于公开日期')
    if (d.launch) check(d.status === '已上市', name + ' 已给出上市时间，需核对上市状态')
    check(status.includes(d.status), name + ' 无效发布状态')
    check(
      !(['路线图', '未发布', '已公布', '已取消'].includes(d.status) && (d.launch || d.supply)),
      name + ' 状态与实际上市或供货记录冲突',
    )
    for (const field of fields) {
      const n = d[field]
      if (n === undefined) continue
      check(Number.isFinite(n) && n > 0, name + '/' + field + ' 必须为正值，单位 ' + units[field])
      const override = (d as unknown as Record<string, unknown>)[field + 'Unit']
      check(override === undefined || override === units[field], name + '/' + field + ' 单位冲突')
    }
    const stages = new Set<string>()
    for (const fact of d.software) {
      if (!fact.recipe) continue
      const { format, stage, library, scope } = fact.recipe
      const key = JSON.stringify([format, library, stage])
      check(
        formatIds.has(format) &&
          filled(library) &&
          scope === 'recipe' &&
          ['Fprop', 'Dgrad', 'Wgrad'].includes(stage),
        name + ' 训练配方无效',
      )
      check(!!fact.refs?.length && !stages.has(key), name + ' 训练配方重复或缺少独立证据')
      stages.add(key)
    }
    const seen = new Map<string, string>()
    for (const s of d.support) {
      const context = name + '/支持/' + s.format
      refs(context, s.refs)
      check(formatIds.has(s.format), context + ' 编码失效，禁止使用未细分的精度族')
      check(Object.hasOwn(levels, s.level) && filled(s.detail), context + ' 状态或条件缺失')
      const k = supportKey(d.id, s)
      const prior = seen.get(k)
      check(!prior, context + (prior === s.level ? ' 支持记录重复' : ' 相同条件下的支持状态冲突'))
      seen.set(k, s.level)
    }
    collect(d.peaks, (p) => peakKey(d.id, p), name + ' 同一口径的峰值记录')
    for (const p of d.peaks) {
      const context = name + '/峰值/' + p.format
      check(!!p.refs?.length, context + ' 缺少逐条峰值引用')
      refs(context, p.refs)
      check(formatIds.has(p.format) || groups.includes(p.format), context + ' 引用失效')
      check(
        Number.isFinite(p.value) &&
          p.value > 0 &&
          typeof p.matrix === 'boolean' &&
          (p.sparse === undefined || typeof p.sparse === 'boolean'),
        context + ' 数值或计算口径无效',
      )
      check(!('unit' in p) || p.unit === unit(p), context + ' 单位冲突，应为 ' + unit(p))
      if (p.formula !== undefined) check(filled(p.formula), context + ' 推导式为空')
    }
  }
  for (const t of data.terms) {
    refs(t.id, t.refs)
    const dest = t.href.split(/[?#]/)[0]
    check(routes.has(dest) || Object.hasOwn(pages, dest), t.id + ' 关联链接失效 ' + dest)
  }
  for (const e of data.entries) {
    date(e.href, e.updated, true)
    check([e.name, e.kind, e.key, e.body, e.summary].every(filled), e.href + ' 检索内容为空')
  }
  for (const change of data.changes) {
    const id = change.id
    refs(id, change.refs)
    const changedDevice = data.devices.find((d) => d.id === id)
    if (changedDevice) check(!before(changedDevice.updated, change.date), id + ' 更新日期早于修订记录')
    date(id, change.date, true)
    check(
      [variantIds, archIds, formatIds, termIds].some((set) => set.has(id)),
      id + ' 变更对象失效',
    )
    check(
      [change.before, change.after, change.reason].every(filled) && change.before !== change.after,
      id + ' 变更缺少差异或理由',
    )
  }
  return errors
}

const schema = `
PRAGMA foreign_keys=ON;
PRAGMA user_version=4;
BEGIN IMMEDIATE;
CREATE TABLE source(
 id TEXT PRIMARY KEY,title TEXT NOT NULL,org TEXT NOT NULL,url TEXT NOT NULL,
 version TEXT NOT NULL,checked TEXT NOT NULL,section TEXT,scope TEXT,kind TEXT
) STRICT;
CREATE TABLE vendor(id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE) STRICT;
CREATE TABLE architecture(
 id TEXT PRIMARY KEY,vendor_id TEXT NOT NULL REFERENCES vendor,
 name TEXT NOT NULL,date TEXT,previous TEXT REFERENCES architecture DEFERRABLE INITIALLY DEFERRED,
 document TEXT NOT NULL CHECK(json_valid(document))
) STRICT;
CREATE TABLE chip(
 id TEXT PRIMARY KEY,vendor_id TEXT NOT NULL REFERENCES vendor,
 arch_id TEXT NOT NULL REFERENCES architecture,name TEXT NOT NULL
) STRICT;
CREATE TABLE product(
 id TEXT PRIMARY KEY,vendor_id TEXT NOT NULL REFERENCES vendor,
 name TEXT NOT NULL,UNIQUE(vendor_id,name)
) STRICT;
CREATE TABLE variant(
 id TEXT PRIMARY KEY,product_id TEXT NOT NULL REFERENCES product,
 arch_id TEXT NOT NULL REFERENCES architecture,chip_id TEXT REFERENCES chip,
 name TEXT NOT NULL,family TEXT NOT NULL,role TEXT NOT NULL,status TEXT NOT NULL,
 record_scope TEXT NOT NULL, generation_id TEXT REFERENCES variant(id) DEFERRABLE INITIALLY DEFERRED,
 announced TEXT,released TEXT,model_documented_by TEXT,documented_by TEXT,launch TEXT,supply TEXT,expected TEXT,updated TEXT NOT NULL,
 memory_gb REAL, memory_type TEXT, bandwidth_gbs REAL, power_w REAL, duplex_gbs REAL, cc TEXT,
 document TEXT NOT NULL CHECK(json_valid(document)), UNIQUE(product_id,name)
) STRICT;
CREATE VIEW hardware_product AS SELECT * FROM variant WHERE record_scope IN ('configuration','chip');
CREATE TABLE format(
 id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,family TEXT NOT NULL,bits INTEGER NOT NULL,
 document TEXT NOT NULL CHECK(json_valid(document))
) STRICT;
CREATE TABLE scaling(
 id TEXT PRIMARY KEY REFERENCES format,block INTEGER NOT NULL,
 scale_bits INTEGER NOT NULL,global_bits INTEGER,description TEXT NOT NULL
) STRICT;
CREATE TABLE scheme_element(
 scheme_id TEXT REFERENCES scaling,format_id TEXT REFERENCES format,
 is_default INTEGER NOT NULL, PRIMARY KEY(scheme_id,format_id)
) STRICT;
CREATE TABLE instruction(id TEXT PRIMARY KEY,vendor_id TEXT NOT NULL REFERENCES vendor,name TEXT NOT NULL) STRICT;
CREATE TABLE software(id TEXT PRIMARY KEY,description TEXT NOT NULL,kind TEXT NOT NULL) STRICT;
CREATE TABLE variant_software(
 variant_id TEXT REFERENCES variant, software_id TEXT REFERENCES software,
 detail TEXT NOT NULL,PRIMARY KEY(variant_id,software_id,detail)
) STRICT;
CREATE TABLE support(
 id TEXT PRIMARY KEY,variant_id TEXT NOT NULL REFERENCES variant,
 format_id TEXT NOT NULL REFERENCES format, level TEXT NOT NULL,
 instruction_id TEXT REFERENCES instruction, operation TEXT,
 input TEXT, accumulator TEXT,output TEXT,scale TEXT,layout TEXT,
 software_id TEXT REFERENCES software,detail TEXT NOT NULL
) STRICT;
CREATE TABLE compile_target(
 id TEXT PRIMARY KEY,vendor_id TEXT NOT NULL REFERENCES vendor,
 summary TEXT NOT NULL,document TEXT NOT NULL CHECK(json_valid(document))
) STRICT;
CREATE TABLE target_variant(
 variant_id TEXT PRIMARY KEY REFERENCES variant,target_id TEXT NOT NULL REFERENCES compile_target
) STRICT;
CREATE TABLE operand_scheme(
 scheme_id TEXT NOT NULL,element_id TEXT NOT NULL REFERENCES format,
 scaling_id TEXT REFERENCES scaling,name TEXT NOT NULL, block INTEGER NOT NULL, scale_bits INTEGER NOT NULL,
 PRIMARY KEY(scheme_id,element_id)
) STRICT;
CREATE TABLE operand_pair(
 id TEXT PRIMARY KEY,variant_id TEXT NOT NULL REFERENCES variant,
 left_format TEXT NOT NULL REFERENCES format,right_format TEXT NOT NULL REFERENCES format,
 left_scheme TEXT,right_scheme TEXT, instruction_id TEXT NOT NULL REFERENCES instruction,
 accumulator TEXT,output TEXT,scale TEXT,layout TEXT,proof TEXT NOT NULL,
 FOREIGN KEY(left_scheme,left_format) REFERENCES operand_scheme(scheme_id,element_id),
 FOREIGN KEY(right_scheme,right_format) REFERENCES operand_scheme(scheme_id,element_id),
 CHECK((left_scheme IS NULL AND right_scheme IS NULL) OR scale IS NOT NULL)
) STRICT;
CREATE INDEX operand_filter ON operand_pair(left_format,right_format,variant_id);
CREATE TABLE matrix_record(
 id TEXT PRIMARY KEY,variant_id TEXT NOT NULL REFERENCES variant,
 mode TEXT NOT NULL CHECK(mode in ('native','hardware')),format_id TEXT NOT NULL REFERENCES format,
 level TEXT NOT NULL,finding TEXT,proof TEXT NOT NULL,document TEXT NOT NULL CHECK(json_valid(document))
) STRICT;
CREATE INDEX matrix_filter ON matrix_record(mode,format_id,level,variant_id);
CREATE TABLE peak(
 id TEXT PRIMARY KEY,variant_id TEXT NOT NULL REFERENCES variant,
 format_id TEXT REFERENCES format, precision_label TEXT NOT NULL,
 value REAL NOT NULL CHECK(value>0),unit TEXT NOT NULL CHECK(unit IN ('TFLOP/s','TOPS')),
 is_matrix INTEGER NOT NULL, is_sparse INTEGER NOT NULL,
 accumulator TEXT,output TEXT,formula TEXT,note TEXT
) STRICT;
CREATE TABLE term(id TEXT PRIMARY KEY,name TEXT NOT NULL,kind TEXT NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,href TEXT NOT NULL) STRICT;
CREATE TABLE revision(
 id TEXT PRIMARY KEY,target TEXT NOT NULL,date TEXT NOT NULL,
 old_value TEXT NOT NULL,new_value TEXT NOT NULL,reason TEXT NOT NULL
) STRICT;
CREATE TABLE evidence(
 kind TEXT NOT NULL,entity_id TEXT NOT NULL,field TEXT NOT NULL,
 source_id TEXT NOT NULL REFERENCES source,PRIMARY KEY(kind,entity_id,field,source_id)
) STRICT;
CREATE INDEX evidence_source ON evidence(source_id);
CREATE INDEX support_filter ON support(format_id,level,variant_id);
CREATE INDEX variant_filter ON variant(arch_id,memory_gb);
CREATE INDEX peak_filter ON peak(precision_label,is_matrix,is_sparse,value);
CREATE VIRTUAL TABLE search USING fts5(href UNINDEXED,kind,name,description,summary,aliases,body,tokenize='trigram');
`
function populate(db: DatabaseSync, data: Catalog) {
  const prepared = new Map<string, StatementSync>()
  function insert(table: string, row: Record<string, SQLInputValue | undefined>, deduplicate = false) {
    // Column and table names are constants in this file. Content is always parameterized.
    const keys = Object.keys(row)
    const sql =
      'INSERT INTO ' +
      table +
      ' (' +
      keys.join(',') +
      ') VALUES (' +
      keys.map(() => '?').join(',') +
      ')' +
      (deduplicate ? ' ON CONFLICT DO NOTHING' : '')
    if (!prepared.has(sql)) prepared.set(sql, db.prepare(sql))
    prepared.get(sql)!.run(...Object.values(row).map((v) => v ?? null))
  }
  function cite(kind: string, id: string, refs: string[], field = '*') {
    for (const source of new Set(refs)) insert('evidence', { kind, entity_id: id, field, source_id: source })
  }
  function citeFacts(kind: string, id: string, key: string, rows: Fact[] | undefined, base: string[]) {
    rows?.forEach((r, i) => cite(kind, id, r.refs ?? base, key + '.' + i))
  }
  function vendor(name: string) {
    const id = stable('vendor', name)
    insert('vendor', { id, name }, true)
    return id
  }
  function software(description: string, kind: string) {
    const id = stable('software', kind, description)
    insert('software', { id, kind, description }, true)
    return id
  }
  db.exec(schema)
  for (const s of data.sources) {
    const { id, title, org, url, version, checked, section, scope, kind } = s
    insert('source', { id, title, org, url, version, checked, section, scope, kind })
  }
  for (const a of data.arches) {
    insert('architecture', {
      id: a.id,
      vendor_id: vendor(a.vendor),
      name: a.name,
      date: a.date,
      previous: a.previous,
      document: JSON.stringify(a),
    })
    cite('architecture', a.id, a.refs)
    citeFacts('architecture', a.id, 'notes', a.notes, a.refs)
  }
  for (const f of data.formats) {
    insert('format', { id: f.id, name: f.name, family: f.family, bits: f.bits, document: JSON.stringify(f) })
    cite('format', f.id, f.refs)
    for (const key of formatSections) citeFacts('format', f.id, key, f[key], f.refs)
  }
  for (const f of data.formats.filter((f) => f.element)) {
    insert('scaling', {
      id: f.id,
      block: f.block,
      scale_bits: f.scaleBits,
      global_bits: f.globalBits,
      description: f.scaling.map((r) => r.value).join(' '),
    })
    for (const element of schemes[f.id]?.elements ?? [f.element!]) {
      insert('scheme_element', {
        scheme_id: f.id,
        format_id: element,
        is_default: Number(element === f.element),
      })
    }
  }
  for (const s of Object.values(operandSchemes)) {
    for (const element of s.elements)
      insert('operand_scheme', {
        scheme_id: s.id,
        element_id: element,
        scaling_id: schemes[s.id]?.id,
        name: s.name,
        block: s.block,
        scale_bits: s.scaleBits,
      })
  }
  for (const d of data.devices) {
    const vendorId = vendor(d.vendor)
    const product = stable('product', d.vendor, d.name)
    const chip = d.chip ? stable('chip', d.vendor, d.arch, d.chip) : null
    insert('product', { id: product, vendor_id: vendorId, name: d.name }, true)
    if (chip) insert('chip', { id: chip, vendor_id: vendorId, arch_id: d.arch, name: d.chip }, true)
    insert('variant', {
      id: d.id,
      product_id: product,
      arch_id: d.arch,
      chip_id: chip,
      name: d.variant,
      family: d.family,
      role: d.role,
      status: d.status,
      record_scope: scopeOf(d),
      generation_id: generationOf(d)?.id,
      announced: d.date,
      released: d.released,
      model_documented_by: d.modelDocumentedBy,
      documented_by: d.documentedBy,
      launch: d.launch,
      supply: d.supply,
      expected: d.expected,
      updated: d.updated ?? checked,
      memory_gb: d.memory,
      memory_type: d.memoryType,
      bandwidth_gbs: d.bandwidth,
      power_w: d.power,
      duplex_gbs: d.duplexGBs,
      cc: d.cc,
      document: JSON.stringify(d),
    })
    cite('variant', d.id, d.refs)
    for (const key of sections) citeFacts('variant', d.id, key, d[key], d.refs)
    for (const [field, ids] of Object.entries(d.evidence ?? {})) cite('variant', d.id, ids, field)
    for (const s of d.software) {
      insert(
        'variant_software',
        { variant_id: d.id, software_id: software(s.label, '条目'), detail: s.value },
        true,
      )
    }
    for (const s of d.support) {
      const instruction = s.instruction ? stable('instruction', d.vendor, s.instruction) : null
      if (instruction)
        insert('instruction', { id: instruction, vendor_id: vendorId, name: s.instruction }, true)
      const id = supportKey(d.id, s)
      insert('support', {
        id,
        variant_id: d.id,
        format_id: s.format,
        level: s.level,
        instruction_id: instruction,
        operation: s.operation,
        input: s.input,
        accumulator: s.acc,
        output: s.output,
        scale: s.scale,
        layout: s.layout,
        software_id: s.software ? software(s.software, '条件') : null,
        detail: s.detail,
      })
      cite('support', id, s.refs)
    }
    if (!isOverview(d)) {
      for (const p of operandPairs(d)) {
        const id = stable(
          'pair',
          d.id,
          p.left,
          p.right,
          p.leftScheme,
          p.rightScheme,
          p.instruction,
          p.acc,
          p.output,
          p.layout,
        )
        insert('operand_pair', {
          id,
          variant_id: d.id,
          left_format: p.left,
          right_format: p.right,
          left_scheme: p.leftScheme,
          right_scheme: p.rightScheme,
          instruction_id: stable('instruction', d.vendor, p.instruction),
          accumulator: p.acc,
          output: p.output,
          scale: p.scale,
          layout: p.layout,
          proof: p.proof,
        })
        cite('operand_pair', id, p.refs)
      }
      for (const mode of ['native', 'hardware'] as const) {
        for (const s of projection(d, mode).support as ViewSupport[]) {
          const id = stable('matrix', mode, supportKey(d.id, s))
          insert('matrix_record', {
            id,
            variant_id: d.id,
            mode,
            format_id: s.format,
            level: s.level,
            finding: s.finding,
            proof: s.proof,
            document: JSON.stringify(s),
          })
          cite('matrix_record', id, s.refs)
        }
      }
    }
    for (const p of d.peaks) {
      const id = peakKey(d.id, p)
      insert('peak', {
        id,
        variant_id: d.id,
        format_id: groups.includes(p.format) ? null : p.format,
        precision_label: p.format,
        value: p.value,
        unit: unit(p),
        is_matrix: Number(p.matrix),
        is_sparse: Number(!!p.sparse),
        accumulator: p.acc,
        output: p.output,
        formula: p.formula,
        note: p.note,
      })
      cite('peak', id, p.refs ?? d.evidence?.peaks ?? d.refs)
    }
  }
  for (const t of data.targets) {
    insert('compile_target', {
      id: t.id,
      vendor_id: vendor(t.vendor),
      summary: t.summary,
      document: JSON.stringify(t),
    })
    citeFacts('compile_target', t.id, 'facts', t.facts, [])
    for (const m of t.mappings) {
      insert('target_variant', { variant_id: m.device, target_id: t.id })
      cite('target_variant', m.device, m.refs)
    }
  }
  for (const t of data.terms) {
    const { id, name, kind, summary, body, href } = t
    insert('term', { id, name, kind, summary, body, href })
    cite('term', t.id, t.refs)
  }
  for (const c of data.changes) {
    const id = stable('change', c.id, c.date, c.before, c.after)
    insert('revision', {
      id,
      target: c.id,
      date: c.date,
      old_value: c.before,
      new_value: c.after,
      reason: c.reason,
    })
    cite('revision', id, c.refs)
  }
  for (const e of data.entries) {
    insert('search', {
      href: e.href,
      kind: e.kind,
      name: e.name,
      description: e.desc,
      summary: e.summary,
      aliases: e.key,
      body: e.body,
    })
  }
  if (db.prepare('PRAGMA foreign_key_check').get()) throw new Error('SQLite 外键校验失败')
  if (db.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok')
    throw new Error('SQLite 完整性校验失败')
  db.exec('COMMIT')
}

// Build in a unique sibling directory so validation and transaction failures preserve the previous files.
export function rebuild(data: Catalog = catalog, dir = resolve('.cache')) {
  const errors = validate(data)
  if (errors.length) throw new Error('导入前检查失败\n' + errors.join('\n'))
  mkdirSync(dir, { recursive: true })
  const temp = mkdtempSync(resolve(dir, 'stage-'))
  try {
    const db = new DatabaseSync(resolve(temp, 'catalog.sqlite'))
    try {
      populate(db, data)
    } finally {
      db.close()
    }
    writeFileSync(resolve(temp, 'search.json'), JSON.stringify(data.entries) + '\n')
    for (const file of ['catalog.sqlite', 'search.json']) renameSync(resolve(temp, file), resolve(dir, file))
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  checkLock()
  const onlyCheck = process.argv.includes('--check')
  if (onlyCheck) {
    const errors = validate(catalog)
    if (errors.length) throw new Error(errors.join('\n'))
  } else rebuild()
  console.log(
    (onlyCheck ? '校验通过' : '已重建 .cache/catalog.sqlite 和 .cache/search.json') +
      ' · ' +
      devices.length +
      ' 条硬件记录 · ' +
      arches.length +
      ' 项架构 · ' +
      formats.length +
      ' 种格式 · ' +
      devices.reduce((n, d) => n + d.support.length, 0) +
      ' 条支持记录 · ' +
      sources.length +
      ' 项来源 · ' +
      entries.length +
      ' 个索引条目',
  )
}
