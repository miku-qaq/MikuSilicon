import type { Change, Device, Fact, Source } from '../model'
import { fact, refs, src } from './vendors-shared'

const checked = '2026-12-30'
const zPaper = 'h-z100sm-paper'
const zEnv = 'h-z100sm-env'
const kRun = 'h-k500sm-run'
const kHardware = 'h-k500sm-host'
const bwBench = 'h-bw1102-bench'
const bwEnv = 'h-bw1102-env'
const bwTarget = 'h-flash-938'
const bwTest = 'h-bw1102-test'
const bwList = 'h-bw10-list'
const bwTable = 'h-bw10-table'
const bwNode = 'h-bw10-node'
const bwOther = 'h-bw10-gemm'
const strata = 'https://github.com/SonoL7/strata-qwen4-dcu/blob/12b311e51dc332878f9f8cc0bc3a26837e087fba/'
const flash = 'https://github.com/HYGON-AI/flash-train/blob/'
const benchmark = flash + '7f3f4425ee43b5b8a625ca75875783ebc11be8bc/benchmarks/'
const pilot =
  'https://github.com/Sherlolo/hcu-infer-pilot/blob/eb005842a679aaee19ea69638ab62abd882e6c1f/skills/'

export const board240Sources: Source[] = [
  src(
    zPaper,
    'Liu 等 · CCF Transactions on High Performance Computing',
    'Optimizing depthwise separable convolution on DCU',
    'https://link.springer.com/article/10.1007/s42514-024-00200-3',
    '2024-12-13 · DOI 10.1007/s42514-024-00200-3',
    '第 6.1 节 Platform · 表 2 前的实验环境',
    '曙光云平台的 Z100SM 含 64 个计算单元和 16 GB 全局显存。实验使用 DTK 23.04。论文未列目标架构。',
    '实验论文',
  ),
  src(
    zEnv,
    'ZhangXin8069 · PyQCU',
    'AC9R 环境事实表',
    'https://github.com/ZhangXin8069/PyQCU/blob/727740593fb8c3ff1229d2d1d9ca0a9e093e4711/skills/pyqcu-env-ac9r/references/environment-facts.md#L14',
    '7277405 · 2026-12-28',
    '第 14 行 DCU 与第 201–210 行单卡测试',
    '作者将计算节点的 Z100SM 对应到 gfx906 并记录每节点 4 卡。仅用于识别型号和目标，未把该节点当作论文的测试机。',
    '社区部署记录',
  ),
  src(
    kRun,
    'SonoL7 · strata-qwen4-dcu',
    'Strata Qwen4 DCU · 两台 gfx928 租用实例',
    strata + 'README.md#L132-L138',
    '12b311e · 2026-12-09',
    '作者的话 · gfx928 对照',
    '作者分别标出 K500SM_AI 和 K100-AI。前者为 120 CU、64 GB，后者为 128 CU、64 GB。两者均报告 gfx928。',
    '社区部署记录',
  ),
  src(
    kHardware,
    'SonoL7 · strata-qwen4-dcu',
    '目标机配置与实测参数 · K500SM_AI',
    strata + 'data/hardware.zh-CN.md#L31-L45',
    '12b311e · 2026-12-09',
    '第 1b 节 · 早期实例',
    '同一项目记录 65,520 MiB、DTK 26.04、HIP 6.3 以及限频现象。结果仅适用于该租用实例，未作额定规格。',
    '社区部署记录',
  ),
  src(
    bwBench,
    'HYGON-AI',
    'Flash-Train · GEMM FP32 测试环境快照',
    benchmark + 'results/gemm-fp32-20260929T143444.json#L3-L16',
    '7f3f442 · 2026-09-30',
    'meta.timestamp、meta.device 与软件版本',
    '9 月 29 日测试，9 月 30 日提交。设备名 BW1102，计数 8，total_memory_gb 为 144.0。arch 为 unknown，编译目标另查。',
    '厂商测试记录',
  ),
  src(
    bwEnv,
    'HYGON-AI',
    'Flash-Train · 设备信息采集方法',
    benchmark + 'ftrain_bench/env.py#L35-L42',
    '7f3f442 · 2026-09-30',
    '当前设备属性与 total_memory_gb 的换算',
    '从当前一张设备读取字节数，除以 2³⁰ 并保留一位小数，实际单位为 GiB。设备总数由另一个字段记录。',
    '厂商源码',
  ),
  src(
    bwTarget,
    'HYGON-AI',
    'Flash-Train · 运行时架构分派',
    flash + 'b9bf519f42b5cb048a79f678e3104038f14cf0a9/docs/usage.md#L105',
    'b9bf519 · 2026-12-22',
    '环境要求与第 230 行 gfx938 性能数据',
    '将 BW1100、BW1102、BW1300 并列为 gfx938，说明按 gcnArchName 分派。三者容量、代际和上市情况需分别核实。',
    '厂商开发文档',
  ),
  src(
    bwTest,
    'HYGON-AI',
    'Adapter-DAS · Mamba 状态写回测试',
    'https://github.com/HYGON-AI/adapter-das/blob/3b13524b7f793ce935512d6a29a6cedad8336ce0/docs/mamba-state-scatter.md#L29',
    '3b13524 · 2026-12-30',
    'gfx938 · BW1102 测试记录',
    'BW1102 使用 DTK 26.10、Torch 2.11、Triton 3.6。47 项测试由 34 项 CPU 检查和 13 项设备测试组成。',
    '厂商测试记录',
  ),
  src(
    bwList,
    '千里马招标网 · 清单转载',
    '海康威视 · 服务器专用耗材清单',
    'https://www.qianlima.com/bid-614196607.html',
    '2026-07-15',
    'DS-VG420S-HD/8FF · GPU 卡',
    'DCU-3G BW10 与 DCU-3G BW100 分列。该转载只为代际提供旁证，不能证明厂商已公布单卡参数或实际交付。',
    '采购清单转载',
  ),
  src(
    bwTable,
    'Sherlolo · hcu-infer-pilot',
    'BW150 硬件介绍 · 三款卡的设备对照',
    pilot + 'kernel-hip-handbook/references/BW150硬件介绍.md#L39-L49',
    'eb00584 · 2026-12-23',
    '第 3 节 · BW10 列',
    '表列 BW10 为 gfx936、48 CU、31 GB。缺少同时包含设备 ID、架构和 CU 数的原始设备输出。',
    '社区记录',
  ),
  src(
    bwNode,
    'Sherlolo · hcu-infer-pilot',
    'Triton 算子优化 · 八卡节点环境',
    pilot + 'kernel-triton-optimize/references/long_form_intro_zh.md#L789-L830',
    'eb00584 · 2026-12-23',
    '第 789 行与第 830 行 · 测试节点',
    '同一项目的八卡记录也将 BW10 写为 gfx936、48 CU。与硬件对照表同源。',
    '社区记录',
  ),
  src(
    bwOther,
    'benyuereal · llm-optimize',
    'Gemma 4 · BW10 上的 W4A16 算子调优',
    'https://github.com/benyuereal/llm-optimize/blob/58944bc581319f79a2f61328d40905192ead8c03/vllm/gemm-optimize/gemma4/README.md#L137',
    '58944bc · 2026-08-05',
    '第 3 行与第 137 行',
    '作者写明目标为 gfx936，但使用了 80 CU 的调优参数。与另一项目的 48 CU 记录冲突。',
    '社区记录',
  ),
].map((source) => ({ ...source, checked }))

// The target identifies available instructions. A generation assignment also
// needs a separate reference model, so it remains explicit and provisional.
function observed(
  device: Pick<
    Device,
    'id' | 'name' | 'variant' | 'aliases' | 'arch' | 'role' | 'uses' | 'summary' | 'software'
  > &
    Partial<Pick<Device, 'storage' | 'research' | 'specs'>>,
  memory: number,
  documentedBy: string,
  source: string,
  generation: Fact,
  ...related: string[]
): Device {
  return {
    ...device,
    vendor: '海光',
    family: '深算 DCU',
    status: '已部署',
    generationBasis: 'inferred',
    updated: checked,
    documentedBy,
    memory,
    specs: [generation, ...(device.specs ?? [])],
    peaks: [],
    support: [],
    evidence: {
      family: refs('dcu-line', 'ipo'),
      name: refs(source),
      variant: refs(source),
      arch: generation.refs,
      status: refs(source),
      documentedBy: refs(source),
      memory: refs(source, ...(source === bwBench ? [bwEnv] : [])),
    },
    refs: [...new Set([...refs(source, ...related), ...(generation.refs ?? [])])],
  }
}

const z100sm = observed(
  {
    id: 'z100sm',
    name: 'DCU Z100SM',
    variant: '16 GB · 论文配置',
    aliases: ['海光 Z100SM', 'Hygon Z100SM'],
    arch: 'dcu-gen1',
    role: '通用并行计算',
    uses: [],
    summary: '卷积优化论文记录了一张 16 GB、64 CU 的 Z100SM。另一套计算节点的环境表将 Z100SM 对应到 gfx906。',
    specs: [fact('计算单元', '论文实验节点的单卡有 64 个计算单元。', zPaper)],
    software: [fact('卷积实验', '曙光云平台，海光 C86 7285 处理器，DTK 23.04。', zPaper)],
    research: [
      fact(
        '独立节点记录',
        'PyQCU 的 AC9R 节点每台有 4 张 Z100SM。该记录未说明每卡容量，16 GB 取自论文。',
        zEnv,
        zPaper,
      ),
    ],
  },
  16,
  '2024-12-13',
  zPaper,
  fact(
    '代际依据',
    'Z100SM 与已归入深算一号的 Z100L 都有 gfx906 节点记录。据此推定代际，尚缺厂商直接对应说明。',
    zEnv,
    'h-zl-nodes',
  ),
)

const k500sm = observed(
  {
    id: 'k500sm-ai',
    name: 'DCU K500SM_AI',
    variant: '64 GB · 社区实例',
    aliases: ['海光 K500SM_AI', 'Hygon K500SM_AI', 'K500SM-AI', 'K500SM AI'],
    arch: 'dcu-gen2',
    role: '推理',
    uses: ['推理'],
    summary:
      '社区租用实例报告 64 GB、120 CU 和 gfx928。作者另测的 K100-AI 为 128 CU，两台设备的性能数据分开记录。',
    specs: [fact('计算单元', 'K500SM_AI 实例报告 120 CU，测试时核心频率受限于约 600 MHz。', kRun, kHardware)],
    storage: [
      fact(
        '可见显存',
        '作者将这张卡标为 64 GB，实测可见 65,520 MiB。详细记录中标注 HBM2，显存类型仍待独立核实。',
        kRun,
        kHardware,
      ),
    ],
    software: [
      fact('测试环境', 'DTK 26.04、HIP 6.3。仅作早期对照，项目后续推理基线使用 K100-AI。', kRun, kHardware),
    ],
  },
  64,
  '2026-12-09',
  kRun,
  fact(
    '代际依据',
    '作者将 K500SM_AI 和 K100-AI 都列为 gfx928。K100-AI 有独立的深算二号归属资料，K500SM_AI 暂按同目标推定。',
    kRun,
    'h-kai-awe',
  ),
  kHardware,
)

const bw1102 = observed(
  {
    id: 'bw1102',
    name: 'DCU BW1102',
    variant: '144 GB · 测试配置',
    aliases: ['海光 BW1102', 'Hygon BW1102'],
    arch: 'dcu-gen3',
    role: '通用并行计算',
    uses: ['训练', '推理'],
    summary:
      '海光的 Flash-Train 测试记录显示单卡可见显存 144.0 GiB。运行指南和独立的算子测试将 BW1102 对应到 gfx938。',
    storage: [
      fact(
        '容量口径',
        '测试环境可见 8 张卡。程序读取当前设备的显存字节数，除以 2³⁰ 后记为 144.0 GiB。按 144 GB 档收录，实际标称规格待核。',
        bwBench,
        bwEnv,
      ),
    ],
    software: [
      fact(
        'GEMM 测试',
        '2026-09-29 使用 DTK 26.04 RC1、Torch 2.7.1，记录于次日提交。该次日志的架构为 unknown，目标另据运行指南。',
        bwBench,
        bwTarget,
      ),
      fact(
        'Mamba 状态写回',
        'DTK 26.10、Torch 2.11、Triton 3.6。海光记录的 47 项检查中，13 项在 BW1102 上执行，其余 34 项为 CPU 检查。',
        bwTest,
      ),
    ],
  },
  144,
  '2026-09-30',
  bwBench,
  fact(
    '代际依据',
    '海光将 BW1102 和 BW1100 列在同一 gfx938 目标下。光合将 BW1100 归入深算三号，BW1102 的代际据此推定。',
    bwTarget,
    'das',
  ),
  bwEnv,
  bwTest,
)

export const observedBoards = [z100sm, k500sm, bw1102]
export const bw10Attribution = fact(
  '代际依据',
  '采购清单转载将 BW10 和 BW100 分列为 DCU-3G。光合将两者列入同一固件目录，星环将 BW 系列归入深算三号。BW10 的代际仍按推定展示。',
  bwList,
  'h-bw-bios',
  'h-bw-hyqual',
  'h-bw-series',
  'h-dcgm',
  'dcu-products',
  'dcu-guide',
)

export function withBw10Evidence(d: Device): Device {
  if (d.id !== 'bw10') return d
  return {
    ...d,
    updated: checked,
    summary:
      'BW10 和 BW100 是两个设备名。两份社区资料都写 gfx936，计算单元数量却分别为 48 和 80。显存、编译目标和指令支持仍待核实。',
    research: [
      fact(
        '设备识别',
        '海光管理工具的回退表将 0x6360 对应到 BW10，0x6370 对应到 BW100。表中名称不能单独确定编译目标。',
        'h-dcgm',
      ),
      fact(
        '社区记录冲突',
        'hcu-infer-pilot 的对照表列出 48 CU、31 GB 和 gfx936，八卡节点说明也写 48 CU，两处同源。llm-optimize 则写 gfx936、80 CU。',
        bwTable,
        bwNode,
        bwOther,
      ),
      fact(
        '待核对项',
        '仍需同一台设备同时给出型号、设备 ID、编译目标、CU 数和显存的原始输出。暂不按 gfx936 认定精度支持。',
        'h-dcgm',
        bwTable,
        bwOther,
      ),
    ],
    refs: [...new Set([...d.refs, ...refs(bwList, bwTable, bwNode, bwOther, 'h-dcgm')])],
  }
}

export const board240Changes: Change[] = [
  ...observedBoards.map((d) => ({
    id: d.id,
    date: checked,
    before: '未单列该设备配置',
    after: '新增 ' + d.name + '（' + d.variant + '），代际标为推定',
    reason: d.summary,
    refs: d.refs,
  })),
  {
    id: 'bw10',
    date: checked,
    before: '仅有系列和设备名记录',
    after: '补充 DCU-3G 清单、设备 ID 与社区资料冲突',
    reason: '社区记录的 48 CU 与 80 CU 不一致。保留 gfx936 线索，暂不填入显存及指令支持。',
    refs: refs(bwList, bwTable, bwNode, bwOther, 'h-dcgm'),
  },
]
