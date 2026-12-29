import assert from 'node:assert/strict'
import test from 'node:test'
import { D, devices, supports } from '../src/catalog'
import { sourceReview } from '../src/sourceHealth'
test('SM120 · 区分 TE 全布局检测、TN 与软件随机舍入', () => {
  for (const d of devices.filter((x) => x.cc === '12.0')) {
    const mx = supports(d, 'mxfp8')[0],
      nv = supports(d, 'nvfp4')[0]
    assert.equal(mx.level, 'matrix')
    assert.match(mx.software!, /全布局.*TN.*VEC32_UE8M0/)
    assert.match(nv.software!, /2.19.*软件随机舍入.*cvt.rs.*2.21.*RHT.*2.22/)
    assert.match(nv.instruction!, /^mma.sync/)
    for (const id of ['nv-te-sr', 'nv-te-rel', 'nv-te-layout', 'nv-lt-tn']) {
      assert([...nv.refs, ...mx.refs].includes(id))
      assert(sourceReview(id))
    }
  }
  for (const id of ['b200', 'b300', 'rtx-pro-6000']) {
    const facts = D[id].software.filter((x) => /Fprop|Dgrad|Wgrad/.test(x.label))
    assert.equal(facts.length, 3)
    assert.match(facts[0].value, /16×16/)
    assert.match(facts[1].value, /仅梯度/)
    assert.match(facts[2].value, /RHT.*BF16/)
  }
  for (const id of ['b200', 'b300', 'rubin-gpu'])
    assert.match(supports(D[id], 'nvfp4')[0].instruction!, /^tcgen05/)
  for (const id of ['rtx-a6000', 'rtx-6000-ada', 'h100-sxm', 'rubin-gpu'])
    assert(!D[id].software.some((x) => x.label.includes('Wgrad')))
})
test('HCCL 传输类型不升级为规约或矩阵操作', () => {
  for (const id of ['ascend-950pr', 'ascend-950dt', 'atlas-350', 'atlas-950-superpod-96']) {
    const rows = D[id].support.filter((x) => x.instruction === 'HcclAllGather')
    assert.deepEqual(
      rows.map((x) => x.format),
      ['hifloat8', 'e5m2', 'e8m0'],
    )
    assert(
      rows.every(
        (x) =>
          x.level === 'conditional' && x.refs.includes('v-hcclallreduce') && x.software?.includes('未列'),
      ),
    )
  }
  for (const id of ['ascend-910b1', 'ascend-910c']) {
    assert(!D[id].support.some((x) => x.instruction === 'HcclAllGather'))
    assert(D[id].software.some((x) => x.value.includes('uint8，未列')))
  }
})
test('海光部署记录限型号和模型', () => {
  assert.deepEqual(
    devices.filter((d) => d.software.some((x) => x.refs?.includes('v-h-channel'))).map((d) => d.id),
    ['bw1100'],
  )
  assert(D.bw1100.software.some((x) => /动态逐 token.*F8SS.*1008/.test(x.value)))
  assert(D.bw1000.software.some((x) => x.refs?.includes('v-h-qwen35') && x.value.includes('不支持')))
  assert(!D.bw100.software.some((x) => x.refs?.includes('v-h-qwen35')))
  assert(D.bw100.compute?.some((x) => x.value.includes('社区实机')))
})
test('S5000 单层实验和开放提案均不转换为理论峰值', () => {
  const d = D['mtt-s5000']
  assert(d.research?.some((f) => f.refs?.includes('v-s5000-layer') && f.value.includes('94.92%')))
  assert(d.software.some((f) => f.refs?.includes('v-s5000-mp31') && f.value.includes('未合入')))
  assert.equal(d.peaks.length, 0)
})
test('A6000 非 Tensor 与稠密、稀疏 BF16 的口径分开', () => {
  const rows = D['rtx-a6000'].peaks.filter((p) => p.format === 'bf16')
  assert.deepEqual(
    rows.map((p) => [p.value, p.matrix, !!p.sparse]),
    [
      [38.7, false, false],
      [154.8, true, false],
      [309.6, true, true],
    ],
  )
})
test('软件事实逐条标注证据，训练配方未按产品状态外推', () => {
  for (const d of devices) {
    assert(
      d.software.every((f) => f.refs?.length),
      d.id,
    )
    const stages = d.software.filter((f) => f.recipe).map((f) => f.recipe!.stage)
    assert.deepEqual(
      stages,
      d.id === 'mi355x' || ['10.0', '10.3', '12.0'].includes(d.cc || '') ? ['Fprop', 'Dgrad', 'Wgrad'] : [],
      d.id,
    )
  }
  assert(D.bw1100.software.some((f) => f.refs?.includes('v-das') && f.value.includes('训练框架')))
  assert(D.bw1100.software.some((f) => f.refs?.includes('v-h-channel') && f.value.includes('工作区有改动')))
})
test('Primus 26.8 仅在 MI355X 列出 Flux MXFP4 实验', () => {
  const d = D.mi355x
  assert(d.research?.some((f) => f.value.includes('1000 步') && f.refs?.includes('v-primus-mi355x')))
  assert(
    d.software.some(
      (f) => f.recipe?.stage === 'Wgrad' && f.recipe.format === 'mxfp4' && f.value.includes('逐张量 E5M2'),
    ),
  )
  assert(!D.mi350x.software.some((f) => f.recipe))
  assert(D.mi300x.software.some((f) => f.value.includes('FNUZ')))
})
