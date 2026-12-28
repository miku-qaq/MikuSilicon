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
