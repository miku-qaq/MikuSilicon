import { specFields } from '../src/specFields'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { catalog, rebuild, validate, type Catalog } from '../scripts/import'

function rejects(mutate: (data: Catalog) => void, message: RegExp) {
  const fixture = structuredClone(catalog)
  mutate(fixture)
  assert.match(validate(fixture).join('\n'), message)
}
test('当前资料通过关系、日期、单位与证据检查', () => assert.deepEqual(validate(catalog), []))
test('重复实体、无效关联与资料缺项被阻止', () => {
  rejects((c) => c.devices.push({ ...c.devices[0] }), /变体 ID 缺失或重复/)
  rejects((c) => c.devices.push({ ...c.devices[0], id: 'x-copy' }), /型号与变体组合/)
  rejects((c) => {
    c.devices[0].arch = 'no-arch'
  }, /架构失效/)
  rejects((c) => {
    c.arches[0].previous = c.arches[0].id
  }, /架构成环/)
  rejects((c) => {
    c.devices[0].refs = []
  }, /缺少来源/)
  rejects((c) => {
    c.sources[0].url = 'file:private'
  }, /URL 无效/)
  rejects((c) => {
    c.sources[0].version = ''
  }, /缺标题、机构或版本/)
  rejects((c) => {
    c.terms[0].href = '/hardware/no-variant'
  }, /关联链接失效/)
  rejects((c) => {
    c.entries = c.entries.filter((e) => e.href !== '/formats/nvfp4')
  }, /检索漏项/)
  rejects((c) => {
    c.changes[0].reason = ''
  }, /变更缺少差异或理由/)
})
test('不完整日期按已知粒度比较，状态、日期和单位冲突有明确诊断', () => {
  rejects((c) => {
    c.devices.find((d) => d.id === 'a800-active')!.documentedBy = '2023-13'
  }, /日期无效/)
  rejects((c) => {
    delete c.devices.find((d) => d.id === 'a800-active')!.evidence!.documentedBy
  }, /公开记录缺少独立来源/)
  rejects((c) => {
    c.devices.find((d) => d.id === 'a800-active')!.date = '2024'
  }, /公开记录早于公布日期/)
  const fixture = structuredClone(catalog)
  Object.assign(fixture.devices[0], {
    status: '已上市',
    date: '2024',
    launch: '2024-02-29',
    supply: '2024-03',
  })
  const d = fixture.devices[0]
  d.evidence = { ...d.evidence, launch: d.refs, supply: d.refs }
  assert.deepEqual(validate(fixture), [])
  rejects((c) => {
    c.devices[0].date = '2025-02-29'
  }, /日期无效/)
  rejects((c) => {
    c.devices[0].launch = '2010-02'
  }, /早于公开日期/)
  rejects((c) => {
    Object.assign(c.devices[0], { status: '路线图', launch: '2025' })
  }, /状态与实际/)
  rejects((c) => {
    c.devices[0].memory = 0
  }, /必须为正值/)
  rejects((c) => {
    Object.assign(c.devices[0], { memory: 20, memoryUnit: 'GiB' })
  }, /单位冲突/)
  rejects((c) => {
    Object.assign(c.devices.find((d) => d.peaks.length)!.peaks[0], { unit: 'PFLOP\/s' })
  }, /单位冲突/)
  rejects((c) => {
    c.devices.find((d) => d.peaks.length)!.peaks[0].value = NaN
  }, /数值或计算口径无效/)
})
test('未细分 FP8、重复结论、指向缺失资料的证据及缩放定义错误不会入库', () => {
  rejects((c) => {
    c.devices[0].support[0].format = 'fp8'
  }, /禁止使用未细分/)
  rejects((c) => {
    c.devices[0].support[0].refs = ['bad-source']
  }, /引用失效/)
  rejects((c) => {
    c.devices[0].support.push({ ...c.devices[0].support[0], level: 'unknown' })
  }, /支持状态冲突/)
  rejects((c) => {
    c.devices[0].evidence = { ...c.devices[0].evidence, supply: ['bad-source'] }
  }, /引用失效/)
  rejects((c) => {
    c.formats.find((f) => f.id === 'nvfp4')!.block = 32
  }, /缩放方案与实验冲突/)
  rejects((c) => {
    c.formats.find((f) => f.id === 'mxint8')!.element = 'fp64'
  }, /元素编码失效/)
  rejects((c) => {
    c.formats.find((f) => f.id === 'fp32')!.bits = 64
  }, /位宽与编码器冲突/)
})
test('独立目录连续重建，检查 SQLite 外键、全文查询和坏输入保护', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mikusilicon-catalog-'))
  const path = join(dir, 'catalog.sqlite')
  try {
    rebuild(catalog, dir)
    const first = readFileSync(path)
    const index = readFileSync(join(dir, 'search.json'), 'utf8')
    assert.deepEqual(JSON.parse(index), catalog.entries)
    const db = new DatabaseSync(path, { readOnly: true })
    try {
      const active = db.prepare("SELECT announced, documented_by FROM variant WHERE id = 'a800-active'").get()
      assert.equal(active?.announced, null)
      assert.equal(active?.documented_by, '2023-08')
      const generation = db.prepare("SELECT announced,released FROM variant WHERE id='dcu-2'").get()
      assert.equal(generation?.announced, '2023-Q3')
      assert.equal(generation?.released, '2023-Q3')
      const card = db
        .prepare("SELECT announced,released,model_documented_by,documented_by FROM variant WHERE id='bw1000'")
        .get()
      assert.deepEqual(
        { ...card },
        { announced: null, released: null, model_documented_by: '2025-12-09', documented_by: '2026-02-04' },
      )
      assert.equal(db.prepare('PRAGMA user_version').get()?.user_version, 4)
      assert.equal(db.prepare('SELECT COUNT(*) n FROM hardware_product').get()?.n, 116)
      assert.equal(db.prepare('SELECT count(*) n FROM compile_target').get()?.n, 8)
      assert.equal(db.prepare('SELECT count(*) n FROM target_variant').get()?.n, 14)
      assert.equal(
        db
          .prepare(
            "SELECT count(*) n FROM operand_pair WHERE variant_id='bw1100' AND left_format IN ('e4m3fn','e5m2') AND right_format IN ('e4m3fn','e5m2') AND left_scheme IS NULL AND right_scheme IS NULL",
          )
          .get()?.n,
        4,
      )
      assert.equal(
        db
          .prepare(
            "SELECT count(*) n FROM matrix_record WHERE mode='native' AND level IN ('convert','store','emulate','native')",
          )
          .get()?.n,
        0,
      )
      assert.equal(
        db
          .prepare(
            "SELECT count(*) n FROM operand_pair p WHERE NOT EXISTS (SELECT * FROM evidence e WHERE kind='operand_pair' AND e.entity_id=p.id)",
          )
          .get()?.n,
        0,
      )
      assert.equal(
        db.prepare("SELECT generation_id FROM hardware_product WHERE id='bw1000'").get()?.generation_id,
        'dcu-3',
      )
      assert.equal(
        db.prepare("SELECT generation_id FROM hardware_product WHERE id='k100-ai'").get()?.generation_id,
        'dcu-2',
      )
      assert.equal(
        db
          .prepare(
            "SELECT COUNT(*) n FROM hardware_product WHERE record_scope IN ('plan','series','generation')",
          )
          .get()?.n,
        0,
      )
      assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), [])
      assert.equal(db.prepare('SELECT COUNT(*) n FROM variant').get()?.n, catalog.devices.length)
      assert.equal(
        db.prepare('SELECT COUNT(*) n FROM support').get()?.n,
        catalog.devices.reduce((n, d) => n + d.support.length, 0),
      )
      assert.equal(db.prepare("SELECT COUNT(*) n FROM scheme_element WHERE scheme_id='mxfp8'").get()?.n, 2)
      assert.ok(db.prepare("SELECT 1 FROM search WHERE search MATCH 'NVFP4' AND href='/formats/nvfp4'").get())
      assert.ok(db.prepare("SELECT 1 FROM search WHERE search MATCH '混合精度'").get())
      assert.ok(
        db
          .prepare(
            "SELECT 1 FROM support s JOIN evidence e ON e.kind='support' AND e.entity_id=s.id JOIN source r ON e.source_id=r.id WHERE s.variant_id='b200' AND s.format_id='nvfp4'",
          )
          .get(),
      )
    } finally {
      db.close()
    }
    rebuild(catalog, dir)
    assert.deepEqual(readFileSync(path), first)
    const invalid = structuredClone(catalog)
    invalid.sources[0].url = 'not-a-url'
    assert.throws(() => rebuild(invalid, dir), /URL 无效/)
    assert.deepEqual(readFileSync(path), first)
    assert.equal(readFileSync(join(dir, 'search.json'), 'utf8'), index)
    assert.deepEqual(readdirSync(dir).sort(), ['catalog.sqlite', 'search.json'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('时间字段需独立证据，季度仅与不重叠的区间判断先后', () => {
  rejects((c) => {
    delete c.devices.find((d) => d.id === 'dcu-2')!.evidence!.released
  }, /released缺少独立来源/)
  rejects((c) => {
    c.devices.find((d) => d.id === 'dcu-2')!.released = '2023-Q5'
  }, /日期无效/)
  rejects((c) => {
    c.devices.find((d) => d.id === 'dcu-2')!.released = '2023-06-30'
  }, /正式发布早于公布日期/)
  rejects((c) => {
    delete c.devices.find((d) => d.id === 'bw1000')!.evidence!.modelDocumentedBy
  }, /modelDocumentedBy缺少独立来源/)
})

test('整卡资料不能代替规格字段引用，配置日期不得早于同一型号记录', () => {
  rejects((c) => {
    delete c.devices[0].evidence!.status
  }, /缺少状态依据/)
  for (const key of specFields) {
    rejects(
      (c) => {
        const d = c.devices.find((d) => d[key] !== undefined)!
        assert(d.refs.length)
        delete d.evidence![key]
      },
      new RegExp('/' + key + ' 缺少规格字段依据'),
    )
  }
  rejects((c) => {
    c.devices.find((d) => d.id === 'z100l-16')!.documentedBy = '2022'
  }, /配置记录早于型号记录/)
})
