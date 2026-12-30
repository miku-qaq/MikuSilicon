import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, S, matches, supports } from '../src/catalog'

const atlas910 = ['ascend-910b1', 'ascend-910b2', 'ascend-910b3', 'ascend-910b4', 'ascend-910c']
const edge = ['ascend-310b-12g-20t', 'ascend-310b-8g-20t', 'ascend-310b-4g-20t', 'ascend-310b-4g-8t']
const atlas950 = ['ascend-950pr', 'ascend-950dt', 'atlas-350']

test('常规 FP32 乘法要求关闭 HF32，DOUBLE 接口不代表硬件双精度', () => {
  for (const id of [...atlas910, ...edge, ...atlas950]) {
    const d = D[id]
    const cube = supports(d, 'fp32').find((r) => r.level === 'matrix')!
    assert.match(cube.instruction!, /HF32Mode::DISABLE/)
    assert.equal(cube.acc, 'FP32')
    assert(cube.refs.includes('v-asc-hf32') && cube.refs.includes('v-mmad'))
    assert(matches(d, ['fp32'], true, 'native'))
    assert(matches(d, ['fp64'], true, 'conditional'))
    assert(!matches(d, ['fp64'], true, 'matrix'))
    if (!atlas950.includes(id)) assert(!matches(d, ['tf32'], true, ''))
  }
  for (const id of ['ascend-910', 'ascend-310p']) {
    assert(matches(D[id], ['fp32'], true, 'native'))
    assert(!matches(D[id], ['fp32'], true, 'matrix'))
  }
  assert.equal(supports(D['ascend-310'], 'fp16')[0].software, 'MindSpore 2.0')
})

test('910B/C 算子输入限制保留直接证据，不传递至 200I A2 或 FNUZ', () => {
  const excluded = ['e4m3fn', 'e5m2', 'hifloat8', 'mxfp8', 'mxfp4', 'e8m0', 'e2m1', 'e1m2']
  for (const id of atlas910) {
    assert(matches(D[id], excluded, true, 'no'))
    assert(!matches(D[id], excluded, false, ''))
    for (const fmt of excluded) assert(supports(D[id], fmt)[0].refs.includes('v-cann-soc'))
    assert(!matches(D[id], ['e4m3fnuz', 'e5m2fnuz'], false, 'no'))
    assert(matches(D[id], ['int8', 'int4'], true, 'matrix'))
  }
  for (const id of edge) {
    assert(!D[id].support.some((r) => r.refs.includes('v-cann-soc')))
    assert(!matches(D[id], ['e8m0', 'e4m3fnuz', 'e5m2fnuz'], false, 'no'))
    for (const fmt of excluded.filter((f) => f !== 'e8m0')) {
      const [row] = supports(D[id], fmt)
      assert(row.level === 'no' && row.instruction === 'Mmad')
      assert(row.refs.includes('v-mmad') && row.refs.includes('v-atlas'))
      assert.match(row.detail, /表 6/)
    }
    assert(matches(D[id], ['bf16'], true, 'matrix'))
    assert.equal(supports(D[id], 'fp64')[0].instruction, 'Cast')
    assert(!D[id].support.some((r) => r.refs.includes('v-asc-block')))
  }
})

test('950 的 A16W4、缩放因子、动态量化与独立 FP4 分开', () => {
  for (const id of atlas950) {
    const d = D[id]
    assert(matches(d, ['int4', 'e8m0'], true, 'conditional'))
    assert(!matches(d, ['int4', 'e8m0', 'e1m2', 'e2m1'], false, 'matrix'))
    assert(!matches(d, ['hifloat4'], true, ''))
    for (const fmt of ['e1m2', 'e2m1']) {
      const rows = supports(d, fmt)
      const element = rows.find((r) => r.level === 'conditional')!
      assert.match(element.input!, new RegExp('fp4x2_' + fmt + '_t'))
      assert.match(element.scale!, /32.*E8M0/)
      assert.equal(element.output, 'FP32')
      assert.match(element.instruction!, /LoadData2DMX.*Mmad/)
      assert(element.refs.includes('v-mmad'))
      assert(rows.some((r) => r.level === 'no' && r.operation === '无缩放矩阵乘'))
    }
    assert(matches(d, ['mxfp4', 'mxfp8'], true, 'matrix'))
    assert.match(supports(d, 'e8m0')[0].scale!, /32.*E8M0/)
    for (const fmt of ['e5m2', 'e4m3fn', 'hifloat8']) {
      const quant = supports(d, fmt).find((r) => r.instruction === 'aclnnDynamicBlockQuant')!
      assert.match(quant.detail, fmt === 'hifloat8' ? /round/ : /rint/)
      assert.equal(quant.level, 'conditional')
    }
  }
})

test('海光 W4A8 按配方匹配板卡，排除只有相近名称的型号', () => {
  for (const id of ['k100-ai', 'bw100', 'bw1000', 'bw1100', 'bw1100-96']) {
    const r = supports(D[id], 'int4').find((s) => s.operation === '模型推理')!
    assert.equal(r.level, 'conditional')
    assert.match(r.software!, id.startsWith('bw1100') ? /DP8EP8/ : /TP8EP8/)
    assert.equal(S[r.refs[0]].org, 'HYGON-AI')
    assert.equal(matches(D[id], ['int4'], true, 'matrix'), id !== 'k100-ai')
    assert.equal(matches(D[id], ['e4m3fn'], true, 'matrix'), id.startsWith('bw1100'))
  }
  for (const id of ['k100', 'bw10', 'bw150', 'bw1102', 'k500sm-ai'])
    assert(!supports(D[id], 'int4').some((s) => s.operation === '模型推理'))
  for (const id of ['k100', 'bw10', 'k500sm-ai']) assert(!matches(D[id], ['int4'], true, ''))
  for (const id of ['bw150', 'bw1102']) assert(matches(D[id], ['int4'], true, 'matrix'))
  assert(supports(D.bw100, 'fp16').some((s) => s.level === 'conditional'))
  assert(supports(D.bw100, 'fp16').some((s) => s.level === 'matrix' && s.refs.includes('v-h-bw100-host')))
})

test('Z100L 查表模拟限定 DTK 环境和精确编码，查表测试与完整计算分开', () => {
  for (const fmt of ['e4m3fn', 'e5m2']) {
    const [r] = supports(D.z100l, fmt)
    assert.equal(r.level, 'emulate')
    assert.equal(r.acc, 'FP32')
    assert.match(r.input!, /FP16/)
    assert.match(r.instruction!, /v_dot2_f32_f16/)
    assert.match(r.software!, /26\.04/)
    assert(r.refs.includes('v-z100l-kernel') && r.refs.includes('v-z100l-tests'))
    assert(!matches(D.z100, [fmt], true, ''))
  }
  assert.equal(supports(D.z100l, 'e5m2')[0].output, undefined)
  assert(!matches(D.z100l, ['e4m3fnuz', 'e5m2fnuz'], false, ''))
})
