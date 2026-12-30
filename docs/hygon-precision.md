# 海光 DCU 板卡精度与证据

MikuSilicon v2.4.0 · 2026-12-30 核对

[海光 14 列精度矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=cards&cols=fp64,fp32,tf32,fp16,bf16,e4m3fn,e5m2,mxfp8,e2m1,mxfp4,nvfp4,int8,int4,e8m0) · [深算代际概览](https://mikusilicon.mirena125194847.chatgpt.site/hardware?vendor=%E6%B5%B7%E5%85%89&dcu=generations) · [逐项时间依据](time-evidence.csv)

**15 个型号、18 种配置**。Z100L、K100 和 BW1100 各分两种容量。223 条操作记录覆盖 122 个配置与格式组合，其中 120 个有路径，2 个仅有明确排除。按原生矩阵乘统计时，60 个组合有指令或编译实现依据，另有 S4000 的 3 项设计指标。14 种配置可回查编译目标。

[原生矩阵乘](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&mode=native) · [目标与指令](hygon-isa240.md) · [新增配置和证据边界](boards240.md) · [查询规则](native-matrix.md)

## 按配置核对

表中日期链接指向能查到该配置的资料。BW10 仅有型号记录，S 系列采用大会公布日。各型号的正式发布日期仍待核实。[代际时间](vendors.md#海光-dcu)单独记录。表中“已核实的矩阵输入”列要求有编译目标和矩阵乘加指令依据。S4000 的设计指标另列。破折号表示暂未确认。

| 代际与型号 | 公开记录 | 编译目标 | 已核实的矩阵输入 | 其他操作与证据范围 |
| --- | --- | --- | --- | --- |
| 一号 · Z100 32 GB | [2023-09-01](https://nic.cugb.edu.cn/fwzn/gxnjspt/ptzy/) | [gfx906](https://github.com/DeepGenGroup/DeepGen/releases/tag/v1.3.1) | — | [飞桨](https://cloud.baidu.com/support/news?action=detail&id=2619)在 2021 年已有型号记录。FP16、INT8 可作向量点积。 |
| 一号 · Z100L 16 GB | [2025-10-14](https://arxiv.org/pdf/2510.17852v1#page=3) | [gfx906](https://github.com/liudun20150508/dcu-vllm-deploy/blob/417a388e098e45403c4d616cd6ed8f72ee78be0e/README.md#L46-L50) | — | 四卡部署记录与论文正文均指向 16 GB。只按目标记 FP16 和 INT8 向量点积。 |
| 一号 · Z100L 32 GB | [2023-06-07](https://github.com/yuguo-Jack/ChatGLM-6B-in-DeepSpeed-Chat/blob/3c4cfeab535878ad8a45d3578e0f5ef468810146/README.md#L19-L77) | [gfx906](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/README.md) | — | [展示者](https://www.bilibili.com/video/BV1KKY4e8EC6/)与[部署者](https://github.com/liudun20150508/dcu-vllm-deploy/blob/417a388e098e45403c4d616cd6ed8f72ee78be0e/README.md#L46-L50)给出代际。八卡微调[启用 FP16](https://github.com/yuguo-Jack/ChatGLM-6B-in-DeepSpeed-Chat/blob/3c4cfeab535878ad8a45d3578e0f5ef468810146/training/utils/ds_utils.py#L32-L40)。四卡实验另有 INT8 预填充与 KV 缓存、BF16 模拟和 [FP8 查表](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/tests/kernels/quantization/test_gfx906_fp8_emu.py)。 |
| 一号（推定）· Z100SM 16 GB | [2024-12-13](https://link.springer.com/article/10.1007/s42514-024-00200-3) | [gfx906](boards240.md) | — | FP16、INT8 可作向量点积。公开节点和编译目标分别有据。 |
| 二号 · K100 32 GB | [2025-04-09](https://arxiv.org/pdf/2504.07042v1#page=8) | [gfx926](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100) | [FP32](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx926.hpp#L41-L73) | [HOSFEM 表 4](https://arxiv.org/pdf/2504.07042v3#page=28)列出 GDDR6 和 FP64、FP16、INT8 计算规格，未确认后三种格式的矩阵指令。 |
| 二号 · K100 64 GB | [2025-02-03](https://su.okmg.cn/wp-content/uploads/2025/02/20250225071540560.pdf#page=17) | [gfx926](https://github.com/Ntimesp/dcu-vllm-cluster/blob/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md#L1-L66) | [FP32](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx926.hpp#L41-L73) | [北航采购清单](https://zbcg.buaa.edu.cn/info/1048/52046.htm)在 2024 年已有 K100 型号，未写容量。2026 年[社区部署](https://github.com/Ntimesp/dcu-vllm-cluster/blob/d6bdca1bd7914610403c8fc38b5566eef007b02e/docs/performance.md#L1-L66)记录每卡 64 GB 及 FP16 推理，显存类型待核。 |
| 二号 · K100-AI 64 GB | [2024-11-17](https://scc.bupt.edu.cn/forum/d/563) | [gfx928](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100) | FP32、TF32、FP16、BF16、INT8 | [展品说明](https://www.jfdaily.com/sgh/detail?id=1719594)给出代际。[Qwen3](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/qwen3.md)有 BF16 推理记录，[DeepSeek-R1 W4A8](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-r1.md)只证明使用了 INT4 权重。 |
| 二号（推定）· K500SM_AI 64 GB | [2026-12-09](https://github.com/SonoL7/strata-qwen4-dcu/blob/12b311e51dc332878f9f8cc0bc3a26837e087fba/README.md#L132-L138) | [gfx928](boards240.md) | FP32、TF32、FP16、BF16、INT8 | 限于所列部署记录，120 CU。 |
| 三号（推定）· BW10 | [2026-03-20](https://developer.sourcefind.cn/document/678457f6-268f-11f1-b0c3-0242ac150003?id=9a8f4bf8-2698-11f1-b0c3-0242ac150003) | — | — | [光合固件目录](https://developer.sourcefind.cn/document/d9126ccd-226f-11f1-b0c2-0242ac150003?id=5497068f-2bd3-11f1-9fac-0242ac150003)将 BW10 与 BW1000 等并列，[星环方案](https://www.transwarp.cn/news/2537)将 BW 系列归入三号。未找到直接确认 BW10 代际、容量和精度的资料。 |
| 三号 · BW100 64 GB | [2026-09-13](https://t.cj.sina.com.cn/articles/view/7910607064/1d78248d800101e2q6) | [gfx936](https://github.com/Niko1221/Strata/issues/6961) | FP64、FP32、TF32、FP16、BF16、INT8、INT4 | [另一套实机环境](https://github.com/nightthink/DCU-Model-Deploy/blob/11862eff780da339a27f8593bfe40ed9293547bc/README.md#L145)也报告 gfx936。构建脚本的 gfx906 兼容选项不能用来确认设备型号。[部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-v4.md)列 INT4 权重。 |
| 三号 · BW150 64 GB | [2026-09-23](https://www.sohu.com/a/1079793750_100273984) | [gfx936](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/edpp.go#L54-L55) | FP64、FP32、TF32、FP16、BF16、INT8、INT4 | 代际依据[集成商资料](https://www.viamw.com/accelerator-card/65.html)，64 GB 限于校园方案。[设备表](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857)列类型 6320，[语音合成实验](https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md)用 BF16。 |
| 三号 · BW1000 64 GB | [2026-02-04](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm) | [gfx936](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/hcu-ci-k8s-v0281.md#L29-L30) | FP64、FP32、TF32、FP16、BF16、INT8、INT4 | [平台上线资料](https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html)在 2025 年已列型号和 FP64 计算规格。[部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-v4.md)另有 INT8 与 INT4 权重用例。 |
| 三号 · BW1100 144 GB | [2026-05-09](https://github.com/HYGON-AI/inference-cookbook-das/blob/f935b1d71d6a599884a54e07a2b3643ea2be934d/docs/model-deployment/sglang/minimax-m2.5.md#L13) | [gfx938](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/validation/v0281-gfx938-provenance.md#L78-L79) | FP64、FP32、TF32、FP16、BF16、INT8、INT4、E4M3FN、E5M2 | [DAS 发布说明](https://developer.sourcefind.cn/category/dynamics/detail?post_id=8f764df5-2cb6-11f1-854e-0242ac150003)列为三号升级产品。验证节点记录了编译目标和可见显存。 |
| 三号 · BW1100 96 GB | [2026-11-20](https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md) | [按型号匹配 gfx938](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100) | 设备报告 gfx938 时同上 | 96 GB 部署表未单列编译目标。请核对实机。INT8 推理的并行方式与 144 GB 配置有别。 |
| 三号（推定）· BW1102 144 GB | [2026-09-30](https://github.com/HYGON-AI/flash-train/blob/7f3f4425ee43b5b8a625ca75875783ebc11be8bc/benchmarks/results/gemm-fp32-20260929T143444.json#L3-L16) | [gfx938](boards240.md) | FP64、FP32、TF32、FP16、BF16、INT8、INT4、E4M3FN、E5M2 | 容量据单卡测试，编译目标另据运行指南。 |
| 四号 · S1000 | [2026-12-15](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024) | — | — | 1 个计算芯粒，面向智能终端。容量、精度待核。 |
| 四号 · S2000 | [2026-12-15](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024) | — | — | 2 个计算芯粒。整机均分约 144 GB、3.4 TB/s，未取得单卡规格。 |
| 四号 · S4000 288 GB | [2026-12-15](https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg) | — | — | 4 个计算芯粒。设计指标列出 FP32、FP16、MXFP4 和 NVFP4，未列指令。 |

**为什么型号年份可能更早？** 例如，[PaddleNLP](https://github.com/PaddlePaddle/PaddleNLP/blob/1ea1f5079fe4ae0a39348466a6c5d67bbc63143c/llm/docs/dcu_install.md#L1-L20)在 2024-08-23 已给出 K100-AI 的设备编号 6210，未注明容量。[BW100 于 2025-06-30 已被列名](https://static.sse.com.cn/stock/disclosure/announcement/c/202506/002078_20250630_46TM.pdf#page=184)。BW100、BW1000 也见于 [2025-12-09 的调研](https://jungelife.me/zh/blog/2025/12/09/gpuandasic/#44-海光信息--深算-dcu-bw1000bw100)，BW150 见于 [2025-12-12 的采购成交公告转录](https://bj.zhiliaobiaoxun.com/article/85979778)。表中三款 BW 的日期取自可核对具体配置的后续资料。

## 同名配置的证据边界

- [Z100L 论文第 3–4 页](https://arxiv.org/pdf/2510.17852v1#page=3)正文提到 16 GB 和 32 GB。表 1 的 1024 GB/s、FP16 24.5 TFLOPS 和 FP32 12.2 TFLOPS 仅适用 32 GB。单凭算力表不能判定矩阵指令。
- [JuZhou 1.0](https://arxiv.org/html/2606.28421v1)表 2 简写 K100，第 4 节明确为 K100 AI。古诗文生图适配实验用 BF16 混合精度，记录限定在该训练阶段。
- [模力方舟](https://moark.com/docs/compute/clusters_gpu/hygon_gpu)的 BW1000 为 64 GB HBM2e、1.6 TB/s。[高能所中标公告](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202602/t20260204_26148974.htm)的八卡 OAM 配置要求每卡 1.8 TB/s。两者无法归并成一个通用带宽，采购条款中的两卡互联 440 GB/s 也未说明方向。[光合产品矩阵](https://developer.sourcefind.cn/)可确认型号支持 Switch 互联。

## 深算四号的设计指标

[大会型号页](https://imgpai.thepaper.cn/newpai/image/media/1797299379017_tBF5tQ_1797299389876.jpg?x-oss-process=image%2Fresize%2Cw_1024)列出三个版本。[公司公告](https://static.cninfo.com.cn/finalpage/2026-12-15/1225725460.PDF)披露了工程样片送样进度。[S4000 设计指标表](https://doc-fd.zol-img.com.cn/t_s2000x2000/g8/M00/0A/07/ChMkLWsgzryIYC8aAB6RDjmOjdoAAKozgHqGmYAHpEm090.jpg)只适用于四芯粒版本，不能按芯粒数折算另两款。表列 288 GB 显存、7.2 TB/s 带宽和 3000 W 峰值 TDP。

- FP32 矢量为 98 TFLOPS，FP16 稠密张量为 1.6 PFLOPS。
- FP8 与 FP6 稠密张量合列 3.15 PFLOPS，具体编码及缩放方式待核，不能据此勾选 E4M3FN 或 E5M2。
- MXFP4 与 NVFP4 张量合列 6.3 PFLOPS，未注明稀疏条件。该值不参与稠密峰值对比，也不能证明支持不带缩放因子的 E2M1 矩阵输入。

- S4000 的 BF16 只见于整机合列结果。S2000 两套系统均分约为 143.75 GB 和 3.4 TB/s。这些值保留在旁证，未补入单卡容量和带宽。详见[系统资料](boards240.md)。

## 如何区分点积和矩阵乘加

- [海光 CK 的向量点积和 MMAC](hygon-isa240.md)补充了 gfx926 的两种向量点积以及 gfx936、gfx938 的 FP64 和有符号 INT4 矩阵乘加。普通 FP16 点积不足以认定 FP16 矩阵乘。

- [HYTLASS 目标宏](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/arch/config.h#L64-L115)为 gfx906、gfx936 和 gfx938 开启两条[向量点积指令](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx906.hpp#L41-L88)。`v_dot2_f32_f16` 使用 FP16 输入和 FP32 累加，`v_dot4_i32_i8` 使用 INT8 输入和 INT32 累加。Z100 与 Z100L 的目标分别来自两个项目。
- [HYTLASS MMAC](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/arch/mmac_gfx9.h#L36-L100)在 gfx928、gfx936、gfx938 接受上述五种基本矩阵输入。浮点累加为 FP32，INT8 累加为 INT32。gfx926 的 FP32 使用独立路径。
- gfx938 另有 [LIT MMAC](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx938.hpp#L191-L293)。[类型绑定](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/atom/mma_traits_gfx938.hpp#L143-L182)和[编码常量](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/float8.h#L221-L311)确认 E4M3FN、E5M2 可同型或混合输入，累加为 FP32。该指令不接收块缩放因子。[分组 GEMM 测试](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/op_tests/test_grouped_gemm.py#L62-L99)对 gfx936 明确排除 FP8 MMAC。上述结论都不外推到 FNUZ。

## 分块量化和格式转换

以下依据 HYGON-AI 的 AITER 提交 `98c21f4`。仅覆盖已对应 gfx936、gfx938 的配置。代码提供的路径尚未在本站逐卡运行，厂商列出的性能结果也只适用于其测试环境。

| 操作 | gfx936 | gfx938 | 读法 |
| --- | --- | --- | --- |
| [E4M3FN 缓存转 BF16](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/dsv4_gather_upconvert.cu#L50-L109) | 软件解码 | 硬件打包转换 | 解码为 FP32，乘缩放因子后写为 BF16。 |
| [E5M2 分块转换](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/blockwise_scaled_cast_transpose.cu#L113-L202) | 软件舍入 | 硬件打包转换 | [接口参数](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/docs/blockwise_scaling_cast_transpose.md#L43-L81)指定块长 128、反量化缩放因子为 FP32。此处不能按 MXFP8 统计。 |
| [独立分组量化](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/aiter/ops/quant.py#L220-L311)输出 MXFP8 | E4M3FN 软件转换 | E4M3FN 转换 | `per_group_quant_hip` 须指定 `group_size=32`、`torch.float8_e4m3fn` 和 E8M0。默认组长 128、默认缩放因子为 FP32。 |
| [融合 RMSNorm](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/docs/rmsnorm_quant.md#L335-L349) 输出 MXFP8 | 该接口拒绝此输出 | 厂商有 BF16 输入、组长 32 的测试 | [内核](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/rmsnorm_quant_kernels.cu#L280-L326)使用最大有限值 448 的 E4M3FN，并逐组写入八位指数。这个限制只针对融合接口。 |
| [MXFP4 分组打包](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/csrc/kernels/quant_kernels.cu#L140-L258) | 软件舍入 | 软件舍入 | `per_1x32_f4_quant_hip` 将每 32 个输入转成 16 字节 E2M1 和 1 字节 E8M0。两个元素共用一个字节。 |
| [旋转后直接量化为 FP4](https://github.com/HYGON-AI/aiter-das/blob/98c21f406c1e1b8f77cd0bc901c7f689f6dd43b7/docs/dsv4_rotate_quant.md#L60-L75) | 未提供该接口 | 未提供该接口 | 厂商列明缺少原生 E2M1 硬件。独立的分组打包仍有软件实现。 |

[OCP MX v1.0 表 1](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf)规定 MXFP8 和 MXFP4 每 32 个元素共享一个 E8M0 缩放因子。这些 gfx936、gfx938 转换记录只确认能生成或读取对应格式，不能证明原生 MX 矩阵乘加或 NVFP4 支持。S4000 的 NVFP4 另据大会设计指标记录。
