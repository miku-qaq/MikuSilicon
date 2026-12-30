# 资料监测报告

此页记录 v2.4.0 于 2026-12-30 对公开来源的检查结果。硬件结论请结合[逐项依据](native-matrix.md)阅读。

554 个地址，263 个新增、变化或访问异常的地址，移除 0 个。
链接可达 491 · 访问受限 16 · 需登录核对 0 · 站点限流，稍后重试 0 · 检查超时 2 · 上游服务异常 8 · 网络异常 37 · 疑似失效，待复核 0 · 连续两次返回未找到 0 · 其他响应 0

自动检查只反映请求结果。复核栏记录最近一次查到的内容和日期，可能早于本次检查。摘录仅覆盖列出的段落。详见[核对方法](source-monitor.md)。

本表中有 195 条资料附复核记录。

| 资料 | 自动检查日期 | HTTP | 变化或状态 | 复核方式与日期 | 核对范围 |
| --- | --- | --- | --- | --- | --- |
| [nv-rtx4090-spec](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | 核对 GeForce RTX 4090 桌面卡的 PCIe 4.0 接口。 |
| [nv-p6s-lenovo](https://lenovopress.lenovo.com/lp2263-thinksystem-nvidia-rtx-pro-6000-blackwell-server-edition-pcie-gen5-gpu) | 2026-12-30 | 200 | 访问受限 | 原文复核 · 2026-12-29 | 核对服务器版 RTX PRO 6000 的主机接口、带宽、Tensor Core 数和可配置功耗范围。 |
| [nv-l4](https://www.nvidia.com/en-us/data-center/l4/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-d3070](https://www.nvidia.com/en-us/geforce/news/geforce-rtx-3070-out-now/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-d3080](https://www.nvidia.com/en-us/geforce/news/geforce-rtx-3080-out-now/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-d3090](https://www.nvidia.com/en-gb/geforce/news/rtx-3090-out-september-24/) | 2026-12-30 | 200 | 内容样本变化，最后修改日期变化，ETag变化 | — | — |
| [nv-a40z](https://www.nvidia.com/en-us/geforce/news/december-2020-nvidia-studio-driver/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-t4sp](https://www.nvidia.com/en-us/data-center/tesla-t4/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | 规格表按 FP16/FP32 混合精度标记 65 FP16 TFLOPS。 |
| [nv-pci-chip](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_chips.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 1B00–1B7F 对应 GP102。设备编号只用来确认芯片归属。 |
| [nv-pci-slot](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_properties.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 2322 和所列子系统对应 PCIe，2324、232C 的所列子系统对应 SXM。 |
| [nv-h20-id](https://docs.nvidia.com/nim/large-language-models/2.0.13/reference/support-matrix/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-nvlink](https://gcp-cdnx.nvidia.com/en-us/data-center/nvlink/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-cc](https://developer.nvidia.com/cuda/gpus) | 2026-12-30 | 206 | ETag变化 | — | — |
| [nv-legacy](https://developer.nvidia.com/cuda/gpus/legacy) | 2026-12-30 | 206 | ETag变化 | — | — |
| [nv-te-sr](https://github.com/NVIDIA/TransformerEngine/pull/3281) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | ptx.cuh · stochastic_round_fp4_e2m1，SM120 / SM121 软件分支 |
| [nv-te-rel](https://github.com/NVIDIA/TransformerEngine/releases) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 2026-09-11 #3281、#3265；11-10 #3300；12-18 #3669、#3708 |
| [nv-nvfp](https://developer.nvidia.com/nvfp4) | 2026-12-30 | 206 | ETag变化 | — | — |
| [nv-txp](https://www.nvidia.com/content/nvidiaGDC/zz/en_ZZ/geforce/products/10series/titan-xp.html) | 2026-12-30 | 200 | 内容样本变化，最后修改日期变化，ETag变化 | — | — |
| [nv-dp](https://arstechnica.com/gadgets/2017/04/nvidia-titan-xp-gp-102-details-price/) | 2026-12-30 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 媒体报道用于核对 TITAN Xp 的开售时间，芯片归属另有 NVIDIA 的设备表。 |
| [nv-tur](https://developer.nvidia.com/blog/nvidia-turing-architecture-in-depth/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [nv-dtxl](https://www.tomshardware.com/news/rtx-a6000-rtx-a40-to-replace-quadro-cards) | 2026-12-30 | 206 | 最后修改日期变化 | — | — |
| [nv-a8s](https://lenovopress.lenovo.com/lp1813-thinksystem-nvidia-a800-pcie-gpu) | 2026-12-30 | 200 | 访问受限 | — | — |
| [nv-h8s](https://lenovopress.lenovo.com/lp1814-thinksystem-nvidia-h800-pcie-gen5-gpu) | 2026-12-30 | 200 | 访问受限 | — | — |
| [nv-seck](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000093/nvda-20230430.htm) | 2026-12-30 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 财报确认 A800、H800 销售情况，未区分容量或接口。 |
| [nv-eb](https://www.nvidia.com/en-us/geforce/news/geforce-rtx-4090-out-now/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-l40s](https://www.nvidia.com/en-gb/data-center/l40s/) | 2026-12-30 | 200 | 内容样本变化，最后修改日期变化，ETag变化 | — | — |
| [nv-h100](https://www.nvidia.com/en-eu/data-center/h100/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | Product Specifications 两列分别为 SXM 80 GB 和 NVL 94 GB。BF16 星号值 1979 与 1671 TFLOPS。 |
| [nv-hpc2](https://lenovopress.lenovo.com/lp1732-thinksystem-nvidia-h100-pcie-gen5-gpu) | 2026-12-30 | 200 | 访问受限 | — | — |
| [nv-h200](https://www.nvidia.com/en-us/data-center/h200/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | 141 GB 两列均为 4.8 TB/s，SXM 与 NVL 的上限为 700 和 600 W。脚注 1 标明初步规格，脚注 2 标明稀疏。 |
| [nv-h20m](https://investor.nvidia.com/news/press-release-details/2025/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2026/default.aspx) | 2026-12-30 | 403 | 检查超时 → 访问受限 | 浏览器复核 · 2026-12-29 | 财报说明 H20 在出口许可调整前的销售情况，未拆分显存版本。 |
| [nv-hgx](https://www.nvidia.com/en-us/data-center/hgx/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-30 | B200 和 B300 八卡表脚注 1、2 分别规定 FP4 和其他精度的换算。Rubin 单 GPU 表的 NVFP4 训练和推理值不能配成二倍。 分辨八卡合计值和单 GPU 规格中的精度标注。 |
| [nv-hgxr](https://docs.nvidia.com/reference-architectures/hgx-ai-factory/components) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-30 | 表 1 的 HGX B300 每卡 288 GB 和 8 TB/s，保留与 Blackwell Ultra 表的差异。 |
| [nv-bwgg](https://lenovopress.lenovo.com/lp2226.pdf#page=3) | 2026-12-30 | 200 | 访问受限 | — | — |
| [nv-b3w](https://www.dell.com/en-gb/shop/ipovw/poweredge-xe9785) | 2026-12-30 | 403 | 访问受限 | 浏览器复核 · 2026-12-29 | 加速器栏列 270 GB、1100 W。安装维护手册另列 288 GB，两种口径并存。 |
| [nv-xe9785-ism](https://www.dell.com/support/manuals/en-au/poweredge-xe9785/xe9785_ism/gpu-specifications?guid=guid-d83763c6-5e2b-4c7f-9543-488455f7e908&lang=en-us) | 2026-12-30 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 手册将 HGX B300 标为 288 GB，与产品页及 A04 规格表的 270 GB 不同。 |
| [nv-p6s](https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | Specifications 的 FP32 为 120 TFLOPS。未用未标注稀疏性的矩阵值推算稠密值。 |
| [nv-prol](https://gcp-cdnx.nvidia.com/en-sg/products/workstations/professional-laptops/compare/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | Laptop GPUs 表及注 4、5。5000 移动版 49.8，1824 为稀疏 FP4，TGP 95–175 W。 |
| [nv-g5090](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-g5090b](https://www.nvidia.com/en-us/geforce/news/rtx-50-series-graphics-cards-gpu-laptop-announcements/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-eb5](https://www.nvidia.com/en-us/geforce/news/rtx-5090-5080-out-now/) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [nv-v100-gtc](https://developer.nvidia.com/blog/?p=7874) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [nv-a100-gtc](https://blogs.nvidia.cn/blog/nvidias-new-ampere-data-center-gpu-in-full-production/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [nv-h200-sc23](https://blogs.nvidia.cn/blog/nvidia-supercharges-hopper-the-worlds-leading-ai-computing-platform/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [nv-h20-xe](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202504/t20250424_24496300.htm) | 2026-12-30 | 403 | 访问受限 | — | — |
| [nv-txp-jp](https://blogs.nvidia.co.jp/blog/titan-xp/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [nv-b300-sheet](https://dam-cdn.nvd.orangelogic.com/AssetLink/1k0p832eq8r5ca0u5383ie5o4tp3bst1.pdf) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | HGX B300 单 GPU 270 GB HBM3E、7.7 TB/s 与 INT8 稀疏 307 TOPS。邻列 GB300 NVL72 及整机合计值分开核对。 |
| [nv-b300-mig-sizes](https://www.nvidia.com/en-eu/technologies/multi-instance-gpu/) | 2026-12-30 | 200 | 新增资料地址 | 原文复核 · 2026-12-30 | 1 × 270 GB 为 MIG 实例配置，不能单独确定显存物理容量或预留比例。 |
| [v-asc-c-types](https://asc.gitcode.com/guide/technical_appendix/floating_point_computation/ascendc_data_type_summary.html) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 区分 950PR / DT 与 960DT 的 MX 输入和共享缩放信息。只用这里的表确认编码与块大小，具体输出查对应接口。 |
| [v-asc-c-mmad](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/Mmad.html) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 960DT 和 950PR / DT 分表列明普通矩阵乘加。混合输入的左右顺序不能互换推定。 |
| [v-asc-c-mmadmx](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/MmadMx.html) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 960DT 和 950PR / DT 的块缩放矩阵乘加。左右缩放因子的逻辑类型另查 Tensor API。 |
| [v-asc-c-tensor-mmad](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/mmad_compute/mmad.html) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 逐侧核对 950PR / DT、960DT 的 ScaleA、ScaleB、C 和偏置。“/”表示该侧无缩放矩阵。 |
| [v-asc-c-hif4-layout](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/cube_store_key_features/c0_element_half.html) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 960DT 的 4 字节共享信息、硬件处理粒度及分形布局。按字节寻址不代表各字节分别是 E8M0 缩放因子。 |
| [v-asc-c-hf32](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute_aux_config/SetHF32Mode.html) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 区分关闭 HF32 后的常规 FP32 矩阵乘与预先舍入到 HF32 的路径。 |
| [v-asc-150-board](https://www.hiascend.com/cn/hardware/accelerator-card/150) | 2026-12-30 | 200 | 新增资料地址 | 原文复核 · 2026-12-30 | 确认 84 GB 标卡采用 Ascend 950PR。此页列 MXFP8 和 HiF8，未列 MXFP6，理论算力未按执行单元拆分。 |
| [v-asc-950-system](https://www.hiascend.com/hardware/cluster) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | 950DT 单颗 96 GB、片上内存带宽上限。单柜互联与整机算力分别列示。 |
| [v-asc-product-map](https://www.hiascend.com/en-sg/document/detail/en/Glossary/productform/hardwaredesc_0001.html) | 2026-12-30 | 200 | 内容样本变化，重定向目标变化 | 原文复核 · 2026-12-29 | Atlas 950 液冷超节点、Atlas 350、Atlas 300I Pro 和 Atlas 200I A2 的处理器归属 |
| [v-asc-910-release](https://www.mindspore.cn/news/en/172) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | 原文复核 · 2026-12-29 | 2018 年公布规划，2019 年 8 月 23 日正式发布。公告给出 256 TFLOPS、512 TOPS 和 310 W。 |
| [v-asc-b-cores](https://github.com/Ascend/agent-skills/blob/155ac37bd169ddb89479af528297cfb2237400aa/skills/ascendc-operator-design/references/hardware-architecture.md#L9-L10) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | B1 和 B2 分别列出 24 个 Cube、48 个 Vector。B3 和 B4 的 Cube 行单位有歧义，另查各自的实验论文。 |
| [v-asc-soc-2022](https://github.com/Ascend/pytorch/blob/27c2d44b4c8eb8fa4f9e2eb41ab5f7c77ec9c5e2/torch_npu/csrc/core/npu/NpuVariables.cpp#L37-L40) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 源码逐项列出 910B1 至 B4，无法单凭枚举值判断容量。 |
| [v-hc25](https://www.huawei.com/cn/news/2025/9/hc-xu-keynote-speech) | 2026-12-30 | 206 | 内容样本变化 | — | — |
| [v-hc25en](https://www.huawei.com/en/news/2025/9/hc-xu-keynote-speech) | 2026-12-30 | 206 | 内容样本变化 | — | — |
| [v-cann925](https://www.hiascend.com/productbulletins/detail/838) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-hc26](https://www.huawei.com/cn/news/2026/9/hc-wang-keynote) | 2026-12-30 | 206 | 内容样本变化 | — | — |
| [v-pr](https://www.hiascend.com/zh/hardware/processor) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-pod](https://www.hiascend.com/activities/dynamic-news/20260918-2) | 2026-12-30 | 200 | 本次缺少样本 | — | — |
| [v-a150, v-a350](https://www.hiascend.com/zh/hardware/accelerator-card) | 2026-12-30 | 200 | 重定向目标变化，本次缺少样本 | v-a150 原文复核 · 2026-12-29 / v-a350 摘录复核 · 2026-12-29 | Atlas 150 技术规格列 84 GB，HBM 1.4 TB/s，最大 600 W，2 卡与 4 卡分别双向 424 与 318 GB/s。 / 旧版检索摘录中可见 112 GB、1.4 TB/s 和 600 W。原链接已变更为 Atlas 150，不再直接提供 350 的表格。 |
| [v-a350launch](https://www.hiascend.com/activities/dynamic-news/20260320-3) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-cann-soc](https://github.com/hicann/cann-bench/blob/master/docs/guide/contributing.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 确认评测指南对 910B、910C 的低精度类型限制，结论限于所列操作。 |
| [v-asc-sgl-mx](https://github.com/sgl-project/sglang/blob/main/docs/docs/hardware-platforms/ascend-npus/optimization/quantization.mdx) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 分开核对 Linear 和 MoE 的 MX 量化路径，开发中的路径不计入已支持。 |
| [v-asc-ms310](https://www.mindspore.cn/docs/zh-CN/r2.0/faq/inference.html) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [v-a2map](https://github.com/Ascend/agent-skills/blob/master/skills/npu-smi/references/device-queries.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 910B3 是芯片名称，不能据此判断整机为 Atlas A3。 |
| [v-a200](https://www.hiascend.com/zh/hardware/accelerator-module-A2) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-b2](https://www.nature.com/articles/s40494-026-03097-z_reference.pdf) | 2026-12-30 | 206 | 上游服务异常 → 链接可达 | 摘录复核 · 2026-12-29 | 实验环境列出 8 颗 910B2，每颗 64 GB。另与作者预印本第 10 页核对。 |
| [v-b4](https://openreview.net/pdf?id=wPepcNWMhs) | 2026-12-30 | 403 | 访问受限 | 摘录复核 · 2026-12-29 | 对照作者预印本第 8 页，20 个 AI Core 和 800 GB/s 理论带宽仅用于 910B4。 |
| [v-h-z100sm-paper](https://link.springer.com/article/10.1007/s42514-024-00200-3) | 2026-12-30 | 200 | 新增资料地址 | 原文复核 · 2026-12-30 | 曙光云平台的 Z100SM 含 64 个计算单元和 16 GB 全局显存。实验使用 DTK 23.04。论文未列目标架构。 |
| [v-h-z100sm-env](https://github.com/ZhangXin8069/PyQCU/blob/727740593fb8c3ff1229d2d1d9ca0a9e093e4711/skills/pyqcu-env-ac9r/references/environment-facts.md#L14) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 作者将计算节点的 Z100SM 对应到 gfx906 并记录每节点 4 卡。仅用于识别型号和目标，未把该节点当作论文的测试机。 |
| [v-h-k500sm-run](https://github.com/SonoL7/strata-qwen4-dcu/blob/12b311e51dc332878f9f8cc0bc3a26837e087fba/README.md#L132-L138) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 作者分别标出 K500SM_AI 和 K100-AI。前者为 120 CU、64 GB，后者为 128 CU、64 GB。两者均报告 gfx928。 |
| [v-h-k500sm-host](https://github.com/SonoL7/strata-qwen4-dcu/blob/12b311e51dc332878f9f8cc0bc3a26837e087fba/data/hardware.zh-CN.md#L31-L45) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 同一项目记录 65,520 MiB、DTK 26.04、HIP 6.3 以及限频现象。结果仅适用于该租用实例，未作额定规格。 |
| [v-h-bw1102-bench](https://github.com/HYGON-AI/flash-train/blob/7f3f4425ee43b5b8a625ca75875783ebc11be8bc/benchmarks/results/gemm-fp32-20260929T143444.json#L3-L16) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 9 月 29 日测试，9 月 30 日提交。设备名 BW1102，计数 8，total_memory_gb 为 144.0。arch 为 unknown，编译目标另查。 |
| [v-h-bw1102-env](https://github.com/HYGON-AI/flash-train/blob/7f3f4425ee43b5b8a625ca75875783ebc11be8bc/benchmarks/ftrain_bench/env.py#L35-L42) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 从当前一张设备读取字节数，除以 2³⁰ 并保留一位小数，实际单位为 GiB。设备总数由另一个字段记录。 |
| [v-h-flash-938](https://github.com/HYGON-AI/flash-train/blob/b9bf519f42b5cb048a79f678e3104038f14cf0a9/docs/usage.md#L105) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 将 BW1100、BW1102、BW1300 并列为 gfx938，说明按 gcnArchName 分派。三者容量、代际和上市情况需分别核实。 |
| [v-h-bw1102-test](https://github.com/HYGON-AI/adapter-das/blob/3b13524b7f793ce935512d6a29a6cedad8336ce0/docs/mamba-state-scatter.md#L29) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | BW1102 使用 DTK 26.10、Torch 2.11、Triton 3.6。47 项测试由 34 项 CPU 检查和 13 项设备测试组成。 |
| [v-h-bw10-list](https://www.qianlima.com/bid-614196607.html) | 2026-12-30 | 200 | 新增资料地址 | 原文复核 · 2026-12-30 | DCU-3G BW10 与 DCU-3G BW100 分列。该转载只为代际提供旁证，不能证明厂商已公布单卡参数或实际交付。 公开转载的清单可查，直接访问可能需要验证。 |
| [v-h-bw10-table](https://github.com/Sherlolo/hcu-infer-pilot/blob/eb005842a679aaee19ea69638ab62abd882e6c1f/skills/kernel-hip-handbook/references/BW150硬件介绍.md#L39-L49) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 表列 BW10 为 gfx936、48 CU、31 GB。缺少同时包含设备 ID、架构和 CU 数的原始设备输出。 |
| [v-h-bw10-node](https://github.com/Sherlolo/hcu-infer-pilot/blob/eb005842a679aaee19ea69638ab62abd882e6c1f/skills/kernel-triton-optimize/references/long_form_intro_zh.md#L789-L830) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 同一项目的八卡记录也将 BW10 写为 gfx936、48 CU。与硬件对照表同源。 |
| [v-h-bw10-gemm](https://github.com/benyuereal/llm-optimize/blob/58944bc581319f79a2f61328d40905192ead8c03/vllm/gemm-optimize/gemma4/README.md#L137) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 作者写明目标为 gfx936，但使用了 80 CU 的调优参数。与另一项目的 48 CU 记录冲突。 |
| [v-h-z100-paddle](https://cloud.baidu.com/support/news?action=detail&id=2619) | 2026-12-30 | 200 | ETag变化 | 原文复核 · 2026-12-29 | 飞桨和海光的联合测试明确使用 DCU-Z100。公告时间只用于确认当时已有该型号。 |
| [v-h-kai-ctyun](https://www.ctyun.cn/document/10029787/11102130) | 2026-12-30 | 206 | 内容样本变化，ETag变化 | 原文复核 · 2026-12-29 | K100-AI 单卡 64 GB，显存带宽 896 GB/s，FP16 196 TFLOPS。未列显存代际与 PCIe 版本。 |
| [v-h-s4000-event](https://nb.zol.com.cn/1284/12844828.html) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | 正文将 3.15 PFLOPS 一项写为 FP8/FP16，现场表格为 FP8/FP6。按表格记录。 |
| [v-h-dc4-sse](https://sns.sseinfo.com/qadetail.do?weiboId=1799342) | 2026-12-30 | 200 | 新增资料地址 | 原文复核 · 2026-12-30 | 确认 12 月 15 日发布，回复时处于客户验证与量产准备阶段。公司列出 288 GB、7.2 TB/s、FP16、FP8、MXFP4 和 NVFP4，未逐款点名。型号依据另见大会设计表。 |
| [v-h-s2-64](https://q4.itc.cn/images01/20261215/3e6e4ecaa8e64bac9e13c607e691ff9a.png) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 整机 FP8 为 83 PFLOPS，FP4 为 166 PFLOPS，显存 9.2 TB，聚合显存带宽 217.6 TB/s。单卡数值仅可按卡数估算。 |
| [v-h-s2-96](https://q2.itc.cn/images01/20261215/d9f7d17c438541a38f2b20492ca605ff.png) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 风冷方案的 FP8 为 125 PFLOPS，FP4 为 250 PFLOPS，显存 13.8 TB，聚合显存带宽 326.4 TB/s。与 scaleX96 分开记录。 |
| [v-h-s4-topology](https://q5.itc.cn/images01/20261215/81b64a9b67c547449f8485ac395894b0.png) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 两列分别写明 96 颗与 192 颗 S4000。用于识别整机对比表的芯片型号，不能单独证明单卡 BF16 能力。 |
| [v-h-s4-96](https://q8.itc.cn/images01/20261215/3028d7778acf4896987a6dc6110117d6.png) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 整机 FP16 与 BF16 合列 151 PFLOPS，未给出单卡 BF16 指令或独立数值。 |
| [v-h-s4-192](https://q0.itc.cn/images01/20261215/e34ac3c613c449da8d97c849891df1e5.png) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 整机 FP16 与 BF16 合列 302 PFLOPS，未给出单卡 BF16 指令或独立数值。 |
| [v-h-scalex](https://www.sugon.com/product/storage/news_detail/3091?cate_p_id=) | 2026-12-30 | 200 | 新增资料地址 | 原文复核 · 2026-12-30 | 12 台 scaleX8 可互联为 96 卡风冷系统。单柜的 scaleX96、scaleX192 和液冷的 scaleX64 另列。具体卡型见同期演示页。 |
| [v-h-kai-paddle](https://github.com/PaddlePaddle/PaddleNLP/blob/1ea1f5079fe4ae0a39348466a6c5d67bbc63143c/llm/docs/dcu_install.md#L1-L20) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 文档点名 K100_AI 并给出设备编号 6210 与驱动版本。仅追溯型号，未注明容量。 |
| [v-h-zl-glm](https://github.com/yuguo-Jack/ChatGLM-6B-in-DeepSpeed-Chat/blob/3c4cfeab535878ad8a45d3578e0f5ef468810146/README.md#L19-L77) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 代码提交中的环境说明明确列出八张 Z100L 32G。提交日期用于追溯该配置，与正式发布日分开。 |
| [v-h-zl-glm-half](https://github.com/yuguo-Jack/ChatGLM-6B-in-DeepSpeed-Chat/blob/3c4cfeab535878ad8a45d3578e0f5ef468810146/training/utils/ds_utils.py#L32-L40) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 训练配置开启 FP16。仅作软件训练路径，不能确定底层矩阵指令。 |
| [v-h-bw150-purchase](https://bj.zhiliaobiaoxun.com/article/85979778) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | 原文列出中科可控 BW150-E5x16 64 GB 双宽 GPU 卡。仅用来追溯型号，不作为海光官宣或实际交付证明。 |
| [v-h-zl-host](https://www.bilibili.com/video/BV1KKY4e8EC6/) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | 作者将 Z100L 归为深算一号。只作第三方代际记录，不用于确认显存或首发时间。 |
| [v-h-zl-nodes](https://github.com/liudun20150508/dcu-vllm-deploy/blob/417a388e098e45403c4d616cd6ed8f72ee78be0e/README.md#L46-L50) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 集群记录列出四张 16 GB Z100L，对应深算一号和 gfx906。容量仅用于这一配置。 |
| [v-h-bw-fly](https://t.cj.sina.com.cn/articles/view/7910607064/1d78248d800101e2q6) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | 方案明确列出深算三号 BW100、64 GB HBM。仅对应报道的整机配置。 |
| [v-h-bw150-campus](https://www.sohu.com/a/1079793750_100273984) | 2026-12-30 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 单卡 BW150 配备 64 GB HBM，多卡通过 HSL 桥接。只说明该方案，不推定所有板卡的容量。 |
| [v-h-bw100-host](https://github.com/Niko1221/Strata/issues/6961) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 作者确认 BW100 实机报告 gfx936:sramecc+:xnack-。构建选项中的 gfx906 兼容宏不是这台设备的目标。 |
| [v-h-bw100-run](https://github.com/nightthink/DCU-Model-Deploy/blob/11862eff780da339a27f8593bfe40ed9293547bc/README.md#L145) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 作者将本机 BW100 与 gfx936 对应，另列上游 K100-AI 的 gfx928 环境。仅确认测试配置。 |
| [v-h-bw-series](https://www.transwarp.cn/news/2537) | 2026-12-30 | 206 | 新增内容样本 | 原文复核 · 2026-12-29 | 方案将 BW 系列列为海光深算三号。此处仅用于判断系列归属，不把 BW150 的测试结果转移到 BW10。 |
| [v-h-k100-64-cluster](https://github.com/Ntimesp/dcu-vllm-cluster/blob/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md#L1-L103) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 作者记录了两张 K100，每卡 64 GB，目标 gfx926。单卡与双卡命令均指定 float16。测试在 4 月 3–4 日进行，文档于 4 月 14 日提交。第 76–96 行报告卡内单向 364 / 379 GB/s、跨插槽双向 10.28 GB/s。 |
| [v-h-ck-target](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/include/ck/ck.hpp#L50-L59) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | gfx906、gfx926、gfx928、gfx936、gfx938 等目标启用双路 FP16 与四路 INT8 点积。矩阵乘加须另查对应的内建函数。 |
| [v-h-ck-dot](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/include/ck/utility/inner_product.hpp#L74-L176) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 内联汇编分别调用 v_dot2_f32_f16 和 v_dot4_i32_i8，累加器为 FP32 和 INT32。 |
| [v-h-ck-mmac](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/include/ck/utility/hcu_mmac.hpp#L12-L164) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | gfx926 有 FP32 的 K=4 入口。gfx936 和 gfx938 均有 FP64 的 K=4 和有符号 INT4 的 K=64 入口，分别写入 double4_t 和 int32x4_t。 |
| [v-h-936-f8](https://github.com/HYGON-AI/Moe/blob/426d3f63845087d3176e655419a6144c150b49c3/csrc_for_aiter/936_938/moe_w8a8_fp8_wasp.h#L177-L188) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 海光明确说明 gfx936 缺少原生 FP8 MMAC。保留多架构编译分支不代表能直接执行此指令。 |
| [v-h-humming-mmac](https://github.com/HYGON-AI/humming-das/blob/7f35fe45656489de4bd2ea2734cc1744c0825e59/humming/include/humming/mma/hip/mmac.cuh#L71-L83) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 左右输入各自选择 FP8 或 BF8。四个 16×16×32 的 LIT 内建函数均使用 FP32 累加器，参数中没有块缩放因子。 |
| [v-h-humming-mx](https://github.com/HYGON-AI/humming-das/blob/7f35fe45656489de4bd2ea2734cc1744c0825e59/README.md#L10) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 每 32 个元素一组。gfx938 用原生 FP8 MMAC，在 HIP 内核中另行应用缩放因子。gfx936 先将 FP8 展开为 FP16。 |
| [v-h-isa-features, v-h-triton-family](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/amd/lib/TritonAMDGPUToLLVM/TargetUtils.cpp#L104-L132) | 2026-12-30 | 206 | 新增资料地址 | v-h-isa-features 原文复核 · 2026-12-30 / v-h-triton-family 原文复核 · 2026-12-30 | gfx938 启用 MAMC_FP8，gfx928 和 gfx936 未启用。三者均未启用 MMAC_FP6FP4 和 MMAC_SCALE。特性表仅描述所列目标，不能据此推断板卡型号。 / 编译器把 gfx928、gfx936、gfx938 和 gfx92a 交给 CDNA3 分支。此处只描述编译器分派，不指代海光的产品代际。 |
| [v-h-triton-pass, v-h-triton-upcast](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/AccelerateHCUMatmul.cpp#L2451-L2469) | 2026-12-30 | 206 | 新增资料地址 | v-h-triton-pass 原文复核 · 2026-12-30 / v-h-triton-upcast 原文复核 · 2026-12-30 | CDNA3 分支使用 v3。仅 CDNA4 或带 MMAC_FP6FP4 标记的目标会注册直接处理 F8F6F4 分块缩放的规则。普通矩阵乘加与展开模拟单独注册。 / 此重写要求沿 K 维打包、二维数据，不接受同时传入两侧缩放因子。先用 UpcastMXFPOp 应用单侧缩放并展开成 FP16 或 BF16，再生成普通 DotOp。 |
| [v-h-triton-mmac, v-h-triton-fp4](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/MmacGroup.cpp#L57-L85) | 2026-12-30 | 206 | 新增资料地址 | v-h-triton-mmac 原文复核 · 2026-12-30 / v-h-triton-fp4 原文复核 · 2026-12-30 | 在 v3 且没有 MAMC_FP8 时，编译器明确报告缺少原生支持，并将两侧 E4M3FN 或 E5M2 操作数都转换为 FP16。 / 普通 FP4 和读取缩放因子的 FP4 条目分别以 v4、v5 为键。查询版本与操作数类型组合无匹配时，指令选择返回失败。 |
| [v-h-triton-lowering](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/amd/lib/TritonAMDGPUToLLVM/UpcastMXFPToLLVM.cpp#L99-L200) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | E2M1 每字节打包两个值，E4M3 和 E5M2 每字节一个值，每 32 个元素使用一个指数缩放因子。CDNA3 分支用软件展开 MXFP4。 |
| [v-h-938-fp4](https://github.com/HYGON-AI/deepgemm-das/blob/9b78e28fb59569dc90ee6b6b6069bf24473dfff3/csrc/arch/gfx936_gfx938_shared/paged_mqa_logits/paged_mqa_logits_fp4_row_reuse.cu#L20-L34) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 海光明确说明 gfx938 没有 FP4 MMAC。此内核可转为 E4M3，缩放范围过大时改走 BF16。gfx936 和 gfx928 在此内核使用 BF16。 |
| [v-h-ai-log](https://github.com/gpustack/gpustack/issues/4380) | 2026-12-30 | 206 | 内容样本变化 | 原文复核 · 2026-12-29 | K100_AI 枚举为 gfx928，仅为所报环境。 |
| [v-h-lc](https://raw.githubusercontent.com/Hong-agent/K100LC-RT4/main/REPRODUCE.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | K100_LC、gfx926，RT4 转换推理不能证明原生 NVFP4。 |
| [v-h-channel](https://github.com/HYGON-AI/adapter-das/blob/main/docs/history/l15-readiness-202611-log.md#L564-L651) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | SGLang 0.5.22 · baa9bef，11 月 3 日启动。后续 eager trace 的 adapter 含未提交改动。 |
| [v-h-qwen35](https://github.com/HYGON-AI/inference-cookbook-das/blob/main/docs/model-deployment/vllm/qwen3.5.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | Qwen3.5-27B-Channel-FP8 的 vLLM 命令限 BW1100。 |
| [v-h-z100-gfx](https://github.com/DeepGenGroup/DeepGen/releases/tag/v1.3.1) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 公开编译器项目明确列出 Hygon DCU Z100 的编译目标 gfx906，具体指令另据海光的 HYTLASS。 |
| [v-h-quant-api](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/aiter/ops/quant.py#L220-L311) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 前者的 E4M3FN 输出可显式指定 32 元素组和 E8M0，后者每 32 个元素写入 16 字节 FP4 和一个 E8M0 缩放因子。 |
| [v-h-quant-pack](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/quant_kernels.cu#L140-L258) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 核对 E8M0 指数写入、E2M1 软件舍入与双元素打包、gfx936 的 E4M3 软件转换和两种入口的实际分发。 |
| [v-h-block-cast](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/blockwise_scaled_cast_transpose.cu#L113-L202) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx938 经打包指令转出 E5M2，其他目标使用软件舍入分支。这里只核对 gfx936、gfx938。 |
| [v-h-block-spec](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/docs/blockwise_scaling_cast_transpose.md#L43-L81) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 此入口以 128 个值分块，反量化缩放因子存为 FP32。允许输出 float8_e5m2。 |
| [v-h-rotate-fp4](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/docs/dsv4_rotate_quant.md#L60-L75) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx936 和 gfx938 缺少原生 E2M1 硬件，未移植旋转后输出 FP4 的接口。独立分组量化另有软件实现。 |
| [v-h-rms-quant](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/docs/rmsnorm_quant.md#L335-L349) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx938 有 BF16 输入、组长 32 的 FP8 与 E8M0 输出测试。gfx936 无此融合输出，独立分组量化另查。 |
| [v-h-rms-mx](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/rmsnorm_quant_kernels.cu#L280-L326) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 使用最大有限值 448 的 E4M3FN，分组写入缩放因子的八位指数。组长 32 时另有可选重排。 |
| [v-h-xla-paths, v-h-xla](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L138-L146) | 2026-12-30 | 206 | 检查超时 → 链接可达 | v-h-xla-paths 原文复核 · 2026-12-29 / v-h-xla 原文复核 · 2026-12-29 | OCP FP8 仅列 gfx92a、gfx946，MX 仅列 gfx946。只描述 XLA 的目标判断。 / K100、K100AI、BW1000、BW1100 分别对应 gfx926、gfx928、gfx936、gfx938。仅用于辨认目标，不代表 XLA 启用全部原语。 |
| [v-h-dcgm](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 记录设备编号与工具回退名称。显存和计算单元映射仅为软件默认值。 |
| [v-h-edpp](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/edpp.go#L54-L55) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 6320 和 6430 在诊断代码中分别对应 gfx936 与 gfx938。 |
| [v-h-driver](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/compatibility.go#L40-L86) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | Z、K 及 BW 九种型号的 DTK 26.04 检查档位为驱动 6.3.30，老版本另列。 |
| [v-h-pool](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/hcu-ci-k8s-v0281.md#L29-L30) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | BW1000 与 BW1100 分别使用 gfx936 和 gfx938 资源池。 |
| [v-h-938-host](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/validation/v0281-gfx938-provenance.md#L78-L79) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 8 卡 BW1100 节点报告 gfx938，单卡可见 147440 MiB。该记录不覆盖全部容量。 |
| [v-h-target](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/arch/config.h#L64-L115) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx926 有独立实现。gfx928、gfx936、gfx938 共用 MMAC 接口，gfx938 另有 LIT 扩展。 |
| [v-h-926](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx926.hpp#L41-L73) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 内联汇编直接调用 FP32 矩阵乘加，不能由此推定低精度路径。 |
| [v-h-mmac](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/arch/mmac_gfx9.h#L36-L100) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 分别核对 FP32、TF32、FP16、BF16 和有符号 INT8 的内建函数及累加寄存器。 |
| [v-h-dot](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx906.hpp#L41-L88) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 四路 INT8 或两路 FP16 向量点积，适用范围由目标宏限定。 |
| [v-h-f8](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx938.hpp#L191-L293) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | fp8 与 bf8 的两种同型和两种混合输入都有对应内建函数。 |
| [v-h-traits](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/atom/mma_traits_gfx938.hpp#L143-L182) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 输入元素类型分别绑定到 E4M3 或 E5M2，C 和 D 为 float。 |
| [v-h-f8-encoding](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/float8.h#L221-L311) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | E4M3 的最大有限值为 448，保留有符号零。E5M2 最大有限值为 57344。结合 AITER 的 dtype 核对，未推及 FNUZ。 |
| [v-h-moe](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/CHANGELOG.md#L10-L19) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx938 示例接受 FP8、INT8，gfx936 示例接受 INT8。反量化在写回前按行、列执行。 |
| [v-h-f8-test](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/op_tests/test_grouped_gemm.py#L62-L99) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 测试明确指定 float8_e4m3fn、float8_e5m2，说明 gfx936 缺少 FP8 MMAC，gfx938 启用测试。 |
| [v-h-upconvert](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/dsv4_gather_upconvert.cu#L50-L109) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx936 软件解码 E4M3FN，gfx938 使用打包转换。两者均用 FP32 缩放后转入 BF16。 |
| [v-h-dc2-interactive](https://www.nbd.com.cn/articles/2023-09-05/3006234.html) | 2026-12-30 | 200 | 内容样本变化，ETag变化 | — | — |
| [v-h-dc3-sale](https://dataclouds.cninfo.com.cn/shgonggao/investor/2025/20251210/0d17c6e844b64a66ab07bf268afaa827.PDF#page=7) | 2026-12-30 | 555 | 上游服务异常 | 原文复核 · 2026-12-29 | 公司确认深算三号已投入市场，四号当时仍在研发。未给出首批供货日。 |
| [v-h-bw-code](https://github.com/HYGON-AI/hcu-dcgm/blob/b223b72ee0c0079ad1b93a637fc96e00636f7a65/pkg/dcgm/structs.go#L751-L780) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | BW10、BW100、BW150 已见于该版本。日期按型号记录，未注明具体显存。 |
| [v-h-bw144-may](https://github.com/HYGON-AI/inference-cookbook-das/blob/f935b1d71d6a599884a54e07a2b3643ea2be934d/docs/model-deployment/sglang/minimax-m2.5.md#L13) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 该版已列出 BW1100 144 GB 的八卡配置，时间不外推到 96 GB。 |
| [v-h-bw-build](https://github.com/lutianshu824/ktransformers-dcu/blob/238f012d06bb0e28d56b519c1a4f3a7d37e5ad1c/README.md#L30-L34) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 作者以 BW100、BW150 为 gfx936 示例。只作为软件适配线索。 |
| [v-h-gznu](https://cyber.gznu.edu.cn/info/1161/2481.htm) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [v-h-ihep-bw](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm) | 2026-12-30 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 中标公告列出 BW1000 64G OAM 八卡模组，单卡为 64 GB HBM2e，带宽要求为 1.8 TB/s。采购要求不代表实测结果或交付日期。 |
| [v-h-rune](https://docs.poxiaoshi.cn/ecosystem/hygon/driver-runtime/) | 2026-12-30 | 200 | 访问受限 | 浏览器复核 · 2026-12-29 | 驱动兼容表列出 BW150 与 BW10。表内版本号不用于推断单卡算力。 |
| [v-h-bw96](https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | Step-5-Preview 的 IFB 配置明确列出 96G，另外两项为 144GB。 |
| [v-h-bw144](https://github.com/HYGON-AI/inference-cookbook-das/blob/a09845340979473d0663be2306e842476dbcfe80/docs/model-deployment/vllm/step5.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 该版本的 IFB、Prefill 和 Decode 三行均列出 BW1100 144GB。 |
| [v-h-bw-capacity](https://github.com/HYGON-AI/inference-cookbook-das/blob/f8c6740a57c89bc6ef8b69cecfd1213a593b6539/docs/model-deployment/sglang/deepseek-v4.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | SGLang 的部署表分别列出 BW100 与 BW1000，均有 64G 的记录。 |
| [v-z100l-exp](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/README.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | Z100L 实验采用 DTK 26.04，属于社区复现实例。 |
| [v-z100l-kernel](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/csrc/rocm/fp8_emu_gemm.cu) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 跟踪查表展开与 ALU 两条模拟路径，后者限定 E4M3FN。 |
| [v-z100l-tests](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/tests/kernels/quantization/test_gfx906_fp8_emu.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 找到逐编码查表与 GEMV 对照的测试定义。本次未执行硬件测试。 |
| [v-bw150-exp](https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | BW150 的 Qwen3-TTS 部署只证明文中给出的软件路径。 |
| [v-hygon-tile](https://github.com/tile-ai/tilelang-hygon/blob/5ad9e91683e6b016b527c2d8b304d05dde88b216/README.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 浏览器复核 · 2026-12-29 | 受测设备清单列出四种 DCU，未细分单卡的指令支持。 |
| [v-ipo](https://static.cninfo.com.cn/finalpage/2022-08-09/1214251824.PDF) | 2026-12-30 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 8100 系列规格与销售记录另用上交所申报稿、注册稿和问询回复核对。 |
| [v-dc3](https://dataclouds.cninfo.com.cn/shgonggao/investor/2025/20251216/f796a43c04ae4ff5a32c3ca43bee6415.PDF) | 2026-12-30 | 555 | 上游服务异常 | 原文复核 · 2026-12-29 | 深算三号已投入市场，四号在研发 |
| [v-dc4](https://static.cninfo.com.cn/finalpage/2026-12-15/1225725460.PDF) | 2026-12-30 | 555 | 上游服务异常 | 原文复核 · 2026-12-29 | DCU-4G 芯粒方案、HSL 与工程样片阶段 |
| [v-dc4check](https://hub.baai.ac.cn/view/60708) | 2026-12-30 | 200 | ETag变化 | — | — |
| [v-dcu-line](https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-08-14/688041_20260814_PPJC.pdf#page=15) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [v-h-qwen](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/qwen3.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | K100_AI、BW100、BW1000 64G 与 BW1100 96G / 144G 条目，部署容量不代表全系列 |
| [v-h-dsv4](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-v4.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | FP8 W8A8、INT8 W8A8 与 0731 版 INT4 W4A8 的部署组合 |
| [v-h-r1](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-r1.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 八卡 INT4 W4A8 推理命令和模型精度配置 |
| [v-h-vl](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/qwen2.5-vl.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | BW1100、BW1000 和 K100_AI 的推荐设备数 |
| [v-cdna2-io](https://www.amd.com/content/dam/amd/en/documents/instinct-business-docs/white-papers/amd-cdna2-white-paper.pdf#page=8) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 8 页区分封装内 400 GB/s 和外部 P2P 或 I/O 的 800 GB/s，后者不能直接当作纯卡间实测。 |
| [v-mi300a-sh5](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/data-sheets/amd-instinct-mi300a-data-sheet.pdf#page=2) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 1 页列 550 W 风冷或液冷、760 W 液冷。第 2 页 1 TB/s 双向总接口与四 APU 系统 384 GB/s P2P 分列。 |
| [v-vllm-a16w4](https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/model_executor/layers/fused_moe/experts/aiter_mxfp4_w4a16_moe.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | gfx942 / gfx950 / gfx1250 的设备门控、静态 MXFP4 权重、激活和并行约束。 |
| [v-vllm-index](https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/models/minimax_m3/amd/indexer_nvfp4.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 仅限 gfx950 的稀疏注意力索引打分，不能据此判定 NVFP4 权重 GEMM。 |
| [v-amd-serve](https://raw.githubusercontent.com/amd/skills/main/skills/serving-llms-on-instinct/reference.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | MI300X 的 MXFP4 / MXFP6 软件反量化，以及该指南所述的 NVFP4 模型加载限制。 |
| [v-primus-mi300x](https://rocm.docs.amd.com/projects/primus/en/v26.8/04-technical-guides/diffusion-models/fp8_training.html) | 2026-12-30 | 200 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | MI300X 延迟缩放配置，示例的 E4M3 / E5M2 名称不界定位流。 |
| [v-mi60-report](https://www.amd.com/content/dam/amd/en/documents/corporate/cr/cn-amd-2019-greater-china.pdf#page=15) | 2026-12-30 | — | 网络异常 | — | — |
| [v-rx69-event](https://www.amd.com/zh-cn/newsroom/press-releases/2020-10-28-amd-radeon-rx-6000-aaa-4k.html) | 2026-12-30 | — | 网络异常 | — | — |
| [v-rx79-event](https://www.amd.com/zh-cn/newsroom/press-releases/2022-11-03-amd-amd-rdna-3.html) | 2026-12-30 | — | 网络异常 | — | — |
| [v-r9700-event](https://www.amd.com/zh-cn/newsroom/press-releases/2025-5-20-amd-introduces-new-radeon-graphics-cards-and-ryzen.html) | 2026-12-30 | — | 网络异常 | — | — |
| [v-mi300-event](https://www.amd.com/en/newsroom/press-releases/2023-12-6-amd-showcases-growing-momentum-for-amd-powered-ai-.html) | 2026-12-30 | — | 网络异常 | — | — |
| [v-mi455x-release](https://newsroom.amd.com/news/aai-2026-helios-update/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-rx57-spec](https://www.amd.com/en/support/downloads/drivers.html/graphics/radeon-rx/radeon-rx-5000-series/amd-radeon-rx-5700-xt.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | RX 5700 XT 的 8 GB、225 W 和 448 GB/s 来自同款规格表。 |
| [v-mi430-design](https://www.amd.com/en/blogs/2026/exascale-was-the-beginning-amd-instinct--mi430x-gpus.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI430X 的双精度设计与四卡拓扑按设计资料记录，未计为量产实测。 |
| [v-mi100](https://www.amd.com/en/products/accelerators/instinct/mi100.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI100 的 32 GB HBM2 与板卡功耗按单卡列出。 |
| [v-mi250x](https://www.amd.com/en/products/accelerators/instinct/mi200/mi250x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI250X 的 128 GB 为整个加速器的容量。 |
| [v-mi300a](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300a.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI300A 的 128 GB 为 APU 统一内存。 |
| [v-mi300x](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI300X 的 192 GB 为单卡容量，八卡平台参数另列。 |
| [v-mi325x](https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x.html) | 2026-12-30 | — | 网络异常 | 浏览器复核 · 2026-12-29 | MI325X 正式产品为 256 GB，保留与早期预告的区别。 |
| [v-mi350x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI350X 采用 288 GB，功耗与 MI355X 分开核对。 |
| [v-mi355x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI355X 为 288 GB、1400 W，不能沿用 MI350X 的功耗。 |
| [v-mi350p](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350p.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI350P 的 PCIe 配置为 144 GB、600 W。 |
| [v-mi455x](https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI455X 的 432 GB 配置与 MI450X 分列。 |
| [v-mi450x](https://www.amd.com/en/products/accelerators/instinct/mi400/mi450x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI450X 的 288 GB 配置与 MI455X 分列。 |
| [v-platform-mi300x](https://www.amd.com/en/products/accelerators/instinct/mi300/platform.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI300X 平台表的总 I/O 与卡间互联使用不同统计范围。 |
| [v-platform-mi325x](https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x/platform.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI325X 的平台带宽与单卡显存带宽分开记录。 |
| [v-platform-mi350x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350x/platform.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI350X 聚合 I/O 包括主机链路，不能全部计为卡间带宽。 |
| [v-platform-mi355x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x/platform.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI355X 按本型号平台表核对聚合带宽。 |
| [v-amd-if](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/product-briefs/amd-instinct-mi350x-platform-brochure.pdf) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 1 页拓扑图区分七条卡间链路和一条主机上行。 |
| [v-cdna](https://www.amd.com/en/technologies/cdna.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 架构概览用于核对代际差异，预计可用时间查具体型号。 |
| [v-cdna-isa1](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/instinct-mi100-cdna1-shader-instruction-set-architecture.pdf) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 131 页核对 INT8、INT4 向量点积与 INT32 累加。 |
| [v-cdna-isa2](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/instinct-mi200-cdna2-instruction-set-architecture.pdf) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 130 页核对 INT8、INT4 向量点积与 INT32 累加。 |
| [v-cdna-isa3](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/amd-instinct-mi300-cdna3-instruction-set-architecture.pdf) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 184–185 页列出有符号向量点积，矩阵路径单独核对。 |
| [v-cdna-isa4](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/amd-instinct-cdna4-instruction-set-architecture.pdf) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-30 | 第 196–197 页列出有符号向量点积，矩阵路径单独核对。 PDF 第 58–59 页列出 F8F6F4 的 CBSZ / BLGP 类型与 ABID[0] 缩放开关。 |
| [v-mi350p-date](https://www.amd.com/en/blogs/2026/amd-instinct-mi350p-pcie-gpus-run-enterprise-ai-on-your.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 公开介绍的日期只用于 MI350P 公布时间。 |
| [v-mi400-update](https://newsroom.amd.com/news/amd-advances-instinct-mi400-series-ai-scientific-computing/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-amd-mlperf](https://www.amd.com/en/blogs/2026/amd-delivers-breakthrough-mlperf-training-6-0-results.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MXFP4 训练结果限于披露的 MI355X、任务与 Primus 软件组合。 |
| [v-aai26](https://newsroom.amd.com/news/aai-2026-mi400-instinct-update/) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-mi430x](https://www.amd.com/en/products/accelerators/instinct/mi400/mi430x.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | 产品问答预计 2027 年可用，未给出确定的上市日。 |
| [v-mi60-spec](https://www.amd.com/en/support/downloads/drivers.html/accelerators/instinct/instinct-mi-series/instinct-mi60.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | MI60 标注的上市日、向量峰值、300 W 峰值功耗、32 GB HBM2、1 TB/s 和接口规格 |
| [v-rx69](https://www.amd.com/en/products/graphics/desktops/radeon/6000-series/amd-radeon-rx-6900-xt.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | RX 6900 XT 为 16 GB，典型板功耗 300 W。OS Support 列出 Windows 10 / 11 64 位和 Linux x86-64。 |
| [v-rx79](https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7900xtx.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | RX 7900 XTX 为 24 GB，典型板功耗 355 W。OS Support 列出 Windows 10 / 11 64 位和 Linux x86-64。 |
| [v-r9700](https://www.amd.com/en/products/graphics/workstations/radeon-ai-pro/ai-9000-series/amd-radeon-ai-pro-r9700.html) | 2026-12-30 | — | 网络异常 | 原文复核 · 2026-12-29 | R9700 为 32 GB，典型板功耗 300 W。 |
| [v-gaudi-dequant](https://docs.habana.ai/en/latest/Release_Notes/Release%20Notes%20v1.23.0.html) | 2026-12-30 | 200 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | MXFP4 权重加载与反量化，用于推理。 |
| [v-gaudi-loader](https://raw.githubusercontent.com/vllm-project/vllm-gaudi/21d8529/vllm_gaudi/models/gptoss_mxfp4.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 每字节解出两个索引并应用块指数，默认目标类型为 BF16。 |
| [v-g3-vision](https://www.intel.com/content/www/us/en/newsroom/news/vision-2024-gaudi-3-ai-accelerator.html) | 2026-12-30 | 200 | ETag变化 | — | — |
| [v-g3pcie-ett](https://cdrdv2-public.intel.com/834416/Gaudi%203%20at%20ETT_9_15_24%20-%20Master%20version%209_15.pdf#page=7) | 2026-12-30 | 403 | 访问受限 | 摘录复核 · 2026-12-29 | 第 7 页列出 HL-338 的 128 GB HBM2e、600 W。FP8 峰值未注明编码与稀疏条件。 |
| [v-g3launch](https://www.intel.com/content/www/us/en/newsroom/news/vision-2024-enterprise-ai-gaudi-3-open-systems-strategy.html) | 2026-12-30 | 200 | ETag变化 | — | — |
| [v-gaudi-inc-fp8](https://github.com/intel/neural-compressor/blob/4d473034e79ad0607a54552fc84c6fe14f73b8a5/neural_compressor/torch/algorithms/fp8_quant/_core/fp_utils.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-gaudi-fp8-test](https://github.com/HabanaAI/gaudi-pytorch-bridge/blob/648445a904451aa3725189d760a91fbeede2a6bf/tests/pytest_working/fp8_utils.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-gaudi-int4](https://github.com/HabanaAI/gaudi-pytorch-bridge/blob/648445a904451aa3725189d760a91fbeede2a6bf/hpu_ops/backend/convert_from_int4_gen.cpp) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-gaudi-int4-test](https://github.com/HabanaAI/gaudi-pytorch-bridge/blob/648445a904451aa3725189d760a91fbeede2a6bf/tests/pytest_working/any_mode/test_hpu_convert_from_int4.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-s5000-mp31](https://github.com/MooreThreads/mate/pull/12) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 开放提案的 Mode A / B 配置，不代表 MATE 默认分发版本。 |
| [v-br100-launch](https://csia-iccad.net.cn/mobile/632671-632672.html?id=15274&newsid=2878567) | 2026-12-30 | — | 网络异常 | — | — |
| [v-mlu370-year](https://static.cninfo.com.cn/finalpage/2022-03-30/1212745235.PDF#page=6) | 2026-12-30 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 第 6 页问题八和第 7 页注释区分 2021 年的 S4、X4 与 2022 年 3 月的 X8。 |
| [v-mt-delivery](https://static.cninfo.com.cn/finalpage/2026-04-27/1225197717.PDF#page=20) | 2026-12-30 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 年报第 23 页确认 S5000 集群投入使用，未细分冷却方式与交付月份。 |
| [v-mate](https://github.com/MooreThreads/mate/blob/1039abeac4ba08098eb3650b567ad852dc446ada/README.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-mate-fa](https://github.com/MooreThreads/mate/blob/1039abeac4ba08098eb3650b567ad852dc446ada/docs/flash_attention.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-mate-w4a8](https://github.com/MooreThreads/mate/blob/1039abeac4ba08098eb3650b567ad852dc446ada/wrappers/DeepGEMM/deep_gemm/utils/w4a8.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-torchada-mp31](https://github.com/MooreThreads/torchada/blob/2bbb8b76d939352e444a151c155cf678c342590b/README.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [v-gcu-awq](https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/vllm_gcu/kernels/quantization/awq.py) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | get_supported_act_dtypes 允许 half 与 bfloat16，重排函数处理 UINT4。 |
| [v-gcu-s60](https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/ReadMe.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | 原文复核 · 2026-12-29 | 量化方法表明确暂不支持 FP8，INT8 KV Cache 需额外配置。限制只属于该版本。 |
| [v-mlu370](https://www.cambricon.com/index.php?a=lists&c=index&catid=360&m=content) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-mlu370-s](https://www.cambricon.com/index.php?a=lists&c=index&catid=365&m=content) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | S4 与 S8 合并列示，未分别标出容量。仅用于同架构下推理卡的规格说明。 |
| [v-mlu370-x4](https://www.cambricon.com/index.php?a=lists&c=index&catid=371&m=content) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | X4 产品参数列 BF16 96 TFLOP/s、24 GB LPDDR5 和 307.2 GB/s。 |
| [v-mlu370-x8](https://cambricon.com/index.php?a=lists&c=index&catid=406&m=content) | 2026-12-30 | 200 | 内容样本变化 | 原文复核 · 2026-12-29 | 板卡规格表列四端口及双向聚合 200 GB/s，双芯卡 BF16 标称为 96 TFLOP/s。 |
| [v-mlu370-launch](https://www.cambricon.com/index.php?a=show&c=index&catid=127&id=48&m=content) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [v-br2](https://www.birentech.com/news/odug5ugc29npl8m6slum8d9k/) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [v-enflame](https://static.cninfo.com.cn/finalpage/2026-09-08/1225552227.PDF) | 2026-12-30 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 产品表与上交所注册稿交叉核对，整柜容量未折算成单卡显存。 |
| [v-l600](https://static.cninfo.com.cn/finalpage/2026-09-10/1225556294.PDF) | 2026-12-30 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 上市公告书第 8 页区分 L600 回片与大规模量产交付。 |
| [fmt-ieee](https://standards.ieee.org/ieee/754/6210/) | 2026-12-30 | 200 | 最后修改日期变化 | — | — |
| [fmt-brain](https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus) | 2026-12-30 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 博文说明 BF16 的字段设计及 TPU 矩阵乘法的累加格式。 |
| [fmt-bf](https://docs.cloud.google.com/tpu/docs/bfloat16) | 2026-12-30 | — | 检查超时 | 浏览器复核 · 2026-12-29 | Cloud TPU 使用 FP32 累加，转为 BF16 时就近舍入、中点取偶，非正规数归零。 |
| [fmt-onnx](https://onnx.ai/onnx/technical/float8.html) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [fmt-nvintro](https://developer.nvidia.com/blog/?p=102000) | 2026-12-30 | 200 | 内容样本变化 | — | — |
| [fmt-nemo](https://docs.nvidia.com/nemo/automodel/latest/nemo-automodel/nemo_automodel/components/quantization/nvfp4) | 2026-12-30 | 200 | 最后修改日期变化，ETag变化 | — | — |
| [fmt-int](https://onnx.ai/onnx/operators/onnx__QuantizeLinear.html) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [fmt-pack4](https://onnx.ai/onnx/technical/int4.html) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [fmt-pack2](https://onnx.ai/onnx/technical/int2.html) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [zero](https://www.deepspeed.ai/tutorials/zero/) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [band](https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md) | 2026-12-30 | 206 | 检查超时 → 链接可达 | — | — |
| [amp](https://docs.pytorch.org/docs/stable/notes/amp_examples.html) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [triton](https://triton-lang.org/main/) | 2026-12-30 | 206 | 最后修改日期变化，ETag变化 | — | — |
| [v-h-ck-bw200](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/example_hcu/ck_tile/19_grouped_gemm/grouped_gemm_fp32_accumulate_perf.md#L33) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 实测环境将 BW200 / UBB BW1000 列在 gfx936。未列出独立的产品发布信息。 |
| [v-h-1300-lc](https://github.com/HYGON-AI/lightop/blob/2d6c31083c25fc23344a53955de8fffb3999873c/docs/situ_fp8_quant.md#L70) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | BW1300_LC 用于 gfx938 的原位量化测试。未据此登记单独的产品配置。 |
| [v-h-aiter-map](https://github.com/HYGON-AI/aiter-das/blob/98df45f6ad585bd44233f83af9bc20d5a2b66016/aiter/ops/triton/utils/arch_info.py#L5-L10) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 映射 K200_AI、BW200、BW200B，并将这个模块的 FP4 入口限于 gfx946。 |
| [v-h-mmac-cycles](https://github.com/HYGON-AI/SkillHub/blob/39ac1e982a0f3cfdf512553bc464d4d170113b3e/skills/hygon-triton-kernel-optimizer/scripts/hcu_specs.py#L48-L68) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | gfx92a 的模型参数列出 FP8 和 FP4 K=32。算子优化模型中的周期数不能当作实测峰值。 |
| [v-h-946-mx8](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/python/test/unit/language/test_hcu_gluon_pipeline.py#L893-L956) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 测试限定 gfx946，按 32 个 E4M3 元素共享指数，检查生成的汇编中有 v_mmac_scale。 |
| [v-h-946-llvm](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/third_party/llvm/IntrinsicsHCU.td#L565-L625) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | 区分普通 FP4、混合 FP8/FP6/FP4 和带缩放因子的内建函数。 |
| [v-h-946-f4](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/test/Conversion/hcu/native-fp4-bf16-accumulator.mlir#L11-L27) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | gfx946 的 E2M1 × E2M1 未传块缩放因子，LLVM 校验 BF16 累加器和 16×16×64 调用。 |
| [v-h-946-mx4](https://github.com/HYGON-AI/BoltOPs/blob/74bb0cb3f79802713129982b9b29560bcedda9d7/boltops/gemm/gemm_w4a4.py#L20-L69) | 2026-12-30 | 206 | 新增资料地址 | 原文复核 · 2026-12-30 | gfx946 输入为两组打包的 E2M1，沿 K 每 32 项提供一个 E8M0。 |
