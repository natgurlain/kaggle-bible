---
schema_version: 1
id: practice-validation-checks
slug: validation-checks
status: published
title: Match validation to the prediction boundary
summary: A conditional checklist for choosing folds or forecast origins that reflect what will be unseen at prediction time.
reviewed_by: GPT-6 Luna Max
reviewed_at: '2026-09-24'
topic: validation
evidence_scope: recurring
modalities:
  - tabular
tasks:
  - binary-classification
  - forecasting
dataset_characteristics:
  - grouped-entities
  - temporal
  - hierarchical
techniques:
  - stratified-cross-validation
evidence_claim_refs:
  - "competition-home-credit-default-risk#data-structure-01"
  - "solution-home-credit-8th#validation-01"
  - "solution-home-credit-12th#cv-result-01"
  - "competition-m5-forecasting-accuracy#horizon-01"
  - "solution-m5-2nd#approach-01"
  - "solution-m5-4th#validation-01"
source_ids:
  - source-home-credit-data
  - source-home-credit-8th
  - source-home-credit-12th
  - source-m5-official
  - source-m5-2nd
  - source-m5-4th
claims:
  - id: recommendation-01
    statement: Choose folds or forecast origins that recreate the information boundary the intended predictions will face, then report results at the fold or origin level.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-home-credit-default-risk#data-structure-01"
      - "solution-home-credit-8th#validation-01"
      - "solution-home-credit-12th#cv-result-01"
      - "competition-m5-forecasting-accuracy#horizon-01"
      - "solution-m5-2nd#approach-01"
      - "solution-m5-4th#validation-01"
    reproduction_ids: []
    conditions: The prediction unit, time cutoff, available inputs, and intended generalization target can be stated before selecting a split.
    limitations: These historical reports do not establish one universally best split. Home Credit fold details are incomplete, and the M5 reports do not supply a complete, stable validation recipe.
---

# Match validation to the prediction boundary

## Decision

Choose folds or forecast origins that mimic what will be unknown at prediction time. Treat a public leaderboard score as a diagnostic, not as a substitute for a valid split. [claim:recommendation-01]

## Use when

Rows share applicants, customers, stores, products, or time periods, or when the model will predict a future window. The target unit and the information available at inference should be explicit.

## Avoid or adapt when

Do not use random or stratified folds if the deployment question is about unseen groups or future periods and those folds would let related or later information cross the boundary. Stratification can preserve class proportions, but does not by itself prevent group or time leakage.

## Procedure

1. Write down the prediction unit, the prediction date or cutoff, and which features would actually be available then.
2. Identify shared entities and temporal order. Keep groups together when generalizing to unseen groups; use forward-looking origins when predicting future periods.
3. Freeze the split definition, seeds, metric, and a simple baseline before comparing model changes.
4. Record each fold or forecast-origin result separately. Change one design choice at a time and retain the split recipe with the result.
5. Compare a public leaderboard only after its window and metric are understood; do not tune a split to chase that score.

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="Validation split matching diagram comparing random stratified folds, group-aware folds, and forward-looking time splits" viewBox="0 0 820 265" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="249" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">Match the split to what is unseen at prediction time</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Choose the splitter from the deployment boundary — not from convenience</text>
    <text x="28" y="79" font-size="10.5" font-weight="600" fill="currentColor" fill-opacity="0.6">SPLIT SCHEME</text>
    <text x="240" y="79" font-size="10.5" font-weight="600" fill="currentColor" fill-opacity="0.6">FOLD LAYOUT (TRAIN / VAL)</text>
    <text x="530" y="79" font-size="10.5" font-weight="600" fill="currentColor" fill-opacity="0.6">SAFE WHEN / LEAKS WHEN</text>
    <line x1="24" y1="87" x2="796" y2="87" stroke="currentColor" stroke-opacity="0.15" stroke-width="1" />
    <!-- Row 1: Random / Stratified -->
    <text x="28" y="114" font-size="12" font-weight="600" fill="currentColor">StratifiedKFold</text>
    <text x="28" y="130" font-size="10.5" fill="currentColor" fill-opacity="0.65">row-level random</text>
    <rect x="240" y="102" width="44" height="26" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <rect x="290" y="102" width="44" height="26" rx="4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" />
    <rect x="340" y="102" width="44" height="26" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <rect x="390" y="102" width="44" height="26" rx="4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" />
    <rect x="440" y="102" width="44" height="26" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="312" y="119" font-size="9.5" text-anchor="middle" fill="currentColor">val</text>
    <text x="412" y="119" font-size="9.5" text-anchor="middle" fill="currentColor">val</text>
    <text x="530" y="113" font-size="11" fill="currentColor">Safe: independent i.i.d. rows</text>
    <text x="530" y="129" font-size="10.5" fill="currentColor" fill-opacity="0.65">Leaks: shared groups or future dates</text>
    <!-- Row 2: StratifiedGroupKFold -->
    <text x="28" y="166" font-size="12" font-weight="600" fill="currentColor">StratifiedGroupKFold</text>
    <text x="28" y="182" font-size="10.5" fill="currentColor" fill-opacity="0.65">entity-level boundary</text>
    <rect x="240" y="154" width="76" height="26" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="278" y="171" font-size="9.5" text-anchor="middle" fill="currentColor">grp A, B</text>
    <rect x="322" y="154" width="76" height="26" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="360" y="171" font-size="9.5" text-anchor="middle" fill="currentColor">grp C, D</text>
    <rect x="404" y="154" width="80" height="26" rx="4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" />
    <text x="444" y="171" font-size="9.5" text-anchor="middle" font-weight="600" fill="currentColor">val: grp E</text>
    <text x="530" y="165" font-size="11" fill="currentColor">Safe: unseen users, prompts, families</text>
    <text x="530" y="181" font-size="10.5" fill="currentColor" fill-opacity="0.65">Check: train &amp; val group IDs disjoint</text>
    <!-- Row 3: Forward-looking Time Split -->
    <text x="28" y="218" font-size="12" font-weight="600" fill="currentColor">Rolling / Expanding Time</text>
    <text x="28" y="234" font-size="10.5" fill="currentColor" fill-opacity="0.65">temporal horizon</text>
    <rect x="240" y="206" width="138" height="26" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
    <text x="309" y="223" font-size="9.5" text-anchor="middle" fill="currentColor">past train (t &lt;= c)</text>
    <rect x="383" y="206" width="26" height="26" rx="2" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="3 2" />
    <text x="396" y="223" font-size="8" text-anchor="middle" fill="currentColor" fill-opacity="0.7">gap</text>
    <rect x="414" y="206" width="70" height="26" rx="4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" />
    <text x="449" y="223" font-size="9.5" text-anchor="middle" font-weight="600" fill="currentColor">val (+h)</text>
    <text x="530" y="217" font-size="11" fill="currentColor">Safe: future horizon prediction</text>
    <text x="530" y="233" font-size="10.5" fill="currentColor" fill-opacity="0.65">Check: max(train t) &lt; min(val t)</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference diagram illustrating the three common prediction boundaries. Verify group disjointness and temporal ordering in code before tuning.</figcaption>
</figure>

**Editorial reference pattern (not a competition reproduction):**

```python
import numpy as np
from sklearn.model_selection import StratifiedGroupKFold


def check_group_splits(y, groups, n_splits=5):
    """Build StratifiedGroupKFold splits and verify zero entity overlap."""
    splitter = StratifiedGroupKFold(n_splits=n_splits)
    folds = []
    groups_arr = np.asarray(groups)
    for fold_idx, (train_idx, val_idx) in enumerate(splitter.split(groups_arr, y, groups_arr)):
        overlap = set(groups_arr[train_idx]).intersection(groups_arr[val_idx])
        assert not overlap, f"Fold {fold_idx} leaks groups: {len(overlap)}"
        folds.append((train_idx, val_idx))
    return folds


def rolling_time_splits(time_index, cutoffs, horizon, embargo=0):
    """Yield expanding-window (train_idx, val_idx) pairs with strict time order."""
    t = np.asarray(time_index)
    for cutoff in cutoffs:
        train_idx = np.flatnonzero(t <= cutoff)
        val_start = cutoff + embargo + 1
        val_end = cutoff + embargo + horizon
        val_idx = np.flatnonzero((t >= val_start) & (t <= val_end))
        assert len(train_idx) > 0 and len(val_idx) > 0, f"Empty split at cutoff={cutoff}"
        assert t[train_idx].max() < t[val_idx].min(), f"Time leak at cutoff={cutoff}"
        yield cutoff, train_idx, val_idx
```

## Diagnostics and success criteria

Check that prohibited entity overlap and future information do not cross the split. Report fold/origin scores, dispersion, the metric implementation, and the split assignments. Stop and redesign if the split does not match the prediction boundary or if results vary enough across relevant periods that a single summary would conceal instability. There is no universal score-variance threshold in these sources.

## Competition evidence and disagreements

The Home Credit eighth-place team reports stratified 10-fold CV, but its exact folds and seeds are not given; the twelfth-place account reports a CV score without a complete split recipe. [Home Credit validation evidence](/competitions/home-credit-default-risk/#evidence-solution-home-credit-8th-validation-01) [Home Credit CV context](/competitions/home-credit-default-risk/#evidence-solution-home-credit-12th-cv-result-01)

M5 is a different prediction boundary: the official task evaluates a 28-day future horizon, while the fourth-place author lists dated holdouts, says scores varied over time, and says a proper validation could not be established. The second-place account also lacks a complete validation recipe. These reports motivate testing stability across origins; they do not validate a specific M5 split or show which model is better. [M5 horizon](/competitions/m5-forecasting-accuracy/#evidence-horizon-01) [M5 holdout report](/competitions/m5-forecasting-accuracy/#evidence-solution-m5-4th-validation-01)

## Cost and alternatives

More folds or forecast origins require more runs, but these sources provide no comparable runtime or compute measurements. A smaller smoke test can check that the split code works; it cannot establish full-data generalization or a full-pipeline resource budget. Report costs only when measured on the stated hardware and workload.

## Next experiment

On data you are authorized to use, evaluate one simple M5 baseline at several rolling 28-day origins. Keep the metric and feature availability fixed, record each origin separately, then decide whether the stability is adequate to test one more complex approach. Do not infer an expected score from the historical write-ups. See the [M5 full guide](/competitions/m5-forecasting-accuracy/) and the companion practice record `practice-compute-planning`.

## Sources and review notes

Primary solution reports and the official horizon record are linked above. Evidence scope is recurring because the prediction-boundary pattern is grounded in two independent competitions: Home Credit's grouped application tables with stratified-CV reports that leave fold designs unstated, and M5's public/private 28-day horizons with dated holdouts whose scores varied over time and lacked a proper validation. The claims still do not establish a consensus split strategy. Treat this checklist as guidance for designing a validation plan, not evidence that any specific split is correct.
