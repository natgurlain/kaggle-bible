# Day-1 Analog Workflow

Starting a new Kaggle competition is mostly triage: deciding what you can trust locally before spending days training models. This workflow helps you turn the historical guides in Kaggle Bible into a concrete Day-1 plan in roughly **45 minutes**.

Copy the worksheet in [templates/day1-analog-brief.md](../templates/day1-analog-brief.md) and fill each section in order.

## Why analogs matter more than leaderboards

Reading ten winning writeups before building a baseline usually leads to cargo-culting expensive pipelines designed for different compute limits or hidden data quirks. Instead, pick **at most 3 historical analogs** that match your competition's **failure modes**:

- Same **prediction boundary** (repeated entities, chronological cutoff, or unseen groups/prompts).
- Same **metric family** (ranking metric, clipped log loss, rare-positive F1/PR, composite subgroup score).
- Same **evaluation trap** (small public LB, weak/noisy labels, severe train/test shift, or strict inference envelope).

Every historical claim in Kaggle Bible stays separated into source-reported results, reproduced results, and editorial inference. Treat analog ideas as hypotheses to test on your own frozen split — never as guaranteed gains.

## The 45-minute triage sequence

### 1. Lock down the problem and metric (10 minutes)

Fill Section 1 of the brief from the official competition description and evaluation page:

- Identify the exact prediction unit (row, patient, store-day, clip, query-item pair).
- Record the metric formula, direction, and edge cases using the [Metric encyclopedia](/metrics/) (empty masks, probability clipping, ties, or sample weights).
- Note any submission runtime limits or external-data restrictions right away.
- Compare against [When the public leaderboard lies](/guides/when-public-lb-lies/) if the public split is small, placeholder-based, or temporally shifted.

### 2. Design validation before modeling (10 minutes)

Fill Section 2 of the brief:

- Match your CV split to the test boundary using [Validation checks](/practices/validation-checks/).
- Run a quick audit on IDs, repeated entities, and missingness patterns ([Leakage fit boundaries](/practices/leakage-fit-boundaries/)).
- If you want a fast visual refresher on entity overlap, future-to-past leaks, or post-processing traps, experiment in the interactive [Playgrounds](/playgrounds/) (built with synthetic illustrative datasets).

Freeze the fold assignment file to disk before comparing two models.

### 3. Pick 3 analogs and a watchlist (15 minutes)

Run the [Competition advisor](/advisor/) to shortlist published guides matching your modality, metric family, compute budget, and data quirks, browse the [Technique matrix](/techniques/) for cross-guide coverage, or inspect the full [Competition catalog](/competitions/). In Section 4, write down:

1. **Shared structure** (why this analog actually applies).
2. **Key difference** (what changed — dataset size, metric twist, compute era).
3. **First idea to borrow** (small enough to test in Day 1–2).
4. **What did NOT transfer** (explicitly populate Section 6, the Failed-Experiment Watchlist).

Check [What didn’t work](/failed-experiments/) to filter documented dead ends and regressions before spending GPU hours on ideas that already failed under similar conditions.

### 4. Budget compute and ship a boring baseline (10 minutes)

Fill Sections 3, 5, and 7:

- Measure a single-fold pilot before launching full sweeps ([Compute resource planning](/practices/compute-resource-planning/)).
- Plan one leak-free end-to-end submission (`v0-pipe`) with verified format checks ([Submission checks](/practices/submission-checks/)).
- Log every run with exact split, metric, runtime, and keep/drop decision ([Experiment receipts](/practices/experiment-receipts/)).

## Honest evidence checklist

Before moving past Day 3, verify:

- Every reported CV delta is measured on the **same frozen folds** and **same metric implementation**.
- Any post-processing (threshold, clipping, blend weights) is validated out-of-fold rather than cherry-picked in-sample.
- Unknowns remain marked `unknown` rather than estimated optimistically.
- Any analog lesson that failed locally is logged in your watchlist with its exact conditions — that becomes real evidence for your next competition.
