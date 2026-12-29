# 海光 DCU 板卡精度与证据

2026-12-29 核对。本文按板卡型号和容量统计，深算一至四号的代际信息见[厂商调查](vendors.md#海光-dcu)。同一名称下的不同配置可能使用不同软件，部署表没有注明的指令需要另外核实。

[查看海光 13 列精度矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=cards&cols=fp64,fp32,tf32,fp16,bf16,e4m3fn,e5m2,mxfp8,e2m1,mxfp4,int8,int4,e8m0) · [核对原始时间依据](time-evidence.csv)

9 个型号共 10 种配置，BW1100 的 144 GB 与 96 GB 分列。全库 25 种格式中，有 13 种在至少一项海光配置上能找到操作或软件路径。共 69 个配置与格式组合有记录，包含量化转换、模拟和限定条件下的用例。同一组合有多种操作也只计一次。其余 181 个组合缺少足够资料，无法据此判断是否支持。

## 按配置核对

表中“矩阵输入”要求同时找到编译目标和矩阵乘加指令。其余规格、部署和转换单独说明。破折号表示本次暂未确认。

| 型号与容量 | 编译目标 | 已核实的矩阵输入 | 其他操作与证据范围 |
| --- | --- | --- | --- |
| Z100 32 GB | [gfx906](https://github.com/DeepGenGroup/DeepGen/releases/tag/v1.3.1) | — | FP16、INT8 向量点积。DeepGen 发布说明直接标出 Z100 的目标，不能将系列上限写为单卡峰值。 |
| Z100L 32 GB | [gfx906](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/README.md) | — | 同样有 FP16、INT8 点积。四卡实验另有 FP16 激活、INT8 预填充与 KV 缓存、BF16 软件模拟。[模拟内核](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/csrc/rocm/fp8_emu_gemm.cu)和[测试用例](https://github.com/sibadaaa/z100-vllm/blob/93c65b1263b767750a04b54a25d6b905a0ca43b0/tests/kernels/quantization/test_gfx906_fp8_emu.py)覆盖 E4M3FN、E5M2 查表。 |
| K100 32 GB | [gfx926](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100) | [FP32](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx926.hpp#L41-L73) | [HOSFEM 表 4](https://arxiv.org/pdf/2504.07042v3#page=28)还列 FP64、FP16、INT8 计算规格，未确认这些格式的矩阵指令。 |
| K100-AI 64 GB | [gfx928](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100) | FP32、TF32、FP16、BF16、INT8 | [Qwen3](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/qwen3.md)有 BF16 推理记录。[DeepSeek-R1 W4A8](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-r1.md)有 INT4 权重，不能据此推断原生 INT4 矩阵乘加。 |
| BW10 · 容量待核 | — | — | [设备表](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857)与[驱动表](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/compatibility.go#L40-L86)可确认型号和兼容性。缺少能对应到该型号的精度记录。 |
| BW100 64 GB | — | — | [Qwen3](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/qwen3.md)列出 BF16、FP16 部署，[DeepSeek-V4](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-v4.md)有 INT8 与 INT4 权重配方。BW1000 的编译目标不能直接用于 BW100。 |
| BW150 · 容量待核 | [gfx936](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/edpp.go#L54-L55) | FP32、TF32、FP16、BF16、INT8 | [设备类型 6320](https://github.com/HYGON-AI/hcu-dcgm/blob/5aa0747f3aa303d9b2c80f8e2cf67dcaaf86821e/pkg/dcgm/structs.go#L788-L857)与[语音合成实验](https://github.com/gugugu-b/gugugu-b/blob/254fb190463c2aae59127794c9a721f6cdbb17ee/docs/model-optimization.md)交叉核对。Code2Wav 使用 BF16，另有下表的点积及转换操作。 |
| BW1000 64 GB | [gfx936](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/hcu-ci-k8s-v0281.md#L29-L30) | FP32、TF32、FP16、BF16、INT8 | [平台报道](https://qilinpark.nanjing.gov.cn/xwzx/qydt/202512/t20251222_5748374.html)另列 FP64。[部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-v4.md)有 INT8 和 INT4 权重用例。FP8 转换与 FP8 矩阵分开核对。 |
| BW1100 144 GB | [gfx938](https://github.com/HYGON-AI/vllm-plugin-das/blob/f40866137b71798df21ccd6efb4b4e7f2f152c11/docs/validation/v0281-gfx938-provenance.md#L78-L79) | FP32、TF32、FP16、BF16、INT8、E4M3FN、E5M2 | [DTK](https://developer.sourcefind.cn/category/dynamics/detail?post_id=7d3e64c0-2cd2-11f1-854e-0242ac150003)有卷积记录，[部署表](https://github.com/HYGON-AI/inference-cookbook-das/blob/543cf0b298fcfa36823a8f837ef6e2749db423ff/docs/model-deployment/vllm/deepseek-v4.md)列 INT8 和 INT4 权重用例。验证节点记录了目标和可见显存。 |
| BW1100 96 GB | [按型号匹配 gfx938](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100) | 设备报告 gfx938 时同上 | [容量表](https://github.com/HYGON-AI/inference-cookbook-das/blob/2b1648c61ca51be3871be9a18993052a5b2693a2/docs/model-deployment/vllm/step5.md)未单列编译目标。请核对实机。INT8 推理用例的并行方式也与 144 GB 有别。 |

## 如何区分点积和矩阵乘加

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

[OCP MX v1.0 表 1](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf)规定 MXFP8 和 MXFP4 每 32 个元素共享一个 E8M0 缩放因子。这里的“转换”只确认能生成或读取对应格式。它不能证明原生 MX 矩阵乘加、NVFP4、任意布局互操作或全部特殊值行为。
