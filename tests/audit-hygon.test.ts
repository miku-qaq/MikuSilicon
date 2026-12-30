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
    if (d.id.startsWith('hygon-s')) {
      assert.equal(d.date, '2026-12-15')
      assert.equal(d.released, undefined)
      assert.equal(d.supply, undefined)
      assert(d.evidence?.date?.includes('v-h-dc4-models'))
    } else if (!d.id.startsWith('dcu-')) {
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
    ['k100-ai', '2024-08-23', 'v-h-kai-paddle', '2024-11-17'],
    ['k100-64', '2024-06-06', 'v-h-k100-buaa', '2025-02-03'],
    ['k100', '2024-06-06', 'v-h-k100-buaa', '2025-04-09'],
    ['bw1000', '2025-12-09', 'v-h-bw-note', '2026-02-04'],
    ['bw1100', '2026-03-31', 'v-das', '2026-05-09'],
    ['bw1100-96', '2026-03-31', 'v-das', '2026-11-20'],
    ['bw100', '2025-06-30', 'v-h-peer', '2026-09-13'],
    ['bw10', '2026-03-20', 'v-h-bw-servers', undefined],
    ['bw150', '2025-12-12', 'v-h-bw150-purchase', '2026-09-23'],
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
    ['bw100', 64, 'v-h-bw-fly'],
    ['bw150', 64, 'v-h-bw150-campus'],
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
  assert.equal(D.bw150.memory, 64)
  assert.equal(S['v-dc3'].org, '中科曙光')
  assert(D['dcu-3'].evidence?.documentedBy?.includes('v-h-dc3-sale'))
  assert(D['dcu-4'].support.every((s) => s.level === 'unknown'))
})

test('海光 MMAC 必须同时有目标与指令证据，不能从软件部署或型号前缀继承', () => {
  const basic = ['fp32', 'tf32', 'fp16', 'bf16', 'int8']
  const groups: Record<string, string> = {
    'k500sm-ai': 'gfx928',
    bw1102: 'gfx938',
    k100: 'gfx926',
    'k100-64': 'gfx926',
    bw100: 'gfx936',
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
          ? [...basic, 'fp64', 'int4', 'e4m3fn', 'e5m2']
          : target === 'gfx936'
            ? [...basic, 'fp64', 'int4']
            : basic
    assert.deepEqual(rows.map((r) => r.format).sort(), [...expected].sort(), d.id)
    for (const s of rows) {
      assert(
        s.refs.includes('v-h-target') &&
          s.refs.includes(
            d.id === 'k500sm-ai'
              ? 'v-h-k500sm-run'
              : d.id === 'bw1102'
                ? 'v-h-flash-938'
                : d.id === 'bw150'
                  ? 'v-h-edpp'
                  : d.id === 'bw100'
                    ? 'v-h-bw100-host'
                    : 'v-h-xla',
          ),
      )
      assert(s.software?.includes(target) && s.instruction?.includes('MMAC'))
      assert.equal(
        s.acc,
        ['int8', 'int4'].includes(s.format) ? 'INT32' : s.format === 'fp64' ? 'FP64' : 'FP32',
      )
      assert.equal(s.output, s.acc)
      assert(
        s.refs.every(
          (id) =>
            S[id].org === 'HYGON-AI' ||
            [
              'v-h-k500sm-run',
              'v-bw150-exp',
              'v-h-bw100-host',
              'v-h-bw100-run',
              'v-h-k100-64-cluster',
            ].includes(id),
        ),
      )
      if (d.id === 'bw1100-96') assert.match(s.detail, /按 BW1100 型号匹配/)
    }
  }
})
test('gfx936 的 FP8 软件转换和矩阵限制并存，gfx938 的 FP8 编码不扩展至 FNUZ 或 MX 矩阵乘加', () => {
  for (const id of ['bw1000', 'bw150', 'bw100']) {
    const d = D[id]
    assert.deepEqual(
      supports(d, 'e4m3fn').map((r) => r.level),
      ['convert', 'no'],
    )
    assert.equal(supports(d, 'e4m3fn')[0].output, 'BF16')
    assert(supports(d, 'e5m2').some((s) => s.level === 'no' && s.refs.includes('v-h-f8-test')))
  }
  for (const id of ['bw1100', 'bw1100-96']) {
    for (const fmt of ['e4m3fn', 'e5m2']) {
      const op = supports(D[id], fmt)[0]
      assert.equal(op.instruction, 'LIT MMAC')
      for (const ref of ['v-h-f8', 'v-h-traits', 'v-h-f8-encoding', 'v-h-f8-test'])
        assert(op.refs.includes(ref))
      assert.match(op.scale!, /不接收块缩放因子/)
    }
    for (const fmt of ['e4m3fnuz', 'e5m2fnuz']) assert.equal(supports(D[id], fmt).length, 0)
  }
})

test('Z100L 四卡 16 GB 设备只按 gfx906 核对向量指令，不复制 32 GB 模型实验', () => {
  const small = D['z100l-16']
  assert.equal(small.memory, 16)
  assert.deepEqual(small.evidence?.memory, ['v-h-zl-atmos', 'v-h-zl-nodes'])
  assert.equal(small.modelDocumentedBy, '2023-06-07')
  assert.equal(small.documentedBy, '2025-10-14')
  assert.equal(small.bandwidth, undefined)
  assert.equal(small.power, undefined)
  assert.equal(small.support.length, 2)
  assert(
    small.support.every(
      (s) => s.level === 'native' && s.operation === '向量点积' && s.refs.includes('v-h-zl-nodes'),
    ),
  )
  assert.equal(D.z100l.bandwidth, 1024)
  assert.deepEqual(D.z100l.evidence?.bandwidth, ['v-h-zl-atmos'])
  assert(
    supports(D['k100-ai'], 'bf16').some(
      (s) => s.operation === '模型微调' && s.level === 'conditional' && s.refs.includes('v-juzhou'),
    ),
  )
  assert(
    hygonDevices.filter((d) => d.id.startsWith('hygon-s')).every((d) => d.status === '已公布' && !d.released),
  )
})

test('BW1000 两套带宽均保留原文，采购条款和平台典型值不进入排名', () => {
  const d = D.bw1000
  assert.equal(d.memoryType, 'HBM2e')
  assert.equal(d.bandwidth, undefined)
  assert.equal(d.duplexGBs, undefined)
  assert.equal(d.power, undefined)
  assert.deepEqual(d.evidence?.link, ['v-dcu-products'])
  assert(d.storage?.some((f) => f.value.includes('1.6 TB/s') && f.refs?.includes('v-h-moark')))
  assert(d.storage?.some((f) => f.value.includes('1.8 TB/s') && f.refs?.includes('v-h-ihep-bw')))
})
