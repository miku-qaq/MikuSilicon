# 混合精度路径复核 · 2026-12-29

候选分支 `audit/precision-paths` 从 v2.3.2 的 `66ed17be96a261482be8179693bb4b1b74f1ed9c` 分出。保留发布版本号与 API v1。共改动 30 条硬件记录，涉及 NVIDIA、华为、海光、AMD 和摩尔线程。可从精度矩阵点开 RTX PRO 6000 的 NVFP4、MI355X 的 MXFP4 和昇腾 950DT 的 E5M2。部署证据放在硬件详情的「软件生态」和研究记录中。

## 计数范围

在项目根目录执行 `node_modules/.bin/tsx scripts/precision-audit.ts > .cache/precision-audit.json`。输出含每厂商、每格式统计、待核清单 gaps、配方阶段 recipes 及引用 ID。设备 JSON 与来源表可按 ID 连接。SQLite 中的 variant.document 也保留配方，evidence 保留逐字段引用。基线与候选都统计 127 条记录，精度格子仅统计 112 个芯片或具体配置。

| 指标 | 66ed17b | 候选 |
| --- | ---: | ---: |
| 来源条目 | 483 | 497 |
| 带独立复核记录的来源 | 161 | 175 |
| 操作行有直接来源 | 2324 / 2324 | 2336 / 2336 |
| 软件事实有直接来源 | 305 / 308 | 371 / 371 |
| 有结构化阶段的配方事实 | 0 | 33 |
| 11 格式中有路径或明确排除 | 912 / 1232 (74.03%) | 912 / 1232 (74.03%) |
| 仅线索 / 无记录 | 4 / 316 | 4 / 316 |
| 容量 / 类型 / 带宽 / 功耗缺项 | 22 / 31 / 38 / 46 | 22 / 31 / 38 / 46 |
| 无正式发布日期 | 74 | 74 |

直接来源只表示引用可解析。深算四号沿用 v2.3.2 唯一的公告引用并细化到软件字段，本轮重取公告返回 HTTP 555，未当作重新核实。没有改动日期、峰值、显存、功耗或互联数字，没有把 unknown 改成支持。量产、送样与供货仍需逐项查公告。原始时间与规格见 [时间表](time-evidence.csv) 和 [规格表](spec-evidence.csv)。

精度统计选 FP32、TF32、BF16、FP16、E4M3FN、E5M2、MXFP8、NVFP4、MXFP4、HiFloat8、HiFloat4。只要一项操作可用就计入路径，包含转换、存储等。仅排除指具体操作已有否定证据且无已知路径，不能外推到所有软件。FNUZ 单独编码，未纳入这 11 列。

| 厂商 | 产品 | 有路径 | 仅排除 | 仅线索 | 缺失 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NVIDIA | 53 | 279 | 304 | 0 | 0 |
| 华为 | 16 | 68 | 57 | 0 | 51 |
| 海光 | 15 | 59 | 0 | 0 | 106 |
| AMD | 15 | 71 | 23 | 0 | 71 |
| Intel | 3 | 17 | 1 | 0 | 15 |
| 寒武纪 | 2 | 6 | 0 | 0 | 16 |
| 壁仞 | 1 | 3 | 0 | 1 | 7 |
| 燧原 | 5 | 14 | 0 | 3 | 38 |
| 摩尔线程 | 2 | 10 | 0 | 0 | 12 |

## 实质修订与边界

- 纠正两条过宽的软件结论，影响 7 个 SM120 配置各两种格式，共 14 个设备格式说明。另有 7 处软件摘要同步更新，不重复算纠错。TE [支持表脚注 3、4](https://docs.nvidia.com/deeplearning/transformer-engine/support_matrix.html) 与[发布记录](https://github.com/NVIDIA/TransformerEngine/releases)并列。2.19 [软件随机舍入](https://github.com/NVIDIA/TransformerEngine/pull/3281)、2.21 RHT 和 2.22 断言修复不能推导 SM120/121 存在原生 E2M1 cvt.rs。库内未增加 SM121 产品。2.22 [全布局检测](https://raw.githubusercontent.com/NVIDIA/TransformerEngine/v2.22/transformer_engine/pytorch/quantization.py)与 [cuBLASLt TN](https://docs.nvidia.com/cuda/cublas/) 分开。SM100/103 保留 tcgen05，Rubin 10.7 的 MXFP4 加入表格直接引用，未套用 TE 配方。A6000 [白皮书表 3](https://www.nvidia.com/content/PDF/nvidia-ampere-ga-102-gpu-architecture-whitepaper-v2.1.pdf#page=15) 核对 BF16 非 Tensor 38.7、Tensor 稠密 154.8 和结构稀疏 309.6 TFLOP/s。
- [CANN 9.1.X AllGather](https://www.hiascend.com/document/detail/en/CANNCommunityEdition/910/commlib/hcclug/docs/en/api_ref/comm_op_interface/HcclAllGather.md) 和 [AllReduce](https://www.hiascend.com/document/detail/en/CANNCommunityEdition/910/commlib/hcclug/docs/en/api_ref/comm_op_interface/HcclAllReduce.md) 分开。950 四种记录各加三条条件传输，E4M3 特殊值未明，仅在文字列出。A2/A3 的 uint8 不代表浮点规约。未改矩阵能力。
- [DAS 1.8](https://developer.sourcefind.cn/category/dynamics/detail?post_id=8f764df5-2cb6-11f1-854e-0242ac150003) 宣称支持框架训练。[BW1100 运行记录](https://github.com/HYGON-AI/adapter-das/blob/main/docs/history/l15-readiness-202611-log.md#L564-L651) 仅证明该推理组合，未绑定 DAS 版本和具体容量。跟踪使用 306c11c 加未提交修改。[XLA 目标清单](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h) 分列 K100、K100AI、BW1000、BW1100。BW100 仍为社区实机证据，尚缺厂家逐板核定。
- [MI300X](https://rocm.docs.amd.com/projects/primus/en/v26.8/04-technical-guides/diffusion-models/fp8_training.html) 与 [MI355X](https://rocm.docs.amd.com/projects/primus/en/v26.8/04-technical-guides/diffusion-models/mxfp4_training.html) 分列。后者 8 卡 1000 步只验证运行，调优 CSV 来自内部。S5000 的[单层实验](https://developer.mthreads.com/news/124)和 [MATE 提案](https://github.com/MooreThreads/mate/pull/12) 分开，未将利用率填入峰值。
- 抽查 [Gaudi 3 OAM](https://cdrdv2-public.intel.com/817487/gaudi-3-ai-accelerator-hl-325l-oam-mezzanine-card-product-brief.pdf) 的 128 GB 与 900 W、[思元 370](https://www.cambricon.com/index.php?a=lists&c=index&catid=360&m=content) 芯片精度和 [BR100](https://www.hc34.hotchips.org/assets/program/conference/day1/GPU%20HPC/HC2022.BirenTech.MikeHong.LingjieXu.v01.pdf) 的外部 I/O 2.3 TB/s，未发现应改数字。燧原 [L600 招股书](https://static.cninfo.com.cn/finalpage/2026-09-08/1225552227.PDF#page=171) 本次未能复取完整规格表，保留待核。其余日期和型号尚未逐一重新取证。

## 验证

本地低优先级执行 npm run build（含 db、check、api、check:api）、npm test、npm run audit:catalog、npm run audit:sources -- --resume、npm run check:pages -- --browser 及 npm run e2e。链接审计复用当天已有快照，493 个唯一地址中 366 可达，10 受限，73 超时，9 上游异常，35 网络异常。自动可达性与查阅原文独立。未使用实验室 GPU 或在硬件上复现实验。用 npm run preview -- --host 127.0.0.1 --port 4287 从 dist 本地预览。

构建导出 136 个 JSON 文件，192 项单测通过。第一轮完整浏览器检查 97 项通过（含截图与全部入口）。新增训练配方弹窗及补充 AMD 数据后，最终 17 项快速交互回归通过，包含桌面与手机从矩阵点开配方及来源、详情和对比。最终静态检查覆盖 223 个入口和 445 个 HTML 响应，360px 无脚本访问 223 页，1440px 抽查 11 页。没有提交回归过程生成的截图。
