import type { Device, Peak, Support } from '../model'
import { publicRecords, configurationRecords, productReleases } from './nvidiaTimeline'
import { boardEvidence, chipRecords, statusEvidence } from './nvidiaReview232'
import { checked } from './nvidiaSources'
import { changes } from './nvidiaChanges'
import { f, refs, cuda } from './nvidiaCapabilities'
export { sources } from './nvidiaSources'
export { arches } from './nvidiaArches'

const ai = ['训练', '推理']
const graphics = ['图形', '推理', '训练']
const dc = '数据中心'
const pro = '专业工作站'
const gear = '消费显卡'
const bw = 'Blackwell'
const rtx = 'RTX PRO'
const name5 = 'RTX PRO 5000 Blackwell'
const name6 = 'RTX PRO 6000 Blackwell'
const p5Date = '2025-03-18'
const p4 = 'FP4 稀疏有效峰值，原表使用 AI TOPS。未说明缩放因子的选取方式，不能自动视作 NVFP4 稠密峰值。'
const nv = (duplexGBs: number, link = 'NVLink') => ({ duplexGBs, link })
const pcie = (n: number) => 'PCIe ' + n + '.0 ×16'
const cores = (count: number, tensor?: number, sm?: number) => [
  ...(sm ? [f('SM', String(sm))] : []),
  f('CUDA Core', count.toLocaleString('en-US')),
  ...(tensor ? [f('Tensor Core', String(tensor))] : []),
]
const chip = (fab: string, billions: number, area?: number) => [
  f('制造工艺', fab),
  f('晶体管', (billions * 10).toFixed(0) + ' 亿'),
  ...(area ? [f('裸片面积', area + ' mm²')] : []),
]
const ram = (bits: number, ecc = true) => [f('显存位宽', bits + ' bit'), ...(ecc ? [f('ECC', '支持')] : [])]
const s = (format: string, value: number, extra: Partial<Peak> = {}): Peak => ({
  format,
  value,
  matrix: false,
  ...extra,
})
const m = (format: string, value: number, extra: Partial<Peak> = {}): Peak => ({
  format,
  value,
  matrix: true,
  ...extra,
})
const sp = (format: string, value: number, extra: Partial<Peak> = {}) =>
  m(format, value, { sparse: true, ...extra })
const pair = (format: string, dense: number, sparse: number, acc?: string, extra: Partial<Peak> = {}) => [
  m(format, dense, { sparse: false, acc, ...extra }),
  sp(format, sparse, { acc, ...extra }),
]

// Keep advertised sparse peaks separate from dense equivalents. HGX explicitly
// gives this factor. For Hopper only use a theoretical 2:4 equivalent.
const split = (format: string, sparse: number) => [
  m(format, sparse / 2, {
    formula: sparse + (format === 'int8' ? ' TOPS' : ' TFLOP/s') + ' ÷ 2',
    note: '按 2:4 结构化稀疏的双倍有效运算量折回稠密等价值。保留原表舍入误差。',
  }),
  sp(format, sparse, { note: '厂商列出的稀疏有效峰值，典型 2:4 模式。' }),
]

type RecordInput = Omit<
  Device,
  'vendor' | 'updated' | 'status' | 'software' | 'uses' | 'support' | 'compute'
> &
  Partial<Pick<Device, 'status' | 'software' | 'uses' | 'support' | 'compute'>>
// SKU-specific NVIDIA driver IDs, not a fallback from an architecture name.
// Match the device ID to the die in GPU Admin Tools, then to the die's CC.
const pciTargets: Record<string, [string, 'GA100' | 'GH100' | 'GB203', ...string[]]> = {
  'a800-sxm-80': ['20F3', 'GA100'],
  'a800-pcie-80': ['20F5 / 1799', 'GA100'],
  'a800-active': ['20F6 / 180A', 'GA100'],
  'h800-pcie': ['2322 / 17A4', 'GH100', 'pci-slot'],
  'h800-sxm': ['2324 / 17A6、17A8', 'GH100', 'pci-slot'],
  'h800-nvl': ['233A / 183A', 'GH100'],
  'h20-141': ['232C / 2063', 'GH100', 'pci-slot', 'h20-id'],
  'rtx-pro-5000-laptop': ['2C38', 'GB203'],
}
function record(d: RecordInput, cc?: string, ccSource?: string): Device {
  const evidence = { ...boardEvidence(d.id), ...d.evidence }
  const die = chipRecords[d.id]
  if (die) {
    const [chip, pci, range] = die
    evidence.chip = refs('linux-ids', 'pci-chip')
    d = {
      ...d,
      chip,
      compute: [
        f(
          '芯片识别',
          '驱动中的 PCI 设备 ' + pci + ' 属于 ' + range + '，对应 ' + chip + '。',
          'linux-ids',
          'pci-chip',
        ),
        ...(d.compute ?? []),
      ],
    }
  }
  const release = productReleases.get(d.id)
  if (release) evidence.released = release.refs
  evidence.status = statusEvidence(d.id, d.status ?? '已发布', evidence)
  const recordDate = publicRecords[d.id]
  const configuration = configurationRecords[d.id]
  if (recordDate) evidence.documentedBy = configuration?.refs ?? recordDate.refs
  if (configuration && recordDate) evidence.modelDocumentedBy = recordDate.refs
  const target = pciTargets[d.id]
  let proof = ccSource ? [ccSource] : []
  if (target) {
    const [pci, chip, ...extra] = target
    cc = { GA100: '8.0', GH100: '9.0', GB203: '12.0' }[chip]
    proof = ['linux-ids', 'pci-chip', ...extra, 'mig']
    evidence.chip = refs(...proof)
    d = {
      ...d,
      chip,
      compute: [
        f(
          '计算能力推导',
          '驱动 PCI ID ' +
            pci +
            ' → ' +
            chip +
            ' → CC ' +
            cc +
            '。按芯片对照表推导指令目标。其他产品的峰值、MIG 实例数及软件认证不随之继承。',
          ...proof,
        ),
        ...(d.compute ?? []),
      ],
    }
  }
  if (cc && !proof.length) proof = [Number(cc) < 7.5 ? 'legacy' : 'cc']
  const spec = cc ? cuda(cc, ...proof) : undefined
  if (cc) evidence.cc = refs(...proof)
  // Only fill D when the chosen MMA path mandates it. No epilogue type
  // or hidden internal accumulator width is inferred from a peak number.
  // Only inherit a peak-specific table. Device-wide links may describe a different metric.
  const peaks = d.peaks.map((row) => {
    const p = row.refs || !evidence.peaks ? row : { ...row, refs: evidence.peaks }
    const rate = spec?.support.find((row) => row.format === p.format && row.level === 'matrix')
    if (!rate || !p.matrix || !['tf32', 'bf16'].includes(p.format)) return p
    return {
      ...p,
      acc: rate.acc,
      output: rate.output,
      refs: [...new Set([...(p.refs ?? evidence.peaks ?? d.refs), ...refs(...proof, 'ptx')])],
      note: [p.note, '输出按 PTX 矩阵指令的 D 操作数列示，不含后续类型转换。'].filter(Boolean).join(' '),
    }
  })
  return {
    vendor: 'NVIDIA',
    updated: changes.reduce((latest, c) => (c.id === d.id && c.date > latest ? c.date : latest), checked),
    ...(release ? { released: release.day } : {}),
    ...(recordDate ? { documentedBy: configuration?.value ?? recordDate.month } : {}),
    ...(configuration && recordDate ? { modelDocumentedBy: recordDate.month } : {}),
    uses: ai,
    status: '已发布',
    ...d,
    cc,
    evidence,
    peaks,
    support: [...(d.support || []), ...(spec?.support || [])],
    compute: [...(d.compute || []), ...(spec?.compute || [])],
    software: [...(d.software || []), ...(spec?.software || [])],
  }
}

// The B300 sheet quotes individual rates separately. Preserve its figures in each
// affected peak, without adding a second copy of the same mode to rankings.
function b300RateNote(format: string, sparse: boolean) {
  if (format === 'int8')
    return sparse
      ? '手册单 GPU 稀疏值为 307 TOPS，平台均摊为 375 TOPS。差异原因未说明。'
      : '手册单 GPU 稀疏值 307 TOPS 按脚注 2 折算为稠密 153.5 TOPS，平台均摊为 187.5 TOPS。'
  if (format === 'fp4' && !sparse)
    return '手册单 GPU 稠密值为 14 PFLOP/s，同页八卡稠密总量 108 PFLOP/s 均摊为 13.5 PFLOP/s。'
  if (format === 'tf32')
    return sparse
      ? '手册单 GPU 稀疏值为 2.2 PFLOP/s，平台均摊为 2.25 PFLOP/s。'
      : '手册单 GPU 稀疏值按脚注 2 折算为稠密 1.1 PFLOP/s，平台均摊为 1.125 PFLOP/s。'
  return ''
}

// HGX totals are eight-GPU quoted rates. A per-module value is their arithmetic
// mean under the uniform-configuration assumption, not an observed throughput.
function hgx(ultra: boolean): Peak[] {
  const mean = (format: string, total: number, matrix: boolean, sparse = false, scaled = false): Peak => {
    const alternate = ultra ? b300RateNote(format, sparse) : ''
    const source =
      total >= 1000
        ? total / 1000 + (format.startsWith('int') ? ' POPS' : ' PFLOP/s') + ' × 1,000'
        : total + ' TFLOP/s'
    return {
      format,
      matrix,
      sparse,
      refs: alternate ? refs('hgx', 'b300-sheet') : refs('hgx'),
      value: total / (scaled ? 16 : 8),
      formula: source + ' ÷ 8' + (scaled ? ' ÷ 2' : ''),
      note:
        'HGX 八卡总峰值按同配置均摊。' +
        (scaled ? '按脚注 2 从稀疏值折算。' : format === 'fp4' ? 'FP4 的稀疏和稠密数据分别给出。' : '') +
        alternate,
    }
  }
  const common: Peak[] = [mean('fp32', 600, false)]
  // No extrapolation of FP64 Tensor from the ambiguous combined row on B300.
  if (!ultra) common.push(mean('fp64', 296, true))
  for (const [format, total] of [
    ['tf32', 18000],
    ['fp16', 36000],
    ['bf16', 36000],
    ['fp8', 72000],
    ['fp6', 72000],
    ['int8', ultra ? 3000 : 72000],
  ] as const)
    common.push(mean(format, total, true, false, true), mean(format, total, true, true))
  return [...common, mean('fp4', ultra ? 108000 : 72000, true), mean('fp4', 144000, true, true)]
}
const switchedVGPU = (profile: string) =>
  f(
    'vGPU 与 NVSwitch',
    'AI Enterprise 7 列有 ' + profile + '。来宾系统限 Linux，仍需检查虚拟化平台及整机的 NVSwitch 配置。',
    'h20l',
  )
const b200 = record(
  {
    id: 'b200',
    name: 'B200',
    variant: 'SXM6 · 180 GB',
    family: bw,
    arch: 'blackwell',
    chip: 'GB100',
    aliases: ['HGX B200', 'B200 SXM', 'Blackwell B200'],
    date: '2024-03-18',
    status: '已部署',
    role: dc,
    summary:
      'B200 将两颗计算裸片封装为一块逻辑 GPU，使用 HBM3e 和第五代 NVLink。训练或推理用到 NVFP4 时，应同时检查块级缩放因子的布局和内核目标。这里收录 HGX 上的一块 SXM 模组，和搭配 Grace CPU 的 GB200 分开计算。',
    memory: 180,
    memoryType: 'HBM3e',
    bandwidth: 8000,
    power: 1000,
    bus: 'PCIe 5.0（HGX 主机路径）',
    ...nv(1800, 'NVLink 5'),
    specs: [
      ...chip('TSMC 4NP', 208),
      f(
        '公布范围',
        '发布稿点名 HGX B200 平台，未列每颗 GPU 的显存。180 GB 按实际配置资料独立核实。',
        'dbb',
        'mig',
      ),
      f('封装', '2 颗计算裸片，共同构成 1 个 GPU。片间链路 10 TB/s。', 'dbb'),
      f('散热', '1000 W 为 Lenovo ThinkSystem 所列 TGP。SR780a V3 用液冷，SR680a V3 用风冷。', 'bwgg'),
    ],
    compute: [
      f('SM', '148，未启用 MLOPart 的 HGX B200 示例。', 'nvsm'),
      f('Tensor Core', '第五代。tcgen05.mma 在 CTA 组中协同执行，累加结果进入 Tensor Memory。', 'bwu', 'ptx'),
      f('MIG', '最多 7 个实例。', 'mig'),
    ],
    storage: [
      f(
        '显存带宽',
        '单 GPU 最高 8 TB/s。HGX 八卡合计最高 64 TB/s，单个内核不能把八卡带宽当作一张卡的本地带宽。',
        'hgxr',
      ),
    ],
    network: [
      f('GPU 互联', 'NVLink 5 双向合计 1.8 TB/s，每条链路双向 100 GB/s，单 GPU 共 18 条。', 'bwu', 'hgx'),
      f('跨节点', 'HGX B200 发布方案的单网口最高为 400 Gb/s。需额外配套 InfiniBand 或以太网设备。', 'dbb'),
    ],
    research: [
      f('云平台实例', 'AWS 于 2025 年 5 月 15 日公告 P6-B200 实例可用，可用来核实云服务供货。', 'aws'),
    ],
    software: [switchedVGPU('B200X-180C')],
    peaks: hgx(false),
    notes: [
      f(
        '理论值的口径',
        'NVIDIA HGX 表的 FP32 为八卡 600 TFLOP/s。Lenovo LP2226 表 2 列单卡 80，配置条件未对齐，图表统一使用 HGX 均摊值 75。原表的 FP64 行合并了通用与矩阵，按矩阵上限展示，不重复填入通用值。',
        'hgx',
        'bwgg',
      ),
      f(
        '功耗与算力',
        '1000 W 来自具体服务器配置。HGX 峰值没有锁定同一功率或时钟，不能当作实测能效。',
        'bwgg',
        'hgx',
      ),
    ],
    refs: refs('hgxr', 'hgx', 'mig', 'dbb', 'db', 'bwgg', 'btg'),
    evidence: {
      power: refs('bwgg'),
      date: refs('dbb'),
      chip: refs('mig'),
      bandwidth: refs('hgxr'),
      memory: refs('hgxr', 'mig'),
      duplexGBs: refs('hgx', 'bwu'),
    },
  },
  '10.0',
  'mig',
)

const b300 = record(
  {
    id: 'b300',
    name: 'B300',
    variant: 'SXM · 288 GB',
    family: bw,
    arch: 'blackwell',
    chip: 'GB110',
    aliases: ['Blackwell Ultra', 'HGX B300'],
    role: dc,
    date: '2025-03-18',
    status: '已发布',
    summary:
      'HGX B300 属于 Blackwell Ultra。NVIDIA 参考架构列每 GPU 288 GB、最高 8 TB/s，产品手册另列 270 GB、7.7 TB/s。此条目按参考架构展示，两个口径均保留原始出处。',
    memory: 288,
    memoryType: 'HBM3e',
    bandwidth: 8000,
    bus: 'PCIe 5.0 ×16（HGX 主机路径）',
    ...nv(1800, 'NVLink 5'),
    specs: [
      f(
        '公布范围',
        '发布稿点名 HGX B300。公布日对应平台，不是某一显存容量单独发售的日期。Dell 配置的公开记录另列。',
        'dbu',
        'hgxr',
      ),
      f('封装', 'Blackwell Ultra 采用双计算裸片，用 10 TB/s 的 NV-HBI 连接。', 'bwu'),
      f(
        '功耗上限',
        '手册中 HGX B300 单 GPU 的 TDP 可配置至 1100 W。未据此认定所有参考配置均按该功耗运行。',
        'b300-sheet',
      ),
    ],
    compute: [
      f('Tensor Core', '第五代。Ultra 架构上限为 160 SM，实际启用数量与 SKU 有关。', 'bwu'),
      f(
        'MIG',
        'MIG 用户指南列 B300 为 288 GB，最多 7 个实例。产品页的 1 × 270 GB 指单实例配置，不能单独说明两种显存标注的关系。',
        'mig',
        'b300-mig-sizes',
      ),
      f(
        'INT8 · 两种口径',
        '手册第 5 页直接列单 GPU 稀疏 307 TOPS。HGX 平台页列八卡稀疏 3 POPS，均摊为 375 TOPS。按各自脚注 2 折算，稠密值分别为 153.5 和 187.5 TOPS。厂商未解释差异。',
        'b300-sheet',
        'hgx',
      ),
    ],
    storage: [
      f(
        '参考架构 · 单 GPU',
        'B300 SXM 每 GPU 288 GB HBM3e，带宽最高 8 TB/s。八 GPU 节点合计 2.30 TB、最高 64 TB/s。',
        'hgxr',
      ),
      f(
        '产品手册 · 单 GPU',
        '2025 年 10 月版第 5 页 HGX B300 栏列 270 GB HBM3E、7.7 TB/s。八 GPU 平台合计 2.1 TB、62 TB/s。相邻 GB300 NVL72 栏的 279 GB 属于另一平台。',
        'b300-sheet',
      ),
    ],
    network: [
      f('机内', '8 个 SXM 模组与 NVSwitch 组成 HGX。每 GPU 有 1.8 TB/s 双向 NVLink。', 'hgxr', 'bwu'),
      f('跨节点', 'HGX 参考系统配备 8 个 ConnectX-8 SuperNIC，每 GPU 对应最高 800 Gb/s 网络接口。', 'hgxr'),
    ],
    notes: [
      f(
        '容量审校',
        'NVIDIA 自身有两组单 GPU 规格。Dell 的 XE9785 产品页同样列 270 GB，安装维护手册列 288 GB。现有资料不足以判定差异来自预留空间、配置还是文档修订。',
        'hgxr',
        'b300-sheet',
        'mig',
        'b3w',
        'xe9785-ism',
      ),
      f(
        '峰值换算',
        '图表沿用 HGX 八卡均摊值，不能当作特定显存版本的实测值。手册单 GPU 的 FP4 稀疏 / 稠密为 18 / 14 PFLOP/s，同页八卡为 144 / 108 PFLOP/s，均摊为 18 / 13.5 PFLOP/s。TF32 稀疏值为单 GPU 2.2、平台均摊 2.25 PFLOP/s。',
        'b300-sheet',
        'hgx',
      ),
      f(
        '其余算力',
        '手册和平台均摊的 FP8 / FP6 稀疏值均为 9 PFLOP/s，FP32 均为 75 TFLOP/s。FP16 / BF16 稀疏值按平台 36 PFLOP/s 均摊为 4.5 PFLOP/s，手册单 GPU 栏的单位拼作 PLFOPS。',
        'b300-sheet',
        'hgx',
      ),
      f(
        'FP64 合并行',
        '手册单 GPU 为 1.2 TFLOP/s，平台页八卡 10 TFLOP/s 均摊为 1.25 TFLOP/s。两处均将 FP64 与 FP64 Tensor Core 合列，CC 10.3 输入表未列 FP64 Tensor，本页不拆填。',
        'b300-sheet',
        'hgx',
        'regs',
      ),
    ],
    peaks: hgx(true),
    refs: refs('hgxr', 'b300-sheet', 'hgx', 'dbu', 'mig', 'b300-mig-sizes', 'bwu'),
    evidence: { chip: refs('mig'), date: refs('dbu'), memory: refs('mig', 'hgxr') },
  },
  '10.3',
  'mig',
)

const dell = record(
  {
    id: 'b300-dell',
    status: '有公开记录',
    name: 'B300',
    variant: 'SXM6 · Dell 270 GB',
    family: bw,
    arch: 'blackwell',
    role: dc,
    aliases: ['PowerEdge XE9785'],
    documentedBy: '2026-03',
    summary:
      'Dell 的 PowerEdge XE9785 产品页和 A04 规格表将每个 B300 模组列为 270 GB，安装维护手册却列为 288 GB。此条目沿用产品页的标注，两种容量是否对应不同硬件仍待核实。',
    memory: 270,
    power: 1100,
    link: 'NVLink',
    peaks: [],
    specs: [f('部署', '8 个 SXM6 模组，每个 1100 W，风冷服务器。', 'b3w', 'xe9785-a04')],
    notes: [
      f(
        '时间依据',
        '2026 年 3 月是 Dell 规格表 A04 的修订月份。该配置的首发和供货时间仍待核实。',
        'xe9785-a04',
      ),
      f(
        '容量差异',
        '两份资料均列出 8 个 1100 W 的 SXM6 模组，未解释容量差异，不能据此认定 270 GB 是 288 GB 扣除预留空间后的可用容量。',
        'xe9785-a04',
        'xe9785-ism',
      ),
      f(
        '厂商口径',
        'NVIDIA 产品手册也列 HGX B300 单 GPU 270 GB、7.7 TB/s，参考架构另列 288 GB、最高 8 TB/s。容量相同不足以确认 Dell 选件的带宽与矩阵峰值。',
        'b300-sheet',
        'hgxr',
        'xe9785-a04',
      ),
    ],
    refs: refs('b3w', 'xe9785-a04', 'xe9785-ism', 'hgxr', 'cc'),
    evidence: {
      documentedBy: refs('xe9785-a04'),
      memory: refs('b3w', 'xe9785-a04'),
      power: refs('b3w', 'xe9785-a04', 'xe9785-ism'),
    },
  },
  '10.3',
)

function workstation5000(large: boolean) {
  const memory = large ? 72 : 48
  return record(
    {
      id: large ? 'rtx-pro-5000-72' : 'rtx-pro-5000',
      name: name5,
      variant: '工作站 · ' + memory + ' GB',
      family: rtx,
      arch: 'blackwell',
      chip: 'GB202',
      aliases: ['RTX PRO 5000', 'RTX PRO 5000 ' + memory + 'GB Blackwell'],
      role: pro,
      uses: graphics,
      ...(large ? { status: '已上市', launch: '2025-12-18' } : { date: p5Date }),
      summary:
        'RTX PRO 5000 工作站版用 ' +
        memory +
        ' GB GDDR7 承载本地微调、推理和图形工作负载。CC 12.0 的 warp 级矩阵路径支持块缩放，实际训练配方还受软件版本限制。与 B200 比较时，请区分 FP4 稀疏有效值和稠密峰值。',
      memory,
      memoryType: 'GDDR7',
      bandwidth: 1344,
      power: 300,
      bus: pcie(5),
      specs: [
        f('物理形态', '全高双槽，主动散热，1 个 16 针供电接口。', 'p5'),
        f('芯片范围', 'GB202 完整设计为 922 亿晶体管。启用规模按具体型号核对。', 'gb'),
      ],
      compute: [
        ...cores(14080),
        f(
          '启用规模',
          '按每 SM 128 个 CUDA Core 推算为 110 SM。按每 SM 4 个第五代 Tensor Core 推算为 440 个。',
          'p5',
          'gb',
        ),
        f('MIG', '可拆成两个 ' + memory / 2 + ' GB 实例。', 'p5'),
      ],
      storage: ram(384),
      peaks: [s('fp32', 65, { note: '单精度，采用数据表 GPU Boost 口径。' }), sp('fp4', 2064, { note: p4 })],
      notes: [
        f(
          '与 B200 的区别',
          '两者均能执行原生块缩放。CC 12.0 使用 mma.sync，CC 10.0 使用 tcgen05.mma。指令形状、并行规模、带宽和时钟共同决定吞吐。',
          'cc',
          'ptx',
          'gb',
          'hgxr',
        ),
        f(
          '版本范围',
          large
            ? '2025 年 10 月版数据表已有 72 GB，12 月厂商公告正式上市。MIG 列表只列 48 GB，CC 按同名桌面产品族和共用技术表核对，未将移动版纳入。'
            : '同名移动版仅有 24 GB。新版桌面数据表还单列了 72 GB 版本。',
          'p5',
          'd5b',
          'prol',
          'mig',
          'prox',
        ),
      ],
      refs: refs('p5', 'gb', 'cc', large ? 'd5b' : 'd5', 'btg'),
      evidence: {
        memory: refs('p5'),
        chip: refs('gb'),
        peaks: refs('p5'),
        ...(large ? { launch: refs('d5b') } : { date: refs('d5') }),
      },
    },
    '12.0',
    large ? 'cc' : 'mig',
  )
}

function workstation6000(maxq: boolean) {
  const [fp32, fp4, fp4s, fp8, fp8s, fp16, fp16s, tf32, tf32s, mhz] = maxq
    ? [109.7, 1755.7, 3511.4, 877.9, 1755.7, 438.9, 877.9, 219.5, 438.9, 2280]
    : [126, 2015.2, 4030.4, 1007.6, 2015.2, 503.8, 1007.6, 251.9, 503.8, 2617]
  const ds = maxq ? 'prom' : 'p6'
  return record(
    {
      id: maxq ? 'rtx-pro-6000-max-q' : 'rtx-pro-6000',
      name: name6,
      variant: maxq ? 'Max-Q 工作站 · 96 GB' : '工作站 · 96 GB',
      family: rtx,
      arch: 'blackwell',
      chip: 'GB202',
      date: p5Date,
      role: pro,
      uses: graphics,
      summary:
        (maxq
          ? 'Max-Q 把板卡功耗限定在 300 W，面向多卡工作站。'
          : '标准工作站版板卡功耗为 600 W，侧重单卡峰值。') +
        '两款工作站版本共用相同的 96 GB GDDR7 容量与 512 bit 位宽，但 GPU Boost 标称时钟不同。',
      memory: 96,
      memoryType: 'GDDR7',
      bandwidth: 1792,
      power: maxq ? 300 : 600,
      bus: pcie(5),
      specs: [f('芯片', '完整 GB202 有 922 亿晶体管。', 'gb')],
      storage: [...ram(512), f('L2', '128 MB', 'gb')],
      compute: [
        ...cores(24064, 752, 188),
        f('GPU Boost', mhz + ' MHz', 'gb'),
        f('MIG', '最多 4 个实例。', 'mig'),
      ],
      peaks: [
        s('fp32', fp32),
        s('fp16', fp32),
        s('bf16', fp32),
        ...pair('tf32', tf32, tf32s),
        ...pair('bf16', fp16, fp16s, 'FP32'),
        ...['FP16', 'FP32'].flatMap((a) => [...pair('fp16', fp16, fp16s, a), ...pair('fp8', fp8, fp8s, a)]),
        ...pair('fp4', fp4, fp4s, 'FP32'),
        ...pair('int8', fp8, fp8s),
      ].map((p) => ({ ...p, refs: refs('gb'), note: '白皮书表 4，Boost ' + mhz + ' MHz。' })),
      notes: [
        f(
          '取值差异',
          '产品简表给出 FP32 ' +
            (maxq ? '110' : '125') +
            ' TFLOP/s、稀疏 FP4 ' +
            (maxq ? '3511' : '4000') +
            ' AI TOPS。此处采用白皮书表 4 的同频细分数值，方便对齐不同累加类型。',
          'gb',
          ds,
        ),
      ],
      refs: refs('gb', ds, 'd5', 'mig'),
      evidence: { power: refs(ds), peaks: refs('gb'), date: refs('d5') },
    },
    '12.0',
    'mig',
  )
}

const laptop = record({
  id: 'rtx-pro-5000-laptop',
  name: name5,
  variant: 'Laptop · 24 GB',
  family: rtx,
  arch: 'blackwell',
  date: p5Date,
  role: '移动工作站',
  uses: graphics,
  aliases: ['RTX PRO 5000 Laptop GPU'],
  summary:
    '移动工作站版本采用 256 bit 显存接口。整机厂可在 95–175 W 内配置 TGP，低功耗机型未必达到表中最高算力。桌面版的芯片型号和 MIG 能力不直接套用。',
  memory: 24,
  memoryType: 'GDDR7',
  bandwidth: 896,
  power: 175,
  bus: 'PCIe 5.0',
  compute: [...cores(10496), f('Tensor Core', '第五代')],
  storage: [f('显存接口', '256 bit，ECC 仅覆盖直接访问 DRAM。')],
  peaks: [s('fp32', 49.8, { refs: refs('prol') }), sp('fp4', 1824, { note: p4, refs: refs('prol') })],
  refs: refs('prol', 'd5'),
  evidence: { date: refs('d5'), memory: refs('prol'), bandwidth: refs('prol'), power: refs('prol') },
})
const server = record(
  {
    id: 'rtx-pro-6000-server',
    name: name6,
    variant: '服务器 · 96 GB',
    family: rtx,
    arch: 'blackwell',
    date: p5Date,
    status: '已上市',
    chip: 'GB202',
    role: dc,
    uses: graphics,
    aliases: ['RTX PRO 6000 Server Edition'],
    summary:
      '服务器版面向虚拟工作站、AI 推理和图形混合部署。采用服务器专用散热配置，显存带宽按 Server Edition 页面登记，未沿用工作站版的 1792 GB/s。',
    memory: 96,
    memoryType: 'GDDR7',
    bandwidth: 1597,
    power: 600,
    bus: pcie(5),
    storage: ram(512),
    specs: [f('散热与功耗', '风冷为双槽，液冷为单槽，功耗可配置至 600 W。', 'p6s')],
    compute: [
      ...cores(24064),
      f('Tensor Core', '752 个，第五代。', 'p6s-lenovo'),
      f('MIG', '最多 4 个实例。', 'mig'),
    ],
    network: [
      f(
        'Lenovo 选件',
        '4X67B09287 采用 PCIe 5.0 ×16，不支持 NVLink。该被动散热选件可将 600 W 功耗上限调至 450 W。',
        'p6s-lenovo',
      ),
    ],
    peaks: [s('fp32', 120, { refs: refs('p6s') })],
    notes: [
      f(
        '矩阵峰值',
        '产品页另列 FP4 4 PFLOP/s、FP8 2 PFLOP/s、FP16 / BF16 1 PFLOP/s 和 TF32 234 TFLOP/s。稀疏口径未逐项注明，暂不纳入倍率。',
        'p6s',
      ),
    ],
    refs: refs('p6s', 'mig', 'd5'),
    evidence: { date: refs('d5'), memory: refs('p6s'), bandwidth: refs('p6s'), power: refs('p6s') },
  },
  '12.0',
  'mig',
)
const r5090 = record(
  {
    id: 'rtx-5090',
    name: 'GeForce RTX 5090',
    variant: '桌面 · 32 GB',
    family: 'GeForce RTX',
    arch: 'blackwell',
    date: '2025-01-06',
    launch: '2025-01-30',
    status: '已上市',
    role: gear,
    uses: graphics,
    aliases: ['RTX 5090', '5090 FE'],
    summary:
      'RTX 5090 引入第五代 Tensor Core 与 GDDR7。查阅本地推理上限时，须同时检查模型权重、上下文缓存与块级缩放因子的显存占用。该项仅指桌面产品。',
    memory: 32,
    memoryType: 'GDDR7',
    bandwidth: 1792,
    power: 575,
    bus: 'PCIe 5.0',
    storage: ram(512, false),
    compute: [...cores(21760, 680), f('Boost 频率', '2.41 GHz', 'g5090')],
    peaks: [
      s('fp32', 104.8832, {
        formula: '21,760 × 2.41 GHz × 2 ÷ 1,000',
        note: '按每核心每周期 1 个 FP32 FMA 推算。频率为官网舍入值。',
        refs: refs('g5090', 'fpz'),
      }),
    ],
    notes: [f('AI TOPS', '规格页列 3352 AI TOPS。此行没有明确累加或稀疏条件，不用于稠密比较。', 'g5090')],
    research: [
      f(
        'FLUX.1',
        'NVIDIA 以 FLUX.1 的 Transformer 主干展示 TensorRT FP4 图像生成。端到端时间还取决于模型版本和采样步数。',
        'ten',
      ),
    ],
    refs: refs('g5090', 'g5090b', 'd50', 'eb5'),
    evidence: { bandwidth: refs('g5090b'), date: refs('d50'), launch: refs('eb5') },
  },
  '12.0',
)

const rubin = record(
  {
    id: 'rubin-gpu',
    name: 'Rubin GPU',
    variant: '单 GPU · 288 GB HBM4',
    family: 'Rubin',
    arch: 'rubin',
    role: dc,
    aliases: ['Vera Rubin', 'NVIDIA VR NVL72', 'Rubin NVL8'],
    date: '2026-01-05',
    status: '已发布',
    summary:
      'Rubin 是 Vera Rubin 平台中的 GPU。这里按官方单 GPU 栏记录训练和推理峰值。配套的 Vera CPU、交换网络和整机内存另计。2026 年 11 月财报确认 Vera Rubin NVL72 已交付。',
    memory: 288,
    storage: [
      f(
        '单 GPU 规格',
        'HGX Rubin NVL8 表的单 GPU 栏列 288 GB HBM4 和 22 TB/s。芯片资料将两项标为上限。此处不含主机内存，也不按机架总量平分。',
        'hgx',
        'rubi',
      ),
    ],
    memoryType: 'HBM4',
    bandwidth: 22000,
    bus: pcie(6),
    ...nv(3600, 'NVLink 6'),
    specs: [f('封装', '2 个计算裸片以 NV-HBI 相连，共 3360 亿晶体管。', 'rubi')],
    compute: [f('SM', '224', 'rubi'), f('Tensor Core', '896，第三代 Transformer Engine。', 'rubi')],
    network: [
      f(
        '带宽层级',
        '单 GPU 技术文档给出 NVLink 6 最高 3600 GB/s。NVL72 平台以每 GPU 3 TB/s 宣传，不能按单芯片峰值直接外推机架带宽。CPU 链路另为 1800 GB/s NVLink-C2C。',
        'rubi',
        'nvlink',
      ),
    ],
    peaks: [
      s('fp32', 130),
      s('fp64', 33),
      m('tf32', 2000),
      m('bf16', 4000),
      m('fp16', 4000),
      m('fp6', 17500, { note: '稠密训练' }),
      m('fp8', 17500, { note: '稠密训练' }),
      m('nvfp4', 35000, { note: '稠密训练' }),
      sp('nvfp4', 50000, { note: '稀疏推理' }),
    ].map((p) => ({
      ...p,
      refs: refs('hgx'),
      ...(p.value >= 1000 ? { formula: p.value / 1000 + ' PFLOP/s × 1,000' } : {}),
    })),
    software: [
      f(
        'cuBLASLt 13.5 Update 1',
        'FP4 支持 VEC32_UE8M0 布局的 MXFP4，以及 VEC16_UE5M3 布局。后者与使用 UE4M3 的 NVFP4 配方分开。',
        'rubcc',
      ),
    ],
    support: [
      {
        format: 'fp64',
        level: 'emulate',
        operation: 'cuBLAS 仿真 DGEMM',
        instruction: 'tcgen05.mma.cta_group::1.kind::ti16',
        input: 'FP64 × FP64',
        output: 'FP64',
        software: 'cuBLAS 13.4',
        detail:
          'Ozaki-I / II 将输入按共享指数转成整数，使用 TI16 矩阵乘加后重建双精度结果。该软件路径与常规硬件 FP64 分开统计。',
        refs: refs('rubcp', 'rubcc', 'ptx'),
      },
    ],
    notes: [
      f(
        '输入与吞吐',
        'HGX 单 GPU 规格另列 250 TOPS 的 INT8。CC 10.7 的 Tensor Core 输入表未列 INT8，因此暂不归类为矩阵峰值。CC 列表对应 VR NVL72 的 Rubin GPU。',
        'hgx',
        'regs',
        'cc',
      ),
    ],
    refs: refs('hgx', 'rubi', 'drj', 'drs2', 'cc', 'rubcc'),
    evidence: { date: refs('drj', 'rubin-ces') },
  },
  '10.7',
  'rubcc',
)
const cpx = record({
  id: 'rubin-cpx',
  name: 'Rubin CPX',
  variant: '128 GB GDDR7',
  family: 'Rubin',
  arch: 'rubin',
  role: '推理加速',
  uses: ['推理'],
  date: '2025-09-09',
  status: '已公布',
  expected: '2026',
  memory: 128,
  memoryType: 'GDDR7',
  summary:
    'Rubin CPX 专攻长上下文推理的预填充阶段，可和负责后续工作负载的 Rubin GPU 配合。公告预计 2026 年末可用，本次没有核到独立的交付证明。',
  peaks: [],
  support: [
    {
      format: 'nvfp4',
      level: 'conditional',
      detail: '发布稿明确列出 NVFP4 最高 30 PFLOP/s，未在同一处给出稀疏条件和目标指令。',
      refs: refs('rb'),
    },
  ],
  refs: refs('rb'),
  evidence: { date: refs('rb') },
})
const rubinUltra = record({
  id: 'rubin-ultra',
  name: 'Rubin Ultra',
  variant: 'GTC 2025 规划',
  family: 'Rubin',
  arch: 'rubin',
  role: dc,
  documentedBy: '2025',
  status: '路线图',
  memoryType: 'HBM4e',
  summary:
    'GTC 2025 的路线图将 Rubin Ultra 列在 Rubin 一代，记为 16S HBM4e。该项用于追踪厂商规划，尚未按量产模组填写容量、功耗或指令。当前日期为路线图公开年份。',
  peaks: [],
  refs: refs('xr'),
  evidence: { documentedBy: refs('xr') },
})
const b100 = record({
  id: 'b100',
  name: 'B100',
  variant: '早期公告',
  family: bw,
  arch: 'blackwell',
  role: dc,
  status: '已公布',
  date: '2024-03-18',
  evidence: { date: refs('b100-gtc') },
  summary:
    'AWS 与 NVIDIA 的 GTC 公告曾将 B100 Tensor Core GPU 列为计划提供的选项。已核实的 P6-B200 实例及现行 HGX 规格使用 B200。未确认同名 B100 实际交付或正式取消，保留其历史条目。',
  compute: [
    f(
      '单 GPU 初步规格',
      'Tensor Core 的 FP16 / BF16 为 3.5 PFLOP/s，TF32 为 1.8 PFLOP/s，INT8 为 7 POPS。三项均含稀疏加速。FP32 为 60 TFLOP/s，普通与矩阵 FP64 各列 30 TFLOP/s。',
      'b100-spec',
    ),
    f('更低精度', '表 3 还列出 FP4 与 FP8 / FP6 的稀疏目标值，未细分具体编码和分块缩放方案。', 'b100-spec'),
  ],
  specs: [
    f(
      '预告配置',
      '单 GPU 最高 192 GB HBM3e、8 TB/s，最大 TDP 700 W。初步规格可能调整，未纳入已发布产品比较。',
      'b100-spec',
    ),
  ],
  support: ['fp16', 'bf16', 'tf32', 'int8', 'fp32', 'fp64'].map((format): Support => ({
    format,
    level: 'conditional',
    operation:
      format === 'fp64'
        ? '常规与矩阵计算 · 预告'
        : format === 'fp32'
          ? '常规计算 · 预告'
          : 'Tensor Core · 预告',
    detail: '早期 HGX B100 表中按单 GPU 给出的初步目标，尚未确认对应的量产卡或 CUDA 计算能力。',
    refs: refs('b100-spec'),
  })),
  peaks: [],
  refs: refs('b100a', 'dbb', 'hgx', 'aws', 'b100-spec'),
})

function hopper(h200: boolean, nvl: boolean) {
  const id = h200 ? 'h200' : 'h100'
  const press = h200 ? (nvl ? 'h2n' : 'dh2') : nvl ? 'dh1' : 'hop'
  const memory = h200 ? 141 : nvl ? 94 : 80
  const note = nvl
    ? 'PCIe 板卡可通过桥接连接，数据按一块 GPU 计。'
    : 'SXM 模组通过 HGX 服务器板接入交换网络。'
  return record(
    {
      id: id + (nvl ? '-nvl' : '-sxm'),
      name: id.toUpperCase(),
      variant: (nvl ? 'NVL PCIe' : 'SXM5') + ' · ' + memory + ' GB',
      arch: 'hopper',
      chip: 'GH100',
      role: dc,
      family: 'Hopper',
      status: '已发布',
      date: h200 ? (nvl ? '2024-11-18' : '2023-11-13') : nvl ? '2023-03-21' : '2022-03-22',
      ...(h200 && !nvl ? { expected: '2024' } : {}),
      aliases: [id + (nvl ? ' NVL' : ' SXM'), id + ' ' + memory + 'GB'],
      summary:
        (h200
          ? 'H200 将单 GPU 显存提高到 141 GB，利于保留更长的上下文和更大的模型分片。'
          : nvl
            ? 'H100 NVL 单卡提供 94 GB。配对后的 188 GB 为两张卡的总容量，模型仍须划分或显式跨卡访问。'
            : 'H100 SXM5 的第四代 Tensor Core 引入 FP8 乘数。TMA 可异步搬运多维张量，适合与矩阵计算重叠。') +
        note,
      memory,
      memoryType: h200 ? 'HBM3e' : 'HBM3',
      bandwidth: h200 ? 4800 : nvl ? 3900 : 3350,
      power: nvl ? (h200 ? 600 : 400) : 700,
      bus: 'PCIe 5.0',
      ...nv(!h200 && nvl ? 600 : 900, 'NVLink 4'),
      specs: [
        ...chip('TSMC 4N', 80, 814),
        f('功耗配置', !h200 && nvl ? '350–400 W 可配置。' : '列示可配置 TDP 上限。', id),
      ],
      compute: [
        ...(!h200 && !nvl ? cores(16896, 528, 132) : []),
        f('矩阵单元', '第四代 Tensor Core 与 Transformer Engine。', 'hop'),
        f('MIG', '最多 7 个实例。', 'mig'),
      ],
      storage:
        !h200 && !nvl ? [f('L2', '50 MB', 'hop'), f('显存控制器', '10 × 512 bit，5 组堆叠。', 'hop')] : [],
      network: [f('部署', note + (h200 && nvl ? 'H200 NVL 支持 2 或 4 路 NVLink 桥接。' : ''), id)],
      software: nvl ? [] : [switchedVGPU(h200 ? 'H200X-141C' : 'H100XM-80C')],
      peaks: [
        s('fp64', nvl ? 30 : 34),
        m('fp64', nvl ? 60 : 67),
        s('fp32', nvl ? 60 : 67),
        ...split('tf32', nvl ? 835 : 989),
        ...split('fp16', nvl ? 1671 : 1979),
        ...split('bf16', nvl ? 1671 : 1979),
        ...split('fp8', nvl ? 3341 : 3958),
        ...split('int8', nvl ? 3341 : 3958),
      ].map((p) => ({ ...p, refs: refs(id, 'nxw') })),
      notes: h200
        ? [
            f(
              '原表单位',
              'H200 产品页脚注 1 标为初步规格，脚注 2 标为稀疏。英文页将 INT8 行标作 TFLOPS。整数运算在本库统一显示为 TOPS，保留原数值与稀疏脚注。',
              'h200',
            ),
          ]
        : [],
      refs: refs(id, 'hop', 'mig', ...(press === 'hop' ? [] : [press]), 'nxw'),
      evidence: {
        date: refs(press),
        chip: refs('mig'),
        power: refs(id),
        memory: refs(id),
        peaks: refs(id, 'nxw'),
      },
    },
    '9.0',
    'mig',
  )
}
const h100pcie = record(
  {
    id: 'h100-pcie',
    name: 'H100',
    variant: 'PCIe · 80 GB',
    family: 'Hopper',
    arch: 'hopper',
    chip: 'GH100',
    role: dc,
    date: '2022-03-22',
    evidence: {
      date: refs('hop'),
      memory: refs('hop', 'hpc'),
      memoryType: refs('hop', 'hpc'),
      power: refs('hpc', 'hpc2'),
      bandwidth: refs('hpc2'),
    },
    summary:
      'H100 80 GB PCIe 使用 HBM2e。与 80 GB SXM5 版本相比，启用的 SM 数更少，显存带宽和功率上限也较低。NVL 94 GB 另列。',
    memory: 80,
    memoryType: 'HBM2e',
    bandwidth: 2000,
    power: 350,
    bus: pcie(5),
    ...nv(600, 'NVLink'),
    specs: [...chip('TSMC 4N', 80, 814), f('散热', '被动式双槽卡，依赖机箱风道。', 'hpc')],
    compute: cores(14592, 456, 114),
    storage: [f('L2', '50 MB', 'hop'), f('ECC', '支持', 'hpc2')],
    software: [
      f('平台要求', '产品手册列 x86 为 CUDA 11.8 起，Arm 为 CUDA 12.0 起。后续库可能另有要求。', 'hpc'),
    ],
    network: [f('桥接', '两卡连接需 3 个 NVLink 桥。', 'hpc')],
    peaks: [
      s('fp64', 26),
      m('fp64', 51),
      s('fp32', 51),
      ...split('tf32', 756),
      ...split('bf16', 1513),
      ...split('fp16', 1513),
      ...split('fp8', 3026),
      ...split('int8', 3026),
    ].map((p) => ({ ...p, refs: refs('hpc2', 'nxw') })),
    refs: refs('hpc', 'hpc2', 'hop', 'mig', 'nxw'),
  },
  '9.0',
  'mig',
)
const h100sxm94 = record(
  {
    id: 'h100-sxm-94',
    status: '有公开记录',
    name: 'H100',
    variant: 'SXM5 · 94 GB',
    family: 'Hopper',
    arch: 'hopper',
    chip: 'GH100',
    role: dc,
    summary:
      'MIG 产品表单列了 94 GB 的 H100 SXM5。该项与同容量的 H100 NVL PCIe 分列，暂不挪用 PCIe 的功率、峰值和互联。',
    memory: 94,
    specs: [
      f(
        'Lenovo BUBB 选件',
        'LP1732 的订购表列出 94 GB HBM2e。规格表同列标为 94 GB 板卡，容量栏却写 90 GB。该列还列出 2.4 TB/s、700 W 和水冷，限于这一选件。通用容量采用 NVIDIA 的 94 GB。',
        'hpc2',
        'mig',
      ),
    ],
    storage: [
      f(
        '四路 HGX 配置',
        '525.105.17 驱动说明把 94 GB SXM5 的 PS 配置标为 HBM2e。其他配置的显存类型待核实。',
        'h100-94-record',
      ),
    ],
    peaks: [],
    compute: [f('MIG', '最多 7 个实例。', 'mig')],
    refs: refs('mig'),
  },
  '9.0',
  'mig',
)

const researchH800 = f(
  'DeepSeek-V3',
  '报告采用 2048 张 H800，节点内 8 张经 NVLink 和 NVSwitch 互联，跨节点走 InfiniBand。训练在 FP8 路径采用 E4M3 及细粒度缩放因子，没有披露全部板卡料号。',
  'ds',
)
const h800s = record({
  id: 'h800-sxm',
  status: '已部署',
  name: 'H800',
  family: 'Hopper',
  arch: 'hopper',
  variant: 'SXM5 · 80 GB',
  role: dc,
  summary:
    'NVIDIA vGPU 列表确认有 H800 SXM5 80 GB，DeepSeek-V3 则记录了基于 H800 的混合精度训练。功耗、显存带宽由第三方板卡库补充，未将 H100 的峰值直接套用。',
  memory: 80,
  memoryType: 'HBM3',
  power: 700,
  bandwidth: 3350,
  ...nv(400, 'NVLink 4'),
  peaks: [],
  compute: [f('Tensor Core', '第三方资料列 528 个第四代单元。', 'h8xtra')],
  network: [
    f(
      'NVLink',
      '北京超级云计算中心的八卡 H800 SXM5 节点资料明确列出 400 GB/s 双向通信。该值为标称互联带宽，集群训练中的实际吞吐受通信模式影响。',
      'bjcloud-202408',
      'h8xtra',
      'ds',
    ),
  ],
  software: [switchedVGPU('H800XM-80C')],
  research: [researchH800],
  notes: [f('FP8 证据', '论文证明 H800 集群使用 E4M3，不能据此断言每个变体与每个 FP8 编码都可用。', 'ds')],
  refs: refs('ha', 'seck', 'h8xtra', 'ds'),
  evidence: {
    power: refs('h8xtra'),
    bandwidth: refs('h8xtra'),
    memory: refs('ha'),
    memoryType: refs('h8xtra'),
  },
})
function h800(nvl: boolean) {
  const peaks = nvl
    ? []
    : [
        s('fp64', 0.8),
        m('fp64', 0.8),
        s('fp32', 51),
        ...split('tf32', 756),
        ...split('fp16', 1513),
        ...split('bf16', 1513),
        ...split('fp8', 3026),
        ...split('int8', 3026),
      ]
  return record({
    id: nvl ? 'h800-nvl' : 'h800-pcie',
    name: 'H800',
    family: 'Hopper',
    arch: 'hopper',
    role: dc,
    variant: nvl ? 'NVL PCIe · 94 GB' : 'PCIe · 80 GB',
    summary: nvl
      ? '该版本在 Lenovo 资料中有独立料号与 94 GB HBM3 配置，详细峰值列标为 TBD。不能沿用 80 GB PCIe 或 H100 NVL 的数据。'
      : 'H800 80 GB PCIe 的双精度峰值和 NVLink 规格与 H100 不同。此处采用 Lenovo 修正 FP64 数据之后的规格表。该厂商已将该选件标为退出销售。',
    memory: nvl ? 94 : 80,
    memoryType: nvl ? 'HBM3' : 'HBM2e',
    bandwidth: nvl ? 3900 : 2000,
    power: nvl ? 400 : 350,
    bus: pcie(5),
    ...nv(400),
    specs: [f('Lenovo 选件', nvl ? '4X67A89326，资料已标撤售。' : '4X67A86451，资料已标撤售。', 'h8s')],
    peaks: peaks.map((p) => ({ ...p, refs: refs('h8s', 'nxw') })),
    research: [researchH800],
    refs: refs('h8s', 'ha', 'seck', 'nxw'),
  })
}
const h20 = record(
  {
    id: 'h20',
    name: 'H20',
    family: 'Hopper',
    arch: 'hopper',
    role: dc,
    chip: 'GH100',
    variant: 'SXM5 · 96 GB',
    status: '已上市',
    summary:
      'NVIDIA 的 MIG 支持表确认 H20 96 GB 对应 GH100 和 CC 9.0。显存类型由 NIM 文档确认。带宽和功耗采用两份第三方记录交叉核查，列示的稠密矩阵峰值也来自第三方。',
    memory: 96,
    memoryType: 'HBM3',
    bandwidth: 4000,
    power: 400,
    link: 'NVLink',
    peaks: ['fp16', 'bf16'].map((format) =>
      m(format, 148, {
        note: '第三方附录明确为稠密，经销商同列对应 Tensor 数值。',
        refs: refs('aa', 'h20g'),
      }),
    ),
    network: [f('NVLink', '第三方列 900 GB/s，未在原表明确双向口径。', 'aa', 'h20g')],
    compute: [f('MIG', '最多 7 个实例。', 'mig')],
    software: [switchedVGPU('H20-96C')],
    notes: [
      f(
        '可用时间',
        '2024 年已有销售报道，NVIDIA 后续财报确认产品产生销售收入。最初公告日待核。',
        'h20d',
        'h20m',
      ),
      f('证据层级', '经销商另列 FP8 296 TFLOP/s 和 TF32 74 TFLOP/s，未明确稀疏口径，不进入比较图。', 'h20g'),
    ],
    refs: refs('mig', 'ha', 'hcc', 'aa', 'h20g', 'h20m'),
    evidence: {
      power: refs('aa', 'h20g'),
      bandwidth: refs('aa', 'h20g'),
      memoryType: refs('hcc'),
      memory: refs('mig'),
      chip: refs('mig'),
    },
  },
  '9.0',
  'mig',
)
const h20xl = record({
  id: 'h20-141',
  name: 'H20',
  family: 'Hopper',
  arch: 'hopper',
  role: dc,
  variant: 'SXM5 · 141 GB',
  status: '已部署',
  summary:
    'NVIDIA AI Enterprise 的 vGPU 支持列表独立列出 H20 SXM5 141 GB。NIM 支持表将 141 GB 的 H20-3e 对应到 232C，Pliops 已有八卡部署记录，首次交付时间待核。相同容量的 H200 不能作为规格替身。',
  memory: 141,
  memoryType: 'HBM3e',
  storage: [
    f(
      '部署配置',
      'Pliops 的八卡 H20-3e 系统每卡配有 141 GB HBM3e。SXM5 形态由 NVIDIA 的 vGPU 表独立确认。',
      'h20-pliops',
      'h20l',
      'h20-id',
    ),
  ],
  peaks: [],
  aliases: ['H20-3e'],
  software: [switchedVGPU('H20X-141C')],
  support: [
    {
      format: 'bf16',
      level: 'conditional',
      operation: 'Qwen3.8-Flash-Next 推理',
      software: 'NIM for VLM 2.1.1 · vLLM',
      detail:
        'H20-3e 141 GB 的四卡 TP4 配置，BF16 权重与 BF16 计算类型，最大上下文 262,144。另一项 FP8 配置没有说明具体元素编码。',
      refs: refs('h20-nim', 'h20-id', 'pci-slot', 'linux-ids'),
    },
  ],
  refs: refs('ha', 'h20l'),
})

const r4090 = record(
  {
    id: 'rtx-4090',
    name: 'GeForce RTX 4090',
    aliases: ['RTX 4090', '4090 FE'],
    variant: '桌面 · 24 GB',
    family: 'GeForce RTX',
    arch: 'ada',
    role: gear,
    uses: graphics,
    status: '已上市',
    chip: 'AD102',
    date: '2022-09-20',
    launch: '2022-10-12',
    summary:
      '桌面 RTX 4090 的 FP8 矩阵吞吐取决于累加器选择。同一乘数位宽下，FP16 与 FP32 累加的理论峰值相差一倍。笔记本同名产品不使用本页参数。',
    memory: 24,
    memoryType: 'GDDR6X',
    bandwidth: 1008,
    power: 450,
    bus: 'PCIe 4.0',
    specs: chip('TSMC 4N', 76.3, 608.5),
    compute: [...cores(16384, 512, 128), f('GPU Boost', '2520 MHz')],
    storage: [...ram(384, false), f('L2', '72 MB'), f('显存速率', '21 Gb/s / 针脚')],
    peaks: [
      s('fp32', 82.6),
      s('fp16', 82.6),
      s('bf16', 82.6),
      ...pair('tf32', 82.6, 165.2),
      ...pair('bf16', 165.2, 330.4, 'FP32'),
      ...pair('fp16', 330.3, 660.6, 'FP16'),
      ...pair('fp16', 165.2, 330.4, 'FP32'),
      ...pair('fp8', 660.6, 1321.2, 'FP16'),
      ...pair('fp8', 330.3, 660.6, 'FP32'),
      ...pair('int8', 660.6, 1321.2),
      ...pair('int4', 1321.2, 2642.4),
    ].map((p) => ({
      ...p,
      refs: refs('ge'),
      note: '按 2520 MHz Boost。FP8 的 FP32 累加行采用白皮书修订值。',
    })),
    refs: refs('ge', 'd40', 'eb'),
    evidence: { date: refs('d40'), launch: refs('eb') },
  },
  '8.9',
)
const ada6000 = record(
  {
    id: 'rtx-6000-ada',
    name: 'RTX 6000 Ada',
    variant: '工作站 · 48 GB',
    aliases: ['RTX 6000 Ada Generation'],
    family: 'RTX 工作站',
    arch: 'ada',
    role: pro,
    uses: graphics,
    chip: 'AD102',
    date: '2022-09-20',
    expected: '2022-12',
    summary:
      'RTX 6000 Ada 使用 48 GB GDDR6。虽然型号也带有 6000，但它位于 RTX A6000 与 RTX PRO 6000 Blackwell 之间，支持的矩阵输入和后者的 FP4 块缩放路径不同。',
    memory: 48,
    memoryType: 'GDDR6',
    bandwidth: 960,
    power: 300,
    bus: pcie(4),
    specs: chip('TSMC 4N', 76.3, 608.5),
    compute: [...cores(18176, 568, 142), f('GPU Boost', '2505 MHz', 'gb')],
    storage: ram(384, false),
    peaks: [
      s('fp32', 91.1),
      s('fp16', 91.1),
      s('bf16', 91.1),
      ...pair('tf32', 182.1, 364.2),
      ...pair('bf16', 364, 728, 'FP32'),
      ...['FP16', 'FP32'].flatMap((acc) => [
        ...pair('fp16', 364, 728, acc),
        ...pair('fp8', 728.5, 1457, acc),
      ]),
      ...pair('int8', 728.5, 1457),
    ].map((p) => ({ ...p, refs: refs('gb'), note: '白皮书表 4，GPU Boost 2505 MHz。' })),
    refs: refs('ada6', 'gb', 'd6a', 'ge'),
    evidence: { date: refs('d6a'), chip: refs('gb') },
  },
  '8.9',
)
function lovelace(accelerated: boolean) {
  const label = accelerated ? 'L40S' : 'L40'
  const sheet = label.toLowerCase()
  const press = accelerated ? 'dl4' : 'dl'
  const mix = accelerated ? [362.05, 733] : [181.05, 362.1]
  const narrow = accelerated ? [733, 1466] : [362, 724]
  return record(
    {
      id: sheet,
      name: label,
      variant: 'PCIe · 48 GB',
      arch: 'ada',
      family: 'L 系列',
      role: dc,
      uses: graphics,
      date: accelerated ? '2023-08-08' : '2022-09-20',
      ...(accelerated ? {} : { chip: 'AD102' }),
      summary: accelerated
        ? 'L40S 继续使用 48 GB ECC GDDR6。与 L40 相比，FP8 稠密峰值从 362 升至 733 TFLOP/s，最大功耗升到 350 W。该卡使用机箱风道散热。'
        : 'L40 面向图形、虚拟工作站和推理。与启用相近数量计算单元的 RTX 6000 Ada 相比，L40 的显存带宽为 864 GB/s，矩阵吞吐也应按各自产品表读取。',
      memory: 48,
      memoryType: 'GDDR6',
      power: accelerated ? 350 : 300,
      bandwidth: 864,
      bus: pcie(4),
      compute: [...cores(18176, 568, accelerated ? undefined : 142), f('MIG', '不支持。', sheet)],
      storage: [f('ECC', '支持。', sheet), ...(accelerated ? [] : [f('L2', '96 MB', 'ge')])],
      network: accelerated ? [f('NVLink', '不支持。', 'l40s')] : [],
      peaks: [
        s('fp32', accelerated ? 91.6 : 90.5),
        ...pair('tf32', accelerated ? 183 : 90.5, accelerated ? 366 : 181),
        ...['fp16', 'bf16'].flatMap((format) => pair(format, mix[0], mix[1])),
        ...['fp8', 'int8'].flatMap((format) => pair(format, narrow[0], narrow[1])),
        ...pair('int4', accelerated ? 733 : 724, accelerated ? 1466 : 1448),
      ].map((p) => ({ ...p, refs: refs(sheet) })),
      notes: accelerated
        ? [
            f(
              '稀疏比例',
              '官网完整表按原样列 FP16 / BF16 为 362.05 和 733。二者并非精确两倍，未用公式改写。',
              'l40s',
            ),
          ]
        : [],
      refs: refs(sheet, press, 'ge', accelerated ? 'l40' : 'ada6'),
      evidence: { date: refs(press), peaks: refs(sheet) },
    },
    '8.9',
  )
}

function a100(memory: number, pcieBoard: boolean) {
  const large = memory === 80
  const bus = pcieBoard ? 'PCIe' : 'SXM4'
  const bw = large ? (pcieBoard ? 1935 : 2039) : 1555
  const watts = pcieBoard ? (large ? 300 : 250) : 400
  const release = pcieBoard ? (large ? 'a100-80pcie-isc' : 'aa1') : large ? 'da80' : 'amp'
  const sources = refs('a100', 'amp', 'mig', ...(large ? ['da80'] : []), ...(pcieBoard ? [release] : []))
  return record(
    {
      id: 'a100-' + (pcieBoard ? 'pcie' : 'sxm') + '-' + memory,
      name: 'A100',
      variant: bus + ' · ' + memory + ' GB',
      arch: 'ampere',
      chip: 'GA100',
      role: dc,
      family: 'A 系列',
      aliases: ['A100 ' + memory + 'GB', 'A100 ' + bus],
      date: pcieBoard ? (large ? '2021-06-28' : '2020-06-22') : large ? '2020-11-16' : '2020-05-14',
      summary:
        'A100 ' +
        bus +
        ' ' +
        memory +
        ' GB 的计算核心同时支持 BF16 训练、TF32 矩阵乘法和 FP64 Tensor 运算。' +
        (large
          ? '80 GB PCIe 与 SXM4 版本的带宽分别为 1935 与 2039 GB/s。'
          : '40 GB 的两个版本带宽均为 1555 GB/s，功耗上限与互联拓扑有所不同。'),
      memory,
      memoryType: large ? 'HBM2e' : 'HBM2',
      power: watts,
      bandwidth: bw,
      bus: 'PCIe 4.0',
      ...nv(600, 'NVLink 3'),
      compute: [
        ...cores(6912, 432, 108),
        f('MIG', '最多 7 个实例，每实例可分 ' + (large ? 10 : 5) + ' GB。', 'a100'),
      ],
      specs: chip('TSMC N7', 54.2, 826),
      storage: [
        f('L2', '40 MB，可控制数据驻留。', 'amp'),
        ...(large && pcieBoard ? [f('显存位宽', '5120 bit', 'a180pc')] : []),
      ],
      network: [
        f(
          'NVLink 拓扑',
          pcieBoard ? '使用双 GPU 桥接，不能据此推断任意多卡全互联。' : '经 HGX A100 服务器基板互联。',
          'a100',
        ),
      ],
      software: [f('CUDA 11', '引入 Ampere 新数据类型、异步复制与稀疏特性的编程支持。', 'amp')],
      peaks: [
        s('fp64', 9.7),
        m('fp64', 19.5),
        s('fp32', 19.5),
        ...pair('tf32', 156, 312),
        ...pair('fp16', 312, 624),
        ...pair('bf16', 312, 624),
        ...pair('int8', 624, 1248),
      ]
        .map((p) => ({ ...p, refs: refs('a100') }))
        .concat(
          !pcieBoard && !large
            ? [s('fp16', 78), s('bf16', 39), ...pair('int4', 1248, 2496)].map((p) => ({
                ...p,
                refs: refs('amp'),
              }))
            : [],
        ),
      research: [
        f(
          'DLRM',
          '产品数据表的 HugeCTR 推荐模型示例使用不同的 batch size。解读吞吐前应同时比较容量和批量设置。',
          'a100',
        ),
      ],
      notes:
        pcieBoard && large
          ? [
              f(
                '时间范围',
                '80 GB 系列于 2020 年公布。2021 年 6 月 28 日的 ISC 公告单独列出了 PCIe 版。',
                'da80',
                'a100-80pcie-isc',
                'a180pc',
              ),
            ]
          : [],
      refs: sources,
      evidence: {
        chip: refs('mig'),
        power: refs('a100'),
        memory: refs('a100'),
        bandwidth: refs('a100'),
        date: refs(release),
      },
    },
    '8.0',
    'mig',
  )
}
function a800(pcieBoard: boolean) {
  const peaks = [
    s('fp64', 9.7),
    m('fp64', 19.5),
    s('fp32', 19.5),
    ...pair('tf32', 156, 312),
    ...pair('fp16', 312, 624),
    ...pair('bf16', 312, 624),
    ...pair('int8', 624, 1248),
    ...pair('int4', 1248, 2496),
  ]
  return record({
    id: pcieBoard ? 'a800-pcie-80' : 'a800-sxm-80',
    name: 'A800',
    variant: pcieBoard ? 'PCIe · 80 GB' : 'HGX SXM4 · 80 GB',
    arch: 'ampere',
    family: 'A 系列',
    role: dc,
    aliases: ['A800 80GB', pcieBoard ? '4X67A86324' : 'BVZX'],
    summary:
      'A800 80 GB 在 NVIDIA 的产品支持清单中区分 PCIe 与 HGX。此处登记 Lenovo ' +
      (pcieBoard ? '被动散热的 300 W PCIe 板卡。' : 'BVZX 水冷四模组基板明确列出的 500 W 配置。') +
      '该选件已从 Lenovo 产品目录撤售。',
    memory: 80,
    power: pcieBoard ? 300 : 500,
    bandwidth: pcieBoard ? 1935 : 2039,
    bus: pcie(4),
    ...nv(400),
    storage: [
      f('ECC', '支持。', 'a8s'),
      f('显存代际', 'Lenovo 正文写 HBM2E，表 2 写 HBM2。两处冲突，暂不据此筛选具体类型。', 'a8s'),
    ],
    peaks: peaks.map((p) => ({ ...p, refs: refs('a8s') })),
    notes: [
      f(
        '供货范围',
        '驱动清单记录的是 GPU 形态。Lenovo 选件的上市日仍待核实，不能从系列销售报道或驱动日期推断。',
        'altd',
        'seck',
      ),
      f(
        '核心计数',
        '未确认整机资料的 8192 个 CUDA Core 是否采用完整芯片口径，不计作实际启用数。',
        'a8s',
        'amp',
      ),
    ],
    software: pcieBoard
      ? [f('NVIDIA AI Enterprise', 'vGPU 支持表列有对应的 80 GB 配置。', 'ha')]
      : [switchedVGPU('A800DX-80C')],
    refs: refs('a8s', 'ha', 'seck'),
  })
}
function a800active() {
  const peaks = [s('fp32', 19.5), s('fp64', 9.7)].map((p) => ({ ...p, refs: refs('a800') }))
  return record({
    id: 'a800-active',
    name: 'A800',
    variant: 'Active · 40 GB',
    arch: 'ampere',
    family: 'A 系列',
    role: pro,
    summary:
      '40 GB Active 是带主动散热的工作站 PCIe 卡。240 W 的功耗、40 GB HBM2 和 400 GB/s NVLink 区分于 80 GB 服务器型号。',
    memory: 40,
    memoryType: 'HBM2',
    bandwidth: 1500,
    power: 240,
    bus: pcie(4),
    ...nv(400),
    compute: [...cores(6912, 432), f('MIG', '最多 7 个 5 GB 实例。', 'a800')],
    software: [f('NVIDIA AI Enterprise', '产品表记载随卡三年订阅。实际权益以具体订单为准。', 'a800')],
    peaks,
    notes: [f('Tensor 峰值', '数据表列 623.8 TFLOP/s，未在该行标明输入与稀疏口径。', 'a800')],
    refs: refs('a800', 'ha'),
  })
}
function a30() {
  return record(
    {
      id: 'a30',
      name: 'A30',
      variant: 'PCIe · 24 GB',
      family: 'A 系列',
      arch: 'ampere',
      role: dc,
      date: '2021-04-12',
      chip: 'GA100',
      summary:
        'A30 在 165 W 的 TDP 下提供 24 GB HBM2 与 FP64 Tensor Core。它适合混合推理和计算任务，MIG 可将 GPU 划分为最多四个实例。',
      memory: 24,
      memoryType: 'HBM2',
      bandwidth: 933,
      power: 165,
      bus: 'PCIe 4.0',
      ...nv(200, 'NVLink 3'),
      compute: [f('MIG', '单个 24 GB、两个 12 GB 或四个 6 GB 实例。', 'a30')],
      network: [f('拓扑', 'NVLink Bridge 最多连接两张卡。', 'a30')],
      peaks: [
        s('fp64', 5.2),
        m('fp64', 10.3),
        s('fp32', 10.3),
        ...pair('tf32', 82, 165),
        ...pair('fp16', 165, 330),
        ...pair('bf16', 165, 330),
        ...pair('int8', 330, 661),
        ...pair('int4', 661, 1321),
      ],
      refs: refs('a30', 'mig', 'a10-a30-gtc'),
      evidence: { date: refs('a10-a30-gtc'), chip: refs('mig'), peaks: refs('a30') },
    },
    '8.0',
    'mig',
  )
}

function ga102(workstation: boolean) {
  const [fp32, fp16, fp16s, tf32, tf32s, i8, i8s, i4, i4s] = workstation
    ? [38.7, 154.8, 309.6, 77.4, 154.8, 309.7, 619.4, 619.3, 1238.6]
    : [37.4, 149.7, 299.4, 74.8, 149.6, 299.3, 598.6, 598.7, 1197.4]
  const sheet = workstation ? 'a6000' : 'a40'
  return record(
    {
      id: workstation ? 'rtx-a6000' : 'a40',
      name: workstation ? 'RTX A6000' : 'A40',
      variant: workstation ? '工作站 · 48 GB' : 'PCIe · 48 GB',
      family: workstation ? 'RTX 工作站' : 'A 系列',
      arch: 'ampere',
      chip: 'GA102',
      role: workstation ? pro : dc,
      uses: graphics,
      date: '2020-10-05',
      ...(workstation ? { launch: '2020-12-15', status: '已上市' } : {}),
      summary: workstation
        ? 'RTX A6000 使用 GA102，支持半精度、BF16 和 TF32 矩阵乘法。CC 8.6 没有原生 FP8 矩阵乘法。在这张卡上做 FP8 数值模拟，不能据此测量原生加速比。'
        : 'A40 将 48 GB ECC 显存和第三代 Tensor Core 带入服务器可视化工作负载。它与 RTX A6000 同用 GA102，显存速率和 Boost 时钟不同。',
      memory: 48,
      memoryType: 'GDDR6',
      bandwidth: workstation ? 768 : 696,
      power: 300,
      bus: pcie(4),
      ...nv(112.5, 'NVLink 3'),
      specs: [
        ...chip('Samsung 8N', 28.3, 628.4),
        f(
          '日期依据',
          '10 月 5 日为美国媒体报道的公布日。NVIDIA 日本博客 10 月 7 日介绍了两款 48 GB 产品。',
          'dtxl',
          'ga102-jp',
        ),
      ],
      compute: [...cores(10752, 336, 84), f('GPU Boost', workstation ? '1800 MHz' : '1740 MHz', 'ga10')],
      storage: [...ram(384), f('L2', '6 MB', 'ga10')],
      network: [
        f('双卡互联', '112.5 GB/s 为双向总带宽。' + (workstation ? '需另配 NVLink 桥。' : ''), sheet),
      ],
      peaks: [
        s('fp32', fp32),
        s('fp16', fp32),
        s('bf16', fp32),
        ...pair('tf32', tf32, tf32s),
        ...pair('fp16', fp16, fp16s, 'FP16'),
        ...pair('fp16', fp16, fp16s, 'FP32'),
        ...pair('bf16', fp16, fp16s, 'FP32'),
        ...pair('int8', i8, i8s),
        ...pair('int4', i4, i4s),
      ].map((p) => ({ ...p, refs: refs('ga10'), note: 'GA102 白皮书表 3，按 GPU Boost。' })),
      notes: workstation
        ? [
            f(
              '末位差异',
              '简表列稀疏 Tensor 309.7 TFLOP/s。白皮书按累加类型给出 309.6，本页采用后者。',
              'a6000',
              'ga10',
            ),
          ]
        : [],
      refs: refs(sheet, 'ga10', 'dtxl', ...(workstation ? ['a40z'] : [])),
      evidence: {
        date: refs('dtxl'),
        chip: refs('ga10'),
        duplexGBs: refs(sheet),
        ...(workstation ? { launch: refs('a40z') } : {}),
      },
    },
    '8.6',
  )
}

function pascal(memory: number, pcieBoard: boolean) {
  const legacy = memory === 12
  const bus = pcieBoard ? 'PCIe' : 'SXM2'
  return record(
    {
      id: 'p100-' + (pcieBoard ? 'pcie-' + memory : 'sxm'),
      name: 'P100',
      variant: bus + ' · ' + memory + ' GB',
      aliases: ['Tesla P100', 'Tesla P100 ' + bus],
      family: 'Tesla',
      arch: 'pascal',
      chip: 'GP100',
      role: dc,
      date: pcieBoard ? '2016-06-19' : '2016-04-05',
      summary:
        'P100 使用 CoWoS 封装和 HBM2，在 Tensor Core 出现之前通过通用运算单元处理半精度。' +
        (pcieBoard
          ? 'PCIe 版没有 SXM2 的 NVLink，12 GB 型号还缩减了显存位宽。'
          : 'SXM2 版拥有四条 NVLink，可在支持的系统中直接访问其他 GPU。'),
      memory,
      memoryType: 'HBM2',
      bandwidth: legacy ? 549 : 732,
      power: pcieBoard ? 250 : 300,
      bus: pcieBoard ? pcie(3) : 'SXM2',
      ...(pcieBoard ? {} : nv(160, 'NVLink 1')),
      compute: [
        ...cores(3584, undefined, 56),
        f('寄存器', '每 SM 256 KB。', 'pas'),
        f('Tensor Core', '不适用。', 'v11'),
      ],
      storage: [...ram(legacy ? 3072 : 4096, false), f('L2', '4096 KB', 'pas')],
      specs: [...chip('TSMC 16 nm FinFET', 15.3, 610), f('封装', 'CoWoS + HBM2', 'p100s')],
      peaks: [
        s('fp64', pcieBoard ? 4.7 : 5.3),
        s('fp32', pcieBoard ? 9.3 : 10.6),
        s('fp16', pcieBoard ? 18.7 : 21.2),
      ],
      notes: pcieBoard
        ? [
            f(
              '带宽修订',
              '早期发布稿使用 720 / 540 GB/s。采用同年 10 月数据表和 2017 应用指南的 732 / 549 GB/s。',
              'p100pci',
              'p100',
              'p100s',
            ),
          ]
        : [],
      refs: refs('pas', 'p100s', ...(pcieBoard ? ['p100', 'p100pci'] : [])),
      evidence: { date: refs(pcieBoard ? 'p100pci' : 'pas'), peaks: refs('p100s') },
    },
    '6.0',
  )
}
function titan() {
  return record(
    {
      id: 'titan-xp',
      name: 'TITAN Xp',
      family: 'TITAN',
      variant: 'Pascal · 12 GB',
      arch: 'pascal',
      role: gear,
      uses: graphics,
      aliases: ['TitanXP', 'TITAN Xp Pascal'],
      chip: 'GP102',
      date: '2017-04-06',
      launch: '2017-04-06',
      status: '已上市',
      summary:
        'TITAN Xp 使用 3840 个 CUDA Core 和 12 GB GDDR5X。与前一代 TITAN X Pascal 区分时可先看核心数。此卡没有 Tensor Core，无法使用 RTX A6000 的 BF16 或 TF32 矩阵路径。',
      memory: 12,
      memoryType: 'GDDR5X',
      power: 250,
      bandwidth: 547.7,
      bus: 'PCIe 3.0',
      compute: [
        ...cores(3840),
        f('Boost', '1582 MHz', 'txp'),
        f(
          '芯片识别',
          '驱动表列出 TITAN Xp 的 PCI ID 为 1B02，落在 GP102 的 1B00–1B7F 区间。',
          'linux-ids',
          'pci-chip',
        ),
      ],
      storage: [...ram(384, false), f('显存速率', '11.4 Gb/s', 'txp')],
      network: [f('SLI', '原产品页列 SLI HB Bridge，不当作 CUDA 训练的专用高速互联。', 'txp')],
      peaks: [s('fp32', 12, { note: '原厂取整的单精度峰值。', refs: refs('txp') })],
      notes: [
        f(
          '日期依据',
          '美国媒体于 4 月 6 日报道公布及开售。NVIDIA 日本博客次日介绍该产品，并注明当地发售日尚未确定。',
          'dp',
          'txp-jp',
        ),
      ],
      refs: refs('txp', 'dp', 'legacy'),
      evidence: { date: refs('dp'), launch: refs('dp'), chip: refs('linux-ids', 'pci-chip', 'dp') },
    },
    '6.1',
  )
}
function volta(memory: number, pcieBoard: boolean) {
  const bus = pcieBoard ? 'PCIe' : 'SXM2'
  const large = memory === 32
  return record(
    {
      id: 'v100-' + (pcieBoard ? 'pcie' : 'sxm') + '-' + memory,
      name: 'V100',
      variant: bus + ' · ' + memory + ' GB',
      arch: 'volta',
      aliases: ['Tesla V100', 'V100 ' + memory + 'GB'],
      family: 'Tesla',
      role: dc,
      chip: 'GV100',
      ...(large || !pcieBoard ? { date: large ? '2018-03-27' : '2017-05-10' } : {}),
      summary:
        'V100 将第一代 Tensor Core 用于 FP16 混合精度矩阵计算。' +
        (large ? '32 GB 版本主要扩充 HBM2 容量，未同时翻倍带宽。' : '16 GB 为首批容量。') +
        (pcieBoard ? 'PCIe 版使用主机总线，功耗上限为 250 W。' : 'SXM2 版可使用第二代 NVLink。'),
      memory,
      memoryType: 'HBM2',
      power: pcieBoard ? 250 : 300,
      bandwidth: 900,
      ...(pcieBoard ? { bus: 'PCIe 3.0' } : { ...nv(300, 'NVLink 2'), bus: 'SXM2' }),
      specs: chip('12 nm FFN', 21.1, 815),
      compute: cores(5120, 640, 80),
      storage: [f('L2', '6144 KB', 'v11'), f('共享内存', '每 SM 最多 96 KB。', 'v11')],
      peaks: [
        s('fp32', pcieBoard ? 14 : 15.7),
        s('fp64', pcieBoard ? 7 : 7.8),
        m('fp16', pcieBoard ? 112 : 125, {
          note: '第一代 Tensor Core 半精度乘数。',
          refs: refs('v100', 'v11'),
        }),
      ],
      refs: refs('v100', 'v11', large ? 'v32a' : pcieBoard ? 'vpc' : 'dv'),
      evidence: {
        ...(large || !pcieBoard ? { date: refs(large ? 'v32a' : 'dv') } : {}),
        peaks: refs('v100', 'v11'),
      },
    },
    '7.0',
  )
}
function t4() {
  return record(
    {
      id: 't4',
      name: 'T4',
      family: 'Tesla',
      aliases: ['Tesla T4'],
      variant: 'PCIe · 16 GB',
      arch: 'turing',
      role: dc,
      uses: ['推理', '图形'],
      date: '2018-09-12',
      summary:
        'T4 是面向服务器推理的低功耗 PCIe GPU，支持 INT8 和 INT4 矩阵运算。对比时注意不同产品资料给出的显存带宽有修订。',
      memory: 16,
      memoryType: 'GDDR6',
      power: 70,
      bandwidth: 320,
      bus: pcie(3),
      storage: [f('L2', '4096 KB', 'ge'), f('ECC', '支持。', 'ge')],
      compute: cores(2560, 320),
      peaks: [
        s('fp32', 8.1),
        m('fp16', 65, { acc: 'FP32', refs: refs('ge', 't4', 't4sp') }),
        m('int8', 130),
        m('int4', 260),
      ],
      notes: [
        f(
          '带宽版本',
          '采用 NVIDIA Ada 白皮书表 5 中 T4 的 320 GB/s。同表 L4 为 300 GB/s。T4 早期数据表 951643 也写作 300 GB/s，现行 T4 网页写作 320+ GB/s。',
          'ge',
          't4',
          't4sp',
        ),
      ],
      refs: refs('t4', 't4d', 't4sp', 'ge'),
      evidence: { date: refs('t4d') },
    },
    '7.5',
  )
}

const l4 = record(
  {
    id: 'l4',
    name: 'L4',
    variant: 'PCIe · 24 GB',
    family: 'L 系列',
    arch: 'ada',
    role: dc,
    uses: ['推理', '图形'],
    date: '2023-03-21',
    chip: 'AD104',
    summary:
      '单槽半高推理卡。把视频解码、模型推理和编码放到同一张卡时，编解码单元和矩阵核心分别承担不同环节。FP8 的 485 TFLOP/s 含结构化稀疏。',
    memory: 24,
    memoryType: 'GDDR6',
    bandwidth: 300,
    power: 72,
    bus: pcie(4),
    compute: [
      ...cores(7424, 232, 58),
      f('芯片组织', '5 个 GPC、29 个 TPC，58 个第三代 RT Core。', 'ge'),
      f('视频引擎', '2 个编码器、4 个视频解码器和 4 个 JPEG 解码器。', 'ge'),
    ],
    storage: [f('L2', '49,152 KB', 'ge'), f('ECC', '支持。', 'ge')],
    specs: [f('最大 TDP', '72 W，单槽半高 PCIe 板卡。', 'ge', 'l4')],
    peaks: [
      s('fp32', 30.3),
      ...pair('tf32', 60, 120),
      ...pair('bf16', 121, 242),
      ...pair('fp16', 121, 242),
      ...pair('fp8', 242, 485),
      ...pair('int8', 242, 485),
      ...pair('int4', 484, 969),
    ],
    notes: [
      f(
        '原表取整',
        '白皮书同时给出稠密与稀疏值。FP8 的 242 与 485 均沿用原表，没有从其中一个反推另一个。',
        'ge',
        'l4',
      ),
    ],
    refs: refs('ge', 'l4', 'dh1'),
    evidence: { date: refs('dh1'), chip: refs('ge'), bus: refs('l4'), peaks: refs('ge') },
  },
  '8.9',
)

const a10 = record(
  {
    id: 'a10',
    name: 'A10',
    variant: 'PCIe · 24 GB',
    family: 'A 系列',
    arch: 'ampere',
    role: dc,
    uses: ['推理', '图形'],
    date: '2021-04-12',
    summary:
      'A10 将视频、图形和 AI 推理放入一张全高全长单槽卡。它与同日发布的 A30 都配备 24 GB 显存，A10 使用 GDDR6，计算能力为 8.6。',
    memory: 24,
    memoryType: 'GDDR6',
    bandwidth: 600,
    power: 150,
    bus: 'PCIe 4.0',
    compute: [
      f('RT Core', '72 个第二代光追核心。', 'a10'),
      f('视频引擎', '1 个编码器、2 个解码器，支持 AV1 解码。', 'a10'),
    ],
    software: [f('虚拟 GPU', '数据表列出 vPC、vApps、RTX vWS 和 NVIDIA AI Enterprise。', 'a10')],
    specs: [f('最大 TDP', '150 W，单槽全高全长板卡。', 'a10')],
    peaks: [
      s('fp32', 31.2),
      ...pair('tf32', 62.5, 125),
      ...pair('bf16', 125, 250),
      ...pair('fp16', 125, 250),
      ...pair('int8', 250, 500),
      ...pair('int4', 500, 1000),
    ],
    refs: refs('a10', 'a10-a30-gtc'),
    evidence: { date: refs('a10-a30-gtc'), peaks: refs('a10') },
  },
  '8.6',
)

function ampereWorkstation(model: 'a4000' | 'a5000') {
  const dual = model === 'a5000'
  const memory = dual ? 24 : 16
  return record(
    {
      id: 'rtx-' + model,
      name: 'RTX ' + model.toUpperCase(),
      variant: '工作站 · ' + memory + ' GB',
      family: 'RTX 工作站',
      arch: 'ampere',
      role: pro,
      uses: graphics,
      date: '2021-04-12',
      summary: dual
        ? 'RTX A5000 以 24 GB ECC 显存和双槽主动散热设计面向工作站。可用桥接器连接两张卡，应用程序需要显式支持多卡访问。'
        : 'RTX A4000 把 16 GB ECC 显存和第三代 Tensor Core 集成到单槽工作站卡中。适合在机箱空间和供电受限时评估半精度推理。',
      memory,
      memoryType: 'GDDR6',
      bandwidth: dual ? 768 : 448,
      power: dual ? 230 : 140,
      bus: pcie(4),
      specs: [
        f(
          '功耗与散热',
          dual ? '最大板功耗 230 W，主动散热，双槽。' : '总板功耗 140 W，主动散热，单槽。',
          model,
        ),
      ],
      compute: [
        ...cores(dual ? 8192 : 6144, dual ? 256 : 192),
        f('RT Core', dual ? '64 个第二代光追核心。' : '48 个第二代光追核心。', model),
        f(
          'Tensor 汇总值',
          dual
            ? '资料列 222.2 TFLOP/s 的有效值，未给出乘数格式及累加条件。'
            : '资料列 153.4 TFLOP/s 的稀疏有效值，未给出乘数格式及累加条件。',
          model,
        ),
      ],
      storage: ram(dual ? 384 : 256),
      ...(dual
        ? {
            ...nv(112.5, 'NVLink'),
            network: [
              f(
                '互联条件',
                '两张 RTX A5000 间的双向总带宽。需另配 NVLink 桥，两卡合计 48 GB 仅限支持该功能的应用。',
                'a5000',
              ),
            ],
          }
        : {}),
      peaks: [s('fp32', dual ? 27.8 : 19.2, { note: '按 GPU Boost 计算的单精度峰值。', refs: refs(model) })],
      refs: refs(model, 'rtx-amp-ann'),
      evidence: { date: refs('rtx-amp-ann'), power: refs(model), bandwidth: refs(model) },
    },
    '8.6',
  )
}

// The dense and sparse columns are independently rounded in GA102 tables 2, 9 and 10.
// Keep the FE-specific accumulator rows separate from GA102 workstation SKUs.
const rtx30Specifications = {
  '3070': {
    cuda: 5888,
    tensor: 184,
    sm: 46,
    gpc: 6,
    tpc: 23,
    boost: 1725,
    mem: 8,
    bits: 256,
    rate: 14,
    bw: 448,
    l2: 4096,
    power: 220,
    launch: '2020-10-29',
    table: '10',
    fp32: 20.3,
    fp16: 81.3,
    fp16s: 162.6,
    fp32acc: 40.6,
    i8: 162.6,
    i4: 325.2,
    i4s: 650.4,
    summary:
      'RTX 3070 创始版使用 GA104 和 8 GB GDDR6。芯片完整配置有 48 个 SM，本卡启用 46 个。GA104 不提供 NVLink。',
  },
  '3080': {
    cuda: 8704,
    tensor: 272,
    sm: 68,
    gpc: 6,
    tpc: 34,
    boost: 1710,
    mem: 10,
    bits: 320,
    rate: 19,
    bw: 760,
    l2: 5120,
    power: 320,
    launch: '2020-09-17',
    table: '2',
    fp32: 29.8,
    fp16: 119,
    fp16s: 238,
    fp32acc: 59.5,
    i8: 238,
    i4: 476,
    i4s: 952,
    summary:
      '首发 RTX 3080 创始版配备 10 GB GDDR6X，启用 68 个 SM。比较同名产品时先核对容量与显存位宽，避免把这一组峰值赋给不同容量的版本。',
  },
  '3090': {
    cuda: 10496,
    tensor: 328,
    sm: 82,
    gpc: 7,
    tpc: 41,
    boost: 1695,
    mem: 24,
    bits: 384,
    rate: 19.5,
    bw: 936,
    l2: 6144,
    power: 350,
    launch: '2020-09-24',
    table: '9',
    fp32: 35.6,
    fp16: 142,
    fp16s: 284,
    fp32acc: 71,
    i8: 284,
    i4: 568,
    i4s: 1136,
    summary:
      'RTX 3090 创始版使用 GA102 和 24 GB GDDR6X。同为 FP16 输入，采用 FP32 累加时的稠密矩阵峰值是 71 TFLOP/s，采用 FP16 累加时为 142 TFLOP/s。',
  },
}
function rtx30(model: keyof typeof rtx30Specifications) {
  const d = rtx30Specifications[model]
  const small = model === '3070'
  const release = 'd' + model
  return record(
    {
      id: 'rtx-' + model,
      name: 'GeForce RTX ' + model,
      aliases: ['RTX ' + model, model + ' FE'],
      variant: 'Founders Edition · ' + d.mem + ' GB',
      family: 'GeForce RTX',
      arch: 'ampere',
      role: gear,
      uses: graphics,
      status: '已上市',
      chip: small ? 'GA104' : 'GA102',
      date: '2020-09-01',
      launch: d.launch,
      summary: d.summary,
      memory: d.mem,
      memoryType: small ? 'GDDR6' : 'GDDR6X',
      bandwidth: d.bw,
      power: d.power,
      bus: 'PCIe 4.0',
      specs: [
        ...chip('Samsung 8N', small ? 17.4 : 28.3, small ? 392.5 : 628.4),
        f('TGP', d.power + ' W', 'ga10'),
      ],
      compute: [
        ...cores(d.cuda, d.tensor, d.sm),
        f('芯片组织', d.gpc + ' 个 GPC、' + d.tpc + ' 个 TPC、' + d.sm + ' 个第二代 RT Core。', 'ga10'),
        f('GPU Boost', d.boost + ' MHz', 'ga10'),
      ],
      storage: [
        ...ram(d.bits, false),
        f('L2', d.l2 + ' KB', 'ga10'),
        f('显存速率', d.rate + ' Gb/s / 针脚', 'ga10'),
      ],
      ...(model === '3090'
        ? {
            ...nv(112.5, 'NVLink 3'),
            network: [
              f('双卡桥接', '第三代 NVLink，四条链路每条单向 14.0625 GB/s，合计单向 56.25 GB/s。', 'ga10'),
            ],
          }
        : {}),
      peaks: [
        s('fp32', d.fp32),
        s('fp16', d.fp32),
        s('bf16', d.fp32),
        ...pair('tf32', d.fp32, d.fp32acc),
        ...pair('fp16', d.fp16, d.fp16s, 'FP16'),
        ...pair('fp16', d.fp32acc, d.fp16, 'FP32'),
        ...pair('bf16', d.fp32acc, d.fp16, 'FP32'),
        ...pair('int8', d.i8, d.i4),
        ...pair('int4', d.i4, d.i4s),
      ].map((p) => ({
        ...p,
        refs: refs('ga10'),
        note: '白皮书表 ' + d.table + '，按 ' + d.boost + ' MHz GPU Boost。',
      })),
      refs: refs('ga10', 'd30', release),
      evidence: {
        date: refs('d30'),
        launch: refs(release, 'd30'),
        power: refs('ga10'),
        bandwidth: refs('ga10'),
      },
    },
    '8.6',
  )
}

const titanRtx = record(
  {
    id: 'titan-rtx',
    name: 'TITAN RTX',
    variant: '桌面 · 24 GB',
    family: 'TITAN',
    arch: 'turing',
    role: gear,
    uses: graphics,
    date: '2018-12-03',
    chip: 'TU102',
    summary:
      'TITAN RTX 使用 Turing 第二代 Tensor Core。厂商在白皮书中并列给出两种 FP16 输入的累加路径，两者在这张卡上的理论吞吐相同。',
    memory: 24,
    memoryType: 'GDDR6',
    bandwidth: 672,
    power: 280,
    bus: pcie(3),
    ...nv(100),
    specs: [...chip('TSMC 12 nm FFN', 18.6, 754), f('TGP', '280 W', 'ga10')],
    compute: [
      ...cores(4608, 576, 72),
      f('芯片组织', '6 个 GPC、36 个 TPC、72 个第一代 RT Core。', 'ga10'),
      f('GPU Boost', '1770 MHz', 'ga10'),
    ],
    storage: [...ram(384, false), f('L2', '6144 KB', 'ga10'), f('显存速率', '14 Gb/s / 针脚', 'ga10')],
    network: [
      f('双卡互联', '两张 TITAN RTX 桥接，NVLink 双向合计 100 GB/s。主机走 PCIe 3.0 ×16。', 'titan-sheet'),
    ],
    peaks: [
      s('fp32', 16.3),
      s('fp16', 32.6),
      m('fp16', 130.5, { acc: 'FP16' }),
      m('fp16', 130.5, { acc: 'FP32' }),
      m('int8', 261),
      m('int4', 522),
    ].map((p) => ({ ...p, refs: refs('ga10'), note: '白皮书表 9，按 1770 MHz GPU Boost。' })),
    refs: refs('ga10', 'd-titan-rtx', 'titan-sheet'),
    evidence: {
      date: refs('d-titan-rtx'),
      link: refs('titan-sheet'),
      bus: refs('titan-sheet'),
      duplexGBs: refs('titan-sheet'),
      bandwidth: refs('ga10'),
      power: refs('ga10'),
    },
  },
  '7.5',
)

export const devices: Device[] = [
  b200,
  workstation5000(false),
  workstation5000(true),
  laptop,
  workstation6000(false),
  workstation6000(true),
  server,
  r5090,
  b300,
  dell,
  rubin,
  cpx,
  rubinUltra,
  b100,
  hopper(false, false),
  h100pcie,
  hopper(false, true),
  h100sxm94,
  hopper(true, false),
  hopper(true, true),
  h20,
  h20xl,
  h800s,
  h800(false),
  h800(true),
  lovelace(true),
  lovelace(false),
  l4,
  ada6000,
  r4090,
  a100(80, false),
  a100(80, true),
  a100(40, false),
  a100(40, true),
  a800(false),
  a800(true),
  a800active(),
  a30(),
  a10,
  ga102(false),
  ga102(true),
  ampereWorkstation('a4000'),
  ampereWorkstation('a5000'),
  rtx30('3070'),
  rtx30('3080'),
  rtx30('3090'),
  titanRtx,
  t4(),
  volta(32, false),
  volta(16, false),
  volta(32, true),
  volta(16, true),
  titan(),
  pascal(16, false),
  pascal(16, true),
  pascal(12, true),
]
export { changes }
