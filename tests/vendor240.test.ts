import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, changes, matches, products, sourceIds, supports } from '../src/catalog'
import { operandPairs, type OperandPair } from '../src/operandPairs'
import { scopeOf } from '../src/scope'

const dt = D['ascend-960dt']
const pr = D['ascend-960pr']
const a150 = D['atlas-150']
const b300 = D.b300
const vendor950 = [a150, D['ascend-950pr'], D['ascend-950dt'], D['atlas-350'], D['atlas-950-superpod-96']]
const signature = (p: OperandPair) =>
  [p.left, p.right, p.leftScheme ?? '-', p.rightScheme ?? '-', p.output].join('/')

test('960DT 仅列接口证据，未发布的 PR 与 DT 不互相继承', () => {
  for (const d of [dt, pr]) {
    assert.equal(scopeOf(d), 'plan')
    assert.equal(d.status, '路线图')
    assert(!products.includes(d))
    assert.deepEqual(d.peaks, [])
    for (const key of ['released', 'launch', 'supply', 'memory', 'bandwidth', 'power'] as const)
      assert.equal(d[key], undefined)
  }
  assert.equal(dt.expected, '2027 Q1 就绪')
  assert.equal(pr.expected, '2027 Q3 就绪')
  assert.equal(supports(pr, 'hifloat4')[0].level, 'unknown')
  assert.deepEqual(operandPairs(pr), [])
  assert(dt.compute?.some((f) => f.value.includes('内部累加位宽未单独推定')))
  assert(dt.support.every((s) => !s.acc))
})

test('960DT 的 16 组 Mmad、15 组 MmadMx 保留输入方向和缩放方式', () => {
  const pairs = operandPairs(dt)
  const keys = new Set(pairs.map(signature))
  assert.equal(pairs.length, 31)
  assert.equal(keys.size, 31)
  assert.equal(pairs.filter((p) => !p.leftScheme && !p.rightScheme).length, 16)
  assert.equal(pairs.filter((p) => p.instruction === 'MmadMx').length, 15)
  assert(pairs.every((p) => p.scope === 'plan' && p.proof === 'interface'))
  for (const p of pairs) {
    assert(p.refs.includes('v-asc-c-tensor-mmad'))
    assert(p.refs.includes(p.rightScheme ? 'v-asc-c-mmadmx' : 'v-asc-c-mmad'))
    if (p.left === 'fp32') assert(p.refs.includes('v-asc-c-hf32') && p.instruction.includes('DISABLE'))
    if (p.right === 'int4') assert(['fp16', 'bf16', 'int8'].includes(p.left))
    assert.notEqual(p.left, 'int4')
  }
  assert(keys.has('int8/int4/-/-/INT32'))
  for (const a of ['fp16', 'bf16']) {
    for (const b of ['int4', 'int8', 'e4m3fn']) assert(keys.has([a, b, '-', '-', 'FP32'].join('/')))
    assert(keys.has([a, 'e1m2', '-', 'hifloat4', 'FP32'].join('/')))
    assert(keys.has([a, 'e2m1', '-', 'mxfp4', 'FP32'].join('/')))
  }
  assert(keys.has('e4m3fn/e1m2/mxfp8/hifloat4/FP32'))
  assert(keys.has('e4m3fn/e2m1/mxfp8/mxfp4/FP32'))
  assert(!keys.has('e1m2/e4m3fn/hifloat4/mxfp8/FP32'))
  assert(!keys.has('e5m2/e2m1/mxfp8/mxfp4/FP32'))
  assert(!matches(dt, ['int4', 'e1m2', 'e2m1', 'e6m2', 'e8m0'], false, 'matrix'))
})

test('MXHiF4 的块级共享信息不能由 E1M2 或按字节处理的 E8M0 推定', () => {
  const hi = supports(dt, 'hifloat4').find((s) => s.level === 'matrix')!
  assert.equal(hi.input, 'MXHiF4 × MXHiF4')
  assert.equal(hi.instruction, 'MmadMx')
  assert.equal(hi.output, 'FP32')
  assert.match(hi.scale!, /64 个元素.*32 位 hif4_scale/)
  assert.doesNotMatch(hi.scale!, /E8M0/)
  assert.match(hi.layout!, /4 字节.*K \/ 64/)
  assert(hi.refs.includes('v-asc-c-hif4-layout') && hi.refs.includes('v-asc-c-types'))
  assert(dt.compute?.some((f) => /8 位 E6M2.*8 个一位.*16 个一位/.test(f.value)))
  for (const d of vendor950) {
    assert(!matches(d, ['hifloat4'], true, ''))
    const [limit] = supports(d, 'hifloat4')
    assert.equal(limit.level, 'no')
    assert.equal(limit.instruction, 'MmadMx')
    assert(limit.refs.includes('v-asc-c-hif4-layout'))
    assert(!operandPairs(d).some((p) => p.rightScheme === 'hifloat4'))
  }
})

test('Atlas 150 以 950PR 芯片接口核对 17 组，整卡理论值和旧版线索不算独立矩阵峰值', () => {
  assert.equal(a150.memory, 84)
  assert.equal(a150.bandwidth, 1400)
  assert.equal(a150.documentedBy, '2026-12-29')
  assert.equal(a150.launch, undefined)
  assert.deepEqual(a150.peaks, [])
  assert(a150.evidence?.chip?.includes('v-asc-150-board'))
  assert.equal(a150.support.filter((s) => s.operation === '整卡规格' && s.level === 'conditional').length, 6)
  assert.equal(supports(a150, 'mxfp6')[0].level, 'unknown')
  assert(!matches(a150, ['mxfp6'], true, ''))
  assert(matches(D['atlas-350'], ['mxfp6'], true, 'conditional'))
  const pairs = operandPairs(a150)
  assert.equal(pairs.length, 17)
  assert.deepEqual(pairs.map(signature).sort(), operandPairs(D['ascend-950pr']).map(signature).sort())
  assert(pairs.every((p) => p.refs.includes('v-asc-150-board') && p.refs.includes('v-asc-c-tensor-mmad')))
  for (const d of [...vendor950, dt]) {
    const mx = operandPairs(d, 'MmadMx')
    assert.equal(mx.length, d === dt ? 15 : 8)
    assert(mx.every((p) => p.refs.includes('v-asc-c-mmadmx')))
    assert.match(supports(d, 'mxfp4')[0].layout!, /64 的倍数.*512 B/)
    assert.match(supports(d, 'mxfp8')[0].layout!, /64 的倍数.*1024 B/)
    for (const e of ['e1m2', 'e2m1']) {
      const rows = supports(d, e)
      assert(rows.some((s) => s.operation === '无缩放矩阵乘' && s.level === 'no'))
      assert(rows.some((s) => s.level === 'conditional' && /32.*E8M0/.test(s.scale ?? '')))
    }
    assert(matches(d, ['e4m3fn', 'e5m2', 'hifloat8', 'mxfp8', 'mxfp4'], true, 'matrix'))
  }
})

test('HGX B300 四组资料分别描述参考架构、单 GPU 手册、MIG 实例与 Dell 选件', () => {
  assert.equal(b300.memory, 288)
  assert.equal(b300.bandwidth, 8000)
  assert.deepEqual(b300.evidence?.bandwidth, ['nv-hgxr'])
  assert.equal(b300.power, undefined)
  assert(b300.storage?.some((x) => x.refs?.includes('nv-hgxr') && /288 GB.*最高 8 TB\/s/.test(x.value)))
  assert(b300.storage?.some((x) => x.refs?.includes('nv-b300-sheet') && /270 GB.*7\.7 TB\/s/.test(x.value)))
  assert(b300.compute?.some((x) => x.refs?.includes('nv-b300-mig-sizes') && /单实例/.test(x.value)))
  const dell = D['b300-dell']
  assert.equal(dell.memory, 270)
  assert.equal(dell.documentedBy, '2026-03')
  assert.equal(dell.bandwidth, undefined)
  assert.deepEqual(dell.peaks, [])
  assert.deepEqual(dell.evidence?.memory, ['nv-b3w', 'nv-xe9785-a04'])
  assert(dell.notes?.some((x) => x.refs?.includes('nv-b300-sheet') && x.refs.includes('nv-hgxr')))
})

test('B300 直接公布和均摊峰值并列，保留重算公式，其他变体不借用数据', () => {
  for (const [format, sparse, mean, alternate] of [
    ['int8', true, 3000 / 8, '307 TOPS'],
    ['int8', false, 3000 / 8 / 2, '153.5 TOPS'],
    ['tf32', true, 18000 / 8, '2.2 PFLOP/s'],
    ['tf32', false, 18000 / 8 / 2, '1.1 PFLOP/s'],
    ['fp4', false, 108000 / 8, '14 PFLOP/s'],
  ] as const) {
    const rows = b300.peaks.filter((p) => p.format === format && p.sparse === sparse)
    assert.equal(rows.length, 1)
    const [row] = rows
    assert.equal(row.value, mean)
    assert(row.formula?.includes('÷ 8'))
    assert(row.note?.includes(alternate))
    assert(row.refs?.includes('nv-hgx') && row.refs.includes('nv-b300-sheet'))
  }
  assert.equal(b300.peaks.find((p) => p.format === 'fp4' && p.sparse)?.value, 144000 / 8)
  assert(!b300.peaks.some((p) => p.format === 'fp64'))
  assert(b300.notes?.some((x) => /1\.2 TFLOP\/s.*1\.25 TFLOP\/s/.test(x.value)))
  assert(!sourceIds(D.b200).includes('nv-b300-sheet'))
})

test('新增资料可从型号追溯，变更日志明确记录适用范围', () => {
  for (const d of [dt, pr, ...vendor950, b300, D['b300-dell']]) {
    assert(changes.some((c) => c.id === d.id && c.date === '2026-12-30'))
    assert(sourceIds(d).every((id) => S[id]?.url.startsWith('https://')))
  }
  const ids = new Set([dt, a150, b300].flatMap(sourceIds))
  for (const id of [
    'v-asc-c-types',
    'v-asc-c-mmad',
    'v-asc-c-mmadmx',
    'v-asc-c-tensor-mmad',
    'v-asc-c-hif4-layout',
    'v-asc-c-hf32',
    'v-asc-150-board',
    'nv-b300-sheet',
    'nv-b300-mig-sizes',
  ]) {
    assert(ids.has(id), id)
    assert(S[id].section && S[id].scope, id)
    assert.equal(S[id].checked, '2026-12-30')
  }
})
