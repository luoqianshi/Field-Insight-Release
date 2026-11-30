# Field-Insight 使用指南

田间智瞰（Field-Insight）是基于无人机（UAV）图像的大田农作物智能监测与管理系统，覆盖 **数据管理 → 数据处理 → 数据集管理 → 算法广场** 四个模块，提供 Windows 桌面端与 Web 全栈两种运行形态。

本指南对应 **v0.6.5**。文档随版本更新，安装包与校验文件见 [Releases](https://github.com/luoqianshi/Field-Insight-Release/releases/latest)。

## 文档范围

本目录只保存**对外可公开**的使用文档：安装、模块操作、常见问题、排障、版本说明与发版流程。

内部 PRD、bug/update 记录与完整版本历史保留在私有代码仓库，不在本仓库镜像；对外版本说明见 [`releases/`](releases/README.md)。

## 新用户

1. 阅读[项目说明](../../README.md)，确认产品能力与系统要求。
2. 按[安装与首次启动](getting-started.md)完成下载、校验与安装。
3. 准备素材：一个架次的无人机原图目录；如需使用数据集管理，再准备 COCO、YOLO 或 VOC 格式的标注目录。
4. 推荐的首条路径：登记架次 → 浏览原图 → 按需做 CLAHE 增强与滑窗裁切 → 在算法广场选择模型做单图检测或作物计数。

## 日常使用

| 模块 | 文档 | 你可以完成 |
|---|---|---|
| 数据管理 | [数据管理](user-guide/01-data-management.md) | 登记架次、扫描原图、浏览元数据与缩略图 |
| 数据处理 | [数据处理](user-guide/02-data-processing.md) | CLAHE 增强、滑窗裁切、查看任务与加工产物 |
| 数据集管理 | [数据集管理](user-guide/03-dataset-management.md) | 载入标注数据集、查看统计报告、样本抽查 |
| 算法广场 | [算法广场](user-guide/04-algo-detection.md) | 注册与切换模型、单图检测 |
| 作物计数 | [计数与运行记录](user-guide/05-counting-and-runs.md) | 全图计数、回看运行记录与原图副本 |
| 设置 | [设置与存储](user-guide/06-settings-and-storage.md) | 更改数据存储位置、整体迁移、查看版本 |

## 遇到问题

- [常见问题](faq.md)：未签名提示、CPU 推理、数据位置、格式支持等。
- [排障手册](troubleshooting.md)：启动失败、模型加载、长路径、杀毒软件误报等。
- [问题反馈](https://github.com/luoqianshi/Field-Insight-Release/issues)：附上版本号、操作步骤与日志片段。

## 版本与发布

- [版本说明索引](releases/README.md)：每个版本的变更、下载表与 SHA256。
- [发版流程](release-process.md)：维护者使用的构建、上传、同步与发布后检查步骤。
- [CHANGELOG](../../CHANGELOG.md)：本仓库文档与站点的变化记录。

> 维护者请以 [发版流程](release-process.md) 为唯一操作依据：版本号、Git tag、Release 标题、版本说明文件名与站点版本号必须一致。

## 术语

| 术语 | 含义 |
|---|---|
| 架次 | 一次无人机作业产生的影像集合，是数据管理的基本单位 |
| 原图 | 无人机直接输出的影像文件，登记架次后自动扫描入库 |
| 加工数据 | 经 CLAHE 增强或滑窗裁切后产生的影像，按任务归档 |
| 数据集 | 已标注完备、可直接用于训练或评估的 COCO / YOLO / VOC 目录 |
| 运行记录 | 每次计数运行的完整结果，包含结果图与原图副本 |
| 数据根 | 业务数据的可写目录，桌面端默认 `%LOCALAPPDATA%\TianJianZhiKan` |