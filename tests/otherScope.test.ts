import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, plans, products } from '../src/catalog'
import { scopeOf } from '../src/scope'

test('预告可保留明确公布的容量，不把工程预估登记为量产峰值', () => {
  for (const id of [
    'b100',
    'rubin-cpx',
    'rubin-ultra',
    'mi430x',
    'mi440x',
    'mi500',
    'ascend-960dt',
    'ascend-960pr',
    'ascend-970',
    'ascend-980',
  ]) {
    const d = D[id]
    assert.equal(scopeOf(d), 'plan', id)
    assert(plans.includes(d) && !products.includes(d), id)
    assert.equal(d.memory, id === 'rubin-cpx' ? 128 : undefined, id)
    assert.equal(d.power, undefined, id)
    assert.deepEqual(d.peaks, [], id)
  }
  assert.equal(scopeOf(D.br2xx), 'series')
  assert(!plans.includes(D.br2xx) && !products.includes(D.br2xx))
  assert.equal(scopeOf(D.br100), 'configuration')
})

test('区分 GPU、SoC、整卡和论文中的部署配置', () => {
  for (const id of ['rubin-gpu', 'ascend-310', 'ascend-910', 'ascend-950pr', 'ascend-950dt']) {
    assert.equal(scopeOf(D[id]), 'chip', id)
    assert(products.includes(D[id]), id)
  }
  for (const id of ['atlas-350', 'ascend-910c', 'ascend-910b4', 'ascend-310p', 'mi300a']) {
    assert.equal(scopeOf(D[id]), 'configuration', id)
  }
  assert.equal(D['ascend-950pr'].memory, 128)
  assert.equal(D['atlas-350'].memory, 112)
  assert.equal(D['ascend-310'].memory, undefined)
  assert.equal(D['ascend-310p'].memory, 24)
})

test('同型号更换模块、接口或厂商配置时不复制功耗和峰值', () => {
  const sxm = D['h100-sxm-94']
  assert.equal(sxm.memory, D['h100-nvl'].memory)
  assert.equal(sxm.power, undefined)
  assert.deepEqual(sxm.peaks, [])
  assert.equal(D['h100-nvl'].power, 400)
  assert.equal(D.b300.memory, 288)
  assert.equal(D['b300-dell'].memory, 270)
  assert.deepEqual(D['b300-dell'].peaks, [])
  assert.equal(D.gaudi3.power, 900)
  assert.equal(D['gaudi3-pcie'].power, 600)
  assert.deepEqual(D['gaudi3-pcie'].peaks, [])
})
