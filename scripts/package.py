"""Assemble Gateway assets with version checks, complete notices and checksums."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tomllib
import zipfile

from build_evidence import generate

ROOT = Path(__file__).resolve().parents[1]
VERSION = tomllib.loads((ROOT / "Cargo.toml").read_text(encoding="utf-8"))["package"]["version"]


def metadata():
    return json.loads(subprocess.check_output(["cargo", "metadata", "--locked", "--format-version", "1"], cwd=ROOT))


def inventory(data):
    return sorted([
        {"name": p["name"], "version": p["version"], "license": p["license"],
         "source": f'https://crates.io/crates/{p["name"]}/{p["version"]}', "repository": p.get("repository")}
        for p in data["packages"] if p["name"] != "trucli"
    ], key=lambda p: (p["name"], p["version"]))


def archive(stage, destination):
    with zipfile.ZipFile(destination, "x", zipfile.ZIP_DEFLATED, strict_timestamps=False) as output:
        for file in sorted(stage.rglob("*")):
            if file.is_file():
                entry = zipfile.ZipInfo(file.relative_to(stage).as_posix())
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                output.writestr(entry, file.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)


def main():
    data = metadata()
    inv = json.dumps(inventory(data), indent=2, ensure_ascii=False) + "\n"
    if "--inventory" in sys.argv:
        (ROOT / "DEPENDENCIES.json").write_text(inv, encoding="utf-8", newline="\n")
        return
    assert (ROOT / "DEPENDENCIES.json").read_text(encoding="utf-8") == inv, "Regenerate DEPENDENCIES.json"
    if "--check-inventory" in sys.argv:
        return
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    manifest = json.loads((ROOT / ".output/chrome-mv3/manifest.json").read_text(encoding="utf-8"))
    assert package["version"] == VERSION == manifest["version"], "Version mismatch"
    assert manifest["manifest_version"] == 3
    assert set(manifest["permissions"]) == {"activeTab", "contextMenus", "storage"}
    assert set(manifest["optional_permissions"]) == {"clipboardWrite", "nativeMessaging"}
    assert not manifest.get("host_permissions") and not manifest.get("content_scripts")
    exe = ROOT / "target/x86_64-pc-windows-msvc/release/trucli-native.exe"
    assert subprocess.check_output([str(exe), "--version"], text=True).strip() == f"trucli-native {VERSION}"
    out = ROOT / "dist"
    assert (out / "FRONTEND_DEPENDENCIES.json").is_file(), "Run pnpm run license-audit first"
    extension = out / f"trucli-v{VERSION}-chromium"
    native = out / f"trucli-v{VERSION}-windows-x64-native"
    assert not extension.exists() and not native.exists(), "Preserve existing package evidence; use a fresh output directory"
    shutil.copytree(ROOT / ".output/chrome-mv3", extension)
    native.mkdir()
    shutil.copy2(exe, native / exe.name)
    for name in ["install-native.ps1", "uninstall-native.ps1"]:
        shutil.copy2(ROOT / "scripts" / name, native / name)
    for stage in [extension, native]:
        for name in ["LICENSE", "THIRD_PARTY_NOTICES.md", "DEPENDENCIES.json", "README.md", "README_zh-CN.md", "CHANGELOG.md", "SECURITY.md"]:
            shutil.copy2(ROOT / name, stage / name)
        shutil.copytree(ROOT / "docs", stage / "docs")
        shutil.copytree(ROOT / "schemas", stage / "schemas")
    shutil.copy2(out / "FRONTEND_DEPENDENCIES.json", extension / "FRONTEND_DEPENDENCIES.json")
    shutil.copytree(out / "frontend-licenses", extension / "dependency-licenses")
    shutil.copytree(ROOT / "extension/catalog", extension / "catalog")
    for p in data["packages"]:
        if p["name"] == "trucli":
            continue
        crate = Path(p["manifest_path"]).parent
        found = [file for file in crate.rglob("*") if file.is_file() and any(term in file.name.lower() for term in ("license", "copying", "notice"))]
        assert found, f'No license texts for {p["name"]}'
        for file in found:
            dest = native / "dependency-licenses" / f'{p["name"]}-{p["version"]}' / file.relative_to(crate)
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(file, dest)
    assets = []
    for stage in [extension, native]:
        destination = out / f"{stage.name}.zip"
        archive(stage, destination)
        assets.append(destination)
    assets.extend(generate(out, VERSION))
    checksums = "".join(f"{hashlib.sha256(asset.read_bytes()).hexdigest()}  {asset.name}\n" for asset in assets)
    (out / "SHA256SUMS.txt").write_text(checksums, encoding="ascii", newline="\n")
    changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    section = changelog.split(f"## [{VERSION}]", 1)[1].split("\n## [", 1)[0].split("\n", 1)[1].strip()
    notes = f"# Trucli v{VERSION} — Gateway\n\n{section}\n\n" + "## Install\n\nVerify SHA256SUMS.txt. Extract the Chromium ZIP and load unpacked in Chrome/Edge developer mode. Optional Windows x64 host: extract its ZIP, configure exact extension IDs and a trusted wutnet script with install-native.ps1. See the included docs/INSTALL.md and docs/PRIVACY.md. No administrator rights, store submission, signing or automatic updates. Historical releases/tags remain unchanged.\n\n## Verification limits\n\nAutomated tests use synthetic resources and do not prove school authentication. Real campus access, WebVPN login, CARSI authorization, native browser menus, toolbar activeTab grants and live Chrome/Edge host pairing are not_executed. See docs/MANUAL_ACCEPTANCE.md.\n\n## SHA-256\n\n```text\n" + checksums + "```\n"
    (out / "release-notes.md").write_text(notes, encoding="utf-8", newline="\n")
    print(checksums, end="")


if __name__ == "__main__":
    main()
