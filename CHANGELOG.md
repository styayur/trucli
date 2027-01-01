# Changelog

## [0.2.0] - 2026-12-21

Gateway is a Chromium extension for campus access. Download the [GitHub prerelease](https://github.com/styayur/trucli/releases/tag/v0.2.0) to load it in developer mode.

- Add a 340px minimal Preact popup, information center and explicit access suggestions.
- Add exact/dot-boundary academic resource recognition with versioned official-source JSON catalog/schema; merge duplicate Springer entries and retain distinct ProQuest/PQDT entrances.
- Open school-listed CARSI shortcuts, with school-portal fallback only where no official shortcut exists.
- Add manual WebVPN full-URL helper, optional clipboard permission and scoped link/page context menus; never construct internal WebVPN URLs or bypass authentication.
- Add optional Windows x64 native host, exact extension-origin validation, bounded length-prefixed status-only JSON, allowlisted wutnet responses and HKCU install/uninstall scripts. Query only after explicit consent; Internet-online is not campus-trust evidence.
- Retain the historical Rust CLI source and commands as Legacy, isolated from the extension/native host; preserve all historical releases/tags.
- Add strict TypeScript, Vitest, built-extension Playwright flows, real-host synthetic Windows protocol tests, frontend license/security auditing, CodeQL and two-asset release packaging with SHA256SUMS.

Limitations: unsigned native executable and unpacked developer-mode extension, no store submission or automatic updates. Real school login, CARSI authorization, native browser menu rendering, toolbar activeTab grants and live Chrome/Edge native-host pairing were not tested for this release. A recommendation does not confirm access. No proxy takeover, Mihomo startup or credential collection in Gateway.

## [0.1.0-alpha.1] - 2026-10-24

First experimental Windows 10/11 x86-64 CLI release.

- Initialize user-owned profiles; validate domains, canonical IPv4/IPv6 CIDRs and hints.
- Build separate Mihomo configurations with campus DIRECT rules before base rules.
- Perform structural validation and invoke a separately installed trusted Mihomo validator when available.
- Gather read-only aTrust/network evidence and export allowlisted diagnostic summaries.
- Start loopback system-proxy mode with journaled child identity and conditional proxy restoration on stop.
- Add mock recovery tests, configuration/redaction/CLI tests, Windows CI, dependency auditing and release packaging with notices/checksums.

Limitations: unsigned alpha executable; no TUN, login automation, authentication or
reachability verification, automatic engine installation or crash watchdog.
System-proxy mutation and real campus/aTrust sessions have not been manually
verified. Detection reports evidence rather than confirmed connectivity. See the [legacy CLI guide](https://github.com/styayur/trucli/blob/main/docs/LEGACY.md)
for unsupported base-config fields and recovery limitations.
