---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Drafted 2026-12-06 by the author-rfcx subagent; published after exact-head
# independent review per docs/editorial-workflow.md, with reviewer identity
# and date recorded in the frontmatter below.
schema_version: 1
id: competition-rfcx-species-audio-detection
meta_kaggle_id: '21669'
slug: rfcx-species-audio-detection
status: published
title: "RFCx Species Audio Detection: sparse labels, a row-wise ranking metric, and metric alignment under validation failure"
summary: >-
  A full guide to how the 1st-place Watercooled team and the 9th-place Chris
  Deotte solution — with 2nd- to 4th-place accounts as context — handled sparse
  true/false-positive labels and a row-wise weighted-label-ranking metric on
  tropical soundscapes: masked-BCE mel-spectrogram CNNs, noisy-student
  pseudo-labels, hand-labeling of train data, and distribution-aligned
  post-processing that alone moved one top-10 team's private score by +0.037 —
  all under validation that no reviewed team could make track the leaderboard.
short_summary: "Sparse tropical bird- and frog-audio labels under ranking metric: masked-BCE CNNs, noisy-student pseudo-labels, and post-processing."
learning_card:
  outcome: "Explain how top teams of a sparse-label soundscape detection competition coped with unusable local validation by aligning submissions to a row-wise ranking metric and an estimated test distribution — with one top-10 team's post-processing alone worth +0.037 private WLRLAP."
  prerequisites:
    - "Understand multilabel classification, mel-spectrogram CNNs for audio, masked losses for sparse labels, and how ranking metrics respond to probability calibration under distribution shift."
  actual_data_access:
    instructions: "For actual-data work, obtain authorized copies of train_tp.csv, train_fp.csv, sample_submission.csv, train/ and test/ audio from the official data page after signing in and accepting the competition rules; the data is restricted to academic, research and non-commercial use and is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/rfcx-species-audio-detection/data
learning_goals:
  - "Distinguish sparse TP/FP label structures with time localization from weak file-level labels, and why loss masking matters."
  - "Explain why a row-wise ranking metric rewards per-species probability calibration and how odds-scaling implements it."
  - "Diagnose when local validation is uninformative and choose leaderboard-driven selection with explicit, statable criteria."
reviewed_by: review-rfcx subagent qwen4-35b-a3b (policy-named Claude Sonnet unavailable)
reviewed_at: '2026-12-06'
kaggle_bible_completeness_level: 3
kaggle_bible_completeness_label: full-guide
editorial_status: published
kaggle_slug: rfcx-species-audio-detection
competition_url: "https://www.kaggle.com/competitions/rfcx-species-audio-detection"
end_date: '2021-02-17'
coverage: reviewed
modalities:
  - audio
tasks:
  - multilabel-classification
dataset_characteristics:
  - sparse
  - imbalanced
  - distribution-shift
  - small-labeled-set
  - external-data
  - grouped-entities
metrics:
  - id: wlrlap
    name: "Weighted Label Ranking Average Precision (WLRLAP)"
    direction: maximize
    aggregation: >-
      Machine-imported inventory metadata records
      WeightedLabelRankingAveragePrecision, maximized, and Kaggle's official
      competition API catalog describes LRAP as "the average over each ground
      truth label assigned to each sample, of the ratio of true vs. total
      labels with lower score" — documented reviewed-source text. The official
      overview's Evaluation subsection was absent from all authoring-time and
      content-pass fetches; the exact-head reviewer reported it rendered at
      review time a fuller definition (a "label-weighted label-ranking average
      precision", "a generalization of the mean reciprocal rank measure",
      weighted by the number of ground truth labels), but that text could not
      be re-rendered during the content pass. The 9th-place author describes
      the metric as essentially row-wise AUC per test sample — each row a
      recording, each column a species probability — which is why per-species
      probability calibration to the test distribution dominates; the 1st-place
      team's post-processing treated the average number of labels per row as 3
      (range 1–8 per the hosts' paper). The acronym is spelled WLRLAP in the
      inventory and LWLRAP in the 1st-place write-up.
    source_id: source-rfcx-meta-inventory
solution_ids:
  - solution-rfcx-1st
  - solution-rfcx-9th-deotte
practice_ids:
  - practice-sparse-label-metric-alignment
source_ids:
  - source-rfcx-official-overview
  - source-rfcx-official-competition-api
  - source-rfcx-official-rules
  - source-rfcx-official-data
  - source-rfcx-official-leaderboard
  - source-rfcx-leaderboard-api
  - source-rfcx-meta-inventory
  - source-rfcx-1st-writeup
  - source-rfcx-2nd-writeup
  - source-rfcx-3rd-writeup
  - source-rfcx-4th-writeup
  - source-rfcx-9th-writeup
  - source-rfcx-9th-pp-notebook
  - source-rfcx-3rd-external-frogs
  - source-rfcx-4th-code
  - source-rfcx-discussion-197735
claims:
  - id: task-01
    statement: >-
      Rainforest Connection Species Audio Detection asked participants to
      predict, for each test recording, the probability that each of the given
      species is audible in a roughly one-minute tropical soundscape clip;
      training provides sparse true-positive (TP) and false-positive (FP)
      annotations with time and frequency localization, and temporal
      localization is not part of the test prediction. Three reviewed write-ups
      model 24 species; the 4th-place write-up describes its stage-1 data as
      "26 classes (for each song_type)".
    kind: source-reported
    evidence:
      - source_id: source-rfcx-official-data
        locator: "Dataset Description; Files; Columns"
        support_summary: >-
          The data page frames the task as predicting, per test audio file, the
          probability that each given species is audible; training files carry
          species identification and time localization; time localization is
          not part of the test predictions; FP occurrences assist training.
      - source_id: source-rfcx-official-overview
        locator: Overview; task statement
        support_summary: >-
          The official overview frames the task as automating detection of bird
          and frog species in tropical soundscapes built on limited,
          acoustically complex training data, noting soundscapes contain more
          than bird and frog noises.
      - source_id: source-rfcx-1st-writeup
        locator: "Models; Hard label models"
        support_summary: The 1st-place write-up describes a model output of 24 channels, one per species, times a time dimension.
      - source_id: source-rfcx-9th-writeup
        locator: "Model Details"
        support_summary: The 9th-place write-up's model head is Dense(24, activation='sigmoid'), corroborating 24 species columns.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical task framing per the host, corroborated by the reviewed solution authors.
    limitations: >-
      The data-page render did not state the species count or recording counts;
      the 4th-place write-up's "26 classes (for each song_type)" figure is not
      reconciled with the 24-species framing elsewhere; no audio or CSV files
      were downloaded.
  - id: metric-01
    statement: >-
      The official metric is Weighted Label Ranking Average Precision (WLRLAP),
      maximized; the machine-imported inventory records the name and direction,
      and Kaggle's official competition API catalog describes LRAP as "the
      average over each ground truth label assigned to each sample, of the ratio
      of true vs. total labels with lower score" — a per-observation ranking
      measure. The 9th-place author describes the metric as essentially row-wise
      AUC per test sample (each column must represent per-species probabilities,
      with common species large and rare species small). The official overview's
      Evaluation subsection was absent from all authoring-time fetches; the
      exact-head reviewer reported that at review time it rendered the fuller
      definition — a "label-weighted label-ranking average precision", "a
      generalization of the mean reciprocal rank measure", where "each test
      observation is weighted by the number of ground truth labels" — but the
      content-pass re-fetches still truncated before that section.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-meta-inventory
        locator: "data/competition-inventory.csv row id=21669"
        support_summary: >-
          The machine-imported inventory row records metric
          WeightedLabelRankingAveragePrecision, name "Weighted Label Ranking
          Average Precision", direction maximize.
      - source_id: source-rfcx-official-competition-api
        locator: "evaluationAlgorithm; metric catalog entry 'weightedlabelrankingaverageprecision'"
        support_summary: >-
          The official competition API records the evaluation algorithm name and
          isMax, and its metric catalog describes LRAP as "the average over each
          ground truth label assigned to each sample, of the ratio of true vs.
          total labels with lower score".
      - source_id: source-rfcx-9th-writeup
        locator: "How To Score LB 0.950+"
        support_summary: >-
          The 9th-place write-up contrasts column-wise AUC in other competitions
          with this metric being "essentially row wise AUC" and derives the
          per-species probability calibration requirement from it.
      - source_id: source-rfcx-official-overview
        locator: "authoring-time and content-pass rendered fetches on 2026-12-06"
        support_summary: >-
          The rendered overview fetches omitted the Evaluation subsection
          entirely at authoring time and again during the content pass; the
          exact-head reviewer separately reported the section rendered the fuller
          WLRLAP definition at review time.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official ranking metric on the private leaderboard.
    limitations: >-
      The full weighted formula is not reproduced in the reviewed sources; the
      reviewer-reported Evaluation definition could not be re-rendered during
      the content pass, so it is recorded as reviewer-reported; the acronym is
      spelled WLRLAP in the inventory and LWLRAP in the 1st-place write-up.
  - id: labels-01
    statement: >-
      Training labels are sparse and split into true-positive (train_tp.csv)
      and false-positive (train_fp.csv) annotations with time/frequency
      localization; the data page says FP occurrences assist with training; the
      9th-place author reports roughly 6x more FP than TP rows per species, and
      the 1st-place team's post-processing used an average of 3 labels per row
      (confirmed by LB probing and the hosts' paper), with per-row label counts
      ranging from 1 to 8 per the paper.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-official-data
        locator: "Dataset Description; Files"
        support_summary: >-
          The data page lists train_tp.csv and train_fp.csv with time
          localization and states false-positive label occurrences are included
          to assist with training.
      - source_id: source-rfcx-9th-writeup
        locator: "Train Distribution"
        support_summary: The 9th-place write-up states the train data has roughly 6x false positives versus true positives for each species.
      - source_id: source-rfcx-1st-writeup
        locator: "Post processing"
        support_summary: >-
          The 1st-place write-up uses an average of 3 labels per row confirmed
          by LB probing and the research paper, and cites the paper for label
          counts as low as 1 or as high as 8 per row.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Historical label structure; FP/TP ratios and per-row counts are author-reported or paper-cited.
    limitations: Exact row counts of train_tp.csv/train_fp.csv were not stated in the rendered data page; the hosts' paper was not independently fetched.
  - id: validation-failure-01
    statement: >-
      All four reviewed top-team write-ups report that local validation could
      not be made to track the leaderboard: 1st place tried top-3-TP WLRLAP
      variants and masked AUC and found no good correlation with the public LB,
      relying fully on the leaderboard; 2nd place found local validation "did
      not have high correlation with the public leaderboard" and its best
      validation models (AUC 0.999, log loss 0.03) reached only 0.95 on the
      leaderboard; 4th place states it never established a reliable local
      validation strategy "till the very end"; 3rd place "couldn't get a proper
      validation framework setup" and only obtained somewhat-correlated CV
      after hand-labeling 100 recording ids.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-1st-writeup
        locator: "Data setup & CV"
        support_summary: >-
          The 1st-place write-up describes the top-3-TP WLRLAP and masked-AUC
          attempts, the absence of correlation with the public LB, and full
          reliance on leaderboard feedback.
      - source_id: source-rfcx-2nd-writeup
        locator: "Validation"
        support_summary: >-
          The 2nd-place write-up states local validation did not have high
          correlation with the public leaderboard and that its best validation
          models (auc 0.999, log loss 0.03) produced only 0.95 on the
          leaderboard.
      - source_id: source-rfcx-4th-writeup
        locator: Opening paragraphs
        support_summary: >-
          The 4th-place write-up states that till the very end the team had not
          managed to establish a reliable local validation strategy and mostly
          relied on public LB scores.
      - source_id: source-rfcx-3rd-writeup
        locator: "Data Preparation"
        support_summary: >-
          The 3rd-place write-up states it could not get a proper validation
          framework after trying many techniques, and that after labeling 100
          recording ids it obtained >0.9 public LB with "pretty consistent local
          CV scores that somewhat correlates with the public lb".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported experience; each team's diagnosis and fallback differ.
    limitations: Self-reported; no controlled comparison of validation designs; the 3rd-place team reports partial CV correlation after hand-labeling, so validation was not entirely absent for that team.
  - id: distribution-shift-01
    statement: >-
      The reviewed teams independently report that train and test label
      distributions differ: 9th place gives test species 3 in roughly 90% of
      samples versus species 19 in roughly 1%, against a 6x-FP train mix; 4th
      place observed test top-1 predictions dominated by class 3 and top-2 by
      class 18 and applied class multipliers; 1st place recovered a test
      distribution by public-LB probing that aligned with the hosts' research
      paper; 2nd place assumed the relabeled train set matched the test
      distribution and concluded "I was wrong and simple post-processing could
      significantly improve results".
    kind: source-reported
    evidence:
      - source_id: source-rfcx-9th-writeup
        locator: "Train Distribution"
        support_summary: >-
          The 9th-place write-up states species 3 appears in roughly 90% of test
          samples and species 19 in roughly 1%, versus the 1/7 train-mean
          collapse for unsure predictions.
      - source_id: source-rfcx-4th-writeup
        locator: Opening paragraphs
        support_summary: >-
          The 4th-place write-up reports test predictions contain mostly the 3rd
          class as top-1 and the 18th class as top-2, motivating class multipliers.
      - source_id: source-rfcx-1st-writeup
        locator: "Post processing"
        support_summary: >-
          The 1st-place write-up reports the test distribution is substantially
          different from train labels and that LB probing recovered a
          distribution aligning with the hosts' paper.
      - source_id: source-rfcx-2nd-writeup
        locator: "Lessons learned"
        support_summary: >-
          The 2nd-place write-up states the author assumed the relabeled train
          set had a test-like class distribution and that "I was wrong and simple
          post-processing could significantly improve results".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Author-reported distributions and estimates; test-side figures are not host-published numbers.
    limitations: No shared quantitative measurement of the shift exists in the reviewed sources; the hosts' paper was not fetched.
  - id: metric-alignment-01
    statement: >-
      Distribution-aligned post-processing moved scores materially across
      reviewed teams: 9th place's odds-scaling moved its private score 0.926 to
      0.963 (+0.037, isolated before/after on the same submissions; single model
      0.921 to 0.958); 1st place applied per-species linear/power scaling to
      match a probed test distribution with the hosts' paper; 4th place's class
      multipliers for classes 3 and 18 moved its stage-1 public score 0.909 to
      0.940; 3rd place's species-3 thresholding "boosted the score slightly";
      2nd place reported post-hoc that post-processing would have lifted his
      models to 0.97x-0.98x ("982-983 depending on submission").
    kind: source-reported
    evidence:
      - source_id: source-rfcx-9th-writeup
        locator: "Headline; Increase LB by +0.040!"
        support_summary: >-
          The 9th-place write-up reports 0.926 -> 0.963 with post-processing
          (+0.037) and the single-model 0.921 -> 0.958 figures.
      - source_id: source-rfcx-1st-writeup
        locator: "Post processing"
        support_summary: >-
          The 1st-place write-up describes per-species linear/power scaling to
          match the top-3 distribution to the estimated test distribution.
      - source_id: source-rfcx-4th-writeup
        locator: "1st Stage"
        support_summary: >-
          The 4th-place write-up reports public LB 0.909 -> 0.940 "after
          balancing" (class multipliers for classes 3 and 18).
      - source_id: source-rfcx-3rd-writeup
        locator: "Post processing"
        support_summary: >-
          The 3rd-place write-up reports setting species 3 labels to 1 at a 0.95
          threshold "boosted the score slightly".
      - source_id: source-rfcx-2nd-writeup
        locator: "Validation; comment thread"
        support_summary: >-
          The 2nd-place write-up states its models could be improved to 97x-98x
          with post-processing, and the author's comment estimates "982-983
          depending on submission".
    supports_claim_refs: []
    reproduction_ids: []
    conditions: >-
      Each gain is team-specific with its own baseline, split and configuration;
      only the 9th-place team reports an isolated before/after comparison.
    limitations: Gains are not comparable across teams; the 2nd-place figure is a post-hoc comment estimate, not a scored submission.
  - id: leaderboard-01
    statement: >-
      The final private leaderboard (Kaggle leaderboard API, cross-checked
      against the rendered page for all overlapping ranks) places rank 1 at
      0.98189, rank 2 at 0.97831, rank 3 at 0.97665, rank 4 at 0.97166, and
      rank 9 (Chris Deotte) at 0.96306 across 1,143 public entries; the top
      three are separated by 0.00524. The API's teams array names the ranked
      teams directly — rank 1 Watercooled, rank 2 Selim Seferbekov (solo), rank
      3 SidChin, rank 4 Hot Pursuit — with member display names (Watercooled:
      Psi/philippsinger, Dieter/christofhenkel, Pascal Pfeiffer/ilu000; Hot
      Pursuit: Yauhen Babakhin, Kupchanski, Pavel Iakubovskii (qubvel)); team
      attribution is confirmed by the API, not inferential. The rendered
      standings page still omitted ranks 1-4 in the inspected fetches. The
      official competition API reports a 21% public-leaderboard share,
      corroborating the ~79% private split.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-leaderboard-api
        locator: "privateLeaderboard ranks 1-9; publicLeaderboard entry count; teams array"
        support_summary: >-
          The API returns private standings rank 1 at 0.98189, rank 2 at
          0.97831, rank 3 at 0.97665, rank 4 at 0.97166, rank 9 at 0.96306, and
          1,143 public entries; every rank overlapping the rendered page matches.
          Its teams array names the ranked teams (Watercooled, Selim Seferbekov,
          SidChin, Hot Pursuit, Chris Deotte) with member display names.
      - source_id: source-rfcx-official-competition-api
        locator: "leaderboardPercentage"
        support_summary: >-
          The competition API reports leaderboardPercentage 21, i.e. a 21%
          public split and therefore a private split of approximately 79% of the
          test data.
      - source_id: source-rfcx-official-leaderboard
        locator: "rendered standings; ranks 5, 7, 9, 12-49"
        support_summary: >-
          The rendered page shows rank 5 birdcall revenge 0.96879, rank 7 Beluga
          & Peter 0.96762, rank 9 Chris Deotte 0.96306 with 93 entries; ranks
          1-4 are absent from the render.
      - source_id: source-rfcx-9th-writeup
        locator: "comment thread; Psi comment badge"
        support_summary: >-
          A comment by Psi (philippsinger) is labeled "1st in this Competition",
          corroborating Watercooled's rank-1 placement.
      - source_id: source-rfcx-2nd-writeup
        locator: "badge; comment thread"
        support_summary: >-
          The write-up badge reads "Solution Writeup · 2nd place · Feb 19, 2021"
          and a commenter congratulates "solo 2nd place"; the author's profile
          page (recorded in the source notes) shows "2/1143" solo gold.
      - source_id: source-rfcx-4th-code
        locator: "README.md"
        support_summary: >-
          The Hot Pursuit team's repository README states "Our team won gold
          medal (4th place)" for this competition.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: >-
      Final private standings inspected on 2026-12-06; the API's teams array
      names teams and members directly, so attribution is confirmed.
    limitations: >-
      The rendered page still omitted ranks 1-4 and the ~79% header line in the
      inspected fetches; the private-split percentage is corroborated by the
      competition API's 21% leaderboardPercentage rather than the rendered
      header.
  - id: prizes-01
    statement: >-
      The competition offered USD 15,000 total: leaderboard prizes of $5,000,
      $4,000 and $3,000 plus three $1,000 "TPU Star" prizes; winners were
      determined solely by private-leaderboard ranking; the competition ran
      November 17, 2020 to February 17, 2021 (final submission deadline 11:59 PM
      UTC), with a maximum team size of 5, up to 5 submissions per day and 2
      final selections. The machine-imported inventory corroborates USD 15,000
      across 3 prizes, 1,143 teams, 1,385 competitors and 33,339 submissions.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-official-rules
        locator: "TOTAL PRIZES AVAILABLE; Leaderboard Prizes; Submission Limits; Team Limits; Competition Timeline; Section 9"
        support_summary: >-
          The rules page lists $15,000 total with $5,000/$4,000/$3,000 leaderboard
          prizes and three $1,000 TPU Star prizes, the timeline and limits, and
          private-leaderboard winner determination.
      - source_id: source-rfcx-meta-inventory
        locator: "data/competition-inventory.csv row id=21669"
        support_summary: >-
          The inventory row records USD 15,000 across 3 prizes, maximum team size
          5, 1,143 teams, 1,385 competitors, 33,339 submissions, and the
          2020-11-17 to 2021-02-17 lifecycle.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Official rules and inventory metadata as of the 2026-12-06 inspection.
    limitations: TPU Star eligibility criteria live on a separate prizes page that was not fetched.
  - id: external-data-01
    statement: >-
      External-data use was reported by the 3rd-place team: it found a Dryad
      frog dataset (doi:10.5061/dryad.c0g2t) that it checked as carrying a proper
      license — the dataset page now renders that license as Creative Commons
      Zero v1.0 Universal (CC0, public domain), corroborating the author-reported
      licensing check — manually labeled it, and re-uploaded it as
      dicksonchin93/eleutherodactylus-frogs, and it augmented with Freesound50k
      noise categories after removing derivative-work-restricted samples. The
      rules require external data to be publicly available to all participants at
      no cost and prohibit hand labeling or human prediction of validation/test
      records; the 3rd-place team reports that discussion 197735 mentioned
      hand-labeled species were allowed, but that statement was not visible in
      the rendered thread.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-3rd-writeup
        locator: "Data Preparation; Augmentations"
        support_summary: >-
          The 3rd-place write-up describes finding the properly licensed Dryad
          dataset, manually labeling it, re-uploading it, and the Freesound50k
          noise categories with derivative-work licenses removed.
      - source_id: source-rfcx-official-rules
        locator: "Section 7.C; Section 5"
        support_summary: >-
          The rules require external data to be publicly available to all
          participants at no cost and prohibit submissions using hand labeling or
          human prediction of validation/test data records.
      - source_id: source-rfcx-3rd-external-frogs
        locator: "dataset title, abstract, and license metadata"
        support_summary: >-
          The Dryad page renders as "Data: Digital recorders increase detection
          of Eleutherodactylus frogs"; its license metadata now renders as
          Creative Commons Zero v1.0 Universal (SPDX CC0-1.0), "licensed for
          reuse", corroborating the author-reported proper-license check.
      - source_id: source-rfcx-discussion-197735
        locator: "rendered thread"
        support_summary: >-
          The discussion thread renders around the hidden species taxonomy with
          several deleted comments; the hand-labeling permission statement cited
          by the 3rd-place team was not visible.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: >-
      Historical rules context; the licensing check is author-reported and now
      corroborated by the rendered CC0 license.
    limitations: >-
      The Freesound50k dataset was not independently inspected; the discussion's
      permission statement is author-reported via the 3rd-place write-up.
  - id: handlabel-01
    statement: >-
      Hand-labeling of training data was a decisive lever for two reviewed
      teams: the 3rd-place team labeled the entire train_tp.csv (around 1.3k
      recording ids) at roughly 300 ids/day, reaching >0.9 public LB and
      somewhat-correlated CV after only 100 ids; the 1st-place team added
      hand-labeled train parts with diminishing returns for species missed by
      the TP/FP detector but a substantial LB boost from species-18 TP labels.
    kind: source-reported
    evidence:
      - source_id: source-rfcx-3rd-writeup
        locator: "Data Preparation"
        support_summary: >-
          The 3rd-place write-up reports labeling 100 recording ids before
          exceeding 0.9 public LB, completing train_tp.csv (~1.3k ids) at
          ~300 ids/day, and the minimal gain from train_fp.csv labeling.
      - source_id: source-rfcx-1st-writeup
        locator: "Models; Hard label models"
        support_summary: >-
          The 1st-place write-up reports diminishing returns from hand-labeling
          missed species and a substantial LB boost from adding species-18 TP
          labels.
      - source_id: source-rfcx-official-rules
        locator: "Section 5"
        support_summary: >-
          The rules prohibit hand labeling or human prediction of validation/test
          records, bounding hand-labeling to training data.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Training-data hand labeling only; labeling was said to be allowed per discussion 197735 (author-reported).
    limitations: Labeling cost and volume are author-reported; the 1st-place species-18 boost is not quantified.
  - id: lesson-01
    statement: >-
      Where sparse TP/FP labels make local validation uninformative under a
      row-wise ranking metric, the reviewed top teams treated the metric and the
      estimated test-label distribution as first-class design targets: the winner
      recovered the test distribution by public-LB probing aligned with the
      hosts' paper and rescaled per-species predictions, and the ninth-place
      team's odds-scaling post-processing alone moved its private WLRLAP from
      0.926 to 0.963 (+0.037, isolated), while the second-place team's
      best-local-validation model (AUC 0.999) reached only 0.95 on the
      leaderboard until post-processing. The bounded lesson: in this regime,
      align submissions to the metric and the estimated test distribution — and
      state the distribution assumptions explicitly — before adding model
      capacity, because the reviewed evidence cannot separate model quality from
      distribution alignment.
    kind: editorial-inference
    evidence:
      - source_id: source-rfcx-9th-writeup
        locator: "Headline; Increase LB by +0.040!"
        support_summary: >-
          The isolated +0.037 post-processing gain and the row-wise metric
          explanation anchor the metric-alignment half of the lesson.
      - source_id: source-rfcx-1st-writeup
        locator: "Post processing; Data setup & CV"
        support_summary: >-
          The winner's LB-probed distribution scaling and full leaderboard
          reliance anchor the distribution-recovery and validation-failure halves.
      - source_id: source-rfcx-2nd-writeup
        locator: "Validation; Lessons learned"
        support_summary: >-
          The AUC 0.999 -> 0.95 validation trap and the "I was wrong" distribution
          assumption anchor the cautionary half.
    supports_claim_refs:
      - solution-rfcx-9th-deotte#pp-gain-01
      - solution-rfcx-1st#postproc-01
      - solution-rfcx-1st#validation-failure-01
    reproduction_ids: []
    conditions: Editorial synthesis of reviewed top-team accounts; not a reproduction.
    limitations: Two structured solution records cannot establish a general procedure; public-LB fitting is a shared confound; the lesson presumes a WLRLAP-like row-wise ranking metric and an estimable test distribution.
  - id: gaps-01
    statement: >-
      This full guide is bounded by source gaps: the official overview's
      Evaluation subsection was absent from all authoring-time fetches and from
      the content-pass re-fetches, though the exact-head reviewer reported it
      rendered at review time (metric behavior is anchored by the official
      competition API's LRAP description and the reviewed write-ups); the
      rendered leaderboard still omitted ranks 1-4 in the inspected fetches
      (top standings and team names taken from the leaderboard API's teams array
      instead); the hand-labeling permission statement attributed to discussion
      197735 was not visible in the rendered thread; and of the 23 write-up
      links in the leaderboard API's teams array, five were reviewed in full
      (ranks 1-4 and 9), leaving the rest as leads.
    kind: editorial-inference
    evidence:
      - source_id: source-rfcx-official-overview
        locator: "authoring-time and content-pass rendered fetches on 2026-12-06"
        support_summary: The rendered overview fetches omitted the Evaluation subsection at authoring time and again during the content pass.
      - source_id: source-rfcx-official-leaderboard
        locator: "rendered standings on 2026-12-06"
        support_summary: The render omitted ranks 1-4 and showed write-up links across ranks 5-43.
      - source_id: source-rfcx-leaderboard-api
        locator: "teams array; solutionWriteUpUrl fields"
        support_summary: >-
          The leaderboard API's teams array carries 23 solutionWriteUpUrl links
          across the 1,143 teams, which is the authoritative write-up count.
      - source_id: source-rfcx-discussion-197735
        locator: "rendered thread on 2026-12-06"
        support_summary: The hand-labeling permission statement was not visible in the rendered thread.
    supports_claim_refs: []
    reproduction_ids: []
    conditions: Coverage statement as of the 2026-12-06 content pass.
    limitations: Additional write-ups may change the comparative picture; they were not inspected.
  - id: comparability-01
    statement: >-
      Rank gaps in this competition conflate model quality with distribution
      alignment: no reviewed team had trustworthy local cross-validation, top
      scores partly reflect public-LB fitting, the ninth-place team's
      post-processing alone contributed +0.037 on the private split, and the top
      three private scores (0.98189, 0.97831, 0.97665) are separated by only
      0.00524 — so private rank differences should not be read as pure
      model-quality differences.
    kind: editorial-inference
    evidence:
      - source_id: source-rfcx-9th-writeup
        locator: "Headline; Increase LB by +0.040!"
        support_summary: The isolated +0.037 post-processing gain shows score movement without model changes.
      - source_id: source-rfcx-2nd-writeup
        locator: "Validation; comment thread"
        support_summary: >-
          The 2nd-place team's models reportedly needed post-processing to reach
          0.97x-0.98x, indicating leaderboard scores were distribution-sensitive.
      - source_id: source-rfcx-leaderboard-api
        locator: "privateLeaderboard ranks 1-3"
        support_summary: The top three private scores span only 0.00524.
    supports_claim_refs:
      - solution-rfcx-9th-deotte#pp-gain-01
    reproduction_ids: []
    conditions: Editorial synthesis; private-split scores on approximately 79% of test data (corroborated by the competition API's 21% leaderboardPercentage).
    limitations: The small top-gap does not document private-split stability; post-processing gains were measured per team on its own submissions.
---

# RFCx Species Audio Detection: sparse labels, a row-wise ranking metric, and metric alignment under validation failure

## At a glance

Rainforest Connection Species Audio Detection (Kaggle id 21669, November 2020 – February 2021; host Rainforest Connection, USD 15,000 in prizes) asked participants to predict, for each test recording, the probability that each of 24 species is audible in a tropical soundscape, from sparse true-positive (TP) and false-positive (FP) training annotations with time/frequency localization [claim:task-01]. The instructive part is not the model menu — every reviewed top team used mel-spectrogram CNNs — but how they coped with a metric and a label structure that broke local validation: the WLRLAP metric behaves as row-wise ranking AUC, so per-species probability calibration to the test distribution dominates [claim:metric-01], and all four reviewed top teams reported validation that did not track the leaderboard [claim:validation-failure-01]. The winner recovered the test distribution by public-LB probing aligned with the hosts' paper and rescaled per-species predictions [claim:metric-alignment-01]; the 9th-place team's odds-scaling post-processing alone moved its private score 0.926 → 0.963 (+0.037, isolated) [View evidence](#evidence-solution-rfcx-9th-deotte-pp-gain-01); and the 2nd-place team's best-local-validation model (AUC 0.999) reached only 0.95 on the leaderboard [claim:lesson-01]. This is an advanced sparse-label detection case where metric alignment and distribution estimation are first-class techniques, not polish.

**Coverage:** reviewed. Two solution records are registered — 1st place (Watercooled: christofhenkel, ilu000, philippsinger) and 9th place (Chris Deotte, solo) — each backed by its own write-up, plus the official overview, rules, data and leaderboard pages, the Kaggle competition API and leaderboard API, the meta-Kaggle inventory row, the 2nd-/3rd-/4th-place write-ups as comparative context, the 9th-place post-processing notebook, the 3rd-place external Dryad dataset, the 4th-place team's GitHub repository, and discussion 197735. Official pages and write-ups were inspected through a rendering proxy on 2026-12-06, and the competition/leaderboard APIs by direct request. The leaderboard API's teams array carries 23 write-up links; the rendered leaderboard shows links across ranks 5–43 and omits ranks 1–4; five write-ups in total (ranks 1–4 and 9) were reviewed in full, and the remaining links are leads, not evidence [claim:gaps-01].

**Suggested first experiment — editorial inference:** train one masked-BCE crop model on your own sparse-label soundscape task, then submit two variants per round — raw probabilities versus odds-scaled probabilities with factors estimated from your model's test predictions (or from a host-published distribution if one exists) — and stop when two consecutive rounds fail to improve the scaled variant. This mirrors the isolated +0.037 before/after comparison reported by the 9th-place team [View evidence](#evidence-solution-rfcx-9th-deotte-pp-gain-01) and the winner's LB-probed scaling [View evidence](#evidence-solution-rfcx-1st-postproc-01); it is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes a submission budget of at least two submissions per round plus a WLRLAP-like row-wise metric.

## Evidence summary

Five independent top-team write-ups were inspected live on 2026-12-06 (ranks 1, 2, 3, 4, 9). The 1st-place pipeline is a ~120-model bag of hard-label (time-aware masked BCE, frequency-only pooling) and weak-label (recording-level, noisy-student pseudo-labels) mel-spectrogram CNNs, with per-species linear/power scaling toward a test distribution recovered by LB probing and the hosts' paper; it scored private 0.98189. The 9th-place pipeline is a single-stage EfficientNetB2 with masked BCE over concatenated TP/FP crops, whose odds-scaling post-processing alone contributed +0.037 private (0.926 → 0.963, isolated); it scored private 0.96306. Context accounts: 2nd place ran 4–10 rounds of confirmation-bias-aware pseudo-labeling to 0.96x and documented a validation trap (local AUC 0.999 → 0.95 leaderboard); 3rd place hand-labeled the whole train_tp.csv (~1.3k ids) and added a licensed external frog dataset; 4th place used class multipliers for species 3/18 across three pseudo-label stages. Known gaps: the official overview's Evaluation subsection was absent from all authoring-time and content-pass fetches, though the exact-head reviewer reported it rendered at review time (the metric's behavior is anchored by the official competition API's LRAP catalog description as documented reviewed-source text); the rendered leaderboard omitted ranks 1–4 (top standings come from the leaderboard API's teams array); the hand-labeling permission statement in discussion 197735 was not visible in its render; and the Dryad license now renders CC0, corroborating the 3rd-place team's author-reported licensing check. The bounded lesson is stated in its own section below: under unusable validation and a row-wise ranking metric, align submissions to the metric and the estimated test distribution before adding model capacity — and state the distribution assumptions explicitly.

## Problem, data, and evaluation

The task is sparse-label soundscape detection: for each test recording, predict the probability that each given species is audible, with no temporal output at test time [claim:task-01]. Training provides two label files — true positives (train_tp.csv) and false positives (train_fp.csv) — each annotation carrying time and frequency localization; the data page states FP occurrences exist "to assist with training", and the time localization is not part of the test predictions [claim:labels-01]. This is the structural difference from the Cornell Birdsong weak-label setup: RFCx labels are sparse, split into TP/FP, and time-anchored, which is why masked losses and pseudo-labeling dominate the reviewed solutions. The label structure is extremely uneven: the 9th-place team reports roughly 6x more FP than TP rows per species, the 1st-place team's post-processing treats the average as 3 labels per recording (range 1–8 per the hosts' paper), and the test distribution is dominated by species 3 (~90% of samples) with species 19 (~1%) at the other extreme [claim:distribution-shift-01].

The official metric is Weighted Label Ranking Average Precision (WLRLAP), maximized [claim:metric-01]. Its behavior matters more than its name: the 9th-place author explains that, unlike the column-wise AUC of most competitions, this metric is essentially row-wise AUC per recording, so each species column must be a calibrated probability — common species large, rare species small [View evidence](#evidence-solution-rfcx-9th-deotte-metric-01). Kaggle's official competition API catalog describes LRAP as "the average over each ground truth label assigned to each sample, of the ratio of true vs. total labels with lower score"; the official overview's Evaluation subsection was absent from the authoring-time fetches, and although the exact-head reviewer reported it rendered at review time a fuller definition — a "label-weighted label-ranking average precision", "a generalization of the mean reciprocal rank measure", where "each test observation is weighted by the number of ground truth labels" — the content-pass re-fetches still truncated before that section, so the acronym is spelled WLRLAP in the inventory and LWLRAP in the 1st-place write-up. The rules shaped the reviewed solutions: winners were determined solely by private-leaderboard ranking; the competition offered $15,000 total ($5,000/$4,000/$3,000 leaderboard prizes plus three $1,000 TPU Star prizes); teams were capped at 5 members with 5 submissions per day and 2 final selections; external data had to be publicly available to all participants at no cost; and submissions may not use hand labeling or human prediction of validation/test records [claim:prizes-01] [claim:external-data-01]. Hand-labeling of *training* data was not prohibited by the rules and was reported as allowed via discussion 197735 (author-reported; the statement was not visible in the rendered thread) [claim:handlabel-01].

## Approaches

The 1st-place Watercooled solution blends two model families over GPU-computed mel spectrograms (torchlibrosa; mixup λ=3, SpecAugment, gaussian noise, coarse dropout). Hard-label models consume variable-length log-spectrograms through an EfficientNet backbone with pooling restricted to the frequency axis, producing 24 species channels times a time dimension, and evaluate BCE only on labeled segments — unlabeled segments are ignored because presence is unknown there. Weak-label models consume the full 60-second log-spectrogram and train on pseudo-labels from the hard-label stage (scaled to the expected true distribution) plus partial hand labels, with noisy-student random pseudo-label sampling from a pool of stage-1 models to avoid learning nothing new. The final bag is around 120 models across efnetb0, efnetb3, seresnext26 and mobilenetv2_120d backbones, trained on full data (no folds) with several seeds, some with horizontal-flip TTA [View evidence](#evidence-solution-rfcx-1st-ensemble-01). Post-processing probes the public leaderboard to recover a test label distribution aligning with the hosts' paper, then applies per-species linear or power scaling to match the top-3 distribution, estimating the per-row label count (1–8) and optimizing factors by minimizing total error [View evidence](#evidence-solution-rfcx-1st-postproc-01) [claim:metric-alignment-01].

The 9th-place Chris Deotte solution (solo) trains EfficientNetB2 models on concatenated TP/FP mel-spectrogram crops (384×384, 20 Hz–16 kHz, 6.14 s, each crop containing ≥75% of a TP or FP) with a masked BCE loss and val_loss monitoring [View evidence](#evidence-solution-rfcx-9th-deotte-model-01). Its decisive layer is post-processing: convert each species column to odds, multiply by a per-species factor, convert back — leaving 0/1 predictions untouched and rescaling only unsure middle predictions [View evidence](#evidence-solution-rfcx-9th-deotte-pp-formula-01). Factors came from the author's own model's test predictions (his first of three methods), because he had no time for 24 LB probes and found the hosts' paper only on the last day; post-hoc he reported the paper's distribution performed better (private 0.970 with MODE=1 plus the paper's d2 vector versus 0.963 from his own predictions) [View evidence](#evidence-solution-rfcx-9th-deotte-paper-distribution-01).

Context accounts fill the middle of the field. 2nd place (Selim Seferbekov, solo) trained 24 binary logmel classifiers through bootstrap masked-BCE on TP/FP, then 4–10 rounds of pseudo-labeling with p=0.5 TP/FP resampling to counter confirmation bias, taking models from 0.86 to 0.96x; his FreqConv mel-bin-index channel improved validation metrics but only slightly the LB; the final ensemble pairs Rexnet-200/EffnetB3 (4 s) with Rexnet-150/EffnetB1 (8 s) (source-rfcx-2nd-writeup). 3rd place (SidChin) hand-labeled the entire train_tp.csv (~1.3k ids, ~300/day) — reaching >0.9 public LB after only 100 ids — added a properly licensed external Dryad frog dataset (manually labeled and re-uploaded), and blended 8 mean models with a species-3 threshold post-process over 308 submissions. 4th place (Hot Pursuit) framed the competition as a labelling-quality problem, observed test top-1 predictions dominated by class 3 and top-2 by class 18, applied class multipliers, and ran three stages (TP-only SED classifiers → framewise pseudo-labels on TP-OOF/FP/test → single-class semantic-segmentation polish for species 3/11/18), reaching private 0.971 [claim:distribution-shift-01] [claim:metric-alignment-01].

## Validation strategy

Validation failure is this competition's defining lesson, and it is universal across the reviewed top teams [claim:validation-failure-01]. The 1st-place team tried treating all top-3 predicted labels as TPs when computing WLRLAP (a recording averages 3 TPs) and computing AUC only on labeled segments (masked AUC), found "no good correlation that we could find to the public LB", and relied fully on leaderboard feedback — noting the public split was a random split of the full test population [View evidence](#evidence-solution-rfcx-1st-validation-failure-01). The 2nd-place team states local validation "did not have high correlation with the public leaderboard", that TP logloss was "somehow correlated but still not robust", and therefore abandoned checkpoint selection — fixing 60 epochs with CosineLR and AdamW instead; its best validation models (AUC 0.999, log loss 0.03) produced only 0.95 on the leaderboard (source-rfcx-2nd-writeup, Validation section). The 4th-place team "never managed to establish a reliable local validation strategy" till the very end and mostly relied on public LB scores. The 3rd-place team could not get a proper validation framework until hand-labeling 100 recording ids produced "pretty consistent local CV scores that somewhat correlates with the public lb" — the only reviewed team to report partial CV correlation, purchased with manual labeling [claim:handlabel-01].

The practical consequence: in this regime, model selection and post-processing were both leaderboard-driven, so public-LB fitting is a shared confound across the top of the field [claim:comparability-01]. The 9th-place team is the partial exception: its factors came from its own model's test predictions rather than LB probes, and it warns that probing the public LB for the private split is "risky" even though it worked here [View evidence](#evidence-solution-rfcx-9th-deotte-pp-formula-01).

## Top-solution comparison

| Rank | Team | Score (private) | Approach | Validation | Decisive technique |
| --- | --- | --- | --- | --- | --- |
| 1 | Watercooled (3 authors) | 0.98189 | ~120-model hard/weak-label mel-spectrogram CNN bag; noisy-student pseudo-labels | None usable; full leaderboard reliance | LB-probe + hosts'-paper distribution scaling (linear/power per species) |
| 9 | Chris Deotte (solo) | 0.96306 | Single-stage EfficientNetB2, masked BCE on TP/FP crops; ensemble of image sizes/backbones | val_loss monitoring only; factors from own test predictions | Odds-scaling post-processing: +0.037 private, isolated |

Rank provenance: both rank values use basis official-final-private from the leaderboard API (source-rfcx-leaderboard-api); the API's teams array names the teams and members directly (Watercooled, Selim Seferbekov, SidChin, Hot Pursuit, Chris Deotte), so attribution is confirmed rather than inferential [claim:leaderboard-01]. Scores are split-labeled private-lb; the 1st-place write-up reports no numeric score of its own, and the 0.7 local-cv figure for the abandoned bounding-box attempt is a reported lower bound [View evidence](#evidence-solution-rfcx-1st-failure-01).

The two registered records bracket the field's central axis. Watercooled spent its effort on model breadth (~120 models, multi-seed, multi-backbone) plus distribution-aware scaling; Deotte spent comparatively little on model breadth and won most of its margin at the submission layer, where the same post-processing step is worth +0.037 in isolation. Neither team could validate locally, so both leaned on leaderboard feedback — Deotte's factors from his own predictions being the more conservative choice he explicitly defends.

Context standings without structured records (from [claim:leaderboard-01] and the context write-ups): rank 2 Selim Seferbekov (solo) 0.97831 — pseudo-label rounds to 0.96x, FreqConv, validation trap; rank 3 SidChin 0.97665 — full train_tp hand-labeling, licensed external frogs, species-3 threshold; rank 4 Hot Pursuit 0.97166 — class multipliers, three-stage pseudo-labeling, segmentation polish to 0.971. The top three are separated by only 0.00524, and the 4th-place team was 5th on the public board while finishing 4th privately [claim:comparability-01].

## Decisive techniques and evidence

Three technique families carry the comparative weight. First, masked losses for sparse labels: the 1st-place team's hard-label models evaluate BCE only on labeled segments (unlabeled segments ignored), the 2nd-place team's bootstrap stage uses masked BCE with the mask matching the label shape (1 for known TP/FP classes, 0 for others), and the 9th-place team's TF masked-loss code multiplies predictions by a mask vector before binary crossentropy [View evidence](#evidence-solution-rfcx-1st-architecture-01). This is the shared substrate all reviewed modeling teams used. Second, distribution-aligned post-processing, the competition's decisive lever [claim:metric-alignment-01]: the isolated +0.037 for Deotte (same submissions before/after), the winner's LB-probe + paper scaling, the 4th-place class multipliers (public 0.909 → 0.940 after balancing), the 3rd-place species-3 threshold (slight), and the 2nd-place post-hoc 0.97x–0.98x estimate. Third, pseudo-labeling with confirmation-bias control: the 2nd-place team's p=0.5 TP/FP resampling ("Without TP/FP sampling labels can become very soft and the score decreases after 2 or 3 rounds"), the winner's noisy-student random sampling from a stage-1 pool, and the 4th-place team's framewise pseudolabels on TP-OOF/FP/test. The 3rd-place team is the dissenting voice: "I didn't get much boost from pseudo labels... Using raw predictions didn't help the model at all on lb."

The metric explanation is what makes these techniques legible: under row-wise ranking AUC, calibration to the test distribution is not cosmetic — it is the score [View evidence](#evidence-solution-rfcx-9th-deotte-metric-01). The 2nd-place team's FreqConv channel (mel-bin index as an extra input) is a useful counterpoint: it significantly improved validation metrics yet only slightly improved the LB, another instance of local metrics diverging from the leaderboard [claim:validation-failure-01].

## Unsuccessful approaches

Documented failures, by team (the reviewed write-ups' failure sections): the 1st-place team's bounding-box object detection reached >0.7 WLRLAP on full 60-second recordings in a simple CV setting but was never continued on smaller crops; raw-waveform Res1DNet and wav2vec "did not sufficiently well"; the team ran close to 2,000 experiments overall. The 4th-place team lists PANN/audio pretrained weights (ImageNet performed best), "fat" encoders, focal loss with soft penalty (though it worked for other participants), multiclass segmentation, and raw-audio 1-D convolutions. The 3rd-place team's "Things that failed" list includes models without pretrained weights, timeshift augmentation, Cornell-comp confused species as distractor noise, plane and rain sounds, PCEN/deltas/CQT, Random Power, window-type TTA, manifold mixup with resnest50, Switchnorm/Exemplar norm initial layers, Context Gating, three-chunk concatenation, lsep/asymmetric loss, a fixed validation mask, and SIREN layers. The 2nd-place team reports that swapping encoders and blending alone brought no improvements after its 0.969 pseudo-labeling result, and that pseudo-labeling "did not work that well for SED models" (comment thread), causing the switch to standard image classification. The 9th-place write-up documents no unsuccessful attempts of its own. No unsuccessful attempts were documented for the 1st-place bounding-box line beyond the abandonment itself.

## Compute and reproducibility

Compute is largely undocumented. The 1st-place team reports close to 2,000 experiments but no hardware, GPU hours, or blend composition [View evidence](#evidence-solution-rfcx-1st-experiment-scale-01); its resources entry is recorded as unknown. The 9th-place team documents no training hardware either; the only measured artifact is the public post-processing notebook, which ran successfully in 15.3 seconds and displays private 0.97461 under Apache 2.0 [View evidence](#evidence-solution-rfcx-9th-deotte-pp-notebook-01). Code availability differs: the 9th-place post-processing notebook is public (Apache 2.0) and its comment thread shares the MODE 1/2/3 implementation with the paper's d2 vector, while training code, the ensemble's full model list, and the competition-submission FACTORS are unpublished; the 1st-place write-up links only torchlibrosa as a dependency and publishes no repository or models (reproducibility status not-assessed). The 4th-place team publishes solution code at github.com/Kupchanski/kaggle-RFCX-competition (README inspected; license field not inspected), and the 3rd-place team published its hand-labels (dicksonchin93/extra-labels-for-rcfx-competition-data) and the re-labeled external frog dataset (dicksonchin93/eleutherodactylus-frogs) — the external data's licensing check is author-reported [claim:external-data-01]. No reproduction was executed or assessed for any registered solution; dataset files were not downloaded.

## Bounded lesson

Where sparse TP/FP labels make local validation uninformative under a row-wise ranking metric, the reviewed top teams treated the metric and the estimated test-label distribution as first-class design targets rather than afterthoughts: the winner recovered the test distribution by public-LB probing aligned with the hosts' paper and rescaled per-species predictions, and the ninth-place team's odds-scaling post-processing alone moved its private WLRLAP from 0.926 to 0.963 (+0.037, isolated before/after on the same submissions), while the second-place team's best-local-validation model (AUC 0.999, log loss 0.03) reached only 0.95 on the leaderboard until post-processing would have lifted it to 0.97x–0.98x. The bounded lesson: in this regime, align submissions to the metric and the estimated test distribution — and state the distribution assumptions explicitly, including their provenance (own predictions vs LB probes vs a host-published paper) — before adding model capacity, because the reviewed evidence cannot separate model quality from distribution alignment [claim:lesson-01] [claim:comparability-01]. The lesson is bounded to WLRLAP-like row-wise ranking metrics with estimable test distributions; it does not transfer to threshold-based metrics (the Cornell Birdsong micro-F1 case) without re-derivation, and the +0.037 figure is one team's isolated comparison, not a field-wide guarantee.

## Suggested first experiment

Reproduce the metric-alignment comparison cheaply on your own sparse-label soundscape task: train one masked-BCE crop model, generate a submission, then score two variants per round — raw probabilities versus odds-scaled probabilities with per-species factors estimated from your model's test predictions (or from a host-published distribution if one exists). Track the private-relevant public-LB delta of the scaling step exactly as the 9th-place team did before/after on the same submissions [View evidence](#evidence-solution-rfcx-9th-deotte-pp-gain-01), and stop when two consecutive rounds fail to improve the scaled variant. This is a design sketch supported by [claim:lesson-01], not a reproduction; it presumes a submission budget of at least two submissions per round, a WLRLAP-like row-wise metric, and an estimable test distribution, and it does not imply the winning score is reachable this way.

## Transferable lessons and limits

- Masked losses over only-labeled segments transfer directly to any sparse-label detection task with TP/FP-style annotations; they were the shared substrate of all reviewed modeling teams.
- Pseudo-labeling needs confirmation-bias control (p=0.5 TP/FP resampling per the 2nd-place team; noisy-student random sampling per the 1st-place team); the 3rd-place team's experience ("didn't get much boost") shows it is not automatically decisive.
- Distribution-aligned post-processing is metric-specific: it is decisive under row-wise ranking metrics with estimable test distributions, and its factor provenance matters (own predictions vs risky public-LB probes vs host paper — the 9th-place team found the paper's distribution outperformed its own estimate post-hoc).
- Hand-labeling training data can substitute for missing validation signal (3rd place: >0.9 public LB after 100 hand-labeled ids), but it is labor-bound, allowed only for training data under the rules, and its permission was author-reported via discussion 197735.
- External audio (licensed Dryad frog dataset, Freesound50k noise categories) was rule-compliant for the 3rd-place team, but its reproducibility is disclosure- and licensing-dependent; the author-reported license check is now corroborated by the dataset page rendering Creative Commons Zero v1.0 Universal (CC0).
- No reviewed team had trustworthy local CV, so every leaderboard-driven conclusion here carries the public-LB-fitting confound; single-split deltas and private rank gaps are weak evidence of model quality [claim:comparability-01].
- Audio pretraining did not pay off: the 4th-place team reports PANN/audio pretrained weights lost to ImageNet, and the 1st-place team's raw-wave attempts (Res1DNet, wav2vec) failed — mel-spectrogram ImageNet-pretrained CNNs were the safe floor.

## Differentiation from the Cornell Birdsong full guide

This guide deliberately overlaps with, and differentiates from, the published [Cornell Birdsong Recognition full guide](/competitions/birdsong-recognition/). Both competitions are audio soundscape tasks with weak/sparse labels, mel-spectrogram CNNs, and validation that did not track the leaderboard — the audio modality overlap means techniques (masked losses, pseudo-labeling, noise augmentation, ensemble breadth) partially transfer between them, but their scores are not comparable across competitions. The differences that matter:

- **Label structure and task.** Birdsong is soundscape classification with weak file-level/5-second labels for 264 species; RFCx is sparse-label detection with TP/FP annotations carrying time/frequency localization for 24 species, and no temporal output at test time [claim:task-01]. RFCx's TP/FP split is what forces masked losses and pseudo-labeling as first-class machinery.
- **Metric.** Birdsong's micro-F1 is threshold-based; RFCx's WLRLAP behaves as row-wise ranking AUC [claim:metric-01]. Birdsong's decisive levers were vote thresholds and external audio; RFCx's decisive lever is probability calibration to the estimated test distribution — metric alignment as a first-class technique, quantified here by an isolated +0.037 [claim:metric-alignment-01].
- **Validation response.** Birdsong's top teams fell back on leaderboard-driven selection with statable vote rules; RFCx's teams went further — recovering the test distribution itself (LB probing + host paper) and hand-labeling training data — because the row-wise metric rewards distribution knowledge more than decision-rule tuning [claim:handlabel-01] [claim:validation-failure-01].
- **Comparability caveats.** (1) Audio overlap with Birdsong: shared technique vocabulary, incomparable scores. (2) Top-team scores here partly reflect public-LB fitting because no reviewed team had trustworthy local CV, so rank gaps conflate model quality with distribution alignment — the 9th-place team's post-processing alone was worth +0.037 private [claim:comparability-01]. (3) External-data licensing is author-reported and now corroborated: the 3rd-place team checked the Dryad license, and the dataset page renders it as CC0 (public domain); hand-labeling was allowed per discussion 197735, cited as author-reported [claim:external-data-01]. (4) The top is tight: private 0.98189 / 0.97831 / 0.97665 for ranks 1–3, a 0.00524 spread [claim:leaderboard-01].

## Source limitations

- The official overview's Evaluation subsection did not appear in the rendered fetches inspected on 2026-12-06 — both at authoring time and again during the content-pass re-fetches. The metric name and direction are taken from the machine-imported inventory row and the official competition API's metric catalog ("LRAP is the average over each ground truth label assigned to each sample, of the ratio of true vs. total labels with lower score"), corroborated by the reviewed write-ups; the exact-head reviewer separately reported the section rendered a fuller WLRLAP definition at review time, but that text could not be re-rendered during the content pass.
- The rendered leaderboard page consistently omitted ranks 1–4 (and ranks 6, 8, 10–11, 18) across fetch attempts at authoring time and during the content-pass re-fetch; top-4 standings were taken from the Kaggle leaderboard API instead, whose rows match the rendered page exactly wherever both overlap. The API's teams array now names the teams and members directly (Watercooled, Selim Seferbekov, SidChin, Hot Pursuit, Chris Deotte), so team attribution is confirmed by the API rather than triangulated.
- The private-split percentage (~79%) is corroborated by the official competition API's leaderboardPercentage field (21% public split, implying ~79% private); the rendered leaderboard header line carrying that figure was not present in the fetched pages.
- The hand-labeling permission statement attributed to discussion 197735 was not visible in the rendered thread (several comments deleted); it is cited as author-reported via the 3rd-place write-up, and the verified boundary (no hand labeling of validation/test records) comes from the rules page.
- The Dryad dataset page now renders its license metadata as Creative Commons Zero v1.0 Universal (SPDX CC0-1.0, "licensed for reuse"), corroborating the 3rd-place team's author-reported proper-license check; the file listing was not captured.
- The leaderboard API's teams array carries 23 solutionWriteUpUrl links, which is the authoritative write-up count; five write-ups were reviewed in full (ranks 1–4 and 9), and the unreviewed links are leads, not evidence.
- Kaggle notebook pages were inspected as rendered metadata (runtime, hardware, scores, license); code cells were not read line by line, and no data, weights or notebooks were downloaded or executed.

## Unresolved questions

- What exact weighting does "Weighted Label Ranking Average Precision" apply beyond the official catalog's LRAP description, and how does it reconcile with the 9th-place author's "row-wise AUC" wording and the reviewer-reported "weighted by the number of ground truth labels" definition?
- Why does the rendered leaderboard still omit ranks 1–4 in the fetched pages — disqualification, rendering artifact, or page state? (The ~79% private split is now corroborated by the competition API's 21% leaderboardPercentage.)
- Did any reviewed team publish the fitted post-processing factors, and how stable were they across the public/private boundary?
- What did the hosts' paper (Table 2, Section 2.4) state exactly about the test distribution, and does it match the LB-probed distribution the 1st-place team recovered?
- How were the 1st-place team's ~120 models weighted in the blend, and what was the per-family contribution?
- Did the 2nd-place team's post-hoc 0.97x–0.98x estimate hold under the official private scoring, and would it have changed the podium?

## Sources, gaps, and corrections

Sources registered for this record: the official overview, rules, data and leaderboard pages; the Kaggle competition API and leaderboard API endpoints for competitionId 21669; the meta-Kaggle inventory row for id 21669; the 1st-, 2nd-, 3rd-, 4th- and 9th-place write-ups; the 9th-place post-processing notebook; the 3rd-place external Dryad dataset; the 4th-place team's GitHub repository; and discussion 197735. All were inspected live on 2026-12-06 (rendering proxy for Kaggle pages and Dryad, raw.githubusercontent.com for the GitHub README, direct GET for the competition and leaderboard APIs); access status and locator notes are recorded per source, including the access limitations above. Known gaps after the content pass: the full weighted WLRLAP formula, the discussion permission statement, and the unreviewed write-up links; the private-split percentage and the Dryad license are now corroborated by official/primary sources. Author-attribution reconciliation: the leaderboard API's teams array confirms the full display names for the top teams — Watercooled (Psi/philippsinger, Dieter/christofhenkel, Pascal Pfeiffer/ilu000), Selim Seferbekov (selimsef), SidChin (Ee Kin Chin/dicksonchin93, meaninglesslives), Hot Pursuit (Yauhen Babakhin/ybabakhin, Kupchanski, Pavel Iakubovskii (qubvel)/pavel92) and Chris Deotte (cdeotte) — so the earlier handle-level-only reconciliation is superseded by API-confirmed attribution. **Correction note (2026-12-06 content pass):** this is a correction pass on the published guide — it incorporates the official competition API's WLRLAP catalog description and leaderboard split, the reviewer-reported Evaluation definition, the Dryad CC0 license corroboration, the leaderboard API teams-array attribution, and the 23-writeup count; it changes no level, label, status, reviewer field, solution ranking or reported score.