import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, matches } from '../src/catalog'
import { huaweiDevices } from '../src/data/vendors-huawei'
import { extraDevices } from '../src/data/vendors-extra'
import { releaseTime } from '../src/chronology'

test('Atlas 950 液冷超节点区分每颗 NPU、单柜和整机指标', () => {
  const d = D['atlas-950-superpod-96']
  assert.equal(d.memory, 96)
  assert.equal(d.bandwidth, 4000)
  assert.deepEqual(d.evidence?.memory, ['v-asc-950-system'])
  assert.equal(D['ascend-950dt'].memory, 144)
  assert.equal(releaseTime(d)?.key, 'launch')
  assert.equal(d.launch, '2026-09-17')
  assert.equal(d.released, undefined)
  assert.equal(d.power, undefined)
  assert.equal(d.duplexGBs, undefined)
  assert.deepEqual(d.peaks, [])
  assert(d.compute?.some((r) => r.label.includes('整机') && r.value.includes('2 EFLOPS')))
  assert(d.network?.some((r) => r.label.includes('单柜') && r.value.includes('64 × 1.68')))
  assert(matches(d, ['mxfp4', 'mxfp8', 'e4m3fn', 'e5m2', 'hifloat8'], true, 'matrix'))
  for (const id of ['e2m1', 'e1m2']) {
    assert(matches(d, [id], true, 'conditional'))
    assert(!matches(d, [id], true, 'matrix'))
  }
  assert(!matches(d, ['mxfp6'], true, ''))
  assert(matches(D['atlas-350'], ['mxfp6'], true, 'conditional'))
})

test('Atlas 200I A2 按 Board ID 辨别额定算力与容量相近的板卡', () => {
  for (const [id, board, rate] of [
    ['12g-20t', '0x42', '51.192'],
    ['8g-20t', '0x43', '34.128'],
    ['4g-20t', '0x48', '34.128'],
    ['4g-8t', '0x44', '25.6'],
  ]) {
    const d = D['ascend-310b-' + id]
    assert.equal(d.specs?.find((r) => r.label === 'Board ID')?.value, board)
    assert(d.aliases?.some((a) => a.includes(board)))
    assert(d.storage?.some((r) => r.label.includes('估算') && r.value.includes(rate + ' GB/s')))
    assert.equal(d.bandwidth, undefined)
  }
  assert.equal(D['ascend-310'].bandwidth, undefined)
  assert.deepEqual(D['ascend-310'].evidence?.power, ['v-h83'])
})

test('华为、寒武纪、壁仞、燧原、摩尔线程的硬件规格和时间均有字段依据', () => {
  for (const d of [...huaweiDevices, ...extraDevices]) {
    for (const k of [
      'chip',
      'memory',
      'memoryType',
      'bandwidth',
      'power',
      'bus',
      'link',
      'duplexGBs',
      'status',
      'date',
      'released',
      'launch',
      'supply',
      'documentedBy',
      'modelDocumentedBy',
      'expected',
    ] as const) {
      if (d[k] === undefined) continue
      const ids = d.evidence?.[k]
      assert(ids?.length, d.id + ' / ' + k)
      for (const id of ids) assert(S[id], id)
    }
  }
  for (const [key, source] of [
    ['br100', 'v-br100'],
    ['mtt-s4000', 'v-s4000'],
  ]) {
    assert.deepEqual(D[key].evidence?.memory, [source])
    assert.deepEqual(D[key].evidence?.power, [source])
  }
  assert.deepEqual(D['mtt-s4000'].evidence?.bandwidth, ['v-s4000'])
  assert.equal(D.br100.bandwidth, undefined)
  assert.deepEqual(D['mlu370-x8'].evidence?.duplexGBs, ['v-mlu370-x8'])
  assert.equal(D['mlu370-x4'].duplexGBs, undefined)
})
