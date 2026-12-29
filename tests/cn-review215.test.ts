import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S } from '../src/catalog'
import { releaseTime } from '../src/chronology'

test('海光 8100 的发布与销售记录分开，系列规格不传递到具体板卡', () => {
  const first = D['dcu-1']
  assert.equal(releaseTime(first)?.value, '2021-03')
  assert.equal(first.supply, '2021')
  assert.equal(first.launch, undefined)
  assert.deepEqual(first.evidence?.date, ['v-h-8100-launch'])
  assert.deepEqual(first.evidence?.supply, ['v-ipo', 'v-h-8100-sales'])
  assert(first.support.every((op) => op.level === 'conditional' && op.refs.includes('v-h-8100-launch')))
  assert.equal(first.power, undefined)
  assert.equal(first.bandwidth, 1000)
  assert(first.storage?.some((f) => f.value.includes('1024 GB/s') && f.refs?.includes('v-h-8100-comparison')))
  assert.equal(first.duplexGBs, undefined)
  assert.equal(D.z100.date, undefined)
})

test('910B2 对照同一篇论文的两个版本，910B4 单独记录 MCScan 理论带宽', () => {
  const b2 = D['ascend-910b2']
  assert.equal(b2.memory, 64)
  assert(b2.evidence?.memory?.includes('v-b2') && b2.evidence.memory.includes('v-b2-paper'))
  assert.match(S['v-b2-paper'].url, /2608\.07917v3#page=10$/)
  const b4 = D['ascend-910b4']
  assert.equal(b4.bandwidth, 800)
  assert(b4.evidence?.bandwidth?.includes('v-b4-paper'))
  assert(b4.compute?.some((f) => /20 个 Cube.*40 个 Vector/.test(f.value)))
  assert.equal(D['ascend-910b3'].bandwidth, 1600)
  assert.equal(b2.bandwidth, 1800)
  assert.deepEqual(b2.evidence?.bandwidth, ['v-asc-b-mindvl', 'v-asc-b2-accellm'])
})

test('燧原系统容量只标记整机柜，L600 回片状态不推定实际供货或元素编码', () => {
  for (const [id, model, cards, capacity] of [
    ['yunsui-t20', 'P2010', 32, 1],
    ['yunsui-t21', 'P2000-L', 64, 2],
    ['yunsui-i20', 'P2110', 64, 1],
    ['enflame-s60', 'P3110', 32, 1.5],
  ] as const) {
    const d = D[id]
    assert.equal(d.memory, undefined)
    const series = d.specs?.find((s) => s.label === '系列功耗')
    if (id === 'enflame-s60') {
      assert.equal(series, undefined)
      assert.equal(d.power, 300)
      assert(d.evidence?.power?.includes('v-enflame-register'))
    } else {
      assert.equal(d.power, undefined)
      assert.equal(d.evidence?.power, undefined)
      assert(series && series.value.includes(d.family))
      assert(series.value.includes(id === 'yunsui-i20' ? '150 W' : '300 W'))
      assert.deepEqual(series.refs, ['v-enflame', 'v-enflame-register'])
    }
    const pod = d.specs?.find((s) => s.label === '整机柜配置')
    assert(
      pod?.value.includes(model) && pod.value.includes(cards + ' 张') && pod.value.includes(capacity + ' TB'),
    )
    assert(pod?.refs?.includes('v-enflame-register'))
  }
  const mod = D['enflame-l600']
  assert.equal(mod.power, 700)
  assert(mod.evidence?.power?.includes('v-enflame-register'))
  assert.equal(mod.date, '2025')
  assert.equal(mod.supply, undefined)
  assert(mod.support.every((r) => r.level === 'unknown'))
})
