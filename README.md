# Academic Homepage

这是一个基于 Eleventy 的个人学术主页模板，适合部署到 GitHub Pages。

## 维护说明

主页内容通过 `data/` 目录中的四份 JSON 文件维护。

- [site.json](./data/site.json) 存放个人简介、联系方式、课题组网址和栏目文案等相对固定的信息。
- [projects.json](./data/projects.json) 存放中英文研究项目。
- [publications.json](./data/publications.json) 存放中英文页面共用的论文列表。
- [patents.json](./data/patents.json) 存放中英文专利与著述。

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

### 2. 论文列表

编辑 [data/publications.json](./data/publications.json)：

- 新增论文
- 删除论文
- 修改论文标题、作者、期刊、年份、DOI、PDF 链接

### 3. 项目、专利与著述

项目和专利各有 `zh` 与 `en` 两个栏目。更新研究项目时，编辑 `projects.json` 中对应语言的 `items`。更新专利与著述时，编辑 `patents.json` 中对应语言的 `panels`。

### 4. 页面模板

如果你要调整首页排版、栏目结构或模块显示逻辑，请编辑：

- [src/_includes/partials/home-page.njk](./src/_includes/partials/home-page.njk)
- [src/_includes/layouts/base.njk](./src/_includes/layouts/base.njk)

### 5. 样式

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
