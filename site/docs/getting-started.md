# 安装与首次启动

本文对应 **v0.6.5**（Windows 10 / 11 x64）。安装包与校验文件统一发布在 [Releases](https://github.com/luoqianshi/Field-Insight-Release/releases/latest)。

## 1. 选择下载文件

| 文件 | 适用情况 |
|---|---|
| `TianJianZhiKan-v0.6.5-win-x64-setup.exe` | 推荐。向导式安装，自动创建桌面与开始菜单快捷方式 |
| `TianJianZhiKan-v0.6.5-win-x64.zip` | 免安装便携版，适合放在移动硬盘或受控目录 |
| `SHA256SUMS.txt` | 上述文件的 SHA256 校验清单 |

> 安装包未做代码签名。首次运行时 Windows SmartScreen 会提示「未知发布者」，点击 **「更多信息 → 仍要运行」** 即可继续，这是预期行为，不代表文件损坏。

## 2. 校验文件（建议）

在下载目录打开 PowerShell：

```powershell
Get-FileHash .\TianJianZhiKan-v0.6.5-win-x64-setup.exe -Algorithm SHA256
```

把输出的哈希值与 Release 页面或 `SHA256SUMS.txt` 中的值逐位比对。两者一致再继续安装。

## 3. 安装

1. 双击 `TianJianZhiKan-v0.6.5-win-x64-setup.exe`。
2. 按向导选择安装目录。默认安装到 `%LOCALAPPDATA%\Programs\TianJianZhiKan`，为当前用户级安装，无需管理员权限。
3. 安装完成后勾选运行，或从桌面 / 开始菜单打开「田间智瞰」。

安装向导固定为简体中文。

## 4. 首次启动

- Electron 窗口拉起本机后端，首次就绪约 2.5–2.8 秒；窗口出现后即可使用。
- 后端只监听 `127.0.0.1` 的动态端口，不对外网开放。
- 首次启动会在数据根写入默认 `models.yaml` 模型清单模板（仅缺失时播种），并创建 `data`、`output`、`datasets`、`results`、`models`、`config`、`logs` 等目录。

窗口出现后即为首页工作台，可从这里进入四个模块，也可查看最近活动。

![首页工作台：左侧模块导航与首页概览](assets/img/guide/01-home.png)

## 5. 便携版

解压 `TianJianZhiKan-v0.6.5-win-x64.zip` 后，进入 `win-unpacked` 目录，双击 `TianJianZhiKan.exe` 运行。便携版与安装版共用同一数据根，切换版本不会丢失业务数据。

## 6. 数据存储位置

桌面端的可写数据根固定为：

```text
%LOCALAPPDATA%\TianJianZhiKan\
├── data\       # 架次登记与索引
├── output\     # 处理任务产物（增强、裁切）
├── datasets\   # 已载入的数据集
├── models\     # 模型权重与配置
├── results\    # 检测与计数结果
├── config\     # 应用配置
└── logs\       # 运行日志
```

该目录与安装位置解耦：

- **卸载不会删除业务数据**。
- 可在「设置 → 数据存储 → 更改位置」整体迁移到其他磁盘；迁移前建议关闭正在运行的任务。
- 备份时直接复制整个数据根即可；换机后把目录放回同一路径，或在设置中指向新位置。

## 7. 建议的首条使用路径

1. 在「数据管理」登记一个架次，选择无人机原图目录。
2. 浏览缩略图与元数据，确认影像入库完整。
3. 需要提升低对比度影像的可辨识度时，在「数据处理」执行 CLAHE 增强或滑窗裁切。
4. 在「算法广场」选择模型做单图检测，或在作物计数页发起全图计数。
5. 在「运行记录」回看结果图与对应的原图副本。

下一步：[数据管理](user-guide/01-data-management.md)。

## 卸载

通过 Windows「设置 → 应用」或安装目录中的卸载程序卸载。卸载仅移除程序与运行时，数据根保留；如需彻底清理，手动删除 `%LOCALAPPDATA%\TianJianZhiKan`。