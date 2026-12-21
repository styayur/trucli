# Gateway architecture — v0.2.0

Trucli is a Campus Access Coordinator, not a VPN or proxy implementation.

## Module boundaries

- Extension Core: `extension/entrypoints/` contains the MV3 background worker, Preact popup and manual WebVPN helper. No content scripts or host permissions.
- Access Engine: `extension/core/access.ts` contains pure URL normalization, exact/dot-boundary matching, recommendations and safe native-response parsing.
- Resource Catalog: `extension/catalog/resources.json`, validated by `schemas/resource-catalog.v1.json`. Bundled, versioned, not remotely executable or automatically updated.
- WebVPN / CARSI adapters: `extension/core/browser.ts` opens fixed official URLs or bundled catalog shortcuts. Complete WebVPN target travels only in the extension helper's fragment, not to a remote page or storage.
- Context menus: `extension/core/menus.ts` registers static scoped patterns and validates the event URL again. This module accepts a small browser facade so tests can exercise the actual registered callbacks.
- Wutnet Status Provider: `src/native.rs`, separate `trucli-native` binary. User consent precedes every query. No background timers or cached campus assumptions.
- Legacy: existing `src/main.rs` and routing modules remain source-compatible with historical commands. The extension/native host never calls them; only an explicit legacy CLI invocation can perform old proxy operations.

## Decisions

Positive online + campus-trust evidence permits a direct-access suggestion. Official academic resources otherwise offer CARSI; unknown network location is explicitly described. School Web resources offer WebVPN. Non-Web administration routes to official aTrust guidance. Unknown websites have no fabricated recommendation.

Every recommendation has `verified: false`: selecting an entry is not authentication or reachability verification. The current wutnet contract never reports both online and proven campus trust; do not fabricate that combination.

## Native boundary

Fixed name `cn.edu.whut.trucli`. Chrome and Edge HKCU registrations point to a local JSON manifest with exact extension origins. The executable independently checks the caller against `native-config.json` beside itself. The browser cannot send commands, paths, arguments or scripts.

Protocol: 4-byte little-endian JSON byte length followed by UTF-8 JSON. Requests are limited to 4096 bytes and only `{ "schemaVersion": 1, "type": "status" }`; unknown/duplicate fields, other types and incomplete/oversized frames fail closed. Provider stdout is capped at 64 KiB and execution at 45 seconds. Stderr is discarded; no raw diagnostic data crosses the boundary. Native responses use `schemas/native-status.v1.json`.

The host invokes Windows PowerShell from SystemRoot with `-NoProfile -NonInteractive -File <configured trusted path> status -Json`, without a shell, string interpolation or ExecutionPolicy bypass. The configured script remains trusted user code, not a sandbox. Same-user replacement and origin argument spoofing by local code are outside the boundary.

## Wutnet evidence

Read-only source inspection of `styayur/wutnet`, revision `c7bc904d6f0855c83c5aa56f27b02e73dcdf759d`, `whut-net.ps1` v1.5.0, `Invoke-StatusCommand`:

- `Online`, `exitCode: 0`: only an Internet probe. Return online with campus trust null, even if unexpected extra fields suggest otherwise.
- `AuthenticationRequired`, code 10, `portalVerified: true`: offline Internet; retain only boolean `networkTrusted` if present.
- `WhutAccountOnlineButInternetUnavailable`, code 40, verified portal: offline Internet; retain only supported trust evidence.
- Everything else, JSON/exit-code mismatch or failure: unknown.

The underlying status command may contact the portal, use its own session, read trust configuration, write logs or migrate configuration. Trucli does not directly read password files or receive session/credential fields. No change was made to wutnet. A future independent interface could report bounded, versioned campus trust alongside Internet-online state without portal/session data; it is not assumed to exist today.

## Verification boundaries

Vitest covers pure contracts and schema. Playwright loads the built unpacked extension; external navigation requests are captured and substituted with blank tabs, while fixture HTTP(S) pages are fulfilled locally. Page metadata and permission/native outcomes are simulated. Registered context-menu callbacks are exercised through the browser facade. Browser-native menu rendering, toolbar popup permission grants and live school authentication remain manual evidence, not automation claims. Rust tests execute the real host binary against an isolated synthetic PowerShell fixture on Windows. The dedicated CodeQL JavaScript/TypeScript job archives SARIF and fails on any finding or missing evidence; it does not upload advanced-configuration results because the repository's existing default CodeQL setup is retained. Default scans continue covering their configured languages. Rust is also checked with fmt/check/clippy/test/audit.
