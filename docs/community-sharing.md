# Lesson-sharing drafts

These concise drafts have not been posted or sent. The first three describe existing generated-fixture lessons (not completed actual-data projects, historical reproductions or learner outcomes); the four launch drafts below highlight published, reviewed competition guides. Before any later publication, check the live links and the community's rules. No community contact is authorized by these drafts.

## Titanic: keep the comparison inside the folds

Try Kaggle Bible's Titanic passenger-rule lesson: compare sex-majority with sex-and-class-majority on the same training-only folds. The generated fixture teaches the validation workflow; it is not a Titanic competition result. Help us check setup with a sanitized success or failure report.

Lesson: https://kaggle-bible.vercel.app/exercises/#exercise-titanic-group-rules

Task: https://kaggle-bible.vercel.app/contribute/#titanic-report-a-fixture-setup-failure-or-successful-run

Live project: https://kaggle-bible.vercel.app/

GitHub project task: https://github.com/natgurlain/kaggle-bible/issues/67 — closed; its actual-data package is published and verified for one recorded run ([titanic-actual-data](https://kaggle-bible.vercel.app/exercises/#exercise-titanic-actual-data)). The fixture task above keeps its report history; a fixture report does not replace the actual-data receipt.

## Disaster Tweets: explain the error, not just the score

What changes when a text baseline adds adjacent word pairs? Kaggle Bible keeps the same folds and fits vocabulary inside training. Its generated-template lesson retains the neutral result and recorded errors; it does not establish real tweet quality. Contribute one precise error explanation.

Lesson: https://kaggle-bible.vercel.app/exercises/#exercise-nlp-word-pairs

Task: https://kaggle-bible.vercel.app/contribute/#disaster-tweets-explain-one-recorded-text-error

Live project: https://kaggle-bible.vercel.app/

GitHub project task: https://github.com/natgurlain/kaggle-bible/issues/71

## M5: make the forecast boundary explicit

Before trying a forecasting model, trace what one forecast origin can see. Kaggle Bible's generated M5 teaching fixture compares seasonal-naive with a fixed four-week averaging change across rolling origins. Its unweighted mean absolute error is not competition WRMSSE. Help audit one origin and preserve a worse result.

Lesson: https://kaggle-bible.vercel.app/exercises/#exercise-m5-rolling-origin

Task: https://kaggle-bible.vercel.app/contribute/#m5-audit-one-forecast-origin

Live project: https://kaggle-bible.vercel.app/

GitHub project task: https://github.com/natgurlain/kaggle-bible/issues/72

## Launch drafts for published guides (unsent)

These four insight-led drafts have **not** been posted or sent. They highlight published, reviewed competition guides rather than generated fixtures. Before posting anywhere, verify every live URL and follow the target community's self-promotion rules.

### 1. Hull Tactical Market Prediction — Kaggle Discussions / r/kaggle / Hacker News

- **Hook:** When market signals are faint and the metric is a penalized Sharpe ratio, portfolio construction (volatility targeting and binary exposure scaling) can dominate raw return forecasting — and walk-forward validation exposes overfitting that random splits hide.
- **Draft (adapt length per channel):**
  > We put together a source-backed evidence map of **Hull Tactical Market Prediction** comparing how top approaches converted faint daily S&P 500 return signals into bounded allocations under a penalized-Sharpe metric. It separates what's actually verified in write-ups from what's missing, flags validation/leakage risks around walk-forward splits, and links directly to primary sources. If you competed or spot a missing ablation or metric detail, corrections are welcome via GitHub issue.
  >
  > Guide: https://kaggle-bible.vercel.app/competitions/hull-tactical-market-prediction/
  > Contribute: https://kaggle-bible.vercel.app/contribute/
- **Channel fit:**
  - *Kaggle Discussions:* keep to the competition forum or General; lead with the penalized-Sharpe / volatility-targeting trade-off and invite corrections from participants.
  - *r/kaggle:* emphasize walk-forward validation vs. random splits and link the guide plus the open correction form.
  - *Hacker News:* frame around evaluating faint financial signals under risk-adjusted metrics without cherry-picking backtests (avoid promotional language).

### 2. LMSYS Chatbot Arena — Kaggle Discussions / r/kaggle / Hacker News

- **Hook:** Under a 9-hour T4 inference cap, winning LLM-era preference prediction hinged on response-order symmetry (avoiding A/B position bias), prompt-grouped cross-validation, and keeping training-vs-inference compute honest.
- **Draft:**
  > We published a reviewed Level 3 guide on **LMSYS Chatbot Arena Human Preference Predictions**. It breaks down how documented teams fine-tuned open LLMs as three-way preference classifiers within a 9-hour T4 limit, why prompt-grouped CV and fold-scheme comparability matter before comparing two reported scores, and where the write-ups leave gaps (including multi-GPU A100 training budgets that don't fit a single T4). Unverified claims and missing ablations stay marked explicitly.
  >
  > Guide: https://kaggle-bible.vercel.app/competitions/lmsys-chatbot-arena/
  > Related practice (fold comparability): https://kaggle-bible.vercel.app/practices/fold-scheme-comparability/
- **Channel fit:**
  - *Kaggle Discussions:* focus on prompt-grouped CV and score comparability across write-ups.
  - *r/kaggle:* highlight the gap between training compute and T4 inference notebooks.
  - *Hacker News:* position as a case study in rigorous preference-evaluation engineering rather than LLM hype.

### 3. Weak-Label Audio: Birdsong, RFCx, and BirdCLEF+ 2026 — Kaggle Discussions / r/kaggle / Hacker News

- **Hook:** In Birdsong (2020) and RFCx (2021), weak or sparse labels plus soundscape shift broke local validation and forced teams to align selection directly with the official metric — whereas BirdCLEF+ 2026 shipped expert-labeled soundscapes that gave the 1st-place team a stable tuning signal alongside distillation and capped noisy-student self-training.
- **Draft:**
  > We mapped three bioacoustics competitions side by side in Kaggle Bible: **Cornell Birdsong Recognition** (2020; micro-F1, local CV diverged from LB), **RFCx Species Audio Detection** (2021; sparse labels, row-wise ranking metric with masked BCE and noisy-student pseudo-labels), and **BirdCLEF+ 2026** (expert-labeled soundscapes providing a stable tuning signal for Perch v2 distillation, capped noisy-student self-training, and weighted ensembles under ROC AUC). Reading them together shows both what happens when local validation stops being informative and how labeled soundscapes change the iteration loop.
  >
  > Birdsong (Level 3): https://kaggle-bible.vercel.app/competitions/birdsong-recognition/
  > RFCx (Level 3): https://kaggle-bible.vercel.app/competitions/rfcx-species-audio-detection/
  > BirdCLEF+ 2026 (Level 2): https://kaggle-bible.vercel.app/competitions/birdclef-2026/
  > Practice: https://kaggle-bible.vercel.app/practices/sparse-label-metric-alignment/
- **Channel fit:**
  - *Kaggle Discussions:* post in Audio/Bioacoustics threads; invite BirdCLEF+ 2026 participants to flag missing write-ups or ablations.
  - *r/kaggle:* emphasize the recurring pattern across years (2020 → 2026) and link the practice guide.
  - *Hacker News:* lead with real-world weak-label distribution shift in bioacoustics and why validation failure is a first-class engineering problem.

### 4. Home Credit Default Risk — Kaggle Discussions / r/kaggle / Hacker News

- **Hook:** Relational tabular ML is won and lost on leak-free history aggregations, customer-keyed validation, and honest compute budgeting — not blindly tuning one tree model.
- **Draft:**
  > We published a Level 3 guide on **Home Credit Default Risk** tracing two ranked credit-risk solutions across multi-table history aggregation, out-of-fold meta-features, rank-normalized ensembling, and the exact places where the original reports omit split recipes or hardware details. If you remember the 12th-place split configuration or have an isolated ablation to link, we'd love a pointer on GitHub.
  >
  > Guide: https://kaggle-bible.vercel.app/competitions/home-credit-default-risk/
  > Open source task: https://kaggle-bible.vercel.app/contribute/#home-credit-locate-the-twelfth-place-split-recipe
- **Channel fit:**
  - *Kaggle Discussions:* great fit for practitioners learning relational tabular pipelines; highlight the exact open gap in the 12th-place split recipe.
  - *r/kaggle:* frame as a practical guide to entity-keyed validation and avoiding leakage across joined tables.
  - *Hacker News:* angle around evidence hygiene — documenting what winning ML write-ups *actually* prove vs. omit.

## Refresh after an actual-data release

An unassigned maintainer should refresh only the affected fixture draft after an exact-head reviewed actual-data release is available on its live route. Replace the fixture scope only when a published actual-data receipt supports the new wording, link the precise package/diagnostic and corresponding task, and retain this file's history. Keep historical rank reproduction and reader comprehension separate; do not add measured resource claims from an unrelated fixture. The reviewer must check lesson availability, evidence scope, caveats and links. Until then, the three fixture drafts above remain fixture-scoped while the four launch drafts cover published guides.
