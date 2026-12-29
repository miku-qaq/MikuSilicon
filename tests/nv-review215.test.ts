import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S } from '../src/catalog'
import { releaseTime } from '../src/chronology'

test('Dell XE9785 按规格表的修订月份排序，不借用 B300 参考配置的首发日', () => {
  const d = D['b300-dell']
  assert.equal(releaseTime(d)?.key, 'documentedBy')
  assert.equal(d.date, undefined)
  assert.equal(d.launch, undefined)
  assert.equal(d.supply, undefined)
  assert.deepEqual(d.evidence?.documentedBy, ['nv-xe9785-a04'])
  const source = S['nv-xe9785-a04']
  assert.equal(source.version, d.documentedBy + ' · Rev A04')
  assert.match(source.section!, /第 5 页.*XE9785.*270 GB.*1100 W.*SXM6.*第 9 页/)
  assert.equal(D.b300.date, '2025-03-18')
})

test('Dell XE9785 的两种显存标注来源分开，功耗一致，峰值未继承', () => {
  const d = D['b300-dell']
  assert.equal(d.memory, 270)
  assert.equal(d.power, 1100)
  assert.deepEqual(d.evidence?.memory, ['nv-b3w', 'nv-xe9785-a04'])
  assert(d.evidence?.power?.includes('nv-xe9785-ism'))
  assert.match(S['nv-xe9785-ism'].section!, /288 GB.*1100 W/)
  assert(d.notes?.some((note) => note.refs?.includes('nv-xe9785-ism') && note.refs.includes('nv-xe9785-a04')))
  assert.equal(D.b300.memory, 288)
  assert.deepEqual(d.peaks, [])
})

test('TITAN Xp 的芯片可从厂商资料核查，驱动记录不作为发售凭据', () => {
  const d = D['titan-xp']
  assert.equal(d.chip, 'GP102')
  assert(d.evidence?.chip?.includes('nv-linux-ids'))
  assert(d.evidence?.chip?.includes('nv-pci-chip'))
  assert.match(S['nv-linux-ids'].section!, /1B02/)
  assert.match(S['nv-pci-chip'].section!, /1B00–1B7F/)
  assert.deepEqual(d.evidence?.launch, ['nv-dp'])
})
