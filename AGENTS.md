# Agent 工作约定

## 项目入口

- 从 [`README.md`](README.md) 了解仓库定位、下载入口与目录结构。
- 本仓库是 Field-Insight（田间智瞰）的**公开发布仓库**，只包含两类内容：
  - `site/` — 纯静态站点，GitHub Pages 发布根，无构建链、无外部依赖：落地页 `index.html`、使用指南 `guide.html`、版本发布单 `releases.html`，以及文档源 `site/docs/`（使用指南、版本说明镜像、PRD 与指南配图）。`guide.html` 用 `site/assets/js/markdown.js` 就地渲染 `site/docs/` 的 Markdown，章节清单维护在 `site/assets/js/guide.js` 的 `STAGES` 里。
  - GitHub Releases — Windows 安装包、便携版与 `SHA256SUMS.txt`。
- 目标远程地址统一为 `https://github.com/luoqianshi/Field-Insight-Release`；仓库改名时必须全局替换 README、`site/index.html` 与本文件中的该地址。

## 仓库边界

- 禁止提交：产品源代码、模型权重、示例影像与数据集、安装包/压缩包等二进制、用户数据、私有仓库的 PRD/bug_report 等内部文档。
- 例外：`site/docs/assets/img/guide/` 下的产品界面截图属于文档配图，可以为讲清功能而包含航拍影像与本机路径；只收能说明操作界面的截图，不单独提交原始影像、标注文件或数据集导出。
- Releases 资产只有三件：便携版 `TianJianZhiKan-vX.Y.Z-win-x64.zip`、安装包 `TianJianZhiKan-vX.Y.Z-win-x64-setup.exe`、校验清单 `SHA256SUMS.txt`。**不发布也不开源产品源代码**，不上传源码包、模型权重或数据集，也不添加暗示源码可自由使用的 LICENSE。GitHub 为每个 Release 自动生成的 `Source code (zip)` / `Source code (tar.gz)` 只是本仓库对应标签的公开内容快照，不含产品源代码、无法单独删除，也不构成开源承诺。
- 安装包只通过 GitHub Releases 分发；本地构建或解压产物放在仓库外的临时目录，必要时使用 `release-artifacts/`（已被忽略）。
- 本仓库不引入 Node/npm 工具链；不要为站点添加打包步骤或外部 CDN 依赖。

## 临时产物与仓库结构

- 讨论、评估和规划默认在对话中交付。任务明确要求保存方案时，沿用 `site/docs/prd/` 或 `.trae/documents/`。
- 临时草稿、日志和中间产物优先写入仓库外的任务临时目录。必须写入工作树时，统一放在根目录的 `.agent-tmp/` 下。
- 调用 Superpowers 等会生成文件的工作流前，确认输出位置符合本约定。工具必须写入约定以外且任务未指定的位置时，先说明路径并取得确认。提交行为沿用本仓库的授权约定。
- 新增顶层目录，或新增和修改 `.codex/`、`.qoder/`、`.trae/` 中的项目配置，应有当前任务的明确依据。其他交付文件沿用现有目录结构。
- 实施前和交付前用 `git status --short --untracked-files=all` 对照工作树，检查新增路径是否属于任务范围。获准提交时，用 `git diff --cached --name-status` 核对待提交路径。

## 实现与验证

- 保留用户已有的未提交改动，复用仓库中适用的实现和约定。
- 改动完成后运行与本次变更相关的检查。交付时说明实际执行的命令、结果和未验证的部分。
- 可直接使用的检查命令：

```powershell
# 本地预览站点（纯静态，无构建）
python -m http.server 4173 --directory site

# 检查 Markdown 相对链接目标是否存在（示例：逐条核对站点文档内的链接）
Select-String -Path site\docs\**\*.md,site\docs\*.md -Pattern '\]\((?!https?://)' -AllMatches

# 确认忽略规则生效
git check-ignore -v release-artifacts\demo.exe .agent-tmp\scratch.txt

# 核对工作树与暂存范围
git status --short --untracked-files=all
git diff --cached --name-status
```

- 站点验收基线：1440px 与 390px 宽度下无横向滚动、导航可折叠、两张产品图表正常显示、所有下载与文档链接有明确目标、浏览器控制台无报错。
- 指南页额外基线：`guide.html` 的 13 个章节均可切换且正文非空，`site/docs/` 内的相对链接与配图不出现 404，新增章节后要确认 `STAGES`、`site/docs/` 文件与左侧导航三者一致。

## 文档更新

- 影响安装、使用或验证方式时，同步更新 `README.md`、`site/docs/getting-started.md` 与 `site/index.html` 中的对应表述。
- 指南 Markdown 的标题与站点文案都属于衬线显示体用字，改动后重新生成中文子集：`powershell -NoProfile -ExecutionPolicy Bypass -File tools\update-font-subset.ps1`。
- App 新版本发布时同步：`site/docs/releases/vX.Y.Z.md`、`site/docs/releases/README.md` 索引、站点首屏版本号与下载文件表、`site/releases.html` 发布单的时间线条目与版本区块、`CHANGELOG.md` 的 `Unreleased`。
- 项目采用 PRD 时，较大需求先定义范围和验收标准。原型验证改变需求时，同步更新相关 PRD。
- 完成重要改动后，在 `LOG.md` 顶部增加一条记录，包含时间、改动、原因和验证结果。

## 提交与发布

- 默认分支 `master`；提交信息使用 Conventional Commits（`feat` / `fix` / `docs` / `chore` 等）。
- 执行提交、推送或发版前，确认当前任务已授权相应操作；不擅自创建远程仓库或推送。
- 发版流程以 [`site/docs/release-process.md`](site/docs/release-process.md) 为准：私有仓库构建与验证 → 计算 SHA256 → 本仓库 Releases 上传产物 → 同步版本说明与站点 → 提交。