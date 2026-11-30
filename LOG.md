# 工作日志

## 2026-11-30 12:35 +08:00 · 补充仓库用途与发版指引

- **改动** `README.md` 增加「仓库用途」「公开/私有分工」「我该去哪里」三节，补全在线落地页地址与发版五步概览；`docs/README.md` 增加文档范围说明与维护者入口；`docs/release-process.md` 增加职责分工、发布前检查、草稿发布说明与发布后校验命令。
- **原因** 让首次访问者快速判断本仓库能提供什么、不能提供什么，并让维护者按同一份清单完成发版，避免版本号、版本说明与站点不同步。
- **验证** Markdown 相对链接检查全部通过；本次仅改文档，未变更 `site/`，不触发 Pages 重新部署。
- **关联** [README](README.md) · [发版流程](docs/release-process.md)

## 2026-11-30 12:32 +08:00 · 启用 Pages 并发布 v0.6.5

- **改动** 把 GitHub Pages 发布源设为 GitHub Actions 并完成首次部署；在本仓库创建 Release `v0.6.5`，上传 NSIS 安装包、便携版与 `SHA256SUMS.txt`，正文取自 `docs/releases/v0.6.5.md`。
- **原因** 让公开仓库具备可访问的落地页与正式下载入口，与私有代码仓库解耦。
- **验证** 落地页 `https://luoqianshi.github.io/Field-Insight-Release/` 返回 200，CSS 与两张产品图表均返回 200；Release 三个附件下载均返回 200，字节数与本地一致（382,882,984 / 496,796,009 / 206），SHA256 与版本说明一致；`releases/latest` 指向 `v0.6.5`。
- **关联** [Release v0.6.5](https://github.com/luoqianshi/Field-Insight-Release/releases/tag/v0.6.5) · [在线落地页](https://luoqianshi.github.io/Field-Insight-Release/) · [部署工作流](.github/workflows/deploy-pages.yml)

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