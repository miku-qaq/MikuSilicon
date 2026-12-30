# 昇腾、深算与其他厂商调查记录

v2.4.0 新增三项海光配置的公开记录。见[海光型号](boards240.md)、[编译目标与指令](hygon-isa240.md)、[昇腾接口与 B300 规格](vendor240.md)和[九家厂商最新统计](catalog-audit.md)。本页其余部分保留各次复核时的范围。

截至 2026-12-29，非 NVIDIA 部分包含 8 家厂商、71 条硬件记录、35 个架构与路线图节点、790 条操作能力、219 条理论峰值、280 条资料和 230 条修订。硬件记录包括系列、单芯片、模组、设备配置与规划产品，不能当作在售型号总数。NVIDIA 另见[逐项调查记录](nvidia.md)。

调查以公开资料为依据，未使用私人工作簿中的参数。下表中的标识用于站内路径 `/hardware/<id>`。详细版本、证据定位与核验日期在各厂商模块的 Source 中，来源标识统一加 `v-` 前缀。正文中的设备名、峰值和能力表分别提供证据入口。

## v2.3.2 条目范围

[八家厂商核对记录](hardware-scope.md)按 108 条非海光资料逐组标记配置、芯片、预告和系列。[海光精度复核](hygon-precision.md)对照 12 个型号和 15 种配置，列明代际、编译目标、算子和证据限制。公开记录不能证明首次发布，软件打包不能证明原生矩阵支持。

## v2.2.0 时间复核

[时间依据表](time-evidence.csv)按变体记录每项日期和原文。v2.2.0 的 65 条非 NVIDIA 硬件记录中有 30 条可确认正式发布时间。昇腾 910 的首次公布和正式发布分列。昇腾 910C 的整机交付不用于确定独立板卡供货日期。AMD MI325X 预告配置与最终发布的容量分开标注，Gaudi 3 的首次公布与发布活动也分列。海光各代及具体配置的证据见[海光 DCU](#海光-dcu)。

## v2.1.4 重点复核

- [Atlas 200I A2 用户指南表 3-1](https://www.hiascend.com/doc_center/source/zh/Atlas%20200I%20A2/24.1.RC3/intro/userguide/Atlas%20200I%20A2%20%E5%8A%A0%E9%80%9F%E6%A8%A1%E5%9D%97%20%E7%94%A8%E6%88%B7%E6%8C%87%E5%8D%97.pdf#page=14)中 20 TOPS 的 12、8、4 GB 依次为 25、24.5、23.2 W，8 TOPS 的 4 GB 为 21 W。910B1 至 B4 的 2022-11 只说明版本标识已见于源码。容量与软件条件另引实测或产品资料。
- 当时收录的海光 10 个板卡条目的时间取自具名资料。相同芯片的不同容量逐项对照历史文档。平台典型功耗只放在对应说明里。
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

共 20 条硬件记录。核对时先区分代际、封装和系统，再将 CANN 的产品分组与实际部署关联。代码见 [vendors-huawei.ts](../src/data/vendors-huawei.ts)。

| 调查对象  | 记录与核查结果                                                                                   | 证据边界                                                                                                                                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 310       | `ascend-310`，2018 年，初代达芬奇推理芯片，INT8 16 TOPS、8 W                                     | 芯片额定能力，不推算多芯板卡吞吐                                                                                                                                                                                                                                                                                     |
| 310P      | `ascend-310p`，Atlas 300I Pro，24 GB LPDDR4X、204.8 GB/s、最高 72 W                              | 对照 [Atlas 300I Pro 技术规格](https://e.huawei.com/cn/products/computing/ascend/atlas-300-ai)，限定该卡型                                                                                                                                                                                                           |
| 310B      | `ascend-310b-12g-20t`、`ascend-310b-8g-20t`、`ascend-310b-4g-20t`、`ascend-310b-4g-8t`           | [Atlas 200I A2](https://www.hiascend.com/zh/hardware/accelerator-module-A2) 分容量、算力两维，功耗采用模块典型值                                                                                                                                                                                                     |
| 910       | `ascend-910`，32 GB HBM2，2018 年公布，2019 年发布。保留 910A 搜索别名                                                    | [厂商架构论文](https://www-file.huawei.com/admin/asset/v1/pro/view/6ca306adab0a4852bacffce25f5573ec.pdf) 的 TDP 300 W 与[年报第 36 页](https://www-file.huawei.com/dam/asset/view/73ae04576aa24d37bc9977418506f265.pdf#page=36) 达规格时的 310 W 分列                                                                |
| 910B 系列 | `ascend-910b1`、`ascend-910b2`、`ascend-910b3`、`ascend-910b4`，实验容量依次为 64、64、64、32 GB | B1 参照 [TurboGR](https://arxiv.org/pdf/2605.13433)，B2 参照 [TongGuOCR](https://www.nature.com/articles/s40494-026-03097-z_reference.pdf)，B3、B4 参照 [DualMap](https://arxiv.org/pdf/2602.06502)。仅给 B3 录入 [AscSpMM](https://arxiv.org/pdf/2611.11823) 指明的参数。不得把未注明后缀的 24 核数据复制给整个系列 |
| 910C      | `ascend-910c`，CloudMatrix384 的双 Die 128 GB 配置                                               | [论文 v1](https://arxiv.org/pdf/2506.12708v1) 列出型号与单 Die 数字，[修订稿](https://arxiv.org/pdf/2506.12708) 改用泛称。约 752 TFLOP/s 按 376 × 2 计算。外部 UB 带宽和封装内跨 Die 带宽独立                                                                                                                        |
| 950PR     | `ascend-950pr`，芯片上限 128 GB、1.6 TB/s。另有 `atlas-350`，PCIe 标卡 112 GB、1.4 TB/s          | [Atlas 350 上市活动](https://www.hiascend.com/activities/dynamic-news/20260320-3) 对应 2026-03-20。板卡的 Cube 与 Vector 合计值不当作单独矩阵峰值                                                                                                                                                                    |
| 950DT     | `ascend-950dt`，芯片上限 144 GB、4 TB/s，[Atlas 950 液冷超节点](https://www.hiascend.com/hardware/cluster)每颗 96 GB                                           | [超节点上市材料](https://www.hiascend.com/activities/dynamic-news/20260918-2) 与 [2026-12-25 龙岗区千卡部署](https://e.huawei.com/cn/news/2026/solutions/computing/longgang-district-urban-investment-group) 分别支撑系统发布与实际部署，尚未确认独立芯片首批交货日                                                  |
| 后续路线  | `ascend-960dt`、`ascend-960pr`、`ascend-970`、`ascend-980`                                       | [2026 年官方演讲](https://www.huawei.com/cn/news/2026/9/hc-wang-keynote) 将 960DT、PR 预计就绪时间拆为 2027 Q1、Q3。970、980 按 2028、2029 年规划列出。未将整机预测分摊给单芯片                                                                                                                                      |

### 950 的命名、计算与缩放

[2025-09-18 中文演讲](https://www.huawei.com/cn/news/2025/9/hc-xu-keynote-speech)与[英文稿](https://www.huawei.com/en/news/2025/9/hc-xu-keynote-speech)明确两款芯片共用 950 Die。PR 主打 prefill 与 recommendation，DT 主打 decode 与 training。所查材料没有逐字定义后缀的官方英文全称。两款芯片的公开时间均以该次演讲为准，系统上市事件另列。

[昇腾 950 NPU 架构白皮书](https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf) 表 3-1 按 Cube、Vector 及二者总量给出多档规格。详页用单芯片各项上限并明确核数档，所列最大值不保证同时出现在某张卡上。UB 端口与 PCIe、UBoE 存在复用，计算并发带宽前需先确认物理分配。

[CANN 社区版 9.1.0 beta2 Mmad](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html) 表 7 与 9 列明 950PR / DT 的 FP4 E2M1 操作数仅走带缩放路径。因此仅在该接口的独立无缩放矩阵乘上标明不支持，MXFP4 另列。输入对齐、结果、布局和缩放列在操作记录中。后续 CANN 9.2.5 的多线程及通信修复单独记载，不据版本号外推指令变化。

同一白皮书 §4.1.1 给出 Cube 结果从 L0C 回写到 Unified Buffer 时的格式与布局转换。将 FP32 到 BF16 和 FP16 分别登记为转换操作。§4.1.4–6 描述 Cube 与 Vector 内部通道、NDDMA 重排和 BufferID 同步。这些数据通路与张量乘加能力分开查询。

## 海光 DCU

[海光型号矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89)列出 12 个型号的 15 种配置、144 条操作记录。[深算代际概览](https://mikusilicon.mirena125194847.chatgpt.site/hardware?vendor=%E6%B5%B7%E5%85%89&dcu=generations)保留 4 条代际和 15 条操作记录。海光合计 19 条硬件记录、159 条操作记录，其中 36 条为原生矩阵乘加。

[公司半年报第 15 页](https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-08-14/688041_20260814_PPJC.pdf#page=15)说明每代细分为型号和模组。[开发者社区](https://developer.sourcefind.cn/)列出了 Z、K、BW 系列的加速卡名称。

| 代际 | 已核实的时间 | 适用范围 |
| --- | --- | --- |
| 深算一号 `dcu-1` | 8100 系列于 [2021 年 3 月发布](https://big5.sse.com.cn/site/cht/www.sse.com.cn/stock/disclosure/announcement/c/202111/001043_20211108_ALLG.pdf#page=93)，当年下半年开始销售 | [招股书第 108 页](https://static.cninfo.com.cn/finalpage/2022-08-09/1214251824.PDF#page=108)列出 32 GB、1 TB/s 两项上限及 FP64、FP32、FP16、INT8、INT4 计算类型，未逐项给出矩阵指令 |
| 深算二号 `dcu-2` | [2023 年第三季度发布](https://www.nbd.com.cn/articles/2023-09-05/3006234.html)，[9 月公司确认已发布并商用](https://np-snotice.eastmoney.com/pdf/H22_AN202309201599460178_1.pdf#page=2) | 公司对浮点和整数能力的描述未细分到具体编码。K100 与 K100-AI 分开核对 |
| 深算三号 `dcu-3` | [2025 年 12 月 10 日公司已确认投入市场](https://dataclouds.cninfo.com.cn/shgonggao/investor/2025/20251210/0d17c6e844b64a66ab07bf268afaa827.PDF#page=7)，首次发布和首批供货日均未披露 | [BW1000 已有集群部署](https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html)，[DAS 1.8](https://developer.sourcefind.cn/category/dynamics/detail?post_id=8f764df5-2cb6-11f1-854e-0242ac150003)将 BW1100 列为升级产品。两者的 FP8 矩阵能力不同 |
| 深算四号 `dcu-4` | DCU-4G 于 [2026 年 12 月 15 日发布](https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-12-15/688041_20261215_NDT4.pdf)，公告时处于工程样片送样与适配阶段 | 公司确认多芯粒架构及 HSL 一致性互联。[发布报道](https://www.tj.gov.cn/sy/tjxw/202612/t20261216_7688641.html)提到多种显存配置和两类 4 位浮点，未点明编码。[大会投影片](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024)点名三款产品，仅 [S4000 设计指标表](https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg)明确 288 GB、MXFP4 和 NVFP4 |

### 型号、代际与时间依据

截至 2026-12-29，15 种配置均未查到独立的正式发布日期。下表分别记录资料何时提到型号、何时能核实对应容量。架构发布、软硬件适配、项目成交和开始供货是不同事件。只知道年份、季度或月份的记录保留原有粒度，详见[时间依据表](time-evidence.csv)。

“直接列明”指来源把该型号与代际对应起来。研究机构、集成商和部署者也会给出这种对照，表中注明了出处。BW10 的归属需要结合系列资料推定。S 系列的日期为现场公布日。“已部署”表示有平台、实验或验证节点记录。“有公开记录”表示证据覆盖型号或配置，尚不足以确认相应容量的卡已实际部署。

| 型号 | 代际与依据 | 型号记录或公布时间 | 显存与配置记录 |
| --- | --- | --- | --- |
| Z100 | 一号 · [高能所路线图第 30 页](https://indico.ihep.ac.cn/event/21331/contributions/160960/attachments/80676/101203/%E9%BD%90%E6%B3%95%E5%88%B6_%E9%AB%98%E8%83%BD%E7%89%A9%E7%90%86%E9%A2%86%E5%9F%9F%E8%AE%A1%E7%AE%97%E7%8E%AF%E5%A2%83.pdf#page=30) | [2021-10-11 飞桨适配](https://cloud.baidu.com/support/news?action=detail&id=2619) | **32 GB** · [2023-09-01 地大（北京）试运行通知](https://nic.cugb.edu.cn/fwzn/gxnjspt/ptzy/)列出 8 张卡 |
| Z100L | 一号 · [工作站展示](https://www.bilibili.com/video/BV1KKY4e8EC6/)和[集群部署记录](https://github.com/liudun20150508/dcu-vllm-deploy/blob/417a388e098e45403c4d616cd6ed8f72ee78be0e/README.md#L46-L50)均直接列明，属第三方资料 | 与配置同时见于训练记录 | **32 GB** · [2023-06-07 ChatGLM 训练环境](https://github.com/yuguo-Jack/ChatGLM-6B-in-DeepSpeed-Chat/blob/3c4cfeab535878ad8a45d3578e0f5ef468810146/README.md#L19-L77)明确列出 8 张卡。**16 GB** · [2025-10-14 论文正文](https://arxiv.org/pdf/2510.17852v1#page=3)和集群部署记录均列出这一容量 |
| K100 | 二号 · [高能所路线图](https://indico.ihep.ac.cn/event/21331/contributions/160960/attachments/80676/101203/%E9%BD%90%E6%B3%95%E5%88%B6_%E9%AB%98%E8%83%BD%E7%89%A9%E7%90%86%E9%A2%86%E5%9F%9F%E8%AE%A1%E7%AE%97%E7%8E%AF%E5%A2%83.pdf#page=30) | [2024-06-06 北航采购公示](https://zbcg.buaa.edu.cn/info/1048/52046.htm)未列容量 | **32 GB** · [2025-04-09 HOSFEM 首版表 5](https://arxiv.org/pdf/2504.07042v1#page=8)。**64 GB** · [2025-02-03 华西证券第 17 页](https://su.okmg.cn/wp-content/uploads/2025/02/20250225071540560.pdf#page=17)分列 K100 和 K100_AI，另有[社区双卡记录](https://github.com/Ntimesp/dcu-vllm-cluster/blob/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md#L1-L66) |
| K100-AI | 二号 · [AWE 工作站展品说明](https://www.jfdaily.com/sgh/detail?id=1719594)直接列明 | [2024-08-23 飞桨推理文档](https://github.com/PaddlePaddle/PaddleNLP/blob/1ea1f5079fe4ae0a39348466a6c5d67bbc63143c/llm/docs/dcu_install.md#L1-L20)点名 K100_AI 和设备编号 6210 | **64 GB** · [2024-11-17 北邮平台测试回复修订](https://scc.bupt.edu.cn/forum/d/563)，不能据此确定 JuZhou 平台的部署日 |
| BW100 | 三号 · [Flybot 方案报道](https://t.cj.sina.com.cn/articles/view/7910607064/1d78248d800101e2q6)与[集成商资料](https://www.viamw.com/accelerator-card/64.html) | [2025-12-09 个人调研第 4.4 节](https://jungelife.me/zh/blog/2025/12/09/gpuandasic/#44-海光信息--深算-dcu-bw1000bw100) | **64 GB HBM** · [2026-09-13 一体机配置](https://t.cj.sina.com.cn/articles/view/7910607064/1d78248d800101e2q6)，[厂商部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/f8c6740a57c89bc6ef8b69cecfd1213a593b6539/docs/model-deployment/sglang/deepseek-v4.md#L13)也标注 64 GB |
| BW150 | 三号 · [集成商资料](https://www.viamw.com/accelerator-card/65.html)直接列明 | [2025-12-12 采购成交公告转录](https://bj.zhiliaobiaoxun.com/article/85979778)列出中科可控 BW150-E5x16 | **64 GB HBM** · [2026-09-23 联奕科技校园方案](https://www.sohu.com/a/1079793750_100273984)列出 4 卡和 8 卡配置 |
| BW1000 | 三号 · [南京麒麟科技创新园集群上线报道](https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html)直接列明 | [2025-12-09 个人调研第 4.4 节](https://jungelife.me/zh/blog/2025/12/09/gpuandasic/#44-海光信息--深算-dcu-bw1000bw100)，[2025-12-19 集群上线记录](https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html) | **64 GB** · [2026-02-04 八卡模组中标公告](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm) |
| BW1100 | 三号升级产品 · [光合 DAS 1.8 发布说明](https://developer.sourcefind.cn/category/dynamics/detail?post_id=8f764df5-2cb6-11f1-854e-0242ac150003) | [2026-03-31 软件发布记录](https://developer.sourcefind.cn/category/dynamics/detail?post_id=8f764df5-2cb6-11f1-854e-0242ac150003) | **144 GB** · [2026-05-09 提交](https://github.com/HYGON-AI/inference-cookbook-das/blob/f935b1d71d6a599884a54e07a2b3643ea2be934d/docs/model-deployment/sglang/minimax-m2.5.md#L13)。**96 GB** · [2026-11-20 提交](https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md) |
| BW10 | 三号 · [按系列推定](https://www.transwarp.cn/news/2537)，见下文 | [光合服务器适配表截至 2026-03-20](https://developer.sourcefind.cn/document/678457f6-268f-11f1-b0c3-0242ac150003?id=9a8f4bf8-2698-11f1-b0c3-0242ac150003) | 待核实。适配表没有注明单卡容量 |
| S1000 | 四号 · [海光大会演示页](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024)，1 个计算芯粒 | [2026-12-15 大会公布](https://www.thepaper.cn/newsDetail_forward_34700881) | 待核实，面向智能终端 |
| S2000 | 四号 · [海光大会演示页](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024)，2 个计算芯粒 | [2026-12-15 大会公布](https://www.thepaper.cn/newsDetail_forward_34700881) | 待核实，面向 AI 服务器 |
| S4000 | 四号 · [海光大会演示页](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024)，4 个计算芯粒 | [2026-12-15 大会公布](https://www.thepaper.cn/newsDetail_forward_34700881) | **288 GB** · [同期设计指标表](https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg)列出 7.2 TB/s 带宽，供货配置待核实 |

**Z100L 的时间为何提前到 2023 年？** 新找到的训练记录早于[2024 年 5 月采购需求第 54 页](https://www.ccgp-shaanxi.gov.cn/gpx-bid-file/ZF_JGBM_000003/610001/2024/5/16/8a69c8b08e467aac018f7f080b7b2291/gpx-template/8a69c7159047f00f019077d7357573da.pdf#page=54)、[2024 年 12 月学术报告第 65 页](https://wwwstaff.ari.uni-heidelberg.de/spurzem/frankfurt-itp-2024.pdf#page=65)和[2025-10-14 论文首版表 1](https://arxiv.org/pdf/2510.17852v1#page=4)。后两份文献也列出 32 GB。[上海大学平台](https://hpc5000.shu.edu.cn/visualization)同样列出 32 GB，未注明部署日。采购需求编制时间不能证明交付。

**BW 系列为什么保留两个年份？** 2025 年调研中有部分整机数据，采购公告转录也无法证明交付。两者只用于追溯型号。配置栏另用 2026 年能明确对应单卡的部署表、方案或中标清单。BW100、BW150、BW10 也都见于[2026-08-21 厂商设备类型表](https://github.com/HYGON-AI/hcu-dcgm/blob/b223b72ee0c0079ad1b93a637fc96e00636f7a65/pkg/dcgm/structs.go#L751-L780)。

**BW10 的代际如何判断？** [厂商设备表](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857)将 BW10 列入 BW 系列。[光合 HyQual 文档](https://developer.sourcefind.cn/document/5ce53abd-1b65-11f1-a4a0-0242ac150003?id=7e13fd88-226e-11f1-b0c2-0242ac150003)将它与 BW1000、BW150 和 BW100 列为同组，四者也共用 [BW3000 固件目录](https://developer.sourcefind.cn/document/d9126ccd-226f-11f1-b0c2-0242ac150003?id=5497068f-2bd3-11f1-9fac-0242ac150003)。[星环科技方案](https://www.transwarp.cn/news/2537)明确称深算三号 BW 系列。尚未找到直接标明 BW10 代际的单卡资料，不能据此套用同组产品的显存、编译目标或精度。

### 板卡配置与矩阵指令

先查 [XLA 型号表](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100)和 [hcu-dcgm 设备表](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857)，再核对 [HYTLASS 0.2.0 的编译条件](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/arch/config.h#L64-L115)。下表的原生矩阵乘加（MMAC）依据来自厂商代码。社区报告中的编译目标只适用于所述配置，本站未做实机测试。

| 型号与配置 | 编译目标 | 证据与限制 |
| --- | --- | --- |
| Z100、Z100L | gfx906 · [向量点积依据](hygon-precision.md) | [Opt-GPTQ 第 4 页](https://arxiv.org/pdf/2505.02351v2#page=4)记录 Z100 的 32 GB HBM2。[上海大学](https://hpc5000.shu.edu.cn/visualization)列出 Z100L 32 GB。[Z100L 四卡实验](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/README.md)的 BF16 模拟和 [FP8 查表内核](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/csrc/rocm/fp8_emu_gemm.cu)仅适用于该实现 |
| K100 32 GB | `gfx926` | [HOSFEM 表 4](https://arxiv.org/pdf/2504.07042v3#page=28)列出 GDDR6、理论带宽 768 GB/s，实测 520 GB/s。[汇编](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx926.hpp#L41-L73)确认 FP32 MMAC，其他计算规格单列 |
| K100 64 GB | `gfx926` | [双卡推理记录](https://github.com/Ntimesp/dcu-vllm-cluster/blob/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md#L1-L66)报告每卡 64 GB 和目标 gfx926，未附原始设备日志。FP32 MMAC 按该目标核对，float16 推理命令只证明软件用例。显存类型未独立确认 |
| K100-AI 64 GB | `gfx928` | [南航](https://hpc.nuaa.edu.cn/2026/0128/c11757a392914/page.htm)和[天翼云](https://www.ctyun.cn/document/10029787/11102130)确认 64 GB、FP16 196 TFLOPS。天翼云另列 896 GB/s。[JuZhou](https://arxiv.org/html/2606.28421v1)中的 HBM3、PCIe 5.0 ×16 仅限论文配置 |
| BW100 64 GB | `gfx936` | [实机报告](https://github.com/Niko1221/Strata/issues/6961)列出 gcnArchName，[四卡验证](https://github.com/nightthink/DCU-Model-Deploy/blob/11862eff780da339a27f8593bfe40ed9293547bc/README.md#L145)独立记录相同目标。此前的[社区构建示例](https://github.com/lutianshu824/ktransformers-dcu/blob/238f012d06bb0e28d56b519c1a4f3a7d37e5ad1c/README.md#L30-L34)只说明编译适配 |
| BW150、BW1000 各 64 GB | `gfx936` | BW150 按[设备类型 6320](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/edpp.go#L54-L55)核对。容量来自校园方案，[深圳湾实验室采购要求](https://szbl.ac.cn/info/1047/10767.htm)另列 64 GB。BW1000 的容量另有[八卡模组记录](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm) |
| BW1100 144 GB、96 GB | `gfx938` | [八卡验证节点](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/validation/v0281-gfx938-provenance.md#L78-L79)报告了编译目标。[96 GB 部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md)未单列目标，按型号映射，需在设备上确认 |
| BW10 | 待核实 | 只有型号和适配记录，暂未确认具体精度路径 |
| S1000、S2000、S4000 | 待核实 | [大会投影片](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024)列出计算芯粒数量。S4000 的设计指标单列在下方，两款较小型号的精度仍待核实 |

`gfx928`、`gfx936`、`gfx938` 共用[五类 MMAC](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/arch/mmac_gfx9.h#L36-L100)。FP32、TF32、FP16、BF16 输入以 FP32 累加，有符号 INT8 以 INT32 累加。BW150 的 [BF16 语音合成实验](https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md)仅说明 Code2Wav 的部署条件。

**FP8 需按操作区分。** [AITER 分组 GEMM 测试](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/op_tests/test_grouped_gemm.py#L62-L99)明确排除 `gfx936` 的原生 FP8 MMAC。该目标仍可[软件解码 E4M3FN 缓存](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/dsv4_gather_upconvert.cu#L50-L109)，以 FP32 乘缩放因子后转到 BF16。`gfx938` 的 [LIT MMAC](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx938.hpp#L191-L293)可直接接受 E4M3FN、E5M2 同型或混合输入，以 FP32 累加。该指令不接收块级缩放因子，不能据此确认 MXFP8 或 FNUZ。

**深算四号的设计指标。** [S4000 现场表格](https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg)给出 FP32 矢量 98 TFLOPS 和 FP16 稠密张量 1.6 PFLOPS。FP8 与 FP6 共列 3.15 PFLOPS。该数值只计一次，不能据此判断具体编码。[报道正文](https://nb.zol.com.cn/1284/12844828.html)将该行写为 FP8/FP16，本库采用照片中的表格。MXFP4 与 NVFP4 共列 6.3 PFLOPS，未注明稀疏条件、缩放因子布局或机器指令。上述设计值不能证明原生无缩放 E2M1 矩阵输入能力。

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
