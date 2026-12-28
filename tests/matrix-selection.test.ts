import { strict as assert } from 'node:assert'
import test from 'node:test'
import { families, formats } from '../src/catalog'
import { matrixSelection } from '../src/matrixSelection'

const all = families.flatMap((family) => formats.filter((f) => f.family === family).map((f) => f.id))

test('普通入口固定全部列，旧的格式或指令链接仍跟随筛选', () => {
  assert.deepEqual(matrixSelection('', []), { columns: all, automatic: all, custom: true })
  const subset = ['nvfp4', 'unknown', 'bf16', 'nvfp4']
  assert.deepEqual(matrixSelection('', subset), {
    columns: ['bf16', 'nvfp4'],
    automatic: ['bf16', 'nvfp4'],
    custom: false,
  })
})

test('显式全选始终显示所有格式，切换能力筛选只更新自动列', () => {
  assert.deepEqual(matrixSelection('all', []), { columns: all, automatic: all, custom: true })
  assert.deepEqual(matrixSelection('all', ['nvfp4', 'bf16']), {
    columns: all,
    automatic: ['bf16', 'nvfp4'],
    custom: true,
  })
})

test('显式跟随在暂无筛选时仍保持自动模式', () => {
  assert.deepEqual(matrixSelection('auto', []), { columns: all, automatic: all, custom: false })
  assert.deepEqual(matrixSelection('auto', ['bf16']), {
    columns: ['bf16'],
    automatic: ['bf16'],
    custom: false,
  })
})

test('手动显示列与能力筛选互相独立，按矩阵顺序去重并忽略无效项', () => {
  const raw = 'nvfp4, HiFloat8,unknown,bf16,NVFP4,,'
  for (const subset of [[], ['bf16'], ['mxfp8']]) {
    assert.deepEqual(matrixSelection(raw, subset), {
      columns: ['bf16', 'hifloat8', 'nvfp4'],
      automatic: subset.length ? subset : all,
      custom: true,
    })
  }
})

test('手动全选与逐一指定单列均保留自定义模式，包括与自动列完全相同的情况', () => {
  for (const columns of [all, ...all.map((id) => [id])]) {
    const raw = columns.join(',')
    assert.deepEqual(matrixSelection(raw, columns), { columns, automatic: columns, custom: true })
    assert.deepEqual(matrixSelection(raw, ['fp16']).columns, columns)
  }
})

test('失效链接回退到自动显示，筛选列也失效时仍可查看全部精度', () => {
  const raw = ',  ,invalid,constructor,__proto__,'
  assert.deepEqual(matrixSelection(raw, []), { columns: all, automatic: all, custom: false })
  assert.deepEqual(matrixSelection(raw, ['fp32']), { columns: ['fp32'], automatic: ['fp32'], custom: false })
  assert.deepEqual(matrixSelection(raw, ['unknown']), { columns: all, automatic: all, custom: false })
})
