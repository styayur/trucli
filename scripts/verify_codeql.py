# SPDX-License-Identifier: AGPL-3.0-only
"""Read GitHub default CodeQL evidence for Trucli's current main commit."""
from datetime import datetime
import json
import re
import subprocess

REPO = "styayur/trucli"
DEFAULT = "dynamic/github-code-scanning/codeql"
LANGUAGES = ("actions", "javascript-typescript", "python", "rust")


def get(path):
    data = subprocess.check_output(
        ["gh", "api", "--hostname", "github.com", "--method", "GET", f"repos/{REPO}{path}"],
        timeout=30, stderr=subprocess.DEVNULL)
    return json.loads(data)


def current(read):
    sha = read("/branches/main")["commit"]["sha"]
    if not re.fullmatch("[a-f0-9]{40}", sha):
        raise ValueError("Invalid commit")
    return sha


def inspect(read=get):
    repo = read("")
    if (repo["id"] != 1431300746 or repo["full_name"] != REPO or repo["default_branch"] != "main"
            or repo["private"] is not False):
        raise ValueError("Repository changed")
    sha = current(read)
    runs = read(f"/actions/runs?branch=main&head_sha={sha}&per_page=100")
    if runs["total_count"] != len(runs["workflow_runs"]):
        raise ValueError("Run list truncated")
    default = [r for r in runs["workflow_runs"] if r["path"] == DEFAULT
               and r["head_sha"] == sha and r["head_branch"] == "main"]
    report = dict(repository=REPO, sha=sha, state="INCOMPLETE", run=None, analyses={})
    if default:
        run = max(default, key=lambda r: (datetime.fromisoformat(r["run_started_at"]), r["id"]))
        if any(type(run[k]) is not int or run[k] <= 0 for k in ("id", "run_attempt")):
            raise ValueError("Invalid run identity")
        report["run"] = {k: run[k] for k in ("id", "run_attempt", "status", "conclusion")}
        start = datetime.fromisoformat(run["run_started_at"])
        end = datetime.fromisoformat(run["updated_at"])
        rows = read("/code-scanning/analyses?ref=refs/heads/main&tool_name=CodeQL&per_page=100")
        if not isinstance(rows, list) or not start.tzinfo or not end.tzinfo or start > end:
            raise ValueError("Invalid scan window")
        for language in LANGUAGES:
            matches = [row for row in rows if row["ref"] == "refs/heads/main" and row["commit_sha"] == sha
                       and row["analysis_key"] == DEFAULT + ":analyze" and row["tool"]["name"] == "CodeQL"
                       and row["category"] == "/language:" + language
                       and start <= datetime.fromisoformat(row["created_at"]) <= end]
            if len(matches) != 1:
                item = dict(state="AMBIGUOUS" if matches else "MISSING")
            else:
                row = matches[0]
                clean = (row["error"] == row["warning"] == "" and type(row["results_count"]) is int
                         and row["results_count"] == 0 and type(row["rules_count"]) is int
                         and row["rules_count"] > 0 and type(row["id"]) is int and row["id"] > 0)
                item = dict(state="CLEAN" if clean else "REVIEW", id=row["id"])
            report["analyses"][language] = item
        clean_ids = {item["id"] for item in report["analyses"].values() if item["state"] == "CLEAN"}
        if (run["status"] == "completed" and run["conclusion"] == "success"
                and len(clean_ids) == len(LANGUAGES)):
            report["state"] = "VERIFIED"
    if current(read) != sha:
        raise ValueError("Main changed")
    return report


def main():
    try:
        report = inspect()
    except (OSError, subprocess.SubprocessError, KeyError, TypeError, ValueError):
        print(json.dumps(dict(repository=REPO, state="UNKNOWN")))
        return 2
    print(json.dumps(report))
    return 0 if report["state"] == "VERIFIED" else 1


if __name__ == "__main__":
    raise SystemExit(main())
