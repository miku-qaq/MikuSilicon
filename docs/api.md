# 静态 JSON API v1

从站点根目录的 `/api/v1/index.json` 开始。所有响应都是 UTF-8 JSON 文件，支持普通 HTTP GET。无需 API 密钥。筛选和排序在客户端完成，服务端不解析查询参数。离线使用时保留完整的 `dist/api/v1` 目录。

每份响应都提供 `apiVersion`、`dataVersion` 和 `checked`。它们分别表示接口主版本、站点发布版本与目录数据基准日。实际核验日期以单项资料的 `checked` 为准。入口还列出科研工具公式版本 `formulaVersion`、单位、支持级别、设备详情模板和各集合的 URL、条目数与 SHA-256 摘要。摘要覆盖发布的 JSON 文件原始字节，包含末尾换行。每个设备的摘要位于设备列表。

硬件详情的 `evidence.status` 对应产品状态。容量、显存类型、显存带宽、功耗、芯片、CUDA 计算能力、主机总线、加速器互联和双向带宽只要填入就必须附同名证据。可下载[规格证据表](spec-evidence.csv)和[状态及时间证据表](time-evidence.csv)。对照 `sources.json` 中的章节和适用范围使用。空字段不能作为零参与排序或计算。

## 可用文件

| 相对 `/api/v1/` 的路径 | 取值位置    | 说明                                                           |
| ---------------------- | ----------- | -------------------------------------------------------------- |
| `index.json`           | `endpoints` | 集合 URL、数量、摘要与版本                                     |
| `devices.json`         | `items`     | 按变体列出型号、状态、部分基本规格及详情地址 `detail`          |
| `devices/{id}.json`    | 顶层对象    | 单个变体的规格、理论峰值、支持条件、证据和网页路径 `page`      |
| `architectures.json`   | `items`     | 架构、前代关系和代际变化                                       |
| `targets.json` | `items` | 8 个编译目标的设备名、指令依据、型号映射及映射来源 |
| `matrix.json` | `items` | 126 个产品及规划条目的原生矩阵乘、全部硬件和独立旁证 |
| `pairs.json` | `items`、`schemes` | 按变体、A、B、两侧分块方案和指令列出 1,288 条有序输入组合及方案词典 |
| `formats.json`         | `items`     | 数值格式、元素编码、分块与缩放等                               |
| `sources.json`         | `items`     | 资料 ID、标题、机构、原文地址、版本、章节与人工核验日期        |
| `terms.json`           | `items`     | 技术术语、解释和延伸阅读                                       |
| `changes.json`         | `items`     | 各条目更正前后、原因和资料。这里的 id 是被更正的条目，可能重复 |
| `mlperf.json`          | `rows`      | 冻结的 MLPerf 单节点整机推理记录，含上游提交与原始文件摘要     |
| `metal.json`           | `rows`      | 本地 Metal FP32 方阵 GEMM 的尺寸、批次、耗时样本与抽样误差     |

硬件集合和详情的 `scope` 标明资料范围。集合保留 131 个稳定 ID，查询产品时使用 `configuration` 与 `chip`，合计 116 条。其余 15 条不计入产品精度覆盖率。

| scope | 范围 | 条数 |
| --- | --- | ---: |
| `configuration` | 板卡、模组、部署配置等 | 111 |
| `chip` | 芯片或 SoC 级参数 | 5 |
| `plan` | 预告与路线图 | 10 |
| `generation` | 海光深算代际概览 | 4 |
| `series` | 壁仞 BR2xx 系列概览 | 1 |

海光的 18 种配置对应 15 个型号。配置的可选字段 `generationId` 指向代际概览，详情的 `evidence.arch` 给出依据。若 `generationBasis` 为 `inferred`，该关联来自间接证据。BW10、Z100SM、K500SM_AI、BW1102 的代际标为推定，SQLite 可用 `json_extract(document, '$.generationBasis')` 读取判断依据类型。无法确定归属时省略 `generationId`，不能从型号前缀或相同的编译目标推断。原有 `generationOverview: true` 继续保留在 4 条代际概览上。

前端目录在“更多筛选”里提供条目范围，`scope=plan` 可查看预告和规划。旧参数 `dcu=generations` 打开独立的深算代际概览。

硬件集合和详情中的时间字段均可缺省。`date` 表示公布，`released` 表示正式发布，`launch` 表示上市，`supply` 表示实际供货。`modelDocumentedBy` 只确认型号已有资料，`documentedBy` 对应当前条目的具体配置或代际范围。资料时间只表明当时已有记录。采用 `YYYY`、`YYYY-Q1` 至 `YYYY-Q4`、`YYYY-MM` 或 `YYYY-MM-DD`，不补齐未知月日。例如 `ascend-910` 的 `date` 为 `2018-10-10`，`released` 为 `2019-08-23`。在详情中通过 `evidence.date` 和 `evidence.released` 分别查找原文。状态“已部署”和“有公开记录”都无法单独证明正式发布时间。

前端链接中 `sort=date` 仍为综合时间。仅按公布时间使用 `sort=announced`，其他五项按字段名排序。正式发布年份筛选 `releaseYear` 接受四位年份、`known` 或 `unknown`。这些参数只适用于站内列表和矩阵，静态 JSON 返回完整集合。

集合与实测文件都有 `count`。详情中的缺失字段表示资料不足，不能按零值或明确不支持处理。显存以 GB 表示，显存带宽和双向互联带宽以 GB/s 表示，标称功耗以 W 表示。

## 原生矩阵乘与编译目标

详情的可选字段 `compileTarget` 对应 `targets.json` 的 `id`。只用 `mappings[].device` 关联设备。未关联的工程名称仍可检索，不把同系列的编译目标赋予一张未知的卡。

`matrix.json` 中 `native` 和 `hardware` 各保存一组筛选后的操作，`notes` 保存未细分编码的说明。设备详情的 `support` 保留原来的全部路径。三者按同一稳定 ID 关联。仅看原生矩阵乘时取 `native` 下的 `level === "matrix"`，再按需去掉 `proof === "design"` 的设计指标。查看否定结论时需同时读取 `operation`、`software` 和 `detail`。

`pairs.json` 里用 `device` 关联变体，`left`、`right` 关联乘数格式。可选的 `leftScheme` 和 `rightScheme` 分别引用 `schemes` 中的键，二者均省略表示无指令内块级缩放。独立的 `e1m2-e8m0` 表示 CANN 以 E8M0 缩放 E1M2 的 32 元素块。累加或输出未知的值省略。`scope === "plan"` 表示未计入当前产品的文档路径。详见[方法与查询](native-matrix.md)。

## 从型号追溯到原文

在已部署站点的浏览器开发者工具中运行以下示例。它通过清单读取 B200 的通用 FP32 峰值、换算过程和资料链接。

```js
async function read(path) {
  const response = await fetch(path)
  if (!response.ok) throw new Error(path + ' HTTP ' + response.status)
  return response.json()
}
const api = await read('/api/v1/index.json')
const [catalog, sourceList] = await Promise.all([
  read(api.endpoints.devices.url),
  read(api.endpoints.sources.url),
])
const device = await read(catalog.items.find((d) => d.id === 'b200').detail)
const peak = device.peaks.find((p) => p.id === 'fp32.general.dense.na.na')
const sources = new Map(sourceList.items.map((s) => [s.id, s]))
console.log(device.name, peak.value, peak.unit, peak.formula)
console.table(peak.refs.map((id) => sources.get(id)))
```

- 以设备 `id` 标识具体变体，不能只按型号名称连接。设备的 `arch` 关联架构 ID。
- `peaks[].id` 与科研工具使用同一规则。按格式、计算单元、稀疏性、累加和输出生成。峰值修订或数组重排均不影响 ID。跨设备唯一键由变体 ID 和峰值 ID 共同组成。`na` 表示该条件没有列出，不能据此认定两个矩阵峰值可直接相比。
- 峰值和精度支持按各自的 `refs` 查资料。标量字段优先使用 `evidence[字段名]`，未单列时回退到变体的 `refs`。其他事实记录优先使用自己的 `refs`，缺失时使用所属条目的共同来源。
- 设备详情的 `software[].recipe` 可选，包含 `format`、`stage`（Fprop、Dgrad、Wgrad）、`library` 和 `scope=recipe`。同项 `value` 给出缩放及舍入条件，`refs` 连接原文。配方描述不证明该型号端到端运行成功，缺项表示尚未结构化。
- `support` 区分原生矩阵、非矩阵、转换、存储、软件模拟、条件限制等，具体层级含义见入口的 `supportLevels`。同一格式允许多条适用条件。入口 `genericPeakFormats` 列出的 FP4、FP6、FP8 是厂商未细分的峰值族，不能推断具体编码支持。

## 实测数据与复现

MLPerf 使用 `device` 连接设备变体。提交 ID 可跨任务重复，用 `location` 区分原始记录。比较前核对模型、场景、精度、软件栈、机器配置、卡数及结果单位。保留整机原始分数，不能直接写成单卡峰值。`file`、`commit` 和 `sha` 对应 MLCommons 上游表，筛选条件见 [导入脚本](../benchmarks/import.mjs)。

Metal 记录独立于设备目录。每个尺寸保存 `samplesMs`，每个值为该批 GPU 执行时间除以批量。计算速率时可按 `2*n**3/(sampleMs*1e9)` 换算为 TFLOP/s。`maxAbsError16` 是 16 个抽样位置的最大绝对误差。原始程序见 [MetalGemm.swift](../benchmarks/MetalGemm.swift)，可通过 `implementationSha256` 核验程序版本。

## 构建与验收

执行 `npm run build` 生成生产站点。单独重建或检查 JSON 可使用以下命令。

```sh
npx --no-install tsx scripts/api.ts
npx --no-install tsx scripts/check-api.ts
npm test
```

校验器逐份核对文件清单、版本、内容摘要和数量，再检查设备变体、架构、格式、逐字段来源、变更对象与实测关联。若跨站访问受部署端 CORS 限制，可使用同源请求或下载发布包离线读取。在科研记录中保存版本与摘要，避免混合不同发布批次的文件。
