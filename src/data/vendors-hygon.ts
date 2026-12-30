import type { Device, Arch, Support, Change, Fact } from '../model'
import { src, refs, fact, cap, verified } from './vendors-shared'

import { earlySources, enrichEarly, z100l16 } from './hygonEarly'
import { instructionChanges, instructionSources, identifyBoard } from './hygonMmac'

import { fourthCards, fourthChanges, fourthSources } from './hygonFourth'
import { k100large, largeSources, largeHistory } from './hygonK100'
import { boardChanges, boardSources } from './hygonEvidence'
import {
  board240Changes,
  board240Sources,
  bw10Attribution,
  observedBoards,
  withBw10Evidence,
} from './hygonBoard240'

const vendor = '海光'
const family = '深算 DCU'
const org = '海光信息'
const sf = '光合开发者社区'
const dev = 'https://developer.sourcefind.cn/'
const release = dev + 'category/dynamics/detail?post_id='
const cookbook =
  'https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/'
const z100lRepo = 'https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/'
const audited = '2026-12-29'
const reviewedSource = (...params: Parameters<typeof src>) => ({ ...src(...params), checked: audited })
const timeSources = [
  src(
    'h-8100-launch',
    org,
    '首次公开发行股票并在科创板上市招股说明书（申报稿）',
    'https://static.sse.com.cn/stock/disclosure/announcement/c/202111/001043_20211108_ALLG.pdf#page=93',
    '2021-11-08',
    '第 93–94 页 · 海光 DCU',
    '海光 8100 系列于 2021 年 3 月发布。规格表列出典型功耗、计算类型、显存和接口。',
    '公司披露',
  ),
  src(
    'h-8100-sales',
    '立信会计师事务所',
    '海光信息首次公开发行股票并在科创板上市申请文件审核问询函之回复报告',
    'https://static.sse.com.cn/stock/disclosure/announcement/c/202201/001043_20220124_DHH5.pdf#page=150',
    '信会师报字 [2022] 第 ZG10002 号 · 2022-01-24 披露',
    'PDF 第 150 页 · 深算一号生产和销售进度',
    '2021 年上半年开始小批量生产，下半年首次实现销售。未披露具体月份。',
    '公司披露',
  ),
  src(
    'h-8100-comparison',
    org,
    '首次公开发行股票并在科创板上市招股说明书（注册稿）',
    'https://static.sse.com.cn/stock/disclosure/announcement/c/202206/001043_20220622_ATXX.pdf#page=131',
    '2022-06-22',
    '第 131–132 页 · 深算一号、A100 与 MI100 对比表',
    '招股书引述中国计量科学研究院 CLzn2020-01190 报告。海光列为 64 CU、32 GB HBM2 配置，未标明板卡型号。',
    '公司披露',
  ),
  src(
    'h-ihep-date',
    '中科院高能物理研究所',
    '第十四届全国粒子物理学术会议 · 高能物理领域计算资源和建设',
    'https://indico.ihep.ac.cn/event/21331/contributions/160960/',
    '2024-08-13',
    '齐法制报告及其演示稿附件',
    '对应报告第 30 页的 Z100 与 K100，报告日期仅标明当时已有资料',
    '会议日程',
  ),
  src(
    'h-bupt',
    '北京邮电大学超算平台用户论坛',
    '芯片用途',
    'https://scc.bupt.edu.cn/forum/d/563',
    '2024-11-17 修订',
    '平台测试回复，K100_AI，显存 64GB',
    '按回复修订日记录型号和容量，不能据此推断 JuZhou 实验集群的部署日期或其他硬件参数',
    '平台部署资料',
  ),
  src(
    'h-gznu',
    '贵州师范大学网络空间安全学院',
    '基于国产化算力的 DeepSeek 模型部署上线',
    'https://cyber.gznu.edu.cn/info/1161/2481.htm',
    '2025-03-05',
    '实验室自有 Z100L 上的 DeepSeek 部署',
    '2 月实施，3 月公开。未确认底层计算指令',
    '平台部署资料',
  ),
  src(
    'h-ihep-bw',
    '中国政府采购网',
    '中国科学院高能物理研究所数据中心计算设备及制冷系统采购项目中标公告',
    'https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm',
    '2026-02-04',
    'GPU 并行运算服务器 2，X7950H0',
    '中标公告列出 BW1000 64G OAM 八卡模组，单卡为 64 GB HBM2e，带宽要求为 1.8 TB/s。采购要求不代表实测结果或交付日期。',
    '采购公告',
  ),
  src(
    'h-rune',
    'RUNE',
    'DCU 驱动安装',
    'https://docs.poxiaoshi.cn/ecosystem/hygon/driver-runtime/',
    '2026-09-17 修订',
    '驱动版本对应关系与 VBIOS 推荐表',
    '按页面 dateModified 元数据记录 BW150 和 BW10，型号另与光合开发指南交叉核对',
    '软件文档',
  ),
  src(
    'h-bw96',
    'HYGON-AI',
    'Step-5-Preview on vLLM · BW1100 96G',
    'https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md',
    '2b1648c · 2026-11-20',
    '变更 #707 · Step-5-Preview Channel FP8 部署表',
    'IFB 单独列出 BW1100 96G，Prefill 和 Decode 另列 144GB，未证明硬件原生编码',
    '厂商部署资料',
  ),
  src(
    'h-bw144',
    'HYGON-AI',
    'Step-5-Preview on vLLM · BW1100 144GB',
    'https://github.com/HYGON-AI/inference-cookbook-das/blob/a09845340979473d0663be2306e842476dbcfe80/docs/model-deployment/vllm/step5.md',
    'a098453 · 2026-10-30',
    '变更 #597 · Step-5-Preview Channel FP8 部署表',
    'IFB、Prefill 和 Decode 三种单机八卡配置均明确标注 BW1100 144GB',
    '厂商部署资料',
  ),
  src(
    'h-bw-capacity',
    'HYGON-AI',
    'DeepSeek-V4 on SGLang · 硬件显存列',
    'https://github.com/HYGON-AI/inference-cookbook-das/blob/f8c6740a57c89bc6ef8b69cecfd1213a593b6539/docs/model-deployment/sglang/deepseek-v4.md',
    'f8c6740 · 2026-12-06（北京时间）',
    '变更 #759 · DeepSeek-V4-Flash Channel INT8 W8A8 部署表',
    'SGLang 0.5.18 的 BW100 和 BW1000 单独列出，均标注 64G。仅用于核对型号和显存',
    '厂商部署资料',
  ),
  src(
    'h-moark',
    '模力方舟',
    '海光 BW1000',
    'https://moark.com/docs/compute/clusters_gpu/hygon_gpu',
    '2026-12 核验',
    '产品概述与计算性能表',
    '平台列出 64 GB HBM2e、1.6 TB/s 和分精度算力。典型功耗为近似值，未披露功耗上限和算力测试口径。',
    '平台部署资料',
  ),
].map((source) => ({ ...source, checked: audited }))
export const hygonSources = [
  ...board240Sources,
  ...earlySources,
  ...fourthSources,
  ...boardSources,
  ...largeSources,
  ...instructionSources,
  reviewedSource(
    'h-dc2-interactive',
    '海光信息 · 每日经济新闻转引',
    '海光信息投资者互动平台回复',
    'https://www.nbd.com.cn/articles/2023-09-05/3006234.html',
    '2023-09-05',
    '公司回复 · 深算二号发布时间与商用进展',
    '公司确认第三季度已发布并实现商用，9 月 5 日是回复日期，未指明首发日。',
    '公司回复转引',
  ),
  reviewedSource(
    'h-dc2-sale',
    org,
    '投资者关系活动记录表 2023-02',
    'https://np-snotice.eastmoney.com/pdf/H22_AN202309201599460178_1.pdf#page=2',
    '2023-09-19 至 20 日',
    '第 2 页 · 第 4、5 问',
    '公司确认深算二号已经发布并实现商用。浮点与整数描述没有细分到矩阵指令。',
    '公司披露',
  ),
  reviewedSource(
    'h-dc3-sale',
    org,
    '投资者关系活动记录表 2025-07',
    'https://dataclouds.cninfo.com.cn/shgonggao/investor/2025/20251210/0d17c6e844b64a66ab07bf268afaa827.PDF#page=7',
    '2025-12-10',
    '第 7 页 · 第 24、25 问',
    '公司确认深算三号已投入市场，四号当时仍在研发。未给出首批供货日。',
    '公司披露',
  ),
  reviewedSource(
    'h-dc4-format',
    '天津日报 · 天津政务网',
    '深算四号发布报道',
    'https://www.tj.gov.cn/sy/tjxw/202612/t20261216_7688641.html',
    '2026-12-16',
    '正文第 2、3 段',
    '提及半精度、8 位和两种 4 位浮点及多种产品形态。未披露两种 4 位编码的名称。',
    '报道',
  ),
  reviewedSource(
    'h-bw-code',
    'HYGON-AI',
    'hcu-dcgm · 设备类型表',
    'https://github.com/HYGON-AI/hcu-dcgm/blob/b223b72ee0c0079ad1b93a637fc96e00636f7a65/pkg/dcgm/structs.go#L751-L780',
    'b223b72 · 2026-08-21',
    'type2name',
    'BW10、BW100、BW150 已见于该版本。日期按型号记录，未注明具体显存。',
    '厂商开源代码',
  ),
  reviewedSource(
    'h-bw144-may',
    'HYGON-AI',
    'MiniMax-M2.5 on SGLang',
    'https://github.com/HYGON-AI/inference-cookbook-das/blob/f935b1d71d6a599884a54e07a2b3643ea2be934d/docs/model-deployment/sglang/minimax-m2.5.md#L13',
    'f935b1d · 2026-05-09（北京时间）',
    '部署表',
    '该版已列出 BW1100 144 GB 的八卡配置，时间不外推到 96 GB。',
    '厂商部署资料',
  ),
  reviewedSource(
    'h-bw-build',
    'lutianshu824',
    'KTransformers DCU · README',
    'https://github.com/lutianshu824/ktransformers-dcu/blob/238f012d06bb0e28d56b519c1a4f3a7d37e5ad1c/README.md#L30-L34',
    '238f012',
    'Compatibility、Build from source',
    '作者以 BW100、BW150 为 gfx936 示例。只作为软件适配线索。',
    '社区技术资料',
  ),
  reviewedSource(
    'h-szbl',
    '深圳湾实验室',
    '计算设备采购变更材料',
    'https://szbl.ac.cn/info/1047/10767.htm',
    '2026-11-30',
    '拟变更清单 · 序号 6',
    '列有 BW150 与 BW100 的 64 GB 配置要求。未确认实际交付，采购指标不作为实测规格。',
    '采购公告',
  ),
  ...timeSources,
  src(
    'hytlass',
    sf,
    'HYTLASS 0.1.0 发布 · 首款 HG DCU 开源算子模板库问世',
    release + '3a601e58-d59b-11f0-ae81-0242ac150003',
    '0.1.0 · 2025-12-10',
    '功能特性 1–3',
    'BW（GFX936）及更早目标的库原语、调度与融合示例，未拆分为各板卡能力',
  ),
  reviewedSource(
    'z100l-exp',
    'sibadaaa',
    'z100-vLLM · 四张 Z100L 推理实验',
    z100lRepo + 'README.md',
    '93c65b1 · 2026-12-11',
    '硬件与软件环境、当前性能、W8A16 与 S99 / S100a 配置',
    '作者记录的 DTK 26.04 实验路径，不作为官方硬件规格或本站实测',
    '社区实验记录',
  ),
  reviewedSource(
    'z100l-kernel',
    'sibadaaa',
    'z100-vLLM · gfx906 FP8 模拟内核',
    z100lRepo + 'csrc/rocm/fp8_emu_gemm.cu',
    '93c65b1',
    'Emulation strategy / Layout contract / VLLM_GEMV_W_ALU',
    '查表展开与点积累加的数据类型，另区分只适用 E4M3FN 的 ALU 分支',
    '开源实现',
  ),
  reviewedSource(
    'z100l-tests',
    'sibadaaa',
    'z100-vLLM · gfx906 FP8 模拟测试代码',
    z100lRepo + 'tests/kernels/quantization/test_gfx906_fp8_emu.py',
    '93c65b1',
    'test_lut_is_lossless_for_every_code / test_gemv_matches_fp32_reference',
    'E4M3FN 与 E5M2 查表测试定义，以及 E4M3FN 的矩阵向量乘对照用例。未在本站复跑',
    '开源测试代码',
  ),
  reviewedSource(
    'bw150-exp',
    'gugugu-b',
    '海光 DCU 模型优化记录 · Qwen3-TTS',
    'https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md',
    '254fb19 · 2026-10-19',
    'BW150 · Qwen3-TTS 的算子与流式流水线',
    '单卡 vLLM-Omni 的 Code2Wav 实验，版本未详。无厂商级指令证据',
    '社区实验记录',
  ),
  reviewedSource(
    'hygon-tile',
    'Tile AI',
    'TileLang Hygon · Tested Devices',
    'https://github.com/tile-ai/tilelang-hygon/blob/5ad9e91683e6b016b527c2d8b304d05dde88b216/README.md',
    '5ad9e91 · 2026-12-28',
    'Tested Devices / Build from Source',
    '项目列出的 DCU 受测型号与 hcu 目标，未细分各卡的算子精度',
    '开源项目文档',
  ),
  {
    ...src(
      'ipo',
      org,
      '首次公开发行股票并在科创板上市招股说明书',
      'https://static.cninfo.com.cn/finalpage/2022-08-09/1214251824.PDF',
      '2022-08-09',
      '第 107–108 页主要规格、第 111 和 322 页 DCU 代际、第 140–141 页深算一号对比配置、第 149 页规模化出货',
      '深算一号和二号分别是前两代 DCU。8100 系列规格、对比配置和销售记录均未指明 Z100 板卡的首发日期。',
      '公司披露',
    ),
    checked: audited,
  },
  reviewedSource(
    'dc2',
    org,
    '关于海光信息技术股份有限公司首次公开发行股票并在科创板上市的上市委会议意见落实函之回复报告',
    'https://static.sse.com.cn/stock/disclosure/announcement/c/202203/001043_20220331_EZ3U.pdf',
    '2022-03-31',
    '第 20 页 · 海光 DCU 迭代研发情况说明',
    '相对一号的设计目标，不是出货配置',
    '公司披露',
  ),
  src(
    'dc2launch',
    '海光信息 · 证券时报转引',
    '深算二号已实现在大数据、人工智能等领域商用',
    'https://www.stcn.com/article/detail/1008578.html',
    '2023-10-19',
    '公司互动平台回复',
    '二号于三季度发布，全精度浮点与常见整数能力的概述',
    '公司回复转引',
  ),
  reviewedSource(
    'dc3',
    '中科曙光',
    '投资者关系活动记录表 2025-009',
    'https://dataclouds.cninfo.com.cn/shgonggao/investor/2025/20251216/f796a43c04ae4ff5a32c3ca43bee6415.PDF',
    '2025-12-15',
    '第 1、4 页 · 海光管理层参与的联合交流',
    '深算三号已投入市场，四号在研发',
    '公司披露',
  ),
  reviewedSource(
    'dc4',
    org,
    '关于自愿披露公司发布新产品的公告',
    'https://static.cninfo.com.cn/finalpage/2026-12-15/1225725460.PDF',
    '2026-12-15',
    '一、（二）深算四号产品情况、（三）当前进展',
    'DCU-4G 芯粒方案、HSL 与工程样片阶段',
    '公司披露',
  ),
  src(
    'dc4check',
    '智源社区',
    '海光发布第四代 AI 加速器深算四号 DCU-4G',
    'https://hub.baai.ac.cn/view/60708',
    '2026-12 报道',
    '算力与路线图段落',
    '媒体规格与分版本路线图存在歧义，仅作待核验线索',
    '二手报道',
  ),
  reviewedSource(
    'dcu-line',
    org,
    '海光信息 2026 年半年度报告',
    'https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-08-14/688041_20260814_PPJC.pdf#page=15',
    '2026-08-14',
    '第 15 页 · （2）海光 DCU',
    '海光以代际划分 DCU，每代再细分为 8000 系列的不同型号及模组。该页没有逐张列出加速卡的代际。',
    '公司披露',
  ),
  src(
    'ihep',
    '中科院高能物理研究所 · 齐法制',
    '高能物理领域计算环境',
    'https://indico.ihep.ac.cn/event/21331/contributions/160960/attachments/80676/101203/%E9%BD%90%E6%B3%95%E5%88%B6_%E9%AB%98%E8%83%BD%E7%89%A9%E7%90%86%E9%A2%86%E5%9F%9F%E8%AE%A1%E7%AE%97%E7%8E%AF%E5%A2%83.pdf',
    '2024 会议材料',
    '第 30 页 DCU Roadmap',
    'Z100 / K100 的历史代际与 FP16 线索，仅作交叉参考；不使用对后续产品的预测',
    '研究机构报告',
  ),
  reviewedSource(
    'dcu-products',
    sf,
    '算力层与产品介绍',
    dev,
    '2026-12 页面',
    '算力层 · 加速卡、DCU 加速卡产品矩阵',
    '列出 Z100、Z100L、K100、K100-AI、BW100、BW150、BW1000、BW1100、BW10。另介绍 K100-AI 的计算格式和 BW1000 的交换互联。',
    '开发者资料',
  ),
  reviewedSource(
    'dcu-guide',
    sf,
    '开发指南 · 产品信息与驱动推荐',
    dev + 'developer-channel',
    '2026-12 页面',
    '支持 DCU 产品信息、驱动 / 固件版本推荐',
    '按部署环境分别列出 BW 系列、K100-AI、Z100L 与 K100。驱动适配分组不能证明卡型同代。',
    '开发者资料',
  ),
  src(
    'dtk',
    sf,
    'DTK 26.04 更新发布',
    release + '7d3e64c0-2cd2-11f1-854e-0242ac150003',
    '2026-03-31',
    '产品范围及更新内容 1–3',
    'BW1100 相关 BLAS / MIOpen 优化。Z、K 的工具链适配不保证相同算子。',
    '版本说明',
  ),
  reviewedSource(
    'das',
    sf,
    'DAS 1.8 正式发布',
    release + '8f764df5-2cb6-11f1-854e-0242ac150003',
    '2026-03-31',
    '产品范围、推理训练框架与算子',
    'BW1100 为深算三号升级产品，FP8 和量化软件路径',
    '版本说明',
  ),
  src(
    'bw1000',
    '南京麒麟科技创新园管委会',
    '信息高铁智算算力网 AI 开发平台上线深算三号 BW1000',
    'https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html',
    '2025-12-19',
    'BW1000 技术概述及平台部署',
    '第三代具体产品的可用精度清单与集群上线情况',
    '平台部署资料',
  ),
  reviewedSource(
    'h-qwen',
    'HYGON-AI',
    'Qwen3 on vLLM',
    cookbook + 'qwen3.md',
    '543cf0b · 2026-12-29',
    'Qwen3-0.6B 与 Qwen3-Next-80B-A3B-Instruct 部署表',
    'K100_AI、BW100、BW1000 64G 与 BW1100 96G / 144G 条目，部署容量不代表全系列',
    '厂商部署资料',
  ),
  reviewedSource(
    'h-dsv4',
    'HYGON-AI',
    'DeepSeek-V4 on vLLM',
    cookbook + 'deepseek-v4.md',
    '543cf0b · 2026-12-29',
    'DeepSeek-V4-Flash 部署表',
    'FP8 W8A8、INT8 W8A8 与 0731 版 INT4 W4A8 的部署组合',
    '厂商部署资料',
  ),
  reviewedSource(
    'h-r1',
    'HYGON-AI',
    'DeepSeek-R1 on vLLM',
    cookbook + 'deepseek-r1.md',
    '543cf0b · 2026-12-29',
    'DeepSeek-R1-W4A8-V2_6 · K100_AI 64G 8x TP8EP8 mlx',
    '八卡 INT4 W4A8 推理命令和模型精度配置',
    '厂商部署资料',
  ),
  reviewedSource(
    'h-vl',
    'HYGON-AI',
    'Qwen2.5-VL on vLLM',
    cookbook + 'qwen2.5-vl.md',
    '543cf0b · 2026-12-29',
    '32B-Instruct BF16',
    'BW1100、BW1000 和 K100_AI 的推荐设备数',
    '厂商部署资料',
  ),
  reviewedSource(
    'juzhou',
    'JuZhou Team',
    'JuZhou 1.0 Technical Report',
    'https://arxiv.org/html/2606.28421v1',
    'arXiv:2606.28421v1',
    '表 2、§4、古诗文生图适配实验',
    '正文限定为 Hygon DCU K100 AI，适配实验采用 BF16 混合精度。规格与训练设置仅归属该实验环境',
    '原始论文',
  ),
  src(
    'paddlex',
    'PaddlePaddle',
    'HYGON DCU PaddlePaddle Installation Guide',
    'https://paddlepaddle.github.io/PaddleX/3.7/en/other_devices_support/paddlepaddle_install_DCU.html',
    'PaddleX 3.7',
    'Environment Preparation',
    'Z100 在官方镜像上的 PaddleX 软件支持',
    '框架文档',
  ),
]

const dtk = fact(
  'DTK 26.04',
  '发布说明覆盖 Z100、K100、K100_AI 与 BW 系列，提供 DCC、运行时、通信与数学库。具体算子需再查芯片适配表。',
  'dtk',
)
const das = fact(
  'DAS 1.8',
  '发布说明重点适配 BW1100，列出推理 FP8 KV Cache 量化和训练框架 FP8 / INT8 支持。未逐型号列出训练配方、编码或收敛实测。第三代 DCU 有 Triton、TVM、TileLang 等编译支持。算子库提供 W4A8、W4A16、W8A8 和按通道或分块缩放的路径，未据此推断原生 FP4。',
  'das',
)
const declared = (formats: string[], name: string, source: string, ...additional: string[]): Support[] =>
  formats.map((format) =>
    cap(
      format,
      'conditional',
      name + ' 明确列入计算精度。该资料未列出矩阵指令、累加与输出类型。指令依据按编译目标另列。',
      [source, ...additional],
      { operation: '产品计算规格' },
    ),
  )
const bwList = ['fp64', 'fp32', 'fp16', 'tf32', 'bf16', 'int8']
const fp8Unknown = (): Support =>
  cap(
    'e4m3fn',
    'unknown',
    '同代型号的 FP8 矩阵能力不同。请分别查阅 BW1000 和 BW1100 的编译目标与指令记录。',
    ['h-xla', 'h-f8-test'],
  )
const deployment = (name: string, memory: number): Support => {
  const v = name === 'BW1100' && memory === 144 ? '0.21' : '0.28.1'
  return cap(
    'bf16',
    'conditional',
    name + ' ' + memory + 'G 在 HYGON-AI 的 Qwen3-0.6B 配方中采用 BF16，单卡 TP1。该结论限于软件推理。',
    ['h-qwen'],
    { operation: '模型推理', software: 'vLLM ' + v, input: 'BF16' },
  )
}
// Match dated records to the specific board and capacity; family-level dates remain separate.
const previousHistory: Record<string, [string, string, ...string[]]> = {
  z100: ['2024-08', 'ihep', 'h-ihep-date'],
  k100: ['2024-08', 'ihep', 'h-ihep-date'],
  'k100-ai': ['2024-11', 'h-bupt'],
  z100l: ['2025-03', 'h-gznu'],
  bw1000: ['2026-02', 'h-ihep-bw'],
  bw150: ['2026-09', 'h-rune', 'dcu-guide'],
  bw10: ['2026-09', 'h-rune', 'dcu-guide'],
  'bw1100-96': ['2026-11', 'h-bw96'],
  bw1100: ['2026-10', 'h-bw144'],
  bw100: ['2026-12', 'h-bw-capacity', 'h-qwen'],
}
const history: typeof previousHistory = {
  ...previousHistory,
  z100: ['2021-10', 'h-z100-paddle'],
  k100: ['2024-06', 'h-k100-buaa'],
  z100l: ['2024-06', 'h-zl-dtk'],
  bw1100: ['2026-05', 'h-bw144-may'],
  bw10: ['2026-08', 'h-bw-code'],
  bw100: ['2026-08', 'h-bw-code'],
  bw150: ['2026-08', 'h-bw-code'],
}
// Date the record at the specificity of the source. A model listing cannot date a configuration.
type Trace = [when: string, source: string]
const history220: Record<string, { model?: Trace; configuration?: Trace }> = {
  z100: { model: ['2021-10-11', 'h-z100-paddle'], configuration: ['2023-09-01', 'h-z100-cugb'] },
  z100l: { model: ['2024-05', 'h-zl-shaanxi'] },
  k100: { model: ['2024-06-06', 'h-k100-buaa'], configuration: ['2025-04-09', 'h-k100-hosfem-v1'] },
  'k100-ai': { configuration: ['2024-11-17', 'h-bupt'] },
  bw1000: { model: ['2025-12-19', 'bw1000'], configuration: ['2026-02-04', 'h-ihep-bw'] },
  bw1100: { model: ['2026-03-31', 'das'], configuration: ['2026-05-09', 'h-bw144-may'] },
  'bw1100-96': { model: ['2026-03-31', 'das'], configuration: ['2026-11-20', 'h-bw96'] },
  bw100: { model: ['2026-08-21', 'h-bw-code'], configuration: ['2026-12-06', 'h-bw-capacity'] },
  bw150: { model: ['2026-08-21', 'h-bw-code'] },
  bw10: { model: ['2026-08-21', 'h-bw-code'] },
}
const boardHistory: typeof history220 = {
  ...history220,
  'k100-ai': { ...history220['k100-ai'], model: ['2024-08-23', 'h-kai-paddle'] },
  z100l: { configuration: ['2023-06-07', 'h-zl-glm'] },
  bw1000: { ...history220.bw1000, model: ['2025-12-09', 'h-bw-note'] },
  bw100: { model: ['2025-06-30', 'h-peer'], configuration: ['2026-09-13', 'h-bw-fly'] },
  bw150: { model: ['2025-12-12', 'h-bw150-purchase'], configuration: ['2026-09-23', 'h-bw150-campus'] },
  bw10: { model: ['2026-03-20', 'h-bw-servers'] },
}

// A product page names a card. A separate reference must connect it to a generation.
const boardLineage: Record<string, Fact> = {
  z100: fact(
    '代际依据',
    '中科院高能所的路线图将 Z100 列在深算一号下。8100 系列规格只作代际参考。',
    'ihep',
    'ipo',
  ),
  z100l: fact(
    '代际依据',
    '工作站展示和集群部署者都将 Z100L 归为深算一号。此为第三方归属，32 GB 配置另有资料。',
    'h-zl-host',
    'h-zl-nodes',
  ),
  k100: fact('代际依据', '中科院高能所的路线图将 K100 列在深算二号下。图中未标明 K100-AI 的代际。', 'ihep'),
  'k100-ai': fact(
    '代际依据',
    '张江 AI 创新小镇的 AWE 展品说明明确将中科海光工作站搭载的 K100-AI 列为深算二号。',
    'h-kai-awe',
  ),
  bw1000: fact(
    '代际依据',
    '南京麒麟科技创新园将上线型号写作深算三号 BW1000。平台上线时间与板卡发布日分开记录。',
    'bw1000',
  ),
  bw1100: fact(
    '代际依据',
    '光合的 DAS 1.8 发布说明明确将 BW1100 列为深算三号升级产品。不同容量的部署记录分别核对。',
    'das',
  ),
  bw100: fact(
    '代际依据',
    'Flybot 一体机方案与集成商资料均将 BW100 列为深算三号。',
    'h-bw-fly',
    'h-bw100-via',
  ),
  bw150: fact(
    '代际依据',
    '集成商资料将 BW150 明确列为深算三号，厂商开发指南单独列出该型号。代际归属来自集成商。',
    'h-bw150-via',
    'dcu-guide',
  ),
  bw10: bw10Attribution,
}

const core = { vendor, family, updated: audited } as const
const dcu1: Device = {
  ...core,
  generationOverview: true,
  id: 'dcu-1',
  evidence: {
    arch: refs('ipo', 'h-8100-launch'),
    status: refs('h-8100-sales', 'ipo'),
    date: refs('h-8100-launch'),
    released: refs('h-8100-launch'),
    supply: refs('ipo', 'h-8100-sales'),
    memory: refs('ipo', 'h-8100-launch'),
    memoryType: refs('ipo', 'h-8100-launch'),
    bandwidth: refs('ipo', 'h-8100-launch'),
    bus: refs('ipo'),
    link: refs('ipo'),
  },
  arch: 'dcu-gen1',
  name: '深算一号',
  variant: '8100 · 系列上限',
  aliases: ['海光 8100', 'DCU 8100', 'Hygon 8100', '深算 1 号'],
  role: '通用并行计算',
  uses: ['训练', '推理', '科学计算'],
  status: '已上市',
  date: '2021-03',
  released: '2021-03',
  supply: '2021',
  summary:
    '海光早期在售的 GPGPU 协处理器。招股书按 8100 系列披露硬件能力和上限，并在分代统计中归入深算一号。它与海光一号 CPU 分属不同产品线。',
  memory: 32,
  memoryType: 'HBM2',
  bandwidth: 1000,
  bus: 'PCIe 4.0 ×16',
  link: 'DCU 高速互联',
  specs: [
    fact('典型功耗', '系列范围 260–350 W。未把区间端点当作单卡 TDP。'),
    fact(
      '64 CU 对比配置',
      '招股书对比表列出 7 nm FinFET 工艺和 350 W TDP，未标明具体板卡型号。',
      'h-8100-comparison',
      'ipo',
    ),
    fact(
      '发布与供货',
      '2018 年 10 月启动设计，2021 年 3 月发布，2021 年下半年首次实现销售。',
      'h-8100-launch',
      'h-8100-sales',
      'ipo',
    ),
  ],
  compute: [
    fact('计算单元', '60–64 个，最多 4096 个计算核心。各型号启用规模不同。'),
    fact(
      '64 CU 内核频率',
      '对比配置的 FP64 频率最高为 1.5 GHz，FP32 最高为 1.7 GHz。',
      'h-8100-comparison',
      'ipo',
    ),
    fact('精度证据', '计算项点名 FP64、FP32、FP16、INT8、INT4。未披露每种类型的矩阵、向量分工。'),
  ],
  storage: [
    fact(
      '内存通道',
      '系列规格表列出 4 个 HBM2 通道，带宽最高 1 TB/s，容量最大 32 GB。',
      'ipo',
      'h-8100-launch',
    ),
    fact(
      '64 CU 显存',
      '对比表单列 32 GB HBM2、4096 bit、2.0 GHz 和 1024 GB/s。系列规格按 1 TB/s 计。',
      'h-8100-comparison',
      'ipo',
    ),
  ],
  network: [
    fact('64 CU 互联', '对比表列出两条 xGMI 链路，最高 184 GB/s，未注明方向。', 'h-8100-comparison', 'ipo'),
  ],
  software: [fact('软件环境', '招股书将该代产品归入类 CUDA 环境，不表示可以直接执行 NVIDIA 二进制。', 'ipo')],
  peaks: [],
  support: declared(
    ['fp64', 'fp32', 'fp16', 'int8', 'int4'],
    '海光 8100 招股书规格表',
    'ipo',
    'h-8100-launch',
  ),
  refs: refs('ipo', 'h-8100-launch', 'h-8100-sales', 'h-8100-comparison'),
}
const dcu2: Device = {
  ...core,
  generationOverview: true,
  id: 'dcu-2',
  evidence: {
    arch: refs('ipo', 'dc2'),
    status: refs('h-dc2-sale'),
    date: refs('h-dc2-interactive', 'h-dc2-sale', 'dc2launch'),
    released: refs('h-dc2-interactive', 'h-dc2-sale', 'dc2launch'),
  },
  arch: 'dcu-gen2',
  name: '深算二号',
  variant: '代际记录',
  aliases: ['深算 2 号', '第二代 DCU', 'Hygon DCU 2'],
  role: '通用并行计算',
  uses: ['科学计算'],
  status: '已上市',
  date: '2023-Q3',
  released: '2023-Q3',
  summary:
    '2023 年第三季度发布。海光在 9 月的交流记录中确认已用于大数据和人工智能。具体编码、指令和累加类型按板卡分别核对。',
  compute: [
    fact(
      '精度边界',
      '研究机构历史材料对 K100 给出了 FP16 路线图。K100-AI 另外列出 TF32、BF16 等能力，不能反推全部二代产品。',
      'ihep',
      'dcu-products',
    ),
  ],
  specs: [
    fact(
      '发布与商用',
      '公司在 2023 年 9 月 5 日答复时已确认第三季度发布并商用。具体首发日未披露。',
      'h-dc2-interactive',
      'h-dc2-sale',
      'dc2launch',
    ),
  ],
  software: [fact('软件环境', 'DCU 使用 DTK 工具链，精确适配须核对实际板卡型号。', 'dcu-line')],
  peaks: [],
  support: [
    cap(
      'fp16',
      'conditional',
      '中科院高能所历史路线图按 FP16 对照第二代 K100。此证据只覆盖图中配置，矩阵指令细节未确认。',
      ['ihep', 'dc2launch'],
      { operation: 'K100 · FP16 路线图' },
    ),
  ],
  refs: refs('dc2launch', 'h-dc2-interactive', 'h-dc2-sale', 'dc2', 'ihep'),
}
const dcu3: Device = {
  ...core,
  generationOverview: true,
  id: 'dcu-3',
  evidence: {
    arch: refs('h-dc3-sale', 'das', 'bw1000'),
    status: refs('h-dc3-sale', 'dc3'),
    documentedBy: refs('h-dc3-sale'),
  },
  arch: 'dcu-gen3',
  name: '深算三号',
  variant: '代际记录',
  aliases: ['深算 3 号', '第三代 DCU', 'Hygon DCU 3'],
  role: '训练与推理',
  uses: ['训练', '推理', '科学计算'],
  status: '已上市',
  documentedBy: '2025-12-10',
  summary:
    '截至 2025 年 12 月 10 日，海光已确认本代产品投入市场，未披露首次发布或供货日期。BW1000 有集群上线和分精度记录，BW1100 是官方 DAS 发布说明中的升级产品。',
  compute: [
    fact(
      'FP8 证据',
      'BW1000 对应的 gfx936 可以软件解码 E4M3FN。BW1100 对应的 gfx938 另有 E4M3FN 和 E5M2 矩阵乘加。两者不能合并为全系列原生支持。',
      'h-xla',
      'h-upconvert',
      'h-f8-test',
      'h-f8',
    ),
  ],
  software: [das, dtk],
  peaks: [],
  support: [...declared(bwList, '深算三号 BW1000 上线资料', 'bw1000'), fp8Unknown()],
  refs: refs('h-dc3-sale', 'dc3', 'bw1000', 'das'),
}
const dcu4: Device = {
  ...core,
  updated: '2026-12-30',
  generationOverview: true,
  id: 'dcu-4',
  evidence: {
    arch: refs('dc4'),
    status: refs('dc4', 'h-dc4-sse'),
    date: refs('dc4'),
    released: refs('dc4', 'h-dc4-format', 'h-dc4-sse'),
    link: refs('dc4'),
  },
  name: '深算四号',
  variant: 'DCU-4G · 工程样片',
  arch: 'dcu-gen4',
  aliases: ['DCU-4G', '深算 4 号', '第四代 DCU'],
  role: '大模型训练与高通量推理',
  uses: ['训练', '推理'],
  status: '已发布',
  date: '2026-12-15',
  released: '2026-12-15',
  summary:
    '多芯粒 DCU，面向大模型训练、推理和智能体协作。海光在 2026 年 12 月 24 日确认产品处于客户验证与量产准备阶段，未披露批量供货日期。',
  compute: [
    fact(
      '浮点类型',
      '发布会明确列出 S4000 的 FP16、FP8、FP6、MXFP4 与 NVFP4。具体指令和其余版本的格式需另核。',
      'h-s4000-spec',
      'h-dc4-format',
      'h-dc4-sse',
      'dc4',
    ),
  ],
  link: 'HSL',
  network: [
    fact('Hygon System Link', '支持与海光 CPU 一致性互联。配合第二代 Scale-up 互连芯片可设计超节点。'),
  ],
  software: [fact('生态适配', '公告称处于送样适配阶段。尚不能将 BW1100 的软件镜像直接列为受支持。', 'dc4')],
  notes: [
    fact(
      '型号范围',
      '288 GB 和 7.2 TB/s 为 S4000 的设计指标。S1000、S2000 按各自公布的规格列示。',
      'h-dc4-models',
      'h-s4000-spec',
      'dc4check',
      'dc4',
    ),
  ],
  peaks: [],
  support: ['mxfp4', 'nvfp4'].map((format) =>
    cap(format, 'unknown', 'S4000 设计表明确列出该格式，尚不能确认全系列都有相同能力。请查具体型号。', [
      'h-s4000-spec',
      'dc4',
      'h-dc4-format',
      'dc4check',
    ]),
  ),
  refs: refs('dc4', 'h-dc4-sse'),
}

const kAi: Device = {
  ...core,
  id: 'k100-ai',
  arch: 'dcu-gen2',
  name: 'DCU K100-AI',
  variant: '64 GB · JuZhou 配置',
  aliases: ['Hygon K100 AI', 'K100_AI', 'K100AI', '海光 K100 AI'],
  role: '人工智能融合加速',
  uses: ['训练', '推理'],
  status: '已部署',
  summary:
    '光合社区将 K100-AI 与 K100 分列。JuZhou 论文表 2 简写 K100，第 4 节明确说明实际使用 K100 AI，故按后者归档实验配置。',
  memory: 64,
  memoryType: 'HBM3',
  bandwidth: 896,
  bus: 'PCIe 5.0 ×16',
  compute: [
    fact(
      '论文硬件表',
      '表 2 列 FP16 / BF16 196 TFLOPS，未说明矩阵、稀疏及累加口径，暂不纳入峰值图。',
      'juzhou',
    ),
  ],
  specs: [
    fact('规格适用性', 'HBM 代际、PCIe 与带宽采用论文作者的实验设备记录，未见厂商逐项复核。', 'juzhou'),
  ],
  network: [fact('跨机网络', '论文中 56 台服务器通过 InfiniBand RDMA 联网，属于部署环境。', 'juzhou')],
  software: [
    dtk,
    fact(
      'PyTorch',
      'JuZhou 使用 ROCm 兼容环境，基于厂商容器适配算子和反向传播。不可据此认定任意 ROCm 包可用。',
      'juzhou',
    ),
  ],
  research: [
    fact('JuZhou 1.0', '文生图模型的主训练阶段使用 56 节点 × 4 卡。模型评测另在 V100 上完成。', 'juzhou'),
    fact('Qwen2.5-VL-32B', 'HYGON-AI 为 vLLM 0.21 的 BF16 路径列出 4 卡配置。', 'h-vl'),
  ],
  peaks: [],
  support: [
    ...declared(['fp32', 'tf32', 'fp16', 'int8'], '光合社区 K100-AI 介绍', 'dcu-products'),
    deployment('K100_AI', 64),
    cap(
      'int4',
      'conditional',
      'DeepSeek-R1-W4A8-V2_6 的量化层采用 INT4 权重。启动命令另设 --dtype bfloat16，不能将模型中所有层都算作 INT4 运算。',
      ['h-r1'],
      { operation: '模型推理', input: 'INT4 权重，8 位激活', software: 'vLLM 0.28.1 · 8 卡 TP8EP8 · mlx' },
    ),
  ],
  refs: refs('juzhou', 'dcu-products', 'h-qwen'),
  evidence: {
    status: refs('juzhou', 'h-kai-nuaa'),
    memory: refs('juzhou', 'h-qwen'),
    memoryType: refs('juzhou'),
    bus: refs('juzhou'),
    bandwidth: refs('juzhou'),
  },
}
const bw = (name: string, memory: number): Device => {
  const first = name === 'BW1000',
    upgrade = name === 'BW1100',
    small = name === 'BW100'
  const tp8Inference = memory !== 144
  const id = name.toLowerCase() + (memory === 96 ? '-96' : '')
  const info = first
    ? '深算三号已有公开集群部署的型号。模力方舟列出 1.6 TB/s，高能所采购的 OAM 模组要求 1.8 TB/s。'
    : upgrade
      ? '深算三号升级产品。DAS 1.8 和 DTK 26.04 均单独说明了适配范围。'
      : '光合社区收录的 BW 系列型号，需与多一个零的 BW1000 区分。'
  const int8 = cap(
    'int8',
    'conditional',
    tp8Inference
      ? 'DeepSeek-V4-Flash Channel INT8 W8A8 使用 8 卡，TP8EP8 配置。仅确认软件路径。'
      : 'DeepSeek-V4-Flash-0731 Channel INT8 W8A8 使用 8 卡，DP8EP8 配置。仅确认软件路径。',
    ['h-dsv4'],
    { operation: '模型推理', software: 'vLLM 0.28.1 · 8 卡 ' + (tp8Inference ? 'TP8EP8' : 'DP8EP8') },
  )
  const int4 = cap(
    'int4',
    'conditional',
    'DeepSeek-V4-Flash-0731 采用 W4A8，注意力层另用 INT8 W8A8。该八卡部署只确认模型量化配方，未披露 INT4 矩阵指令或累加类型。',
    ['h-dsv4'],
    {
      operation: '模型推理',
      software: 'vLLM 0.28.1 · 8 卡 ' + (upgrade ? 'DP8EP8' : 'TP8EP8') + ' · mlx',
      input: 'INT4 权重，8 位激活',
      scale: '按通道量化',
    },
  )
  const numeric = upgrade
    ? ['fp16', 'fp32', 'tf32', 'int8'].map((format) =>
        cap(
          format,
          'conditional',
          'DTK 26.04 列出 BW1100 的 MIOpen 卷积优化，覆盖前向、反向和权重梯度。整库优化不能证明特定矩阵指令。',
          ['dtk'],
          { software: 'DTK 26.04 · MIOpen', operation: '卷积' },
        ),
      )
    : []
  return {
    ...core,
    name: 'DCU ' + name,
    id,
    variant: memory + ' GB · 部署配置',
    arch: 'dcu-gen3',
    aliases: ['Hygon ' + name, '海光 ' + name, '深算三号 ' + name],
    role: 'AI 加速',
    uses: small ? ['推理'] : ['训练', '推理'],
    status: small || memory === 96 ? '有公开记录' : '已部署',
    summary: info + ' 容量来自 HYGON-AI 的公开部署表，代表一组可核对的配置，未假定同名卡具有唯一容量。',
    memory,
    link: first ? 'Switch 卡间互联' : undefined,
    ...(small ? { memoryType: 'HBM' } : {}),
    ...(first
      ? {
          memoryType: 'HBM2e',
          storage: [
            fact(
              '采购要求',
              '中科院高能所的中标公告列出八卡风冷 OAM 模组，单卡 64 GB HBM2e，显存带宽要求为 1.8 TB/s。',
              'h-ihep-bw',
            ),
            fact(
              '平台配置',
              '模力方舟列出 64 GB HBM2e 和 1.6 TB/s 显存带宽，适用于该平台的机型。',
              'h-moark',
            ),
          ],
          specs: [
            fact(
              '八卡互联',
              '采购要求写明任意两卡间互联带宽 440 GB/s，未注明方向。该数字不计入双向带宽。',
              'h-ihep-bw',
            ),
            fact(
              '平台计算规格',
              '模力方舟列出 FP16 480、FP32 60、FP64 30 TFLOPS。未区分稠密和稀疏口径，未计入峰值排名。',
              'h-moark',
            ),
            fact('典型功耗', '模力方舟给出约 300 W。未确认板卡功耗上限，故不用于功耗排名。', 'h-moark'),
          ],
        }
      : {}),
    software: [dtk, ...(small ? [] : [das, ...(upgrade ? [] : [tilelang])])],
    compute: upgrade
      ? [
          fact(
            'FP8 边界',
            'gfx938 支持 E4M3FN、E5M2 输入和 FP32 累加。vLLM 的 FP8 W8A8 配方只确认部署方式，具体指令依据 HYTLASS 核对。',
            'dtk',
            'h-f8',
            'h-traits',
            'h-f8-test',
            'h-dsv4',
          ),
        ]
      : small
        ? [
            fact(
              '实机目标',
              '两个社区部署记录将 BW100 与 gfx936 关联。运行时先核对 gcnArchName。gfx906 兼容构建选项不能代替设备返回值。',
              'h-bw100-host',
              'h-bw100-run',
              'h-bw-build',
            ),
          ]
        : [
            fact(
              'FP8 路径',
              'gfx936 可读入 E4M3FN 并转成 BF16。AITER 排除了该目标的原生 FP8 矩阵乘加。',
              'h-pool',
              'h-upconvert',
              'h-f8-test',
            ),
          ],
    research: [
      fact('Qwen3-0.6B', 'vLLM 单卡 BF16，张量并行为 1。', 'h-qwen'),
      ...(upgrade ? [fact('DeepSeek-V4-Flash', 'FP8 W8A8，vLLM 0.28.1，8 卡 DP8EP8。', 'h-dsv4')] : []),
      ...(first ? [fact('Qwen2.5-VL-32B', 'vLLM 0.21 推荐两张 BW1000 使用 BF16 推理。', 'h-vl')] : []),
    ],
    peaks: [],
    support: [
      deployment(name, memory),
      int4,
      ...(small
        ? [
            cap(
              'fp16',
              'conditional',
              'Qwen3-Next-80B-A3B-Instruct 在 BW100 64 GB 的四卡配置中采用 FP16。该记录只覆盖推理部署。',
              ['h-qwen'],
              { operation: '模型推理', input: 'FP16', software: 'vLLM 0.28.1 · 4 卡 TP4 · mlx' },
            ),
          ]
        : []),
      ...numeric,
      ...(first ? declared(['fp64', 'fp32', 'fp16', 'tf32'], 'BW1000 集群上线资料', 'bw1000') : []),
      int8,
    ],
    refs: refs(
      'h-qwen',
      'dcu-guide',
      ...(first ? ['bw1000', 'dcu-products'] : upgrade ? ['das', 'dtk'] : []),
    ),
    evidence: {
      ...(small ? { memoryType: refs('h-bw-fly') } : {}),
      ...(first ? { memoryType: refs('h-moark', 'h-ihep-bw'), link: refs('dcu-products') } : {}),
      status: first
        ? refs('bw1000', 'h-moark')
        : small
          ? refs('h-bw-capacity')
          : memory === 96
            ? refs('h-bw96')
            : refs('h-938-host'),
      memory: refs(
        'h-qwen',
        ...(first
          ? ['h-ihep-bw', 'h-moark']
          : small
            ? ['h-bw-capacity', 'h-bw-fly']
            : memory === 96
              ? ['h-bw96']
              : ['h-bw144', 'h-bw144-may']),
      ),
    },
  }
}
const tilelang = fact(
  'TileLang Hygon',
  '项目列为受测型号。构建前加载 DTK 环境，可自动选择目标或显式指定 hcu。',
  'hygon-tile',
)
const z100lStack = 'DTK 26.04 · torch 2.11.0+das.opt1.dtk2604 · 修改版 Triton 3.6.0'
function deploymentCases(name: string): Support[] {
  if (name === 'Z100L')
    return [
      cap(
        'fp16',
        'conditional',
        '社区实验中，FP8 权重以 W8A16 路径配合 FP16 激活，预填充时可展开为半精度。只确认该测试软件路径。',
        ['z100l-exp'],
        { operation: '预填充与解码', software: z100lStack },
      ),
      cap(
        'int8',
        'conditional',
        '社区报告的 S100a 配置在 M ≥ 1024 时启用按通道量化的 INT8 预填充。此阈值属于软件调度。',
        ['z100l-exp'],
        { operation: '预填充 GEMM', software: z100lStack, scale: '按通道' },
      ),
      cap(
        'int8',
        'conditional',
        '同一项目另行报告 KV 缓存采用 int8_per_token_head，内层使用 v_dot4。这条实验记录不覆盖任意 INT8 矩阵计算。',
        ['z100l-exp'],
        { operation: 'KV 缓存', scale: '每个 token、每个注意力头', software: z100lStack },
      ),
      cap(
        'bf16',
        'emulate',
        '作者在该实现中报告 BF16 通过软件模拟运算。未据此推定其他软件栈或判定整卡不支持。',
        ['z100l-exp'],
        { operation: '软件模拟', software: z100lStack },
      ),
      ...['e4m3fn', 'e5m2'].map((format) =>
        cap(
          format,
          'emulate',
          'gfx906 模拟内核用 256 项查找表将 FP8 展开成 FP16，再用向量点积累加。' +
            (format === 'e5m2'
              ? 'E5M2 仅确认查表实现和查表测试定义，不能使用 E4M3FN 专用的 ALU 分支。'
              : '仓库提供 E4M3FN 的矩阵向量乘对照用例。') +
            '本站未在实卡复跑。',
          ['z100l-exp', 'z100l-kernel', 'z100l-tests'],
          {
            software: z100lStack + ' · z100-vLLM 93c65b1',
            operation: 'FP8 点积模拟',
            instruction: 'LUT → v_dot2_f32_f16',
            input: format.toUpperCase() + ' → FP16',
            acc: 'FP32',
            ...(format === 'e4m3fn' ? { output: 'FP16 或 FP32（GEMV 用例）' } : {}),
            layout: '激活 [M, K]，权重 [N, K]，沿 K 连续',
            scale: 'FP32 缩放因子，激活按 token 或张量，权重按通道或张量',
          },
        ),
      ),
    ]
  if (name === 'BW150')
    return [
      cap(
        'bf16',
        'conditional',
        '社区在单张 BW150 上运行 Qwen3-TTS，Code2Wav 阶段采用 BF16。未公开算子累加精度和底层指令。',
        ['bw150-exp'],
        { operation: '语音合成 · Code2Wav', software: 'vLLM-Omni · 作者未注明版本' },
      ),
    ]
  return []
}
const otherDcu: Device[] = ['Z100', 'Z100L', 'K100', 'BW150', 'BW10'].map((name) => {
  const z = name === 'Z100',
    k = name === 'K100',
    zl = name === 'Z100L',
    bw150 = name === 'BW150',
    early = z || k
  return {
    ...core,
    id: name.toLowerCase(),
    name: 'DCU ' + name,
    variant: bw150 ? '64 GB · 校园方案' : '加速卡',
    arch: z || zl ? 'dcu-gen1' : k ? 'dcu-gen2' : 'dcu-gen3',
    ...(name === 'BW10' ? { generationBasis: 'inferred' as const } : {}),
    aliases: [
      '海光 ' + name,
      'Hygon ' + name,
      ...(early ? [(z ? '深算一号' : '深算二号') + ' ' + name] : []),
    ],
    role: k || name === 'Z100L' ? '高密度推理' : '通用并行计算',
    uses: k || zl || bw150 ? ['推理'] : [],
    status: name === 'BW10' ? '有公开记录' : '已部署',
    evidence: {
      ...(bw150
        ? { memory: refs('h-bw150-campus'), memoryType: refs('h-bw150-campus'), link: refs('h-bw150-campus') }
        : {}),
      status: refs(
        z ? 'h-z100-cugb' : k ? 'h-k100-hosfem-v1' : zl ? 'h-shu' : bw150 ? 'bw150-exp' : 'h-bw-code',
      ),
    },
    summary: early
      ? '光合社区正式列出 ' +
        name +
        '。高能物理领域报告将其对应到深算' +
        (z ? '一' : '二') +
        '号，属于研究机构记录。' +
        (z
          ? '8100 系列上限不能直接赋给所有 Z100 卡。'
          : 'K100 与 K100_AI 同时存在，AI 版的 64 GB 参数未移植到本条。')
      : bw150
        ? '设备类型 6320 对应 gfx936。BF16 矩阵乘加与语音合成部署分别记录，FP8 转换不计入原生矩阵计算。'
        : '光合开发指南中独立列出的 ' +
          name +
          '。未找到具体编译目标及独立规格表，不套用其他 BW 型号的精度或存储能力。',
    ...(bw150
      ? {
          memory: 64,
          memoryType: 'HBM',
          link: 'HSL 桥接',
          storage: [
            fact(
              '方案配置',
              '联奕科技的智慧校园方案列出单卡 64 GB HBM，4 卡与 8 卡配置使用 HSL 桥接。',
              'h-bw150-campus',
            ),
            fact('采购要求', '深圳湾实验室另列 64 GB 采购要求。采购清单不能证明实际交付。', 'h-szbl'),
          ],
        }
      : {}),
    software: [
      ...(zl
        ? [
            fact(
              '社区实验环境',
              z100lStack + '。使用 Ubuntu 22.04.5 与 gfx906 编译目标，未验证更新版本。',
              'z100l-exp',
            ),
          ]
        : [dtk]),
      ...(bw150 ? [tilelang] : []),
      ...(z ? [fact('PaddleX 3.7', '安装文档明确覆盖 Z100，推荐使用预装 DTK 的飞桨镜像。', 'paddlex')] : []),
    ],
    research: zl
      ? [
          fact(
            '贵州师范大学部署',
            '实验室于 2025 年 2 月使用 Z100L 本地部署两种 FP16 模型，3 月公开。未说明所用指令、累加格式或单卡功耗。',
            'h-gznu',
          ),
          fact(
            '四卡推理记录',
            '作者报告四张 Z100L 各有 60 CU、32 GiB，以 TP4 运行。该项目采用查表与点积模拟 FP8，模型名中的 FP8 不能证明原生计算。尚未独立复现。',
            'z100l-exp',
          ),
        ]
      : bw150
        ? [
            fact(
              'Qwen3-TTS',
              '作者的单卡实验以 gfx936 为目标，融合注意力和采样，配置了静态 KV 缓存。仅据此记录软件用例。',
              'bw150-exp',
            ),
          ]
        : [],
    peaks: [],
    support: early
      ? [
          cap(
            'fp16',
            'conditional',
            '研究机构路线图明确列入 FP16 对照，指令、稀疏状态和累加精度未确认。',
            ['ihep'],
            { operation: 'FP16 路线图' },
          ),
        ]
      : deploymentCases(name),
    refs: refs(
      'dcu-products',
      'dcu-guide',
      ...(early ? ['ihep', 'dtk'] : []),
      ...(zl ? ['z100l-exp'] : bw150 ? ['bw150-exp', 'hygon-tile'] : []),
    ),
  }
})
export const hygonDevices: Device[] = [
  dcu1,
  dcu2,
  dcu3,
  dcu4,
  kAi,
  bw('BW1000', 64),
  bw('BW1100', 144),
  bw('BW1100', 96),
  bw('BW100', 64),
  ...otherDcu.map(withBw10Evidence),
]
  .map<Device>((d) => {
    const familyRefs = refs('dcu-line', 'ipo')
    if (d.generationOverview) return { ...d, evidence: { ...d.evidence, family: familyRefs } }
    const { model, configuration } = boardHistory[d.id]
    const lineage = boardLineage[d.id === 'bw1100-96' ? 'bw1100' : d.id]
    const card = identifyBoard(
      enrichEarly({
        ...d,
        ...(model && { modelDocumentedBy: model[0] }),
        ...(configuration && { documentedBy: configuration[0] }),
        evidence: {
          ...d.evidence,
          family: familyRefs,
          arch: lineage.refs,
          name: refs('dcu-products'),
          ...(model && { modelDocumentedBy: refs(model[1]) }),
          ...(configuration && { documentedBy: refs(configuration[1]) }),
        },
      }),
    )
    return {
      ...card,
      specs: [
        lineage,
        ...(d.id === 'bw100'
          ? [
              fact(
                '型号记录 · 同行招股书',
                '沐曦 2025-06-30 申报稿列名 BW100。此日期仅记录型号，64 GB 配置、上市和出货分别核查。',
                'h-peer',
              ),
            ]
          : []),
        ...(card.specs ?? []),
      ],
    }
  })
  .concat(identifyBoard(k100large), identifyBoard(z100l16), fourthCards, observedBoards.map(identifyBoard))
export const hygonArches: Arch[] = [
  {
    vendor,
    id: 'dcu-gen1',
    name: '深算一号 · DCU',
    aliases: ['Hygon DCU 1'],
    date: '2021-03',
    summary:
      '深算是海光通用并行协处理器产品线。8100 系列按计算单元划分并行资源，浮点与整型计算并列，最早的销售记录与型号发布时间需分开阅读。',
    units: '60–64 个计算单元（8100）',
    isa: '系列规格列出 FP64、FP32、FP16、INT8 和 INT4。gfx906 的 FP16、INT8 有向量点积依据，矩阵乘加另核。',
    memory: '4 个 HBM2 通道，带宽最高 1 TB/s。',
    link: 'PCIe 4.0 ×16 及 DCU 间高速互联。',
    change: '8100 系列于 2021 年 3 月发布，2021 年下半年首次实现销售。',
    refs: refs('ipo', 'h-8100-launch', 'h-8100-sales', 'h-z100-gfx', 'h-ck-target', 'h-ck-dot'),
  },
  {
    vendor,
    id: 'dcu-gen2',
    name: '深算二号 · DCU',
    aliases: ['Hygon DCU 2'],
    date: '2023-Q3',
    previous: 'dcu-gen1',
    summary:
      '公司说明本代优化了计算单元及 SoC 微结构。官方对格式的概括描述需由具体型号资料补足。高能所的历史路线图列出 K100。',
    units: 'K100 论文配置列出 120 个计算单元',
    isa: 'K100 的 gfx926 有 FP32 16×16×4 矩阵乘加和 FP16 向量点积。K100-AI 的 gfx928 支持 FP16、BF16 矩阵乘加。',
    memory: 'K100 论文配置为 32 GB GDDR6，不能据此确定全系列容量。',
    link: '具体板卡接口及方向需另查。',
    change: '相对第一代，披露了微结构优化方向。由于缺少同一基准和精度条件，不录入倍数。',
    refs: refs(
      'dc2',
      'h-dc2-interactive',
      'h-dc2-sale',
      'dc2launch',
      'ihep',
      'dtk',
      'h-k100-hosfem',
      'h-xla',
      'h-926',
      'h-ck-target',
      'h-ck-dot',
      'h-target',
      'h-mmac',
    ),
  },
  {
    vendor,
    id: 'dcu-gen3',
    name: '深算三号 · DCU',
    aliases: ['Hygon DCU 3'],
    previous: 'dcu-gen2',
    summary: 'BW1000 有明确的第三代部署记录，BW1100 为本代升级产品。两者的编译目标和 FP8 数据路径不同。',
    units: 'GPGPU · DTK 提供专用矩阵计算接口',
    isa: 'gfx936 和 gfx938 均有 FP64、FP32、TF32、FP16、BF16、INT8 与有符号 INT4 矩阵乘加。gfx938 另有 FP8 矩阵乘加。',
    memory: '部署资料列 BW1000 64G，BW1100 有 96G 与 144G。',
    link: 'BW1000 支持交换式卡间互联，网络方案由服务器决定。',
    change: '与二代相比，已有 BW1100 的 FP8 GEMM、卷积和训练框架适配记录。',
    refs: refs(
      'h-dc3-sale',
      'dc3',
      'das',
      'dtk',
      'bw1000',
      'dcu-products',
      'h-qwen',
      'h-xla',
      'h-target',
      'h-mmac',
      'h-ck-mmac',
      'h-f8-test',
    ),
  },
  {
    vendor,
    id: 'dcu-gen4',
    name: '深算四号 · DCU-4G',
    previous: 'dcu-gen3',
    date: '2026-12-15',
    summary: '海光公告中的下一代多芯粒 DCU。发布会展示三个版本，设计指标和工程样片进度按型号分别记录。',
    units: 'S1000、S2000、S4000 分别采用 1、2、4 个计算芯粒。',
    isa: 'S4000 设计表列 FP16、FP8、FP6、MXFP4、NVFP4 张量计算，未披露具体指令。',
    memory: 'S4000 设计容量 288 GB，带宽 7.2 TB/s。S2000 按两套系统总量折算，单卡约 144 GB、3.4 TB/s。',
    link: 'HSL 一致性互联与第二代 Scale-up 互连芯片配合。',
    change: '本代强调多芯粒与 CPU 一致性互联。海光 12 月 24 日披露产品处于客户验证与量产准备阶段。',
    refs: refs('dc4', 'dc3', 'h-dc4-models', 'h-s4000-spec', 'h-s2-64', 'h-s2-96', 'h-dc4-sse'),
  },
  {
    vendor,
    id: 'dcu-cards',
    name: 'DCU · 通用并行架构',
    aliases: ['Hygon DCU', 'GPGPU'],
    summary:
      '海光按 GPGPU 架构组织 DCU，8000 系列下面还包含多代模组和板卡。未获代际映射依据的公开型号按通用架构归档。',
    units: 'GPGPU 并行计算单元',
    isa: 'DTK 为编程和编译平台。跨代指令兼容性待核实。',
    memory: '按板卡或论文平台确认。',
    link: '主机和节点内互联依模组而异。',
    change: '这是架构家族索引，不能当作独立一代或把卡名顺序解释为代际提升。',
    notes: [
      fact(
        '矩阵数据流',
        'HYTLASS 0.1.0 为 BW（GFX936）及更早目标提供矩阵加载和乘加原语。HuTe 对计算部分与尾声分别建模，可在尾声融合后处理。',
        'hytlass',
      ),
      fact(
        '任务切分',
        '模板库给出 Split-K 和 Stream-K 的矩阵乘法示例，也演示了 TF32、FP16、BF16 和 8 位整数。示例集合不能逐项套入每张卡。',
        'hytlass',
      ),
    ],
    refs: refs('dcu-line', 'dcu-guide', 'dcu-products', 'hytlass'),
  },
]
export const hygonChanges: Change[] = [
  ...board240Changes,
  ...instructionChanges,
  ...fourthChanges,
  ...largeHistory,
  ...fourthCards.map((d) => ({
    id: d.id,
    date: '2026-12-29',
    before: '已发布',
    after: '已公布',
    reason: '海光正式发布深算四号系列，演示页公布三个型号，未逐款披露正式发布日期。',
    refs: refs('h-dc4-models', 'dc4'),
  })),
  {
    id: 'z100l-16',
    date: '2026-12-29',
    before: '仅收录 32 GB',
    after: '新增 16 GB 部署配置及 gfx906 向量点积依据',
    reason: '论文正文与独立部署记录均提及 16 GB。表 1 仅适用于 32 GB。',
    refs: refs('h-zl-atmos', 'h-zl-nodes'),
  },
  {
    id: 'z100l',
    date: '2026-12-29',
    before: '实验参数未单列',
    after: '补录 32 GB 的带宽与论文计算规格',
    reason: '表 1 明列带宽和 FP16、FP32，未说明矩阵指令。',
    refs: refs('h-zl-atmos'),
  },
  {
    id: 'k100-ai',
    date: '2026-12-29',
    before: 'BF16 软件用例仅列推理',
    after: '补录 JuZhou 适配训练',
    reason: '论文明确列出该阶段的 BF16 混合精度设置。',
    refs: refs('juzhou'),
  },
  {
    id: 'bw1000',
    date: '2026-12-29',
    before: '显存类型与带宽仅列于备注',
    after: '显存类型为 HBM2e，区分 1.6 TB/s 平台规格和 1.8 TB/s 采购要求',
    reason: '采购公告未注明卡间带宽方向。保留两种显存带宽口径，不纳入通用排名。',
    refs: refs('h-moark', 'h-ihep-bw'),
  },
  ...boardChanges,
  ...hygonDevices
    .filter((d) => ['z100', 'z100l', 'bw150', 'bw1000', 'bw1100', 'bw1100-96'].includes(d.id))
    .map((d) => ({
      id: d.id,
      date: '2026-12-29',
      before: '未列此次核实的编译目标与算子路径',
      after: d.id.startsWith('z')
        ? '补入 FP16、INT8 向量点积'
        : '分开记录 FP8 转换、MX 量化打包与旋转量化限制',
      reason: '按卡型和编译目标核对操作，不从软件打包推断原生矩阵支持。',
      refs: [
        ...new Set(
          d.support
            .filter((s) => s.refs.some((id) => ['v-h-dot', 'v-h-quant-pack'].includes(id)))
            .flatMap((s) => s.refs),
        ),
      ],
    })),
  {
    id: 'z100l',
    date: audited,
    before: '32 GB 配置只有无日期的上海大学平台记录',
    after: '2025-10-14 已有 Z100L 32 GB 实验配置记录',
    reason: '首版论文表 1 同时列出型号和容量。论文时间不代表上海大学部署时间或板卡发布日期。',
    refs: refs('h-zl-atmos', 'h-shu'),
  },
  ...[dcu1, dcu4].map((d) => ({
    id: d.id,
    date: audited,
    before: '公布与正式发布共用公布时间字段',
    after: '正式发布 ' + d.released,
    reason: '按厂商披露的发布事件单列，送样、适配和销售进度另计。',
    refs: d.evidence!.released!,
  })),
  ...Object.entries(history220).map(([id, { model, configuration }]) => ({
    id,
    date: audited,
    before: '公开记录 ' + history[id][0],
    after: [model && '型号记录 ' + model[0], configuration && '配置记录 ' + configuration[0]]
      .filter(Boolean)
      .join('，'),
    reason: configuration
      ? '按板卡型号和单卡容量分别核对。配置记录仅证明资料中已有该配置，首次发布日仍待核实。'
      : '该资料只能确认型号，无法据此判定具体显存配置何时投入使用或发布。',
    refs: refs(...(model ? [model[1]] : []), ...(configuration ? [configuration[1]] : [])),
  })),
  {
    id: 'dcu-2',
    date: audited,
    before: '公布 2023',
    after: '2023 年第三季度已正式发布并实现商用',
    reason: '公司互动回复确认发布季度。投资者交流记录再次说明当时已经发布并商用，未指明发布日。',
    refs: refs('h-dc2-interactive', 'h-dc2-sale', 'dc2launch'),
  },
  {
    id: 'dcu-3',
    date: audited,
    before: '供货 2025',
    after: '至迟在 2025 年 12 月 10 日已投入市场',
    reason: '海光交流记录确认了市场进展，未给出首批供货时间，撤回供货年份。',
    refs: refs('h-dc3-sale', 'dc3'),
  },
  ...Object.entries(history)
    .filter(([id, [month]]) => previousHistory[id][0] !== month)
    .map(([id, [month, ...ids]]) => ({
      id,
      date: audited,
      before: '公开记录 ' + previousHistory[id][0],
      after: '公开记录 ' + month,
      reason:
        id === 'bw1100'
          ? '按 144 GB 的八卡部署表回溯，96 GB 仍按独立记录。'
          : '型号已见于更早的资料，容量另行核对。不能用资料日期推定发售日期。',
      refs: refs(...ids),
    })),
  ...[
    ['dcu-2', '仅有发布季度', '补充 2023 年 9 月商用记录', 'h-dc2-sale'],
    ['dcu-3', '联合交流记录署名不确', '补充海光原件，联合交流记录归属中科曙光', 'h-dc3-sale', 'dc3'],
    ['dcu-4', '公告转载及精度线索', '改引原公告，保留未具名的两种 4 位浮点', 'dc4', 'h-dc4-format'],
    ['z100', '容量待核', 'Opt-GPTQ 配置 32 GB HBM2', 'h-z100-opt'],
    ['z100l', '容量待核', '上海大学配置 32 GB', 'h-shu'],
    [
      'k100',
      '未区分同名配置',
      '论文单卡 32 GB GDDR6，gfx926 的 FP32 MMAC',
      'h-k100-hosfem',
      'h-xla',
      'h-926',
    ],
    [
      'k100-ai',
      '论文与推理配方',
      '核对 64 GB、带宽及 gfx928 的五类 MMAC',
      'h-kai-ctyun',
      'h-xla',
      'h-target',
      'h-mmac',
    ],
    ['bw100', '推理配方', '额外记录社区编译目标线索', 'h-bw-build'],
    [
      'bw150',
      '单卡语音实验',
      '设备类型 6320 对应 gfx936，按指令区分矩阵与转换',
      'h-edpp',
      'h-dcgm',
      'h-target',
      'h-mmac',
      'h-upconvert',
      'h-f8-test',
    ],
    [
      'bw1000',
      '产品规格和部署配方',
      'gfx936 矩阵乘加、FP8 排除及缓存转换',
      'h-xla',
      'h-target',
      'h-mmac',
      'h-upconvert',
      'h-f8-test',
    ],
    ...['bw1100', 'bw1100-96'].map((id) => [
      id,
      '软件部署和卷积',
      '按型号关联 gfx938 的七类矩阵乘加，含两种 FP8 输入',
      'h-xla',
      'h-target',
      'h-mmac',
      'h-f8',
      'h-traits',
      'h-f8-test',
      id === 'bw1100' ? 'h-938-host' : 'h-bw96',
    ]),
  ].map(([id, before, after, ...ids]) => ({
    id,
    before,
    after,
    date: audited,
    reason: '按具体配置区分文档、部署与指令证据。',
    refs: refs(...ids),
  })),
  {
    id: 'dcu-1',
    date: audited,
    before: '只列 8100 系列上限，工艺节点待核实',
    after: '补充招股书中 64 CU 配置的工艺、频率、显存、功耗和互联',
    reason: '对比表与系列规格表的带宽精度不同。保留两处原值，不将该配置套用到全部板卡。',
    refs: refs('h-8100-comparison', 'ipo'),
  },
  {
    id: 'dcu-1',
    date: audited,
    before: '只记录 2021 年供货',
    after: '8100 系列于 2021 年 3 月发布，2021 年下半年首次实现销售',
    reason: '申报稿第 93 页点名海光 8100。问询函回复补充首次销售所处的半年，未说明具体月份。',
    refs: refs('h-8100-launch', 'h-8100-sales', 'ipo'),
  },
  ...Object.entries(previousHistory).map(([id, [month, ...ids]]) => ({
    id,
    date: audited,
    before: '缺少变体级时间参考',
    after: month + ' 已有公开记录，独立发布日仍待核实',
    reason: '按具体型号和已列容量查证。会议、平台、采购或软件资料的日期仅用于说明当时已有记录。',
    refs: refs(...ids),
  })),
  ...[
    ['dcu-1', '供货 2021', 'ipo'],
    ['dcu-2', '发布 2023', 'dc2launch'],
    ['dcu-3', '供货 2025', 'dc3'],
    ['dcu-4', '发布 2026-12-15', 'dc4'],
  ].map(([id, event, source]) => ({
    id,
    date: audited,
    before: '代际时间使用词条通用来源',
    after: event + ' 的来源单独列出',
    reason: '逐项区分公布、上市和供货日期，保留原有时间粒度。',
    refs: refs(source),
  })),
  {
    id: 'bw1000',
    date: audited,
    before: '未记录具体平台的存储和功耗说明',
    after: '补充模力方舟 64 GB HBM2e、1.6 TB/s 及约 300 W 典型功耗',
    reason: '仅作为该平台的配置补充，未确认该参数对其他部署是否适用。',
    refs: refs('h-moark'),
  },
  ...['bw1100', 'bw1100-96'].map((id) => ({
    id,
    date: audited,
    before: 'INT8 仅列一种操作',
    after: '分开记录卷积和八卡模型推理的 INT8 条件',
    reason: 'DTK 优化说明与部署表涉及不同操作，按容量保留 TP8EP8 与 DP8EP8 的区别。',
    refs: refs('dtk', 'h-dsv4'),
  })),
  {
    id: 'bw100',
    date: verified,
    before: '部署表仅收录 BF16 和 INT8',
    after: '补充 Qwen3-Next 四卡 FP16 与 DeepSeek-V4-Flash-0731 八卡 INT4 W4A8 推理',
    reason: 'HYGON-AI 分别列出 BW100 和 BW1000。按具体卡型、容量、模型与软件版本确认部署条件。',
    refs: refs('h-qwen', 'h-dsv4'),
  },
  {
    id: 'z100l',
    date: verified,
    before: '仅确认光合开发指南中的型号名',
    after: '按四卡实验记录 FP16、INT8、BF16 软件模拟，按内核区分 E4M3FN 和 E5M2 查表模拟',
    reason: '社区作者列出型号、环境和内核路径，查表测试逐项指定了两种具体 FP8 编码。未据此推断硬件原生支持。',
    refs: refs('dcu-guide', 'z100l-exp', 'z100l-kernel', 'z100l-tests'),
  },
  {
    id: 'bw150',
    date: verified,
    before: '仅有驱动和固件条件',
    after: '补充 BF16 语音合成用例及 TileLang 受测记录',
    reason: '实验作者点名 BW150 与 Code2Wav，项目文档另列受测硬件。未把示例升级为原生精度证明。',
    refs: refs('bw150-exp', 'hygon-tile'),
  },
  {
    id: 'dcu-4',
    date: verified,
    before: '2025 年 12 月披露研发中',
    after: '2026-12-15 正式发布并处于送样适配阶段',
    reason: '以厂商发布公告更新阶段，仍未确认批量供货。',
    refs: refs('dc3', 'dc4'),
  },
  {
    id: 'k100-ai',
    date: verified,
    before: 'JuZhou 表 2 简写 K100',
    after: '将这组参数仅归档为 K100-AI 实验配置',
    reason: '论文第 4 节给出完整型号，DTK 同时列出两张不同的卡。',
    refs: refs('juzhou', 'dtk'),
  },
]
