# 发版流程

本流程面向维护者，说明如何把私有代码仓库中构建好的安装包发布到本公开仓库。**二进制不入 Git**，只通过 GitHub Releases 分发。

## 前置约定

- 版本单一来源：私有仓库 `electron/package.json` 的 `version`。
- 一次发布对应：Git tag `vX.Y.Z`、Release 标题「田间智瞰 vX.Y.Z」、`docs/releases/vX.Y.Z.md`、站点中的版本号，四者必须一致。
- 产物命名固定为 `TianJianZhiKan-vX.Y.Z-win-x64-setup.exe` 与 `TianJianZhiKan-vX.Y.Z-win-x64.zip`（由 electron-builder 配置生成）。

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

先在本仓库准备好 `docs/releases/vX.Y.Z.md`（可直接用 Release 说明作为内容），提交后再创建 Release：

```powershell
gh release create v0.6.5 `
    "D:\TJZK-release\v0.6.5\TianJianZhiKan-v0.6.5-win-x64-setup.exe" `
    "D:\TJZK-release\v0.6.5\TianJianZhiKan-v0.6.5-win-x64.zip" `
    "D:\TJZK-release\v0.6.5\SHA256SUMS.txt" `
    --repo luoqianshi/Field-Insight-Release `
    --target master `
    --title "田间智瞰 v0.6.5" `
    --notes-file .\docs\releases\v0.6.5.md
```

已创建 Release 后补传或替换产物：

```powershell
gh release upload v0.6.5 "D:\TJZK-release\v0.6.5\*.exe" "D:\TJZK-release\v0.6.5\*.zip" "D:\TJZK-release\v0.6.5\SHA256SUMS.txt" `
    --repo luoqianshi/Field-Insight-Release --clobber
```

### 4. 同步文档与站点

1. 确认 `docs/releases/vX.Y.Z.md` 已随本次发布提交，内容与 Release 说明一致。
2. 更新 `docs/releases/README.md` 索引表，把新版本放在最前。
3. 更新 `site/index.html` 中所有版本相关位置：
   - `<title>` 与 meta description（如涉及）；
   - 首屏 eyebrow 与统计区；
   - 下载区的版本号、文件名与发布日期；
   - 版本更新区的两张卡片（新版本进入，旧版本移出）。
4. 安装或使用方式有变化时，同步 `README.md`、`docs/getting-started.md`、`docs/faq.md`。

### 5. 更新记录并提交

1. 在 `CHANGELOG.md` 的 `Unreleased` 中写明本次发布入口与文档变化。
2. 在 `LOG.md` 顶部追加一条记录（时间、改动、原因、验证结果、Release 链接）。
3. 提交并推送本仓库：

```powershell
git add README.md CHANGELOG.md LOG.md site docs
git commit -m "docs: 发布 v0.6.5 版本说明与站点更新"
git push origin master
```

推送后 Pages 工作流会自动重新发布 `site/`。

## 发布后检查

- [ ] Release 页面可下载全部三个文件，大小与本地一致。
- [ ] `SHA256SUMS.txt` 中的哈希与 Release 说明、实际产物一致。
- [ ] `docs/releases/README.md` 索引与 `site/index.html` 版本号一致。
- [ ] 落地页的「下载」按钮指向 `releases/latest`，能解析到新版本。
- [ ] Pages 发布成功，页面无 404 资源。

## 回滚

- 产物有误时，用 `gh release upload --clobber` 替换，并在 Release 说明中注明修订原因。
- 需要撤下版本时，把 Release 标记为 pre-release 或删除，并同步更新站点与索引，避免用户继续下载问题版本。