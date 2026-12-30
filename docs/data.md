# 资料维护与导入

## 规格和状态如何回查

[规格证据表](spec-evidence.csv)按稳定 ID 保留每种配置的原值和原文链接，单元格中多个链接以换行分隔。[时间证据表](time-evidence.csv)还列出产品状态、代际及各个事件的依据。字段名和单位在 [specFields.ts](../src/specFields.ts) 定义。九项规格一旦有值，必须在该配置的 `evidence` 中以相同字段名给出非空来源。产品状态强制提供依据。SQLite 的 `evidence` 表可按 `kind='variant'`、`entity_id` 和 `field` 取相同引用。

同一个型号存在不同配置时，先确认容量、板型和部署环境。若资料没有交代不同数值是否来自同一配置，分开记录出处和条件，保留通用数值为空。更新后执行 `npm run audit:catalog -- --write`，审阅两张表和核对报告的差异，再运行测试。自动检查能发现缺引、失效 ID 和版本差异，资料内容仍需对照原文。

## 数据源和生成物

编辑 `src/data/` 与 `src/precision/` 中的 TypeScript 记录，结构约束见 `src/model.ts`。浏览器的 `src/catalog.ts` 负责拼接目录与检索条目。页面从这些模块读取内容，即使外部资料链接临时不可用，站内正文和计算仍然可用。

在项目根目录使用 Node.js 24 和锁文件对应的依赖。

```sh
npm ci
npm run db -- --check
npm run db
npm run check
npm test
npm run build
```

- `--check` 执行数据关系校验，不写文件。导入不依赖公网。来源检查覆盖标识、URL 语法和元数据，不能替代人工逐条复核原文、适用版本、网页可访问性及证据强度。
- `npm run db` 在独立临时目录内创建 SQLite，使用事务、外键与完整性检查。验证成功后分别替换 `.cache/catalog.sqlite` 与 `.cache/search.json`。校验或建表失败时保留旧文件。两个文件分别原子重命名，如果系统恰在二者之间中止，重新执行即可。
- `search.json` 与浏览器使用相同的 `entries` 数组。网页启动时在本地构建数组，直接从内存按规范化别名、拆词、模糊序列和正文检索。无需额外请求 JSON 或启动 SQL 服务。SQLite 的 `search` 表另提供 FTS5 trigram 查询，长度不到三个字符时改用 `LIKE`。
- 发布新数据时重建前端并更新部署产物。仅重建数据库不会改变已发布网页。SQLite 和 JSON 均是可重建快照，直接改动会在下次导入时丢失。SQLite 内置模块在部分 Node.js 24 版本会显示 `ExperimentalWarning`，不影响执行。

## 新增一个型号或变体

1. 查需要的第一方证据。将 `Source` 写入已有厂商资料模块，记录唯一 `id`、标题、机构、URL、原文版本或日期、核验日 `checked`，以及可用的章节、页码、资料类型和适用范围。重复引用使用同一 ID。相同 URL 的不同版本或不同章节可分条。仅在实际复核后更新核验日。新一批核验日期晚于仓库基准日时，同步修改 `src/catalog.ts` 的 `checked`，保留其他来源的原核验日期。
2. 已有架构复用其 `id`。新架构填写厂商、名称、技术概述、单元、指令、内存、互联、代际变化和证据。上一代存在时提供 `previous`，避免跨厂商或成环。全新厂商模块在 `src/data/vendors.ts` 合并到对应导出数组。
3. 以 `src/data/nvidia.ts` 的 `b200` 或 `src/data/vendors-huawei.ts` 的 `ascend-950pr` 为例，向 `devices` 写入一条具有永久 `id` 的 `Device`。同一厂商的同名产品共用 `name`，不同散热、接口、容量或功耗条件写到不同 `variant` 和 `id`。不要按产品家族复制未知能力。芯片名不确定时省略 `chip`。
4. `date` 表示公布，`released` 表示正式发布，`launch` 表示上市，`supply` 表示实际供货。`modelDocumentedBy` 只确认型号已有资料，`documentedBy` 对应当前条目的具体配置或代际范围。资料时间只表明当时已有记录。采用 `YYYY`、`YYYY-Q1` 至 `YYYY-Q4`、`YYYY-MM` 或 `YYYY-MM-DD`，不补齐未知月日。每个实际时间须有同名证据，如 `evidence.released`。路线图预期单独记作 `expected`。公布年份只读 `date`，正式发布年份只读 `released`。综合排序依次采用公布、正式发布、公开记录与上市及供货中最早的可核实时间，最后才采用仅覆盖型号的记录。独立排序只用选定事件，缺失项升降序均置底。
5. 容量 `memory` 统一 GB，`bandwidth` 和 `duplexGBs` 分别为显存和双向互联 GB/s，`power` 为 W。无可靠数据时省略可选字段。原始规格、单位与适用条件写入对应的 `specs`、`storage`、`network`、`notes` 等事实记录。每个事实可用 `refs` 覆盖条目共同来源，数值字段可用 `evidence.memory` 等指向更精确的证据。
6. `peaks` 仅收同变体的理论峰值。浮点为 TFLOP/s，整数为 TOPS。明确 `matrix`、`sparse`、输入格式、可核实的 `acc`、`output` 和限制。系统总量、单位或稀疏换算应记录 `formula` 和 `note`，包含原始输入、公式及假设。厂商只写 FP8 等精度族时，可在峰值使用 `fp8`、`fp6`、`fp4`，禁止由此推导具体元素的支持结论。
7. 新增或修改 `support` 后补充变更记录。运行上面的检查、导入、测试与构建，打开 `/hardware/<id>`、检索相近名称、切换变体并验证对比与计算工具。无需单独修改列表页面。

## 检查变体是否缺项

[逐项核对表](catalog-audit.md)按稳定的变体 ID 排列。[时间与原始依据 CSV](time-evidence.csv)按同一 ID 列出六项时间和各自的原文链接。执行 `npm run audit:catalog` 或 `npm test` 时会重新计算并对照已提交的文件。变体被删、容量或功耗变化、时间依据改变、精度操作数量下降等都会使检查失败。先回到原始资料确认变动。确认后执行 `npm run audit:catalog -- --write` 并审阅 `git diff -- docs/catalog-audit.md docs/time-evidence.csv`，连同更正和来源一并提交。测试只比较记录与上次审阅版本，无法自动证明来源本身正确。

时间字段必须逐项有据可查。变体名已写明单一容量时，需与 GB 字段一致。有双向带宽时要写清互联类型。更新日期不能早于对应修订。只复制站点构建文件时也要保留 `docs/catalog-audit.md` 和 `docs/time-evidence.csv` 以便运行测试。单项发布与预告的配置不同，按具体变体记录并在词条内解释差异。

## 修正精度结论

先固定具体变体、输入、输出、累加、操作、缩放、布局、指令与软件。对照目标芯片的指令表与版本条件，并保存出处。检查同一条记录是否由共享辅助函数生成，避免一个变体的纠错错误影响其他型号。

- `matrix` 指原生矩阵运算，`native` 指非矩阵，`convert` 指硬件转换，`store` 指存储，`emulate` 指其他精度模拟，`conditional` 需要写清条件。每个不同操作可单独建一条记录。
- `no` 需要有限定范围的否定证据。`unknown` 写明待核实问题和已查资料。资料不充分时也可省略关联，默认未获证实。不得把可存储、可转换或有 API 写成原生矩阵。支持记录必须有自己的 `refs`。
- 例如发现某库支持 E2M1 打包时，只能据实写入 `store`、对应版本和打包条件。已有 `nvfp4` 的矩阵结论需保留为独立的带缩放记录。两个结论的操作或条件应明确区分。
- 更正时在 `changes` 追加含 `id`、`date`、`before`、`after`、`reason` 和 `refs` 的记录，更新受影响词条的 `updated`。同一条件下修正结论应替换旧记录，历史写入变更表。再检查格式反查、矩阵弹层和“同时满足”的硬件筛选。

新增格式时，先区分独立编码与分块方案。见 [数值实验说明](precision.md)。位型、缩放元数据和模拟算法应一起维护，通过枚举和边界测试后再纳入交互选项。论文或厂商仅披露名称时，先记录到相关硬件的待核实说明，避免构造虚假编码。

## 数据库结构与查询

当前 `PRAGMA user_version` 为 4。原有 `variant` 表保留全部档案。通过 `record_scope` 区分资料范围，通过可空的 `generation_id` 关联已确认代际，禁止在卡型资料里继承代际的发布时间或精度。统计当前产品请使用 `hardware_product` 视图，其中 `configuration` 是具体配置，`chip` 是芯片级规格。单卡用量还要确认封装、整机和共享内存口径。分类在 [scope.ts](../src/scope.ts)，更新资料后请复核分类和 [API 字段说明](api.md)。

版本 2 以来的时间列包括 `released` 和 `model_documented_by`，与原有的 `announced`、`documented_by`、`launch`、`supply` 并列，未知时间保留 NULL。升级结构时修改 `scripts/import.ts` 的 schema、导入映射和测试，递增版本并全量重建。没有用户私有数据迁移步骤，收藏与最近记录仅保留在浏览器本地。升级时维持公开 URL 和实体 ID。

- `vendor → product → variant` 组织厂商、产品和变体。`architecture` 自连接上一代，`chip` 连接已核实芯片。芯片缺失的变体仍有独立的架构引用。
- `format`、`scaling` 和 `scheme_element` 分别存储格式、分块方案与候选元素。方案与格式共享 ID。MXFP8 可有两种元素，默认元素通过 `is_default` 指明。
- `support` 联接变体、格式、指令与软件约束。具名软件及条件原文记录在 `software`，版本和限制保留原始文字。`variant_software` 保存变体的软件生态说明。未确认具体指令时，允许指令外键为空。
- `compile_target` 与 `target_variant` 记录编译器目标和有独立来源的硬件关联。`matrix_record` 保存两种硬件视图，原始路径仍以 `support` 为准。
- `operand_pair` 分列左右乘数、分块、指令、累加和输出。两组复合外键分别约束 `operand_scheme` 中的方案与元素。E1M2 + E8M0 属于该接口的分块组合，不在标准 MXFP4 的候选元素里。见[查询示例](native-matrix.md)。
- `peak` 中仅有精度族的行保留 `precision_label`，`format_id` 为空。`variant`、`architecture`、`format` 中保留完整 `document` JSON，便于核对原始说明、术语和细节。`term` 为技术词条。
- `source` 为资料主表。`evidence` 使用 `kind + entity_id + field` 标识证据上下文，`*` 表示条目共同来源。坐标如 `software.0` 对应 JSON 中编号从 0 开始的原始事实。`revision` 存储变更前后内容与理由。更正历史不随当前值回写。
- 对外实体使用显式 ID。厂商、产品、芯片、软件、指令、运算条件和变更等内部关系通过固定的键字段生成确定性 ID，不依赖数组顺序。修正支持状态或解释文字不改变同一操作条件的 ID。修改产品名或条件本身会生成新的内部键，公开变体 ID 不应变动。

可用 SQLite 客户端打开 `.cache/catalog.sqlite` 复核一条结论。

```sql
SELECT v.id, s.level, i.name AS instruction, s.detail,
       r.title, r.version, r.section, r.url
FROM support s
JOIN variant v ON v.id = s.variant_id
LEFT JOIN instruction i ON i.id = s.instruction_id
JOIN evidence e ON e.kind = 'support' AND e.entity_id = s.id
JOIN source r ON r.id = e.source_id
WHERE v.id = 'b200' AND s.format_id = 'nvfp4';

SELECT name, href FROM search WHERE search MATCH '混合精度' LIMIT 8;
```

导入程序能发现无效标识、重复型号与相同口径峰值、错误引用、证据指向空字段、日期与状态冲突、非法数值和显式单位冲突。纯数字误填为另一单位、章节无法支持某个论断或厂商撤回资料仍需人工审核。导入负例和临时建库测试在 `tests/database.test.ts`。


## v2 的补充数据

硬件新增后，构建会自动生成单卡 JSON。见[接口契约与校验](api.md)。用 `npm run audit:sources` 检查相对快照变化，核对原文后再更新证据，步骤见[维护说明](source-monitor.md)。整机测试按上游提交记录单独保存在 benchmarks 目录，不合并进理论峰值表。新增设备匹配需更新 `benchmarks/import.mjs` 的完整型号映射、`src/measurements.ts` 及相应测试，在固定汇总表上重跑导入。变更上游版本时重新核对规则、目录结构及单位。原始出处和实测复现见[实测说明](benchmarks.md)。
