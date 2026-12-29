import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S } from '../src/catalog'

test('H800 和 H20 的驱动记录与带容量的资料分开核对', () => {
  for (const [id, model, configuration, ref] of [
    ['h800-pcie', '2023-03', '2023-04', 'nv-h800-pcie-record'],
    ['h800-sxm', '2023-03', '2024-08', 'nv-bjcloud-202408'],
    ['h800-nvl', '2023-08', '2023-09-12', 'nv-h8s'],
    ['h20', '2024-02', '2024-08', 'nv-bjcloud-202408'],
    ['h20-141', '2024-11', '2025-05', 'nv-h20-pliops'],
  ]) {
    const d = D[id]
    assert.equal(d.modelDocumentedBy, model)
    assert.equal(d.documentedBy, configuration)
    assert.equal(d.date, undefined)
    assert.equal(d.released, undefined)
    assert(d.evidence?.modelDocumentedBy?.some((s) => s.startsWith('nv-chips-')))
    assert(d.evidence?.documentedBy?.includes(ref))
    assert.match(S[ref].section!, new RegExp(String(d.memory)))
  }
})
test('NVIDIA 平台发布有配套硬件证据，路线图和媒体日期不转作正式发布', () => {
  const rubin = D['rubin-gpu']
  assert.equal(rubin.released, '2026-01-05')
  assert.equal(rubin.memory, 288)
  assert.deepEqual(rubin.evidence?.released, ['nv-drj', 'nv-rubin-ces'])
  assert.equal(D['rubin-ultra'].date, undefined)
  assert.equal(D['rubin-ultra'].documentedBy, '2025')
  for (const id of ['rubin-ultra', 'b300-dell', 'rtx-pro-5000-72', 'titan-xp', 'rtx-a6000', 'a40'])
    assert.equal(D[id].released, undefined)
  for (const id of ['titan-xp', 'rtx-a6000', 'a40']) assert.equal(S[D[id].evidence!.date![0]].kind, '媒体')
})

test('只有厂商发布材料点名的配置才记录正式发布，上市、计划和兄弟型号独立', () => {
  for (const [id, day] of [
    ['p100-sxm', '2016-04-05'],
    ['t4', '2018-09-12'],
    ['v100-sxm-16', '2017-05-10'],
    ['a100-sxm-40', '2020-05-14'],
    ['a100-sxm-80', '2020-11-16'],
    ['h100-sxm', '2022-03-22'],
    ['h100-pcie', '2022-03-22'],
    ['h100-nvl', '2023-03-21'],
    ['h200-sxm', '2023-11-13'],
    ['rtx-pro-5000', '2025-03-18'],
    ['rtx-3090', '2020-09-01'],
    ['rtx-4090', '2022-09-20'],
    ['rtx-5090', '2025-01-06'],
  ]) {
    assert.equal(D[id].released, day)
    const refs = D[id].evidence?.released
    assert(refs?.length && refs.every((ref) => S[ref].org === 'NVIDIA'), id)
  }
  for (const id of ['a800-pcie-80', 'a800-active', 'a800-sxm-80', 'b100', 'h100-sxm-94', 'rtx-pro-5000-72']) {
    assert.equal(D[id].released, undefined)
  }
  assert.equal(D['rtx-3090'].launch, '2020-09-24')
  assert.equal(D['rtx-5090'].launch, '2025-01-30')
})
