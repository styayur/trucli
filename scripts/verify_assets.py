"""Verify published ZIP integrity, minimal permissions and required release files."""
import hashlib
import json
from pathlib import Path
import sys
import tomllib
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = tomllib.loads((ROOT / "Cargo.toml").read_text())["package"]["version"]
DIRECTORY = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist"
checksums = (DIRECTORY / "SHA256SUMS.txt").read_text().splitlines()
expected = {f"trucli-v{VERSION}-chromium.zip", f"trucli-v{VERSION}-windows-x64-native.zip"}
assert len(checksums) == 2
seen = set()
for line in checksums:
    digest, name = line.split("  ", 1)
    assert name in expected and name not in seen
    seen.add(name)
    archive = DIRECTORY / name
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == digest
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
