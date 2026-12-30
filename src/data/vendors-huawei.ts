import type { Device, Arch, Support, Change } from '../model'
import { src, refs, fact, peak, cap, verified } from './vendors-shared'
import {
  ascendMatrixChecked,
  ascendMatrixSources,
  atlas150Paths,
  compute960DT,
  excludedHiF4,
  mx950,
  mx950Sources,
  paths960DT,
} from './ascendMmad'

const vendor = '华为'
const cann = 'https://www.hiascend.com/'
const cann91 = cann + 'document/detail/en/CANNCommunityEdition/910/API/'
const ascendC91 = cann91 + 'ascendcopapi/docs/en/api/SIMD-API/basic_api/'
const huawei = 'https://www.huawei.com/cn/news/'
const orig = 'https://www-file.huawei.com/admin/asset/v1/pro/view/'
const reviewed = '2026-12-29'
const reviewedSource = (...params: Parameters<typeof src>) => ({ ...src(...params), checked: reviewed })
export const huaweiSources = [
  ...ascendMatrixSources,
  ...['HcclAllGather', 'HcclAllReduce'].map((op) =>
    reviewedSource(
      op.toLowerCase(),
      vendor,
      'HCCL · ' + op,
      cann +
        'document/detail/en/CANNCommunityEdition/910/commlib/hcclug/docs/en/api_ref/comm_op_interface/' +
        op +
        '.md',
      'CANN 社区版 9.1.X',
      'Supported Products 与 Parameters · dataType',
      op === 'HcclAllGather' ? '分别核对 950PR / DT 与 A2 / A3 的传输类型' : '核对 dataType 与 op 的组合限制',
      'API 文档',
    ),
  ),
  reviewedSource(
    'asc-950-system',
    vendor,
    'Atlas 950 SuperPoD 液冷超节点',
    cann + 'hardware/cluster',
    '2026-12 页面',
    '液冷超节点技术规格 · NPU、系统内存、片上内存、AI 算力、单柜总互联带宽',
    '950DT 单颗 96 GB、片上内存带宽上限。单柜互联与整机算力分别列示。',
  ),
  reviewedSource(
    'asc-product-map',
    vendor,
    'Ascend Product Forms',
    cann + 'en-sg/document/detail/en/Glossary/productform/hardwaredesc_0001.html',
    '2026-12 页面',
    '产品系列与 NPU_ARCH、soc_series、soc_version 对照表',
    'Atlas 950 液冷超节点、Atlas 350、Atlas 300I Pro 和 Atlas 200I A2 的处理器归属',
  ),
  reviewedSource(
    'asc-910-release',
    '华为 · MindSpore',
    'Huawei Launches Ascend 910 and MindSpore',
    'https://www.mindspore.cn/news/en/172',
    '2019-08-23',
    '发布会导语、Ascend 910 规格段',
    '初代昇腾 910 的正式发布、半精度与整数算力、最大功耗',
    '官方资料',
  ),
  reviewedSource(
    'asc-910-atlas',
    '华为',
    'Atlas AI Computing Solution',
    'https://www.eaiib.agh.edu.pl/wp-content/uploads/2021/02/Atlas-AI-Computing-Solution-Data-.pdf#page=10',
    '2020 版 · AGH 大学存档',
    'PDF 第 5、10、11 页，AI Processor 与 HBM',
    'Atlas 300T 和 Atlas 800 训练服务器 9000、9010 的处理器与 HBM 配置',
    '官方资料',
  ),
  reviewedSource(
    'asc-910-accml',
    'Salli Moustafa · 华为',
    'Accelerating Sparse Matrix-Matrix Multiplication with the Ascend AI Core',
    'https://accml.dcs.gla.ac.uk/papers/2023/5th_AccML_paper_10.pdf#page=6',
    'AccML 2023',
    '第 6 页 §IV.B · Hardware Configuration、Best Tile Sizes',
    'Atlas 800-9000 上单颗 910 的 HBM2 容量与 Cube 输入缓冲区',
    '原始论文',
  ),
  reviewedSource(
    'asc-910-hpl',
    'Xue 等 · 鹏城实验室',
    'Unlocking High Performance with Low-Bit NPUs and CPUs for Highly Optimized HPL-MxP on Cloud Brain II',
    'https://edu.hicomputing.huawei.com/cloud_resource/edu_public/courseReviewAttachment/1754290511519-Low_Bit_NPUs_and_CPUs_for_HPL_MxP--%E8%8E%B7%E5%A5%96%E8%AE%BA%E6%96%87%EF%BC%88%E8%96%9B%E4%BC%9F%E8%AF%9A%EF%BC%89.pdf#page=4',
    'SC24 · 2024-11',
    '第 4 页表 I、图 3',
    '昇腾 910 的全局内存容量及 GM 到 L1、UB 的带宽',
    '原始论文',
  ),
  reviewedSource(
    'asc-b-project',
    '广州市海珠区人民政府 · 海珠发布',
    '大湾区首个！海珠为何要建智算中心？',
    'https://www.haizhu.gov.cn/hzdt/ztlm/tzhz/yshj/yshl/content/post_9401424.html',
    '2023-12-18',
    '高端智算 · 全面激活新质生产力',
    '琶洲算谷·沙溪智算中心签约，公开提及昇腾 910B',
    '项目公告',
  ),
  reviewedSource(
    'asc-b-cores',
    'Ascend',
    'Ascend C 算子设计 · 抽象硬件架构',
    'https://github.com/Ascend/agent-skills/blob/155ac37bd169ddb89479af528297cfb2237400aa/skills/ascendc-operator-design/references/hardware-architecture.md#L9-L10',
    '155ac37 · 固定版本',
    'ascend910b 硬件说明 · Vector、Cube',
    '910B1、910B2 的 Cube 与 Vector 单元数量',
    '开发者资料',
  ),
  reviewedSource(
    'asc-b-mindvl',
    'Chen 等',
    'MindVL: Towards Efficient and Effective Training of Multimodal Large Language Models on Ascend NPUs',
    'https://arxiv.org/pdf/2509.11662v3#page=15',
    'arXiv:2509.11662v3 · 2025-09-30',
    '第 15 页附录 A.1 表 10，910B1 与 910B2 两列',
    '实验硬件对照表中的 HBM 容量、带宽与半精度规格',
    '原始论文',
  ),
  reviewedSource(
    'asc-b2-accellm',
    'AcceLLM 作者',
    'AcceLLM: Accelerating LLM Inference using Redundancy for Load Balancing and Data Locality',
    'https://arxiv.org/pdf/2411.05555v1#page=7',
    'arXiv:2411.05555v1 · 2024-11-08',
    '第 7 页表 1，910B2 行',
    '910B2 的 HBM 容量、带宽及论文采用的 FP16 算力',
    '原始论文',
  ),
  reviewedSource(
    'asc-b2-bench',
    'Gao 等',
    'CANN Bench: Benchmarking Agent Generated Kernels against Real NPU and Algorithmic Limits',
    'https://arxiv.org/pdf/2607.20518v1#page=12',
    'arXiv:2607.20518v1',
    '第 12 页，910B2 执行单元与硬件性能上限',
    '910B2 Die 上的 AIC 分组以及 Cube、Vector 的分工',
    '原始论文',
  ),
  reviewedSource(
    'asc-b3-pdlp',
    'Wang 等',
    'A multi-trajectory feasibility pump with shared-matrix batched PDLP on Ascend neural processing units',
    'https://arxiv.org/pdf/2612.07691v1#page=3',
    'arXiv:2612.07691v1',
    '第 3 页硬件结构、第 7 页实验配置',
    '910B3 的计算单元和实验平台',
    '原始论文',
  ),
  reviewedSource(
    'asc-200-guide',
    vendor,
    'Atlas 200I A2 加速模块用户指南',
    'https://www.hiascend.com/doc_center/source/zh/Atlas%20200I%20A2/24.1.RC3/intro/userguide/Atlas%20200I%20A2%20%E5%8A%A0%E9%80%9F%E6%A8%A1%E5%9D%97%20%E7%94%A8%E6%88%B7%E6%8C%87%E5%8D%97.pdf#page=12',
    '24.1.RC3 · 06 · 2024-11-29',
    '表 3-1 和 §3.2，各容量档的硬件基本规格与接口限制',
    '分别列出三款 20 TOPS 和一款 8 TOPS 的 Board ID、核心频率、内存位宽与典型功耗',
  ),
  reviewedSource(
    'asc-300-catalog',
    '全爱科技',
    '嵌入式智能计算解决方案宣传册',
    'https://quanai200dk-1258994165.cos.ap-shanghai.myqcloud.com/%E4%BA%A7%E5%93%81%E5%AE%A3%E4%BC%A0%E8%B5%84%E6%96%99/%E4%BA%A7%E5%93%81%E5%AE%A3%E4%BC%A0%E8%B5%84%E6%96%99/%E5%85%A8%E7%88%B1%E7%A7%91%E6%8A%80%E5%B5%8C%E5%85%A5%E5%BC%8F%E6%99%BA%E8%83%BD%E8%AE%A1%E7%AE%97%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88%E5%AE%A3%E4%BC%A0%E5%86%8C2022-2.pdf#page=11',
    '2022 年版',
    'Atlas 300I Pro 推理卡技术规格',
    '24 GB LPDDR4X、204.8 GB/s、最大 72 W。按产品手册版本年份记载。',
    '整机商文档',
  ),
  reviewedSource(
    'asc-soc-2022',
    'Ascend',
    'Ascend PyTorch · SoC 版本表',
    'https://github.com/Ascend/pytorch/blob/27c2d44b4c8eb8fa4f9e2eb41ab5f7c77ec9c5e2/torch_npu/csrc/core/npu/NpuVariables.cpp#L37-L40',
    '27c2d44 · 2022-11-24',
    'NpuVariables.cpp 第 37–40 行',
    '逐一记录 Ascend910B1、B2、B3、B4 版本名。源码没有说明容量或商品交付时间。',
    '开源项目源码',
  ),
  reviewedSource(
    'asc-hc18',
    vendor,
    '华为技术 · 第 81 期',
    'https://www-file.huawei.com/dam/asset/view/40da12f818bb4804b997d263b6b4d20a.pdf#page=8',
    '2018-12',
    '2018 年 10 月 10 日华为全联接大会演讲，印刷页 4–7',
    '昇腾 310 与 910 的公布，后者正式发布年份另见华为 2025 年回顾',
  ),
  src(
    'hc25',
    vendor,
    '以开创的超节点互联技术，引领 AI 基础设施新范式',
    huawei + '2025/9/hc-xu-keynote-speech',
    '2025-09-18',
    '芯片路标、超节点、灵衢',
    '310 / 910 代际回顾，950 共用 Die 与场景定位，960、970 早期规划',
  ),
  src(
    'hc25en',
    vendor,
    'Groundbreaking SuperPoD Interconnect',
    'https://www.huawei.com/en/news/2025/9/hc-xu-keynote-speech',
    '2025-09-18',
    'The Ascend 950 series',
    '英文演讲将 prefill / recommendation、decode / training 分别列为应用场景',
  ),
  src(
    'dt-live',
    '华为企业业务',
    '龙岗区城投集团昇腾 950DT 千卡集群正式点亮',
    'https://e.huawei.com/cn/news/2026/solutions/computing/longgang-district-urban-investment-group',
    '2026-12-25',
    '深圳市龙岗区 AI 算力公共服务平台',
    '950DT 规模部署事件，未说明单芯片容量、首批交货日',
  ),
  src(
    'cann925',
    vendor,
    'CANN 9.2.5 版本发布',
    cann + 'productbulletins/detail/838',
    '2026-12-14',
    '问题修复',
    '950PR / 950DT 多线程及跨超节点问题修复',
    '版本说明',
  ),
  src(
    'hc26',
    vendor,
    '智启新未来，打造智能世界的硅基黑土地',
    huawei + '2026/9/hc-wang-keynote',
    '2026-09-17',
    '昇腾 960 芯片与超节点',
    '960DT、960PR 分开披露就绪时间，970、980 仅有规划',
  ),
  reviewedSource(
    'da3',
    vendor,
    '昇腾 950 NPU 架构白皮书',
    'https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf',
    '2026 版',
    '§3 表 3-1，§4.1.1–4.1.6，§4.2，§4.3 表 4-2',
    '950PR / DT 单芯片；Cube 与 Vector 分项、不同核数和容量档',
  ),
  src(
    'pr',
    vendor,
    '昇腾 NPU 处理器 · Ascend 950PR',
    cann + 'zh/hardware/processor',
    '2026-12 页面',
    '产品特性、技术白皮书',
    'PR 上限及适用负载',
  ),
  src(
    'pod',
    vendor,
    '昇腾超节点系统创新，加速 Agentic AI 跃迁',
    cann + 'activities/dynamic-news/20260918-2',
    '2026-09-18',
    '昇腾 950 超节点正式上市',
    '950DT 及 950PR 在超节点的场景分工，上市事件属于整机',
  ),
  reviewedSource(
    'a150',
    vendor,
    'Atlas 150 加速卡',
    cann + 'zh/hardware/accelerator-card',
    '2026-12-29 网页快照',
    'Atlas 150 加速卡技术规格 · 形态至散热方式',
    '仅适用于 84 GB HBM 标卡。访问日为可查记录，未核定其首发日。',
    '官方资料',
  ),
  reviewedSource(
    'a350',
    vendor,
    'Atlas 350 加速卡',
    cann + 'zh/hardware/accelerator-card',
    '2026-12 旧版检索摘录',
    '旧版 Atlas 350 技术规格 · 形态、内存、接口、互联与最大功耗',
    '旧版索引仍列 112 GB。原址现为 Atlas 150 的 84 GB 表，不能用当前页验证旧卡。',
    '历史网页摘录',
  ),
  src(
    'a350launch',
    vendor,
    '昇腾人工智能伙伴峰会 2026',
    cann + 'activities/dynamic-news/20260320-3',
    '2026-03-20',
    '新品发布',
    'Atlas 350 上市，搭载昇腾 950PR',
  ),
  reviewedSource(
    'mmad',
    vendor,
    'Ascend C · Mmad',
    cann +
      'doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html',
    'CANN 社区版 9.1.0 beta2',
    '功能说明、表 4–9、约束',
    'Atlas 各系列及 950PR / 950DT 的操作数类型、结果与缩放约束',
    'API 文档',
  ),
  src(
    'asc-hf32',
    vendor,
    'Ascend C · SetHF32Mode',
    ascendC91 + 'cube_compute_ISASI/mmad_compute_aux_config/SetHF32Mode.md',
    'CANN 社区版 9.1.X',
    'Applicable Products / Parameters · HF32Mode',
    '950、Atlas A2 / A3 和 200I / 500 A2 的 Mmad 常规 FP32 与 HF32 舍入模式',
    'API 文档',
  ),
  src(
    'asc-add',
    vendor,
    'Ascend C · Add',
    ascendC91 + 'memory_vector_compute/basic_arithmetic/Add.md',
    'CANN 社区版 9.1.X',
    'Applicable Products / Parameters · T',
    '向量加法的 float 支持范围，区分 Atlas 推理系列的 AI Core 与 Vector Core',
    'API 文档',
  ),
  src(
    'asc-aclnn-add',
    vendor,
    '算子加速库 · aclnnAdd 与 aclnnInplaceAdd',
    cann91 + 'aolapi/context/ops-math/aclnnAdd%26aclnnInplaceAdd.md',
    'CANN 社区版 9.1.X',
    'Applicable Products / aclnnAddGetWorkspaceSize · 参数表及产品限制',
    'DOUBLE 输入与输出类型，以及初代 Atlas 训练产品的 BFLOAT16 限制',
    'API 文档',
  ),
  src(
    'asc-cast',
    vendor,
    'nnopbase · Cast',
    cann91 + 'aolapi/atlasascendc_api_07_1194.html',
    'CANN 社区版 9.1.X',
    'Applicable Products / Parameters · self、dstDtype',
    'Atlas 推理系列和 200I / 500 A2 在 ND 张量类型转换接口中支持 DOUBLE',
    'API 文档',
  ),
  reviewedSource(
    'asc-weight',
    vendor,
    '算子加速库 · aclnnWeightQuantBatchMatmulV2',
    cann91 + 'aolapi/context/ops-nn/aclnnWeightQuantBatchMatmulV2.md',
    'CANN 社区版 9.1.X',
    'Atlas A2 / A3 · weight；950PR / DT · A16W8 与 A16W4 Scenario Constraints、FRACTAL_NZ 限制',
    'INT4 权重反量化、E2M1 分组与 MX 量化所需的缩放因子类型和布局',
    'API 文档',
  ),
  reviewedSource(
    'cann-soc',
    'CANN Bench',
    '算子评测用例贡献指南 · SoC 数据类型限制',
    'https://github.com/hicann/cann-bench/blob/master/docs/guide/contributing.md',
    'master · 2026-12 快照',
    '§1.5 数据类型表及 SoC dtype 红线',
    '910B / 910C 上的 FP8、HiFloat8、MX、E8M0、FP4 算子输入限制和量化输出例外',
    '开源项目文档',
  ),
  src(
    'asc-block',
    vendor,
    '算子加速库 · aclnnDynamicBlockQuant',
    cann91 + 'aolapi/context/ops-nn/aclnnDynamicBlockQuant.md',
    'CANN 社区版 9.1.X',
    'aclnnDynamicBlockQuantGetWorkspaceSize · 产品限制、dstType、yOut',
    'A2 / A3 的分块量化输出限 INT8，950 的 HiFloat8 和 FP8 舍入模式分列',
    'API 文档',
  ),
  src(
    'asc-amct',
    vendor,
    'AMCT · 模型压缩基本概念',
    cann + 'doc_center/source/zh/CANNCommunityEdition/910beta1/devaids/amct/atlasamct_16_0004.html',
    'CANN 社区版 9.1.0 beta1',
    '量化数据类型与表 1',
    'AMCT 的 Atlas 系列量化目标限制，分别定义 FP4_E2M1、FP4_E1M2',
    '开发者资料',
  ),
  reviewedSource(
    'asc-sgl-mx',
    'SGLang',
    'Quantization on Ascend NPUs',
    'https://github.com/sgl-project/sglang/blob/main/docs/docs/hardware-platforms/ascend-npus/optimization/quantization.mdx',
    'main · 2026-12 快照',
    'ModelSlim on Ascend support · Linear 与 MoE',
    '按 A2、A3 和 950 分列的 MXFP8、MXFP4 量化推理兼容性',
    '开源项目文档',
  ),
  src(
    'asc-ms310',
    'MindSpore',
    '推理常见问题 · 昇腾 310',
    'https://www.mindspore.cn/docs/zh-CN/r2.0/faq/inference.html',
    'MindSpore 2.0',
    '昇腾 310 高精度与高性能模式',
    'Ascend310DeviceInfo 的 FP16 推理模式，限该版本软件路径',
    'API 文档',
  ),
  src(
    'hccl',
    vendor,
    'HCCL · HcclGetHcclBufferCleared',
    cann +
      'document/detail/en/CANNCommunityEdition/910/commlib/commopdev/docs/en/api_ref/comm_opdev/control_plane_api/comms_domain_resource_mgmt/HcclGetHcclBufferCleared.md',
    'CANN 社区版 9.1.X',
    'Supported Products',
    '通信域缓冲区接口的适用产品列表',
    'API 文档',
  ),
  reviewedSource(
    'atlas',
    vendor,
    '昇腾 AI 产品形态',
    cann + 'doc_center/source/zh/mindx-dl/60rc2/description/productform/hardwaredesc_0001.html',
    'MindX DL 6.0 RC2',
    '表 1、表 2',
    '310P 与 Atlas 推理系列产品，Atlas 训练产品分组',
  ),
  reviewedSource(
    'a2map',
    'Ascend',
    'npu-smi · Device Queries',
    'https://github.com/Ascend/agent-skills/blob/master/skills/npu-smi/references/device-queries.md',
    'master · 2026-12 快照',
    'Chip Name / Atlas',
    '芯片名不能单独证明 A2 或 A3 整机配置',
    '开发者资料',
  ),
  src(
    'a300',
    vendor,
    'Atlas 300I Pro 推理卡',
    'https://e.huawei.com/cn/products/computing/ascend/atlas-300-ai',
    '2026-12 页面',
    '技术规格',
    '单张半高半长 PCIe 卡',
  ),
  src(
    'a200',
    vendor,
    'Atlas 200I A2 加速模块',
    cann + 'zh/hardware/accelerator-module-A2',
    '2026-12 页面',
    '技术规格',
    '20 和 8 TOPS 两种算力档；功耗为典型值',
  ),
  src(
    'a200doc',
    '全爱科技',
    'ATLAS200I DK A2-V2 技术白皮书',
    cann + 's/ascendstatic/lst/files/pdf/All_Love_Technology_Atlas200I_Technical_White_Paper.pdf',
    'A2-V2',
    'PDF p.5',
    '套件中的 Atlas 200I A2 模块集成 310B',
    '整机商文档',
  ),
  src(
    'da1',
    vendor,
    'Communications of Huawei Research · Ascend',
    orig + '6ca306adab0a4852bacffce25f5573ec.pdf',
    '2022-06',
    '表 5、§4.1、图 18–20、量产回顾',
    '首版 910 封装、互联及 TDP，310 推理定位、每核末级缓存带宽与年份',
    '厂商论文',
  ),
  src(
    'h83',
    vendor,
    '华为技术 · 第 83 期',
    orig + '16e454a6db99405383c30ddabe33e534.pdf',
    '第 83 期',
    'PDF p.10',
    '初代昇腾 310 的 INT8 规格与 8 W 功耗',
  ),
  src(
    'hy19',
    vendor,
    '华为 2019 年年度报告',
    'https://www-file.huawei.com/dam/asset/view/73ae04576aa24d37bc9977418506f265.pdf',
    '2019 年报',
    'PDF p.36',
    '初代 910 达到规格算力时的功耗',
  ),
  reviewedSource(
    'cm1',
    '华为云',
    'Serving Large Language Models on Huawei CloudMatrix384',
    'https://arxiv.org/pdf/2506.12708v1',
    'arXiv:2506.12708v1',
    '§3.3.1、图 3、表 1',
    'CloudMatrix384 所用双 Die 910C 配置；部分数字仅见于 v1',
    '原始论文',
  ),
  src(
    'cm',
    '华为云',
    'Serving Large Language Models on Huawei CloudMatrix384 · 修订稿',
    'https://arxiv.org/pdf/2506.12708',
    'arXiv:2506.12708 · 2026-12 快照',
    '§3.3.1、图 3',
    '修订稿使用 910 统称，保留双 Die 结构与精度说明',
    '原始论文',
  ),
  src(
    'adapt',
    'Zhou 等',
    'Adaptive Matrix Multiplication for Dynamic Shapes on Ascend NPUs',
    'https://arxiv.org/pdf/2608.10803',
    'arXiv:2608.10803',
    'PDF p.8 · Hardware、Software',
    '24 AI Core 910B，未写明具体后缀；GM→L1 为近似值',
    '原始论文',
  ),
  reviewedSource(
    'b2',
    'npj Heritage Science',
    'TongGuOCR: a layout-aware and token-augmented OCR framework for Chinese historical documents',
    'https://www.nature.com/articles/s40494-026-03097-z_reference.pdf',
    '2026 · DOI 10.1038/s40494-026-03097-z',
    'PDF 第 7 页 · Implementation details',
    '单卡 64 GB HBM 与 PyTorch 版本',
    '原始论文',
  ),
  reviewedSource(
    'b2-paper',
    'Zhou 等',
    'TongGuOCR: A Layout-Aware and Token-Augmented OCR MLLM for Chinese Historical Documents',
    'https://arxiv.org/pdf/2608.07917v3#page=10',
    'arXiv:2608.07917v3 · 2026-12-09',
    '第 10 页 §4.3 · Implementation Details',
    '同一项工作的预印本。8 颗 910B2，每颗 64 GB HBM，Python 3.11.13、PyTorch 2.7.1。',
    '原始论文',
  ),
  reviewedSource(
    'b4',
    'OpenReview',
    'Parallel Scan on Ascend AI Accelerators',
    'https://openreview.net/pdf?id=wPepcNWMhs',
    'OpenReview wPepcNWMhs',
    '图 1、第 16 页图 8 及 MCScan 实验',
    '910B 架构与 910B4 的 20 AI Core 配置',
    '原始论文',
  ),
  reviewedSource(
    'b4-paper',
    'Wróblewski 等',
    'Parallel Scan on Ascend AI Accelerators · 修订稿',
    'https://arxiv.org/pdf/2505.15112v2#page=8',
    'arXiv:2505.15112v2 · 2026-01-02',
    '第 3–4 页 §3、图 3.1，第 8 页 §6、图 6.1',
    '同一论文修订稿。910B 架构中的数据交换路径，910B4 实验平台的计算单元与理论显存带宽。',
    '原始论文',
  ),
]

const gather950 =
  '950PR / DT 的 HcclAllGather 列出 uint8、float8-e4m3、float8-e5m2、float8-e8m0 和 HiFloat8。仅传输，未规定 E4M3 的特殊值语义或 MX 分块协议。'
const reduce = fact(
  'HcclAllReduce · CANN 9.1.X',
  '950PR / DT 和 Atlas A2 / A3 的 dataType 未列 uint8、FP8 或 HiFloat8。支持 bfp16 求和，prod 排除 bfp16 和 int16。不能据字节传输推断原生分块规约。',
  'hcclallreduce',
)
const byteGather = fact(
  'HcclAllGather · CANN 9.1.X',
  '仅当平台确属 Atlas A2 / A3，传输列表包含 uint8，未列 8 位浮点类型。封装字节时需自行约定编码与缩放因子。',
  'hcclallgather',
)
const packedWeight = fact(
  'CANN 9.1.X · INT4Pack',
  'Atlas A2 / A3 的 aclnnWeightQuantBatchMatmulV2 在 FRACTAL_NZ 分组反量化时要求 INT4Pack，激活与权重均不转置，组长 64 或 128，K 对齐组长、N 对齐 64，输出不能为 INT8。',
  'asc-weight',
)
const hccl = fact(
  'HCCL · CANN 9.1.X',
  '通信域资源管理接口覆盖 Atlas A2、A3 与 950PR / DT。集合通信还要匹配驱动、网络和拓扑。',
  'hccl',
)
const api = 'Ascend C · CANN 9.1.0 beta2'
const symbols: Record<string, string> = {
  fp16: 'FP16',
  bf16: 'BF16',
  int8: 'INT8',
  int4: 'INT4',
  fp32: 'FP32',
  hifloat8: 'HiF8',
  e4m3fn: 'E4M3FN',
  e5m2: 'E5M2',
}
function tensor(format: string, group: 'A2' | '310P' | '950', input?: string): Support {
  const int = format.startsWith('int')
  const output = int ? 'INT32' : 'FP32'
  const symbol = symbols[format]
  const subject =
    group === '950' ? '950PR / DT' : group === '310P' ? 'Atlas 推理系列 AI Core' : 'Atlas A2 / A3 或 200I A2'
  const detail =
    group === '950'
      ? '表 7 列出无缩放操作。矩阵写回后可以再经 Fixpipe 做格式转换。'
      : '限该系列 AI Core 的无偏置 Mmad，取 CANN 精度组合表中的一种路径。'
  return cap(
    format,
    'matrix',
    subject + ' · ' + detail,
    group === '950'
      ? ['mmad', 'da3', 'asc-c-mmad', 'asc-c-tensor-mmad']
      : group === '310P'
        ? ['mmad', 'atlas']
        : ['mmad', 'a2map'],
    {
      operation: '矩阵乘加',
      instruction: 'Mmad',
      software: api,
      input: input ?? symbol + ' × ' + symbol,
      output,
      acc: output,
      layout:
        'A2 / B2 起址按 512 B 对齐，CO1 按 256 元素对齐。M=1 默认 GEMV，左矩阵按 ND 排布，通常路径为 ZZ',
    },
  )
}
const aclnn = 'CANN 9.1.X · aclnn'
const fp32Add = cap(
  'fp32',
  'native',
  'Ascend C 的 Add 支持 float 逐元素加法。Atlas 推理系列限 AI Core，单独的 Vector Core 不适用。',
  ['asc-add', 'atlas'],
  {
    software: 'Ascend C · CANN 9.1.X',
    operation: '向量加法',
    instruction: 'Add',
    input: 'FP32 + FP32',
    output: 'FP32',
  },
)
const doubleAdd = cap(
  'fp64',
  'conditional',
  '算子接口允许 DOUBLE 输入和输出。内部计算精度及执行单元未说明，无法据此推算双精度吞吐。',
  ['asc-aclnn-add'],
  {
    operation: '逐元素加法',
    software: aclnn,
    instruction: 'aclnnAdd',
    input: 'DOUBLE + DOUBLE，alpha = 1',
    output: 'DOUBLE',
    layout: 'ND，最多 8 维',
  },
)
const doubleCast = cap(
  'fp64',
  'conditional',
  'nnopbase 的 Cast 接受 DOUBLE 张量，也允许将 DOUBLE 设为目标类型。只确认软件类型转换接口，舍入规则与硬件实现未披露。',
  ['asc-cast'],
  { software: 'CANN 9.1.X · nnopbase', operation: '张量类型转换', instruction: 'Cast', layout: 'ND' },
)
function fp32Cube(group: 'A2' | '950'): Support {
  const support = tensor('fp32', group)
  return {
    ...support,
    detail:
      '关闭 HF32 模式后，Mmad 对 float 输入执行常规 FP32 矩阵乘。开启该模式会在乘法前将两侧输入舍入到 HF32。',
    instruction: 'SetHF32Mode(HF32Mode::DISABLE) → Mmad',
    software: 'Ascend C · Mmad 9.1.0 beta2 / SetHF32Mode 9.1.X',
    refs: [...support.refs, ...refs('asc-hf32', ...(group === '950' ? ['asc-c-hf32'] : []))],
  }
}
const cardA2 = [...['fp16', 'bf16', 'int8', 'int4'].map((id) => tensor(id, 'A2')), fp32Cube('A2')]
// Atlas 800 model 9000 links the original SoC to the training-series table.
// These are input constraints on Mmad, not chip-wide exclusions.
const first910Refs = ['mmad', 'atlas', 'asc-910-accml', 'asc-910-atlas']
const first910Matrix = [
  ...['fp16', 'int8'].map((format) =>
    cap(
      format,
      'matrix',
      format === 'fp16'
        ? 'Atlas 训练系列的 Mmad 支持两个 FP16 输入。表 4 推荐使用 FP32 输出，也列出有精度限制的 FP16 输出。'
        : 'Atlas 训练系列的 Mmad 支持两个有符号 INT8 输入，结果为 INT32。',
      [...first910Refs, 'da1'],
      {
        operation: '矩阵乘加',
        instruction: 'Mmad',
        software: api,
        input: format === 'fp16' ? 'FP16 × FP16' : 'INT8 × INT8',
        output: format === 'fp16' ? 'FP32 或 FP16' : 'INT32',
      },
    ),
  ),
  ...mmadLimits(4),
]

// Each table enumerates the allowed input pairs for a specific product group.
// Keep the 200I A2 and 310P independent of the 910B/C benchmark rules.
function mmadLimits(table: 4 | 5 | 6): Support[] {
  const profile = {
    4: {
      group: '初代昇腾 910 所在的 Atlas 训练系列',
      inputs: 'FP16、INT8 和 UINT8',
      sources: first910Refs,
    },
    5: {
      group: 'Atlas 300I Pro（310P）的 AI Core',
      inputs: 'FP16、INT4、INT8 和 UINT8',
      sources: ['mmad', 'atlas', 'a300'],
    },
    6: {
      group: 'Atlas 200I A2 模块',
      inputs: 'FP16、BF16、FP32、INT4 和 INT8',
      sources: ['mmad', 'atlas', 'a200doc'],
    },
  }[table]
  const excluded = ['e4m3fn', 'e5m2', 'hifloat8', 'mxfp8', 'e2m1', 'e1m2', 'mxfp4']
  if (table !== 6) excluded.unshift('bf16')
  return excluded.map((format) =>
    cap(
      format,
      'no',
      `${profile.group}适用 Mmad 表 ${table}。该表允许的输入类型为 ${profile.inputs}。此限制仅针对本版接口，不涉及存储、转换或软件模拟。`,
      profile.sources,
      {
        operation: '矩阵乘加输入',
        instruction: 'Mmad',
        software: api,
        input: symbols[format] ?? format.toUpperCase(),
      },
    ),
  )
}
// CANN Bench explicitly names 910B / 910C. Do not extend these exclusions to the 200I A2.
const limits910 = [
  ...['e4m3fn', 'e5m2', 'hifloat8'].map((format) =>
    cap(
      format,
      'no',
      'Atlas A2 / A3 的 Mmad 表 6、8（在线版表 9、10）仅列 FP16、BF16、FP32、INT4 和 INT8。CANN Bench 对 910B / 910C 还明确排除此算子输入。动态分块量化的 INT8 输出另计。',
      ['cann-soc', 'asc-block', 'mmad', 'asc-c-mmad'],
      { software: api, instruction: 'Mmad', operation: '矩阵乘加输入', input: symbols[format] },
    ),
  ),
  ...['mxfp8', 'mxfp4'].map((format) =>
    cap(
      format,
      'no',
      'CANN Bench 明确排除 910B / 910C 的该分块格式。带缩放的 Mmad 限 950PR / DT，SGLang 也将 A2 / A3 的 ModelSlim 线性层标为不支持。',
      ['cann-soc', 'mmad', 'asc-sgl-mx'],
      { software: api, operation: '分块缩放矩阵乘', instruction: 'Mmad', input: format.toUpperCase() },
    ),
  ),
  ...['e2m1', 'e1m2'].map((format) =>
    cap(
      format,
      'no',
      'CANN Bench 排除 910B / 910C 的 FP4 算子输入。AMCT 也区分这两种 FP4 编码与 INT4，4 位整数矩阵乘不能用于证明 FP4 支持。',
      ['cann-soc', 'asc-amct', 'mmad'],
      { software: api, operation: 'FP4 矩阵乘', instruction: 'Mmad', input: format.toUpperCase() },
    ),
  ),
  cap(
    'e8m0',
    'no',
    '910B / 910C 的 CANN Bench 规则明确排除以 E8M0 作为 MX 缩放因子的输入。仅指计算路径，未限制按字节保存数据。',
    ['cann-soc', 'mmad'],
    { software: api, operation: '分块缩放矩阵乘', instruction: 'Mmad', scale: 'E8M0' },
  ),
]
const a16w4 = {
  operation: '权重反量化与矩阵乘',
  software: aclnn,
  instruction: 'aclnnWeightQuantBatchMatmulV2',
  output: '与激活类型相同',
  layout: '权重按 ND 排布，末维为偶数',
}
function dynamicBlock(format: 'int8' | 'e4m3fn' | 'e5m2' | 'hifloat8'): Support {
  const int = format === 'int8'
  const mode = format === 'hifloat8' ? 'round' : 'rint'
  return cap(
    format,
    'conditional',
    (int ? 'Atlas A2 / A3 的此接口只输出 INT8。' : '950 的此接口输出 8 位浮点数。') +
      '舍入参数设为 ' +
      mode +
      '，每块另存 FP32 缩放因子。',
    ['asc-block'],
    {
      software: aclnn,
      operation: '动态分块量化',
      instruction: 'aclnnDynamicBlockQuant',
      input: 'FP16 或 BF16',
      output: symbols[format],
      layout: int ? 'ND，2 或 3 维' : 'ND，2 维',
      scale: int ? '固定 1 × 128 分块' : '块高 1、128、256 或 512，块宽 64、128、192 或 256',
    },
  )
}
const fp8pair = 'E4M3FN 或 E5M2，两侧可交叉组合'
const mx4 = mx950('mxfp4')
// Keep the beta2 load-and-compute sequence separate from the newer MmadMx layout.
const beta2MxLayout =
  'ScaleA 为 16×2（ZZ），ScaleB 为 2×16（NN）。A2 / B2 起址按 512 B 对齐，CO1 按 256 元素对齐'
const mxWeight = {
  ...a16w4,
  input: 'FP16 或 BF16 激活 × E2M1 权重',
  scale: '沿 K 轴每 32 个权重共用一个 E8M0 缩放因子，形状 (⌈K/32⌉, N)，无零点',
  layout: '权重 ND 或 FRACTAL_NZ，末维为偶数。激活不转置，FRACTAL_NZ 权重也不可转置。',
}
const da3: Support[] = [
  doubleAdd,
  fp32Cube('950'),
  ...['fp16', 'bf16', 'int8', 'hifloat8'].map((id) => tensor(id, '950')),
  ...(['e4m3fn', 'e5m2', 'hifloat8'] as const).map(dynamicBlock),
  tensor('e4m3fn', '950', fp8pair),
  tensor('e5m2', '950', fp8pair),
  mx950('mxfp8'),
  mx4,
  excludedHiF4,
  cap(
    'e8m0',
    'conditional',
    'MXFP8 与 MXFP4 矩阵乘使用两组 E8M0 缩放因子，分别作用于左右矩阵。E8M0 只表示缩放因子。',
    mx950Sources,
    {
      operation: '分块矩阵乘的缩放因子',
      instruction: 'LoadData2DMX → Mmad',
      software: api,
      input: 'ScaleA、ScaleB 均为 fp8_e8m0_t',
      scale: mx4.scale,
      layout: beta2MxLayout,
    },
  ),
  ...['e1m2', 'e2m1'].map((format) =>
    cap(
      format,
      'conditional',
      '左右矩阵都要提供 E8M0 缩放因子。旧版 Mmad 表 7、9 和新版 MmadMx 表 4 均允许 E1M2 与 E2M1 同型或交叉相乘。这里列出旧版搬运和计算接口。',
      mx950Sources,
      {
        operation: '带缩放矩阵乘的元素输入',
        instruction: 'LoadData2DMX → Mmad',
        software: api,
        input: 'fp4x2_' + format + '_t，可在左侧或右侧，另一侧为 E1M2 或 E2M1',
        scale: mx4.scale,
        layout: beta2MxLayout,
        acc: 'FP32',
        output: 'FP32',
      },
    ),
  ),
  cap(
    'int4',
    'conditional',
    'A16W4 将 INT4 权重反量化后参与矩阵乘。这里取整张量量化的配置，不能当作 INT4 × INT4 的矩阵指令。',
    ['asc-weight'],
    {
      ...a16w4,
      input: 'FP16 或 BF16 激活 × INT4 权重',
      scale: '每张量一个缩放因子，与激活同类型，antiquantGroupSize = 0',
    },
  ),
  cap(
    'e8m0',
    'conditional',
    '在 A16W4 的 MX 路径中，FLOAT8_E8M0 用于反量化权重。该参数仅携带缩放因子，不充当矩阵元素。',
    ['asc-weight'],
    mxWeight,
  ),
  cap(
    'e2m1',
    'conditional',
    'A16W4 · MX 模式只量化权重，缩放参数为 FLOAT8_E8M0。与双低精度输入的 Mmad 分开。',
    ['asc-weight'],
    mxWeight,
  ),
  cap(
    'e2m1',
    'conditional',
    'A16W4 · G 模式以激活同类型的因子反量化，无零点，不能将这条路径当成 MX 或 NVFP4。',
    ['asc-weight'],
    {
      ...a16w4,
      operation: '分组权重反量化与矩阵乘',
      input: mxWeight.input,
      scale: '组长为 32 的倍数，范围 [32, K−1]，缩放因子与激活同类型',
      layout: 'FRACTAL_NZ 权重，末维为偶数，激活与权重均不转置',
    },
  ),
  ...['hifloat8', 'e4m3fn'].map((format) =>
    cap(
      format,
      'conditional',
      'A16W8 · C 模式，按输出通道反量化权重。该行不包含 E5M2，也不证明原生混合矩阵指令。',
      ['asc-weight'],
      {
        ...a16w4,
        operation: '按通道权重反量化与矩阵乘',
        input: 'FP16 或 BF16 激活 × ' + (format === 'hifloat8' ? 'HiFloat8' : 'E4M3FN') + ' 权重',
        scale: '(1, N) 或 (N,)，与激活同类型，无零点',
        layout: '权重 ND，激活不转置',
      },
    ),
  ),
  cap(
    'int4',
    'conditional',
    'A16W4 · G 模式。使用 FRACTAL_NZ 时的布局和转置限制与 Atlas A2 / A3 不同。',
    ['asc-weight'],
    {
      ...a16w4,
      operation: '分组 INT4 权重反量化与矩阵乘',
      input: 'FP16 或 BF16 激活 × INT4 权重',
      scale: '组长为 32 的倍数，范围 [32, K−1]',
      layout: mxWeight.layout,
    },
  ),
  cap(
    'e1m2',
    'no',
    '仅指无缩放矩阵乘。Mmad 表 7、9 要求 fp4x2_e1m2_t 配合缩放因子使用，另一侧可为 E1M2 或 E2M1。不能据此确认 HiFloat4 方案。',
    ['mmad'],
    { instruction: 'Mmad', software: api, operation: '无缩放矩阵乘' },
  ),
  cap(
    'e2m1',
    'no',
    '仅指独立无缩放 FP4 矩阵乘。表 7、9 中的 fp4x2_e2m1_t 限带缩放路径，不排除存储或转换。',
    ['mmad'],
    { instruction: 'Mmad', software: api, operation: '无缩放矩阵乘' },
  ),
  cap(
    'tf32',
    'matrix',
    '白皮书表 3-1 单列 TF32 Cube 峰值。未把它当作独立的 API 输入类型，也未断言与其他厂商舍入逐位等价。',
    ['da3'],
    { operation: 'Cube 矩阵计算' },
  ),
  ...['fp16', 'bf16', 'int8'].map((f) =>
    cap(f, 'native', '白皮书表 3-1 单列向量引擎算力，不能将 Cube 与 Vector 总量视为纯矩阵峰值。', ['da3'], {
      operation: 'Vector 计算',
    }),
  ),
  ...['fp16', 'bf16'].map((format) =>
    cap(
      format,
      'convert',
      '白皮书 §4.1.1 记录 Cube 结果写入向量缓冲区时的随路转换，可同时进行排布转换。该段未指定舍入规则。',
      ['da3'],
      {
        operation: 'L0C → Unified Buffer 回写',
        input: 'FP32',
        output: format.toUpperCase(),
        layout: '可从 NZ 转为 ND 或 DN',
      },
    ),
  ),
  cap(
    'fp32',
    'native',
    '白皮书按 Vector 核列出 FP32 峰值，Ascend C 的 Add 支持 float 向量加法。',
    ['da3', 'asc-add'],
    { operation: 'Vector 计算' },
  ),
  ...['hifloat8', 'e5m2', 'e8m0'].map((format) =>
    cap(format, 'conditional', gather950, ['hcclallgather', 'hcclallreduce'], {
      operation: '集合通信 · 仅传输',
      instruction: 'HcclAllGather',
      software: 'CANN 9.1.X · HCCL，AllReduce 未列该类型',
      input: format === 'hifloat8' ? 'hifloat8' : 'float8-' + format,
    }),
  ),
]
const da3soft = [
  fact(
    '分块矩阵乘 · Ascend C 在线版',
    'MmadMx 表 4 列出 950PR / DT 的 MXFP4 与 MXFP8。两侧分别沿 K 每 32 个元素共享一个 E8M0 缩放因子。E1M2 和 E2M1 可以交叉相乘，未采用 MXHiF4 的 64 元素分组。',
    'asc-c-mmadmx',
    'asc-c-types',
    'asc-c-tensor-mmad',
  ),
  fact(
    'CANN · Ascend C',
    '9.1.0 beta2 的 Mmad 表 7 和表 9 分列无偏置与带偏置组合。编译目标应匹配 950，逐算子核对支持表。',
    'mmad',
  ),
  hccl,
  fact('HcclAllGather · CANN 9.1.X', gather950, 'hcclallgather'),
  reduce,
  fact(
    'CANN 9.2.5',
    '公告列出 950PR / DT 多线程与 NDR 模式跨超节点通信问题的修复。Mmad 操作数组合仍按上列独立版本核对。',
    'cann925',
  ),
]
const soc = 'Ascend 950 Die'
const family = '昇腾 950'
const intro = '英文演讲明确了应用场景，所查一手资料没有逐字定义缩写的英文全称。'
const high = (dt: boolean): Device => {
  const suffix = dt ? '950DT' : '950PR'
  const reach = dt
    ? 'Decode（解码）与 Training（训练），也覆盖预填充'
    : 'Prefill（预填充）与 Recommendation（推荐推理）'
  const [n, mx4, fp8, fp16, tf32, vec16, vec32] = dt
    ? [36, 1946, 973, 486, 243, 60, 30]
    : [32, 1730, 865, 432, 216, 54, 27]
  const core = (format: string, value: number, mat = true) =>
    peak(
      format,
      value,
      mat,
      'da3',
      '表 3-1 · 单芯片 ' + (mat ? n + ' Cube' : n * 2 + ' Vector') + ' 档；未叠加其他单元，未计稀疏增益。',
    )
  return {
    id: 'ascend-' + suffix.toLowerCase(),
    updated: ascendMatrixChecked,
    name: '昇腾 ' + suffix,
    vendor,
    family,
    arch: 'davinci-3',
    chip: soc,
    variant: (dt ? '144' : '128') + ' GB · 芯片上限',
    aliases: ['Ascend ' + suffix],
    role: dt ? '大模型训练与推理' : '预填充与推荐',
    uses: dt ? ['训练', '推理'] : ['推理'],
    status: '已发布',
    date: '2025-09-18',
    summary:
      (dt
        ? '950DT 用 HiZQ 2.0 提升容量和访存带宽，面向逐词解码的 KV Cache 读取及模型训练。'
        : '950PR 采用 HiBL 1.0，面向并行处理长提示词和推荐负载。上市的 Atlas 350 使用其中的 112 GB 档。') +
      '两者共用 950 Die。此处展示白皮书单芯片上限，各项最大值不保证在同一张板卡同时实现。',
    memory: dt ? 144 : 128,
    memoryType: dt ? 'HBM · HiZQ 2.0' : 'HBM · HiBL 1.0',
    bandwidth: dt ? 4000 : 1600,
    bus: 'PCIe 5.0 ×16',
    link: '灵衢 UB 2.0',
    duplexGBs: 2016,
    specs: [
      fact('命名证据', suffix.slice(3) + ' 聚焦 ' + reach + '。' + intro, 'hc25', 'hc25en', 'da3'),
      fact('封装', '双 Die Chiplet，UMA 地址空间，存在局部亲和性。', 'da3'),
      fact('首次公布', '2025-09-18 公布 950PR 与 950DT 规划。', 'hc25'),
      dt
        ? fact(
            '时间口径',
            '2026-09-17 对应搭载 950DT 的超节点上市活动。2026-12-25 深圳龙岗 950DT 千卡集群上线。单颗芯片首批交货时间未确认。',
            'pod',
            'dt-live',
          )
        : fact(
            '时间口径',
            '2026-03-20 对应首批 Atlas 350 标卡上市。未据此推断 128 GB 具体板卡上市日。',
            'a350launch',
          ),
    ],
    compute: [
      fact(
        '计算单元',
        dt ? '36 / 32 / 28 Cube，各配 72 / 64 / 56 Vector' : '32 / 28 Cube，分别配 64 / 56 Vector',
      ),
      fact(
        'Cube 分档 · 单芯片',
        dt
          ? '按 36 / 32 / 28 核顺序，MXFP4 为 1946 / 1730 / 1513，MXFP8 为 973 / 865 / 756，BF16 为 486 / 432 / 378，TF32 为 243 / 216 / 189 TFLOP/s。未绑定具体容量。'
          : '按 32 / 28 核顺序，MXFP4 为 1730 / 1513，MXFP8 为 865 / 756，BF16 为 432 / 378，TF32 为 216 / 189 TFLOP/s。均未叠加 Vector。',
        'da3',
      ),
      fact(
        'AI CPU',
        dt
          ? 'Linx816，列有 8 核 16 线程与 6 核 12 线程两档。'
          : 'Linx816，列有 8 核 16 线程、6 核 12 线程和 4 核 8 线程三档。',
        'da3',
      ),
      fact(
        'MXFP4 口径',
        dt
          ? '36 核档 Cube 1946 TFLOPS，计入 Vector 后为 2007 TFLOPS。'
          : '32 核档 Cube 1730 TFLOPS，计入 Vector 后为 1784 TFLOPS。',
      ),
      fact(
        'MXFP8 口径',
        dt
          ? 'Cube 973 TFLOPS，Cube + Vector 为 1034 TFLOPS。'
          : 'Cube 865 TFLOPS，Cube + Vector 为 919 TFLOPS。',
      ),
    ],
    storage: [
      fact(
        '容量和带宽档',
        dt
          ? '144 / 96 GB，白皮书列带宽 4 TB/s。容量档与三种核数未逐一对应。'
          : '128 / 112 GB，带宽 1.6 / 1.4 TB/s。',
        'da3',
      ),
      fact('片上缓冲', '每 AI Core 的 L1 与 Unified Buffer 各 512 KB，L0A / L0B 各 64 KB，L0C 为 256 KB。'),
      fact('L2', dt ? '128 MB' : '128 / 112 MB'),
      fact('ECC', '在线纠错、巡检和行隔离'),
    ],
    network: [
      fact('灵衢带宽', '18 个 ×4 端口，单 lane 112 Gb/s。表列聚合双向 2016 GB/s，出框受光模块限制。'),
      fact('复用', 'PCIe 双向 128 GB/s 与 UB 复用 4 个端口，UBoE 2 × 400 Gb/s 另复用 2 个端口，不宜相加。'),
    ],
    peaks: [
      core('mxfp4', mx4),
      ...['mxfp8', 'hifloat8', 'fp8', 'int8'].map((id) => core(id, fp8)),
      core('fp16', fp16),
      core('bf16', fp16),
      core('tf32', tf32),
      core('fp32', vec32, false),
      core('fp16', vec16, false),
      core('bf16', vec16, false),
      core('int8', vec16, false),
    ],
    support: da3,
    software: da3soft,
    refs: refs(
      'da3',
      'hc25',
      'asc-product-map',
      dt ? 'pod' : 'pr',
      dt ? 'hc26' : 'a350launch',
      ...(dt ? ['dt-live'] : []),
    ),
    evidence: {
      date: refs('hc25'),
      status: refs(dt ? 'pod' : 'a350launch', 'asc-product-map'),
      chip: refs('hc25'),
      bus: refs('da3'),
      link: refs('da3'),
      memory: refs('da3'),
      bandwidth: refs('da3'),
      memoryType: refs('hc25'),
      duplexGBs: refs('da3'),
    },
  }
}

const atlas350: Device = {
  id: 'atlas-350',
  updated: ascendMatrixChecked,
  evidence: {
    date: refs('a350launch'),
    released: refs('a350launch'),
    launch: refs('a350launch'),
    status: refs('a350launch'),
    chip: refs('asc-product-map', 'hc25'),
    bus: refs('a350'),
    link: refs('a350'),
    memoryType: refs('a350'),
    memory: refs('a350'),
    power: refs('a350'),
    bandwidth: refs('a350'),
    duplexGBs: refs('a350'),
  },
  vendor,
  name: '昇腾 950PR',
  variant: 'Atlas 350 · 112 GB',
  family,
  arch: 'davinci-3',
  chip: soc,
  aliases: ['Atlas 350 加速卡', 'Ascend 950PR'],
  role: '数据中心推理',
  uses: ['推理'],
  status: '已上市',
  date: '2026-03-20',
  released: '2026-03-20',
  launch: '2026-03-20',
  summary:
    '搭载昇腾 950PR 的双宽 PCIe 标卡，用于推荐与多模态推理。PR 对应预填充与推荐场景，官方未逐字展开缩写。卡间带宽随互联拓扑变化。',
  memory: 112,
  memoryType: 'HBM',
  bandwidth: 1400,
  power: 600,
  bus: 'PCIe 5.0 ×16',
  link: '灵衢 UB',
  duplexGBs: 424,
  specs: [
    fact(
      '资料换版',
      '112 GB 来自 Atlas 350 历史页面摘录。原链接现显示 Atlas 150（84 GB）。上市公告确认 350 型号及日期，未据此推算容量。',
      'a350',
      'a350launch',
    ),
    fact('板型', '扩高、全长、双宽，最大功耗 ≤600 W', 'a350'),
  ],
  storage: [fact('内存', '112 GB HBM，1.4 TB/s，支持 ECC', 'a350')],
  network: [
    fact('双向聚合', '2 卡互联每卡 4 × x4，424 GB/s。4 卡全互联每卡 3 × x4，318 GB/s。', 'a350'),
    fact('主机接口', 'PCIe 5.0 ×16 双向 128 GB/s', 'a350'),
  ],
  compute: [
    fact(
      '芯片与整卡对照',
      '白皮书 28 Cube 档 MXFP4 为 1513 TFLOP/s，Cube + Vector 合计为 1561 TFLOP/s，与板卡页数值一致。此对照不单独证明本板启用核数。',
      'da3',
      'a350',
    ),
    fact(
      '整卡峰值',
      'MXFP4 为 1561 TFLOPS，MXFP8 / HiF8 / MXFP6 为 804 TFLOPS，FP16 / BF16 为 425 TFLOPS。产品页将 INT8 与 804 档合列，芯片白皮书以 TOPS 标注整数算力。整卡合计值不作为独立矩阵峰值。',
      'a350',
      'da3',
    ),
  ],
  software: da3soft,
  peaks: [],
  support: [
    ...da3.map((s) =>
      s.instruction?.includes('Mmad') ? { ...s, refs: [...s.refs, ...refs('a350launch')] } : s,
    ),
    cap(
      'mxfp6',
      'conditional',
      '标卡技术规格列出 mxFP6，所查 Mmad 类型表未明确对应的元素编码、指令和布局。仅采纳该卡产品级声明。',
      ['a350', 'mmad'],
      { operation: '整卡规格' },
    ),
  ],
  refs: refs('a350', 'a350launch', 'da3', 'hc25', 'asc-product-map'),
}

// One NPU installed in the liquid-cooled system. Do not divide aggregate performance by NPU count.
const atlas950: Device = {
  id: 'atlas-950-superpod-96',
  updated: ascendMatrixChecked,
  vendor,
  name: '昇腾 950DT',
  variant: 'Atlas 950 SuperPoD · 每颗 96 GB',
  aliases: ['Ascend 950DT', 'Atlas 950 SuperPoD 液冷超节点'],
  family,
  arch: 'davinci-3',
  chip: soc,
  role: '大模型训练与推理',
  uses: ['训练', '推理'],
  status: '已上市',
  launch: '2026-09-17',
  summary:
    'Atlas 950 液冷超节点最多搭载 1024 颗昇腾 950DT，每颗配备 96 GB 片上内存。上市时间指液冷超节点，芯片白皮书另列 144 GB 档。',
  memory: 96,
  memoryType: '片上内存',
  bandwidth: 4000,
  link: '灵衢 UB',
  specs: [
    fact(
      '上市时间',
      '华为在 2026 年 9 月 17 日的产业峰会上宣布液冷超节点上市，未单列该容量芯片的交付日期。',
      'pod',
    ),
    fact(
      '处理器',
      '产品对照表将 Atlas 950 液冷超节点列入 950DT 系列，NPU_ARCH 为 3510，具体 SoC 版本需在设备上查询。',
      'asc-product-map',
    ),
  ],
  storage: [
    fact(
      '每颗 NPU',
      '片上内存 96 GB，带宽最高 4.0 TB/s。系统另有 DDR 内存，容量不计入 NPU。',
      'asc-950-system',
    ),
  ],
  compute: [
    fact(
      '整机上限',
      'MXFP8 / FP8 / HiF8 为 1 EFLOPS，MXFP4 为 2 EFLOPS。厂商未列出此配置每颗 NPU 的独立峰值。',
      'asc-950-system',
    ),
  ],
  network: [fact('单柜互联', '单柜总互联带宽最高为 64 × 1.68 TB/s（双向）。', 'asc-950-system')],
  software: da3soft,
  peaks: [],
  support: da3.map((s) => ({ ...s, refs: [...s.refs, ...refs('asc-product-map')] })),
  refs: refs('asc-950-system', 'asc-product-map', 'pod', 'da3', 'hc25'),
  evidence: {
    launch: refs('pod'),
    status: refs('pod'),
    name: refs('asc-950-system', 'asc-product-map'),
    variant: refs('asc-950-system'),
    arch: refs('asc-product-map', 'da3'),
    chip: refs('asc-product-map', 'hc25'),
    memory: refs('asc-950-system'),
    memoryType: refs('asc-950-system'),
    bandwidth: refs('asc-950-system'),
    link: refs('asc-950-system'),
  },
}

const future: Device[] = (['960DT', '960PR', '970', '980'] as const).map((suffix, i) => ({
  id: 'ascend-' + suffix.toLowerCase(),
  name: '昇腾 ' + suffix,
  vendor,
  aliases: ['Ascend ' + suffix],
  family: '昇腾 ' + suffix.slice(0, 3),
  variant: '芯片规划',
  arch: i < 2 ? 'ascend-960' : 'ascend-' + suffix,
  status: '路线图',
  updated: i < 2 ? ascendMatrixChecked : reviewed,
  evidence: { status: refs('hc26'), date: refs(i === 2 ? 'hc25' : 'hc26'), expected: refs('hc26') },
  date: i === 2 ? '2025-09-18' : '2026-09-17',
  expected: ['2027 Q1 就绪', '2027 Q3 就绪', '2028 年规划', '2029 年规划'][i],
  role: '数据中心 AI',
  uses: [],
  summary:
    i === 0
      ? 'Ascend C 已列出 960DT 的 MXHiF4、MXFP4 和 MXFP8 矩阵路径。此处仅核对接口文档，未实测硬件。2027 年第一季度为规划就绪时间，发售与部署仍待确认。'
      : i === 1
        ? '960 系列在 2026 年路标中已拆分为 DT 与 PR。就绪时间属于规划，尚不能证明发售或规模部署。未将 960DT 的矩阵组合套用于 960PR。'
        : i === 2
          ? '2025 年全联接大会公布 970 规划。2026 年重申 2028 年推出，实际上市和单卡参数待确认。'
          : '2026 年全联接大会公布 980 规划。目标为 2029 年推出，实际上市和单卡参数待确认。',
  ...(i === 0 ? { compute: compute960DT } : {}),
  support:
    i === 0
      ? paths960DT
      : i === 1
        ? [
            cap(
              'hifloat4',
              'unknown',
              '2025 规划提及 960 系列将支持 HiF4。当前 MmadMx 表 3 仅点名 960DT，960PR 仍待单独核实。',
              ['hc25', 'hc26', 'asc-c-mmadmx'],
            ),
          ]
        : [],
  peaks: [],
  software: [],
  refs: refs('hc26', ...(i < 3 ? ['hc25'] : [])),
}))

const paper = (key: string, title: string, id: string, section: string, scope: string) =>
  src(
    key,
    'arXiv · 作者原文',
    title,
    'https://arxiv.org/pdf/' + id,
    'arXiv:' + id,
    section,
    scope,
    '原始论文',
  )
huaweiSources.push(
  paper(
    'turbo',
    'TurboGR: An Accelerated Training System for Large-Scale Generative Recommendation',
    '2605.13433',
    '表 1、附录 A',
    '910B1 64 GB 实验集群',
  ),
  paper(
    'b12',
    'SWE-Critix: Post-Training Generalist Verifiers for Assessing Coding-Agent Trajectories',
    '2610.13356',
    'PDF pp.2–3',
    'A2 节点中的 910B1 / B2',
  ),
  paper(
    'dual',
    'DualMap: Enabling Both Cache Affinity and Load Balancing for Distributed LLM Serving',
    '2602.06502',
    'PDF p.8',
    '910B3 与 910B4 实验显存及部署精度',
  ),
  paper(
    'spmm',
    'AscSpMM: Efficient SpMM on Ascend NPUs via Pipelined Vector-Cube Collaboration',
    '2611.11823',
    'PDF pp.6–7',
    '910B3 与 A100-SXM4 的配置表',
  ),
  paper(
    'mc',
    'Exploiting Multicast for Accelerating Collective Communication',
    '2605.22428',
    'PDF p.9',
    '双机 8 卡 910B4 组网环境',
  ),
)
// Keep each measured configuration next to its own sources. A suffix identifies
// the hardware, independent of display order or the chip's software version name.
const bInfo = [
  {
    part: '910B1',
    documentedBy: '2025-09',
    dateSource: 'asc-b-mindvl',
    mem: 64,
    bandwidth: 1800,
    cube: 24,
    vector: 48,
    cores: ['asc-b-cores'],
    bandwidthRefs: ['asc-b-mindvl'],
    storageNote: 'MindVL 表 10 列出 910B1 的 64 GB HBM 和 1800 GB/s 带宽。',
    paperRefs: ['turbo'],
    work: 'TurboGR',
    blurb: '基于 32–128 颗 910B1 训练生成式推荐模型，研究 HSTU 和 FuXi 的可扩展性。',
  },
  {
    part: '910B2',
    documentedBy: '2024-11',
    dateSource: 'asc-b2-accellm',
    mem: 64,
    bandwidth: 1800,
    cube: 24,
    vector: 48,
    cores: ['asc-b-cores', 'asc-b2-bench'],
    bandwidthRefs: ['asc-b-mindvl', 'asc-b2-accellm'],
    storageNote: 'MindVL 表 10 给出 1800 GB/s，与 AcceLLM 表 1 的 1.8 TB/s 一致。这里采用十进制单位。',
    paperRefs: ['b2', 'b2-paper'],
    work: 'TongGuOCR',
    blurb: '研究古籍 OCR 微调。论文记录了 8 颗 910B2、Python 3.11.13 与 PyTorch 2.7.1 的 NPU 环境。',
  },
  {
    part: '910B3',
    documentedBy: '2026-02',
    dateSource: 'dual',
    mem: 64,
    bandwidth: 1600,
    cube: 20,
    vector: 40,
    cores: ['asc-b3-pdlp'],
    bandwidthRefs: ['spmm'],
    storageNote: 'AscSpMM 表 I 列出 910B3 的 HBM 带宽为 1600 GB/s。',
    paperRefs: ['dual'],
    work: 'DualMap',
    blurb: '用 64 GB 910B3 部署 FP16 的 Qwen2.5-14B，每实例占一颗 NPU。',
  },
  {
    part: '910B4',
    documentedBy: '2026-02',
    dateSource: 'dual',
    mem: 32,
    bandwidth: 800,
    cube: 20,
    vector: 40,
    cores: ['b4-paper', 'b4'],
    bandwidthRefs: ['b4-paper', 'b4'],
    storageNote: 'MCScan 论文给出的 910B4 理论峰值为 800 GB/s，实际吞吐量取决于算子和数据规模。',
    paperRefs: ['dual'],
    work: 'DualMap',
    blurb: '用 32 GB 910B4 部署 FP16 的 Qwen2.5-7B，每实例占一颗 NPU。',
  },
]
const bVariants: Device[] = bInfo.map(
  ({
    part,
    documentedBy,
    dateSource,
    mem,
    bandwidth,
    cube,
    vector,
    cores,
    bandwidthRefs,
    storageNote,
    paperRefs,
    work,
    blurb,
  }) => {
    const scope = 'CANN 文档以整机产品组为条件。'
    const hasA2Paper = part === '910B1' || part === '910B2'
    return {
      id: 'ascend-' + part.toLowerCase(),
      updated: reviewed,
      modelDocumentedBy: '2022-11-24',
      documentedBy,
      specs: [
        fact(
          '系列项目记录',
          '2023-12-18，琶洲算谷·沙溪智算中心签约公告提到了昇腾 910B，未说明芯片后缀和容量。',
          'asc-b-project',
        ),
        fact(
          '时间口径',
          '2022 年 11 月的 Ascend PyTorch 源码已列出 ' +
            part +
            ` 版本名。另有 ${documentedBy} 的论文记录了 ${mem} GB 配置。两项资料均未给出首发日。`,
          'asc-soc-2022',
          dateSource,
        ),
      ],
      name: '昇腾 910B',
      vendor,
      variant: part + ' · ' + mem + ' GB',
      aliases: ['Ascend ' + part, '昇腾 ' + part, 'Ascend 910B'],
      family: '昇腾 910',
      arch: 'davinci-b',
      chip: 'Ascend ' + part,
      role: '数据中心训练与推理',
      uses: ['训练', '推理'],
      status: '已部署',
      summary:
        part +
        ' 在论文中的配置为 ' +
        mem +
        ' GB。' +
        blurb +
        ' 910B 各后缀的核数和带宽有差异，比较时请核对具体后缀。',
      memory: mem,
      memoryType: 'HBM',
      bandwidth,
      link: part === '910B4' ? 'HCCS' : undefined,
      compute: [
        fact('AI Core', `${part} 有 ${cube} 个 Cube 单元和 ${vector} 个 Vector 单元。`, ...cores),
        ...(part === '910B2'
          ? [
              fact(
                'FP16 峰值差异',
                'MindVL 表 10 的 910B2 一列为 376 TFLOPS，AcceLLM 表 1 给出 400 TFLOPS。两篇论文没有说明差异原因，算力对比暂不采用单一值。',
                'asc-b-mindvl',
                'asc-b2-accellm',
              ),
            ]
          : []),
      ],
      storage: [fact('显存带宽', storageNote, ...bandwidthRefs)],
      software: [
        fact(
          'Ascend C',
          scope +
            '在 Atlas A2 / A3 上使用 CANN 9.1.0 beta2 时可对照 Mmad 表 6。npu-smi 的芯片名不能替代平台型号。',
          'mmad',
          'a2map',
          ...(hasA2Paper ? ['b12'] : []),
        ),
        hccl,
        byteGather,
        packedWeight,
        reduce,
        ...(part === '910B3'
          ? [
              fact(
                'AscSpMM 实验栈',
                'CANN 8.5.0、CCE clang 15.0.5、torch_npu 2.9.0、MindSpore 2.7.2。',
                'spmm',
              ),
            ]
          : []),
      ],
      research: [fact(work, blurb, ...paperRefs)],
      support: [...cardA2, fp32Add, doubleAdd, dynamicBlock('int8'), ...limits910],
      network:
        part === '910B4'
          ? [
              fact(
                '双机实验',
                '每机 8 颗 NPU，HCCS 全互联，每链路 56 GB/s（原文未说明方向）。跨机经 RoCE，每端口发送带宽 200 Gb/s。',
                'mc',
              ),
            ]
          : [],
      peaks:
        part === '910B3'
          ? [peak('fp16', 313, true, 'spmm', 'AscSpMM 所列 910B3 单卡 FP16 峰值；无稀疏加成说明。')]
          : [],
      refs: refs(
        ...paperRefs,
        'hc25',
        ...new Set([...cores, ...bandwidthRefs]),
        ...(hasA2Paper ? ['b12'] : part === '910B4' ? ['mc'] : []),
      ),
      evidence: {
        modelDocumentedBy: refs('asc-soc-2022'),
        documentedBy: refs(dateSource),
        status: refs(dateSource),
        chip: refs('asc-soc-2022'),
        ...(part === '910B4' ? { link: refs('mc') } : {}),
        memory: refs(...paperRefs, ...(hasA2Paper ? ['b12', ...bandwidthRefs] : [])),
        memoryType: refs(...paperRefs),
        bandwidth: refs(...bandwidthRefs),
      },
    }
  },
)

const edge: Device[] = [
  [12, 20, 25, 96, 4266, 0x42],
  [8, 20, 24.5, 64, 4266, 0x43],
  [4, 20, 23.2, 64, 4266, 0x48],
  [4, 8, 21, 64, 3200, 0x44],
].map(([memory, tops, power, bits, rate, board]) => {
  const boardId = '0x' + board.toString(16)
  const spec = (format: string, value: number) =>
    peak(format, value, true, 'a200', '单模块 AI 算力标称值，未分列累加类型或疏密。')
  return {
    id: 'ascend-310b-' + memory + 'g-' + tops + 't',
    updated: reviewed,
    documentedBy: '2024-11-29',
    evidence: {
      documentedBy: refs('asc-200-guide'),
      status: refs('asc-200-guide'),
      bus: refs('asc-200-guide'),
      chip: refs('asc-product-map'),
      power: refs('asc-200-guide'),
      memory: refs('asc-200-guide'),
      memoryType: refs('asc-200-guide'),
    },
    vendor,
    name: '昇腾 310B',
    aliases: ['Atlas 200I A2', 'Ascend 310B', 'Atlas 200I A2 Board ID ' + boardId],
    family: '昇腾 310',
    chip: 'Ascend 310B',
    arch: 'davinci-edge',
    variant: '200I A2 · ' + memory + ' GB · ' + tops + ' TOPS',
    status: '有公开记录',
    role: '边缘推理',
    uses: ['推理'],
    summary:
      'Atlas 200I A2 加速模块内置 310B，面向机器视觉和边缘设备。4 GB 有两种算力档，功耗均为整个模块的典型值。',
    memory,
    memoryType: 'LPDDR4X',
    power,
    bus: 'PCIe Gen3 · 可配置',
    specs: [
      fact('Board ID', boardId, 'asc-200-guide'),
      fact(
        '形态',
        'Atlas 200I A2 加速模块，接口按板级 SerDes 配置复用。PCIe 与其他协议共用 Macro0 时最高为 Gen2。',
        'asc-200-guide',
      ),
      fact(
        '典型功耗',
        '用户指南表 3-1 按容量分档，本模块为 ' +
          power +
          ' W。' +
          (tops === 20 ? '产品概览将 20 TOPS 档统一列作 25 W。' : ''),
        'asc-200-guide',
        'a200',
      ),
    ],
    storage: [
      fact('内存接口', bits + ' bit，' + rate + ' Mb/s，支持 ECC。', 'asc-200-guide'),
      fact(
        '理论带宽估算',
        bits +
          ' bit × ' +
          rate +
          ' Mb/s ÷ 8 = ' +
          (bits * rate) / 8000 +
          ' GB/s。按内存接口推算，未计协议开销，不作为实测带宽。',
        'asc-200-guide',
      ),
    ],
    compute: [
      fact(
        'AI Core 与 CPU',
        '1 个 DaVinci V300 AI Core 和 4 个 TaiShan V200M 处理器核，主频分别为 ' +
          (tops === 20 ? '1.224 与 1.6' : '0.5 与 1.0') +
          ' GHz。',
        'asc-200-guide',
      ),
    ],
    support: [
      ...cardA2.map((c) => ({
        ...c,
        detail: '限 Atlas 200I A2，Mmad 表 6 的无偏置路径。' + (c.format === 'fp32' ? c.detail : ''),
        refs: [...c.refs.filter((r) => r !== 'v-a2map'), ...refs('a200doc')],
      })),
      ...mmadLimits(6),
      fp32Add,
      doubleCast,
    ],
    software: [fact('Ascend C', api + '，按 200I / 500 A2 推理产品查表。', 'mmad')],
    peaks: [spec('int8', tops), spec('fp16', tops / 2)],
    refs: refs('a200', 'a200doc', 'atlas', 'asc-200-guide', 'asc-product-map'),
  }
})
const cmNote = 'CloudMatrix384 论文 v1 §3.3.1，单封装双 Die 稠密吞吐近似值。修订稿省略此数。'
export const huaweiDevices: Device[] = [
  high(false),
  high(true),
  atlas350,
  {
    id: 'atlas-150',
    updated: ascendMatrixChecked,
    vendor,
    name: '昇腾 950PR',
    variant: 'Atlas 150 · 84 GB',
    family,
    arch: 'davinci-3',
    chip: 'Ascend 950PR',
    aliases: ['Atlas 150 加速卡', 'Ascend 950PR'],
    role: '数据中心推理',
    uses: ['推理'],
    status: '有公开记录',
    documentedBy: reviewed,
    summary:
      'Atlas 150 是搭载昇腾 950PR 的 84 GB PCIe 推理卡。同址旧资料中的 Atlas 350 为另一型号。日期仅为核读日，未确认首发或出货时间。',
    memory: 84,
    memoryType: 'HBM',
    bandwidth: 1400,
    bus: 'PCIe 5.0 ×16',
    power: 600,
    link: '灵衢 UB',
    duplexGBs: 424,
    specs: [fact('板卡上限', '扩高、全长、双宽，被动散热，最大功耗 ≤600 W。HBM 支持 ECC。', 'a150')],
    network: [
      fact(
        '双向聚合',
        '2 卡每卡 4 × x4 UB，双向 424 GB/s。4 卡全互联每卡 3 × x4，双向 318 GB/s。PCIe 主机侧双向 128 GB/s。',
        'a150',
      ),
    ],
    compute: [
      fact(
        '整卡理论值',
        'MXFP4 1561 TFLOPS，MXFP8 / HiF8 804 TFLOPS，INT8 804 TOPS，FP16 / BF16 425 TFLOPS。未按稠密与稀疏或执行单元拆分，暂不参与矩阵峰值排名。',
        'asc-150-board',
      ),
      fact(
        '芯片路径',
        '型号专页确认搭载昇腾 950PR。矩阵输入与输出按 Ascend C 的 950PR 组合表列出，整卡可用性仍取决于实际环境，未做实机测试。',
        'asc-150-board',
        'asc-c-mmad',
        'asc-c-mmadmx',
      ),
    ],
    software: [],
    peaks: [],
    support: [
      ...atlas150Paths,
      ...['fp16', 'bf16', 'int8', 'mxfp4', 'mxfp8', 'hifloat8'].map((format) =>
        cap(
          format,
          'conditional',
          '产品页列出整卡理论值。芯片矩阵路径另按具体接口确认，未用整卡合计值推算矩阵峰值。',
          ['a150', 'asc-150-board'],
          { operation: '整卡规格' },
        ),
      ),
      cap(
        'mxfp6',
        'unknown',
        '旧记录曾将 MXFP6 与 804 TFLOPS 并列。型号专页的这一档仅列 MXFP8 与 HiF8，950PR 的 MmadMx 表也未列 MXFP6，暂不计入支持。',
        ['a150', 'asc-150-board', 'asc-c-mmadmx'],
        { operation: '整卡规格复核' },
      ),
    ],
    refs: refs('a150', 'asc-150-board'),
    evidence: Object.fromEntries(
      [
        'status',
        'documentedBy',
        'chip',
        'memory',
        'memoryType',
        'bandwidth',
        'power',
        'link',
        'duplexGBs',
        'bus',
      ].map((k) => [k, k === 'documentedBy' ? refs('a150') : refs('a150', 'asc-150-board')]),
    ),
  },
  atlas950,
  {
    id: 'ascend-910c',
    updated: reviewed,
    name: '昇腾 910C',
    vendor,
    variant: 'CloudMatrix384 · 128 GB',
    aliases: ['Ascend 910C', 'Atlas 900 A3'],
    arch: 'davinci-c',
    family: '昇腾 910',
    chip: 'Ascend 910C',
    status: '已部署',
    documentedBy: '2025-06-15',
    role: '数据中心训练与推理',
    uses: ['训练', '推理'],
    summary:
      'CloudMatrix384 将 384 个双 Die 910C 通过灵衢互联，单个封装有独立的跨 Die 通路。这里采用论文 v1 中明确写出型号及数值的配置。后续修订稿用 910 统称，并略去多项数字，规格仅限该实验系统。',
    memory: 128,
    memoryType: '封装内堆叠内存',
    bandwidth: 3200,
    link: '灵衢 UB 1.0',
    duplexGBs: 784,
    specs: [
      fact('交付口径', '2025 年 3 月起交付的是 Atlas 900 超节点。此处不据此推算裸芯片零售日。', 'hc25'),
    ],
    compute: [
      fact(
        '双 Die',
        '每 Die 含 24 个 Cube 和 48 个 Vector，封装合计 48 个 Cube 和 96 个 Vector。',
        'cm1',
        'cm',
      ),
    ],
    storage: [
      fact(
        '本地带宽',
        '每个 Die 配 64 GB、1.6 TB/s。单封装合计 128 GB（8 × 16 GB），3.2 TB/s 是两侧带宽之和。跨 Die 访问还受内部互联限制。',
        'cm1',
      ),
    ],
    network: [
      fact(
        '单 Die 通信实测',
        'CloudMatrix384 论文表 1 的 NPU 间单向读 / 写分别为跨节点 164 / 135 GB/s、节点内 167 / 137 GB/s。每颗 910C 有两个 Die，不能与整封装双向线速直接比较。',
        'cm1',
      ),
      fact('跨 Die', '单向 270 GB/s，双向 540 GB/s，区别于外部网络。', 'cm1'),
      fact(
        '卡间与跨域',
        '每 Die 的 UB 平面单向 196 GB/s，双 Die 全双工线速合计 2 × 2 × 196 = 784 GB/s。RDMA 平面单 Die 单向 200 Gb/s。',
        'cm1',
      ),
    ],
    software: [
      fact(
        'Ascend C',
        'Atlas A3 上 Mmad 表 6 提供整型与浮点矩阵输入。INT8 量化路径不能作为原生 FP8 证据。',
        'mmad',
        'cm',
      ),
      hccl,
      byteGather,
      packedWeight,
      reduce,
    ],
    support: [
      ...cardA2.map((s) => ({ ...s, refs: [...s.refs, ...refs('cm1')] })),
      fp32Add,
      doubleAdd,
      dynamicBlock('int8'),
      ...limits910,
    ],
    research: [
      fact('DeepSeek-R1', 'CloudMatrix-Infer 使用分离的预填充与解码，利用专家并行跨 Die 分布模型。', 'cm1'),
    ],
    peaks: ['fp16', 'bf16'].map((id) =>
      peak(id, 752, true, 'cm1', cmNote, { formula: '376 TFLOPS/Die × 2 Die' }),
    ),
    refs: refs('cm1', 'cm', 'hc25'),
    evidence: {
      memory: refs('cm1'),
      bandwidth: refs('cm1'),
      duplexGBs: refs('cm1'),
      documentedBy: refs('cm1'),
      status: refs('cm1'),
      chip: refs('cm1'),
      memoryType: refs('cm1'),
      link: refs('cm1', 'hc25'),
    },
  },
  ...bVariants,
  {
    id: 'ascend-910',
    name: '昇腾 910',
    variant: '初代 · SoC',
    chip: 'Vitruvian + Nimbus',
    aliases: ['Ascend 910', '910A', 'Ascend 910A', '昇腾 910A'],
    vendor,
    family: '昇腾 910',
    arch: 'davinci',
    date: '2018-10-10',
    released: '2019-08-23',
    updated: reviewed,
    evidence: {
      date: refs('asc-hc18'),
      released: refs('asc-910-release'),
      status: refs('asc-910-release'),
      chip: refs('da1'),
      memory: refs('asc-910-accml', 'asc-910-atlas', 'asc-910-hpl'),
      memoryType: refs('asc-910-accml', 'da1'),
      bandwidth: refs('asc-910-hpl', 'da1'),
      power: refs('da1'),
    },
    status: '已发布',
    role: '数据中心训练',
    uses: ['训练'],
    summary:
      '初代昇腾 910 于 2018 年公布，2019 年 8 月 23 日正式发布。Atlas 800 训练服务器（型号 9000）每颗 910 配备 32 GB HBM2。910A 是常见别名。',
    memory: 32,
    memoryType: 'HBM2',
    bandwidth: 1200,
    power: 300,
    specs: [
      fact(
        '正式发布',
        '华为于 2019-08-23 同时发布昇腾 910 与 MindSpore。具体板卡的上市与交付时间另计。',
        'asc-910-release',
        'hc25',
      ),
      fact('工艺', '7+ nm EUV', 'da1'),
      fact(
        '功耗口径',
        '厂商架构论文给出 TDP 300 W。2019 年报另称达到规格算力时功耗 310 W，两种口径分列。',
        'da1',
        'hy19',
        'asc-910-release',
      ),
    ],
    compute: [fact('计算单元', '32 个 Ascend-Max Core，集成 16 个 Armv8 CPU 核心。', 'da1')],
    storage: [
      fact(
        '单芯片容量',
        'Atlas 800（9000）有 8 颗昇腾 910，每颗配备 32 GB HBM2。主机 DDR4 内存单独计算。',
        'asc-910-atlas',
        'asc-910-accml',
      ),
      fact(
        '内存带宽',
        '全局内存到 L1 或 UB 的带宽均列为 1.2 TB/s，按十进制换算为 1200 GB/s。两条路径的带宽不相加。',
        'asc-910-hpl',
      ),
      fact('Cube 输入缓冲区', 'L0A 和 L0B 各 64 KB，分别存放矩阵乘法的左右输入。', 'asc-910-accml'),
    ],
    network: [
      fact(
        '片上 NoC',
        '4 × 6 二维 Mesh，相邻节点链路 2 GHz、1024 bit，理论 256 GB/s。不可用于卡间通信估算。',
        'da1',
      ),
    ],
    software: [
      fact(
        'Ascend C · Mmad',
        'Atlas 800（9000）属于 Atlas 训练系列。初代按表 4 核对矩阵输入，A2 和 A3 另见表 6。',
        ...first910Refs,
      ),
      fact(
        'MindSpore',
        '2019 年报将初代训练芯片和 MindSpore 一并列入全栈方案。现代版本支持情况需另核对。',
        'hy19',
      ),
    ],
    research: [fact('ResNet-50', '架构论文讨论由 256 颗初代 910 进行的 ImageNet2012 集群训练。', 'da1')],
    peaks: [
      peak('fp16', 256, true, 'da1', '初代单芯片，图 20 每核 Cube 8 TFLOPS。'),
      peak('int8', 512, true, 'da1', '初代单芯片标称值。'),
    ],
    support: [...first910Matrix, fp32Add, doubleAdd],
    refs: refs('da1', 'hc25', 'hy19', 'asc-910-release', 'asc-910-accml'),
  },
  {
    id: 'ascend-310',
    vendor,
    name: '昇腾 310',
    variant: '初代 · 推理 SoC',
    chip: 'Ascend 310',
    aliases: ['Ascend 310'],
    arch: 'davinci',
    family: '昇腾 310',
    date: '2018-10-10',
    updated: reviewed,
    released: '2018',
    evidence: {
      date: refs('asc-hc18', 'hc25'),
      released: refs('hc25'),
      status: refs('hc25'),
      chip: refs('asc-hc18'),
      power: refs('h83'),
    },
    status: '已发布',
    role: '低功耗推理',
    uses: ['推理'],
    summary: '首批达芬奇架构推理芯片。华为披露 INT8 算力 16 TOPS 和 8 W 芯片功耗，整卡可能搭载多颗芯片。',
    power: 8,
    software: [fact('Atlas', '推理产品可作为模块或 PCIe 卡使用，实际运行模式取决于具体产品。', 'atlas')],
    support: [
      cap('int8', 'conditional', '芯片级 INT8 推理规格明确，未据此锁定具体指令组合。', ['h83']),
      cap(
        'fp16',
        'conditional',
        '初代 310 在该版 MindSpore 的默认高性能推理模式为 force_fp16。算子是否保留原始精度需单独核对。',
        ['asc-ms310'],
        {
          software: 'MindSpore 2.0',
          operation: '模型推理',
          instruction: 'Ascend310DeviceInfo::SetPrecisionMode',
        },
      ),
    ],
    compute: [fact('INT8', '16 TOPS，未细分矩阵和非矩阵。', 'h83')],
    storage: [
      fact(
        '末级缓存',
        '架构论文列出每个 Ascend Core 的末级缓存带宽为 96 GB/s，未将其计入片外访存带宽。',
        'da1',
      ),
    ],
    peaks: [],
    refs: refs('h83', 'da1', 'hc25'),
  },
  {
    id: 'ascend-310p',
    updated: reviewed,
    documentedBy: '2022',
    evidence: {
      documentedBy: refs('asc-300-catalog', 'a300'),
      memory: refs('a300'),
      bandwidth: refs('a300'),
      power: refs('a300'),
      chip: refs('asc-product-map'),
      memoryType: refs('a300'),
      bus: refs('a300'),
      status: refs('asc-300-catalog'),
    },
    name: '昇腾 310P',
    vendor,
    variant: 'Atlas 300I Pro · 24 GB',
    aliases: ['Ascend 310P', 'Atlas 300I Pro'],
    family: '昇腾 310',
    arch: 'davinci-edge',
    chip: 'Ascend 310P',
    status: '有公开记录',
    role: '数据中心推理',
    uses: ['推理'],
    summary:
      'Atlas 300I Pro 是采用 310P 的半高半长 PCIe 推理卡。提供视频和图像编解码能力，显存带宽按整卡列示。',
    memory: 24,
    memoryType: 'LPDDR4X',
    bandwidth: 204.8,
    power: 72,
    bus: 'PCIe 4.0 ×16',
    specs: [fact('尺寸与环境', '169.5 × 68.9 mm，工作温度 0–55°C，最大功耗 72 W。', 'a300')],
    compute: [fact('CPU', '8 核，1.9 GHz', 'a300')],
    software: [fact('Ascend C', api + '，Atlas 推理系列 AI Core 路径。', 'mmad', 'atlas')],
    peaks: [
      peak('int8', 140, true, 'a300', '单卡 AI 标称值，未另列累加精度。'),
      peak('fp16', 70, true, 'a300', '单卡 AI 标称值，未另列累加精度。'),
    ],
    support: [
      ...['fp16', 'int8', 'int4'].map((id) => tensor(id, '310P')),
      ...mmadLimits(5),
      fp32Add,
      doubleCast,
    ],
    refs: refs('a300', 'atlas', 'asc-product-map'),
  },
  ...edge,
  ...future,
]

export const huaweiArches: Arch[] = [
  {
    id: 'davinci',
    vendor,
    name: '达芬奇',
    aliases: ['Da Vinci', 'DaVinci'],
    date: '2018',
    summary:
      '针对深度神经网络的可扩展计算架构。Cube、Vector 和标量流水线分别处理矩阵、逐元素和控制流，按边缘与数据中心场景选择核心配置。',
    change: '初代 310 侧重功耗，910 扩展至 32 个 Ascend-Max 核。两者属于同一架构下的不同设计点。',
    units: 'Ascend Core · Cube / Vector',
    isa: 'Cube 分形矩阵乘与向量操作',
    memory: '片外内存 → LLC → L1 → L0，具体带宽按芯片区分。',
    link: '910 计算芯粒中使用二维 Mesh NoC。',
    refs: refs('da1', 'h83', 'hc25'),
  },
  {
    id: 'davinci-edge',
    vendor,
    name: '达芬奇 · 310 系列演进',
    previous: 'davinci',
    summary:
      '本页按推理产品线组织 310P 与 310B。CANN 分别使用 Atlas 推理系列及 200I / 500 A2 分组，不能仅凭数字后缀认定微架构等同。',
    change: '310P 推理卡和 200I A2 模块的 Mmad 类型表不同，后者列明 BF16。',
    units: 'AI Core',
    isa: 'Mmad · 表 5、6',
    memory: '所列板卡、模块配 LPDDR4X',
    link: '300I Pro 提供 PCIe 4.0，200I A2 按接口复用配置。',
    refs: refs('mmad', 'atlas', 'a200doc', 'a200', 'a300'),
  },
  {
    id: 'davinci-b',
    vendor,
    name: '达芬奇 · 910B',
    previous: 'davinci',
    summary:
      '910B 将 Cube 与 Vector 拆为独立的 AIC、AIV。矩阵与向量可以并发工作，跨核心的数据交换也带来额外搬运。',
    change: '与初代耦合核相比，调度需同时考虑独立计算引擎和全局存储流量。',
    units: 'AI Core · AIC 与 AIV',
    isa: 'Ascend C · Mmad、向量与 MTE 数据搬运',
    memory: 'HBM → L2 → 各核局部缓冲区',
    link: '910B4 论文配置为 HCCS 全互联与跨机 RoCE。',
    notes: [
      fact(
        '峰值差异',
        'AdaptCore 使用 24 核 910B，论文给出 FP16 376 TFLOPS、GM→L1 约 1.6 TB/s。未标明后缀，因此不覆盖 910B3 配置表。',
        'adapt',
        'spmm',
      ),
    ],
    refs: refs('b4', 'b4-paper', 'mc', 'adapt', 'mmad'),
  },
  {
    id: 'davinci-c',
    vendor,
    name: '达芬奇 · 910C',
    previous: 'davinci-b',
    summary: 'CloudMatrix384 的双 Die 910C 在封装内连接计算芯粒，在封装外分别接入超节点和跨域网络。',
    change: '相较论文中的单颗 24 核 910B，所列 910C 封装包含两组 24 个 Cube；跨 Die 访问效率随放置变化。',
    units: '每 Die 24 AIC + 48 AIV',
    isa: 'Cube 支持 FP16 / BF16、INT8，软件路径查 A3 类型表。',
    memory: '双 Die 分区，每侧 64 GB',
    link: '封装内 270 GB/s 单向；封装外 UB 与 RDMA 分平面。',
    refs: refs('cm1', 'cm', 'adapt', 'mmad'),
  },
  {
    id: 'davinci-3',
    name: '第三代达芬奇',
    vendor,
    aliases: ['DaVinci 3', 'Ascend 950', 'DaVinciCore'],
    date: '2025-09-18',
    previous: 'davinci-c',
    summary:
      '950 系列用同一计算 Die 配合不同片上内存，PR 侧重并行预填充和推荐，DT 侧重解码与训练。Cube 在矩阵乘法中直接使用块级缩放因子。',
    change:
      '相对 910C 增加 HiF8、FP8、MXFP8、MXFP4 张量路径。Vector 支持 SIMD 与 SIMT 混编，Cube L1 和向量缓冲区之间新增直通路径。',
    units: 'Cube Core 与 Vector Core · 1∶2',
    isa: 'Mmad、LoadData2DMX、NDDMA',
    memory: '双 Die UMA，L2 最大 128 MB；每 AI Core 配 512 KB L1 与 512 KB UB。',
    link: 'Unified Bus 2.0、PCIe 5.0 和 UBoE 共用部分物理端口。',
    notes: [
      fact(
        '取数与重排',
        'NDDMA 将全局内存数据搬到向量核的 Unified Buffer 时，可以完成最多五个维度的重排。硬件生成地址，利用内置缓存把零散的元素读取合并为 128 字节的读取。',
        'da3',
      ),
      fact(
        '矩阵片上缓冲',
        '每个 AI Core 上，L0A 与 L0B 各为 64 KB，L0C 为 256 KB。Cube 结果从 L0C 写入 Unified Buffer 时可完成 FP32 到 BF16 或 FP16 的转换，并把 NZ 布局转为 ND 或 DN。',
        'da3',
      ),
      fact(
        '跨核流水线',
        'Cube 的 L1 与 Vector 的 Unified Buffer 之间有直接传输通道。融合算子可减少经 L2 交换的中间结果。BufferID 机制用 get_buf 和 rel_buf 表示缓冲区占用和释放。',
        'da3',
      ),
      fact(
        '控制与调度',
        '独立的 AI CPU 负责页表、性能监控和算子调度等工作。Linx816 采用 ARMv8-A，每核可配置单线程或双线程，AI CPU 与 AI Core 共享片上内存。',
        'da3',
      ),
    ],
    refs: refs('da3', 'hc25', 'mmad', 'cm1'),
  },
  ...['960', '970', '980'].map((num, i) => ({
    id: 'ascend-' + num,
    vendor,
    name: '昇腾 ' + num + ' · 路线图',
    date: i === 2 ? '2026-09-17' : '2025-09-18',
    previous: ['davinci-3', 'ascend-960', 'ascend-970'][i],
    summary: '按官方芯片路线图归档。公开的系统设计、性能方向和产品代际尚不足以确定最终微架构。',
    change:
      i === 0
        ? '相较 950，960 规划引入 HiF4，超节点采用近封装光学 NPO。2026 年公布了 DT 和 PR 的不同就绪时间。'
        : '华为提出提升算力与存储、互联能力的目标。尚无同条件量产规格对照。',
    units: '核心组织待披露',
    isa:
      i === 0 ? 'Ascend C 已列 960DT 的 Mmad 和 MmadMx 组合，960PR 另行核实。' : '正式指令与编译目标待核实',
    memory: '容量与带宽依具体变体而定',
    link: i === 0 ? '960 超节点规划采用 NPO。' : '板级拓扑待披露',
    refs: refs('hc25', 'hc26', ...(i === 0 ? ['asc-c-mmad', 'asc-c-mmadmx'] : [])),
  })),
]
export const huaweiChanges: Change[] = [
  {
    id: 'ascend-960pr',
    date: ascendMatrixChecked,
    before: '仅有系列级 HiF4 规划',
    after: '960PR 的 HiF4 仍待核实',
    reason: 'MmadMx 组合表明确适用于 960DT，同系列规划不足以确认 PR 的输入类型。',
    refs: refs('hc25', 'hc26', 'asc-c-mmadmx'),
  },
  {
    id: 'ascend-960dt',
    date: ascendMatrixChecked,
    before: '仅有系列级 HiF4 规划',
    after: '按 960DT 文档分列 Mmad、MmadMx 和 MXHiF4 的共享缩放信息，保留路线图状态',
    reason: '矩阵接口已列出具体输入组合。未据此推断已上市、已实测或 960PR 具备相同路径。',
    refs: refs(
      'asc-c-mmad',
      'asc-c-mmadmx',
      'asc-c-tensor-mmad',
      'asc-c-types',
      'asc-c-hif4-layout',
      'asc-c-hf32',
      'hc26',
    ),
  },
  {
    id: 'atlas-150',
    date: ascendMatrixChecked,
    before: '仅列整卡理论值，MXFP6 曾与 MXFP8 合列',
    after: '确认 950PR 的芯片矩阵路径，将 MXFP6 调整为待核实',
    reason: '型号专页指明所用芯片，804 TFLOPS 一栏只列 MXFP8 与 HiF8。整卡理论值未用作单元峰值。',
    refs: refs(
      'a150',
      'asc-150-board',
      'asc-c-mmad',
      'asc-c-mmadmx',
      'asc-c-tensor-mmad',
      'asc-c-types',
      'asc-c-hf32',
    ),
  },
  ...['ascend-950pr', 'ascend-950dt', 'atlas-350', atlas950.id].map((id) => ({
    id,
    date: ascendMatrixChecked,
    before: '未区分 E1M2 元素与 MXHiF4 在新版 MmadMx 中的适用范围',
    after: '限定 950PR / DT 的 MmadMx 支持 MXFP4 与 MXFP8，排除本接口下的 MXHiF4',
    reason: '950 的组合表只列 E8M0 缩放。使用 hif4_scale 的 64 元素格式单列于 960DT 表。',
    refs: refs(
      'asc-c-types',
      'asc-c-mmad',
      'asc-c-mmadmx',
      'asc-c-tensor-mmad',
      'asc-c-hif4-layout',
      'asc-c-hf32',
      'mmad',
    ),
  })),
  {
    id: 'atlas-150',
    date: reviewed,
    before: '未单列 84 GB 标卡',
    after: '新增 Atlas 150，保留 Atlas 350 的历史规格',
    reason: '产品页已切换型号，现行规格与历史摘录单独取证。',
    refs: refs('a150', 'a350'),
  },
  ...edge.map((d) => ({
    id: d.id,
    date: reviewed,
    before: '主要按容量与算力区分模块',
    after:
      'Board ID ' + d.specs!.find((row) => row.label === 'Board ID')!.value + '，单列内存接口理论带宽估算',
    reason: '同容量的 4 GB 模块存在两种配置。按用户指南中的 Board ID 核对功耗、内存速率和算力。',
    refs: refs('asc-200-guide'),
  })),
  {
    id: atlas950.id,
    date: reviewed,
    before: '950DT 仅列芯片上限 144 GB',
    after: '另列 Atlas 950 液冷超节点所用 96 GB 版本',
    reason: '产品页将系统 DDR 和每颗 NPU 的片上内存分开列示。上市事件属于超节点，整机峰值不换算为单颗峰值。',
    refs: refs('asc-950-system', 'asc-product-map', 'pod', 'da3', 'hc25'),
  },
  ...[
    ...bVariants,
    ...edge,
    ...huaweiDevices.filter((d) => ['ascend-310p', 'ascend-910c'].includes(d.id)),
  ].map((d) => ({
    id: d.id,
    date: reviewed,
    before: '已发布',
    after: d.status,
    reason:
      d.status === '已部署'
        ? '公开实验或交付材料可证实部署，尚不能确定该配置的首发日期。'
        : '有具体配置资料，未以资料日期推断首次发布。',
    refs: d.evidence!.documentedBy ?? d.evidence!.supply!,
  })),

  ...bVariants.map((d) => ({
    id: d.id,
    date: reviewed,
    before: '版本名记录与容量证据共用 2022-11',
    after: `型号记录为 ${d.modelDocumentedBy}，${d.memory} GB 实验配置见 ${d.documentedBy} 的论文`,
    reason: '按论文版本逐一核对型号与显存，软件枚举无法证明卡的容量或发售日期。',
    refs: [...d.evidence!.modelDocumentedBy!, ...d.evidence!.documentedBy!],
  })),
  ...edge.map((d) => ({
    id: d.id,
    date: reviewed,
    before: '用户指南时间只记录到月',
    after: '用户指南版本日期为 2024-11-29',
    reason: '仅代表此版本已有该配置记录，不代表首次发布。',
    refs: refs('asc-200-guide'),
  })),
  ...['ascend-310', 'ascend-910', 'atlas-350'].map((id) => {
    const d = huaweiDevices.find((x) => x.id === id)!
    return {
      id,
      date: reviewed,
      before: '缺少独立的正式发布字段',
      after: '正式发布 ' + d.released,
      reason: '按华为的发布说明与产品回顾分别标注，规划公布时间不代替产品发布。',
      refs: d.evidence!.released!,
    }
  }),
  {
    id: 'ascend-310p',
    date: reviewed,
    before: 'Atlas 300I Pro 的 BF16 和七种 FP8、FP4 矩阵输入待核实',
    after: '按 Mmad 表 5 补录八项输入限制，原有 INT4 矩阵乘和向量路径保留',
    reason: '硬件产品分组将 310P 对应到 Atlas 推理系列，本表仅覆盖该系列 AI Core。',
    refs: refs('mmad', 'atlas', 'a300'),
  },
  ...edge.map((d) => ({
    id: d.id,
    date: reviewed,
    before: 'Atlas 200I A2 的七种 FP8、FP4 矩阵输入待核实',
    after: '按 Mmad 表 6 补录七项输入限制，保留 BF16 矩阵乘路径',
    reason: '该表直接列出 200I / 500 A2 推理产品的输入组合。没有借用 910B、910C 的 CANN Bench 限制。',
    refs: refs('mmad', 'atlas', 'a200doc'),
  })),
  {
    id: 'ascend-910',
    date: reviewed,
    before: '初代只列 HBM2 类型，正式发布精确到年',
    after: '补录 32 GB HBM2、两块输入缓冲区和 2019-08-23 正式发布记录',
    reason: 'Atlas 800（9000）硬件表与两篇实验论文相互印证。2018 年首次公布和 2019 年正式发布分别记录。',
    refs: refs('asc-910-release', 'asc-910-accml', 'asc-910-atlas', 'asc-910-hpl'),
  },
  {
    id: 'ascend-910',
    date: reviewed,
    before: '初代 910 的 BF16 与七种 FP8、FP4 输入待核实',
    after: '补录 Mmad 的 FP16、INT8 输出类型，标明表 4 排除的八项矩阵输入',
    reason: '以 Atlas 800（9000）的芯片配置和产品分组定位到初代训练系列。限制仅适用于此版本的 Mmad。',
    refs: refs(...first910Refs),
  },
  ...bInfo.map(({ part, cube, vector, bandwidth, cores, bandwidthRefs }) => ({
    id: 'ascend-' + part.toLowerCase(),
    date: reviewed,
    before:
      part === '910B4'
        ? '缺少系列项目公告'
        : part === '910B3'
          ? '缺少明确标注 910B3 的核数'
          : '缺少该后缀的核数和带宽',
    after: `${part} 有 ${cube} 个 Cube 和 ${vector} 个 Vector，显存带宽 ${bandwidth} GB/s，另列系列项目记录。`,
    reason:
      part === '910B2'
        ? '两份资料的容量和带宽一致，FP16 数值有差异，保留两种说法。'
        : '计算单元和带宽取自标明相同后缀的资料，项目公告仅用于说明系列时间。',
    refs: refs(...new Set([...cores, ...bandwidthRefs, 'asc-b-project'])),
  })),
  {
    id: 'ascend-910c',
    date: reviewed,
    before: '用 2025 年 3 月 Atlas 900 超节点的交付时间标记 910C 供货',
    after: '2025-06-15 的 CloudMatrix384 论文 v1 已列 910C 配置，芯片供货日留空',
    reason: '超节点交付范围与芯片独立供货不同，原始系统交付时间保留在规格说明中。',
    refs: refs('hc25', 'cm1'),
  },
  {
    date: reviewed,
    id: 'ascend-910c',
    before: '只列单 Die 和双 Die 容量与带宽',
    after: '明确 128 GB 与 3.2 TB/s 的单封装口径及跨 Die 访问限制',
    reason: '论文图 3 与 §3.3.1 分别描述本地存储和跨 Die 连接。',
    refs: refs('cm1'),
  },
  ...['ascend-950pr', 'ascend-950dt', 'atlas-350'].map((id) => ({
    id,
    date: reviewed,
    before: 'E8M0 只列权重反量化路径',
    after: '补录 MXFP8 与 MXFP4 矩阵乘的两侧 E8M0 缩放因子',
    reason: 'Mmad 的缩放功能和表 7、9 分别列出缩放因子与矩阵输入。E2M1、E1M2 的无缩放限制继续保留。',
    refs: refs('mmad', 'da3'),
  })),
  {
    id: 'ascend-910b2',
    date: reviewed,
    before: 'TongGuOCR 实验配置只列期刊版',
    after: '补充同一实验的预印本版本，确认每颗 910B2 配有 64 GB HBM',
    reason: '期刊版第 7 页和预印本第 10 页均明确给出芯片后缀、容量和软件环境。',
    refs: refs('b2', 'b2-paper'),
  },
  {
    id: 'ascend-910b4',
    date: reviewed,
    before: '只列出 MCScan 实验中的 20 个 AI Core',
    after: '补充 20 个 Cube 单元、40 个 Vector 单元及 800 GB/s 理论显存带宽',
    reason: '修订稿第 6 节明确标注 910B4，理论带宽与算子实测值分开记录。',
    refs: refs('b4-paper', 'b4'),
  },
  {
    id: atlas350.id,
    date: reviewed,
    before: '发布与上市共用整卡资料',
    after: '发布与上市分别关联 2026-03-20 的伙伴峰会公告',
    reason: '公告明确说明 Atlas 350 正式上市，规格另引板卡参数表。',
    refs: refs('a350launch', 'a350'),
  },
  ...future.map((d) => ({
    id: d.id,
    date: reviewed,
    before: '仅在产品层面列举路线图来源',
    after: d.date + ' 公布规划，' + d.expected,
    reason: '区分型号规划公布和预计就绪或推出时间，未填上市或交付日期。',
    refs: d.refs,
  })),
  ...edge.map((d) => ({
    id: d.id,
    date: reviewed,
    before: '按算力档记录典型功耗，未列分容量规格和公开时间',
    after: d.variant + ' 的典型功耗为 ' + d.power + ' W，另列内存接口与主频，2024-11 已有记录',
    reason: '按用户指南表 3-1 分别读取各容量配置，保留产品概览的合并口径。',
    refs: refs('asc-200-guide', 'a200'),
  })),
  ...bVariants.map((d) => ({
    id: d.id,
    date: reviewed,
    before: '缺少版本时间记录',
    after: '2022-11 已有 ' + d.chip + ' 版本名记录。容量和 HBM 类型另据实验资料。',
    reason: '源码明确逐项列出后缀，无法据此判断同容量板卡的销售日期。',
    refs: [...refs('asc-soc-2022'), ...d.evidence!.memory!],
  })),
  {
    id: 'ascend-310p',
    date: reviewed,
    before: '缺少该卡时间记录',
    after: '2022 年版手册已有 Atlas 300I Pro 24 GB',
    reason: '对照厂商规格核对板型、容量、带宽和功耗。',
    refs: refs('asc-300-catalog', 'a300'),
  },
  ...['310', '910'].map((part) => ({
    id: 'ascend-' + part,
    date: reviewed,
    before: part === '910' ? '按正式发布年份 2019 记录' : '公布时间仅精确到年',
    after: '2018-10-10 公布',
    reason: '按全联接大会演讲确认公开时间，正式发布年份以华为回顾为准。',
    refs: refs('asc-hc18', 'hc25'),
  })),
  {
    date: verified,
    id: 'ascend-910c',
    before: 'FP8、FP4 和 MX 输入类型待核实',
    after: '标明 910B / 910C 的原生算子类型限制，另列 FP32 常规矩阵乘',
    reason: '按 CANN Bench 明确的芯片与数据类型限制，对照 Mmad 以及动态量化和框架支持表。未外推至 200I A2。',
    refs: refs('cann-soc', 'mmad', 'asc-block', 'asc-sgl-mx', 'asc-hf32'),
  },
  {
    date: verified,
    id: 'ascend-950pr',
    before: 'FP32 仅列向量，INT4 与 E8M0 未分项核对',
    after: '补充关闭 HF32 后的 FP32 矩阵乘，以及 A16W4 的 INT4 权重和 MX 缩放因子',
    reason: 'Mmad 与 SetHF32Mode 分别限定输入类型和乘法模式。反量化算子的权重和缩放因子另列为软件条件。',
    refs: refs('mmad', 'asc-hf32', 'asc-weight'),
  },
  {
    date: verified,
    id: 'ascend-960dt',
    before: '早期计划为 960 系列于 2027 Q4 推出',
    after: '960DT 计划 2027 Q1 就绪，960PR 计划 Q3 就绪',
    reason: '采用更新的细分路线图，并区分就绪和上市。',
    refs: refs('hc25', 'hc26'),
  },
  {
    date: verified,
    id: 'ascend-950dt',
    before: '2025 年路标预计 2026 Q4 推出',
    after: '2026 年 9 月超节点上市，12 月 25 日龙岗 950DT 千卡集群上线',
    reason: '平台上市与客户部署分开记载。独立芯片上市与首批供货日期仍留空。',
    refs: refs('hc25', 'pod', 'dt-live'),
  },
  {
    date: verified,
    id: 'ascend-910',
    before: '2019 年报列达规格功耗 310 W',
    after: 'TDP 单列为 300 W，保留 310 W 原文口径',
    reason: '2022 年华为架构论文指定了额定热设计功耗。',
    refs: refs('hy19', 'da1'),
  },
]
