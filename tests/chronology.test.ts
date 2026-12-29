import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, devices } from '../src/catalog'
import { releaseTime, timeLabel, timeNote } from '../src/chronology'
import { matrixRows } from '../src/matrixRows'

test('A800 按形态取驱动记录，保留发布日期为空和独立证据', () => {
  for (const [id, month, driver] of [
    ['a800-sxm-80', '2022-11', '525.53'],
    ['a800-pcie-80', '2022-11', '525.53'],
    ['a800-active', '2023-08', '535.104.05'],
  ]) {
    const d = D[id]
    assert.equal(d.date, undefined)
    assert.equal(d.launch, undefined)
    assert.equal(timeLabel(d), '公开记录 ' + month)
    const evidence = d.evidence!.documentedBy!.map((id) => S[id].url)
    assert(evidence.some((url) => url.endsWith(driver + '/README/supportedchips.html')))
    assert(evidence.some((url) => url.endsWith(driver + '/')))
  }
})

test('优先公布时间，缺失时只使用最早的可核实事件，计划和编辑时间均不参与', () => {
  const row = {
    documentedBy: '2023-08',
    launch: '2023-10',
    supply: '2023-09',
    expected: '2021',
    updated: '2026',
  }
  assert.equal(timeLabel({ ...row, date: '2022' }), '公布 2022')
  assert.equal(timeLabel(row), '公开记录 2023-08')
  assert.equal(timeLabel({ ...row, supply: '2023-04' }), '供货 2023-04')
  assert.equal(timeLabel({ ...row, launch: '2023-02-15' }), '上市 2023-02-15')
  assert.equal(
    timeLabel({ ...row, launch: undefined, supply: undefined, documentedBy: undefined }),
    '时间待核实',
  )
  assert.equal(timeNote([{ date: '2022' }]), '')
  assert.match(timeNote([{}, D['a800-active']]), /1 个变体时间待核实/)
})

test('NVIDIA 逐变体记录及上市时间可追溯，不借用其他配置的日期', () => {
  const gpu = devices.filter((d) => d.vendor === 'NVIDIA')
  assert.deepEqual(
    gpu.filter((d) => !releaseTime(d)).map((d) => d.id),
    [],
  )
  assert.equal(timeLabel(D['rtx-pro-5000-72']), '上市 2025-12-18')
  for (const [id, month] of [
    ['h20', '2024-02'],
    ['h20-141', '2024-11'],
    ['h100-sxm-94', '2023-03'],
    ['b300-dell', '2026-03'],
  ]) {
    assert.equal(D[id].date, undefined)
    assert.equal(timeLabel(D[id]), '公开记录 ' + month)
  }
})

test('矩阵按时间排序时，不合并同月不同事件或不同月份的同型号变体', () => {
  const first = { ...D['v100-pcie-32'], date: '2022-11' }
  const second = { ...first, id: 'other', date: undefined, documentedBy: '2022-11' }
  assert.equal(matrixRows([first, second], timeLabel).length, 2)
  assert.equal(matrixRows([first, { ...second, date: '2022-11' }], timeLabel).length, 1)
  assert.equal(matrixRows([first, { ...second, date: '2022-12' }], timeLabel).length, 2)
})
