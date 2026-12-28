# 实测数据库

[进入实测数据库](https://mikusilicon.mirena125194847.chatgpt.site/benchmarks) · [JSON 字段](api.md) · [理论模型](models.md)

## MLPerf Inference v5.0

原始记录来自 [MLCommons 官方汇总表](https://github.com/mlcommons/inference_results_v5.0/blob/0bc17ab3f4b33f730d7869e04cc29cb70835e513/summary_results.json)。本项目独立筛选与可视化，未获得 MLCommons 对本页解读或产品的背书。MLPerf 是 MLCommons 的商标。引用时指明版本、场景、模型与目标精度、提交方、编号、硬件和软件环境、结果与单位，附上原始提交。查阅[测评规则和代码](https://github.com/mlcommons/inference)理解约束。

`node benchmarks/import.mjs` 下载固定提交的原表。也可以将已下载的文件路径作为第一个参数传入。脚本验证原表 SHA-256，与本版不符就终止。输出保存在 [mlperf.json](../benchmarks/mlperf.json)。这是独立于日常构建的维护操作。

本次保留 Closed、Datacenter、Available、单节点、合规标记为 1、错误为 0 的实测记录，排除推算和功耗专项。按加速卡全称精确映射到 8 项设备。覆盖 Llama 2 70B 99%、Llama 3.1 405B、Mixtral 8×7B、Stable Diffusion XL、ResNet-50 的 Offline 和 Server 两种场景，共 240 行。提交编号可能跨任务复用，完整路径才是行标识。详情页同时指向原表记录的测试目录和系统目录，保留实现定义的模型子目录。4 条记录的权重精度原文为 Dummy，在界面标作未披露，原始值保留在导出文件中。CSV 保留原始值与单位、备注、代码地址和上游校验值。

不同模型、精度标准或场景下的结果不能直接换算。每行对应一台完整服务器。即使卡数相同，CPU、框架、量化、时钟与功率上限也可能不同。条形图在当前结果内按整机吞吐量最大值缩放，不按卡数归一化。未收录的型号不能据此推断其能力。

## Apple M5 矩阵乘法

使用 [MPSMatrixMultiplication](https://developer.apple.com/documentation/metalperformanceshaders/mpsmatrixmultiplication) 在一台 Apple M5 Mac 上运行 [Swift 程序](../benchmarks/MetalGemm.swift)。在具备 Metal 与 Xcode 命令行工具的 Mac 上可执行以下命令，将自己的样本另存，保留原始记录。

```sh
xcrun swift -O benchmarks/MetalGemm.swift > my-metal.json
```

FP32 方阵 C = A × B，固定随机种子和离散输入，alpha = 1，beta = 0。边长 256、512、1024、2048、4096，分别将 32、32、4、4、1 次操作编码到单个命令缓冲区。每组预热 5 批并记录 21 批。每次计时为 GPU 完成与开始时间之差除以批内次数，包含该缓冲区内开销，不包含主机端构造、传输全流程与额外同步。以排序后第 3、11、19 个样本表示 P10、中位数、P90。吞吐量按 2N³ ÷ 中位耗时（ms）÷ 10⁹ 计算，单位 TFLOP/s。

每个尺寸对 16 个位置做 CPU 双精度参考点积，任一误差非有限或绝对值达到 0.01 即终止。这只检查样本，不能证明所有元素正确。原始数据见 [metal.json](../benchmarks/metal.json)。单机一次运行，未固定频率、温度与系统负载。小尺寸样本波动明显，保留全部读数，不能外推到其他硬件、训练收敛或系统推理。
