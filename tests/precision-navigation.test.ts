import { strict as assert } from 'node:assert'
import test from 'node:test'
import { articleLink, switchFormatLink } from '../src/precision/labLocation'

test('同一格式切换标签时保留最新实验参数，覆盖旧标签且不重复写入', () => {
  const search = '?tab=encoder&lab_element=e5m2&lab_value=2.5&lab_peer=-42&lab_data=0+1+2'
  const next = new URL(articleLink('mxfp8', 'distribution', search), 'https://example.org')
  assert.equal(next.pathname, '/formats/mxfp8')
  assert.deepEqual(next.searchParams.getAll('tab'), ['distribution'])
  assert.equal(next.searchParams.get('lab_data'), '0 1 2')
  assert.equal(articleLink('mxfp8', 'encoder', next.search), '/formats/mxfp8' + search)
})

test('切换格式时只携带当前标签与对应的实验子页或硬件层级', () => {
  const search =
    '?tab=encoder&cap=matrix&study=tensor&lab_id=mxfp8&lab_element=e5m2&lab_bits=10100001&lab_value=2.5&lab_data=0+1+2'
  for (const tab of ['definition', 'encoder', 'distribution'])
    assert.equal(switchFormatLink('nvfp4', tab, search), '/formats/nvfp4?tab=' + tab)
  assert.equal(switchFormatLink('nvfp4', 'scaling', search), '/formats/nvfp4?tab=scaling&study=tensor')
  assert.equal(switchFormatLink('nvfp4', 'hardware', search), '/formats/nvfp4?tab=hardware&cap=matrix')
  assert.equal(switchFormatLink('fp32', 'hardware', ''), '/formats/fp32?tab=hardware')
})
