import assert from 'node:assert/strict'
import test from 'node:test'
import {
  D,
  F,
  G,
  S,
  comparable,
  matches,
  search,
  sourceIds,
  targets,
  products,
  supports,
} from '../src/catalog'
import { matrixCoverage } from '../src/coverageCounts'
import { familyNotes, matrixMode, projection, targetOf, viewLabel, type ViewSupport } from '../src/matrixView'
import { operandPairs, validOperand, pairMatch } from '../src/operandPairs'
import { catalog, validate } from '../scripts/import'
import { buildApi } from '../scripts/api'

test('编译目标单独检索，工程名、推定映射和配置不会混为一谈', () => {
  assert.equal(targets.length, 8)
  for (const [q, id] of Object.entries({
    gfx938: 'gfx938',
    K200_AI: 'gfx92a',
    BW200: 'gfx936',
    BW1300_LC: 'gfx938',
    gfx948: 'gfx948',
  })) {
    assert.equal(search(q)[0].href, '/targets/' + id, q)
  }
  assert.equal(search('MXHiF4')[0].href, '/formats/hifloat4')
  assert(!F.e1m2.aliases?.includes('MXHiF4'))
  assert.deepEqual(G.gfx938.mappings.map((m) => m.device).sort(), ['bw1100', 'bw1100-96', 'bw1102'])
  assert.equal(targets.flatMap((t) => t.mappings).length, 14)
  for (const id of ['gfx92a', 'gfx946', 'gfx948']) assert.equal(G[id].mappings.length, 0)
  for (const id of ['bw10', 'hygon-s1000', 'hygon-s2000', 'hygon-s4000'])
    assert.equal(targetOf(D[id]), undefined)
  assert(G.gfx946.facts.some((f) => f.value.includes('v_mmac_scale')))
  assert(!D.gfx946 && !D.gfx92a)
  for (const t of targets) {
    assert(t.facts.every((f) => f.refs?.length))
    assert(sourceIds(t).every((id) => S[id].url.startsWith('https://')))
  }
})
test('错误目标映射、来源缺失和检索漏项会阻止导入', () => {
  const broken = structuredClone(catalog)
  broken.targets
    .find((t) => t.id === 'gfx946')!
    .mappings.push({ device: 'hygon-s4000', refs: ['unverified'] })
  broken.entries = broken.entries.filter((e) => e.href !== '/targets/gfx948')
  const errors = validate(broken).join(' ')
  for (const text of ['设备映射不一致', '引用失效', '检索漏项 gfx948']) assert(errors.includes(text), errors)
})
test('三种范围共用支持判定，点积、转换、模拟与缩放因子不能作为普通矩阵乘数', () => {
  assert.equal(matrixMode('not-valid'), 'all')
  for (const d of comparable) {
    assert.equal(projection(d, 'all'), d)
    const h = projection(d, 'hardware'),
      m = projection(d, 'native')
    assert(h.support.every((s) => !['emulate', 'store'].includes(s.level)))
    assert(m.support.every((s) => ['matrix', 'no', 'unknown'].includes(s.level)))
    assert(!m.support.some((s) => s.level === 'matrix' && F[s.format].family === '缩放因子'))
    for (const s of m.support as ViewSupport[]) {
      assert(s.proof && s.refs.every((id) => !!S[id]))
      if (s.level === 'matrix') assert(matches(h, [s.format], true, ''), d.id + ' ' + s.format)
    }
  }
  const positive = (id: string, f: string) =>
    (['native', 'hardware', 'all'] as const).map((mode) => matches(projection(D[id], mode), [f], true, ''))
  assert.deepEqual(positive('z100sm', 'fp16'), [false, true, true])
  assert.deepEqual(positive('z100l', 'e4m3fn'), [false, false, true])
  assert.deepEqual(positive('bw100', 'e4m3fn'), [false, false, true])
  assert.deepEqual(positive('bw1100', 'e4m3fn'), [true, true, true])
  assert.deepEqual(positive('bw1100', 'mxfp8'), [false, false, true])
  assert.deepEqual(positive('ascend-950dt', 'e2m1'), [false, true, true])
  assert.deepEqual(positive('b200', 'e2m1'), [true, true, true])
  assert.equal(viewLabel(supports(projection(D.k100, 'native'), 'fp16')[0]), '点积')
  assert.equal(viewLabel(supports(projection(D['ascend-950dt'], 'native'), 'e2m1')[0]), '仅缩放')
  assert(!projection(D['enflame-s60'], 'native').support.some((s) => s.operation?.includes('vLLM')))
})
test('海光整机旁证、单芯片设计值和未知编码分列，原生统计不受额外旁证影响', () => {
  const s4 = projection(D['hygon-s4000'], 'native'),
    s2 = projection(D['hygon-s2000'], 'native')
  assert.equal(viewLabel(supports(s4, 'bf16')[0]), '整机合列')
  assert(!matches(s4, ['bf16', 'e4m3fn', 'e5m2', 'mxfp8', 'e2m1'], false, ''))
  assert.equal(viewLabel(supports(s4, 'nvfp4')[0]), '设计指标')
  assert.equal(operandPairs(D['hygon-s4000']).length, 0)
  assert.equal(s2.memory, undefined)
  assert(familyNotes(s2)[0].refs.every((id) => S[id]))
  assert.equal(familyNotes(s4).length, 1)
  const rows = [s4, s2, projection(D.k100, 'native'), projection(D['ascend-960dt'], 'native')]
  const { totals, known, total } = matrixCoverage(rows, ['fp16', 'bf16', 'nvfp4', 'e4m3fn'])
  assert.deepEqual([total, known, totals.path, totals.partial], [12, 2, 2, 2])
})
test('具名指令筛选和冲突隔离到相同条件，不把相反的结论合成正例', () => {
  for (const id of ['ascend-910b1', 'ascend-910c']) {
    const results = supports(projection(D[id], 'native', 'Mmad'), 'e4m3fn')
    assert.equal(results[0]?.level, 'no')
    assert(results[0]?.refs.includes('v-asc-c-mmad'))
  }
  for (const d of comparable)
    assert(!projection(d, 'native').support.some((s) => F[s.format].family === '缩放因子'))
  assert(!projection(D.bw1100, 'native', 'MMAC').support.some((s) => s.format === 'e4m3fn'))
  assert.equal(operandPairs(D.bw1100, 'LIT MMAC').length, 4)
  assert.equal(projection(D['hygon-s4000'], 'native', 'Mmad').support.length, 0)
  const raw = D.bw1100
  const yes = raw.support.find((s) => s.format === 'e4m3fn' && s.level === 'matrix')!
  const bad = { ...raw, support: [yes, { ...yes, level: 'no' as const, detail: '同条件冲突' }] }
  const record = projection(bad, 'native')
  assert(!matches(record, ['e4m3fn'], true, ''))
  assert.equal(viewLabel(record.support[0]), '证据冲突')
  assert.equal(operandPairs(bad).length, 0)
  assert(!matches(projection(bad, 'hardware'), ['e4m3fn'], true, ''))
  const second = { ...bad, support: [...bad.support, { ...yes, instruction: 'independent' }] }
  assert(matches(projection(second, 'native'), ['e4m3fn'], true, ''))
  assert(!matches(projection(second, 'native', yes.instruction), ['e4m3fn'], true, ''))
  assert(matches(projection(second, 'native', 'independent'), ['e4m3fn'], true, ''))
})
test('查询保留四种普通 FP8 组合、带缩放 FP4 的两侧分组以及方向限制', () => {
  const all = comparable.flatMap((d) => operandPairs(d))
  const select = (lhs: string, rhs: string, scaling: string) =>
    all.filter((p) => pairMatch(p, { lhs, rhs, scaling }))
  for (const id of ['bw1100', 'bw1100-96', 'bw1102']) {
    const fp = operandPairs(D[id]).filter((p) => p.instruction === 'LIT MMAC')
    assert.equal(fp.length, 4)
    assert.deepEqual(fp.map((p) => p.left + '/' + p.right).sort(), [
      'e4m3fn/e4m3fn',
      'e4m3fn/e5m2',
      'e5m2/e4m3fn',
      'e5m2/e5m2',
    ])
    assert(
      fp.every(
        (p) =>
          p.acc === 'FP32' &&
          p.output === 'FP32' &&
          !p.leftScheme &&
          !p.rightScheme &&
          p.refs.includes('v-h-f8'),
      ),
    )
  }
  assert(!select('e2m1', 'e2m1', 'none').some((p) => D[p.device].vendor === '华为'))
  assert(select('e1m2', 'e2m1', 'mxfp4').some((p) => p.device === 'ascend-950pr'))
  const hh = select('e1m2', 'e1m2', 'e1m2-e8m0').find((p) => p.device === 'ascend-950pr')
  assert(hh && hh.leftScheme === hh.rightScheme && hh.scale?.includes('E8M0'))
  assert(!select('e1m2', 'e1m2', 'mxfp4').length)
  assert(!validOperand('e1m2', 'mxfp4'))
  assert(!validOperand('e2m1', 'e1m2-e8m0'))
  assert(select('int8', 'int4', 'none').some((p) => p.device === 'ascend-960dt' && p.scope === 'plan'))
  assert(!select('int4', 'int8', 'none').some((p) => p.device === 'ascend-960dt'))
  assert(!select('e2m1', 'e2m1', 'nvfp4').some((p) => D[p.device].vendor === '海光'))
  assert(select('e2m1', 'e2m1', 'none').some((p) => p.device === 'rubin-gpu'))
  assert.equal(operandPairs(D['k100-ai']).filter((p) => ['int4', 'e4m3fn'].includes(p.left)).length, 0)
  for (const p of all) {
    assert(p.refs.length && p.refs.every((r) => S[r]))
    assert(validOperand(p.left, p.leftScheme) && (!p.leftScheme || p.scale))
    assert(validOperand(p.right, p.rightScheme) && (!p.rightScheme || p.scale))
    assert(!['store', 'emulate', 'unknown'].includes(p.instruction))
  }
})
test('CDNA 4 与 Blackwell 的混合输入只来自独立类型字段，旧架构不继承', () => {
  const low = ['e4m3fn', 'e5m2', 'e2m3', 'e3m2', 'e2m1']
  for (const id of ['mi355x', 'rtx-5090', 'b200']) {
    const rows = operandPairs(D[id]).filter((p) => low.includes(p.left) && low.includes(p.right))
    for (const scaling of ['none', 'block']) {
      const set = new Set(
        rows.filter((p) => pairMatch(p, { lhs: '', rhs: '', scaling })).map((p) => p.left + '/' + p.right),
      )
      assert.equal(set.size, 25)
    }
    const mixed = rows.find((p) => p.left === 'e2m1' && p.right === 'e5m2' && p.leftScheme === 'mxfp4')
    assert.equal(mixed?.rightScheme, 'mxfp8')
    assert(mixed?.refs.includes(id === 'mi355x' ? 'v-cdna-isa4' : 'nv-ptx'))
  }
  assert(!operandPairs(D['h100-sxm']).some((p) => p.left === 'e2m1'))
  assert(!operandPairs(D.mi300x).some((p) => p.left === 'e4m3fn'))
})
test('站点与机器接口共用同一份矩阵投影和目标关联', () => {
  const files = buildApi()
  const rows = JSON.parse(files.get('matrix.json')!).items
  assert.equal(rows.length, comparable.length)
  for (const row of rows) {
    assert.deepEqual(row.native, JSON.parse(JSON.stringify(projection(D[row.id], 'native').support)))
    assert.deepEqual(row.hardware, JSON.parse(JSON.stringify(projection(D[row.id], 'hardware').support)))
  }
  assert.equal(products.filter((d) => d.vendor === '海光' && targetOf(d)).length, 14)
  assert.equal(JSON.parse(files.get('devices/bw1100.json')!).compileTarget, 'gfx938')
  assert(!JSON.parse(files.get('devices/hygon-s4000.json')!).compileTarget)
})
