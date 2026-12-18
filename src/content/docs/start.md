---
title: Start here
description: A practical loop for using Kaggle Bible before, during, and after a competition.
---

Kaggle Bible is organized around decisions. Read just enough evidence to choose a validation design, a first baseline, and the next experiment you can afford.

## Your first loop

1. Start with [Titanic in the learning path](/path/#lesson-titanic), then House Prices and Disaster Tweets. Digit is an optional vision branch; M5 adds time-based forecasting. Follow the current readiness label before using a project start link.
2. Read the outcome and prerequisites, then the problem, metric and validation sections. A generated teaching fixture's receipt is not a competition-data result. Actual-data projects require authorized inputs and their own reviewed execution evidence.
3. Run the pinned baseline and one change on the same declared split, seed and input scope. Record both methods' per-split results and the measurement limits; runtime and completion time for another input remain unknown.
4. Inspect a diagnostic and explain why the change helped, hurt or remains inconclusive, plus one limit of the split or data. A worse metric is valid; positive gain or leaderboard rank is not required to advance.
5. Keep your own notes and choose the next available path step only after that explanation. There is no login or saved progress. [Guide-only and pending study](/path/#optional-future-study) are separate from runnable lessons.

## Read evidence labels carefully

- **Source-reported** means the claim appears in a linked write-up, notebook, discussion, or official competition material.
- **Reproduced** means the result was rerun by a contributor with enough detail to describe the environment and evaluation.
- **Editorial interpretation** means a documented synthesis by Kaggle Bible; it should point to the underlying evidence and state its limits.

If a guide does not say how a result was obtained, treat it as a lead rather than a dependable benchmark.

## Choose the right depth

Level 1 is enough to discover competitions and decide whether one fits your goal. Level 2 helps you form hypotheses from several sources. Level 3 is the reference page to revisit while implementing a solution.

Start with the [catalog](/competitions/) when you need a broad search. Start with [best practices](/practices/) when you already have a competition and need to diagnose an experiment.

## Ready-to-adapt tabular starter

When starting your own binary classification competition, download this modular baseline kit:

- [tabular-gbdt-starter.py](/exercises/tabular-gbdt-starter.py) — inside-fold preprocessing, `StratifiedKFold` or `StratifiedGroupKFold`, `HistGradientBoostingClassifier` (optional `--backend lightgbm`), OOF AUC/log-loss, permutation importance, and submission checks
- [tabular-gbdt-starter.ipynb](/exercises/tabular-gbdt-starter.ipynb) — minimal notebook wrapper (nbformat 4)
- [tabular-gbdt-starter-requirements.txt](/exercises/tabular-gbdt-starter-requirements.txt) — pinned-family dependencies

*Starter template — bring your own Kaggle CSV; not a verified execution receipt.*
