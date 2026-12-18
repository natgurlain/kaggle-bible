from datetime import date
import csv
import json
import pathlib
import sys
import tempfile
import unittest
from unittest import mock

from scripts.build_competition_inventory import (
    EDITORIAL_FIELDS,
    build_row,
    main,
    read_editorial_overlay,
    read_existing_inventory,
    write_catalog_json,
    write_inventory,
)

OVERLAY_HEADER = ["id", *EDITORIAL_FIELDS]


def write_overlay_file(path: pathlib.Path, rows: list[list[str]]) -> None:
    """Write an editorial overlay CSV with the documented header."""

    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(OVERLAY_HEADER)
        writer.writerows(rows)


def overlay_row(
    competition_id: str = "9120",
    level: str = "2",
    status: str = "published",
    work_order: str = "6",
) -> list[str]:
    return [
        competition_id,
        level,
        status,
        "path",
        work_order,
        "intermediate",
        "home-credit-default-risk",
        "reviewer",
        "2026-09-23",
        "overlay note",
    ]


class BuildCompetitionInventoryTests(unittest.TestCase):
    def test_public_catalog_preserves_evidence_review_receipt(self):
        row = build_row(
            {
                "Id": "9120",
                "Slug": "home-credit-default-risk",
                "Title": "Home Credit Default Risk",
                "EnabledDate": "",
                "DeadlineDate": "",
            },
            date(2026, 9, 23),
        )
        row.update(
            {
                "completeness_level": "2",
                "completeness_label": "evidence-map",
                "editorial_status": "published",
                "guide_slug": "home-credit-default-risk",
                "reviewed_by": "GPT-6 Luna Max",
                "reviewed_at": "2026-09-23",
            }
        )
        with tempfile.TemporaryDirectory() as directory:
            output = pathlib.Path(directory) / "catalog.json"
            write_catalog_json(output, [row])
            published = json.loads(output.read_text(encoding="utf-8"))[0]

        self.assertEqual(published["reviewed_by"], "GPT-6 Luna Max")
        self.assertEqual(published["reviewed_at"], "2026-09-23")

    def test_catalog_json_includes_extended_fields_and_title_fallback(self):
        row = build_row(
            {
                "Id": "42",
                "Slug": "empty-title-comp",
                "Title": "Non-empty",
                "HasKernels": "True",
                "RewardType": "USD",
                "RewardQuantity": "50000",
                "NumPrizes": "3",
                "TotalTeams": "1234",
                "EnabledDate": "",
                "DeadlineDate": "",
            },
            date(2026, 9, 23),
        )
        row["title"] = "   "
        with tempfile.TemporaryDirectory() as directory:
            output = pathlib.Path(directory) / "catalog.json"
            write_catalog_json(output, [row])
            published = json.loads(output.read_text(encoding="utf-8"))[0]

        self.assertEqual(published["title"], "empty-title-comp")
        self.assertEqual(published["total_teams"], "1234")
        self.assertEqual(published["reward_type"], "USD")
        self.assertEqual(published["reward_quantity"], "50000")
        self.assertEqual(published["num_prizes"], "3")
        self.assertEqual(published["has_public_notebooks"], "True")

    def test_catalog_only_writes_only_catalog_json(self):
        row = build_row(
            {
                "Id": "9120",
                "Slug": "home-credit-default-risk",
                "Title": "Home Credit",
                "TotalTeams": "7198",
                "RewardType": "USD",
                "RewardQuantity": "70000",
                "NumPrizes": "5",
                "HasKernels": "True",
                "EnabledDate": "",
                "DeadlineDate": "",
            },
            date(2026, 9, 23),
        )
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            inventory_path = root / "inventory.csv"
            write_inventory(inventory_path, [row])
            original_csv = inventory_path.read_bytes()
            overlay_path = root / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row(competition_id="9120")])
            catalog_path = root / "catalog.json"
            argv = [
                "build_competition_inventory.py",
                "--existing-inventory", str(inventory_path),
                "--editorial-overlay", str(overlay_path),
                "--catalog-only",
                "--catalog-json-output", str(catalog_path),
            ]
            with mock.patch.object(sys, "argv", argv):
                exit_code = main()

            self.assertEqual(exit_code, 0)
            self.assertEqual(inventory_path.read_bytes(), original_csv)
            self.assertFalse((root / "manifest.json").exists())
            catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
            self.assertEqual(len(catalog), 1)
            self.assertEqual(catalog[0]["guide_slug"], "home-credit-default-risk")
            self.assertEqual(catalog[0]["total_teams"], "7198")
            self.assertEqual(catalog[0]["has_public_notebooks"], "True")

    def test_catalog_only_rejects_missing_catalog_output_and_manifest(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            for extra in ([], ["--catalog-json-output", str(root / "c.json"), "--manifest", str(root / "m.json")]):
                argv = [
                    "build_competition_inventory.py",
                    "--existing-inventory", str(root / "inventory.csv"),
                    "--catalog-only",
                    *extra,
                ]
                with mock.patch.object(sys, "argv", argv):
                    with self.assertRaises(SystemExit) as caught:
                        main()
                self.assertEqual(caught.exception.code, 2)

    def test_missing_source_title_falls_back_to_stable_slug(self):
        row = build_row(
            {
                "Id": "123",
                "Slug": "untitled-competition",
                "Title": "",
                "EnabledDate": "",
                "DeadlineDate": "",
            },
            date(2026, 9, 23),
        )

        self.assertEqual(row["title"], "untitled-competition")

    def test_overlay_refresh_uses_tracked_inventory_and_resets_sparse_rows(self):
        home_credit = build_row(
            {"Id": "9120", "Slug": "home-credit-default-risk", "Title": "Home Credit", "EnabledDate": "", "DeadlineDate": ""},
            date(2026, 9, 23),
        )
        m5 = build_row(
            {"Id": "18599", "Slug": "m5-forecasting-accuracy", "Title": "M5", "EnabledDate": "", "DeadlineDate": ""},
            date(2026, 9, 23),
        )
        home_credit.update({"completeness_level": "3", "editorial_status": "published", "guide_slug": "stale-guide"})
        overlay = {
            "9120": {
                "completeness_level": "2",
                "editorial_status": "published",
                "priority": "path",
                "work_order": "6",
                "learning_path_stage": "intermediate",
                "guide_slug": "home-credit-default-risk",
                "reviewed_by": "GPT-6 Luna Max",
                "reviewed_at": "2026-09-23",
                "notes": "Pilot evidence map",
            }
        }
        self.assertEqual(set(overlay["9120"]), set(EDITORIAL_FIELDS))

        with tempfile.TemporaryDirectory() as directory:
            inventory = pathlib.Path(directory) / "inventory.csv"
            write_inventory(inventory, [home_credit, m5])
            refreshed = read_existing_inventory(inventory, overlay)

        self.assertEqual(refreshed[0]["completeness_level"], "2")
        self.assertEqual(refreshed[0]["guide_slug"], "home-credit-default-risk")
        self.assertEqual(refreshed[1]["completeness_level"], "1")
        self.assertEqual(refreshed[1]["editorial_status"], "unstarted")


class EditorialOverlayParsingTests(unittest.TestCase):
    def test_overlay_accepts_well_formed_rows(self):
        with tempfile.TemporaryDirectory() as directory:
            overlay_path = pathlib.Path(directory) / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row()])
            overlay = read_editorial_overlay(overlay_path)

        self.assertEqual(overlay["9120"]["completeness_level"], "2")
        self.assertEqual(overlay["9120"]["editorial_status"], "published")
        self.assertEqual(overlay["9120"]["work_order"], "6")

    def test_overlay_rejects_rows_with_extra_fields(self):
        with tempfile.TemporaryDirectory() as directory:
            overlay_path = pathlib.Path(directory) / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row() + ["stray-column"]])
            with self.assertRaises(ValueError) as caught:
                read_editorial_overlay(overlay_path)

        message = str(caught.exception)
        self.assertIn("9120", message)
        self.assertIn("1 extra field", message)
        self.assertIn("10 header columns", message)

    def test_overlay_rejects_duplicate_ids(self):
        with tempfile.TemporaryDirectory() as directory:
            overlay_path = pathlib.Path(directory) / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row(), overlay_row()])
            with self.assertRaises(ValueError) as caught:
                read_editorial_overlay(overlay_path)

        self.assertIn("Duplicate editorial overlay Id: 9120", str(caught.exception))

    def test_overlay_rejects_invalid_level(self):
        with tempfile.TemporaryDirectory() as directory:
            overlay_path = pathlib.Path(directory) / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row(level="4")])
            with self.assertRaises(ValueError) as caught:
                read_editorial_overlay(overlay_path)

        self.assertIn("Invalid completeness level for 9120: '4'", str(caught.exception))

    def test_overlay_rejects_invalid_status(self):
        with tempfile.TemporaryDirectory() as directory:
            overlay_path = pathlib.Path(directory) / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row(status="shipped")])
            with self.assertRaises(ValueError) as caught:
                read_editorial_overlay(overlay_path)

        self.assertIn("Invalid editorial status for 9120: 'shipped'", str(caught.exception))

    def test_overlay_rejects_invalid_work_order(self):
        with tempfile.TemporaryDirectory() as directory:
            overlay_path = pathlib.Path(directory) / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row(work_order="first")])
            with self.assertRaises(ValueError) as caught:
                read_editorial_overlay(overlay_path)

        self.assertIn("Invalid work order for 9120: 'first'", str(caught.exception))


class UnknownOverlayIdsTests(unittest.TestCase):
    def test_unknown_overlay_ids_fail_the_build(self):
        home_credit = build_row(
            {"Id": "9120", "Slug": "home-credit-default-risk", "Title": "Home Credit", "EnabledDate": "", "DeadlineDate": ""},
            date(2026, 9, 23),
        )
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            inventory_path = root / "inventory.csv"
            write_inventory(inventory_path, [home_credit])
            overlay_path = root / "overlay.csv"
            write_overlay_file(overlay_path, [overlay_row(competition_id="99999")])
            argv = [
                "build_competition_inventory.py",
                "--existing-inventory", str(inventory_path),
                "--snapshot-date", "2026-09-22",
                "--editorial-overlay", str(overlay_path),
                "--source-version", "2322",
                "--source-updated-at", "2026-09-22T07:59:00.503Z",
                "--manifest", str(root / "manifest.json"),
                "--output", str(root / "regenerated.csv"),
                "--catalog-json-output", str(root / "catalog.json"),
            ]
            with mock.patch.object(sys, "argv", argv):
                with self.assertRaises(ValueError) as caught:
                    main()

            self.assertIn("unknown competition IDs", str(caught.exception))
            self.assertIn("99999", str(caught.exception))
            # Issue #179(e): this existence assertion must run while the
            # TemporaryDirectory still exists. Outside the context the
            # directory is deleted, so exists() was vacuously False and the
            # assertion proved nothing.
            self.assertFalse((root / "regenerated.csv").exists())


if __name__ == "__main__":
    unittest.main()
