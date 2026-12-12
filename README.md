# HHSTU-INF

课程笔记、复习资料与技术文章的静态资源库。[访问站点](https://metalso.github.io/HHSTU-INF/) · [贡献指南](CONTRIBUTING.md)

按 K 搜索文章、章节和附件名。阅读页可切换连续与分章模式。书签、字号、最近十篇文章和上次阅读章节仅保存在当前浏览器中。

## 运行

使用 Node.js 24 和 npm，在仓库根目录执行以下命令。

```sh
npm ci
npm run check
npm run build
npm run preview
```

打开 http://localhost:4321/HHSTU-INF/ 。开发页面时可用 `npm run dev`，完整搜索索引和旧地址跳转在生产构建阶段生成，验证它们请使用 preview。

## 测试和发布

构建后关闭预览服务，运行 `npm test`。Windows 使用本机 Edge，其他平台先执行 `npx playwright install chromium`。测试会临时使用 4321 端口。

GitHub Actions 在拉取请求和 main 分支执行检查、构建与浏览器测试。只有 main 的非拉取请求任务可以部署 Pages。站点域名与子路径见 astro.config.mjs。

## 数据流

- Astro 从 content 递归读取 Markdown，按 src/content.config.ts 校验元数据。src/lib/catalog.ts 关联附件、生成路径并排除草稿。
- scripts/chapters.mjs 解析固定章节 ID。正文在静态 HTML 中完整可读，脚本在浏览器端增强交互。
- scripts/index.mjs 检查静态链接、创建旧地址跳转和 resources.json，向 Pagefind 写入分章记录。中文使用相邻双字和单字检索，再以原文核对命中结果。PDF、PPTX 仅按文件名和分类检索。
- dist 是可重建产物，包含 rss.xml 和 sitemap.xml。构建会清理此目录，请勿手工存放资料。

