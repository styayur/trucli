# SPDX-License-Identifier: AGPL-3.0-only
"""Offline coverage checks. No GitHub credentials required."""
import unittest

import verify_codeql as codeql


class DefaultScans(unittest.TestCase):
    def setUp(self):
        self.sha = "a" * 40
        self.run = dict(id=42, run_attempt=1, path=codeql.DEFAULT, head_branch="main", head_sha=self.sha,
                        run_started_at="2026-12-01T00:00:00Z", updated_at="2026-12-01T00:05:00Z",
                        status="completed", conclusion="success")
        self.runs = dict(total_count=1, workflow_runs=[self.run])
        self.rows = [dict(id=i, ref="refs/heads/main", commit_sha=self.sha, tool={"name": "CodeQL"},
                          category="/language:" + name, analysis_key=codeql.DEFAULT + ":analyze",
                          error="", warning="", rules_count=50, results_count=0, created_at="2026-12-01T00:04:00Z")
                     for i, name in enumerate(codeql.LANGUAGES, 1)]

    def read(self, path):
        if path == "":
            return dict(id=1431300746, full_name=codeql.REPO, default_branch="main", private=False)
        if path == "/branches/main":
            return dict(commit=dict(sha=self.sha))
        if path.startswith("/actions/runs?"):
            return self.runs
        self.assertTrue(path.startswith("/code-scanning/analyses?"))
        return self.rows

    def test_all_categories_and_successful_run_required(self):
        self.assertEqual(codeql.inspect(self.read)["state"], "VERIFIED")
        self.run["conclusion"] = "failure"
        self.assertEqual(codeql.inspect(self.read)["state"], "INCOMPLETE")
        self.run.update(path=".github/workflows/codeql.yml", conclusion="success")
        self.assertIsNone(codeql.inspect(self.read)["run"])

    def test_previous_upload_or_pr_cannot_fill_rust_gap(self):
        rust = self.rows.pop()
        self.rows.extend([dict(rust, commit_sha="b" * 40), dict(rust, ref="refs/pull/1/head"),
                          dict(rust, created_at="2026-11-30T00:00:00Z"), dict(rust, analysis_key="other")])
        report = codeql.inspect(self.read)
        self.assertEqual(report["state"], "INCOMPLETE")
        self.assertEqual(report["analyses"]["rust"]["state"], "MISSING")

    def test_errors_findings_and_conflicts_block_verification(self):
        for change in (dict(error="failed"), dict(warning="incomplete"), dict(rules_count=0),
                       dict(results_count=1), dict(results_count=False)):
            with self.subTest(change=change):
                original = self.rows[-1]
                self.rows[-1] = dict(original, **change)
                self.assertEqual(codeql.inspect(self.read)["analyses"]["rust"]["state"], "REVIEW")
                self.rows[-1] = original
        self.rows.append(self.rows[-1])
        self.assertEqual(codeql.inspect(self.read)["analyses"]["rust"]["state"], "AMBIGUOUS")

    def test_stale_head_and_truncation_are_unknown(self):
        def moving(path):
            if path.startswith("/code-scanning/"):
                self.sha = "c" * 40
            return self.read(path)

        with self.assertRaisesRegex(ValueError, "Main changed"):
            codeql.inspect(moving)
        self.runs["total_count"] += 1
        with self.assertRaisesRegex(ValueError, "truncated"):
            codeql.inspect(self.read)
