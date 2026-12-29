import { strict as assert } from 'node:assert'
import test from 'node:test'
import { A, D, S, changes, matches, supports } from '../src/catalog'

test('云燧 T2x 的芯片上限、i20 的板卡参数和 S60 的软件条件分开', () => {
  for (const id of ['yunsui-t20', 'yunsui-t21']) {
    const d = D[id]
    assert.equal(d.date, '2021-07-07')
    assert.equal(d.bandwidth, undefined)
    assert.deepEqual(d.peaks, [])
    assert.deepEqual(d.evidence?.date, ['v-gcu-t2'])
    assert(matches(d, ['bf16', 'tf32', 'int8'], true, 'conditional'))
    assert(!matches(d, ['bf16', 'tf32', 'int8'], false, 'matrix'))
  }
  const i20 = D['yunsui-i20']
  assert.equal(i20.memoryType, 'HBM2E')
  assert.equal(i20.bandwidth, 819)
  assert.deepEqual(i20.evidence?.bandwidth, ['v-gcu-i20'])
  const [int8] = supports(D['enflame-s60'], 'int8')
  assert.equal(int8.level, 'conditional')
  assert.match(int8.software!, /vLLM-GCU 0\.11\.0.*3\.6\+/)
  assert(!matches(D['enflame-s60'], ['e4m3fn', 'e5m2'], false, 'matrix'))
})

test('海光实验路径绑定环境和独立用例，不继承到同名前缀型号', () => {
  const z = D.z100l
  assert.equal(supports(z, 'bf16')[0].level, 'emulate')
  assert.equal(
    new Set(
      supports(z, 'int8')
        .filter((s) => s.level !== 'native')
        .map((r) => r.operation),
    ).size,
    2,
  )
  for (const r of z.support.filter((s) => s.level !== 'native')) {
    if (r.operation === '论文所列计算规格') {
      assert.equal(r.level, 'conditional')
      assert.equal(r.format, 'fp32')
      assert.deepEqual(r.refs, ['v-h-zl-atmos'])
      assert.equal(r.software, undefined)
      continue
    }
    if (r.operation === '模型微调') {
      assert.equal(r.level, 'conditional')
      assert.equal(r.software, 'DeepSpeed-Chat · 3c4cfea')
      assert.deepEqual(r.refs, ['v-h-zl-glm', 'v-h-zl-glm-half'])
      continue
    }
    assert.match(r.software!, /26\.04/)
    assert.equal(S[r.refs[0]].kind, '社区实验记录')
  }
  assert(matches(z, ['e4m3fn', 'e5m2'], true, 'emulate'))
  assert(!matches(z, ['e4m3fnuz'], false, ''))
  assert(!matches(z, ['e4m3fn', 'e5m2'], false, 'matrix'))
  assert(!matches(z, ['fp16', 'int8', 'bf16'], false, 'matrix'))
  assert(
    supports(D.bw150, 'bf16').some((s) => s.operation === '语音合成 · Code2Wav' && s.level === 'conditional'),
  )
  assert(matches(D.bw150, ['bf16'], true, 'matrix'))
  assert(!matches(D.bw10, ['bf16'], true, 'conditional'))
  assert(A['dcu-cards'].notes?.some((f) => f.refs?.includes('v-hytlass')))
})

test('昇腾 950 的写回转换、向量和矩阵操作分别可查', () => {
  for (const id of ['ascend-950pr', 'ascend-950dt', 'atlas-350']) {
    for (const fmt of ['fp16', 'bf16']) {
      const rows = supports(D[id], fmt)
      for (const level of ['matrix', 'native', 'convert']) assert(rows.some((r) => r.level === level))
      const conversion = rows.find((r) => r.level === 'convert')!
      assert.equal(conversion.input, 'FP32')
      assert.equal(conversion.output, fmt.toUpperCase())
      assert.deepEqual(conversion.refs, ['v-da3'])
    }
  }
  assert(A['davinci-3'].notes?.some((f) => /NDDMA/.test(f.value)))
})

test('预告目标保留条件和证据，不作为量产峰值或编码证明', () => {
  for (const id of ['b100', 'mi430x']) {
    const d = D[id]
    assert.equal(d.status, '已公布')
    assert(d.support.length > 0)
    assert(d.support.every((r) => r.level === 'conditional' && r.refs.length > 0))
    assert.deepEqual(d.peaks, [])
    assert(changes.some((c) => c.id === id && c.refs.length > 0))
  }
  assert(!D.b100.cc)
  assert(!matches(D.b100, ['nvfp4', 'mxfp4', 'e4m3fn'], false, ''))
  assert(matches(D.mi430x, ['mxfp4', 'fp64'], true, 'conditional'))
})

test('RTX 30 创始版按累加器区分稠密、稀疏峰值，保留原表取整', () => {
  for (const [id, capacity, dense, sparse] of [
    ['rtx-3070', 8, [81.3, 40.6], [162.6, 81.3]],
    ['rtx-3080', 10, [119, 59.5], [238, 119]],
    ['rtx-3090', 24, [142, 71], [284, 142]],
  ] as const) {
    const card = D[id]
    assert.equal(card.memory, capacity)
    assert.equal(card.cc, '8.6')
    assert.deepEqual(card.evidence?.cc, ['nv-cc'])
    const matrix = card.peaks.filter((p) => p.format === 'fp16' && p.matrix)
    for (const [i, acc] of ['FP16', 'FP32'].entries()) {
      assert.equal(matrix.find((p) => p.acc === acc && !p.sparse)?.value, dense[i])
      assert.equal(matrix.find((p) => p.acc === acc && p.sparse)?.value, sparse[i])
    }
    assert(!matches(card, ['e4m3fn', 'nvfp4'], false, 'matrix'))
  }
  assert.equal(D['titan-rtx'].cc, '7.5')
  assert(!D['titan-rtx'].peaks.some((p) => p.sparse))
})

test('显存相同的 24 GB 型号保留各自计算能力，汇总 Tensor 值不推导半精度', () => {
  assert.equal(D.a10.memory, D.l4.memory)
  assert.equal(D.a10.bandwidth, 600)
  assert.equal(D.l4.bandwidth, 300)
  assert(!matches(D.a10, ['e4m3fn', 'e5m2'], false, 'matrix'))
  assert(matches(D.l4, ['e4m3fn', 'e5m2'], true, 'matrix'))
  assert.deepEqual(
    D.l4.peaks.filter((p) => p.format === 'fp8').map((p) => p.value),
    [242, 485],
  )
  assert.deepEqual(
    D['rtx-a4000'].peaks.map((p) => p.format),
    ['fp32'],
  )
  assert.deepEqual(
    D['rtx-a5000'].peaks.map((p) => p.format),
    ['fp32'],
  )
  assert.equal(D['rtx-a5000'].duplexGBs, 112.5)
  assert.equal(D['rtx-a4000'].duplexGBs, undefined)
})

test('标准版 RX 5700 XT 的两档峰值来自可核查的向量规格', () => {
  const card = D['rx-5700-xt']
  assert.equal(card.power, 225)
  assert.equal(card.bandwidth, 448)
  assert.deepEqual(
    card.peaks.map((p) => [p.format, p.matrix, p.value]),
    [
      ['fp16', false, 19.51],
      ['fp32', false, 9.75],
    ],
  )
  assert(card.peaks.every((p) => p.refs?.includes('v-rx57-spec')))
  assert(!matches(card, ['fp16', 'fp32'], false, 'matrix'))
})
