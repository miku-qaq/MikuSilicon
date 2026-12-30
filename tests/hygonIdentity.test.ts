import assert from 'node:assert/strict'
import test from 'node:test'
import { hygonDevices, hygonSources } from '../src/data/vendors-hygon'

const cards = hygonDevices.filter((d) => !d.generationOverview)
const generations = hygonDevices.filter((d) => d.generationOverview)

test('十五个海光设备型号与深算代际分开，BW1100 的两种容量各有记录', () => {
  assert.deepEqual([...new Set(cards.map((d) => d.name))].sort(), [
    'DCU BW10',
    'DCU BW100',
    'DCU BW1000',
    'DCU BW1100',
    'DCU BW1102',
    'DCU BW150',
    'DCU K100',
    'DCU K100-AI',
    'DCU K500SM_AI',
    'DCU S1000',
    'DCU S2000',
    'DCU S4000',
    'DCU Z100',
    'DCU Z100L',
    'DCU Z100SM',
  ])
  assert.equal(cards.length, 18)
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
  const independent: Record<string, string> = {
    z100sm: 'v-h-z100sm-paper',
    'k500sm-ai': 'v-h-k500sm-run',
    bw1102: 'v-h-bw1102-bench',
  }
  assert(
    cards.every((d) =>
      d.evidence?.name?.includes(
        independent[d.id] ?? (d.arch === 'dcu-gen4' ? 'v-h-dc4-models' : 'v-dcu-products'),
      ),
    ),
  )
})

test('代际关联可追溯至研究报告、平台或光合发布说明，型号前缀和驱动分组不能证明代际', () => {
  const mapped: Record<string, [string, string]> = {
    z100sm: ['dcu-1', 'v-h-z100sm-env'],
    'k500sm-ai': ['dcu-2', 'v-h-k500sm-run'],
    bw1102: ['dcu-3', 'v-h-flash-938'],
    z100: ['dcu-1', 'v-ihep'],
    z100l: ['dcu-1', 'v-h-zl-host'],
    'z100l-16': ['dcu-1', 'v-h-zl-nodes'],
    'k100-64': ['dcu-2', 'v-h-k100-huaxi'],
    'k100-ai': ['dcu-2', 'v-h-kai-awe'],
    bw10: ['dcu-3', 'v-h-bw-series'],
    bw100: ['dcu-3', 'v-h-bw-fly'],
    bw150: ['dcu-3', 'v-h-bw150-via'],
    'hygon-s1000': ['dcu-4', 'v-h-dc4-models'],
    'hygon-s2000': ['dcu-4', 'v-h-dc4-models'],
    'hygon-s4000': ['dcu-4', 'v-h-dc4-models'],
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
    assert(mapped[d.id], d.id)
    const [id, source] = mapped[d.id]
    assert.equal(linked?.id, id, d.id)
    assert(attribution.refs?.includes(source), d.id)
    assert(attribution.value.includes(linked!.name), d.id)
    assert(!d.released, d.id)
    assert.equal(d.date, d.arch === 'dcu-gen4' ? '2026-12-15' : undefined)
  }
})

test('Z100L 区分 2023 训练配置、采购需求和 2025 论文中的配置，不据此确定发布时间', () => {
  const d = cards.find((card) => card.id === 'z100l')!
  assert(d.support.some((s) => s.operation === '模型微调' && s.refs.includes('v-h-zl-glm-half')))
  assert.equal(d.documentedBy, '2023-06-07')
  assert.deepEqual(d.evidence?.documentedBy, ['v-h-zl-glm'])
  assert(d.evidence?.memory?.includes('v-h-shu'))
  assert(d.evidence?.memory?.includes('v-h-zl-atmos'))
  const article = hygonSources.find((s) => s.id === 'v-h-zl-atmos')!
  assert.equal(article.url, 'https://arxiv.org/pdf/2510.17852v1#page=4')
  assert.equal(d.memory, 32)
  assert.equal(d.released, undefined)
  assert.equal(d.supply, undefined)
})

test('两款 K100 与 K100-AI 分开标注容量、目标和条件精度', () => {
  const [small, large, ai] = ['k100', 'k100-64', 'k100-ai'].map((id) => cards.find((d) => d.id === id)!)
  assert.deepEqual([small.memory, large.memory, ai.memory], [32, 64, 64])
  assert.deepEqual(
    [small, large, ai].map((d) => d.compute?.find((f) => f.label === '编译目标')?.value.split(' ')[0]),
    ['gfx926', 'gfx926', 'gfx928'],
  )
  assert(
    large.support.some(
      (s) => s.format === 'fp16' && s.level === 'conditional' && s.refs.includes('v-h-k100-64-cluster'),
    ),
  )
  assert(!large.support.some((s) => s.level === 'matrix' && s.format !== 'fp32'))
  assert.equal(large.power, undefined)
  assert.equal(large.bandwidth, undefined)
})
test('海光 S4000 保留设计值，另外两款和摩尔线程同名产品分别建档', () => {
  const s = cards.find((d) => d.id === 'hygon-s4000')!
  assert.equal(s.name, 'DCU S4000')
  assert.deepEqual([s.memory, s.bandwidth, s.power], [288, 7200, 3000])
  assert.deepEqual(s.support.map((x) => x.format).sort(), ['fp16', 'fp32', 'mxfp4', 'nvfp4'])
  assert(s.support.every((x) => x.level === 'conditional' && x.refs.includes('v-h-s4000-spec')))
  assert.deepEqual(
    s.peaks.map((x) => [x.format, x.value]),
    [
      ['fp32', 98],
      ['fp16', 1600],
      ['fp8', 3150],
      ['fp6', 3150],
    ],
  )
  for (const id of ['hygon-s1000', 'hygon-s2000']) {
    const d = cards.find((x) => x.id === id)!
    assert(!d.memory && !d.peaks.length && !d.support.length)
  }
})
test('BW10 只有代际推定，不能从固件分组继承指令、显存或编译目标', () => {
  const d = cards.find((x) => x.id === 'bw10')!
  assert(d.evidence?.arch?.includes('v-h-bw-hyqual'))
  assert(d.evidence?.arch?.includes('v-h-bw-series'))
  assert.equal(d.generationBasis, 'inferred')
  assert(!d.memory && !d.support.length && !d.compute?.some((f) => f.label === '编译目标'))
})
