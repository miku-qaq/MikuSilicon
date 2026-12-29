import type { Arch, Device, Peak, Support, Change } from '../model'
import { src, refs, fact, cap, peak, verified } from './vendors-shared'

const vendor = 'AMD'
const root = 'https://www.amd.com/'
const compute = root + 'en/products/accelerators/instinct/'
const docs = root + 'content/dam/amd/en/documents/instinct-tech-docs/'
const ir = 'https://ir.amd.com/news-events/press-releases/detail/'
const rocm = 'https://rocm.docs.amd.com/en/latest/'
const radeon = root + 'en/products/graphics/desktops/radeon/'
const reviewed = '2026-12-29'
const reviewedSource = (...fields: Parameters<typeof src>) => ({ ...src(...fields), checked: reviewed })
// AMD product pages label commercial launch dates. Track earlier model announcements separately.
const announcements = {
  'rx-5700-xt': ['2019-06-10', 'rx57-announce', '2019-07-07', 'rx57'],
  'rx-6900-xt': ['2020-10-28', 'rx6', '2020-12-08', 'rx69'],
  'rx-7900-xtx': ['2022-11-03', 'rx79-announce', '2022-12-13', 'rx79'],
  mi300x: ['2023-06-13', 'mi300-announce', '2023-12-06', 'mi300x'],
} as const

function timing(id: keyof typeof announcements, evidence?: Device['evidence']) {
  const [date, press, launch, product] = announcements[id]
  return {
    date,
    launch,
    updated: reviewed,
    evidence: { ...evidence, date: refs(press), launch: refs(product), status: refs(product) },
  }
}

const instData = [
  [
    'mi100',
    1,
    'PCIe',
    '2020-11-16',
    32,
    'HBM2',
    1200,
    300,
    1502,
    120,
    7680,
    undefined,
    undefined,
    '首代 CDNA 计算卡引入专用矩阵运算。FP64 走向量，不能把 FP32 的矩阵倍率迁移到 FP64。',
  ],
  [
    'mi250x',
    2,
    'OAM',
    '2021-11-08',
    128,
    'HBM2E',
    3200,
    500,
    1700,
    220,
    14080,
    undefined,
    undefined,
    '双 GCD OAM 加速器，双精度也有独立矩阵峰值。单个 GCD 的带宽与整封装的聚合带宽不同。',
  ],
  [
    'mi300a',
    3,
    'SH5 · APU',
    '2023-12-06',
    128,
    'HBM3',
    5300,
    550,
    2100,
    228,
    14592,
    912,
    146,
    '将 24 核 Zen 4 CPU 和 CDNA 3 GPU 集成于同一 APU。这里记录 GPU 计算峰值和共享存储配置，功耗针对整个 APU。',
  ],
  [
    'mi300x',
    3,
    'OAM',
    announcements.mi300x[0],
    192,
    'HBM3',
    5300,
    750,
    2100,
    304,
    19456,
    1216,
    153,
    '面向大模型与高性能计算的 CDNA 3 模组。FP8 原生矩阵使用 FNUZ 编码，直接拷贝另一种 E4M3 位流可能改变零、NaN 和指数解释。',
  ],
  [
    'mi325x',
    3,
    'OAM',
    '2024-10-10',
    256,
    'HBM3E',
    6000,
    1000,
    2100,
    304,
    19456,
    1216,
    153,
    '在 304 个 CU 与 MI300X 相同的情况下，显存升级到 256 GB HBM3E，峰值带宽升至 6 TB/s。两者都使用 gfx942。',
  ],
  [
    'mi350x',
    4,
    'OAM',
    '2025-06-12',
    288,
    'HBM3E',
    8000,
    1000,
    2200,
    256,
    16384,
    1024,
    185,
    '面向 AI 服务器的 CDNA 4 模组，支持 MX 微缩放矩阵运算。与 MI355X 同为 288 GB，标称频率和功耗档不同。',
  ],
  [
    'mi355x',
    4,
    'OAM',
    '2025-06-12',
    288,
    'HBM3E',
    8000,
    1400,
    2400,
    256,
    16384,
    1024,
    185,
    '采用 2.4 GHz 峰值引擎频率的 CDNA 4 模组。ISA 同时规定不带缩放因子的 FP4 路径和带缩放因子的 MXFP4 路径，框架能否选中需独立验证。',
  ],
  [
    'mi350p',
    4,
    'PCIe',
    '2026-05-07',
    144,
    'HBM3E',
    4000,
    600,
    2200,
    128,
    8192,
    512,
    73,
    '面向既有 PCIe 服务器部署的双槽卡。128 个 CU 和 4 TB/s 带宽均为本卡规格，不能套用同代 OAM 的峰值。',
  ],
  [
    'mi455x',
    5,
    'EAM',
    '2026-07-23',
    432,
    'HBM4',
    23300,
    undefined,
    2400,
    256,
    undefined,
    undefined,
    320,
    'Helios 机架的液冷 EAM。单个模组包含 12 组 HBM4，侧重训练和高吞吐推理。WGP 是工作组处理器，不能和上一代 CU 按数量直接比较。',
  ],
  [
    'mi450x',
    5,
    'EAM',
    '2026-11-12',
    288,
    'HBM4',
    23300,
    undefined,
    2400,
    256,
    undefined,
    undefined,
    320,
    'Helios 架构下的 8 组 HBM4 配置，容量为 288 GB。官方峰值与 432 GB 的 MI455X 接近，容量限制会影响模型并发与缓存预算。',
  ],
] as const
const series = ['', 'MI100', 'MI200', 'MI300', 'MI350', 'MI400']
const target = ['', 'gfx908', 'gfx90a', 'gfx942', 'gfx950']
const process = ['', '7 nm', '6 nm', '5 nm + 6 nm', '3 nm + 6 nm', '2 nm + 3 nm']
const family = (g: number) => 'Instinct ' + series[g]
const isa = (g: number) => 'cdna-isa' + g
const skuUrl = (id: string, g: number) =>
  compute + (g > 1 ? series[g].toLowerCase() + '/' : '') + id + '.html'
const arch = (g: number) => 'cdna-' + g
const gpuSource = (id: string, title: string, url: string) =>
  reviewedSource(
    id,
    vendor,
    title,
    url,
    '2026-12 页面',
    'GPU / Memory / Board Specifications' + (['rx69', 'rx79'].includes(id) ? '、OS Support' : ''),
    '单加速器标称参数，稀疏按 Structured Sparsity 单列',
  )
const platform = ['mi300x', 'mi325x', 'mi350x', 'mi355x']
const launchSources = [
  [
    'mi100-release',
    'AMD Announces World’s Fastest HPC Accelerator for Scientific Research',
    'https://ir.amd.com/news-events/press-releases/detail/981/amd-announces-worlds-fastest-hpc-accelerator-for-scientific-research',
    '2020-11-16',
    'MI100 及 32 GB HBM2、脚注 4 的每卡 P2P 带宽',
  ],
  [
    'mi250x-release',
    'New AMD Instinct MI200 Series Accelerators',
    'https://ir.amd.com/news-events/press-releases/detail/1032/new-amd-instinct-mi200-series-accelerators-bring-leadership-hpc-and-ai-performance-to-power-exascale-systems-and-more',
    '2021-11-08',
    'MI250X 性能与规格',
  ],
  [
    'mi100-event',
    'SC20 · AMD EPYC Processors and New AMD Instinct MI100 Accelerator',
    'https://ir.amd.com/news-events/press-releases/detail/980/amd-epyc-processors-and-new-amd-instinct-mi100-accelerator-redefine-performance-for-hpc-and-scientific-research',
    '2020-11-16',
    'SC20 正式发布 MI100 和配套 ROCm 4.0。',
  ],
  [
    'mi200-event',
    'AMD Accelerated Data Center Premiere',
    'https://ir.amd.com/news-events/press-releases/detail/1031/amd-unveils-workload-tailored-innovations-and-products-at-the-accelerated-data-center-premiere',
    '2021-11-08',
    '活动发布 MI200 系列，另以同期 MI250X 产品说明核实配置。',
  ],
  [
    'mi325-event',
    'Advancing AI 2024 · AMD Unveils Leadership AI Solutions',
    'https://ir.amd.com/news-events/press-releases/detail/1218/amd-unveils-leadership-ai-solutions-at-advancing-ai-2024',
    '2024-10-10',
    '厂商明确发布 MI325X，同日产品发布稿中显存为 256 GB。',
  ],
  [
    'mi60-report',
    'AMD 大中华区企业责任报告',
    'https://www.amd.com/content/dam/amd/en/documents/corporate/cr/cn-amd-2019-greater-china.pdf#page=15',
    '2019',
    '第 15 页回顾 2018 年发布 MI60 与 MI50。仅确认年份。',
  ],
  [
    'rx57-quarter',
    'AMD Form 10-Q · Q2 2019',
    'https://ir.amd.com/financial-information/sec-filings/content/0000002488-19-000104/amd0629201910q.htm',
    '2019-Q2',
    'Item 2 说明第二季度发布 RX 5700 XT 和 RX 5700。未给出具体日期。',
  ],
  [
    'rx69-event',
    'AMD 发布 Radeon RX 6000 系列',
    'https://www.amd.com/zh-cn/newsroom/press-releases/2020-10-28-amd-radeon-rx-6000-aaa-4k.html',
    '2020-10-28',
    '正文列出 RX 6900 XT，预计上市时间在 12 月。',
  ],
  [
    'rx79-event',
    'AMD 发布 Radeon RX 7900 系列',
    'https://www.amd.com/zh-cn/newsroom/press-releases/2022-11-03-amd-amd-rdna-3.html',
    '2022-11-03',
    '首段列明 RX 7900 XTX 和 RX 7900 XT 的发布。',
  ],
  [
    'r9700-event',
    'COMPUTEX 2025 · AMD 发布 Radeon AI PRO R9700',
    'https://www.amd.com/zh-cn/newsroom/press-releases/2025-5-20-amd-introduces-new-radeon-graphics-cards-and-ryzen.html',
    '2025-05-21',
    '以中文稿正文及活动所在地日期为准，美国东部时间为 5 月 20 日。',
  ],
  [
    'mi300-event',
    'Advancing AI · AMD Showcases Growing Momentum for AMD Powered AI Solutions',
    'https://www.amd.com/en/newsroom/press-releases/2023-12-6-amd-showcases-growing-momentum-for-amd-powered-ai-.html',
    '2023-12-06',
    'Advancing AI 活动明确发布 MI300 系列。配合同日公告核对 MI300A 和 MI300X。',
  ],
  [
    'mi300a-release',
    'AMD Instinct MI300 Series · Data Center AI Solutions',
    'https://ir.amd.com/news-events/press-releases/detail/1173/amd-delivers-leadership-portfolio-of-data-center-ai-solutions-with-amd-instinct-mi300-series',
    '2023-12-06',
    'MI300A APU 与 MI300X 正式发布',
  ],
  [
    'mi325x-release',
    'AMD Delivers Leadership AI Performance with AMD Instinct MI325X Accelerators',
    'https://ir.amd.com/news-events/press-releases/detail/1220/amd-delivers-leadership-ai-performance-with-amd-instinct-mi325x-accelerators',
    '2024-10-10',
    'MI325X 256 GB HBM3E 正式规格',
  ],
  [
    'mi350-release',
    'Advancing AI 2025 · AMD Instinct MI350 Series',
    'https://ir.amd.com/news-events/press-releases/detail/1255/amd-unveils-vision-for-an-open-ai-ecosystem-detailing-new-silicon-software-and-systems-at-advancing-ai-2025',
    '2025-06-12',
    'MI350X 和 MI355X 分列',
  ],
  [
    'mi455x-release',
    'AAI 2026 · AMD Launches AMD Helios Rackscale Solution',
    'https://newsroom.amd.com/news/aai-2026-helios-update/',
    '2026-07-23',
    'Helios 机架与 MI455X 的正式发布',
  ],
  [
    'mi325-preview',
    'AMD Instinct GPU Roadmap · Computex 2024',
    'https://ir.amd.com/news-events/press-releases/detail/1201/amd-accelerates-pace-of-data-center-ai-innovation-and-leadership-with-expanded-amd-instinct-gpu-roadmap',
    '2024-06-02',
    'MI325X 的预告规格与 MI350X 的计划',
  ],
].map(([id, title, url, date, section]) => ({
  ...src(id, vendor, title, url, date, section, '发布或预告的型号与配置，上市日另据具体产品规格页'),
  checked: reviewed,
}))
const productAnnouncements = {
  mi100: 'mi100-release',
  mi250x: 'mi250x-release',
  mi300a: 'mi300a-release',
  mi325x: 'mi325x-release',
  mi350x: 'mi350-release',
  mi355x: 'mi350-release',
  mi455x: 'mi455x-release',
  mi450x: 'mi400-update',
} as const
const fluxGuide = 'https://rocm.docs.amd.com/projects/primus/en/v26.8/04-technical-guides/diffusion-models/'
export const amdSources = [
  reviewedSource(
    'cdna2-io',
    'AMD',
    'CDNA 2 Architecture',
    'https://www.amd.com/content/dam/amd/en/documents/instinct-business-docs/white-papers/amd-cdna2-white-paper.pdf#page=8',
    '2021',
    'PDF 第 8 页及第 16 页注 9',
    'MI250 / MI250X OAM 内部 GCD 与外部 P2P 或 I/O 链路分别核对',
    '架构白皮书',
  ),
  reviewedSource(
    'mi300a-sh5',
    'AMD',
    'AMD Instinct MI300A APU',
    'https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/data-sheets/amd-instinct-mi300a-data-sheet.pdf#page=2',
    '2025',
    'PDF 第 1 页 Maximum TDP、第 2 页 Designed for Multi-APU Architectures',
    'SH5 单 APU 与典型四 APU 布线，按冷却方式区分上限',
    '数据手册',
  ),

  reviewedSource(
    'vllm-a16w4',
    'vLLM',
    'AITER Triton · W4A16 MoE',
    'https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/model_executor/layers/fused_moe/experts/aiter_mxfp4_w4a16_moe.py',
    'v0.35.0',
    '_supports_current_device 至 _supports_parallel_config，357–385 行',
    'gfx942 / gfx950 / gfx1250 的设备门控、静态 MXFP4 权重、激活和并行约束。',
    '开源项目源码',
  ),
  reviewedSource(
    'vllm-index',
    'vLLM',
    'MiniMax M3 · NVFP4 index-K',
    'https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/models/minimax_m3/amd/indexer_nvfp4.py',
    'v0.35.0',
    '文件说明、NUM_INDEX_HEADS、rocm_nvfp4_indexer_unsupported_reason',
    '仅限 gfx950 的稀疏注意力索引打分，不能据此判定 NVFP4 权重 GEMM。',
    '开源项目源码',
  ),
  reviewedSource(
    'amd-serve',
    vendor,
    'Serving LLMs on Instinct · Precision compatibility',
    'https://raw.githubusercontent.com/amd/skills/main/skills/serving-llms-on-instinct/reference.md',
    'main · 2026-12 快照',
    'Precision Compatibility 表与表后说明',
    'MI300X 的 MXFP4 / MXFP6 软件反量化，以及该指南所述的 NVFP4 模型加载限制。',
    '厂商部署指南',
  ),
  reviewedSource(
    'primus-mi300x',
    vendor,
    'Primus · FP8 training for Flux models',
    fluxGuide + 'fp8_training.html',
    '26.8',
    'Quick start、FP8 model configuration',
    'MI300X 延迟缩放配置，示例的 E4M3 / E5M2 名称不界定位流。',
    '训练库文档',
  ),
  reviewedSource(
    'primus-mi355x',
    vendor,
    'Primus · MXFP4 training for Flux models',
    fluxGuide + 'mxfp4_training.html',
    '26.8',
    'Configuration、Knob semantics、Quick start、1000 iters 结果',
    'MI355X 的 Flux 12B 单机八卡冒烟测试与两种反向配置。',
    '训练库文档',
  ),
  reviewedSource(
    'primus-backward',
    vendor,
    'Primus · MXFP4 local autograd',
    'https://raw.githubusercontent.com/AMD-AGI/Primus/main/primus/backends/megatron/core/extensions/primus_turbo_mxfp4_local.py',
    'main · 2026-12 快照',
    'backward · ctx.backward_is_fp8，第 604–641 行',
    '混合反向分支的 grad_input 和 grad_weight 两次调用。代码快照与 26.8 发行版分开核对。',
    '厂商开源代码',
  ),
  ...launchSources,
  {
    ...src(
      'rx57-announce',
      vendor,
      'AMD Reveals Leadership PC Platform for Gamers Worldwide at E3 2019',
      ir + '897/amd-reveals-leadership-pc-platform-for-gamers-worldwide-at-e3-2019',
      '2019-06-10',
      'Product Specifications、Pricing and Availability',
      'RX 5700 XT 标准版与周年版分列，七月为预计上市时间',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'rx79-announce',
      vendor,
      'AMD Unveils RDNA 3 Radeon RX 7900 Series Graphics Cards',
      ir +
        '1099/amd-unveils-worlds-most-advanced-gaming-graphics-cards-built-on-groundbreaking-amd-rdna-3-architecture-with-chiplet-design',
      '2022-11-03',
      'Radeon RX 7900 XTX、Pricing and Availability',
      '24 GB XTX 的公告日期，上市时间另据产品页',
    ),
    checked: reviewed,
  },
  {
    ...src(
      'mi300-announce',
      vendor,
      'AMD Data Center and AI Technology Premiere · Instinct MI300X',
      ir +
        '1136/amd-expands-leadership-data-center-portfolio-with-new-epyc-cpus-and-shares-details-on-next-generation-amd-instinct-accelerator-and-software-enablement-for-generative-ai',
      '2023-06-13',
      'AMD AI Platform Strategy、脚注 MI300-07K',
      '明确列出 MI300X OAM 192 GB HBM3、750 W。送样计划与上市日期分列。',
    ),
    checked: reviewed,
  },
  reviewedSource(
    'rx57-spec',
    vendor,
    'AMD Radeon RX 5700 XT · Specifications',
    root +
      'en/support/downloads/drivers.html/graphics/radeon-rx/radeon-rx-5000-series/amd-radeon-rx-5700-xt.html',
    '标准版 · 8 GB',
    'GPU Specifications、Requirements、GPU Memory',
    'RX 5700 XT 两档向量峰值、典型板功耗及带宽',
  ),
  reviewedSource(
    'mi430-design',
    vendor,
    'Exascale Was the Beginning · AMD Instinct MI430X GPUs',
    root + 'en/blogs/2026/exascale-was-the-beginning-amd-instinct--mi430x-gpus.html',
    '2026-11-12',
    'MI430X 单卡设计与四卡互联、Native FP64 Versus Emulated FP64',
    '原生双精度设计目标、Infinity Fabric 拓扑，性能为工程预测',
    '厂商技术博客',
  ),
  ...instData.map(([id, g]) => ({
    ...gpuSource(id, 'Instinct ' + id.toUpperCase(), skuUrl(id, g)),
    ...(id in productAnnouncements ? { section: 'Launch Date、GPU / Memory / Board Specifications' } : {}),
  })),
  ...platform.map((id) =>
    reviewedSource(
      'platform-' + id,
      vendor,
      'Instinct ' + id.toUpperCase() + ' Platform',
      compute +
        (id.startsWith('mi35') ? 'mi350/' : 'mi300/') +
        (id === 'mi300x' ? '' : id + '/') +
        'platform.html',
      '2026-12 页面',
      'Total Aggregate Bi-directional I/O Bandwidth',
      '八卡平台的单卡聚合接口口径',
    ),
  ),
  reviewedSource(
    'amd-if',
    vendor,
    'AMD Instinct MI350X Platform',
    docs + 'product-briefs/amd-instinct-mi350x-platform-brochure.pdf',
    'MI350X 产品简报',
    'p.1',
    '七条卡间双向链路及一路 PCIe 上行',
  ),
  reviewedSource(
    'cdna',
    vendor,
    'AMD CDNA Architecture',
    root + 'en/technologies/cdna.html',
    '2026-12 页面',
    'CDNA 1–5 架构表及脚注、各代技术概述、MI455 的 Fabric and Cache Die 与 TDM',
    'CDNA 4 TF32 模拟、CDNA 5 负载定位及分块格式',
  ),
  reviewedSource(
    'amd-specs',
    vendor,
    'AMD GPU specifications',
    rocm + 'reference/gpu-specs.html',
    'ROCm 10.2.0',
    'Instinct / Radeon GPU 表',
    'LLVM 目标、LDS、Cache 与 VGPR 容量；容量以产品规格为准',
    '开发者文档',
  ),
  src(
    'amd-prec',
    vendor,
    'Data types and precision support',
    rocm + 'reference/precision-support.html',
    'ROCm 10.2.0',
    'HIP C++ type implementation、Compute units、Matrix core support、FP8 FNUZ 注释',
    '区分向量、矩阵和原子操作；未列 CDNA 5',
    '开发者文档',
  ),
  src(
    'amd-workload',
    vendor,
    'AMD Instinct MI300 Series / MI350 Series workload optimization',
    'https://rocm.docs.amd.com/en/docs-7.2.4/how-to/rocm-for-ai/inference-optimization/workload.html',
    'ROCm 7.2.4',
    'Data type support',
    '仅 MI300X、MI325X、MI350X 及 MI355X 的 MX 格式与 TF32 执行方式',
    '开发者文档',
  ),
  src(
    'amd-quark-kimi',
    vendor,
    'Further Accelerating Kimi-K2.5 on AMD Instinct MI325X · W4A8 & W8A8 Quantization with AMD Quark',
    'https://rocm.blogs.amd.com/artificial-intelligence/kimi-k2.5-w4a8/README.html',
    '2026-05-14',
    'Int4PerChannelSpec、File-to-File Quantization、Runtime Pipeline',
    'MI300X 与 MI325X 的有符号 INT4 权重再量化。INT8 MFMA 推理流程只涉及 MI325X。',
    '厂商技术博客',
  ),
  src(
    'amd-low-fp',
    vendor,
    'Low precision floating point types',
    'https://rocm.docs.amd.com/projects/HIP/en/docs-7.1.0/reference/low_fp_types.html',
    'HIP · ROCm 7.1.0',
    'FP4、FP6、FP8、BF16 的 Device Compatibility 表与 Microscaling 扩展',
    '各元素编码的硬件加速范围、BF16 设备函数和 gfx950 的 E8M0 缩放因子',
    '开发者文档',
  ),
  src(
    'vega-isa',
    vendor,
    'Vega 7nm Instruction Set Architecture',
    'https://docs.amd.com/api/khub/documents/QCer_iui4EP~tr~Xlf4VGA/content#page=164',
    '2020-01-27',
    'VOP3P · Opcode 40、42',
    'Vega 7 nm 的有符号 INT8、INT4 向量点积',
    '指令集手册',
  ),
  ...[
    ['RDNA_Shader_ISA_25September2020', '2020-09-25', 'V_ADD_F64 · Opcode 356'],
    ['rdna2-shader-instruction-set-architecture', '2020-11-30', 'V_ADD_F64、V_DOT4_I32_I8、V_DOT8_I32_I4'],
    [
      'rdna3-shader-instruction-set-architecture-feb-2023',
      '2023-08-15',
      'V_ADD_F64、V_DOT 点积与 V_WMMA 指令表（PDF 第 363–368 页，F16、BF16、IU8、IU4）',
    ],
    [
      'rdna4-instruction-set-architecture',
      '2025-04-07',
      'V_ADD_F64、V_DOT 点积与 V_WMMA 指令表（PDF 第 403–413 页，F16、BF16、IU8、IU4、FP8、BF8）',
    ],
  ].map(([file, date, section], i) =>
    src(
      'rdna-isa' + (i + 1),
      vendor,
      'RDNA ' + (i + 1) + ' Instruction Set Architecture',
      'https://gpuopen.com/download/' + file + '.pdf',
      date,
      section,
      '仅对应代际的 ISA 指令，未推算吞吐量',
      '指令集手册',
    ),
  ),
  src(
    'amd-hip',
    vendor,
    'FP8 Numbers',
    'https://rocm.docs.amd.com/projects/HIP/en/docs-6.3.1/reference/fp8_numbers.html',
    'HIP · ROCm 6.3.1',
    'FP8 类型与架构表',
    'gfx942、gfx1201 的 OCP 和 FNUZ 格式差异',
    '开发者文档',
  ),
  src(
    'rocm',
    vendor,
    'ROCm compatibility matrix',
    rocm + 'compatibility/compatibility-matrix.html',
    '10.2.0',
    'GPU series、通信库与框架版本',
    'Linux MI100 至 MI350，驱动和系统版本须联合核对',
    '兼容性表',
  ),
  ...[
    'instinct-mi100-cdna1-shader',
    'instinct-mi200-cdna2',
    'amd-instinct-mi300-cdna3',
    'amd-instinct-cdna4',
  ].map((base, i) =>
    reviewedSource(
      isa(i + 1),
      vendor,
      'CDNA ' + (i + 1) + ' Instruction Set Architecture',
      docs + 'instruction-set-architectures/' + base + '-instruction-set-architecture.pdf',
      ['2020-12-14', '2022-02-04', '2025-08-05', '2025-08-05'][i],
      'V_PK_FMA_F16、VOP2 · V_DOT4C_I32_I8、V_DOT8C_I32_I4（PDF 第 ' +
        ['131', '130', '184–185', '196–197'][i] +
        ' 页），' +
        (i < 2
          ? 'MFMA'
          : i === 2
            ? '§7.1 MFMA，XF32 及 FP8 / BF8 指令表'
            : '§6.7.1 Packed Convert、§7.1.5 及 §7.1.5.1、Converts with Scale、附录指令编码 45'),
      family(i + 1),
      '指令集手册',
    ),
  ),
  reviewedSource(
    'mi350p-date',
    vendor,
    'AMD Instinct MI350P PCIe GPUs',
    root + 'en/blogs/2026/amd-instinct-mi350p-pcie-gpus-run-enterprise-ai-on-your.html',
    '2026-05-07',
    '企业 PCIe 部署、Available in air-cooled systems',
    '该卡公开介绍日及最多八卡的风冷系统配置，未指定首批交付日期',
  ),
  src(
    'mi430-ann',
    vendor,
    'AMD Powers U.S. Sovereign AI Factory Supercomputers',
    ir + '1264/amd-powers-u-s-sovereign-ai-factory-supercomputers-accelerating-an-open-american-ai-stack',
    '2025-10-27',
    'Discovery 超算',
    'MI430X 已明确公布用于 ORNL 科学计算系统',
  ),
  src(
    'mi400-update',
    vendor,
    'AMD Advances the Instinct MI400 Series for AI',
    'https://newsroom.amd.com/news/amd-advances-instinct-mi400-series-ai-scientific-computing/',
    '2026-11-12',
    'MI430X、MI455X、MI450X 分节及脚注 1',
    'Helios 上的 DeepSeek-R1 测试范围及 MI450X 容量区别',
  ),
  reviewedSource(
    'amd-mlperf',
    vendor,
    'AMD Instinct GPUs · MLPerf Training 6.0',
    root + 'en/blogs/2026/amd-delivers-breakthrough-mlperf-training-6-0-results.html',
    '2026-06-16',
    'Core LLM Training Workloads、Primus',
    'MI355X 的 MXFP4 训练任务与软件条件',
    '厂商技术文章',
  ),
  src(
    'ces26',
    vendor,
    'AMD at CES 2026',
    ir + '1272/amd-and-its-partners-share-their-vision-for-ai-everywhere-for-everyone-at-ces-2026',
    '2026-01-05',
    'Instinct 系列与 Helios',
    'MI440X 公开定位与 MI500 初步计划',
  ),
  src(
    'aai26',
    vendor,
    'AMD Launches Instinct MI400 Series GPUs for Frontier AI, HPC',
    'https://newsroom.amd.com/news/aai-2026-mi400-instinct-update/',
    '2026-07-23',
    'Advancing AI 2026',
    'MI455X 与 MI430X 的产品定位',
  ),
  reviewedSource(
    'mi430x',
    vendor,
    'Instinct MI430X',
    skuUrl('mi430x', 5),
    '2026-12 页面',
    '技术概览、供货时间 FAQ 与脚注 1、3',
    '工程预估和预计可用年份，非量产实测',
  ),
  reviewedSource(
    'vega',
    vendor,
    'AMD Unveils 7nm Datacenter GPUs',
    ir +
      '859/amd-unveils-worlds-first-7nm-datacenter-gpus----powering-the-next-era-of-artificial-intelligence-cloud-computing-and-high-performance-computing-hpc',
    '2018-11-06',
    'Optimized Deep Learning Operations、MI60 与脚注 1、4',
    'Vega 7 nm 理论峰值、面积及计数方法，脚注 4 的双向带宽',
  ),
  reviewedSource(
    'mi60-spec',
    vendor,
    'Instinct MI60 · Product Specifications',
    root + 'en/support/downloads/drivers.html/accelerators/instinct/instinct-mi-series/instinct-mi60.html',
    '2026-12 页面',
    'Product Basics、GPU Specifications、Requirements、GPU Memory、Board Specifications',
    'MI60 标注的上市日、向量峰值、300 W 峰值功耗、32 GB HBM2、1 TB/s 和接口规格',
  ),
  src(
    'rx57',
    vendor,
    'Worldwide Availability of Radeon RX 5700 Series',
    ir +
      '899/amd-unleashes-ultimate-pc-gaming-platform-with-worldwide-availability-of-amd-radeon-rx-5700-series-graphics-cards-and-amd-ryzen-3000-series-desktop-processors',
    '2019-07-07',
    'Radeon RX 5700 系列规格表',
    '标准 XT 卡，排除周年版本',
  ),
  src(
    'rx6',
    vendor,
    'Radeon RX 6000 Series',
    ir +
      '978/amd-unveils-next-generation-pc-gaming-with-amd-radeon-rx-6000-series-bringing-leadership-4k-resolution-performance-to-aaa-gaming',
    '2020-10-28',
    'RDNA 2、RX 6900 XT',
    '架构归属与首次公告',
  ),
  gpuSource('rx69', 'Radeon RX 6900 XT', radeon + '6000-series/amd-radeon-rx-6900-xt.html'),
  gpuSource('rx79', 'Radeon RX 7900 XTX', radeon + '7000-series/amd-radeon-rx-7900xtx.html'),
  gpuSource(
    'r9700',
    'Radeon AI PRO R9700',
    root + 'en/products/graphics/workstations/radeon-ai-pro/ai-9000-series/amd-radeon-ai-pro-r9700.html',
  ),
  src(
    'computex',
    vendor,
    'New Radeon Graphics Cards at COMPUTEX 2025',
    ir + '1253/amd-introduces-new-radeon-graphics-cards-and-ryzen-threadripper-processors-at-computex-2025',
    '2025-05-20',
    'Radeon AI PRO',
    'R9700 公开发布',
  ),
]

// Only the explicit "No" cells in HIP's device compatibility tables.
// A missing architecture (including RDNA 1 and CDNA 5) conveys no result.
const fp4And6 = ['e2m1', 'e2m3', 'e3m2']
const fnuz = ['e4m3fnuz', 'e5m2fnuz']
const ocp = ['e4m3fn', 'e5m2']
const noLowFp: Record<string, string[]> = {
  'cdna-1': [...fp4And6, ...fnuz, ...ocp],
  'cdna-2': [...fp4And6, ...fnuz, ...ocp],
  'cdna-3': [...fp4And6, ...ocp],
  'cdna-4': fnuz,
  'rdna-2': [...fp4And6, ...fnuz, ...ocp],
  'rdna-3': [...fp4And6, ...fnuz, ...ocp],
  'rdna-4': [...fp4And6, ...fnuz],
}

function hardwareExclusions(archId: string, product: string): Support[] {
  const refs = [product, archId === 'rdna-2' ? 'rx6' : 'amd-specs', 'amd-prec']
  const label = archId.toUpperCase().replace('-', ' ')
  const result = (noLowFp[archId] ?? []).map((format) => {
    const encoding = fnuz.includes(format)
      ? 'FNUZ FP8'
      : ocp.includes(format)
        ? 'OCP FP8'
        : format.toUpperCase()
    return cap(
      format,
      'no',
      'HIP 的设备兼容表明确标出 ' +
        label +
        ' 不提供 ' +
        encoding +
        ' 硬件加速。此结论仅限原生路径，软件解码需单独核实。',
      ['amd-low-fp', ...refs],
      { operation: '原生 ' + encoding + ' 加速' },
    )
  })
  if (['cdna-1', 'cdna-2', 'rdna-2', 'rdna-3', 'rdna-4'].includes(archId)) {
    result.push(
      cap(
        'tf32',
        'no',
        'ROCm 的计算单元和矩阵核心两张表均标明 ' +
          label +
          ' 不支持原生 TF32。此处不评估用 FP32 实现的软件近似。',
        refs,
        { operation: '原生 TF32 运算' },
      ),
    )
  }
  return result
}

function signedDotProducts(product: string, instructionSet: string, cdnaTarget?: string): Support[] {
  return [8, 4].map((bits) => {
    const count = 32 / bits
    const input = 'INT' + bits
    return cap(
      'int' + bits,
      'native',
      '每个 32 位源操作数打包 ' +
        count +
        ' 个有符号整数，' +
        (cdnaTarget
          ? '点积累加到目标寄存器的 INT32 值中。' + cdnaTarget + ' 的向量点积与矩阵乘加分开记录。'
          : '点积结果与 INT32 相加。'),
      [product, instructionSet, ...(cdnaTarget ? ['amd-specs'] : [])],
      {
        operation: '向量点积',
        instruction: 'V_DOT' + count + (cdnaTarget ? 'C' : '') + '_I32_I' + bits,
        input: input + ' × ' + input,
        acc: 'INT32',
        output: 'INT32',
      },
    )
  })
}

// Give a dense instruction example. Sparse peaks require a different input layout.
function rdnaMatrix(format: string, generation: number, source: string): Support {
  const suffix = {
    fp16: 'F16',
    bf16: 'BF16',
    e4m3fn: 'FP8_FP8',
    e5m2: 'BF8_BF8',
    int8: 'IU8',
    int4: 'IU4',
  }[format]
  if (!suffix) throw new Error('缺少 WMMA 指令映射 ' + format)
  const integer = format.startsWith('int')
  const fp8 = format === 'e4m3fn' || format === 'e5m2'
  const acc = integer ? 'INT32' : 'FP32'
  return cap(
    format,
    'matrix',
    integer
      ? 'WMMA 的 NEG[0]、NEG[1] 分别控制 A、B 输入的符号，两位均为 1 时使用有符号整数。累加和写回为 INT32。'
      : fp8
        ? 'R9700 规格列出 E4M3 和 E5M2 矩阵吞吐。gfx1201 使用 OCP 编码，指令名中的 FP8 对应 E4M3FN，BF8 对应 E5M2。此例使用两个同格式的输入块。'
        : '一个波前协同执行两个 16×16 输入块的矩阵乘加。此例使用 FP32 累加和写回。',
    [source, 'amd-specs', 'rdna-isa' + generation, ...(fp8 ? ['amd-hip'] : [])],
    {
      instruction: 'V_WMMA_' + (integer ? 'I32' : 'F32') + '_16X16X16_' + suffix,
      operation: '波前矩阵乘加',
      input: format.toUpperCase() + ' × ' + format.toUpperCase(),
      acc,
      output: acc,
      layout: '16×16×16',
    },
  )
}

function rdnaDouble(g: number, source: string): Support {
  return cap(
    'fp64',
    'native',
    'RDNA ' + g + ' 指令集定义了双精度向量加法。该指令不代表矩阵单元支持双精度。',
    [source, 'rdna-isa' + g],
    {
      operation: '向量加法',
      instruction: 'V_ADD_F64',
      input: 'FP64 + FP64',
      output: 'FP64',
    },
  )
}

function cdnaCaps(g: number, id: string): Support[] {
  const references = [id, 'cdna', ...(g <= 4 ? ['amd-prec', isa(g)] : [])]
  const result = hardwareExclusions(arch(g), id)
  for (const format of ['fp16', 'bf16', 'fp32', 'fp64', 'int8']) {
    const output = format === 'int8' ? 'INT32' : format === 'fp64' ? 'FP64' : 'FP32'
    const matrix = format !== 'fp64' || g !== 1
    result.push(
      cap(
        format,
        matrix ? 'matrix' : 'native',
        matrix
          ? '单加速器规格，精确指令随矩阵形状和目标架构变化。'
          : 'MI100 支持向量 FP64，ROCm 矩阵能力表未列原生 FP64 矩阵。',
        references,
        {
          operation: matrix ? '矩阵计算' : '向量计算',
          ...(g <= 4 && matrix
            ? {
                instruction: 'MFMA',
                input: format.toUpperCase() + ' × ' + format.toUpperCase(),
                acc: output,
                output,
              }
            : {}),
        },
      ),
    )
  }
  for (const f of ['fp32', ...(g > 1 ? ['fp64'] : []), ...(g === 5 ? ['fp16'] : [])]) {
    result.push(
      cap(f, 'native', '官方规格将向量单元与矩阵路径区分。此处只计通用向量运算。', references, {
        operation: '向量计算',
      }),
    )
  }
  if (g <= 4) {
    result.push(
      cap(
        'fp16',
        'native',
        '每个源寄存器打包两个 FP16 值，高、低两半分别做乘加。结果仍为 FP16，与 FP32 累加的矩阵乘加分开记录。',
        [id, isa(g), 'amd-prec'],
        {
          operation: '打包向量乘加',
          instruction: 'V_PK_FMA_F16',
          input: 'FP16 × FP16',
          acc: 'FP16',
          output: 'FP16',
        },
      ),
    )
  }
  // Each of the four CDNA ISA manuals lists VOP2 opcodes 57 and 58.
  if (g <= 4) result.push(...signedDotProducts(id, isa(g), target[g]))
  if (['mi300a', 'mi300x', 'mi325x', 'mi350x', 'mi355x', 'mi350p'].includes(id)) {
    result.push(
      cap(
        'mxfp4',
        'conditional',
        '仅为 AITER Triton 后端的设备和量化条件。要求启用 AITER、静态 MXFP4 权重及未量化激活，支持 SWIGLUOAI 或 SiLU。禁用 EPLB，启用 all-to-all 时仅允许 AG/RS 路径。还需匹配路由与安装版本，未逐卡实测。',
        [id, 'amd-specs', 'vllm-a16w4'],
        {
          operation: 'MoE · W4A16 推理',
          software: 'vLLM 0.35.0 · AITER Triton · ' + target[g],
          input: '静态 MXFP4 权重 × 16 位激活',
        },
      ),
    )
  }
  if (['mi350x', 'mi355x', 'mi350p'].includes(id)) {
    result.push(
      cap(
        'nvfp4',
        'conditional',
        'MiniMax M3 的稀疏注意力索引读取 NVFP4 键页，按 E2M1 与缩放因子乘积转为 E4M3 打分。仅核实软件目标，未证明 NVFP4 模型权重加载、原生矩阵乘或训练。',
        [id, 'amd-specs', 'vllm-index'],
        {
          operation: '索引键读取与转换',
          input: 'NVFP4 index-K',
          layout: '每个 rank 1、2 或 4 个索引头，块尺寸、头维及打分类型还须匹配 MSA 常量',
          software: 'vLLM 0.35.0 · ROCm gfx950',
        },
      ),
    )
  }
  if (id === 'mi300x') {
    for (const format of ['mxfp4', 'mxfp6'])
      result.push(
        cap(
          format,
          'emulate',
          'AMD 部署指南说明权重压缩存放，矩阵乘期间反量化到 BF16。指南没有提供具体内核版本或完整训练结果。',
          ['amd-serve', 'amd-workload'],
          {
            operation: '推理权重反量化',
            input: format.toUpperCase() + ' 权重',
            output: 'BF16（反量化中间值）',
            software: 'AMD Serving LLMs on Instinct · MI300X',
          },
        ),
      )
  }
  if (g === 3) {
    if (id === 'mi300x' || id === 'mi325x') {
      for (const format of ['mxfp4', 'mxfp6', 'mxfp8']) {
        result.push(
          cap(
            format,
            'no',
            'ROCm 工作负载指南将 MI300X 与 MI325X 的原生 OCP MX 支持标为否。软件反量化路径与此独立。',
            [id, 'amd-workload'],
            { operation: '原生 OCP MX 块级缩放计算' },
          ),
        )
      }
      result.push(
        cap(
          'int4',
          'conditional',
          'AMD Quark 可对 Kimi-K2.5 权重做两阶段再量化，先用 FP8 限定幅值，再按输出通道对称量化成有符号 INT4。此处只记录权重处理。' +
            (id === 'mi325x' ? '文中的 AITER 推理示例将 INT4 解包为 INT8 后再执行 MFMA。' : ''),
          [id, 'amd-quark-kimi'],
          {
            operation: '权重再量化',
            software: 'AMD Quark · ProgressiveSpec / Int4PerChannelSpec',
            output: '有符号 INT4',
            scale: '第二级为每个输出通道一个 FP32 缩放因子',
          },
        ),
      )
    }
    result.push(
      cap(
        'tf32',
        'matrix',
        'AMD 产品页称 TF32。ISA 使用 XF32，接收 FP32 并将尾数舍入至 10 位后做低精度乘法。',
        references,
        { instruction: 'V_MFMA_F32_*_XF32', input: 'FP32 × FP32', acc: 'FP32', output: 'FP32' },
      ),
    )
    for (const format of ['e4m3fnuz', 'e5m2fnuz'])
      result.push(
        cap(
          format,
          'matrix',
          'gfx942 原生 FP8 使用 FNUZ。负零位型表示 NaN，不能和 OCP FP8 直接按位互换。',
          references,
          {
            instruction: format.startsWith('e4')
              ? 'V_MFMA_F32_16X16X32_FP8_FP8'
              : 'V_MFMA_F32_16X16X32_BF8_BF8',
            input: format.toUpperCase() + ' × ' + format.toUpperCase(),
            acc: 'FP32',
            output: 'FP32',
          },
        ),
      )
  }
  if (g === 4) {
    result.push(
      cap(
        'e8m0',
        'conditional',
        '缩放版 MFMA 在 ABID[0] 为 1 时读取 E8M0。它只调节输入块的指数，不能当作独立的矩阵元素。',
        [id, 'amd-specs', isa(g), 'amd-low-fp'],
        {
          operation: '矩阵输入的块级缩放',
          instruction: 'V_MFMA_SCALE_F32_16X16X128_F8F6F4',
          input: 'FP4、FP6 或 FP8 元素与 E8M0 缩放因子',
          acc: 'FP32',
          output: 'FP32',
          scale: '每 32 个元素共享一个 E8M0 缩放因子',
        },
      ),
    )
    for (const [format, suffix] of [
      ['e2m1', 'FP4'],
      ['e2m3', 'FP6'],
      ['e3m2', 'BF6'],
    ]) {
      result.push(
        cap(
          format,
          'convert',
          'SR 变体使用寄存器提供的随机数做随机舍入。舍入后超出范围时保留符号并饱和到最大幅值，低于最小非正规幅值时归零。',
          [id, 'amd-specs', isa(g)],
          {
            operation: '带缩放因子的打包转换',
            instruction: 'CVT_SCALE_SR_PK_' + suffix + '_F32',
            input: 'FP32',
            output: format.toUpperCase(),
            scale: 'E8M0，指数偏置 127',
          },
        ),
      )
    }
    const hasBf16Path = id === 'mi350x' || id === 'mi355x'
    result.push(
      cap(
        'tf32',
        'emulate',
        hasBf16Path
          ? 'ROCm 工作负载指南明确列出通过 BF16 软件模拟 TF32。支持表中的 TF32 可用性不代表原生指令。'
          : 'AMD 架构页脚注明示 TF32 由软件模拟。实际计算路径取决于库。',
        ['cdna', 'amd-prec', ...(hasBf16Path ? ['amd-workload'] : [])],
        { operation: '矩阵计算' },
      ),
    )
    const types: Record<string, string> = {
      mxfp4: 'E2M1',
      mxfp6: 'E2M3 或 E3M2',
      mxfp8: 'E4M3FN 或 E5M2',
      e2m1: 'E2M1',
      e2m3: 'E2M3',
      e3m2: 'E3M2',
      e4m3fn: 'E4M3FN',
      e5m2: 'E5M2',
    }
    for (const [format, element] of Object.entries(types)) {
      const scaled = format.startsWith('mx')
      result.push(
        cap(
          format,
          'matrix',
          (scaled
            ? 'ABID[0] 置 1，显式读取 E8M0 块级缩放因子。'
            : '不带 SCALE 的 MFMA 路径令 ABID[0] 为 0，内部缩放因子固定为 1，无需从外部载入。') +
            '两侧可分别用 CBSZ 和 BLGP 选取元素格式。',
          references,
          {
            instruction: scaled ? 'V_MFMA_SCALE_F32_16X16X128_F8F6F4' : 'V_MFMA_F32_16X16X128_F8F6F4',
            input: element + '，可混合',
            acc: 'FP32',
            output: 'FP32',
            scale: scaled ? '每 32 个元素共享一个 E8M0 缩放因子' : '无外部缩放因子',
            layout: '16×16×128，VGPR 源和目标按偶数对齐',
            operation: 'MFMA',
          },
        ),
      )
    }
  }
  if (g === 5) {
    for (const format of ['mxfp4', 'mxfp6', 'mxfp8', 'e4m3fn', 'e5m2'])
      result.push(
        cap(
          format,
          'matrix',
          '具体 GPU 公布 OCP 峰值，CDNA 5 架构资料列出增强矩阵核。分数缩放和 16 / 32 分块能力不足以单独证明 NVFP4 端到端可用。',
          references,
          { operation: 'OCP 矩阵计算' },
        ),
      )
  }
  return result
}

// Every value is transcribed individually. Sparse rates can be rounded differently.
function rates(g: number, id: string, clock: number): Peak[] {
  const data: Peak[] = []
  const put = (format: string, value: number, matrix = true, sparse = false) => {
    const unit = format.startsWith('int') ? 'OPS' : 'FLOPS'
    const display = value >= 1000 ? value / 1000 + ' P' + unit : value + ' T' + unit
    data.push(
      peak(
        format,
        value,
        matrix,
        id,
        '规格表 ' +
          display +
          ' · 峰值引擎 ' +
          clock +
          ' MHz · ' +
          (sparse ? 'Structured Sparsity 列，需匹配稀疏布局' : '未计结构化稀疏加成'),
        { sparse },
      ),
    )
  }
  const pair = (format: string, a: number, b: number) => {
    put(format, a)
    put(format, b, true, true)
  }
  const both = (format: string, scalar: number, mat: number) => {
    put(format, scalar, false)
    put(format, mat)
  }
  if (g <= 2) {
    const first = g === 1
    put('fp16', first ? 184.6 : 383)
    put('bf16', first ? 92.3 : 383)
    put('int8', first ? 92.3 : 383)
    put('int4', first ? 92.3 : 383, false)
    both('fp32', first ? 23.1 : 47.9, first ? 46.1 : 95.7)
    if (first) put('fp64', 11.5, false)
    else both('fp64', 47.9, 95.7)
  } else if (g === 3) {
    const apu = id === 'mi300a'
    for (const format of ['fp16', 'bf16']) pair(format, apu ? 980.6 : 1300, apu ? 1960 : 2610)
    pair('fp8', apu ? 1960 : 2610, apu ? 3920 : 5220)
    pair('int8', apu ? 1960 : 2600, apu ? 3920 : 5220)
    pair('tf32', apu ? 490.3 : 653.7, apu ? 980.6 : 1300)
    both('fp32', apu ? 122.6 : 163.4, apu ? 122.6 : 163.4)
    both('fp64', apu ? 61.3 : 81.7, apu ? 122.6 : 163.4)
  } else if (g === 4) {
    const [four, eight, half, v, f64] =
      id === 'mi350p'
        ? [4600, 2300, 1150, 72, 36]
        : id === 'mi355x'
          ? [10100, 5000, 2500, 157.3, 78.6]
          : [9200, 4600, 2300, 144.2, 72.1]
    put('mxfp4', four)
    put('mxfp6', four)
    put('mxfp8', eight)
    for (const format of ['fp16', 'bf16']) pair(format, half, eight)
    for (const format of ['int8', 'fp8']) pair(format, eight, four)
    put('fp16', v, false)
    both('fp32', v, v)
    both('fp64', f64, f64)
  } else {
    put('mxfp4', 40300)
    for (const format of ['mxfp6', 'mxfp8', 'fp8']) put(format, 20100)
    for (const format of ['fp16', 'bf16', 'int8']) pair(format, 5000, 10100)
    put('fp16', 315, false)
    both('fp32', 315, 315)
    both('fp64', 5, 5)
  }
  return data
}

// The earlier preview can refer to a different memory configuration.
const modelPreviews: Record<string, [string, string]> = {
  mi300a: ['2023-06-13', 'mi300-announce'],
  mi325x: ['2024-06-02', 'mi325-preview'],
  mi350x: ['2024-06-02', 'mi325-preview'],
  mi455x: ['2026-01-05', 'ces26'],
}
const formal: Record<string, [string, ...string[]]> = {
  mi100: ['2020-11-16', 'mi100-event', 'mi100-release'],
  mi250x: ['2021-11-08', 'mi200-event', 'mi250x-release'],
  mi325x: ['2024-10-10', 'mi325-event', 'mi325x-release'],
  mi60: ['2018', 'mi60-report'],
  'rx-5700-xt': ['2019-Q2', 'rx57-quarter'],
  'rx-6900-xt': ['2020-10-28', 'rx69-event'],
  'rx-7900-xtx': ['2022-11-03', 'rx79-event'],
  r9700: ['2025-05-21', 'r9700-event', 'computex'],
  mi300a: ['2023-12-06', 'mi300-event', 'mi300a-release'],
  mi300x: ['2023-12-06', 'mi300-event', 'mi300a-release'],
  mi350x: ['2025-06-12', 'mi350-release'],
  mi355x: ['2025-06-12', 'mi350-release'],
}

const instinct: Device[] = instData.map(
  ([id, g, form, date, memory, memoryType, bandwidth, power, clock, cu, sp, mc, trans, summary]) => {
    const press = id === 'mi350p' || id === 'mi300x' ? undefined : productAnnouncements[id]
    const plat = platform.includes(id)
    const peer = plat
      ? {
          bandwidth: g === 4 ? 1008 : 896,
          refs: refs(id, 'platform-' + id, ...(id === 'mi350x' ? ['amd-if'] : [])),
        }
      : id === 'mi100'
        ? { bandwidth: 276, refs: refs(id, 'mi100-release') }
        : g === 5
          ? { bandwidth: 3600, refs: refs(id) }
          : undefined
    const productEvidence = {
      memory: refs(id),
      memoryType: refs(id),
      bandwidth: refs(id),
      ...(g !== 5 ? { bus: refs(id) } : {}),
      ...(id !== 'mi350p' ? { link: refs(id) } : {}),
      ...(power ? { power: refs(id, ...(id === 'mi300a' ? ['mi300a-sh5'] : [])) } : {}),
      ...(peer ? { duplexGBs: peer.refs } : {}),
    }
    const link = g === 5 ? 'UALoE / UALink' : id === 'mi350p' ? undefined : 'Infinity Fabric'
    const cover = g === 5 ? undefined : target[g]
    const bw = id === 'mi100' ? 92 : id === 'mi250x' ? 100 : g === 3 ? 128 : 144
    const apu = id === 'mi300a'
    const memoryNotes =
      g === 5
        ? '192 MB L2，' + (id === 'mi450x' ? 8 : 12) + ' 组 HBM4。'
        : 'LDS ' +
          (g === 4 ? 160 : 64) +
          ' KiB，L1 向量缓存 ' +
          (g <= 2 ? 16 : 32) +
          ' KiB，L2 合计 ' +
          (g === 1 ? 8 : g === 2 || id === 'mi350p' ? 16 : apu ? 24 : 32) +
          ' MiB。'
    const dates =
      id === 'mi300x'
        ? timing('mi300x', productEvidence)
        : press
          ? {
              date,
              launch: date,
              updated: reviewed,
              evidence: { date: refs(press), launch: refs(id), status: refs(id), ...productEvidence },
            }
          : {
              date,
              updated: reviewed,
              evidence: {
                date: refs('mi350p-date'),
                status: refs('mi350p-date', 'mi350p'),
                ...productEvidence,
              },
            }
    const preview = modelPreviews[id]
    return {
      id,
      vendor,
      name: 'Instinct ' + id.toUpperCase(),
      family: family(g),
      arch: arch(g),
      variant: form + ' · ' + memory + ' GB',
      aliases: ['AMD ' + id.toUpperCase(), id.toUpperCase(), ...(cover ? [cover] : [])],
      ...dates,
      ...(preview ? { modelDocumentedBy: preview[0] } : {}),
      evidence: {
        ...dates.evidence,
        ...(preview ? { modelDocumentedBy: refs(preview[1]) } : {}),
      },
      status: id === 'mi350p' ? '已发布' : '已上市',
      role: apu || g < 3 ? '高性能计算' : '数据中心 AI',
      uses: id === 'mi350p' ? ['推理'] : ['训练', '推理', '科学计算'],
      summary,
      memory,
      memoryType,
      bandwidth,
      power,
      bus: g === 5 ? undefined : g >= 3 ? 'PCIe 5.0 ×16' : 'PCIe 4.0 ×16',
      link,
      duplexGBs: peer?.bandwidth,
      specs: [
        fact('工艺', 'TSMC ' + process[g] + ' FinFET'),
        ...(trans ? [fact('晶体管', trans + ' B')] : []),
        fact(
          '功耗与散热',
          g === 5
            ? '直接液冷。所查产品页未列功耗。'
            : apu
              ? 'SH5 APU 风冷或液冷 550 W，760 W 档仅限液冷。规格栏采用 550 W。'
              : id === 'mi250x'
                ? 'TDP 500 W，峰值 560 W。'
                : id === 'mi350p'
                  ? 'TBP 最大 600 W，可配置 450 W。功耗下调后的峰值未给出。'
                  : (g === 4 ? 'TBP ' : '峰值 ') +
                    power +
                    ' W，' +
                    (id === 'mi355x' ? '主动或被动散热。' : '被动散热。'),
          ...(apu ? [id, 'mi300a-sh5'] : id === 'mi250x' ? [id] : []),
        ),
        ...(id === 'mi325x'
          ? [
              fact(
                '预告与上市配置',
                '2024 年 6 月预告为 288 GB，10 月公布的实际配置为 256 GB。这里按 256 GB 版记录。',
                'mi325-preview',
                'mi325x-release',
                id,
              ),
            ]
          : []),
        ...(id === 'mi300a'
          ? [
              fact(
                '送样与上市',
                '2023 年 6 月已有 MI300A 送样公告。128 GB 版的规格和上市时间按 12 月正式资料登记。',
                'mi300-announce',
                'mi300a-release',
                id,
              ),
            ]
          : []),
        ...(id === 'mi350x'
          ? [
              fact(
                '路线图与上市',
                '2024 年 6 月路线图提到 MI350X。此处按 2025 年 6 月公布的 288 GB 版本登记。',
                'mi325-preview',
                'mi350-release',
                id,
              ),
            ]
          : []),
        ...(id === 'mi455x'
          ? [
              fact(
                '首次预览',
                '2026-01-05 CES 预告的 Helios 机架中已提到 MI455X。此处按 7 月正式发布的 Helios 配置和产品页上市时间登记。',
                'ces26',
              ),
            ]
          : []),
        ...(id === 'mi350p'
          ? [fact('时间口径', '产品规格表未列 Launch Date，按 AMD 公开介绍日记录。', 'mi350p-date')]
          : []),
      ],
      compute: [
        fact(
          '计算单元',
          cu +
            (g === 5 ? ' WGP，Wave32' : ' CU，' + sp + ' 个流处理器') +
            (mc ? '，' + mc + ' 个 Matrix Core' : ''),
        ),
        fact('最高引擎频率', clock + ' MHz'),
        ...(cover
          ? [
              fact('LLVM 目标', cover + ' · Wave64', 'amd-specs'),
              fact(
                '向量寄存器',
                g === 1 ? '256 KiB VGPR + 256 KiB AccVGPR' : '512 KiB VGPR File',
                'amd-specs',
              ),
            ]
          : []),
      ],
      storage: [
        fact('缓存层次', memoryNotes, g === 5 ? id : 'amd-specs'),
        fact(
          '显存',
          '峰值 ' + bandwidth / 1000 + ' TB/s，支持 ECC。' + (apu ? '容量由 CPU 和 GPU 共享。' : ''),
        ),
      ],
      network:
        g === 5
          ? [
              fact(
                '双向带宽',
                'Helios scale-up UALoE 为 3.6 TB/s。规格表另列 scale-out UALink 600 GB/s，两个方向的层级不可相加。',
              ),
            ]
          : link
            ? [
                ...(apu
                  ? [
                      fact(
                        '四 APU 拓扑',
                        '每颗 APU 八接口双向合计 1 TB/s，其中四个可分配给 PCIe。典型四 APU 系统用六路做互联，原表列每颗 P2P 384 GB/s，未注明该值的方向，不按八路估算卡间带宽。',
                        'mi300a-sh5',
                      ),
                    ]
                  : []),
                ...(id === 'mi250x'
                  ? [
                      fact(
                        'OAM 内外互联',
                        '封装内两颗 GCD 之间双向 400 GB/s。八条外部链路用于 P2P 或 I/O，合计理论上限 800 GB/s。未确认部署中纯卡间的双向值。',
                        'cdna2-io',
                        id,
                      ),
                    ]
                  : []),
                fact('单链路', '产品页列 Infinity Fabric 链路峰值 ' + bw + ' GB/s。', id),
                ...(id === 'mi100'
                  ? [
                      fact(
                        '卡间双向带宽',
                        '单卡 3 条链路合计 3 × 92 = 276 GB/s。发布稿中 340 GB/s 的总 I/O 另计了 PCIe 4.0 的 64 GB/s。',
                        'mi100-release',
                        id,
                      ),
                    ]
                  : []),
                ...(plat
                  ? [
                      g === 3
                        ? fact(
                            '八卡平台',
                            '按平台页 P2P 聚合双向 896 GB/s。不能将设备上列出的 8 路全部计作对等卡间链路。',
                            'platform-' + id,
                          )
                        : fact(
                            'Scale-up 与总 I/O',
                            '产品页列 7 路卡间互联，每路 144 GB/s，合计 1008 GB/s。平台页列 1136 GB/s，差额与另一路 128 GB/s 的 Scale-out 相符，卡间估算只计 7 路。',
                            id,
                            'platform-' + id,
                            ...(id === 'mi350x' ? ['amd-if'] : []),
                          ),
                    ]
                  : []),
              ]
            : [],
      software:
        g === 5
          ? [
              fact(
                'ROCm / HIP',
                '产品页列 PyTorch、Triton、JAX、SGLang 等，所查 ROCm 10.2 兼容表未单列 CDNA 5，安装版本按平台确认。',
                id,
                'rocm',
              ),
            ]
          : [
              fact(
                'ROCm 10.2.0',
                'Linux 兼容表列 ' + family(g) + ' 系列，LLVM 目标 ' + cover + '。驱动与固件需配套。',
                'rocm',
              ),
              ...(['mi300x', 'mi350x'].includes(id)
                ? [
                    fact(
                      'NVFP4 · 模型加载',
                      'AMD 部署指南未支持直接加载 NVFP4 模型。vLLM 0.35.0 在 gfx950 上另有 MiniMax M3 索引键读取路径，不能据此推广到权重。',
                      'amd-serve',
                      'vllm-index',
                    ),
                  ]
                : []),
              ...(id === 'mi300x'
                ? [
                    fact(
                      'Primus 26.8 · Flux FP8',
                      'TE 延迟缩放示例选 E4M3，amax 历史长度 1024、most_recent，启用 FP8 Wgrad。可选 hybrid 使用 E4M3 激活与 E5M2 梯度。配置名不能证明 OCP 位流，gfx942 原生路径按 FNUZ 解读。',
                      'primus-mi300x',
                      'amd-hip',
                    ),
                  ]
                : []),
              ...(id === 'mi355x'
                ? [
                    {
                      ...fact(
                        'MXFP4 · Fprop',
                        'Flux 12B 的 local 配方只量化并行线性层 MMA 输入。权重与激活为 E2M1，每 32 个值共享 E8M0。注意力和跨卡通信保留 BF16。',
                        'primus-mi355x',
                      ),
                      recipe: {
                        format: 'mxfp4',
                        stage: 'Fprop',
                        library: 'AMD Primus 26.8',
                        scope: 'recipe',
                      },
                    } as const,
                    ...(['Dgrad', 'Wgrad'] as const).map(
                      (stage) =>
                        ({
                          ...fact(
                            'MXFP4 · ' + stage,
                            (stage === 'Dgrad' ? '输出梯度与权重' : '激活与输出梯度') +
                              '参与计算。配方默认 MXFP4 反向，梯度量化可选随机舍入。混合模式改用逐张量 E5M2 与 hipBLASLt。main 分支分别计算输入和权重梯度。',
                            'primus-mi355x',
                            'primus-backward',
                          ),
                          recipe: { format: 'mxfp4', stage, library: 'AMD Primus 26.8', scope: 'recipe' },
                        }) as const,
                    ),
                  ]
                : []),
              fact(
                '框架与通信',
                '该版兼容表列 RCCL 2.32.3 与 PyTorch 2.14.0 / 2.15.0，具体模型和低精度内核另受架构限制。',
                'rocm',
              ),
            ],
      research:
        id === 'mi355x'
          ? [
              fact(
                'Flux 12B · 端到端冒烟测试',
                'Primus 26.8 文档记录单机 8 张 MI355X、TP=1、FP4:AITER、调优 CSV，完成 1000 步。调优表来自内部渠道，公开默认表性能可能不同。不能据此判断收敛或相对 BF16 加速。',
                'primus-mi355x',
              ),
              fact(
                'MLPerf Training 6.0',
                'AMD 在 Llama 2 70B 微调及 Llama 3.1 8B 预训练中使用 MXFP4，提交涉及 Primus 编排。不同模型的收敛需要重新验证。',
                'amd-mlperf',
              ),
            ]
          : id === 'mi455x'
            ? [
                fact(
                  'DeepSeek-R1',
                  'AMD 于 2026 年 10 月在 Helios 平台测试 MLPerf Inference Offline 配置。厂商自测与 MLCommons 正式提交分开处理。',
                  'mi400-update',
                ),
              ]
            : undefined,
      peaks: rates(g, id, clock),
      support: cdnaCaps(g, id),
      refs: refs(
        id,
        'cdna',
        ...(cover ? ['amd-specs'] : []),
        ...(id === 'mi300x' ? ['mi300-announce'] : press ? [press] : []),
        ...(id === 'mi350p' ? ['mi350p-date'] : id === 'mi455x' ? ['mi400-update'] : []),
      ),
    }
  },
)

const vega: Device = {
  id: 'mi60',
  updated: reviewed,
  evidence: {
    date: refs('vega'),
    launch: refs('mi60-spec'),
    status: refs('mi60-spec'),
    chip: refs('mi60-spec'),
    memory: refs('mi60-spec'),
    memoryType: refs('mi60-spec'),
    bandwidth: refs('mi60-spec'),
    power: refs('mi60-spec'),
    bus: refs('mi60-spec'),
    link: refs('mi60-spec'),
    duplexGBs: refs('vega'),
  },
  vendor,
  name: 'Radeon Instinct MI60',
  chip: 'Vega20',
  arch: 'gcn',
  family: 'Radeon Instinct',
  variant: 'PCIe · 32 GB',
  aliases: ['MI60', 'gfx906'],
  date: '2018-11-06',
  launch: '2018-11-18',
  status: '已上市',
  role: '高性能计算',
  uses: ['训练', '推理', '科学计算'],
  summary: '7 nm Vega 数据中心卡，使用流处理器进行半、单和双精度运算。INT8 峰值对应向量路径。',
  memory: 32,
  memoryType: 'HBM2',
  power: 300,
  bandwidth: 1000,
  bus: 'PCIe 4.0 ×16',
  link: 'Infinity Fabric',
  duplexGBs: 200,
  specs: [
    fact('芯片', '7 nm FinFET，132 亿晶体管，331.46 mm²。', 'vega'),
    fact('功耗与散热', '产品页标注峰值 300 W，被动散热。', 'mi60-spec'),
  ],
  compute: [fact('计算单元', '64 CU，gfx906，Wave64。', 'amd-specs')],
  storage: [fact('缓存', 'LDS 64 KiB，L2 4 MiB。', 'amd-specs')],
  network: [
    fact('P2P', '首发稿脚注 4 以每条双向 100 GB/s 计算，单卡两条链路合计 200 GB/s，最多四卡环形。', 'vega'),
    fact(
      '链路规格差异',
      '后续产品页标注每条链路峰值 92 GB/s，低于首发稿的理论值。两者未说明差异原因，单卡双向值沿用明确列出计算过程的首发稿。',
      'mi60-spec',
      'vega',
    ),
  ],
  notes: [
    fact(
      '单精度峰值',
      '规格页列 14.7 TFLOPS，首发稿脚注 1 列 14.8 TFLOPS。比较时采用产品规格页数值。',
      'mi60-spec',
      'vega',
    ),
  ],
  software: [
    fact(
      'ROCm',
      '现行规格索引仍列出 gfx906，10.2 兼容矩阵的 Instinct 产品表未列 MI60。',
      'amd-specs',
      'rocm',
    ),
  ],
  peaks: [
    peak('fp16', 29.5, false, 'vega', '每流处理器每周期 4 运算。'),
    peak('fp32', 14.7, false, 'mi60-spec', '单精度向量理论峰值。'),
    peak('fp64', 7.4, false, 'vega', '脚注 1 理论值。'),
    peak('int8', 59, false, 'mi60-spec', '产品规格的 INT8 理论峰值，按向量路径记录。'),
  ],
  support: [
    ...['fp16', 'fp32', 'fp64'].map((f) =>
      cap(f, 'native', '首发资料脚注按流处理器的向量吞吐计算。', ['vega'], {
        operation: '流处理器计算',
      }),
    ),
    ...signedDotProducts('vega', 'vega-isa'),
  ],
  refs: refs('vega', 'mi60-spec', 'amd-specs'),
}
const graphics: Device[] = [
  {
    id: 'rx-5700-xt',
    vendor,
    name: 'Radeon RX 5700 XT',
    family: 'Radeon RX 5000',
    arch: 'rdna',
    variant: '标准版 · 8 GB',
    ...timing('rx-5700-xt', {
      memory: refs('rx57-spec'),
      memoryType: refs('rx57-spec'),
      power: refs('rx57-spec'),
      bandwidth: refs('rx57-spec'),
      bus: refs('rx57'),
    }),
    status: '已上市',
    role: '桌面图形',
    uses: ['图形'],
    memory: 8,
    memoryType: 'GDDR6',
    bus: 'PCIe 4.0',
    summary: '首批 RDNA 游戏卡。标准版与周年版同为 40 CU，频率不同，这里列标准 XT 版本。',
    compute: [
      fact('核心与时钟', '2560 个流处理器，游戏频率 1755 MHz，Boost 最高 1905 MHz。'),
      fact('硬件规模', '40 CU、160 个纹理单元、64 个 ROP。晶体管约 103 亿个。', 'rx57-spec'),
    ],
    storage: [fact('显存接口', '256 bit，最高 14 Gbit/s 每引脚。', 'rx57-spec')],
    specs: [fact('功耗口径', '桌面板卡典型功耗 225 W。', 'rx57-spec')],
    bandwidth: 448,
    power: 225,
    support: [
      ...['fp16', 'fp32'].map((fmt) =>
        cap(fmt, 'native', '标准版的 GPU 规格明确列出半精度、单精度向量运算。', ['rx57-spec'], {
          operation: '向量运算',
        }),
      ),
      rdnaDouble(1, 'rx57'),
    ],
    software: [],
    peaks: [
      peak('fp16', 19.51, false, 'rx57-spec', '半精度向量理论峰值。'),
      peak('fp32', 9.75, false, 'rx57-spec', '单精度向量理论峰值。'),
    ],
    refs: refs('rx57', 'rx57-spec', 'rx57-announce'),
  },
]
const gfxRows = [
  [
    'rx-6900-xt',
    'Radeon RX 6900 XT',
    'Radeon RX 6000',
    'rx69',
    timing('rx-6900-xt'),
    2,
    80,
    5120,
    16,
    512,
    300,
    23.04,
    46.08,
    128,
  ],
  [
    'rx-7900-xtx',
    'Radeon RX 7900 XTX',
    'Radeon RX 7000',
    'rx79',
    timing('rx-7900-xtx'),
    3,
    96,
    6144,
    24,
    960,
    355,
    61.4,
    61.4,
    96,
  ],
  [
    'r9700',
    'Radeon AI PRO R9700',
    'Radeon AI PRO R9000',
    'r9700',
    { date: '2025-05-20', evidence: { date: refs('computex'), status: refs('r9700-event', 'computex') } },
    4,
    64,
    4096,
    32,
    640,
    300,
    47.8,
    47.8,
    64,
  ],
] as const
for (const [
  id,
  name,
  line,
  source,
  timeline,
  g,
  cu,
  sp,
  memory,
  bandwidth,
  power,
  fp32,
  fp16,
  cache,
] of gfxRows) {
  const pro = g === 4
  const archId = 'rdna-' + g
  const rates: Peak[] = []
  const support: Support[] = []
  const add = (fmt: string, value: number, matrix: boolean, sparse?: number) => {
    rates.push(peak(fmt, value, matrix, source, '单卡理论峰值，' + (matrix ? '矩阵' : '向量') + '路径。'))
    if (sparse)
      rates.push(
        peak(fmt, sparse, matrix, source, 'Structured Sparsity 规格，要求结构化稀疏输入。', {
          sparse: true,
        }),
      )
    for (const format of fmt === 'fp8' ? ['e4m3fn', 'e5m2'] : [fmt]) {
      support.push(
        matrix
          ? rdnaMatrix(format, g, source)
          : cap(format, 'native', '产品规格列出独立向量峰值。', [source], { operation: '向量计算' }),
      )
    }
  }
  add('fp32', fp32, false)
  add('fp16', fp16, false)
  support.push(rdnaDouble(g, source), ...hardwareExclusions(archId, source))
  if (g === 2) {
    support.push(
      ...signedDotProducts('rx6', 'rdna-isa2'),
      cap(
        'bf16',
        'conditional',
        'HIP 提供设备端 BF16 加法，由编译器和设备库实现。需确认该卡的驱动与编译目标，不能据类型表推定原生矩阵指令。',
        ['rx6', 'amd-low-fp', 'amd-prec'],
        {
          software: 'HIP · ROCm 7.1.0',
          operation: '设备端逐元素加法',
          input: 'BF16 + BF16',
          output: 'BF16',
        },
      ),
    )
  } else {
    support.push(rdnaMatrix('bf16', g, source))
  }
  if (g === 3) {
    add('fp16', 123, true)
    add('int8', 123, true)
    add('int4', 246, true)
  }
  if (pro) {
    add('fp16', 191, true, 383)
    add('fp8', 383, true, 766)
    add('int8', 383, true, 766)
    add('int4', 766, true, 1531)
  }
  if (g >= 3) {
    for (const [format, instruction, acc] of [
      ['int4', 'V_DOT8_I32_IU4', 'INT32'],
      ['int8', 'V_DOT4_I32_IU8', 'INT32'],
      ['bf16', 'V_DOT2_F32_BF16', 'FP32'],
      ['fp16', 'V_DOT2_F32_F16', 'FP32'],
    ]) {
      support.push(
        cap(
          format,
          'native',
          acc === 'INT32'
            ? '每个源寄存器打包 ' +
                (format === 'int4' ? 8 : 4) +
                ' 个整数，NEG[0] 和 NEG[1] 均置 1 时对两组有符号整数做点积并加到 INT32 上。'
            : '两个源寄存器各打包两个 16 位浮点数。对应元素相乘后求和，再加上第三个 FP32 输入。',
          [source, 'rdna-isa' + g],
          {
            operation: '向量点积',
            instruction,
            input: format.toUpperCase() + ' × ' + format.toUpperCase(),
            acc,
            output: acc,
          },
        ),
      )
    }
  }
  graphics.push({
    id,
    vendor,
    name,
    family: line,
    arch: archId,
    variant: '桌面版 · ' + memory + ' GB',
    ...timeline,
    ...(pro
      ? {
          specs: [
            fact(
              'FP8 向量点积',
              'RDNA 4 指令手册第 409 页列出 V_DOT4_F32_FP8_FP8 和 V_DOT4_F32_BF8_BF8。ROCm 精度表在计算单元一栏将两种 FP8 标为不支持。此处只计入产品页和指令手册均确认的矩阵路径。',
              'rdna-isa4',
              'amd-prec',
              source,
            ),
            fact(
              '活动时区',
              'AMD 美国稿发表于 5 月 20 日 23:00（EDT），对应台北时间 5 月 21 日 11:00。两处日期指同一场发布活动。',
              'computex',
              'r9700-event',
            ),
          ],
        }
      : {}),
    updated: reviewed,
    evidence: {
      ...timeline.evidence,
      memory: refs(source),
      memoryType: refs(source),
      power: refs(source),
      bandwidth: refs(source),
      ...(pro ? { bus: refs(source) } : {}),
    },
    status: pro ? '已发布' : '已上市',
    role: pro ? '工作站 AI' : '桌面图形',
    uses: pro ? ['图形', '推理'] : ['图形'],
    summary: pro
      ? '面向本地 AI 的 32 GB 工作站显卡，FP8、INT8 等矩阵路径与向量路径分列，ECC 受操作系统限制。'
      : g === 3
        ? 'RDNA 3 旗舰桌面卡，带 192 个 AI 加速单元。带宽使用外部 GDDR6 峰值，排除引入缓存命中的等效带宽。'
        : 'RDNA 2 桌面显卡，带 80 个光线追踪加速单元。FP16、FP32 使用产品页列出的向量口径。',
    memory,
    memoryType: 'GDDR6',
    power,
    bandwidth,
    bus: pro ? 'PCIe 5.0 ×16' : undefined,
    compute: [
      fact('计算资源', cu + ' CU，' + sp + ' 个流处理器。' + (g >= 3 ? 2 * cu + ' 个 AI 加速单元。' : '')),
    ],
    storage: [fact('Infinity Cache', cache + ' MB。' + (pro ? 'ECC 仅限 Linux。' : ''))],
    software: pro
      ? [
          fact(
            'HIP',
            'gfx1201 目标。HIP 6.3.1 的 FP8 类型表列 OCP，不列 FNUZ。该版本号仅标识类型文档。',
            'amd-hip',
            'amd-specs',
          ),
        ]
      : [
          fact(
            '操作系统',
            '产品页列有 Windows 10 / 11 64 位和 Linux x86-64。深度学习框架兼容性需另查。',
            source,
          ),
        ],
    support,
    peaks: rates,
    refs: refs(
      source,
      ...(g === 2 ? ['rx6'] : ['amd-specs']),
      ...(pro ? ['computex'] : g === 3 ? ['rx79-announce'] : []),
    ),
  })
}

const previews: Device[] = [
  {
    id: 'mi430x',
    updated: reviewed,
    vendor,
    name: 'Instinct MI430X',
    family: 'Instinct MI400',
    arch: 'cdna-5',
    variant: 'HPC · 预告',
    date: '2025-10-27',
    status: '已公布',
    expected: '2027 年计划',
    role: '科学计算',
    uses: ['科学计算', '训练', '推理'],
    summary:
      '2025 年 10 月已公布用于 ORNL Discovery 超算的科学计算型号。与 MI455X 的设计取向不同，AMD 产品页预计 2027 年可用，尚未给出具体上市日期。',
    compute: [
      fact(
        '工程预估',
        '厂商预估 FP64 Vector 最高 288 TFLOPS，FP4 / MXFP4 最高 9.2 PFLOPS。暂不参与已发布产品排名。',
        'mi430x',
      ),
    ],
    storage: [fact('工程预估', '最高 432 GB HBM4、23.3 TB/s，待量产规格确认。', 'mi430x')],
    network: [
      fact(
        '四卡节点设计',
        'AMD 公布的方案由一颗第六代 EPYC 主处理器连接四张 GPU。四卡之间通过 Infinity Fabric 全互连，每张卡直连另外三张。',
        'mi430-design',
      ),
    ],
    software: [fact('ROCm', '产品页列出 ROCm 编译器、运行时和库，具体支持版本待公布。', 'mi430x')],
    support: [
      cap(
        'fp64',
        'conditional',
        'AMD 公布了硬件原生 FP64 向量计算设计。当前依据为工程预估，尚缺量产验证。',
        ['mi430x', 'mi430-design'],
        { operation: '向量运算 · 设计目标' },
      ),
      cap(
        'mxfp4',
        'conditional',
        '工程规格将 FP4 与 MXFP4 并列，未提供本型号的独立指令和累加精度表。',
        ['mi430x'],
        { operation: '低精度 AI 计算 · 设计目标' },
      ),
    ],
    peaks: [],
    refs: refs('mi430x', 'aai26', 'cdna', 'mi430-ann', 'mi400-update', 'mi430-design'),
    evidence: { date: refs('mi430-ann'), status: refs('mi430-ann'), expected: refs('mi430x') },
    notes: [
      fact(
        '时间口径',
        '此处记录 Discovery 超算方案对 MI430X 的预告。CDNA 5 词条以 MI455X 的正式发布为时间锚点，两者所指事件不同。',
        'mi430-ann',
        'mi455x',
        'cdna',
      ),
    ],
  },
  {
    id: 'mi440x',
    updated: reviewed,
    evidence: { date: refs('ces26'), status: refs('ces26') },
    vendor,
    name: 'Instinct MI440X',
    family: 'Instinct MI400',
    arch: 'cdna-5',
    variant: '企业平台预告',
    date: '2026-01-05',
    status: '已公布',
    role: '企业 AI',
    uses: ['训练', '推理'],
    summary:
      'CES 2026 的企业本地部署方案，面向紧凑八卡服务器。缺少本型号的最终单模组规格，未套用 Helios 的峰值。',
    software: [],
    support: [],
    peaks: [],
    refs: refs('ces26', 'cdna'),
  },
  {
    id: 'mi500',
    updated: reviewed,
    evidence: { date: refs('ces26'), status: refs('ces26'), expected: refs('ces26') },
    vendor,
    name: 'Instinct MI500',
    family: 'Instinct MI500',
    arch: 'cdna-6',
    variant: '系列规划',
    date: '2026-01-05',
    status: '路线图',
    expected: '2027 年计划',
    role: '数据中心 AI',
    uses: [],
    summary: 'CES 2026 预览的下一代 Instinct 系列。性能目标并未明确限定相同精度及硬件规模，不作单卡比较。',
    software: [],
    support: [],
    peaks: [],
    refs: refs('ces26'),
  },
]

export const amdDevices: Device[] = [...instinct, vega, ...graphics, ...previews].map((d) => {
  const release = formal[d.id]
  if (!release) return d
  const [released, ...sources] = release
  const evidence = refs(...sources)
  return {
    ...d,
    released,
    evidence: { ...d.evidence, released: evidence },
    refs: [...new Set([...d.refs, ...evidence])],
  }
})
export const amdArches: Arch[] = [
  {
    id: 'gcn',
    vendor,
    name: 'GCN · Vega',
    date: '2018-11-06',
    aliases: ['Graphics Core Next', 'GCN 5.1'],
    summary:
      '本条以 Vega 7 nm 对应的 GCN 5.1 为例，时间为 MI60 公开日。面向并行计算，向量吞吐按每个流处理器计算。',
    units: 'CU · Wave64',
    isa: 'gfx906 · FP16 / FP32 / FP64',
    memory: 'MI60 使用 HBM2 与 4 MiB L2。',
    link: 'PCIe 4.0、Infinity Fabric',
    change: '相对 MI25，MI60 工艺升级至 7 nm，并显著提高双精度吞吐。',
    refs: refs('vega', 'amd-specs'),
  },
  ...(
    [
      [
        '2020-11-16',
        '通用 GPU 从图形路线中分出面向计算的架构，MI100 以矩阵运算补充向量流水线。',
        '相对 GCN 的 MI60，增加独立 FP32 矩阵吞吐指标。',
        '120 CU · Wave64',
        'HBM2、8 MiB L2',
        'MI100 · 3 路 Infinity Fabric',
        'mi100',
      ],
      [
        '2021-11-08',
        'MI250X 采用两个 GCD，每个 GCD 启用 110 CU。应用分布决定能否同时利用两个计算分区。',
        '相对 MI100，MFMA 新增原生 FP64 矩阵路径。',
        '双 GCD · 220 CU',
        'HBM2E，双 GCD 各 8 MiB L2',
        'MI250X · 8 路 Infinity Fabric',
        'mi250x',
      ],
      [
        '2023-06-13',
        '以 MI300X 公开日为时间锚点。使用多 XCD 扩展计算密度，产品覆盖 GPU 和整合 CPU 的 APU。MI300 与 MI325 系列采用 FNUZ 版本 FP8。',
        '相对 CDNA 2 新增 XF32、FP8 与稀疏矩阵路径。',
        'MI300X · 304 CU、1216 Matrix Core',
        '每 XCD 4 MiB L2，Infinity Cache 256 MiB。',
        'PCIe 5.0 与 Infinity Fabric',
        'mi300x',
      ],
      [
        '2025-06-12',
        'MFMA 在低位宽矩阵中引入显式缩放因子，两个输入可选择不同格式。支持 E2M1 的无缩放路径，也支持读取 E8M0 的分块计算。',
        '相对 CDNA 3 增加 MXFP4、MXFP6、MXFP8，并转为 OCP FP8。AMD 特别说明 TF32 为软件模拟。',
        'OAM 版 256 CU，PCIe 版 128 CU',
        '每 CU 的 LDS 扩至 160 KiB，外部为 HBM3E。',
        'MI350X 的七链路卡间互联，另有 PCIe。',
        'mi350x',
      ],
      [
        '2026-07-23',
        '以 MI455X 正式发布日为时间锚点。面向机架级 AI 与科学计算，矩阵核支持 16 / 32 分块和分数缩放因子。不同产品的 FP64 设计目标差异明显。',
        '相对 CDNA 4，改用 WGP 和 Wave32 执行模型。',
        'MI455X · 8 XCD、256 WGP',
        'HBM4、192 MB L2',
        'Helios · UALoE / UALink',
        'mi455x',
      ],
    ] as const
  ).map(([date, summary, change, units, memory, link, id], i) => ({
    id: arch(i + 1),
    vendor,
    name: 'CDNA' + (i ? ' ' + (i + 1) : ''),
    date,
    previous: i ? arch(i) : 'gcn',
    summary,
    change,
    units,
    isa: i < 4 ? target[i + 1] + ' · MFMA' : 'Wave32 · Matrix Core',
    ...(i === 3
      ? {
          notes: [
            fact(
              '矩阵片段映射',
              '以 32×32×64 的稠密 FP4 为例，手册按每 32 个 K 元素将 A 的一行分配到两个执行通道。第 i 行的前半在通道 i，后半在通道 i+32。',
              'cdna-isa4',
            ),
            fact(
              '缩放因子输入开关',
              '16×16×128 与 32×32×64 的 F8F6F4 指令在 ABID[0] 置 1 时读取 E8M0 缩放因子，置 0 时按 1 计算。元素编码相同也可能走不同的缩放路径。',
              'cdna-isa4',
            ),
          ],
        }
      : i === 4
        ? {
            notes: [
              fact(
                '从显存到 LDS',
                'TDM 可从全局内存异步传输到本地数据共享存储器（LDS），中间无需通过寄存器暂存。同一份输入若供多个工作组处理器（WGP）使用，可由 L2 多播减少重复读取。',
                'cdna',
              ),
              fact(
                '多芯粒组织',
                '以 MI455 系列为例，两个缓存与互连裸片提供 192 MB 全局 L2，两个 I/O 裸片负责外部接口。矩阵任务可使用 WGP 集群和命名屏障协调多组计算资源。',
                'cdna',
              ),
            ],
          }
        : {}),
    memory,
    link,
    refs: refs(
      id,
      'cdna',
      ...(i < 4 ? ['amd-specs', 'amd-prec', isa(i + 1)] : []),
      ...(i === 2 ? ['mi300-announce'] : []),
      ...(i === 3 ? ['amd-if', 'mi350p'] : []),
    ),
  })),
  {
    id: 'cdna-6',
    vendor,
    name: 'CDNA 6 · 路线图',
    date: '2026-01-05',
    previous: 'cdna-5',
    summary: 'AMD 对 MI500 的架构预告，最终产品配置和指令路径尚待核验。',
    change: '规划 HBM4E 和 2 nm 工艺，不换算为量产加速比。',
    units: '待披露',
    isa: '待核实',
    memory: 'HBM4E 规划',
    link: '待披露',
    refs: refs('ces26'),
  },
  {
    id: 'rdna',
    vendor,
    name: 'RDNA',
    date: '2019-06-10',
    previous: 'gcn',
    summary: '以 RX 5700 XT 的公开介绍为时间锚点。',
    change: '相较 GCN，使用新一代游戏图形架构，支持 GDDR6 与 PCIe 4.0。',
    units: 'RX 5700 XT · 40 CU',
    isa: '流处理器向量路径',
    memory: '8 GB GDDR6',
    link: 'PCIe 4.0',
    refs: refs('rx57', 'rx57-spec', 'rx57-announce'),
  },
  {
    id: 'rdna-2',
    vendor,
    name: 'RDNA 2',
    date: '2020-10-28',
    previous: 'rdna',
    summary: 'RX 6000 系列将光线追踪与大容量缓存带入游戏图形路径。',
    change: '相较初代 RDNA 的 RX 5700 XT，6900 XT 的计算单元数量由 40 提升至 80。',
    units: 'CU 与光追加速器',
    isa: 'FP16 / FP32 向量',
    memory: '6900 XT 配 128 MB Infinity Cache。',
    link: '主机接口依具体板卡而定。',
    refs: refs('rx57', 'rx57-spec', 'rx6', 'rx69'),
  },
  {
    id: 'rdna-3',
    vendor,
    name: 'RDNA 3',
    date: '2022-11-03',
    previous: 'rdna-2',
    summary: '以 RX 7900 XTX 的产品发布为时间锚点，图形与 AI 加速器并存。',
    change: '与 6900 XT 相比，7900 XTX 另列矩阵吞吐与 AI 加速器数量。',
    units: '96 CU、192 个 AI 加速器',
    isa: 'gfx1100 · FP16 / INT8 / INT4 矩阵',
    memory: 'GDDR6，96 MB Infinity Cache。',
    link: '卡间拓扑由主机平台决定。',
    refs: refs('rx69', 'rx79', 'amd-specs', 'rx79-announce'),
  },
  {
    id: 'rdna-4',
    vendor,
    name: 'RDNA 4',
    date: '2025-05-20',
    previous: 'rdna-3',
    summary: '以 R9700 的公布日和工作站配置为参照，重点关注本地 AI 推理的矩阵计算和带宽约束。',
    change: '与 RDNA 3 相比，ROCm 矩阵表增加 E4M3 与 E5M2。',
    units: 'R9700 · 64 CU、128 个 AI 加速器',
    isa: 'gfx1201 · OCP FP8',
    memory: '32 GB GDDR6，64 MB Infinity Cache。',
    link: 'R9700 · PCIe 5.0 ×16',
    refs: refs('r9700', 'amd-prec', 'amd-specs', 'amd-hip', 'computex'),
  },
]
export const amdChanges: Change[] = [
  ...[...new Set([...Object.keys(modelPreviews), ...Object.keys(formal)])].map((id) => ({
    id,
    date: reviewed,
    before: '公布与上市时间已分列，型号预告和正式发布时间未分别标记',
    after: [
      modelPreviews[id] && '型号已有记录 ' + modelPreviews[id][0],
      formal[id] && '正式发布 ' + formal[id][0],
    ]
      .filter(Boolean)
      .join('，'),
    reason: '只在厂商明确发布产品时填写正式发布时间。预告的容量可能与上市版不同。',
    refs: refs(...(modelPreviews[id] ? [modelPreviews[id][1]] : []), ...(formal[id]?.slice(1) ?? [])),
  })),

  ...instData
    .filter(([, g]) => g <= 4)
    .map(([id, g]) => ({
      id,
      date: reviewed,
      before:
        g < 3
          ? '已列 INT4 向量点积，INT8 仅列矩阵计算'
          : id === 'mi300x' || id === 'mi325x'
            ? 'INT4 仅列 Quark 权重处理，INT8 仅列矩阵计算'
            : 'INT4 未列，INT8 仅列矩阵计算',
      after:
        '分列有符号 INT4、INT8 向量点积与 INT32 累加' + (id === 'mi100' ? '，补全每卡双向互联 276 GB/s' : ''),
      reason:
        '对应架构的 VOP2 指令表列出操作码 57、58。向量点积和矩阵运算分开记录。' +
        (id === 'mi100' ? '互联按脚注 4 排除 PCIe。' : ''),
      refs: refs(id, isa(g), 'amd-specs', ...(id === 'mi100' ? ['mi100-release'] : [])),
    })),
  {
    id: 'mi60',
    date: reviewed,
    before: '卡间带宽仅见于说明文字',
    after: '双向互联 200 GB/s，排除 PCIe',
    reason: '发布公告脚注 4 明确列出每卡双向卡间链路的计算过程。',
    refs: refs('vega'),
  },
  {
    id: 'mi430x',
    date: reviewed,
    before: '预计可用年份引用 CDNA 架构概览',
    after: '2027 年预计可用，以本型号产品页的供货时间问答为据',
    reason: '产品页明确给出预计年份，保留预告状态和工程预估标记。',
    refs: refs('mi430x'),
  },
  ...Object.entries(productAnnouncements).map(([id, press]) => ({
    id,
    date: reviewed,
    before: '产品页 Launch Date 只记入公布时间',
    after: '按对应配置的发布稿与产品规格页分别记录公布和上市',
    reason: '核对两份资料后确认日期相同。上市时间不代表具体客户的到货日期。',
    refs: refs(press, id),
  })),
  ...['mi60', 'mi440x', 'mi500'].map((id) => ({
    id,
    date: reviewed,
    before: '公布时间仅引用条目资料',
    after: '公布时间直接关联发布公告',
    reason: '按公告中点名的具体型号核对，区分正式发布、产品预告和路线图。',
    refs: refs(id === 'mi60' ? 'vega' : 'ces26'),
  })),
  {
    id: 'mi430x',
    date: reviewed,
    before: '未说明预告早于架构页时间的原因',
    after: '区分超算方案预告、架构参考型号发布时间及预计上市时间',
    reason: 'Discovery 项目公布与 MI455X 正式上市对应不同事件。',
    refs: refs('mi430-ann', 'mi455x', 'cdna'),
  },
  ...Object.entries(announcements).map(([id, [announced, press, launch, product]]) => ({
    id,
    date: reviewed,
    before: '按上市日期 ' + launch + ' 记录发布',
    after: '公布 ' + announced + '，上市 ' + launch,
    reason: '按厂商明确列出对应配置的发布资料记录公布时间，正式上市时间另据产品页或上市公告。',
    refs: refs(press, product),
  })),
  {
    id: 'mi350x',
    date: verified,
    before: '只在 MX 格式内描述 E8M0，未拆分浮点转换与计算',
    after: '列出缩放版 MFMA 的 E8M0 输入，以及 FP32 转 E2M1、E2M3、E3M2 的随机舍入指令',
    reason: 'CDNA 4 手册给出了缩放因子来源、打包指令和饱和规则。E8M0 仅限缩放用途。',
    refs: refs('cdna-isa4', 'amd-low-fp', 'amd-specs'),
  },
  {
    id: 'rx-7900-xtx',
    date: verified,
    before: 'BF16、FP64 与多种低精度编码待核实',
    after: '补入 BF16 波前矩阵乘加和 FP64 向量加法，按兼容表标明缺少原生加速的编码',
    reason: '区分指令、HIP 类型和软件能力。架构表明确否定的硬件路径才登记为不支持。',
    refs: refs('rdna-isa3', 'amd-low-fp', 'amd-prec', 'amd-specs'),
  },
  {
    id: 'rx-5700-xt',
    date: verified,
    before: '发布表只列 9.75 TFLOPS，未拆精度',
    after: '录入 FP32 向量 9.75、FP16 向量 19.51 TFLOP/s，补充带宽和板功耗',
    reason: '标准版规格页区分两项向量峰值及典型板功耗。',
    refs: refs('rx57', 'rx57-spec'),
  },
  {
    id: 'mi430x',
    date: verified,
    before: '工程预估仅见于说明文字',
    after: '按设计目标登记 FP64 与 MXFP4，补充四卡节点互联',
    reason: '产品页与技术文章相互印证，保留已公布状态，工程值不进入峰值对比。',
    refs: refs('mi430x', 'mi430-design'),
  },
  {
    id: 'mi355x',
    date: verified,
    before: 'ROCm 类型表显示 CDNA 4 可用 TF32',
    after: '支持层级记录为模拟',
    reason: 'CDNA 架构脚注明确由软件实现，不能从框架或类型支持直接推断原生指令。',
    refs: refs('amd-prec', 'cdna'),
  },
  {
    id: 'mi300x',
    date: verified,
    before: '产品页统称 E4M3 / E5M2',
    after: '细分为 E4M3FNUZ / E5M2FNUZ',
    reason: 'HIP 文档和 ROCm 类型表均对 gfx942 的具体编码作出限定。',
    refs: refs('mi300x', 'amd-prec', 'amd-hip'),
  },
]
