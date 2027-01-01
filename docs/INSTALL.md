# Install, update and remove — v0.2.0

## Chromium extension

1. Download `trucli-v0.2.0-chromium.zip` and `SHA256SUMS.txt` from the matching GitHub prerelease.
2. Compare `Get-FileHash .\trucli-v0.2.0-chromium.zip -Algorithm SHA256` against the checksum entry. This is integrity checking, not signing.
3. Extract into a permanent private directory. Open `chrome://extensions` or `edge://extensions`, enable developer mode, choose Load unpacked, and select the directory containing `manifest.json`.
4. Pin Trucli, visit a resource page and open the toolbar popup. Check the recommendation and confirm Smart access. If a browser does not expose a page URL, the popup says unknown.
5. Use WebVPN's helper to copy the full address, log in yourself and paste it into the official address bar. CARSI opens the official school-listed shortcut or school portal; choose the institution and authenticate yourself.

These developer-mode packages work in Chrome and Edge; they are not signed store packages. Managed browsers may prohibit unpacked extensions. No automated updates. For an update, replace only your extracted extension files with a checksum-verified release, then click Reload on the extension page. Recheck the extension ID. Remove through the browser's extension page; your school clients and network configuration are unchanged.

## Optional native host — Windows x64

**Using wutnet v1.5.0 or v1.6.0? Skip this section.** The [v0.2.0 host](https://github.com/styayur/trucli/blob/v0.2.0/src/native.rs#L119) calls Windows PowerShell (`powershell.exe`). Both [v1.5.0](https://github.com/styayur/wutnet/blob/v1.5.0/whut-net.ps1#L1-L2) and [v1.6.0](https://github.com/styayur/wutnet/blob/v1.6.0/whut-net.ps1#L1-L2) require PowerShell 7.2+ Core (`pwsh.exe`). The host cannot run either script, even if you have both shells installed. The popup will show unknown status. You can use WebVPN and CARSI without the host.

The registration steps below apply only if you have a trusted script compatible with Windows PowerShell and the [status contract](ARCHITECTURE.md#wutnet-evidence). They require no administrator privileges.

1. Verify and extract `trucli-v0.2.0-windows-x64-native.zip` to a permanent, user-owned directory.
2. Obtain each browser's exact 32-character extension ID from its extension page.
3. Review the script before granting access. Trucli neither downloads nor modifies wutnet. The adapter interprets the v1.5.0 status format. Other responses may produce unknown status.
4. From the extracted native directory in PowerShell:

```powershell
.\install-native.ps1 -ExtensionId '<exact-extension-id>' -WutnetScript '<absolute-path-to-compatible-script.ps1>'
# If Chrome and Edge have different IDs, pass both in PowerShell:
.\install-native.ps1 -ExtensionId @('<chrome-id>', '<edge-id>') -WutnetScript '<absolute-path-to-compatible-script.ps1>'
```

Replace every placeholder with your own extension ID or the absolute path to the compatible script. The installer refuses wildcard IDs, missing/non-PS1 paths and registrations owned by another installation. It writes `native-config.json` and `cn.edu.whut.trucli.json` beside the binary and registers only HKCU Chrome/Edge native messaging keys. The host checks exact origins independently. Keep the directory private and in place. Registration/configuration alone never runs the script.

5. Open **i** in the popup, read the query disclosure, and click consent/refresh. Grant optional nativeMessaging only if desired. Every refresh may probe the network and cause local wutnet logging/config migration; there is no polling. No password files are read by Trucli.
6. The real Internet-only `Online` response leaves campus trust unknown. Missing hosts, permission refusal, unknown schemas and errors are normal degraded states, not evidence of being off campus.

Uninstall with `./uninstall-native.ps1` from the same directory. It checks registration ownership, removes only matching HKCU entries, and leaves files and wutnet configuration intact. After removal you may manually delete this installation directory. Do not delete another installation's keys or reset wutnet.

Unsigned binaries may be subject to SmartScreen or enterprise policy. Respect those controls; no bypass is required or recommended. If Windows execution policy prevents running a trusted script, consult your administrator's policy rather than having the host override it.

## Source build

Use Node 24.22.1/pnpm 12.28.0; `pnpm install --frozen-lockfile && pnpm build` produces `.output/chrome-mv3`. Load that directory as unpacked. `pnpm dev` starts a local development server without opening an external browser; its `/extension/entrypoints/popup/index.html` localhost page is for visual inspection, not real extension API validation.

Rust stable, MSVC C++ tools/Windows SDK and Python 3.11+ are required for Windows artifacts. In a Visual Studio developer environment, build with `cargo build --release --locked --target x86_64-pc-windows-msvc`. Run `pnpm run license-audit` and `python scripts/package.py` to produce both ZIPs, SHA256SUMS and release notes. The native ZIP excludes the proxy-capable legacy CLI; that CLI is separately built from retained source. Use the [legacy guide](LEGACY.md) only when deliberately choosing that historical product.

## Checking builds after v0.2.0

For new packages, verify every entry of `SHA256SUMS.txt` before extracting.
Compare the commit in `build.json` with the release tag and the linked Actions
run number (run ID). The record binds the two ZIPs, both lockfiles and the
CycloneDX 1.6 build inventory to that checkout. The inventory includes build
tools and dependencies for other targets. The record is unsigned. ZIP member
order, dates, permissions and native source paths are normalized. Toolchain
updates and generated application files can still change the bytes.
The existing v0.2.0 download retains its two original checksums.
