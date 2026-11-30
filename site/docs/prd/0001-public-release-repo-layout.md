# 公开发布仓库布局与发布体系

- **日期** 2026-11-30
- **状态** 已确认
- **关联** 私有代码仓库 `luoqianshi/Field-Insight`（v0.6.5）；本仓库目标地址 `https://github.com/luoqianshi/Field-Insight-Release`

## 目标

Field-Insight（田间智瞰）需要一个面向使用者的公开仓库，让用户不接触源代码也能完成「了解产品 → 下载安装 → 查阅指南 → 追踪版本」。当前所有产物、文档与内部研发记录都混在私有代码仓库中，既无法对外访问，也让公开发布与源码开放两个问题互相牵制。

完成后应达到：

- 安装包有稳定的公开下载地址与校验信息。
- 产品介绍有独立的静态落地页。
- 使用指南以可检索、可引用的 Markdown 沉淀。
- 公开仓库不包含任何源代码，与私有仓库职责清晰分离。

## 范围

本次交付：

- 用 meta-rule 模板初始化仓库基础文件（README、AGENTS、CHANGELOG、LOG、忽略规则、编辑器配置、PRD 模板）。
- 纯静态落地页 `site/`，覆盖能力、架构、形态对比、下载、指南、版本更新。
- 使用指南 `site/docs/`：安装、六个模块、FAQ、排障、发版流程，以及站点内阅读的 `site/guide.html`。
- 版本说明镜像 `site/docs/releases/`（v0.6.0、v0.6.5）。
- GitHub Pages 部署工作流；安装包通过 GitHub Releases 分发。

本次不做：

- 创建远程仓库、推送、启用 Pages 或创建 Release（由仓库所有者后续执行）。
- 源代码开源、安装包代码签名、在线 Demo 部署。
- 自定义域名、多语言站点、站内搜索。

## 验收标准

- [ ] 根目录包含 README、AGENTS、CHANGELOG、LOG、`.gitignore`、`.editorconfig`，无未替换的模板占位符。
- [ ] `site/index.html` 可本地直接打开，包含能力、架构、形态、下载、指南、版本更新、页脚等区块，两张产品图表正常显示。
- [ ] `site/docs/` 内索引、安装指南、六篇模块指南、FAQ、排障、发版流程、两篇版本说明齐备，相对链接互通。
- [ ] `site/guide.html` 左侧按阶段导航章节，右侧渲染 `site/docs/` 的 Markdown；1440px 与 390px 下无横向滚动，控制台无报错。
- [ ] `.gitignore` 能忽略安装包、压缩包与 `.agent-tmp/`。
- [ ] Pages 工作流仅发布 `site/`，YAML 语法有效。
- [ ] 本地完成初始提交，工作树干净；未创建远程仓库、未推送。

## 原型反馈

- 站点形态由「VitePress 一体化」改为「纯静态页面 + Markdown 文档」：发布仓库不应为了文档站引入 Node 构建链。
- 后续修订（2026-11-30）：文档源从仓库根 `docs/` 迁到 `site/docs/`，Pages 只发布 `site/`，因此 `site/docs/` 同时是仓库文档源与站点可读取的静态资源；站点新增 `site/guide.html`，用自带的零依赖 Markdown 渲染器就地阅读指南，不再只依赖 GitHub 渲染。这样既保留 Markdown 的可引用性，又不引入构建链与外部依赖。
- 远程仓库命名维持 `Field-Insight-Release`，与本地目录一致；仓库内容中的绝对地址统一书写，改名时集中替换。
- 不提供在线 Demo：私有仓库的 Pages 地址当前不可公开访问，避免落地页出现无效链接。
- 不添加 LICENSE：本仓库不承载源代码，安装包授权条款待后续单独确定。