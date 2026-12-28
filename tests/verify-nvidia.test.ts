import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, S, matches, supports } from '../src/catalog'
import { devices } from '../src/data/nvidia'

const identified = devices.filter((d) => d.cc)

test('V100 四个变体都区分子字节打包、整数点积与原生矩阵乘加', () => {
  for (const id of ['v100-sxm-32', 'v100-sxm-16', 'v100-pcie-32', 'v100-pcie-16']) {
    const d = D[id]
    assert.equal(d.cc, '7.0')
    assert(matches(d, ['int2', 'int4'], true, 'store'))
    assert(!matches(d, ['int2', 'int4', 'int8'], false, 'matrix'))
    assert.equal(supports(d, 'int8')[0].instruction, 'dp4a.s32.s32')
    assert(matches(d, ['fp16'], true, 'matrix'))
    for (const [id, count] of [
      ['int2', 4],
      ['int4', 2],
    ] as const) {
      const [row] = supports(d, id)
      assert(row.refs.includes('nv-cut-array') && row.refs.includes('nv-cut-integer'))
      assert(row.refs.includes('nv-cut-target') && row.refs.includes('nv-legacy'))
      assert(row.layout?.includes('每字节 ' + count + ' 个值'))
      assert(!row.instruction)
    }
    assert(!matches(d, ['mxint8', 'e8m0', 'e6m2'], false, ''))
  }
  assert(matches(D.t4, ['int4'], true, 'matrix'))
  assert(matches(D['rtx-a6000'], ['int4'], true, 'matrix'))
  assert(!matches(D['p100-sxm'], ['int2', 'int4', 'int8'], false, ''))
  assert(matches(D['titan-xp'], ['int8'], true, 'native'))
})

test('异构编码的否定有具体操作和编码依据，不混同为标准 FP8 或其他低比特格式', () => {
  for (const d of identified) {
    for (const [format, source] of Object.entries({
      e4m3fnuz: 'fmt-onnx',
      e5m2fnuz: 'fmt-onnx',
      hifloat8: 'fmt-hi8',
      e1m2: 'fmt-hi4',
      hifloat4: 'fmt-hi4',
      e6m2: 'fmt-hi4',
    })) {
      const row = supports(d, format).find((s) => s.level === 'no')
      assert(row, d.id + ' ' + format)
      assert.match(row.operation!, /PTX.*矩阵/)
      assert.match(row.detail, /软件转码或模拟另计/)
      assert(row.refs.includes('nv-ptx') && row.refs.includes(source))
      assert(row.refs.every((ref) => S[ref]?.url.startsWith('https://')))
      assert(!matches(d, [format], true, 'matrix'))
    }
  }
  assert(matches(D['h100-sxm'], ['e4m3fn', 'e5m2'], true, 'matrix'))
  assert.match(supports(D['h100-sxm'], 'e4m3fnuz')[0].detail, /0x80.*NaN/)
})

test('UE8M0 与 MXINT8 仅列转换，分块矩阵只接受相应浮点输入', () => {
  for (const id of ['b200', 'b300', 'rubin-gpu', 'rtx-5090']) {
    const d = D[id]
    assert(matches(d, ['mxint8', 'e8m0'], true, 'convert'))
    assert(!matches(d, ['mxint8', 'e8m0'], false, 'matrix'))
    assert(matches(d, ['mxfp8', 'mxfp4'], true, 'matrix'))
    const [mx] = supports(d, 'mxint8')
    assert.match(mx.instruction!, /scaled::n2::ue8m0\.s2f6x2\.f32$/)
    assert.match(mx.scale!, /32.*E8M0/)
    assert(mx.software?.includes('sm_' + d.cc!.replace('.', '') + 'a'))
    assert(mx.refs.includes('fmt-mx') && mx.refs.includes('nv-ptx-pack'))
    assert.equal(supports(d, 'e8m0')[0].instruction, 'cvt.rp.satfinite.ue8m0x2.f32')
  }
  assert(!matches(D['h100-sxm'], ['mxint8', 'e8m0'], false, 'convert'))
  assert(matches(D['rubin-gpu'], ['int8'], true, 'native'))
  assert(!matches(D['rubin-gpu'], ['int8'], true, 'matrix'))
  assert(supports(D['rubin-gpu'], 'int8')[0].refs.includes('nv-sass'))
})

test('缺少计算能力证据的变体不套用 PTX 或 CUTLASS 映射', () => {
  for (const d of devices.filter((d) => !d.cc)) {
    for (const row of d.support) {
      assert(!row.refs.some((r) => ['nv-cut-target', 'nv-ptx-pack', 'nv-ptx-block'].includes(r)), d.id)
    }
  }
  for (const id of ['rubin-cpx', 'b100', 'rubin-ultra']) assert.deepEqual(supports(D[id], 'e4m3fnuz'), [])
})

test('PCI 标识逐款确认芯片及编译目标，不套用同系列卡的封装与峰值', () => {
  for (const id of [
    'a800-active',
    'a800-sxm-80',
    'a800-pcie-80',
    'h800-sxm',
    'h800-nvl',
    'h800-pcie',
    'h20-141',
    'rtx-pro-5000-laptop',
  ]) {
    const d = D[id]
    const [cc, chip] = id.startsWith('a800')
      ? ['8.0', 'GA100']
      : id.startsWith('h')
        ? ['9.0', 'GH100']
        : ['12.0', 'GB203']
    assert.equal(d.chip, chip)
    assert.equal(d.cc, cc)
    const row = supports(d, 'fp16').find((r) => r.level === 'matrix')!
    for (const key of ['nv-linux-ids', 'nv-pci-chip', 'nv-mig']) {
      assert(d.evidence?.cc?.includes(key))
      assert(row.refs.includes(key))
    }
    assert.match(d.compute![0].value, /PCI ID.*推导/)
  }
  assert.deepEqual(D['h800-nvl'].peaks, [])
  assert.deepEqual(D['h20-141'].peaks, [])
  assert(supports(D['h20-141'], 'bf16').some((s) => s.software?.includes('NIM')))
})
