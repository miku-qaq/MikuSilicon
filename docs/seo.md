# 静态阅读与搜索引擎入口

生产构建按 [目录数据](../src/catalog.ts) 生成每个页面的独立入口。当前有 236 个页面，其中 234 个进入站点地图。没有脚本时，可以从首页走到所有公开索引页，使用浏览器的页内查找、原生折叠区和参考资料链接。动态筛选、检索、收藏、实验与计算仍需 JavaScript。

## 阅读内容

- 编译目标索引和 8 个详情页可离线阅读各自的设备关联、指令条件和公开依据。

- 硬件页按变体列出规格、计算与存储、功耗、互联、软件、理论峰值和精度操作。每项峰值保留原始口径与推导，逐项出处可跳至文末的版本、章节和外部链接。没有证据的字段保留未知。
- 架构页连接前后代和具体产品。格式页提供编码、数值性质、缩放、应用和硬件反查。矩阵入口统计的是每种路径覆盖的变体数，同一变体可出现于多种路径。
- 技术词条保留正文、来源与延伸阅读。科研工具给出方法和条件。实测页提供 MLPerf 记录分布与来源、Metal 本地样本的中位耗时和吞吐，保留整机与单次运算边界。

## 生成与地址

[导出脚本](../scripts/export.ts) 在 Vite 构建后执行。[阅读版](../scripts/prerender.tsx) 用 React 的静态 HTML 渲染生成，位于正文的 `<noscript>` 内。[阅读样式](../scripts/reader.css) 仅在禁用脚本时生效，并隐藏应用的载入提示。脚本开启时由原应用接管页面。直接打开开发服务器只能检查动态应用，静态内容要在生产构建上验收。

同一个清洁路径会输出 `/hardware/b200.html` 和 `/hardware/b200/index.html` 两份等价文件，以适应不同静态托管规则。站点根地址由构建时的 `SITE_URL` 提供，允许 HTTP 或 HTTPS，不能带凭据、子目录、查询或片段。正式发布时请填真实根地址。若留空，脚本会省略绝对规范地址、分享图片地址与站点地图，并移除上一次导出留下的地图文件。

[页面元数据](../scripts/static-pages.ts) 根据同一条目生成标题、摘要、[Open Graph](https://ogp.me/) 和 JSON-LD。有域名时，分享图使用站内已有的芯片封装示意图，规范路径省略末尾斜线，首页保留根斜线。硬件、架构、格式和技术词条以 [TechArticle](https://schema.org/TechArticle) 表达，附原始资料引文与更新日期。日期取自词条修订或资料核验时间，硬件发布时间单独展示。非首页另由 [BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) 描述页面层次。结构化描述不保证搜索服务收录或展示富结果。

`robots.txt` 指向按[站点地图规范](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)生成的绝对地址列表。`/search` 和 `/library` 带有 `noindex,follow`，不写入站点地图。构建不读取用户的检索词、最近浏览、收藏、设备选择或本地文件名。正文由 React 转义，元数据按 HTML 属性和脚本数据两种上下文分别转义。目录、证据及来源链接会在导出或检查阶段校验。

## 验收

以下命令中的 `https://example.test` 是本地验收用的示例域名。

```sh
SITE_URL=https://example.test npm run build
npm run preview -- --strictPort
```

在另一终端运行静态检查，第二条可选命令还需本机已安装 Chrome。其他 Chromium 浏览器可通过 Playwright 支持的 `BROWSER_CHANNEL` 指定。

```sh
SITE_URL=https://example.test npm run check:pages
SITE_URL=https://example.test npm run check:pages -- --browser
```

- 默认请求 `http://127.0.0.1:4173`，可用 `BASE_URL` 指定自己的预览服务。只访问目标服务，检查引用链接的地址与编号，不向外部资料站点发起批量请求。
- 校验两种尾斜线形式、唯一标题、HTML 摘要、分享标签、JSON-LD 引文和导航、站点地图与本地路径泄漏。由首页遍历静态内链，确保可索引页面能到达。
- 浏览器模式禁用 JavaScript，以 360 × 870 深色视口逐页检查可见正文和横向溢出，1440 × 870 浅色视口复查 11 类入口。展开 B200 的精度行，跳至对应参考资料后展开原始链接。再启用脚本访问 5 个应用入口，检查重复标题和运行时异常。

v2.4.0 独立生产预览检查 236 个页面、471 个 HTML 响应。此前的导出测试另覆盖有域名、留空和重复导出三个场景。相同输入两次导出的首页内容一致，清空域名后未残留测试域名和站点地图。
