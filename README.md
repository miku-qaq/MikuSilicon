# MikuSilicon

面向 AI 系统研究的中文硬件百科。按硬件变体记录规格、数值格式、指令与软件条件。数据与计算在本地运行，无需密钥、账号或数据库服务。

[打开 ChatGPT Sites 站点](https://mikusilicon.mirena125194847.chatgpt.site) · [下载发布包](https://github.com/miku-qaq/MikuSilicon/releases) · [查看构建结果](https://github.com/miku-qaq/MikuSilicon/actions/workflows/ci.yml)

**v2.4.0**　[版本变更](CHANGELOG.md) · [数据清单](https://mikusilicon.mirena125194847.chatgpt.site/api/v1/index.json) · [四卡训练规划](https://mikusilicon.mirena125194847.chatgpt.site/tools/planner?device=rtx-a6000) · [实测数据库](https://mikusilicon.mirena125194847.chatgpt.site/benchmarks)

公开站点与 GitHub 仓库分别管理权限。本版含 9 家厂商、131 条硬件记录、44 个架构节点、25 种数值格式、2,506 条按操作记录的能力与状态及 563 条来源记录。硬件页峰值和训练工具计算值属于理论口径。另设独立实测库，保留 240 条 MLPerf Inference v5.0 整机记录与 105 个 Apple M5 矩阵乘法计时样本。

[原生矩阵乘](https://mikusilicon.mirena125194847.chatgpt.site/matrix?mode=native) 可以按左右输入、块级缩放方案和硬件变体查询，点开标签可核对指令、证据与限制。也可切换到「全部硬件」或「全部路径」。[试查海光 E4M3FN × E5M2](https://mikusilicon.mirena125194847.chatgpt.site/matrix?mode=native&vendor=%E6%B5%B7%E5%85%89&lhs=e4m3fn&rhs=e5m2&scaling=none) · [查编译目标](https://mikusilicon.mirena125194847.chatgpt.site/targets) · [判定方法和查询示例](docs/native-matrix.md)

[精度支持矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix) 中，点击变体数量旁的“核实情况”可查看各列的证据。现有产品包括 111 条配置和 5 条芯片记录。全部路径下共 2,900 个组合，1,019 个有路径，935 个仅确认某项操作不受支持，946 个仍待核实。存储、转换和软件模拟不代表原生矩阵加速。详见[逐项统计口径](docs/precision.md#核实情况与支持范围)。

想让结果更精简，可以点型号旁的 × 暂时隐藏一行。合并行展开后可单独隐藏某个变体。点“撤销”或“已隐藏”恢复。矩阵、表格和画廊共享当前标签页的隐藏记录，统计和导出只包含可见变体。详见[临时隐藏硬件](docs/precision.md#临时隐藏硬件)。

[海光型号矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89) · [深算代际概览](https://mikusilicon.mirena125194847.chatgpt.site/hardware?vendor=%E6%B5%B7%E5%85%89&dcu=generations) · [逐型号精度依据](docs/hygon-precision.md) · [其他厂商的记录范围](docs/hardware-scope.md)

海光按 15 个型号、18 种配置展示。其中 14 种配置可追溯到编译目标。Z100L 的 16 GB 与 32 GB、K100 的 32 GB 与 64 GB、BW1100 的 96 GB 与 144 GB 分列。可在代际概览逐行查阅显存、编译目标和型号记录年。BW10、Z100SM、K500SM_AI 和 BW1102 的代际标为推定。4 条深算代际概览和 1 条壁仞系列概览保留在架构与产品资料中。另有 10 项[预告与规划](https://mikusilicon.mirena125194847.chatgpt.site/hardware?scope=plan)可单独查阅。概览和规划均不参与现有产品的精度统计。

[查看昇腾九列原生矩阵乘](https://mikusilicon.mirena125194847.chatgpt.site/matrix?mode=native&vendor=%E5%8D%8E%E4%B8%BA&cols=fp16,bf16,e4m3fn,e5m2,hifloat8,mxfp8,e2m1,e1m2,mxfp4&sort=date&dir=asc&view=matrix)。初代 910 按 Atlas 训练系列核对，Mmad × 只表示该接口不接受此输入。950 的 E2M1、E1M2 标明“仅缩放”，点开可查两侧缩放因子的类型和布局。详见[分型号核查说明](docs/vendors.md#华为昇腾)。

[仅看已核实正式发布的条目](https://mikusilicon.mirena125194847.chatgpt.site/matrix?sort=released&dir=asc&releaseYear=known) · [海光各代时间与证据](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E6%B5%B7%E5%85%89&dcu=generations&sort=released&dir=asc) · [时间与原始依据 CSV](docs/time-evidence.csv)

点开硬件详情页显存、带宽、功耗和互联等指标旁的资料图标，可以直接查看该字段的依据。[规格证据表](docs/spec-evidence.csv)收录 9 项规格的 697 个已填值及其原文链接。[时间证据表](docs/time-evidence.csv)分列产品状态和各项时间。

[逐项核对表](docs/catalog-audit.md)列出记录类型、时间、核心规格和精度覆盖。131 条记录中有 53 条能核实正式发布时间，其中 50 条为现有产品与芯片，3 条为深算代际。18 种海光配置都未查到独立正式发布日期，请分别查看型号和配置记录。

[资料复核清单](docs/source-review.md)并排列出自动请求结果、复核途径与证据范围。[Dell B300 270 GB](https://mikusilicon.mirena125194847.chatgpt.site/hardware/b300-dell) 采用 Dell A04 规格表的修订月份排序，词条保留不同手册对显存容量的两种说法。

[按公布时间查看 NVIDIA](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&cols=tf32,bf16,e4m3fn,e4m3fnuz,e5m2,e5m2fnuz,hifloat8,mxfp8,e2m1,e1m2,mxfp4,nvfp4,hifloat4&sort=announced&dir=asc&view=matrix)。单独选择公布、正式发布、上市、实际供货、型号记录或公开记录时，缺失项始终排在末尾。“综合时间”保留旧链接的排序方式，并在每个型号下写明所用事件。可通过“更多筛选”单独选择正式发布年份、已核实或待核实。

![首页预览](docs/screens/home-light-desktop.png)

## 本地启动

使用 Node.js 24.14 或更新的 24.x 和 npm 11。在项目根目录执行以下命令。

```sh
npm ci
npm run db
npm run dev
```

打开 [本地开发站](http://127.0.0.1:5190)。开发服务仅监听回环地址。端口占用时以终端输出为准。按 Command + K 或 Ctrl + K 打开搜索，按方向键、回车或 Esc 操作。首页精选项由人工挑选，未收集浏览统计。

## 建议试用路径

从[混合精度主页](https://mikusilicon.mirena125194847.chatgpt.site/formats)可直接进入[数值分布](https://mikusilicon.mirena125194847.chatgpt.site/formats?tab=distribution)和[量化实验](https://mikusilicon.mirena125194847.chatgpt.site/formats?tab=scaling)。在具体格式词条里，也可以沿用原来的实验标签。[查看共享缩放因子如何影响编码](docs/precision.md)。

1. 查阅 [FP64 位布局](https://mikusilicon.mirena125194847.chatgpt.site/formats/fp64#encoding)，每一格代表一位。打开 [B200](http://127.0.0.1:5190/hardware/b200)，从架构进入 Blackwell，跳转 [NVFP4 两级缩放图](https://mikusilicon.mirena125194847.chatgpt.site/formats/nvfp4#encoding)。点“复现实验”，查看两个块中同一码字的还原值。实验链接会包含手动数据，分享前确认内容可公开。
2. 选择支持硬件，查看原生矩阵条件并添加两个或更多变体。对比页可改基准、顺序、版本和能效指标，复制 URL 或导出 CSV、Excel、LaTeX，在来源面板导出 BibTeX、RIS。打开共享对比链接会更新本地对比栏。
3. 在 [硬件数据库](http://127.0.0.1:5190/hardware?formats=mxfp8,mxfp4,nvfp4&min=48&level=matrix) 切换任一或同时满足，点击入选依据，核实运算、指令、约束与来源。可切换表格、画廊和矩阵。表头右侧可拖拽或用方向键调整列宽。打开[只看三列的华为矩阵](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=%E5%8D%8E%E4%B8%BA&cols=bf16,hifloat8,nvfp4)，点“显示列”可换成你关心的格式，默认独立于硬件筛选，点“跟随筛选”并应用可开启联动。[V100 的四个版本](https://mikusilicon.mirena125194847.chatgpt.site/matrix?vendor=NVIDIA&q=V100&cols=fp64,fp32,tf32,fp16,bf16)合并显示，点“4 款”展开后可分别查看详情和加入对比。
4. 从硬件详情页底部带入科研工具。所有估算均为理论模型。输入对结果的影响和计算公式在工具下方。未知参数留空时不代表该项为零。
5. 在 [技术百科](http://127.0.0.1:5190/wiki#index) 查芯片代号与指令族，在 [资料与更新](http://127.0.0.1:5190/about) 检索依据。官网不可达时正文、公式和内置资料仍可用。
6. 在 [张量实验](http://127.0.0.1:5190/formats/nvfp4?tab=scaling&study=tensor) 导入 CSV、JSON 或 NPY。导入内容留在浏览器，按需下载实验文件。训练规划器可分别配置 TP、PP、CP、EP、ZeRO 与 MoE，估算每卡显存和单步通信开销。
7. 在 [实测数据库](http://127.0.0.1:5190/benchmarks) 按工作负载、场景、卡数、型号和系统筛选。展开单行跳转原始测试日志，导出当前选择。脚本可直接读取 [本地 JSON API](http://127.0.0.1:5190/api/v1/index.json)。

## 测试与构建

```sh
npm run db -- --check
npm run check
npm test
npm run build
npm run preview
```

打开 [生产预览](http://127.0.0.1:4173)。另一个终端执行以下命令。端到端测试默认启动本机 Chrome，使用独立临时浏览器上下文。

```sh
npm run check:pages
npm run e2e
npm run screens
npx playwright install --only-shell chromium firefox webkit
npm run test:cross
```

也可以使用 Playwright 自带 Chromium，先执行 `npx playwright install chromium`，然后执行 `PW_BUNDLED=1 npm run e2e`。以 `BASE_URL` 覆盖被测站点，以 `QUICK=1` 仅测试核心交互。完整脚本重写 `docs/screens/`，汇总图另由 `npm run screens` 生成。运行测试前请用同一版本的资料重新构建站点。构建包含 JSON 文件生成和完整性校验。发布时用 SITE_URL 指定站点根地址。可选的 `npm run links` 需要 curl 和外网，详见[外链说明](docs/links.md)。

## 架构与资料

| 路径 | 用途 |
| --- | --- |
| `src/model.ts`、`src/data/` | 数据结构、资料、硬件、架构、技术词条与变更记录 |
| `src/precision/` | 具体编码、复合缩放、实验交互、格式词条与规范证据 |
| `src/catalog.ts` | 统一关系查询、内存索引、精度匹配与单位 |
| `src/math.ts`、`src/Toolkit.tsx` | 可单测的估算函数和参数界面 |
| `src/main.tsx`、`src/ui.tsx`、`src/style.css` | 路由、键盘、主题、收藏、证据面板与视觉规范 |
| `src/Directory.tsx`、`Article.tsx`、`Compare.tsx`、`Wiki.tsx`、`Relations.tsx` | 目录、矩阵、对比、正文与跨实体索引 |
| `scripts/import.ts` | 数据校验、关系型 SQLite、FTS5、全文索引重建 |
| `scripts/export.ts`、`scripts/notices.ts` | 生成各页元数据、无脚本正文、站点地图、第三方声明 |
| `tests/` | 数据负例、数值参考用例、浏览器场景与截图 |

项目使用 React、TypeScript 与 Vite 生成静态站点。SQLite 快照位于 `.cache/catalog.sqlite`，检索快照位于 `.cache/search.json`，可随时从源记录重建。浏览器直接加载同源数据，按路由拆分代码，实验组件单独加载。生成文件无需提交，修改数据后重新构建即可发布。Node 24 的内置 SQLite 在部分环境会输出 ExperimentalWarning。

主题、硬件表格列设置、列宽、收藏、最近浏览和对比项保存在浏览器的 `ms:` 前缀存储项中。筛选、排序、矩阵自选列、实验和计算参数通过 URL 表达。网站没有后端同步或分析服务。访问外部资料时浏览器会离开站点。资料核验日期和适用条件见各条记录。

## 进一步阅读

- [实测复现与口径](docs/benchmarks.md)、[JSON API](docs/api.md)、[来源变化复核](docs/source-monitor.md)
- [对比与导出](docs/comparison.md)、[并行训练预算](docs/planner.md)、[分层 Roofline](docs/hierRoof.md)
- [跨浏览器回归](docs/cross.md) 和 [无脚本阅读与索引](docs/seo.md)
- [数据维护、证据纠错与重建索引](docs/data.md)
- [NVIDIA 逐项调查](docs/nvidia.md) 与 [其他厂商逐项调查](docs/vendors.md)
- [编码与实验的参考模型](docs/precision.md) 和 [科研估算模型](docs/models.md)
- [原创示意图、生成方式与提示词](docs/illustrations.md)
- [静态服务器部署与回滚](docs/deploy.md)
- [实测记录、截图和交付边界](docs/acceptance.md)

本站采用原创 M 标志与文字厂商名称。硬件图用于辨别外形类别，仅作概念示意。第三方字体、图标库和运行时代码随构建附带许可证。引用的外部资料仍归相应作者和机构所有。

## 研究数据变更复核

新增或改版来源要填写机构、版本、章节、适用范围、类别和地址。具体规格、时间、精度和每条峰值要有对应的直接证据。已知的网页换版按新来源记录，保留旧版摘录及限制。参见[第三轮核验与维护流程](docs/round3.md)。

1. 修改数据后执行 `npm run audit:claims` 查看来源和设备差异。检查条件、布局、版本和来源，尤其注意从未知或软件路径改为硬件原生的记录。
2. 核对后执行 `npm run audit:claims -- --accept`，审阅并提交 `docs/review-lock.json`。这一步只记录人工接受的基线，无法判断资料真假。新增或修改峰值时检查 `docs/peak-samples.json` 中相应的原表抽样。
3. 执行 `npm run audit:catalog -- --write` 和 `npx --no-install tsx scripts/field-audit.ts --write`，检查表格差异，再执行 `npm run build` 和 `npm test`。来源自动检查与正文复核分别记录。
