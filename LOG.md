# 工作日志

## 2026-12-02 18:39 +08:00 · 明确 Releases 资产不含源代码

- **改动** `AGENTS.md` 仓库边界新增一条规则：Releases 资产固定为便携版 zip、安装包 setup.exe 与 `SHA256SUMS.txt` 三件，不发布也不开源产品源代码，不上传源码包/模型权重/数据集，不添加暗示源码可自由使用的 LICENSE；同时说明 GitHub 自动生成的 `Source code (zip)` / `Source code (tar.gz)` 只是本仓库标签快照，不构成开源承诺。同条规则落到执行位置 `site/docs/release-process.md` 三处：前置约定新增「一个 Release 的资产只有三件」，发布后检查新增一条 `assets` 计数校验，回滚新增「撤下源代码不是可执行项」及其后果（删标签会让 `releases/latest` 与下载直链失配，仓库根归档仍可取到同一内容）。`CHANGELOG.md` 的 `Unreleased` 变更段记录本次边界收紧。
- **原因** 用户要求把「发布仓库只开放产物与哈希、不开放源代码」写成可执行的约定，并确认已发布的 v0.6.5 Release 里两条 Source code 条目能否撤销。核查结论：这两项不是上传的附件（`gh release view --json assets` 只返回 3 个资产），而是 GitHub 按 Release 标签 ref 自动生成的归档，无 UI/API 可删除；`/archive/refs/tags/v0.6.5.zip` 与 `/archive/refs/heads/master.zip` 均返回 302 到 codeload，说明仓库本身公开，撤掉 Release 上的入口也不会减少任何可获取内容。标签 `v0.6.5` 指向初始提交 `30a9ca4`，其树为 29 个文件（`site/`、`docs/`、README/AGENTS/CHANGELOG/LOG、`.github/`、`.trae/documents/`），全历史 171 个对象中无超过 1 MB 的 blob（最大 183 KB），不含产品源代码、模型权重与二进制产物，因此该归档无泄露风险，无需撤销。
- **验证** `git tag -l`、`git rev-list -n1 v0.6.5`、`git ls-tree -r --name-only v0.6.5`（29 个文件）；`git rev-list --objects --all` 逐对象 `git cat-file -t/-s` 筛 >1 MB blob（无命中，最大 `site/docs/assets/img/guide/16-models.png` 182,794 字节）；`gh release view v0.6.5 -R luoqianshi/Field-Insight-Release --json assets` 两次核对资产恰为 3 件（zip 496,796,009 B / exe 382,882,984 B / SHA256SUMS.txt 206 B）且 `isDraft=false`；`curl.exe -I` 探测标签与分支归档 URL 均 302 到 codeload。文档侧改动只在既有段落内追加列表项，未新增标题，`site/docs/release-process.md` 的标题用字不变，因此无需重新生成中文衬线子集（脚本只取 `site/*.html` 与 `site/docs/**/*.md` 的标题）；该篇也不在 `site/assets/js/guide.js` 的 `STAGES` 章节清单内，指南页不受影响。`git status --short --untracked-files=all` 核对本次仅 `AGENTS.md`、`CHANGELOG.md`、`LOG.md`、`site/docs/release-process.md` 四份文件被改动，其余工作树改动为你此前的指南配图工作，未触碰。**未验证**：删标签后 Source code 归档是否确实 404（属破坏性操作，未实测，结论按「URL 由 ref 派生」推断）；未提交、未推送。
- **关联** [发版流程](site/docs/release-process.md) 前置约定与回滚 · [README 仓库分工](README.md#与私有代码仓库的分工)

## 2026-12-02 18:10 +08:00 · 指南补齐完整功能测试配图

- **改动** `site/docs/assets/img/guide/` 由 17 张增至 28 张（1.8 MB → 8.7 MB），补入此前因含航拍影像而未收的界面截图：架次详情与原图大图浏览（`05`、`06-batch-photo`）、CLAHE 与滑窗裁切的任务详情（`09`、`11`）、数据集样本抽查（`15-dataset-samples`）、单图检测的输入与结果（`19`、`20`）、计数结果 / 原图对照 / 置信度分档 / 运行记录（`23`、`24`、`25`、`26`）。配图按操作步骤就近插入五个模块指南：`01-data-management` +2、`02-data-processing` +2、`03-dataset-management` +1、`04-algo-detection` +2、`05-counting-and-runs` +4，每图前一句说明该屏做什么、图后由 `figcaption` 承接 alt 文案。源目录里的重复帧经 MD5 核对后只保留一份：`21-detect-list` 与 `20-detect-result` 同哈希、`15-dataset-detail` 与已用的 `15-dataset-report` 同哈希，均不重复入库；28 张图当前无字节重复。`AGENTS.md` 仓库边界新增文档配图例外条款，`CHANGELOG.md` 修正张数并记录本次补齐。
- **原因** 用户要求优先保证指南是一份能看到完整产品功能面貌的文档；此前只收纯 UI 截图，导致检测、计数、运行记录等关键结果页无图可看，功能介绍不完整。本地路径与影像入镜的顾虑按用户决定后置。
- **验证** `node .agent-tmp/check-doc-links.js` 复刻 guide.js 的路径解析，16 篇 md 的相对链接与 28 张图片全部命中真实文件；`node .agent-tmp/test-markdown.js` 全量渲染无标签失配（release-process.md 的 3 处残留管道符是代码块内 PowerShell 管道，属测试误报，该篇也不在指南目录内）。`python -m http.server 4173 --directory site` + 浏览器逐章核对：`#counting-runs` 5 图、`#data-management` 4 图、`#data-processing` 7 图、`#dataset-management` 4 图、`#algo-detection` 5 图，滚动进视口后每张 `naturalWidth=1424`、`complete=true`，52 条资源请求无 4xx/5xx，控制台 0 error / 0 warning；390×844 与 405×844 两档下配图最密的两章 `scrollWidth === clientWidth`、越界元素 0，figure 内图片渲染宽不超过容器宽。过程中排除一条误报：自动化脚本连续赋值 `location.hash` 后同步读 DOM，四章都返回同一 figure 数，被怀疑「`hashchange` 不触发重渲染」；改为赋值后延时读取复测，`#faq` 与 `#troubleshooting` 的 `document.title`、`#doc-title`、`#doc-stage`、h2 序列与翻页器均按预期切换，确认是异步派发导致的读取时机问题，`guide.js` 无需改动（用 figure 数当完成信号对无配图章节本身也无效）。**未验证**：真机 iOS Safari / 旧版 Edge 下 8.7 MB 配图的加载观感；13 章全量窄屏逐章点击。
- **关联** [新增站内使用指南页面](#2026-11-30-1505-0800-新增站内使用指南页面) · [使用指南与版本说明迁到 site/docs](#2026-11-30-1443-0800-使用指南与版本说明迁到-sitedocs)

## 2026-11-30 15:05 +08:00 · 新增站内使用指南页面

- **改动** 新增 `site/guide.html`：顶部导航「指南」进入，左侧 `sticky` 目录按「01 入门 / 02 模块操作 / 03 遇到问题 / 04 版本与发布」四个阶段列出 13 章，右侧渲染对应 Markdown 正文，带章节标题区、GitHub 原文入口、上一章/下一章翻页与窄屏目录开合。配套新增 `site/assets/js/markdown.js`（零依赖渲染器：ATX 标题、段落、有序/无序嵌套列表、GFM 管道表格、围栏代码、引用、分隔线，行内代码/粗斜体/删除线/链接/图片；所有文本先转义再排版，代码段内部不再替换，`<title>`、`a && b` 原样显示；独占一行的图片转成带 `figcaption` 的 `figure`）与 `site/assets/js/guide.js`（`STAGES` 章节清单、同源 `fetch` 文档、把文档内相对链接改写为站内章节跳转或 GitHub 原文、图片地址按当前文档目录解析、`#章节/标题` hash 路由、加载与失败态）。`style.css` 新增「指南页面（guide.html）」区块（`.guide-layout`/`.guide-toc`/`.gs-*`/`.doc-*`/`.doc-table`/`.doc-figure`），复用既有设计令牌与 `.code-block`、`.page-hero`、`.rail-title` 等现成样式，并补 1024/860/540 三档响应式。`site/index.html` 与 `site/releases.html` 的顶部「指南」由 `#docs` 锚点改为进入 `guide.html`，首页指南区块 13 个链接、区块尾部「打开使用指南」按钮、首屏「阅读使用指南」与两页页脚「文档」三条链接统一改为站内入口，首页 `#docs` 区块文案改述「站内按阶段逐章阅读 + 仓库原文」。`tools/update-font-subset.ps1` 追加 `Get-MdHeadingText`，把 `site/docs/` 里 Markdown 的标题用字（围栏代码块除外）并入子集范围，重新生成 `NotoSerifSC_700_page-subset.woff2`（556 码点，101.5 KB，覆盖率 556/556）。同步 `README.md`、`AGENTS.md`、`CHANGELOG.md`、`site/docs/release-process.md` 步骤 4 与 `site/docs/prd/0001`。
- **原因** 指南此前只能跳去 GitHub 读 Markdown，与站点视觉割裂，也没有按使用阶段组织的阅读路径；`site/docs/` 已在 Pages 发布根内，因此可以让站点直接读取同一份 Markdown，既保持「一份文档源」，又不引入构建链、外部 CDN 或运行时外部域名依赖。
- **验证** 先离线跑两项检查：`node .agent-tmp/test-markdown.js` 对 16 篇 md 全量渲染，标签配对与残留管道符检查通过（唯一告警是 release-process.md 代码块里的 PowerShell 管道符，属测试误报）；`node .agent-tmp/check-doc-links.js` 复刻 guide.js 的路径解析，确认 16 篇 md 的相对链接与图片全部命中真实文件或 TOC 章节。再用 `python -m http.server 4173 --directory site` + Playwright 实测：桌面 1440×900 下 4 阶段 13 章齐备、当前章高亮带 `aria-current`、正文含表格与产品截图（`naturalWidth` 1424 非破图）、控制台 0 error；移动端 390×844 下目录默认收起、按钮可开合、点章节后自动收起并切换正文；`index.html` 顶部「指南」、区块内「算法广场」「排障手册」、`releases.html` 顶部「指南」均正确落到 `guide.html` 对应章节，md 请求全 200。**过程中修掉一处真实缺陷**：`#release-v0-6-5` 与 `#release-v0-6-0` 在 390px 下 `scrollWidth` 410 > `clientWidth` 375，根因是正文列表里的 `data/output/datasets/results/models/config/logs` 这类无断行机会的长拉丁串撑破 `li`，已给 `.doc-body` 加 `overflow-wrap: anywhere`，复验两章 `scrollWidth === clientWidth`、270/251 个元素右边缘均不越界，1440px 无回归。另把移动端目录 `max-height` 由 46vh 放宽到 60vh，避免后段章节落在折叠线以下。未验证项：真机 iOS Safari / 旧版 Edge 的 `sticky` 侧栏与目录抽屉观感；`markdown.js` 未覆盖的语法（HTML 块、Setext 标题、任务列表、脚注）在遇到时会按普通段落渲染。
- **关联** [使用指南与版本说明迁到 site/docs](#2026-11-30-1443-0800-使用指南与版本说明迁到-sitedocs) · [新增版本发布单页面](#2026-11-30-1432-0800-新增版本发布单页面) · [PRD 0001](site/docs/prd/0001-public-release-repo-layout.md)

## 2026-11-30 14:43 +08:00 · 使用指南与版本说明迁到 site/docs

- **改动** 文档源从仓库根 `docs/` 整体迁到 `site/docs/`（16 篇 Markdown：总索引、安装、六篇模块指南、FAQ、排障、发版流程、两篇版本说明与索引、PRD 模板与 0001），并新增 17 张界面截图 `site/docs/assets/img/guide/`（1.8 MB）供指南正文引用。迁移后的内部链接已按新层级改好：`site/docs/README.md` 用 `../../README.md`、`../../CHANGELOG.md` 回到仓库根，`site/docs/releases/README.md` 用 `../../../CHANGELOG.md`，两篇版本说明的绝对链接改指 `blob/master/site/docs/releases/README.md`。本次补齐外围引用：`README.md`（仓库分工表、导航表、使用指南表、在线站点一节新增发布单入口、发版五步、仓库结构树、13 处链接）、`AGENTS.md`（内容分类由三类并为两类、PRD 路径、链接检查命令、文档更新与发版流程条目）、`CHANGELOG.md`（头部指针与 `Unreleased` 条目路径，新增迁移记录）、`site/index.html` 与 `site/releases.html` 中 23 处（16 + 7）`blob/master/docs/...` 改为 `blob/master/site/docs/...`，以及本文件各条目的链接目标（历史条目的正文表述保持当时原状，只把链接指向迁移后的位置）。
- **原因** Pages 只发布 `site/`，文档放在仓库根就无法被站点读取；迁到 `site/docs/` 后同一份 Markdown 既是仓库文档源，也是站点可读取的静态资源，为后续 `site/guide.html` 就地渲染指南留出位置，同时仍不引入构建链与外部依赖。
- **验证** 逐条核对相对链接：`site/docs/` 内 33 处 Markdown 链接与图片引用全部指向存在的目标，仓库根四份文档（README、AGENTS、CHANGELOG、LOG）不再残留 `docs/` 旧路径（`git grep` 复核）；`python -m http.server --directory site` 下 `site/docs/getting-started.md` 与 `site/docs/user-guide/*.md` 引用的截图按相对路径可取到。**待办**：`site/docs/prd/0001` 与 `site/docs/release-process.md` 已写明 `site/guide.html`（左侧章节目录 + 零依赖 Markdown 渲染器），该页面在另行开发中，本次提交不含 `site/guide.html`、`site/assets/js/markdown.js`、`site/assets/js/guide.js`，PRD 验收项保持未勾选。
- **关联** [新增版本发布单页面](#2026-11-30-1432-0800-新增版本发布单页面) · [PRD 0001](site/docs/prd/0001-public-release-repo-layout.md) · [发版流程](site/docs/release-process.md)

## 2026-11-30 14:32 +08:00 · 新增版本发布单页面

- **改动** 新增 `site/releases.html`：左侧 `sticky` 的发布时间线（按阶段分组：`01 收敛期 · 0.6.x` 收录 v0.6.5 与 v0.6.0，`02 规划中` 收录下一阶段范围），右侧为每个版本的发版细节——主题摘要、主要变更分组、破坏性变更、下载表与 SHA256、校验命令、验证摘要、运行要求与已知限制，内容与 `site/docs/releases/vX.Y.Z.md` 镜像一致；文案取自现有版本说明，未新增事实。`style.css` 增补 `.page-hero`、`.release-layout`、`.release-timeline`、`.release-entry`、`.dl-table`、`.code-block`、`.roadmap-grid` 等区块，全部复用既有设计令牌（绿色系、16px 圆角、双层阴影、衬线标题 + 等宽小标签），并给出 1024/860/540 三档响应式；`main.js` 增加时间线滚动高亮（`aria-current` + `is-active`），放在 reveal 早退之前，`prefers-reduced-motion` 下仍生效；`site/index.html` 顶部导航「版本」改为进入发布单页，首页版本更新区两张卡片与页脚改指向站内发布单；`tools/update-font-subset.ps1` 改为扫描 `site/` 下全部 HTML 提取用字，并重新生成子集（374 → 513 码点，69 KB → 94 KB）。同步 `README.md`、`site/docs/release-process.md` 与 `CHANGELOG.md`。
- **原因** 首页的版本更新区只能放两张摘要卡片，发版细节此前只能跳去 GitHub 读 Markdown；需要一处与站点同风格的专门入口，按阶段回看每个版本的完整发布内容。
- **验证** `python -m http.server --directory site` + Playwright：1440×900 与 390×844 下 `scrollWidth == clientWidth`、无越界元素、控制台 0 条消息、全部资源 200；时间线点击 `#v0-6-5`/`#v0-6-0`/`#roadmap` 均把条目停在视口 92px 处且高亮跟随（滚动到顶、中段、底部亦正确）；移动端汉堡菜单可开合、下载表转为带标签的单列堆叠、命令行折行不横向滚动；中文衬线子集经像素指纹比对 435 个唯一字符 0 个 tofu，`document.fonts.status = loaded`。过程中修掉两处自身缺陷：`.release-entry` 的 `scroll-margin-top` 与全局 `scroll-padding-top` 叠加导致锚点停在 196px、越过判定线；网格项未显式 `min-width: 0` 使长命令行在 390px 下把整页撑到 566px。未验证项：真机 macOS/Safari 与旧版 Edge 的 `sticky` 侧栏观感；发布单内容与 Markdown 镜像的逐字段一致性靠人工核对。
- **关联** [新增字体子集维护脚本](#2026-11-30-1340-0800-新增字体子集维护脚本) · [落地页改用图标体系品牌与衬线字体](#2026-11-30-1315-0800-落地页改用图标体系品牌与衬线字体) · [发版流程](site/docs/release-process.md) 步骤 4

## 2026-11-30 14:18 +08:00 · 移除首屏悬浮的应用图标印章

- **改动** 删除 `site/index.html` 首屏流水线卡片里的 `<img class="pipeline-seal">`，并移除 `site/assets/css/style.css` 中的 `.pipeline-seal` 规则、仅供它使用的 `@keyframes floaty` 动画，以及 860px 断点内对它的尺寸覆写。`assets/img/app-icon-md.svg` 仍被 favicon、页眉页脚品牌标记和下载卡使用，予以保留。
- **原因** 该图标绝对定位压在卡片左下外侧并持续上下浮动，视觉上像一个与页面无关的悬浮控件，且会随窗口高度与相邻文案重叠；用户要求删除。
- **验证** `python -m http.server 4173 --directory site` + 浏览器检查：1440×900 下 `document.querySelector('.pipeline-seal')` 为 null，卡片左下外侧 7 个命中点全部落在容器上、无越界后代元素；390×844 下 `scrollWidth == clientWidth`（375）无横向溢出、导航保持折叠；控制台 0 error，9 条资源请求全部 200。本次只减少渲染文字，不影响中文衬线子集的用字覆盖，无需重新生成字体子集。
- **关联** [落地页改用图标体系品牌与衬线字体](#2026-11-30-1315-0800-落地页改用图标体系品牌与衬线字体)

## 2026-11-30 13:40 +08:00 · 新增字体子集维护脚本

- **改动** 新增 `tools/update-font-subset.ps1`（PowerShell 5.1，纯在线接口，不依赖 Python/fonttools/npm）：从 `site/index.html` 剥离注释、脚本、样式与标签后提取需要子集化的码点，走 Google Fonts 的 `text=` 接口生成 `NotoSerifSC_700_page-subset.woff2`，并用响应里的 `unicode-range` 反查覆盖率、逐字列出缺字码点；下载先落 `.tmp` 并校验 `wOF2` 魔数与体积后才替换原文件。参数：`-Scope All|Headings`（374 码点/69 KB 与 110 码点/22 KB）、`-Weights`、`-Latin`（顺带刷新 Fraunces 与 JetBrains Mono 拉丁子集）、`-CheckOnly`（只校验不写文件，可作发版检查）。同时在 `style.css` 的字体注释里写明改动中文文案后要跑该命令。
- **原因** 中文衬线标题用的是按页面实际用字裁剪的子集，文案一改就会「一部分衬线、一部分黑体」混排；此前只能靠手工拼命令重新生成，容易漏做。
- **验证** 实跑 `-CheckOnly`、默认 `-Scope All`、`-Scope Headings -Latin` 三种路径均成功，覆盖率校验 374/374 通过；`-Latin` 把 `JetBrainsMono_var.woff2` 换成真正的 100–800 可变范围（31 KB → 40 KB），与 `@font-face` 声明一致。重新生成后用 Playwright 复核：三个字面 `loaded`、字体请求全 200、控制台 0 error / 0 warning、全页 442 个唯一字符经像素指纹比对 0 个 tofu，页面 CJK 373 字中 371 字由子集直接提供（未命中的「添」「话」只出现在图表图片的标签文字里，不走显示字体）。未验证项：macOS/旧版 Edge 的回退观感；脚本未在无网络环境下测试失败路径。
- **关联** [落地页字体改版条目](#2026-11-30-1315-0800-落地页改用图标体系品牌与衬线字体) · [style.css 字体注释](site/assets/css/style.css)

## 2026-11-30 13:15 +08:00 · 落地页改用图标体系品牌与衬线字体

- **改动** `site/assets/css/style.css` 重写设计令牌：品牌色由 emerald（`#10b981` 系）换成图标体系同源的绿色系（主色 `#2e7d32`、强调 `#4caf50`、最深 `#1b5e20`、纸底 `#f0f8ef`、前景 `#1b2a1e`），圆角统一 16px（图标容器 22.5%）、阴影改为双层软扩散，标题切换为衬线显示体、正文保持无衬线、小标签统一等宽大写正字距。新增 `site/assets/fonts/`（Fraunces 可变字重 66 KB、JetBrains Mono 可变字重 40 KB、Noto Serif SC 700 页面用字子集 69 KB，共 174 KB，自托管、无外部 CDN）与 `site/assets/img/app-icon-md.svg`；`site/index.html` 的 favicon、页眉页脚品牌标记、下载卡与流水线印章统一改用官方 `app-icon-md.svg`，四个模块卡与五层架构的图标全部替换为 `.lqs/icon_design/icons/` 的 `xi-*` 线性图标（1.7px 圆头描边、`currentColor` 跟随令牌），并修正 H1 孤字换行、图标印章与「本地运行」徽章重叠、`dd` 被 UA 默认 40px 缩进挤压等问题。
- **原因** 让公开落地页与 App 的图标/配色体系同源，避免站点与产品视觉两套语言；用衬线标题提升质感。字体选择自托管而非 CDN，遵守本仓库「站点不引外部依赖」的约定；中文衬线采用按页面实际用字子集化，体积可控且渲染稳定。
- **验证** `python -m http.server 4173 --directory site` + Playwright：1440×900 与 390×844 下 `scrollWidth == clientWidth`、无横向溢出；控制台 0 error / 0 warning；`document.fonts.check` 对 Fraunces、`Fi Serif SC` 700、JetBrains Mono 均为 true，标题用字命中子集；H1 在两个断点均为 2 行且无孤字；四个指标 `dd` 均单行；图标印章与徽章矩形不相交；全部资源请求同源 200。清理后复跑：全部资源请求 200、无失败请求，`document.fonts.status = loaded`，仅保留实际命中的 3 个字面（原先声明的 400 字重子集从未被请求，已连同 `@font-face` 一并删除）。字体来源与授权记录在 `style.css` 顶部注释（均为 SIL OFL 1.1）；未验证项：真机 macOS/旧版 Edge 的衬线回退观感、`prefers-reduced-motion` 下的动效关闭仅静态确认。**注意**：改动 `index.html` 中文文案后需重新生成 `NotoSerifSC_700_page-subset.woff2`，否则新字回退到系统宋体族。
- **关联** [AGENTS.md](AGENTS.md) 站点验收基线 · 图标体系来源 `Field-Insight/.lqs/icon_design/index.html`

## 2026-11-30 12:35 +08:00 · 补充仓库用途与发版指引

- **改动** `README.md` 增加「仓库用途」「公开/私有分工」「我该去哪里」三节，补全在线落地页地址与发版五步概览；`docs/README.md` 增加文档范围说明与维护者入口；`docs/release-process.md` 增加职责分工、发布前检查、草稿发布说明与发布后校验命令。
- **原因** 让首次访问者快速判断本仓库能提供什么、不能提供什么，并让维护者按同一份清单完成发版，避免版本号、版本说明与站点不同步。
- **验证** Markdown 相对链接检查全部通过；本次仅改文档，未变更 `site/`，不触发 Pages 重新部署。
- **关联** [README](README.md) · [发版流程](site/docs/release-process.md)

## 2026-11-30 12:32 +08:00 · 启用 Pages 并发布 v0.6.5

- **改动** 把 GitHub Pages 发布源设为 GitHub Actions 并完成首次部署；在本仓库创建 Release `v0.6.5`，上传 NSIS 安装包、便携版与 `SHA256SUMS.txt`，正文取自 `docs/releases/v0.6.5.md`。
- **原因** 让公开仓库具备可访问的落地页与正式下载入口，与私有代码仓库解耦。
- **验证** 落地页 `https://luoqianshi.github.io/Field-Insight-Release/` 返回 200，CSS 与两张产品图表均返回 200；Release 三个附件下载均返回 200，字节数与本地一致（382,882,984 / 496,796,009 / 206），SHA256 与版本说明一致；`releases/latest` 指向 `v0.6.5`。
- **关联** [Release v0.6.5](https://github.com/luoqianshi/Field-Insight-Release/releases/tag/v0.6.5) · [在线落地页](https://luoqianshi.github.io/Field-Insight-Release/) · [部署工作流](.github/workflows/deploy-pages.yml)

## 2026-11-30 12:09 +08:00 · 初始化公开发布仓库

- **改动** 采用 meta-rule 模板落地根目录约定文件（README、AGENTS、CHANGELOG、LOG、`.gitignore`、`.editorconfig`、PRD 模板）；新增纯静态落地页 `site/`（能力、架构、形态对比、下载、指南、版本更新）、使用指南 `docs/`（安装、六个模块、FAQ、排障）、版本说明镜像与 GitHub Pages 部署工作流。安装包不入库，统一走 GitHub Releases。
- **原因** 把安装包发布、产品介绍与使用指南从私有代码仓库分离，形成不暴露源代码的公开入口。
- **验证** `python -m http.server 4173 --directory site` 本地预览，Playwright 在 1440×900 与 390×844 下检查：无横向滚动（scrollWidth 等于 clientWidth）、两张产品图表加载正常（1520×840 / 1520×920）、移动端导航可展开收起、浏览器控制台无错误；全部 Markdown 相对链接解析通过；`git check-ignore` 确认安装包与 `.agent-tmp/` 被忽略；工作流 YAML 可被解析。
- **关联** [PRD 0001](site/docs/prd/0001-public-release-repo-layout.md)

<!--
在顶部追加重要改动，时间使用带时区的格式。可以复制下列条目，填写后放到注释之外。

## YYYY-MM-DD HH:mm +08:00 · [改动标题]

- **改动** [概述实际完成的工作。]
- **原因** [说明背景或取舍。]
- **验证** [写实际结果和仍需验证的事项。]
- **关联** [有对应 PRD、提交或 PR 时附链接。]
-->