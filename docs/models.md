# 科研估算模型

实现见 `src/math.ts` 和 `src/Toolkit.tsx`，固定参考值见 `tests/math.test.ts`。图表由输入值重新计算。选择不同硬件会清除覆盖的峰值、带宽和显存容量，其余模型假设保留。计算结果为理论估计。分层算子点也可采用用户提供的计数与耗时，参阅[分层 Roofline](hierRoof.md)。多维并行、稀疏专家、注意力和同步假设见[训练规划](planner.md)。

## Roofline

对目标存储层，I 为总浮点运算量除以穿过该层的读写字节数。B 以 10⁹ B/s 表示，P 以 10¹² FLOP/s 表示。上界为 `min(P, I × B / 1000)`，转折点为 `1000 × P / B`。例如 P = 2250、B = 8000、I = 100，转折点为 281.25，上界为 800 TFLOP/s。不同精度、计算通路和稀疏口径逐项切换。稀疏有效峰值要求强度也使用等效稠密 FLOP。零强度得到零，对数轴上省略该点。未计缓存、并发效率和通信。参阅 [Nsight Compute Profiling Guide](https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html)。

## 训练显存

设基准权重字节 W，紧凑量化元数据与尾块 M，梯度 G，主权重 P，优化器状态 O。当 ZeRO 到达第 i 阶段时 Dᵢ 为数据并行卡数，否则为 1。分片理想均衡时状态为 `(W + M)/D₃ + G/D₂ + (P + O)/D₁`。例如十亿参数、16 位权重与梯度、FP32 主权重和两份 AdamW 动量，共 16 GB，四卡阶段 3 每卡状态 4 GB。假定一个扁平权重张量，可能低估逐层 padding 和全局缩放因子的数量。参考 [DeepSpeed ZeRO](https://www.deepspeed.ai/tutorials/zero/)。

按 [Korthikanti 等论文表 1](https://arxiv.org/pdf/2205.05198) 的标准 Transformer、16 位激活、无张量或流水并行近似。s 为序列长度，b 为单卡微批，h 为隐藏维度，a 为注意力头数，L 为层数。无重算、选择性、逐层重算对应的保留字节数为 `sbL(34h + 5as)`、`34sbhL`、`2sbhL`。梯度累积步数为全局批量除以单卡微批和数据并行度。缺激活输入时只列训练状态。排除临时张量、峰值参数聚合、通信缓冲、碎片和非 Transformer 层，不应套用于精确测算融合注意力或 MoE。

## 存储开销

按所选轴逐行分块，行长 K、行数 R、块长 g、元素宽 b、对齐 A 字节。每行数据区占 `A × ceil(ceil(K/g) × g × b / (8A))` 字节。计算块级缩放因子的开销时，先汇总所有块的缩放因子位数，再向上取整到字节。全局缩放因子的开销另计。压缩比分别用元素位宽和实际总字节数计算。参考格式使用其本身的标准块长、相同的分块轴和行对齐。

例如 2 × 17 的 NVFP4 按行有 4 块，元素数据占 32 B，块级缩放因子占 4 B，张量级缩放因子占 4 B，合计 40 B。按列则 17 块共 157 B。模型按紧凑连续数据布局计算，未为特定库的缩放因子分块布局、转置和通信副本另加空间。对照 [cuBLAS 分块缩放布局](https://docs.nvidia.com/cuda/cublas/index.html) 和[格式说明](precision.md)。

## 通信

M 取聚合后的完整缓冲区，必要时补至 N 卡可均分的字节数。All-Gather 每卡输入 M/N、输出 M，Reduce-Scatter 相反。All-Reduce 与 All-to-All 输入输出都为 M。等量均匀交换中发送与接收各为 `(N−1)M/N`，All-Reduce 再乘二。环形每阶段 N−1 轮，递归减半 / 倍增要求 2 的幂次卡数，每阶段 log₂N 轮。All-to-All 用逐对交换。

每阶段 `轮数 × 启动延迟 + 发送字节数 / 单向带宽`，全双工收发重叠，阶段串行。4 卡单机环形 All-Reduce、4000 B、单向 1 GB/s、2 μs 启动延迟，发送 6000 B、6 轮，合计 18 μs。跨机假设连续 rank 同机，递归算法按 XOR 伙伴切分，跨机环每轮按最慢链路计算。显示的是等效瓶颈阶段字节数。基础结果未计拥塞与重叠。共享链路模型按网卡数、竞争流数和空闲比例计算每流有效带宽，扣除计算窗口与可重叠时间的较小值。路由不平衡、编解码、重新打包仍未计入。选择低精度只对传输量建模，不保证该类型可直接执行规约。参阅 [NCCL 语义](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html) 和 [nccl-tests 的带宽定义](https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md)。
