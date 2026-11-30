# 工作日志

## 2026-11-30 12:09 +08:00 · 初始化公开发布仓库

- **改动** 采用 meta-rule 模板落地根目录约定文件（README、AGENTS、CHANGELOG、LOG、`.gitignore`、`.editorconfig`、PRD 模板）；新增纯静态落地页 `site/`（能力、架构、形态对比、下载、指南、版本更新）、使用指南 `docs/`（安装、六个模块、FAQ、排障）、版本说明镜像与 GitHub Pages 部署工作流。安装包不入库，统一走 GitHub Releases。
- **原因** 把安装包发布、产品介绍与使用指南从私有代码仓库分离，形成不暴露源代码的公开入口。
- **验证** `python -m http.server 4173 --directory site` 本地预览，Playwright 在 1440×900 与 390×844 下检查：无横向滚动（scrollWidth 等于 clientWidth）、两张产品图表加载正常（1520×840 / 1520×920）、移动端导航可展开收起、浏览器控制台无错误；全部 Markdown 相对链接解析通过；`git check-ignore` 确认安装包与 `.agent-tmp/` 被忽略；工作流 YAML 可被解析。
- **关联** [PRD 0001](docs/prd/0001-public-release-repo-layout.md)

<!--
在顶部追加重要改动，时间使用带时区的格式。可以复制下列条目，填写后放到注释之外。

## YYYY-MM-DD HH:mm +08:00 · [改动标题]

- **改动** [概述实际完成的工作。]
- **原因** [说明背景或取舍。]
- **验证** [写实际结果和仍需验证的事项。]
- **关联** [有对应 PRD、提交或 PR 时附链接。]
-->