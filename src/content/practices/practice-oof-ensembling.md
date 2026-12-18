---
schema_version: 1
id: practice-oof-ensembling
slug: ensemble-from-oof
status: published
title: Ensemble only from aligned out-of-fold predictions
summary: A check for whether a blend or stack earns its extra cost, given that reported ensembles in these competitions never isolate the ensemble gain.
reviewed_by: Claude Sonnet high-effort
reviewed_at: '2026-10-26'
topic: ensembling
evidence_scope: recurring
modalities:
  - tabular
tasks:
  - binary-classification
  - regression
  - forecasting
dataset_characteristics:
  - hierarchical
techniques:
  - out-of-fold
  - stacking
  - blending
  - rank-averaging
  - hierarchical-reconciliation
evidence_claim_refs:
  - "solution-home-credit-12th#approach-01"
  - "solution-home-credit-12th#cv-result-01"
  - "competition-home-credit-default-risk#approach-8th-01"
  - "competition-home-credit-default-risk#lesson-01"
  - "solution-house-massquantity#approach-01"
  - "solution-house-massquantity#validation-01"
  - "solution-house-thinkrunner#approach-01"
  - "solution-m5-2nd#approach-01"
  - "solution-m5-2nd#failed-reconciliation-01"
  - "solution-ashrae-1st#ensemble-01"
  - "solution-ashrae-1st#validation-01"
  - "solution-ashrae-2nd#site-meter-models-01"
  - "solution-ashrae-3rd#ensemble-01"
  - "solution-ashrae-3rd#models-01"
  - "competition-tgs-salt-identification-challenge#approach-01"
  - "solution-tgs-salt-4th#ensemble-postproc-01"
  - "solution-tgs-salt-4th#pseudo-01"
  - "solution-tgs-salt-11th#ensemble-01"
source_ids:
  - source-home-credit-8th
  - source-home-credit-12th
  - source-house-massquantity
  - source-house-thinkrunner
  - source-m5-2nd
claims:
  - id: recommendation-01
    statement: Fit blend weights or a stacking model only on out-of-fold predictions that every component produced on the same fold assignment, and compare the ensemble with the best single component on those folds.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-home-credit-12th#approach-01"
      - "solution-home-credit-12th#cv-result-01"
      - "solution-house-massquantity#validation-01"
      - "solution-house-thinkrunner#approach-01"
      - "competition-home-credit-default-risk#lesson-01"
      - "solution-ashrae-1st#ensemble-01"
      - "solution-ashrae-3rd#ensemble-01"
      - "solution-tgs-salt-4th#ensemble-postproc-01"
      - "solution-tgs-salt-11th#ensemble-01"
      - "competition-tgs-salt-identification-challenge#approach-01"
    reproduction_ids: []
    conditions: Each component can produce predictions for every training row from a model that did not see that row, using one shared fold assignment.
    limitations: No cited source reports the best single component on the same folds, so none isolates the gain from ensembling; the twelfth-place local-CV score describes the final system only.
  - id: recommendation-02
    statement: Add a component or a reconciliation step only after recording its extra training and inference cost and checking that its errors differ from those already in the ensemble.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-home-credit-default-risk#approach-8th-01"
      - "solution-m5-2nd#approach-01"
      - "solution-m5-2nd#failed-reconciliation-01"
      - "solution-ashrae-2nd#site-meter-models-01"
      - "solution-ashrae-3rd#models-01"
      - "solution-tgs-salt-4th#pseudo-01"
    reproduction_ids: []
    conditions: The reader has a fixed compute or time budget and per-row out-of-fold predictions for each candidate component.
    limitations: The sources report diverse components and one unsuccessful reconciliation attempt, but no quantitative error-correlation measurements or component costs; the ASHRAE third place notes uncorrelated NN predictions only as a qualitative diversity argument.
---

# Ensemble only from aligned out-of-fold predictions

## Decision

Decide whether combining models is worth its extra training and inference by measuring the combination on the same out-of-fold rows as its best component. As general machine-learning reasoning rather than Kaggle evidence, blend weights or a meta-model fitted on predictions that saw their own targets are expected to look better than they are; none of the cited sources measures this effect. [claim:recommendation-01]

## Use when

Several models already exist on one fold assignment, their validation errors look different, and the budget allows training and serving more than one. It also applies when reading a write-up that credits a final blend or stack.

## Avoid or adapt when

Skip the ensemble while the single-model pipeline is still changing; weights fitted today go stale when components change. If components were validated on different splits, rebuild them on one split before blending. For hierarchical forecasts, an alignment or reconciliation step is itself a model choice that needs its own validation and cost record.

## Procedure

1. Fix one fold assignment, and the metric, before training any component.
2. For each component, save out-of-fold predictions for every training row, plus test predictions, with the component's configuration and seed.
3. Check alignment: identical row identifiers, ordering and fold labels across all components.
4. Record each component's out-of-fold score and the pairwise correlation of its errors or predictions.
5. Fit blend weights or a meta-model on out-of-fold predictions, evaluating it with an outer split or a fold-wise scheme so the combiner is also tested on rows it did not fit. This step follows from general machine-learning reasoning about fitting on held-out predictions; it is an editorial design, not a measured Kaggle result.
6. Compare with the best single component on identical rows, and record the added cost. [claim:recommendation-02]

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="Out-of-fold stacking flow from base models trained on identical fold IDs into an aligned OOF matrix, fold-wise meta-learner, outer evaluation against the best single model, and test-prediction average" viewBox="0 0 820 240" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="224" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">Aligned out-of-fold ensembling pipeline</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Every base model produces held-out predictions on the exact same row IDs and fold assignments</text>
    <!-- Base models -->
    <rect x="28" y="76" width="150" height="36" rx="6" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="103" y="98" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">Model 1 (e.g. GBDT)</text>
    <rect x="28" y="120" width="150" height="36" rx="6" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="103" y="142" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">Model 2 (e.g. Linear)</text>
    <rect x="28" y="164" width="150" height="36" rx="6" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="103" y="186" font-size="11" font-weight="600" text-anchor="middle" fill="currentColor">Model 3 (e.g. MLP)</text>
    <polygon points="188,138 199,133 199,143" transform="rotate(180 193.5 138)" fill="currentColor" fill-opacity="0.45" />
    <!-- OOF matrix -->
    <rect x="208" y="80" width="174" height="116" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.32" stroke-width="1.2" />
    <text x="295" y="102" font-size="11.5" font-weight="700" text-anchor="middle" fill="currentColor">Aligned OOF Matrix</text>
    <text x="295" y="122" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.78">rows = identical train IDs</text>
    <text x="295" y="139" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.78">cols = [p1, p2, p3]</text>
    <line x1="224" y1="152" x2="366" y2="152" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="295" y="170" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.72">assert same fold IDs</text>
    <text x="295" y="184" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.72">&amp; check error corr</text>
    <polygon points="392,138 403,133 403,143" transform="rotate(180 397.5 138)" fill="currentColor" fill-opacity="0.45" />
    <!-- Meta learner -->
    <rect x="412" y="92" width="176" height="92" rx="8" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.42" stroke-width="1.2" stroke-dasharray="4 3" />
    <text x="500" y="118" font-size="11.5" font-weight="700" text-anchor="middle" fill="currentColor">Fold-wise Combiner</text>
    <text x="500" y="138" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.8">equal blend / rank avg</text>
    <text x="500" y="155" font-size="10.5" text-anchor="middle" fill="currentColor" fill-opacity="0.8">or meta-model fit</text>
    <text x="500" y="172" font-size="9.5" text-anchor="middle" fill="currentColor" fill-opacity="0.65">on outer train folds only</text>
    <polygon points="598,118 609,113 609,123" transform="rotate(180 603.5 118)" fill="currentColor" fill-opacity="0.45" />
    <polygon points="598,164 609,159 609,169" transform="rotate(180 603.5 164)" fill="currentColor" fill-opacity="0.45" />
    <!-- Outputs -->
    <rect x="618" y="90" width="172" height="44" rx="6" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-opacity="0.32" stroke-width="1" />
    <text x="704" y="109" font-size="10.5" font-weight="600" text-anchor="middle" fill="currentColor">Compare per fold vs</text>
    <text x="704" y="124" font-size="10.5" text-anchor="middle" fill="currentColor">best single component</text>
    <rect x="618" y="144" width="172" height="44" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="704" y="163" font-size="10.5" font-weight="600" text-anchor="middle" fill="currentColor">Average test predictions</text>
    <text x="704" y="178" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.72">apply same fold combiners</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference diagram for out-of-fold ensembling. Always evaluate the combiner on the same held-out rows as the best single component.</figcaption>
</figure>

**Editorial reference pattern (not a competition reproduction):**

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score


def check_and_stack_oof(oof_frames, y, fold_ids):
    """Verify OOF alignment across components and evaluate a fold-wise stacker."""
    assert oof_frames, "Provide at least one OOF frame"
    y_arr = np.asarray(y)
    folds_arr = np.asarray(fold_ids)
    ref_ids = oof_frames[0]["row_id"].to_numpy()
    assert len(y_arr) == len(ref_ids) == len(folds_arr), "Length mismatch with y or fold_ids"
    assert len(np.unique(ref_ids)) == len(ref_ids), "Duplicate row_id values in OOF frame"

    cols = []
    for name_idx, df in enumerate(oof_frames):
        assert np.array_equal(df["row_id"].to_numpy(), ref_ids), f"ID mismatch at {name_idx}"
        assert np.array_equal(df["fold"].to_numpy(), folds_arr), f"Fold mismatch at {name_idx}"
        pred = df["pred"].to_numpy(dtype=float)
        assert np.isfinite(pred).all(), f"Non-finite OOF predictions at {name_idx}"
        cols.append(pred)

    X_oof = np.column_stack(cols)
    meta_oof = np.zeros(len(y_arr), dtype=float)
    for fold in np.unique(folds_arr):
        tr = folds_arr != fold
        va = folds_arr == fold
        meta = LogisticRegression(C=1.0, max_iter=1000)
        meta.fit(X_oof[tr], y_arr[tr])
        meta_oof[va] = meta.predict_proba(X_oof[va])[:, 1]

    single_aucs = [roc_auc_score(y_arr, X_oof[:, j]) for j in range(X_oof.shape[1])]
    blend_auc = roc_auc_score(y_arr, X_oof.mean(axis=1))
    stack_auc = roc_auc_score(y_arr, meta_oof)
    return {
        "best_single_auc": max(single_aucs),
        "equal_blend_auc": blend_auc,
        "stack_auc": stack_auc,
        "meta_oof": meta_oof,
    }
```

## Diagnostics and success criteria

The combiner should beat the best single component on most folds, not only in the pooled score. As an editorial heuristic, a highly correlated component may add little while costing as much to run; treat that as a reason to test dropping it, not as a rule. Check that no preprocessing upstream of the components was fitted on all rows, as the companion practice record `practice-leakage-boundaries` describes. Set the keep/drop rule before fitting.

## Competition evidence and disagreements

Home Credit's twelfth-place authors describe an ensemble of LightGBM, XGBoost, random-forest and linear models and report a local-CV AUC of about 0.8047 for the final blend/stack; fold construction is unspecified and the score is not compared with a single component. [12th ensemble](/competitions/home-credit-default-risk/#evidence-solution-home-credit-12th-approach-01) [12th CV](/competitions/home-credit-default-risk/#evidence-solution-home-credit-12th-cv-result-01) The eighth-place write-up reports combining diverse team models. [8th approach](/competitions/home-credit-default-risk/#evidence-approach-8th-01)

In House Prices, massquantity builds shuffled five-fold out-of-fold stacking predictions, but earlier preprocessing and PCA were fitted before those folds; thinkrunner uses a stacking regressor over boosted and linear models. [massquantity stacking](/competitions/house-prices-advanced-regression-techniques/#evidence-solution-house-massquantity-validation-01) [massquantity variants](/competitions/house-prices-advanced-regression-techniques/#evidence-solution-house-massquantity-approach-01) [thinkrunner](/competitions/house-prices-advanced-regression-techniques/#evidence-solution-house-thinkrunner-approach-01)

In M5, the second-place author aligns a top-level N-BEATS stream with bottom-level LightGBM forecasts and ensembles them, and separately reports an unsuccessful MinT/OLS/WLS reconciliation attempt that involved renting a 128 GB AWS instance overnight. [M5 streams](/competitions/m5-forecasting-accuracy/#evidence-solution-m5-2nd-approach-01) [M5 failed attempt](/competitions/m5-forecasting-accuracy/#evidence-solution-m5-2nd-failed-reconciliation-01)

In ASHRAE, all three reviewed top systems combine models over cleaned meter data. First place trained CatBoost, LightGBM and MLP models on different subsets under different validation schemes for diversity, averaged log-space predictions, tuned a generalized weighted mean with Optuna using cleaned leak data as a holdout for the second-stage model, and submitted a plain average of the top-4 public-LB submissions; the record reports no ensemble weights, per-component contributions or validation scores for the ensemble selection. [1st ensemble](/competitions/ashrae-energy-prediction/#evidence-solution-ashrae-1st-ensemble-01) [1st validation](/competitions/ashrae-energy-prediction/#evidence-solution-ashrae-1st-validation-01) Second place bagged XGBoost, LightGBM and CatBoost at site+meter, building+meter, building-type+meter and whole-train levels, and reports that seed-only bagging did not help much. [2nd bagging](/competitions/ashrae-energy-prediction/#evidence-solution-ashrae-2nd-site-meter-models-01) Third place combined over 30 experiments by simple average after pearson-correlation selection, and kept a LightGBM stacker trained on leaky rows whose ~+0.025 public-LB hit was judged overfitting; the author separately notes the NN's predictions were uncorrelated with the trees, which was useful for diversity. [3rd ensemble](/competitions/ashrae-energy-prediction/#evidence-solution-ashrae-3rd-ensemble-01) [3rd model diversity](/competitions/ashrae-energy-prediction/#evidence-solution-ashrae-3rd-models-01) None of the three reports compares its combination with its best single component on a shared split.

In TGS Salt, both reviewed systems ensemble. Fourth place combined snapshot cycles by majority voting (reported +0.001 public / +0.001 private) and finished with 34+50+101 pseudo-trained models voted after test-set data distillation (reported +0.002 / +0.002), with the author's own caveat that pseudo-labeling risks overfitting. [4th ensemble and post-processing](/competitions/tgs-salt-identification-challenge/#evidence-solution-tgs-salt-4th-ensemble-postproc-01) [4th pseudo-labeling](/competitions/tgs-salt-identification-challenge/#evidence-solution-tgs-salt-4th-pseudo-01) Eleventh place produced 5 folds × 2 best-cycle predictions per pipeline, averaged and thresholded per fold, then range-aligned the two pipelines' prediction ranges and averaged again — the closest cited case to this practice's alignment habit, though it ensembles test-fold predictions rather than fitting a combiner on out-of-fold rows, and no numeric comparison of its thresholding choices is reported. [11th ensembling](/competitions/tgs-salt-identification-challenge/#evidence-solution-tgs-salt-11th-ensemble-01) The guide records that neither team isolates a component's gain on a shared local split and that the two teams' fold protocols differ and should not be ranked against each other. [approach comparison](/competitions/tgs-salt-identification-challenge/#evidence-approach-01)

The recurring lesson is precise: in Home Credit, House Prices, M5, ASHRAE and TGS Salt, reported final systems combine several models, and in none of them do the inspected sources compare the combination with its best single component on the same split. Only the House Prices notebook shows out-of-fold stacking predictions explicitly, so the out-of-fold alignment procedure itself rests on that single case plus general reasoning; the TGS Salt eleventh place shows per-fold averaging and range-aligned re-averaging at test time, which is the alignment habit without an out-of-fold combiner. Every cited score belongs to the whole system. The evidence supports testing ensembles carefully, not the claim that ensembling caused any rank. [Home Credit lesson](/competitions/home-credit-default-risk/#evidence-lesson-01)

## Cost and alternatives

Each component multiplies training and inference cost; the sources give no component runtimes, and the only resource anecdote is the failed M5 reconciliation attempt, which is not a requirement for any final system. A cheaper alternative is an equal-weight average of two aligned components, which has no fitted weights to leak but still needs the same comparison.

## Next experiment

On authorized Home Credit data, train a gradient-boosting model and a regularized logistic regression on one frozen stratified fold assignment, saving out-of-fold predictions. Compare each alone, their equal-weight rank average, and a logistic-regression stack fitted fold-wise, using per-fold AUC. Keep the ensemble only if it beats the best single model by the rule set beforehand. No expected gain is known. See the [Home Credit full guide](/competitions/home-credit-default-risk/).

## Sources and review notes

Evidence is participant write-ups and author notebooks linked above. No ensemble gain is isolated or reproduced, and no primary technical reference is cited. Evidence scope is recurring for the lesson that reported ensembles in five competitions (Home Credit, House Prices, M5, ASHRAE, TGS Salt) lack an isolated ensemble gain; the procedure's out-of-fold mechanics are editorial. Extension 2026-12-08 (issue #229): added the ASHRAE and TGS Salt evidence references, claim supports and body links; this extension goes through exact-head review on its pull request, and the reviewer receipt above is historical and unchanged.
