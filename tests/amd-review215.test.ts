import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, matches, supports } from '../src/catalog'

test('CDNA 的原生 INT4、INT8 点积按芯片和 ISA 核实，仅 INT8 另有矩阵路径', () => {
  for (const [generation, target, ids] of [
    [1, 'gfx908', ['mi100']],
    [2, 'gfx90a', ['mi250x']],
    [3, 'gfx942', ['mi300a', 'mi300x', 'mi325x']],
    [4, 'gfx950', ['mi350x', 'mi355x', 'mi350p']],
  ] as const) {
    for (const id of ids) {
      const device = D[id]
      assert.ok(device.aliases?.includes(target))
      for (const [format, op] of [
        ['int4', 'V_DOT8C_I32_I4'],
        ['int8', 'V_DOT4C_I32_I8'],
      ]) {
        const dot = supports(device, format).find((row) => row.level === 'native')
        assert.ok(dot)
        assert.equal(dot.operation, '向量点积')
        assert.equal(dot.instruction, op)
        assert.equal(dot.acc, 'INT32')
        assert.equal(dot.output, 'INT32')
        assert.ok(dot.detail.includes(target))
        const isa = 'v-cdna-isa' + generation
        assert.ok(dot.refs.includes(isa) && dot.refs.includes('v-amd-specs') && dot.refs.includes('v-' + id))
        assert.ok(S[isa].section?.includes(op))
      }
      assert(!matches(device, ['int4'], true, 'matrix'))
      assert(matches(device, ['int8'], true, 'matrix'))
    }
  }
  for (const id of ['mi430x', 'mi440x', 'mi450x', 'mi455x', 'mi500']) {
    assert(!D[id].support.some((row) => row.instruction?.startsWith('V_DOT')))
  }
})

test('AMD 每卡互联按 P2P 峰值，不计入 PCIe 或 Scale-out', () => {
  for (const [id, value, source] of [
    ['mi60', 200, 'v-vega'],
    ['mi100', 276, 'v-mi100-release'],
    ['mi300x', 896, 'v-platform-mi300x'],
    ['mi350x', 1008, 'v-platform-mi350x'],
    ['mi355x', 1008, 'v-platform-mi355x'],
  ] as const) {
    assert.equal(D[id].duplexGBs, value)
    assert.ok(D[id].evidence?.duplexGBs?.includes(source))
  }
  assert.ok(!D.mi355x.evidence?.duplexGBs?.includes('v-amd-if'))
})

test('MI430X 预计可用年份指向本型号的 FAQ，工程目标未进入量产参数', () => {
  assert.deepEqual(D.mi430x.evidence?.expected, ['v-mi430x'])
  assert.match(S['v-mi430x'].section!, /FAQ/)
  assert.equal(D.mi430x.memory, undefined)
  assert.equal(D.mi430x.launch, undefined)
  assert.equal(D.mi430x.peaks.length, 0)
})
