import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Cap } from '../src/Capability'
import { D, S, matches, supports } from '../src/catalog'
import { releaseTime } from '../src/chronology'
import { evidenceState } from '../src/coverageCounts'

const fp8 = ['e4m3fn', 'e5m2', 'hifloat8', 'mxfp8']
const fp4Elements = ['e2m1', 'e1m2']
const columns = ['fp16', 'bf16', ...fp8, ...fp4Elements, 'mxfp4']
type Profile = { matrix: string[]; scaledOnly: string[] }
const onlyFp16: Profile = { matrix: ['fp16'], scaledOnly: [] }
const hasBf16: Profile = { matrix: ['fp16', 'bf16'], scaledOnly: [] }
const series950: Profile = { matrix: ['fp16', 'bf16', ...fp8, 'mxfp4'], scaledOnly: fp4Elements }
const devices = [
  ['ascend-310p', onlyFp16, 24, 'documentedBy', '2022'],
  ['ascend-310b-4g-8t', hasBf16, 4, 'documentedBy', '2024'],
  ['ascend-310b-4g-20t', hasBf16, 4, 'documentedBy', '2024'],
  ['ascend-310b-8g-20t', hasBf16, 8, 'documentedBy', '2024'],
  ['ascend-310b-12g-20t', hasBf16, 12, 'documentedBy', '2024'],
  ['ascend-910', onlyFp16, 32, 'date', '2018'],
  ['ascend-910b1', hasBf16, 64, 'documentedBy', '2025'],
  ['ascend-910b2', hasBf16, 64, 'documentedBy', '2024'],
  ['ascend-910b3', hasBf16, 64, 'documentedBy', '2026'],
  ['ascend-910b4', hasBf16, 32, 'documentedBy', '2026'],
  ['ascend-910c', hasBf16, 128, 'documentedBy', '2025'],
  ['ascend-950pr', series950, 128, 'date', '2025', 112],
  ['ascend-950dt', series950, 144, 'date', '2025', 96],
  ['atlas-350', series950, 112, 'date', '2026'],
] as const

test('昇腾九列精度矩阵的显示、筛选与证据状态一致', () => {
  for (const [key, profile] of devices) {
    const d = D[key]
    for (const id of columns) {
      const cell = key + ' / ' + id
      const matrix = profile.matrix.includes(id)
      const level = matrix ? 'matrix' : profile.scaledOnly.includes(id) ? 'conditional' : 'no'
      const rows = supports(d, id)
      assert.equal(rows[0]?.level, level, cell)
      assert.equal(evidenceState(rows), level === 'no' ? 'excluded' : 'path', cell)
      assert.equal(matches(d, [id], true, ''), level !== 'no', cell)
      assert.equal(matches(d, [id], true, 'matrix'), matrix, cell)
      const html = renderToStaticMarkup(createElement(Cap, { d, id }))
      assert(html.includes('class="cap ' + level + '"'), cell)
      if ((profile === onlyFp16 || key.startsWith('ascend-310b')) && !matrix)
        assert(html.includes('>Mmad ×<'), cell)
      if (profile.scaledOnly.includes(id)) assert(html.includes('>需缩放 +' + (rows.length - 1) + '<'), cell)
    }
  }
})

test('310P 使用 Atlas 推理系列 AI Core 表，不能套用 200I A2 的 BF16 或 910B 的算子限制', () => {
  const d = D['ascend-310p']
  assert(matches(d, ['int4', 'fp16'], true, 'matrix'))
  assert(!d.support.some((row) => row.refs.includes('v-cann-soc')))
  for (const id of columns.slice(1)) {
    const [row] = supports(d, id)
    assert(row.refs.includes('v-atlas') && row.refs.includes('v-mmad'))
    assert.match(row.detail, /表 5/)
  }
})

test('初代 910 的排除项限定在有文档依据的 Mmad 矩阵乘', () => {
  const d = D['ascend-910']
  assert(d.specs?.some((s) => s.value.includes('2019-08-23') && s.refs?.includes('v-asc-910-release')))
  assert.equal(d.launch, undefined)
  assert.equal(d.memoryType, 'HBM2')
  assert.equal(d.bandwidth, 1200)
  assert(d.evidence?.memory?.includes('v-asc-910-accml'))
  assert.equal(supports(d, 'fp16')[0].instruction, 'Mmad')
  assert.equal(supports(d, 'int8')[0].output, 'INT32')
  for (const id of columns.filter((f) => f !== 'fp16')) {
    const row = supports(d, id).find((s) => s.level === 'no' && s.instruction === 'Mmad')
    assert(row, id)
    assert.match(row.operation ?? '', /矩阵/, id)
    assert(
      row.software && ['v-mmad', 'v-atlas', 'v-asc-910-accml'].every((ref) => row.refs.includes(ref)),
      id,
    )
  }
})

test('昇腾 950 的 FP4 元素带缩放路径和无缩放限制分别可查', () => {
  for (const [key, profile] of devices) {
    if (profile === series950) {
      const factors = supports(D[key], 'e8m0')
      assert(factors.some((s) => s.instruction?.includes('Mmad') && s.input?.includes('fp8_e8m0_t')))
      assert(factors.some((s) => s.instruction === 'aclnnWeightQuantBatchMatmulV2'))
      assert(!matches(D[key], ['e8m0'], true, 'matrix'))
    }
    for (const id of profile.scaledOnly) {
      const d = D[key]
      const rows = supports(d, id)
      const scaled = rows.find((s) => s.level === 'conditional')
      const unscaled = rows.find((s) => s.level === 'no' && s.instruction === 'Mmad')
      assert(scaled?.scale?.includes('E8M0') && scaled.refs.includes('v-mmad'))
      assert(unscaled?.operation?.includes('无缩放') && unscaled.refs.includes('v-mmad'))
      assert(matches(d, [id], true, 'conditional') && matches(d, [id], true, 'no'))
    }
  }
})

test('910B 分后缀记录计算单元和带宽，资料冲突的 FP16 数字不纳入峰值对比', () => {
  for (const [index, bandwidth] of [1800, 1800, 1600, 800].entries()) {
    const d = D['ascend-910b' + (index + 1)]
    assert.equal(d.bandwidth, bandwidth)
    assert(d.evidence?.bandwidth?.every((ref) => S[ref]))
    const pattern = index < 2 ? /24 个 Cube.*48 个 Vector/ : /20 个 Cube.*40 个 Vector/
    assert(d.compute?.some((s) => pattern.test(s.value) && s.refs?.length))
    assert(d.specs?.some((s) => s.refs?.includes('v-asc-b-project')))
    assert(!d.evidence?.documentedBy?.includes('v-asc-b-project'))
  }
  const b2 = D['ascend-910b2']
  assert(b2.compute?.some((s) => /376.*400/.test(s.value) && s.refs?.length === 2))
  assert(!b2.peaks.some((p) => p.format === 'fp16'))
})

test('昇腾显存按具体配置列示，排序年份保留公布、版本记录或供货口径', () => {
  for (const [key, , memory, event, year, smallerCapacity] of devices) {
    const d = D[key]
    assert.equal(d.memory, memory, key)
    assert(
      d.evidence?.memory?.some((ref) => S[ref]?.url),
      key,
    )
    if (smallerCapacity) {
      const capacity = new RegExp('\\b' + smallerCapacity + '\\b')
      assert(
        d.storage?.some(({ value }) => value.includes('GB') && capacity.test(value)),
        key,
      )
    }
    const time = releaseTime(d)
    assert.equal(time?.key, event, key)
    assert.equal(time?.value.slice(0, 4), year, key)
    assert(
      d.evidence?.[event]?.some((ref) => S[ref]?.url),
      key,
    )
  }
})
