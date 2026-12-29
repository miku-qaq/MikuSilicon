# 昇腾、深算与其他厂商调查记录

截至 2026-12-29，非 NVIDIA 部分包含 8 家厂商、65 条硬件记录、35 个架构与路线图节点、652 条操作能力、214 条理论峰值、193 条资料和 115 条修订。硬件记录包括系列、单芯片、模组、设备配置与规划产品，不能当作在售型号总数。NVIDIA 另见[逐项调查记录](nvidia.md)。

调查以公开资料为依据，未使用私人工作簿中的参数。下表中的标识用于站内路径 `/hardware/<id>`。详细版本、证据定位与核验日期在各厂商模块的 Source 中，来源标识统一加 `v-` 前缀。正文中的设备名、峰值和能力表分别提供证据入口。

## v2.1.4 重点复核

- [Atlas 200I A2 用户指南表 3-1](https://www.hiascend.com/doc_center/source/zh/Atlas%20200I%20A2/24.1.RC3/intro/userguide/Atlas%20200I%20A2%20%E5%8A%A0%E9%80%9F%E6%A8%A1%E5%9D%97%20%E7%94%A8%E6%88%B7%E6%8C%87%E5%8D%97.pdf#page=14)中 20 TOPS 的 12、8、4 GB 依次为 25、24.5、23.2 W，8 TOPS 的 4 GB 为 21 W。910B1 至 B4 的 2022-11 只说明版本标识已见于源码。容量与软件条件另引实测或产品资料。
- 海光 10 个板卡条目的时间取自具名资料。相同芯片的不同容量逐项对照历史文档。平台典型功耗只放在对应说明里。
- AMD 的上市依据取具体产品页的 Launch Date，公告和预告回到对应配置。例如 [MI325X 预告](https://ir.amd.com/news-events/press-releases/detail/1201/amd-accelerates-pace-of-data-center-ai-innovation-and-leadership-with-expanded-amd-instinct-gpu-roadmap)的 288 GB 与[实际版本](https://ir.amd.com/news-events/press-releases/detail/1220/amd-delivers-leadership-ai-performance-with-amd-instinct-mi325x-accelerators)的 256 GB 分开。
- Gaudi 3 PCIe、BR100 和 BR2xx 有可追溯的资料月份。MTT S5000 可核实集群投入使用的年份。各款依据见[逐项核对表](catalog-audit.md)。

## 华为昇腾

本次按硬件形态查阅[华为产品分组表](https://www.hiascend.com/doc_center/source/zh/mindx-dl/60rc2/description/productform/hardwaredesc_0001.html)，再核对[各产品的 Mmad 输入](precision.md#v216-昇腾矩阵输入)。初代 910 的 2018 年公布和 [2019 年 8 月 23 日正式发布](https://www.mindspore.cn/news/en/172)是两次事件。单颗芯片的 32 GB HBM2 取自 [AccML 实验配置](https://accml.dcs.gla.ac.uk/papers/2023/5th_AccML_paper_10.pdf#page=6)，同时核对[华为手册中每台 8 颗的 Atlas 800 配置](https://www.eaiib.agh.edu.pl/wp-content/uploads/2021/02/Atlas-AI-Computing-Solution-Data-.pdf#page=10)。

| 910B 后缀 | HBM（GB） | 带宽（GB/s） | Cube / Vector | 依据 |
| --- | ---: | ---: | ---: | --- |
| 910B1 | 64 | 1800 | 24 / 48 | [MindVL 表 10](https://arxiv.org/pdf/2509.11662v3#page=15)、[Ascend 架构资料](https://github.com/Ascend/agent-skills/blob/155ac37bd169ddb89479af528297cfb2237400aa/skills/ascendc-operator-design/references/hardware-architecture.md#L9-L10) |
| 910B2 | 64 | 1800 | 24 / 48 | 同上，另据 [AcceLLM 表 1](https://arxiv.org/pdf/2411.05555v1#page=7)、[CANN Bench 第 12 页](https://arxiv.org/pdf/2607.20518v1#page=12) |
| 910B3 | 64 | 1600 | 20 / 40 | [AscSpMM 表 I](https://arxiv.org/pdf/2611.11823#page=7)、[PDLP 论文第 3 页](https://arxiv.org/pdf/2612.07691v1#page=3) |
| 910B4 | 32 | 800 | 20 / 40 | [MCScan 第 8 页](https://arxiv.org/pdf/2505.15112v2#page=8)、[DualMap](https://arxiv.org/pdf/2602.06502#page=8) |

910B2 的 FP16 峰值在 MindVL 和 AcceLLM 分别为 376 和 400 TFLOPS。两项记录放在词条中，暂不进入峰值对比。2022 年 11 月的源码记录只覆盖版本名，[2023 年 12 月的项目公告](https://www.haizhu.gov.cn/hzdt/ztlm/tzhz/yshj/yshl/content/post_9401424.html)只提到 910B 系列。各个后缀的上市日仍留空。

共 19 条硬件记录。核对时先区分代际、封装和系统，再将 CANN 的产品分组与实际部署关联。代码见 [vendors-huawei.ts](../src/data/vendors-huawei.ts)。

| 调查对象  | 记录与核查结果                                                                                   | 证据边界                                                                                                                                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 310       | `ascend-310`，2018 年，初代达芬奇推理芯片，INT8 16 TOPS、8 W                                     | 芯片额定能力，不推算多芯板卡吞吐                                                                                                                                                                                                                                                                                     |
| 310P      | `ascend-310p`，Atlas 300I Pro，24 GB LPDDR4X、204.8 GB/s、最高 72 W                              | 对照 [Atlas 300I Pro 技术规格](https://e.huawei.com/cn/products/computing/ascend/atlas-300-ai)，限定该卡型                                                                                                                                                                                                           |
| 310B      | `ascend-310b-12g-20t`、`ascend-310b-8g-20t`、`ascend-310b-4g-20t`、`ascend-310b-4g-8t`           | [Atlas 200I A2](https://www.hiascend.com/zh/hardware/accelerator-module-A2) 分容量、算力两维，功耗采用模块典型值                                                                                                                                                                                                     |
| 910       | `ascend-910`，32 GB HBM2，2018 年公布，2019 年发布。保留 910A 搜索别名                                                    | [厂商架构论文](https://www-file.huawei.com/admin/asset/v1/pro/view/6ca306adab0a4852bacffce25f5573ec.pdf) 的 TDP 300 W 与[年报第 36 页](https://www-file.huawei.com/dam/asset/view/73ae04576aa24d37bc9977418506f265.pdf#page=36) 达规格时的 310 W 分列                                                                |
| 910B 系列 | `ascend-910b1`、`ascend-910b2`、`ascend-910b3`、`ascend-910b4`，实验容量依次为 64、64、64、32 GB | B1 参照 [TurboGR](https://arxiv.org/pdf/2605.13433)，B2 参照 [TongGuOCR](https://www.nature.com/articles/s40494-026-03097-z_reference.pdf)，B3、B4 参照 [DualMap](https://arxiv.org/pdf/2602.06502)。仅给 B3 录入 [AscSpMM](https://arxiv.org/pdf/2611.11823) 指明的参数。不得把未注明后缀的 24 核数据复制给整个系列 |
| 910C      | `ascend-910c`，CloudMatrix384 的双 Die 128 GB 配置                                               | [论文 v1](https://arxiv.org/pdf/2506.12708v1) 列出型号与单 Die 数字，[修订稿](https://arxiv.org/pdf/2506.12708) 改用泛称。约 752 TFLOP/s 按 376 × 2 计算。外部 UB 带宽和封装内跨 Die 带宽独立                                                                                                                        |
| 950PR     | `ascend-950pr`，芯片上限 128 GB、1.6 TB/s。另有 `atlas-350`，PCIe 标卡 112 GB、1.4 TB/s          | [Atlas 350 上市活动](https://www.hiascend.com/activities/dynamic-news/20260320-3) 对应 2026-03-20。板卡的 Cube 与 Vector 合计值不当作单独矩阵峰值                                                                                                                                                                    |
| 950DT     | `ascend-950dt`，芯片上限 144 GB、4 TB/s，另列 96 GB 档                                           | [超节点上市材料](https://www.hiascend.com/activities/dynamic-news/20260918-2) 与 [2026-12-25 龙岗区千卡部署](https://e.huawei.com/cn/news/2026/solutions/computing/longgang-district-urban-investment-group) 分别支撑系统发布与实际部署，尚未确认独立芯片首批交货日                                                  |
| 后续路线  | `ascend-960dt`、`ascend-960pr`、`ascend-970`、`ascend-980`                                       | [2026 年官方演讲](https://www.huawei.com/cn/news/2026/9/hc-wang-keynote) 将 960DT、PR 预计就绪时间拆为 2027 Q1、Q3。970、980 按 2028、2029 年规划列出。未将整机预测分摊给单芯片                                                                                                                                      |

### 950 的命名、计算与缩放

[2025-09-18 中文演讲](https://www.huawei.com/cn/news/2025/9/hc-xu-keynote-speech)与[英文稿](https://www.huawei.com/en/news/2025/9/hc-xu-keynote-speech)明确两款芯片共用 950 Die。PR 主打 prefill 与 recommendation，DT 主打 decode 与 training。所查材料没有逐字定义后缀的官方英文全称。两款芯片的公开时间均以该次演讲为准，系统上市事件另列。

[昇腾 950 NPU 架构白皮书](https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf) 表 3-1 按 Cube、Vector 及二者总量给出多档规格。详页用单芯片各项上限并明确核数档，所列最大值不保证同时出现在某张卡上。UB 端口与 PCIe、UBoE 存在复用，计算并发带宽前需先确认物理分配。

[CANN 社区版 9.1.0 beta2 Mmad](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html) 表 7 与 9 列明 950PR / DT 的 FP4 E2M1 操作数仅走带缩放路径。因此仅在该接口的独立无缩放矩阵乘上标明不支持，MXFP4 另列。输入对齐、结果、布局和缩放列在操作记录中。后续 CANN 9.2.5 的多线程及通信修复单独记载，不据版本号外推指令变化。

同一白皮书 §4.1.1 给出 Cube 结果从 L0C 回写到 Unified Buffer 时的格式与布局转换。将 FP32 到 BF16 和 FP16 分别登记为转换操作。§4.1.4–6 描述 Cube 与 Vector 内部通道、NDDMA 重排和 BufferID 同步。这些数据通路与张量乘加能力分开查询。

## 海光 DCU

共 14 条硬件记录。代际页说明公开时间和证据适用范围，型号页标明部署与软件条件。代码见 [vendors-hygon.ts](../src/data/vendors-hygon.ts)。

| 调查对象     | 记录与核查结果                                                                                   | 证据边界                                                                                                                                                                                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 深算一号     | `dcu-1`，8100 系列，2021 年已有销售。最多 32 GB、1 TB/s。支持类型列 FP64、FP32、FP16、INT8、INT4 | [海光招股书](https://static.cninfo.com.cn/finalpage/2022-08-09/1214251824.PDF) 只给出区间、上限和计算格式，未确认逐类型矩阵指令                                                                                                                                                                      |
| 深算二号     | `dcu-2`，2023 年第三季度发布并商用，`k100` 的 FP16 另有研究机构记录                              | [公司互动回复转引](https://www.stcn.com/article/detail/1008578.html) 概括全精度支持。细分编码按型号核实                                                                                                                                                                                              |
| 深算三号     | `dcu-3`，2025 年已投入市场。另有 `bw1000` 64 GB、`bw1100` 144 GB、`bw1100-96` 96 GB              | [BW1000 上线记录](https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html) 与 [DAS 1.8](https://developer.sourcefind.cn/category/dynamics/detail?post_id=8f764df5-2cb6-11f1-854e-0242ac150003) 区分原产品与升级型号。FP8 GEMM、卷积或 W8A8 部署仍不足以判定 E4M3FN、FNUZ 及指令组合 |
| 深算四号     | `dcu-4`，DCU-4G，2026-12-15 已发布，工程样片送样适配                                             | [公司公告全文转载](https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?id=12760441&stockid=688041) 确认多芯粒与 HSL。二手报道中的 288 GB、MXFP4 和 NVFP4 未取得量产版本级证明，不参与筛选计算                                                                                      |
| 早期型号     | `z100`、`z100l`、`k100`、`k100-ai` 分开                                                          | Z100、K100 代际映射参考研究机构材料。Z100L 与 K100-AI 在通用 DCU 架构下单列。JuZhou 表 2 简写 K100，第 4 节明确 K100 AI，64 GB 与 896 GB/s 仅限该论文配置                                                                                                                                            |
| 其他 BW 型号 | `bw100`、`bw150`、`bw10` 以开发指南和部署表为线索                                                | [开发者指南](https://developer.sourcefind.cn/developer-channel) 列出的名字与版本不能证明共用硬件精度能力。BW100 与 BW1000 独立                                                                                                                                                                       |

[DTK 26.04](https://developer.sourcefind.cn/category/dynamics/detail?post_id=7d3e64c0-2cd2-11f1-854e-0242ac150003) 记录工具链和按产品优化的算子。[Qwen3 部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/main/docs/model-deployment/vllm/qwen3.md)与 [DeepSeek-V4 部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/main/docs/model-deployment/vllm/deepseek-v4.md) 用于确认容量、框架版本、卡数和并行方式。软件可运行、产品规格明确列出、原生指令已核实三个层面的证据分开呈现。访问 main 分支时应核对上游更新。

### 海光实验记录的适用条件

- [Z100L 四卡实验](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/README.md) 使用 DTK 26.04、带定制补丁的 Triton 与 TP4。按该配置登记 FP16 解码与预填充、两种 INT8 用例和 BF16 模拟。[附带内核](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/csrc/rocm/fp8_emu_gemm.cu)另有 E4M3FN 与 E5M2 查表模拟，仅限 Z100L。
- [BW150 语音合成实验](https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md) 明确是单卡的 Code2Wav 路径。vLLM-Omni 未标具体版本，BF16 仅记为条件支持。[TileLang Hygon](https://github.com/tile-ai/tilelang-hygon/blob/5ad9e91683e6b016b527c2d8b304d05dde88b216/README.md) 单独列出受测型号，未按该清单推断算子能力。
- [HYTLASS 0.1.0](https://developer.sourcefind.cn/category/dynamics/detail?post_id=3a601e58-d59b-11f0-ae81-0242ac150003) 提供矩阵加载、乘加原语以及尾声融合和调度示例。未据此填充 BW10 的精度记录。

## 其他厂商

| 厂商与数量                                 | 代表性核查结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AMD · 18](../src/data/vendors-amd.ts)     | GCN、RDNA 1–4、CDNA 1–5 与 CDNA 6 规划。[HIP 类型表](https://rocm.docs.amd.com/projects/HIP/en/docs-6.3.1/reference/fp8_numbers.html) 中 gfx942 对应 FNUZ。[CDNA 4 ISA](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/amd-instinct-cdna4-instruction-set-architecture.pdf) §7.1.5 按 ABID[0] 区分带缩放因子的 FP4 与独立 FP4，另据[架构页](https://www.amd.com/en/technologies/cdna.html)将该代 TF32 记为模拟。MI450X、MI455X 与预告型号独立 |
| [Intel · 3](../src/data/vendors-intel.ts)  | Gaudi 2 OAM、Gaudi 3 OAM 与 PCIe 板卡。[Gaudi 3 白皮书](https://cdrdv2-public.intel.com/817486/gaudi-3-ai-accelerator-white-paper.pdf) 表 1、5 单列矩阵与向量峰值。Gaudi 2 的 [FP8-143 特殊值](https://docs.habana.ai/en/latest/PyTorch/Reference/Debugging_Guide/Model_Troubleshooting.html) 与 PyTorch E4M3FN 不同                                                                                                                                                                  |
| [寒武纪 · 2](../src/data/vendors-extra.ts) | 思元 370 的 X4 与 X8 分别核实单槽和双槽、24 与 48 GB。厂商标称算力相同，保留卡级数字，不按双芯翻倍                                                                                                                                                                                                                                                                                                                                                                                    |
| 壁仞 · 2                                   | [BR100 技术报告](https://www.hc34.hotchips.org/assets/program/conference/day1/GPU%20HPC/HC2022.BirenTech.MikeHong.LingjieXu.v01.pdf) 的 TF32+ 为 E8M15。BR2xx 只按系列披露登记，不由 FP4 推断缩放方案                                                                                                                                                                                                                                                                                 |
| 燧原 · 5                                   | [招股书](https://static.cninfo.com.cn/finalpage/2026-09-08/1225552227.PDF#page=139) 核实云燧 T20、T21、i20、燧原 S60 和 L600。原 PDF 中芯片写作“邃思”，GCU-CARA 为代际架构，GCU-CARE 为计算单元。L600 上市公告时尚未大规模量产交付                                                                                                                                                                                                                                                    |
| 摩尔线程 · 2                               | [S4000 规格](https://docs.mthreads.com/s4000/s4000-doc-online/product_specifications/) 分向量与张量峰值，S5000 的单卡稠密算力因未标输入格式暂不纳入峰值图。另列[八卡训练示例](https://docs.mthreads.com/training-suite/version-2.2.0/training-frameworks/MegatronBridge/introduction/)与推理配方                                                                                                                                                                                      |

### 型号复核与边界

[标准版 Radeon RX 5700 XT](https://www.amd.com/en/support/downloads/drivers.html/graphics/radeon-rx/radeon-rx-5000-series/amd-radeon-rx-5700-xt.html) 的规格表给出 FP32 和 FP16 向量峰值、典型板功耗和带宽，可补充首发资料的笼统口径。[MI430X 产品表](https://www.amd.com/en/products/accelerators/instinct/mi400/mi430x.html) 及[架构说明](https://www.amd.com/en/blogs/2026/exascale-was-the-beginning-amd-instinct--mi430x-gpus.html) 给出工程目标。FP64 与 MXFP4 暂按条件登记。MI440X、MI500 缺逐型号格式和版本证据，未补数。

[云燧 T20、T21 的发布稿](https://www.prnasia.com/story/324976-1.shtml) 确认两者使用邃思 2.0，按芯片规格收录精度。T2x 系列最高容量和带宽未当作两种板卡实装值。[云燧 i20](https://www.prnasia.com/story/344141-1.shtml) 另有独立规格，峰值缺少明确稀疏条件，保留为附注。[vLLM-GCU](https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/ReadMe.md) 的 S60 推理记录限 TopsRider i3x 3.6 及以上环境，具体量化路径仍取决于模型。

## 可复验范围

按[资料维护指南](data.md)运行导入校验与类型检查。冻结数据后另用 Chrome 在 1440 × 900 浅色与 390 × 900 深色视口抽查了 950PR → 产品系列 → 950DT，检查了容量、应用定位、龙岗部署及 E2M1 条目。两种视口均依次读取深算一至四的精度段和海光矩阵的条件证据，未发现页面横向溢出或控制台错误。此检查未在真实加速卡上执行内核、测量带宽或复现实验收敛。部分外部资料存在网络访问限制，见[外链检查记录](links.md)。
