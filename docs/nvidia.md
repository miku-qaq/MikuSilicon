# NVIDIA 调查与复核记录

### v2.3.2 型号与依据

[本版核对记录](review-nvidia-232.md)说明 56 条记录的规格和状态依据。B200、H20-3e 与 H800 SXM5 记录可核对的部署。Dell 270 GB 与 H100 SXM5 94 GB 仅标有公开记录，型号公布、选件上市和交付分列。

### v2.2.0 型号与配置记录

[时间依据表](time-evidence.csv)中 56 个 NVIDIA 变体有 23 个可核实正式发布。H800、H20 的驱动标识和容量配置分别记载。[北京超级云计算中心讲稿第 9、20 页](https://www.dess.tsinghua.edu.cn/__local/E/CF/9E/0C92A1C18B75407812C4224621D_39428620_52A621.pdf#page=20)在 2024 年 8 月列出 H800 SXM 80 GB 和 H20 96 GB。[Pliops 白皮书第 3 页](https://pliops.com/wp-content/uploads/2025/05/Pliops-XDP-LightningAI-LLM-WHite-Paper-May-2025.pdf#page=3)在 2025 年 5 月列出 H20-3e 141 GB，未指明接口版本。下方旧版驱动时间保留用于追溯。A800 三种变体的公开记录仍不能确定正式发布日期。

### v2.1.5 Dell XE9785

[Dell 产品页](https://www.dell.com/en-gb/shop/ipovw/poweredge-xe9785)的 Accelerators 栏与 [Dell PowerEdge XE 系列规格表 A04 存档](https://secureserve.co.th/uploads/product-datasheet/2026-04-01/69cc9d92b815f.pdf#page=5)第 5 页均列出 XE9785 上单个 B300 SXM6 为 270 GB、1100 W。以规格表第 9 页的修订月份 2026-03 作为公开记录。首发及供货时间未确认。

[Dell 安装维护手册](https://www.dell.com/support/manuals/en-au/poweredge-xe9785/xe9785_ism/gpu-specifications?guid=guid-d83763c6-5e2b-4c7f-9543-488455f7e908&lang=en-us)列 288 GB。两份资料未解释差异，保留原标注，不据此推算预留容量。TITAN Xp 另用 NVIDIA 驱动的设备号 1B02 和芯片表的 1B00–1B7F 区间交叉核对 GP102。

### v2.1.4 时间复核

- [GTC 公告](https://nvidianews.nvidia.com/news/nvidia-and-global-computer-makers-launch-industry-standard-enterprise-server-platforms-for-ai)明确 A30、A10 于 2021-04-12 公布。4 月 21 日的后续稿介绍 MLPerf 成绩。
- [ISC 公告](https://nvidianews.nvidia.com/news/nvidia-and-global-partners-launch-new-hgx-a100-systems-to-accelerate-industrial-ai-and-hpc)将 A100 PCIe 80 GB 的时间落实到 2021-06-28。[Hopper 架构说明](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/)在 2022-03-22 同时列出 PCIe 和 SXM5 的 80 GB 配置。[B100 的 AWS 公告](https://nvidianews.nvidia.com/news/aws-nvidia-generative-ai-innovation)为 2024-03-18，实际交付情况仍未知。
- H800 SXM5、80 GB PCIe 和 NVL 分开核对驱动设备号。前两款在 2023-03 已有记录，NVL 在 2023-08 已有记录。V100 PCIe 16 GB 的 2017-09 是技术简报首版月份。本版 Dell 270 GB 配置的时间留空，v2.1.5 已补入规格表的修订月份。
- 56 个条目共 147 项来源、34 条修订。各变体见[核对表](catalog-audit.md)。

### v2.1.3 驱动记录

2026-12-29 补充 6 款变体的公开记录、9 项来源和 6 条修订。驱动清单与归档按版本配对，详见 [nvidiaTimeline.ts](../src/data/nvidiaTimeline.ts)。这些记录只用于说明当时已有对应资料，具体发布时间仍待核实。

| 变体 | 公开记录 | NVIDIA 依据 |
| --- | --- | --- |
| A800 HGX SXM4 / PCIe 80 GB | 2022-11 | [525.53 支持清单](https://download.nvidia.com/XFree86/Linux-x86_64/525.53/README/supportedchips.html)明确列出 20F3 与 20F5 / 1799。记录针对 GPU 形态，不能确定 Lenovo 选件的上市日。 |
| A800 40 GB Active | 2023-08 | [535.104.05 支持清单](https://download.nvidia.com/XFree86/Linux-x86_64/535.104.05/README/supportedchips.html)列出 20F6 / 180A。普通 PCIe 40 GB 的子系统号为 17A3，时间不能通用。 |
| H100 SXM5 94 GB | 2023-03 | [525.105.17 驱动说明](https://docs.nvidia.com/datacenter/tesla/tesla-release-notes-525-105-17/index.html)在 VBIOS 表中明确列出 SXM5 94 GB。 |
| H20 96 GB / H20-3e 141 GB | 2024-02 / 2024-11 | [550.54.14](https://download.nvidia.com/XFree86/Linux-x86_64/550.54.14/README/supportedchips.html) 的 2329 与 [550.135](https://download.nvidia.com/XFree86/Linux-x86_64/550.135/README/supportedchips.html) 的 232C 分开对应，容量另核对 MIG 和 NIM 文档。 |

## 既有调查

2026-12-28 核查了 56 个硬件条目、9 代公开架构、1534 条操作能力、450 条峰值、133 项 NVIDIA 调查来源和 17 条修订。本页按产品整理取值理由和缺口。每个变体的永久标识、参数与证据见 [nvidia.ts](../src/data/nvidia.ts)，表中的来源编号可在 [nvidiaSources.ts](../src/data/nvidiaSources.ts) 查到原文、版本、页码和核验时间。跨厂商编码另引格式百科中的规范和原始论文。

## 精度矩阵复核

按 56 个变体与 25 种格式计，共 1400 格。一次操作可关联多条来源，一格也可包含不同操作。相对 v2.0.6 补充 607 格结论，待核实从 675 格降至 68 格。其中 139 格确认了相应操作路径，468 格确认某种操作不能直接使用该编码。后者不排除其他软件路径。

- **V100 与子字节整数**。[NVIDIA 旧型号表](https://developer.nvidia.com/cuda/gpus/legacy)将 V100 归为 CC 7.0。[CUTLASS 4.8.1](https://docs.nvidia.com/cutlass/4.8.1/overview.html#compatibility)列出 V100，并要求 C++17 和兼容目标的 CUDA 工具链。对照 [int2b_t 与 int4b_t 定义](https://raw.githubusercontent.com/NVIDIA/cutlass/v4.8.1/include/cutlass/integer_subbyte.h)和 [Array 的设备端读写](https://raw.githubusercontent.com/NVIDIA/cutlass/v4.8.1/include/cutlass/array_subbyte.h)，每字节可打包 4 个 INT2 或 2 个 INT4。保留支持 INT4 原生乘加的型号已有的矩阵结论。Pascal 低于该库的目标下限，仅按 PTX 的整数矩阵要求判断。
- **编码互斥**。核对 [PTX 的矩阵乘数枚举](https://docs.nvidia.com/cuda/parallel-thread-execution/#warp-level-matrix-instructions-mma)及 [ONNX 的 FNUZ 位型](https://onnx.ai/onnx/technical/float8.html)，0x80 在 FNUZ 中表示 NaN，在 NVIDIA E4M3、E5M2 中表示负零。[HiFloat8](https://arxiv.org/pdf/2409.16626v2)的可变尾数与 NVIDIA 固定位宽的 FP8 输入不兼容。[HiFloat4](https://arxiv.org/pdf/2602.11287v2)采用 S1P2 元素、E6M2 及两级微指数，无法直接用于 PTX 表 45 和[表 69](https://docs.nvidia.com/cuda/parallel-thread-execution/#tcgen05-block-scaling)限定的分块组合。较早的目标还须检查指令的最低架构要求。
- **MXINT8 分步转换**。按 [OCP MX §5.3.4](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf) 与 [PTX 的 S2F6 转换定义](https://docs.nvidia.com/cuda/parallel-thread-execution/#data-movement-and-conversion-instructions-cvt)推导，软件选取 E8M0 后，每对元素传入同一个缩放因子，16 对组成一块。S2F6 采用 6 位小数，能表示 −2，OCP 允许保留或省去这个端点。站内实验采用对称范围。[cuBLASLt 13.5 的一维分块路径](https://docs.nvidia.com/cuda/cublas/#d-block-scaling-for-fp8-and-fp4-data-types)针对 FP8 与 FP4，不能从元素转换推出 MXINT8 原生矩阵乘加。
- **INT8 点积**。[PTX dp4a](https://docs.nvidia.com/cuda/parallel-thread-execution/#integer-arithmetic-instructions-dp4a)至少需要 sm_61，P100 的 sm_60 无法使用。[CUDA Binary Utilities 表 8](https://docs.nvidia.com/cuda/cuda-binary-utilities/#blackwell-and-rubin-instruction-set)确认 Rubin 的 IDP4A，将此项与 Tensor Core 输入分开。

### 变体的计算能力推导

以下八个变体按[驱动 580.95.05 的设备 ID](https://download.nvidia.com/XFree86/Linux-x86_64/580.95.05/README/supportedchips.html)匹配 [GPU Admin Tools 的芯片区间](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_chips.py)，再用 [MIG 指南表 1](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html) 中同一芯片的 CC 推导编译目标。表 1 没有逐项列出这八个变体。计算能力仅用于核对指令条件，不能移用其他板卡的峰值、MIG 实例数或供货状态。

| 变体 | PCI ID | 芯片 | 推导 CC |
| --- | --- | --- | --- |
| A800 SXM4 80 GB、PCIe 80 GB、Active 40 GB | 20F3、20F5 / 1799、20F6 | GA100 | 8.0 |
| H800 PCIe、SXM5、NVL | 2322、2324、233A | GH100 | 9.0 |
| H20 SXM5 141 GB | 232C / 2063 | GH100 | 9.0 |
| RTX PRO 5000 Blackwell Laptop | 2C38 | GB203 | 12.0 |

H800 和 H20 的封装另查[子系统属性](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_properties.py)。H20-3e 的 141 GB 容量与 232C 来自 [NIM 设备配置](https://docs.nvidia.com/nim/large-language-models/2.0.13/reference/support-matrix/)，另有 [NIM 2.1.1 的 TP4 配置](https://docs.nvidia.com/nim/vision-language-models/2.1.1/support-matrix.html)。

独立交叉检查包括 [Utah CHPC 的 Active 卡](https://www.chpc.utah.edu/documentation/guides/gpus-accelerators.php)、[A800 SXM4](https://github.com/tensorflow/tensorflow/issues/62661)、[A800 PCIe](https://github.com/sgl-project/sglang/issues/20550)、[H800 NVL](https://github.com/sgl-project/sglang/issues/30936)、[H20-3e](https://github.com/sgl-project/sglang/issues/25673) 和 [RTX PRO 5000 Laptop](https://github.com/anomalyco/opencode/issues/15059#issuecomment-4400088791) 的社区设备日志，以及 H800 [PCIe](https://pctechvault.com/gpu/nvidia-h800-pcie-80-gb/) 与 [SXM5](https://pctechvault.com/gpu/nvidia-h800-sxm5/) 的第三方规格表。上述检查没有运行实卡基准。

剩余 68 格集中在 B100、Rubin CPX、Rubin Ultra 三款。保留已指明变体的产品表与软件结论。

## 逐项调查

| 产品 | 已区分的范围与待核内容 | 主要证据 |
| --- | --- | --- |
| P100 | SXM2 16 GB 和 PCIe 12、16 GB 分列。PCIe 带宽采用较晚数据表的 549 / 732 GB/s，保留早期 540 / 720 GB/s 差异。 | nv-p100pci、nv-p100、nv-p100s |
| TITAN Xp | 2017 年 GP102、3840 核与 12 GB GDDR5X，和 TITAN X Pascal 分开。CC 6.1 可做整数点积，不能当成 Tensor Core。 | nv-txp、nv-dp、nv-legacy |
| V100 | 16 / 32 GB 各有 PCIe 和 SXM2，按单 GPU 记录。独立核对接口、供电和 FP16 矩阵峰值。 | nv-v100、nv-vpc、nv-v11、nv-v32a |
| T4 | 额外收入 Turing 推理卡。带宽用 Ada 白皮书表 5 的 320 GB/s。保留早期资料 300 GB/s 和产品页 320+ 的差异。 | nv-ge、nv-t4、nv-t4sp |
| TITAN RTX | 24 GB TU102，CC 7.5。白皮书表 9 列出 FP16 输入搭配 FP16 或 FP32 累加均为 130.5 TFLOP/s。发布稿中 NVLink 数值的方向不详，暂不与双向带宽混排。 | nv-ga10、nv-cc、nv-d-titan-rtx |
| A10 | 24 GB GDDR6、150 W、CC 8.6。稀疏与稠密按数据表两列原值记录。 | nv-a10、nv-d3、nv-cc |
| A100 | 40 / 80 GB 各有 SXM4 和 PCIe，80 GB 两版带宽分别为 2039 / 1935 GB/s。PCIe 80 GB 公布于 2021-06-28。 | nv-a100、nv-da80、nv-aa1、nv-a180pc |
| A800 | 分开收录 40 GB Active、80 GB PCIe 与 80 GB HGX 水冷配置。Lenovo 正文和规格表对 HBM 代际有分歧。未把系列首次销售报道日赋给具体选件。 | nv-a800、nv-a8s、nv-ha、nv-seck |
| A30 | 24 GB HBM2、165 W，MIG 最多 4 个实例。FP64 通用和矩阵分别列出。 | nv-a30、nv-mig |
| A40 | PCIe 48 GB ECC GDDR6，按 GA102 白皮书的 Boost 频率分开列出累加精度。 | nv-a40、nv-ga10 |
| RTX A4000 / A5000 | 桌面工作站版分别为 16 / 24 GB。单精度按 GPU Boost 录入，Tensor 汇总值未标明乘数和累加器，保留在计算说明中。A5000 双卡带宽按双向 112.5 GB/s。 | nv-rtx-amp-ann、nv-a4000、nv-a5000 |
| RTX A6000 | 48 GB 工作站版。CC 8.6 可做 BF16 矩阵乘加，FP8 原生矩阵指令未满足目标要求。 | nv-a6000、nv-ga10、nv-cc、nv-ptx |
| RTX 6000 Ada | 48 GB、AD102、CC 8.9，独立于前代 A6000 和后代 RTX PRO 6000。 | nv-ada6、nv-gb、nv-ge |
| L4 | 24 GB AD104，72 W，PCIe 4.0 ×16。白皮书表 5 明列 FP8 稠密 242 和稀疏 485 TFLOP/s，保留原值。 | nv-ge、nv-l4、nv-dh1 |
| L40 | 48 GB PCIe 版本，原厂表列稠密 FP8 362 TFLOP/s。 | nv-l40、nv-dl |
| L40S | 功率上限 350 W。FP16、BF16 原表为 362.05 / 733 TFLOP/s，保留两项原值。 | nv-l40s、nv-dl4 |
| H100 | SXM5 80 / 94 GB、PCIe 80 GB、NVL 94 GB。SXM5 94 GB 的 HBM2e 记录限定在四路 HGX 的 PS 配置。NVL 两卡容量 188 GB 不写进单卡字段。 | nv-h100、nv-hpc、nv-hpc2、nv-mig |
| H800 | SXM5 80 GB、PCIe 80 GB 和 NVL 94 GB 单列。PCIe 采用 Lenovo 修正的 FP64。NVL 的峰值栏待定。DeepSeek-V3 论文支持集群采用 H800 与 E4M3，但没有逐张板卡料号。 | nv-h8s、nv-h8xtra、nv-h20l、nv-ds |
| H200 | SXM5 和 NVL 都为 141 GB HBM3e。NVL 使用桥接。整数行按 TOPS 归组，保留原网页误用 TFLOPS 的注记。 | nv-h200、nv-h2n、nv-mig |
| H20 | 96 GB 的 GH100、CC 9.0 与 MIG 来自官方表。功耗、带宽、部分峰值取第三方补证。141 GB 由 232C 子系统确认 SXM，按 GH100 推导指令目标。 | nv-mig、nv-hcc、nv-h20l、nv-aa、nv-h20g |
| B100 | 2024 年联合公告列入规划，[厂商历史简报存档](https://catalogone.com/wp-content/uploads/2024/06/NVIDIA-Blackwell-Technical-Brief.pdf#page=19) 表 3 只列初步规格。六种精度按预告目标标条件，未确认同名硬件实际交付或正式取消，状态为已公布。 | nv-b100a、nv-b100-spec、nv-hgx、nv-aws |
| B200 | 180 GB SXM6。HGX 八卡合计、单个模组和含 Grace CPU 的集成平台分开。 | nv-mig、nv-hgxr、nv-hgx、nv-bwgg |
| B300 | HGX 288 GB 与 Dell XE9785 标注的 270 GB、1100 W 配置各建一条，不共用功耗或峰值。 | nv-mig、nv-hgxr、nv-b3w |
| RTX PRO 5000 Blackwell | 工作站 48 / 72 GB 和移动 24 GB。72 GB 的公开资料月份与正式上市日有别。移动版功耗范围 95–175 W，按 2C38 的 GB203 单独推导 CC。 | nv-p5、nv-prox、nv-d5b、nv-prol、nv-mig |
| RTX PRO 6000 Blackwell | 工作站、Max-Q、服务器均为 96 GB。两种工作站时钟和峰值分开。服务器未明确稀疏条件的宣传峰值仅附注。 | nv-gb、nv-p6、nv-prom、nv-p6s |
| GeForce RTX 3070 / 3080 / 3090 | 首发创始版分别为 8 / 10 / 24 GB，所有算力按原表 Boost 频率。RTX 3070 的 46 个启用 SM 和完整 GA104 的 48 个 SM 分开。RTX 3090 的两种累加分别有稠密和稀疏记录。 | nv-ga10、nv-d30、nv-d3070、nv-d3080、nv-d3090 |
| GeForce RTX 4090 | 桌面 24 GB，按白皮书的 2520 MHz 列出 FP16 / FP32 两种累加路径的理论值。 | nv-ge、nv-d40、nv-eb |
| GeForce RTX 5090 | 桌面 32 GB，FP32 按 21,760 核 × 2.41 GHz × 2 推导。未用厂商 AI TOPS 反推稠密值。 | nv-g5090、nv-g5090b、nv-fpz |
| Rubin GPU | 288 GB HBM4 的单 GPU 栏。Vera Rubin NVL72 已有交付公告，具体首发交付日待查。 | nv-hgx、nv-rubi、nv-drs2、nv-rubcc |
| Rubin CPX | 面向长上下文预填充。公告列出 128 GB GDDR7 与 NVFP4 上限，稀疏和交付条件仍待核。 | nv-rb |
| Rubin Ultra 与后续架构 | Rubin Ultra 按公开路线记录。Feynman 目前仅收入架构词条，未构造在售板卡。 | nv-xr、nv-feynman |

## 如何核对一次选卡

1. 先查 [MIG 产品表](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html) 与 [CUDA 型号表](https://developer.nvidia.com/cuda/gpus)。B200 对应 GB100、CC 10.0，RTX PRO 5000 48 GB 对应 GB202、CC 12.0。72 GB 依据共用工作站产品表与同名 CC 分组，MIG 产品表尚未单列其容量。这是变体映射中应优先复核的一项。
2. 在 [CUDA 编程指南表 34–36](https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html) 查目标支持的输入类型，再按 [PTX 9.5](https://docs.nvidia.com/cuda/parallel-thread-execution/#warp-level-matrix-instructions-mma) 核实操作数、块级缩放因子及目标后缀。B200 的示例采用 `sm_100a` 下的 `tcgen05.mma`，工作站用 `sm_120a` 下的 `mma.sync`。库内记录的是可定位指令族的限定符，省略寄存器、描述符和调用参数，不能直接粘贴编译。
3. `kind::f8f6f4` 路径不使用块级缩放因子，单独列出 E2M1、E2M3、E3M2。MXFP4 的 K=64 示例使用两组 UE8M0，NVFP4 使用四组 UE4M3 并由软件处理 FP32 张量级缩放因子。转换条目的 `cvt` 仅证明所列数据转换与打包。
4. [Transformer Engine 2.22 矩阵及脚注](https://docs.nvidia.com/deeplearning/transformer-engine/support_matrix.html) 允许 CC 10.0 / 10.3 使用 MXFP8 和完整 NVFP4 配方。CC 12.0 的全布局 MXFP8 配方受限，独立 TN 另见 [cuBLASLt 表 4](https://docs.nvidia.com/cuda/cublas/)。NVFP4 脚注仍限定训练关闭 RHT 和随机舍入，但[版本记录](https://github.com/NVIDIA/TransformerEngine/releases)已列出软件随机舍入、RHT 和后续修复。因此按原生指令筛查后，还要复核目标框架和算子版本。
5. 以 NVIDIA、原生矩阵、MXFP8 + MXFP4 + NVFP4 和显存至少 48 GB 查询。本批在“任一满足”和“同时满足”下均有 9 个结果，包括 B200、两个 B300 配置、两个 RTX PRO 5000 工作站版、三个 RTX PRO 6000 和 Rubin GPU。这只说明当前录入条目恰好同时有三种指令路径。若改成 NVFP4 和 BF16 的组合，两种查询的集合会有差异。

## 计算口径与边界

- [HGX 规格表](https://www.nvidia.com/en-us/data-center/hgx/) 的 B200 FP16 为八卡稀疏 36 PFLOP/s。同配置单 GPU 的稠密等价值为 `36 × 1000 ÷ 8 ÷ 2 = 2250 TFLOP/s`。B200 稠密 FP4 为 `72 × 1000 ÷ 8 = 9000 TFLOP/s`。B300 原表稠密 FP4 为 108 PFLOP/s，须直接均摊，不能把稀疏 144 除以 2。HGX 的 FP64 合并行在 B200 按矩阵上限解释，B300 未作归属。Rubin 使用独立单 GPU 栏。
- RTX PRO 5000 的 2064 AI TOPS 依据[产品表脚注](https://gcp-cdnx.nvidia.com/content/dam/en-zz/Solutions/products/workstations/professional-desktop-gpus/rtx-pro-5000-blackwell/workstation-datasheet-blackwell-rtx-pro-5000-5488550-nvidia.pdf#page=3)标为稀疏 FP4。不能据此计算 NVFP4 稠密速度比，CC 的大小也不代表实际吞吐。独立峰值和功耗规格没有共同锁定频率时，商值仅供理论分析。
- Hopper 的部分稠密数是按 [2:4 结构化稀疏原理](https://developer.nvidia.com/blog/?p=67288) 折算的等价值，受原数据取整影响。A800 和 H800 的整机表明确列出 FP64 Tensor 与通用值，精度矩阵另按具体设备 ID 核对 PTX。FP8 大类峰值不能直接作为 E4M3 或 E5M2 的分项峰值。
- [CUDA 13.5 Update 1 发布说明](https://docs.nvidia.com/cuda/cuda-toolkit-release-notes/) 和 [cuBLAS 技术说明](https://developer.nvidia.com/blog/?p=125124) 支持在 Rubin 的 FP64 条目中分开呈现普通双精度、矩阵与基于 TI16 的 Ozaki 仿真 DGEMM。没有将软件仿真吞吐写入普通双精度峰值。
- 全部数值来自公开资料或明确标注的算术换算。本次未在真实 NVIDIA 设备上编译内核、实测训练吞吐或验证收敛。[外链检查](links.md)中的 403 可能影响个别财报和媒体页面访问。厂商动态页面下一版须重核脚注和表头。链接能打开本身不证明取值正确。

## 数据从哪里来，在哪里累加

[A100 的异步复制](https://developer.nvidia.com/blog/nvidia-ampere-architecture-in-depth/)允许全局内存的数据直接进入共享内存。[H100 的 TMA](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth) 进一步用描述符表达一至五维的张量块，图 15 给出地址生成示例。两代都需要显式处理完成和可见性。

[PTX 指令文档](https://docs.nvidia.com/cuda/parallel-thread-execution/) §9.7.17 和 §9.7.18 对矩阵指令有不同约定。Hopper 的 WGMMA 由线程组协作，结果分布在寄存器中。数据中心 Blackwell 的常规 tcgen05.mma 由一个线程即可发起，累加结果保存在张量内存。三代数据流笔记按这些具体路径编写。消费和专业 RTX 的独立指令路径仍按相应编译目标核实。

## 维护入口

[架构记录](../src/data/nvidiaArches.ts) 维护代际关系，[计算能力映射](../src/data/nvidiaCapabilities.ts) 维护 CC、PTX 和软件版本条件，[更正记录](../src/data/nvidiaChanges.ts) 保存冲突与取舍。新增产品时先核对具体 SKU，再决定是否调用共用 CC 配置。不要向没有型号依据的产品传入同系列的 CC。若只补到框架、转换或模拟证据，新增对应层级即可。

从项目根目录执行 `npm run db -- --check` 和 `npm test`，再按[数据指南](data.md)重建数据库。参数发生变化时还应重跑上述筛选，确认条件支持或未知条目没有入选原生矩阵。公开年份、公告、上市和可证实的交付各自独立，文档发布日期只用于确定资料可见的范围。
