# Academic Homepage

这是一个基于 Eleventy 的个人学术主页模板，适合部署到 GitHub Pages。

## 维护说明

个人简介和联系方式在本仓库维护。项目、论文和专利条目统一在 [课题组仓库的 data 目录](https://github.com/iidgroup/iidgroup.github.io/tree/main/data) 维护。

- [site.json](./data/site.json) 存放个人简介、联系方式、课题组网址和栏目文案等相对固定的信息。
- [projects.json](./data/projects.json)、[publications.json](./data/publications.json) 和 [patents.json](./data/patents.json) 保存同步后的主页数据。
- [iid-sync.json](./data/iid-sync.json) 保存姓名别名、已有英文译名和本地 PDF 对应关系。

## 推荐修改位置

### 1. 主页内容

编辑 [data/site.json](./data/site.json)：

- 个人简介
- 中英文首页文案
- 联系方式
- 教育经历
- 工作经历
- 研究方向
- 教学经历
- 学术荣誉与服务

### 2. 同步项目、论文和专利

个人主页的 GitHub Actions 每 48 小时读取课题组仓库 `main` 分支，也可通过 Actions 手动运行。它按项目负责人、论文作者和专利发明人的姓名筛选条目，构建成功后提交有变化的 JSON，再部署主页。个人主页的 `main` 分支需要允许工作流提交生成的数据。

本地预览课题组仓库尚未推送的改动时，在本仓库运行：

```bash
npm run sync:iid -- ../iid-githubio/data
npm run build
```

英文首页优先使用课题组 JSON 提供的 `titleEn` 等英文字段，其次使用已保留的译名，缺少译名时显示原文。论文可在课题组条目中添加 `pdf`，填写绝对网址或相对于课题组网站的路径。个人主页现有 PDF 通过论文 ID 关联，著述仍在专利文件的第二个面板维护。

### 3. 页面模板

如果你要调整首页排版、栏目结构或模块显示逻辑，请编辑：

- [src/_includes/partials/home-page.njk](./src/_includes/partials/home-page.njk)
- [src/_includes/layouts/base.njk](./src/_includes/layouts/base.njk)

### 4. 样式

如果你要调整颜色、间距、字体、按钮样式，请编辑 [styles.css](./styles.css)。

## 本地运行

安装依赖：

```bash
npm install
```

启动本地预览：

```bash
npm run dev
```

构建静态站点：

```bash
npm run build
```

## 数据结构

### `data/site.json`

建议保留以下结构：

- `brand`
- `researchGroupUrl`（中英文首页的课题组链接）
- `featuredPublicationCount`（论文列表默认展开的条数）
- `publicationsUrl`
- `defaultLang`
- `locales.zh`
- `locales.en`

其中：

- `locales.zh` 对应中文首页
- `locales.en` 对应英文首页

如果你想新增字段，建议在中英文两份内容里同步补齐，避免两个页面显示不一致。

### `data/publications.json`

每条论文建议包含这些字段：

- `year`
- `title`
- `journal`
- `volume`
- `pages`
- `kind`
- `authors`
- `doi`
- `pdf`

如果 `pdf` 指向站内文件，比如 `papers/` 目录，主页会自动生成 PDF 链接。

## 当前实现方式

Eleventy 通过 `src/_data/` 读取四份 JSON 文件并生成双语首页。旧版 `script.js` 优先访问对应的 API，API 不可用时直接读取 `data/` 下的文件。
