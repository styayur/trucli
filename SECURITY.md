# Security

Trucli v0.2.0 Gateway is experimental and published as a prerelease. It is an access coordinator, not a VPN, authentication system, security boundary or certified network product. Fixes target the latest maintained source; historical tags/assets are preserved.

Report privately through [GitHub private reporting](https://github.com/styayur/trucli/security/advisories/new) where available. Otherwise request a private reporting channel without publishing exploit details. Provide version, browser/Windows version and synthetic reproduction. Never include credentials, sessions, student data, personal paths or IPs.

## Extension

Default permissions are activeTab, contextMenus and storage; optional clipboardWrite/nativeMessaging require explicit user action. No broad host permissions, cookies, history, webRequest, proxy or tabs permission. No permanent content scripts, page mutation, arbitrary redirects, automatic authentication, uploads, telemetry or bulk resource downloads. Official catalog links are bundled and reviewed, not remote executable rules.

URLs must be bounded HTTP(S), without embedded credentials/control characters. Host matching uses exact names or dot-boundary subdomains, never substring/path/query matches. Targets are rendered as text in a local helper fragment and never automatically sent to WebVPN or persisted as browsing history. Complete query/fragment preservation can expose sensitive URL parameters to the local clipboard if the user copies them; inspect first. Authentication happens entirely in official school/provider pages under their policies. Resource support/recommendations are not successful authentication or verified reachability.

## Optional native host

`trucli-native.exe` is a separate status-only binary; it cannot dispatch legacy proxy commands. Chrome/Edge HKCU manifests allow only exact extension IDs and the executable independently validates the caller against its own config. Configuration is user-owned, fixed beside the executable; wildcard origins, unknown/duplicate request fields, script paths/commands from requests, malformed framing and oversized messages are rejected.

Only fixed `status -Json` is passed to an explicitly user-configured trusted PS1, through SystemRoot Windows PowerShell with no shell interpolation or ExecutionPolicy bypass. stdout is bounded, stderr discarded, execution timed out. Responses allowlist state/trust/time/reason fields; passwords, account names, cookies, CSRF and complete IPs are never returned. No direct password-file reads, login/setup/install/auto commands, background polling or wutnet repository modification. Underlying status code may probe, use its own portal session, log or migrate trust configuration, disclosed before each refresh.

A trusted script is executable user code, not a sandbox. Same-user file replacement, manually spoofed local origin arguments and malicious configured scripts are outside the security boundary. Keep binaries/configs in a private directory. Registrations require no administrator rights; installers refuse another installation's registration and uninstall only matching keys. The unsigned binary and developer-mode extension may be blocked by enterprise policy; respect it.

## Legacy

Historical `trucli.exe` remains source-compatible but is not shipped in Gateway's native archive. Explicit legacy start can change current-user WinINet proxies and invoke separately trusted Mihomo; stop conditionally restores only matching snapshots and rechecks child identity. Legacy YAML/recovery state may contain secrets/PAC URLs. See [Legacy](docs/LEGACY.md) for original restrictions; no complete rollback/crash watchdog guarantee. Gateway never invokes these operations.

## Evidence and publication

Lock dependencies and retain license/provenance inventories. Run frontend security/license audits, CodeQL JavaScript/TypeScript, and Rust fmt/check/clippy/test/cargo-audit. Tests use synthetic fixtures, not school credentials or real proxy mutation. Native tests/builds must execute on Windows. Manual school authentication, native browser UI and live browser-host pairing are not_executed until actually observed. Verify release checksums and matching source tag; checksum agreement is not code signing or proof of security. Never overwrite historical releases, tags or signatures.
