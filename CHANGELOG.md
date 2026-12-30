## MikuSilicon v2.4.0 · 2026-12-30

[原生矩阵乘与左右输入](docs/native-matrix.md) · [海光编译目标](docs/hygon-isa240.md) · [昇腾与 NVIDIA](docs/vendor240.md) · [API](docs/api.md)

- 保留原有 128 个硬件 ID。新增 Z100SM 16 GB、K500SM_AI 64 GB、BW1102 144 GB。现有 131 条记录、2,506 条操作与 563 项来源，海光覆盖 15 个型号、18 种配置。
- 精度矩阵提供原生矩阵乘、全部硬件、全部路径三种范围。按左输入、右输入、块级缩放查询 1,288 条有序组合。31 条属于路线图，单独展示。筛选、临时隐藏、恢复、复制和导出保留当前口径。
- 增加 8 个编译目标和 14 个配置关联，区分向量点积、无缩放乘数、分块缩放、整机旁证与设计指标。型号、配置和代际时间分别保存。
- 补充 Mmad 与 MmadMx 的方向、分组与布局限制。Atlas 150 的 MXFP6 调整为待核实。HGX B300 的单 GPU 规格和整机均分值分列，保留 270 GB、288 GB 的来源。
- 新增 targets、matrix、pairs 三个静态集合。SQLite 结构升级到 4，公开 API 保持 v1。编译目标、矩阵结论和输入方案纳入变更核查。

## MikuSilicon v2.3.3 · 2026-12-29

[混合精度路径](docs/precision-paths-audit.md) · [逐格核验](docs/precision-round2.md) · [规格与峰值抽查](docs/round3.md)

- 保留原有 127 个硬件 ID。新增 Atlas 150（84 GB），将原址的 Atlas 350（112 GB）资料标为历史摘录。共 128 条硬件记录、2,387 条操作记录和 513 条来源。
- 分开标注 SM120/121 的软件随机舍入、RHT、配方限制和矩阵布局。补充 AMD、Intel 的权重反量化与推理路径及国产卡的算子和通信边界。
- BW100 型号公开记录提前至 2025-06-30，未推定发布或出货时间。区分 K100 的板型和跨 NUMA 实测、910C 的单 Die 实测与封装线速。
- 669 条理论峰值均有逐条引用，抽样复算 43 条。数据库导入增加来源和变更检查，识别地区限制页面。

## MikuSilicon v2.3.2 · 2026-12-29

[规格与原文](docs/spec-evidence.csv) · [状态与时间](docs/time-evidence.csv) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.3.1...v2.3.2)

- 保留全部 125 个硬件 ID，增加海光 Z100L 16 GB 和华为 Atlas 950 液冷超节点每颗 96 GB。共 127 条硬件记录、2,324 条操作及 483 条资料。112 条具体配置和芯片参与精度覆盖统计。
- 硬件详情页的核心指标可直接查看原文。九项规格共 684 个已填值及 127 项状态都有字段依据，导入和静态 API 同时检查。
- [海光](docs/hygon-precision.md)分开 16 GB 与 32 GB 的 Z100L，补充 K100-AI 混合精度微调、BW1000 两组显存带宽及其适用条件。深算四号系列发布与三个型号公布分列。
- [NVIDIA](docs/review-nvidia-232.md)修订 T4 显存带宽，补 H800 SXM5 双向带宽和 6 项芯片信息。[AMD 与 Intel](docs/review-amdintel-232.md)修订 MI60 上市时间与算力，复核矩阵和向量路径。[其他厂商](docs/review-cn-232.md)分列芯片、板卡、整机与采购条件。

## MikuSilicon v2.3.1 · 2026-12-29

[深算代际概览](https://mikusilicon.mirena125194847.chatgpt.site/hardware?vendor=%E6%B5%B7%E5%85%89&dcu=generations) · [逐卡依据](https://github.com/miku-qaq/MikuSilicon/blob/v2.3.1/docs/hygon-precision.md) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.3.0...v2.3.1)

- 海光共 12 个型号、14 种配置。按代际列出型号、记录年、显存和编译目标。每行可打开来源，BW10 标注为按系列推定。
- 保留 K100 32 GB，新增 K100 64 GB。两者的 gfx926 与 K100-AI 的 gfx928 分开核对。Z100L 32 GB 的日期追溯至 2023 年的训练脚本。
- 补录 BW100 在 gfx936 设备上的指令和转换路径，以及 BW150 的 64 GB HBM 方案。公开记录日期和正式发布日期单独列示。
- 补录深算四号 S1000、S2000 与 S4000。288 GB、7.2 TB/s 和 MXFP4、NVFP4 仅按 S4000 设计表记录。未将设计峰值作为性能实测。
- 新增 25 份资料和 23 条操作记录。API 增加可选字段 generationBasis，保留原有 121 个条目 ID。

## MikuSilicon v2.3.0 · 2026-12-29

[海光型号矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89) · [深算代际概览](https://mikusilicon.mirena125194847.chatgpt.site/hardware?vendor=%E6%B5%B7%E5%85%89&dcu=generations) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.2.0...v2.3.0)

- 按海光开发者文档列出 9 个型号、10 种配置。深算一至四号和壁仞 BR2xx 作为代际与系列概览，保留原地址。产品检索、对比、估算和精度统计不再把它们当作硬件变体。
- 海光逐型号记录代际、资料时间与精度依据。确认 4 个型号与代际的对应关系，其余 5 个型号保留未确认标记。补充 Z100L 的 32 GB 配置资料，未将资料日期用作正式发布日期。
- 核实向量点积、FP8 转换、MXFP8 和 MXFP4 量化等 28 条操作。海光默认显示有记录的 13 列，仍可自行选列或显示全部 25 列。
- 核对其余 8 家厂商 107 条资料。10 项预告与规划单列，5 条芯片规格可独立筛选。撤回 3 处由燧原系列功耗推及配置的数值。
- API v1 追加 scope、generationId。SQLite 结构版本升至 3，增加 hardware_product 视图。原有 121 个条目 ID 均保留。

## MikuSilicon v2.2.0 · 2026-12-29

[仅看已核实正式发布的条目](https://mikusilicon.mirena125194847.chatgpt.site/matrix?sort=released&dir=asc&releaseYear=known) · [海光四代发布时间](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=generations&sort=released&dir=asc) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.9...v2.2.0)

- 核对 9 家厂商的 121 个条目，修订 82 个条目的时间字段，新增 38 条资料和 92 条修订记录。53 个条目有正式发布时间依据，保留资料给出的年、季度、月或日。
- 矩阵和硬件数据库提供 6 种独立时间排序及综合排序。支持只看已核实、待核实或指定发布年份。明确区分型号与具体配置的记录，未核实的时间双向置底。
- 海光的代际信息与 10 个板卡配置分列。深算三号注明已投入市场的证据日期，撤去缺乏独立依据的供货年份。昇腾 910 区分首次公布与正式发布。H800、H20 和 MI325X 逐配置核对。
- 新增[时间与原始依据 CSV](https://github.com/miku-qaq/MikuSilicon/blob/v2.2.0/docs/time-evidence.csv)。JSON API v1 补充可选字段。SQLite 结构版本升至 2，新增正式发布、型号记录两列。既有变体 ID、硬件数值、理论峰值与精度支持记录不变。

## MikuSilicon v2.1.9 · 2026-12-29

[海光精度矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=cards&cols=fp64,fp32,tf32,fp16,bf16,e4m3fn,e5m2,int8,int4&sort=date&dir=asc) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.8...v2.1.9)

- 修正 WebKit 下拉框偏矮的问题。精度矩阵和硬件目录的搜索、筛选与更多筛选按钮在宽屏上排成六个等宽列。展开后沿用相同列宽。
- 对齐精度按钮、排序和视图切换。平板上为矩阵留出更多列宽，手机上把排序和视图选择分行排列。
- 调整硬件对比、架构图谱、实测数据、训练规划与精度实验页的布局，给长选项和随机种子输入留足空间。硬件数据及精度认定保持不变。

## MikuSilicon v2.1.8 · 2026-12-29

[海光精度矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=cards&cols=fp64,fp32,tf32,fp16,bf16,e4m3fn,e5m2,int8,int4&sort=date&dir=asc) · [板卡与指令依据](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.8/docs/vendors.md#海光-dcu) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.7...v2.1.8)

- 选择海光或深算 DCU，可单看 10 条板卡配置或 4 条代际概览。矩阵、表格、画廊和导出使用同一筛选范围。
- 补录 Z100、Z100L 的 32 GB 配置，区分 K100 论文配置与 K100-AI 的显存、带宽和指令。按更早的公开资料修正 7 个型号或配置的时间依据。
- 按厂商开源代码核对 30 条原生矩阵记录。BW1100 关联 gfx938 的 E4M3FN 与 E5M2 乘加，96 GB 配置按型号映射。gfx936 将缓存转换与原生 FP8 矩阵限制分开列出。未作实卡复测。

## MikuSilicon v2.1.7 · 2026-12-29

[试用矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?q=V100) · [临时隐藏硬件](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.7/docs/precision.md#临时隐藏硬件) · [版本差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.6...v2.1.7)

- 点型号旁的 × 暂时隐藏硬件。可隐藏合并行，或展开后只隐藏某个变体。支持撤销、单项恢复和批量恢复。
- 同一标签页内，矩阵、表格和画廊共享隐藏状态。统计和导出只包含可见变体，筛选、选列、对比和分享链接保持不变。

## MikuSilicon v2.1.6 · 2026-12-29

[昇腾精度矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E5%8D%8E%E4%B8%BA&cols=fp16,bf16,e4m3fn,e5m2,hifloat8,mxfp8,e2m1,e1m2,mxfp4&sort=date&dir=asc&view=matrix) · [分型号依据](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.6/docs/vendors.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.5...v2.1.6)

- 初代 910 补录 32 GB HBM2 与正式发布日。核对 910、310P、Atlas 200I A2 的 Mmad 输入组合，44 个待核实项有了该接口范围内的明确结论。
- 910B1 至 B4 分开列出计算单元和显存带宽。910B2 的 FP16 峰值存在资料差异，详情保留两份依据。910C 分开说明本地与封装带宽。
- 昇腾 950 的 E2M1、E1M2 显示“需缩放”，新增两侧 E8M0 缩放因子记录。排序和筛选标注公布时间，供货及上市依旧分列。

## MikuSilicon v2.1.5 · 2026-12-29

[复核清单](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.5/docs/source-review.md) · [逐项核对表](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.5/docs/catalog-audit.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.4...v2.1.5)

- 逐项复查上版自动请求异常的 60 个地址，新增 8 项来源。资料面板和无脚本页面标出核对方式、范围与日期。
- [Dell B300 270 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/b300-dell) 采用 A04 规格表的修订月份排序，保留手册容量差异。121 个条目都有时间依据，其中 84 个有公布时间。
- 补录 14 条 AMD 向量点积，核对 MI60 与 MI100 的双向互联、昇腾 910B4 理论带宽和深算一号发布记录。燧原整机柜容量与单卡显存分开记录。

## MikuSilicon v2.1.4 · 2026-12-29

[逐项核对表](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.4/docs/catalog-audit.md) · [验收记录](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.4/docs/acceptance.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.3...v2.1.4)

- 复核 9 家厂商的 121 个条目。120 个有可追溯的排序时间，公布日、公开记录、上市和实际供货分别引用。Dell B300 270 GB 仍保留时间待核实。
- 更正 A10、A30 的公布日，核对 H800、V100 各版本的记录。区分 AMD 预告与上市配置，按容量修正 Atlas 200I A2 的典型功耗，补上海光板卡的部署资料。
- 硬件页的资料入口覆盖到字段、操作和修订记录。自动检查要求时间来源可追溯、变体容量与规格一致，逐项核对表可发现记录意外丢失。

## MikuSilicon v2.1.3 · 2026-12-29

[查看 NVIDIA 时间排序](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&cols=tf32,bf16,e4m3fn,e4m3fnuz,e5m2,e5m2fnuz,hifloat8,mxfp8,e2m1,e1m2,mxfp4,nvfp4,hifloat4&sort=date&dir=asc&view=matrix) · [验收记录](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.3/docs/acceptance.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.2...v2.1.3)

- 解决三款 A800 因首发日缺失而排在 B300 后面的问题。两款 80 GB 版按 2022 年 11 月的公开记录排序，40 GB Active 按 2023 年 8 月的记录排序。
- 精度矩阵、列表和画廊统一排序。按发布时间排序时显示所用时间及依据。没有可靠时间的变体在升序和降序中都排在末尾。
- 为 A800、H100 SXM5 94 GB 和两款 H20 补充驱动资料。详情页、JSON、SQLite 和导出将公开记录与首发日分开。

## MikuSilicon v2.1.2 · 2026-12-29

[试用混合精度标签](https://mikusilicon.mirena125194847.chatgpt.site/formats) · [验收记录](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.2/docs/acceptance.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.1...v2.1.2)

- 站内切换页面时正文轻微上移并淡入。切换标签时，下方内容从对应方向滑入，连续点选可直接转向新的目标。
- 顶栏、混合精度、格式详情、科研工具、实测数据和芯片架构示意图的绿色下划线会跟随选择滑动，并适应目标文字宽度。窄屏跨行切换时，绿线在原处收起，再在目标行展开。
- 首页切换精选和最新硬件、量化实验切换子页时只过渡对应内容。搜索和筛选不会触发整页过渡。开启系统“减少动态效果”后直接显示结果。

## MikuSilicon v2.1.1 · 2026-12-29

[试用 NVFP4 目录](https://mikusilicon.mirena125194847.chatgpt.site/formats/nvfp4?tab=definition) · [验收记录](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.1/docs/acceptance.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.1.0...v2.1.1)

- 在格式下拉框切换词条、从缩放因子图解进入“复现实验”时，站内直接切换内容。首次加载较慢时可以继续阅读原页面。同一词条切换标签时保留编码器输入。
- 点击本页目录平滑滚动，高亮跟随当前章节，标题避开固定导航。修复带 `?tab=definition` 的链接点击目录时跳回顶部的问题。开启系统“减少动态效果”后直接定位。
- 浏览器后退和前进会恢复阅读位置，以及硬件列表和精度矩阵的横向、纵向滚动位置。重复点击同一章不增加历史记录。

## MikuSilicon v2.1.0 · 2026-12-28

[查看精度支持矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix) · [核实口径和分厂商变化](https://github.com/miku-qaq/MikuSilicon/blob/v2.1.0/docs/precision.md#核实情况与支持范围) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.6...v2.1.0)

- 核对 121 个硬件变体与 25 种格式。2,000 个待核实组合中，210 个找到具体路径，567 个确认不支持某项操作，剩余 1,223 个仍缺证据。另为 3 个原先仅列无缩放限制的组合补充带缩放的可用路径。
- 矩阵的“核实情况”按筛选结果和所选列统计，可只显示至少一个变体有路径的列。点标签查看指令、条件和来源。矩阵乘限制与软件转换、模拟、存储分开记录。
- 主页、页面标题、图解、筛选、变体展开、弹窗和对比栏加入短动画，遵循系统的减少动态效果设置。分离 React 运行时，数据更新时可复用运行时缓存。

## MikuSilicon v2.0.6 · 2026-12-28

[查看 V100 合并行](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp64,fp32,tf32,fp16,bf16) · [分别查看四款](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp64,fp32,tf32,fp16,bf16&expanded=all) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.5...v2.0.6)

矩阵将完整精度记录和软件条件一致的同型号变体合并显示。默认视图由 121 个变体整理为 107 行。点型号展开具体版本，点精度标签查看共同依据和全部详情链接。显存筛选先于合并，按规格排序时排序值不同的版本分开显示。硬件数据库、对比和导出仍按具体变体处理。

## MikuSilicon v2.0.5 · 2026-12-28

[查看华为变体的 BF16、HiFloat8 和 NVFP4](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E5%8D%8E%E4%B8%BA&cols=bf16,hifloat8,nvfp4) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.4...v2.0.5)

精度支持矩阵新增“显示列”。默认情况下，筛选只改变硬件行，选列只改变展示的精度。先清空，再按单项或整组选中目标格式并应用。硬件变体列始终固定，不支持或待核实的行也会保留。重置筛选保留自选列，需要联动时可启用“跟随筛选”。旧的单格式直达链接仍聚焦对应精度。复制链接会带上所选列，CSV、Excel、LaTeX 中的混合精度项与选列一致。

## MikuSilicon v2.0.4 · 2026-12-28

[查看 NVFP4 图解](https://mikusilicon.mirena125194847.chatgpt.site/formats/nvfp4#encoding) · [复算 MXFP8 示例](https://mikusilicon.mirena125194847.chatgpt.site/formats/mxfp8?tab=encoder&lab_peer=42) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.3...v2.0.4)

格式词条、编码器、量化实验和硬件资料统一使用“缩放因子”。NVFP4 图解区分块级和张量级缩放因子，MXINT8 单列隐式缩放因子。同步更新存储与通信估算、静态阅读版和公开数据中的说明。计算规则、链接参数和导出列名保持不变。

## MikuSilicon v2.0.3 · 2026-12-28

[数值分布](https://mikusilicon.mirena125194847.chatgpt.site/formats?tab=distribution) · [量化实验](https://mikusilicon.mirena125194847.chatgpt.site/formats?tab=scaling) · [查看 MXFP8 示例](https://mikusilicon.mirena125194847.chatgpt.site/formats/mxfp8?tab=encoder&lab_peer=42) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.2...v2.0.3)

混合精度主页增加两个独立实验入口，数值格式词条保留五个标签与已有实验链接。选择基准格式可比较可表示值，分块方案会标明未缩放的元素编码和还原公式。编码器给出同块第二个数、补零数量、最大绝对值、缩放因子与首项还原过程。计算规则和硬件数据保持不变。

## MikuSilicon v2.0.2 · 2026-12-28

[查看 NVFP4 两级缩放图](https://mikusilicon.mirena125194847.chatgpt.site/formats/nvfp4#encoding) · [复算示例](https://github.com/miku-qaq/MikuSilicon/blob/v2.0.2/docs/precision.md) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.1...v2.0.2)

六种分块格式在“编码细节”中标出缩放因子的作用范围和位宽。NVFP4 并列展示两个块，HiFloat4 对齐两层微指数，MXINT8 单列隐式定点因子。可展开查看缩放因子的推导，点“复现实验”带入同一组输入。静态阅读版保留图和推导。量化规则与硬件数据保持不变。

## MikuSilicon v2.0.1 · 2026-12-28

[查看 FP64 位布局](https://mikusilicon.mirena125194847.chatgpt.site/formats/fp64#encoding) · [本次差异](https://github.com/miku-qaq/MikuSilicon/compare/v2.0.0...v2.0.1)

25 个格式词条的“编码细节”增加逐位示意图。每格对应一位，从高位排到低位，图例沿用编码器的颜色。TF32 标出逻辑位宽与存储位宽，HiFloat8 给出实际码字示例，分块格式分别展示每种可选元素。静态阅读版也可查看。此版未改变硬件数据与计算公式。

## MikuSilicon v2.0.0 · 2026-12-28

[在线使用](https://mikusilicon.mirena125194847.chatgpt.site) · [实测数据库](https://mikusilicon.mirena125194847.chatgpt.site/benchmarks) · [JSON API](https://mikusilicon.mirena125194847.chatgpt.site/api/v1/index.json) · [验收与截图](https://github.com/miku-qaq/MikuSilicon/blob/v2.0.0/docs/acceptance.md) · [完整差异](https://github.com/miku-qaq/MikuSilicon/compare/v1.0.0...v2.0.0)

- **资料与可追溯性**　收录 9 家厂商、121 个硬件变体与规划项、44 个架构节点、25 种数值格式。补充 184 条操作级记录和 79 项理论峰值。显示来源访问状态，提供问题模板和每周检查。
- **性能与兼容性**　词条提供无脚本阅读版本、规范地址、结构化元数据和站点地图。实测表、来源状态、数值实验与文件导出按需加载。CI 检查三个浏览器引擎下的关键操作。
- **下载与校验**　web 包用于站点根目录。data 包包含 SQLite、检索快照及 JSON API，source 包包含代码、原始样本、文档和测试。下载三个 ZIP 与 SHA256SUMS 后在同一目录执行 `shasum -a 256 -c SHA256SUMS`。

### 本次迭代的四个里程碑

| 版本 | 主要变化 |
| --- | --- |
| [v1.4.0](https://github.com/miku-qaq/MikuSilicon/releases/tag/v1.4.0) | 240 条独立整理的 MLPerf Inference v5.0 整机记录、5 组 Apple M5 样本、静态数据接口 |
| [v1.3.0](https://github.com/miku-qaq/MikuSilicon/releases/tag/v1.3.0) | TP、PP、CP、EP、ZeRO 与 MoE 估算，分层 Roofline，导入张量和逐层误差实验 |
| [v1.2.0](https://github.com/miku-qaq/MikuSilicon/releases/tag/v1.2.0) | 交互架构图、同架构规格视图与四类新插图 |
| [v1.1.0](https://github.com/miku-qaq/MikuSilicon/releases/tag/v1.1.0) | 同口径比较、场景摘要、CSV、Excel、LaTeX、BibTeX、RIS 与参数重放 |

整机实测、理论峰值和模型估算分别展示。训练预算不保证特定框架一定可以运行。分享实验链接前请核对其中的参数、手动输入和算子环境。
