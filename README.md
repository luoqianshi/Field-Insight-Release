# 田间智瞰 · Field-Insight

面向使用者的 Field-Insight（田间智瞰）公开发布仓库，承载四件事：**Windows 安装包发布**、**产品介绍落地页**、**产品使用指南**、**与私有代码仓库隔离**。

> 本仓库**不包含源代码**。Field-Insight 源码在独立的私有仓库中维护，暂不开源；本仓库只发布可安装产物、对外文档与站点。

## 仓库用途

本仓库只做四件事：

1. **发布完整版安装包**：Windows 安装包、便携版与 `SHA256SUMS.txt` 只通过 [GitHub Releases](https://github.com/luoqianshi/Field-Insight-Release/releases) 分发，二进制不入 Git。
2. **沉淀并部署产品站点**：[`site/`](site/index.html) 为纯静态页面（落地页、使用指南、版本发布单与 `site/docs/` 文档源），通过 GitHub Pages 发布，不引入构建链与外部依赖。
3. **沉淀产品使用指南**：[`site/docs/`](site/docs/README.md) 保存安装、模块操作、FAQ 与排障文档，随版本持续更新。
4. **隔离公开与私有内容**：公开仓库只保留对外内容，源代码、模型权重、数据集与内部研发记录留在私有仓库，代码暂不开源也能正常发布产品。

### 与私有代码仓库的分工

| 内容 | 本仓库（公开） | `luoqianshi/Field-Insight`（私有） |
|---|---|---|
| 源代码、模型权重、示例数据 | 不包含 | 全部在此维护 |
| 安装包二进制 | Releases 分发，不入 Git | 构建、冻结验证与内部测试 |
| 产品落地页、指南页与发布单 | `site/` | 不维护 |
| 使用指南 | `site/docs/` | 内部 PRD、bug/update 记录 |
| 版本说明 | `site/docs/releases/` 对外镜像 | `VERSIONS.md` 完整版本历史 |
| 问题反馈 | Issues | 内部缺陷跟踪 |

### 我该去哪里

| 我想…… | 入口 |
|---|---|
| 下载并安装 | [下载最新版本](#下载最新版本) |
| 了解产品能力 | [在线落地页](https://luoqianshi.github.io/Field-Insight-Release/) |
| 学习具体操作 | [在线使用指南](https://luoqianshi.github.io/Field-Insight-Release/guide.html) 或 [文档源](site/docs/README.md) |
| 反馈问题 | [Issues](https://github.com/luoqianshi/Field-Insight-Release/issues) |
| 查看源代码 | 暂未开源，见[仓库分工](#与私有代码仓库的分工) |

## 下载最新版本

当前最新版本 **v0.6.5**（2026-11-29）。全部产物与校验文件见 [Releases](https://github.com/luoqianshi/Field-Insight-Release/releases/latest)。

| 文件 | 说明 |
|---|---|
| `TianJianZhiKan-v0.6.5-win-x64-setup.exe` | NSIS 向导式安装包（推荐），约 365 MB |
| `TianJianZhiKan-v0.6.5-win-x64.zip` | 免安装便携版，解压后运行 `win-unpacked\TianJianZhiKan.exe` |
| `SHA256SUMS.txt` | 上述两个文件的 SHA256 校验清单 |

> 安装包未做代码签名，Windows SmartScreen 会提示「未知发布者」，点击「更多信息 → 仍要运行」即可继续。安装步骤见 [安装与首次启动](site/docs/getting-started.md)。

## 产品能力

基于无人机（UAV）图像的大田农作物智能监测平台，覆盖四个模块的完整闭环：

- **数据管理**：架次登记、路径扫描、元数据与原图浏览。
- **数据处理**：CLAHE 增强、滑窗裁切、处理任务与产物查看。
- **数据集管理**：COCO / YOLO / VOC 标注目录扫描载入、分组统计报告、样本抽查。
- **算法广场**：11 个检测模型注册与热切换、单图检测、作物计数与运行记录回看。

## 两种运行形态

| 形态 | 组成 | 适用场景 |
|---|---|---|
| **Windows 桌面端** | Electron 壳 + PyInstaller 冻结后端，动态端口仅监听 `127.0.0.1` | 本机免环境安装使用，推荐普通用户 |
| **Web 全栈** | Flask 单端口托管 API + Vue 构建产物 | 开发调试与服务器部署 |

两种形态共用同一套前端与后端代码；桌面端的可写数据根固定为 `%LOCALAPPDATA%\TianJianZhiKan`，与安装位置解耦，卸载不删除业务数据。

## 使用指南

指南有两个入口：站内的[在线使用指南](https://luoqianshi.github.io/Field-Insight-Release/guide.html)（左侧按阶段导航章节，右侧渲染下面的 Markdown 正文，含功能配图），以及仓库内可直接阅读的 Markdown 源。

| 文档 | 内容 |
|---|---|
| [使用指南总索引](site/docs/README.md) | 按「新用户 → 日常使用 → 遇到问题 → 版本与发布」编排 |
| [安装与首次启动](site/docs/getting-started.md) | 下载渠道、安装向导、便携版、SmartScreen、数据目录 |
| [模块指南](site/docs/user-guide/01-data-management.md) | 数据管理、数据处理、数据集管理、算法广场、计数与运行记录、设置与存储 |
| [常见问题](site/docs/faq.md) | 未签名提示、CPU 推理耗时、数据位置等 |
| [排障手册](site/docs/troubleshooting.md) | 启动失败、模型加载、端口占用、长路径等 |

## 在线站点

站点源码位于 [`site/`](site/index.html)，通过 GitHub Pages 发布：

- 落地页 <https://luoqianshi.github.io/Field-Insight-Release/>
- 使用指南 <https://luoqianshi.github.io/Field-Insight-Release/guide.html>
- 版本发布单 <https://luoqianshi.github.io/Field-Insight-Release/releases.html>

修改 `site/`（含 `site/docs/`）后推送到 `master`，[Pages 工作流](.github/workflows/deploy-pages.yml) 会自动重新部署。指南正文只有 `site/docs/` 这一份 Markdown 源：站内指南页用自带的零依赖渲染器就地读取，GitHub 上也能直接渲染阅读，站点不再另存一份文案。

## 版本记录

- [版本发布单](https://luoqianshi.github.io/Field-Insight-Release/releases.html)：站内页面，左侧按阶段导航的发布时间线，右侧每个版本的发版细节。
- [版本说明索引](site/docs/releases/README.md)：每个版本的变更、下载表与 SHA256。
- [CHANGELOG](CHANGELOG.md)：本仓库自身的站点、文档与发布入口变化。
- App 内部完整版本历史由私有代码仓库维护，不在本仓库公开。

## 发版流程

维护者发布新版本时按以下五步执行，完整命令与检查项见 [发版流程](site/docs/release-process.md)：

1. **构建**：在私有仓库完成冻结验证与安装包构建（后端测试、前端构建、`electron-builder`）。
2. **校验**：计算 `setup.exe` 与 `zip` 的 SHA256，生成 `SHA256SUMS.txt`。
3. **发布**：在本仓库创建 `vX.Y.Z` Release，上传安装包、便携版与校验清单。
4. **同步**：新增 `site/docs/releases/vX.Y.Z.md` 与索引，更新 `site/index.html` 的版本号与下载表、`site/releases.html` 的发布单区块。
5. **记录**：更新 `CHANGELOG.md` 与 `LOG.md`，提交并推送 `master`。

版本一致性要求：`electron/package.json`、Git tag、Release 标题、版本说明文件名与站点版本号必须一致。

## 仓库结构

```text
.
├── README.md              # 本文档：产品门面与下载入口
├── AGENTS.md              # Agent 工作约定
├── CHANGELOG.md           # 本仓库变更记录
├── LOG.md                 # 重要改动工作日志
├── tools/                 # 字体子集维护脚本
├── .github/workflows/     # GitHub Pages 部署
└── site/                  # Pages 发布根
    ├── index.html         # 落地页
    ├── guide.html         # 使用指南：左侧阶段章节导航 + Markdown 渲染
    ├── releases.html      # 版本发布单
    ├── assets/            # 样式、脚本、自托管字体与站点图片
    └── docs/              # 使用指南、版本说明、发版流程与 PRD（含 assets/img/guide 配图）
```

## 维护与验证

本仓库没有构建链，站点为纯静态文件：

```powershell
# 本地预览站点（落地页 / 指南页 / 发布单）
python -m http.server 4173 --directory site
# 浏览器打开 http://localhost:4173/ 、http://localhost:4173/guide.html
```

提交前检查新增路径是否属于任务范围：

```powershell
git status --short --untracked-files=all
```

发版与文档同步流程见 [发版流程](site/docs/release-process.md)。