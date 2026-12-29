import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, devices } from '../src/catalog'
import { matrixRows, matrixVariants, visibleMatrixRows } from '../src/matrixRows'
import type { Device, Support } from '../src/model'

const model = (name: string) => devices.filter((d) => d.name === name)
const v100 = model('V100')

test('V100 四个版本只占一行，保留首次出现位置、组内排序和原始记录', () => {
  const rows = [v100[2], D.t4, v100[1], v100[3], v100[0]]
  const before = structuredClone(rows)
  const groups = matrixRows(rows)
  assert.deepEqual(groups, [[v100[2], v100[1], v100[3], v100[0]], [D.t4]])
  assert.equal(groups[0][0], v100[2])
  assert.deepEqual(rows, before)
  assert.deepEqual(matrixRows([]), [])
  assert.equal(matrixVariants(v100), 'SXM2 / PCIe · 16 / 32 GB')
  assert.equal(matrixVariants(v100.filter((d) => d.memory === 32)), 'SXM2 / PCIe · 32 GB')
})

test('容量摘要保留实际版本组合，不给 SXM2 添加 PCIe 独有的容量', () => {
  assert.equal(matrixVariants(model('P100')), 'SXM2 · 16 GB，PCIe · 12 / 16 GB')
  assert.equal(matrixVariants([v100[0], v100[3]]), 'SXM2 · 32 GB，PCIe · 16 GB')
  assert.equal(matrixVariants(model('Gaudi 3')), 'HL-325L · OAM 2.0，HL-338 · PCIe')
  assert.equal(
    matrixVariants(model('昇腾 310B')),
    '200I A2 · 20 TOPS · 4 / 8 / 12 GB，200I A2 · 8 TOPS · 4 GB',
  )
})

test('支持条件、指令、不同精度或证据的任一差异都阻止合并', () => {
  const changes: Partial<Support>[] = [
    { format: 'bf16' },
    { level: 'conditional' },
    { input: 'FP16' },
    { acc: 'FP32' },
    { operation: '转换' },
    { output: 'FP16' },
    { detail: '有前提' },
    { refs: ['nv-mig'] },
    { instruction: 'mma' },
    { layout: '行主序' },
    { software: 'CUDA 12' },
    { scale: 'E8M0' },
  ]
  for (const change of changes) {
    const other = structuredClone(v100[1])
    Object.assign(other.support[0], change)
    assert.equal(matrixRows([v100[0], other]).length, 2, JSON.stringify(change))
  }
  assert.equal(matrixRows(model('H800')).length, 3)
  assert.equal(D['h100-sxm-94'].status, '有公开记录')
  assert.equal(matrixRows(model('H100')).length, 4)
  assert.equal(matrixRows(model('昇腾 910B')).length, 4)
})

test('仅字段顺序、操作顺序及来源顺序不同仍可合并，厂商、型号、平台或软件不同则分行', () => {
  const other = structuredClone(v100[1])
  other.support = other.support.reverse().map(({ format, refs, ...fields }) => ({
    ...fields,
    refs: refs.reverse(),
    format,
  }))
  other.software.reverse()
  assert.equal(matrixRows([v100[0], other]).length, 1)
  const changes: Partial<Device>[] = [
    { vendor: 'AMD' },
    { family: 'A 系列' },
    { name: 'V100S' },
    { arch: 'ampere' },
    { chip: 'GV102' },
    { cc: '7.5' },
    { status: '路线图' },
    { software: [] },
  ]
  for (const change of changes)
    assert.equal(matrixRows([v100[0], { ...other, ...change }]).length, 2, JSON.stringify(change))
})

test('没有支持记录、只有待核实结论或无来源时不能推断为相同', () => {
  const row = v100[0].support[0]
  const cases: Support[][] = [[], [{ ...row, level: 'unknown' }], [{ ...row, refs: [] }]]
  for (const support of cases)
    assert.equal(matrixRows(v100.map((d) => ({ ...d, support }))).length, v100.length)
})

test('按显存排序时只合并排序值相同的版本，保留 16、24、32 GB 次序', () => {
  const middle = { ...D.t4, memory: 24 }
  const rows = [v100[1], v100[3], middle, v100[0], v100[2]]
  const groups = matrixRows(rows, (d) => d.memory)
  assert.deepEqual(groups, [[v100[1], v100[3]], [middle], [v100[0], v100[2]]])
  assert.equal(matrixRows(rows, (d) => d.name).length, 2)
})

test('暂时隐藏只改变可见成员，保留展开键、相邻组和还原顺序', () => {
  const groups = matrixRows([...v100, D.t4])
  const before = visibleMatrixRows(groups, new Set())
  const hidden = new Set([v100[0].id, v100[1].id])
  const remaining = visibleMatrixRows(groups, hidden)
  assert.equal(remaining[0].key, before[0].key)
  assert.deepEqual(remaining[0].members, v100.slice(2))
  assert.equal(matrixVariants(remaining[0].members), 'PCIe · 16 / 32 GB')
  hidden.add(v100[2].id)
  assert.deepEqual(visibleMatrixRows(groups, hidden)[0].members, [v100[3]])
  hidden.add(v100[3].id)
  assert.deepEqual(visibleMatrixRows(groups, hidden), [before[1]])
  hidden.clear()
  assert.deepEqual(visibleMatrixRows(groups, hidden), before)
})
