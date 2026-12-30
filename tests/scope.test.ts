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
  assert.equal(products.length, 116)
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
    assert.equal(row.generationBasis, d.generationBasis)
  }
})

test('海光分母只含 15 个型号的 18 种配置，推定关系单列', () => {
  const cards = products.filter((d) => d.vendor === '海光')
  assert.equal(cards.length, 18)
  assert.equal(unique(cards.map((d) => d.name)).length, 15)
  assert.equal(cards.filter((d) => !generationOf(d)).length, 0)
  const all = formats.map((f) => f.id)
  assert.equal(matrixCoverage([...plans, ...overviews], all).total, 0)
  assert.deepEqual(matrixCoverage(devices, all), matrixCoverage(products, all))
  const c = matrixCoverage(cards, all)
  assert.deepEqual([c.total, c.known, c.formats.filter((x) => x.path > 0).length], [450, 122, 14])
  assert.deepEqual(
    cards
      .filter((d) => generationOf(d)?.id === 'dcu-3')
      .map((d) => d.id)
      .sort(),
    ['bw10', 'bw100', 'bw1000', 'bw1100', 'bw1100-96', 'bw1102', 'bw150'],
  )
  assert.equal(generationOf(D['k100-ai'])?.id, 'dcu-2')
  assert.deepEqual(
    cards.filter((d) => d.generationBasis === 'inferred').map((d) => d.id),
    ['bw10', 'z100sm', 'k500sm-ai', 'bw1102'],
  )
  assert.equal(generationOf(D.k100)?.id, 'dcu-2')
})
