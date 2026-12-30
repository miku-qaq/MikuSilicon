# 构建、部署与回滚

## 版本与发布

v2.4.0 的数据镜像共 143 个 JSON。同步前同时检查 `matrix.json`、`pairs.json` 与 `targets.json` 的摘要，按配置 ID 和编译目标关联核对。SQLite 版本为 4。保留 `docs/review-lock.json` 和 `docs/peak-samples.json`，从独立检出的版本重新构建并比较静态文件。

[GitHub 仓库](https://github.com/miku-qaq/MikuSilicon) 的主分支为 `main`。每次合入主分支和提交 PR 都会执行依赖安装、单测、类型检查、生产构建、无脚本阅读、API 校验和三引擎浏览器回归。建议在功能分支修改，检视差异和 CI 结果后再合入。

正式发版时，先同步 `package.json` 与锁文件的版本号。确认目标提交通过 CI 后，为该提交创建形如 `v1.2.3` 的附注标签并单独推送该标签。标签必须与包版本一致。[工作流](../.github/workflows/ci.yml) 会重新验证并在 [GitHub Releases](https://github.com/miku-qaq/MikuSilicon/releases) 提供以下文件。

| 文件 | 内容 |
| --- | --- |
| `MikuSilicon-source.zip` | 由标签对应的 Git 提交导出的源码、测试、文档和资源 |
| `MikuSilicon-web.zip` | 公开站点的静态文件，含正式 canonical 与站点地图。迁移域名时按下文重建 |
| `MikuSilicon-data.zip` | 可重建的 SQLite、JSON 检索快照与 api/v1 接口文件 |
| `SHA256SUMS` | 下载到同一目录后运行 `shasum -a 256 -c SHA256SUMS` 校验 |

[ChatGPT Sites](https://mikusilicon.mirena125194847.chatgpt.site) 独立部署。更新时选择已有站点，保留该站点的托管配置与访问范围，使用目标版本源码，以线上根地址设置 `SITE_URL` 后重新构建并发布 `dist/`。回滚时选取上个已验证标签重新构建和发布。推送 Git 标签不会自动改动线上站点。

## 本地生产验收

Node.js 24.14、npm 11。使用锁文件安装。预览在本机回环地址运行，不在公网开放开发服务器。

```sh
npm ci
npm run db
npm run check
npm test
npm run build
npm run preview -- --strictPort
```

另开终端，执行 `npm run check:pages`、`npm run e2e` 和 `npm run screens`。默认预览地址为 [127.0.0.1:4173](http://127.0.0.1:4173)。也可在各检查命令前设置 `BASE_URL` 为另一个已启动的预览站点。

## 静态站点

构建目标是一个域名的根目录。将 `.env.example` 复制为 `.env.local` 并设置真实的 `SITE_URL`，或在构建命令前设置该变量。仅接受站点根地址，不带子路径。环境变量为空时不会生成带错误域名的 canonical 和 sitemap。以下域名只用于展示命令格式。

```sh
SITE_URL=https://wiki.example.org npm run build
```

只发布 `dist/` 内的内容，保留 `assets/` 的目录结构、第三方许可证及静态图片。请勿将本地工作目录作为网站根。每个条目同时导出 `路径.html` 和 `路径/index.html`，让两类静态主机都能在 JavaScript 加载前返回正确的标题、摘要及 Open Graph 信息。页面交互依赖 JavaScript。站点地图不含用户的个人资料库和动态搜索结果。SQLite 是可再生的本地研究快照，浏览器与服务器都不需要线上 SQL 服务。

可使用支持 clean URLs 的静态托管服务，或在 Nginx 配置对应站点。生产环境由托管平台启用 HTTPS，复制链接功能需要浏览器允许剪贴板写入。以下为 Nginx 路径及缓存示例，按部署目录和现有 TLS 配置修改后再验证。

```nginx
server {
    listen 80;
    server_name wiki.example.org;
    root /srv/mikusilicon/current;
    index index.html;
    charset utf-8;
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    location /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    location / {
        try_files $uri.html $uri/index.html $uri =404;
        add_header Cache-Control "no-cache";
    }
}
```

域名根目录和带尾斜线路径也可用默认 index 解析。查询参数由前端读取，需在代理或 CDN 规则中保留。不要把失效脚本请求重定向至首页。服务端无需厂商 API、访问令牌或付费数据库。

## 发布检查

1. 在独立目录执行完整构建，检查 `dist/robots.txt`、`dist/sitemap.xml`、`dist/THIRD-PARTY-NOTICES.txt`。只同步构建产物。按版本保存旧目录，优先上传新资源后再切换 HTML。
2. 执行 `nginx -t` 后按服务器现有流程切换站点根目录。验证首页、带斜线及无斜线的详情页、`/formats/nvfp4?tab=scaling`、六款对比链接，以及字体和图片的 HTTP 状态。
3. 对部署后的站点执行 `BASE_URL=https://wiki.example.org npm run check:pages`。使用正式的域名。若站点不受自己管理，请在本地预览上执行批量验证。
4. 如果更新不可用，将站点根目录切回上一版，并让 CDN 重新核验 HTML。保留旧哈希资源至现有会话过期，降低用户持有旧页面时按需加载失败的风险。
5. 外部资料失效时只更新对应来源、适用结论和修订记录。按[数据维护指南](data.md)重建并发布，保留原有永久标识。

首版使用 ChatGPT Sites 托管。上述 Nginx 配置仅供自行部署时参考。
