# 发版流程

本流程面向维护者，说明如何把私有代码仓库中构建好的安装包发布到本公开仓库。**二进制不入 Git**，只通过 GitHub Releases 分发。

## 职责分工

| 环节 | 私有仓库 `Field-Insight` | 本仓库 `Field-Insight-Release` |
|---|---|---|
| 源代码与模型 | 维护与测试 | 不包含 |
| 安装包构建 | 冻结验证、打包、冒烟测试 | 不构建 |
| 产物存放 | 构建目录（临时） | Releases 附件，不入 Git |
| 版本说明 | `VERSIONS.md` 与内部记录 | `site/docs/releases/` 对外镜像 |
| 站点与指南 | 不维护 | `site/`（落地页与 `site/docs/` 指南） |

## 前置约定

- 版本单一来源：私有仓库 `electron/package.json` 的 `version`。
- 一次发布对应：Git tag `vX.Y.Z`、Release 标题「田间智瞰 vX.Y.Z」、`site/docs/releases/vX.Y.Z.md`、站点中的版本号，四者必须一致。
- 产物命名固定为 `TianJianZhiKan-vX.Y.Z-win-x64-setup.exe` 与 `TianJianZhiKan-vX.Y.Z-win-x64.zip`（由 electron-builder 配置生成）。
- **一个 Release 的资产只有三件**：便携版 zip、安装包 setup.exe、校验清单 `SHA256SUMS.txt`。不上传源码包、模型权重或数据集，产品源代码不开源、不通过本仓库发布。GitHub 为每个 Release 自动生成的 `Source code (zip)` / `Source code (tar.gz)` 不属于可管理的上传资产，它只是本仓库对应标签的公开内容快照，不含产品源代码，也无法单独删除。
- 版本说明会同时用于仓库内浏览与 Release 正文。**跨目录引用必须使用绝对 URL**：Release 正文中的相对链接按仓库根解析，`README.md` 这类写法会指向错误位置。
- GitHub Releases 单个附件上限 2 GB；当前安装包约 365 MB、便携版约 474 MB，均在范围内。

## 发布前检查

- [ ] `electron/package.json` 的 `version` 与计划发布号一致。
- [ ] 后端 `pytest`、前端 `vue-tsc && vite build` 通过。
- [ ] 安装包与便携版已生成，打包态冒烟（`--smoke`）通过。
- [ ] `site/docs/releases/vX.Y.Z.md` 已写好，含下载表、SHA256、系统要求与已知限制。
- [ ] 站点中待更新的版本号位置已确认（首屏、下载区、版本更新区、版本发布单）。

## 步骤

### 1. 私有仓库完成冻结验证与构建

在 `Field-Insight` 仓库按既有桌面发布流程执行：

```powershell
# 后端测试
python -m pytest -q

# 前端构建
cd frontend
npm run build

# 桌面安装包与便携版（electron 目录）
cd ../electron
npm run build:installer
```

把 `setup.exe`、便携 `zip` 与后续生成的 `SHA256SUMS.txt` 集中到一个**仓库外**的发布目录，例如 `D:\TJZK-release\v0.6.5\`。

### 2. 计算 SHA256 校验清单

```powershell
$dir = "D:\TJZK-release\v0.6.5"
Get-ChildItem $dir -File |
    Where-Object { $_.Extension -in ".exe", ".zip" } |
    ForEach-Object { (Get-FileHash $_.FullName -Algorithm SHA256).Hash + "  " + $_.Name } |
    Set-Content (Join-Path $dir "SHA256SUMS.txt") -Encoding ascii
```

校验清单使用 `HASH  filename` 格式，与 `sha256sum -c` 兼容。

### 3. 在本仓库创建 Release 并上传产物

先在本仓库准备好 `site/docs/releases/vX.Y.Z.md`（可直接用 Release 说明作为内容），提交后再创建 Release：

```powershell
gh release create v0.6.5 `
    "D:\TJZK-release\v0.6.5\TianJianZhiKan-v0.6.5-win-x64-setup.exe" `
    "D:\TJZK-release\v0.6.5\TianJianZhiKan-v0.6.5-win-x64.zip" `
    "D:\TJZK-release\v0.6.5\SHA256SUMS.txt" `
    --repo luoqianshi/Field-Insight-Release `
    --target master `
    --title "田间智瞰 v0.6.5" `
    --notes-file .\site\docs\releases\v0.6.5.md
```

已创建 Release 后补传或替换产物：

```powershell
gh release upload v0.6.5 "D:\TJZK-release\v0.6.5\*.exe" "D:\TJZK-release\v0.6.5\*.zip" "D:\TJZK-release\v0.6.5\SHA256SUMS.txt" `
    --repo luoqianshi/Field-Insight-Release --clobber
```

上传期间 Release 保持草稿状态，全部附件上传完成后自动公开。大文件上传耗时较长，期间不要重复执行创建命令。若希望先人工复核再公开，在创建命令中加 `--draft`，校验完成后发布：

```powershell
gh release edit v0.6.5 --repo luoqianshi/Field-Insight-Release --draft=false
```

### 4. 同步文档与站点

1. 确认 `site/docs/releases/vX.Y.Z.md` 已随本次发布提交，内容与 Release 说明一致。
2. 更新 `site/docs/releases/README.md` 索引表，把新版本放在最前。
3. 更新 `site/index.html` 中所有版本相关位置：
   - `<title>` 与 meta description（如涉及）；
   - 首屏 eyebrow 与统计区；
   - 下载区的版本号、文件名与发布日期；
   - 版本更新区的两张卡片（新版本进入，旧版本移出）。
4. 更新 `site/releases.html` 版本发布单：
   - 左侧时间线新增该版本条目（阶段归属、版本号、主题、发布日期），最新版本加 `tl-badge`；
   - 右侧按同一顺序新增 `.release-entry` 区块，内容与 `site/docs/releases/vX.Y.Z.md` 一致：主题摘要、主要变更、破坏性变更、下载表与 SHA256、验证摘要、运行要求与已知限制；
   - 范围决策有变化时同步「规划中」阶段与 `#roadmap` 区块。
5. 改动站点中文文案后重新生成中文衬线子集，否则新字回退到系统宋体族：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\update-font-subset.ps1
```

6. 安装或使用方式有变化时，同步 `README.md`、`site/docs/getting-started.md`、`site/docs/faq.md`；
   指南正文改动会触发 Pages 重新发布，检查 `site/guide.html` 中的目录与配图是否仍然可用。

### 5. 更新记录并提交

1. 在 `CHANGELOG.md` 的 `Unreleased` 中写明本次发布入口与文档变化。
2. 在 `LOG.md` 顶部追加一条记录（时间、改动、原因、验证结果、Release 链接）。
3. 提交并推送本仓库：

```powershell
git add README.md CHANGELOG.md LOG.md site
git commit -m "docs: 发布 v0.6.5 版本说明与站点更新"
git push origin master
```

推送后 Pages 工作流会自动重新发布 `site/`。

## 发布后检查

```powershell
# 查看 Release 状态与附件
gh release view v0.6.5 -R luoqianshi/Field-Insight-Release --json tagName,isDraft,assets

# 核对本地产物哈希
Get-FileHash "D:\TJZK-release\v0.6.5\TianJianZhiKan-v0.6.5-win-x64-setup.exe" -Algorithm SHA256
```

- [ ] Release 不是草稿，三个附件状态均为 `uploaded`，字节数与本地一致。
- [ ] `SHA256SUMS.txt` 中的哈希与 Release 说明、实际产物一致。
- [ ] 上一步命令返回的 `assets` 恰好三件（zip / setup.exe / SHA256SUMS.txt），无源码包；页面上多出的 `Source code (zip)` 与 `Source code (tar.gz)` 是自动生成的标签快照，不含产品源代码，属正常。
- [ ] `site/docs/releases/README.md` 索引与 `site/index.html` 版本号一致。
- [ ] 版本发布单 `site/releases.html` 的时间线条目与右侧版本区块一一对应，下载表 SHA256 与 `SHA256SUMS.txt` 一致。
- [ ] 落地页的「下载」按钮指向 `releases/latest`，能解析到新版本。
- [ ] Release 正文中的索引链接可点击，且指向 `site/docs/releases/` 而不是仓库根。
- [ ] Pages 发布成功，页面无 404 资源。

## 回滚

- 产物有误时，用 `gh release upload --clobber` 替换，并在 Release 说明中注明修订原因。
- 需要撤下版本时，把 Release 标记为 pre-release 或删除，并同步更新站点与索引，避免用户继续下载问题版本。
- 「撤下源代码」不是可执行项：Release 页面的两个 Source code 归档由 GitHub 按标签自动生成，不能单独删除；即使删除标签，仓库根 `Code ▸ Download ZIP`、`git clone` 与 `/archive/refs/heads/master.zip` 仍能取到同一内容，而删标签会让 `releases/latest` 与下载直链失配。要控制对外内容，靠的是仓库里不放什么，而不是 Release 上的入口。