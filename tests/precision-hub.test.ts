import { strict as assert } from 'node:assert'
import test from 'node:test'
import { formatTab, precisionTabs, scalingLink } from '../src/precision/hub'
import { formats } from '../src/precision'
import { quantize } from '../src/precision/quantize'
import { schemes } from '../src/precision/specs'

test('混合精度首页的实验有各自的直达地址，详情页专有或未知标签回退到目录', () => {
  for (const { id, href } of precisionTabs) {
    const url = new URL(href, 'https://example.org')
    if (id === 'matrix') {
      assert.equal(url.pathname, '/matrix')
      continue
    }
    assert.equal(url.pathname, '/formats')
    assert.equal(formatTab(url.searchParams.get('tab') ?? ''), id)
    assert.equal(url.searchParams.has('lab_data'), false)
  }
  for (const tab of ['encoder', 'hardware', 'constructor', '__proto__', 'invalid'])
    assert.equal(formatTab(tab), 'index')
})

test('从分布进入量化时保持每种基准编码，独立缩放因子转到对应的分块实验', () => {
  for (const { id } of formats) {
    for (const element of schemes[id]?.elements ?? [id]) {
      const { href } = scalingLink(id, element)
      const { pathname, searchParams } = new URL(href, 'https://example.org')
      assert.equal(pathname, '/formats')
      assert.equal(searchParams.get('tab'), 'scaling')
      const recipe = searchParams.get('lab_id')!
      const q = quantize([1.375, 42], { id: recipe, element: searchParams.get('lab_element') ?? undefined })
      if (id === 'e8m0') assert.equal(recipe, 'mxfp8')
      else if (id === 'e6m2') assert.equal(recipe, 'hifloat4')
      else {
        assert.equal(recipe, id)
        assert.equal(q.payload, element)
      }
    }
  }
})

test('MXFP8 编码器示例中更改同块的第二项，首项的位型和还原误差随共享缩放因子变化', () => {
  const run = (peer: number) => {
    const input = [1.375, peer, ...Array(30).fill(0)]
    const { rows, groups } = quantize(input, { id: 'mxfp8', element: 'e4m3fn' })
    assert.equal(groups, 1)
    const { local, code, restored } = rows[0]
    assert.equal(rows[1].local, local)
    return [local, code, restored]
  }
  assert.deepEqual(run(0), [1 / 256, '01111011', 1.375])
  assert.deepEqual(run(42), [1 / 8, '01010011', 1.375])
  assert.deepEqual(run(-42), run(42))
  assert.deepEqual(run(65536), [256, '00000011', 1.5])
})
