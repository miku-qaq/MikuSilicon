# 第三轮核验 · 2026-12-29

基线为 f391eed。优先核查训练硬件、同名异版、双向带宽及精度换算。未接入实验室设备。以下实测值均由所引作者报告。

## 变化与分母

[42 项字段及来源差异](round3-delta.csv)包含原值、新值、来源类别、版本、章节及链接。改动涉及 12 条已有设备，另建 1 条产品。新增 4 个来源，2 个现有来源更正范围或定位。原有峰值数值未变。

|统计口径|原 112 款|本轮仍按原 112 款|计入 Atlas 150 后 113 款|
|---|---:|---:|---:|
|规格空白，不含非 CUDA 产品的 cc|275|273|273|
|六类时间空白|463|459|464|
|11 格式的线索或空白|312|312|318|
|至少一条峰值的产品|77|77|77|

旧缺口补到 2 项规格和 4 项配置公开日期。新增 Atlas 150 有 8 项规格、1 个核读日期，明确标成有公开记录，未推定上市。七项操作仅按整卡规格作条件记录，其中五项在 11 格式矩阵内。未把 HiF8 当成标准 E4M3 或 E5M2，也未用整卡算力填矩阵峰值。当前来源 513 项，218 项有匹配版本的复核记录，含摘录。分厂商和字段的分布见 [field-coverage.csv](field-coverage.csv)。

[原 738 个空白](round3-queue.csv)按字段价值、训练用途和重点厂商加权。显存、带宽、功耗和双向互联每项计 5 分，正式发布、供货、配置记录、链接和总线计 3 分，其余计 1 分。训练加 3，三家重点厂商加 3，AMD 和 Intel 加 2，其余加 1。6 项已补、8 项查后仍未知、724 项待核。待核项的 ID 为候选入口，不能证明该字段。相同型号后缀、云平台可用、预计上市及论文发布日期不能代替实际出货。

## 影响研究判断的核对

* [昇腾产品页](https://www.hiascend.com/zh/hardware/accelerator-card)在本机和独立检索中已显示 Atlas 150，84 GB HBM、1.4 TB/s、最大 600 W、PCIe 5.0 ×16。两卡每卡双向 424 GB/s，四卡全互联为 318 GB/s。旧版搜索索引仍可见 Atlas 350 的 112 GB 与上述带宽和功耗，来源降为历史摘录。原址无法直接重现旧版，应继续寻找带版本的原厂数据表。[3 月 20 日公告](https://www.hiascend.com/activities/dynamic-news/20260320-3)确认 350 上市，不为 150 定年。
* [CloudMatrix384 v1 表 1、§3.3.1](https://arxiv.org/pdf/2506.12708v1#page=9)按单 Die 单向报告节点间读写 164 / 135 GB/s、节点内 167 / 137 GB/s。双 Die 整封装 UB 双向线速 784 GB/s、封装内部双向 540 GB/s、HBM 3.2 TB/s 均为不同口径。FP16 与 BF16 约 376 TFLOPS/Die，对应 752 TFLOPS/封装。
* [K100 64 GB 固定提交第 76–96 行](https://raw.githubusercontent.com/Ntimesp/dcu-vllm-cluster/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md)两张卡内单向 364、379 GB/s。跨插槽两个方向 5.24、5.34 GB/s，另测双向 10.28 GB/s。无原始设备枚举，不能确定理论带宽或互联上限。[HOSFEM v3 第 28–29 页](https://arxiv.org/pdf/2504.07042v3#page=28)的 32 GB 版理论 768、实测 520 GB/s，约为理论值的 67.7%。BW1100 [MiniMax 配置](https://raw.githubusercontent.com/HYGON-AI/inference-cookbook-das/f935b1d71d6a599884a54e07a2b3643ea2be934d/docs/model-deployment/sglang/minimax-m2.5.md)与 [Step 5 部署](https://raw.githubusercontent.com/HYGON-AI/inference-cookbook-das/a09845340979473d0663be2306e842476dbcfe80/docs/model-deployment/vllm/step5.md)可读取 144 GB 示例，不能移植其余规格给 96 GB 版。
* [TITAN RTX R6 第 1 页](https://www.nvidia.com/content/dam/en-zz/Solutions/titan/documents/titan-rtx-for-creators-us-nvidia-1011126-r6-web.pdf#page=1)明确 NVLink 双向 100 GB/s 和 PCIe 3.0 ×16。[Hopper 配置表](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth)分别证实 2022-03-22 的 SXM5 80 GB HBM3 与 PCIe 80 GB HBM2e。[H100 NVL 94 GB](https://nvidianews.nvidia.com/news/nvidia-launches-inference-platforms-for-large-language-models-and-generative-ai-workloads)配置记录为 2023-03-21，[HGX H200 141 GB](https://nvidianews.nvidia.com/news/nvidia-supercharges-hopper-the-worlds-leading-ai-computing-platform)为 2023-11-13。未把 NVL 的 3.9 TB/s 移入 H100 SXM 94 GB。
* [MI300A 数据表第 1–2 页](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/data-sheets/amd-instinct-mi300a-data-sheet.pdf)补 760 W 仅适用于液冷。1 TB/s 双向接口合计与四 APU 示例 384 GB/s P2P 分开。[MI250X 白皮书第 8 页](https://www.amd.com/content/dam/amd/en/documents/instinct-business-docs/white-papers/amd-cdna2-white-paper.pdf#page=8)封装内部双向 400 GB/s、外部 P2P 或 I/O 合计 800 GB/s，未写入纯卡间双向字段。

## 数值与链接审核

[43 条样本](peak-samples.json)来自 12 款产品，逐条保留原表数值、单位、换算系数、范围与链接。669 条均有直接引用。仅本轮 43 条完成独立数值复算，未发现数值不符。其余 626 条未在本轮复算。抽样不是随机抽样，不估计全库错误率。

* [HGX 表](https://www.nvidia.com/en-us/data-center/hgx/)中 B300 八卡 FP4 稠密 108、稀疏 144 PFLOPS，均摊 13,500 与 18,000 TFLOPS。B200 稠密为 72 PFLOPS，均摊 9,000。B300 的 INT8 稀疏 3 POPS，按表注 2 及八卡均摊为稠密 187.5 TOPS。Rubin 单 GPU NVFP4 训练 35 与推理 50 PFLOPS 不互相折算。
* [H200 规格](https://www.nvidia.com/en-us/data-center/h200/)脚注 1 为初步值，脚注 2 标稀疏。INT8 行官网标 TFLOPS，保留数字、按整数 TOPS 展示并注明差异。[MI300X](https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html)稀疏 INT8 为 5.22 POPS，稠密为 2.6 POPS，独立读取，不能强制减半替换厂商取整。

[链接优先队列](round3-links.csv)包含原 133 个异常地址、7 个新增或重新分类的异常及 11 个其他路径或内容变化。按关联设备的训练价值、厂商和覆盖数排序。复用当天快照，只新增检查或定向重读部分来源。507 个去重地址中 367 自动可达、15 受限、79 超时、9 上游异常、37 网络异常。两份 AMD PDF 可以通过检索服务读取，但本机自动检查异常。联想 5 个地址的终点摘要相同，两个 HEAD 请求核定地区限制页，全部改为受限。没有判定永久断链。H800 80 GB 和 H20 141 GB 的归档正文已核读，备用地址见表。

## 维护与验证

新增来源应有版本、机构、URL、章节、范围和证据类别。旧资料缺项可保留历史记录，改版时补齐。导入要求每条峰值有直接来源。执行 npm run audit:claims 定位资料及设备变化，人工检查差异后运行 npm run audit:claims -- --accept 更新基线。直接导入与测试均不会自动接受变更。摘要只能提示内容变动，无法代替来源审读。历史差异、优先队列及抽样为本轮快照。

npm run build 已执行数据库、类型、构建、静态导出和 API 校验。npm test 覆盖 200 项。浏览器采用 QUICK=1，验证 17 组桌面及手机路径，包括新旧卡详情与比较、单 Die 带宽和 K100 跨插槽数据。另检 224 个页面入口与 447 个 HTML 响应。没有推送、合并、部署或使用 GPU 实验资源。
