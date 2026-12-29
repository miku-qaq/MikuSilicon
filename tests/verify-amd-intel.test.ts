import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, S, available, devices, supports } from '../src/catalog'
import { matrixRows } from '../src/matrixRows'

const levels = (id: string, format: string) => supports(D[id], format).map((record) => record.level)

test('HIP 明确否定的编码逐项列出，未覆盖的架构不继承其他代际的否定', () => {
  const ocp = ['e4m3fn', 'e5m2']
  const fnuz = ['e4m3fnuz', 'e5m2fnuz']
  for (const id of ['mi100', 'mi250x', 'rx-6900-xt', 'rx-7900-xtx']) {
    for (const format of [...ocp, ...fnuz, 'e2m1', 'e2m3', 'e3m2']) {
      const [entry] = supports(D[id], format)
      assert.equal(entry.level, 'no')
      assert.equal(available(entry), false)
      assert.ok(entry.refs.includes('v-amd-low-fp'))
      assert.match(entry.operation ?? '', /原生/)
    }
    assert.deepEqual(levels(id, 'tf32'), ['no'])
  }
  for (const id of ['mi300a', 'mi300x', 'mi325x']) {
    for (const format of ocp) assert.deepEqual(levels(id, format), ['no'])
    for (const format of fnuz) assert.deepEqual(levels(id, format), ['matrix'])
  }
  for (const id of ['mi350x', 'mi355x', 'mi350p', 'r9700']) {
    for (const format of ocp) assert.deepEqual(levels(id, format), ['matrix'])
    for (const format of fnuz) assert.deepEqual(levels(id, format), ['no'])
  }
  for (const id of ['mi60', 'rx-5700-xt', 'mi455x', 'mi450x', 'mi430x', 'mi440x', 'mi500']) {
    assert.ok(D[id].support.every((record) => !record.refs.includes('v-amd-low-fp')))
  }
})

test('按具体变体限定 MX 与 INT4 结论，区分矩阵计算、缩放和转换', () => {
  for (const id of ['mi300x', 'mi325x']) {
    for (const format of ['mxfp4', 'mxfp6', 'mxfp8']) {
      const rows = supports(D[id], format)
      assert.deepEqual(levels(id, format), [
        ...(format === 'mxfp4' ? ['conditional'] : []),
        ...(id === 'mi300x' && format !== 'mxfp8' ? ['emulate'] : []),
        'no',
      ])
      assert.ok(rows.find((r) => r.level === 'no')?.refs.includes('v-amd-workload'))
      assert(!rows.some((r) => r.level === 'matrix'))
    }
    assert.deepEqual(levels(id, 'int4'), ['native', 'conditional'])
    assert.equal(supports(D[id], 'int4')[1].operation, '权重再量化')
  }
  assert.ok(!D.mi300a.support.some((record) => record.refs.includes('v-amd-workload')))
  for (const id of ['mi350x', 'mi355x', 'mi350p']) {
    assert.deepEqual(levels(id, 'tf32'), ['emulate'])
    assert.deepEqual(levels(id, 'e8m0'), ['conditional'])
    assert.match(supports(D[id], 'e8m0')[0].operation ?? '', /缩放/)
    for (const [format, suffix] of [
      ['e2m1', 'FP4'],
      ['e2m3', 'FP6'],
      ['e3m2', 'BF6'],
    ]) {
      assert.deepEqual(levels(id, format), ['matrix', 'convert'])
      const [, conversion] = supports(D[id], format)
      assert.equal(conversion.instruction, 'CVT_SCALE_SR_PK_' + suffix + '_F32')
      assert.equal(conversion.output, format.toUpperCase())
      assert.equal(conversion.input, 'FP32')
      assert.match(conversion.detail, /随机舍入.*饱和/)
    }
  }
})

test('Vega 和 RDNA 的向量点积、双精度加法与 BF16 WMMA 分开记录', () => {
  for (const id of ['mi60', 'rx-6900-xt']) {
    assert.equal(supports(D[id], 'int4')[0].instruction, 'V_DOT8_I32_I4')
    assert.equal(supports(D[id], 'int8')[0].instruction, 'V_DOT4_I32_I8')
  }
  for (const id of ['rx-5700-xt', 'rx-6900-xt', 'rx-7900-xtx', 'r9700']) {
    assert.deepEqual(levels(id, 'fp64'), ['native'])
    assert.equal(supports(D[id], 'fp64')[0].instruction, 'V_ADD_F64')
  }
  assert.deepEqual(levels('rx-6900-xt', 'bf16'), ['conditional'])
  for (const id of ['rx-7900-xtx', 'r9700']) {
    const [bf16] = supports(D[id], 'bf16')
    assert.equal(bf16.instruction, 'V_WMMA_F32_16X16X16_BF16')
    assert.equal(bf16.acc, 'FP32')
  }
})

test('Gaudi 的 E4M3FN 量化路径区分二、三代，INT4 分组反量化不计为矩阵计算', () => {
  assert.deepEqual(levels('gaudi2', 'e4m3fn'), ['no'])
  assert.deepEqual(levels('gaudi2', 'e4m3fnuz'), ['unknown'])
  for (const id of ['gaudi3', 'gaudi3-pcie']) {
    assert.deepEqual(levels(id, 'e4m3fn'), ['conditional'])
    assert.ok(supports(D[id], 'e4m3fn')[0].refs.includes('v-gaudi-inc-fp8'))
  }
  assert.equal(matrixRows([D.gaudi3, D['gaudi3-pcie']]).length, 1)
  for (const id of ['gaudi2', 'gaudi3', 'gaudi3-pcie']) {
    assert.deepEqual(levels(id, 'int4'), ['conditional'])
    const [record] = supports(D[id], 'int4')
    assert.match(record.software ?? '', /convert_from_int4/)
    assert.equal(record.output, 'BF16')
  }
})

test('AMD 与 Intel 各支持结论能回溯到已登记的厂商资料', () => {
  for (const device of devices.filter((d) => d.vendor === 'AMD' || d.vendor === 'Intel')) {
    for (const record of device.support) {
      assert.ok(record.refs.length)
      for (const ref of record.refs) {
        assert.ok(S[ref]?.url, ref)
        assert.ok(S[ref].version && S[ref].section && S[ref].checked, ref)
      }
    }
  }
})
