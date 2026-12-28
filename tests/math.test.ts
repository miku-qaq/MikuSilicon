import test from 'node:test'
import assert from 'node:assert/strict'
import { communication, memory, packed, roofline } from '../src/math'
test('峰值 TFLOP/s，带宽 GB/s，强度 FLOP/B', () => {
  assert.deepEqual(roofline(2250, 8000, 100), { ridge: 281.25, bound: 800, regime: '访存受限' })
  assert.equal(roofline(2250, 8000, 300).bound, 2250)
  assert.equal(roofline(1, 1000, 0).bound, 0)
  assert.throws(() => roofline(1, 0, 0))
})
test('2 × 17 NVFP4，按行 4 块，列方向 17 块，FP32 二级缩放', () => {
  const f = { bits: 4, block: 16, scaleBits: 8, globalBits: 32 }
  assert.deepEqual(packed([2, 17], f), {
    n: 34,
    blocks: 4,
    rows: 2,
    rowBytes: 16,
    data: 17,
    padding: 15,
    scales: 4,
    global: 4,
    total: 40,
    effective: 320 / 34,
  })
  assert.equal(packed([2, 17], f, 0).total, 157)
  assert.equal(packed([2, 17], f, 1, 32).total, 72)
  assert.equal(packed([1, 32], { bits: 4, block: 32, scaleBits: 8 }).effective, 4.25)
  assert.equal(packed([3, 3], { bits: 4 }).total, 6)
  assert.throws(() => packed([2, 0], f))
})
test('ZeRO + Transformer 层激活、缺项', () => {
  const c = {
    params: 1000,
    weights: { bits: 16 },
    gradBits: 16,
    master: true,
    optimizer: 8,
    dp: 4,
    zero: 0,
    micro: 1,
    seq: 4,
    hidden: 8,
    layers: 2,
    heads: 2,
    recompute: 'none' as const,
  }
  assert.equal(memory(c).activation, 2496)
  assert.deepEqual(
    [0, 1, 2, 3].map((zero) => memory({ ...c, zero }).subtotal),
    [16000, 7000, 5500, 4000],
  )
  assert.equal(memory({ ...c, recompute: 'full' }).activation, 128)
  assert.equal(memory({ ...c, hidden: 0 }).activation, null)
})
test('4 卡环，递归算法，跨机与等分', () => {
  const c = {
    op: 'All-Reduce' as const,
    n: 4,
    bytes: 4000,
    bw: 1,
    latency: 1,
    local: 4,
    remoteBW: 0.5,
    remoteLatency: 2,
    algo: 'ring' as const,
  }
  const r = communication(c)
  assert.equal(r.time, 0.012)
  assert.equal(r.sent, 6000)
  assert.equal(communication({ ...c, op: 'All-Gather' }).input, 1000)
  assert.equal(communication({ ...c, op: 'Reduce-Scatter' }).output, 1000)
  assert.equal(communication({ ...c, op: 'All-to-All', local: 2 }).inter, 2000)
  assert.equal(communication({ ...c, algo: 'recursive', local: 2 }).rounds, 4)
  assert.equal(communication({ ...c, bytes: 4001 }).padding, 3)
  assert.throws(() => communication({ ...c, n: 3, local: 3, algo: 'recursive' }))
})
