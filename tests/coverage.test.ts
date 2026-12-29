import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, devices, products, formats, matches, supports } from '../src/catalog'
import { evidenceState, matrixCoverage } from '../src/coverageCounts'
import { matrixRows } from '../src/matrixRows'
import type { Support } from '../src/model'

test('同一格式只算一次，局部否定不能覆盖另一条有效路径，线索与空白分开', () => {
  const entry = (level: Support['level']): Support => ({ format: 'fp16', level, detail: '测试', refs: ['a'] })
  const no = entry('no'),
    partial = entry('unknown')
  assert.equal(evidenceState([]), 'missing')
  assert.equal(evidenceState([partial]), 'partial')
  assert.equal(evidenceState([partial, no]), 'excluded')
  for (const level of ['matrix', 'native', 'store', 'emulate', 'convert', 'conditional'] as const)
    assert.equal(evidenceState([no, entry(level), partial]), 'path')
})

test('筛选指令与选列决定核实范围，合并同型号不减少分母', () => {
  const variants = devices.filter((d) => d.name === 'V100')
  assert.equal(matrixRows(variants).length, 1)
  const summary = matrixCoverage(variants, ['fp16', 'e4m3fn'])
  assert.equal(summary.total, 8)
  assert.deepEqual(summary.totals, { path: 4, excluded: 4, partial: 0, missing: 0 })
  const instruction = supports(variants[0], 'fp16').find((s) => s.level === 'matrix')!.instruction!
  assert(instruction)
  assert.deepEqual(matrixCoverage(variants, ['fp16', 'e4m3fn'], instruction).totals, {
    path: 4,
    excluded: 0,
    partial: 0,
    missing: 4,
  })
  assert.equal(matrixCoverage([], ['fp16']).known, 0)
})
test('目录核实统计与每个变体的完整记录和列合计一致', () => {
  const summary = matrixCoverage(
    devices,
    formats.map((f) => f.id),
  )
  assert.equal(
    summary.known,
    products.reduce(
      (n, d) => n + new Set(d.support.filter((s) => s.level !== 'unknown').map((s) => s.format)).size,
      0,
    ),
  )
  for (const row of summary.formats)
    assert.equal(row.path + row.excluded + row.partial + row.missing, products.length)
  assert.equal(summary.total, summary.known + summary.totals.partial + summary.totals.missing)
  for (const d of devices)
    for (const s of d.support) {
      if (s.level === 'no') assert(s.operation, d.id + ' ' + s.format)
      if (s.level !== 'unknown') assert(s.refs.length > 0)
    }
})
test('S5000 按前向输入、乘法和缩放因子区分路径，不将打包权重或其他 GPU 的 AWQ 提升为原生计算', () => {
  const d = D['mtt-s5000']
  assert(matches(d, ['fp16', 'bf16', 'e4m3fn', 'e5m2', 'e2m1', 'tf32', 'fp32'], true, 'conditional'))
  assert(!matches(d, ['e4m3fn', 'e5m2', 'e2m1', 'tf32'], false, 'matrix'))
  assert.match(supports(d, 'e5m2')[0].scale!, /num|KV/)
  assert.match(supports(d, 'tf32')[0].software!, /JIT/)
  assert(matches(d, ['e8m0'], true, 'convert'))
  assert(!matches(D['mtt-s4000'], ['e5m2', 'e8m0'], false, ''))
  assert(!matches(D['enflame-s60'], ['int4'], false, ''))
})
