import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, devices, sources } from '../src/catalog'
import { changesSince, claims, checkLock } from '../scripts/review-lock'
import { catalog, validate } from '../scripts/import'
import samples from '../docs/peak-samples.json'
import { sourceReview } from '../src/sourceHealth'
test('按原表复算抽样峰值，区分稀疏、矩阵、封装及聚合口径', () => {
  const seen = new Set<string>()
  for (const s of samples) {
    const key = [s.id, s.format, s.mode, s.matrix].join('/')
    assert(!seen.has(key), key)
    seen.add(key)
    const rows = D[s.id].peaks.filter(
      (p) => p.format === s.format && p.matrix === s.matrix && !!p.sparse === (s.mode === 'sparse'),
    )
    assert.equal(rows.length, 1, key)
    assert.equal(s.raw * s.multiplier, s.expected, key)
    assert.equal(rows[0].value, s.expected, key)
    assert(rows[0].refs?.includes(s.ref), key)
    assert.equal(S[s.ref].version, s.version)
    assert.equal(S[s.ref].url, s.url)
  }
})
test('同址异版 Atlas 150 与 350 保留独立证据和时间', () => {
  const a = D['atlas-150'],
    b = D['atlas-350']
  assert.equal(a.memory, 84)
  assert.equal(b.memory, 112)
  assert.equal(a.launch, undefined)
  assert.equal(a.date, undefined)
  assert.equal(a.supply, undefined)
  assert.equal(b.launch, '2026-03-20')
  assert.equal(S['v-a150'].url, S['v-a350'].url)
  assert.equal(sourceReview('v-a350')?.method, 'excerpt')
  assert.equal(sourceReview('v-a150')?.method, 'document')
  const board = a.support.filter((x) => x.operation === '整卡规格')
  assert.equal(board.length, 6)
  assert(
    board.every(
      (x) => x.level === 'conditional' && x.refs.includes('v-a150') && x.refs.includes('v-asc-150-board'),
    ),
  )
  assert(a.support.some((x) => x.level === 'unknown' && x.format === 'mxfp6'))
  assert(!a.peaks.length)
  assert(D['ascend-910c'].network?.some((x) => x.label.includes('单 Die') && x.value.includes('164 / 135')))
  assert.equal(D['k100-64'].duplexGBs, undefined)
  assert.equal(D['k100-64'].bandwidth, undefined)
  assert(D['k100-64'].network?.some((x) => x.value.includes('10.28 GB/s')))
  assert.equal(D['titan-rtx'].duplexGBs, 100)
  assert.equal(D['h100-pcie'].documentedBy, '2022-03-22')
  assert.equal(D['h100-nvl'].documentedBy, '2023-03-21')
  assert.equal(D['h100-sxm-94'].documentedBy, '2023-03')
  assert.equal(D['h200-sxm'].supply, undefined)
})
test('新增资料缺范围、峰值缺独立证据和静默升级均被识别', () => {
  checkLock()
  const old = claims(devices, sources)
  const bad = { ...S['v-a150'], id: 'bad', scope: '' }
  assert(changesSince(old, devices, [...sources, bad]).errors.length)
  const ds = devices.map((d) =>
    d.id === 'atlas-150' ? { ...d, support: d.support.map((x) => ({ ...x, level: 'matrix' as const })) } : d,
  )
  assert.deepEqual(changesSince(old, ds, sources).changed.sort(), ['device/atlas-150', 'matrix/atlas-150'])
  const broken = devices.map((d) =>
    d.id === 'b200' ? { ...d, peaks: d.peaks.map((p) => ({ ...p, refs: undefined })) } : d,
  )
  assert(validate({ ...catalog, devices: broken }).some((x) => x.includes('逐条峰值引用')))
})
