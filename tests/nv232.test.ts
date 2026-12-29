import assert from 'node:assert/strict'
import test from 'node:test'
import { D, S } from '../src/catalog'
import { devices } from '../src/data/nvidia'

test('NVIDIA 主要规格均有单独来源，不借用整卡引用列表', () => {
  for (const d of devices) {
    for (const key of [
      'memory',
      'bandwidth',
      'power',
      'memoryType',
      'bus',
      'chip',
      'link',
      'duplexGBs',
    ] as const) {
      if (d[key] === undefined) continue
      const proof = d.evidence?.[key]
      assert(proof?.length, d.id + '.' + key)
      for (const id of proof) assert(S[id], id)
      if (d.refs.length > 1) assert.notDeepEqual(proof, d.refs, d.id + '.' + key)
    }
  }
})

test('T4 与 L4 分别取白皮书同一张表的独立数值，早期 T4 资料可追溯', () => {
  assert.deepEqual([D.t4.bandwidth, D.l4.bandwidth], [320, 300])
  assert.deepEqual(D.t4.evidence?.bandwidth, ['nv-ge'])
  assert(D.t4.notes?.some((n) => n.value.includes('300 GB/s') && n.value.includes('320+ GB/s')))
})

test('PCI 对照限于驱动中的具体产品，桌面与移动产品不可串用', () => {
  for (const [id, chip] of Object.entries({
    t4: 'TU104',
    'rtx-a5000': 'GA102',
    a10: 'GA102',
    'rtx-a4000': 'GA104',
    l40s: 'AD102',
    'rtx-5090': 'GB202',
  })) {
    assert.equal(D[id].chip, chip)
    assert.deepEqual(D[id].evidence?.chip, ['nv-linux-ids', 'nv-pci-chip'])
    assert(!D[id].evidence?.cc?.includes('nv-pci-chip'))
  }
  for (const id of ['p100-pcie-16', 'p100-pcie-12']) assert.equal(D[id].bus, 'PCIe 3.0 ×16')
  assert.equal(D['p100-sxm'].bus, 'SXM2')
  assert.equal(D['rtx-4090'].bus, 'PCIe 4.0')
  assert.equal(D['rtx-pro-6000-server'].bus, 'PCIe 5.0 ×16')
  assert.equal(D['rtx-pro-6000-server'].bandwidth, 1597)
  assert.equal(D['rtx-pro-6000'].bandwidth, 1792)
})

test('同系列和同容量不互借参数', () => {
  assert.equal(D['h20-141'].memoryType, 'HBM3e')
  assert.deepEqual(D['h20-141'].evidence?.memoryType, ['nv-h20-pliops'])
  assert.equal(D.h20.memoryType, 'HBM3')
  assert.equal(D['h20-141'].power, undefined)
  assert.equal(D['h100-sxm-94'].bandwidth, undefined)
  assert(D['h100-sxm-94'].specs?.some((s) => s.label.includes('BUBB') && s.value.includes('90 GB')))
  for (const id of ['a800-sxm-80', 'a800-pcie-80']) {
    assert.equal(D[id].memoryType, undefined)
    assert.equal(D[id].evidence?.memoryType, undefined)
  }
  assert.deepEqual(D['rubin-gpu'].evidence?.bandwidth, ['nv-hgx', 'nv-rubi'])
  assert.equal(D['rubin-gpu'].bandwidth, 22000)
  assert.equal(D['rubin-gpu'].duplexGBs, 3600)
  assert.equal(D['rubin-cpx'].bandwidth, undefined)
})

test('按 CUDA 编程指南表 36 回归 Tensor Core 输入类别，限定已识别的 CC', () => {
  const formats: Record<string, string> = {
    '7.5': 'fp16 int4 int8',
    '8.0': 'bf16 fp16 fp64 int4 int8 tf32',
    '8.6': 'bf16 fp16 int4 int8 tf32',
    '8.9': 'bf16 fp16 fp8 int4 int8 tf32',
    '9.0': 'bf16 fp16 fp64 fp8 int8 tf32',
    '10.0': 'bf16 fp16 fp4 fp6 fp64 fp8 int8 tf32',
    '10.3': 'bf16 fp16 fp4 fp6 fp8 int8 tf32',
    '10.7': 'bf16 fp16 fp4 fp6 fp64 fp8 tf32',
    '12.0': 'bf16 fp16 fp4 fp6 fp8 int8 tf32',
  }
  for (const d of devices) {
    if (!d.cc || !formats[d.cc]) continue
    const inputs = new Set(d.support.filter((s) => s.level === 'matrix').map((s) => s.format))
    const classes = ['bf16', 'fp16', 'fp64', 'int4', 'int8', 'tf32'].filter((x) => inputs.has(x))
    if (inputs.has('e4m3fn') && inputs.has('e5m2')) classes.push('fp8')
    if (inputs.has('e2m3') && inputs.has('e3m2')) classes.push('fp6')
    if (inputs.has('e2m1')) classes.push('fp4')
    assert.equal(classes.sort().join(' '), formats[d.cc], d.id)
  }
})
