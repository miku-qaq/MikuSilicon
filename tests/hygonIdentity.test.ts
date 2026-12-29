import assert from 'node:assert/strict'
import test from 'node:test'
import { hygonDevices, hygonSources } from '../src/data/vendors-hygon'

const cards = hygonDevices.filter((d) => !d.generationOverview)
const generations = hygonDevices.filter((d) => d.generationOverview)

test('光合列出的九个海光加速卡型号与深算代际分开，BW1100 的两种容量各有记录', () => {
  assert.deepEqual([...new Set(cards.map((d) => d.name))].sort(), [
    'DCU BW10',
    'DCU BW100',
    'DCU BW1000',
    'DCU BW1100',
    'DCU BW150',
    'DCU K100',
    'DCU K100-AI',
    'DCU Z100',
    'DCU Z100L',
  ])
  assert.equal(cards.length, 10)
  assert.deepEqual(
    cards
      .filter((d) => d.name === 'DCU BW1100')
      .map((d) => d.memory)
      .sort((a, b) => a! - b!),
    [96, 144],
  )
  for (const d of hygonDevices) {
    assert(d.evidence?.family?.includes('v-dcu-line'), d.id)
    assert(d.evidence?.arch?.length, d.id)
  }
  assert.equal(generations.length, 4)
  assert(generations.every((d) => d.name.startsWith('深算')))
  assert(cards.every((d) => d.evidence?.name?.includes('v-dcu-products')))
})

test('代际关联可追溯至研究报告、平台或光合发布说明，型号前缀和驱动分组不能证明代际', () => {
  const mapped: Record<string, [string, string]> = {
    z100: ['dcu-1', 'v-ihep'],
    k100: ['dcu-2', 'v-ihep'],
    bw1000: ['dcu-3', 'v-bw1000'],
    bw1100: ['dcu-3', 'v-das'],
    'bw1100-96': ['dcu-3', 'v-das'],
  }
  for (const d of cards) {
    const linked = generations.find((g) => g.arch === d.arch)
    const attribution = d.specs?.find((f) => f.label === '代际依据')
    assert(attribution, d.id)
    assert.deepEqual(attribution.refs, d.evidence?.arch, d.id)
    if (mapped[d.id]) {
      const [id, source] = mapped[d.id]
      assert.equal(linked?.id, id, d.id)
      assert(attribution.refs?.includes(source), d.id)
      assert(attribution.value.includes(linked!.name), d.id)
      assert(!d.released && !d.date, d.id)
    } else {
      assert.equal(linked, undefined, d.id)
      assert.equal(d.arch, 'dcu-cards', d.id)
      assert(attribution.refs?.includes('v-dcu-guide'), d.id)
    }
  }
})

test('Z100L 区分 2024 采购需求和 2025 论文中有容量的实验配置，不据此确定发布时间', () => {
  const d = cards.find((card) => card.id === 'z100l')!
  assert.equal(d.modelDocumentedBy, '2024-05')
  assert.equal(d.documentedBy, '2025-10-14')
  assert.deepEqual(d.evidence?.documentedBy, ['v-h-zl-atmos'])
  assert(d.evidence?.memory?.includes('v-h-shu'))
  assert(d.evidence?.memory?.includes('v-h-zl-atmos'))
  const article = hygonSources.find((s) => s.id === 'v-h-zl-atmos')!
  assert.equal(article.url, 'https://arxiv.org/pdf/2510.17852v1#page=4')
  assert.equal(d.memory, 32)
  assert.equal(d.released, undefined)
  assert.equal(d.supply, undefined)
})
