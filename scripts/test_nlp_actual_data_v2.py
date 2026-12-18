"""Unit tests for the duplicate-aware Disaster Tweets v2 runner."""
from __future__ import annotations

import csv
import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "public" / "exercises" / "nlp-actual-data-v2.py"

spec = importlib.util.spec_from_file_location("nlp_actual_data_v2", SCRIPT)
assert spec is not None and spec.loader is not None
v2 = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = v2
spec.loader.exec_module(v2)


def write_csv(path: Path, rows: list[dict[str, str]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["id", "text", "target"])
        writer.writeheader()
        writer.writerows(rows)


def synthetic_rows() -> list[dict[str, str]]:
    """Build a synthetic dataset with exact, normalized, and conflicting-label duplicates."""
    rows: list[dict[str, str]] = []
    # 20 unique positive and 20 unique negative base rows.
    for i in range(20):
        rows.append(
            {
                "id": f"SYNTH-ID-POS-{i:03d}",
                "text": f"wildfire evacuation alert zonealpha{i} SECRET_TEXT_POS_{i}",
                "target": "1",
            }
        )
        rows.append(
            {
                "id": f"SYNTH-ID-NEG-{i:03d}",
                "text": f"concert ticket raffle zonebeta{i} SECRET_TEXT_NEG_{i}",
                "target": "0",
            }
        )
    # Collision group 1: exact duplicate (consistent label=1, 2 rows total).
    rows.append(
        {
            "id": "SYNTH-ID-EXACT-DUP",
            "text": rows[0]["text"],
            "target": "1",
        }
    )
    # Collision group 2: whitespace/case/punctuation-normalized duplicate (consistent label=0, 3 rows total).
    rows.append(
        {
            "id": "SYNTH-ID-NORM-DUP-1",
            "text": "  " + rows[1]["text"].upper() + "!!!  ",
            "target": "0",
        }
    )
    rows.append(
        {
            "id": "SYNTH-ID-NORM-DUP-2",
            "text": rows[1]["text"].replace(" ", "   ") + "??",
            "target": "0",
        }
    )
    # Collision group 3: conflicting-label duplicate (normalized match, labels 1 and 0, 2 rows total).
    rows.append(
        {
            "id": "SYNTH-ID-CONFLICT-DUP",
            "text": rows[2]["text"].upper() + "...",
            "target": "0",
        }
    )
    # Expected audit counts:
    #   raw_row_count = 44
    #   unique_normalized_text_count = 40
    #   collision_group_count = 3 (pos-0, neg-0, pos-1)
    #   conflicting_label_group_count = 1 (pos-1)
    #   Under dedup-drop-conflicts:
    #     rows_dropped = 2 (both rows in pos-1 conflict group)
    #     rows_deduped = 3 (1 extra in pos-0 + 2 extra in neg-0)
    #     evaluated_row_count = 39
    return rows


class NLPActualDataV2Tests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmpdir = tempfile.TemporaryDirectory(prefix="nlp-v2-test-")
        self.addCleanup(self.tmpdir.cleanup)
        self.base = Path(self.tmpdir.name)
        self.rows = synthetic_rows()
        self.csv_path = self.base / "private-synth-train.csv"
        write_csv(self.csv_path, self.rows)

    def _assert_sanitized(self, raw_json: str) -> None:
        forbidden_tokens = [
            "SECRET_TEXT",
            "SYNTH-ID",
            "wildfire",
            "evacuation",
            "concert",
            "raffle",
            "zonealpha",
            "zonebeta",
            "private-synth-train",
            str(self.base),
        ]
        for token in forbidden_tokens:
            self.assertNotIn(token, raw_json, f"Sanitized JSON leaked forbidden token: {token}")

    def _assert_zero_overlap_for_policy(self, policy: v2.DuplicatePolicy) -> None:
        raw_rows = v2.load_training_rows(self.csv_path.read_bytes())
        selected, _ = v2.apply_duplicate_policy(raw_rows, policy)
        folds = v2.build_folds(selected, policy, n_folds=5, seed=17)
        self.assertTrue(v2.assert_valid_folds(selected, folds, 5))
        for val_indices in folds:
            val_set = set(val_indices)
            train_norm = {selected[i].normalized for i in range(len(selected)) if i not in val_set}
            val_norm = {selected[i].normalized for i in val_indices}
            self.assertTrue(train_norm.isdisjoint(val_norm))

    def test_group_policy_counts_zero_overlap_and_sanitization(self) -> None:
        out_path = self.base / "group-out.json"
        completed = subprocess.run(
            [
                sys.executable,
                str(SCRIPT),
                "--input-csv",
                str(self.csv_path),
                "--output-json",
                str(out_path),
                "--duplicate-policy",
                "group",
                "--seed",
                "17",
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertEqual(completed.returncode, 0)
        raw_json = out_path.read_text(encoding="utf-8")
        self._assert_sanitized(raw_json)

        report = json.loads(raw_json)
        self.assertEqual(report["duplicate_policy"], "group")
        self.assertEqual(report["raw_row_count"], 44)
        self.assertEqual(report["unique_normalized_text_count"], 40)
        self.assertEqual(report["collision_group_count"], 3)
        self.assertEqual(report["conflicting_label_group_count"], 1)
        self.assertEqual(report["rows_dropped"], 0)
        self.assertEqual(report["rows_deduped"], 0)
        self.assertEqual(report["evaluated_row_count"], 44)
        self.assertTrue(report["zero_train_val_text_overlap"])
        self.assertEqual(report["script_sha256"], v2.sha256_file(SCRIPT))
        self.assertEqual(report["input_sha256"], v2.sha256_file(self.csv_path))
        self.assertEqual(len(report["fold_sizes"]), 5)
        self.assertEqual(sum(f["validation_size"] for f in report["fold_sizes"]), 44)
        self.assertIn(report["memory_scope"], {"process-peak-rss", "traced-python-allocations"})
        self.assertGreater(report["peak_memory_bytes"], 0)
        self.assertGreaterEqual(report["runtime_seconds"], 0.0)
        for method in ("unigrams", "unigrams-and-pairs"):
            for metric in ("precision", "recall", "f1"):
                self.assertIn("mean", report["summary"][method][metric])
                self.assertIn("std", report["summary"][method][metric])

        self._assert_zero_overlap_for_policy(v2.DuplicatePolicy.GROUP)

    def test_dedup_drop_conflicts_policy_counts_zero_overlap_and_sanitization(self) -> None:
        out_path = self.base / "dedup-out.json"
        completed = subprocess.run(
            [
                sys.executable,
                str(SCRIPT),
                "--input-csv",
                str(self.csv_path),
                "--output-json",
                str(out_path),
                "--duplicate-policy",
                "dedup-drop-conflicts",
                "--seed",
                "17",
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertEqual(completed.returncode, 0)
        raw_json = out_path.read_text(encoding="utf-8")
        self._assert_sanitized(raw_json)

        report = json.loads(raw_json)
        self.assertEqual(report["duplicate_policy"], "dedup-drop-conflicts")
        self.assertEqual(report["raw_row_count"], 44)
        self.assertEqual(report["unique_normalized_text_count"], 40)
        self.assertEqual(report["collision_group_count"], 3)
        self.assertEqual(report["conflicting_label_group_count"], 1)
        self.assertEqual(report["rows_dropped"], 2)
        self.assertEqual(report["rows_deduped"], 3)
        self.assertEqual(report["evaluated_row_count"], 39)
        self.assertTrue(report["zero_train_val_text_overlap"])
        self.assertEqual(sum(f["validation_size"] for f in report["fold_sizes"]), 39)

        self._assert_zero_overlap_for_policy(v2.DuplicatePolicy.DEDUP_DROP_CONFLICTS)

    def test_deterministic_outputs_for_same_seed(self) -> None:
        volatile = {"runtime_seconds", "peak_memory_bytes"}
        for policy in (v2.DuplicatePolicy.GROUP, v2.DuplicatePolicy.DEDUP_DROP_CONFLICTS):
            first = v2.run_v2(self.csv_path, policy=policy, n_folds=5, seed=42)
            second = v2.run_v2(self.csv_path, policy=policy, n_folds=5, seed=42)
            for key in volatile:
                first.pop(key, None)
                second.pop(key, None)
            self.assertEqual(first, second)

    def test_verify_only_mode_emits_audit_without_model_metrics(self) -> None:
        completed = subprocess.run(
            [
                sys.executable,
                str(SCRIPT),
                "--input-csv",
                str(self.csv_path),
                "--duplicate-policy",
                "group",
                "--verify-only",
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        self._assert_sanitized(completed.stdout)
        report = json.loads(completed.stdout)
        self.assertEqual(report["mode"], "verify-only")
        self.assertEqual(report["collision_group_count"], 3)
        self.assertEqual(report["conflicting_label_group_count"], 1)
        self.assertTrue(report["zero_train_val_text_overlap"])
        self.assertNotIn("summary", report)
        self.assertNotIn("folds", report)

    def test_blank_text_and_duplicate_ids_rejected(self) -> None:
        bad_blank = self.base / "blank.csv"
        rows = synthetic_rows()
        rows.append({"id": "SYNTH-ID-BLANK", "text": "!!!   ", "target": "0"})
        write_csv(bad_blank, rows)
        with self.assertRaisesRegex(ValueError, "Blank or token-empty"):
            v2.run_v2(bad_blank, policy=v2.DuplicatePolicy.GROUP)

        bad_dup_id = self.base / "dup-id.csv"
        rows2 = synthetic_rows()
        rows2[-1]["id"] = rows2[0]["id"]
        write_csv(bad_dup_id, rows2)
        with self.assertRaisesRegex(ValueError, "non-empty and unique"):
            v2.run_v2(bad_dup_id, policy=v2.DuplicatePolicy.GROUP)

    def test_private_path_and_no_overwrite_guards_without_leaking_paths(self) -> None:
        repo_dir = self.base / "mock-repo"
        (repo_dir / ".git").mkdir(parents=True)
        public_dir = self.base / "public"
        public_dir.mkdir()
        link_to_public = self.base / "sym-public"
        link_to_public.symlink_to(public_dir, target_is_directory=True)

        for bad_out in (repo_dir / "out.json", public_dir / "out.json", link_to_public / "out.json"):
            res = subprocess.run(
                [
                    sys.executable,
                    str(SCRIPT),
                    "--input-csv",
                    str(self.csv_path),
                    "--output-json",
                    str(bad_out),
                    "--duplicate-policy",
                    "group",
                ],
                capture_output=True,
                text=True,
            )
            self.assertNotEqual(res.returncode, 0)
            combined = res.stdout + res.stderr
            self.assertNotIn(str(self.base), combined)
            self.assertNotIn("mock-repo", combined)
            self.assertFalse(bad_out.exists())

        existing = self.base / "existing.json"
        existing.write_text("{\"keep\": true}\n", encoding="utf-8")
        res = subprocess.run(
            [
                sys.executable,
                str(SCRIPT),
                "--input-csv",
                str(self.csv_path),
                "--output-json",
                str(existing),
                "--duplicate-policy",
                "group",
            ],
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(res.returncode, 0)
        combined = res.stdout + res.stderr
        self.assertIn("already exists", combined)
        self.assertNotIn(str(self.base), combined)
        self.assertEqual(existing.read_text(encoding="utf-8"), "{\"keep\": true}\n")

    def test_malformed_csv_and_single_class_dataset_rejected(self) -> None:
        bad_schema = self.base / "missing-col.csv"
        bad_schema.write_text("id,text\n1,hello world\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "id, text, and target"):
            v2.run_v2(bad_schema, policy=v2.DuplicatePolicy.GROUP)

        bad_target = self.base / "bad-target.csv"
        bad_target.write_text("id,text,target\n1,hello world,2\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "binary 0 or 1"):
            v2.run_v2(bad_target, policy=v2.DuplicatePolicy.GROUP)

        bad_width = self.base / "bad-width.csv"
        bad_width.write_text("id,text,target\n1,hello world,0,extra\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "field count"):
            v2.run_v2(bad_width, policy=v2.DuplicatePolicy.GROUP)

        single_class = self.base / "single-class.csv"
        write_csv(
            single_class,
            [{"id": f"id-{i}", "text": f"unique sample sentence {i}", "target": "1"} for i in range(15)],
        )
        for policy in (v2.DuplicatePolicy.GROUP, v2.DuplicatePolicy.DEDUP_DROP_CONFLICTS):
            for verify_only in (True, False):
                with self.assertRaises(ValueError):
                    v2.run_v2(single_class, policy=policy, verify_only=verify_only)


if __name__ == "__main__":
    unittest.main()
