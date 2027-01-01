# Trucli — Gateway

**[v0.2.0 prerelease](https://github.com/styayur/trucli/releases/tag/v0.2.0) · Chromium / Chrome / Edge**

Open Trucli on a campus or academic resource page to see a suggested official access route. You decide whether to follow it. The suggestion alone cannot establish that you are signed in or that the resource is reachable.

[简体中文](README_zh-CN.md) · [Releases](https://github.com/styayur/trucli/releases) · [Architecture](docs/ARCHITECTURE.md) · [Changelog](CHANGELOG.md)

## Start here

1. Download `trucli-v0.2.0-chromium.zip` and `SHA256SUMS.txt` from the v0.2.0 prerelease. In PowerShell, run `Get-FileHash .\trucli-v0.2.0-chromium.zip -Algorithm SHA256` in the download directory. Check that the entire hash matches the ZIP's entry in `SHA256SUMS.txt`.
2. Extract the ZIP to a permanent directory. Enable developer mode at `chrome://extensions` or `edge://extensions`, choose **Load unpacked**, and select the directory containing `manifest.json`.
3. Pin Trucli. Open the popup on a resource page and review the suggestion before choosing **智能访问** (Smart access).

The extension is distributed outside browser stores. Install updates manually.

[Installation/removal](docs/INSTALL.md) covers the optional Windows component and source builds. The [historical CLI](docs/LEGACY.md) remains source-compatible but is not the main product or included in the native archive. Historical releases and tags remain unchanged.

## Features

- Trucli recognizes domains in the school catalog and their subdomains. A domain name appearing only in the URL path or query cannot trigger a match.
- Direct-access advice only with positive campus-online evidence. Unknown location is never presumed off campus.
- Official CARSI shortcuts; school portal fallback where no school shortcut exists. Unknown platforms are never declared CARSI-supported.
- The WebVPN helper shows the full page or link address. Check for sensitive parameters before copying it. Sign in to the official WebVPN portal and paste it into the portal's address bar.
- Right-click an HTTP or HTTPS link for WebVPN. The CARSI page menu appears only on matching academic sites.
- Open **i** for resource details, privacy, permissions and manual status queries.

| Access method | Purpose |
| --- | --- |
| Campus direct | Resources already authorized on the campus network |
| [WebVPN](https://webvpn.whut.edu.cn/) | Browser access through the official portal |
| [CARSI](https://carsi.whut.edu.cn/) | Federated authentication for school-listed academic platforms |
| [aTrust](https://vpn.whut.edu.cn/) | Official native client for SSH, remote desktop and administration |

The [latest official guide](https://nic.whut.edu.cn/service_guides/network/202609/t20260904_1415666.html) and [catalog policy](docs/RESOURCE_CATALOG.md) define source boundaries. An official listing does not establish current subscription, authentication or article authorization.

## Optional wutnet status

**Skip the native host if you use wutnet v1.5.0 or v1.6.0.** Both versions require PowerShell 7.2+ Core (`pwsh.exe`). Trucli v0.2.0 calls Windows PowerShell (`powershell.exe`), so it cannot run those scripts. Installing PowerShell 7 alongside Windows PowerShell leaves that choice unchanged. You can still use WebVPN and CARSI. See [installation and compatibility](docs/INSTALL.md#optional-native-host--windows-x64).

The optional Windows x64 host checks the exact extension origin and accepts only bounded status requests. It passes fixed `status -Json` arguments to a trusted script you configure. Each query requires **i → 同意并刷新本机状态** (consent and refresh) and the optional `nativeMessaging` permission. Trucli never polls.

wutnet may probe the network, log locally or migrate its configuration. Trucli does not read password files or receive credentials, cookies, CSRF or full IPs. wutnet's `Online` proves only an Internet probe; campus trust remains **unknown**. Missing components, declined permission and unrecognized responses degrade to unknown. See [privacy](docs/PRIVACY.md).

## Limits

We have not tested real campus sign-in or CARSI authentication. Automated tests simulate menu events. Menu appearance, toolbar `activeTab` grants and live Chrome/Edge pairing still need [manual checks](docs/MANUAL_ACCEPTANCE.md). The host is unsigned. Moving the unpacked extension can change its ID.

No permanent content scripts, DOM edits, ordinary-site redirects, proxy takeover, Mihomo startup, automatic login, telemetry, credential/history collection or bulk resource downloads in Gateway.

## Build and verify

Node 24.22.1/pnpm 12.28.0, Rust stable, MSVC/Windows SDK and Python 3.11+:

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

[CI](.github/workflows/ci.yml), [CodeQL](.github/workflows/codeql.yml) and [release workflow](.github/workflows/release.yml) provide current-head evidence. See [manual acceptance](docs/MANUAL_ACCEPTANCE.md), [contributing](CONTRIBUTING.md) and [security](SECURITY.md).

## License

Copyright (C) 2026 styayur. **AGPL-3.0-only**, without warranty. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [Rust inventory](DEPENDENCIES.json). Build exports a locked frontend inventory and license texts into the extension archive. Third-party dependencies retain their licenses. No school client binaries or third-party resource content are distributed.
