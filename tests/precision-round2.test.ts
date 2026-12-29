import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, supports } from '../src/catalog'

test('海光型号记录、编译器表、运行枚举与部署复现各自独立', () => {
  const b = D.bw100
  assert.equal(b.modelDocumentedBy, '2025-06-30')
  assert.equal(S['v-h-peer'].kind, '同行招股书')
  assert.equal(b.documentedBy, '2026-09-13')
  for (const key of ['date', 'launch', 'released', 'supply'] as const) assert.equal(b[key], undefined)
  assert.equal(D.bw1000.modelDocumentedBy, '2025-12-09')
  for (const [id, target] of [
    ['k100', 'gfx926'],
    ['k100-ai', 'gfx928'],
  ]) {
    const row = D[id].compute?.find((x) => x.label === '编译目标')
    assert(row && row.value.startsWith(target))
    assert.deepEqual(row.refs, ['v-h-xla'])
  }
  assert(D.k100.software.some((x) => x.refs?.includes('v-h-lc') && /RT4.*未证实原生 NVFP4/.test(x.value)))
  assert(D['k100-ai'].software.some((x) => x.refs?.includes('v-h-ai-log') && x.refs.includes('v-h-ai-z')))
  assert(!supports(D.k100, 'nvfp4').length)
})
test('实现与配方表分版本，不用 RHT 推断硬件舍入', () => {
  const row = D['rtx-pro-6000'].software.find((x) => x.refs?.includes('nv-te-rht'))
  assert(row && row.refs?.includes('nv-te') && row.refs.includes('nv-te-sr'))
  assert.match(row.value, /2.22.*关闭.*软件随机舍入.*2.21 #3300/)
  assert(!D.b200.software.some((x) => x.refs?.includes('nv-te-rht')))
})
test('软件路径限于索引、权重或插件版本', () => {
  for (const id of ['mi350x', 'mi355x', 'mi350p'])
    assert(supports(D[id], 'nvfp4').some((x) => x.level === 'conditional' && x.input === 'NVFP4 index-K'))
  assert(!supports(D.mi300x, 'nvfp4').some((x) => x.refs.includes('v-vllm-index')))
  for (const id of ['gaudi3', 'gaudi3-pcie']) {
    assert(
      supports(D[id], 'mxfp4').some((x) => x.level === 'conditional' && x.refs.includes('v-gaudi-loader')),
    )
    assert.equal(D[id].support.filter((x) => x.operation === '网内规约').length, 3)
  }
  assert(!supports(D.gaudi2, 'mxfp4').length)
  for (const f of ['e4m3fn', 'e5m2'])
    assert(
      supports(D['enflame-s60'], f).some((x) => x.operation === 'vLLM-GCU FP8 模型量化' && x.level === 'no'),
    )
  assert(supports(D['mtt-s5000'], 'e2m1').some((x) => x.operation === '分组 W4A8 权重'))
  assert(supports(D.br100, 'bf16').some((x) => x.operation === 'T-core 张量运算'))
  for (const id of ['mlu370-x4', 'mlu370-x8'])
    assert(supports(D[id], 'bf16').some((x) => x.operation === '张量浮点运算'))
  const rows = supports(D['ascend-950pr'], 'e2m1')
  assert(rows.some((x) => x.layout?.includes('FRACTAL_NZ')))
  assert(rows.some((x) => x.operation === '分组权重反量化与矩阵乘'))
})
test('燧原 POD 节点间链路不计入单卡双向带宽', () => {
  for (const [id, rate] of [
    ['yunsui-t20', '2 × 200'],
    ['yunsui-t21', '2 × 200'],
    ['yunsui-i20', '2 × 25'],
    ['enflame-s60', '8 × 25'],
  ]) {
    const d = D[id]
    assert(
      d.specs?.some(
        (x) =>
          x.label === '机柜节点间互联' &&
          x.value.includes(rate + ' Gb/s') &&
          x.refs?.includes('v-enflame-register'),
      ),
    )
    assert.equal(d.duplexGBs, undefined)
  }
})
test('每条峰值独立挂证，保留稀疏脚注与设备版本', () => {
  for (const d of Object.values(D))
    for (const p of d.peaks) assert(p.refs?.length && p.refs.every((i) => S[i]), d.id + ' ' + p.format)
  assert.deepEqual(
    D.l4.peaks.filter((x) => x.format === 'fp8').map((x) => [x.value, x.sparse, x.refs]),
    [
      [242, false, ['nv-ge']],
      [485, true, ['nv-ge']],
    ],
  )
  assert(D.t4.peaks.find((x) => x.format === 'fp16')?.refs?.includes('nv-t4sp'))
  assert(
    D['rtx-pro-5000-laptop'].peaks.some((x) => x.sparse && x.value === 1824 && x.refs?.includes('nv-prol')),
  )
})
