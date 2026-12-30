import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S } from '../src/catalog'
import { releaseTime } from '../src/chronology'
import { hygonChanges, hygonDevices } from '../src/data/vendors-hygon'

test('新增三款设备的日期只标明已有该配置记录，代际关系单独列为推定', () => {
  for (const [id, name, memory, date, source, generation] of [
    ['z100sm', 'DCU Z100SM', 16, '2024-12-13', 'v-h-z100sm-paper', 'dcu-gen1'],
    ['k500sm-ai', 'DCU K500SM_AI', 64, '2026-12-09', 'v-h-k500sm-run', 'dcu-gen2'],
    ['bw1102', 'DCU BW1102', 144, '2026-09-30', 'v-h-bw1102-bench', 'dcu-gen3'],
  ] as const) {
    const card = D[id]
    assert.deepEqual([card.name, card.memory, card.status], [name, memory, '已部署'])
    assert.equal(card.arch, generation)
    assert.equal(card.generationBasis, 'inferred')
    assert.deepEqual(card.specs?.find((f) => f.label === '代际依据')?.refs, card.evidence?.arch)
    assert.equal(releaseTime(card)?.key, 'documentedBy')
    assert.equal(card.documentedBy, date)
    assert(card.evidence?.documentedBy?.includes(source))
    assert(card.evidence?.memory?.includes(source))
    assert(card.evidence?.name?.includes(source))
    assert(S[source].version.includes(date))
    assert(!card.date && !card.released && !card.launch && !card.supply)
    assert(!card.peaks.length && !card.bandwidth && !card.power)
    assert(hygonChanges.some((c) => c.id === id && c.date === card.updated && c.refs?.includes(source)))
  }
  for (const model of ['BW1300', 'BW200', 'K200_AI']) {
    assert(!hygonDevices.some((d) => d.name === 'DCU ' + model))
  }
})

test('容量与编译目标的证据分别可追溯，实测条件不作为峰值', () => {
  assert.deepEqual(D.z100sm.evidence?.memory, ['v-h-z100sm-paper'])
  assert(D.z100sm.specs?.some((f) => f.label === '计算单元' && /64/.test(f.value)))
  const k = D['k500sm-ai']
  assert(k.specs?.some((f) => /120 CU/.test(f.value) && /600 MHz/.test(f.value)))
  assert(k.storage?.some((f) => /65,520 MiB/.test(f.value)))
  assert.equal(k.memoryType, undefined)
  const bw = D.bw1102
  assert.deepEqual(bw.evidence?.memory, ['v-h-bw1102-bench', 'v-h-bw1102-env'])
  assert.match(bw.storage![0].value, /144\.0 GiB/)
  assert(bw.software.some((f) => /unknown/.test(f.value) && f.refs?.includes('v-h-bw1102-bench')))
  assert(bw.software.some((f) => f.refs?.includes('v-h-bw1102-test')))
  assert(!bw.support.some((s) => s.refs.includes('v-h-bw1102-bench')))
})

test('BW10 的 48 与 80 CU 冲突公开保留，不能进入型号映射和独立显存字段', () => {
  const bw = D.bw10
  assert.equal(bw.generationBasis, 'inferred')
  assert(bw.evidence?.arch?.includes('v-h-bw10-list'))
  assert(bw.research?.some((f) => /0x6360/.test(f.value) && /0x6370/.test(f.value)))
  const conflict = bw.research!.find((f) => f.label === '社区记录冲突')!
  assert.match(conflict.value, /48 CU.*同源.*80 CU/)
  assert.deepEqual(conflict.refs, ['v-h-bw10-table', 'v-h-bw10-node', 'v-h-bw10-gemm'])
  assert(!bw.aliases?.includes('gfx936') && !bw.memory && !bw.support.length)
})

test('S2000 显存和带宽仅为两套系统折算值，风冷 96 卡与单柜 scaleX96 分开', () => {
  const server = D['hygon-s2000']
  for (const f of server.storage!) assert.deepEqual(f.refs, ['v-h-s2-64', 'v-h-s2-96'])
  for (const [gb, tbps, cards] of [
    [9200, 217.6, 64],
    [13800, 326.4, 96],
  ]) {
    assert(server.storage?.some((f) => f.value.includes(String(gb / cards) + ' GB')))
    assert(server.storage?.some((f) => f.value.includes((tbps / cards).toFixed(1) + ' TB/s')))
  }
  assert(server.network?.some((f) => /scaleX8.*S2000.*scaleX96.*S4000/.test(f.value)))
  assert(server.compute?.some((f) => /83.*166.*125.*250/.test(f.value)))
  assert(!server.memory && !server.bandwidth && !server.evidence?.memory && !server.evidence?.bandwidth)
  assert(!server.support.length && !server.peaks.length)
})

test('S4000 保留单卡设计项，整机 BF16 合列与量产准备不推断指令及供货时间', () => {
  const model = D['hygon-s4000']
  const system = model.compute!.find((f) => f.label === '整机 BF16')!
  assert.match(system.value, /FP16\/BF16.*151.*302/)
  for (const ref of ['v-h-s4-topology', 'v-h-s4-96', 'v-h-s4-192']) assert(system.refs?.includes(ref))
  assert(!model.support.some((s) => s.format === 'bf16'))
  assert(!model.peaks.some((p) => p.format === 'bf16'))
  for (const format of ['fp16', 'mxfp4', 'nvfp4']) {
    const row = model.support.find((s) => s.format === format)!
    assert.deepEqual(row.refs, ['v-h-s4000-spec', 'v-h-dc4-sse'])
    assert.equal(row.level, 'conditional')
  }
  assert.equal(model.status, '已公布')
  assert.equal(D['dcu-4'].status, '已发布')
  assert(D['dcu-4'].evidence?.status?.includes('v-h-dc4-sse'))
  assert.match(D['dcu-4'].summary, /量产准备/)
  assert(!model.supply && !D['dcu-4'].supply)
})
