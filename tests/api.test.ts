import { strict as assert } from 'node:assert'
import test from 'node:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildApi, detail, sha256, writeApi } from '../scripts/api'
import { checkApi, checkReferences } from '../scripts/check-api'
import { operandPairs } from '../src/operandPairs'
import { D, S, arches, changes, devices, formats, sources, terms, targets, comparable } from '../src/catalog'
import { peakId, revision } from '../src/repro'
import mlperf from '../benchmarks/mlperf.json'
import metal from '../benchmarks/metal.json'

test('API 入口与集合可重复构建，实测数据按原始粒度保留', () => {
  const files = buildApi()
  const json = (key: string) => JSON.parse(files.get(key + '.json')!)
  const index = json('index')
  assert.equal(index.apiVersion, 'v1')
  assert.equal(index.dataVersion, revision)
  assert.equal(index.deviceTemplate, '/api/v1/devices/{id}.json')
  assert.equal(files.get('index.json'), buildApi().get('index.json'))
  for (const [name, rows] of Object.entries({
    architectures: arches,
    changes,
    formats,
    sources,
    terms,
    targets,
    pairs: comparable.flatMap((d) => operandPairs(d)),
  })) {
    assert.deepEqual(json(name).items, JSON.parse(JSON.stringify(rows)))
    assert.equal(index.endpoints[name].count, rows.length)
    assert.equal(index.endpoints[name].sha256, sha256(files.get(name + '.json')!))
  }
  assert.equal(json('devices').items.length, devices.length)
  assert.equal(json('devices').items[0].peaks, undefined)
  const overviews = json('devices').items.filter(
    (row: { generationOverview?: boolean }) => row.generationOverview,
  )
  assert.deepEqual(
    overviews.map((d: { id: string }) => d.id),
    ['dcu-1', 'dcu-2', 'dcu-3', 'dcu-4'],
  )
  for (const { id } of overviews) assert.equal(json('devices/' + id).generationOverview, true)
  assert.equal(json('devices/bw1100').generationOverview, undefined)
  const active = json('devices').items.find((row: { id: string }) => row.id === 'a800-active')
  assert.equal(active.date, undefined)
  assert.equal(active.documentedBy, '2023-08')
  assert.deepEqual(json('devices/a800-active').evidence.documentedBy, D['a800-active'].evidence?.documentedBy)
  assert.deepEqual(json('mlperf').rows, mlperf.rows)
  assert.deepEqual(json('metal').rows, metal.rows)
})
test('单卡详情峰值 ID 不随排列或峰值修订变化，完整保留来源与推导', () => {
  const d = D.b200
  const current = detail(d)
  const changed = detail({
    ...d,
    peaks: d.peaks
      .slice()
      .reverse()
      .map((p) => ({ ...p, value: p.value + 1 })),
  })
  assert.deepEqual(
    current.peaks.map((p) => p.id),
    changed.peaks.map((p) => p.id).reverse(),
  )
  const peak = current.peaks.find((p) => p.format === 'fp32' && !p.matrix)!
  assert.equal(peak.id, peakId(peak))
  assert.equal(peak.unit, 'TFLOP/s')
  assert.equal(peak.value, 75)
  assert.match(peak.formula!, /÷ 8/)
  assert.ok(peak.refs.length && peak.refs.every((id) => S[id]?.url))
  assert.deepEqual(current.support, d.support)
})
test('标记失效的嵌套来源与字段引用', () => {
  const valid = new Set(['source'])
  assert.doesNotThrow(() =>
    checkReferences({ support: [{ refs: ['source'] }], evidence: { memory: ['source'] } }, valid, 'd'),
  )
  assert.throws(() => checkReferences({ support: [{ refs: ['missing'] }] }, valid, 'd'), /来源不存在 missing/)
  assert.throws(() => checkReferences({ evidence: { power: ['missing'] } }, valid, 'd'), /来源不存在 missing/)
})
test('校验实际文件并拒绝篡改、失效与旧版残留', () => {
  const folder = resolve('.cache')
  mkdirSync(folder, { recursive: true })
  const dist = mkdtempSync(resolve(folder, 'api-'))
  try {
    const count = writeApi(dist)
    assert.deepEqual(checkApi(dist), {
      files: count,
      devices: devices.length,
      targets: targets.length,
      pairs: comparable.flatMap((d) => operandPairs(d)).length,
      sources: sources.length,
      mlperf: mlperf.rows.length,
      metal: metal.rows.length,
    })
    const dir = resolve(dist, 'api/v1/devices'),
      file = resolve(dir, 'b200.json')
    writeFileSync(file, '{}')
    assert.throws(() => checkApi(dist), /哈希不匹配/)
    rmSync(file)
    assert.throws(() => checkApi(dist), /文件缺失/)
    writeApi(dist)
    writeFileSync(resolve(dir, 'obsolete.json'), '{}')
    assert.throws(() => checkApi(dist), /旧版残留/)
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
})
