"""Produce deterministic CycloneDX build inventories from the verified ZIP contents."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import quote
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def inventory(archives, commit, version):
    components = {}
    subjects = []
    for archive in archives:
        frontend = archive.name.endswith("-chromium.zip")
        ecosystem = "npm" if frontend else "cargo"
        with zipfile.ZipFile(archive) as package:
            rows = json.loads(package.read("FRONTEND_DEPENDENCIES.json" if frontend else "DEPENDENCIES.json"))
        if not rows:
            raise ValueError("Empty package inventory")
        for row in rows:
            name, revision = row["name"], row["version"]
            ref = f"pkg:{ecosystem}/{quote(name)}@{quote(revision, safe='')}"
            scope, _, short = name.rpartition("/")
            component = dict(type="library", name=short, version=revision, purl=ref,
                             licenses=[{"license": {"name": row["license"]}}],
                             externalReferences=[{"type": "distribution", "url": row["source"]}])
            if scope:
                component["group"] = scope
            if not row["license"] or components.setdefault(ref, component) != component:
                raise ValueError(f"Unresolved package metadata for {ref}")
        subjects.append({"name": archive.name, "sha256": digest(archive)})
    product = dict(type="application", name="trucli", version=version, externalReferences=[
        {"type": "vcs", "url": f"https://github.com/styayur/trucli/commit/{commit}"}])
    bom = dict(bomFormat="CycloneDX", specVersion="1.6", version=1,
               metadata={"component": product}, components=[components[k] for k in sorted(components)])
    return bom, subjects


def generate(out, version):
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    if os.getenv("GITHUB_SHA", commit) != commit:
        raise ValueError("Unexpected checkout")
    archives = [out / f"trucli-v{version}-{target}.zip" for target in ("chromium", "windows-x64-native")]
    bom, subjects = inventory(archives, commit, version)
    sbom = out / "build.cdx.json"
    sbom.write_text(json.dumps(bom, sort_keys=True, indent=2) + "\n", encoding="utf-8", newline="\n")
    record = dict(source=commit, version=version, subjects=subjects, sbom_sha256=digest(sbom),
                  workflow=os.getenv("GITHUB_WORKFLOW_REF"), run=os.getenv("GITHUB_RUN_ID"),
                  attempt=os.getenv("GITHUB_RUN_ATTEMPT"),
                  inputs={name: digest(ROOT / name) for name in ("Cargo.lock", "pnpm-lock.yaml")})
    provenance = out / "build.json"
    provenance.write_text(json.dumps(record, sort_keys=True, indent=2) + "\n", encoding="utf-8", newline="\n")
    return [sbom, provenance]
