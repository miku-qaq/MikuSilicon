import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, F, entries, matches, search, supports, devices, unit, variants } from '../src/catalog'

test('精确型号、别名、搜索规范化、格式与同名变体', () => {
  assert.equal(search('B-200')[0].href, '/hardware/b200')
  assert.equal(search('Ascend 950PR')[0].href, '/hardware/ascend-950pr')
  assert.equal(search('NVFP4')[0].href, '/formats/nvfp4')
  assert(search('RTX PRO 5000').some((e) => e.desc.includes('72 GB')))
  assert(variants(D['rtx-pro-5000']).length >= 2)
  assert.equal(search('nonexistent123###superxx').length, 0)
  assert.equal(new Set(entries.map((e) => e.href)).size, entries.length)
})
test('负面、未知与软件模拟不可提升为原生矩阵', () => {
  const ids = ['nvfp4', 'mxfp4', 'mxfp8']
  assert(matches(D.b200, ids, true, 'matrix'))
  assert(matches(D['ascend-950pr'], ids, false, 'matrix'))
  assert(!matches(D['ascend-950pr'], ids, true, 'matrix'))
  for (const d of devices)
    for (const f of Object.keys(F)) {
      const rows = supports(d, f)
      assert.equal(
        matches(d, [f], true, 'matrix'),
        rows.some((x) => x.level === 'matrix'),
      )
      assert.equal(
        matches(d, [f], true, ''),
        rows.some((x) => !['unknown', 'no'].includes(x.level)),
      )
    }
})
test('整数与浮点单位分离，原生 NVFP4 指令按变体区分', () => {
  assert.equal(unit({ format: 'mxint8', value: 1, matrix: true }), 'TOPS')
  assert.equal(unit({ format: 'fp4', value: 1, matrix: true }), 'TFLOP/s')
  assert.match(supports(D.b200, 'nvfp4')[0].instruction!, /tcgen05/)
  assert.match(supports(D['rtx-pro-5000'], 'nvfp4')[0].instruction!, /mma.sync/)
  assert.equal(F.nvfp4.element, F.mxfp4.element)
  assert.notEqual(F.nvfp4.block, F.mxfp4.block)
})
