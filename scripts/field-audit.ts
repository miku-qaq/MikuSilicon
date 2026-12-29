import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { products, S, D } from '../src/catalog'
import { specFields } from '../src/specFields'
import { eventKeys } from '../src/chronology'
import { sourceReview } from '../src/sourceHealth'
const base = JSON.parse(readFileSync('docs/precision-priority-dbb3444.json', 'utf8')) as {
  vendor: string
  arch: string
  d: string
  f: string[]
  score: number
  partial: string[]
}[]
const checks: Record<string, string> = {
  'dcu-gen1':
    'h-z100-cugb h-z100-paddle h-zl-nodes h-dot|部署或点积示例不足以确认该型号的其他输入格式及其执行路径',
  'dcu-gen2': 'h-xla h-xla-paths h-926|型号表及目标分支只约束指定接口，不能外推其他格式或后缀',
  'k100-ai': 'h-xla h-xla-paths h-ai-log h-ai-z|枚举及 W4A8 部署没有证明该列的独立运算路径',
  'k100-64': 'h-k100-64-cluster h-xla-paths|启动 float16 不证明其他格式',
  'dcu-gen3':
    'h-dcgm h-xla h-xla-paths dcu-guide|设备表、驱动建议和部分目标开关未绑定该板型与该格式的实际调用',
  bw10: 'h-dcgm dcu-guide|设备号独立，驱动相同不能借用 BW100 编译目标或算力',
  'dcu-gen4': 'h-dc4-event h-dc4-models h-s4000-spec|发布报道不能代替逐型号规格，型号和规格候选页访问受阻',
  'gcu-4': 'l600 enflame-register|注册稿第 136 页仅提 FP8 大类，第 168 页未给数值，上市公告访问受阻',
  'gcu-3': 'gcu-awq gcu-s60 enflame-register|插件仅约束所列推理与量化路径',
  'gcu-2': 'gcu-t2|产品公告未细分所查输入编码及运算',
  'gcu-25': 'gcu-i20|推理公告缺少逐格式指令或算子表',
  'ascend-310': 'asc-ms310 asc-910-atlas|框架前端及型号记录不足以判断芯片原生能力',
  davinci: 'asc-910-release asc-910-atlas|FP16 与 INT8 峰值无法回答其余格式',
  'davinci-edge': 'mmad asc-product-map asc-200-guide|产品系列对照与 Mmad 参数表不覆盖所有接口',
  'davinci-b': 'mmad asc-hf32 asc-weight|HF32 与权重算子不能外推独立格式指令',
  'davinci-c': 'mmad asc-hf32 asc-weight|A3 系列接口未给出 910C 的独立格式证明',
  'davinci-3': 'mmad asc-weight da3|E2M1 输入及 MX 缩放条件不能证明 NVFP4 配方',
  'gaudi-2': 'g2 gaudi-inc gaudi-validated|MME、TPC 与插件验证机型不覆盖该项，未套用第三代',
  'gaudi-3': 'g3 gaudi-validated gaudi-loader|白皮书和验证模型只限定部分运算与部署',
  'gaudi3-pcie': 'g3pcie g3 gaudi-validated|同代插件没有给出 PCIe 卡独立结果',
  mluarch03: 'mlu370|张量峰值不能确定其他编码、累加与缩放',
  'biren-br100': 'br100|Hot Chips 34 第 16–17 页的 TF32+ 为 E8M15，不能当作标准 TF32，其他列也未取得对应证明',
  quyuan: 's4000|向量与张量峰值仅涉及所列精度',
  pinghu: 'torchada-mp31 mate-w4a8|W4A8 接口与 E2M1 不能单独确定块格式或其他编码',
  gcn: 'mi60-spec vega amd-prec|规格与后代 HIP 表不能证明该 GCN 型号的路径',
  rdna: 'rx57-spec amd-prec|后代 RDNA 表不覆盖初代',
  'cdna-5': 'mi450x mi455x cdna|已列峰值与架构表缺少对应 SKU 操作定义',
  AMD: 'amd-specs amd-prec amd-low-fp|ROCm 型号映射和 HIP 表未给出此型号该列的独立执行证明',
}
const formats = [
  'fp32',
  'tf32',
  'bf16',
  'fp16',
  'e4m3fn',
  'e5m2',
  'mxfp8',
  'nvfp4',
  'mxfp4',
  'hifloat8',
  'hifloat4',
]
const csv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\n') + '\n'
function report(name: string, rows: (string | number)[][]) {
  const file = 'docs/' + name + '.csv'
  if (process.argv.includes('--write')) writeFileSync(file, csv(rows))
  else assert(readFileSync(file, 'utf8') === csv(rows), file + ' 需复核')
}
const gaps = [
  ['厂商', '代际', '设备', '优先分', '字段', '原状态', '结论', '范围及原因', '核查或受阻来源', 'URL'],
]
for (const g of base) {
  const [keys, why] = (checks[g.d] || checks[g.arch] || checks[g.vendor]).split('|')
  const d = D[g.d]
  assert(d.vendor === g.vendor && d.arch === g.arch)
  for (const f of g.f) {
    const rows = d.support.filter((x) => x.format === f && x.level !== 'unknown')
    const ids = rows.length
      ? [...new Set(rows.flatMap((x) => x.refs))]
      : keys
          .split(' ')
          .concat(g.arch === 'mluarch03' ? [g.d] : [])
          .map((k) => 'v-' + k)
    const state = rows.length
      ? rows.some((x) => x.level !== 'no')
        ? '已补证'
        : '明确不适用（仅列明操作）'
      : '无法核实'
    gaps.push([
      g.vendor,
      g.arch,
      g.d,
      String(g.score),
      f,
      g.partial.includes(f) ? 'partial' : 'missing',
      state,
      rows.length ? rows.map((x) => [x.software, x.operation, x.detail].join(' · ')).join(' / ') : why,
      ids.join(' '),
      ids
        .map((i) => {
          assert(S[i], i)
          return S[i].url
        })
        .join(' '),
    ])
  }
}
assert.equal(new Set(gaps.slice(1).map((x) => x[2] + '/' + x[4])).size, 320)
report('precision-disposition', gaps)
const tiers = ['指令及规格', '代码与软件', '厂商及披露', '论文及实验', '其他及待分级']
function tier(id: string) {
  const k = S[id].kind || ''
  return /指令集|数据手册|架构白皮书|算子规范|^标准$/.test(k)
    ? 0
    : /代码|源码|软件|API|框架|训练库|版本说明|开源|兼容性/.test(k)
      ? 1
      : /论文|实验|测试/.test(k)
        ? 3
        : /厂商资料|官方资料|公司披露|招股书|厂商新闻稿/.test(k)
          ? 2
          : 4
}
const table: (string | number)[][] = [
  [
    '厂商',
    '字段',
    '产品',
    '不适用',
    '缺失或线索',
    '有值',
    '有引用',
    '含正文复核记录',
    ...tiers,
    '缺失或线索设备',
  ],
]
for (const vendor of new Set(products.map((x) => x.vendor))) {
  const ds = products.filter((x) => x.vendor === vendor)
  for (const k of [...specFields, ...eventKeys, 'peaks', ...formats]) {
    const refs: string[][] = [],
      missing: string[] = []
    let na = 0
    for (const d of ds) {
      if (k === 'cc' && vendor !== 'NVIDIA') {
        na++
        continue
      }
      if (k === 'peaks' || formats.includes(k)) {
        const rows =
          k === 'peaks' ? d.peaks : d.support.filter((x) => x.format === k && x.level !== 'unknown')
        if (rows?.length) refs.push(rows.flatMap((x) => x.refs || []))
        else missing.push(d.id)
      } else {
        const key = k as (typeof specFields)[number] | (typeof eventKeys)[number]
        if (d[key] != null) refs.push(d.evidence?.[key] || [])
        else missing.push(d.id)
      }
    }
    assert.equal(ds.length, na + missing.length + refs.length)
    table.push([
      vendor,
      k,
      ds.length,
      na,
      missing.length,
      refs.length,
      refs.filter((x) => x.length).length,
      refs.filter((x) => x.some((i) => sourceReview(i))).length,
      ...tiers.map((_, t) => refs.filter((x) => x.some((i) => tier(i) === t)).length),
      missing.join(' '),
    ])
  }
}
report('field-coverage', table)
console.log('原缺口', gaps.length - 1, '厂商字段组', table.length - 1)
