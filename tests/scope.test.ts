import assert from 'node:assert/strict'
import test from 'node:test'
import {
  D,
  devices,
  formats,
  overviews,
  products,
  plans,
  canCompare,
  generationOf,
  unique,
  entries,
} from '../src/catalog'
import { scopeOf, isProduct } from '../src/scope'
import { matrixCoverage } from '../src/coverageCounts'
import { buildApi } from '../scripts/api'

test('概览、规划与产品分开计数，仍可从 API、搜索和旧详情链接追溯', () => {
  assert.equal(products.length, 106)
  assert.deepEqual(
    overviews.map((d) => d.id),
    ['dcu-1', 'dcu-2', 'dcu-3', 'dcu-4', 'br2xx'],
  )
  assert.equal(unique([...overviews, ...products, ...plans]).length, devices.length)
  for (const d of overviews) {
    assert(!canCompare(d.id))
    assert(entries.some((x) => x.href === '/hardware/' + d.id && x.kind.endsWith('概览')))
  }
  const files = buildApi()
  const list = JSON.parse(files.get('devices.json')!).items
  assert.deepEqual(
    list.filter(isProduct).map((x: { id: string }) => x.id),
    products.map((d) => d.id),
  )
  for (const row of list) {
    const d = D[row.id]
    assert.equal(row.scope, scopeOf(d))
    assert.equal(row.generationId, generationOf(d)?.id)
  }
})

test('海光分母只含 9 个型号的 10 种配置，代际不明时保留独立资料', () => {
  const cards = products.filter((d) => d.vendor === '海光')
  assert.equal(cards.length, 10)
  assert.equal(unique(cards.map((d) => d.name)).length, 9)
  assert.equal(cards.filter((d) => !generationOf(d)).length, 5)
  const all = formats.map((f) => f.id)
  assert.equal(matrixCoverage([...plans, ...overviews], all).total, 0)
  assert.deepEqual(matrixCoverage(devices, all), matrixCoverage(products, all))
  const c = matrixCoverage(cards, all)
  assert.deepEqual([c.total, c.known, c.formats.filter((x) => x.path > 0).length], [250, 69, 13])
  assert.deepEqual(
    cards
      .filter((d) => generationOf(d)?.id === 'dcu-3')
      .map((d) => d.id)
      .sort(),
    ['bw1000', 'bw1100', 'bw1100-96'],
  )
  assert.equal(generationOf(D['k100-ai']), undefined)
  assert.equal(generationOf(D.k100)?.id, 'dcu-2')
})
