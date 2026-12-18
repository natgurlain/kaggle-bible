---
# Competition guide — see templates/competition.md and docs/content-model.md.
# Authored by the author-cmi-batch5 subagent on 2026-12-07 from live
# source inspection (Kaggle structured APIs, r.jina.ai renders of the official
# pages and top write-ups, GitHub API/raw for code repositories, and the
# curated farid index for solution discovery). Published after exact-head
# independent review per docs/editorial-workflow.md; reviewer identity and
# date are recorded in the frontmatter below.
schema_version: 1
id: competition-child-mind-institute-detect-sleep-states
slug: child-mind-institute-detect-sleep-states
status: published
title: "Child Mind Institute Detect Sleep States: tolerance-scored event detection on wearable accelerometer signals"
summary: >-
  An evidence map of the first event-detection guide in this project: how the
  top teams of the Child Mind Institute Detect Sleep States competition
  (Kaggle id 53666, Event Detection AP, $50,000/6 prizes, Sep–Dec 2023) turned
  dense wrist-worn accelerometer series into sparse, tolerance-scored sleep
  onset/wake event lists. The first-place team (private 0.852) reached the top
  with a single CNN → Residual GRU → CNN model plus tolerance-aware greedy
  post-processing that moved private 0.829 → 0.852; second place (K_mat,
  private 0.850, public winner at 0.799) added an LGBM rescoring stage that
  encodes the at-most-two-events-per-night constraint. The reviewed accounts
  agree the public leaderboard was an unreliable signal — CV tracked the
  private split better than public did — and that device-removal periods and
  minute-level timestamp biases were first-class problems.
short_summary: "Sleep onset and wake event detection from accelerometer series using CNN-GRU models, tolerance-aware post-processing, and LGBM rescoring."
learning_card:
  outcome: "Explain how the top teams of a wearable-signal event-detection competition converted dense per-step accelerometer predictions into sparse, tolerance-scored event lists, and why the public leaderboard mis-ranked them against the private split."
  prerequisites:
    - "Understand 1D time-series sequence models (CNN/GRU), event detection scored by tolerance-based matching, and cross-validation on grouped time-series data."
  actual_data_access:
    instructions: "For actual-data work, obtain the authorized train and test files from the official data page after signing in and accepting the competition rules; the data is licensed CC BY-NC-SA 4.0 and is not bundled. No executed project is published here."
    url: https://www.kaggle.com/competitions/child-mind-institute-detect-sleep-states/data
learning_goals:
  - "Distinguish event detection (timestamped events scored with tolerance-averaged average precision) from per-element segmentation and per-recording classification."
  - "Compare how the reviewed top teams encoded domain constraints — device-removal periods, the one-window-per-night limit, minute-level timestamp bias — into models and post-processing."
  - "Assess why local CV tracked the private split better than the public leaderboard did on this competition."
reviewed_by: review-cmi-208 subagent qwen4-35b-a3b
reviewed_at: '2026-12-07'
meta_kaggle_id: "53666"
kaggle_bible_completeness_level: 2
kaggle_bible_completeness_label: evidence-map
editorial_status: published
kaggle_slug: child-mind-institute-detect-sleep-states
competition_url: "https://www.kaggle.com/competitions/child-mind-institute-detect-sleep-states"
end_date: "2023-12-05"
coverage: reviewed
modalities:
  - tabular
tasks:
  - detection
dataset_characteristics:
  - temporal
  - grouped-entities
  - imbalanced
metrics:
  - id: event-detection-ap
    name: "Event Detection AP"
    direction: maximize
    aggregation: >-
      Per the official Evaluation prose rendered on 2026-12-07: the average
      precision of detected events, averaged over ten timestamp error tolerance
      thresholds (1, 3, 5, 7.5, 10, 12.5, 15, 20, 25, 30 minutes — equivalently
      12, 36, 60, 90, 120, 150, 180, 240, 300, 360 steps), then averaged over
      the two event classes (onset, wakeup). Assignment matches each
      ground-truth event to the highest-confidence unmatched prediction within
      the allowed tolerance; ambiguities resolve in order of decreasing
      confidence. Scoring computes an average-precision score per event x
      tolerance group within each series (matched predictions above the
      confidence threshold are TP, unmatched predictions FP, unmatched
      ground truths FN); the final score averages AP first over tolerance, then
      over event. The competition API records the metric name "Event Detection
      AP" with isMax true and kernelId 42595776.
    source_id: source-cmi-official-overview
solution_ids:
  - solution-cmi-1st
  - solution-cmi-2nd
practice_ids:
  - practice-validation-checks
  - practice-feature-families
source_ids:
  - source-cmi-official-overview
  - source-cmi-official-data
  - source-cmi-official-rules
  - source-cmi-official-leaderboard
  - source-cmi-competition-api
  - source-cmi-leaderboard-api
  - source-cmi-1st-writeup
  - source-cmi-1st-code
  - source-cmi-1st-notebook
  - source-cmi-2nd-writeup
  - source-cmi-2nd-notebook-inference
  - source-cmi-2nd-notebook-training
  - source-cmi-3rd-writeup
  - source-cmi-4th-writeup
  - source-cmi-4th-code
  - source-cmi-metric-notebook
  - source-cmi-farid-index
claims:
  - id: task-01
    statement: "Participants detected sleep onset and wake events from wrist-worn accelerometer data: the dataset comprises about 500 multi-day training recordings annotated with the two event types (onset, the beginning of sleep, and wakeup, the end of sleep), each series is a continuous multi-day recording for one subject, and the hidden full test set contains about 200 series."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-overview
        locator: "Overview; Goal of the Competition"
        support_summary: "The official page frames the goal as detecting sleep onset and wake with a model trained on wrist-worn accelerometer data to determine a person's sleep state."
      - source_id: source-cmi-official-data
        locator: "Opening paragraph; Code Competition note"
        support_summary: "The data page states the dataset comprises about 500 multi-day recordings annotated with onset and wakeup events, that each series is a continuous recording for a unique subject, and that the hidden full test set contains about 200 series."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition task as framed by the host; the files were not downloaded."
    limitations: "The public data release includes only sample test data; the full test set is hidden."
  - id: metric-01
    statement: "The official ranking metric is Event Detection AP (maximized): the average precision of detected events, averaged over ten error tolerance thresholds (1–30 minutes, equivalently 12–360 steps) and then averaged over the two event classes, with ground-truth events matched to the highest-confidence unmatched prediction within tolerance. The overview's Evaluation section rendered fully on 2026-12-07; the metric implementation notebook (published 2023-11-20, Apache 2.0) was inspected as rendered metadata only — its code cells were not read."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-overview
        locator: "Evaluation; Detailed Description (Assignment, Scoring, Reduction)"
        support_summary: "The rendered Evaluation prose states submissions are evaluated on the average precision of detected events averaged over tolerance thresholds and event classes, lists the ten tolerances in minutes and steps, and describes the three-step assignment/scoring/reduction procedure."
      - source_id: source-cmi-competition-api
        locator: "evaluationAlgorithm"
        support_summary: "The API records the evaluation algorithm name 'Event Detection AP', isMax true, kernelId 42595776, state AVAILABLE."
      - source_id: source-cmi-metric-notebook
        locator: "Rendered notebook metadata (title, published date, license)"
        support_summary: "The metric notebook page renders as 'Event Detection AP', published 2023-11-20, Apache 2.0; code cells did not render."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Official ranking metric on the private leaderboard; the metric prose rendered fully in the 2026-12-07 fetch."
    limitations: "The metric implementation code was not inspected; the tolerance list is given in both minutes and steps without stating the steps-per-minute rate on the page (12 steps = 1 minute is consistent with the 17280-step day described by the fourth-place write-up)."
  - id: submission-format-01
    statement: "Submissions are event lists with columns row_id, series_id, step, event, score, where event is onset or wakeup and the file must be named submission.csv; the overview notes that annotation conventions do not restrict the submission file. Submissions must be made through notebooks with at most 9 hours CPU/GPU run-time, internet disabled, and freely and publicly available external data allowed."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-overview
        locator: "Submission File; Code Requirements"
        support_summary: "The overview shows the submission format example (row_id, series_id, step, event, score), states there are no restrictions on the submission file beyond the format, and lists the code-competition conditions."
      - source_id: source-cmi-competition-api
        locator: "requiredSubmissionFilename; rowIdColumnName; onlyAllowKernelSubmissions"
        support_summary: "The API records requiredSubmissionFilename 'submission.csv', rowIdColumnName 'row_id', and onlyAllowKernelSubmissions true."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition submission rules."
    limitations: "The sample submission file was not inspected cell by cell."
  - id: data-conventions-01
    statement: "Sleep is annotated as the longest single period of inactivity while the watch is worn: a sleep period is at least 30 minutes, may be interrupted by activity bouts not exceeding 30 consecutive minutes, requires the watch to be worn, only the longest night window is recorded, no event pair is recorded when no valid window is identifiable, and at most one window is assigned per night. Device-removal periods (suspiciously little signal variation) carry no annotations, and event predictions during them are scored false positives. The signal inputs are anglez and enmo, computed per the GGIR package."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-data
        locator: "Rater instructions; device-removal paragraph; Files and Field Descriptions"
        support_summary: "The data page lists the rater conventions verbatim, states that predictions during device-removal periods are scored false positives, and describes anglez and enmo as GGIR-package measures."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Host-stated annotation conventions; the data files were not downloaded or profiled."
    limitations: "How many training series lack event pairs, and the rate of device-removal periods, are not quantified on the page."
  - id: rules-01
    statement: "The rules permitted 5 submissions per day with up to 2 final selections for judging, team size up to 5, and determined potential winners solely by the private leaderboard ranking; submissions may not use hand labeling or human prediction of validation or test records; external data had to be publicly available and equally accessible to all participants at no cost. The winner license is OPEN SOURCE - LGPL 2.1, the data license is CC BY-NC-SA 4.0, and total prizes were $50,000 across six tiers ($15,000/$10,000/$8,000/$7,000/$5,000/$5,000)."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-rules
        locator: "Submission Limits; Team Limits; General Rules 5, 7.C, 9; Competition-Specific Terms"
        support_summary: "The rules page states the submission and team limits, the private-leaderboard-only winner determination, the hand-labeling prohibition, the external-data availability requirement, the LGPL 2.1 winner license, the CC BY-NC-SA 4.0 data license, and the six prize tiers."
      - source_id: source-cmi-official-overview
        locator: "Prizes"
        support_summary: "The overview lists the same six prize tiers summing to $50,000."
      - source_id: source-cmi-competition-api
        locator: "reward; numPrizes; maxDailySubmissions; numScoredSubmissions"
        support_summary: "The API records reward USD 50000, numPrizes 6, maxDailySubmissions 5, numScoredSubmissions 2."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Historical competition terms; rules page rendered fully on 2026-12-07."
    limitations: "The rules page does not state the private-split share; that figure is on the leaderboard page (see leaderboard-01)."
  - id: lifecycle-01
    statement: "The competition ran from September 5, 2023 to a December 5, 2023 final submission deadline, with the entry and team-merger deadline on November 28, 2023. It was a Featured code competition hosted by the Child Mind Institute with support from the Stavros Niarchos Foundation Global Center, drew 12,912 entrants / 2,436 participants / 1,877 teams / 38,329 submissions, and its final leaderboard has been verified; the competition record is closed."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-overview
        locator: "Header; Timeline; Participation"
        support_summary: "The rendered page shows the Featured Code Competition label, the timeline dates, the participation counts, and the Healthy Brain Network data acknowledgment."
      - source_id: source-cmi-competition-api
        locator: "dateEnabled; deadline; locked; finalLeaderboardHasBeenVerified; totalJoinedUsers; totalCompetitors; totalTeams; totalSubmissions"
        support_summary: "The API records the enabled/deadline timestamps, locked true, finalLeaderboardHasBeenVerified true, and the participation totals."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Platform-recorded lifecycle; the page displays a 'Late Submission' badge."
    limitations: "The late-submission mechanics are not detailed in the inspected sources."
  - id: leaderboard-01
    statement: "Final standings come from the leaderboard API because the rendered leaderboard page carried no rows: private rank 1 'shimacos vs. sakami vs. kami' 0.852, rank 2 K_mat 0.850, rank 3 'Quants and poets' 0.846, rank 4 'penguin46 & NikhilMishra' 0.845, rank 5 Ruby 0.844, across 1,878 ranked rows; public rank 1 K_mat 0.799, rank 2 'penguin46 & NikhilMishra' 0.793, rank 3 'shimacos vs. sakami vs. kami' 0.790. The top four reshuffle between splits — the public winner dropped to private 2nd, and the private winner was third publicly. The leaderboard page render states the private leaderboard is calculated with approximately 75% of the test data; the competition API records leaderboardPercentage 25, consistent with a 25% public share under that reading, though the inspected sources do not document the field's meaning explicitly. The API exposes 38 team write-up URLs."
    kind: source-reported
    evidence:
      - source_id: source-cmi-leaderboard-api
        locator: "publicLeaderboard ranks 1–3; privateLeaderboard ranks 1–5; teams"
        support_summary: "The API response lists the public and private rows with team ids, display scores, and team names/members, plus 38 non-empty solutionWriteUpUrl entries."
      - source_id: source-cmi-official-leaderboard
        locator: "Page render on 2026-12-07 (shell)"
        support_summary: "The rendered leaderboard page carries the chrome, the statement that the private leaderboard uses approximately 75% of the test data, the completion statement, and an empty prize-winners table header; the standings rows did not render."
      - source_id: source-cmi-competition-api
        locator: "leaderboardPercentage; finalLeaderboardHasBeenVerified"
        support_summary: "The API records leaderboardPercentage 25 and finalLeaderboardHasBeenVerified true."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Standings inspected on 2026-12-07 via the structured leaderboard API; the page render gap is recorded as a gap and not resolved without a fresh inspected render."
    limitations: "Scores are truncated to 3 decimals by the platform; the leaderboardPercentage field interpretation (public share) is not documented in the inspected sources."
  - id: validation-lesson-01
    statement: "The reviewed top accounts describe the public leaderboard as an unreliable selection signal: the 3rd-place team states 'the private is more correlated with our local validation than the public one' and that public instability made them suspect a code bug; the 1st-place team's single model scored CV 0.8206 and private 0.829 against public 0.768; and the public leader (K_mat, 0.799) finished private 2nd (0.850) behind the publicly third team (0.852)."
    kind: source-reported
    evidence:
      - source_id: source-cmi-3rd-writeup
        locator: "Leaderboard variability"
        support_summary: "The 3rd-place write-up states the private split correlated better with their local validation than the public one and describes the public leaderboard's instability as making them suspect a bug."
      - source_id: source-cmi-1st-writeup
        locator: "Single model (opening paragraph)"
        support_summary: "The 1st-place write-up reports the single model's CV 0.8206, public 0.768, private 0.829."
      - source_id: source-cmi-leaderboard-api
        locator: "publicLeaderboard rank 1; privateLeaderboard ranks 1–3"
        support_summary: "The API shows K_mat public rank 1 (0.799) / private rank 2 (0.850) and the shimacos team public rank 3 (0.790) / private rank 1 (0.852)."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author-reported experience plus platform standings; self-reported causality."
    limitations: "No controlled comparison of validation strategies is available; the small public split (complement of the stated ~75% private share) is a plausible mechanism but is not named as the cause in the inspected sources."
  - id: minute-pattern-01
    statement: "Ground-truth event timestamps show a minute-level bias documented independently by the reviewed teams: the 1st-place team adds minute features concatenated in the final layer because 'there was a bias in the minute when ground truth events occurred', and observes that submissions at different seconds within the same minute receive the same score; a commenter (Rob Mulla, 7th place) reports a '15 minute pattern in the labels' his team could not exploit; the 2nd-place author states he 'could not account for the 15 minute pattern as explicitly as the 1st place solution' and instead adds offset predictions of 2–16 minutes."
    kind: source-reported
    evidence:
      - source_id: source-cmi-1st-writeup
        locator: "Minute connection; Post Processing (Data Characteristics)"
        support_summary: "The 1st-place write-up states the minute bias, shows the minute-embedding code, and notes the metric does not differentiate predictions within the same minute (author observation: seconds 5–25 in a minute score identically)."
      - source_id: source-cmi-2nd-writeup
        locator: "Comments (Rob Mulla; author reply)"
        support_summary: "Rob Mulla's comment describes the 15-minute pattern in the labels with no success; the 2nd-place author replies that he handled it only via offset predictions."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Author- and commenter-reported observations about label timestamps; the underlying data was not profiled in this inspection."
    limitations: "The exact mechanism of the minute/15-minute bias is not documented; the 1st-place author's 'same minute scores identically' observation is his own and sits beside the official tolerance list starting at 12 steps."
  - id: constraint-01
    statement: "The data page assigns at most one sleep window per night — at most one onset/wakeup event pair per night — and the 2nd-place team built an LGBM rescoring stage around this 'limitation of 2 events/day'; a commenter (Chris Deotte, 11th place) describes generating 30 predictions per night and ordering all top-1 predictions before top-2 before top-3."
    kind: source-reported
    evidence:
      - source_id: source-cmi-official-data
        locator: "Rater instructions (one window per night)"
        support_summary: "The data page states no more than one window should be assigned per night, with at most one onset/wakeup pair per night in train_events."
      - source_id: source-cmi-2nd-writeup
        locator: "2nd Stage concept; comments (Chris Deotte)"
        support_summary: "The 2nd-place write-up motivates its second stage by the at-most-two-events-per-day limitation; Deotte's comment describes 30 predictions per night and top-1-before-top-2 ordering."
    supports_claim_refs: []
    reproduction_ids: []
    conditions: "Host-stated annotation convention plus author-reported exploitation of it."
    limitations: "Whether test series ever legitimately contain two events in one 24-hour period is not addressed beyond the day-line note on the data page."
  - id: event-detection-distinction-01
    statement: "This record is the project's first event-detection guide: the task locates and classifies sparse timestamped events (sleep onset and wake) inside a 1D wearable accelerometer signal, submitted as a confidence-ranked event list and scored by tolerance-averaged average precision. That structure differs from this project's segmentation guides (per-element spatial masks over images) and from its audio 'detection' guides, where predictions are per-recording or per-window class probabilities with no temporal event output at test time."
    kind: editorial-inference
    evidence:
      - source_id: source-cmi-official-overview
        locator: "Goal of the Competition; Submission File"
        support_summary: "The official page frames the task as detecting event occurrences in accelerometer series and defines a timestamped event-list submission format."
    supports_claim_refs:
      - task-01
      - metric-01
    reproduction_ids: []
    conditions: "Editorial corpus comparison as of 2026-12-07: the project's published guides cover segmentation (per-element masks) and audio detection (per-recording/per-window probabilities, no temporal event output); no published guide in the repository carries the detection task label before this record."
    limitations: "The comparison to other guides is editorial corpus knowledge, not a cited source statement; 'detection' here means temporal event localization, not object detection with bounding boxes."
  - id: lesson-01
    statement: "For tolerance-scored event detection on wearable signals, the reviewed evidence points to submission-level post-processing and constraint encoding as the decisive layer rather than base-network novelty: the 1st-place single model (CV 0.8206, private 0.829, 'equivalent to 9th place') became rank 1 (private 0.852) only through tolerance-aware greedy post-processing (+0.023 private, author-reported); the 2nd-place team encoded the one-window-per-night constraint with an LGBM rescoring stage (CV 0.826 → 0.832); the 3rd-place team added an LGB component the day before the deadline for +0.002 private; the four reviewed teams' base-model CV scores cluster at 0.821–0.844 while their private finals landed 0.845–0.852. The bounded lesson: treat metric-aware post-processing and domain-constraint encoding as first-class experiments validated with documented CV ablations, and treat the public leaderboard as a weak signal — the reviewed teams that leaned on CV rather than public rank occupied the podium."
    kind: editorial-inference
    evidence:
      - source_id: source-cmi-1st-writeup
        locator: "Change logs; Post Processing"
        support_summary: "The 1st-place write-up documents the CV change log to 0.8206 and the post-processing private jump 0.829 → 0.852."
      - source_id: source-cmi-2nd-writeup
        locator: "Ablation Study; 2nd Stage"
        support_summary: "The 2nd-place write-up lists CV 0.826 → 0.832 with the constraint-encoding rescoring stage."
      - source_id: source-cmi-3rd-writeup
        locator: "LGB part"
        support_summary: "The 3rd-place write-up reports the LGB component contributing +0.002 private in the last submission."
      - source_id: source-cmi-4th-writeup
        locator: "Solution Summary; Final Ensemble"
        support_summary: "The 4th-place write-up reports CV 0.828/0.835 and private 0.841/0.845 for its ensembles."
      - source_id: source-cmi-leaderboard-api
        locator: "privateLeaderboard ranks 1–5"
        support_summary: "The API shows the four teams' private finals at 0.852, 0.850, 0.846, 0.845."
    supports_claim_refs:
      - solution-cmi-1st#postproc-01
      - solution-cmi-2nd#stage2-01
      - solution-cmi-2nd#ablation-01
      - validation-lesson-01
      - leaderboard-01
    reproduction_ids: []
    conditions: "Editorial synthesis of four inspected write-ups and platform standings; not a reproduction. The 0.845–0.852 private range mixes API rows (0.852/0.850/0.846) with the 4th-place write-up figure (0.845, matching its API row)."
    limitations: "Four solutions cannot establish a general procedure; the post-processing gains are author-reported and metric-specific; the CV cluster spans different undocumented fold splits, so cross-team CV values are not strictly comparable."
---

# Child Mind Institute Detect Sleep States: tolerance-scored event detection on wearable accelerometer signals

## At a glance

The Child Mind Institute Detect Sleep States competition (Kaggle id 53666, September 5 – December 5, 2023; Featured code competition; $50,000 across 6 prizes; 12,912 entrants) asked participants to detect sleep onset and wake events from wrist-worn accelerometer data [claim:lifecycle-01] [claim:task-01]. This is the project's first event-detection guide — the output is not a per-step label sequence or a mask, but a sparse, confidence-ranked list of timestamped events scored by average precision averaged over tolerance windows and event classes [claim:event-detection-distinction-01] [claim:metric-01]. The instructive part is not the model menu — the reviewed top teams all used 1D CNN/GRU sequence models — but how they handled three structural facts: device-removal periods that score false positives, the one-window-per-night annotation limit, and a minute-level bias in event timestamps [claim:data-conventions-01] [claim:constraint-01] [claim:minute-pattern-01]. The 1st-place team reached private 0.852 with a single model (CV 0.8206, private 0.829, "equivalent to 9th place") plus tolerance-aware greedy post-processing that moved private 0.829 → 0.852 [claim:leaderboard-01]; the public-leader winner (K_mat, public 0.799) finished private 2nd with an LGBM rescoring stage built around the two-events-per-day constraint [claim:leaderboard-01]. All reviewed accounts describe the public leaderboard as noisy — the 3rd-place team states the private split correlated with their local validation better than the public one did [claim:validation-lesson-01].

**Coverage:** reviewed. Two solution records are registered — 1st place (shimacos vs. sakami vs. kami) and 2nd place (K_mat) — each backed by its write-up, platform metadata, and notebook or repository inspection; the 3rd- and 4th-place write-ups were inspected and inform the competition claims but carry no structured records (the 3rd-place team's GitHub repository is unavailable — see Source limitations). The official overview, data and rules pages rendered fully through the rendering proxy on 2026-12-07; the leaderboard page rendered only its shell (standings taken from the Kaggle leaderboard API); the write-ups index page rendered no listing, so solution discovery ran through the curated farid index (23 ranked write-up links, rank 1 = discussion/459715, matching the audit lead). Only the four top write-ups were reviewed; the remaining 19 farid links are leads, not evidence.

**Suggested first experiment — editorial inference:** reproduce the 1st-place team's post-processing insight at small scale: train one baseline 1D sequence model (e.g., a small CNN-GRU on daily chunks), then compare two submission strategies on the same predictions — naive peak detection versus a greedy point-selection pass that scores candidate timestamps by summed tolerance-window coverage and discounts predictions around already-chosen points — measuring both on your local CV split and one public submission, and stop when the post-processing variant fails to improve CV on two consecutive configurations. This mirrors the reported private +0.023 post-processing gain [View evidence](#evidence-solution-cmi-1st-postproc-01); it is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes you implement the official tolerance structure (12–360 steps) locally.

## Evidence summary

Four top write-ups and the platform's structured data were inspected live on 2026-12-07. The 1st-place pipeline is a single CNN → Residual GRU → CNN model (SE-scale input scaling, minute-connection features, tolerance-decaying targets, a rule-based device-removal periodicity filter) driven by a nine-step CV change log from 0.7510 to 0.8206, then lifted by a two-stage post-processing (calibrated second-level minute model plus greedy tolerance-aware point selection) from public 0.768 → 0.790 and private 0.829 → 0.852. The 2nd-place pipeline is a three-stage system: 1D CNN U-NET detection, LGBM rescoring that encodes the at-most-two-events-per-day limitation, and a step-shift stage adding offset candidates; its CV ablation runs 0.826 → 0.832 → 0.842 → 0.844, and its inference notebook displays the private 0.850 that matches the API's rank-2 row. The 3rd-place team blended GRU/UNET/LGB (GRU×0.68 + UNET×0.2 + LGB×0.12, CV ~0.840) and reported public 0.784 / private 0.848 — the API shows 0.785 / 0.846 for the same team, an unreconciled discrepancy (up to 2 final selections are allowed). The 4th-place team's write-up documents GroupKFold on series, 17280-step sequences, cubic loss, and a WBF post-processing variant that hurt private by 0.001. Known gaps: the leaderboard page render carries no standings rows; the write-ups index render carries no listing; the 3rd-place code repository is gone from GitHub with no Wayback snapshot; the metric notebook's code cells were not inspected; and only 4 of the 23 farid-listed write-ups were reviewed. The bounded lesson is stated in its own section below.

## Problem, data, and evaluation

The task is event detection on wearable sensor time series: from each multi-day wrist-worn accelerometer series, predict the steps at which sleep onset and wake occur [claim:task-01]. The host's data page defines sleep as the longest single period of inactivity while the watch is worn, with concrete rater conventions — minimum 30-minute sleep period, interruption bouts of at most 30 consecutive minutes, watch-worn requirement, only the longest night window recorded, no event pair when no valid window exists, and at most one window per night [claim:data-conventions-01]. Periods where the device was removed (suspiciously little signal variation) carry no annotations, and predicting events there is scored a false positive [claim:data-conventions-01] — a structural feature the 1st-place team turned into a rule-based periodicity filter. The signal inputs are two GGIR-package measures per step: anglez (arm angle relative to the vertical body axis) and enmo (Euclidean Norm Minus One) [claim:data-conventions-01]. About 500 multi-day training series were released; the hidden test set holds about 200 series [claim:task-01].

The metric is Event Detection AP, maximized: for each series, predicted events are matched to ground-truth events within ten tolerance windows (1–30 minutes, equivalently 12–360 steps), scored as average precision per event × tolerance group, and reduced by averaging AP first over tolerance, then over the two event classes [claim:metric-01]. Submissions are event lists — row_id, series_id, step, event, score — not per-step predictions [claim:submission-format-01]; the official Evaluation prose rendered fully on 2026-12-07, and the metric implementation notebook exists (Apache 2.0, published 2023-11-20) but its code cells were not inspected. The rules shaped the solutions: 5 submissions per day with up to 2 final selections, notebook-only submissions under 9 hours with internet disabled, external data allowed only if public and free, hand labeling of validation/test data prohibited, and winners determined solely by the private leaderboard [claim:rules-01].

## Approaches

The 1st-place solution starts from the community GRU-net notebook by danielphalen (cmss-grunet-train) and keeps a single model: CNN down-sample → Residual GRU → CNN up-sample, with SE-module input scaling (SEScale) and a minute connection that concatenates minute embeddings in the final layer to absorb the minute bias of ground-truth events [View evidence](#evidence-solution-cmi-1st-architecture-01). Training divides series into daily chunks offset by 0.35 days, uses half of each chunk per epoch, targets that decay with distance over the metric's tolerance steps and decay further each epoch, a rule-based device-removal periodicity filter (citing discussion 456177), and features of hour/minute/weekday/periodicity flag plus rolling statistics of anglez and enmo [View evidence](#evidence-solution-cmi-1st-target-decay-01) [View evidence](#evidence-solution-cmi-1st-periodicity-01). The write-up documents a sequential CV change log — baseline 0.7510 through per-epoch target decay (+19pt), output periodicity filter (+11pt), input periodicity flag (+6pt), batch/hidden/layers reshaping (+11pt), daily score-sum normalisation (+6pt), month/day removal (+7pt), 30-minute edge trimming (+4pt), and minute-feature concatenation (+6pt) — to CV 0.8206 [View evidence](#evidence-solution-cmi-1st-cv-changelog-01). The decisive step is post-processing: a second-level model converts per-minute event probabilities (find_peaks height 0.001/distance 8, ±8-minute chunks, LightGBM/CatBoost plus CNN-RNN/CNN/Transformer members, calibrated), and a greedy loop submits the highest-scoring points per series using summed tolerance-window scores with discounting around already-chosen points — moving public 0.768 → 0.790 and private 0.829 → 0.852 [View evidence](#evidence-solution-cmi-1st-postproc-01).

The 2nd-place solution (K_mat, solo) is a three-stage pipeline: first stage a 1D CNN U-NET doing event detection and sleep/awake classification with peak-detection post-processing; second stage an LGBM rescoring model that "predicts the daily accuracy curve of candidates" and encodes the competition's at-most-two-events-per-day limitation (the author's example: a 0.20-confidence third candidate of the day versus a 0.19-confidence first candidate — the latter matters more); third stage adds step-shifted candidates (offsets −16 to +16 minutes per the author's comments) labelled positive when they improve the score. Two CNN models each average 10 predictions (5 folds × 2 seeds) and are combined with averaging plus a WBF-like ensemble before the third stage [View evidence](#evidence-solution-cmi-2nd-pipeline-01) [View evidence](#evidence-solution-cmi-2nd-stage2-01). The write-up's CV ablation runs 0.826 (stage 1) → 0.832 (+stage 2) → 0.842 (+stage 3) → 0.844 (ensemble, "baseline. final submit"), marked "Ablation Study: not yet" [View evidence](#evidence-solution-cmi-2nd-ablation-01).

Two further write-ups were inspected without structured records. The 3rd-place team (Quants and poets) reduced granularity from 5s to 30s into 2880-step daily sequences with 7 features (anglez_std, enmo_std, noise flags, hour-minute frequency encodings), trained GRU/UNET models plus an LGB component added the day before the deadline, and blended GRU×0.68 + UNET×0.2 + LGB×0.12 (CV ~0.840; reported public 0.784 / private 0.848 against API rows of 0.785 / 0.846). Their series-reversal augmentation added +0.01 local validation and noise detection relied on exactly repeated values at the same hour/minute/second. The 4th-place team (penguin46 & NikhilMishra) used GroupKFold on series ids, full 17280-step sequences with patching, modified UNET architectures (encoder → bottleneck → Transformer → GRU/LSTM → decoder) with cubic loss and normalized Gaussian targets, and a final WBF-blended ensemble (CV 0.835, private 0.845); their documented negative result is a WBF post-processing variant that scored 0.79–0.793 on the last day but was "worse by 0.001 in our private LB".

## Validation strategy

The documented splits differ, and none is fully specified. The 1st-place repository pins five stratified fold files (StratifiedKFold, n_folds=5, stratifying series by per-series event-count decile, series kept whole) and its README warns that re-splitting folds is not reproducible; its change log is CV-driven. The 2nd-place write-up documents no fold structure — only 5 folds × 2 seeds per model and an approx. 2pm night split for the second-stage model — so its CV values are not comparable to other teams'. The 4th-place write-up states GroupKFold on series ids explicitly. The 3rd-place write-up reports local validation values without a split description. The competition-level validation lesson is that the public leaderboard did not track the private split for any reviewed team: the 3rd-place team's words — "the private is more correlated with our local validation than the public one" — plus the 1st-place team's CV 0.8206 vs public 0.768 vs private 0.829, and the public leader's fall to private 2nd [claim:validation-lesson-01]. The leaderboard page states the private leaderboard uses approximately 75% of the test data (the API records leaderboardPercentage 25, consistent with a 25% public share under that reading, undocumented explicitly); a small public split over sparse events is the plausible mechanism, but the inspected sources do not name it as the cause.

## Top-solution comparison

| Rank (final private) | Team | Score (private) | Score (public) | Core approach | Validation | Decisive technique |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | shimacos vs. sakami vs. kami | 0.852 | 0.790 (rank 3) | Single CNN→Residual GRU→CNN + tolerance-aware greedy post-processing | 5 stratified folds pinned in repo (write-up silent); CV-driven change log | Second-level minute model + greedy point selection (+0.023 private, author-reported) |
| 2 | K_mat | 0.850 | 0.799 (rank 1) | 1D U-NET + LGBM rescoring + step-shift stage; 2-model ensemble (5 folds × 2 seeds each) | Undocumented folds; CV ablation 0.826→0.844 | LGBM rescoring encoding the ≤2-events/day constraint |

Rank provenance is the official-final-private leaderboard API for both rows [claim:leaderboard-01]. The comparison is between the two registered records only; the 3rd-place team (private 0.846 per API; write-up reports 0.848 — discrepancy recorded, unreconciled) and the 4th-place team (private 0.845; write-up ensemble CV 0.835) bracket the registered pair and support the competition-level claims above. The two registered approaches diverge on where the decisive work sits: 1st place kept one model and invested in metric-aware post-processing, while 2nd place kept a conventional detector and invested in constraint encoding via gradient-boosted rescoring.

## Decisive techniques and evidence

Three technique clusters carry the comparative weight. First, metric-aware post-processing: the 1st-place team's greedy point-selection pass estimates the sum of tolerance-window scores at candidate timestamps, discounts predictions within each tolerance of already-chosen points, and iteratively adopts the highest-scoring point per series; it moved private 0.829 → 0.852 and is the difference between "equivalent to 9th place" and rank 1 [View evidence](#evidence-solution-cmi-1st-postproc-01). No ablation isolates its components, and it is specific to the official tolerance structure. Second, constraint encoding: the 2nd-place team's second-stage LGBM rescoring targets the one-window-per-night limit that the NN cannot express, worth +0.006 CV against the author's former post-processing and CV 0.826 → 0.832 in the stage list [View evidence](#evidence-solution-cmi-2nd-stage2-01); the 3rd-place team's late LGB addition (+0.002 private) is the same pattern arriving a day before the deadline. Third, device-removal handling: the official data page scores predictions during removed-device periods as false positives, and the 1st-place team converted the daily periodicity of removal into a rule-based input/output filter (+11pt output, +6pt input flag in the change log) [View evidence](#evidence-solution-cmi-1st-periodicity-01) [claim:data-conventions-01]. The minute-bias handling (minute connection, +6pt; offset predictions in 2nd place) is documented in [claim:minute-pattern-01] but is not isolated by any ablation.

## Unsuccessful approaches

The 1st-place write-up documents no unsuccessful attempts of its own. The 2nd-place author documents one failed adaptation in the comment thread: Chris Deotte's submission-ordering post-processing (all top-1 predictions before top-2 before top-3 per night) "couldn't" be made to work for his model, so he kept his own top-1-dominance post-processing [View evidence](#evidence-solution-cmi-2nd-failure-01). The 4th-place write-up documents a negative result outside the registered records: a WBF-style post-processing variant scored 0.79–0.793 on the last day but was "worse by 0.001 in our private LB", so the final submission used the simpler blend. Cross-team, the 3rd-place team reports trying the 2nd-place team's LGBM second stage and failing to make it work ("we tried to do it but we didnt make it work") — a commenter observation, not evidence about any registered solution. No unsuccessful attempts were found in the 3rd- or 1st-place write-ups beyond these.

## Compute and reproducibility

The 1st-place repository (pinned at d50865a) is code-available but unlicensed — no LICENSE file exists — and unexecuted; its README documents Docker-compose training ("inv run-all"), warns that fold re-splitting is not reproducible, and its default Hydra configs (Spec2DCNN / CNNSpectrogram / UNet1DDecoder) do not document which configuration produced the write-up's architecture. The linked inference notebook rendered 6m 25s on a GPU P100 (Apache 2.0) but depends on participant datasets, one of which renders as "no longer available"; training compute is undocumented. The 2nd-place solution has no repository; its code artifacts are two Apache 2.0 notebooks — inference (47m 41s, GPU P100, displaying best score 0.850 V6, matching the private row) and an explicitly-sample training notebook (2h 11m 54s, GPU P100) whose runtime does not cover the full two-model × 10-prediction pipeline. Neither notebook was executed. The 4th-place repository (MIT, pinned at e9a4156) documents its reproduction hardware in its README: 1× NVIDIA RTX 6000 Ada (48 GB), 128 GB RAM, Ubuntu 20.04.5, Python 3.8.10, CUDA 12.2, TensorFlow 2.12 on jarvislabs cloud — cited here only as the one documented hardware configuration among the reviewed teams. The 3rd-place team's GitHub repository is unavailable (GitHub API not-found, no Wayback snapshot), so that solution has no inspectable code. No reproduction was attempted for any solution in this evidence map.

## Bounded lesson

The reviewed evidence supports one bounded lesson for event-detection tasks with tolerance-scored metrics: the decisive layer was submission-level post-processing and domain-constraint encoding, not base-network novelty — the 1st-place single model was already "equivalent to 9th place" before post-processing, and the four reviewed teams' base CV scores (0.821–0.844) clustered while their private finals (0.845–0.852) separated through post-processing, constraint rescoring, and minute-bias handling [claim:lesson-01]. The paired validation lesson: on this competition the public leaderboard was a weak signal (small public split over sparse events; the public winner fell to private 2nd), and the teams that leaned on documented CV ablations occupied the podium [claim:validation-lesson-01]. Neither lesson is a universal rule: the post-processing gains are author-reported and metric-specific, and two teams could not reproduce each other's post-processing tricks.

## Suggested first experiment

Reproduce the 1st-place team's post-processing insight at small scale: train one baseline 1D sequence model (e.g., a small CNN-GRU on daily chunks), then compare two submission strategies on the same predictions — naive peak detection versus a greedy point-selection pass that scores candidate timestamps by summed tolerance-window coverage and discounts predictions around already-chosen points — measuring both on your local CV split and one public submission, and stop when the post-processing variant fails to improve CV on two consecutive configurations. This mirrors the reported private +0.023 post-processing gain [View evidence](#evidence-solution-cmi-1st-postproc-01); it is a design sketch supported by [claim:lesson-01], not a reproduction, and it presumes you implement the official tolerance structure (12–360 steps) locally.

## Transferable lessons and limits

- Tolerance-aware greedy point selection is the clearest decisive technique in the reviewed set, but it encodes this competition's metric (ten tolerance windows, minute granularity) and is not a general post-processing recipe; the 4th-place team's WBF variant shows post-processing can also hurt (−0.001 private).
- The one-window-per-night constraint was worth a dedicated rescoring stage for 2nd place; constraint encoding transfers only to tasks with an explicit candidate-count or daily-limit structure.
- Public-LB leadership did not predict the private winner here (public 0.799 rank 1 → private rank 2); with a small public split over sparse events, CV-documented selection was the safer signal for every reviewed team.
- Device-removal periods are a scoring trap (predictions there are false positives) that rule-based periodicity detection handled; the pattern — non-annotated periods that still invite predictions — may recur in wearable-signal tasks.
- Reproducibility is uneven: no license on the 1st-place repo, no repo at all for 2nd place, a missing repo for 3rd place, MIT plus documented hardware for 4th place; treat all four as code-available leads, not reproduced systems.
- Cross-team CV values are not strictly comparable: each team's fold structure differs (stratified-by-event-count vs GroupKFold-on-series vs undocumented), as the content model requires for split comparisons.

## Source limitations

- The leaderboard page render (2026-12-07) carried no standings rows — only the chrome, the ~75% private-split statement, and an empty table header; standings in this record come from the Kaggle leaderboard API, and the render gap is not resolved without a fresh inspected render.
- The write-ups index page rendered no listing (chrome plus "We can't find that page"); solution discovery used the curated farid index instead (23 ranked links, revision 02be839, 2026-12-06). Both dead-end pages are registered as orphan sources with their dated render states.
- The 3rd-place team's GitHub repository (linked from its write-up) is unavailable: GitHub API not-found, the user's repository list lacks it, and the Wayback availability API returned no snapshot on 2026-12-07. It is registered as an orphan source with access_status unavailable.
- The metric notebook's code cells did not render; the metric description rests on the official Evaluation prose (which rendered fully) and the competition API.
- Only 4 of the 23 farid-listed write-ups were inspected; the remaining 19 are leads. The 3rd-place write-up's ablation image did not render as text, and its private/public scores (0.848/0.784) disagree with the API rows (0.846/0.785) without reconciliation — up to 2 final selections are allowed, so the figures may reflect different selected submissions.
- Kaggle notebook pages were inspected as rendered metadata (runtime, hardware, license, best score); code cells were not read, and no data, notebooks or repositories were downloaded or executed.
- The 1st-place write-up's author byline and publication date did not render; attribution follows the leaderboard API team membership (shimacos, sakami, kami) and the linked repository/notebook ownership.

## Unresolved questions

- What does the API's leaderboardPercentage 25 denote exactly (public share?), and why did the rendered leaderboard page omit its standings rows on 2026-12-07?
- Do the 3rd-place write-up scores (public 0.784 / private 0.848) reflect a different final selection than the API rows (0.785 / 0.846), or a transcription difference?
- Which Hydra configuration in the 1st-place repository produced the write-up's CNN → Residual GRU → CNN model, given the defaults name Spec2DCNN / CNNSpectrogram / UNet1DDecoder?
- What is the exact mechanism behind the minute/15-minute label bias, and does it exist in the test set as well as training?
- Did any of the other 19 farid-listed write-ups use external data (permitted if public and free), and how did teams without CV documentation validate?
- How many training series lack event pairs, and how prevalent are device-removal periods — the inspected sources quantify neither.

## Sources, gaps, and corrections

Sources registered for this record: the official overview, data, rules and leaderboard pages; the GetCompetition and GetLeaderboard API responses; the first-, second-, third- and fourth-place write-ups; the first-place repository and inference notebook; the second-place inference and training-sample notebooks; the fourth-place repository; the Event Detection AP metric notebook; and the farid curated index used for discovery. All were inspected live on 2026-12-07 (r.jina.ai rendering proxy for Kaggle pages with ~12s pacing and retry; direct curl for raw.githubusercontent.com, the GitHub API, and the Wayback availability API); access status, locator notes and dated render states are recorded per source, and render gaps are recorded as gaps. Two registered sources are deliberately orphaned (the write-ups index shell and the unavailable 3rd-place repository); this was a drafting-time decision so the publication flip would not be blocked by unreviewed linked sources. One discrepancy is recorded, not resolved: the 3rd-place write-up's private 0.848 versus the leaderboard API's 0.846 for the same team. This record was published after exact-head independent review (reviewer receipt in the frontmatter).