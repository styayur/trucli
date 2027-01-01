# Trucli — Gateway

**[v0.2.0 预发布版](https://github.com/styayur/trucli/releases/tag/v0.2.0) · Chromium / Chrome / Edge**

在校园或学术资源页面打开 Trucli，查看建议的官方访问途径，再决定是否前往。仅凭这条建议无法判断登录是否成功，也无法确认资源是否可用。

[English](README.md) · [发行历史](https://github.com/styayur/trucli/releases) · [架构](docs/ARCHITECTURE.md) · [更新记录](CHANGELOG.md)

## 安装与开始

1. 从 v0.2.0 预发布页下载 `trucli-v0.2.0-chromium.zip` 和 `SHA256SUMS.txt`。在下载目录打开 PowerShell，运行 `Get-FileHash .\trucli-v0.2.0-chromium.zip -Algorithm SHA256`，核对完整哈希值与 `SHA256SUMS.txt` 中该文件的记录是否一致。
2. 将 ZIP 解压到固定目录。在 `chrome://extensions` 或 `edge://extensions` 开启开发者模式，选择“加载已解压的扩展”，选中包含 `manifest.json` 的目录。
3. 将 Trucli 固定到工具栏。在资源页面打开弹窗，查看建议后再决定是否点击**智能访问**。

扩展尚未上架浏览器商店，需手动更新。

[安装与卸载](docs/INSTALL.md)说明可选 Windows 组件和源码构建。[旧 CLI](docs/LEGACY_zh-CN.md)保留源码及历史命令，不再是主要入口，也不在 Native Host 包中。旧标签和资产不变。

## 功能

- 识别学校学术资源目录中的域名及其子域名。仅在网址路径或查询参数中出现的域名不会触发匹配。
- 只有明确的校园网在线证据才建议直连；未知位置不推断为校外。
- 打开官方 CARSI 快捷入口；没有学校快捷入口的平台打开学校门户。未知平台不会被宣称支持 CARSI。
- WebVPN 辅助页显示当前页面或所选链接的完整网址。复制前先检查是否含有敏感参数。自行登录官方 WebVPN 后，将网址粘贴到门户内的地址栏。
- 右键点击 HTTP 或 HTTPS 链接可选择 WebVPN。CARSI 页面菜单只在匹配的学术网站上显示。
- 点击 **i** 可查看资源详情、隐私和权限说明，或手动查询本机状态。

| 方式 | 用途 |
| --- | --- |
| 校园网直连 | 已获授权的校内资源 |
| [WebVPN](https://webvpn.whut.edu.cn/) | 经官方网页门户访问 Web 资源 |
| [CARSI](https://carsi.whut.edu.cn/) | 学校与列出的学术平台进行联邦身份认证 |
| [aTrust](https://vpn.whut.edu.cn/) | SSH、远程桌面及服务器运维的官方本机客户端 |

依据[最新官方指南](https://nic.whut.edu.cn/service_guides/network/202609/t20260904_1415666.html)及[目录维护规范](docs/RESOURCE_CATALOG.md)。官方列出不代表当前订阅、认证或某篇文献已获授权。

## 可选 wutnet 状态

**使用 wutnet v1.5.0 或 v1.6.0 时，请跳过本机组件。** 这两个版本都要求 PowerShell 7.2+ Core（`pwsh.exe`）。Trucli v0.2.0 固定调用 Windows PowerShell（`powershell.exe`），无法运行这两个版本的脚本。另行安装 PowerShell 7 也不会改变调用方式。WebVPN 和 CARSI 仍可使用。详见[安装与兼容性说明](docs/INSTALL.md#optional-native-host--windows-x64)。

可选的 Windows x64 本机组件会核对扩展来源，只接受大小受限的状态请求，并以固定参数 `status -Json` 调用你配置的可信脚本。每次查询都需要点击 **i → 同意并刷新本机状态**，并授予可选的 `nativeMessaging` 权限。Trucli 不会轮询。

查询时，wutnet 可能探测网络、写入本地日志或迁移配置。Trucli 不读取密码文件，不获取账号密码、Cookie、CSRF 或完整 IP。wutnet 的 `Online` 只证明互联网探测成功，校园信任仍为“未知”。本机组件缺失、拒绝权限或未知响应均降级为未知。详见[隐私说明](docs/PRIVACY.md)。

## 限制

尚未测试真实的校园网登录和 CARSI 认证。自动化测试通过模拟事件检查菜单响应。浏览器实际显示的菜单、工具栏 `activeTab` 授权及 Chrome/Edge 与本机组件的配对仍需[人工验证](docs/MANUAL_ACCEPTANCE.md)。本机组件未签名，移动解压目录可能改变扩展 ID。

Gateway 不注入常驻脚本、不修改 DOM 或重定向普通网站，不接管代理、不启动 Mihomo、不自动登录、不收集遥测、凭据或浏览历史、不批量下载资源。

## 构建与验证

Node 24.22.1/pnpm 12.28.0、Rust stable、MSVC/Windows SDK、Python 3.11+：

```text
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm audit
pnpm run license-audit
pnpm build
pnpm exec playwright install chromium
pnpm e2e
cargo fmt --all -- --check
cargo check --locked
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace --locked
cargo audit --deny warnings
cargo build --release --locked --target x86_64-pc-windows-msvc
python scripts/package.py
```

[CI](.github/workflows/ci.yml)、[CodeQL](.github/workflows/codeql.yml)及[发布流程](.github/workflows/release.yml)提供当前提交证据。参见[人工验收](docs/MANUAL_ACCEPTANCE.md)、[贡献指南](CONTRIBUTING.md)、[安全说明](SECURITY.md)。

## 许可

Copyright (C) 2026 styayur。**AGPL-3.0-only**，不提供担保。参见 [LICENSE](LICENSE)、[第三方声明](THIRD_PARTY_NOTICES.md)、[Rust 清单](DEPENDENCIES.json)。构建导出前端锁定依赖清单及许可证文本随扩展分发；第三方依赖保留原许可。不分发学校客户端二进制或第三方资源内容。
