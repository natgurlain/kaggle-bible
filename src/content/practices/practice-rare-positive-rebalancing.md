---
schema_version: 1
id: practice-rare-positive-rebalancing
slug: rare-positive-rebalancing
status: published
title: "Rebalance a rare positive class one measured move at a time"
summary: "How to choose and test class-balance moves — positive upsampling or weighting, richer mapped targets, auxiliary same-domain pooling — for a rare-positive task under a fixed ranking metric, so imbalance decisions are measured on stable folds instead of judged by a noisy leaderboard."
reviewed_by: review-practice-siim subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
topic: modeling
evidence_scope: single-case
modalities:
  - image
tasks:
  - binary-classification
dataset_characteristics:
  - imbalanced
techniques:
  - stratified-cross-validation
  - out-of-fold
  - pseudo-labeling
evidence_claim_refs:
  - "competition-siim-isic-melanoma-classification#metric-01"
  - "competition-siim-isic-melanoma-classification#shake-01"
  - "solution-siim-isic-1st-place#validation-01"
  - "solution-siim-isic-1st-place#target-01"
  - "solution-siim-isic-1st-place#lb-variance-01"
  - "solution-siim-isic-2nd-place#validation-01"
  - "solution-siim-isic-2nd-place#target-01"
  - "solution-siim-isic-2nd-place#pseudolabel-01"
  - "solution-siim-isic-3rd-place#epochs-01"
  - "solution-siim-isic-4th-place#selection-01"
source_ids:
  - source-siim-isic-meta-inventory
  - source-siim-isic-1st-writeup
  - source-siim-isic-1st-paper
  - source-siim-isic-2nd-writeup
  - source-siim-isic-3rd-writeup
  - source-siim-isic-4th-writeup
claims:
  - id: recommendation-01
    statement: >-
      Treat each class-balance move for a rare positive class — positive upsampling or class weighting, a richer mapped target trained with cross-entropy, or pooling auxiliary same-domain data for validation — as one hypothesis tested against a frozen baseline on identical stable folds with the official metric fixed, rather than adopting a reported move wholesale.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-siim-isic-2nd-place#target-01"
      - "solution-siim-isic-1st-place#target-01"
      - "solution-siim-isic-1st-place#validation-01"
      - "solution-siim-isic-2nd-place#pseudolabel-01"
    reproduction_ids: []
    conditions: >-
      The rare positive class is identifiable in the training rows, candidate moves are separable, and a fold scheme that preserves target proportions can be frozen before testing.
    limitations: >-
      None of the SIIM-ISIC sources isolates the gain of a single balance move: the 7x upsampling, the 3-class relabeling, the ~0.01 diagnosis-target gain, and the pooled-year validation are all author-reported components of larger systems without isolated ablations.
  - id: recommendation-02
    statement: >-
      When the evaluation slice is small and positive-sparse, judge a balance move by fold-stable local-CV movement averaged across folds, and treat public-leaderboard movement as weak feedback rather than the arbiter; a difference on a single fold does not decide.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-siim-isic-melanoma-classification#shake-01"
      - "solution-siim-isic-1st-place#lb-variance-01"
      - "solution-siim-isic-2nd-place#validation-01"
      - "solution-siim-isic-4th-place#selection-01"
    reproduction_ids: []
    conditions: >-
      The public test slice holds too few positives for stable feedback, and local folds can be averaged across folds; a same-domain sanity metric may accompany a pooled selection metric.
    limitations: >-
      The noisy-leaderboard evidence is one competition's documented shake-up plus three teams' practitioner reports; no source quantifies the public-LB standard deviation, and the rule does not apply when the evaluation slice is large enough for stable public feedback.
  - id: recommendation-03
    statement: >-
      Under a ranking-based official metric, keep decision-threshold work out of the measured score: document any threshold that appears inside a balance move (such as a pseudo-label cut-off) as a move parameter, and evaluate a deployment cut-off against the deployment metric separately rather than presenting it as an improvement under an AUC-style score.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-siim-isic-melanoma-classification#metric-01"
      - "solution-siim-isic-2nd-place#pseudolabel-01"
      - "solution-siim-isic-4th-place#selection-01"
    reproduction_ids: []
    conditions: >-
      The competition metric scores probability ordering (AUC-style) rather than predictions at a chosen cut-off, or any cut-off-based decision is a deployment-side choice.
    limitations: >-
      The SIIM-ISIC metric wording is itself recorded as unresolved (overview prose versus the inventory MCAUC tag); for a threshold-based official metric this separation reverses — the threshold must then be selected on out-of-fold predictions and reported with its split and configuration.
---

# Rebalance a rare positive class one measured move at a time

## Decision

When the positive class is a small minority of rows, decide which training-side rebalancing moves to adopt — positive upsampling or class weighting, a richer mapped target under cross-entropy, or pooling auxiliary same-domain data for validation — and how to measure them so the measurement is not fooled by fold noise or a noisy leaderboard. The proposed recommendation: test one balance move at a time against a frozen baseline on identical stable folds under the fixed official metric, judge moves by fold-stable local-CV movement rather than public-score differences, and keep decision-threshold work separate from the measured score when the official metric is ranking-based. [claim:recommendation-01] [claim:recommendation-02] [claim:recommendation-03]

The SIIM-ISIC Melanoma Classification records ground each move: the 2020 training split carried 1.76% positives versus 17.85% in prior-year ISIC data (source-reported, [first-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-validation-01)); the second-place author upsampled 2020 melanomas 7x (source-reported, [second-place target](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-target-01)); the first team reported roughly +0.01 for a 9-class diagnosis target under cross-entropy without an isolated ablation (source-reported, [first-place target](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-target-01)); and the fourth-place author found the best public-scoring model placed worst on the private leaderboard and advises trusting CV (source-reported, [fourth-place selection](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-4th-place-selection-01)). The measurement discipline that ties these moves together is editorial inference, not a reported protocol.

## Use when

- The positive class is a small minority of rows and the official metric ranks predictions (AUC-style), so class balance changes what the model learns without changing a scoring cut-off.
- Single validation folds are unstable — the SIIM-ISIC second-place author reports single validation folds were not stable and used 5-fold averages for every decision [second-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-validation-01).
- The public leaderboard covers a small, positive-sparse slice whose feedback is noisy — the documented SIIM-ISIC shake-up from CV 0.9638 to private 0.9490 [shake-up](/competitions/siim-isic-melanoma-classification/#evidence-shake-01) — or whenever local folds are your more reliable signal.
- You are reading a winning write-up that lists upsampling, relabeling, pseudo-labeling, or multi-year pooling and need to decide which of those moves is worth testing on your data.

## Avoid or adapt when

- If the official metric is threshold-based (accuracy, F1, or log loss at a cut-off), add a threshold-selection step on out-of-fold predictions and report it with its split and configuration; the separation in [claim:recommendation-03] reverses in that setting.
- If no auxiliary same-domain data exists, the pooled-validation move has nothing to pool: the first-place team's stability gain depends on auxiliary years with a materially higher positive rate [first-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-validation-01).
- If a balance move injects model-generated labels (pseudo-labeling), its validation numbers carry test-data influence and cannot be read as clean evidence: the second-place pseudo-labeled model saw test images while its 0.9438 CV was measured on 2020 folds [second-place pseudo-labeling](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-pseudolabel-01).
- If positives are not rare, ordinary model comparison applies; see the companion practice record `practice-model-comparison`.

## Procedure

1. Quantify the imbalance and the metric class: count positives per row split, and determine from the evaluation page whether the official metric scores ranking (AUC-style) or predictions at a cut-off. Record both before choosing moves.
2. Freeze the validation design per the companion practice record `practice-validation-checks`; use folds that preserve target proportions and record per-fold results, because single folds can be unstable [second-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-validation-01).
3. If auxiliary same-domain data exists, consider pooling it for validation stability while keeping a same-domain sanity metric beside the pooled metric — the first-place team tracked cv_all and cv_2020 separately [first-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-validation-01) — and note that a pooled-metric value is not comparable to a single-year CV value.
4. List candidate balance moves from the reports (positive upsampling, class weighting, a richer mapped target with cross-entropy, pseudo-labeling with an upsampling rule) and test each as one change against the frozen baseline: identical folds, identical model budget, official metric, per-fold deltas recorded.
5. Record every threshold inside a move as a move parameter — the second-place author's 0.5 pseudo-melanoma cut-off and 7x upsampling rule are examples [second-place pseudo-labeling](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-pseudolabel-01) [second-place target](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-target-01).
6. Judge each move by fold-stable local-CV movement under a pre-set keep/drop rule; treat public-leaderboard movement as weak feedback when the public slice is small and positive-sparse [lb-variance](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-lb-variance-01) [fourth-place selection](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-4th-place-selection-01).
7. Keep threshold selection for deployment separate: under a ranking metric it is not part of the measured score [metric](/competitions/siim-isic-melanoma-classification/#evidence-metric-01).

## Diagnostics and success criteria

- Compare per-fold deltas against the frozen baseline, not a single summary; check that each fold holds enough positives for the metric to be meaningful.
- Confirm upsampling or pseudo-labeling does not duplicate rows across the validation boundary — upsampling applied to validation rows would manufacture positives; the leakage boundary is the companion practice record `practice-leakage-boundaries`.
- A move is promising when most folds improve in the metric's direction under the pre-set rule; a gain that appears on one fold or only on the public leaderboard is not yet a reason to adopt.
- Stop and redesign if fold dispersion swamps the move's effect; none of the cited sources supplies a universal materiality threshold.

## Competition evidence and disagreements

All cited evidence comes from one competition, the SIIM-ISIC Melanoma Classification evidence map; every number below is source-reported at access time unless labelled editorial inference. [SIIM-ISIC evidence map](/competitions/siim-isic-melanoma-classification/)

Imbalance and moves (source-reported): the 2020 training split had 1.76% positives versus 17.85% in prior-year ISIC data, and the first-place team pooled 2018+2019+2020 data for validation stability, tracking cv_all and cv_2020 with triple stratified leak-free folds [first-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-validation-01). The first team replaced the binary target with a 9-class diagnosis target under cross-entropy, reporting a ~+0.01 boost with the MEL-class softmax probability as the prediction — author-reported, without an isolated ablation table in the inspected sources [first-place target](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-target-01). The second-place author relabeled to 3 classes and upsampled 2020 melanomas 7x, and pseudo-labeled the test set with a 0.5 melanoma cut-off plus 7x upsampling of pseudo-melanomas, calling pseudo-labeling key; no ablation against the same architecture without it is documented [second-place target](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-target-01) [second-place pseudo-labeling](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-pseudolabel-01).

Leaderboard noise and selection (source-reported): the first-place team described the public leaderboard as having huge variance from the small positive-sparse test slice, reported single-model LB–CV correlation as essentially zero, and excluded public-LB feedback from development [first-place lb-variance](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-1st-place-lb-variance-01); the documented shake-up moved the winner from CV 0.9638 to private 0.9490, with a commenter observing 886 gained places [shake-up](/competitions/siim-isic-melanoma-classification/#evidence-shake-01). The second author treated single folds as unstable and favored solutions with both reasonably high CV and LB [second-place validation](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-2nd-place-validation-01). The fourth author submitted three models, found the best-public model worst on private, concluded the highest public-scoring models "tend to be low-sensitivity" and overfit the public leaderboard, and advised trusting CV [fourth-place selection](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-4th-place-selection-01).

Metric class (source-reported, unresolved wording): the meta-Kaggle inventory records MCAUC maximized while the official overview's Evaluation prose describes a single area under the ROC curve; the relationship between the two wordings is unresolved in the sources, and all four registered teams report plain AUC-style scores [metric](/competitions/siim-isic-melanoma-classification/#evidence-metric-01). This practice treats the metric as ranking-based for the threshold-separation claim and flags the wording gap rather than resolving it.

Editorial inference: the measurement discipline — one move at a time, frozen folds, fixed metric, fold-stable judging, threshold separation — is editorial inference drawn from these reports, not a documented ablation protocol; none of the four teams ran the controlled comparison this procedure describes. Disagreement retained: the third-place team trained finals on all data without validation while a 28th-place commenter reported it "worked worse for us", so even reported winning configurations can fail elsewhere; this practice claims no balance move transfers numerically [third-place epochs](/competitions/siim-isic-melanoma-classification/#evidence-solution-siim-isic-3rd-place-epochs-01).

## Cost and alternatives

Each balance-move test costs one additional fold-series run at the baseline's budget, and none of the cited sources measures the cost of a balance move in isolation — the teams report final-system hardware (multi-GPU, TPU kernels) without per-move accounting. A cheaper first test is the upsampling rule, because it changes neither labels nor metric plumbing; testing it before relabeling or pseudo-labeling is an editorial ordering suggestion, not a reported sequence. A smaller authorized-data run can confirm the upsampling code and folds behave, but it cannot establish a ~0.01-scale gain like the one the first-place team reports. Measure any proposed workflow on your own hardware per the companion practice record `practice-compute-planning`.

## Next experiment

On data you are authorized to use and that contains a rare positive class, freeze one stratified fold assignment, one model, and one training budget; train the binary baseline, then the same model with positive-class upsampling at a fixed ratio (an editorial parameter choice, not a reported setting), and record per-fold AUC-style deltas under a keep/drop rule set before running. Keep the upsampling only if the rule is met; then test one richer-target variant if a mapped label set exists. This is a proposed experiment with no known expected result; it answers whether a single balance move survives fold-stable measurement, which none of the cited SIIM-ISIC sources isolates. See the [SIIM-ISIC evidence map](/competitions/siim-isic-melanoma-classification/) and the companion practice records `practice-validation-checks`, `practice-feature-families`, and `practice-leakage-boundaries`.

## Sources and review notes

Evidence is the SIIM-ISIC Melanoma Classification evidence map: the meta-Kaggle inventory row (metric), the first-place write-up and arXiv paper, the second-, third-, and fourth-place write-ups, all registered and reviewed in the [SIIM-ISIC guide](/competitions/siim-isic-melanoma-classification/). No reproduction or measured balance-move effect exists in the cited sources; the measurement discipline, the threshold/metric-class separation, and the upsampling-first ordering are editorial inference. Evidence scope is single-case because all cited claims come from one competition; this is not a consensus across competitions. Reviewer and review date are recorded when the independent exact-head review completes.