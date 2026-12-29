# 资料监测报告

371 个地址，61 个新增、变化或访问异常的地址，移除 0 个。
链接可达 310 · 访问受限 9 · 需登录核对 0 · 站点限流，稍后重试 0 · 检查超时 18 · 上游服务异常 6 · 网络异常 28 · 疑似失效，待复核 0 · 连续两次返回未找到 0 · 其他响应 0

自动检查只反映请求结果。复核栏记录最近一次查到的内容和日期，可能早于本次检查。摘录仅覆盖列出的段落。详见[核对方法](source-monitor.md)。

本表中有 82 条资料附复核记录。

| 资料 | 自动检查日期 | HTTP | 变化或状态 | 复核方式与日期 | 核对范围 |
| --- | --- | --- | --- | --- | --- |
| [nv-pci-chip](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_chips.py) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 1B00–1B7F 对应 GP102。设备编号只用来确认芯片归属。 |
| [nv-pci-slot](https://github.com/NVIDIA/gpu-admin-tools/blob/c515eb87eb4fbb2936075c40a6883612f486ab78/gpu/devid_properties.py) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 2322 和所列子系统对应 PCIe，2324、232C 的所列子系统对应 SXM。 |
| [nv-dp](https://arstechnica.com/gadgets/2017/04/nvidia-titan-xp-gp-102-details-price/) | 2026-12-29 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 媒体报道用于核对 TITAN Xp 的开售时间，芯片归属另有 NVIDIA 的设备表。 |
| [nv-seck](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000093/nvda-20230430.htm) | 2026-12-29 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 财报确认 A800、H800 销售情况，未区分容量或接口。 |
| [nv-h20m](https://investor.nvidia.com/news/press-release-details/2025/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2026/default.aspx) | 2026-12-29 | 403 | 访问受限 | 浏览器复核 · 2026-12-29 | 财报说明 H20 在出口许可调整前的销售情况，未拆分显存版本。 |
| [nv-b3w](https://www.dell.com/en-gb/shop/ipovw/poweredge-xe9785) | 2026-12-29 | 403 | 访问受限 | 浏览器复核 · 2026-12-29 | 加速器栏列 270 GB、1100 W。安装维护手册另列 288 GB，两种口径并存。 |
| [nv-xe9785-a04](https://secureserve.co.th/uploads/product-datasheet/2026-04-01/69cc9d92b815f.pdf#page=5) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 核对第 5 页的 270 GB SXM6 配置和第 9 页修订年月。该日期只说明有公开记录。 |
| [nv-xe9785-ism](https://www.dell.com/support/manuals/en-au/poweredge-xe9785/xe9785_ism/gpu-specifications?guid=guid-d83763c6-5e2b-4c7f-9543-488455f7e908&lang=en-us) | 2026-12-29 | 403 | 访问受限 | 原文复核 · 2026-12-29 | 手册将 HGX B300 标为 288 GB，与产品页及 A04 规格表的 270 GB 不同。 |
| [v-asc-910-release](https://www.mindspore.cn/news/en/172) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 2018 年公布规划，2019 年 8 月 23 日正式发布。公告给出 256 TFLOPS、512 TOPS 和 310 W。 |
| [v-asc-910-atlas](https://www.eaiib.agh.edu.pl/wp-content/uploads/2021/02/Atlas-AI-Computing-Solution-Data-.pdf#page=10) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 两款 Atlas 800 训练服务器均列 8 颗 Ascend 910、8 × 32 GB HBM。主机 DDR4 另列。 |
| [v-asc-910-accml](https://accml.dcs.gla.ac.uk/papers/2023/5th_AccML_paper_10.pdf#page=6) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 实验机有 8 颗 910，每颗 32 GB HBM2。L0A、L0B 各 64 KB。 |
| [v-asc-910-hpl](https://edu.hicomputing.huawei.com/cloud_resource/edu_public/courseReviewAttachment/1754290511519-Low_Bit_NPUs_and_CPUs_for_HPL_MxP--%E8%8E%B7%E5%A5%96%E8%AE%BA%E6%96%87%EF%BC%88%E8%96%9B%E4%BC%9F%E8%AF%9A%EF%BC%89.pdf#page=4) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 全局内存 32 GB。GM 到 L1 和 GM 到 UB 的带宽各列为 1.2 TB/s，不能相加。 |
| [v-asc-b-project](https://www.haizhu.gov.cn/hzdt/ztlm/tzhz/yshj/yshl/content/post_9401424.html) | 2026-12-29 | 200 | 链接可达 | 原文复核 · 2026-12-29 | 签约公告只提到昇腾 910B 系列，未列具体后缀、容量和上市日。 |
| [v-asc-b-cores](https://github.com/Ascend/agent-skills/blob/155ac37bd169ddb89479af528297cfb2237400aa/skills/ascendc-operator-design/references/hardware-architecture.md#L9-L10) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | B1 和 B2 分别列出 24 个 Cube、48 个 Vector。B3 和 B4 的 Cube 行单位有歧义，另查各自的实验论文。 |
| [v-asc-b-mindvl](https://arxiv.org/pdf/2509.11662v3#page=15) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 两款均列 64 GB 和 1800 GB/s。910B2 的 FP16 数字与 AcceLLM 不同，保留两项说明。 |
| [v-asc-b2-accellm](https://arxiv.org/pdf/2411.05555v1#page=7) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 64 GB、1.8 TB/s 与 MindVL 一致。FP16 一栏为 400 TFLOPS，未用作统一峰值。 |
| [v-asc-b2-bench](https://arxiv.org/pdf/2607.20518v1#page=12) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 文中明确写出 910B2 有 24 组 AIC。硬件上限模型的数值不作为算子实测结果。 |
| [v-asc-b3-pdlp](https://arxiv.org/pdf/2612.07691v1#page=3) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 实验用 910B3 有 20 个 AI Core，共 20 个 Cube 和 40 个 Vector。 |
| [v-asc-soc-2022](https://github.com/Ascend/pytorch/blob/27c2d44b4c8eb8fa4f9e2eb41ab5f7c77ec9c5e2/torch_npu/csrc/core/npu/NpuVariables.cpp#L37-L40) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 源码逐项列出 910B1 至 B4，无法单凭枚举值判断容量。 |
| [v-da3](https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 表 3-1 中，950PR 容量为 128 / 112 GB，950DT 为 144 / 96 GB。没有将各容量档与核数一一绑定。 |
| [v-mmad](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 表 4–6 分列初代训练系列、310P AI Core 和 200I A2。表 7、9 中，950 的两种 FP4 输入都需要两侧的 E8M0 缩放因子。 |
| [v-cann-soc](https://github.com/hicann/cann-bench/blob/master/docs/guide/contributing.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 确认评测指南对 910B、910C 的低精度类型限制，结论限于所列操作。 |
| [v-asc-sgl-mx](https://github.com/sgl-project/sglang/blob/main/docs/docs/hardware-platforms/ascend-npus/optimization/quantization.mdx) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 分开核对 Linear 和 MoE 的 MX 量化路径，开发中的路径不计入已支持。 |
| [v-atlas](https://www.hiascend.com/doc_center/source/zh/mindx-dl/60rc2/description/productform/hardwaredesc_0001.html) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 表 1 区分了初代 Atlas 800 训练服务器、采用 310P 的推理系列与 Atlas 200I A2 加速模块。 |
| [v-a2map](https://github.com/Ascend/agent-skills/blob/master/skills/npu-smi/references/device-queries.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 910B3 是芯片名称，不能据此判断整机为 Atlas A3。 |
| [v-cm1](https://arxiv.org/pdf/2506.12708v1) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 第 11 页图 3 和 §3.3.1 明确 910C 的两个 Die 各有 64 GB 本地内存，另有封装内互联。 |
| [v-b2](https://www.nature.com/articles/s40494-026-03097-z_reference.pdf) | 2026-12-29 | 503 | 上游服务异常 | 摘录复核 · 2026-12-29 | 实验环境列出 8 颗 910B2，每颗 64 GB。另与作者预印本第 10 页核对。 |
| [v-b2-paper](https://arxiv.org/pdf/2608.07917v3#page=10) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 第 10 页实验环境给出每颗 64 GB HBM，不推断其他版本的容量。 |
| [v-b4](https://openreview.net/pdf?id=wPepcNWMhs) | 2026-12-29 | 403 | 访问受限 | 摘录复核 · 2026-12-29 | 对照作者预印本第 8 页，20 个 AI Core 和 800 GB/s 理论带宽仅用于 910B4。 |
| [v-b4-paper](https://arxiv.org/pdf/2505.15112v2#page=8) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 第 8 页给出 20 个 Cube、40 个 Vector 及 800 GB/s 理论带宽。 |
| [v-h-8100-launch](https://static.sse.com.cn/stock/disclosure/announcement/c/202111/001043_20211108_ALLG.pdf#page=93) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 第 93–94 页给出 2021 年 3 月发布记录，首次销售另见问询回复。 |
| [v-h-8100-sales](https://static.sse.com.cn/stock/disclosure/announcement/c/202201/001043_20220124_DHH5.pdf#page=150) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 第 150 页确认 2021 年下半年首次销售，不补具体月份。 |
| [v-h-8100-comparison](https://static.sse.com.cn/stock/disclosure/announcement/c/202206/001043_20220622_ATXX.pdf#page=131) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 第 131–132 页的带宽对应 64 CU 对比配置。 |
| [v-h-ihep-bw](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm) | 2026-12-29 | 403 | 访问受限 | 浏览器复核 · 2026-12-29 | X7950H0 的配置为 8 张 BW1000 64G OAM。中标时间不能代替交付时间。 |
| [v-h-rune](https://docs.poxiaoshi.cn/ecosystem/hygon/driver-runtime/) | 2026-12-29 | 200 | 访问受限 | 浏览器复核 · 2026-12-29 | 驱动兼容表列出 BW150 与 BW10。表内版本号不用于推断单卡算力。 |
| [v-h-bw96](https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | Step-5-Preview 的 IFB 配置明确列出 96G，另外两项为 144GB。 |
| [v-h-bw144](https://github.com/HYGON-AI/inference-cookbook-das/blob/a09845340979473d0663be2306e842476dbcfe80/docs/model-deployment/vllm/step5.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 该版本的 IFB、Prefill 和 Decode 三行均列出 BW1100 144GB。 |
| [v-h-bw-capacity](https://github.com/HYGON-AI/inference-cookbook-das/blob/f8c6740a57c89bc6ef8b69cecfd1213a593b6539/docs/model-deployment/sglang/deepseek-v4.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | SGLang 的部署表分别列出 BW100 与 BW1000，均有 64G 的记录。 |
| [v-z100l-exp](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/README.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | Z100L 实验采用 DTK 26.04，属于社区复现实例。 |
| [v-z100l-kernel](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/csrc/rocm/fp8_emu_gemm.cu) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 跟踪查表展开与 ALU 两条模拟路径，后者限定 E4M3FN。 |
| [v-z100l-tests](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/tests/kernels/quantization/test_gfx906_fp8_emu.py) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 找到逐编码查表与 GEMV 对照的测试定义。本次未执行硬件测试。 |
| [v-bw150-exp](https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | BW150 的 Qwen3-TTS 部署只证明文中给出的软件路径。 |
| [v-hygon-tile](https://github.com/tile-ai/tilelang-hygon/blob/5ad9e91683e6b016b527c2d8b304d05dde88b216/README.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 受测设备清单列出四种 DCU，未细分单卡的指令支持。 |
| [v-ipo](https://static.cninfo.com.cn/finalpage/2022-08-09/1214251824.PDF) | 2026-12-29 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 8100 系列规格与销售记录另用上交所申报稿、注册稿和问询回复核对。 |
| [v-h-qwen](https://github.com/HYGON-AI/inference-cookbook-das/blob/main/docs/model-deployment/vllm/qwen3.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 按型号逐行核对 Qwen3 的设备数及每卡容量，保留框架版本。 |
| [v-h-dsv4](https://github.com/HYGON-AI/inference-cookbook-das/blob/main/docs/model-deployment/vllm/deepseek-v4.md) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 区分 FP8 与 INT8 的部署配置，不能由模型名推断元素编码。 |
| [v-rx57-spec](https://www.amd.com/en/support/downloads/drivers.html/graphics/radeon-rx/radeon-rx-5000-series/amd-radeon-rx-5700-xt.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | RX 5700 XT 的 8 GB、225 W 和 448 GB/s 来自同款规格表。 |
| [v-mi430-design](https://www.amd.com/en/blogs/2026/exascale-was-the-beginning-amd-instinct--mi430x-gpus.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI430X 的双精度设计与四卡拓扑按设计资料记录，未计为量产实测。 |
| [v-mi100](https://www.amd.com/en/products/accelerators/instinct/mi100.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI100 的 32 GB HBM2 与板卡功耗按单卡列出。 |
| [v-mi250x](https://www.amd.com/en/products/accelerators/instinct/mi200/mi250x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI250X 的 128 GB 为整个加速器的容量。 |
| [v-mi300a](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300a.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI300A 的 128 GB 为 APU 统一内存。 |
| [v-mi300x](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI300X 的 192 GB 为单卡容量，八卡平台参数另列。 |
| [v-mi325x](https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x.html) | 2026-12-29 | — | 网络异常 | 浏览器复核 · 2026-12-29 | MI325X 正式产品为 256 GB，保留与早期预告的区别。 |
| [v-mi350x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI350X 采用 288 GB，功耗与 MI355X 分开核对。 |
| [v-mi355x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI355X 为 288 GB、1400 W，不能沿用 MI350X 的功耗。 |
| [v-mi350p](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350p.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI350P 的 PCIe 配置为 144 GB、600 W。 |
| [v-mi455x](https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI455X 的 432 GB 配置与 MI450X 分列。 |
| [v-mi450x](https://www.amd.com/en/products/accelerators/instinct/mi400/mi450x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI450X 的 288 GB 配置与 MI455X 分列。 |
| [v-platform-mi300x](https://www.amd.com/en/products/accelerators/instinct/mi300/platform.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI300X 平台表的总 I/O 与卡间互联使用不同统计范围。 |
| [v-platform-mi325x](https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x/platform.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI325X 的平台带宽与单卡显存带宽分开记录。 |
| [v-platform-mi350x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi350x/platform.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI350X 聚合 I/O 包括主机链路，不能全部计为卡间带宽。 |
| [v-platform-mi355x](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x/platform.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MI355X 按本型号平台表核对聚合带宽。 |
| [v-amd-if](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/product-briefs/amd-instinct-mi350x-platform-brochure.pdf) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 1 页拓扑图区分七条卡间链路和一条主机上行。 |
| [v-cdna](https://www.amd.com/en/technologies/cdna.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 架构概览用于核对代际差异，预计可用时间查具体型号。 |
| [v-cdna-isa1](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/instinct-mi100-cdna1-shader-instruction-set-architecture.pdf) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 131 页核对 INT8、INT4 向量点积与 INT32 累加。 |
| [v-cdna-isa2](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/instinct-mi200-cdna2-instruction-set-architecture.pdf) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 130 页核对 INT8、INT4 向量点积与 INT32 累加。 |
| [v-cdna-isa3](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/amd-instinct-mi300-cdna3-instruction-set-architecture.pdf) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 184–185 页列出有符号向量点积，矩阵路径单独核对。 |
| [v-cdna-isa4](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/instruction-set-architectures/amd-instinct-cdna4-instruction-set-architecture.pdf) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 第 196–197 页列出有符号向量点积，矩阵路径单独核对。 |
| [v-mi350p-date](https://www.amd.com/en/blogs/2026/amd-instinct-mi350p-pcie-gpus-run-enterprise-ai-on-your.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 公开介绍的日期只用于 MI350P 公布时间。 |
| [v-amd-mlperf](https://www.amd.com/en/blogs/2026/amd-delivers-breakthrough-mlperf-training-6-0-results.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | MXFP4 训练结果限于披露的 MI355X、任务与 Primus 软件组合。 |
| [v-mi430x](https://www.amd.com/en/products/accelerators/instinct/mi400/mi430x.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | 产品问答预计 2027 年可用，未给出确定的上市日。 |
| [v-rx69](https://www.amd.com/en/products/graphics/desktops/radeon/6000-series/amd-radeon-rx-6900-xt.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | RX 6900 XT 为 16 GB，典型板功耗 300 W。 |
| [v-rx79](https://www.amd.com/en/products/graphics/desktops/radeon/7000-series/amd-radeon-rx-7900xtx.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | RX 7900 XTX 为 24 GB，典型板功耗 355 W。 |
| [v-r9700](https://www.amd.com/en/products/graphics/workstations/radeon-ai-pro/ai-9000-series/amd-radeon-ai-pro-r9700.html) | 2026-12-29 | — | 网络异常 | 原文复核 · 2026-12-29 | R9700 为 32 GB，典型板功耗 300 W。 |
| [v-g3pcie-ett](https://cdrdv2-public.intel.com/834416/Gaudi%203%20at%20ETT_9_15_24%20-%20Master%20version%209_15.pdf#page=7) | 2026-12-29 | 403 | 访问受限 | 摘录复核 · 2026-12-29 | 第 7 页列出 HL-338 的 128 GB HBM2e、600 W。FP8 峰值未注明编码与稀疏条件。 |
| [v-mlu370-year](https://static.cninfo.com.cn/finalpage/2022-03-30/1212745235.PDF#page=6) | 2026-12-29 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 第 6 页问题八和第 7 页注释区分 2021 年的 S4、X4 与 2022 年 3 月的 X8。 |
| [v-mt-delivery](https://static.cninfo.com.cn/finalpage/2026-04-27/1225197717.PDF#page=23) | 2026-12-29 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 年报第 23 页确认 S5000 集群投入使用，未细分冷却方式与交付月份。 |
| [v-enflame](https://static.cninfo.com.cn/finalpage/2026-09-08/1225552227.PDF) | 2026-12-29 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 产品表与上交所注册稿交叉核对，整柜容量未折算成单卡显存。 |
| [v-enflame-register](https://static.sse.com.cn/stock/disclosure/announcement/c/202606/002175_20260618_55YX.pdf#page=136) | 2026-12-29 | 206 | 链接可达 | 原文复核 · 2026-12-29 | 产品表列出整机柜配置，未将整柜容量直接写入单卡字段。 |
| [v-l600](https://static.cninfo.com.cn/finalpage/2026-09-10/1225556294.PDF) | 2026-12-29 | 555 | 上游服务异常 | 摘录复核 · 2026-12-29 | 上市公告书第 8 页区分 L600 回片与大规模量产交付。 |
| [fmt-brain](https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | 博文说明 BF16 的字段设计及 TPU 矩阵乘法的累加格式。 |
| [fmt-bf](https://docs.cloud.google.com/tpu/docs/bfloat16) | 2026-12-29 | — | 检查超时 | 浏览器复核 · 2026-12-29 | Cloud TPU 使用 FP32 累加，转为 BF16 时就近舍入、中点取偶，非正规数归零。 |
