import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, supports } from '../src/catalog'

test('Z100 和 Z100L 各自查证 gfx906，向量点积与矩阵乘加分列', () => {
  for (const [id, ref] of [
    ['z100', 'v-h-z100-gfx'],
    ['z100l', 'v-z100l-exp'],
  ]) {
    for (const [format, instruction, acc] of [
      ['fp16', 'v_dot2_f32_f16', 'FP32'],
      ['int8', 'v_dot4_i32_i8', 'INT32'],
    ]) {
      const op = supports(D[id], format).find((s) => s.level === 'native')
      assert(op && op.refs.includes(ref) && op.refs.includes('v-h-dot') && op.refs.includes('v-h-target'))
      assert.match(op.software!, /gfx906/)
      assert.equal(op.instruction, instruction)
      assert.equal(op.acc, acc)
      assert(!supports(D[id], format).some((s) => s.level === 'matrix'))
    }
  }
})

const scopedBoards = ['bw150', 'bw1000', 'bw1100', 'bw1100-96']
test('AITER 分组量化须有完整块和 E8M0 证据，不代替矩阵乘加或原生旋转量化', () => {
  for (const id of scopedBoards) {
    const d = D[id]
    for (const f of ['mxfp4', 'mxfp8', 'e2m1', 'e8m0']) {
      const rows = supports(d, f)
      const op = rows.find((s) => s.level === 'convert')
      assert(op && op.refs.includes('v-h-quant-api') && op.refs.includes('v-h-quant-pack'))
      assert.match(op.scale!, /32.*E8M0/)
      assert.match(op.software!, id.startsWith('bw1100') ? /gfx938/ : /gfx936/)
      assert(!rows.some((s) => s.level === 'matrix' || s.level === 'native'))
      if (id === 'bw1100-96') assert.match(op.detail, /按 BW1100 型号匹配/)
    }
    assert.equal(supports(d, 'mxfp4')[0].instruction, 'per_1x32_f4_quant_hip')
    assert.equal(supports(d, 'mxfp8')[0].output, 'MXFP8（E4M3FN）')
    assert(
      supports(d, 'e2m1').some((s) => s.level === 'no' && s.instruction === 'rotate_activation_fp4quant'),
    )
    assert.equal(supports(d, 'nvfp4').length, 0)
  }
  for (const id of ['bw10', 'bw100', 'z100', 'z100l', 'k100', 'k100-ai']) {
    assert(!D[id].support.some((s) => s.refs.includes('v-h-quant-pack')))
  }
})

test('E5M2 分块转换以 128 个元素一组，软件舍入与硬件转换分开记录', () => {
  for (const id of scopedBoards) {
    const rows = supports(D[id], 'e5m2')
    const op = rows.find((s) => s.level === 'convert')
    assert(op && op.refs.includes('v-h-block-spec') && op.refs.includes('v-h-block-cast'))
    assert.match(op.scale!, /128.*FP32/)
    const packed = id.startsWith('bw1100')
    assert.equal(op.instruction, packed ? '__builtin_hcu_cvt_pk_bf8_f32' : 'd6c_fp8_e5m2_sw')
    assert(rows.some((s) => s.level === (packed ? 'matrix' : 'no')))
    assert.match(S['v-h-block-cast'].url, /HYGON-AI\/aiter-das\/blob\/[0-9a-f]{40}\//)
  }
})
