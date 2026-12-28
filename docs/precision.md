# 数值格式与实验

## 复现一次比较

1. 打开 `/formats/nvfp4?tab=scaling`。默认输入为 2 × 64 的 FP32 标准正态样本，种子 39，索引 13 的离群值替换为 12。随机流采用 xorshift32，正态分布使用 Box–Muller。种子为 1 至 2147483647 的整数。关闭离群值时填 0，其他 127 项保持完全一致。
2. 滑过或点按三行柱图，查看同一元素的原值、归一化值、编码、各层尺度、还原值和误差。点击后可以用箭头移动。恢复值和原值共用幅度范围，误差单独定标。底色表示共享尺度的元素。
3. 误差表在同一输入上运行 BF16、E4M3FN、MXFP8、MXFP4、NVFP4、HiFloat4，并加入当前非默认方案。默认种子下，NVFP4 的均方根误差约 0.12959，MXFP4 约 0.16679。该数值仅描述上述样本，无法外推到训练收敛或硬件性能。
4. 选择“手动输入”，填入 `7 1.25`，切到 MXFP4。按 OCP 参考算法，尺度为 1，码字还原到 6 与 1，绝对误差为 1 与 0.25。末块未填满时补零，误差只统计 2 个有效输入。手动输入最多 128 个值，非零幅度在 1e−30 至 1e30 之间。
5. 切换为 MXFP8 的 E4M3FN，填入 `511`。OCP 取尺度 1，结果钳到 448。切换到 TE 2.21，尺度为 2，结果为 512。两种策略都用 32 元素块与 E8M0 尺度。
6. 点击“复制实验链接”，在新标签页打开并核对数值。“导出当前 CSV”保存数值、尺度、误差和以 `0b` 标出的码字。手动输入的数据也编码在分享 URL 中，不宜使用敏感数据。

均方根误差为 `sqrt(sum((x̂−x)²) / n)`，平均绝对误差为 `sum(|x̂−x|) / n`。非零变零统计有多少个非零输入在还原时归零。输入按 FP32 解析。除各节列明的转换，模拟器用 JavaScript binary64 计算中间量。未模拟芯片流水线、内存重排、融合指令、矩阵乘加或收敛。

## 编码和分布

- `src/precision/specs.ts` 保存独立编码和分块元数据。`index.ts` 生成词条、来源、边界值和应用说明。更改编码定义需要同步处理 `codec.ts`，并更新 `tests/precision.test.ts`。
- `codec.ts` 对 ≤8 位格式枚举所有位型，通过排序和二分定位最近值。默认中点取偶，HiFloat8 采用论文的 TA。FP16、BF16 和 TF32 数值模型直接从 binary64 按指数和间距舍入，避免额外 FP32 中转。FP32 和 FP64 使用 DataView。
- 编码器以已解析的 binary64 为数值基准，十进制字面量解析本身可能丢失精度。零输入和非有限值不定义相对误差。NaN 可解码为统一的 NaN，重新编码不保留全部载荷。无 NaN 的格式直接说明限制。有限输入转低位宽时饱和，E5M2 和 HiFloat8 可显式输入无穷。BF16 保留非正规数，特定设备可能清零。TF32 按 19 位数值精度演示、32 位存储估算，PTX 内部位序由实现决定。
- E4M3 作为 E4M3FN 的 OCP 别名。FNUZ 变体另有偏置和唯一零。E1M2 在 HiFloat4 中按同值的 S1P2 有符号定点解释。HiFloat8 的前缀决定指数和尾数字段宽度，不能套用 OCP 的固定偏置。
- 分布页以有限值为主，合并 ±0。低位宽逐码枚举，宽格式沿视图采样 385 个位置后舍入、去重。相邻值读数独立通过位型或有序值表求得。对称对数坐标使用 `sgn(x) × ln(1 + 512|x|)`，正负数和零都可见。分块格式显示其独立元素的数轴。放大和缩小以探针为中心，点击固定、方向键微调。

## 缩放约定

| 方案 | 参考计算和边界 |
| --- | --- |
| 独立元素 | 可选原始数值，或按张量、通道、Token、连续块分别取 `amax / 元素正上界`。每行 64 个通道，按列共享为逐通道，按行共享为逐 Token。 |
| MX | 参考 [OCP MX v1.0 §5–6](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf)。每 32 项共享 1 个 E8M0。指数取 `floor(log2(amax)) − floor(log2(元素正上界))`，限制在 −127 到 127。全零块取 1。MXINT8 保留 −128 不用，元素为补码乘 2⁻⁶。 |
| MXFP8 可选规则 | [Transformer Engine 2.21](https://docs.nvidia.com/deeplearning/transformer-engine-releases/release-2.21/features/low_precision_training/mxfp8/mxfp8.html) 的 E4M3 规则改用 `ceil(log2(amax / 448))`，块长不变。 |
| NVFP4 | 按 [Transformer Engine 的双层尺度](https://docs.nvidia.com/deeplearning/transformer-engine-releases/release-2.21/features/low_precision_training/nvfp4/nvfp4.html) 使用 FP32 全局因子 `g = amax / 2688`，16 元素局部尺度 `s = E4M3FN(块峰值 / (6g))`，还原 `q × s × g`。全零张量取 g = 1，若局部尺度为零则该块归零。仅实现一维块及确定性量化。未包含训练配方中的随机舍入、Hadamard 变换、二维权重块或专用布局。 |
| HiFloat4 | 按 [Luo 等论文 v2 的算法 1](https://arxiv.org/pdf/2602.11287v2) 将输入转换为 BF16，64 项共享 E6M2 一级尺度。两级微指数阈值分别为 4 和 2。还原 `S1P2 × E6M2 × 2^(a+b)`。BF16 中间量采用就近取偶，E6M2 超界钳到有限端点，未模拟融合指令或特定芯片。 |
| 实验模式 | MX、NVFP4 和通用逐块策略可自定义 4、8、16、32、64 的块长，或改用参考精度峰值和幂尺度。非默认策略仅用于控制变量，不宣称符合指令约束。HiFloat4 保留论文的固定三级结构。 |

HiFloat8 编码与舍入见 [Ascend HiFloat8 白皮书表 2–4、§3.1](https://arxiv.org/pdf/2409.16626v2)。ONNX 四种 FP8 的命名、偏置和特殊位型见 [Float stored in 8 bits](https://onnx.ai/onnx/technical/float8.html)。每条词条另有适用范围和核验日期。

## 验证与扩展

运行 `npx tsx --test tests/precision.test.ts`。覆盖所有 ≤8 位编码及 FP16、BF16 逐码往返，已知码字、舍入中点、负零、无穷、NaN、溢出与下溢，对照 Node.js 24 原生 Math.f16round 的 190458 个正负中点与邻域输入、手算分块、各层阈值、存储费用和固定种子。浏览器入口分别为 `?tab=encoder`、`?tab=distribution`、`?tab=scaling`。

新增独立格式时同步维护 `specs.ts` 的格式与 `index.ts` 的资料。新编码规则须更新 `codec.ts` 的字段划分和双向转换。新增缩放方案要在 `schemes` 记录元素、块长、每块元数据与全局开销，在 `quantize.ts` 和 `Scaling.tsx` 添加可复算的规则和适用说明。只有公开名称时不要假设复用已有算法。最后执行 `npm run db`、`npm test` 和 `npm run build`。
