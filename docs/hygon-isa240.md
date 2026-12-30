# 海光 DCU 指令核验记录

核验日期为 2026 年 12 月 30 日。以下结论来自公开的目标映射、设备记录和海光开源实现。本次没有在海光实机上执行指令或测量吞吐量。

## 从型号查到指令

每个型号先核对运行时报告的编译目标，再检查该目标下启用的指令。单卡峰值、模型权重格式和驱动版本不能单独证明原生矩阵乘加能力。下表只列本次查到的路径，空缺仍需相应证据。

| 编译目标 | 当前关联的卡型                   | 已核实的矩阵乘加输入                     | 向量点积   |
| -------- | -------------------------------- | ---------------------------------------- | ---------- |
| gfx906   | Z100、Z100L、Z100SM              | 待核                                     | FP16、INT8 |
| gfx926   | K100，含所列 32 GB 和 64 GB 配置 | FP32                                     | FP16、INT8 |
| gfx928   | K100-AI、K500SM_AI               | FP32、TF32、FP16、BF16、INT8             | FP16、INT8 |
| gfx936   | BW100、BW150、BW1000             | FP64、FP32、TF32、FP16、BF16、INT8、INT4 | FP16、INT8 |
| gfx938   | BW1100、BW1102                   | gfx936 已列各项，另有 E4M3FN 和 E5M2     | FP16、INT8 |

关联范围保留在每条指令的证据里。BW1100 的 96 GB 配置按型号匹配，部署表没有单独报告该容量的目标。BW1102 的显存测试记录把架构写成 unknown，目标另据厂商[运行指南](https://github.com/HYGON-AI/flash-train/blob/b9bf519f42b5cb048a79f678e3104038f14cf0a9/docs/usage.md#L105)核对。BW10 和深算四号产品未据名称或代际分配目标。

## 点积与矩阵乘加

海光 Composable Kernel 的[目标宏](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/include/ck/ck.hpp#L50-L59)和[汇编实现](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/include/ck/utility/inner_product.hpp#L74-L176)同时确认两种点积。每条 `v_dot2_f32_f16` 计算两对 FP16 的乘积并加到一个 FP32 累加器，`v_dot4_i32_i8` 用四对有符号 INT8 和一个 INT32 累加器。K100 的 FP16 支持因此标为点积。其 FP32 矩阵乘加有[独立汇编](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/arch/mma_gfx926.hpp#L41-L73)。

海光的[矩阵内建函数](https://github.com/HYGON-AI/composable_kernel-das/blob/684bab3a499cd8a7f782d6249874839f7e0897b5/include/ck/utility/hcu_mmac.hpp#L12-L164)还给出了 gfx936 和 gfx938 的两种指令。FP64 的 M × N × K 为 16 × 16 × 4，累加与结果寄存器均为 FP64。有符号 INT4 的 M × N × K 为 16 × 16 × 64，使用 INT32 累加器。整数 INT4 和浮点 E2M1 虽然都占 4 位，指令的输入编码各不相同。

## gfx928 的编译器限制

以下结论仅适用于 **Triton-DAS 40e07c9** 的 HCU 矩阵乘加实现，关联 K100-AI 和 K500SM_AI。没有据此断言整张卡或其他工具链不能处理这些格式。

- [目标分派](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/amd/lib/TritonAMDGPUToLLVM/TargetUtils.cpp#L33-L45)将 gfx928 交给 CDNA3 编译分支，对应[指令选择版本 v3](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/AccelerateHCUMatmul.cpp#L500-L510)。CDNA3 是编译器内部的分派标识。此目标在[特性表](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/amd/lib/TritonAMDGPUToLLVM/TargetUtils.cpp#L104-L132)中未开启 `MAMC_FP8`、`MMAC_FP6FP4` 或 `MMAC_SCALE`。
- 当左右输入各为 E4M3FN 或 E5M2 时，[指令选择分支](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/MmacGroup.cpp#L57-L85)会提示缺少原生 FP8 支持，并将两侧都转为 FP16。矩阵视图保留原生指令限制，全部路径视图另列模拟。
- 普通 E2M1 的[指令条目](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/MmacGroup.cpp#L288-L299)使用 v4，读取缩放因子的条目使用 v5。v3 查询不到对应键时，[选择器返回失败](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/MmacGroup.cpp#L435-L446)。
- MXFP8 和 MXFP4 的[直接分块缩放规则](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/AccelerateHCUMatmul.cpp#L2451-L2469)要求 CDNA4 或 `MMAC_FP6FP4`。另一条[软件展开规则](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/hcu/lib/TritonHCUTransforms/AccelerateHCUMatmul.cpp#L1704-L1846)只接收沿 K 维打包的二维数据，不能同时传入两侧缩放因子。单侧缩放时，[每 32 个元素使用一个指数缩放因子](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/amd/lib/TritonAMDGPUToLLVM/UpcastMXFPToLLVM.cpp#L99-L200)，默认展开成 BF16，另一侧为 FP16 时使用 FP16。能编译重写与实机端到端可用是两项不同的核验。

gfx906、gfx926 的公开代码可以确认点积等操作。个别内核未实现某个分支，不能据此对整卡的 BF16、FP8 或 MX 矩阵输入作否定结论。

## gfx936 和 gfx938 的 FP8 与分块缩放

海光 [MoE 内核](https://github.com/HYGON-AI/Moe/blob/426d3f63845087d3176e655419a6144c150b49c3/csrc_for_aiter/936_938/moe_w8a8_fp8_wasp.h#L177-L188)明确说明 gfx936 缺少原生 FP8 MMAC。gfx938 的[四种内建函数](https://github.com/HYGON-AI/humming-das/blob/7f35fe45656489de4bd2ea2734cc1744c0825e59/humming/include/humming/mma/hip/mmac.cuh#L71-L83)允许左右两侧分别选取 E4M3FN 和 E5M2，均使用 16 × 16 × 32 分块与 FP32 累加。[HYTLASS 类型映射](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hute/atom/mma_traits_gfx938.hpp#L143-L182)和[编码实现](https://github.com/HYGON-AI/hytlass/blob/e34ce4433f58f2b814ab03d0c15a91b0fd8b3a3d/include/hytlass/float8.h#L221-L311)用于核对 FP8、BF8 对应的具体元素格式。两种同型和两种混合输入均可单独查询，矩阵里仍按元素格式各计一项，未外推至 FNUZ。

| 查询项    | gfx936                                                      | gfx938                                             |
| --------- | ----------------------------------------------------------- | -------------------------------------------------- |
| MXFP8     | Humming 先将 FP8 展开为 FP16，再执行 FP16 MMAC              | Humming 调用 FP8 MMAC，由 HIP 内核另行应用缩放因子 |
| 普通 E2M1 | 所查 Triton-DAS 版本未启用 FP4 MMAC，DeepGEMM 示例先转 BF16 | DeepGEMM 明确没有 FP4 MMAC，示例转为 E4M3 或 BF16  |
| MXFP4     | 所查目标未启用直接读取块缩放因子的 MMAC                     | 所查目标未启用直接读取块缩放因子的 MMAC            |

上表的排除范围限于[所查指令特性表](https://github.com/HYGON-AI/triton-das/blob/40e07c9395c905dbc1f7a57183cc3c8171f439ab/third_party/amd/lib/TritonAMDGPUToLLVM/TargetUtils.cpp#L104-L132)和相应的 [Humming MXFP8 GEMM](https://github.com/HYGON-AI/humming-das/blob/7f35fe45656489de4bd2ea2734cc1744c0825e59/README.md#L10)、[DeepGEMM FP4 实现](https://github.com/HYGON-AI/deepgemm-das/blob/9b78e28fb59569dc90ee6b6b6069bf24473dfff3/csrc/arch/gfx936_gfx938_shared/paged_mqa_logits/paged_mqa_logits_fp4_row_reuse.cu#L20-L34)。两种目标都保留了独立的软件量化、打包和转换记录。原生旋转量化接口的限制另列，不能代替普通 E2M1 矩阵输入的核验。NVFP4 没有单列的板卡级证据，维持待核。

## 回归检查

`tests/hygonIsa240.test.ts` 按真实目录中的卡型核查映射、证据、指令、累加器、缩放位置和软件路径。修改映射时还需核对编译目标页与原生矩阵视图，避免把未绑定的目标归给现有板卡。
