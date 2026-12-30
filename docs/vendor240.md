# 昇腾矩阵输入与 HGX B300 规格复核

2026-12-30 核对厂商接口表、型号专页和规格手册。以下均为文档证据，未运行设备、驱动或基准测试。

## 昇腾的矩阵输入

普通矩阵乘加按 [Mmad 表 5–8](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/Mmad.html) 记录，带缩放矩阵乘加按 [MmadMx 表 3、4](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/MmadMx.html) 记录。对照 [Tensor API 的左右操作数及缩放矩阵](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/mmad_compute/mmad.html)，仅统计有明确方向的输入组合。带偏置、无偏置不重复计数，C 矩阵的输出类型不用于推断内部累加位宽。

| 产品          | 普通 Mmad | MmadMx | 证据范围                                       |
| ------------- | --------- | ------ | ---------------------------------------------- |
| 950PR / 950DT | 9 组      | 8 组   | 芯片级矩阵输入组合                             |
| Atlas 150     | 9 组      | 8 组   | 型号专页确认搭载 950PR，再按该芯片的接口表核对 |
| 960DT         | 16 组     | 15 组  | 仅计入路线图的文档路径                         |
| 960PR         | 待核实    | 待核实 | 未将 960DT 的组合转给 PR                       |

两代都有 FP16、BF16、FP32、INT8、HiFloat8 的同型输入和 E4M3FN、E5M2 的四种有序组合。FP32 采用 [关闭 HF32 的常规乘法](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute_aux_config/SetHF32Mode.html)。960DT 表 5 另列 INT8 × INT4，以及 FP16 或 BF16 在左、INT4、INT8 或 E4M3FN 在右的六组输入。未据此登记 INT4 × INT4。

960DT 的 INT8 × INT4 在基础接口表 5 中明确输出 INT32。带偏置的表 6 列出 INT32 偏置，但 Tensor API 的通用说明只为 INT8 × INT8 明确整数偏置。数据库只登记无偏置组合，避免跨接口推断。[Mmad 表 5、6](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/Mmad.html) · [Tensor API 的偏置限制](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/mmad_compute/mmad.html)

版本也会影响布局。950 系列的 [CANN 9.1.0 beta2 文档](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html) 在 Mmad 下说明带缩放计算，A、B 起址均需 512 字节对齐。在线版的 [MmadMx 接口约束](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/MmadMx.html) 要求 K 为 64 的倍数，FP4、FP8 场景的起址分别按 512、1024 字节对齐。32 元素块大小与整次指令的 K 维约束应分开理解。

FP4 的 E2M1、E1M2 和 FP8 的 E4M3FN、E5M2 各自有四种有序组合。OCP MXFP4 的元素是 E2M1，CANN 中的 E1M2 与 E8M0 在查询里单列。两侧分别沿 K 每 32 个元素共享一个 E8M0 缩放因子。960DT 的 MmadMx 还增加以下七组输入，未反向外推。[MmadMx 表 3、4](https://asc.gitcode.com/api/SIMD-API/basic_api/cube_compute_ISASI/mmad_compute/MmadMx.html)

| 左侧输入        | 右侧输入                | 左侧缩放   | 右侧缩放                | 组合数 |
| --------------- | ----------------------- | ---------- | ----------------------- | ------ |
| MXHiF4          | MXHiF4                  | hif4_scale | hif4_scale              | 1      |
| MXFP8 的 E4M3FN | MXHiF4 或 MXFP4 的 E2M1 | E8M0       | 分别为 hif4_scale、E8M0 | 2      |
| FP16 或 BF16    | MXHiF4 或 MXFP4 的 E2M1 | 无         | 分别为 hif4_scale、E8M0 | 4      |

MXHiF4 的元素与 E1M2 采用相同位编码，实际分组规则不同。每 64 个元素共享一个 32 位 hif4_scale。8 位 E6M2 覆盖整组，另有 8 个一位字段各覆盖 8 个元素、16 个一位字段各覆盖 4 个元素。不同元素可得到不同的有效缩放因子。[Ascend C 浮点数据类型汇总表 16–18](https://asc.gitcode.com/guide/technical_appendix/floating_point_computation/ascendc_data_type_summary.html)

基础接口表 3 将缩放矩阵统一列为 fp8_e8m0_t。Tensor API 明确将 MXHiF4 一侧的缩放类型写作 hif4_scale。硬件按字节处理这 4 字节信息，布局可以按两个半元素计数。950PR / DT 的表 4 只含 MXFP4、MXFP8，当前文档明确 hif4_scale 限 960DT。对 950 的排除结论仅针对该版 MmadMx。[Tensor API 的 MmadMx 模式](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/mmad_compute/mmad.html) · [hif4_scale 与半元素约束](https://asc.gitcode.com/api/SIMD-API/tensor_api/matrix_compute/cube_store_key_features/c0_element_half.html)

### Atlas 150 的整卡限制

浏览器加载的 [Atlas 150 型号专页](https://www.hiascend.com/cn/hardware/accelerator-card/150) 明确列出 950PR、84 GB HBM 与 1.4 TB/s。整卡理论值包含 MXFP4、MXFP8、HiF8、INT8、FP16、BF16，未按执行单元和稀疏性拆分。原库还在 804 TFLOPS 档记录了 MXFP6，本次专页只见 MXFP8 与 HiF8，故将该条目改为待核实。保留 Atlas 350 历史资料，未将旧页作为 Atlas 150 的证明。

## HGX B300 的两个数字分别来自哪里

| 范围                                                                                                                            | 单 GPU 或实例 | 带宽           | 限制                                             |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------- | -------------- | ------------------------------------------------ |
| [NVIDIA Blackwell Ultra 手册第 5 页](https://dam-cdn.nvd.orangelogic.com/AssetLink/1k0p832eq8r5ca0u5383ie5o4tp3bst1.pdf#page=5) | 270 GB HBM3E  | 7.7 TB/s       | HGX B300 栏。相邻 GB300 NVL72 栏的 279 GB 不适用 |
| [HGX AI Factory 参考架构表 1](https://docs.nvidia.com/reference-architectures/hgx-ai-factory/components)                        | 288 GB HBM3e  | 最高 8 TB/s    | 此表为数据库现有参考配置的字段来源               |
| [MIG 用户指南](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html)                              | 288 GB        | 未用作带宽证据 | GB110，计算能力 10.3，最多 7 个实例              |
| [MIG 实例规格](https://www.nvidia.com/en-eu/technologies/multi-instance-gpu/)                                                   | 1 × 270 GB    | 未用作带宽证据 | 仅说明实例配置                                   |

NVIDIA 两份资料使用不同口径，现有证据不足以把 18 GB 的差值认定为预留空间，也不足以认定有两个物理 SKU。Dell XE9785 的选件沿用自身证据，未从 NVIDIA 手册继承带宽或峰值。

### 单 GPU 直接标注与八卡均摊

按 [手册第 5 页及脚注](https://dam-cdn.nvd.orangelogic.com/AssetLink/1k0p832eq8r5ca0u5383ie5o4tp3bst1.pdf#page=5) 对照 [NVIDIA HGX 平台规格及脚注](https://www.nvidia.com/en-us/data-center/hgx/)。以下第二列对应手册单 GPU 栏，第三列对应平台总量除以 8。图表保留原有均摊公式。处于同一计算模式的差异会直接写入峰值说明，避免在排行里重复计数。

| 精度与模式       | 手册单 GPU                      | 平台均摊                       | 处理                                                   |
| ---------------- | ------------------------------- | ------------------------------ | ------------------------------------------------------ |
| INT8 稀疏        | 307 TOPS                        | 3 POPS ÷ 8 = 375 TOPS          | 两者均标稀疏，差异原因未说明                           |
| INT8 稠密        | 153.5 TOPS                      | 187.5 TOPS                     | 均按各自脚注 2 将稀疏数值减半                          |
| FP4 稀疏         | 18 PFLOP/s                      | 18 PFLOP/s                     | 一致                                                   |
| FP4 稠密         | 14 PFLOP/s                      | 108 PFLOP/s ÷ 8 = 13.5 PFLOP/s | 手册同页已同时列出单 GPU 和平台值，采用脚注 1 的稠密列 |
| TF32 稀疏        | 2.2 PFLOP/s                     | 2.25 PFLOP/s                   | 按脚注 2 折算的稠密值分别为 1.1 和 1.125 PFLOP/s       |
| FP8 / FP6 稀疏   | 9 PFLOP/s                       | 9 PFLOP/s                      | 一致                                                   |
| FP16 / BF16 稀疏 | 数字为 4.5，原文单位拼作 PLFOPS | 4.5 PFLOP/s                    | 单位和均摊值依据平台表                                 |
| FP32             | 75 TFLOP/s                      | 75 TFLOP/s                     | 一致                                                   |
| FP64 合并行      | 1.2 TFLOP/s                     | 1.25 TFLOP/s                   | 厂商合列 FP64 与 FP64 Tensor Core，未拆填两个单独峰值  |

核读的 NVIDIA 手册版本为 4169750 · Oct25，官方 PDF 的 SHA-256 为 `ccdffc064731cc160016f4c7a77ecfa37983038bcaf60e39190ba4175b39c7c8`。若官方链接内容替换，应先核对版次和表头。

## 验收

`node_modules/.bin/tsx --test tests/vendor240.test.ts` 检查产品状态、组合方向、分块方式、资料绑定、峰值公式和跨型号隔离。
