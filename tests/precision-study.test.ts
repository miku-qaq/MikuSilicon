import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSample, parseTensor, parseNpy, parseText, fixture, demo } from '../src/precision/tensorInput'
import { metrics, run, defaults, saveStudy, restoreStudy } from '../src/precision/study'
import { quantize } from '../src/precision/quantize'

test('CSV、JSON、形状、非数及参数维度校验', () => {
  assert.deepEqual(parseSample(parseText('1,-2\n3,4')).input, { shape: [2, 2], data: [1, -2, 3, 4] })
  assert.deepEqual(parseTensor({ shape: [1, 2, 2], data: [1, 2, 3, 4] }).shape, [1, 2, 2])
  for (const x of [
    [[1], [2, 3]],
    [Infinity],
    [true],
    ['1'],
    [NaN],
    [],
    [1e-40],
    { shape: [3, 2], data: [1, 2] },
  ])
    assert.throws(() => parseTensor(x))
  assert.throws(() => parseSample({ input: [1, 2], layers: [{ weight: [[1]] }] }))
  assert.throws(() => parseSample({ input: [1], layers: [{ weight: [[1]], bias: [0, 1] }] }))
  assert.throws(() => parseText('1,2,,4'))
})
test('NPY 按端序读取，拒绝截断、Fortran 顺序与对象', () => {
  function file(descr: string, fortran: boolean) {
    const b = new ArrayBuffer(88),
      a = new Uint8Array(b),
      v = new DataView(b)
    a.set([147, 78, 85, 77, 80, 89, 1, 0, 70, 0])
    a.set(
      new TextEncoder().encode(
        (
          "{'descr':'" +
          descr +
          "', 'fortran_order':" +
          (fortran ? 'True' : 'False') +
          ", 'shape': (2,),}"
        ).padEnd(69) + '\n',
      ),
      10,
    )
    v.setFloat32(80, 1.25, false)
    v.setFloat32(84, -0.5, false)
    return b
  }
  assert.deepEqual(parseNpy(file('>f4', false)).input.data, [1.25, -0.5])
  assert.throws(() => parseNpy(file('>f4', true)))
  assert.throws(() => parseNpy(file('|O', false)))
  assert.throws(() => parseNpy(file('>f4', false).slice(0, -1)))
})
test('分块不跨最后一维，补齐的零不计入误差', () => {
  const q = quantize([6, 1, 4, 12, 1, 4], { id: 'mxfp4' }, 3)
  assert.deepEqual(
    q.rows.map((p) => p.local),
    [1, 1, 1, 2, 2, 2],
  )
  assert.equal(q.groups, 2)
  assert.equal(q.rows.length, 6)
  assert.deepEqual(
    quantize([1, 2, 3, 4], { id: 'e2m1', granularity: 'channel' }, 2).rows.map((p) => p.group),
    [0, 1, 0, 1],
  )
})
test('两层确定性模型，局部、传播、单层注入和重算后的混合策略有独立参考值', () => {
  const sample = parseSample({ input: [[1.25]], layers: [{ weight: [[1]] }, { weight: [[2]] }] })
  // L1 rounds 1.25 -> 1. L2 reference 2.5, both full chain and L2-only round to 2.
  const config = { ...defaults('e2m1'), protect: [1, 2] }
  const r = run({ sample, config, network: true })
  assert.equal(r.stages[0].local.rmse, 0.25)
  assert.equal(r.stages[0].final.rmse, 0.5)
  assert.equal(r.stages[1].single.rmse, 0.5)
  assert.equal(r.stages[1].chain.rmse, 0.5)
  assert.equal(r.stages[1].mixed.rmse, 0)
  sample.layers![1].weight.data = [1.5]
  const altered = run({ sample, config: { ...config, injection: 2, protect: [1] }, network: true })
  assert.equal(altered.stages[0].single.rmse, 0)
  assert.equal(altered.stages[0].final.rmse, 0.375)
  assert.equal(altered.stages[1].final.rmse, 0.125)
  assert.equal(altered.stages[1].chain.rmse, 0.375)
  assert.equal(altered.stages[1].mixed.rmse, 0.125)
  assert.equal(metrics([0], [0]).relative, null)
  assert.equal(metrics([0], [0]).cosine, null)
})
test('统计导出不含输入或层名称，快照独立复算并拒绝未知版本及非法条件', () => {
  for (const sample of [demo(), parseSample(fixture)]) {
    const config = defaults('nvfp4'),
      network = true
    const result = run({ sample, config, network })
    const out = saveStudy(sample, config, 'sensitivity', result, false)
    assert.ok(!out.includes('Projection') && !JSON.parse(out).sample)
    assert.throws(() => restoreStudy(JSON.parse(out)))
    const snap = JSON.parse(saveStudy(sample, config, 'sensitivity', result, true))
    const restored = restoreStudy(snap)
    assert.deepEqual(run({ ...restored, network }), result)
    assert.throws(() => restoreStudy({ ...snap, version: '999' }))
    assert.throws(() => restoreStudy({ ...snap, config: { ...config, format: 'other' } }))
    assert.throws(() => restoreStudy({ ...snap, config: { ...config, depth: 50 } }))
  }
})
