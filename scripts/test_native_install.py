"""Test registration only in an ephemeral Windows CI user profile."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import winreg

ROOT = Path(__file__).resolve().parents[1]
KEYS = [r"Software\Google\Chrome\NativeMessagingHosts\cn.edu.whut.trucli", r"Software\Microsoft\Edge\NativeMessagingHosts\cn.edu.whut.trucli"]
assert os.environ.get("CI") == "true", "Registration smoke test is restricted to CI"
for key in KEYS:
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key):
            raise RuntimeError("Existing registration must not be overwritten")
    except FileNotFoundError:
        pass
with tempfile.TemporaryDirectory(prefix="trucli-install-") as folder:
    directory = Path(folder)
    for name in ["install-native.ps1", "uninstall-native.ps1"]:
        shutil.copy2(ROOT / "scripts" / name, directory / name)
    shutil.copy2(ROOT / "target/x86_64-pc-windows-msvc/release/trucli-native.exe", directory / "trucli-native.exe")
    script = directory / "fixture.ps1"
    script.write_text("param([string]$Command,[switch]$Json)\nexit 0\n")
    subprocess.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-File", str(directory / "install-native.ps1"), "-ExtensionId", "a" * 32, "-WutnetScript", str(script)], check=True)
    try:
        manifest = json.loads((directory / "cn.edu.whut.trucli.json").read_text())
        assert manifest["allowed_origins"] == ["chrome-extension://" + "a" * 32 + "/"]
        for key in KEYS:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key) as handle:
                assert Path(winreg.QueryValue(handle, None)).samefile(directory / "cn.edu.whut.trucli.json")
    finally:
        subprocess.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-File", str(directory / "uninstall-native.ps1")], check=True)
    for key in KEYS:
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key):
                raise RuntimeError("Registration was not removed")
        except FileNotFoundError:
            pass
print("Native HKCU Chrome/Edge install and uninstall verified")
