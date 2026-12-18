# Day-1 Analog Brief Template

Copy this worksheet into your competition repo or notes on Day 1 before writing complex models. Leave unknowns blank or write `unknown` — never invent numbers.

- **Competition:** `REPLACE_TITLE` (`REPLACE_URL`)
- **Date started:** `YYYY-MM-DD`
- **Deadline:** `YYYY-MM-DD`
- **Time budget (hours/week):** `REPLACE`
- **Working repo / branch:** `REPLACE`

---

## 1. Problem & Metric

| Field | Answer |
| --- | --- |
| Prediction unit (row/entity/time-step) | |
| Target column(s) & type | |
| Primary task & modality | |
| Official metric name | |
| Direction (maximize / minimize) | |
| Metric edge cases (empty masks, clipping, zero division, ties, weights) | |
| Submission format & exact ID/column constraints | |
| Inference / runtime / external-data rules | |
| Train vs. test structural differences | |
| Public LB split size & suspected trust level (high / medium / low / unknown) | |

**Metric sanity check:** Write down what a constant dummy prediction scores locally and what `0.001` improvement means in task terms (if known).

- Dummy baseline score (local CV): `unknown`
- Meaning of a small metric delta: `unknown`

---

## 2. Validation Design & Leakage Checklist

**Planned CV scheme:** `REPLACE` (e.g., `StratifiedKFold`, `StratifiedGroupKFold`, `GroupKFold`, expanding walk-forward + embargo)

- **Why this matches the hidden test boundary:**
- **Grouping key (if any):** `none` / `column_name`
- **Temporal cutoff or embargo gap (if any):** `none` / `duration_or_rows`
- **Seed / fold artifact path:**

Check every item before trusting any CV improvement:

- [ ] Splits created once and frozen to disk for fair model comparison.
- [ ] Zero forbidden entity overlap between train and validation folds.
- [ ] Zero future-to-past timestamps or centered rolling windows (`shift(-k)`, `center=True`).
- [ ] Scaling, imputation, TF-IDF, PCA, target encoding, and resampling fit **strictly inside each training fold**.
- [ ] Feature selection, blend weights, and threshold tuning validated out-of-fold / nested — never reported solely in-sample.
- [ ] Missingness, duplicates, and ID-column distributions audited between train and test.
- [ ] Local CV vs. Public LB direction check scheduled for the first two submissions only.

---

## 3. Hardware & Compute Budget

Separate local experimentation cost from final inference / submission runtime envelopes.

| Resource | Available | Measured pilot cost | Planned budget cap |
| --- | --- | --- | --- |
| CPU / RAM | | | |
| GPU / VRAM | | | |
| Disk / cache | | | |
| Submission notebook runtime limit | | | |
| External API / cloud budget (if allowed) | | | |

**Single-fold pilot rule:** Run 1 fold (or a representative stratified slice) and record wall-clock time + peak memory before committing to full multi-fold training.

---

## 4. Closest 3 Historical Analogs

Select up to 3 published guides from the [Competition catalog](/competitions/) that share the same validation boundary, metric family, or data shift — not just the same modality.

| # | Analog competition | Earned level | Shared structure | Key difference | First idea to test | What did NOT transfer / caveat |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

---

## 5. Day-1 Baseline Plan

Goal: one clean, leak-free, end-to-end submission on frozen folds before adding complexity.

- **Baseline model:** (e.g., Ridge / LogisticRegression / small LightGBM / tiny pretrained backbone)
- **Feature set v0:**
- **Preprocessing pipeline:**
- **Expected wall-clock time (1 fold / full CV):**
- **Hypothesis:**
- **Validation command / receipt location:**
- **Submission check verified:** schema, row count, ID alignment, NaN/Inf check, prediction distribution vs. train target
- **Stop condition:** (when to stop tuning v0 and move to error analysis)

### Experiment Receipt Log (Starter)

| Run ID | Change | Split / Folds | Local CV (mean ± std) | Public LB | Runtime | Decision (keep / drop) | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `v0-dummy` | Constant / trivial baseline | | | | | baseline | |
| `v0-pipe` | First leak-free model | | | | | | |

---

## 6. Failed-Experiment Watchlist

Record techniques from historical analogs or forums that look tempting but often fail or waste budget under this problem's conditions.

| Tempting idea | Why it failed in analog / source | Condition in THIS competition | Cheap disconfirming test |
| --- | --- | --- | --- |
| | | | |
| | | | |
| | | | |

---

## 7. First-72-Hours Schedule

| Window | Concrete deliverable | Done? |
| --- | --- | --- |
| **Hours 0–2** | Read official rules, metric, and data description; fill Sections 1–4; check disk/GPU limits | [ ] |
| **Hours 2–6** | Run EDA for IDs, duplicates, missingness, target distribution, and train/test shifts; freeze CV folds | [ ] |
| **Day 1 end** | Submit `v0-pipe` valid end-to-end submission; record first experiment receipt and timing pilot | [ ] |
| **Day 2** | Error analysis on worst validation slices; test 1 high-leverage feature family ablation on frozen folds | [ ] |
| **Day 3** | Re-check leakage boundaries; test 1 genuinely diverse second model family; update Failed-Experiment Watchlist | [ ] |

---

*Workflow guide: [Day-1 Analog Workflow](../docs/day1-analog-workflow.md).*
