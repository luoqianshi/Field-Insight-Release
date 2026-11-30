# 田间智瞰 · Field-Insight

面向使用者的 Field-Insight（田间智瞰）公开发布仓库，承载三件事：**Windows 安装包发布**、**产品介绍落地页**、**产品使用指南**。

> 本仓库**不包含源代码**。Field-Insight 源码在独立的私有仓库中维护，暂不开源；本仓库只发布可安装产物、对外文档与站点。

## 下载最新版本

当前最新版本 **v0.6.5**（2026-11-29）。全部产物与校验文件见 [Releases](https://github.com/luoqianshi/Field-Insight-Release/releases/latest)。

| 文件 | 说明 |
|---|---|
| `TianJianZhiKan-v0.6.5-win-x64-setup.exe` | NSIS 向导式安装包（推荐），约 365 MB |
| `TianJianZhiKan-v0.6.5-win-x64.zip` | 免安装便携版，解压后运行 `win-unpacked\TianJianZhiKan.exe` |
| `SHA256SUMS.txt` | 上述两个文件的 SHA256 校验清单 |

> 安装包未做代码签名，Windows SmartScreen 会提示「未知发布者」，点击「更多信息 → 仍要运行」即可继续。安装步骤见 [安装与首次启动](docs/getting-started.md)。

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

| 文档 | 内容 |
|---|---|
| [使用指南总索引](docs/README.md) | 按「新用户 → 日常使用 → 遇到问题 → 版本与发布」编排 |
| [安装与首次启动](docs/getting-started.md) | 下载渠道、安装向导、便携版、SmartScreen、数据目录 |
| [模块指南](docs/user-guide/01-data-management.md) | 数据管理、数据处理、数据集管理、算法广场、计数与运行记录、设置与存储 |
| [常见问题](docs/faq.md) | 未签名提示、CPU 推理耗时、数据位置等 |
| [排障手册](docs/troubleshooting.md) | 启动失败、模型加载、端口占用、长路径等 |

## 在线落地页

落地页源码位于 [`site/`](site/index.html)，通过 GitHub Pages 发布：

<https://luoqianshi.github.io/Field-Insight-Release/>（仓库公开并启用 Pages 后生效）

## 版本记录

- [版本说明索引](docs/releases/README.md)：每个版本的变更、下载表与 SHA256。
- [CHANGELOG](CHANGELOG.md)：本仓库自身的站点、文档与发布入口变化。
- App 内部完整版本历史由私有代码仓库维护，不在本仓库公开。

## 仓库结构

```text
.
├── README.md              # 本文档：产品门面与下载入口
├── AGENTS.md              # Agent 工作约定
├── CHANGELOG.md           # 本仓库变更记录
├── LOG.md                 # 重要改动工作日志
├── .github/workflows/     # GitHub Pages 部署
├── site/                  # 静态落地页（Pages 发布根）
└── docs/                  # 使用指南、版本说明、PRD
```

## 维护与验证

本仓库没有构建链，站点为纯静态文件：

```powershell
# 本地预览落地页
python -m http.server 4173 --directory site
# 浏览器打开 http://localhost:4173/
```

提交前检查新增路径是否属于任务范围：

```powershell
git status --short --untracked-files=all
```

发版与文档同步流程见 [发版流程](docs/release-process.md)。