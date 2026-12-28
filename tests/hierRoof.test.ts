import test from 'node:test'
import assert from 'node:assert/strict'
import { estimate, example, loadBundle, point, loadPoints, packPoints } from '../src/hierRoof'

const scope = { device: 'b200', metric: 'fp16.matrix.dense.na.na' }
const bw = { dram: 8000, l2: 20000, l1: 60000 }
const input = example(scope)
const row = input.operators[0]

test('含中文的十二条记录压缩成可复制的 URL，复原后再次检查口径和读写量', () => {
  const bundle = {
    ...input,
    operators: Array.from({ length: 12 }, (_, i) => ({
      ...row,
      name: '演示' + i,
      environment: '稠密矩阵分析示例'.repeat(16),
      timeUs: i + 1,
    })),
  }
  const stored = packPoints(bundle)
  assert.match(stored, /^z1\.[\w-]+$/)
  assert.ok(stored.length < 2048)
  assert.deepEqual(loadPoints(stored, scope), bundle)
  assert.deepEqual(loadPoints(JSON.stringify(bundle), scope), bundle)
  assert.throws(() => loadPoints(stored, { ...scope, device: 'other' }))
  assert.throws(() => loadPoints(packPoints({ ...input, operators: [{ ...row, l2Write: undefined }] }), scope))
  assert.throws(() => loadPoints('z1.????', scope))
})

test('每层按自己的算术强度约束吞吐，GB/s 到 TFLOP/s 按十进制换算', () => {
  assert.deepEqual(estimate(2250, bw, { dram: 100, l2: 30, l1: 12 }), {
    bound: 600,
    limiting: 'L2',
    complete: true,
  })
  assert.equal(estimate(2250, bw, { dram: 100, l2: 30, l1: 0 }).bound, 0)
  assert.equal(estimate(100, bw, { dram: 100, l2: 30, l1: 12 }).limiting, '计算')
  assert.equal(estimate(600, bw, { dram: 100, l2: 30, l1: 10 }).limiting, '计算 / L2 / L1')
  for (const x of [NaN, Infinity, -1]) {
    assert.throws(() => estimate(2250, bw, { dram: 1, l2: x, l1: 12 }))
    assert.throws(() => estimate(2250, { ...bw, dram: x }, { dram: 1, l2: 30, l1: 12 }))
  }
})

test('一个算子共用同一计时，分别代入三层实际读写和', () => {
  const p = point(row, 2250, bw)
  assert.equal(p.throughput, 10)
  assert.equal(p.bound, 400)
  assert.equal(p.limiting, 'L2')
  assert.deepEqual(p.intensities, { dram: 100, l2: 20, l1: 10 })
  assert.deepEqual(p.bytes, { dram: 1e7, l2: 5e7, l1: 1e8 })
  assert.equal(point({ ...row, timeUs: 0.1 }, 2250, bw).throughput, 10000)
})

test('零流量和未采集层可区分，缺失计数产生部分上界', () => {
  const full = point({ ...row, l2Read: 0, l2Write: 0 }, 2250, bw)
  assert.deepEqual([full.complete, full.bound, full.limiting, full.intensities.l2], [true, 600, 'L1', Infinity])
  const partial = point({ ...row, l2Read: null, l2Write: null }, 2250, bw)
  assert.deepEqual(
    [partial.complete, partial.bound, partial.limiting, partial.intensities.l2],
    [false, 600, 'L1', null],
  )
  assert.throws(() => point({ ...row, l2Read: null }, 2250, bw))
  assert.throws(() =>
    point({ ...row, dramRead: 0, dramWrite: 0, l2Read: 0, l2Write: 0, l1Read: 0, l1Write: 0 }, 2250, bw),
  )
})

test('URL 或文件恢复均校验变体、精度、来源、版本、数量和单条上下文', () => {
  const json = JSON.stringify(input)
  assert.deepEqual(loadBundle(json, scope), input)
  assert.throws(() => loadBundle(json, { ...scope, device: 'other' }), /不匹配/)
  assert.throws(() => loadBundle(json, { ...scope, metric: 'sparse' }), /不匹配/)
  for (const bad of [
    { version: 2 },
    { operators: [] },
    { operators: Array(13).fill(row) },
    { operators: [{ ...row, kind: null }] },
    { operators: [{ ...row, device: 'other' }] },
    { operators: [{ ...row, metric: 'sparse' }] },
    { operators: [{ ...row, environment: ' ' }] },
  ])
    assert.throws(() => loadBundle(JSON.stringify({ ...input, ...bad }), scope))
  for (const bad of ['{}', 'null', '[1', ' '.repeat(12001)]) assert.throws(() => loadBundle(bad, scope))
})

test('拒绝非法耗时、计数、带宽与操作数', () => {
  for (const x of [NaN, Infinity, -1, '1', false, null]) {
    assert.throws(() => point({ ...row, timeUs: x }, 2250, bw))
    assert.throws(() => point({ ...row, flops: x }, 2250, bw))
    assert.throws(() => point({ ...row, l1Read: x }, 2250, bw))
  }
  assert.throws(() => point({ ...row, timeUs: 0 }, 2250, bw))
  assert.throws(() => point(row, 0, bw))
  assert.throws(() => point(row, 2250, { ...bw, l2: 0 }))
})
