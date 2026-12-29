import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, changes } from '../src/catalog'
import { releaseTime } from '../src/chronology'

test('AMD 公布事件与实际上市分开取证，MI300X 保留互联规格来源', () => {
  for (const [id, date, launch] of [
    ['rx-5700-xt', '2019-06-10', '2019-07-07'],
    ['rx-6900-xt', '2020-10-28', '2020-12-08'],
    ['rx-7900-xtx', '2022-11-03', '2022-12-13'],
    ['mi300x', '2023-06-13', '2023-12-06'],
  ]) {
    const d = D[id]
    assert.equal(releaseTime(d)?.value, date)
    assert.equal(d.launch, launch)
    assert.notDeepEqual(d.evidence?.date, d.evidence?.launch)
    assert.equal(S[d.evidence!.date![0]].version, date)
    assert(d.evidence?.launch?.length)
  }
  assert(D.mi300x.evidence?.duplexGBs?.includes('v-platform-mi300x'))
  assert(D['rx-5700-xt'].evidence?.power?.includes('v-rx57-spec'))
})
test('按具体产品区分发布时间、公开记录与实际部署时间', () => {
  for (const [id, key, value] of [
    ['gaudi3-pcie', 'documentedBy', '2024-09'],
    ['mlu370-x4', 'date', '2021'],
    ['br2xx', 'documentedBy', '2026-07'],
    ['mtt-s5000', 'supply', '2025'],
  ] as const) {
    const d = D[id]
    assert.equal(releaseTime(d)?.key, key)
    assert.equal(d[key], value)
    assert(d.evidence?.[key]?.length)
    assert(changes.some((change) => change.id === id && change.date === d.updated))
  }
  assert.equal(D['mlu370-x8'].date, '2022-03-21')
  assert.equal(D['gaudi3-pcie'].peaks.length, 0)
  assert.equal(D['mtt-s5000'].launch, undefined)
  assert.equal(D.br2xx.supply, undefined)
})
test('已上市的 AMD 变体与预告分列，燧原发布年份取自产品演进图', () => {
  for (const id of ['mi300x', 'rx-5700-xt', 'rx-6900-xt', 'rx-7900-xtx']) assert.equal(D[id].status, '已上市')
  for (const id of ['enflame-s60', 'enflame-l600'])
    assert.deepEqual(D[id].evidence?.date, ['v-enflame', 'v-enflame-register'])
  for (const id of ['mi440x', 'mi500']) assert.deepEqual(D[id].evidence?.date, ['v-ces26'])
  assert.equal(D.mi430x.launch, undefined)
  assert.equal(D.br100.documentedBy, '2022-08')
  assert.equal(D.br100.date, undefined)
})

test('AMD Instinct 正式配置的公开日和上市日分别引证，未混入路线图容量', () => {
  for (const id of ['mi100', 'mi250x', 'mi300a', 'mi325x', 'mi350x', 'mi355x', 'mi455x', 'mi450x']) {
    const row = D[id]
    assert.equal(row.date, row.launch)
    assert.equal(row.status, '已上市')
    assert.equal(S[row.evidence!.date![0]].version, row.date)
    assert.deepEqual(row.evidence?.launch, ['v-' + id])
    assert(S['v-' + id].section?.includes('Launch Date'))
  }
  assert.equal(D.mi325x.memory, 256)
  assert(D.mi325x.specs?.some((item) => item.value.includes('预告为 288 GB')))
  assert.equal(D.mi350p.launch, undefined)
})
