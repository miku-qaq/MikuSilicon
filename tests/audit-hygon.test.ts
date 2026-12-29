import assert from 'node:assert/strict'
import test from 'node:test'
import { hygonDevices, hygonSources, hygonChanges } from '../src/data/vendors-hygon'
import { releaseTime } from '../src/chronology'

test('海光代际时间与板卡公开记录分别回溯到原始资料', () => {
  const sources = new Set(hygonSources.map((s) => s.id))
  for (const d of hygonDevices) {
    const t = releaseTime(d)
    assert(t, d.id)
    const refs = d.evidence?.[t.key]
    assert(refs?.length && refs.every((id) => sources.has(id)), d.id)
    assert(
      hygonChanges.some((c) => c.id === d.id && c.date === d.updated),
      d.id,
    )
    if (!d.id.startsWith('dcu-')) {
      assert.equal(d.date, undefined)
      assert.equal(t.key, 'documentedBy')
    }
  }
})

test('海光 BW 系列分别绑定容量和部署记录，典型功耗不写入额定值', () => {
  for (const [id, memory, ref] of [
    ['bw100', 64, 'v-h-bw-capacity'],
    ['bw1000', 64, 'v-h-ihep-bw'],
    ['bw1100', 144, 'v-h-bw144'],
    ['bw1100-96', 96, 'v-h-bw96'],
  ] as const) {
    const d = hygonDevices.find((d) => d.id === id)!
    assert.equal(d.memory, memory)
    assert(d.evidence?.documentedBy?.includes(ref))
    if (d.name === 'DCU BW1100') {
      const rows = d.support.filter((s) => s.format === 'int8')
      assert(rows.some((s) => s.operation === '卷积' && s.refs.includes('v-dtk')))
      assert(
        rows.some(
          (s) => s.operation === '模型推理' && s.software?.includes(memory === 144 ? 'DP8EP8' : 'TP8EP8'),
        ),
      )
    }
    if (id === 'bw1000') {
      assert.equal(d.power, undefined)
      assert(d.specs?.some((f) => f.value.includes('约 300 W')))
    }
  }
})
