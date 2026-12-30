import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, supports } from '../src/catalog'
import { hygonTargetFor, instructionChanges } from '../src/data/hygonMmac'
import { projectDevice } from '../src/matrixView'

const gfx936 = ['bw100', 'bw150', 'bw1000']
const gfx938 = ['bw1100', 'bw1100-96', 'bw1102']
const k100 = ['k100', 'k100-64', 'k100-ai']

test('型号与编译目标须逐项绑定，返回的证据不能改动原始映射', () => {
  for (const id of ['bw10', 'dcu-3', 'hygon-s4000', 'k100-lc', 'bw1300', 'constructor', '__proto__']) {
    assert.equal(hygonTargetFor(id), undefined)
  }
  for (const id of [...k100, ...gfx936, ...gfx938]) {
    const binding = hygonTargetFor(id)!
    const compute = D[id].compute!.find((f) => f.label === '编译目标')!
    assert.equal(binding.target, compute.value.split(' ')[0])
    assert.deepEqual(binding.refs, compute.refs)
    assert.notEqual(binding.refs, hygonTargetFor(id)!.refs)
    for (const op of D[id].support.filter((s) => ['matrix', 'native'].includes(s.level))) {
      assert(
        binding.refs.every((r) => op.refs.includes(r)),
        id + ' ' + op.format,
      )
      assert(op.software?.includes(binding.target))
    }
  }
})

test('新增板卡只按各自的设备记录关联指令，不继承其他卡的驱动和部署结果', () => {
  for (const [id, target, source] of [
    ['z100sm', 'gfx906', 'v-h-z100sm-env'],
    ['k500sm-ai', 'gfx928', 'v-h-k500sm-run'],
    ['bw1102', 'gfx938', 'v-h-flash-938'],
  ]) {
    assert.deepEqual(hygonTargetFor(id), { target, refs: [source] })
    const card = D[id]
    assert(card.support.length > 0)
    assert(card.support.every((s) => s.refs.includes(source) && s.software?.includes(target)))
    assert(
      !card.software.some((f) =>
        f.refs?.some((r) => ['v-h-driver', 'v-h-qwen35', 'v-h-bw96', 'v-h-ai-z', 'v-h-channel'].includes(r)),
      ),
    )
    const matrix = card.support.filter((s) => s.level === 'matrix')
    if (target === 'gfx906') assert.equal(matrix.length, 0)
    else assert(matrix.some((s) => s.format === 'fp16'))
    assert.equal(
      matrix.some((s) => s.format === 'e4m3fn'),
      target === 'gfx938',
    )
  }
})

test('K100、K100-AI 均有 FP16 和 INT8 向量点积，只有 gfx928 另列对应矩阵乘加', () => {
  for (const id of k100) {
    for (const [format, insn, acc] of [
      ['fp16', 'v_dot2_f32_f16', 'FP32'],
      ['int8', 'v_dot4_i32_i8', 'INT32'],
    ]) {
      const rows = supports(D[id], format)
      const native = rows.filter((s) => s.level === 'native')
      assert.equal(native.length, 1)
      const op = native[0]
      assert.equal(op.operation, '向量点积')
      assert.equal(op.instruction, insn)
      assert.equal(op.acc, acc)
      assert.equal(op.output, acc)
      assert(op.refs.includes('v-h-ck-target') && op.refs.includes('v-h-ck-dot'))
      assert(!op.refs.includes('v-h-dot'))
      assert.equal(
        rows.some((s) => s.level === 'matrix'),
        id === 'k100-ai',
      )
    }
    assert(!D[id].support.some((s) => s.level === 'matrix' && ['fp64', 'int4'].includes(s.format)))
  }
  assert(supports(D['k100-64'], 'fp16').some((s) => s.level === 'conditional'))
})

test('gfx936、gfx938 的 FP64 和 INT4 分别记录 K、累加寄存器和对应内建函数', () => {
  for (const id of [...gfx936, ...gfx938]) {
    for (const [format, k, acc, builtin] of [
      ['fp64', '4', 'FP64', '__builtin_hcu_mmac_16x16x4_f64_vstep'],
      ['int4', '64', 'INT32', '__builtin_hcu_mmac_i32_16x16x64_i4'],
    ]) {
      const rows = supports(D[id], format).filter((s) => s.level === 'matrix')
      assert.equal(rows.length, 1)
      const [op] = rows
      assert(op.refs.includes('v-h-ck-mmac'))
      assert.equal(op.input, format.toUpperCase() + ' × ' + format.toUpperCase())
      assert.equal(op.layout, 'M × N × K = 16 × 16 × ' + k)
      assert.equal(op.acc, acc)
      assert.equal(op.output, acc)
      assert(op.detail.includes(builtin))
    }
  }
})

test('gfx938 支持 FP8 交叉输入，gfx936 仅有软件转换，不为混合顺序重复登记 MMAC', () => {
  for (const id of [...gfx936, ...gfx938]) {
    const packed = gfx938.includes(id)
    for (const format of ['e4m3fn', 'e5m2']) {
      const rows = supports(D[id], format)
      assert(rows.some((s) => s.level === 'convert'))
      const instruction = rows.filter((s) => s.level === 'matrix' || s.level === 'no')
      assert.equal(instruction.length, 1)
      const [op] = instruction
      assert.equal(op.level, packed ? 'matrix' : 'no')
      assert(op.refs.includes('v-h-isa-features'))
      assert(op.refs.includes(packed ? 'v-h-humming-mmac' : 'v-h-936-f8'))
      if (packed) {
        assert.equal(op.acc, 'FP32')
        assert.equal(op.output, 'FP32')
        assert.match(op.input!, /混合/)
        assert.match(op.layout!, /16 × 16 × 32/)
        assert.match(op.scale!, /不接收块缩放因子/)
      }
    }
  }
})

test('MXFP8 指令外缩放、E2M1 和 MXFP4 矩阵限制不覆盖软件输出或旋转接口限制', () => {
  for (const id of [...gfx936, ...gfx938]) {
    const packed = gfx938.includes(id)
    const gemm = D[id].software.find((f) => f.refs?.includes('v-h-humming-mx'))!
    assert.match(gemm.value, packed ? /HIP 内核/ : /展开为 FP16/)
    for (const format of ['e2m1', 'mxfp4', 'mxfp8']) {
      const rows = supports(D[id], format)
      assert(rows.some((s) => s.level === 'convert'))
      assert(!rows.some((s) => s.level === 'matrix' || s.level === 'native'))
      const limits = rows.filter((s) => s.level === 'no' && s.operation === '原生矩阵乘加')
      assert.equal(limits.length, 1)
      const [limit] = limits
      assert(limit.refs.includes('v-h-isa-features'))
      assert(limit.refs.includes(format === 'mxfp8' ? 'v-h-humming-mx' : 'v-h-938-fp4'))
      assert.equal(limit.instruction, format === 'e2m1' ? 'MMAC' : 'MMAC_SCALE')
      assert.match(limit.scale!, format === 'e2m1' ? /无块缩放因子/ : /32.*E8M0/)
      if (format === 'e2m1') assert(rows.some((s) => s.operation === '原生旋转量化输出'))
    }
  }
})

test('gfx928 的 FP8 模拟和单侧 MX 展开限于 Triton-DAS 40e07c9，原生视图保留指令限制', () => {
  for (const id of ['k100-ai', 'k500sm-ai']) {
    const native = projectDevice(D[id], 'native')
    assert(supports(native, 'bf16').some((s) => s.level === 'matrix'))
    for (const format of ['e4m3fn', 'e5m2', 'mxfp8', 'mxfp4', 'e2m1']) {
      const rows = supports(D[id], format)
      const direct = supports(native, format)
      assert.deepEqual(
        direct.map((s) => s.level),
        ['no'],
      )
      assert.equal(direct[0].operation, '原生矩阵乘加')
      assert.equal(direct[0].instruction, format.startsWith('mx') ? 'MMAC_SCALE' : 'MMAC')
      for (const op of rows) {
        assert.equal(op.software, 'Triton-DAS 40e07c9 · gfx928')
        assert.match(op.detail, /仅限 Triton-DAS 40e07c9 · gfx928/)
        for (const ref of ['v-h-isa-features', 'v-h-triton-family', 'v-h-triton-pass'])
          assert(op.refs.includes(ref))
      }
      const simulation = rows.filter((s) => s.level === 'emulate')
      if (format === 'e2m1') {
        assert.equal(simulation.length, 0)
        assert(direct[0].refs.includes('v-h-triton-fp4'))
        assert.match(direct[0].scale!, /无块缩放因子/)
      } else if (format.startsWith('mx')) {
        assert.equal(simulation.length, 1)
        const [op] = simulation
        assert(op.refs.includes('v-h-triton-upcast') && op.refs.includes('v-h-triton-lowering'))
        assert.match(op.detail, /BF16.*FP16.*拒绝两侧/)
        assert.match(op.scale!, /32.*E8M0/)
        assert.match(op.layout!, /二维.*K 维打包/)
      } else {
        assert.equal(simulation.length, 1)
        assert(simulation[0].refs.includes('v-h-triton-mmac'))
        assert.match(simulation[0].detail, /两侧转换为 FP16/)
      }
    }
    assert.equal(supports(native, 'nvfp4').length, 0)
  }
})

test('gfx906 和 gfx926 不继承 gfx928 的后端排除结论', () => {
  for (const id of ['z100', 'z100l', 'z100l-16', 'z100sm', 'k100', 'k100-64']) {
    const native = projectDevice(D[id], 'native')
    for (const format of ['e4m3fn', 'e5m2', 'bf16', 'mxfp8', 'mxfp4', 'e2m1']) {
      assert(!supports(native, format).some((s) => s.level === 'no'), id + ' ' + format)
    }
    assert(!D[id].support.some((s) => s.refs.includes('v-h-triton-pass')))
  }
})

test('修订记录与新增代码来源均能回溯至板卡和固定提交', () => {
  for (const change of instructionChanges) {
    assert.equal(D[change.id].updated, change.date)
    assert(hygonTargetFor(change.id)!.refs.every((r) => change.refs.includes(r)))
    assert(change.refs.every((r) => S[r]))
  }
  for (const key of [
    'ck-target',
    'ck-dot',
    'ck-mmac',
    '936-f8',
    'humming-mmac',
    'humming-mx',
    'isa-features',
    '938-fp4',
    'triton-family',
    'triton-pass',
    'triton-mmac',
    'triton-fp4',
    'triton-upcast',
    'triton-lowering',
  ]) {
    const source = S['v-h-' + key]
    assert.equal(source.checked, '2026-12-30')
    assert.match(source.url, /^https:\/\/github\.com\/HYGON-AI\/[^/]+\/blob\/[0-9a-f]{40}\/.+#L\d+(-L\d+)?$/)
    assert(source.url.includes('/blob/' + source.version))
  }
})
