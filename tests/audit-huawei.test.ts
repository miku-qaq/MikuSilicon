import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S } from '../src/catalog'
import { huaweiChanges } from '../src/data/vendors-huawei'

test('Atlas 200I A2 典型功耗按容量和算力共同取值，表 3-1 四档互不替代', () => {
  for (const [memory, tops, power, bits, rate] of [
    [12, 20, 25, 96, 4266],
    [8, 20, 24.5, 64, 4266],
    [4, 20, 23.2, 64, 4266],
    [4, 8, 21, 64, 3200],
  ]) {
    const d = D['ascend-310b-' + memory + 'g-' + tops + 't']
    assert.equal(d.memory, memory)
    assert.equal(d.power, power)
    assert.equal(d.peaks.find((p) => p.format === 'int8')?.value, tops)
    assert.equal(d.peaks.find((p) => p.format === 'fp16')?.value, tops / 2)
    assert(d.storage?.some((f) => f.value.includes(bits + ' bit，' + rate + ' Mb/s')))
    assert(d.evidence?.power?.includes('v-asc-200-guide'))
    assert.equal(d.date, undefined)
    assert.equal(d.documentedBy, '2024-11-29')
    assert(huaweiChanges.some((c) => c.id === d.id && c.refs.includes('v-asc-200-guide')))
  }
})

test('昇腾 910B 后缀记录区分芯片版本名、实验显存和上市时间', () => {
  for (const [index, memory] of [64, 64, 64, 32].entries()) {
    const d = D['ascend-910b' + (index + 1)]
    assert.equal(d.memory, memory)
    assert.equal(d.memoryType, 'HBM')
    assert.equal(d.date, undefined)
    assert.equal(d.launch, undefined)
    assert.equal(d.modelDocumentedBy, '2022-11-24')
    assert.deepEqual(d.evidence?.modelDocumentedBy, ['v-asc-soc-2022'])
    assert.equal(d.documentedBy, ['2025-09', '2024-11', '2026-02', '2026-02'][index])
    const docs = d.evidence?.documentedBy
    assert(docs && !docs.includes('v-asc-soc-2022'))
    assert(docs.some((id) => S[id].kind === '原始论文'))
    assert(!d.evidence?.memory?.includes('v-asc-soc-2022'))
    assert(d.specs?.some((row) => row.value.includes('版本名')))
  }
})

test('初代芯片公开日期独立于后续版本和整卡的收录时间', () => {
  for (const id of ['ascend-310', 'ascend-910']) {
    assert.equal(D[id].date, '2018-10-10')
    assert(D[id].evidence?.date?.includes('v-asc-hc18'))
  }
  assert.equal(D['ascend-310'].released, '2018')
  assert.equal(D['ascend-910'].released, '2019-08-23')
  assert.deepEqual(D['ascend-910'].evidence?.released, ['v-asc-910-release'])
  assert.equal(D['ascend-310p'].date, undefined)
  assert.equal(D['ascend-310p'].documentedBy, '2022')
  assert.equal(D['ascend-310p'].memory, 24)
})

test('Atlas 350 上市与后续路线图的预计时间不可混用', () => {
  const card = D['atlas-350']
  assert.equal(card.launch, '2026-03-20')
  assert.deepEqual(card.evidence?.launch, ['v-a350launch'])
  for (const suffix of ['960dt', '960pr', '970', '980']) {
    const d = D['ascend-' + suffix]
    assert.equal(d.status, '路线图')
    assert.deepEqual(d.evidence?.date, [suffix === '970' ? 'v-hc25' : 'v-hc26'])
    assert.equal(d.released, undefined)
    assert.equal(d.launch, undefined)
    assert.equal(d.supply, undefined)
  }
})
