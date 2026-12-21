# Third-party notices and provenance

Trucli first-party source: Copyright (C) 2026 styayur, AGPL-3.0-only.
The authoritative application policy was inspected at
https://github.com/styayur/styayur/blob/main/LICENSE_POLICY.md before adoption.
No other project's license is changed.

## Gateway frontend dependencies

`pnpm-lock.yaml` pins the source graph; `pnpm run license-audit` checks installed
production and build dependencies for the build platform and exports their exact
versions, SPDX declarations and npm source tarballs to `FRONTEND_DEPENDENCIES.json`.
The Chromium archive includes that inventory and their upstream LICENSE/NOTICE
texts under `dependency-licenses/`. Platform-incompatible optional packages that
are not installed are not part of this platform inventory. Preact is MIT; AJV is
MIT; WXT is MIT. Tool dependencies retain their own terms, not first-party AGPL.

Some packages omit standalone license files in their npm distributions:

- imurmurhash 0.1.4 includes its complete MIT grant in the bundled README; that
  original README is retained.
- natural-compare 1.4.0's bundled README declares Copyright (c) 2012-2015 Lauri
  Rooden and links the author's MIT text at http://lauri.rooden.ee/mit-license.txt.
  Both the original README and that retrieved text are retained. No source was modified.
- @humanfs/types 0.15.0 declares Apache-2.0 but omits the full text. Its README and
  package metadata are retained together with the Apache-2.0 text from the same
  humanwhocodes/humanfs source revision `85069f193cbacc371c3beb649ce746f8c5a493be`,
  `packages/core/LICENSE`. The supplemental text is not claimed to have shipped
  in the types tarball. Source: https://github.com/humanwhocodes/humanfs/tree/85069f193cbacc371c3beb649ce746f8c5a493be.
- WXT 0.21.5 declares MIT but omits LICENSE. Its README/package metadata and the
  wxt-dev/wxt MIT LICENSE blob `5d1a7c76daa510b00a6a04079aed9cc6b98502b4`
  (Copyright (c) 2023 Aaron) are retained. The blob is a source-license supplement,
  not a claim that a corresponding Git tag exists.
- esbuild 0.28.2 platform binary packages omit LICENSE. Their README/package
  metadata and evanw/esbuild MIT LICENSE.md blob
  `2027e8dcf3787f5aac9fcd835e2b80cb75a39211` (Copyright (c) 2020 Evan Wallace)
  are retained. This is the same license carried by the locked esbuild package.

## Rust dependencies

Exact versions, declared licenses and canonical source/repository links for every
resolved package are committed in [DEPENDENCIES.json](DEPENDENCIES.json).
Cargo.lock records registry checksums. This inventory includes target-specific and
build/proc-macro dependencies, even when not linked into the Windows executable.
`python scripts/package.py --inventory` regenerates it from `cargo metadata --locked`.
CI checks for drift. The release archive includes each dependency's available
LICENSE/COPYING/NOTICE texts under `dependency-licenses/<name>-<version>/`.
These are upstream texts, not first-party AGPL grants.

| Direct dependency | Purpose | Declared license |
| --- | --- | --- |
| anyhow | Contextual errors | MIT OR Apache-2.0 |
| clap | CLI parsing | MIT OR Apache-2.0 |
| ipnet | Canonical IPv4/IPv6 prefixes | MIT OR Apache-2.0 |
| serde | Typed serialization | MIT OR Apache-2.0 |
| serde_json | Runtime state and redacted reports | MIT OR Apache-2.0 |
| serde-saphyr | Bounded YAML parsing and semantic serialization | MIT OR Apache-2.0 |
| sha2 | Generated-file ownership digest | MIT OR Apache-2.0 |
| windows-sys | Official Win32 bindings (Windows only) | MIT OR Apache-2.0 |

Transitive licenses are itemized in the inventory. Standard Rust/Windows system libraries and toolchain components retain
their own terms; build tools are not shipped as separate binaries.

## External executables (not bundled)

**Mihomo proxy engine:** https://github.com/MetaCubeX/mihomo/tree/Meta

The `Meta` engine branch was inspected at commit
`3f27ef39f8c96bbfbc8b0b9bb10f5c9ef60149d8`. Its LICENSE is GNU GPL version 3:
https://github.com/MetaCubeX/mihomo/blob/3f27ef39f8c96bbfbc8b0b9bb10f5c9ef60149d8/LICENSE
Its main.go implements `-t`, `-f` and `-d`, used through a separate process.
The repository's default branch/metadata at inspection described an unrelated
Python project with an MIT license; that metadata is not used to license the Go
proxy engine. Users must verify the specific engine version they obtain from
https://github.com/MetaCubeX/mihomo/releases and its accompanying source/license.
Official configuration reference: https://wiki.metacubex.one/
Trucli does not download, copy, link or redistribute this engine. Its license
does not become AGPL merely because Trucli launches it.

**Sangfor aTrust:** proprietary, separately installed and authorized through the
user's institution or vendor. Obtain it only through those official channels.
Trucli does not redistribute its binaries, drivers, libraries or installer;
does not implement its authentication protocol; and does not possess its source
or redistribution rights. It remains subject to the vendor's license.

## Architectural reference

LabVPN-client: https://github.com/echo-edai/LabVPN-client
Inspected commit: `f490f3df7b92a4969eac5b4f101eff8d8011ff41`.
MIT License, Copyright (c) 2026 LabVPN Contributors.
License: https://github.com/echo-edai/LabVPN-client/blob/f490f3df7b92a4969eac5b4f101eff8d8011ff41/LICENSE

Its architecture documentation informed the separation between pure profile/rule
logic and platform/process operations. No source, UI assets, configuration presets,
institution-specific ranges or dependency graph were copied. No `fdu-connect`
code or executable is incorporated. This is an original, independent CLI.
