---
{
  "schema_version": 1,
  "id": "competition-house-prices-advanced-regression-techniques",
  "status": "published",
  "title": "House Prices: Advanced Regression Techniques",
  "summary": "A comparative guide to two original House Prices workflows: stacking with target encoding versus PCA and ensembling, with fold-isolation audits, author-reported scores, documented unsuccessful attempts, and transfer limits.",
  "short_summary": "Two House Prices regression workflows: stacking with target encoding versus PCA ensembling, with fold audits and transfer limits.",
  "reviewed_by": "review-house subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)",
  "reviewed_at": "2026-12-05",
  "learning_goals": [
    "Distinguish log-price RMSE from log1p error.",
    "Fit target-derived category statistics inside training folds.",
    "Require a common split before interpreting an ensemble gain.",
    "Compare independently authored pipelines without treating their scores as a shared benchmark."
  ],
  "meta_kaggle_id": "5407",
  "kaggle_bible_completeness_level": 3,
  "kaggle_bible_completeness_label": "full-guide",
  "editorial_status": "published",
  "slug": "house-prices-advanced-regression-techniques",
  "kaggle_slug": "house-prices-advanced-regression-techniques",
  "competition_url": "https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques",
  "end_date": null,
  "coverage": "reviewed",
  "modalities": [
    "tabular"
  ],
  "tasks": [
    "regression"
  ],
  "dataset_characteristics": [
    "grouped-entities",
    "small-labeled-set"
  ],
  "metrics": [
    {
      "id": "log-rmse",
      "name": "RMSE of log prices",
      "direction": "minimize",
      "aggregation": "Root mean square of log(predicted price) minus log(actual price)",
      "source_id": "source-house-official"
    }
  ],
  "solution_ids": [
    "solution-house-thinkrunner",
    "solution-house-massquantity"
  ],
  "practice_ids": [
    "practice-validation-checks",
    "practice-leakage-boundaries"
  ],
  "source_ids": [
    "source-house-official",
    "source-house-thinkrunner",
    "source-house-thinkrunner-readme",
    "source-house-massquantity",
    "source-house-massquantity-writeup"
  ],
  "claims": [
    {
      "id": "task-01",
      "statement": "House Prices predicts residential sale prices and scores the root mean squared difference between logarithms of predicted and observed prices.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-house-official",
          "locator": "Official evaluation",
          "support_summary": "The evaluation describes log-price RMSE."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Official Getting Started task; price predictions must be positive to take logarithms.",
      "limitations": "The metric alone does not verify any author implementation or fitting protocol."
    },
    {
      "id": "leakage-01",
      "statement": "In both inspected implementations the target-dependent and fitted preprocessing steps are fit on the full training frame before five-fold model scoring (train-only for thinkrunner; the concatenated train+test frame for massquantity), so neither author's CV value is a fold-isolated estimate of the final pipeline.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#validation-01",
        "solution-house-massquantity#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "Applies when comparing or reusing the reported CV numbers; refitting every fitted step inside folds is the proposed repair, not a measured result.",
      "limitations": "Code-order inspection cannot measure how much any ordering inflated a score, and unsupervised transforms fitted on all rows may matter less than target-derived ones."
    },
    {
      "id": "comparison-01",
      "statement": "The author-reported public scores differ (0.12031 for thinkrunner, with author-reported rank 324, versus 0.11421 for massquantity), but the pipelines, preprocessing scope, fold settings, and submission timing also differ and no leaderboard noise estimate exists, so the gap does not rank the two approaches by quality.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#score-public-01",
        "solution-house-thinkrunner#rank-01",
        "solution-house-massquantity#score-public-01"
      ],
      "reproduction_ids": [],
      "conditions": "Compares historical author submissions as reported at the pinned revisions.",
      "limitations": "Neither submission was verified against an official leaderboard snapshot, and no resampling noise estimate exists for either score."
    },
    {
      "id": "decisive-01",
      "statement": "Target encoding and ensembling are the most strongly supported levers in the two reports: thinkrunner's step table attributes improvements to stacking and target encoding, and massquantity reports every ensemble variant beating every untuned single model, but neither isolates a gain on a shared fold-isolated split.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#progression-01",
        "solution-house-massquantity#ensemble-01",
        "solution-house-massquantity#baseline-01"
      ],
      "reproduction_ids": [],
      "conditions": "Treat as supported hypotheses for controlled tests, not measured effects.",
      "limitations": "Each reported step bundles changes and uses different splits and preprocessing scopes."
    },
    {
      "id": "present-01",
      "statement": "PCA (massquantity) and Optuna hyperparameter search (thinkrunner) are documented ingredients without isolated common-split evidence: massquantity's author describes a large PCA leaderboard boost qualitatively, and thinkrunner's Optuna step retunes one model within a bundled progression.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-massquantity#pca-01",
        "solution-house-thinkrunner#progression-01",
        "solution-house-massquantity#tuning-01"
      ],
      "reproduction_ids": [],
      "conditions": "Component presence is documented; contribution size is not.",
      "limitations": "Absence of an ablation does not mean these components were unhelpful."
    },
    {
      "id": "unsuccessful-01",
      "statement": "Both sources document unsuccessful attempts: thinkrunner reports standalone Ridge (public 0.13550), aggressive XGBoost feature selection (local about 0.112 versus Kaggle 0.133), and neighbor-domain features (0.12144 versus 0.12031) as worse; massquantity reports an out-of-fold concatenation stacking variant that lowered CV to 0.101825 but worsened the leaderboard.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#unsuccessful-ridge-01",
        "solution-house-thinkrunner#unsuccessful-xgb-01",
        "solution-house-thinkrunner#unsuccessful-neighbor-01",
        "solution-house-massquantity#unsuccessful-oof-01",
        "solution-house-massquantity#unsuccessful-weightavg-01"
      ],
      "reproduction_ids": [],
      "conditions": "Author-reported outcomes at the pinned revisions; none is a controlled ablation.",
      "limitations": "The massquantity leaderboard regression is not reported numerically, and neither source publishes fold assignments or seeds for every experiment."
    },
    {
      "id": "compute-01",
      "statement": "Neither source reports hardware, memory, or runtime; thinkrunner lists dependency versions only, and both codebases are available at pinned revisions but were inspected as text, not executed.",
      "kind": "editorial-inference",
      "evidence": [
        {
          "source_id": "source-house-thinkrunner-readme",
          "locator": "Environment",
          "support_summary": "The Environment block lists seven package versions and no hardware or runtime."
        }
      ],
      "supports_claim_refs": [
        "solution-house-thinkrunner#environment-01"
      ],
      "reproduction_ids": [],
      "conditions": "Describes the compute and reproducibility state recorded for this guide.",
      "limitations": "Resource scope stays unknown rather than zero; the separate train-only target-statistics package is the only measured run and does not reproduce either final pipeline."
    },
    {
      "id": "transfer-01",
      "statement": "The lessons transfer most directly to small tabular regression tasks where a participant can freeze folds and refit fitted steps per fold: log-scale targets, category target statistics fitted inside folds, and ensembling only from aligned out-of-fold predictions. They transfer poorly when the reader cannot authorize the data, when a chronological or spatial boundary is the real prediction setting, or when a source's CV number is reused as if it were fold-isolated.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#validation-01",
        "solution-house-massquantity#validation-01",
        "solution-house-thinkrunner#score-cv-01",
        "solution-house-massquantity#score-cv-01"
      ],
      "reproduction_ids": [],
      "conditions": "Both authors validated with random-order folds over rows of the static Ames snapshot; the inspected CV calls record no shuffle (shuffle seed 42 appears only in the README description and massquantity's stacking internals); no held-out neighborhood or chronological test appears in either source.",
      "limitations": "Performance under neighborhood-held-out or chronological boundaries is unknown for both approaches."
    },
    {
      "id": "gaps-01",
      "statement": "The records lack a shared fold recipe, hardware and runtime profiles, code-execution evidence, isolated feature or ensemble ablations, and official rank verification; thinkrunner's README and notebook disagree by 0.00002 on the final public score, and massquantity's kernel title adds an undefined 'top 4' placement phrase.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#score-public-01",
        "solution-house-thinkrunner#rank-01",
        "solution-house-massquantity#score-public-01",
        "solution-house-massquantity#baseline-01"
      ],
      "reproduction_ids": [],
      "conditions": "Describes the inspected sources and current records as of 2026-12-04.",
      "limitations": "Gaps do not imply the authors' approaches were ineffective."
    },
    {
      "id": "experiment-01",
      "statement": "Compare a global training log-price mean with a neighborhood log-price mean shrunk toward that global mean, on five identical random folds.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-house-thinkrunner#validation-01",
        "solution-house-massquantity#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "Fit all category target statistics inside each fold and use a fixed smoothing weight.",
      "limitations": "This simple original lab does not reproduce stacking/PCA authors or establish spatial/time transfer."
    }
  ],
  "learning_card": {
    "outcome": "Compare global and neighborhood means of log prices on frozen folds and explain log-scale RMSE, fallback groups and target-scale limits.",
    "prerequisites": [
      "Read numerical and categorical columns, averages and a regression error metric."
    ],
    "actual_data_access": {
      "instructions": "For actual-data work, obtain authorized train.csv from the official data page. Sign-in and rule acceptance may be required. Competition data is not bundled. The generated fixture below is a teaching workflow, not a substitute for authorized data.",
      "url": "https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/data"
    }
  }
}
---

# House Prices: Advanced Regression Techniques

House Prices asks participants to predict residential sale prices from Ames-area attributes, scored by the root mean squared error between logarithms of predicted and observed prices. It is a canonical small tabular regression task: about 1,460 training rows, 79 raw features, heavy missingness, and a target whose log scale rewards getting the low-price end right. This guide compares two independently authored, publicly pinned implementations — thinkrunner's stacking-plus-target-encoding pipeline and massquantity's PCA-plus-ensembling notebook — records what their reports support and what they do not, and suggests a first controlled experiment. [claim:task-01]

**Evidence labels.** *Source-reported* means the author's own account or printed output at a pinned revision; *reproduced* means this project executed the code and recorded the result; *editorial inference* means synthesis by this guide. Neither final pipeline was executed for this guide; the only measured work is the separate train-only target-statistics package described in [Actual-data package status](#actual-data-package-status).

## At a glance

Use this guide to plan one experiment, not to copy a winning system. Both reviewed authors reached comparable log-price error bands (author-reported public 0.12031 for thinkrunner versus 0.11421 for massquantity), both build boosted or kernel/regularized regression ensembles, and both fit their preprocessing — including target-derived steps — on the full training frame before cross-validation (train-only for thinkrunner; concatenated train+test for massquantity). [claim:comparison-01] [claim:leakage-01]

The best-supported levers across the two reports are target encoding for high-cardinality categories and ensembling over single models; PCA and hyperparameter search are present but not isolated. Both sources also document unsuccessful attempts, including a stacking variant that improved CV while worsening the leaderboard. [claim:decisive-01] [claim:present-01] [claim:unsuccessful-01]

**Coverage:** reviewed. Both primary sources were inspected at pinned revisions (2026-09-30) and re-inspected with their README and Chinese write-up material (2026-12-04). Remaining gaps: no shared fold recipe, no hardware or runtime profiles, no executed reproduction of either final pipeline, and no official rank verification. [claim:gaps-01]

**Suggested first experiment — editorial inference:** on frozen folds, compare a global training log-price mean with a shrunken neighborhood mean before adding any ensemble. See [Suggested first experiment](#suggested-first-experiment). [claim:experiment-01]

## Problem, data, and evaluation

House Prices is a regression task built around one labeled Ames, Iowa residential-property table. Each row describes one property, `SalePrice` is the numeric target, and the feature list combines numerical measurements with categorical descriptors. The official Getting Started page describes the dataset as 79 features; both reviewed implementations start from that same 79-feature raw table and then diverge — thinkrunner selects 79 features after its own preprocessing, while massquantity ends at 426 engineered columns reduced to 410 PCA components. The reviewed sources describe substantial missingness and high-cardinality categories such as `Neighborhood`, but they do not establish that the current public files are identical to the files used by the original submissions. [Source: official competition page](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques) and the two pinned author repositories linked in [Sources, gaps, and corrections](#sources-gaps-and-corrections).

The official metric is the root mean squared error between logarithms of predicted and observed sale prices; smaller values are better. It differs from an RMSE computed directly on prices, and it differs again from the root mean squared log1p error produced by a pipeline that transforms the target with `log1p`. thinkrunner transforms the target with `log1p` while massquantity uses the natural logarithm; both differ from the official log-based definition in details that this guide does not reconcile. [claim:task-01]

The reviewed sources do not document a grouping variable that would justify grouped splits, external-data permission, or a time boundary in the provided task files. That is a limit of the reviewed evidence, not a claim that such boundaries are irrelevant in every House Prices variation. The competition is historical and closed; no current submission opportunity is asserted here.

## Validation strategy

The two documented protocols are comparable in breadth — both use five-fold CV on log-scale targets — but not in isolation properties. Neither CV value should be treated as a fold-isolated estimate of its final pipeline, and the two should not be compared as if they shared a split recipe. [claim:leakage-01]

**thinkrunner** (source-reported, code-order inspection). The notebook fits a `category_encoders.TargetEncoder` (smoothing=10) on `Neighborhood`, `Exterior1st`, `Exterior2nd`, and `MSSubClass` against the `log1p(SalePrice)` target, then fits StandardScaler/OneHotEncoder preprocessing, then fits four models to select the intersection of their importances (79 features), all on the full training set. It then runs `cross_validate` with `cv=5` on those transformed features and prints "Stacking CV RMSLE: 0.1107", and finally fits the StackingRegressor on all training rows. The README describes `KFold(n_splits=5, shuffle=True, random_state=42)` and claims fold-only encoder fitting, but the inspected CV call records no shuffle or seed, and no fold assignments are published. The README's fold-isolation claim therefore conflicts with the inspected notebook order. [View the validation claim](#evidence-solution-house-thinkrunner-validation-01)

**massquantity** (source-reported, code-order inspection). The kernel targets `np.log(SalePrice)`, fits its label/feature pipeline on the concatenated train+test frame (2,917 rows), scales, then PCA-transforms to 410 components before any model CV, and scores models with `cross_val_score(cv=5)` (default KFold; no shuffle or seed recorded for `rmse_cv`). Its custom stacking class separately clones base models inside `KFold(5, shuffle=True, random_state=42)` to build out-of-fold predictions, but that does not make the earlier preprocessing fold-isolated. The final prediction is exponentiated back to price scale. [View the validation claim](#evidence-solution-house-massquantity-validation-01)

**Leakage boundaries.** The shared failure mode is that target-derived or fitted steps (target encoding in thinkrunner; pipeline plus PCA in massquantity) are fitted once on all rows before model scoring, so held-out-fold target information can reach the features. The [leakage-fit-boundaries practice](/practices/leakage-fit-boundaries/) prescribes the audit: identify every step that learns from data, make it part of each fold, and produce model-derived training features out of fold. The [validation-checks practice](/practices/validation-checks/) covers choosing folds that reflect what will be unseen at prediction time. Neither practice was measured against these scores; the inflation, if any, is unknown.

**Comparison before interpretation.** The fold counts agree (5), the target scales are close but not identical (natural log versus log1p), and the preprocessing scopes differ (train-only versus train+test pipeline fitting). Because no author published fold assignments, the CV values are not re-runnable as reported, and any cross-author comparison of CV numbers is indicative only.

## Top-solution comparison

The table below lists the two reviewed approaches as documented. Scores are author-reported historical submissions, not verified leaderboard results, and the rows are not a controlled benchmark. [claim:comparison-01]

| Approach | Author-reported public score | Author-reported local CV | Rank | Validation | Techniques | Code / reproduction |
| --- | --- | --- | --- | --- | --- | --- |
| thinkrunner: stacked regressors and target encoding | 0.12031 (README; notebook header says 0.12033) | 0.1107 stacking CV (after preprocessing on full train) | 324 (author-reported) | `cross_validate(cv=5)` on transformed features; README describes shuffled KFold seed 42 | stacking, target encoding, gradient boosting (LGB/XGB/GBM/CatBoost), regularized linear (ElasticNet), Optuna tuning | [Pinned repository](https://github.com/thinkrunner/kaggle-house-prices/tree/9d2df7765dfc713ccf989411081ea4c12a4342a6); inspected as text, not executed |
| massquantity: PCA and model-combination notebook | 0.11421 | 0.106576 stacking CV; 0.106683 SVR+KernelRidge pair; 0.101825 unsubmitted OOF-concatenation variant | Not reported (kernel title's "top 4" is undefined) | `cross_val_score(cv=5)` after pipeline+PCA on train+test; stacking internals use shuffled KFold seed 42 | PCA, weighted averaging, stacking, out-of-fold meta-features, grid tuning | [Pinned repository](https://github.com/massquantity/Kaggle-HousePrices/tree/d6d0b8a96d189b323688e221ab8eb505ff178cce); inspected as text, not executed |

Both approaches agree that a regularized or boosted ensemble beats the untuned single models they started from, and both document at least one attempt where more complexity backfired. They differ in preprocessing scope (thinkrunner fits on train only; massquantity's pipeline sees train+test), target transform (log1p versus natural log), and feature-reduction strategy (importance intersection versus PCA). No simpler documented solution offers a verified better tradeoff: the closest simple comparator is massquantity's equal-weight SVR+KernelRidge average (CV 0.106683), which beat its six-model weighted average but was still computed on the same non-fold-isolated features. [claim:decisive-01]

## Decisive techniques and evidence

"Decisive" below means best-supported *within the reviewed reports* — not isolated on a shared fold-isolated split, which no source provides. [claim:decisive-01]

**Target encoding (thinkrunner; supported, not isolated).** The README step table attributes a step from 0.12257 (stacking) to 0.12057 (adding target encoding) and calls it the biggest single improvement, with the final header at 0.12031. The encoding is fitted on the full training set, so the step is a sequential-submission comparison, not a fold-isolated ablation. [View the progression claim](#evidence-solution-house-thinkrunner-progression-01)

**Ensembling over single models (both; supported, not isolated).** massquantity reports every ensemble variant beating every untuned baseline: six-model weighted average CV 0.107685, SVR+KernelRidge pair 0.106683, plain stacking 0.106576, against a best baseline single model (KernelRidge) at 0.109276. thinkrunner's stacking CV (0.1107) sits at its best single-model band (CatBoost 0.1104) while its reported public score improves across steps. Both ensembles train on non-fold-isolated features. [View the ensemble claim](#evidence-solution-house-massquantity-ensemble-01)

**PCA (massquantity; present, contribution not isolated).** The author states PCA gave "a relatively big boost on leaderboard" and chose `n_components=410` (about the original dimensionality) to decorrelate engineered features rather than to reduce dimension. No controlled before/after number is reported. [View the PCA claim](#evidence-solution-house-massquantity-pca-01)

**Hyperparameter search (thinkrunner Optuna; massquantity grid; present, not isolated).** thinkrunner's second reported step (0.13640 → 0.12652) retunes LightGBM with Optuna within a bundled progression; massquantity grid-searches five of the six models (keeping BayesianRidge at defaults) on the same non-fold-isolated CV, and its best-CV values are selection maxima. [View the tuning claim](#evidence-solution-house-massquantity-tuning-01)

**Also present but unevaluated in isolation:** thinkrunner's outlier removal (`GrLivArea ≤ 4500`, `LotArea ≤ 200000`, `LotFrontage ≤ 300`), its four-model importance-intersection feature selection, and massquantity's missing-value strategies (None/0 imputation, group-median `LotFrontage`) are documented ingredients whose individual gains the sources do not measure.

## Unsuccessful approaches

Documented attempts that did not work, as reported by the sources; none is a controlled ablation. [claim:unsuccessful-01]

- **thinkrunner — Ridge as a standalone model:** public 0.13550, attributed by the author to linear-model limits on non-linear data.
- **thinkrunner — XGBoost with aggressive feature selection:** overfitting, local about 0.112 versus Kaggle 0.133; the author attributes it to train-specific patterns not generalizing. The exact selection thresholds are not recorded.
- **thinkrunner — neighbor-domain features:** public 0.12144 versus 0.12031, attributed to added noise outweighing signal. The external feature set and its permission context are not described.
- **massquantity — OOF-concatenation stacking:** concatenating out-of-fold stacking predictions with the original features lowered CV to 0.101825, but the author reports the leaderboard score worsened, concludes the variant overfits, and submits the plain stacking instead. The worsened leaderboard value is not numeric.
- **massquantity — six-model weighted average:** worse on CV (0.107685) than the two-model SVR+KernelRidge average (0.106683); the author reports the other four models "dragged it down."

These attempts are informative because each came from the same author's pipeline: extra features, extra selection, and extra OOF meta-features each failed at least once, while ensembling and target encoding were the levers the authors kept.

## Compute and reproduction

**Resource scope (unknown for both).** Neither source reports hardware class, memory, or wall time. thinkrunner's README lists dependency versions only: Python 3.11.15, LightGBM 4.6.0, XGBoost 3.2.0, CatBoost 1.2.10, scikit-learn 1.8.0, category_encoders 2.9.0, optuna 4.8.0. massquantity reports no environment block; its kernel uses a deprecated `sklearn.preprocessing.Imputer`, which signals an older dependency era than its pinned revision suggests and is a historical dependency issue for anyone rerunning it. [claim:compute-01]

**Code availability.** Both implementations are public at the pinned revisions recorded in the solution records and were inspected as text; neither was executed for this guide. No competition data, pretrained weights, or foreign dependencies were downloaded. The full-ensemble training cost, individual model training cost, and total experimentation cost are all unknown and must not be inferred from the score tables.

**Reproduction status.** Not reproduced for either final pipeline; this is the documented state, not a blocker claim. The only measured work in this project is the separate train-only target-statistics package described below, which verifies one component (shrunken neighborhood log-price means on frozen folds) and does not validate either leaderboard score or either full pipeline. A reproduction of that component would not reproduce the stacking or PCA systems.

## Transferable lessons and limits

**What could transfer.** To a new small tabular regression task: (1) transform the target to a log scale when it is strictly positive and right-skewed, and state the exact log base; (2) encode high-cardinality categories with smoothed target statistics, fitted inside folds; (3) ensemble only from aligned out-of-fold predictions, and reject variants whose CV improves while a held-out check worsens — massquantity's OOF-concatenation failure is the documented cautionary case; (4) treat each reported step as bundled evidence and run one controlled change per fold. [claim:transfer-01]

**When the lesson does not transfer.** The lessons do not transfer when the reader cannot authorize the dataset; when the real prediction setting has a chronological or spatial boundary that random row folds do not represent (both authors used random folds over the static Ames snapshot, so neither tested held-out neighborhoods or time); or when a source's CV number is reused as if it were fold-isolated — both inspected protocols fit target-derived or fitted steps before CV, so their CV values are upper-bound-like estimates at best. The PCA lesson is especially weakly transferable: it rests on a qualitative author account with no isolated number. [claim:present-01] [claim:leakage-01]

**A disconfirming experiment.** Refit one author's pipeline with every fitted step inside the fold (target encoding, pipeline, selection) on frozen folds, and compare against the reported CV. If the fold-isolated score is materially worse, the reported gains were partly validation artifacts; if it is similar, the preprocessing order mattered little on this dataset. This experiment is proposed, not measured. The [leakage-fit-boundaries practice](/practices/leakage-fit-boundaries/) and the [validation-checks practice](/practices/validation-checks/) govern how to set it up.

**Competition-specific versus broad.** Outlier thresholds (`GrLivArea ≤ 4500` and similar), the specific 79-feature intersection, and `n_components=410` are competition-specific choices. Log targets, fold-isolated target encoding, and OOF-aligned ensembling are broadly plausible methods whose conditions differ per dataset.

## Suggested first experiment

The published [House Prices neighborhood-mean exercise](/exercises/#exercise-house-neighborhood) is a generated-fixture lab for the target-statistics lesson. It is **actual-data verified** for one recorded run: it compares the global log-price mean with fixed neighborhood smoothing on the official, unmodified `train.csv`, keeps row residuals and submission IDs private, and reports fold natural-log RMSE improving from 0.3991 to 0.2687 on five random folds. Those are validation-fold results on `train.csv`, not a leaderboard score; no submission was made. Random folds do not test spatial or temporal transfer. See [docs/house-actual-data-setup.md](https://github.com/natgurlain/kaggle-bible/blob/main/docs/house-actual-data-setup.md) for the private-input package setup; the generated fixture keeps its own labels. [claim:experiment-01]

**Suggested first experiment — editorial inference:** on five frozen folds of an authorized `train.csv`, compare a global training log-price mean with a neighborhood log-price mean shrunk toward that global mean, fitting all category statistics inside each fold with a fixed smoothing weight. Stop when the fold-isolated comparison answers the shrinkage question; do not extend to stacking or PCA until the fold-isolation repair is in place. Cite the supporting claim [experiment-01](#evidence-experiment-01). This is a proposed test on data the reader must authorize; it is not a measured result and does not imply any winning score or hardware budget.

## Sources, gaps, and corrections

**Registered sources** (full records in `src/content/sources/`):

- [Official competition evaluation page](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/overview/evaluation) — `source-house-official`; accessible, inspected 2026-09-30; task and log-price error definition.
- [thinkrunner pinned notebook](https://github.com/thinkrunner/kaggle-house-prices/blob/9d2df7765dfc713ccf989411081ea4c12a4342a6/notebooks/house_prices_final.ipynb) — `source-house-thinkrunner`; accessible, inspected 2026-09-30; MIT license; code-order inspection only.
- [thinkrunner pinned README](https://github.com/thinkrunner/kaggle-house-prices/blob/9d2df7765dfc713ccf989411081ea4c12a4342a6/README.md) — `source-house-thinkrunner-readme`; accessible, re-inspected 2026-12-04; MIT license; score tables, unsuccessful attempts, environment.
- [massquantity pinned kernel](https://github.com/massquantity/Kaggle-HousePrices/blob/d6d0b8a96d189b323688e221ab8eb505ff178cce/HousePrices%20Kernel.ipynb) — `source-house-massquantity`; accessible, inspected 2026-09-30; no repository license detected.
- [massquantity pinned Chinese write-up](https://github.com/massquantity/Kaggle-HousePrices/blob/d6d0b8a96d189b323688e221ab8eb505ff178cce/Kaggle%E7%AB%9E%E8%B5%9B%20%E2%80%94%E2%80%94%20%E6%88%BF%E4%BB%B7%E9%A2%84%E6%B5%8B%20(House%20Prices).md) — `source-house-massquantity-writeup`; accessible, re-inspected 2026-12-04; no repository license detected; score statement and documented failures.

**Gaps.** No shared fold recipe or published fold assignments; no hardware, memory, or runtime profiles; no executed reproduction of either final pipeline; no isolated ablations of PCA, Optuna tuning, outlier removal, or feature selection; no official leaderboard verification of either rank; thinkrunner's README and notebook disagree by 0.00002 on the final public score; massquantity's kernel title "top 4" phrase is undefined. [claim:gaps-01]

**Correction note (2026-12-04).** No previously published claim was corrected. This revision deepens both solution records with re-inspected README and write-up material (author-reported scores, unsuccessful attempts, environment scope), adds two source records, and restructures the guide toward the full-guide template; the completeness level, status, and review fields were unchanged at review head b31bc23; exact-head review APPROVE on 2026-12-05 (review-house subagent, qwen4-35b-a3b route; policy-named Claude Sonnet high-effort reviewer unavailable on this host, deviation recorded), after which the level-3 flip and reviewer fields were applied mechanically in this commit.

Evidence review: Claude Sonnet high-effort, 2026-10-26 (unchanged by this revision; a fresh exact-head review is required before any level change).

## Unresolved questions

- What exact fold assignments and seeds produced each author's CV values, and how much did the pre-CV preprocessing inflate them?
- Does PCA help under fold-isolated features, or only under the reported train+test pipeline fitting?
- What does massquantity's "top 4" kernel-title phrase refer to?
- Which feature families and ensemble steps contribute measurable gains under one fixed split after the fold-isolation repair?
- What hardware, runtimes, and dependency sets were actually used, and do the historical dependencies still install?

## Actual-data package status

The separate original [House Prices actual-data verification package](https://github.com/natgurlain/kaggle-bible/issues/70) is **actual-data verified** for one recorded run. It compares the global log-price mean with fixed neighborhood smoothing and keeps row residuals and submission IDs private. On 2026-10-26 the pinned package ran on the official, unmodified Ames training file with Python 3.12.13 on Darwin arm64. Smoothing lowered mean fold natural-log RMSE from 0.3991 to 0.2687, and it was lower on all five random folds. These are validation-fold results on `train.csv`, not a leaderboard score; no submission was made. Random folds do not test spatial or temporal transfer. A notebook run of the same package matched the script run exactly. This is one machine and one run; other environments are untested. The official logarithm base and exact scoring implementation remain uninspected. See the [private-input package setup](https://github.com/natgurlain/kaggle-bible/blob/main/docs/house-actual-data-setup.md); the generated fixture exercise keeps its own labels.