# 变更记录

本文件记录本仓库自身（公开发布入口、落地页、使用指南）的变化，与 App 版本号解耦。
App 每个版本的对外说明见 [`site/docs/releases/`](site/docs/releases/README.md)。

## Unreleased

### 新增

- 公开仓库基础约定：采用 meta-rule 模板落地 `README.md`、`AGENTS.md`、`.gitignore`、`.editorconfig`、`LOG.md`、`CHANGELOG.md` 与 PRD 模板。
- 静态产品落地页 `site/`：产品能力、技术架构、两种运行形态、下载与系统要求、使用指南入口、版本更新。
- 版本发布单页面 `site/releases.html`：左侧为按阶段导航的发布时间线（滚动时高亮当前版本），右侧为每个版本的主题、主要变更、破坏性变更、下载表与 SHA256、验证摘要、运行要求与已知限制，并收录尚未发布的下一阶段范围。顶部导航「版本」与首页版本更新区、页脚均指向该页面。
- 使用指南页面 `site/guide.html`：顶部导航「指南」进入；左侧为按「入门 → 模块操作 → 遇到问题 → 版本与发布」四个阶段导航的 13 章目录，右侧就地渲染 `site/docs/` 的 Markdown 正文，含功能配图、表格、代码块与章节翻页。新增 `site/assets/js/markdown.js`（零依赖 Markdown 渲染器，输出全部转义）与 `site/assets/js/guide.js`（章节清单、同源取文档、链接改写、hash 路由、窄屏目录开合）。首页指南区块、两个站点的页脚「文档」链接与首屏「阅读使用指南」按钮统一改为站内指南页入口。
- `tools/update-font-subset.ps1` 改为扫描 `site/` 下全部 HTML 页面提取用字，新增站点页面无需再改脚本。
- 产品使用指南 `site/docs/`：安装与首次启动、六个模块指南、常见问题、排障、发版流程，并配 28 张界面截图（`site/docs/assets/img/guide/`）。
- 指南补齐完整功能测试配图：`site/docs/assets/img/guide/` 由 17 张增至 28 张（8.7 MB），新增架次详情与原图大图浏览、CLAHE 与滑窗裁切的任务详情、数据集样本抽查、单图检测的输入与结果、计数结果与置信度分档、运行记录统一视图，使五个模块指南都能按操作步骤逐屏展示；同批截图中的重复帧（`20/21-detect-*`、`15-dataset-detail` 与 `15-dataset-report`）只保留一份。
- 版本说明镜像 `site/docs/releases/`：收录 v0.6.0、v0.6.5。
- GitHub Pages 部署工作流 `.github/workflows/deploy-pages.yml`，仅发布 `site/`。

### 变更

- `README.md` 增加仓库用途、公开/私有仓库分工与导航表；在线站点补充落地页与版本发布单两个入口，并补充发版五步概览。
- `site/docs/README.md` 补充文档范围说明与维护者发版入口。
- `site/docs/release-process.md` 增加职责分工、发布前检查、草稿发布说明、站点发布单同步步骤与发布后校验命令。
- 文档源从仓库根 `docs/` 迁到 `site/docs/`：`site/` 是 Pages 发布根，文档因此同时是仓库文档源与站点可读取的静态资源；`README.md`、`AGENTS.md`、`CHANGELOG.md` 与站点内的 `docs/...` 引用同步改为 `site/docs/...`。站内不再另存一份指南文案。
- `tools/update-font-subset.ps1` 追加提取 `site/docs/` 中 Markdown 的标题用字（指南页正文标题同为衬线显示体），中文衬线子集从 374 码点增至 556 码点。
- 发布资产边界收紧：`AGENTS.md` 仓库边界与 `site/docs/release-process.md` 明确一个 Release 只上传便携版 zip、安装包 setup.exe 与 `SHA256SUMS.txt` 三件，不发布也不开源产品源代码；同时说明 GitHub 自动生成的 `Source code (zip)` / `Source code (tar.gz)` 是本仓库标签快照、不含产品源代码、无法单独删除，因此不构成开源承诺，也不作为「下架源代码」的手段。

<!--
把用户可感知的变化写在 Unreleased 下，按需要使用新增、变更、修复或移除等小节。
正式发布时，把实际发布内容移到下方的新版本小节，保留 Unreleased 供下一轮迭代使用。

## v1.2.0 · YYYY-MM-DD

### 新增

- [写明用户可以使用的新功能。]

### 升级说明

- [如有兼容性变化，说明受影响的用法和迁移步骤。]
-->