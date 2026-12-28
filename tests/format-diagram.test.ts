import { strict as assert } from 'node:assert'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { formats, F } from '../src/catalog'
import { bitLayouts, encodingRows, FormatDiagram } from '../src/precision/FormatDiagram'
import { decode } from '../src/precision/codec'
import { scalars, schemes } from '../src/precision/specs'
import { fieldColor } from '../src/precision/fieldColor'

const widths = (id: string) => bitLayouts(id).map((l) => l.parts.map((p) => p.width))

test('格式图逐位覆盖已收录编码，标量不包含外部缩放因子，文章保留出处', () => {
  for (const f of formats) {
    const rows = bitLayouts(f.id)
    assert.deepEqual(
      rows.map((r) => r.element),
      schemes[f.id]?.elements ?? [f.id],
    )
    const html = renderToStaticMarkup(createElement(FormatDiagram, { format: f }))
    const scaleCount = f.id === 'nvfp4' ? 2 : schemes[f.id] ? 1 : 0
    assert.equal(html.match(/<figure /g)?.length, rows.length + scaleCount)
    for (const row of rows) {
      assert(row.parts.every((p) => p.width > 0))
      assert.equal(
        row.parts.reduce((n, p) => n + p.width, 0),
        scalars[row.element].width,
      )
      if (f.id !== 'tf32') assert.equal(row.width, f.bits)
    }
    const { widthFact, facts } = encodingRows(f)
    assert.deepEqual(widthFact ? [widthFact, ...facts] : facts, f.encoding)
    assert(facts.length > 0)
  }
  assert.deepEqual(widths('fp64'), [[1, 11, 52]])
  assert.deepEqual(widths('bf16'), [[1, 8, 7]])
  assert.deepEqual(widths('int8'), [[8]])
  assert.deepEqual(widths('e8m0'), [[8]])
  assert.deepEqual(widths('e6m2'), [[6, 2]])
  assert.deepEqual(widths('tf32'), [[1, 8, 10]])
  assert.match(bitLayouts('tf32')[0].title, /19 位逻辑字段.*32 位存储/)
  assert(encodingRows(F.fp64).widthFact)
  assert.deepEqual(widths('mxfp8'), [
    [1, 4, 3],
    [1, 5, 2],
  ])
  assert.deepEqual(widths('mxfp6'), [
    [1, 3, 2],
    [1, 2, 3],
  ])
  assert.deepEqual(widths('nvfp4'), [[1, 2, 1]])
  assert.deepEqual(widths('hifloat4'), [[1, 1, 2]])
  assert.deepEqual(bitLayouts('missing'), [])
})
test('HiFloat8 标注真实变长示例，指数和尾数字段颜色不随前缀变化', () => {
  const [hi] = bitLayouts('hifloat8')
  assert.deepEqual(widths('hifloat8'), [[1, 2, 2, 3]])
  assert.equal(decode(scalars.hifloat8, hi.title.slice(-8)), 5)
  assert.equal(new Set(hi.parts.map((p) => p.index)).size, 4)
  assert.equal(hi.parts[2].index, fieldColor('指数'))
  assert.equal(hi.parts[3].index, fieldColor('尾数'))
  assert.equal(bitLayouts('e8m0')[0].parts[0].index, fieldColor('指数'))
})
