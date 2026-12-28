import test from 'node:test'
import assert from 'node:assert/strict'
import { unzipSync, strFromU8 } from 'fflate'
import { D, S, devices } from '../src/catalog'
import {
  compareIssue,
  comparisonSupport,
  generations,
  measure,
  metricId,
  peakTypes,
  selectBasis,
} from '../src/comparison'
import { csvText, evidenceTable, latex, workbook, type Entry } from '../src/comparisonExport'

const b = D.b200,
  h = D['h100-sxm']
const rates = peakTypes(devices)
const fp32 = selectBasis(rates, {})!
const entry: Entry = { ...measure(b, fp32, h), device: b, key: 'FP32', group: '通用' }

test('峰值门槛只选择完整且同口径的指标，拒绝含混的精度与失效条件', () => {
  assert.equal(metricId(fp32), 'fp32:general:dense:-:-')
  assert.equal(selectBasis(rates, { precision: 'fp8' }), undefined)
  assert.equal(selectBasis(rates, { basis: 'missing' }), undefined)
  const bf16 = selectBasis(rates, { precision: 'bf16', kind: '矩阵', density: '稠密' })!
  assert.equal(metricId(bf16), 'bf16:matrix:dense:FP32:FP32')
  assert.equal(measure(b, bf16, h).delta, 1260.5)
  assert.equal(measure(D.mi300x, bf16, h).ratio, undefined)
  assert.match(
    compareIssue(
      b,
      b.peaks.find((p) => p.format === 'fp16')!,
    ),
    /输出/,
  )
})
test('基准变换、功耗、互联及芯片值按对应口径判断', () => {
  assert.equal(entry.value, 75)
  assert.equal(entry.delta, 8)
  assert.equal(entry.ratio, 75 / 67)
  assert.equal(entry.percent, 800 / 67)
  assert.equal(measure(h, fp32, b).delta, -8)
  assert.equal(measure(b, 'duplexGBs', h).ratio, undefined)
  assert.equal(measure(b, fp32, h, true).ratio, undefined)
  assert.equal(measure(D['ascend-950pr'], 'memory', h).ratio, undefined)
  assert.equal(measure(h, 'memory', D['ascend-980']).ratio, undefined)
  assert.equal(measure(b, 'memory', h).ratio, 180 / 80)
})
test('代际曲线拒绝跨厂商和未知日期，保留时间顺序', () => {
  assert.deepEqual(
    generations([b, D.mi300x, h, { ...h, date: undefined }], b, 'memory').map((i) => i.d.id),
    [h.id, b.id],
  )
})
test('证据逐项标明原文、核验和配置冲突，导出保留数值和符号安全', async () => {
  const table = evidenceTable([entry], h.id)
  assert.equal(table[1][6], 75)
  assert.equal(table[1][9], 8)
  assert.match(String(table[1][13]), /单卡 80/)
  assert.match(String(table[1][14]), /600 TFLOP\/s ÷ 8/)
  for (const id of ['nv-hgx', 'nv-bwgg']) {
    assert.ok(String(table[1][19]).includes(S[id].url))
    assert.ok(String(table[1][20]).includes(S[id].version))
    assert.ok(String(table[1][23]).includes(S[id].checked))
  }
  assert.equal(csvText([[' =danger', -8, 'a"b']]), '\ufeff"\' =danger",-8,"a""b"')
  const pdf = latex([{ ...entry, key: 'FP_32 & 100%' }], h.id)
  assert.ok(pdf.includes('FP\\_32 \\& 100\\%'))
  assert.ok(pdf.includes(S['nv-hgx'].url))
  const cjk = latex([{ ...entry, key: '昇腾 9.0 · tcgen05.mma.cta::kind' }])
  assert.ok(cjk.includes('HaranoAjiMincho-Regular.otf'))
  assert.ok(cjk.includes('昇腾 9.0 · tcgen05.\\allowbreak{}mma.\\allowbreak{}cta::\\allowbreak{}kind'))
  const files = unzipSync(await workbook([entry], h.id))
  assert.ok(strFromU8(files['xl/worksheets/sheet1.xml']).includes('<v>75</v>'))
  assert.ok(strFromU8(files['xl/worksheets/sheet2.xml']).includes('nv-bwgg'))
  assert.ok(comparisonSupport(b.support).every((v) => v.refs.length && v.conditions))
})
