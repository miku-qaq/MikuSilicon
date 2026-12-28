import { strict as assert } from 'node:assert'
import test from 'node:test'
import { plan, example, fabric } from '../src/parallel'
test('四卡 7B 与 ZeRO 分片按参数字节可手算，TP/CP 和 PP 的激活与状态分别变化', () => {
  const p = plan(example)
  assert.equal(p.n, 4)
  assert.equal(p.grad, 16)
  assert.equal(
    p.states.reduce((x, y) => x + y),
    28e9,
  )
  assert.equal(p.activation, 2048 * 4096 * 32 * 34)
  assert.equal(plan({ ...example, attention: 'full' }).activation, 2048 * 4096 * 32 * 2)
  assert.equal(plan({ ...example, attention: 'classic' }).activation, p.activation + 2048 ** 2 * 5 * 32 * 32)
  const q = plan({ ...example, cp: 2, pp: 2, tp: 2 })
  assert.equal(q.activation, p.activation / 4)
  assert.equal(q.live, 2)
  assert.equal(q.n, 32)
  assert(q.transfers.some((t) => t.cross))
  assert.equal(plan({ ...example, zero: 0 }).sent, 7e9 * 2 * 1.5)
})
test('专家组在 DP 组内，副本数随 EP 改变，不重复计数', () => {
  const moe = { ...example, experts: 8, ep: 4, topK: 2, expertPercent: 80 }
  const p = plan(moe)
  assert.equal(p.n, 4)
  assert.equal(p.states[0], 3.5e9)
  assert.equal(plan({ ...moe, zero: 0 }).states[0], 5.6e9)
  assert(p.transfers.some((t) => t.name.startsWith('EP')))
  for (const delta of [
    { ep: 3 },
    { tp: 3 },
    { cp: 3 },
    { topK: 9 },
    { busy: 100 },
    { overlap: 150 },
    { batch: 3 },
    { local: 5 },
  ])
    assert.throws(() => plan({ ...moe, ...delta }))
})
test('网卡竞争、拥塞与重叠受计算窗口约束，传输单位 GB/s', () => {
  const r = fabric(0, 1e9, 0, 1, { ...example, remote: 20, links: 2, busy: 50, compute: 50, overlap: 100 }, 4)
  assert.equal(r.effective, 5)
  assert.equal(r.time, 200.01)
  assert.equal(r.hidden, 50)
  assert(Math.abs(r.step - 200.01) < 1e-9)
})
test('每层每微批四次 TP All-Reduce，每次两阶段', () => {
  const p = plan({ ...example, tp: 2 })
  const t = p.transfers.find((t) => t.name.startsWith('TP'))!
  assert.equal(t.rounds, 32 * 16 * 4 * 2)
  assert.equal(t.bytes, 2048 * 4096 * 2 * 32 * 16 * 4)
})
test('单卡无通信时仍验证重叠、计算时间和链路，禁用非法快照', () => {
  const one = { ...example, local: 1, dp: 1, compute: 8 }
  assert.equal(plan(one).step, 8)
  for (const patch of [
    { compute: NaN },
    { compute: -1 },
    { busy: 100 },
    { overlap: 101 },
    { remote: 0 },
    { links: 1.5 },
  ])
    assert.throws(() => plan({ ...one, ...patch }), RangeError)
  assert.throws(() => fabric(0, 0, 0, 0, one, 1.5), RangeError)
})
test('四卡 A6000 示例的逐项总字节与时间', () => {
  const p = plan(example)
  assert.equal(p.total, 39274289152)
  assert.equal(p.sent, 346500000000)
  assert.equal(p.comm, 14437.896)
})
test('同一手算模型下 TP、CP、EP 的分组与流量独立', () => {
  const p = plan({ ...example, tp: 2, cp: 2, ep: 2, experts: 8, topK: 2, expertPercent: 80 })
  const transfer = (prefix: string) => p.transfers.find((t) => t.name.startsWith(prefix))!
  assert.equal(p.n, 16)
  // 8 MiB per local microbatch, 32 layers × 16 microbatches.
  assert.equal(transfer('TP').bytes, 16 * 2 ** 30)
  assert.equal(transfer('CP · K/V').bytes, 12 * 2 ** 30)
  assert.equal(transfer('CP · 副本').bytes, 4.2e9)
  assert.equal(transfer('EP').bytes, 8 * 2 ** 30)
  assert.equal(transfer('CP · K/V').cross, false)
  assert.equal(transfer('EP').cross, true)
})
