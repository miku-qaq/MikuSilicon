import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S, devices } from '../src/catalog'
import { releaseTime, timeLabel, timeNote, validTime, compareTime, before } from '../src/chronology'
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
    ['h20', '2024-08'],
    ['h20-141', '2025-05'],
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

test('季度与其他精度按同一时间轴比较，未知项和部分日期在各自区间内置后', () => {
  const dates = [
    '2024',
    '2023-Q3',
    '2023-09',
    '2023-01',
    '2023',
    '2023-08-02',
    '2023-Q4',
    '2023-08',
    '2023-10',
    '2023-09-30',
  ]
  assert(dates.every(validTime))
  for (const bad of ['2023-Q0', '2023-Q5', '2023-Q01', '2023-Q2-02', '2023-02-29']) assert(!validTime(bad))
  assert.deepEqual(
    [...dates].sort((a, b) => compareTime(a, b)),
    [
      '2023-01',
      '2023-08-02',
      '2023-08',
      '2023-09-30',
      '2023-09',
      '2023-Q3',
      '2023-10',
      '2023-Q4',
      '2023',
      '2024',
    ],
  )
  assert.deepEqual(
    [...dates].sort((a, b) => compareTime(a, b, true)),
    [
      '2024',
      '2023-10',
      '2023-Q4',
      '2023-09-30',
      '2023-09',
      '2023-08-02',
      '2023-08',
      '2023-Q3',
      '2023-01',
      '2023',
    ],
  )
  assert(before('2023-Q2', '2023-07'))
  assert(!before('2023-Q3', '2023-09-12'))
  assert(!before('2023-07', '2023-Q3'))
  for (const desc of [true, false]) assert(compareTime(undefined, '2023', desc) > 0)
})

test('指定正式发布不借用公布、上市、供货、型号与配置记录', () => {
  const x = {
    date: '2022',
    documentedBy: '2022-04',
    modelDocumentedBy: '2021-10',
    launch: '2023',
    supply: '2024',
  }
  assert.equal(timeLabel(x, 'released'), '正式发布待核实')
  assert.equal(timeLabel(x, 'announced'), '公布 2022')
  assert.equal(timeLabel(x, 'launch'), '上市 2023')
  assert.equal(timeLabel(x, 'supply'), '供货 2024')
  assert.equal(timeLabel({ modelDocumentedBy: '2021', documentedBy: '2023' }), '公开记录 2023')
  assert.equal(timeLabel({ modelDocumentedBy: '2021' }), '型号记录 2021')
  assert.equal(timeLabel(D['dcu-2'], 'released'), '正式发布 2023 年第 3 季度')
  assert.equal(timeLabel(D['ascend-910'], 'released'), '正式发布 2019-08-23')
  assert.equal(timeLabel(D['ascend-910'], 'announced'), '公布 2018-10-10')
  assert.equal(timeLabel(D.mi300x, 'released'), '正式发布 2023-12-06')
  assert.equal(timeLabel(D.mi300x, 'announced'), '公布 2023-06-13')
  assert.equal(timeLabel(D.mi325x), '公布 2024-10-10')
  assert.equal(D.mi325x.modelDocumentedBy, '2024-06-02')
})

test('正式发布时间必须有对应厂商材料，产品时间不借用机架和集群交付时间', () => {
  for (const d of devices.filter((d) => d.released)) {
    assert(
      d.evidence?.released?.some((id) => S[id].org.includes(d.vendor)),
      d.id,
    )
  }
  for (const id of ['dcu-3', 'ascend-910c', 'mtt-s5000']) {
    assert.equal(D[id].supply, undefined)
    assert.equal(timeLabel(D[id], 'supply'), '实际供货待核实')
    assert(D[id].documentedBy)
  }
})
