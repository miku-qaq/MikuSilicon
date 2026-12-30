import { specFields } from '../src/specFields'
import { scopeOf } from '../src/scope'
import { strict as assert } from 'node:assert'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checked, devices, levels, unit } from '../src/catalog'
import { formulaVersion, peakId, revision } from '../src/repro'
import { eventKeys, type EventKey } from '../src/chronology'
import type { Device } from '../src/model'
import { buildApi, detail, pathPrefix, sha256 } from './api'
import type mlperf from '../benchmarks/mlperf.json'
import type metal from '../benchmarks/metal.json'

import type { CompileTarget } from '../src/data/compileTargets'
import { validOperand, operandSchemes, type OperandPair } from '../src/operandPairs'
import { proofLabels, type ViewSupport } from '../src/matrixView'
type Collection<T> = { count: number; items: T[] }
type Summary = Pick<Device, 'id' | 'arch' | EventKey> & {
  detail: string
  sha256: string
  scope: string
  generationId?: string
  generationBasis?: string
}
type Asset = { url: string; sha256: string; count: number }
type Manifest = {
  endpoints: Record<string, Asset>
  formulaVersion: string
  deviceTemplate: string
  genericPeakFormats: string[]
}
type RecordItem = {
  id: string
  refs?: string[]
  previous?: string
  element?: string
  url?: string
  checked?: string
  version?: string
}
function uniqueIds(rows: { id: string }[], name: string) {
  const ids = new Set(rows.map((r) => r.id))
  assert.equal(ids.size, rows.length, name + ' ID 重复')
  assert(!ids.has(''), name + ' ID 为空')
  return ids
}
export function checkReferences(data: unknown, ids: Set<string>, context: string) {
  if (!data || typeof data !== 'object') return
  for (const [name, value] of Object.entries(data)) {
    if (name === 'refs' || name === 'evidence') {
      const groups = name === 'refs' ? [value] : Object.values(value)
      for (const group of groups) {
        assert(Array.isArray(group) && group.length > 0, context + ' 引用为空')
        for (const id of group) assert(ids.has(id), context + ' 来源不存在 ' + id)
      }
    } else checkReferences(value, ids, context + '/' + name)
  }
}
export function checkApi(dist = resolve('dist')) {
  const root = resolve(dist, 'api/v1')
  const expected = buildApi()
  const files = readdirSync(root, { recursive: true, encoding: 'utf-8' })
    .filter((n) => n.endsWith('.json'))
    .map((n) => n.replaceAll('\\', '/'))
  assert.deepEqual(files.sort(), [...expected.keys()].sort(), 'API 文件缺失或有旧版残留')
  function read<T>(name: string, hash?: string) {
    assert(expected.has(name), 'API 索引指向不存在的文件 ' + name)
    const body = readFileSync(resolve(root, name), 'utf8')
    if (hash) assert.equal(sha256(body), hash, name + ' 产物哈希不匹配')
    const json = JSON.parse(body)
    assert.equal(json.apiVersion, 'v1', name)
    assert.equal(json.dataVersion, revision, name)
    assert.equal(json.checked, checked, name)
    assert.equal(sha256(body), sha256(expected.get(name)!), name + ' 与当前数据不一致')
    return json as T
  }
  const index = read<Manifest>('index.json')
  assert.equal(index.formulaVersion, formulaVersion)
  function asset<T extends { count: number }>(name: string) {
    const e = index.endpoints[name]
    assert.equal(e.url, pathPrefix + name + '.json')
    const data = read<T>(name + '.json', e.sha256)
    assert.equal(data.count, e.count, name + ' 索引数量不一致')
    return data
  }
  function collection<T = RecordItem>(key: string) {
    const data = asset<Collection<T>>(key)
    assert.equal(data.items.length, data.count, key + ' 集合数量不一致')
    return data.items
  }
  const list = collection<Summary>('devices')
  const deviceIds = uniqueIds(list, '设备')
  const sources = collection('sources')
  const refs = uniqueIds(sources, '资料')
  for (const s of sources)
    assert(s.url?.startsWith('https://') && s.checked && s.version, s.id + ' 来源信息缺失')
  const arches = collection('architectures'),
    formats = collection('formats'),
    terms = collection('terms'),
    changes = collection('changes')
  const archIds = uniqueIds(arches, '架构'),
    formatIds = uniqueIds(formats, '格式'),
    termIds = uniqueIds(terms, '术语')
  for (const item of [...arches, ...formats, ...terms, ...changes]) checkReferences(item, refs, item.id)
  const compilers = collection<CompileTarget>('targets')
  uniqueIds(compilers, '编译目标')
  const links = new Map<string, string>()
  for (const t of compilers) {
    checkReferences(t, refs, t.id)
    for (const m of t.mappings) {
      assert(deviceIds.has(m.device) && !links.has(m.device), '目标映射错误 ' + m.device)
      links.set(m.device, t.id)
    }
  }
  const pairData = asset<Collection<OperandPair> & { schemes: typeof operandSchemes }>('pairs')
  assert.deepEqual(pairData.schemes, operandSchemes)
  const pairs = pairData.items
  assert.equal(pairs.length, pairData.count)
  const signatures = new Set<string>()
  const scopes = new Map(list.map((d) => [d.id, d.scope]))
  for (const p of pairs) {
    assert(deviceIds.has(p.device) && scopes.get(p.device) === p.scope)
    assert(['configuration', 'chip', 'plan'].includes(p.scope))
    const signature = JSON.stringify([
      p.device,
      p.left,
      p.right,
      p.leftScheme,
      p.rightScheme,
      p.instruction,
      p.acc,
      p.output,
      p.layout,
    ])
    assert(!signatures.has(signature), '重复的操作数组合 ' + signature)
    signatures.add(signature)
    assert(
      formatIds.has(p.left) &&
        formatIds.has(p.right) &&
        validOperand(p.left, p.leftScheme) &&
        validOperand(p.right, p.rightScheme),
    )
    assert(!(p.leftScheme || p.rightScheme) || p.scale, '分块操作缺少缩放条件')
    assert(p.refs.length && p.instruction && Object.hasOwn(proofLabels, p.proof))
    checkReferences(p, refs, p.device)
  }
  const matrix = collection<{ id: string; scope: string; native: ViewSupport[]; hardware: ViewSupport[] }>(
    'matrix',
  )
  uniqueIds(matrix, '矩阵记录')
  assert.equal(matrix.length, list.filter((d) => ['plan', 'chip', 'configuration'].includes(d.scope)).length)
  for (const d of matrix) {
    assert.equal(scopes.get(d.id), d.scope)
    checkReferences(d, refs, d.id)
    assert(d.native.every((s) => ['matrix', 'no', 'unknown'].includes(s.level)))
    assert([...d.native, ...d.hardware].every((s) => s.proof && formatIds.has(s.format) && s.refs.length))
  }
  for (const a of arches) if (a.previous) assert(archIds.has(a.previous), a.id + ' 上代架构缺失')
  for (const f of formats) if (f.element) assert(formatIds.has(f.element), f.id + ' 元素格式缺失')
  for (const c of changes)
    assert(
      [deviceIds, archIds, formatIds, termIds].some((set) => set.has(c.id)),
      c.id + ' 变更对象缺失',
    )
  assert.equal(list.length, devices.length)
  for (const s of list) {
    assert.equal(s.detail, index.deviceTemplate.replace('{id}', s.id))
    const d = read<ReturnType<typeof detail>>('devices/' + s.id + '.json', s.sha256)
    assert.equal(d.id, s.id)
    assert.equal(d.arch, s.arch)
    assert.equal(d.compileTarget, links.get(s.id))
    assert.equal(d.scope, s.scope)
    assert.equal(s.scope, scopeOf(d))
    assert.equal(s.generationId, d.generationId)
    assert.equal(s.generationBasis, d.generationBasis)
    if (s.generationBasis) assert(s.generationId)
    if (s.generationId)
      assert(list.some((g) => g.id === s.generationId && g.scope === 'generation' && g.arch === s.arch))
    for (const key of eventKeys) {
      assert.equal(d[key], s[key], s.id + ' 时间字段不一致 ' + key)
      if (d[key]) assert(d.evidence?.[key]?.length, s.id + ' 时间字段没有对应依据 ' + key)
    }
    assert(d.evidence?.status?.length, s.id + ' 缺少状态依据')
    for (const key of specFields) {
      if (d[key] !== undefined) assert(d.evidence?.[key]?.length, s.id + ' 规格字段缺少依据 ' + key)
    }
    assert(archIds.has(d.arch), s.id + ' 架构不存在')
    checkReferences(d, refs, s.id)
    uniqueIds(d.peaks, s.id + ' 峰值')
    for (const p of d.peaks) {
      assert.equal(p.id, peakId(p))
      assert.equal(p.unit, unit(p))
      assert(
        p.value > 0 &&
          p.refs.length &&
          (formatIds.has(p.format) || index.genericPeakFormats.includes(p.format)),
        d.id + ' 峰值不完整',
      )
    }
    for (const s of d.support)
      assert(formatIds.has(s.format) && Object.hasOwn(levels, s.level), d.id + ' 精度支持指向未知格式或状态')
  }
  const ml = asset<typeof mlperf & { count: number }>('mlperf')
  assert.equal(ml.count, ml.rows.length)
  assert.match(ml.sha, /^[a-f0-9]{64}$/)
  assert(ml.file.includes(ml.commit) && ml.commit.length === 40)
  assert.equal(new Set(ml.rows.map((row) => row.location)).size, ml.rows.length, 'MLPerf 实测路径重复')
  for (const row of ml.rows)
    assert(
      deviceIds.has(row.device) && row.location && row.score > 0 && row.unit && row.count > 0,
      'MLPerf 设备或指标无效 ' + row.id,
    )
  const local = asset<typeof metal & { count: number }>('metal')
  assert.equal(local.count, local.rows.length)
  for (const r of local.rows)
    assert(
      r.n > 0 &&
        r.batch > 0 &&
        r.maxAbsError16 >= 0 &&
        r.samplesMs.length &&
        r.samplesMs.every((n) => Number.isFinite(n) && n > 0),
      'Metal 样本无效',
    )
  return {
    files: files.length,
    devices: deviceIds.size,
    targets: compilers.length,
    pairs: pairs.length,
    sources: refs.size,
    mlperf: ml.count,
    metal: local.count,
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  console.log('API 产物及引用验证通过', checkApi())
