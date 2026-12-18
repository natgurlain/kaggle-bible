---
{
  "schema_version": 1,
  "status": "published",
  "reviewed_by": "review-titanic subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)",
  "reviewed_at": "2026-12-05",
  "id": "competition-titanic",
  "meta_kaggle_id": "3136",
  "title": "Titanic: a first validation loop",
  "summary": "Compare two independent author tutorials on validation protocol, techniques, and reported results, then run one small train-only group-rule experiment.",
  "short_summary": "Two Titanic tabular tutorials compared on validation, techniques, and reported scores, plus a train-only group-rule experiment.",
  "learning_goals": [
    "Build a baseline before choosing a model family.",
    "Distinguish accuracy, ROC AUC and model-selection evidence.",
    "Keep transformations and group decisions inside each training split."
  ],
  "kaggle_bible_completeness_level": 3,
  "kaggle_bible_completeness_label": "full-guide",
  "editorial_status": "published",
  "slug": "titanic",
  "kaggle_slug": "titanic",
  "competition_url": "https://www.kaggle.com/competitions/titanic",
  "end_date": null,
  "coverage": "reviewed",
  "modalities": [
    "tabular"
  ],
  "tasks": [
    "binary-classification"
  ],
  "dataset_characteristics": [
    "small-labeled-set",
    "grouped-entities"
  ],
  "metrics": [
    {
      "id": "accuracy",
      "name": "Accuracy",
      "direction": "maximize",
      "aggregation": "Fraction of correct binary survival labels",
      "source_id": "source-titanic-official"
    }
  ],
  "solution_ids": [
    "solution-titanic-agconti",
    "solution-titanic-wehrley"
  ],
  "practice_ids": [
    "practice-validation-checks",
    "practice-model-comparison"
  ],
  "source_ids": [
    "source-titanic-official",
    "source-titanic-agconti",
    "source-titanic-wehrley"
  ],
  "claims": [
    {
      "id": "task-01",
      "statement": "Titanic asks for binary survival predictions and evaluates the proportion of correct predictions.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-titanic-official",
          "locator": "Evaluation; submission format",
          "support_summary": "The official task uses survival labels and accuracy."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Official Getting Started task.",
      "limitations": "This does not certify a historical author score, rank or future competition availability."
    },
    {
      "id": "data-01",
      "statement": "The two tutorials treat missingness differently on the same training file: Conti's notebook drops every row with a missing value before fitting (712 of the original 891 observations remain), while Wehrley reports roughly 20 percent of Age and well above 70 percent of cabin numbers missing and imputes or engineers around them instead of dropping rows.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-titanic-agconti",
          "locator": "Data Handling dropna cell; Logistic Regression summary (No. Observations: 712)",
          "support_summary": "Conti's cleaned frame holds 712 observations after removing rows with any missing value."
        },
        {
          "source_id": "source-titanic-wehrley",
          "locator": "Data Munging; missmap commentary",
          "support_summary": "Wehrley states roughly 20 percent of Age and well above 70 percent of cabins are missing, and imputes rather than drops."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Both statements describe the pinned tutorials' own handling of the historical training file.",
      "limitations": "Neither author quantifies the effect of the choice on a held-out result; the 891-row count comes from the notebook's displayed summary."
    },
    {
      "id": "validation-contrast-01",
      "statement": "The tutorials are not comparable score-for-score: Conti's inspected evaluation is an in-sample fit plus a shuffled 90/10 holdout for the SVM demonstration, while Wehrley compares four model families on one stratified holdout and repeated 10-fold CV chosen by ROC AUC; neither evaluates against the official accuracy metric on a shared split.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-agconti#validation-01",
        "solution-titanic-agconti#logit-01",
        "solution-titanic-wehrley#validation-01",
        "solution-titanic-wehrley#results-01",
        "solution-titanic-wehrley#holdout-01"
      ],
      "reproduction_ids": [],
      "conditions": "Synthesis of the two pinned sources at the revisions registered in source_ids; it contrasts documented protocols, not measured performance.",
      "limitations": "Neither pipeline was executed; the contrast says what each source documents, not which protocol produces better predictions."
    },
    {
      "id": "reported-results-01",
      "statement": "The only competition-metric numbers in the reviewed sources are Wehrley's author-reported public-leaderboard accuracy values (0.77990 for his logistic-regression submission and 0.79426 for his best model, both as of late January 2014); Conti's single reported score is labeled RMSE (0.77033) and does not use the official accuracy metric, so no shared leaderboard comparison exists.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-wehrley#lb-01",
        "solution-titanic-wehrley#holdout-01",
        "solution-titanic-agconti#kaggle-score-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial reading of the registered source-reported claims; values are author-reported, not verified against Kaggle records.",
      "limitations": "The 2014 public values do not describe final private results, current rules, or any later competition state."
    },
    {
      "id": "decisive-01",
      "statement": "The best-supported lesson in the reviewed sources is validation discipline, not a model family: both tutorials run their key preprocessing before any split, and Wehrley's own shared-split comparison places the four families within a narrow holdout-accuracy band (0.8023 to 0.8249) with the author stating none is significantly better.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-wehrley#holdout-01",
        "solution-titanic-wehrley#preprocessing-01",
        "solution-titanic-agconti#cleaning-01",
        "solution-titanic-agconti#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "Applies when a small tabular classification task has one fixed training file and multiple candidate model families.",
      "limitations": "The holdout is small and author-processed; no ablation isolates any single feature or family gain, and the band does not rank models for other data."
    },
    {
      "id": "present-01",
      "statement": "Specific model variants are present but unproven in these sources: Conti's three SVM kernels and random forest and Wehrley's tuned ada, random forest and radial-SVM configurations are demonstrated or tuned, but neither source isolates a gain from any family on the official accuracy metric with a shared split.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-agconti#approach-01",
        "solution-titanic-wehrley#approach-01",
        "solution-titanic-wehrley#results-01",
        "solution-titanic-wehrley#holdout-01"
      ],
      "reproduction_ids": [],
      "conditions": "Distinguishes techniques that appear in a source from techniques with an isolated measured effect.",
      "limitations": "Presence here does not mean the techniques fail; it means the reviewed sources do not measure an isolated effect."
    },
    {
      "id": "unsuccessful-survey-01",
      "statement": "The reviewed sources document three unsuccessful or abandoned directions: Wehrley's Boat.dibs replacement (no deviance improvement) and his withdrawal of the Deck and Side features, and Conti's in-sample random-forest result that he interpreted as missing the data's structure.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-wehrley#unsuccessful-01",
        "solution-titanic-wehrley#unsuccessful-02",
        "solution-titanic-agconti#rf-01"
      ],
      "reproduction_ids": [],
      "conditions": "These are the only documented failures in the two registered author sources.",
      "limitations": "Documented absence of failures elsewhere does not mean other attempts succeeded; Conti's forest was scored in-sample only, which is a protocol limit as much as a result."
    },
    {
      "id": "compute-01",
      "statement": "Neither source establishes resource scope: both solution records keep hardware, memory, and runtime unknown, and the only compute hints are Conti's warning that certain SVM feature pairs 'could take over an hour to calculate' and Wehrley's very small training frame (about 714 rows per fold).",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-agconti#compute-note-01",
        "solution-titanic-wehrley#results-01"
      ],
      "reproduction_ids": [],
      "conditions": "Resource statements are limited to what the pinned sources contain.",
      "limitations": "No measured runtime, memory peak, or hardware class is available for either source, so no compute recommendation follows from them."
    },
    {
      "id": "transfer-01",
      "statement": "The transferable lesson is procedural: fit imputations, feature constructions, and model choices inside each training fold, compare model families on one frozen split with one recorded metric, and treat an in-sample or differently labeled score as no evidence of generalization; it does not transfer as a claim that any reviewed model family beats another, and the 2014 leaderboard values do not describe current competition rules or private splits.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-wehrley#preprocessing-01",
        "solution-titanic-wehrley#holdout-01",
        "solution-titanic-agconti#validation-01",
        "solution-titanic-agconti#kaggle-score-01"
      ],
      "reproduction_ids": [],
      "conditions": "The procedural lesson applies to small tabular classification tasks with a fixed training file and a stated prediction boundary.",
      "limitations": "Single-competition evidence cannot establish a universal rule; family-grouped transfer, temporal drift, and post-2014 rule changes are not covered."
    },
    {
      "id": "experiment-01",
      "statement": "Compare a sex-group majority baseline with a sex-and-passenger-class group rule on the same five stratified folds, fitting group decisions only on training rows.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-titanic-agconti#validation-01",
        "solution-titanic-wehrley#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "This is an original bounded teaching design with fixed seed and splits, rather than either author implementation.",
      "limitations": "Generated teaching passengers cannot establish performance on Titanic, and random stratification does not protect family groups."
    }
  ],
  "learning_card": {
    "outcome": "Compare passenger group rules on fixed stratified folds and explain why family overlap can limit the accuracy estimate.",
    "prerequisites": [
      "Read a small table with a binary target and distinguish training from validation rows."
    ],
    "actual_data_access": {
      "instructions": "For actual-data work, obtain authorized train.csv from the official data page. Sign-in and rule acceptance may be required. Competition data is not bundled.",
      "url": "https://www.kaggle.com/competitions/titanic/data"
    }
  }
}
---

# Titanic: a first validation loop

Start with a repeatable split and a simple baseline. The official task predicts survival and measures accuracy. [claim:task-01] This guide compares two independent author tutorials — Anthony Conti's Python notebook and Curt Wehrley's R tutorial — on validation protocol, techniques, and reported results, and pairs that comparison with one original bounded exercise. Labels throughout distinguish source-reported values, reproduced results (none for these solutions), and editorial inference.

## At a glance

**Decision summary.** The two tutorials disagree about how to validate, and neither establishes a winning model family. Conti's inspected evaluation is an in-sample fit plus a shuffled 90/10 holdout for the SVM demonstration, while Wehrley compares four families on one stratified holdout and repeated 10-fold CV chosen by ROC AUC; their numbers are not on a shared split and cannot be ranked against each other. [claim:validation-contrast-01] Wehrley's own comparison places the four families within a narrow holdout-accuracy band (0.8023–0.8249) and he states none is significantly better, so the better-supported lesson here is validation discipline rather than a model choice. [claim:decisive-01] The only competition-metric numbers in the reviewed sources are Wehrley's author-reported 2014 public-leaderboard values (0.77990 and 0.79426); Conti's single reported score is labeled RMSE and does not use the official accuracy metric. [claim:reported-results-01]

**Coverage.** Two independently authored tutorials are reviewed at pinned revisions: [Conti's notebook](https://github.com/agconti/kaggle-titanic/blob/a7bbe5952178c669bf0c0d590b72036c0174c19f/Titanic.ipynb) (Apache-2.0) and [Wehrley's soup-to-nuts tutorial](https://github.com/wehrley/wehrley.github.io/blob/06ecaaa6ccb77793545df3e85d0fe24ec3d5b7b2/SOUPTONUTS.md). Neither is a winning entry. Missing: verified leaderboard placement, a shared-split result, resource measurements, and any Kaggle Bible reproduction of either solution. These are readable original tutorials, not verified winning entries. Source-reported values below carry the authors' own splits and metric labels; nothing in this guide is marked reproduced except the separate actual-data exercise receipts.

## Suggested first experiment

**Suggested first experiment — editorial inference.** Use the [Titanic group-rule exercise](/exercises/#exercise-titanic-group-rules): compare a sex-group majority baseline with a sex-and-passenger-class rule on the same fixed folds, fit each rule on training rows only, and record accuracy by fold. This is an original teaching experiment, not a reproduction of either tutorial. [claim:experiment-01] The exercise is the validation lesson in miniature: group decisions learned outside the training fold would inflate the estimate, and random stratification still does not answer family-held-out transfer.

## Actual-data package status

A separate actual-data project verifies the original group-rule experiment from an authorized copy of the public Kaggle training file. Its recorded run completed on a pinned environment and reports fixed five-fold, train-only accuracy. That result validates the exercise workflow and fold discipline. It does not reproduce either author's solution, establish a Kaggle leaderboard score, or validate a historical rank. Keep the fixture exercise separate from any actual-data claim.

## Problem, data, and evaluation

Titanic is a passenger-level binary classification task. The reviewed tutorial uses 891 labeled training rows; the two sources then treat missingness differently. [claim:data-01] Conti drops Ticket and Cabin and removes every row with a missing value before fitting, leaving 712 observations; Wehrley reports roughly 20 percent of Age and well above 70 percent of cabin numbers missing, and imputes Age by title median and Fare by class instead of dropping rows. Neither choice is validated against a held-out result in the sources.

The official metric is accuracy: the fraction of correct binary survival labels, direction maximize. [claim:task-01] Neither tutorial's headline local number is that metric. Wehrley selects models by ROC AUC, a ranking metric that rewards probability ordering rather than thresholded correctness, and Conti's single reported Kaggle value is labeled RMSE. [claim:reported-results-01] When comparing anything in this guide, keep the metric label attached: CV ROC values, holdout accuracy, and leaderboard accuracy answer different questions.

## Validation strategy

The sources use different validation designs, and the difference matters more than any score they report:

- **Conti:** the statsmodels logistic regression is fitted on the full cleaned frame and evaluated in-sample; the random forest is likewise scored on its training rows. Only the SVM demonstration uses a holdout: a shuffled 90/10 partition with seed 0, while the README describes K-fold evaluation. Cleaning and design-matrix work precedes every split, so the split does not isolate the cleaning. [View evidence](#evidence-solution-titanic-agconti-validation-01) [View evidence](#evidence-solution-titanic-agconti-logit-01)
- **Wehrley:** an 80/20 stratified holdout (seed 23, `createDataPartition`) plus three repeats of ten-fold CV (seed 35), selecting by ROC AUC. All imputation and feature construction run on the full training frame before the split, so holdout rows inform imputation statistics. His four-model comparison is the closest thing to a fair comparison in either source: every family shares the seed-35 resampling control and the same holdout, which the author calls an apple-to-apples test. [View evidence](#evidence-solution-titanic-wehrley-preprocessing-01) [View evidence](#evidence-solution-titanic-wehrley-holdout-01)

A split is leakage-safe only for the transformations inside it. Wehrley passes SVM center/scale into caret resampling; Conti's README describes K-fold while the inspected SVM block uses one 90/10 holdout. These differences do not establish equivalent generalization estimates, and no source reports a fold-isolated end-to-end protocol with an untouched model-selection test. The [validation checks practice](/practices/validation-checks/) is the canonical checklist for this decision: choose folds that recreate the information boundary the predictions will face. The Titanic exercise deliberately keeps group decisions inside each training fold. Random stratification still does not answer how well a model transfers to unseen passenger families.

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="Titanic leak-safe baseline validation pipeline from train.csv into 5-fold StratifiedKFold, inside-fold imputation and encoding, baseline classifier fitting, and per-fold accuracy and ROC AUC evaluation" viewBox="0 0 820 220" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="204" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">Titanic leak-safe baseline validation loop</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Keep imputation, encoding, and model fitting inside every fold — not before the split</text>
    <rect x="28" y="82" width="128" height="68" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="92" y="110" font-size="11.5" font-weight="600" text-anchor="middle" fill="currentColor">train.csv</text>
    <text x="92" y="128" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.7">891 labeled rows</text>
    <polygon points="166,116 177,111 177,121" transform="rotate(180 171.5 116)" fill="currentColor" fill-opacity="0.45" />
    <rect x="186" y="82" width="136" height="68" rx="8" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" />
    <text x="254" y="110" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">StratifiedKFold</text>
    <text x="254" y="128" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.7">5 folds, fixed seed</text>
    <polygon points="332,116 343,111 343,121" transform="rotate(180 337.5 116)" fill="currentColor" fill-opacity="0.45" />
    <rect x="352" y="74" width="256" height="84" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.52" stroke-width="1.3" stroke-dasharray="4 3" />
    <text x="480" y="94" font-size="9.5" font-weight="700" text-anchor="middle" fill="currentColor">INSIDE EACH TRAINING FOLD</text>
    <text x="480" y="116" font-size="11" text-anchor="middle" fill="currentColor">SimpleImputer + OneHotEncoder</text>
    <text x="480" y="136" font-size="11" text-anchor="middle" fill="currentColor">+ LogisticRegression baseline</text>
    <polygon points="618,116 629,111 629,121" transform="rotate(180 623.5 116)" fill="currentColor" fill-opacity="0.45" />
    <rect x="638" y="82" width="152" height="68" rx="8" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.2" />
    <text x="714" y="109" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">Val fold metrics</text>
    <text x="714" y="127" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.75">Accuracy + ROC AUC</text>
    <text x="410" y="190" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.68">Caveat: random stratification preserves survival rate, not unseen passenger families or ticket groups</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference pipeline for Titanic. This contrasts with the two reviewed tutorials, which ran key preprocessing before splitting.</figcaption>
</figure>

**Editorial reference pattern (not a reproduction of either tutorial):**

```python
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def titanic_stratified_baseline(df, target_col="Survived", n_splits=5, seed=42):
    """Run a fold-isolated logistic baseline reporting per-fold accuracy and ROC AUC."""
    num_cols = ["Age", "Fare", "SibSp", "Parch"]
    cat_cols = ["Pclass", "Sex", "Embarked"]
    X = df[num_cols + cat_cols]
    y = df[target_col].to_numpy(dtype=int)

    prep = ColumnTransformer([
        ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
        ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
    ])
    pipe = Pipeline([("prep", prep), ("clf", LogisticRegression(max_iter=1000))])

    cv = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=seed)
    acc_scores, auc_scores = [], []
    for fold, (tr, va) in enumerate(cv.split(X, y)):
        pipe.fit(X.iloc[tr], y[tr])
        prob = pipe.predict_proba(X.iloc[va])[:, 1]
        pred = (prob >= 0.5).astype(int)
        acc_scores.append(accuracy_score(y[va], pred))
        auc_scores.append(roc_auc_score(y[va], prob))
        print(f"fold={fold} acc={acc_scores[-1]:.4f} auc={auc_scores[-1]:.4f}")
    return np.asarray(acc_scores), np.asarray(auc_scores)
```

## Top-solution comparison

The table below compares the two reviewed solution records; every value is source-reported from the pinned text, and neither record includes a reproduced result.

| | Conti (Python notebook) | Wehrley (R tutorial) |
| --- | --- | --- |
| Validation | In-sample logistic-regression and random-forest fits; shuffled 90/10 holdout (seed 0) for the SVM demo; cleaning before any split | 80/20 stratified holdout (seed 23) plus 3×10-fold repeated CV (seed 35); selection by ROC AUC; imputation before the split |
| Techniques | Logistic regression (statsmodels), SVM (polynomial kernel shown), random forest (100 trees) | Logistic regression (glm/caret with Title and class-compression variants), ada boosting, random forest, radial SVM |
| Reported results | Kaggle note labeled "RMSE = 0.77033"; random-forest in-sample accuracy 0.9452; no validation scores | CV ROC 0.856–0.871; holdout accuracy 0.8023–0.8249; holdout ROC AUC 0.8077–0.8759; Kaggle accuracy 0.77990 (best 0.79426), January 2014 |
| Resource scope | Unknown; warning that some SVM feature pairs "could take over an hour to calculate" | Unknown; very small data (about 714 training rows per fold) |
| Code / reproduction | Code available at pinned revision; not run | Code available at pinned revision; not run |

The approaches agree that a simple baseline plus a few model families is enough to illustrate Titanic, and both place feature work before any split. They differ in kind: Wehrley's document is a model comparison on shared folds with a conclusion ("none significantly better"), while Conti's is a per-model demonstration whose forest the author himself dismissed. No shared split exists, so neither score set can be ranked against the other, and the simpler documented solution offers no measured tradeoff — only different protocols. [claim:validation-contrast-01] [claim:reported-results-01]

## Decisive techniques and evidence

**Decisive (best-supported):** validation discipline. Both sources run key preprocessing before any split — Conti's `dropna` and design-matrix work, Wehrley's full-frame imputation and feature construction — and Wehrley's shared-split comparison then shows the four families landing in a narrow band with no significant winner. The evidence-backed takeaway is about where transformations live, not which model to pick. [claim:decisive-01]

**Present but bundled:** Wehrley's logistic-regression progression (Title terms, collapsing Embarked to Southampton-or-not, a Mr×Third-class interaction) cut training deviance from 621.52 to 561.11 across steps, but each step bundles one or two changes, is judged on deviance, and was not rerun here. [View evidence](#evidence-solution-titanic-wehrley-progression-01)

**Merely present:** the specific kernels, the tuned ada/RF/SVM configurations, Boat.dibs, Deck and Side. These appear in the sources with no isolated gain on the official accuracy metric under a shared split. [claim:present-01] Wehrley's holdout ordering (logistic regression above the others) is the strongest model-choice statement in either source, and the author himself frames it as a tie-break, not a win. [View evidence](#evidence-solution-titanic-wehrley-holdout-01)

## Unsuccessful approaches

The reviewed sources document three unsuccessful or abandoned directions; there is no evidence of attempts beyond these. [claim:unsuccessful-survey-01]

- **Boat.dibs replacement (Wehrley).** Replacing the Title terms with a single flag (female or male under 15) produced a residual deviance of 565 — no improvement over the Title model — and the author abandoned the variant. Condition: training deviance on the same seed-35 CV control, not a holdout result. [View evidence](#evidence-solution-titanic-wehrley-unsuccessful-01)
- **Deck and Side withdrawal (Wehrley).** Cabin-derived features shaved only a few deviance points while covering about 23 percent of training records, so the author withdrew them. Condition: deviance-based judgment; no isolated holdout outcome reported. [View evidence](#evidence-solution-titanic-wehrley-unsuccessful-02)
- **Random forest skepticism (Conti).** The forest was scored in-sample at 0.945224719101 and the author concluded it "did not stumble on the true structure of the data"; no held-out or leaderboard result was reported for it. Condition: in-sample accuracy on the cleaned frame — a protocol limit as much as a result. [View evidence](#evidence-solution-titanic-agconti-rf-01)

## Compute and reproduction

No hardware, memory, or runtime is reported for either source, so both solution records keep resource scope unknown; the only compute hints are Conti's warning that certain SVM feature pairs "could take over an hour to calculate" and Wehrley's very small training frame (about 714 rows per fold). [claim:compute-01] Both repositories are code-available at the pinned revisions registered in the source records, and neither pipeline was executed by Kaggle Bible: dependency compatibility, original data rights, and exact outputs remain unverified. No historical reproduction is claimed, and reproducing one component would not validate a leaderboard rank.

The actual-data package described above is a validation-fold receipt for the original group-rule exercise (pinned environment, fixed five-fold, train-only accuracy). It is evidence that the exercise workflow runs on authorized data; it is not a reproduction of either tutorial and establishes no Kaggle performance.

## Transferable lessons and limits

**What transfers.** The procedural lesson: fit imputations, feature constructions, and model choices inside each training fold; compare model families on one frozen split with one recorded metric; and treat an in-sample or differently labeled score as no evidence of generalization. This applies when a small tabular classification task has a fixed training file and a stated prediction boundary — the situation both tutorials face. [claim:transfer-01] The [validation checks practice](/practices/validation-checks/) covers the fold-boundary half, and the [model comparison practice](/practices/model-comparison/) covers the second half directly: both Titanic sources compare model families under mixed protocols and metrics, which is exactly the failure mode that practice warns about.

**What does not transfer.** Neither source establishes that any model family beats another, so no family recommendation follows from them. The 2014 public-leaderboard values describe the authors' chosen submissions in a past competition state; they say nothing about current rules, private splits, or later competitions. Random stratification does not answer family-held-out transfer, and sex/class group rules are Titanic-specific: a similar rule in another competition must be re-derived from its own data and validated on its own boundary. An experiment that could disconfirm the procedural lesson: rerun Wehrley's four families with imputation refit inside each fold and see whether the holdout ordering or the "no significant difference" conclusion changes.

## Sources, gaps, and corrections

**Registered sources.**

- [Titanic official evaluation](https://www.kaggle.com/competitions/titanic/overview/evaluation) (Kaggle; accessed 2026-09-30) — task and accuracy metric.
- [Anthony Conti Titanic Python tutorial](https://github.com/agconti/kaggle-titanic/blob/a7bbe5952178c669bf0c0d590b72036c0174c19f/Titanic.ipynb) (pinned revision `a7bbe59…`; Apache-2.0; accessed 2026-09-30, re-inspected 2026-12-04) — notebook, README, reported Kaggle note, in-sample forest score.
- [Curt Wehrley Titanic from soup to nuts](https://github.com/wehrley/wehrley.github.io/blob/06ecaaa6ccb77793545df3e85d0fe24ec3d5b7b2/SOUPTONUTS.md) (pinned revision `06ecaaa…`; no license detected; accessed 2026-09-30, re-inspected 2026-12-04) — resampling protocol, shared-split comparison, documented failures, author-reported leaderboard values.

The 2026-12-04 re-inspection added the reported-results, unsuccessful-attempt, preprocessing-order, and compute-hint claims above; it changed no earlier claim's meaning. No material correction is required.

**Source limitations.** Neither tutorial was executed here. Exact leaderboard placement, comparable scores across sources, historical dependency compatibility, and full-pipeline hardware, time and memory remain unknown. The official data tab and full current rules were not re-inspected for this update; read them on Kaggle before obtaining data or entering. The linked author's code license does not settle dataset redistribution rights, and Wehrley's repository shows no license, so its text is summarized and linked, not copied.

## Unresolved questions

- Which preprocessing steps can be isolated inside resampling without changing the authors' intended methods?
- Does a family-grouped split alter the same model ordering — for example, does Wehrley's holdout preference for the logistic regression survive when families travel together?
- Does Wehrley's holdout ordering survive imputation refit inside each fold?
- Can Conti's "RMSE = 0.77033" note be reconciled with any official submission record, or should it stay labeled as an author note?

An evidence-backed correction should include an exact source locator and a receipt on a declared authorized dataset.