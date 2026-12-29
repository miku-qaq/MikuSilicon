import assert from 'node:assert/strict'
import test from 'node:test'
import { auditReport, checkReport, timeEvidence, specEvidence } from '../scripts/catalog-audit'
import { routeInfo } from '../scripts/static-pages'
import { changes, devices, D, sourceIds, search, S } from '../src/catalog'
import { releaseTime } from '../src/chronology'
import { catalog, validate } from '../scripts/import'
import type { Device } from '../src/model'

test('逐变体核对表未丢失型号、核心指标和证据覆盖信息', () => {
  checkReport()
  assert.equal(timeEvidence(devices), timeEvidence([...devices].reverse()))
  const model = D['ascend-910']
  assert.ok(
    timeEvidence([model]).includes(
      '"2018-10-10","' + S['v-asc-hc18'].url + '","2019-08-23","' + S['v-asc-910-release'].url + '"',
    ),
  )
  const original = auditReport(devices)
  assert.equal(auditReport([...devices].reverse()), original)
  assert.notEqual(auditReport(devices.slice(1)), original)
  for (const field of ['memory', 'memoryType', 'bandwidth', 'power', 'date', 'peaks', 'support'] as const) {
    const changed = structuredClone(D.b200)
    if (field === 'support' || field === 'peaks') changed[field].pop()
    else delete changed[field]
    assert.notEqual(auditReport([changed]), auditReport([D.b200]), field)
  }
})

test('按变体校验日期、显存、互联与修订来源，错误不会静默通过', () => {
  function rejects(fn: (d: Device) => void, pattern: RegExp) {
    const row = structuredClone(D.b200)
    fn(row)
    const errors = validate({ ...catalog, devices: devices.map((d) => (d.id === row.id ? row : d)) })
    assert.match(errors.join('\n'), pattern)
  }
  rejects((d) => {
    d.memory = 192
  }, /标注容量/)
  rejects((d) => {
    delete d.memory
  }, /标注容量/)
  rejects((d) => {
    delete d.link
  }, /互联带宽缺少/)
  rejects((d) => {
    delete d.evidence!.date
  }, /date缺少独立来源/)
  rejects((d) => {
    d.refs.push(d.refs[0])
  }, /来源重复/)
  rejects((d) => {
    d.updated = '2020'
  }, /更新日期早于修订/)
  rejects((d) => {
    d.cc = '10 GB'
  }, /计算能力/)
  rejects((d) => {
    d.launch = '2026-12-28'
    d.status = '已公布'
  }, /核对上市状态/)
})

test('目录排序、检索、详情和静态阅读版的时间证据一致', () => {
  for (const d of devices) {
    const time = releaseTime(d)
    if (time) {
      const refs = d.evidence?.[time.key]
      assert(refs?.length && refs.every((id) => S[id]), d.id)
    }
    const ids = sourceIds([d, changes.filter((c) => c.id === d.id)])
    assert.deepEqual(ids, routeInfo('/hardware/' + d.id).refs)
    assert(d.support.every((s) => s.refs.every((id) => ids.includes(id))))
    assert(d.peaks.every((p) => p.refs?.every((id) => ids.includes(id)) ?? true))
  }
  const item = search('A800', true).find((r) => r.href === '/hardware/a800-active')
  assert.match(item!.desc, /公开记录 2023-08/)
  assert.deepEqual(
    devices.filter((d) => !releaseTime(d)).map((d) => d.id),
    [],
  )
})

test('NVIDIA 日期采用匹配变体的公布稿，驱动与技术简报仅作为公开记录', () => {
  for (const [id, date] of [
    ['a10', '2021-04-12'],
    ['a30', '2021-04-12'],
    ['a100-pcie-80', '2021-06-28'],
    ['h100-pcie', '2022-03-22'],
    ['b100', '2024-03-18'],
  ]) {
    assert.equal(D[id].date, date)
    assert.equal(S[D[id].evidence!.date![0]].version, date)
  }
  for (const [id, month] of [
    ['h800-sxm', '2024-08'],
    ['h800-pcie', '2023-04'],
    ['h800-nvl', '2023-09-12'],
    ['v100-pcie-16', '2017-09'],
  ]) {
    assert.equal(D[id].date, undefined)
    assert.equal(D[id].documentedBy, month)
  }
  assert.equal(D.b100.status, '已公布')
  assert.equal(D.b100.launch, undefined)
  assert.equal(D['v100-sxm-16'].date, '2017-05-10')
  assert.equal(D['a100-sxm-80'].date, '2020-11-16')
})

test('单项规格引用与时间引用分开校验，值不变而出处变化也能检出', () => {
  assert.equal(specEvidence(devices), specEvidence([...devices].reverse()))
  const card = structuredClone(D.z100l)
  const start = specEvidence([card])
  assert(start.includes('"1024","' + S['v-h-zl-atmos'].url + '"'))
  card.evidence!.bandwidth = ['v-h-zl-nodes']
  assert.notEqual(start, specEvidence([card]))
  assert.equal(timeEvidence([card]), timeEvidence([D.z100l]))
})
