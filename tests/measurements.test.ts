import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D } from '../src/catalog'
import { gemmStats, measured, reportLink, workloads } from '../src/measurements'
import ml from '../benchmarks/mlperf.json'
import metal from '../benchmarks/metal.json'

test('同一推理工作负载和场景的吞吐量同单位，绑定具体设备及上游路径', () => {
  assert.deepEqual(new Set(ml.rows.map((r) => r.device)), new Set(measured))
  assert.deepEqual(new Set(ml.rows.map((r) => r.model)), new Set(Object.keys(workloads)))
  for (const model of Object.keys(workloads))
    for (const scenario of ['Offline', 'Server']) {
      const group = ml.rows.filter((r) => r.model === model && r.scenario === scenario)
      assert.equal(new Set(group.map((r) => r.unit)).size, 1)
      for (const r of group) {
        assert.ok(D[r.device] && r.accelerator && r.precision && r.platform && r.software)
        assert.match(r.id, /^5\.0-[0-9]+$/)
        assert.equal(r.location.split('/')[3], r.platform)
        assert.ok(
          reportLink(ml.commit, r.location).endsWith(r.location.split('/').map(encodeURIComponent).join('/')),
        )
        assert.ok(r.code.includes(ml.commit))
      }
    }
})
test('实测 GEMM 样本按 GPU 时间换算，分位数不改变原始采样顺序', () => {
  const t = Array.from({ length: 21 }, (_, i) => 21 - i)
  assert.deepEqual(gemmStats({ n: 1000, samplesMs: t }), { median: 11, p10: 3, p90: 19, rate: 2 / 11 })
  assert.equal(t[0], 21)
  for (const x of [[], [0], [-1], [NaN], [Infinity]]) assert.throws(() => gemmStats({ n: 128, samplesMs: x }))
  assert.deepEqual(
    metal.rows.map((r) => r.n),
    [256, 512, 1024, 2048, 4096],
  )
  for (const r of metal.rows) {
    assert.equal(r.samplesMs.length, 21)
    const s = gemmStats(r)
    assert.ok(s.p10 <= s.median && s.median <= s.p90 && s.rate > 0 && r.maxAbsError16 < 0.01)
  }
})
