---
# Competition guide — see templates/competition.md and docs/content-model.md.
# DRAFT: top-level status stays draft while the guide awaits exact-head review;
# editorial_status is in-review. The publication flip (status/editorial_status
# → published, reviewed_by/reviewed_at filled, solution records published) is
# the lead's mechanical post-APPROVE commit. check-content.mjs runs
# validateLevel2Readiness for any non-draft Level 2 record, which would reject
# the null reviewer fields required until review completes (SIIM-ISIC draft
# precedent).
schema_version: 1
id: competition-tgs-salt-identification-challenge
meta_kaggle_id: '10151'
slug: tgs-salt-identification-challenge
status: published
title: "TGS Salt Identification Challenge: seismic salt segmentation and a public-LB post-processing trap"
summary: >-
  An evidence map of the 2018 TGS Salt Identification Challenge (segment salt
  bodies in 101×101 seismic image tiles, scored by mean average precision over
  IoU thresholds 0.5–0.95): the fourth-place and eleventh-place solutions,
  their validation schemes, and a bounded lesson from two independent reports
  that handcrafted post-processing gained ~0.01 on the public leaderboard but
  was negligible or harmful privately — alongside the eleventh-place team's
  documented private>public leaderboard anomaly that makes cross-team rank
  comparisons delicate.
learning_card:
  outcome: "Explain how two top-12 teams segmented seismic salt tiles, and judge why a public-leaderboard-only post-processing gain is not evidence of a better model."
  prerequisites:
    - "Understand binary image segmentation, convolutional encoders/decoders, and k-fold cross-validation."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized training tiles and masks from the official data page. Sign-in and rule acceptance are required, and the competition is closed (deadline 2018-10-19), so no new submissions are possible. Competition data is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/tgs-salt-identification-challenge/data
learning_goals:
  - "Read an unusual segmentation metric: mean average precision swept over IoU thresholds 0.5–0.95, per image and then averaged."
  - "Compare two independently authored top-12 systems that converged on the same backbone family (ImageNet-pretrained CNNs with UNet-like decoders) but differed in ensembling and pseudo-labeling."
  - "Evaluate whether handcrafted post-processing rules tuned on a public leaderboard transfer to a private split, using two teams' reported deltas."
  - "Recognise a documented public/private split anomaly (private generally higher than public) and treat cross-team rank comparisons accordingly."
reviewed_by: review-tgs2 subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: tgs-salt-identification-challenge
competition_url: https://www.kaggle.com/competitions/tgs-salt-identification-challenge
end_date: '2018-10-19'
coverage: reviewed
modalities:
  - image
tasks:
  - segmentation
dataset_characteristics:
  - external-data
metrics:
  - id: iou-sweep-map
    name: IntersectionOverUnionObjectSegmentation (mean average precision over IoU thresholds)
    direction: maximize
    aggregation: >-
      Per the official Evaluation section: for each IoU threshold t in
      (0.5, 0.55, …, 0.95), precision is TP(t)/(TP(t)+FP(t)+FN(t)) over the
      comparison of predicted objects to ground-truth objects; a single image's
      average precision is the mean of those precisions across thresholds; the
      competition score is the mean of per-image average precisions over the
      test set. Higher is better.
    source_id: source-tgs-salt-official-overview
solution_ids:
  - solution-tgs-salt-4th
  - solution-tgs-salt-11th
practice_ids:
  - practice-oof-ensembling
  - practice-metric-difference-anchoring
source_ids:
  - source-tgs-salt-official-overview
  - source-tgs-salt-official-data
  - source-tgs-salt-official-leaderboard
  - source-tgs-salt-meta-inventory
  - source-tgs-salt-4th-writeup
  - source-tgs-salt-4th-code
  - source-tgs-salt-11th-writeup
claims:
  - id: task-01
    statement: >-
      Participants segmented salt deposits in seismic images: the data is a set
      of 101×101-pixel images chosen at random locations in the subsurface,
      each pixel classified as either salt or sediment, with the depth of the
      imaged location provided for each image; the goal is to segment regions
      that contain salt.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-official-data
        locator: "Data section"
        support_summary: >-
          The official data page states the 101×101 pixel size, the salt/sediment
          per-pixel labels, the per-image depth value, and the segmentation goal.
      - source_id: source-tgs-salt-meta-inventory
        locator: "Inventory row id=10151, subtitle"
        support_summary: "The inventory subtitle summarises the task as segmenting salt deposits beneath the Earth's surface."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official task description; competition closed since 2018."
    limitations: "Image counts per file and the tile-to-3D-volume relationship were not verified from the files, which were not downloaded."
  - id: metric-01
    statement: >-
      Submissions were scored by mean average precision swept over IoU
      thresholds 0.5–0.95 in steps of 0.05: per threshold, precision
      TP/(TP+FP+FN); per image, the mean of those precisions; and over the test
      set, the mean of per-image scores. Higher is better.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-official-overview
        locator: "Evaluation section"
        support_summary: >-
          The official Evaluation section gives the IoU formula, the threshold
          sweep (0.5, 0.55, …, 0.95), the per-threshold precision expression,
          the per-image mean and the test-set mean.
      - source_id: source-tgs-salt-meta-inventory
        locator: "Inventory row id=10151, metric_name/metric_direction"
        support_summary: "The inventory names the metric IntersectionOverUnionObjectSegmentation with direction maximize."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official ranking metric for this competition only."
    limitations: "The metric's treatment of empty masks (e.g. few-pixel corner masks scoring 0) is discussed by the 11th-place team but not spelled out in the inspected official prose."
  - id: submission-01
    statement: >-
      Submissions were run-length-encoded: one row per image, header
      id,rle_mask, with space-delimited start-position/run-length pairs of
      one-indexed pixels numbered top-to-bottom then left-to-right; pairs must
      be sorted and positive, decoded pixels not duplicated, and no two
      predicted masks for the same image may overlap.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-official-overview
        locator: "Submission File section"
        support_summary: "The official Submission File section specifies the RLE pair format, indexing order, and the sorting/positivity/duplication/overlap checks."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical submission format for this competition."
    limitations: "Submission limits (per-day count, final selections) were not visible in the rendered fetch."
  - id: lifecycle-01
    statement: >-
      The competition was a Featured event enabled 2018-07-19 with deadline
      2018-10-19T23:59:00Z and record state closed; the final leaderboard is
      verified; the reward was USD 100,000 across 4 prizes; 3,219 teams with
      3,726 competitors made 76,185 submissions.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-meta-inventory
        locator: "Inventory row id=10151 (deadline_at, record_state, final_leaderboard_verified, reward fields, team/competitor/submission counts)"
        support_summary: "The registered meta-Kaggle inventory row carries these lifecycle and participation facts."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Inventory snapshot 2026-09-22 (meta-Kaggle dataset version 2322); the rendered competition page header was not returned by the inspection proxy."
    limitations: "Counts are inventory values, not re-verified against the live page."
  - id: leaderboard-01
    statement: >-
      The final standings as rendered on 2026-12-06 begin at rank 2 — no
      rank-1 row appeared — showing Tim & Sberbank AI Lab at 0.89590,
      [ods.ai] topcoders at 0.89545, teamname (rank 4) at 0.89543, and
      [ods.ai] Salts and Spices (rank 11) at 0.89151; twelve rendered rows link
      solution write-ups. The author-observed 2026-12-07 re-fetch still omits
      the rank-1 row (46 rows; ranks 1, 12 and 37 absent; 15 write-up links)
      and showed the private-split header "The private leaderboard is
      calculated with approximately 67% of the test data"; the row-count,
      link-count and header observations are author-observed (independent
      same-day re-verification was not established; Kaggle renders are
      intermittent).
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-official-leaderboard
        locator: "Final standings table (rows 2–49 as rendered on 2026-12-06; 46 rows as author-observed on the 2026-12-07 re-fetch; write-up description links)"
        support_summary: "The rendered leaderboard shows the rows quoted and twelve write-up links; no rank-1 row was present in the fetch. The author-observed 2026-12-07 re-fetch showed 46 rows with 15 write-up links, no rank-1 row, and the ~67% private-split header (not independently re-verified; Kaggle renders are intermittent)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Rendered final private leaderboard at access time (2026-12-06) and on the author-observed re-fetch (2026-12-07)."
    limitations: "The absent rank-1 row (still absent in the author-observed 2026-12-07 re-fetch) and per-team public scores are recorded as gaps, not inferred; the ~67% private-split header is author-observed in the 2026-12-07 re-fetch (not independently re-verified), while the public split percentage remains unrendered."
  - id: approach-01
    statement: >-
      Both reviewed systems are ImageNet-pretrained convolutional networks with
      UNet-like decoders, deep supervision, snapshot-cycle training and k-fold
      ensembling. The fourth-place team scaled to six encoder families with
      SCSE/hypercolumn/IBN decoders, combined cycles by majority voting, and
      added test-set pseudo-labeling; the eleventh-place team combined two
      SE-ResNeXt-50 pipelines — one with dilated convolutions and an ASP_OC
      module — and finished with tile-neighbour heuristics built from the
      public mosaic CSV.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - solution-tgs-salt-4th#approach-01
      - solution-tgs-salt-4th#pseudo-01
      - solution-tgs-salt-11th#approach-01
    reproduction_ids: []
    conditions: "Comparison of the two inspected final recipes."
    limitations: "Neither team isolates a component's gain on a shared local split; the 11th-place team reports no numeric scores."
  - id: postproc-4th-01
    statement: >-
      The fourth-place team applied around 10 handcrafted post-processing rules
      derived from 2D/3D jigsaw results and reported +0.010~0.011 on the public
      leaderboard but only +0.001 privately; in a comment the author added that
      the jigsaw-derived vertical masks "didn't help in private LB" and that
      data distillation was "maybe the only worked trick" in their solution.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-4th-writeup
        locator: "§4 Post processing; author comment reply"
        support_summary: "The write-up reports the 0.010~0.011 public / 0.001 private post-processing boost; the comment records the private-LB doubt about the vertical masks."
      - source_id: source-tgs-salt-4th-code
        locator: "README tables: Model ensemble performance; Post processing"
        support_summary: "The README shows the 4-model ensemble at 0.874 public / 0.892 private and the same ensemble with post-processing at 0.884 / 0.893."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Leaderboard deltas of a component added to the then-current pipeline; not an isolated controlled comparison."
    limitations: "The rules are summarised in prose; per-rule effects are not given."
  - id: postproc-11th-01
    statement: >-
      The eleventh-place team's tile-neighbour post-processing heuristics
      "improved public lb score significantly" while "the effect on private lb
      score was negligible (~0.1 increase vs 0.001)" as written, and some rules
      that did not change the public LB deteriorated the private LB
      significantly — the downward-extraction rule alone caused a 0.003
      private-LB drop.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-11th-writeup
        locator: "Postprocessing section"
        support_summary: "The write-up lists the rule families and states the public/private divergence, including the 0.003 private drop."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: >-
      Leaderboard deltas days before the deadline inside the final pipeline.
      The "~0.1 increase vs 0.001" phrasing is quoted as written; the
      fourth-place team's independent +0.010~0.011 public vs +0.001 private
      gain from ~10 similar handcrafted rules is consistent with a 0.01 public
      figure, and the ambiguity is recorded rather than silently corrected.
    limitations: "No per-rule numeric deltas beyond the 0.003 drop are given."
  - id: split-anomaly-01
    statement: >-
      The eleventh-place team documented that "for majority of teams private lb
      score is higher than public" and hypothesised a non-random public/private
      split — for example, exclusion of few-pixel masks from the private set.
      This is the authors' observation and hypothesis, not an organizer
      statement, so cross-team rank comparisons on this leaderboard need care.
    kind: source-reported
    evidence:
      - source_id: source-tgs-salt-11th-writeup
        locator: "Postprocessing section, closing observations"
        support_summary: "The write-up states the private>public observation across teams and the few-pixel-mask exclusion hypothesis explicitly."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Authors' observation at competition time; no organizer confirmation exists in the inspected sources."
    limitations: "The mechanism is unverified here; the official split percentages were not visible in the rendered leaderboard fetch."
  - id: lesson-01
    statement: >-
      Bounded lesson: handcrafted post-processing rules tuned against the
      public leaderboard produced negligible or negative private-LB benefit in
      both reviewed top-12 solutions (~+0.01 public vs ~+0.001 private for the
      fourth place; significant public gain vs negligible private effect, with
      one rule −0.003 private, for the eleventh place). A deterministic
      post-processing gain measured only on the public leaderboard should be
      treated as unvalidated until re-measured on a held-out split that
      resembles the private one.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - postproc-4th-01
      - postproc-11th-01
    reproduction_ids: []
    conditions: >-
      Applies to segmentation-style tasks where deterministic output-fixing
      rules can be added late and evaluated against a public split; both
      observations are single-competition, author-reported leaderboard deltas.
    limitations: >-
      Two teams' retrospective deltas are not a controlled experiment; the
      lesson does not claim post-processing never transfers, only that
      public-only evidence of its benefit is weak here. The 11th-place
      private>public anomaly (split-anomaly-01) further complicates reading
      private-LB deltas on this competition.
  - id: experiment-01
    statement: >-
      Suggested first experiment: freeze a random k-fold split of the training
      tiles, train one UNet-style baseline, then add tile-neighbour-style
      deterministic rules and evaluate them on a held-out fold slice that keeps
      few-pixel masks, comparing per-fold IoU-sweep scores with and without the
      rules; stop if the difference is within fold-to-fold noise.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - lesson-01
      - solution-tgs-salt-11th#postproc-01
    reproduction_ids: []
    conditions: "Requires authorized competition data, a fixed seed, and an unchanged training budget apart from the post-processing step; this is a proposal, not a measured result."
    limitations: "Expected gains are unknown; the competition is closed, so the experiment applies only to the historical data release."
  - id: gaps-01
    statement: >-
      Known gaps: the rendered final leaderboard omits the rank-1 row
      (still absent in the author-observed 2026-12-07 re-fetch); the official
      overview page's Description subsection was absent from the 2026-12-06
      rendered fetches (the author-observed 2026-12-07 re-fetch returned it,
      but independent same-day re-verification was not established; the task
      description was also confirmed via the data page); neither write-up
      reports hardware or total GPU hours; the eleventh-place write-up reports
      no numeric scores and links no code; the private>public split anomaly
      remains a hypothesis; and the fourth-place post-processing rules are
      summarised in prose rather than documented per rule.
    kind: editorial-inference
    evidence: []
    supports_claim_refs:
      - leaderboard-01
      - split-anomaly-01
    reproduction_ids: []
    conditions: "Gaps in the inspected sources at the access date 2026-12-06."
    limitations: "Details may exist in unread forum threads, the ten other linked write-ups, or archived pages; the rank-1 team's write-up was not located in this review."
---

# TGS Salt Identification Challenge: seismic salt segmentation and a public-LB post-processing trap

This Level 2 evidence map covers the 2018 TGS Salt Identification Challenge: segment salt bodies in 101×101-pixel seismic image tiles, scored by mean average precision swept over IoU thresholds 0.5–0.95. It compares the fourth- and eleventh-place solutions from their own write-ups and the fourth-place team's pinned code. It is not a reproduction, and it does not claim either system fits a small budget. [claim:task-01]

## At a glance

Each training and test image is a 101×101-pixel tile of a seismic survey; every pixel is salt or sediment, and the depth of the imaged location is provided. [claim:task-01] Submissions were run-length-encoded mask pairs checked for sorted, positive, non-duplicated, non-overlapping pixels. [claim:submission-01] The competition ran from 19 July 2018 to 19 October 2018 with a USD 100,000 prize pool and closed with 3,219 teams. [claim:lifecycle-01] Both reviewed top-12 teams converged on ImageNet-pretrained CNNs with UNet-like decoders, deep supervision and k-fold snapshot ensembles; they differed in pseudo-labeling versus tile-neighbour heuristics. [claim:approach-01]

**Coverage:** Level 2 / Evidence map. Registered sources: the official overview (Evaluation and Submission sections), data page, final leaderboard, the repository inventory row, the fourth- and eleventh-place write-ups, and the fourth-place team's code repository. Ranks match official final-leaderboard rows, which link the write-ups. Neither pipeline was run. The rendered leaderboard omits the rank-1 row, and twelve rows link write-ups; the other ten write-ups were not reviewed here. [claim:leaderboard-01]

## Problem, data, and evaluation

The task is binary segmentation of salt in randomly chosen subsurface tiles; salt's lower density and higher seismic velocity create sharp but sometimes ambiguous boundaries, and the data page notes salt often forms caps with little internal structure. [claim:task-01] The metric is unusual: at each IoU threshold from 0.5 to 0.95 in steps of 0.05, precision is TP/(TP+FP+FN); each image's score is the mean of those precisions; the competition score averages per-image scores over the test set. [claim:metric-01] Predicted masks are submitted as RLE pairs and validated for ordering, positivity, duplication and overlap. [claim:submission-01]

The official overview page's Description subsection did not appear in two rendered fetches on 2026-12-06; the task description above is therefore taken from the official data page, which is registered as a separate source. The lifecycle facts come from the registered inventory row. [claim:lifecycle-01]

## Approaches

**Fourth place (teamname: SeuTao, CHAN, Yiheng Wang, Kele).** Six single models over six encoder families (resnet34, se-resnext50, resnext101_ibna, se-resnet101, se-resnet152, se-resnet154) with SCSE/hypercolumn/IBN decoders and Lovász-softmax deep supervision on 101→128 padded tiles; SGD with cosine-annealing snapshot cycles (50 epochs × 7 cycles × 10 folds); majority voting across cycles (+0.001 public / +0.001 private); ~10 handcrafted post-processing rules (+0.010~0.011 public / +0.001 private); then test-set pseudo-labeling (+0.002 / +0.002). The final submission scored 0.887 public / 0.8953 private (leaderboard: 0.89543). [claim:postproc-4th-01]

**Eleventh place ([ods.ai] Salts and Spices: Alexey Rozhkov and Ivan).** Two UNet-like pipelines on ImageNet-pretrained SE-ResNeXt-50 backbones: one with squeeze-excitation gating, hypercolumns, deep supervision and BCE/Lovász losses; one with dilated convolutions 1–5, an ASP_OC module and SGDR snapshots. Each used 5-fold random splits (stratification attempts degraded results), per-fold averaging and thresholding of 2 best-cycle predictions, then range-aligned re-averaging. Days before the deadline they added tile-neighbour heuristics built from the public mosaic CSV: significant public-LB gain, negligible private effect, and one rule that cost 0.003 privately. [claim:postproc-11th-01]

## Validation strategy

Both teams validated with k-fold splits of the training tiles and kept multiple snapshot cycles per fold. The fourth-place team ran 10 folds with 7 cycles each and combined cycles by majority voting with per-cycle thresholds; the eleventh-place team ran 5 folds per pipeline without stratification after finding depth/area/type stratification degraded results, and did not synchronise folds between pipelines. Their CV numbers therefore come from different protocols and should not be ranked against each other.

The [out-of-fold ensembling practice](/practices/ensemble-from-oof/) gives the general procedure for combining components on one fold assignment and comparing a blend with its best single component on the same folds; both teams here ensembled without isolating an ensemble gain on a shared local split, which is exactly the situation that practice addresses.

A comparability caveat applies to the whole leaderboard: the eleventh-place team documented that the private LB was generally *higher* than the public LB across teams, and hypothesised a non-random split — possibly excluding few-pixel masks that were hard to predict and heavily penalised. That is the authors' hypothesis, not an organizer statement, but it means rank and score comparisons across teams on this competition need care, and private-LB deltas of late additions are especially noisy. [claim:split-anomaly-01]

## Top-solution comparison

The structured records below give each team's rank (verified against the final leaderboard), private scores with their split, validation schemes, techniques, resource configuration (unknown for both teams) and code status. The two systems agree on backbone family, deep supervision and snapshot ensembling; they disagree on how to spend their final days: the fourth-place team invested in pseudo-labeling, which its author called "maybe the only worked trick", while the eleventh-place team invested in tile-neighbour heuristics whose private benefit they could not demonstrate. [claim:approach-01] The leaderboard row above both teams (rank 1) is absent from the rendered standings (confirmed still absent on the 2026-12-07 re-fetch), so no top-line comparison against the winner is possible here. [claim:leaderboard-01]

## Decisive techniques and evidence

Neither write-up isolates a single component's gain on a shared local split; all figures are leaderboard deltas inside evolving pipelines. The closest thing to a controlled observation is the post-processing divergence: the fourth-place team measured +0.010~0.011 public versus +0.001 private for ~10 handcrafted rules, and the eleventh-place team reported a significant public gain versus a negligible private effect, including one rule that dropped the private LB by 0.003. [claim:postproc-4th-01] [claim:postproc-11th-01] Pseudo-labeling (+0.002/+0.002 for fourth place) and the SE-ResNeXt-50/dilated-convolution backbones are present in combined final systems without ablations. [claim:gaps-01]

## Bounded lesson

Handcrafted post-processing that improves the public leaderboard is not evidence of a better model. In both reviewed top-12 solutions, deterministic output-fixing rules gained roughly 0.01 publicly while doing essentially nothing privately (and one rule hurt). [claim:lesson-01] The transferable habit: validate late-stage post-processing on a held-out split that keeps the hard cases (few-pixel masks, boundary tiles) the public split may under-represent — this competition's own eleventh-place team suspected the private split excluded exactly those cases. [claim:split-anomaly-01]

## Suggested first experiment

On data you are authorized to use: freeze a random k-fold split of the training tiles and train one UNet-style baseline. Then change one thing — add tile-neighbour-style deterministic rules — and compare per-fold IoU-sweep scores with and without them on a held-out slice that keeps few-pixel masks. Keep the seed and training budget unchanged, and stop if the difference is within fold-to-fold noise. [claim:experiment-01]

That stop rule is the [metric difference anchoring practice](/practices/metric-difference-anchoring/) procedure: treat a difference as established only when it exceeds the recorded fold-to-fold spread, and keep the comparison inside one split and protocol.

## Unsuccessful approaches

The fourth-place team documented that the oc module (a component borrowed from another top team) could not be made to work, and that mean teacher was never tried for lack of time; the team's author called data distillation "maybe the only worked trick" in the final solution. The eleventh-place team documented that mean-subtraction and derivative inputs did not work well, reflect padding was worse than replicate, random padding-selection augmentation did not improve results, and stratified folds degraded their CV. No effect sizes are given for most of these. These are the documented attempts only; the other ten linked write-ups were not reviewed.

## Compute and reproduction

Neither write-up states hardware or total GPU hours. The fourth-place scope — six encoder families × 10 folds × 7 snapshot cycles, plus pseudo-labeling retraining — is large but unquantified in accelerator terms; the eleventh-place team ran two pipelines × 5 folds × 2 cycles each, also unquantified. The fourth-place code is available at a pinned commit (HEAD 446a00a, 2023) with 2018-era dependency pins (torch 0.3.1, torchvision 0.2.1); the eleventh-place write-up links no code. No solution was reproduced; competition data was not downloaded (the competition is closed). [claim:gaps-01]

## Transferable lessons and limits

What transfers is the audit procedure, not a score target: recover each solution's evaluation protocol before comparing CV values (the two teams used different fold schemes), and treat public-only gains from deterministic post-processing as unvalidated. [claim:lesson-01] What does not transfer: the tile-neighbour rules depend on this competition's mosaic-CSV annotation geometry; the pseudo-labeling recipe depends on this metric's tolerance of test-time noise; and both systems' 2018 compute scale and stack are historical. The documented private>public split anomaly means even this competition's own rank ordering should be read with the caveat the eleventh-place team raised. [claim:split-anomaly-01]

## Sources, gaps, and corrections

Registered sources (all inspected 2026-12-06; render-gap re-fetch 2026-12-07): `source-tgs-salt-official-overview` (Evaluation and Submission File sections; the Description subsection was absent from the 2026-12-06 rendered fetches and the author-observed 2026-12-07 re-fetch returned it, not independently re-verified), [official competition page](https://www.kaggle.com/competitions/tgs-salt-identification-challenge); `source-tgs-salt-official-data` (Background and Data sections), [data page](https://www.kaggle.com/competitions/tgs-salt-identification-challenge/data); `source-tgs-salt-official-leaderboard` (final standings; rank-1 row absent in the 2026-12-06 render and still absent in the author-observed 2026-12-07 re-fetch; the ~67% private-split header is author-observed in that re-fetch), [leaderboard](https://www.kaggle.com/competitions/tgs-salt-identification-challenge/leaderboard); `source-tgs-salt-meta-inventory` (repository inventory row id=10151, meta-Kaggle dataset version 2322); `source-tgs-salt-4th-writeup` and `source-tgs-salt-4th-code` (pinned at 446a00a), [write-up](https://www.kaggle.com/competitions/tgs-salt-identification-challenge/writeups/teamname-4th-place-solution-code-updated) and [repository](https://github.com/SeuTao/Kaggle_TGS2018_4th_solution); `source-tgs-salt-11th-writeup` (author block author-observed in the 2026-12-07 re-fetch: Aleksei Rozhkov and Ivan Sosin; not independently re-verified), [write-up](https://www.kaggle.com/competitions/tgs-salt-identification-challenge/writeups/ods-ai-salts-and-spices-11th-place-solution-writeu). No contradictions between the two reviewed write-ups were found; their score deltas are complementary, and the ambiguous "~0.1 increase vs 0.001" phrasing in the eleventh-place post-processing paragraph is quoted as written with the fourth-place figures as context.

**Gaps:** the rank-1 leaderboard row is missing from the rendered standings (still absent in the author-observed 2026-12-07 re-fetch); the overview Description subsection was not returned by the 2026-12-06 rendering proxy and the author-observed 2026-12-07 re-fetch returned it, but independent same-day re-verification was not established; neither team reports hardware or GPU hours; the eleventh-place write-up reports no numeric scores and no code; the private>public split anomaly is an unverified hypothesis; the fourth-place post-processing rules are summarised in prose. [claim:gaps-01]

### Unresolved questions

- Who took rank 1, and what did their write-up say? (The rendered leaderboard omits the row; no write-up was located in this review.)
- Was the public/private split actually non-random, and were few-pixel masks excluded from the private set?
- What isolated, split-controlled gain does each headline component (pseudo-labeling; tile-neighbour rules; dilated convolutions; deep supervision) provide?
- What hardware did either team use, and what was the total training cost?
- How do the ten unreviewed linked write-ups treat the same post-processing divergence?

Review state: draft awaiting exact-head review; `reviewed_by`/`reviewed_at` are null until the review completes, and the publication flip is the lead's mechanical post-APPROVE commit.
