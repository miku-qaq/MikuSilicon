# 数值格式与实验

## 两种进入方式

[混合精度主页](https://mikusilicon.mirena125194847.chatgpt.site/formats)提供四个入口。进入[数值分布](https://mikusilicon.mirena125194847.chatgpt.site/formats?tab=distribution)可以选择基准格式，用同一根探针读出不同编码的舍入值。图下的“进入量化实验”会带入基准格式及可选元素编码。选择缩放因子格式 E8M0 或 E6M2 时，分别进入 MXFP8 或 HiFloat4 实验。[量化实验](https://mikusilicon.mirena125194847.chatgpt.site/formats?tab=scaling)包括分块缩放、真实张量、误差传播和逐层敏感性。

每个格式词条仍有定义与编码、浮点编码器、数值分布、分块缩放实验和支持硬件五个标签。可以从 [NVFP4 分布](https://mikusilicon.mirena125194847.chatgpt.site/formats/nvfp4?tab=distribution)查看 E2M1 元素的原始取值，将元素值依次乘以块级缩放因子和张量级缩放因子即可得到还原值。

在同一词条的标签间切换，编码器输入等写入链接的参数会保留。通过右上角切换格式时，保留当前标签和适用的实验子页或硬件能力选项，新格式的编码、位型与样本从默认值开始。“复现实验”会载入图解给出的示例。用浏览器后退可回到前一组参数。

点击“本页目录”滑动到对应章节。系统开启“减少动态效果”时直接定位。

![混合精度主页的数值分布标签，以 NVFP4 的 E2M1 原始取值为基准](precision-hub.png)

## 临时隐藏硬件

在[精度矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?q=V100)或硬件数据库中，点型号旁的 × 可暂时隐藏该行。合并的 V100 可以整组隐藏。要保留其他版本，先展开，再点具体变体旁的 ×。

- 点“撤销”恢复刚隐藏的条目。点数量旁的“已隐藏”可按变体恢复，或点“恢复全部”。如果当前筛选结果已经全部隐藏，点“恢复当前结果”只恢复符合筛选条件的变体。
- 同一标签页内，矩阵、表格和画廊共享隐藏记录。刷新后保留，重置筛选不影响隐藏记录。收藏、对比和分享链接均不受影响。浏览器禁用会话存储时，刷新页面会清除隐藏记录。
- 可见变体数量、核实情况和 CSV、Excel、LaTeX 导出随隐藏操作同步变化。筛选条件、排序和显示列保持不变。

## 核实情况与支持范围

在[精度支持矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix)点击变体数量旁的“核实情况”。统计以筛选后仍可见的变体数乘所选格式数，折叠列组和合并变体不改变分母。有指令条件时仅计算指定指令。按以下顺序归类，每个组合只计一次。

1. **有路径**包括原生、条件、转换、存储和模拟。有多条记录时可点开核对。只查直接矩阵计算时，另用“原生矩阵”筛选。
2. **明确排除**表示仅确认某种操作不能用该编码。矩阵 × 只排除指明的矩阵操作，原生 × 只排除指明的原生路径。
3. **线索待核**有现成来源，但具体编码、操作或设备适用性仍不确定。
4. **暂无记录**缺少对应记录。与线索待核一起算作待核实，不参与支持筛选。

例如[四款 V100](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp16,e4m3fn,int2) 的 INT2 只有打包存储路径。“只显示有路径的列”保留当前可见列中至少一个变体有路径的格式，不会减少硬件行。结果写入链接和导出列，可在“显示列”中恢复。

![NVIDIA 精度核实面板，列示 56 个变体的路径、排除与资料缺口](matrix-coverage.png)

### v2.3.0 产品与概览分开统计

[海光型号矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89)只计 10 种配置。默认展示至少有一条操作记录的 13 种格式，69 / 130 个组合有路径。手动全选时为 69 / 250。其余 181 个组合未确认，不等于不支持。[逐项依据](hygon-precision.md)区分矩阵、向量、打包和软件模拟。

全库 106 条具体配置与芯片记录，乘以 25 种格式共 2,650 个组合。有路径 932 个，仅有明确排除 929 个，仅有线索 5 个，无记录 784 个。10 项预告与规划、5 条代际或系列概览均不计入。下方数字为对应版本的历史快照。

### v2.1.8 海光具体型号与代际概览

在[海光矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=cards&cols=fp64,fp32,tf32,fp16,bf16,e4m3fn,e5m2,int8,int4&sort=date&dir=asc)中选择“具体型号”可排除四条代际概览。只看代际时切到“代际概览”。切换视图、选列和临时隐藏会保留这个范围，切换到其他厂商时取消。详见[按型号核对的依据](vendors.md#海光-dcu)。

对比 3,025 个变体与格式组合，原有 921 个可用组合全部保留。海光新增 13 个可用组合，另有 2 个能排除指定操作。全库现有 934 个具备可用路径、931 个仅能排除特定操作、15 个只有线索、1,145 个暂无记录。同一格的多个操作只计一次。例如 BW1000 的 E4M3FN 既有软件转换又有原生矩阵限制，按转换路径计入可用。

### v2.1.6 昇腾矩阵输入

[按九种格式查看华为硬件](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E5%8D%8E%E4%B8%BA&cols=fp16,bf16,e4m3fn,e5m2,hifloat8,mxfp8,e2m1,e1m2,mxfp4&sort=date&dir=asc&view=matrix)。[CANN 9.1.0 beta2 的 Mmad](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html) 按产品列出完整输入组合。下表中的排除仅涉及该版本接口的矩阵输入，存储和转换另查。INT4 不用于推断 FP4。

| 设备 | 对应表 | 九列中的可用路径 | 本次新增的限定排除 |
| --- | --- | --- | ---: |
| 昇腾 910 初代 | 表 4 | FP16 | 8 |
| Atlas 300I Pro（310P） | 表 5 | FP16 | 8 |
| Atlas 200I A2 的四款模组 | 表 6 | FP16、BF16 | 4 × 7 |
| 910B1–B4 与 910C | 表 6，另核对 CANN Bench | FP16、BF16 | 0 |
| 950PR、950DT、Atlas 350 | 表 7、9 | FP16、BF16、E4M3FN、E5M2、HiFloat8、MXFP8、MXFP4。E2M1、E1M2 仅限带缩放的元素输入 | 0 |

Mmad × 表示接口限定的排除。“需缩放”属于有条件路径。950 的左右矩阵分别经 LoadData2DMX 载入 E8M0 缩放因子，沿 K 维每 32 个元素共享一个。无缩放限制保留在另一条记录中。三项 E8M0 缩放因子记录没有重复增加已覆盖的组合。

本版在 3,025 个组合中保留 921 个可用路径组合，929 个仅能排除特定操作。余下 1,175 个中，18 个有待验证的线索，1,157 个没有记录。

### v2.1.5 向量点积

[AMD 的 INT4、INT8 记录](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=AMD&cols=int4,int8)按 CDNA 目标芯片区分矩阵和向量路径。核对指令表后新增 14 条操作，MI300A、MI350X、MI355X、MI350P 的 INT4 有了原生向量点积记录。MI300X 和 MI325X 保留原有软件路径，同一单元格只计一次。

全库 3025 个组合中，921 个有可用路径，885 个仅能排除特定操作。其余 1219 个里，18 个有待验证的线索，1201 个没有记录。

### v2.1.0 与 v2.0.6 的逐格差异

| 厂商 | 组合数 | 原有结论 | 当前有结论 | 仍待核实 |
| --- | ---: | ---: | ---: | ---: |
| NVIDIA | 1400 | 725 | 1332 | 68 |
| 华为 | 475 | 76 | 151 | 324 |
| 海光 | 350 | 41 | 49 | 301 |
| AMD | 450 | 123 | 198 | 252 |
| Intel | 75 | 19 | 24 | 51 |
| 寒武纪 | 50 | 10 | 10 | 40 |
| 壁仞 | 50 | 5 | 5 | 45 |
| 燧原 | 125 | 18 | 18 | 107 |
| 摩尔线程 | 50 | 8 | 15 | 35 |
| 合计 | 3025 | 1025 | 1802 | 1223 |

原先 2000 个待核实组合中，210 个找到路径，567 个能明确排除特定操作。另有 3 个原先只排除无缩放操作的组合补充了带缩放的可用路径。v2.1.0 有路径 917 个，仅确认排除 885 个，线索待核 18 个，暂无记录 1205 个。源数据见各版本的 JSON 离线包，统计函数和边界测试分别见 [coverageCounts.ts](../src/coverageCounts.ts) 与 [coverage.test.ts](../tests/coverage.test.ts)。

- [NVIDIA 变体与 PTX](nvidia.md) 单列了设备 ID 到 CC 的推导和适用条件。
- [华为 Mmad 表 7、9](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/API/ascendcopapi/atlasascendc_api_07_0249.html) 的带缩放 E1M2/E2M1 路径和无缩放限制分别呈现。
- [AMD HIP 编码表](https://rocm.docs.amd.com/projects/HIP/en/docs-7.1.0/reference/low_fp_types.html)将 FNUZ 和 OCP 分开，软件模拟另查 [ROCm 工作负载表](https://rocm.docs.amd.com/en/docs-7.2.4/how-to/rocm-for-ai/inference-optimization/workload.html)。
- [S5000 前向输入](https://github.com/MooreThreads/mate/blob/1039abeac4ba08098eb3650b567ad852dc446ada/docs/flash_attention.md)明确区分 E4M3FN 和 E5M2。[S60 的 AWQ 实现](https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/vllm_gcu/kernels/quantization/awq.py)涉及无符号权重，仍保留有符号 INT4 的待核实状态。

## 同型号变体合并显示

[V100 的四个版本](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp64,fp32,tf32,fp16,bf16)在精度支持矩阵里共用一行。点“4 款”查看 [SXM2 和 PCIe 各自的 16 GB、32 GB 版本](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp64,fp32,tf32,fp16,bf16&expanded=all)，选择具体硬件加入对比。直接点合并行的精度标签，可以查看共同的操作条件、来源和全部变体链接。

![V100 四个版本在矩阵里共用一行，点右侧的“4 款”可展开](matrix-v100.png)

- 先筛选硬件，再比较同一厂商、系列、型号、架构、芯片、计算能力和发布状态下的完整记录。至少需要一项有依据的明确状态，操作、指令、支持层级、软件条件、限制与引用均须一致。只隐藏不同的列无法合并两个型号。
- [最低显存设为 32 GB](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp64,fp32,tf32,fp16,bf16&min=32) 后只剩两款 32 GB 版本。按显存排序时，不同容量分行，保持排序顺序。
- “全部展开”和“全部收起”控制整张矩阵。复制链接保留展开状态。硬件数据库、对比和导出仍使用原始变体及各自的规格。分组只说明精度支持记录相同，实际带宽、功耗和峰值可能不同。

## 只看指定精度列

[查看华为变体的三列示例](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E5%8D%8E%E4%B8%BA&cols=bf16,hifloat8,nvfp4)。打开精度支持矩阵，在排序旁点“显示列” → “清空”，勾选 BF16、HiFloat8 和 NVFP4，点“应用”。仍然显示 19 个华为变体，含不支持和待核实的项。可勾选精度族整组，也可只留一个格式。硬件变体列始终固定在左侧。

![在精度支持矩阵中选中 BF16、HiFloat8 和 NVFP4 三列](matrix-columns.png)

“按精度筛选”决定保留哪些硬件行，“显示列”决定比较哪些精度。普通入口默认显示全部 25 列，海光单独查询时默认聚焦有记录的格式。更换厂商、修改精度条件或重置筛选都会保留自选列。例如，[筛选华为支持 MXFP8 的硬件，只看 BF16 和 HiFloat8](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E5%8D%8E%E4%B8%BA&formats=mxfp8&cols=bf16,hifloat8)。在 v2.0.5 的数据中，筛选后有 3 个变体。切换显示列时，这 3 个变体保持不变。

如需让列随精度条件一起变化，选“跟随筛选”并应用（`cols=auto`）。点“全选”保留全部格式（`cols=all`）。已有的精度格式和指令直达链接未指定列时，仍聚焦相关格式。

复制链接会保留精度列（`cols`）和精度条件（`formats`）。CSV、Excel 和 LaTeX 保留硬件规格，混合精度记录只包含选定的格式。点表头折叠只改变阅读布局，导出仍包含折叠组内已选的格式。

## 块内另一元素

[打开 MXFP8 编码器](https://mikusilicon.mirena125194847.chatgpt.site/formats/mxfp8?tab=encoder&lab_peer=42)，首项为 1.375，元素编码选 E4M3FN。输入框里的“块内另一元素”是同一块内的第二个数，另外 30 项补零。编码器先按整块的最大绝对值确定共享缩放因子，再展示首项的编码和还原误差。

![首项为 1.375、第二项为 42 时，E8M0 共享缩放因子为 0.125，首项可精确还原](mxfp8-peer.png)

| 第二项 | E8M0 共享缩放因子 | 首项位型 | 首项还原值 | 绝对误差 |
| ---: | ---: | --- | ---: | ---: |
| 0 | 1/256 | `01111011` | 1.375 | 0 |
| 42 | 1/8 | `01010011` | 1.375 | 0 |
| 65536 | 256 | `00000011` | 1.5 | 0.125 |

[把第二项换成 65536](https://mikusilicon.mirena125194847.chatgpt.site/formats/mxfp8?tab=encoder&lab_peer=65536)，其他输入保持不变。首项除以 256 后得到 0.00537109375，舍入为 0.005859375，乘回 256 得到 1.5。翻转位型时缩放因子保持不变。

## 读懂位布局

在 [FP64 的编码细节](https://mikusilicon.mirena125194847.chatgpt.site/formats/fp64#encoding) 中，从左至右依次是符号、指数、尾数。每格代表一个二进制位。正规数的隐含首位不另占空间。字段配色与浮点编码器一致，点击图例旁的来源图标可核对资料。

![FP64 由 1 位符号、11 位指数和 52 位尾数组成](fp64-layout.png)

图示复用编码器的字段宽度。TF32 展示逻辑精度，HiFloat8 以数值 5 的码字展示变长字段。

## 读懂共享缩放因子

[打开 NVFP4 示例](https://mikusilicon.mirena125194847.chatgpt.site/formats/nvfp4#encoding)。上方蓝色的每一格代表一个元素，深色格标出参与计算的首项。下方三个彩条分别按位展开元素、块级缩放因子和张量级缩放因子。图中连接线表示共享范围，实际存储还需考虑实现的对齐规则。

![两个块的 E2M1 首项相同，E4M3FN 块级缩放因子分别为 4 和 448，共用 FP32 张量级缩放因子 0.5](nvfp4-scales.png)

1. 两个块的峰值分别是 12 和 1344。张量级缩放因子为 `1344 ÷ (6 × 448) = 0.5`，块级缩放因子分别是 `12 ÷ (6 × 0.5) = 4` 和 `1344 ÷ (6 × 0.5) = 448`。
2. 两块的首项都是 `0011`，按 E2M1 解码得 1.5。还原后分别是 `1.5 × 4 × 0.5 = 3` 和 `1.5 × 448 × 0.5 = 336`。
3. 点击“复现实验”，展开“逐元素数据与缩放因子”，对照索引 0 和 16。此链接使用示例输入，独立于之前的自定义参数。

MX 各格式以两个 32 元素块展示 E8M0 缩放因子，其取值为 2 的整数次幂。MXFP8 和 MXFP6 分别以 E4M3FN 和 E3M2 举例，并列出另一种元素布局。HiFloat4 则用 64 个元素展示 1 个 E6M2 块级缩放因子、8 个微指数 a 和 16 个微指数 b。

## 复现一次比较

1. 打开 `/formats/nvfp4?tab=scaling`。默认输入为 2 × 64 的 FP32 标准正态样本，种子 39，索引 13 的离群值替换为 12。随机流采用 xorshift32，正态分布使用 Box–Muller。种子为 1 至 2147483647 的整数。关闭离群值时填 0，其他 127 项保持完全一致。
2. 滑过或点按三行柱图，查看同一元素的原值、归一化值、编码、各级缩放因子、还原值和误差。点击后可以用箭头移动。恢复值和原值共用幅度范围，误差单独定标。底色表示共享缩放因子的元素。
3. 误差表在同一输入上运行 BF16、E4M3FN、MXFP8、MXFP4、NVFP4、HiFloat4，并加入当前非默认方案。默认种子下，NVFP4 的均方根误差约 0.12959，MXFP4 约 0.16679。该数值仅描述上述样本，无法外推到训练收敛或硬件性能。
4. 选择“手动输入”，填入 `7 1.25`，切到 MXFP4。按 OCP 参考算法，块级缩放因子为 1，码字还原到 6 与 1，绝对误差为 1 与 0.25。末块未填满时补零，误差只统计 2 个有效输入。手动输入最多 128 个值，非零幅度在 1e−30 至 1e30 之间。
5. 切换为 MXFP8 的 E4M3FN，填入 `511`。每 32 个元素共享一个 E8M0 缩放因子。在“缩放因子策略”中选择 OCP，缩放因子为 1，结果钳到 448。切换到 TE 2.21，缩放因子为 2，结果为 512。
6. 点击“复制实验链接”，在新标签页打开并核对数值。“导出当前 CSV”保存数值、缩放因子、误差和以 `0b` 标出的码字。手动输入的数据也编码在分享 URL 中，不宜使用敏感数据。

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
| MX | 参考 [OCP MX v1.0 §5–6](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf)。每 32 项共享 1 个 E8M0 缩放因子。指数取 `floor(log2(amax)) − floor(log2(元素正上界))`，限制在 −127 到 127。全零块的缩放因子取 1。MXINT8 保留 −128 不用，元素为补码乘 2⁻⁶。 |
| MXFP8 可选规则 | [Transformer Engine 2.21](https://docs.nvidia.com/deeplearning/transformer-engine-releases/release-2.21/features/low_precision_training/mxfp8/mxfp8.html) 的 E4M3 规则改用 `ceil(log2(amax / 448))`，块长不变。 |
| NVFP4 | 采用 [Transformer Engine 的两级缩放因子](https://docs.nvidia.com/deeplearning/transformer-engine-releases/release-2.21/features/low_precision_training/nvfp4/nvfp4.html)。整个张量共享 FP32 张量级缩放因子 `g = amax / 2688`，每 16 个元素共享一个块级缩放因子 `s = E4M3FN(块峰值 / (6g))`，还原 `q × s × g`。全零张量取 g = 1，若块级缩放因子为零则该块归零。仅实现一维块及确定性量化。未包含训练配方中的随机舍入、Hadamard 变换、二维权重块或专用布局。 |
| HiFloat4 | 按 [Luo 等论文 v2 的算法 1](https://arxiv.org/pdf/2602.11287v2) 将输入转换为 BF16，64 项共享一个 E6M2 块级缩放因子。两级微指数阈值分别为 4 和 2。还原 `S1P2 × E6M2 × 2^(a+b)`。BF16 中间量采用就近取偶，E6M2 超界钳到有限端点，未模拟融合指令或特定芯片。 |
| 实验模式 | MX、NVFP4 和通用逐块策略可自定义 4、8、16、32、64 的块长。“缩放因子规则”可选峰值与最大值之比，也可将缩放因子限制为 2 的整数次幂。非默认策略仅用于控制变量，不宣称符合指令约束。HiFloat4 保留论文的固定三级结构。 |

HiFloat8 编码与舍入见 [Ascend HiFloat8 白皮书表 2–4、§3.1](https://arxiv.org/pdf/2409.16626v2)。ONNX 四种 FP8 的命名、偏置和特殊位型见 [Float stored in 8 bits](https://onnx.ai/onnx/technical/float8.html)。每条词条另有适用范围和核验日期。

## 验证与扩展

运行 `npx tsx --test tests/precision.test.ts`。覆盖所有 ≤8 位编码及 FP16、BF16 逐码往返，已知码字、舍入中点、负零、无穷、NaN、溢出与下溢，对照 Node.js 24 原生 Math.f16round 的 190458 个正负中点与邻域输入、手算分块、各层阈值、存储费用和固定种子。浏览器入口分别为 `?tab=encoder`、`?tab=distribution`、`?tab=scaling`。

新增独立格式时同步维护 `specs.ts` 的格式与 `index.ts` 的资料。新编码规则须更新 `codec.ts` 的字段划分和双向转换。新增缩放方案要在 `schemes` 记录元素、块长、每块元数据与全局开销，在 `quantize.ts` 和 `Scaling.tsx` 添加可复算的规则和适用说明。只有公开名称时不要假设复用已有算法。最后执行 `npm run db`、`npm test` 和 `npm run build`。

## 本地张量、误差传播和逐层敏感性（研究模块 1.3.0）

在旧分块实验内选择“真实张量”“误差传播”或“逐层敏感性”。可直达 `/formats/nvfp4?tab=scaling&study=tensor`，把 `tensor` 改成 `propagation` 或 `sensitivity` 可选其他模式。原有编码器、分布和分块实验的 URL 继续可用。

### 输入和隐私

导入 CSV、TSV、TXT、JSON 或 [NumPy .npy](https://numpy.org/doc/stable/reference/generated/numpy.lib.format.html)。文本需无表头，JSON 可直接写矩形数组或 `{"shape":[2,3],"data":[1,2,3,4,5,6]}`。NPY 读取 v1–3 的 C 顺序、小端或大端 FP16/32/64。拒绝对象、pickle、压缩包与 Fortran 顺序。可先用 NumPy 的 `ascontiguousarray` 转换。

- 每文件最大 6 MiB。激活值为 1–4 维，最多 65,536 个元素。可在“粘贴数据、修改形状或下载模型示例”中按元素总数重塑。扁平化前导维后，以最后一维为通道，逐行分块，每行的末块独立补零，统计时排除补齐项。
- 非零输入绝对值范围为 1e−30 至 1e20，读取时统一舍入为 FP32。每个中间张量最多 65,536 项。单次前向最多 400 万次乘加。大模型应从外部截取可控样本。任何超限都会报错，避免静默截断。
- 本地文件、粘贴值和权重仅在浏览器内存中处理，数值计算由 Web Worker 执行。新研究模块不会把张量写入 URL、浏览器持久存储或网络。切换三个研究视图可沿用输入。离开分块实验或刷新即清除。旧版分块页的手动示例仍会编码在分享 URL 中，私有数据应始终通过新研究模块载入。
- “下载结果”保存版本、方法、设置、形状和统计量，省略输入、权重、文件名和层名。“下载快照”还含全部已解析的 FP32 张量、权重和层名，应按原始数据的保密级别管理。再次导入同版快照会根据配置重新计算，忽略已有统计值。旧版或缺失参数会被拒绝。

### 运算模型和复验

单张量页对全部元素计算误差，多于 192 项时图上按连续索引分为 192 个区间，仅绘制区间内最大绝对误差。点按柱体定位该下标，拖动滑块可查看任一元素。

只导入张量时，用固定的稀疏示例网络研究误差放大与衰减，无法代表原模型。第 j 层（从 0 开始）的每个通道计算 `activation(gain × (0.8 x[i] + 0.2 x[(i+1+j%3)%width]))`。有训练权重时，可下载“两层模型示例”并替换数据，或准备以下 JSON。

```json
{
  "input": [[1.25]],
  "layers": [
    {"name":"A","weight":[[1]],"activation":"linear"},
    {"name":"B","weight":[[1.5]],"bias":[0],"activation":"linear"}
  ]
}
```

每个顺序层计算 `activation(W x + b)`。支持 1–12 层、合计不超过 65,536 个参数。权重形状为 [输出, 输入]，偏置可省略，激活函数可选 linear、relu、tanh。权重和偏置保持 FP32，乘加在 binary64 中完成，每层激活值及量化还原值再舍入为 FP32。仅量化激活，未模拟硬件累加器、训练过程或任务质量。仅导入实际权重的顺序线性片段时，该片段的计算才对应所给权重。

选择独立 E2M1、关闭额外缩放。参考输出为 1.875。只扰动 A 时，1.25 变为 1，传入 B 得到 1.5，末层 RMSE 为 0.375。只扰动 B 时，1.875 变为 2，误差为 0.125。全量化时为 0.375。保留 A 为 FP32 后组合重算，误差降为 0.125。逐层敏感性以相同输入、逐个层后注入一次的末层 RMSE 为指标。不同层误差存在交互，不能相加。误差传播还会逐层显示未累积上游扰动的局部误差。

运行 `npx tsx --test tests/precision-study.test.ts` 可复验解析、越界、分块、注入层与快照。
