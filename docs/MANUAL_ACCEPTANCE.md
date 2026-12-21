# Manual acceptance — v0.2.0 Gateway

`not_executed` is not PASS. Synthetic tests do not establish school login or current entitlements. Never commit credentials, sessions, IPs, student data or resource contents as evidence.

| Item | Status | Required environment |
| --- | --- | --- |
| Real campus direct resource access | not_executed | Authorized WHUT campus session |
| Official WebVPN login and address-bar paste | not_executed | User-owned school account, manual authentication |
| CARSI authentication for each official platform | not_executed | Authorized school account and active library entitlement |
| Official aTrust SSH/RDP access | not_executed | Authorized target and official client |
| Real wutnet status invocation and campus trust | not_executed | Explicitly configured trusted local script; informed user refresh |
| Chrome/Edge native-host pairing through actual permission prompt | not_executed | Installed exact extension IDs, Windows x64 |
| Native browser context-menu visibility and click | not_executed | Chrome and Edge native UI |
| Chrome/Edge toolbar popup activeTab grant on live academic pages | not_executed | Actual browser toolbar gesture |
| Managed-browser policy / unsigned-binary trust | not_executed | Appropriate organization policy |

Automated scope: pure matching/schema/recommendation/security tests; built unpacked extension pages in Playwright with mocked page metadata and permissions/native outcomes; captured external navigation requests substituted with blank tabs and locally fulfilled fixture pages; registered context-menu callback contract with simulated events; isolated real Windows native process against a synthetic PS1 fixture; ephemeral CI HKCU installation/removal. Native production context menus are not a test hook, and no automation bridge is shipped in the extension.

Release validation must bind checks to the exact PR head/main/tag rather than carrying forward earlier green results. Verify packaged manifest/native/package/Cargo versions and SHA256SUMS, inspect that ZIPs include notices and do not include credentials, local configuration, fixture data or legacy proxy binaries. See CI and release run records for actual results. A manual item may only become PASS after observing its real success path; record date/browser/version and a non-sensitive result, never an authenticated session dump.
