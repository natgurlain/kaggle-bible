---
{
  "schema_version": 1,
  "id": "competition-digit-recognizer",
  "status": "published",
  "title": "Digit Recognizer: shape checks before model complexity",
  "summary": "Compare four author neural workflows on validation protocol, techniques, reported results and resource scope, then run a bounded CPU pixel-centroid experiment.",
  "short_summary": "Compare four neural digit-classification workflows on validation, techniques, and compute scope, plus a CPU pixel-centroid exercise.",
  "reviewed_by": "review-digit subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)",
  "reviewed_at": "2026-12-05",
  "learning_goals": [
    "Check pixel shape and labels before model training.",
    "Fit model statistics inside each training fold.",
    "Keep representation changes separate from split and compute changes."
  ],
  "meta_kaggle_id": "3004",
  "kaggle_bible_completeness_level": 3,
  "kaggle_bible_completeness_label": "full-guide",
  "editorial_status": "published",
  "slug": "digit-recognizer",
  "kaggle_slug": "digit-recognizer",
  "competition_url": "https://www.kaggle.com/competitions/digit-recognizer",
  "end_date": null,
  "coverage": "reviewed",
  "modalities": [
    "image"
  ],
  "tasks": [
    "multiclass-classification"
  ],
  "dataset_characteristics": [
    "small-labeled-set"
  ],
  "metrics": [
    {
      "id": "accuracy",
      "name": "Accuracy",
      "direction": "maximize",
      "aggregation": "Fraction of correctly classified images",
      "source_id": "source-digits-official"
    }
  ],
  "solution_ids": [
    "solution-digits-juice",
    "solution-digits-land",
    "solution-digits-guptajay",
    "solution-digits-chinmayrane16"
  ],
  "practice_ids": [
    "practice-validation-checks",
    "practice-model-comparison"
  ],
  "source_ids": [
    "source-digits-official",
    "source-digits-juice",
    "source-digits-land",
    "source-digits-guptajay",
    "source-digits-chinmayrane16"
  ],
  "claims": [
    {
      "id": "task-01",
      "statement": "Digit Recognizer classifies 28×28 grayscale images into digits 0–9 and evaluates accuracy.",
      "kind": "source-reported",
      "evidence": [
        {
          "source_id": "source-digits-official",
          "locator": "Official Dataset Description; evaluation",
          "support_summary": "Kaggle describes 784 integer pixel fields 0–255, a label and the fraction of correctly classified test images."
        }
      ],
      "supports_claim_refs": [],
      "reproduction_ids": [],
      "conditions": "Official Getting Started task.",
      "limitations": "The competition file format is not a claim that a generated teaching pattern is a real handwritten digit or that canonical MNIST train/test sizes apply."
    },
    {
      "id": "experiment-01",
      "statement": "Compare training-only nearest-class centroids on raw pixels with one per-image L2-normalization change using the same five stratified folds.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-juice#approach-01",
        "solution-digits-land#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "Original bounded CPU lab with fixed pixel shape, row cap and split; normalization uses only each image itself.",
      "limitations": "The generated geometric patterns and centroid model reproduce neither CNN author pipeline nor handwritten-digit recognition quality."
    },
    {
      "id": "validation-compare-01",
      "statement": "Each workflow uses a different single holdout: juicebocks27 10% seed 2, Jay Gupta 5% seed 2, Chinmay Rane 10% seed 66, and John Land a 20% validation_split with a scaler fit before the split; none uses multi-fold cross-validation or an independently untouched model-selection test.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-juice#validation-01",
        "solution-digits-land#validation-01",
        "solution-digits-guptajay#validation-01",
        "solution-digits-chinmayrane16#validation-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial summary of the four pinned validation protocols.",
      "limitations": "Holdout sizes and seeds differ, so validation accuracies are not directly comparable across workflows."
    },
    {
      "id": "comparison-01",
      "statement": "Across the four inspected workflows, validation protocols differ (5% vs 10% vs 20% holdouts or a scaler-before-split), reported results mix single-holdout validation accuracy with author-reported leaderboard claims, and resource scope is mostly unstated hardware; no shared-budget comparison isolates a winning architecture.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-juice#approach-01",
        "solution-digits-land#approach-01",
        "solution-digits-guptajay#approach-01",
        "solution-digits-chinmayrane16#approach-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial comparison of the four pinned author records at their inspected revisions.",
      "limitations": "The comparison does not re-run any pipeline; differences in split, budget and hardware prevent a controlled architecture ranking."
    },
    {
      "id": "decisive-01",
      "statement": "BatchNorm, Dropout, L2 and learning-rate decay appear together in the stronger-reported variants but are never ablated, so they are merely present rather than shown decisive; the one clearly documented unsuccessful state is Jay Gupta's original overfitting model before those fixes.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-guptajay#approach-01",
        "solution-digits-guptajay#augmentation-01",
        "solution-digits-chinmayrane16#approach-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial reading of the pinned notebooks and README.",
      "limitations": "No source ablates a single technique, so decisive-versus-present cannot be established from these records alone."
    },
    {
      "id": "unsuccessful-01",
      "statement": "Only Jay Gupta documents an unsuccessful state: the README reports the original model overfitted at 30 epochs before augmentation, learning-rate decay, Dropout, BatchNorm and L2 were added; the other records document no failed attempts.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-guptajay#approach-01"
      ],
      "reproduction_ids": [],
      "conditions": "Author-reported bias/variance notes in the pinned README.",
      "limitations": "The pre-fix accuracy is not given, so the size of the improvement is unknown."
    },
    {
      "id": "repro-01",
      "statement": "Reproducibility is code-available but not executed for any record: juicebocks27 reports a CPU run (about 77-84 s/epoch), while Jay Gupta (about 4 s/epoch) and Chinmay Rane (about 19-26 s/epoch) do not state hardware, and John Land's repository is now unavailable.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-juice#resource-hardware-01",
        "solution-digits-guptajay#resource-timing-01",
        "solution-digits-chinmayrane16#resource-timing-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial summary of the pinned reproducibility and resource records.",
      "limitations": "No pipeline was re-run here; hardware and total wall time are mostly unstated."
    },
    {
      "id": "transfer-01",
      "statement": "These workflows transfer as study hypotheses, not as verified recipes: none establishes a shared-budget winning architecture, leaderboard claims are author-reported with ambiguous or disagreeing splits, and hardware is mostly unstated.",
      "kind": "editorial-inference",
      "evidence": [],
      "supports_claim_refs": [
        "solution-digits-juice#approach-01",
        "solution-digits-guptajay#result-v2-01",
        "solution-digits-chinmayrane16#result-lb-01"
      ],
      "reproduction_ids": [],
      "conditions": "Editorial synthesis across the four pinned records.",
      "limitations": "Transfer claims are bounded by the absence of controlled reproduction and independent verification."
    }
  ],
  "learning_card": {
    "outcome": "Compare raw and normalized image centroids on unchanged folds and explain image-shape, writer-grouping and distribution-shift limits.",
    "prerequisites": [
      "Read flattened 28 by 28 pixel arrays, class labels and accuracy."
    ],
    "actual_data_access": {
      "instructions": "For actual-data work, obtain authorized train.csv from the official data page. Sign-in and rule acceptance may be required. Competition data is not bundled.",
      "url": "https://www.kaggle.com/competitions/digit-recognizer/data"
    }
  }
}
---

# Digit Recognizer: shape checks before model complexity

The official input is 28×28 grayscale pixels and the target is a digit 0–9, scored by accuracy. [claim:task-01] This comparative guide inspects four author neural workflows on validation protocol, techniques, reported results and resource scope, and pairs them with a small original CPU exercise that teaches the fitting and validation loop.

## Problem, data, and evaluation

The official training format contains a label plus 784 integer pixel columns, named pixel0 through pixel783, with values 0–255. Predictions are digit labels and the metric is accuracy. [claim:task-01] The lab accepts this pixel layout from an authorized CSV, with a declared bounded prefix sample rather than the full competition dataset. No competition images are distributed here. Obtain them on Kaggle after reviewing and accepting current rules yourself; no download or submission is automated.

## Validation strategy

The four workflows use different single-holdout protocols, so their validation accuracies are not directly comparable. [claim:validation-compare-01] juicebocks27 holds out a random 10% with seed 2 and no explicit stratification, augmenting only training images. [View evidence](#evidence-solution-digits-juice-validation-01) Jay Gupta holds out 5% (2100 rows) with seed 2 and standardizes per split. Chinmay Rane holds out a random 10% with seed 66 and passes it as validation_data during fit_generator. John Land fits a MinMaxScaler before a 20% validation_split and times training with process_time, which is neither fold-isolated scaling nor wall-time benchmarking. [View evidence](#evidence-solution-digits-land-validation-01) The exercise instead computes class means inside folds and uses per-image normalization without population fitting. Random class stratification still does not establish generalization across writers or shifts; a prefix sample can also be biased, so report its row cap and class counts rather than claiming a full-data result.

## Top-solution comparison

| Workflow | Validation | Reported result | Resource scope |
| --- | --- | --- | --- |
| juicebocks27 | 10% holdout, seed 2 | val accuracy 0.9945 (notebook); no leaderboard score | CPU (~77–84 s/epoch) |
| Jay Gupta | 5% holdout, seed 2 | val accuracy 0.9962 (v2); "99.557% Kaggle test", rank 351 (split unspecified) | ~4 s/epoch, hardware unstated |
| Chinmay Rane | 10% holdout, seed 66 | val accuracy 0.9952; README claims 99.66% public LB (title says 99.67%) | ~19–26 s/epoch, hardware unstated |
| John Land | 20% validation_split, scaler fit before split | none reported | unknown |

[claim:comparison-01] No record establishes a shared-budget winning architecture: splits, budgets and hardware differ, and leaderboard figures are author-reported. Treat them as study hypotheses and audit each split and preprocessing order before reuse.

## Decisive techniques and evidence

BatchNorm, Dropout, L2 and learning-rate decay appear together in the stronger-reported variants but are never ablated, so they are merely present rather than shown decisive. [claim:decisive-01] Jay Gupta's notebook defines an augmentation generator and calls datagen.fit(X_train), yet the recorded final fit passes X_train directly, so augmentation's application in the reported run is unclear. [View evidence](#evidence-solution-digits-guptajay-augmentation-01) juicebocks27 and Chinmay Rane do pass their generators through datagen.flow and fit_generator, so augmentation is at least wired into training there.

## Unsuccessful approaches

Only Jay Gupta documents an unsuccessful state: the README reports the original model overfitted at 30 epochs before augmentation, learning-rate decay, Dropout, BatchNorm and L2 were added. [claim:unsuccessful-01] The pre-fix accuracy is not given, so the size of the improvement is unknown. The other records document no failed attempts.

## Compute and reproduction

Reproducibility is code-available but not executed for any record. [claim:repro-01] juicebocks27 reports a CPU run (~77–84 s/epoch, "CUDA not Available"); Jay Gupta (~4 s/epoch) and Chinmay Rane (~19–26 s/epoch) do not state hardware; John Land's repository is now unavailable (404). No pipeline was re-run here, and total wall time and memory are mostly unstated.

## Transferable lessons and limits

These workflows transfer as study hypotheses, not as verified recipes. [claim:transfer-01] None establishes a shared-budget winning architecture; leaderboard claims are author-reported with ambiguous or disagreeing splits; and hardware is mostly unstated. Audit split and preprocessing order, budget and hardware before reusing any of them.

## Suggested first experiment

[Run the pixel-centroid exercise](/exercises/#exercise-digit-centroids). Compare raw-pixel nearest-class centroids with one per-image L2-normalization change on the same five stratified folds. Keep shape, seed, row cap and accuracy fixed; calculate each class centroid from training rows only. [claim:experiment-01] The default generated geometric patterns are not handwriting or MNIST samples. Their score demonstrates the workflow, not real digit-recognition performance.

## Current learner role

**Outcome:** check the 28×28 / 784-pixel layout, fit nearest-class centroids inside training folds, and compare one per-image L2 change under the same validation. Prerequisites are flattened image arrays, labels 0–9, vector length, class means and accuracy, plus running the pinned Python script. A neural model is not required.

**Execution state:** the [published centroid project](#exercise-digit-centroids) is a runnable generated teaching fixture with a measured fixture receipt. Its 200 geometric patterns are not handwritten digits, MNIST samples or competition images. Actual-data execution and its resource needs remain unverified. Competition input access must be established separately on the [official data page](https://www.kaggle.com/competitions/digit-recognizer/data); no competition images are bundled.

**Next task:** an explicitly unassigned maintainer must establish authorized local input access and prepare the safe actual-data adapter described below. Keep the current fixture receipt, data artifact and code pins intact. Optional legacy CSV mode writes normalized rows into a local `*-data.json`; keep that file private rather than publishing it as a verification artifact.

## Bounded future actual-data experiment

This is a planned port, not an executed result. Its data-access owner is **maintainer — unassigned**; the next action is to record current rules/access authorization, authorized local input provenance and header/class checks before writing or running the port.

1. **Freeze input and validation.** Use at most the first 1000 authorized training rows in their recorded file order. Declare the exact prefix length and input file hash before fitting. Require `label,pixel0,...,pixel783` in order, 784 finite values in 0–255 and integer labels 0–9; require at least five examples of every digit. Keep five label-stratified folds with seed 17, and retain the private assignment plus a public split fingerprint. A prefix may be biased and does not establish writer-held-out or full-data performance. If class coverage fails, stop; changing the sample requires a newly declared scope and a fresh comparison.
2. **Baseline and one change.** Fit raw-pixel class centroids using training rows only. Compare per-image L2-normalized centroids on exactly those folds; the zero-length image remains the zero vector. Keep metric (accuracy), shape, row cap and seed fixed. No neural model, augmentation, tuning loop or leaderboard submission is required. A worse result is still an informative completed comparison.
3. **Diagnostics.** Record aggregate class counts, blank-image counts, each fold's accuracy difference, per-class accuracy and a ten-class confusion matrix for both methods. Publish only permitted aggregate summaries through the closed diagnostic JSON contract; do not publish images, pixel arrays, row identifiers or private assignments. Explain which class errors disagree and why this split cannot establish generalization across writers or image shifts.
4. **Measure resources and retain limits.** Pin script, notebook, environment and any imported helper; the notebook must execute the shared script. Measure full parse/validation/fit/predict/diagnostic wall time, per-method wall time and peak process RSS with a documented measurement boundary. Record CPU/platform, Python/dependency versions, thread count and exact sample/split/configuration in permitted receipt fields or diagnostic summaries. Runtime, process memory and learner completion time are currently unknown; the existing traced-allocation fixture receipt is not this budget. Preserve negative outcomes and sampling limits.
5. **Publication gate.** Build a successful actual-data receipt with fingerprint-only public inputs and diagnostic artifacts under the [project readiness contract](https://github.com/natgurlain/kaggle-bible/blob/main/docs/content-model.md#learning-project-readiness-incremental-version-1-extension). The old CSV runner's raw-row artifact and `reader-provided-data` label do not satisfy that contract. Until authorized execution and evidence review occur, this port stays planned and cannot replace the synthetic receipt or be called actual-data verified.

## Sources, gaps, and corrections

Author pipelines, foreign dependencies and competition images were not executed here. Source ranks, comparable gains, hardware, full-pipeline wall time and memory, and historical reproduction remain unknown except where a notebook prints them. John Land's repository returned 404 at the 2026-12-05 inspection and has no Wayback Machine snapshot; its record is retained and the access problem is labelled. Generated patterns are deliberately separate from MNIST and Kaggle data. Full current rules were not inspected; review them on Kaggle before obtaining data or entering.

## Unresolved questions

Does the same CNN/augmentation change help under an unchanged split and training budget? How do writer grouping or image shifts alter results? Submit a precise source locator and actual authorized-data receipt with shape, sample, split and resource scope for a correction or new experiment.
