import { strict as assert } from 'node:assert'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { F } from '../src/catalog'
import { FormatDiagram } from '../src/precision/FormatDiagram'
import { decode, encode } from '../src/precision/codec'
import { quantize } from '../src/precision/quantize'
import { scalars } from '../src/precision/specs'

const render = (id: string) => renderToStaticMarkup(createElement(FormatDiagram, { format: F[id] }))
const diagrams = (html: string) => html.match(/\bclass="[^"]*\bscaleDiagram\b[^"]*"/g)?.length ?? 0
const pad = (size: number, ...data: number[]) => [...data, ...Array<number>(size - data.length).fill(0)]

function checkBlocks(id: string, input: number[], width: number, expected: number[]) {
  const q = quantize(input, { id })
  const html = render(id)
  assert.equal(diagrams(html), 1, id)
  assert.equal(html.includes('张量级缩放因子'), id === 'nvfp4', id)
  const blocks = html.split(/<div\b[^>]*\bclass="[^"]*\bsdBlock\b[^"]*"[^>]*>/).slice(1)
  assert.equal(blocks.length, expected.length, id)
  assert.equal(q.block, width)
  assert.equal(q.groups, blocks.length)
  assert.equal(q.rmse, 0)
  const first = blocks.map((block, i) => {
    assert.match(block, /块级缩放因子/, id)
    assert.equal(block.match(/\bclass="[^"]*\bsdCell\b[^"]*"/g)?.length, width, id)
    const shown = block.match(/<strong\b[^>]*\bclass="[^"]*\bsdValue\b[^"]*"[^>]*>\s*([\d.]+)\s*<\/strong>/)
    assert(shown, id + ' 第 ' + (i + 1) + ' 块缺少还原值')
    const row = q.rows[i * width]
    assert.equal(Number(shown[1]), expected[i])
    assert.equal(decode(scalars[q.payload], row.code) * row.scale, expected[i])
    assert.equal(row.restored, expected[i])
    return row
  })
  return { q, html, first }
}

for (const [id, payload, peak, bits] of [
  ['mxfp8', 'e4m3fn', 512, '00111100'],
  ['mxfp6', 'e3m2', 32, '001110'],
  ['mxfp4', 'e2m1', 8, '0011'],
  ['mxint8', 'int8', 3, '01100000'],
] as const) {
  test(id + ' 两个 32 项块的首项码字相同，E8M0 缩放因子分别为 2 和 4', () => {
    const input = [...pad(32, 3, peak), ...pad(32, 6, 2 * peak)]
    const { q, first } = checkBlocks(id, input, 32, [3, 6])
    assert.equal(q.payload, payload)
    assert.equal(q.global, 1)
    assert.deepEqual(
      first.map((r) => r.local),
      [2, 4],
    )
    assert.deepEqual(
      first.map((r) => encode(scalars.e8m0, r.local)),
      ['10000000', '10000001'],
    )
    for (const row of first) {
      assert.equal(row.code, bits)
      assert.equal(row.element, id === 'mxint8' ? 96 : 1.5)
      assert.equal(row.scale, id === 'mxint8' ? row.local / 64 : row.local)
    }
  })
}

test('NVFP4 两个 16 项块共用 FP32 张量级缩放因子，分别读取 E4M3FN 块级缩放因子', () => {
  const input = [...pad(16, 3, 12), ...pad(16, 336, 1344)]
  const { q, first } = checkBlocks('nvfp4', input, 16, [3, 336])
  assert.equal(q.payload, 'e2m1')
  assert.equal(q.global, 0.5)
  assert.deepEqual(
    first.map((r) => r.local),
    [4, 448],
  )
  assert.deepEqual(
    first.map((r) => encode(scalars.e4m3fn, r.local)),
    ['01001000', '01111110'],
  )
  for (const row of first) {
    assert.equal(row.code, '0011')
    assert.equal(row.scale, row.local * q.global)
  }
})

test('HiFloat4 每 64 项共享 E6M2，每 8 项共享 a，每 4 项共享 b', () => {
  const input = pad(64, 12, 14, 0, 0, 6, 0, 0, 0, 6, 0, 0, 0, 3, 0, 0, 0)
  const { q, html } = checkBlocks('hifloat4', input, 64, [12])
  assert.equal(q.payload, 'e1m2')
  assert.equal(encode(scalars.e6m2, q.rows[0].local), '11000100')
  const micro = Array.from(
    html.matchAll(/<span\b[^>]*\bclass="[^"]*\bsdMicro\b[^"]*"[^>]*>\s*([01])\s*<\/span>/g),
    (m) => Number(m[1]),
  )
  assert.deepEqual(micro.slice(0, 8), pad(8, 1))
  assert.deepEqual(micro.slice(8), pad(16, 1, 0, 1))
  q.rows.forEach((row, i) => {
    const a = micro[Math.floor(i / 8)]
    const b = micro[8 + Math.floor(i / 4)]
    assert.equal(row.local, 2)
    assert.equal(row.micro8, a)
    assert.equal(row.micro4, b)
    assert.equal(row.scale, 2 * 2 ** (a + b))
    if (i < 16 && i % 4 === 0) assert.equal(row.code, '0110')
  })
})

test('标量位图不带分块示意，包括无符号缩放因子和 TF32', () => {
  for (const id of Object.keys(scalars)) assert.equal(diagrams(render(id)), 0, id)
})
