# Contributing

Gateway v0.2.0 is a Chromium extension with an optional Windows status host. Preserve pure policy/catalog boundaries and the isolated legacy CLI. Use synthetic domains and addresses; never submit credentials, sessions, student data, IPs or paid-resource contents. Respect school electronic-resource regulations; no access-control bypasses or bulk download tools.

Use Node 24.22.1, pnpm 12.28.0, Rust stable and Python 3.11+. Windows builds need MSVC and Windows SDK. Before a PR:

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
python scripts/package.py --check-inventory
```

Lock frontend versions and commit pnpm-lock.yaml/Cargo.lock. The only dependency build script allowed is esbuild. Regenerate Rust inventory with `python scripts/package.py --inventory`; frontend license inventory/texts are generated with license-audit. Do not ignore advisories or loosen evidence gates to obtain green checks. Add behavior-focused tests; scope metadata/permissions/native mocks honestly and keep actual browser-host/authentication acceptance separate.

Update both READMEs, canonical architecture, privacy/install guides and CHANGELOG when behavior changes. Resource catalog updates require current official source evidence, exact shortcuts, alias checks and schema/unique-domain tests. LastVerified means source inspection only. Do not invent CARSI support or WebVPN internal URLs.

Main uses native GitHub rules: exact-head Windows checks and Dependency audit, resolved reviews, strict up-to-date policy and squash merge. Also require Extension checks and CodeQL for Gateway changes even where branch rules do not yet name them. Preserve the existing default CodeQL setup; the dedicated JS/TS job archives SARIF without conflicting advanced uploads and requires zero findings and present evidence. Do not bypass protection, force-push, overwrite tags/releases/signatures or delete evidence. Release only a checked main commit, preserve the prerelease policy, and wait for its tag workflow to publish both ZIPs and SHA256SUMS. No automatic Chrome Web Store/Edge submission. Manual not_executed items must remain explicit.

Contributions are AGPL-3.0-only; third-party notices/licenses remain intact. School/proprietary clients are not bundled or relicensed.

## Check default CodeQL coverage on main

The manually dispatchable [CodeQL workflow](.github/workflows/codeql.yml) archives JavaScript/TypeScript SARIF. A successful run there cannot verify GitHub's separate default scans of Rust, Python and Actions. An upload failure can leave a gap even after analysis finishes on the runner.

Run `python scripts/verify_codeql.py` with GitHub CLI read access to Actions and code scanning. Save the JSON alongside the other [release checks](docs/MANUAL_ACCEPTANCE.md). Compare its commit to the intended main revision. The command reads the current default run and checks for four clean analyses on that exact SHA and main ref during the run window. It checks up to 100 runs and the latest 100 CodeQL analyses. It never accepts a PR scan, even when Git trees match.

Exit 0 confirms this coverage check only. Exit 1 requires inspection of the run, findings or missing evidence. Exit 2 means the reads or identity checks could not establish coverage. Recheck after the next native scan. Keep earlier failures visible. The command does not upload, dispatch or retry anything. Run its offline tests with `python -m unittest discover -s scripts -p test_verify_codeql.py`.
