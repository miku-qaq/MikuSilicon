import assert from 'node:assert/strict'
import test from 'node:test'
import { hygonDevices, hygonSources, hygonChanges } from '../src/data/vendors-hygon'
import { D, S, supports } from '../src/catalog'
import { releaseTime } from '../src/chronology'

test('海光代际时间与板卡公开记录分别回溯到原始资料', () => {
  const sources = new Set(hygonSources.map((s) => s.id))
  for (const d of hygonDevices) {
    const t = releaseTime(d)
    assert(t, d.id)
    assert(d.evidence?.status?.length && d.evidence.status.every((id) => sources.has(id)), d.id)
    const refs = d.evidence?.[t.key]
    assert(refs?.length && refs.every((id) => sources.has(id)), d.id)
    assert(
      hygonChanges.some((c) => c.id === d.id && c.date === d.updated),
      d.id,
    )
    if (!d.id.startsWith('dcu-')) {
      assert.equal(d.date, undefined)
      assert.equal(d.released, undefined)
      assert.equal(releaseTime(d, 'released'), undefined)
      assert.equal(releaseTime(d, 'announced'), undefined)
      assert.equal(t.key, d.documentedBy ? 'documentedBy' : 'modelDocumentedBy')
      assert(['已部署', '有公开记录'].includes(d.status))
    }
  }
})

test('海光代际正式发布保留原始精度，商用记录不推断首次供货', () => {
  for (const [id, value, ref] of [
    ['dcu-1', '2021-03', 'v-h-8100-launch'],
    ['dcu-2', '2023-Q3', 'v-h-dc2-sale'],
    ['dcu-4', '2026-12-15', 'v-dc4'],
  ]) {
    assert.equal(releaseTime(D[id], 'released')?.value, value)
    assert(D[id].evidence?.released?.includes(ref))
  }
  assert(D['dcu-2'].evidence?.released?.includes('v-h-dc2-interactive'))
  assert.equal(D['dcu-3'].documentedBy, '2025-12-10')
  for (const mode of ['released', 'announced', 'supply', 'launch'] as const) {
    assert.equal(releaseTime(D['dcu-3'], mode), undefined)
  }
  assert.equal(D['dcu-4'].supply, undefined)
})

test('海光将型号记录与容量证据分开，同名变体按各自配置取时间', () => {
  for (const [id, model, ref, config] of [
    ['z100', '2021-10-11', 'v-h-z100-paddle', '2023-09-01'],
    ['z100l', '2024-05', 'v-h-zl-shaanxi', undefined],
    ['k100', '2024-06-06', 'v-h-k100-buaa', '2025-04-09'],
    ['bw1000', '2025-12-19', 'v-bw1000', '2026-02-04'],
    ['bw1100', '2026-03-31', 'v-das', '2026-05-09'],
    ['bw1100-96', '2026-03-31', 'v-das', '2026-11-20'],
    ['bw100', '2026-08-21', 'v-h-bw-code', '2026-12-06'],
    ['bw10', '2026-08-21', 'v-h-bw-code', undefined],
    ['bw150', '2026-08-21', 'v-h-bw-code', undefined],
  ] as const) {
    const d = D[id]
    assert.equal(d.modelDocumentedBy, model)
    assert.deepEqual(d.evidence?.modelDocumentedBy, [ref])
    assert.equal(d.documentedBy, config)
    assert.equal(releaseTime(d)?.value, config ?? model)
    assert(!d.evidence?.documentedBy?.includes(ref))
  }
  assert.equal(D.bw10.status, '有公开记录')
  assert.equal(D.z100l.status, '已部署')
  assert.equal(D.z100l.power, undefined)
})

test('海光 BW 系列分别绑定容量和部署记录，典型功耗不写入额定值', () => {
  for (const [id, memory, ref] of [
    ['bw100', 64, 'v-h-bw-capacity'],
    ['bw1000', 64, 'v-h-ihep-bw'],
    ['bw1100', 144, 'v-h-bw144-may'],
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

test('具体板卡、代际概览和同名实验配置不互相继承参数', () => {
  assert.deepEqual(
    hygonDevices.filter((d) => d.generationOverview).map((d) => d.id),
    ['dcu-1', 'dcu-2', 'dcu-3', 'dcu-4'],
  )
  assert.deepEqual(D.z100.evidence?.documentedBy, ['v-h-z100-cugb'])
  assert.equal(D.z100.memoryType, 'HBM2')
  assert.equal(D.z100l.memory, 32)
  assert.equal(D.z100l.memoryType, undefined)
  for (const [id, gb, bw, kind, date] of [
    ['k100', 32, 768, 'GDDR6', '2025-04-09'],
    ['k100-ai', 64, 896, 'HBM3', '2024-11-17'],
  ] as const) {
    const d = D[id]
    assert.deepEqual([d.memory, d.bandwidth, d.memoryType, d.documentedBy], [gb, bw, kind, date])
    assert(d.evidence?.bandwidth?.length)
    assert.equal(d.peaks.length, 0)
  }
  assert.deepEqual(D.k100.evidence?.documentedBy, ['v-h-k100-hosfem-v1'])
  assert.equal(D.bw150.memory, undefined)
  assert.equal(S['v-dc3'].org, '中科曙光')
  assert(D['dcu-3'].evidence?.documentedBy?.includes('v-h-dc3-sale'))
  assert(D['dcu-4'].support.every((s) => s.level === 'unknown'))
})

test('海光 MMAC 必须同时有目标与指令证据，不能从软件部署或型号前缀继承', () => {
  const basic = ['fp32', 'tf32', 'fp16', 'bf16', 'int8']
  const groups: Record<string, string> = {
    k100: 'gfx926',
    'k100-ai': 'gfx928',
    bw1000: 'gfx936',
    bw150: 'gfx936',
    bw1100: 'gfx938',
    'bw1100-96': 'gfx938',
  }
  for (const d of hygonDevices) {
    const target = groups[d.id]
    const rows = d.support.filter((s) => s.level === 'matrix')
    const expected = !target
      ? []
      : target === 'gfx926'
        ? ['fp32']
        : target === 'gfx938'
          ? [...basic, 'e4m3fn', 'e5m2']
          : basic
    assert.deepEqual(rows.map((r) => r.format).sort(), [...expected].sort(), d.id)
    for (const s of rows) {
      assert(s.refs.includes('v-h-target') && s.refs.includes(d.id === 'bw150' ? 'v-h-edpp' : 'v-h-xla'))
      assert(s.software?.includes(target) && s.instruction?.includes('MMAC'))
      assert.equal(s.acc, s.format === 'int8' ? 'INT32' : 'FP32')
      assert.equal(s.output, s.acc)
      assert(s.refs.every((id) => S[id].org === 'HYGON-AI' || id === 'v-bw150-exp'))
      if (d.id === 'bw1100-96') assert.match(s.detail, /按 BW1100 型号匹配/)
    }
  }
})
test('gfx936 的 FP8 软件转换和矩阵限制并存，gfx938 的 FP8 编码不扩展至 FNUZ 和 MX', () => {
  for (const id of ['bw1000', 'bw150']) {
    const d = D[id]
    assert.deepEqual(
      supports(d, 'e4m3fn').map((r) => r.level),
      ['convert', 'no'],
    )
    assert.equal(supports(d, 'e4m3fn')[0].output, 'BF16')
    assert.equal(supports(d, 'e5m2')[0].level, 'no')
    assert(supports(d, 'e5m2')[0].refs.includes('v-h-f8-test'))
  }
  for (const id of ['bw1100', 'bw1100-96']) {
    for (const fmt of ['e4m3fn', 'e5m2']) {
      const op = supports(D[id], fmt)[0]
      assert.equal(op.instruction, 'LIT MMAC')
      for (const ref of ['v-h-f8', 'v-h-traits', 'v-h-f8-encoding', 'v-h-f8-test'])
        assert(op.refs.includes(ref))
      assert.match(op.scale!, /不接收块缩放因子/)
    }
    for (const fmt of ['e4m3fnuz', 'e5m2fnuz', 'mxfp8']) assert.equal(supports(D[id], fmt).length, 0)
  }
})
