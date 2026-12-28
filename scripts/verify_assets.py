"""Verify published ZIP integrity, minimal permissions and required release files."""
import hashlib
import json
from pathlib import Path
import sys
import os

from build_evidence import digest as file_digest, inventory
import tomllib
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = tomllib.loads((ROOT / "Cargo.toml").read_text())["package"]["version"]
DIRECTORY = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist"
checksums = (DIRECTORY / "SHA256SUMS.txt").read_text().splitlines()
expected = {f"trucli-v{VERSION}-chromium.zip", f"trucli-v{VERSION}-windows-x64-native.zip"}
archives = [DIRECTORY / name for name in sorted(expected)]
evidence = {"build.cdx.json", "build.json"}
# Preserve verification of already published two-file releases.
if len(sys.argv) == 1 or any((DIRECTORY / name).exists() for name in evidence):
    expected.update(evidence)
    record = json.loads((DIRECTORY / "build.json").read_bytes())
    assert record["version"] == VERSION
    if len(sys.argv) == 1:
        assert record["source"] == os.environ.get("GITHUB_SHA", record["source"])
        assert record["inputs"] == {name: file_digest(ROOT / name) for name in ("Cargo.lock", "pnpm-lock.yaml")}
    bom, subjects = inventory(archives, record["source"], VERSION)
    assert bom == json.loads((DIRECTORY / "build.cdx.json").read_bytes())
    assert subjects == record["subjects"]
    assert file_digest(DIRECTORY / "build.cdx.json") == record["sbom_sha256"]
assert len(checksums) == len(expected)
seen = set()
for line in checksums:
    digest, name = line.split("  ", 1)
    assert name in expected and name not in seen
    seen.add(name)
    archive = DIRECTORY / name
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == digest
    if name in evidence:
        continue
    with zipfile.ZipFile(archive) as package:
        assert package.testzip() is None
        names = set(package.namelist())
        assert {"LICENSE", "THIRD_PARTY_NOTICES.md", "DEPENDENCIES.json", "README.md", "README_zh-CN.md", "CHANGELOG.md", "SECURITY.md", "docs/INSTALL.md", "docs/PRIVACY.md", "docs/MANUAL_ACCEPTANCE.md", "schemas/native-status.v1.json"} <= names
        assert not any(".." in Path(file).parts or Path(file).is_absolute() for file in names)
        assert not {"native-config.json", "cn.edu.whut.trucli.json", "trucli.exe"} & names
        assert any(file.startswith("dependency-licenses/") for file in names)
        if "chromium" in name:
            manifest = json.loads(package.read("manifest.json"))
            assert manifest["version"] == VERSION and manifest["manifest_version"] == 3
            assert set(manifest["permissions"]) == {"activeTab", "contextMenus", "storage"}
            assert set(manifest["optional_permissions"]) == {"nativeMessaging", "clipboardWrite"}
            assert not manifest.get("host_permissions") and not manifest.get("content_scripts")
            assert {"popup.html", "webvpn.html", "background.js", "FRONTEND_DEPENDENCIES.json", "catalog/resources.json"} <= names
        else:
            assert {"trucli-native.exe", "install-native.ps1", "uninstall-native.ps1", "DEPENDENCIES.json"} <= names
    print(f"Verified {name}: {digest}")
assert seen == expected
