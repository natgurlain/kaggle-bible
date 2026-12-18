---
schema_version: 1
id: practice-metric-difference-anchoring
slug: metric-difference-anchoring
status: published
title: "Anchor metric differences to locally computed baselines and noise"
summary: "How to decide whether a score difference is meaningful when the official metric is ordering-only, its normalization may depend on an unpublished class balance, and reported scores come from different splits and seeds; worked through the Porto Seguro top-three reports, with metric-shape and split-reading illustrations from the GoDaddy and TGS Salt guides."
reviewed_by: review-practice-porto subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
topic: validation
evidence_scope: single-case
single_case_rationale: >-
  The noise-anchor procedure (recommendation-02: no-skill reference,
  fold-to-fold spread, and the materiality stop rule) rests on
  competition-porto-seguro-safe-driver-prediction alone. The
  competition-tgs-salt-identification-challenge references (IoU-sweep
  metric shape, the fold-noise stop rule proposed by its bounded
  experiment, and the public/private post-processing divergence) and the
  competition-godaddy-microbusiness-density-forecasting references (SMAPE
  shape, the dec/dec data dispute, the one-month public versus
  three-month private horizons, the per-county sensitivity computation,
  and a variable that worked on the public leaderboard but failed in CV)
  illustrate recommendation-01 (metric-shape reading) and
  recommendation-03 (split-local anchors); no cited claim outside Porto
  Seguro measures the noise-anchor step, so the multi-competition
  references do not constitute recurring evidence.
modalities:
  - tabular
tasks:
  - binary-classification
dataset_characteristics:
  - imbalanced
techniques: []
evidence_claim_refs:
  - "competition-porto-seguro-safe-driver-prediction#metric-01"
  - "competition-porto-seguro-safe-driver-prediction#gaps-01"
  - "competition-porto-seguro-safe-driver-prediction#experiment-01"
  - "solution-porto-seguro-1st#validation-01"
  - "solution-porto-seguro-1st#unsuccessful-01"
  - "solution-porto-seguro-2nd#validation-01"
  - "solution-porto-seguro-2nd#score-02"
  - "solution-porto-seguro-3rd#validation-01"
  - "solution-porto-seguro-3rd#unsuccessful-01"
  - "competition-tgs-salt-identification-challenge#metric-01"
  - "competition-tgs-salt-identification-challenge#experiment-01"
  - "competition-tgs-salt-identification-challenge#postproc-4th-01"
  - "competition-godaddy-microbusiness-density-forecasting#metric-01"
  - "competition-godaddy-microbusiness-density-forecasting#data-quality-01"
  - "competition-godaddy-microbusiness-density-forecasting#horizon-01"
  - "solution-godaddy-2nd#data-quality-01"
  - "solution-godaddy-2nd#scale-variable-01"
source_ids:
  - source-porto-seguro-official
  - source-porto-seguro-1st
  - source-porto-seguro-2nd
  - source-porto-seguro-2nd-code
  - source-porto-seguro-3rd
  - source-porto-seguro-leaderboard
claims:
  - id: recommendation-01
    statement: "Write down what the official metric rewards before comparing any scores: whether it consumes predictions only as an ordering or also their probability magnitudes, its direction, and whether its normalization depends on class balance. For an ordering-only metric, probability calibration earns nothing in the score, so check calibration separately and only when a downstream decision uses probability magnitudes."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-porto-seguro-safe-driver-prediction#metric-01"
      - "competition-tgs-salt-identification-challenge#metric-01"
      - "competition-godaddy-microbusiness-density-forecasting#metric-01"
      - "solution-godaddy-2nd#data-quality-01"
    reproduction_ids: []
    conditions: "The official evaluation text states the metric computation, including what it consumes and how it is normalized."
    limitations: "Porto Seguro scores an ordering-only Normalized Gini with a class-balance-dependent normalization; the conclusion that calibration earns nothing follows from that definition and is not measured by any cited source. Magnitude-sensitive metrics such as GoDaddy's SMAPE and TGS Salt's IoU-sweep MAP still need the shape-reading step — what the metric consumes, its direction, and how it normalizes — but calibration and magnitude quality are part of their score, so the calibration check does not apply to them."
  - id: recommendation-02
    statement: "Anchor every score difference to reference points computed on the same frozen folds: a no-skill reference, the metric implementation, and the fold-to-fold spread of repeated runs of one configuration. Treat a difference as established only when it exceeds both the recorded spread and the spacing between reference points; when a normalization constant depends on an unpublished class-balance quantity, record that quantity as unknown instead of estimating it."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "competition-porto-seguro-safe-driver-prediction#gaps-01"
      - "competition-porto-seguro-safe-driver-prediction#experiment-01"
      - "solution-porto-seguro-2nd#validation-01"
      - "solution-porto-seguro-3rd#validation-01"
      - "competition-tgs-salt-identification-challenge#experiment-01"
    reproduction_ids: []
    conditions: "The reader can compute the official metric locally on frozen folds and can afford repeated runs of one configuration to measure fold-to-fold spread."
    limitations: "No cited source measures how large a difference must be before it counts; the stop rule mirrors the Porto guide bounded experiment, which stops when fold-to-fold variance swamps the difference, and the teams seed-averaging, not a measured threshold. The TGS Salt guide proposes the same stop rule for its IoU-sweep experiment; that is a proposal, not a measured threshold. The no-skill reference computation is editorial guidance, not a reported team step."
  - id: recommendation-03
    statement: "Keep every anchor inside one split and protocol: the same configuration can read differently on local cross-validation, public, and private splits, so record which split and seed protocol each reference point and each compared score belongs to, and never reuse an anchor across splits or protocols."
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - "solution-porto-seguro-2nd#score-02"
      - "solution-porto-seguro-1st#validation-01"
      - "solution-porto-seguro-3rd#validation-01"
      - "competition-tgs-salt-identification-challenge#postproc-4th-01"
      - "competition-godaddy-microbusiness-density-forecasting#horizon-01"
      - "solution-godaddy-2nd#scale-variable-01"
    reproduction_ids: []
    conditions: "The reader reports local, public, and private results, or reads write-ups that do, and each number carries its split label."
    limitations: "Split-reading divergences are source-reported in three competitions — Porto's second place reading 0.294 local CV, 0.284 public and 0.29008 private; TGS Salt's fourth place reporting +0.010~0.011 public versus +0.001 private for its post-processing rules; GoDaddy's one-month public versus three-month private scoring and a variable that worked on the public leaderboard but failed in CV — but none is a measured law about how splits shift scores. The three Porto protocols differ, and choosing between them belongs to the companion comparability practice, not to this anchoring rule."
---

# Anchor metric differences to locally computed baselines and noise

## Decision

Decide whether a score difference is real before acting on it. The proposed recommendation: read what the official metric rewards first, anchor every difference to reference points computed on your own frozen folds, and keep each anchor inside one split and protocol. An ordering-only metric on an imbalanced target can score two very different prediction systems similarly, and an unpublished class balance can leave a normalization constant unknown. [claim:recommendation-01] [claim:recommendation-02] [claim:recommendation-03]

## Use when

- The official metric is ordering-based, such as Normalized Gini or an AUC-like score, or it is normalized by a quantity that depends on class balance.
- The target is imbalanced and you are about to compare local cross-validation runs, model variants, or competing write-ups.
- You are about to say variant B beats variant A from two numbers whose splits, seeds, or protocols do not yet line up.
- A write-up reports a failed attempt as simply not working, without a configuration or a magnitude.

## Avoid or adapt when

Magnitude-sensitive metrics such as log loss, RMSE, SMAPE or an IoU-sweep MAP reward probability or overlap quality directly, so the ordering-only reading does not apply and calibration or magnitude quality is part of the score itself; record their shape anyway — what they consume, their direction, and how they normalize — as the GoDaddy and TGS Salt guides document [GoDaddy metric](/competitions/godaddy-microbusiness-density-forecasting/#evidence-metric-01) [TGS Salt metric](/competitions/tgs-salt-identification-challenge/#evidence-metric-01). If the metric normalization constant is published and the class balance is known, skip the unknown-quantity step and compute the ceiling directly. Ranking two solutions reported scores against each other is a different decision: use the companion practice record `practice-fold-scheme-comparability`, while this practice anchors differences within one evaluation setup. Choosing the fold scheme that matches the prediction boundary is the companion record `practice-validation-checks` job.

## Procedure

1. Write the metric reward shape from the official evaluation text: what it consumes (ordering-only versus probability magnitudes), its direction, its normalization, and whether its normalization depends on class balance. Porto Seguro scores an ordering-only Normalized Gini normalized by the theoretical maximum (1 - frac_pos) / 2, so that the maximum score is 1 [metric anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-metric-01). This definition is source-reported.
2. If the normalization depends on an unpublished quantity, record that quantity as unknown. The official Porto page does not publish the positive-class rate frac_pos, so the dataset exact theoretical maximum in raw Gini terms is a documented gap [gaps anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-gaps-01). Compute the positive rate only from data you are authorized to use, and do not compare scores across datasets with different class balances as if the normalization made them equally demanding.
3. Freeze one split and one seed protocol. Compute a no-skill reference for the metric on the same folds — for an ordering metric, predictions carrying no information, such as randomly shuffled ordering — and record it beside the metric direction before any candidate comparison.
4. Measure fold-to-fold noise by repeating one configuration across seeds. The second-place team repeated five seeds over five stratified folds with rank-averaged predictions and submitted only when weighted-average local CV improved [second-place validation](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-2nd-validation-01); the third-place author averaged four to eight seed runs for stability [third-place validation](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-3rd-validation-01); the first-place author used fixed-seed five-fold without stratification [first-place validation](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-1st-validation-01).
5. Interpret a candidate difference only against these anchors. Call it established when it exceeds both the recorded fold spread and the spacing between reference points; otherwise report it as unresolved. The Porto guide bounded experiment applies exactly this stop rule, stopping if fold-to-fold variance swamps the difference [experiment anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-experiment-01).
6. Keep every anchor split-local. The second-place team best network read 0.294 local CV, 0.284 public, and 0.29008 private [second-place scores](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-2nd-score-02): one configuration, three readings, none of them interchangeable.
7. If the metric is ordering-only, do not read probability calibration from it. Check calibration separately, for example with log loss or a reliability plot on held-out rows, and only when a downstream decision uses probability magnitudes.
8. Record beside every score the split, the seed protocol, the anchors used, and what the metric cannot see: magnitude, calibration, and per-class behaviour.

<figure style="margin: 1.5rem 0;">
  <svg role="img" aria-label="Metric anchoring diagram showing a no-skill reference, baseline score with fold-spread noise band, an unresolved candidate inside the band, an established candidate beyond the band, and a separate public leaderboard axis" viewBox="0 0 820 245" style="width:100%;height:auto;display:block;color:currentColor">
    <rect x="8" y="8" width="804" height="229" rx="12" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
    <text x="28" y="36" font-size="14" font-weight="700" fill="currentColor">Anchor candidate deltas to fold spread inside one split</text>
    <text x="28" y="54" font-size="11" fill="currentColor" fill-opacity="0.68">Schematic only (not measured scores): compare deltas against reference points computed on identical folds</text>
    <!-- Main local CV axis -->
    <text x="28" y="84" font-size="10.5" font-weight="600" fill="currentColor" fill-opacity="0.7">LOCAL FROZEN FOLDS (higher = better example)</text>
    <line x1="60" y1="126" x2="760" y2="126" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5" />
    <!-- Fold spread band around baseline -->
    <rect x="275" y="106" width="170" height="40" rx="4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="4 2" />
    <text x="360" y="100" font-size="9.5" text-anchor="middle" fill="currentColor" fill-opacity="0.72">baseline fold-to-fold spread</text>
    <!-- No-skill marker -->
    <circle cx="110" cy="126" r="6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1" />
    <text x="110" y="154" font-size="10.5" font-weight="600" text-anchor="middle" fill="currentColor">No-skill ref</text>
    <text x="110" y="168" font-size="9.5" text-anchor="middle" fill="currentColor" fill-opacity="0.65">(shuffled order)</text>
    <!-- Baseline marker -->
    <circle cx="360" cy="126" r="6" fill="currentColor" fill-opacity="0.75" />
    <text x="360" y="158" font-size="10.5" font-weight="600" text-anchor="middle" fill="currentColor">Baseline</text>
    <!-- Candidate A (unresolved) -->
    <circle cx="415" cy="126" r="6" fill="none" stroke="currentColor" stroke-width="2" />
    <text x="452" y="158" font-size="10.5" text-anchor="middle" fill="currentColor">Cand A (unresolved)</text>
    <text x="452" y="172" font-size="9.5" text-anchor="middle" fill="currentColor" fill-opacity="0.65">inside noise band</text>
    <!-- Candidate B (established) -->
    <circle cx="660" cy="126" r="6.5" fill="currentColor" />
    <text x="660" y="158" font-size="10.5" font-weight="600" text-anchor="middle" fill="currentColor">Cand B (established)</text>
    <text x="660" y="172" font-size="9.5" text-anchor="middle" fill="currentColor" fill-opacity="0.65">exceeds spread</text>
    <!-- Separate public LB note -->
    <rect x="28" y="190" width="764" height="32" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="4 3" />
    <text x="410" y="210" font-size="10.5" text-anchor="middle" fill="currentColor">Separate split: keep public LB and private LB on their own split-local anchors — never mix a public delta with a local noise band</text>
  </svg>
  <figcaption style="font-size:0.85rem;opacity:0.78;margin-top:0.5rem;">Editorial reference diagram illustrating noise-anchored comparisons. Set the materiality rule before inspecting candidate scores.</figcaption>
</figure>

**Editorial reference pattern (not a competition reproduction):**

```python
import numpy as np


def paired_fold_summary(baseline_folds, candidate_folds, min_material_delta=0.0):
    """Compare paired fold scores against fold spread and a pre-set threshold."""
    base = np.asarray(baseline_folds, dtype=float)
    cand = np.asarray(candidate_folds, dtype=float)
    assert base.shape == cand.shape and base.ndim == 1, "Provide aligned 1D fold arrays"

    deltas = cand - base
    mean_delta = float(deltas.mean())
    base_spread = float(base.std(ddof=1)) if len(base) > 1 else 0.0
    delta_std = float(deltas.std(ddof=1)) if len(deltas) > 1 else 0.0

    # Paired bootstrap interval over folds (small n_folds => treat cautiously).
    rng = np.random.default_rng(42)
    boots = rng.choice(deltas, size=(2000, len(deltas)), replace=True).mean(axis=1)
    ci_low, ci_high = np.quantile(boots, [0.025, 0.975])

    established = (mean_delta > max(min_material_delta, base_spread)) and (ci_low > 0.0)
    return {
        "mean_delta": mean_delta,
        "baseline_fold_std": base_spread,
        "delta_fold_std": delta_std,
        "bootstrap_95_ci": (float(ci_low), float(ci_high)),
        "status": "established" if established else "unresolved",
    }
```

## Diagnostics and success criteria

The no-skill reference should reproduce the value the metric definition implies for informationless predictions on your folds; if it does not, the metric implementation or the split is wrong before any comparison starts. Every compared row should name the split, protocol, seeds, and per-fold values, because a summary number without per-fold spread cannot pass this check. A claimed difference must exceed the recorded fold spread to count; these sources contain no universal threshold, so set the materiality rule before running, as the guide stop condition implies [experiment anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-experiment-01). Negative results quoted without magnitude are diagnostics gaps, not evidence: the third-place author reports feature interactions and target encoding did not work and CatBoost could not scrape anything from categorical features, with no published configurations or numbers [third-place negatives](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-3rd-unsuccessful-01).

## Competition evidence and disagreements

The noise-anchor procedure is grounded in one competition, Porto Seguro Safe Driver Prediction; the metric-shape and split-reading steps are additionally illustrated by the TGS Salt and GoDaddy evidence maps, and the evidence scope stays single-case for the recorded reason (see `single_case_rationale`).

The metric shape is source-reported: the official evaluation computes an ordering-based Normalized Gini normalized by the theoretical maximum (1 - frac_pos) / 2 [metric anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-metric-01), and the official page does not publish the positive-class rate, so the exact theoretical maximum for this dataset is a documented gap [gaps anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-gaps-01). Noise handling differs across the three top teams: fixed-seed five-fold without stratification (first place) [first-place validation](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-1st-validation-01), five stratified seeds with rank-averaged predictions and local-CV-gated submissions (second place) [second-place validation](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-2nd-validation-01), and four to eight averaged seed runs on consecutive blocks of pre-shuffled data (third place) [third-place validation](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-3rd-validation-01). The guide records that no shared split, seed, or metric configuration exists between these reports, so their CV values must not be ranked against each other [validation strategy](/competitions/porto-seguro-safe-driver-prediction/#validation-strategy).

Scale context comes from author-reported negatives: the first-place author GAN experiment produced a weak CV in the low 0.28x, and the same author lists upsampling, deeper autoencoders, KNN, PCA, factor models, and nonlinear stacking among what did not work, without ablation tables [first-place negatives](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-1st-unsuccessful-01). The third-place author reports feature interactions and target encoding did not work and CatBoost could not scrape anything from categorical features, with no published configurations or magnitudes [third-place negatives](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-3rd-unsuccessful-01). The second-place team component scores diverge across splits and sit below the team official final: the best network read 0.294 local CV, 0.284 public, and 0.29008 private, while the released kernels report 0.29008 and 0.29124 [second-place scores](/competitions/porto-seguro-safe-driver-prediction/#evidence-solution-porto-seguro-2nd-score-02).

TGS Salt illustrates the metric-shape step with an unusual official metric: mean average precision swept over IoU thresholds 0.5–0.95, per-threshold precision averaged per image and then over the test set [metric anchor](/competitions/tgs-salt-identification-challenge/#evidence-metric-01). Its bounded experiment applies exactly this practice's stop rule: compare per-fold IoU-sweep scores with and without one deterministic change and stop if the difference is within fold-to-fold noise [experiment anchor](/competitions/tgs-salt-identification-challenge/#evidence-experiment-01). The split-locality step is illustrated by the fourth-place post-processing divergence — about +0.010~0.011 on the public leaderboard versus +0.001 privately for the same ~10 handcrafted rules [post-processing anchor](/competitions/tgs-salt-identification-challenge/#evidence-postproc-4th-01) — and the eleventh-place team's documented observation that private scores were generally higher than public across teams, so readings across teams and splits are not interchangeable [split anomaly](/competitions/tgs-salt-identification-challenge/#evidence-split-anomaly-01).

GoDaddy illustrates both steps under a relative metric. SMAPE is minimized with a both-zero convention [metric anchor](/competitions/godaddy-microbusiness-density-forecasting/#evidence-metric-01), and the second-place author computed the metric's local scale before trusting comparisons — a per-county SMAPE contribution of about 0.0638 for a zero-to-nonzero change while most models predict about 0.5% monthly change [per-county sensitivity](/competitions/godaddy-microbusiness-density-forecasting/#evidence-solution-godaddy-2nd-data-quality-01). The public and private readings are not interchangeable: the public leaderboard scored one future month while the private leaderboard scored three [horizon anchor](/competitions/godaddy-microbusiness-density-forecasting/#evidence-horizon-01), and the second-place author's `scale` variable "seemed to work in forecasting the public leaderboard but did terribly" in CV [scale variable](/competitions/godaddy-microbusiness-density-forecasting/#evidence-solution-godaddy-2nd-scale-variable-01). The December 2022 data dispute shows that leaderboard differences themselves can be unreliable when the data is wrong: dec/dec SMAPE measured 0.639 for the disputed month versus 0.00 agreement for every other month, and the first-place author's probing lead over the top 20 shrank from about 0.2 to about 0.08 after the snafu [data-quality anchor](/competitions/godaddy-microbusiness-density-forecasting/#evidence-data-quality-01).

Disagreement to retain: these are author reports on incompatible protocols, none reproduced here, and none measures how much metric interpretation changes a decision. The anchoring procedure is editorial inference grounded in these source-reported facts; the stop rule mirrors the guide bounded experiment rather than a measured threshold [experiment anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-experiment-01).

## Cost and alternatives

Anchoring costs extra runs. The no-skill reference is cheap, but measuring fold spread means repeating one configuration across seeds; the Porto teams five-seed and four-to-eight-run averaging implies that cost, and no source measures it. A smaller alternative is one seed per fold with an explicit noise-unknown label: it still supports the metric-shape reading and the split-local anchors, but it cannot support the noise-based stop rule, and a single-run difference should then be reported as unresolved rather than established.

## Next experiment

On data you are authorized to use, freeze one stratified five-fold split and compute Normalized Gini for three arms: a random-ordering no-skill reference, one gradient-boosting configuration run across five seeds, and the same configuration with one bounded change such as calc-feature removal following the guide own first experiment [experiment anchor](/competitions/porto-seguro-safe-driver-prediction/#evidence-experiment-01). Report per-fold values, the seed-to-seed spread, and the reference spacing; set the materiality rule before comparing the second and third arms, and stop if their difference sits inside the spread. This is a proposed experiment with no known expected result and does not predict any winning score. See the [Porto Seguro full guide](/competitions/porto-seguro-safe-driver-prediction/) and the companion records `practice-validation-checks` and `practice-fold-scheme-comparability`.

## Sources and review notes

Evidence is the official evaluation text and the three top-three solution reports plus the second-place released kernel, all registered and reviewed in the [Porto Seguro full guide](/competitions/porto-seguro-safe-driver-prediction/); the TGS Salt and GoDaddy illustrations come from those two published evidence maps and their registered sources. No reproduction or measured metric-interpretation effect exists in the cited sources; the anchoring method and the calibration check are editorial inference. Evidence scope is single-case: the noise-anchor procedure rests on the Porto Seguro reports alone, and the TGS Salt and GoDaddy references illustrate the metric-shape and split-locality steps without measuring the anchoring step; the `single_case_rationale` frontmatter field records this decision machine-readably for `pnpm check-content`. Extension 2026-12-08 (issue #229): added the TGS Salt and GoDaddy evidence references, claim supports and body links; this extension goes through exact-head review on its pull request, and the reviewer receipt above is historical and unchanged.
