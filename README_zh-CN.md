# Trucli — Gateway

**[v0.2.0 预发布版](https://github.com/styayur/trucli/releases/tag/v0.2.0) · Chromium / Chrome / Edge**

在校园或学术资源页面打开 Trucli，查看建议的官方访问途径，再决定是否前往。仅凭这条建议无法判断登录是否成功，也无法确认资源是否可用。

[English](README.md) · [发行历史](https://github.com/styayur/trucli/releases) · [架构](docs/ARCHITECTURE.md) · [更新记录](CHANGELOG.md)

## 安装与开始

从 v0.2.0 GitHub 预发行下载 `trucli-v0.2.0-chromium.zip` 和 `SHA256SUMS.txt`，使用 `Get-FileHash -Algorithm SHA256` 核对 ZIP 后解压到固定目录。在 `chrome://extensions` 或 `edge://extensions` 开启开发者模式，选择“加载已解压的扩展”，选中包含 `manifest.json` 的目录。固定插件，在资源页面打开弹窗。未提交浏览器商店，不提供自动更新。

[安装与卸载](docs/INSTALL.md)说明可选 Windows 组件和源码构建。[旧 CLI](docs/LEGACY_zh-CN.md)保留源码及历史命令，不再是主要入口，也不在 Native Host 包中。旧标签和资产不变。

## 功能

- 精确主机及点分子域名边界匹配学校官方学术资源目录。
- 只有明确的校园网在线证据才建议直连；未知位置不推断为校外。
- 打开官方 CARSI 快捷入口；没有学校快捷入口的平台打开学校门户。未知平台不会被宣称支持 CARSI。
- WebVPN 辅助页展示当前页面或右键链接的完整 URL，按需复制。用户自行登录官方 WebVPN，再粘贴到官方地址栏。不构造内部代理 URL。
- WebVPN 右键链接菜单，以及只在匹配学术页面出现的 CARSI 菜单。
- 详细说明、隐私、权限及主动 wutnet 刷新收纳在 **i**。

| 方式 | 用途 |
| --- | --- |
| 校园网直连 | 已获授权的校内资源 |
| [WebVPN](https://webvpn.whut.edu.cn/) | 经官方网页门户访问 Web 资源 |
| [CARSI](https://carsi.whut.edu.cn/) | 学校与列出的学术平台进行联邦身份认证 |
| [aTrust](https://vpn.whut.edu.cn/) | SSH、远程桌面及服务器运维的官方本机客户端 |

依据[最新官方指南](https://nic.whut.edu.cn/service_guides/network/202609/t20260904_1415666.html)及[目录维护规范](docs/RESOURCE_CATALOG.md)。官方列出不代表当前订阅、认证或某篇文献已获授权。

## 可选 wutnet 状态

不安装 Native Host 也能正常使用其他功能。独立 Windows x64 `trucli-native.exe` 校验确切扩展 origin，只接受大小受限的状态请求，以固定 `status -Json` 参数调用用户明确配置的可信脚本。每次查询须在 **i → 同意并刷新本机状态** 主动申请可选 nativeMessaging 权限；没有轮询。

查询可能网络探测、写本地日志或迁移配置。Trucli 不读取密码文件，不获取账号密码、Cookie、CSRF 或完整 IP。wutnet 的 `Online` 只证明互联网探测成功，校园信任仍为“未知”。本机组件缺失、拒绝权限或未知响应均降级为未知。详见[隐私说明](docs/PRIVACY.md)。

## 限制

真实校园登录和 CARSI 认证为 **not_executed**，模拟测试不能替代。原生右键菜单视觉呈现、工具栏 activeTab 授权和真实 Chrome/Edge 本机配对仍需人工验收；自动化验证模拟事件下注册回调的行为。Native Host 未签名；解压路径变化可能改变扩展 ID。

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
