# Competition inventory

The repository tracks the full public competition set represented by the official [Meta Kaggle](https://www.kaggle.com/datasets/kaggle/meta-kaggle) snapshot used to generate [data/competition-inventory.csv](../data/competition-inventory.csv). The snapshot is version `2322`, updated `2026-09-22`, and was generated from `Competitions.csv` on that date. The [manifest](../data/competition-inventory.manifest.json) records the row count and output checksum. The sparse editorial overlay is [data/competition-editorial.csv](../data/competition-editorial.csv); it marks the competitions queued for the learning path and preserves review progress across inventory refreshes.

“All competitions” means all distinct competition records present in that named official snapshot. Kaggle says Meta Kaggle is a filtered and transformed public activity dataset rather than a complete database dump. Therefore this is a reproducible historical inventory with a defined boundary, not a claim that it includes every private, deleted, or otherwise omitted platform record. The live [Kaggle competitions page](https://www.kaggle.com/competitions?group=all) remains the source for current discovery.

The generated CSV deliberately excludes long overview, rules, and dataset-description fields. Those fields can contain embedded Markdown, change independently, and make the repository unnecessarily large. The inventory keeps the stable reference, basic discovery metadata, lifecycle state, metric, public activity flags, and editorial tracking fields needed to work through competitions one by one.

## Current coverage state

Every imported row starts at **Level 1 — Catalog** with `editorial_status=unstarted`. That is intentional: importing a competition record does not mean we have read and verified its competition page or analyzed a solution. The requirements for earning Levels 2 and 3 are in [coverage levels](coverage-levels.md).

The inventory is a work queue, not a promise that every competition should eventually receive a full guide. We will process it in priority batches, preserve the complete catalog, and record why a candidate is deferred or blocked.

## Regeneration

For a new source snapshot, download the official `Competitions.csv` from the Meta Kaggle version recorded above and use `--source`:

```bash
python3 scripts/build_competition_inventory.py \
  --source /path/to/Competitions.csv \
  --snapshot-date 2026-09-22 \
  --editorial-overlay data/competition-editorial.csv \
  --source-version 2322 \
  --source-updated-at 2026-09-22T07:59:00.503Z \
  --manifest data/competition-inventory.manifest.json \
  --output data/competition-inventory.csv \
  --catalog-json-output public/data/competition-catalog.json
```

The generator uses Python’s standard library, handles embedded newlines and NUL bytes in the source export, rejects duplicate IDs/slugs, sorts by enabled date and ID, and initializes every row to Level 1. The optional JSON output contains the fields needed by the public catalog, including evidence-review metadata. A published Level 2+ guide link requires valid evidence-review metadata and must match the inventory row's Meta Kaggle ID, Kaggle slug, and guide slug. The overlay is sparse: rows absent from it stay at Level 1 / `unstarted`; rows in it carry the explicit editorial state into the generated CSV and JSON. Unknown IDs, invalid levels, duplicate overlay rows, and invalid work orders fail the build.

For editorial-state changes against the current snapshot, do not download Meta Kaggle again. Reapply the overlay to the checked-in inventory and regenerate the tracked CSV and manifest:

```bash
python3 scripts/build_competition_inventory.py \
  --existing-inventory data/competition-inventory.csv \
  --snapshot-date 2026-09-22 \
  --editorial-overlay data/competition-editorial.csv \
  --source-version 2322 \
  --source-updated-at 2026-09-22T07:59:00.503Z \
  --manifest data/competition-inventory.manifest.json \
  --output data/competition-inventory.csv
```

The derived website asset `public/data/competition-catalog.json` is gitignored and generated on demand from `data/competition-inventory.csv` and `data/competition-editorial.csv` using the zero-dependency Node script (aliased as `gen:catalog` and run automatically before `dev`, `start`, `build`, `check`, and `test:content`):

```bash
node scripts/generate-catalog-json.mjs
```

For parity checks against the Python generator, `scripts/build_competition_inventory.py` also supports `--catalog-only` (reading `--existing-inventory` and `--editorial-overlay` and writing only `--catalog-json-output` without rewriting the CSV or manifest). `scripts/generate-catalog-json.test.mjs` verifies row-for-row, key-for-key equality between the two generators.

## Fields

`id` and `slug` identify the Kaggle record. If the source snapshot has no title, the inventory and built catalog use the stable slug as its display title rather than leaving a blank card. `record_state` is derived from enabled/deadline dates at the snapshot date. `metric_direction` is derived from Kaggle’s evaluation metadata. Counts and reward fields are source metadata and may be blank or platform-specific. `completeness_level`, `completeness_label`, `editorial_status`, `priority`, `work_order`, `learning_path_stage`, `guide_slug`, evidence-review fields, and `notes` are Kaggle Bible fields. `work_order` is an editorial sequence, not a ranking of competitions. Work order 22 was never used: the sequence runs 1-21 and then 23-27, so 22 is a historical gap rather than a reserved slot.

## Field decision records

Decisions from the 12,296-row verification on 2026-12-07, kept here so future refreshes do not silently reverse them:

- **No `host_name` column.** The source export does carry a `HostName` column, but Kaggle leaves it empty for every competition — it was empty for all 12,296 rows of snapshot 2322 — and no repository consumer reads it (the catalog JSON fields never included it). The generator therefore dropped the column instead of tracking an always-empty field or inventing host data. If a future source snapshot populates `HostName`, re-add the field to `OUTPUT_FIELDS` and `build_row` in that refresh PR and regenerate.
- **Two placeholder-era `enabled_at` rows are kept.** Id 31017 (`natural-language-processing-with-e-commerce-data`, enabled `2000-01-01T00:00:00Z`) and id 17374 (`csep546-aut19-kc2`, enabled `2001-07-01T00:00:00Z`) carry enabled dates that predate the platform. They are genuine Community-competition records — real deadlines (2021-09-27 and 2019-12-03), metrics, and participation counts — so they stay in the inventory; only the source `EnabledDate` is a placeholder. `record_state` is derived from the deadline, so both are correctly `closed`, and the row count stays 12,296. Neither id appears in the editorial overlay.

The CSV is intentionally useful for sorting and filtering, but it is not evidence for a solution claim. Competition pages, official rules, write-ups, code, and reproduced artifacts must be registered as sources before editorial claims are published.
