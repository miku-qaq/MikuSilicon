import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, S, supports } from '../src/catalog'
import { amdDevices } from '../src/data/vendors-amd'
import { intelDevices } from '../src/data/vendors-intel'

test('AMD 与 Intel 已填的规格、互连和时间要逐字段绑定来源', () => {
  for (const device of [...amdDevices, ...intelDevices]) {
    for (const key of [
      'chip',
      'memory',
      'memoryType',
      'bandwidth',
      'power',
      'bus',
      'link',
      'duplexGBs',
      'date',
      'launch',
      'released',
    ] as const) {
      if (device[key] == null) continue
      const refs = device.evidence?.[key]
      assert.ok(refs?.length && refs.every((id) => S[id]), device.id + '.' + key)
    }
  }
  assert.deepEqual(D.gaudi2.evidence?.power, ['v-g2'])
  assert.deepEqual(D.gaudi2.evidence?.bandwidth, ['v-g3'])
  assert.deepEqual(D.gaudi3.evidence?.power, ['v-g3oam'])
  assert.deepEqual(D['gaudi3-pcie'].evidence?.bandwidth, ['v-g3pcie'])
  assert.equal(D['gaudi3-pcie'].duplexGBs, undefined)
})

test('MI60 区分公布、上市和不同口径的峰值', () => {
  const card = D.mi60
  assert.deepEqual([card.date, card.launch], ['2018-11-06', '2018-11-18'])
  assert.deepEqual([card.memory, card.bandwidth, card.power], [32, 1000, 300])
  for (const key of ['memory', 'bandwidth', 'power', 'launch'] as const)
    assert.deepEqual(card.evidence?.[key], ['v-mi60-spec'])
  assert.equal(card.peaks.find((p) => p.format === 'fp32')?.value, 14.7)
  assert.equal(card.peaks.find((p) => p.format === 'int8' && !p.matrix)?.value, 59)
  assert.ok(card.network?.some((f) => f.value.includes('92 GB/s')))
})

test('CDNA 1 至 4 分开记录 FP16 打包向量和矩阵累加', () => {
  for (const id of ['mi100', 'mi250x', 'mi300a', 'mi300x', 'mi325x', 'mi350x', 'mi355x', 'mi350p']) {
    const rows = supports(D[id], 'fp16')
    assert.equal(rows.find((r) => r.instruction === 'V_PK_FMA_F16')?.acc, 'FP16')
    assert.equal(rows.find((r) => r.level === 'matrix')?.acc, 'FP32')
  }
})

test('RDNA 3、4 逐项核对矩阵与向量指令，FP8 的矩阵例子只给 RDNA 4', () => {
  for (const id of ['rx-7900-xtx', 'r9700']) {
    for (const fmt of ['fp16', 'bf16', 'int8', 'int4']) {
      const rows = supports(D[id], fmt)
      const matrix = rows.find((r) => r.level === 'matrix')
      assert.ok(matrix && matrix.instruction?.startsWith('V_WMMA_'))
      assert.equal(matrix.acc, fmt.startsWith('int') ? 'INT32' : 'FP32')
      assert.ok(rows.some((r) => r.level === 'native' && r.instruction?.startsWith('V_DOT')))
    }
  }
  for (const [fmt, suffix] of [
    ['e4m3fn', 'FP8_FP8'],
    ['e5m2', 'BF8_BF8'],
  ]) {
    assert.equal(supports(D.r9700, fmt)[0].instruction, 'V_WMMA_F32_16X16X16_' + suffix)
    assert.ok(!supports(D['rx-7900-xtx'], fmt).some((r) => r.level === 'matrix'))
  }
})
