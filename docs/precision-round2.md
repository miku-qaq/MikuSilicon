# 第二轮混合精度核验 · 2026-12-29

比较 audit/precision-paths 上的 dbb3444 与本次候选。保留 127 个条目，其中 112 款具体产品参加矩阵统计。没有实机训练。公开证据记录了产品、操作、框架及版本所能支持的结论。

## 可复核的变化

|指标|dbb3444|候选|
|---|---:|---:|
|11 格式 × 112 款中有结论|912 / 1232（74.03%）|920 / 1232（74.68%）|
|至少一项路径（含转换、软件与条件支持）|527|535|
|仅有操作级排除|385|385|
|线索 / 无记录|4 / 316|4 / 308|
|操作有引用|2336 / 2336|2380 / 2380|
|软件记录有引用|371 / 371|396 / 396|
|峰值记录自身有引用|614 / 669|669 / 669|
|有复核记录的来源 / 全部来源|175 / 497|207 / 509|

68 款产品的导出字段有变化。[逐字段差异](precision-delta-dbb3444.csv)按产品、字段和格式或标签聚合为 258 组，JSON null 代表原记录不存在。实际改动包括 1 个型号公开日期、1 类昇腾布局纠错、61 组操作差异、33 组软件差异。布局纠错包含在操作组中。没有修改单卡容量、带宽、功耗或峰值数值。153 组峰值涉及 55 条独立挂证和 116 条原有 dense/sparse 配对的稠密侧显式写入 sparse=false，两类有重叠。原有设备层的峰值专用引用沿用到行，移动版、Server 与 A800 Active 补具体资料。没有根据倍数另算峰值。

[原始优先队列](precision-priority-dbb3444.json)按缺口加权求和，FP32、BF16、FP16、两种 FP8 各 5，HiFloat 和 NVFP4 各 1，其余 3。[逐格去向](precision-disposition.csv)覆盖原 320 格。6 格补到条件路径，2 格仅对插件明确不适用。另有 2 格 MI300X 从只有原生排除变为另有软件路径，故仅排除格净数不变。312 格无法核实，保留候选来源、访问障碍或范围限制。按同一原表核查的字段共享解释，未逐卡运行。按厂商剩余海光 106、AMD 67、华为 51、燧原 39、寒武纪 16、Intel 13、摩尔线程 12、壁仞 8、NVIDIA 0。NVIDIA 的 304 格仅涉及排除，有结论也可能只涉及特定操作。

[字段分布](field-coverage.csv)按九家厂商与 27 项字段列出缺失设备和引用类别。9 项规格共 1008 格，59 格非 CUDA 厂商的 CUDA 能力不适用，674 有值且有引用，275 未填。六类时间 209 有值且有引用、463 未填。77 款有峰值、35 款没有。时间和规格空白为待核队列，未逐项结案。按来源 kind 将规格指令、代码软件、厂商披露、实验论文和其余资料分组，同格多类可重复计入。通用厂商资料未自动升级为 ISA。复核记录包含摘录，只表示至少一条引用有版本匹配的记录。HTTP 检测合并同址后共 504 个，371 可达、10 受限、79 超时、9 上游异常、35 网络异常。访问结果与字段真伪分别处理。

## 争议项与原表

* BW100 的 modelDocumentedBy 从 2025-12-09 改到 2025-06-30，证据类型为同行招股书。[沐曦申报稿 PDF 第 184 页，印刷 1-1-183](https://static.sse.com.cn/stock/disclosure/announcement/c/202506/002078_20250630_46TM.pdf#page=184)海光信息列列名 BW100 和 K100。64 GB 配置 documentedBy 仍为 2026-09-13，公布、发布、上市、供货未知。BW1000 仍为 2025-12-09。BW100 的 gfx936 只限社区部署。
* K100 的 gfx926 与 K100-AI 的 gfx928 均保持。[海光 XLA-DAS d4b1411 型号表](https://github.com/HYGON-AI/xla-das/blob/d4b1411108b5ed3376092326eedb7b72a67d4278/xla/stream_executor/rocm/rocm_compute_capability.h#L94-L100)直接列 K100、K100AI。新增 [GPUStack 枚举](https://github.com/gpustack/gpustack/issues/4380)及[云轴部署](https://www.zstack.io/brand-news/news/product-news/7130.html)作 AI 版旁证。[LC 复现 §1](https://github.com/Hong-agent/K100LC-RT4/blob/main/REPRODUCE.md#1-环境要求)独列于 K100 软件说明，不合并其容量、频率或 RT4 实现，原生 NVFP4 未知。桌面调研稿只读对照，其 K100 和 BW100 各用一行，站点保留型号、实际配置及编译器证据的区别。
* SM120/121 旧条目已有 RHT 描述，新增 [TE 2.21 #3300](https://docs.nvidia.com/deeplearning/transformer-engine-releases/release-2.21/release_notes.html)独立引用。[2.22 支持表脚注 4](https://docs.nvidia.com/deeplearning/transformer-engine/support_matrix.html)仍只承诺前向或关闭 RHT 和随机舍入的训练。实现存在不能消除配方限制，也不证明原生随机转换。
* [vLLM 0.35.0 AITER](https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/model_executor/layers/fused_moe/experts/aiter_mxfp4_w4a16_moe.py)核实静态 MXFP4 MoE 条件，MI300A 补一格。[MiniMax M3 索引](https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/models/minimax_m3/amd/indexer_nvfp4.py)仅为 gfx950 三款的 NVFP4 键页转换。[Gaudi 0.17.1 验证表](https://docs.vllm.ai/projects/gaudi/en/0.17.1/getting_started/validated_models.html)与[加载器](https://raw.githubusercontent.com/vllm-project/vllm-gaudi/21d8529/vllm_gaudi/models/gptoss_mxfp4.py)支持 Gaudi 3 反量化到 BF16，未分别验证两种板卡。
* [昇腾 CANN 9.1.X 权重量化接口](https://www.hiascend.com/document/detail/en/CANNCommunityEdition/910/API/aolapi/context/ops-nn/aclnnWeightQuantBatchMatmulV2.md)修正 950 的 A16W4 MX 从只列 ND 到含 FRACTAL_NZ，后者不转置，普通 G 分组与 MX 分开。S60 的[插件 0.11.0](https://github.com/EnflameTechnology/vllm-gcu/blob/76250756d39b23a40f7300f073cd9a83338bddd8/ReadMe.md#L179-L198)明确排除 FP8 模型量化，没有分编码的硬件结论。[燧原注册稿第 137 页](https://static.sse.com.cn/stock/disclosure/announcement/c/202606/002175_20260618_55YX.pdf#page=137)补四款 POD 节点间互联、散热和 PUE，不摊到单卡。第 168 页未披露 S60、L600 数值。
* 思元 370 X4/X8 分开核张量计算、端口与带宽。BR100 的 BF16 记录补入三维 MMA，TF32+ 仍是线索。S5000 的 E2M1 权重路径保留软件范围。对应来源与具体字段见差异表和站点。优先续查海光第四代板卡原始表、L600 分编码实现、Gaudi 板型测试及国产卡累加与缩放语义。

## 复现

运行 npm run audit:catalog、npm run build、npm test 和 npx --no-install tsx scripts/field-audit.ts。后者默认对照两张 CSV，--write 可刷新。历史优先队列与差异表保留为本轮快照。浏览器使用 BASE_URL=http://127.0.0.1:4287 QUICK=1 npm run e2e 及 BASE_URL=http://127.0.0.1:4287 npm run check:pages -- --browser。
