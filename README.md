# Trucli — Gateway

**[v0.2.0 prerelease](https://github.com/styayur/trucli/releases/tag/v0.2.0) · Chromium / Chrome / Edge**

Open Trucli on a campus or academic resource page to see a suggested official access route. You decide whether to follow it. The suggestion alone cannot establish that you are signed in or that the resource is reachable.

[简体中文](README_zh-CN.md) · [Releases](https://github.com/styayur/trucli/releases) · [Architecture](docs/ARCHITECTURE.md) · [Changelog](CHANGELOG.md)

## Start here

Download `trucli-v0.2.0-chromium.zip` and `SHA256SUMS.txt` from the v0.2.0 GitHub prerelease. Verify with `Get-FileHash -Algorithm SHA256` and extract to a permanent directory. Enable developer mode at `chrome://extensions` or `edge://extensions`, choose **Load unpacked**, and select the directory containing `manifest.json`. Pin Trucli and open it on a resource page. No browser-store publication or automatic updates are configured.

[Installation/removal](docs/INSTALL.md) covers the optional Windows component and source builds. The [historical CLI](docs/LEGACY.md) remains source-compatible but is not the main product or included in the native archive. Historical releases and tags remain unchanged.

## Features

- Exact/dot-boundary academic resource recognition from the official school catalog.
- Direct-access advice only with positive campus-online evidence. Unknown location is never presumed off campus.
- Official CARSI shortcuts; school portal fallback where no school shortcut exists. Unknown platforms are never declared CARSI-supported.
- Complete current/link URL on a manual WebVPN helper. Copy it, log into official WebVPN yourself, then paste into its address bar. No invented internal gateway URLs.
- WebVPN link context menu and CARSI page menu restricted to recognized hosts.
- Details, privacy, permissions and opt-in wutnet refresh under **i**.

| Access method | Purpose |
| --- | --- |
| Campus direct | Resources already authorized on the campus network |
| [WebVPN](https://webvpn.whut.edu.cn/) | Browser access through the official portal |
| [CARSI](https://carsi.whut.edu.cn/) | Federated authentication for school-listed academic platforms |
| [aTrust](https://vpn.whut.edu.cn/) | Official native client for SSH, remote desktop and administration |

The [latest official guide](https://nic.whut.edu.cn/service_guides/network/202609/t20260904_1415666.html) and [catalog policy](docs/RESOURCE_CATALOG.md) define source boundaries. An official listing does not establish current subscription, authentication or article authorization.

## Optional wutnet status

The extension works without a native host. Separately installed Windows x64 `trucli-native.exe` checks the exact extension origin and accepts only bounded status requests. It invokes a user-configured trusted script with fixed `status -Json` arguments. Every query requires **i → consent and refresh** and optional nativeMessaging permission; no polling.

wutnet may probe the network, log locally or migrate its configuration. Trucli does not read password files or receive credentials, cookies, CSRF or full IPs. wutnet's `Online` proves only an Internet probe; campus trust remains **unknown**. Missing components, declined permission and unrecognized responses degrade to unknown. See [privacy](docs/PRIVACY.md).

## Limits

Real school login and CARSI authentication are **not_executed**; mocked tests cannot replace them. Native browser menu rendering, toolbar activeTab grants and live Chrome/Edge native pairing remain manual acceptance. Automatic tests exercise registered callback behavior with simulated events. The host is unsigned; unpacked extension IDs can change with directory location.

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
